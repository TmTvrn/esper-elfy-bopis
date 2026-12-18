#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Cram Yearn (cram_yearn, Gallery #553, Tiny Titans / island-gamepad)

Hulking four-armed crimson-oxblood orb-crusher from `scenery/loop.glb` (`max_m = 0.537`):
  - Massive hunched muscular deep wine-oxblood torso, towering deltoid & trapezius boulders,
    sculpted back musculature, and a broad fluttering weathered-linen shoulder capelet
  - Compact flat-topped cylindrical helm head tucked between the shoulder mounds, featuring
    a razor-sharp radiant electric-cyan "T"-shaped visor slit
  - Two gargantuan upper arms wrapped in weathered layered off-white linen forearm bandages,
    terminating in massive flat-faced anvil clap-fists squeezing a luminous turquoise-cyan
    plasma orb bridged by 6 sharp jagged electric-cyan lightning arcs (single connected assembly!)
  - Two comically tiny delicate lower assist arms with 3-fingered crimson hands carefully
    holding an open hinged dark cast-iron spherical orb-locket right underneath the cyan orb
  - Weathered off-white cloth waist sash, hanging front loincloth flap, and 5 holstered
    glossy cyan-turquoise spare energy orbs tucked into stitched cloth bandolier loops
  - Short stocky bowed sumo legs planted on broad flat-soled 3-lobed crimson feet (`Z = 0.000`)

Technical Contract:
  - Target budget: ~1,800–2,600 tris (massive >63% reduction from 6,804 raw loop.glb tris!)
  - 1 OPAQUE PBR material (M_CramYearn), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "cram_yearn"
  - Extras: {"model": "cram_yearn", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cram_yearn"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cram_yearn.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "cram_yearn"
ASSET_NAME = "cram_yearn"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_CramYearn"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6804
ORIG_DIMS_BLENDER = [1.0, 0.65706, 0.82931]
SHELF_MAX_M = 0.537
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
                   smooth: bool = True, deform_fn=None, front_minus_y: bool = False,
                   flat_caps: bool = False):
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
        sflags: list[bool] = []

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
            u0_s = s / segs
            u1_s = (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_top, r0[s], r0[s1]))
            uvs.append(((um, 1.0), (u0_s, v_r0), (u1_s, v_r0)))
            sflags.append(False if flat_caps else smooth)

        for ri in range(len(ring_indices) - 1):
            ra = ring_indices[ri]
            rb = ring_indices[ri + 1]
            va = 1.0 - (ri + 1) / rings
            vb = 1.0 - (ri + 2) / rings
            for s in range(segs):
                s1 = (s + 1) % segs
                u0_s = s / segs
                u1_s = (s + 1) / segs
                tris.append((ra[s], rb[s], rb[s1]))
                uvs.append(((u0_s, va), (u0_s, vb), (u1_s, vb)))
                sflags.append(smooth)
                tris.append((ra[s], rb[s1], ra[s1]))
                uvs.append(((u0_s, va), (u1_s, vb), (u1_s, va)))
                sflags.append(smooth)

        rl = ring_indices[-1]
        v_rl = 1.0 / rings
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s = s / segs
            u1_s = (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((rl[s], idx_bot, rl[s1]))
            uvs.append(((u0_s, v_rl), (um, 0.0), (u1_s, v_rl)))
            sflags.append(False if flat_caps else smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

    def add_tube(self, name: str, role: str, pts: list, radii: list, segs: int,
                 rect: AtlasRect, smooth: bool = True, aspect_list=None,
                 twist_list=None, profile_fn=None, cap_scale: float = 0.0,
                 ref_up=None, flat_caps: bool = False):
        n = len(pts)
        assert n >= 2 and len(radii) == n
        P = [Vector(p) for p in pts]

        T = []
        for i in range(n):
            if i == 0:
                t = (P[1] - P[0])
            elif i == n - 1:
                t = (P[-1] - P[-2])
            else:
                t = (P[i + 1] - P[i - 1])
            T.append(t.normalized())

        N = []
        B = []
        up0 = Vector(ref_up) if ref_up is not None else Vector((0.0, 0.0, 1.0))
        if abs(T[0].dot(up0)) > 0.94:
            up0 = Vector((0.0, 1.0, 0.0))
        n0 = (up0 - T[0] * T[0].dot(up0)).normalized()
        b0 = T[0].cross(n0).normalized()
        N.append(n0)
        B.append(b0)
        for i in range(1, n):
            rot_q = T[i - 1].rotation_difference(T[i])
            ni = (rot_q @ N[i - 1])
            ni = (ni - T[i] * T[i].dot(ni)).normalized()
            bi = T[i].cross(ni).normalized()
            N.append(ni)
            B.append(bi)

        verts: list[Vector] = []
        ring_idx: list[list[int]] = []

        c_start = P[0] - T[0] * (radii[0] * cap_scale)
        idx_start = len(verts)
        verts.append(c_start)

        for i in range(n):
            t_st = i / (n - 1)
            rad = radii[i]
            ax, ay = aspect_list[i] if aspect_list is not None else (1.0, 1.0)
            tw = twist_list[i] if twist_list is not None else 0.0
            ct, st = math.cos(tw), math.sin(tw)
            ni = N[i] * ct + B[i] * st
            bi = -N[i] * st + B[i] * ct
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                if profile_fn is not None:
                    lx, ly = profile_fn(th, t_st)
                else:
                    lx, ly = math.cos(th), math.sin(th)
                pos = P[i] + ni * (lx * rad * ax) + bi * (ly * rad * ay)
                row.append(len(verts))
                verts.append(pos)
            ring_idx.append(row)

        c_end = P[-1] + T[-1] * (radii[-1] * cap_scale)
        idx_end = len(verts)
        verts.append(c_end)

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sflags: list[bool] = []

        r0 = ring_idx[0]
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s = s / segs
            u1_s = (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_start, r0[s1], r0[s]))
            uvs.append(((um, 0.0), (u1_s, 0.04), (u0_s, 0.04)))
            sflags.append(False if flat_caps else smooth)

        for i in range(n - 1):
            ra = ring_idx[i]
            rb = ring_idx[i + 1]
            va = 0.04 + 0.92 * (i / (n - 1))
            vb = 0.04 + 0.92 * ((i + 1) / (n - 1))
            for s in range(segs):
                s1 = (s + 1) % segs
                u0_s = s / segs
                u1_s = (s + 1) / segs
                tris.append((ra[s], ra[s1], rb[s1]))
                uvs.append(((u0_s, va), (u1_s, va), (u1_s, vb)))
                sflags.append(smooth)
                tris.append((ra[s], rb[s1], rb[s]))
                uvs.append(((u0_s, va), (u1_s, vb), (u0_s, vb)))
                sflags.append(smooth)

        rl = ring_idx[-1]
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s = s / segs
            u1_s = (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_end, rl[s], rl[s1]))
            uvs.append(((um, 1.0), (u0_s, 0.96), (u1_s, 0.96)))
            sflags.append(False if flat_caps else smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

    def add_closed_loop_tube(self, name: str, role: str, ring_centers: list,
                             profile_pts: list[tuple[float, float]],
                             rect: AtlasRect, smooth: bool = True,
                             up_axis=(0.0, 0.0, 1.0), radial_mode: str = "center",
                             smooth_bands: list[bool] | None = None):
        M = len(ring_centers)
        K = len(profile_pts)
        C = [Vector(p) for p in ring_centers]
        centroid = sum(C, Vector((0.0, 0.0, 0.0))) / M
        up_vec = Vector(up_axis).normalized()

        verts: list[Vector] = []
        grid: list[list[int]] = []
        for i in range(M):
            p = C[i]
            if radial_mode == "center":
                rad_dir = p - centroid
                rad_dir = rad_dir - up_vec * rad_dir.dot(up_vec)
                rad_dir.normalize()
            else:
                t = (C[(i + 1) % M] - C[(i - 1) % M]).normalized()
                rad_dir = t.cross(up_vec).normalized()
            row = []
            for dr, dz in profile_pts:
                row.append(len(verts))
                verts.append(p + rad_dir * dr + up_vec * dz)
            grid.append(row)

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sflags: list[bool] = []
        for i in range(M):
            i1 = (i + 1) % M
            u0 = i / M
            u1 = (i + 1) / M
            for j in range(K):
                j1 = (j + 1) % K
                v0 = j / K
                v1 = (j + 1) / K
                sm = smooth_bands[j] if smooth_bands is not None else smooth
                a, b, c, d = grid[i][j], grid[i1][j], grid[i1][j1], grid[i][j1]
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sflags.append(sm)
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sflags.append(sm)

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
                oi[r][c] = len(verts)
                verts.append(Vector(outer_grid[r][c]))
        for r in range(R):
            for c in range(C):
                ii[r][c] = len(verts)
                verts.append(Vector(inner_grid[r][c]))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sflags: list[bool] = []

        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua = 0.04 + 0.44 * (c / (C - 1))
                ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = oi[r][c], oi[r][c + 1], oi[r + 1][c + 1], oi[r + 1][c]
                tris.append((a, b, d)); uvs.append(((ua, va), (ub, va), (ub, vb))); sflags.append(smooth)
                tris.append((a, d, e)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sflags.append(smooth)

        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua = 0.52 + 0.44 * (c / (C - 1))
                ub = 0.52 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = ii[r][c], ii[r][c + 1], ii[r + 1][c + 1], ii[r + 1][c]
                tris.append((a, d, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sflags.append(smooth)
                tris.append((a, e, d)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sflags.append(smooth)

        for c in range(C - 1):
            ua = 0.04 + 0.44 * (c / (C - 1))
            ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[0][c + 1], oi[0][c], ii[0][c], ii[0][c + 1]
            tris.append((a, b, c2)); uvs.append(((ub, 0.00), (ua, 0.00), (ua, 0.03))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ub, 0.00), (ua, 0.03), (ub, 0.03))); sflags.append(False)

        for c in range(C - 1):
            ua = 0.04 + 0.44 * (c / (C - 1))
            ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[R - 1][c], oi[R - 1][c + 1], ii[R - 1][c + 1], ii[R - 1][c]
            tris.append((a, b, c2)); uvs.append(((ua, 1.00), (ub, 1.00), (ub, 0.97))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ua, 1.00), (ub, 0.97), (ua, 0.97))); sflags.append(False)

        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r][0], oi[r + 1][0], ii[r + 1][0], ii[r][0]
            tris.append((a, b, c2)); uvs.append(((0.00, va), (0.00, vb), (0.03, vb))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((0.00, va), (0.03, vb), (0.03, va))); sflags.append(False)

        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r + 1][C - 1], oi[r][C - 1], ii[r][C - 1], ii[r + 1][C - 1]
            tris.append((a, b, c2)); uvs.append(((1.00, vb), (1.00, va), (0.97, va))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((1.00, vb), (0.97, va), (0.97, vb))); sflags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)


# ---------------------------------------------------------------------------
# Cram Yearn UV Atlas Layout (>=14px Inter-Island Gutters)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top-left (u: 0.00..0.52, v: 0.66..1.00): Helm head, giant fists
    add_rect("head", "helm_head", 0.00, 0.66, 0.24, 1.00)
    add_rect("fist_L", "anvil_fist", 0.24, 0.66, 0.38, 1.00, {"side": -1})
    add_rect("fist_R", "anvil_fist", 0.38, 0.66, 0.52, 1.00, {"side": +1})

    # Top-right (u: 0.52..1.00, v: 0.66..1.00): Hero glowing cyan orb, 6 lightning bolts, 5 belt spare orbs
    add_rect("orb_hero", "cyan_plasma_orb", 0.52, 0.66, 0.74, 1.00)
    for i, r in enumerate(build_grid_rects("bolt", "cyan_lightning", 6, 3, 2, 0.74, 0.82, 1.00, 1.00, pad=pad)):
        atlas[f"bolt_{i}"] = r
    for i, r in enumerate(build_grid_rects("orb_belt", "cyan_spare_orb", 5, 5, 1, 0.74, 0.66, 1.00, 0.82, pad=0.0068)):
        atlas[f"orb_belt_{i}"] = r

    # Middle-left (u: 0.00..0.56, v: 0.34..0.66): Torso, traps/delts/lats/elbows, thighs/calves/feet
    add_rect("torso", "crimson_skin", 0.00, 0.48, 0.18, 0.66)
    for i, r in enumerate(build_grid_rects("muscle", "crimson_skin", 8, 4, 2, 0.18, 0.48, 0.56, 0.66, pad=pad)):
        atlas[f"muscle_{i}"] = r
    for i, r in enumerate(build_grid_rects("limb_big", "crimson_skin", 8, 4, 2, 0.00, 0.34, 0.56, 0.48, pad=pad)):
        atlas[f"limb_big_{i}"] = r

    # Middle-right (u: 0.56..1.00, v: 0.34..0.66): Bandage wraps, waist sash, loin flap, back capelet
    add_rect("wrap_L", "linen_bandage", 0.56, 0.50, 0.78, 0.66)
    add_rect("wrap_R", "linen_bandage", 0.78, 0.50, 1.00, 0.66)
    add_rect("waist_sash", "linen_bandage", 0.56, 0.34, 0.76, 0.50)
    add_rect("loin_flap", "linen_cloth", 0.76, 0.34, 0.88, 0.50)
    add_rect("back_cape", "linen_cloth", 0.88, 0.34, 1.00, 0.50)

    # Bottom-left (u: 0.00..0.50, v: 0.00..0.34): Tiny lower assist arms, hands/fingers, 5 belt straps
    for i, r in enumerate(build_grid_rects("larm_part", "crimson_skin", 10, 5, 2, 0.00, 0.16, 0.50, 0.34, pad=pad)):
        atlas[f"larm_part_{i}"] = r
    for i, r in enumerate(build_grid_rects("strap", "linen_strap", 5, 5, 1, 0.00, 0.00, 0.50, 0.16, pad=pad)):
        atlas[f"strap_{i}"] = r

    # Bottom-right (u: 0.50..1.00, v: 0.00..0.34): Open hinged cast-iron spherical orb-locket
    add_rect("locket_rim", "iron_locket", 0.50, 0.17, 0.76, 0.34)
    add_rect("locket_bowl", "iron_locket_glow", 0.76, 0.17, 1.00, 0.34)
    add_rect("locket_lid", "iron_locket_lid", 0.50, 0.00, 0.78, 0.17)
    add_rect("locket_hinge", "iron_locket", 0.78, 0.00, 1.00, 0.17)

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
# Cram Yearn Sculpt Assembly (v2 Polished — Zero Self-Crossings & Zero Opposing Normals!)
# ---------------------------------------------------------------------------
def build_cram_yearn_mesh():
    mb = MeshBuilder()
    atlas = build_atlas_layout()

    # =========================================================================
    # 1. SQUAT MUSCULAR TORSO & MASSIVE HUNCHED TRAPEZIUS / DELTOID / LAT / ELBOW BOULDERS
    # =========================================================================
    torso_pts = [
        (0.0,  0.035, 0.175),
        (0.0,  0.030, 0.275),
        (0.0,  0.025, 0.435),
        (0.0,  0.045, 0.585),
        (0.0,  0.065, 0.675),
    ]
    torso_r = [0.165, 0.205, 0.228, 0.235, 0.185]
    torso_asp = [(1.12, 0.88), (1.16, 0.92), (1.20, 0.96), (1.24, 0.95), (1.18, 0.90)]
    mb.add_tube("torso", "crimson_skin", torso_pts, torso_r, segs=9, rect=atlas["torso"],
                aspect_list=torso_asp, cap_scale=0.30, ref_up=(1.0, 0.0, 0.0))

    # Massive bulbous upper shoulder traps, outer deltoids, back lats & muscular elbow boulders!
    # Separate elbow boulders eliminate sharp thick-tube bends -> 0 self-crossings, 0 opposing normals!
    muscle_specs = [
        ("trap_L",  (-0.155,  0.045, 0.705), 0.145, (1.18, 0.95, 0.88), (0.12,  0.22,  0.15)),
        ("trap_R",  ( 0.155,  0.045, 0.705), 0.145, (1.18, 0.95, 0.88), (0.12, -0.22, -0.15)),
        ("delt_L",  (-0.335,  0.015, 0.625), 0.150, (1.12, 0.94, 0.94), (0.08,  0.34,  0.18)),
        ("delt_R",  ( 0.335,  0.015, 0.625), 0.150, (1.12, 0.94, 0.94), (0.08, -0.34, -0.18)),
        ("lat_L",   (-0.140,  0.175, 0.540), 0.135, (1.05, 0.82, 1.15), (-0.10, 0.15,  0.10)),
        ("lat_R",   ( 0.140,  0.175, 0.540), 0.135, (1.05, 0.82, 1.15), (-0.10,-0.15, -0.10)),
        ("elbow_L", (-0.425, -0.045, 0.478), 0.118, (1.08, 1.02, 1.00), (0.0,   0.0,   0.0)),
        ("elbow_R", ( 0.425, -0.045, 0.478), 0.118, (1.08, 1.02, 1.00), (0.0,   0.0,   0.0)),
    ]
    for idx, (mname, mc, mr, ms, mrot) in enumerate(muscle_specs):
        mb.add_sphere(mname, "crimson_skin", center=mc, radius=mr, segs=7, rings=4,
                      rect=atlas[f"muscle_{idx}"], scale_xyz=ms, rot_euler=mrot)

    # =========================================================================
    # 2. COMPACT FLAT-TOPPED HELM HEAD WITH GLOWING CYAN "T" VISOR
    # =========================================================================
    def helm_deform(p: Vector) -> Vector:
        z = p.z
        if z > 0.068:
            z = 0.068 + (z - 0.068) * 0.18
        chin = 1.0 - 0.26 * max(0.0, -z / 0.105)
        return Vector((p.x * chin, p.y * chin, z))

    mb.add_sphere("head", "helm_head", center=(0.0, -0.095, 0.668), radius=1.0,
                  segs=10, rings=5, rect=atlas["head"],
                  scale_xyz=(0.110, 0.104, 0.105), rot_euler=(math.radians(-12.0), 0.0, 0.0),
                  deform_fn=helm_deform, front_minus_y=True)

    # =========================================================================
    # 3. TWO GIGANTIC UPPER ARMS, LINEN BANDAGE FOREARMS & FLAT ANVIL CLAP-FISTS
    # =========================================================================
    for s_idx, side in enumerate((-1, +1)):
        sname = "L" if side < 0 else "R"
        # Clean straight-ish bicep tube connecting deltoid boulder straight into elbow boulder!
        uarm_pts = [
            (side * 0.340,  0.010, 0.605),
            (side * 0.405, -0.018, 0.542),
            (side * 0.425, -0.045, 0.482),
        ]
        uarm_r = [0.118, 0.116, 0.108]
        mb.add_tube(f"uarm_{sname}", "crimson_skin", uarm_pts, uarm_r, segs=7,
                    rect=atlas[f"limb_big_{s_idx}"], cap_scale=0.25, ref_up=(0.0, 1.0, 0.0))

        # Thick weathered off-white cloth-bandaged forearm sweeping cleanly from elbow to mallet-fist!
        wrap_pts = [
            (side * 0.405, -0.075, 0.478),
            (side * 0.348, -0.122, 0.486),
            (side * 0.292, -0.165, 0.494),
            (side * 0.242, -0.198, 0.500),
            (side * 0.202, -0.216, 0.504),
        ]
        wrap_r = [0.115, 0.122, 0.114, 0.120, 0.110]
        mb.add_tube(f"wrap_{sname}", "linen_bandage", wrap_pts, wrap_r, segs=8,
                    rect=atlas[f"wrap_{sname}"], cap_scale=0.18, ref_up=(0.0, 0.0, 1.0))

        # MASSIVE FLAT-FACED ANVIL CLAP-FISTS slightly angled open toward -Y camera so flat faces & orb shine!
        def make_fist_deform(sd: int):
            def fist_deform(p: Vector) -> Vector:
                inner_coord = -sd * p.x
                x_val = p.x
                if inner_coord > 0.032:
                    flat_c = 0.032 + (inner_coord - 0.032) * 0.12
                    x_val = -sd * flat_c
                top_flare = 1.0 + 0.18 * max(0.0, p.z / 0.148)
                return Vector((x_val, p.y * top_flare, p.z))
            return fist_deform

        mb.add_sphere(f"fist_{sname}", "anvil_fist",
                      center=(side * 0.152, -0.228, 0.508), radius=1.0,
                      segs=9, rings=5, rect=atlas[f"fist_{sname}"],
                      scale_xyz=(0.096, 0.126, 0.148),
                      rot_euler=(0.0, side * math.radians(-8.0), side * math.radians(-14.0)),
                      deform_fn=make_fist_deform(side))

    # =========================================================================
    # 4. GLOWING CYAN PLASMA ORB & 6 RAZOR-SHARP JAGGED CYAN LIGHTNING ARCS
    # =========================================================================
    orb_center = Vector((0.0, -0.232, 0.508))
    orb_R = 0.086
    mb.add_sphere("orb_hero", "cyan_plasma_orb", center=orb_center, radius=orb_R,
                  segs=10, rings=5, rect=atlas["orb_hero"], front_minus_y=True)

    # 6 crisp, slimmer, flat-shaded electric lightning arcs bridging BOTH fists into orb_hero!
    # Flat shading (`smooth=False`) guarantees 0 opposing corner normals on sharp electric zigs!
    bolt_defs = [
        (-1, 0.592, 0.556, -0.032,  0.020, -0.010),
        (-1, 0.510, 0.508, -0.048, -0.015,  0.016),
        (-1, 0.424, 0.456, -0.032,  0.015, -0.014),
        (+1, 0.592, 0.556, -0.032, -0.014,  0.018),
        (+1, 0.510, 0.508, -0.048,  0.016, -0.015),
        (+1, 0.424, 0.456, -0.032, -0.014,  0.014),
    ]
    for b_idx, (sd, zf, zo, yoff, z1, z2) in enumerate(bolt_defs):
        p0 = Vector((sd * 0.128, orb_center.y + yoff * 0.65, zf))
        p3 = Vector((sd * 0.052, orb_center.y + yoff * 0.40, zo))
        p1 = p0.lerp(p3, 0.34) + Vector((0.0, yoff * 0.45, z1))
        p2 = p0.lerp(p3, 0.68) + Vector((0.0, yoff * 0.25, z2))
        mb.add_tube(f"bolt_{b_idx}", "cyan_lightning", [p0, p1, p2, p3],
                    [0.0052, 0.0068, 0.0058, 0.0050], segs=4,
                    rect=atlas[f"bolt_{b_idx}"], smooth=False, cap_scale=0.20, ref_up=(0.0, 0.0, 1.0))

    # =========================================================================
    # 5. TWO TINY LOWER ASSIST ARMS + HANDS HOLDING OPEN HINGED CAST-IRON ORB-LOCKET
    # =========================================================================
    locket_c = Vector((0.0, -0.258, 0.285))
    locket_R = 0.088

    loc_M = 12
    locket_ring = [
        (locket_c.x + locket_R * math.cos(2.0 * math.pi * i / loc_M),
         locket_c.y + locket_R * math.sin(2.0 * math.pi * i / loc_M),
         locket_c.z)
        for i in range(loc_M)
    ]
    locket_prof = [
        ( 0.020,  0.022),
        ( 0.020, -0.025),
        (-0.012, -0.025),
        (-0.012,  0.022),
    ]
    mb.add_closed_loop_tube("locket_rim", "iron_locket", locket_ring, locket_prof,
                            rect=atlas["locket_rim"], smooth_bands=[True, False, True, False])

    def bowl_deform(p: Vector) -> Vector:
        rho = math.hypot(p.x, p.y) / 0.082
        if p.z >= 0.0:
            return Vector((p.x, p.y, -0.012 + 0.015 * (rho * rho)))
        return Vector((p.x, p.y, p.z * 1.05 - 0.005))

    mb.add_sphere("locket_bowl", "iron_locket_glow",
                  center=(locket_c.x, locket_c.y, locket_c.z - 0.012), radius=1.0,
                  segs=8, rings=3, rect=atlas["locket_bowl"],
                  scale_xyz=(0.086, 0.086, 0.025), deform_fn=bowl_deform)

    hinge_pts = [
        (-0.036, locket_c.y + locket_R + 0.012, locket_c.z + 0.022),
        ( 0.036, locket_c.y + locket_R + 0.012, locket_c.z + 0.022),
    ]
    mb.add_tube("locket_hinge", "iron_locket", hinge_pts, [0.015, 0.015], segs=6,
                rect=atlas["locket_hinge"], cap_scale=0.15, flat_caps=True, ref_up=(0.0, 0.0, 1.0))

    # Open Hinged Upper Cast-Iron Dome Lid: shallow saucer tilted open backward (~48°) so
    # its dark concave cup interior opens gracefully upward toward the glowing cyan orb!
    lid_center = Vector((0.0, locket_c.y + 0.068, locket_c.z + 0.072))

    def lid_cup_deform(p: Vector) -> Vector:
        # Concave saucer facing +Z (tilted forward toward -Y by rot_x = -46 deg!)
        rho = math.hypot(p.x, p.y) / 0.092
        if p.z >= 0.0:
            return Vector((p.x, p.y, -0.010 + 0.016 * (rho * rho)))
        return Vector((p.x, p.y, p.z * 1.15 - 0.008))

    mb.add_sphere("locket_lid", "iron_locket_lid", center=lid_center, radius=1.0,
                  segs=10, rings=4, rect=atlas["locket_lid"],
                  scale_xyz=(0.092, 0.092, 0.030),
                  rot_euler=(math.radians(-46.0), 0.0, 0.0), deform_fn=lid_cup_deform)

    # Two comically tiny lower crimson assist arms gripping the left & right sides of the iron locket!
    for s_idx, side in enumerate((-1, +1)):
        sname = "L" if side < 0 else "R"
        base_r_idx = s_idx * 5
        la_shld  = Vector((side * 0.215, -0.055, 0.388))
        la_elbow = Vector((side * 0.242, -0.155, 0.296))
        la_wrist = Vector((side * 0.118, locket_c.y - 0.008, locket_c.z - 0.004))

        mb.add_tube(f"larm_{sname}", "crimson_skin",
                    [la_shld, la_elbow, la_wrist],
                    [0.034, 0.028, 0.025], segs=6, rect=atlas[f"larm_part_{base_r_idx}"],
                    cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

        mb.add_sphere(f"lpalm_{sname}", "crimson_skin", center=la_wrist, radius=0.028,
                      segs=6, rings=3, rect=atlas[f"larm_part_{base_r_idx + 1}"],
                      scale_xyz=(1.1, 1.0, 0.9))
        finger_targets = [
            Vector((side * 0.088, locket_c.y - 0.020, locket_c.z + 0.026)),
            Vector((side * 0.082, locket_c.y - 0.048, locket_c.z + 0.002)),
            Vector((side * 0.086, locket_c.y - 0.042, locket_c.z - 0.024)),
        ]
        for f_i, ftgt in enumerate(finger_targets):
            fmid = la_wrist.lerp(ftgt, 0.55) + Vector((side * 0.008, -0.014, 0.004 if f_i == 0 else -0.004))
            mb.add_tube(f"lfinger_{sname}_{f_i}", "crimson_skin", [la_wrist, fmid, ftgt],
                        [0.012, 0.010, 0.0075], segs=4,
                        rect=atlas[f"larm_part_{base_r_idx + 2 + f_i}"], cap_scale=0.35)

    # =========================================================================
    # 6. WAIST SASH, LOINCLOTH FLAP, BROAD BACK SHOULDER CAPELET & 5 BANDOLIER ORBS
    # =========================================================================
    sash_M = 12
    sash_ring = []
    for i in range(sash_M):
        th = 2.0 * math.pi * i / sash_M
        x = 0.236 * math.cos(th)
        y = 0.028 + 0.190 * math.sin(th)
        z = 0.242 + 0.024 * math.sin(th)
        sash_ring.append((x, y, z))
    sash_prof = [(0.026, 0.0), (0.0, 0.048), (-0.022, 0.0), (0.0, -0.046)]
    mb.add_closed_loop_tube("waist_sash", "linen_bandage", sash_ring, sash_prof,
                            rect=atlas["waist_sash"], up_axis=(0.0, -0.10, 1.0))

    # Hanging Weathered Off-White Loincloth Flap
    lf_R, lf_C = 3, 4
    lf_out, lf_in = [], []
    for r_i in range(lf_R):
        t = r_i / (lf_R - 1)
        ro, ri = [], []
        for c_i in range(lf_C):
            u = -1.0 + 2.0 * (c_i / (lf_C - 1))
            w = 0.088 + 0.018 * t
            x = u * w
            y = -0.168 - 0.012 * math.sin(t * math.pi) + 0.014 * (u * u)
            z = 0.215 - 0.132 * t + 0.008 * math.sin(u * 3.0) * t
            p_o = Vector((x, y, z))
            p_i = p_o + Vector((0.0, 0.014, 0.0))
            ro.append(p_o); ri.append(p_i)
        lf_out.append(ro); lf_in.append(ri)
    mb.add_thick_sheet("loin_flap", "linen_cloth", lf_out, lf_in, rect=atlas["loin_flap"])

    # Broad Fluttering Pale-Linen Shoulder Capelet facing clearly toward -Y camera (matching cram_yearn.jpg!)
    cp_R, cp_C = 4, 4
    cp_out, cp_in = [], []
    for r_i in range(cp_R):
        t = r_i / (cp_R - 1)  # 0 anchored inside back of right shoulder, 1 billowing up-left!
        ro, ri = [], []
        for c_i in range(cp_C):
            u = -1.0 + 2.0 * (c_i / (cp_C - 1))  # broad crosswise width facing -Y!
            x = -0.175 - 0.235 * t + 0.088 * u * (0.55 + 0.45 * t)
            y =  0.115 + 0.075 * t + 0.022 * math.sin(u * 2.2 + t * 1.8) * t
            z =  0.665 + 0.155 * (t ** 0.85) + 0.055 * u * (0.35 + 0.65 * t)
            p_o = Vector((x, y, z))
            p_i = p_o + Vector((0.0, 0.016, -0.004))
            ro.append(p_o); ri.append(p_i)
        cp_out.append(ro); cp_in.append(ri)
    mb.add_thick_sheet("back_cape", "linen_cloth", cp_out, cp_in, rect=atlas["back_cape"])

    # 5 Holstered Glossy Cyan-Turquoise Energy Orbs + Smooth Flat-Capped Bandolier Straps on Right Hip!
    belt_orb_angles_deg = [-162.0, -145.5, -129.0, -112.5, -96.0]
    for idx, ang_d in enumerate(belt_orb_angles_deg):
        th = math.radians(ang_d)
        sx_b = 0.256 * math.cos(th)
        sy_b = 0.028 + 0.208 * math.sin(th)
        sz_b = 0.242 + 0.024 * math.sin(th)
        rad_dir = Vector((math.cos(th), math.sin(th), 0.0)).normalized()

        # Glossy spare cyan energy orb (slightly larger & clearly visible along right front hip!)
        mb.add_sphere(f"orb_belt_{idx}", "cyan_spare_orb",
                      center=(sx_b, sy_b, sz_b), radius=0.030, segs=6, rings=3,
                      rect=atlas[f"orb_belt_{idx}"])

        # Clean gentle vertical curved bandolier strap (5 smooth stations, flat caps -> ZERO bend fold!)
        p_c = Vector((sx_b, sy_b, sz_b))
        st_pts = [
            p_c + Vector((0, 0,  0.036)) - rad_dir * 0.012,
            p_c + Vector((0, 0,  0.024)) + rad_dir * 0.020,
            p_c + Vector((0, 0,  0.000)) + rad_dir * 0.028,
            p_c + Vector((0, 0, -0.024)) + rad_dir * 0.020,
            p_c + Vector((0, 0, -0.036)) - rad_dir * 0.012,
        ]
        mb.add_tube(f"strap_{idx}", "linen_strap", st_pts,
                    [0.012, 0.013, 0.014, 0.013, 0.012], segs=4, rect=atlas[f"strap_{idx}"],
                    aspect_list=[(0.38, 1.35)] * 5, smooth=False, cap_scale=0.10, ref_up=rad_dir)

    # =========================================================================
    # 7. SHORT STOCKY BOWED SUMO LEGS (SEPARATE THIGH + CALF TUBES!) & 3-LOBED FEET
    # =========================================================================
    # Separate thigh & calf tubes overlapping cleanly at the sumo knee -> ZERO bend self-crossing!
    for s_idx, side in enumerate((-1, +1)):
        sname = "L" if side < 0 else "R"
        hip_p   = Vector((side * 0.165,  0.022, 0.228))
        knee_p  = Vector((side * 0.275, -0.035, 0.145))
        ankle_p = Vector((side * 0.222, -0.022, 0.042))

        mb.add_tube(f"thigh_{sname}", "crimson_skin",
                    [hip_p, hip_p.lerp(knee_p, 0.5), knee_p],
                    [0.092, 0.084, 0.076], segs=7, rect=atlas[f"limb_big_{2 + s_idx}"],
                    cap_scale=0.35, ref_up=(0.0, 1.0, 0.0))
        mb.add_tube(f"calf_{sname}", "crimson_skin",
                    [knee_p + Vector((0, 0, 0.010)), knee_p.lerp(ankle_p, 0.5), ankle_p],
                    [0.072, 0.068, 0.060], segs=7, rect=atlas[f"limb_big_{4 + s_idx}"],
                    cap_scale=0.30, ref_up=(0.0, 1.0, 0.0))

        def make_foot_deform():
            def foot_deform(p: Vector) -> Vector:
                z_v = p.z * 0.30 if p.z < 0.0 else p.z
                front_w = max(0.0, -p.y / 0.095)
                lobe = 1.0 + 0.10 * front_w * math.cos(p.x / 0.082 * math.pi * 2.5)
                return Vector((p.x, p.y * lobe, z_v))
            return foot_deform

        mb.add_sphere(f"foot_{sname}", "crimson_skin",
                      center=(side * 0.230, -0.048, 0.018), radius=1.0,
                      segs=8, rings=4, rect=atlas[f"limb_big_{6 + s_idx}"],
                      scale_xyz=(0.082, 0.100, 0.060),
                      rot_euler=(0.0, 0.0, side * math.radians(-18.0)),
                      deform_fn=make_foot_deform())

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
    albedo = np.full((S, S, 3), [0.20, 0.05, 0.07], dtype=np.float32)
    orm    = np.full((S, S, 3), [1.0, 0.52, 0.0], dtype=np.float32)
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
        seed = 200 + idx_r * 19
        n_lo = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_mid = value_noise_2d(U, V, 14.0, 14.0, seed=seed + 5)
        n_hi = value_noise_2d(U, V, 34.0, 34.0, seed=seed + 9)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.48, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role in ("crimson_skin", "anvil_fist", "helm_head"):
            # Deep, rich, moody wine-oxblood / dark burgundy muscular leather hide (exact cram_yearn.jpg luma!)
            deep = np.array([0.09, 0.02, 0.03], dtype=np.float32)
            mid  = np.array([0.24, 0.05, 0.08], dtype=np.float32)
            hi   = np.array([0.40, 0.10, 0.14], dtype=np.float32)

            pores = n_mid * 0.52 + n_hi * 0.48
            t_c = np.clip(0.18 + 0.46 * n_lo + 0.32 * pores, 0.0, 1.0)
            col = np.where(
                t_c[:, :, None] < 0.5,
                deep[None, None, :] * (1 - 2 * t_c[:, :, None]) + mid[None, None, :] * (2 * t_c[:, :, None]),
                mid[None, None, :] * (2 - 2 * t_c[:, :, None]) + hi[None, None, :] * (2 * t_c[:, :, None] - 1),
            )
            ao  = np.clip(0.76 + 0.24 * n_lo - 0.14 * (1 - pores), 0.48, 1.0)
            rgh = np.clip(0.38 + 0.20 * (1 - pores) + 0.08 * n_hi, 0.30, 0.68)
            hgt = 0.50 + 0.14 * n_mid + 0.10 * n_hi

            if role == "anvil_fist":
                # Cyan rim bounce-light on flat inner anvil faces facing the glowing plasma orb!
                sd = rect.meta.get("side", -1)
                du = np.minimum(U, 1.0 - U) if sd < 0 else np.abs(U - 0.50)
                dv = np.abs(V - 0.50)
                face_dist = np.hypot(du * 4.0, dv * 2.4)
                cyan_rim = np.clip(1.0 - face_dist, 0.0, 1.0) ** 1.5
                cyan_bounce = np.array([0.12, 0.78, 0.86], dtype=np.float32)
                col = col * (1.0 - 0.42 * cyan_rim[:, :, None]) + cyan_bounce[None, None, :] * (0.42 * cyan_rim[:, :, None])
                emi = cyan_bounce[None, None, :] * (0.34 * (cyan_rim[:, :, None] ** 1.4))

            elif role == "helm_head":
                crown_edge = np.exp(-((V - 0.74) / 0.035) ** 2)
                col = col * (1.0 + 0.22 * crown_edge[:, :, None])

                du = np.abs(U - 0.50)
                d_hbar = np.maximum(du - 0.088, np.abs(V - 0.595) - 0.025)
                d_vbar = np.maximum(du - 0.019, np.abs(V - 0.475) - 0.120)
                d_T = np.minimum(d_hbar, d_vbar)

                bezel = np.clip(1.0 - np.maximum(0.0, d_T - 0.008) / 0.024, 0.0, 1.0)
                visor = np.clip(1.0 - np.maximum(0.0, d_T) / 0.010, 0.0, 1.0)
                core  = np.clip(1.0 - np.maximum(0.0, d_T + 0.008) / 0.012, 0.0, 1.0)

                dark_bezel = np.array([0.04, 0.01, 0.02], dtype=np.float32)
                cyan_glow  = np.array([0.12, 0.94, 1.00], dtype=np.float32)
                white_core = np.array([0.86, 1.00, 1.00], dtype=np.float32)

                col = col * (1.0 - 0.88 * bezel[:, :, None]) + dark_bezel[None, None, :] * (0.88 * bezel[:, :, None])
                v_col = cyan_glow[None, None, :] * (1.0 - 0.55 * core[:, :, None]) + white_core[None, None, :] * (0.55 * core[:, :, None])
                col = col * (1.0 - visor[:, :, None]) + v_col * visor[:, :, None]
                emi = v_col * (visor[:, :, None] * 0.98)
                rgh = np.where(visor > 0.3, 0.16, rgh)
                hgt = hgt - 0.28 * bezel + 0.06 * visor

        elif role in ("linen_bandage", "linen_cloth", "linen_strap"):
            # Weathered dusty ash-parchment / dirty linen wraps (NO gingham grid, layered diagonal wrap folds!)
            deep = np.array([0.24, 0.23, 0.22], dtype=np.float32)
            mid  = np.array([0.46, 0.44, 0.41], dtype=np.float32)
            hi   = np.array([0.62, 0.60, 0.56], dtype=np.float32)

            # Subtle fine organic woven linen grain (no coarse plaid!)
            fine_grain = 0.5 + 0.25 * n_hi + 0.25 * np.sin(V * math.pi * 110.0)
            if role == "linen_bandage":
                # Layered diagonal cloth bandage wrap bands (running diagonally across forearm V!)
                phase = (V * 5.5 + U * 0.85 + 0.18 * n_lo) % 1.0
                # Sawtooth layered cloth overlap profile (sharp dark tuck edge, smooth fabric face!)
                layer = np.clip(phase / 0.86, 0.0, 1.0)
                tuck  = np.clip((phase - 0.86) / 0.14, 0.0, 1.0)
                strip_h = layer * (1.0 - 0.78 * tuck)
                t_w = np.clip(0.18 + 0.52 * strip_h + 0.22 * n_lo + 0.08 * fine_grain, 0.0, 1.0)
                ao  = np.clip(0.45 + 0.55 * strip_h, 0.38, 1.0)
                hgt = 0.38 + 0.34 * strip_h + 0.05 * n_hi
            else:
                folds = 0.5 + 0.5 * np.sin(U * math.pi * 6.0 + n_lo * 2.4)
                t_w = np.clip(0.24 + 0.38 * folds + 0.28 * n_lo + 0.08 * fine_grain, 0.0, 1.0)
                ao  = np.clip(0.64 + 0.36 * folds, 0.46, 1.0)
                hgt = 0.46 + 0.16 * folds + 0.06 * n_hi

            col = np.where(
                t_w[:, :, None] < 0.5,
                deep[None, None, :] * (1 - 2 * t_w[:, :, None]) + mid[None, None, :] * (2 * t_w[:, :, None]),
                mid[None, None, :] * (2 - 2 * t_w[:, :, None]) + hi[None, None, :] * (2 * t_w[:, :, None] - 1),
            )
            col *= (0.94 + 0.10 * fine_grain[:, :, None])
            rgh = np.clip(0.88 + 0.08 * n_hi, 0.82, 0.96)

        elif role == "cyan_plasma_orb":
            # Deep radiant turquoise-cyan swirling plasma orb (smooth nebular cloud, NO zebra stripes!)
            plasma = 0.55 * n_lo + 0.30 * n_mid + 0.15 * n_hi
            d_front = np.hypot((U - 0.50) * 2.5, (V - 0.50) * 2.3)
            core = np.clip(1.0 - d_front * 0.90, 0.0, 1.0) ** 1.45

            c_edge = np.array([0.00, 0.48, 0.66], dtype=np.float32)
            c_mid  = np.array([0.08, 0.86, 0.96], dtype=np.float32)
            c_hot  = np.array([0.88, 1.00, 1.00], dtype=np.float32)

            t_o = np.clip(0.20 + 0.35 * plasma + 0.55 * core, 0.0, 1.0)
            col = np.where(
                t_o[:, :, None] < 0.55,
                c_edge[None, None, :] * (1 - t_o[:, :, None] / 0.55) + c_mid[None, None, :] * (t_o[:, :, None] / 0.55),
                c_mid[None, None, :] * (1 - (t_o[:, :, None] - 0.55) / 0.45) + c_hot[None, None, :] * ((t_o[:, :, None] - 0.55) / 0.45),
            )
            emi = np.clip(col * (0.62 + 0.38 * core[:, :, None]), 0.0, 1.0)
            ao[:]  = 1.0
            rgh[:] = 0.16
            hgt = 0.50 + 0.08 * plasma

        elif role == "cyan_lightning":
            c_arc = np.array([0.45, 0.98, 1.00], dtype=np.float32)
            c_hot = np.array([0.96, 1.00, 1.00], dtype=np.float32)
            t_l = np.clip(0.40 + 0.60 * n_mid, 0.0, 1.0)
            col = c_arc[None, None, :] * (1 - t_l[:, :, None]) + c_hot[None, None, :] * t_l[:, :, None]
            emi = col * 1.0
            ao[:]  = 1.0
            rgh[:] = 0.14

        elif role == "cyan_spare_orb":
            c_deep = np.array([0.01, 0.32, 0.38], dtype=np.float32)
            c_teal = np.array([0.06, 0.76, 0.82], dtype=np.float32)
            c_spec = np.array([0.78, 0.99, 1.00], dtype=np.float32)
            hi_spot = np.exp(-(((U - 0.45) / 0.22) ** 2 + ((V - 0.68) / 0.18) ** 2))
            t_s = np.clip(0.32 + 0.42 * V + 0.24 * n_lo, 0.0, 1.0)
            col = c_deep[None, None, :] * (1 - t_s[:, :, None]) + c_teal[None, None, :] * t_s[:, :, None]
            col = col * (1 - 0.70 * hi_spot[:, :, None]) + c_spec[None, None, :] * (0.70 * hi_spot[:, :, None])
            emi = col * (0.34 + 0.32 * hi_spot[:, :, None])
            ao[:]  = 1.0
            rgh[:] = 0.14
            met[:] = 0.08

        elif role in ("iron_locket", "iron_locket_glow", "iron_locket_lid"):
            iron_dk = np.array([0.14, 0.15, 0.17], dtype=np.float32)
            iron_md = np.array([0.32, 0.33, 0.35], dtype=np.float32)
            rust    = np.array([0.34, 0.24, 0.14], dtype=np.float32)
            t_i = np.clip(0.28 + 0.44 * n_lo + 0.22 * n_mid, 0.0, 1.0)
            rust_m = np.clip((n_lo * 0.6 + n_hi * 0.5 - 0.58) * 2.4, 0.0, 0.52)
            col = iron_dk[None, None, :] * (1 - t_i[:, :, None]) + iron_md[None, None, :] * t_i[:, :, None]
            col = col * (1 - rust_m[:, :, None]) + rust[None, None, :] * rust_m[:, :, None]
            if role in ("iron_locket_glow", "iron_locket_lid"):
                # Subtle cyan glow ONLY on top concave bowl interior (V > 0.58), dark iron outer shell!
                glow_m = np.clip((V - 0.58) / 0.42, 0.0, 1.0)
                c_ref = np.array([0.12, 0.72, 0.80], dtype=np.float32)
                fac = 0.38 if role == "iron_locket_glow" else 0.28
                col = col * (1 - fac * glow_m[:, :, None]) + c_ref[None, None, :] * (fac * glow_m[:, :, None])
                emi = c_ref[None, None, :] * (0.18 * glow_m[:, :, None])
            met = np.clip(0.78 - 0.45 * rust_m, 0.25, 0.84)
            rgh = np.clip(0.42 + 0.30 * rust_m + 0.08 * n_hi, 0.30, 0.82)
            ao  = np.clip(0.84 - 0.20 * rust_m, 0.55, 1.0)
            hgt = 0.50 + 0.10 * n_mid + 0.06 * n_hi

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
    normal = height_to_normal(h_dil, strength=2.8)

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
    nrm_node.inputs["Strength"].default_value = 0.88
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

    world = bpy.data.worlds.new("CramYearn_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.45, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.44)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.15, 2.00), t, 160.0, 1.6, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.85, -1.90, 1.40), t, 122.0, 1.8, (0.95, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.96, 0.97))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  98.0, 1.5, (0.94, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.19, 0.18, 0.20), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="cram_yearn_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.44))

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

    im_3q = render_view("matched_3q", (-0.68, -1.68, 0.72), (0.0, -0.02, 0.44), lens=50.0)
    im_front = render_view("front", (0.0, -1.85, 0.48), (0.0, 0.0, 0.44), lens=50.0)
    im_back_3q = render_view("side_back", (1.15, 1.48, 0.66), (0.0, 0.0, 0.44), lens=50.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "cram_yearn":
            orig_obj = o
            orig_obj.name = "orig_cram_yearn"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.66
    HERO_SCALE = SHELF_MAX_M
    X_SEP = 0.36
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.85, 0.06), color_rgb=(0.21, 0.19, 0.22), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.2, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.2, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(44, 14, 20), outline=(56, 224, 238))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 252, 254), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (cram_yearn.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 14, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(58, 16, 26))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(56, 226, 240), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Cram Yearn (cram_yearn, Gallery #553, Two Player) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 252, 254), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(226, 214, 220), font=f_sub,
    )

    row_meta = [
        ("COLOR", (128, 28, 46), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 252, 254, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(50, 18, 26))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 250, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(56, 200, 216), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly four-armed orb-crusher mesh (v2 polished)...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_cram_yearn_mesh()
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
        "gallery_id": 553,
        "home": "island-gamepad",
        "collection": "Tiny Titans",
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
