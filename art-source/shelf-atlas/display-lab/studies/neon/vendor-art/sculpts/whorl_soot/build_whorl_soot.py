#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Whorl Soot (whorl_soot, Gallery #547, Pocket Circus / prize-acts)

Jaunty glazed terracotta pot-magician from `scenery/loop.glb` (`max_m = 0.698`):
  - Tilted, plump burnished terracotta-sienna amphora / kiln-pot body with subtle ceramic
    craquelure glaze, flared concave soot-lined mouth, and mischievous slanted glowing
    ember-orange eyes recessed into dark charcoal slots
  - Matte charcoal-black wrapped cloth belly cummerbund/sash and a billowing pleated
    magician's cape pinned to the pot shoulders with twin gleaming antique-brass clasps
  - Expressive right arm adorned with 4 stacked chunky antique-brass bangles ending in a
    theatrical splayed 3-fingered flourish hand
  - Raised left arm gripping a slender dark ebony/iron bubble-blower wand topped with a
    gleaming polished brass ring hoop
  - Iconic ascending chain of 5 interlocked, puffy charcoal-soot smoke rings with blazing
    molten ember-orange inner rims rising from the pot mouth straight to kiss the brass wand
    ring (forming a double-anchored single connected assembly!)
  - Playful circus-prance clay legs: right triangular clay slipper-foot grounded flat on
    `Z = 0.000`, left foot kicked joyfully into the air

Technical Contract:
  - Target budget: ~1,800–2,500 tris (massive >60% reduction from 6,174 raw loop.glb tris!)
  - 1 OPAQUE PBR material (M_WhorlSoot), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "whorl_soot"
  - Extras: {"model": "whorl_soot", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/whorl_soot"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/whorl_soot.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "whorl_soot"
ASSET_NAME = "whorl_soot"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_WhorlSoot"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6174
ORIG_DIMS_BLENDER = [0.92874, 0.5826, 1.0]
SHELF_MAX_M = 0.698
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

    def add_lathe(self, name: str, role: str, profile_rz: list[tuple[float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0),
                  rot_euler=(0.0, 0.0, 0.0), front_minus_y: bool = True,
                  smooth_bands: list[bool] | None = None):
        """
        Closed watertight lathe-of-revolution from bottom pole `(0, z_bot)` through
        open rings `(r_i > 0, z_i)` to top/inner pole `(0, z_top)`.
        When `front_minus_y=True`, `u = 0.50` faces straight `-Y`!
        """
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        mid_pts = profile_rz[1:-1]
        M = len(mid_pts)
        assert M >= 2

        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        th_off = math.pi * 0.5 if front_minus_y else 0.0

        def xf(v: Vector) -> Vector:
            return c + (R @ v)

        # Arc-length parameterized V along profile (0 at bottom pole, 1 at final pole)
        cum_s = [0.0]
        for i in range(1, len(profile_rz)):
            dr = profile_rz[i][0] - profile_rz[i - 1][0]
            dz = profile_rz[i][1] - profile_rz[i - 1][1]
            cum_s.append(cum_s[-1] + math.hypot(dr, dz))
        total_s = max(1e-6, cum_s[-1])
        v_coords = [s / total_s for s in cum_s]

        verts: list[Vector] = []
        idx_bot = 0
        verts.append(xf(Vector((0.0, 0.0, profile_rz[0][1]))))

        rings: list[list[int]] = []
        for r_val, z_val in mid_pts:
            row = []
            for s in range(segs):
                th = th_off + 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xf(Vector((r_val * math.cos(th), r_val * math.sin(th), z_val))))
            rings.append(row)

        idx_top = len(verts)
        verts.append(xf(Vector((0.0, 0.0, profile_rz[-1][1]))))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sflags: list[bool] = []

        # Bottom fan (band 0)
        r0 = rings[0]
        sm0 = smooth_bands[0] if smooth_bands is not None else True
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_bot, r0[s1], r0[s]))
            uvs.append(((um, v_coords[0]), (u1_s, v_coords[1]), (u0_s, v_coords[1])))
            sflags.append(sm0)

        # Middle bands (bands 1..M-1)
        for i in range(M - 1):
            ra, rb = rings[i], rings[i + 1]
            va, vb = v_coords[i + 1], v_coords[i + 2]
            smi = smooth_bands[i + 1] if smooth_bands is not None else True
            for s in range(segs):
                s1 = (s + 1) % segs
                u0_s, u1_s = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[s1], rb[s1]))
                uvs.append(((u0_s, va), (u1_s, va), (u1_s, vb)))
                sflags.append(smi)
                tris.append((ra[s], rb[s1], rb[s]))
                uvs.append(((u0_s, va), (u1_s, vb), (u0_s, vb)))
                sflags.append(smi)

        # Top/inner fan (band M)
        rl = rings[-1]
        sml = smooth_bands[M] if smooth_bands is not None else True
        for s in range(segs):
            s1 = (s + 1) % segs
            u0_s, u1_s = s / segs, (s + 1) / segs
            um = 0.5 * (u0_s + u1_s)
            tris.append((idx_top, rl[s], rl[s1]))
            uvs.append(((um, v_coords[-1]), (u0_s, v_coords[-2]), (u1_s, v_coords[-2])))
            sflags.append(sml)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sflags)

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
                 cap_scale: float = 0.0, ref_up=None, flat_caps: bool = False):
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
            rad = radii[i]
            ax, ay = aspect_list[i] if aspect_list is not None else (1.0, 1.0)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                pos = P[i] + N[i] * (math.cos(th) * rad * ax) + B[i] * (math.sin(th) * rad * ay)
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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  major_segs: int, minor_segs: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), puff_amp: float = 0.0, puff_freq: int = 6,
                  puff_phase: float = 0.0, aspect_z: float = 1.0, smooth: bool = True):
        """
        Closed watertight torus where `V = 0.50` sits cleanly on the INNER hole rim
        (facing the torus center — ideal for blazing molten ember inner rims on smoke rings!)
        and `V = 0.0 / 1.0` sits on the OUTER rim!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        verts: list[Vector] = []
        grid: list[list[int]] = []
        for i in range(major_segs):
            th = 2.0 * math.pi * i / major_segs
            # Optional billowy smoke-cloud puff modulation around the ring!
            puff = 1.0 + puff_amp * math.sin(puff_freq * th + puff_phase)
            rad_dir = Vector((math.cos(th), math.sin(th), 0.0))
            ring_c = rad_dir * major_r
            row = []
            for j in range(minor_segs):
                # phi = 0 at outer rim (v=0), phi = pi at inner hole rim (v=0.50)!
                phi = 2.0 * math.pi * j / minor_segs
                r_loc = minor_r * puff
                # Slight organic puff wave along minor cross-section too
                p_loc = ring_c + rad_dir * (r_loc * math.cos(phi)) + Vector((0.0, 0.0, r_loc * aspect_z * math.sin(phi)))
                row.append(len(verts))
                verts.append(c + (R @ p_loc))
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
# Whorl Soot UV Atlas Layout (>=14px Inter-Island Gutters)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    pad = 0.0070
    atlas: dict[str, AtlasRect] = {}

    def add_rect(name, role, u0, v0, u1, v1, meta=None):
        atlas[name] = AtlasRect(name, role, u0 + pad, v0 + pad, u1 - pad, v1 - pad, meta)

    # Top-left (u: 0.00..0.46, v: 0.56..1.00): Glazed terracotta amphora pot (huge resolution for razor-sharp glowing eyes!)
    add_rect("pot_body", "terracotta_pot", 0.00, 0.56, 0.46, 1.00)

    # Top-right (u: 0.46..1.00, v: 0.56..1.00): 5 interlocked ember-lined charcoal smoke rings
    for i, r in enumerate(build_grid_rects("smoke_ring", "ember_smoke_ring", 5, 3, 2, 0.46, 0.56, 1.00, 1.00, pad=pad,
                                           meta_fn=lambda idx: {"ring_idx": idx})):
        atlas[f"smoke_ring_{i}"] = r

    # Middle-left (u: 0.00..0.52, v: 0.28..0.56): Charcoal magician's cape & belly cummerbund sash
    add_rect("cape_main", "charcoal_cloth", 0.00, 0.28, 0.30, 0.56)
    add_rect("belly_sash", "charcoal_sash", 0.30, 0.28, 0.52, 0.56)

    # Middle-right (u: 0.52..1.00, v: 0.28..0.56): Brass bangles (4), brass clasps (2), wand ring, wand shaft
    for i, r in enumerate(build_grid_rects("bangle", "antique_brass", 4, 2, 2, 0.52, 0.28, 0.76, 0.56, pad=pad)):
        atlas[f"bangle_{i}"] = r
    for i, r in enumerate(build_grid_rects("clasp", "antique_brass", 2, 2, 1, 0.76, 0.42, 1.00, 0.56, pad=pad)):
        atlas[f"clasp_{i}"] = r
    add_rect("wand_ring", "antique_brass", 0.76, 0.28, 0.90, 0.42)
    add_rect("wand_shaft", "ebony_wand", 0.90, 0.28, 1.00, 0.42)

    # Bottom band (u: 0.00..1.00, v: 0.00..0.28): Arms, elbows, hands/fingers, prancing legs & slipper feet (18 parts -> 6x3 grid)
    for i, r in enumerate(build_grid_rects("clay_limb", "terracotta_limb", 18, 6, 3, 0.00, 0.00, 1.00, 0.28, pad=pad)):
        atlas[f"clay_limb_{i}"] = r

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
# Whorl Soot Sculpt Assembly
# ---------------------------------------------------------------------------
def build_whorl_soot_mesh():
    mb = MeshBuilder()
    atlas = build_atlas_layout()

    # Pot local coordinate frame (tilted jauntily back-left: -17 deg around Y!)
    pot_center = Vector((-0.055, 0.00, 0.355))
    pot_tilt_y = math.radians(-17.0)
    pot_R = Euler((0.0, pot_tilt_y, 0.0), "XYZ").to_matrix()

    def pot_to_world(p) -> Vector:
        return pot_center + (pot_R @ Vector(p))

    # =========================================================================
    # 1. GLAZED TERRACOTTA AMPHORA / KILN-POT BODY WITH FLARED CONCAVE MOUTH
    # =========================================================================
    # Lathe profile (r, z_local) in pot local space:
    # Bottom pole at z=-0.205, plump belly at z=-0.04 (r=0.208), pinched neck at z=+0.175 (r=0.105),
    # wide flared concave lip at z=+0.245 (r=0.156), dropping inside dark soot bowl to z=+0.145!
    pot_profile = [
        (0.000, -0.205),  # 0: bottom pole
        (0.115, -0.188),  # 1: lower belly base
        (0.185, -0.125),  # 2: lower curve
        (0.210, -0.025),  # 3: widest plump belly
        (0.195,  0.070),  # 4: upper shoulder (below eyes)
        (0.152,  0.145),  # 5: eye brow shoulder
        (0.105,  0.188),  # 6: pinched amphora neck
        (0.158,  0.242),  # 7: flared outer mouth lip
        (0.142,  0.252),  # 8: smooth top lip crest
        (0.095,  0.215),  # 9: inner concave funnel wall
        (0.055,  0.165),  # 10: deep dark soot chimney interior
        (0.000,  0.155),  # 11: inner throat floor
    ]
    mb.add_lathe("pot_body", "terracotta_pot", pot_profile, segs=16,
                 rect=atlas["pot_body"], center=pot_center, rot_euler=(0.0, pot_tilt_y, 0.0),
                 front_minus_y=True)

    # =========================================================================
    # 2. WRAPPED CHARCOAL-BLACK BELLY CUMMERBUND / SASH
    # =========================================================================
    # Snugly hugs the widest tilted belly of the pot (z_local in [-0.10..+0.055])!
    sash_profile = [
        (0.000, -0.102),
        (0.214, -0.098),
        (0.228, -0.055),
        (0.226,  0.005),
        (0.212,  0.055),
        (0.000,  0.052),
    ]
    # Actually better: use a closed torus-like waist wrap around the pot belly so inner caps don't show!
    # Wait: `add_lathe` with poles INSIDE the pot (at r=0) is 100% hidden inside the pot AND zero cap seams!
    # Let's make sure the sash sticks out cleanly ~16mm outside pot_body (`r = 0.226` vs `0.210`)!
    mb.add_lathe("belly_sash", "charcoal_sash", sash_profile, segs=16,
                 rect=atlas["belly_sash"], center=pot_center, rot_euler=(0.0, pot_tilt_y, 0.0),
                 front_minus_y=True)

    # =========================================================================
    # 3. BILLOWING CHARCOAL MAGICIAN'S CAPE & TWIN POLISHED BRASS SHOULDER CLASPS
    # =========================================================================
    cp_R, cp_C = 5, 7
    cp_out, cp_in = [], []
    for r_i in range(cp_R):
        t = r_i / (cp_R - 1)
        ro, ri = [], []
        for c_i in range(cp_C):
            u = -1.0 + 2.0 * (c_i / (cp_C - 1))
            ang = math.radians(95.0 - u * 98.0)
            # Collar hugs cleanly outside upper pot shoulder (`r = 0.182` at `lz = 0.132`) -> ZERO back poke-through!
            rad = 0.182 + 0.138 * (t ** 1.15)
            left_sweep = max(0.0, (0.38 - u) / 1.38) ** 1.25
            pleat = 0.032 * math.sin(u * math.pi * 2.5) * (t ** 1.15)
            lx = rad * math.cos(ang) - 0.195 * left_sweep * (t ** 1.08) + pleat * 0.45
            ly = rad * math.sin(ang) + 0.052 * t + pleat
            lz = 0.132 - 0.345 * (t ** 1.05) + 0.055 * left_sweep * t
            p_w = pot_to_world((lx, ly, lz))
            n_w = (p_w - pot_center).normalized()
            thk = 0.015 * (1.0 - 0.28 * t)
            ro.append(p_w)
            ri.append(p_w - n_w * thk)
        cp_out.append(ro); cp_in.append(ri)
    mb.add_thick_sheet("cape_main", "charcoal_cloth", cp_out, cp_in, rect=atlas["cape_main"])

    # Twin gleaming polished antique-brass shoulder clasps pinning the cape onto the pot!
    clasp_locs = [
        pot_to_world((-0.158, -0.075, 0.122)),
        pot_to_world(( 0.148, -0.082, 0.126)),
    ]
    for idx, cloc in enumerate(clasp_locs):
        mb.add_sphere(f"clasp_{idx}", "antique_brass", center=cloc, radius=0.025,
                      segs=7, rings=3, rect=atlas[f"clasp_{idx}"], scale_xyz=(1.0, 0.72, 1.0))

    # =========================================================================
    # 4. RIGHT THEATRICAL ARM (-X), 4 SNUG STACKED BRASS BANGLES & 3-FINGERED HAND
    # =========================================================================
    r_shld  = pot_to_world((-0.165, -0.010, 0.075))
    r_elbow = Vector((-0.305, -0.020, 0.382))
    r_wrist = Vector((-0.395, -0.025, 0.495))

    mb.add_tube("r_uarm", "terracotta_limb", [r_shld, r_shld.lerp(r_elbow, 0.5), r_elbow],
                [0.026, 0.021, 0.022], segs=6, rect=atlas["clay_limb_0"], cap_scale=0.30)
    mb.add_sphere("r_elbow", "terracotta_limb", center=r_elbow, radius=0.024,
                  segs=6, rings=3, rect=atlas["clay_limb_1"])
    mb.add_tube("r_farm", "terracotta_limb", [r_elbow, r_elbow.lerp(r_wrist, 0.5), r_wrist],
                [0.022, 0.020, 0.021], segs=6, rect=atlas["clay_limb_2"], cap_scale=0.30)

    # 4 Stacked Chunky Gleaming Antique-Brass Bangles snugly hugging right forearm (inner_r < 0.020 -> 100% connected!)
    farm_dir = (r_wrist - r_elbow).normalized()
    bangle_rot = Vector((0.0, 0.0, 1.0)).rotation_difference(farm_dir).to_euler()
    for b_i in range(4):
        frac = 0.22 + b_i * 0.18
        bc = r_elbow.lerp(r_wrist, frac)
        br = 0.0295 - b_i * 0.0012
        mb.add_torus(f"bangle_{b_i}", "antique_brass", center=bc,
                     major_r=br, minor_r=0.0115, major_segs=9, minor_segs=4,
                     rect=atlas[f"bangle_{b_i}"], rot_euler=bangle_rot)

    mb.add_sphere("r_palm", "terracotta_limb", center=r_wrist, radius=0.026,
                  segs=6, rings=3, rect=atlas["clay_limb_3"], scale_xyz=(1.1, 0.85, 1.0))
    r_finger_tips = [
        r_wrist + Vector((-0.055, -0.010,  0.072)),
        r_wrist + Vector((-0.078,  0.005,  0.028)),
        r_wrist + Vector((-0.050, -0.025, -0.020)),
    ]
    for f_i, ftip in enumerate(r_finger_tips):
        fmid = r_wrist.lerp(ftip, 0.55) + Vector((0.0, -0.006, 0.008))
        mb.add_tube(f"r_finger_{f_i}", "terracotta_limb", [r_wrist, fmid, ftip],
                    [0.013, 0.011, 0.0085], segs=4, rect=atlas[f"clay_limb_{4 + f_i}"], cap_scale=0.40)

    # =========================================================================
    # 5. LEFT WAND-WIELDING ARM (+X), HAND & EBONY/BRASS BUBBLE-BLOWER WAND
    # =========================================================================
    l_shld  = pot_to_world(( 0.165, -0.010, 0.075))
    l_elbow = Vector(( 0.218, -0.015, 0.492))
    l_wrist = Vector(( 0.305, -0.026, 0.652))

    mb.add_tube("l_uarm", "terracotta_limb", [l_shld, l_shld.lerp(l_elbow, 0.5), l_elbow],
                [0.026, 0.021, 0.022], segs=6, rect=atlas["clay_limb_7"], cap_scale=0.30)
    mb.add_sphere("l_elbow", "terracotta_limb", center=l_elbow, radius=0.024,
                  segs=6, rings=3, rect=atlas["clay_limb_8"])
    mb.add_tube("l_farm", "terracotta_limb", [l_elbow, l_elbow.lerp(l_wrist, 0.5), l_wrist],
                [0.021, 0.019, 0.021], segs=6, rect=atlas["clay_limb_9"], cap_scale=0.30)

    mb.add_sphere("l_palm", "terracotta_limb", center=l_wrist, radius=0.028,
                  segs=6, rings=3, rect=atlas["clay_limb_10"], scale_xyz=(1.05, 0.90, 1.05))
    wand_bot = Vector((0.288, -0.028, 0.616))
    wand_top = Vector((0.376, -0.040, 0.802))
    wand_dir = (wand_top - wand_bot).normalized()

    l_finger_specs = [
        (l_wrist + Vector((-0.022, -0.018,  0.028)), l_wrist + Vector(( 0.008, -0.024,  0.036))),
        (l_wrist + Vector(( 0.018, -0.016,  0.012)), l_wrist + Vector(( 0.028, -0.024,  0.018))),
        (l_wrist + Vector(( 0.016, -0.014, -0.014)), l_wrist + Vector(( 0.024, -0.022, -0.008))),
    ]
    for f_i, (fmid, ftip) in enumerate(l_finger_specs):
        mb.add_tube(f"l_finger_{f_i}", "terracotta_limb", [l_wrist, fmid, ftip],
                    [0.013, 0.011, 0.0085], segs=4, rect=atlas[f"clay_limb_{11 + f_i}"], cap_scale=0.35)

    mb.add_tube("wand_shaft", "ebony_wand", [wand_bot, wand_bot.lerp(wand_top, 0.5), wand_top],
                [0.0095, 0.0088, 0.0082], segs=6, rect=atlas["wand_shaft"], cap_scale=0.20, flat_caps=True)

    # Gleaming polished antique-brass wand ring clearly visible in front-right of smoke ring #5!
    wand_ring_r = 0.062
    wand_ring_c = wand_top + wand_dir * (wand_ring_r - 0.006)
    mb.add_torus("wand_ring", "antique_brass", center=wand_ring_c,
                 major_r=wand_ring_r, minor_r=0.0095, major_segs=14, minor_segs=4,
                 rect=atlas["wand_ring"],
                 rot_euler=(math.radians(82.0), math.radians(-12.0), math.radians(-38.0)))

    # =========================================================================
    # 6. FIVE INTERLOCKED PUFFY CHARCOAL-SOOT EMBER-LINED SMOKE RINGS!
    # =========================================================================
    smoke_ring_specs = [
        ((-0.112, -0.002, 0.652), 0.068, 0.025, (84.0, -10.0, -28.0), 0.0),
        ((-0.022, -0.005, 0.722), 0.080, 0.028, (82.0, -12.0, -26.0), 1.1),
        (( 0.080, -0.008, 0.788), 0.090, 0.031, (80.0, -12.0, -24.0), 2.3),
        (( 0.190, -0.010, 0.850), 0.100, 0.034, (78.0, -10.0, -22.0), 3.4),
        (( 0.302, -0.012, 0.902), 0.106, 0.036, (76.0,  -8.0, -20.0), 4.6),
    ]
    for r_i, (rc, maj_r, min_r, rdeg, pph) in enumerate(smoke_ring_specs):
        mb.add_torus(f"smoke_ring_{r_i}", "ember_smoke_ring", center=rc,
                     major_r=maj_r, minor_r=min_r, major_segs=12, minor_segs=6,
                     rect=atlas[f"smoke_ring_{r_i}"],
                     rot_euler=tuple(math.radians(a) for a in rdeg),
                     puff_amp=0.14, puff_freq=6, puff_phase=pph, aspect_z=1.08)

    # =========================================================================
    # 7. PLAYFUL PRANCING CLAY LEGS & SLIPPER FEET (RIGHT FOOT GROUNDED AT Z = 0.000!)
    # =========================================================================
    # Grounded Right Leg (-X side) planted squarely on Z = 0.000
    r_hip   = pot_to_world((-0.105, -0.010, -0.145))
    r_ankle = Vector((-0.132, -0.015, 0.038))
    mb.add_tube("r_leg", "terracotta_limb", [r_hip, r_hip.lerp(r_ankle, 0.5), r_ankle],
                [0.044, 0.035, 0.030], segs=6, rect=atlas["clay_limb_14"], cap_scale=0.30)

    def flat_slipper_deform(p: Vector) -> Vector:
        # Flat sole on bottom (p.z < 0 -> compressed flat), slight flared elf-slipper toe toward -Y!
        z_v = p.z * 0.25 if p.z < 0.0 else p.z
        toe_stretch = 1.18 if p.y < 0.0 else 0.85
        return Vector((p.x, p.y * toe_stretch, z_v))

    mb.add_sphere("r_foot", "terracotta_limb", center=(-0.138, -0.030, 0.012), radius=1.0,
                  segs=7, rings=4, rect=atlas["clay_limb_15"],
                  scale_xyz=(0.056, 0.068, 0.044), rot_euler=(0.0, 0.0, math.radians(18.0)),
                  deform_fn=flat_slipper_deform)

    # Kicked-Up Playful Left Leg (+X side) prancing cheerfully in mid-air!
    l_hip   = pot_to_world(( 0.115, -0.010, -0.155))
    l_ankle = Vector(( 0.155, -0.025, 0.148))
    mb.add_tube("l_leg", "terracotta_limb", [l_hip, l_hip.lerp(l_ankle, 0.5), l_ankle],
                [0.044, 0.036, 0.030], segs=6, rect=atlas["clay_limb_16"], cap_scale=0.30)

    mb.add_sphere("l_foot", "terracotta_limb", center=(0.178, -0.035, 0.150), radius=1.0,
                  segs=7, rings=4, rect=atlas["clay_limb_17"],
                  scale_xyz=(0.054, 0.066, 0.042),
                  rot_euler=(math.radians(32.0), math.radians(-48.0), math.radians(-22.0)),
                  deform_fn=flat_slipper_deform)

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
    return np.clip(1.0 - edge / 0.055, 0.0, 1.0) ** 2.0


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
    albedo = np.full((S, S, 3), [0.42, 0.14, 0.08], dtype=np.float32)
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
        seed = 300 + idx_r * 23
        n_lo  = value_noise_2d(U, V, 5.0, 5.0, seed=seed)
        n_mid = value_noise_2d(U, V, 14.0, 14.0, seed=seed + 5)
        n_hi  = value_noise_2d(U, V, 32.0, 32.0, seed=seed + 9)

        col = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.ones((h, w), dtype=np.float32)
        rgh = np.full((h, w), 0.42, dtype=np.float32)
        met = np.zeros((h, w), dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role in ("terracotta_pot", "terracotta_limb"):
            # Rich toasted burnished terracotta-sienna glaze matching whorl_soot.jpg's exact value & warmth!
            deep = np.array([0.16, 0.04, 0.02], dtype=np.float32)
            mid  = np.array([0.38, 0.11, 0.05], dtype=np.float32)
            hi   = np.array([0.56, 0.18, 0.09], dtype=np.float32)

            t_c = np.clip(0.22 + 0.48 * n_lo + 0.22 * n_mid + 0.08 * n_hi, 0.0, 1.0)
            col = np.where(
                t_c[:, :, None] < 0.5,
                deep[None, None, :] * (1 - 2 * t_c[:, :, None]) + mid[None, None, :] * (2 * t_c[:, :, None]),
                mid[None, None, :] * (2 - 2 * t_c[:, :, None]) + hi[None, None, :] * (2 * t_c[:, :, None] - 1),
            )
            craq = voronoi_cracks_2d(U, V, 10, 8, seed=seed + 13) if role == "terracotta_pot" else np.zeros_like(U)
            col = col * (1.0 - 0.48 * craq[:, :, None]) + deep[None, None, :] * (0.48 * craq[:, :, None])
            ao  = np.clip(0.86 + 0.14 * n_lo - 0.24 * craq, 0.52, 1.0)
            rgh = np.clip(0.30 + 0.14 * n_mid + 0.25 * craq, 0.22, 0.72)
            hgt = 0.52 + 0.06 * n_mid + 0.04 * n_hi - 0.14 * craq

            if role == "terracotta_pot":
                soot_in = np.clip((V - 0.77) / 0.07, 0.0, 1.0)
                soot_col = np.array([0.04, 0.03, 0.03], dtype=np.float32)
                col = col * (1.0 - 0.94 * soot_in[:, :, None]) + soot_col[None, None, :] * (0.94 * soot_in[:, :, None])
                rgh = rgh * (1.0 - soot_in) + 0.92 * soot_in
                ao  = ao * (1.0 - 0.65 * soot_in)

                # MISCHIEVOUS NARROW SLANTED GLOWING EMBER-ORANGE EYES on upper front shoulder!
                for side_s in (-1.0, +1.0):
                    eu = 0.50 + side_s * 0.058
                    ev = 0.520
                    ang = side_s * math.radians(20.0)
                    ca, sa = math.cos(ang), math.sin(ang)
                    du0 = U - eu
                    dv0 = V - ev
                    lx = du0 * ca + dv0 * sa
                    ly = -du0 * sa + dv0 * ca
                    rx, ry = 0.050, 0.0135
                    ey_d = (lx / rx) ** 2 + (ly / ry) ** 2
                    slot = np.clip(1.0 - np.maximum(0.0, ey_d - 0.85) / 0.55, 0.0, 1.0)
                    glow = np.clip(1.0 - ey_d * 1.35, 0.0, 1.0) ** 0.80
                    hot  = np.clip(1.0 - ey_d * 2.8, 0.0, 1.0)

                    slot_col = np.array([0.03, 0.01, 0.01], dtype=np.float32)
                    emb_col  = np.array([1.00, 0.42, 0.02], dtype=np.float32)
                    hot_col  = np.array([1.00, 0.92, 0.34], dtype=np.float32)
                    e_rgb    = emb_col[None, None, :] * (1 - hot[:, :, None]) + hot_col[None, None, :] * hot[:, :, None]

                    col = col * (1.0 - 0.95 * slot[:, :, None]) + slot_col[None, None, :] * (0.95 * slot[:, :, None])
                    col = col * (1.0 - glow[:, :, None]) + e_rgb * glow[:, :, None]
                    emi = np.maximum(emi, e_rgb * glow[:, :, None] * 1.0)
                    rgh = np.where(slot > 0.3, 0.20, rgh)
                    hgt = hgt - 0.24 * slot + 0.06 * glow

        elif role == "ember_smoke_ring":
            # ICONIC PUFFY DARK CHARCOAL SOOT CLOUD WITH BLAZING MOLTEN EMBER INNER RIM!
            # In `add_torus`: V = 0.50 is the INNER hole rim facing the ring center!
            # V = 0.0 and V = 1.0 are the OUTER cloudy soot rim!
            d_inner = np.abs(V - 0.50) * 2.0  # 0 at inner hole rim, 1 at outer soot edge!
            # Organic cloud billow bumps
            puff = 0.52 * n_mid + 0.33 * n_hi + 0.15 * n_lo

            # Billowy dark matte charcoal-gray soot cloud
            soot_dk  = np.array([0.07, 0.07, 0.08], dtype=np.float32)
            soot_md  = np.array([0.16, 0.15, 0.17], dtype=np.float32)
            soot_hi  = np.array([0.26, 0.25, 0.28], dtype=np.float32)
            soot_col = np.where(
                puff[:, :, None] < 0.5,
                soot_dk[None, None, :] * (1 - 2 * puff[:, :, None]) + soot_md[None, None, :] * (2 * puff[:, :, None]),
                soot_md[None, None, :] * (2 - 2 * puff[:, :, None]) + soot_hi[None, None, :] * (2 * puff[:, :, None] - 1),
            )

            # Blazing fiery molten-ember inner rim mask modulated by wispy smoke noise!
            ember_w = np.clip(1.0 - (d_inner + 0.14 * (puff - 0.5)) / 0.44, 0.0, 1.0)
            ember_hot = np.clip(1.0 - (d_inner + 0.08 * (puff - 0.5)) / 0.22, 0.0, 1.0)

            emb_red = np.array([0.92, 0.22, 0.01], dtype=np.float32)
            emb_org = np.array([1.00, 0.52, 0.04], dtype=np.float32)
            emb_yel = np.array([1.00, 0.88, 0.30], dtype=np.float32)
            e_col = np.where(
                ember_hot[:, :, None] < 0.5,
                emb_red[None, None, :] * (1 - 2 * ember_hot[:, :, None]) + emb_org[None, None, :] * (2 * ember_hot[:, :, None]),
                emb_org[None, None, :] * (2 - 2 * ember_hot[:, :, None]) + emb_yel[None, None, :] * (2 * ember_hot[:, :, None] - 1),
            )

            col = soot_col * (1.0 - ember_w[:, :, None]) + e_col * ember_w[:, :, None]
            # Strong glowing orange-gold emission strictly along the blazing inner ember ring!
            emi = e_col * (ember_w[:, :, None] ** 1.25) * (0.75 + 0.25 * ember_hot[:, :, None])
            ao  = np.clip(0.58 + 0.42 * puff + 0.35 * ember_w, 0.45, 1.0)
            rgh = np.clip(0.94 - 0.30 * ember_w, 0.55, 0.98)
            hgt = 0.42 + 0.32 * puff

        elif role in ("charcoal_cloth", "charcoal_sash"):
            # Matte deep charcoal-black magician's cape & wrapped belly sash
            dk  = np.array([0.05, 0.05, 0.06], dtype=np.float32)
            md  = np.array([0.11, 0.11, 0.12], dtype=np.float32)
            hi  = np.array([0.18, 0.18, 0.20], dtype=np.float32)
            grain = 0.5 + 0.25 * n_hi + 0.25 * np.sin(U * math.pi * 80.0)
            if role == "charcoal_sash":
                # Diagonal wrapped cummerbund fabric folds
                folds = 0.5 + 0.5 * np.sin((V * 7.0 + U * 1.2) * math.pi * 2.0)
            else:
                folds = 0.5 + 0.5 * np.sin(U * math.pi * 8.0 + n_lo * 2.0)
            t_f = np.clip(0.22 + 0.48 * folds + 0.22 * n_lo + 0.08 * grain, 0.0, 1.0)
            col = np.where(
                t_f[:, :, None] < 0.5,
                dk[None, None, :] * (1 - 2 * t_f[:, :, None]) + md[None, None, :] * (2 * t_f[:, :, None]),
                md[None, None, :] * (2 - 2 * t_f[:, :, None]) + hi[None, None, :] * (2 * t_f[:, :, None] - 1),
            )
            ao  = np.clip(0.55 + 0.45 * folds, 0.42, 1.0)
            rgh = np.clip(0.88 + 0.08 * n_hi, 0.82, 0.96)
            hgt = 0.44 + 0.24 * folds + 0.06 * n_hi

        elif role == "antique_brass":
            # Gleaming burnished antique gold-brass bangles, shoulder clasps & wand hoop!
            br_dk = np.array([0.46, 0.34, 0.12], dtype=np.float32)
            br_hi = np.array([0.88, 0.72, 0.34], dtype=np.float32)
            t_b = np.clip(0.32 + 0.48 * n_lo + 0.20 * n_mid, 0.0, 1.0)
            col = br_dk[None, None, :] * (1 - t_b[:, :, None]) + br_hi[None, None, :] * t_b[:, :, None]
            met = np.full((h, w), 0.90, dtype=np.float32)
            rgh = np.clip(0.24 + 0.14 * n_hi, 0.18, 0.42)
            ao  = np.clip(0.84 + 0.16 * n_lo, 0.70, 1.0)
            hgt = 0.50 + 0.06 * n_hi

        elif role == "ebony_wand":
            # Sleek dark satin ebony/gunmetal wand shaft
            col[:] = np.array([0.10, 0.10, 0.12], dtype=np.float32) * (0.75 + 0.45 * n_lo[:, :, None])
            met[:] = 0.45
            rgh[:] = 0.36
            ao[:]  = 0.90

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
    bsdf.inputs["Emission Strength"].default_value = 1.85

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

    world = bpy.data.worlds.new("WhorlSoot_Studio")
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
    add_area_light("Key_FL",  (-1.60, -2.20, 2.05), t, 158.0, 1.6, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.45), t, 120.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.95, 0.92))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="whorl_soot_proof_"))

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

    # Matched 3/4 matching whorl_soot.jpg (slight front-right 3/4 showing mouth, 5 ember smoke rings, eyes & cape!)
    im_3q = render_view("matched_3q", (0.45, -1.86, 0.62), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y) straight-on circus shelf view!
    im_front = render_view("front", (0.0, -1.94, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Back/Side 3/4 showcasing pleated magician's cape, bangles & ember smoke ring chain!
    im_back_3q = render_view("side_back", (-1.15, 1.54, 0.66), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 6,174t | RIGHT: New Whorl Soot)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "whorl_soot":
            orig_obj = o
            orig_obj.name = "orig_whorl_soot"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.59
    HERO_SCALE = SHELF_MAX_M  # Exact 0.698m prize-acts shelf scale!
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(44, 18, 12), outline=(244, 134, 42))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (whorl_soot.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 16, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(56, 22, 14))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(244, 134, 42), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Whorl Soot (whorl_soot, Gallery #547, Pocket Circus) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 246, 238), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(232, 218, 206), font=f_sub,
    )

    row_meta = [
        ("COLOR", (142, 48, 22), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 56), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 238, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 22, 16))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 244, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(214, 118, 42), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly terracotta pot-magician mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_whorl_soot_mesh()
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
        "gallery_id": 547,
        "home": "prize-acts",
        "collection": "Pocket Circus",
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
