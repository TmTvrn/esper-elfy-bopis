#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Sowerby Drift (spore_piper, Gallery #49, Thimble)
Joyful dancing mottled-purple & cream mushroom-frog creature with three glossy eyestalks
and a wide toothy grin, draped in a ragged mustard-gold coarse burlap poncho, wearing a
weathered leather strap holding three dried poppy seed-pods and a carved wooden gourd
spore-bellows puffing a glowing lime-green spore plume, with bulbous-tipped waving frog
fingers and sturdy two-toed prancing feet.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for spore_piper:
  - Target budget: ~2,800-3,550 tris (vs 12,323 raw tris in attic.glb = ~73% reduction!)
  - 1 OPAQUE PBR material (M_SporePiper), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "spore_piper"
  - Extras: {"model": "spore_piper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/spore_piper"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/spore_piper.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "spore_piper"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_SporePiper"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 12323
ORIGINAL_DIMS_BLENDER = [1.0000, 0.6770, 0.9705]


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
        # Verify positive signed volume AND consistent manifold cap/wall winding
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

        # Explicit manifold edge-consistency check (every directed edge matched by opposite directed edge)
        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold cap or wall winding on edge {(u_e, v_e)}"
            )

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
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   bump_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz, theta=0.0, phi=0.0):
            rm = bump_fn(theta, phi) if bump_fn is not None else 1.0
            return c + (R @ Vector((px * radius * sx * rm, py * radius * sy * rm, pz * radius * sz * rm)))

        verts = [xform(0.0, 0.0, 1.0, 0.0, 0.0), xform(0.0, 0.0, -1.0, 0.0, math.pi)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp, theta, phi))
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
        """Watertight closed lathe along Z with outward-verified rounded pole caps."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3

        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - min(0.015, cap_scale * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, ys_t, z_top + min(0.015, cap_scale * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rm = fold_fn(theta, t) if fold_fn is not None else 1.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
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
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), wave_amp: float = 0.0,
                  wave_freq: int = 0):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            w = wave_amp * math.sin(wave_freq * th) if wave_freq > 0 else 0.0
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, (minor_r * sp + w) * sz))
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
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.55,
                 ref_up=None):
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
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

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
        """Closed thick curved cloth/poncho/strap plate with smooth front/back & flat rim strips."""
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
# Build Sowerby Drift (spore_piper) Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_spore_piper_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 16px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Body/Grin, 3 Eyeballs, 3 Eyestalks, Wooden Gourd & Spout
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Mustard Burlap Poncho, Leather Strap/Quiver, 3 Poppy Seed-Pods & Stems
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Mottled Legs, Arms, Palms & 4 Frog Toes
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 7 Bulbous Frog Fingers & Glowing Lime-Green Spore Plume Clouds
    # =========================================================================

    # --- TOP-LEFT ---
    r_body = reg(AtlasRect("body_head", "creature_body", 0.010, 0.720, 0.310, 0.990))
    eye_rects = build_grid_rects("eye", "stalk_eye", 3, cols=1, rows=3,
                                 u0=0.322, v0=0.712, u1=0.494, v1=0.994, pad=0.008)
    stalk_rects = build_grid_rects("stalk", "eyestalk", 3, cols=3, rows=1,
                                   u0=0.004, v0=0.614, u1=0.258, v1=0.708, pad=0.008)
    for r in eye_rects + stalk_rects:
        atlas.append(r)
    r_gourd = reg(AtlasRect("gourd_bellows", "wood_gourd", 0.274, 0.510, 0.490, 0.696))
    r_spout = reg(AtlasRect("gourd_spout", "wood_gourd", 0.010, 0.510, 0.254, 0.600))

    # --- TOP-RIGHT ---
    r_poncho_bk = reg(AtlasRect("poncho_back", "burlap_poncho", 0.510, 0.750, 0.800, 0.990))
    r_poncho_fr = reg(AtlasRect("poncho_front", "burlap_poncho", 0.816, 0.750, 0.990, 0.990))
    r_poncho_col = reg(AtlasRect("poncho_collar", "burlap_poncho", 0.510, 0.630, 0.736, 0.734))
    r_strap = reg(AtlasRect("leather_strap", "leather", 0.754, 0.630, 0.864, 0.734))
    r_quiver = reg(AtlasRect("pod_quiver", "leather", 0.880, 0.630, 0.990, 0.734))
    pod_rects = build_grid_rects("poppy_pod", "poppy_pod", 3, cols=3, rows=1,
                                 u0=0.504, v0=0.504, u1=0.774, v1=0.618, pad=0.008)
    stem_rects = build_grid_rects("poppy_stem", "poppy_stem", 3, cols=3, rows=1,
                                  u0=0.780, v0=0.504, u1=0.996, v1=0.618, pad=0.008)
    for r in pod_rects + stem_rects:
        atlas.append(r)

    # --- BOT-LEFT ---
    limb_rects = build_grid_rects("limb", "creature_limb", 4, cols=2, rows=2,
                                  u0=0.004, v0=0.254, u1=0.496, v1=0.496, pad=0.008)
    foot_rects = build_grid_rects("foot_palm", "creature_limb", 6, cols=3, rows=2,
                                  u0=0.004, v0=0.004, u1=0.496, v1=0.244, pad=0.008)
    for r in limb_rects + foot_rects:
        atlas.append(r)

    # --- BOT-RIGHT ---
    finger_rects = build_grid_rects("frog_finger", "frog_finger", 7, cols=4, rows=2,
                                    u0=0.504, v0=0.240, u1=0.996, v1=0.496, pad=0.008)
    spore_rects = build_grid_rects("spore_puff", "spore_cloud", 4, cols=4, rows=1,
                                   u0=0.504, v0=0.006, u1=0.996, v1=0.228, pad=0.008)
    for r in finger_rects + spore_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. PLUMP SPOTTED PURPLE & CREAM MUSHROOM-FROG BODY + 3 EYESTALKS
    # =========================================================================
    # Egg/pear-shaped joyful creature torso+head tilted slightly forward-right
    body_profile = [
        (0.245, 0.105, 0.095, -0.045,  0.020),
        (0.310, 0.168, 0.155, -0.042,  0.012),
        (0.400, 0.195, 0.180, -0.036,  0.000),
        (0.500, 0.196, 0.184, -0.025, -0.008),
        (0.600, 0.188, 0.180, -0.014, -0.018),
        (0.695, 0.166, 0.162, -0.010, -0.020),
        (0.768, 0.122, 0.120, -0.015, -0.012),
        (0.808, 0.058, 0.056, -0.022,  0.000),
    ]
    mb.add_lathe("body_head", "creature_body", body_profile, segs=16, rect=r_body,
                 rot_euler=(0.0, 0.0, -0.14))

    # Three iconic glossy eyestalks (Left short, Center tall hero, Right medium-short)
    stalk_specs = [
        # (pts, rads, eye_r, eye_rot)
        (
            [(-0.022, -0.128, 0.695), (-0.034, -0.152, 0.742), (-0.045, -0.162, 0.780)],
            [0.020, 0.013, 0.015], 0.030, (0.04, 0.06, -0.14),
        ),
        (
            [( 0.012, -0.132, 0.710), ( 0.018, -0.146, 0.790), ( 0.024, -0.154, 0.862)],
            [0.022, 0.014, 0.017], 0.040, (0.04, 0.04, -0.14),
        ),
        (
            [( 0.055, -0.125, 0.690), ( 0.082, -0.148, 0.735), ( 0.104, -0.156, 0.772)],
            [0.019, 0.012, 0.014], 0.028, (0.04, -0.06, -0.18),
        ),
    ]
    for s_idx, (pts, rads, er, erot) in enumerate(stalk_specs):
        mb.add_tube(f"eyestalk_{s_idx}", "eyestalk", pts, rads, segs=6, rect=stalk_rects[s_idx])
        eye_c = Vector(pts[-1]) + Vector((0.0, -0.005, er * 0.55))
        mb.add_sphere(f"eye_{s_idx}", "stalk_eye", eye_c, radius=er, segs=10, rings=6,
                      rect=eye_rects[s_idx], scale_xyz=(1.02, 0.94, 1.00), rot_euler=erot)

    # =========================================================================
    # 2. RAGGED MUSTARD-GOLD COARSE BURLAP PONCHO / SHAWL
    # =========================================================================
    # Cozy bunched burlap collar scarf wrapping below the joyful grinning chin
    mb.add_torus("poncho_collar", "burlap_poncho", (-0.018, -0.014, 0.585),
                 major_r=0.172, minor_r=0.040, segs_u=14, segs_v=6,
                 rect=r_poncho_col, rot_euler=(0.14, 0.16, 0.0), scale_xyz=(1.05, 1.00, 0.85),
                 wave_amp=0.010, wave_freq=5)

    # Sweeping ragged burlap back/left billowing cape shawl (sweeps wide to X = -0.45!)
    nu_pb, nv_pb = 10, 3
    hem_pb = [0.405, 0.345, 0.415, 0.310, 0.375, 0.320, 0.365, 0.330, 0.385, 0.355, 0.430]
    pb_grid = []
    for iz in range(nv_pb + 1):
        tz = iz / nv_pb  # 0 = neck/shoulders, 1 = ragged fluttering hem
        row = []
        for ix in range(nu_pb + 1):
            tx = ix / nu_pb  # 0 = far fluttering left-front, 0.5 = back, 1 = right shoulder
            # Wraps from front-left (-145 deg) around back (+90 deg) to right-front (-15 deg)
            phi_p = math.radians(210.0 - tx * 235.0)
            # Dramatic wind-blown left-flare when cos(phi_p) < 0
            left_billow = max(0.0, -math.cos(phi_p)) * 0.20 * (tz ** 0.85)
            r_top = 0.178
            r_bot = 0.255 + left_billow
            rad = r_top * (1.0 - tz) + r_bot * tz
            ripple = 0.016 * math.sin(4.0 * math.pi * tx) * tz
            x = -0.025 + math.cos(phi_p) * (rad + ripple)
            y =  0.000 + math.sin(phi_p) * (rad * 0.92 + ripple)
            z_top = 0.600 - 0.022 * math.sin(math.pi * tx)
            z = z_top * (1.0 - tz) + hem_pb[ix] * tz
            row.append(Vector((x, y, z)))
        pb_grid.append(row)
    pb_norms = compute_grid_normals(pb_grid, flip=False)
    # Orient +n outward away from body center (-0.025, 0.0, 0.48)
    mid_pb = pb_grid[1][5]
    if pb_norms[1][5].dot(mid_pb - Vector((-0.025, 0.0, 0.48))) < 0.0:
        pb_norms = [[-n for n in r] for r in pb_norms]
    mb.add_curved_plate("poncho_back", "burlap_poncho", pb_grid, pb_norms, 0.015, r_poncho_bk)

    # Draped front burlap apron/chest folds framing the leather strap & gourd
    nu_pf, nv_pf = 6, 3
    hem_pf = [0.350, 0.390, 0.325, 0.365, 0.340, 0.400, 0.440]
    pf_grid = []
    for iz in range(nv_pf + 1):
        tz = iz / nv_pf
        row = []
        for ix in range(nu_pf + 1):
            tx = ix / nu_pf
            # Wraps across front chest from -X to +X
            phi_f = math.radians(-168.0 + tx * 150.0)
            rad = 0.186 + 0.052 * tz + 0.014 * math.sin(3.0 * math.pi * tx) * tz
            x = -0.025 + math.cos(phi_f) * rad
            y = -0.015 + math.sin(phi_f) * rad * 0.95
            z_top = 0.580 - 0.015 * math.cos(math.pi * (tx - 0.5))
            z = z_top * (1.0 - tz) + hem_pf[ix] * tz
            row.append(Vector((x, y, z)))
        pf_grid.append(row)
    pf_norms = compute_grid_normals(pf_grid, flip=False)
    if pf_norms[1][3].y > 0.0:
        pf_norms = [[-n for n in r] for r in pf_norms]
    mb.add_curved_plate("poncho_front", "burlap_poncho", pf_grid, pf_norms, 0.014, r_poncho_fr)

    # =========================================================================
    # 3. LEATHER STRAP, QUIVER COLLAR, 3 DRIED POPPY SEED-PODS & GOURD BELLOWS
    # =========================================================================
    # Diagonal weathered brown leather crossbody strap from left shoulder to wooden gourd
    strap_pts = [
        (-0.182, -0.095, 0.695),
        (-0.145, -0.175, 0.620),
        (-0.098, -0.215, 0.545),
        (-0.048, -0.224, 0.475),
        (-0.005, -0.215, 0.425),
    ]
    st_grid = []
    for i, sp in enumerate(strap_pts):
        p = Vector(sp)
        t_v = (Vector(strap_pts[min(len(strap_pts)-1, i+1)]) - Vector(strap_pts[max(0, i-1)])).normalized()
        out_n = Vector((p.x + 0.02, p.y, p.z - 0.50)).normalized()
        side_v = t_v.cross(out_n).normalized()
        w_half = 0.028
        st_grid.append([p - side_v * w_half, p, p + side_v * w_half])
    st_norms = compute_grid_normals(st_grid, flip=False)
    if st_norms[2][1].y > 0.0:
        st_norms = [[-n for n in r] for r in st_norms]
    mb.add_curved_plate("leather_strap", "leather", st_grid, st_norms, 0.011, r_strap)

    # Leather shoulder quiver cuff holding the 3 poppy seed-pod stems
    quiv_prof = [
        (-0.042, 0.028, 0.024, 0.0, 0.0),
        ( 0.000, 0.032, 0.028, 0.0, 0.0),
        ( 0.038, 0.036, 0.030, 0.0, 0.0),
    ]
    mb.add_lathe("pod_quiver", "leather", quiv_prof, segs=8, rect=r_quiver,
                 center=(-0.184, -0.088, 0.698), rot_euler=(0.18, -0.34, 0.10))

    # 3 Dried Poppy Seed-Pods on slender curved woody stems rising high above left shoulder!
    poppy_specs = [
        # (stem_pts, pod_scale, pod_rot)
        ([(-0.180, -0.084, 0.698), (-0.172, -0.072, 0.805), (-0.165, -0.062, 0.900)], 1.08, (0.06, -0.10, 0.0)),
        ([(-0.188, -0.088, 0.696), (-0.212, -0.076, 0.780), (-0.232, -0.066, 0.858)], 0.94, (0.08, -0.26, 0.0)),
        ([(-0.194, -0.094, 0.692), (-0.230, -0.084, 0.745), (-0.258, -0.076, 0.798)], 0.80, (0.10, -0.44, 0.0)),
    ]
    for p_idx, (s_pts, p_sc, p_rot) in enumerate(poppy_specs):
        mb.add_tube(f"poppy_stem_{p_idx}", "poppy_stem", s_pts, [0.0065, 0.0055, 0.0050],
                    segs=5, rect=stem_rects[p_idx])
        tip = Vector(s_pts[-1])
        # Striated dried poppy capsule with flat scalloped crown disc on top!
        pod_prof = [
            (-0.006, 0.009 * p_sc, 0.009 * p_sc, 0.0, 0.0),
            ( 0.012, 0.031 * p_sc, 0.031 * p_sc, 0.0, 0.0),
            ( 0.034, 0.042 * p_sc, 0.042 * p_sc, 0.0, 0.0),
            ( 0.056, 0.035 * p_sc, 0.035 * p_sc, 0.0, 0.0),
            ( 0.068, 0.022 * p_sc, 0.022 * p_sc, 0.0, 0.0),
            ( 0.076, 0.034 * p_sc, 0.034 * p_sc, 0.0, 0.0),  # starburst crown cap rim!
        ]
        def crown_fold(theta, t):
            return 1.0 + (0.14 * math.sin(8.0 * theta) if t > 0.85 else 0.04 * math.sin(8.0 * theta))
        mb.add_lathe(f"poppy_pod_{p_idx}", "poppy_pod", pod_prof, segs=8, rect=pod_rects[p_idx],
                     center=tip, rot_euler=p_rot, fold_fn=crown_fold, cap_scale=0.22)

    # Carved Wooden Gourd Spore-Bellows + Curved Spout + Connected Glowing Lime-Green Spore Plume!
    gourd_c = Vector((0.025, -0.215, 0.398))
    gourd_prof = [
        (-0.088, 0.046, 0.042, 0.0, 0.0),
        (-0.056, 0.092, 0.082, 0.0, 0.0),
        ( 0.000, 0.112, 0.098, 0.0, 0.0),
        ( 0.058, 0.096, 0.086, 0.0, 0.0),
        ( 0.096, 0.056, 0.050, 0.0, 0.0),
        ( 0.116, 0.032, 0.030, 0.0, 0.0),
    ]
    mb.add_lathe("gourd_bellows", "wood_gourd", gourd_prof, segs=12, rect=r_gourd,
                 center=gourd_c, rot_euler=(0.12, -0.42, 0.10))

    spout_pts = [
        (0.088, -0.212, 0.370),
        (0.148, -0.206, 0.368),
        (0.200, -0.196, 0.392),
        (0.236, -0.184, 0.432),
    ]
    mb.add_tube("gourd_spout", "wood_gourd", spout_pts, [0.036, 0.026, 0.017, 0.011],
                segs=7, rect=r_spout)

    # Connected Glowing Lime-Green Spore Plume Stream + 3 Overlapping Fluffy Spore Cloud Lobes!
    # Connects solidly into spout nozzle -> 100% single contact assembly (contact_components == 1)!
    plume_pts = [
        (0.232, -0.184, 0.430),
        (0.285, -0.178, 0.460),
        (0.352, -0.168, 0.506),
        (0.428, -0.156, 0.556),
    ]
    mb.add_tube("spore_jet", "spore_cloud", plume_pts, [0.009, 0.016, 0.022, 0.024],
                segs=6, rect=spore_rects[0])

    def puff_bump(theta, phi):
        return 1.0 + 0.14 * math.sin(4.0 * theta) * math.sin(3.0 * phi) + 0.08 * math.cos(5.0 * theta - 2.0 * phi)

    puff_specs = [
        ((0.292, -0.176, 0.466), 0.032, (1.08, 0.95, 1.02)),
        ((0.362, -0.166, 0.514), 0.050, (1.06, 0.92, 1.04)),
        ((0.448, -0.154, 0.568), 0.074, (1.05, 0.90, 1.06)),
    ]
    for pi, (pc, pr, psc) in enumerate(puff_specs):
        mb.add_sphere(f"spore_cloud_{pi}", "spore_cloud", pc, radius=pr, segs=9, rings=5,
                      rect=spore_rects[1 + pi], scale_xyz=psc, bump_fn=puff_bump)

    # =========================================================================
    # 4. JOYFUL WAVING LEFT ARM (-X) & BELLOWS-PRESSING RIGHT ARM (+X)
    # =========================================================================
    # Viewer's Left Arm (character's right) raised high in joyful wave!
    arm_l_pts = [
        (-0.185, -0.025, 0.565),
        (-0.270, -0.045, 0.605),
        (-0.335, -0.068, 0.670),
        (-0.378, -0.086, 0.742),
    ]
    mb.add_tube("arm_l", "creature_limb", arm_l_pts, [0.036, 0.026, 0.023, 0.024],
                segs=6, rect=limb_rects[2])
    palm_l_c = Vector((-0.384, -0.088, 0.752))
    mb.add_sphere("palm_l", "creature_limb", palm_l_c, radius=0.028, segs=6, rings=3,
                  rect=foot_rects[4], scale_xyz=(1.15, 0.72, 1.05), rot_euler=(0.0, -0.35, 0.15))

    # 4 Splayed Bulbous-Tipped Frog Fingers on Waving Hand (reaches X = -0.49, Z = 0.87!)
    wave_fingers = [
        ((-0.016, -0.004, -0.008), (-0.056, -0.010, -0.026), (-0.088, -0.015, -0.046)),  # lower-left finger
        ((-0.016, -0.002,  0.006), (-0.062, -0.006,  0.026), (-0.098, -0.010,  0.042)),  # mid-left finger
        ((-0.004, -0.002,  0.016), (-0.014, -0.006,  0.068), (-0.024, -0.010,  0.110)),  # tall upper finger!
        (( 0.014, -0.004,  0.010), ( 0.044, -0.008,  0.044), ( 0.070, -0.012,  0.068)),  # thumb right
    ]
    for fi, (o0, o1, o2) in enumerate(wave_fingers):
        p0 = palm_l_c + Vector(o0)
        p1 = palm_l_c + Vector(o1)
        p2 = palm_l_c + Vector(o2)
        p_bulb = p1.lerp(p2, 0.80)
        mb.add_tube(f"wave_finger_{fi}", "frog_finger", [p0, p1, p_bulb, p2],
                    [0.010, 0.008, 0.0165, 0.0155], segs=6, rect=finger_rects[fi], cap_scale=0.72)

    # Viewer's Right Arm (character's left) bending around to squeeze the wooden gourd bellows!
    arm_r_pts = [
        (0.145, -0.045, 0.565),
        (0.228, -0.085, 0.545),
        (0.258, -0.145, 0.502),
        (0.205, -0.208, 0.456),
        (0.135, -0.246, 0.424),
    ]
    mb.add_tube("arm_r", "creature_limb", arm_r_pts, [0.036, 0.026, 0.024, 0.022, 0.022],
                segs=6, rect=limb_rects[3])
    palm_r_c = Vector((0.124, -0.252, 0.420))
    mb.add_sphere("palm_r", "creature_limb", palm_r_c, radius=0.024, segs=6, rings=3,
                  rect=foot_rects[5], scale_xyz=(1.05, 0.72, 1.05))

    # 3 Bulbous-Tipped Frog Fingers pressing solidly onto the wooden gourd bellows!
    gourd_fingers = [
        ((-0.010, -0.002,  0.012), (-0.048, -0.014,  0.032), (-0.080, -0.010,  0.046)),  # upper finger
        ((-0.014, -0.006,  0.000), (-0.056, -0.022, -0.006), (-0.092, -0.014, -0.014)),  # middle finger
        ((-0.008, -0.004, -0.012), (-0.036, -0.016, -0.042), (-0.062, -0.008, -0.062)),  # lower finger
    ]
    for fi, (o0, o1, o2) in enumerate(gourd_fingers):
        p0 = palm_r_c + Vector(o0)
        p1 = palm_r_c + Vector(o1)
        p2 = palm_r_c + Vector(o2)
        p_bulb = p1.lerp(p2, 0.78)
        mb.add_tube(f"gourd_finger_{fi}", "frog_finger", [p0, p1, p_bulb, p2],
                    [0.0095, 0.0078, 0.0155, 0.0145], segs=6, rect=finger_rects[4 + fi], cap_scale=0.72)

    # =========================================================================
    # 5. GROUNDED LEFT FROG LEG (Z=0.0) & JOYFUL PRANCING RIGHT FROG LEG
    # =========================================================================
    # Left Grounded Leg (Viewer's Left, sturdy bent leg planted cleanly at Z = 0.0!)
    leg_l_pts = [
        (-0.132,  0.006, 0.340),
        (-0.175, -0.016, 0.250),
        (-0.212, -0.024, 0.165),
        (-0.230,  0.002, 0.092),
        (-0.222, -0.010, 0.048),
    ]
    mb.add_tube("leg_l", "creature_limb", leg_l_pts, [0.068, 0.052, 0.040, 0.034, 0.034],
                segs=8, rect=limb_rects[0])

    # Sturdy 2-Toed Grounded Frog Foot resting flat & stable on Z = 0.00!
    mb.add_tube("toe_l_outer", "creature_limb",
                [(-0.232,  0.016, 0.034), (-0.238, -0.026, 0.028), (-0.236, -0.066, 0.026)],
                [0.030, 0.028, 0.026], segs=6, rect=foot_rects[0], scale_ab=(1.05, 0.82))
    mb.add_tube("toe_l_inner", "creature_limb",
                [(-0.208,  0.012, 0.034), (-0.194, -0.028, 0.028), (-0.180, -0.062, 0.026)],
                [0.028, 0.027, 0.025], segs=6, rect=foot_rects[1], scale_ab=(1.05, 0.82))

    # Right Prancing Leg (Viewer's Right, kicked up joyfully forward-right!)
    leg_r_pts = [
        (0.055, -0.012, 0.320),
        (0.112, -0.048, 0.255),
        (0.125, -0.085, 0.195),
        (0.122, -0.118, 0.158),
    ]
    mb.add_tube("leg_r", "creature_limb", leg_r_pts, [0.062, 0.048, 0.038, 0.032],
                segs=8, rect=limb_rects[1])

    # Prancing Kicked-Up 2-Toed Right Foot (angled up-right matching ref & attic.glb!)
    mb.add_tube("toe_r_outer", "creature_limb",
                [(0.118, -0.112, 0.150), (0.168, -0.145, 0.185), (0.214, -0.170, 0.222)],
                [0.029, 0.026, 0.024], segs=6, rect=foot_rects[2], scale_ab=(1.05, 0.82))
    mb.add_tube("toe_r_inner", "creature_limb",
                [(0.132, -0.125, 0.146), (0.182, -0.162, 0.175), (0.224, -0.188, 0.206)],
                [0.026, 0.024, 0.022], segs=6, rect=foot_rects[3], scale_ab=(1.05, 0.82))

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


def paint_pores(u, v, seed=101, count=48, r_min=0.010, r_max=0.028):
    """Generate sunken mushroom-sponge crater pores (mask 0..1)."""
    rng = np.random.default_rng(seed)
    pores = np.zeros_like(u)
    for _ in range(count):
        pu = rng.uniform(0.05, 0.95)
        pv = rng.uniform(0.08, 0.94)
        pr = rng.uniform(r_min, r_max)
        d = np.sqrt(((u - pu) / pr) ** 2 + ((v - pv) / (pr * 1.15)) ** 2)
        pores = np.maximum(pores, 1.0 - smoothstep(0.55, 1.05, d))
    return pores


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.24, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.68, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Strict 6px UV gutter dilation — mathematically verified zero overlap!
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
        n_fine = fbm_2d(sh, sw, ((8, 8), (22, 22), (48, 48)), (0.50, 0.32, 0.18), seed=400 + idx * 17)

        if r.role == "creature_body":
            # Spotted violet-purple & creamy-ivory sponge-mushroom body + HUGE JOYFUL GRINNING MOUTH!
            purple_hi = np.array([0.56, 0.25, 0.52], dtype=np.float32)
            purple_lo = np.array([0.30, 0.11, 0.32], dtype=np.float32)
            cream = np.array([0.88, 0.80, 0.66], dtype=np.float32)
            pore_dark = np.array([0.16, 0.06, 0.17], dtype=np.float32)

            # Mottled violet-purple back/crown blending into creamy-ivory front face/chin & lower belly
            mottle = smoothstep(0.32, 0.68, n_fine)
            p_col = purple_lo * (1.0 - mottle[..., None]) + purple_hi * mottle[..., None]

            # Front face cream mask around u=0.50, v in 0.42..0.76 (below eyestalks & around big grin)
            d_face = np.sqrt(((u - 0.50) / 0.18) ** 2 + ((v - 0.58) / 0.18) ** 2)
            face_cream = (1.0 - smoothstep(0.55, 1.15, d_face + 0.25 * (n_fine - 0.5)))
            # Lower belly cream mottling
            belly_cream = smoothstep(0.45, 0.72, n_fine) * (1.0 - smoothstep(0.10, 0.46, v)) * np.exp(-((u - 0.50) / 0.26) ** 2)
            cream_mask = np.clip(face_cream + 0.75 * belly_cream, 0.0, 1.0)
            col = p_col * (1.0 - cream_mask[..., None]) + cream * (0.90 + 0.14 * n_fine[..., None]) * cream_mask[..., None]

            # Sunken mushroom-sponge craters/pores across purple crown & back!
            pores = paint_pores(u, v, seed=701, count=64, r_min=0.010, r_max=0.025) * (1.0 - 0.85 * face_cream)
            col = col * (1.0 - 0.76 * pores[..., None]) + pore_dark * (0.76 * pores[..., None])

            # --- HUGE JOYFUL OPEN GRINNING MOUTH (u in 0.35..0.65, v in 0.52..0.70) ---
            u_m = (u - 0.50) / 0.145  # -1..+1 across smile
            # Upper lip curves gently down in center, up at corners; lower lip curves deeply down like big laugh!
            v_top = 0.665 + 0.048 * (u_m ** 2)
            v_bot = 0.545 + 0.145 * (u_m ** 2)
            in_x = np.abs(u_m) < 0.99
            d_top = v_top - v
            d_bot = v - v_bot
            in_mouth = (smoothstep(-0.004, 0.006, d_top) * smoothstep(-0.004, 0.006, d_bot)) * in_x

            # Dark plum-mahogany mouth interior + cheerful rosy tongue at bottom!
            mouth_dark = np.array([0.14, 0.05, 0.08], dtype=np.float32)
            tongue_col = np.array([0.64, 0.28, 0.32], dtype=np.float32)
            d_tng = np.sqrt(((u - 0.50) / 0.075) ** 2 + ((v - 0.565) / 0.032) ** 2)
            tongue = (1.0 - smoothstep(0.65, 1.0, d_tng)) * in_mouth
            m_col = mouth_dark * (1.0 - tongue[..., None]) + tongue_col * tongue[..., None]

            # Crisp upper & lower rows of joyful ivory-white teeth with vertical dividers!
            tooth_ivory = np.array([0.93, 0.89, 0.79], dtype=np.float32)
            t_phase = (u_m + 1.0) * 5.0  # 10 cheerful teeth
            t_sep = 1.0 - smoothstep(0.05, 0.12, np.abs(t_phase - np.round(t_phase)))
            upper_teeth = in_mouth * (1.0 - smoothstep(0.022, 0.032, d_top))
            lower_teeth = in_mouth * (1.0 - smoothstep(0.015, 0.024, d_bot)) * (1.0 - smoothstep(0.60, 0.85, np.abs(u_m)))
            teeth_mask = np.clip(upper_teeth + lower_teeth, 0.0, 1.0)
            t_col = tooth_ivory * (1.0 - 0.65 * t_sep[..., None]) + mouth_dark * (0.65 * t_sep[..., None])
            m_col = m_col * (1.0 - teeth_mask[..., None]) + t_col * teeth_mask[..., None]

            # Rosy-purple lip rim outlining the huge smile
            lip_rim = ((1.0 - smoothstep(0.004, 0.018, np.abs(d_top))) + (1.0 - smoothstep(0.004, 0.018, np.abs(d_bot)))) * (np.abs(u_m) < 1.04) * (1.0 - in_mouth)
            lip_rim = np.clip(lip_rim, 0.0, 1.0)
            lip_col = np.array([0.46, 0.18, 0.34], dtype=np.float32)

            col = col * (1.0 - in_mouth[..., None]) + m_col * in_mouth[..., None]
            col = col * (1.0 - 0.68 * lip_rim[..., None]) + lip_col * (0.68 * lip_rim[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = (0.58 + 0.12 * n_fine) * (1.0 - in_mouth) + (0.24 * teeth_mask + 0.38 * (1.0 - teeth_mask)) * in_mouth
            ao[y0:y1, x0:x1] = np.clip(0.90 - 0.48 * pores - 0.42 * in_mouth * (1.0 - teeth_mask), 0.25, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.52 + 0.08 * n_fine - 0.32 * pores - 0.22 * in_mouth * (1.0 - teeth_mask) + 0.10 * lip_rim, 0.0, 1.0)

        elif r.role == "stalk_eye":
            # Glossy creamy-yellow cartoon eyeball with big dark shiny pupil & pink-purple lid rim!
            cream_eye = np.array([0.94, 0.89, 0.72], dtype=np.float32)
            amber_iris = np.array([0.52, 0.34, 0.14], dtype=np.float32)
            lid_purple = np.array([0.58, 0.28, 0.50], dtype=np.float32)
            # Front pupil dead-center at (u=0.50, v=0.50)
            d_c = np.sqrt(((u - 0.50) / 0.18) ** 2 + ((v - 0.50) / 0.24) ** 2)
            back_lid = smoothstep(0.85, 1.25, d_c)
            col = cream_eye * (1.0 - back_lid[..., None]) + lid_purple * (0.85 + 0.25 * n_fine[..., None]) * back_lid[..., None]

            # Warm brown iris halo + big glossy jet-black pupil + crisp white catchlight!
            iris = 1.0 - smoothstep(0.42, 0.56, d_c)
            pup = 1.0 - smoothstep(0.28, 0.38, d_c)
            d_spec = np.sqrt(((u - 0.46) / 0.026) ** 2 + ((v - 0.55) / 0.036) ** 2)
            spec = 1.0 - smoothstep(0.55, 1.0, d_spec)
            col = col * (1.0 - iris[..., None]) + amber_iris * iris[..., None]
            col = col * (1.0 - pup[..., None]) + np.array([0.03, 0.02, 0.025], dtype=np.float32) * pup[..., None]
            col = col * (1.0 - spec[..., None]) + np.array([0.99, 0.99, 0.96], dtype=np.float32) * spec[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.12 * (1.0 - back_lid) + 0.55 * back_lid
            ao[y0:y1, x0:x1] = 0.95 - 0.15 * back_lid
            height[y0:y1, x0:x1] = 0.52 + 0.08 * back_lid

        elif r.role in ("eyestalk", "creature_limb"):
            # Mottled violet-purple & creamy-ivory frog limbs with sunken mushroom pores!
            purple = np.array([0.52, 0.21, 0.48], dtype=np.float32)
            cream = np.array([0.87, 0.78, 0.63], dtype=np.float32)
            pore_dark = np.array([0.16, 0.06, 0.18], dtype=np.float32)
            mottle = smoothstep(0.36, 0.66, n_fine)
            # Eyestalks stay creamy near base/front, purple-blushed near top; limbs mottled purple/cream!
            if r.role == "eyestalk":
                t_p = np.clip(0.25 + 0.55 * v + 0.25 * (n_fine - 0.5), 0.0, 1.0)
                col = cream * (1.0 - t_p[..., None]) + purple * t_p[..., None]
                pores = np.zeros_like(u)
            else:
                col = purple * (1.0 - mottle[..., None]) + cream * mottle[..., None]
                pores = paint_pores(u, v, seed=800 + idx * 13, count=22, r_min=0.018, r_max=0.038)
                col = col * (1.0 - 0.72 * pores[..., None]) + pore_dark * (0.72 * pores[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.56 + 0.12 * n_fine
            ao[y0:y1, x0:x1] = 0.90 - 0.42 * pores
            height[y0:y1, x0:x1] = 0.50 + 0.08 * n_fine - 0.28 * pores

        elif r.role == "frog_finger":
            # Mottled rosy-purple frog finger stem blossoming into a cute creamy-yellow bulbous pad at tip (v > 0.68)!
            purple = np.array([0.58, 0.26, 0.52], dtype=np.float32)
            cream_stem = np.array([0.86, 0.75, 0.64], dtype=np.float32)
            yellow_pad = np.array([0.92, 0.78, 0.44], dtype=np.float32)
            pad_mask = smoothstep(0.64, 0.84, v)
            stem_col = purple * (1.0 - 0.45 * n_fine[..., None]) + cream_stem * (0.45 * n_fine[..., None])
            col = stem_col * (1.0 - pad_mask[..., None]) + yellow_pad * (0.90 + 0.14 * n_fine[..., None]) * pad_mask[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.52 * (1.0 - pad_mask) + 0.36 * pad_mask
            ao[y0:y1, x0:x1] = 0.88 + 0.12 * pad_mask
            height[y0:y1, x0:x1] = 0.50 + 0.08 * n_fine + 0.06 * pad_mask

        elif r.role == "burlap_poncho":
            # Coarse woven mustard-gold burlap sackcloth with crisp visible grid weave & tattered dark hem!
            gold_hi = np.array([0.86, 0.63, 0.16], dtype=np.float32)
            gold_lo = np.array([0.46, 0.29, 0.05], dtype=np.float32)
            # Bold coarse burlap warp & weft strands!
            warp = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 38.0)
            weft = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * 38.0)
            grid_weave = np.maximum(warp, weft)
            thread_hole = (1.0 - warp) * (1.0 - weft)
            folds = 0.5 + 0.5 * np.sin(u * math.pi * 8.0 + n_fine * 2.2)
            t_b = np.clip(0.24 + 0.44 * folds + 0.28 * grid_weave - 0.24 * thread_hole + 0.16 * (n_fine - 0.5), 0.0, 1.0)
            col = gold_lo * (1.0 - t_b[..., None]) + gold_hi * t_b[..., None]
            # Slightly weathered darkened frayed hem along bottom
            v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            col *= (0.76 + 0.24 * smoothstep(0.0, 0.22, v_s)[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.88 + 0.08 * (1.0 - grid_weave)
            ao[y0:y1, x0:x1] = np.clip(0.64 + 0.36 * grid_weave * (0.75 + 0.25 * folds), 0.35, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.36 + 0.28 * grid_weave + 0.16 * folds, 0.0, 1.0)

        elif r.role == "leather":
            # Weathered warm saddle-brown leather strap & shoulder quiver with stitched borders!
            l_hi = np.array([0.48, 0.30, 0.17], dtype=np.float32)
            l_lo = np.array([0.22, 0.13, 0.07], dtype=np.float32)
            u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            stitch = (1.0 - smoothstep(0.08, 0.14, np.minimum(u_s, 1.0 - u_s))) * (0.5 + 0.5 * np.sin(v * 90.0))
            col = l_lo * (1.0 - n_fine[..., None]) + l_hi * (0.30 + 0.70 * n_fine[..., None])
            col += np.array([0.14, 0.10, 0.05], dtype=np.float32) * (0.5 * stitch[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.64 + 0.16 * n_fine
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * n_fine
            height[y0:y1, x0:x1] = 0.48 + 0.12 * n_fine + 0.12 * stitch

        elif r.role in ("poppy_pod", "poppy_stem"):
            # Dried botanical poppy seed-pod capsules: warm tan/ochre ribbed pods with dark starburst crown!
            tan_hi = np.array([0.66, 0.49, 0.30], dtype=np.float32)
            tan_lo = np.array([0.30, 0.19, 0.10], dtype=np.float32)
            ribs = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 10.0)
            t_p = np.clip(0.32 + 0.34 * ribs + 0.30 * n_fine, 0.0, 1.0)
            col = tan_lo * (1.0 - t_p[..., None]) + tan_hi * t_p[..., None]
            if r.role == "poppy_pod":
                # Dark underside of crown cap + crisp pale starburst ridges at top (v > 0.78)
                under_cap = np.exp(-((v - 0.76) / 0.045) ** 2)
                col *= (1.0 - 0.55 * under_cap[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.78 + 0.10 * n_fine
            ao[y0:y1, x0:x1] = 0.76 + 0.24 * ribs
            height[y0:y1, x0:x1] = 0.46 + 0.18 * ribs + 0.10 * n_fine

        elif r.role == "wood_gourd":
            # Carved warm chestnut wooden gourd bellows & spout with swirling woodgrain!
            wood_hi = np.array([0.62, 0.39, 0.18], dtype=np.float32)
            wood_lo = np.array([0.26, 0.14, 0.06], dtype=np.float32)
            grain = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * 14.0 + n_fine * 6.0)
            t_w = np.clip(0.25 + 0.48 * grain + 0.24 * n_fine, 0.0, 1.0)
            col = wood_lo * (1.0 - t_w[..., None]) + wood_hi * t_w[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.52 + 0.18 * (1.0 - grain)
            ao[y0:y1, x0:x1] = 0.80 + 0.20 * grain
            height[y0:y1, x0:x1] = 0.45 + 0.22 * grain + 0.08 * n_fine

        elif r.role == "spore_cloud":
            # Luminous billowing neon chartreuse / lime-green spore puffs with bright yellow pollen flecks!
            lime_hi = np.array([0.82, 0.98, 0.20], dtype=np.float32)
            lime_mid = np.array([0.46, 0.78, 0.08], dtype=np.float32)
            pollen_hot = np.array([0.98, 1.00, 0.48], dtype=np.float32)
            fluff = smoothstep(0.22, 0.78, n_fine)
            flecks = smoothstep(0.76, 0.90, value_noise_2d(sh, sw, 26, 26, seed=910 + idx))
            col = lime_mid * (1.0 - fluff[..., None]) + lime_hi * fluff[..., None]
            col = col * (1.0 - flecks[..., None]) + pollen_hot * flecks[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.74 - 0.15 * fluff
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * fluff
            height[y0:y1, x0:x1] = 0.46 + 0.22 * fluff + 0.10 * flecks
            # Vibrant bioluminescent spore glow!
            emissive[y0:y1, x0:x1] = np.clip(
                lime_hi * (0.45 + 0.40 * fluff[..., None]) + pollen_hot * (flecks[..., None] * 0.55),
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
# Build Single OPAQUE PBR Material (M_SporePiper)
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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25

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

    world = bpy.data.worlds.new("SporePiper_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.46, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 110.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.96, 1.0, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="spore_piper_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    im_3q = render_view("matched_3q", (-0.36, -1.85, 0.56), (0.0, 0.0, 0.48), lens=50.0)
    im_front = render_view("front", (0.0, -1.88, 0.48), (0.0, 0.0, 0.48), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.35, 0.58), (0.0, 0.0, 0.48), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original spore_piper in attic.glb"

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
    orig_obj.name = "spore_piper_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(24, 28, 18), outline=(182, 232, 68))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(248, 252, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (spore_piper.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 18, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 24, 38))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(182, 232, 68), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_ATTIC_TRIS) * 100.0
    draw.text((16, 10),
              f"Sowerby Drift (spore_piper, Gallery #49, Thimble) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(212, 224, 190), font=f_sub)

    row_meta = [
        ("COLOR", (112, 54, 106), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 246, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(40, 30, 44))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 244, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(130, 148, 96), width=1)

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

    print("[1/6] Building clean low-poly Sowerby Drift (spore_piper) mesh...")
    obj, atlas, shells_info = build_spore_piper_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 spore_piper.glb...")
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
        "display_name": "Sowerby Drift",
        "gallery_source": 49,
        "category": "Thimble",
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
