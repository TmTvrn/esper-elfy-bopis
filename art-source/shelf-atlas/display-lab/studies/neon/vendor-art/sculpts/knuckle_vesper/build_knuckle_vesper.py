#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Knuckle Vesper (knuckle_vesper, Gallery #534, titans)
Hulking volcanic-jade cracked-stone titan brawler with an angular three-horned faceted
slate-teal masked head and fierce glowing crimson eyes, muscular hunched stone-jade torso
adorned with a braided hemp necklace of six dark tied cloth relic pouches, enormous
cream-bandaged martial-arts fists wreathed in blazing crimson aura flames (massive right fist
thrust forward in a dynamic punch, left fist cocked low-right), a tied cream cloth obi waist
sash with a hanging front apron and two dramatic wind-whipped left banners, a bulbous dark
tied cloth sack slung at his back-right hip, and wide-stanced muscular legs ending in cloven
two-toed titan hooves.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for knuckle_vesper:
  - Target budget: ~1,600–2,400 tris (vs 5,488 raw tris in loop.glb = ~60% reduction!)
  - 1 OPAQUE PBR material (M_KnuckleVesper), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "knuckle_vesper"
  - Extras: {"model": "knuckle_vesper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/knuckle_vesper"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/knuckle_vesper.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "knuckle_vesper"
DISPLAY_NAME = "Knuckle Vesper"
GALLERY_NUM = 534
CATEGORY = "titans"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KnuckleVesper"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 5488
ORIGINAL_MAX_M = 0.986
ORIGINAL_DIMS_BLENDER = [1.0000, 0.5051, 0.7676]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.007) -> list[AtlasRect]:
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
                   bump_fn=None, smooth: bool = True):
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, z_wave_fn=None, cap_scale: float = 0.28, smooth: bool = True):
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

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
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.50,
                 ref_up=None, end_tip_sharp: bool = False, smooth: bool = True):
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
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.82))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.40), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if end_tip_sharp:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 1.45))
        else:
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.40), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.82))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Knuckle Vesper Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_knuckle_vesper_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 14px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Angular Head Mask, 3 Horns, Torso, Traps, Neck Rope & 6 Pouches
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Bandaged Fists, Arms, Knuckles & 7 Blazing Crimson Aura Flames
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Obi Waist Sash, Knot, Front Tail, 2 Fluttering Left Banners & Hip Sack
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Muscular Stone Legs & 4 Cloven Titan Hooves
    # =========================================================================
    # --- TOP-LEFT ---
    r_head = reg(AtlasRect("head", "stone_head_mask", 0.010, 0.760, 0.244, 0.990))
    r_torso = reg(AtlasRect("torso", "stone_body", 0.258, 0.760, 0.490, 0.990))
    tl_bits = build_grid_rects("tl", "relic_pouch", 12, cols=4, rows=3,
                               u0=0.004, v0=0.504, u1=0.496, v1=0.746, pad=0.007)
    tl_bits[0].name = "horn_c";    tl_bits[0].role = "stone_horn"
    tl_bits[1].name = "horn_l";    tl_bits[1].role = "stone_horn"
    tl_bits[2].name = "horn_r";    tl_bits[2].role = "stone_horn"
    tl_bits[3].name = "trap_l";    tl_bits[3].role = "stone_body"
    tl_bits[4].name = "trap_r";    tl_bits[4].role = "stone_body"
    tl_bits[5].name = "neck_rope"; tl_bits[5].role = "hemp_rope"
    for pi in range(6):
        tl_bits[6 + pi].name = f"pouch_{pi}"
        tl_bits[6 + pi].role = "relic_pouch"
    for r in tl_bits:
        atlas.append(r)

    # --- TOP-RIGHT ---
    tr_arms = build_grid_rects("arm", "stone_body", 8, cols=4, rows=2,
                               u0=0.504, v0=0.754, u1=0.996, v1=0.996, pad=0.007)
    tr_arms[0].name = "arm_r_up";   tr_arms[0].role = "stone_body"
    tr_arms[1].name = "arm_l_up";   tr_arms[1].role = "stone_body"
    tr_arms[2].name = "fist_r";     tr_arms[2].role = "bandage_wrap"
    tr_arms[3].name = "fist_l";     tr_arms[3].role = "bandage_wrap"
    tr_arms[4].name = "knuck_r0";   tr_arms[4].role = "stone_knuckle"
    tr_arms[5].name = "knuck_r1";   tr_arms[5].role = "stone_knuckle"
    tr_arms[6].name = "knuck_r2";   tr_arms[6].role = "stone_knuckle"
    tr_arms[7].name = "knuck_l0";   tr_arms[7].role = "stone_knuckle"
    for r in tr_arms:
        atlas.append(r)

    tr_flames = build_grid_rects("flame", "crimson_flame", 8, cols=4, rows=2,
                                 u0=0.504, v0=0.504, u1=0.996, v1=0.746, pad=0.007)
    tr_flames[7].name = "knuck_l1"; tr_flames[7].role = "stone_knuckle"
    for r in tr_flames:
        atlas.append(r)

    # --- BOT-LEFT ---
    r_sack = reg(AtlasRect("hip_sack", "relic_pouch", 0.010, 0.258, 0.244, 0.490))
    r_sash = reg(AtlasRect("sash_belt", "cream_sash", 0.258, 0.258, 0.490, 0.490))
    bl_sash = build_grid_rects("sash", "cream_sash", 4, cols=2, rows=2,
                               u0=0.004, v0=0.004, u1=0.496, v1=0.246, pad=0.007)
    bl_sash[0].name = "sash_knot"
    bl_sash[1].name = "sash_front"
    bl_sash[2].name = "sash_tail_0"
    bl_sash[3].name = "sash_tail_1"
    for r in bl_sash:
        atlas.append(r)

    # --- BOT-RIGHT ---
    br_legs = build_grid_rects("leg", "stone_body", 6, cols=3, rows=2,
                               u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.007)
    br_legs[0].name = "leg_r";   br_legs[0].role = "stone_body"
    br_legs[1].name = "leg_l";   br_legs[1].role = "stone_body"
    br_legs[2].name = "hoof_r0"; br_legs[2].role = "stone_hoof"
    br_legs[3].name = "hoof_r1"; br_legs[3].role = "stone_hoof"
    br_legs[4].name = "hoof_l0"; br_legs[4].role = "stone_hoof"
    br_legs[5].name = "hoof_l1"; br_legs[5].role = "stone_hoof"
    for r in br_legs:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. ANGULAR 3-HORNED FACETED JADE-STONE HEAD MASK + GLOWING CRIMSON EYES
    # =========================================================================
    # Tall dramatic V-shield angular samurai-golem mask with sharp chin & central keel!
    head_prof = [
        (-0.098, 0.036, 0.052, 0.0, -0.008),  # sharp narrow angular chin
        (-0.042, 0.072, 0.078, 0.0, -0.005),  # chiseled jaw/cheeks
        ( 0.024, 0.094, 0.092, 0.0,  0.000),  # broad fierce brow ridge!
        ( 0.068, 0.072, 0.076, 0.0,  0.004),  # angular crown taper
    ]
    mb.add_lathe("head", "stone_head_mask", head_prof, segs=8, rect=r_head,
                 center=(0.125, -0.046, 0.728), rot_euler=(0.10, 0.04, -0.20),
                 fold_fn=lambda th, t: 1.0 + 0.16 * max(0.0, -math.sin(th)),
                 cap_scale=0.30, smooth=False)

    # Three dramatic sweeping faceted crown horns (tall central fin crest + broad swept brow horns!)
    mb.add_tube("horn_c", "stone_horn",
                [(0.124, -0.052, 0.775), (0.132, -0.058, 0.848), (0.140, -0.062, 0.905)],
                [0.052, 0.030, 0.008], segs=4, rect=tl_bits[0], scale_ab=(0.50, 1.38),
                ref_up=(1.0, 0.0, 0.0), end_tip_sharp=True, smooth=False)
    mb.add_tube("horn_l", "stone_horn",
                [(0.064, -0.042, 0.752), (0.025, -0.038, 0.798), (-0.002, -0.034, 0.838)],
                [0.044, 0.026, 0.007], segs=4, rect=tl_bits[1], end_tip_sharp=True, smooth=False)
    mb.add_tube("horn_r", "stone_horn",
                [(0.184, -0.050, 0.748), (0.228, -0.044, 0.792), (0.260, -0.038, 0.822)],
                [0.042, 0.024, 0.007], segs=4, rect=tl_bits[2], end_tip_sharp=True, smooth=False)

    # =========================================================================
    # 2. HULKING MUSCULAR CRACKED-STONE TEAL-JADE TORSO + RELIC POUCH NECKLACE
    # =========================================================================
    torso_prof = [
        (0.320, 0.134, 0.106,  0.048,  0.015),  # muscular pelvis under obi sash
        (0.415, 0.148, 0.114,  0.050,  0.008),  # thick heroic waist
        (0.525, 0.200, 0.148,  0.055, -0.008),  # massive barrel chest & sculpted pecs!
        (0.625, 0.232, 0.158,  0.052, -0.002),  # broad heroic titan shoulders!
        (0.695, 0.168, 0.134,  0.070,  0.012),  # hunched upper back / trapezius!
    ]
    mb.add_lathe("torso", "stone_body", torso_prof, segs=12, rect=r_torso,
                 fold_fn=lambda th, t: 1.0 + 0.065 * math.cos(2.0 * th) * (0.4 + 0.6 * t), cap_scale=0.28)

    # Hunched bulging stone-jade trapezius / rear deltoid humps behind the masked head!
    mb.add_sphere("trap_l", "stone_body", (-0.052, 0.026, 0.688), radius=0.108,
                  segs=8, rings=4, rect=tl_bits[3], scale_xyz=(1.18, 0.95, 0.86))
    mb.add_sphere("trap_r", "stone_body", ( 0.218, 0.022, 0.625), radius=0.094,
                  segs=8, rings=4, rect=tl_bits[4], scale_xyz=(1.10, 0.92, 0.88))

    # Braided hemp cord necklace draped across his massive chest + 6 tied dark cloth relic pouches!
    rope_pts = [
        ( 0.020,  0.015, 0.728),
        (-0.010, -0.072, 0.648),
        ( 0.032, -0.148, 0.568),
        ( 0.108, -0.168, 0.532),
        ( 0.190, -0.142, 0.556),
        ( 0.238, -0.075, 0.622),
        ( 0.198,  0.012, 0.688),
    ]
    mb.add_tube("neck_rope", "hemp_rope", rope_pts, 0.016, segs=5, rect=tl_bits[5])

    pouch_positions = [
        ( 0.004, -0.125, 0.598,  0.18),
        ( 0.045, -0.160, 0.558,  0.12),
        ( 0.098, -0.178, 0.526,  0.05),
        ( 0.152, -0.168, 0.524, -0.05),
        ( 0.200, -0.142, 0.544, -0.14),
        ( 0.236, -0.100, 0.580, -0.22),
    ]
    pouch_prof = [
        (-0.042, 0.024, 0.022, 0.0, 0.0),
        (-0.018, 0.036, 0.032, 0.0, 0.0),
        ( 0.016, 0.016, 0.015, 0.0, 0.0),
        ( 0.032, 0.022, 0.020, 0.0, 0.0),
    ]
    for pi, (px, py, pz, ry) in enumerate(pouch_positions):
        mb.add_lathe(f"pouch_{pi}", "relic_pouch", pouch_prof, segs=6, rect=tl_bits[6 + pi],
                     center=(px, py, pz), rot_euler=(0.15, ry, 0.0),
                     fold_fn=lambda th, t: 1.0 + 0.10 * math.sin(5.0 * th), cap_scale=0.35)

    # =========================================================================
    # 3. ENORMOUS BANDAGED BRAWLER FISTS + BLAZING CRIMSON AURA FLAMES!
    # =========================================================================
    # Right Arm (viewer's LEFT -X): massive stone deltoid/bicep thrusting an ENORMOUS bandaged fist forward (-Y)!
    mb.add_tube("arm_r_up", "stone_body",
                [(-0.088,  0.012, 0.625), (-0.205, -0.035, 0.635), (-0.305, -0.135, 0.652)],
                [0.098, 0.096, 0.092], segs=7, rect=tr_arms[0])
    # Giant cream-bandaged right forearm & clenched fist thrust dramatically toward viewer (-Y)!
    mb.add_tube("fist_r", "bandage_wrap",
                [(-0.295, -0.115, 0.648), (-0.365, -0.215, 0.655), (-0.422, -0.295, 0.648)],
                [0.104, 0.118, 0.108], segs=7, rect=tr_arms[2], scale_ab=(1.08, 0.94))
    # Sculpted curled stone-jade punch knuckles jutting cleanly at the front of the giant bandaged fist!
    mb.add_sphere("knuck_r0", "stone_knuckle", (-0.368, -0.355, 0.652), radius=0.057,
                  segs=6, rings=4, rect=tr_arms[4], scale_xyz=(0.86, 1.12, 1.15))
    mb.add_sphere("knuck_r1", "stone_knuckle", (-0.436, -0.342, 0.638), radius=0.055,
                  segs=6, rings=4, rect=tr_arms[5], scale_xyz=(0.86, 1.10, 1.12))
    mb.add_sphere("knuck_r2", "stone_knuckle", (-0.490, -0.305, 0.618), radius=0.049,
                  segs=6, rings=4, rect=tr_arms[6], scale_xyz=(0.85, 1.05, 1.08))

    # Four lush, hugging blazing crimson flame waves licking closely around the giant right fist & wrist!
    r_flames = [
        ([(-0.485, -0.220, 0.680), (-0.520, -0.190, 0.745), (-0.465, -0.155, 0.808), (-0.395, -0.130, 0.838)],
         [0.052, 0.046, 0.028, 0.008]),
        ([(-0.405, -0.195, 0.715), (-0.382, -0.155, 0.785), (-0.312, -0.118, 0.835), (-0.238, -0.095, 0.848)],
         [0.056, 0.048, 0.030, 0.009]),
        ([(-0.305, -0.145, 0.708), (-0.258, -0.098, 0.768), (-0.188, -0.068, 0.810), (-0.142, -0.052, 0.836)],
         [0.050, 0.040, 0.024, 0.008]),
        ([(-0.375, -0.205, 0.562), (-0.290, -0.148, 0.545), (-0.215, -0.102, 0.585)],
         [0.046, 0.034, 0.012]),
    ]
    for fi, (f_pts, f_rads) in enumerate(r_flames):
        mb.add_tube(f"flame_{fi}", "crimson_flame", f_pts, f_rads,
                    segs=5, rect=tr_flames[fi], scale_ab=(1.35, 0.58), end_tip_sharp=True)

    # Left Arm (viewer's RIGHT +X): muscular arm cocked low-right with giant bandaged brawler fist!
    mb.add_tube("arm_l_up", "stone_body",
                [(0.208,  0.008, 0.585), (0.322, -0.012, 0.512), (0.372, -0.058, 0.435)],
                [0.088, 0.082, 0.076], segs=7, rect=tr_arms[1])
    mb.add_tube("fist_l", "bandage_wrap",
                [(0.368, -0.052, 0.438), (0.332, -0.125, 0.415), (0.280, -0.168, 0.402)],
                [0.086, 0.096, 0.086], segs=7, rect=tr_arms[3], scale_ab=(1.05, 0.95))
    mb.add_sphere("knuck_l0", "stone_knuckle", (0.258, -0.195, 0.422), radius=0.046,
                  segs=6, rings=4, rect=tr_arms[7], scale_xyz=(1.05, 0.95, 0.95))
    mb.add_sphere("knuck_l1", "stone_knuckle", (0.238, -0.185, 0.378), radius=0.043,
                  segs=6, rings=4, rect=tr_flames[7], scale_xyz=(1.05, 0.95, 0.95))

    # Three lush blazing crimson aura flame tongues roaring closely off the cocked left fist (+X)!
    l_flames = [
        ([(0.375, -0.070, 0.460), (0.425, -0.075, 0.545), (0.412, -0.060, 0.628), (0.358, -0.045, 0.682)],
         [0.052, 0.044, 0.028, 0.008]),
        ([(0.418, -0.095, 0.428), (0.472, -0.098, 0.498), (0.482, -0.082, 0.568)],
         [0.046, 0.036, 0.011]),
        ([(0.348, -0.132, 0.352), (0.418, -0.125, 0.366), (0.460, -0.110, 0.428)],
         [0.042, 0.032, 0.011]),
    ]
    for fi, (f_pts, f_rads) in enumerate(l_flames, start=4):
        mb.add_tube(f"flame_{fi}", "crimson_flame", f_pts, f_rads,
                    segs=5, rect=tr_flames[fi], scale_ab=(1.35, 0.58), end_tip_sharp=True)

    # =========================================================================
    # 4. CREAM OBI WAIST SASH, FRONT KNOT, FLUTTERING LEFT BANNERS & HIP SACK
    # =========================================================================
    mb.add_torus("sash_belt", "cream_sash", (0.048, 0.012, 0.372),
                 major_r=0.146, minor_r=0.042, segs_u=12, segs_v=4,
                 rect=r_sash, rot_euler=(0.06, -0.05, 0.0), scale_xyz=(1.04, 0.86, 1.15))

    # Big chunky woven obi knot front-center-right!
    mb.add_sphere("sash_knot", "cream_sash", (0.088, -0.128, 0.358), radius=0.055,
                  segs=7, rings=4, rect=bl_sash[0], scale_xyz=(1.08, 0.90, 1.05),
                  bump_fn=lambda th, ph: 1.0 + 0.08 * math.sin(4.0 * th + 3.0 * ph))

    # Wide draped front apron sash tail hanging dynamically between legs!
    mb.add_tube("sash_front", "cream_sash",
                [(0.085, -0.128, 0.338), (0.062, -0.132, 0.242), (0.018, -0.125, 0.145), (-0.052, -0.105, 0.068)],
                [0.040, 0.048, 0.046, 0.016], segs=5, rect=bl_sash[1], scale_ab=(0.38, 1.45),
                ref_up=(0.0, 1.0, 0.0), end_tip_sharp=True)

    # Two dramatic wind-whipped fluttering cream sash banners streaming far left (-X)!
    mb.add_tube("sash_tail_0", "cream_sash",
                [(-0.085, 0.005, 0.382), (-0.225, 0.012, 0.448), (-0.365, 0.020, 0.470), (-0.482, 0.032, 0.495)],
                [0.032, 0.038, 0.032, 0.010], segs=5, rect=bl_sash[2], scale_ab=(0.36, 1.48),
                ref_up=(0.0, 1.0, 0.0), end_tip_sharp=True)
    mb.add_tube("sash_tail_1", "cream_sash",
                [(-0.095, 0.008, 0.356), (-0.245, 0.015, 0.382), (-0.385, 0.022, 0.365), (-0.505, 0.032, 0.312)],
                [0.034, 0.042, 0.038, 0.014], segs=5, rect=bl_sash[3], scale_ab=(0.36, 1.50),
                ref_up=(0.0, 1.0, 0.0), end_tip_sharp=True)

    # Giant bulbous dark brown-plum tied cloth sack slung behind his right hip (-X, +Y)!
    mb.add_sphere("hip_sack", "relic_pouch", (-0.242, 0.088, 0.275), radius=0.124,
                  segs=8, rings=4, rect=r_sack, scale_xyz=(1.08, 0.94, 0.96),
                  rot_euler=(0.12, -0.35, 0.25),
                  bump_fn=lambda th, ph: 1.0 + 0.055 * math.sin(8.0 * th) * math.sin(ph))

    # =========================================================================
    # 5. MUSCULAR WIDE-STANCED STONE-JADE LEGS & CLOVEN 2-TOED TITAN HOOVES
    # =========================================================================
    # Right Leg (viewer's LEFT -X): thick quad & powerful calf striding far-left!
    mb.add_tube("leg_r", "stone_body",
                [(-0.055,  0.008, 0.355), (-0.165, -0.028, 0.268), (-0.232, -0.018, 0.165), (-0.292, -0.025, 0.058)],
                [0.084, 0.080, 0.056, 0.062], segs=7, rect=br_legs[0])
    # Chunky cloven 2-toed titan hooves grounded cleanly at Z = 0.0!
    mb.add_sphere("hoof_r0", "stone_hoof", (-0.342, -0.058, 0.036), radius=0.050,
                  segs=6, rings=4, rect=br_legs[2], scale_xyz=(0.86, 1.25, 0.78))
    mb.add_sphere("hoof_r1", "stone_hoof", (-0.275, -0.072, 0.036), radius=0.050,
                  segs=6, rings=4, rect=br_legs[3], scale_xyz=(0.86, 1.25, 0.78))

    # Left Leg (viewer's RIGHT +X): planted powerfully down-right!
    mb.add_tube("leg_l", "stone_body",
                [( 0.138,  0.012, 0.348), ( 0.248, -0.018, 0.242), ( 0.228,  0.012, 0.152), ( 0.252, -0.008, 0.062)],
                [0.082, 0.078, 0.054, 0.062], segs=7, rect=br_legs[1])
    mb.add_sphere("hoof_l0", "stone_hoof", ( 0.242, -0.052, 0.036), radius=0.050,
                  segs=6, rings=4, rect=br_legs[4], scale_xyz=(0.86, 1.25, 0.78))
    mb.add_sphere("hoof_l1", "stone_hoof", ( 0.308, -0.038, 0.036), radius=0.050,
                  segs=6, rings=4, rect=br_legs[5], scale_xyz=(0.86, 1.25, 0.78))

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
# Procedural 1024x1024 Bespoke PBR Textures (Cracked Jade Stone, Bandages, Fire)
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


def fbm_2d(h, w, freqs=((5, 5), (14, 14), (28, 28)), weights=(0.54, 0.30, 0.16), seed=42):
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
    rough = np.full((H, W), 0.68, dtype=np.float32)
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

    # Signature Knuckle Vesper palette (value-matched closely to knuckle_vesper.jpg in Color & Rec.709 Luma!)
    jade_hi = np.array([0.14, 0.28, 0.29], dtype=np.float32)       # Dark weathered mineral teal-jade stone crest
    jade_mid = np.array([0.055, 0.14, 0.155], dtype=np.float32)    # Deep obsidian-jade titan musculature
    jade_lo = np.array([0.015, 0.045, 0.055], dtype=np.float32)    # Deep volcanic shadow & muscle groove
    jade_vein = np.array([0.28, 0.44, 0.43], dtype=np.float32)     # Subtle fine pale turquoise mineral crack veins
    cloth_hi = np.array([0.82, 0.72, 0.56], dtype=np.float32)      # Weathered cream martial-arts bandages & obi sash
    cloth_lo = np.array([0.40, 0.30, 0.20], dtype=np.float32)      # Dusty cloth crease shadow
    pouch_hi = np.array([0.26, 0.19, 0.18], dtype=np.float32)      # Dark plum-charcoal cloth relic pouches & hip sack
    pouch_lo = np.array([0.08, 0.055, 0.055], dtype=np.float32)
    rope_hi = np.array([0.66, 0.53, 0.36], dtype=np.float32)       # Braided hemp necklace cord
    rope_lo = np.array([0.26, 0.18, 0.10], dtype=np.float32)
    flame_core = np.array([1.00, 0.26, 0.14], dtype=np.float32)    # Molten scarlet-orange fire core (no pale pink!)
    flame_mid = np.array([0.88, 0.04, 0.10], dtype=np.float32)     # Blazing ruby-crimson fist aura!
    flame_tip = np.array([0.44, 0.01, 0.05], dtype=np.float32)     # Deep dark crimson flame tip
    eye_red = np.array([1.00, 0.08, 0.20], dtype=np.float32)       # Fierce glowing crimson-red titan eyes!

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((5, 5), (14, 14), (28, 28)), (0.54, 0.30, 0.16), seed=810 + idx * 17)
        n_crk = fbm_2d(sh, sw, ((9, 9), (22, 22)), (0.60, 0.40), seed=940 + idx * 13)
        vein = np.exp(-((np.abs(n_crk - 0.50)) / 0.022) ** 2)

        if r.role in ("stone_head_mask", "stone_horn", "stone_body", "stone_knuckle", "stone_hoof"):
            # Cracked deep dark teal-jade volcanic stone skin with subtle fine mineral crack veins!
            t_s = np.clip(0.22 + 0.68 * n_org, 0.0, 1.0)
            col = jade_lo * (1.0 - t_s[..., None]) + jade_mid * (1.0 - 0.45 * t_s[..., None]) * t_s[..., None] * 1.4 + jade_hi * (t_s ** 1.5)[..., None]
            if r.role in ("stone_head_mask", "stone_horn"):
                # Slightly cooler chiseled slate-teal stone helm edge sheen!
                col = col * 1.25 + np.array([0.02, 0.05, 0.055], dtype=np.float32)
            col = col * (1.0 - 0.20 * vein[..., None]) + jade_vein * (0.20 * vein[..., None])

            # Warm ember bounce reflection on the dark stone knuckles!
            if r.role == "stone_knuckle":
                col += np.array([0.24, 0.04, 0.02], dtype=np.float32) * (0.5 + 0.5 * n_org[..., None])

            # Fierce glowing crimson-red slanted titan eyes & notched inverted-V mouth slit on front of head mask!
            if r.role == "stone_head_mask":
                du_l = (u - 0.420) / 0.064
                dv_l = ((v - 0.54) + 0.18 * (u - 0.420)) / 0.042
                eye_l = 1.0 - smoothstep(0.50, 0.94, np.sqrt(du_l ** 2 + dv_l ** 2))

                du_r = (u - 0.580) / 0.064
                dv_r = ((v - 0.54) - 0.18 * (u - 0.580)) / 0.042
                eye_r = 1.0 - smoothstep(0.50, 0.94, np.sqrt(du_r ** 2 + dv_r ** 2))

                eyes = np.clip(eye_l + eye_r, 0.0, 1.0)
                eye_hot = np.clip(
                    (1.0 - smoothstep(0.12, 0.50, np.sqrt(du_l ** 2 + dv_l ** 2)))
                    + (1.0 - smoothstep(0.12, 0.50, np.sqrt(du_r ** 2 + dv_r ** 2))),
                    0.0, 1.0,
                )
                # Sharp dark inverted-V mouth notch below nose (u ~ 0.50, v ~ 0.28)
                notch = (1.0 - smoothstep(0.014, 0.036, np.abs(u - 0.50))) * (1.0 - smoothstep(0.16, 0.34, v))
                col = col * (1.0 - 0.92 * notch[..., None])
                col = col * (1.0 - eyes[..., None]) + eye_red * eyes[..., None]
                col = col * (1.0 - 0.65 * eye_hot[..., None]) + np.array([1.0, 0.72, 0.70], dtype=np.float32) * (0.65 * eye_hot[..., None])
                emissive[y0:y1, x0:x1] = np.clip(
                    eye_red * (0.95 * eyes[..., None]) + np.array([1.0, 0.65, 0.60], dtype=np.float32) * (0.75 * eye_hot[..., None]),
                    0.0, 1.0,
                )

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.42 if r.role in ("stone_head_mask", "stone_horn", "stone_hoof") else 0.58
            metal[y0:y1, x0:x1] = 0.22 if r.role in ("stone_head_mask", "stone_horn") else 0.06
            ao[y0:y1, x0:x1] = 0.64 + 0.36 * n_org
            height[y0:y1, x0:x1] = np.clip(0.42 + 0.24 * n_org - 0.18 * vein, 0.0, 1.0)

        elif r.role == "bandage_wrap":
            # Thickly wrapped layered martial-arts linen hand bandages with subtle fiery crimson rim glow!
            bands = np.abs(np.sin((v * 8.5 + u * 1.4) * math.pi + n_org * 0.6)) ** 0.55
            weave = 0.5 + 0.5 * np.sin(u * 90.0) * np.sin(v * 90.0)
            t_b = np.clip(0.24 + 0.56 * bands + 0.12 * weave + 0.16 * (n_org - 0.5), 0.0, 1.0)
            col = cloth_lo * (1.0 - t_b[..., None]) + cloth_hi * t_b[..., None]
            glow_tint = (1.0 - smoothstep(0.05, 0.34, v)) * 0.45
            col = col * (1.0 - glow_tint[..., None]) + flame_mid * glow_tint[..., None]
            emissive[y0:y1, x0:x1] = flame_mid * (0.35 * glow_tint[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.88
            ao[y0:y1, x0:x1] = 0.54 + 0.46 * bands
            height[y0:y1, x0:x1] = 0.26 + 0.52 * bands + 0.10 * weave

        elif r.role == "cream_sash":
            # Heavy woven cream linen martial-arts obi sash & wind-whipped fluttering banners!
            folds = 0.5 + 0.5 * np.sin(u * 14.0 * math.pi + n_org * 2.2)
            weave = 0.5 + 0.5 * np.sin(u * 85.0) * np.sin(v * 85.0)
            t_c = np.clip(0.26 + 0.46 * folds + 0.14 * weave + 0.18 * (n_org - 0.5), 0.0, 1.0)
            col = cloth_lo * (1.0 - t_c[..., None]) + cloth_hi * t_c[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.88
            ao[y0:y1, x0:x1] = 0.62 + 0.38 * folds
            height[y0:y1, x0:x1] = 0.34 + 0.34 * folds + 0.10 * weave

        elif r.role == "relic_pouch":
            # Plump gathered dark plum-charcoal cloth relic pouches & giant hip sack with radial cloth pleats!
            pleats = 0.5 + 0.5 * np.sin(u * 18.0 * math.pi + n_org * 1.8)
            t_p = np.clip(0.20 + 0.58 * pleats + 0.20 * (n_org - 0.5), 0.0, 1.0)
            col = pouch_lo * (1.0 - t_p[..., None]) + pouch_hi * t_p[..., None]
            if r.name.startswith("pouch_"):
                tie = np.exp(-((v - 0.64) / 0.045) ** 2)
                col = col * (1.0 - 0.65 * tie[..., None]) + rope_hi * (0.65 * tie[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.86
            ao[y0:y1, x0:x1] = 0.52 + 0.48 * pleats
            height[y0:y1, x0:x1] = 0.30 + 0.44 * pleats

        elif r.role == "hemp_rope":
            ply = np.abs(np.sin((u * 3.0 + v * 22.0) * math.pi)) ** 0.65
            col = rope_lo * (1.0 - ply[..., None]) + rope_hi * ply[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.88
            ao[y0:y1, x0:x1] = 0.48 + 0.52 * ply
            height[y0:y1, x0:x1] = 0.26 + 0.54 * ply

        elif r.role == "crimson_flame":
            # Saturated blazing ruby-crimson & molten scarlet martial-arts fist aura fire!
            wisps = 0.5 + 0.5 * np.sin((u * 8.0 - v * 6.0) * math.pi + n_org * 4.5)
            hot_base = 1.0 - smoothstep(0.06, 0.58, v)
            col = (
                flame_tip * smoothstep(0.52, 0.96, v)[..., None]
                + flame_mid * (1.0 - smoothstep(0.52, 0.96, v))[..., None]
            )
            col = col * (1.0 - 0.72 * (hot_base * wisps)[..., None]) + flame_core * (0.72 * hot_base * wisps)[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.32
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.45 + 0.25 * wisps
            emissive[y0:y1, x0:x1] = np.clip(col * (0.78 + 0.32 * hot_base[..., None]), 0.0, 1.0)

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
# Build Single OPAQUE PBR Material (M_KnuckleVesper)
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
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.35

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

    world = bpy.data.worlds.new("Vesper_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.50, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.44)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 185.0, 1.5, (1.0, 0.97, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 120.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 135.0, 1.7, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="vesper_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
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

    im_3q = render_view("matched_3q", (-0.32, -1.84, 0.54), (0.0, 0.0, 0.43), lens=50.0)
    im_front = render_view("front", (0.0, -1.90, 0.44), (0.0, 0.0, 0.43), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.58), (0.0, 0.0, 0.43), lens=50.0)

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
    add_area_light("Shelf_Key",  (-0.5, -1.7, 1.65), (0.0, 0.0, 0.95), 145.0, 1.4, (1.0, 0.98, 0.95))
    add_area_light("Shelf_Fill", ( 1.4, -1.5, 1.35), (0.0, 0.0, 0.95),  90.0, 1.5, (0.94, 0.96, 1.0))
    add_area_light("Shelf_Top",  ( 0.0, -0.3, 1.72), (0.0, 0.0, 0.90),  75.0, 1.6, (1.0, 0.97, 0.92))

    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # 3. Compose 2x5 Proof Sheet (Color Top Row, Rec.709 Luma Bottom Row)
    PAD = 12
    HEADER_H = 74
    LABEL_H = 30
    SIDE_W = 36
    cols = 5
    W_ALL = SIDE_W + cols * PANEL + (cols + 1) * PAD
    H_ALL = HEADER_H + 2 * (LABEL_H + PANEL + PAD) + PAD

    sheet = Image.new("RGB", (W_ALL, H_ALL), (20, 26, 28))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_LOOP_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(24, 34, 38))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(238, 46, 72), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(244, 248, 248), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(188, 206, 210), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (196, 36, 58) if not is_luma else (86, 94, 98)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(248, 248, 250, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(32, 44, 48))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(238, 246, 246), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(68, 92, 98), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(18, 24, 26), outline=(238, 46, 72), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(248, 250, 250), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_knuckle_vesper_mesh()
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=False,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_lights=False,
        export_cameras=False,
    )
    print(f"Exported GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    # Run all 3 mandatory validators
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    print("=== check-sculpt.mjs ===")
    print(cs.stdout.strip())
    if cs.returncode != 0:
        print(cs.stderr, file=sys.stderr)
        sys.exit(cs.returncode)

    cv = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True)
    print("=== check-vendor-mesh.mjs ===")
    print(cv.stdout.strip())
    if cv.returncode != 0:
        print(cv.stderr, file=sys.stderr)
        sys.exit(cv.returncode)

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True,
    )
    print("=== neon_preflight.py ===")
    print(pf.stdout.strip())
    if pf.stderr.strip():
        print(pf.stderr.strip(), file=sys.stderr)
    raw_json = pf.stdout[pf.stdout.index("{"):]
    preflight_data = json.loads(raw_json)
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Write metrics.json from re-imported GLB metrics
    tri_count = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": glb_path.stat().st_size,
        "check_sculpt_mjs": {
            "exit_code": cs.returncode,
            "stdout": [line for line in cs.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv.returncode,
            "stdout": [line for line in cv.stdout.strip().splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_loop_triangles": ORIGINAL_LOOP_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round(100.0 * (1.0 - tri_count / ORIGINAL_LOOP_TRIS), 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_data.get("all_passed", False):
        print("ERROR: neon_preflight.py failed one or more checks!", file=sys.stderr)
        sys.exit(2)

    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
