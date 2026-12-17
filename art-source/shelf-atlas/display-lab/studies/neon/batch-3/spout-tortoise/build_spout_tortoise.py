#!/usr/bin/env python3
"""
Neon Batch-3 Production Builder — Galltank (`spout_tortoise`).

Rebuilds the #4 heaviest mesh in the store (29,340 raw / 14,670 unique tris,
50.0% double-sided dup bloat) into a clean, watertight, zero-defect PBR glTF 2.0
hero mini (~3,600 tris, -88% reduction) faithfully honoring the Save Sparky
Gallery plate `casting/refs/spout_tortoise.jpg` and matching the exact unit-depth
envelope (`~[0.884, 1.000, 0.924] m`) and `-Y` facing of `station.glb`.

Strict file ownership: writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise/

Deliverables:
  - build_spout_tortoise.py
  - spout_tortoise_b3.blend (packed)
  - spout_tortoise_b3.glb
  - textures/spout_tortoise_b3_{albedo,orm,normal,emissive}.png (4x 1024x1024)
  - metrics.json (100% reconciled from fresh GLB re-import + raw glTF buffer audit)
  - preview_check.png (2x2 Cycles Khronos PBR Neutral render of re-imported GLB)
"""

import json
import math
import struct
import subprocess
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise"
TEX_DIR = OUT_DIR / "textures"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024
SHARP_ANGLE_DEG = 56.0

# ==============================================================================
# 0. DISJOINT UV ATLAS LAYOUT (100% NON-OVERLAPPING WITH GENEROUS PADDING)
# ==============================================================================
# Left half: Hero reservoir dome, armored hull collar, spout exterior/interior, brow
UV_DOME = (0.020, 0.600, 0.560, 0.980)
UV_HULL = (0.020, 0.600, 0.250, 0.530)
UV_SPOUT_OUT = (0.020, 0.420, 0.020, 0.220)
UV_SPOUT_IN = (0.440, 0.600, 0.020, 0.130)
UV_BROW = (0.440, 0.600, 0.150, 0.220)

# Right half upper: 4 Tortoise legs (FL, FR, BL, BR)
UV_LEGS = [
    (0.630, 0.708, 0.640, 0.980),  # 0: Front-Left
    (0.722, 0.800, 0.640, 0.980),  # 1: Front-Right
    (0.814, 0.892, 0.640, 0.980),  # 2: Back-Left
    (0.906, 0.984, 0.640, 0.980),  # 3: Back-Right
]

# Right half mid: 8 Flank Spigot Nozzles (4 left, 4 right)
UV_SPIGOTS = [
    (0.630, 0.708, 0.515, 0.615),  # L0
    (0.722, 0.800, 0.515, 0.615),  # L1
    (0.814, 0.892, 0.515, 0.615),  # L2
    (0.906, 0.984, 0.515, 0.615),  # L3
    (0.630, 0.708, 0.400, 0.500),  # R0
    (0.722, 0.800, 0.400, 0.500),  # R1
    (0.814, 0.892, 0.400, 0.500),  # R2
    (0.906, 0.984, 0.400, 0.500),  # R3
]

# Right half lower-mid: 8 Dripping Glowing Goo Drops
UV_DRIPS = [
    (0.630, 0.708, 0.315, 0.380),  # L0
    (0.722, 0.800, 0.315, 0.380),  # L1
    (0.814, 0.892, 0.315, 0.380),  # L2
    (0.906, 0.984, 0.315, 0.380),  # L3
    (0.630, 0.708, 0.240, 0.305),  # R0
    (0.722, 0.800, 0.240, 0.305),  # R1
    (0.814, 0.892, 0.240, 0.305),  # R2
    (0.906, 0.984, 0.240, 0.305),  # R3
]

# Right half bottom: 48 dedicated non-overlapping circular cap pads (8 cols x 6 rows)
CAP_PADS = []
for _row in range(6):
    for _col in range(8):
        _cx = 0.642 + _col * 0.046
        _cy = 0.032 + _row * 0.034
        CAP_PADS.append((_cx, _cy, 0.011))

CAP_ROLES = {}


# ==============================================================================
# 1. GEOMETRY & SPLINE PRIMITIVES (WATERTIGHT MANIFOLD + CLEAN EXPLICIT UVs)
# ==============================================================================

def _lerp(a, b, t):
    return a + (b - a) * t


def _smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _sstep_f(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def catmull_rom_chain(pts, samples_per_seg):
    """Evaluate a smooth Catmull-Rom spline through 3D points."""
    p = [Vector(pt) for pt in pts]
    ext = [p[0] + (p[0] - p[1])] + p + [p[-1] + (p[-1] - p[-2])]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        n = samples_per_seg if isinstance(samples_per_seg, int) else samples_per_seg[i - 1]
        for k in range(n):
            t = k / float(n)
            t2 = t * t
            t3 = t2 * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(pt)
    out.append(p[-1].copy())
    return out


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


def add_quad_tris_uv(bm, uv_layer, v0, v1, v2, v3, uv0, uv1, uv2, uv3, smooth=True):
    f1 = add_tri_uv(bm, uv_layer, v0, v1, v2, uv0, uv1, uv2, smooth=smooth)
    f2 = add_tri_uv(bm, uv_layer, v0, v2, v3, uv0, uv2, uv3, smooth=smooth)
    return f1, f2


def add_disc_cap_uv(bm, uv_layer, ring_verts, center_pos, cap_idx, role, flip=False, smooth=True):
    """Close a vertex ring with a clean convex fan mapped onto dedicated CAP_PADS[cap_idx]."""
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


def build_loft_strip_uv(bm, uv_layer, rings, uv_rect, v_params=None, flip_winding=False, smooth=True):
    """Connect rings (each length N) into a closed circumferential loft."""
    u0, u1, v0, v1 = uv_rect
    m = len(rings)
    n = len(rings[0])
    if v_params is None:
        v_params = [i / float(m - 1) for i in range(m)]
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


def ensure_outward_winding(bm, faces):
    vol6 = 0.0
    for f in faces:
        v0, v1, v2 = f.verts[0].co, f.verts[1].co, f.verts[2].co
        vol6 += v0.dot(v1.cross(v2))
    if vol6 < 0.0:
        bmesh.ops.reverse_faces(bm, faces=faces)
    return vol6


# ==============================================================================
# 2. GALLTANK HERO SHELL BUILDERS (MATCHING `spout_tortoise.jpg` & `station.glb`)
# ==============================================================================
# Facing: -Y = Front (spout), +Y = Back (rear dome), -X = Left, +X = Right, +Z = Up.

def build_reservoir_dome_shell(bm, uv_layer, cap_cursor):
    """
    Lush, vaulted, smoothly sculpted glowing emerald-chartreuse alchemical reservoir
    dome nested snugly into the armored shell collar rim (ZERO gap, ZERO diamond faceting).
    """
    start_f = len(bm.faces)
    n_seg = 28

    cy_base = 0.095
    rx_max = 0.332
    ry_max = 0.405

    # Taller vaulted carapace dome matching spout_tortoise.jpg silhouette (crown ~0.99 raw -> ~0.92 norm)
    stations = [
        (0.00, 0.84, 0.84, 0.440, 0.000),  # Seated snugly deep inside collar
        (0.08, 0.98, 0.98, 0.502, 0.008),  # Tight emergence right against collar rim
        (0.20, 1.02, 1.02, 0.595, 0.015),  # Plump lower glowing liquid belly
        (0.34, 1.01, 1.01, 0.695, 0.017),  # Fullest equatorial glow band
        (0.48, 0.94, 0.95, 0.790, 0.016),  # Vaulted carapace shoulder
        (0.62, 0.81, 0.84, 0.870, 0.013),  # Steep arched scute slope
        (0.75, 0.63, 0.68, 0.930, 0.009),  # Upper dorsal vault
        (0.86, 0.42, 0.48, 0.968, 0.005),  # Crown ridge
        (0.94, 0.20, 0.25, 0.986, 0.002),  # Inner crown ring
    ]

    rings = []
    v_params = []
    for s_val, sx, sy, z_val, lobe_amp in stations:
        ring = []
        y_shift = cy_base + 0.024 * (s_val ** 1.35)
        for j in range(n_seg):
            theta = 2.0 * math.pi * j / n_seg
            ct = math.cos(theta)
            st = math.sin(theta)

            # Gentle organic 6-lobe tortoise carapace fullness
            lobe = 1.0 + lobe_amp * math.cos(6.0 * theta)
            front_taper = 1.0 - 0.06 * max(0.0, ct) * (0.35 + 0.65 * s_val)
            rear_full = 1.0 + 0.03 * max(0.0, -ct) * (1.0 - 0.4 * s_val)

            x = rx_max * sx * lobe * front_taper * rear_full * st
            y = y_shift - ry_max * sy * lobe * front_taper * rear_full * ct
            # Subtle vaulted tortoise spine ridge along dorsal centerline
            z_arch = 0.016 * (1.0 - st * st) * s_val * (1.0 - 0.35 * max(0.0, ct))
            z = z_val + z_arch
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
        v_params.append(s_val)

    build_loft_strip_uv(bm, uv_layer, rings, UV_DOME, v_params=v_params, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], Vector((0.0, cy_base, 0.430)), cap_cursor, "dome_base", flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((0.0, cy_base + 0.028, 0.994)), cap_cursor + 1, "dome_crown", flip=False, smooth=True)

    shell_faces = bm.faces[start_f:]
    ensure_outward_winding(bm, shell_faces)
    return cap_cursor + 2


def build_hull_collar_shell(bm, uv_layer, cap_cursor):
    """
    Weathered organic-shell armored chassis & thick contoured rim collar hugging
    the base of the glowing dome tightly (zero collar gap!), with sculpted front
    pectoral prow around the spout socket and solid tortoise plastron belly.
    """
    start_f = len(bm.faces)
    n_seg = 28
    cy_hull = 0.088
    rx_base = 0.342
    ry_base = 0.408

    # Hugs dome tightly at rim lip (sx=0.95/1.01) then flares into muscular armored skirt
    stations = [
        (0.00, 0.78, 0.78, 0.470, 0.000, 0.000),  # Inner seat inside dome base
        (0.10, 0.95, 0.96, 0.515, 0.010, 0.004),  # Snug inner rim lip gripping dome
        (0.20, 1.02, 1.02, 0.520, 0.028, 0.010),  # Thick rounded shell rim cornice
        (0.32, 1.04, 1.03, 0.482, 0.044, 0.012),  # Outer collared molding
        (0.46, 1.00, 0.99, 0.415, 0.052, 0.008),  # Upper armored flank (spigot belt)
        (0.60, 0.92, 0.91, 0.340, 0.042, 0.006),  # Lower flank hull
        (0.74, 0.79, 0.79, 0.272, 0.024, 0.003),  # Plastron edge curve
        (0.87, 0.56, 0.57, 0.226, 0.008, 0.000),  # Plastron underbelly
        (0.96, 0.26, 0.28, 0.210, 0.000, 0.000),  # Belly inner ring
    ]

    rings = []
    v_params = []
    for vp, sx, sy, z_val, front_prow, rib_amp in stations:
        ring = []
        for j in range(n_seg):
            theta = 2.0 * math.pi * j / n_seg
            ct = math.cos(theta)
            st = math.sin(theta)

            prow_mask = max(0.0, ct) ** 2.1
            rib = 1.0 + rib_amp * math.cos(14.0 * theta) * (1.0 - 0.5 * prow_mask)
            # Subtle shoulder arch lift around front spout socket
            z_collar = 0.028 * prow_mask * (1.0 - abs(vp - 0.22) * 2.2)
            z_collar = max(-0.014, z_collar)

            x = rx_base * sx * rib * (1.0 - 0.05 * prow_mask) * st
            y = cy_hull - (ry_base * sy * rib + front_prow * prow_mask) * ct
            z = z_val + z_collar
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
        v_params.append(1.0 - vp)

    build_loft_strip_uv(bm, uv_layer, rings, UV_HULL, v_params=v_params, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], Vector((0.0, cy_hull, 0.465)), cap_cursor, "hull_inner", flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((0.0, cy_hull, 0.204)), cap_cursor + 1, "hull_belly", flip=False, smooth=True)

    shell_faces = bm.faces[start_f:]
    ensure_outward_winding(bm, shell_faces)
    return cap_cursor + 2


def build_front_vent_brow_shell(bm, uv_layer, cap_cursor):
    """
    Broad, integrated front shoulder collar bridge hugging the junction between
    the front of the glowing dome and the raised spout socket, sculpted with
    4 dark recessed collar vent alcoves matching `spout_tortoise.jpg`.
    """
    start_f = len(bm.faces)
    n_arc = 13
    n_prof = 8

    spine_pts = []
    for i in range(n_arc):
        u = i / float(n_arc - 1)
        ang = _lerp(-math.radians(48.0), math.radians(48.0), u)
        ca = math.cos(ang)
        sa = math.sin(ang)
        x = 0.255 * sa
        y = -0.170 - 0.160 * ca
        z = 0.492 + 0.095 * (ca ** 1.15)
        spine_pts.append(Vector((x, y, z)))

    tangents, normals, binormals = compute_bishop_frames(spine_pts, initial_forward=Vector((0.0, -1.0, 0.45)).normalized())

    rings = []
    v_params = []
    for i, pt in enumerate(spine_pts):
        u = i / float(n_arc - 1)
        taper = 0.55 + 0.45 * math.sin(math.pi * u)
        rx = 0.056 * taper
        ry = 0.036 * taper
        ring = []
        for j in range(n_prof):
            a = 2.0 * math.pi * j / n_prof
            # Flattened outer front face for crisp recessed vent windows
            c_a = math.cos(a)
            s_a = math.sin(a)
            p = pt + normals[i] * (c_a * rx) + binormals[i] * (s_a * ry)
            ring.append(bm.verts.new(p))
        rings.append(ring)
        v_params.append(u)

    build_loft_strip_uv(bm, uv_layer, rings, UV_BROW, v_params=v_params, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], spine_pts[0] - tangents[0] * 0.022, cap_cursor, "brow_cap", flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], spine_pts[-1] + tangents[-1] * 0.022, cap_cursor + 1, "brow_cap", flip=False, smooth=True)

    shell_faces = bm.faces[start_f:]
    ensure_outward_winding(bm, shell_faces)
    return cap_cursor + 2


def build_spout_neck_shell(bm, uv_layer, cap_cursor):
    """
    Expressive curved tortoise-spout neck & flared flanged octagonal dispenser
    mouth rising boldly from the front collar (-Y), with muscular collar base,
    subtle organic neck rings, and recessed emerald-lit hollow throat.
    """
    start_f = len(bm.faces)
    n_sides = 14

    ctrl_pts = [
        (0.0, -0.215, 0.425),  # Deep anchor inside hull
        (0.0, -0.340, 0.440),  # Muscular tortoise collar emergence
        (0.0, -0.422, 0.535),  # Lower chin curve sweeping forward & up
        (0.0, -0.442, 0.715),  # Graceful tall neck rise
        (0.0, -0.468, 0.890),  # Upper crook curving boldly forward
        (0.0, -0.538, 0.968),  # Flared octagonal dispenser head opening
    ]
    pts = catmull_rom_chain(ctrl_pts, samples_per_seg=2)
    tangents, normals, binormals = compute_bishop_frames(pts, initial_forward=Vector((0.0, 0.0, 1.0)))

    ctrl_r = [0.118, 0.110, 0.094, 0.074, 0.070, 0.086]
    n_pts = len(pts)

    outer_rings = []
    outer_v = []
    for i, pt in enumerate(pts):
        t = i / float(n_pts - 1)
        pos_f = t * (len(ctrl_r) - 1)
        i0 = min(len(ctrl_r) - 2, int(pos_f))
        r_base = _lerp(ctrl_r[i0], ctrl_r[i0 + 1], pos_f - i0)

        # Subtle sculpted neck collar rings (strongest near lower-mid neck)
        band = 1.0 + 0.030 * math.sin(t * 6.0 * 2.0 * np.pi) * _sstep_f(0.08, 0.22, t) * (1.0 - _sstep_f(0.75, 0.94, t))
        aspect_x = _lerp(1.06, 1.00, t)
        aspect_z = _lerp(0.95, 1.00, t)

        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            oct_mod = 1.0 + 0.034 * math.cos(8.0 * ang) * _sstep_f(0.68, 1.0, t)
            r_loc = r_base * band * oct_mod
            p = pt + normals[i] * (math.cos(ang) * r_loc * aspect_z) + binormals[i] * (math.sin(ang) * r_loc * aspect_x)
            ring.append(bm.verts.new(p))
        outer_rings.append(ring)
        outer_v.append(t * 0.85)

    # Flared hexagonal/octagonal dispenser flange lip turning cleanly inward
    tip_pt = pts[-1]
    t_tip = tangents[-1]
    n_tip = normals[-1]
    b_tip = binormals[-1]

    lip_stations = [
        (0.014, 0.098, 0.92),  # Bold flared outer nozzle rim
        (0.030, 0.096, 0.96),  # Crisp thick rim front face
        (0.030, 0.074, 1.00),  # Inner throat bevel edge (stays weathered bronze!)
    ]
    for fwd_off, r_lip, vp in lip_stations:
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            oct_mod = 1.0 + 0.036 * math.cos(8.0 * ang)
            p = tip_pt + t_tip * fwd_off + n_tip * (math.cos(ang) * r_lip * oct_mod) + b_tip * (math.sin(ang) * r_lip * oct_mod)
            ring.append(bm.verts.new(p))
        outer_rings.append(ring)
        outer_v.append(vp)

    build_loft_strip_uv(bm, uv_layer, outer_rings, UV_SPOUT_OUT, v_params=outer_v, flip_winding=False, smooth=True)

    # Recessed hollow inner throat diving deep inside the spout head (UV_SPOUT_IN)
    inner_rings = [outer_rings[-1]]
    inner_v = [1.0]
    throat_stations = [
        (0.002, 0.064, 0.66),
        (-0.048, 0.055, 0.32),
        (-0.105, 0.045, 0.00),
    ]
    for fwd_off, r_in, vp in throat_stations:
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            p = tip_pt + t_tip * fwd_off + n_tip * (math.cos(ang) * r_in) + b_tip * (math.sin(ang) * r_in)
            ring.append(bm.verts.new(p))
        inner_rings.append(ring)
        inner_v.append(vp)

    build_loft_strip_uv(bm, uv_layer, inner_rings, UV_SPOUT_IN, v_params=inner_v, flip_winding=False, smooth=True)

    add_disc_cap_uv(bm, uv_layer, outer_rings[0], pts[0] - tangents[0] * 0.035, cap_cursor, "spout_root", flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, inner_rings[-1], tip_pt - t_tip * 0.112, cap_cursor + 1, "spout_goo_plug", flip=False, smooth=True)

    shell_faces = bm.faces[start_f:]
    ensure_outward_winding(bm, shell_faces)
    spout_mouth_pos = tip_pt + t_tip * 0.025
    return cap_cursor + 2, spout_mouth_pos


def build_single_tortoise_leg(bm, uv_layer, sx, sy, uv_rect, cap_cursor):
    """
    Chunky, bold, sculptural armored tortoise leg with broad muscular shoulder,
    crisp bent knee, tapered shin, and flared pyramid-trapezoid tortoise foot pad
    planted flat on Z = 0.000, matching `spout_tortoise.jpg` and width ~0.884 m.
    """
    start_f = len(bm.faces)
    n_sides = 10

    if sy < 0:  # Front legs (bold wider stance matching gallery plate)
        ctrl_pts = [
            (sx * 0.175, -0.105, 0.335),  # Deep hip anchor inside hull
            (sx * 0.305, -0.190, 0.295),  # Heavy armored upper thigh
            (sx * 0.382, -0.252, 0.235),  # Prominent muscular bent knee
            (sx * 0.402, -0.278, 0.112),  # Sturdy sloped shin
            (sx * 0.418, -0.295, 0.034),  # Flared ankle collar
        ]
        ctrl_r = [0.088, 0.080, 0.070, 0.064, 0.082]
        foot_cx, foot_cy = sx * 0.422, -0.299
    else:  # Back legs
        ctrl_pts = [
            (sx * 0.185, 0.215, 0.335),
            (sx * 0.305, 0.298, 0.292),
            (sx * 0.376, 0.358, 0.230),
            (sx * 0.392, 0.384, 0.112),
            (sx * 0.404, 0.402, 0.034),
        ]
        ctrl_r = [0.088, 0.080, 0.070, 0.064, 0.082]
        foot_cx, foot_cy = sx * 0.408, 0.406

    pts = catmull_rom_chain(ctrl_pts, samples_per_seg=2)
    f_hint = Vector((sx * 0.72, sy * 0.69, 0.0)).normalized()
    tangents, normals, binormals = compute_bishop_frames(pts, initial_forward=f_hint)

    rings = []
    v_params = []
    n_pts = len(pts)
    for i, pt in enumerate(pts):
        t = i / float(n_pts - 1)
        pos_f = t * (len(ctrl_r) - 1)
        i0 = min(len(ctrl_r) - 2, int(pos_f))
        r_base = _lerp(ctrl_r[i0], ctrl_r[i0 + 1], pos_f - i0)

        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            # Sculpted armored 4-plane leg chamfer (bold silhouette like spout_tortoise.jpg!)
            block = 1.0 + 0.075 * math.cos(4.0 * ang)
            knee = 1.0 + 0.12 * math.exp(-((t - 0.50) / 0.13) ** 2) * max(0.0, math.cos(ang))
            r_loc = r_base * block * knee
            p = pt + normals[i] * (math.cos(ang) * r_loc) + binormals[i] * (math.sin(ang) * r_loc)
            if p.z < 0.022:
                p.z = 0.022
            ring.append(bm.verts.new(p))
        rings.append(ring)
        v_params.append(1.0 - t * 0.84)

    # Broad flared armored hoof/claw foot base resting flat at Z = 0.000
    out_dir = Vector((normals[-1].x, normals[-1].y, 0.0))
    if out_dir.length < 1e-4:
        out_dir = Vector((sx, sy, 0.0))
    out_dir.normalize()
    side_dir = Vector((-out_dir.y, out_dir.x, 0.0))
    if side_dir.dot(Vector((binormals[-1].x, binormals[-1].y, 0.0))) < 0.0:
        side_dir = -side_dir

    foot_r = 0.090
    sole_bevel_ring = []
    sole_flat_ring = []
    for j in range(n_sides):
        ang = 2.0 * math.pi * j / n_sides
        # Bold armored trapezoid hoof flare + subtle 3-toe front scallop
        hoof_sq = 1.0 + 0.08 * math.cos(4.0 * ang)
        toe_flare = 1.0 + 0.07 * max(0.0, math.cos(ang)) * (0.5 + 0.5 * math.cos(3.0 * ang))
        r_f = foot_r * hoof_sq * toe_flare
        xy_off = out_dir * (math.cos(ang) * r_f) + side_dir * (math.sin(ang) * r_f)
        sole_bevel_ring.append(bm.verts.new((foot_cx + xy_off.x, foot_cy + xy_off.y, 0.016)))
        sole_flat_ring.append(bm.verts.new((foot_cx + xy_off.x * 0.97, foot_cy + xy_off.y * 0.97, 0.000)))

    rings.append(sole_bevel_ring)
    v_params.append(0.07)
    rings.append(sole_flat_ring)
    v_params.append(0.00)

    build_loft_strip_uv(bm, uv_layer, rings, uv_rect, v_params=v_params, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], pts[0] - tangents[0] * 0.025, cap_cursor, "leg_hip", flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((foot_cx, foot_cy, 0.000)), cap_cursor + 1, "leg_sole", flip=False, smooth=False)

    shell_faces = bm.faces[start_f:]
    ensure_outward_winding(bm, shell_faces)
    return cap_cursor + 2


def build_side_spigots_and_drips(bm, uv_layer, cap_cursor):
    """
    4 proud tapered flank exhaust/drip spigot nozzles per side (8 total) +
    8 hanging glowing chartreuse goo teardrops deeply rooted in each nozzle bore,
    positioned cleanly between the front and rear legs so all 4 read unmistakably
    in Front 3/4 and Profile views, just like `spout_tortoise.jpg`.
    """
    n_spigot = 8
    n_drip = 6

    cy_hull = 0.088
    rx_hull = 0.332
    ry_hull = 0.396

    # Clustered cleanly along the open mid-flank arch between front & back legs!
    flank_angles_deg = [58.0, 76.0, 94.0, 112.0]
    drip_lengths = [0.096, 0.090, 0.082, 0.072]

    idx_flat = 0
    for side_sign in (-1.0, 1.0):
        for k, (ang_deg, drip_len) in enumerate(zip(flank_angles_deg, drip_lengths)):
            theta = math.radians(ang_deg) * side_sign
            ct = math.cos(theta)
            st = math.sin(theta)

            surf_x = rx_hull * st
            surf_y = cy_hull - ry_hull * ct
            surf_z = 0.402 - 0.008 * k

            out_xy = Vector((st / rx_hull, -ct / ry_hull, 0.0)).normalized()
            axis_dir = (out_xy * 0.90 + Vector((0.0, 0.0, -0.43))).normalized()

            start_f = len(bm.faces)
            p_root = Vector((surf_x, surf_y, surf_z)) - axis_dir * 0.055
            p_mid = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.028
            p_lip_out = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.068
            p_lip_in = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.070
            p_bore = Vector((surf_x, surf_y, surf_z)) + axis_dir * 0.036

            up_ref = Vector((0.0, 0.0, 1.0))
            u_ax = axis_dir.cross(up_ref).normalized()
            v_ax = u_ax.cross(axis_dir).normalized()

            spigot_stations = [
                (p_root, 0.048, 0.00),
                (p_mid, 0.044, 0.42),
                (p_lip_out, 0.038, 0.74),
                (p_lip_in, 0.028, 0.86),
                (p_bore, 0.024, 1.00),
            ]
            s_rings = []
            s_v = []
            for cpt, rad, vp in spigot_stations:
                ring = []
                for j in range(n_spigot):
                    a = 2.0 * math.pi * j / n_spigot
                    p = cpt + u_ax * (math.cos(a) * rad) + v_ax * (math.sin(a) * rad)
                    ring.append(bm.verts.new(p))
                s_rings.append(ring)
                s_v.append(vp)

            build_loft_strip_uv(bm, uv_layer, s_rings, UV_SPIGOTS[idx_flat], v_params=s_v, flip_winding=False, smooth=True)
            add_disc_cap_uv(bm, uv_layer, s_rings[0], p_root - axis_dir * 0.012, cap_cursor, "spigot_root", flip=True, smooth=True)
            add_disc_cap_uv(bm, uv_layer, s_rings[-1], p_bore - axis_dir * 0.004, cap_cursor + 1, "spigot_goo", flip=False, smooth=True)
            ensure_outward_winding(bm, bm.faces[start_f:])
            cap_cursor += 2

            # Hanging glowing chartreuse goo teardrop anchored deeply inside the spigot bore
            start_df = len(bm.faces)
            drip_top = p_lip_out - axis_dir * 0.014 + Vector((0.0, 0.0, -0.016))
            d_stations = [
                (0.00, 0.019),
                (0.28, 0.013),
                (0.66, 0.009),
                (0.87, 0.014),
                (1.00, 0.007),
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
            add_disc_cap_uv(bm, uv_layer, d_rings[0], drip_top + Vector((0.0, 0.0, 0.009)), cap_cursor, "drip_goo", flip=True, smooth=True)
            add_disc_cap_uv(bm, uv_layer, d_rings[-1], drip_top + Vector((0.0, 0.0, -drip_len - 0.006)), cap_cursor + 1, "drip_goo", flip=False, smooth=True)
            ensure_outward_winding(bm, bm.faces[start_df:])
            cap_cursor += 2

            idx_flat += 1

    return cap_cursor


def apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG):
    """Split vertex normals across creases > sharp_angle_deg so glTF has 0 opposing normals."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.normal_update()
    thresh = math.radians(sharp_angle_deg)
    sharp_count = 0
    for e in bm.edges:
        is_sharp = len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        e.smooth = not is_sharp
        if is_sharp:
            sharp_count += 1
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    return sharp_count


def build_spout_tortoise_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    cap_cursor = 0
    cap_cursor = build_reservoir_dome_shell(bm, uv_layer, cap_cursor)
    cap_cursor = build_hull_collar_shell(bm, uv_layer, cap_cursor)
    cap_cursor = build_front_vent_brow_shell(bm, uv_layer, cap_cursor)
    cap_cursor, raw_spout_tip = build_spout_neck_shell(bm, uv_layer, cap_cursor)

    leg_specs = [
        (-1.0, -1.0, UV_LEGS[0]),
        (+1.0, -1.0, UV_LEGS[1]),
        (-1.0, +1.0, UV_LEGS[2]),
        (+1.0, +1.0, UV_LEGS[3]),
    ]
    for sx, sy, uv_rect in leg_specs:
        cap_cursor = build_single_tortoise_leg(bm, uv_layer, sx, sy, uv_rect, cap_cursor)

    cap_cursor = build_side_spigots_and_drips(bm, uv_layer, cap_cursor)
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

    bm.normal_update()
    mesh = bpy.data.meshes.new("spout_tortoise_mesh")
    bm.to_mesh(mesh)
    bm.free()

    sharp_edges = apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG)
    print(f"  Built mesh: {len(mesh.vertices)} verts, {len(mesh.polygons)} tris, {sharp_edges} sharp creases (> {SHARP_ANGLE_DEG} deg)")

    obj = bpy.data.objects.new("spout_tortoise", mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = "spout_tortoise"
    obj["study"] = "neon-batch-3"
    return obj, norm_spout_tip


# ==============================================================================
# 3. PAINTERLY 4x 1024x1024 PBR TEXTURES (ALBEDO + ORM + NORMAL + EMISSIVE)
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


def voronoi_veins(lu, lv, sites, wrap_u=True):
    """Smooth cellular Voronoi edge distance for organic carapace suture seams."""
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
    Painterly, organic 4x 1024x1024 PBR textures faithful to `casting/refs/spout_tortoise.jpg`:
      - Translucent mossy olive-amber crown + glowing emerald-chartreuse bubbly liquid
        dome with organic irregular carapace suture veins & luminous swirling wave crest!
      - Rich weathered terracotta-wood / mossy-bronze armored collar with sculpted
        organic mottled veining, rivets, scalloped rim cornice — ZERO stripes/checkerboard!
      - Weathered mottled tortoise-neck scales with organic ring relief & deep emerald throat!
      - Armored weathered-hide tortoise legs with dark olive-umber hooves!
      - Glossy glowing chartreuse-emerald spigot pools & hanging droplets!
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    xs = (np.arange(W, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(H, dtype=np.float32) + 0.5) / H
    u, v = np.meshgrid(xs, ys)

    n_macro = fbm_2d(H, W, scales=(6, 12, 24, 48), weights=(0.34, 0.30, 0.22, 0.14), seed=101)
    n_med = fbm_2d(H, W, scales=(12, 24, 48, 96), weights=(0.28, 0.30, 0.26, 0.16), seed=202)
    n_fine = fbm_2d(H, W, scales=(32, 64, 128, 256), weights=(0.24, 0.30, 0.26, 0.20), seed=303)
    n_vein = fbm_2d(H, W, scales=(8, 16, 32, 64), weights=(0.25, 0.32, 0.25, 0.18), seed=404)
    n_mottle = fbm_2d(H, W, scales=(10, 20, 40, 80), weights=(0.30, 0.30, 0.25, 0.15), seed=505)

    # Neutral weathered terracotta-bronze bleed background
    albedo = np.zeros((H, W, 3), dtype=np.float32)
    albedo[:, :, 0] = 0.44 + 0.06 * n_macro
    albedo[:, :, 1] = 0.31 + 0.05 * n_macro
    albedo[:, :, 2] = 0.19 + 0.04 * n_macro

    ao = np.full((H, W), 0.90, dtype=np.float32)
    rough = np.full((H, W), 0.68, dtype=np.float32)
    metal = np.full((H, W), 0.04, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    height = np.zeros((H, W), dtype=np.float32)

    def region_mask(rect, pad=0.008):
        u0, u1, v0, v1 = rect
        return (u >= u0 - pad) & (u <= u1 + pad) & (v >= v0 - pad) & (v <= v1 + pad)

    # --------------------------------------------------------------------------
    # 1. LUMINOUS EMERALD-CHARTREUSE BUBBLY ALCHEMICAL RESERVOIR DOME (UV_DOME)
    # --------------------------------------------------------------------------
    mD = region_mask(UV_DOME, pad=0.010)
    du0, du1, dv0, dv1 = UV_DOME
    dlu = np.clip((u - du0) / (du1 - du0), 0.0, 1.0)
    dlv = np.clip((v - dv0) / (dv1 - dv0), 0.0, 1.0)

    # Irregular organic tortoise carapace scutes (warped gently by multi-scale noise!)
    dome_sites = [
        (0.06, 0.22, 1.75, 1.15), (0.23, 0.25, 1.80, 1.10), (0.41, 0.21, 1.70, 1.15),
        (0.58, 0.24, 1.75, 1.12), (0.74, 0.20, 1.80, 1.15), (0.91, 0.23, 1.75, 1.10),
        (0.01, 0.56, 1.65, 1.08), (0.17, 0.53, 1.70, 1.12), (0.35, 0.58, 1.65, 1.08),
        (0.52, 0.54, 1.70, 1.10), (0.69, 0.57, 1.65, 1.10), (0.85, 0.53, 1.70, 1.08),
        (0.16, 0.85, 1.25, 1.05), (0.50, 0.86, 1.20, 1.05), (0.82, 0.84, 1.25, 1.05),
    ]
    edge_d, cell_d, cell_id = voronoi_veins(
        dlu + 0.036 * (n_vein - 0.5) + 0.012 * (n_fine - 0.5),
        dlv + 0.036 * (n_macro - 0.5) + 0.012 * (n_fine - 0.5),
        dome_sites,
        wrap_u=True,
    )
    # Finer, painterly organic reddish-brown carapace suture veins (NOT thick cartoon lines!)
    vein_core = _smoothstep(0.019, 0.004, edge_d) * (0.78 + 0.22 * n_med)
    vein_halo = _smoothstep(0.065, 0.012, edge_d) * (0.65 + 0.35 * n_macro)

    # Sinuous swirling luminous chartreuse liquid meniscus wave around mid-dome (dlv ~ 0.42)
    wave_center = (
        0.41
        + 0.062 * np.sin(dlu * 4.0 * np.pi + 0.4)
        + 0.036 * np.cos(dlu * 10.0 * np.pi - 0.5)
        + 0.022 * np.sin(dlu * 18.0 * np.pi + 1.1)
        + 0.032 * (n_med - 0.5)
    )
    liquid_mask = _smoothstep(wave_center + 0.16, wave_center - 0.05, dlv)
    meniscus_band = np.exp(-((dlv - wave_center) / 0.058) ** 2)
    swirl = 0.5 + 0.5 * np.sin(dlu * 14.0 * np.pi + dlv * 16.0 + 4.0 * n_med)
    meniscus_glow = meniscus_band * (0.64 + 0.36 * swirl)

    # Rich translucent weathered olive-amber carapace crown (#6D5F24 -> #918032 with reddish mottling)
    mottle_warm = _smoothstep(0.45, 0.78, n_mottle)
    crown_r = 0.42 + 0.13 * n_macro + 0.06 * mottle_warm + 0.04 * np.sin(cell_id * 1.7)
    crown_g = 0.40 + 0.12 * n_macro - 0.04 * mottle_warm + 0.04 * np.cos(cell_id * 2.1)
    crown_b = 0.13 + 0.05 * n_med

    # Deep emerald-chartreuse internal alchemical liquid (#49C416 -> #8FF228 -> #CAFF5C)
    depth_v = _smoothstep(0.02, 0.44, dlv)
    liq_r = 0.26 + 0.22 * depth_v + 0.14 * n_med + 0.28 * meniscus_glow
    liq_g = 0.66 + 0.20 * depth_v + 0.14 * n_med + 0.14 * meniscus_glow
    liq_b = 0.06 + 0.06 * depth_v + 0.06 * n_fine + 0.18 * meniscus_glow

    dom_r = crown_r * (1.0 - liquid_mask) + liq_r * liquid_mask
    dom_g = crown_g * (1.0 - liquid_mask) + liq_g * liquid_mask
    dom_b = crown_b * (1.0 - liquid_mask) + liq_b * liquid_mask

    # Crisp swirling effervescent bubbles inside the luminous liquid belly
    rng_b = np.random.default_rng(888)
    bubble_spec = np.zeros_like(dlu)
    bubble_ring = np.zeros_like(dlu)
    bubble_bump = np.zeros_like(dlu)
    for _ in range(95):
        bu = float(rng_b.uniform(0.0, 1.0))
        bv = float(rng_b.uniform(0.05, 0.56))
        br = float(rng_b.uniform(0.008, 0.026))
        du_b = ((dlu - bu + 0.5) % 1.0) - 0.5
        dv_b = (dlv - bv) * 0.68
        dist_b = np.sqrt(du_b ** 2 + dv_b ** 2) / br
        b_fill = np.clip(1.0 - dist_b, 0.0, 1.0) ** 1.3
        b_edge = np.exp(-((dist_b - 0.88) / 0.16) ** 2)
        du_h = ((dlu - (bu - 0.24 * br) + 0.5) % 1.0) - 0.5
        dv_h = (dlv - (bv + 0.26 * br)) * 0.68
        b_hi = np.clip(1.0 - np.sqrt(du_h ** 2 + dv_h ** 2) / (0.34 * br), 0.0, 1.0) ** 1.8

        bubble_spec = np.maximum(bubble_spec, 0.35 * b_fill + 0.90 * b_hi)
        bubble_ring = np.maximum(bubble_ring, b_edge)
        bubble_bump = np.maximum(bubble_bump, 0.18 * np.clip(1.0 - dist_b * dist_b, 0.0, 1.0))

    b_mask = _smoothstep(0.64, 0.42, dlv)
    dom_r = np.clip(dom_r * (1.0 - 0.26 * bubble_ring * b_mask) + 0.32 * bubble_spec * b_mask, 0.0, 1.0)
    dom_g = np.clip(dom_g * (1.0 - 0.16 * bubble_ring * b_mask) + 0.28 * bubble_spec * b_mask, 0.0, 1.0)
    dom_b = np.clip(dom_b * (1.0 - 0.20 * bubble_ring * b_mask) + 0.24 * bubble_spec * b_mask, 0.0, 1.0)

    # Organic warm reddish-umber carapace suture seams + soft mossy-umber shadow borders
    vein_r, vein_g, vein_b = 0.31, 0.14, 0.08
    dom_r = dom_r * (1.0 - 0.34 * vein_halo) + vein_r * (0.34 * vein_halo)
    dom_g = dom_g * (1.0 - 0.38 * vein_halo) + vein_g * (0.38 * vein_halo)
    dom_b = dom_b * (1.0 - 0.30 * vein_halo) + vein_b * (0.30 * vein_halo)

    dom_r = dom_r * (1.0 - 0.78 * vein_core) + vein_r * (0.78 * vein_core)
    dom_g = dom_g * (1.0 - 0.80 * vein_core) + vein_g * (0.80 * vein_core)
    dom_b = dom_b * (1.0 - 0.74 * vein_core) + vein_b * (0.74 * vein_core)

    # Subtle contact shading where dome meets the collar rim
    rim_shadow = _smoothstep(0.01, 0.14, dlv)
    albedo[mD, 0] = np.clip(dom_r * (0.64 + 0.36 * rim_shadow), 0.0, 1.0)[mD]
    albedo[mD, 1] = np.clip(dom_g * (0.68 + 0.32 * rim_shadow), 0.0, 1.0)[mD]
    albedo[mD, 2] = np.clip(dom_b * (0.64 + 0.36 * rim_shadow), 0.0, 1.0)[mD]

    # Wet glossy glass/membrane reservoir roughness (~0.17 on liquid, ~0.28 on crown scutes)
    dome_rough = (
        0.17 * liquid_mask
        + 0.28 * (1.0 - liquid_mask)
        - 0.04 * bubble_spec * b_mask
        + 0.30 * vein_core
        + 0.04 * n_fine
    )
    rough[mD] = np.clip(dome_rough, 0.13, 0.58)[mD]
    ao[mD] = np.clip(0.84 + 0.16 * rim_shadow - 0.20 * vein_core, 0.56, 1.0)[mD]
    metal[mD] = 0.02

    # Balanced internal luminous emerald-chartreuse glow (vivid meniscus wave & bubbles, warm crown)
    em_base = (
        0.09
        + 0.36 * liquid_mask * (0.55 + 0.45 * depth_v)
        + 0.52 * meniscus_glow
        + 0.30 * bubble_spec * b_mask
    ) * (1.0 - 0.82 * vein_core) * (0.52 + 0.48 * rim_shadow)
    emissive[mD, 0] = np.clip(em_base * 0.44, 0.0, 0.82)[mD]
    emissive[mD, 1] = np.clip(em_base * 0.94, 0.0, 1.00)[mD]
    emissive[mD, 2] = np.clip(em_base * 0.09, 0.0, 0.36)[mD]

    dome_h = 0.24 * (1.0 - vein_core) - 0.16 * vein_halo + bubble_bump * b_mask + 0.04 * n_med
    height[mD] = dome_h[mD]

    # --------------------------------------------------------------------------
    # 2. WEATHERED ORGANIC-SHELL ARMORED COLLAR & HULL CHASSIS (UV_HULL)
    # Rich mossy-bronze / weathered terracotta-wood (#6B4A2F -> #8F6240) with
    # organic carved bone-ribbed texture, mottled reddish-umber crevices, riveted
    # cornice trim, subtle moss patina — ZERO uniform stripes or checkerboard!
    # --------------------------------------------------------------------------
    mH = region_mask(UV_HULL, pad=0.010)
    hu0, hu1, hv0, hv1 = UV_HULL
    hlu = np.clip((u - hu0) / (hu1 - hu0), 0.0, 1.0)
    hlv = np.clip((v - hv0) / (hv1 - hv0), 0.0, 1.0)

    # Organic weathered bone-armor mottling + subtle sculpted rib ridges (NOT bold dark stripes!)
    warp_u = hlu + 0.018 * (n_med - 0.5)
    rib_wave = 0.5 + 0.5 * np.cos(14.0 * 2.0 * np.pi * warp_u)
    rib_groove = _smoothstep(0.24, 0.02, rib_wave) * _smoothstep(0.28, 0.58, hlv) * _smoothstep(0.92, 0.72, hlv)

    # Upper collar cornice molding & scalloped bronze-terracotta trim bead
    cornice_band = np.exp(-((hlv - 0.82) / 0.085) ** 2)
    scallop_y = 0.77 + 0.042 * np.abs(np.sin(10.0 * np.pi * hlu))
    scallop_ridge = np.exp(-((hlv - scallop_y) / 0.018) ** 2)
    under_cornice_ao = np.exp(-((hlv - 0.69) / 0.045) ** 2)

    # Organic reddish-umber weathered veining & subtle mossy-olive patina
    vein_web = _smoothstep(0.56, 0.82, n_vein) * (0.45 + 0.55 * n_fine)
    moss_patina = _smoothstep(0.58, 0.82, n_macro) * _smoothstep(0.45, 0.88, hlv)
    belly_ao = _smoothstep(0.05, 0.40, hlv)

    # Rich weathered terracotta-wood / bronze base (#6B4A2F -> #8F6240)
    h_r = 0.46 + 0.14 * n_macro + 0.08 * n_fine + 0.11 * cornice_band + 0.10 * scallop_ridge - 0.13 * rib_groove - 0.12 * under_cornice_ao - 0.12 * vein_web
    h_g = 0.33 + 0.10 * n_macro + 0.06 * n_fine + 0.08 * cornice_band + 0.08 * scallop_ridge - 0.10 * rib_groove - 0.10 * under_cornice_ao - 0.14 * vein_web
    h_b = 0.21 + 0.06 * n_macro + 0.04 * n_fine + 0.05 * cornice_band + 0.05 * scallop_ridge - 0.07 * rib_groove - 0.07 * under_cornice_ao - 0.10 * vein_web

    # Mossy-olive weathered accents nestled around collar rim & crevices
    h_r = h_r * (1.0 - 0.38 * moss_patina) + 0.34 * (0.38 * moss_patina)
    h_g = h_g * (1.0 - 0.38 * moss_patina) + 0.43 * (0.38 * moss_patina)
    h_b = h_b * (1.0 - 0.38 * moss_patina) + 0.18 * (0.38 * moss_patina)

    # Subtle bronze rivet studs along upper collar molding
    rivet_bump = np.zeros_like(hlu)
    for rk in range(16):
        ru = (rk + 0.5) / 16.0
        du_r = ((hlu - ru + 0.5) % 1.0) - 0.5
        dv_r = (hlv - 0.82) * 0.50
        dr = np.sqrt(du_r ** 2 + dv_r ** 2)
        rivet_bump = np.maximum(rivet_bump, _smoothstep(0.012, 0.003, dr))

    h_r = np.clip(h_r + 0.11 * rivet_bump, 0.0, 1.0)
    h_g = np.clip(h_g + 0.08 * rivet_bump, 0.0, 1.0)
    h_b = np.clip(h_b + 0.05 * rivet_bump, 0.0, 1.0)

    albedo[mH, 0] = np.clip(h_r * (0.66 + 0.34 * belly_ao), 0.0, 1.0)[mH]
    albedo[mH, 1] = np.clip(h_g * (0.66 + 0.34 * belly_ao), 0.0, 1.0)[mH]
    albedo[mH, 2] = np.clip(h_b * (0.66 + 0.34 * belly_ao), 0.0, 1.0)[mH]
    ao[mH] = np.clip(0.60 + 0.34 * belly_ao - 0.16 * rib_groove - 0.14 * under_cornice_ao + 0.08 * cornice_band, 0.45, 1.0)[mH]
    rough[mH] = np.clip(0.70 - 0.12 * cornice_band - 0.16 * rivet_bump + 0.10 * rib_groove + 0.06 * n_fine, 0.42, 0.88)[mH]
    metal[mH] = np.clip(0.06 + 0.26 * rivet_bump + 0.08 * scallop_ridge, 0.04, 0.38)[mH]
    height[mH] = (0.10 * rib_wave + 0.18 * cornice_band + 0.14 * scallop_ridge + 0.20 * rivet_bump - 0.12 * rib_groove - 0.10 * vein_web + 0.05 * n_med)[mH]

    # Gentle emerald bounce along top inner lip right under glowing dome
    rim_bounce = _smoothstep(0.88, 0.99, hlv)
    emissive[mH, 0] = (0.04 * rim_bounce)[mH]
    emissive[mH, 1] = (0.10 * rim_bounce)[mH]
    emissive[mH, 2] = (0.01 * rim_bounce)[mH]

    # --------------------------------------------------------------------------
    # 3. FRONT VENT COLLAR BROW ARCH (UV_BROW) — 4 RECESSED DARK VENT ALCOVES
    # --------------------------------------------------------------------------
    mB = region_mask(UV_BROW, pad=0.008)
    bu0, bu1, bv0, bv1 = UV_BROW
    blu = np.clip((u - bu0) / (bu1 - bu0), 0.0, 1.0)
    blv = np.clip((v - bv0) / (bv1 - bv0), 0.0, 1.0)

    vent_mask = np.zeros_like(blu)
    for vk in range(4):
        vc = 0.22 + vk * 0.186
        v_band = _smoothstep(0.056, 0.032, np.abs(blv - vc))
        # Crisp rectangular recessed bay framed inside the front-upper slope (blu ~ 0.02..0.18)
        u_band = _smoothstep(0.16, 0.09, np.abs(blu - 0.10))
        vent_mask = np.maximum(vent_mask, v_band * u_band)

    br_r = (0.47 + 0.09 * n_macro - 0.07 * n_vein) * (1.0 - 0.72 * vent_mask) + 0.11 * (0.72 * vent_mask)
    br_g = (0.33 + 0.07 * n_macro - 0.09 * n_vein) * (1.0 - 0.74 * vent_mask) + 0.07 * (0.74 * vent_mask)
    br_b = (0.21 + 0.05 * n_macro - 0.07 * n_vein) * (1.0 - 0.72 * vent_mask) + 0.04 * (0.72 * vent_mask)
    albedo[mB, 0] = np.clip(br_r, 0.0, 1.0)[mB]
    albedo[mB, 1] = np.clip(br_g, 0.0, 1.0)[mB]
    albedo[mB, 2] = np.clip(br_b, 0.0, 1.0)[mB]
    ao[mB] = np.clip(0.88 - 0.55 * vent_mask, 0.30, 1.0)[mB]
    rough[mB] = np.clip(0.68 + 0.22 * vent_mask, 0.55, 0.92)[mB]
    metal[mB] = 0.08
    height[mB] = (0.14 - 0.36 * vent_mask + 0.04 * n_med)[mB]

    # --------------------------------------------------------------------------
    # 4. RAISED CURVED TORTOISE-SPOUT NECK & FLANGED MOUTH (UV_SPOUT_OUT / IN)
    # Organic weathered bone-terracotta neck scales with warm reddish-umber
    # veining & subtle banded neck collar ridges (NO harsh zebra stripes!)
    # --------------------------------------------------------------------------
    mSO = region_mask(UV_SPOUT_OUT, pad=0.008)
    su0, su1, sv0, sv1 = UV_SPOUT_OUT
    slu = np.clip((u - su0) / (su1 - su0), 0.0, 1.0)
    slv = np.clip((v - sv0) / (sv1 - sv0), 0.0, 1.0)  # 0 = collar root, 1 = inner lip edge

    # Subtle organic banded collar creases (stronger near base, organic weathered mottled bone higher up!)
    collar_zone = _smoothstep(0.62, 0.12, slv)
    band_wave = 0.5 + 0.5 * np.sin((slv + 0.015 * (n_med - 0.5)) * 6.0 * 2.0 * np.pi)
    band_crease = _smoothstep(0.22, 0.02, band_wave) * (0.35 + 0.65 * collar_zone) * _smoothstep(0.90, 0.78, slv)
    long_scale = 0.5 + 0.5 * np.cos(8.0 * 2.0 * np.pi * slu)
    lip_flange = _smoothstep(0.84, 0.94, slv)

    # Organic burnt-sienna / weathered umber mottling across the upper neck (matching spout_tortoise.jpg!)
    neck_vein = _smoothstep(0.46, 0.78, n_vein) * (0.55 + 0.45 * n_fine)
    moss_tint = _smoothstep(0.62, 0.85, n_macro) * 0.25

    sp_r = 0.54 + 0.11 * n_macro - 0.16 * neck_vein + 0.05 * long_scale - 0.15 * band_crease + 0.07 * lip_flange
    sp_g = 0.43 + 0.09 * n_macro - 0.22 * neck_vein + 0.04 * long_scale - 0.13 * band_crease + 0.04 * lip_flange + 0.06 * moss_tint
    sp_b = 0.28 + 0.05 * n_macro - 0.17 * neck_vein + 0.02 * long_scale - 0.09 * band_crease + 0.02 * lip_flange

    # Keep the entire flanged outer & front rim weathered terracotta-bronze (only tiny slime trace at slv > 0.985)
    rim_slime = _smoothstep(0.980, 1.000, slv)
    sp_r = sp_r * (1.0 - 0.45 * rim_slime) + 0.36 * (0.45 * rim_slime)
    sp_g = sp_g * (1.0 - 0.45 * rim_slime) + 0.68 * (0.45 * rim_slime)
    sp_b = sp_b * (1.0 - 0.45 * rim_slime) + 0.10 * (0.45 * rim_slime)

    albedo[mSO, 0] = np.clip(sp_r, 0.0, 1.0)[mSO]
    albedo[mSO, 1] = np.clip(sp_g, 0.0, 1.0)[mSO]
    albedo[mSO, 2] = np.clip(sp_b, 0.0, 1.0)[mSO]
    ao[mSO] = np.clip(0.88 - 0.22 * band_crease - 0.12 * neck_vein + 0.06 * lip_flange, 0.52, 1.0)[mSO]
    rough[mSO] = np.clip(0.68 - 0.10 * lip_flange + 0.10 * band_crease + 0.06 * n_fine, 0.44, 0.88)[mSO]
    metal[mSO] = np.clip(0.05 + 0.14 * lip_flange, 0.04, 0.22)[mSO]
    height[mSO] = (0.14 * band_wave + 0.08 * long_scale - 0.14 * band_crease - 0.10 * neck_vein + 0.12 * lip_flange + 0.04 * n_med)[mSO]
    emissive[mSO, 0] = (0.08 * rim_slime)[mSO]
    emissive[mSO, 1] = (0.20 * rim_slime)[mSO]
    emissive[mSO, 2] = (0.02 * rim_slime)[mSO]

    # Hollow Spout Interior Throat (UV_SPOUT_IN) — deep shadowed mossy-emerald glowing core!
    mSI = region_mask(UV_SPOUT_IN, pad=0.008)
    siu0, siu1, siv0, siv1 = UV_SPOUT_IN
    silv = np.clip((v - siv0) / (siv1 - siv0), 0.0, 1.0)
    # Deeper shadow near outer throat opening, rich glowing emerald deeper inside!
    inner_glow = _smoothstep(0.95, 0.15, silv)
    albedo[mSI, 0] = np.clip(0.24 + 0.18 * inner_glow + 0.08 * n_med, 0.0, 1.0)[mSI]
    albedo[mSI, 1] = np.clip(0.46 + 0.34 * inner_glow + 0.10 * n_med, 0.0, 1.0)[mSI]
    albedo[mSI, 2] = np.clip(0.06 + 0.05 * inner_glow + 0.04 * n_fine, 0.0, 1.0)[mSI]
    ao[mSI] = np.clip(0.48 + 0.38 * silv, 0.42, 0.90)[mSI]
    rough[mSI] = 0.22
    metal[mSI] = 0.02
    emissive[mSI, 0] = (0.12 + 0.18 * inner_glow)[mSI]
    emissive[mSI, 1] = (0.32 + 0.44 * inner_glow)[mSI]
    emissive[mSI, 2] = (0.03 + 0.04 * inner_glow)[mSI]
    height[mSI] = (0.06 * n_med)[mSI]

    # --------------------------------------------------------------------------
    # 5. FOUR CHUNKY ARMORED TORTOISE LEGS (UV_LEGS)
    # Weathered olive-tan & terracotta-umber hide with organic mottling, armored
    # plane shading, knee creases, and dark bronze-olive hoof feet!
    # --------------------------------------------------------------------------
    for lrect in UV_LEGS:
        mL = region_mask(lrect, pad=0.006)
        lu0, lu1, lv0, lv1 = lrect
        llu = np.clip((u - lu0) / (lu1 - lu0), 0.0, 1.0)
        llv = np.clip((v - lv0) / (lv1 - lv0), 0.0, 1.0)

        leg_ridge = 0.5 + 0.5 * np.cos(4.0 * 2.0 * np.pi * llu)
        knee_crease = np.exp(-((llv - 0.54) / 0.055) ** 2)
        foot_band = _smoothstep(0.24, 0.08, llv)
        hip_ao = _smoothstep(1.00, 0.78, llv)
        # Organic reddish-brown mottled armor patina matching spout_tortoise.jpg legs!
        red_vein = _smoothstep(0.46, 0.78, n_vein) * (0.55 + 0.45 * n_fine)
        olive_moss = _smoothstep(0.56, 0.82, n_macro) * 0.28

        lr = 0.50 + 0.10 * n_macro - 0.12 * red_vein + 0.06 * leg_ridge - 0.11 * knee_crease - 0.18 * foot_band
        lg = 0.41 + 0.08 * n_macro - 0.19 * red_vein + 0.05 * leg_ridge - 0.10 * knee_crease - 0.13 * foot_band + 0.06 * olive_moss
        lb = 0.26 + 0.05 * n_macro - 0.15 * red_vein + 0.03 * leg_ridge - 0.07 * knee_crease - 0.10 * foot_band

        albedo[mL, 0] = np.clip(lr * (0.72 + 0.28 * hip_ao), 0.0, 1.0)[mL]
        albedo[mL, 1] = np.clip(lg * (0.72 + 0.28 * hip_ao), 0.0, 1.0)[mL]
        albedo[mL, 2] = np.clip(lb * (0.72 + 0.28 * hip_ao), 0.0, 1.0)[mL]
        ao[mL] = np.clip(0.68 + 0.26 * hip_ao - 0.18 * knee_crease - 0.12 * foot_band - 0.08 * red_vein, 0.44, 1.0)[mL]
        rough[mL] = np.clip(0.72 - 0.08 * foot_band + 0.08 * n_fine, 0.54, 0.88)[mL]
        metal[mL] = 0.04
        height[mL] = (0.11 * leg_ridge - 0.15 * knee_crease - 0.08 * red_vein + 0.06 * n_med)[mL]

    # --------------------------------------------------------------------------
    # 6. 8 FLANK SPIGOT NOZZLES (UV_SPIGOTS) & 8 HANGING GOO DRIPS (UV_DRIPS)
    # --------------------------------------------------------------------------
    for srect in UV_SPIGOTS:
        mS = region_mask(srect, pad=0.005)
        su0, su1, sv0, sv1 = srect
        slv = np.clip((v - sv0) / (sv1 - sv0), 0.0, 1.0)

        goo_zone = _smoothstep(0.78, 0.89, slv)
        lip_ring = np.exp(-((slv - 0.74) / 0.07) ** 2)
        root_ao = _smoothstep(0.05, 0.35, slv)

        sr = (0.50 + 0.09 * n_med - 0.08 * n_vein + 0.08 * lip_ring) * (1.0 - goo_zone) + 0.42 * goo_zone
        sg = (0.37 + 0.07 * n_med - 0.10 * n_vein + 0.06 * lip_ring) * (1.0 - goo_zone) + 0.88 * goo_zone
        sb = (0.23 + 0.04 * n_med - 0.08 * n_vein + 0.03 * lip_ring) * (1.0 - goo_zone) + 0.10 * goo_zone

        albedo[mS, 0] = np.clip(sr * (0.72 + 0.28 * root_ao), 0.0, 1.0)[mS]
        albedo[mS, 1] = np.clip(sg * (0.72 + 0.28 * root_ao), 0.0, 1.0)[mS]
        albedo[mS, 2] = np.clip(sb * (0.72 + 0.28 * root_ao), 0.0, 1.0)[mS]
        ao[mS] = np.clip(0.68 + 0.28 * root_ao, 0.58, 1.0)[mS]
        rough[mS] = np.clip(0.64 * (1.0 - goo_zone) + 0.16 * goo_zone, 0.14, 0.80)[mS]
        metal[mS] = np.clip(0.14 * (1.0 - goo_zone), 0.02, 0.20)[mS]
        emissive[mS, 0] = (0.30 * goo_zone)[mS]
        emissive[mS, 1] = (0.78 * goo_zone)[mS]
        emissive[mS, 2] = (0.07 * goo_zone)[mS]
        height[mS] = (0.12 * lip_ring + 0.04 * n_med)[mS]

    for drect in UV_DRIPS:
        mDr = region_mask(drect, pad=0.005)
        du0, du1, dv0, dv1 = drect
        dlv = np.clip((v - dv0) / (dv1 - dv0), 0.0, 1.0)
        tip_bright = _smoothstep(0.65, 0.12, dlv)
        albedo[mDr, 0] = np.clip(0.42 + 0.22 * tip_bright + 0.08 * n_med, 0.0, 1.0)[mDr]
        albedo[mDr, 1] = np.clip(0.86 + 0.12 * tip_bright + 0.04 * n_med, 0.0, 1.0)[mDr]
        albedo[mDr, 2] = np.clip(0.09 + 0.10 * tip_bright, 0.0, 1.0)[mDr]
        ao[mDr] = 0.96
        rough[mDr] = 0.15
        metal[mDr] = 0.02
        emissive[mDr, 0] = np.clip(0.28 + 0.18 * tip_bright, 0.0, 0.72)[mDr]
        emissive[mDr, 1] = np.clip(0.74 + 0.22 * tip_bright, 0.0, 1.00)[mDr]
        emissive[mDr, 2] = np.clip(0.05 + 0.07 * tip_bright, 0.0, 0.28)[mDr]
        height[mDr] = (0.08 * n_med)[mDr]

    # --------------------------------------------------------------------------
    # 7. DEDICATED CIRCULAR CAP PADS (48 PADS, MATCHED BY ROLE)
    # --------------------------------------------------------------------------
    for idx, (cx, cy, r) in enumerate(CAP_PADS):
        role = CAP_ROLES.get(idx, "hull_belly")
        d = np.sqrt((u - cx) ** 2 + (v - cy) ** 2)
        mc = d <= (r + 0.005)
        if role == "dome_crown":
            albedo[mc, 0] = 0.48
            albedo[mc, 1] = 0.45
            albedo[mc, 2] = 0.15
            rough[mc] = 0.27
            ao[mc] = 0.96
            emissive[mc, 0] = 0.05
            emissive[mc, 1] = 0.11
            emissive[mc, 2] = 0.01
        elif role == "dome_base":
            albedo[mc, 0] = 0.30
            albedo[mc, 1] = 0.58
            albedo[mc, 2] = 0.08
            rough[mc] = 0.20
            ao[mc] = 0.72
        elif role == "spout_goo_plug":
            albedo[mc, 0] = 0.38
            albedo[mc, 1] = 0.76
            albedo[mc, 2] = 0.09
            rough[mc] = 0.18
            ao[mc] = 0.85
            emissive[mc, 0] = 0.26
            emissive[mc, 1] = 0.68
            emissive[mc, 2] = 0.06
        elif role in ("spigot_goo", "drip_goo"):
            albedo[mc, 0] = 0.44
            albedo[mc, 1] = 0.88
            albedo[mc, 2] = 0.10
            rough[mc] = 0.15
            ao[mc] = 0.95
            emissive[mc, 0] = 0.30
            emissive[mc, 1] = 0.76
            emissive[mc, 2] = 0.07
        elif role == "leg_sole":
            albedo[mc, 0] = 0.27
            albedo[mc, 1] = 0.22
            albedo[mc, 2] = 0.13
            rough[mc] = 0.74
            ao[mc] = 0.60
        else:
            albedo[mc, 0] = 0.34
            albedo[mc, 1] = 0.23
            albedo[mc, 2] = 0.14
            rough[mc] = 0.76
            ao[mc] = 0.68

    # Tangent-space normal map from combined height field
    h_img = Image.fromarray(np.clip((height + 0.5) * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_smooth = np.asarray(h_img.filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float32) / 255.0
    gx = np.gradient(h_smooth, axis=1) * 4.8
    gy = np.gradient(h_smooth, axis=0) * 4.8
    nx = -gx
    ny = gy
    nz = np.ones_like(nx)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen
    normal_rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    albedo_path = TEX_DIR / "spout_tortoise_b3_albedo.png"
    orm_path = TEX_DIR / "spout_tortoise_b3_orm.png"
    normal_path = TEX_DIR / "spout_tortoise_b3_normal.png"
    emissive_path = TEX_DIR / "spout_tortoise_b3_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm = np.stack([np.clip(ao, 0, 1), np.clip(rough, 0, 1), np.clip(metal, 0, 1)], axis=-1)
    Image.fromarray(np.clip(orm * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 4. PBR MATERIAL ASSIGNMENT (M_SpoutTortoise_B3 — 4 EMBEDDED 1024x1024 PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_SpoutTortoise_B3")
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
    nrm_node.inputs["Strength"].default_value = 0.78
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
# 5. MANDATORY ZERO-DEFECT TECHNICAL GATES (EXACT UV + RAW GLTF NORMALS)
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

    opposing_normal_faces = int(np.sum(dot_raw <= 0.0))
    opposing_any_corner_faces = int(np.sum(min_corner_dot <= 0.0))

    assert opposing_normal_faces == 0, f"opposing_normal_faces={opposing_normal_faces}"
    assert opposing_any_corner_faces == 0, f"opposing_any_corner_faces={opposing_any_corner_faces}"

    return {
        "opposing_normal_faces": opposing_normal_faces,
        "opposing_any_corner_faces": opposing_any_corner_faces,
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
    assert extras_study == "neon-batch-3", f"Wrong study extra: {extras_study}"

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

    shell_boxes = []
    for comp in welded_comps:
        pts = np.array([list(obj.matrix_world @ v.co) for v in comp], dtype=np.float64)
        shell_boxes.append((pts.min(axis=0), pts.max(axis=0)))
    adj_s = {i: set() for i in range(len(shell_boxes))}
    for i in range(len(shell_boxes)):
        for j in range(i + 1, len(shell_boxes)):
            gap = np.maximum(0.0, np.maximum(shell_boxes[i][0] - shell_boxes[j][1], shell_boxes[j][0] - shell_boxes[i][1]))
            if float(np.linalg.norm(gap)) <= 0.005:
                adj_s[i].add(j)
                adj_s[j].add(i)
    main_idx = int(np.argmax([len(c) for c in welded_comps]))
    reached = {main_idx}
    q = [main_idx]
    while q:
        u_i = q.pop()
        for w_i in adj_s[u_i]:
            if w_i not in reached:
                reached.add(w_i)
                q.append(w_i)
    floating_shells = len(shell_boxes) - len(reached)

    bm_raw.free()

    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert dup_faces == 0, f"duplicate_faces={dup_faces}"
    assert floating_shells == 0, f"floating_shells={floating_shells}"
    assert exact_uv_intersections == 0, f"exact_uv_intersections={exact_uv_intersections} (max_area={max_overlap_area})"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"

    return {
        "asset": "spout_tortoise_b3 (Galltank)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "embedded_images": raw_audit["embedded_images"],
        "source_measured_from": "reimported_spout_tortoise_b3.glb",
        "triangles": n_tris,
        "raw_gltf_vertices": raw_gltf_vertices,
        "position_welded_vertices": position_welded_vertices,
        "raw_components": raw_components,
        "position_welded_shells": position_welded_shells,
        "floating_shells": floating_shells,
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
        "opposing_normal_faces": raw_audit["opposing_normal_faces"],
        "opposing_any_corner_faces": raw_audit["opposing_any_corner_faces"],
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
# 6. RE-IMPORTED GLB 2x2 CYCLES PREVIEW SHEET (KHRONOS PBR NEUTRAL)
# ==============================================================================

def render_preview_sheet(glb_path: Path, out_png_path: Path, spout_tip: Vector):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.24, 0.24, 0.25, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    def add_light(name, loc, target, energy, size=1.6, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key", (-1.9, -2.3, 2.2), (0.0, 0.0, 0.48), 145.0, size=1.6, color=(1.0, 0.97, 0.93))
    add_light("Fill", (2.3, -1.6, 1.4), (0.0, 0.0, 0.46), 70.0, size=2.1, color=(0.92, 0.96, 1.0))
    add_light("Rim", (0.4, 2.5, 2.0), (0.0, 0.0, 0.50), 105.0, size=1.6, color=(0.98, 1.0, 0.94))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        ("front34", (-1.55, -1.48, 1.20), (0.0, 0.0, 0.46), 50.0, "1. Front 3/4 Ref Angle (Matched Gallery Plate)"),
        (
            "closeup",
            (-0.78, -1.08, 0.96),
            (0.0, spout_tip.y + 0.24, 0.70),
            52.0,
            "2. Close-Up - Glowing Dome, Vent Brow & Spout Head",
        ),
        ("profile", (-2.18, 0.00, 0.58), (0.0, 0.0, 0.46), 50.0, "3. Profile +90 deg Silhouette & Grounding"),
        ("back34", (1.48, 1.58, 1.12), (0.0, 0.0, 0.46), 50.0, "4. Back 3/4 - Carapace Dome & Rear Flank"),
    ]

    tiles = []
    for tag, loc, tgt, lens, label in views:
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_png).convert("RGB")
        draw = ImageDraw.Draw(im)
        draw.rectangle([0, 0, 512, 24], fill=(22, 24, 20))
        draw.text((8, 6), label, fill=(224, 248, 206))
        tiles.append(im)
        tmp_png.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024))
    sheet.paste(tiles[0], (0, 0))
    sheet.paste(tiles[1], (512, 0))
    sheet.paste(tiles[2], (0, 512))
    sheet.paste(tiles[3], (512, 512))
    sheet.save(out_png_path)


# ==============================================================================
# 7. MAIN ENTRYPOINT
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/5] Building Galltank (spout_tortoise) Batch-3 watertight geometry...")
    obj, norm_spout_tip = build_spout_tortoise_mesh()

    print("[2/5] Generating 4x 1024x1024 PBR textures (albedo, orm, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/5] Assigning M_SpoutTortoise_B3 and saving packed .blend...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)
    blend_path = OUT_DIR / "spout_tortoise_b3.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting glTF 2.0 binary (spout_tortoise_b3.glb, export_extras=True)...")
    glb_path = OUT_DIR / "spout_tortoise_b3.glb"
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

    print("[5/5] Auditing freshly re-imported GLB + rendering 2x2 Cycles preview sheet...")
    metrics = audit_reimported_glb(glb_path)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print("Reconciled GLB Metrics:\n", json.dumps(metrics, indent=2))

    preview_path = OUT_DIR / "preview_check.png"
    render_preview_sheet(glb_path, preview_path, norm_spout_tip)
    print("Done! Deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
