#!/usr/bin/env python3
"""
Neon Vendor Low-Poly Replacement Sculpt Builder:
  palmseer — Palmseer (Gallery #248, Puzzle, scenery/attic.glb)

Single-draw-call OPAQUE PBR glTF 2.0 replacement (~1,900-2,200 tris vs 2,504 raw tris
in attic.glb), 4x1024x1024 bespoke PBR textures with strict 6px UV gutter dilation
(eyeless pale smirking bone mask, swept crimson cowl, glowing neon-violet slit-pupil
palm eyes in pleated crimson eyelids, bone rib/shoulder harness, 3 stacked torso
orifices, crimson-dipped 5-fingered palms, tattered ghostly skirt tendrils), exact
outward winding with zero repeated edge directions, and Cycles CPU Khronos PBR Neutral
#808080 studio 2x5 proof sheet.
"""

from __future__ import annotations

import json
import math
import os
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Contract Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/palmseer"
TEX_DIR = OUT_DIR / "textures"
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/palmseer.jpg"
ORIG_SCENERY_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_JS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PYTHON_EXE = sys.executable

MODEL_ID = "palmseer"
DISPLAY_NAME = "Palmseer"
GALLERY_ID = 248
DEPARTMENT = "Puzzle"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Palmseer"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 2504
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# UV Atlas Rectangle Helper (Strict Non-Overlapping Islands + 6px Bleed)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, lu: float, lv: float) -> tuple[float, float]:
        return (
            self.u0 + lu * (self.u1 - self.u0),
            self.v0 + lv * (self.v1 - self.v0),
        )


def build_grid_rects(
    prefix: str,
    role: str,
    count: int,
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.007,
) -> list[AtlasRect]:
    rects: list[AtlasRect] = []
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    for idx in range(count):
        c = idx % cols
        r = idx // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv1 = v1 - r * ch - pad
        rv0 = v1 - (r + 1) * ch + pad
        assert ru1 > ru0 + 0.005 and rv1 > rv0 + 0.005, f"Tiny rect for {prefix}_{idx}"
        rects.append(AtlasRect(f"{prefix}_{idx}", role, ru0, rv0, ru1, rv1))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Wound Geometry Builder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    @staticmethod
    def _signed_volume(verts: list[Vector], tris: list[tuple[int, int, int]]) -> float:
        vol = 0.0
        for a, b, c in tris:
            vol += verts[a].dot(verts[b].cross(verts[c])) / 6.0
        return vol

    def _add_shell(
        self,
        name: str,
        role: str,
        verts: list[Vector],
        tris: list[tuple[int, int, int]],
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: bool | list[bool] = True,
    ):
        vol = self._signed_volume(verts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
            vol = -vol
        assert vol > 1e-10, f"Degenerate shell volume for {name}: {vol}"

        base = len(self.verts)
        self.verts.extend(verts)
        s_list = [smooth_flags] * len(tris) if isinstance(smooth_flags, bool) else smooth_flags
        for (a, b, c), (ua, ub, uc), sm in zip(tris, uvs, s_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(verts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radii_xyz,
        segs: int,
        rings: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
        chin_taper: float = 0.0,
    ):
        ctr = Vector(center)
        rx, ry, rz = radii_xyz
        R = Euler(rot_euler, "XYZ").to_matrix()

        verts: list[Vector] = []
        top_idx = len(verts)
        verts.append(ctr + (R @ Vector((0.0, 0.0, rz))))

        ring_indices: list[list[int]] = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            # Optional pointed-chin mask shaping on lower hemisphere (cp < 0)
            taper = 1.0 - chin_taper * max(0.0, -cp) ** 1.3 if chin_taper > 0.0 else 1.0
            row = []
            for j in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * j / segs
                p = Vector((rx * sp * math.cos(theta) * taper,
                            ry * sp * math.sin(theta) * (0.85 + 0.15 * taper),
                            rz * cp * (1.0 + 0.25 * chin_taper * max(0.0, -cp))))
                row.append(len(verts))
                verts.append(ctr + (R @ p))
            ring_indices.append(row)

        bot_idx = len(verts)
        verts.append(ctr + (R @ Vector((0.0, -ry * 0.18 * chin_taper, -rz * (1.0 + 0.22 * chin_taper)))))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        v_r1 = 1.0 - 1.0 / rings
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((top_idx, ring_indices[0][j], ring_indices[0][jn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(len(ring_indices) - 1):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_indices[r], ring_indices[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                tris.append((ra[j], rb[j], rb[jn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[j], rb[jn], ra[jn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last = ring_indices[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], bot_idx, last[jn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_torus(
        self,
        name: str,
        role: str,
        center,
        normal_axis,
        major_r: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        smooth: bool = True,
    ):
        ctr = Vector(center)
        N = Vector(normal_axis).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(N.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        U = (ref - N * ref.dot(N)).normalized()
        V = N.cross(U).normalized()

        verts: list[Vector] = []
        grid: list[list[int]] = []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            rad = U * math.cos(th) + V * math.sin(th)
            ring_ctr = ctr + rad * major_r
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                p = ring_ctr + (rad * math.cos(ph) + N * math.sin(ph)) * minor_r
                row.append(len(verts))
                verts.append(p)
            grid.append(row)

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            ua, ub = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                va, vb = j / segs_v, (j + 1) / segs_v
                a, b = grid[i][j], grid[inext][j]
                c, d = grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb)))
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list[float],
        segs: int,
        rect: AtlasRect,
        aspect_b: float = 1.0,
        smooth: bool = True,
        start_cap: float = 0.45,
        end_cap: float = 0.55,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        assert n_pts >= 2 and len(radii) == n_pts

        tangents: list[Vector] = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        frames: list[tuple[Vector, Vector, Vector]] = []
        t0 = tangents[0]
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        frames.append((t0, n0, b0))

        for i in range(1, n_pts):
            tp, np_, _ = frames[-1]
            ti = tangents[i]
            axis = tp.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (q @ np_).normalized()
            else:
                ni = np_.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts: list[Vector] = []
        rings_idx: list[list[int]] = []

        t_s, _, _ = frames[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (radii[0] * start_cap))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = radii[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * aspect_b)) * ri)
            rings_idx.append(row)

        t_e, _, _ = frames[-1]
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (radii[-1] * end_cap))

        tot_steps = n_pts + 1
        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []

        u_r0 = 1.0 / tot_steps
        for j in range(segs):
            jn = (j + 1) % segs
            va, vb, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, vb), (u_r0, va)))

        for r in range(n_pts - 1):
            ua, ub = (r + 1) / tot_steps, (r + 2) / tot_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                va, vb = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, va), (ua, vb), (ub, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, va), (ub, vb), (ub, va)))

        u_last = n_pts / tot_steps
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            va, vb, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], apex_end))
            uvs.append(((u_last, va), (u_last, vb), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tendril(
        self,
        name: str,
        role: str,
        spine_pts: list,
        half_widths: list[float],
        half_thicks: list[float],
        face_hint,
        rect: AtlasRect,
        segs: int = 6,
        smooth: bool = True,
    ):
        """Watertight jagged tattered skirt tendril tapering smoothly to a crisp point."""
        pts = [Vector(p) for p in spine_pts]
        n_pts = len(pts)
        tangents = []
        for i in range(n_pts):
            t = pts[1] - pts[0] if i == 0 else (pts[-1] - pts[-2] if i == n_pts - 1 else pts[i + 1] - pts[i - 1])
            tangents.append(t.normalized())

        verts: list[Vector] = []
        rings_idx: list[list[int]] = []
        apex_start = len(verts)
        verts.append(pts[0] - tangents[0] * 0.012)

        fh = Vector(face_hint)
        for i in range(n_pts):
            T = tangents[i]
            N_f = (fh - T * fh.dot(T)).normalized()
            W_ax = N_f.cross(T).normalized()
            hw, ht = half_widths[i], half_thicks[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + W_ax * (math.cos(th) * hw) + N_f * (math.sin(th) * ht))
            rings_idx.append(row)

        apex_end = len(verts)
        verts.append(pts[-1] + tangents[-1] * 0.025)

        tot_steps = n_pts + 1
        tris, uvs = [], []
        u_r0 = 1.0 / tot_steps
        for j in range(segs):
            jn = (j + 1) % segs
            va, vb, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, vb), (u_r0, va)))
        for r in range(n_pts - 1):
            ua, ub = (r + 1) / tot_steps, (r + 2) / tot_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                va, vb = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, va), (ua, vb), (ub, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, va), (ub, vb), (ub, va)))
        u_last = n_pts / tot_steps
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            va, vb, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], apex_end))
            uvs.append(((u_last, va), (u_last, vb), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Palmseer (palmseer, Gallery #248) Mesh + Clean 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_palmseer_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top Band (v in [0.664, 0.990]): Hero Face Mask | 2 Massive Palms | 2 Glowing Violet Eyes!
    r_head = reg(AtlasRect("head_mask", "pale_mask", 0.012, 0.668, 0.336, 0.988))
    palm_rects = build_grid_rects("palm", "palm_flesh", 2, cols=1, rows=2,
                                  u0=0.346, v0=0.664, u1=0.666, v1=0.990, pad=0.007)
    atlas.extend(palm_rects)
    eye_rects = build_grid_rects("eye", "violet_eye", 2, cols=1, rows=2,
                                 u0=0.676, v0=0.664, u1=0.990, v1=0.990, pad=0.007)
    atlas.extend(eye_rects)

    # Middle Band (v in [0.340, 0.654]):
    #   Left: Torso + Chest Orifice + Head Cowl + 2 Arms (3x2 grid = 6 slots)
    body_rects = build_grid_rects("body", "crimson_sinew", 6, cols=3, rows=2,
                                  u0=0.010, v0=0.340, u1=0.386, v1=0.654, pad=0.007)
    body_rects[0].role = "torso_orifices"
    body_rects[1].role = "orifice_ring"
    body_rects[2].role = "cowl_flesh"
    atlas.extend(body_rects)

    #   Right: 4 Bone Harness parts + 5 Tattered Skirt Tendrils (5x2 grid = 10 slots)
    skirt_rects = build_grid_rects("sk_bone", "bone_harness", 10, cols=5, rows=2,
                                   u0=0.396, v0=0.340, u1=0.990, v1=0.654, pad=0.007)
    for si in range(4, 10):
        skirt_rects[si].role = "skirt_tendril"
    atlas.extend(skirt_rects)

    # Bottom Band (v in [0.010, 0.330]): 10 Splayed Crimson-Dipped Fingers (5x2 grid!)
    finger_rects = build_grid_rects("finger", "dipped_finger", 10, cols=5, rows=2,
                                    u0=0.010, v0=0.010, u1=0.990, v1=0.330, pad=0.007)
    atlas.extend(finger_rects)

    # =========================================================================
    # 1. EYELESS SMIRKING PALE-MASK HEAD + SWEPT-BACK CRIMSON-SINEW COWL
    # =========================================================================
    # Matches palmseer.jpg & attic.glb exact forward-tilted sly smirk & swept-back horn cowl!
    head_c = Vector((0.020, 0.010, 0.665))
    mb.add_sphere(
        "head_mask", "pale_mask", head_c,
        radii_xyz=(0.088, 0.092, 0.112), segs=14, rings=8,
        rect=r_head, rot_euler=(math.radians(-16), math.radians(-8), math.radians(-10)),
        smooth=True, chin_taper=0.55,
    )

    # Swept-back pointed crimson-flesh & pale-veined hood/cowl crest curving back-left!
    cowl_pts = [
        ( 0.015, 0.025, 0.675),  # rooted deep inside head_mask
        (-0.010, 0.095, 0.725),  # broad upper skull arch
        (-0.055, 0.175, 0.775),  # curving back-left
        (-0.115, 0.245, 0.795),  # tapering backward tip
        (-0.165, 0.285, 0.785),  # hooked cowl apex!
    ]
    mb.add_tube("head_cowl", "cowl_flesh", cowl_pts, [0.082, 0.072, 0.052, 0.032, 0.012],
                segs=8, rect=body_rects[2], aspect_b=0.82, smooth=True, start_cap=0.3, end_cap=1.1)

    # =========================================================================
    # 2. SLENDER CRIMSON-SINEW TORSO + 3 STACKED ORIFICES + BONE SHOULDER/HIP HARNESS
    # =========================================================================
    torso_pts = [
        ( 0.015, 0.025, 0.615),  # neck rooted cleanly into head_mask
        ( 0.010, 0.035, 0.540),  # upper ribcage
        (-0.005, 0.048, 0.445),  # narrow ribbed waist
        (-0.020, 0.058, 0.355),  # lower abdomen
        (-0.035, 0.068, 0.265),  # pelvis/skirt root
    ]
    mb.add_tube("torso_core", "torso_orifices", torso_pts, [0.034, 0.068, 0.048, 0.044, 0.054],
                segs=8, rect=body_rects[0], aspect_b=0.78, smooth=True, start_cap=0.35, end_cap=0.45)

    # Sculpted 3D raised pleated crimson chest orifice ring right on upper sternum!
    mb.add_torus("chest_orifice_ring", "orifice_ring",
                 center=(0.008, -0.014, 0.515), normal_axis=(0.08, -1.0, 0.05),
                 major_r=0.036, minor_r=0.014, segs_u=12, segs_v=5, rect=body_rects[1], smooth=True)

    # Ivory skeletal bone-plate shoulder pauldrons & rib-harness straps (left & right!)
    mb.add_tube("shoulder_harness_r", "bone_harness",
                [(-0.085, 0.042, 0.575), (-0.068, 0.005, 0.565), (-0.038, -0.016, 0.515), (-0.042, 0.002, 0.452)],
                [0.016, 0.018, 0.015, 0.013], segs=6, rect=skirt_rects[0], smooth=False)
    mb.add_tube("shoulder_harness_l", "bone_harness",
                [( 0.095, 0.030, 0.558), ( 0.072, -0.004, 0.548), ( 0.050, -0.016, 0.502), ( 0.035, 0.002, 0.448)],
                [0.016, 0.018, 0.015, 0.013], segs=6, rect=skirt_rects[1], smooth=False)

    # Ivory skeletal bone hip-collar flanges framing top of tattered skirt!
    mb.add_tube("hip_harness_r", "bone_harness",
                [(-0.048, 0.038, 0.348), (-0.088, 0.025, 0.312), (-0.082, 0.042, 0.242)],
                [0.014, 0.017, 0.012], segs=6, rect=skirt_rects[2], smooth=False)
    mb.add_tube("hip_harness_l", "bone_harness",
                [( 0.018, 0.035, 0.335), ( 0.048, 0.022, 0.295), ( 0.038, 0.040, 0.228)],
                [0.014, 0.017, 0.012], segs=6, rect=skirt_rects[3], smooth=False)

    # =========================================================================
    # 3. TWO OUTSTRETCHED ARMS + TWO MASSIVE 5-FINGERED PALMS + BLAZING PURPLE EYES!
    # =========================================================================
    # RIGHT ARM (-X, viewer's left — raised higher & thrust boldly forward toward viewer!)
    arm_r_pts = [
        (-0.045,  0.035, 0.555),  # shoulder rooted in torso
        (-0.145, -0.015, 0.525),  # upper arm
        (-0.225, -0.105, 0.485),  # forearm thrusting forward
        (-0.275, -0.185, 0.478),  # wrist into massive open right palm!
    ]
    mb.add_tube("arm_r", "crimson_sinew", arm_r_pts, [0.028, 0.026, 0.026, 0.034],
                segs=8, rect=body_rects[3], smooth=True)

    palm_r_c = Vector((-0.285, -0.215, 0.475))
    palm_r_rot = (math.radians(4), math.radians(-8), math.radians(14))
    R_pr = Euler(palm_r_rot, "XYZ").to_matrix()
    mb.add_sphere("palm_r", "palm_flesh", palm_r_c, (0.116, 0.044, 0.106),
                  segs=12, rings=6, rect=palm_rects[0], rot_euler=palm_r_rot, smooth=True)

    # Giant blazing neon-violet almond slit-pupil eye right in the center of Right Palm!
    eye_r_c = palm_r_c + (R_pr @ Vector((0.0, -0.034, 0.0)))
    mb.add_sphere("eye_r", "violet_eye", eye_r_c, (0.068, 0.026, 0.044),
                  segs=12, rings=6, rect=eye_rects[0], rot_euler=palm_r_rot, smooth=True)

    # 5 splayed crimson-dipped fingers fanning out around Right Palm (pinky, ring, middle, index, thumb)!
    r_fingers_local = [
        ((-0.095, -0.002, -0.020), (-0.155, -0.010, -0.028), (-0.205, -0.015, -0.030), [0.022, 0.019, 0.014]),  # pinky
        ((-0.078, -0.002,  0.045), (-0.135, -0.010,  0.088), (-0.185, -0.015,  0.125), [0.024, 0.020, 0.014]),  # ring
        ((-0.028, -0.002,  0.082), (-0.052, -0.010,  0.158), (-0.072, -0.016,  0.225), [0.026, 0.022, 0.015]),  # middle
        (( 0.038, -0.002,  0.078), ( 0.056, -0.010,  0.152), ( 0.068, -0.016,  0.215), [0.025, 0.021, 0.015]),  # index
        (( 0.092, -0.005,  0.005), ( 0.148, -0.014,  0.018), ( 0.195, -0.020,  0.035), [0.026, 0.022, 0.016]),  # thumb (pointing inward!)
    ]
    for fi, (p0, p1, p2, rads) in enumerate(r_fingers_local):
        wpts = [palm_r_c + (R_pr @ Vector(p)) for p in (p0, p1, p2)]
        mb.add_tube(f"finger_r_{fi}", "dipped_finger", wpts, rads, segs=6,
                    rect=finger_rects[fi], smooth=True, start_cap=0.4, end_cap=0.9)

    # LEFT ARM (+X, viewer's right — extended down-forward presenting second giant palm eye!)
    arm_l_pts = [
        (0.062,  0.028, 0.542),  # shoulder rooted in torso
        (0.145, -0.012, 0.455),  # upper arm
        (0.215, -0.082, 0.372),  # forearm
        (0.285, -0.158, 0.352),  # wrist into massive open left palm!
    ]
    mb.add_tube("arm_l", "crimson_sinew", arm_l_pts, [0.028, 0.026, 0.026, 0.034],
                segs=8, rect=body_rects[4], smooth=True)

    palm_l_c = Vector((0.305, -0.185, 0.352))
    palm_l_rot = (math.radians(6), math.radians(10), math.radians(-16))
    R_pl = Euler(palm_l_rot, "XYZ").to_matrix()
    mb.add_sphere("palm_l", "palm_flesh", palm_l_c, (0.112, 0.044, 0.102),
                  segs=12, rings=6, rect=palm_rects[1], rot_euler=palm_l_rot, smooth=True)

    # Giant blazing neon-violet almond slit-pupil eye right in the center of Left Palm!
    eye_l_c = palm_l_c + (R_pl @ Vector((0.0, -0.034, 0.0)))
    mb.add_sphere("eye_l", "violet_eye", eye_l_c, (0.066, 0.026, 0.043),
                  segs=12, rings=6, rect=eye_rects[1], rot_euler=palm_l_rot, smooth=True)

    # 5 splayed crimson-dipped fingers fanning out around Left Palm (thumb, index, middle, ring, pinky)!
    l_fingers_local = [
        ((-0.090, -0.005, -0.008), (-0.142, -0.015, -0.016), (-0.185, -0.022, -0.018), [0.025, 0.021, 0.016]),  # thumb (pointing inward!)
        ((-0.040, -0.002,  0.075), (-0.062, -0.010,  0.145), (-0.080, -0.016,  0.205), [0.024, 0.020, 0.014]),  # index
        (( 0.020, -0.002,  0.082), ( 0.034, -0.010,  0.158), ( 0.045, -0.016,  0.222), [0.025, 0.021, 0.015]),  # middle
        (( 0.075, -0.002,  0.052), ( 0.125, -0.010,  0.102), ( 0.172, -0.016,  0.148), [0.023, 0.019, 0.014]),  # ring
        (( 0.092, -0.002, -0.015), ( 0.148, -0.010, -0.018), ( 0.195, -0.016, -0.015), [0.021, 0.018, 0.013]),  # pinky
    ]
    for fi, (p0, p1, p2, rads) in enumerate(l_fingers_local):
        wpts = [palm_l_c + (R_pl @ Vector(p)) for p in (p0, p1, p2)]
        mb.add_tube(f"finger_l_{fi}", "dipped_finger", wpts, rads, segs=6,
                    rect=finger_rects[5 + fi], smooth=True, start_cap=0.4, end_cap=0.9)

    # =========================================================================
    # 4. FIVE JAGGED TATTERED CRIMSON-AND-ASH GHOSTLY SKIRT TENDRILS (Z_min = 0!)
    # =========================================================================
    pelvis_root = Vector((-0.032, 0.065, 0.285))
    tendril_specs = [
        # Longest hero front-left sweeping tendril grounding cleanly onto Z = 0.0!
        ([pelvis_root + Vector((-0.022, -0.010, 0.010)),
          (-0.075, 0.065, 0.205),
          (-0.135, 0.088, 0.125),
          (-0.185, 0.115, 0.055),
          (-0.195, 0.128, 0.012)],  # Lowest grounded apex -> Z_min = 0.0!
         [0.032, 0.036, 0.030, 0.020, 0.008]),
        # Mid-left sweeping tendril
        ([pelvis_root + Vector((-0.012, 0.008, 0.005)),
          (-0.048, 0.095, 0.195),
          (-0.088, 0.132, 0.118),
          (-0.115, 0.155, 0.068)],
         [0.030, 0.034, 0.026, 0.010]),
        # Center-front downward tendril
        ([pelvis_root + Vector(( 0.002, -0.015, 0.008)),
          (-0.020, 0.072, 0.188),
          (-0.038, 0.092, 0.105),
          (-0.055, 0.105, 0.048)],
         [0.034, 0.036, 0.026, 0.009]),
        # Right-side sweeping tendril
        ([pelvis_root + Vector(( 0.024, -0.008, 0.006)),
          ( 0.012, 0.078, 0.192),
          (-0.002, 0.098, 0.118),
          (-0.018, 0.112, 0.062)],
         [0.030, 0.032, 0.024, 0.009]),
        # Far-left upper fluttering tendril (matching palmseer.jpg's outer left wisp!)
        ([pelvis_root + Vector((-0.028, 0.012, 0.018)),
          (-0.098, 0.088, 0.235),
          (-0.175, 0.118, 0.192),
          (-0.228, 0.135, 0.152)],
         [0.026, 0.028, 0.020, 0.008]),
    ]
    for ti, (tpts, thws) in enumerate(tendril_specs):
        thts = [max(0.006, w * 0.42) for w in thws]
        mb.add_tendril(f"skirt_tendril_{ti}", "skirt_tendril", tpts, thws, thts,
                       face_hint=(0.15, -1.0, 0.20), rect=skirt_rects[4 + ti], segs=6, smooth=True)

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X_center=0, Y_center=0, Z_min=0.0, max_ext=1.0
    # =========================================================================
    arr = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    bmin = arr.min(axis=0)
    bmax = arr.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - zmin) / max_ext))
        for v in mb.verts
    ]

    me = bpy.data.meshes.new(MODEL_ID)
    me.from_pydata(norm_verts, [], mb.faces)
    uv_layer = me.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(me.polygons):
        poly.use_smooth = mb.face_smooth[poly_idx]
        uvs_tri = mb.face_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uvs_tri[k]
    me.update()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter with Strict 6px Gutter Dilation
#   Eyeless Pale Bone Mask + Crimson Sinew + Blazing Violet Slit Palm Eyes!
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(4):
        fu = freq_u * (2 ** oct_i)
        fv = freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = 6):
    """6px UV gutter dilation around every island — zero material seam bleed!"""
    W = H = TEX_SIZE
    x0 = max(0, int(math.floor(rect.u0 * W)) - pad_px)
    x1 = min(W, int(math.ceil(rect.u1 * W)) + pad_px)
    y0 = max(0, int(math.floor((1.0 - rect.v1) * H)) - pad_px)
    y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)) + pad_px)
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
    U, V = np.meshgrid(xs, ys)
    lu = np.clip((U - rect.u0) / max(1e-6, rect.u1 - rect.u0), 0.0, 1.0)
    lv = np.clip((V - rect.v0) / max(1e-6, rect.v1 - rect.v0), 0.0, 1.0)
    return x0, y0, x1, y1, lu, lv


def _height_to_normal(height: np.ndarray, strength: float = 1.6) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    ash_lo = np.array([0.46, 0.39, 0.37], dtype=np.float32)
    ash_hi = np.array([0.78, 0.72, 0.69], dtype=np.float32)
    crimson_lo = np.array([0.22, 0.05, 0.08], dtype=np.float32)
    crimson_hi = np.array([0.52, 0.16, 0.21], dtype=np.float32)
    bone_lo = np.array([0.56, 0.49, 0.38], dtype=np.float32)
    bone_hi = np.array([0.82, 0.76, 0.62], dtype=np.float32)

    alb = np.tile(np.array([0.38, 0.14, 0.17], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.62
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "pale_mask":
            # Smooth eyeless pale bone-ash face mask with crimson-sinew temples & wide sly burgundy smirk!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            mottle = _smooth_noise_2d(lu * 2.5, lv * 2.5, seed=101, freq_u=6.0, freq_v=8.0)
            striation = _smooth_noise_2d(lu * 1.5, lv * 6.0, seed=102, freq_u=5.0, freq_v=14.0)

            # Front smooth eyeless pale face (-Y) vs dark crimson sinew along sides/back (+Y)
            face_mask = np.clip((-sy - 0.10) / 0.45, 0.0, 1.0)
            pale_col = ash_lo[None, None, :] * (1.0 - (0.55 * mottle + 0.45 * striation)[:, :, None]) + \
                       ash_hi[None, None, :] * (0.55 * mottle + 0.45 * striation)[:, :, None]
            sinew_col = crimson_lo[None, None, :] * (1.0 - striation[:, :, None]) + crimson_hi[None, None, :] * striation[:, :, None]
            col = sinew_col * (1.0 - face_mask[:, :, None]) + pale_col * face_mask[:, :, None]

            # Wide sly curved burgundy-pink smirking smile across lower front face (sy < -0.35, sz around -0.25)!
            front_m = (sy < -0.28).astype(np.float32)
            z_smile = -0.34 + 0.56 * (sx ** 2)
            d_lip = np.abs(sz - z_smile)
            in_x = np.clip((0.74 - np.abs(sx)) / 0.08, 0.0, 1.0)
            lip_outer = np.exp(-((d_lip / 0.078) ** 2)) * in_x * front_m
            lip_crevice = np.exp(-((d_lip / 0.018) ** 2)) * in_x * front_m
            cheek_fold = np.exp(-(((np.abs(sx) - 0.62) / 0.14) ** 2)) * np.exp(-(((sz + 0.06) / 0.28) ** 2)) * front_m

            lip_col = np.array([0.60, 0.24, 0.30], dtype=np.float32)
            crev_col = np.array([0.12, 0.02, 0.04], dtype=np.float32)
            col = col * (1.0 - 0.35 * cheek_fold[:, :, None]) + crimson_lo[None, None, :] * (0.35 * cheek_fold[:, :, None])
            col = col * (1.0 - 0.88 * lip_outer[:, :, None]) + lip_col[None, None, :] * (0.88 * lip_outer[:, :, None])
            col = col * (1.0 - 0.92 * lip_crevice[:, :, None]) + crev_col[None, None, :] * (0.92 * lip_crevice[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.35 * lip_crevice - 0.20 * cheek_fold - 0.15 * (1.0 - face_mask), 0.42, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 - 0.18 * lip_outer, 0.32, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.40 * striation + 0.45 * lip_outer - 0.75 * lip_crevice - 0.35 * cheek_fold, strength=2.0)

        elif rect.role == "violet_eye":
            # Blazing glossy neon-violet almond eye with radial iris fibers & razor-dark vertical slit pupil!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            # Radial iris glow centered on front pole (sx=0, sz=0, sy=-1)
            r_iris = np.sqrt((sx / 0.88) ** 2 + (sz / 0.88) ** 2)
            ang = np.arctan2(sz, sx)
            fibers = 0.5 + 0.5 * np.sin(ang * 22.0 + r_iris * 6.0)

            core_v = np.array([0.78, 0.32, 1.00], dtype=np.float32)
            bright_v = np.array([0.95, 0.62, 1.00], dtype=np.float32)
            rim_v = np.array([0.28, 0.04, 0.45], dtype=np.float32)

            iris_t = np.clip(1.0 - r_iris, 0.0, 1.0)
            col = rim_v[None, None, :] * (1.0 - iris_t[:, :, None]) + core_v[None, None, :] * iris_t[:, :, None]
            col += (bright_v - core_v)[None, None, :] * (0.45 * fibers * iris_t)[:, :, None]

            # Razor-sharp vertical dark indigo-black cat/reptile slit pupil!
            slit_w = 0.095 * np.clip(1.0 - (sz / 0.72) ** 2, 0.0, 1.0)
            in_slit = ((np.abs(sx) < slit_w) & (np.abs(sz) < 0.72) & (sy < 0.0)).astype(np.float32)
            pupil_col = np.array([0.05, 0.01, 0.10], dtype=np.float32)
            col = col * (1.0 - in_slit[:, :, None]) + pupil_col[None, None, :] * in_slit[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08  # Wet mirror-gloss cornea!
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col * (0.95 * (1.0 - 0.92 * in_slit))[:, :, None], 0.0, 1.0)

        elif rect.role == "palm_flesh":
            # Pale ash-bone open palm ringed with radially pleated dark crimson fleshy eyelids around center!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            mottle = _smooth_noise_2d(lu * 2.5, lv * 2.5, seed=201 + idx, freq_u=6.0, freq_v=6.0)
            r_lid = np.sqrt((sx / 0.78) ** 2 + (sz / 0.62) ** 2)
            ang = np.arctan2(sz, sx)
            pleats = 0.5 + 0.5 * np.sin(ang * 24.0)
            lid_band = np.exp(-(((r_lid - 0.86) / 0.24) ** 2)) * (sy < 0.05).astype(np.float32)
            inner_dark = (r_lid < 0.72).astype(np.float32) * (sy < 0.05).astype(np.float32)

            pale_col = ash_lo[None, None, :] * (1.0 - mottle[:, :, None]) + ash_hi[None, None, :] * mottle[:, :, None]
            lid_col = crimson_lo[None, None, :] * (1.0 - pleats[:, :, None]) + crimson_hi[None, None, :] * pleats[:, :, None]

            col = pale_col * (1.0 - 0.88 * lid_band[:, :, None]) + lid_col * (0.88 * lid_band[:, :, None])
            col = col * (1.0 - 0.65 * inner_dark[:, :, None]) + crimson_lo[None, None, :] * (0.65 * inner_dark[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.35 * lid_band * (1.0 - pleats), 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.58 - 0.16 * lid_band, 0.36, 0.74)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * mottle + 0.65 * lid_band * pleats, strength=2.2)

        elif rect.role == "dipped_finger":
            # Pale ash-bone finger base transitioning to stained deep wine-crimson fingertip (lu -> 1.0)!
            mottle = _smooth_noise_2d(lu * 2.0, lv * 3.0, seed=301 + idx, freq_u=6.0, freq_v=8.0)
            dip = np.clip((lu - 0.62) / 0.26, 0.0, 1.0)
            base_col = ash_lo[None, None, :] * (1.0 - mottle[:, :, None]) + ash_hi[None, None, :] * mottle[:, :, None]
            tip_col = crimson_lo[None, None, :] * (1.0 - 0.6 * mottle[:, :, None]) + crimson_hi[None, None, :] * (0.6 * mottle[:, :, None])
            col = base_col * (1.0 - dip[:, :, None]) + tip_col * dip[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.16 * dip, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.62 - 0.18 * dip, 0.38, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(mottle, strength=1.5)

        elif rect.role in ("torso_orifices", "crimson_sinew", "cowl_flesh"):
            # Fibrous wine-crimson sinew laced with pale bone-ash tendon wraps & ridges (matches palmseer.jpg!)
            fib = _smooth_noise_2d(lu * 2.4, lv * 5.5, seed=401 + idx, freq_u=5.0, freq_v=12.0)
            fine = _smooth_noise_2d(lu * 4.5, lv * 4.5, seed=451 + idx, freq_u=11.0, freq_v=11.0)
            t = np.clip(0.60 * fib + 0.40 * fine, 0.0, 1.0)
            col = crimson_lo[None, None, :] * (1.0 - t[:, :, None]) + crimson_hi[None, None, :] * t[:, :, None]
            # Prominent pale ash-bone tendon wraps along cowl crown & forearms!
            tendon_thresh = 0.48 if rect.role in ("cowl_flesh", "crimson_sinew") else 0.58
            tendon = np.clip((fib - tendon_thresh) / 0.28, 0.0, 1.0) * (0.78 if rect.role == "cowl_flesh" else 0.65)
            if rect.role == "cowl_flesh":
                # Pale bone crest fading toward crimson tip (lu -> 1.0)
                tendon = tendon * np.clip(1.25 - lu * 0.95, 0.15, 1.0)
            col = col * (1.0 - tendon[:, :, None]) + ash_hi[None, None, :] * tendon[:, :, None]

            h_map = 0.55 * fib + 0.35 * fine + 0.35 * tendon
            if rect.role == "torso_orifices":
                # Paint the 2 smaller stacked circular belly orifices on front of torso!
                for (ou, ov, orad) in [(0.56, 0.25, 0.075), (0.74, 0.25, 0.060)]:
                    dr = np.sqrt(((lu - ou) / orad) ** 2 + ((lv - ov) / (orad * 1.4)) ** 2)
                    hole = (dr < 0.46).astype(np.float32)
                    ring = np.exp(-(((dr - 0.72) / 0.24) ** 2))
                    col = col * (1.0 - 0.90 * hole[:, :, None]) + np.array([0.05, 0.01, 0.02])[None, None, :] * (0.90 * hole[:, :, None])
                    col = col * (1.0 - 0.70 * ring[:, :, None]) + np.array([0.62, 0.26, 0.30])[None, None, :] * (0.70 * ring[:, :, None])
                    h_map = h_map + 0.55 * ring - 0.85 * hole

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.12 * fine, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.50 + 0.18 * (1.0 - fib), 0.36, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_map, strength=2.0)

        elif rect.role == "orifice_ring":
            # Radially pleated fleshy crimson upper-chest orifice torus with pale outer bone rim & deep dark center!
            pleats = 0.5 + 0.5 * np.sin(lu * 24.0 * math.pi)
            inner = np.clip(np.sin(lv * 2.0 * math.pi), 0.0, 1.0)
            outer_rim = np.clip(-np.sin(lv * 2.0 * math.pi), 0.0, 1.0)
            col = crimson_lo[None, None, :] * (1.0 - pleats[:, :, None]) + np.array([0.64, 0.24, 0.29])[None, None, :] * pleats[:, :, None]
            col = col * (1.0 - 0.45 * outer_rim[:, :, None]) + bone_hi[None, None, :] * (0.45 * outer_rim[:, :, None])
            col = col * (1.0 - 0.72 * inner[:, :, None]) + np.array([0.05, 0.01, 0.02])[None, None, :] * (0.72 * inner[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 - 0.35 * inner, 0.38, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(pleats, strength=2.4)

        elif rect.role == "bone_harness":
            # Aged ivory-ochre carved bone pauldrons & hip flanges!
            grain = _smooth_noise_2d(lu * 2.5, lv * 4.0, seed=501 + idx, freq_u=6.0, freq_v=8.0)
            col = bone_lo[None, None, :] * (1.0 - grain[:, :, None]) + bone_hi[None, None, :] * grain[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.10 * grain, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.62 + 0.14 * (1.0 - grain), 0.50, 0.80)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=1.5)

        elif rect.role == "skirt_tendril":
            # Tattered crimson-and-pale-ash ghostly skirt strips fading to dark crimson tips!
            streak = _smooth_noise_2d(lu * 1.8, lv * 5.0, seed=601 + idx, freq_u=4.0, freq_v=10.0)
            tip_dark = np.clip((lu - 0.55) / 0.40, 0.0, 1.0)
            pale_band = np.clip((streak - 0.48) / 0.35, 0.0, 1.0) * (1.0 - 0.65 * tip_dark)
            col = crimson_lo[None, None, :] * (1.0 - 0.7 * streak[:, :, None]) + crimson_hi[None, None, :] * (0.7 * streak[:, :, None])
            col = col * (1.0 - 0.65 * pale_band[:, :, None]) + ash_hi[None, None, :] * (0.65 * pale_band[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 - 0.18 * tip_dark, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.58
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(streak, strength=1.7)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Palmseer)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 20)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 20)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -260)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-120, -260)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -540)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.6

    mat.blend_method = "OPAQUE"
    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Cycles CPU Khronos PBR Neutral #808080 Studio + 2x5 Proof Sheet
# ---------------------------------------------------------------------------
def _setup_studio(samples: int = 32, res: int = 512):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - lo.location
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

    add_area("Key",  (-1.8, -2.4, 2.2), (0, 0, 0.44), 110.0, 1.4, (1.00, 0.97, 0.96))
    add_area("Fill", ( 2.2, -1.8, 1.3), (0, 0, 0.44),  48.0, 2.0, (0.94, 0.96, 1.00))
    add_area("Rim",  ( 0.4,  2.5, 1.8), (0, 0, 0.48),  72.0, 1.6, (1.00, 0.96, 0.98))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 50.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def _aim_cam(cam, loc, target, vfov_deg: float | None = None):
    cam.location = Vector(loc)
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if vfov_deg is not None:
        cam.data.sensor_fit = "VERTICAL"
        cam.data.sensor_height = 24.0
        cam.data.lens = 24.0 / (2.0 * math.tan(math.radians(vfov_deg) * 0.5))
    else:
        cam.data.sensor_fit = "AUTO"
        cam.data.lens = 50.0


def _load_font(size: int):
    for fp in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()


def render_proof_sheet(glb_path: Path, metrics: dict) -> Path:
    proof_path = OUT_DIR / "proof_sheet.png"
    with tempfile.TemporaryDirectory(prefix="palm_proof_") as td:
        tdir = Path(td)

        # 1) Render New Sculpt solo views (Matched 3/4, Front -Y, Side/Back 3/4)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam = _setup_studio(samples=32, res=512)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("matched_3q", (-0.55, -1.68, 0.62), (0.0, 0.0, 0.44)),
            ("front",      ( 0.00, -1.78, 0.48), (0.0, 0.0, 0.44)),
            ("side_back",  ( 1.25,  1.30, 0.60), (0.0, 0.0, 0.44)),
        ]
        rendered = {}
        for key, loc, tgt in solo_views:
            _aim_cam(cam, loc, tgt)
            p = tdir / f"{key}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[key] = Image.open(p).convert("RGB")

        # 2) BOPIS Cart Shelf Stop comparison (Z=0.95m, 75 deg vFOV, 2.0m distance)
        #    LEFT: Original attic.glb (2,504 tris) vs RIGHT: New Sculpt (at 0.844m shelf scale!)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam = _setup_studio(samples=32, res=512)

        def make_shelf_box(name, loc, scale, col):
            bpy.ops.mesh.primitive_cube_add(location=loc, scale=scale)
            o = bpy.context.active_object
            o.name = name
            m = bpy.data.materials.new(name + "_mat")
            m.use_nodes = True
            bsdf = m.node_tree.nodes["Principled BSDF"]
            bsdf.inputs["Base Color"].default_value = (*col, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.72
            o.data.materials.append(m)

        shelf_z = 0.65
        make_shelf_box("ShelfDeck", (0, 0.0, shelf_z - 0.03), (1.75, 0.45, 0.03), (0.58, 0.58, 0.56))
        make_shelf_box("ShelfTop",  (0, 0.0, shelf_z + 0.96), (1.75, 0.45, 0.03), (0.54, 0.54, 0.52))
        make_shelf_box("ShelfBack", (0, 0.42, shelf_z + 0.46), (1.75, 0.02, 0.52), (0.28, 0.28, 0.30))

        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(ORIG_SCENERY_GLB))
        imported = [o for o in bpy.data.objects if o not in before]
        orig_objs = [o for o in imported if o.type == "MESH" and o.name.lower() == MODEL_ID]
        for o in imported:
            if o not in orig_objs:
                bpy.data.objects.remove(o, do_unlink=True)
        for o in orig_objs:
            o.parent = None
            o.matrix_world = Matrix.Identity(4)
            arr = np.array([v.co[:] for v in o.data.vertices], dtype=np.float64)
            bmin, bmax = arr.min(axis=0), arr.max(axis=0)
            ext = float((bmax - bmin).max())
            cx, cy, zmin = 0.5 * (bmin[0] + bmax[0]), 0.5 * (bmin[1] + bmax[1]), float(bmin[2])
            for v in o.data.vertices:
                v.co = Vector(((v.co.x - cx) / ext, (v.co.y - cy) / ext, (v.co.z - zmin) / ext))
            o.data.update()
            o.scale = (0.844, 0.844, 0.844)  # Exact shelf max_m = 0.844m!
            o.location = (-0.52, 0.0, shelf_z)
            if o.data.color_attributes:
                orig_mat = bpy.data.materials.new("OrigPalmMat")
                orig_mat.use_nodes = True
                nt = orig_mat.node_tree
                nt.nodes.clear()
                out = nt.nodes.new("ShaderNodeOutputMaterial")
                bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
                bsdf.inputs["Roughness"].default_value = 0.45
                vc = nt.nodes.new("ShaderNodeVertexColor")
                vc.layer_name = o.data.color_attributes[0].name
                nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
                nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.parent = None
            o.scale = (0.844, 0.844, 0.844)
            o.location = (0.52, 0.0, shelf_z)

        _aim_cam(cam, (0.0, -2.00, 0.95), (0.0, 0.0, shelf_z + 0.36), vfov_deg=75.0)
        p_cart = tdir / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        # Compose 2x5 proof sheet (Top: Color, Bottom: Rec.709 Grayscale)
        tile = 512
        gap = 8
        hdr_h = 66
        cap_h = 28
        left_w = 40
        cols = 5
        W_tot = left_w + cols * tile + (cols + 1) * gap
        H_tot = hdr_h + 2 * (cap_h + tile) + 3 * gap

        sheet = Image.new("RGB", (W_tot, H_tot), (22, 20, 26))
        draw = ImageDraw.Draw(sheet)
        f_title = _load_font(22)
        f_sub = _load_font(13)
        f_cap = _load_font(14)
        f_tag = _load_font(13)

        tris = metrics["triangles"]
        red_pct = metrics["comparison_vs_original"]["raw_reduction_pct"]
        draw.text(
            (16, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {DEPARTMENT}) — Neon Vendor Sculpt Proof Sheet "
            f"({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(238, 198, 252),
            font=f_title,
        )
        draw.text(
            (16, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · "
            "BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop (0.844m shelf scale)",
            fill=(182, 186, 198),
            font=f_sub,
        )
        draw.line([(0, hdr_h - 2), (W_tot, hdr_h - 2)], fill=(176, 86, 224), width=2)

        panels = [
            ("Gallery Reference (palmseer.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis_cart"]),
        ]

        def to_rec709_gray(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

        for row_i, is_gray in enumerate([False, True]):
            y_top = hdr_h + gap + row_i * (cap_h + tile + gap)
            bar_col = (162, 74, 212) if not is_gray else (120, 126, 134)
            draw.rectangle([8, y_top, left_w - 8, y_top + cap_h + tile], fill=bar_col)
            row_lbl = "COLOR" if not is_gray else "GRAYSCALE (Rec.709)"
            lbl_im = Image.new("RGBA", (220, 22), (0, 0, 0, 0))
            ImageDraw.Draw(lbl_im).text((4, 3), row_lbl, fill=(240, 240, 245, 255) if not is_gray else (24, 24, 28, 255), font=f_tag)
            lbl_rot = lbl_im.rotate(90, expand=True)
            sheet.paste(lbl_rot, (12, y_top + (cap_h + tile - lbl_rot.height) // 2), lbl_rot)

            for col_i, (label, im_src) in enumerate(panels):
                x0 = left_w + gap + col_i * (tile + gap)
                draw.rectangle([x0, y_top, x0 + tile, y_top + cap_h], fill=(38, 36, 46))
                cap_txt = label if not is_gray else f"{label} [Luma]"
                draw.text((x0 + 8, y_top + 6), cap_txt, fill=(230, 234, 238), font=f_cap)
                im_use = to_rec709_gray(im_src) if is_gray else im_src.copy()

                if col_i == 4:
                    dr2 = ImageDraw.Draw(im_use)
                    sfx = " (Luma)" if is_gray else ""
                    dr2.rectangle([10, tile - 32, 238, tile - 8], fill=(20, 20, 26), outline=(180, 180, 180))
                    dr2.text((16, tile - 27), f"LEFT: Original ({ORIG_RAW_TRIS:,}t){sfx}", fill=(235, 235, 235), font=f_tag)
                    dr2.rectangle([258, tile - 32, tile - 10, tile - 8], fill=(20, 20, 26), outline=(186, 102, 238))
                    dr2.text((264, tile - 27), f"RIGHT: New ({tris:,}t){sfx}", fill=(236, 202, 255), font=f_tag)

                sheet.paste(im_use, (x0, y_top + cap_h))

        sheet.save(proof_path, format="PNG")
    return proof_path


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print(f"[1/6] Building clean low-poly {DISPLAY_NAME} ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_palmseer_mesh()
    tri_count = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f"      Built {len(shells_info)} shells, {tri_count} tris, {len(atlas)} non-overlapping UV slots")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (6px gutter dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    print(f"[3/6] Exporting clean glTF 2.0 {glb_path.name}...")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
    )

    print("[4/6] Running neon_preflight.py + check-sculpt.mjs + check-vendor-mesh.mjs...")
    pf_proc = subprocess.run(
        [PYTHON_EXE, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    raw = pf_proc.stdout
    j0, j1 = raw.find("{"), raw.rfind("}")
    assert j0 >= 0 and j1 > j0, f"Preflight produced no JSON:\nSTDOUT:\n{raw}\nSTDERR:\n{pf_proc.stderr}"
    pf = json.loads(raw[j0 : j1 + 1])
    (OUT_DIR / "preflight.json").write_text(json.dumps(pf, indent=2) + "\n")
    print(f"      Preflight all_passed = {pf['all_passed']}")
    for k, v in pf["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT_JS), str(glb_path)], capture_output=True, text=True)
    cvm_proc = subprocess.run(["node", str(CHECK_VENDOR_MESH_JS), str(glb_path)], capture_output=True, text=True)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}")
    print(f"      check-vendor-mesh.mjs exit={cvm_proc.returncode}: {cvm_proc.stdout.strip() or cvm_proc.stderr.strip()}")

    if not pf["all_passed"] or cs_proc.returncode != 0 or cvm_proc.returncode != 0:
        print("ERROR: Validation failed! Aborting before proof sheet.")
        sys.exit(1)

    print("[5/6] Writing metrics.json...")
    red_pct = round(100.0 * (1.0 - pf["triangles"] / ORIG_RAW_TRIS), 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source_id": GALLERY_ID,
        "department": DEPARTMENT,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": pf["triangles"],
        "raw_gltf_vertices": pf["raw_vertices"],
        "welded_1e5_vertices": pf["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf["welded_topology"]["welded_shells"],
        "materials": pf["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf["extras"],
        "bbox_min_blender_xyz": pf["bbox_min_blender"],
        "bbox_max_blender_xyz": pf["bbox_max_blender"],
        "dimensions_blender_xyz": pf["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf["welded_topology"],
        "normals": pf["normals"],
        "self_intersections": pf["self_intersections"],
        "assemblies": pf["assemblies"],
        "uvs": pf["uvs"],
        "preflight_all_passed": pf["all_passed"],
        "preflight_checks": pf["checks"],
        "file_size_bytes": pf["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_proc.returncode,
            "stdout": [ln for ln in cvm_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_attic_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_attic_glb_note": "Original attic.glb palmseer was 2,504 raw tris vertex-color-only with 0 UVs and glass_nodes=0 (no palmseer_shell).",
            "new_triangles": pf["triangles"],
            "raw_reduction_pct": red_pct,
            "original_dims_blender_xyz": [1.0, 0.60842, 0.8381],
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_p = render_proof_sheet(glb_path, metrics)
    print(f"Done! Proof sheet saved to: {proof_p}")


if __name__ == "__main__":
    main()
