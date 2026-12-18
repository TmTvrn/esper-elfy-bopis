#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Yolk (yolk, Gallery #693, nursery)
Joyful, glossy honey-amber jelly baby creature sitting inside a jagged cracked speckled
eggshell cup, with two huge round glossy black baby eyes, a sleepy half-closed third
forehead eye, a huge laughing mouth with a glistening drool drop, wispy white egg-membrane
hair tufts, glowing lime-green bioluminescent inner brain & heart orbs, a braided brown
cord necklace holding four speckled pastel/charcoal mini-eggshell bell charms (slate-blue,
moss-green, dusty-pink, charcoal-black), chubby raised amber arms levitating four green-edged
eggshell shards on a slender glowing lime-green telekinetic energy arc, and plump four-toed
amber feet poking out of the eggshell wrapped in tied white fibrous ribbon sandals.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for yolk:
  - Target budget: ~1,600–2,800 tris (vs 8,436 raw tris in loop.glb = ~70%+ reduction!)
  - 1 OPAQUE PBR material (M_Yolk), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "yolk"
  - Extras: {"model": "yolk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/yolk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/yolk.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "yolk"
DISPLAY_NAME = "Yolk"
GALLERY_NUM = 693
CATEGORY = "nursery"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Yolk"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 8436  # 5,686 (yolk) + 2,750 (yolk_shell)
ORIGINAL_MAX_M = 0.591
ORIGINAL_DIMS_BLENDER = [0.9906, 0.6244, 1.0000]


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

    def add_jagged_cup(self, name: str, role: str,
                       outer_profile: list[tuple[float, float, float]],
                       wall_t: float, jag_amp: float, segs: int, rect: AtlasRect,
                       center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                       invert_bell: bool = False):
        """
        Watertight thick-walled cracked eggshell cup or inverted mini-eggshell bell charm!
        outer_profile: list of (z, rx, ry) from closed dome bottom to open jagged rim (len >= 3).
        Alternating rim vertices oscillate by +/- jag_amp for genuine crisp cracked eggshell teeth!
        UV v: 0..0.62 outer speckled shell, 0.62..0.76 bright fracture rim, 0.76..1.0 inner wall.
        """
        assert segs % 2 == 0 and len(outer_profile) >= 3
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        z_sign = -1.0 if invert_bell else 1.0

        zb, rxb, ryb = outer_profile[0]
        zt, rxt, ryt = outer_profile[-1]

        def pt(x, y, z):
            return c + (R @ Vector((x, y, z * z_sign)))

        verts = [
            pt(0.0, 0.0, zb - min(0.025, 0.30 * min(rxb, ryb))),  # 0: outer dome apex
            pt(0.0, 0.0, zb + wall_t * 1.15),                      # 1: inner floor apex
        ]

        ring_ids = []
        # Outer body rings up to rim
        for i, (z, rx, ry) in enumerate(outer_profile):
            is_rim = (i == len(outer_profile) - 1)
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                dz = (jag_amp if (s % 2 == 0) else -jag_amp) if is_rim else (0.30 * jag_amp * (1 if s % 2 == 0 else -1) if i == len(outer_profile) - 2 else 0.0)
                row.append(len(verts))
                verts.append(pt(math.cos(th) * rx, math.sin(th) * ry, z + dz))
            ring_ids.append(row)

        # Beveled top fracture edge + inner jagged rim + inner recessed floor ring (strictly inside outer!)
        in_rings = [
            (zt, max(0.010, rxt - wall_t * 0.85), max(0.010, ryt - wall_t * 0.85), 1.0),
            (zb + (zt - zb) * 0.32 + wall_t * 0.5, max(0.010, rxt * 0.56), max(0.010, ryt * 0.56), 0.0),
        ]
        for z_in, rxi, ryi, j_w in in_rings:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                dz = j_w * (jag_amp if (s % 2 == 0) else -jag_amp)
                row.append(len(verts))
                verts.append(pt(math.cos(th) * rxi, math.sin(th) * ryi, z_in + dz))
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
            verts.append(pts[-1] + t_e * (r_e * 1.8))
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

    def add_curved_shard(self, name: str, role: str, center, rot_euler,
                         length: float, width: float, thick: float, arch: float,
                         rect: AtlasRect):
        """
        Watertight curved jagged eggshell shard with rounded-lens thickness & glowing-green border UV!
        UV: v in [0, 1] along length; u in [0, 0.5] outer face, [0.5, 1.0] inner face, edges at u=0/0.5/1!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        stations = [
            (-0.44, 0.52, 0.78, 0.00),
            (-0.14, 1.00, 1.00, 0.85),
            ( 0.18, 0.92, 0.96, 0.80),
            ( 0.44, 0.48, 0.75, 0.05),
        ]
        cross = [
            (-1.00,  0.00),
            (-0.62,  0.80),
            ( 0.62,  0.80),
            ( 1.00,  0.00),
            ( 0.62, -0.80),
            (-0.62, -0.80),
        ]
        segs = len(cross)

        def to_w(lx, ly, lz):
            return c + (R @ Vector((lx, ly, lz)))

        verts = [to_w(0.0, -arch * 0.15, -0.54 * length), to_w(0.0, -arch * 0.15, 0.54 * length)]
        ring_ids = []
        for sf, wf, tf, af in stations:
            hw = 0.5 * width * wf
            ht = 0.5 * thick * tf
            y_c = arch * af
            z_c = sf * length
            row = []
            for cx, cy in cross:
                dish = -0.22 * arch * (cx * cx)
                row.append(len(verts))
                verts.append(to_w(cx * hw, y_c + dish + cy * ht, z_c))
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
# Build Yolk Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_yolk_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 15px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Amber Jelly Body+Face, 3 Eyes, Drool, Hair Tufts, Rope
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Cracked Speckled Eggshell Cup + 4 Mini-Eggshell Bell Charms
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — 4 Orbiting Shards, Green TK Swirl, 2 Arms & 2 Legs
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Ankle Wraps, Ribbon Bows, Thumbs, 8 Plump Amber Toes
    # =========================================================================
    # --- TOP-LEFT ---
    r_body = reg(AtlasRect("head_body", "amber_body", 0.010, 0.696, 0.318, 0.990))
    face_bits = build_grid_rects("face", "eye_big", 4, cols=1, rows=4,
                                 u0=0.332, v0=0.690, u1=0.494, v1=0.994, pad=0.007)
    face_bits[0].name = "eye_l";     face_bits[0].role = "eye_big"
    face_bits[1].name = "eye_r";     face_bits[1].role = "eye_big"
    face_bits[2].name = "eye_third"; face_bits[2].role = "eye_third"
    face_bits[3].name = "drool";     face_bits[3].role = "drool_gel"
    top_strip = build_grid_rects("tstr", "membrane_white", 3, cols=3, rows=1,
                                 u0=0.004, v0=0.504, u1=0.496, v1=0.678, pad=0.008)
    top_strip[0].name = "hair_0";    top_strip[0].role = "membrane_white"
    top_strip[1].name = "hair_1";    top_strip[1].role = "membrane_white"
    top_strip[2].name = "rope_neck"; top_strip[2].role = "rope_cord"
    for r in face_bits + top_strip:
        atlas.append(r)

    # --- TOP-RIGHT ---
    r_egg_cup = reg(AtlasRect("eggshell_cup", "eggshell_main", 0.510, 0.720, 0.990, 0.990))
    charm_rects = build_grid_rects("charm", "charm_shell", 4, cols=4, rows=1,
                                   u0=0.504, v0=0.504, u1=0.996, v1=0.706, pad=0.008)
    charm_colors = ["charm_blue", "charm_green", "charm_pink", "charm_black"]
    for ci, r in enumerate(charm_rects):
        r.role = charm_colors[ci]
        atlas.append(r)

    # --- BOT-LEFT ---
    shard_rects = build_grid_rects("shard", "eggshell_shard", 4, cols=2, rows=2,
                                   u0=0.004, v0=0.236, u1=0.338, v1=0.496, pad=0.008)
    r_tk = reg(AtlasRect("tk_swirl", "tk_energy", 0.352, 0.244, 0.490, 0.490))
    limb_rects = build_grid_rects("limb", "amber_limb", 4, cols=4, rows=1,
                                  u0=0.004, v0=0.004, u1=0.496, v1=0.222, pad=0.008)
    for r in shard_rects + limb_rects:
        atlas.append(r)

    # --- BOT-RIGHT ---
    acc_rects = build_grid_rects("acc", "membrane_white", 6, cols=3, rows=2,
                                 u0=0.504, v0=0.240, u1=0.996, v1=0.496, pad=0.008)
    acc_rects[0].name = "wrap_r";  acc_rects[0].role = "membrane_white"
    acc_rects[1].name = "wrap_l";  acc_rects[1].role = "membrane_white"
    acc_rects[2].name = "bow_r";   acc_rects[2].role = "membrane_white"
    acc_rects[3].name = "bow_l";   acc_rects[3].role = "membrane_white"
    acc_rects[4].name = "thumb_r"; acc_rects[4].role = "amber_limb"
    acc_rects[5].name = "thumb_l"; acc_rects[5].role = "amber_limb"
    toe_rects = build_grid_rects("toe", "amber_limb", 8, cols=4, rows=2,
                                 u0=0.504, v0=0.004, u1=0.996, v1=0.226, pad=0.007)
    for r in acc_rects + toe_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. PLUMP CHERUBIC HONEY-AMBER JELLY BABY BODY + 3 EYES + DROOL DROP
    # =========================================================================
    # Wider, rounder, squished cherubic dumpling silhouette matching yolk.jpg!
    body_profile = [
        (0.115, 0.165, 0.155, 0.0,  0.015),
        (0.215, 0.258, 0.238, 0.0,  0.008),
        (0.325, 0.285, 0.262, 0.0,  0.000),
        (0.435, 0.272, 0.250, 0.0, -0.005),
        (0.515, 0.248, 0.228, 0.0, -0.006),  # cozy neck pinch right at necklace
        (0.605, 0.282, 0.256, 0.0, -0.014),  # wide chubby cheeks!
        (0.700, 0.272, 0.248, 0.0, -0.010),
        (0.785, 0.225, 0.208, 0.0,  0.000),
        (0.845, 0.138, 0.128, 0.0,  0.008),
    ]
    mb.add_lathe("head_body", "amber_body", body_profile, segs=16, rect=r_body,
                 center=(-0.035, 0.020, 0.0))

    # Two HUGE Glossy Round Black Baby Eyes wide-set on chubby cheeks!
    mb.add_sphere("eye_r", "eye_big", (-0.172, -0.172, 0.675), radius=0.066,
                  segs=10, rings=5, rect=face_bits[0], scale_xyz=(1.02, 0.88, 1.04),
                  rot_euler=(0.04, 0.0, -0.34))
    mb.add_sphere("eye_l", "eye_big", ( 0.102, -0.172, 0.682), radius=0.066,
                  segs=10, rings=5, rect=face_bits[1], scale_xyz=(1.02, 0.88, 1.04),
                  rot_euler=(0.04, 0.0,  0.34))

    # Iconic THIRD Sleepy Half-Closed Forehead Eye centered high between the two big eyes!
    mb.add_sphere("eye_third", "eye_third", (-0.035, -0.184, 0.762), radius=0.060,
                  segs=10, rings=5, rect=face_bits[2], scale_xyz=(1.10, 0.76, 0.90),
                  rot_euler=(-0.18, 0.0, 0.0))

    # Cute glistening pearly drool drop embedded solidly into the lower lip of the big laugh!
    mb.add_sphere("drool", "drool_gel", (-0.042, -0.222, 0.528), radius=0.017,
                  segs=6, rings=3, rect=face_bits[3], scale_xyz=(0.75, 0.82, 2.20))

    # =========================================================================
    # 2. DRAPED WISPY WHITE EGG-MEMBRANE HAIR TUFT (Hugging Upper-Left Skull!)
    # =========================================================================
    # Hugs the upper-left skull curve and flicks up into soft feathery wisps (like yolk.jpg!)
    hair_0_pts = [
        (-0.105,  0.020, 0.825),
        (-0.185,  0.002, 0.855),
        (-0.228, -0.008, 0.905),
        (-0.268,  0.004, 0.945),
    ]
    mb.add_tube("hair_0", "membrane_white", hair_0_pts, [0.048, 0.042, 0.024, 0.008],
                segs=6, rect=top_strip[0], scale_ab=(1.75, 0.38), end_tip_sharp=True)

    hair_1_pts = [
        (-0.205, -0.005, 0.790),
        (-0.268, -0.015, 0.760),
        (-0.305, -0.018, 0.715),
        (-0.332, -0.012, 0.675),
    ]
    mb.add_tube("hair_1", "membrane_white", hair_1_pts, [0.045, 0.036, 0.022, 0.007],
                segs=6, rect=top_strip[1], scale_ab=(1.70, 0.36), end_tip_sharp=True)

    # =========================================================================
    # 3. CRACKED SPECKLED CREAM-TAN EGGSHELL CUP (Wide Jagged Bowl!)
    # =========================================================================
    cup_outer = [
        (0.045, 0.185, 0.172),
        (0.125, 0.298, 0.278),
        (0.245, 0.350, 0.324),
        (0.355, 0.348, 0.322),
        (0.432, 0.325, 0.302),  # bold jagged cracked eggshell rim!
    ]
    mb.add_jagged_cup("eggshell_cup", "eggshell_main", cup_outer,
                      wall_t=0.030, jag_amp=0.046, segs=16, rect=r_egg_cup,
                      center=(-0.035, 0.022, 0.0))

    # =========================================================================
    # 4. BRAIDED BROWN ROPE NECKLACE + 4 BOLD PAINTED JAGGED EGGSHELL CHARMS
    # =========================================================================
    # Open curved collar wrapping around chest & back with ends tucked cleanly inside back of body
    # (ZERO self-intersection!)
    rope_pts = [
        (-0.085,  0.175, 0.518),
        (-0.232,  0.075, 0.515),
        (-0.238, -0.095, 0.492),
        (-0.168, -0.228, 0.445),
        (-0.035, -0.264, 0.422),
        ( 0.098, -0.236, 0.442),
        ( 0.188, -0.115, 0.490),
        ( 0.202,  0.068, 0.512),
        ( 0.055,  0.182, 0.518),
    ]
    mb.add_tube("rope_neck", "rope_cord", rope_pts, 0.016, segs=6, rect=top_strip[2], cap_scale=0.45)

    # Four bold adorable mini cracked eggshell bell charms: Slate-Blue, Moss-Green, Dusty-Pink, Charcoal-Black!
    charm_specs = [
        ((-0.158, -0.244, 0.398), (0.14,  0.18, -0.35)),  # 0: Dusty Slate-Blue
        ((-0.038, -0.280, 0.372), (0.16,  0.04, -0.05)),  # 1: Mossy Olive-Green
        (( 0.088, -0.258, 0.394), (0.14, -0.15,  0.28)),  # 2: Dusty Rose-Pink
        (( 0.182, -0.178, 0.442), (0.10, -0.28,  0.65)),  # 3: Charcoal-Black
    ]
    charm_outer = [
        (-0.050, 0.024, 0.024),
        (-0.022, 0.054, 0.054),
        ( 0.026, 0.062, 0.062),
    ]
    for ci, (cc, crot) in enumerate(charm_specs):
        mb.add_jagged_cup(f"charm_{ci}", charm_colors[ci], charm_outer,
                          wall_t=0.012, jag_amp=0.013, segs=8, rect=charm_rects[ci],
                          center=cc, rot_euler=crot, invert_bell=True)

    # =========================================================================
    # 5. TWO CHUBBY RAISED AMBER JELLY ARMS + FISTS + THUMBS
    # =========================================================================
    arm_r_pts = [
        (-0.228, -0.012, 0.445),
        (-0.288, -0.085, 0.502),
        (-0.330, -0.162, 0.568),
    ]
    mb.add_tube("arm_r", "amber_limb", arm_r_pts, [0.072, 0.060, 0.068],
                segs=8, rect=limb_rects[0], cap_scale=0.65)
    mb.add_sphere("thumb_r", "amber_limb", (-0.278, -0.182, 0.612), radius=0.030,
                  segs=6, rings=3, rect=acc_rects[4], scale_xyz=(1.0, 0.9, 1.15))

    arm_l_pts = [
        ( 0.182,  0.005, 0.478),
        ( 0.278, -0.042, 0.580),
        ( 0.330, -0.075, 0.688),
    ]
    mb.add_tube("arm_l", "amber_limb", arm_l_pts, [0.072, 0.060, 0.070],
                segs=8, rect=limb_rects[1], cap_scale=0.65)
    mb.add_sphere("thumb_l", "amber_limb", (0.278, -0.105, 0.725), radius=0.030,
                  segs=6, rings=3, rect=acc_rects[5], scale_xyz=(1.0, 0.9, 1.15))

    # =========================================================================
    # 6. FOUR ORBITING GREEN-EDGED EGGSHELL SHARDS + SLEEK GREEN TK SWIRL
    # =========================================================================
    shard_specs = [
        ((0.238, -0.060, 0.838), ( 0.18,  0.42,  0.22), 0.128, 0.086, 0.024, 0.015),  # 0: upper-left shard
        ((0.365, -0.042, 0.920), ( 0.32,  1.28, -0.18), 0.142, 0.090, 0.024, 0.016),  # 1: top crown shard
        ((0.482, -0.055, 0.838), (-0.20, -0.62,  0.15), 0.135, 0.086, 0.024, 0.015),  # 2: far-right shard
        ((0.445, -0.072, 0.688), ( 0.25, -0.95, -0.20), 0.132, 0.084, 0.024, 0.015),  # 3: lower-right shard
    ]
    for si, (sc, srot, sl, sw, st, sa) in enumerate(shard_specs):
        mb.add_curved_shard(f"shard_{si}", "eggshell_shard", sc, srot, sl, sw, st, sa, shard_rects[si])

    tk_pts = [
        (0.326, -0.075, 0.688),  # solidly inside raised left hand!
        (0.258, -0.068, 0.768),
        (0.238, -0.060, 0.838),  # passes through shard_0
        (0.290, -0.050, 0.902),
        (0.365, -0.042, 0.920),  # passes through shard_1
        (0.438, -0.048, 0.895),
        (0.482, -0.055, 0.838),  # passes through shard_2
        (0.478, -0.065, 0.760),
        (0.445, -0.072, 0.688),  # passes through shard_3
    ]
    mb.add_tube("tk_swirl", "tk_energy", tk_pts,
                [0.0052, 0.0040, 0.0038, 0.0038, 0.0038, 0.0038, 0.0038, 0.0038, 0.0036],
                segs=4, rect=r_tk, cap_scale=0.55)

    # =========================================================================
    # 7. PLUMP AMBER JELLY LEGS + TIED WHITE RIBBON ANKLE WRAPS + 8 JELLY TOES
    # =========================================================================
    leg_r_pts = [
        (-0.175, -0.075, 0.155),
        (-0.198, -0.195, 0.102),
        (-0.210, -0.295, 0.068),
    ]
    mb.add_tube("leg_r", "amber_limb", leg_r_pts, [0.072, 0.068, 0.066],
                segs=8, rect=limb_rects[2], scale_ab=(1.08, 0.85))

    leg_l_pts = [
        ( 0.125, -0.075, 0.165),
        ( 0.175, -0.185, 0.112),
        ( 0.222, -0.278, 0.074),
    ]
    mb.add_tube("leg_l", "amber_limb", leg_l_pts, [0.072, 0.068, 0.066],
                segs=8, rect=limb_rects[3], scale_ab=(1.08, 0.85))

    wrap_prof = [
        (-0.044, 0.078, 0.066, 0.0, 0.0),
        (-0.015, 0.084, 0.070, 0.0, 0.0),
        ( 0.015, 0.084, 0.070, 0.0, 0.0),
        ( 0.044, 0.076, 0.064, 0.0, 0.0),
    ]
    mb.add_lathe("wrap_r", "membrane_white", wrap_prof, segs=8, rect=acc_rects[0],
                 center=(-0.202, -0.228, 0.095), rot_euler=(math.radians(72.0), 0.0, math.radians(-10.0)),
                 fold_fn=lambda th, t: 1.0 + 0.04 * math.sin(4.0 * th + 6.0 * t))
    mb.add_lathe("wrap_l", "membrane_white", wrap_prof, segs=8, rect=acc_rects[1],
                 center=( 0.188, -0.218, 0.102), rot_euler=(math.radians(72.0), 0.0, math.radians(26.0)),
                 fold_fn=lambda th, t: 1.0 + 0.04 * math.sin(4.0 * th + 6.0 * t))

    mb.add_torus("bow_r", "membrane_white", (-0.198, -0.215, 0.158),
                 major_r=0.028, minor_r=0.012, segs_u=8, segs_v=4, rect=acc_rects[2],
                 rot_euler=(0.35, 0.15, -0.20), scale_xyz=(1.45, 0.72, 0.85))
    mb.add_torus("bow_l", "membrane_white", ( 0.182, -0.205, 0.165),
                 major_r=0.028, minor_r=0.012, segs_u=8, segs_v=4, rect=acc_rects[3],
                 rot_euler=(0.35, -0.15, 0.42), scale_xyz=(1.45, 0.72, 0.85))

    toes_r = [
        (-0.252, -0.342, 0.048),
        (-0.222, -0.362, 0.042),
        (-0.188, -0.360, 0.044),
        (-0.158, -0.338, 0.050),
    ]
    toes_l = [
        ( 0.172, -0.326, 0.050),
        ( 0.204, -0.346, 0.044),
        ( 0.238, -0.340, 0.046),
        ( 0.268, -0.318, 0.052),
    ]
    for ti, tp in enumerate(toes_r + toes_l):
        mb.add_sphere(f"toe_{ti}", "amber_limb", tp, radius=0.027,
                      segs=6, rings=3, rect=toe_rects[ti], scale_xyz=(0.92, 1.38, 1.05))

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


def paint_eggshell_speckles(sh, sw, seed):
    """Multi-scale organic eggshell rust/brown speckles & mottling."""
    s1 = smoothstep(0.68, 0.86, value_noise_2d(sh, sw, 18, 28, seed=seed))
    s2 = smoothstep(0.72, 0.88, value_noise_2d(sh, sw, 38, 56, seed=seed + 17))
    s3 = smoothstep(0.76, 0.90, value_noise_2d(sh, sw, 72, 96, seed=seed + 37))
    return np.clip(0.85 * s1 + 0.70 * s2 + 0.55 * s3, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.25, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.55, dtype=np.float32)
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

    # Signature Yolk Palette (matched closely to yolk.jpg!)
    amber_hi = np.array([0.90, 0.56, 0.14], dtype=np.float32)     # Glowing golden honey jelly
    amber_mid = np.array([0.66, 0.31, 0.06], dtype=np.float32)    # Rich caramel-marmalade amber
    amber_deep = np.array([0.36, 0.11, 0.03], dtype=np.float32)   # Subsurface reddish-brown organ depth
    lime_glow = np.array([0.52, 0.96, 0.22], dtype=np.float32)    # Bioluminescent chartreuse-lime orb/TK glow
    shell_cream = np.array([0.80, 0.72, 0.59], dtype=np.float32)  # Warm speckled ivory-parchment eggshell
    shell_tan = np.array([0.60, 0.48, 0.34], dtype=np.float32)    # Mottled cream-tan shell base
    shell_rust = np.array([0.40, 0.20, 0.07], dtype=np.float32)   # Burnt-umber eggshell speckles
    shell_edge = np.array([0.92, 0.88, 0.78], dtype=np.float32)   # Bright chalky fracture rim
    white_mem = np.array([0.84, 0.81, 0.78], dtype=np.float32)    # Fibrous white egg-membrane gauze
    white_lo = np.array([0.52, 0.48, 0.46], dtype=np.float32)

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((6, 6), (18, 18), (40, 40)), (0.50, 0.32, 0.18), seed=250 + idx * 17)

        if r.role == "amber_body":
            # Faux-translucent glossy honey-amber jelly body with painted subsurface organs,
            # two glowing lime-green inner orbs (upper-left brain + right-center chest),
            # tiny cute twin nostrils, AND HUGE joyful wide-open laughing mouth + rosy tongue!
            mottle = smoothstep(0.22, 0.80, n_org)
            col = amber_mid * (1.0 - mottle[..., None]) + amber_hi * mottle[..., None]

            # Subsurface dark-reddish organic swirls deep inside belly & side cheeks
            swirl = smoothstep(0.46, 0.80, value_noise_2d(sh, sw, 10, 14, seed=401)) * (1.0 - smoothstep(0.76, 0.92, v))
            col = col * (1.0 - 0.58 * swirl[..., None]) + amber_deep * (0.58 * swirl[..., None])

            # Glowing bioluminescent lime-green brain orb (upper-left crown, u ~ 0.44, v ~ 0.89)
            # AND heart orb (right-center chest, u ~ 0.56, v ~ 0.43) — signature yolk.jpg details!
            d_brain = np.sqrt(((u - 0.44) / 0.095) ** 2 + ((v - 0.90) / 0.070) ** 2)
            d_heart = np.sqrt(((u - 0.56) / 0.085) ** 2 + ((v - 0.43) / 0.075) ** 2)
            orb_m = np.clip((1.0 - smoothstep(0.18, 1.0, d_brain)) + (1.0 - smoothstep(0.18, 1.0, d_heart)), 0.0, 1.0)
            col = col * (1.0 - 0.62 * orb_m[..., None]) + lime_glow * (0.62 * orb_m[..., None])

            # --- HUGE JOYFUL OPEN LAUGHING BABY MOUTH (cleanly below eyes: v in 0.53..0.66) ---
            u_m = (u - 0.50) / 0.092
            v_top = 0.658 + 0.022 * (u_m ** 2)
            v_bot = 0.528 + 0.125 * (u_m ** 2)
            in_x = np.abs(u_m) < 0.99
            d_top = v_top - v
            d_bot = v - v_bot
            in_mouth = (smoothstep(-0.004, 0.006, d_top) * smoothstep(-0.004, 0.006, d_bot)) * in_x

            mouth_dark = np.array([0.24, 0.05, 0.07], dtype=np.float32)
            tongue_col = np.array([0.78, 0.34, 0.34], dtype=np.float32)
            d_tng = np.sqrt(((u - 0.50) / 0.068) ** 2 + ((v - 0.568) / 0.044) ** 2)
            tongue = (1.0 - smoothstep(0.42, 1.0, d_tng)) * in_mouth
            m_col = mouth_dark * (1.0 - tongue[..., None]) + tongue_col * tongue[..., None]

            # Rosy-peach plump lip rim outlining the open baby laugh
            lip_rim = ((1.0 - smoothstep(0.003, 0.014, np.abs(d_top))) + (1.0 - smoothstep(0.003, 0.014, np.abs(d_bot)))) * (np.abs(u_m) < 1.05) * (1.0 - in_mouth)
            lip_rim = np.clip(lip_rim, 0.0, 1.0)
            lip_col = np.array([0.84, 0.44, 0.30], dtype=np.float32)

            col = col * (1.0 - in_mouth[..., None]) + m_col * in_mouth[..., None]
            col = col * (1.0 - 0.65 * lip_rim[..., None]) + lip_col * (0.65 * lip_rim[..., None])

            # Two tiny adorable baby nostrils right between the big eyes above upper lip (v = 0.688)!
            d_n1 = np.sqrt(((u - 0.486) / 0.009) ** 2 + ((v - 0.688) / 0.011) ** 2)
            d_n2 = np.sqrt(((u - 0.514) / 0.009) ** 2 + ((v - 0.688) / 0.011) ** 2)
            nostrils = np.clip((1.0 - smoothstep(0.45, 0.95, d_n1)) + (1.0 - smoothstep(0.45, 0.95, d_n2)), 0.0, 1.0)
            col = col * (1.0 - 0.85 * nostrils[..., None]) + np.array([0.18, 0.05, 0.02], dtype=np.float32) * (0.85 * nostrils[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.14 + 0.08 * n_org + 0.14 * in_mouth * (1.0 - tongue), 0.10, 0.42)
            ao[y0:y1, x0:x1] = np.clip(0.94 - 0.50 * in_mouth * (1.0 - 0.6 * tongue) - 0.50 * nostrils, 0.20, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.52 + 0.06 * n_org - 0.24 * in_mouth * (1.0 - 0.5 * tongue) + 0.12 * lip_rim - 0.22 * nostrils, 0.0, 1.0)
            emissive[y0:y1, x0:x1] = np.clip(lime_glow * (0.42 * orb_m[..., None]), 0.0, 1.0)

        elif r.role == "amber_limb":
            # Glossy translucent-look golden honey-amber jelly arms, fists, legs & plump toes!
            mottle = smoothstep(0.25, 0.78, n_org)
            col = amber_mid * (1.0 - mottle[..., None]) + amber_hi * (0.95 + 0.10 * n_org[..., None]) * mottle[..., None]
            # Subtle golden bright glow at plump tips (v > 0.65)
            tip_glow = smoothstep(0.55, 0.95, v)
            col = col * (1.0 - 0.25 * tip_glow[..., None]) + np.array([0.99, 0.78, 0.28], dtype=np.float32) * (0.25 * tip_glow[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.14 + 0.08 * n_org, 0.10, 0.30)
            ao[y0:y1, x0:x1] = 0.94
            height[y0:y1, x0:x1] = 0.50 + 0.05 * n_org

        elif r.role == "eye_big":
            # Huge adorable glossy jet-black baby eye with ivory sclera rim & bright dual catchlights!
            # Front (-Y) of sphere is at u = 0.50, v = 0.50!
            d_c = np.sqrt(((u - 0.50) / 0.20) ** 2 + ((v - 0.50) / 0.28) ** 2)
            is_sclera = smoothstep(0.76, 0.92, d_c) * (1.0 - smoothstep(1.12, 1.32, d_c))
            is_back = smoothstep(1.18, 1.38, d_c)
            col = np.array([0.02, 0.018, 0.022], dtype=np.float32)
            col = col * (1.0 - is_sclera[..., None]) + np.array([0.94, 0.91, 0.85], dtype=np.float32) * is_sclera[..., None]
            col = col * (1.0 - is_back[..., None]) + amber_mid * is_back[..., None]

            # Big crisp upper-left catchlight + tiny lower-right secondary twinkle!
            d_sp1 = np.sqrt(((u - 0.44) / 0.036) ** 2 + ((v - 0.58) / 0.048) ** 2)
            d_sp2 = np.sqrt(((u - 0.56) / 0.018) ** 2 + ((v - 0.43) / 0.024) ** 2)
            spec = np.clip((1.0 - smoothstep(0.50, 1.0, d_sp1)) + (1.0 - smoothstep(0.50, 1.0, d_sp2)), 0.0, 1.0)
            col = col * (1.0 - spec[..., None]) + np.array([0.99, 0.99, 0.98], dtype=np.float32) * spec[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.08 * (1.0 - is_back) + 0.18 * is_back
            ao[y0:y1, x0:x1] = 0.98
            height[y0:y1, x0:x1] = 0.54

        elif r.role == "eye_third":
            # Iconic sleepy half-closed third forehead eye: plump amber eyelid + dark horizontal slit!
            u_e = (u - 0.50) / 0.18
            # Curved sleepy slit right around v = 0.56!
            slit_v = 0.56 + 0.035 * (1.0 - u_e ** 2)
            in_slit = (1.0 - smoothstep(0.022, 0.038, np.abs(v - slit_v))) * (np.abs(u_e) < 0.95)
            lid_crease = (1.0 - smoothstep(0.010, 0.028, np.abs(v - (slit_v + 0.085)))) * (np.abs(u_e) < 0.98)
            col = amber_hi * 0.72 + np.array([0.86, 0.52, 0.34], dtype=np.float32) * 0.28
            col = col * (1.0 - 0.35 * lid_crease[..., None]) + amber_deep * (0.35 * lid_crease[..., None])
            col = col * (1.0 - in_slit[..., None]) + np.array([0.04, 0.02, 0.02], dtype=np.float32) * in_slit[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.18 * (1.0 - in_slit) + 0.08 * in_slit
            ao[y0:y1, x0:x1] = 0.92 - 0.45 * in_slit - 0.20 * lid_crease
            height[y0:y1, x0:x1] = 0.54 - 0.28 * in_slit - 0.14 * lid_crease

        elif r.role == "drool_gel":
            # Pearly glistening translucent-look drool drop!
            col = np.array([0.94, 0.92, 0.88], dtype=np.float32)
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1] = 0.06
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.55

        elif r.role == "eggshell_main":
            # Speckled warm ivory-cream cracked eggshell bowl with burnt-umber mottling & chalky fracture rim!
            speck = paint_eggshell_speckles(sh, sw, seed=601)
            rim_band = np.exp(-((v - 0.64) / 0.065) ** 2)
            in_cup = smoothstep(0.70, 0.80, v)

            col = shell_tan * (1.0 - n_org[..., None]) + shell_cream * (0.30 + 0.70 * n_org[..., None])
            col = col * (1.0 - 0.78 * speck[..., None]) + shell_rust * (0.78 * speck[..., None])
            # Clean chalky fracture edge along jagged rim!
            col = col * (1.0 - 0.80 * rim_band[..., None]) + shell_edge * (0.80 * rim_band[..., None])
            # Slightly warmer shaded interior wall
            col = col * (1.0 - 0.25 * in_cup[..., None]) + shell_tan * (0.25 * in_cup[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.76 + 0.12 * n_org + 0.10 * rim_band, 0.62, 0.95)
            ao[y0:y1, x0:x1] = np.clip(0.90 - 0.14 * speck - 0.22 * in_cup, 0.42, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.14 * n_org + 0.12 * speck, 0.0, 1.0)

        elif r.role in ("charm_blue", "charm_green", "charm_pink", "charm_black"):
            # Four adorable speckled pastel/charcoal mini-eggshell bell charms!
            base_map = {
                "charm_blue":  (np.array([0.46, 0.56, 0.66], dtype=np.float32), np.array([0.24, 0.30, 0.38], dtype=np.float32)),
                "charm_green": (np.array([0.52, 0.58, 0.30], dtype=np.float32), np.array([0.28, 0.32, 0.14], dtype=np.float32)),
                "charm_pink":  (np.array([0.82, 0.58, 0.59], dtype=np.float32), np.array([0.50, 0.30, 0.32], dtype=np.float32)),
                "charm_black": (np.array([0.25, 0.27, 0.30], dtype=np.float32), np.array([0.11, 0.12, 0.14], dtype=np.float32)),
            }
            c_hi, c_lo = base_map[r.role]
            speck = paint_eggshell_speckles(sh, sw, seed=700 + idx * 19)
            rim_band = np.exp(-((v - 0.64) / 0.07) ** 2)
            col = c_lo * (1.0 - n_org[..., None]) + c_hi * (0.35 + 0.65 * n_org[..., None])
            col = col * (1.0 - 0.55 * speck[..., None]) + (c_lo * 0.65) * (0.55 * speck[..., None])
            col = col * (1.0 - 0.72 * rim_band[..., None]) + shell_edge * (0.72 * rim_band[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.74 + 0.12 * n_org, 0.60, 0.92)
            ao[y0:y1, x0:x1] = np.clip(0.88 - 0.16 * speck, 0.48, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.12 * n_org + 0.10 * speck, 0.0, 1.0)

        elif r.role == "eggshell_shard":
            # Curved speckled ivory eggshell shards with ELECTRIC LIME-GREEN telekinetic glow along fractured edges!
            speck = paint_eggshell_speckles(sh, sw, seed=820 + idx * 23)
            col = shell_tan * (1.0 - n_org[..., None]) + shell_cream * (0.32 + 0.68 * n_org[..., None])
            col = col * (1.0 - 0.75 * speck[..., None]) + shell_rust * (0.75 * speck[..., None])

            # Edge glow mask around perimeter edges of the shard (u near 0, 0.5, 1.0 and v near 0, 1.0!)
            d_u_edge = np.minimum(np.minimum(u, 1.0 - u), np.abs(u - 0.5))
            d_v_edge = np.minimum(v, 1.0 - v)
            edge_glow = np.clip((1.0 - smoothstep(0.03, 0.10, d_u_edge)) + (1.0 - smoothstep(0.05, 0.15, d_v_edge)), 0.0, 1.0)

            col = col * (1.0 - 0.85 * edge_glow[..., None]) + lime_glow * (0.85 * edge_glow[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.76 * (1.0 - edge_glow) + 0.25 * edge_glow, 0.22, 0.90)
            ao[y0:y1, x0:x1] = np.clip(0.90 - 0.12 * speck + 0.10 * edge_glow, 0.50, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.12 * n_org + 0.10 * speck, 0.0, 1.0)
            emissive[y0:y1, x0:x1] = np.clip(lime_glow * (0.88 * edge_glow[..., None]), 0.0, 1.0)

        elif r.role == "tk_energy":
            # Luminous electric lime-green telekinetic swirl linking Yolk's hand to the 4 shards!
            pulse = 0.5 + 0.5 * np.sin(v * math.pi * 10.0)
            col = lime_glow * (0.85 + 0.15 * pulse[..., None]) + np.array([0.85, 1.0, 0.58], dtype=np.float32) * (0.25 * pulse[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.18
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.52
            emissive[y0:y1, x0:x1] = np.clip(lime_glow * (0.82 + 0.18 * pulse[..., None]), 0.0, 1.0)

        elif r.role == "membrane_white":
            # Fibrous translucent-look pearly white egg-membrane hair tufts & ankle ribbon wraps!
            fibers = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 14.0 + n_org * 4.0)
            t_w = np.clip(0.32 + 0.42 * fibers + 0.24 * n_org, 0.0, 1.0)
            col = white_lo * (1.0 - t_w[..., None]) + white_mem * t_w[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.58 + 0.16 * (1.0 - fibers), 0.40, 0.84)
            ao[y0:y1, x0:x1] = np.clip(0.76 + 0.24 * fibers, 0.48, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.40 + 0.30 * fibers + 0.10 * n_org, 0.0, 1.0)

        elif r.role == "rope_cord":
            # Braided warm-brown twisted hemp necklace cord!
            twist = 0.5 + 0.5 * np.sin((u * 6.0 + v * 32.0) * math.pi * 2.0)
            r_hi = np.array([0.54, 0.36, 0.22], dtype=np.float32)
            r_lo = np.array([0.24, 0.14, 0.07], dtype=np.float32)
            col = r_lo * (1.0 - twist[..., None]) + r_hi * twist[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.10 * (1.0 - twist)
            ao[y0:y1, x0:x1] = 0.65 + 0.35 * twist
            height[y0:y1, x0:x1] = 0.36 + 0.34 * twist

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.4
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
# Build Single OPAQUE PBR Material (M_Yolk)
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

    world = bpy.data.worlds.new("Yolk_Studio")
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 110.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.98, 0.95))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.95, 1.0, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="yolk_proof_"))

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

    # Matched 3/4 view matching yolk.jpg (slight front-left elevated 3/4 angle!)
    im_3q = render_view("matched_3q", (-0.42, -1.78, 0.62), (0.0, 0.0, 0.48), lens=50.0)
    im_front = render_view("front", (0.0, -1.88, 0.48), (0.0, 0.0, 0.48), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.35, 0.60), (0.0, 0.0, 0.48), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in (MODEL_ID, f"{MODEL_ID}_shell"):
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert len(orig_objs) >= 1, f"Could not find original {MODEL_ID} in loop.glb"

    bpy.context.view_layer.update()
    all_pts = []
    for o in orig_objs:
        all_pts.extend([o.matrix_world @ v.co for v in o.data.vertices])
    bmin = Vector((min(p.x for p in all_pts), min(p.y for p in all_pts), min(p.z for p in all_pts)))
    bmax = Vector((max(p.x for p in all_pts), max(p.y for p in all_pts), max(p.z for p in all_pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for o in orig_objs:
        pts_o = [o.matrix_world @ v.co for v in o.data.vertices]
        o.parent = None
        o.matrix_world = Matrix.Identity(4)
        for v, p in zip(o.data.vertices, pts_o):
            v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
        o.data.update()
        o.name = o.name + "_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.56
    for o in orig_objs:
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(34, 24, 14), outline=(176, 240, 86))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 248, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (yolk.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(44, 30, 16))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(176, 240, 86), width=2)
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
              fill=(228, 224, 186), font=f_sub)

    row_meta = [
        ("COLOR", (142, 86, 26), 1),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(50, 34, 18))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 246, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(168, 148, 86), width=1)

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
    obj, atlas, shells_info = build_yolk_mesh()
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
