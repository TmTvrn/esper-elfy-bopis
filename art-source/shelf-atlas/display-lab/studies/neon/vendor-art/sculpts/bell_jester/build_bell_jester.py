#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Gallowsprig (bell_jester, Gallery #21, Marionettes)
Spindly Victorian striped marionette jester with a pale conical mask and sleepy amber
eyes, drooping dusty-plum hood tail tipped with an ornate tarnished bronze bell, wide
14-pleat fluted cream linen ruff, tattered plum tailcoat over a buttoned parchment
waistcoat, ruffled wrist cuffs with long creeping skeletal hands, crisp burgundy-and-
cream striped legs, and buckled curled-toe jester boots.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for bell_jester:
  - Target budget: ~2,600-3,400 tris (vs 6,531 raw tris in attic.glb = ~50-56% reduction!)
  - 1 OPAQUE PBR material (M_BellJester), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
  - Exact engine root node name: "bell_jester"
  - Extras: {"model": "bell_jester", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/bell_jester"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/bell_jester.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "bell_jester"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_BellJester"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 6531
ORIGINAL_DIMS_BLENDER = [0.4960, 0.3049, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Guaranteed >= 6px Gutter)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.010 and rv1 > rv0 + 0.010, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], bleed_px: int = 6):
    """Verify every pair of UV islands has zero overlap even after bleed_px gutter dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - bleed_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + bleed_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - bleed_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + bleed_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        n1, a0, b0, a1, b1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, c0, d0, c1, d1 = boxes[j]
            if a0 < c1 and c0 < a1 and b0 < d1 and d0 < b1:
                raise AssertionError(f"6px gutter overlap between {n1} {(a0,b0,a1,b1)} and {n2} {(c0,d0,c1,d1)}")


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

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, cap_scale: float = 0.35):
        """
        Watertight closed lathe along Z with rounded pole closures.
        profile: list of (z, rx, ry, x_shift, y_shift) from bottom to top.
        fold_fn(theta, t) -> (r_mult, z_offset) or float r_mult.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3

        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - min(0.012, cap_scale * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, ys_t, z_top + min(0.012, cap_scale * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                if fold_fn is not None:
                    res = fold_fn(theta, t)
                    if isinstance(res, tuple):
                        rm, dz = res
                    else:
                        rm, dz = res, 0.0
                else:
                    rm, dz = 1.0, 0.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z + dz))))
            ring_ids.append(row)

        total_steps = n + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(n - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = n / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_pleated_ruff(self, name: str, role: str, center, major_r: float, minor_rx: float,
                         minor_rz: float, segs_u: int, segs_v: int, pleats: int,
                         pleat_r_amp: float, pleat_z_amp: float, rect: AtlasRect,
                         rot_euler=(0.0, 0.0, 0.0)):
        """Corrugated accordion-pleated Victorian ruff torus (watertight & smooth)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            pleat = math.sin(pleats * th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                # Stronger flutes along outer rim (cp > 0), gentle near inner neck (cp < 0)
                outer_w = 0.5 + 0.5 * cp
                rr = major_r + minor_rx * cp + pleat_r_amp * pleat * outer_w
                zz = minor_rz * sp + pleat_z_amp * pleat * outer_w
                p = Vector((rr * ct, rr * st, zz))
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
                 rib_cycles: float = 0.0, cap_scale: float = 0.55, ref_up=None):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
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

    def add_curved_plate(self, name: str, role: str, grid_mid: list[list[Vector]],
                         grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect):
        """Closed thick curved cloth/coattail/buckle plate with smooth front/back & flat rim strips."""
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


def compute_grid_normals(grid: list[list[Vector]], flip: bool = False) -> list[list[Vector]]:
    nz = len(grid)
    nx = len(grid[0])
    norms = []
    for iz in range(nz):
        row = []
        for ix in range(nx):
            i0, i1 = max(0, iz - 1), min(nz - 1, iz + 1)
            j0, j1 = max(0, ix - 1), min(nx - 1, ix + 1)
            dz = grid[i1][ix] - grid[i0][ix]
            dx = grid[iz][j1] - grid[iz][j0]
            n = dx.cross(dz)
            if n.length < 1e-8:
                n = Vector((0.0, -1.0, 0.0))
            else:
                n.normalize()
            if flip:
                n = -n
            row.append(n)
        norms.append(row)
    return norms


# ---------------------------------------------------------------------------
# Build Gallowsprig (bell_jester) Sculpt + Non-Overlapping 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_bell_jester_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Minimum 15px gutter between EVERY island for clean 6px bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Head, Fluted Ruff, Eyes, Hood Tail, Brass Bell, Torso, Wrist Cuffs
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Crisp Striped Legs, 3 Tattered Coattails, Curled Boots & Brass Buckles
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Spindly Plum Arms & Pale Skeletal Palms
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 8 Creeping Skeletal Fingers
    # =========================================================================

    # --- TOP-LEFT ---
    r_head = reg(AtlasRect("head_cone", "jester_head", 0.012, 0.745, 0.246, 0.988))
    r_ruff = reg(AtlasRect("ruff_collar", "linen_ruff", 0.264, 0.745, 0.488, 0.988))
    r_eye_r = reg(AtlasRect("eye_r", "amber_eye", 0.012, 0.628, 0.114, 0.726))
    r_eye_l = reg(AtlasRect("eye_l", "amber_eye", 0.132, 0.628, 0.234, 0.726))
    r_hood = reg(AtlasRect("hood_tail", "plum_hood", 0.252, 0.628, 0.360, 0.726))
    r_bell = reg(AtlasRect("brass_bell", "antique_bell", 0.378, 0.628, 0.488, 0.726))
    r_ring = reg(AtlasRect("bell_ring", "antique_brass", 0.012, 0.512, 0.114, 0.608))
    r_torso = reg(AtlasRect("torso", "waistcoat_torso", 0.132, 0.512, 0.354, 0.608))
    r_cuff_u = reg(AtlasRect("cuff_u", "linen_ruff", 0.372, 0.568, 0.488, 0.608))
    r_cuff_l = reg(AtlasRect("cuff_l", "linen_ruff", 0.372, 0.512, 0.488, 0.550))

    # --- TOP-RIGHT ---
    r_leg_l = reg(AtlasRect("leg_l", "striped_leg", 0.512, 0.762, 0.740, 0.988))
    r_leg_r = reg(AtlasRect("leg_r", "striped_leg", 0.758, 0.762, 0.988, 0.988))
    coattail_rects = build_grid_rects("coattail", "plum_coat", 3, cols=3, rows=1,
                                      u0=0.504, v0=0.622, u1=0.996, v1=0.748, pad=0.008)
    for r in coattail_rects:
        atlas.append(r)
    boot_rects = build_grid_rects("boot_part", "dark_boot", 6, cols=3, rows=2,
                                  u0=0.504, v0=0.504, u1=0.996, v1=0.614, pad=0.008)
    boot_rects[4].role = "antique_brass"  # buckle_l
    boot_rects[5].role = "antique_brass"  # buckle_r
    for r in boot_rects:
        atlas.append(r)

    # --- BOT-LEFT ---
    r_arm_u = reg(AtlasRect("arm_u", "plum_sleeve", 0.012, 0.264, 0.242, 0.488))
    r_arm_l = reg(AtlasRect("arm_l", "plum_sleeve", 0.260, 0.264, 0.488, 0.488))
    r_palm_u = reg(AtlasRect("palm_u", "pale_bone", 0.012, 0.012, 0.242, 0.244))
    r_palm_l = reg(AtlasRect("palm_l", "pale_bone", 0.260, 0.012, 0.488, 0.244))

    # --- BOT-RIGHT ---
    finger_rects = build_grid_rects("finger", "pale_bone", 8, cols=4, rows=2,
                                    u0=0.504, v0=0.004, u1=0.996, v1=0.494, pad=0.008)
    for r in finger_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. PINCHED VICTORIAN TORSO (Waistcoat + Tailcoat) & 3 TATTERED COATTAILS
    # =========================================================================
    torso_profile = [
        (0.500, 0.044, 0.036, -0.020,  0.012),
        (0.545, 0.042, 0.035, -0.012,  0.004),
        (0.592, 0.034, 0.030, -0.004, -0.004),
        (0.642, 0.046, 0.038,  0.004, -0.014),
        (0.688, 0.052, 0.042,  0.008, -0.022),
        (0.730, 0.032, 0.028,  0.010, -0.024),
    ]
    mb.add_lathe("torso", "waistcoat_torso", torso_profile, segs=10, rect=r_torso)

    # 3 Layered Tattered Dusty-Plum Coattails sweeping dramatically back-left behind the hips!
    coat_specs = [
        # (name, x_hip_l, x_hip_r, x_tip_l, x_tip_r, y_hip, y_tip, z_top, tatter_z)
        ("coattail_back",  -0.055,  0.018, -0.232, -0.055,  0.032,  0.118, 0.568, [0.340, 0.395, 0.315, 0.388, 0.352]),
        ("coattail_mid",   -0.062,  0.008, -0.212, -0.024,  0.010,  0.078, 0.556, [0.382, 0.432, 0.352, 0.422, 0.382]),
        ("coattail_front", -0.048,  0.045, -0.118,  0.068, -0.014,  0.010, 0.544, [0.418, 0.460, 0.398, 0.465, 0.438]),
    ]
    for c_idx, (cname, xhl, xhr, xtl, xtr, yh, yt, zt, tz_hem) in enumerate(coat_specs):
        nu_c, nv_c = 4, 3
        c_grid = []
        for iz in range(nv_c + 1):
            tz = iz / nv_c
            row = []
            for ix in range(nu_c + 1):
                tx = ix / nu_c
                x = (xhl * (1.0 - tx) + xhr * tx) * (1.0 - tz) + (xtl * (1.0 - tx) + xtr * tx) * tz
                ripple = 0.006 * math.sin(2.0 * math.pi * tx) * tz
                y = yh * (1.0 - tz) + yt * tz + 0.014 * math.sin(math.pi * tx) * tz + ripple
                z = zt * (1.0 - tz) + tz_hem[ix] * tz
                row.append(Vector((x, y, z)))
            c_grid.append(row)
        c_norms = compute_grid_normals(c_grid, flip=False)
        if c_norms[1][2].y > 0.0:
            c_norms = [[-n for n in r] for r in c_norms]
        mb.add_curved_plate(cname, "plum_coat", c_grid, c_norms, 0.008, coattail_rects[c_idx])

    # =========================================================================
    # 2. WIDE FLUTED 14-PLEAT VICTORIAN LINEN RUFF COLLAR
    # =========================================================================
    mb.add_pleated_ruff(
        "ruff_collar", "linen_ruff",
        center=(0.010, -0.024, 0.726),
        major_r=0.078, minor_rx=0.050, minor_rz=0.030,
        segs_u=28, segs_v=6, pleats=14,
        pleat_r_amp=0.012, pleat_z_amp=0.014,
        rect=r_ruff, rot_euler=(0.38, 0.20, -0.14),
    )

    # =========================================================================
    # 3. CONICAL PALE-BONE JESTER HEAD, SLEEPY AMBER EYES, DROOPING HOOD & BELL
    # =========================================================================
    # Teardrop conical head curving organically up & back-left into the jester cap!
    head_profile = [
        (0.730, 0.034, 0.032,  0.014, -0.024),
        (0.758, 0.060, 0.056,  0.022, -0.036),
        (0.790, 0.062, 0.058,  0.020, -0.038),
        (0.824, 0.050, 0.048,  0.006, -0.026),
        (0.858, 0.037, 0.036, -0.012, -0.008),
        (0.892, 0.026, 0.025, -0.034,  0.010),
        (0.922, 0.018, 0.018, -0.054,  0.022),
    ]
    mb.add_lathe("head_cone", "jester_head", head_profile, segs=14, rect=r_head,
                 rot_euler=(0.0, 0.0, -0.16))

    # Two sleepy heavy-lidded amber eye pods centered cleanly across the front cheek of the mask!
    eye_rot = (0.14, 0.08, -0.22)
    mb.add_sphere("eye_r", "amber_eye", (-0.001, -0.084, 0.775), radius=0.023, segs=10, rings=5,
                  rect=r_eye_r, scale_xyz=(1.08, 0.62, 0.90), rot_euler=eye_rot)
    mb.add_sphere("eye_l", "amber_eye", ( 0.044, -0.076, 0.785), radius=0.020, segs=10, rings=5,
                  rect=r_eye_l, scale_xyz=(1.08, 0.62, 0.90), rot_euler=eye_rot)

    # Drooping Dusty-Plum Jester Hood Tail curving gracefully over & down to the brass bell!
    hood_pts = [
        (-0.042,  0.016, 0.904),
        (-0.076,  0.028, 0.955),
        (-0.120,  0.038, 0.988),
        (-0.162,  0.042, 0.978),
        (-0.184,  0.040, 0.935),
        (-0.186,  0.036, 0.896),
    ]
    hood_rads = [0.020, 0.015, 0.012, 0.010, 0.009, 0.0085]
    mb.add_tube("hood_tail", "plum_hood", hood_pts, hood_rads, segs=8, rect=r_hood)

    # Tarnished Antique Brass Suspension Ring + Ornate Conical Fretwork Brass Bell (100% connected!)
    bell_x, bell_y = -0.186, 0.036
    mb.add_torus("bell_ring", "antique_brass", (bell_x, bell_y, 0.883), 0.012, 0.0044,
                 segs_u=10, segs_v=5, rect=r_ring, rot_euler=(math.pi * 0.5, 0.0, 0.25))

    bell_profile = [
        (0.782, 0.006, 0.006, 0.0, 0.0),   # bottom finial point
        (0.796, 0.028, 0.028, 0.0, 0.0),   # bottom bevel rim
        (0.808, 0.037, 0.037, 0.0, 0.0),   # wide bell flare skirt
        (0.832, 0.031, 0.031, 0.0, 0.0),   # mid fretwork body
        (0.858, 0.021, 0.021, 0.0, 0.0),   # upper shoulder
        (0.873, 0.013, 0.013, 0.0, 0.0),   # crown collar overlapping suspension ring
    ]
    mb.add_lathe("brass_bell", "antique_bell", bell_profile, segs=12, rect=r_bell,
                 center=(bell_x, bell_y, 0.0))

    # =========================================================================
    # 4. SPINDLY ARMS, FLUTED WRIST CUFFS & CREEPING SKELETAL HANDS (100% Connected!)
    # =========================================================================
    # Upper Arm (reaches up-right +X, -Y)
    arm_u_pts = [
        (0.042, -0.012, 0.680),
        (0.088, -0.014, 0.665),
        (0.118, -0.022, 0.676),
        (0.145, -0.036, 0.730),
        (0.162, -0.046, 0.782),
    ]
    mb.add_tube("arm_u", "plum_sleeve", arm_u_pts, [0.017, 0.013, 0.012, 0.013, 0.016],
                segs=6, rect=r_arm_u)

    # Fluted Cream Wrist Cuff (Upper)
    mb.add_pleated_ruff(
        "cuff_u", "linen_ruff",
        center=(0.165, -0.048, 0.788),
        major_r=0.022, minor_rx=0.014, minor_rz=0.012,
        segs_u=14, segs_v=5, pleats=7,
        pleat_r_amp=0.005, pleat_z_amp=0.005,
        rect=r_cuff_u, rot_euler=(0.20, -0.25, 0.0),
    )

    # Upper Skeletal Wrist + Elongated Pale Palm (starts deep inside cuff_u!)
    palm_u_pts = [
        (0.162, -0.046, 0.785),
        (0.168, -0.052, 0.835),
        (0.184, -0.058, 0.870),
    ]
    mb.add_tube("palm_u", "pale_bone", palm_u_pts, [0.0085, 0.0095, 0.0115],
                segs=6, rect=r_palm_u, scale_ab=(1.25, 0.72))

    # 4 Spidery Arched Skeletal Fingers on Upper Hand (all rooted solidly inside palm_u tip!)
    pu_tip = Vector((0.184, -0.058, 0.870))
    upper_fingers = [
        (( 0.000, -0.003, -0.008), ( 0.032, -0.008, -0.010), ( 0.052, -0.012, -0.020)),  # thumb lower
        (( 0.004, -0.002,  0.004), ( 0.042, -0.008,  0.024), ( 0.068, -0.014,  0.006)),  # index arch
        (( 0.002,  0.002,  0.008), ( 0.038,  0.004,  0.034), ( 0.066,  0.002,  0.022)),  # middle tallest
        ((-0.002,  0.005,  0.002), ( 0.030,  0.012,  0.018), ( 0.052,  0.014,  0.002)),  # ring/pinky
    ]
    for fi, (o0, o1, o2) in enumerate(upper_fingers):
        mb.add_tube(f"finger_u_{fi}", "pale_bone",
                    [pu_tip + Vector(o0), pu_tip + Vector(o1), pu_tip + Vector(o2)],
                    [0.0052, 0.0042, 0.0028], segs=4, rect=finger_rects[fi], cap_scale=0.65)

    # Lower Arm (reaches forward-right +X, -Y)
    arm_l_pts = [
        (-0.018, -0.038, 0.668),
        ( 0.012, -0.068, 0.618),
        ( 0.038, -0.088, 0.568),
        ( 0.088, -0.092, 0.580),
        ( 0.132, -0.092, 0.594),
    ]
    mb.add_tube("arm_l", "plum_sleeve", arm_l_pts, [0.017, 0.013, 0.012, 0.013, 0.016],
                segs=6, rect=r_arm_l)

    # Fluted Cream Wrist Cuff (Lower)
    mb.add_pleated_ruff(
        "cuff_l", "linen_ruff",
        center=(0.138, -0.092, 0.596),
        major_r=0.022, minor_rx=0.014, minor_rz=0.012,
        segs_u=14, segs_v=5, pleats=7,
        pleat_r_amp=0.005, pleat_z_amp=0.005,
        rect=r_cuff_l, rot_euler=(0.0, 1.32, 0.0),
    )

    # Lower Skeletal Wrist + Elongated Pale Palm (starts deep inside cuff_l!)
    palm_l_pts = [
        (0.135, -0.092, 0.595),
        (0.176, -0.094, 0.616),
        (0.205, -0.095, 0.620),
    ]
    mb.add_tube("palm_l", "pale_bone", palm_l_pts, [0.0085, 0.0095, 0.0110],
                segs=6, rect=r_palm_l, scale_ab=(1.25, 0.72))

    # 4 Spidery Arched Skeletal Fingers on Lower Hand
    pl_tip = Vector((0.205, -0.095, 0.620))
    lower_fingers = [
        (( 0.000, -0.004, -0.006), ( 0.026, -0.012, -0.022), ( 0.036, -0.018, -0.044)),  # thumb hanging down
        (( 0.004, -0.002,  0.004), ( 0.036, -0.008,  0.008), ( 0.056, -0.014, -0.016)),  # index arch
        (( 0.002,  0.003,  0.006), ( 0.038,  0.006,  0.012), ( 0.060,  0.004, -0.008)),  # middle arch
        ((-0.002,  0.006,  0.002), ( 0.030,  0.014,  0.004), ( 0.048,  0.016, -0.014)),  # ring/pinky
    ]
    for fi, (o0, o1, o2) in enumerate(lower_fingers):
        mb.add_tube(f"finger_l_{fi}", "pale_bone",
                    [pl_tip + Vector(o0), pl_tip + Vector(o1), pl_tip + Vector(o2)],
                    [0.0052, 0.0042, 0.0028], segs=4, rect=finger_rects[4 + fi], cap_scale=0.65)

    # =========================================================================
    # 5. LONG SPINDLY STRIPED PUPPET LEGS & CURLED-TOE BUCKLED JESTER BOOTS
    # =========================================================================
    # Back Grounded Leg (Viewer's Left, descending firmly to Z = 0.00!)
    leg_l_pts = [
        (-0.042,  0.018, 0.520),
        (-0.028, -0.002, 0.440),
        (-0.016, -0.016, 0.365),   # bent knee
        (-0.054,  0.008, 0.265),
        (-0.092,  0.032, 0.165),
        (-0.128,  0.054, 0.068),   # ankle
    ]
    mb.add_tube("leg_l", "striped_leg", leg_l_pts, [0.020, 0.016, 0.015, 0.014, 0.013, 0.012],
                segs=8, rect=r_leg_l)

    # Front Stepped Leg (Viewer's Right, hovering/tiptoeing stride matching ref & attic.glb!)
    leg_r_pts = [
        ( 0.016, -0.006, 0.525),
        ( 0.046, -0.034, 0.460),
        ( 0.070, -0.054, 0.398),   # bent knee forward
        ( 0.046, -0.036, 0.315),
        ( 0.026, -0.020, 0.235),
        ( 0.008, -0.006, 0.165),   # ankle
    ]
    mb.add_tube("leg_r", "striped_leg", leg_r_pts, [0.020, 0.016, 0.015, 0.014, 0.013, 0.012],
                segs=8, rect=r_leg_r)

    # Curled-Toe Victorian Jester Boots + Flared Ankle Cuffs + Square Brass Shoe Buckles
    boot_specs = [
        # Left grounded boot (Z_min == 0.00!)
        {
            "name": "l",
            "ankle": (-0.128, 0.054, 0.068),
            "cuff_rot": (0.14, -0.22, -0.35),
            "shoe_pts": [
                (-0.146,  0.064, 0.030),
                (-0.126,  0.046, 0.022),
                (-0.106,  0.016, 0.020),
                (-0.088, -0.014, 0.020),
                (-0.074, -0.034, 0.032),
                (-0.068, -0.042, 0.048),  # curled jester toe point!
            ],
            "buckle_c": Vector((-0.106, 0.018, 0.042)),
            "buckle_n": Vector((0.45, -0.78, 0.42)).normalized(),
            "shoe_rect": boot_rects[0],
            "cuff_rect": boot_rects[2],
            "buckle_rect": boot_rects[4],
        },
        # Right stepped boot (hovering stride at Z ~ 0.115)
        {
            "name": "r",
            "ankle": (0.008, -0.006, 0.165),
            "cuff_rot": (0.12, -0.18, -0.45),
            "shoe_pts": [
                (-0.008,  0.008, 0.130),
                ( 0.010, -0.010, 0.122),
                ( 0.032, -0.036, 0.118),
                ( 0.054, -0.060, 0.118),
                ( 0.072, -0.076, 0.130),
                ( 0.080, -0.084, 0.146),  # curled jester toe point!
            ],
            "buckle_c": Vector((0.028, -0.034, 0.140)),
            "buckle_n": Vector((0.52, -0.72, 0.45)).normalized(),
            "shoe_rect": boot_rects[1],
            "cuff_rect": boot_rects[3],
            "buckle_rect": boot_rects[5],
        },
    ]

    for bs in boot_specs:
        ax, ay, az = bs["ankle"]
        cuff_prof = [
            (-0.038, 0.016, 0.016, 0.0, 0.0),
            (-0.016, 0.018, 0.018, 0.0, 0.0),
            ( 0.010, 0.023, 0.022, 0.0, 0.0),
            ( 0.026, 0.028, 0.026, 0.0, 0.0),
        ]
        mb.add_lathe(f"boot_cuff_{bs['name']}", "dark_boot", cuff_prof, segs=8,
                     rect=bs["cuff_rect"], center=(ax, ay, az), rot_euler=bs["cuff_rot"])
        mb.add_tube(f"boot_shoe_{bs['name']}", "dark_boot", bs["shoe_pts"],
                    [0.020, 0.020, 0.018, 0.015, 0.010, 0.0055],
                    segs=7, rect=bs["shoe_rect"], scale_ab=(0.95, 1.05))
        # Square antique brass shoe buckle perched cleanly on shoe vamp
        bc = bs["buckle_c"]
        bn = bs["buckle_n"]
        up_ref = Vector((0.0, 0.0, 1.0))
        bt = up_ref.cross(bn).normalized()
        bu = bn.cross(bt).normalized()
        bw, bh = 0.014, 0.014
        b_grid = []
        for iz in range(3):
            tz = (iz - 1.0) * bh
            row = []
            for ix in range(3):
                tx = (ix - 1.0) * bw
                row.append(bc + bt * tx + bu * tz)
            b_grid.append(row)
        b_norms = [[bn.copy() for _ in range(3)] for _ in range(3)]
        mb.add_curved_plate(f"boot_buckle_{bs['name']}", "antique_brass", b_grid, b_norms, 0.005, bs["buckle_rect"])

    # =========================================================================
    # Normalize: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    # =========================================================================
    bmin = Vector((min(v.x for v in mb.verts), min(v.y for v in mb.verts), min(v.z for v in mb.verts)))
    bmax = Vector((max(v.x for v in mb.verts), max(v.y for v in mb.verts), max(v.z for v in mb.verts)))
    ext = bmax - bmin
    scale = 1.0 / max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    norm_verts = [Vector(((v.x - cx) * scale, (v.y - cy) * scale, (v.z - bmin.z) * scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 1024x1024 Bespoke PBR Textures with Clean 6px UV Gutter Dilation
# ---------------------------------------------------------------------------
def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / np.maximum(1e-6, edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def value_noise_2d(h, w, scale_y, scale_x, seed=0):
    rng = np.random.default_rng(seed)
    gh, gw = max(2, int(scale_y) + 2), max(2, int(scale_x) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)
    ys = np.linspace(0, gh - 2, h, dtype=np.float32)
    xs = np.linspace(0, gw - 2, w, dtype=np.float32)
    yi = ys.astype(np.int32)
    xi = xs.astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = grid[yi[:, None], xi[None, :]]
    v01 = grid[yi[:, None], xi[None, :] + 1]
    v10 = grid[yi[:, None] + 1, xi[None, :]]
    v11 = grid[yi[:, None] + 1, xi[None, :] + 1]
    top = v00 * (1.0 - fx[None, :]) + v01 * fx[None, :]
    bot = v10 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return top * (1.0 - fy[:, None]) + bot * fy[:, None]


def fbm_2d(h, w, freqs=((6, 6), (16, 16), (36, 36)), weights=(0.52, 0.30, 0.18), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.18, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.72, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Strict 6px UV gutter dilation — verified non-overlapping across all islands!
    bleed = 6

    def rect_slice(r: AtlasRect):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        xs = np.linspace((x0 + 0.5) / W, (x1 - 0.5) / W, x1 - x0, dtype=np.float32)
        ys = np.linspace(1.0 - (y0 + 0.5) / H, 1.0 - (y1 - 0.5) / H, y1 - y0, dtype=np.float32)
        u = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        v = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        u = np.broadcast_to(u, (y1 - y0, x1 - x0)).copy()
        v = np.broadcast_to(v, (y1 - y0, x1 - x0)).copy()
        return y0, y1, x0, x1, u, v

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_fine = fbm_2d(sh, sw, ((8, 8), (22, 22), (48, 48)), (0.50, 0.32, 0.18), seed=300 + idx * 17)

        if r.role == "jester_head":
            # Aged antique ivory-taupe conical puppet mask transitioning smoothly up into dusty plum cap!
            bone_hi = np.array([0.74, 0.65, 0.56], dtype=np.float32)
            bone_lo = np.array([0.44, 0.34, 0.31], dtype=np.float32)
            plum_cap = np.array([0.28, 0.16, 0.22], dtype=np.float32)
            bruise = np.array([0.24, 0.13, 0.17], dtype=np.float32)

            # Soft antique linen-clay mottling with warm darkened crown & cheeks
            col = bone_lo * (1.0 - (0.38 + 0.56 * n_fine[..., None])) + bone_hi * (0.38 + 0.56 * n_fine[..., None])
            cap_blend = smoothstep(0.56, 0.78, v + 0.09 * (n_fine - 0.5))
            col = col * (1.0 - cap_blend[..., None]) + plum_cap * (0.85 + 0.30 * n_fine[..., None]) * cap_blend[..., None]

            # Subtle dark mauve-umber bruised eye socket shading around the two sleepy eyes
            d_el = np.sqrt(((u - 0.44) / 0.095) ** 2 + ((v - 0.32) / 0.105) ** 2)
            d_er = np.sqrt(((u - 0.58) / 0.088) ** 2 + ((v - 0.35) / 0.098) ** 2)
            sock = np.clip((1.0 - smoothstep(0.45, 1.30, d_el)) + (1.0 - smoothstep(0.45, 1.30, d_er)), 0.0, 1.0)
            col = col * (1.0 - 0.64 * sock[..., None]) + bruise * (0.64 * sock[..., None])
            col *= (0.72 + 0.28 * smoothstep(0.05, 0.26, v)[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.70 + 0.14 * cap_blend - 0.08 * n_fine
            ao[y0:y1, x0:x1] = 0.86 - 0.28 * sock
            height[y0:y1, x0:x1] = 0.50 + 0.10 * n_fine - 0.12 * sock

        elif r.role == "amber_eye":
            # Sleepy heavy-lidded sunken antique puppet eye: warm amber iris + drooping plum-brown eyelid!
            lid_col = np.array([0.40, 0.26, 0.29], dtype=np.float32)
            lid_dark = np.array([0.16, 0.08, 0.11], dtype=np.float32)
            amber_hi = np.array([0.92, 0.70, 0.20], dtype=np.float32)
            amber_lo = np.array([0.48, 0.28, 0.05], dtype=np.float32)

            du = (u - 0.50) / 0.24
            dv = (v - 0.50) / 0.28
            d_eye = np.sqrt(du * du + dv * dv)

            upper_lid = smoothstep(0.51, 0.58, v - 0.08 * (du ** 2))
            lower_lid = 1.0 - smoothstep(0.30, 0.38, v + 0.06 * (du ** 2))
            outer_rim = smoothstep(0.74, 1.05, d_eye)
            lid_mask = np.clip(upper_lid + lower_lid + outer_rim, 0.0, 1.0)

            iris_grad = np.clip(1.0 - 0.65 * d_eye, 0.0, 1.0)
            iris_col = amber_lo * (1.0 - iris_grad[..., None]) + amber_hi * iris_grad[..., None]
            d_pup = np.sqrt(((u - 0.50) / 0.058) ** 2 + ((v - 0.47) / 0.078) ** 2)
            pup = 1.0 - smoothstep(0.65, 1.0, d_pup)
            iris_col = iris_col * (1.0 - pup[..., None]) + np.array([0.03, 0.02, 0.02], dtype=np.float32) * pup[..., None]

            crease = (1.0 - smoothstep(0.015, 0.048, np.abs(v - (0.54 - 0.08 * (du ** 2))))) * (d_eye < 1.1)
            l_col = lid_col * (0.85 + 0.25 * n_fine[..., None])
            l_col = l_col * (1.0 - 0.78 * crease[..., None]) + lid_dark * (0.78 * crease[..., None])

            col = iris_col * (1.0 - lid_mask[..., None]) + l_col * lid_mask[..., None]
            eye_open = (1.0 - lid_mask) * (1.0 - pup)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.20 * (1.0 - lid_mask) + 0.74 * lid_mask
            ao[y0:y1, x0:x1] = 1.0 - 0.38 * crease
            height[y0:y1, x0:x1] = 0.48 + 0.14 * lid_mask - 0.14 * crease
            emissive[y0:y1, x0:x1] = amber_hi * (eye_open[..., None] * 0.45)

        elif r.role == "linen_ruff":
            # Aged ivory/cream accordion-pleated Victorian linen ruff & wrist cuffs with dusty plum fold valleys!
            cream_hi = np.array([0.76, 0.69, 0.59], dtype=np.float32)
            cream_mid = np.array([0.58, 0.51, 0.44], dtype=np.float32)
            valley_plum = np.array([0.22, 0.14, 0.17], dtype=np.float32)
            pleats_n = 14.0 if r.name == "ruff_collar" else 7.0
            flute = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * pleats_n)
            weave = 0.5 + 0.5 * np.sin(u * 180.0) * np.sin(v * 90.0)
            stain = smoothstep(0.50, 0.84, n_fine)
            col = valley_plum * (1.0 - flute[..., None]) + cream_hi * flute[..., None]
            col = col * (1.0 - 0.30 * stain[..., None]) + cream_mid * (0.30 * stain[..., None])
            col *= (0.75 + 0.25 * (0.5 + 0.5 * np.cos((v - 0.5) * math.pi * 2.0))[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.08 * weave
            ao[y0:y1, x0:x1] = 0.52 + 0.48 * flute
            height[y0:y1, x0:x1] = 0.36 + 0.36 * flute + 0.08 * weave

        elif r.role in ("plum_hood", "plum_coat", "plum_sleeve"):
            # Weathered dusty plum/burgundy Victorian velvet & tattered cloth with aged ochre-rust wear
            plum_hi = np.array([0.38, 0.22, 0.30], dtype=np.float32)
            plum_lo = np.array([0.15, 0.09, 0.14], dtype=np.float32)
            rust_wear = np.array([0.44, 0.28, 0.20], dtype=np.float32)
            weave = 0.5 + 0.5 * np.sin(u * 130.0) * np.sin(v * 130.0)
            folds = 0.5 + 0.5 * np.sin(u * math.pi * 6.0 + n_fine * 2.5)
            t_c = np.clip(0.25 + 0.45 * folds + 0.28 * n_fine, 0.0, 1.0)
            col = plum_lo * (1.0 - t_c[..., None]) + plum_hi * t_c[..., None]
            if r.role == "plum_coat":
                v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
                fray = (1.0 - smoothstep(0.04, 0.30, v_s)) * smoothstep(0.32, 0.70, n_fine)
                col = col * (1.0 - 0.50 * fray[..., None]) + rust_wear * (0.50 * fray[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.08 * weave - 0.06 * n_fine
            ao[y0:y1, x0:x1] = 0.70 + 0.30 * folds
            height[y0:y1, x0:x1] = 0.44 + 0.18 * folds + 0.10 * weave + 0.08 * n_fine

        elif r.role == "waistcoat_torso":
            # Dusty-plum Victorian tailcoat parted in front (u around 0.50) over a buttoned aged-parchment waistcoat!
            plum = np.array([0.26, 0.14, 0.21], dtype=np.float32)
            plum_lo = np.array([0.12, 0.06, 0.10], dtype=np.float32)
            vest_hi = np.array([0.62, 0.52, 0.35], dtype=np.float32)
            vest_lo = np.array([0.36, 0.28, 0.17], dtype=np.float32)
            brass = np.array([0.68, 0.48, 0.22], dtype=np.float32)

            weave = 0.5 + 0.5 * np.sin(u * 120.0) * np.sin(v * 120.0)
            col_plum = plum_lo * (1.0 - n_fine[..., None]) + plum * (0.35 + 0.65 * n_fine[..., None])
            col_vest = vest_lo * (1.0 - n_fine[..., None]) + vest_hi * (0.30 + 0.70 * n_fine[..., None])

            du = np.abs(u - 0.50)
            vest_w = 0.088 + 0.032 * np.sin(v * math.pi)
            in_vest = (1.0 - smoothstep(vest_w - 0.012, vest_w + 0.010, du)) * smoothstep(0.10, 0.20, v) * (1.0 - smoothstep(0.84, 0.92, v))
            seam = (1.0 - smoothstep(0.004, 0.010, du)) * in_vest
            btn_mask = np.zeros_like(u)
            for bv in [0.28, 0.44, 0.60, 0.74]:
                db = np.sqrt(((u - 0.50) / 0.015) ** 2 + ((v - bv) / 0.030) ** 2)
                btn_mask = np.maximum(btn_mask, 1.0 - smoothstep(0.7, 1.05, db))
            for bu_s in [0.38, 0.62]:
                for bv in [0.34, 0.54, 0.72]:
                    db = np.sqrt(((u - bu_s) / 0.015) ** 2 + ((v - bv) / 0.030) ** 2)
                    btn_mask = np.maximum(btn_mask, 1.0 - smoothstep(0.7, 1.05, db))

            col = col_plum * (1.0 - in_vest[..., None]) + col_vest * in_vest[..., None]
            col *= (1.0 - 0.42 * seam[..., None])
            col = col * (1.0 - btn_mask[..., None]) + brass * btn_mask[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.85 * btn_mask
            rough[y0:y1, x0:x1] = (0.82 + 0.06 * weave) * (1.0 - btn_mask) + 0.34 * btn_mask
            ao[y0:y1, x0:x1] = 0.82 - 0.25 * seam
            height[y0:y1, x0:x1] = 0.48 + 0.08 * weave + 0.24 * btn_mask - 0.12 * seam

        elif r.role == "antique_bell":
            # Authentic weathered Victorian tarnished bronze/copper jester bell with gothic fretwork cutouts!
            bronze_hi = np.array([0.52, 0.31, 0.20], dtype=np.float32)
            bronze_lo = np.array([0.22, 0.12, 0.08], dtype=np.float32)
            dark_cut = np.array([0.05, 0.025, 0.02], dtype=np.float32)

            rim_band = np.exp(-((v - 0.30) / 0.045) ** 2) + 0.8 * np.exp(-((v - 0.74) / 0.04) ** 2)
            u_rep = (u * 6.0) % 1.0
            d_win = np.abs(u_rep - 0.50) * 1.65 + np.abs(v - 0.52) * 3.8
            fret_cut = (1.0 - smoothstep(0.32, 0.46, d_win)) * smoothstep(0.34, 0.42, v) * (1.0 - smoothstep(0.66, 0.72, v))

            col = bronze_lo * (1.0 - n_fine[..., None]) + bronze_hi * (0.35 + 0.65 * n_fine[..., None])
            col += np.array([0.10, 0.06, 0.03], dtype=np.float32) * rim_band[..., None]
            col = col * (1.0 - 0.88 * fret_cut[..., None]) + dark_cut * (0.88 * fret_cut[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.82 * (1.0 - fret_cut)
            rough[y0:y1, x0:x1] = 0.38 + 0.20 * n_fine + 0.42 * fret_cut
            ao[y0:y1, x0:x1] = 0.90 - 0.68 * fret_cut
            height[y0:y1, x0:x1] = 0.52 + 0.22 * rim_band - 0.35 * fret_cut + 0.06 * n_fine

        elif r.role == "antique_brass":
            # Tarnished antique bronze/brass for bell loop & square Victorian shoe buckles!
            brass_hi = np.array([0.78, 0.54, 0.24], dtype=np.float32)
            brass_lo = np.array([0.38, 0.23, 0.10], dtype=np.float32)
            col = brass_lo * (1.0 - n_fine[..., None]) + brass_hi * (0.40 + 0.60 * n_fine[..., None])
            if "boot_part" in r.name:
                # Hollow-framed square brass buckle look (dark leather tongue visible in center!)
                u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
                v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
                in_hole = (smoothstep(0.22, 0.30, u_s) * (1.0 - smoothstep(0.70, 0.78, u_s)) *
                           smoothstep(0.22, 0.30, v_s) * (1.0 - smoothstep(0.70, 0.78, v_s)))
                leather = np.array([0.16, 0.10, 0.12], dtype=np.float32)
                col = col * (1.0 - in_hole[..., None]) + leather * in_hole[..., None]
                met_m = 0.86 * (1.0 - in_hole)
                rg_m = 0.30 * (1.0 - in_hole) + 0.76 * in_hole
                ht_m = 0.62 - 0.28 * in_hole
            else:
                met_m = np.full((sh, sw), 0.86, dtype=np.float32)
                rg_m = 0.32 + 0.14 * n_fine
                ht_m = 0.54 + 0.08 * n_fine
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = met_m
            rough[y0:y1, x0:x1] = rg_m
            ao[y0:y1, x0:x1] = 0.90
            height[y0:y1, x0:x1] = ht_m

        elif r.role == "striped_leg":
            # ICONIC CRISP HORIZONTAL STRIPED PUPPET STOCKINGS (alternating aged cream & dusty burgundy-plum!)
            cream = np.array([0.78, 0.72, 0.63], dtype=np.float32)
            burgundy = np.array([0.34, 0.16, 0.19], dtype=np.float32)
            weave = 0.5 + 0.5 * np.sin(u * 90.0) * np.sin(v * 200.0)
            # 11 crisp alternating horizontal rings along the leg length (v in 0..1)
            stripe_wave = np.sin(v * math.pi * 2.0 * 9.5)
            is_cream = smoothstep(-0.18, 0.18, stripe_wave)
            col = burgundy * (1.0 - is_cream[..., None]) + cream * is_cream[..., None]
            # Antique puppet wear & subtle darkening at knee (v ~ 0.45) and ankle (v ~ 0.08)
            col *= (0.86 + 0.22 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.82 + 0.08 * weave
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * weave
            height[y0:y1, x0:x1] = 0.48 + 0.10 * weave + 0.06 * is_cream

        elif r.role == "pale_bone":
            # Pale aged ivory-bone carved wooden skeletal wrists, palms & creeping bony fingers!
            hi = np.array([0.82, 0.76, 0.67], dtype=np.float32)
            lo = np.array([0.52, 0.44, 0.39], dtype=np.float32)
            knuckle = 0.5 + 0.5 * np.sin(v * math.pi * 3.0)
            t_b = np.clip(0.38 + 0.30 * knuckle + 0.28 * n_fine, 0.0, 1.0)
            col = lo * (1.0 - t_b[..., None]) + hi * t_b[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.64 - 0.08 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * knuckle
            height[y0:y1, x0:x1] = 0.50 + 0.10 * n_fine

        elif r.role == "dark_boot":
            # Dark weathered plum-brown Victorian leather curled-toe jester shoes & cuffs
            hi = np.array([0.32, 0.20, 0.22], dtype=np.float32)
            lo = np.array([0.13, 0.08, 0.10], dtype=np.float32)
            col = lo * (1.0 - n_fine[..., None]) + hi * (0.28 + 0.72 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.54 + 0.18 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * n_fine
            height[y0:y1, x0:x1] = 0.48 + 0.12 * n_fine

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        (nx * inv_len) * 0.5 + 0.5,
        (ny * inv_len) * 0.5 + 0.5,
        (nz * inv_len) * 0.5 + 0.5,
    ], axis=-1)

    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)

    def save_png(arr, path):
        img = Image.fromarray(np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
        img.save(path, format="PNG", optimize=True)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    save_png(albedo, albedo_path)
    save_png(orm_rgb, orm_path)
    save_png(normal_rgb, normal_path)
    save_png(emissive, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Build Single OPAQUE PBR Material (M_BellJester)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    nt.links.new(sep_orm.outputs["Red"], grp_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Studio Rendering (Fast Cycles CPU · Khronos PBR Neutral)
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


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(srgb * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("BellJester_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.46, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.97, 0.93))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 110.0, 1.9, (0.95, 0.94, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.97, 0.93, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.96, 0.90))


def make_camera(loc, target, lens=54.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="bell_jester_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=54.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.34, -1.78, 0.56), (0.0, 0.0, 0.50), lens=54.0)
    im_front = render_view("front", (0.0, -1.80, 0.50), (0.0, 0.0, 0.50), lens=54.0)
    im_back_3q = render_view("side_back", (1.28, 1.28, 0.58), (0.0, 0.0, 0.50), lens=54.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original bell_jester in attic.glb"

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
    orig_obj.name = "bell_jester_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.42
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.20, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.15, 0.19), roughness=0.88)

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
        for txt, cx_p in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(30, 20, 28), outline=(212, 160, 88))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(250, 244, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (bell_jester.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 17, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 26, 36))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(212, 160, 88), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_ATTIC_TRIS) * 100.0
    draw.text((16, 10),
              f"Gallowsprig (bell_jester, Gallery #21, Marionettes) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 240), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(214, 194, 200), font=f_sub)

    row_meta = [
        ("COLOR", (112, 62, 82), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 244, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 32, 42))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 240, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(138, 102, 114), width=1)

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

    print("[1/6] Building clean low-poly Gallowsprig (bell_jester) mesh...")
    obj, atlas, shells_info = build_bell_jester_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 bell_jester.glb...")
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
        "display_name": "Gallowsprig",
        "gallery_source": 21,
        "category": "Marionettes",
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
        "uv_gutter_dilation_px": 6,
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
            "original_attic_triangles": ORIGINAL_ATTIC_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_ATTIC_TRIS)) * 100.0, 2),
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
