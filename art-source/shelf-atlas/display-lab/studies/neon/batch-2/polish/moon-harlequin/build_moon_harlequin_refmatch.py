#!/usr/bin/env python3
"""
Neon Batch-2 Gallery-Anatomy Ref-Match Polish Builder — Lullabane (`moon_harlequin`)

Writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/

Gallery-Anatomy Fixes vs Batch-2:
  1. Single curled jester tail: Replaces the twin-horned cap with a single tall,
     gracefully curving midnight-indigo & weathered-parchment striped starry jester
     tail ending in one warm golden bell, matching `casting/refs/moon_harlequin.jpg`
     and original `attic.glb` silhouette in BOTH Front (0 deg) and Profile (+90 deg).
  2. Indigo & parchment stitched patchwork skirt: Updates pleated bell skirt albedo,
     ORM, normal, and emissive maps to show alternating deep midnight-indigo and
     weathered warm-parchment stitched patchwork panels with delicate star motifs,
     hand-painted swirls, and dark seam stitching with raised cross-stitches, while
     preserving all 8 solidly-socketed glowing warm amber-gold hem lights.

Deliverables:
  - textures/moon_harlequin_b2_refmatch_{albedo,orm,normal,emissive}.png (4 x 1024x1024)
  - moon_harlequin_b2_refmatch.blend  (packed textures)
  - moon_harlequin_b2_refmatch.glb    (glTF 2.0, Y-up, extras: model="moon_harlequin")
  - metrics.json                      (reconciled from fresh re-imported GLB + raw glTF normal audit)
  - refmatch_compare.png              (Original attic.glb vs b2 vs b2_refmatch in Front, Profile +90, Close-up vs ref, Color + Rec.709 Grayscale)

Run with:
  /home/antigravity/.neon-tools/.venv/bin/python build_moon_harlequin_refmatch.py
"""

import json
import math
import os
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
OUT_DIR = Path(__file__).resolve().parent
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
assert (REPO_ROOT / "tools" / "check-sculpt.mjs").exists(), f"Bad REPO_ROOT: {REPO_ROOT}"

ORIG_BLEND = Path("/tmp/moon_harlequin_original.blend")
B2_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-2/moon-harlequin/moon_harlequin_b2.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/moon_harlequin.jpg"

TEX_SIZE = 1024
ASSET_NAME = "moon_harlequin_b2_refmatch"
MODEL_ID = "moon_harlequin"
STUDY_ID = "neon-batch-2"
MATERIAL_NAME = "M_MoonHarlequin_B2"

ORIG_TRIS = 11364
ORIG_SHELLS = 55
ORIG_BBOX_SIZE = [0.78182, 0.55855, 1.00000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping 1024x1024 UV Atlas Layout
# ---------------------------------------------------------------------------
def _rect(x0, y0, x1, y1):
    """Define UV rect using pixel coordinates in standard UV space (x0..x1, y0..y1 bottom-up)."""
    return (x0 / TEX_SIZE, y0 / TEX_SIZE, x1 / TEX_SIZE, y1 / TEX_SIZE)


UV_ATLAS = {
    "skirt_outer": _rect(10, 570, 618, 1012),
    "moon_front": _rect(634, 690, 1012, 1012),
    "moon_back": _rect(634, 570, 1012, 674),
    "hood": _rect(10, 332, 270, 552),
    # Generous full single-tail chart (combines former twin horn charts!)
    "jester_tail": _rect(286, 332, 526, 552),
    "collar_top": _rect(542, 450, 1012, 552),
    "collar_bot": _rect(542, 332, 1012, 434),
    "skirt_inner": _rect(10, 158, 294, 314),
    "arm_right": _rect(310, 240, 488, 314),
    "arm_left": _rect(496, 240, 678, 314),
    "leg_stand": _rect(310, 158, 488, 230),
    "leg_raised": _rect(496, 158, 678, 230),
    "hand_right": _rect(694, 242, 796, 314),
    "hand_left": _rect(804, 242, 906, 314),
    "fingers_pool": _rect(914, 242, 1012, 314),
    "shoe_stand": _rect(694, 158, 850, 232),
    "shoe_raised": _rect(858, 158, 1012, 232),
    "fairy_orbs_band": _rect(10, 14, 638, 140),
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
# Color & Noise Utilities
# ---------------------------------------------------------------------------
def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)], dtype=np.float32) / 255.0


def uv_rect_to_px_slice(rect):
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
    n = len(points)
    tangents = []
    for i in range(n):
        if i == 0:
            t = points[1] - points[0]
        elif i == n - 1:
            t = points[-1] - points[-2]
        else:
            t = points[i + 1] - points[i - 1]
        t = Vector((0.0, 0.0, 1.0)) if t.length < 1e-9 else t.normalized()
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
            n_cur = rot @ n_prev
        else:
            n_cur = n_prev.copy()
        n_cur = (n_cur - t_cur * n_cur.dot(t_cur)).normalized()
        b_cur = t_cur.cross(n_cur).normalized()
        frames.append((t_cur, n_cur, b_cur))
    return frames


def _assign_quad_uv(f, uv_layer, u0, v0, u1, v1):
    uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv


def _assign_tri_uv(f, uv_layer, uv0, uv1, uv2):
    for loop, uv in zip(f.loops, (uv0, uv1, uv2)):
        loop[uv_layer].uv = uv


def add_cap_fan(bm, uv_layer, ring_verts, center_pos, cap_rect, flip=False):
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
    du = 0.5 / TEX_SIZE
    dv = 0.5 / TEX_SIZE
    ua, ub = u0 + du, u1 - du
    va, vb = v0 + dv, v1 - dv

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

    t0 = frames[0][0]
    r0_avg = 0.5 * (radii_n[0] + radii_b[0])
    c_start = points[0] - t0 * (r0_avg * cap_push_start)
    cap_r0 = cap_alloc.alloc(cap_size_px, cap_size_px)
    if cap_registry is not None:
        cap_registry.append((cap_r0, cap_color_tag))
    add_cap_fan(bm, uv_layer, rings[0], c_start, cap_r0, flip=True)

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
            f = bm.faces.new((rA[s_idx], rB[s_idx], rB[s_next], rA[s_next]))
            f.smooth = True
            for loop, uv in zip(f.loops, ((uA, vA), (uA, vB), (uB, vB), (uB, vA))):
                loop[uv_layer].uv = uv

    z_top, r_top, _ = profile_zr[0]
    c_top = origin + ax * (z_top - r_top * 0.25)
    cap_top = cap_alloc.alloc(10, 10)
    cap_registry.append((cap_top, top_tag))
    add_cap_fan(bm, uv_layer, rings[0], c_top, cap_top, flip=False)

    z_bot, r_bot, _ = profile_zr[-1]
    c_bot = origin + ax * (z_bot + r_bot * 0.45)
    cap_bot = cap_alloc.alloc(10, 10)
    cap_registry.append((cap_bot, bot_tag))
    add_cap_fan(bm, uv_layer, rings[-1], c_bot, cap_bot, flip=True)


# ---------------------------------------------------------------------------
# Lullabane (`moon_harlequin`) Ref-Match Sculptural Mesh Builder
# ---------------------------------------------------------------------------
def build_character_mesh():
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    cap_alloc = SubRectAllocator(UV_ATLAS["caps_pool"], pad_px=4)
    finger_alloc = SubRectAllocator(UV_ATLAS["fingers_pool"], pad_px=3)
    orb_alloc = SubRectAllocator(UV_ATLAS["fairy_orbs_band"], pad_px=4)
    cap_registry = []

    # -----------------------------------------------------------------------
    # 1. SCULPTED SMILING CRESCENT-MOON HEAD (Z ≈ 0.675 .. 0.915)
    # -----------------------------------------------------------------------
    head_yaw = Matrix.Rotation(math.radians(-12.0), 4, "Z")
    head_pivot = Vector((0.015, 0.005, 0.785))

    def head_xform(pt):
        return head_pivot + (head_yaw @ (pt - head_pivot))

    n_half = 6
    n_ring = n_half * 2

    spine_ctrl = [
        (0.00,  0.034, 0.912, 0.011, 0.012, 0.000),
        (0.08,  0.005, 0.896, 0.024, 0.026, 0.000),
        (0.16, -0.014, 0.870, 0.038, 0.042, 0.000),
        (0.24, -0.025, 0.838, 0.049, 0.055, 0.000),
        (0.32, -0.027, 0.804, 0.055, 0.062, 0.004),
        (0.40, -0.020, 0.774, 0.056, 0.061, 0.028),
        (0.48, -0.003, 0.746, 0.051, 0.056, 0.005),
        (0.56,  0.024, 0.722, 0.044, 0.049, 0.000),
        (0.64,  0.062, 0.706, 0.037, 0.042, 0.000),
        (0.72,  0.106, 0.703, 0.031, 0.035, 0.000),
        (0.79,  0.147, 0.713, 0.025, 0.028, 0.000),
        (0.85,  0.180, 0.733, 0.020, 0.022, 0.000),
        (0.90,  0.197, 0.758, 0.015, 0.017, 0.000),
        (0.94,  0.195, 0.781, 0.012, 0.013, 0.000),
        (0.97,  0.178, 0.790, 0.010, 0.011, 0.000),
        (1.00,  0.165, 0.777, 0.008, 0.009, 0.000),
    ]
    n_spine = len(spine_ctrl)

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
    # 2. FIX 1: MIDNIGHT-INDIGO JESTER HOOD + SINGLE TALL GRACEFULLY CURVING
    #    STARRY JESTER TAIL ENDING IN ONE WARM GOLDEN BELL!
    #    Matches refs/moon_harlequin.jpg & attic.glb in BOTH Front & Profile +90!
    # -----------------------------------------------------------------------
    hood_pts = [
        head_xform(Vector((-0.025, 0.010, 0.650))),
        head_xform(Vector((-0.044, 0.014, 0.700))),
        head_xform(Vector((-0.058, 0.017, 0.756))),
        head_xform(Vector((-0.062, 0.018, 0.812))),
        head_xform(Vector((-0.052, 0.015, 0.866))),
        head_xform(Vector((-0.028, 0.010, 0.908))),
        head_xform(Vector(( 0.026, 0.003, 0.916))),
    ]
    hood_rn = [0.054, 0.060, 0.065, 0.067, 0.062, 0.049, 0.017]
    hood_rb = [0.060, 0.066, 0.072, 0.074, 0.068, 0.053, 0.019]
    add_closed_tube(
        bm, uv_layer, hood_pts, hood_rn, hood_rb, n_seg=10,
        uv_rect=UV_ATLAS["hood"], cap_alloc=cap_alloc,
        initial_up=Vector((1.0, 0.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.35,
        cap_size_px=12, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    # 2b. Single Tall Gracefully Curving Starry Jester Tail (stayed cleanly in crown XZ plane for Profile +90!)
    # Sweeps upward from hood crown, crests gracefully at Z ≈ 0.996, arches over to viewer's left (-X),
    # and coils smoothly into a spiral curl ending in ONE warm golden jester bell!
    tail_pts = [
        Vector((-0.026,  0.012, 0.880)),  # Embedded smoothly into hood crown
        Vector((-0.044,  0.011, 0.936)),  # Sweeping upward out of hood
        Vector((-0.078,  0.008, 0.978)),  # Upper crown arch
        Vector((-0.126,  0.005, 0.996)),  # Tall graceful crest!
        Vector((-0.178,  0.002, 0.984)),  # Broad sweeping arc to -X
        Vector((-0.222, -0.001, 0.946)),  # Outer curl shoulder
        Vector((-0.238, -0.003, 0.896)),  # Outer curl flank
        Vector((-0.222, -0.004, 0.848)),  # Lower curl bend
        Vector((-0.184, -0.003, 0.834)),  # Curving inward
        Vector((-0.154, -0.002, 0.858)),  # Inner spiral scroll
        Vector((-0.158, -0.001, 0.890)),  # Coiled tail tip holding the golden bell!
    ]
    tail_rn = [0.052, 0.047, 0.041, 0.036, 0.030, 0.025, 0.021, 0.017, 0.014, 0.011, 0.009]
    tail_rb = [0.054, 0.048, 0.042, 0.036, 0.030, 0.025, 0.021, 0.017, 0.014, 0.011, 0.009]
    add_closed_tube(
        bm, uv_layer, tail_pts, tail_rn, tail_rb, n_seg=10,
        uv_rect=UV_ATLAS["jester_tail"], cap_alloc=cap_alloc,
        initial_up=Vector((0.0, -1.0, 0.0)),
        cap_push_start=0.25, cap_push_end=0.30,
        cap_size_px=10, cap_color_tag="indigo_dark", cap_registry=cap_registry,
    )

    # Single warm golden jester bell cleanly socketed onto the coiled tail tip!
    tail_dir = (tail_pts[-1] - tail_pts[-2]).normalized()
    bell_profile = [
        (-0.008, 0.009, 0.02),
        ( 0.000, 0.012, 0.18),
        ( 0.009, 0.018, 0.42),
        ( 0.020, 0.022, 0.65),
        ( 0.030, 0.017, 0.84),
        ( 0.036, 0.008, 0.97),
    ]
    orb_rects = []
    bell_tail_rect = orb_alloc.alloc(54, 56)
    orb_rects.append((bell_tail_rect, "cap_bell"))
    add_lathe_ornament(
        bm, uv_layer, tail_pts[-1], tail_dir, bell_profile, n_seg=8,
        uv_rect=bell_tail_rect, cap_alloc=cap_alloc, cap_registry=cap_registry,
        top_tag="brass", bot_tag="gold_orb",
    )

    # -----------------------------------------------------------------------
    # 3. SLEEK SNUG STITCHED NECK RUFF (Hugs upper bodice so full patchwork A-line reads!)
    # -----------------------------------------------------------------------
    n_c_petals = 8
    n_c_theta = n_c_petals * 4
    collar_rings = []
    for k in range(n_c_theta):
        th = 2.0 * math.pi * k / n_c_theta - math.pi * 0.5
        wave = 0.5 * (1.0 + math.cos(n_c_petals * (th + math.pi * 0.5)))
        tip_factor = wave ** 1.35

        r_in = 0.050
        r_mid = 0.068 + 0.010 * tip_factor
        r_out = 0.076 + 0.026 * tip_factor

        z_in = 0.684
        z_mid = 0.668 - 0.010 * tip_factor
        z_out = 0.648 - 0.026 * tip_factor

        thick_in = 0.012
        thick_mid = 0.010
        thick_out = 0.008

        cx, cy = math.cos(th), math.sin(th)
        pts_prof = [
            Vector((cx * r_in,  cy * r_in,  z_in  + thick_in * 0.5)),
            Vector((cx * r_mid, cy * r_mid, z_mid + thick_mid * 0.5)),
            Vector((cx * r_out, cy * r_out, z_out + thick_out * 0.35)),
            Vector((cx * r_out, cy * r_out, z_out - thick_out * 0.35)),
            Vector((cx * r_mid, cy * r_mid, z_mid - thick_mid * 0.5)),
            Vector((cx * r_in,  cy * r_in,  z_in  - thick_in * 0.5)),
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
        for j in range(3):
            f = bm.faces.new((rA[j], rB[j], rB[j + 1], rA[j + 1]))
            f.smooth = True
            uA = (ct_u0 + du) + (ct_u1 - ct_u0 - 2 * du) * u_t0
            uB = (ct_u0 + du) + (ct_u1 - ct_u0 - 2 * du) * u_t1
            vA = (ct_v0 + dv) + (ct_v1 - ct_v0 - 2 * dv) * (1.0 - j / 3.0)
            vB = (ct_v0 + dv) + (ct_v1 - ct_v0 - 2 * dv) * (1.0 - (j + 1) / 3.0)
            for loop, uv in zip(f.loops, ((uA, vA), (uB, vA), (uB, vB), (uA, vB))):
                loop[uv_layer].uv = uv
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
    # 4. PLEATED SCALLOPED BELL SKIRT (Slender Waist Flare -> Full Patchwork Bell!)
    # -----------------------------------------------------------------------
    n_pleats = 8
    n_s_theta = n_pleats * 4
    skirt_v_stations = [
        (0.00, 0.056, 0.000, 0.678, 0.000, 0.000, True),
        (0.20, 0.076, 0.004, 0.642, 0.002, 0.004, True),
        (0.42, 0.118, 0.011, 0.604, 0.006, 0.008, True),
        (0.66, 0.165, 0.019, 0.566, 0.015, 0.012, True),
        (0.86, 0.195, 0.028, 0.538, 0.026, 0.015, True),
        (1.00, 0.206, 0.038, 0.526, 0.048, 0.016, True),
        (0.00, 0.202, 0.035, 0.517, 0.046, 0.014, False),
        (0.50, 0.156, 0.015, 0.534, 0.014, 0.008, False),
        (1.00, 0.068, 0.000, 0.550, 0.000, 0.000, False),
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
    add_cap_fan(bm, uv_layer, skirt_rings[0], Vector((0.0, 0.0, 0.684)), cap_sk_top, flip=False)

    cap_sk_bot = cap_alloc.alloc(16, 16)
    cap_registry.append((cap_sk_bot, "indigo_deep"))
    add_cap_fan(bm, uv_layer, skirt_rings[8], Vector((0.0, 0.0, 0.538)), cap_sk_bot, flip=True)

    # -----------------------------------------------------------------------
    # 5. 8 SOLIDLY ATTACHED TINY WARM AMBER-GOLD GLOWING HEM BELLS + STEMS
    # -----------------------------------------------------------------------
    fairy_profile = [
        (-0.012, 0.007, 0.02),
        ( 0.000, 0.009, 0.14),
        ( 0.020, 0.0055, 0.34),
        ( 0.030, 0.010, 0.48),
        ( 0.040, 0.019, 0.64),
        ( 0.052, 0.0215, 0.77),
        ( 0.063, 0.017, 0.90),
        ( 0.070, 0.008, 0.98),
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
        Vector((-0.052,  0.002, 0.652)),
        Vector((-0.118, -0.008, 0.620)),
        Vector((-0.174, -0.018, 0.594)),
        Vector((-0.238, -0.036, 0.626)),
        Vector((-0.302, -0.052, 0.654)),
    ]
    arm_r_rad = [0.020, 0.017, 0.015, 0.0135, 0.0145]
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
        Vector(( 0.052,  0.004, 0.652)),
        Vector(( 0.128,  0.012, 0.642)),
        Vector(( 0.202,  0.016, 0.650)),
        Vector(( 0.252, -0.004, 0.734)),
        Vector(( 0.298, -0.026, 0.816)),
    ]
    arm_l_rad = [0.020, 0.017, 0.015, 0.0135, 0.0145]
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
    # 7. GRACEFUL SLENDER TAPERED HARLEQUIN LEGS & CURLED JESTER SHOES (Z_min = 0.000)
    # -----------------------------------------------------------------------
    leg_s_pts = [
        Vector(( 0.016,  0.004, 0.556)),
        Vector(( 0.012,  0.002, 0.460)),
        Vector(( 0.002, -0.002, 0.352)),
        Vector((-0.010,  0.000, 0.240)),
        Vector((-0.018,  0.002, 0.140)),
        Vector((-0.022,  0.002, 0.068)),
    ]
    leg_s_rad = [0.030, 0.024, 0.0195, 0.0175, 0.0148, 0.0138]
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
    shoe_s_rn = [0.021, 0.026, 0.023, 0.021, 0.017, 0.013, 0.010, 0.0085, 0.0065]
    shoe_s_rb = [0.022, 0.028, 0.029, 0.027, 0.020, 0.014, 0.011, 0.0085, 0.0065]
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
        Vector((-0.026,  0.002, 0.556)),
        Vector((-0.056, -0.014, 0.460)),
        Vector((-0.098, -0.034, 0.365)),
        Vector((-0.146, -0.052, 0.390)),
        Vector((-0.194, -0.068, 0.415)),
        Vector((-0.214, -0.074, 0.422)),
    ]
    leg_r_rad = [0.028, 0.0225, 0.0185, 0.0165, 0.0145, 0.0135]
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
    # 8. FINALIZE TOPOLOGY, NORMALIZE TO EXACT 1.000 m HEIGHT & Z_min = 0.000
    # -----------------------------------------------------------------------
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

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

    # Zero-opposing-normal dihedral sharp-edge rule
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
# Procedural Hand-Painted 4 x 1024x1024 PBR Texture Suite (Ref-Matched!)
# ---------------------------------------------------------------------------
def paint_pbr_textures(cap_registry, orb_rects):
    H = W = TEX_SIZE
    albedo = np.zeros((H, W, 3), dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.74, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Calibrated directly to casting/refs/moon_harlequin.jpg:
    # Deep twilight midnight-indigo + weathered antique warm parchment + glowing amber bells!
    C_MOON_LIGHT = hex_rgb("#EDE0BE")   # Weathered ivory-parchment highlight
    C_MOON_MID   = hex_rgb("#D8C294")   # Warm antique parchment moon face
    C_MOON_SHADE = hex_rgb("#AF966C")   # Warm ochre shadow along hood seam
    C_INDIGO_DK  = hex_rgb("#1B1C3A")   # Deep twilight midnight-indigo shadow
    C_INDIGO_MID = hex_rgb("#2E2E5C")   # Core ref-matched midnight-indigo fabric
    C_INDIGO_HI  = hex_rgb("#49487D")   # Soft dusty violet-indigo fold highlight
    C_INDIGO_VEL = hex_rgb("#2B2650")   # Deep velvet plum-indigo shoes
    C_PARCH_HI   = hex_rgb("#DFCFA9")   # Sunlit weathered parchment panel center
    C_PARCH_MID  = hex_rgb("#C4AF86")   # Antique warm parchment fabric
    C_PARCH_SHD  = hex_rgb("#96805B")   # Aged brownish-ochre seam weathering
    C_SEAM_INK   = hex_rgb("#19162B")   # Dark stitched patchwork seam groove
    C_STITCH_TAN = hex_rgb("#D7C195")   # Hand-stitched warm leather/thread bars
    C_GOLD_STAR  = hex_rgb("#F4CF6C")   # Delicate starry gold motif
    C_BRASS      = hex_rgb("#C4943A")   # Antique brass lantern stems & collar
    C_ORB_CORE   = hex_rgb("#FFF3B6")   # Warm glowing amber orb core
    C_ORB_MID    = hex_rgb("#FFDA66")   # Luminous golden amber orb
    C_ORB_RIM    = hex_rgb("#E09B2D")   # Rich honey-amber orb rim
    C_BLUSH      = hex_rgb("#C87C78")   # Soft antique rose cheek blush
    C_PLUM_EYE   = hex_rgb("#46396E")   # Sleepy twilight eye socket
    C_INK        = hex_rgb("#18142B")

    albedo[:, :] = C_INDIGO_DK

    grain = fbm_2d(H, W, base_scale=24, octaves=4, seed=101)
    mottle = fbm_2d(H, W, base_scale=10, octaves=4, seed=515)
    fine_weave = 0.5 + 0.5 * (
        np.sin(np.arange(W)[None, :] * 0.9) * np.sin(np.arange(H)[:, None] * 0.9)
    )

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
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["moon_front"])
    rh, rw = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
    u_g = xx / max(rw - 1, 1)
    s_g = yy / max(rh - 1, 1)

    cheek_glow = np.exp(-((s_g - 0.38) / 0.30) ** 2 - ((u_g - 0.52) / 0.42) ** 2)
    g_loc = grain[y0:y1, x0:x1]
    m_loc = mottle[y0:y1, x0:x1]
    moon_col = (
        C_MOON_MID[None, None, :] * (1.0 - 0.52 * cheek_glow[..., None])
        + C_MOON_LIGHT[None, None, :] * (0.52 * cheek_glow[..., None])
    )
    edge_sh = np.clip((0.20 - u_g) / 0.20, 0.0, 1.0)
    moon_col = moon_col * (1.0 - 0.34 * edge_sh[..., None]) + C_MOON_SHADE[None, None, :] * (0.34 * edge_sh[..., None])
    moon_col = np.clip(moon_col + (g_loc[..., None] - 0.5) * 0.09 + (m_loc[..., None] - 0.5) * 0.05, 0.0, 1.0)

    blush_m = np.exp(-((s_g - 0.445) / 0.085) ** 2 - ((u_g - 0.465) / 0.16) ** 2)
    moon_col = moon_col * (1.0 - 0.38 * blush_m[..., None]) + C_BLUSH[None, None, :] * (0.38 * blush_m[..., None])

    sock_m = np.exp(-((s_g - 0.31) / 0.072) ** 2 - ((u_g - 0.56) / 0.16) ** 2)
    moon_col = moon_col * (1.0 - 0.52 * sock_m[..., None]) + C_PLUM_EYE[None, None, :] * (0.52 * sock_m[..., None])

    albedo[y0:y1, x0:x1] = moon_col
    ao[y0:y1, x0:x1] = 1.0 - 0.24 * edge_sh - 0.14 * sock_m
    rough[y0:y1, x0:x1] = 0.58 + 0.08 * g_loc
    metal[y0:y1, x0:x1] = 0.02
    height[y0:y1, x0:x1] = 0.52 + 0.08 * g_loc - 0.10 * sock_m

    def _paint_moon_details(dr, w, h):
        ex, ey = int(0.56 * w), int(0.31 * h)
        erx, ery = int(0.115 * w), int(0.060 * h)
        dr.ellipse((ex - erx - 6, ey - ery - 6, ex + erx + 6, ey + ery + 6), fill=(54, 45, 86, 215))
        dr.ellipse((ex - erx, ey - ery, ex + erx, ey + ery), fill=(242, 228, 182, 255))
        ir = int(ery * 0.80)
        dr.ellipse((ex - ir + 2, ey - ir + 4, ex + ir + 2, ey + ir + 4), fill=(208, 168, 68, 255))
        dr.ellipse((ex - ir + 5, ey - ir + 7, ex + ir - 1, ey + ir + 1), fill=(232, 198, 96, 255))
        pr = int(ir * 0.54)
        dr.ellipse((ex - pr + 3, ey - pr + 4, ex + pr + 3, ey + pr + 4), fill=(18, 14, 34, 255))
        dr.ellipse((ex - pr + 6, ey - 1, ex - pr + 13, ey + 6), fill=(255, 250, 228, 255))
        dr.pieslice((ex - erx - 2, ey - ery - 4, ex + erx + 2, ey + ery + 4), 182, 358, fill=(104, 88, 142, 255))
        dr.chord((ex - erx - 2, ey - ery + 2, ex + erx + 2, ey + 10), 0, 180, fill=(104, 88, 142, 255))
        dr.arc((ex - erx + 6, ey - ery + 2, ex + erx - 6, ey + 2), 205, 335, fill=(144, 128, 182, 200), width=3)
        dr.arc((ex - erx - 3, ey - ery - 3, ex + erx + 3, ey + ery + 3), 185, 355, fill=(22, 18, 42, 255), width=4)
        lash_pts = []
        for k in range(18):
            t = k / 17.0
            lx = (ex - erx - 6) + (2 * erx + 10) * t
            ly = ey + 2 + int(4.5 * math.sin(math.pi * t))
            lash_pts.append((lx, ly))
        dr.line(lash_pts, fill=(20, 16, 38, 255), width=5)
        dr.line([(ex - erx - 10, ey - 3), (ex - erx - 2, ey + 2)], fill=(20, 16, 38, 255), width=3)
        dr.arc((ex - erx - 6, ey - ery - 18, ex + erx + 6, ey + 6), 202, 336, fill=(40, 32, 68, 235), width=4)

        # Whimsical cheek spiral swirl
        sx_c, sy_c = int(0.45 * w), int(0.445 * h)
        pts_sp = []
        for k in range(56):
            t = k / 55.0
            ang = t * 2.55 * 2.0 * math.pi + 0.4
            rad = (0.012 + 0.068 * t) * min(w, h)
            pts_sp.append((sx_c + rad * math.cos(ang), sy_c + rad * math.sin(ang)))
        dr.line(pts_sp, fill=(76, 66, 122, 215), width=4)

        # Silky smooth Bezier smile with stitched cross-ticks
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
        dr.line([(x - 2, y + 1) for (x, y) in smile_pts[4:-4]], fill=(132, 92, 74, 120), width=2)
        for k in range(6, len(smile_pts) - 6, 6):
            q0, q1 = smile_pts[k - 1], smile_pts[k + 1]
            mx, my = smile_pts[k]
            dx, dy = q1[0] - q0[0], q1[1] - q0[1]
            ln = max(math.hypot(dx, dy), 1.0)
            nx, ny = -dy / ln * 5.0, dx / ln * 5.0
            dr.line([(mx - nx, my - ny), (mx + nx, my + ny)], fill=(48, 36, 76, 185), width=2)

        # Chin spiral accent
        c_pts = []
        cx_s, cy_s = int(0.55 * w), int(0.955 * h)
        for k in range(28):
            t = k / 27.0
            ang = t * 1.8 * 2.0 * math.pi
            rad = (0.006 + 0.032 * t) * min(w, h)
            c_pts.append((cx_s + rad * math.cos(ang), cy_s + rad * math.sin(ang)))
        dr.line(c_pts, fill=(44, 34, 72, 195), width=3)

        # Hand-stitched seam where moon joins hood (matching refs/moon_harlequin.jpg!)
        for k in range(18):
            py = int((0.08 + 0.52 * k / 17.0) * h)
            dr.line([(int(0.02 * w), py), (int(0.11 * w), py + 2)], fill=(58, 46, 86, 225), width=3)

    _, _, _, _, m_rgba = draw_pil_layer(UV_ATLAS["moon_front"], _paint_moon_details)
    alpha_blend(albedo, y0, y1, x0, x1, m_rgba)
    height[y0:y1, x0:x1] -= 0.08 * m_rgba[..., 3]

    # Moon Back Half
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["moon_back"])
    rh, rw = y1 - y0, x1 - x0
    g_b = grain[y0:y1, x0:x1]
    u_b = np.linspace(0.0, 1.0, rw)[None, :]
    albedo[y0:y1, x0:x1] = np.clip(
        C_MOON_MID[None, None, :] * (1.0 - 0.30 * u_b[..., None])
        + C_MOON_SHADE[None, None, :] * (0.30 * u_b[..., None])
        + (g_b[..., None] - 0.5) * 0.07,
        0.0, 1.0,
    )
    rough[y0:y1, x0:x1] = 0.60 + 0.06 * g_b
    height[y0:y1, x0:x1] = 0.50 + 0.06 * g_b

    # -----------------------------------------------------------------------
    # 2. FIX 2: ALTERNATING DEEP MIDNIGHT-INDIGO & WEATHERED WARM-PARCHMENT
    #    STITCHED PATCHWORK SKIRT WITH STAR MOTIFS & DARK SEAM STITCHING!
    #    (UV_ATLAS["skirt_outer"])
    #    Panel layout (8 gores between scallop tip seams at u_s = p / 8.0):
    #      - Odd panels (p = 1, 3, 5, 7 -> front-left p=7 is INDIGO like ref!):
    #          Deep midnight-indigo fabric + painted parchment/gold spiral swirl + delicate stars!
    #      - Even panels (p = 0, 2, 4, 6 -> front-right p=0 is PARCHMENT like ref!):
    #          Weathered antique warm-parchment fabric + aged seam shading + delicate stars!
    #      - Seam boundaries at u_s = p / 8.0 (running straight down ridges to the 8 bells!):
    #          Recessed dark stitched seam groove + raised horizontal parchment stitch bars!
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["skirt_outer"])
    rh, rw = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
    u_s = xx / max(rw - 1, 1)
    v_down = yy / max(rh - 1, 1)  # 0 at waist, 1 at scalloped hem
    g_s = grain[y0:y1, x0:x1]
    m_s = mottle[y0:y1, x0:x1]
    w_s = fine_weave[y0:y1, x0:x1]

    panel_f = (u_s * 8.0) % 8.0
    panel_idx = np.floor(panel_f).astype(np.int32) % 8
    local_u = panel_f - np.floor(panel_f)  # 0..1 within each gore (0 and 1 are stitched seams!)
    # Distance to nearest stitched seam (0 at seam, 0.5 at gore center)
    dist_seam = np.minimum(local_u, 1.0 - local_u)
    is_indigo = ((panel_idx % 2) == 1).astype(np.float32)

    # Soft center-of-gore highlight & weathered shading near seams & upper waist folds
    gore_center = np.sin(local_u * math.pi)
    seam_shade = np.exp(-(dist_seam / 0.13) ** 2)
    waist_shade = np.exp(-(v_down / 0.24) ** 2)
    pleat_cos = np.cos(2.0 * math.pi * 8.0 * u_s)

    # Deep midnight-indigo fabric base (weathered painterly twilight indigo matching ref!)
    indigo_base = (
        C_INDIGO_DK[None, None, :] * (0.40 + 0.34 * seam_shade[..., None] + 0.16 * waist_shade[..., None])
        + C_INDIGO_MID[None, None, :] * (0.42 + 0.10 * v_down[..., None])
        + C_INDIGO_HI[None, None, :] * np.clip(0.16 * gore_center[..., None] + 0.14 * m_s[..., None], 0.0, 0.36)
    )
    # Subtle painterly distressed streaks along fabric warp
    indigo_base = np.clip(indigo_base + (g_s[..., None] - 0.5) * 0.09 + (w_s[..., None] - 0.5) * 0.03, 0.0, 1.0)

    # Weathered warm-parchment fabric base (antique linen matching ref!)
    parch_base = (
        C_PARCH_MID[None, None, :] * (0.58 - 0.22 * seam_shade[..., None])
        + C_PARCH_HI[None, None, :] * (0.34 * gore_center[..., None] * (0.65 + 0.35 * m_s[..., None]))
        + C_PARCH_SHD[None, None, :] * (0.28 * seam_shade[..., None] + 0.18 * waist_shade[..., None] + 0.14 * (1.0 - m_s[..., None]))
    )
    # Extra aged mottling near lower hem and stitched edges
    parch_base = np.clip(parch_base + (g_s[..., None] - 0.5) * 0.11 + (w_s[..., None] - 0.5) * 0.04, 0.0, 1.0)

    # Crisp patchwork blend between alternating indigo and parchment gores
    seam_transition = np.clip((dist_seam - 0.008) / 0.014, 0.0, 1.0)
    sk_col = indigo_base * is_indigo[..., None] + parch_base * (1.0 - is_indigo[..., None])

    # Recessed dark stitched seam groove along every gore boundary (u_s = p / 8.0)
    seam_groove = np.exp(-(dist_seam / 0.022) ** 2)
    sk_col = sk_col * (1.0 - 0.78 * seam_groove[..., None]) + C_SEAM_INK[None, None, :] * (0.78 * seam_groove[..., None])

    albedo[y0:y1, x0:x1] = np.clip(sk_col, 0.0, 1.0)
    ao[y0:y1, x0:x1] = np.clip(
        0.92 - 0.28 * seam_groove - 0.12 * seam_shade - 0.14 * waist_shade + 0.06 * gore_center,
        0.48, 1.0,
    )
    rough[y0:y1, x0:x1] = np.clip(
        (0.80 * is_indigo + 0.74 * (1.0 - is_indigo)) + 0.09 * (g_s - 0.5) - 0.03 * w_s + 0.08 * seam_groove,
        0.55, 0.94,
    )
    metal[y0:y1, x0:x1] = 0.02
    # Normal-map height relief: fabric weave + subtle gore puff + deep stitched seam groove!
    height[y0:y1, x0:x1] = np.clip(
        0.52 + 0.05 * w_s + 0.05 * gore_center + 0.04 * (g_s - 0.5) - 0.18 * seam_groove,
        0.10, 0.90,
    )

    def _paint_skirt_patchwork_details(dr_alb, dr_emi, dr_met, dr_hgt, w, h):
        panel_w = w / 8.0
        rng = np.random.default_rng(777)

        # 1) Refined narrow dark-indigo & antique-brass piping along bottom scalloped hem
        hem_y = int(0.952 * h)
        dr_alb.rectangle((0, hem_y, w, h), fill=(36, 33, 62, 230))
        dr_alb.line([(0, hem_y), (w, hem_y)], fill=(214, 178, 92, 235), width=3)
        dr_met.line([(0, hem_y), (w, hem_y)], fill=(185, 185, 185, 255), width=3)
        dr_hgt.line([(0, hem_y), (w, hem_y)], fill=(215, 215, 215, 255), width=3)
        dr_emi.line([(0, hem_y + 1), (w, hem_y + 1)], fill=(75, 55, 18, 190), width=2)

        # 2) Paint each of the 8 alternating patchwork gores!
        for p in range(8):
            cx = (p + 0.5) * panel_w  # Center of gore p
            is_ind = (p % 2 == 1)

            if is_ind:
                # DEEP MIDNIGHT-INDIGO PANEL:
                # Aspect-corrected round hand-painted parchment spiral (3D texel ratio ~3.3x vertical!)
                sy = int(0.64 * h)
                pts = []
                for k in range(72):
                    t = k / 71.0
                    ang = t * 2.55 * 2.0 * math.pi + 0.35
                    rx = (0.035 + 0.30 * t) * panel_w
                    ry = rx * 3.15  # Exact 3D circumference-to-slope aspect correction -> true round spiral!
                    pts.append((cx + rx * math.cos(ang), sy + ry * math.sin(ang)))
                # Subtle dark outline behind spiral for hand-painted crispness
                dr_alb.line(pts, fill=(24, 22, 48, 190), width=8)
                # Pale weathered-parchment painted swirl matching refs/moon_harlequin.jpg!
                dr_alb.line(pts, fill=(218, 204, 168, 240), width=5)
                dr_hgt.line(pts, fill=(196, 196, 196, 225), width=4)
                dr_emi.line(pts[:28], fill=(64, 52, 24, 145), width=3)

                # Delicate golden crescent moon on upper-mid indigo gore (aspect-corrected!)
                my = int(0.28 * h)
                mr = max(4, int(panel_w * 0.085))
                mry = int(mr * 3.0)
                dr_alb.ellipse((cx - mr, my - mry, cx + mr, my + mry), fill=(240, 218, 150, 230))
                dr_alb.ellipse(
                    (cx - mr + int(mr * 0.60), my - mry - 3,
                     cx + mr + int(mr * 0.60), my + mry - 3),
                    fill=(44, 44, 88, 240),
                )
                dr_emi.ellipse((cx - mr, my - mry, cx + mr, my + mry), fill=(108, 84, 30, 195))
                dr_emi.ellipse(
                    (cx - mr + int(mr * 0.60), my - mry - 3,
                     cx + mr + int(mr * 0.60), my + mry - 3),
                    fill=(0, 0, 0, 255),
                )

                # Delicate twinkling 4-point gold stars scattered across the indigo gore
                star_offsets = [(-0.24, 0.22), (0.25, 0.25), (-0.23, 0.42), (0.24, 0.44), (0.0, 0.14)]
                for ox_f, oy_f in star_offsets:
                    sx_p = cx + ox_f * panel_w
                    sy_p = oy_f * h
                    sr_x = 2.2
                    sr_y = sr_x * 3.1
                    dr_alb.line([(sx_p - sr_x * 2.2, sy_p), (sx_p + sr_x * 2.2, sy_p)], fill=(248, 228, 154, 240), width=2)
                    dr_alb.line([(sx_p, sy_p - sr_y * 2.2), (sx_p, sy_p + sr_y * 2.2)], fill=(248, 228, 154, 240), width=1)
                    dr_alb.ellipse((sx_p - sr_x, sy_p - sr_y, sx_p + sr_x, sy_p + sr_y), fill=(252, 240, 182, 250))
                    dr_emi.ellipse((sx_p - sr_x, sy_p - sr_y, sx_p + sr_x, sy_p + sr_y), fill=(142, 110, 40, 225))
                    dr_met.ellipse((sx_p - sr_x, sy_p - sr_y, sx_p + sr_x, sy_p + sr_y), fill=(175, 175, 175, 255))
            else:
                # WEATHERED WARM-PARCHMENT PANEL:
                # Clean aged parchment canvas with delicate aspect-corrected twilight-indigo star motifs!
                star_offsets = [
                    (0.00, 0.60, 2.4),
                    (-0.18, 0.36, 1.9),
                    (0.20, 0.42, 1.9),
                    (-0.16, 0.78, 1.8),
                    (0.18, 0.76, 1.8),
                    (0.02, 0.22, 1.8),
                ]
                for ox_f, oy_f, sr_x in star_offsets:
                    sx_p = cx + ox_f * panel_w
                    sy_p = oy_f * h
                    sr_y = sr_x * 3.1
                    dr_alb.line([(sx_p - sr_x * 2.2, sy_p), (sx_p + sr_x * 2.2, sy_p)], fill=(54, 52, 92, 195), width=2)
                    dr_alb.line([(sx_p, sy_p - sr_y * 2.2), (sx_p, sy_p + sr_y * 2.2)], fill=(54, 52, 92, 195), width=1)
                    dr_alb.ellipse((sx_p - sr_x * 0.75, sy_p - sr_y * 0.75, sx_p + sr_x * 0.75, sy_p + sr_y * 0.75), fill=(214, 178, 94, 220))
                    dr_emi.ellipse((sx_p - sr_x * 0.75, sy_p - sr_y * 0.75, sx_p + sr_x * 0.75, sy_p + sr_y * 0.75), fill=(72, 54, 20, 150))

        # 3) BOLD DARK PATCHWORK SEAMS + CHUNKY HAND-STITCHED CROSS-STITCH BARS AT ALL 8 SEAMS!
        for p in range(9):
            sx_seam = p * panel_w
            dr_alb.line([(sx_seam, int(0.04 * h)), (sx_seam, int(0.95 * h))], fill=(24, 20, 40, 240), width=3)
            dr_hgt.line([(sx_seam, int(0.04 * h)), (sx_seam, int(0.95 * h))], fill=(46, 46, 46, 255), width=3)

            n_stitches = 8
            for st_k in range(n_stitches):
                t_y = 0.11 + 0.77 * (st_k / (n_stitches - 1))
                yy_s = int(t_y * h)
                tilt = int(round(((st_k + p) % 3 - 1) * 3.0))
                half_len = 7.5
                xL, xR = sx_seam - half_len, sx_seam + half_len
                yL, yR = yy_s - tilt, yy_s + tilt
                # Dark needle-hole eyelets at both stitch ends (aspect-corrected oval!)
                dr_alb.ellipse((xL - 2, yL - 4, xL + 2, yL + 4), fill=(22, 18, 34, 245))
                dr_alb.ellipse((xR - 2, yR - 4, xR + 2, yR + 4), fill=(22, 18, 34, 245))
                dr_hgt.ellipse((xL - 2, yL - 4, xL + 2, yL + 4), fill=(42, 42, 42, 255))
                dr_hgt.ellipse((xR - 2, yR - 4, xR + 2, yR + 4), fill=(42, 42, 42, 255))
                # Drop shadow + raised chunky warm parchment/tan stitched thread bar (tactile normal relief!)
                dr_alb.line([(xL, yL + 4), (xR, yR + 4)], fill=(26, 20, 38, 185), width=6)
                dr_alb.line([(xL, yL), (xR, yR)], fill=(224, 202, 158, 252), width=6)
                dr_hgt.line([(xL, yL), (xR, yR)], fill=(240, 240, 240, 255), width=6)

        # 4) Subtle fine stardust flecks on indigo gores
        for _ in range(70):
            sx = rng.random() * w
            sy = (0.08 + 0.84 * rng.random()) * h
            p_chk = int((sx / max(w, 1)) * 8.0) % 8
            if p_chk % 2 == 1:
                rx = 1 if rng.random() < 0.72 else 2
                ry = int(rx * 1.4)
                dr_alb.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(248, 230, 165, 210))
                dr_emi.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(118, 90, 32, 200))

    im_sa = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_se = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_sm = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_sh = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    _paint_skirt_patchwork_details(
        ImageDraw.Draw(im_sa), ImageDraw.Draw(im_se), ImageDraw.Draw(im_sm), ImageDraw.Draw(im_sh), rw, rh
    )
    arr_sa = np.asarray(im_sa, dtype=np.float32) / 255.0
    arr_se = np.asarray(im_se, dtype=np.float32) / 255.0
    arr_sm = np.asarray(im_sm, dtype=np.float32) / 255.0
    arr_sh = np.asarray(im_sh, dtype=np.float32) / 255.0

    alpha_blend(albedo, y0, y1, x0, x1, arr_sa)
    alpha_blend(emissive, y0, y1, x0, x1, arr_se)
    m_mask = arr_sm[..., 3] * arr_sm[..., 0]
    metal[y0:y1, x0:x1] = np.maximum(metal[y0:y1, x0:x1], m_mask * 0.68)
    rough[y0:y1, x0:x1] = rough[y0:y1, x0:x1] * (1.0 - m_mask * 0.50) + 0.30 * (m_mask * 0.50)
    # Apply normal-map stitch/seam height relief cleanly!
    h_a = arr_sh[..., 3]
    h_val = arr_sh[..., 0]
    height[y0:y1, x0:x1] = height[y0:y1, x0:x1] * (1.0 - 0.65 * h_a) + h_val * (0.65 * h_a)

    # Skirt Inner Lining
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["skirt_inner"])
    rh, rw = y1 - y0, x1 - x0
    v_in = np.linspace(0.0, 1.0, rh)[:, None]
    albedo[y0:y1, x0:x1] = C_INDIGO_DK[None, None, :] * (0.95 - 0.30 * v_in[..., None])
    ao[y0:y1, x0:x1] = 0.75 - 0.25 * v_in
    rough[y0:y1, x0:x1] = 0.85

    # -----------------------------------------------------------------------
    # 3. JESTER HOOD & SINGLE STARRY STRIPED JESTER TAIL
    # -----------------------------------------------------------------------
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["hood"])
    rh, rw = y1 - y0, x1 - x0
    g_h = grain[y0:y1, x0:x1]
    m_h = mottle[y0:y1, x0:x1]
    albedo[y0:y1, x0:x1] = np.clip(
        C_INDIGO_MID[None, None, :] * (0.82 + 0.26 * g_h[..., None] + 0.12 * m_h[..., None]), 0.0, 1.0
    )
    rough[y0:y1, x0:x1] = 0.78 + 0.08 * g_h
    height[y0:y1, x0:x1] = 0.50 + 0.08 * g_h

    im_ha = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_he = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_hh = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    dh_a, dh_e, dh_h = ImageDraw.Draw(im_ha), ImageDraw.Draw(im_he), ImageDraw.Draw(im_hh)
    rng_h = np.random.default_rng(202)
    for _ in range(36):
        sx, sy = rng_h.random() * rw, rng_h.random() * rh
        r = 1 if rng_h.random() < 0.72 else 2
        dh_a.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(248, 224, 140, 220))
        dh_e.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(130, 98, 34, 200))
    # Signature stitched seam band across upper hood crown (matching refs/moon_harlequin.jpg!)
    seam_y = int(0.14 * rh)
    dh_a.line([(int(0.06 * rw), seam_y), (int(0.94 * rw), seam_y)], fill=(24, 20, 42, 210), width=3)
    for k in range(13):
        xx_s = int((0.08 + 0.84 * k / 12.0) * rw)
        dh_a.line([(xx_s, seam_y - 6), (xx_s + 2, seam_y + 6)], fill=(218, 198, 154, 235), width=2)
        dh_h.line([(xx_s, seam_y - 6), (xx_s + 2, seam_y + 6)], fill=(225, 225, 225, 255), width=2)
    alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_ha, dtype=np.float32) / 255.0)
    alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_he, dtype=np.float32) / 255.0)
    hh_arr = np.asarray(im_hh, dtype=np.float32) / 255.0
    height[y0:y1, x0:x1] = height[y0:y1, x0:x1] * (1.0 - 0.5 * hh_arr[..., 3]) + hh_arr[..., 0] * (0.5 * hh_arr[..., 3])

    # Single Curled Starry Jester Tail (UV_ATLAS["jester_tail"]):
    # Alternating deep midnight-indigo & weathered warm-parchment bands + starry gold accents on indigo!
    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["jester_tail"])
    rh, rw = y1 - y0, x1 - x0
    v_str = np.linspace(0.0, 1.0, rh)[:, None]  # 0 at coiled tip, 1 at hood base
    n_stripes = 13
    s_wave = np.sin(2.0 * math.pi * (n_stripes * 0.5) * v_str)
    stripe = np.clip(0.5 + 5.0 * s_wave, 0.0, 1.0)
    # Darkened band seam groove where stripe transitions!
    band_edge = np.exp(-(s_wave / 0.14) ** 2)
    g_loc = grain[y0:y1, x0:x1]
    m_loc = mottle[y0:y1, x0:x1]

    ind_tail = C_INDIGO_MID[None, None, :] * (0.88 + 0.20 * m_loc[..., None])
    par_tail = C_PARCH_MID[None, None, :] * (0.90 + 0.18 * m_loc[..., None])
    col = ind_tail * stripe[..., None] + par_tail * (1.0 - stripe[..., None])
    col = col * (1.0 - 0.30 * band_edge[..., None]) + C_SEAM_INK[None, None, :] * (0.30 * band_edge[..., None])
    col = np.clip(col + (g_loc[..., None] - 0.5) * 0.09, 0.0, 1.0)

    albedo[y0:y1, x0:x1] = col
    ao[y0:y1, x0:x1] = np.clip(0.92 - 0.18 * band_edge, 0.65, 1.0)
    rough[y0:y1, x0:x1] = 0.76 + 0.07 * g_loc
    height[y0:y1, x0:x1] = 0.52 + 0.04 * stripe + 0.05 * g_loc - 0.10 * band_edge

    # Crisp golden star speckles & tiny 4-point stars on the midnight-indigo bands of the tail
    im_ts = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    im_te = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
    d_a, d_e = ImageDraw.Draw(im_ts), ImageDraw.Draw(im_te)
    rng_t = np.random.default_rng(303)
    for _ in range(72):
        sx = int(rng_t.random() * rw)
        sy = int(rng_t.random() * rh)
        if stripe[sy, 0] > 0.80:
            if rng_t.random() < 0.28:
                d_a.line([(sx - 3, sy), (sx + 3, sy)], fill=(252, 232, 150, 235), width=1)
                d_a.line([(sx, sy - 4), (sx, sy + 4)], fill=(252, 232, 150, 235), width=1)
                d_a.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(255, 242, 182, 250))
                d_e.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(155, 120, 40, 225))
            else:
                d_a.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(248, 222, 134, 225))
                d_e.ellipse((sx - 1, sy - 2, sx + 1, sy + 2), fill=(130, 98, 32, 210))
    alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_ts, dtype=np.float32) / 255.0)
    alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_te, dtype=np.float32) / 255.0)

    # -----------------------------------------------------------------------
    # 4. SCULPTED 8-POINT RUFFLED JESTER COLLAR (Harmonized Indigo & Parchment!)
    # -----------------------------------------------------------------------
    for c_key, is_top in [("collar_top", True), ("collar_bot", False)]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[c_key])
        rh, rw = y1 - y0, x1 - x0
        u_c = np.linspace(0.0, 1.0, rw)[None, :]
        v_c = np.linspace(0.0, 1.0, rh)[:, None]
        g_c = grain[y0:y1, x0:x1]
        m_c = mottle[y0:y1, x0:x1]
        petal_f = (u_c * 8.0 + 0.5) % 8.0
        petal_idx = np.floor(petal_f)
        local_pu = petal_f - petal_idx
        p_seam = np.exp(-(np.minimum(local_pu, 1.0 - local_pu) / 0.04) ** 2)
        is_ind = ((petal_idx % 2) < 0.5).astype(np.float32)

        col = (
            C_INDIGO_MID[None, None, :] * is_ind[..., None]
            + C_PARCH_MID[None, None, :] * (1.0 - is_ind[..., None])
        ) * (0.90 + 0.16 * m_c[..., None])
        col = col * (1.0 - 0.55 * p_seam[..., None]) + C_SEAM_INK[None, None, :] * (0.55 * p_seam[..., None])
        if not is_top:
            col = col * 0.72
        trim = np.clip((v_c - 0.76) / 0.08, 0.0, 1.0) if is_top else np.clip((0.14 - v_c) / 0.08, 0.0, 1.0)
        col = col * (1.0 - 0.72 * trim[..., None]) + C_BRASS[None, None, :] * (0.72 * trim[..., None])
        col = np.clip(col + (g_c[..., None] - 0.5) * 0.07, 0.0, 1.0)

        albedo[y0:y1, x0:x1] = col
        metal[y0:y1, x0:x1] = trim * 0.58
        rough[y0:y1, x0:x1] = 0.76 * (1.0 - trim) + 0.34 * trim
        ao[y0:y1, x0:x1] = (0.92 if is_top else 0.68) * (1.0 - 0.22 * p_seam)
        height[y0:y1, x0:x1] = 0.50 + 0.06 * trim + 0.05 * g_c - 0.12 * p_seam

        if is_top:
            im_ct = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
            im_ce = Image.new("RGBA", (rw, rh), (0, 0, 0, 0))
            da, de = ImageDraw.Draw(im_ct), ImageDraw.Draw(im_ce)
            for p in range(0, 8, 2):
                px = int(((p / 8.0) % 1.0) * rw)
                py = int(0.38 * rh)
                for ox in ([px, px + rw] if p == 0 else [px]):
                    da.line([(ox - 6, py), (ox + 6, py)], fill=(246, 224, 144, 240), width=2)
                    da.line([(ox, py - 5), (ox, py + 5)], fill=(246, 224, 144, 240), width=2)
                    da.ellipse((ox - 2, py - 2, ox + 2, py + 2), fill=(252, 238, 178, 255))
                    de.ellipse((ox - 2, py - 2, ox + 2, py + 2), fill=(150, 114, 38, 230))
            # Subtle stitches along collar petal seams
            for p in range(8):
                sx_c = int(((p + 0.5) / 8.0) * rw)
                for sy_f in (0.24, 0.52):
                    yy_c = int(sy_f * rh)
                    da.line([(sx_c - 4, yy_c), (sx_c + 4, yy_c)], fill=(216, 196, 152, 220), width=2)
            alpha_blend(albedo, y0, y1, x0, x1, np.asarray(im_ct, dtype=np.float32) / 255.0)
            alpha_blend(emissive, y0, y1, x0, x1, np.asarray(im_ce, dtype=np.float32) / 255.0)

    # -----------------------------------------------------------------------
    # 5. STRIPED HARLEQUIN ARMS & DANCING LEGS (Ref-Matched Indigo & Parchment)
    # -----------------------------------------------------------------------
    for key, n_bands in [("arm_right", 11), ("arm_left", 11), ("leg_stand", 15), ("leg_raised", 11)]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[key])
        rh, rw = y1 - y0, x1 - x0
        v_b = np.linspace(0.0, 1.0, rh)[:, None]
        g_loc = grain[y0:y1, x0:x1]
        band = np.clip(0.5 + 5.0 * np.sin(2.0 * math.pi * (n_bands * 0.5) * v_b), 0.0, 1.0)
        col = (
            C_INDIGO_DK[None, None, :] * band[..., None]
            + C_PARCH_MID[None, None, :] * (1.0 - band[..., None])
        )
        col = np.clip(col + (g_loc[..., None] - 0.5) * 0.08, 0.0, 1.0)
        albedo[y0:y1, x0:x1] = col
        rough[y0:y1, x0:x1] = 0.74 + 0.06 * g_loc
        height[y0:y1, x0:x1] = 0.50 + 0.04 * band + 0.04 * g_loc

    # -----------------------------------------------------------------------
    # 6. EXPRESSIVE GLOVED HANDS & FINGERS
    # -----------------------------------------------------------------------
    for h_key in ["hand_right", "hand_left"]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[h_key])
        rh, rw = y1 - y0, x1 - x0
        v_h = np.linspace(0.0, 1.0, rh)[:, None]
        g_loc = grain[y0:y1, x0:x1]
        cuff = np.clip((v_h - 0.80) / 0.08, 0.0, 1.0)
        col = (
            C_PARCH_HI[None, None, :] * (1.0 - cuff[..., None])
            + C_INDIGO_MID[None, None, :] * cuff[..., None]
        )
        albedo[y0:y1, x0:x1] = np.clip(col + (g_loc[..., None] - 0.5) * 0.06, 0.0, 1.0)
        rough[y0:y1, x0:x1] = 0.66 + 0.06 * g_loc

    y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS["fingers_pool"])
    albedo[y0:y1, x0:x1] = C_PARCH_HI
    rough[y0:y1, x0:x1] = 0.64
    for rect, tag in cap_registry:
        if tag == "finger_glove":
            fy0, fy1, fx0, fx1 = uv_rect_to_px_slice(rect)
            frh = fy1 - fy0
            tip_t = np.clip((0.28 - np.linspace(0.0, 1.0, frh)[:, None]) / 0.16, 0.0, 1.0)
            albedo[fy0:fy1, fx0:fx1] = (
                C_PARCH_HI[None, None, :] * (1.0 - tip_t[..., None])
                + C_INDIGO_DK[None, None, :] * tip_t[..., None]
            )
            rough[fy0:fy1, fx0:fx1] = 0.62 * (1.0 - tip_t) + 0.42 * tip_t

    # -----------------------------------------------------------------------
    # 7. CURLED VELVET JESTER SHOES
    # -----------------------------------------------------------------------
    for sh_key in ["shoe_stand", "shoe_raised"]:
        y0, y1, x0, x1 = uv_rect_to_px_slice(UV_ATLAS[sh_key])
        rh, rw = y1 - y0, x1 - x0
        v_sh = np.linspace(0.0, 1.0, rh)[:, None]
        g_loc = grain[y0:y1, x0:x1]
        col = C_INDIGO_VEL[None, None, :] * (0.85 + 0.25 * g_loc[..., None])
        gold_b = np.clip((v_sh - 0.86) / 0.06, 0.0, 1.0) + np.clip((0.08 - v_sh) / 0.05, 0.0, 1.0)
        gold_b = np.clip(gold_b, 0.0, 1.0)
        col = col * (1.0 - 0.85 * gold_b[..., None]) + C_BRASS[None, None, :] * (0.85 * gold_b[..., None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        metal[y0:y1, x0:x1] = gold_b * 0.78
        rough[y0:y1, x0:x1] = 0.68 * (1.0 - gold_b) + 0.28 * gold_b
        height[y0:y1, x0:x1] = 0.50 + 0.08 * gold_b + 0.05 * g_loc

    # -----------------------------------------------------------------------
    # 8. GLOWING WARM AMBER-GOLD FAIRY-LIGHT HEM ORBS & SINGLE CAP BELL
    # -----------------------------------------------------------------------
    for rect, kind in orb_rects:
        y0, y1, x0, x1 = uv_rect_to_px_slice(rect)
        rh, rw = y1 - y0, x1 - x0
        v_uv = np.linspace(1.0, 0.0, rh)[:, None]
        u_uv = np.linspace(0.0, 1.0, rw)[None, :]

        if kind == "fairy_orb":
            orb_m = np.clip((v_uv - 0.48) / 0.05, 0.0, 1.0)
            core = np.exp(-((v_uv - 0.74) / 0.16) ** 2)
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * (4.0 * u_uv + 1.5 * v_uv))
            orb_col = (
                C_ORB_RIM[None, None, :] * (1.0 - core[..., None])
                + C_ORB_MID[None, None, :] * (0.55 * core[..., None])
                + C_ORB_CORE[None, None, :] * (0.45 * core[..., None] * (0.75 + 0.25 * rib[..., None]))
            )
            brass_rib = 0.85 + 0.15 * np.sin(2.0 * math.pi * 6.0 * v_uv)
            brass_col = C_BRASS[None, None, :] * brass_rib[..., None]

            albedo[y0:y1, x0:x1] = np.clip(brass_col * (1.0 - orb_m[..., None]) + orb_col * orb_m[..., None], 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.84 * (1.0 - orb_m) + 0.12 * orb_m
            rough[y0:y1, x0:x1] = 0.30 * (1.0 - orb_m) + 0.20 * orb_m
            ao[y0:y1, x0:x1] = 0.88 * (1.0 - orb_m) + 1.0 * orb_m
            height[y0:y1, x0:x1] = 0.50 + 0.08 * brass_rib * (1.0 - orb_m) + 0.05 * rib * orb_m

            emi_orb = np.stack([
                0.96 * core + 0.24 * orb_m,
                0.70 * core + 0.16 * orb_m,
                0.22 * core + 0.05 * orb_m,
            ], axis=-1) * orb_m[..., None]
            emissive[y0:y1, x0:x1] = np.clip(emi_orb, 0.0, 1.0)
        else:
            bell_m = np.clip((v_uv - 0.32) / 0.05, 0.0, 1.0)
            core = np.exp(-((v_uv - 0.64) / 0.20) ** 2)
            slot = np.exp(-((v_uv - 0.68) / 0.025) ** 2) * (np.sin(2.0 * math.pi * 2.0 * u_uv) > 0.25).astype(np.float32)
            bell_col = (
                C_BRASS[None, None, :] * (1.0 - 0.65 * core[..., None])
                + C_ORB_MID[None, None, :] * (0.65 * core[..., None])
            ) * (1.0 - 0.65 * slot[..., None])
            albedo[y0:y1, x0:x1] = np.clip(C_BRASS[None, None, :] * (1.0 - bell_m[..., None]) + bell_col * bell_m[..., None], 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.84 * (1.0 - bell_m) + 0.58 * bell_m
            rough[y0:y1, x0:x1] = 0.28
            height[y0:y1, x0:x1] = 0.52 - 0.14 * slot
            emi_b = np.stack([0.80 * core, 0.56 * core, 0.16 * core], axis=-1) * bell_m[..., None] * (1.0 - slot[..., None])
            emissive[y0:y1, x0:x1] = np.clip(emi_b, 0.0, 1.0)

    # -----------------------------------------------------------------------
    # 9. DEDICATED TINY CAP DISKS
    # -----------------------------------------------------------------------
    tag_styles = {
        "moon_parchment":  (C_MOON_MID,   0.58, 0.02, (0.0, 0.0, 0.0)),
        "indigo_dark":     (C_INDIGO_DK,  0.78, 0.02, (0.0, 0.0, 0.0)),
        "indigo_deep":     (C_INDIGO_DK * 0.75, 0.85, 0.02, (0.0, 0.0, 0.0)),
        "indigo_velvet":   (C_INDIGO_VEL, 0.68, 0.03, (0.0, 0.0, 0.0)),
        "indigo_tip":      (C_INDIGO_DK,  0.45, 0.04, (0.0, 0.0, 0.0)),
        "parchment_glove": (C_PARCH_HI,   0.64, 0.02, (0.0, 0.0, 0.0)),
        "brass":           (C_BRASS,      0.30, 0.84, (0.0, 0.0, 0.0)),
        "gold_orb":        (C_ORB_MID,    0.22, 0.18, (0.62, 0.44, 0.14)),
    }
    for rect, tag in cap_registry:
        if tag == "finger_glove":
            continue
        col, rg, mt, em = tag_styles.get(tag, (C_INDIGO_DK, 0.75, 0.02, (0.0, 0.0, 0.0)))
        cy0, cy1, cx0, cx1 = uv_rect_to_px_slice(rect)
        py0, py1 = max(0, cy0 - 2), min(H, cy1 + 2)
        px0, px1 = max(0, cx0 - 2), min(W, cx1 + 2)
        albedo[py0:py1, px0:px1] = col
        rough[py0:py1, px0:px1] = rg
        metal[py0:py1, px0:px1] = mt
        emissive[py0:py1, px0:px1] = np.array(em, dtype=np.float32)

    # -----------------------------------------------------------------------
    # 10. HEIGHT -> OPENGL TANGENT-SPACE NORMAL MAP
    # -----------------------------------------------------------------------
    h_pad = np.pad(height, 1, mode="edge")
    h_smooth = (
        h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:]
        + 2.0 * h_pad[1:-1, 0:-2] + 4.0 * h_pad[1:-1, 1:-1] + 2.0 * h_pad[1:-1, 2:]
        + h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:]
    ) / 16.0

    strength = 4.2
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
# Single Shared glTF-2.0-Compliant PBR Material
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

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 340)
    img_alb = bpy.data.images.load(str(albedo_path), check_existing=True)
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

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

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -260)
    img_nrm = bpy.data.images.load(str(normal_path), check_existing=True)
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -260)
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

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


def audit_reimported_glb(glb_path, check_sculpt_out):
    raw_nrm_audit = audit_raw_gltf_normals(glb_path)
    glb_doc = raw_nrm_audit["doc"]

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

    assert raw_nrm_audit["opposing_normal_faces"] == 0, f"OPPOSING MEAN NORMAL FACES: {raw_nrm_audit}"
    assert raw_nrm_audit["opposing_any_corner_faces"] == 0, f"OPPOSING CORNER NORMAL FACES: {raw_nrm_audit}"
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
    assert embedded_images == 4, f"Expected 4 embedded PNGs, got {embedded_images}"
    assert any(ex.get("model") == MODEL_ID for ex in node_extras), f"Missing extras.model: {node_extras}"
    assert abs(max(dims) - 1.0) < 1e-4, f"max_extent != 1.0: {dims}"

    return {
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
        "max_extent": round(max(dims), 5),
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
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }


# ---------------------------------------------------------------------------
# 4-View + Profile Silhouette Comparison Sheet (Color + Rec.709 Grayscale)
# Original attic.glb vs Batch-2 (b2) vs Ref-Match (b2_refmatch) vs Ref JPG
# ---------------------------------------------------------------------------
def _load_font(size: int, bold: bool = False):
    cands = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def _to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def _configure_studio_scene(res=480, samples=28):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("RefMatch_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # Neutral #808080 sRGB
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.33, 0.33, 0.35, 1.0)
    bg_env.inputs["Strength"].default_value = 0.45
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])

    def add_area(name, loc, tgt, energy, size, color):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - lo.location).to_track_quat("-Z", "Y").to_euler()

    t = (0.0, 0.0, 0.50)
    add_area("Key",  (-1.8, -2.3, 2.0), t, 140.0, 1.5, (1.0, 0.98, 0.94))
    add_area("Fill", ( 2.2, -1.6, 1.3), t,  72.0, 2.0, (0.92, 0.96, 1.0))
    add_area("Rim",  ( 0.1,  2.4, 1.9), t, 105.0, 1.6, (1.0, 0.98, 0.95))

    cd = bpy.data.cameras.new("Cam")
    cd.lens = 50.0
    co = bpy.data.objects.new("Cam", cd)
    bpy.context.collection.objects.link(co)
    scene.camera = co
    return scene, cd, co


def _render_asset_views(asset_path: Path, cam_specs: list, res=480, samples=28):
    if asset_path.suffix == ".blend":
        bpy.ops.wm.open_mainfile(filepath=str(asset_path))
        for obj in list(bpy.context.scene.objects):
            if obj.type in ("LIGHT", "CAMERA"):
                bpy.data.objects.remove(obj, do_unlink=True)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(asset_path))

    scene, cd, co = _configure_studio_scene(res=res, samples=samples)
    out = {}
    for name, loc, tgt, lens in cam_specs:
        cd.lens = lens
        co.location = Vector(loc)
        co.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp = OUT_DIR / f"_tmp_cmp_{name}.png"
        scene.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        with Image.open(tmp) as im:
            out[name] = im.convert("RGB").copy()
        tmp.unlink(missing_ok=True)
    return out


def render_refmatch_comparison_sheet(refmatch_glb: Path, out_png: Path, tris_count: int):
    RES = 480
    # Locked identical cameras for Original, Batch-2, and Ref-Match!
    cams_full = [
        ("front",   (0.0,  -1.88, 0.52), (0.0, 0.0, 0.50), 50.0),
        ("profile", (1.88,  0.00, 0.52), (0.0, 0.0, 0.50), 50.0),
    ]
    cams_refmatch = cams_full + [
        ("closeup", (-0.12, -0.98, 0.72), (-0.01, 0.0, 0.68), 52.0),
    ]

    orig_imgs = _render_asset_views(ORIG_BLEND, cams_full, res=RES, samples=28)
    b2_imgs = _render_asset_views(B2_GLB, cams_full, res=RES, samples=28)
    rm_imgs = _render_asset_views(refmatch_glb, cams_refmatch, res=RES, samples=28)

    with Image.open(REF_JPG) as im_ref:
        ref_im = im_ref.convert("RGB").resize((RES, RES), Image.Resampling.LANCZOS)

    rows = [
        [
            (ref_im, "Gallery Ref (moon_harlequin.jpg)"),
            (orig_imgs["front"], "Original (attic.glb) — Front (0°)"),
            (b2_imgs["front"], "Batch-2 (b2) — Front (0°)"),
            (rm_imgs["front"], "Ref-Match (b2_refmatch) — Front (0°)"),
        ],
        [
            (orig_imgs["profile"], "Original (attic.glb) — Profile (+90°)"),
            (b2_imgs["profile"], "Batch-2 (b2) — Profile (+90°)"),
            (rm_imgs["profile"], "Ref-Match (b2_refmatch) — Profile (+90°)"),
            (rm_imgs["closeup"], "Ref-Match — Close-Up (Single Tail & Patchwork)"),
        ],
        [
            (_to_rec709_luma(ref_im), "Gallery Ref — Rec.709 Grayscale"),
            (_to_rec709_luma(rm_imgs["front"]), "Ref-Match Front — Rec.709 Grayscale"),
            (_to_rec709_luma(rm_imgs["profile"]), "Ref-Match Profile (+90°) — Grayscale"),
            (_to_rec709_luma(rm_imgs["closeup"]), "Ref-Match Close-Up — Rec.709 Grayscale"),
        ],
    ]

    row_badges = ["FRONT COLOR", "PROFILE + CLOSEUP", "GRAYSCALE CHECK"]
    badge_colors = [(52, 46, 84), (36, 74, 62), (62, 62, 68)]

    title_h = 66
    label_h = 28
    pad = 10
    badge_w = 34
    n_rows, n_cols = len(rows), len(rows[0])
    total_w = badge_w + pad + n_cols * (RES + pad)
    total_h = title_h + pad + n_rows * (label_h + RES + pad)

    canvas = Image.new("RGB", (total_w, total_h), (24, 22, 30))
    draw = ImageDraw.Draw(canvas)
    f_title = _load_font(20, bold=True)
    f_sub = _load_font(13, bold=False)
    f_lbl = _load_font(13, bold=True)
    f_badge = _load_font(12, bold=True)

    title = "Lullabane (moon_harlequin) — Gallery-Anatomy Ref-Match Comparison"
    subtitle = (
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Identical Locked Cameras · "
        f"Single Curled Jester Tail + Indigo/Parchment Stitched Patchwork Skirt · {tris_count:,} tris"
    )
    draw.text((16, 12), title, fill=(246, 240, 226), font=f_title)
    draw.text((16, 40), subtitle, fill=(186, 182, 200), font=f_sub)
    draw.line([(12, title_h - 4), (total_w - 12, title_h - 4)], fill=(64, 58, 82), width=2)

    for r_idx, row in enumerate(rows):
        y_top = title_h + pad + r_idx * (label_h + RES + pad)
        # Left vertical badge
        bx0, by0 = 4, y_top
        bx1, by1 = badge_w, y_top + label_h + RES
        draw.rectangle([bx0, by0, bx1, by1], fill=badge_colors[r_idx])
        badge_txt = row_badges[r_idx]
        tmp_t = Image.new("RGBA", (label_h + RES, badge_w - 4), (0, 0, 0, 0))
        dt = ImageDraw.Draw(tmp_t)
        bb = dt.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        dt.text(((label_h + RES - tw) // 2, (badge_w - 4 - th) // 2 - 1), badge_txt, fill=(240, 236, 228), font=f_badge)
        rot_t = tmp_t.rotate(90, expand=True)
        canvas.paste(rot_t, (bx0 + 1, by0), rot_t)

        for c_idx, (im, lbl) in enumerate(row):
            x_left = badge_w + pad + c_idx * (RES + pad)
            draw.rectangle([x_left, y_top, x_left + RES, y_top + label_h], fill=(38, 35, 48))
            draw.text((x_left + 10, y_top + 6), lbl, fill=(242, 238, 228), font=f_lbl)
            canvas.paste(im, (x_left, y_top + label_h))
            draw.rectangle([x_left, y_top, x_left + RES - 1, y_top + label_h + RES - 1], outline=(70, 66, 86), width=1)

    canvas.save(out_png)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building Ref-Match Lullabane (moon_harlequin) mesh (single curled jester tail)...")
    obj, cap_registry, orb_rects = build_character_mesh()

    print("[2/5] Painting 4 x 1024x1024 PBR textures (indigo & parchment stitched patchwork skirt)...")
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

    print("[5/5] Fresh GLB re-import audit + 4-View & Profile Comparison Sheet...")
    metrics = audit_reimported_glb(glb_path, check_sculpt_out)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))

    compare_path = OUT_DIR / "refmatch_compare.png"
    render_refmatch_comparison_sheet(glb_path, compare_path, metrics["triangles"])
    print("Done! Comparison sheet saved to:", compare_path)


if __name__ == "__main__":
    main()
