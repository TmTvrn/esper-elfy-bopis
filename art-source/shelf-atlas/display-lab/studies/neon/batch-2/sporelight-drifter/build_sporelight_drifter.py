#!/usr/bin/env python3
"""
Neon Batch-2 Wave A — Sporelight Drifter (sporelight_drifter) Production Builder.

Generates a clean, zero-defect, watertight PBR glTF 2.0 hero asset faithfully
recreating the magical curled wizard-mushroom silhouette, luminous violet orb
cavity, bioluminescent cyan rim & tendril spots, and orchid-magenta hood
constellations from `refs/sporelight_drifter.jpg`.

Strict file ownership: writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/

Deliverables:
  - build_sporelight_drifter.py
  - sporelight_drifter_b2.blend (packed)
  - sporelight_drifter_b2.glb
  - textures/sporelight_drifter_b2_{albedo,orm,normal,emissive}.png (4x 1024x1024)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter"
TEX_DIR = OUT_DIR / "textures"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024
SHARP_ANGLE_DEG = 55.0

# ------------------------------------------------------------------------------
# UV ATLAS REGIONS (100% disjoint with generous padding >= 0.02)
# ------------------------------------------------------------------------------
# Region A: Outer hood + curled spire body
UV_HOOD_OUT = (0.020, 0.620, 0.380, 0.970)
# Region B: Thick sculpted beveled rim (cyan spot garland)
UV_HOOD_RIM = (0.020, 0.620, 0.220, 0.350)
# Region C: Inner vaulted dark-plum cavity
UV_HOOD_IN = (0.020, 0.620, 0.020, 0.190)
# Region D: Central luminous violet orb body + 2 polar caps
UV_ORB_BODY = (0.655, 0.975, 0.725, 0.975)
UV_ORB_CAP_N = (0.695, 0.680, 0.024)  # (cx, cy, r)
UV_ORB_CAP_S = (0.765, 0.680, 0.024)
# Region E: Lower scalloped shrine-floor + cyan-spotted front lower lip + calyx dome
UV_CALYX_BODY = (0.655, 0.975, 0.385, 0.625)
# Region F: 4 curved drifter tendrils (vertical strips) + tether + dedicated tiny cap pads
UV_TENDRILS = [
    (0.655, 0.725, 0.130, 0.355),  # Front-center hero tendril
    (0.740, 0.810, 0.130, 0.355),  # Left flanking tendril
    (0.825, 0.895, 0.130, 0.355),  # Right flanking tendril
    (0.910, 0.980, 0.130, 0.355),  # Rear-center stabilizer tendril
]
UV_TETHER_BODY = (0.655, 0.720, 0.075, 0.112)

# Non-overlapping circular UV pads for all polar/end caps (radius 0.013, spacing 0.036)
CAP_PADS = [
    (0.670, 0.040, 0.013),  # 0: hood spire tip cap
    (0.706, 0.040, 0.013),  # 1: hood inner ceiling cap
    (0.742, 0.040, 0.013),  # 2: calyx top floor center cap
    (0.778, 0.040, 0.013),  # 3: calyx bottom center cap
    (0.814, 0.040, 0.013),  # 4: tendril 0 root cap
    (0.850, 0.040, 0.013),  # 5: tendril 0 tip cap
    (0.886, 0.040, 0.013),  # 6: tendril 1 root cap
    (0.922, 0.040, 0.013),  # 7: tendril 1 tip cap
    (0.958, 0.040, 0.013),  # 8: tendril 2 root cap
    (0.742, 0.092, 0.013),  # 9: tendril 2 tip cap
    (0.778, 0.092, 0.013),  # 10: tendril 3 root cap
    (0.814, 0.092, 0.013),  # 11: tendril 3 tip cap
    (0.850, 0.092, 0.013),  # 12: tether orb-end cap
    (0.886, 0.092, 0.013),  # 13: tether roof-end cap
]


# ==============================================================================
# 1. GEOMETRY HELPERS (WATERTIGHT MANIFOLD PRIMITIVES WITH EXPLICIT CLEAN UVs)
# ==============================================================================

def _lerp(a, b, t):
    return a + (b - a) * t


def _smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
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
    """
    Parallel-transport (Bishop) frames along a 3D polyline.
    Returns (tangents, normals, binormals) where `normal` aligns with
    `initial_forward` at station 0 and stays twist-free along the curve.
    """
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


def add_disc_cap_uv(bm, uv_layer, ring_verts, center_pos, cap_pad, flip=False, smooth=True):
    """
    Close a vertex ring with a fan to `center_pos`, mapped onto a clean convex
    regular polygon inside `cap_pad = (cx, cy, r)` so zero UV triangles overlap
    or collapse to zero area.
    """
    cx, cy, r = cap_pad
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
    """
    Connect a list of rings (each length N) into a closed circumferential loft,
    mapping circumferentially into uv_rect = (u0, u1, v0, v1).
    """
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
# 2. HERO SHELL BUILDERS (PROPORTION-MATCHED TO ORIGINAL [0.594 x 0.517 x 1.000])
# ==============================================================================

def rim_profile(theta):
    """
    Parametric outer rim profile of the Sporelight Drifter bell hood.
    theta = 0 is dead front (-Y), +pi/2 is right (+X), pi is back (+Y), -pi/2 is left (-X).
    Calibrated so normalized XY envelope matches original ~[0.598 x 0.515 x 1.000] m.
    """
    cos_t = math.cos(theta)
    sin_t = math.sin(theta)
    c_edge = math.cos(math.radians(80.0))
    u_arch = max(0.0, (cos_t - c_edge) / (1.0 - c_edge))
    arch = u_arch ** 1.30

    # Gentle 6-lobe mushroom-bell undulation along sides & rear skirt
    scallop = math.cos(6.0 * theta) * (1.0 - arch)

    # Front gothic arch rises gracefully over the glowing orb (~0.625) while cheeks flare low (~0.340)
    z_rim = 0.342 + 0.278 * arch + 0.013 * scallop - 0.014 * max(0.0, -cos_t)

    # Lush flared mushroom-bell silhouette: wide cheeks +-0.312 m, deep front/back ~0.268 m
    wing_flare = (sin_t ** 2) * (0.060 + 0.014 * max(0.0, cos_t))
    r_rim = 0.254 + wing_flare - 0.008 * arch + 0.010 * scallop

    return z_rim, r_rim, arch


def build_hood_shell(bm, uv_layer):
    """
    Shell 1: Unified Double-Walled Mushroom-Wizard Hood + Curled Spiral Tip
             + Bold Thick Sculpted Beveled Rim + Deep Vaulted Inner Dome Cavity.
    """
    start_face_count = len(bm.faces)
    n_theta = 24
    thetas = [math.pi + 2.0 * math.pi * j / n_theta for j in range(n_theta)]

    # --- A. Curled Spire Spine (from tight spiral tip -> crown -> upper cone) ---
    # Sweeps UP to Z~1.00, curls gracefully BACK (+Y) & RIGHT (+X) into a crisp
    # 270-deg spiral hook with a clean open negative-space curl eye.
    spire_specs = [
        # (x,      y,      z,     rx,     ry)
        (0.105,  0.118,  0.858,  0.016,  0.016),  # 0: curled inner tip
        (0.150,  0.155,  0.818,  0.024,  0.023),  # 1: bottom-inner curl
        (0.205,  0.194,  0.838,  0.031,  0.030),  # 2: bottom-outer curl
        (0.226,  0.214,  0.896,  0.039,  0.038),  # 3: outer curl bend
        (0.192,  0.186,  0.960,  0.049,  0.047),  # 4: upper-outer arch of curl
        (0.120,  0.124,  0.996,  0.062,  0.059),  # 5: tall graceful crown peak
        (0.052,  0.062,  0.970,  0.078,  0.075),  # 6: descending crown
        (0.018,  0.026,  0.906,  0.102,  0.098),  # 7: upper cone
        (0.005,  0.010,  0.826,  0.132,  0.126),  # 8: mid-upper hood cone
        (0.000,  0.002,  0.746,  0.166,  0.158),  # 9: lower cone above brow
        (0.000,  0.000,  0.676,  0.198,  0.190),  # 10: brow collar
    ]

    spine_pts = [Vector((s[0], s[1], s[2])) for s in spire_specs]
    rev_pts = list(reversed(spine_pts))
    rev_t, rev_n, rev_b = compute_bishop_frames(rev_pts, initial_forward=Vector((0.0, -1.0, 0.0)))
    normals = list(reversed(rev_n))
    binormals = list(reversed(rev_b))

    outer_rings = []
    outer_v_coords = []

    n_spire = len(spire_specs)
    for si, (cx, cy, cz, rx, ry) in enumerate(spire_specs):
        center = Vector((cx, cy, cz))
        nvec = normals[si]
        bvec = binormals[si]
        ring = []
        for th in thetas:
            flute = 1.0 + 0.025 * math.cos(6.0 * th) * (si / float(n_spire - 1))
            pt = center + nvec * (math.cos(th) * ry * flute) + bvec * (math.sin(th) * rx * flute)
            ring.append(bm.verts.new(pt))
        outer_rings.append(ring)
        outer_v_coords.append(_lerp(1.0, 0.44, si / float(n_spire - 1)))

    tip_dir = rev_t[-1]
    tip_center = spine_pts[0] + tip_dir * 0.017

    # --- B. Flared Bell Hood Outer Skirt (brow collar -> outer rim top) ---
    n_bell = 5
    brow_ring_pts = [v.co.copy() for v in outer_rings[-1]]
    rim_outer_top_pts = []
    rim_outer_lip_pts = []
    rim_bottom_lip_pts = []
    rim_inner_edge_pts = []

    for j, th in enumerate(thetas):
        z_r, r_r, arch = rim_profile(th)
        dx = math.sin(th)
        dy = -math.cos(th)

        # Bold chunky beveled rim (~3.6 cm bevel face, ~3.0 cm wall thickness, matching ref!)
        p_top = Vector((dx * r_r, dy * r_r, z_r + 0.022))
        p_olip = Vector((dx * (r_r + 0.012), dy * (r_r + 0.012), z_r - 0.002))
        p_blip = Vector((dx * (r_r - 0.009), dy * (r_r - 0.009), z_r - 0.020))
        p_in = Vector((dx * (r_r - 0.030), dy * (r_r - 0.030), z_r - 0.002))

        rim_outer_top_pts.append(p_top)
        rim_outer_lip_pts.append(p_olip)
        rim_bottom_lip_pts.append(p_blip)
        rim_inner_edge_pts.append(p_in)

    for bi in range(1, n_bell + 1):
        t = bi / float(n_bell)
        t_r = t ** 1.15
        bell_flare = 0.016 * math.sin(math.pi * t)
        ring = []
        for j, th in enumerate(thetas):
            p0 = brow_ring_pts[j]
            p1 = rim_outer_top_pts[j]
            r0 = math.hypot(p0.x, p0.y)
            r1 = math.hypot(p1.x, p1.y)
            r_cur = _lerp(r0, r1, t_r) + bell_flare
            z_cur = _lerp(p0.z, p1.z, t)
            dx = math.sin(th)
            dy = -math.cos(th)
            ring.append(bm.verts.new(Vector((dx * r_cur, dy * r_cur, z_cur))))
        outer_rings.append(ring)
        outer_v_coords.append(_lerp(0.44, 0.0, t))

    # --- C. Thick Sculpted Beveled Rim Rings (Region B) ---
    ring_rim_top = outer_rings[-1]
    ring_rim_olip = [bm.verts.new(p) for p in rim_outer_lip_pts]
    ring_rim_blip = [bm.verts.new(p) for p in rim_bottom_lip_pts]
    ring_rim_in = [bm.verts.new(p) for p in rim_inner_edge_pts]
    rim_rings = [ring_rim_top, ring_rim_olip, ring_rim_blip, ring_rim_in]
    rim_v_coords = [1.0, 0.58, 0.24, 0.0]

    # --- D. Deep Vaulted Inner Dome Cavity (Region C) ---
    n_inner = 4
    inner_rings = [ring_rim_in]
    inner_v_coords = [0.0]
    inner_apex_center = Vector((0.0, 0.014, 0.665))
    for ki in range(1, n_inner + 1):
        t = ki / float(n_inner)
        t_z = math.sin(0.5 * math.pi * t)
        t_r = t ** 1.35
        ring = []
        for j, th in enumerate(thetas):
            p_in = rim_inner_edge_pts[j]
            r_in = math.hypot(p_in.x, p_in.y)
            r_top = 0.044
            r_cur = _lerp(r_in, r_top, t_r)
            z_cur = _lerp(p_in.z, 0.656, t_z)
            dx = math.sin(th)
            dy = -math.cos(th)
            cy_off = 0.014 * t
            ring.append(bm.verts.new(Vector((dx * r_cur, cy_off + dy * r_cur, z_cur))))
        inner_rings.append(ring)
        inner_v_coords.append(t)

    build_loft_strip_uv(bm, uv_layer, outer_rings, UV_HOOD_OUT, v_params=outer_v_coords, flip_winding=False, smooth=True)
    build_loft_strip_uv(bm, uv_layer, rim_rings, UV_HOOD_RIM, v_params=rim_v_coords, flip_winding=False, smooth=True)
    build_loft_strip_uv(bm, uv_layer, inner_rings, UV_HOOD_IN, v_params=inner_v_coords, flip_winding=False, smooth=True)

    add_disc_cap_uv(bm, uv_layer, outer_rings[0], tip_center, CAP_PADS[0], flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, inner_rings[-1], inner_apex_center, CAP_PADS[1], flip=False, smooth=True)

    shell_faces = bm.faces[start_face_count:]
    ensure_outward_winding(bm, shell_faces)
    return shell_faces


def build_lower_calyx_shell(bm, uv_layer):
    """
    Shell 2: Smooth Dark-Velvet Shrine-Floor + Flared Cyan-Spotted Lower Rim Lips
             + Sculpted Purple Calyx Underside Collar (Z = 0.275 .. 0.370).
    Uses a completely smooth, pinch-free concave floor ring under the orb and
    tucks flush into the flared hood cheeks for seamless silhouette continuity!
    """
    start_face_count = len(bm.faces)
    n_theta = 24
    thetas = [math.pi + 2.0 * math.pi * j / n_theta for j in range(n_theta)]

    def calyx_lip_params(th):
        cos_t = math.cos(th)
        sin_t = math.sin(th)
        front_mask = float(_smoothstep(-0.12, 0.48, cos_t))
        cheek_wings = (sin_t ** 2) * front_mask
        center_dip = max(0.0, cos_t) ** 2.6

        # Flush with flared hood cheeks at +-75 deg (~0.305 m), graceful V-recess at center (~0.175 m),
        # neatly tucked inside the rear bell skirt (~0.240 m)
        r_lip = 0.236 + 0.074 * cheek_wings - 0.064 * center_dip
        z_lip = 0.338 + 0.014 * cheek_wings - 0.022 * center_dip
        return r_lip, z_lip

    # 8 radial-vertical profile stations. Note: inner floor stations (0, 1) blend
    # smoothly to a uniform flat-concave floor height z=0.352 so ZERO saddle/pinch occurs!
    stations = [
        # (r_frac, z_off, r_off, z_uniform_weight)
        (0.16, +0.016,  0.000, 1.00),  # 0: smooth flat-concave center floor (uniform z=0.352!)
        (0.56, +0.014,  0.000, 0.72),  # 1: smooth cupped dark floor mid
        (0.90, +0.012, -0.014, 0.15),  # 2: inner edge of lower bevel lip
        (1.00, +0.010,  0.000, 0.00),  # 3: upper bevel corner of lower lip (cyan dots sit 3->4!)
        (1.00, -0.012, +0.005, 0.00),  # 4: outer-lower bevel corner of lower lip
        (0.84, -0.030,  0.000, 0.10),  # 5: tapered purple calyx outer slope
        (0.54, -0.046,  0.000, 0.50),  # 6: rounded lower calyx dome
        (0.22, -0.058,  0.000, 1.00),  # 7: smooth bottom hub ring
    ]
    v_coords = [1.00, 0.84, 0.68, 0.56, 0.40, 0.24, 0.10, 0.00]
    z_floor_uniform = 0.350
    z_hub_uniform = 0.280

    rings = []
    for idx_s, (r_frac, z_off, r_off, z_uni_w) in enumerate(stations):
        ring = []
        target_z = z_floor_uniform if idx_s <= 2 else z_hub_uniform
        for th in thetas:
            r_lip, z_lip = calyx_lip_params(th)
            r_cur = max(0.024, r_lip * r_frac + r_off)
            z_cur = _lerp(z_lip + z_off, target_z, z_uni_w)
            dx = math.sin(th)
            dy = -math.cos(th)
            ring.append(bm.verts.new(Vector((dx * r_cur, dy * r_cur, z_cur))))
        rings.append(ring)

    build_loft_strip_uv(bm, uv_layer, rings, UV_CALYX_BODY, v_params=v_coords, flip_winding=False, smooth=True)
    # Smooth concave center cap right at z_floor_uniform - 0.002 (zero dimple!)
    add_disc_cap_uv(bm, uv_layer, rings[0], Vector((0.0, 0.0, z_floor_uniform - 0.002)), CAP_PADS[2], flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], Vector((0.0, 0.0, z_hub_uniform - 0.006)), CAP_PADS[3], flip=False, smooth=True)

    shell_faces = bm.faces[start_face_count:]
    ensure_outward_winding(bm, shell_faces)
    return shell_faces


def build_orb_shell(bm, uv_layer, center=Vector((0.0, -0.095, 0.496)), radius=0.095):
    """
    Shell 3: Central Luminous Glowing Violet-Lavender Plasma Orb.
    Slightly bolder presence matching refs/sporelight_drifter.jpg!
    """
    start_face_count = len(bm.faces)
    n_lon = 18
    n_lat = 8
    thetas = [math.pi + 2.0 * math.pi * j / n_lon for j in range(n_lon)]

    rings = []
    v_coords = []
    lat_min = math.radians(16.0)
    lat_max = math.radians(164.0)
    for i in range(n_lat + 1):
        t = i / float(n_lat)
        phi = _lerp(lat_min, lat_max, t)
        sin_p = math.sin(phi)
        cos_p = math.cos(phi)
        ring = []
        for th in thetas:
            dx = math.sin(th) * sin_p
            dy = -math.cos(th) * sin_p
            dz = cos_p
            pt = center + Vector((dx, dy, dz)) * radius
            ring.append(bm.verts.new(pt))
        rings.append(ring)
        v_coords.append(1.0 - t)

    build_loft_strip_uv(bm, uv_layer, rings, UV_ORB_BODY, v_params=v_coords, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], center + Vector((0.0, 0.0, radius)), UV_ORB_CAP_N, flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], center + Vector((0.0, 0.0, -radius)), UV_ORB_CAP_S, flip=False, smooth=True)

    shell_faces = bm.faces[start_face_count:]
    ensure_outward_winding(bm, shell_faces)
    return shell_faces


def build_tether_shell(bm, uv_layer, orb_center=Vector((0.0, -0.095, 0.496))):
    """
    Shell 4: Slender Dark-Velvet Dorsal Tether Stem anchoring the rear-top of
    the orb cleanly into the deep shadowed inner ceiling of the hood (0.0 cm gap,
    ZERO floating parts while preserving the magical suspended-orb silhouette!).
    """
    start_face_count = len(bm.faces)
    n_sides = 8
    pts = [
        orb_center + Vector((0.0, 0.048, 0.045)),   # embedded 3 cm inside rear-top of orb
        orb_center + Vector((0.0, 0.098, 0.088)),   # dark recess mid-tether
        orb_center + Vector((0.0, 0.128, 0.138)),   # rising toward inner dome roof
        Vector((0.0, 0.048, 0.680)),                # embedded 2.5 cm into inner hood ceiling
    ]
    radii = [0.022, 0.015, 0.016, 0.024]
    tangents, normals, binormals = compute_bishop_frames(pts, initial_forward=Vector((1.0, 0.0, 0.0)))

    rings = []
    for i, (pt, r) in enumerate(zip(pts, radii)):
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            p = pt + normals[i] * (math.cos(ang) * r) + binormals[i] * (math.sin(ang) * r)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    build_loft_strip_uv(bm, uv_layer, rings, UV_TETHER_BODY, flip_winding=False, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[0], pts[0] - tangents[0] * 0.010, CAP_PADS[12], flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], pts[-1] + tangents[-1] * 0.010, CAP_PADS[13], flip=False, smooth=True)

    shell_faces = bm.faces[start_face_count:]
    ensure_outward_winding(bm, shell_faces)
    return shell_faces


def build_tendril_shell(bm, uv_layer, ctrl_pts, ctrl_radii, uv_rect, cap_root_pad, cap_tip_pad, forward_hint):
    """
    Graceful S-curved organic tapered drifter tendril (10 sides x 7 stations).
    """
    start_face_count = len(bm.faces)
    n_sides = 10
    pts = catmull_rom_chain(ctrl_pts, samples_per_seg=2)
    n_pts = len(pts)
    radii = []
    for i in range(n_pts):
        u = i / float(n_pts - 1)
        pos_f = u * (len(ctrl_radii) - 1)
        i0 = min(len(ctrl_radii) - 2, int(pos_f))
        frac = pos_f - i0
        radii.append(_lerp(ctrl_radii[i0], ctrl_radii[i0 + 1], frac))

    tangents, normals, binormals = compute_bishop_frames(pts, initial_forward=Vector(forward_hint))

    rings = []
    v_coords = []
    for i, (pt, r) in enumerate(zip(pts, radii)):
        t_u = i / float(n_pts - 1)
        ring = []
        for j in range(n_sides):
            ang = 2.0 * math.pi * j / n_sides
            flute = 1.0 + 0.055 * math.cos(5.0 * ang) * (1.0 - 0.5 * t_u)
            p = pt + normals[i] * (math.cos(ang) * r * flute) + binormals[i] * (math.sin(ang) * r * flute)
            ring.append(bm.verts.new(p))
        rings.append(ring)
        v_coords.append(1.0 - t_u)

    build_loft_strip_uv(bm, uv_layer, rings, uv_rect, v_params=v_coords, flip_winding=False, smooth=True)
    root_tip = pts[0] - tangents[0] * (radii[0] * 0.35)
    end_tip = pts[-1] + tangents[-1] * (radii[-1] * 1.15)
    add_disc_cap_uv(bm, uv_layer, rings[0], root_tip, cap_root_pad, flip=True, smooth=True)
    add_disc_cap_uv(bm, uv_layer, rings[-1], end_tip, cap_tip_pad, flip=False, smooth=True)

    shell_faces = bm.faces[start_face_count:]
    ensure_outward_winding(bm, shell_faces)
    return shell_faces


def apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG):
    """
    Split vertex normals across manifold creases exceeding `sharp_angle_deg`
    so glTF export has 0 opposing vertex-vs-geometric normal faces.
    """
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


def build_sporelight_drifter_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Unified double-walled hood + curled spiral spire + thick beveled rim + inner cavity
    build_hood_shell(bm, uv_layer)

    # 2. Smooth lower scalloped shrine-floor + cyan-dotted lower front lip + calyx collar
    build_lower_calyx_shell(bm, uv_layer)

    # 3. Central luminous glowing violet orb (generous presence matching reference!)
    orb_center = Vector((0.0, -0.095, 0.496))
    build_orb_shell(bm, uv_layer, center=orb_center, radius=0.095)

    # 4. Slender shadowed dorsal tether stem (0 gap -> 0 floating parts!)
    build_tether_shell(bm, uv_layer, orb_center=orb_center)

    # 5. Four graceful S-curved drifter tendrils rooted cleanly inside calyx:
    tendril_specs = [
        # 0: Front-center hero tendril (grounds solidly at Z = 0.000)
        (
            [
                (0.000, -0.075, 0.316),
                (-0.024, -0.124, 0.214),
                (0.024, -0.112, 0.110),
                (-0.012, -0.128, 0.012),
            ],
            [0.044, 0.037, 0.029, 0.012],
            UV_TENDRILS[0], CAP_PADS[4], CAP_PADS[5],
            (0.0, -1.0, 0.0),
        ),
        # 1: Left flanking tendril (graceful outward-then-inward curl)
        (
            [
                (-0.104, -0.038, 0.318),
                (-0.194, -0.058, 0.210),
                (-0.180, -0.072, 0.116),
                (-0.124, -0.078, 0.056),
            ],
            [0.040, 0.034, 0.026, 0.011],
            UV_TENDRILS[1], CAP_PADS[6], CAP_PADS[7],
            (-0.7, -0.7, 0.0),
        ),
        # 2: Right flanking tendril (graceful outward-then-inward curl)
        (
            [
                (0.104, -0.036, 0.318),
                (0.196, -0.052, 0.210),
                (0.182, -0.066, 0.118),
                (0.126, -0.072, 0.056),
            ],
            [0.040, 0.034, 0.026, 0.011],
            UV_TENDRILS[2], CAP_PADS[8], CAP_PADS[9],
            (0.7, -0.7, 0.0),
        ),
        # 3: Rear-center stabilizer tendril (solid front+back grounding at Z = 0.000)
        (
            [
                (0.000, 0.072, 0.318),
                (0.016, 0.140, 0.200),
                (-0.010, 0.116, 0.096),
                (0.006, 0.086, 0.012),
            ],
            [0.040, 0.033, 0.025, 0.012],
            UV_TENDRILS[3], CAP_PADS[10], CAP_PADS[11],
            (0.0, 1.0, 0.0),
        ),
    ]
    for ctrl_pts, ctrl_radii, uv_rect, p_root, p_tip, f_hint in tendril_specs:
        build_tendril_shell(bm, uv_layer, ctrl_pts, ctrl_radii, uv_rect, p_root, p_tip, f_hint)

    # Normalize exact height to 1.00000 m, Z_min = 0.00000, centered X/Y nicely around 0
    coords = np.array([list(v.co) for v in bm.verts], dtype=np.float64)
    mn = coords.min(axis=0)
    mx = coords.max(axis=0)
    z_min = float(mn[2])
    height = float(mx[2] - mn[2])
    scale = 1.0 / height
    cx = 0.5 * float(mn[0] + mx[0])
    cy = 0.5 * float(mn[1] + mx[1])
    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - z_min) * scale

    norm_orb_center = Vector((
        (orb_center.x - cx) * scale,
        (orb_center.y - cy) * scale,
        (orb_center.z - z_min) * scale,
    ))

    bm.normal_update()
    mesh = bpy.data.meshes.new("sporelight_drifter_mesh")
    bm.to_mesh(mesh)
    bm.free()

    sharp_edges = apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG)
    print(f"  Built mesh: {len(mesh.vertices)} verts, {len(mesh.polygons)} tris, {sharp_edges} sharp creases (> {SHARP_ANGLE_DEG} deg)")

    obj = bpy.data.objects.new("sporelight_drifter", mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = "sporelight_drifter"
    obj["study"] = "neon-batch-2"
    return obj, norm_orb_center


# ==============================================================================
# 3. PAINTERLY 1024x1024 PBR TEXTURES (ALBEDO + ORM + NORMAL + EMISSIVE)
# ==============================================================================

def fbm_2d(h, w, scales=(4, 8, 16, 32, 64), weights=(0.35, 0.28, 0.20, 0.11, 0.06), seed=77):
    """Smooth tileable multi-octave value noise in [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    for sc, wt in zip(scales, weights):
        grid = rng.random((sc, sc), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L")
        up = np.asarray(im.resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) / 255.0
        acc += up * wt
    acc = (acc - acc.min()) / max(1e-6, float(acc.max() - acc.min()))
    return acc


def paint_glow_spot(
    albedo, emissive, rough, height,
    u_grid, v_grid,
    cu, cv, ru, rv,
    core_rgb, mid_rgb, halo_rgb,
    em_strength=1.0,
    bump_h=0.22,
    wrap_u_rect=None,
):
    """
    Paint an anti-aliased, soft-haloed bioluminescent circular glow spot
    with raised glossy dewdrop bump into all 4 PBR maps simultaneously.
    """
    du = u_grid - cu
    if wrap_u_rect is not None:
        u0, u1 = wrap_u_rect
        span = u1 - u0
        du = ((du + 0.5 * span) % span) - 0.5 * span
    dv = v_grid - cv
    d = np.sqrt((du / ru) ** 2 + (dv / rv) ** 2)

    # Outer soft bioluminescent halo
    halo_m = np.clip(1.0 - d / 2.30, 0.0, 1.0) ** 2.1
    # Crisp jewel-like circular disc
    disc_m = np.clip((1.06 - d) / 0.24, 0.0, 1.0)
    disc_m = disc_m * disc_m * (3.0 - 2.0 * disc_m)
    # Bright incandescent core
    core_m = np.clip(1.0 - d / 0.70, 0.0, 1.0) ** 1.5

    mask_box = np.ones_like(d)
    if wrap_u_rect is not None:
        u0, u1 = wrap_u_rect
        mask_box = ((u_grid >= u0 - 0.004) & (u_grid <= u1 + 0.004)).astype(np.float32)
    halo_m *= mask_box
    disc_m *= mask_box
    core_m *= mask_box

    for c in range(3):
        albedo[:, :, c] = albedo[:, :, c] * (1.0 - 0.45 * halo_m) + halo_rgb[c] * (0.45 * halo_m)
        spot_col = mid_rgb[c] * (1.0 - core_m) + core_rgb[c] * core_m
        albedo[:, :, c] = albedo[:, :, c] * (1.0 - disc_m) + spot_col * disc_m

        em_add = (
            halo_rgb[c] * (0.30 * halo_m)
            + mid_rgb[c] * (0.85 * disc_m)
            + core_rgb[c] * (0.38 * core_m * disc_m)
        ) * em_strength
        emissive[:, :, c] = np.clip(emissive[:, :, c] + em_add, 0.0, 1.0)

    rough[:] = rough * (1.0 - 0.78 * disc_m) + 0.22 * (0.78 * disc_m)
    dome = np.clip(1.0 - d * d, 0.0, 1.0) * mask_box
    height[:] += dome * bump_h


def generate_pbr_textures():
    """
    Generate 4 cohesive painterly 1024x1024 PBR PNGs with exact aspect-compensated
    circular bioluminescent spots, moody twilight-violet velvet hood texture,
    and rich swirling violet-lavender plasma orb contrast.
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    xs = (np.arange(W, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(H, dtype=np.float32) + 0.5) / H
    u, v = np.meshgrid(xs, ys)

    n_velvet = fbm_2d(H, W, scales=(8, 16, 32, 64, 128), weights=(0.24, 0.24, 0.22, 0.18, 0.12), seed=101)
    n_mottle = fbm_2d(H, W, scales=(4, 8, 16, 32), weights=(0.40, 0.30, 0.20, 0.10), seed=202)
    n_swirl = fbm_2d(H, W, scales=(3, 6, 12, 24, 48), weights=(0.30, 0.28, 0.22, 0.12, 0.08), seed=307)
    n_swirl2 = fbm_2d(H, W, scales=(5, 10, 20, 40), weights=(0.35, 0.30, 0.20, 0.15), seed=509)
    n_fine = fbm_2d(H, W, scales=(32, 64, 128), weights=(0.35, 0.35, 0.30), seed=404)

    # Rich velvety twilight plum-indigo base (#3B1D63 midtone)
    albedo = np.zeros((H, W, 3), dtype=np.float32)
    albedo[:, :, 0] = 0.21 + 0.07 * n_mottle + 0.03 * n_velvet
    albedo[:, :, 1] = 0.10 + 0.04 * n_mottle + 0.02 * n_velvet
    albedo[:, :, 2] = 0.33 + 0.10 * n_mottle + 0.04 * n_velvet

    emissive = np.zeros((H, W, 3), dtype=np.float32)
    ao = np.full((H, W), 0.90, dtype=np.float32)
    rough = np.full((H, W), 0.80, dtype=np.float32) + (n_fine - 0.5) * 0.08
    metal = np.zeros((H, W), dtype=np.float32)
    height = (n_velvet - 0.5) * 0.14 + (n_fine - 0.5) * 0.06

    def region_mask(rect, pad=0.010):
        u0, u1, v0, v1 = rect
        return (u >= u0 - pad) & (u <= u1 + pad) & (v >= v0 - pad) & (v <= v1 + pad)

    # --------------------------------------------------------------------------
    # REGION A: OUTER HOOD + CURLED SPIRAL SPIRE
    # Rich moody twilight violet-indigo (#361C5A -> #5E3494) with velvety felt
    # texture & aspect-compensated PERFECTLY CIRCULAR glowing spots!
    # --------------------------------------------------------------------------
    mA = region_mask(UV_HOOD_OUT, pad=0.012)
    u0, u1, v0, v1 = UV_HOOD_OUT
    lu = np.clip((u - u0) / (u1 - u0), 0.0, 1.0)
    lv = np.clip((v - v0) / (v1 - v0), 0.0, 1.0)
    theta_a = np.pi + 2.0 * np.pi * lu

    rib_wave = 0.5 + 0.5 * np.cos(6.0 * theta_a)
    # Gentle warm-violet lift up the spiral curl so tip stays richly legible in grayscale!
    velvet_lift = 0.16 * np.clip((lv - 0.30) / 0.70, 0.0, 1.0) + 0.06 * rib_wave
    # Subtle soft aqua-violet reflection right above the glowing cyan rim
    rim_reflect = np.clip(1.0 - lv / 0.10, 0.0, 1.0) ** 2.0

    r_a = 0.18 + 0.14 * velvet_lift + 0.09 * n_mottle + 0.05 * n_velvet - 0.03 * rim_reflect
    g_a = 0.09 + 0.08 * velvet_lift + 0.05 * n_mottle + 0.03 * n_velvet + 0.09 * rim_reflect
    b_a = 0.30 + 0.21 * velvet_lift + 0.12 * n_mottle + 0.06 * n_velvet + 0.11 * rim_reflect

    albedo[mA, 0] = np.clip(r_a[mA], 0.0, 1.0)
    albedo[mA, 1] = np.clip(g_a[mA], 0.0, 1.0)
    albedo[mA, 2] = np.clip(b_a[mA], 0.0, 1.0)
    ao[mA] = np.clip(0.82 + 0.14 * lv + 0.05 * rib_wave - 0.07 * (1.0 - n_mottle), 0.62, 1.0)[mA]
    rough[mA] = np.clip(0.80 + 0.08 * n_fine - 0.05 * rib_wave, 0.66, 0.92)[mA]
    height[mA] += (0.07 * rib_wave + 0.11 * n_velvet)[mA]

    MAGENTA_CORE = (1.00, 0.86, 1.00)
    MAGENTA_MID  = (0.94, 0.42, 1.00)
    MAGENTA_HALO = (0.58, 0.16, 0.88)

    CYAN_CORE = (0.88, 1.00, 1.00)
    CYAN_MID  = (0.28, 0.95, 1.00)
    CYAN_HALO = (0.08, 0.60, 0.82)

    def hood_uv(lu_c, lv_c):
        return _lerp(u0, u1, lu_c), _lerp(v0, v1, lv_c)

    # Exact physical arc-length aspect compensation on the outer hood so EVERY spot
    # renders as a crisp circular bioluminescent jewel (zero vertical stretching!):
    #   - At lv=0.0..0.44 (bell): circumference ~ 1.55 m, meridional bell arc ~ 0.34 m (per 0.44 lv -> 0.77 m/lv)
    #   - At lv=0.44..1.00 (spire+curl): circumference drops from 1.22 m down to 0.14 m,
    #     while meridional spire arc ~ 0.74 m (per 0.56 lv -> 1.32 m/lv)!
    # For a physical spot radius R_m (in meters):
    #   d_lu = R_m / circ(lv)   -> ru = d_lu * (u1 - u0)
    #   d_lv = R_m / darc_dlv   -> rv = d_lv * (v1 - v0)
    def hood_spot_uv_radii(lv_c, r_meters):
        if lv_c < 0.44:
            t_b = lv_c / 0.44
            r_3d = _lerp(0.275, 0.194, t_b)
            darc_dlv = 0.78
        else:
            t_s = (lv_c - 0.44) / 0.56
            # Approximate smooth tube radius along spire -> curl
            r_3d = _lerp(0.194, 0.020, t_s ** 1.15)
            darc_dlv = 1.28
        circ = max(0.11, 2.0 * math.pi * r_3d)
        ru = (r_meters / circ) * (u1 - u0)
        rv = (r_meters / darc_dlv) * (v1 - v0)
        return ru, rv

    # Constellations: (lu, lv, r_meters, family) — crisp circular dots matching refs/sporelight_drifter.jpg!
    hood_spots = [
        # Front-upper hero constellation cluster (large central orchid spot + satellites!)
        (0.500, 0.56, 0.022, "mag"),
        (0.452, 0.53, 0.013, "mag"),
        (0.548, 0.52, 0.014, "mag"),
        (0.478, 0.64, 0.018, "mag"),
        (0.528, 0.66, 0.011, "mag"),
        (0.436, 0.61, 0.010, "cyan"),

        # Front-right flank constellation (hero 3/4 view!)
        (0.652, 0.34, 0.020, "mag"),
        (0.608, 0.40, 0.013, "mag"),
        (0.692, 0.27, 0.014, "mag"),
        (0.630, 0.24, 0.011, "cyan"),
        (0.715, 0.42, 0.012, "mag"),
        (0.758, 0.21, 0.013, "cyan"),

        # Front-left flank constellation
        (0.348, 0.35, 0.019, "mag"),
        (0.392, 0.41, 0.013, "mag"),
        (0.308, 0.28, 0.014, "mag"),
        (0.370, 0.24, 0.011, "cyan"),
        (0.285, 0.43, 0.012, "mag"),
        (0.242, 0.21, 0.013, "cyan"),

        # Crown & spiraling tail trail (round glowing jewels marching around the curl!)
        (0.515, 0.74, 0.014, "mag"),
        (0.578, 0.71, 0.010, "cyan"),
        (0.425, 0.73, 0.011, "mag"),
        (0.625, 0.79, 0.013, "mag"),
        (0.355, 0.80, 0.012, "mag"),
        (0.735, 0.84, 0.012, "mag"),
        (0.500, 0.86, 0.011, "cyan"),
        (0.245, 0.87, 0.011, "mag"),
        (0.640, 0.91, 0.010, "mag"),
        (0.855, 0.92, 0.009, "cyan"),
        (0.415, 0.94, 0.009, "mag"),

        # Back spine & rear flanks
        (0.020, 0.42, 0.020, "mag"),
        (0.958, 0.48, 0.014, "mag"),
        (0.068, 0.50, 0.013, "mag"),
        (0.918, 0.34, 0.015, "mag"),
        (0.092, 0.32, 0.014, "cyan"),
        (0.855, 0.24, 0.014, "cyan"),
        (0.148, 0.24, 0.014, "mag"),
        (0.985, 0.62, 0.016, "mag"),
        (0.048, 0.67, 0.011, "cyan"),
        (0.930, 0.72, 0.012, "mag"),
        (0.118, 0.76, 0.011, "mag"),
    ]
    for lu_c, lv_c, r_m, fam in hood_spots:
        cu, cv = hood_uv(lu_c, lv_c)
        ru, rv = hood_spot_uv_radii(lv_c, r_m)
        if fam == "mag":
            paint_glow_spot(
                albedo, emissive, rough, height, u, v,
                cu, cv, ru, rv,
                MAGENTA_CORE, MAGENTA_MID, MAGENTA_HALO,
                em_strength=0.95, bump_h=0.22, wrap_u_rect=(u0, u1),
            )
        else:
            paint_glow_spot(
                albedo, emissive, rough, height, u, v,
                cu, cv, ru, rv,
                CYAN_CORE, CYAN_MID, CYAN_HALO,
                em_strength=0.98, bump_h=0.22, wrap_u_rect=(u0, u1),
            )

    # --------------------------------------------------------------------------
    # REGION B: BOLD SCULPTED BEVELED RIM (CRISP CIRCULAR CYAN SPOT GARLAND!)
    # Physical perimeter ~ 1.85 m across (bu1 - bu0) = 0.60,
    # Bevel cross-section arc ~ 0.090 m across (bv1 - bv0) = 0.13.
    # For circular spot radius R_m = 0.0145 m:
    #   ru = (0.0145 / 1.85) * 0.60 = 0.0047
    #   rv = (0.0145 / 0.090) * 0.13 = 0.0210 -> PERFECTLY ROUND JEWEL DOTS!!
    # --------------------------------------------------------------------------
    mB = region_mask(UV_HOOD_RIM, pad=0.012)
    bu0, bu1, bv0, bv1 = UV_HOOD_RIM
    blu = np.clip((u - bu0) / (bu1 - bu0), 0.0, 1.0)
    blv = np.clip((v - bv0) / (bv1 - bv0), 0.0, 1.0)

    bevel_hi = np.exp(-((blv - 0.56) / 0.22) ** 2)
    in_shade = _smoothstep(0.0, 0.34, blv)
    albedo[mB, 0] = np.clip(0.14 + 0.15 * in_shade + 0.08 * bevel_hi + 0.04 * n_mottle, 0.0, 1.0)[mB]
    albedo[mB, 1] = np.clip(0.07 + 0.08 * in_shade + 0.07 * bevel_hi + 0.03 * n_mottle, 0.0, 1.0)[mB]
    albedo[mB, 2] = np.clip(0.24 + 0.23 * in_shade + 0.13 * bevel_hi + 0.05 * n_mottle, 0.0, 1.0)[mB]
    ao[mB] = np.clip(0.74 + 0.24 * in_shade, 0.62, 1.0)[mB]
    rough[mB] = np.clip(0.72 - 0.12 * bevel_hi + 0.06 * n_fine, 0.48, 0.86)[mB]

    # Soft continuous scalloped cyan-aqua rim glow whisper
    scallop_glow = np.exp(-((blv - 0.62) / 0.15) ** 2) * (0.12 + 0.07 * np.cos(20.0 * 2.0 * np.pi * blu))
    emissive[mB, 0] += (0.06 * scallop_glow)[mB]
    emissive[mB, 1] += (0.28 * scallop_glow)[mB]
    emissive[mB, 2] += (0.34 * scallop_glow)[mB]

    # 20 crisp, ROUND glowing CYAN-AQUA jewel spots spaced rhythmically around the rim!
    n_rim_spots = 20
    rim_perim_m = 1.88
    rim_arc_m = 0.095
    for k in range(n_rim_spots):
        lu_s = (k + 0.5) / float(n_rim_spots)
        cu = _lerp(bu0, bu1, lu_s)
        cv = _lerp(bv0, bv1, 0.64)  # squarely centered on outer beveled face (0.58..1.0)!
        frontness = max(0.0, math.cos(2.0 * math.pi * (lu_s - 0.5)))
        r_m = 0.0135 + 0.0028 * frontness
        ru = (r_m / rim_perim_m) * (bu1 - bu0)
        rv = (r_m / rim_arc_m) * (bv1 - bv0)
        paint_glow_spot(
            albedo, emissive, rough, height, u, v,
            cu, cv, ru, rv,
            CYAN_CORE, CYAN_MID, CYAN_HALO,
            em_strength=1.0, bump_h=0.25, wrap_u_rect=(bu0, bu1),
        )

    # --------------------------------------------------------------------------
    # REGION C: DEEP VELVETY DARK-PLUM INNER DOME CAVITY
    # --------------------------------------------------------------------------
    mC = region_mask(UV_HOOD_IN, pad=0.012)
    cu0, cu1, cv0, cv1 = UV_HOOD_IN
    clu = np.clip((u - cu0) / (cu1 - cu0), 0.0, 1.0)
    clv = np.clip((v - cv0) / (cv1 - cv0), 0.0, 1.0)
    orb_bounce = np.exp(-((clv - 0.48) / 0.36) ** 2) * (0.65 + 0.35 * np.cos(2.0 * np.pi * clu))
    albedo[mC, 0] = np.clip(0.11 + 0.14 * orb_bounce + 0.03 * n_velvet, 0.0, 1.0)[mC]
    albedo[mC, 1] = np.clip(0.05 + 0.06 * orb_bounce + 0.02 * n_velvet, 0.0, 1.0)[mC]
    albedo[mC, 2] = np.clip(0.19 + 0.24 * orb_bounce + 0.04 * n_velvet, 0.0, 1.0)[mC]
    emissive[mC, 0] = (0.12 * orb_bounce)[mC]
    emissive[mC, 1] = (0.04 * orb_bounce)[mC]
    emissive[mC, 2] = (0.21 * orb_bounce)[mC]
    ao[mC] = np.clip(0.65 + 0.22 * (1.0 - clv), 0.52, 0.90)[mC]
    rough[mC] = np.clip(0.88 + 0.05 * n_fine, 0.80, 0.95)[mC]

    # --------------------------------------------------------------------------
    # REGION D: CENTRAL LUMINOUS GLOWING VIOLET-LAVENDER PLASMA ORB
    # High-contrast swirling nebular wisps (#7C26FF edge -> #CF74FF mid -> #FFF0FF core!)
    # --------------------------------------------------------------------------
    orb_full_rect = (0.650, 0.980, 0.648, 0.980)
    mD = region_mask(orb_full_rect, pad=0.008)
    ou0, ou1, ov0, ov1 = UV_ORB_BODY
    olu = np.clip((u - ou0) / (ou1 - ou0), 0.0, 1.0)
    olv = np.clip((v - ov0) / (ov1 - ov0), 0.0, 1.0)

    # Radiant front-facing core + rich billowing plasma clouds (like refs/sporelight_drifter.jpg!)
    front_orb = np.exp(-(((olu - 0.50) / 0.30) ** 2 + ((olv - 0.50) / 0.34) ** 2))
    wisps = np.clip(0.55 * n_swirl + 0.45 * n_swirl2, 0.0, 1.0)
    wisps = np.clip((wisps - 0.28) / 0.52, 0.0, 1.0)  # boost wispy nebula contrast!
    plasma = np.clip(0.52 * front_orb + 0.58 * wisps * (0.45 + 0.55 * front_orb), 0.0, 1.0)
    hot_core = np.clip((plasma - 0.42) / 0.52, 0.0, 1.0) ** 1.35

    albedo[mD, 0] = np.clip(0.46 + 0.42 * plasma + 0.14 * hot_core, 0.0, 1.0)[mD]
    albedo[mD, 1] = np.clip(0.14 + 0.38 * plasma + 0.42 * hot_core, 0.0, 1.0)[mD]
    albedo[mD, 2] = np.clip(0.84 + 0.16 * plasma, 0.0, 1.0)[mD]

    emissive[mD, 0] = np.clip(0.42 + 0.46 * plasma + 0.16 * hot_core, 0.0, 1.0)[mD]
    emissive[mD, 1] = np.clip(0.10 + 0.36 * plasma + 0.48 * hot_core, 0.0, 1.0)[mD]
    emissive[mD, 2] = np.clip(0.80 + 0.20 * plasma, 0.0, 1.0)[mD]

    ao[mD] = 1.0
    rough[mD] = np.clip(0.20 + 0.12 * (1.0 - hot_core), 0.16, 0.34)[mD]
    height[mD] = (0.08 * wisps)[mD]

    # --------------------------------------------------------------------------
    # REGION E: LOWER CALYX SHRINE-FLOOR + FLARED CYAN-SPOTTED LOWER LIP
    # Deep velvety dark-plum floor (blends cleanly with inner dome!) +
    # crisp ROUND cyan spots on the front-left & front-right beveled lower lip!
    # --------------------------------------------------------------------------
    mE = region_mask(UV_CALYX_BODY, pad=0.010)
    eu0, eu1, ev0, ev1 = UV_CALYX_BODY
    elu = np.clip((u - eu0) / (eu1 - eu0), 0.0, 1.0)
    elv = np.clip((v - ev0) / (ev1 - ev0), 0.0, 1.0)

    floor_m = _smoothstep(0.60, 0.74, elv)
    lip_m = np.exp(-((elv - 0.48) / 0.11) ** 2)
    under_m = _smoothstep(0.36, 0.10, elv)

    # Subtle radial violet glow directly under the orb, fading to deep dark plum at floor edges
    floor_bounce = floor_m * (0.25 + 0.75 * np.clip((elv - 0.65) / 0.35, 0.0, 1.0))
    albedo[mE, 0] = np.clip(0.20 - 0.09 * floor_m + 0.11 * lip_m + 0.08 * floor_bounce + 0.04 * n_mottle, 0.0, 1.0)[mE]
    albedo[mE, 1] = np.clip(0.09 - 0.04 * floor_m + 0.07 * lip_m + 0.03 * floor_bounce + 0.02 * n_mottle, 0.0, 1.0)[mE]
    albedo[mE, 2] = np.clip(0.32 - 0.12 * floor_m + 0.16 * lip_m + 0.14 * floor_bounce + 0.05 * n_mottle, 0.0, 1.0)[mE]
    emissive[mE, 0] += (0.10 * floor_bounce)[mE]
    emissive[mE, 1] += (0.03 * floor_bounce)[mE]
    emissive[mE, 2] += (0.18 * floor_bounce)[mE]
    ao[mE] = np.clip(0.82 - 0.16 * floor_m - 0.10 * under_m + 0.12 * lip_m, 0.58, 1.0)[mE]
    rough[mE] = np.clip(0.80 + 0.08 * floor_m - 0.12 * lip_m + 0.05 * n_fine, 0.56, 0.92)[mE]

    # 3+3 crisp ROUND glowing cyan spots along front-left & front-right lower lip!
    # Perimeter ~ 1.62 m across (eu1-eu0)=0.32, meridional calyx arc ~ 0.44 m across (ev1-ev0)=0.24
    calyx_perim_m = 1.62
    calyx_arc_m = 0.44
    lower_lip_spots = [0.320, 0.372, 0.422, 0.578, 0.628, 0.680]
    for lu_s in lower_lip_spots:
        cu = _lerp(eu0, eu1, lu_s)
        cv = _lerp(ev0, ev1, 0.49)
        r_m = 0.0135
        ru = (r_m / calyx_perim_m) * (eu1 - eu0)
        rv = (r_m / calyx_arc_m) * (ev1 - ev0)
        paint_glow_spot(
            albedo, emissive, rough, height, u, v,
            cu, cv, ru, rv,
            CYAN_CORE, CYAN_MID, CYAN_HALO,
            em_strength=1.0, bump_h=0.24, wrap_u_rect=(eu0, eu1),
        )

    # --------------------------------------------------------------------------
    # REGION F: 4 GRACEFUL CURVED DRIFTER TENDRILS + DARK DORSAL TETHER + CAPS
    # --------------------------------------------------------------------------
    for ti, trect in enumerate(UV_TENDRILS):
        mT = region_mask(trect, pad=0.006)
        tu0, tu1, tv0, tv1 = trect
        tlu = np.clip((u - tu0) / (tu1 - tu0), 0.0, 1.0)
        tlv = np.clip((v - tv0) / (tv1 - tv0), 0.0, 1.0)

        flute_t = 0.5 + 0.5 * np.cos(5.0 * 2.0 * np.pi * tlu)
        root_ao = _smoothstep(1.0, 0.66, tlv)
        tip_tint = _smoothstep(0.55, 0.05, tlv)

        albedo[mT, 0] = np.clip(0.18 + 0.09 * root_ao + 0.06 * tip_tint + 0.05 * flute_t + 0.04 * n_mottle, 0.0, 1.0)[mT]
        albedo[mT, 1] = np.clip(0.08 + 0.04 * root_ao + 0.03 * tip_tint + 0.03 * flute_t + 0.02 * n_mottle, 0.0, 1.0)[mT]
        albedo[mT, 2] = np.clip(0.29 + 0.14 * root_ao + 0.09 * tip_tint + 0.08 * flute_t + 0.05 * n_mottle, 0.0, 1.0)[mT]
        ao[mT] = np.clip(0.66 + 0.28 * root_ao + 0.05 * flute_t, 0.60, 1.0)[mT]
        rough[mT] = np.clip(0.76 - 0.06 * flute_t + 0.06 * n_fine, 0.60, 0.88)[mT]
        height[mT] += (0.08 * flute_t)[mT]

        # Aspect-compensated crisp round glowing CYAN spots on each tendril!
        # Tendril circumference ~ 0.18 m at mid-lower body, arc length ~ 0.34 m
        t_circ = 0.175
        t_len = 0.335
        if ti == 0:
            t_spots = [(0.02, 0.44, 0.0115), (0.91, 0.31, 0.0080), (0.12, 0.27, 0.0085)]
        elif ti in (1, 2):
            t_spots = [(0.00, 0.46, 0.0110), (0.89, 0.33, 0.0078), (0.10, 0.26, 0.0078)]
        else:
            t_spots = [(0.00, 0.44, 0.0105), (0.05, 0.29, 0.0080)]

        for tlu_s, tlv_s, r_m in t_spots:
            cu = _lerp(tu0, tu1, tlu_s)
            cv = _lerp(tv0, tv1, tlv_s)
            ru = (r_m / t_circ) * (tu1 - tu0)
            rv = (r_m / t_len) * (tv1 - tv0)
            paint_glow_spot(
                albedo, emissive, rough, height, u, v,
                cu, cv, ru, rv,
                CYAN_CORE, CYAN_MID, CYAN_HALO,
                em_strength=0.98, bump_h=0.22, wrap_u_rect=(tu0, tu1),
            )

    # Dark shadowed dorsal tether stem
    mTh = region_mask(UV_TETHER_BODY, pad=0.008)
    albedo[mTh, 0] = 0.10
    albedo[mTh, 1] = 0.04
    albedo[mTh, 2] = 0.17
    emissive[mTh, :] = 0.0
    ao[mTh] = 0.60
    rough[mTh] = 0.92

    # Clean matching tones for dedicated circular cap pads
    for idx, (cx, cy, r) in enumerate(CAP_PADS):
        d = np.sqrt((u - cx) ** 2 + (v - cy) ** 2)
        mc = d <= (r + 0.006)
        if idx == 2:  # calyx top floor center cap -> seamless match to elv=1.0 floor + violet bounce!
            albedo[mc, 0] = 0.21
            albedo[mc, 1] = 0.09
            albedo[mc, 2] = 0.37
            emissive[mc, 0] = 0.10
            emissive[mc, 1] = 0.03
            emissive[mc, 2] = 0.18
            rough[mc] = 0.88
            ao[mc] = 0.66
        elif idx in (1, 12, 13):  # inner dome / tether caps -> deep dark plum
            albedo[mc, 0] = 0.13
            albedo[mc, 1] = 0.06
            albedo[mc, 2] = 0.23
            rough[mc] = 0.88
            ao[mc] = 0.70
        else:
            albedo[mc, 0] = 0.25
            albedo[mc, 1] = 0.12
            albedo[mc, 2] = 0.40
            rough[mc] = 0.78
            ao[mc] = 0.88

    # Tangent-space normal map from height field
    h_img = Image.fromarray(np.clip((height + 0.5) * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_smooth = np.asarray(h_img.filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float32) / 255.0
    gx = np.gradient(h_smooth, axis=1) * 4.5
    gy = np.gradient(h_smooth, axis=0) * 4.5
    nx = -gx
    ny = gy
    nz = np.ones_like(nx)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen
    normal_rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    albedo_path = TEX_DIR / "sporelight_drifter_b2_albedo.png"
    orm_path = TEX_DIR / "sporelight_drifter_b2_orm.png"
    normal_path = TEX_DIR / "sporelight_drifter_b2_normal.png"
    emissive_path = TEX_DIR / "sporelight_drifter_b2_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm = np.stack([np.clip(ao, 0, 1), np.clip(rough, 0, 1), np.clip(metal, 0, 1)], axis=-1)
    Image.fromarray(np.clip(orm * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 4. PBR MATERIAL ASSIGNMENT (M_SporelightDrifter_B2 — 4 EMBEDDED PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_SporelightDrifter_B2")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (200, 0)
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
    nrm_node.inputs["Strength"].default_value = 0.68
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
# 5. MANDATORY ZERO-DEFECT TECHNICAL GATES (EXACT SUTHERLAND-HODGMAN UV + RAW GLTF NORMALS)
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
    """
    Parse raw glTF 2.0 binary POSITION, NORMAL, TEXCOORD_0, indices and assert:
      - opposing_normal_faces == 0 (sum(dot(mean_vn, cross(b-a, c-a)) <= 0) == 0)
      - any_single_vn_opposing_faces == 0
    """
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
    any_single_vn_opposing = int(np.sum(min_corner_dot <= 0.0))

    assert opposing_normal_faces == 0, f"Opposing mean vertex-vs-geometric normal faces: {opposing_normal_faces}"
    assert any_single_vn_opposing == 0, f"Single-corner opposing vertex normal faces: {any_single_vn_opposing}"

    return {
        "opposing_normal_faces": opposing_normal_faces,
        "any_single_vn_opposing_faces": any_single_vn_opposing,
        "min_dot_unit_mean_vn_gn": round(float(dot_unit.min()), 6),
        "min_corner_vn_dot_gn": round(float(min_corner_dot.min()), 6),
        "mean_dot_unit_mean_vn_gn": round(float(dot_unit.mean()), 6),
        "embedded_images": len(doc.get("images", [])),
        "gltf_node_extras": [n.get("extras") for n in doc.get("nodes", []) if "extras" in n],
    }


def _count_components_and_shells(bm):
    bm.verts.ensure_lookup_table()
    visited_v = set()
    comps = []
    for v in bm.verts:
        if v.index in visited_v:
            continue
        stack = [v]
        comp_v = []
        while stack:
            cur = stack.pop()
            if cur.index in visited_v:
                continue
            visited_v.add(cur.index)
            comp_v.append(cur)
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited_v:
                    stack.append(o)
        comps.append(comp_v)
    return comps


def audit_reimported_glb(glb_path: Path):
    res = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(glb_path)],
        capture_output=True, text=True, check=False,
    )
    check_sculpt_out = (res.stdout + res.stderr).strip()
    assert res.returncode == 0, f"check-sculpt.mjs failed (rc={res.returncode}):\n{check_sculpt_out}"

    raw_normal_audit = audit_raw_gltf_buffers(glb_path)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "sporelight_drifter", f"Wrong model extra: {extras_model}"
    assert extras_study == "neon-batch-2", f"Wrong study extra: {extras_study}"

    bm_raw = bmesh.new()
    bm_raw.from_mesh(mesh)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Missing UV layer on re-imported GLB"

    raw_gltf_vertices = len(bm_raw.verts)
    n_tris = len(bm_raw.faces)
    raw_components = len(_count_components_and_shells(bm_raw))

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
    welded_comps = _count_components_and_shells(bm_raw)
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
        "asset": "sporelight_drifter_b2 (sporelight_drifter)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "embedded_images": raw_normal_audit["embedded_images"],
        "source_measured_from": "reimported_sporelight_drifter_b2.glb",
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
        "opposing_normal_faces": raw_normal_audit["opposing_normal_faces"],
        "any_single_vn_opposing_faces": raw_normal_audit["any_single_vn_opposing_faces"],
        "min_dot_unit_mean_vn_gn": raw_normal_audit["min_dot_unit_mean_vn_gn"],
        "min_corner_vn_dot_gn": raw_normal_audit["min_corner_vn_dot_gn"],
        "mean_dot_unit_mean_vn_gn": raw_normal_audit["mean_dot_unit_mean_vn_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "check_sculpt_exit_code": res.returncode,
        "check_sculpt_output": check_sculpt_out.splitlines(),
        "comparison_vs_original": {
            "original_raw_triangles": 5329,
            "original_unique_triangles": 3486,
            "original_dup_percent": 34.6,
            "original_floating_shells": 1,
            "original_dimensions_xyz": [0.59350, 0.51696, 1.00000],
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 5329.0), 1),
        },
    }


# ==============================================================================
# 6. RE-IMPORTED GLB 2x2 CYCLES PREVIEW SHEET (KHRONOS PBR NEUTRAL)
# ==============================================================================

def render_preview_sheet(glb_path: Path, out_png_path: Path, orb_target: Vector):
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
        bg.inputs["Color"].default_value = (0.20, 0.20, 0.21, 1.0)
        bg.inputs["Strength"].default_value = 0.80

    def add_light(name, loc, target, energy, size=1.6, color=(1.0, 0.98, 0.96)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key", (2.0, -2.5, 2.1), (0.0, 0.0, 0.50), 135.0, size=1.5, color=(1.0, 0.97, 0.94))
    add_light("Fill", (-2.2, -1.6, 1.2), (0.0, 0.0, 0.48), 60.0, size=2.1, color=(0.90, 0.94, 1.0))
    add_light("Rim", (0.2, 2.4, 2.0), (0.0, 0.0, 0.52), 95.0, size=1.6, color=(0.98, 0.96, 1.0))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        ("front", (0.0, -1.95, 0.56), (0.0, 0.0, 0.50), 50.0, "1. Front View (-Y) - Silhouette & Grounding"),
        (
            "closeup",
            (0.26, -0.92, orb_target.z + 0.04),
            (0.0, orb_target.y + 0.02, orb_target.z + 0.01),
            56.0,
            "2. Close-Up - Hood Spots, Rim & Violet Orb",
        ),
        ("side34", (1.18, -1.58, 0.66), (0.02, 0.02, 0.50), 50.0, "3. 3/4 Side View (Matched Ref Angle + Curl)"),
        ("back", (-0.20, 1.95, 0.62), (0.0, 0.0, 0.50), 50.0, "4. Back View (+Y) - Spire Curl & Rear Skirt"),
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
        draw.rectangle([0, 0, 512, 24], fill=(22, 18, 30))
        draw.text((8, 6), label, fill=(230, 242, 250))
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

    print("[1/5] Building Sporelight Drifter Batch-2 watertight geometry...")
    obj, norm_orb_center = build_sporelight_drifter_mesh()

    print("[2/5] Generating 4x 1024x1024 PBR textures (albedo, orm, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/5] Assigning M_SporelightDrifter_B2 and saving packed .blend...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)
    blend_path = OUT_DIR / "sporelight_drifter_b2.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting glTF 2.0 binary (sporelight_drifter_b2.glb, export_extras=True)...")
    glb_path = OUT_DIR / "sporelight_drifter_b2.glb"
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
    render_preview_sheet(glb_path, preview_path, norm_orb_center)
    print("Done! Deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
