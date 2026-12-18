#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Kiki Voltage (kiki_voltage, Gallery #673, Fashion Dolls / charms)

Electric pop-idol lightning-imp fashion doll from `scenery/attic.glb` (`max_m = 0.711`):
  - Bright electric lemon-yellow anime-imp head with playful winking right eye (`-X`),
    huge sparkling electric-cyan left eye (`+X`) with tiny yellow lightning-bolt pupil,
    cheerful open pink mouth with two tiny white fangs, spiky yellow-to-white anime bangs,
    and swept-back 2-toothed jagged yellow lightning fin-ears
  - SIGNATURE SILHOUETTE: Two ENORMOUS, chunky, radiant yellow-to-white faceted zigzag
    lightning-bolt twin pigtails arching high to `Z = 1.000` and sweeping wide down both
    sides (`X` spanning `[-0.43, +0.43]`), plus crackling yellow spark arcs leaping directly
    from her raised right V-peace fingertips up into the right lightning pigtail
  - Glossy royal-purple patent-vinyl cropped puff-sleeve biker jacket with electric-cyan
    piping trim worn open over a white bandeau crop-top and bright yellow midriff
  - High-waisted ruffled glossy royal-purple pleated miniskirt with wavy electric-cyan hem
  - Expressive pop-idol pose: right arm raised in a white-gloved 2-finger V-peace sign with
    wide white flared wrist cuff & cyan stud; left hand resting sassily on her hip
  - Iconic 3-loop coiled yellow electric-cable spring tail sprouting behind her right hip
    and ending in a glowing white 2-pronged forked electric spark tip
  - Sheer dark-charcoal nylon tights in a playful one-legged heel-kick pose, wearing glossy
    royal-purple patent ankle boots with crisp sculpted white wedge heels (`Z_min = 0.000`)

Technical Contract:
  - Target budget: ~1,600–2,300 tris (massive ~57–63% reduction from 5,154 raw attic.glb tris!)
  - 1 OPAQUE PBR material (M_KikiVoltage), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "kiki_voltage"
  - Extras: {"model": "kiki_voltage", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS -> preflight.json)
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kiki_voltage"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kiki_voltage.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "kiki_voltage"
ASSET_NAME = "kiki_voltage"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KikiVoltage"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5154
ORIG_DIMS_BLENDER = [0.86258, 0.34883, 1.0]
SHELF_MAX_M = 0.711
TEX_SIZE = 1024
UV_DILATION_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Allocation (>=14px Gutters for 6px Dilation)
# ---------------------------------------------------------------------------
class AtlasRect:
    def __init__(self, name: str, role: str, u0: float, v0: float, u1: float, v1: float, meta=None):
        self.name = name
        self.role = role
        self.u0 = u0
        self.v0 = v0
        self.u1 = u1
        self.v1 = v1
        self.meta = meta or {}

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        u = min(1.0, max(0.0, u))
        v = min(1.0, max(0.0, v))
        return (self.u0 + u * (self.u1 - self.u0), self.v0 + v * (self.v1 - self.v0))


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0070,
                     meta_fn=None) -> list[AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    rects = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn is not None else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Manifold Mesh Primitive Builders (Consistent Edge Winding!)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        self._verify_consistent_manifold(name, local_tris)

        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                rect.map_uv(ua[0], ua[1]),
                rect.map_uv(ub[0], ub[1]),
                rect.map_uv(uc[0], uc[1]),
            ))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, deform_fn=None, front_minus_y: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        th_offset = math.pi * 0.5 if front_minus_y else 0.0

        def xf(p: Vector) -> Vector:
            q = Vector((p.x * sx, p.y * sy, p.z * sz))
            if deform_fn is not None:
                q = deform_fn(q)
            return c + (R @ q)

        verts: list[Vector] = []
        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []

        idx_top = 0
        verts.append(xf(Vector((0.0, 0.0, radius))))

        ring_indices: list[list[int]] = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            z = radius * math.cos(phi)
            rho = radius * math.sin(phi)
            row = []
            for s in range(segs):
                th = th_offset + 2.0 * math.pi * s / segs
                p = Vector((rho * math.cos(th), rho * math.sin(th), z))
                row.append(len(verts))
                verts.append(xf(p))
            ring_indices.append(row)

        idx_bot = len(verts)
        verts.append(xf(Vector((0.0, 0.0, -radius))))

        r0 = ring_indices[0]
        v_r0 = 1.0 - 1.0 / rings
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_top, r0[s], r0[s1]))
            uvs.append(((um, 1.0), (u0_s, v_r0), (u1_s, v_r0)))

        for ri in range(len(ring_indices) - 1):
            ra, rb = ring_indices[ri], ring_indices[ri + 1]
            va, vb = 1.0 - (ri + 1) / rings, 1.0 - (ri + 2) / rings
            for s in range(segs):
                s1 = (s + 1) % segs
                u0_s, u1_s = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[s1]))
                uvs.append(((u0_s, va), (u0_s, vb), (u1_s, vb)))
                tris.append((ra[s], rb[s1], ra[s1]))
                uvs.append(((u0_s, va), (u1_s, vb), (u1_s, va)))

        rl = ring_indices[-1]
        v_rl = 1.0 / rings
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((rl[s], idx_bot, rl[s1]))
            uvs.append(((u0_s, v_rl), (um, 0.0), (u1_s, v_rl)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, pts: list, radii: list, segs: int,
                 rect: AtlasRect, smooth: bool = True, aspect_list=None,
                 profile_fn=None, cap_scale: float = 0.0, ref_up=None, flat_caps: bool = False):
        n = len(pts)
        assert n >= 2 and len(radii) == n
        P = [Vector(p) for p in pts]

        T = []
        for i in range(n):
            if i == 0:
                t = P[1] - P[0]
            elif i == n - 1:
                t = P[-1] - P[-2]
            else:
                t = P[i + 1] - P[i - 1]
            T.append(t.normalized())

        N, B = [], []
        up0 = Vector(ref_up) if ref_up is not None else Vector((0.0, 0.0, 1.0))
        if abs(T[0].dot(up0)) > 0.94:
            up0 = Vector((0.0, 1.0, 0.0))
        n0 = (up0 - T[0] * T[0].dot(up0)).normalized()
        b0 = T[0].cross(n0).normalized()
        N.append(n0); B.append(b0)
        for i in range(1, n):
            rot_q = T[i - 1].rotation_difference(T[i])
            ni = rot_q @ N[i - 1]
            ni = (ni - T[i] * T[i].dot(ni)).normalized()
            bi = T[i].cross(ni).normalized()
            N.append(ni); B.append(bi)

        verts: list[Vector] = []
        ring_idx: list[list[int]] = []

        c_start = P[0] - T[0] * (radii[0] * cap_scale)
        idx_start = len(verts); verts.append(c_start)

        for i in range(n):
            t_st = i / (n - 1)
            rad = radii[i]
            ax, ay = aspect_list[i] if aspect_list is not None else (1.0, 1.0)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                if profile_fn is not None:
                    lx, ly = profile_fn(th, t_st)
                else:
                    lx, ly = math.cos(th), math.sin(th)
                pos = P[i] + N[i] * (lx * rad * ax) + B[i] * (ly * rad * ay)
                row.append(len(verts)); verts.append(pos)
            ring_idx.append(row)

        c_end = P[-1] + T[-1] * (radii[-1] * cap_scale)
        idx_end = len(verts); verts.append(c_end)

        tris, uvs, sflags = [], [], []
        r0 = ring_idx[0]
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_start, r0[s1], r0[s]))
            uvs.append(((um, 0.0), (u1_s, 0.04), (u0_s, 0.04)))
            sflags.append(False if flat_caps else smooth)

        for i in range(n - 1):
            ra, rb = ring_idx[i], ring_idx[i + 1]
            va = 0.04 + 0.92 * (i / (n - 1))
            vb = 0.04 + 0.92 * ((i + 1) / (n - 1))
            for s in range(segs):
                s1 = (s + 1) % segs
                u0_s, u1_s = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[s1], rb[s1]))
                uvs.append(((u0_s, va), (u1_s, va), (u1_s, vb)))
                sflags.append(smooth)
                tris.append((ra[s], rb[s1], rb[s]))
                uvs.append(((u0_s, va), (u1_s, vb), (u0_s, vb)))
                sflags.append(smooth)

        rl = ring_idx[-1]
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_end, rl[s], rl[s1]))
            uvs.append(((um, 1.0), (u0_s, 0.96), (u1_s, 0.96)))
            sflags.append(False if flat_caps else smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

    def add_closed_loop_tube(self, name: str, role: str, ring_centers: list,
                             profile_pts_fn, rect: AtlasRect, smooth: bool = True,
                             up_axis=(0.0, 0.0, 1.0), smooth_bands: list[bool] | None = None):
        M = len(ring_centers)
        C = [Vector(p) for p in ring_centers]
        centroid = sum(C, Vector((0.0, 0.0, 0.0))) / M
        up_vec = Vector(up_axis).normalized()

        verts: list[Vector] = []
        grid: list[list[int]] = []
        K = None
        for i in range(M):
            p = C[i]
            th = 2.0 * math.pi * i / M
            rad_dir = p - centroid
            rad_dir = rad_dir - up_vec * rad_dir.dot(up_vec)
            rad_dir.normalize()
            p_pts = profile_pts_fn(th) if callable(profile_pts_fn) else profile_pts_fn
            if K is None:
                K = len(p_pts)
            row = []
            for dr, dz in p_pts:
                row.append(len(verts))
                verts.append(p + rad_dir * dr + up_vec * dz)
            grid.append(row)

        tris, uvs, sflags = [], [], []
        for i in range(M):
            i1 = (i + 1) % M
            u0, u1 = i / M, (i + 1) / M
            for j in range(K):
                j1 = (j + 1) % K
                v0, v1 = j / K, (j + 1) / K
                sm = smooth_bands[j] if smooth_bands is not None else smooth
                a, b, c2, d = grid[i][j], grid[i1][j], grid[i1][j1], grid[i][j1]
                tris.append((a, b, c2)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sflags.append(sm)
                tris.append((a, c2, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sflags.append(sm)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

    def add_thick_sheet(self, name: str, role: str, outer_grid: list[list[Vector]],
                        inner_grid: list[list[Vector]], rect: AtlasRect, smooth: bool = True):
        R = len(outer_grid)
        C = len(outer_grid[0])
        assert R >= 2 and C >= 2 and len(inner_grid) == R and len(inner_grid[0]) == C

        verts: list[Vector] = []
        oi = [[0] * C for _ in range(R)]
        ii = [[0] * C for _ in range(R)]
        for r in range(R):
            for c in range(C):
                oi[r][c] = len(verts); verts.append(Vector(outer_grid[r][c]))
        for r in range(R):
            for c in range(C):
                ii[r][c] = len(verts); verts.append(Vector(inner_grid[r][c]))

        tris, uvs, sflags = [], [], []
        for r in range(R - 1):
            va, vb = 0.04 + 0.92 * (r / (R - 1)), 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua, ub = 0.04 + 0.44 * (c / (C - 1)), 0.04 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = oi[r][c], oi[r][c + 1], oi[r + 1][c + 1], oi[r + 1][c]
                tris.append((a, b, d)); uvs.append(((ua, va), (ub, va), (ub, vb))); sflags.append(smooth)
                tris.append((a, d, e)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sflags.append(smooth)

        for r in range(R - 1):
            va, vb = 0.04 + 0.92 * (r / (R - 1)), 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua, ub = 0.52 + 0.44 * (c / (C - 1)), 0.52 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = ii[r][c], ii[r][c + 1], ii[r + 1][c + 1], ii[r + 1][c]
                tris.append((a, d, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sflags.append(smooth)
                tris.append((a, e, d)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sflags.append(smooth)

        for c in range(C - 1):
            ua, ub = 0.04 + 0.44 * (c / (C - 1)), 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[0][c + 1], oi[0][c], ii[0][c], ii[0][c + 1]
            tris.append((a, b, c2)); uvs.append(((ub, 0.00), (ua, 0.00), (ua, 0.03))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ub, 0.00), (ua, 0.03), (ub, 0.03))); sflags.append(False)

        for c in range(C - 1):
            ua, ub = 0.04 + 0.44 * (c / (C - 1)), 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[R - 1][c], oi[R - 1][c + 1], ii[R - 1][c + 1], ii[R - 1][c]
            tris.append((a, b, c2)); uvs.append(((ua, 1.00), (ub, 1.00), (ub, 0.97))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ua, 1.00), (ub, 0.97), (ua, 0.97))); sflags.append(False)

        for r in range(R - 1):
            va, vb = 0.04 + 0.92 * (r / (R - 1)), 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r][0], oi[r + 1][0], ii[r + 1][0], ii[r][0]
            tris.append((a, b, c2)); uvs.append(((0.00, va), (0.00, vb), (0.03, vb))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((0.00, va), (0.03, vb), (0.03, va))); sflags.append(False)

        for r in range(R - 1):
            va, vb = 0.04 + 0.92 * (r / (R - 1)), 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r + 1][C - 1], oi[r][C - 1], ii[r][C - 1], ii[r + 1][C - 1]
            tris.append((a, b, c2)); uvs.append(((1.00, vb), (1.00, va), (0.97, va))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((1.00, vb), (0.97, va), (0.97, vb))); sflags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)


# ---------------------------------------------------------------------------
# Kiki Voltage UV Atlas Layout (>=14px Inter-Island Gutters)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top-left (u: 0.00..0.44, v: 0.56..1.00): High-res Anime Imp Face & Head (~450x450 px!)
    add_rect("kiki_head", "anime_face", 0.00, 0.56, 0.44, 1.00)

    # Top-right (u: 0.44..1.00, v: 0.68..1.00): Torso/Crop-Top, Royal-Purple Jacket, Ruffled Skirt
    add_rect("torso_core", "torso_croptop", 0.44, 0.68, 0.62, 1.00)
    add_rect("jacket_shell", "purple_jacket", 0.62, 0.68, 0.82, 1.00)
    add_rect("skirt_ruffle", "purple_skirt", 0.82, 0.68, 1.00, 1.00)

    # Mid-right (u: 0.44..1.00, v: 0.36..0.68): Puff Sleeves, Purple Boots, White Wedges, Dark Tights
    for i, r in enumerate(build_grid_rects("puff", "purple_puff", 2, 2, 1, 0.44, 0.52, 0.68, 0.68, pad=pad)):
        atlas[f"puff_{i}"] = r
    for i, r in enumerate(build_grid_rects("boot", "purple_boot", 4, 2, 2, 0.68, 0.48, 0.88, 0.68, pad=pad)):
        atlas[f"boot_{i}"] = r
    for i, r in enumerate(build_grid_rects("sole", "white_wedge", 2, 1, 2, 0.88, 0.48, 1.00, 0.68, pad=pad)):
        atlas[f"sole_{i}"] = r
    for i, r in enumerate(build_grid_rects("tights", "dark_tights", 6, 6, 1, 0.44, 0.36, 1.00, 0.48, pad=pad)):
        atlas[f"tights_{i}"] = r

    # Mid-left (u: 0.00..0.44, v: 0.30..0.56): Hair Crown, 5 Bangs, 4 Fin-Ear Blades (10 -> 5x2)
    for i, r in enumerate(build_grid_rects("hair", "yellow_hair", 10, 5, 2, 0.00, 0.30, 0.44, 0.56, pad=pad)):
        atlas[f"hair_{i}"] = r

    # Bottom-left (u: 0.00..0.54, v: 0.00..0.30): Giant Faceted Lightning Pigtails & Sparks (14 -> 7x2)
    for i, r in enumerate(build_grid_rects("bolt", "lightning_bolt", 14, 7, 2, 0.00, 0.00, 0.54, 0.30, pad=pad)):
        atlas[f"bolt_{i}"] = r

    # Bottom-mid (u: 0.54..0.78, v: 0.16..0.36): Neck & Arms Yellow Skin (7 -> 4x2)
    for i, r in enumerate(build_grid_rects("skin", "yellow_skin", 7, 4, 2, 0.54, 0.16, 0.78, 0.36, pad=pad)):
        atlas[f"skin_{i}"] = r

    # Bottom-right top (u: 0.78..1.00, v: 0.18..0.36): Coiled Yellow Spring Tail + 2 Forked White Spark Prongs
    add_rect("spring_tail", "spring_tail", 0.78, 0.25, 1.00, 0.36)
    for i, r in enumerate(build_grid_rects("tail_tip", "white_spark", 2, 2, 1, 0.78, 0.18, 1.00, 0.25, pad=pad)):
        atlas[f"tail_tip_{i}"] = r

    # Bottom-right bottom (u: 0.54..0.90, v: 0.00..0.16): White Gloved Hands, Fingers & Flared Cuffs (10 -> 5x2)
    for i, r in enumerate(build_grid_rects("glove", "white_glove", 10, 5, 2, 0.54, 0.00, 0.90, 0.16, pad=pad)):
        atlas[f"glove_{i}"] = r

    # Far bottom-right (u: 0.90..1.00, v: 0.00..0.18): 2 Glossy Electric-Cyan Cuff Button Studs
    for i, r in enumerate(build_grid_rects("btn", "cyan_stud", 2, 1, 2, 0.90, 0.00, 1.00, 0.18, pad=pad)):
        atlas[f"btn_{i}"] = r

    return atlas


# ---------------------------------------------------------------------------
# Kiki Voltage Hero Low-Poly Sculpt (~2,150 tris, Single Connected Assembly)
# ---------------------------------------------------------------------------
def build_kiki_voltage_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. ANIME-IMP HEAD, EXPRESSIVE FACE, SPIKY HAIR & SWEPT-BACK FIN-EARS
    # =========================================================================
    head_c = Vector((0.036, -0.006, 0.768))
    head_rot = (math.radians(3.0), math.radians(7.0), math.radians(-5.0))

    def head_deform(p: Vector) -> Vector:
        # Heart-shaped anime face: cute pointed chin on front (-Y), soft cheeks, smooth cranium
        x, y, z = p.x, p.y, p.z
        if z < 0.0:
            t = min(1.0, -z / 0.098)
            x *= (1.0 - 0.34 * (t ** 1.35))
            if y < 0.0:
                y *= (1.0 + 0.08 * t)
            else:
                y *= (1.0 - 0.20 * t)
        return Vector((x, y, z))

    mb.add_sphere("kiki_head", "anime_face", center=head_c, radius=1.0,
                  segs=12, rings=7, rect=atlas["kiki_head"],
                  scale_xyz=(0.092, 0.088, 0.099), rot_euler=head_rot,
                  deform_fn=head_deform, front_minus_y=True)

    # Slender neck anchoring head cleanly into upper chest
    mb.add_tube("neck", "yellow_skin",
                [(0.026, 0.002, 0.642), (0.035, -0.005, 0.735)],
                [0.024, 0.022], segs=6, rect=atlas["skin_0"],
                cap_scale=0.30, ref_up=(0.0, -1.0, 0.0))

    # Spiky anime hair crown hugging top/back of skull
    def crown_deform(p: Vector) -> Vector:
        x, y, z = p.x, p.y, p.z
        if y < -0.02 and z < 0.01:
            y *= 0.55  # Keep forehead & face completely open!
        return Vector((x, y, z))

    mb.add_sphere("hair_crown", "yellow_hair", center=(0.040, 0.010, 0.796), radius=1.0,
                  segs=8, rings=4, rect=atlas["hair_0"],
                  scale_xyz=(0.102, 0.098, 0.090), rot_euler=head_rot,
                  deform_fn=crown_deform)

    # 5 Sweeping yellow-to-white anime bangs & perky crown spikes (crisp faceted blades!)
    bang_specs = [
        # Center long curving white-tipped forehead bang sweeping down between the eyes
        ([(0.044, -0.032, 0.864), (0.048, -0.102, 0.816), (0.046, -0.100, 0.748)],
         [0.030, 0.024, 0.004], (1.42, 0.52)),
        # Right cheek-framing swept bang (-X side)
        ([(0.004, -0.028, 0.852), (-0.044, -0.074, 0.790), (-0.056, -0.056, 0.706)],
         [0.028, 0.022, 0.004], (1.30, 0.54)),
        # Left cheek-framing swept bang (+X side)
        ([(0.080, -0.026, 0.854), (0.118, -0.068, 0.794), (0.122, -0.048, 0.714)],
         [0.026, 0.021, 0.004], (1.30, 0.54)),
        # Perky top-right anime hair tuft spike
        ([(0.012, -0.005, 0.848), (-0.062, -0.010, 0.896)],
         [0.024, 0.004], (1.25, 0.55)),
        # Perky top-left anime hair tuft spike
        ([(0.064, 0.000, 0.852), (0.124, -0.006, 0.904)],
         [0.022, 0.004], (1.25, 0.55)),
    ]
    for bi, (bpts, brads, basp) in enumerate(bang_specs):
        mb.add_tube(f"hair_bang_{bi}", "yellow_hair", bpts, brads, segs=4,
                    rect=atlas[f"hair_{1 + bi}"], smooth=False,
                    aspect_list=[basp] * len(bpts), cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # 2 Iconic Swept-Back 2-Toothed Jagged Lightning Fin-Ears (rooted deep in temples!)
    ear_specs = [
        ("ear_r_main", [(-0.026, 0.006, 0.785), (-0.092, 0.016, 0.840), (-0.156, 0.022, 0.916)],
         [0.032, 0.024, 0.004], (1.58, 0.42)),
        ("ear_r_spur", [(-0.048, 0.010, 0.780), (-0.144, 0.020, 0.810)],
         [0.022, 0.003], (1.42, 0.45)),
        ("ear_l_main", [(0.096, 0.008, 0.798), (0.122, 0.016, 0.870), (0.132, 0.022, 0.962)],
         [0.032, 0.024, 0.004], (1.58, 0.42)),
        ("ear_l_spur", [(0.104, 0.010, 0.792), (0.184, 0.022, 0.848)],
         [0.022, 0.003], (1.42, 0.45)),
    ]
    for ei, (ename, epts, erads, easp) in enumerate(ear_specs):
        mb.add_tube(ename, "yellow_hair", epts, erads, segs=4,
                    rect=atlas[f"hair_{6 + ei}"], smooth=False,
                    aspect_list=[easp] * len(epts), cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 2. GIGANTIC CHUNKY FACETED ZIGZAG LIGHTNING-BOLT TWIN PIGTAILS + SPARK ARCS
    #    Crisp 4-sided crystal shards (n=2, smooth=False -> bold silhouette, 16 tris/shard!)
    # =========================================================================
    def add_bolt_chain(prefix: str, segments: list, atlas_start: int):
        for si, (p0, p1, r0, r1, asp) in enumerate(segments):
            v0, v1 = Vector(p0), Vector(p1)
            d = (v1 - v0).normalized()
            q0 = v0 - d * (r0 * 0.45)
            q1 = v1 + d * (r1 * 0.38 if si < len(segments) - 1 else 0.0)
            mb.add_tube(f"{prefix}_{si}", "lightning_bolt", [q0, q1], [r0, r1],
                        segs=4, rect=atlas[f"bolt_{atlas_start + si}"], smooth=False,
                        aspect_list=[asp, asp], cap_scale=0.28, ref_up=(0.0, -1.0, 0.0))

    # Right GIGANTIC Lightning Pigtail (-X side: bold chunky facets matching kiki_voltage.jpg!)
    right_bolt_segs = [
        ((-0.022, 0.022, 0.848), (-0.178, 0.014, 0.994), 0.042, 0.056, (1.48, 0.56)),
        ((-0.168, 0.014, 0.985), (-0.295, 0.006, 0.958), 0.056, 0.062, (1.50, 0.56)),
        ((-0.280, 0.006, 0.950), (-0.432, -0.006, 0.720), 0.062, 0.050, (1.50, 0.56)),
        ((-0.415, -0.006, 0.730), (-0.286, -0.006, 0.738), 0.046, 0.040, (1.44, 0.56)),
        ((-0.296, -0.006, 0.732), (-0.406, -0.008, 0.428), 0.044, 0.005, (1.46, 0.56)),
    ]
    add_bolt_chain("bolt_r", right_bolt_segs, 0)

    # Left GIGANTIC Lightning Pigtail (+X side: bold chunky facets matching kiki_voltage.jpg!)
    left_bolt_segs = [
        ((0.095, 0.022, 0.858), (0.214, 0.014, 0.996), 0.042, 0.056, (1.48, 0.56)),
        ((0.204, 0.014, 0.986), (0.314, 0.006, 0.962), 0.056, 0.060, (1.50, 0.56)),
        ((0.300, 0.006, 0.956), (0.432, -0.006, 0.748), 0.060, 0.050, (1.50, 0.56)),
        ((0.415, -0.006, 0.756), (0.296, -0.006, 0.764), 0.046, 0.040, (1.44, 0.56)),
        ((0.306, -0.006, 0.758), (0.424, -0.008, 0.456), 0.044, 0.005, (1.46, 0.56)),
    ]
    add_bolt_chain("bolt_l", left_bolt_segs, 5)

    # Crackling yellow electric spark arcs bridging right V-peace fingertips directly into right lightning pigtail!
    spark_segs = [
        ((-0.114, -0.046, 0.780), (-0.156, -0.022, 0.860), 0.010, 0.011, (1.28, 0.62)),
        ((-0.152, -0.022, 0.855), (-0.195,  0.006, 0.945), 0.011, 0.012, (1.28, 0.62)),
        ((-0.160, -0.042, 0.776), (-0.218, -0.018, 0.835), 0.010, 0.011, (1.28, 0.62)),
        ((-0.214, -0.018, 0.832), (-0.268,  0.004, 0.915), 0.011, 0.012, (1.28, 0.62)),
    ]
    add_bolt_chain("spark", spark_segs, 10)

    # =========================================================================
    # 3. HOURGLASS TORSO (WHITE CROP-TOP + YELLOW MIDRIFF), GLOSSY PURPLE BIKER JACKET & PUFF SLEEVES
    # =========================================================================
    torso_pts = [
        (0.000,  0.008, 0.438),  # Pelvis anchor inside skirt
        (0.012, -0.004, 0.522),  # Slender hourglass waist (bright yellow midriff!)
        (0.024, -0.016, 0.610),  # Bust / white bandeau crop-top
        (0.028, -0.004, 0.648),  # Upper chest / clavicle
        (0.030,  0.002, 0.674),  # Collar / shoulder base
    ]
    torso_rads = [0.068, 0.046, 0.068, 0.058, 0.036]
    torso_asps = [(1.18, 0.82), (1.10, 0.78), (1.16, 0.92), (1.18, 0.76), (1.15, 0.78)]

    def torso_profile(th: float, t_st: float):
        lx, ly = math.cos(th), math.sin(th)
        if lx > 0.0 and 0.42 < t_st < 0.84:
            bust = math.sin((t_st - 0.42) / 0.42 * math.pi)
            lx += 0.24 * bust * (lx ** 1.4)
        return lx, ly

    mb.add_tube("torso_core", "torso_croptop", torso_pts, torso_rads, segs=9,
                rect=atlas["torso_core"], aspect_list=torso_asps,
                profile_fn=torso_profile, cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # Glossy Royal-Purple Cropped Biker Jacket wrapping back & sides with upturned lapels + open front V!
    j_rows = 4
    j_cols = 7
    j_outer = []
    j_inner = []
    for r in range(j_rows):
        tv = r / (j_rows - 1)  # 0 = bottom cropped hem (Z=0.556), 1 = upturned collar top (Z=0.692)
        z = 0.556 + 0.136 * tv
        cx = 0.018 + 0.012 * tv
        cy = -0.008 + 0.006 * tv
        rx = (0.068 + 0.018 * math.sin(tv * math.pi)) + (0.014 * (tv ** 2))
        ry = (0.056 + 0.014 * math.sin(tv * math.pi)) + (0.012 * (tv ** 2))
        half_open = math.radians(38.0 + 18.0 * math.sin(tv * math.pi * 0.85))
        th_start = -math.pi * 0.5 + half_open
        th_end = math.pi * 1.5 - half_open
        row_o, row_i = [], []
        for c in range(j_cols):
            tu = c / (j_cols - 1)
            th = th_start + (th_end - th_start) * tu
            edge_dist = min(tu, 1.0 - tu)
            lapel_flare = 0.015 * max(0.0, 1.0 - edge_dist / 0.24) * (0.4 + 0.6 * tv)
            nx, ny = math.cos(th), math.sin(th)
            po = Vector((cx + nx * (rx + lapel_flare), cy + ny * (ry + lapel_flare), z))
            pi = Vector((cx + nx * (rx - 0.014), cy + ny * (ry - 0.014), z))
            row_o.append(po)
            row_i.append(pi)
        j_outer.append(row_o)
        j_inner.append(row_i)

    mb.add_thick_sheet("jacket_shell", "purple_jacket", j_outer, j_inner,
                       rect=atlas["jacket_shell"], smooth=True)

    # Two Iconic Glossy Royal-Purple Gathered Puff Sleeves with Electric-Cyan Cuff Trim!
    def puff_deform(p: Vector) -> Vector:
        th = math.atan2(p.y, p.x)
        rib = 1.0 + 0.08 * math.cos(th * 6.0) * max(0.0, 1.0 - abs(p.z) / 0.055)
        return Vector((p.x * rib, p.y * rib, p.z))

    mb.add_sphere("puff_r", "purple_puff", center=(-0.068, -0.008, 0.648), radius=1.0,
                  segs=8, rings=4, rect=atlas["puff_0"],
                  scale_xyz=(0.056, 0.052, 0.052),
                  rot_euler=(math.radians(8.0), math.radians(-26.0), math.radians(10.0)),
                  deform_fn=puff_deform)
    mb.add_sphere("puff_l", "purple_puff", center=(0.114, -0.006, 0.652), radius=1.0,
                  segs=8, rings=4, rect=atlas["puff_1"],
                  scale_xyz=(0.056, 0.052, 0.052),
                  rot_euler=(math.radians(6.0), math.radians(28.0), math.radians(-8.0)),
                  deform_fn=puff_deform)

    # =========================================================================
    # 4. HIGH-WAISTED RUFFLED GLOSSY ROYAL-PURPLE PLEATED MINISKIRT + CYAN HEM
    # =========================================================================
    skirt_M = 16
    skirt_c = Vector((-0.004, 0.006, 0.452))
    skirt_tilt = Euler((math.radians(4.0), math.radians(-10.0), 0.0), "XYZ").to_matrix()
    skirt_up = skirt_tilt @ Vector((0.0, 0.0, 1.0))
    skirt_centers = []
    for i in range(skirt_M):
        th = 2.0 * math.pi * i / skirt_M
        loc = Vector((0.066 * math.cos(th), 0.058 * math.sin(th), 0.0))
        skirt_centers.append(skirt_c + (skirt_tilt @ loc))

    def skirt_profile(th: float):
        # 8 lively bouncy radial ruffle pleats flaring wide at the crisp cyan hem!
        wave = math.cos(th * 8.0)
        flare_r = 0.076 + 0.024 * wave
        flare_z = -0.054 + 0.013 * wave
        return [
            (0.006,  0.044),                     # 0: Waistband outer top
            (0.038 + 0.010 * wave,  0.004),      # 1: Mid pleated bell
            (flare_r, flare_z),                  # 2: Outer cyan ruffle hem
            (flare_r - 0.013, flare_z - 0.004),  # 3: Inner bottom hem rim (flat)
            (-0.018, 0.036),                     # 4: Inner waist lining anchoring into pelvis
        ]

    mb.add_closed_loop_tube("skirt_ruffle", "purple_skirt", skirt_centers, skirt_profile,
                            rect=atlas["skirt_ruffle"], up_axis=skirt_up,
                            smooth_bands=[True, True, False, True, False])

    # =========================================================================
    # 5. EXPRESSIVE ARMS, FLARED WHITE CUFFS + CYAN STUDS & WHITE GLOVED HANDS
    # =========================================================================
    # Right Arm (-X): raised in energetic V-peace sign!
    mb.add_tube("arm_r_up", "yellow_skin",
                [(-0.074, -0.008, 0.634), (-0.146, -0.022, 0.562)],
                [0.023, 0.019], segs=6, rect=atlas["skin_1"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("elbow_r", "yellow_skin", center=(-0.146, -0.022, 0.562), radius=0.020,
                  segs=5, rings=3, rect=atlas["skin_2"])
    mb.add_tube("arm_r_lo", "yellow_skin",
                [(-0.146, -0.022, 0.562), (-0.136, -0.044, 0.654)],
                [0.019, 0.016], segs=6, rect=atlas["skin_3"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # Wide flared white right wrist cuff + glossy cyan round button stud!
    mb.add_tube("cuff_r", "white_glove",
                [(-0.138, -0.041, 0.634), (-0.134, -0.047, 0.674)],
                [0.026, 0.032], segs=7, rect=atlas["glove_0"],
                cap_scale=0.18, flat_caps=True, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("btn_r", "cyan_stud", center=(-0.156, -0.058, 0.652), radius=0.010,
                  segs=5, rings=3, rect=atlas["btn_0"])

    # White gloved right hand flashing 2-finger V-peace sign!
    mb.add_sphere("palm_r", "white_glove", center=(-0.132, -0.048, 0.706), radius=1.0,
                  segs=6, rings=4, rect=atlas["glove_1"],
                  scale_xyz=(0.028, 0.022, 0.030),
                  rot_euler=(math.radians(-6.0), math.radians(6.0), math.radians(10.0)))
    mb.add_tube("r_finger_idx", "white_glove",
                [(-0.122, -0.049, 0.722), (-0.114, -0.047, 0.785)],
                [0.010, 0.007], segs=4, rect=atlas["glove_2"],
                cap_scale=0.45, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("r_finger_mid", "white_glove",
                [(-0.138, -0.048, 0.722), (-0.160, -0.043, 0.782)],
                [0.010, 0.007], segs=4, rect=atlas["glove_3"],
                cap_scale=0.45, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("r_curled_fingers", "white_glove", center=(-0.144, -0.064, 0.704), radius=1.0,
                  segs=5, rings=3, rect=atlas["glove_4"], scale_xyz=(0.020, 0.014, 0.018))
    mb.add_sphere("r_thumb", "white_glove", center=(-0.116, -0.064, 0.706), radius=1.0,
                  segs=5, rings=3, rect=atlas["glove_5"], scale_xyz=(0.014, 0.013, 0.018),
                  rot_euler=(0.0, math.radians(-25.0), 0.0))

    # Left Arm (+X): sassy hand-on-hip pop-idol pose!
    mb.add_tube("arm_l_up", "yellow_skin",
                [(0.120, -0.006, 0.638), (0.204, -0.008, 0.592)],
                [0.023, 0.019], segs=6, rect=atlas["skin_4"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("elbow_l", "yellow_skin", center=(0.204, -0.008, 0.592), radius=0.020,
                  segs=5, rings=3, rect=atlas["skin_5"])
    mb.add_tube("arm_l_lo", "yellow_skin",
                [(0.204, -0.008, 0.592), (0.134, -0.042, 0.506)],
                [0.019, 0.016], segs=6, rect=atlas["skin_6"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # Wide flared white left wrist cuff + glossy cyan round button stud!
    mb.add_tube("cuff_l", "white_glove",
                [(0.150, -0.034, 0.525), (0.122, -0.048, 0.494)],
                [0.030, 0.025], segs=7, rect=atlas["glove_6"],
                cap_scale=0.18, flat_caps=True, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("btn_l", "cyan_stud", center=(0.144, -0.062, 0.512), radius=0.010,
                  segs=5, rings=3, rect=atlas["btn_1"])

    # White gloved left hand resting sassily on left hip/skirt waist!
    mb.add_sphere("palm_l", "white_glove", center=(0.102, -0.056, 0.486), radius=1.0,
                  segs=5, rings=3, rect=atlas["glove_7"],
                  scale_xyz=(0.026, 0.020, 0.024),
                  rot_euler=(math.radians(10.0), math.radians(-24.0), math.radians(22.0)))
    mb.add_tube("l_fingers_hip", "white_glove",
                [(0.096, -0.058, 0.484), (0.066, -0.068, 0.474)],
                [0.017, 0.011], segs=4, rect=atlas["glove_8"],
                aspect_list=[(1.35, 0.58), (1.30, 0.52)], cap_scale=0.45, ref_up=(0.0, 0.0, 1.0))
    mb.add_sphere("l_thumb_hip", "white_glove", center=(0.092, -0.044, 0.504), radius=1.0,
                  segs=5, rings=3, rect=atlas["glove_9"], scale_xyz=(0.016, 0.011, 0.011))

    # =========================================================================
    # 6. ICONIC 3-LOOP COILED YELLOW SPRING TAIL + GLOWING WHITE FORKED SPARK TIP
    #    Helix loops open WIDE toward the front (-Y) camera so all 3 O-O-O coils shine!
    # =========================================================================
    tail_pts = []
    tail_rads = []
    tail_pts.append((-0.025, 0.022, 0.454))
    tail_rads.append(0.014)
    tail_pts.append((-0.088, 0.032, 0.458))
    tail_rads.append(0.013)

    # Wide-open tilted telephone-cord helix spiraling down-left across the XZ silhouette plane!
    ax0 = Vector((-0.112, 0.028, 0.440))
    ax1 = Vector((-0.268, 0.012, 0.246))
    ax_dir = (ax1 - ax0).normalized()
    # u1 lies in the XZ plane perpendicular to ax_dir (BIG visible coils from front -Y!), u2 adds 3D depth in Y!
    u2 = Vector((0.0, 1.0, 0.0))
    u1 = ax_dir.cross(u2).normalized()
    u2 = u1.cross(ax_dir).normalized()

    N_helix = 19
    turns = 2.65
    coil_rx = 0.048  # Wide silhouette coil in XZ!
    coil_ry = 0.026  # Clean depth in Y so coils never touch each other!
    for hi in range(N_helix):
        t = hi / (N_helix - 1)
        r_env = math.sin(min(1.0, t * 5.0) * math.pi * 0.5) * (1.0 - 0.12 * t)
        ang = t * turns * 2.0 * math.pi + math.radians(40.0)
        center_p = ax0.lerp(ax1, t)
        pos = center_p + u1 * (math.cos(ang) * coil_rx * r_env) + u2 * (math.sin(ang) * coil_ry * r_env)
        tail_pts.append(pos)
        tail_rads.append(0.012 - 0.0015 * t)

    end_p = Vector(tail_pts[-1])
    stem_p = end_p + Vector((-0.044, -0.006, -0.038))
    tail_pts.append(stem_p)
    tail_rads.append(0.011)

    mb.add_tube("spring_tail", "spring_tail", tail_pts, tail_rads, segs=4,
                rect=atlas["spring_tail"], cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Glowing white 2-pronged forked electric spark tip at the end of the spring tail!
    prong_a_pts = [
        stem_p + Vector((0.010, 0.002, 0.008)),
        stem_p + Vector((-0.080, -0.008, -0.048)),
    ]
    prong_b_pts = [
        stem_p + Vector((0.008, 0.002, 0.006)),
        stem_p + Vector((-0.046, -0.006, -0.090)),
    ]
    mb.add_tube("tail_prong_a", "white_spark", prong_a_pts, [0.013, 0.003],
                segs=4, rect=atlas["tail_tip_0"], smooth=False,
                aspect_list=[(1.35, 0.55)] * 2, cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("tail_prong_b", "white_spark", prong_b_pts, [0.013, 0.003],
                segs=4, rect=atlas["tail_tip_1"], smooth=False,
                aspect_list=[(1.35, 0.55)] * 2, cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 7. SHEER DARK-CHARCOAL TIGHTS LEGS & GLOSSY PURPLE WHITE-WEDGE ANKLE BOOTS
    # =========================================================================
    # --- Standing Left Leg (+X hip -> inward knee -> standing boot grounded at Z = 0.000!) ---
    mb.add_tube("leg_l_thigh", "dark_tights",
                [(0.034, 0.012, 0.448), (-0.002, -0.002, 0.252)],
                [0.048, 0.032], segs=7, rect=atlas["tights_0"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("knee_l", "dark_tights", center=(-0.002, -0.002, 0.252), radius=0.032,
                  segs=6, rings=3, rect=atlas["tights_1"])
    mb.add_tube("leg_l_calf", "dark_tights",
                [(-0.002, -0.002, 0.252), (-0.042, 0.018, 0.112)],
                [0.032, 0.021], segs=7, rect=atlas["tights_2"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))

    # Standing Left Boot (Glossy Royal-Purple shaft + vamp + crisp white wedge sole at Z = 0.000!)
    mb.add_tube("boot_l_shaft", "purple_boot",
                [(-0.040, 0.016, 0.132), (-0.050, 0.022, 0.054)],
                [0.026, 0.028], segs=7, rect=atlas["boot_0"],
                cap_scale=0.22, flat_caps=True, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("boot_l_foot", "purple_boot",
                [(-0.052, 0.028, 0.058), (-0.040, -0.062, 0.022)],
                [0.028, 0.016], segs=7, rect=atlas["boot_1"],
                aspect_list=[(1.04, 0.94), (1.10, 0.74)],
                cap_scale=0.45, ref_up=(0.0, 0.0, 1.0))
    mb.add_tube("sole_l", "white_wedge",
                [(-0.052, 0.032, 0.022), (-0.040, -0.056, 0.011)],
                [0.022, 0.011], segs=5, rect=atlas["sole_0"],
                aspect_list=[(0.96, 1.05), (1.12, 0.76)],
                cap_scale=0.25, flat_caps=True, ref_up=(0.0, 0.0, 1.0))

    # --- Kicked-Up Right Leg (-X hip -> diagonal forward knee -> peppy kicked-back boot!) ---
    mb.add_tube("leg_r_thigh", "dark_tights",
                [(-0.042, 0.006, 0.445), (0.016, -0.052, 0.246)],
                [0.052, 0.034], segs=7, rect=atlas["tights_3"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("knee_r", "dark_tights", center=(0.016, -0.052, 0.246), radius=0.034,
                  segs=6, rings=3, rect=atlas["tights_4"])
    mb.add_tube("leg_r_calf", "dark_tights",
                [(0.016, -0.052, 0.246), (-0.106, 0.002, 0.288)],
                [0.033, 0.021], segs=7, rect=atlas["tights_5"],
                cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Kicked-Up Right Boot (Glossy Royal-Purple shaft + vamp + crisp white wedge heel!)
    mb.add_tube("boot_r_shaft", "purple_boot",
                [(-0.094, -0.002, 0.284), (-0.154, 0.016, 0.304)],
                [0.026, 0.028], segs=7, rect=atlas["boot_2"],
                cap_scale=0.22, flat_caps=True, ref_up=(0.0, 0.0, 1.0))
    mb.add_tube("boot_r_foot", "purple_boot",
                [(-0.152, 0.016, 0.308), (-0.194, -0.028, 0.236)],
                [0.028, 0.015], segs=7, rect=atlas["boot_3"],
                aspect_list=[(1.04, 0.94), (1.10, 0.74)],
                cap_scale=0.45, ref_up=(1.0, 0.0, 0.0))
    mb.add_tube("sole_r", "white_wedge",
                [(-0.168, 0.028, 0.322), (-0.200, -0.020, 0.242)],
                [0.020, 0.011], segs=5, rect=atlas["sole_1"],
                aspect_list=[(0.96, 1.05), (1.12, 0.76)],
                cap_scale=0.25, flat_caps=True, ref_up=(0.0, 1.0, 0.0))

    # =========================================================================
    # 8. NORMALIZE TO EXACT ENGINE CONTRACT: Z_min == 0.0, max_extent == 1.0, X/Y CENTERED
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    dx, dy, dz = max_x - min_x, max_y - min_y, max_z - min_z
    max_ext = max(dx, dy, dz)

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - min_z) / max_ext))
        for v in mb.verts
    ]

    me = bpy.data.meshes.new(ASSET_NAME)
    me.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    me.update(calc_edges=True)

    for poly, sm in zip(me.polygons, mb.face_smooth):
        poly.use_smooth = sm

    uv_layer = me.uv_layers.new(name="UVMap")
    for poly, f_uv in zip(me.polygons, mb.face_uvs):
        for li, uv_val in zip(poly.loop_indices, f_uv):
            uv_layer.data[li].uv = uv_val

    obj = bpy.data.objects.new(ASSET_NAME, me)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Vectorized 1024x1024 PBR Painter (Albedo, ORM, Normal, Emissive)
# ---------------------------------------------------------------------------
def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gw = max(4, int(math.ceil(freq_u)) + 2)
    gh = max(4, int(math.ceil(freq_v)) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)

    x = np.clip(u * freq_u, 0.0, gw - 1.001)
    y = np.clip(v * freq_v, 0.0, gh - 1.001)
    x0 = np.floor(x).astype(np.int32)
    y0 = np.floor(y).astype(np.int32)
    fx = x - x0
    fy = y - y0
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)

    v00 = grid[y0, x0]
    v10 = grid[y0, x0 + 1]
    v01 = grid[y0 + 1, x0]
    v11 = grid[y0 + 1, x0 + 1]
    return (v00 * (1 - sx) + v10 * sx) * (1 - sy) + (v01 * (1 - sx) + v11 * sx) * sy


def dilate_atlas(arr: np.ndarray, mask: np.ndarray, pad_px: int) -> np.ndarray:
    out = arr.copy()
    filled = mask.copy()
    H, W = mask.shape
    for _ in range(pad_px):
        need = ~filled
        if not np.any(need):
            break
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((H, W), dtype=np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                ys0, ys1 = max(0, -dy), H - max(0, dy)
                xs0, xs1 = max(0, -dx), W - max(0, dx)
                yd0, yd1 = max(0, dy), H - max(0, -dy)
                xd0, xd1 = max(0, dx), W - max(0, -dx)
                f_nb = filled[ys0:ys1, xs0:xs1]
                acc[yd0:yd1, xd0:xd1] += out[ys0:ys1, xs0:xs1] * f_nb[:, :, None]
                cnt[yd0:yd1, xd0:xd1] += f_nb.astype(np.float32)
        upd = need & (cnt > 0)
        if not np.any(upd):
            break
        out[upd] = acc[upd] / cnt[upd, None]
        filled[upd] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([nx * inv_len * 0.5 + 0.5, ny * inv_len * 0.5 + 0.5, nz * inv_len * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]):
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.88, 0.78, 0.12], dtype=np.float32)
    orm    = np.full((S, S, 3), [1.0, 0.44, 0.0], dtype=np.float32)
    height = np.full((S, S), 0.5, dtype=np.float32)
    emiss  = np.zeros((S, S, 3), dtype=np.float32)
    mask   = np.zeros((S, S), dtype=bool)

    for idx_r, (rname, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * S)))
        x1 = min(S, int(math.ceil(rect.u1 * S)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)))
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)))
        w, h = x1 - x0, y1 - y0
        if w <= 0 or h <= 0:
            continue

        uu = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h, w))
        V = np.broadcast_to(vv, (h, w))

        role = rect.role
        seed = 673 + idx_r * 19
        n_lo  = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_mid = value_noise_2d(U, V, 14.0, 14.0, seed=seed + 5)
        n_hi  = value_noise_2d(U, V, 28.0, 28.0, seed=seed + 9)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.45, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "anime_face":
            # ELECTRIC LEMON-YELLOW ANIME IMP FACE!
            # Front (-Y) is U = 0.50! Right (-X, viewer's left) is U < 0.50! Left (+X, viewer's right) is U > 0.50!
            y_base = np.array([0.97, 0.86, 0.10], dtype=np.float32)
            y_warm = np.array([0.82, 0.60, 0.04], dtype=np.float32)
            blush_c = np.array([0.98, 0.56, 0.20], dtype=np.float32)

            chin_sh = np.clip((0.34 - V) / 0.32, 0.0, 1.0) * 0.42
            col = y_base[None, None, :] * (1 - chin_sh[:, :, None]) + y_warm[None, None, :] * chin_sh[:, :, None]
            col += (n_lo[:, :, None] - 0.5) * 0.035

            # Cute warm blush ovals under both eyes
            b_r = np.exp(-(((U - 0.375) / 0.045) ** 2 + ((V - 0.385) / 0.028) ** 2))
            b_l = np.exp(-(((U - 0.625) / 0.045) ** 2 + ((V - 0.395) / 0.028) ** 2))
            blush = np.clip(b_r + b_l, 0.0, 1.0) * 0.28
            col = col * (1 - blush[:, :, None]) + blush_c[None, None, :] * blush[:, :, None]

            # --- BOLD WINKING RIGHT EYE (U ~ 0.405, V ~ 0.468, viewer's LEFT!) ---
            wu = U - 0.402
            wink_curve = 0.466 + 0.024 * np.cos(np.clip(wu / 0.068, -1.0, 1.0) * math.pi * 0.56)
            wink_curve = np.where(wu < -0.036, wink_curve + (-0.036 - wu) * 0.60, wink_curve)
            in_wink_u = (wu >= -0.074) & (wu <= 0.052)
            wink_thick = np.where(wu < 0.0, 0.014, 0.010)
            wink_m = in_wink_u & (np.abs(V - wink_curve) < wink_thick)
            wink_flick = (wu >= -0.070) & (wu <= -0.036) & (np.abs(V - (0.462 + (wu + 0.036) * 0.28)) < 0.006)
            wink_black = wink_m | wink_flick
            col[wink_black] = [0.02, 0.02, 0.03]
            rgh[wink_black] = 0.28

            # --- HUGE SPARKLING ELECTRIC-CYAN LEFT EYE (U ~ 0.588, V ~ 0.492, viewer's RIGHT!) ---
            eu = (U - 0.588) / 0.068
            ev = (V - 0.492 - (U - 0.588) * 0.26) / 0.080
            eye_r = np.hypot(eu, ev)
            sclera_m = eye_r < 0.96
            lash_top = (eye_r >= 0.80) & (eye_r < 1.22) & (ev > -0.18)
            wing_m = (U >= 0.634) & (U <= 0.682) & (np.abs(V - (0.522 + (U - 0.634) * 0.58)) < 0.014)
            lash_bot = (eye_r >= 0.90) & (eye_r < 1.05) & (ev <= -0.18)
            eye_black = lash_top | wing_m | lash_bot

            # Vibrant electric-cyan iris inside sclera
            iu = (U - 0.582) / 0.046
            iv = (V - 0.488) / 0.064
            ir = np.hypot(iu, iv)
            iris_m = sclera_m & (ir < 0.98)

            # Crisp glowing YELLOW LIGHTNING-BOLT PUPIL right inside the cyan iris!
            pu = (U - 0.582) / 0.016
            pv = (V - 0.488) / 0.042
            bolt_zig = np.where(pv > 0.0, 0.30 - pv * 0.58, -0.30 - pv * 0.58)
            pupil_bolt = iris_m & (np.abs(pv) < 0.86) & (np.abs(pu - bolt_zig) < 0.44)

            catch1 = sclera_m & (np.hypot((U - 0.604) / 0.013, (V - 0.526) / 0.016) < 1.0)
            catch2 = sclera_m & (np.hypot((U - 0.568) / 0.007, (V - 0.456) / 0.009) < 1.0)

            col[sclera_m] = [0.97, 0.98, 1.00]
            cyan_top = np.array([0.01, 0.36, 0.86], dtype=np.float32)
            cyan_bot = np.array([0.12, 0.98, 1.00], dtype=np.float32)
            it = np.clip((0.53 - V) / 0.11, 0.0, 1.0)
            iris_col = cyan_top[None, None, :] * (1 - it[:, :, None]) + cyan_bot[None, None, :] * it[:, :, None]
            col = np.where(iris_m[:, :, None], iris_col, col)
            emi = np.where(iris_m[:, :, None], iris_col * 0.45, emi)
            col[pupil_bolt] = [1.00, 0.96, 0.20]
            emi[pupil_bolt] = [1.00, 0.95, 0.30]
            col[catch1 | catch2] = [1.00, 1.00, 1.00]
            emi[catch1] = [0.85, 0.95, 1.00]
            col[eye_black] = [0.02, 0.02, 0.03]
            emi[eye_black] = [0.0, 0.0, 0.0]
            rgh[sclera_m] = 0.12

            # --- CHEEKY OPEN PINK MOUTH WITH TWO CUTE WHITE FANGS! (U ~ 0.502, V ~ 0.305) ---
            mu = (U - 0.502) / 0.056
            mouth_top = 0.340 - 0.014 * (mu ** 2)
            mouth_bot = 0.258 + 0.080 * (mu ** 2)
            mouth_in = (np.abs(mu) < 0.95) & (V <= mouth_top) & (V >= mouth_bot)
            mouth_rim = (np.abs(mu) < 1.05) & (V <= mouth_top + 0.009) & (V >= mouth_bot - 0.008) & (~mouth_in)

            tongue_m = mouth_in & (V < 0.298 - 0.020 * (mu ** 2))
            fang_r = mouth_in & (U > 0.456) & (U < 0.478) & (V > mouth_top - 0.032 * (1.0 - np.abs(U - 0.467) / 0.011))
            fang_l = mouth_in & (U > 0.526) & (U < 0.548) & (V > mouth_top - 0.032 * (1.0 - np.abs(U - 0.537) / 0.011))

            col[mouth_rim] = [0.12, 0.03, 0.03]
            col[mouth_in]  = [0.44, 0.07, 0.13]
            col[tongue_m]  = [0.94, 0.34, 0.44]
            col[fang_r | fang_l] = [0.99, 0.99, 0.98]
            rgh[mouth_in] = 0.24

            nose_m = np.hypot((U - 0.500) / 0.009, (V - 0.394) / 0.007) < 1.0
            col[nose_m] = [0.76, 0.52, 0.04]

            brow_l = (U > 0.542) & (U < 0.642) & (np.abs(V - (0.602 + (U - 0.542) * 0.34)) < 0.007)
            col[brow_l] = [0.42, 0.24, 0.02]

            rgh = np.where(~(sclera_m | mouth_in | wink_black), np.clip(0.36 + 0.08 * n_mid, 0.28, 0.48), rgh)
            hgt = 0.50 + 0.03 * n_mid

        elif role == "torso_croptop":
            # Electric-yellow midriff & clavicle skin + crisp fitted WHITE bandeau crop-top across chest!
            y_dk = np.array([0.82, 0.60, 0.04], dtype=np.float32)
            y_hi = np.array([0.97, 0.86, 0.11], dtype=np.float32)
            col = y_dk[None, None, :] * (1 - (0.55 + 0.35 * n_lo[:, :, None])) + y_hi[None, None, :] * (0.55 + 0.35 * n_lo[:, :, None])
            rgh = np.clip(0.36 + 0.08 * n_mid, 0.28, 0.48)

            # Cute belly button dimple on front midriff
            du_front = np.minimum(U, 1.0 - U)
            navel = np.exp(-((du_front / 0.032) ** 2 + ((V - 0.28) / 0.025) ** 2))
            col = col * (1.0 - 0.40 * navel[:, :, None])
            hgt = 0.50 - 0.16 * navel

            # Fitted WHITE stretch bandeau crop-top (V in [0.53, 0.78] -> leaves generous sunny yellow midriff below!)
            w_mask = (V >= 0.53) & (V <= 0.78)
            w_base = np.array([0.93, 0.94, 0.97], dtype=np.float32)
            w_sh   = np.array([0.72, 0.74, 0.82], dtype=np.float32)
            fold = 0.5 + 0.5 * np.sin((V - 0.53) * math.pi * 10.0)
            w_col = w_sh[None, None, :] * (1 - (0.55 + 0.40 * fold[:, :, None])) + w_base[None, None, :] * (0.55 + 0.40 * fold[:, :, None])
            col = np.where(w_mask[:, :, None], w_col, col)
            rgh = np.where(w_mask, 0.42 + 0.08 * n_mid, rgh)
            hgt = np.where(w_mask, 0.56 + 0.06 * fold, hgt)

        elif role == "purple_jacket":
            # DEEP GLOSSY ROYAL-PURPLE PATENT-VINYL BIKER CROP JACKET + RAZOR-THIN ELECTRIC-CYAN PIPING!
            p_deep = np.array([0.07, 0.01, 0.20], dtype=np.float32)
            p_mid  = np.array([0.20, 0.03, 0.48], dtype=np.float32)
            p_hi   = np.array([0.38, 0.11, 0.72], dtype=np.float32)
            cyan   = np.array([0.06, 0.88, 1.00], dtype=np.float32)

            crease = 0.5 + 0.5 * np.sin((U * 18.0 + V * 8.0 + n_lo * 1.8) * math.pi * 2.0)
            t_p = np.clip(0.24 + 0.36 * crease + 0.26 * n_lo + 0.10 * n_mid, 0.0, 1.0)
            col = np.where(
                t_p[:, :, None] < 0.5,
                p_deep[None, None, :] * (1 - 2 * t_p[:, :, None]) + p_mid[None, None, :] * (2 * t_p[:, :, None]),
                p_mid[None, None, :] * (2 - 2 * t_p[:, :, None]) + p_hi[None, None, :] * (2 * t_p[:, :, None] - 1),
            )
            rgh = np.clip(0.14 + 0.12 * (1 - crease) + 0.05 * n_mid, 0.11, 0.32)
            met = np.full((h, w), 0.18, dtype=np.float32)
            hgt = 0.50 + 0.14 * crease

            # Razor-thin electric-cyan biker piping ONLY along lapel edges, collar rim, & bottom zipper seam!
            u_out_edge = ((U >= 0.035) & (U <= 0.066)) | ((U >= 0.454) & (U <= 0.485))
            v_top_edge = (V >= 0.91) & (U <= 0.485)
            v_bot_edge = (V <= 0.072) & (U <= 0.485)
            rim_edge = (U < 0.035) | (U > 0.965) | (V < 0.035) | (V > 0.965)
            trim_m = u_out_edge | v_top_edge | v_bot_edge | rim_edge
            col = np.where(trim_m[:, :, None], cyan[None, None, :], col)
            emi = np.where(trim_m[:, :, None], cyan[None, None, :] * 0.24, emi)
            rgh = np.where(trim_m, 0.20, rgh)
            hgt = np.where(trim_m, 0.64, hgt)

        elif role == "purple_puff":
            # DEEP GLOSSY ROYAL-PURPLE PUFF SLEEVES WITH SLIM ELECTRIC-CYAN CUFF TRIM!
            p_deep = np.array([0.07, 0.01, 0.20], dtype=np.float32)
            p_mid  = np.array([0.21, 0.04, 0.50], dtype=np.float32)
            p_hi   = np.array([0.40, 0.12, 0.74], dtype=np.float32)
            cyan   = np.array([0.06, 0.88, 1.00], dtype=np.float32)

            pleat = 0.5 + 0.5 * np.cos(U * math.pi * 12.0)
            t_p = np.clip(0.22 + 0.46 * pleat + 0.24 * n_lo, 0.0, 1.0)
            col = np.where(
                t_p[:, :, None] < 0.5,
                p_deep[None, None, :] * (1 - 2 * t_p[:, :, None]) + p_mid[None, None, :] * (2 * t_p[:, :, None]),
                p_mid[None, None, :] * (2 - 2 * t_p[:, :, None]) + p_hi[None, None, :] * (2 * t_p[:, :, None] - 1),
            )
            rgh = np.clip(0.14 + 0.12 * (1 - pleat), 0.11, 0.30)
            met = np.full((h, w), 0.18, dtype=np.float32)
            hgt = 0.45 + 0.22 * pleat

            cuff_m = V < 0.21
            col = np.where(cuff_m[:, :, None], cyan[None, None, :], col)
            emi = np.where(cuff_m[:, :, None], cyan[None, None, :] * 0.22, emi)
            hgt = np.where(cuff_m, 0.64, hgt)

        elif role == "purple_skirt":
            # DEEP GLOSSY ROYAL-PURPLE PLEATED RUFFLE MINISKIRT + SLIM ELECTRIC-CYAN HEM STRIPE!
            p_deep = np.array([0.07, 0.01, 0.20], dtype=np.float32)
            p_mid  = np.array([0.20, 0.04, 0.48], dtype=np.float32)
            p_hi   = np.array([0.40, 0.12, 0.74], dtype=np.float32)
            cyan   = np.array([0.06, 0.90, 1.00], dtype=np.float32)

            pleat = 0.5 + 0.5 * np.cos(U * math.pi * 16.0)
            t_p = np.clip(0.20 + 0.52 * pleat + 0.20 * n_lo, 0.0, 1.0)
            col = np.where(
                t_p[:, :, None] < 0.5,
                p_deep[None, None, :] * (1 - 2 * t_p[:, :, None]) + p_mid[None, None, :] * (2 * t_p[:, :, None]),
                p_mid[None, None, :] * (2 - 2 * t_p[:, :, None]) + p_hi[None, None, :] * (2 * t_p[:, :, None] - 1),
            )
            ao = np.clip(0.68 + 0.32 * pleat, 0.50, 1.0)
            rgh = np.clip(0.14 + 0.14 * (1 - pleat), 0.11, 0.32)
            met = np.full((h, w), 0.18, dtype=np.float32)
            hgt = 0.44 + 0.24 * pleat

            # Slim crisp electric-cyan wavy hem edge right along j=2 rim (V in [0.37, 0.58])!
            hem_m = (V >= 0.37) & (V <= 0.58)
            col = np.where(hem_m[:, :, None], cyan[None, None, :], col)
            emi = np.where(hem_m[:, :, None], cyan[None, None, :] * 0.26, emi)
            rgh = np.where(hem_m, 0.18, rgh)
            hgt = np.where(hem_m, 0.64, hgt)

        elif role == "purple_boot":
            # DEEP GLOSSY ROYAL-PURPLE PATENT-LEATHER ANKLE BOOTS WITH SUBTLE ANKLE CREASES!
            p_deep = np.array([0.08, 0.01, 0.22], dtype=np.float32)
            p_mid  = np.array([0.22, 0.04, 0.52], dtype=np.float32)
            p_hi   = np.array([0.42, 0.13, 0.76], dtype=np.float32)

            wrinkle = 0.5 + 0.5 * np.sin((V * 9.0 + n_lo * 1.4) * math.pi * 2.0)
            t_b = np.clip(0.24 + 0.38 * wrinkle + 0.24 * n_lo + 0.08 * n_mid, 0.0, 1.0)
            col = np.where(
                t_b[:, :, None] < 0.5,
                p_deep[None, None, :] * (1 - 2 * t_b[:, :, None]) + p_mid[None, None, :] * (2 * t_b[:, :, None]),
                p_mid[None, None, :] * (2 - 2 * t_b[:, :, None]) + p_hi[None, None, :] * (2 * t_b[:, :, None] - 1),
            )
            rgh = np.clip(0.14 + 0.12 * (1 - wrinkle), 0.11, 0.30)
            met = np.full((h, w), 0.18, dtype=np.float32)
            hgt = 0.48 + 0.14 * wrinkle

        elif role == "white_wedge":
            # CRISP SCULPTED WHITE WEDGE-HEEL BOOT SOLES!
            w_lo = np.array([0.82, 0.83, 0.88], dtype=np.float32)
            w_hi = np.array([0.97, 0.98, 1.00], dtype=np.float32)
            col = w_lo[None, None, :] * (1 - n_lo[:, :, None]) + w_hi[None, None, :] * n_lo[:, :, None]
            rgh = np.clip(0.32 + 0.10 * n_mid, 0.24, 0.46)
            hgt = 0.50 + 0.04 * n_hi

        elif role == "dark_tights":
            # SHEER DARK-CHARCOAL / ESPRESSO-BLACK NYLON TIGHTS WITH SILKY THIGH SHEEN!
            dk  = np.array([0.06, 0.05, 0.06], dtype=np.float32)
            mid = np.array([0.15, 0.13, 0.14], dtype=np.float32)
            shn = np.array([0.28, 0.24, 0.23], dtype=np.float32)
            sheen = np.exp(-((np.minimum(U, 1.0 - U) / 0.22) ** 2))
            t_t = np.clip(0.22 + 0.46 * sheen + 0.22 * n_lo, 0.0, 1.0)
            col = np.where(
                t_t[:, :, None] < 0.5,
                dk[None, None, :] * (1 - 2 * t_t[:, :, None]) + mid[None, None, :] * (2 * t_t[:, :, None]),
                mid[None, None, :] * (2 - 2 * t_t[:, :, None]) + shn[None, None, :] * (2 * t_t[:, :, None] - 1),
            )
            rgh = np.clip(0.42 - 0.10 * sheen + 0.08 * n_hi, 0.28, 0.56)
            hgt = 0.50 + 0.03 * n_hi

        elif role == "yellow_hair":
            # RADIANT LEMON-YELLOW TO LUMINOUS CREAM-WHITE ANIME HAIR & FIN-EARS!
            y_root = np.array([0.94, 0.72, 0.03], dtype=np.float32)
            y_mid  = np.array([1.00, 0.92, 0.18], dtype=np.float32)
            w_tip  = np.array([1.00, 1.00, 0.86], dtype=np.float32)
            strand = 0.5 + 0.5 * np.sin((U * 14.0 + n_lo * 1.2) * math.pi * 2.0)
            t_h = np.clip(0.16 + 0.60 * V + 0.18 * strand, 0.0, 1.0)
            col = np.where(
                t_h[:, :, None] < 0.58,
                y_root[None, None, :] * (1 - t_h[:, :, None] / 0.58) + y_mid[None, None, :] * (t_h[:, :, None] / 0.58),
                y_mid[None, None, :] * (1 - (t_h[:, :, None] - 0.58) / 0.42) + w_tip[None, None, :] * ((t_h[:, :, None] - 0.58) / 0.42),
            )
            emi = np.clip(col * (0.10 + 0.20 * (V ** 1.6))[:, :, None], 0.0, 1.0)
            rgh = np.clip(0.28 + 0.10 * (1 - strand), 0.22, 0.42)
            hgt = 0.48 + 0.14 * strand

        elif role == "lightning_bolt":
            # RADIANT GLOWING ELECTRIC GOLDEN-YELLOW TO WHITE-HOT FACETED LIGHTNING PIGTAILS!
            y_edge = np.array([1.00, 0.78, 0.02], dtype=np.float32)
            y_core = np.array([1.00, 0.96, 0.30], dtype=np.float32)
            w_hot  = np.array([1.00, 1.00, 0.92], dtype=np.float32)
            ridge = 0.5 + 0.5 * np.cos(U * math.pi * 8.0)
            t_b = np.clip(0.18 + 0.62 * (ridge ** 1.4) + 0.18 * V, 0.0, 1.0)
            col = np.where(
                t_b[:, :, None] < 0.55,
                y_edge[None, None, :] * (1 - t_b[:, :, None] / 0.55) + y_core[None, None, :] * (t_b[:, :, None] / 0.55),
                y_core[None, None, :] * (1 - (t_b[:, :, None] - 0.55) / 0.45) + w_hot[None, None, :] * ((t_b[:, :, None] - 0.55) / 0.45),
            )
            emi = np.clip(col * (0.38 + 0.46 * (ridge ** 1.4))[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.18, dtype=np.float32)
            hgt = 0.50 + 0.08 * ridge

        elif role == "yellow_skin":
            # Smooth bright electric lemon-yellow anime imp skin (arms & neck)
            y_dk = np.array([0.84, 0.65, 0.06], dtype=np.float32)
            y_hi = np.array([0.98, 0.89, 0.15], dtype=np.float32)
            t_s = np.clip(0.45 + 0.42 * n_lo + 0.10 * n_mid, 0.0, 1.0)
            col = y_dk[None, None, :] * (1 - t_s[:, :, None]) + y_hi[None, None, :] * t_s[:, :, None]
            rgh = np.clip(0.36 + 0.08 * n_mid, 0.28, 0.48)
            hgt = 0.50 + 0.03 * n_hi

        elif role == "spring_tail":
            # Glossy electric-yellow coiled telephone-cord spring cable fading to cream-white near tip!
            y_dk  = np.array([0.86, 0.64, 0.04], dtype=np.float32)
            y_hi  = np.array([1.00, 0.92, 0.18], dtype=np.float32)
            w_end = np.array([1.00, 0.99, 0.86], dtype=np.float32)
            t_tail = np.clip((V - 0.72) / 0.28, 0.0, 1.0)
            base_c = y_dk[None, None, :] * (1 - (0.5 + 0.4 * n_lo[:, :, None])) + y_hi[None, None, :] * (0.5 + 0.4 * n_lo[:, :, None])
            col = base_c * (1 - t_tail[:, :, None]) + w_end[None, None, :] * t_tail[:, :, None]
            emi = np.clip(col * (0.14 + 0.42 * t_tail)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.22, dtype=np.float32)
            hgt = 0.50 + 0.04 * n_mid

        elif role == "white_spark":
            # Glowing white-gold 2-pronged forked electric spark tail tip!
            col = np.broadcast_to(np.array([1.00, 0.99, 0.88], dtype=np.float32), (h, w, 3)).copy()
            emi = np.broadcast_to(np.array([0.85, 0.82, 0.62], dtype=np.float32), (h, w, 3)).copy()
            rgh = np.full((h, w), 0.18, dtype=np.float32)

        elif role == "white_glove":
            # Crisp glossy-matte white idol gloves & wide flared cuffs with clean seam shading!
            g_dk = np.array([0.78, 0.80, 0.86], dtype=np.float32)
            g_hi = np.array([0.96, 0.97, 1.00], dtype=np.float32)
            t_g = np.clip(0.45 + 0.40 * n_lo + 0.12 * V, 0.0, 1.0)
            col = g_dk[None, None, :] * (1 - t_g[:, :, None]) + g_hi[None, None, :] * t_g[:, :, None]
            rgh = np.clip(0.36 + 0.10 * n_mid, 0.26, 0.50)
            hgt = 0.50 + 0.04 * n_mid

        elif role == "cyan_stud":
            # Glossy glowing electric-cyan round wrist cuff button studs!
            col = np.broadcast_to(np.array([0.08, 0.88, 1.00], dtype=np.float32), (h, w, 3)).copy()
            emi = np.broadcast_to(np.array([0.06, 0.48, 0.62], dtype=np.float32), (h, w, 3)).copy()
            rgh = np.full((h, w), 0.14, dtype=np.float32)
            met = np.full((h, w), 0.28, dtype=np.float32)

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rgh, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(met, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(hgt, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(emi, 0.0, 1.0)
        mask[y0:y1, x0:x1]   = True

    albedo = dilate_atlas(albedo, mask, UV_DILATION_PX)
    orm    = dilate_atlas(orm, mask, UV_DILATION_PX)
    emiss  = dilate_atlas(emiss, mask, UV_DILATION_PX)
    h_dil  = dilate_atlas(height[:, :, None], mask, UV_DILATION_PX)[:, :, 0]
    normal = height_to_normal(h_dil, strength=2.2)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    p_alb = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    p_orm = TEX_DIR / f"{ASSET_NAME}_orm.png"
    p_nrm = TEX_DIR / f"{ASSET_NAME}_normal.png"
    p_emi = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_u8(arr: np.ndarray, path: Path):
        Image.fromarray(np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(path, format="PNG")

    save_u8(albedo, p_alb)
    save_u8(orm, p_orm)
    save_u8(normal, p_nrm)
    save_u8(emiss, p_emi)
    return p_alb, p_orm, p_nrm, p_emi


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material Assembly
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE" if hasattr(mat, "blend_method") else "OPAQUE"

    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    out_node.location = (520, 180)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 180)
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 420)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 90)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    sep_orm.location = (-120, 90)
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    grp_node.location = (180, -240)
    nt.links.new(sep_orm.outputs["Red"], grp_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -260)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -260)
    nrm_node.inputs["Strength"].default_value = 0.78
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -560)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.45

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("KikiVoltage_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.45, 0.45, 0.45, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.55, -2.15, 2.00), t, 145.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.90, 1.45), t, 115.0, 1.8, (0.96, 0.99, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.10, 1.85), t, 125.0, 1.6, (1.0, 0.98, 0.94))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  96.0, 1.5, (0.95, 0.98, 1.0))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.19, 0.19, 0.21), roughness=0.80):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="kiki_voltage_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=50.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 matching kiki_voltage.jpg (slight front-right dynamic angle showcasing wink, peace sign & giant pigtails!)
    im_3q = render_view("matched_3q", (-0.28, -1.86, 0.58), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y) straight-on shelf hero view!
    im_front = render_view("front", (0.0, -1.92, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Back/Side 3/4 showcasing coiled yellow spring tail, purple biker jacket back, & swept-back fin-ears!
    im_back_3q = render_view("side_back", (1.12, 1.52, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 5,154t | RIGHT: New Kiki Voltage)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "kiki_voltage":
            orig_obj = o
            orig_obj.name = "orig_kiki_voltage"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.58
    HERO_SCALE = SHELF_MAX_M  # Exact 0.711m Palace Charms shelf scale!
    X_SEP = 0.44
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.85, 0.06), color_rgb=(0.20, 0.18, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.2, 0.85, 0.06), color_rgb=(0.14, 0.12, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.2, 0.05, 1.50), color_rgb=(0.17, 0.15, 0.21), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 16, 56), outline=(255, 224, 38))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 252, 248), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (kiki_voltage.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 14, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 18, 76))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(255, 226, 36), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Kiki Voltage (kiki_voltage, Gallery #673, Palace Charms) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 252, 248), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(228, 218, 248), font=f_sub,
    )

    row_meta = [
        ("COLOR", (82, 28, 146), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 252, 248, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 20, 58))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 250, 246), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(240, 210, 42), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} low-poly electric pop-idol fashion doll mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_kiki_voltage_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x 1024x1024 PBR textures ({UV_DILATION_PX}px UV gutter dilation)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)

    print(f"[3/6] Assigning single OPAQUE PBR material ({MAT_NAME}) & exporting GLB...")
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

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
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    print(f"      Exported: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    red_raw = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 673,
        "home": "charms",
        "collection": "Fashion Dolls",
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": UV_DILATION_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": SHELF_MAX_M,
        "origin_world": [0.0, 0.0, 0.0],
        "glb_bytes": glb_path.stat().st_size,
        "reduction_vs_original_raw_tris": {
            "original_raw_tris": ORIG_RAW_TRIS,
            "new_tris": tri_count,
            "reduction_pct": red_raw,
            "original_dims_blender": ORIG_DIMS_BLENDER,
        },
        "validators": {
            "check_sculpt_exit": cs_res.returncode,
            "check_vendor_mesh_exit": vm_res.returncode,
            "check_vendor_mesh_stdout": vm_res.stdout.strip(),
            "neon_preflight_passed": passed,
            "neon_preflight_total": total,
            "neon_preflight_all_passed": pf_data["all_passed"],
        },
        "shells": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"      Saved proof sheet: {proof_path} ({proof_path.stat().st_size:,} bytes)")
    print("DONE!")


if __name__ == "__main__":
    main()
