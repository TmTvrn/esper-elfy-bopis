#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Boss Glower (boss_glower, Gallery #576, Blockhead Bullies / pit)

Squat anime-delinquent ("bancho") rock-troll brawler from `scenery/station.glb` (`max_m = 0.506`):
  - Massive squat charcoal-slate stone brawler body with hunched shoulders, wide-planted
    muscular legs, and broad 3-toed stone feet tipped with chunky tan-ivory toenails (`Z = 0.000`)
  - Heavy furrowed stone brow ridge with battle-scar notch, blazing glowing red narrowed
    scowling slit-pupil eyes, protruding bulldog underbite jaw, and 4 chunky trapezoidal
    ivory-bone tusks jutting up along the mouth rim
  - Torn marigold-yellow woven cloth headband (`hachimaki`) tied in a chunky knot at his
    right temple (`-X`) with two ragged wind-whipped yellow streamers flying outward
  - SIGNATURE SILHOUETTE: Two HUGE glowing crimson-red almond cat-eyes with sharp jet-black
    vertical slit pupils hovering menacingly above his shoulders (`Z ~ 0.78..0.90`), anchored
    cleanly by stylized crimson killing-intent aura wisps so `contact_components == 1`!
  - Massive crossed stone arms folded powerfully over his chest, with 3 chunky weathered
    brushed-steel knuckle rings wrapped around his curled right fingers + tan-ivory nails
  - Tattered charcoal-black bancho trench cape draped loosely over his shoulders with a
    vibrant golden-yellow inner lining, high flared upturned lapels, ragged frayed bottom
    hem, and two empty dangling side sleeves

Technical Contract:
  - Target budget: ~1,600–2,200 tris (massive ~58–62% reduction from 4,784 raw station.glb tris!)
  - 1 OPAQUE PBR material (M_BossGlower), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "boss_glower"
  - Extras: {"model": "boss_glower", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/boss_glower"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/boss_glower.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "boss_glower"
ASSET_NAME = "boss_glower"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_BossGlower"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 4784
ORIG_DIMS_BLENDER = [1.0, 0.72317, 0.90078]
SHELF_MAX_M = 0.506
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
# Boss Glower UV Atlas Layout (>=14px Inter-Island Gutters)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top-left (u: 0.00..0.38, v: 0.62..1.00): High-res Scowling Head Face (blazing red narrowed eyes!)
    add_rect("boss_head", "boss_face", 0.00, 0.62, 0.38, 1.00)

    # Top-mid (u: 0.38..0.72, v: 0.62..1.00): Two Giant Floating Glowing Red Cat-Eyes (HUGE res!) + 2 Aura Wisps
    for i, r in enumerate(build_grid_rects("giant_eye", "giant_red_eye", 2, 1, 2, 0.38, 0.72, 0.72, 1.00, pad=pad)):
        atlas[f"giant_eye_{i}"] = r
    for i, r in enumerate(build_grid_rects("wisp", "crimson_aura", 2, 2, 1, 0.38, 0.62, 0.72, 0.72, pad=pad)):
        atlas[f"wisp_{i}"] = r

    # Top-right (u: 0.72..1.00, v: 0.50..1.00): Tattered Bancho Cape (black outer / bright yellow lining!) & Collar
    add_rect("cape_body", "bancho_cape", 0.72, 0.68, 1.00, 1.00)
    add_rect("cape_collar", "bancho_cape", 0.72, 0.50, 1.00, 0.68)

    # Mid-left (u: 0.00..0.44, v: 0.38..0.62): Golden-Yellow Torn Headband, Knot & 2 Ragged Streamers (4 -> 4x1)
    for i, r in enumerate(build_grid_rects("hb", "yellow_headband", 4, 4, 1, 0.00, 0.48, 0.44, 0.62, pad=pad)):
        atlas[f"hb_{i}"] = r
    # 4 Ivory-Bone Underbite Tusks + 3 Steel Knuckle Rings + 2 Cape Sleeves
    for i, r in enumerate(build_grid_rects("tusk", "ivory_tusk", 4, 4, 1, 0.00, 0.38, 0.34, 0.48, pad=pad)):
        atlas[f"tusk_{i}"] = r
    for i, r in enumerate(build_grid_rects("ring", "steel_ring", 3, 3, 1, 0.34, 0.38, 0.58, 0.48, pad=pad)):
        atlas[f"ring_{i}"] = r
    for i, r in enumerate(build_grid_rects("cslv", "cape_sleeve", 2, 2, 1, 0.58, 0.38, 0.72, 0.48, pad=pad)):
        atlas[f"cslv_{i}"] = r

    # Mid-band (u: 0.44..0.72, v: 0.48..0.62): Main Charcoal Stone Body + Brow + Jaw (3 -> 3x1)
    for i, r in enumerate(build_grid_rects("core", "stone_skin", 3, 3, 1, 0.44, 0.48, 0.72, 0.62, pad=pad)):
        atlas[f"core_{i}"] = r

    # Bottom-left (u: 0.00..0.64, v: 0.00..0.38): Muscular Arms, Elbows, Hands, Legs, Feet (12 -> 6x2)
    for i, r in enumerate(build_grid_rects("limb", "stone_skin", 12, 6, 2, 0.00, 0.00, 0.64, 0.38, pad=pad)):
        atlas[f"limb_{i}"] = r

    # Bottom-right (u: 0.64..1.00, v: 0.00..0.38): 5 Curled Fingers + 6 Chunky Toes with Tan-Ivory Nails! (11 -> 4x3)
    for i, r in enumerate(build_grid_rects("digit", "stone_digit", 11, 4, 3, 0.64, 0.00, 1.00, 0.38, pad=pad)):
        atlas[f"digit_{i}"] = r

    return atlas


# ---------------------------------------------------------------------------
# Boss Glower Hero Low-Poly Sculpt (~1,950 tris, Single Connected Assembly)
# ---------------------------------------------------------------------------
def build_boss_glower_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. SQUAT MUSCULAR STONE BODY, SCOWLING BULLDOG HEAD, BROW, JAW & 4 TUSKS
    # =========================================================================
    def body_deform(p: Vector) -> Vector:
        # Broad-shouldered barrel chest tapering slightly at waist/hips
        x, y, z = p.x, p.y, p.z
        if z < 0.0:
            t = min(1.0, -z / 0.24)
            x *= (1.0 - 0.16 * t)
            y *= (1.0 - 0.12 * t)
        else:
            t = min(1.0, z / 0.24)
            x *= (1.0 + 0.08 * t)
        return Vector((x, y, z))

    mb.add_sphere("boss_body", "stone_skin", center=(0.0, 0.025, 0.395), radius=1.0,
                  segs=10, rings=6, rect=atlas["core_0"],
                  scale_xyz=(0.275, 0.220, 0.235), deform_fn=body_deform)

    # Scowling bulldog stone head nestled low between hunched shoulders!
    def head_deform(p: Vector) -> Vector:
        x, y, z = p.x, p.y, p.z
        if z < 0.0:
            x *= 1.08
            if y < 0.0:
                y *= 1.10
        return Vector((x, y, z))

    mb.add_sphere("boss_head", "boss_face", center=(0.010, -0.044, 0.630), radius=1.0,
                  segs=12, rings=6, rect=atlas["boss_head"],
                  scale_xyz=(0.194, 0.178, 0.146), deform_fn=head_deform, front_minus_y=True)

    # Heavy overhanging furrowed V-scowl stone brow ridge perched ABOVE the blazing red eyes!
    brow_pts = [
        (-0.146, -0.158, 0.696),
        (-0.070, -0.198, 0.684),
        ( 0.010, -0.218, 0.664),  # Deep angry V-furrow dip between eyes, leaving red glare wide open below!
        ( 0.092, -0.196, 0.680),
        ( 0.158, -0.156, 0.692),
    ]
    mb.add_tube("brow_ridge", "stone_skin", brow_pts, [0.026, 0.032, 0.034, 0.032, 0.026],
                segs=6, rect=atlas["core_1"],
                aspect_list=[(1.15, 0.80)] * 5, cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Massive protruding bulldog underbite jaw ledge!
    jaw_pts = [
        (-0.158, -0.125, 0.546),
        (-0.078, -0.202, 0.542),
        ( 0.010, -0.226, 0.540),
        ( 0.100, -0.198, 0.542),
        ( 0.168, -0.120, 0.546),
    ]
    mb.add_tube("jaw_ridge", "stone_skin", jaw_pts, [0.038, 0.046, 0.048, 0.046, 0.038],
                segs=6, rect=atlas["core_2"],
                aspect_list=[(1.12, 0.90)] * 5, cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # 4 Bold Chunky Trapezoidal Ivory-Bone Underbite Tusks jutting UP boldly in front of the mouth!
    tusk_specs = [
        ("tusk_0", [(-0.108, -0.206, 0.562), (-0.114, -0.214, 0.630)], [0.026, 0.016]),
        ("tusk_1", [(-0.034, -0.228, 0.564), (-0.036, -0.235, 0.620)], [0.024, 0.016]),
        ("tusk_2", [( 0.052, -0.226, 0.564), ( 0.054, -0.233, 0.618)], [0.024, 0.016]),
        ("tusk_3", [( 0.122, -0.200, 0.560), ( 0.130, -0.208, 0.626)], [0.025, 0.015]),
    ]
    for ti, (tname, tpts, trads) in enumerate(tusk_specs):
        mb.add_tube(tname, "ivory_tusk", tpts, trads, segs=4, rect=atlas[f"tusk_{ti}"],
                    smooth=False, aspect_list=[(1.22, 0.80), (1.20, 0.78)],
                    cap_scale=0.16, flat_caps=True, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 2. TORN MARIGOLD-YELLOW HEADBAND (`HACHIMAKI`) + KNOT + 2 RAGGED STREAMERS
    # =========================================================================
    hb_M = 14
    hb_c = Vector((0.010, -0.044, 0.712))
    hb_tilt = Euler((math.radians(-6.0), math.radians(-5.0), 0.0), "XYZ").to_matrix()
    hb_up = hb_tilt @ Vector((0.0, 0.0, 1.0))
    hb_centers = []
    for i in range(hb_M):
        th = 2.0 * math.pi * i / hb_M
        loc = Vector((0.184 * math.cos(th), 0.174 * math.sin(th), 0.0))
        hb_centers.append(hb_c + (hb_tilt @ loc))

    hb_prof = [
        (-0.022,  0.022),
        ( 0.020,  0.024),
        ( 0.022, -0.020),
        (-0.022, -0.018),
    ]
    mb.add_closed_loop_tube("headband_ring", "yellow_headband", hb_centers, hb_prof,
                            rect=atlas["hb_0"], up_axis=hb_up,
                            smooth_bands=[False, True, False, True])

    # Chunky tied cloth knot at right temple (-X, viewer's left!)
    mb.add_sphere("hb_knot", "yellow_headband", center=(-0.158, -0.090, 0.730), radius=1.0,
                  segs=6, rings=4, rect=atlas["hb_1"], scale_xyz=(0.044, 0.036, 0.040),
                  rot_euler=(0.0, math.radians(15.0), math.radians(-12.0)))

    # Upper long ragged wind-whipped yellow headband streamer flying far out-left (-X)!
    mb.add_tube("hb_tail_up", "yellow_headband",
                [(-0.168, -0.084, 0.734), (-0.282, -0.056, 0.746), (-0.398, -0.036, 0.732), (-0.490, -0.020, 0.692)],
                [0.028, 0.032, 0.024, 0.005], segs=4, rect=atlas["hb_2"], smooth=False,
                aspect_list=[(1.55, 0.34)] * 4, cap_scale=0.30, ref_up=(0.0, 0.0, 1.0))
    # Lower ragged headband streamer draping diagonally over right collar lapel!
    mb.add_tube("hb_tail_dn", "yellow_headband",
                [(-0.164, -0.094, 0.718), (-0.242, -0.120, 0.662), (-0.305, -0.134, 0.604)],
                [0.028, 0.030, 0.006], segs=4, rect=atlas["hb_3"], smooth=False,
                aspect_list=[(1.50, 0.36)] * 3, cap_scale=0.30, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 3. SIGNATURE GIANT FLOATING BLOOD-RED CAT-EYES + SUBTLE DARK CRIMSON WISPS!
    #    Wide, razor-sharp menacing almond cat-eyes matching boss_glower.jpg!
    # =========================================================================
    def almond_eye_deform(p: Vector) -> Vector:
        x, y, z = p.x, p.y, p.z
        u_abs = min(1.0, abs(x) / 0.192)
        pinch = max(0.06, (1.0 - (u_abs ** 1.55)))
        z *= pinch
        y *= (0.42 + 0.58 * pinch)
        z += 0.018 * (1.0 - u_abs * u_abs)
        return Vector((x, y, z))

    # Right Giant Blood-Red Eye (-X, viewer's left — wide, menacing angry downward inward slant!)
    mb.add_sphere("giant_eye_r", "giant_red_eye", center=(-0.295, -0.022, 0.856), radius=1.0,
                  segs=10, rings=5, rect=atlas["giant_eye_0"],
                  scale_xyz=(0.192, 0.024, 0.072),
                  rot_euler=(math.radians(4.0), math.radians(17.0), math.radians(-6.0)),
                  deform_fn=almond_eye_deform, front_minus_y=True)

    # Left Giant Blood-Red Eye (+X, viewer's right — mirrored menacing slant!)
    mb.add_sphere("giant_eye_l", "giant_red_eye", center=(0.305, -0.022, 0.848), radius=1.0,
                  segs=10, rings=5, rect=atlas["giant_eye_1"],
                  scale_xyz=(0.192, 0.024, 0.072),
                  rot_euler=(math.radians(4.0), math.radians(-16.0), math.radians(6.0)),
                  deform_fn=almond_eye_deform, front_minus_y=True)

    # Subtle sleek dark-crimson menace wisps connecting collar/head into back underside of each giant eye!
    mb.add_tube("aura_wisp_r", "crimson_aura",
                [(-0.155, 0.032, 0.675), (-0.215, 0.012, 0.758), (-0.268, -0.012, 0.838)],
                [0.010, 0.007, 0.009], segs=4, rect=atlas["wisp_0"], smooth=False,
                aspect_list=[(1.25, 0.55)] * 3, cap_scale=0.30, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("aura_wisp_l", "crimson_aura",
                [(0.165, 0.032, 0.675), (0.225, 0.012, 0.756), (0.278, -0.012, 0.832)],
                [0.010, 0.007, 0.009], segs=4, rect=atlas["wisp_1"], smooth=False,
                aspect_list=[(1.25, 0.55)] * 3, cap_scale=0.30, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 4. MASSIVE CROSSED MUSCULAR STONE ARMS, HANDS & 3 BOLD STEEL KNUCKLE RINGS!
    # =========================================================================
    # Right Upper Arm (-X) -> massive bulging bicep & shoulder
    mb.add_tube("arm_r_up", "stone_skin",
                [(-0.225, -0.015, 0.498), (-0.278, -0.145, 0.352)],
                [0.104, 0.090], segs=7, rect=atlas["limb_0"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("elbow_r", "stone_skin", center=(-0.272, -0.150, 0.352), radius=0.094,
                  segs=6, rings=4, rect=atlas["limb_1"])
    # Right Forearm crossing boldly ON TOP across chest -> (+X)!
    mb.add_tube("arm_r_lo", "stone_skin",
                [(-0.265, -0.160, 0.354), (0.095, -0.236, 0.415)],
                [0.096, 0.088], segs=7, rect=atlas["limb_2"],
                aspect_list=[(1.04, 0.94), (1.06, 0.92)], cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Right Massive Stone Hand gripping his left bicep FRONT-AND-CENTER + 3 HUGE STEEL RINGS!
    mb.add_sphere("hand_r_palm", "stone_skin", center=(0.122, -0.234, 0.415), radius=1.0,
                  segs=6, rings=4, rect=atlas["limb_3"], scale_xyz=(0.072, 0.068, 0.098))
    r_finger_specs = [
        (0.482, -0.228, 0.252, math.radians(-8.0)),
        (0.418, -0.240, 0.268, math.radians(-1.0)),
        (0.354, -0.226, 0.254, math.radians(7.0)),
    ]
    for fi, (fz, fy, fx, fry) in enumerate(r_finger_specs):
        f_pts = [(0.128, fy + 0.010, fz), (0.200, fy - 0.018, fz), (fx, fy + 0.025, fz - 0.008)]
        mb.add_tube(f"r_finger_{fi}", "stone_digit", f_pts, [0.032, 0.030, 0.026],
                    segs=5, rect=atlas[f"digit_{fi}"], cap_scale=0.42, ref_up=(0.0, 0.0, 1.0))
        # Wide gleaming brushed-steel knuckle ring facing front (-Y) right on the middle phalanx!
        mb.add_torus(f"steel_ring_{fi}", "steel_ring",
                     center=(0.188, fy - 0.012, fz), major_r=0.034, minor_r=0.015,
                     major_segs=8, minor_segs=4, rect=atlas[f"ring_{fi}"],
                     rot_euler=(0.0, math.radians(90.0) + fry, math.radians(-8.0)),
                     scale_xyz=(1.0, 1.0, 1.48))

    # Left Upper Arm (+X) -> bulging shoulder & elbow tucked behind right hand
    mb.add_tube("arm_l_up", "stone_skin",
                [(0.235, -0.010, 0.500), (0.292, -0.118, 0.348)],
                [0.102, 0.090], segs=7, rect=atlas["limb_4"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_sphere("elbow_l", "stone_skin", center=(0.285, -0.124, 0.348), radius=0.092,
                  segs=6, rings=4, rect=atlas["limb_5"])
    # Left Forearm crossing underneath right forearm toward right bicep (-X)!
    mb.add_tube("arm_l_lo", "stone_skin",
                [(0.274, -0.132, 0.338), (-0.095, -0.172, 0.398)],
                [0.092, 0.084], segs=7, rect=atlas["limb_6"],
                aspect_list=[(1.04, 0.94), (1.06, 0.92)], cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Left Hand & 2 chunky curled fingers resting atop his right bicep (-X side, matching boss_glower.jpg!)
    mb.add_sphere("hand_l_palm", "stone_skin", center=(-0.115, -0.176, 0.452), radius=1.0,
                  segs=6, rings=4, rect=atlas["limb_7"], scale_xyz=(0.064, 0.056, 0.068))
    for fi, (fz, fx_tip) in enumerate([(0.502, -0.228), (0.448, -0.238)]):
        mb.add_tube(f"l_finger_{fi}", "stone_digit",
                    [(-0.112, -0.178, fz), (-0.178, -0.204, fz), (fx_tip, -0.180, fz - 0.010)],
                    [0.029, 0.027, 0.023], segs=5, rect=atlas[f"digit_{3 + fi}"],
                    cap_scale=0.42, ref_up=(0.0, 0.0, 1.0))

    # =========================================================================
    # 5. TATTERED CHARCOAL-BLACK BANCHO TRENCH CAPE (BRIGHT GOLDEN-YELLOW LINING!)
    # =========================================================================
    c_rows = 4
    c_cols = 9
    c_outer, c_inner = [], []
    tatter_z = [-0.028, 0.024, -0.018, 0.016, -0.022, 0.018, -0.020, 0.022, -0.032]
    for r in range(c_rows):
        tv = r / (c_rows - 1)
        z_base = 0.105 + 0.475 * tv
        rx = 0.495 - 0.180 * (tv ** 1.1)
        ry = 0.315 - 0.095 * tv
        cy = 0.065 - 0.045 * tv
        half_open = math.radians(48.0 + 14.0 * (1.0 - tv))
        th_start = -math.pi * 0.5 + half_open
        th_end = math.pi * 1.5 - half_open
        row_o, row_i = [], []
        for c in range(c_cols):
            tu = c / (c_cols - 1)
            th = th_start + (th_end - th_start) * tu
            pleat = 0.024 * math.cos(tu * math.pi * 6.0) * (1.0 - tv)
            z = z_base + tatter_z[c] * ((1.0 - tv) ** 1.6)
            nx, ny = math.cos(th), math.sin(th)
            po = Vector((nx * (rx + pleat), cy + ny * (ry + pleat), z))
            pi = Vector((nx * (rx + pleat - 0.022), cy + ny * (ry + pleat - 0.022), z))
            row_o.append(po)
            row_i.append(pi)
        c_outer.append(row_o)
        c_inner.append(row_i)

    mb.add_thick_sheet("cape_body", "bancho_cape", c_outer, c_inner,
                       rect=atlas["cape_body"], smooth=True)

    # High Flared Upturned Bancho Trench Collar (black outer / BRIGHT GOLDEN-YELLOW inner lapels!)
    col_rows = 3
    col_cols = 7
    col_outer, col_inner = [], []
    for r in range(col_rows):
        tv = r / (col_rows - 1)
        z = 0.548 + 0.158 * tv
        rx = 0.245 + 0.112 * tv
        ry = 0.215 + 0.055 * tv
        cy = 0.015 - 0.025 * tv
        half_open = math.radians(44.0 + 10.0 * tv)
        th_start = -math.pi * 0.5 + half_open
        th_end = math.pi * 1.5 - half_open
        row_o, row_i = [], []
        for c in range(col_cols):
            tu = c / (col_cols - 1)
            th = th_start + (th_end - th_start) * tu
            edge_k = max(0.0, 1.0 - min(tu, 1.0 - tu) / 0.26)
            lapel_kick = 0.034 * edge_k * tv
            nx, ny = math.cos(th), math.sin(th)
            po = Vector((nx * (rx + lapel_kick), cy + ny * (ry + lapel_kick), z))
            pi = Vector((nx * (rx + lapel_kick - 0.018), cy + ny * (ry + lapel_kick - 0.018), z))
            row_o.append(po)
            row_i.append(pi)
        col_outer.append(row_o)
        col_inner.append(row_i)

    mb.add_thick_sheet("cape_collar", "bancho_cape", col_outer, col_inner,
                       rect=atlas["cape_collar"], smooth=True)

    # Two Empty Dangling Bancho Coat Sleeves hanging freely off outer shoulders!
    mb.add_tube("cape_sleeve_r", "cape_sleeve",
                [(-0.315, 0.020, 0.515), (-0.438, 0.038, 0.305)],
                [0.068, 0.056], segs=6, rect=atlas["cslv_0"],
                aspect_list=[(1.08, 0.72), (1.12, 0.65)], cap_scale=0.18, flat_caps=True, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("cape_sleeve_l", "cape_sleeve",
                [(0.325, 0.020, 0.515), (0.448, 0.038, 0.295)],
                [0.068, 0.056], segs=6, rect=atlas["cslv_1"],
                aspect_list=[(1.08, 0.72), (1.12, 0.65)], cap_scale=0.18, flat_caps=True, ref_up=(0.0, -1.0, 0.0))

    # =========================================================================
    # 6. STOUT WIDE-STANCE MUSCULAR STONE LEGS & CLUSTERED 3-TOED FEET (Z_min = 0.000!)
    # =========================================================================
    mb.add_tube("leg_r", "stone_skin",
                [(-0.155, 0.015, 0.245), (-0.215, 0.000, 0.140), (-0.200, -0.008, 0.052)],
                [0.088, 0.078, 0.074], segs=7, rect=atlas["limb_8"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("foot_r", "stone_skin",
                [(-0.200, 0.052, 0.044), (-0.208, -0.098, 0.040)],
                [0.080, 0.092], segs=7, rect=atlas["limb_9"],
                aspect_list=[(1.15, 0.56), (1.28, 0.48)], cap_scale=0.22, flat_caps=True, ref_up=(0.0, 0.0, 1.0))

    mb.add_tube("leg_l", "stone_skin",
                [(0.155, 0.015, 0.245), (0.215, 0.000, 0.140), (0.200, -0.008, 0.052)],
                [0.088, 0.078, 0.074], segs=7, rect=atlas["limb_10"],
                cap_scale=0.35, ref_up=(0.0, -1.0, 0.0))
    mb.add_tube("foot_l", "stone_skin",
                [(0.200, 0.052, 0.044), (0.208, -0.098, 0.040)],
                [0.080, 0.092], segs=7, rect=atlas["limb_11"],
                aspect_list=[(1.15, 0.56), (1.28, 0.48)], cap_scale=0.22, flat_caps=True, ref_up=(0.0, 0.0, 1.0))

    # 6 Broad Clustered Stubby Stone Toes with Square Tan-Ivory Toenails planted flush on Z = 0.000!
    toe_offsets_r = [(-0.264, -0.098), (-0.208, -0.112), (-0.152, -0.104)]
    toe_offsets_l = [( 0.152, -0.104), ( 0.208, -0.112), ( 0.264, -0.098)]
    for ti, (tx, ty) in enumerate(toe_offsets_r + toe_offsets_l):
        mb.add_tube(f"toe_{ti}", "stone_digit",
                    [(tx, ty + 0.042, 0.032), (tx, ty - 0.022, 0.028)],
                    [0.032, 0.030], segs=5, rect=atlas[f"digit_{5 + ti}"],
                    aspect_list=[(1.04, 0.88), (1.04, 0.84)], cap_scale=0.25, flat_caps=True, ref_up=(0.0, 0.0, 1.0))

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
    albedo = np.full((S, S, 3), [0.18, 0.17, 0.19], dtype=np.float32)
    orm    = np.full((S, S, 3), [1.0, 0.72, 0.0], dtype=np.float32)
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
        seed = 576 + idx_r * 23
        n_lo  = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_mid = value_noise_2d(U, V, 14.0, 14.0, seed=seed + 5)
        n_hi  = value_noise_2d(U, V, 32.0, 32.0, seed=seed + 9)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.74, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "boss_face":
            # WEATHERED CHARCOAL-SLATE STONE BULLDOG FACE + BLAZING SCOWLING BLOOD-RED SLIT EYES!
            # Front (-Y) is U = 0.50!
            st_dk = np.array([0.09, 0.08, 0.10], dtype=np.float32)
            st_md = np.array([0.21, 0.19, 0.22], dtype=np.float32)
            st_hi = np.array([0.33, 0.30, 0.33], dtype=np.float32)
            t_s = np.clip(0.24 + 0.42 * n_lo + 0.22 * n_mid + 0.12 * n_hi, 0.0, 1.0)
            col = np.where(
                t_s[:, :, None] < 0.5,
                st_dk[None, None, :] * (1 - 2 * t_s[:, :, None]) + st_md[None, None, :] * (2 * t_s[:, :, None]),
                st_md[None, None, :] * (2 - 2 * t_s[:, :, None]) + st_hi[None, None, :] * (2 * t_s[:, :, None] - 1),
            )
            rgh = np.clip(0.72 + 0.16 * n_hi, 0.60, 0.90)
            hgt = 0.48 + 0.12 * n_mid + 0.08 * n_hi

            # Deep recessed dark eye socket shadow band under overhanging brow (V ~ 0.46..0.64)
            sock_r = np.hypot((U - 0.432) / 0.075, (V - 0.545) / 0.085)
            sock_l = np.hypot((U - 0.568) / 0.075, (V - 0.545) / 0.085)
            sock = np.clip(1.0 - np.minimum(sock_r, sock_l), 0.0, 1.0) ** 1.3
            col = col * (1.0 - 0.78 * sock[:, :, None])
            ao  = np.clip(1.0 - 0.58 * sock, 0.36, 1.0)

            # Angry V-slanted blazing PURE BLOOD-RED scowling eyes clearly visible right beneath brow!
            er_u = (U - 0.430) / 0.062
            er_v = (V - 0.545 + (U - 0.430) * 0.40) / 0.046
            eye_r_m = np.hypot(er_u, er_v) < 0.96
            el_u = (U - 0.570) / 0.062
            el_v = (V - 0.545 - (U - 0.570) * 0.40) / 0.046
            eye_l_m = np.hypot(el_u, el_v) < 0.96
            eyes_m = eye_r_m | eye_l_m

            # Fierce black vertical slit pupils inside each scowling red eye!
            slit_r = eye_r_m & (np.abs(U - 0.440) < 0.011)
            slit_l = eye_l_m & (np.abs(U - 0.560) < 0.011)
            slits = slit_r | slit_l

            core_r = np.clip(1.0 - np.hypot(er_u, er_v), 0.0, 1.0)
            core_l = np.clip(1.0 - np.hypot(el_u, el_v), 0.0, 1.0)
            core = np.maximum(core_r, core_l)
            red_edge = np.array([0.48, 0.00, 0.00], dtype=np.float32)
            red_hot  = np.array([1.00, 0.03, 0.01], dtype=np.float32)
            eye_col = red_edge[None, None, :] * (1 - core[:, :, None]) + red_hot[None, None, :] * core[:, :, None]

            col = np.where(eyes_m[:, :, None], eye_col, col)
            emi = np.where(eyes_m[:, :, None], eye_col * 0.96, emi)
            col[slits] = [0.01, 0.00, 0.00]
            emi[slits] = [0.0, 0.0, 0.0]
            rgh[eyes_m] = 0.14

            # Dark grimacing mouth crease below eyes (V ~ 0.30..0.40)
            mouth_line = (np.abs(U - 0.50) < 0.15) & (np.abs(V - (0.37 - 0.24 * ((U - 0.50) ** 2))) < 0.026)
            col[mouth_line] = [0.04, 0.03, 0.04]
            ao[mouth_line] = 0.38

        elif role == "giant_red_eye":
            # SIGNATURE GIANT FLOATING PURE BLOOD-RED CAT-EYES WITH JET-BLACK VERTICAL SLIT PUPILS!
            # Pure saturated scarlet (G~0.01, B~0.01) so color is deep electric red & luma matches boss_glower.jpg!
            d_front = np.abs(U - 0.50)
            d_back  = np.minimum(U, 1.0 - U)
            du = np.minimum(d_front, d_back)
            dv = np.abs(V - 0.50)

            rad = np.hypot(du * 3.6, dv * 2.1)
            glow = np.clip(1.0 - rad * 0.88, 0.0, 1.0)
            r_outer = np.array([0.38, 0.00, 0.00], dtype=np.float32)
            r_mid   = np.array([0.86, 0.005, 0.005], dtype=np.float32)
            r_hot   = np.array([1.00, 0.025, 0.008], dtype=np.float32)
            col = np.where(
                glow[:, :, None] < 0.50,
                r_outer[None, None, :] * (1 - glow[:, :, None] / 0.50) + r_mid[None, None, :] * (glow[:, :, None] / 0.50),
                r_mid[None, None, :] * (1 - (glow[:, :, None] - 0.50) / 0.50) + r_hot[None, None, :] * ((glow[:, :, None] - 0.50) / 0.50),
            )
            emi = np.clip(col * (0.68 + 0.30 * glow)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.16, dtype=np.float32)

            # Razor-sharp jet-black pointed cat-eye vertical slit pupil!
            slit_w = 0.025 * np.clip(1.0 - (dv / 0.44) ** 1.35, 0.0, 1.0)
            slit_m = (dv < 0.44) & (du < slit_w)
            col[slit_m] = [0.01, 0.00, 0.00]
            emi[slit_m] = [0.0, 0.0, 0.0]

        elif role == "crimson_aura":
            # Subtle dark-charcoal-to-deep-ruby menacing aura wisps (recede cleanly into background!)
            c_base = np.array([0.12, 0.06, 0.07], dtype=np.float32)
            c_tip  = np.array([0.46, 0.01, 0.01], dtype=np.float32)
            t_a = np.clip(V ** 1.5, 0.0, 1.0)
            col = c_base[None, None, :] * (1 - t_a[:, :, None]) + c_tip[None, None, :] * t_a[:, :, None]
            emi = np.clip(col * (0.12 + 0.28 * t_a)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.58, dtype=np.float32)

        elif role == "bancho_cape":
            # TATTERED CHARCOAL-BLACK HEAVY WOOL TRENCH CAPE OUTSIDE (U <= 0.49)
            # + VIBRANT MARIGOLD-YELLOW INNER LINING INSIDE (U >= 0.51)!!
            # Smooth vertical drape folds (zero diagonal aliasing on back view!)
            drape = 0.5 + 0.5 * np.cos(U * math.pi * 12.0)
            bk_dk = np.array([0.05, 0.05, 0.07], dtype=np.float32)
            bk_md = np.array([0.13, 0.13, 0.16], dtype=np.float32)
            bk_hi = np.array([0.22, 0.21, 0.24], dtype=np.float32)
            t_b = np.clip(0.22 + 0.36 * drape + 0.26 * n_lo + 0.12 * n_mid, 0.0, 1.0)
            col_out = np.where(
                t_b[:, :, None] < 0.5,
                bk_dk[None, None, :] * (1 - 2 * t_b[:, :, None]) + bk_md[None, None, :] * (2 * t_b[:, :, None]),
                bk_md[None, None, :] * (2 - 2 * t_b[:, :, None]) + bk_hi[None, None, :] * (2 * t_b[:, :, None] - 1),
            )
            y_dk = np.array([0.66, 0.40, 0.02], dtype=np.float32)
            y_md = np.array([0.92, 0.68, 0.05], dtype=np.float32)
            y_hi = np.array([1.00, 0.84, 0.12], dtype=np.float32)
            t_y = np.clip(0.24 + 0.36 * drape + 0.28 * n_lo + 0.10 * n_mid, 0.0, 1.0)
            col_in = np.where(
                t_y[:, :, None] < 0.5,
                y_dk[None, None, :] * (1 - 2 * t_y[:, :, None]) + y_md[None, None, :] * (2 * t_y[:, :, None]),
                y_md[None, None, :] * (2 - 2 * t_y[:, :, None]) + y_hi[None, None, :] * (2 * t_y[:, :, None] - 1),
            )
            rim_m = (U < 0.036) | (U > 0.964) | (V < 0.036) | (V > 0.964)
            inner_m = (U >= 0.50) | rim_m
            fray_out = (~inner_m) & ((V < 0.075) | (U < 0.052) | (U > 0.468)) & (n_mid > 0.48)
            col = np.where(inner_m[:, :, None], col_in, col_out)
            col = np.where(fray_out[:, :, None], col_in * 0.86, col)
            rgh = np.clip(0.76 + 0.14 * n_mid - 0.08 * inner_m.astype(np.float32), 0.58, 0.92)
            hgt = 0.46 + 0.16 * drape + 0.08 * n_mid

        elif role == "cape_sleeve":
            bk_dk = np.array([0.06, 0.06, 0.08], dtype=np.float32)
            bk_hi = np.array([0.20, 0.19, 0.23], dtype=np.float32)
            col = bk_dk[None, None, :] * (1 - n_lo[:, :, None]) + bk_hi[None, None, :] * n_lo[:, :, None]
            fray = (V > 0.88) & (n_mid > 0.48)
            col[fray] = [0.88, 0.62, 0.05]
            rgh = np.clip(0.78 + 0.12 * n_mid, 0.64, 0.92)
            hgt = 0.50 + 0.08 * n_mid

        elif role == "yellow_headband":
            weave = 0.5 + 0.5 * np.sin((U * 18.0 + V * 10.0) * math.pi * 2.0)
            y_dk = np.array([0.66, 0.40, 0.02], dtype=np.float32)
            y_md = np.array([0.94, 0.70, 0.06], dtype=np.float32)
            y_hi = np.array([1.00, 0.86, 0.14], dtype=np.float32)
            t_y = np.clip(0.24 + 0.44 * n_lo + 0.20 * n_mid + 0.10 * weave, 0.0, 1.0)
            col = np.where(
                t_y[:, :, None] < 0.5,
                y_dk[None, None, :] * (1 - 2 * t_y[:, :, None]) + y_md[None, None, :] * (2 * t_y[:, :, None]),
                y_md[None, None, :] * (2 - 2 * t_y[:, :, None]) + y_hi[None, None, :] * (2 * t_y[:, :, None] - 1),
            )
            rgh = np.clip(0.68 + 0.14 * n_mid, 0.56, 0.86)
            hgt = 0.48 + 0.10 * weave + 0.08 * n_mid

        elif role == "ivory_tusk":
            dk = np.array([0.54, 0.43, 0.30], dtype=np.float32)
            hi = np.array([0.86, 0.77, 0.62], dtype=np.float32)
            t_t = np.clip(0.25 + 0.55 * V + 0.20 * n_lo, 0.0, 1.0)
            col = dk[None, None, :] * (1 - t_t[:, :, None]) + hi[None, None, :] * t_t[:, :, None]
            rgh = np.clip(0.46 + 0.16 * n_mid, 0.36, 0.68)
            hgt = 0.50 + 0.08 * n_hi

        elif role == "steel_ring":
            dk = np.array([0.28, 0.29, 0.32], dtype=np.float32)
            hi = np.array([0.78, 0.80, 0.84], dtype=np.float32)
            scratch = 0.5 + 0.5 * np.sin((U * 22.0 + n_mid * 3.0) * math.pi * 2.0)
            t_m = np.clip(0.28 + 0.42 * scratch + 0.24 * n_lo, 0.0, 1.0)
            col = dk[None, None, :] * (1 - t_m[:, :, None]) + hi[None, None, :] * t_m[:, :, None]
            met = np.full((h, w), 0.90, dtype=np.float32)
            rgh = np.clip(0.22 + 0.20 * (1 - scratch) + 0.08 * n_hi, 0.14, 0.48)
            hgt = 0.50 + 0.12 * scratch

        elif role == "stone_skin":
            st_dk = np.array([0.10, 0.09, 0.11], dtype=np.float32)
            st_md = np.array([0.22, 0.20, 0.23], dtype=np.float32)
            st_hi = np.array([0.34, 0.31, 0.34], dtype=np.float32)
            t_s = np.clip(0.22 + 0.42 * n_lo + 0.22 * n_mid + 0.14 * n_hi, 0.0, 1.0)
            col = np.where(
                t_s[:, :, None] < 0.5,
                st_dk[None, None, :] * (1 - 2 * t_s[:, :, None]) + st_md[None, None, :] * (2 * t_s[:, :, None]),
                st_md[None, None, :] * (2 - 2 * t_s[:, :, None]) + st_hi[None, None, :] * (2 * t_s[:, :, None] - 1),
            )
            rgh = np.clip(0.72 + 0.16 * n_hi, 0.58, 0.90)
            hgt = 0.48 + 0.14 * n_mid + 0.10 * n_hi

        elif role == "stone_digit":
            # CHUNKY STONE FINGERS & TOES WITH SQUARE TAN-IVORY NAILS ON UPPER-FRONT TIP!
            st_dk = np.array([0.11, 0.10, 0.12], dtype=np.float32)
            st_hi = np.array([0.30, 0.28, 0.31], dtype=np.float32)
            col = st_dk[None, None, :] * (1 - n_lo[:, :, None]) + st_hi[None, None, :] * n_lo[:, :, None]
            rgh = np.clip(0.72 + 0.14 * n_hi, 0.60, 0.88)
            hgt = 0.48 + 0.12 * n_mid

            # Broad square tan-ivory nails on top/front tip of each digit (U near 0/1 = ref_up=+Z, V > 0.58)!
            du_top = np.minimum(U, 1.0 - U)
            nail_m = (V > 0.58) & (V < 0.97) & (du_top < 0.34)
            n_dk = np.array([0.52, 0.43, 0.34], dtype=np.float32)
            n_hi_c = np.array([0.78, 0.69, 0.58], dtype=np.float32)
            nail_col = n_dk[None, None, :] * (1 - n_lo[:, :, None]) + n_hi_c[None, None, :] * n_lo[:, :, None]
            col = np.where(nail_m[:, :, None], nail_col, col)
            rgh = np.where(nail_m, 0.44 + 0.12 * n_mid, rgh)
            hgt = np.where(nail_m, 0.62, hgt)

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
    nrm_node.inputs["Strength"].default_value = 0.82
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

    world = bpy.data.worlds.new("BossGlower_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.45)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.15, 2.00), t, 155.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.90, 1.45), t, 120.0, 1.8, (0.96, 0.99, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.10, 1.85), t, 130.0, 1.6, (1.0, 0.97, 0.93))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  98.0, 1.5, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="boss_glower_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.45))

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

    # Matched 3/4 matching boss_glower.jpg (slight front-left angle showcasing crossed arms, rings, headband & giant red eyes!)
    im_3q = render_view("matched_3q", (-0.34, -1.78, 0.56), (0.0, 0.0, 0.44), lens=50.0)
    # Front (-Y) straight-on shelf brawler view!
    im_front = render_view("front", (0.0, -1.86, 0.48), (0.0, 0.0, 0.44), lens=50.0)
    # Back/Side 3/4 showcasing tattered charcoal bancho cape, upturned collar, yellow headband tails & dangling sleeves!
    im_back_3q = render_view("side_back", (1.15, 1.48, 0.62), (0.0, 0.0, 0.44), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 4,784t | RIGHT: New Boss Glower)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "boss_glower":
            orig_obj = o
            orig_obj.name = "orig_boss_glower"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.68
    HERO_SCALE = SHELF_MAX_M  # Exact 0.506m Pit shelf scale!
    X_SEP = 0.36
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.85, 0.06), color_rgb=(0.20, 0.19, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.2, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.15), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.2, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(38, 16, 16), outline=(244, 190, 28))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 242), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (boss_glower.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 16, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(48, 16, 18))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(244, 192, 28), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Boss Glower (boss_glower, Gallery #576, Pit) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 248, 244), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(238, 220, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (126, 24, 24), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 58), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 244, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 20, 22))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 248, 244), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(232, 180, 32), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly bancho rock-troll brawler mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_boss_glower_mesh()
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
        "gallery_id": 576,
        "home": "pit",
        "collection": "Blockhead Bullies",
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
