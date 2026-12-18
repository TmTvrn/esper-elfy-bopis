#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dune Riddle (dune_riddle, Gallery #532, Wind-up Wonders / island-windup)

Desert-nomad hooded sand-sifter oracle from `scenery/loop.glb` (`max_m = 0.674`):
  - Hunched, striding baked-sandstone / cracked-mud desert timekeeper presented in iconic
    right-facing (+X) profile on the shelf (-Y Blender / +Z glTF display front) matching
    `casting/refs/dune_riddle.jpg` and the exact `scenery/loop.glb` shelf footprint
  - Broad, overhanging horseshoe-crab / trilobite terracotta-ochre carapace brow jutting
    forward from a thick ridged neck, shading two bright glowing golden-white eyes and a
    curtain of 7 drooping sandstone beard tendrils
  - Rounded cracked-terracotta dome shell / gourd hump rising from the upper back beneath
    a pointed dusty-indigo cowl hood, sleek draped shoulder collar, billowing multi-tailed
    tattered indigo-slate cloak with warm desert-sand frayed hems, and ragged loin tunic
  - Braided hemp rope belt holding 4 plump dusty-burlap tied sand-pouches
  - Lean cracked-clay limbs with spiraling indigo cloth shin puttees planted on two wide,
    4-toed splayed desert-walker paddle feet grounded solidly on Z = 0.000
  - Outstretched bony 3-fingered hands gripping a circular dark weathered-iron & brass-mesh
    prospector's sand sieve filled with glowing golden sand
  - Two slender, sweeping, luminous golden-amber sand-stream ribbons rising from the sieve
    bed, arcing high over the hooded brow and looping in a graceful 3D figure-8 / infinity
    curve behind the billowing tattered cloak

Technical Contract:
  - Target budget: ~1,800–2,800 tris (massive ~65–70% reduction from 7,502 raw loop.glb tris!)
  - 1 OPAQUE PBR material (M_DuneRiddle), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "dune_riddle"
  - Extras: {"model": "dune_riddle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dune_riddle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dune_riddle.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "dune_riddle"
ASSET_NAME = "dune_riddle"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DuneRiddle"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 7502
ORIG_DIMS_BLENDER = [0.9866, 0.62972, 1.0]
SHELF_MAX_M = 0.674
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
                   smooth: bool = True, deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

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
                th = 2.0 * math.pi * s / segs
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
                tris.append((ra[s], rb[s1], ra[s1]))
                uvs.append(((u0_s, va), (u1_s, vb), (u1_s, va)))

        rl = ring_indices[-1]
        v_rl = 1.0 / rings
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s = s / segs
            u1_s = (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((rl[s], idx_bot, rl[s1]))
            uvs.append(((u0_s, v_rl), (um, 0.0), (u1_s, v_rl)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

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
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                sflags.append(sm)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                sflags.append(sm)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

    def add_thick_sheet(self, name: str, role: str, outer_grid: list[list[Vector]],
                        inner_grid: list[list[Vector]], rect: AtlasRect, smooth: bool = True):
        """
        Watertight thick organic curved cloth sheet from two matching (R x C) grids.
        Outer & inner cloth surfaces use `smooth`; 4 sharp perimeter edges are strictly
        FLAT-SHADED (`False`) so vertex normals NEVER fold backward across thin rims!
        """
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

        # Outer surface (u: 0.04 -> 0.48, v: 0.04 -> 0.96)
        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua = 0.04 + 0.44 * (c / (C - 1))
                ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = oi[r][c], oi[r][c + 1], oi[r + 1][c + 1], oi[r + 1][c]
                tris.append((a, b, d))
                uvs.append(((ua, va), (ub, va), (ub, vb)))
                sflags.append(smooth)
                tris.append((a, d, e))
                uvs.append(((ua, va), (ub, vb), (ua, vb)))
                sflags.append(smooth)

        # Inner surface (reversed winding; u: 0.52 -> 0.96, v: 0.04 -> 0.96)
        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            for c in range(C - 1):
                ua = 0.52 + 0.44 * (c / (C - 1))
                ub = 0.52 + 0.44 * ((c + 1) / (C - 1))
                a, b, d, e = ii[r][c], ii[r][c + 1], ii[r + 1][c + 1], ii[r + 1][c]
                tris.append((a, d, b))
                uvs.append(((ua, va), (ub, vb), (ub, va)))
                sflags.append(smooth)
                tris.append((a, e, d))
                uvs.append(((ua, va), (ua, vb), (ub, vb)))
                sflags.append(smooth)

        # 4 strictly disjoint flat-shaded perimeter rims (zero UV overlap & zero opposing normals!)
        # Top rim (r=0): u in [0.04..0.48], v in [0.00..0.03]
        for c in range(C - 1):
            ua = 0.04 + 0.44 * (c / (C - 1))
            ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[0][c + 1], oi[0][c], ii[0][c], ii[0][c + 1]
            tris.append((a, b, c2)); uvs.append(((ub, 0.00), (ua, 0.00), (ua, 0.03))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ub, 0.00), (ua, 0.03), (ub, 0.03))); sflags.append(False)

        # Bottom rim (r=R-1): u in [0.04..0.48], v in [0.97..1.00]
        for c in range(C - 1):
            ua = 0.04 + 0.44 * (c / (C - 1))
            ub = 0.04 + 0.44 * ((c + 1) / (C - 1))
            a, b, c2, d2 = oi[R - 1][c], oi[R - 1][c + 1], ii[R - 1][c + 1], ii[R - 1][c]
            tris.append((a, b, c2)); uvs.append(((ua, 1.00), (ub, 1.00), (ub, 0.97))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((ua, 1.00), (ub, 0.97), (ua, 0.97))); sflags.append(False)

        # Left rim (c=0): u in [0.00..0.03], v in [0.04..0.96]
        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r][0], oi[r + 1][0], ii[r + 1][0], ii[r][0]
            tris.append((a, b, c2)); uvs.append(((0.00, va), (0.00, vb), (0.03, vb))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((0.00, va), (0.03, vb), (0.03, va))); sflags.append(False)

        # Right rim (c=C-1): u in [0.97..1.00], v in [0.04..0.96]
        for r in range(R - 1):
            va = 0.04 + 0.92 * (r / (R - 1))
            vb = 0.04 + 0.92 * ((r + 1) / (R - 1))
            a, b, c2, d2 = oi[r + 1][C - 1], oi[r][C - 1], ii[r][C - 1], ii[r + 1][C - 1]
            tris.append((a, b, c2)); uvs.append(((1.00, vb), (1.00, va), (0.97, va))); sflags.append(False)
            tris.append((a, c2, d2)); uvs.append(((1.00, vb), (0.97, va), (0.97, vb))); sflags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)


# ---------------------------------------------------------------------------
# Spline Helper
# ---------------------------------------------------------------------------
def sample_catmull_rom(ctrl_pts: list, samples: int) -> list[Vector]:
    P = [Vector(p) for p in ctrl_pts]
    ext = [P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])]
    n_seg = len(P) - 1
    out = []
    for k in range(samples):
        u = (k / (samples - 1)) * n_seg
        i = min(n_seg - 1, int(math.floor(u)))
        t = u - i
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        t2 = t * t
        t3 = t2 * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return out


# ---------------------------------------------------------------------------
# Dune Riddle Sculpt Assembly
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070  # >=14.3px gutter on 1024x1024 for zero bleed with 6px dilation
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top band (v: 0.66..1.00): Indigo weathered fabrics
    add_rect("cloak_main", "indigo_cloak", 0.00, 0.66, 0.28, 1.00, {"tattered": True})
    for i, r in enumerate(build_grid_rects("cloak_tail", "indigo_cloak", 5, 2, 3, 0.28, 0.66, 0.48, 1.00, pad=pad,
                                           meta_fn=lambda idx: {"tattered": True, "tail": idx})):
        atlas[f"cloak_tail_{i}"] = r
    add_rect("hood", "indigo_hood", 0.48, 0.66, 0.72, 1.00)
    add_rect("shawl", "indigo_shawl", 0.72, 0.83, 0.88, 1.00)
    add_rect("tunic", "indigo_tunic", 0.72, 0.66, 0.88, 0.83, {"tattered": True})
    for i, r in enumerate(build_grid_rects("puttee", "indigo_puttee", 2, 1, 2, 0.88, 0.66, 1.00, 1.00, pad=pad)):
        atlas[f"puttee_{i}"] = r

    # Middle-left band (u: 0.00..0.52, v: 0.34..0.66): Carapace, hump, torso, neck, jaw, eyes, tendrils
    add_rect("carapace", "terracotta_carapace", 0.00, 0.50, 0.22, 0.66)
    add_rect("back_hump", "terracotta_hump", 0.22, 0.50, 0.38, 0.66)
    add_rect("torso", "clay_torso", 0.00, 0.34, 0.22, 0.50)
    add_rect("neck", "clay_skin", 0.22, 0.42, 0.38, 0.50)
    add_rect("jaw_shadow", "dark_jaw", 0.22, 0.34, 0.38, 0.42)
    for i, r in enumerate(build_grid_rects("eye", "glowing_eye", 2, 2, 1, 0.38, 0.54, 0.52, 0.66, pad=pad)):
        atlas[f"eye_{i}"] = r
    for i, r in enumerate(build_grid_rects("tendril", "sand_tendril", 7, 4, 2, 0.38, 0.34, 0.52, 0.54, pad=0.0068)):
        atlas[f"tendril_{i}"] = r

    # Middle-right band (u: 0.52..1.00, v: 0.34..0.66): Sieve & golden sand ribbons
    add_rect("sieve_rim", "iron_sieve", 0.52, 0.50, 0.78, 0.66)
    add_rect("sieve_mesh", "brass_sand_bed", 0.78, 0.50, 1.00, 0.66)
    add_rect("ribbon_main", "gold_sand_ribbon", 0.52, 0.34, 0.78, 0.50, {"primary": True})
    add_rect("ribbon_sec", "gold_sand_ribbon", 0.78, 0.34, 1.00, 0.50, {"primary": False})

    # Bottom-left band (u: 0.00..0.50, v: 0.00..0.34): Limbs, hands/fingers, rope belt, 4 burlap pouches
    for i, r in enumerate(build_grid_rects("limb", "clay_skin", 8, 4, 2, 0.00, 0.17, 0.34, 0.34, pad=pad)):
        atlas[f"limb_{i}"] = r
    for i, r in enumerate(build_grid_rects("hand_part", "clay_skin", 8, 4, 2, 0.00, 0.00, 0.34, 0.17, pad=pad)):
        atlas[f"hand_part_{i}"] = r
    add_rect("rope_belt", "hemp_rope", 0.34, 0.22, 0.50, 0.34)
    for i, r in enumerate(build_grid_rects("pouch", "burlap_pouch", 4, 2, 2, 0.34, 0.00, 0.50, 0.22, pad=pad)):
        atlas[f"pouch_{i}"] = r

    # Bottom-right band (u: 0.50..1.00, v: 0.00..0.34): 2 foot bases + 8 splayed toes
    for i, r in enumerate(build_grid_rects("foot_part", "clay_foot", 10, 5, 2, 0.50, 0.00, 1.00, 0.34, pad=pad)):
        atlas[f"foot_part_{i}"] = r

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


def build_dune_riddle_mesh():
    mb = MeshBuilder()
    atlas = build_atlas_layout()

    # =========================================================================
    # 1. GAUNT CRACKED-CLAY TORSO & DOMED TERRACOTTA BACK HUMP
    # =========================================================================
    torso_pts = [
        (-0.075, 0.00, 0.450),
        (-0.088, 0.00, 0.525),
        (-0.106, 0.00, 0.615),
        (-0.098, 0.00, 0.700),
        (-0.068, 0.00, 0.765),
    ]
    torso_r = [0.058, 0.044, 0.062, 0.068, 0.054]
    torso_asp = [(1.10, 1.00), (0.98, 0.92), (1.16, 0.96), (1.18, 1.00), (1.04, 1.00)]
    mb.add_tube("torso", "clay_torso", torso_pts, torso_r, segs=7, rect=atlas["torso"],
                aspect_list=torso_asp, cap_scale=0.35, ref_up=(1.0, 0.0, 0.0))

    # Rounded cracked-terracotta domed shell hump protruding proudly behind the shoulders
    mb.add_sphere("back_hump", "terracotta_hump",
                  center=(-0.156, 0.00, 0.782), radius=0.092, segs=8, rings=4,
                  rect=atlas["back_hump"], scale_xyz=(1.08, 0.94, 0.96),
                  rot_euler=(0.0, 0.34, 0.0))

    # =========================================================================
    # 2. FORWARD-LEANING NECK, HORSESHOE CARAPACE BROW, GLOWING EYES & BEARD TENDRILS
    # =========================================================================
    neck_pts = [
        (-0.058, 0.00, 0.745),
        (-0.022, 0.00, 0.808),
        ( 0.026, 0.00, 0.858),
        ( 0.072, 0.00, 0.870),
    ]
    neck_r = [0.045, 0.041, 0.039, 0.036]
    mb.add_tube("neck", "clay_skin", neck_pts, neck_r, segs=6, rect=atlas["neck"],
                cap_scale=0.30, ref_up=(0.0, 1.0, 0.0))

    # Dark shadowed inner head/under-jaw recess beneath the carapace overhang
    # Generous forward X extent so BOTH glowing eyes and all 7 tendrils embed deeply inside it!
    mb.add_sphere("jaw_shadow", "dark_jaw",
                  center=(0.112, 0.00, 0.856), radius=0.052, segs=7, rings=4,
                  rect=atlas["jaw_shadow"], scale_xyz=(1.55, 1.08, 0.70),
                  rot_euler=(0.0, 0.18, 0.0))

    # Broad curved horseshoe-crab / trilobite terracotta carapace brow-plate!
    def carapace_deform(p: Vector) -> Vector:
        nx = p.x / 0.148
        ny = p.y / 0.114
        y_taper = 1.0 - 0.54 * max(0.0, nx) ** 1.35
        z_drop = -0.026 * (ny * ny) - 0.040 * max(0.0, nx) ** 1.75
        z_val = p.z * (1.15 if p.z > 0 else 0.52) + z_drop
        return Vector((p.x, p.y * y_taper, z_val))

    mb.add_sphere("carapace", "terracotta_carapace",
                  center=(0.098, 0.00, 0.892), radius=1.0, segs=9, rings=4,
                  rect=atlas["carapace"], scale_xyz=(0.148, 0.114, 0.042),
                  rot_euler=(0.0, 0.18, 0.0), deform_fn=carapace_deform)

    # Two bright glowing golden-white eyes shining clearly from under the dark carapace brow!
    # Both deeply rooted inside `jaw_shadow` (x=0.112 ± 0.080 -> [0.032..0.192])!
    eye_positions = [
        (0.156, -0.040, 0.866),  # Near (-Y) prominent glowing eye right beneath brow edge
        (0.180,  0.014, 0.860),  # Forward-far (+Y) glowing eye matching dune_riddle.jpg!
    ]
    for idx, ep in enumerate(eye_positions):
        mb.add_sphere(f"eye_{idx}", "glowing_eye", center=ep, radius=0.0160,
                      segs=6, rings=3, rect=atlas[f"eye_{idx}"], scale_xyz=(1.15, 1.0, 0.92))

    # 7 drooping gnarled sandstone beard tendrils anchored inside jaw_shadow (clear of glowing eyes!)
    tendril_specs = [
        (0.095, -0.036, 0.848, 0.140, 0.0085, -0.005, -0.005),
        (0.118, -0.030, 0.848, 0.170, 0.0088,  0.004, -0.004),
        (0.140, -0.022, 0.846, 0.135, 0.0080, -0.003, -0.002),
        (0.160, -0.006, 0.844, 0.156, 0.0082,  0.005,  0.002),
        (0.132,  0.014, 0.846, 0.146, 0.0082, -0.004,  0.005),
        (0.106,  0.030, 0.848, 0.128, 0.0080,  0.003,  0.005),
        (0.152,  0.028, 0.844, 0.118, 0.0075,  0.004,  0.004),
    ]
    for idx, (tx, ty, tz, tlen, tr, bx, by) in enumerate(tendril_specs):
        t_pts = [
            (tx, ty, tz + 0.014),
            (tx + bx * 0.6, ty + by * 0.6, tz - tlen * 0.45),
            (tx - bx * 0.3, ty + by,       tz - tlen),
        ]
        t_rad = [tr, tr * 0.64, tr * 0.25]
        mb.add_tube(f"tendril_{idx}", "sand_tendril", t_pts, t_rad, segs=4,
                    rect=atlas[f"tendril_{idx}"], cap_scale=0.3, ref_up=(1.0, 0.0, 0.0))

    # =========================================================================
    # 3. POINTED INDIGO HOOD, SLEEK SHOULDER SHAWL, FULL BILLOWING TATTERED CLOAK & LOIN TUNIC
    # =========================================================================
    # Pointed Indigo Cowl Hood (4 x 6 grid, flat perimeter rims -> ZERO opposing corner normals!)
    hood_C = 6
    hood_outer, hood_inner = [], []
    hood_spine = [
        (-0.080, 0.745, 0.074, 0.086, 0.024, 0.018),
        (-0.055, 0.845, 0.086, 0.098, 0.050, 0.018),
        ( 0.005, 0.938, 0.084, 0.092, 0.082, 0.017),
        ( 0.075, 0.934, 0.044, 0.054, 0.058, 0.014),
    ]
    for r_i, (cx, cz, rxb, ryh, fsh, thk) in enumerate(hood_spine):
        row_o, row_i = [], []
        for c_i in range(hood_C):
            u = -1.0 + 2.0 * (c_i / (hood_C - 1))
            ang = u * math.pi * 0.64
            px = cx - math.cos(ang) * rxb + (1.0 - math.cos(ang)) * fsh * 0.52
            py = math.sin(ang) * ryh
            pz = cz + math.cos(ang) * (0.022 if r_i >= 2 else 0.008) - abs(u) * 0.024
            n_dir = Vector((-math.cos(ang), math.sin(ang), 0.30 * max(0.0, math.cos(ang)))).normalized()
            p_out = Vector((px, py, pz))
            p_in = p_out - n_dir * thk
            row_o.append(p_out)
            row_i.append(p_in)
        hood_outer.append(row_o)
        hood_inner.append(row_i)
    mb.add_thick_sheet("hood", "indigo_hood", hood_outer, hood_inner, rect=atlas["hood"])

    # Sleek draped indigo shoulder collar wrap (slimmer, refined silhouette framing the back shell!)
    shawl_ring = []
    shawl_M = 9
    for i in range(shawl_M):
        th = 2.0 * math.pi * i / shawl_M
        rx = 0.082 + 0.012 * math.cos(th)
        ry = 0.098
        x = -0.072 + rx * math.cos(th)
        y = ry * math.sin(th)
        z = 0.742 - 0.036 * math.cos(th) + 0.010 * math.sin(2.0 * th)
        shawl_ring.append((x, y, z))
    shawl_prof = [(0.019, 0.0), (0.0, 0.024), (-0.017, 0.0), (0.0, -0.022)]
    mb.add_closed_loop_tube("shawl", "indigo_shawl", shawl_ring, shawl_prof,
                            rect=atlas["shawl"], up_axis=(0.18, 0.0, 1.0))

    # Full, Dramatic Billowing Tattered Indigo Main Cloak Mantle sweeping backward (-X)
    cl_R, cl_C = 5, 5
    cl_outer, cl_inner = [], []
    hem_ext = [0.07, -0.02, 0.10, -0.02, 0.07]
    for r_i in range(cl_R):
        t = r_i / (cl_R - 1)
        row_o, row_i = [], []
        for c_i in range(cl_C):
            u = -1.0 + 2.0 * (c_i / (cl_C - 1))
            jag = hem_ext[c_i] * (t ** 1.55)
            x = -0.095 - 0.285 * (t ** 1.12) - 0.048 * (1.0 - abs(u)) * t - jag * 0.56
            ripple = 0.020 * math.sin(u * 2.5 + t * 2.0) * t
            y = u * (0.088 + 0.145 * t) + ripple
            z = 0.742 - 0.485 * (t ** 1.24) - 0.032 * (u * u) - jag * 0.54 + 0.032 * math.sin(t * math.pi)
            thk = 0.016 * (1.0 - 0.35 * t)
            n_dir = Vector((-0.60, u * 0.40, 0.68)).normalized()
            p_o = Vector((x, y, z))
            p_i = p_o - n_dir * thk
            row_o.append(p_o)
            row_i.append(p_i)
        cl_outer.append(row_o)
        cl_inner.append(row_i)
    mb.add_thick_sheet("cloak_main", "indigo_cloak", cl_outer, cl_inner, rect=atlas["cloak_main"])

    # 5 Layered Ragged Fluttering Cape Tails — anchored DIRECTLY inside `cloak_main`!
    tail_defs = [
        (2, 0, (-0.08, -0.02, -0.05), (-0.15, -0.02, -0.09), 0.038, 0.026),
        (3, 0, (-0.07, -0.02, -0.07), (-0.13, -0.01, -0.14), 0.040, 0.028),
        (3, 2, (-0.07,  0.00, -0.08), (-0.13,  0.01, -0.16), 0.042, 0.028),
        (3, 4, (-0.07,  0.02, -0.07), (-0.13,  0.03, -0.14), 0.039, 0.026),
        (2, 4, (-0.08,  0.02, -0.05), (-0.15,  0.03, -0.09), 0.036, 0.024),
    ]
    for idx, (ra, ca, md, td, r0, r1) in enumerate(tail_defs):
        anchor = (cl_outer[ra][ca] + cl_inner[ra][ca]) * 0.5
        up_anchor = (cl_outer[ra - 1][ca] + cl_inner[ra - 1][ca]) * 0.5
        p_root = anchor.lerp(up_anchor, 0.35)
        p_mid  = anchor + Vector(md)
        p_tip  = anchor + Vector(td)
        mb.add_tube(f"cloak_tail_{idx}", "indigo_cloak", [p_root, p_mid, p_tip],
                    [r0, r1, 0.006], segs=4, rect=atlas[f"cloak_tail_{idx}"],
                    aspect_list=[(0.38, 1.35)] * 3, cap_scale=0.35, ref_up=(0.0, 0.0, 1.0))

    # Ragged Indigo Loin Skirt / Tunic draped around waist & hips
    tunic_pts = [
        (-0.075, 0.00, 0.515),
        (-0.064, 0.00, 0.452),
        (-0.042, 0.00, 0.376),
        (-0.036, 0.00, 0.322),
    ]
    tunic_r = [0.068, 0.090, 0.120, 0.136]
    tunic_asp = [(1.12, 0.96), (1.28, 1.02), (1.44, 1.04), (1.50, 1.02)]

    def tunic_profile(th: float, t_st: float) -> tuple[float, float]:
        wave = 1.0 + 0.13 * t_st * math.sin(th * 5.0 + 0.6)
        fwd_stretch = 1.18 if math.cos(th) > 0 else 1.0
        return (math.cos(th) * wave * fwd_stretch, math.sin(th) * wave)

    mb.add_tube("tunic", "indigo_tunic", tunic_pts, tunic_r, segs=8,
                rect=atlas["tunic"], aspect_list=tunic_asp, profile_fn=tunic_profile,
                cap_scale=0.10, ref_up=(1.0, 0.0, 0.0))

    # =========================================================================
    # 4. BRAIDED HEMP ROPE BELT & 4 PLUMP EARTHY BURLAP SAND POUCHES
    # =========================================================================
    belt_ring = []
    belt_M = 10
    for i in range(belt_M):
        th = 2.0 * math.pi * i / belt_M
        rx = 0.082
        ry = 0.074
        x = -0.072 + rx * math.cos(th)
        y = ry * math.sin(th)
        z = 0.502 + 0.018 * math.cos(th)
        belt_ring.append((x, y, z))
    belt_prof = [(0.017, 0.0), (0.0, 0.025), (-0.015, 0.0), (0.0, -0.025)]
    mb.add_closed_loop_tube("rope_belt", "hemp_rope", belt_ring, belt_prof,
                            rect=atlas["rope_belt"], up_axis=(-0.15, 0.0, 1.0))

    # 4 plump tied burlap pouches hanging naturally with varied angles from the rope belt!
    pouch_specs = [
        ((-0.126, -0.050, 0.488), (-0.166, -0.082, 0.394), 0.036),
        ((-0.092, -0.068, 0.494), (-0.112, -0.102, 0.378), 0.038),
        ((-0.050, -0.072, 0.500), (-0.056, -0.105, 0.386), 0.037),
        ((-0.008, -0.058, 0.506), ( 0.012, -0.088, 0.402), 0.035),
    ]
    for idx, (ptop, pbot, prad) in enumerate(pouch_specs):
        p0 = Vector(ptop)
        p3 = Vector(pbot)
        d = p3 - p0
        p_pts = [
            p0 + Vector((0.006, 0.012, 0.018)),  # Embedded solidly inside rope belt & tunic!
            p0 + d * 0.24,
            p0 + d * 0.72,
            p3,
        ]
        p_rad = [prad * 0.44, prad * 0.28, prad * 1.06, prad * 0.72]
        mb.add_tube(f"pouch_{idx}", "burlap_pouch", p_pts, p_rad, segs=6,
                    rect=atlas[f"pouch_{idx}"], cap_scale=0.35, ref_up=(1.0, 0.0, 0.0))

    # =========================================================================
    # 5. STRIDING CRACKED-SANDSTONE LEGS, INDIGO PUTTEE SHIN WRAPS & WIDE 4-TOED PADDLE FEET
    # =========================================================================
    f_hip   = Vector((-0.025, -0.052, 0.475))
    f_knee  = Vector(( 0.148, -0.062, 0.432))
    f_ankle = Vector(( 0.070, -0.060, 0.078))

    mb.add_tube("limb_f_thigh", "clay_skin",
                [f_hip, (f_hip + f_knee) * 0.5 + Vector((0, 0, 0.015)), f_knee],
                [0.036, 0.030, 0.033], segs=6, rect=atlas["limb_0"], cap_scale=0.35)
    mb.add_tube("limb_f_shin", "clay_skin",
                [f_knee + Vector((0.005, 0, 0.005)), (f_knee + f_ankle) * 0.5, f_ankle - Vector((0, 0, 0.022))],
                [0.031, 0.026, 0.028], segs=6, rect=atlas["limb_1"], cap_scale=0.30)

    fp_pts = [
        f_ankle.lerp(f_knee, 0.14),
        f_ankle.lerp(f_knee, 0.28),
        f_ankle.lerp(f_knee, 0.42),
        f_ankle.lerp(f_knee, 0.56),
        f_ankle.lerp(f_knee, 0.68),
    ]
    fp_r = [0.034, 0.038, 0.034, 0.039, 0.034]
    mb.add_tube("puttee_0", "indigo_puttee", fp_pts, fp_r, segs=7,
                rect=atlas["puttee_0"], cap_scale=0.15)

    b_hip   = Vector((-0.090,  0.048, 0.475))
    b_knee  = Vector((-0.115,  0.060, 0.315))
    b_ankle = Vector((-0.248,  0.062, 0.078))

    mb.add_tube("limb_b_thigh", "clay_skin",
                [b_hip, (b_hip + b_knee) * 0.5, b_knee],
                [0.036, 0.029, 0.031], segs=6, rect=atlas["limb_2"], cap_scale=0.35)
    mb.add_tube("limb_b_shin", "clay_skin",
                [b_knee + Vector((0, 0, 0.008)), (b_knee + b_ankle) * 0.5, b_ankle - Vector((0, 0, 0.022))],
                [0.030, 0.025, 0.027], segs=6, rect=atlas["limb_3"], cap_scale=0.30)

    bp_pts = [
        b_ankle.lerp(b_knee, 0.14),
        b_ankle.lerp(b_knee, 0.30),
        b_ankle.lerp(b_knee, 0.46),
        b_ankle.lerp(b_knee, 0.62),
        b_ankle.lerp(b_knee, 0.74),
    ]
    bp_r = [0.033, 0.037, 0.033, 0.038, 0.033]
    mb.add_tube("puttee_1", "indigo_puttee", bp_pts, bp_r, segs=7,
                rect=atlas["puttee_1"], cap_scale=0.15)

    # WIDE SPLAYED 4-TOED DESERT PADDLE FEET (Broader & flatter, grounded cleanly at Z = 0.000!)
    def build_desert_foot(foot_idx: int, ankle_xy: tuple[float, float], yaw_deg: float, rect_offset: int):
        fx, fy = ankle_xy
        yaw = math.radians(yaw_deg)
        cy, sy = math.cos(yaw), math.sin(yaw)

        def rot_xy(lx: float, ly: float) -> tuple[float, float]:
            return (fx + lx * cy - ly * sy, fy + lx * sy + ly * cy)

        base_pts = [
            (fx, fy, 0.094),
            (fx + 0.006 * cy, fy + 0.006 * sy, 0.046),
            (fx + 0.012 * cy, fy + 0.012 * sy, 0.016),
            (fx + 0.012 * cy, fy + 0.012 * sy, 0.000),
        ]
        base_r = [0.030, 0.048, 0.072, 0.070]
        mb.add_tube(f"foot_base_{foot_idx}", "clay_foot", base_pts, base_r, segs=7,
                    rect=atlas[f"foot_part_{rect_offset}"], cap_scale=0.0, ref_up=(1.0, 0.0, 0.0),
                    flat_caps=True)

        # Wide fan of 4 camel/duck desert sand-walker toes!
        toe_angles = [-84.0, -28.0, 24.0, 80.0]
        toe_lens   = [0.116, 0.132, 0.128, 0.112]
        for t_i, (ta_deg, tlen) in enumerate(zip(toe_angles, toe_lens)):
            ta = math.radians(ta_deg)
            dx, dy = math.cos(ta), math.sin(ta)
            p_root = rot_xy(dx * 0.022, dy * 0.022)
            p_mid  = rot_xy(dx * tlen * 0.60, dy * tlen * 0.60)
            p_tip  = rot_xy(dx * tlen, dy * tlen)

            def flat_toe_profile(th: float, t_st: float) -> tuple[float, float]:
                cx = math.cos(th)
                sy_l = math.sin(th)
                if cx < 0.0:
                    cx = cx * 0.38
                return (cx, sy_l * 1.25)

            r0, r1, r2 = 0.032, 0.027, 0.023
            toe_pts = [
                (p_root[0], p_root[1], 0.028),
                (p_mid[0],  p_mid[1],  0.015),
                (p_tip[0],  p_tip[1],  0.009),
            ]
            mb.add_tube(f"foot_{foot_idx}_toe_{t_i}", "clay_foot", toe_pts, [r0, r1, r2],
                        segs=5, rect=atlas[f"foot_part_{rect_offset + 1 + t_i}"],
                        profile_fn=flat_toe_profile, cap_scale=0.45, ref_up=(0.0, 0.0, 1.0))

    build_desert_foot(0, ( 0.070, -0.060), yaw_deg=-10.0, rect_offset=0)
    build_desert_foot(1, (-0.248,  0.062), yaw_deg= 12.0, rect_offset=5)

    # =========================================================================
    # 6. WEATHERED ANTIQUE IRON & BRASS WIRE-MESH CIRCULAR SAND SIEVE
    # =========================================================================
    sieve_center = Vector((0.305, -0.010, 0.662))
    sieve_rot = Euler((math.radians(-17.0), math.radians(-10.0), 0.0), "XYZ").to_matrix()
    sieve_R = 0.146

    # Hollow circular iron hoop (14 segs × 4 profile pts, smooth outer/inner walls, flat top/bottom lips!)
    sieve_M = 14
    rim_centers = []
    for i in range(sieve_M):
        th = 2.0 * math.pi * i / sieve_M
        local_p = Vector((sieve_R * math.cos(th), sieve_R * math.sin(th), 0.0))
        rim_centers.append(sieve_center + sieve_rot @ local_p)
    rim_prof = [
        ( 0.011,  0.034),
        ( 0.010, -0.028),
        (-0.010, -0.028),
        (-0.008,  0.034),
    ]
    # Bands: 0=outer wall (smooth), 1=bottom lip (flat), 2=inner wall (smooth), 3=top lip (flat)
    mb.add_closed_loop_tube("sieve_rim", "iron_sieve", rim_centers, rim_prof,
                            rect=atlas["sieve_rim"], up_axis=(sieve_rot @ Vector((0, 0, 1))),
                            smooth_bands=[True, False, True, False])

    def sieve_bed_deform(p: Vector) -> Vector:
        rho = math.hypot(p.x, p.y) / 0.140
        if p.z >= 0.0:
            mound = 0.030 * math.exp(-2.8 * rho * rho)
            return Vector((p.x, p.y, p.z * 0.35 + mound))
        else:
            return Vector((p.x, p.y, p.z * 1.15 - 0.014))

    mb.add_sphere("sieve_mesh", "brass_sand_bed",
                  center=sieve_center + sieve_rot @ Vector((0.0, 0.0, -0.014)),
                  radius=1.0, segs=10, rings=4, rect=atlas["sieve_mesh"],
                  scale_xyz=(0.140, 0.140, 0.032),
                  rot_euler=(math.radians(-17.0), math.radians(-10.0), 0.0),
                  deform_fn=sieve_bed_deform)

    # =========================================================================
    # 7. THIN BONY ARMS & 3-FINGERED HANDS GRIPPING THE SIEVE RIM
    # =========================================================================
    r_shld  = Vector((-0.075, -0.080, 0.720))
    r_elbow = Vector((-0.015, -0.142, 0.576))
    r_wrist = sieve_center + sieve_rot @ Vector((-0.148, -0.052, 0.005))

    mb.add_tube("limb_r_uarm", "clay_skin",
                [r_shld, r_shld.lerp(r_elbow, 0.5), r_elbow],
                [0.025, 0.019, 0.021], segs=6, rect=atlas["limb_4"], cap_scale=0.35)
    mb.add_tube("limb_r_farm", "clay_skin",
                [r_elbow, r_elbow.lerp(r_wrist, 0.5), r_wrist],
                [0.020, 0.017, 0.018], segs=6, rect=atlas["limb_5"], cap_scale=0.30)

    mb.add_sphere("hand_r_palm", "clay_skin", center=r_wrist, radius=0.024,
                  segs=6, rings=3, rect=atlas["hand_part_0"], scale_xyz=(1.2, 0.85, 0.9))
    r_grip_targets = [
        sieve_center + sieve_rot @ Vector((-0.120, -0.088,  0.036)),
        sieve_center + sieve_rot @ Vector((-0.102, -0.104,  0.002)),
        sieve_center + sieve_rot @ Vector((-0.112, -0.094, -0.026)),
    ]
    for f_i, tgt in enumerate(r_grip_targets):
        mid = r_wrist.lerp(tgt, 0.55) + Vector((0.0, -0.015, 0.005 if f_i == 0 else -0.004))
        mb.add_tube(f"hand_r_f{f_i}", "clay_skin", [r_wrist, mid, tgt],
                    [0.011, 0.009, 0.0065], segs=4, rect=atlas[f"hand_part_{1 + f_i}"], cap_scale=0.35)

    l_shld  = Vector((-0.075,  0.080, 0.720))
    l_elbow = Vector(( 0.145,  0.152, 0.546))
    l_wrist = sieve_center + sieve_rot @ Vector(( 0.148,  0.032, 0.008))

    mb.add_tube("limb_l_uarm", "clay_skin",
                [l_shld, l_shld.lerp(l_elbow, 0.5), l_elbow],
                [0.025, 0.019, 0.021], segs=6, rect=atlas["limb_6"], cap_scale=0.35)
    mb.add_tube("limb_l_farm", "clay_skin",
                [l_elbow, l_elbow.lerp(l_wrist, 0.5), l_wrist],
                [0.020, 0.017, 0.018], segs=6, rect=atlas["limb_7"], cap_scale=0.30)

    mb.add_sphere("hand_l_palm", "clay_skin", center=l_wrist, radius=0.024,
                  segs=6, rings=3, rect=atlas["hand_part_4"], scale_xyz=(1.2, 0.85, 0.9))
    l_grip_targets = [
        sieve_center + sieve_rot @ Vector(( 0.118,  0.068,  0.036)),
        sieve_center + sieve_rot @ Vector(( 0.126,  0.052,  0.002)),
        sieve_center + sieve_rot @ Vector(( 0.115,  0.045, -0.026)),
    ]
    for f_i, tgt in enumerate(l_grip_targets):
        mid = l_wrist.lerp(tgt, 0.55) + Vector((0.014, 0.012, 0.005 if f_i == 0 else -0.004))
        mb.add_tube(f"hand_l_f{f_i}", "clay_skin", [l_wrist, mid, tgt],
                    [0.011, 0.009, 0.0065], segs=4, rect=atlas[f"hand_part_{5 + f_i}"], cap_scale=0.35)

    # =========================================================================
    # 8. TWO SLENDER, GRACEFUL, SWEEPING GOLDEN SAND RIBBONS (SMOOTH INFINITY-8!)
    # =========================================================================
    # Large-radius, silky-smooth figure-8 curve matching `dune_riddle.jpg`!
    # Clean Y separation (~0.12m) at visual crossover -> ZERO self-intersection & ZERO sharp bends!
    rib1_ctrl = [
        sieve_center + sieve_rot @ Vector(( 0.000,  0.000, -0.008)),
        ( 0.315, -0.008, 0.785),
        ( 0.255, -0.022, 0.928),
        ( 0.060, -0.038, 1.004),
        (-0.135, -0.015, 0.938),
        (-0.295,  0.038, 0.810),
        (-0.405,  0.068, 0.672),
        (-0.425,  0.050, 0.568),
        (-0.375, -0.010, 0.520),
    ]
    rib1_pts = sample_catmull_rom(rib1_ctrl, 18)
    rib1_r = []
    rib1_asp = []
    rib1_tw = []
    for k in range(len(rib1_pts)):
        t = k / (len(rib1_pts) - 1)
        base_r = 0.030 * math.exp(-5.5 * t) + 0.0145 * (1.0 - 0.55 * t)
        rib1_r.append(max(0.0055, base_r))
        rib1_asp.append((0.55, 1.30))
        rib1_tw.append(0.45 * math.sin(t * math.pi * 2.0))

    mb.add_tube("ribbon_main", "gold_sand_ribbon", rib1_pts, rib1_r, segs=4,
                rect=atlas["ribbon_main"], aspect_list=rib1_asp, twist_list=rib1_tw,
                cap_scale=0.35, ref_up=(0.0, 1.0, 0.0))

    rib2_ctrl = [
        sieve_center + sieve_rot @ Vector((-0.020,  0.022, -0.008)),
        ( 0.282,  0.038, 0.775),
        ( 0.215,  0.068, 0.908),
        ( 0.025,  0.088, 0.974),
        (-0.160,  0.092, 0.900),
        (-0.285,  0.075, 0.768),
        (-0.395,  0.015, 0.790),
        (-0.418, -0.055, 0.910),
        (-0.315, -0.082, 0.968),
        (-0.175, -0.082, 0.880),
        (-0.255, -0.075, 0.738),
    ]
    rib2_pts = sample_catmull_rom(rib2_ctrl, 19)
    rib2_r = []
    rib2_asp = []
    rib2_tw = []
    for k in range(len(rib2_pts)):
        t = k / (len(rib2_pts) - 1)
        base_r = 0.022 * math.exp(-5.0 * t) + 0.0125 * (1.0 - 0.58 * t)
        rib2_r.append(max(0.0050, base_r))
        rib2_asp.append((0.55, 1.25))
        rib2_tw.append(-0.40 * math.sin(t * math.pi * 2.0))

    mb.add_tube("ribbon_sec", "gold_sand_ribbon", rib2_pts, rib2_r, segs=4,
                rect=atlas["ribbon_sec"], aspect_list=rib2_asp, twist_list=rib2_tw,
                cap_scale=0.35, ref_up=(0.0, 1.0, 0.0))

    # =========================================================================
    # 9. NORMALIZE TO EXACT ENGINE CONTRACT: Z_min == 0.0, max_extent == 1.0, X/Y CENTERED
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


def voronoi_cracks_2d(u: np.ndarray, v: np.ndarray, cells_u: int, cells_v: int, seed: int = 11) -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(seed)
    pts_x = (np.arange(cells_u)[None, :] + 0.18 + 0.64 * rng.random((cells_v, cells_u))).astype(np.float32)
    pts_y = (np.arange(cells_v)[:, None] + 0.18 + 0.64 * rng.random((cells_v, cells_u))).astype(np.float32)
    cell_val = rng.random((cells_v, cells_u)).astype(np.float32)

    px = u * cells_u
    py = v * cells_v
    ix = np.floor(px).astype(np.int32)
    iy = np.floor(py).astype(np.int32)

    d1 = np.full_like(px, 1e6)
    d2 = np.full_like(px, 1e6)
    c1 = np.zeros_like(px)

    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nx = (ix + dx) % cells_u
            ny = (iy + dy) % cells_v
            ox = pts_x[ny, nx] + (ix + dx - nx)
            oy = pts_y[ny, nx] + (iy + dy - ny)
            dist = np.hypot(px - ox, py - oy)
            closer = dist < d1
            d2 = np.where(closer, d1, np.minimum(d2, dist))
            c1 = np.where(closer, cell_val[ny, nx], c1)
            d1 = np.where(closer, dist, d1)

    edge = d2 - d1
    crack = np.clip(1.0 - edge / 0.145, 0.0, 1.0) ** 1.5
    return crack, c1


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
    albedo = np.full((S, S, 3), [0.34, 0.26, 0.20], dtype=np.float32)
    orm    = np.full((S, S, 3), [1.0, 0.86, 0.0], dtype=np.float32)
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
        seed = 100 + idx_r * 17
        n_lo = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_hi = value_noise_2d(U, V, 18.0, 18.0, seed=seed + 3)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.86, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role in ("clay_skin", "clay_torso", "clay_foot", "terracotta_carapace", "terracotta_hump", "sand_tendril"):
            cu = 8 if role in ("clay_torso", "terracotta_carapace", "terracotta_hump") else 6
            cv = 7 if role in ("clay_torso", "clay_foot") else 5
            crack, cval = voronoi_cracks_2d(U, V, cu, cv, seed=seed + 5)

            if role == "terracotta_carapace":
                base = np.array([0.60, 0.34, 0.17], dtype=np.float32)
                hi   = np.array([0.78, 0.50, 0.27], dtype=np.float32)
                dark = np.array([0.20, 0.11, 0.05], dtype=np.float32)
                stri = 0.5 + 0.5 * np.sin(U * math.pi * 16.0 + n_lo * 2.0)
                t_col = np.clip(0.35 + 0.36 * cval + 0.18 * stri + 0.14 * n_lo, 0.0, 1.0)
                under = np.clip((0.46 - V) / 0.28, 0.0, 1.0)
                col = base[None, None, :] * (1 - t_col[:, :, None]) + hi[None, None, :] * t_col[:, :, None]
                col = col * (1.0 - 0.58 * under[:, :, None])
                col = col * (1.0 - 0.68 * crack[:, :, None]) + dark[None, None, :] * (0.68 * crack[:, :, None])
                ao  = np.clip(1.0 - 0.45 * crack - 0.35 * under, 0.25, 1.0)
                rgh = np.clip(0.76 + 0.16 * crack - 0.08 * stri, 0.62, 0.94)
                hgt = 0.60 - 0.32 * crack + 0.06 * stri + 0.05 * n_hi

            elif role == "terracotta_hump":
                base = np.array([0.58, 0.33, 0.17], dtype=np.float32)
                hi   = np.array([0.76, 0.48, 0.26], dtype=np.float32)
                dark = np.array([0.20, 0.10, 0.05], dtype=np.float32)
                t_col = np.clip(0.30 + 0.45 * cval + 0.25 * n_lo, 0.0, 1.0)
                col = base[None, None, :] * (1 - t_col[:, :, None]) + hi[None, None, :] * t_col[:, :, None]
                col = col * (1.0 - 0.72 * crack[:, :, None]) + dark[None, None, :] * (0.72 * crack[:, :, None])
                ao  = np.clip(1.0 - 0.50 * crack, 0.35, 1.0)
                rgh = np.clip(0.78 + 0.14 * crack, 0.68, 0.94)
                hgt = 0.62 - 0.35 * crack + 0.06 * n_hi

            elif role == "clay_torso":
                base = np.array([0.56, 0.37, 0.19], dtype=np.float32)
                hi   = np.array([0.74, 0.52, 0.29], dtype=np.float32)
                dark = np.array([0.20, 0.12, 0.06], dtype=np.float32)
                rib_zone = np.exp(-((V - 0.62) / 0.26) ** 2)
                ribs = (0.5 + 0.5 * np.sin(V * math.pi * 12.0)) * rib_zone
                t_col = np.clip(0.28 + 0.35 * ribs + 0.25 * cval + 0.15 * n_lo, 0.0, 1.0)
                col = base[None, None, :] * (1 - t_col[:, :, None]) + hi[None, None, :] * t_col[:, :, None]
                col = col * (1.0 - 0.70 * crack[:, :, None]) + dark[None, None, :] * (0.70 * crack[:, :, None])
                ao  = np.clip(0.80 + 0.20 * ribs - 0.45 * crack, 0.26, 1.0)
                rgh = np.clip(0.82 + 0.12 * crack, 0.74, 0.95)
                hgt = 0.54 + 0.14 * ribs - 0.30 * crack + 0.05 * n_hi

            elif role == "sand_tendril":
                base = np.array([0.48, 0.33, 0.18], dtype=np.float32)
                tip  = np.array([0.74, 0.57, 0.34], dtype=np.float32)
                t_grad = np.clip(1.0 - V, 0.0, 1.0)
                col = base[None, None, :] * (1 - 0.68 * t_grad[:, :, None]) + tip[None, None, :] * (0.68 * t_grad[:, :, None])
                col *= (0.85 + 0.22 * n_hi[:, :, None])
                ao  = np.clip(0.62 + 0.38 * t_grad, 0.52, 1.0)
                rgh = np.full((h, w), 0.88, dtype=np.float32)
                hgt = 0.50 + 0.10 * n_hi - 0.12 * crack

            else:
                base = np.array([0.60, 0.41, 0.22], dtype=np.float32)
                hi   = np.array([0.80, 0.60, 0.34], dtype=np.float32)
                dark = np.array([0.22, 0.13, 0.06], dtype=np.float32)
                t_col = np.clip(0.32 + 0.36 * cval + 0.24 * n_lo + 0.10 * n_hi, 0.0, 1.0)
                col = base[None, None, :] * (1 - t_col[:, :, None]) + hi[None, None, :] * t_col[:, :, None]
                col = col * (1.0 - 0.68 * crack[:, :, None]) + dark[None, None, :] * (0.68 * crack[:, :, None])
                ao  = np.clip(1.0 - 0.45 * crack, 0.35, 1.0)
                rgh = np.clip(0.80 + 0.14 * crack, 0.72, 0.95)
                hgt = 0.56 - 0.30 * crack + 0.06 * n_hi

        elif role == "dark_jaw":
            col[:] = np.array([0.09, 0.06, 0.04], dtype=np.float32) * (0.75 + 0.4 * n_lo[:, :, None])
            ao[:]  = 0.32
            rgh[:] = 0.94
            hgt[:] = 0.42 + 0.06 * n_hi

        elif role == "glowing_eye":
            d = np.hypot((U - 0.5) * 2.0, (V - 0.5) * 2.0)
            core = np.clip(1.0 - d * 0.75, 0.0, 1.0)
            col = (np.array([1.00, 0.84, 0.42], dtype=np.float32)[None, None, :] * (1 - core[:, :, None])
                   + np.array([1.00, 0.98, 0.88], dtype=np.float32)[None, None, :] * core[:, :, None])
            emi = col * (0.90 + 0.10 * core[:, :, None])
            ao[:]  = 1.0
            rgh[:] = 0.18
            hgt[:] = 0.65

        elif role in ("indigo_cloak", "indigo_hood", "indigo_shawl", "indigo_tunic", "indigo_puttee"):
            # Rich deeper dusty twilight-indigo matching dune_riddle.jpg's darker cloth luma!
            deep = np.array([0.11, 0.11, 0.22], dtype=np.float32)
            mid  = np.array([0.21, 0.21, 0.37], dtype=np.float32)
            hi   = np.array([0.33, 0.33, 0.51], dtype=np.float32)
            dust = np.array([0.52, 0.44, 0.31], dtype=np.float32)

            weave = 0.5 + 0.25 * np.sin(U * math.pi * 60.0) + 0.25 * np.sin(V * math.pi * 60.0)
            if role == "indigo_puttee":
                wraps = 0.5 + 0.5 * np.sin((V * 7.5 + U * 1.4) * math.pi * 2.0)
                t_fold = np.clip(0.25 + 0.55 * wraps + 0.18 * n_lo, 0.0, 1.0)
                dust_m = np.clip(0.28 * n_hi + 0.22 * (1.0 - wraps), 0.0, 0.50)
                hgt = 0.42 + 0.28 * wraps + 0.04 * weave
                ao  = np.clip(0.58 + 0.42 * wraps, 0.48, 1.0)
            else:
                folds = 0.5 + 0.5 * np.sin(U * math.pi * 10.0 + n_lo * 2.4)
                t_fold = np.clip(0.22 + 0.48 * folds + 0.24 * n_lo, 0.0, 1.0)
                if rect.meta.get("tattered"):
                    hem_dist = np.clip((V - 0.60) / 0.40, 0.0, 1.0) if role == "indigo_cloak" else np.clip((0.35 - V) / 0.35, 0.0, 1.0)
                    dust_m = np.clip(hem_dist * (0.48 + 0.52 * n_hi) + 0.12 * n_lo, 0.0, 0.76)
                else:
                    dust_m = np.clip(0.16 * n_lo * n_hi, 0.0, 0.32)
                hgt = 0.46 + 0.18 * folds + 0.05 * weave + 0.05 * n_hi
                ao  = np.clip(0.65 + 0.35 * folds, 0.48, 1.0)

            col = np.where(
                t_fold[:, :, None] < 0.5,
                deep[None, None, :] * (1.0 - 2.0 * t_fold[:, :, None]) + mid[None, None, :] * (2.0 * t_fold[:, :, None]),
                mid[None, None, :] * (2.0 - 2.0 * t_fold[:, :, None]) + hi[None, None, :] * (2.0 * t_fold[:, :, None] - 1.0),
            )
            col = col * (1.0 - dust_m[:, :, None]) + dust[None, None, :] * dust_m[:, :, None]
            col *= (0.94 + 0.12 * weave[:, :, None])
            rgh = np.clip(0.86 + 0.08 * n_hi, 0.80, 0.96)

        elif role == "hemp_rope":
            twist = 0.5 + 0.5 * np.sin((U * 18.0 + V * 4.0) * math.pi * 2.0)
            groove = 0.5 + 0.5 * np.sin(V * math.pi * 4.0)
            base = np.array([0.42, 0.33, 0.21], dtype=np.float32)
            hi   = np.array([0.66, 0.55, 0.38], dtype=np.float32)
            t_r = np.clip(0.25 + 0.50 * twist + 0.20 * groove, 0.0, 1.0)
            col = base[None, None, :] * (1 - t_r[:, :, None]) + hi[None, None, :] * t_r[:, :, None]
            ao  = np.clip(0.58 + 0.42 * twist * groove, 0.42, 1.0)
            rgh = np.full((h, w), 0.90, dtype=np.float32)
            hgt = 0.42 + 0.24 * twist + 0.10 * groove

        elif role == "burlap_pouch":
            # Warmer, earthier dusty-khaki burlap matching dune_riddle.jpg's midtone luma!
            weave = 0.5 + 0.25 * np.sin(U * math.pi * 38.0) + 0.25 * np.sin(V * math.pi * 38.0)
            gathers = 0.5 + 0.5 * np.sin(U * math.pi * 12.0) * np.clip((V - 0.55) / 0.45, 0.0, 1.0)
            neck_tie = np.exp(-((V - 0.72) / 0.07) ** 2)
            base = np.array([0.38, 0.33, 0.27], dtype=np.float32)
            hi   = np.array([0.58, 0.52, 0.43], dtype=np.float32)
            cord = np.array([0.26, 0.20, 0.14], dtype=np.float32)
            t_p = np.clip(0.30 + 0.34 * n_lo + 0.22 * gathers + 0.12 * weave, 0.0, 1.0)
            col = base[None, None, :] * (1 - t_p[:, :, None]) + hi[None, None, :] * t_p[:, :, None]
            col = col * (1 - 0.78 * neck_tie[:, :, None]) + cord[None, None, :] * (0.78 * neck_tie[:, :, None])
            ao  = np.clip(0.70 + 0.30 * (1.0 - neck_tie * 0.55) - 0.20 * (1 - gathers), 0.38, 1.0)
            rgh = np.full((h, w), 0.91, dtype=np.float32)
            hgt = 0.50 + 0.14 * gathers + 0.06 * weave - 0.18 * neck_tie

        elif role == "iron_sieve":
            # Dark weathered antique pewter-iron sieve band with warm rust patina & subtle hammered texture
            iron_dark = np.array([0.16, 0.16, 0.18], dtype=np.float32)
            iron_mid  = np.array([0.30, 0.31, 0.33], dtype=np.float32)
            iron_lip  = np.array([0.46, 0.46, 0.48], dtype=np.float32)
            rust      = np.array([0.38, 0.23, 0.12], dtype=np.float32)

            brush = 0.5 + 0.5 * np.sin(V * math.pi * 36.0 + n_lo * 2.0)
            lip_hi = np.exp(-((V - 0.08) / 0.06) ** 2) + np.exp(-((V - 0.92) / 0.06) ** 2)
            rust_m = np.clip((n_lo * 0.65 + n_hi * 0.45 - 0.52) * 2.6, 0.0, 0.78)

            riv_u = np.abs(((U * 8.0) % 1.0) - 0.5) * 2.0
            riv_v = np.abs(V - 0.50) * 6.0
            rivet = np.clip(1.0 - np.hypot(riv_u * 2.2, riv_v), 0.0, 1.0)

            t_m = np.clip(0.28 + 0.45 * n_lo + 0.22 * brush, 0.0, 1.0)
            col = iron_dark[None, None, :] * (1 - t_m[:, :, None]) + iron_mid[None, None, :] * t_m[:, :, None]
            col = col * (1 - 0.38 * lip_hi[:, :, None]) + iron_lip[None, None, :] * (0.38 * lip_hi[:, :, None])
            col = col * (1 - rust_m[:, :, None]) + rust[None, None, :] * rust_m[:, :, None]
            col = col * (1 - 0.30 * rivet[:, :, None]) + iron_lip[None, None, :] * (0.30 * rivet[:, :, None])

            met = np.clip(0.76 - 0.50 * rust_m, 0.22, 0.82)
            rgh = np.clip(0.48 + 0.34 * rust_m - 0.10 * lip_hi + 0.08 * n_hi, 0.34, 0.88)
            ao  = np.clip(0.86 - 0.20 * rust_m, 0.58, 1.0)
            hgt = 0.50 + 0.16 * rivet + 0.06 * lip_hi + 0.06 * n_hi

        elif role == "brass_sand_bed":
            mesh_u = np.abs(np.sin(U * math.pi * 44.0))
            mesh_v = np.abs(np.sin(V * math.pi * 24.0))
            wire = np.maximum(mesh_u ** 4, mesh_v ** 4)

            brass_wire = np.array([0.70, 0.54, 0.24], dtype=np.float32)
            mesh_hole  = np.array([0.22, 0.16, 0.08], dtype=np.float32)
            sand_gold  = np.array([0.96, 0.70, 0.16], dtype=np.float32)
            sand_core  = np.array([1.00, 0.90, 0.46], dtype=np.float32)

            mesh_col = mesh_hole[None, None, :] * (1 - wire[:, :, None]) + brass_wire[None, None, :] * wire[:, :, None]
            top_glow = np.clip((V - 0.60) / 0.40, 0.0, 1.0)
            hot_core = np.clip((V - 0.78) / 0.22, 0.0, 1.0)
            sand_col = sand_gold[None, None, :] * (1 - hot_core[:, :, None]) + sand_core[None, None, :] * hot_core[:, :, None]
            sand_col *= (0.90 + 0.16 * n_hi[:, :, None])

            col = mesh_col * (1 - top_glow[:, :, None]) + sand_col * top_glow[:, :, None]
            emi = sand_col * (top_glow[:, :, None] ** 1.4) * 0.72
            met = np.clip(0.65 * (1.0 - top_glow) * wire, 0.0, 0.68)
            rgh = np.clip(0.44 * (1.0 - top_glow) + 0.65 * top_glow, 0.36, 0.80)
            ao  = np.clip(0.62 + 0.38 * wire + 0.38 * top_glow, 0.55, 1.0)
            hgt = 0.45 + 0.22 * wire * (1.0 - top_glow) + 0.12 * n_hi * top_glow

        elif role == "gold_sand_ribbon":
            # Rich saturated molten amber-gold sand stream with shimmering grain streaks (never washed-out cream!)
            streak = value_noise_2d(U, V, 18.0, 3.0, seed=seed + 11)
            sparkle = (value_noise_2d(U, V, 38.0, 28.0, seed=seed + 19) > 0.72).astype(np.float32)

            deep_amber = np.array([0.74, 0.36, 0.04], dtype=np.float32)
            rich_gold  = np.array([0.96, 0.64, 0.10], dtype=np.float32)
            hot_gold   = np.array([1.00, 0.88, 0.36], dtype=np.float32)

            erupt = np.clip(1.0 - V * 0.65, 0.28, 1.0)
            band = np.clip(0.22 + 0.52 * streak + 0.34 * sparkle, 0.0, 1.0)
            col = np.where(
                band[:, :, None] < 0.55,
                deep_amber[None, None, :] * (1.0 - band[:, :, None] / 0.55) + rich_gold[None, None, :] * (band[:, :, None] / 0.55),
                rich_gold[None, None, :] * (1.0 - (band[:, :, None] - 0.55) / 0.45) + hot_gold[None, None, :] * ((band[:, :, None] - 0.55) / 0.45),
            )
            # Controlled golden-amber emissive so it glows richly without blowing out to pale cream!
            emi_fac = (0.32 + 0.38 * erupt + 0.24 * sparkle) * (1.0 if rect.meta.get("primary") else 0.86)
            emi = np.clip(col * emi_fac[:, :, None], 0.0, 1.0)
            ao[:]  = 1.0
            rgh = np.clip(0.52 - 0.22 * sparkle, 0.26, 0.65)
            met = np.clip(0.22 + 0.28 * sparkle, 0.14, 0.52)
            hgt = 0.50 + 0.12 * streak + 0.12 * sparkle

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
    bsdf.inputs["Emission Strength"].default_value = 1.15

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

    world = bpy.data.worlds.new("DuneRiddle_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.44, 1.0)
    bg_env.inputs["Strength"].default_value = 0.66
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
    add_area_light("Key_FL",  (-1.55, -2.20, 2.05), t, 155.0, 1.6, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.45), t, 120.0, 1.8, (0.96, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.96, 0.92))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="dune_riddle_proof_"))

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

    # Hero Profile (-Y Shelf Front matching dune_riddle.jpg 1:1!)
    im_front = render_view("front", (0.0, -1.92, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # True Face & Sieve Front-Right 3/4 showcasing carapace brow, glowing eyes, tendrils & golden sieve!
    im_3q = render_view("matched_3q", (1.62, -0.82, 0.68), (0.06, 0.0, 0.52), lens=50.0)
    # True Back-Left 3/4 showcasing terracotta shell hump, billowing tattered cloak & infinity ribbons!
    im_back_3q = render_view("side_back", (-1.22, 1.48, 0.68), (-0.04, 0.0, 0.52), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 7,502t | RIGHT: New Dune Riddle)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "dune_riddle":
            orig_obj = o
            orig_obj.name = "orig_dune_riddle"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.60
    HERO_SCALE = SHELF_MAX_M
    X_SEP = 0.44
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(30, 26, 48), outline=(232, 178, 64))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (dune_riddle.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Hero Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Face & Sieve 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Back & Ribbons 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 18, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 28, 54))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(234, 178, 62), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Dune Riddle (dune_riddle, Gallery #532, Windwonder) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 248, 236), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(224, 218, 234), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 54, 118), 1),
        ("GRAYSCALE (Rec.709)", (58, 58, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 58))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 244, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(198, 154, 62), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly desert-oracle mesh (v2 polished)...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_dune_riddle_mesh()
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
        "gallery_id": 532,
        "home": "island-windup",
        "collection": "Wind-up Wonders",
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
