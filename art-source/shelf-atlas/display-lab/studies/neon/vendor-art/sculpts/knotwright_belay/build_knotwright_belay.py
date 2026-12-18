#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Knotwright Belay (knotwright_belay, Gallery #508, relay)
Dynamic five-armed braided dark-tarred-hemp rope elemental rigger with a monkey's-fist head
housing a single glowing honey-amber glass eye, dressed in a frayed oatmeal sailcloth tunic
cinched by a leather belt with a pewter buckle and sheathed rigger's marlinspike dagger,
wearing a tied crimson cloth band on its upper-right arm, wielding a sweeping overhead golden
hemp belay lasso tipped by a giant braided monkey's-fist knot ball and carrying a heavy
multi-strand golden rope coil across its lower arms in a wide clawed-rope stride.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for knotwright_belay:
  - Target budget: ~1,800–2,800 tris (vs 7,464 raw tris in loop.glb = ~66–70% reduction!)
  - 1 OPAQUE PBR material (M_KnotwrightBelay), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "knotwright_belay"
  - Extras: {"model": "knotwright_belay", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/knotwright_belay"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/knotwright_belay.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "knotwright_belay"
DISPLAY_NAME = "Knotwright Belay"
GALLERY_NUM = 508
CATEGORY = "relay"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KnotwrightBelay"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 7464
ORIGINAL_MAX_M = 0.662
ORIGINAL_DIMS_BLENDER = [1.0000, 0.3914, 0.9185]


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

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold winding on edge {(u_e, v_e)}"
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

        def xform(px, py, pz, th=0.0, ph=0.0):
            rm = bump_fn(th, ph) if bump_fn is not None else 1.0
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
                  fold_fn=None, z_wave_fn=None, cap_scale: float = 0.35):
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
                dz = z_wave_fn(theta, t) if z_wave_fn is not None else 0.0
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
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.55,
                 ref_up=None, end_tip_sharp: bool = False):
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
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.85))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.42), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if end_tip_sharp:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 1.6))
        else:
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.42), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.85))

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

    def add_beveled_box(self, name: str, role: str, center, half_extents,
                        rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0)):
        hx, hy, hz = half_extents
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        z_levels = [(-hz * 0.94, 0.84), (-hz * 0.62, 1.00), (hz * 0.62, 1.00), (hz * 0.94, 0.84)]
        segs = 8
        verts = [c + (R @ Vector((0.0, 0.0, -hz * 1.02))), c + (R @ Vector((0.0, 0.0, hz * 1.02)))]
        ring_ids = []
        for zl, sc in z_levels:
            row = []
            for s in range(segs):
                th = math.pi * 0.125 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** 0.48, ct) * hx * sc
                py = math.copysign(abs(st) ** 0.48, st) * hy * sc
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, zl))))
            ring_ids.append(row)

        n = len(ring_ids)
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


# ---------------------------------------------------------------------------
# Build Knotwright Belay Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_knotwright_belay_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 15px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Braided Head, Eye, Belt, Buckle, Knife, Monkey's Fist, Lasso
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Canvas Tunic, Red Armband & Tails, Neck, 3 Golden Rope Coils
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — 5 Dark Rope Arms + 2 Dark Rope Legs
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 9 Clawed Rope Hand Prongs & Foot Talons
    # =========================================================================
    # --- TOP-LEFT ---
    r_head = reg(AtlasRect("head", "dark_rope_head", 0.010, 0.720, 0.276, 0.990))
    tl_bits = build_grid_rects("tlb", "amber_eye", 4, cols=2, rows=2,
                               u0=0.290, v0=0.714, u1=0.496, v1=0.996, pad=0.008)
    tl_bits[0].name = "eye_amber"; tl_bits[0].role = "amber_eye"
    tl_bits[1].name = "belt";      tl_bits[1].role = "leather_belt"
    tl_bits[2].name = "buckle";    tl_bits[2].role = "pewter_metal"
    tl_bits[3].name = "knife";     tl_bits[3].role = "knife_sheath"
    r_fist = reg(AtlasRect("monkey_fist", "gold_fist", 0.010, 0.510, 0.236, 0.704))
    r_lasso = reg(AtlasRect("lasso_line", "gold_rope", 0.252, 0.510, 0.490, 0.704))
    for r in tl_bits:
        atlas.append(r)

    # --- TOP-RIGHT ---
    r_tunic = reg(AtlasRect("tunic", "canvas_tunic", 0.510, 0.712, 0.806, 0.990))
    tr_bits = build_grid_rects("trb", "red_cloth", 4, cols=2, rows=2,
                               u0=0.818, v0=0.706, u1=0.996, v1=0.996, pad=0.007)
    tr_bits[0].name = "red_band";   tr_bits[0].role = "red_cloth"
    tr_bits[1].name = "red_tail_0"; tr_bits[1].role = "red_cloth"
    tr_bits[2].name = "red_tail_1"; tr_bits[2].role = "red_cloth"
    tr_bits[3].name = "neck";       tr_bits[3].role = "dark_rope"
    coil_rects = build_grid_rects("coil", "gold_rope", 3, cols=3, rows=1,
                                  u0=0.504, v0=0.504, u1=0.996, v1=0.692, pad=0.008)
    for r in tr_bits + coil_rects:
        atlas.append(r)

    # --- BOT-LEFT ---
    limb_rects = build_grid_rects("limb", "dark_rope", 7, cols=4, rows=2,
                                  u0=0.004, v0=0.004, u1=0.496, v1=0.496, pad=0.008)
    for r in limb_rects:
        atlas.append(r)

    # --- BOT-RIGHT ---
    claw_rects = build_grid_rects("claw", "dark_rope_claw", 9, cols=3, rows=3,
                                  u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.008)
    for r in claw_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. BRAIDED DARK-HEMP MONKEY'S-FIST HEAD + GLOWING AMBER EYE + NECK
    # =========================================================================
    mb.add_sphere("head", "dark_rope_head", (-0.044, 0.004, 0.786), radius=0.091,
                  segs=12, rings=6, rect=r_head, scale_xyz=(1.04, 0.95, 0.98),
                  rot_euler=(0.04, -0.08, 0.06),
                  bump_fn=lambda th, ph: 1.0 + 0.052 * math.sin(4.0 * th + 3.0 * ph) * math.sin(ph))

    # Single luminous honey-amber glass cyclops eye nestled deep in braided head!
    mb.add_sphere("eye_amber", "amber_eye", (-0.025, -0.075, 0.782), radius=0.032,
                  segs=8, rings=4, rect=tl_bits[0], scale_xyz=(1.00, 0.82, 1.04))

    # Braided rope neck joining head solidly into scooped tunic collar
    mb.add_tube("neck", "dark_rope",
                [(-0.044, 0.008, 0.736), (-0.052, 0.008, 0.678), (-0.056, 0.006, 0.612)],
                [0.046, 0.042, 0.052], segs=6, rect=tr_bits[3])

    # =========================================================================
    # 2. WEATHERED FRAYED SAILCLOTH TUNIC + LEATHER BELT + BUCKLE + MARLINSPIKE
    # =========================================================================
    # Asymmetric draped burlap/sailcloth tunic: wide flared pleated skirt, tightly cinched waist,
    # and scooped sleeveless neckline showing the braided dark-hemp neck!
    tunic_profile = [
        (0.278, 0.178, 0.112, -0.088, -0.004),  # wide flared breezy tattered hem (swept left!)
        (0.352, 0.146, 0.098, -0.074, -0.004),  # upper pleated skirt fullness
        (0.432, 0.106, 0.078, -0.064, -0.004),  # cinch transition below belt
        (0.474, 0.088, 0.068, -0.060, -0.003),  # tightly cinched waist under leather belt!
        (0.525, 0.098, 0.075, -0.058, -0.002),  # slight bloused chest above belt
        (0.605, 0.106, 0.077, -0.054,  0.000),  # ribcage / armpit
        (0.678, 0.104, 0.070, -0.052,  0.004),  # sleeveless frayed shoulder straps
        (0.706, 0.074, 0.052, -0.050,  0.006),  # collar rim (scooped at front/back, raised at shoulders!)
    ]

    def tunic_fold(th, t):
        # Strong vertical drapery pleats on the flared skirt (below waist t < 0.48), softer blousing above
        skirt_w = max(0.0, 1.0 - t / 0.52)
        chest_w = max(0.0, (t - 0.48) / 0.52)
        return (
            1.0
            + 0.092 * math.sin(6.0 * th + 0.65) * skirt_w
            + 0.035 * math.sin(4.0 * th - 0.4) * chest_w
        )

    def tunic_zwave(th, t):
        # Scoop front/back neckline down & lift left/right sleeveless shoulder straps up at top;
        # diagonal wind-swept ragged hem at bottom!
        dz = 0.0
        if t > 0.72:
            w = (t - 0.72) / 0.28
            shoulder_lift = 0.036 * (math.cos(th) ** 2)
            front_scoop = -0.026 * max(0.0, -math.sin(th))
            dz += (shoulder_lift + front_scoop) * w
        elif t < 0.28:
            w = (0.28 - t) / 0.28
            dz += (-0.028 * math.cos(th) + 0.012 * math.sin(5.0 * th)) * w
        return dz

    mb.add_lathe("tunic", "canvas_tunic", tunic_profile, segs=16, rect=r_tunic,
                 fold_fn=tunic_fold, z_wave_fn=tunic_zwave, cap_scale=0.18)

    # Stitched dark saddle-brown leather waist belt (cinched snugly around waist!)
    mb.add_torus("belt", "leather_belt", (-0.060, -0.003, 0.474),
                 major_r=0.094, minor_r=0.021, segs_u=14, segs_v=4,
                 rect=tl_bits[1], rot_euler=(0.04, 0.05, 0.0), scale_xyz=(1.04, 0.80, 1.10))

    # Brushed pewter rectangular belt buckle front-center-left!
    mb.add_beveled_box("buckle", "pewter_metal", (-0.090, -0.090, 0.474),
                       half_extents=(0.028, 0.014, 0.027), rect=tl_bits[2],
                       rot_euler=(0.05, 0.05, 0.16))

    # Leather sheath & gleaming silver-pewter rigger's marlinspike / dagger at right hip!
    knife_prof = [
        (-0.096, 0.005, 0.005, 0.0, 0.0),  # sharp pointed leather sheath tip
        (-0.032, 0.016, 0.014, 0.0, 0.0),  # sheath mid
        ( 0.020, 0.020, 0.018, 0.0, 0.0),  # leather sheath collar lip
        ( 0.026, 0.011, 0.011, 0.0, 0.0),  # metal marlinspike neck
        ( 0.070, 0.013, 0.013, 0.0, 0.0),  # metal handle shaft
        ( 0.088, 0.020, 0.019, 0.0, 0.0),  # rounded pewter pommel knob!
    ]
    mb.add_lathe("knife", "knife_sheath", knife_prof, segs=8, rect=tl_bits[3],
                 center=(0.004, -0.082, 0.464), rot_euler=(0.08, -0.16, 0.0), cap_scale=0.32)

    # =========================================================================
    # 3. FIVE (5!) KNOTTED DARK-HEMP ROPE ARMS + CRIMSON ARMBAND + CLAWED HANDS
    # =========================================================================
    # Every limb includes sculpted bulbous knot-cuff swells at elbow/wrist & knee/ankle!
    # Arm 0 (Upper-Left, -X, +Z): reaches high up-left gripping top overhead golden lasso!
    arm0_pts = [
        (-0.125,  0.002, 0.675),
        (-0.195, -0.008, 0.715),
        (-0.232, -0.012, 0.745),  # knotted elbow cuff!
        (-0.278, -0.016, 0.795),
        (-0.322, -0.020, 0.858),  # knotted wrist cuff!
    ]
    mb.add_tube("arm_ul", "dark_rope", arm0_pts, [0.029, 0.028, 0.043, 0.027, 0.038], segs=6, rect=limb_rects[0])
    mb.add_tube("claw_ul", "dark_rope_claw",
                [(-0.322, -0.020, 0.858), (-0.282, -0.026, 0.890), (-0.252, -0.020, 0.856)],
                [0.017, 0.012, 0.007], segs=4, rect=claw_rects[0], end_tip_sharp=True)

    # Arm 1 (Mid-Left, -X): reaches straight far-left gripping outer lasso loop bend!
    arm1_pts = [
        (-0.135, -0.002, 0.618),
        (-0.215, -0.012, 0.622),
        (-0.268, -0.020, 0.628),  # knotted mid-arm cuff!
        (-0.348, -0.030, 0.636),
        (-0.425, -0.038, 0.648),  # knotted wrist cuff!
    ]
    mb.add_tube("arm_ml", "dark_rope", arm1_pts, [0.029, 0.028, 0.043, 0.027, 0.038], segs=6, rect=limb_rects[1])
    mb.add_tube("claw_ml", "dark_rope_claw",
                [(-0.425, -0.038, 0.648), (-0.402, -0.054, 0.684), (-0.368, -0.048, 0.668)],
                [0.017, 0.012, 0.007], segs=4, rect=claw_rects[1], end_tip_sharp=True)

    # Arm 2 (Lower-Left, -X -> sweeping across front skirt to cradle LEFT end of golden coil!)
    arm2_pts = [
        (-0.125, -0.004, 0.562),
        (-0.218, -0.016, 0.515),
        (-0.264, -0.026, 0.478),  # bold knotted elbow jutting out left!
        (-0.205, -0.072, 0.398),
        (-0.145, -0.094, 0.358),  # forearm knot cuff!
        (-0.088, -0.102, 0.328),  # knotted hand gripping left end of golden coil bundle!
    ]
    mb.add_tube("arm_ll", "dark_rope", arm2_pts, [0.028, 0.028, 0.044, 0.028, 0.042, 0.038], segs=6, rect=limb_rects[2])
    mb.add_tube("claw_ll", "dark_rope_claw",
                [(-0.088, -0.102, 0.328), (-0.050, -0.120, 0.312), (-0.028, -0.102, 0.344)],
                [0.018, 0.013, 0.008], segs=4, rect=claw_rects[2], end_tip_sharp=True)

    # Arm 3 (Upper-Right, +X): reaches straight far-right gripping right lasso apex + CRIMSON ARMBAND!
    arm3_pts = [
        ( 0.028,  0.004, 0.672),
        ( 0.145, -0.005, 0.675),  # crimson cloth band wraps right here!
        ( 0.235, -0.010, 0.674),  # knotted elbow cuff!
        ( 0.322, -0.016, 0.670),
        ( 0.405, -0.022, 0.665),  # knotted wrist cuff!
    ]
    mb.add_tube("arm_ur", "dark_rope", arm3_pts, [0.030, 0.032, 0.043, 0.028, 0.038], segs=6, rect=limb_rects[3])
    mb.add_tube("claw_ur", "dark_rope_claw",
                [(0.405, -0.022, 0.665), (0.436, -0.036, 0.634), (0.422, -0.025, 0.598)],
                [0.017, 0.012, 0.007], segs=4, rect=claw_rects[3], end_tip_sharp=True)

    # Iconic Tied CRIMSON-RED Cloth Armband + Two Fluttering Frayed Cloth Tails on Upper-Right Arm!
    mb.add_torus("red_band", "red_cloth", (0.136, -0.005, 0.675),
                 major_r=0.036, minor_r=0.018, segs_u=8, segs_v=4,
                 rect=tr_bits[0], rot_euler=(0.06, math.radians(78.0), 0.14))
    mb.add_tube("red_tail_0", "red_cloth",
                [(0.146, -0.024, 0.654), (0.160, -0.034, 0.606), (0.172, -0.030, 0.556)],
                [0.018, 0.017, 0.007], segs=4, rect=tr_bits[1], scale_ab=(1.55, 0.44), end_tip_sharp=True)
    mb.add_tube("red_tail_1", "red_cloth",
                [(0.128, -0.022, 0.650), (0.122, -0.030, 0.608), (0.118, -0.026, 0.570)],
                [0.015, 0.014, 0.006], segs=4, rect=tr_bits[2], scale_ab=(1.45, 0.44), end_tip_sharp=True)

    # Arm 4 (Lower-Right, +X): bends down-right to cradle RIGHT end of heavy golden rope coil!
    arm4_pts = [
        ( 0.035,  0.002, 0.610),
        ( 0.115, -0.012, 0.535),
        ( 0.162, -0.022, 0.502),  # knotted elbow cuff!
        ( 0.262, -0.048, 0.490),
        ( 0.348, -0.072, 0.468),  # knotted hand gripping right end of coil + lasso!
    ]
    mb.add_tube("arm_lr", "dark_rope", arm4_pts, [0.029, 0.028, 0.043, 0.028, 0.040], segs=6, rect=limb_rects[4])
    mb.add_tube("claw_lr", "dark_rope_claw",
                [(0.348, -0.072, 0.468), (0.376, -0.090, 0.432), (0.352, -0.082, 0.400)],
                [0.018, 0.013, 0.008], segs=4, rect=claw_rects[4], end_tip_sharp=True)

    # =========================================================================
    # 4. TWO WIDE-STRIDING KNOTTED DARK-HEMP ROPE LEGS + 2-CLAWED ROPE FEET
    # =========================================================================
    # Left Leg (-X): bent athletic stance poised down-left with knotted knee/ankle & hooked 2-toe claw!
    leg_l_pts = [
        (-0.165,  0.002, 0.365),
        (-0.238, -0.006, 0.322),
        (-0.285, -0.012, 0.295),  # prominent knotted knee!
        (-0.338, -0.015, 0.205),
        (-0.372, -0.012, 0.132),  # prominent knotted ankle cuff!
    ]
    mb.add_tube("leg_l", "dark_rope", leg_l_pts, [0.038, 0.033, 0.048, 0.031, 0.044], segs=6, rect=limb_rects[5])
    # Two chunky hooked rope claws on left foot
    mb.add_tube("claw_fl0", "dark_rope_claw",
                [(-0.372, -0.012, 0.132), (-0.428, -0.028, 0.118), (-0.468, -0.024, 0.082)],
                [0.024, 0.017, 0.009], segs=4, rect=claw_rects[5], end_tip_sharp=True)
    mb.add_tube("claw_fl1", "dark_rope_claw",
                [(-0.372, -0.012, 0.132), (-0.402,  0.008, 0.092), (-0.412,  0.005, 0.052)],
                [0.022, 0.016, 0.008], segs=4, rect=claw_rects[6], end_tip_sharp=True)

    # Right Leg (+X): wide striding leg anchored solidly down-right onto Z = 0.0!
    leg_r_pts = [
        ( 0.045,  0.006, 0.345),
        ( 0.115,  0.004, 0.275),
        ( 0.162,  0.000, 0.232),  # prominent knotted knee!
        ( 0.228, -0.006, 0.145),
        ( 0.276, -0.012, 0.082),  # prominent knotted ankle cuff!
    ]
    mb.add_tube("leg_r", "dark_rope", leg_r_pts, [0.038, 0.033, 0.048, 0.031, 0.044], segs=6, rect=limb_rects[6])
    # Two chunky hooked rope claws on right foot grounded on Z = 0.0!
    mb.add_tube("claw_fr0", "dark_rope_claw",
                [(0.276, -0.012, 0.082), (0.312, -0.030, 0.042), (0.318, -0.034, 0.006)],
                [0.024, 0.017, 0.009], segs=4, rect=claw_rects[7], end_tip_sharp=True)
    mb.add_tube("claw_fr1", "dark_rope_claw",
                [(0.276, -0.012, 0.082), (0.340,  0.006, 0.066), (0.374,  0.008, 0.034)],
                [0.022, 0.016, 0.008], segs=4, rect=claw_rects[8], end_tip_sharp=True)

    # =========================================================================
    # 5. SWEEPING GOLDEN HEMP LASSO ARC + GIANT MONKEY'S-FIST + HEAVY ROPE COIL
    # =========================================================================
    lasso_pts = [
        ( 0.382, -0.020, 0.855),  # anchored solidly inside giant golden monkey's-fist ball!
        ( 0.245, -0.018, 0.918),
        ( 0.065, -0.018, 0.946),  # grand overhead apex!
        (-0.135, -0.018, 0.925),
        (-0.318, -0.020, 0.862),  # gripped by Upper-Left Hand!
        (-0.448, -0.032, 0.775),
        (-0.488, -0.040, 0.692),  # far-left sweeping bend!
        (-0.422, -0.040, 0.642),  # gripped by Mid-Left Hand!
        (-0.315, -0.095, 0.572),
        (-0.155, -0.142, 0.518),  # sweeping across front of belt & knife!
        ( 0.025, -0.148, 0.512),
        ( 0.195, -0.108, 0.558),
        ( 0.335, -0.055, 0.625),
        ( 0.415, -0.022, 0.665),  # gripped by Upper-Right Hand!
        ( 0.482, -0.038, 0.605),  # far-right sweeping bend!
        ( 0.478, -0.058, 0.520),
        ( 0.375, -0.072, 0.468),  # enters Lower-Right Hand & coil bundle!
    ]
    mb.add_tube("lasso_line", "gold_rope", lasso_pts, 0.0138, segs=6, rect=r_lasso, cap_scale=0.50)

    # Giant Braided Golden Hemp Monkey's-Fist Knot Ball poised high upper-right!
    mb.add_sphere("monkey_fist", "gold_fist", (0.392, -0.020, 0.855), radius=0.080,
                  segs=12, rings=6, rect=r_fist, scale_xyz=(1.03, 0.96, 1.00),
                  rot_euler=(0.15, 0.20, 0.10),
                  bump_fn=lambda th, ph: 1.0 + 0.050 * math.sin(4.0 * th + 2.0 * ph) * math.sin(ph))

    # Heavy Multi-Strand Coiled Golden Hemp Rope Bundle slung between Lower-Left & Lower-Right Hands!
    coil_specs = [
        (-0.024, 0.278, 0.028),
        ( 0.000, 0.214, 0.032),
        ( 0.026, 0.252, 0.028),
    ]
    for ci, (oy, zm, cr) in enumerate(coil_specs):
        c_pts = [
            (-0.088, -0.100 + oy * 0.4, 0.328),  # anchored inside Lower-Left Hand!
            ( 0.005, -0.125 + oy,       zm + 0.015),
            ( 0.125, -0.132 + oy,       zm),
            ( 0.245, -0.118 + oy,       zm + 0.038),
            ( 0.335, -0.095 + oy * 0.7, 0.345 + 0.02 * ci),
            ( 0.352, -0.072 + oy * 0.4, 0.462),  # anchored inside Lower-Right Hand!
        ]
        mb.add_tube(f"coil_{ci}", "gold_rope", c_pts, cr, segs=6, rect=coil_rects[ci], cap_scale=0.50)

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
# Procedural 1024x1024 Bespoke PBR Textures (Braided Hemp, Burlap, Amber, Pewter)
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
    rough = np.full((H, W), 0.78, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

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

    # Signature Knotwright Belay palette (value-matched closely to knotwright_belay.jpg in both Color & Rec.709 Luma!)
    tar_hi = np.array([0.25, 0.19, 0.15], dtype=np.float32)       # Weathered dark tarred-hemp cord crest
    tar_lo = np.array([0.055, 0.042, 0.036], dtype=np.float32)    # Deep pitch-tarred rope groove
    gold_hi = np.array([0.86, 0.63, 0.22], dtype=np.float32)      # Bright golden Manila hemp highlight
    gold_mid = np.array([0.65, 0.44, 0.14], dtype=np.float32)     # Warm golden hemp midtone
    gold_lo = np.array([0.30, 0.18, 0.05], dtype=np.float32)      # Deep rope ply shadow
    canvas_hi = np.array([0.64, 0.52, 0.34], dtype=np.float32)    # Mid-tone oatmeal weathered sailcloth
    canvas_lo = np.array([0.33, 0.24, 0.14], dtype=np.float32)    # Folded burlap shadow
    red_hi = np.array([0.68, 0.12, 0.10], dtype=np.float32)       # Rich crimson cloth armband
    red_lo = np.array([0.28, 0.035, 0.035], dtype=np.float32)     # Deep crimson fold
    leather_hi = np.array([0.36, 0.19, 0.10], dtype=np.float32)   # Dark saddle leather belt/sheath
    leather_lo = np.array([0.14, 0.065, 0.038], dtype=np.float32)
    pewter_hi = np.array([0.64, 0.66, 0.70], dtype=np.float32)    # Brushed iron/pewter hardware
    pewter_lo = np.array([0.26, 0.28, 0.31], dtype=np.float32)

    def monkeys_fist_pattern(u, v, n_org, bands=3.0, cords_per_band=4.0):
        """True 3-pass overlapping parallel-cord monkey's-fist knot pattern (eliminates checkerboard look!)."""
        # Convert spherical UV (u=azimuth, v=elevation) to 3D unit vector on sphere
        th = u * (2.0 * math.pi)
        ph = (1.0 - v) * math.pi
        sx = np.sin(ph) * np.cos(th)
        sy = np.sin(ph) * np.sin(th)
        sz = np.cos(ph)

        # Three orthogonal monkey's-fist passes around X, Y, Z equatorial belts
        # Belt 1: wraps vertically along X-Z (parallel cords spaced by y)
        b1_mask = np.exp(-((sy / 0.52) ** 2))
        c1 = np.abs(np.sin((sy * cords_per_band * math.pi * 1.45) + 0.35 * n_org))
        f1 = 0.5 + 0.5 * np.sin((np.arctan2(sz, sx) * 28.0 + sy * 18.0))

        # Belt 2: wraps horizontally along X-Y (parallel cords spaced by z)
        b2_mask = np.exp(-((sz / 0.52) ** 2))
        c2 = np.abs(np.sin((sz * cords_per_band * math.pi * 1.45) - 0.35 * n_org))
        f2 = 0.5 + 0.5 * np.sin((np.arctan2(sy, sx) * 28.0 + sz * 18.0))

        # Belt 3: wraps vertically along Y-Z (parallel cords spaced by x)
        b3_mask = np.exp(-((sx / 0.52) ** 2))
        c3 = np.abs(np.sin((sx * cords_per_band * math.pi * 1.45) + 0.30 * n_org))
        f3 = 0.5 + 0.5 * np.sin((np.arctan2(sz, sy) * 28.0 + sx * 18.0))

        # Pick dominant overlapping pass cleanly so cords clearly cross over/under each other
        w1 = b1_mask * (0.28 + 0.72 * (c1 ** 0.72))
        w2 = b2_mask * (0.28 + 0.72 * (c2 ** 0.72))
        w3 = b3_mask * (0.28 + 0.72 * (c3 ** 0.72))

        ply = np.maximum(w1, np.maximum(w2, w3))
        fine = np.where(w1 >= np.maximum(w2, w3), f1, np.where(w2 >= w3, f2, f3))
        ply = np.clip(ply, 0.0, 1.0)
        return ply, fine

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((5, 5), (14, 14), (28, 28)), (0.54, 0.30, 0.16), seed=310 + idx * 17)

        if r.role in ("dark_rope", "dark_rope_head", "dark_rope_claw"):
            # Heavily braided dark tarred-hemp rope with crisp helical cord plies & fibrous grain!
            if r.role == "dark_rope_head":
                ply, fine_f = monkeys_fist_pattern(u, v, n_org, bands=3.0, cords_per_band=3.6)
                # Subtle dark socket pocket framing the glowing amber cyclops eye at front (-Y -> u~0.5, v~0.5)
                eye_d = np.sqrt(((u - 0.52) / 0.13) ** 2 + ((v - 0.49) / 0.16) ** 2)
                eye_socket = np.exp(-eye_d ** 2)
                ply = ply * (1.0 - 0.48 * eye_socket)
            else:
                # Helical 3-ply twisted tarred hemp cable along limbs & hooked claws!
                twist = 10.0 if r.role == "dark_rope" else 4.5
                strand = np.abs(np.sin((u * 3.0 + v * twist) * math.pi + n_org * 0.8)) ** 0.72
                ply = 0.18 + 0.82 * strand
                fine_f = 0.5 + 0.5 * np.sin((u * 15.0 + v * twist * 2.4) * math.pi * 2.0)

            ridge = np.clip(0.76 * ply + 0.24 * fine_f * ply, 0.0, 1.0)
            col = tar_lo * (1.0 - ridge[..., None]) + tar_hi * (0.76 + 0.40 * n_org[..., None]) * ridge[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.84 - 0.12 * ply + 0.06 * (n_org - 0.5), 0.60, 0.96)
            ao[y0:y1, x0:x1] = np.clip(0.30 + 0.70 * ply, 0.22, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.16 + 0.66 * ply + 0.14 * fine_f * ply, 0.0, 1.0)

        elif r.role == "amber_eye":
            # Single glowing luminous honey-amber glass cyclops orb with rich rim & glossy catchlight!
            d_c = np.sqrt(((u - 0.50) / 0.24) ** 2 + ((v - 0.50) / 0.28) ** 2)
            glow_core = 1.0 - smoothstep(0.10, 0.90, d_c)
            amber_hot = np.array([1.00, 0.76, 0.16], dtype=np.float32)
            amber_mid = np.array([0.86, 0.44, 0.05], dtype=np.float32)
            amber_rim = np.array([0.36, 0.11, 0.01], dtype=np.float32)
            col = (
                amber_rim * (1.0 - glow_core[..., None])
                + amber_mid * (2.0 * glow_core * (1.0 - glow_core))[..., None]
                + amber_hot * (glow_core ** 1.4)[..., None]
            )

            # Crisp bright glass catchlight upper-left
            d_sp = np.sqrt(((u - 0.44) / 0.045) ** 2 + ((v - 0.58) / 0.055) ** 2)
            spec = 1.0 - smoothstep(0.40, 0.95, d_sp)
            col = col * (1.0 - spec[..., None]) + np.array([1.0, 0.99, 0.93], dtype=np.float32) * spec[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.06
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.55
            emissive[y0:y1, x0:x1] = np.clip(amber_hot * (0.48 * (glow_core ** 1.2)[..., None] + 0.34 * spec[..., None]), 0.0, 1.0)

        elif r.role in ("gold_rope", "gold_fist"):
            # Bright golden Manila hemp lasso, heavy coil bundle & true 3-pass monkey's-fist ball!
            if r.role == "gold_fist":
                ply, fine_f = monkeys_fist_pattern(u, v, n_org, bands=3.0, cords_per_band=3.8)
            else:
                # Tight multi-strand Manila hemp rope (realistic twisted cords without zebra banding!)
                twist = 28.0 if r.name == "lasso_line" else 13.0
                # Parallel multi-cord bundle look on thick coils + tight helical twist along strand!
                strand = np.abs(np.sin((u * 3.0 + v * twist) * math.pi + n_org * 0.6)) ** 0.58
                bundle = 0.65 + 0.35 * np.abs(np.sin(u * 4.0 * math.pi)) if r.name.startswith("coil_") else 1.0
                ply = np.clip((0.32 + 0.68 * strand) * bundle, 0.0, 1.0)
                fine_f = 0.5 + 0.5 * np.sin((u * 14.0 + v * twist * 2.2) * math.pi * 2.0)

            t_g = np.clip(0.22 + 0.58 * ply + 0.18 * fine_f * ply + 0.10 * (n_org - 0.5), 0.0, 1.0)
            col = gold_lo * (1.0 - t_g[..., None]) + gold_mid * (1.0 - ply[..., None]) * t_g[..., None] + gold_hi * (ply * t_g)[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.82 - 0.12 * ply + 0.06 * (n_org - 0.5), 0.58, 0.94)
            ao[y0:y1, x0:x1] = np.clip(0.42 + 0.58 * ply, 0.30, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.22 + 0.58 * ply + 0.14 * fine_f * ply, 0.0, 1.0)

        elif r.role == "canvas_tunic":
            # Weathered oatmeal burlap/sailcloth tunic with draped vertical pleats, waist cinch shadow & frayed hems!
            warp = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 44.0)
            weft = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * 44.0)
            weave = 0.5 * warp + 0.5 * weft
            # Deep skirt drapery folds aligned with sculpted 6-pleat lathe skirt!
            skirt_w = np.clip(1.0 - v / 0.55, 0.0, 1.0)
            folds = 0.5 + 0.5 * np.sin(u * math.pi * 12.0 + 0.65 + n_org * 1.6)
            fold_amp = 0.25 + 0.32 * skirt_w
            t_c = np.clip(0.22 + fold_amp * folds + 0.18 * weave + 0.24 * (n_org - 0.5), 0.0, 1.0)
            col = canvas_lo * (1.0 - t_c[..., None]) + canvas_hi * t_c[..., None]

            # Strong waist belt cinch shadow around v ~ 0.45 + weathered frayed hem/collar darkening!
            waist_ao = np.exp(-((v - 0.45) / 0.065) ** 2)
            hem_fray = (1.0 - smoothstep(0.03, 0.14, v)) * (0.55 + 0.45 * np.sin(u * 90.0))
            collar_fray = smoothstep(0.84, 0.96, v) * (0.55 + 0.45 * np.sin(u * 75.0))
            darken = np.clip(0.30 * waist_ao + 0.22 * hem_fray + 0.20 * collar_fray, 0.0, 0.55)
            col *= (1.0 - darken[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.86 + 0.09 * (1.0 - weave), 0.76, 0.96)
            ao[y0:y1, x0:x1] = np.clip(0.62 + 0.36 * folds - 0.28 * waist_ao, 0.28, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.36 + 0.28 * folds * (0.5 + 0.5 * skirt_w) + 0.16 * weave, 0.0, 1.0)

        elif r.role == "red_cloth":
            # Rich crimson-scarlet tied cloth armband & frayed hanging ribbons!
            weave = 0.5 + 0.5 * np.sin(u * 100.0) * np.sin(v * 100.0)
            folds = 0.5 + 0.5 * np.sin(v * math.pi * 6.0 + n_org * 2.4)
            t_r = np.clip(0.24 + 0.48 * folds + 0.22 * n_org, 0.0, 1.0)
            col = red_lo * (1.0 - t_r[..., None]) + red_hi * t_r[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.85 + 0.07 * (1.0 - weave)
            ao[y0:y1, x0:x1] = 0.68 + 0.32 * folds
            height[y0:y1, x0:x1] = 0.42 + 0.26 * folds + 0.08 * weave

        elif r.role == "leather_belt":
            stitch = (1.0 - smoothstep(0.10, 0.18, np.minimum(v, 1.0 - v))) * (0.5 + 0.5 * np.sin(u * 120.0))
            col = leather_lo * (1.0 - n_org[..., None]) + leather_hi * (0.38 + 0.62 * n_org[..., None])
            col += np.array([0.14, 0.08, 0.04], dtype=np.float32) * (0.45 * stitch[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.52 + 0.16 * n_org
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * n_org
            height[y0:y1, x0:x1] = 0.48 + 0.12 * n_org + 0.12 * stitch

        elif r.role == "pewter_metal":
            # Brushed metallic iron/pewter rectangular belt buckle with clear inner cutout shadow!
            brush = 0.5 + 0.5 * np.sin(u * 70.0 + n_org * 3.0)
            col = pewter_lo * (1.0 - brush[..., None]) + pewter_hi * (0.52 + 0.48 * brush[..., None])
            inner = (1.0 - smoothstep(0.22, 0.30, np.abs(v - 0.5))) * (1.0 - smoothstep(0.12, 0.20, np.abs(u - 0.5)))
            col *= (1.0 - 0.68 * inner[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.26 + 0.14 * (1.0 - brush)
            metal[y0:y1, x0:x1] = 0.88 * (1.0 - inner)
            ao[y0:y1, x0:x1] = 0.90 - 0.52 * inner
            height[y0:y1, x0:x1] = 0.54 - 0.24 * inner + 0.08 * brush

        elif r.role == "knife_sheath":
            # Lower half (v < 0.52): dark chestnut leather sheath; Upper half (v >= 0.52): brushed pewter marlinspike hilt!
            is_metal = smoothstep(0.50, 0.56, v)
            l_col = leather_lo * (1.0 - n_org[..., None]) + leather_hi * (0.42 + 0.58 * n_org[..., None])
            m_col = pewter_lo * (1.0 - n_org[..., None]) + pewter_hi * (0.48 + 0.52 * n_org[..., None])
            col = l_col * (1.0 - is_metal[..., None]) + m_col * is_metal[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.56 * (1.0 - is_metal) + 0.24 * is_metal
            metal[y0:y1, x0:x1] = 0.88 * is_metal
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * n_org
            height[y0:y1, x0:x1] = 0.48 + 0.12 * n_org + 0.08 * is_metal

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.8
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
# Build Single OPAQUE PBR Material (M_KnotwrightBelay)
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
    nrm_map.inputs["Strength"].default_value = 0.92
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.2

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

    world = bpy.data.worlds.new("Knotwright_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 180.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (1.0, 0.96, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.98, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="knotwright_proof_"))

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

    im_3q = render_view("matched_3q", (-0.28, -1.82, 0.56), (0.0, 0.0, 0.47), lens=50.0)
    im_front = render_view("front", (0.0, -1.88, 0.48), (0.0, 0.0, 0.47), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.35, 0.60), (0.0, 0.0, 0.47), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, f"Could not find original {MODEL_ID} in loop.glb"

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
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.58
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(32, 22, 14), outline=(228, 174, 72))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 232), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (knotwright_belay.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 15))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 28, 18))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 174, 72), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_LOOP_TRIS) * 100.0
    draw.text((16, 10),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(254, 248, 236), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(232, 212, 168), font=f_sub)

    row_meta = [
        ("COLOR", (132, 52, 32), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 54), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 238, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 32, 20))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 246, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(176, 138, 72), width=1)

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

    print(f"[1/6] Building clean low-poly {DISPLAY_NAME} ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_knotwright_belay_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print(f"[3/6] Exporting clean glTF 2.0 {MODEL_ID}.glb...")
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

    print("[4/6] Running all 3 mandatory validators (check-sculpt, check-vendor-mesh, neon_preflight)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")
    if cs_proc.stdout.strip():
        print("      " + cs_proc.stdout.strip().replace("\n", "\n      "))

    cv_proc = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cv_proc.returncode}")
    if cv_proc.stdout.strip():
        print("      " + cv_proc.stdout.strip())
    if cv_proc.stderr.strip():
        print("      STDERR:", cv_proc.stderr.strip())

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

    print("[5/6] Writing metrics.json...")
    red_pct = round((1.0 - preflight_json["triangles"] / float(ORIGINAL_LOOP_TRIS)) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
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
        "shelf_max_m": ORIGINAL_MAX_M,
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_proc.returncode,
            "stdout": [ln for ln in cv_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_loop_triangles": ORIGINAL_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": red_pct,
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

    if not preflight_json["all_passed"] or cs_proc.returncode != 0 or cv_proc.returncode != 0:
        print("WARNING: Some validation checks failed — inspect output above!")
        sys.exit(1)


if __name__ == "__main__":
    main()
