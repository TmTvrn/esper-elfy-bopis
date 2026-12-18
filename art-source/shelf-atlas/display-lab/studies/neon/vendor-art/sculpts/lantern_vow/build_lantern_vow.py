#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Lantern Vow (lantern_vow, Gallery #485, Splashworks / bath)

Nautical harbor-lookout lighthouse golem from `scenery/station.glb` (`max_m = 0.809`):
  - Cracked sea-salt-white limestone/plaster golem standing on THREE thick stubby tripod
    legs (front-right, front-left, center-back), each encircled by a chunky glossy-black
    forged-iron ankle shackle cuff grounded flat on `Z = 0.000`
  - Glossy wet-look mustard-yellow oilskin fisherman's slicker raincoat with crinkled
    waterproof sheen, high flared upturned storm collar, inverted-V front opening showing
    the stone belly, and 3 curved ivory-bone toggle buttons tied with dark twine loops
  - Radiant emerald-green Fresnel lighthouse glass dome head with concentric glowing
    bullseye Fresnel rings, encased in a riveted weathered-iron lantern cage (top cap,
    two riveted hoops, 6 curved vertical iron bars)
  - Heavy braided dark-brown tarred nautical rope coiled in 3 thick loops over the left shoulder
  - Right stone fist gripping a tall weathered walnut wooden boat-hook / gaff pole planted
    on `Z = 0.000` and topped with a forged rusted-iron pike & curved harbor hook (`Z = 1.000`)
  - Left arm raised in a classic mariner's horizon-scouting salute above the glowing lantern brow

Technical Contract:
  - Target budget: ~1,600–2,300 tris (massive ~60% reduction from 5,358 raw station.glb tris!)
  - 1 OPAQUE PBR material (M_LanternVow), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "lantern_vow"
  - Extras: {"model": "lantern_vow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_vow"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lantern_vow.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "lantern_vow"
ASSET_NAME = "lantern_vow"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_LanternVow"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5358
ORIG_DIMS_BLENDER = [0.83749, 0.51149, 1.0]
SHELF_MAX_M = 0.809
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
                             profile_pts: list[tuple[float, float]],
                             rect: AtlasRect, smooth: bool = True,
                             up_axis=(0.0, 0.0, 1.0), smooth_bands: list[bool] | None = None):
        M = len(ring_centers)
        K = len(profile_pts)
        C = [Vector(p) for p in ring_centers]
        centroid = sum(C, Vector((0.0, 0.0, 0.0))) / M
        up_vec = Vector(up_axis).normalized()

        verts: list[Vector] = []
        grid: list[list[int]] = []
        for i in range(M):
            p = C[i]
            rad_dir = p - centroid
            rad_dir = rad_dir - up_vec * rad_dir.dot(up_vec)
            rad_dir.normalize()
            row = []
            for dr, dz in profile_pts:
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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  major_segs: int, minor_segs: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts: list[Vector] = []
        grid: list[list[int]] = []
        for i in range(major_segs):
            th = 2.0 * math.pi * i / major_segs
            rad_dir = Vector((math.cos(th), math.sin(th), 0.0))
            ring_c = rad_dir * major_r
            row = []
            for j in range(minor_segs):
                phi = 2.0 * math.pi * j / minor_segs
                p_loc = ring_c + rad_dir * (minor_r * math.cos(phi)) + Vector((0.0, 0.0, minor_r * math.sin(phi)))
                q = Vector((p_loc.x * sx, p_loc.y * sy, p_loc.z * sz))
                row.append(len(verts))
                verts.append(c + (R @ q))
            grid.append(row)

        tris, uvs = [], []
        for i in range(major_segs):
            i1 = (i + 1) % major_segs
            u0, u1 = i / major_segs, (i + 1) / major_segs
            for j in range(minor_segs):
                j1 = (j + 1) % minor_segs
                v0, v1 = j / minor_segs, (j + 1) / minor_segs
                a, b, c2, d = grid[i][j], grid[i1][j], grid[i1][j1], grid[i][j1]
                tris.append((a, b, c2)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c2, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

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
# Lantern Vow UV Atlas Layout (>=14px Inter-Island Gutters)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top-left (u: 0.00..0.42, v: 0.58..1.00): Glowing emerald Fresnel lantern glass dome (high res!)
    add_rect("lantern_dome", "fresnel_glass", 0.00, 0.58, 0.42, 1.00)

    # Top-right (u: 0.42..1.00, v: 0.58..1.00): Oilskin slicker coat body, upturned storm collar, sleeves
    add_rect("coat_body", "yellow_oilskin", 0.42, 0.58, 0.74, 1.00)
    add_rect("coat_collar", "yellow_oilskin", 0.74, 0.74, 1.00, 1.00)
    for i, r in enumerate(build_grid_rects("sleeve", "yellow_oilskin", 3, 3, 1, 0.74, 0.58, 1.00, 0.74, pad=pad)):
        atlas[f"sleeve_{i}"] = r

    # Middle-left (u: 0.00..0.52, v: 0.28..0.58): Lantern iron cage (cap, 2 hoops, 6 vertical ribs) & boat-hook iron head
    for i, r in enumerate(build_grid_rects("cage", "rusted_iron", 12, 4, 3, 0.00, 0.28, 0.52, 0.58, pad=pad)):
        atlas[f"cage_{i}"] = r

    # Middle-right (u: 0.52..1.00, v: 0.28..0.58): 3 coiled nautical shoulder ropes, wooden pole, 3 bone toggles, 3 black cuffs
    for i, r in enumerate(build_grid_rects("rope", "tarred_rope", 3, 3, 1, 0.52, 0.43, 0.84, 0.58, pad=pad)):
        atlas[f"rope_{i}"] = r
    add_rect("staff_pole", "walnut_wood", 0.84, 0.43, 1.00, 0.58)
    for i, r in enumerate(build_grid_rects("toggle", "bone_toggle", 3, 3, 1, 0.52, 0.28, 0.76, 0.43, pad=pad)):
        atlas[f"toggle_{i}"] = r
    for i, r in enumerate(build_grid_rects("cuff", "black_iron_cuff", 3, 3, 1, 0.76, 0.28, 1.00, 0.43, pad=pad)):
        atlas[f"cuff_{i}"] = r

    # Bottom band (u: 0.00..1.00, v: 0.00..0.28): Cracked sea-salt white limestone golem body, 3 tripod legs, arms & hands (14 parts -> 7x2)
    for i, r in enumerate(build_grid_rects("stone", "white_stone", 14, 7, 2, 0.00, 0.00, 1.00, 0.28, pad=pad)):
        atlas[f"stone_{i}"] = r

    rects = list(atlas.values())
    for i in range(len(rects)):
        a = rects[i]
        assert a.u0 >= 0.004 and a.v0 >= 0.004 and a.u1 <= 0.996 and a.v1 <= 0.996, f"OOB rect {a.name}"
        for j in range(i + 1, len(rects)):
            b = rects[j]
            sep_u = max(a.u0 - b.u1, b.u0 - a.u1)
            sep_v = max(a.v0 - b.v1, b.v0 - a.v1)
            assert max(sep_u, sep_v) >= 0.0125, f"Insufficient gutter between {a.name} and {b.name}: {max(sep_u, sep_v):.4f}"
    return atlas


# ---------------------------------------------------------------------------
# Lantern Vow Sculpt Assembly
# ---------------------------------------------------------------------------
def build_lantern_vow_mesh():
    mb = MeshBuilder()
    atlas = build_atlas_layout()

    # =========================================================================
    # 1. CRACKED WHITE-LIMESTONE GOLEM BODY, 3 STUBBY TRIPOD LEGS & BLACK IRON CUFFS
    # =========================================================================
    # Core golem pillar: lower white stone belly peeking out below the parted coat up to thick stone neck!
    body_pts = [
        (0.0, 0.00, 0.140),
        (0.0, 0.00, 0.240),
        (0.0, 0.00, 0.460),
        (0.0, 0.00, 0.680),
        (0.0, 0.00, 0.800),
    ]
    body_r = [0.165, 0.215, 0.195, 0.132, 0.108]
    mb.add_tube("stone_body", "white_stone", body_pts, body_r, segs=10,
                rect=atlas["stone_0"], cap_scale=0.25, ref_up=(1.0, 0.0, 0.0))

    # THREE STUBBY STONE TRIPOD LEGS (front-right, front-left, center-back!) + GLOSSY BLACK IRON CUFFS!
    tripod_specs = [
        # (hip_xy, foot_xy)
        ((-0.145, -0.068), (-0.195, -0.100)),  # Front-right (-X, -Y)
        (( 0.145, -0.068), ( 0.195, -0.100)),  # Front-left  (+X, -Y)
        (( 0.000,  0.120), ( 0.000,  0.168)),  # Center-back ( 0, +Y)
    ]
    for l_i, ((hx, hy), (fx, fy)) in enumerate(tripod_specs):
        p_hip  = Vector((hx, hy, 0.215))
        p_mid  = Vector((0.5 * (hx + fx), 0.5 * (hy + fy), 0.105))
        p_sole = Vector((fx, fy, 0.000))
        mb.add_tube(f"tripod_leg_{l_i}", "white_stone", [p_hip, p_mid, p_sole],
                    [0.088, 0.072, 0.068], segs=8, rect=atlas[f"stone_{1 + l_i}"],
                    cap_scale=0.0, flat_caps=True, ref_up=(1.0, 0.0, 0.0))

        # Chunky glossy-black forged-iron ankle shackle cuff snugly encircling the stone leg!
        leg_dir = (p_hip - p_sole).normalized()
        cuff_c = p_sole.lerp(p_hip, 0.44)
        cuff_M = 8
        u_ax = Vector((1.0, 0.0, 0.0))
        u_ax = (u_ax - leg_dir * u_ax.dot(leg_dir)).normalized()
        v_ax = leg_dir.cross(u_ax).normalized()
        cuff_ring = [
            cuff_c + (u_ax * math.cos(2.0 * math.pi * k / cuff_M) + v_ax * math.sin(2.0 * math.pi * k / cuff_M)) * 0.076
            for k in range(cuff_M)
        ]
        cuff_prof = [(0.015, 0.028), (0.015, -0.028), (-0.015, -0.028), (-0.015, 0.028)]
        mb.add_closed_loop_tube(f"cuff_{l_i}", "black_iron_cuff", cuff_ring, cuff_prof,
                                rect=atlas[f"cuff_{l_i}"], up_axis=leg_dir,
                                smooth_bands=[True, False, True, False])

    # =========================================================================
    # 2. GLOSSY MUSTARD-YELLOW OILSKIN SLICKER RAINCOAT, FLARED COLLAR & 3 BONE TOGGLES
    # =========================================================================
    coat_R = 5
    coat_outer, coat_inner = [], []
    coat_levels = [
        (0.700, 0.145, 0.135, 0.000, 0.004),
        (0.600, 0.215, 0.195, 0.004, 0.010),
        (0.460, 0.265, 0.232, 0.014, 0.014),
        (0.320, 0.305, 0.262, 0.054, 0.018),
        (0.215, 0.328, 0.280, 0.112, 0.020),
    ]
    coat_C_wrap = 11
    for r_i, (zb, rx, ry, flift, camp) in enumerate(coat_levels):
        t = r_i / (coat_R - 1)
        ro, ri = [], []
        for c_i in range(coat_C_wrap):
            # Front lapels stay tightly closed down to toggle #3, then part into a crisp inverted V!
            half_gap_deg = 1.5 + 16.5 * (max(0.0, t - 0.52) / 0.48) ** 1.25
            ang_start = math.radians(-90.0 + half_gap_deg)
            ang_end   = math.radians( 270.0 - half_gap_deg)
            ang = ang_start + (ang_end - ang_start) * (c_i / (coat_C_wrap - 1))
            pleat = camp * math.sin(ang * 5.0 + 0.4)
            front_fac = max(0.0, -math.sin(ang)) ** 2.0
            px = (rx + pleat) * math.cos(ang)
            py = (ry + pleat) * math.sin(ang)
            pz = zb + flift * front_fac
            p_o = Vector((px, py, pz))
            n_rad = Vector((math.cos(ang), math.sin(ang), 0.12)).normalized()
            thk = 0.018
            ro.append(p_o)
            ri.append(p_o - n_rad * thk)
        coat_outer.append(ro); coat_inner.append(ri)
    mb.add_thick_sheet("coat_body", "yellow_oilskin", coat_outer, coat_inner, rect=atlas["coat_body"])

    # High Upturned Flared Oilskin Storm Collar framing the green lighthouse lantern!
    col_R, col_C = 4, 8
    col_out, col_in = [], []
    for r_i in range(col_R):
        t = r_i / (col_R - 1)
        ro, ri = [], []
        for c_i in range(col_C):
            ang = math.radians(-70.0 + 320.0 * (c_i / (col_C - 1)))
            front_dip = max(0.0, -math.sin(ang)) ** 1.5
            rad = 0.148 + 0.072 * (t ** 1.1) + 0.012 * front_dip * t
            z_v = 0.675 + 0.155 * t - 0.072 * front_dip * t
            p_o = Vector((rad * math.cos(ang), rad * 0.94 * math.sin(ang), z_v))
            n_dir = Vector((math.cos(ang), math.sin(ang), -0.35)).normalized()
            ro.append(p_o)
            ri.append(p_o - n_dir * 0.016)
        col_out.append(ro); col_in.append(ri)
    mb.add_thick_sheet("coat_collar", "yellow_oilskin", col_out, col_in, rect=atlas["coat_collar"])

    # 3 Curved Ivory-Bone / Antler Toggle Buttons embedded solidly into the front oilskin lapels!
    toggle_zs = [0.605, 0.505, 0.405]
    toggle_ys = [-0.186, -0.214, -0.236]
    for t_i, (tz, ty) in enumerate(zip(toggle_zs, toggle_ys)):
        t_pts = [
            ( 0.056, ty + 0.022, tz + 0.004),
            ( 0.018, ty - 0.006, tz - 0.005),
            (-0.025, ty - 0.012, tz - 0.004),
            (-0.062, ty - 0.002, tz + 0.008),
        ]
        mb.add_tube(f"toggle_{t_i}", "bone_toggle", t_pts, [0.014, 0.014, 0.010, 0.004],
                    segs=5, rect=atlas[f"toggle_{t_i}"], cap_scale=0.30, ref_up=(0.0, 0.0, 1.0))

    # =========================================================================
    # 3. GLOWING EMERALD-GREEN FRESNEL LIGHTHOUSE LANTERN HEAD & RIVETED IRON CAGE
    # =========================================================================
    lan_c = Vector((0.0, 0.00, 0.848))
    lan_R = 0.140

    def dome_deform(p: Vector) -> Vector:
        z = p.z * 0.72 if p.z < 0.0 else p.z * 1.02
        return Vector((p.x, p.y, z))

    mb.add_sphere("lantern_dome", "fresnel_glass", center=lan_c, radius=lan_R,
                  segs=10, rings=5, rect=atlas["lantern_dome"],
                  deform_fn=dome_deform, front_minus_y=True)

    # Top Flat Riveted Iron Cap Plate embedded cleanly atop the lantern dome
    cap_pts = [(0.0, 0.0, 0.976), (0.0, 0.0, 0.996)]
    mb.add_tube("cage_cap", "rusted_iron", cap_pts, [0.054, 0.050], segs=8,
                rect=atlas["cage_0"], flat_caps=True, ref_up=(1.0, 0.0, 0.0))

    # Equatorial & Lower Horizontal Riveted Iron Hoops hugging the lantern dome
    for h_idx, (hz, hr) in enumerate([(0.858, 0.144), (0.778, 0.118)]):
        h_M = 10
        h_ring = [(hr * math.cos(2.0 * math.pi * k / h_M), hr * math.sin(2.0 * math.pi * k / h_M), hz) for k in range(h_M)]
        h_prof = [(0.009, 0.012), (0.009, -0.012), (-0.008, -0.012), (-0.008, 0.012)]
        mb.add_closed_loop_tube(f"cage_hoop_{h_idx}", "rusted_iron", h_ring, h_prof,
                                rect=atlas[f"cage_{1 + h_idx}"], smooth_bands=[True, False, True, False])

    # 6 Vertical Curved Riveted Iron Cage Ribs framing the glowing Fresnel bullseye!
    rib_angles_deg = [-116.0, -64.0, -176.0, -4.0, 64.0, 116.0]
    for r_i, r_deg in enumerate(rib_angles_deg):
        th = math.radians(r_deg)
        ct, st = math.cos(th), math.sin(th)
        rib_pts = []
        for k in range(5):
            phi = math.radians(118.0 - 102.0 * (k / 4.0))
            rr = (lan_R + 0.007) * math.sin(phi)
            zz = lan_c.z + (lan_R + 0.005) * math.cos(phi) * (0.76 if math.cos(phi) < 0 else 1.03)
            rib_pts.append((rr * ct, rr * st, zz))
        mb.add_tube(f"cage_rib_{r_i}", "rusted_iron", rib_pts, [0.0095] * 5, segs=4,
                    rect=atlas[f"cage_{3 + r_i}"], smooth=False, cap_scale=0.15,
                    ref_up=(ct, st, 0.0))

    # =========================================================================
    # 4. HEAVY COILED DARK-BROWN NAUTICAL HEMP ROPE PROMINENTLY OVER FRONT-LEFT CHEST (+X, -Y)
    # =========================================================================
    # 3 thick overlapping diagonal tarred-rope coils slung prominently over the front-left shoulder!
    for r_i in range(3):
        # Draped right across the front-left yellow slicker chest (`Y = -0.08..-0.22`) just like lantern_vow.jpg!
        rc = Vector((0.185 + (r_i - 1) * 0.026, -0.105 - (r_i - 1) * 0.014, 0.560 - r_i * 0.012))
        mb.add_torus(f"rope_{r_i}", "tarred_rope", center=rc,
                     major_r=0.148, minor_r=0.024, major_segs=10, minor_segs=4,
                     rect=atlas[f"rope_{r_i}"],
                     rot_euler=(math.radians(78.0), math.radians(-22.0 + r_i * 3.0), math.radians(32.0)),
                     scale_xyz=(0.68, 1.18, 1.0))

    # =========================================================================
    # 5. RIGHT ARM (-X), STONE FIST & TALL WOODEN BOAT-HOOK / GAFF POLE (Z = 0.0 -> 1.0!)
    # =========================================================================
    r_shld  = Vector((-0.175, -0.010, 0.640))
    r_cuff  = Vector((-0.270, -0.042, 0.560))
    r_fist  = Vector((-0.340, -0.075, 0.535))

    mb.add_tube("r_sleeve", "yellow_oilskin", [r_shld, r_shld.lerp(r_cuff, 0.5), r_cuff],
                [0.088, 0.092, 0.095], segs=7, rect=atlas["sleeve_0"], cap_scale=0.15, flat_caps=True)
    mb.add_tube("r_arm", "white_stone", [r_shld.lerp(r_cuff, 0.4), r_cuff, r_fist],
                [0.062, 0.056, 0.052], segs=6, rect=atlas["stone_4"], cap_scale=0.25)
    mb.add_sphere("r_fist", "white_stone", center=r_fist, radius=0.062,
                  segs=7, rings=3, rect=atlas["stone_5"], scale_xyz=(1.05, 1.0, 1.15))

    # 3 chunky sculpted stone fingers wrapping cleanly around the front of the wooden staff!
    # Clean smooth ellipsoidal knuckles -> ZERO bend self-crossings, ZERO opposing normals!
    for f_i in range(3):
        fz = r_fist.z + (1 - f_i) * 0.030
        mb.add_sphere(f"r_finger_{f_i}", "white_stone",
                      center=(r_fist.x - 0.015, r_fist.y - 0.036, fz), radius=1.0,
                      segs=6, rings=3, rect=atlas[f"stone_{6 + f_i}"],
                      scale_xyz=(0.046, 0.022, 0.017))

    # Tall Vertical Weathered Walnut Boat-Hook Pole (planted solidly at Z = 0.000!)
    staff_x, staff_y = -0.348, -0.085
    mb.add_tube("staff_pole", "walnut_wood",
                [(staff_x, staff_y, 0.000), (staff_x, staff_y, 0.450), (staff_x, staff_y, 0.855)],
                [0.021, 0.022, 0.022], segs=7, rect=atlas["staff_pole"],
                cap_scale=0.0, flat_caps=True, ref_up=(1.0, 0.0, 0.0))

    # Forged Rusted-Iron Boat-Hook Socket, Vertical Pike (Z = 1.000!) & Curved Harbor Hook Prong!
    mb.add_tube("hook_collar", "rusted_iron",
                [(staff_x, staff_y, 0.805), (staff_x, staff_y, 0.875)],
                [0.026, 0.025], segs=6, rect=atlas["cage_9"], flat_caps=True, ref_up=(1.0, 0.0, 0.0))
    mb.add_tube("hook_pike", "rusted_iron",
                [(staff_x, staff_y, 0.865), (staff_x, staff_y, 0.935), (staff_x, staff_y, 1.000)],
                [0.018, 0.011, 0.002], segs=4, rect=atlas["cage_10"], smooth=False, cap_scale=0.1, ref_up=(1.0, 0.0, 0.0))
    hook_pts = [
        (staff_x,          staff_y, 0.870),
        (staff_x - 0.042,  staff_y, 0.892),
        (staff_x - 0.082,  staff_y, 0.875),
        (staff_x - 0.098,  staff_y, 0.832),
        (staff_x - 0.088,  staff_y, 0.785),
    ]
    mb.add_tube("hook_prong", "rusted_iron", hook_pts,
                [0.016, 0.016, 0.013, 0.009, 0.0025], segs=4, rect=atlas["cage_11"],
                smooth=False, cap_scale=0.1, ref_up=(0.0, 1.0, 0.0))

    # =========================================================================
    # 6. LEFT ARM (+X) IN CLASSIC MARINER'S HORIZON-SCOUTING SALUTE!
    # =========================================================================
    l_shld  = Vector(( 0.175,  0.005, 0.640))
    l_elbow = Vector(( 0.345, -0.015, 0.715))
    l_cuff  = Vector(( 0.315, -0.028, 0.785))
    l_wrist = Vector(( 0.210, -0.055, 0.935))

    # Wide yellow oilskin left sleeve & elbow cuff
    mb.add_tube("l_sleeve", "yellow_oilskin", [l_shld, l_shld.lerp(l_elbow, 0.55), l_elbow],
                [0.086, 0.092, 0.090], segs=7, rect=atlas["sleeve_1"], cap_scale=0.20)
    mb.add_sphere("l_elbow_cuff", "yellow_oilskin", center=l_elbow, radius=0.090,
                  segs=7, rings=3, rect=atlas["sleeve_2"], scale_xyz=(1.0, 0.95, 1.05))

    # Cracked white-stone raised forearm angling up-and-in to the lantern brow!
    mb.add_tube("l_farm", "white_stone", [l_elbow, l_cuff, l_wrist],
                [0.062, 0.054, 0.048], segs=6, rect=atlas["stone_9"], cap_scale=0.25)

    # Flat Mariner's Salute Stone Hand resting gently over the top brow of the glowing lantern!
    def salute_palm_deform(p: Vector) -> Vector:
        # Broad flattened mariner's shading hand
        return Vector((p.x, p.y, p.z * 0.55))

    salute_c = Vector((0.125, -0.068, 0.968))
    mb.add_sphere("l_palm", "white_stone", center=salute_c, radius=1.0,
                  segs=7, rings=3, rect=atlas["stone_10"],
                  scale_xyz=(0.082, 0.058, 0.052),
                  rot_euler=(math.radians(8.0), math.radians(-14.0), math.radians(10.0)),
                  deform_fn=salute_palm_deform)

    # 3 chunky sculpted stone salute fingers extending gracefully across the top of the lantern dome!
    for f_i in range(3):
        fy = -0.032 - f_i * 0.032
        f_pts = [
            (0.145, fy, 0.968),
            (0.088, fy - 0.008, 0.985),
            (0.038, fy - 0.012, 0.980),
        ]
        mb.add_tube(f"l_salute_f{f_i}", "white_stone", f_pts, [0.018, 0.016, 0.013],
                    segs=4, rect=atlas[f"stone_{11 + f_i}"], cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # =========================================================================
    # 7. NORMALIZE TO EXACT ENGINE CONTRACT: Z_min == 0.0, max_extent == 1.0, X/Y CENTERED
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


def voronoi_cracks_2d(u: np.ndarray, v: np.ndarray, cells_u: int, cells_v: int, seed: int = 11) -> np.ndarray:
    rng = np.random.default_rng(seed)
    pts_x = (np.arange(cells_u)[None, :] + 0.18 + 0.64 * rng.random((cells_v, cells_u))).astype(np.float32)
    pts_y = (np.arange(cells_v)[:, None] + 0.18 + 0.64 * rng.random((cells_v, cells_u))).astype(np.float32)

    px = u * cells_u
    py = v * cells_v
    ix = np.floor(px).astype(np.int32)
    iy = np.floor(py).astype(np.int32)

    d1 = np.full_like(px, 1e6)
    d2 = np.full_like(px, 1e6)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nx = (ix + dx) % cells_u
            ny = (iy + dy) % cells_v
            ox = pts_x[ny, nx] + (ix + dx - nx)
            oy = pts_y[ny, nx] + (iy + dy - ny)
            dist = np.hypot(px - ox, py - oy)
            closer = dist < d1
            d2 = np.where(closer, d1, np.minimum(d2, dist))
            d1 = np.where(closer, dist, d1)

    edge = d2 - d1
    return np.clip(1.0 - edge / 0.085, 0.0, 1.0) ** 1.8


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


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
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
    albedo = np.full((S, S, 3), [0.58, 0.42, 0.08], dtype=np.float32)
    orm    = np.full((S, S, 3), [1.0, 0.48, 0.0], dtype=np.float32)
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
        seed = 400 + idx_r * 17
        n_lo  = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_mid = value_noise_2d(U, V, 14.0, 14.0, seed=seed + 5)
        n_hi  = value_noise_2d(U, V, 32.0, 32.0, seed=seed + 9)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.50, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "fresnel_glass":
            # RADIANT EMERALD-GREEN LIGHTHOUSE FRESNEL BULLSEYE LENS!
            # Front (-Y) is U = 0.50, V = 0.52!
            du = (U - 0.50) * 2.8
            dv = (V - 0.52) * 2.2
            rad = np.hypot(du, dv)

            # Iconic concentric circular Fresnel glass prism ridges!
            fresnel_rings = 0.5 + 0.5 * np.cos(rad * math.pi * 14.0)
            # Intense blinding mint-white lighthouse beam bullseye at front center!
            bullseye = np.clip(1.0 - rad / 0.65, 0.0, 1.0) ** 1.35
            hot_core = np.clip(1.0 - rad / 0.28, 0.0, 1.0) ** 1.2

            g_deep = np.array([0.04, 0.28, 0.18], dtype=np.float32)
            g_em   = np.array([0.14, 0.72, 0.44], dtype=np.float32)
            g_mint = np.array([0.78, 1.00, 0.84], dtype=np.float32)

            t_g = np.clip(0.22 + 0.24 * fresnel_rings + 0.54 * bullseye + 0.12 * n_lo, 0.0, 1.0)
            col = np.where(
                t_g[:, :, None] < 0.55,
                g_deep[None, None, :] * (1 - t_g[:, :, None] / 0.55) + g_em[None, None, :] * (t_g[:, :, None] / 0.55),
                g_em[None, None, :] * (1 - (t_g[:, :, None] - 0.55) / 0.45) + g_mint[None, None, :] * ((t_g[:, :, None] - 0.55) / 0.45),
            )
            # Strong glowing emerald-mint Fresnel beam emission!
            emi_fac = 0.24 + 0.52 * bullseye + 0.24 * hot_core + 0.12 * fresnel_rings * bullseye
            emi = np.clip(col * emi_fac[:, :, None], 0.0, 1.0)
            ao[:]  = 1.0
            rgh = np.clip(0.14 + 0.10 * (1 - fresnel_rings), 0.10, 0.28)
            hgt = 0.50 + 0.24 * fresnel_rings

        elif role == "yellow_oilskin":
            # GLOSSY WET-LOOK MUSTARD-OCHRE OILSKIN FISHERMAN'S SLICKER RAINCOAT (exact lantern_vow.jpg luma!)
            deep = np.array([0.24, 0.14, 0.01], dtype=np.float32)
            mid  = np.array([0.48, 0.31, 0.02], dtype=np.float32)
            hi   = np.array([0.68, 0.48, 0.06], dtype=np.float32)

            crinkle = 0.5 + 0.5 * np.sin((U * 7.0 + V * 4.5 + n_lo * 2.2) * math.pi * 2.0)
            t_y = np.clip(0.24 + 0.42 * crinkle + 0.28 * n_lo + 0.08 * n_mid, 0.0, 1.0)
            col = np.where(
                t_y[:, :, None] < 0.5,
                deep[None, None, :] * (1 - 2 * t_y[:, :, None]) + mid[None, None, :] * (2 * t_y[:, :, None]),
                mid[None, None, :] * (2 - 2 * t_y[:, :, None]) + hi[None, None, :] * (2 * t_y[:, :, None] - 1),
            )
            ao  = np.clip(0.74 + 0.26 * crinkle, 0.54, 1.0)
            rgh = np.clip(0.20 + 0.14 * n_mid + 0.08 * (1 - crinkle), 0.16, 0.42)
            hgt = 0.46 + 0.24 * crinkle + 0.06 * n_mid

        elif role == "white_stone":
            # Weathered sea-salt limestone / plaster golem skin matching lantern_vow.jpg luma!
            crack = voronoi_cracks_2d(U, V, 7, 6, seed=seed + 11)
            dk  = np.array([0.26, 0.25, 0.24], dtype=np.float32)
            mid = np.array([0.52, 0.51, 0.49], dtype=np.float32)
            hi  = np.array([0.70, 0.69, 0.66], dtype=np.float32)
            t_s = np.clip(0.26 + 0.44 * n_lo + 0.22 * n_mid + 0.10 * n_hi, 0.0, 1.0)
            col = mid[None, None, :] * (1 - t_s[:, :, None]) + hi[None, None, :] * t_s[:, :, None]
            col = col * (1.0 - 0.58 * crack[:, :, None]) + dk[None, None, :] * (0.58 * crack[:, :, None])
            ao  = np.clip(0.84 + 0.16 * n_lo - 0.36 * crack, 0.40, 1.0)
            rgh = np.clip(0.76 + 0.16 * crack + 0.08 * n_hi, 0.68, 0.94)
            hgt = 0.56 - 0.28 * crack + 0.08 * n_mid + 0.05 * n_hi

        elif role == "black_iron_cuff":
            # Glossy dark forged-iron ankle shackle cuffs!
            dk  = np.array([0.06, 0.06, 0.07], dtype=np.float32)
            md  = np.array([0.16, 0.17, 0.18], dtype=np.float32)
            col = dk[None, None, :] * (1 - n_lo[:, :, None]) + md[None, None, :] * n_lo[:, :, None]
            met = np.full((h, w), 0.84, dtype=np.float32)
            rgh = np.clip(0.28 + 0.16 * n_mid, 0.20, 0.48)
            ao  = np.full((h, w), 0.92, dtype=np.float32)
            hgt = 0.50 + 0.06 * n_hi

        elif role == "rusted_iron":
            # Weathered dark-bronze / rusted forged iron lantern cage & boat-hook head with rivets!
            dk   = np.array([0.12, 0.09, 0.07], dtype=np.float32)
            iron = np.array([0.28, 0.24, 0.21], dtype=np.float32)
            rust = np.array([0.40, 0.20, 0.09], dtype=np.float32)
            rust_m = np.clip((n_lo * 0.6 + n_mid * 0.5 - 0.48) * 2.4, 0.0, 0.72)
            riv_u = np.abs(((U * 6.0) % 1.0) - 0.5) * 2.0
            riv_v = np.abs(V - 0.50) * 5.0
            rivet = np.clip(1.0 - np.hypot(riv_u * 2.0, riv_v), 0.0, 1.0)
            col = dk[None, None, :] * (1 - n_lo[:, :, None]) + iron[None, None, :] * n_lo[:, :, None]
            col = col * (1 - rust_m[:, :, None]) + rust[None, None, :] * rust_m[:, :, None]
            col = col * (1 + 0.22 * rivet[:, :, None])
            met = np.clip(0.80 - 0.50 * rust_m, 0.22, 0.86)
            rgh = np.clip(0.42 + 0.34 * rust_m + 0.08 * n_hi, 0.30, 0.86)
            hgt = 0.50 + 0.16 * rivet + 0.08 * n_mid

        elif role == "tarred_rope":
            # Heavy dark-brown tarred nautical braided hemp shoulder rope!
            twist = 0.5 + 0.5 * np.sin((U * 14.0 + V * 3.0) * math.pi * 2.0)
            dk = np.array([0.10, 0.06, 0.03], dtype=np.float32)
            md = np.array([0.26, 0.17, 0.09], dtype=np.float32)
            hi = np.array([0.38, 0.26, 0.15], dtype=np.float32)
            t_r = np.clip(0.20 + 0.58 * twist + 0.20 * n_lo, 0.0, 1.0)
            col = np.where(
                t_r[:, :, None] < 0.5,
                dk[None, None, :] * (1 - 2 * t_r[:, :, None]) + md[None, None, :] * (2 * t_r[:, :, None]),
                md[None, None, :] * (2 - 2 * t_r[:, :, None]) + hi[None, None, :] * (2 * t_r[:, :, None] - 1),
            )
            ao  = np.clip(0.48 + 0.52 * twist, 0.38, 1.0)
            rgh = np.full((h, w), 0.90, dtype=np.float32)
            hgt = 0.38 + 0.34 * twist + 0.05 * n_hi

        elif role == "walnut_wood":
            # Weathered dark walnut nautical boat-hook wood shaft
            grain = 0.5 + 0.5 * np.sin((U * 18.0 + n_lo * 2.5) * math.pi * 2.0)
            dk = np.array([0.14, 0.07, 0.03], dtype=np.float32)
            hi = np.array([0.32, 0.18, 0.08], dtype=np.float32)
            t_w = np.clip(0.25 + 0.45 * grain + 0.25 * n_lo, 0.0, 1.0)
            col = dk[None, None, :] * (1 - t_w[:, :, None]) + hi[None, None, :] * t_w[:, :, None]
            rgh = np.clip(0.66 + 0.16 * n_mid, 0.54, 0.84)
            hgt = 0.50 + 0.14 * grain

        elif role == "bone_toggle":
            # Curved ivory-bone coat toggles with dark twine cord loop around base!
            cord = np.exp(-((V - 0.22) / 0.08) ** 2)
            iv_dk = np.array([0.52, 0.44, 0.30], dtype=np.float32)
            iv_hi = np.array([0.84, 0.78, 0.62], dtype=np.float32)
            cd_c  = np.array([0.16, 0.11, 0.07], dtype=np.float32)
            col = iv_dk[None, None, :] * (1 - n_lo[:, :, None]) + iv_hi[None, None, :] * n_lo[:, :, None]
            col = col * (1 - 0.82 * cord[:, :, None]) + cd_c[None, None, :] * (0.82 * cord[:, :, None])
            rgh = np.clip(0.46 + 0.40 * cord, 0.38, 0.90)
            hgt = 0.52 + 0.12 * cord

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
    normal = height_to_normal(h_dil, strength=2.6)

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
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -560)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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

    world = bpy.data.worlds.new("LanternVow_Studio")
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
    bg_env.inputs["Strength"].default_value = 0.68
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
    add_area_light("Key_FL",  (-1.60, -2.20, 2.05), t, 155.0, 1.6, (1.0, 0.99, 0.95))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.45), t, 120.0, 1.8, (0.96, 0.99, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.97, 0.93))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  98.0, 1.5, (0.95, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="lantern_vow_proof_"))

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

    # Matched 3/4 matching lantern_vow.jpg (slight front-left 3/4 showcasing Fresnel lantern, salute, rope & boat-hook!)
    im_3q = render_view("matched_3q", (-0.38, -1.86, 0.62), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y) straight-on harbor lookout view!
    im_front = render_view("front", (0.0, -1.92, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Back/Side 3/4 showcasing 3rd back tripod leg, storm collar, shoulder rope coils & oilskin slicker!
    im_back_3q = render_view("side_back", (1.15, 1.50, 0.64), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 5,358t | RIGHT: New Lantern Vow)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "lantern_vow":
            orig_obj = o
            orig_obj.name = "orig_lantern_vow"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    HERO_SCALE = SHELF_MAX_M  # Exact 0.809m Bath Brigade shelf scale!
    X_SEP = 0.46
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.85, 0.06), color_rgb=(0.20, 0.21, 0.22), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.2, 0.85, 0.06), color_rgb=(0.13, 0.14, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.2, 0.05, 1.50), color_rgb=(0.16, 0.17, 0.19), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(16, 38, 28), outline=(228, 174, 42))
            draw.text((x0 + 7, y0 + 3), txt, fill=(248, 252, 246), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (lantern_vow.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (16, 22, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(20, 46, 34))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(230, 176, 44), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Lantern Vow (lantern_vow, Gallery #485, Bath Brigade) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 252, 246), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(214, 232, 222), font=f_sub,
    )

    row_meta = [
        ("COLOR", (30, 96, 66), 1),
        ("GRAYSCALE (Rec.709)", (56, 58, 58), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 252, 246, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(24, 42, 34))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 250, 246), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(204, 162, 48), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly lighthouse-keeper golem mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_lantern_vow_mesh()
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
        "gallery_id": 485,
        "home": "bath",
        "collection": "Splashworks",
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
