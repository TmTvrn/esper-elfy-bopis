#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Clasp Umber (grin_wraith, Gallery #66, Marionettes)
Expressive crooked-neck ochre marionette wraith with wide toothy grin and huge bulging
eyes, twin black neck rings, pleated folded ochre shroud, clasped bony hands with hanging
brushed-steel dog-tag, high-collared tattered charcoal cloak with vivid violet-purple
lining, and five eerie glowing-rimmed shadow-claw arms reaching from behind the cape.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for grin_wraith:
  - Target budget: ~2,800-3,700 tris (vs 10,707 raw tris in attic.glb = ~66-72% reduction!)
  - 1 OPAQUE PBR material (M_GrinWraith), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "grin_wraith"
  - Extras: {"model": "grin_wraith", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/grin_wraith"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/grin_wraith.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "grin_wraith"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GrinWraith"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 10707
ORIGINAL_DIMS_BLENDER = [1.0, 0.3767, 0.875]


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

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None):
        """
        Watertight closed lathe along Z with rounded pole closures.
        profile: list of (z, rx, ry, x_shift) from bottom to top, with first & last rings
                 having positive small radius; pole apices are added slightly past ends.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3

        z_bot, rx_b, ry_b, xs_b = profile[0]
        z_top, rx_t, ry_t, xs_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, 0.0, z_bot - min(0.012, 0.35 * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, 0.0, z_top + min(0.012, 0.35 * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                mult = fold_fn(theta, t) if fold_fn is not None else 1.0
                px = xs + math.cos(theta) * rx * mult
                py = math.sin(theta) * ry * mult
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z))))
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
        """Closed thick curved cloth/cape/plate with smooth front/back & flat rim strips.
        Front (+n) maps to u:[0.02, 0.46], Back (-n) maps to u:[0.52, 0.96]."""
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
    """Compute smooth surface normals across an (nz+1) x (nx+1) grid of Vectors."""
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
# Build Clasp Umber (grin_wraith) Sculpt + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_grin_wraith_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Non-overlapping, High Texel Density on Face, Cape & Tag)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Head/Grin, 2 Bulging Eyes, Neck, 2 Neck Bands, Steel Dog-Tag
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Tattered Cape (Back, 2 Flared Wings, High Collar, 2 Shoulder Flaps)
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Pleated Ochre Shroud, Diagonal Folds, Arms, Clasped Hands & Fingers
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 5 Glowing-Rimmed Shadow Arms, 5 Palms & 20 Curved Claws
    # =========================================================================

    # --- TOP-LEFT: Hero Face, Eyes, Neck, Collar Rings, Steel Dog-Tag ---
    r_head = reg(AtlasRect("head", "ochre_head", 0.010, 0.630, 0.390, 0.990))
    r_eye_r = reg(AtlasRect("eye_r", "eyeball", 0.400, 0.815, 0.492, 0.990, {"side": "R"}))
    r_eye_l = reg(AtlasRect("eye_l", "eyeball", 0.400, 0.630, 0.492, 0.805, {"side": "L"}))
    r_neck = reg(AtlasRect("neck", "ochre_neck", 0.010, 0.510, 0.175, 0.620))
    r_nb0 = reg(AtlasRect("neck_band_0", "dark_band", 0.185, 0.568, 0.285, 0.620))
    r_nb1 = reg(AtlasRect("neck_band_1", "dark_band", 0.185, 0.510, 0.285, 0.560))
    r_tag = reg(AtlasRect("dog_tag", "steel_tag", 0.295, 0.510, 0.415, 0.620))
    r_cord = reg(AtlasRect("wrist_cord", "dark_band", 0.424, 0.568, 0.492, 0.620))
    r_link = reg(AtlasRect("tag_link", "dark_band", 0.424, 0.510, 0.492, 0.560))

    # --- TOP-RIGHT: Tattered Charcoal Cape w/ Vibrant Violet-Purple Lining ---
    r_cape_back = reg(AtlasRect("cape_back", "cape_purple_front", 0.508, 0.760, 0.990, 0.990))
    r_wing_l = reg(AtlasRect("cape_wing_l", "cape_wing_framed", 0.508, 0.630, 0.744, 0.750))
    r_wing_r = reg(AtlasRect("cape_wing_r", "cape_wing_framed", 0.754, 0.630, 0.990, 0.750))
    r_collar = reg(AtlasRect("cape_collar", "cape_purple_front", 0.508, 0.510, 0.700, 0.620))
    r_shldr_l = reg(AtlasRect("shoulder_l", "cape_charcoal_front", 0.710, 0.510, 0.845, 0.620))
    r_shldr_r = reg(AtlasRect("shoulder_r", "cape_charcoal_front", 0.855, 0.510, 0.990, 0.620))

    # --- BOT-LEFT: Pleated Ochre Shroud Body, Diagonal Folds, Arms & Clasped Hands ---
    r_shroud = reg(AtlasRect("shroud_body", "ochre_shroud", 0.010, 0.250, 0.260, 0.492))
    fold_rects = build_grid_rects("fold", "ochre_fold", 4, cols=2, rows=2,
                                  u0=0.270, v0=0.250, u1=0.492, v1=0.492, pad=0.004)
    for r in fold_rects:
        atlas.append(r)
    r_arm_r = reg(AtlasRect("arm_r", "ochre_limb", 0.010, 0.130, 0.125, 0.240))
    r_arm_l = reg(AtlasRect("arm_l", "ochre_limb", 0.135, 0.130, 0.250, 0.240))
    r_palm_r = reg(AtlasRect("palm_r", "ochre_limb", 0.260, 0.130, 0.372, 0.240))
    r_palm_l = reg(AtlasRect("palm_l", "ochre_limb", 0.382, 0.130, 0.492, 0.240))
    finger_rects = build_grid_rects("clasp_finger", "ochre_limb", 4, cols=4, rows=1,
                                    u0=0.010, v0=0.010, u1=0.492, v1=0.120, pad=0.004)
    for r in finger_rects:
        atlas.append(r)

    # --- BOT-RIGHT: 5 Glowing-Rimmed Shadow Arms, 5 Palms & 20 Curved Claws ---
    s_arm_rects = build_grid_rects("shadow_arm", "shadow_arm", 5, cols=5, rows=1,
                                   u0=0.508, v0=0.370, u1=0.990, v1=0.492, pad=0.003)
    s_palm_rects = build_grid_rects("shadow_palm", "shadow_palm", 5, cols=5, rows=1,
                                    u0=0.508, v0=0.260, u1=0.990, v1=0.360, pad=0.003)
    s_claw_rects = build_grid_rects("shadow_claw", "shadow_claw", 20, cols=5, rows=4,
                                    u0=0.508, v0=0.010, u1=0.990, v1=0.250, pad=0.003)
    for r in s_arm_rects + s_palm_rects + s_claw_rects:
        atlas.append(r)

    # =========================================================================
    # 1. CENTRAL PLEATED OCHRE SHROUD BODY (Grounded at Z = 0.00)
    # =========================================================================
    shroud_profile = [
        (0.010, 0.022, 0.018, -0.024),
        (0.055, 0.052, 0.044, -0.022),
        (0.125, 0.078, 0.066, -0.020),
        (0.210, 0.095, 0.078, -0.018),
        (0.305, 0.102, 0.082, -0.015),
        (0.405, 0.096, 0.078, -0.012),
        (0.495, 0.082, 0.068, -0.012),
        (0.545, 0.046, 0.042, -0.018),
    ]

    def shroud_fold_fn(theta, t):
        # Organic vertical & slight diagonal cloth pleats around the tapered marionette body
        return 1.0 + 0.08 * math.sin(4.0 * theta + 3.2 * t) + 0.05 * math.cos(2.0 * theta - 2.0 * t)

    mb.add_lathe("shroud_body", "ochre_shroud", shroud_profile, segs=10, rect=r_shroud,
                 center=(0.0, -0.010, 0.0), fold_fn=shroud_fold_fn)

    # 3 Sculpted Diagonal Stepped Ochre Drapery Folds cascading down the front (matching ref!)
    fold_specs = [
        # (z_top_l, z_top_r, z_bot_l, z_bot_r, x_l, x_r, y_front, bulge)
        (0.375, 0.445, 0.255, 0.345, -0.105, 0.072, -0.082, 0.026),
        (0.265, 0.335, 0.145, 0.228, -0.116, 0.068, -0.084, 0.028),
        (0.150, 0.215, 0.042, 0.108, -0.102, 0.064, -0.072, 0.024),
    ]
    for f_idx, (ztl, ztr, zbl, zbr, xl, xr, yf, bulge) in enumerate(fold_specs):
        nx_f, nz_f = 3, 2
        grid_f = []
        for iz in range(nz_f + 1):
            tz = iz / nz_f
            row = []
            for ix in range(nx_f + 1):
                tx = ix / nx_f
                x = xl + tx * (xr - xl)
                z_top = ztl + tx * (ztr - ztl)
                z_bot = zbl + tx * (zbr - zbl)
                # Diagonal pleated ridge peaking at lower-left/mid-front
                z = z_top + tz * (z_bot - z_top) - 0.015 * math.sin(math.pi * tx) * tz
                # Curve gracefully around the front of the shroud
                arc = math.sin(math.pi * tx)
                y = yf - bulge * arc * (0.45 + 0.55 * tz) + 0.055 * (1.0 - arc)
                row.append(Vector((x, y, z)))
            grid_f.append(row)
        norms_f = compute_grid_normals(grid_f, flip=False)
        # Ensure normal points forward (-Y)
        if norms_f[1][1].y > 0.0:
            norms_f = [[-n for n in r] for r in norms_f]
        mb.add_curved_plate(f"shroud_fold_{f_idx}", "ochre_fold", grid_f, norms_f, 0.013, fold_rects[f_idx])

    # Bottom secondary hem tail on right (+X) so lower shroud ends in dramatic twin tattered points
    mb.add_tube(
        "shroud_tail_r", "ochre_fold",
        [(-0.005, -0.022, 0.115), (0.022, -0.026, 0.065), (0.052, -0.022, 0.022)],
        [0.036, 0.025, 0.012],
        segs=6, rect=fold_rects[3], scale_ab=(1.15, 0.72),
    )

    # =========================================================================
    # 2. CURVED GOOSENECK NECK, TWIN BLACK RINGS, HERO GRINNING HEAD & EYES
    # =========================================================================
    neck_pts = [
        (-0.020, -0.012, 0.515),
        (-0.032, -0.012, 0.585),
        (-0.044, -0.014, 0.655),
        (-0.042, -0.018, 0.715),
        (-0.012, -0.026, 0.752),
        ( 0.042, -0.034, 0.756),
        ( 0.095, -0.038, 0.742),
    ]
    neck_rads = [0.040, 0.032, 0.029, 0.031, 0.033, 0.034, 0.032]
    mb.add_tube("neck", "ochre_neck", neck_pts, neck_rads, segs=8, rect=r_neck,
                rib_amp=0.05, rib_cycles=4.0)

    # Twin matte charcoal bands encircling the gooseneck (signature detail in ref!)
    mb.add_torus("neck_band_0", "dark_band", (-0.037, -0.013, 0.625), 0.031, 0.0085,
                 segs_u=10, segs_v=5, rect=r_nb0, rot_euler=(0.06, -0.18, 0.0))
    mb.add_torus("neck_band_1", "dark_band", (-0.043, -0.015, 0.665), 0.030, 0.0085,
                 segs_u=10, segs_v=5, rect=r_nb1, rot_euler=(0.08, -0.14, 0.0))

    # Hero tilted ochre head (bold iconic focal scale matching grin_wraith.jpg!)
    head_center = Vector((0.128, -0.046, 0.746))
    head_rot_euler = (0.06, 0.34, -0.15)  # Tilted right (+Y roll) & turned slightly toward viewer
    R_head = Euler(head_rot_euler, "XYZ").to_matrix()
    mb.add_sphere("head", "ochre_head", head_center, radius=0.118, segs=16, rings=10,
                  rect=r_head, scale_xyz=(1.03, 0.96, 0.98), rot_euler=head_rot_euler)

    # Two expressive bulging cream-white eyeballs embedded on the front of the tilted head
    # Viewer's left eye (character's right, slightly larger)
    eye_r_local = Vector((-0.036, -0.094, 0.030))
    eye_r_world = head_center + (R_head @ eye_r_local)
    mb.add_sphere("eye_r", "eyeball", eye_r_world, radius=0.044, segs=10, rings=5,
                  rect=r_eye_r, scale_xyz=(0.98, 0.60, 1.04), rot_euler=head_rot_euler)

    # Viewer's right eye (character's left, slightly smaller & lower-set per cheeky grin!)
    eye_l_local = Vector((0.046, -0.088, 0.015))
    eye_l_world = head_center + (R_head @ eye_l_local)
    mb.add_sphere("eye_l", "eyeball", eye_l_world, radius=0.037, segs=10, rings=5,
                  rect=r_eye_l, scale_xyz=(0.98, 0.60, 1.04), rot_euler=head_rot_euler)

    # =========================================================================
    # 3. BONY OCHRE ARMS, CLASPED HANDS & HANGING BRUSHED-STEEL DOG-TAG
    # =========================================================================
    # Viewer's left arm (character's right) — sharp marionette elbow bending up to chest clasp
    arm_r_pts = [
        (-0.088, -0.020, 0.505),
        (-0.118, -0.046, 0.435),
        (-0.134, -0.072, 0.362),
        (-0.090, -0.102, 0.415),
        (-0.036, -0.124, 0.478),
        (-0.012, -0.132, 0.508),
    ]
    mb.add_tube("arm_r", "ochre_limb", arm_r_pts, [0.017, 0.015, 0.015, 0.015, 0.015, 0.016],
                segs=6, rect=r_arm_r)

    # Viewer's right arm (character's left)
    arm_l_pts = [
        ( 0.068, -0.020, 0.505),
        ( 0.095, -0.045, 0.435),
        ( 0.112, -0.070, 0.365),
        ( 0.072, -0.100, 0.420),
        ( 0.034, -0.122, 0.478),
        ( 0.012, -0.132, 0.508),
    ]
    mb.add_tube("arm_l", "ochre_limb", arm_l_pts, [0.017, 0.015, 0.015, 0.015, 0.015, 0.016],
                segs=6, rect=r_arm_l)

    # Clasped Hands: Paired palm pods + 4 interlaced chunky fingers right at chest center!
    mb.add_sphere("palm_r", "ochre_limb", (-0.016, -0.134, 0.530), radius=0.027, segs=7, rings=4,
                  rect=r_palm_r, scale_xyz=(0.82, 0.72, 1.28), rot_euler=(0.15, 0.22, 0.18))
    mb.add_sphere("palm_l", "ochre_limb", ( 0.016, -0.134, 0.530), radius=0.027, segs=7, rings=4,
                  rect=r_palm_l, scale_xyz=(0.82, 0.72, 1.28), rot_euler=(0.15, -0.22, -0.18))

    for fi, zf in enumerate([0.558, 0.541, 0.524, 0.507]):
        side = -1.0 if (fi % 2 == 0) else 1.0
        f_pts = [
            (side * 0.026, -0.132, zf - 0.004),
            (0.0,          -0.154, zf + 0.002),
            (-side * 0.024, -0.134, zf - 0.003),
        ]
        mb.add_tube(f"clasp_finger_{fi}", "ochre_limb", f_pts, [0.0074, 0.0085, 0.0072],
                    segs=5, rect=finger_rects[fi])

    # Dark cord loop around viewer's right wrist + hanging brushed-steel dog-tag
    mb.add_torus("wrist_cord", "dark_band", (0.036, -0.120, 0.474), 0.021, 0.0048,
                 segs_u=8, segs_v=4, rect=r_cord, rot_euler=(0.55, 0.65, 0.10))
    mb.add_tube("tag_link", "dark_band",
                [(0.044, -0.128, 0.466), (0.049, -0.131, 0.448), (0.050, -0.131, 0.432)],
                [0.0042, 0.0040, 0.0042], segs=4, rect=r_link)

    # Brushed-steel rectangular dog-tag plate (slightly curved bevel-edged plate)
    tag_grid = []
    for iz in range(3):
        tz = iz / 2.0
        row = []
        for ix in range(3):
            tx = ix / 2.0
            x = 0.028 + tx * 0.044
            z = 0.440 - tz * 0.072
            y = -0.132 - 0.002 * math.sin(math.pi * tx)
            row.append(Vector((x, y, z)))
        tag_grid.append(row)
    tag_norms = [[Vector((0.0, -1.0, 0.0)) for _ in range(3)] for _ in range(3)]
    mb.add_curved_plate("dog_tag", "steel_tag", tag_grid, tag_norms, 0.008, r_tag)

    # =========================================================================
    # 4. HIGH-COLLARED TATTERED CHARCOAL CAPE w/ VIBRANT VIOLET-PURPLE LINING
    # =========================================================================
    # A. High Upturned Vampire/Phantom Collar (inner +n = vibrant purple, outer -n = charcoal)
    nu_col, nv_col = 8, 2
    col_grid = []
    for iz in range(nv_col + 1):
        tz = iz / nv_col  # 0 = top flared rim, 1 = collar base at shoulders
        row = []
        for ix in range(nu_col + 1):
            tx = ix / nu_col  # 0 = viewer's left front lapel, 0.5 = back, 1 = viewer's right lapel
            phi_c = math.radians(198.0 - tx * 216.0)
            side_flare = 0.5 + 0.5 * math.sin(math.pi * tx)
            r_top = 0.138 + 0.024 * math.sin(math.pi * tx)
            r_bot = 0.084
            rad = r_top * (1.0 - tz) + r_bot * tz
            x = -0.015 + math.cos(phi_c) * rad * 1.05
            y =  0.008 + math.sin(phi_c) * rad * 0.92
            z_top = 0.630 + 0.026 * math.sin(2.0 * math.pi * tx) ** 2 - 0.045 * (1.0 - side_flare)
            z_bot = 0.515
            z = z_top * (1.0 - tz) + z_bot * tz
            row.append(Vector((x, y, z)))
        col_grid.append(row)
    col_norms = compute_grid_normals(col_grid, flip=False)
    mid_c = col_grid[1][nu_col // 2]
    if col_norms[1][nu_col // 2].dot(Vector((-0.015, -0.05, 0.58)) - mid_c) < 0.0:
        col_norms = [[-n for n in r] for r in col_norms]
    mb.add_curved_plate("cape_collar", "cape_purple_front", col_grid, col_norms, 0.012, r_collar)

    # B. Main Billowing Back Cape with Sculpted Jagged Tattered Hem (+n forward = purple, -n back = charcoal)
    nu_bk, nv_bk = 10, 3
    hem_tatter = [0.095, 0.030, 0.115, 0.052, 0.125, 0.068, 0.120, 0.050, 0.110, 0.036, 0.098]
    bk_grid = []
    for iz in range(nv_bk + 1):
        tz = iz / nv_bk
        row = []
        for ix in range(nu_bk + 1):
            tx = ix / nu_bk
            s = (tx - 0.5) * 2.0
            half_w = 0.120 + 0.340 * (tz ** 0.78)
            x = -0.010 + s * half_w
            ripple = 0.024 * math.sin(5.0 * math.pi * tx) * (tz ** 1.1)
            y = 0.058 + 0.092 * (tz ** 0.85) * (1.0 - 0.35 * s * s) - 0.042 * (s * s) * tz + ripple
            z_top = 0.535 - 0.025 * (s * s)
            z_bot = hem_tatter[ix]
            z = z_top * (1.0 - tz) + z_bot * tz
            row.append(Vector((x, y, z)))
        bk_grid.append(row)
    bk_norms = compute_grid_normals(bk_grid, flip=False)
    if bk_norms[1][nu_bk // 2].y > 0.0:
        bk_norms = [[-n for n in r] for r in bk_norms]
    mb.add_curved_plate("cape_back", "cape_purple_front", bk_grid, bk_norms, 0.013, r_cape_back)

    # C. Sweeping Left & Right Front Cape Wings (flaring wide with charcoal outer curl & vivid purple lining!)
    for side_sign, w_name, w_rect in [(-1.0, "cape_wing_l", r_wing_l), (1.0, "cape_wing_r", r_wing_r)]:
        nu_w, nv_w = 6, 3
        tatter_w = [0.135, 0.048, 0.118, 0.026, 0.105, 0.064, 0.190]
        w_grid = []
        for iz in range(nv_w + 1):
            tz = iz / nv_w
            row = []
            for ix in range(nu_w + 1):
                tx = ix / nu_w
                x_inner = side_sign * (0.072 + 0.078 * tz) - 0.010
                x_outer = side_sign * (0.145 + 0.350 * (tz ** 0.80)) - 0.010
                x = x_inner * (1.0 - tx) + x_outer * tx
                fold_wave = 0.022 * math.sin(3.0 * math.pi * tx) * tz
                y_inner = -0.052 - 0.025 * tz
                y_outer =  0.044 + 0.052 * tz
                y = y_inner * (1.0 - tx) + y_outer * tx - 0.030 * math.sin(math.pi * tx) * tz + fold_wave
                z_top = 0.515 - 0.042 * tx
                z_bot = tatter_w[ix]
                z = z_top * (1.0 - tz) + z_bot * tz
                row.append(Vector((x, y, z)))
            w_grid.append(row)
        w_norms = compute_grid_normals(w_grid, flip=False)
        if w_norms[1][3].y > 0.0:
            w_norms = [[-n for n in r] for r in w_norms]
        mb.add_curved_plate(w_name, "cape_wing_framed", w_grid, w_norms, 0.012, w_rect)

    # D. Dark Charcoal Shoulder-Mantle Drapes over Left & Right Shoulders (outer +n = dark charcoal!)
    for side_sign, s_name, s_rect in [(-1.0, "shoulder_l", r_shldr_l), (1.0, "shoulder_r", r_shldr_r)]:
        nu_s, nv_s = 4, 2
        s_grid = []
        for iz in range(nv_s + 1):
            tz = iz / nv_s
            row = []
            for ix in range(nu_s + 1):
                tx = ix / nu_s
                x_in = side_sign * (0.068 + 0.052 * tz) - 0.010
                x_out = side_sign * (0.130 + 0.155 * tz) - 0.010
                x = x_in * (1.0 - tx) + x_out * tx
                y_in = -0.068 - 0.010 * tz
                y_out = 0.045 + 0.025 * tz
                y = y_in * (1.0 - tx) + y_out * tx - 0.036 * math.sin(math.pi * tx)
                z_top = 0.542 - 0.022 * tx
                z_bot = 0.355 - 0.045 * tx
                z = z_top * (1.0 - tz) + z_bot * tz
                row.append(Vector((x, y, z)))
            s_grid.append(row)
        s_norms = compute_grid_normals(s_grid, flip=False)
        check_dir = Vector((side_sign * 0.5, -0.85, 0.25))
        if s_norms[1][2].dot(check_dir) < 0.0:
            s_norms = [[-n for n in r] for r in s_norms]
        mb.add_curved_plate(s_name, "cape_charcoal_front", s_grid, s_norms, 0.012, s_rect)

    # =========================================================================
    # 5. FIVE BOLD GLOWING-RIMMED SHADOW-CLAW ARMS (3 LEFT -X, 2 RIGHT +X)
    # =========================================================================
    shadow_arms_spec = [
        # Arm 0: Top-Left Tall Reaching Claw (reaches Z ≈ 0.875!)
        {
            "pts": [
                (-0.075,  0.058, 0.495),
                (-0.175,  0.072, 0.575),
                (-0.238,  0.048, 0.668),
                (-0.262,  0.018, 0.742),
                (-0.238, -0.004, 0.785),
            ],
            "rads": [0.029, 0.024, 0.020, 0.019, 0.021],
            "palm_scale": (1.18, 0.54, 1.08),
            "palm_rot": (0.05, -0.18, 0.12),
            "claws": [
                (( 0.020, -0.003,  0.004), ( 0.060, -0.007,  0.008), ( 0.082, -0.012, -0.012)),
                (( 0.012, -0.002,  0.018), ( 0.046, -0.006,  0.064), ( 0.078, -0.011,  0.066)),
                ((-0.006, -0.001,  0.020), (-0.014, -0.005,  0.070), ( 0.006, -0.010,  0.094)),
                ((-0.020,  0.000,  0.012), (-0.056, -0.005,  0.048), (-0.078, -0.009,  0.052)),
            ],
        },
        # Arm 1: Mid-Left Outward-Sweeping Claw
        {
            "pts": [
                (-0.088,  0.066, 0.440),
                (-0.210,  0.065, 0.495),
                (-0.302,  0.040, 0.558),
                (-0.365,  0.010, 0.618),
                (-0.382, -0.008, 0.648),
            ],
            "rads": [0.027, 0.023, 0.019, 0.018, 0.020],
            "palm_scale": (1.14, 0.54, 1.08),
            "palm_rot": (0.06, -0.45, 0.18),
            "claws": [
                (( 0.018, -0.002, -0.006), ( 0.056, -0.007, -0.004), ( 0.074, -0.012, -0.022)),
                (( 0.010, -0.002,  0.018), ( 0.024, -0.007,  0.066), ( 0.046, -0.012,  0.084)),
                ((-0.012, -0.001,  0.018), (-0.036, -0.005,  0.062), (-0.028, -0.010,  0.090)),
                ((-0.020,  0.001,  0.004), (-0.064, -0.004,  0.024), (-0.084, -0.009,  0.008)),
            ],
        },
        # Arm 2: Lower-Left Claw (reaches X = -0.50!)
        {
            "pts": [
                (-0.105,  0.072, 0.368),
                (-0.235,  0.062, 0.382),
                (-0.335,  0.032, 0.415),
                (-0.398,  0.004, 0.452),
                (-0.416, -0.010, 0.476),
            ],
            "rads": [0.025, 0.021, 0.018, 0.017, 0.019],
            "palm_scale": (1.12, 0.54, 1.04),
            "palm_rot": (0.06, -0.68, 0.20),
            "claws": [
                (( 0.016, -0.002, -0.008), ( 0.052, -0.007, -0.010), ( 0.068, -0.012, -0.028)),
                (( 0.008, -0.002,  0.016), ( 0.016, -0.005,  0.062), ( 0.036, -0.010,  0.078)),
                ((-0.012, -0.001,  0.016), (-0.044, -0.005,  0.050), (-0.044, -0.010,  0.078)),
                ((-0.020,  0.001, -0.002), (-0.064, -0.004,  0.008), (-0.084, -0.009, -0.012)),
            ],
        },
        # Arm 3: Upper-Right Sweeping Claw
        {
            "pts": [
                ( 0.075,  0.062, 0.470),
                ( 0.195,  0.064, 0.525),
                ( 0.295,  0.038, 0.585),
                ( 0.358,  0.010, 0.642),
                ( 0.376, -0.008, 0.670),
            ],
            "rads": [0.027, 0.023, 0.019, 0.018, 0.020],
            "palm_scale": (1.14, 0.54, 1.08),
            "palm_rot": (0.06,  0.42, -0.18),
            "claws": [
                ((-0.018, -0.002, -0.006), (-0.056, -0.007, -0.004), (-0.074, -0.012, -0.022)),
                ((-0.010, -0.002,  0.018), (-0.024, -0.007,  0.066), (-0.046, -0.012,  0.084)),
                (( 0.012, -0.001,  0.018), ( 0.036, -0.005,  0.062), ( 0.028, -0.010,  0.090)),
                (( 0.020,  0.001,  0.004), ( 0.064, -0.004,  0.024), ( 0.084, -0.009,  0.008)),
            ],
        },
        # Arm 4: Lower-Right Claw (reaches X = +0.50!)
        {
            "pts": [
                ( 0.095,  0.070, 0.392),
                ( 0.228,  0.060, 0.415),
                ( 0.335,  0.030, 0.452),
                ( 0.400,  0.004, 0.488),
                ( 0.418, -0.010, 0.508),
            ],
            "rads": [0.025, 0.021, 0.018, 0.017, 0.019],
            "palm_scale": (1.12, 0.54, 1.04),
            "palm_rot": (0.06,  0.65, -0.20),
            "claws": [
                ((-0.016, -0.002, -0.008), (-0.052, -0.007, -0.010), (-0.068, -0.012, -0.028)),
                ((-0.008, -0.002,  0.016), (-0.016, -0.005,  0.062), (-0.036, -0.010,  0.078)),
                (( 0.012, -0.001,  0.016), ( 0.044, -0.005,  0.050), ( 0.044, -0.010,  0.078)),
                (( 0.020,  0.001, -0.002), ( 0.064, -0.004,  0.008), ( 0.084, -0.009, -0.012)),
            ],
        },
    ]

    claw_counter = 0
    for a_idx, spec in enumerate(shadow_arms_spec):
        mb.add_tube(f"shadow_arm_{a_idx}", "shadow_arm", spec["pts"], spec["rads"],
                    segs=5, rect=s_arm_rects[a_idx])
        palm_c = Vector(spec["pts"][-1])
        mb.add_sphere(f"shadow_palm_{a_idx}", "shadow_palm", palm_c, radius=0.033,
                      segs=6, rings=3, rect=s_palm_rects[a_idx],
                      scale_xyz=spec["palm_scale"], rot_euler=spec["palm_rot"])
        for c_idx, (o0, o1, o2) in enumerate(spec["claws"]):
            p0 = palm_c + Vector(o0)
            p1 = palm_c + Vector(o1)
            p2 = palm_c + Vector(o2)
            # 3-point curved claw tube (gentle arc & segment_len > 3*radius -> zero opposing normals!)
            mb.add_tube(f"shadow_claw_{a_idx}_{c_idx}", "shadow_claw",
                        [p0, p1, p2], [0.0118, 0.0094, 0.0050],
                        segs=4, rect=s_claw_rects[claw_counter], cap_scale=0.68)
            claw_counter += 1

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
# Procedural 1024x1024 Bespoke PBR Texture Painting (Albedo, ORM, Normal, Emissive)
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


def fbm_2d(h, w, freqs=((6, 6), (14, 14), (32, 32)), weights=(0.55, 0.30, 0.15), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 17)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.14, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.65, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    bleed = 4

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
        n_fine = fbm_2d(sh, sw, ((8, 8), (22, 22), (48, 48)), (0.50, 0.32, 0.18), seed=200 + idx * 13)

        if r.role == "ochre_head":
            # Warm sculpted clay/wood ochre marionette head with iconic wide toothy grin & arched brows!
            # Remember: u=0.50, v=0.50 is dead-center front (-Y); u<0.50 is viewer's left (-X), u>0.50 is right (+X)
            base_ochre = np.array([0.84, 0.56, 0.16], dtype=np.float32)
            warm_hi = np.array([0.94, 0.70, 0.26], dtype=np.float32)
            deep_shade = np.array([0.46, 0.25, 0.06], dtype=np.float32)

            # Directional wood/clay grain + crown highlight + lower jaw warm shade
            grain = 0.5 + 0.5 * np.sin(u * 46.0 + n_fine * 5.0)
            col = base_ochre * (0.88 + 0.16 * n_fine[..., None]) + (warm_hi - base_ochre) * (0.35 * smoothstep(0.45, 0.88, v)[..., None])
            col = col * (0.94 + 0.08 * grain[..., None])
            # Lower chin / back shading
            front_mask = np.exp(-((u - 0.50) / 0.24) ** 2)
            col = col * (0.82 + 0.18 * front_mask[..., None])
            col = col * (0.76 + 0.24 * smoothstep(0.10, 0.45, v)[..., None])

            rg = np.full((sh, sw), 0.62, dtype=np.float32) - 0.08 * n_fine
            ao_loc = 0.88 + 0.12 * smoothstep(0.15, 0.55, v)
            ht = 0.50 + 0.10 * n_fine + 0.04 * grain

            # --- Dark socket rims & arched expressive eyebrows around both eyes ---
            # Viewer's left eye socket around (u=0.435, v=0.585), viewer's right eye around (u=0.580, v=0.545)
            d_el = np.sqrt(((u - 0.432) / 0.076) ** 2 + ((v - 0.585) / 0.105) ** 2)
            d_er = np.sqrt(((u - 0.580) / 0.066) ** 2 + ((v - 0.545) / 0.092) ** 2)
            socket_ao = np.clip(smoothstep(0.75, 1.35, d_el) * smoothstep(0.75, 1.35, d_er), 0.35, 1.0)
            col *= (0.55 + 0.45 * socket_ao[..., None])
            ao_loc *= socket_ao

            # Arched dark brown eyebrows above each eye (high expressive arch!)
            brow_col = np.array([0.24, 0.12, 0.03], dtype=np.float32)
            # Left brow (higher, wide arch over left eye)
            bl_y = 0.715 - 0.16 * ((u - 0.438) / 0.085) ** 2
            brow_l = (1.0 - smoothstep(0.011, 0.022, np.abs(v - bl_y))) * smoothstep(0.355, 0.380, u) * (1.0 - smoothstep(0.495, 0.520, u))
            # Right brow (compact cheeky arch over right eye)
            br_y = 0.662 - 0.14 * ((u - 0.586) / 0.072) ** 2
            brow_r = (1.0 - smoothstep(0.010, 0.020, np.abs(v - br_y))) * smoothstep(0.522, 0.542, u) * (1.0 - smoothstep(0.635, 0.658, u))
            brows = np.clip(brow_l + brow_r, 0.0, 1.0)
            col = col * (1.0 - 0.85 * brows[..., None]) + brow_col * (0.85 * brows[..., None])
            ht += 0.14 * brows

            # Subtle dark freckles on cheeks under the eyes
            for fu, fv in [(0.455, 0.485), (0.488, 0.478), (0.515, 0.472), (0.542, 0.460)]:
                df = np.sqrt(((u - fu) / 0.0065) ** 2 + ((v - fv) / 0.0085) ** 2)
                fm = 1.0 - smoothstep(0.5, 1.1, df)
                col = col * (1.0 - 0.55 * fm[..., None]) + deep_shade * (0.55 * fm[..., None])

            # --- ICONIC HUGE CURVED TOOTHY GRIN (stretching ear-to-ear across lower front!) ---
            # Curved smile centerline sweeping upward at left (u=0.325) and right (u=0.695)
            u_m = (u - 0.505) / 0.185  # -1..+1 across mouth width
            smile_mid_v = 0.370 + 0.145 * (u_m ** 2) - 0.015 * u_m
            # Mouth half-height tapers cleanly to sharp grin corners at |u_m| -> 1
            mouth_hh = 0.072 * np.sqrt(np.clip(1.0 - u_m ** 2, 0.0, 1.0))
            dv_m = np.abs(v - smile_mid_v)
            in_mouth = (1.0 - smoothstep(mouth_hh - 0.008, mouth_hh + 0.005, dv_m)) * (np.abs(u_m) < 1.0)
            # Crisp dark lip/mouth outline border
            mouth_rim = (1.0 - smoothstep(mouth_hh + 0.003, mouth_hh + 0.015, dv_m)) * (1.0 - in_mouth) * (np.abs(u_m) < 1.03)
            # Cheek grin dimple creases extending slightly past corners
            dimple_l = (1.0 - smoothstep(0.006, 0.016, np.sqrt(((u - 0.325) / 0.018) ** 2 + ((v - 0.525) / 0.036) ** 2)))
            dimple_r = (1.0 - smoothstep(0.006, 0.016, np.sqrt(((u - 0.688) / 0.018) ** 2 + ((v - 0.500) / 0.036) ** 2)))

            # Ivory-white glossy teeth with 11 crisp dark vertical tooth dividers!
            tooth_ivory = np.array([0.93, 0.89, 0.77], dtype=np.float32)
            # Slightly warmer/darker toward outer grin corners for 3D depth
            corner_shade = 0.76 + 0.24 * np.clip(1.0 - 0.55 * (u_m ** 2), 0.0, 1.0)
            # Vertical tooth separation lines (11 teeth)
            tooth_phase = (u_m + 1.0) * 5.5  # 0..11
            dist_sep = np.abs(tooth_phase - np.round(tooth_phase))
            tooth_line = 1.0 - smoothstep(0.045, 0.11, dist_sep)
            # Subtle horizontal gum shadow along top & bottom of teeth
            gum_shade = 0.82 + 0.18 * (1.0 - smoothstep(mouth_hh * 0.55, mouth_hh + 0.002, dv_m))
            t_col = tooth_ivory * (corner_shade * gum_shade)[..., None]
            dark_ink = np.array([0.14, 0.08, 0.03], dtype=np.float32)
            t_col = t_col * (1.0 - 0.86 * tooth_line[..., None]) + dark_ink * (0.86 * tooth_line[..., None])

            col = col * (1.0 - in_mouth[..., None]) + t_col * in_mouth[..., None]
            rim_all = np.clip(mouth_rim + 0.65 * (dimple_l + dimple_r), 0.0, 1.0)
            col = col * (1.0 - 0.88 * rim_all[..., None]) + dark_ink * (0.88 * rim_all[..., None])

            # Teeth are glossier than the matte sculpted ochre face
            rg = rg * (1.0 - in_mouth) + 0.24 * in_mouth
            ht = ht - 0.18 * rim_all - 0.12 * (in_mouth * tooth_line) + 0.06 * in_mouth

            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1] = rg
            ao[y0:y1, x0:x1] = ao_loc
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)

        elif r.role == "eyeball":
            # Glossy cream-white cartoon eyeball with pinpoint black pupil at (u=0.50, v=0.50)
            sclera = np.array([0.94, 0.91, 0.82], dtype=np.float32)
            rim_tint = np.array([0.62, 0.50, 0.32], dtype=np.float32)
            # Distance from front pupil center (u=0.50, v=0.50)
            d_ctr = np.sqrt(((u - 0.50) / 0.26) ** 2 + ((v - 0.50) / 0.34) ** 2)
            rim_fade = smoothstep(0.55, 1.15, d_ctr)
            col = sclera * (1.0 - 0.42 * rim_fade[..., None]) + rim_tint * (0.42 * rim_fade[..., None])
            col *= (0.96 + 0.04 * n_fine[..., None])

            # Tiny pinpoint jet-black pupil looking dead-ahead (slightly inward-crazy!)
            pu_off = 0.505 if r.meta.get("side") == "R" else 0.495
            d_pup = np.sqrt(((u - pu_off) / 0.036) ** 2 + ((v - 0.50) / 0.052) ** 2)
            pupil = 1.0 - smoothstep(0.75, 1.05, d_pup)
            col = col * (1.0 - pupil[..., None]) + np.array([0.02, 0.02, 0.025], dtype=np.float32) * pupil[..., None]

            # Subtle dark lid ring where eye meets socket (far edges)
            lid_edge = smoothstep(0.88, 1.18, d_ctr)
            col = col * (1.0 - 0.65 * lid_edge[..., None]) + np.array([0.16, 0.09, 0.03], dtype=np.float32) * (0.65 * lid_edge[..., None])

            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1] = 0.18 + 0.35 * lid_edge
            ao[y0:y1, x0:x1] = 1.0 - 0.35 * lid_edge
            height[y0:y1, x0:x1] = 0.52 - 0.06 * lid_edge

        elif r.role == "ochre_neck":
            # Gooseneck ochre with subtle crook skin wrinkles & weathered wood-clay shading
            base = np.array([0.78, 0.50, 0.14], dtype=np.float32)
            wrinkles = 0.5 + 0.5 * np.sin(v * 42.0 + n_fine * 3.0)
            crook_mask = smoothstep(0.45, 0.85, v)
            col = base * (0.82 + 0.22 * n_fine[..., None]) * (0.86 + 0.14 * wrinkles[..., None] * crook_mask[..., None] + 0.14 * (1.0 - crook_mask[..., None]))
            # Slight shadow near neck band zones (v ~ 0.35..0.55)
            band_ao = 1.0 - 0.25 * np.exp(-((v - 0.42) / 0.08) ** 2)
            albedo[y0:y1, x0:x1] = col * band_ao[..., None]
            rough[y0:y1, x0:x1] = 0.68 - 0.08 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * wrinkles * band_ao
            height[y0:y1, x0:x1] = 0.48 + 0.16 * wrinkles * crook_mask + 0.08 * n_fine

        elif r.role in ("ochre_shroud", "ochre_fold"):
            # Rich folded warm amber-ochre marionette cloth with crisp woven cloth texture & deep fold shading
            hi = np.array([0.86, 0.58, 0.17], dtype=np.float32)
            lo = np.array([0.44, 0.25, 0.06], dtype=np.float32)
            weave = 0.5 + 0.5 * np.sin(u * 110.0) * np.sin(v * 110.0)
            # Diagonal crease shading across cloth
            diag_pleat = 0.5 + 0.5 * np.sin((u * 3.2 + v * 2.5) * math.pi * 2.0)
            t_col = np.clip(0.32 + 0.42 * diag_pleat + 0.22 * n_fine, 0.0, 1.0)
            col = lo * (1.0 - t_col[..., None]) + hi * t_col[..., None]
            # Darken lower frayed tips slightly for rich vertical contrast
            col *= (0.68 + 0.32 * smoothstep(0.0, 0.45, v)[..., None])
            # Crisp edge highlight along fold edges
            edge_hi = 1.0 - smoothstep(0.05, 0.22, np.minimum(v, 1.0 - v))
            col += np.array([0.08, 0.05, 0.01], dtype=np.float32) * edge_hi[..., None] * (1.0 if r.role == "ochre_fold" else 0.0)
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.78 + 0.08 * weave - 0.06 * n_fine
            ao[y0:y1, x0:x1] = 0.72 + 0.28 * diag_pleat
            height[y0:y1, x0:x1] = 0.45 + 0.18 * diag_pleat + 0.10 * weave + 0.08 * n_fine

        elif r.role == "ochre_limb":
            # Slender carved bony ochre arms, palms & interlaced fingers
            hi = np.array([0.88, 0.61, 0.19], dtype=np.float32)
            lo = np.array([0.52, 0.31, 0.08], dtype=np.float32)
            knuckle_band = 0.5 + 0.5 * np.sin(v * math.pi * 3.0)
            t_c = np.clip(0.45 + 0.30 * knuckle_band + 0.20 * n_fine, 0.0, 1.0)
            col = lo * (1.0 - t_c[..., None]) + hi * t_c[..., None]
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1] = 0.58 + 0.10 * n_fine
            ao[y0:y1, x0:x1] = 0.85 + 0.15 * knuckle_band
            height[y0:y1, x0:x1] = 0.50 + 0.10 * n_fine

        elif r.role == "dark_band":
            # Matte dark charcoal-black leather/cord bands on neck and wrist
            base = np.array([0.08, 0.075, 0.095], dtype=np.float32)
            col = base * (0.80 + 0.35 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1] = 0.74 - 0.08 * n_fine
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * n_fine
            height[y0:y1, x0:x1] = 0.50 + 0.10 * n_fine

        elif r.role == "steel_tag":
            # Weathered brushed-steel/pewter rectangular dog-tag ("Clasp Umber" focal metal detail!)
            # Front face u:[0.02, 0.46], Back face u:[0.52, 0.96]
            u_local = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0),
                               np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            v_local = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            brush = fbm_2d(sh, sw, ((4, 40), (10, 80)), (0.6, 0.4), seed=777)
            steel = np.array([0.66, 0.64, 0.62], dtype=np.float32)
            # Stamped border bezel
            d_edge = np.minimum(np.minimum(u_local, 1.0 - u_local), np.minimum(v_local, 1.0 - v_local))
            bezel = (1.0 - smoothstep(0.06, 0.12, d_edge)) * smoothstep(0.01, 0.05, d_edge)
            # Top suspension hole at (u_local=0.5, v_local=0.86)
            d_hole = np.sqrt(((u_local - 0.50) / 0.14) ** 2 + ((v_local - 0.86) / 0.09) ** 2)
            hole = 1.0 - smoothstep(0.70, 1.0, d_hole)
            col = steel * (0.80 + 0.28 * brush[..., None]) * (1.0 + 0.14 * bezel[..., None])
            col = col * (1.0 - 0.82 * hole[..., None]) + np.array([0.08, 0.07, 0.07], dtype=np.float32) * (0.82 * hole[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.88 * (1.0 - hole)
            rough[y0:y1, x0:x1] = 0.28 + 0.18 * n_fine + 0.40 * hole
            ao[y0:y1, x0:x1] = 1.0 - 0.55 * hole - 0.12 * bezel
            height[y0:y1, x0:x1] = 0.52 + 0.16 * bezel - 0.30 * hole + 0.06 * brush

        elif r.role in ("cape_purple_front", "cape_charcoal_front", "cape_wing_framed"):
            # Dual-sided cape plate!
            # Front (+n) is u < 0.48; Back (-n) is u >= 0.48
            is_front = u < 0.48
            is_purple = is_front if r.role in ("cape_purple_front", "cape_wing_framed") else (~is_front)

            # Fine woven cloth texture + vertical billowing drapery folds
            u_side = np.where(is_front, np.clip((u - 0.02) / 0.44, 0.0, 1.0),
                              np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            v_side = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            folds = 0.5 + 0.5 * np.sin(u_side * math.pi * 7.0 + n_fine * 2.2)
            weave = 0.5 + 0.5 * np.sin(u * 150.0) * np.sin(v * 150.0)

            # Rich deep royal-violet/magenta lining (velvet sheen matching grin_wraith.jpg!)
            purp_hi = np.array([0.66, 0.14, 0.84], dtype=np.float32)
            purp_lo = np.array([0.20, 0.03, 0.34], dtype=np.float32)
            t_p = np.clip(0.24 + 0.50 * folds + 0.22 * n_fine, 0.0, 1.0)
            col_purple = (purp_lo * (1.0 - t_p[..., None]) + purp_hi * t_p[..., None]) * (0.72 + 0.30 * v_side[..., None])
            hem_fray = smoothstep(0.0, 0.18, v_side)
            col_purple *= (0.62 + 0.38 * hem_fray[..., None])

            # Weathered dark charcoal-slate outer fabric with lighter worn fold ridges
            char_hi = np.array([0.20, 0.18, 0.24], dtype=np.float32)
            char_lo = np.array([0.060, 0.055, 0.078], dtype=np.float32)
            t_c = np.clip(0.22 + 0.48 * folds + 0.26 * n_fine, 0.0, 1.0)
            col_char = char_lo * (1.0 - t_c[..., None]) + char_hi * t_c[..., None]
            col_char += np.array([0.04, 0.015, 0.06], dtype=np.float32) * (1.0 - hem_fray[..., None])

            # For cape_wing_framed: outer edge & upper-outer curl of the front face show dark charcoal
            # outer cape cloth folding around the vibrant inner violet lining (just like grin_wraith.jpg!)
            if r.role == "cape_wing_framed":
                # u_side == 1 is outer wing edge; v_side == 1 is upper shoulder ridge
                outer_curl = smoothstep(0.60, 0.86, u_side)
                top_curl = smoothstep(0.68, 0.92, v_side) * smoothstep(0.32, 0.72, u_side)
                char_mask = np.clip(outer_curl + top_curl, 0.0, 1.0)
                col_front = col_purple * (1.0 - char_mask[..., None]) + col_char * char_mask[..., None]
                col = np.where(is_front[..., None], col_front, col_char)
                eff_purple = np.where(is_front, 1.0 - char_mask, 0.0)
            else:
                col = np.where(is_purple[..., None], col_purple, col_char)
                eff_purple = is_purple.astype(np.float32)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = eff_purple * (0.56 + 0.10 * weave) + (1.0 - eff_purple) * (0.85 + 0.08 * weave)
            ao[y0:y1, x0:x1] = 0.68 + 0.32 * folds
            height[y0:y1, x0:x1] = 0.44 + 0.22 * folds + 0.10 * weave + 0.08 * n_fine
            emissive[y0:y1, x0:x1] = col_purple * (eff_purple[..., None] * 0.07 * (folds[..., None] ** 2))

        elif r.role in ("shadow_arm", "shadow_palm", "shadow_claw"):
            # Deep velvety pitch-violet-black shadow hands with SHARP ELECTRIC NEON-PURPLE RIM AURA!
            core = np.array([0.025, 0.012, 0.045], dtype=np.float32)
            aura_col = np.array([0.74, 0.24, 1.00], dtype=np.float32)
            hot_tip = np.array([0.96, 0.68, 1.00], dtype=np.float32)

            if r.role == "shadow_arm":
                # Crisp narrow neon-purple edge-rim bands framing a pitch-black shadow core!
                rim_u = np.maximum(
                    np.exp(-((u - 0.25) / 0.068) ** 2),
                    np.exp(-((u - 0.75) / 0.068) ** 2),
                )
                along = smoothstep(0.10, 0.82, v)
                glow = np.clip(rim_u * (0.24 + 0.68 * along), 0.0, 1.0)
            elif r.role == "shadow_palm":
                rim_p = np.maximum(
                    np.exp(-((u - 0.25) / 0.085) ** 2),
                    np.exp(-((u - 0.75) / 0.085) ** 2),
                )
                glow = np.clip(0.06 + 0.72 * rim_p, 0.0, 1.0)
            else:
                # Shadow claw: deep velvety black base/core with crisp glowing purple rim & hot tip!
                rim_c = np.maximum(
                    np.exp(-((u - 0.25) / 0.095) ** 2),
                    np.exp(-((u - 0.75) / 0.095) ** 2),
                )
                tip_glow = smoothstep(0.68, 0.98, v)
                glow = np.clip(rim_c * 0.68 + tip_glow * 0.85, 0.0, 1.0)

            col = core * (1.0 - glow[..., None]) + aura_col * (glow[..., None] * 0.85) + hot_tip * ((glow[..., None] ** 2.2) * 0.35)
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.56 - 0.22 * glow
            ao[y0:y1, x0:x1] = 0.80 + 0.20 * glow
            height[y0:y1, x0:x1] = 0.50 + 0.08 * n_fine
            emissive[y0:y1, x0:x1] = np.clip(
                aura_col * (glow[..., None] ** 1.45) * 1.05 + hot_tip * (glow[..., None] ** 2.8) * 0.60,
                0.0, 1.0,
            )

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.6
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
# Build Single OPAQUE PBR Material (M_GrinWraith)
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

    # glTF Occlusion group node so glTF exporter writes occlusionTexture from ORM Red channel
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
    bsdf.inputs["Emission Strength"].default_value = 1.45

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

    world = bpy.data.worlds.new("GrinWraith_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.45, 0.54, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 165.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 105.0, 1.9, (0.94, 0.94, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.95, 0.90, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.97, 0.92))


def make_camera(loc, target, lens=46.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="grin_wraith_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.44))

    def render_view(name, loc, tgt, lens=45.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.34, -1.78, 0.49), (0.0, 0.0, 0.44), lens=54.0)
    im_front = render_view("front", (0.0, -1.80, 0.44), (0.0, 0.0, 0.44), lens=54.0)
    im_back_3q = render_view("side_back", (1.28, 1.28, 0.55), (0.0, 0.0, 0.44), lens=54.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original grin_wraith in attic.glb"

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
    orig_obj.name = "grin_wraith_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.20, 0.25), roughness=0.78)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(24, 16, 36), outline=(196, 86, 255))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 248, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (grin_wraith.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 14, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 20, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(196, 86, 255), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_ATTIC_TRIS) * 100.0
    draw.text((16, 10),
              f"Clasp Umber (grin_wraith, Gallery #66, Marionettes) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 255), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(206, 186, 232), font=f_sub)

    row_meta = [
        ("COLOR", (102, 38, 148), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 242, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 28, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 238, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(122, 86, 158), width=1)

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

    print("[1/6] Building clean low-poly Clasp Umber (grin_wraith) mesh...")
    obj, atlas, shells_info = build_grin_wraith_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 grin_wraith.glb...")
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
        "display_name": "Clasp Umber",
        "gallery_source": 66,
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
