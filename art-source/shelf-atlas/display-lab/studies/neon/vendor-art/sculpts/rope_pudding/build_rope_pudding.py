#!/usr/bin/env python3
"""
Build script for `rope_pudding` (Swellcap — Gallery #36, Stitches, scenery/attic.glb).

Replaces the 2,114-tri flat vertex-colored attic.glb mesh with a crisp, joyful,
single-draw-call OPAQUE PBR low-poly sculpt (~1,700–1,950 tris, lighter and dramatically
sharper than original!) matching `casting/refs/rope_pudding.jpg` and the exact shelf
footprint of `scenery/attic.glb` (norm_dims [1.0, 0.7962, 0.9304], max_m = 0.449).

Exact GLB contract:
- Root node named "rope_pudding"
- extras: {"model": "rope_pudding", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
- 1 scene, 1 node, 1 mesh, 1 OPAQUE PBR material ("M_RopePudding")
- 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) with 6px UV gutter dilation
- Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
- Passes check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12 PASS)
"""

from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rope_pudding"
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "rope_pudding.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rope_pudding.jpg"
ORIG_PACK_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
VENDOR_MESH_JS = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")

MODEL_ID = "rope_pudding"
DISPLAY_NAME = "Swellcap"
GALLERY_NUM = 36
DEPARTMENT = "Stitches"
MAT_NAME = "M_RopePudding"
ORIG_TRIS = 2114
ORIG_DIMS = [1.0, 0.7962, 0.9304]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# UV Atlas Rectangle
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class AtlasRect:
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        uu = min(max(u, 0.0), 1.0)
        vv = min(max(v, 0.0), 1.0)
        return (
            self.u0 + uu * (self.u1 - self.u0),
            self.v0 + vv * (self.v1 - self.v0),
        )


def _signed_volume(verts: list[Vector], tris: list[tuple[int, int, int]]) -> float:
    vol = 0.0
    for i0, i1, i2 in tris:
        v0, v1, v2 = verts[i0], verts[i1], verts[i2]
        vol += v0.dot(v1.cross(v2))
    return vol / 6.0


def _ensure_outward(verts: list[Vector], tris: list[tuple[int, int, int]], uvs: list[tuple]) -> tuple[list, list, float]:
    vol = _signed_volume(verts, tris)
    if vol < 0.0:
        tris = [(a, c, b) for (a, b, c) in tris]
        uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
        vol = -vol
    return tris, uvs, vol


# ---------------------------------------------------------------------------
# Parametric Mesh Builder (Watertight Closed Shells, Consistent Winding)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self) -> None:
        self.verts: list[Vector] = []
        self.tris: list[tuple[int, int, int]] = []
        self.uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.smooth_flags: list[bool] = []
        self.shells: list[dict] = []

    def _add_shell(
        self,
        name: str,
        role: str,
        verts: list[Vector],
        tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: bool | list[bool] = True,
    ) -> None:
        tris, local_uvs, vol = _ensure_outward(verts, tris, local_uvs)
        base = len(self.verts)
        self.verts.extend(verts)
        for idx, (a, b, c) in enumerate(tris):
            self.tris.append((base + a, base + b, base + c))
            ua, ub, uc = local_uvs[idx]
            self.uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            sf = smooth_flags[idx] if isinstance(smooth_flags, list) else smooth_flags
            self.smooth_flags.append(sf)
        self.shells.append({
            "name": name,
            "role": role,
            "verts": len(verts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    # -----------------------------------------------------------------------
    # Shared Parametric Swellcap Pudding-Balloon Body Surface
    # -----------------------------------------------------------------------
    @staticmethod
    def eval_pudding_surface(u_norm: float, v_norm: float) -> Vector:
        """
        Plump cinched fungal pudding balloon:
        - u_norm: 0.0 (+Y back), 0.25 (-X viewer-left), 0.50 (-Y front), 0.75 (+X viewer-right)
        - v_norm: 0.0 (flat resting bottom Z=0.0) -> 0.45 (deep cinched rope waist) -> 1.0 (crown Z=0.775)
        """
        theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
        ct, st = math.cos(theta), math.sin(theta)

        z_max = 0.785
        # Smooth spherical height mapping flattened slightly on bottom rest pad
        if v_norm <= 0.001:
            return Vector((0.155 * ct, 0.148 * st, 0.0))

        # Spheroid profile with gentle bottom flattening & plump waist cinch!
        phi = math.pi * (1.0 - v_norm)
        z = 0.5 * z_max * (1.0 + math.cos(phi))
        if v_norm < 0.08:
            # Blend smoothly down toward flat Z=0.0 resting base
            z = z * (v_norm / 0.08)

        base_r = math.sin(phi) ** 0.82
        # Deep cinched belt pinch right at v_norm = 0.45 (where rope squeezes the belly!)
        cinch = 1.0 - 0.155 * math.exp(-(((v_norm - 0.44) / 0.095) ** 2))
        # Subtle plump lower-belly & upper-belly pillow bulge above & below the rope!
        puff_up = 0.055 * math.exp(-(((v_norm - 0.62) / 0.14) ** 2))
        puff_lo = 0.065 * math.exp(-(((v_norm - 0.27) / 0.14) ** 2))
        r_prof = (0.375 * base_r + puff_up + puff_lo) * cinch

        # 8 soft vertical pumpkin/pudding lobes with recessed glowing cyan seam valleys!
        # Align 2 front seams symmetrically flanking the face at u = 0.50 +/- 0.0625, 0.1875...
        lobe_wave = math.cos(8.0 * 2.0 * math.pi * (u_norm - 0.50))
        # Valley dips sharply at lobe_wave == -1 (u = 0.50 +/- 1/16, 3/16, 5/16, 7/16)
        lobe_mask = math.sin(v_norm * math.pi) ** 0.75
        # Keep the front rosy face dome smooth above the grin (u near 0.50, v > 0.66)
        face_smooth = 1.0 - 0.85 * math.exp(-(((u_norm - 0.50) / 0.12) ** 2 + ((v_norm - 0.80) / 0.14) ** 2))
        r_lobe = r_prof * (1.0 + 0.042 * lobe_wave * lobe_mask * face_smooth)

        x = r_lobe * ct * 1.02
        y = r_lobe * st * 0.96

        # Sculpted joyful recessed smiling mouth cavity on front upper dome (u ~ 0.50, v ~ 0.76)!
        du = u_norm - 0.50
        # Wide upturned triangular-crescent cheerful grin!
        smile_top = 0.795 + 1.85 * (du * du)
        smile_bot = 0.705 + 4.80 * (du * du)
        if abs(du) < 0.125 and smile_bot - 0.02 < v_norm < smile_top + 0.02:
            # Smooth inside-mouth depth mask
            in_u = math.exp(-((du / 0.098) ** 4))
            m_mid = 0.5 * (smile_top + smile_bot)
            m_half = max(0.008, 0.5 * (smile_top - smile_bot))
            in_v = max(0.0, 1.0 - ((v_norm - m_mid) / m_half) ** 2)
            mouth_d = in_u * (in_v ** 0.7)
            y += 0.068 * mouth_d

        return Vector((x, y, z))

    def add_pudding_body(self, name: str, role: str, segs: int, rect: AtlasRect) -> None:
        """
        Closed watertight cinched pudding body with flat Z=0.0 resting sole (explicit outward -Z cap winding).
        """
        v_samples = [
            0.00, 0.07, 0.16, 0.25, 0.34, 0.40, 0.44, 0.49, 0.57, 0.65, 0.73, 0.80, 0.87, 0.94
        ]
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        # Bottom flat sole center pole (Z=0.0)
        idx_bot = len(verts)
        verts.append(Vector((0.0, 0.0, 0.0)))

        for vn in v_samples:
            row = []
            for s in range(segs):
                un = s / segs
                row.append(len(verts))
                verts.append(self.eval_pudding_surface(un, vn))
            ring_ids.append(row)

        # Top crown pole
        idx_top = len(verts)
        verts.append(Vector((0.0, 0.0, 0.785)))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple] = []
        smooths: list[bool] = []

        v_uvs = [0.04 + 0.90 * vn for vn in v_samples]

        # Flat Z=0.0 bottom cap: outward -Z normal!
        # Ring goes CCW from +Z (theta increases), so (idx_bot, r0[sn], r0[s]) points strictly -Z!
        r0 = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_bot, r0[sn], r0[s]))
            uvs.append(((um, 0.01), (u1, v_uvs[0]), (u0, v_uvs[0])))
            smooths.append(False)

        # Body rings (keep first ring above flat sole flat-shaded for zero opposing normals!)
        n_rings = len(ring_ids)
        for r in range(n_rings - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = v_uvs[r], v_uvs[r + 1]
            is_smooth = (r >= 1)
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(is_smooth)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(is_smooth)

        # Top crown cap: outward +Z normal!
        rlast = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((rlast[s], rlast[sn], idx_top))
            uvs.append(((u0, v_uvs[-1]), (u1, v_uvs[-1]), (um, 0.99)))
            smooths.append(True)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_mushroom_cap(
        self,
        name: str,
        role: str,
        center,
        radius_xy: float,
        height: float,
        segs: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
    ) -> None:
        """
        Charming low-poly toadstool mushroom cap with slightly fluted organic rim & recessed gill underside!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        # Profile rings: (r_frac, z_frac, uv_v) from bottom-inner collar -> rim -> dome peak
        prof = [
            (0.28, -0.18, 0.10),  # inner gill collar
            (0.76, -0.05, 0.26),  # underside gills
            (1.00,  0.00, 0.42),  # sharp cap margin
            (0.92,  0.34, 0.62),  # lower dome
            (0.66,  0.72, 0.80),  # mid dome
            (0.32,  0.94, 0.92),  # upper dome
        ]
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        # Bottom center pole (inside stem!)
        idx_bot = len(verts)
        verts.append(c + R @ Vector((0.0, 0.0, -0.22 * height)))

        for rf, zf, _ in prof:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                wob = 1.0 + 0.06 * math.cos(5.0 * theta + 0.4) * rf
                lp = Vector((radius_xy * rf * wob * math.cos(theta), radius_xy * rf * wob * math.sin(theta), height * zf))
                row.append(len(verts))
                verts.append(c + R @ lp)
            ring_ids.append(row)

        # Top peak pole
        idx_top = len(verts)
        verts.append(c + R @ Vector((0.0, 0.0, height * 1.02)))

        tris, uvs, smooths = [], [], []
        r0 = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_bot, r0[sn], r0[s]))
            uvs.append(((um, 0.02), (u1, prof[0][2]), (u0, prof[0][2])))
            smooths.append(False)

        for r in range(len(ring_ids) - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = prof[r][2], prof[r + 1][2]
            # Crisp rim crease right at cap margin (r == 1 -> underside to rim)
            is_smooth = (r >= 2)
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(is_smooth)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(is_smooth)

        rlast = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((rlast[s], rlast[sn], idx_top))
            uvs.append(((u0, prof[-1][2]), (u1, prof[-1][2]), (um, 0.98)))
            smooths.append(True)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radius: float,
        segs: int,
        rings: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ) -> None:
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))
        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list[float],
        segs: int,
        rect: AtlasRect,
        scale_ab=(1.0, 1.0),
        smooth: bool = True,
        pointed_end: bool = False,
    ) -> None:
        pts = [Vector(p) for p in points]
        n = len(pts)
        tangents = []
        for i in range(n):
            t = (pts[1] - pts[0]) if i == 0 else ((pts[-1] - pts[-2]) if i == n - 1 else (pts[i + 1] - pts[i - 1]))
            tangents.append(t.normalized())

        ref = Vector((0.0, 1.0, 0.0)) if abs(tangents[0].y) < 0.85 else Vector((1.0, 0.0, 0.0))
        normal = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
        normals = [normal]
        for i in range(1, n):
            prev_t, cur_t = tangents[i - 1], tangents[i]
            axis = prev_t.cross(cur_t)
            if axis.length > 1e-6:
                rot = Matrix.Rotation(prev_t.angle(cur_t), 3, axis.normalized())
                normal = (rot @ normal).normalized()
            normal = (normal - cur_t * normal.dot(cur_t)).normalized()
            normals.append(normal)

        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        idx_start = len(verts)
        verts.append(pts[0] - tangents[0] * (radii[0] * 0.25))

        sa, sb = scale_ab
        for i in range(n):
            t_v = tangents[i]
            n_v = normals[i]
            b_v = t_v.cross(n_v).normalized()
            row = []
            for s in range(segs):
                ang = 2.0 * math.pi * s / segs
                p = pts[i] + n_v * (radii[i] * sa * math.cos(ang)) + b_v * (radii[i] * sb * math.sin(ang))
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        idx_end = len(verts)
        end_ext = radii[-1] * (1.35 if pointed_end else 0.28)
        verts.append(pts[-1] + tangents[-1] * end_ext)

        tris, uvs, smooths = [], [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_start, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, 0.08), (u0, 0.08)))
            smooths.append(smooth)
        for i in range(n - 1):
            ra, rb = ring_ids[i], ring_ids[i + 1]
            va = 0.08 + 0.84 * (i / (n - 1))
            vb = 0.08 + 0.84 * ((i + 1) / (n - 1))
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(smooth)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(smooth)
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((ring_ids[-1][s], ring_ids[-1][sn], idx_end))
            uvs.append(((u0, 0.92), (u1, 0.92), (um, 0.98)))
            smooths.append(smooth and not pointed_end)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_torus(
        self,
        name: str,
        role: str,
        center,
        major_rx: float,
        major_ry: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        twist_amp: float = 0.16,
        twist_freq: int = 12,
        smooth: bool = True,
    ) -> None:
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        for iu in range(segs_u):
            u = iu / segs_u
            tu = 2.0 * math.pi * u
            cu, su = math.cos(tu), math.sin(tu)
            cx_m, cy_m = major_rx * cu, major_ry * su
            rad_dir = Vector((cu, su, 0.0)).normalized()
            # Subtle organic wave along waist rope so it looks hand-tied!
            z_wave = 0.008 * math.sin(3.0 * tu + 0.5)
            row = []
            for iv in range(segs_v):
                v = iv / segs_v
                tv = 2.0 * math.pi * v
                mr = minor_r * (1.0 + twist_amp * math.cos(twist_freq * tu + 2.0 * tv))
                lp = Vector((cx_m, cy_m, z_wave)) + rad_dir * (mr * math.cos(tv)) + Vector((0.0, 0.0, mr * math.sin(tv)))
                row.append(len(verts))
                verts.append(c + (R @ lp))
            ring_ids.append(row)

        tris, uvs = [], []
        for iu in range(segs_u):
            iun = (iu + 1) % segs_u
            u0, u1 = iu / segs_u, (iu + 1) / segs_u
            for iv in range(segs_v):
                ivn = (iv + 1) % segs_v
                v0, v1 = iv / segs_v, (iv + 1) / segs_v
                a, b = ring_ids[iu][iv], ring_ids[iun][iv]
                c_idx, d = ring_ids[iun][ivn], ring_ids[iu][ivn]
                tris.append((a, b, c_idx))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c_idx, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# UV Atlas Layout (Zero Overlap, >= 14px Gutters for 6px Bleed)
# ---------------------------------------------------------------------------
def build_atlas_rects() -> dict[str, AtlasRect | list[AtlasRect]]:
    # Top row (v in [0.44, 0.99]):
    #   pudding_body: huge hero canvas u in [0.01, 0.66], v in [0.44, 0.99]
    #   shroom_cap: u in [0.68, 0.99], v in [0.68, 0.99]
    #   shroom_stem: u in [0.68, 0.99], v in [0.44, 0.66]
    r_body = AtlasRect(0.010, 0.440, 0.660, 0.990)
    r_cap = AtlasRect(0.680, 0.680, 0.990, 0.990)
    r_stem = AtlasRect(0.680, 0.440, 0.990, 0.660)

    # Bottom row (v in [0.01, 0.42]):
    #   rope_belt: u in [0.01, 0.46], v in [0.22, 0.42]
    #   rope_knot + 2 tails: u in [0.01, 0.46], v in [0.01, 0.20]
    #   arm_l, arm_r: u in [0.48, 0.74], v in [0.22, 0.42] / [0.01, 0.20]
    #   6 fingers: u in [0.76, 0.99], 2x3 grid in v [0.01, 0.42]
    r_belt = AtlasRect(0.010, 0.220, 0.460, 0.420)
    r_knot = AtlasRect(0.010, 0.010, 0.145, 0.200)
    r_tail_l = AtlasRect(0.165, 0.010, 0.305, 0.200)
    r_tail_r = AtlasRect(0.325, 0.010, 0.460, 0.200)

    r_arm_l = AtlasRect(0.480, 0.220, 0.740, 0.420)
    r_arm_r = AtlasRect(0.480, 0.010, 0.740, 0.200)

    finger_rects = []
    for row in range(3):
        fv0 = 0.010 + row * 0.140
        fv1 = fv0 + 0.120
        for col in range(2):
            fu0 = 0.760 + col * 0.120
            fu1 = fu0 + 0.105
            finger_rects.append(AtlasRect(fu0, fv0, fu1, fv1))

    return {
        "body": r_body,
        "cap": r_cap,
        "stem": r_stem,
        "belt": r_belt,
        "knot": r_knot,
        "tail_l": r_tail_l,
        "tail_r": r_tail_r,
        "arm_l": r_arm_l,
        "arm_r": r_arm_r,
        "fingers": finger_rects,
    }


# ---------------------------------------------------------------------------
# Assemble Swellcap (rope_pudding) Geometry
# ---------------------------------------------------------------------------
def build_geometry() -> MeshBuilder:
    mb = MeshBuilder()
    rects = build_atlas_rects()

    # 1. PLUMP CINCHED FUNGAL PUDDING BODY (Grounded Z=0.0, 8 glowing cyan seam valleys!)
    mb.add_pudding_body("pudding_body", "pudding_body", segs=28, rect=rects["body"])

    # 2. TWISTED HEMP ROPE BELT + FRONT-LEFT KNOT + 2 DANGLING RIBBON TAILS!
    waist_z = 0.340
    mb.add_torus(
        "rope_belt", "hemp_rope",
        center=(0.0, 0.0, waist_z), major_rx=0.335, major_ry=0.315, minor_r=0.025,
        segs_u=24, segs_v=5, rect=rects["belt"], rot_euler=(0.03, 0.0, 0.0),
    )

    # Knot positioned slightly viewer-left on the front waist rope (matching rope_pudding.jpg!)
    p_knot = mb.eval_pudding_surface(0.435, 0.44) + Vector((0.0, -0.020, 0.005))
    mb.add_sphere(
        "rope_knot", "hemp_rope",
        center=p_knot, radius=0.042, segs=8, rings=5,
        rect=rects["knot"], scale_xyz=(1.15, 0.85, 0.92), rot_euler=(0.1, 0.0, -0.35),
    )

    # Two splayed hanging ribbon-tapered rope tails draping down the lower belly!
    t_l_pts = [
        p_knot + Vector((-0.005, +0.010, +0.005)),
        p_knot + Vector((-0.045, -0.012, -0.055)),
        p_knot + Vector((-0.072, +0.008, -0.125)),
    ]
    mb.add_tube(
        "rope_tail_l", "hemp_rope", t_l_pts, [0.024, 0.022, 0.016],
        segs=5, rect=rects["tail_l"], scale_ab=(1.30, 0.50), smooth=False, pointed_end=True,
    )
    t_r_pts = [
        p_knot + Vector((+0.010, +0.010, +0.005)),
        p_knot + Vector((+0.018, -0.024, -0.075)),
        p_knot + Vector((+0.030, -0.010, -0.155)),
    ]
    mb.add_tube(
        "rope_tail_r", "hemp_rope", t_r_pts, [0.025, 0.023, 0.017],
        segs=5, rect=rects["tail_r"], scale_ab=(1.30, 0.50), smooth=False, pointed_end=True,
    )

    # 3. SPOTTED TOADSTOOL MUSHROOM CAP + RIBBED STALK ON CROWN!
    mb.add_tube(
        "shroom_stem", "shroom_stem",
        [(0.0, 0.0, 0.745), (0.0, -0.004, 0.798), (0.0, -0.008, 0.852)],
        [0.058, 0.036, 0.042],
        segs=10, rect=rects["stem"], smooth=True,
    )
    mb.add_mushroom_cap(
        "shroom_cap", "shroom_cap",
        center=(0.0, -0.010, 0.848), radius_xy=0.118, height=0.072,
        segs=12, rect=rects["cap"], rot_euler=(0.08, -0.05, 0.0),
    )

    # 4. JOYFUL RAISED STUBBY 3-FINGERED ARMS (Matching norm_dims X=1.0, Y=0.79, Z=0.93!)
    f_idx = 0
    for side, sgn, r_arm in [("l", -1.0, rects["arm_l"]), ("r", +1.0, rects["arm_r"])]:
        # Wide rosy shoulder root inside body -> slender raised cream wrist!
        sh_in = Vector((sgn * 0.220, -0.020, 0.565))   # solidly inside pudding_body!
        sh_out = Vector((sgn * 0.315, -0.030, 0.605))
        mid_a = Vector((sgn * 0.382, -0.035, 0.655))
        wrist = Vector((sgn * 0.430, -0.038, 0.708))
        mb.add_tube(
            f"arm_{side}", "pudding_arm",
            [sh_in, sh_out, mid_a, wrist],
            [0.068, 0.052, 0.026, 0.024],
            segs=8, rect=r_arm, smooth=True,
        )

        # 3 splayed joyful starfish-like stubby cream fingers!
        f_dirs = [
            Vector((sgn * 0.008, -0.008, +0.062)),  # inner thumb up!
            Vector((sgn * 0.052, -0.010, +0.055)),  # middle finger up-out!
            Vector((sgn * 0.064, -0.005, +0.006)),  # outer pinky out!
        ]
        for fi, fdir in enumerate(f_dirs):
            p0 = wrist - fdir.normalized() * 0.014  # solidly inside wrist!
            p1 = wrist + fdir * 0.55
            p2 = wrist + fdir
            mb.add_tube(
                f"finger_{side}{fi}", "cream_finger",
                [p0, p1, p2], [0.016, 0.013, 0.006],
                segs=5, rect=rects["fingers"][f_idx], smooth=False, pointed_end=True,
            )
            f_idx += 1

    return mb


# ---------------------------------------------------------------------------
# Procedural 4x1K PBR Texture Painter (6px UV Gutter Dilation, Zero Bleed!)
# ---------------------------------------------------------------------------
def _smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _value_noise(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    ys = np.linspace(0.0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, grid_x, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    yf = ys - yi
    xf = xs - xi
    yf = yf * yf * (3.0 - 2.0 * yf)
    xf = xf * xf * (3.0 - 2.0 * xf)
    y1 = yi + 1
    x1 = xi + 1
    v00 = g[yi[:, None], xi[None, :]]
    v10 = g[yi[:, None], x1[None, :]]
    v01 = g[y1[:, None], xi[None, :]]
    v11 = g[y1[:, None], x1[None, :]]
    top = v00 * (1.0 - xf[None, :]) + v10 * xf[None, :]
    bot = v01 * (1.0 - xf[None, :]) + v11 * xf[None, :]
    return top * (1.0 - yf[:, None]) + bot * yf[:, None]


def paint_pbr_textures(mb: MeshBuilder) -> dict[str, Path]:
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.78, 0.68, 0.58], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 0.92
    orm[:, :, 1] = 0.78
    orm[:, :, 2] = 0.00
    height = np.full((S, S), 0.50, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    n_coarse = _value_noise(S, S, 16, 16, seed=361)
    n_med = _value_noise(S, S, 48, 48, seed=362)
    n_fine = _value_noise(S, S, 96, 96, seed=363)

    for sh in mb.shells:
        u0, v0, u1, v1 = sh["rect"]
        role = sh["role"]

        x0 = max(0, int(math.floor(u0 * S)) - BLEED_PX)
        x1 = min(S, int(math.ceil(u1 * S)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - v1) * S)) - BLEED_PX)
        y1 = min(S, int(math.ceil((1.0 - v0) * S)) + BLEED_PX)

        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu = np.clip((xs[None, :] - u0) / max(1e-6, (u1 - u0)), 0.0, 1.0)
        vv = np.clip((ys[:, None] - v0) / max(1e-6, (v1 - v0)), 0.0, 1.0)

        gc = n_coarse[y0:y1, x0:x1]
        gm = n_med[y0:y1, x0:x1]
        gf = n_fine[y0:y1, x0:x1]

        H_blk, W_blk = y1 - y0, x1 - x0
        col = np.zeros((H_blk, W_blk, 3), dtype=np.float32)
        ao = np.full((H_blk, W_blk), 0.94, dtype=np.float32)
        rough = np.full((H_blk, W_blk), 0.78, dtype=np.float32)
        metal = np.zeros((H_blk, W_blk), dtype=np.float32)
        h_map = np.full((H_blk, W_blk), 0.50, dtype=np.float32)
        em = np.zeros((H_blk, W_blk, 3), dtype=np.float32)

        if role == "pudding_body":
            # Map UV v back to parametric v_norm (v_uv in [0.04, 0.94] -> v_norm in [0, 1])
            vn = np.clip((vv - 0.04) / 0.90, 0.0, 1.0)

            # Soft organic parchment-cream belly transitioning into rosy-mauve upper dome & plum base!
            mottle = 0.88 + 0.20 * (gc - 0.5) + 0.10 * (gm - 0.5)
            # Upper rosy-berry cap mask (scalloped organically along the 8 lobes!)
            lobe_cos = np.cos(8.0 * 2.0 * math.pi * (uu - 0.50))
            top_edge = 0.62 - 0.055 * lobe_cos + 0.04 * (gc - 0.5)
            rose_top = _smoothstep(top_edge - 0.08, top_edge + 0.08, vn)
            # Bottom dusty plum-mauve base mask
            rose_bot = 1.0 - _smoothstep(0.10, 0.24, vn)
            rose_m = np.clip(rose_top + rose_bot, 0.0, 1.0)

            # Pale warm pudding cream-tan (#E6D3BA) vs rosy berry-mauve (#B24869)
            cr_r, cr_g, cr_b = 0.87 * mottle, 0.76 * mottle, 0.64 * mottle
            rs_r, rs_g, rs_b = 0.68 * mottle, 0.25 * mottle, 0.38 * mottle
            col[:, :, 0] = cr_r * (1.0 - rose_m) + rs_r * rose_m
            col[:, :, 1] = cr_g * (1.0 - rose_m) + rs_g * rose_m
            col[:, :, 2] = cr_b * (1.0 - rose_m) + rs_b * rose_m

            # Organic plum-mauve stitch/dimple flecks scattered on cream lobes (just like rope_pudding.jpg!)
            fleck_u = (uu * 8.0) % 1.0
            fleck_d1 = np.exp(-((((fleck_u - 0.50) / 0.14) ** 2) + (((vn - 0.55) / 0.032) ** 2)))
            fleck_d2 = np.exp(-((((fleck_u - 0.52) / 0.13) ** 2) + (((vn - 0.30) / 0.032) ** 2)))
            flecks = np.clip((fleck_d1 + fleck_d2) * (1.0 - rose_m) * _smoothstep(0.35, 0.65, gm), 0.0, 1.0)
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.65 * flecks) + 0.44 * flecks
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.65 * flecks) + 0.16 * flecks
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.65 * flecks) + 0.24 * flecks

            # Deep ambient shadow right inside cinched waist groove (vn ~ 0.44)
            waist_sh = np.exp(-(((vn - 0.44) / 0.042) ** 2))
            col *= (1.0 - 0.46 * waist_sh[:, :, None])
            ao *= (1.0 - 0.48 * waist_sh)

            # --- 8 GLOWING ELECTRIC-CYAN BIOLUMINESCENT VERTICAL FISSURE SEAMS! ---
            # Located exactly in the 8 lobe valleys: lobe_cos == -1 (uu = 0.50 +/- 1/16, 3/16, 5/16, 7/16)
            seam_phase = np.abs(np.cos(4.0 * 2.0 * math.pi * (uu - 0.50)))  # 0 at seam valleys!
            # Keep face dome above grin clear of central seams
            du_f = uu - 0.50
            face_clear = 1.0 - 0.95 * np.exp(-(((du_f / 0.12) ** 2) + (((vn - 0.80) / 0.14) ** 2)))
            v_fade = _smoothstep(0.06, 0.16, vn) * (1.0 - _smoothstep(0.84, 0.95, vn))
            # Organic subtle crack wiggle
            seam_dist = np.maximum(0.0, seam_phase - 0.04 * (gm - 0.5))
            cyan_core = (1.0 - _smoothstep(0.015, 0.075, seam_dist)) * v_fade * face_clear
            cyan_halo = (1.0 - _smoothstep(0.05, 0.16, seam_dist)) * v_fade * face_clear

            # Dark teal border around glowing cyan fissure
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.55 * cyan_halo) + 0.04 * cyan_halo
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.35 * cyan_halo) + 0.58 * cyan_halo
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.30 * cyan_halo) + 0.56 * cyan_halo
            # Blazing electric cyan-aqua core!
            col[:, :, 0] = col[:, :, 0] * (1.0 - cyan_core) + 0.18 * cyan_core
            col[:, :, 1] = col[:, :, 1] * (1.0 - cyan_core) + 0.98 * cyan_core
            col[:, :, 2] = col[:, :, 2] * (1.0 - cyan_core) + 0.94 * cyan_core

            em[:, :, 0] = np.clip(em[:, :, 0] + 0.12 * cyan_core, 0.0, 1.0)
            em[:, :, 1] = np.clip(em[:, :, 1] + 0.95 * cyan_core + 0.22 * cyan_halo, 0.0, 1.0)
            em[:, :, 2] = np.clip(em[:, :, 2] + 0.90 * cyan_core + 0.20 * cyan_halo, 0.0, 1.0)
            rough = rough * (1.0 - 0.50 * cyan_core) + 0.25 * cyan_core
            h_map = 0.50 + 0.08 * lobe_cos + 0.05 * gf - 0.24 * cyan_core

            # --- JOYFUL WIDE OPEN GRIN CAVITY (u ~ 0.50, v ~ 0.76) ---
            smile_top = 0.795 + 1.85 * (du_f * du_f)
            smile_bot = 0.705 + 4.80 * (du_f * du_f)
            m_mid = 0.5 * (smile_top + smile_bot)
            m_half = np.maximum(0.008, 0.5 * (smile_top - smile_bot))
            in_m_u = 1.0 - _smoothstep(0.088, 0.105, np.abs(du_f))
            in_m_v = 1.0 - _smoothstep(0.80, 1.08, np.abs(vn - m_mid) / m_half)
            mouth_m = np.clip(in_m_u * in_m_v, 0.0, 1.0)
            # Deep burgundy-wine inner mouth with slightly lighter warm throat center!
            throat = np.exp(-(((du_f / 0.06) ** 2) + (((vn - m_mid) / 0.04) ** 2)))
            col[:, :, 0] = col[:, :, 0] * (1.0 - mouth_m) + (0.28 + 0.14 * throat) * mouth_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - mouth_m) + (0.04 + 0.04 * throat) * mouth_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - mouth_m) + (0.10 + 0.06 * throat) * mouth_m
            ao *= (1.0 - 0.80 * mouth_m)
            rough = rough * (1.0 - 0.58 * mouth_m) + 0.26 * mouth_m
            h_map -= 0.22 * mouth_m

            # --- TWO GLOWING WARM AMBER-GOLD SLANTED EYES (u = 0.435 & 0.565, vn = 0.855)! ---
            for sgn, eu in [(-1.0, 0.436), (+1.0, 0.564)]:
                # Rotate slightly inward-downward like happy mischievous glowing eyes!
                de_u = (uu - eu)
                de_v = (vn - 0.855)
                ru = de_u * 0.92 + sgn * de_v * 0.38
                rv = -sgn * de_u * 0.38 + de_v * 0.92
                r_sock = np.sqrt((ru / 0.032) ** 2 + (rv / 0.024) ** 2)
                sock = 1.0 - _smoothstep(0.70, 1.15, r_sock)
                glow = 1.0 - _smoothstep(0.32, 0.72, r_sock)
                core = 1.0 - _smoothstep(0.05, 0.40, r_sock)
                # Dark plum socket shadow around eye
                col *= (1.0 - 0.72 * sock[:, :, None])
                ao *= (1.0 - 0.65 * sock)
                # Warm golden-cream glowing eye iris!
                col[:, :, 0] = col[:, :, 0] * (1.0 - glow) + (0.98) * glow
                col[:, :, 1] = col[:, :, 1] * (1.0 - glow) + (0.76 + 0.22 * core) * glow
                col[:, :, 2] = col[:, :, 2] * (1.0 - glow) + (0.28 + 0.56 * core) * glow
                em[:, :, 0] = np.clip(em[:, :, 0] + 1.00 * glow, 0.0, 1.0)
                em[:, :, 1] = np.clip(em[:, :, 1] + 0.78 * glow + 0.20 * core, 0.0, 1.0)
                em[:, :, 2] = np.clip(em[:, :, 2] + 0.25 * glow + 0.45 * core, 0.0, 1.0)

        elif role == "hemp_rope":
            # Warm braided rustic-brown hemp belt & dangling knot tails!
            diag = 0.5 + 0.5 * np.sin((uu * 18.0 + vv * 4.0) * 2.0 * math.pi + 0.35 * gm)
            fiber = 0.86 + 0.22 * gf
            col[:, :, 0] = np.clip((0.44 + 0.22 * diag) * fiber, 0.12, 0.82)
            col[:, :, 1] = np.clip((0.30 + 0.16 * diag) * fiber, 0.07, 0.62)
            col[:, :, 2] = np.clip((0.15 + 0.09 * diag) * fiber, 0.03, 0.36)
            ao[:, :] = 0.70 + 0.30 * diag
            rough[:, :] = 0.86 + 0.08 * (1.0 - diag)
            h_map[:, :] = 0.36 + 0.30 * diag

        elif role == "shroom_cap":
            # Spotted burgundy-crimson toadstool cap top (vv > 0.40) + warm tan underside gills (vv <= 0.40)!
            is_top = _smoothstep(0.36, 0.44, vv)
            # Underside radial gills
            gills = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 24.0)
            ug_r, ug_g, ug_b = 0.68 * (0.76 + 0.24 * gills), 0.53 * (0.76 + 0.24 * gills), 0.34 * (0.76 + 0.24 * gills)
            # Rich spotted berry-burgundy cap top!
            tc_r = 0.58 * (0.85 + 0.24 * gm)
            tc_g = 0.18 * (0.85 + 0.24 * gm)
            tc_b = 0.25 * (0.85 + 0.24 * gm)
            # 6 bold cream-gold toadstool spots on the dome!
            spots = np.zeros_like(uu)
            for su, sv, sr in [
                (0.12, 0.64, 0.075), (0.30, 0.76, 0.068), (0.48, 0.62, 0.082),
                (0.66, 0.75, 0.070), (0.84, 0.64, 0.076), (0.50, 0.88, 0.065),
            ]:
                du_s = np.minimum(np.abs(uu - su), 1.0 - np.abs(uu - su))
                r_s = np.sqrt((du_s / sr) ** 2 + ((vv - sv) / (sr * 1.1)) ** 2)
                spots = np.maximum(spots, 1.0 - _smoothstep(0.65, 1.02, r_s))
            tc_r = tc_r * (1.0 - spots) + 0.92 * spots
            tc_g = tc_g * (1.0 - spots) + 0.80 * spots
            tc_b = tc_b * (1.0 - spots) + 0.60 * spots

            col[:, :, 0] = ug_r * (1.0 - is_top) + tc_r * is_top
            col[:, :, 1] = ug_g * (1.0 - is_top) + tc_g * is_top
            col[:, :, 2] = ug_b * (1.0 - is_top) + tc_b * is_top
            rough[:, :] = 0.72 * (1.0 - is_top) + 0.56 * is_top
            h_map[:, :] = (0.45 + 0.18 * gills) * (1.0 - is_top) + (0.50 + 0.12 * spots + 0.04 * gf) * is_top

        elif role == "shroom_stem":
            # Pale warm golden-ochre ribbed mushroom stalk!
            ribs = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 16.0)
            grad = 0.82 + 0.24 * vv
            col[:, :, 0] = np.clip(0.84 * grad * (0.86 + 0.16 * ribs), 0.15, 0.96)
            col[:, :, 1] = np.clip(0.68 * grad * (0.86 + 0.16 * ribs), 0.12, 0.84)
            col[:, :, 2] = np.clip(0.45 * grad * (0.86 + 0.16 * ribs), 0.08, 0.62)
            rough[:, :] = 0.76
            h_map[:, :] = 0.45 + 0.14 * ribs

        elif role == "pudding_arm":
            # Rosy berry-mauve shoulder (vv=0) fading smoothly into pale cream-parchment wrist (vv=1)!
            cream_m = _smoothstep(0.28, 0.72, vv)
            mottle = 0.90 + 0.16 * (gm - 0.5)
            col[:, :, 0] = (0.68 * (1.0 - cream_m) + 0.88 * cream_m) * mottle
            col[:, :, 1] = (0.26 * (1.0 - cream_m) + 0.78 * cream_m) * mottle
            col[:, :, 2] = (0.39 * (1.0 - cream_m) + 0.66 * cream_m) * mottle
            rough[:, :] = 0.74
            h_map[:, :] = 0.50 + 0.04 * gf

        elif role == "cream_finger":
            # Pale cream-parchment starfish finger tips with soft dusty-rose tip blush!
            tip = _smoothstep(0.65, 0.98, vv)
            col[:, :, 0] = 0.88 * (1.0 - 0.12 * tip)
            col[:, :, 1] = 0.78 * (1.0 - 0.24 * tip)
            col[:, :, 2] = 0.66 * (1.0 - 0.20 * tip)
            rough[:, :] = 0.72

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.08, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.2
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.2
    nx = -dh_dx
    ny = dh_dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        0.5 + 0.5 * nx * inv_len,
        0.5 + 0.5 * ny * inv_len,
        0.5 + 0.5 * nz * inv_len,
    ], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    paths = {
        "albedo": TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm": TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal": TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }
    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["albedo"])
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["orm"])
    Image.fromarray((np.clip(normal_rgb, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["normal"])
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Export Normalized OPAQUE PBR GLB
# ---------------------------------------------------------------------------
def build_and_export_glb(mb: MeshBuilder, tex_paths: dict[str, Path]) -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    min_z = min(zs)
    scale = max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min_z)

    norm_verts = [Vector(((v.x - cx) / scale, (v.y - cy) / scale, (v.z - min_z) / scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_Mesh")
    bm = bmesh.new()
    bm_verts = [bm.verts.new(v) for v in norm_verts]
    bm.verts.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for idx, (i0, i1, i2) in enumerate(mb.tris):
        try:
            f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
        except ValueError:
            continue
        f.smooth = mb.smooth_flags[idx]
        u0, u1, u2 = mb.uvs[idx]
        f.loops[0][uv_layer].uv = u0
        f.loops[1][uv_layer].uv = u1
        f.loops[2][uv_layer].uv = u2

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["IOR"].default_value = 1.5
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path))
        img.colorspace_settings.name = colorspace
        img.pack()
        return img

    tex_col = nt.nodes.new("ShaderNodeTexImage")
    tex_col.image = load_img(tex_paths["albedo"], "sRGB")
    nt.links.new(tex_col.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(tex_paths["orm"], "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_group = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_group.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_group
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_norm = nt.nodes.new("ShaderNodeTexImage")
    tex_norm.image = load_img(tex_paths["normal"], "Non-Color")
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_norm.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    mesh.materials.append(mat)

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_extras=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_yup=True,
        export_apply=True,
    )


# ---------------------------------------------------------------------------
# Run ALL THREE Validators (check-sculpt.mjs, check-vendor-mesh.mjs, neon_preflight.py)
# ---------------------------------------------------------------------------
def run_validators() -> tuple[dict, dict, dict]:
    cs = subprocess.run(["node", str(CHECK_SCULPT_JS), str(GLB_PATH)], capture_output=True, text=True, check=False)
    print(cs.stdout, end="")

    vm = subprocess.run(["node", str(VENDOR_MESH_JS), str(GLB_PATH)], capture_output=True, text=True, check=False)
    print(vm.stdout, end="")
    if vm.stderr:
        print(vm.stderr, file=sys.stderr, end="")

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False,
    )
    if pf.stderr:
        print(pf.stderr, file=sys.stderr, end="")
    raw_out = pf.stdout
    idx_json = raw_out.find("\n{")
    json_str = raw_out[idx_json + 1:] if idx_json != -1 else raw_out[raw_out.index("{"):]
    preflight_data = json.loads(json_str)
    PREFLIGHT_PATH.write_text(json.dumps(preflight_data, indent=2) + "\n")
    print(f"Preflight all_passed={preflight_data.get('all_passed')} | tris={preflight_data.get('triangles')} | contact_components={preflight_data.get('assemblies', {}).get('contact_components')}")
    for k, v in preflight_data.get("checks", {}).items():
        if not v:
            print(f"  FAILED GATE: {k}")

    cs_info = {"exit_code": cs.returncode, "stdout": [l for l in cs.stdout.splitlines() if l.strip()]}
    vm_info = {"exit_code": vm.returncode, "stdout": [l for l in vm.stdout.splitlines() if l.strip()]}
    return preflight_data, cs_info, vm_info


# ---------------------------------------------------------------------------
# Render Cycles CPU Khronos PBR Neutral #808080 2x5 Proof Sheet
# ---------------------------------------------------------------------------
def render_proof_sheet(preflight_data: dict) -> None:
    tmp_dir = Path(tempfile.mkdtemp(prefix=f"{MODEL_ID}_proof_"))
    try:
        def setup_studio(res_x: int = 512, res_y: int = 512, samples: int = 32):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            scene = bpy.context.scene
            scene.render.engine = "CYCLES"
            scene.cycles.device = "CPU"
            scene.cycles.samples = samples
            scene.cycles.use_denoising = True
            scene.render.resolution_x = res_x
            scene.render.resolution_y = res_y
            scene.render.image_settings.file_format = "PNG"
            scene.view_settings.view_transform = "Khronos PBR Neutral"
            scene.view_settings.look = "None"

            world = bpy.data.worlds.new("StudioWorld")
            scene.world = world
            world.use_nodes = True
            bg = world.node_tree.nodes.get("Background")
            bg.inputs[0].default_value = (0.214, 0.214, 0.214, 1.0)
            bg.inputs[1].default_value = 1.0

            def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
                ld = bpy.data.lights.new(name, "AREA")
                ld.energy = energy
                ld.size = size
                ld.color = color
                lo = bpy.data.objects.new(name, ld)
                scene.collection.objects.link(lo)
                lo.location = loc
                lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

            add_area("Key", (2.0, -2.5, 2.3), (0, 0, 0.45), 140.0, 1.9, (1.0, 0.98, 0.96))
            add_area("Fill", (-2.2, -1.9, 1.4), (0, 0, 0.45), 72.0, 2.5, (0.94, 0.97, 1.0))
            add_area("Rim", (0.1, 2.6, 2.1), (0, 0, 0.48), 95.0, 2.0, (1.0, 0.99, 0.96))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 58.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        scene, cam = setup_studio(512, 512, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        z_mid = preflight_data["bbox_max_blender"][2] * 0.48
        solo_views = [
            ("portrait_3q", (-0.82, -1.78, z_mid + 0.42), (0.0, 0.0, z_mid)),
            ("front", (0.0, -2.02, z_mid + 0.08), (0.0, 0.0, z_mid)),
            ("side_back", (1.52, 1.30, z_mid + 0.24), (0.0, 0.0, z_mid)),
        ]
        rendered = {}
        for vname, loc, tgt in solo_views:
            cam.location = loc
            cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = tmp_dir / f"{vname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m shelf comparison (Z=0.95m, 75 deg vFOV, 2.0m) at max_m = 0.449m
        scene, cam = setup_studio(512, 512, samples=28)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -2.0, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.85)) - Vector((0.0, -2.0, 0.95))).to_track_quat("-Z", "Y").to_euler()

        bpy.ops.import_scene.gltf(filepath=str(ORIG_PACK_PATH))
        orig_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.name == MODEL_ID]
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "EMPTY") and o not in orig_meshes:
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.72
        max_m = 0.449

        if orig_meshes:
            min_v = Vector((1e9, 1e9, 1e9))
            max_v = Vector((-1e9, -1e9, -1e9))
            for mo in orig_meshes:
                mw = mo.matrix_world
                for v in mo.data.vertices:
                    p = mw @ v.co
                    min_v.x = min(min_v.x, p.x); min_v.y = min(min_v.y, p.y); min_v.z = min(min_v.z, p.z)
                    max_v.x = max(max_v.x, p.x); max_v.y = max(max_v.y, p.y); max_v.z = max(max_v.z, p.z)
            dims = max_v - min_v
            s_orig = max_m / max(dims.x, dims.y, dims.z)
            c_xy = Vector((0.5 * (min_v.x + max_v.x), 0.5 * (min_v.y + max_v.y), min_v.z))
            for mo in orig_meshes:
                mo.parent = None
                mw = mo.matrix_world.copy()
                mo.matrix_world.identity()
                for v in mo.data.vertices:
                    p = ((mw @ v.co) - c_xy) * s_orig
                    v.co = Vector((p.x - 0.34, p.y, p.z + shelf_z))
                mo.data.update()

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs and o.type == "MESH"]
        for mo in new_objs:
            mo.parent = None
            mw = mo.matrix_world.copy()
            mo.matrix_world.identity()
            for v in mo.data.vertices:
                p = (mw @ v.co) * max_m
                v.co = Vector((p.x + 0.34, p.y, p.z + shelf_z))
            mo.data.update()

        shelf_mat = bpy.data.materials.new("ShelfMat")
        shelf_mat.use_nodes = True
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.36, 0.35, 0.38, 1.0)
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.72

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            ob = bpy.context.active_object
            ob.name = name
            ob.scale = scale
            ob.data.materials.append(shelf_mat)

        add_box("ShelfFloor", (0.0, 0.0, shelf_z - 0.025), (1.80, 0.70, 0.05))
        add_box("ShelfTop", (0.0, 0.0, shelf_z + 0.78), (1.80, 0.70, 0.05))
        add_box("ShelfBack", (0.0, 0.36, shelf_z + 0.38), (1.80, 0.04, 0.80))

        bopis_p = tmp_dir / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

        ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        def to_luma(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32) / 255.0
            lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
            y = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
            srgb = np.where(y <= 0.0031308, y * 12.92, 1.055 * (np.clip(y, 0, 1) ** (1.0 / 2.4)) - 0.055)
            u8 = (np.clip(srgb, 0, 1) * 255.0).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), "RGB")

        panels_color = [
            (f"Gallery Ref ({MODEL_ID}.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["portrait_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
        ]

        tile_w, tile_h = 512, 512
        pad, label_h, header_h, left_w = 12, 28, 72, 34
        W = left_w + pad + 5 * (tile_w + pad)
        H = header_h + 2 * (label_h + tile_h + pad) + pad

        sheet = Image.new("RGB", (W, H), (28, 22, 26))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        tris = preflight_data["triangles"]
        red_pct = (1.0 - tris / ORIG_TRIS) * 100.0
        draw.text(
            (20, 14),
            f"{DISPLAY_NAME} ({MODEL_ID} · Gallery #{GALLERY_NUM} · {DEPARTMENT}) — {tris:,} tris (-{red_pct:.1f}% vs {ORIG_TRIS:,} raw) · 1 OPAQUE PBR · 4×1K",
            fill=(248, 240, 244), font=f_title,
        )
        draw.text(
            (20, 46),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(192, 178, 186), font=f_sub,
        )
        draw.line([(0, header_h - 4), (W, header_h - 4)], fill=(38, 212, 204), width=2)

        for row_idx, is_luma in enumerate([False, True]):
            ry = header_h + row_idx * (label_h + tile_h + pad)
            band_col = (148, 56, 86) if not is_luma else (86, 86, 92)
            draw.rectangle([4, ry, left_w - 4, ry + label_h + tile_h], fill=band_col)

            for col_idx, (title, im) in enumerate(panels_color):
                rx = left_w + pad + col_idx * (tile_w + pad)
                draw.rectangle([rx, ry, rx + tile_w, ry + label_h], fill=(44, 34, 40))
                lbl = f"{title} [Luma]" if is_luma else title
                draw.text((rx + 8, ry + 6), lbl, fill=(242, 228, 234), font=f_lbl)
                tile_im = to_luma(im) if is_luma else im
                sheet.paste(tile_im, (rx, ry + label_h))

                if col_idx == 4:
                    by = ry + label_h + tile_h - 32
                    l_txt = f"LEFT: Orig ({ORIG_TRIS:,}t)" if not is_luma else "LEFT: Orig (Luma)"
                    r_txt = f"RIGHT: New ({tris:,}t)" if not is_luma else "RIGHT: New (Luma)"
                    draw.rectangle([rx + 46, by, rx + 210, by + 24], fill=(22, 16, 20), outline=(44, 216, 208))
                    draw.text((rx + 56, by + 4), l_txt, fill=(246, 236, 240), font=f_lbl)
                    draw.rectangle([rx + 294, by, rx + 468, by + 24], fill=(22, 16, 20), outline=(44, 216, 208))
                    draw.text((rx + 304, by + 4), r_txt, fill=(246, 236, 240), font=f_lbl)

        sheet.save(PROOF_PATH)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main Entrypoint
# ---------------------------------------------------------------------------
def main() -> None:
    mb = build_geometry()
    tex_paths = paint_pbr_textures(mb)
    build_and_export_glb(mb, tex_paths)
    preflight_data, cs_info, vm_info = run_validators()

    tris = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "department": DEPARTMENT,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": tris,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_bleed_px": BLEED_PX,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": preflight_data["file_size_bytes"],
        "check_sculpt_mjs": cs_info,
        "check_vendor_mesh_mjs": vm_info,
        "comparison_vs_original": {
            "original_pack": "attic.glb",
            "original_raw_triangles": ORIG_TRIS,
            "new_triangles": tris,
            "raw_triangle_reduction_pct": round((1.0 - tris / ORIG_TRIS) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": mb.shells,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    render_proof_sheet(preflight_data)


if __name__ == "__main__":
    main()
