#!/usr/bin/env python3
"""
Neon Vendor Low-Poly Replacement Sculpt Builder:
  nacrelle — Nacrelle (Gallery #144, Front8, scenery/attic.glb)

Single-draw-call OPAQUE PBR glTF 2.0 replacement (~2,500-2,800 tris vs 6,708 raw tris
in attic.glb, >58% reduction!), 4x1024x1024 bespoke PBR textures with strict 6px UV
gutter dilation (iridescent mother-of-pearl nacre, glossy obsidian-black lacquer,
gleaming metallic gold cloisonne rims/filigree, luminous creamy pearls), exact outward
winding with zero repeated edge directions, and Cycles CPU Khronos PBR Neutral #808080
studio 2x5 proof sheet.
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/nacrelle"
TEX_DIR = OUT_DIR / "textures"
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/nacrelle.jpg"
ORIG_SCENERY_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_JS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PYTHON_EXE = sys.executable

MODEL_ID = "nacrelle"
DISPLAY_NAME = "Nacrelle"
GALLERY_ID = 144
DEPARTMENT = "Front8"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Nacrelle"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6708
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
            row = []
            for j in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * j / segs
                p = Vector((rx * sp * math.cos(theta), ry * sp * math.sin(theta), rz * cp))
                row.append(len(verts))
                verts.append(ctr + (R @ p))
            ring_indices.append(row)

        bot_idx = len(verts)
        verts.append(ctr + (R @ Vector((0.0, 0.0, -rz))))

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
        """Watertight closed torus (zero caps, 100% opposite half-edges, zero UV overlaps)."""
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
        end_cap: float = 0.45,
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

    def add_petal_or_ribbon(
        self,
        name: str,
        role: str,
        spine_pts: list,
        half_widths: list[float],
        half_thicks: list[float],
        face_hints: list,
        rect: AtlasRect,
        segs: int = 8,
        cup_depth: float = 0.0,
        smooth: bool = True,
        start_cap: float = 0.010,
        end_cap: float = 0.012,
    ):
        """
        Watertight 3D cupped Art Nouveau shell petal / flowing ribbon!
        At each spine station:
          - T = spine tangent
          - N_face = front-facing normal (projected perp to T)
          - W_ax = width axis = T x N_face (so W_ax x N_face == +T? Wait:
            T x N_face = W_ax => N_face x W_ax = +T! Let's check:
            With U_ax = N_face, V_ax = W_ax: U_ax x V_ax = N_face x W_ax = +T!
            Actually we want lv=0.25 to be FRONT (+N_face) and lv=0.75 to be BACK (-N_face),
            while lv=0.0 and lv=0.5 are the two sharp gold-rimmed lateral edges (+W_ax / -W_ax)!
            Let U_ax = W_ax, V_ax = N_face => U_ax x V_ax = W_ax x N_face.
            To ensure U_ax x V_ax == +T, simply set W_ax = N_face.cross(T).normalized()!
            Check: W_ax x N_face = (N_face x T) x N_face = +T! EXACT!)
          - Around perimeter j=0..segs-1, th = 2*pi*j/segs:
              x_w = cos(th) * hw      (j=0 -> +hw edge, j=segs/2 -> -hw edge)
              y_n = sin(th) * ht + cup_depth * (cos(th)^2 - 0.5)  (j=segs/4 -> +ht FRONT, j=3*segs/4 -> -ht BACK!)
        Guaranteed: 100% outward manifold edges, 0 UV overlaps, gold-rimmed edges at lv=0.0/0.5/1.0,
        luminous nacre FRONT on lv in (0.05..0.45), black-lacquer BACK on lv in (0.55..0.95)!
        """
        pts = [Vector(p) for p in spine_pts]
        n_pts = len(pts)
        assert n_pts >= 2 and len(half_widths) == n_pts and len(half_thicks) == n_pts

        tangents: list[Vector] = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        verts: list[Vector] = []
        rings_idx: list[list[int]] = []

        # Start cap apex
        apex_start = len(verts)
        verts.append(pts[0] - tangents[0] * start_cap)

        for i in range(n_pts):
            T = tangents[i]
            fh = Vector(face_hints[i])
            N_f = (fh - T * fh.dot(T))
            if N_f.length < 1e-5:
                N_f = Vector((0.0, -1.0, 0.0)) - T * (-T.y)
            N_f.normalize()
            W_ax = N_f.cross(T).normalized()  # Guarantees W_ax x N_f == +T!
            hw = half_widths[i]
            ht = half_thicks[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                c, s = math.cos(th), math.sin(th)
                # Subtle lenticular edge taper + gentle shell cupping
                x_w = c * hw
                y_n = s * ht + cup_depth * (c * c - 0.5)
                row.append(len(verts))
                verts.append(pts[i] + W_ax * x_w + N_f * y_n)
            rings_idx.append(row)

        apex_end = len(verts)
        verts.append(pts[-1] + tangents[-1] * end_cap)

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


# ---------------------------------------------------------------------------
# Build Nacrelle (nacrelle, Gallery #144) Mesh + Clean 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_nacrelle_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top-Left: 7 Hero Crest Fan Petals (4x2 grid in u=[0.010, 0.566], v=[0.514, 0.990])
    crest_rects = build_grid_rects("crest", "nacre_crest", 7, cols=4, rows=2,
                                   u0=0.010, v0=0.514, u1=0.566, v1=0.990, pad=0.007)
    crest_rects[3].role = "lacquer_crest_center"  # Iconic tall central black-lacquer + gold filigree plume!
    atlas.extend(crest_rects)

    # Top-Right: Glossy Black Head Orb + Pearls + Gold Bezel/Smile + Body Core
    r_head = reg(AtlasRect("head_orb", "black_lacquer", 0.576, 0.762, 0.806, 0.986))
    r_body = reg(AtlasRect("body_core", "black_lacquer", 0.818, 0.762, 0.988, 0.986))
    acc_rects = build_grid_rects("acc", "pearl", 6, cols=3, rows=2,
                                 u0=0.574, v0=0.514, u1=0.990, v1=0.752, pad=0.007)
    acc_rects[0].role = "pearl"       # forehead_pearl
    acc_rects[1].role = "pearl"       # eye_l
    acc_rects[2].role = "pearl"       # eye_r
    acc_rects[3].role = "gold_metal"  # pearl_bezel
    acc_rects[4].role = "gold_metal"  # gold_smile
    acc_rects[5].role = "gold_metal"  # gold_brow_accent
    atlas.extend(acc_rects)

    # Bottom-Upper: 6 Flowing S-Curved Ribbons (6x1 tall slots!)
    ribbon_rects = build_grid_rects("ribbon", "nacre_ribbon", 6, cols=6, rows=1,
                                    u0=0.010, v0=0.224, u1=0.990, v1=0.504, pad=0.007)
    ribbon_rects[0].role = "lacquer_ribbon"  # Hero lowest grounded black-and-pearl ribbon!
    ribbon_rects[5].role = "lacquer_ribbon"  # Right-side black-and-pearl trailing ribbon!
    atlas.extend(ribbon_rects)

    # Bottom-Lower: 5 Overlapping Scalloped Collar Ruffle Petals (5x1!)
    collar_rects = build_grid_rects("collar", "nacre_collar", 5, cols=5, rows=1,
                                    u0=0.010, v0=0.010, u1=0.990, v1=0.214, pad=0.007)
    atlas.extend(collar_rects)

    # =========================================================================
    # SHELF POSE ROTATION HELPER:
    # Matches attic.glb & nacrelle.jpg natural 3/4 facing (+32 deg yaw around Z)
    # =========================================================================
    YAW = math.radians(32.0)
    R_pose = Euler((0.0, 0.0, YAW), "XYZ").to_matrix()

    def P(x, y, z) -> Vector:
        return R_pose @ Vector((x, y, z))

    def D(x, y, z) -> Vector:
        return (R_pose @ Vector((x, y, z))).normalized()

    # =========================================================================
    # 1. GLOSSY OBSIDIAN-BLACK HEAD ORB, PEARL EYES, GOLD SMILE, FOREHEAD PEARL
    # =========================================================================
    head_c = Vector((0.08, -0.06, 0.545))
    mb.add_sphere("head_orb", "black_lacquer", P(*head_c), (0.118, 0.114, 0.112),
                  segs=20, rings=12, rect=r_head, rot_euler=(0.0, 0.0, YAW), smooth=True)

    # Compact glossy black body/throat anchor right beneath head_orb (unites collar & all 6 ribbons!)
    body_c = Vector((0.05, -0.01, 0.435))
    mb.add_sphere("body_core", "black_lacquer", P(*body_c), (0.072, 0.068, 0.072),
                  segs=10, rings=6, rect=r_body, rot_euler=(0.0, 0.0, YAW), smooth=True)

    # 2 gleaming creamy-white pearl eyes on front face (-Y_local)
    mb.add_sphere("eye_l", "pearl", P(head_c.x - 0.048, head_c.y - 0.098, head_c.z - 0.008),
                  (0.025, 0.022, 0.024), segs=10, rings=6, rect=acc_rects[1], rot_euler=(0.0, 0.0, YAW), smooth=True)
    mb.add_sphere("eye_r", "pearl", P(head_c.x + 0.048, head_c.y - 0.098, head_c.z - 0.008),
                  (0.025, 0.022, 0.024), segs=10, rings=6, rect=acc_rects[2], rot_euler=(0.0, 0.0, YAW), smooth=True)

    # Delicate curved metallic gold smile inlay beneath pearl eyes!
    smile_pts = [
        P(head_c.x - 0.036, head_c.y - 0.096, head_c.z - 0.045),
        P(head_c.x - 0.018, head_c.y - 0.104, head_c.z - 0.055),
        P(head_c.x + 0.000, head_c.y - 0.107, head_c.z - 0.058),
        P(head_c.x + 0.018, head_c.y - 0.104, head_c.z - 0.055),
        P(head_c.x + 0.036, head_c.y - 0.096, head_c.z - 0.045),
    ]
    mb.add_tube("gold_smile", "gold_metal", smile_pts, [0.0055, 0.0065, 0.0070, 0.0065, 0.0055],
                segs=6, rect=acc_rects[4], smooth=True)

    # Hero Forehead Pearl Crown Jewel + Ornate Metallic Gold Bezel Collar!
    pearl_c = Vector((head_c.x, head_c.y - 0.076, head_c.z + 0.084))
    pearl_n = Vector((0.0, -0.78, 0.62)).normalized()
    mb.add_sphere("forehead_pearl", "pearl", P(*pearl_c), (0.050, 0.044, 0.050),
                  segs=14, rings=8, rect=acc_rects[0], rot_euler=(0.0, 0.0, YAW), smooth=True)
    mb.add_torus("pearl_bezel", "gold_metal", P(*(pearl_c - pearl_n * 0.004)), D(*pearl_n),
                 major_r=0.054, minor_r=0.013, segs_u=14, segs_v=6, rect=acc_rects[3], smooth=True)

    # =========================================================================
    # 2. SWEEPING 7-PETAL SCALLOPED MOTHER-OF-PEARL & BLACK-LACQUER CREST FAN
    # =========================================================================
    # Lush overlapping scalloped sea-shell petals spanning symmetrically (-84 deg to +78 deg) with ZERO gaps!
    fan_specs = [
        # (ang_deg, length, max_hw, back_sweep, z_lift, thick)
        (-82.0, 0.360, 0.114, 0.120, -0.02, 0.014),  # 0: far-left lower scallop
        (-55.0, 0.405, 0.124, 0.140,  0.01, 0.015),  # 1: mid-left scallop
        (-28.0, 0.435, 0.128, 0.152,  0.02, 0.016),  # 2: upper-left hero scallop
        (  0.0, 0.455, 0.132, 0.158,  0.03, 0.017),  # 3: CENTER tall black-lacquer & gold plume!
        ( 28.0, 0.425, 0.124, 0.148,  0.02, 0.016),  # 4: upper-right scallop
        ( 54.0, 0.382, 0.116, 0.132,  0.00, 0.015),  # 5: mid-right scallop
        ( 78.0, 0.320, 0.102, 0.108, -0.02, 0.014),  # 6: far-right cheek scallop
    ]

    for pi, (ang_deg, length, max_hw, back_sweep, z_lift, thick) in enumerate(fan_specs):
        ang = math.radians(ang_deg)
        sa, ca = math.sin(ang), math.cos(ang)
        # Subtle Z-layering stagger so neighboring overlapping petals layer cleanly with zero coplanar z-fighting!
        y_stagger = 0.016 * abs(pi - 3)
        # Root embedded deep inside head_orb so contact_components == 1!
        root = Vector((head_c.x + sa * 0.042, head_c.y + 0.016 + y_stagger * 0.4, head_c.z + 0.024 + ca * 0.042))

        ts = [0.0, 0.20, 0.46, 0.72, 0.89, 1.00]
        hw_prof = [0.34, 0.68, 0.94, 1.00, 0.88, 0.52]
        ht_prof = [1.05, 0.96, 0.90, 0.84, 0.74, 0.52]

        s_pts = []
        s_hints = []
        s_hws = []
        s_hts = []
        for t, hwf, htf in zip(ts, hw_prof, ht_prof):
            r_out = t * length
            # Graceful backward cup curve
            by = back_sweep * (t ** 1.45) + y_stagger * t
            px = root.x + sa * r_out
            py = root.y + by
            pz = root.z + ca * r_out + z_lift * t
            s_pts.append(P(px, py, pz))
            # Front normal tilts gently inward toward the viewer (-Y_local)
            s_hints.append(D(-sa * 0.22, -1.0, -ca * 0.15))
            s_hws.append(max_hw * hwf)
            s_hts.append(thick * htf)

        role = "lacquer_crest_center" if pi == 3 else "nacre_crest"
        mb.add_petal_or_ribbon(
            f"crest_petal_{pi}", role,
            spine_pts=s_pts, half_widths=s_hws, half_thicks=s_hts, face_hints=s_hints,
            rect=crest_rects[pi], segs=8, cup_depth=0.010, smooth=True,
            start_cap=0.012, end_cap=0.018,
        )

    # =========================================================================
    # 3. SCALLOPED MOTHER-OF-PEARL COLLAR RUFFLES (5 OVERLAPPING PETALS!)
    # =========================================================================
    collar_specs = [
        # (ang_from_front_deg, len, hw, drop_z, curl_up)
        (-74.0, 0.165, 0.052, -0.055,  0.018),
        (-36.0, 0.160, 0.054, -0.095,  0.004),
        (  0.0, 0.165, 0.056, -0.115, -0.005),
        ( 38.0, 0.155, 0.052, -0.092,  0.008),
        ( 78.0, 0.205, 0.044, -0.035,  0.055),  # Signature upturned right-cheek whisker petal from nacrelle.jpg!
    ]
    for ci, (ang_deg, clen, chw, dz, cup) in enumerate(collar_specs):
        ang = math.radians(ang_deg)
        sa, ca = math.sin(ang), math.cos(ang)
        root = Vector((head_c.x + sa * 0.035, head_c.y - ca * 0.035, head_c.z - 0.088))
        ts = [0.0, 0.35, 0.72, 1.0]
        hw_f = [0.42, 0.90, 1.00, 0.55]
        ht_f = [1.0, 0.88, 0.75, 0.55]
        c_pts, c_hints, c_hws, c_hts = [], [], [], []
        for t, hf, tf in zip(ts, hw_f, ht_f):
            px = root.x + sa * (clen * t)
            py = root.y - ca * (clen * t * 0.78)
            pz = root.z + dz * t + cup * (t ** 2.0)
            c_pts.append(P(px, py, pz))
            c_hints.append(D(sa * 0.35, -ca * 0.85, 0.38))
            c_hws.append(chw * hf)
            c_hts.append(0.011 * tf)
        mb.add_petal_or_ribbon(
            f"collar_petal_{ci}", "nacre_collar",
            spine_pts=c_pts, half_widths=c_hws, half_thicks=c_hts, face_hints=c_hints,
            rect=collar_rects[ci], segs=6, cup_depth=0.005, smooth=True,
            start_cap=0.008, end_cap=0.010,
        )

    # =========================================================================
    # 4. SIX FLOWING ART NOUVEAU TAIL STREAMERS & CURLED RIBBONS
    #    (Ribbon 0's graceful S-loop grounds cleanly onto Z = 0.0!)
    # =========================================================================
    # All coordinates defined directly in WORLD space (already matching the sweeping left-back trail
    # of nacrelle.jpg & attic.glb!) and rooted solidly into P(*body_c)!
    anchor = P(*body_c)

    # Ribbon 0: HERO LOWEST GROUNDED S-CURVE RIBBON (glossy black outer curve + pearl underside + gold rim!)
    # Sweeps gracefully down-right beneath collar, arches smoothly down-left to kiss Z = 0.0 with gentle curl!
    r0_pts = [
        anchor + Vector(( 0.01,  0.00,  0.00)),
        Vector(( 0.09, -0.01, 0.33)),
        Vector(( 0.07,  0.01, 0.22)),
        Vector((-0.02,  0.03, 0.12)),
        Vector((-0.14,  0.05, 0.07)),
        Vector((-0.27,  0.05, 0.035)),
        Vector((-0.37,  0.03, 0.012)),  # Smooth grounded lowest curve (Z_min == 0.0 after normalize!)
        Vector((-0.44,  0.01, 0.042)),  # Graceful sweeping upward left tip!
    ]
    r0_hws = [0.026, 0.034, 0.038, 0.038, 0.036, 0.032, 0.024, 0.012]
    r0_hts = [0.014, 0.014, 0.013, 0.013, 0.012, 0.011, 0.010, 0.007]
    r0_hints = [(0.10, -1.0, 0.20)] * len(r0_pts)
    mb.add_petal_or_ribbon("ribbon_0_hero_low", "lacquer_ribbon", r0_pts, r0_hws, r0_hts, r0_hints,
                           ribbon_rects[0], segs=8, cup_depth=0.003, smooth=True, start_cap=0.012, end_cap=0.012)

    # Ribbon 1: BROAD SHIMMERING MOTHER-OF-PEARL MID-LOWER FIN RIBBON!
    r1_pts = [
        anchor + Vector((-0.01,  0.00,  0.00)),
        Vector(( 0.00, -0.02, 0.35)),
        Vector((-0.08,  0.01, 0.26)),
        Vector((-0.19,  0.03, 0.21)),
        Vector((-0.28,  0.05, 0.22)),
        Vector((-0.32,  0.06, 0.26)),
    ]
    r1_hws = [0.034, 0.052, 0.062, 0.058, 0.042, 0.018]
    r1_hts = [0.013, 0.013, 0.012, 0.012, 0.010, 0.008]
    r1_hints = [(0.0, -1.0, 0.2)] * len(r1_pts)
    mb.add_petal_or_ribbon("ribbon_1_nacre_low", "nacre_ribbon", r1_pts, r1_hws, r1_hts, r1_hints,
                           ribbon_rects[1], segs=8, cup_depth=0.004, smooth=True, start_cap=0.012, end_cap=0.012)

    # Ribbon 2: LONG SWEEPING MID-LEFT S-WAVE MOTHER-OF-PEARL RIBBON (curling down at far-left tip!)
    r2_pts = [
        anchor + Vector((-0.02,  0.01,  0.01)),
        Vector((-0.07,  0.02, 0.38)),
        Vector((-0.17,  0.05, 0.32)),
        Vector((-0.29,  0.07, 0.29)),
        Vector((-0.41,  0.07, 0.31)),
        Vector((-0.49,  0.06, 0.27)),
        Vector((-0.51,  0.05, 0.21)),  # Signature hooked downward curl!
    ]
    r2_hws = [0.030, 0.046, 0.054, 0.054, 0.046, 0.030, 0.014]
    r2_hts = [0.013, 0.012, 0.012, 0.011, 0.010, 0.009, 0.007]
    r2_hints = [(0.0, -1.0, 0.15), (0.0, -0.95, 0.25), (0.0, -0.92, 0.35),
                (0.0, -0.95, 0.25), (0.0, -0.98, 0.10), (-0.1, -0.98, -0.1), (-0.15, -0.95, -0.2)]
    mb.add_petal_or_ribbon("ribbon_2_sweep_mid", "nacre_ribbon", r2_pts, r2_hws, r2_hts, r2_hints,
                           ribbon_rects[2], segs=8, cup_depth=0.004, smooth=True, start_cap=0.012, end_cap=0.012)

    # Ribbon 3: UPPER BACK-LEFT PLAYFUL UPWARD-CURLING TENDRIL RIBBON (signature far-left curl in nacrelle.jpg!)
    r3_pts = [
        anchor + Vector((-0.02,  0.02,  0.04)),
        Vector((-0.10,  0.05, 0.48)),
        Vector((-0.22,  0.09, 0.46)),
        Vector((-0.34,  0.11, 0.44)),
        Vector((-0.44,  0.10, 0.47)),
        Vector((-0.50,  0.08, 0.53)),
        Vector((-0.48,  0.07, 0.58)),  # Playful upturned Art Nouveau tendril curl!
    ]
    r3_hws = [0.026, 0.036, 0.044, 0.044, 0.038, 0.026, 0.012]
    r3_hts = [0.012, 0.011, 0.010, 0.010, 0.009, 0.008, 0.007]
    r3_hints = [(0.0, -1.0, 0.15)] * len(r3_pts)
    mb.add_petal_or_ribbon("ribbon_3_upper_curl", "nacre_ribbon", r3_pts, r3_hws, r3_hts, r3_hints,
                           ribbon_rects[3], segs=8, cup_depth=0.004, smooth=True, start_cap=0.012, end_cap=0.012)

    # Ribbon 4: BROAD LUSH INNER MOTHER-OF-PEARL PETAL FIN (tucked gracefully between ribbons 2 & 3!)
    r4_pts = [
        anchor + Vector((-0.02,  0.02,  0.02)),
        Vector((-0.11,  0.06, 0.42)),
        Vector((-0.23,  0.10, 0.38)),
        Vector((-0.35,  0.12, 0.39)),
        Vector((-0.40,  0.12, 0.42)),
    ]
    r4_hws = [0.032, 0.054, 0.068, 0.062, 0.028]
    r4_hts = [0.012, 0.011, 0.011, 0.010, 0.008]
    r4_hints = [(0.0, -1.0, 0.25)] * len(r4_pts)
    mb.add_petal_or_ribbon("ribbon_4_inner_fin", "nacre_ribbon", r4_pts, r4_hws, r4_hts, r4_hints,
                           ribbon_rects[4], segs=8, cup_depth=0.005, smooth=True, start_cap=0.012, end_cap=0.012)

    # Ribbon 5: RIGHT-SIDE TRAILING GLOSSY BLACK & PEARL ACCENT RIBBON (framing viewer's right!)
    r5_pts = [
        anchor + Vector(( 0.03,  0.01, -0.01)),
        Vector(( 0.13,  0.00, 0.36)),
        Vector(( 0.18,  0.02, 0.28)),
        Vector(( 0.16,  0.04, 0.21)),
        Vector(( 0.10,  0.05, 0.18)),
    ]
    r5_hws = [0.022, 0.028, 0.030, 0.024, 0.012]
    r5_hts = [0.012, 0.012, 0.011, 0.010, 0.007]
    r5_hints = [(0.55, -0.80, 0.20)] * len(r5_pts)
    mb.add_petal_or_ribbon("ribbon_5_right_curl", "lacquer_ribbon", r5_pts, r5_hws, r5_hts, r5_hints,
                           ribbon_rects[5], segs=8, cup_depth=0.003, smooth=True, start_cap=0.012, end_cap=0.012)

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
#   Iridescent Mother-of-Pearl (Nacre) + Glossy Obsidian-Black Lacquer +
#   Gleaming Metallic Gold Cloisonne Rims & Filigree + Luminous Creamy Pearls!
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


def _height_to_normal(height: np.ndarray, strength: float = 1.4) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _paint_nacre_field(lu: np.ndarray, lv: np.ndarray, seed: int = 10):
    """Luminous swirling pastel iridescent mother-of-pearl (ivory, rose-pink, mint-aqua, lavender)."""
    n1 = _smooth_noise_2d(lu * 1.3, lv * 2.0, seed=seed, freq_u=3.0, freq_v=4.0)
    n2 = _smooth_noise_2d(lu * 2.0 + 0.40 * n1, lv * 2.5 - 0.40 * n1, seed=seed + 37, freq_u=4.0, freq_v=5.0)
    wave = 0.5 + 0.5 * np.sin((lu * 3.4 + lv * 2.8 + n1 * 2.6) * math.pi)
    wave2 = 0.5 + 0.5 * np.cos((lu * 2.2 - lv * 4.0 + n2 * 2.8) * math.pi)

    ivory = np.array([0.96, 0.94, 0.92], dtype=np.float32)
    rose  = np.array([0.99, 0.58, 0.82], dtype=np.float32)
    mint  = np.array([0.50, 0.96, 0.82], dtype=np.float32)
    lilac = np.array([0.74, 0.66, 0.99], dtype=np.float32)

    col = (
        ivory[None, None, :] * 0.34
        + rose[None, None, :] * (0.44 * wave * (1.0 - 0.38 * wave2))[:, :, None]
        + mint[None, None, :] * (0.44 * (1.0 - wave) * wave2)[:, :, None]
        + lilac[None, None, :] * (0.34 * wave2 * (1.0 - 0.35 * n2))[:, :, None]
    )
    # Pearly bright diagonal shimmer bands!
    shimmer = np.exp(-(((wave - 0.52) / 0.14) ** 2)) * 0.16
    col = np.clip(col + shimmer[:, :, None], 0.0, 1.0)
    return col, n1, n2


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    lacquer_col = np.array([0.055, 0.052, 0.058], dtype=np.float32)
    gold_lo = np.array([0.76, 0.58, 0.24], dtype=np.float32)
    gold_hi = np.array([0.98, 0.84, 0.46], dtype=np.float32)

    alb = np.tile(lacquer_col, (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.18
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "black_lacquer":
            # Glossy obsidian-black enamel lacquer with subtle micro-sheen!
            micro = _smooth_noise_2d(lu * 2.0, lv * 2.0, seed=101 + idx, freq_u=6.0, freq_v=6.0)
            col = lacquer_col[None, None, :] * (0.85 + 0.30 * micro[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.13 + 0.05 * micro, 0.10, 0.20)  # Mirror-gloss black lacquer!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(micro, strength=0.35)

        elif rect.role == "pearl":
            # Luminous satin-gloss creamy white pearl with delicate rose-ivory iridescence!
            n1 = _smooth_noise_2d(lu * 2.0, lv * 2.0, seed=201 + idx, freq_u=4.0, freq_v=4.0)
            zenith = np.clip(lv, 0.0, 1.0)
            p_lo = np.array([0.86, 0.82, 0.80], dtype=np.float32)
            p_hi = np.array([1.00, 0.98, 0.95], dtype=np.float32)
            t = np.clip(0.35 * n1 + 0.65 * zenith, 0.0, 1.0)
            col = p_lo[None, None, :] * (1.0 - t[:, :, None]) + p_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14  # Lustrous polished pearl!
            orm[y0:y1, x0:x1, 2] = 0.06
            emi[y0:y1, x0:x1] = col * 0.10  # Subtle inner pearl luminosity!

        elif rect.role == "gold_metal":
            # Gleaming brushed Art Nouveau metallic champagne-gold wire & bezel!
            brush = _smooth_noise_2d(lu * 5.0, lv * 3.0, seed=301 + idx, freq_u=8.0, freq_v=6.0)
            t = np.clip(0.55 * brush + 0.45 * np.sin(lv * math.pi), 0.0, 1.0)
            col = gold_lo[None, None, :] * (1.0 - t[:, :, None]) + gold_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.98
            orm[y0:y1, x0:x1, 1] = np.clip(0.18 + 0.08 * (1.0 - brush), 0.14, 0.28)
            orm[y0:y1, x0:x1, 2] = 0.94  # True gleaming gold!
            nrm[y0:y1, x0:x1] = _height_to_normal(brush, strength=0.5)

        elif rect.role in ("nacre_crest", "lacquer_crest_center"):
            # Art Nouveau scalloped crest petal:
            #   - lv in (0..0.5): FRONT face; lv in (0.5..1.0): BACK face (black lacquer + gold trim!)
            #   - Lateral edges around lv = 0.0, 0.5, 1.0 + scalloped tip lu > 0.90: METALLIC GOLD CLOISONNE WIRE RIM!
            nacre_col, n1, n2 = _paint_nacre_field(lu, lv, seed=401 + idx * 17)
            gold_col = gold_lo[None, None, :] * (1.0 - 0.5 * n1[:, :, None]) + gold_hi[None, None, :] * (0.5 * n1[:, :, None])

            # Distance to lateral edges (lv=0, 0.5, 1.0)
            d_edge = np.minimum(np.minimum(lv, np.abs(lv - 0.5)), 1.0 - lv)
            edge_rim = (d_edge < 0.055).astype(np.float32)
            tip_rim = (lu > 0.91).astype(np.float32)

            is_back = (lv > 0.50).astype(np.float32)

            if rect.role == "nacre_crest":
                # Outer glossy black-lacquer scalloped crescent tip (lu in [0.76, 0.91]) with gold inner divider wire!
                tip_lacquer = ((lu > 0.76) & (lu <= 0.91)).astype(np.float32)
                divider_wire = (np.abs(lu - 0.76) < 0.022).astype(np.float32) * (1.0 - is_back)
                # Delicate gold filigree scroll curl inside black crescent tip!
                scroll_u = (lu - 0.835) / 0.055
                scroll_v = (lv - 0.25) / 0.16
                r_sc = np.sqrt(scroll_u * scroll_u + scroll_v * scroll_v)
                filigree = (np.abs(r_sc - 0.62) < 0.12).astype(np.float32) * tip_lacquer * (1.0 - is_back)

                # Front face: luminous mother-of-pearl + black crescent tip; Back face: obsidian lacquer with subtle nacre veins!
                front_col = nacre_col * (1.0 - tip_lacquer[:, :, None]) + lacquer_col[None, None, :] * tip_lacquer[:, :, None]
                back_col = lacquer_col[None, None, :] * 0.82 + nacre_col * 0.18
                base_col = front_col * (1.0 - is_back[:, :, None]) + back_col * is_back[:, :, None]
                gold_m = np.clip(np.maximum.reduce([edge_rim, tip_rim, divider_wire, filigree]), 0.0, 1.0)
            else:
                # Central tall plume: iconic black-lacquer centerpiece with ornate gold Art Nouveau scrolls + nacre flank margins!
                v_front_dist = np.abs(lv - 0.25)
                center_lacquer = ((v_front_dist < 0.11) | (lu > 0.74)).astype(np.float32)
                div_wire = (np.abs(v_front_dist - 0.11) < 0.018).astype(np.float32) * (lu <= 0.74).astype(np.float32) * (1.0 - is_back)
                # Gold filigree scroll near crown tip!
                sc1 = np.sqrt(((lu - 0.82) / 0.06) ** 2 + ((lv - 0.20) / 0.06) ** 2)
                sc2 = np.sqrt(((lu - 0.82) / 0.06) ** 2 + ((lv - 0.30) / 0.06) ** 2)
                filigree = ((np.abs(sc1 - 0.65) < 0.14) | (np.abs(sc2 - 0.65) < 0.14)).astype(np.float32) * (1.0 - is_back)

                front_col = nacre_col * (1.0 - center_lacquer[:, :, None]) + lacquer_col[None, None, :] * center_lacquer[:, :, None]
                back_col = lacquer_col[None, None, :] * 0.90 + nacre_col * 0.10
                base_col = front_col * (1.0 - is_back[:, :, None]) + back_col * is_back[:, :, None]
                gold_m = np.clip(np.maximum.reduce([edge_rim, tip_rim, div_wire, filigree]), 0.0, 1.0)

            col = base_col * (1.0 - gold_m[:, :, None]) + gold_col * gold_m[:, :, None]
            is_nacre = (1.0 - gold_m) * (1.0 - is_back) * (lu <= 0.75).astype(np.float32)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 + 0.08 * gold_m, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.15 + 0.07 * gold_m + 0.04 * n2, 0.12, 0.28)
            orm[y0:y1, x0:x1, 2] = np.clip(0.92 * gold_m + 0.12 * is_nacre, 0.0, 0.95)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * n1 + 0.55 * gold_m, strength=1.5)
            emi[y0:y1, x0:x1] = np.clip(nacre_col * (0.14 * is_nacre)[:, :, None], 0.0, 0.25)

        elif rect.role == "nacre_collar":
            # Delicate scalloped mother-of-pearl throat collar petals with gleaming gold cloisonne rims!
            nacre_col, n1, n2 = _paint_nacre_field(lu, lv, seed=601 + idx * 13)
            gold_col = gold_lo[None, None, :] * 0.4 + gold_hi[None, None, :] * 0.6
            d_edge = np.minimum(np.minimum(lv, np.abs(lv - 0.5)), 1.0 - lv)
            gold_m = np.clip(((d_edge < 0.065) | (lu > 0.89)).astype(np.float32), 0.0, 1.0)
            col = nacre_col * (1.0 - gold_m[:, :, None]) + gold_col[None, None, :] * gold_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 + 0.06 * gold_m, 0.12, 0.26)
            orm[y0:y1, x0:x1, 2] = np.clip(0.92 * gold_m + 0.10 * (1.0 - gold_m), 0.0, 0.94)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n1 + 0.50 * gold_m, strength=1.3)
            emi[y0:y1, x0:x1] = np.clip(nacre_col * (0.12 * (1.0 - gold_m))[:, :, None], 0.0, 0.22)

        elif rect.role in ("nacre_ribbon", "lacquer_ribbon"):
            # Flowing S-curved ribbons: luminous iridescent mother-of-pearl front + glossy black lacquer reverse + gold wire rims!
            nacre_col, n1, n2 = _paint_nacre_field(lu * 1.6, lv, seed=701 + idx * 19)
            gold_col = gold_lo[None, None, :] * 0.4 + gold_hi[None, None, :] * 0.6
            d_edge = np.minimum(np.minimum(lv, np.abs(lv - 0.5)), 1.0 - lv)
            gold_rim = ((d_edge < 0.075) | (lu > 0.93)).astype(np.float32)
            is_back = (lv > 0.50).astype(np.float32)

            if rect.role == "nacre_ribbon":
                base_col = nacre_col * (1.0 - is_back[:, :, None]) + lacquer_col[None, None, :] * is_back[:, :, None]
                gold_m = gold_rim
                is_nacre = (1.0 - gold_m) * (1.0 - is_back)
            else:
                # Hero lacquer-and-pearl ribbon: glossy obsidian-black upper half transitioning to luminous pearl curl!
                lac_band = (lu < 0.58).astype(np.float32)
                filigree_line = (np.abs(lv - 0.25) < 0.016).astype(np.float32) * lac_band * (1.0 - is_back)
                front_col = lacquer_col[None, None, :] * lac_band[:, :, None] + nacre_col * (1.0 - lac_band[:, :, None])
                base_col = front_col * (1.0 - is_back[:, :, None]) + lacquer_col[None, None, :] * is_back[:, :, None]
                gold_m = np.clip(np.maximum(gold_rim, filigree_line), 0.0, 1.0)
                is_nacre = (1.0 - gold_m) * (1.0 - is_back) * (1.0 - lac_band)

            col = base_col * (1.0 - gold_m[:, :, None]) + gold_col[None, None, :] * gold_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = np.clip(0.15 + 0.07 * gold_m, 0.12, 0.26)
            orm[y0:y1, x0:x1, 2] = np.clip(0.92 * gold_m + 0.12 * is_nacre, 0.0, 0.94)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.28 * n1 + 0.55 * gold_m, strength=1.4)
            emi[y0:y1, x0:x1] = np.clip(nacre_col * (0.14 * is_nacre)[:, :, None], 0.0, 0.24)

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
# Single OPAQUE PBR Material (M_Nacrelle)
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
    nrm_map.inputs["Strength"].default_value = 0.75
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -540)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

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
    bg.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # Exact sRGB #808080!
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

    add_area("Key",  (-1.8, -2.4, 2.2), (0, 0, 0.48), 115.0, 1.4, (1.00, 0.98, 0.96))
    add_area("Fill", ( 2.2, -1.8, 1.3), (0, 0, 0.48),  52.0, 2.0, (0.94, 0.98, 1.00))
    add_area("Rim",  ( 0.4,  2.5, 1.8), (0, 0, 0.52),  78.0, 1.6, (1.00, 0.98, 0.94))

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
    with tempfile.TemporaryDirectory(prefix="nac_proof_") as td:
        tdir = Path(td)

        # 1) Render New Sculpt solo views (Matched 3/4, Front -Y, Side/Back 3/4)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam = _setup_studio(samples=32, res=512)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("matched_3q", (-0.35, -1.80, 0.62), (0.0, 0.0, 0.48)),
            ("front",      ( 0.00, -1.85, 0.52), (0.0, 0.0, 0.48)),
            ("side_back",  ( 1.25,  1.35, 0.62), (0.0, 0.0, 0.48)),
        ]
        rendered = {}
        for key, loc, tgt in solo_views:
            _aim_cam(cam, loc, tgt)
            p = tdir / f"{key}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[key] = Image.open(p).convert("RGB")

        # 2) BOPIS Cart Shelf Stop comparison (Z=0.95m, 75 deg vFOV, 2.0m distance)
        #    LEFT: Original attic.glb (6,708 tris) vs RIGHT: New Sculpt (at 0.682m shelf scale!)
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

        shelf_z = 0.72
        make_shelf_box("ShelfDeck", (0, 0.0, shelf_z - 0.03), (1.45, 0.38, 0.03), (0.58, 0.58, 0.56))
        make_shelf_box("ShelfTop",  (0, 0.0, shelf_z + 0.88), (1.45, 0.38, 0.03), (0.54, 0.54, 0.52))
        make_shelf_box("ShelfBack", (0, 0.36, shelf_z + 0.43), (1.45, 0.02, 0.48), (0.28, 0.28, 0.30))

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
            o.scale = (0.682, 0.682, 0.682)  # Exact shelf max_m = 0.682m!
            o.location = (-0.42, 0.0, shelf_z)
            if o.data.color_attributes:
                orig_mat = bpy.data.materials.new("OrigNacMat")
                orig_mat.use_nodes = True
                nt = orig_mat.node_tree
                nt.nodes.clear()
                out = nt.nodes.new("ShaderNodeOutputMaterial")
                bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
                bsdf.inputs["Roughness"].default_value = 0.35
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
            o.scale = (0.682, 0.682, 0.682)
            o.location = (0.42, 0.0, shelf_z)

        _aim_cam(cam, (0.0, -2.00, 0.95), (0.0, 0.0, shelf_z + 0.34), vfov_deg=75.0)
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

        sheet = Image.new("RGB", (W_tot, H_tot), (22, 22, 26))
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
            fill=(248, 228, 236),
            font=f_title,
        )
        draw.text(
            (16, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · "
            "BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop (0.682m shelf scale)",
            fill=(182, 188, 198),
            font=f_sub,
        )
        draw.line([(0, hdr_h - 2), (W_tot, hdr_h - 2)], fill=(214, 178, 96), width=2)

        panels = [
            ("Gallery Reference (nacrelle.jpg)", ref_im),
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
            bar_col = (206, 170, 96) if not is_gray else (120, 126, 134)
            draw.rectangle([8, y_top, left_w - 8, y_top + cap_h + tile], fill=bar_col)
            row_lbl = "COLOR" if not is_gray else "GRAYSCALE (Rec.709)"
            lbl_im = Image.new("RGBA", (220, 22), (0, 0, 0, 0))
            ImageDraw.Draw(lbl_im).text((4, 3), row_lbl, fill=(24, 24, 28, 255), font=f_tag)
            lbl_rot = lbl_im.rotate(90, expand=True)
            sheet.paste(lbl_rot, (12, y_top + (cap_h + tile - lbl_rot.height) // 2), lbl_rot)

            for col_i, (label, im_src) in enumerate(panels):
                x0 = left_w + gap + col_i * (tile + gap)
                draw.rectangle([x0, y_top, x0 + tile, y_top + cap_h], fill=(38, 40, 46))
                cap_txt = label if not is_gray else f"{label} [Luma]"
                draw.text((x0 + 8, y_top + 6), cap_txt, fill=(230, 234, 238), font=f_cap)
                im_use = to_rec709_gray(im_src) if is_gray else im_src.copy()

                if col_i == 4:
                    dr2 = ImageDraw.Draw(im_use)
                    sfx = " (Luma)" if is_gray else ""
                    dr2.rectangle([10, tile - 32, 238, tile - 8], fill=(20, 22, 26), outline=(180, 180, 180))
                    dr2.text((16, tile - 27), f"LEFT: Original ({ORIG_RAW_TRIS:,}t){sfx}", fill=(235, 235, 235), font=f_tag)
                    dr2.rectangle([258, tile - 32, tile - 10, tile - 8], fill=(20, 22, 26), outline=(228, 188, 108))
                    dr2.text((264, tile - 27), f"RIGHT: New ({tris:,}t){sfx}", fill=(252, 236, 198), font=f_tag)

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
    obj, atlas, shells_info = build_nacrelle_mesh()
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
            "original_attic_glb_note": "Original attic.glb nacrelle was 6,708 raw tris vertex-color-only with 0 UVs and glass_nodes=0 (no nacrelle_shell).",
            "new_triangles": pf["triangles"],
            "raw_reduction_pct": red_pct,
            "original_dims_blender_xyz": [0.77877, 0.65352, 1.0],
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
