#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Old Fathom (`old_fathom`, Gallery #496, Abyss)

Hunched abyssal pilgrim sculpted from weathered pale-ash gnarled driftwood draped in a heavy
patchwork grey-taupe burlap cloak and deep peaked hood. Features a recessed vertical tree-knot
driftwood face opening into a pitch-black hollow void with a single warm glowing abyssal pinprick
eye, a worn brown leather drawstring pouch suspended on leather cords at mid-chest, a massive
outstretched gnarled 5-fingered driftwood right offering hand (-X reaching forward -Y), a tall
dark charred-wood walking staff tipped with a forged-iron ferrule spike gripped in his left
driftwood hand (+X), and sturdy bent driftwood legs flaring into huge splayed 5-toed root-feet.

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `old_fathom`:
  - Target budget: ~1,500–1,900 tris (~51–61% reduction vs 3,843 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_OldFathom`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero global UV overlaps!)
  - Exact engine root node name: "old_fathom"
  - Extras: {"model": "old_fathom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges, 0 global UV overlaps!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 `proof_sheet.png` (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/old_fathom"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/old_fathom.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "old_fathom"
ASSET_NAME = "old_fathom"
DISPLAY_NAME = "Old Fathom"
GALLERY_ID = 496
COLLECTION = "Abyss"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_OldFathom"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3843
ORIG_MAX_M = 0.779
ORIG_DIMS_BLENDER = [0.78329, 0.74038, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Global Overlaps, >=14px Gutters)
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
        uu = min(1.0, max(0.0, u))
        vv = min(1.0, max(0.0, v))
        return (self.u0 + uu * (self.u1 - self.u0), self.v0 + vv * (self.v1 - self.v0))


def build_grid_rects(
    specs: list[tuple[str, str, dict]],
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.0068,
) -> dict[str, AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = {}
    for i, (nm, role, meta) in enumerate(specs):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.009 and rv1 > rv0 + 0.009, f"Cell too small for {nm}"
        out[nm] = AtlasRect(nm, role, ru0, rv0, ru1, rv1, meta)
    return out


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Verified Outward Winding & Zero Inconsistent Edges)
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

    def _add_shell(
        self,
        name: str,
        role: str,
        local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: list[bool] | bool = True,
    ):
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
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            return c + (R @ q)

        verts = [xf(Vector((0.0, 0.0, 1.0))), xf(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs, sm_list = [], [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))
            sm_list.append(smooth)

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb))); sm_list.append(smooth)
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va))); sm_list.append(smooth)

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))
            sm_list.append(smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_list)

    def add_torus(
        self,
        name: str,
        role: str,
        center,
        major_r: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                rr = major_r + minor_r * math.cos(ph)
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * math.sin(ph) * sz))
                vp = c + (R @ p)
                row.append(len(verts))
                verts.append(vp)
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0 = 0.02 + 0.96 * (i / segs_u)
            u1 = 0.02 + 0.96 * ((i + 1) / segs_u)
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0 = 0.02 + 0.96 * (j / segs_v)
                v1 = 0.02 + 0.96 * ((j + 1) / segs_v)
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(
        self,
        name: str,
        role: str,
        points: list[tuple[float, float, float]],
        radii_xy: list[tuple[float, float] | float],
        segs: int,
        rect: AtlasRect,
        up_hint=(0.0, -1.0, 0.0),
        smooth: bool = True,
        cap_len_frac: float = 0.35,
        cap_end_len_frac: float | None = None,
        power: float = 1.0,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = (pts[1] - pts[0]).normalized()
            elif i == n_pts - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                t = t2 if t.length < 1e-5 else t.normalized()
            tangents.append(t)

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        if n0.cross(b0).dot(t0) < 0.0:
            n0 = -n0

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, _ = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        rm_s = 0.5 * (rxy[0][0] + rxy[0][1])
        rm_e = 0.5 * (rxy[-1][0] + rxy[-1][1])
        efrac = cap_len_frac if cap_end_len_frac is None else cap_end_len_frac
        p_s = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        p_e = pts[-1] + frames[-1][0] * (rm_e * efrac)
        verts = [p_s, p_e]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** power, ct) * rxi
                py = math.copysign(abs(st) ** power, st) * ryi
                vp = pts[i] + ni * px + bi * py
                row.append(len(verts))
                verts.append(vp)
            rings_idx.append(row)

        tris, uvs, sm = [], [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_pts - 1):
            va = 0.08 + 0.84 * (ri / (n_pts - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_pts - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_sculpted_mantle(
        self,
        name: str,
        role: str,
        ring_verts: list[list[Vector]],
        bot_cap: Vector,
        top_cap: Vector,
        rect: AtlasRect,
        smooth_side: bool = True,
    ):
        """Closed star-shaped multi-ring hull (e.g. hunched pilgrim cloak with scalloped hem)."""
        n_rings = len(ring_verts)
        segs = len(ring_verts[0])
        verts = [Vector(bot_cap), Vector(top_cap)]
        rings_idx = []
        for row in ring_verts:
            assert len(row) == segs
            idx_row = []
            for p in row:
                idx_row.append(len(verts))
                verts.append(Vector(p))
            rings_idx.append(idx_row)

        tris, uvs, sm = [], [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.07), (u0, 0.07)))
            sm.append(False)

        for ri in range(n_rings - 1):
            va = 0.07 + 0.86 * (ri / (n_rings - 1))
            vb = 0.07 + 0.86 * ((ri + 1) / (n_rings - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth_side)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth_side)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.93), (u1, 0.93)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_cloth_slab(
        self,
        name: str,
        role: str,
        grid_pts: list[list[Vector]],
        thickness: float,
        rect: AtlasRect,
        outward_hint,
        smooth: bool = True,
    ):
        nv = len(grid_pts)
        nu = len(grid_pts[0])
        assert nv >= 2 and nu >= 2

        normals = [[Vector((0.0, 0.0, 0.0)) for _ in range(nu)] for _ in range(nv)]
        for iv in range(nv):
            for iu in range(nu):
                p = grid_pts[iv][iu]
                hint = outward_hint(p) if callable(outward_hint) else outward_hint
                du = grid_pts[iv][min(nu - 1, iu + 1)] - grid_pts[iv][max(0, iu - 1)]
                dv = grid_pts[min(nv - 1, iv + 1)][iu] - grid_pts[max(0, iv - 1)][iu]
                n = du.cross(dv)
                if n.length < 1e-8:
                    n = hint.normalized()
                else:
                    n.normalize()
                if n.dot(hint) < 0.0:
                    n = -n
                normals[iv][iu] = n

        verts = []
        front_idx = [[0] * nu for _ in range(nv)]
        back_idx = [[0] * nu for _ in range(nv)]
        half_t = 0.5 * thickness
        for iv in range(nv):
            for iu in range(nu):
                p = grid_pts[iv][iu]
                n = normals[iv][iu]
                front_idx[iv][iu] = len(verts)
                verts.append(p + n * half_t)
                back_idx[iv][iu] = len(verts)
                verts.append(p - n * half_t)

        tris, uvs, sm = [], [], []
        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            for iu in range(nu - 1):
                uf0 = 0.03 + 0.44 * (iu / (nu - 1))
                uf1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
                ub0 = 0.53 + 0.44 * (iu / (nu - 1))
                ub1 = 0.53 + 0.44 * ((iu + 1) / (nu - 1))

                a, b, c, d = front_idx[iv][iu], front_idx[iv][iu + 1], front_idx[iv + 1][iu + 1], front_idx[iv + 1][iu]
                tris.append((a, b, c)); uvs.append(((uf0, v0), (uf1, v0), (uf1, v1))); sm.append(smooth)
                tris.append((a, c, d)); uvs.append(((uf0, v0), (uf1, v1), (uf0, v1))); sm.append(smooth)

                a2, b2, c2, d2 = back_idx[iv][iu], back_idx[iv][iu + 1], back_idx[iv + 1][iu + 1], back_idx[iv + 1][iu]
                tris.append((a2, c2, b2)); uvs.append(((ub0, v0), (ub1, v1), (ub1, v0))); sm.append(smooth)
                tris.append((a2, d2, c2)); uvs.append(((ub0, v0), (ub0, v1), (ub1, v1))); sm.append(smooth)

        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[0][iu], back_idx[0][iu], back_idx[0][iu + 1], front_idx[0][iu + 1]
            tris.append((a, b, c)); uvs.append(((u0, 0.04), (u0, 0.02), (u1, 0.02))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.04), (u1, 0.02), (u1, 0.04))); sm.append(False)

        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[nv - 1][iu], front_idx[nv - 1][iu + 1], back_idx[nv - 1][iu + 1], back_idx[nv - 1][iu]
            tris.append((a, b, c)); uvs.append(((u0, 0.96), (u1, 0.96), (u1, 0.98))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.96), (u1, 0.98), (u0, 0.98))); sm.append(False)

        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][0], front_idx[iv + 1][0], back_idx[iv + 1][0], back_idx[iv][0]
            tris.append((a, b, c)); uvs.append(((0.03, v0), (0.03, v1), (0.015, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.03, v0), (0.015, v1), (0.015, v0))); sm.append(False)

        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][nu - 1], back_idx[iv][nu - 1], back_idx[iv + 1][nu - 1], front_idx[iv + 1][nu - 1]
            tris.append((a, b, c)); uvs.append(((0.47, v0), (0.485, v0), (0.485, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.47, v0), (0.485, v1), (0.47, v1))); sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def normalize_to_contract(self):
        xs = [v.x for v in self.verts]
        ys = [v.y for v in self.verts]
        zs = [v.z for v in self.verts]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        min_z, max_z = min(zs), max(zs)
        cx = 0.5 * (min_x + max_x)
        cy = 0.5 * (min_y + max_y)
        ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
        assert ext > 1e-6
        s = 1.0 / ext
        self.verts = [Vector(((v.x - cx) * s, (v.y - cy) * s, (v.z - min_z) * s)) for v in self.verts]


# ---------------------------------------------------------------------------
# UV Atlas Layout — 45 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single watertight shell gets its OWN dedicated UV rectangle with
    pad >= 0.0068 (~14px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A: Hero Patchwork Burlap Cloak, Deep Peaked Hood & Outer Draped Flaps (u=[0.00..0.52], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("cloak_body",   "burlap_cloak", {}),
        ("hood_cowl",    "burlap_hood",  {}),
        ("cloak_flap_r", "burlap_cloak", {}),
        ("cloak_flap_l", "burlap_cloak", {}),
    ], cols=2, rows=2, u0=0.00, v0=0.52, u1=0.52, v1=1.00, pad=0.0068))

    # Zone B: Driftwood Knot Face, Abyssal Void Core, Glowing Eye Spark, Leather Pouch & Staff (u=[0.52..1.00], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("head_face_ring", "driftwood_face", {}),
        ("head_void_core", "abyss_void",     {}),
        ("abyss_spark",    "abyss_spark",    {}),
        ("spark_stem",     "abyss_void",     {}),
        ("pouch_body",     "leather_pouch",  {}),
        ("pouch_neck",     "leather_pouch",  {}),
        ("pouch_cord_r",   "leather_cord",   {}),
        ("pouch_cord_l",   "leather_cord",   {}),
        ("staff_shaft",    "dark_staff",     {}),
        ("staff_ferrule",  "iron_ferrule",   {}),
    ], cols=5, rows=2, u0=0.52, v0=0.52, u1=1.00, v1=1.00, pad=0.0068))

    # Zone C: Gnarled Driftwood Arms, Massive Offering Right Hand & Staff-Gripping Left Hand (u=[0.00..0.50], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("arm_r_upper",  "driftwood_limb", {}),
        ("arm_r_fore",   "driftwood_limb", {}),
        ("hand_r_palm",  "driftwood_hand", {}),
        ("hand_r_thumb", "driftwood_hand", {}),
        ("hand_r_f0",    "driftwood_hand", {}),
        ("hand_r_f1",    "driftwood_hand", {}),
        ("hand_r_f2",    "driftwood_hand", {}),
        ("hand_r_f3",    "driftwood_hand", {}),
        ("arm_l_upper",  "driftwood_limb", {}),
        ("arm_l_fore",   "driftwood_limb", {}),
        ("hand_l_palm",  "driftwood_hand", {}),
        ("hand_l_thumb", "driftwood_hand", {}),
        ("hand_l_f0",    "driftwood_hand", {}),
        ("hand_l_f1",    "driftwood_hand", {}),
        ("hand_l_f2",    "driftwood_hand", {}),
    ], cols=5, rows=3, u0=0.00, v0=0.00, u1=0.50, v1=0.52, pad=0.0068))

    # Zone D: Bent Gnarled Driftwood Legs, Broad Root-Feet & 10 Splayed Toes (u=[0.50..1.00], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("leg_r_thigh", "driftwood_limb", {}),
        ("leg_r_shin",  "driftwood_limb", {}),
        ("foot_r_base", "driftwood_foot", {}),
        ("leg_l_thigh", "driftwood_limb", {}),
        ("leg_l_shin",  "driftwood_limb", {}),
        ("foot_l_base", "driftwood_foot", {}),
        ("foot_r_t0",   "driftwood_foot", {}),
        ("foot_r_t1",   "driftwood_foot", {}),
        ("foot_r_t2",   "driftwood_foot", {}),
        ("foot_r_t3",   "driftwood_foot", {}),
        ("foot_r_t4",   "driftwood_foot", {}),
        ("foot_l_t0",   "driftwood_foot", {}),
        ("foot_l_t1",   "driftwood_foot", {}),
        ("foot_l_t2",   "driftwood_foot", {}),
        ("foot_l_t3",   "driftwood_foot", {}),
        ("foot_l_t4",   "driftwood_foot", {}),
    ], cols=4, rows=4, u0=0.50, v0=0.00, u1=1.00, v1=0.52, pad=0.0068))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Old Fathom (~1,760 tris, Single Outward Assembly!)
# ---------------------------------------------------------------------------
def build_old_fathom_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. HUNCHED PATCHWORK BURLAP CLOAK & DEEP PEAKED PILGRIM HOOD
    # =========================================================================
    # Sculpted hunched poncho/mantle with flaring draped folds & jagged diamond hem
    cloak_segs = 16
    # Ring profile: (z_base, cx, cy, rx, ry, hem_weight)
    ring_specs = [
        (0.285, -0.020,  0.042, 0.312, 0.242, 1.00),  # wide flaring jagged bottom hem
        (0.415, -0.022,  0.032, 0.304, 0.226, 0.45),  # lower draped tunic skirt
        (0.550, -0.020,  0.022, 0.302, 0.205, 0.12),  # mid chest (sloped cleanly behind face!)
        (0.680, -0.015,  0.028, 0.298, 0.194, 0.00),  # broad hunched shoulders
        (0.805, -0.008,  0.046, 0.228, 0.168, 0.00),  # upper hunchback arch behind hood
        (0.895,  0.002,  0.045, 0.138, 0.118, 0.00),  # hunchback crown
    ]
    cloak_rings: list[list[Vector]] = []
    for z_b, cx, cy, rx, ry, hw in ring_specs:
        row = []
        for s in range(cloak_segs):
            # th = -pi/2 is straight -Y (front), +pi/2 is +Y (back), 0 is +X, pi is -X
            th = -math.pi * 0.5 + 2.0 * math.pi * (s / cloak_segs)
            ct, st = math.cos(th), math.sin(th)
            # Rich organic vertical cloth drapery pleats (stronger toward the loose hem!)
            fold = 1.0 + (0.045 + 0.055 * hw) * math.cos(th * 5.0 + 0.4) + (0.025 + 0.035 * hw) * math.sin(th * 3.0)
            # Jagged hem modulation:
            #   - sharp front-center diamond point dipping down between knees (st ~ -1, ct ~ 0)
            #   - outer draped side & back hems hanging down loosely
            #   - front thigh arches lifted cleanly over knees so gnarled driftwood legs emerge boldly!
            front_peak = max(0.0, -st) ** 3.0
            back_drape = max(0.0, st) ** 1.5
            side_drape = (abs(ct) ** 2.2) * (0.65 + 0.35 * max(0.0, -ct))
            thigh_lift = (abs(ct * st) * 2.0) ** 1.7 * (1.0 if st < 0.0 else 0.15)
            dz_hem = hw * (-0.125 * front_peak - 0.095 * back_drape - 0.065 * side_drape + 0.092 * thigh_lift)
            y_sweep = 0.032 * max(0.0, st) * hw
            x = cx + rx * ct * fold
            y = cy + ry * st * fold + y_sweep
            z = z_b + dz_hem
            row.append(Vector((x, y, z)))
        cloak_rings.append(row)

    mb.add_sculpted_mantle(
        "cloak_body",
        "burlap_cloak",
        cloak_rings,
        bot_cap=Vector((-0.020, 0.042, 0.320)),
        top_cap=Vector((0.005, 0.038, 0.935)),
        rect=atlas["cloak_body"],
        smooth_side=True,
    )

    # Wide draped poncho cape flap overhanging the right (-X) driftwood shoulder/arm
    fr_nv, fr_nu = 4, 3
    fr_grid: list[list[Vector]] = []
    for iv in range(fr_nv):
        tv = iv / (fr_nv - 1)  # 0 = low outer trailing corner, 1 = high shoulder crest
        z_c = 0.250 + tv * 0.460
        x_c = -0.375 + 0.135 * (tv ** 1.25)
        y_c = 0.048 - 0.052 * tv
        w_y = 0.155 * (1.0 - 0.22 * tv)
        row = []
        for iu in range(fr_nu):
            tu = (iu / (fr_nu - 1)) - 0.5
            row.append(Vector((x_c + 0.032 * abs(tu), y_c + tu * 2.0 * w_y, z_c + 0.036 * abs(tu) * (1.0 - tv))))
        fr_grid.append(row)
    mb.add_cloth_slab(
        "cloak_flap_r",
        "burlap_cloak",
        fr_grid,
        thickness=0.020,
        rect=atlas["cloak_flap_r"],
        outward_hint=Vector((-0.94, -0.10, 0.32)).normalized(),
        smooth=True,
    )

    # Draped outer cloak flap overhanging the left (+X) shoulder above the staff-gripping arm
    fl_nv, fl_nu = 4, 3
    fl_grid: list[list[Vector]] = []
    for iv in range(fl_nv):
        tv = iv / (fl_nv - 1)
        z_c = 0.335 + tv * 0.370
        x_c = 0.312 - 0.098 * (tv ** 1.25)
        y_c = 0.035 - 0.045 * tv
        w_y = 0.138 * (1.0 - 0.20 * tv)
        row = []
        for iu in range(fl_nu):
            tu = (iu / (fl_nu - 1)) - 0.5
            row.append(Vector((x_c - 0.026 * abs(tu), y_c + tu * 2.0 * w_y, z_c + 0.028 * abs(tu) * (1.0 - tv))))
        fl_grid.append(row)
    mb.add_cloth_slab(
        "cloak_flap_l",
        "burlap_cloak",
        fl_grid,
        thickness=0.020,
        rect=atlas["cloak_flap_l"],
        outward_hint=Vector((0.94, -0.08, 0.32)).normalized(),
        smooth=True,
    )

    # Deep wide peaked pilgrim hood sweeping proudly forward over the hollow driftwood face!
    # Parameterized cleanly: iu = front-to-back depth along +Y, iv = arch angle phi from +118° to -118°
    hood_nv, hood_nu = 7, 4
    hood_c = Vector((0.015, -0.165, 0.778))
    hood_grid: list[list[Vector]] = []
    for iv in range(hood_nv):
        tv = iv / (hood_nv - 1)
        phi = math.radians(118.0 - tv * 236.0)  # +118° (+X cheek) -> 0° (peaked crown) -> -118° (-X cheek)
        sp, cp = math.sin(phi), math.cos(phi)
        peak_boost = 0.044 * (max(0.0, cp) ** 2.6)  # soft pointed medieval monk hood crest!
        row = []
        for iu in range(hood_nu):
            tu = iu / (hood_nu - 1)  # 0 = wide overhanging front brim (-Y), 1 = blended deep into hunchback (+Y)
            flare = 1.0 + 0.07 * math.sin(tu * math.pi)
            rx_h = (0.132 + 0.042 * tu) * flare
            rz_h = (0.156 + peak_boost * (1.0 - 0.30 * tu)) * flare
            x = hood_c.x + rx_h * sp
            y = (-0.268 - 0.032 * max(0.0, cp)) + tu * 0.310
            z = hood_c.z + rz_h * cp - 0.018 * tu
            row.append(Vector((x, y, z)))
        hood_grid.append(row)
    mb.add_cloth_slab(
        "hood_cowl",
        "burlap_hood",
        hood_grid,
        thickness=0.022,
        rect=atlas["hood_cowl"],
        outward_hint=lambda p: Vector((p.x - hood_c.x, -0.14, p.z - hood_c.z)).normalized(),
        smooth=True,
    )

    # =========================================================================
    # 2. RECESSED DRIFTWOOD TREE-KNOT FACE, ABYSSAL VOID & GLOWING PINPRICK EYE
    # =========================================================================
    # Bold vertical ovoid gnarled driftwood torus proudly framing the deep dark hollow face cavity!
    mb.add_torus(
        "head_face_ring",
        "driftwood_face",
        center=(0.015, -0.188, 0.772),
        major_r=0.078,
        minor_r=0.035,
        segs_u=12,
        segs_v=6,
        rect=atlas["head_face_ring"],
        rot_euler=(math.pi * 0.5, 0.0, 0.0),
        scale_xyz=(0.80, 1.12, 1.32),
        smooth=True,
    )

    # Pitch-black solid recessed abyssal core seated BEHIND the open driftwood face ring
    # Front wall sits at y = -0.112 - 0.056 = -0.168, leaving a true 5.5cm dark recessed cave behind the face rim!
    mb.add_sphere(
        "head_void_core",
        "abyss_void",
        center=(0.015, -0.112, 0.772),
        radius=0.080,
        segs=8,
        rings=4,
        rect=atlas["head_void_core"],
        scale_xyz=(0.90, 0.70, 1.28),
        smooth=True,
    )

    # Single warm incandescent golden-white pinprick eye glowing inside the pitch-black abyssal cave!
    mb.add_sphere(
        "abyss_spark",
        "abyss_spark",
        center=(0.015, -0.182, 0.778),
        radius=0.0095,
        segs=6,
        rings=3,
        rect=atlas["abyss_spark"],
        smooth=True,
    )
    # Hidden pitch-black stem piercing cleanly through head_void_core's front wall (guarantees 1 connected assembly!)
    mb.add_loft_tube(
        "spark_stem",
        "abyss_void",
        points=[
            (0.015, -0.178, 0.778),
            (0.015, -0.135, 0.778),
        ],
        radii_xy=[0.0040, 0.0040],
        segs=4,
        rect=atlas["spark_stem"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.25,
    )

    # =========================================================================
    # 3. WORN BROWN LEATHER DRAWSTRING POUCH & SUSPENSION CORDS
    # =========================================================================
    mb.add_sphere(
        "pouch_body",
        "leather_pouch",
        center=(0.012, -0.200, 0.545),
        radius=0.042,
        segs=8,
        rings=4,
        rect=atlas["pouch_body"],
        scale_xyz=(0.95, 0.74, 1.15),
        smooth=True,
    )
    mb.add_loft_tube(
        "pouch_neck",
        "leather_pouch",
        points=[
            (0.012, -0.195, 0.578),
            (0.012, -0.190, 0.602),
        ],
        radii_xy=[(0.019, 0.016), (0.024, 0.020)],
        segs=6,
        rect=atlas["pouch_neck"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.25,
    )
    mb.add_loft_tube(
        "pouch_cord_r",
        "leather_cord",
        points=[
            (0.005, -0.190, 0.596),
            (-0.032, -0.188, 0.660),
            (-0.068, -0.185, 0.728),
        ],
        radii_xy=[0.0052, 0.0052, 0.0052],
        segs=4,
        rect=atlas["pouch_cord_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.20,
    )
    mb.add_loft_tube(
        "pouch_cord_l",
        "leather_cord",
        points=[
            (0.019, -0.190, 0.596),
            (0.056, -0.186, 0.660),
            (0.088, -0.182, 0.728),
        ],
        radii_xy=[0.0052, 0.0052, 0.0052],
        segs=4,
        rect=atlas["pouch_cord_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.20,
    )

    # =========================================================================
    # 4. MASSIVE OUTSTRETCHED GNARLED DRIFTWOOD RIGHT ARM & OFFERING HAND (-X)
    # =========================================================================
    mb.add_loft_tube(
        "arm_r_upper",
        "driftwood_limb",
        points=[
            (-0.225, -0.005, 0.635),
            (-0.312, -0.028, 0.555),
            (-0.342, -0.072, 0.462),
        ],
        radii_xy=[0.072, 0.068, 0.064],
        segs=6,
        rect=atlas["arm_r_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "arm_r_fore",
        "driftwood_limb",
        points=[
            (-0.338, -0.072, 0.462),
            (-0.295, -0.148, 0.418),
            (-0.238, -0.215, 0.382),
        ],
        radii_xy=[0.064, 0.062, 0.058],
        segs=6,
        rect=atlas["arm_r_fore"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.28,
    )
    # Massive, broad, upturned cupped gnarled driftwood offering palm reaching boldly forward (-Y)!
    mb.add_loft_tube(
        "hand_r_palm",
        "driftwood_hand",
        points=[
            (-0.242, -0.206, 0.385),
            (-0.202, -0.268, 0.348),
            (-0.162, -0.314, 0.330),
        ],
        radii_xy=[(0.062, 0.036), (0.086, 0.032), (0.082, 0.028)],
        segs=6,
        rect=atlas["hand_r_palm"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.25,
        power=0.82,
    )
    # 5 huge distinct thick gnarled splayed driftwood fingers curling gently upward!
    r_fingers = [
        ("hand_r_thumb", [(-0.246, -0.228, 0.376), (-0.310, -0.285, 0.382), (-0.340, -0.332, 0.362)], [0.028, 0.024, 0.017]),
        ("hand_r_f0",    [(-0.216, -0.292, 0.338), (-0.212, -0.360, 0.318), (-0.188, -0.408, 0.334)], [0.025, 0.022, 0.016]),
        ("hand_r_f1",    [(-0.172, -0.304, 0.330), (-0.142, -0.376, 0.314), (-0.102, -0.422, 0.332)], [0.026, 0.023, 0.016]),
        ("hand_r_f2",    [(-0.130, -0.298, 0.334), (-0.086, -0.362, 0.324), (-0.046, -0.400, 0.344)], [0.024, 0.021, 0.015]),
        ("hand_r_f3",    [(-0.100, -0.280, 0.346), (-0.052, -0.332, 0.342), (-0.014, -0.360, 0.362)], [0.021, 0.018, 0.014]),
    ]
    for fnm, fpts, frads in r_fingers:
        mb.add_loft_tube(
            fnm,
            "driftwood_hand",
            points=fpts,
            radii_xy=frads,
            segs=5,
            rect=atlas[fnm],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.42,
        )

    # =========================================================================
    # 5. LEFT DRIFTWOOD ARM, GRIPPING HAND & TALL IRON-SHOD WALKING STAFF (+X)
    # =========================================================================
    mb.add_loft_tube(
        "arm_l_upper",
        "driftwood_limb",
        points=[
            (0.205,  0.018, 0.618),
            (0.265, -0.004, 0.562),
            (0.296, -0.025, 0.575),
        ],
        radii_xy=[0.060, 0.054, 0.048],
        segs=6,
        rect=atlas["arm_l_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "arm_l_fore",
        "driftwood_limb",
        points=[
            (0.290, -0.024, 0.575),
            (0.322, -0.046, 0.635),
            (0.348, -0.062, 0.692),
        ],
        radii_xy=[0.048, 0.045, 0.042],
        segs=6,
        rect=atlas["arm_l_fore"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.28,
    )
    mb.add_loft_tube(
        "hand_l_palm",
        "driftwood_hand",
        points=[
            (0.345, -0.058, 0.675),
            (0.358, -0.060, 0.728),
        ],
        radii_xy=[(0.042, 0.032), (0.042, 0.030)],
        segs=6,
        rect=atlas["hand_l_palm"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.28,
    )
    # 4 gnarled driftwood fingers gripping firmly across the front (-Y) of the tall walking staff!
    l_grip_fingers = [
        ("hand_l_thumb", [(0.330, -0.088, 0.742), (0.372, -0.095, 0.752)], [0.017, 0.014]),
        ("hand_l_f0",    [(0.378, -0.072, 0.735), (0.322, -0.100, 0.730)], [0.017, 0.015]),
        ("hand_l_f1",    [(0.382, -0.070, 0.708), (0.320, -0.102, 0.703)], [0.018, 0.015]),
        ("hand_l_f2",    [(0.376, -0.068, 0.680), (0.322, -0.098, 0.676)], [0.016, 0.014]),
    ]
    for fnm, fpts, frads in l_grip_fingers:
        mb.add_loft_tube(
            fnm,
            "driftwood_hand",
            points=fpts,
            radii_xy=frads,
            segs=5,
            rect=atlas[fnm],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.40,
        )

    # Tall dark charred/weathered wooden walking staff reaching straight to Z_max = 1.000!
    mb.add_loft_tube(
        "staff_shaft",
        "dark_staff",
        points=[
            (0.296, -0.058, 0.092),
            (0.308, -0.066, 0.285),
            (0.322, -0.072, 0.495),
            (0.342, -0.075, 0.710),
            (0.362, -0.074, 0.875),
            (0.375, -0.072, 0.992),
        ],
        radii_xy=[0.019, 0.022, 0.024, 0.025, 0.023, 0.021],
        segs=8,
        rect=atlas["staff_shaft"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    # Tapered forged-iron ferrule spike capping the bottom of the staff right onto Z = 0.000!
    mb.add_loft_tube(
        "staff_ferrule",
        "iron_ferrule",
        points=[
            (0.292, -0.056, 0.016),
            (0.294, -0.057, 0.055),
            (0.296, -0.058, 0.102),
        ],
        radii_xy=[0.006, 0.015, 0.022],
        segs=8,
        rect=atlas["staff_ferrule"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=2.60,   # crisp conical iron tip landing smoothly at Z = 0.000!
        cap_end_len_frac=0.25,
    )

    # =========================================================================
    # 6. BENT GNARLED DRIFTWOOD LEGS & HUGE SPLAYED 5-TOED ROOT-FEET (Z = 0.0)
    # =========================================================================
    # Right Leg (-X, viewer's left)
    mb.add_loft_tube(
        "leg_r_thigh",
        "driftwood_limb",
        points=[
            (-0.135,  0.008, 0.425),
            (-0.185, -0.042, 0.325),
            (-0.200, -0.075, 0.228),
        ],
        radii_xy=[0.074, 0.066, 0.058],
        segs=6,
        rect=atlas["leg_r_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "leg_r_shin",
        "driftwood_limb",
        points=[
            (-0.200, -0.072, 0.232),
            (-0.195, -0.042, 0.145),
            (-0.190, -0.022, 0.058),
        ],
        radii_xy=[0.058, 0.056, 0.064],
        segs=6,
        rect=atlas["leg_r_shin"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.28,
    )
    mb.add_loft_tube(
        "foot_r_base",
        "driftwood_foot",
        points=[
            (-0.186,  0.028, 0.036),
            (-0.195, -0.040, 0.034),
            (-0.208, -0.105, 0.030),
        ],
        radii_xy=[(0.064, 0.034), (0.088, 0.032), (0.086, 0.026)],
        segs=8,
        rect=atlas["foot_r_base"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.30,
        power=0.85,
    )
    # 5 wide splayed gnarled driftwood root-toes on Right Foot (-X) resting squarely on Z = 0.000!
    r_toe_angles = [-138.0, -118.0, -100.0, -82.0, -64.0]
    r_toe_lens = [0.082, 0.098, 0.104, 0.096, 0.080]
    r_toe_rads = [(0.022, 0.017), (0.023, 0.018), (0.024, 0.018), (0.022, 0.017), (0.020, 0.016)]
    r_foot_anchor = Vector((-0.205, -0.082, 0.022))
    for ti, (ang_deg, tlen, (rx_t, rz_t)) in enumerate(zip(r_toe_angles, r_toe_lens, r_toe_rads)):
        rad = math.radians(ang_deg)
        d = Vector((math.cos(rad), math.sin(rad), 0.0))
        p0 = r_foot_anchor + d * 0.025 + Vector((0.0, 0.0, 0.004))
        p1 = r_foot_anchor + d * (0.025 + tlen)
        p1.z = rz_t * 0.92  # gently kisses Z = 0.000!
        mb.add_loft_tube(
            f"foot_r_t{ti}",
            "driftwood_foot",
            points=[tuple(p0), tuple(p1)],
            radii_xy=[(rx_t, rz_t), (rx_t * 0.72, rz_t * 0.85)],
            segs=5,
            rect=atlas[f"foot_r_t{ti}"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.38,
        )

    # Left Leg (+X, viewer's right)
    mb.add_loft_tube(
        "leg_l_thigh",
        "driftwood_limb",
        points=[
            (0.115,  0.022, 0.435),
            (0.165, -0.028, 0.342),
            (0.168, -0.055, 0.245),
        ],
        radii_xy=[0.072, 0.064, 0.056],
        segs=6,
        rect=atlas["leg_l_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "leg_l_shin",
        "driftwood_limb",
        points=[
            (0.168, -0.052, 0.248),
            (0.132, -0.010, 0.155),
            (0.118,  0.008, 0.060),
        ],
        radii_xy=[0.056, 0.054, 0.062],
        segs=6,
        rect=atlas["leg_l_shin"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.28,
    )
    mb.add_loft_tube(
        "foot_l_base",
        "driftwood_foot",
        points=[
            (0.105,  0.048, 0.036),
            (0.132, -0.012, 0.034),
            (0.158, -0.072, 0.030),
        ],
        radii_xy=[(0.062, 0.034), (0.086, 0.032), (0.084, 0.026)],
        segs=8,
        rect=atlas["foot_l_base"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.30,
        power=0.85,
    )
    # 5 wide splayed gnarled driftwood root-toes on Left Foot (+X) resting squarely on Z = 0.000!
    l_toe_angles = [-110.0, -92.0, -74.0, -56.0, -38.0]
    l_toe_lens = [0.082, 0.098, 0.104, 0.096, 0.080]
    l_toe_rads = [(0.022, 0.017), (0.023, 0.018), (0.024, 0.018), (0.022, 0.017), (0.020, 0.016)]
    l_foot_anchor = Vector((0.148, -0.055, 0.022))
    for ti, (ang_deg, tlen, (rx_t, rz_t)) in enumerate(zip(l_toe_angles, l_toe_lens, l_toe_rads)):
        rad = math.radians(ang_deg)
        d = Vector((math.cos(rad), math.sin(rad), 0.0))
        p0 = l_foot_anchor + d * 0.025 + Vector((0.0, 0.0, 0.004))
        p1 = l_foot_anchor + d * (0.025 + tlen)
        p1.z = rz_t * 0.92
        mb.add_loft_tube(
            f"foot_l_t{ti}",
            "driftwood_foot",
            points=[tuple(p0), tuple(p1)],
            radii_xy=[(rx_t, rz_t), (rx_t * 0.72, rz_t * 0.85)],
            segs=5,
            rect=atlas[f"foot_l_t{ti}"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.38,
        )

    # Normalize cleanly to contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    mb.normalize_to_contract()

    mesh = bpy.data.meshes.new(ASSET_NAME)
    mesh.from_pydata([tuple(v) for v in mb.verts], [], mb.faces)
    mesh.update()

    for p, sm in zip(mesh.polygons, mb.face_smooth):
        p.use_smooth = sm

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        f_uvs = mb.face_uvs[fi]
        for li_off, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = f_uvs[li_off]

    obj = bpy.data.objects.new(ASSET_NAME, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Texture Painting (4 x 1024x1024 PNGs + 6px Gutter Dilation)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, freq_y: float, freq_x: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gh = max(2, int(round(freq_y)) + 2)
    gw = max(2, int(round(freq_x)) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)

    ys = np.linspace(0.0, freq_y, h, dtype=np.float32)
    xs = np.linspace(0.0, freq_x, w, dtype=np.float32)
    iy = np.floor(ys).astype(np.int32)
    ix = np.floor(xs).astype(np.int32)
    fy = ys - iy
    fx = xs - ix
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)

    v00 = grid[iy[:, None], ix[None, :]]
    v10 = grid[iy[:, None], ix[None, :] + 1]
    v01 = grid[iy[:, None] + 1, ix[None, :]]
    v11 = grid[iy[:, None] + 1, ix[None, :] + 1]
    a = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    b = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return a * (1.0 - fy[:, None]) + b * fy[:, None]


def fbm_2d(h: int, w: int, base_f: float, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.55
    norm = 0.0
    for o in range(octaves):
        f = base_f * (2.0 ** o)
        acc += amp * value_noise_2d(h, w, f, f, seed + o * 131)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def dilate_islands(img: np.ndarray, mask: np.ndarray, pixels: int = 6) -> np.ndarray:
    out = img.copy()
    filled = mask.copy()
    for _ in range(pixels):
        h, w = filled.shape
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((h, w), dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            sy0 = max(0, -dy); sy1 = min(h, h - dy)
            sx0 = max(0, -dx); sx1 = min(w, w - dx)
            dy0 = max(0, dy);  dy1 = min(h, h + dy)
            dx0 = max(0, dx);  dx1 = min(w, w + dx)
            m = filled[sy0:sy1, sx0:sx1]
            wgt = 1.0 if (dy == 0 or dx == 0) else 0.707
            acc[dy0:dy1, dx0:dx1] += out[sy0:sy1, sx0:sx1] * (m[..., None] * wgt)
            cnt[dy0:dy1, dx0:dx1] += m * wgt
        grow = (~filled) & (cnt > 0.0)
        if not np.any(grow):
            break
        out[grow] = acc[grow] / cnt[grow, None]
        filled[grow] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height, dtype=np.float32)
    gy = np.zeros_like(height, dtype=np.float32)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height, dtype=np.float32)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    nrm = np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)
    return np.clip(nrm, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.28, 0.27, 0.26], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.80, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    burlap_hi = np.array([0.34, 0.33, 0.315], dtype=np.float32)
    burlap_lo = np.array([0.115, 0.112, 0.108], dtype=np.float32)
    wood_hi = np.array([0.68, 0.64, 0.58], dtype=np.float32)
    wood_lo = np.array([0.22, 0.20, 0.17], dtype=np.float32)
    leather_hi = np.array([0.35, 0.22, 0.13], dtype=np.float32)
    leather_lo = np.array([0.11, 0.065, 0.038], dtype=np.float32)
    staff_hi = np.array([0.22, 0.20, 0.18], dtype=np.float32)
    staff_lo = np.array([0.06, 0.055, 0.05], dtype=np.float32)
    iron_hi = np.array([0.56, 0.57, 0.60], dtype=np.float32)
    iron_lo = np.array([0.24, 0.25, 0.27], dtype=np.float32)

    for idx, (nm, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * W)))
        x1 = min(W, int(math.ceil(rect.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)))
        ch, cw = y1 - y0, x1 - x0
        if ch <= 0 or cw <= 0:
            continue

        lu = np.linspace(0.0, 1.0, cw, dtype=np.float32)[None, :]
        lv = np.linspace(1.0, 0.0, ch, dtype=np.float32)[:, None]  # lv=1 top, lv=0 bottom
        seed = 4960 + idx * 97
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed)
        n_fine = fbm_2d(ch, cw, 14.0, 3, seed + 41)
        n_micro = fbm_2d(ch, cw, 30.0, 2, seed + 83)

        col = np.zeros((ch, cw, 3), dtype=np.float32)
        c_ao = np.ones((ch, cw), dtype=np.float32)
        c_rg = np.full((ch, cw), 0.78, dtype=np.float32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = np.full((ch, cw), 0.50, dtype=np.float32)
        c_em = np.zeros((ch, cw, 3), dtype=np.float32)

        role = rect.role

        if role in ("burlap_cloak", "burlap_hood"):
            # Weathered charcoal-taupe coarse burlap/linen sackcloth with subtle organic stitched patchwork!
            weave_u = 0.5 + 0.5 * np.sin(lu * math.pi * 64.0)
            weave_v = 0.5 + 0.5 * np.sin(lv * math.pi * 64.0)
            weave = 0.5 * (weave_u + weave_v)

            # Organic slightly wavy patchwork panels with subtle tone variation
            pu_freq = 6.0 if role == "burlap_cloak" else 3.0
            pv_freq = 3.5 if role == "burlap_cloak" else 2.5
            lu_w = lu * pu_freq + (n_coarse - 0.5) * 0.14
            lv_w = lv * pv_freq + (n_coarse - 0.5) * 0.14
            pu = np.floor(lu_w)
            pv = np.floor(lv_w)
            patch_tone = 0.85 + 0.26 * (((pu * 17.0 + pv * 31.0 + idx) * 0.37) % 1.0)

            # Deep draped vertical cloth folds & subtle hem grime
            folds = 0.5 + 0.5 * np.sin(lu * math.pi * 12.0 + n_coarse * 2.4)
            hem_dirt = np.clip(0.76 + 0.24 * (lv / 0.30), 0.72, 1.0) if role == "burlap_cloak" else 1.0

            t = np.clip((0.20 + 0.38 * n_coarse + 0.26 * folds + 0.08 * weave) * patch_tone * hem_dirt, 0.0, 1.0)
            col = burlap_lo * (1.0 - t[..., None]) + burlap_hi * t[..., None]

            # Subtle hand-stitched patchwork seams (natural thread ridges, not harsh brick bars!)
            fu = lu_w % 1.0
            fv = lv_w % 1.0
            seam = (fu < 0.014) | (fu > 0.986) | (fv < 0.014) | (fv > 0.986)
            stitch_dash = ((np.sin(lv * math.pi * 76.0) > 0.35) & ((fu < 0.030) | (fu > 0.970))) | (
                (np.sin(lu * math.pi * 76.0) > 0.35) & ((fv < 0.030) | (fv > 0.970))
            )
            col = np.where(seam[..., None], col * 0.72, col)
            col = np.where(stitch_dash[..., None], col * 0.84, col)

            c_rg = np.clip(0.84 + 0.10 * n_fine - 0.04 * weave, 0.76, 0.96)
            c_ht = np.clip(0.40 + 0.30 * folds + 0.10 * weave - 0.14 * seam.astype(np.float32), 0.12, 0.92)
            c_ao = np.clip((0.68 + 0.28 * folds) * np.where(seam, 0.62, 1.0), 0.42, 1.0)

            if role == "burlap_hood":
                # Darken inside lining of the hood (back face U=[0.53..0.97] on add_cloth_slab!)
                inside_hood = lu > 0.50
                col = np.where(inside_hood[..., None], col * 0.42, col)
                c_ao = np.where(inside_hood, c_ao * 0.55, c_ao)

        elif role in ("driftwood_face", "driftwood_limb", "driftwood_hand", "driftwood_foot"):
            # Bleached weathered pale-ash gnarled driftwood with sinuous bark furrows & pits!
            warp = n_coarse * 2.4 + n_fine * 0.9
            grain_coord = (lv * 9.0 + warp) if role == "driftwood_face" else (lu * 14.0 + warp)
            grain = 0.5 + 0.5 * np.sin(grain_coord * math.pi * 2.0)
            ridge = grain ** 1.4
            # Small dark wormholes / porous driftwood pits
            pits = (n_micro > 0.84) & (n_fine < 0.48)
            t = np.clip(0.24 + 0.48 * ridge + 0.22 * n_coarse - 0.12 * (1.0 - n_fine), 0.0, 1.0)
            col = wood_lo * (1.0 - t[..., None]) + wood_hi * t[..., None]
            col = np.where(pits[..., None], wood_lo * 0.45, col)

            c_ht = np.clip(0.28 + 0.50 * ridge + 0.14 * n_fine - 0.28 * pits.astype(np.float32), 0.06, 0.94)
            c_rg = np.clip(0.72 + 0.18 * n_fine, 0.60, 0.92)
            c_ao = np.clip(0.58 + 0.38 * ridge, 0.44, 1.0)
            c_ao = np.where(pits, 0.30, c_ao)

            if role == "driftwood_face":
                # Shadowed weathered tree-knot face inside hood + pitch-dark hollow inner cavity wall!
                col = col * 0.72
                in_cavity = np.abs(lv - 0.50) < 0.22
                cavity_t = np.clip(1.0 - np.abs(lv - 0.50) / 0.22, 0.0, 1.0)
                col = col * (1.0 - 0.88 * cavity_t[..., None])
                c_ao = c_ao * (1.0 - 0.75 * cavity_t)
                c_rg = np.where(in_cavity, 0.94, c_rg)

        elif role == "abyss_void":
            # Pitch-black abyssal hollow cavity behind the driftwood face
            col = np.full((ch, cw, 3), [0.015, 0.015, 0.018], dtype=np.float32)
            c_ao = np.full((ch, cw), 0.20, dtype=np.float32)
            c_rg = np.full((ch, cw), 0.96, dtype=np.float32)
            c_ht = np.full((ch, cw), 0.50, dtype=np.float32)

        elif role == "abyss_spark":
            # Blazing single warm golden-white starlight pinprick deep inside the hollow void!
            col = np.full((ch, cw, 3), [1.00, 0.96, 0.82], dtype=np.float32)
            c_em = np.full((ch, cw, 3), [1.00, 0.92, 0.68], dtype=np.float32)
            c_ao = np.ones((ch, cw), dtype=np.float32)
            c_rg = np.full((ch, cw), 0.15, dtype=np.float32)
            c_ht = np.full((ch, cw), 0.50, dtype=np.float32)

        elif role in ("leather_pouch", "leather_cord"):
            # Oiled worn chestnut-brown leather pouch with vertical gathered drawstring pleats!
            pleats = 0.5 + 0.5 * np.sin(lu * math.pi * 16.0) * np.clip((lv - 0.45) / 0.55, 0.0, 1.0)
            t = np.clip(0.32 + 0.40 * n_coarse + 0.18 * pleats + 0.10 * n_fine, 0.0, 1.0)
            col = leather_lo * (1.0 - t[..., None]) + leather_hi * t[..., None]
            c_rg = np.clip(0.46 + 0.18 * n_fine, 0.36, 0.68)
            c_ht = 0.44 + 0.24 * pleats + 0.12 * n_fine
            c_ao = np.clip(0.68 + 0.30 * pleats, 0.54, 1.0)

        elif role == "dark_staff":
            # Dark charred bog-oak / weathered driftwood walking staff with vertical grain!
            grain = 0.5 + 0.5 * np.sin((lu * 18.0 + n_coarse * 2.2) * math.pi * 2.0)
            t = np.clip(0.22 + 0.48 * grain + 0.24 * n_coarse, 0.0, 1.0)
            col = staff_lo * (1.0 - t[..., None]) + staff_hi * t[..., None]
            c_rg = np.clip(0.66 + 0.20 * n_fine, 0.54, 0.88)
            c_ht = 0.32 + 0.42 * grain + 0.14 * n_fine
            c_ao = np.clip(0.62 + 0.34 * grain, 0.48, 1.0)

        elif role == "iron_ferrule":
            # Hammered weathered dark-iron conical ferrule spike with crisp top rim band
            t = np.clip(0.30 + 0.44 * n_coarse + 0.20 * n_fine, 0.0, 1.0)
            col = iron_lo * (1.0 - t[..., None]) + iron_hi * t[..., None]
            collar = lv > 0.82
            col = np.where(collar[..., None], col * 1.15, col)
            c_mt = np.full((ch, cw), 0.84, dtype=np.float32)
            c_rg = np.clip(0.38 + 0.20 * n_fine, 0.26, 0.62)
            c_ht = np.where(collar, 0.72, 0.48 + 0.16 * n_fine)
            c_ao = np.clip(0.76 + 0.24 * n_coarse, 0.64, 1.0)

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(c_ao, 0.0, 1.0)
        rough[y0:y1, x0:x1] = np.clip(c_rg, 0.04, 1.0)
        metal[y0:y1, x0:x1] = np.clip(c_mt, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(c_ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(c_em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    albedo_d = dilate_islands(albedo, mask, pixels=BLEED_PX)
    orm_d = dilate_islands(np.stack([ao, rough, metal], axis=-1), mask, pixels=BLEED_PX)
    height_d = dilate_islands(height[..., None], mask, pixels=BLEED_PX)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.6)
    emissive_d = dilate_islands(emissive, mask, pixels=BLEED_PX)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(np.rint(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_path)
    save_rgb(orm_d, orm_path)
    save_rgb(normal_d, normal_path)
    save_rgb(emissive_d, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (`M_OldFathom`)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    bsdf.inputs["Emission Strength"].default_value = 3.20
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

    t_alb = load_tex(albedo_path, "sRGB", (-420, 320))
    t_orm = load_tex(orm_path, "Non-Color", (-420, 40))
    t_nrm = load_tex(normal_path, "Non-Color", (-420, -240))
    t_emi = load_tex(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-140, 40)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    ao_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = ao_grp
    ao_node.location = (180, -380)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -240)
    nrm_map.inputs["Strength"].default_value = 1.0
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    y = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    u8 = np.clip(np.rint(y), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles(w: int, h: int, samples: int = 24):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.2159, 0.2159, 0.2159, 1.0)
    bg.inputs[1].default_value = 0.90


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(name: str, loc, target, energy: float, size: float, color=(1.0, 1.0, 1.0)):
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
    add_area_light("Key_FL",  (-1.60, -2.25, 2.05), t, 180.0, 1.6, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 125.0, 1.8, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 155.0, 1.6, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.35), t, 115.0, 1.5, (0.97, 0.99, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.24, 0.23, 0.25), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="old_fathom_proof_"))
    try:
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

        # Matched 3/4 Front-Left matching old_fathom.jpg (outstretched right hand + hood + staff!)
        im_3q = render_view("matched_3q", (-0.52, -1.85, 0.62), (0.02, -0.02, 0.49), lens=50.0)
        # Front (-Y) straight-on hero silhouette showcasing hollow knot face, leather pouch & splayed root-feet!
        im_front = render_view("front", (0.0, -1.96, 0.52), (0.0, 0.0, 0.49), lens=50.0)
        # Side/Back 3/4 showcasing hunched patchwork cloak, draped flaps & staff grip!
        im_back_3q = render_view("side_back", (1.28, 1.48, 0.66), (0.0, 0.0, 0.49), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 3,843t | RIGHT: New) at max_m = 0.779m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
        orig_obj = None
        for o in list(bpy.data.objects):
            if o.name == MODEL_ID:
                orig_obj = o
                orig_obj.name = f"orig_{MODEL_ID}"
            else:
                bpy.data.objects.remove(o, do_unlink=True)
        assert orig_obj is not None

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        assert len(new_objs) == 1
        new_obj = new_objs[0]

        SHELF_Z = 0.45
        SHELF_SCALE = ORIG_MAX_M  # exact 0.779m world scale!
        X_SEP = 0.42
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.4, 0.95, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.96), (2.4, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.50, SHELF_Z + 0.46), (2.4, 0.05, 0.96), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.38))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.38), vfov_deg=75.0)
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
            for txt, cx in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
                bb = draw.textbbox((0, 0), txt, font=f)
                tw, th = bb[2] - bb[0], bb[3] - bb[1]
                x0, y0 = cx - tw // 2 - 7, h - th - 18
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 24, 28), outline=(168, 152, 128))
                draw.text((x0 + 7, y0 + 3), txt, fill=(246, 244, 238), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (old_fathom.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (18, 18, 20))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(28, 28, 32))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(168, 152, 128), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(248, 245, 238),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(206, 200, 190),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (112, 92, 68), 1),
            ("GRAYSCALE (Rec.709)", (58, 58, 62), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 248, 242, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 33, 36))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 243, 236), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(144, 132, 114), width=1)

        sheet.save(out_path, format="PNG")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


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

    print(f"[1/6] Building {MODEL_ID} hunched driftwood pilgrim & abyssal hood mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_old_fathom_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x {TEX_SIZE}x{TEX_SIZE} PBR textures ({BLEED_PX}px UV gutter dilation)...")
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
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run(
        [
            sys.executable,
            str(PREFLIGHT_SCRIPT),
            str(glb_path),
            "--model",
            MODEL_ID,
            "--expected-assemblies",
            str(EXPECTED_ASSEMBLIES),
        ],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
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
        "display_name": DISPLAY_NAME,
        "model": MODEL_ID,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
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
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "max_m_shelf": ORIG_MAX_M,
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_pack": "scenery/loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_delta": tri_count - ORIG_RAW_TRIS,
            "reduction_vs_raw_pct": red_raw,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU, Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"      Saved: {proof_path} ({proof_path.stat().st_size:,} bytes)")
    print("DONE!")


if __name__ == "__main__":
    main()
