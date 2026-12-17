#!/usr/bin/env python3
"""
Neon Batch-3 Art-Polish v2 Builder — Galltank (`spout_tortoise`).

Addresses Codex Astra's 08:38Z art-polish direction at a separate output path:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/

Key art-polish upgrades over Batch-3 v1:
  1. Irregular Faceted Bark/Carapace Tank: chunky flat-beveled polygonal carapace
     plates with a distinct dorsal gable ridge, organic vertex irregularity, dark
     bark/suture web cracks, matte/satin weathered olive-brown bark upper plates,
     and vivid undulating neon-lime acid level band + wet-sheen acid windows
     (ZERO smooth round glass bubble shading).
  2. Real 3D Scalloped Brass/Rust-Wood Armored Skirt & Flank Lip: 18-arch 3D
     scalloped brass cornice collar wrapping 360° around the waist with carved
     arched alcoves framing the 4 dripping nozzles per side, sculpted 3D recessed
     4-vent front shoulder brow, and rich dark reddish-brown wood-iron / aged
     brass PBR normal + metallic/roughness contrast.
  3. Angular Split Feet & Faceted Bent Armor Legs: straight chiseled polygonal
     leg segments with sharp angular bent knee ridges, flared chisel-like faceted
     bases, and unmistakable deep V-notched cloven/split hooves resting flat on
     Z = 0.000 (ZERO smooth round rubber-hose legs).
  4. Preserved Hero Silhouette Cues: bold faceted ringed headless curved hollow
     spout with acid-lined inner throat + 4 proud angled flank nozzles per side
     with vivid glowing lime acid droplets.

Strict Zero-Defect Gates:
  - Target budget: ~3,200–4,200 tris, 1 mat, 4x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - check-sculpt.mjs exits 0
  - Raw binary glTF parse: opposing_mean_vn == 0, opposing_any_corner == 0
  - Exact 2D Sutherland-Hodgman UV overlap (area > 1e-10) == 0, 0 OOB, 0 zero-area
  - Welded (1e-5): NM=0, B=0, W=0, 0 degenerate, 0 loose verts, 0 inverted shells,
    shell_contact_components == 1, max_shell_gap_m == 0.0
  - Strict same-shell self-intersection: same_shell_non_adj == 0 AND same_shell_shared1v == 0
"""

import json
import math
import os
import struct
import subprocess
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/spout_tortoise.jpg"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024
SHARP_ANGLE_DEG = 38.0

# ==============================================================================
# 0. DISJOINT UV ATLAS LAYOUT (100% NON-OVERLAPPING WITH GENEROUS PADDING)
# ==============================================================================
UV_DOME      = (0.015, 0.595, 0.565, 0.985)
UV_HULL      = (0.015, 0.595, 0.315, 0.545)
UV_SCALLOP   = (0.015, 0.595, 0.195, 0.295)
UV_SPOUT_OUT = (0.015, 0.375, 0.015, 0.175)
UV_SPOUT_IN  = (0.395, 0.595, 0.015, 0.095)
UV_BROW      = (0.395, 0.595, 0.115, 0.175)

# Right half upper: 4 angular split-foot tortoise legs (FL, FR, BL, BR)
UV_LEGS = [
    (0.620, 0.700, 0.630, 0.985),  # 0: Front-Left  (-X, -Y)
    (0.715, 0.795, 0.630, 0.985),  # 1: Front-Right (+X, -Y)
    (0.810, 0.890, 0.630, 0.985),  # 2: Back-Left   (-X, +Y)
    (0.905, 0.985, 0.630, 0.985),  # 3: Back-Right  (+X, +Y)
]

# Right half mid: 8 Faceted Flank Spigot Nozzles (4 left, 4 right)
UV_SPIGOTS = [
    (0.620, 0.700, 0.515, 0.610),  # L0
    (0.715, 0.795, 0.515, 0.610),  # L1
    (0.810, 0.890, 0.515, 0.610),  # L2
    (0.905, 0.985, 0.515, 0.610),  # L3
    (0.620, 0.700, 0.405, 0.500),  # R0
    (0.715, 0.795, 0.405, 0.500),  # R1
    (0.810, 0.890, 0.405, 0.500),  # R2
    (0.905, 0.985, 0.405, 0.500),  # R3
]

# Right half lower-mid: 8 Dripping Glowing Acid Drops
UV_DRIPS = [
    (0.620, 0.700, 0.320, 0.385),  # L0
    (0.715, 0.795, 0.320, 0.385),  # L1
    (0.810, 0.890, 0.320, 0.385),  # L2
    (0.905, 0.985, 0.320, 0.385),  # L3
    (0.620, 0.700, 0.240, 0.305),  # R0
    (0.715, 0.795, 0.240, 0.305),  # R1
    (0.810, 0.890, 0.240, 0.305),  # R2
    (0.905, 0.985, 0.240, 0.305),  # R3
]

# Right half bottom: 48 dedicated non-overlapping circular cap pads (8 cols x 6 rows)
CAP_PADS = []
for _row in range(6):
    for _col in range(8):
        _cx = 0.640 + _col * 0.046
        _cy = 0.030 + _row * 0.034
        CAP_PADS.append((_cx, _cy, 0.011))

CAP_ROLES = {}


# ==============================================================================
# 1. GEOMETRY & FRAME PRIMITIVES (WATERTIGHT MANIFOLD + EXPLICIT CREASE CONTROL)
# ==============================================================================

def _lerp(a, b, t):
    return a + (b - a) * t


def _smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _sstep_f(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def compute_bishop_frames(points, initial_forward=Vector((0.0, -1.0, 0.0))):
    """Parallel-transport (Bishop) frames along a 3D polyline."""
    n = len(points)
    tangents = []
    for i in range(n):
        if i == 0:
            t = (points[1] - points[0]).normalized()
        elif i == n - 1:
            t = (points[-1] - points[-2]).normalized()
        else:
            t = (points[i + 1] - points[i - 1]).normalized()
        tangents.append(t)

    n0 = initial_forward - tangents[0] * initial_forward.dot(tangents[0])
    if n0.length < 1e-6:
        n0 = Vector((1.0, 0.0, 0.0)) - tangents[0] * tangents[0].x
    n0.normalize()
    b0 = tangents[0].cross(n0).normalized()

    normals = [n0]
    binormals = [b0]
    for i in range(1, n):
        t_prev = tangents[i - 1]
        t_curr = tangents[i]
        axis = t_prev.cross(t_curr)
        sin_a = axis.length
        cos_a = max(-1.0, min(1.0, t_prev.dot(t_curr)))
        if sin_a < 1e-7:
            ni = normals[-1].copy()
        else:
            axis.normalize()
            angle = math.atan2(sin_a, cos_a)
            v = normals[-1]
            ni = (
                v * math.cos(angle)
                + axis.cross(v) * math.sin(angle)
                + axis * (axis.dot(v)) * (1.0 - math.cos(angle))
            )
        ni = (ni - t_curr * ni.dot(t_curr)).normalized()
        bi = t_curr.cross(ni).normalized()
        normals.append(ni)
        binormals.append(bi)
    return tangents, normals, binormals


def add_tri_uv(bm, uv_layer, v0, v1, v2, uv0, uv1, uv2, smooth=True):
    f = bm.faces.new((v0, v1, v2))
    f.smooth = smooth
    f.loops[0][uv_layer].uv = uv0
    f.loops[1][uv_layer].uv = uv1
    f.loops[2][uv_layer].uv = uv2
    return f


def add_quad_tris_uv(bm, uv_layer, v0, v1, v2, v3, uv0, uv1, uv2, uv3, smooth=True, diag_alt=False):
    if not diag_alt:
        f1 = add_tri_uv(bm, uv_layer, v0, v1, v2, uv0, uv1, uv2, smooth=smooth)
        f2 = add_tri_uv(bm, uv_layer, v0, v2, v3, uv0, uv2, uv3, smooth=smooth)
    else:
        f1 = add_tri_uv(bm, uv_layer, v0, v1, v3, uv0, uv1, uv3, smooth=smooth)
        f2 = add_tri_uv(bm, uv_layer, v1, v2, v3, uv1, uv2, uv3, smooth=smooth)
    return f1, f2


def add_disc_cap_uv(bm, uv_layer, ring_verts, center_pos, cap_idx, role, flip=False, smooth=False):
    """Close a vertex ring with a clean star-shaped fan mapped onto dedicated CAP_PADS[cap_idx]."""
    CAP_ROLES[cap_idx] = role
    cx, cy, r = CAP_PADS[cap_idx]
    vc = bm.verts.new(center_pos)
    n = len(ring_verts)
    uv_c = (cx, cy)
    for i in range(n):
        j = (i + 1) % n
        a0 = 2.0 * math.pi * i / n
        a1 = 2.0 * math.pi * j / n
        uv0 = (cx + r * math.cos(a0), cy + r * math.sin(a0))
        uv1 = (cx + r * math.cos(a1), cy + r * math.sin(a1))
        if not flip:
            add_tri_uv(bm, uv_layer, vc, ring_verts[i], ring_verts[j], uv_c, uv0, uv1, smooth=smooth)
        else:
            add_tri_uv(bm, uv_layer, vc, ring_verts[j], ring_verts[i], uv_c, uv1, uv0, smooth=smooth)
    return vc


def build_loft_strip_uv(
    bm,
    uv_layer,
    rings,
    uv_rect,
    v_params=None,
    flip_winding=False,
    smooth=True,
    sharp_ring_indices=None,
    sharp_meridian_indices=None,
    sharp_edges_out=None,
):
    """Connect rings (each length N) into a closed circumferential loft with optional explicit crease tagging."""
    u0, u1, v0, v1 = uv_rect
    m = len(rings)
    n = len(rings[0])
    if v_params is None:
        v_params = [i / float(m - 1) for i in range(m)]
    sharp_r = set(sharp_ring_indices or [])
    sharp_m = set(sharp_meridian_indices or [])

    for i in range(m - 1):
        va = _lerp(v0, v1, v_params[i])
        vb = _lerp(v0, v1, v_params[i + 1])
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(n):
            jn = (j + 1) % n
            ua = _lerp(u0, u1, j / float(n))
            ub = _lerp(u0, u1, (j + 1) / float(n))
            if not flip_winding:
                add_quad_tris_uv(
                    bm, uv_layer,
                    rA[j], rA[jn], rB[jn], rB[j],
                    (ua, va), (ub, va), (ub, vb), (ua, vb),
                    smooth=smooth,
                )
            else:
                add_quad_tris_uv(
                    bm, uv_layer,
                    rA[j], rB[j], rB[jn], rA[jn],
                    (ua, va), (ua, vb), (ub, vb), (ub, va),
                    smooth=smooth,
                )

    if sharp_edges_out is not None:
        for i in sharp_r:
            if 0 <= i < m:
                r = rings[i]
                for j in range(n):
                    e = bm.edges.get((r[j], r[(j + 1) % n]))
                    if e is not None:
                        sharp_edges_out.add(e)
        for j in sharp_m:
            jj = j % n
            for i in range(m - 1):
                e = bm.edges.get((rings[i][jj], rings[i + 1][jj]))
                if e is not None:
                    sharp_edges_out.add(e)


def build_closed_torus_uv(
    bm,
    uv_layer,
    rings,
    uv_rect,
    flip_winding=False,
    smooth=True,
    sharp_ring_indices=None,
    sharp_meridian_indices=None,
    sharp_edges_out=None,
):
    """
    Connect a cyclic sequence of M rings (each length N, cyclic around profile) into a
    100% watertight closed torus with strictly non-overlapping rectangular UV strip.
    rings[k][p]: k in [0..M-1] circumferential, p in [0..N-1] profile.
    """
    u0, u1, v0, v1 = uv_rect
    m = len(rings)
    n = len(rings[0])
    sharp_r = set(sharp_ring_indices or [])
    sharp_m = set(sharp_meridian_indices or [])

    for k in range(m):
        kn = (k + 1) % m
        ua = _lerp(u0, u1, k / float(m))
        ub = _lerp(u0, u1, (k + 1) / float(m))
        rA = rings[k]
        rB = rings[kn]
        for p in range(n):
            pn = (p + 1) % n
            va = _lerp(v0, v1, p / float(n))
            vb = _lerp(v0, v1, (p + 1) / float(n))
            if not flip_winding:
                add_quad_tris_uv(
                    bm, uv_layer,
                    rA[p], rB[p], rB[pn], rA[pn],
                    (ua, va), (ub, va), (ub, vb), (ua, vb),
                    smooth=smooth,
                )
            else:
                add_quad_tris_uv(
                    bm, uv_layer,
                    rA[p], rA[pn], rB[pn], rB[p],
                    (ua, va), (ua, vb), (ub, vb), (ub, va),
                    smooth=smooth,
                )

    if sharp_edges_out is not None:
        # sharp_ring_indices -> profile indices p that form crisp circumferential ridges
        for p in sharp_r:
            pp = p % n
            for k in range(m):
                e = bm.edges.get((rings[k][pp], rings[(k + 1) % m][pp]))
                if e is not None:
                    sharp_edges_out.add(e)
        # sharp_meridian_indices -> circumferential stations k that form crisp arch cusps
        for k in sharp_m:
            kk = k % m
            for p in range(n):
                e = bm.edges.get((rings[kk][p], rings[kk][(p + 1) % n]))
                if e is not None:
                    sharp_edges_out.add(e)


def ensure_outward_winding(bm, faces):
    vol6 = 0.0
    for f in faces:
        v0, v1, v2 = f.verts[0].co, f.verts[1].co, f.verts[2].co
        vol6 += v0.dot(v1.cross(v2))
    if vol6 < 0.0:
        bmesh.ops.reverse_faces(bm, faces=faces)
    return vol6


# ==============================================================================
# 2. GALLTANK v2 HERO SHELL BUILDERS (FACETED CARAPACE, SCALLOPED BRASS, SPLIT FEET)
# ==============================================================================
# Facing: -Y = Front (spout), +Y = Back (rear dome), -X = Left, +X = Right, +Z = Up.

def build_faceted_carapace_dome(bm, uv_layer, cap_cursor, sharp_edges):
    """
    Irregular faceted polygonal bark/carapace tank matching `spout_tortoise.jpg`!
    Built with 12 chunky flat-beveled angular carapace panels across 6 polygonal
    elevation tiers with staggered organic vertex irregularity, a bold vaulted
    rear-weighted hipped gable crown ridge, and flat-faceted bark-plate planes
    (ZERO smooth round glass-bubble curvature, ZERO uniform melon stripes!).
    """
    start_f = len(bm.faces)
    n_plates = 12
    n_seg = n_plates * 2  # 24 verts/ring -> 12 broad flat polygonal plates + 12 crisp bevel corners

    cy_base = 0.102
    rx_max = 0.352
    ry_max = 0.436

    # Asymmetric-feeling organic angular spacing (balanced L/R for shelf stability, irregular per facet!)
    plate_ang_jitter = [0.00, 0.055, -0.065, 0.075, -0.050, 0.040, 0.00, -0.040, 0.050, -0.075, 0.065, -0.055]
    plate_rad_mod    = [0.96, 1.04, 0.97, 1.05, 0.98, 1.03, 0.97, 1.03, 0.98, 1.05, 0.97, 1.04]

    thetas = []
    bevel_half = math.radians(2.2)
    for p in range(n_plates):
        a_center = (2.0 * math.pi * p / n_plates) + plate_ang_jitter[p]
        a_next = (2.0 * math.pi * (p + 1) / n_plates) + plate_ang_jitter[(p + 1) % n_plates]
        thetas.append(a_center + bevel_half)
        thetas.append(a_next - bevel_half)

    # Taller, fuller vaulted polygonal carapace profile matching `spout_tortoise.jpg` & live-pack Z ~ 0.922:
    # (v_param, sx, sy, z_val, seam_recess, ridge_lift, twist_rad)
    stations = [
        (0.00, 0.84, 0.85, 0.445, 0.000, 0.000,  0.00),  # 0: Seated deep inside scalloped brass lip
        (0.10, 0.98, 0.99, 0.515, 0.006, 0.004,  0.00),  # 1: Crisp emergence from brass waist collar
        (0.30, 1.05, 1.06, 0.672, 0.012, 0.012,  0.05),  # 2: Broad lower glowing acid-belly facet tier
        (0.49, 1.00, 1.02, 0.800, 0.014, 0.020, -0.04),  # 3: Bold mid-carapace polygonal chine (acid crest!)
        (0.70, 0.80, 0.85, 0.945, 0.014, 0.034,  0.04),  # 4: Broad sloped upper weathered bark plates
        (0.86, 0.52, 0.62, 1.036, 0.010, 0.040, -0.02),  # 5: Hipped dorsal gable shoulder
        (0.96, 0.22, 0.34, 1.080, 0.005, 0.034,  0.00),  # 6: Narrow faceted dorsal crown ridge
    ]

    rings = []
    v_params = []
    for s_idx, (sv, sx, sy, z_val, seam_rec, ridge_lift, twist) in enumerate(stations):
        ring = []
        # Crown peaks slightly aft (+Y) to match spout_tortoise.jpg's vaulted rear-heavy carapace
        y_shift = cy_base + 0.042 * (sv ** 1.30)
        for j in range(n_seg):
            p_idx = j // 2
            # Subtle organic twist per tier so vertical facets don't look like rigid vertical melon stripes!
            th = thetas[j] + twist * math.sin(math.pi * sv)
            ct = math.cos(th)
            st = math.sin(th)

            # Per-plate organic irregularity (varied across both plate & tier)
            tier_mod = 1.0 + 0.028 * math.cos(p_idx * 2.1 + s_idx * 1.7) * math.sin(math.pi * sv)
            p_rad = _lerp(1.0, plate_rad_mod[p_idx], 0.35 + 0.65 * math.sin(math.pi * sv)) * tier_mod
            seam_dip = 1.0 - seam_rec if (j % 2 == 0) else 1.0 + 0.003

            # Front slopes gracefully down toward vent brow; rear bulks out boldly
            front_taper = 1.0 - 0.085 * max(0.0, ct) * (0.25 + 0.75 * sv)
            rear_full = 1.0 + 0.055 * max(0.0, -ct) * (1.0 - 0.30 * sv)

            r_x = rx_max * sx * p_rad * seam_dip * front_taper * rear_full
            r_y = ry_max * sy * p_rad * seam_dip * front_taper * rear_full

            x = r_x * st
            y = y_shift - r_y * ct

            # Hipped gable dorsal ridge peaking slightly aft of center
            center_mask = max(0.0, 1.0 - 1.30 * st * st)
            aft_bias = 0.70 + 0.45 * max(0.0, -ct) - 0.32 * max(0.0, ct)
            z_jitter = 0.015 * math.sin(p_idx * 2.5 + s_idx * 1.3) * math.sin(math.pi * sv)
            z = z_val + ridge_lift * center_mask * aft_bias + z_jitter
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
        v_params.append(sv)

    # Mark elevation breaks and plate-corner ridges SHARP so every bark plate reads as a crisp flat facet
    sharp_rings = [1, 2, 3, 4, 5, 6]
    sharp_meridians = list(range(n_seg))

    build_loft_strip_uv(
        bm, uv_layer, rings, UV_DOME,
        v_params=v_params,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=sharp_rings,
        sharp_meridian_indices=sharp_meridians,
        sharp_edges_out=sharp_edges,
    )
    add_disc_cap_uv(bm, uv_layer, rings[0], Vector((0.0, cy_base, 0.435)), cap_cursor, "dome_base", flip=True, smooth=False)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((0.0, cy_base + 0.048, 1.102)), cap_cursor + 1, "dome_crown", flip=False, smooth=False)

    ensure_outward_winding(bm, bm.faces[start_f:])
    return cap_cursor + 2


def build_armored_hull_shell(bm, uv_layer, cap_cursor, sharp_edges):
    """
    Weathered dark rust-wood / bronze armored chassis & angular faceted plastron belly,
    with real 3D carved ribcage pilasters and recessed flank alcoves aligned 1:1 with the
    18-arch scalloped brass waist lip and 4 flank spigot nozzles per side!
    """
    start_f = len(bm.faces)
    n_arch = 18
    n_seg = n_arch * 2  # 36 stations: even = ribcage pillar (40,60,80,100,120°), odd = nozzle alcove (50,70,90,110°)
    cy_hull = 0.092
    rx_base = 0.346
    ry_base = 0.416

    # (v_param, sx, sy, z_val, front_prow, rib_depth)
    stations = [
        (0.00, 0.78, 0.78, 0.484, 0.000, 0.000),  # 0: Inner seat inside dome
        (0.12, 0.99, 1.00, 0.526, 0.020, 0.012),  # 1: Upper seat under scalloped brass lip
        (0.28, 1.02, 1.01, 0.476, 0.048, 0.028),  # 2: Upper armored flank (arch rib belt)
        (0.46, 0.99, 0.98, 0.402, 0.068, 0.032),  # 3: Mid flank (spigot alcove belt)
        (0.62, 0.90, 0.89, 0.328, 0.052, 0.018),  # 4: Lower armored flank chine
        (0.76, 0.75, 0.76, 0.256, 0.026, 0.008),  # 5: Sharp faceted plastron bevel edge
        (0.90, 0.48, 0.50, 0.212, 0.006, 0.000),  # 6: Angular underbelly plate
    ]

    rings = []
    v_params = []
    for s_idx, (vp, sx, sy, z_val, front_prow, rib_depth) in enumerate(stations):
        ring = []
        for j in range(n_seg):
            theta = 2.0 * math.pi * j / n_seg
            ct = math.cos(theta)
            st = math.sin(theta)
            abs_deg = abs(math.degrees(math.atan2(st, ct)))

            prow_mask = max(0.0, ct) ** 2.2
            is_pillar = (j % 2 == 0)
            flank_boost = 1.0 + 0.65 * _sstep_f(32.0, 48.0, abs_deg) * (1.0 - _sstep_f(118.0, 138.0, abs_deg))
            rib_mod = 1.0 + (rib_depth if is_pillar else -rib_depth * 0.72) * flank_boost * (1.0 - 0.75 * prow_mask)

            keel = 0.018 * (max(0.0, ct) ** 5.0) * (1.0 - abs(vp - 0.46) * 1.8)
            keel = max(0.0, keel)

            z_collar = 0.024 * prow_mask * (1.0 - abs(vp - 0.24) * 2.2)
            z_collar = max(-0.014, z_collar)
            z_belly = -0.015 * (1.0 - st * st) * _sstep_f(0.58, 0.90, vp)

            x = rx_base * sx * rib_mod * (1.0 - 0.04 * prow_mask) * st
            y = cy_hull - (ry_base * sy * rib_mod + front_prow * prow_mask + keel) * ct
            z = z_val + z_collar + z_belly
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
        v_params.append(1.0 - vp)

    sharp_rings = [1, 4, 5, 6]
    sharp_meridians = [j for j in range(0, n_seg, 2)]

    build_loft_strip_uv(
        bm, uv_layer, rings, UV_HULL,
        v_params=v_params,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=sharp_rings,
        sharp_meridian_indices=sharp_meridians,
        sharp_edges_out=sharp_edges,
    )
    add_disc_cap_uv(bm, uv_layer, rings[0], Vector((0.0, cy_hull, 0.476)), cap_cursor, "hull_inner", flip=True, smooth=False)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((0.0, cy_hull, 0.202)), cap_cursor + 1, "hull_belly", flip=False, smooth=False)

    ensure_outward_winding(bm, bm.faces[start_f:])
    return cap_cursor + 2


def build_scalloped_brass_lip(bm, uv_layer, sharp_edges):
    """
    REAL 3D VAULTED SCALLOPED BRASS / WEATHERED-BRONZE WAIST LIP & RIBCAGE ARCHES!
    54 circumferential segments = 18 vaulted architectural arches (3 segments per arch:
    k%3==0 is a carved downward-curving rib pillar cusp between nozzles; k%3==1,2 form a
    broad vaulted arch crown over each nozzle!).
    Hugs the armored hull tightly like a carved bronze-wood ribcage cornice — NO spiky
    zig-zag star protrusions! Zero self-intersection, 100% closed watertight torus!
    """
    start_f = len(bm.faces)
    n_arch = 18
    n_seg = n_arch * 3  # 54 stations -> vaulted rounded arches + crisp carved rib pillars!
    cy_lip = 0.092
    rx_lip = 0.354
    ry_lip = 0.422

    rings = []
    for k in range(n_seg):
        theta = 2.0 * math.pi * k / n_seg
        ct = math.cos(theta)
        st = math.sin(theta)
        abs_deg = abs(math.degrees(math.atan2(st, ct)))

        phase = k % 3  # 0 = pillar cusp (0,20,40,60,80,100,120°), 1 & 2 = broad vaulted arch over nozzle (50,70,90,110°)
        is_pillar = (phase == 0)

        front_mask = _sstep_f(30.0, 10.0, abs_deg)
        flank_mask = _sstep_f(28.0, 42.0, abs_deg) * (1.0 - _sstep_f(126.0, 150.0, abs_deg))

        if is_pillar:
            cusp_drop = (0.044 + 0.026 * flank_mask) * (1.0 - 0.78 * front_mask)
            cusp_out  = (0.008 + 0.005 * flank_mask) * (1.0 - 0.65 * front_mask)
            arch_lift = -0.004 * (1.0 - front_mask)
        else:
            cusp_drop = 0.000
            cusp_out  = 0.002 * flank_mask
            arch_lift = (0.012 + 0.008 * flank_mask) * (1.0 - 0.55 * front_mask)

        prow_ext = 0.030 * (max(0.0, ct) ** 2.1)
        base_x = rx_lip * st
        base_y = cy_lip - (ry_lip + prow_ext) * ct
        base_z = 0.522 + 0.018 * front_mask

        out_xy = Vector((st / rx_lip, -ct / ry_lip, 0.0)).normalized()

        prof_offsets = [
            (-0.034, +0.018),                                     # 0: inner-top seat inside dome
            (+0.008 + cusp_out * 0.4, +0.022 + arch_lift * 0.5),  # 1: top outer bronze cornice bevel
            (+0.017 + cusp_out, +0.005 + arch_lift * 0.4),        # 2: outer molded brass lip bead
            (+0.012 + cusp_out * 0.8, -0.022 - cusp_drop),        # 3: lower vaulted scallop / rib pillar tip
            (-0.016, -0.020 - cusp_drop * 0.55),                  # 4: lower inner undercut inside hull
            (-0.034, -0.004),                                     # 5: inner back wall
        ]
        ring = []
        for dr, dz in prof_offsets:
            p = Vector((base_x, base_y, base_z)) + out_xy * dr + Vector((0.0, 0.0, dz))
            ring.append(bm.verts.new(p))
        rings.append(ring)

    sharp_profile_rings = [1, 2, 3]
    sharp_pillars = [k for k in range(0, n_seg, 3)]

    build_closed_torus_uv(
        bm, uv_layer, rings, UV_SCALLOP,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=sharp_profile_rings,
        sharp_meridian_indices=sharp_pillars,
        sharp_edges_out=sharp_edges,
    )
    ensure_outward_winding(bm, bm.faces[start_f:])


def build_front_vent_brow_shell(bm, uv_layer, cap_cursor, sharp_edges):
    """
    Broad, chunky sculpted arched collar brow hugging the junction between the front
    of the faceted carapace tank and the raised spout socket, with 4 REAL 3D RECESSED
    RECTANGULAR VENT ALCOVES framed by 5 raised weathered-bronze ribs (matching `spout_tortoise.jpg`).
    """
    start_f = len(bm.faces)
    n_arc = 15
    n_prof = 8

    vent_stations = {2, 3, 5, 6, 8, 9, 11, 12}
    rib_stations  = {1, 4, 7, 10, 13}

    spine_pts = []
    for i in range(n_arc):
        u = i / float(n_arc - 1)
        ang = _lerp(-math.radians(56.0), math.radians(56.0), u)
        ca = math.cos(ang)
        sa = math.sin(ang)
        x = 0.285 * sa
        y = -0.155 - 0.195 * ca
        z = 0.506 + 0.125 * (ca ** 1.10)
        spine_pts.append(Vector((x, y, z)))

    tangents, normals, binormals = compute_bishop_frames(
        spine_pts, initial_forward=Vector((0.0, -1.0, 0.55)).normalized()
    )

    rings = []
    v_params = []
    for i, pt in enumerate(spine_pts):
        u = i / float(n_arc - 1)
        taper = 0.65 + 0.35 * math.sin(math.pi * u)
        rx = 0.076 * taper
        ry = 0.056 * taper
        is_vent = i in vent_stations
        is_rib = i in rib_stations

        ring = []
        for j in range(n_prof):
            a = 2.0 * math.pi * j / n_prof
            c_a = math.cos(a)
            s_a = math.sin(a)
            sq = 1.0 + 0.08 * math.cos(4.0 * a)
            recess = 0.0
            if is_vent and c_a > 0.20:
                recess = -0.028 * taper * ((c_a - 0.20) / 0.80)
            elif is_rib and c_a > 0.20:
                recess = +0.010 * taper * ((c_a - 0.20) / 0.80)
            p = pt + normals[i] * (c_a * rx * sq + recess) + binormals[i] * (s_a * ry * sq)
            ring.append(bm.verts.new(p))
        rings.append(ring)
        v_params.append(u)

    build_loft_strip_uv(
        bm, uv_layer, rings, UV_BROW,
        v_params=v_params,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
        sharp_meridian_indices=[0, 2, 4, 6],
        sharp_edges_out=sharp_edges,
    )
    add_disc_cap_uv(bm, uv_layer, rings[0], spine_pts[0] - tangents[0] * 0.024, cap_cursor, "brow_cap", flip=True, smooth=False)
    add_disc_cap_uv(bm, uv_layer, rings[-1], spine_pts[-1] + tangents[-1] * 0.024, cap_cursor + 1, "brow_cap", flip=False, smooth=False)

    ensure_outward_winding(bm, bm.faces[start_f:])
    return cap_cursor + 2


def build_spout_neck_shell(bm, uv_layer, cap_cursor, sharp_edges):
    """
    Faceted octagonal curved headless spout neck rising boldly from the front collar (-Y),
    with chunky stepped faceted collar armor rings at the base, crisp bent octagonal crook,
    and thick-walled deep shadowed hollow octagonal dispenser mouth with acid-lined throat!
    """
    start_f = len(bm.faces)
    n_sides = 8

    spine_specs = [
        ((0.0, -0.210, 0.435), 0.130, 1.00, 1.06, 0.96, 0.00),  # 0: Deep anchor inside hull
        ((0.0, -0.320, 0.448), 0.124, 1.06, 1.06, 0.96, 0.08),  # 1: Collar ring 1 crest
        ((0.0, -0.362, 0.472), 0.110, 0.95, 1.04, 0.97, 0.14),  # 2: Collar ring 1 groove
        ((0.0, -0.405, 0.515), 0.108, 1.06, 1.04, 0.97, 0.21),  # 3: Collar ring 2 crest
        ((0.0, -0.432, 0.572), 0.095, 0.95, 1.02, 0.98, 0.28),  # 4: Collar ring 2 groove
        ((0.0, -0.448, 0.658), 0.088, 1.04, 1.01, 0.99, 0.37),  # 5: Collar ring 3 crest
        ((0.0, -0.452, 0.775), 0.078, 1.00, 1.00, 1.00, 0.50),  # 6: Straight faceted vertical neck shaft
        ((0.0, -0.462, 0.905), 0.076, 1.00, 1.00, 1.00, 0.64),  # 7: Upper crook bend start
        ((0.0, -0.498, 1.002), 0.080, 1.02, 1.00, 1.00, 0.75),  # 8: Sharp upper forward elbow
        ((0.0, -0.570, 1.048), 0.088, 1.00, 1.00, 1.00, 0.86),  # 9: Octagonal muzzle barrel
    ]

    pts = [Vector(s[0]) for s in spine_specs]
    tangents, normals, binormals = compute_bishop_frames(pts, initial_forward=Vector((0.0, 0.0, 1.0)))

    outer_rings = []
    outer_v = []
    for i, (_, r_base, c_step, ax, az, vp) in enumerate(spine_specs):
        pt = pts[i]
        ring = []
        r_loc = r_base * c_step
        for j in range(n_sides):
            ang = 2.0 * math.pi * (j + 0.5) / n_sides
            p = pt + normals[i] * (math.cos(ang) * r_loc * az) + binormals[i] * (math.sin(ang) * r_loc * ax)
            ring.append(bm.verts.new(p))
        outer_rings.append(ring)
        outer_v.append(vp)

    tip_pt = pts[-1]
    t_tip = tangents[-1]
    n_tip = normals[-1]
    b_tip = binormals[-1]

    lip_stations = [
        (0.012, 0.100, 0.92),  # 10: Flared octagonal nozzle rim outer shoulder
        (0.032, 0.098, 0.96),  # 11: Crisp thick flat front rim face (weathered bronze!)
        (0.032, 0.072, 1.00),  # 12: Crisp inner mouth bevel edge
    ]
    for fwd_off, r_lip, vp in lip_stations:
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * (j + 0.5) / n_sides
            p = tip_pt + t_tip * fwd_off + n_tip * (math.cos(ang) * r_lip) + b_tip * (math.sin(ang) * r_lip)
            ring.append(bm.verts.new(p))
        outer_rings.append(ring)
        outer_v.append(vp)

    build_loft_strip_uv(
        bm, uv_layer, outer_rings, UV_SPOUT_OUT,
        v_params=outer_v,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=[1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12],
        sharp_meridian_indices=list(range(n_sides)),
        sharp_edges_out=sharp_edges,
    )

    # Deep recessed hollow octagonal throat (clearly reads as hollow cavernous bore, NOT flat sticker!)
    inner_rings = [outer_rings[-1]]
    inner_v = [1.0]
    throat_stations = [
        (-0.008, 0.064, 0.68),
        (-0.064, 0.054, 0.34),
        (-0.125, 0.042, 0.00),
    ]
    for fwd_off, r_in, vp in throat_stations:
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * (j + 0.5) / n_sides
            p = tip_pt + t_tip * fwd_off + n_tip * (math.cos(ang) * r_in) + b_tip * (math.sin(ang) * r_in)
            ring.append(bm.verts.new(p))
        inner_rings.append(ring)
        inner_v.append(vp)

    build_loft_strip_uv(
        bm, uv_layer, inner_rings, UV_SPOUT_IN,
        v_params=inner_v,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=[0, 3],
        sharp_meridian_indices=list(range(n_sides)),
        sharp_edges_out=sharp_edges,
    )

    add_disc_cap_uv(bm, uv_layer, outer_rings[0], pts[0] - tangents[0] * 0.032, cap_cursor, "spout_root", flip=True, smooth=False)
    add_disc_cap_uv(bm, uv_layer, inner_rings[-1], tip_pt - t_tip * 0.132, cap_cursor + 1, "spout_goo_plug", flip=False, smooth=False)

    ensure_outward_winding(bm, bm.faces[start_f:])
    spout_mouth_pos = tip_pt + t_tip * 0.025
    return cap_cursor + 2, spout_mouth_pos


def build_single_angular_split_leg(bm, uv_layer, sx, sy, uv_rect, cap_cursor, sharp_edges):
    """
    HEAVY, CHUNKY, FACETED ANGULAR ARMOR LEG WITH SHARP KNEE & DEEP SPLIT CHISEL FEET!
    Matches the thick, wide-planted armored silhouette of `spout_tortoise.jpg`:
      - Muscular faceted polygonal upper thigh shooting boldly outward to an angular knee crest
      - Straight thick faceted shin slanting slightly outward into a wide flared chisel hoof
      - Unmistakable REAL 3D ANGULAR SPLIT FOOT: two chunky flat-chiseled toes separated
        by a crisp V-notch cleft rising up the hoof front, planted dead flat on Z = 0.000!
    """
    start_f = len(bm.faces)
    n_sides = 10

    if sy < 0:  # Front legs (chunky forward-planted armored stance clearing all 4 flank nozzles!)
        joints = [
            Vector((sx * 0.165, -0.115, 0.352)),  # 0: Deep hip anchor inside hull
            Vector((sx * 0.292, -0.205, 0.312)),  # 1: Heavy muscular faceted upper thigh
            Vector((sx * 0.388, -0.280, 0.252)),  # 2: BOLD SHARP ANGULAR KNEE CREST!
            Vector((sx * 0.402, -0.296, 0.216)),  # 3: Lower knee bevel break
            Vector((sx * 0.414, -0.320, 0.116)),  # 4: Thick faceted armored shin
            Vector((sx * 0.422, -0.332, 0.076)),  # 5: Ankle transition collar
        ]
        foot_cx, foot_cy = sx * 0.430, -0.346
        out_dir = Vector((sx * 0.72, -0.69, 0.0)).normalized()
    else:       # Back legs
        joints = [
            Vector((sx * 0.175, 0.218, 0.352)),   # 0: Deep hip anchor inside hull
            Vector((sx * 0.295, 0.296, 0.312)),   # 1: Heavy muscular faceted upper thigh
            Vector((sx * 0.384, 0.362, 0.250)),   # 2: BOLD SHARP ANGULAR KNEE CREST!
            Vector((sx * 0.396, 0.376, 0.216)),   # 3: Lower knee bevel break
            Vector((sx * 0.406, 0.394, 0.118)),   # 4: Thick faceted armored shin
            Vector((sx * 0.412, 0.406, 0.076)),   # 5: Ankle transition collar
        ]
        foot_cx, foot_cy = sx * 0.418, 0.416
        out_dir = Vector((sx * 0.74, 0.67, 0.0)).normalized()

    side_dir = Vector((-out_dir.y, out_dir.x, 0.0)).normalized()

    shaft_r_mult = [
        1.06,  # 0: crisp front shin/knee ridge
        1.03,  # 1: front-right chamfer
        0.92,  # 2: right flat armor plane
        0.92,  # 3: back-right plane
        0.98,  # 4: back-right corner
        0.90,  # 5: inner back flat
        0.98,  # 6: back-left corner
        0.92,  # 7: back-left plane
        0.92,  # 8: left flat armor plane
        1.03,  # 9: front-left chamfer
    ]

    # Chunkier, heavier armored proportions (~28% beefier than v2.0!)
    joint_params = [
        (0.106, 0.094, 0.000, 0.00, 1.00,  0.42),  # 0: Hip root
        (0.102, 0.088, 0.000, 0.00, 0.84,  0.34),  # 1: Heavy thigh
        (0.094, 0.082, 0.028, 0.00, 0.64,  0.22),  # 2: SHARP KNEE CREST!
        (0.084, 0.076, 0.010, 0.00, 0.56,  0.08),  # 3: Lower knee bevel
        (0.076, 0.070, 0.000, 0.00, 0.34,  0.00),  # 4: Chunky faceted shin
        (0.074, 0.072, 0.000, 0.30, 0.23,  0.00),  # 5: Ankle collar (V-split begins!)
    ]

    rings = []
    v_params = []
    for idx, (pt, (rx_b, ry_b, knee_p, split_t, vp, tilt)) in enumerate(zip(joints, joint_params)):
        loc_out = (out_dir * math.cos(tilt) + Vector((0.0, 0.0, math.sin(tilt)))).normalized()
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            ca = math.cos(ang)
            sa = math.sin(ang)
            rm = shaft_r_mult[j]
            k_boost = knee_p * max(0.0, ca) ** 2.0
            cleft_in = -0.028 * split_t if j == 0 else 0.0
            r_out = rx_b * rm + k_boost + cleft_in
            r_side = ry_b * rm
            p = pt + loc_out * (ca * r_out) + side_dir * (sa * r_side)
            if p.z < 0.062:
                p.z = 0.062
            ring.append(bm.verts.new(p))
        rings.append(ring)
        v_params.append(vp)

    # Broad flared angular split chisel hoof resting flat at Z = 0.000
    # Deep crisp front V-notch split (r=0.036 at cleft vs r=0.128 at chisel toe tips!)
    hoof_radii_sole = [0.036, 0.128, 0.118, 0.084, 0.086, 0.078, 0.086, 0.084, 0.118, 0.128]
    hoof_radii_top  = [0.044, 0.100, 0.094, 0.074, 0.076, 0.072, 0.076, 0.074, 0.094, 0.100]

    foot_tiers = [
        (0.056, hoof_radii_top,  0.16),  # 6: Bold hoof crown bevel ridge
        (0.018, hoof_radii_sole, 0.05),  # 7: Wide flared angular split-toe hoof base
        (0.000, [r * 0.97 for r in hoof_radii_sole], 0.00),  # 8: Flat ground contact sole at Z=0.000
    ]

    for z_tier, r_list, vp in foot_tiers:
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            r_f = r_list[j]
            xy_off = out_dir * (math.cos(ang) * r_f) + side_dir * (math.sin(ang) * r_f)
            ring.append(bm.verts.new((foot_cx + xy_off.x, foot_cy + xy_off.y, z_tier)))
        rings.append(ring)
        v_params.append(vp)

    sharp_rings = [1, 2, 3, 4, 5, 6, 7, 8]
    sharp_meridians = [0, 1, 2, 4, 6, 8, 9]

    build_loft_strip_uv(
        bm, uv_layer, rings, uv_rect,
        v_params=v_params,
        flip_winding=False,
        smooth=True,
        sharp_ring_indices=sharp_rings,
        sharp_meridian_indices=sharp_meridians,
        sharp_edges_out=sharp_edges,
    )
    hip_center = joints[0] - out_dir * 0.025 + Vector((0.0, 0.0, 0.015))
    add_disc_cap_uv(bm, uv_layer, rings[0], hip_center, cap_cursor, "leg_hip", flip=True, smooth=False)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((foot_cx, foot_cy, 0.000)), cap_cursor + 1, "leg_sole", flip=False, smooth=False)

    ensure_outward_winding(bm, bm.faces[start_f:])
    return cap_cursor + 2


def build_side_spigots_and_drips(bm, uv_layer, cap_cursor, sharp_edges):
    """
    4 proud faceted octagonal flank exhaust/drip nozzles per side (8 total) nestled
    precisely inside the 4 vaulted arched alcoves of the scalloped brass lip (50°, 70°, 90°, 110°),
    plus 8 hanging glowing chartreuse-lime acid teardrops deeply rooted in each nozzle bore!
    """
    n_spigot = 8
    n_drip = 6

    cy_hull = 0.092
    rx_hull = 0.336
    ry_hull = 0.402

    flank_angles_deg = [50.0, 70.0, 90.0, 110.0]
    drip_lengths = [0.106, 0.096, 0.086, 0.074]

    idx_flat = 0
    for side_sign in (-1.0, 1.0):
        for k, (ang_deg, drip_len) in enumerate(zip(flank_angles_deg, drip_lengths)):
            theta = math.radians(ang_deg) * side_sign
            ct = math.cos(theta)
            st = math.sin(theta)

            surf_x = rx_hull * st
            surf_y = cy_hull - ry_hull * ct
            surf_z = 0.408 - 0.008 * k

            out_xy = Vector((st / rx_hull, -ct / ry_hull, 0.0)).normalized()
            axis_dir = (out_xy * 0.88 + Vector((0.0, 0.0, -0.47))).normalized()

            start_f = len(bm.faces)
            p_root    = Vector((surf_x, surf_y, surf_z)) - axis_dir * 0.056
            p_mid     = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.032
            p_lip_out = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.076
            p_lip_in  = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.078
            p_bore    = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.040

            up_ref = Vector((0.0, 0.0, 1.0))
            u_ax = axis_dir.cross(up_ref).normalized()
            v_ax = u_ax.cross(axis_dir).normalized()

            spigot_stations = [
                (p_root,    0.050, 0.00),
                (p_mid,     0.046, 0.42),
                (p_lip_out, 0.039, 0.74),
                (p_lip_in,  0.028, 0.86),
                (p_bore,    0.024, 1.00),
            ]
            s_rings = []
            s_v = []
            for cpt, rad, vp in spigot_stations:
                ring = []
                for j in range(n_spigot):
                    a = 2.0 * math.pi * (j + 0.5) / n_spigot
                    p = cpt + u_ax * (math.cos(a) * rad) + v_ax * (math.sin(a) * rad)
                    ring.append(bm.verts.new(p))
                s_rings.append(ring)
                s_v.append(vp)

            build_loft_strip_uv(
                bm, uv_layer, s_rings, UV_SPIGOTS[idx_flat],
                v_params=s_v,
                flip_winding=False,
                smooth=True,
                sharp_ring_indices=[2, 3, 4],
                sharp_meridian_indices=list(range(n_spigot)),
                sharp_edges_out=sharp_edges,
            )
            add_disc_cap_uv(bm, uv_layer, s_rings[0], p_root - axis_dir * 0.012, cap_cursor, "spigot_root", flip=True, smooth=False)
            add_disc_cap_uv(bm, uv_layer, s_rings[-1], p_bore - axis_dir * 0.004, cap_cursor + 1, "spigot_goo", flip=False, smooth=False)
            ensure_outward_winding(bm, bm.faces[start_f:])
            cap_cursor += 2

            start_df = len(bm.faces)
            drip_top = p_lip_out - axis_dir * 0.016 + Vector((0.0, 0.0, -0.014))
            d_stations = [
                (0.00, 0.018),
                (0.30, 0.011),
                (0.68, 0.0075),
                (0.88, 0.0125),
                (1.00, 0.006),
            ]
            d_rings = []
            d_v = []
            for dt, dr in d_stations:
                cpt = drip_top + Vector((0.0, 0.0, -drip_len * dt))
                ring = []
                for j in range(n_drip):
                    a = 2.0 * math.pi * j / n_drip
                    p = cpt + Vector((math.cos(a) * dr, math.sin(a) * dr, 0.0))
                    ring.append(bm.verts.new(p))
                d_rings.append(ring)
                d_v.append(1.0 - dt)

            build_loft_strip_uv(bm, uv_layer, d_rings, UV_DRIPS[idx_flat], v_params=d_v, flip_winding=False, smooth=True)
            add_disc_cap_uv(bm, uv_layer, d_rings[0], drip_top + Vector((0.0, 0.0, 0.009)), cap_cursor, "drip_goo", flip=True, smooth=False)
            add_disc_cap_uv(bm, uv_layer, d_rings[-1], drip_top + Vector((0.0, 0.0, -drip_len - 0.006)), cap_cursor + 1, "drip_goo", flip=False, smooth=False)
            ensure_outward_winding(bm, bm.faces[start_df:])
            cap_cursor += 2

            idx_flat += 1

    return cap_cursor


def finalize_sharp_edges(bm, explicit_sharp_edges, sharp_angle_deg=SHARP_ANGLE_DEG):
    """Apply explicit architectural facet creases plus angle-threshold creases so glTF has 0 opposing normals."""
    bm.normal_update()
    thresh = math.radians(sharp_angle_deg)
    sharp_count = 0
    for e in bm.edges:
        is_sharp = (e in explicit_sharp_edges) or (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh)
        e.smooth = not is_sharp
        if is_sharp:
            sharp_count += 1
    return sharp_count


def build_spout_tortoise_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    sharp_edges = set()

    cap_cursor = 0
    cap_cursor = build_faceted_carapace_dome(bm, uv_layer, cap_cursor, sharp_edges)
    cap_cursor = build_armored_hull_shell(bm, uv_layer, cap_cursor, sharp_edges)
    build_scalloped_brass_lip(bm, uv_layer, sharp_edges)
    cap_cursor = build_front_vent_brow_shell(bm, uv_layer, cap_cursor, sharp_edges)
    cap_cursor, raw_spout_tip = build_spout_neck_shell(bm, uv_layer, cap_cursor, sharp_edges)

    leg_specs = [
        (-1.0, -1.0, UV_LEGS[0]),
        (+1.0, -1.0, UV_LEGS[1]),
        (-1.0, +1.0, UV_LEGS[2]),
        (+1.0, +1.0, UV_LEGS[3]),
    ]
    for sx, sy, uv_rect in leg_specs:
        cap_cursor = build_single_angular_split_leg(bm, uv_layer, sx, sy, uv_rect, cap_cursor, sharp_edges)

    cap_cursor = build_side_spigots_and_drips(bm, uv_layer, cap_cursor, sharp_edges)
    assert cap_cursor <= len(CAP_PADS), f"Used {cap_cursor} cap pads > {len(CAP_PADS)}"

    # Normalize exact unit DEPTH (Y = 1.00000 m), centered X/Y at 0, resting flat on Z = 0.00000
    coords = np.array([list(v.co) for v in bm.verts], dtype=np.float64)
    mn = coords.min(axis=0)
    mx = coords.max(axis=0)
    dims_raw = mx - mn
    scale = 1.0 / float(dims_raw[1])
    cx = 0.5 * float(mn[0] + mx[0])
    cy = 0.5 * float(mn[1] + mx[1])
    z_min = float(mn[2])

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - z_min) * scale

    norm_spout_tip = Vector((
        (raw_spout_tip.x - cx) * scale,
        (raw_spout_tip.y - cy) * scale,
        (raw_spout_tip.z - z_min) * scale,
    ))

    sharp_count = finalize_sharp_edges(bm, sharp_edges, sharp_angle_deg=SHARP_ANGLE_DEG)

    mesh = bpy.data.meshes.new("spout_tortoise_v2_mesh")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    print(f"  Built v2 mesh: {len(mesh.vertices)} verts, {len(mesh.polygons)} tris, {sharp_count} sharp creases")

    obj = bpy.data.objects.new("spout_tortoise", mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = "spout_tortoise"
    obj["study"] = "neon-batch-3-polish-v2"
    return obj, norm_spout_tip


# ==============================================================================
# 3. PAINTERLY 4x 1024x1024 PBR TEXTURES (BARK CARAPACE, WEATHERED BRASS, SPLIT HOOVES)
# ==============================================================================

def fbm_2d(h, w, scales=(4, 8, 16, 32, 64), weights=(0.35, 0.28, 0.20, 0.11, 0.06), seed=42):
    """Smooth multi-octave value noise in [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    for sc, wt in zip(scales, weights):
        grid = rng.random((sc, sc), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L")
        up = np.asarray(im.resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) / 255.0
        acc += up * wt
    acc = (acc - acc.min()) / max(1e-6, float(acc.max() - acc.min()))
    return acc


def fbm_aniso(h, w, scales_yx=((8, 32), (16, 64), (32, 128), (64, 256)), weights=(0.34, 0.28, 0.22, 0.16), seed=77):
    """Anisotropic fibrous bark / wood-iron grain noise."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    for (sy, sx), wt in zip(scales_yx, weights):
        grid = rng.random((sy, sx), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L")
        up = np.asarray(im.resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) / 255.0
        acc += up * wt
    acc = (acc - acc.min()) / max(1e-6, float(acc.max() - acc.min()))
    return acc


def voronoi_veins(lu, lv, sites, wrap_u=True):
    """Cellular Voronoi edge distance for organic bark-carapace cracks & plate seams."""
    d1 = np.full_like(lu, 1e9, dtype=np.float32)
    d2 = np.full_like(lu, 1e9, dtype=np.float32)
    cid = np.zeros_like(lu, dtype=np.int32)
    for idx, (su, sv, wx, wy) in enumerate(sites):
        du = lu - su
        if wrap_u:
            du = ((du + 0.5) % 1.0) - 0.5
        dv = lv - sv
        dist = np.sqrt((du * wx) ** 2 + (dv * wy) ** 2)
        closer1 = dist < d1
        d2 = np.where(closer1, d1, np.minimum(d2, dist))
        d1 = np.where(closer1, dist, d1)
        cid = np.where(closer1, idx, cid)
    return d2 - d1, d1, cid


def generate_pbr_textures():
    """
    Rich painterly 4x 1024x1024 PBR textures faithful to `casting/refs/spout_tortoise.jpg`:
      - Faceted bark/resin carapace: matte/satin weathered brownish-olive upper bark plates
        with crisp reddish-brown organic crack webs + vivid undulating neon-lime acid level
        band with swirling scroll crest & satin-wet glowing lime windows below!
      - Scalloped brass/rust-wood waist lip: aged weathered bronze-brass metallic sheen on
        raised scalloped arches & rim ridges contrasting with deep dark reddish-brown wood-iron!
      - Armored hull & carved vent brow: fibrous dark reddish-brown rust-wood & bronze-bark
        grain with deep recessed alcove AO and crisp normal relief!
      - Angular split-foot legs: mottled ochre-olive & reddish-brown weathered bark-armor
        facets, dark knee creases, and dark bronze-olive cloven split hooves!
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    xs = (np.arange(W, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(H, dtype=np.float32) + 0.5) / H
    u, v = np.meshgrid(xs, ys)

    n_macro  = fbm_2d(H, W, scales=(6, 12, 24, 48), weights=(0.34, 0.30, 0.22, 0.14), seed=101)
    n_med    = fbm_2d(H, W, scales=(12, 24, 48, 96), weights=(0.28, 0.30, 0.26, 0.16), seed=202)
    n_fine   = fbm_2d(H, W, scales=(32, 64, 128, 256), weights=(0.24, 0.30, 0.26, 0.20), seed=303)
    n_vein   = fbm_2d(H, W, scales=(8, 16, 32, 64), weights=(0.25, 0.32, 0.25, 0.18), seed=404)
    n_mottle = fbm_2d(H, W, scales=(10, 20, 40, 80), weights=(0.30, 0.30, 0.25, 0.15), seed=505)
    # Fibrous vertical wood/bark grain (stretched along V)
    n_bark_v = fbm_aniso(H, W, scales_yx=((10, 42), (20, 84), (40, 168), (80, 320)), seed=606)
    # Fibrous horizontal grain (for brow/scallop trims)
    n_bark_h = fbm_aniso(H, W, scales_yx=((42, 10), (84, 20), (168, 40), (320, 80)), seed=707)

    # Neutral dark weathered rust-wood bleed background
    albedo = np.zeros((H, W, 3), dtype=np.float32)
    albedo[:, :, 0] = 0.34 + 0.06 * n_macro
    albedo[:, :, 1] = 0.22 + 0.04 * n_macro
    albedo[:, :, 2] = 0.13 + 0.03 * n_macro

    ao       = np.full((H, W), 0.88, dtype=np.float32)
    rough    = np.full((H, W), 0.74, dtype=np.float32)
    metal    = np.full((H, W), 0.06, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    height   = np.zeros((H, W), dtype=np.float32)

    def region_mask(rect, pad=0.008):
        u0, u1, v0, v1 = rect
        return (u >= u0 - pad) & (u <= u1 + pad) & (v >= v0 - pad) & (v <= v1 + pad)

    # --------------------------------------------------------------------------
    # 1. IRREGULAR FACETED BARK / CARAPACE TANK WITH ACID LEVEL BAND (UV_DOME)
    # --------------------------------------------------------------------------
    mD = region_mask(UV_DOME, pad=0.009)
    du0, du1, dv0, dv1 = UV_DOME
    dlu = np.clip((u - du0) / (du1 - du0), 0.0, 1.0)
    dlv = np.clip((v - dv0) / (dv1 - dv0), 0.0, 1.0)

    # Organic branching carapace cracks & irregular bark plate webs (NO regular vertical melon stripes!)
    dome_sites = [
        (0.03, 0.18, 1.70, 1.18), (0.17, 0.25, 1.85, 1.05), (0.31, 0.17, 1.65, 1.22),
        (0.46, 0.24, 1.80, 1.08), (0.61, 0.19, 1.70, 1.18), (0.76, 0.26, 1.85, 1.10),
        (0.91, 0.20, 1.75, 1.15),
        (0.09, 0.54, 1.60, 1.12), (0.25, 0.59, 1.75, 1.06), (0.40, 0.50, 1.65, 1.14),
        (0.56, 0.58, 1.70, 1.08), (0.71, 0.51, 1.60, 1.15), (0.87, 0.57, 1.75, 1.08),
        (0.16, 0.85, 1.25, 1.05), (0.49, 0.86, 1.20, 1.05), (0.81, 0.84, 1.25, 1.05),
    ]
    edge_d, cell_d, cell_id = voronoi_veins(
        dlu + 0.044 * (n_vein - 0.5) + 0.018 * (n_fine - 0.5),
        dlv + 0.046 * (n_macro - 0.5) + 0.018 * (n_fine - 0.5),
        dome_sites,
        wrap_u=True,
    )
    vein_core = _smoothstep(0.020, 0.0035, edge_d) * (0.76 + 0.24 * n_med)
    vein_halo = _smoothstep(0.072, 0.012, edge_d) * (0.62 + 0.38 * n_macro)

    # Iconic undulating / swirling neon-lime acid level band right around mid-dome (dlv ~ 0.48)!
    wave_center = (
        0.48
        + 0.048 * np.sin(dlu * 4.0 * np.pi + 0.6)
        + 0.036 * np.cos(dlu * 10.0 * np.pi - 0.4)
        + 0.024 * np.sin(dlu * 18.0 * np.pi + 1.3)
        + 0.034 * (n_med - 0.5)
    )
    # Stylized swirling wave crest motif (matching `spout_tortoise.jpg`'s iconic side swirl!)
    curl_wave = np.exp(-((dlv - (wave_center + 0.042 * np.sin(dlu * 14.0 * np.pi))) / 0.024) ** 2) * (0.35 + 0.65 * _smoothstep(0.42, 0.78, n_med))
    meniscus_band = np.exp(-((dlv - wave_center) / 0.042) ** 2)
    meniscus_glow = np.clip(meniscus_band * (0.72 + 0.28 * n_fine) + 0.55 * curl_wave, 0.0, 1.0)

    # Below acid level: glowing lime-emerald resin pockets broken up by rich vertical mossy-bark striations
    # (prevents grayscale white-out while keeping vivid glowing lime interior!)
    acid_zone = _smoothstep(wave_center + 0.06, wave_center - 0.06, dlv)
    bark_rib_mask = _smoothstep(0.28, 0.72, n_bark_v) * (0.55 + 0.45 * n_med)
    acid_window = acid_zone * (0.36 + 0.64 * (1.0 - 0.72 * bark_rib_mask))

    # Upper carapace bark/resin plates: weathered mottled olive-brown / ochre-umber matching `spout_tortoise.jpg`!
    warm_bark = _smoothstep(0.40, 0.76, n_mottle)
    moss_olive = _smoothstep(0.46, 0.80, n_macro)
    cell_var = 0.055 * np.sin(cell_id * 1.9)
    bark_r = 0.34 + 0.14 * n_bark_v + 0.10 * warm_bark - 0.04 * moss_olive + cell_var
    bark_g = 0.30 + 0.12 * n_bark_v - 0.04 * warm_bark + 0.11 * moss_olive + cell_var * 0.8
    bark_b = 0.09 + 0.04 * n_med + 0.02 * warm_bark

    # Glowing lime-emerald acid interior calibrated to match Rec.709 value of `spout_tortoise.jpg`
    depth_v = _smoothstep(0.04, 0.46, dlv)
    liq_r = 0.25 + 0.18 * depth_v + 0.10 * n_med + 0.28 * meniscus_glow
    liq_g = 0.48 + 0.24 * depth_v + 0.12 * n_med + 0.22 * meniscus_glow
    liq_b = 0.04 + 0.03 * depth_v + 0.03 * n_fine + 0.06 * meniscus_glow

    dom_r = bark_r * (1.0 - acid_window) + liq_r * acid_window
    dom_g = bark_g * (1.0 - acid_window) + liq_g * acid_window
    dom_b = bark_b * (1.0 - acid_window) + liq_b * acid_window

    # Crisp luminous undulating acid-level ribbon
    dom_r = dom_r * (1.0 - 0.74 * meniscus_glow) + (0.62 + 0.14 * n_fine) * (0.74 * meniscus_glow)
    dom_g = dom_g * (1.0 - 0.74 * meniscus_glow) + (0.86 + 0.08 * n_fine) * (0.74 * meniscus_glow)
    dom_b = dom_b * (1.0 - 0.74 * meniscus_glow) + (0.09 + 0.05 * n_fine) * (0.74 * meniscus_glow)

    # Dark reddish-brown organic bark cracks & carapace suture webs
    vein_r, vein_g, vein_b = 0.25, 0.10, 0.05
    dom_r = dom_r * (1.0 - 0.42 * vein_halo) + vein_r * (0.42 * vein_halo)
    dom_g = dom_g * (1.0 - 0.46 * vein_halo) + vein_g * (0.46 * vein_halo)
    dom_b = dom_b * (1.0 - 0.38 * vein_halo) + vein_b * (0.38 * vein_halo)

    dom_r = dom_r * (1.0 - 0.84 * vein_core) + vein_r * (0.84 * vein_core)
    dom_g = dom_g * (1.0 - 0.86 * vein_core) + vein_g * (0.86 * vein_core)
    dom_b = dom_b * (1.0 - 0.80 * vein_core) + vein_b * (0.80 * vein_core)

    # Contact AO shading right where faceted dome seats into the scalloped brass collar
    rim_shadow = _smoothstep(0.02, 0.16, dlv)
    albedo[mD, 0] = np.clip(dom_r * (0.52 + 0.48 * rim_shadow), 0.0, 1.0)[mD]
    albedo[mD, 1] = np.clip(dom_g * (0.56 + 0.44 * rim_shadow), 0.0, 1.0)[mD]
    albedo[mD, 2] = np.clip(dom_b * (0.52 + 0.48 * rim_shadow), 0.0, 1.0)[mD]

    # Matte/satin weathered bark roughness (0.68-0.84) on upper bark plates & suture cracks,
    # contrasting with wet resin satin sheen (0.34-0.44) inside the glowing acid windows!
    dome_rough = (
        0.74 * (1.0 - acid_window)
        + 0.38 * acid_window
        - 0.07 * meniscus_glow
        + 0.22 * vein_core
        + 0.08 * n_bark_v
    )
    rough[mD] = np.clip(dome_rough, 0.30, 0.90)[mD]
    ao[mD] = np.clip(0.74 + 0.24 * rim_shadow - 0.30 * vein_core - 0.12 * vein_halo, 0.40, 1.0)[mD]
    metal[mD] = 0.02

    # Balanced acid-level emissive glow (matches Rec.709 brightness of `spout_tortoise.jpg` without white clipping!)
    em_base = (
        0.015
        + 0.18 * acid_window * (0.45 + 0.55 * depth_v)
        + 0.44 * meniscus_glow
    ) * (1.0 - 0.92 * vein_core) * (0.42 + 0.58 * rim_shadow)
    emissive[mD, 0] = np.clip(em_base * 0.44, 0.0, 0.58)[mD]
    emissive[mD, 1] = np.clip(em_base * 0.88, 0.0, 0.84)[mD]
    emissive[mD, 2] = np.clip(em_base * 0.05, 0.0, 0.16)[mD]

    dome_h = (
        0.22 * (1.0 - vein_core)
        - 0.22 * vein_halo
        + 0.14 * n_bark_v * (1.0 - 0.45 * acid_window)
        + 0.06 * n_med
        + 0.05 * meniscus_glow
    )
    height[mD] = dome_h[mD]

    # --------------------------------------------------------------------------
    # 2. WEATHERED RUST-WOOD / DARK BRONZE ARMORED HULL SKIRT (UV_HULL)
    # --------------------------------------------------------------------------
    mH = region_mask(UV_HULL, pad=0.009)
    hu0, hu1, hv0, hv1 = UV_HULL
    hlu = np.clip((u - hu0) / (hu1 - hu0), 0.0, 1.0)
    hlv = np.clip((v - hv0) / (hv1 - hv0), 0.0, 1.0)

    rib_cos = 0.5 + 0.5 * np.cos(18.0 * 2.0 * np.pi * hlu)
    alcove_shadow = _smoothstep(0.55, 0.08, rib_cos) * _smoothstep(0.22, 0.56, hlv) * _smoothstep(0.95, 0.72, hlv)
    pillar_crest  = _smoothstep(0.58, 0.94, rib_cos) * _smoothstep(0.24, 0.54, hlv)

    wood_grain = n_bark_v * 0.65 + n_fine * 0.35
    rust_vein = _smoothstep(0.44, 0.76, n_vein) * (0.50 + 0.50 * n_fine)
    dark_crevice = _smoothstep(0.56, 0.84, n_med) * 0.35
    belly_ao = _smoothstep(0.06, 0.42, hlv)
    under_lip_ao = np.exp(-((hlv - 0.82) / 0.065) ** 2)

    # Rich dark weathered reddish-umber / oxidized rust-wood (#442419 -> #6B3E2B)
    h_r = 0.36 + 0.14 * wood_grain + 0.11 * pillar_crest - 0.14 * alcove_shadow - 0.12 * under_lip_ao - 0.10 * rust_vein - 0.08 * dark_crevice
    h_g = 0.22 + 0.09 * wood_grain + 0.07 * pillar_crest - 0.10 * alcove_shadow - 0.09 * under_lip_ao - 0.10 * rust_vein - 0.06 * dark_crevice
    h_b = 0.14 + 0.06 * wood_grain + 0.04 * pillar_crest - 0.07 * alcove_shadow - 0.06 * under_lip_ao - 0.07 * rust_vein - 0.04 * dark_crevice

    brass_wear = pillar_crest * _smoothstep(0.48, 0.80, n_macro)
    h_r = h_r * (1.0 - 0.28 * brass_wear) + 0.52 * (0.28 * brass_wear)
    h_g = h_g * (1.0 - 0.28 * brass_wear) + 0.36 * (0.28 * brass_wear)
    h_b = h_b * (1.0 - 0.28 * brass_wear) + 0.19 * (0.28 * brass_wear)

    albedo[mH, 0] = np.clip(h_r * (0.58 + 0.42 * belly_ao), 0.0, 1.0)[mH]
    albedo[mH, 1] = np.clip(h_g * (0.58 + 0.42 * belly_ao), 0.0, 1.0)[mH]
    albedo[mH, 2] = np.clip(h_b * (0.58 + 0.42 * belly_ao), 0.0, 1.0)[mH]
    ao[mH] = np.clip(0.52 + 0.40 * belly_ao - 0.24 * alcove_shadow - 0.20 * under_lip_ao + 0.08 * pillar_crest, 0.34, 1.0)[mH]
    rough[mH] = np.clip(0.78 - 0.16 * brass_wear + 0.10 * alcove_shadow + 0.08 * n_fine, 0.48, 0.92)[mH]
    metal[mH] = np.clip(0.08 + 0.24 * brass_wear, 0.05, 0.36)[mH]
    height[mH] = (0.20 * pillar_crest - 0.20 * alcove_shadow + 0.16 * wood_grain - 0.16 * rust_vein + 0.07 * n_fine)[mH]

    # --------------------------------------------------------------------------
    # 3. 3D VAULTED SCALLOPED WEATHERED-BRASS / RUST-BRONZE WAIST LIP (UV_SCALLOP)
    # Dark oxidized bronze-bark & warm aged brass edge wear (NO bright orange gold!)
    # --------------------------------------------------------------------------
    mSc = region_mask(UV_SCALLOP, pad=0.008)
    su0, su1, sv0, sv1 = UV_SCALLOP
    scu = np.clip((u - su0) / (su1 - su0), 0.0, 1.0)
    scv = np.clip((v - sv0) / (sv1 - sv0), 0.0, 1.0)

    cusp_mask = _smoothstep(0.55, 0.95, 0.5 + 0.5 * np.cos(18.0 * 2.0 * np.pi * scu))
    outer_face = _smoothstep(0.10, 0.26, scv) * _smoothstep(0.76, 0.56, scv)
    rim_bevel_hi = np.exp(-((scv - 0.36) / 0.08) ** 2) + 0.70 * np.exp(-((scv - 0.54) / 0.055) ** 2)
    patina_dark = _smoothstep(0.46, 0.78, n_vein) * (0.55 + 0.45 * n_fine)

    # Rivet studs centered on each of the 18 scalloped bronze pillars
    rivet = np.zeros_like(scu)
    for rk in range(18):
        ru = rk / 18.0
        du_r = ((scu - ru + 0.5) % 1.0) - 0.5
        dv_r = (scv - 0.36) * 0.32
        rivet = np.maximum(rivet, _smoothstep(0.011, 0.003, np.sqrt(du_r ** 2 + dv_r ** 2)))

    # Deep weathered bronze-rustwood base (#4A2A1C) with warm muted brass wear (#7F5534) on bevels/rivets!
    sc_r = 0.36 + 0.13 * outer_face + 0.13 * rim_bevel_hi + 0.05 * cusp_mask + 0.11 * rivet - 0.15 * patina_dark + 0.09 * n_bark_h
    sc_g = 0.23 + 0.09 * outer_face + 0.09 * rim_bevel_hi + 0.03 * cusp_mask + 0.08 * rivet - 0.12 * patina_dark + 0.06 * n_bark_h
    sc_b = 0.14 + 0.04 * outer_face + 0.04 * rim_bevel_hi + 0.02 * cusp_mask + 0.04 * rivet - 0.07 * patina_dark + 0.03 * n_bark_h

    verdigris = _smoothstep(0.64, 0.88, n_mottle) * patina_dark * 0.35
    sc_r = sc_r * (1.0 - verdigris) + 0.22 * verdigris
    sc_g = sc_g * (1.0 - verdigris) + 0.33 * verdigris
    sc_b = sc_b * (1.0 - verdigris) + 0.19 * verdigris

    albedo[mSc, 0] = np.clip(sc_r, 0.0, 1.0)[mSc]
    albedo[mSc, 1] = np.clip(sc_g, 0.0, 1.0)[mSc]
    albedo[mSc, 2] = np.clip(sc_b, 0.0, 1.0)[mSc]
    ao[mSc] = np.clip(0.72 + 0.20 * rim_bevel_hi - 0.26 * patina_dark, 0.40, 1.0)[mSc]
    rough[mSc] = np.clip(0.68 - 0.18 * rim_bevel_hi - 0.16 * rivet + 0.18 * patina_dark + 0.07 * n_fine, 0.40, 0.88)[mSc]
    metal[mSc] = np.clip(0.22 + 0.24 * rim_bevel_hi + 0.22 * rivet - 0.18 * patina_dark, 0.08, 0.56)[mSc]
    height[mSc] = (0.22 * rim_bevel_hi + 0.26 * rivet + 0.10 * cusp_mask - 0.18 * patina_dark + 0.10 * n_bark_h)[mSc]

    # --------------------------------------------------------------------------
    # 4. FRONT ARCHED VENT COLLAR BROW (UV_BROW) — 4 RECESSED DARK VENT ALCOVES
    # --------------------------------------------------------------------------
    mB = region_mask(UV_BROW, pad=0.008)
    bu0, bu1, bv0, bv1 = UV_BROW
    blu = np.clip((u - bu0) / (bu1 - bu0), 0.0, 1.0)
    blv = np.clip((v - bv0) / (bv1 - bv0), 0.0, 1.0)

    vent_mask = np.zeros_like(blu)
    for vc in (2.5 / 14.0, 5.5 / 14.0, 8.5 / 14.0, 11.5 / 14.0):
        v_band = _smoothstep(0.076, 0.044, np.abs(blv - vc))
        u_band = _smoothstep(0.24, 0.12, np.minimum(blu, 1.0 - blu))
        vent_mask = np.maximum(vent_mask, v_band * u_band)

    br_r = (0.42 + 0.12 * n_bark_h - 0.10 * n_vein) * (1.0 - 0.82 * vent_mask) + 0.07 * (0.82 * vent_mask)
    br_g = (0.27 + 0.08 * n_bark_h - 0.11 * n_vein) * (1.0 - 0.84 * vent_mask) + 0.04 * (0.84 * vent_mask)
    br_b = (0.16 + 0.05 * n_bark_h - 0.08 * n_vein) * (1.0 - 0.82 * vent_mask) + 0.02 * (0.82 * vent_mask)
    albedo[mB, 0] = np.clip(br_r, 0.0, 1.0)[mB]
    albedo[mB, 1] = np.clip(br_g, 0.0, 1.0)[mB]
    albedo[mB, 2] = np.clip(br_b, 0.0, 1.0)[mB]
    ao[mB] = np.clip(0.88 - 0.66 * vent_mask, 0.20, 1.0)[mB]
    rough[mB] = np.clip(0.64 + 0.26 * vent_mask, 0.48, 0.92)[mB]
    metal[mB] = np.clip(0.20 * (1.0 - vent_mask), 0.02, 0.24)[mB]
    height[mB] = (0.20 - 0.46 * vent_mask + 0.10 * n_bark_h)[mB]

    # --------------------------------------------------------------------------
    # 5. FACETED RINGED CURVED HEADLESS SPOUT (UV_SPOUT_OUT / UV_SPOUT_IN)
    # --------------------------------------------------------------------------
    mSO = region_mask(UV_SPOUT_OUT, pad=0.008)
    su0, su1, sv0, sv1 = UV_SPOUT_OUT
    slu = np.clip((u - su0) / (su1 - su0), 0.0, 1.0)
    slv = np.clip((v - sv0) / (sv1 - sv0), 0.0, 1.0)

    # Strong collar grooves ONLY on the lower ringed base (slv < 0.45), weathered mottled bark above!
    collar_grooves = (
        np.exp(-((slv - 0.14) / 0.022) ** 2)
        + np.exp(-((slv - 0.28) / 0.022) ** 2)
        + 0.65 * np.exp(-((slv - 0.42) / 0.026) ** 2)
    )
    collar_grooves = np.clip(collar_grooves, 0.0, 1.0)
    oct_ridge = 0.5 + 0.5 * np.cos(8.0 * 2.0 * np.pi * slu)
    lip_flange = _smoothstep(0.86, 0.96, slv)

    neck_vein = _smoothstep(0.42, 0.74, n_vein) * (0.58 + 0.42 * n_fine)
    neck_grain = n_bark_v * 0.65 + n_med * 0.35
    moss_tint = _smoothstep(0.56, 0.84, n_macro) * 0.24

    sp_r = 0.44 + 0.14 * neck_grain - 0.17 * neck_vein + 0.05 * oct_ridge - 0.16 * collar_grooves + 0.08 * lip_flange
    sp_g = 0.32 + 0.10 * neck_grain - 0.21 * neck_vein + 0.04 * oct_ridge - 0.14 * collar_grooves + 0.04 * lip_flange + 0.05 * moss_tint
    sp_b = 0.19 + 0.06 * neck_grain - 0.14 * neck_vein + 0.02 * oct_ridge - 0.09 * collar_grooves + 0.02 * lip_flange

    # Subtle glowing acid rim ONLY at the very inner mouth edge (slv > 0.975) so outer rim stays weathered bronze!
    rim_slime = _smoothstep(0.975, 1.000, slv)
    sp_r = sp_r * (1.0 - 0.48 * rim_slime) + 0.36 * (0.48 * rim_slime)
    sp_g = sp_g * (1.0 - 0.48 * rim_slime) + 0.66 * (0.48 * rim_slime)
    sp_b = sp_b * (1.0 - 0.48 * rim_slime) + 0.08 * (0.48 * rim_slime)

    albedo[mSO, 0] = np.clip(sp_r, 0.0, 1.0)[mSO]
    albedo[mSO, 1] = np.clip(sp_g, 0.0, 1.0)[mSO]
    albedo[mSO, 2] = np.clip(sp_b, 0.0, 1.0)[mSO]
    ao[mSO] = np.clip(0.84 - 0.28 * collar_grooves - 0.16 * neck_vein + 0.06 * lip_flange, 0.44, 1.0)[mSO]
    rough[mSO] = np.clip(0.76 - 0.12 * lip_flange - 0.24 * rim_slime + 0.10 * collar_grooves + 0.06 * n_fine, 0.38, 0.90)[mSO]
    metal[mSO] = np.clip(0.08 + 0.18 * lip_flange * (1.0 - rim_slime), 0.04, 0.28)[mSO]
    height[mSO] = (0.12 * oct_ridge - 0.24 * collar_grooves - 0.14 * neck_vein + 0.14 * lip_flange + 0.12 * neck_grain)[mSO]
    emissive[mSO, 0] = (0.08 * rim_slime)[mSO]
    emissive[mSO, 1] = (0.20 * rim_slime)[mSO]
    emissive[mSO, 2] = (0.02 * rim_slime)[mSO]

    # Hollow Spout Interior Throat (UV_SPOUT_IN) — deeply shadowed cavernous mossy-olive throat
    # with wet lime-acid sheen along the bottom wall (matching `spout_tortoise.jpg`, NOT bright white sticker!)
    mSI = region_mask(UV_SPOUT_IN, pad=0.008)
    siu0, siu1, siv0, siv1 = UV_SPOUT_IN
    silu = np.clip((u - siu0) / (siu1 - siu0), 0.0, 1.0)
    silv = np.clip((v - siv0) / (siv1 - siv0), 0.0, 1.0)  # 1 = outer lip, 0 = deep throat
    # Lower wall of throat (silu ~ 0.5) catches lime-acid sheen; upper wall stays deep dark cavernous shadow!
    lower_pool = 0.35 + 0.65 * np.exp(-((silu - 0.50) / 0.24) ** 2)
    depth_shade = _smoothstep(0.05, 0.85, silv)
    albedo[mSI, 0] = np.clip((0.14 + 0.16 * lower_pool + 0.06 * n_med) * (0.48 + 0.52 * depth_shade), 0.0, 1.0)[mSI]
    albedo[mSI, 1] = np.clip((0.26 + 0.30 * lower_pool + 0.08 * n_med) * (0.50 + 0.50 * depth_shade), 0.0, 1.0)[mSI]
    albedo[mSI, 2] = np.clip((0.03 + 0.04 * lower_pool + 0.03 * n_fine) * (0.45 + 0.55 * depth_shade), 0.0, 1.0)[mSI]
    ao[mSI] = np.clip(0.28 + 0.48 * silv, 0.24, 0.80)[mSI]
    rough[mSI] = 0.30
    metal[mSI] = 0.02
    emissive[mSI, 0] = (0.05 + 0.11 * lower_pool * (1.0 - 0.3 * silv))[mSI]
    emissive[mSI, 1] = (0.14 + 0.28 * lower_pool * (1.0 - 0.3 * silv))[mSI]
    emissive[mSI, 2] = (0.01 + 0.02 * lower_pool)[mSI]
    height[mSI] = (0.08 * n_med)[mSI]

    # --------------------------------------------------------------------------
    # 6. FOUR CHUNKY ANGULAR SPLIT-FOOT ARMORED LEGS (UV_LEGS)
    # --------------------------------------------------------------------------
    for lrect in UV_LEGS:
        mL = region_mask(lrect, pad=0.006)
        lu0, lu1, lv0, lv1 = lrect
        llu = np.clip((u - lu0) / (lu1 - lu0), 0.0, 1.0)
        llv = np.clip((v - lv0) / (lv1 - lv0), 0.0, 1.0)

        leg_ridge = 0.5 + 0.5 * np.cos(5.0 * 2.0 * np.pi * llu)
        knee_crest = np.exp(-((llv - 0.64) / 0.045) ** 2)
        knee_under = np.exp(-((llv - 0.56) / 0.040) ** 2)
        ankle_band = np.exp(-((llv - 0.23) / 0.035) ** 2)
        hoof_band  = _smoothstep(0.21, 0.11, llv)
        hip_ao     = _smoothstep(1.00, 0.80, llv)

        dist_cleft = np.minimum(llu, 1.0 - llu)
        cleft_shadow = _smoothstep(0.095, 0.015, dist_cleft) * _smoothstep(0.30, 0.06, llv)

        red_vein = _smoothstep(0.40, 0.74, n_vein) * (0.58 + 0.42 * n_fine)
        bark_tex = n_bark_v * 0.65 + n_macro * 0.35
        olive_moss = _smoothstep(0.50, 0.78, n_macro) * 0.28

        lr = 0.43 + 0.14 * bark_tex - 0.14 * red_vein + 0.07 * leg_ridge + 0.08 * knee_crest - 0.12 * knee_under - 0.10 * ankle_band - 0.19 * hoof_band - 0.18 * cleft_shadow
        lg = 0.34 + 0.11 * bark_tex - 0.20 * red_vein + 0.05 * leg_ridge + 0.06 * knee_crest - 0.10 * knee_under - 0.08 * ankle_band - 0.15 * hoof_band - 0.15 * cleft_shadow + 0.07 * olive_moss
        lb = 0.20 + 0.06 * bark_tex - 0.14 * red_vein + 0.03 * leg_ridge + 0.04 * knee_crest - 0.06 * knee_under - 0.05 * ankle_band - 0.10 * hoof_band - 0.10 * cleft_shadow

        albedo[mL, 0] = np.clip(lr * (0.68 + 0.32 * hip_ao), 0.0, 1.0)[mL]
        albedo[mL, 1] = np.clip(lg * (0.68 + 0.32 * hip_ao), 0.0, 1.0)[mL]
        albedo[mL, 2] = np.clip(lb * (0.68 + 0.32 * hip_ao), 0.0, 1.0)[mL]
        ao[mL] = np.clip(0.64 + 0.30 * hip_ao - 0.18 * knee_under - 0.14 * hoof_band - 0.38 * cleft_shadow - 0.09 * red_vein, 0.28, 1.0)[mL]
        rough[mL] = np.clip(0.76 - 0.10 * hoof_band + 0.08 * n_fine + 0.10 * cleft_shadow, 0.54, 0.92)[mL]
        metal[mL] = np.clip(0.06 + 0.10 * hoof_band * (1.0 - cleft_shadow), 0.04, 0.18)[mL]
        height[mL] = (0.14 * leg_ridge + 0.15 * knee_crest - 0.16 * knee_under - 0.32 * cleft_shadow - 0.12 * red_vein + 0.12 * bark_tex)[mL]

    # --------------------------------------------------------------------------
    # 7. 8 FACETED FLANK NOZZLES (UV_SPIGOTS) & 8 HANGING ACID DRIPS (UV_DRIPS)
    # --------------------------------------------------------------------------
    for srect in UV_SPIGOTS:
        mS = region_mask(srect, pad=0.005)
        su0, su1, sv0, sv1 = srect
        slv = np.clip((v - sv0) / (sv1 - sv0), 0.0, 1.0)

        goo_zone = _smoothstep(0.78, 0.89, slv)
        lip_ring = np.exp(-((slv - 0.74) / 0.07) ** 2)
        root_ao  = _smoothstep(0.05, 0.38, slv)

        sr = (0.44 + 0.10 * n_med - 0.10 * n_vein + 0.10 * lip_ring) * (1.0 - goo_zone) + 0.42 * goo_zone
        sg = (0.31 + 0.07 * n_med - 0.12 * n_vein + 0.07 * lip_ring) * (1.0 - goo_zone) + 0.84 * goo_zone
        sb = (0.18 + 0.04 * n_med - 0.08 * n_vein + 0.04 * lip_ring) * (1.0 - goo_zone) + 0.08 * goo_zone

        albedo[mS, 0] = np.clip(sr * (0.64 + 0.36 * root_ao), 0.0, 1.0)[mS]
        albedo[mS, 1] = np.clip(sg * (0.64 + 0.36 * root_ao), 0.0, 1.0)[mS]
        albedo[mS, 2] = np.clip(sb * (0.64 + 0.36 * root_ao), 0.0, 1.0)[mS]
        ao[mS] = np.clip(0.60 + 0.36 * root_ao, 0.50, 1.0)[mS]
        rough[mS] = np.clip(0.62 * (1.0 - goo_zone) + 0.18 * goo_zone, 0.16, 0.80)[mS]
        metal[mS] = np.clip(0.24 * (1.0 - goo_zone), 0.02, 0.30)[mS]
        emissive[mS, 0] = (0.28 * goo_zone)[mS]
        emissive[mS, 1] = (0.72 * goo_zone)[mS]
        emissive[mS, 2] = (0.05 * goo_zone)[mS]
        height[mS] = (0.18 * lip_ring + 0.06 * n_med)[mS]

    for drect in UV_DRIPS:
        mDr = region_mask(drect, pad=0.005)
        du0, du1, dv0, dv1 = drect
        dlv = np.clip((v - dv0) / (dv1 - dv0), 0.0, 1.0)
        tip_bright = _smoothstep(0.65, 0.10, dlv)
        albedo[mDr, 0] = np.clip(0.42 + 0.22 * tip_bright + 0.06 * n_med, 0.0, 1.0)[mDr]
        albedo[mDr, 1] = np.clip(0.84 + 0.12 * tip_bright + 0.04 * n_med, 0.0, 1.0)[mDr]
        albedo[mDr, 2] = np.clip(0.07 + 0.07 * tip_bright, 0.0, 1.0)[mDr]
        ao[mDr] = 0.96
        rough[mDr] = 0.18
        metal[mDr] = 0.02
        emissive[mDr, 0] = np.clip(0.28 + 0.18 * tip_bright, 0.0, 0.68)[mDr]
        emissive[mDr, 1] = np.clip(0.70 + 0.22 * tip_bright, 0.0, 0.94)[mDr]
        emissive[mDr, 2] = np.clip(0.04 + 0.05 * tip_bright, 0.0, 0.20)[mDr]
        height[mDr] = (0.08 * n_med)[mDr]

    # --------------------------------------------------------------------------
    # 8. DEDICATED CIRCULAR CAP PADS (48 PADS, MATCHED BY ROLE)
    # --------------------------------------------------------------------------
    for idx, (cx, cy, r) in enumerate(CAP_PADS):
        role = CAP_ROLES.get(idx, "hull_belly")
        d = np.sqrt((u - cx) ** 2 + (v - cy) ** 2)
        mc = d <= (r + 0.005)
        if role == "dome_crown":
            albedo[mc, 0] = 0.34
            albedo[mc, 1] = 0.31
            albedo[mc, 2] = 0.10
            rough[mc] = 0.74
            ao[mc] = 0.90
            emissive[mc, 0] = 0.01
            emissive[mc, 1] = 0.02
            emissive[mc, 2] = 0.00
        elif role == "dome_base":
            albedo[mc, 0] = 0.26
            albedo[mc, 1] = 0.46
            albedo[mc, 2] = 0.06
            rough[mc] = 0.44
            ao[mc] = 0.68
        elif role == "spout_goo_plug":
            # Deep cavernous dark olive-emerald plug at the very back of the hollow throat
            albedo[mc, 0] = 0.12
            albedo[mc, 1] = 0.24
            albedo[mc, 2] = 0.03
            rough[mc] = 0.34
            ao[mc] = 0.32
            emissive[mc, 0] = 0.06
            emissive[mc, 1] = 0.16
            emissive[mc, 2] = 0.01
        elif role in ("spigot_goo", "drip_goo"):
            albedo[mc, 0] = 0.44
            albedo[mc, 1] = 0.84
            albedo[mc, 2] = 0.08
            rough[mc] = 0.18
            ao[mc] = 0.95
            emissive[mc, 0] = 0.28
            emissive[mc, 1] = 0.72
            emissive[mc, 2] = 0.05
        elif role == "leg_sole":
            albedo[mc, 0] = 0.20
            albedo[mc, 1] = 0.16
            albedo[mc, 2] = 0.09
            rough[mc] = 0.78
            ao[mc] = 0.52
        else:
            albedo[mc, 0] = 0.28
            albedo[mc, 1] = 0.17
            albedo[mc, 2] = 0.10
            rough[mc] = 0.78
            ao[mc] = 0.62

    # Strong tactile tangent-space normal map from combined bark/brass/carapace height field
    h_img = Image.fromarray(np.clip((height + 0.5) * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_smooth = np.asarray(h_img.filter(ImageFilter.GaussianBlur(radius=0.65)), dtype=np.float32) / 255.0
    gx = np.gradient(h_smooth, axis=1) * 6.5
    gy = np.gradient(h_smooth, axis=0) * 6.5
    nx = -gx
    ny = gy
    nz = np.ones_like(nx)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen
    normal_rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    albedo_path   = TEX_DIR / "spout_tortoise_b3_v2_albedo.png"
    orm_path      = TEX_DIR / "spout_tortoise_b3_v2_orm.png"
    normal_path   = TEX_DIR / "spout_tortoise_b3_v2_normal.png"
    emissive_path = TEX_DIR / "spout_tortoise_b3_v2_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm = np.stack([np.clip(ao, 0, 1), np.clip(rough, 0, 1), np.clip(metal, 0, 1)], axis=-1)
    Image.fromarray(np.clip(orm * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 4. PBR MATERIAL ASSIGNMENT (M_SpoutTortoise_B3_V2 — 4 EMBEDDED 1024x1024 PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_SpoutTortoise_B3_V2")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (200, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Base Color (sRGB)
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
    sep.location = (-130, 20)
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
    nrm_node.location = (-120, -280)
    nrm_node.inputs["Strength"].default_value = 0.92
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB)
    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.location = (-420, -580)
    img_em = bpy.data.images.load(str(emissive_path))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    tex_em.image = img_em
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ==============================================================================
# 5. MANDATORY ZERO-DEFECT TECHNICAL GATES (STRICT SI + UV + RAW GLTF NORMALS)
# ==============================================================================

COMPONENT_DTYPES = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def _poly_area_2d(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    acc = 0.0
    for i in range(n):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % n]
        acc += x0 * y1 - x1 * y0
    return 0.5 * abs(acc)


def _sutherland_hodgman_overlap_area(tri_a, tri_b):
    """Exact 2D Sutherland-Hodgman polygon intersection area between two 2D triangles."""
    p0, p1, p2 = tri_b
    area2 = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
    clip = [p0, p1, p2] if area2 >= 0.0 else [p0, p2, p1]
    subj = list(tri_a)

    for i in range(3):
        a = clip[i]
        b = clip[(i + 1) % 3]
        ex, ey = b[0] - a[0], b[1] - a[1]

        def inside(pt):
            return ex * (pt[1] - a[1]) - ey * (pt[0] - a[0]) >= 0.0

        def intersect(s, e):
            ds = ex * (s[1] - a[1]) - ey * (s[0] - a[0])
            de = ex * (e[1] - a[1]) - ey * (e[0] - a[0])
            denom = ds - de
            if abs(denom) < 1e-18:
                return e
            t = ds / denom
            return (s[0] + t * (e[0] - s[0]), s[1] + t * (e[1] - s[1]))

        out = []
        if not subj:
            return 0.0
        s = subj[-1]
        s_in = inside(s)
        for e in subj:
            e_in = inside(e)
            if e_in:
                if not s_in:
                    out.append(intersect(s, e))
                out.append(e)
            elif s_in:
                out.append(intersect(s, e))
            s, s_in = e, e_in
        subj = out
        if len(subj) < 3:
            return 0.0

    return _poly_area_2d(subj)


def _moller_trumbore_seg_tri(p0, p1, v0, v1, v2, eps=1e-7) -> bool:
    """Exact Moller-Trumbore open-segment vs triangle intersection test."""
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    h = np.cross(d, e2)
    a = float(np.dot(e1, h))
    if abs(a) < 1e-12:
        return False
    f = 1.0 / a
    s = p0 - v0
    u = f * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False
    q = np.cross(s, e1)
    v = f * float(np.dot(d, q))
    if v < -eps or u + v > 1.0 + eps:
        return False
    t = f * float(np.dot(e2, q))
    return (eps < t < 1.0 - eps)


def _check_shell_self_intersections_and_gaps(bm_welded, world_mat) -> dict:
    bm_welded.verts.index_update()
    bm_welded.faces.index_update()
    bm_welded.verts.ensure_lookup_table()
    bm_welded.faces.ensure_lookup_table()

    verts_np = np.array([list(world_mat @ v.co) for v in bm_welded.verts], dtype=np.float64)
    verts_vec = [world_mat @ v.co for v in bm_welded.verts]

    visited_f = set()
    shells_faces = []
    for f in bm_welded.faces:
        if f.index in visited_f:
            continue
        stack = [f]
        sf = []
        while stack:
            cur = stack.pop()
            if cur.index in visited_f:
                continue
            visited_f.add(cur.index)
            sf.append(tuple(v.index for v in cur.verts))
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited_f:
                        stack.append(nf)
        shells_faces.append(sf)

    same_shell_non_adj = 0
    same_shell_shared1v = 0
    bad_shells = []
    shell_bvhs = []
    shell_vert_lists = []

    for s_idx, tris in enumerate(shells_faces):
        vmap = {}
        local_vecs = []
        local_tris = []
        for a, b, c in tris:
            lt = []
            for gi in (a, b, c):
                if gi not in vmap:
                    vmap[gi] = len(local_vecs)
                    local_vecs.append(verts_vec[gi])
                lt.append(vmap[gi])
            local_tris.append((lt[0], lt[1], lt[2]))

        bvh = BVHTree.FromPolygons(local_vecs, local_tris, all_triangles=True)
        shell_bvhs.append(bvh)
        shell_vert_lists.append(local_vecs)

        pairs = bvh.overlap(bvh)
        s_non_adj = 0
        s_shared1v = 0
        seen = set()
        for i, j in pairs:
            if i >= j or (i, j) in seen:
                continue
            seen.add((i, j))

            ti = tris[i]
            tj = tris[j]
            shared = set(ti).intersection(tj)
            n_sh = len(shared)
            if n_sh >= 2:
                continue

            vi = (verts_np[ti[0]], verts_np[ti[1]], verts_np[ti[2]])
            vj = (verts_np[tj[0]], verts_np[tj[1]], verts_np[tj[2]])

            if n_sh == 0:
                hit = False
                for e_a, e_b in ((0, 1), (1, 2), (2, 0)):
                    if _moller_trumbore_seg_tri(vi[e_a], vi[e_b], vj[0], vj[1], vj[2]):
                        hit = True
                        break
                    if _moller_trumbore_seg_tri(vj[e_a], vj[e_b], vi[0], vi[1], vi[2]):
                        hit = True
                        break
                if hit:
                    s_non_adj += 1
            elif n_sh == 1:
                sv = next(iter(shared))
                opp_i = [idx for idx in ti if idx != sv]
                opp_j = [idx for idx in tj if idx != sv]
                hit = (
                    _moller_trumbore_seg_tri(verts_np[opp_i[0]], verts_np[opp_i[1]], vj[0], vj[1], vj[2])
                    or _moller_trumbore_seg_tri(verts_np[opp_j[0]], verts_np[opp_j[1]], vi[0], vi[1], vi[2])
                )
                if hit:
                    s_shared1v += 1

        same_shell_non_adj += s_non_adj
        same_shell_shared1v += s_shared1v
        if s_non_adj > 0 or s_shared1v > 0:
            bad_shells.append({"shell_idx": s_idx, "tris": len(tris), "non_adj": s_non_adj, "shared1v": s_shared1v})

    n_shells = len(shells_faces)

    # Exact BVH shell-contact connected components (distance == 0.0 / overlapping BVHs)
    adj_contact = {i: set() for i in range(n_shells)}
    for i in range(n_shells):
        for j in range(i + 1, n_shells):
            if shell_bvhs[i].overlap(shell_bvhs[j]):
                adj_contact[i].add(j)
                adj_contact[j].add(i)
    visited_s = set()
    shell_contact_components = 0
    for i in range(n_shells):
        if i in visited_s:
            continue
        shell_contact_components += 1
        st = [i]
        while st:
            cur = st.pop()
            if cur in visited_s:
                continue
            visited_s.add(cur)
            for nb in adj_contact[cur]:
                if nb not in visited_s:
                    st.append(nb)

    if n_shells <= 1:
        max_shell_gap_m = 0.0
    else:
        def shell_dist(a: int, b: int) -> float:
            if b in adj_contact[a]:
                return 0.0
            best = 1e9
            for p in shell_vert_lists[a]:
                _, _, _, d = shell_bvhs[b].find_nearest(p)
                if d is not None and d < best:
                    best = d
            for p in shell_vert_lists[b]:
                _, _, _, d = shell_bvhs[a].find_nearest(p)
                if d is not None and d < best:
                    best = d
            return float(best)

        in_mst = [False] * n_shells
        min_d = [1e9] * n_shells
        in_mst[0] = True
        for j in range(1, n_shells):
            min_d[j] = shell_dist(0, j)

        max_edge = 0.0
        for _ in range(n_shells - 1):
            nxt = -1
            best = 1e9
            for j in range(n_shells):
                if not in_mst[j] and min_d[j] < best:
                    best = min_d[j]
                    nxt = j
            assert nxt != -1
            in_mst[nxt] = True
            if best > max_edge:
                max_edge = best
            for j in range(n_shells):
                if not in_mst[j] and min_d[j] > 0.0:
                    d = shell_dist(nxt, j)
                    if d < min_d[j]:
                        min_d[j] = d
        max_shell_gap_m = round(max_edge, 6)

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "self_intersecting_shells": bad_shells,
        "shell_contact_components": shell_contact_components,
        "max_shell_gap_m": max_shell_gap_m,
    }


def audit_raw_gltf_buffers(glb_path: Path):
    """Parse raw glTF 2.0 binary POSITION, NORMAL, indices and assert 0 opposing normals."""
    raw = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    assert magic == b"glTF" and version == 2 and length == len(raw)

    json_len, json_type = struct.unpack_from("<I4s", raw, 12)
    assert json_type == b"JSON"
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", raw, bin_off)
    assert bin_type == b"BIN\x00"
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    def read_accessor(acc_idx: int) -> np.ndarray:
        acc = doc["accessors"][acc_idx]
        bv = doc["bufferViews"][acc["bufferView"]]
        dtype = COMPONENT_DTYPES[acc["componentType"]]
        ncomp = TYPE_COUNTS[acc["type"]]
        count = acc["count"]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        itemsize = np.dtype(dtype).itemsize * ncomp
        stride = bv.get("byteStride", itemsize)
        if stride == itemsize:
            arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=offset)
            return arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=offset + i * stride)
        return out if ncomp > 1 else out.reshape(-1)

    prim = doc["meshes"][0]["primitives"][0]
    pos = read_accessor(prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = read_accessor(prim["attributes"]["NORMAL"]).astype(np.float64)
    tris = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)

    a, b, c = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    cross = np.cross(b - a, c - a)
    cross_len = np.linalg.norm(cross, axis=1)
    gn = np.divide(cross, cross_len[:, None], out=np.zeros_like(cross), where=cross_len[:, None] > 1e-18)

    vn0, vn1, vn2 = nrm[tris[:, 0]], nrm[tris[:, 1]], nrm[tris[:, 2]]
    mean_vn = (vn0 + vn1 + vn2) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    mean_vn_unit = np.divide(mean_vn, mean_vn_len[:, None], out=np.zeros_like(mean_vn), where=mean_vn_len[:, None] > 1e-18)

    dot_raw = np.einsum("ij,ij->i", mean_vn, cross)
    dot_unit = np.einsum("ij,ij->i", mean_vn_unit, gn)
    min_corner_dot = np.minimum(
        np.minimum(np.einsum("ij,ij->i", vn0, gn), np.einsum("ij,ij->i", vn1, gn)),
        np.einsum("ij,ij->i", vn2, gn),
    )

    opposing_mean_vn = int(np.sum(dot_raw <= 0.0))
    opposing_any_corner = int(np.sum(min_corner_dot <= 0.0))

    root_node_name = doc["nodes"][0]["name"]
    assert root_node_name == "spout_tortoise", f"Root node name mismatch: {root_node_name!r} != 'spout_tortoise'"
    assert opposing_mean_vn == 0, f"opposing_mean_vn={opposing_mean_vn}"
    assert opposing_any_corner == 0, f"opposing_any_corner={opposing_any_corner}"

    return {
        "root_node_name": root_node_name,
        "opposing_mean_vn": opposing_mean_vn,
        "opposing_any_corner": opposing_any_corner,
        "min_dot_unit_mean_vn_gn": round(float(dot_unit.min()), 6),
        "min_corner_vn_dot_gn": round(float(min_corner_dot.min()), 6),
        "mean_dot_unit_mean_vn_gn": round(float(dot_unit.mean()), 6),
        "embedded_images": len(doc.get("images", [])),
    }


def _count_components(bm):
    bm.verts.ensure_lookup_table()
    visited = set()
    comps = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        comp = []
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            comp.append(cur)
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    stack.append(o)
        comps.append(comp)
    return comps


def audit_reimported_glb(glb_path: Path):
    res = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(glb_path)],
        capture_output=True, text=True, check=False,
    )
    check_sculpt_out = (res.stdout + res.stderr).strip()
    assert res.returncode == 0, f"check-sculpt.mjs failed (rc={res.returncode}):\n{check_sculpt_out}"

    raw_audit = audit_raw_gltf_buffers(glb_path)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "spout_tortoise", f"Wrong model extra: {extras_model}"

    bm_raw = bmesh.new()
    bm_raw.from_mesh(mesh)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Missing UV layer on re-imported GLB"

    raw_gltf_vertices = len(bm_raw.verts)
    n_tris = len(bm_raw.faces)
    raw_components = len(_count_components(bm_raw))

    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    oob_uvs = 0
    zero_area_uv_tris = 0

    for f in bm_raw.faces:
        assert len(f.loops) == 3, "Non-triangle face in GLB"
        pts = [(float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)) for l in f.loops]
        for (ux, uy) in pts:
            uv_min[0] = min(uv_min[0], ux)
            uv_min[1] = min(uv_min[1], uy)
            uv_max[0] = max(uv_max[0], ux)
            uv_max[1] = max(uv_max[1], uy)
            if ux < -1e-5 or ux > 1.0 + 1e-5 or uy < -1e-5 or uy > 1.0 + 1e-5:
                oob_uvs += 1
        area = 0.5 * abs(
            (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1])
            - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])
        )
        if area <= 1e-10:
            zero_area_uv_tris += 1
        uv_tris.append(pts)

    tris_arr = np.array(uv_tris, dtype=np.float64)
    bb_min = tris_arr.min(axis=1)
    bb_max = tris_arr.max(axis=1)
    exact_uv_intersections = 0
    max_overlap_area = 0.0
    eps_bb = 1e-9
    for i in range(n_tris):
        cands = np.where(
            (bb_min[i + 1 :, 0] < bb_max[i, 0] - eps_bb)
            & (bb_max[i + 1 :, 0] > bb_min[i, 0] + eps_bb)
            & (bb_min[i + 1 :, 1] < bb_max[i, 1] - eps_bb)
            & (bb_max[i + 1 :, 1] > bb_min[i, 1] + eps_bb)
        )[0]
        for off in cands:
            j = i + 1 + int(off)
            ov = _sutherland_hodgman_overlap_area(uv_tris[i], uv_tris[j])
            if ov > 1e-10:
                exact_uv_intersections += 1
                max_overlap_area = max(max_overlap_area, ov)

    world_coords = np.array([list(obj.matrix_world @ v.co) for v in bm_raw.verts], dtype=np.float64)
    bmin = world_coords.min(axis=0).tolist()
    bmax = world_coords.max(axis=0).tolist()
    dims = (world_coords.max(axis=0) - world_coords.min(axis=0)).tolist()

    # Weld by position (1e-5) for watertightness, inversion, and STRICT same-shell self-intersection audit
    bmesh.ops.remove_doubles(bm_raw, verts=bm_raw.verts[:], dist=1e-5)
    bm_raw.verts.index_update()
    bm_raw.edges.index_update()
    bm_raw.faces.index_update()
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    position_welded_vertices = len(bm_raw.verts)
    welded_comps = _count_components(bm_raw)
    position_welded_shells = len(welded_comps)

    non_manifold_edges = sum(1 for e in bm_raw.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm_raw.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_raw.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm_raw.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm_raw.verts if len(v.link_edges) == 0)

    face_keys = set()
    dup_faces = 0
    for f in bm_raw.faces:
        key = tuple(sorted(v.index for v in f.verts))
        if key in face_keys:
            dup_faces += 1
        else:
            face_keys.add(key)

    visited_f = set()
    inverted_shells = 0
    for f in bm_raw.faces:
        if f.index in visited_f:
            continue
        stack = [f]
        sf = []
        while stack:
            cur = stack.pop()
            if cur.index in visited_f:
                continue
            visited_f.add(cur.index)
            sf.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited_f:
                        stack.append(nf)
        vol = 0.0
        for tri in sf:
            v0, v1, v2 = [obj.matrix_world @ v.co for v in tri.verts]
            vol += v0.dot(v1.cross(v2)) / 6.0
        if vol <= 0.0:
            inverted_shells += 1

    si_gap = _check_shell_self_intersections_and_gaps(bm_raw, obj.matrix_world)
    bm_raw.free()

    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert dup_faces == 0, f"duplicate_faces={dup_faces}"
    assert si_gap["shell_contact_components"] == 1, f"shell_contact_components={si_gap['shell_contact_components']}"
    assert si_gap["max_shell_gap_m"] == 0.0, f"max_shell_gap_m={si_gap['max_shell_gap_m']}"
    assert si_gap["same_shell_non_adj"] == 0, f"same_shell_non_adj={si_gap['same_shell_non_adj']} -> {si_gap['self_intersecting_shells']}"
    assert si_gap["same_shell_shared1v"] == 0, f"same_shell_shared1v={si_gap['same_shell_shared1v']} -> {si_gap['self_intersecting_shells']}"
    assert exact_uv_intersections == 0, f"exact_uv_intersections={exact_uv_intersections} (max_area={max_overlap_area})"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"

    return {
        "asset": "spout_tortoise_b3_v2 (Galltank v2 Polish)",
        "model": extras_model,
        "root_node_name": raw_audit["root_node_name"],
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "embedded_images": raw_audit["embedded_images"],
        "source_measured_from": "reimported_spout_tortoise_b3_v2.glb",
        "triangles": n_tris,
        "raw_gltf_vertices": raw_gltf_vertices,
        "position_welded_vertices": position_welded_vertices,
        "raw_components": raw_components,
        "position_welded_shells": position_welded_shells,
        "shell_contact_components": si_gap["shell_contact_components"],
        "max_shell_gap_m": si_gap["max_shell_gap_m"],
        "same_shell_non_adj": si_gap["same_shell_non_adj"],
        "same_shell_shared1v": si_gap["same_shell_shared1v"],
        "duplicate_faces": dup_faces,
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_mean_vn": raw_audit["opposing_mean_vn"],
        "opposing_any_corner": raw_audit["opposing_any_corner"],
        "min_dot_unit_mean_vn_gn": raw_audit["min_dot_unit_mean_vn_gn"],
        "min_corner_vn_dot_gn": raw_audit["min_corner_vn_dot_gn"],
        "mean_dot_unit_mean_vn_gn": raw_audit["mean_dot_unit_mean_vn_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "check_sculpt_exit_code": res.returncode,
        "check_sculpt_output": check_sculpt_out.splitlines(),
        "comparison_vs_original": {
            "original_raw_triangles": 29340,
            "original_unique_triangles": 14670,
            "original_dup_percent": 50.0,
            "original_shells": 55,
            "original_dimensions_xyz": [0.88382, 1.00000, 0.92355],
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 29340.0), 1),
            "triangle_reduction_vs_unique_pct": round(100.0 * (1.0 - n_tris / 14670.0), 1),
        },
    }


# ==============================================================================
# 6. MANDATORY PORTRAIT-MATCH 3/4 + CLOSE-UP SHEET (COLOR & REC.709 GRAYSCALE)
# ==============================================================================

def _load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def _to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def render_preview_3q_match(glb_path: Path, out_png_path: Path):
    """
    2x3 comparison sheet (Top: Color / Bottom: Rec.709 Grayscale):
      Col 1: Original Gallery Reference (`casting/refs/spout_tortoise.jpg`)
      Col 2: Galltank v2 Full-Toy 3/4 matched to exact portrait yaw & elevation of `spout_tortoise.jpg`
      Col 3: Galltank v2 Close-Up showing Faceted Bark Tank, Scalloped Brass Lip & Angular Split Feet
    Rendered in Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio Backdrop.
    """
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 40
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"

    # Match the #808080 neutral studio backdrop of `spout_tortoise.jpg` and QA sheets
    world = bpy.data.worlds.new("Polish_Studio")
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
    bg_env.inputs["Color"].default_value = (0.34, 0.34, 0.35, 1.0)
    bg_env.inputs["Strength"].default_value = 0.45

    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])

    def add_light(name, loc, target, energy, size=1.5, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.44), 155.0, size=1.4, color=(1.0, 0.98, 0.94))
    add_light("Fill", (2.2, -1.6, 1.5),  (0.0, 0.0, 0.42), 80.0,  size=2.0, color=(0.94, 0.97, 1.0))
    add_light("Rim",  (0.3,  2.4, 2.1),  (0.0, 0.0, 0.48), 110.0, size=1.6, color=(0.98, 1.0, 0.95))

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.clip_start = 0.01
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def snap(tag, loc, tgt, lens):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        with Image.open(tmp_png) as im:
            out_im = im.convert("RGB").copy()
        tmp_png.unlink(missing_ok=True)
        return out_im

    # 1. Portrait reference image
    with Image.open(REF_JPG) as im_ref:
        ref_panel = im_ref.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

    # 2. Full-toy 3/4 matched to exact yaw, elevation & fill scale of `spout_tortoise.jpg`
    #    (spout upper-right, left flank with 4 nozzles facing viewer, all 4 angular split feet cleanly unclipped!)
    full_3q_panel = snap("full3q", (-1.34, -1.10, 1.32), (-0.01, -0.02, 0.38), 50.0)

    # 3. Close-up showcasing Faceted Bark Tank + Vaulted Scalloped Brass Lip + Front-Left Angular Split Foot!
    closeup_panel = snap("closeup", (-1.16, -0.96, 0.66), (-0.11, -0.09, 0.29), 46.0)

    # Compose 2x3 labeled comparison sheet (Top: Color, Bottom: Rec.709 Grayscale)
    pw, ph = 512, 512
    title_h = 62
    label_h = 28
    pad = 10
    badge_w = 34
    n_cols = 3
    n_rows = 2

    canvas_w = badge_w + pad + n_cols * pw + (n_cols + 1) * pad
    canvas_h = title_h + n_rows * (label_h + ph + pad) + pad
    sheet = Image.new("RGB", (canvas_w, canvas_h), (26, 24, 30))
    draw = ImageDraw.Draw(sheet)

    f_title = _load_font(20, bold=True)
    f_sub   = _load_font(12, bold=False)
    f_lbl   = _load_font(13, bold=True)
    f_badge = _load_font(12, bold=True)

    draw.rectangle([0, 0, canvas_w, title_h], fill=(38, 32, 46))
    draw.line([(0, title_h - 1), (canvas_w, title_h - 1)], fill=(122, 168, 72), width=2)
    draw.text((16, 10), "Galltank (spout_tortoise) v2 Polish — Exact 3/4 Portrait Match & Detail Close-Up", fill=(246, 248, 236), font=f_title)
    draw.text((16, 38), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Faceted Bark Carapace · 3D Scalloped Brass Lip · Angular Split Feet", fill=(192, 208, 178), font=f_sub)

    rows = [
        ("COLOR", (76, 54, 96), [
            (ref_panel, "Gallery Ref Portrait (spout_tortoise.jpg)"),
            (full_3q_panel, "Galltank v2 — Full-Toy 3/4 Portrait Match"),
            (closeup_panel, "Galltank v2 — Close-Up: Bark Tank, Brass Lip & Split Foot"),
        ]),
        ("GRAY (709)", (60, 62, 68), [
            (_to_rec709_luma(ref_panel), "Gallery Ref (Rec.709 Grayscale)"),
            (_to_rec709_luma(full_3q_panel), "Galltank v2 3/4 Match (Rec.709 Grayscale)"),
            (_to_rec709_luma(closeup_panel), "Galltank v2 Close-Up (Rec.709 Grayscale)"),
        ]),
    ]

    for r_idx, (badge_txt, badge_col, cols) in enumerate(rows):
        ry = title_h + pad + r_idx * (label_h + ph + pad)
        draw.rectangle([pad // 2, ry, badge_w, ry + label_h + ph], fill=badge_col)
        # Draw vertical rotated badge label
        b_im = Image.new("RGBA", (label_h + ph, badge_w - pad // 2), (0, 0, 0, 0))
        b_draw = ImageDraw.Draw(b_im)
        bb = b_draw.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_draw.text(((b_im.width - tw) // 2, (b_im.height - th) // 2), badge_txt, fill=(242, 244, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (pad // 2, ry), b_rot)

        for c_idx, (im, lbl) in enumerate(cols):
            cx = badge_w + pad + c_idx * (pw + pad)
            draw.rectangle([cx, ry, cx + pw, ry + label_h], fill=(44, 40, 52))
            draw.text((cx + 8, ry + 6), lbl, fill=(230, 240, 218), font=f_lbl)
            sheet.paste(im, (cx, ry + label_h))
            draw.rectangle([cx, ry, cx + pw - 1, ry + label_h + ph - 1], outline=(84, 82, 92), width=1)

    sheet.save(out_png_path)


# ==============================================================================
# 7. MAIN ENTRYPOINT
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/5] Building Galltank (spout_tortoise) v2 Polish watertight geometry...")
    obj, _ = build_spout_tortoise_mesh()

    print("[2/5] Generating 4x 1024x1024 PBR textures (albedo, orm, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/5] Assigning M_SpoutTortoise_B3_V2 and saving packed .blend...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)
    blend_path = OUT_DIR / "spout_tortoise_b3_v2.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting glTF 2.0 binary (spout_tortoise_b3_v2.glb, export_extras=True)...")
    glb_path = OUT_DIR / "spout_tortoise_b3_v2.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_extras=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
    )

    print("[5/5] Auditing freshly re-imported GLB (strict SI + UV + normals) + rendering preview_3q_match.png...")
    metrics = audit_reimported_glb(glb_path)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print("Reconciled v2 GLB Metrics:\n", json.dumps(metrics, indent=2))

    preview_path = OUT_DIR / "preview_3q_match.png"
    render_preview_3q_match(glb_path, preview_path)
    print("Done! Deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
