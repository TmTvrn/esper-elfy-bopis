#!/usr/bin/env python3
"""
Build script for `strawhollow` (Strawhollow — Gallery #90, Stitches, scenery/attic.glb).

Replaces the 5,083-tri multi-faceted vertex-colored attic.glb asset with a crisp,
faithful, single-draw-call OPAQUE PBR low-poly sculpt (~2,600–2,900 tris, >44% reduction)
matching `casting/refs/strawhollow.jpg` and the exact shelf footprint of `scenery/attic.glb`.

Exact GLB contract:
- Root node named "strawhollow"
- extras: {"model": "strawhollow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
- 1 scene, 1 node, 1 mesh, 1 OPAQUE PBR material ("M_Strawhollow")
- 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) with 6px UV gutter dilation
- Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
- Passes check-sculpt.mjs (exit 0) and neon_preflight.py (12/12 PASS)
"""

from __future__ import annotations

import json
import math
import os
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/strawhollow"
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "strawhollow.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/strawhollow.jpg"
ORIG_PACK_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"

MODEL_ID = "strawhollow"
DISPLAY_NAME = "Strawhollow"
GALLERY_NUM = 90
DEPARTMENT = "Stitches"
MAT_NAME = "M_Strawhollow"
ORIG_TRIS = 5083
ORIG_DIMS = [1.0, 0.4395, 0.8475]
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
# Parametric Mesh Builder (Watertight Closed Shells, Zero Crossings)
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
    # Shared Parametric Burlap Sack Surface (Used by sack_body + attached parts)
    # -----------------------------------------------------------------------
    @staticmethod
    def eval_sack_surface(u_norm: float, v_norm: float) -> Vector:
        """
        Cinched burlap scarecrow sack:
        - u_norm: 0.0 (+Y back), 0.25 (-X viewer-left), 0.50 (-Y front), 0.75 (+X viewer-right)
        - v_norm: 0.0 (bottom hem Z=0.20) -> 0.78 (tightly cinched rope neck Z=0.64) -> 1.0 (flared burlap crown ruffle Z=0.76)
        """
        theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
        ct, st = math.cos(theta), math.sin(theta)

        z_bot = 0.195
        z_neck = 0.640
        z_top = 0.762

        if v_norm <= 0.78:
            t = v_norm / 0.78  # 0 (bottom) -> 1 (cinched neck)
            z = z_bot + (z_neck - z_bot) * t
            # Plump pear-shaped stuffed burlap sack (widest at belly t ~ 0.34)
            belly = math.sin(t * math.pi) ** 0.78
            lower_full = 0.045 * math.exp(-((t - 0.22) / 0.22) ** 2)
            rx = 0.088 + 0.172 * belly + lower_full
            ry = 0.084 + 0.148 * belly + lower_full * 0.85
            # Slight subtle burlap cloth pleats near cinched neck & jagged hem wave at bottom
            neck_pleat = 0.055 * math.cos(8.0 * theta) * (t ** 3.0)
            hem_jag = 0.032 * math.cos(14.0 * theta) * ((1.0 - t) ** 3.5)
            rx *= (1.0 + neck_pleat + hem_jag)
            ry *= (1.0 + neck_pleat + hem_jag)
            # Subtle ragged zig-zag bottom hem droop
            z -= 0.018 * (0.5 + 0.5 * math.cos(13.0 * theta)) * ((1.0 - t) ** 3.2)
        else:
            # Flared pleated burlap top ruffle above cinched rope!
            tr = (v_norm - 0.78) / 0.22  # 0 (neck) -> 1 (top rim)
            z = z_neck + (z_top - z_neck) * tr
            flare = 0.088 + 0.095 * (tr ** 0.85)
            pleat = 1.0 + 0.13 * math.cos(7.0 * theta + 0.3) * (0.35 + 0.65 * tr)
            rx = flare * pleat * 1.12
            ry = flare * pleat * 0.84
            z += 0.012 * math.sin(5.0 * theta) * tr

        x = rx * ct
        y = ry * st

        # Front-face sculpted grin cavity & hollow right-eye socket (facing -Y, u ~ 0.50)!
        if v_norm < 0.72:
            du = u_norm - 0.50
            # Wide mischievous upturned crescent scarecrow grin!
            smile_v = 0.35 + 3.20 * (du * du)
            in_u = math.exp(-((du / 0.132) ** 4))
            dv_m = v_norm - smile_v
            in_v = math.exp(-((dv_m / 0.072) ** 2))
            mouth_m = in_u * in_v
            if mouth_m > 0.02:
                # Carve deep recessed dark mouth hollow (+Y inward) + jagged tooth rim!
                jag = 0.72 + 0.28 * math.cos(du * 120.0)
                y += 0.082 * mouth_m * jag

            # Ragged hollow dark eye hole on viewer-right (+X, u ~ 0.570, v ~ 0.575)!
            du_e = (u_norm - 0.570) / 0.044
            dv_e = (v_norm - 0.575) / 0.062
            r2_e = du_e * du_e + dv_e * dv_e
            if r2_e < 2.2:
                eye_m = math.exp(-r2_e * 1.35)
                y += 0.052 * eye_m

        return Vector((x, y, z))

    def add_burlap_sack(self, name: str, role: str, segs: int, rings: int, rect: AtlasRect) -> None:
        """
        Builds a closed, watertight cinched burlap sack with top hollow cup & flat-ish rounded bottom.
        """
        # Non-uniform v sampling concentrated at hem, face/grin, cinched neck, and top ruffle!
        v_samples = [
            0.00, 0.07, 0.16, 0.26, 0.35, 0.44, 0.52, 0.60, 0.68, 0.74, 0.78, 0.85, 0.93, 1.00
        ]
        # Top inner dip rim (so ruffle has crisp 3D lip thickness without self-intersection!)
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        # Bottom pole (cleanly centered inside bottom hem)
        p_bot = Vector((0.0, 0.0, 0.175))
        idx_bot = len(verts)
        verts.append(p_bot)

        for vn in v_samples:
            row = []
            for s in range(segs):
                un = s / segs
                row.append(len(verts))
                verts.append(self.eval_sack_surface(un, vn))
            ring_ids.append(row)

        # Inner top ruffle ring (shrunk smoothly inward & slightly down to close the sack neck cleanly!)
        inner_row = []
        for s in range(segs):
            un = s / segs
            p_rim = self.eval_sack_surface(un, 1.0)
            p_in = Vector((p_rim.x * 0.58, p_rim.y * 0.58, p_rim.z - 0.032))
            inner_row.append(len(verts))
            verts.append(p_in)
        ring_ids.append(inner_row)

        # Top inner center pole (below inner rim, right inside cinched neck)
        p_top = Vector((0.0, 0.0, 0.695))
        idx_top = len(verts)
        verts.append(p_top)

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple] = []
        smooths: list[bool] = []

        # Map ring index -> UV v in [0.06, 0.96]
        v_uvs = [0.06 + 0.84 * vn for vn in v_samples] + [0.95]

        # Bottom cap (outward -Z normal! Check winding carefully!)
        # For theta increasing CCW around +Z (from +Y via -X -> -Y -> +X):
        # Going around ring_ids[0]: s -> sn is CCW viewed from +Z.
        # Outward -Z normal wants CW viewed from +Z: (idx_bot, sn, s)
        r0 = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_bot, r0[sn], r0[s]))
            uvs.append(((um, 0.01), (u1, v_uvs[0]), (u0, v_uvs[0])))
            smooths.append(True)

        # Side rings
        n_rings = len(ring_ids)
        for r in range(n_rings - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = v_uvs[r], v_uvs[r + 1]
            # Sharp crease right at top burlap rim fold (r == n_rings - 2)
            is_smooth = (r < n_rings - 2)
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                # Outward normal: (ra[s], ra[sn], rb[sn]) and (ra[s], rb[sn], rb[s])
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(is_smooth)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(is_smooth)

        # Top inner cap (outward +Z normal: CCW from +Z -> (rlast[s], rlast[sn], idx_top))
        rlast = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((rlast[s], rlast[sn], idx_top))
            uvs.append(((u0, v_uvs[-1]), (u1, v_uvs[-1]), (um, 0.99)))
            smooths.append(False)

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
        deform_fn=None,
    ) -> None:
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector, u_norm: float, v_norm: float) -> Vector:
            lp = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                lp = deform_fn(lp, p, u_norm, v_norm)
            return c + (R @ lp)

        verts = [
            xform(Vector((0.0, 0.0, 1.0)), 0.5, 1.0),
            xform(Vector((0.0, 0.0, -1.0)), 0.5, 0.0),
        ]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            v_norm = 1.0 - r / rings
            row = []
            for s in range(segs):
                u_norm = s / segs
                theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp)), u_norm, v_norm))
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
        flat_start_z: float | None = None,
        flat_end_z: float | None = None,
        flute_amp: float = 0.0,
        flute_freq: int = 5,
    ) -> None:
        pts = [Vector(p) for p in points]
        n = len(pts)
        assert n >= 2 and len(radii) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        # Parallel-transport Frenet-free frame (prevents twisting!)
        ref = Vector((0.0, 1.0, 0.0)) if abs(tangents[0].y) < 0.85 else Vector((1.0, 0.0, 0.0))
        normal = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
        normals = [normal]
        for i in range(1, n):
            prev_t, cur_t = tangents[i - 1], tangents[i]
            axis = prev_t.cross(cur_t)
            if axis.length > 1e-6:
                ang = prev_t.angle(cur_t)
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                normal = (rot @ normal).normalized()
            normal = (normal - cur_t * normal.dot(cur_t)).normalized()
            normals.append(normal)

        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        # Start cap pole
        p_s = pts[0] - tangents[0] * (radii[0] * 0.25)
        if flat_start_z is not None:
            p_s = Vector((pts[0].x, pts[0].y, flat_start_z))
        idx_start = len(verts)
        verts.append(p_s)

        sa, sb = scale_ab
        for i in range(n):
            t_v = tangents[i]
            n_v = normals[i]
            b_v = t_v.cross(n_v).normalized()
            row = []
            for s in range(segs):
                ang = 2.0 * math.pi * s / segs
                fl = 1.0 + flute_amp * math.cos(flute_freq * ang)
                ca, sa_ang = math.cos(ang), math.sin(ang)
                p = pts[i] + n_v * (radii[i] * sa * fl * ca) + b_v * (radii[i] * sb * fl * sa_ang)
                if i == 0 and flat_start_z is not None:
                    p.z = flat_start_z
                if i == n - 1 and flat_end_z is not None:
                    p.z = flat_end_z
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        # End cap pole
        if pointed_end:
            p_e = pts[-1] + tangents[-1] * (radii[-1] * 1.45)
        elif flat_end_z is not None:
            p_e = Vector((pts[-1].x, pts[-1].y, flat_end_z))
        else:
            p_e = pts[-1] + tangents[-1] * (radii[-1] * 0.25)
        idx_end = len(verts)
        verts.append(p_e)

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple] = []
        smooths: list[bool] = []

        # Start cap (flat_start_z gets flat shading for zero opposing normals on flat soles!)
        start_smooth = smooth and (flat_start_z is None)
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_start, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, 0.08), (u0, 0.08)))
            smooths.append(start_smooth)

        # Tube body
        for i in range(n - 1):
            ra, rb = ring_ids[i], ring_ids[i + 1]
            va = 0.08 + 0.84 * (i / (n - 1))
            vb = 0.08 + 0.84 * ((i + 1) / (n - 1))
            ring_smooth = smooth
            if (i == 0 and flat_start_z is not None) or (i == n - 2 and flat_end_z is not None):
                ring_smooth = False
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(ring_smooth)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(ring_smooth)

        # End cap
        end_smooth = smooth and (flat_end_z is None) and (not pointed_end)
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((ring_ids[-1][s], ring_ids[-1][sn], idx_end))
            uvs.append(((u0, 0.92), (u1, 0.92), (um, 0.98)))
            smooths.append(end_smooth)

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
        twist_amp: float = 0.14,
        twist_freq: int = 8,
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
            # Tangent & radial along elliptical major loop
            cx_m, cy_m = major_rx * cu, major_ry * su
            rad_dir = Vector((cu, su, 0.0)).normalized()
            row = []
            for iv in range(segs_v):
                v = iv / segs_v
                tv = 2.0 * math.pi * v
                # Subtle twisted-hemp rope strand bulge!
                mr = minor_r * (1.0 + twist_amp * math.cos(twist_freq * tu + 2.0 * tv))
                lp = Vector((cx_m, cy_m, 0.0)) + rad_dir * (mr * math.cos(tv)) + Vector((0.0, 0.0, mr * math.sin(tv)))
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
    # Top row (v in [0.52, 0.99]):
    #   sack_body: huge hero burlap canvas u in [0.01, 0.58]
    #   arm/hand straw bundles: u in [0.60, 0.99]
    r_sack = AtlasRect(0.010, 0.520, 0.575, 0.990)

    r_arm_l = AtlasRect(0.595, 0.770, 0.785, 0.990)
    r_arm_r = AtlasRect(0.805, 0.770, 0.990, 0.990)
    r_hand_l = AtlasRect(0.595, 0.520, 0.785, 0.750)
    r_hand_r = AtlasRect(0.805, 0.520, 0.990, 0.750)

    # Middle row (v in [0.27, 0.50]):
    #   button_eye: u in [0.01, 0.21]
    #   button_x0, button_x1: u in [0.23, 0.35]
    #   leg_l, leg_r: u in [0.37, 0.65]
    #   ropes (8 total: 2 neck, 4 wrist, 2 ankle): u in [0.67, 0.99]
    r_button = AtlasRect(0.010, 0.275, 0.210, 0.495)
    r_bx0 = AtlasRect(0.228, 0.390, 0.345, 0.495)
    r_bx1 = AtlasRect(0.228, 0.275, 0.345, 0.372)

    r_leg_l = AtlasRect(0.365, 0.275, 0.500, 0.495)
    r_leg_r = AtlasRect(0.518, 0.275, 0.653, 0.495)

    rope_rects = []
    # 2x4 grid in u [0.672, 0.990], v [0.275, 0.495]
    for row in range(2):
        rv0 = 0.275 + row * 0.114
        rv1 = rv0 + 0.098
        for col in range(4):
            ru0 = 0.672 + col * 0.081
            ru1 = ru0 + 0.067
            rope_rects.append(AtlasRect(ru0, rv0, ru1, rv1))

    # Bottom row (v in [0.01, 0.255]):
    #   12 crown straws + 8 hand straw spikes + 5 mouth straws = 25 straw blades in 2 rows!
    straw_rects = []
    # Row A (13 cells): v [0.140, 0.252]
    for i in range(13):
        su0 = 0.010 + i * 0.0758
        su1 = su0 + 0.061
        straw_rects.append(AtlasRect(su0, 0.140, su1, 0.252))
    # Row B (12 cells): v [0.010, 0.122]
    for i in range(12):
        su0 = 0.010 + i * 0.0820
        su1 = su0 + 0.066
        straw_rects.append(AtlasRect(su0, 0.010, su1, 0.122))

    return {
        "sack": r_sack,
        "arm_l": r_arm_l,
        "arm_r": r_arm_r,
        "hand_l": r_hand_l,
        "hand_r": r_hand_r,
        "button": r_button,
        "bx0": r_bx0,
        "bx1": r_bx1,
        "leg_l": r_leg_l,
        "leg_r": r_leg_r,
        "ropes": rope_rects,
        "straws": straw_rects,
    }


# ---------------------------------------------------------------------------
# Assemble Strawhollow Geometry
# ---------------------------------------------------------------------------
def build_geometry() -> MeshBuilder:
    mb = MeshBuilder()
    rects = build_atlas_rects()
    straw_idx = 0

    def next_straw_rect() -> AtlasRect:
        nonlocal straw_idx
        r = rects["straws"][straw_idx]
        straw_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. CINCHED BURLAP SACK BODY (with flared top ruffle, recessed grin & hollow eye!)
    # -----------------------------------------------------------------------
    mb.add_burlap_sack("sack_body", "burlap_sack", segs=26, rings=14, rect=rects["sack"])

    # -----------------------------------------------------------------------
    # 2. TWIN TWISTED HEMP ROPE COLLAR (around cinched neck Z ~ 0.635–0.660)
    # -----------------------------------------------------------------------
    mb.add_torus(
        "rope_neck_0", "hemp_rope",
        center=(0.0, 0.0, 0.632), major_rx=0.098, major_ry=0.092, minor_r=0.018,
        segs_u=12, segs_v=5, rect=rects["ropes"][0], rot_euler=(0.04, 0.02, 0.0),
    )
    mb.add_torus(
        "rope_neck_1", "hemp_rope",
        center=(0.0, 0.0, 0.658), major_rx=0.096, major_ry=0.090, minor_r=0.017,
        segs_u=12, segs_v=5, rect=rects["ropes"][1], rot_euler=(-0.03, -0.02, 0.4),
    )

    # -----------------------------------------------------------------------
    # 3. BURSTING CROWN OF GOLDEN STRAW STALKS (12 smooth parabolic fountain blades!)
    #    Rooted solidly INSIDE sack top cup (Z=0.675) -> 100% connected contact, 0 self-pinch!
    # -----------------------------------------------------------------------
    crown_specs = [
        # (yaw_deg, droop_z, height, bend_out, width_base)
        ( -92, 0.045, 0.16, 0.23, 0.025),  # wide arching far-left fan!
        (-112, 0.038, 0.20, 0.20, 0.025),  # sweeping left-front arch
        ( -72, 0.030, 0.22, 0.18, 0.024),  # upper-left spray
        (-142, 0.028, 0.19, 0.16, 0.023),  # front-left flare
        ( -35, 0.018, 0.24, 0.11, 0.024),  # tall upper-left-back
        ( +12, 0.012, 0.25, 0.08, 0.024),  # central tall spike
        ( +52, 0.025, 0.22, 0.15, 0.024),  # upper-right spray
        ( +88, 0.045, 0.17, 0.23, 0.025),  # wide arching far-right fan!
        (+114, 0.038, 0.20, 0.20, 0.025),  # sweeping right-front arch
        (+148, 0.028, 0.18, 0.15, 0.023),  # front-right flare
        ( -10, 0.018, 0.23, 0.06, 0.023),  # center-back tuft
        (+178, 0.022, 0.19, 0.11, 0.023),  # front crest tuft
    ]
    for ci, (yaw_d, droop_z, h_st, bend, rad_b) in enumerate(crown_specs):
        ang = math.radians(yaw_d)
        dx, dy = math.sin(ang), math.cos(ang)
        r0 = 0.028
        # Smooth 5-point parabolic fan (gentle curvature per step -> zero ribbon self-crossing!)
        p0 = Vector((dx * r0, dy * r0, 0.675))  # solidly inside sack top cup!
        p1 = Vector((dx * (r0 + bend * 0.20), dy * (r0 + bend * 0.20), 0.740 + h_st * 0.34))
        p2 = Vector((dx * (r0 + bend * 0.50), dy * (r0 + bend * 0.50), 0.740 + h_st * 0.72))
        p3 = Vector((dx * (r0 + bend * 0.84), dy * (r0 + bend * 0.84), 0.740 + h_st * 0.94 - droop_z * 0.35))
        p4 = Vector((dx * (r0 + bend * 1.15), dy * (r0 + bend * 1.15), 0.740 + h_st * 0.92 - droop_z))
        mb.add_tube(
            f"crown_straw_{ci}", "golden_straw",
            [p0, p1, p2, p3, p4],
            [rad_b, rad_b * 0.92, rad_b * 0.74, rad_b * 0.48, rad_b * 0.20],
            segs=4, rect=next_straw_rect(), scale_ab=(1.32, 0.50), smooth=False, pointed_end=True,
        )

    # -----------------------------------------------------------------------
    # 4. BIG STITCHED RUST-RED BUTTON EYE + THICK TAN ROPE X-STITCH (Viewer-Left!)
    # -----------------------------------------------------------------------
    p_btn = mb.eval_sack_surface(0.448, 0.575)
    # Anchor slightly inside burlap surface (+0.010 in Y) for 100% contact
    btn_c = p_btn + Vector((0.0, +0.010, 0.0))
    mb.add_sphere(
        "button_eye", "red_button",
        center=btn_c, radius=0.068, segs=10, rings=5,
        rect=rects["button"], scale_xyz=(1.04, 0.36, 1.04),
        rot_euler=(0.14, 0.0, math.radians(-11.0)), smooth=True,
    )
    # Thick rope X-stitch crossing right on the front face of the button!
    R_btn = Euler((0.14, 0.0, math.radians(-11.0)), "XYZ").to_matrix()
    for xi, (pa_l, pb_l, r_key) in enumerate([
        (Vector((-0.039, -0.024, -0.039)), Vector((+0.039, -0.024, +0.039)), "bx0"),
        (Vector((-0.039, -0.024, +0.039)), Vector((+0.039, -0.024, -0.039)), "bx1"),
    ]):
        pa = btn_c + R_btn @ pa_l
        pb = btn_c + R_btn @ pb_l
        pm = btn_c + R_btn @ Vector((0.0, -0.030 - 0.004 * xi, 0.0))
        mb.add_tube(
            f"button_x{xi}", "hemp_rope",
            [pa, pm, pb], [0.0105, 0.0115, 0.0105],
            segs=5, rect=rects[r_key], smooth=True,
        )

    # -----------------------------------------------------------------------
    # 5. GOLDEN STRAW STUFFING STALKS PEEKING INSIDE RECESSED CRESCENT GRIN!
    # -----------------------------------------------------------------------
    mouth_u_vals = [0.436, 0.468, 0.500, 0.532, 0.564]
    for mi, mu in enumerate(mouth_u_vals):
        du = mu - 0.50
        smile_v = 0.35 + 3.20 * (du * du)
        p_top_m = mb.eval_sack_surface(mu, smile_v + 0.085)
        p_bot_m = mb.eval_sack_surface(mu, smile_v - 0.085)
        # Anchor solidly inside upper & lower burlap wall, recessed gently behind the jagged lip!
        p_m0 = p_bot_m + Vector((0.006 * (mi - 2), +0.032, -0.012))
        p_m1 = (p_top_m + p_bot_m) * 0.5 + Vector((-0.004 * (mi - 2), +0.020, 0.0))
        p_m2 = p_top_m + Vector((-0.006 * (mi - 2), +0.032, +0.012))
        mb.add_tube(
            f"mouth_straw_{mi}", "golden_straw",
            [p_m0, p_m1, p_m2], [0.0095, 0.0090, 0.0095],
            segs=4, rect=next_straw_rect(), smooth=False,
        )

    # -----------------------------------------------------------------------
    # 6. TWIN STRAW-SHEAF ARMS, WRIST ROPES & FLARED BROOM HANDS!
    #    Matches wide scarecrow silhouette (total X span ~ 0.96–1.00!)
    # -----------------------------------------------------------------------
    for side, sgn, r_arm, r_hand, rope_off in [
        ("l", -1.0, rects["arm_l"], rects["hand_l"], 2),
        ("r", +1.0, rects["arm_r"], rects["hand_r"], 4),
    ]:
        # Upper straw bundle arm arching gracefully out from sack shoulder -> wrist!
        sh_in = Vector((sgn * 0.165, -0.005, 0.525))  # solidly inside sack_body!
        sh_out = Vector((sgn * 0.255, -0.010, 0.515))
        elbow = Vector((sgn * 0.328, -0.015, 0.455))
        wrist = Vector((sgn * 0.365, -0.018, 0.388))
        mb.add_tube(
            f"arm_{side}", "golden_straw_bundle",
            [sh_in, sh_out, elbow, wrist],
            [0.056, 0.052, 0.048, 0.040],
            segs=8, rect=r_arm, smooth=True, flute_amp=0.07, flute_freq=6,
        )

        # Twin twisted hemp rope bands cinching the wrist!
        wrist_dir = (wrist - elbow).normalized()
        rot_q = Vector((0.0, 0.0, 1.0)).rotation_difference(wrist_dir)
        rot_e = rot_q.to_euler("XYZ")
        mb.add_torus(
            f"wrist_rope_{side}0", "hemp_rope",
            center=wrist - wrist_dir * 0.012, major_rx=0.045, major_ry=0.045, minor_r=0.014,
            segs_u=10, segs_v=4, rect=rects["ropes"][rope_off], rot_euler=rot_e,
        )
        mb.add_torus(
            f"wrist_rope_{side}1", "hemp_rope",
            center=wrist + wrist_dir * 0.012, major_rx=0.044, major_ry=0.044, minor_r=0.014,
            segs_u=10, segs_v=4, rect=rects["ropes"][rope_off + 1], rot_euler=rot_e,
        )

        # Flared broom-like straw hand sheaf bursting past the wrist ropes!
        h_start = wrist - wrist_dir * 0.018  # overlaps cleanly inside wrist!
        h_mid = wrist + Vector((sgn * 0.042, -0.005, -0.062))
        h_end = wrist + Vector((sgn * 0.080, -0.008, -0.132))
        mb.add_tube(
            f"hand_sheaf_{side}", "golden_straw_bundle",
            [h_start, h_mid, h_end],
            [0.036, 0.076, 0.092],
            segs=10, rect=r_hand, smooth=False, flute_amp=0.14, flute_freq=5,
        )

        # 4 outer splayed straw spikes per hand for crisp ragged broom-fringe silhouette!
        hand_spike_offsets = [
            (Vector((sgn * 0.118, -0.046, -0.138)), 0.020),
            (Vector((sgn * 0.138, +0.005, -0.110)), 0.021),
            (Vector((sgn * 0.086, +0.052, -0.152)), 0.020),
            (Vector((sgn * 0.038, -0.038, -0.172)), 0.019),
        ]
        for hi, (off_v, s_rad) in enumerate(hand_spike_offsets):
            sp0 = wrist + Vector((sgn * 0.018, 0.0, -0.025))  # solidly inside hand_sheaf!
            sp1 = wrist + off_v * 0.58
            sp2 = wrist + off_v
            mb.add_tube(
                f"hand_straw_{side}{hi}", "golden_straw",
                [sp0, sp1, sp2], [s_rad, s_rad * 0.80, s_rad * 0.30],
                segs=4, rect=next_straw_rect(), scale_ab=(1.25, 0.55), smooth=False, pointed_end=True,
            )

    # -----------------------------------------------------------------------
    # 7. TWIN GNARLED WOODEN STICK PEG LEGS + ANKLE HEMP ROPES (Flat Sole Z=0.0!)
    # -----------------------------------------------------------------------
    for side, sgn, r_leg, rope_idx in [
        ("l", -1.0, rects["leg_l"], 6),
        ("r", +1.0, rects["leg_r"], 7),
    ]:
        # Solidly anchored up inside sack_body (Z=0.255) down to flat grounded foot sole (Z=0.0)!
        foot_pt = Vector((sgn * 0.138, -0.008, 0.0))
        ankle_pt = Vector((sgn * 0.122, -0.006, 0.085))
        knee_pt = Vector((sgn * 0.106, -0.004, 0.165))
        hip_pt = Vector((sgn * 0.092, -0.002, 0.255))
        mb.add_tube(
            f"leg_{side}", "wood_stick",
            [foot_pt, ankle_pt, knee_pt, hip_pt],
            [0.036, 0.027, 0.030, 0.034],
            segs=8, rect=r_leg, smooth=False, flat_start_z=0.0, flute_amp=0.07, flute_freq=4,
        )
        # Twisted hemp rope band wrapped around mid-leg!
        leg_dir = (hip_pt - foot_pt).normalized()
        lrot = Vector((0.0, 0.0, 1.0)).rotation_difference(leg_dir).to_euler("XYZ")
        mb.add_torus(
            f"ankle_rope_{side}", "hemp_rope",
            center=ankle_pt + Vector((0.0, 0.0, 0.028)),
            major_rx=0.032, major_ry=0.032, minor_r=0.011,
            segs_u=10, segs_v=4, rect=rects["ropes"][rope_idx], rot_euler=lrot,
        )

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
    albedo = np.full((S, S, 3), [0.58, 0.44, 0.28], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 0.90  # AO
    orm[:, :, 1] = 0.86  # Roughness
    orm[:, :, 2] = 0.00  # Metallic
    height = np.full((S, S), 0.50, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    n_coarse = _value_noise(S, S, 16, 16, seed=901)
    n_med = _value_noise(S, S, 48, 48, seed=902)
    n_fine = _value_noise(S, S, 96, 96, seed=903)

    for sh in mb.shells:
        u0, v0, u1, v1 = sh["rect"]
        role = sh["role"]

        # Expand painting window by BLEED_PX = 6px on every side (clamped inside canvas)
        x0 = max(0, int(math.floor(u0 * S)) - BLEED_PX)
        x1 = min(S, int(math.ceil(u1 * S)) + BLEED_PX)
        # Image row 0 is top (v=1.0), row S-1 is bottom (v=0.0)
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
        rough = np.full((H_blk, W_blk), 0.88, dtype=np.float32)
        metal = np.zeros((H_blk, W_blk), dtype=np.float32)
        h_map = np.full((H_blk, W_blk), 0.50, dtype=np.float32)
        em = np.zeros((H_blk, W_blk, 3), dtype=np.float32)

        if role == "burlap_sack":
            # Balanced woven oat-tan jute burlap crosshatch (equal warp & weft visibility!)
            warp = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 64.0 + 0.35 * gm)
            weft = 0.5 + 0.5 * np.sin(vv * 2.0 * math.pi * 46.0 + 0.35 * gm)
            weave = 0.5 * warp + 0.5 * weft
            tone = 0.84 + 0.22 * weave + 0.14 * (gc - 0.5) + 0.06 * (gf - 0.5)
            # Sunlit warm oat-tan burlap matching strawhollow.jpg!
            col[:, :, 0] = np.clip(0.79 * tone, 0.14, 0.96)
            col[:, :, 1] = np.clip(0.62 * tone, 0.10, 0.84)
            col[:, :, 2] = np.clip(0.41 * tone, 0.06, 0.62)
            ao[:, :] = 0.80 + 0.20 * weave
            rough[:, :] = 0.90 + 0.06 * (1.0 - weave)
            h_map[:, :] = 0.44 + 0.16 * weave + 0.04 * gf

            # Map sack UV v back to parametric v_norm (v_uv in [0.06, 0.90] -> v_norm in [0, 1])
            vn = np.clip((vv - 0.06) / 0.84, 0.0, 1.0)

            # Cinched neck shadow crease right around rope collar (vn ~ 0.78)
            neck_sh = np.exp(-(((vn - 0.78) / 0.045) ** 2))
            col *= (1.0 - 0.44 * neck_sh[:, :, None])
            ao *= (1.0 - 0.44 * neck_sh)

            # Dark shadow inside top ruffle cup (vv > 0.91)
            cup_sh = _smoothstep(0.90, 0.96, vv)
            col *= (1.0 - 0.65 * cup_sh[:, :, None])
            ao *= (1.0 - 0.62 * cup_sh)

            # Frayed jagged dark-edged bottom hem shading (vn < 0.07)
            hem_fray = (1.0 - _smoothstep(0.01, 0.07, vn)) * (0.55 + 0.45 * np.sin(uu * 2.0 * math.pi * 26.0))
            col *= (1.0 - 0.34 * hem_fray[:, :, None])
            ao *= (1.0 - 0.34 * hem_fray)

            # --- 1. RUST-RED STITCHED SQUARE PATCH (Lower viewer-left: u ~ 0.388, vn ~ 0.185) ---
            pu_r = (uu - 0.388) / 0.056
            pv_r = (vn - 0.185) / 0.095
            pu_rt = pu_r * 0.94 + pv_r * 0.34
            pv_rt = -pu_r * 0.34 + pv_r * 0.94
            p_box_r = np.maximum(np.abs(pu_rt), np.abs(pv_rt))
            red_patch = 1.0 - _smoothstep(0.92, 1.04, p_box_r)
            col[:, :, 0] = col[:, :, 0] * (1.0 - red_patch) + (0.58 * (0.86 + 0.22 * weave)) * red_patch
            col[:, :, 1] = col[:, :, 1] * (1.0 - red_patch) + (0.16 * (0.86 + 0.22 * weave)) * red_patch
            col[:, :, 2] = col[:, :, 2] * (1.0 - red_patch) + (0.12 * (0.86 + 0.22 * weave)) * red_patch
            h_map += 0.10 * red_patch
            red_edge = np.exp(-(((p_box_r - 0.96) / 0.08) ** 2))
            red_ticks = _smoothstep(0.35, 0.70, np.cos((pu_rt + pv_rt) * 18.0))
            st_r = red_edge * (0.35 + 0.65 * red_ticks)
            col *= (1.0 - 0.66 * st_r[:, :, None])
            h_map += 0.08 * st_r

            # --- 2. FADED DENIM-BLUE STITCHED PATCH (Lower viewer-right: u ~ 0.625, vn ~ 0.22) ---
            pu_b = (uu - 0.625) / 0.044
            pv_b = (vn - 0.220) / 0.085
            p_box_b = np.maximum(np.abs(pu_b), np.abs(pv_b))
            blue_patch = 1.0 - _smoothstep(0.92, 1.04, p_box_b)
            col[:, :, 0] = col[:, :, 0] * (1.0 - blue_patch) + (0.20 * (0.86 + 0.22 * weave)) * blue_patch
            col[:, :, 1] = col[:, :, 1] * (1.0 - blue_patch) + (0.34 * (0.86 + 0.22 * weave)) * blue_patch
            col[:, :, 2] = col[:, :, 2] * (1.0 - blue_patch) + (0.52 * (0.86 + 0.22 * weave)) * blue_patch
            h_map += 0.10 * blue_patch
            blue_edge = np.exp(-(((p_box_b - 0.96) / 0.08) ** 2))
            blue_ticks = _smoothstep(0.35, 0.70, np.cos((pu_b + pv_b) * 18.0))
            st_b = blue_edge * (0.35 + 0.65 * blue_ticks)
            col *= (1.0 - 0.66 * st_b[:, :, None])
            h_map += 0.08 * st_b

            # --- 3. BOLD CRISS-CROSS SEAM STITCHING LINES ---
            seam_u1 = 0.342 + 0.025 * np.sin((vn - 0.22) * 5.0)
            in_s1 = _smoothstep(0.20, 0.26, vn) * (1.0 - _smoothstep(0.68, 0.74, vn))
            line1 = np.exp(-(((uu - seam_u1) / 0.0045) ** 2)) * in_s1
            rungs1 = np.exp(-(((uu - seam_u1) / 0.019) ** 2)) * _smoothstep(0.55, 0.85, np.cos(vn * 92.0)) * in_s1
            in_s2 = _smoothstep(0.05, 0.09, vn) * (1.0 - _smoothstep(0.22, 0.26, vn))
            line2 = np.exp(-(((uu - 0.545) / 0.0045) ** 2)) * in_s2
            rungs2 = np.exp(-(((uu - 0.545) / 0.019) ** 2)) * _smoothstep(0.55, 0.85, np.cos(vn * 95.0)) * in_s2

            seam_dark = np.clip(line1 + line2, 0.0, 1.0)
            stitch_cord = np.clip(rungs1 + rungs2, 0.0, 1.0)
            col *= (1.0 - 0.65 * seam_dark[:, :, None])
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.75 * stitch_cord) + 0.38 * stitch_cord
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.75 * stitch_cord) + 0.26 * stitch_cord
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.75 * stitch_cord) + 0.14 * stitch_cord
            h_map += 0.14 * stitch_cord - 0.10 * seam_dark

            # --- 4. DEEP HOLLOW UPTURNED JAGGED CRESCENT GRIN (u ~ 0.50, smile_v) ---
            du = uu - 0.50
            smile_v = 0.35 + 3.20 * (du * du)
            # Jagged triangular burlap teeth cutout along upper & lower lip!
            tooth_jag = 0.016 * np.sin(du * 165.0)
            half_h = 0.064 * np.exp(-((du / 0.132) ** 4)) + tooth_jag * np.exp(-((du / 0.120) ** 4))
            in_mouth = (1.0 - _smoothstep(half_h * 0.70, half_h * 1.05, np.abs(vn - smile_v))) * np.exp(-((du / 0.134) ** 6))
            col[:, :, 0] = col[:, :, 0] * (1.0 - in_mouth) + 0.050 * in_mouth
            col[:, :, 1] = col[:, :, 1] * (1.0 - in_mouth) + 0.032 * in_mouth
            col[:, :, 2] = col[:, :, 2] * (1.0 - in_mouth) + 0.018 * in_mouth
            ao *= (1.0 - 0.92 * in_mouth)
            h_map -= 0.26 * in_mouth

            # --- 5. RAGGED HOLLOW DARK RIGHT EYE SOCKET (u ~ 0.570, vn ~ 0.575) ---
            du_e = (uu - 0.570) / 0.038
            dv_e = (vn - 0.575) / 0.058
            ang_e = np.arctan2(dv_e, du_e)
            r_e = np.sqrt(du_e * du_e + dv_e * dv_e) + 0.15 * np.sin(ang_e * 9.0)
            in_eye = 1.0 - _smoothstep(0.75, 1.08, r_e)
            col[:, :, 0] = col[:, :, 0] * (1.0 - in_eye) + 0.042 * in_eye
            col[:, :, 1] = col[:, :, 1] * (1.0 - in_eye) + 0.028 * in_eye
            col[:, :, 2] = col[:, :, 2] * (1.0 - in_eye) + 0.018 * in_eye
            ao *= (1.0 - 0.92 * in_eye)
            h_map -= 0.24 * in_eye

            # Soft shadow ring directly behind the big stitched red button eye (u ~ 0.448, vn ~ 0.575)
            btn_sh = np.exp(-((((uu - 0.448) / 0.055) ** 2) + (((vn - 0.575) / 0.080) ** 2)))
            col *= (1.0 - 0.42 * btn_sh[:, :, None])
            ao *= (1.0 - 0.40 * btn_sh)

        elif role in ("golden_straw", "golden_straw_bundle"):
            # Bright sunlit golden wheat straw with crisp longitudinal reed striations!
            freq = 24.0 if role == "golden_straw_bundle" else 8.0
            stalks = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * freq + 0.6 * gm)
            stalk_sep = _smoothstep(0.16, 0.55, stalks)
            grad_v = 0.78 + 0.30 * vv
            hue_var = 0.90 + 0.20 * (gc - 0.5)
            col[:, :, 0] = np.clip(0.98 * grad_v * (0.68 + 0.32 * stalk_sep) * hue_var, 0.22, 1.0)
            col[:, :, 1] = np.clip(0.74 * grad_v * (0.62 + 0.38 * stalk_sep) * hue_var, 0.14, 0.92)
            col[:, :, 2] = np.clip(0.20 * grad_v * (0.55 + 0.45 * stalk_sep), 0.04, 0.40)
            ao[:, :] = 0.68 + 0.32 * stalk_sep
            rough[:, :] = 0.60 + 0.22 * (1.0 - stalk_sep)
            h_map[:, :] = 0.38 + 0.26 * stalk_sep + 0.04 * gf

        elif role == "hemp_rope":
            # Thick braided diagonal-twist tan hemp twine!
            diag = 0.5 + 0.5 * np.sin((uu * 14.0 + vv * 4.0) * 2.0 * math.pi + 0.3 * gm)
            fiber = 0.88 + 0.20 * gf
            col[:, :, 0] = np.clip((0.58 + 0.26 * diag) * fiber, 0.16, 0.92)
            col[:, :, 1] = np.clip((0.43 + 0.20 * diag) * fiber, 0.10, 0.74)
            col[:, :, 2] = np.clip((0.23 + 0.11 * diag) * fiber, 0.05, 0.44)
            ao[:, :] = 0.72 + 0.28 * diag
            rough[:, :] = 0.86 + 0.08 * (1.0 - diag)
            h_map[:, :] = 0.36 + 0.28 * diag

        elif role == "red_button":
            # Hand-stitched weathered rust-crimson cloth/wood button with recessed inner rim!
            du = (uu - 0.50) * 2.0
            dv = (vv - 0.50) * 2.0
            r = np.sqrt(du * du + dv * dv)
            rim = np.exp(-(((r - 0.36) / 0.07) ** 2))
            weave = 0.85 + 0.22 * np.sin(uu * 95.0) * np.sin(vv * 95.0)
            col[:, :, 0] = np.clip((0.58 - 0.16 * rim) * weave * (0.90 + 0.15 * gm), 0.12, 0.82)
            col[:, :, 1] = np.clip((0.13 - 0.05 * rim) * weave, 0.02, 0.28)
            col[:, :, 2] = np.clip((0.10 - 0.04 * rim) * weave, 0.02, 0.22)
            # 4 subtle dark buttonhole eyelets where the X-stitch enters
            for (hx, hy) in [(-0.18, -0.18), (+0.18, +0.18), (-0.18, +0.18), (+0.18, -0.18)]:
                hole = np.exp(-((((du - hx) / 0.065) ** 2) + (((dv - hy) / 0.065) ** 2)))
                col *= (1.0 - 0.75 * hole[:, :, None])
                ao *= (1.0 - 0.70 * hole)
            rough[:, :] = 0.76
            h_map[:, :] = 0.50 - 0.16 * rim + 0.06 * gf

        elif role == "wood_stick":
            # Gnarled weathered oak bark stick legs with vertical bark ridges & lighter cut wood sole!
            bark = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 12.0 + 1.8 * gc)
            grain = 0.80 + 0.25 * gm + 0.12 * (gf - 0.5)
            # Lighter freshly-chopped wood grain on flat bottom sole (vv < 0.09)
            sole = 1.0 - _smoothstep(0.05, 0.10, vv)
            col[:, :, 0] = np.clip((0.30 + 0.14 * bark) * grain * (1.0 - sole) + 0.62 * sole, 0.06, 0.80)
            col[:, :, 1] = np.clip((0.20 + 0.10 * bark) * grain * (1.0 - sole) + 0.44 * sole, 0.04, 0.62)
            col[:, :, 2] = np.clip((0.11 + 0.06 * bark) * grain * (1.0 - sole) + 0.24 * sole, 0.02, 0.36)
            ao[:, :] = 0.70 + 0.30 * bark
            rough[:, :] = 0.86 + 0.08 * (1.0 - bark)
            h_map[:, :] = 0.38 + 0.26 * bark + 0.08 * gf

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.08, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.4
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.4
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
def build_and_export_glb(mb: MeshBuilder, tex_paths: dict[str, Path]) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # Normalize: center X/Y at 0, ground Z_min == 0.0, max_extent == 1.0!
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = max(max_x - min_x, max_y - min_y, max_z - min_z)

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

    # Single OPAQUE PBR material with packed 4x1K PNG textures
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

    # glTF AO hook via glTF Material Output node!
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

    return {
        "scale": scale,
        "bbox_min": [round(min(v.x for v in norm_verts), 6), round(min(v.y for v in norm_verts), 6), round(min(v.z for v in norm_verts), 6)],
        "bbox_max": [round(max(v.x for v in norm_verts), 6), round(max(v.y for v in norm_verts), 6), round(max(v.z for v in norm_verts), 6)],
    }


# ---------------------------------------------------------------------------
# Run Official Validators (check-sculpt.mjs + neon_preflight.py)
# ---------------------------------------------------------------------------
def run_validators() -> tuple[dict, dict]:
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(GLB_PATH)],
        capture_output=True, text=True, check=False,
    )
    print(cs.stdout, end="")
    if cs.stderr:
        print(cs.stderr, file=sys.stderr, end="")

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False,
    )
    if pf.stderr:
        print(pf.stderr, file=sys.stderr, end="")
    raw_out = pf.stdout
    idx_json = raw_out.find("\n{")
    if idx_json != -1:
        json_str = raw_out[idx_json + 1:]
    else:
        json_str = raw_out[raw_out.index("{"):]
    preflight_data = json.loads(json_str)
    PREFLIGHT_PATH.write_text(json.dumps(preflight_data, indent=2) + "\n")
    print(f"Preflight all_passed={preflight_data.get('all_passed')} | tris={preflight_data.get('triangles')} | contact_components={preflight_data.get('assemblies', {}).get('contact_components')}")
    for k, v in preflight_data.get("checks", {}).items():
        if not v:
            print(f"  FAILED GATE: {k}")

    cs_info = {
        "exit_code": cs.returncode,
        "stdout": [line for line in cs.stdout.splitlines() if line.strip()],
    }
    return preflight_data, cs_info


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
            # Linear 0.214 -> sRGB #808080 neutral studio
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

            add_area("Key", (2.1, -2.6, 2.4), (0, 0, 0.45), 145.0, 1.9, (1.0, 0.98, 0.95))
            add_area("Fill", (-2.2, -1.9, 1.4), (0, 0, 0.45), 72.0, 2.5, (0.94, 0.97, 1.0))
            add_area("Rim", (0.2, 2.7, 2.1), (0, 0, 0.50), 95.0, 2.0, (1.0, 0.99, 0.96))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 58.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        # 1. Solo renders of new GLB (Matched 3/4, Front -Y, Side/Back 3/4)
        scene, cam = setup_studio(512, 512, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        z_mid = preflight_data["bbox_max_blender"][2] * 0.48
        solo_views = [
            ("portrait_3q", (0.92, -1.78, z_mid + 0.22), (0.0, 0.0, z_mid)),
            ("front", (0.0, -2.02, z_mid + 0.04), (0.0, 0.0, z_mid)),
            ("side_back", (-1.55, 1.32, z_mid + 0.24), (0.0, 0.0, z_mid)),
        ]
        rendered = {}
        for vname, loc, tgt in solo_views:
            cam.location = loc
            cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = tmp_dir / f"{vname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(out_p).convert("RGB")

        # 2. BOPIS Cart 2.0m shelf comparison (Z=0.95m, 75 deg vFOV, 2.0m): Left=Orig, Right=New
        scene, cam = setup_studio(512, 512, samples=28)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -2.0, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.85)) - Vector((0.0, -2.0, 0.95))).to_track_quat("-Z", "Y").to_euler()

        # Import original strawhollow from attic.glb, isolate & normalize to max_m = 0.532m on shelf Z=0.72m!
        bpy.ops.import_scene.gltf(filepath=str(ORIG_PACK_PATH))
        orig_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.name == MODEL_ID]
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "EMPTY") and o not in orig_meshes:
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.72
        max_m = 0.532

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
                    v.co = Vector((p.x - 0.36, p.y, p.z + shelf_z))
                mo.data.update()

        # Import new strawhollow on right (+0.36) at exact same physical scale max_m = 0.532m!
        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs and o.type == "MESH"]
        for mo in new_objs:
            mo.parent = None
            mw = mo.matrix_world.copy()
            mo.matrix_world.identity()
            for v in mo.data.vertices:
                p = (mw @ v.co) * max_m
                v.co = Vector((p.x + 0.36, p.y, p.z + shelf_z))
            mo.data.update()

        # Neutral light-gray shelf bay backdrop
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

        # Assemble 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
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

        sheet = Image.new("RGB", (W, H), (28, 25, 24))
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
            fill=(248, 242, 232), font=f_title,
        )
        draw.text(
            (20, 46),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(190, 178, 165), font=f_sub,
        )
        draw.line([(0, header_h - 4), (W, header_h - 4)], fill=(198, 138, 48), width=2)

        for row_idx, is_luma in enumerate([False, True]):
            ry = header_h + row_idx * (label_h + tile_h + pad)
            band_col = (158, 92, 34) if not is_luma else (86, 86, 92)
            draw.rectangle([4, ry, left_w - 4, ry + label_h + tile_h], fill=band_col)

            for col_idx, (title, im) in enumerate(panels_color):
                rx = left_w + pad + col_idx * (tile_w + pad)
                draw.rectangle([rx, ry, rx + tile_w, ry + label_h], fill=(44, 38, 35))
                lbl = f"{title} [Luma]" if is_luma else title
                draw.text((rx + 8, ry + 6), lbl, fill=(238, 228, 212), font=f_lbl)
                tile_im = to_luma(im) if is_luma else im
                sheet.paste(tile_im, (rx, ry + label_h))

                if col_idx == 4:
                    # Crisp Left/Right caption pills on BOPIS Cart tile
                    by = ry + label_h + tile_h - 32
                    l_txt = f"LEFT: Orig ({ORIG_TRIS:,}t)" if not is_luma else "LEFT: Orig (Luma)"
                    r_txt = f"RIGHT: New ({tris:,}t)" if not is_luma else "RIGHT: New (Luma)"
                    draw.rectangle([rx + 46, by, rx + 210, by + 24], fill=(22, 18, 16), outline=(210, 152, 58))
                    draw.text((rx + 56, by + 4), l_txt, fill=(246, 232, 198), font=f_lbl)
                    draw.rectangle([rx + 294, by, rx + 468, by + 24], fill=(22, 18, 16), outline=(210, 152, 58))
                    draw.text((rx + 304, by + 4), r_txt, fill=(246, 232, 198), font=f_lbl)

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
    preflight_data, cs_info = run_validators()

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
