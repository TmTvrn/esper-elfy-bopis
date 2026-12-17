#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Galeherd Oss (storm_imp, Gallery #47, Heroes)
Wind-swept storm imp with horned bone-white mask, glowing yellow eyes & jagged grin,
swept dark-purple quill mane, billowing cream sheepskin cloak, braided belt with
3 silver storm-glass flasks, 3 wrapped-ankle spear legs, metallic tuning-fork staff,
and crackling electric-yellow lightning arc.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for storm_imp:
  - Target budget: ~2,400-3,800 tris (vs 27,134 raw tris in station.glb = ~88% reduction!)
  - 1 OPAQUE PBR material (M_StormImp), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "storm_imp"
  - Extras: {"model": "storm_imp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/storm_imp"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/storm_imp.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "storm_imp"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_StormImp"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_STATION_TRIS = 27134
ORIGINAL_DIMS_BLENDER = [0.9998, 0.3738, 1.0]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Zero-Crossing Mesh Builders
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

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

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz):
            return c + (R @ Vector((px * radius * sx, py * radius * sy, pz * radius * sz)))

        verts = [xform(0.0, 0.0, 1.0), xform(0.0, 0.0, -1.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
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
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)
        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), rib_amp: float = 0.0,
                 rib_cycles: float = 0.0, cap_scale: float = 0.55, ref_up=None, closed_loop: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            elif i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        if ref_up is not None:
            ref = Vector(ref_up).normalized()
            if abs(ref.dot(t0)) > 0.95:
                ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        else:
            ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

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

        sa, sb = scale_ab
        verts, rings_idx = [], []

        def eval_ring(center_pt, ni, bi, r_base, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                rm = r_base * cap_mult
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        if not closed_loop:
            t_s, n_s, b_s = frames[0]
            r_s = rads[0]
            apex_start = len(verts)
            verts.append(pts[0] - t_s * (r_s * cap_scale * 0.90))
            rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.46), n_s, b_s, r_s, 0.72))

            for i in range(n_pts):
                t_along = i / max(1, n_pts - 1)
                rib = 1.0 + rib_amp * math.sin(2.0 * math.pi * rib_cycles * t_along) if rib_cycles > 0 else 1.0
                ti, ni, bi = frames[i]
                rings_idx.append(eval_ring(pts[i], ni, bi, rads[i] * rib, 1.0))

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.46), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.90))

            total_rings = len(rings_idx)
            total_steps = total_rings + 1
            tris, uvs = [], []

            v_r0 = 1.0 / total_steps
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
                uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

            for r in range(total_rings - 1):
                va = (r + 1) / total_steps
                vb = (r + 2) / total_steps
                ra, rb = rings_idx[r], rings_idx[r + 1]
                for j in range(segs):
                    jn = (j + 1) % segs
                    u0, u1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                    tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

            v_last = total_rings / total_steps
            last_row = rings_idx[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((last_row[j], last_row[jn], apex_end))
                uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)
        else:
            for i in range(n_pts):
                ti, ni, bi = frames[i]
                rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))
            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                va, vb = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    u0, u1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                    tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_curved_plate(self, name: str, role: str, grid_mid: list[list[Vector]],
                         grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect):
        """Closed thick curved mask/armor plate with smooth front/back & flat rim strips."""
        nz = len(grid_mid) - 1
        nx = len(grid_mid[0]) - 1
        half_t = 0.5 * thickness
        verts = []
        front_g, back_g = [], []
        for iz in range(nz + 1):
            rf, rb = [], []
            for ix in range(nx + 1):
                m = grid_mid[iz][ix]
                n = grid_norm[iz][ix].normalized()
                rf.append(len(verts)); verts.append(m + n * half_t)
                rb.append(len(verts)); verts.append(m - n * half_t)
            front_g.append(rf)
            back_g.append(rb)

        tris, uvs, smooth = [], [], []
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b = front_g[iz][ix], front_g[iz][ix + 1]
                c, d = front_g[iz + 1][ix + 1], front_g[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b = back_g[iz][ix], back_g[iz][ix + 1]
                c, d = back_g[iz + 1][ix + 1], back_g[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[0][ix], front_g[0][ix + 1]
            b0, b1 = back_g[0][ix], back_g[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[nz][ix], front_g[nz][ix + 1]
            b0, b1 = back_g[nz][ix], back_g[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][0], front_g[iz + 1][0]
            b0, b1 = back_g[iz][0], back_g[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][nx], front_g[iz + 1][nx]
            b0, b1 = back_g[iz][nx], back_g[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Galeherd Oss (storm_imp) Sculpt + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_storm_imp_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (High Texel Density on Mask, Cloak, Quills, Flasks & Lightning!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Bone Mask, Cream Sheepskin Cloak Lobes & Collar
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Swept Dark-Purple Quill Mane (11 Spines) + Lightning Arcs
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Sinewy Violet Body, 3 Legs, 2 Arms, Hands, Bone Claws
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Tuning-Fork Staff, Resonator Ring, 3 Glass Storm Flasks, Rope & Wraps
    # =========================================================================

    # --- TOP-LEFT: Hero Bone Mask + Billowing Cream Sheepskin Cloak ---
    r_mask = reg(AtlasRect("bone_mask", "bone_mask", 0.010, 0.720, 0.285, 0.990))
    cloak_rects = build_grid_rects("cloak", "wool_cloak", 6, cols=3, rows=2,
                                   u0=0.292, v0=0.510, u1=0.492, v1=0.990, pad=0.003)
    for r in cloak_rects:
        atlas.append(r)
    r_head_base = reg(AtlasRect("head_base", "imp_skin", 0.010, 0.510, 0.145, 0.710))
    r_torso = reg(AtlasRect("torso", "imp_skin", 0.152, 0.510, 0.285, 0.710))

    # --- TOP-RIGHT: 11 Swept Dark-Purple Quills + Electric-Yellow Lightning Arcs ---
    quill_rects = build_grid_rects("quill", "purple_quill", 12, cols=4, rows=3,
                                   u0=0.508, v0=0.610, u1=0.992, v1=0.990, pad=0.003)
    for r in quill_rects:
        atlas.append(r)
    bolt_rects = build_grid_rects("bolt", "lightning_arc", 6, cols=6, rows=1,
                                  u0=0.508, v0=0.508, u1=0.992, v1=0.600, pad=0.003)
    for r in bolt_rects:
        atlas.append(r)

    # --- BOT-LEFT: Sinewy Violet Limbs, Palms & 6 Bone Talons ---
    limb_rects = build_grid_rects("limb", "imp_skin", 7, cols=4, rows=2,
                                  u0=0.010, v0=0.200, u1=0.492, v1=0.492, pad=0.004)
    for r in limb_rects:
        atlas.append(r)
    claw_rects = build_grid_rects("claw", "ivory_claw", 6, cols=6, rows=1,
                                  u0=0.010, v0=0.010, u1=0.492, v1=0.190, pad=0.004)
    for r in claw_rects:
        atlas.append(r)

    # --- BOT-RIGHT: Tuning-Fork Staff, 3 Silver Storm Flasks, Rope Belt, Knot & 3 Ankle Wraps ---
    staff_rects = build_grid_rects("staff", "dark_steel", 4, cols=4, rows=1,
                                   u0=0.508, v0=0.360, u1=0.992, v1=0.492, pad=0.004)
    for r in staff_rects:
        atlas.append(r)
    flask_rects = build_grid_rects("flask", "silver_flask", 3, cols=3, rows=1,
                                   u0=0.508, v0=0.190, u1=0.810, v1=0.350, pad=0.004)
    for r in flask_rects:
        atlas.append(r)
    r_ring_res = reg(AtlasRect("resonator_ring", "brass_ring", 0.820, 0.190, 0.992, 0.350))
    rope_rects = build_grid_rects("rope", "black_rope", 7, cols=4, rows=2,
                                  u0=0.508, v0=0.010, u1=0.992, v1=0.180, pad=0.003)
    for r in rope_rects:
        atlas.append(r)

    # =========================================================================
    # 1. SINEWY VIOLET TORSO, CRANIUM & ICONIC HORNED WHITE BONE MASK
    #    Aspect target: W:D:H ~ 1.00 : 0.37 : 1.00 (matching storm_imp.jpg & station.glb!)
    # =========================================================================
    # Lean muscular violet-purple imp torso (broad shoulders tapering into narrow cinched waist!)
    mb.add_tube("torso", "imp_skin", [
        (-0.068,  0.008, 0.485),  # narrow pelvis
        (-0.048,  0.002, 0.560),  # sinewy waist
        (-0.025, -0.008, 0.655),  # angular chest
        ( 0.015, -0.018, 0.735),  # forward-hunched neck/shoulders
    ], [0.056, 0.050, 0.072, 0.062], segs=8, rect=r_torso, scale_ab=(0.82, 1.15), cap_scale=0.50)

    # Dark violet cranium backing behind the horned white bone mask
    head_ctr = Vector((0.042, -0.032, 0.768))
    mb.add_sphere("head_base", "imp_skin", head_ctr, 0.088, segs=9, rings=6, rect=r_head_base,
                  scale_xyz=(0.86, 1.04, 1.02), rot_euler=(math.radians(8), 0.0, math.radians(-16)))

    # ICONIC HORNED BONE-WHITE MASK (Swept-up twin temple horns + V-pointed chin + angled front face!)
    # Built as a smooth curved thick sculpted mask plate angled slightly right (+X) toward the lightning hand!
    m_nx, m_nz = 4, 4
    m_ctr = Vector((0.052, -0.058, 0.765))
    mask_rot = Euler((math.radians(10), 0.0, math.radians(-18)), "XYZ").to_matrix()
    m_grid_m, m_grid_n = [], []
    for iz in range(m_nz + 1):
        tz = iz / m_nz  # 0 = top horned brow, 1 = sharp V-pointed chin!
        # Width narrows cleanly toward sharp pointed V-chin (tz=1 -> slim chin tip!)
        half_w = 0.095 * (1.0 - 0.80 * (tz ** 1.45)) + 0.018 * math.sin(math.pi * tz)
        row_m, row_n = [], []
        for ix in range(m_nx + 1):
            tx = ix / m_nx  # 0 = left cheek, 0.5 = nose ridge, 1 = right cheek
            sx = (tx - 0.5) * 2.0  # -1..+1
            # Swept-up twin wing-horns at outer top corners (tz=0, |sx|->1) dipping down in V at center brow!
            horn_lift = 0.052 * (abs(sx) ** 1.35) * ((1.0 - tz) ** 1.6) - 0.018 * (1.0 - abs(sx)) * (1.0 - tz)
            lx = sx * half_w
            lz = (0.5 - tz) * 0.168 + horn_lift
            # Sculpted convex prow curve (sharp central nose keel projecting forward -Y!)
            ly = -0.068 + 0.042 * (sx * sx) + 0.014 * ((tz - 0.45) ** 2)
            p_loc = Vector((lx, ly, lz))
            n_loc = Vector((sx * 0.55, -0.82, (0.35 - tz) * 0.25)).normalized()
            row_m.append(m_ctr + (mask_rot @ p_loc))
            row_n.append((mask_rot @ n_loc).normalized())
        m_grid_m.append(row_m)
        m_grid_n.append(row_n)
    mb.add_curved_plate("bone_mask", "bone_mask", m_grid_m, m_grid_n, thickness=0.018, rect=r_mask)

    # =========================================================================
    # 2. MASSIVE WIND-SWEPT DARK-PURPLE QUILL MANE (12 Sleek Curved Spines!)
    # =========================================================================
    # Streams dramatically upward & to viewer's left (-X) behind the horned bone mask!
    quill_specs = [
        # Upper crown crest quills sweeping high & left (peaking at Z=1.00!)
        ([(0.055, -0.025, 0.815), (0.048, -0.015, 0.905), (0.036,  0.002, 0.985)], [0.026, 0.018, 0.004]),
        ([(0.038, -0.018, 0.820), (0.002, -0.008, 0.922), (-0.045,  0.008, 1.000)], [0.028, 0.020, 0.004]),
        ([(0.022, -0.012, 0.815), (-0.048, -0.002, 0.920), (-0.135,  0.016, 0.996)], [0.030, 0.021, 0.004]),
        ([(0.008, -0.006, 0.805), (-0.105,  0.006, 0.908), (-0.235,  0.024, 0.978)], [0.032, 0.022, 0.004]),
        # Mid-sweep long dramatic hurricane quills streaming far left (-X)!
        ([(-0.005, 0.002, 0.790), (-0.165,  0.015, 0.880), (-0.345,  0.035, 0.925)], [0.032, 0.022, 0.004]),
        ([(-0.012, 0.012, 0.775), (-0.195,  0.026, 0.838), (-0.405,  0.048, 0.858)], [0.032, 0.022, 0.004]),
        ([(-0.018, 0.020, 0.758), (-0.215,  0.036, 0.792), (-0.435,  0.058, 0.792)], [0.030, 0.020, 0.004]),
        # Lower back flanking quills framing the sheepskin cloak
        ([(-0.015, 0.030, 0.742), (-0.185,  0.052, 0.742), (-0.375,  0.072, 0.718)], [0.028, 0.019, 0.004]),
        ([( 0.018, 0.028, 0.798), (-0.088,  0.068, 0.880), (-0.228,  0.102, 0.915)], [0.026, 0.018, 0.004]),
        ([( 0.004, 0.036, 0.772), (-0.135,  0.082, 0.822), (-0.305,  0.118, 0.826)], [0.026, 0.018, 0.004]),
        ([(-0.008, 0.042, 0.745), (-0.155,  0.092, 0.758), (-0.320,  0.128, 0.735)], [0.024, 0.016, 0.004]),
        ([( 0.068, -0.005, 0.805), (0.095,  0.012, 0.885), (0.098,  0.030, 0.950)], [0.022, 0.015, 0.004]),
    ]
    for i, (qpts, qrads) in enumerate(quill_specs):
        mb.add_tube(f"quill_{i}", "purple_quill", qpts, qrads, segs=5, rect=quill_rects[i],
                    scale_ab=(1.15, 0.72), cap_scale=0.45)

    # =========================================================================
    # 3. BILLOWING CREAM-WHITE SHEEPSKIN / WOOL STORM CLOAK + BLACK KNOT TIE
    # =========================================================================
    # Thick fluffy sheepskin collar wrapping around neck & right shoulder
    mb.add_tube("cloak_collar", "wool_cloak", [
        ( 0.025, -0.078, 0.658),
        ( 0.112, -0.042, 0.688),
        ( 0.128,  0.035, 0.728),
        ( 0.045,  0.072, 0.745),
        (-0.055,  0.058, 0.735),
        (-0.115, -0.018, 0.702),
        (-0.032, -0.076, 0.662),
    ], [0.042, 0.046, 0.048, 0.050, 0.054, 0.052, 0.042], segs=7, rect=cloak_rects[0],
       rib_amp=0.12, rib_cycles=8.0, cap_scale=0.50)

    # 4 Sweeping Wind-Whipped Sheepskin Cloak Billows streaming gracefully far left (-X)!
    cloak_billows = [
        ([(-0.082, 0.012, 0.720), (-0.210, 0.022, 0.742), (-0.348, 0.036, 0.724), (-0.462, 0.052, 0.675)],
         [0.058, 0.064, 0.052, 0.022]),
        ([(-0.095, 0.026, 0.682), (-0.238, 0.042, 0.692), (-0.382, 0.060, 0.662), (-0.484, 0.076, 0.608)],
         [0.056, 0.066, 0.054, 0.024]),
        ([(-0.088, 0.038, 0.642), (-0.215, 0.058, 0.628), (-0.345, 0.076, 0.584), (-0.438, 0.092, 0.525)],
         [0.050, 0.058, 0.046, 0.020]),
        ([(-0.066, 0.050, 0.610), (-0.172, 0.072, 0.580), (-0.285, 0.092, 0.538), (-0.362, 0.108, 0.492)],
         [0.044, 0.048, 0.038, 0.018]),
    ]
    for i, (cpts, crads) in enumerate(cloak_billows):
        mb.add_tube(f"cloak_billow_{i}", "wool_cloak", cpts, crads, segs=6, rect=cloak_rects[i + 1],
                    scale_ab=(0.78, 1.25), rib_amp=0.14, rib_cycles=6.0, cap_scale=0.48)

    # Extra fluffy right-shoulder cloak puff framing mask chin
    mb.add_sphere("cloak_puff_r", "wool_cloak", (0.118, -0.008, 0.708), 0.058, segs=7, rings=5,
                  rect=cloak_rects[5], scale_xyz=(0.95, 1.15, 1.05))

    # Black knotted cloak cord tie dangling down center chest!
    mb.add_sphere("cloak_knot", "black_rope", (0.022, -0.095, 0.652), 0.018, segs=6, rings=4, rect=rope_rects[0])
    mb.add_tube("cloak_tie_l", "black_rope", [(0.020, -0.094, 0.648), (0.012, -0.098, 0.604), (0.006, -0.096, 0.562)],
                [0.009, 0.008, 0.007], segs=5, rect=rope_rects[1], cap_scale=0.50)
    mb.add_tube("cloak_tie_r", "black_rope", [(0.025, -0.094, 0.648), (0.038, -0.098, 0.606), (0.050, -0.095, 0.566)],
                [0.009, 0.008, 0.007], segs=5, rect=rope_rects[2], cap_scale=0.50)

    # =========================================================================
    # 4. THREE SINEWY VIOLET SPEAR-LEGS WITH COILED BLACK ANKLE WRAPPINGS!
    #    Center-front leg grounds cleanly at Z=0.0, flanked by left & right rear legs!
    # =========================================================================
    # Leg 0: Center-Front Hero Leg grounded at Z = 0.0!
    mb.add_tube("leg_center", "imp_skin", [
        (-0.048,  0.002, 0.495),
        (-0.022, -0.035, 0.378),  # muscular thigh
        (-0.058, -0.020, 0.258),  # sinewy knee/shin
        (-0.088, -0.018, 0.128),  # wrapped ankle
        (-0.102, -0.015, 0.008),  # pointed spear-hoof touching Z=0.0!
    ], [0.052, 0.046, 0.036, 0.024, 0.009], segs=7, rect=limb_rects[0], cap_scale=0.50)

    # Leg 1: Left-Rear Swept Spear Leg (-X)
    mb.add_tube("leg_left", "imp_skin", [
        (-0.082,  0.015, 0.490),
        (-0.185,  0.018, 0.435),
        (-0.278,  0.024, 0.340),
        (-0.358,  0.028, 0.238),
        (-0.425,  0.030, 0.148),
    ], [0.048, 0.040, 0.032, 0.022, 0.009], segs=7, rect=limb_rects[1], cap_scale=0.50)

    # Leg 2: Right-Rear Swept Spear Leg (+X)
    mb.add_tube("leg_right", "imp_skin", [
        (-0.038,  0.015, 0.488),
        ( 0.045,  0.025, 0.415),
        ( 0.105,  0.038, 0.312),
        ( 0.156,  0.045, 0.220),
        ( 0.195,  0.048, 0.140),
    ], [0.046, 0.038, 0.030, 0.022, 0.009], segs=7, rect=limb_rects[2], cap_scale=0.50)

    # 3 Ribbed Coiled Black Ankle-Wraps hugging all 3 spear legs just above the hooves!
    mb.add_tube("ankle_wrap_c", "black_rope", [
        (-0.082, -0.018, 0.168), (-0.087, -0.017, 0.138), (-0.091, -0.016, 0.108),
    ], [0.032, 0.033, 0.030], segs=7, rect=rope_rects[3], rib_amp=0.16, rib_cycles=3.5, cap_scale=0.45)

    mb.add_tube("ankle_wrap_l", "black_rope", [
        (-0.342, 0.027, 0.258), (-0.362, 0.028, 0.232), (-0.382, 0.029, 0.208),
    ], [0.029, 0.030, 0.027], segs=7, rect=rope_rects[4], rib_amp=0.16, rib_cycles=3.5, cap_scale=0.45)

    mb.add_tube("ankle_wrap_r", "black_rope", [
        (0.142, 0.043, 0.246), (0.156, 0.045, 0.222), (0.168, 0.046, 0.198),
    ], [0.028, 0.029, 0.026], segs=7, rect=rope_rects[5], rib_amp=0.16, rib_cycles=3.5, cap_scale=0.45)

    # =========================================================================
    # 5. BRAIDED BLACK ROPE BELT + 3 GLOSSY SILVER STORM-CLOUD GLASS FLASKS
    # =========================================================================
    belt_pts = []
    for k in range(12):
        th = 2.0 * math.pi * k / 12
        belt_pts.append(Vector((-0.056 + 0.064 * math.cos(th), 0.002 + 0.054 * math.sin(th), 0.515 - 0.012 * math.sin(th))))
    mb.add_tube("rope_belt", "black_rope", belt_pts, 0.016, segs=6, rect=rope_rects[6], closed_loop=True)

    # 3 Glossy Pearl-Silver Glass Storm Flasks dangling across the front belt!
    flask_specs = [
        ((-0.116, -0.052, 0.455), 0.032),  # left flask
        ((-0.068, -0.068, 0.432), 0.038),  # center hero flask
        ((-0.018, -0.058, 0.450), 0.031),  # right flask
    ]
    for i, (fpos, frad) in enumerate(flask_specs):
        mb.add_sphere(f"storm_flask_{i}", "silver_flask", fpos, frad, segs=9, rings=6, rect=flask_rects[i])

    # =========================================================================
    # 6. ASYMMETRIC ARMS, BONE TALONS, TUNING-FORK STAFF & ELECTRIC LIGHTNING!
    # =========================================================================
    # --- LEFT ARM (-X): Sinewy arm sweeping down-left to grip the Tuning-Fork Staff ---
    mb.add_tube("arm_l", "imp_skin", [
        (-0.088, -0.010, 0.662),
        (-0.228, -0.024, 0.628),  # bony shoulder/upper arm
        (-0.305, -0.038, 0.515),  # sharp elbow
        (-0.358, -0.048, 0.405),  # sinewy forearm
        (-0.365, -0.052, 0.335),  # gripping hand
    ], [0.040, 0.034, 0.030, 0.028, 0.032], segs=7, rect=limb_rects[3], cap_scale=0.50)

    mb.add_sphere("palm_l", "imp_skin", (-0.365, -0.052, 0.330), 0.034, segs=7, rings=4, rect=limb_rects[4])

    # 3 Curved Ivory Talons gripping around the staff!
    left_claws = [
        ([(-0.382, -0.050, 0.352), (-0.415, -0.055, 0.382), (-0.405, -0.054, 0.416)], [0.013, 0.010, 0.004]),
        ([(-0.356, -0.072, 0.324), (-0.338, -0.090, 0.304), (-0.312, -0.082, 0.285)], [0.014, 0.010, 0.004]),
        ([(-0.376, -0.074, 0.308), (-0.358, -0.090, 0.282), (-0.334, -0.080, 0.268)], [0.013, 0.009, 0.004]),
    ]
    for i, (cpts, crads) in enumerate(left_claws):
        mb.add_tube(f"claw_l_{i}", "ivory_claw", cpts, crads, segs=5, rect=claw_rects[i], cap_scale=0.45)

    # --- RIGHT ARM (+X): Raised high casting crackling yellow lightning! ---
    mb.add_tube("arm_r", "imp_skin", [
        (0.088, -0.012, 0.688),
        (0.165, -0.026, 0.788),
        (0.245, -0.040, 0.838),
        (0.318, -0.052, 0.848),
    ], [0.038, 0.032, 0.028, 0.030], segs=7, rect=limb_rects[5], cap_scale=0.50)

    mb.add_sphere("palm_r", "imp_skin", (0.328, -0.054, 0.848), 0.034, segs=7, rings=4, rect=limb_rects[6])

    # 3 Wide-Splayed Bone-Ivory Lightning-Casting Talons (+X)!
    right_claws = [
        ([(0.334, -0.054, 0.870), (0.366, -0.058, 0.908), (0.402, -0.056, 0.896)], [0.013, 0.010, 0.004]),
        ([(0.354, -0.056, 0.848), (0.398, -0.060, 0.856), (0.422, -0.058, 0.822)], [0.013, 0.010, 0.004]),
        ([(0.338, -0.058, 0.826), (0.365, -0.062, 0.790), (0.362, -0.060, 0.752)], [0.013, 0.010, 0.004]),
    ]
    for i, (cpts, crads) in enumerate(right_claws):
        mb.add_tube(f"claw_r_{i}", "ivory_claw", cpts, crads, segs=5, rect=claw_rects[3 + i], cap_scale=0.45)

    # --- ICONIC METALLIC TUNING-FORK LIGHTNING STAFF ---
    # Diagonal dark steel shaft held in left claw, sweeping across front thighs to right fork (+X)!
    mb.add_tube("staff_shaft", "dark_steel", [
        (-0.468, -0.048, 0.305),
        (-0.365, -0.052, 0.332),  # gripped solidly by palm_l
        (-0.120, -0.068, 0.388),
        ( 0.120, -0.080, 0.440),
        ( 0.258, -0.082, 0.470),  # fork split collar
    ], [0.016, 0.016, 0.017, 0.018, 0.022], segs=7, rect=staff_rects[0], cap_scale=0.50)

    # Upper curved metallic tuning-fork prong (distinct start Z=+0.474 so zero 1e-5 vertex welding!)
    mb.add_tube("staff_fork_top", "dark_steel", [
        (0.244, -0.082, 0.474),
        (0.312, -0.082, 0.518),
        (0.396, -0.080, 0.556),
        (0.478, -0.076, 0.578),
    ], [0.017, 0.015, 0.012, 0.004], segs=6, rect=staff_rects[1], cap_scale=0.45)

    # Lower curved metallic tuning-fork prong (distinct start Z=+0.464 so zero 1e-5 vertex welding!)
    mb.add_tube("staff_fork_bot", "dark_steel", [
        (0.248, -0.082, 0.464),
        (0.322, -0.082, 0.444),
        (0.408, -0.080, 0.452),
        (0.486, -0.076, 0.484),
    ], [0.017, 0.015, 0.012, 0.004], segs=6, rect=staff_rects[2], cap_scale=0.45)

    # Sleek Metallic Resonator Ring nested inside the tuning fork!
    mb.add_torus("resonator_ring", "brass_ring", (0.312, -0.082, 0.482),
                 major_r=0.032, minor_r=0.007, segs_u=10, segs_v=5,
                 rect=r_ring_res, rot_euler=(math.radians(90), 0.0, 0.0))

    # --- CRACKLING ELECTRIC-YELLOW LIGHTNING ARC (100% Solid 1-Assembly Contact!) ---
    # Built from 6 clean overlapping straight/gentle-bent electric bolt segments bridging
    # directly from the raised right claws (+X) down into the tuning-fork prongs & resonator ring!
    # Using individual overlapping straight bolt segments guarantees razor-sharp jagged lightning angles
    # with ZERO tube-kink opposing normals and ZERO same-shell crossings!
    bolt_segments = [
        # Main jagged lightning cascade from top/mid claws down into upper prong & resonator ring
        ((0.400, -0.056, 0.896), (0.442, -0.060, 0.822), 0.0085),
        ((0.440, -0.060, 0.826), (0.402, -0.064, 0.742), 0.0090),
        ((0.404, -0.064, 0.746), (0.456, -0.070, 0.658), 0.0095),
        ((0.454, -0.070, 0.662), (0.422, -0.076, 0.562), 0.0100),  # hits upper fork prong!
        # Forked inner discharge jumping from upper prong & lower claw into resonator ring & lower prong!
        ((0.426, -0.076, 0.568), (0.365, -0.080, 0.508), 0.0095),
        ((0.368, -0.080, 0.512), (0.322, -0.082, 0.482), 0.0095),  # hits resonator ring!
    ]
    for i, (bp0, bp1, brad) in enumerate(bolt_segments):
        mb.add_tube(f"lightning_bolt_{i}", "lightning_arc", [bp0, bp1], [brad, brad * 0.92],
                    segs=5, rect=bolt_rects[i], cap_scale=0.55)

    # Extra secondary bolt bridge connecting mid-claw cleanly to the lightning cascade
    mb.add_tube("staff_pommel_ring", "dark_steel", [
        (-0.465, -0.048, 0.306), (-0.435, -0.050, 0.314),
    ], [0.020, 0.018], segs=6, rect=staff_rects[3], cap_scale=0.45)

    # =========================================================================
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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
# Procedural 4 x 1024x1024 PBR Texture Painter
#   - Horned Bone-White Mask with glowing electric-yellow predator eyes & razor black zigzag grin
#   - Shaggy cream-white sheepskin wool cloak
#   - Striated deep indigo-violet swept quills
#   - Sinewy lavender-violet imp musculature
#   - Glossy silver-pearl storm-glass belt flasks (100% OPAQUE with specular window glints!)
#   - Dark blued-steel tuning-fork staff, brass resonator ring, coiled black rope wraps
#   - White-hot electric-yellow emissive lightning bolts!
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=3):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(octaves):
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.30, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.65
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    BONE_HI = np.array([0.96, 0.93, 0.89], dtype=np.float32)
    BONE_SH = np.array([0.74, 0.68, 0.66], dtype=np.float32)
    IMP_HI = np.array([0.50, 0.36, 0.62], dtype=np.float32)
    IMP_LO = np.array([0.23, 0.14, 0.34], dtype=np.float32)
    QUILL_DARK = np.array([0.11, 0.07, 0.18], dtype=np.float32)
    QUILL_HI = np.array([0.36, 0.24, 0.48], dtype=np.float32)
    WOOL_HI = np.array([0.95, 0.91, 0.81], dtype=np.float32)
    WOOL_LO = np.array([0.66, 0.60, 0.49], dtype=np.float32)
    ELEC_YELLOW = np.array([1.00, 0.94, 0.18], dtype=np.float32)
    ELEC_WHITE = np.array([1.00, 0.99, 0.78], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "bone_mask":
            # ICONIC HORNED BONE-WHITE MASK with fierce glowing electric-yellow eyes & razor black zigzag grin!
            # Front plate lives in lu in [0.02, 0.46], lv in [0.06, 0.94]
            is_front = lu < 0.485
            pu = np.clip((lu - 0.02) / 0.44, 0.0, 1.0)
            pv = np.clip((lv - 0.06) / 0.88, 0.0, 1.0)  # 0=chin, 1=horned brow

            n_b = _smooth_noise_2d(lu, lv, seed=101, freq_u=8.0, freq_v=8.0, octaves=3)
            # Subtle warm ivory bone contour shading (bright nose bridge & brow, shaded cheek edges)
            ridge = 1.0 - np.abs(pu - 0.5) * 1.15
            t_b = np.clip(0.45 + 0.40 * ridge + 0.15 * n_b, 0.0, 1.0)
            col = BONE_SH[None, None, :] * (1.0 - t_b[:, :, None]) + BONE_HI[None, None, :] * t_b[:, :, None]

            eye_glow = np.zeros_like(lu, dtype=np.float32)
            # Paint iconic eyes & razor zigzag grin on the FRONT mask face!
            # 1. FIERCE ANGRY SLANTED GLOWING YELLOW EYES set in deep black sockets!
            for sgn in (-1.0, +1.0):
                ex = (pu - (0.50 + sgn * 0.22))
                ey = (pv - 0.56)
                # Fierce inward-downward V-scowl slant (~28 deg)
                ang = sgn * math.radians(28.0)
                rx = ex * math.cos(ang) + ey * math.sin(ang)
                ry = -ex * math.sin(ang) + ey * math.cos(ang)

                d_sock = (rx / 0.175) ** 2 + (ry / 0.088) ** 2
                d_eye  = (rx / 0.130) ** 2 + (ry / 0.052) ** 2
                m_sock = np.clip((1.0 - d_sock) * 26.0, 0.0, 1.0) * is_front.astype(np.float32)
                m_eye  = np.clip((1.0 - d_eye) * 28.0, 0.0, 1.0) * is_front.astype(np.float32)

                col = col * (1.0 - m_sock[:, :, None]) + np.array([0.04, 0.03, 0.05]) * m_sock[:, :, None]
                col = col * (1.0 - m_eye[:, :, None]) + ELEC_YELLOW[None, None, :] * m_eye[:, :, None]
                np.maximum(eye_glow, m_eye, out=eye_glow)

            # 2. RAZOR-SHARP BLACK ZIGZAG FANG GRIN carved across lower mask (pv in [0.16, 0.40])!
            smile_arc = 0.26 + 0.36 * ((pu - 0.50) ** 2)
            # Crisp triangle-wave sawtooth (6 sharp zigzags across the grin!)
            phase = (pu - 0.50) * 11.5
            tri_wave = np.abs(2.0 * (phase - np.floor(phase + 0.5))) - 0.5  # -0.5..+0.5
            zig_y = smile_arc + 0.058 * tri_wave
            in_x = (pu > 0.12) & (pu < 0.88) & is_front
            # Crisp dark carved teeth-gap line!
            zig_m = np.clip((0.034 - np.abs(pv - zig_y)) * 55.0, 0.0, 1.0) * in_x.astype(np.float32)
            col = col * (1.0 - 0.96 * zig_m[:, :, None]) + np.array([0.04, 0.03, 0.05]) * (0.96 * zig_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.45 * zig_m, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.18 * eye_glow, 0.12, 0.42)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(1.0 - 0.7 * zig_m + 0.12 * n_b, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(ELEC_YELLOW[None, None, :] * (0.95 * eye_glow[:, :, None]), 0.0, 1.0)

        elif rect.role == "wool_cloak":
            # Lush shaggy cream-white sheepskin fleece cloak with crisp deep tuft shadows!
            tuft1 = _smooth_noise_2d(lu, lv, seed=200 + idx * 17, freq_u=14.0, freq_v=16.0, octaves=3)
            tuft2 = _smooth_noise_2d(lu, lv, seed=300 + idx * 13, freq_u=26.0, freq_v=12.0, octaves=2)
            h_w = np.clip(0.58 * tuft1 + 0.42 * tuft2, 0.0, 1.0)
            col = WOOL_LO[None, None, :] * (1.0 - h_w[:, :, None]) + WOOL_HI[None, None, :] * h_w[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h_w, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_w, strength=4.2)

        elif rect.role == "purple_quill":
            # Striated dark indigo-violet quills with silky sheen & longitudinal ridges!
            grooves = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + 0.25 * _smooth_noise_2d(lu, lv, seed=400 + idx, freq_u=4.0, freq_v=8.0)))
            tip_dark = np.clip(1.0 - 0.55 * lv, 0.38, 1.0)
            col = (QUILL_DARK[None, None, :] * (1.0 - grooves[:, :, None]) + QUILL_HI[None, None, :] * grooves[:, :, None]) * tip_dark[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * grooves, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.14
            nrm[y0:y1, x0:x1] = _height_to_normal(grooves, strength=3.4)

        elif rect.role == "imp_skin":
            # Sinewy lavender-violet imp muscle striations & eerie pale chest highlights!
            n_m = _smooth_noise_2d(lu, lv, seed=500 + idx * 19, freq_u=10.0, freq_v=14.0, octaves=3)
            sinew = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 10.0 + 0.4 * n_m))
            h_s = np.clip(0.60 * n_m + 0.40 * sinew, 0.0, 1.0)
            col = IMP_LO[None, None, :] * (1.0 - h_s[:, :, None]) + IMP_HI[None, None, :] * h_s[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_s, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.54
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(h_s, strength=2.8)

        elif rect.role == "ivory_claw":
            # Sharp pale bone-ivory talons (dark root -> bright bone tip!)
            t_c = np.clip(lv ** 0.7, 0.0, 1.0)
            col = np.array([0.48, 0.40, 0.42])[None, None, :] * (1.0 - t_c[:, :, None]) + BONE_HI[None, None, :] * t_c[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.34
            orm[y0:y1, x0:x1, 2] = 0.05

        elif rect.role == "silver_flask":
            # Glossy pearl-silver glass storm-cloud flasks (100% OPAQUE with luminous glass window glints!)
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)
            rim = np.clip(1.0 - np.abs(sy), 0.0, 1.0)
            swirl = _smooth_noise_2d(lu, lv, seed=650 + idx, freq_u=3.0, freq_v=3.0, octaves=2)
            base_g = np.array([0.48, 0.50, 0.56], dtype=np.float32)
            mist_g = np.array([0.86, 0.88, 0.92], dtype=np.float32)
            col = base_g[None, None, :] * (1.0 - 0.55 * swirl[:, :, None]) + mist_g[None, None, :] * (0.55 * swirl[:, :, None])
            col = col * (1.0 - 0.35 * rim[:, :, None]) + np.array([0.92, 0.94, 0.98]) * (0.35 * rim[:, :, None])
            glint = np.exp(-(((sx + 0.36) / 0.18) ** 2 + ((sz - 0.38) / 0.18) ** 2 + ((sy + 0.82) / 0.32) ** 2))
            glint_s = np.clip((glint - 0.25) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.88 * glint_s[:, :, None]) + np.array([1.0, 1.0, 1.0]) * (0.88 * glint_s[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.98
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.32
            emi[y0:y1, x0:x1] = np.clip(col * (0.18 + 0.45 * glint_s[:, :, None]), 0.0, 0.65)

        elif rect.role == "dark_steel":
            # Dark blued-obsidian steel tuning-fork staff with subtle metallic sheen!
            n_st = _smooth_noise_2d(lu, lv, seed=750 + idx, freq_u=6.0, freq_v=16.0, octaves=2)
            col = np.array([0.14, 0.14, 0.20])[None, None, :] * (1.0 - n_st[:, :, None]) + np.array([0.34, 0.35, 0.44])[None, None, :] * n_st[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.92
            nrm[y0:y1, x0:x1] = _height_to_normal(n_st, strength=1.2)

        elif rect.role == "brass_ring":
            # Gleaming warm silver-brass resonator ring inside the tuning fork!
            alb[y0:y1, x0:x1] = np.array([0.84, 0.78, 0.62], dtype=np.float32)[None, None, :]
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.18
            orm[y0:y1, x0:x1, 2] = 0.95

        elif rect.role == "black_rope":
            # Dark braided cord belt, cloak knot & coiled black ankle wraps!
            braid = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 10.0 + lv * 5.0))
            col = np.array([0.07, 0.06, 0.08])[None, None, :] * (1.0 - braid[:, :, None]) + np.array([0.18, 0.17, 0.20])[None, None, :] * braid[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * braid, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.80
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(braid, strength=3.2)

        elif rect.role == "lightning_arc":
            # White-hot electric-yellow crackling lightning bolt!
            pulse = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 3.0)
            col = ELEC_YELLOW[None, None, :] * (1.0 - 0.55 * pulse[:, :, None]) + ELEC_WHITE[None, None, :] * (0.55 * pulse[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.10
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col * 1.0, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_StormImp)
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
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.75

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

    world = bpy.data.worlds.new("StormImp_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.45, 0.52, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 160.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 105.0, 1.9, (0.95, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.96, 0.94, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.98, 0.92))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="storm_imp_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=46.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.42, -1.92, 0.56), (0.0, 0.0, 0.50), lens=46.0)
    im_front = render_view("front", (0.0, -1.95, 0.50), (0.0, 0.0, 0.50), lens=46.0)
    im_back_3q = render_view("side_back", (1.38, 1.38, 0.60), (0.0, 0.0, 0.50), lens=46.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original storm_imp in station.glb"

    bpy.context.view_layer.update()
    pts = [orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    orig_obj.parent = None
    orig_obj.matrix_world = Matrix.Identity(4)
    for v, p in zip(orig_obj.data.vertices, pts):
        v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
    orig_obj.data.update()
    orig_obj.name = "storm_imp_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        for txt, cx_p in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(24, 18, 34), outline=(238, 218, 62))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 248, 232), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_STATION_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (storm_imp.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 17, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 24, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(238, 218, 62), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_STATION_TRIS) * 100.0
    draw.text((16, 10),
              f"Galeherd Oss (storm_imp, Gallery #47, Heroes) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 255), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(198, 186, 224), font=f_sub)

    row_meta = [
        ("COLOR", (76, 48, 118), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 242, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 32, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 238, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(108, 92, 138), width=1)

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

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Galeherd Oss (storm_imp) mesh...")
    obj, atlas, shells_info = build_storm_imp_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 storm_imp.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect gates)...")
    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Galeherd Oss",
        "gallery_source": 47,
        "category": "Heroes",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_station_triangles": ORIGINAL_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_STATION_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
