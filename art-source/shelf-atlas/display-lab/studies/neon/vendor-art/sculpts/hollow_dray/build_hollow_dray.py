#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Hollow Dray (hollow_dray, Gallery #535, relay)
Surreal, spindly ivory-bone relay courier crouching forward in dynamic stride:
  - Pale ivory-bone hollow-faced skull with a genuine 3D recessed void cavity
    rimmed in glowing electric violet-purple energy
  - Woven golden-saffron headband with a tied knot and two sweeping S-curved cloth tails
  - Weathered cedar-wood ladder pack frame (3 rails + 4 crossbars) strapped to its
    hunched back with saffron-gold cloth harness straps and double-rolled padded shoulder guards
  - Gaunt pale ivory torso, spindly digitigrade Z-bent legs with splayed 3-toed feet grounded at Z=0
  - Long wooden chopstick-style relay tongs lashed with dark leather cord, gripping a
    pitch-black singularity void orb wreathed in glowing violet-purple energy arcs

Builds a clean, faithful, low-poly OPAQUE GLB replacement for hollow_dray:
  - Target budget: ~1,600–2,200 tris (vs 4,876 raw tris in loop.glb = ~58% reduction!)
  - 1 OPAQUE PBR material (M_HollowDray), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "hollow_dray"
  - Extras: {"model": "hollow_dray", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, matching loop.glb orientation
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hollow_dray"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hollow_dray.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hollow_dray"
DISPLAY_NAME = "Hollow Dray"
GALLERY_NUM = 535
CATEGORY = "relay"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_HollowDray"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 4876
ORIGINAL_MAX_M = 0.555
ORIGINAL_DIMS_BLENDER = [1.0000, 0.7047, 0.9781]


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

    def add_box(self, name: str, role: str, center, size_xyz, rot_euler, rect: AtlasRect):
        """
        Crisp flat-shaded rectangular timber beam (12 tris, non-overlapping 3x2 net UVs).
        """
        c = Vector(center)
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        R = Euler(rot_euler, "XYZ").to_matrix()
        corners = [
            Vector((-hx, -hy, -hz)), Vector((+hx, -hy, -hz)),
            Vector((+hx, +hy, -hz)), Vector((-hx, +hy, -hz)),
            Vector((-hx, -hy, +hz)), Vector((+hx, -hy, +hz)),
            Vector((+hx, +hy, +hz)), Vector((-hx, +hy, +hz)),
        ]
        verts = [c + (R @ p) for p in corners]
        # 6 outward-oriented quads mapped into a clean 3x2 non-overlapping grid inside [0.02..0.98]^2
        quads = [
            (0, 3, 2, 1),  # -Z
            (4, 5, 6, 7),  # +Z
            (0, 1, 5, 4),  # -Y
            (2, 3, 7, 6),  # +Y
            (0, 4, 7, 3),  # -X
            (1, 2, 6, 5),  # +X
        ]
        tris, uvs = [], []
        for qi, (a, b, d, e) in enumerate(quads):
            col = qi % 3
            row = qi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.01
            v1 = 0.02 + (row + 1) * 0.48 - 0.01
            tris.append((a, b, d)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, d, e)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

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
                theta = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(r_idx):
            return 0.98 - 0.96 * (r_idx / rings)

        tris, uvs = [], []
        top_row = ring_ids[0]
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, top_row[s], top_row[s2]))
            uvs.append(((um, 0.98), (u0, v_of(1)), (u1, v_of(1))))

        for r in range(len(ring_ids) - 1):
            row0, row1 = ring_ids[r], ring_ids[r + 1]
            v0, v1 = v_of(r + 1), v_of(r + 2)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((row0[s], row1[s], row1[s2]))
                uvs.append(((u0, v0), (u0, v1), (u1, v1)))
                tris.append((row0[s], row1[s2], row0[s2]))
                uvs.append(((u0, v0), (u1, v1), (u1, v0)))

        bot_row = ring_ids[-1]
        v_bot = v_of(rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((bot_row[s], 1, bot_row[s2]))
            uvs.append(((u0, v_bot), (um, 0.02), (u1, v_bot)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, profile_rz: list[tuple[float, float]], segs: int,
                  rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  scale_xy=(1.0, 1.0), smooth_flags=True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy = scale_xy

        def xform(x, y, z):
            return c + (R @ Vector((x * sx, y * sy, z)))

        z_bot = profile_rz[0][1]
        z_top = profile_rz[-1][1]
        verts = [xform(0.0, 0.0, z_bot), xform(0.0, 0.0, z_top)]
        ring_ids = []
        n_rings = len(profile_rz)
        for ri, (rad, z) in enumerate(profile_rz):
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xform(rad * math.cos(theta), rad * math.sin(theta), z))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(ri):
            return 0.06 + 0.88 * (ri / max(1, n_rings - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for ri in range(n_rings - 1):
            r0, r1 = ring_ids[ri], ring_ids[ri + 1]
            v0, v1 = v_of(ri), v_of(ri + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n_rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth_flags)

    def add_tube(self, name: str, role: str, points: list[tuple[float, float, float]],
                 radii: list[float], segs: int, rect: AtlasRect,
                 scale_ab=(1.0, 1.0), twist_rad: float = 0.0,
                 end_tip_sharp: bool = False, smooth: bool = True, rot_init: float = 0.0):
        pts = [Vector(p) for p in points]
        n = len(pts)
        assert n >= 2 and len(radii) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
            tangents.append(t.normalized())

        ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.85 else Vector((1.0, 0.0, 0.0))
        norm = tangents[0].cross(ref).normalized()
        binorm = tangents[0].cross(norm).normalized()
        frames = [(norm, binorm)]
        for i in range(1, n):
            t_prev, t_cur = tangents[i - 1], tangents[i]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                norm = (q @ norm).normalized()
            norm = (norm - tangents[i] * norm.dot(tangents[i])).normalized()
            binorm = tangents[i].cross(norm).normalized()
            frames.append((norm, binorm))

        cap0 = pts[0] - tangents[0] * (radii[0] * 0.45)
        cap1 = pts[-1] + tangents[-1] * (radii[-1] * (1.25 if end_tip_sharp else 0.45))
        verts = [cap0, cap1]
        sa, sb = scale_ab
        ring_ids = []
        for i in range(n):
            frac = i / max(1, n - 1)
            tw = rot_init + twist_rad * frac
            nn, bb = frames[i]
            n_rot = nn * math.cos(tw) + bb * math.sin(tw)
            b_rot = -nn * math.sin(tw) + bb * math.cos(tw)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                off = n_rot * (radii[i] * sa * math.cos(th)) + b_rot * (radii[i] * sb * math.sin(th))
                row.append(len(verts))
                verts.append(pts[i] + off)
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(i):
            return 0.06 + 0.88 * (i / max(1, n - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for i in range(n - 1):
            r0, r1 = ring_ids[i], ring_ids[i + 1]
            v0, v1 = v_of(i), v_of(i + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Hollow Dray Geometry Assembly
# ---------------------------------------------------------------------------
def build_hollow_dray_mesh():
    mb = MeshBuilder()

    # Non-overlapping UV Atlas with guaranteed >= 6px gutter (verified below)
    # Top Band (v in [0.64, 0.99]): Hollow Head, Void Orb, Torso, Headband + Tails
    r_head     = AtlasRect("head_hollow", "head_hollow", 0.010, 0.640, 0.340, 0.990)
    r_orb      = AtlasRect("void_orb",    "void_orb",    0.360, 0.640, 0.660, 0.990)
    r_torso    = AtlasRect("torso",       "bone",        0.680, 0.770, 0.990, 0.990)
    r_band     = AtlasRect("headband",    "saffron",     0.680, 0.640, 0.830, 0.750)
    r_knot     = AtlasRect("band_knot",   "saffron",     0.850, 0.640, 0.990, 0.750)

    # Upper-Mid Band (v in [0.39, 0.62]): 2 Saffron Tails, 4 Shoulder Pad Rings, 3 Harness Straps, 2 Energy Arcs
    r_tails    = build_grid_rects("tail",    "saffron",  2, 2, 1, 0.005, 0.505, 0.345, 0.620, pad=0.008)
    r_straps   = build_grid_rects("strap",   "saffron",  3, 3, 1, 0.005, 0.390, 0.455, 0.490, pad=0.008)
    r_pads     = build_grid_rects("pad",     "saffron",  4, 4, 1, 0.360, 0.505, 0.995, 0.620, pad=0.008)
    r_arcs     = build_grid_rects("arc",     "void_arc", 2, 2, 1, 0.470, 0.390, 0.750, 0.490, pad=0.008)
    r_lash     = AtlasRect("tong_lashing",   "leather",  0.770, 0.390, 0.990, 0.490)

    # Lower-Mid Band (v in [0.19, 0.37]): 7 Wooden Dray Pack Beams + 2 Wooden Tongs
    r_dray     = build_grid_rects("dray",    "wood",     7, 7, 1, 0.005, 0.285, 0.995, 0.370, pad=0.008)
    r_tongs    = build_grid_rects("tong",    "wood",     2, 2, 1, 0.005, 0.190, 0.355, 0.270, pad=0.008)
    r_legs     = build_grid_rects("leg",     "bone",     2, 2, 1, 0.370, 0.190, 0.680, 0.270, pad=0.008)
    r_arms     = build_grid_rects("arm",     "bone",     2, 2, 1, 0.695, 0.190, 0.995, 0.270, pad=0.008)

    # Bottom Band (v in [0.005, 0.17]): 2 Hands, 2 Heel Pads, 6 Splayed Toes
    r_hands    = build_grid_rects("hand",    "bone",     4, 4, 1, 0.005, 0.095, 0.995, 0.170, pad=0.008)
    r_toes     = build_grid_rects("toe",     "bone",     6, 6, 1, 0.005, 0.005, 0.995, 0.080, pad=0.008)

    atlas = [
        r_head, r_orb, r_torso, r_band, r_knot,
        *r_tails, *r_straps, *r_pads, *r_arcs, r_lash,
        *r_dray, *r_tongs, *r_legs, *r_arms,
        *r_hands, *r_toes,
    ]
    verify_atlas_gutters(atlas, bleed_px=6)

    # ------------------------------------------------------------------
    # 1. HOLLOW-FACED PALE IVORY-BONE HEAD (larger, deeper 3D recessed void cavity!)
    #    Axis points right/forward (+X, slightly -Y) matching hollow_dray.jpg!
    # ------------------------------------------------------------------
    head_profile = [
        (0.044, -0.096),  # rear skull dome
        (0.082, -0.064),  # rear-mid skull
        (0.098, -0.012),  # widest cranium
        (0.092,  0.042),  # forward cheek curve
        (0.078,  0.076),  # outer face bezel
        (0.066,  0.086),  # glowing violet face rim crest! (wider dramatic portal!)
        (0.056,  0.068),  # inner rim bevel stepping into hollow face
        (0.044,  0.006),  # deep hollow void wall
        (0.020, -0.022),  # dark abyssal cavity floor
    ]  # 9 rings x 12 segs = 216 tris!
    head_rot = (0.48, 1.46, -0.48)
    head_center = (0.016, -0.044, 0.778)
    mb.add_lathe(
        "head_hollow", "head_hollow", head_profile, segs=12, rect=r_head,
        center=head_center, rot_euler=head_rot, scale_xy=(1.02, 0.96),
    )

    # ------------------------------------------------------------------
    # 2. WOVEN SAFFRON-GOLD HEADBAND + KNOT + TWO FLOWING RIBBON TAILS
    # ------------------------------------------------------------------
    band_prof = [
        (0.099, -0.022),
        (0.102,  0.000),
        (0.096,  0.022),
    ]
    mb.add_lathe(
        "headband", "saffron", band_prof, segs=10, rect=r_band,
        center=(-0.004, -0.036, 0.818), rot_euler=(-0.10, 0.24, -0.40),
        scale_xy=(1.02, 1.00),
    )
    mb.add_sphere(
        "band_knot", "saffron", (-0.092, -0.006, 0.794), 0.024, 6, 4,
        rect=r_knot, scale_xyz=(1.2, 0.9, 1.0),
    )

    # Upper sweeping saffron cloth headband tail streaming forward-right!
    tail_u_pts = [
        (-0.010, -0.020, 0.856),
        ( 0.078, -0.028, 0.908),
        ( 0.176, -0.038, 0.902),
        ( 0.264, -0.044, 0.866),
        ( 0.348, -0.046, 0.880),
        ( 0.415, -0.048, 0.854),
    ]
    tail_u_rads = [0.020, 0.030, 0.034, 0.028, 0.020, 0.007]
    mb.add_tube(
        "tail_upper", "saffron", tail_u_pts, tail_u_rads, segs=6, rect=r_tails[0],
        scale_ab=(0.18, 1.65), twist_rad=0.65, end_tip_sharp=False,
    )

    # Lower billowing saffron cloth headband tail streaming slightly below upper tail!
    tail_l_pts = [
        ( 0.016, -0.026, 0.848),
        ( 0.108, -0.032, 0.854),
        ( 0.200, -0.042, 0.802),
        ( 0.290, -0.048, 0.758),
        ( 0.372, -0.050, 0.768),
        ( 0.430, -0.052, 0.734),
    ]
    tail_l_rads = [0.018, 0.026, 0.030, 0.026, 0.018, 0.006]
    mb.add_tube(
        "tail_lower", "saffron", tail_l_pts, tail_l_rads, segs=6, rect=r_tails[1],
        scale_ab=(0.18, 1.62), twist_rad=-0.55, end_tip_sharp=False,
    )

    # ------------------------------------------------------------------
    # 3. GAUNT CROUCHED PALE IVORY-BONE TORSO & NECK
    # ------------------------------------------------------------------
    torso_pts = [
        (-0.245,  0.000, 0.440),  # pelvis
        (-0.228, -0.006, 0.515),  # lean lower waist
        (-0.190, -0.014, 0.595),  # hunched ribcage
        (-0.132, -0.022, 0.668),  # upper shoulders/collar
        (-0.072, -0.030, 0.720),  # sinewy forward-craning neck!
        (-0.020, -0.038, 0.756),  # head socket overlap
    ]
    torso_rads = [0.056, 0.050, 0.062, 0.068, 0.036, 0.034]
    mb.add_tube(
        "torso", "bone", torso_pts, torso_rads, segs=8, rect=r_torso,
        scale_ab=(1.05, 0.92),
    )

    # ------------------------------------------------------------------
    # 4. WEATHERED WOODEN LADDER BACK-PACK DRAY (3 rails + 4 crossbars = 84 tris!)
    #    Taller, bolder pine-wood relay rack towering behind hunched shoulders!
    # ------------------------------------------------------------------
    dray_rot = (0.04, -0.50, -0.18)
    R_dray = Euler(dray_rot, "XYZ").to_matrix()
    dray_orig = Vector((-0.282, 0.012, 0.712))

    def dray_pt(lx, ly, lz):
        return dray_orig + (R_dray @ Vector((lx, ly, lz)))

    # 3 longitudinal wooden rails (left, center, right along dray local Y)
    for idx, ly in enumerate((-0.105, 0.000, +0.105)):
        mb.add_box(
            f"dray_rail_{idx}", "wood",
            center=dray_pt(-0.006, ly, 0.0),
            size_xyz=(0.032, 0.034, 0.505),
            rot_euler=dray_rot, rect=r_dray[idx],
        )
    # 4 perpendicular wooden cross-rungs along dray local Z
    for idx, lz in enumerate((-0.185, -0.060, +0.065, +0.190)):
        mb.add_box(
            f"dray_rung_{idx}", "wood",
            center=dray_pt(-0.026, 0.0, lz),
            size_xyz=(0.030, 0.285, 0.032),
            rot_euler=dray_rot, rect=r_dray[3 + idx],
        )

    # ------------------------------------------------------------------
    # 5. SAFFRON-GOLD HARNESS STRAPS + DOUBLE-ROLLED SHOULDER PADS
    # ------------------------------------------------------------------
    mb.add_tube(
        "strap_r", "saffron",
        points=[
            (-0.270, -0.078, 0.735),  # back dray anchor
            (-0.180, -0.090, 0.742),  # top of right shoulder
            (-0.120, -0.072, 0.640),  # front chest diagonal
            (-0.165, -0.045, 0.545),  # waist wrap front
            (-0.245, -0.048, 0.505),  # lower back anchor
        ],
        radii=[0.018, 0.022, 0.020, 0.018, 0.018],
        segs=6, rect=r_straps[0], scale_ab=(0.45, 1.35),
    )
    mb.add_tube(
        "strap_l", "saffron",
        points=[
            (-0.270,  0.092, 0.735),  # back dray anchor
            (-0.165,  0.088, 0.732),  # top of left shoulder
            (-0.105,  0.048, 0.630),  # front chest diagonal
            (-0.160,  0.036, 0.540),  # waist wrap
            (-0.245,  0.048, 0.505),  # lower back anchor
        ],
        radii=[0.018, 0.022, 0.020, 0.018, 0.018],
        segs=6, rect=r_straps[1], scale_ab=(0.45, 1.35),
    )
    # Waist lashing sash tucked cleanly into the wooden dray rails (no protruding nubs!)
    mb.add_tube(
        "waist_sash", "saffron",
        points=[
            (-0.296, -0.078, 0.545),
            (-0.248, -0.082, 0.518),
            (-0.185, -0.056, 0.522),
            (-0.175,  0.035, 0.522),
            (-0.248,  0.082, 0.525),
            (-0.296,  0.078, 0.550),
        ],
        radii=[0.016, 0.019, 0.020, 0.020, 0.019, 0.016],
        segs=6, rect=r_straps[2], scale_ab=(0.55, 1.25),
    )

    # Signature Double-Rolled Saffron-Gold Padded Shoulder Guards (7 segs = 42 tris each)
    pad_prof_top = [(0.022, -0.026), (0.058, -0.012), (0.064, 0.012), (0.044, 0.030)]
    pad_prof_bot = [(0.028, -0.022), (0.066, -0.008), (0.068, 0.010), (0.048, 0.022)]

    mb.add_lathe(
        "pad_r_top", "saffron", pad_prof_top, segs=7, rect=r_pads[0],
        center=(-0.158, -0.095, 0.688), rot_euler=(0.45, -0.22, -0.20), scale_xy=(1.12, 0.92),
    )
    mb.add_lathe(
        "pad_r_bot", "saffron", pad_prof_bot, segs=7, rect=r_pads[1],
        center=(-0.168, -0.104, 0.648), rot_euler=(0.45, -0.22, -0.20), scale_xy=(1.15, 0.95),
    )
    mb.add_lathe(
        "pad_l_top", "saffron", pad_prof_top, segs=7, rect=r_pads[2],
        center=(-0.095,  0.072, 0.678), rot_euler=(-0.45, -0.18, 0.15), scale_xy=(1.08, 0.90),
    )
    mb.add_lathe(
        "pad_l_bot", "saffron", pad_prof_bot, segs=7, rect=r_pads[3],
        center=(-0.102,  0.080, 0.640), rot_euler=(-0.45, -0.18, 0.15), scale_xy=(1.10, 0.92),
    )

    # ------------------------------------------------------------------
    # 6. SPINDLY DIGITIGRADE Z-BENT LEGS + SPLAYED 3-TOED FEET (GROUNDED Z=0)
    # ------------------------------------------------------------------
    leg_r_pts = [
        (-0.232, -0.048, 0.448),  # right hip
        (-0.140, -0.076, 0.410),  # mid thigh
        (-0.042, -0.094, 0.365),  # upper knee approach
        (-0.022, -0.096, 0.335),  # knee apex
        (-0.075, -0.100, 0.275),  # mid shin angling back
        (-0.118, -0.102, 0.225),  # backward hock apex
        (-0.098, -0.102, 0.185),  # hock turn
        (-0.032, -0.102, 0.110),  # lower leg angling forward
        ( 0.035, -0.100, 0.036),  # front ankle
    ]
    leg_r_rads = [0.038, 0.030, 0.026, 0.024, 0.023, 0.022, 0.021, 0.020, 0.022]
    mb.add_tube("leg_r", "bone", leg_r_pts, leg_r_rads, segs=6, rect=r_legs[0])

    leg_l_pts = [
        (-0.248,  0.046, 0.452),  # left hip
        (-0.205,  0.070, 0.375),  # mid thigh
        (-0.175,  0.082, 0.315),  # forward knee approach
        (-0.195,  0.086, 0.285),  # knee turn
        (-0.268,  0.092, 0.272),  # shin sweeping back
        (-0.328,  0.096, 0.258),  # backward hock apex
        (-0.325,  0.096, 0.220),  # hock turn
        (-0.295,  0.092, 0.125),  # lower leg down
        (-0.272,  0.086, 0.036),  # rear ankle
    ]
    leg_l_rads = [0.038, 0.030, 0.026, 0.024, 0.023, 0.022, 0.021, 0.020, 0.022]
    mb.add_tube("leg_l", "bone", leg_l_pts, leg_l_rads, segs=6, rect=r_legs[1])

    # Front Foot (+X, -Y) — Heel pad + 3 iconic splayed rounded bone toes (5 segs x 2 rings = 20 tris each)
    mb.add_sphere(
        "foot_pad_r", "bone", (0.045, -0.100, 0.024), 0.028, 6, 4,
        rect=r_hands[2], scale_xyz=(1.45, 1.15, 0.72),
    )
    front_toes = [
        [(0.055, -0.106, 0.021), (0.155, -0.152, 0.015)],  # outer toe
        [(0.062, -0.098, 0.021), (0.178, -0.092, 0.015)],  # middle toe
        [(0.055, -0.090, 0.021), (0.150, -0.040, 0.015)],  # inner toe
    ]
    for ti, tpts in enumerate(front_toes):
        mb.add_tube(f"toe_r_{ti}", "bone", tpts, [0.016, 0.013], segs=5, rect=r_toes[ti])

    # Rear Foot (-X, +Y) — Heel pad + 3 iconic splayed rounded bone toes grounded at Z = 0.0!
    mb.add_sphere(
        "foot_pad_l", "bone", (-0.275, 0.086, 0.024), 0.028, 6, 4,
        rect=r_hands[3], scale_xyz=(1.45, 1.15, 0.72),
    )
    rear_toes = [
        [(-0.282, 0.078, 0.021), (-0.382, 0.038, 0.015)],  # outer-back toe
        [(-0.285, 0.088, 0.021), (-0.388, 0.104, 0.015)],  # middle toe
        [(-0.275, 0.098, 0.021), (-0.344, 0.162, 0.015)],  # inner toe
    ]
    for ti, tpts in enumerate(rear_toes):
        mb.add_tube(f"toe_l_{ti}", "bone", tpts, [0.016, 0.013], segs=5, rect=r_toes[3 + ti])

    # ------------------------------------------------------------------
    # 7. SPINDLY PALE IVORY ARMS + HANDS GRIPPING THE GIANT WOODEN TONGS
    # ------------------------------------------------------------------
    arm_r_pts = [
        (-0.168, -0.095, 0.648),  # right shoulder socket
        (-0.205, -0.118, 0.562),  # upper arm
        (-0.232, -0.128, 0.495),  # elbow outer
        (-0.195, -0.122, 0.472),  # forearm bend
        (-0.105, -0.112, 0.472),  # forearm forward
        (-0.022, -0.102, 0.475),  # right hand at tong hinge!
    ]
    arm_r_rads = [0.024, 0.020, 0.019, 0.018, 0.018, 0.020]
    mb.add_tube("arm_r", "bone", arm_r_pts, arm_r_rads, segs=6, rect=r_arms[0])
    mb.add_sphere(
        "hand_r", "bone", (-0.018, -0.100, 0.475), 0.032, 6, 4,
        rect=r_hands[0], scale_xyz=(1.25, 0.92, 1.05),
    )

    arm_l_pts = [
        (-0.102,  0.072, 0.642),  # left shoulder socket
        (-0.118,  0.076, 0.565),  # upper arm
        (-0.118,  0.068, 0.502),  # elbow
        (-0.055,  0.042, 0.498),  # forearm reaching forward
        ( 0.048,  0.002, 0.512),  # mid forearm
        ( 0.145, -0.038, 0.525),  # left hand gripping upper tong!
    ]
    arm_l_rads = [0.024, 0.020, 0.019, 0.018, 0.018, 0.020]
    mb.add_tube("arm_l", "bone", arm_l_pts, arm_l_rads, segs=6, rect=r_arms[1])
    mb.add_sphere(
        "hand_l", "bone", (0.148, -0.042, 0.528), 0.031, 6, 4,
        rect=r_hands[1], scale_xyz=(1.22, 0.92, 1.02),
    )

    # ------------------------------------------------------------------
    # 8. GIANT WOODEN RELAY TONGS + LEATHER LASHING + SINGULARITY VOID ORB
    # ------------------------------------------------------------------
    tong_top_pts = [
        (-0.025, -0.095, 0.484),
        ( 0.145, -0.098, 0.524),
        ( 0.345, -0.102, 0.576),
        ( 0.445, -0.104, 0.592),  # flared jaw gripping orb top
        ( 0.505, -0.105, 0.584),  # tapered wooden tip
    ]
    tong_top_rads = [0.013, 0.015, 0.017, 0.022, 0.010]
    mb.add_tube(
        "tong_top", "wood", tong_top_pts, tong_top_rads, segs=4, rect=r_tongs[0],
        scale_ab=(1.25, 0.78), smooth=False, rot_init=math.pi * 0.25,
    )

    tong_bot_pts = [
        (-0.025, -0.095, 0.470),
        ( 0.145, -0.098, 0.456),
        ( 0.345, -0.102, 0.436),
        ( 0.445, -0.104, 0.418),  # flared jaw gripping orb bottom
        ( 0.505, -0.105, 0.426),  # tapered wooden tip
    ]
    tong_bot_rads = [0.013, 0.015, 0.017, 0.022, 0.010]
    mb.add_tube(
        "tong_bot", "wood", tong_bot_pts, tong_bot_rads, segs=4, rect=r_tongs[1],
        scale_ab=(1.25, 0.78), smooth=False, rot_init=math.pi * 0.25,
    )

    lash_prof = [(0.024, -0.024), (0.027, -0.008), (0.027, 0.008), (0.024, 0.024)]
    mb.add_lathe(
        "tong_lashing", "leather", lash_prof, segs=8, rect=r_lash,
        center=(0.036, -0.096, 0.480), rot_euler=(0.0, 1.50, -0.04),
        scale_xy=(1.15, 0.92),
    )

    # PITCH-BLACK SINGULARITY VOID ORB (10x7 = 120 tris, sleek dark hole with bright violet rim!)
    orb_center = (0.448, -0.104, 0.505)
    orb_radius = 0.088
    mb.add_sphere(
        "void_orb", "void_orb", orb_center, orb_radius, segs=10, rings=7,
        rect=r_orb, rot_euler=(0.0, 0.0, -0.35),
    )

    # TWO SLEEK CRACKLING ELECTRIC-VIOLET PLASMA ARCS (anchored seamlessly into tong jaws!)
    arc_top_pts = [
        (0.365, -0.102, 0.580),  # anchored into upper tong!
        (0.420, -0.104, 0.616),
        (0.492, -0.105, 0.610),
        (0.542, -0.106, 0.562),
        (0.554, -0.106, 0.506),
    ]
    mb.add_tube(
        "orb_arc_top", "void_arc", arc_top_pts,
        [0.0042, 0.0056, 0.0060, 0.0052, 0.0032],
        segs=5, rect=r_arcs[0], scale_ab=(0.55, 1.25), end_tip_sharp=False,
    )
    arc_bot_pts = [
        (0.365, -0.102, 0.432),  # anchored into lower tong!
        (0.420, -0.104, 0.394),
        (0.492, -0.105, 0.400),
        (0.542, -0.106, 0.448),
        (0.554, -0.106, 0.496),
    ]
    mb.add_tube(
        "orb_arc_bot", "void_arc", arc_bot_pts,
        [0.0042, 0.0056, 0.0060, 0.0052, 0.0032],
        segs=5, rect=r_arcs[1], scale_ab=(0.55, 1.25), end_tip_sharp=False,
    )

    # ------------------------------------------------------------------
    # Normalize: Z_min == 0.0, X/Y centered at 0.0, max_extent == 1.0
    # ------------------------------------------------------------------
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = 1.0 / max(max_x - min_x, max_y - min_y, max_z - min_z)

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]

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
# Procedural 4x1K PBR Texture Painter + 6px Gutter Dilation
# ---------------------------------------------------------------------------
def dilate_islands(img_arr: np.ndarray, mask: np.ndarray, iters: int = 6) -> np.ndarray:
    out = img_arr.copy()
    cur_mask = mask.copy()
    h, w = cur_mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(iters):
        grown = cur_mask.copy()
        new_vals = np.zeros_like(out, dtype=np.float32)
        counts = np.zeros((h, w), dtype=np.float32)
        for dy, dx in shifts:
            src_y0 = max(0, -dy); src_y1 = min(h, h - dy)
            src_x0 = max(0, -dx); src_x1 = min(w, w - dx)
            dst_y0 = max(0,  dy); dst_y1 = min(h, h + dy)
            dst_x0 = max(0,  dx); dst_x1 = min(w, w + dx)
            sm = cur_mask[src_y0:src_y1, src_x0:src_x1]
            fill_here = sm & (~cur_mask[dst_y0:dst_y1, dst_x0:dst_x1])
            if np.any(fill_here):
                sub_src = out[src_y0:src_y1, src_x0:src_x1]
                new_vals[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += sub_src[fill_here]
                counts[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += 1.0
                grown[dst_y0:dst_y1, dst_x0:dst_x1] |= fill_here
        upd = counts > 0.0
        if not np.any(upd):
            break
        out[upd] = new_vals[upd] / counts[upd, None]
        cur_mask = grown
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
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.22, 0.18, 0.14], dtype=np.float32)
    ao     = np.full((H, W), 1.0, dtype=np.float32)
    rough  = np.full((H, W), 0.55, dtype=np.float32)
    metal  = np.full((H, W), 0.04, dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)
    mask   = np.zeros((H, W), dtype=bool)

    # Signature Hollow Dray Palette (sRGB float)
    BONE_BASE   = np.array([0.88, 0.84, 0.77], dtype=np.float32)  # warm pale ivory-bone porcelain
    BONE_SHAD   = np.array([0.66, 0.59, 0.50], dtype=np.float32)  # warm sculpted bone crevice shade
    SAFFRON     = np.array([0.86, 0.48, 0.03], dtype=np.float32)  # rich golden-saffron marigold cloth
    SAFFRON_HI  = np.array([0.98, 0.68, 0.12], dtype=np.float32)  # warm gold highlight fold
    SAFFRON_DK  = np.array([0.48, 0.22, 0.01], dtype=np.float32)  # deep amber saffron crease
    WOOD_BASE   = np.array([0.74, 0.52, 0.31], dtype=np.float32)  # warm hand-planed cedar wood
    WOOD_DARK   = np.array([0.44, 0.28, 0.14], dtype=np.float32)  # wood grain dark streak
    LEATHER     = np.array([0.30, 0.18, 0.10], dtype=np.float32)  # dark brown leather binding cord
    VOID_BLACK  = np.array([0.014, 0.010, 0.022], dtype=np.float32)  # pitch-black abyssal singularity
    VIOLET_GLOW = np.array([0.72, 0.26, 0.99], dtype=np.float32)  # electric neon violet-purple aura
    VIOLET_CORE = np.array([0.90, 0.64, 1.00], dtype=np.float32)  # bright violet inner rim

    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * W)))
        x1 = min(W, int(math.ceil(r.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)))
        if x1 <= x0 or y1 <= y0:
            continue

        yy, xx = np.mgrid[y0:y1, x0:x1]
        u = np.clip(((xx + 0.5) / W - r.u0) / max(1e-6, (r.u1 - r.u0)), 0.0, 1.0)
        v = np.clip((1.0 - (yy + 0.5) / H - r.v0) / max(1e-6, (r.v1 - r.v0)), 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

        sub_c  = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        sub_ao = np.ones((y1 - y0, x1 - x0), dtype=np.float32)
        sub_r  = np.full((y1 - y0, x1 - x0), 0.50, dtype=np.float32)
        sub_m  = np.full((y1 - y0, x1 - x0), 0.04, dtype=np.float32)
        sub_h  = np.full((y1 - y0, x1 - x0), 0.50, dtype=np.float32)
        sub_e  = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        if r.role == "head_hollow":
            # Lathe v goes from 0.06 (rear skull) -> ~0.61 (glowing violet lip ring index 5/8) -> 0.98 (deep hollow cavity floor!)
            # Outer pale ivory skull: v < 0.56
            # Glowing electric neon-violet face portal rim: v in [0.54, 0.72]
            # Pitch-black abyssal hollow face interior: v > 0.70
            pore = 0.025 * np.sin(u * 85.0 + v * 55.0) * np.cos(u * 42.0 - v * 65.0)
            bone_grad = np.clip(0.84 + 0.16 * np.sin(v * 3.0) + pore, 0.0, 1.0)
            sub_c[:] = BONE_SHAD * (1.0 - bone_grad[..., None]) + BONE_BASE * bone_grad[..., None]
            sub_r[:] = 0.34 + 0.06 * np.abs(pore * 10.0)
            sub_m[:] = 0.05
            sub_h[:] = 0.52 + pore

            # Deep abyssal interior of the hollow face (v > 0.67)
            in_void = np.clip((v - 0.64) / 0.08, 0.0, 1.0)
            sub_c = sub_c * (1.0 - in_void[..., None]) + VOID_BLACK * in_void[..., None]
            sub_ao = 1.0 - 0.75 * in_void
            sub_r = sub_r * (1.0 - in_void) + 0.92 * in_void

            # Electric glowing neon-violet rim ring right around the lip of the hollow face!
            rim_core = np.exp(-(((v - 0.62) / 0.045) ** 2))
            rim_halo = np.exp(-(((v - 0.60) / 0.105) ** 2))
            sub_c = sub_c * (1.0 - 0.85 * rim_core[..., None]) + VIOLET_CORE * (0.85 * rim_core[..., None])
            sub_c = np.clip(sub_c + VIOLET_GLOW * (0.35 * rim_halo[..., None]), 0.0, 1.0)
            sub_e = VIOLET_CORE * (rim_core[..., None] * 1.15) + VIOLET_GLOW * (rim_halo[..., None] * 0.45)

        elif r.role == "void_orb":
            # Pitch-black singularity core with electric glowing violet-purple event-horizon halo & swirl bands!
            # Sphere UV: v=0.5 equator, v=0/1 poles. Add dramatic glowing violet equatorial & tilted energy rings
            # plus glowing rim arcs that read vividly from every camera angle!
            sub_c[:] = VOID_BLACK
            sub_r[:] = 0.88
            sub_m[:] = 0.02
            sub_h[:] = 0.48

            # Swirling subtle dark-violet gravitational lensing contour rings + bright equatorial/meridian violet glow!
            # Keep central body jet pitch-black so the black hole reads super strongly, with bright violet rings near edges!
            d_ring1 = np.abs(np.sin(u * 2.0 * math.pi) * np.sin(v * math.pi) * 0.35 + (v - 0.5))
            d_ring2 = np.abs(np.cos((u + 0.25) * 2.0 * math.pi) * 0.42 + (v - 0.5))
            # Thin crisp crackling violet rim contours + polar/equatorial event horizon halo
            polar_glow = np.clip((np.abs(v - 0.5) - 0.33) / 0.12, 0.0, 1.0)
            merid_glow = np.exp(-((((u - 0.25) % 0.5) - 0.25) ** 2) / 0.0018) * np.clip(1.0 - np.abs(v - 0.5) * 1.6, 0.0, 1.0)
            band_glow = np.exp(-((d_ring1 / 0.032) ** 2)) * 0.55 + np.exp(-((d_ring2 / 0.028) ** 2)) * 0.35
            glow = np.clip(np.maximum.reduce([polar_glow * 0.85, merid_glow * 0.72, band_glow * 0.40]), 0.0, 1.0)

            sub_c = sub_c * (1.0 - glow[..., None]) + VIOLET_GLOW * glow[..., None]
            sub_e = VIOLET_GLOW * (glow[..., None] * 0.95) + VIOLET_CORE * (np.power(glow, 3.0)[..., None] * 0.65)
            sub_r = sub_r * (1.0 - 0.6 * glow) + 0.18 * glow

        elif r.role == "void_arc":
            # Crackling bright electric neon-violet containment energy filaments!
            core = np.clip(np.sin(v * math.pi), 0.15, 1.0)
            sub_c[:] = VIOLET_GLOW * (0.65 + 0.35 * core[..., None]) + VIOLET_CORE * (0.45 * core[..., None])
            sub_c = np.clip(sub_c, 0.0, 1.0)
            sub_e[:] = VIOLET_CORE * (0.95 * core[..., None]) + VIOLET_GLOW * (0.55 * core[..., None])
            sub_r[:] = 0.15
            sub_m[:] = 0.05

        elif r.role == "saffron":
            # Rich golden-saffron woven linen cloth (headband, tails, harness straps, padded shoulder rolls)
            weave_x = np.sin(u * 110.0)
            weave_y = np.sin(v * 110.0)
            weave = 0.5 + 0.5 * (weave_x * weave_y)
            fold = 0.5 + 0.5 * np.sin(u * 12.0 + v * 16.0)
            edge_shade = np.clip(np.sin(v * math.pi), 0.25, 1.0)
            c_mix = SAFFRON_DK * (1.0 - edge_shade[..., None]) + SAFFRON * edge_shade[..., None]
            c_mix += (SAFFRON_HI - SAFFRON) * (0.42 * fold * edge_shade)[..., None]
            sub_c[:] = np.clip(c_mix + 0.04 * (weave[..., None] - 0.5), 0.0, 1.0)
            sub_r[:] = 0.68 + 0.12 * weave
            sub_m[:] = 0.02
            sub_ao[:] = 0.72 + 0.28 * edge_shade
            sub_h[:] = 0.48 + 0.10 * weave + 0.08 * fold

        elif r.role == "wood":
            # Hand-planed warm weathered cedar timber with crisp wood grain fibers & plank bevels!
            grain_wave = np.sin(u * 38.0 + 1.8 * np.sin(v * 14.0)) * 0.5 + 0.5
            fine_fib = np.sin(u * 130.0 + v * 12.0) * 0.5 + 0.5
            plank_g = 0.65 * grain_wave + 0.35 * fine_fib
            edge_ao = np.clip(np.minimum(np.minimum(u, 1.0 - u), np.minimum(v, 1.0 - v)) / 0.08, 0.55, 1.0)
            sub_c[:] = (WOOD_DARK * (1.0 - plank_g[..., None]) + WOOD_BASE * plank_g[..., None]) * edge_ao[..., None]
            sub_r[:] = 0.62 + 0.16 * (1.0 - plank_g)
            sub_m[:] = 0.02
            sub_ao[:] = edge_ao
            sub_h[:] = 0.46 + 0.12 * plank_g

        elif r.role == "leather":
            # Coiled dark brown leather binding cord wrapped around the wooden tong hinge
            coil = 0.5 + 0.5 * np.sin(v * 44.0)
            sub_c[:] = LEATHER * (0.68 + 0.45 * coil[..., None])
            sub_r[:] = 0.58 + 0.18 * (1.0 - coil)
            sub_m[:] = 0.04
            sub_ao[:] = 0.62 + 0.38 * coil
            sub_h[:] = 0.40 + 0.24 * coil

        else:  # "bone" (spindly pale ivory-bone body, limbs, hands, splayed toes)
            pore = 0.022 * np.sin(u * 75.0 + v * 60.0) * np.cos(u * 38.0 - v * 52.0)
            joint_ao = np.clip(0.74 + 0.26 * np.sin(v * math.pi), 0.68, 1.0)
            sheen = 0.5 + 0.5 * np.cos(u * 2.0 * math.pi)
            sub_c[:] = BONE_SHAD * (1.0 - joint_ao[..., None]) + BONE_BASE * joint_ao[..., None]
            sub_c = np.clip(sub_c + 0.03 * sheen[..., None] + pore[..., None], 0.0, 1.0)
            sub_r[:] = 0.34 + 0.08 * (1.0 - sheen)
            sub_m[:] = 0.05
            sub_ao[:] = joint_ao
            sub_h[:] = 0.50 + pore

        albedo[y0:y1, x0:x1] = np.clip(sub_c, 0.0, 1.0)
        ao[y0:y1, x0:x1]     = np.clip(sub_ao, 0.20, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(sub_r, 0.12, 0.96)
        metal[y0:y1, x0:x1]  = np.clip(sub_m, 0.0, 0.85)
        height[y0:y1, x0:x1] = np.clip(sub_h, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(sub_e, 0.0, 1.0)

    # 6px Gutter Dilation across all PBR channels
    albedo_d = dilate_islands(albedo, mask, iters=6)
    orm_raw  = np.stack([ao, rough, metal], axis=-1)
    orm_d    = dilate_islands(orm_raw, mask, iters=6)
    height_d = dilate_islands(height[..., None], mask, iters=6)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.6)
    emiss_d  = dilate_islands(emiss, mask, iters=6)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_p   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_p      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_p   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_p = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_p)
    save_rgb(orm_d, orm_p)
    save_rgb(normal_d, normal_p)
    save_rgb(emiss_d, emissive_p)
    return albedo_p, orm_p, normal_p, emissive_p


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (4 x 1K packed PNGs, shared ORM for AO + MR)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Alpha"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(p: Path, colorspace: str):
        im = bpy.data.images.load(str(p), check_existing=False)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_grp.nodes.new("NodeGroupInput")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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

    world = bpy.data.worlds.new("HollowDray_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.48, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.46)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 180.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 120.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (1.0, 0.96, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.96, 0.94, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="hd_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.46))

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

    im_3q      = render_view("matched_3q", ( 0.36, -1.86, 0.56), (0.0, 0.0, 0.46), lens=50.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.46), (0.0, 0.0, 0.46), lens=50.0)
    im_back_3q = render_view("side_back",  (-1.35,  1.40, 0.60), (0.0, 0.0, 0.46), lens=50.0)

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
    new_obj.location  = (+X_SEP, 0.0, CART_DECK_Z)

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

    sheet = Image.new("RGB", (W_ALL, H_ALL), (26, 22, 24))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_LOOP_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(38, 28, 34))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(196, 98, 250), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 242, 236), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(206, 198, 210), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (212, 134, 24) if not is_luma else (92, 92, 100)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(252, 248, 242, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(48, 36, 44))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(248, 238, 230), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(104, 82, 102), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(22, 18, 24), outline=(196, 98, 250), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(250, 244, 248), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_hollow_dray_mesh()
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
