#!/usr/bin/env python3
"""
Neon Batch-2 Wave B Production Builder — Lullabane (`moon_harlequin`)

Generates a zero-defect, single-material glTF 2.0 hero asset inside:
  studies/neon/batch-2/moon-harlequin/

Deliverables:
  - textures/moon_harlequin_b2_{albedo,orm,normal,emissive}.png  (4 x 1024x1024)
  - moon_harlequin_b2.blend  (packed textures)
  - moon_harlequin_b2.glb    (glTF 2.0, Y-up, extras: model="moon_harlequin", study="neon-batch-2")
  - metrics.json             (reconciled from fresh re-imported GLB + raw glTF normal audit)
  - preview_check.png        (2x2 Cycles Khronos PBR Neutral render of re-imported GLB)

Run with:
  /home/antigravity/.neon-tools/.venv/bin/python build_moon_harlequin.py
"""

import json
import math
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
OUT_DIR = Path(__file__).resolve().parent
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
REPO_ROOT = OUT_DIR.parents[6]  # .../esper-elfy-bopis

TEX_SIZE = 1024
ASSET_NAME = "moon_harlequin_b2"
MODEL_ID = "moon_harlequin"
STUDY_ID = "neon-batch-2"
MATERIAL_NAME = "M_MoonHarlequin_B2"

# Original mesh baseline from Triage #8 (/tmp/moon_harlequin_original.blend)
ORIG_TRIS = 11364
ORIG_SHELLS = 55
ORIG_BBOX_SIZE = [0.78182, 0.55854, 1.00000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping 1024x1024 UV Atlas Layout
# Every region is a disjoint rectangle (u0, v0, u1, v1) in [0.006, 0.994]
# with >= 8 px gutter between regions so mipmaps & Sutherland-Hodgman checks
# have zero bleeding and zero triangle-triangle overlap.
#
# Convention:
#   UV (u, v) has v=0 at bottom, v=1 at top.
#   Image pixels (px, py) have py=0 at top, py=TEX_SIZE-1 at bottom:
#     px = u * TEX_SIZE
#     py = (1.0 - v) * TEX_SIZE
# ---------------------------------------------------------------------------
def _rect(x0, y0, x1, y1):
    """Define UV rect using pixel coordinates in standard UV space (x0..x1, y0..y1 bottom-up)."""
    return (x0 / TEX_SIZE, y0 / TEX_SIZE, x1 / TEX_SIZE, y1 / TEX_SIZE)


# Layout budget across 1024x1024 (bottom-up UV pixel coords):
# Row A (y = 560..1016, h = 456):
#   - skirt_outer:       x =   8..620, y = 568..1014  (612 x 446) -> Hero starry bell skirt outer!
#   - moon_front:        x = 632..1014, y = 688..1014 (382 x 326) -> Hero crescent moon face!
#   - moon_back:         x = 632..1014, y = 568..676  (382 x 108) -> Crescent back cheek
#
# Row B (y = 320..556, h = 236):
#   - hood:              x =   8..272, y = 330..554   (264 x 224) -> Midnight jester hood
#   - horn_left:         x = 284..528, y = 448..554   (244 x 106) -> Primary spiral jester horn
#   - horn_right:        x = 284..528, y = 330..436   (244 x 106) -> Secondary companion jester horn
#   - collar_top:        x = 540..1014, y = 448..554  (474 x 106) -> Ruffled collar upper surface
#   - collar_bot:        x = 540..1014, y = 330..436  (474 x 106) -> Ruffled collar lower surface
#
# Row C (y = 148..318, h = 170):
#   - skirt_inner:       x =   8..296, y = 156..316   (288 x 160) -> Skirt underside & hem rim
#   - arms_legs:         x = 308..680, y = 156..316   (372 x 160) -> 4 stripes charts (2 arms, 2 legs)
#   - hands_shoes:       x = 692..1014, y = 156..316  (322 x 160) -> Gloves, fingers, curled shoes
#
# Row D (y = 8..144, h = 136):
#   - orbs_bells:        x =   8..640, y = 12..142    (632 x 130) -> 8 fairy-light orbs + 2 cap bells + 2 toe bells
#   - caps_pool:         x = 652..1014, y = 12..142   (362 x 130) -> Dedicated tiny non-overlapping cap disks

UV_ATLAS = {
    "skirt_outer": _rect(10, 570, 618, 1012),
    "moon_front": _rect(634, 690, 1012, 1012),
    "moon_back": _rect(634, 570, 1012, 674),
    "hood": _rect(10, 332, 270, 552),
    "horn_left": _rect(286, 450, 526, 552),
    "horn_right": _rect(286, 332, 526, 434),
    "collar_top": _rect(542, 450, 1012, 552),
    "collar_bot": _rect(542, 332, 1012, 434),
    "skirt_inner": _rect(10, 158, 294, 314),
    # 4 dedicated sub-rects inside arms_legs (308..680, 156..316)
    "arm_right": _rect(310, 240, 488, 314),
    "arm_left": _rect(496, 240, 678, 314),
    "leg_stand": _rect(310, 158, 488, 230),
    "leg_raised": _rect(496, 158, 678, 230),
    # hands + shoes inside (692..1014, 156..316)
    "hand_right": _rect(694, 242, 796, 314),
    "hand_left": _rect(804, 242, 906, 314),
    "fingers_pool": _rect(914, 242, 1012, 314),
    "shoe_stand": _rect(694, 158, 850, 232),
    "shoe_raised": _rect(858, 158, 1012, 232),
    # orbs & bells inside (8..640, 12..142)
    "fairy_orbs_band": _rect(10, 14, 638, 140),
    # caps_pool inside (652..1014, 12..142)
    "caps_pool": _rect(654, 14, 1012, 140),
}


class SubRectAllocator:
    """Packs small disjoint sub-rectangles inside a parent UV rect with guaranteed pixel padding."""

    def __init__(self, parent_rect, pad_px=4):
        self.u0, self.v0, self.u1, self.v1 = parent_rect
        self.pad_u = pad_px / TEX_SIZE
        self.pad_v = pad_px / TEX_SIZE
        self.cur_u = self.u0 + self.pad_u
        self.cur_v = self.v0 + self.pad_v
        self.row_h = 0.0

    def alloc(self, w_px, h_px):
        wu = w_px / TEX_SIZE
        hv = h_px / TEX_SIZE
        if self.cur_u + wu + self.pad_u > self.u1:
            self.cur_u = self.u0 + self.pad_u
            self.cur_v += self.row_h + self.pad_v
            self.row_h = 0.0
        assert self.cur_v + hv + self.pad_v <= self.v1 + 1e-9, (
            f"SubRectAllocator overflow! cur_v={self.cur_v*TEX_SIZE:.1f}, need {h_px}px, max={self.v1*TEX_SIZE:.1f}"
        )
        r = (self.cur_u, self.cur_v, self.cur_u + wu, self.cur_v + hv)
        self.cur_u += wu + self.pad_u
        self.row_h = max(self.row_h, hv)
        return r


# ---------------------------------------------------------------------------
# Color & Noise Utilities for Procedural Hand-Painted 1024x1024 PBR Atlas
# ---------------------------------------------------------------------------
def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)], dtype=np.float32) / 255.0


def uv_rect_to_px_slice(rect):
    """Return (y_top, y_bot, x_left, x_right) in numpy image coords (row 0 = top)."""
    u0, v0, u1, v1 = rect
    x0 = max(0, int(math.floor(u0 * TEX_SIZE)))
    x1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)))
    y0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)))
    y1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)))
    return y0, y1, x0, x1


def value_noise_2d(h, w, scale_y, scale_x, seed=42):
    rng = np.random.default_rng(seed)
    gh = max(2, int(scale_y))
    gw = max(2, int(scale_x))
    grid = rng.random((gh + 1, gw + 1), dtype=np.float32)
    yy = np.linspace(0, gh, h, endpoint=False)
    xx = np.linspace(0, gw, w, endpoint=False)
    yi = np.floor(yy).astype(np.int32)
    xi = np.floor(xx).astype(np.int32)
    yf = (yy - yi)[:, None]
    xf = (xx - xi)[None, :]
    # Smoothstep
    sy = yf * yf * (3.0 - 2.0 * yf)
    sx = xf * xf * (3.0 - 2.0 * xf)
    v00 = grid[yi[:, None], xi[None, :]]
    v10 = grid[yi[:, None], (xi + 1)[None, :]]
    v01 = grid[(yi + 1)[:, None], xi[None, :]]
    v11 = grid[(yi + 1)[:, None], (xi + 1)[None, :]]
    top = v00 * (1.0 - sx) + v10 * sx
    bot = v01 * (1.0 - sx) + v11 * sx
    return top * (1.0 - sy) + bot * sy


def fbm_2d(h, w, base_scale=8, octaves=4, seed=42):
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.5
    tot = 0.0
    for k in range(octaves):
        sc = base_scale * (2 ** k)
        acc += amp * value_noise_2d(h, w, sc, sc, seed=seed + k * 37)
        tot += amp
        amp *= 0.5
    return acc / max(tot, 1e-6)


# ---------------------------------------------------------------------------
# Geometry Helpers (Watertight, Zero-UV-Overlap, Parallel-Transport Frames)
# ---------------------------------------------------------------------------
def compute_pt_frames(points, initial_up=None):
    """Compute smooth parallel-transport (tangent, normal, binormal) frames along a polyline."""
    n = len(points)
    tangents = []
    for i in range(n):
        if i == 0:
            t = points[1] - points[0]
        elif i == n - 1:
            t = points[-1] - points[-2]
        else:
            t = points[i + 1] - points[i - 1]
        if t.length < 1e-9:
            t = Vector((0.0, 0.0, 1.0))
        else:
            t = t.normalized()
        tangents.append(t)

    if initial_up is None:
        ref = Vector((0.0, -1.0, 0.0)) if abs(tangents[0].dot(Vector((0.0, -1.0, 0.0)))) < 0.92 else Vector((1.0, 0.0, 0.0))
    else:
        ref = initial_up.normalized()
        if abs(tangents[0].dot(ref)) > 0.96:
            ref = Vector((1.0, 0.0, 0.0)) if abs(tangents[0].x) < 0.9 else Vector((0.0, 1.0, 0.0))

    n0 = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
    b0 = tangents[0].cross(n0).normalized()
    frames = [(tangents[0], n0, b0)]

    for i in range(1, n):
        t_prev, n_prev, _ = frames[-1]
        t_cur = tangents[i]
        axis = t_prev.cross(t_cur)
        if axis.length > 1e-7:
            axis.normalize()
            angle = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
            rot = Matrix.Rotation(angle, 3, axis)
            n_cur = (rot @ n_prev)
        else:
            n_cur = n_prev.copy()
        n_cur = (n_cur - t_cur * n_cur.dot(t_cur)).normalized()
        b_cur = t_cur.cross(n_cur).normalized()
        frames.append((t_cur, n_cur, b_cur))
    return frames


def _assign_quad_uv(f, uv_layer, u0, v0, u1, v1):
    """Assign clean rectangular UV coordinates to a 4-vertex face (ordered v00, v10, v11, v01)."""
    uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv


def _assign_tri_uv(f, uv_layer, uv0, uv1, uv2):
    for loop, uv in zip(f.loops, (uv0, uv1, uv2)):
        loop[uv_layer].uv = uv


def add_cap_fan(bm, uv_layer, ring_verts, center_pos, cap_rect, flip=False):
    """
    Create a clean watertight triangular fan cap on a closed ring, mapping it to a
    strictly non-overlapping circular disk inside `cap_rect` so zero-area UV tris == 0.
    """
    n = len(ring_verts)
    vc = bm.verts.new(center_pos)
    u0, v0, u1, v1 = cap_rect
    cu = 0.5 * (u0 + u1)
    cv = 0.5 * (v0 + v1)
    ru = 0.44 * (u1 - u0)
    rv = 0.44 * (v1 - v0)

    ring_uvs = [
        (cu + ru * math.cos(2.0 * math.pi * i / n), cv + rv * math.sin(2.0 * math.pi * i / n))
        for i in range(n)
    ]

    for i in range(n):
        j = (i + 1) % n
        if not flip:
            verts = (vc, ring_verts[i], ring_verts[j])
            uvs = ((cu, cv), ring_uvs[i], ring_uvs[j])
        else:
            verts = (vc, ring_verts[j], ring_verts[i])
            uvs = ((cu, cv), ring_uvs[j], ring_uvs[i])
        f = bm.faces.new(verts)
        f.smooth = True
        _assign_tri_uv(f, uv_layer, uvs[0], uvs[1], uvs[2])


def add_closed_tube(
    bm,
    uv_layer,
    points,
    radii_n,
    radii_b,
    n_seg,
    uv_rect,
    cap_alloc,
    initial_up=None,
    cap_push_start=0.35,
    cap_push_end=0.35,
    cap_size_px=12,
    cap_color_tag="dark",
    cap_registry=None,
    v_reverse=False,
):
    """
    Build a watertight lofted tube along `points` with elliptical cross-section (radii_n, radii_b),
    mapped cleanly to `uv_rect` (u = around circumference, v = along spine length),
    with rounded watertight end-cap fans mapped to tiny disjoint disk rects.
    """
    frames = compute_pt_frames(points, initial_up=initial_up)
    n_rings = len(points)
    rings = []

    for r_idx, (pt, (t, n_vec, b_vec)) in enumerate(zip(points, frames)):
        rn = radii_n[r_idx]
        rb = radii_b[r_idx]
        ring = []
        for s_idx in range(n_seg):
            ang = 2.0 * math.pi * s_idx / n_seg
            offset = n_vec * (rn * math.cos(ang)) + b_vec * (rb * math.sin(ang))
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    u0, v0, u1, v1 = uv_rect
    # Pad UV inside rect by 0.5 px for mipmap cleanliness
    du = 0.5 / TEX_SIZE
    dv = 0.5 / TEX_SIZE
    ua, ub = u0 + du, u1 - du
    va, vb = v0 + dv, v1 - dv

    # Compute arc-length parameter for uniform texel density along spine
    arc = [0.0]
    for i in range(1, n_rings):
        arc.append(arc[-1] + (points[i] - points[i - 1]).length)
    total_arc = max(arc[-1], 1e-6)
    v_params = [a / total_arc for a in arc]
    if v_reverse:
        v_params = [1.0 - vp for vp in v_params]

    for r_idx in range(n_rings - 1):
        rA = rings[r_idx]
        rB = rings[r_idx + 1]
        vA = va + (vb - va) * v_params[r_idx]
        vB = va + (vb - va) * v_params[r_idx + 1]
        for s_idx in range(n_seg):
            s_next = (s_idx + 1) % n_seg
            uA = ua + (ub - ua) * (s_idx / n_seg)
            uB = ua + (ub - ua) * ((s_idx + 1) / n_seg)
            f = bm.faces.new((rA[s_idx], rA[s_next], rB[s_next], rB[s_idx]))
            f.smooth = True
            _assign_quad_uv(f, uv_layer, uA, vA, uB, vB)

    # Start cap
    t0 = frames[0][0]
    r0_avg = 0.5 * (radii_n[0] + radii_b[0])
    c_start = points[0] - t0 * (r0_avg * cap_push_start)
    cap_r0 = cap_alloc.alloc(cap_size_px, cap_size_px)
    if cap_registry is not None:
        cap_registry.append((cap_r0, cap_color_tag))
    add_cap_fan(bm, uv_layer, rings[0], c_start, cap_r0, flip=True)

    # End cap
    t1 = frames[-1][0]
    r1_avg = 0.5 * (radii_n[-1] + radii_b[-1])
    c_end = points[-1] + t1 * (r1_avg * cap_push_end)
    cap_r1 = cap_alloc.alloc(cap_size_px, cap_size_px)
    if cap_registry is not None:
        cap_registry.append((cap_r1, cap_color_tag))
    add_cap_fan(bm, uv_layer, rings[-1], c_end, cap_r1, flip=False)

    return rings


def add_lathe_ornament(
    bm,
    uv_layer,
    origin,
    axis_down,
    profile_zr,
    n_seg,
    uv_rect,
    cap_alloc,
    cap_registry,
    top_tag="brass",
    bot_tag="gold_orb",
):
    """
    Build a continuous watertight revolution mesh (used for fairy-light lantern tassels
    and jester cap bells) along `axis_down` starting at `origin`.
    `profile_zr`: list of (z_along_axis, radius, v_tex_coord).
    """
    ax = axis_down.normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(ax.x) < 0.9 else Vector((0.0, 1.0, 0.0))
    u_vec = (ref - ax * ref.dot(ax)).normalized()
    v_vec = ax.cross(u_vec).normalized()

    rings = []
    for z_pos, rad, _vt in profile_zr:
        c = origin + ax * z_pos
        ring = []
        for s_idx in range(n_seg):
            ang = 2.0 * math.pi * s_idx / n_seg
            p = c + (u_vec * math.cos(ang) + v_vec * math.sin(ang)) * rad
            ring.append(bm.verts.new(p))
        rings.append(ring)

    u0, v0, u1, v1 = uv_rect
    du = 0.5 / TEX_SIZE
    dv = 0.5 / TEX_SIZE
    ua, ub = u0 + du, u1 - du
    va, vb = v0 + dv, v1 - dv

    for i in range(len(profile_zr) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        vA = va + (vb - va) * profile_zr[i][2]
        vB = va + (vb - va) * profile_zr[i + 1][2]
        for s_idx in range(n_seg):
            s_next = (s_idx + 1) % n_seg
            uA = ua + (ub - ua) * (s_idx / n_seg)
            uB = ua + (ub - ua) * ((s_idx + 1) / n_seg)
            # Winding: ax points "down", u_vec x v_vec = ax, so (rA[s], rB[s], rB[s+1], rA[s+1]) points OUTWARD
            f = bm.faces.new((rA[s_idx], rB[s_idx], rB[s_next], rA[s_next]))
            f.smooth = True
            for loop, uv in zip(f.loops, ((uA, vA), (uA, vB), (uB, vB), (uB, vA))):
                loop[uv_layer].uv = uv

    # Top cap (embedded inside skirt tip or horn tip)
    z_top, r_top, _ = profile_zr[0]
    c_top = origin + ax * (z_top - r_top * 0.25)
    cap_top = cap_alloc.alloc(10, 10)
    cap_registry.append((cap_top, top_tag))
    add_cap_fan(bm, uv_layer, rings[0], c_top, cap_top, flip=False)

    # Bottom cap (rounded lantern tip)
    z_bot, r_bot, _ = profile_zr[-1]
    c_bot = origin + ax * (z_bot + r_bot * 0.45)
    cap_bot = cap_alloc.alloc(10, 10)
    cap_registry.append((cap_bot, bot_tag))
    add_cap_fan(bm, uv_layer, rings[-1], c_bot, cap_bot, flip=True)


# ---------------------------------------------------------------------------
# Lullabane (`moon_harlequin`) Sculptural Mesh Builder
# ---------------------------------------------------------------------------
def build_character_mesh():
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    cap_alloc = SubRectAllocator(UV_ATLAS["caps_pool"], pad_px=4)
    finger_alloc = SubRectAllocator(UV_ATLAS["fingers_pool"], pad_px=3)
    orb_alloc = SubRectAllocator(UV_ATLAS["fairy_orbs_band"], pad_px=4)
    cap_registry = []  # list of (uv_rect, color_tag) so texture painter matches caps exactly!

    # -----------------------------------------------------------------------
    # 1. SCULPTED SMILING CRESCENT-MOON HEAD (Z ≈ 0.675 .. 0.915)
    # Iconic 3/4-profile smiling crescent moon curving to viewer's right (+X),
    # angled gently (-12 deg around Z) toward viewer (-Y) for captivating front read.
    # -----------------------------------------------------------------------
    head_yaw = Matrix.Rotation(math.radians(-12.0), 4, "Z")
    head_pivot = Vector((0.015, 0.005, 0.785))

    def head_xform(pt):
        return head_pivot + (head_yaw @ (pt - head_pivot))

    # Spine stations from upper brow tip (s=0) -> cheek (s=0.36) -> jaw (s=0.62) -> chin -> spiral curl tip (s=1)
    # Defined in local (x_c, z_c, radial_half_w, depth_y_half, normal_in_x, normal_in_z)
    # Build smooth parametric crescent + chin spiral!
    n_spine = 17
    n_half = 6  # 6 segments on front (-Y) face + 6 segments on back (+Y) face = 12 ring verts
    n_ring = n_half * 2

    # Smooth crescent spine coordinates (x, z) + radial half-width + Y half-thickness
    spine_ctrl = [
        # s,     x,      z,     rw,    ry,   nose_bump
        (0.00,  0.034, 0.912, 0.011, 0.012, 0.000),  # Upper brow horn tip
        (0.08,  0.005, 0.896, 0.024, 0.026, 0.000),  # Upper forehead
        (0.16, -0.014, 0.870, 0.038, 0.042, 0.000),  # Brow ridge
        (0.24, -0.025, 0.838, 0.049, 0.055, 0.000),  # Upper eye socket
        (0.32, -0.027, 0.804, 0.055, 0.062, 0.004),  # Mid eye / upper cheek
        (0.40, -0.020, 0.774, 0.056, 0.061, 0.028),  # Sculpted upturned nose peak!
        (0.48, -0.003, 0.746, 0.051, 0.056, 0.005),  # Below nose / upper lip
        (0.56,  0.024, 0.722, 0.044, 0.049, 0.000),  # Cheek-to-jaw transition
        (0.64,  0.062, 0.706, 0.037, 0.042, 0.000),  # Lower smiling chin arc
        (0.72,  0.106, 0.703, 0.031, 0.035, 0.000),  # Mid crescent chin
        (0.79,  0.147, 0.713, 0.025, 0.028, 0.000),  # Outer chin sweep
        (0.85,  0.180, 0.733, 0.020, 0.022, 0.000),  # Rising into chin curl
        (0.90,  0.197, 0.758, 0.015, 0.017, 0.000),  # Outer curl peak
        (0.94,  0.195, 0.781, 0.012, 0.013, 0.000),  # Smooth upper scroll
        (0.97,  0.178, 0.790, 0.010, 0.011, 0.000),  # Rounding inward
        (1.00,  0.165, 0.777, 0.008, 0.009, 0.000),  # Silky spiral curl tip!
    ]
    n_spine = len(spine_ctrl)

    # Compute local inward normal (pointing toward concave inner crescent side, roughly +X/+Z)
    moon_rings = []
    for i, (s_val, sx, sz, rw, ry, nose_b) in enumerate(spine_ctrl):
        if i == 0:
            tx = spine_ctrl[1][1] - sx
            tz = spine_ctrl[1][2] - sz
        elif i == n_spine - 1:
            tx = sx - spine_ctrl[i - 1][1]
            tz = sz - spine_ctrl[i - 1][2]
        else:
            tx = spine_ctrl[i + 1][1] - spine_ctrl[i - 1][1]
            tz = spine_ctrl[i + 1][2] - spine_ctrl[i - 1][2]
        tl = math.hypot(tx, tz)
        tx /= max(tl, 1e-9)
        tz /= max(tl, 1e-9)
        in_x = -tz
        in_z = tx

        ring = []
        for j in range(n_ring):
            ang = math.pi * (1.0 - 2.0 * j / n_ring)
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)

            rad_local = rw * cos_a
            if cos_a > 0.0:
                rad_local += nose_b * (cos_a ** 3)
            y_local = -ry * sin_a

            # Subtle sculptural eyelid & eye-socket relief on front cheek (-Y)
            if sin_a > 0.25 and 0.20 <= s_val <= 0.44:
                ds = (s_val - 0.31) / 0.075
                dc = (cos_a - 0.12) / 0.45
                d2 = ds * ds + dc * dc
                if d2 < 2.2:
                    recess = -0.0055 * math.exp(-d2 * 1.4)
                    lid_ridge = 0.0075 * math.exp(-((s_val - 0.275) / 0.028) ** 2 - ((cos_a - 0.14) / 0.36) ** 2)
                    y_local -= (recess + lid_ridge)

            if sin_a > 0.25 and 0.36 <= s_val <= 0.56:
                d_cheek = ((s_val - 0.45) / 0.08) ** 2 + ((cos_a + 0.08) / 0.48) ** 2
                y_local -= 0.0065 * math.exp(-d_cheek * 1.3)

            px = sx + in_x * rad_local
            pz = sz + in_z * rad_local
            pt_w = head_xform(Vector((px, y_local, pz)))
            ring.append(bm.verts.new(pt_w))
        moon_rings.append(ring)

    mf_u0, mf_v0, mf_u1, mf_v1 = UV_ATLAS["moon_front"]
    mb_u0, mb_v0, mb_u1, mb_v1 = UV_ATLAS["moon_back"]
    du = 0.5 / TEX_SIZE
    dv = 0.5 / TEX_SIZE

    for i in range(n_spine - 1):
        sA = spine_ctrl[i][0]
        sB = spine_ctrl[i + 1][0]
        rA = moon_rings[i]
        rB = moon_rings[i + 1]

        for j in range(n_ring):
            jn = (j + 1) % n_ring
            f = bm.faces.new((rA[j], rB[j], rB[jn], rA[jn]))
            f.smooth = True

            if j < n_half:
                t0 = j / n_half
                t1 = (j + 1) / n_half
                uA = (mf_u0 + du) + (mf_u1 - mf_u0 - 2 * du) * t0
                uB = (mf_u0 + du) + (mf_u1 - mf_u0 - 2 * du) * t1
                vA = (mf_v0 + dv) + (mf_v1 - mf_v0 - 2 * dv) * (1.0 - sA)
                vB = (mf_v0 + dv) + (mf_v1 - mf_v0 - 2 * dv) * (1.0 - sB)
            else:
                t0 = (j - n_half) / n_half
                t1 = (j - n_half + 1) / n_half
                uA = (mb_u0 + du) + (mb_u1 - mb_u0 - 2 * du) * t0
                uB = (mb_u0 + du) + (mb_u1 - mb_u0 - 2 * du) * t1
                vA = (mb_v0 + dv) + (mb_v1 - mb_v0 - 2 * dv) * (1.0 - sA)
                vB = (mb_v0 + dv) + (mb_v1 - mb_v0 - 2 * dv) * (1.0 - sB)

            for loop, uv in zip(f.loops, ((uA, vA), (uA, vB), (uB, vB), (uB, vA))):
                loop[uv_layer].uv = uv

    top_pt = head_xform(Vector((spine_ctrl[0][1] + 0.008, 0.0, spine_ctrl[0][2] + 0.006)))
    cap_m0 = cap_alloc.alloc(12, 12)
    cap_registry.append((cap_m0, "moon_parchment"))
    add_cap_fan(bm, uv_layer, moon_rings[0], top_pt, cap_m0, flip=False)

    bot_pt = head_xform(Vector((spine_ctrl[-1][1] - 0.003, 0.0, spine_ctrl[-1][2] - 0.005)))
    cap_m1 = cap_alloc.alloc(12, 12)
    cap_registry.append((cap_m1, "moon_parchment"))
    add_cap_fan(bm, uv_layer, moon_rings[-1], bot_pt, cap_m1, flip=True)

    # -----------------------------------------------------------------------
    # 2. MIDNIGHT-INDIGO JESTER HOOD + TWO CURVING HORNS WITH GLOWING BELLS
    # -----------------------------------------------------------------------
    hood_pts = [
        head_xform(Vector((-0.025, 0.012, 0.650))),
        head_xform(Vector((-0.044, 0.016, 0.700))),
        head_xform(Vector((-0.058, 0.020, 0.756))),
        head_xform(Vector((-0.062, 0.022, 0.812))),
        head_xform(Vector((-0.052, 0.019, 0.866))),
        head_xform(Vector((-0.024, 0.012, 0.908))),
        head_xform(Vector(( 0.028, 0.003, 0.916))),
    ]
    hood_rn = [0.054, 0.060, 0.065, 0.067, 0.061, 0.048, 0.017]
    hood_rb = [0.060, 0.066, 0.072, 0.074, 0.068, 0.052, 0.019]
    add_closed_tube(
        bm, uv_layer, hood_pts, hood_rn, hood_rb, n_seg=10,
        uv_rect=UV_ATLAS["hood"], cap_alloc=cap_alloc,
        initial_up=Vector((1.0, 0.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.35,
        cap_size_px=12, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    # 2b. Primary Tall Spiral Jester Horn (Viewer's LEFT / -X, cresting at Z ≈ 1.00!)
    horn_l_pts = [
        Vector((-0.028,  0.012, 0.892)),
        Vector((-0.048,  0.010, 0.946)),
        Vector((-0.086,  0.006, 0.984)),
        Vector((-0.134,  0.001, 0.992)),
        Vector((-0.184, -0.004, 0.972)),
        Vector((-0.222, -0.008, 0.930)),
        Vector((-0.230, -0.010, 0.880)),
        Vector((-0.204, -0.009, 0.842)),
        Vector((-0.166, -0.006, 0.846)),
        Vector((-0.150, -0.004, 0.878)),
    ]
    horn_l_r = [0.048, 0.043, 0.038, 0.033, 0.028, 0.023, 0.019, 0.015, 0.012, 0.010]
    add_closed_tube(
        bm, uv_layer, horn_l_pts, horn_l_r, horn_l_r, n_seg=8,
        uv_rect=UV_ATLAS["horn_left"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, -1.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.30,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    hl_dir = (horn_l_pts[-1] - horn_l_pts[-2]).normalized()
    bell_profile = [
        (-0.008, 0.009, 0.02),
        ( 0.000, 0.012, 0.18),
        ( 0.009, 0.018, 0.42),
        ( 0.020, 0.022, 0.65),
        ( 0.030, 0.017, 0.84),
        ( 0.036, 0.008, 0.97),
    ]
    orb_rects = []
    bell_l_rect = orb_alloc.alloc(50, 56)
    orb_rects.append((bell_l_rect, "cap_bell"))
    add_lathe_ornament(
        bm, uv_layer, horn_l_pts[-1], hl_dir, bell_profile, n_seg=8,
        uv_rect=bell_l_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
        top_tag="brass", bot_tag="gold_orb",
    )

    # 2c. Secondary Companion Jester Horn (Back-Right / +X, +Y — clean air gap from raised hand!)
    horn_r_pts = [
        Vector((-0.012,  0.026, 0.892)),
        Vector(( 0.022,  0.052, 0.938)),
        Vector(( 0.066,  0.080, 0.966)),
        Vector(( 0.114,  0.106, 0.964)),
        Vector(( 0.152,  0.124, 0.938)),
        Vector(( 0.168,  0.130, 0.898)),
        Vector(( 0.154,  0.120, 0.866)),
        Vector(( 0.130,  0.106, 0.864)),
    ]
    horn_r_r = [0.039, 0.034, 0.029, 0.025, 0.020, 0.016, 0.013, 0.010]
    add_closed_tube(
        bm, uv_layer, horn_r_pts, horn_r_r, horn_r_r, n_seg=8,
        uv_rect=UV_ATLAS["horn_right"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, -1.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.30,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    hr_dir = (horn_r_pts[-1] - horn_r_pts[-2]).normalized()
    bell_r_profile = [(z * 0.90, r * 0.90, vt) for (z, r, vt) in bell_profile]
    bell_r_rect = orb_alloc.alloc(50, 56)
    orb_rects.append((bell_r_rect, "cap_bell"))
    add_lathe_ornament(
        bm, uv_layer, horn_r_pts[-1], hr_dir, bell_r_profile, n_seg=8,
        uv_rect=bell_r_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
        top_tag="brass", bot_tag="gold_orb",
    )

    # -----------------------------------------------------------------------
    # 3. SCULPTED 8-POINT RUFFLED JESTER COLLAR (Solid Volumetric Thickness!)
    # -----------------------------------------------------------------------
    n_c_petals = 8
    n_c_theta = n_c_petals * 4  # 32 circumferential columns
    collar_rings = []
    for k in range(n_c_theta):
        th = 2.0 * math.pi * k / n_c_theta - math.pi * 0.5
        wave = 0.5 * (1.0 + math.cos(n_c_petals * (th + math.pi * 0.5)))
        tip_factor = wave ** 1.35

        r_in = 0.056
        r_mid = 0.095 + 0.020 * tip_factor
        r_out = 0.106 + 0.060 * tip_factor

        z_in = 0.686
        z_mid = 0.665 - 0.013 * tip_factor + 0.006 * math.sin(n_c_petals * (th + math.pi * 0.5) * 2.0)
        z_out = 0.646 - 0.036 * tip_factor

        thick_in = 0.014
        thick_mid = 0.012
        thick_out = 0.009

        cx, cy = math.cos(th), math.sin(th)
        pts_prof = [
            Vector((cx * r_in,  cy * r_in,  z_in  + thick_in * 0.5)),          # 0 inner top
            Vector((cx * r_mid, cy * r_mid, z_mid + thick_mid * 0.5)),         # 1 mid top
            Vector((cx * r_out, cy * r_out, z_out + thick_out * 0.35)),        # 2 outer top lip
            Vector((cx * r_out, cy * r_out, z_out - thick_out * 0.35)),        # 3 outer bot lip
            Vector((cx * r_mid, cy * r_mid, z_mid - thick_mid * 0.5)),         # 4 mid bot
            Vector((cx * r_in,  cy * r_in,  z_in  - thick_in * 0.5)),          # 5 inner bot
        ]
        collar_rings.append([bm.verts.new(p) for p in pts_prof])

    ct_u0, ct_v0, ct_u1, ct_v1 = UV_ATLAS["collar_top"]
    cb_u0, cb_v0, cb_u1, cb_v1 = UV_ATLAS["collar_bot"]
    for k in range(n_c_theta):
        kn = (k + 1) % n_c_theta
        rA = collar_rings[k]
        rB = collar_rings[kn]
        u_t0 = k / n_c_theta
        u_t1 = (k + 1) / n_c_theta
        # Top half: j = 0, 1, 2 (0->1, 1->2, 2->3) -> collar_top
        for j in range(3):
            f = bm.faces.new((rA[j], rB[j], rB[j + 1], rA[j + 1]))
            f.smooth = True
            uA = (ct_u0 + du) + (ct_u1 - ct_u0 - 2 * du) * u_t0
            uB = (ct_u0 + du) + (ct_u1 - ct_u0 - 2 * du) * u_t1
            vA = (ct_v0 + dv) + (ct_v1 - ct_v0 - 2 * dv) * (1.0 - j / 3.0)
            vB = (ct_v0 + dv) + (ct_v1 - ct_v0 - 2 * dv) * (1.0 - (j + 1) / 3.0)
            for loop, uv in zip(f.loops, ((uA, vA), (uB, vA), (uB, vB), (uA, vB))):
                loop[uv_layer].uv = uv
        # Bottom + inner closure: j = 3, 4, 5 (3->4, 4->5, 5->0) -> collar_bot
        for j_off in range(3):
            j = 3 + j_off
            jn = (j + 1) % 6
            f = bm.faces.new((rA[j], rB[j], rB[jn], rA[jn]))
            f.smooth = True
            uA = (cb_u0 + du) + (cb_u1 - cb_u0 - 2 * du) * u_t0
            uB = (cb_u0 + du) + (cb_u1 - cb_u0 - 2 * du) * u_t1
            vA = (cb_v0 + dv) + (cb_v1 - cb_v0 - 2 * dv) * (j_off / 3.0)
            vB = (cb_v0 + dv) + (cb_v1 - cb_v0 - 2 * dv) * ((j_off + 1) / 3.0)
            for loop, uv in zip(f.loops, ((uA, vA), (uB, vA), (uB, vB), (uA, vB))):
                loop[uv_layer].uv = uv

    # -----------------------------------------------------------------------
    # 4. RICH SWIRLING MIDNIGHT-INDIGO STARRY BELL SKIRT (Double-Walled Closed!)
    # Calibrated XY diameter ≈ 0.54 m so final bbox matches original 0.558 m Y depth!
    # -----------------------------------------------------------------------
    n_pleats = 8
    n_s_theta = n_pleats * 4  # 32 circumferential divisions
    skirt_v_stations = [
        # (s_frac, r_base, r_tip_add, z_base, z_tip_drop, flute_amp, is_outer)
        (0.00, 0.066, 0.000, 0.672, 0.000, 0.000, True),   # 0: tucked under collar
        (0.20, 0.086, 0.005, 0.638, 0.002, 0.004, True),   # 1: upper bodice waist
        (0.42, 0.126, 0.011, 0.602, 0.006, 0.008, True),   # 2: upper bell swell
        (0.66, 0.168, 0.019, 0.566, 0.015, 0.012, True),   # 3: mid bell fullness
        (0.86, 0.196, 0.028, 0.538, 0.026, 0.015, True),   # 4: lower bell flare
        (1.00, 0.206, 0.038, 0.526, 0.048, 0.016, True),   # 5: scalloped hem outer edge (r_tip ≈ 0.260!)
        # Thick rounded hem lip + closed inner lining returning to solid hip core
        (0.00, 0.202, 0.035, 0.517, 0.046, 0.014, False),  # 6: hem bottom bevel
        (0.50, 0.158, 0.016, 0.534, 0.014, 0.008, False),  # 7: inner mid lining
        (1.00, 0.080, 0.000, 0.548, 0.000, 0.000, False),  # 8: inner hip core ring
    ]

    skirt_rings = []
    scallop_tip_positions = []
    phase_offset = -math.pi * 0.5

    for st_idx, (s_frac, r_base, r_tip_add, z_base, z_tip_drop, flute_amp, _is_out) in enumerate(skirt_v_stations):
        ring = []
        for k in range(n_s_theta):
            th = phase_offset + 2.0 * math.pi * k / n_s_theta
            c_wave = math.cos(n_pleats * (th - phase_offset))
            tip_w = (0.5 * (1.0 + c_wave)) ** 1.30
            r = r_base + r_tip_add * tip_w + flute_amp * c_wave
            z = z_base - z_tip_drop * tip_w
            px = r * math.cos(th) * 1.03
            py = r * math.sin(th) * 0.96
            v = bm.verts.new(Vector((px, py, z)))
            ring.append(v)

            if st_idx == 5 and (k % 4 == 0):
                scallop_tip_positions.append((Vector((px, py, z)), th))
        skirt_rings.append(ring)

    so_u0, so_v0, so_u1, so_v1 = UV_ATLAS["skirt_outer"]
    si_u0, si_v0, si_u1, si_v1 = UV_ATLAS["skirt_inner"]

    for st_idx in range(5):
        rA = skirt_rings[st_idx]
        rB = skirt_rings[st_idx + 1]
        v_top_f = 1.0 - skirt_v_stations[st_idx][0]
        v_bot_f = 1.0 - skirt_v_stations[st_idx + 1][0]
        vA = (so_v0 + dv) + (so_v1 - so_v0 - 2 * dv) * v_top_f
        vB = (so_v0 + dv) + (so_v1 - so_v0 - 2 * dv) * v_bot_f
        for k in range(n_s_theta):
            kn = (k + 1) % n_s_theta
            uA = (so_u0 + du) + (so_u1 - so_u0 - 2 * du) * (k / n_s_theta)
            uB = (so_u0 + du) + (so_u1 - so_u0 - 2 * du) * ((k + 1) / n_s_theta)
            f = bm.faces.new((rA[k], rB[k], rB[kn], rA[kn]))
            f.smooth = True
            for loop, uv in zip(f.loops, ((uA, vA), (uA, vB), (uB, vB), (uB, vA))):
                loop[uv_layer].uv = uv

    for st_idx in range(5, 8):
        rA = skirt_rings[st_idx]
        rB = skirt_rings[st_idx + 1]
        fracA = (st_idx - 5) / 3.0
        fracB = (st_idx - 4) / 3.0
        vA = (si_v0 + dv) + (si_v1 - si_v0 - 2 * dv) * fracA
        vB = (si_v0 + dv) + (si_v1 - si_v0 - 2 * dv) * fracB
        for k in range(n_s_theta):
            kn = (k + 1) % n_s_theta
            uA = (si_u0 + du) + (si_u1 - si_u0 - 2 * du) * (k / n_s_theta)
            uB = (si_u0 + du) + (si_u1 - si_u0 - 2 * du) * ((k + 1) / n_s_theta)
            f = bm.faces.new((rA[k], rB[k], rB[kn], rA[kn]))
            f.smooth = True
            for loop, uv in zip(f.loops, ((uA, vA), (uA, vB), (uB, vB), (uB, vA))):
                loop[uv_layer].uv = uv

    cap_sk_top = cap_alloc.alloc(16, 16)
    cap_registry.append((cap_sk_top, "indigo_dark"))
    add_cap_fan(bm, uv_layer, skirt_rings[0], Vector((0.0, 0.0, 0.680)), cap_sk_top, flip=False)

    cap_sk_bot = cap_alloc.alloc(16, 16)
    cap_registry.append((cap_sk_bot, "indigo_deep"))
    add_cap_fan(bm, uv_layer, skirt_rings[8], Vector((0.0, 0.0, 0.535)), cap_sk_bot, flip=True)

    # -----------------------------------------------------------------------
    # 5. 8 SOLIDLY ATTACHED WARM AMBER-GOLD FAIRY-LIGHT ORBS + BRASS STEMS
    # Plump true spherical glowing fairy lights (radius 24 mm, span 46 mm!)
    # -----------------------------------------------------------------------
    fairy_profile = [
        (-0.012, 0.008, 0.02),  # Embedded solidly inside the thick scalloped skirt point
        ( 0.000, 0.011, 0.14),  # Brass top cap snug on skirt tip
        ( 0.018, 0.006, 0.34),  # Tapered brass tassel stem
        ( 0.028, 0.012, 0.48),  # Flared brass lantern socket cup
        ( 0.039, 0.022, 0.64),  # Upper fairy-light sphere dome
        ( 0.052, 0.025, 0.77),  # Plump glowing sphere equator!
        ( 0.065, 0.020, 0.90),  # Lower sphere curve
        ( 0.073, 0.009, 0.98),  # Bottom orb tip ring
    ]
    for idx, (tip_pos, th) in enumerate(scallop_tip_positions):
        out_dir = Vector((math.cos(th) * 0.09, math.sin(th) * 0.09, -1.0)).normalized()
        anchor = tip_pos + Vector((-math.cos(th) * 0.008, -math.sin(th) * 0.008, 0.002))
        f_rect = orb_alloc.alloc(58, 56)
        orb_rects.append((f_rect, "fairy_orb"))
        add_lathe_ornament(
            bm, uv_layer, anchor, out_dir, fairy_profile, n_seg=8,
            uv_rect=f_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
            top_tag="brass", bot_tag="gold_orb",
        )

    # -----------------------------------------------------------------------
    # 6. GRACEFUL CURVED STRIPED ARMS & EXPRESSIVE GLOVED HANDS
    # -----------------------------------------------------------------------
    def add_hand(wrist_pt, dir_out, dir_up, hand_uv_rect, side_sign):
        fwd = dir_out.normalized()
        up = (dir_up - fwd * dir_up.dot(fwd)).normalized()
        side = fwd.cross(up).normalized()
        if side_sign < 0:
            side = -side

        palm_pts = [
            wrist_pt - fwd * 0.008,
            wrist_pt + fwd * 0.016,
            wrist_pt + fwd * 0.038 - up * 0.004,
            wrist_pt + fwd * 0.048 - up * 0.006,
        ]
        palm_rn = [0.013, 0.015, 0.014, 0.011]
        palm_rb = [0.014, 0.021, 0.022, 0.018]
        add_closed_tube(
            bm, uv_layer, palm_pts, palm_rn, palm_rb, n_seg=8,
            uv_rect=hand_uv_rect, cap_alloc=cap_alloc,
            initial_up=up, cap_push_start=0.25, cap_push_end=0.35,
            cap_size_px=10, cap_color_tag="parchment_glove", cap_registry=cap_registry,
        )

        finger_specs = [
            (-0.014, -0.005, 0.040, 0.0072, 0.018),
            (-0.007,  0.004, 0.056, 0.0068, 0.022),
            ( 0.005,  0.005, 0.060, 0.0068, 0.024),
            ( 0.015,  0.001, 0.050, 0.0062, 0.022),
        ]
        for f_idx, (sp_s, sp_u, flen, br, curl) in enumerate(finger_specs):
            base = wrist_pt + fwd * (0.030 if f_idx == 0 else 0.042) + side * (sp_s * 0.9) + up * sp_u
            f_dir = (fwd + side * (sp_s * 14.0) + up * (sp_u * 12.0)).normalized()
            f_pts = [
                base - f_dir * 0.006,
                base + f_dir * (flen * 0.42) + up * (curl * 0.14),
                base + f_dir * flen          - up * (curl * 0.72),
            ]
            f_rad = [br, br * 0.78, br * 0.48]
            f_rect = finger_alloc.alloc(20, 14)
            cap_registry.append((f_rect, "finger_glove"))
            add_closed_tube(
                bm, uv_layer, f_pts, f_rad, f_rad, n_seg=6,
                uv_rect=f_rect, cap_alloc=cap_alloc,
                initial_up=up, cap_push_start=0.25, cap_push_end=0.45,
                cap_size_px=8, cap_color_tag="indigo_tip", cap_registry=cap_registry,
            )

    arm_r_pts = [
        Vector((-0.055,  0.002, 0.652)),
        Vector((-0.120, -0.008, 0.620)),
        Vector((-0.175, -0.018, 0.594)),
        Vector((-0.238, -0.036, 0.626)),
        Vector((-0.302, -0.052, 0.654)),
    ]
    arm_r_rad = [0.022, 0.019, 0.017, 0.015, 0.016]
    add_closed_tube(
        bm, uv_layer, arm_r_pts, arm_r_rad, arm_r_rad, n_seg=8,
        uv_rect=UV_ATLAS["arm_right"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, 0.0, 1.0)),
        cap_push_start=0.25, cap_push_end=0.25,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )
    add_hand(
        wrist_pt=arm_r_pts[-1],
        dir_out=Vector((-0.94, -0.22, -0.18)),
        dir_up=Vector((0.16, -0.20, 0.96)),
        hand_uv_rect=UV_ATLAS["hand_right"],
        side_sign=-1,
    )

    arm_l_pts = [
        Vector(( 0.055,  0.004, 0.652)),
        Vector(( 0.130,  0.012, 0.642)),
        Vector(( 0.202,  0.016, 0.650)),
        Vector(( 0.252, -0.004, 0.734)),
        Vector(( 0.298, -0.026, 0.816)),
    ]
    arm_l_rad = [0.022, 0.019, 0.017, 0.015, 0.016]
    add_closed_tube(
        bm, uv_layer, arm_l_pts, arm_l_rad, arm_l_rad, n_seg=8,
        uv_rect=UV_ATLAS["arm_left"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, 0.0, 1.0)),
        cap_push_start=0.25, cap_push_end=0.25,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )
    add_hand(
        wrist_pt=arm_l_pts[-1],
        dir_out=Vector((0.88, -0.24, 0.36)),
        dir_up=Vector((-0.34, -0.15, 0.92)),
        hand_uv_rect=UV_ATLAS["hand_left"],
        side_sign=+1,
    )

    # -----------------------------------------------------------------------
    # 7. GRACEFUL DANCING HARLEQUIN LEGS & CURLED JESTER SHOES (Resting solidly on Z=0!)
    # -----------------------------------------------------------------------
    leg_s_pts = [
        Vector(( 0.016,  0.004, 0.555)),
        Vector(( 0.012,  0.002, 0.455)),
        Vector(( 0.002, -0.002, 0.350)),
        Vector((-0.010,  0.000, 0.240)),
        Vector((-0.018,  0.002, 0.140)),
        Vector((-0.022,  0.002, 0.068)),
    ]
    leg_s_rad = [0.030, 0.026, 0.022, 0.023, 0.019, 0.017]
    add_closed_tube(
        bm, uv_layer, leg_s_pts, leg_s_rad, leg_s_rad, n_seg=8,
        uv_rect=UV_ATLAS["leg_stand"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, -1.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.25,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    shoe_s_pts = [
        Vector((-0.028,  0.004, 0.088)),
        Vector((-0.038,  0.004, 0.044)),
        Vector((-0.020,  0.002, 0.024)),
        Vector(( 0.018, -0.004, 0.022)),
        Vector(( 0.058, -0.012, 0.025)),
        Vector(( 0.092, -0.020, 0.044)),
        Vector(( 0.104, -0.024, 0.070)),
        Vector(( 0.090, -0.021, 0.090)),
        Vector(( 0.070, -0.016, 0.084)),
    ]
    shoe_s_rn = [0.024, 0.028, 0.024, 0.022, 0.018, 0.014, 0.011, 0.009, 0.007]
    shoe_s_rb = [0.025, 0.030, 0.031, 0.029, 0.021, 0.015, 0.012, 0.009, 0.007]
    shoe_s_rings = add_closed_tube(
        bm, uv_layer, shoe_s_pts, shoe_s_rn, shoe_s_rb, n_seg=8,
        uv_rect=UV_ATLAS["shoe_stand"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, 0.0, 1.0)),
        cap_push_start=0.22, cap_push_end=0.35,
        cap_size_px=10, cap_color_tag="indigo_velvet", cap_registry=cap_registry,
    )
    for ring in shoe_s_rings[1:5]:
        for v in ring:
            if v.co.z < 0.009:
                v.co.z = 0.0

    ss_dir = (shoe_s_pts[-1] - shoe_s_pts[-2]).normalized()
    toe_bell_prof = [(z * 0.45, r * 0.48, vt) for (z, r, vt) in bell_profile]
    tb_s_rect = orb_alloc.alloc(36, 44)
    orb_rects.append((tb_s_rect, "cap_bell"))
    add_lathe_ornament(
        bm, uv_layer, shoe_s_pts[-1], ss_dir, toe_bell_prof, n_seg=6,
        uv_rect=tb_s_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
        top_tag="brass", bot_tag="gold_orb",
    )

    leg_r_pts = [
        Vector((-0.026,  0.002, 0.555)),
        Vector((-0.056, -0.014, 0.460)),
        Vector((-0.098, -0.034, 0.365)),
        Vector((-0.146, -0.052, 0.390)),
        Vector((-0.194, -0.068, 0.415)),
        Vector((-0.214, -0.074, 0.422)),
    ]
    leg_r_rad = [0.029, 0.025, 0.022, 0.021, 0.018, 0.016]
    add_closed_tube(
        bm, uv_layer, leg_r_pts, leg_r_rad, leg_r_rad, n_seg=8,
        uv_rect=UV_ATLAS["leg_raised"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, 0.0, 1.0)),
        cap_push_start=0.25, cap_push_end=0.25,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    shoe_r_pts = [
        Vector((-0.208, -0.072, 0.428)),
        Vector((-0.228, -0.078, 0.402)),
        Vector((-0.244, -0.082, 0.368)),
        Vector((-0.256, -0.084, 0.332)),
        Vector((-0.246, -0.080, 0.302)),
        Vector((-0.220, -0.072, 0.296)),
        Vector((-0.204, -0.068, 0.314)),
    ]
    shoe_r_rn = [0.023, 0.025, 0.022, 0.018, 0.014, 0.010, 0.007]
    shoe_r_rb = [0.023, 0.025, 0.024, 0.020, 0.015, 0.011, 0.007]
    add_closed_tube(
        bm, uv_layer, shoe_r_pts, shoe_r_rn, shoe_r_rb, n_seg=8,
        uv_rect=UV_ATLAS["shoe_raised"], cap_alloc=cap_alloc,
        initial_up=Vector((1.0, 0.0, 0.0)),
        cap_push_start=0.22, cap_push_end=0.35,
        cap_size_px=10, cap_color_tag="indigo_velvet", cap_registry=cap_registry,
    )

    sr_dir = (shoe_r_pts[-1] - shoe_r_pts[-2]).normalized()
    tb_r_rect = orb_alloc.alloc(36, 44)
    orb_rects.append((tb_r_rect, "cap_bell"))
    add_lathe_ornament(
        bm, uv_layer, shoe_r_pts[-1], sr_dir, toe_bell_prof, n_seg=6,
        uv_rect=tb_r_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
        top_tag="brass", bot_tag="gold_orb",
    )

    # -----------------------------------------------------------------------
    # 8. FINALIZE TOPOLOGY, NORMALIZE TO EXACT 1.000 m HEIGHT & Z_min = 0.000,
    #    ENFORCE OUTWARD NORMALS & ZERO OPPOSING-NORMAL SHARP-EDGE RULE!
    # -----------------------------------------------------------------------
    # Triangulate cleanly first so sharp-edge angle check evaluates final triangles
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Verify every single connected shell has positive signed volume (outward normals)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    visited = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        shell = []
        stack = [f]
        visited.add(f.index)
        while stack:
            cf = stack.pop()
            shell.append(cf)
            for e in cf.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)
        vol = sum(sf.verts[0].co.dot(sf.verts[1].co.cross(sf.verts[2].co)) / 6.0 for sf in shell)
        if vol < 0.0:
            bmesh.ops.reverse_faces(bm, faces=shell)

    # Normalize exact unit height = 1.00000 m, centered X/Y symmetrically around origin, Z_min = 0.00000
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    z_min, z_max = min(zs), max(zs)
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    scale = 1.0 / (z_max - z_min)

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - z_min) * scale

    # Apply the verified Round-3 zero-opposing-normal dihedral sharp-edge rule!
    bm.normal_update()
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(52.0))

    mesh = bpy.data.meshes.new(ASSET_NAME)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID

    return obj, cap_registry, orb_rects


# ---------------------------------------------------------------------------
# Procedural Hand-Painted 4 x 1024x1024 PBR Texture Suite
# (Albedo sRGB, ORM Non-Color, Tangent Normal Non-Color, Emissive sRGB)
# ---------------------------------------------------------------------------
def paint_pbr_textures(cap_registry, orb_rects):
    H = W = TEX_SIZE
    albedo = np.zeros((H, W, 3), dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.72, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Core palette (faithful to moon_harlequin.jpg + nocturnal fairy-light prompt!)
    C_MOON_LIGHT = hex_rgb("#F4DC9E")
    C_MOON_MID   = hex_rgb("#E4BA66")
    C_MOON_SHADE = hex_rgb("#C4944A")
    C_INDIGO_DK  = hex_rgb("#191D42")
    C_INDIGO_MID = hex_rgb("#262D62")
    C_INDIGO_HI  = hex_rgb("#374082")
    C_INDIGO_VEL = hex_rgb("#2A265A")
    C_CREAM_STR  = hex_rgb("#E9D3A0")
    C_CREAM_SHD  = hex_rgb("#CBB07A")
    C_GOLD_STAR  = hex_rgb("#F8D46B")
    C_GOLD_BRIGHT= hex_rgb("#FFF0A8")
    C_BRASS      = hex_rgb("#C8993B")
    C_ORB_CORE   = hex_rgb("#FFF1AE")
    C_ORB_MID    = hex_rgb("#FFDA6B")
    C_ORB_RIM    = hex_rgb("#E29D30")
    C_BLUSH      = hex_rgb("#DF857C")
    C_PLUM_EYE   = hex_rgb("#42376E")
    C_LID_LAV    = hex_rgb("#685A94")
    C_INK        = hex_rgb("#161229")

    # Fill entire background with deep indigo to prevent any mip bleed at atlas edges
    albedo[:, :] = C_INDIGO_DK

    # Global fine painterly fabric/porcelain grain
    grain = fbm_2d(H, W, base_scale=24, octaves=4, seed=101)
    fine_weave = 0.5 + 0.5 * (
        np.sin(np.arange(W)[None, :] * 0.9) * np.sin(np.arange(H)[:, None] * 0.9)
    )

    # Helper to draw PIL artwork on top of numpy float buffer
    def draw_pil_layer(rect, draw_fn):
        y0, y1, x0, x1 = uv_rect_to_px_slice(rect)
        rw, rh = x1 - x0, y1 - y0
        im = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
        dr = ImageDraw.Draw(im)
        draw_fn(dr, rw, rh)
        arr = np.asarray(im, dtype=np.float32) / 255.0
        return y0, y1, x0, x1, arr

    def alpha_blend(buf, y0, y1, x0, x1, rgba):
        a = rgba[..., 3:4]
        buf[y0:y1, x0:x1] = buf[y0:y1, x0:x1] * (1.0 - a) + rgba[..., :3] * a

    # -----------------------------------------------------------------------
    # 1. CRESCENT MOON FRONT FACE (UV_ATLAS["moon_front"])
    #    u: 0 (outer hood edge) -> 1 (inner concave nose/smile edge)
    #    v: 1 (top brow tip, py=0) -> 0 (bottom chin spiral tip, py=rh)
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["moon_front"])
    rh, rw = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
    u_g = xx / max(rw - 1, 1)
    s_g = yy / max(rh - 1, 1)  # 0 at brow tip, 1 at chin spiral!

    # Warm antique parchment/butter-gold sculptural gradient
    cheek_glow = np.exp(-((s_g - 0.38) / 0.30) ** 2 - ((u_g - 0.52) / 0.42) ** 2)
    g_loc = grain[y0:y1, x0:x1]
    moon_col = (
        C_MOON_MID[None, None, :] * (1.0 - 0.55 * cheek_glow[..., None])
        + C_MOON_LIGHT[None, None, :] * (0.55 * cheek_glow[..., None])
    )
    # Warm shaded border near outer hood seam (u < 0.18) and lower chin underside
    edge_sh = np.clip((0.20 - u_g) / 0.20, 0.0, 1.0)
    moon_col = moon_col * (1.0 - 0.32 * edge_sh[..., None]) + C_MOON_SHADE[None, None, :] * (0.32 * edge_sh[..., None])
    moon_col = np.clip(moon_col + (g_loc[..., None] - 0.5) * 0.08, 0.0, 1.0)

    # Soft rosy cheek blush (warmer & more luminous around spiral cheek swirl s ≈ 0.44, u ≈ 0.46)
    blush_m = np.exp(-((s_g - 0.445) / 0.085) ** 2 - ((u_g - 0.465) / 0.16) ** 2)
    moon_col = moon_col * (1.0 - 0.50 * blush_m[..., None]) + C_BLUSH[None, None, :] * (0.50 * blush_m[..., None])

    # Soft twilight violet shadow around sleepy eye socket (s ≈ 0.31, u ≈ 0.56)
    sock_m = np.exp(-((s_g - 0.31) / 0.072) ** 2 - ((u_g - 0.56) / 0.16) ** 2)
    moon_col = moon_col * (1.0 - 0.52 * sock_m[..., None]) + C_PLUM_EYE[None, None, :] * (0.52 * sock_m[..., None])

    albedo[y0:y1, x0:x1] = moon_col
    ao[y0:y1, x0:x1] = 1.0 - 0.24 * edge_sh - 0.14 * sock_m
    rough[y0:y1, x0:x1] = 0.54 + 0.08 * g_loc  # Satin antique painted papier-mache / porcelain
    metal[y0:y1, x0:x1] = 0.02
    height[y0:y1, x0:x1] = 0.52 + 0.08 * g_loc - 0.10 * sock_m

    # Paint crisp whimsical sleepy crescent eye, cheek spiral swirl, silky Bezier smile, and hood stitches!
    def _paint_moon_details(dr, w, h):
        # 1) Sleepy dark-ringed crescent eye at (cx=0.56*w, cy=0.31*h)
        ex, ey = int(0.56 * w), int(0.31 * h)
        erx, ery = int(0.115 * w), int(0.060 * h)
        # Outer dark violet eye ring
        dr.ellipse((ex - erx - 6, ey - ery - 6, ex + erx + 6, ey + ery + 6), fill=(52, 43, 88, 215))
        # Cream-gold sclera (lower half visible under heavy sleepy eyelid)
        dr.ellipse((ex - erx, ey - ery, ex + erx, ey + ery), fill=(248, 232, 185, 255))
        # Warm golden-amber sleepy iris + inner glow
        ir = int(ery * 0.80)
        dr.ellipse((ex - ir + 2, ey - ir + 4, ex + ir + 2, ey + ir + 4), fill=(214, 168, 62, 255))
        dr.ellipse((ex - ir + 5, ey - ir + 7, ex + ir - 1, ey + ir + 1), fill=(238, 198, 92, 255))
        # Dark crescent pupil
        pr = int(ir * 0.54)
        dr.ellipse((ex - pr + 3, ey - pr + 4, ex + pr + 3, ey + pr + 4), fill=(18, 14, 34, 255))
        # Tiny crisp warm specular glint!
        dr.ellipse((ex - pr + 6, ey - 1, ex - pr + 13, ey + 6), fill=(255, 250, 228, 255))
        # Smooth drooping sleepy twilight-lavender upper eyelid (curved arc, no boxy rectangle!)
        dr.pieslice((ex - erx - 2, ey - ery - 4, ex + erx + 2, ey + ery + 4), 182, 358, fill=(104, 88, 148, 255))
        dr.chord((ex - erx - 2, ey - ery + 2, ex + erx + 2, ey + 10), 0, 180, fill=(104, 88, 148, 255))
        # Subtle soft lavender highlight on eyelid crest
        dr.arc((ex - erx + 6, ey - ery + 2, ex + erx - 6, ey + 2), 205, 335, fill=(146, 130, 188, 200), width=3)
        # Bold dark curved lash line + whimsical winged outer eyelash!
        dr.arc((ex - erx - 3, ey - ery - 3, ex + erx + 3, ey + ery + 3), 185, 355, fill=(22, 18, 42, 255), width=4)
        lash_pts = []
        for k in range(18):
            t = k / 17.0
            lx = (ex - erx - 6) + (2 * erx + 10) * t
            ly = ey + 2 + int(4.5 * math.sin(math.pi * t))
            lash_pts.append((lx, ly))
        dr.line(lash_pts, fill=(20, 16, 38, 255), width=5)
        dr.line([(ex - erx - 10, ey - 3), (ex - erx - 2, ey + 2)], fill=(20, 16, 38, 255), width=3)
        # Delicate arched eyebrow above eye
        dr.arc((ex - erx - 6, ey - ery - 18, ex + erx + 6, ey + 6), 202, 336, fill=(40, 32, 68, 235), width=4)

        # 2) Whimsical twilight cheek spiral swirl (signature motif from moon_harlequin.jpg!)
        sx_c, sy_c = int(0.45 * w), int(0.445 * h)
        pts_sp = []
        for k in range(56):
            t = k / 55.0
            ang = t * 2.55 * 2.0 * math.pi + 0.4
            rad = (0.012 + 0.068 * t) * min(w, h)
            pts_sp.append((sx_c + rad * math.cos(ang), sy_c + rad * math.sin(ang)))
        dr.line(pts_sp, fill=(78, 66, 126, 210), width=4)

        # 3) Silky smooth cubic-Bezier whimsical crescent smile sweeping gracefully into chin!
        p0 = (0.60 * w, 0.455 * h)
        p1 = (0.76 * w, 0.560 * h)
        p2 = (0.85 * w, 0.745 * h)
        p3 = (0.72 * w, 0.910 * h)
        smile_pts = []
        for k in range(44):
            t = k / 43.0
            mt = 1.0 - t
            bx = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
            by = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
            smile_pts.append((bx, by))
        dr.line(smile_pts, fill=(36, 26, 58, 245), width=5)
        # Soft warm shadow lip highlight alongside smile
        dr.line([(x - 2, y + 1) for (x, y) in smile_pts[4:-4]], fill=(142, 94, 78, 120), width=2)
        # Delicate harlequin stitch cross-ticks along the smooth smile curve
        for k in range(6, len(smile_pts) - 6, 6):
            q0, q1 = smile_pts[k - 1], smile_pts[k + 1]
            mx, my = smile_pts[k]
            dx, dy = q1[0] - q0[0], q1[1] - q0[1]
            ln = max(math.hypot(dx, dy), 1.0)
            nx, ny = -dy / ln * 5.0, dx / ln * 5.0
            dr.line([(mx - nx, my - ny), (mx + nx, my + ny)], fill=(48, 36, 76, 175), width=2)

        # 4) Subtle chin spiral accent line
        c_pts = []
        cx_s, cy_s = int(0.55 * w), int(0.955 * h)
        for k in range(28):
            t = k / 27.0
            ang = t * 1.8 * 2.0 * math.pi
            rad = (0.006 + 0.032 * t) * min(w, h)
            c_pts.append((cx_s + rad * math.cos(ang), cy_s + rad * math.sin(ang)))
        dr.line(c_pts, fill=(44, 34, 72, 195), width=3)

        # 5) Hand-stitched outer seam where moon joins midnight jester hood (u ≈ 0.08)
        for k in range(18):
            py = int((0.08 + 0.52 * k / 17.0) * h)
            dr.line([(int(0.03 * w), py), (int(0.11 * w), py + 2)], fill=(70, 56, 98, 195), width=3)

    _, _, _, _, m_rgba = draw_pil_layer(UV_ATLAS["moon_front"], _paint_moon_details)
    alpha_blend(albedo, y0, y1, x0, x1, m_rgba)
    height[y0:y1, x0:x1] -= 0.08 * m_rgba[..., 3]

    # Moon Back Half (UV_ATLAS["moon_back"]) — warm antique parchment with soft crescent shading
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["moon_back"])
    rh, rw = y1 - y0, x1 - x0
    g_b = grain[y0:y1, x0:x1]
    u_b = np.linspace(0.0, 1.0, rw)[None, :]
    albedo[y0:y1, x0:x1] = (
        C_MOON_MID[None, None, :] * (1.0 - 0.30 * u_b[..., None])
        + C_MOON_SHADE[None, None, :] * (0.30 * u_b[..., None])
        + (g_b[..., None] - 0.5) * 0.07
    )
    rough[y0:y1, x0:x1] = 0.58 + 0.06 * g_b
    height[y0:y1, x0:x1] = 0.50 + 0.06 * g_b

    # -----------------------------------------------------------------------
    # 2. RICH SWIRLING MIDNIGHT-INDIGO STARRY BELL SKIRT (UV_ATLAS["skirt_outer"])
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["skirt_outer"])
    rh, rw = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
    u_s = xx / max(rw - 1, 1)
    v_down = yy / max(rh - 1, 1)
    g_s = grain[y0:y1, x0:x1]
    w_s = fine_weave[y0:y1, x0:x1]

    pleat_cos = np.cos(2.0 * math.pi * 8.0 * u_s)
    sk_col = (
        C_INDIGO_DK[None, None, :] * (0.46 - 0.24 * pleat_cos[..., None])
        + C_INDIGO_MID[None, None, :] * (0.34 + 0.10 * v_down[..., None])
        + C_INDIGO_HI[None, None, :] * np.clip(0.20 + 0.22 * pleat_cos[..., None] + 0.12 * v_down[..., None], 0.0, 0.54)
    )
    valley_band = np.exp(-((pleat_cos + 1.0) / 0.36) ** 2) * np.clip((v_down - 0.20) / 0.45, 0.0, 1.0)
    sk_col = sk_col * (1.0 - 0.24 * valley_band[..., None]) + C_CREAM_SHD[None, None, :] * (0.24 * valley_band[..., None])
    sk_col = np.clip(sk_col + (g_s[..., None] - 0.5) * 0.08, 0.0, 1.0)

    albedo[y0:y1, x0:x1] = sk_col
    ao[y0:y1, x0:x1] = np.clip(0.86 + 0.14 * pleat_cos - 0.18 * (1.0 - v_down) ** 2, 0.55, 1.0)
    rough[y0:y1, x0:x1] = 0.78 + 0.08 * g_s - 0.04 * w_s
    metal[y0:y1, x0:x1] = 0.03
    height[y0:y1, x0:x1] = 0.50 + 0.06 * w_s + 0.07 * pleat_cos

    def _paint_skirt_gold(dr_alb, dr_emi, dr_met, w, h):
        # 1) Golden embroidered trim band along scalloped hem
        hem_y = int(0.932 * h)
        dr_alb.rectangle((0, hem_y, w, h), fill=(228, 186, 84, 240))
        dr_met.rectangle((0, hem_y, w, h), fill=(200, 200, 200, 255))
        dr_alb.line([(0, hem_y - 4), (w, hem_y - 4)], fill=(250, 218, 118, 225), width=2)
        dr_emi.line([(0, hem_y + 2), (w, hem_y + 2)], fill=(102, 76, 24, 255), width=3)

        # 2) On each of the 8 pleat panels: aspect-corrected swirling golden spiral,
        #    luminous golden crescent moon, and delicate localized constellation arc!
        panel_w = w / 8.0
        rng = np.random.default_rng(777)
        for p in range(8):
            cx = (p * panel_w) % w
            centers_x = [cx, cx + w] if p == 0 else [cx]
            for px_c in centers_x:
                # Aspect-corrected swirling golden galaxy spiral on lower-mid pleat bell!
                sy = int(0.64 * h)
                pts = []
                for k in range(60):
                    t = k / 59.0
                    ang = t * 2.35 * 2.0 * math.pi + p * 0.35
                    rx = (0.04 + 0.30 * t) * panel_w
                    ry = rx * 1.45  # Counteract bell flare foreshortening so spiral reads round!
                    pts.append((px_c + rx * math.cos(ang), sy + ry * math.sin(ang)))
                dr_alb.line(pts, fill=(248, 212, 108, 240), width=3)
                dr_met.line(pts, fill=(185, 185, 185, 255), width=3)
                dr_emi.line(pts, fill=(120, 90, 28, 210), width=2)

                # Luminous golden crescent moon on upper-mid pleat crest!
                my = int(0.34 * h)
                mr = int(panel_w * 0.13)
                dr_alb.ellipse((px_c - mr, my - int(mr * 1.25), px_c + mr, my + int(mr * 1.25)), fill=(254, 228, 134, 248))
                dr_alb.ellipse((px_c - mr + int(mr * 0.56), my - int(mr * 1.25) - 2,
                                px_c + mr + int(mr * 0.56), my + int(mr * 1.25) - 2),
                               fill=(36, 42, 92, 248))
                dr_emi.ellipse((px_c - mr, my - int(mr * 1.25), px_c + mr, my + int(mr * 1.25)), fill=(145, 110, 36, 225))
                dr_emi.ellipse((px_c - mr + int(mr * 0.56), my - int(mr * 1.25) - 2,
                                px_c + mr + int(mr * 0.56), my + int(mr * 1.25) - 2),
                               fill=(0, 0, 0, 255))

            # Subtle gothic stitch ticks along valley seam between pleats
            vx = (p + 0.5) * panel_w
            for st_k in range(7):
                yy_s = int((0.20 + 0.64 * st_k / 6.0) * h)
                dr_alb.line([(vx - 4, yy_s), (vx + 4, yy_s)], fill=(232, 204, 146, 200), width=2)

            # Graceful compact constellation arc in mid-upper panel (no jarring long vertical streaks!)
            base_x = (p + 0.30) * panel_w
            base_y = (0.24 + 0.24 * (p % 2)) * h
            offsets = [(0.0, 0.0), (0.14 * panel_w, -0.05 * h), (0.28 * panel_w, 0.02 * h), (0.38 * panel_w, -0.07 * h)]
            c_nodes = [(base_x + ox, base_y + oy) for (ox, oy) in offsets]
            for n_k in range(len(c_nodes) - 1):
                dr_alb.line([c_nodes[n_k], c_nodes[n_k + 1]], fill=(224, 192, 106, 135), width=1)
            for (nx, ny) in c_nodes:
                sr = 3
                dr_alb.line([(nx - sr * 2, ny), (nx + sr * 2, ny)], fill=(255, 240, 168, 245), width=1)
                dr_alb.line([(nx, ny - sr * 3), (nx, ny + sr * 3)], fill=(255, 240, 168, 245), width=1)
                dr_alb.ellipse((nx - sr, ny - sr, nx + sr, ny + sr), fill=(255, 246, 188, 255))
                dr_emi.ellipse((nx - sr, ny - sr, nx + sr, ny + sr), fill=(185, 142, 52, 255))
                dr_met.ellipse((nx - sr, ny - sr, nx + sr, ny + sr), fill=(190, 190, 190, 255))

        # Fine scattered golden stardust across whole skirt
        for _ in range(125):
            sx = rng.random() * w
            sy = (0.08 + 0.82 * rng.random()) * h
            rx = 1 if rng.random() < 0.7 else 2
            ry = int(rx * 1.4)
            dr_alb.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(255, 238, 170, 230))
            dr_emi.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(155, 118, 42, 235))

    im_sa = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_se = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_sm = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    _paint_skirt_gold(ImageDraw.Draw(im_sa), ImageDraw.Draw(im_se), ImageDraw.Draw(im_sm), rw, rh)
    arr_sa = np.asarray(im_sa, dtype=np.float32) / 255.0
    arr_se = np.asarray(im_se, dtype=np.float32) / 255.0
    arr_sm = np.asarray(im_sm, dtype=np.float32) / 255.0
    alpha_blend(albedo, y0, y1, x0, x1, arr_sa)
    alpha_blend(emissive, y0, y1, x0, x1, arr_se)
    m_mask = arr_sm[..., 3] * arr_sm[..., 0]
    metal[y0:y1, x0:x1] = np.maximum(metal[y0:y1, x0:x1], m_mask * 0.72)
    rough[y0:y1, x0:x1] = rough[y0:y1, x0:x1] * (1.0 - m_mask * 0.55) + 0.28 * (m_mask * 0.55)
    height[y0:y1, x0:x1] += 0.08 * arr_sa[..., 3]

    # Skirt Inner Lining (UV_ATLAS["skirt_inner"])
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["skirt_inner"])
    rh, rw = y1 - y0, x1 - x0
    v_in = np.linspace(0.0, 1.0, rh)[:, None]
    albedo[y0:y1, x0:x1] = C_INDIGO_DK[None, None, :] * (0.95 - 0.30 * v_in[..., None])
    ao[y0:y1, x0:x1] = 0.75 - 0.25 * v_in
    rough[y0:y1, x0:x1] = 0.85

    # -----------------------------------------------------------------------
    # 3. JESTER HOOD & TWO STAR-SPECKLED STRIPED HORNS
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["hood"])
    rh, rw = y1 - y0, x1 - x0
    g_h = grain[y0:y1, x0:x1]
    albedo[y0:y1, x0:x1] = np.clip(C_INDIGO_MID[None, None, :] * (0.85 + 0.30 * g_h[..., None]), 0.0, 1.0)
    rough[y0:y1, x0:x1] = 0.76 + 0.08 * g_h
    height[y0:y1, x0:x1] = 0.50 + 0.08 * g_h

    im_ha = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_he = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    dh_a, dh_e = ImageDraw.Draw(im_ha), ImageDraw.Draw(im_he)
    rng_h = np.random.default_rng(202)
    for _ in range(38):
        sx, sy = rng_h.random() * rw, rng_h.random() * rh
        r = 1 if rng_h.random() < 0.7 else 2
        dh_a.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(252, 226, 134, 230))
        dh_e.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(150, 114, 38, 220))
    # Hand-stitched accent band along upper brow rim (py ≈ 0.08..0.15 where v ≈ 1!)
    for k in range(12):
        xx_s = int((0.10 + 0.80 * k / 11.0) * rw)
        dh_a.line([(xx_s, int(0.08 * rh)), (xx_s + 2, int(0.14 * rh))], fill=(232, 204, 144, 200), width=2)
    alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_ha, dtype=np.float32) / 255.0)
    alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_he, dtype=np.float32) / 255.0)

    # Horns (Left & Right): bold alternating midnight-indigo & cream-parchment harlequin stripes
    # + aspect-corrected crisp golden star speckles on the indigo stripes!
    for horn_key, n_stripes, seed_h in [("horn_left", 11, 303), ("horn_right", 9, 404)]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[horn_key])
        rh, rw = y1 - y0, x1 - x0
        v_str = np.linspace(0.0, 1.0, rh)[:, None]
        stripe = np.clip(0.5 + 4.5 * np.sin(2.0 * math.pi * (n_stripes * 0.5) * v_str), 0.0, 1.0)
        g_loc = grain[y0:y1, x0:x1]
        col = (
            C_INDIGO_MID[None, None, :] * stripe[..., None]
            + C_CREAM_STR[None, None, :] * (1.0 - stripe[..., None])
        )
        col = np.clip(col + (g_loc[..., None] - 0.5) * 0.08, 0.0, 1.0)
        albedo[y0:y1, x0:x1] = col
        rough[y0:y1, x0:x1] = 0.74 + 0.06 * g_loc
        height[y0:y1, x0:x1] = 0.50 + 0.05 * stripe + 0.05 * g_loc

        # Aspect-corrected tiny crisp golden star dots (taller than wide in UV since horn is long along v!)
        im_hs = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
        im_he = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
        d_a, d_e = ImageDraw.Draw(im_hs), ImageDraw.Draw(im_he)
        rng = np.random.default_rng(seed_h)
        for _ in range(42):
            sx = int(rng.random() * rw)
            sy = int(rng.random() * rh)
            if stripe[sy, 0] > 0.78:
                d_a.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(255, 224, 118, 240))
                d_e.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(155, 118, 38, 230))
        alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_hs, dtype=np.float32) / 255.0)
        alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_he, dtype=np.float32) / 255.0)

    # -----------------------------------------------------------------------
    # 4. SCULPTED 8-POINT RUFFLED JESTER COLLAR (collar_top & collar_bot)
    # -----------------------------------------------------------------------
    for c_key, is_top in [("collar_top", True), ("collar_bot", False)]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[c_key])
        rh, rw = y1 - y0, x1 - x0
        u_c = np.linspace(0.0, 1.0, rw)[None, :]
        v_c = np.linspace(0.0, 1.0, rh)[:, None]
        g_c = grain[y0:y1, x0:x1]
        petal_idx = np.floor((u_c * 8.0 + 0.5) % 8.0)
        is_indigo = ((petal_idx % 2) < 0.5).astype(np.float32)
        col = (
            C_INDIGO_MID[None, None, :] * is_indigo[..., None]
            + C_CREAM_STR[None, None, :] * (1.0 - is_indigo[..., None])
        )
        if not is_top:
            col = col * 0.72
        trim = np.clip((v_c - 0.68) / 0.08, 0.0, 1.0) if is_top else np.clip((0.18 - v_c) / 0.08, 0.0, 1.0)
        col = col * (1.0 - 0.85 * trim[..., None]) + C_GOLD_STAR[None, None, :] * (0.85 * trim[..., None])
        col = np.clip(col + (g_c[..., None] - 0.5) * 0.07, 0.0, 1.0)
        albedo[y0:y1, x0:x1] = col
        metal[y0:y1, x0:x1] = trim * 0.68
        rough[y0:y1, x0:x1] = 0.74 * (1.0 - trim) + 0.28 * trim
        ao[y0:y1, x0:x1] = 0.92 if is_top else 0.68
        height[y0:y1, x0:x1] = 0.50 + 0.07 * trim + 0.05 * g_c

        if is_top:
            # Crisp 4-point golden star emblem centered cleanly on the broad top flat of each indigo petal!
            im_ct = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
            im_ce = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
            da, de = ImageDraw.Draw(im_ct), ImageDraw.Draw(im_ce)
            for p in range(0, 8, 2):
                px = int(((p / 8.0) % 1.0) * rw)
                py = int(0.38 * rh)
                for ox in ([px, px + rw] if p == 0 else [px]):
                    da.line([(ox - 7, py), (ox + 7, py)], fill=(255, 232, 140, 245), width=2)
                    da.line([(ox, py - 5), (ox, py + 5)], fill=(255, 232, 140, 245), width=2)
                    da.ellipse((ox - 3, py - 3, ox + 3, py + 3), fill=(255, 242, 178, 255))
                    de.ellipse((ox - 3, py - 3, ox + 3, py + 3), fill=(170, 130, 44, 245))
            alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_ct, dtype=np.float32) / 255.0)
            alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_ce, dtype=np.float32) / 255.0)

    # -----------------------------------------------------------------------
    # 5. STRIPED HARLEQUIN ARMS & DANCING LEGS
    # -----------------------------------------------------------------------
    for key, n_bands in [("arm_right", 11), ("arm_left", 11), ("leg_stand", 15), ("leg_raised", 11)]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[key])
        rh, rw = y1 - y0, x1 - x0
        v_b = np.linspace(0.0, 1.0, rh)[:, None]
        g_loc = grain[y0:y1, x0:x1]
        band = np.clip(0.5 + 5.0 * np.sin(2.0 * math.pi * (n_bands * 0.5) * v_b), 0.0, 1.0)
        col = (
            C_INDIGO_DK[None, None, :] * band[..., None]
            + C_CREAM_STR[None, None, :] * (1.0 - band[..., None])
        )
        col = np.clip(col + (g_loc[..., None] - 0.5) * 0.07, 0.0, 1.0)
        albedo[y0:y1, x0:x1] = col
        rough[y0:y1, x0:x1] = 0.72 + 0.06 * g_loc
        height[y0:y1, x0:x1] = 0.50 + 0.04 * band + 0.04 * g_loc

    # -----------------------------------------------------------------------
    # 6. EXPRESSIVE GLOVED HANDS & FINGERS (Antique cream gloves + indigo tips)
    # -----------------------------------------------------------------------
    for h_key in ["hand_right", "hand_left"]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[h_key])
        rh, rw = y1 - y0, x1 - x0
        v_h = np.linspace(0.0, 1.0, rh)[:, None]  # 0 = fingertips end, 1 = wrist cuff end
        g_loc = grain[y0:y1, x0:x1]
        # Indigo cuff accent at wrist (bottom of rect in image coords where v_h > 0.80)
        cuff = np.clip((v_h - 0.80) / 0.08, 0.0, 1.0)
        col = (
            C_CREAM_STR[None, None, :] * (1.0 - cuff[..., None])
            + C_INDIGO_MID[None, None, :] * cuff[..., None]
        )
        albedo[y0:y1, x0:x1] = np.clip(col + (g_loc[..., None] - 0.5) * 0.06, 0.0, 1.0)
        rough[y0:y1, x0:x1] = 0.64 + 0.06 * g_loc

    # Fingers pool (cream base transitioning smoothly to midnight-indigo whimsical nail tips!)
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["fingers_pool"])
    albedo[y0:y1, x0:x1] = C_CREAM_STR
    rough[y0:y1, x0:x1] = 0.62
    for rect, tag in cap_registry:
        if tag == "finger_glove":
            fy0, fy1, fx0, fx1 = uv_rect_to_px_slice(rect)
            frh = fy1 - fy0
            # Tip is at top of rect (v=1 -> py=0)
            tip_t = np.clip((0.28 - np.linspace(0.0, 1.0, frh)[:, None]) / 0.16, 0.0, 1.0)
            albedo[fy0:fy1, fx0:fx1] = (
                C_CREAM_STR[None, None, :] * (1.0 - tip_t[..., None])
                + C_INDIGO_DK[None, None, :] * tip_t[..., None]
            )
            rough[fy0:fy1, fx0:fx1] = 0.60 * (1.0 - tip_t) + 0.42 * tip_t

    # -----------------------------------------------------------------------
    # 7. CURLED VELVET JESTER SHOES (shoe_stand & shoe_raised)
    # -----------------------------------------------------------------------
    for sh_key in ["shoe_stand", "shoe_raised"]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[sh_key])
        rh, rw = y1 - y0, x1 - x0
        v_sh = np.linspace(0.0, 1.0, rh)[:, None]  # 0 = curled tip, 1 = ankle cuff
        g_loc = grain[y0:y1, x0:x1]
        col = C_INDIGO_VEL[None, None, :] * (0.85 + 0.25 * g_loc[..., None])
        # Gold cuff band at ankle (v_sh > 0.84) + gold tip ring near spiral end (v_sh < 0.09)
        gold_b = np.clip((v_sh - 0.86) / 0.06, 0.0, 1.0) + np.clip((0.08 - v_sh) / 0.05, 0.0, 1.0)
        gold_b = np.clip(gold_b, 0.0, 1.0)
        col = col * (1.0 - 0.85 * gold_b[..., None]) + C_BRASS[None, None, :] * (0.85 * gold_b[..., None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        metal[y0:y1, x0:x1] = gold_b * 0.78
        rough[y0:y1, x0:x1] = 0.68 * (1.0 - gold_b) + 0.28 * gold_b
        height[y0:y1, x0:x1] = 0.50 + 0.08 * gold_b + 0.05 * g_loc

    # -----------------------------------------------------------------------
    # 8. GLOWING WARM AMBER-GOLD FAIRY-LIGHT ORBS & CAP BELLS (with Brass Stems!)
    #    v_tex: 0.00..0.46 = antique brass stem & lantern socket collar
    #           0.46..1.00 = warm glowing amber-gold fairy-light orb / golden bell!
    # -----------------------------------------------------------------------
    for rect, kind in orb_rects:
        y0, y1, x0, x1 = uv_rect_to_px_slice(rect)
        rh, rw = y1 - y0, x1 - x0
        # Image row 0 corresponds to UV v=1 (bottom orb tip), row rh-1 to UV v=0 (top brass stem)
        v_uv = np.linspace(1.0, 0.0, rh)[:, None]
        u_uv = np.linspace(0.0, 1.0, rw)[None, :]

        if kind == "fairy_orb":
            # Brass stem & socket: v_uv < 0.50; glowing orb: v_uv >= 0.50
            orb_m = np.clip((v_uv - 0.48) / 0.05, 0.0, 1.0)
            # Equatorial hot warm glow core centered around v_uv ≈ 0.74
            core = np.exp(-((v_uv - 0.74) / 0.16) ** 2)
            # Subtle decorative fairy-light swirl rib on orb
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * (4.0 * u_uv + 1.5 * v_uv))
            orb_col = (
                C_ORB_RIM[None, None, :] * (1.0 - core[..., None])
                + C_ORB_MID[None, None, :] * (0.55 * core[..., None])
                + C_ORB_CORE[None, None, :] * (0.45 * core[..., None] * (0.75 + 0.25 * rib[..., None]))
            )
            # Brass stem with subtle ribbed bands
            brass_rib = 0.85 + 0.15 * np.sin(2.0 * math.pi * 6.0 * v_uv)
            brass_col = C_BRASS[None, None, :] * brass_rib[..., None]

            albedo[y0:y1, x0:x1] = np.clip(brass_col * (1.0 - orb_m[..., None]) + orb_col * orb_m[..., None], 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.84 * (1.0 - orb_m) + 0.12 * orb_m
            rough[y0:y1, x0:x1] = 0.30 * (1.0 - orb_m) + 0.20 * orb_m
            ao[y0:y1, x0:x1] = 0.88 * (1.0 - orb_m) + 1.0 * orb_m
            height[y0:y1, x0:x1] = 0.50 + 0.08 * brass_rib * (1.0 - orb_m) + 0.05 * rib * orb_m

            # Warm inviting fairy-light emissive glow on the orb!
            emi_orb = np.stack([
                0.96 * core + 0.24 * orb_m,
                0.70 * core + 0.16 * orb_m,
                0.22 * core + 0.05 * orb_m,
            ], axis=-1) * orb_m[..., None]
            emissive[y0:y1, x0:x1] = np.clip(emi_orb, 0.0, 1.0)
        else:
            # Cap bell / toe bell: brass collar (v_uv < 0.34) + luminous golden jester bell (v_uv >= 0.34)
            bell_m = np.clip((v_uv - 0.32) / 0.05, 0.0, 1.0)
            core = np.exp(-((v_uv - 0.64) / 0.20) ** 2)
            # Dark jester-bell equatorial slot line at v_uv ≈ 0.68
            slot = np.exp(-((v_uv - 0.68) / 0.025) ** 2) * (np.sin(2.0 * math.pi * 2.0 * u_uv) > 0.25).astype(np.float32)
            bell_col = (
                C_BRASS[None, None, :] * (1.0 - 0.65 * core[..., None])
                + C_ORB_MID[None, None, :] * (0.65 * core[..., None])
            ) * (1.0 - 0.65 * slot[..., None])
            albedo[y0:y1, x0:x1] = np.clip(C_BRASS[None, None, :] * (1.0 - bell_m[..., None]) + bell_col * bell_m[..., None], 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.84 * (1.0 - bell_m) + 0.58 * bell_m
            rough[y0:y1, x0:x1] = 0.28
            height[y0:y1, x0:x1] = 0.52 - 0.14 * slot
            emi_b = np.stack([0.78 * core, 0.55 * core, 0.16 * core], axis=-1) * bell_m[..., None] * (1.0 - slot[..., None])
            emissive[y0:y1, x0:x1] = np.clip(emi_b, 0.0, 1.0)

    # -----------------------------------------------------------------------
    # 9. DEDICATED TINY CAP DISKS (matching each parent material color!)
    # -----------------------------------------------------------------------
    tag_styles = {
        "moon_parchment":  (C_MOON_MID,   0.56, 0.02, (0.0, 0.0, 0.0)),
        "indigo_dark":     (C_INDIGO_DK,  0.78, 0.02, (0.0, 0.0, 0.0)),
        "indigo_deep":     (C_INDIGO_DK * 0.75, 0.85, 0.02, (0.0, 0.0, 0.0)),
        "indigo_velvet":   (C_INDIGO_VEL, 0.68, 0.03, (0.0, 0.0, 0.0)),
        "indigo_tip":      (C_INDIGO_DK,  0.45, 0.04, (0.0, 0.0, 0.0)),
        "parchment_glove": (C_CREAM_STR,  0.64, 0.02, (0.0, 0.0, 0.0)),
        "brass":           (C_BRASS,      0.30, 0.84, (0.0, 0.0, 0.0)),
        "gold_orb":        (C_ORB_MID,    0.22, 0.18, (0.62, 0.44, 0.14)),
    }
    for rect, tag in cap_registry:
        if tag == "finger_glove":
            continue
        col, rg, mt, em = tag_styles.get(tag, (C_INDIGO_DK, 0.75, 0.02, (0.0, 0.0, 0.0)))
        cy0, cy1, cx0, cx1 = uv_rect_to_px_slice(rect)
        # Pad 2 px outward inside gutter for mipmap safety
        py0, py1 = max(0, cy0 - 2), min(H, cy1 + 2)
        px0, px1 = max(0, cx0 - 2), min(W, cx1 + 2)
        albedo[py0:py1, px0:px1] = col
        rough[py0:py1, px0:px1] = rg
        metal[py0:py1, px0:px1] = mt
        emissive[py0:py1, px0:px1] = np.array(em, dtype=np.float32)

    # -----------------------------------------------------------------------
    # 10. HEIGHT -> OPENGL TANGENT-SPACE NORMAL MAP (+X right, +Y up, +Z out)
    # -----------------------------------------------------------------------
    h_pad = np.pad(height, 1, mode="edge")
    h_smooth = (
        h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:]
        + 2.0 * h_pad[1:-1, 0:-2] + 4.0 * h_pad[1:-1, 1:-1] + 2.0 * h_pad[1:-1, 2:]
        + h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:]
    ) / 16.0

    strength = 3.8
    dx = (np.roll(h_smooth, -1, axis=1) - np.roll(h_smooth, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(h_smooth, 1, axis=0) - np.roll(h_smooth, -1, axis=0)) * 0.5 * strength
    dz = np.ones_like(dx)
    inv_len = 1.0 / np.sqrt(dx * dx + dy * dy + dz * dz)
    normal_rgb = np.stack([
        (-dx * inv_len) * 0.5 + 0.5,
        (-dy * inv_len) * 0.5 + 0.5,
        (dz * inv_len) * 0.5 + 0.5,
    ], axis=-1)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(albedo_path)
    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)
    Image.fromarray((orm_rgb * 255).round().astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray((np.clip(emissive, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single Shared glTF-2.0-Compliant PBR Material (M_MoonHarlequin_B2)
# 4 x 1024x1024 embedded PNGs: baseColor, ORM (MR+Occlusion), normal, emissive
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name=MATERIAL_NAME)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (250, 0)
    bsdf.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 340)
    img_alb = bpy.data.images.load(str(albedo_path), check_existing=True)
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 40)
    img_orm = bpy.data.images.load(str(orm_path), check_existing=True)
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.mode = "RGB"
    sep.location = (-100, 40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.get("glTF Material Output")
    if gltf_ng is None:
        gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (250, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color, Tangent Space)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -260)
    img_nrm = bpy.data.images.load(str(normal_path), check_existing=True)
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -260)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — subtle warm fairy lights, cap bells, golden skirt stars)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -560)
    img_emi = bpy.data.images.load(str(emissive_path), check_existing=True)
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# EXACT 2D UV Triangle-Triangle Overlap Audit (Sutherland-Hodgman)
# ---------------------------------------------------------------------------
def _cross2(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def _poly_area2(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % n]
        s += x0 * y1 - x1 * y0
    return 0.5 * s


def _clip_poly_halfplane(poly, a, b):
    if not poly:
        return []
    out = []
    ax, ay = a
    bx, by = b
    ex, ey = bx - ax, by - ay
    prev = poly[-1]
    prev_d = ex * (prev[1] - ay) - ey * (prev[0] - ax)
    for cur in poly:
        cur_d = ex * (cur[1] - ay) - ey * (cur[0] - ax)
        if cur_d >= 0.0:
            if prev_d < 0.0:
                denom = prev_d - cur_d
                if abs(denom) > 1e-18:
                    t = prev_d / denom
                    out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
            out.append(cur)
        elif prev_d >= 0.0:
            denom = prev_d - cur_d
            if abs(denom) > 1e-18:
                t = prev_d / denom
                out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
        prev = cur
        prev_d = cur_d
    return out


def exact_uv_triangle_overlap_audit(uv_tris, grid_res=64, area_eps=1e-10):
    ccw_tris = []
    aabbs = []
    zero_area = 0
    oob = 0
    for tri in uv_tris:
        (u0, v0), (u1, v1), (u2, v2) = tri
        for u, v in tri:
            if u < -1e-5 or u > 1.0 + 1e-5 or v < -1e-5 or v > 1.0 + 1e-5:
                oob += 1
        a2 = _cross2((u0, v0), (u1, v1), (u2, v2))
        if abs(a2) * 0.5 < area_eps:
            zero_area += 1
        if a2 < 0.0:
            ccw_tris.append([(u0, v0), (u2, v2), (u1, v1)])
        else:
            ccw_tris.append([(u0, v0), (u1, v1), (u2, v2)])
        aabbs.append((min(u0, u1, u2), min(v0, v1, v2), max(u0, u1, u2), max(v0, v1, v2)))

    cells = {}
    for idx, (mnu, mnv, mxu, mxv) in enumerate(aabbs):
        ix0 = max(0, min(grid_res - 1, int(math.floor(mnu * grid_res))))
        ix1 = max(0, min(grid_res - 1, int(math.floor(mxu * grid_res))))
        iy0 = max(0, min(grid_res - 1, int(math.floor(mnv * grid_res))))
        iy1 = max(0, min(grid_res - 1, int(math.floor(mxv * grid_res))))
        for ix in range(ix0, ix1 + 1):
            for iy in range(iy0, iy1 + 1):
                cells.setdefault((ix, iy), []).append(idx)

    tested = set()
    intersections = []
    for bucket in cells.values():
        m = len(bucket)
        if m < 2:
            continue
        for a_i in range(m):
            i = bucket[a_i]
            ai_minu, ai_minv, ai_maxu, ai_maxv = aabbs[i]
            ti = ccw_tris[i]
            for b_i in range(a_i + 1, m):
                j = bucket[b_i]
                pair = (i, j) if i < j else (j, i)
                if pair in tested:
                    continue
                tested.add(pair)
                aj_minu, aj_minv, aj_maxu, aj_maxv = aabbs[j]
                if ai_maxu <= aj_minu + 1e-12 or aj_maxu <= ai_minu + 1e-12:
                    continue
                if ai_maxv <= aj_minv + 1e-12 or aj_maxv <= ai_minv + 1e-12:
                    continue
                tj = ccw_tris[j]
                poly = ti
                poly = _clip_poly_halfplane(poly, tj[0], tj[1])
                if not poly:
                    continue
                poly = _clip_poly_halfplane(poly, tj[1], tj[2])
                if not poly:
                    continue
                poly = _clip_poly_halfplane(poly, tj[2], tj[0])
                if len(poly) >= 3:
                    ov_area = _poly_area2(poly)
                    if ov_area > area_eps:
                        intersections.append((pair[0], pair[1], ov_area))

    return {
        "exact_uv_intersections": len(intersections),
        "sample_intersecting_pairs": [(a, b, round(ar, 10)) for a, b, ar in intersections[:10]],
        "zero_area_uv_tris": zero_area,
        "out_of_bounds_uvs": oob,
        "candidate_pairs_tested": len(tested),
    }


# ---------------------------------------------------------------------------
# EXACT Raw glTF Binary Vertex-vs-Geometric Normal Audit
# Parses raw GLB JSON + BIN buffers directly and asserts:
#   sum(dot(mean_vn, cross(b-a, c-a)) <= 0) == 0
# ---------------------------------------------------------------------------
def audit_raw_gltf_normals(glb_path):
    raw = Path(glb_path).read_bytes()
    magic, ver, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67 and ver == 2 and length == len(raw), "Invalid GLB header"

    json_len, json_type = struct.unpack_from("<II", raw, 12)
    assert json_type == 0x4E4F534A, "Expected JSON chunk"
    doc = json.loads(raw[20:20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<II", raw, bin_off)
    assert bin_type == 0x004E4942, "Expected BIN chunk"
    bin_data = raw[bin_off + 8:bin_off + 8 + bin_len]

    def read_accessor(acc_id):
        acc = doc["accessors"][acc_id]
        bv = doc["bufferViews"][acc["bufferView"]]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        count = acc["count"]
        ctype = acc["componentType"]
        atype = acc["type"]
        ncomp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[atype]
        dtype = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[ctype]
        item_sz = np.dtype(dtype).itemsize * ncomp
        stride = bv.get("byteStride", item_sz)
        if stride == item_sz:
            arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=offset)
            return arr.reshape((count, ncomp)) if ncomp > 1 else arr
        # Strided fallback
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            o = offset + i * stride
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=o)
        return out if ncomp > 1 else out.reshape((count,))

    total_tris = 0
    opposing_mean = 0
    opposing_any_corner = 0
    min_mean_dot = 1e9
    min_corner_dot = 1e9

    for mesh in doc.get("meshes", []):
        for prim in mesh.get("primitives", []):
            pos = read_accessor(prim["attributes"]["POSITION"]).astype(np.float64)
            nrm = read_accessor(prim["attributes"]["NORMAL"]).astype(np.float64)
            idx = read_accessor(prim["indices"]).astype(np.int64).reshape((-1, 3))

            a = pos[idx[:, 0]]
            b = pos[idx[:, 1]]
            c = pos[idx[:, 2]]
            gn = np.cross(b - a, c - a)
            gn_len = np.linalg.norm(gn, axis=1, keepdims=True)
            gn_unit = gn / np.maximum(gn_len, 1e-18)

            na = nrm[idx[:, 0]]
            nb = nrm[idx[:, 1]]
            nc = nrm[idx[:, 2]]
            mean_vn = (na + nb + nc) / 3.0

            dot_raw = np.einsum("ij,ij->i", mean_vn, gn)
            mean_vn_unit = mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-18)
            dot_unit = np.einsum("ij,ij->i", mean_vn_unit, gn_unit)

            c0 = np.einsum("ij,ij->i", na, gn_unit)
            c1 = np.einsum("ij,ij->i", nb, gn_unit)
            c2 = np.einsum("ij,ij->i", nc, gn_unit)
            cmin = np.minimum(np.minimum(c0, c1), c2)

            total_tris += len(idx)
            opposing_mean += int(np.sum(dot_raw <= 0.0))
            opposing_any_corner += int(np.sum(cmin <= 0.0))
            min_mean_dot = min(min_mean_dot, float(np.min(dot_unit)))
            min_corner_dot = min(min_corner_dot, float(np.min(cmin)))

    return {
        "doc": doc,
        "total_tris": total_tris,
        "opposing_normal_faces": opposing_mean,
        "opposing_any_corner_faces": opposing_any_corner,
        "min_dot_mean_vn_gn": round(min_mean_dot, 5),
        "min_dot_corner_vn_gn": round(min_corner_dot, 5),
    }


def _count_components_and_inward_shells(bm):
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    visited_v = set()
    components = 0
    for v in bm.verts:
        if v.index not in visited_v:
            components += 1
            stack = [v]
            visited_v.add(v.index)
            while stack:
                cur = stack.pop()
                for e in cur.link_edges:
                    o = e.other_vert(cur)
                    if o.index not in visited_v:
                        visited_v.add(o.index)
                        stack.append(o)

    inward_shells = 0
    visited_f = set()
    for f in bm.faces:
        if f.index not in visited_f:
            shell = []
            stack = [f]
            visited_f.add(f.index)
            while stack:
                cf = stack.pop()
                shell.append(cf)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_f:
                            visited_f.add(nf.index)
                            stack.append(nf)
            vol = sum(sf.verts[0].co.dot(sf.verts[1].co.cross(sf.verts[2].co)) / 6.0 for sf in shell)
            if vol <= 0.0:
                inward_shells += 1
    return components, inward_shells


# ---------------------------------------------------------------------------
# Fresh Re-Import Audit + 2x2 Cycles Khronos PBR Neutral Preview Render
# ---------------------------------------------------------------------------
def audit_and_render_from_reimported_glb(glb_path, out_png_path, check_sculpt_out):
    # 1. Exact Raw glTF Normal Audit
    raw_nrm_audit = audit_raw_gltf_normals(glb_path)
    glb_doc = raw_nrm_audit["doc"]

    # 2. Fresh Scene Re-Import of Exported GLB
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    me = obj.data

    bm_raw = bmesh.new()
    bm_raw.from_mesh(me)
    bm_raw.transform(obj.matrix_world)
    bmesh.ops.triangulate(bm_raw, faces=bm_raw.faces[:])
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    raw_verts = len(bm_raw.verts)
    raw_tris = len(bm_raw.faces)
    raw_components, _ = _count_components_and_inward_shells(bm_raw)

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Re-imported GLB missing UV layer!"
    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    for f in bm_raw.faces:
        tri = []
        for l in f.loops:
            u, v = float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)
            uv_min[0] = min(uv_min[0], u)
            uv_min[1] = min(uv_min[1], v)
            uv_max[0] = max(uv_max[0], u)
            uv_max[1] = max(uv_max[1], v)
            tri.append((u, v))
        uv_tris.append(tri)

    uv_audit = exact_uv_triangle_overlap_audit(uv_tris)

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_raw.verts])
    bmin = coords.min(axis=0).tolist()
    bmax = coords.max(axis=0).tolist()
    dims = (coords.max(axis=0) - coords.min(axis=0)).tolist()

    # Position-welded (1e-5) topological audit
    bm_weld = bm_raw.copy()
    bmesh.ops.remove_doubles(bm_weld, verts=bm_weld.verts[:], dist=1e-5)
    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()

    welded_verts = len(bm_weld.verts)
    welded_tris = len(bm_weld.faces)
    non_manifold_edges = sum(1 for e in bm_weld.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm_weld.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_weld.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm_weld.faces if f.calc_area() < 1e-9)
    loose_verts = sum(1 for v in bm_weld.verts if len(v.link_edges) == 0)
    welded_components, inward_shells = _count_components_and_inward_shells(bm_weld)

    bm_raw.free()
    bm_weld.free()

    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    mat_names = [m.get("name") for m in glb_doc.get("materials", [])]
    embedded_images = len(glb_doc.get("images", []))

    # STRICT MANDATORY ZERO-DEFECT TECHNICAL GATES!
    assert raw_nrm_audit["opposing_normal_faces"] == 0, f"OPPOSING NORMAL FACES: {raw_nrm_audit}"
    assert uv_audit["exact_uv_intersections"] == 0, f"UV INTERSECTIONS: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"ZERO-AREA UV TRIS: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVS: {uv_audit}"
    assert non_manifold_edges == 0, f"Non-manifold welded edges: {non_manifold_edges}"
    assert boundary_edges == 0, f"Boundary welded edges: {boundary_edges}"
    assert wire_edges == 0, f"Wire welded edges: {wire_edges}"
    assert degenerate_faces == 0, f"Degenerate faces: {degenerate_faces}"
    assert loose_verts == 0, f"Loose verts: {loose_verts}"
    assert inward_shells == 0, f"Inward normal shells: {inward_shells}"
    assert len(mat_names) == 1 and mat_names[0] == MATERIAL_NAME, f"Unexpected materials: {mat_names}"
    assert embedded_images == 4, f"Expected 4 embedded PNGs (albedo/orm/normal/emissive), got {embedded_images}"
    assert any(ex.get("model") == MODEL_ID and ex.get("study") == STUDY_ID for ex in node_extras), (
        f"Missing glTF extras: {node_extras}"
    )

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "triangles": raw_tris,
        "raw_gltf_vertices": raw_verts,
        "raw_gltf_connected_shells": raw_components,
        "welded_1e5_vertices": welded_verts,
        "welded_1e5_triangles": welded_tris,
        "welded_1e5_connected_shells": welded_components,
        "materials": len(me.materials),
        "material_names": mat_names,
        "embedded_images": embedded_images,
        "gltf_node_extras": node_extras,
        "uv_layers": len(me.uv_layers),
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in obj.location],
        "welded_non_manifold_edges": non_manifold_edges,
        "welded_boundary_edges": boundary_edges,
        "welded_wire_edges": wire_edges,
        "welded_degenerate_faces": degenerate_faces,
        "welded_loose_verts": loose_verts,
        "welded_inward_normal_shells": inward_shells,
        "uv_min": [round(x, 5) for x in uv_min],
        "uv_max": [round(x, 5) for x in uv_max],
        "exact_uv_intersections": uv_audit["exact_uv_intersections"],
        "zero_area_uv_tris": uv_audit["zero_area_uv_tris"],
        "out_of_bounds_uvs": uv_audit["out_of_bounds_uvs"],
        "uv_candidate_pairs_tested": uv_audit["candidate_pairs_tested"],
        "opposing_normal_faces": raw_nrm_audit["opposing_normal_faces"],
        "opposing_any_corner_faces": raw_nrm_audit["opposing_any_corner_faces"],
        "min_dot_mean_vn_gn": raw_nrm_audit["min_dot_mean_vn_gn"],
        "min_dot_corner_vn_gn": raw_nrm_audit["min_dot_corner_vn_gn"],
        "check_sculpt_mjs": check_sculpt_out,
        "comparison_vs_original": {
            "original_triangles": ORIG_TRIS,
            "new_triangles": raw_tris,
            "triangle_reduction_pct": round((1.0 - raw_tris / ORIG_TRIS) * 100.0, 2),
            "original_shells": ORIG_SHELLS,
            "new_welded_shells": welded_components,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }

    # 3. Render 2x2 Cycles Khronos PBR Neutral Verification Sheet:
    #    Top-Left: Front | Top-Right: Close-up Crescent Face & Collar
    #    Bottom-Left: 3/4 Right | Bottom-Right: Back
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        # Subtle nocturnal gallery gray-indigo backdrop so both dark indigo & warm fairy lights pop!
        bg.inputs["Color"].default_value = (0.20, 0.21, 0.26, 1.0)
        bg.inputs["Strength"].default_value = 0.80

    def add_light(name, ltype, loc, rot_deg, energy, size=1.2, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == "AREA":
            ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lo)

    add_light("Key",  "AREA", (-1.1, -1.6, 1.45), (52, 0, -34), 88.0, size=1.3, color=(1.0, 0.97, 0.92))
    add_light("Fill", "AREA", ( 1.4, -1.2, 0.95), (65, 0,  46), 44.0, size=1.6, color=(0.88, 0.93, 1.0))
    add_light("Rim",  "AREA", ( 0.1,  1.6, 1.35), (122, 0, 180), 70.0, size=1.1, color=(1.0, 0.94, 0.84))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=50.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    views = [
        ("front",        (0.0,  -1.78, 0.50), (0.0,  0.0, 0.50), 50.0),
        ("face_collar",  (0.04, -0.78, 0.80), (0.01, 0.0, 0.77), 56.0),
        ("three_q_right",(1.22, -1.32, 0.52), (0.0,  0.0, 0.50), 50.0),
        ("back",         (0.0,   1.78, 0.50), (0.0,  0.0, 0.50), 50.0),
    ]

    imgs = []
    for vname, loc, tgt, lens in views:
        tmp_path = OUT_DIR / f"_tmp_{vname}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        imgs.append((vname, Image.open(tmp_path).convert("RGB")))
        tmp_path.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024), (48, 50, 62))
    for (vname, im), (px, py) in zip(imgs, [(0, 0), (512, 0), (0, 512), (512, 512)]):
        sheet.paste(im, (px, py))
    sheet.save(out_png_path)

    return metrics


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly watertight Lullabane (moon_harlequin) mesh...")
    obj, cap_registry, orb_rects = build_character_mesh()

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(cap_registry, orb_rects)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/5] Saving packed .blend and exporting glTF 2.0 .glb with extras...")
    blend_path = OUT_DIR / f"{ASSET_NAME}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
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

    print("[4/5] Running node tools/check-sculpt.mjs...")
    checker = REPO_ROOT / "tools" / "check-sculpt.mjs"
    proc = subprocess.run(
        ["node", str(checker), str(glb_path)],
        capture_output=True, text=True, check=False,
    )
    print(proc.stdout.strip())
    if proc.stderr.strip():
        print(proc.stderr.strip())
    assert proc.returncode == 0, f"check-sculpt.mjs failed with code {proc.returncode}"
    check_sculpt_out = {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
    }

    print("[5/5] Fresh GLB re-import audit (UV overlap, raw glTF normals, topology) + 2x2 Cycles preview...")
    preview_path = OUT_DIR / "preview_check.png"
    metrics = audit_and_render_from_reimported_glb(glb_path, preview_path, check_sculpt_out)

    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))
    print("Done! Preview saved to:", preview_path)


if __name__ == "__main__":
    main()
