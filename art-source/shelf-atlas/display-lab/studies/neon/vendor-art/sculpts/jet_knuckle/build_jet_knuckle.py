#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dahl Ironbloom (jet_knuckle, Gallery #76, Heroes)
Heavy jet-powered brawler hero with cropped orange bomber jacket, white mohawk,
cobalt horned face, hydraulic jet-knuckle gauntlet with glowing cyan energy rings
and triple plasma thrusters, and claw-toed combat boots.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for jet_knuckle:
  - Target budget: ~2,400-3,800 tris (vs 9,159 raw tris in loop.glb = ~61%+ reduction)
  - 1 OPAQUE PBR material (M_JetKnuckle), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "jet_knuckle"
  - Extras: {"model": "jet_knuckle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jet_knuckle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/jet_knuckle.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "jet_knuckle"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_JetKnuckle"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 9159
ORIGINAL_DIMS_BLENDER = [0.8773, 0.3897, 1.0]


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
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.58,
                 ref_up=None, profile_fn=None):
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

        def eval_ring(center_pt, ni, bi, r_base, t_along, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                pm = profile_fn(th, t_along) if profile_fn is not None else 1.0
                rm = r_base * cap_mult * pm
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.90))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.46), n_s, b_s, r_s, 0.0, 0.72))

        for i in range(n_pts):
            t_along = i / max(1, n_pts - 1)
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], t_along, 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.46), n_e, b_e, r_e, 1.0, 0.72))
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

    def add_box(self, name: str, role: str, center, dims_xyz, rot_euler, rect: AtlasRect, taper_top: float = 1.0):
        """Crisp flat-shaded armored box / pad / pocket / sole with clean 3x2 non-overlapping UV net."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = dims_xyz[0] * 0.5, dims_xyz[1] * 0.5, dims_xyz[2] * 0.5
        t = taper_top
        corners = [
            (-hx * t, -hy * t, +hz), (+hx * t, -hy * t, +hz),
            (+hx * t, +hy * t, +hz), (-hx * t, +hy * t, +hz),
            (-hx, -hy, -hz), (+hx, -hy, -hz),
            (+hx, +hy, -hz), (-hx, +hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (0, 4, 5, 1),  # front (-Y)
            (2, 6, 7, 3),  # back (+Y)
            (1, 5, 6, 2),  # right (+X)
            (3, 7, 4, 0),  # left (-X)
            (3, 0, 1, 2),  # top (+Z)
            (4, 7, 6, 5),  # bot (-Z)
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Dahl Ironbloom (jet_knuckle) Sculpt + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_jet_knuckle_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Zero Overlaps, High Texel Density on Hero Face & Gear!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Cobalt Alien Face, Mohawk, Horns, Bomber Jacket & Collar
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Gunmetal Hydraulic Gauntlets, Thrusters, Plasma Flames, Energy Rings
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Matte Black Bodysuit, Tactical Cargo Pants, Pockets, Combat Boots
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Orange Kneepads, Boot Soles & Claws, Striped Shoulders, Blue Hands
    # =========================================================================

    # --- TOP-LEFT: Hero Face, Hair, Horns, Orange Bomber Jacket & Cream Shearling Collar ---
    r_head = reg(AtlasRect("head", "alien_face", 0.010, 0.720, 0.280, 0.990))
    r_neck = reg(AtlasRect("neck", "cobalt_skin", 0.290, 0.870, 0.380, 0.990))
    r_collar = reg(AtlasRect("collar_fleece", "shearling", 0.290, 0.720, 0.492, 0.860))
    r_horn_l = reg(AtlasRect("horn_l", "horn_navy", 0.390, 0.870, 0.438, 0.990))
    r_horn_r = reg(AtlasRect("horn_r", "horn_navy", 0.444, 0.870, 0.492, 0.990))

    mohawk_rects = build_grid_rects("mohawk", "white_hair", 4, cols=4, rows=1,
                                    u0=0.010, v0=0.610, u1=0.250, v1=0.710, pad=0.003)
    for r in mohawk_rects:
        atlas.append(r)

    jacket_rects = build_grid_rects("jacket", "orange_jacket", 6, cols=3, rows=2,
                                    u0=0.258, v0=0.508, u1=0.492, v1=0.710, pad=0.003)
    for r in jacket_rects:
        atlas.append(r)
    r_sleeve_l = reg(AtlasRect("sleeve_l", "orange_jacket", 0.010, 0.508, 0.125, 0.602))
    r_sleeve_r = reg(AtlasRect("sleeve_r", "orange_jacket", 0.132, 0.508, 0.250, 0.602))

    # --- TOP-RIGHT: Hydraulic Jet-Knuckle Gauntlets, Thrusters, Cyan Flames & Energy Rings ---
    r_gaunt_l = reg(AtlasRect("gauntlet_l", "gunmetal_mech", 0.508, 0.760, 0.745, 0.990))
    r_gaunt_r = reg(AtlasRect("gauntlet_r", "gunmetal_mech", 0.755, 0.760, 0.990, 0.990))
    r_fist_l = reg(AtlasRect("fist_l", "armored_fist", 0.508, 0.625, 0.655, 0.750))
    thr_rects = build_grid_rects("thruster", "gunmetal_mech", 3, cols=3, rows=1,
                                 u0=0.662, v0=0.635, u1=0.990, v1=0.750, pad=0.004)
    for r in thr_rects:
        atlas.append(r)
    flame_rects = build_grid_rects("flame", "plasma_cyan", 3, cols=3, rows=1,
                                   u0=0.508, v0=0.510, u1=0.745, v1=0.618, pad=0.004)
    for r in flame_rects:
        atlas.append(r)
    ring_rects = build_grid_rects("ering", "plasma_ring", 2, cols=2, rows=1,
                                  u0=0.755, v0=0.510, u1=0.990, v1=0.625, pad=0.004)
    for r in ring_rects:
        atlas.append(r)

    # --- BOT-LEFT: Matte Black Bodysuit, Tactical Cargo Pants, Pockets, Combat Boots ---
    r_torso = reg(AtlasRect("bodysuit_torso", "black_suit", 0.010, 0.280, 0.200, 0.492))
    r_chest = reg(AtlasRect("chest_sculpt", "black_suit", 0.208, 0.360, 0.345, 0.492))
    r_pelvis = reg(AtlasRect("pelvis", "cargo_pants", 0.352, 0.360, 0.492, 0.492))
    r_leg_l = reg(AtlasRect("leg_l", "cargo_pants", 0.010, 0.010, 0.155, 0.270))
    r_leg_r = reg(AtlasRect("leg_r", "cargo_pants", 0.162, 0.010, 0.308, 0.270))
    r_boot_l = reg(AtlasRect("boot_l", "combat_boot", 0.315, 0.145, 0.492, 0.350))
    r_boot_r = reg(AtlasRect("boot_r", "combat_boot", 0.315, 0.010, 0.492, 0.138))
    r_pock_l = reg(AtlasRect("pocket_l", "cargo_pants", 0.208, 0.280, 0.275, 0.352))
    r_pock_r = reg(AtlasRect("pocket_r", "cargo_pants", 0.280, 0.280, 0.345, 0.352))

    # --- BOT-RIGHT: Orange Armor (Kneepads, Boot Soles, 6 Boot Claws), Striped Shoulders & Blue Hand ---
    r_sh_l = reg(AtlasRect("shoulder_l", "striped_shoulder", 0.508, 0.340, 0.655, 0.492))
    r_sh_r = reg(AtlasRect("shoulder_r", "striped_shoulder", 0.665, 0.340, 0.812, 0.492))
    r_knee_l = reg(AtlasRect("kneepad_l", "orange_armor", 0.822, 0.415, 0.990, 0.492))
    r_knee_r = reg(AtlasRect("kneepad_r", "orange_armor", 0.822, 0.335, 0.990, 0.408))
    r_sole_l = reg(AtlasRect("sole_l", "orange_armor", 0.508, 0.220, 0.655, 0.330))
    r_sole_r = reg(AtlasRect("sole_r", "orange_armor", 0.665, 0.220, 0.812, 0.330))
    claw_rects = build_grid_rects("bclaw", "orange_armor", 6, cols=6, rows=1,
                                  u0=0.508, v0=0.115, u1=0.990, v1=0.210, pad=0.003)
    for r in claw_rects:
        atlas.append(r)
    hand_rects = build_grid_rects("rhand", "cobalt_skin", 5, cols=5, rows=1,
                                  u0=0.508, v0=0.010, u1=0.990, v1=0.105, pad=0.004)
    for r in hand_rects:
        atlas.append(r)

    # =========================================================================
    # 1. ALIEN BRAWLER HEAD, CURVED NAVY HORNS & TALL SPIKY SNOW-WHITE MOHAWK
    #    Tall heroic proportions (~0.87 W x 0.39 D x 1.00 H matching loop.glb!)
    # =========================================================================
    head_ctr = Vector((0.020, -0.018, 0.895))
    mb.add_sphere("head", "alien_face", head_ctr, 0.068, segs=12, rings=8, rect=r_head,
                  scale_xyz=(0.92, 0.98, 1.10), rot_euler=(math.radians(-4), math.radians(-5), math.radians(-6)))

    mb.add_tube("neck", "cobalt_skin", [(0.008, -0.008, 0.775), (0.016, -0.015, 0.848)],
                [0.042, 0.034], segs=7, rect=r_neck, cap_scale=0.50)

    # Twin curved dark navy-indigo alien horns sweeping up-outward from temples!
    mb.add_tube("horn_l", "horn_navy", [
        (-0.028, -0.014, 0.924), (-0.064, -0.010, 0.942), (-0.078, 0.000, 0.982),
    ], [0.017, 0.013, 0.005], segs=6, rect=r_horn_l, cap_scale=0.50)

    mb.add_tube("horn_r", "horn_navy", [
        (0.066, -0.022, 0.932), (0.092, -0.014, 0.960), (0.094, 0.000, 1.000),
    ], [0.017, 0.013, 0.005], segs=6, rect=r_horn_r, cap_scale=0.50)

    # Bold Tall Spiky Swept-Back Snow-White Mohawk Crest rising to Z = 1.045!
    mohawk_tufts = [
        ([(0.020, -0.048, 0.948), (0.010, -0.024, 1.006), (-0.012, 0.008, 1.046)], [0.034, 0.032, 0.010], (0.62, 1.38)),
        ([(0.016, -0.008, 0.954), (-0.002, 0.022, 1.008), (-0.024, 0.056, 1.036)], [0.032, 0.028, 0.010], (0.60, 1.32)),
        ([(0.012,  0.024, 0.936), (-0.006, 0.060, 0.980), (-0.026, 0.094, 0.998)], [0.028, 0.024, 0.008], (0.58, 1.25)),
        ([(0.010,  0.038, 0.898), ( 0.000, 0.076, 0.928), (-0.012, 0.104, 0.938)], [0.024, 0.018, 0.007], (0.62, 1.15)),
    ]
    for i, (mpts, mrads, msab) in enumerate(mohawk_tufts):
        mb.add_tube(f"mohawk_{i}", "white_hair", mpts, mrads, segs=6, rect=mohawk_rects[i],
                    scale_ab=msab, cap_scale=0.48, ref_up=(1.0, 0.0, 0.0))

    # =========================================================================
    # 2. SLEEK ATHLETIC BODYSUIT, CROPPED ORANGE BOMBER JACKET & CREAM COLLAR
    # =========================================================================
    torso_pts = [
        (-0.012, 0.006, 0.515),  # pelvis/hip top
        (-0.010, 0.004, 0.598),  # sleek cinched athletic hourglass waist
        (-0.004, 0.000, 0.690),  # strong athletic ribcage
        ( 0.004, 0.004, 0.778),  # broad heroic shoulders
    ]
    torso_rads = [0.096, 0.070, 0.104, 0.112]
    mb.add_tube("bodysuit_torso", "black_suit", torso_pts, torso_rads, segs=10, rect=r_torso,
                scale_ab=(0.74, 1.22), cap_scale=0.50, ref_up=(0.0, 1.0, 0.0))

    mb.add_sphere("chest_sculpt", "black_suit", (-0.004, -0.052, 0.706), 0.078, segs=8, rings=5,
                  rect=r_chest, scale_xyz=(1.22, 0.70, 0.74))

    # Fluffy Cream-White Shearling Collar wrapping plushly around the bomber neckline!
    collar_pts = [
        (-0.068, -0.074, 0.775),
        (-0.104, -0.030, 0.806),
        (-0.082,  0.054, 0.822),
        ( 0.004,  0.084, 0.828),
        ( 0.092,  0.050, 0.818),
        ( 0.112, -0.024, 0.796),
        ( 0.078, -0.070, 0.770),
    ]
    collar_rads = [0.026, 0.032, 0.034, 0.033, 0.034, 0.032, 0.026]
    mb.add_tube("collar_fleece", "shearling", collar_pts, collar_rads, segs=6, rect=r_collar, cap_scale=0.52)

    # Cropped Safety-Orange Bomber Jacket (sleeker fitted waist hem + open chest + flap pocket!)
    mb.add_tube("jacket_front_l", "orange_jacket", [
        (-0.084, -0.066, 0.642), (-0.098, -0.064, 0.704), (-0.098, -0.044, 0.766),
    ], [0.034, 0.042, 0.042], segs=6, rect=jacket_rects[0], scale_ab=(0.68, 1.15), cap_scale=0.50)

    mb.add_tube("jacket_front_r", "orange_jacket", [
        (0.076, -0.070, 0.638), (0.092, -0.068, 0.700), (0.098, -0.046, 0.762),
    ], [0.036, 0.044, 0.042], segs=6, rect=jacket_rects[1], scale_ab=(0.68, 1.15), cap_scale=0.50)

    mb.add_box("jacket_pocket_r", "orange_jacket", (0.084, -0.096, 0.678), (0.058, 0.026, 0.062),
               (0.0, 0.0, math.radians(-16)), jacket_rects[2])

    mb.add_tube("jacket_back", "orange_jacket", [
        (-0.006, 0.030, 0.648), (0.000, 0.034, 0.714), (0.006, 0.030, 0.776),
    ], [0.106, 0.122, 0.120], segs=9, rect=jacket_rects[3], scale_ab=(0.72, 1.22), cap_scale=0.45, ref_up=(0.0, 1.0, 0.0))

    mb.add_sphere("jacket_side_l", "orange_jacket", (-0.114, -0.006, 0.698), 0.060, segs=7, rings=4,
                  rect=jacket_rects[4], scale_xyz=(0.80, 1.02, 1.02))
    mb.add_sphere("jacket_side_r", "orange_jacket", ( 0.114, -0.006, 0.692), 0.060, segs=7, rings=4,
                  rect=jacket_rects[5], scale_xyz=(0.80, 1.02, 1.02))

    # =========================================================================
    # 3. HERO LEFT ARM (-X): MASSIVE JET-KNUCKLE GAUNTLET, TRIPLE PLASMA
    #    THRUSTERS & TWIN GLOWING CYAN ENERGY RINGS! (Tighter X span for H=1.00!)
    # =========================================================================
    mb.add_tube("shoulder_l", "striped_shoulder", [
        (-0.120, -0.004, 0.758), (-0.180, -0.010, 0.728), (-0.218, -0.016, 0.698),
    ], [0.058, 0.054, 0.050], segs=7, rect=r_sh_l, cap_scale=0.52)

    mb.add_tube("sleeve_l", "orange_jacket", [
        (-0.198, -0.014, 0.710), (-0.252, -0.022, 0.690), (-0.288, -0.034, 0.720),
    ], [0.062, 0.066, 0.060], segs=7, rect=r_sleeve_l, cap_scale=0.52)

    gaunt_l_start = Vector((-0.348, -0.034, 0.752))
    gaunt_l_mid   = Vector((-0.278, -0.084, 0.802))
    gaunt_l_end   = Vector((-0.208, -0.128, 0.842))
    gaunt_l_dir   = (gaunt_l_end - gaunt_l_start).normalized()
    gaunt_l_quat  = Vector((0.0, 0.0, 1.0)).rotation_difference(gaunt_l_dir)

    mb.add_tube("gauntlet_l", "gunmetal_mech", [gaunt_l_start, gaunt_l_mid, gaunt_l_end],
                [0.082, 0.088, 0.080], segs=9, rect=r_gaunt_l, scale_ab=(1.04, 0.94), cap_scale=0.45)

    fist_ctr = gaunt_l_end + gaunt_l_dir * 0.044
    mb.add_sphere("fist_l", "armored_fist", fist_ctr, 0.070, segs=9, rings=5, rect=r_fist_l,
                  scale_xyz=(0.95, 1.12, 0.98), rot_euler=gaunt_l_quat.to_euler())

    thr_axis = (-gaunt_l_dir).normalized()
    thr_up = Vector((0.0, 0.0, 1.0))
    thr_up = (thr_up - thr_axis * thr_up.dot(thr_axis)).normalized()
    thr_offsets = [thr_up * 0.052, Vector((0.0, 0.0, 0.0)), -thr_up * 0.052]
    for i, off in enumerate(thr_offsets):
        p_in = gaunt_l_start - thr_axis * 0.024 + off
        p_out = gaunt_l_start + thr_axis * 0.050 + off
        mb.add_tube(f"thruster_{i}", "gunmetal_mech", [p_in, p_out], [0.028, 0.024],
                    segs=7, rect=thr_rects[i], cap_scale=0.45)
        f_base = p_out - thr_axis * 0.012
        f_mid = p_out + thr_axis * 0.038
        f_tip = p_out + thr_axis * 0.092
        mb.add_tube(f"flame_{i}", "plasma_cyan", [f_base, f_mid, f_tip], [0.020, 0.014, 0.004],
                    segs=5, rect=flame_rects[i], cap_scale=0.45)

    for i, frac in enumerate([0.45, 0.82]):
        rc = gaunt_l_start.lerp(gaunt_l_end, frac)
        mb.add_torus(f"energy_ring_{i}", "plasma_ring", rc,
                     major_r=0.096, minor_r=0.012, segs_u=12, segs_v=5,
                     rect=ring_rects[i], rot_euler=gaunt_l_quat.to_euler(), scale_xyz=(0.92, 1.24, 1.0))

    # =========================================================================
    # 4. RIGHT TAUNTING ARM (+X): STRIPED SHOULDER, ORANGE BOMBER SLEEVE,
    #    HYDRAULIC GAUNTLET & BECKONING COBALT HAND!
    # =========================================================================
    mb.add_tube("shoulder_r", "striped_shoulder", [
        (0.118, -0.004, 0.750), (0.175, -0.010, 0.715), (0.212, -0.020, 0.680),
    ], [0.056, 0.052, 0.048], segs=7, rect=r_sh_r, cap_scale=0.52)

    mb.add_tube("sleeve_r", "orange_jacket", [
        (0.190, -0.014, 0.700), (0.236, -0.030, 0.658), (0.278, -0.048, 0.652),
    ], [0.060, 0.066, 0.058], segs=7, rect=r_sleeve_r, cap_scale=0.52)

    mb.add_tube("gauntlet_r", "gunmetal_mech", [
        (0.268, -0.045, 0.652), (0.322, -0.070, 0.686), (0.372, -0.092, 0.728),
    ], [0.058, 0.056, 0.048], segs=7, rect=r_gaunt_r, cap_scale=0.48)

    mb.add_sphere("palm_r", "cobalt_skin", (0.384, -0.098, 0.746), 0.040, segs=7, rings=4,
                  rect=hand_rects[0], scale_xyz=(1.04, 0.85, 1.14))
    mb.add_tube("finger_point_r", "cobalt_skin", [
        (0.386, -0.102, 0.770), (0.384, -0.104, 0.814), (0.374, -0.100, 0.856),
    ], [0.013, 0.011, 0.007], segs=5, rect=hand_rects[1], cap_scale=0.52)
    mb.add_tube("thumb_r", "cobalt_skin", [
        (0.405, -0.100, 0.754), (0.432, -0.102, 0.774), (0.452, -0.100, 0.786),
    ], [0.014, 0.011, 0.007], segs=5, rect=hand_rects[2], cap_scale=0.52)
    mb.add_tube("finger_curl1_r", "cobalt_skin", [
        (0.368, -0.110, 0.766), (0.358, -0.128, 0.792), (0.370, -0.124, 0.806),
    ], [0.012, 0.010, 0.007], segs=5, rect=hand_rects[3], cap_scale=0.52)
    mb.add_tube("finger_curl2_r", "cobalt_skin", [
        (0.358, -0.104, 0.750), (0.348, -0.120, 0.770), (0.362, -0.116, 0.782),
    ], [0.011, 0.009, 0.006], segs=5, rect=hand_rects[4], cap_scale=0.52)

    # =========================================================================
    # 5. TALL ATHLETIC POWER-STANCE CARGO PANTS, ORANGE KNEEPADS & CLAW BOOTS
    # =========================================================================
    mb.add_sphere("pelvis", "cargo_pants", (-0.010, 0.006, 0.502), 0.108, segs=9, rings=5,
                  rect=r_pelvis, scale_xyz=(1.20, 0.86, 0.80))

    # Longer, stronger athletic cargo legs matching jet_knuckle.jpg & loop.glb!
    leg_l_pts = [
        (-0.066,  0.004, 0.498),
        (-0.130, -0.014, 0.402),
        (-0.174, -0.026, 0.304),
        (-0.218, -0.002, 0.198),
        (-0.264,  0.012, 0.100),
    ]
    mb.add_tube("leg_l", "cargo_pants", leg_l_pts, [0.098, 0.096, 0.078, 0.084, 0.054],
                segs=8, rect=r_leg_l, cap_scale=0.50)

    leg_r_pts = [
        (0.048,  0.004, 0.495),
        (0.122, -0.010, 0.396),
        (0.172, -0.020, 0.298),
        (0.214,  0.004, 0.194),
        (0.256,  0.016, 0.098),
    ]
    mb.add_tube("leg_r", "cargo_pants", leg_r_pts, [0.098, 0.096, 0.078, 0.084, 0.054],
                segs=8, rect=r_leg_r, cap_scale=0.50)

    mb.add_box("pocket_l", "cargo_pants", (-0.184, -0.012, 0.422), (0.046, 0.092, 0.116),
               (0.0, math.radians(-20), math.radians(10)), r_pock_l, taper_top=0.92)
    mb.add_box("pocket_r", "cargo_pants", ( 0.176, -0.008, 0.415), (0.046, 0.092, 0.116),
               (0.0, math.radians( 20), math.radians(-10)), r_pock_r, taper_top=0.92)

    mb.add_box("kneepad_l", "orange_armor", (-0.188, -0.092, 0.312), (0.078, 0.040, 0.096),
               (math.radians(10), math.radians(-14), math.radians(16)), r_knee_l, taper_top=0.84)
    mb.add_box("kneepad_r", "orange_armor", ( 0.186, -0.086, 0.305), (0.078, 0.040, 0.096),
               (math.radians(10), math.radians( 14), math.radians(-16)), r_knee_r, taper_top=0.84)

    # Heavy Fitted Combat Boots + Sleek Lugged Orange Soles + 3 Snugly Anchored Orange Toe Claws!
    c_idx = 0
    for side, sfx, r_bt, r_sl, bx, by, yaw_deg in [
        (-1, "l", r_boot_l, r_sole_l, -0.278, -0.022,  18.0),
        (+1, "r", r_boot_r, r_sole_r,  0.272, -0.016, -20.0),
    ]:
        yaw = math.radians(yaw_deg)
        cy_v, sy_v = math.cos(yaw), math.sin(yaw)
        fwd = Vector((sy_v, -cy_v, 0.0)).normalized()
        right = Vector((cy_v, sy_v, 0.0)).normalized()

        boot_base = Vector((bx, by, 0.0))
        # Tall charcoal armored combat boot shaft + chunky toe box
        mb.add_tube(f"boot_{sfx}", "combat_boot", [
            boot_base - fwd * 0.032 + Vector((0, 0, 0.145)),
            boot_base - fwd * 0.018 + Vector((0, 0, 0.076)),
            boot_base + fwd * 0.046 + Vector((0, 0, 0.054)),
        ], [0.056, 0.062, 0.056], segs=8, rect=r_bt, scale_ab=(1.04, 0.88), cap_scale=0.45)

        # Fitted bright safety-orange lugged rubber boot sole resting cleanly on Z = 0.0!
        sole_ctr = boot_base + fwd * 0.014 + Vector((0, 0, 0.016))
        mb.add_box(f"sole_{sfx}", "orange_armor", sole_ctr,
                   (0.104, 0.176, 0.032), (0.0, 0.0, yaw), r_sl, taper_top=0.92)

        # 3 Bold Safety-Orange Armored Toe Claws anchored deeply into both boot toe & sole (guaranteed contact!)
        toe_ctr = boot_base + fwd * 0.068
        for k, lat_off in enumerate([-0.028, 0.0, +0.028]):
            p0 = toe_ctr + right * lat_off - fwd * 0.022 + Vector((0, 0, 0.074))
            p1 = toe_ctr + right * lat_off + fwd * 0.018 + Vector((0, 0, 0.052))
            p2 = toe_ctr + right * lat_off + fwd * 0.024 + Vector((0, 0, 0.014))
            mb.add_tube(f"boot_claw_{sfx}_{k}", "orange_armor", [p0, p1, p2],
                        [0.013, 0.014, 0.011], segs=5, rect=claw_rects[c_idx], cap_scale=0.45)
            c_idx += 1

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
#   - Expressive Cobalt-Blue Alien Face (fiery orange cat eyes, white cheek war-paint, sharp fang grin)
#   - Fluffy cream shearling collar, vibrant safety-orange puffer bomber jacket, matte black bodysuit
#   - Brushed gunmetal hydraulic gauntlets, glowing electric-cyan plasma flames & shockwave rings
#   - Tactical charcoal cargo pants, riveted orange kneepads, charcoal & orange claw boots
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

    alb = np.full((H, W, 3), 0.25, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.65
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    COBALT_MID = np.array([0.23, 0.34, 0.58], dtype=np.float32)
    COBALT_DARK = np.array([0.13, 0.19, 0.36], dtype=np.float32)
    BOMBER_ORG = np.array([0.92, 0.36, 0.05], dtype=np.float32)
    BOMBER_DARK = np.array([0.64, 0.21, 0.03], dtype=np.float32)
    CREAM_FLEECE = np.array([0.92, 0.88, 0.80], dtype=np.float32)
    GUNMETAL_DARK = np.array([0.18, 0.20, 0.23], dtype=np.float32)
    GUNMETAL_HI = np.array([0.46, 0.49, 0.54], dtype=np.float32)
    BRONZE_PISTON = np.array([0.62, 0.48, 0.30], dtype=np.float32)
    CYAN_CORE = np.array([0.82, 0.96, 1.00], dtype=np.float32)
    CYAN_GLOW = np.array([0.14, 0.62, 1.00], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "alien_face":
            # Expressive Dahl Ironbloom cobalt-blue alien face (u=0.5 is direct front -Y!)
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)  # -1 at front
            sz = np.cos(phi)

            n_sk = _smooth_noise_2d(lu, lv, seed=101, freq_u=8.0, freq_v=8.0, octaves=3)
            # Soft cobalt skin shading (brighter cheekbones/bridge, slightly deeper jaw/temples)
            t_sh = np.clip(0.50 + 0.35 * (-sy) + 0.15 * n_sk, 0.0, 1.0)
            col = COBALT_DARK[None, None, :] * (1.0 - t_sh[:, :, None]) + COBALT_MID[None, None, :] * t_sh[:, :, None]

            front_m = (sy < -0.35).astype(np.float32)

            # 1. FIERY GLOWING ORANGE SLANTED ALIEN EYES + BLACK EYELINER + DARK SLIT PUPILS!
            eye_glow_tot = np.zeros_like(lu, dtype=np.float32)
            for sgn in (-1.0, +1.0):
                ex = (sx - sgn * 0.34)
                ez = (sz - 0.06)
                # Fierce upward outer slant (cat-eye angle ~22 deg)
                ang = sgn * math.radians(22.0)
                rx = ex * math.cos(ang) + ez * math.sin(ang)
                rz = -ex * math.sin(ang) + ez * math.cos(ang)
                # Almond eye outline (black lash border + fiery amber-orange iris + dark slit pupil)
                d_lash = (rx / 0.23) ** 2 + (rz / 0.12) ** 2
                d_iris = (rx / 0.185) ** 2 + (rz / 0.085) ** 2
                d_pupil = (rx / 0.042) ** 2 + (rz / 0.072) ** 2

                m_lash = np.clip((1.0 - d_lash) * 22.0, 0.0, 1.0) * front_m
                m_iris = np.clip((1.0 - d_iris) * 26.0, 0.0, 1.0) * front_m
                m_pupil = np.clip((1.0 - d_pupil) * 26.0, 0.0, 1.0) * front_m

                col = col * (1.0 - m_lash[:, :, None]) + np.array([0.04, 0.04, 0.06]) * m_lash[:, :, None]
                iris_c = np.array([1.00, 0.48, 0.04], dtype=np.float32)
                col = col * (1.0 - m_iris[:, :, None]) + iris_c[None, None, :] * m_iris[:, :, None]
                col = col * (1.0 - 0.90 * m_pupil[:, :, None])
                np.maximum(eye_glow_tot, m_iris * (1.0 - m_pupil), out=eye_glow_tot)

            # 2. TWO CRISP WHITE WAR-PAINT STRIPES SWEEPING ACROSS EACH CHEEK!
            for sgn in (-1.0, +1.0):
                in_cheek = (sgn * sx > 0.24) & (sgn * sx < 0.82) & (sy < -0.10)
                # Upper & lower crisp diagonal cheek war-paint bands
                for z_off in (-0.16, -0.27):
                    line_z = z_off + 0.24 * (sgn * sx - 0.35)
                    band = np.clip((0.036 - np.abs(sz - line_z)) * 45.0, 0.0, 1.0) * in_cheek.astype(np.float32)
                    col = col * (1.0 - 0.92 * band[:, :, None]) + np.array([0.96, 0.97, 1.00]) * (0.92 * band[:, :, None])

            # 3. MISCHIEVOUS WIDE TOOTHY GRIN (dark mouth + crisp white upper teeth!)
            mouth_arch = -0.34 + 0.52 * (sx * sx)
            in_mouth = (np.abs(sx) < 0.38) & (sz > mouth_arch - 0.12) & (sz < mouth_arch + 0.05) & (sy < -0.55)
            mouth_m = in_mouth.astype(np.float32)
            col = col * (1.0 - 0.90 * mouth_m[:, :, None]) + np.array([0.14, 0.04, 0.08]) * (0.90 * mouth_m[:, :, None])
            # White teeth along upper grin edge
            in_teeth = (np.abs(sx) < 0.34) & (sz > mouth_arch - 0.025) & (sz < mouth_arch + 0.042) & (sy < -0.55)
            teeth_m = in_teeth.astype(np.float32)
            col = col * (1.0 - 0.92 * teeth_m[:, :, None]) + np.array([0.96, 0.96, 0.98]) * (0.92 * teeth_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.32 * eye_glow_tot, 0.12, 0.55)
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(np.array([1.00, 0.45, 0.03])[None, None, :] * (0.80 * eye_glow_tot[:, :, None]), 0.0, 0.95)

        elif rect.role == "cobalt_skin":
            n_s = _smooth_noise_2d(lu, lv, seed=150 + idx, freq_u=6.0, freq_v=6.0, octaves=2)
            col = COBALT_DARK[None, None, :] * (0.35 + 0.20 * (1.0 - n_s[:, :, None])) + COBALT_MID[None, None, :] * (0.65 + 0.20 * n_s[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.48
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "striped_shoulder":
            # Cobalt-blue upper arm with 2 bold white racing stripes (signature jet_knuckle.jpg detail!)
            stripe1 = np.exp(-(((lv - 0.38) / 0.085) ** 2))
            stripe2 = np.exp(-(((lv - 0.62) / 0.065) ** 2))
            st_m = np.clip((np.maximum(stripe1, stripe2) - 0.35) * 3.0, 0.0, 1.0)
            col = COBALT_MID[None, None, :] * (1.0 - st_m[:, :, None]) + np.array([0.96, 0.97, 0.99]) * st_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.45
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "horn_navy":
            # Deep glossy navy-indigo ridged demon horns
            rings = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 9.0)
            col = np.array([0.08, 0.12, 0.26], dtype=np.float32)[None, None, :] * (0.75 + 0.45 * rings[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * rings, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.26
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(rings, strength=2.4)

        elif rect.role == "white_hair":
            # Crisp snow-white swept-back spiky mohawk strands
            strands = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 18.0 + 0.35 * _smooth_noise_2d(lu, lv, seed=210 + idx, freq_u=6.0, freq_v=4.0)))
            col = np.array([0.82, 0.85, 0.90])[None, None, :] * (1.0 - strands[:, :, None]) + np.array([0.98, 0.99, 1.00])[None, None, :] * strands[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * strands, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.54
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(strands, strength=2.6)

        elif rect.role == "shearling":
            # Plush fluffy cream-white sherpa fleece bomber collar
            fluff = _smooth_noise_2d(lu, lv, seed=301, freq_u=22.0, freq_v=14.0, octaves=3)
            c_lo = np.array([0.74, 0.69, 0.61], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - fluff[:, :, None]) + CREAM_FLEECE[None, None, :] * fluff[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * fluff, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.92
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(fluff, strength=3.6)

        elif rect.role == "orange_jacket":
            # Vibrant cropped safety-orange puffer/bomber jacket with subtle quilted folds & zipper/stitching!
            folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 5.0 + 0.45 * _smooth_noise_2d(lu, lv, seed=400 + idx, freq_u=5.0, freq_v=5.0)))
            col = BOMBER_DARK[None, None, :] * (0.32 * (1.0 - folds[:, :, None])) + BOMBER_ORG[None, None, :] * (0.68 + 0.32 * folds[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * folds, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.10 * folds, 0.32, 0.54)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(folds, strength=2.2)

        elif rect.role == "orange_armor":
            # Crisp glossy/semi-matte safety-orange kneepads, boot soles & boot toe claws with metallic rivets!
            n_a = _smooth_noise_2d(lu, lv, seed=500 + idx, freq_u=8.0, freq_v=8.0, octaves=2)
            col = BOMBER_ORG[None, None, :] * (0.90 + 0.14 * n_a[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.38
            orm[y0:y1, x0:x1, 2] = 0.12
            nrm[y0:y1, x0:x1] = _height_to_normal(n_a, strength=1.2)

        elif rect.role in ("black_suit", "cargo_pants", "combat_boot"):
            # Sleek matte charcoal-black bodysuit, tactical ribbed cargo fabric & heavy armored boots!
            n_f = _smooth_noise_2d(lu, lv, seed=600 + idx, freq_u=12.0, freq_v=14.0, octaves=3)
            if rect.role == "black_suit":
                c0, c1, rgh, met = np.array([0.07, 0.07, 0.09]), np.array([0.14, 0.15, 0.18]), 0.42, 0.06
            elif rect.role == "cargo_pants":
                # Subtle tactical seam/ribbed fold bands along legs
                ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 7.0 + 0.3 * n_f))
                n_f = 0.6 * n_f + 0.4 * ribs
                c0, c1, rgh, met = np.array([0.08, 0.08, 0.10]), np.array([0.19, 0.20, 0.23]), 0.68, 0.04
            else:
                # Heavy dark gunmetal-leather combat boots
                c0, c1, rgh, met = np.array([0.10, 0.10, 0.12]), np.array([0.24, 0.25, 0.28]), 0.44, 0.24
            col = c0[None, None, :] * (1.0 - n_f[:, :, None]) + c1[None, None, :] * n_f[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * n_f, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = rgh
            orm[y0:y1, x0:x1, 2] = met
            nrm[y0:y1, x0:x1] = _height_to_normal(n_f, strength=2.4)

        elif rect.role in ("gunmetal_mech", "armored_fist"):
            # Heavy brushed gunmetal hydraulic gauntlets with bronze hydraulic piston bands & crisp panel lines!
            n_m = _smooth_noise_2d(lu, lv, seed=700 + idx, freq_u=10.0, freq_v=14.0, octaves=3)
            panels = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 5.0)
            piston_band = np.exp(-(((lv - 0.50) / 0.12) ** 2)) * (1.0 if rect.role == "gunmetal_mech" else 0.0)
            col = GUNMETAL_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + GUNMETAL_HI[None, None, :] * n_m[:, :, None]
            if rect.role == "armored_fist":
                # Cobalt armored finger plates framed by dark gunmetal knuckles!
                col = col * 0.55 + COBALT_DARK[None, None, :] * 0.45
            else:
                col = col * (1.0 - 0.58 * piston_band[:, :, None]) + BRONZE_PISTON[None, None, :] * (0.58 * piston_band[:, :, None])
            # Dark panel groove lines
            seam = np.exp(-(((np.mod(lv * 4.0, 1.0) - 0.5) / 0.04) ** 2))
            col = col * (1.0 - 0.35 * seam[:, :, None])
            h = np.clip(0.5 * n_m + 0.5 * panels - 0.3 * seam, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 - 0.25 * seam, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.10 * piston_band, 0.18, 0.42)
            orm[y0:y1, x0:x1, 2] = 0.86
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.2)

        elif rect.role in ("plasma_cyan", "plasma_ring"):
            # Electric bright cyan-white glowing thruster plasma plumes & shockwave energy rings!
            if rect.role == "plasma_cyan":
                # White-hot core at nozzle (lv=0), electric cyan-blue tail toward tip (lv=1)
                t_f = np.clip(lv ** 0.75, 0.0, 1.0)
                col = CYAN_CORE[None, None, :] * (1.0 - t_f[:, :, None]) + CYAN_GLOW[None, None, :] * t_f[:, :, None]
                emi_str = np.clip(1.0 - 0.20 * t_f, 0.70, 1.0)
            else:
                # Vivid electric-blue energy ring with white-hot core highlight
                core = 0.55 + 0.45 * np.sin(2.0 * math.pi * lv)
                col = CYAN_GLOW[None, None, :] * (1.0 - 0.65 * core[:, :, None]) + CYAN_CORE[None, None, :] * (0.65 * core[:, :, None])
                emi_str = np.full_like(lu, 0.96)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col * emi_str[:, :, None], 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_JetKnuckle)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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

    # 3. Normal Map (Non-Color)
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

    # 4. Emissive Map (sRGB — electric cyan plasma jets, energy rings & fiery orange eyes!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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

    world = bpy.data.worlds.new("JetKnuckle_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.48, 0.52, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 165.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 105.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.94, 0.97, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.97, 0.94))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="jet_knuckle_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.52, -1.85, 0.58), (0.0, 0.0, 0.50), lens=48.0)
    im_front = render_view("front", (0.0, -1.92, 0.50), (0.0, 0.0, 0.50), lens=48.0)
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.60), (0.0, 0.0, 0.50), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original jet_knuckle in loop.glb"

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
    orig_obj.name = "jet_knuckle_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.55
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(20, 22, 32), outline=(66, 178, 255))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(246, 250, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (jet_knuckle.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 20, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(24, 28, 42))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(66, 178, 255), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_LOOP_TRIS) * 100.0
    draw.text((16, 10),
              f"Dahl Ironbloom (jet_knuckle, Gallery #76, Heroes) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(244, 248, 255), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(182, 196, 224), font=f_sub)

    row_meta = [
        ("COLOR", (38, 86, 148), 1),
        ("GRAYSCALE (Rec.709)", (56, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 246, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 36, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 244, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(72, 98, 138), width=1)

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

    print("[1/6] Building clean low-poly Dahl Ironbloom (jet_knuckle) mesh...")
    obj, atlas, shells_info = build_jet_knuckle_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 jet_knuckle.glb...")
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
        "display_name": "Dahl Ironbloom",
        "gallery_source": 76,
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
            "original_loop_triangles": ORIGINAL_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_LOOP_TRIS)) * 100.0, 2),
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
