#!/usr/bin/env python3
"""
Neon Batch-2 Polish Hem Self-Intersection Repair — Hush-Behind (`hush_behind`)
==============================================================================
Targeted surgical repair of `studies/neon/batch-2/polish/hush-behind/build_hush_behind_refmatch.py`
written to its own isolated directory (`polish/hush-behind-hem-fix/`).

Root Cause Repaired:
  In `hush_behind_b2_refmatch.glb`, 6 extreme outer-edge cloak quads (`(0,0)`,
  `(1,0)`, `(1,1)`, `(0,9)`, `(37,9)`, `(38,9)`) had negative 2D `(x, z)` corner
  cross products (reflex/bow-tie folding caused by un-windowed outer vertical
  ruffles + steep outer cuff/wingtip slope + horizontal tip pinch), creating
  16 non-adjacent + 8 single-shared-vertex self-intersections on cloak shell 0.

Repair:
  1. Smoothly windows outer-edge vertical ruffles to zero at the top/bottom
     corners, softens `wing_flare` vertical slope near `v = 0, 1`, and gently
     fades horizontal `u_pinch` at the extreme outer cuff boundaries (`u < 0.06`
     or `u > 0.94`) while retaining 100% of the alternating-length jagged tatter
     hem, arched concave notches, deep catenary knuckle drapes, 0.0 mm shell
     contact gaps, and all 11 undistorted glowing golden lining eyes.
  2. Asserts strict 2D `(x, z)` quad convexity (`cross > 1e-5` at all 4 corners
     of every cloak quad) and strict positive thickness (`y_back - y_front >= 0.0045`).
  3. Explicitly triangulates front and back cloak quads along the EXACT same
     diagonal in `add_solid_sheet(..., matched_triangulate=True)` so front and
     back form strictly disjoint piecewise-linear surfaces over an embedded 2D
     triangulation — mathematically guaranteeing 0 same-shell self-intersections.
  4. Adds an exhaustive same-shell self-intersection audit (non-adjacent,
     shared-1-vertex strict segment-through-face, and coplanar overlap) on the
     freshly exported binary GLB.

Deliverables written strictly inside:
  studies/neon/batch-2/polish/hush-behind-hem-fix/
    - build_hush_behind_hemfix.py
    - hush_behind_b2_hemfix.blend (packed)
    - hush_behind_b2_hemfix.glb
    - textures/hush_behind_b2_hemfix_{albedo,orm,normal,emissive}.png (4 x 1024x1024)
    - metrics.json (freshly parsed from exported GLB, incl. self-intersection counts)
    - preview_check.png (Front, Back, Profile + Close-ups of repaired left/right outer cloak hems)
"""

import json
import math
import struct
import subprocess
from collections import defaultdict
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter

# ==============================================================================
# 0. PATHS & CONSTANTS (STRICT OWNERSHIP: polish/hush-behind-hem-fix/ ONLY)
# ==============================================================================

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = (
    REPO_ROOT
    / "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix"
)
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024

# Exact UV atlas layout — strictly disjoint boxes inside [0.020, 0.980]^2
UV_CLOAK_FRONT = (0.020, 0.515, 0.640, 0.980)   # 635x476 px — ALL 11 eyes!
UV_CLOAK_RIM   = (0.020, 0.492, 0.640, 0.504)   # Perimeter thickness strip
UV_CLOAK_BACK  = (0.020, 0.020, 0.520, 0.480)   # 512x471 px — Charcoal drapery
UV_HEAD        = (0.660, 0.720, 0.980, 0.980)   # 328x266 px — Porcelain grin
UV_NECK_TUBE   = (0.660, 0.568, 0.980, 0.704)   # Striped curved neck
UV_NECK_RINGS  = (0.660, 0.515, 0.980, 0.556)   # 5 raised charcoal bands
UV_TORSO       = (0.540, 0.285, 0.760, 0.478)   # Sculpted ribcage & pelvis
UV_COWL        = (0.780, 0.392, 0.980, 0.478)   # Draped shoulder cowl
UV_LOINCLOTH   = (0.780, 0.285, 0.980, 0.378)   # Draped loincloth flaps
UV_ROPE        = (0.540, 0.165, 0.760, 0.270)   # Braided waist sash + knot + tail
UV_ARMS_HANDS  = (0.540, 0.020, 0.760, 0.152)   # Arms, palms, 10 splayed fingers
UV_LEGS_FEET   = (0.780, 0.020, 0.980, 0.270)   # Femurs, knees, tibias, grounded feet

# World-planar UV projection bounds for the cloak (guarantees 0% eye distortion!)
CLOAK_X_UV_MIN = -0.530
CLOAK_X_UV_MAX =  0.530
CLOAK_Z_UV_MIN =  0.020
CLOAK_Z_UV_MAX =  0.760

# ==============================================================================
# 1. ALL 11 GLOWING GOLDEN LINING EYES (EXACT CONSTELLATION FROM hush_behind.jpg)
#    (u, v) in world-planar cloak-front local [0, 1] x [0, 1]:
#      u = (x - CLOAK_X_UV_MIN) / (CLOAK_X_UV_MAX - CLOAK_X_UV_MIN)
#      v = (z - CLOAK_Z_UV_MIN) / (CLOAK_Z_UV_MAX - CLOAK_Z_UV_MIN)
#    Zero geometric warping — every eye stays a razor-crisp symmetrical almond!
#    Each tuple: (name, u, v, ru, rv, angle_deg, relief_m)
# ==============================================================================

LINING_EYES = [
    # Viewer's LEFT wing (5 eyes)
    ("L1_upper_hero",  0.270, 0.678, 0.075, 0.068, -16.0, 0.0055),
    ("L2_mid_outer",   0.184, 0.542, 0.039, 0.036,  -6.0, 0.0038),
    ("L3_mid_inner",   0.330, 0.486, 0.037, 0.035,   6.0, 0.0038),
    ("L4_lower_hero",  0.246, 0.376, 0.068, 0.062,   4.0, 0.0052),
    ("L5_bottom",      0.282, 0.258, 0.034, 0.032,   3.0, 0.0032),
    # Viewer's RIGHT wing (6 eyes — cleanly clear of loincloth, rope tail & notches)
    ("R1_upper_inner", 0.628, 0.628, 0.043, 0.039,   6.0, 0.0040),
    ("R2_upper_outer", 0.818, 0.594, 0.034, 0.033,  10.0, 0.0035),
    ("R3_center_hero", 0.714, 0.494, 0.084, 0.078,  -3.0, 0.0062),
    ("R4_lower_inner", 0.610, 0.382, 0.041, 0.038,  -6.0, 0.0040),
    ("R5_lower_outer", 0.800, 0.362, 0.050, 0.047,   8.0, 0.0045),
    ("R6_bottom",      0.664, 0.268, 0.044, 0.040,  11.0, 0.0040),
]
assert len(LINING_EYES) == 11


# ==============================================================================
# 2. MATH & SPLINE UTILITIES
# ==============================================================================

def lerp(a, b, t):
    return a + (b - a) * t


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0 + 1e-12)))
    return t * t * (3.0 - 2.0 * t)


def catmull_rom(pts, t_global):
    """Evaluate open Catmull-Rom spline through Vector list `pts` for t in [0, 1]."""
    n = len(pts)
    if n == 1:
        return pts[0].copy()
    if n == 2:
        return pts[0].lerp(pts[1], t_global)
    s = max(0.0, min(1.0, t_global)) * (n - 1)
    i = min(int(math.floor(s)), n - 2)
    u = s - i
    p0 = pts[max(0, i - 1)]
    p1 = pts[i]
    p2 = pts[i + 1]
    p3 = pts[min(n - 1, i + 2)]
    u2 = u * u
    u3 = u2 * u
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * u
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3
    )


def build_parallel_transport_frames(centers, up_hint=Vector((0.0, -1.0, 0.0))):
    """Compute smooth twist-free right-handed frames (R, B, T) with R x B = T."""
    n = len(centers)
    tangents = []
    for i in range(n):
        if i == 0:
            t = centers[1] - centers[0]
        elif i == n - 1:
            t = centers[-1] - centers[-2]
        else:
            t = centers[i + 1] - centers[i - 1]
        if t.length < 1e-9:
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t.normalized())

    frames = []
    t0 = tangents[0]
    hint = up_hint.copy()
    if abs(t0.dot(hint)) > 0.95:
        hint = Vector((1.0, 0.0, 0.0))
    r = (hint - t0 * hint.dot(t0)).normalized()
    b = t0.cross(r).normalized()
    if r.cross(b).dot(t0) < 0:
        b = -b
    frames.append((r, b, t0))

    for i in range(1, n):
        t_prev = tangents[i - 1]
        t_cur = tangents[i]
        r_prev, _, _ = frames[-1]
        axis = t_prev.cross(t_cur)
        sin_a = axis.length
        cos_a = max(-1.0, min(1.0, t_prev.dot(t_cur)))
        if sin_a > 1e-7:
            ang = math.atan2(sin_a, cos_a)
            rot = Matrix.Rotation(ang, 3, axis.normalized())
            r_cur = (rot @ r_prev).normalized()
        else:
            r_cur = r_prev.copy()
        r_cur = (r_cur - t_cur * r_cur.dot(t_cur)).normalized()
        b_cur = t_cur.cross(r_cur).normalized()
        if r_cur.cross(b_cur).dot(t_cur) < 0:
            b_cur = -b_cur
        frames.append((r_cur, b_cur, t_cur))
    return frames


def subbox(box, f_u0, f_v0, f_u1, f_v1):
    u0, v0, u1, v1 = box
    du = u1 - u0
    dv = v1 - v0
    return (u0 + f_u0 * du, v0 + f_v0 * dv, u0 + f_u1 * du, v0 + f_v1 * dv)


# ==============================================================================
# 3. WATERTIGHT MANIFOLD PRIMITIVE BUILDERS (STRICTLY NON-OVERLAPPING UVs)
# ==============================================================================

def _set_face_uvs(face, uv_layer, uvs):
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv


def add_closed_tube(
    bm,
    uv_layer,
    centers,
    radii_xy,
    n_seg,
    uv_box,
    up_hint=Vector((0.0, -1.0, 0.0)),
    profile_fn=None,
    taper_caps=True,
):
    """
    Watertight manifold closed tube along `centers` with elliptical radii
    `radii_xy` and strictly non-overlapping UVs inside `uv_box`.
    """
    pts = [Vector(p) for p in centers]
    rads = [(float(rx), float(ry)) for rx, ry in radii_xy]

    if taper_caps and len(pts) >= 2:
        t_start = (pts[1] - pts[0]).normalized()
        t_end = (pts[-1] - pts[-2]).normalized()
        r0x, r0y = rads[0]
        r1x, r1y = rads[-1]
        pts = (
            [pts[0] - t_start * (min(r0x, r0y) * 0.36)]
            + pts
            + [pts[-1] + t_end * (min(r1x, r1y) * 0.36)]
        )
        rads = [(r0x * 0.58, r0y * 0.58)] + rads + [(r1x * 0.58, r1y * 0.58)]

    m = len(pts)
    frames = build_parallel_transport_frames(pts, up_hint=up_hint)
    rings = []
    for i in range(m):
        c = pts[i]
        r_vec, b_vec, _ = frames[i]
        rx, ry = rads[i]
        v_frac = i / max(1, m - 1)
        ring = []
        for k in range(n_seg):
            ang = 2.0 * math.pi * k / n_seg
            lx = rx * math.cos(ang)
            ly = ry * math.sin(ang)
            if profile_fn is not None:
                lx, ly = profile_fn(v_frac, ang, lx, ly)
            ring.append(bm.verts.new(c + r_vec * lx + b_vec * ly))
        rings.append(ring)

    t_s = frames[0][2]
    t_e = frames[-1][2]
    c_start = bm.verts.new(pts[0] - t_s * (min(rads[0]) * 0.22))
    c_end = bm.verts.new(pts[-1] + t_e * (min(rads[-1]) * 0.22))

    u0, v0, u1, v1 = uv_box
    du = u1 - u0
    dv = v1 - v0
    v_body_hi = v0 + 0.80 * dv

    for i in range(m - 1):
        va = lerp(v0, v_body_hi, i / (m - 1))
        vb = lerp(v0, v_body_hi, (i + 1) / (m - 1))
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            ua = lerp(u0, u1, k / n_seg)
            ub = lerp(u0, u1, (k + 1) / n_seg)
            f = bm.faces.new((rings[i][k], rings[i][kn], rings[i + 1][kn], rings[i + 1][k]))
            _set_face_uvs(f, uv_layer, [(ua, va), (ub, va), (ub, vb), (ua, vb)])

    cap_v_c = v0 + 0.91 * dv
    cap_r_v = 0.075 * dv
    cap_r_u = min(0.20 * du, cap_r_v)
    c0_u = u0 + 0.25 * du
    c1_u = u0 + 0.75 * du

    for k in range(n_seg):
        kn = (k + 1) % n_seg
        a0 = 2.0 * math.pi * k / n_seg
        a1 = 2.0 * math.pi * (k + 1) / n_seg
        f = bm.faces.new((c_start, rings[0][kn], rings[0][k]))
        _set_face_uvs(
            f,
            uv_layer,
            [
                (c0_u, cap_v_c),
                (c0_u + cap_r_u * math.cos(a1), cap_v_c + cap_r_v * math.sin(a1)),
                (c0_u + cap_r_u * math.cos(a0), cap_v_c + cap_r_v * math.sin(a0)),
            ],
        )

    for k in range(n_seg):
        kn = (k + 1) % n_seg
        a0 = 2.0 * math.pi * k / n_seg
        a1 = 2.0 * math.pi * (k + 1) / n_seg
        f = bm.faces.new((c_end, rings[-1][k], rings[-1][kn]))
        _set_face_uvs(
            f,
            uv_layer,
            [
                (c1_u, cap_v_c),
                (c1_u + cap_r_u * math.cos(a0), cap_v_c + cap_r_v * math.sin(a0)),
                (c1_u + cap_r_u * math.cos(a1), cap_v_c + cap_r_v * math.sin(a1)),
            ],
        )


def add_closed_torus_loop(bm, uv_layer, centers, rad_r, rad_b, n_seg, uv_box, twist_bumps=0):
    """Watertight cyclic torus tube along periodic `centers` with non-overlapping UVs."""
    m = len(centers)
    tangents = []
    for i in range(m):
        p_prev = centers[(i - 1) % m]
        p_next = centers[(i + 1) % m]
        tangents.append((p_next - p_prev).normalized())

    centroid = sum(centers, Vector((0, 0, 0))) / m
    rings = []
    for i in range(m):
        c = centers[i]
        t = tangents[i]
        r_raw = c - centroid
        r_vec = r_raw - t * r_raw.dot(t)
        if r_vec.length < 1e-6:
            r_vec = Vector((1.0, 0.0, 0.0))
        r_vec.normalize()
        b_vec = t.cross(r_vec).normalized()
        if r_vec.cross(b_vec).dot(t) < 0:
            b_vec = -b_vec
        ring = []
        for k in range(n_seg):
            ang = 2.0 * math.pi * k / n_seg
            bump = 1.0
            if twist_bumps > 0:
                bump = 1.0 + 0.14 * math.sin(twist_bumps * (2.0 * math.pi * i / m) + 2.0 * ang)
            v = bm.verts.new(
                c + r_vec * (rad_r * bump * math.cos(ang)) + b_vec * (rad_b * bump * math.sin(ang))
            )
            ring.append(v)
        rings.append(ring)

    u0, v0, u1, v1 = uv_box
    for i in range(m):
        inext = (i + 1) % m
        va = lerp(v0, v1, i / m)
        vb = lerp(v0, v1, (i + 1) / m)
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            ua = lerp(u0, u1, k / n_seg)
            ub = lerp(u0, u1, (k + 1) / n_seg)
            f = bm.faces.new((rings[i][k], rings[i][kn], rings[inext][kn], rings[inext][k]))
            _set_face_uvs(f, uv_layer, [(ua, va), (ub, va), (ub, vb), (ua, vb)])


def add_uv_sphere(bm, uv_layer, center, radii, rot_mat, n_lon, n_lat, uv_box, deform_fn=None):
    """
    Watertight UV-sphere with seam at local +Y (back) so front face (-Y) sits
    centered at u_frac=0.5, v_frac=0.5 with zero distortion and zero UV overlap.
    """
    rx, ry, rz = radii
    c = Vector(center)

    def _pt(theta_lat, phi_lon):
        ct = math.cos(theta_lat)
        st = math.sin(theta_lat)
        p = Vector((-rx * ct * math.sin(phi_lon), ry * ct * math.cos(phi_lon), rz * st))
        if deform_fn is not None:
            p = deform_fn(p, theta_lat, phi_lon)
        return c + (rot_mat @ p)

    v_south = bm.verts.new(_pt(-math.pi * 0.5, 0.0))
    v_north = bm.verts.new(_pt( math.pi * 0.5, 0.0))

    rings = []
    for j in range(1, n_lat):
        theta = -math.pi * 0.5 + math.pi * (j / n_lat)
        ring = [bm.verts.new(_pt(theta, 2.0 * math.pi * (k / n_lon))) for k in range(n_lon)]
        rings.append(ring)

    u0, v0, u1, v1 = uv_box

    for k in range(n_lon):
        kn = (k + 1) % n_lon
        ua = lerp(u0, u1, k / n_lon)
        ub = lerp(u0, u1, (k + 1) / n_lon)
        um = 0.5 * (ua + ub)
        v_r = lerp(v0, v1, 1.0 / n_lat)
        f = bm.faces.new((v_south, rings[0][kn], rings[0][k]))
        _set_face_uvs(f, uv_layer, [(um, v0), (ub, v_r), (ua, v_r)])

    for j in range(len(rings) - 1):
        va = lerp(v0, v1, (j + 1) / n_lat)
        vb = lerp(v0, v1, (j + 2) / n_lat)
        for k in range(n_lon):
            kn = (k + 1) % n_lon
            ua = lerp(u0, u1, k / n_lon)
            ub = lerp(u0, u1, (k + 1) / n_lon)
            f = bm.faces.new((rings[j][k], rings[j][kn], rings[j + 1][kn], rings[j + 1][k]))
            _set_face_uvs(f, uv_layer, [(ua, va), (ub, va), (ub, vb), (ua, vb)])

    v_top = lerp(v0, v1, (n_lat - 1) / n_lat)
    for k in range(n_lon):
        kn = (k + 1) % n_lon
        ua = lerp(u0, u1, k / n_lon)
        ub = lerp(u0, u1, (k + 1) / n_lon)
        um = 0.5 * (ua + ub)
        f = bm.faces.new((rings[-1][k], rings[-1][kn], v_north))
        _set_face_uvs(f, uv_layer, [(ua, v_top), (ub, v_top), (um, v1)])


def add_solid_sheet(
    bm,
    uv_layer,
    front_grid,
    back_grid,
    uv_front,
    uv_back,
    uv_rim,
    uv_grid=None,
    matched_triangulate=False,
):
    """
    Watertight closed-thickness cloth/drape shell from matched front/back grids.
    Supports optional per-vertex 2D `uv_grid[i][j] = (u_loc, v_loc)` in [0, 1]^2
    for 0%-distortion world-planar projection of the 11 lining eyes while keeping
    strictly non-overlapping, convex, positive-area UV quads!
    When `matched_triangulate=True`, every front quad and its paired back quad
    are explicitly split along the EXACT same shorter diagonal so front and back
    surfaces form strictly disjoint piecewise-linear graphs over an embedded 2D
    triangulation (mathematically ruling out front/back diagonal crossings).
    """
    nu = len(front_grid) - 1
    nv = len(front_grid[0]) - 1

    if uv_grid is None:
        uv_grid = [[(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)]

    vf = [[bm.verts.new(front_grid[i][j]) for j in range(nv + 1)] for i in range(nu + 1)]
    vb = [[bm.verts.new(back_grid[i][j]) for j in range(nv + 1)] for i in range(nu + 1)]

    def _map_uv(box, uv_loc):
        return (lerp(box[0], box[2], uv_loc[0]), lerp(box[1], box[3], uv_loc[1]))

    def _emit_quad_or_tris(v0, v1, v2, v3, uv0, uv1, uv2, uv3, split_02=True):
        if not matched_triangulate:
            f = bm.faces.new((v0, v1, v2, v3))
            _set_face_uvs(f, uv_layer, [uv0, uv1, uv2, uv3])
        elif split_02:
            f1 = bm.faces.new((v0, v1, v2))
            _set_face_uvs(f1, uv_layer, [uv0, uv1, uv2])
            f2 = bm.faces.new((v0, v2, v3))
            _set_face_uvs(f2, uv_layer, [uv0, uv2, uv3])
        else:
            f1 = bm.faces.new((v0, v1, v3))
            _set_face_uvs(f1, uv_layer, [uv0, uv1, uv3])
            f2 = bm.faces.new((v1, v2, v3))
            _set_face_uvs(f2, uv_layer, [uv1, uv2, uv3])

    # Precompute consistent diagonal choice per quad (i, j) from front (x, z)
    diag_00_11 = [[True] * nv for _ in range(nu)]
    if matched_triangulate:
        for i in range(nu):
            for j in range(nv):
                p00 = front_grid[i][j]
                p10 = front_grid[i + 1][j]
                p11 = front_grid[i + 1][j + 1]
                p01 = front_grid[i][j + 1]
                d_00_11 = (p11.x - p00.x) ** 2 + (p11.z - p00.z) ** 2
                d_10_01 = (p01.x - p10.x) ** 2 + (p01.z - p10.z) ** 2
                diag_00_11[i][j] = (d_00_11 <= d_10_01)

    for i in range(nu):
        for j in range(nv):
            uv00 = _map_uv(uv_front, uv_grid[i][j])
            uv10 = _map_uv(uv_front, uv_grid[i + 1][j])
            uv11 = _map_uv(uv_front, uv_grid[i + 1][j + 1])
            uv01 = _map_uv(uv_front, uv_grid[i][j + 1])
            # Front winding: (00, 10, 11, 01) -> diag (00)-(11) is split_02=True
            _emit_quad_or_tris(
                vf[i][j], vf[i + 1][j], vf[i + 1][j + 1], vf[i][j + 1],
                uv00, uv10, uv11, uv01,
                split_02=diag_00_11[i][j],
            )

    for i in range(nu):
        for j in range(nv):
            uv00 = _map_uv(uv_back, uv_grid[i][j])
            uv10 = _map_uv(uv_back, uv_grid[i + 1][j])
            uv11 = _map_uv(uv_back, uv_grid[i + 1][j + 1])
            uv01 = _map_uv(uv_back, uv_grid[i][j + 1])
            # Back winding: (00, 01, 11, 10) -> diag (00)-(11) is STILL split_02=True!
            _emit_quad_or_tris(
                vb[i][j], vb[i][j + 1], vb[i + 1][j + 1], vb[i + 1][j],
                uv00, uv01, uv11, uv10,
                split_02=diag_00_11[i][j],
            )

    ru0, rv0, ru1, rv1 = uv_rim
    tot_segs = 2 * nu + 2 * nv
    gap = 0.008 * (ru1 - ru0)
    usable = (ru1 - ru0) - 3.0 * gap
    cursor = ru0

    def seg_u(count):
        nonlocal cursor
        w = usable * (count / tot_segs)
        a, b = cursor, cursor + w
        cursor = b + gap
        return a, b

    sa, sb = seg_u(nu)
    for i in range(nu):
        ua = lerp(sa, sb, i / nu)
        ub = lerp(sa, sb, (i + 1) / nu)
        _emit_quad_or_tris(
            vb[i][0], vb[i + 1][0], vf[i + 1][0], vf[i][0],
            (ua, rv0), (ub, rv0), (ub, rv1), (ua, rv1),
            split_02=True,
        )

    sa, sb = seg_u(nu)
    for i in range(nu):
        ua = lerp(sa, sb, i / nu)
        ub = lerp(sa, sb, (i + 1) / nu)
        _emit_quad_or_tris(
            vf[i][nv], vf[i + 1][nv], vb[i + 1][nv], vb[i][nv],
            (ua, rv0), (ub, rv0), (ub, rv1), (ua, rv1),
            split_02=True,
        )

    sa, sb = seg_u(nv)
    for j in range(nv):
        ua = lerp(sa, sb, j / nv)
        ub = lerp(sa, sb, (j + 1) / nv)
        _emit_quad_or_tris(
            vb[0][j], vf[0][j], vf[0][j + 1], vb[0][j + 1],
            (ua, rv0), (ua, rv1), (ub, rv1), (ub, rv0),
            split_02=True,
        )

    sa, sb = seg_u(nv)
    for j in range(nv):
        ua = lerp(sa, sb, j / nv)
        ub = lerp(sa, sb, (j + 1) / nv)
        _emit_quad_or_tris(
            vf[nu][j], vb[nu][j], vb[nu][j + 1], vf[nu][j + 1],
            (ua, rv0), (ua, rv1), (ub, rv1), (ub, rv0),
            split_02=True,
        )


# ==============================================================================
# 4. HUSH-BEHIND REFMATCH SCULPTURAL PART BUILDERS (TARGET: 4,400–5,600 TRIS!)
# ==============================================================================

# Exact piecewise alternating-length jagged hem keypoints:
# (u, z_hem, kind, tip_curl_x, cusp_power)
#   kind == "T": sharp tapering ragged tatter tip (local z minimum)
#   kind == "N": concave gothic arched notch / cusp (local z maximum)
#   kind == "E": outer layered cuff boundary
HEM_KEYPOINTS = [
    # Viewer's LEFT wing: tiered outer cuff + dramatic sweeping long tail + alternating teeth
    (0.000, 0.252, "E",  0.000, 1.35),   # Outer-left cuff drop
    (0.040, 0.122, "T", -0.010, 1.50),   # Outer-left dark ragged point (medium-long)
    (0.076, 0.218, "N",  0.000, 1.48),   # Crisp outer-left notch
    (0.132, 0.036, "T", +0.022, 1.72),   # LEFT HERO EXTRA-LONG SWEEPING TATTER TAIL!
    (0.214, 0.222, "N",  0.000, 1.55),   # Deep concave arch notch
    (0.268, 0.118, "T", -0.005, 1.52),   # Mid-wing sharp tooth (cleanly below L5 eye)
    (0.326, 0.236, "N",  0.000, 1.46),   # High inner-left notch
    (0.370, 0.162, "T", +0.004, 1.42),   # Alternating shorter inner-left tooth
    (0.418, 0.256, "N",  0.000, 1.40),   # High leg-framing notch
    (0.458, 0.198, "T", -0.003, 1.38),   # Short center-left snag behind thigh
    (0.500, 0.282, "N",  0.000, 1.38),   # Highest center-spine arch framing both legs
    (0.544, 0.186, "T", +0.004, 1.38),   # Alternating center-right short-med tooth
    (0.594, 0.258, "N",  0.000, 1.42),   # High right thigh-framing notch
    (0.652, 0.124, "T", +0.005, 1.52),   # Mid-right sharp tooth (cleanly below R6 eye)
    (0.718, 0.228, "N",  0.000, 1.55),   # Deep concave right arch notch
    (0.794, 0.042, "T", -0.020, 1.72),   # RIGHT HERO EXTRA-LONG SWEEPING TATTER TAIL!
    (0.860, 0.204, "N",  0.000, 1.50),   # Crisp right-outer notch
    (0.916, 0.094, "T", +0.010, 1.56),   # Outer-right long-medium dark ragged point
    (0.958, 0.208, "N",  0.000, 1.42),   # Outer-right cuff notch
    (1.000, 0.244, "E",  0.000, 1.35),   # Outer-right cuff drop
]


def eval_cloak_top_z(u):
    """
    Deep graceful catenary bat-wing drape between shoulders and knuckles,
    plus smoothly rounded arched knuckle drape beneath the splayed fingers!
    Left wrist/knuckle ridge at u ≈ 0.125 (x ≈ -0.356, z ≈ 0.734)
    Right wrist/knuckle ridge at u ≈ 0.875 (x ≈ +0.356, z ≈ 0.700)
    Shared by BOTH geometry builder and texture generator so the dark upper
    collar trim tracks the curved catenary edge to the exact pixel!
    """
    u = max(0.0, min(1.0, float(u)))
    if u < 0.130:
        # Smoothly rounded curved drape across the splayed left knuckles/fingers
        t = u / 0.130  # 0 at outer wingtip, 1 at inner wrist/knuckle peak
        # Graceful bat-wing convex-to-concave sweep over the fingers
        arch = lerp(0.556, 0.734, math.sin(0.5 * math.pi * (t ** 0.78)))
        knuckle_scallop = 0.014 * math.sin(math.pi * t) - 0.005 * math.sin(2.0 * math.pi * t)
        return arch + knuckle_scallop
    elif u < 0.480:
        # Deep graceful catenary hammock swoop between left knuckles & shoulder cowl!
        t = (u - 0.130) / 0.350  # 0 at left knuckles, 1 at shoulder
        base = lerp(0.734, 0.668, t)
        sag = 0.112 * (math.sin(math.pi * (t ** 0.88)) ** 1.24)
        return base - sag
    elif u < 0.520:
        # Smooth behind-neck shoulder collar bridge seated inside cowl
        t = (u - 0.480) / 0.040
        return lerp(0.668, 0.658, smoothstep(0.0, 1.0, t))
    elif u < 0.870:
        # Deep lush catenary U-drape between shoulder cowl & right knuckles!
        t = (u - 0.520) / 0.350  # 0 at shoulder, 1 at right knuckles
        base = lerp(0.658, 0.700, t)
        sag = 0.120 * (math.sin(math.pi * (t ** 1.08)) ** 1.22)
        return base - sag
    else:
        # Smoothly rounded curved drape across the splayed right knuckles/fingers
        t = (1.0 - u) / 0.130  # 0 at outer wingtip, 1 at inner wrist/knuckle peak
        arch = lerp(0.524, 0.700, math.sin(0.5 * math.pi * (t ** 0.78)))
        knuckle_scallop = 0.014 * math.sin(math.pi * t) - 0.005 * math.sin(2.0 * math.pi * t)
        return arch + knuckle_scallop


def _build_cloak_u_grid():
    """
    Construct a strictly monotonic 47-sample u grid (nu = 46) that lands
    precisely on EVERY tatter tip and notch keypoint, with clean midpoint
    taper columns between each notch and tip so jagged points taper sharply
    with zero grid aliasing!
    """
    kp_u = [kp[0] for kp in HEM_KEYPOINTS]
    u_set = list(kp_u)
    for idx in range(len(HEM_KEYPOINTS) - 1):
        ua, _, ka, _, _ = HEM_KEYPOINTS[idx]
        ub, _, kb, _, _ = HEM_KEYPOINTS[idx + 1]
        span = ub - ua
        if span >= 0.068:
            if kb == "T":
                u_set.append(lerp(ua, ub, 0.42))
                u_set.append(lerp(ua, ub, 0.78))
            elif ka == "T":
                u_set.append(lerp(ua, ub, 0.22))
                u_set.append(lerp(ua, ub, 0.58))
            else:
                u_set.append(lerp(ua, ub, 0.35))
                u_set.append(lerp(ua, ub, 0.65))
        elif span >= 0.038:
            if kb == "T":
                u_set.append(lerp(ua, ub, 0.58))
            elif ka == "T":
                u_set.append(lerp(ua, ub, 0.42))
            else:
                u_set.append(lerp(ua, ub, 0.50))

    u_vals = sorted(u_set)
    for i in range(len(u_vals) - 1):
        assert u_vals[i + 1] - u_vals[i] >= 0.011, (
            f"Close u columns at {i}: {u_vals[i]} vs {u_vals[i+1]}"
        )
    return u_vals


def eval_jagged_hem(u):
    """
    Evaluate `(z_hem, tip_weight, x_curl)` at any `u in [0, 1]`.
    Uses concave gothic arch-to-dagger-tip power interpolation between each
    notch and tatter tip so notches form graceful arches while tips plunge
    sharply into alternating-length ragged points!
    """
    u = max(0.0, min(1.0, float(u)))
    for idx in range(len(HEM_KEYPOINTS) - 1):
        ua, za, ka, ca, pa = HEM_KEYPOINTS[idx]
        ub, zb, kb, cb, pb = HEM_KEYPOINTS[idx + 1]
        if u <= ub + 1e-9 or idx == len(HEM_KEYPOINTS) - 2:
            t = max(0.0, min(1.0, (u - ua) / max(ub - ua, 1e-9)))
            if kb == "T" and ka != "T":
                p = pb
                z = za - (za - zb) * (t ** p)
                tip_w = t ** 2.2
                curl = cb * (t ** 2.4)
            elif ka == "T" and kb != "T":
                s = 1.0 - t
                p = pa
                z = zb - (zb - za) * (s ** p)
                tip_w = s ** 2.2
                curl = ca * (s ** 2.4)
            else:
                z = lerp(za, zb, smoothstep(0.0, 1.0, t))
                tip_w = 0.0
                curl = lerp(ca, cb, t)
            return z, tip_w, curl
    return 0.244, 0.0, 0.0


def build_cloak(bm, uv_layer):
    """
    Spread gothic theatrical wing-like cloak (100% closed watertight double-walled
    manifold shell) matching `refs/hush_behind.jpg`:
      - Dramatic alternating-length jagged, tapering ragged lower ends (dipping
        to z ≈ 0.036 / 0.042 at sweeping hero tails, alternating teeth at 0.094–0.198,
        and concave arched notches up to 0.21–0.28).
      - Deep, graceful catenary swoop between shoulders & each skeletal hand,
        plus smoothly rounded knuckle drape arches clinging directly under &
        physically seated into the bony wrists/palms AND rear shoulder cowl/spine
        (0.0 mm floating gap!).
      - World-planar (x, z) UVs so ALL 11 glowing eyes stay 0% distorted!
    """
    u_vals = _build_cloak_u_grid()
    nu = len(u_vals) - 1
    nv = 10
    v_vals = [0.00, 0.08, 0.17, 0.27, 0.38, 0.50, 0.62, 0.74, 0.85, 0.93, 1.00]
    assert len(v_vals) == nv + 1

    def bot_z_smooth(u):
        return (
            0.160
            + 0.095 * math.exp(-(((u - 0.50) / 0.14) ** 2))
            - 0.040 * math.exp(-(((u - 0.14) / 0.11) ** 2))
            - 0.038 * math.exp(-(((u - 0.82) / 0.11) ** 2))
        )

    hem_info = [eval_jagged_hem(u) for u in u_vals]
    tip_us = [kp[0] for kp in HEM_KEYPOINTS if kp[2] == "T"]

    front_grid = []
    back_grid = []

    for i, u in enumerate(u_vals):
        zt = eval_cloak_top_z(u)
        zb_smooth = bot_z_smooth(u)
        zb_jag, tip_w, x_curl = hem_info[i]
        delta_bot = zb_jag - zb_smooth
        s = (u - 0.5) * 2.0  # -1..+1

        u_pinch = 0.0
        for tu in tip_us:
            d = tu - u
            if 0.004 < abs(d) < 0.042:
                u_pinch += d * 0.22 * math.exp(-((abs(d) / 0.028) ** 2))
        # Taper horizontal tip pinch softly at the extreme outer cuff borders so
        # outer cuff columns never shear back across the steep outer tooth slope.
        u_pinch *= smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.94, u)

        col_f = []
        col_b = []

        for j, v in enumerate(v_vals):
            decay = (1.0 - v) ** 3.1
            z_base = lerp(zb_smooth, zt, v)
            z = z_base + delta_bot * decay

            # Broad sweeping wing flare reaching under the splayed fingers at v=1.0
            # Softened vertical derivative at v=0,1 prevents corner bow-tie folding.
            wing_flare = 0.484 - 0.004 * (v ** 1.4) + 0.012 * (math.sin(v * math.pi) ** 1.6)
            outer_w = smoothstep(0.72, 1.0, abs(s))

            # Tiered ragged dark folds along the outer vertical edges, windowed smoothly
            # to zero near the top wingtip (v=1) and bottom cuff (v=0) corners so all
            # outer quads stay strictly convex in (x, z) with zero self-intersection.
            ruffle_win = smoothstep(0.08, 0.30, v) * smoothstep(0.92, 0.68, v)
            tier_wave = (
                0.014 * math.sin(v * math.pi * 4.5 + (0.2 if s < 0 else 1.2))
                + 0.005 * math.cos(v * math.pi * 8.5 + (0.6 if s < 0 else 0.0))
            )
            x_ruffle = math.copysign(tier_wave * outer_w * ruffle_win, s)

            hem_taper = (1.0 - v) ** 2.6
            u_eff = u + u_pinch * hem_taper
            s_eff = (u_eff - 0.5) * 2.0
            x = s_eff * wing_flare + x_ruffle + x_curl * ((1.0 - v) ** 2.8)

            # World-height trapezoid local (u_uv, v_uv) used for 100% aligned eye domes & UVs
            u_uv = u
            v_uv = (z - CLOAK_Z_UV_MIN) / (CLOAK_Z_UV_MAX - CLOAK_Z_UV_MIN)

            # Concave theatrical depth bowl (-Y front, +Y back):
            # 1) Seamless rear upper collar attachment forward into back shoulders/cowl/spine
            #    (cowl sits at y ∈ [-0.018, +0.052], z ∈ [0.64, 0.71] -> 0.0 mm gap!)
            collar_attach = (
                math.exp(-(((u - 0.50) / 0.16) ** 2))
                * smoothstep(0.60, 1.0, v)
            )
            # 2) Forward curved drape clinging right into left & right palms/knuckles
            #    (palms sit at y ≈ -0.026..-0.032, z ≈ 0.73 / 0.70 -> 0.0 mm gap!)
            knuckle_peak_w = (
                math.exp(-(((u - 0.125) / 0.12) ** 2))
                + math.exp(-(((u - 0.875) / 0.12) ** 2))
            )
            knuckle_hang_y = -0.032 * knuckle_peak_w * (v ** 1.45)

            drape_belly_y = (
                0.028 * (1.0 - v) * (1.0 - abs(s) * 0.42)
                - 0.014 * math.sin(v * math.pi) * outer_w
            )
            tip_flutter_y = (
                -0.014 * tip_w * ((1.0 - v) ** 2.4) * (1.0 if (i % 2 == 0) else -0.65)
            )

            y_bowl = (
                0.108
                - 0.098 * (abs(s) ** 1.35)
                - 0.022 * outer_w * (1.0 - 0.20 * v)
                - 0.092 * collar_attach
                + knuckle_hang_y
                + drape_belly_y
                + tip_flutter_y
            )

            # Smooth eye-cushion relief & local pleat damping evaluated in EXACT world-planar UV space!
            eye_relief = 0.0
            eye_flat = 0.0
            for _, eu, ev, eru, erv, eang, erel in LINING_EYES:
                ca = math.cos(math.radians(eang))
                sa = math.sin(math.radians(eang))
                du_e = u_uv - eu
                dv_e = v_uv - ev
                lx = (du_e * ca + dv_e * sa) / (eru * 1.18)
                ly = (-du_e * sa + dv_e * ca) / (erv * 1.18)
                r2 = lx * lx + ly * ly
                if r2 < 2.4:
                    dome = math.exp(-r2 * 1.35)
                    eye_relief += erel * dome
                    eye_flat = max(eye_flat, math.exp(-r2 * 1.15))

            tip_pleat_damp = 1.0 - 0.50 * tip_w * ((1.0 - v) ** 2.0)
            pleat_amp = (
                (0.010 + 0.013 * outer_w)
                * (1.0 - 0.84 * eye_flat)
                * tip_pleat_damp
                * (1.0 - 0.65 * collar_attach)
            )
            pleat = pleat_amp * math.sin(u * math.pi * 11.0 + 0.28 * v) * (0.45 + 0.55 * (1.0 - v))
            tatter_fold = -0.0055 * (tip_w - 0.25) * (1.0 - v) * (1.0 - 0.85 * eye_flat)

            y_front = y_bowl + pleat + tatter_fold - eye_relief
            back_pleat = (
                (0.013 + 0.012 * outer_w)
                * tip_pleat_damp
                * (1.0 - 0.55 * collar_attach)
                * math.sin(u * math.pi * 11.0 + 0.28 * v)
                * (0.45 + 0.55 * (1.0 - v))
            )

            thick_base = 0.0110 + 0.0050 * outer_w + 0.0032 * v + 0.0060 * collar_attach
            thick = thick_base * (1.0 - 0.48 * tip_w * ((1.0 - v) ** 2.0))
            thick = max(0.0050, thick)
            y_back = max(y_front + 0.0045, y_bowl + back_pleat + tatter_fold * 0.6 + thick)

            col_f.append(Vector((x, y_front, z)))
            col_b.append(Vector((x, y_back, z)))

        # Strict vertical monotonicity along each column
        for j in range(1, nv + 1):
            min_z = col_f[j - 1].z + 0.008
            if col_f[j].z < min_z:
                col_f[j].z = min_z
                col_b[j].z = min_z

        front_grid.append(col_f)
        back_grid.append(col_b)

    # Strict horizontal monotonicity across every row
    for j in range(nv + 1):
        for i in range(1, nu + 1):
            min_x = front_grid[i - 1][j].x + 0.0035
            if front_grid[i][j].x < min_x:
                front_grid[i][j].x = min_x
                back_grid[i][j].x = min_x

    # Strict 2D (x, z) quad convexity + strict front/back separation verification!
    # Combined with matched_triangulate=True, this mathematically guarantees ZERO
    # same-shell self-intersections on the cloak shell.
    min_xz_cross = 1e9
    for i in range(nu):
        for j in range(nv):
            pts_xz = [
                (front_grid[i][j].x, front_grid[i][j].z),
                (front_grid[i + 1][j].x, front_grid[i + 1][j].z),
                (front_grid[i + 1][j + 1].x, front_grid[i + 1][j + 1].z),
                (front_grid[i][j + 1].x, front_grid[i][j + 1].z),
            ]
            for k in range(4):
                a, b, c = pts_xz[k], pts_xz[(k + 1) % 4], pts_xz[(k + 2) % 4]
                cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
                min_xz_cross = min(min_xz_cross, cross)
                assert cross > 1e-5, (
                    f"Non-convex/pinched cloak XZ quad at ({i},{j}) corner {k}: cross={cross:.6e}"
                )
    for i in range(nu + 1):
        for j in range(nv + 1):
            th = back_grid[i][j].y - front_grid[i][j].y
            assert th >= 0.0044, f"Thin/inverted cloak thickness at ({i},{j}): {th:.6f}"

    # Build vertical-trapezoid (u, z_norm) local UV grid: mathematically guaranteed
    # 100% convex, zero-overlap, AND zero vertical distortion on all 11 eyes!
    uv_grid = []
    for i, u in enumerate(u_vals):
        col_uv = []
        for j in range(nv + 1):
            p = front_grid[i][j]
            uu = u
            vv = (p.z - CLOAK_Z_UV_MIN) / (CLOAK_Z_UV_MAX - CLOAK_Z_UV_MIN)
            assert 0.0 <= uu <= 1.0, f"Cloak U out of range at ({i},{j}): {uu}"
            assert 0.002 <= vv <= 0.998, f"Cloak V out of range at ({i},{j}): {vv}"
            col_uv.append((uu, vv))
        uv_grid.append(col_uv)

    for i in range(nu):
        for j in range(nv):
            p00 = uv_grid[i][j]
            p10 = uv_grid[i + 1][j]
            p11 = uv_grid[i + 1][j + 1]
            p01 = uv_grid[i][j + 1]
            pts = [p00, p10, p11, p01]
            for k in range(4):
                a, b, c = pts[k], pts[(k + 1) % 4], pts[(k + 2) % 4]
                cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
                assert cross > 1e-8, f"Non-convex UV quad at ({i},{j}) corner {k}: cross={cross}"

    add_solid_sheet(
        bm,
        uv_layer,
        front_grid,
        back_grid,
        UV_CLOAK_FRONT,
        UV_CLOAK_BACK,
        UV_CLOAK_RIM,
        uv_grid=uv_grid,
        matched_triangulate=True,
    )
    return min_xz_cross


def build_shoulder_cowl(bm, uv_layer):
    """Draped dark charcoal gothic collar/cowl resting smoothly across upper shoulders & binding cloak."""
    pts = [
        Vector((-0.145, 0.020, 0.654)),
        Vector((-0.092, 0.012, 0.680)),
        Vector((-0.038, 0.016, 0.684)),
        Vector(( 0.014, 0.020, 0.676)),
        Vector(( 0.070, 0.014, 0.664)),
        Vector(( 0.128, 0.020, 0.644)),
    ]
    rads = [
        (0.015, 0.022),
        (0.024, 0.032),
        (0.028, 0.038),
        (0.028, 0.036),
        (0.024, 0.030),
        (0.015, 0.020),
    ]

    def cowl_prof(vf, ang, lx, ly):
        wave = 1.0 + 0.14 * math.sin(ang * 3.0 + vf * 5.0)
        return lx * wave, ly * wave

    add_closed_tube(
        bm, uv_layer, pts, rads, n_seg=8, uv_box=UV_COWL,
        up_hint=Vector((0.0, 0.0, 1.0)), profile_fn=cowl_prof
    )


def build_head_and_neck(bm, uv_layer):
    """
    Expressive peeking bone-porcelain head + long gracefully curved striped neck
    with 5 sleek flush-sculpted dark charcoal collar bands!
    Height calibrated so head top lands right at Z ≈ 0.864 m after 1.000 m X normalization.
    """
    neck_ctrl = [
        Vector(( 0.010,  0.004, 0.654)),
        Vector(( 0.038,  0.014, 0.722)),
        Vector(( 0.042,  0.014, 0.796)),
        Vector(( 0.002,  0.004, 0.844)),
        Vector((-0.056, -0.010, 0.848)),
        Vector((-0.112, -0.022, 0.832)),
    ]
    n_samples = 11
    neck_pts = [catmull_rom(neck_ctrl, i / (n_samples - 1)) for i in range(n_samples)]
    neck_rads = []
    for i in range(n_samples):
        t = i / (n_samples - 1)
        r = lerp(0.0245, 0.0195, smoothstep(0.0, 1.0, t))
        neck_rads.append((r, r * 0.96))

    add_closed_tube(
        bm, uv_layer, neck_pts, neck_rads, n_seg=10, uv_box=UV_NECK_TUBE,
        up_hint=Vector((0.0, -1.0, 0.0)), taper_caps=True
    )

    ring_ts = [0.13, 0.30, 0.48, 0.66, 0.83]
    frames = build_parallel_transport_frames(neck_pts, up_hint=Vector((0.0, -1.0, 0.0)))
    for idx, rt in enumerate(ring_ts):
        f_idx = rt * (n_samples - 1)
        i0 = min(int(math.floor(f_idx)), n_samples - 2)
        frac = f_idx - i0
        c = neck_pts[i0].lerp(neck_pts[i0 + 1], frac)
        r_vec = frames[i0][0].lerp(frames[i0 + 1][0], frac).normalized()
        t_vec = frames[i0][2].lerp(frames[i0 + 1][2], frac).normalized()
        b_vec = t_vec.cross(r_vec).normalized()
        r_neck = lerp(0.0245, 0.0195, smoothstep(0.0, 1.0, rt))
        major_r = r_neck + 0.0012
        loop_pts = [
            c + r_vec * (major_r * math.cos(2.0 * math.pi * k / 10))
              + b_vec * (major_r * 0.96 * math.sin(2.0 * math.pi * k / 10))
            for k in range(10)
        ]
        su0 = idx / 5.0 + 0.012
        su1 = (idx + 1) / 5.0 - 0.012
        ring_box = subbox(UV_NECK_RINGS, su0, 0.05, su1, 0.95)
        add_closed_torus_loop(
            bm, uv_layer, loop_pts, rad_r=0.0032, rad_b=0.0092, n_seg=5, uv_box=ring_box
        )

    head_center = Vector((-0.148, -0.032, 0.828))
    head_rot = (
        Matrix.Rotation(math.radians(-10.0), 3, "Z")
        @ Matrix.Rotation(math.radians(8.0), 3, "Y")
        @ Matrix.Rotation(math.radians(-5.0), 3, "X")
    )

    def head_deform(p, theta_lat, phi_lon):
        front_fac = max(0.0, -math.cos(phi_lon)) * math.cos(theta_lat)
        p.y += 0.006 * (front_fac ** 2)
        p.x *= 1.0 + 0.05 * math.cos(theta_lat) * (1.0 - abs(math.sin(theta_lat)))
        return p

    add_uv_sphere(
        bm, uv_layer, head_center, (0.061, 0.057, 0.063), head_rot,
        n_lon=16, n_lat=9, uv_box=UV_HEAD, deform_fn=head_deform
    )
    return head_center


def build_skeletal_torso(bm, uv_layer):
    """Sleek sculpted anatomical skeletal ribcage, sternum, narrow waist & pelvis."""
    z_levels = [
        (0.415, -0.002,  0.014, 0.036, 0.025, 0.0),   # Lower pelvis
        (0.445,  0.000,  0.012, 0.042, 0.028, 0.0),   # Iliac crest
        (0.482,  0.002,  0.012, 0.027, 0.022, 0.0),   # Slender waist (under rope belt)
        (0.515,  0.004,  0.010, 0.033, 0.026, 0.4),   # Floating ribs
        (0.545,  0.007,  0.006, 0.043, 0.033, 0.8),   # Lower ribcage
        (0.576,  0.009,  0.002, 0.051, 0.037, 1.0),   # Mid ribcage
        (0.608,  0.011,  0.000, 0.057, 0.039, 1.0),   # Upper ribcage
        (0.636,  0.011,  0.000, 0.064, 0.036, 0.7),   # Pectoral / clavicle flare
        (0.656,  0.011,  0.002, 0.068, 0.032, 0.4),   # Shoulders / collarbones
        (0.670,  0.011,  0.004, 0.036, 0.025, 0.0),   # Neck collar base
    ]

    pts = [Vector((x, y, z)) for (z, x, y, rx, ry, _) in z_levels]
    rads = [(ry, rx) for (_, _, _, rx, ry, _) in z_levels]
    rib_flags = [rf for (*_, rf) in z_levels]

    def torso_prof(vf, ang, lx, ly):
        idx = min(len(rib_flags) - 1, max(0, int(round(vf * (len(rib_flags) - 1)))))
        rf = rib_flags[idx]
        front_w = max(0.0, math.cos(ang)) ** 3
        back_w = max(0.0, -math.cos(ang)) ** 4
        side_w = abs(math.sin(ang))
        rib_micro = 1.0 + 0.032 * rf * math.sin((vf - 0.30) * math.pi * 10.0) * side_w
        lx *= (1.0 - 0.14 * rf * front_w + 0.08 * rf * back_w) * rib_micro
        ly *= (1.0 + 0.05 * rf * side_w) * rib_micro
        return lx, ly

    add_closed_tube(
        bm, uv_layer, pts, rads, n_seg=12, uv_box=UV_TORSO,
        up_hint=Vector((0.0, -1.0, 0.0)), profile_fn=torso_prof, taper_caps=True
    )


def build_rope_sash_and_loincloth(bm, uv_layer):
    """
    Braided hemp rope belt (2 twisted coils + chunky center knot + dangling tassel)
    plus draped dark charcoal loincloth skirt framing the upper thighs.
    """
    for c_idx, (zc, tilt_x, rx, ry) in enumerate([
        (0.496,  0.004, 0.042, 0.033),
        (0.478, -0.005, 0.044, 0.035),
    ]):
        n_loop = 12
        loop_pts = []
        for i in range(n_loop):
            a = 2.0 * math.pi * i / n_loop
            loop_pts.append(Vector((
                0.002 + rx * math.cos(a),
                0.010 + ry * math.sin(a),
                zc + tilt_x * math.cos(a + 0.5),
            )))
        coil_box = subbox(UV_ROPE, 0.01, 0.02 + c_idx * 0.25, 0.58, 0.24 + c_idx * 0.25)
        add_closed_torus_loop(
            bm, uv_layer, loop_pts, rad_r=0.0092, rad_b=0.0092, n_seg=5,
            uv_box=coil_box, twist_bumps=6
        )

    knot_box = subbox(UV_ROPE, 0.62, 0.02, 0.98, 0.48)
    add_uv_sphere(
        bm, uv_layer, Vector((0.006, -0.028, 0.486)), (0.018, 0.015, 0.015),
        Matrix.Identity(3), n_lon=8, n_lat=5, uv_box=knot_box
    )

    tail_ctrl = [
        Vector((0.010, -0.030, 0.482)),
        Vector((0.032, -0.034, 0.440)),
        Vector((0.044, -0.032, 0.396)),
        Vector((0.046, -0.028, 0.360)),
    ]
    tail_pts = [catmull_rom(tail_ctrl, i / 5.0) for i in range(6)]
    tail_rads = [
        (0.0088, 0.0088), (0.0082, 0.0082), (0.0078, 0.0078),
        (0.0074, 0.0074), (0.0102, 0.0102), (0.0080, 0.0080),
    ]
    tail_box = subbox(UV_ROPE, 0.02, 0.54, 0.98, 0.98)
    add_closed_tube(
        bm, uv_layer, tail_pts, tail_rads, n_seg=5, uv_box=tail_box,
        up_hint=Vector((0.0, -1.0, 0.0)), taper_caps=True
    )

    nu_l, nv_l = 6, 4
    f_grid, b_grid = [], []
    for i in range(nu_l + 1):
        u = i / nu_l
        ang = lerp(-2.25, 1.30, u)
        col_f, col_b = [], []
        for j in range(nv_l + 1):
            v = j / nv_l
            z_bot = 0.292 + 0.095 * smoothstep(0.45, 0.85, u) + 0.014 * math.sin(u * math.pi * 5.0)
            z = lerp(z_bot, 0.484, v)
            flare = lerp(0.064, 0.042, v)
            x = 0.002 + flare * math.sin(ang)
            y_base = 0.010 - flare * 0.82 * math.cos(ang)
            pleat = 0.004 * math.sin(u * math.pi * 5.0) * (1.0 - v)
            nx = math.sin(ang)
            ny = -math.cos(ang)
            col_f.append(Vector((x + nx * (0.004 + pleat), y_base + ny * (0.004 + pleat), z)))
            col_b.append(Vector((x - nx * 0.004, y_base - ny * 0.004, z)))
        f_grid.append(col_f)
        b_grid.append(col_b)

    add_solid_sheet(
        bm, uv_layer, f_grid, b_grid,
        subbox(UV_LOINCLOTH, 0.01, 0.16, 0.48, 0.98),
        subbox(UV_LOINCLOTH, 0.52, 0.16, 0.99, 0.98),
        subbox(UV_LOINCLOTH, 0.01, 0.01, 0.99, 0.12),
    )


def build_arms_and_hands(bm, uv_layer):
    """
    Long slender arched skeletal arms + sculpted palms + 10 dramatic splayed
    curved skeletal fingers gripping & draping over the curved bat-wing cloak
    peaks! Every single finger knuckle base (`p0`) is seated solidly INSIDE the
    palm/wrist ridge (`0.0 mm` gap on all extremities near x = ±0.34..0.39).
    """
    arm_specs = [
        # Viewer's LEFT arm (clean diagonal upward reach -> opens crisp catenary gap underneath!)
        {
            "ctrl": [
                Vector((-0.058,  0.002, 0.654)),
                Vector((-0.172, -0.005, 0.680)),
                Vector((-0.268, -0.014, 0.720)),
                Vector((-0.346, -0.022, 0.750)),
            ],
            "palm_end": Vector((-0.384, -0.032, 0.726)),
            # All 5 finger bases seated solidly inside palm chord (-0.346..-0.384, -0.022..-0.032, 0.750..0.726)
            "fingers": [
                (Vector((-0.354, -0.025, 0.742)), Vector((-0.356, -0.040, 0.692)), Vector((-0.346, -0.044, 0.640)), Vector((-0.332, -0.038, 0.600)), 0.95),
                (Vector((-0.368, -0.028, 0.737)), Vector((-0.388, -0.045, 0.690)), Vector((-0.394, -0.046, 0.634)), Vector((-0.388, -0.038, 0.584)), 1.00),
                (Vector((-0.378, -0.031, 0.732)), Vector((-0.415, -0.046, 0.686)), Vector((-0.432, -0.042, 0.626)), Vector((-0.436, -0.032, 0.568)), 1.05),
                (Vector((-0.383, -0.031, 0.727)), Vector((-0.436, -0.040, 0.678)), Vector((-0.464, -0.034, 0.622)), Vector((-0.474, -0.024, 0.572)), 0.98),
                (Vector((-0.384, -0.029, 0.722)), Vector((-0.450, -0.032, 0.670)), Vector((-0.484, -0.026, 0.628)), Vector((-0.498, -0.018, 0.590)), 0.90),
            ],
        },
        # Viewer's RIGHT arm (graceful elbow dip & strong upward reach to right knuckles!)
        {
            "ctrl": [
                Vector(( 0.066,  0.002, 0.646)),
                Vector(( 0.180,  0.002, 0.620)),
                Vector(( 0.270, -0.010, 0.670)),
                Vector(( 0.346, -0.022, 0.714)),
            ],
            "palm_end": Vector((0.382, -0.032, 0.692)),
            # All 5 finger bases seated solidly inside palm chord (0.346..0.382, -0.022..-0.032, 0.714..0.692)
            "fingers": [
                (Vector((0.354, -0.025, 0.707)), Vector((0.358, -0.039, 0.658)), Vector((0.348, -0.042, 0.608)), Vector((0.338, -0.036, 0.570)), 0.95),
                (Vector((0.368, -0.028, 0.702)), Vector((0.388, -0.044, 0.656)), Vector((0.394, -0.044, 0.600)), Vector((0.388, -0.036, 0.552)), 1.00),
                (Vector((0.376, -0.031, 0.698)), Vector((0.415, -0.044, 0.652)), Vector((0.434, -0.040, 0.592)), Vector((0.440, -0.030, 0.536)), 1.05),
                (Vector((0.381, -0.031, 0.693)), Vector((0.436, -0.038, 0.646)), Vector((0.464, -0.032, 0.592)), Vector((0.476, -0.022, 0.546)), 0.98),
                (Vector((0.382, -0.029, 0.688)), Vector((0.450, -0.030, 0.640)), Vector((0.484, -0.024, 0.598)), Vector((0.498, -0.016, 0.562)), 0.90),
            ],
        },
    ]

    for a_idx, spec in enumerate(arm_specs):
        u_a = 0.01 + a_idx * 0.50
        u_b = 0.49 + a_idx * 0.50

        arm_pts = [catmull_rom(spec["ctrl"], i / 6.0) for i in range(7)]
        arm_pts.append(spec["palm_end"])
        arm_rads = [
            (0.0145, 0.0135), (0.0115, 0.0105),
            (0.0132, 0.0122),  # elbow joint swell
            (0.0102, 0.0098), (0.0100, 0.0095),
            (0.0125, 0.0115),  # wrist swell
            (0.0148, 0.0115),  # palm flare
            (0.0132, 0.0096),  # knuckle ridge
        ]
        arm_box = subbox(UV_ARMS_HANDS, u_a, 0.54, u_b, 0.98)
        add_closed_tube(
            bm, uv_layer, arm_pts, arm_rads, n_seg=7, uv_box=arm_box,
            up_hint=Vector((0.0, -1.0, 0.0)), taper_caps=True
        )

        for f_idx, (p0, p1, p2, p3, r_sc) in enumerate(spec["fingers"]):
            f_pts = [p0, p1, p2, p3]
            f_rads = [
                (0.0064 * r_sc, 0.0058 * r_sc),
                (0.0058 * r_sc, 0.0052 * r_sc),
                (0.0044 * r_sc, 0.0040 * r_sc),
                (0.0026 * r_sc, 0.0024 * r_sc),
            ]
            fu0 = lerp(u_a, u_b, f_idx / 5.0 + 0.015)
            fu1 = lerp(u_a, u_b, (f_idx + 1) / 5.0 - 0.015)
            f_box = subbox(UV_ARMS_HANDS, fu0, 0.02, fu1, 0.48)
            add_closed_tube(
                bm, uv_layer, f_pts, f_rads, n_seg=5, uv_box=f_box,
                up_hint=Vector((0.0, -1.0, 0.0)), taper_caps=True
            )


def build_legs_and_feet(bm, uv_layer):
    """
    Graceful sculpted skeletal legs and solid broad sculpted feet planted flat on Z = 0.000!
    Stride calibrated so total Y depth matches original ~0.303 m cleanly.
    """
    leg_specs = [
        {
            "hip":   Vector((-0.026,  0.012, 0.432)),
            "knee":  Vector((-0.058,  0.026, 0.238)),
            "ankle": Vector((-0.100,  0.052, 0.028)),
            "heel":  Vector((-0.106,  0.074, 0.014)),
            "midft": Vector((-0.116,  0.024, 0.013)),
            "toes":  Vector((-0.130, -0.022, 0.009)),
        },
        {
            "hip":   Vector(( 0.026,  0.004, 0.432)),
            "knee":  Vector(( 0.040, -0.046, 0.246)),
            "ankle": Vector(( 0.072, -0.064, 0.028)),
            "heel":  Vector(( 0.068, -0.042, 0.014)),
            "midft": Vector(( 0.084, -0.102, 0.013)),
            "toes":  Vector(( 0.102, -0.158, 0.009)),
        },
    ]

    for l_idx, sp in enumerate(leg_specs):
        u_a = 0.01 + l_idx * 0.50
        u_b = 0.49 + l_idx * 0.50

        leg_ctrl = [
            sp["hip"],
            sp["hip"].lerp(sp["knee"], 0.45) + Vector((0.0, -0.006, 0.0)),
            sp["knee"],
            sp["knee"].lerp(sp["ankle"], 0.50) + Vector((0.0, 0.004, 0.0)),
            sp["ankle"],
        ]
        leg_pts = [catmull_rom(leg_ctrl, i / 7.0) for i in range(8)]
        leg_rads = [
            (0.019, 0.017), (0.0155, 0.0145), (0.0138, 0.0128),
            (0.0172, 0.0162),  # bony knee joint
            (0.0135, 0.0130), (0.0120, 0.0115), (0.0105, 0.0100),
            (0.0115, 0.0110),  # ankle malleoli
        ]
        leg_box = subbox(UV_LEGS_FEET, u_a, 0.42, u_b, 0.98)
        add_closed_tube(
            bm, uv_layer, leg_pts, leg_rads, n_seg=7, uv_box=leg_box,
            up_hint=Vector((0.0, -1.0, 0.0)), taper_caps=True
        )

        knee_box = subbox(UV_LEGS_FEET, u_a + 0.02, 0.28, u_b - 0.02, 0.40)
        add_uv_sphere(
            bm, uv_layer, sp["knee"] + Vector((0.0, -0.010, 0.002)),
            (0.0125, 0.0105, 0.0145), Matrix.Identity(3),
            n_lon=6, n_lat=4, uv_box=knee_box
        )

        foot_pts = [
            sp["heel"],
            sp["heel"].lerp(sp["midft"], 0.5) + Vector((0.0, 0.0, 0.004)),
            sp["midft"],
            sp["midft"].lerp(sp["toes"], 0.6),
            sp["toes"],
        ]
        foot_rads = [
            (0.013, 0.013),
            (0.016, 0.017),
            (0.014, 0.022),
            (0.011, 0.024),
            (0.007, 0.016),
        ]

        def foot_flat_sole(vf, ang, lx, ly):
            if lx < 0.0:
                lx = max(lx * 0.55, -0.011)
            if vf > 0.55 and lx > 0.0:
                lx += 0.0022 * math.cos(ly * 260.0)
            return lx, ly

        foot_box = subbox(UV_LEGS_FEET, u_a, 0.02, u_b, 0.26)
        n_v_before = len(bm.verts)
        add_closed_tube(
            bm, uv_layer, foot_pts, foot_rads, n_seg=6, uv_box=foot_box,
            up_hint=Vector((0.0, 0.0, 1.0)), profile_fn=foot_flat_sole, taper_caps=True
        )
        bm.verts.ensure_lookup_table()
        foot_verts = bm.verts[n_v_before:]
        min_fz = min(v.co.z for v in foot_verts)
        for v in foot_verts:
            v.co.z -= min_fz
            if v.co.z < 0.0045:
                v.co.z = 0.0


# ==============================================================================
# 5. FULL MESH ASSEMBLY, EXACT 1.000m WIDTH NORMALIZATION & SHARP-EDGE PASS
# ==============================================================================

def build_hush_behind_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mesh = bpy.data.meshes.new("HushBehind_HemFix_Mesh")
    obj = bpy.data.objects.new("hush_behind", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    cloak_min_xz_cross = build_cloak(bm, uv_layer)
    build_shoulder_cowl(bm, uv_layer)
    head_center_raw = build_head_and_neck(bm, uv_layer)
    build_skeletal_torso(bm, uv_layer)
    build_rope_sash_and_loincloth(bm, uv_layer)
    build_arms_and_hands(bm, uv_layer)
    build_legs_and_feet(bm, uv_layer)

    # Exact uniform normalization: X width == 1.00000 m, X/Y centered at 0.0, Z_min == 0.00000 m
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    w_x = max(xs) - min(xs)
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    zmin = min(zs)
    scale = 1.0 / w_x

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    head_center = Vector((
        (head_center_raw.x - cx) * scale,
        (head_center_raw.y - cy) * scale,
        (head_center_raw.z - zmin) * scale,
    ))

    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bm.normal_update()

    # Verify every connected shell has positive outward volume
    visited_f = set()
    bm.faces.ensure_lookup_table()
    for f in bm.faces:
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
            v0, v1, v2 = [v.co for v in tri.verts]
            vol += v0.dot(v1.cross(v2)) / 6.0
        if vol < 0.0:
            bmesh.ops.reverse_faces(bm, faces=sf)

    bm.normal_update()

    # Batch-2 Gold-Standard Sharp-Edge Rule (55 deg threshold -> guaranteed 0 opposing normal faces!)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(55.0):
            e.smooth = False
        else:
            e.smooth = True

    bm.to_mesh(mesh)
    bm.free()

    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = "hush_behind"
    obj["study"] = "neon-batch-2-polish"

    return obj, head_center, cloak_min_xz_cross


# ==============================================================================
# 6. PAINTERLY 1024x1024 PBR TEXTURE GENERATOR (ALBEDO, ORM, NORMAL, EMISSIVE)
# ==============================================================================

def _value_noise_2d(res, grid_n, seed):
    rng = np.random.default_rng(seed)
    g = rng.random((grid_n, grid_n), dtype=np.float32)
    img = Image.fromarray((g * 255.0).astype(np.uint8), mode="L")
    img = img.resize((res, res), Image.Resampling.BICUBIC)
    return np.asarray(img, dtype=np.float32) / 255.0


def _hex(h):
    h = h.lstrip("#")
    return np.array([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)], dtype=np.float32) / 255.0


def generate_pbr_textures():
    N = TEX_SIZE
    u_lin = (np.arange(N, dtype=np.float32) + 0.5) / N
    v_lin = 1.0 - (np.arange(N, dtype=np.float32) + 0.5) / N
    U, V = np.meshgrid(u_lin, v_lin)

    n_broad = _value_noise_2d(N, 12, 101)
    n_med   = _value_noise_2d(N, 32, 202)
    n_fine  = _value_noise_2d(N, 96, 303)
    n_grit  = _value_noise_2d(N, 220, 404)
    fbm = np.clip(0.45 * n_broad + 0.32 * n_med + 0.16 * n_fine + 0.07 * n_grit, 0.0, 1.0)

    # Signature palette (faithful to hush_behind.jpg & Codex requirements)
    C_CLOAK_DARK   = _hex("#221E26")   # Deep charcoal-umber-plum fold shadow
    C_CLOAK_MID    = _hex("#302A33")   # Core charcoal-slate / dark umber-plum exterior
    C_CLOAK_HI     = _hex("#4A3F4B")   # Warm weathered plum-slate highlight on drapery ridges
    C_CRIMSON_DEEP = _hex("#380912")   # Recessed wine-plum velvet folds / eye creases
    C_CRIMSON_MID  = _hex("#6A131F")   # Rich deep crimson-velvet cloak interior
    C_CRIMSON_HI   = _hex("#A42030")   # Bright theatrical scarlet-velvet crests
    C_EYE_OUTER    = _hex("#F2BA32")   # Warm golden-amber iris rim
    C_EYE_CORE     = _hex("#FFE98E")   # Luminous golden-cream eye center
    C_EYE_VEIN     = _hex("#D48D1C")   # Subtle warm iris veins
    C_PUPIL        = _hex("#12090C")   # Razor-sharp dark vertical slit pupil
    C_BONE_HI      = _hex("#E6DACB")   # Pale bone-porcelain highlight
    C_BONE_MID     = _hex("#C8B6A5")   # Sculpted ivory bone midtone
    C_BONE_SHAD    = _hex("#7E6658")   # Warm umber bone recess / intercostal shadow
    C_BAND_DARK    = _hex("#272126")   # Bold charcoal-umber neck bands
    C_ROPE_HI      = _hex("#DAC59F")   # Warm hemp rope highlight
    C_ROPE_SHAD    = _hex("#7D6749")   # Braided hemp shadow
    C_SMILE_INK    = _hex("#261A18")   # Crisp dark grin lines & button eyes

    albedo   = np.broadcast_to(C_CLOAK_MID, (N, N, 3)).copy()
    ao       = np.full((N, N), 0.90, dtype=np.float32)
    rough    = np.full((N, N), 0.84, dtype=np.float32)
    metal    = np.zeros((N, N), dtype=np.float32)
    height   = np.full((N, N), 0.50, dtype=np.float32)
    emissive = np.zeros((N, N, 3), dtype=np.float32)

    def box_mask(box, pad=0.005):
        u0, v0, u1, v1 = box
        m = (U >= u0 - pad) & (U <= u1 + pad) & (V >= v0 - pad) & (V <= v1 + pad)
        lu = np.clip((U - u0) / (u1 - u0), 0.0, 1.0)
        lv = np.clip((V - v0) / (v1 - v0), 0.0, 1.0)
        return m, lu, lv

    # Precompute 1D lookup tables for exact top catenary & jagged hem in (u, z_norm) UV space
    lu_1d = np.linspace(0.0, 1.0, 512, dtype=np.float64)
    u_param_1d = lu_1d
    top_z_1d = np.array([eval_cloak_top_z(up) for up in u_param_1d], dtype=np.float32)
    bot_z_1d = np.array([eval_jagged_hem(up)[0] for up in u_param_1d], dtype=np.float32)
    top_v_1d = (top_z_1d - CLOAK_Z_UV_MIN) / (CLOAK_Z_UV_MAX - CLOAK_Z_UV_MIN)
    bot_v_1d = (bot_z_1d - CLOAK_Z_UV_MIN) / (CLOAK_Z_UV_MAX - CLOAK_Z_UV_MIN)

    # ------------------------------------------------------------------
    # 1. CLOAK INTERIOR LINING + ALL 11 LUMINOUS GOLDEN ALMOND EYES
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_CLOAK_FRONT, pad=0.008)

    top_v_map = np.interp(lu, lu_1d, top_v_1d).astype(np.float32)
    bot_v_map = np.interp(lu, lu_1d, bot_v_1d).astype(np.float32)

    pleat_v = 0.5 + 0.5 * np.sin(lu * math.pi * 11.0 + 0.28 * lv + 0.4 * (n_broad - 0.5))
    velvet_grain = np.clip(0.48 * pleat_v + 0.36 * fbm + 0.16 * n_fine, 0.0, 1.0)

    # Outer dark charcoal-plum curled lapels + exact catenary-following top collar trim!
    lapel_l = np.clip((0.106 - lu + 0.025 * (n_med - 0.5) + 0.015 * np.sin(lv * 18.0)) / 0.040, 0.0, 1.0)
    lapel_r = np.clip((lu - 0.894 + 0.025 * (n_med - 0.5) + 0.015 * np.sin(lv * 18.0 + 1.0)) / 0.040, 0.0, 1.0)
    dist_from_top = top_v_map - lv
    top_trim = np.clip((0.068 - dist_from_top + 0.020 * (n_med - 0.5)) / 0.044, 0.0, 1.0)
    dark_edge = np.clip(np.maximum(np.maximum(lapel_l, lapel_r), top_trim), 0.0, 1.0)

    center_vignette = np.exp(-(((lu - 0.50) / 0.080) ** 2)) * 0.46
    dist_from_bot = lv - bot_v_map
    hem_dark = np.clip((0.055 - dist_from_bot + 0.020 * (n_med - 0.5)) / 0.060, 0.0, 1.0) * 0.30

    crim_col = (
        C_CRIMSON_DEEP * (1.0 - velvet_grain[..., None]) * 0.44
        + C_CRIMSON_MID * (0.56 + 0.24 * (1.0 - velvet_grain[..., None]))
        + C_CRIMSON_HI * np.clip((velvet_grain - 0.36) * 1.40, 0.0, 1.0)[..., None] * 0.60
    )
    crim_col *= (1.0 - 0.46 * np.maximum(center_vignette, hem_dark))[..., None]

    ext_col = (
        C_CLOAK_DARK * (1.0 - velvet_grain[..., None]) * 0.55
        + C_CLOAK_MID * 0.45
        + C_CLOAK_HI * np.clip((velvet_grain - 0.42) * 1.55, 0.0, 1.0)[..., None] * 0.62
    )

    cf_col = crim_col * (1.0 - dark_edge[..., None]) + ext_col * dark_edge[..., None]
    cf_ao = 0.72 + 0.24 * velvet_grain - 0.24 * center_vignette
    cf_rough = 0.80 + 0.10 * (n_fine - 0.5) + 0.06 * dark_edge
    cf_h = 0.50 + 0.16 * (pleat_v - 0.5) + 0.06 * (n_fine - 0.5)
    cf_em = np.zeros((N, N, 3), dtype=np.float32)

    # Paint ALL 11 luminous golden almond eyes (100% undistorted in world-planar UV space!)
    for _, eu, ev, eru, erv, eang, _ in LINING_EYES:
        ang_r = math.radians(eang)
        ca = math.cos(ang_r)
        sa = math.sin(ang_r)
        du = lu - eu
        dv = lv - ev
        lx = (du * ca + dv * sa) / eru
        ly = (-du * sa + dv * ca) / erv

        x_clamped = np.clip(np.abs(lx), 0.0, 1.5)
        arch = np.power(np.clip(1.0 - np.minimum(x_clamped, 1.0) ** 2, 0.0, 1.0), 0.76)
        d_almond = np.where(
            x_clamped < 0.999,
            np.abs(ly) / np.maximum(arch, 1e-4),
            1.0 + np.hypot(x_clamped - 1.0, np.abs(ly)) * 2.4,
        )
        r_lid = np.hypot(lx * 0.92, ly * 1.15)

        lid_outer = np.exp(-(((r_lid - 1.08) / 0.28) ** 2))
        lid_crease = np.exp(-(((d_almond - 1.07) / 0.13) ** 2)) * (r_lid < 1.38)
        lid_ridge = np.exp(-(((r_lid - 1.24) / 0.16) ** 2))

        cf_col = cf_col * (1.0 - 0.70 * lid_crease[..., None]) + C_CRIMSON_DEEP * (0.70 * lid_crease[..., None])
        cf_col = cf_col * (1.0 - 0.36 * lid_ridge[..., None]) + C_CRIMSON_HI * (0.36 * lid_ridge[..., None])
        cf_ao = cf_ao * (1.0 - 0.44 * lid_crease)
        cf_h = cf_h - 0.20 * lid_crease + 0.24 * lid_ridge

        in_eye = np.clip((1.03 - d_almond) / 0.09, 0.0, 1.0)
        rad_dist = np.clip(np.hypot(lx * 0.85, ly * 1.05), 0.0, 1.0)
        iris_ang = np.arctan2(ly, lx)
        veins = 0.5 + 0.5 * np.sin(iris_ang * 14.0 + 3.0 * n_med)
        eye_col = (
            C_EYE_CORE * (1.0 - rad_dist[..., None] * 0.62)
            + C_EYE_OUTER * (rad_dist[..., None] * 0.62)
        )
        lid_shad = np.clip((d_almond - 0.72) / 0.30, 0.0, 1.0)
        eye_col = eye_col * (1.0 - 0.30 * lid_shad[..., None]) + C_EYE_VEIN * (0.30 * lid_shad[..., None])
        eye_col *= (0.93 + 0.07 * veins)[..., None]

        p_ang = math.radians(-eang * 0.78)
        cp = math.cos(p_ang)
        sp = math.sin(p_ang)
        px = lx * cp + ly * sp
        py = -lx * sp + ly * cp
        y_p = np.abs(py) / 0.78
        pupil_half_w = 0.115 * np.power(np.clip(1.0 - np.minimum(y_p, 1.0) ** 2, 0.0, 1.0), 0.72)
        d_pupil = np.where(y_p < 0.999, np.abs(px) / np.maximum(pupil_half_w, 1e-4), 2.0)
        in_pupil = np.clip((1.05 - d_pupil) / 0.16, 0.0, 1.0) * in_eye

        glint = np.exp(-(((px + 0.18) / 0.09) ** 2 + ((py - 0.22) / 0.10) ** 2)) * in_eye * (1.0 - in_pupil * 0.5)

        eye_final = eye_col * (1.0 - in_pupil[..., None]) + C_PUPIL * in_pupil[..., None]
        eye_final = np.clip(eye_final + glint[..., None] * 0.28, 0.0, 1.0)

        cf_col = cf_col * (1.0 - in_eye[..., None]) + eye_final * in_eye[..., None]
        cf_ao = cf_ao * (1.0 - in_eye) + 1.0 * in_eye
        cf_rough = cf_rough * (1.0 - in_eye) + 0.22 * in_eye
        cf_h = cf_h * (1.0 - in_eye) + (0.65 + 0.18 * (1.0 - rad_dist) - 0.10 * in_pupil) * in_eye

        glow_strength = in_eye * (1.0 - 0.97 * in_pupil) * (0.94 - 0.28 * lid_shad)
        halo_bleed = lid_outer * (1.0 - in_eye) * 0.13
        eye_em = (
            eye_col * glow_strength[..., None] * 0.96
            + np.array([0.85, 0.26, 0.08], dtype=np.float32) * halo_bleed[..., None]
        )
        cf_em = np.maximum(cf_em, eye_em)

    albedo[m] = np.clip(cf_col, 0.0, 1.0)[m]
    ao[m] = np.clip(cf_ao, 0.25, 1.0)[m]
    rough[m] = np.clip(cf_rough, 0.20, 0.95)[m]
    height[m] = np.clip(cf_h, 0.0, 1.0)[m]
    emissive[m] = np.clip(cf_em, 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 2. CLOAK EXTERIOR BACK & PERIMETER RIM (Weathered Charcoal-Umber-Plum)
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_CLOAK_BACK, pad=0.008)
    bot_v_bk = np.interp(lu, lu_1d, bot_v_1d).astype(np.float32)
    back_pleat = 0.5 + 0.5 * np.sin(lu * math.pi * 11.0 + 0.25 * lv + 0.45 * (n_broad - 0.5))
    weave = 0.5 + 0.5 * np.sin(lu * 240.0) * np.sin(lv * 240.0)
    mix_b = np.clip(0.54 * back_pleat + 0.36 * fbm + 0.10 * weave, 0.0, 1.0)
    bk_col = (
        C_CLOAK_DARK * (1.0 - mix_b[..., None]) * 0.52
        + C_CLOAK_MID * 0.48
        + C_CLOAK_HI * np.clip((mix_b - 0.34) * 1.50, 0.0, 1.0)[..., None] * 0.72
    )
    hem_tint = np.clip((0.06 - (lv - bot_v_bk) + 0.025 * (n_med - 0.5)) / 0.07, 0.0, 1.0) * 0.30
    bk_col = bk_col * (1.0 - hem_tint[..., None]) + C_CRIMSON_MID * hem_tint[..., None]
    albedo[m] = np.clip(bk_col, 0.0, 1.0)[m]
    ao[m] = np.clip(0.58 + 0.38 * back_pleat, 0.35, 1.0)[m]
    rough[m] = np.clip(0.84 + 0.08 * (n_fine - 0.5), 0.72, 0.94)[m]
    height[m] = np.clip(0.50 + 0.24 * (back_pleat - 0.5) + 0.08 * (weave - 0.5), 0.0, 1.0)[m]

    m, lu, lv = box_mask(UV_CLOAK_RIM, pad=0.005)
    rim_col = C_CLOAK_DARK * 0.55 + C_CRIMSON_DEEP * 0.45
    albedo[m] = np.clip(rim_col * (0.85 + 0.25 * fbm[..., None]), 0.0, 1.0)[m]
    ao[m] = 0.75
    rough[m] = 0.86

    # ------------------------------------------------------------------
    # 3. EXPRESSIVE PEEKING HEAD (Porcelain Orb + Wide Stitched Grin + Eyes)
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_HEAD, pad=0.008)
    dx = (lu - 0.50) * 2.0
    dy = (lv - 0.50) * 2.0

    porcelain_grad = np.clip(0.52 + 0.42 * dy - 0.28 * (dx ** 2), 0.0, 1.0)
    hd_col = (
        C_BONE_MID * (1.0 - porcelain_grad[..., None])
        + C_BONE_HI * porcelain_grad[..., None]
    )
    hd_col *= (0.94 + 0.08 * fbm)[..., None]
    hd_ao = np.full((N, N), 0.92, dtype=np.float32)
    hd_rough = np.clip(0.46 + 0.12 * (n_med - 0.5), 0.34, 0.64)
    hd_h = np.full((N, N), 0.52, dtype=np.float32) + 0.03 * (n_fine - 0.5)

    smile_half_w = 0.295
    sx = dx / smile_half_w
    smile_center_y = -0.175 + 0.315 * (sx ** 2)
    smile_half_h = 0.175 * np.power(np.clip(1.0 - np.minimum(np.abs(sx), 1.0) ** 2, 0.0, 1.0), 0.62)

    in_smile_x = np.abs(sx) < 1.02
    dist_smile_y = np.abs(dy - smile_center_y)
    in_mouth = in_smile_x & (dist_smile_y <= smile_half_h)

    outline_d = np.abs(dist_smile_y - smile_half_h)
    on_outline = in_smile_x & (outline_d < 0.015) & (smile_half_h > 0.002)
    corner_l = np.hypot((dx + smile_half_w) * 1.05, (dy - 0.140) * 1.05) < 0.020
    corner_r = np.hypot((dx - smile_half_w) * 1.05, (dy - 0.140) * 1.05) < 0.020

    on_bite = in_mouth & (dist_smile_y < 0.011)
    tooth_phase = np.abs(np.sin(sx * math.pi * 6.5))
    on_tooth_gap = in_mouth & (tooth_phase < 0.095)

    teeth_col = C_BONE_HI * (0.95 - 0.20 * (sx ** 2))[..., None]
    smile_lines = np.clip(
        on_outline.astype(np.float32)
        + on_bite.astype(np.float32) * 0.92
        + on_tooth_gap.astype(np.float32) * 0.88
        + corner_l.astype(np.float32) * 0.78
        + corner_r.astype(np.float32) * 0.78,
        0.0,
        1.0,
    )

    hd_col = np.where(in_mouth[..., None], teeth_col, hd_col)
    hd_col = hd_col * (1.0 - smile_lines[..., None]) + C_SMILE_INK * smile_lines[..., None]
    hd_ao = hd_ao * (1.0 - 0.45 * smile_lines)
    hd_h = hd_h - 0.24 * smile_lines + 0.06 * in_mouth.astype(np.float32)

    for ex, ey in [(-0.235, 0.175), (+0.235, 0.175)]:
        er = np.hypot((dx - ex) * 1.05, (dy - ey) * 1.0)
        e_mask = np.clip((0.036 - er) / 0.009, 0.0, 1.0)
        e_rim = np.exp(-(((er - 0.040) / 0.011) ** 2))
        e_glint = np.exp(-(((dx - (ex - 0.010)) / 0.009) ** 2 + ((dy - (ey + 0.010)) / 0.009) ** 2))
        hd_col = hd_col * (1.0 - 0.30 * e_rim[..., None]) + C_BONE_SHAD * (0.30 * e_rim[..., None])
        hd_col = hd_col * (1.0 - e_mask[..., None]) + C_SMILE_INK * e_mask[..., None]
        hd_col = np.clip(hd_col + e_glint[..., None] * 0.68 * e_mask[..., None], 0.0, 1.0)
        hd_rough = hd_rough * (1.0 - e_mask) + 0.14 * e_mask
        hd_h = hd_h - 0.16 * e_mask

    albedo[m] = np.clip(hd_col, 0.0, 1.0)[m]
    ao[m] = np.clip(hd_ao, 0.35, 1.0)[m]
    rough[m] = np.clip(hd_rough, 0.14, 0.85)[m]
    height[m] = np.clip(hd_h, 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 4. CURVED STRIPED NECK & 5 SLEEK DARK COLLAR BANDS
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_NECK_TUBE, pad=0.006)
    striation = 0.5 + 0.5 * np.sin(lu * math.pi * 16.0 + 0.8 * n_med)
    nk_col = C_BONE_MID * (0.45 + 0.25 * (1.0 - striation[..., None])) + C_BONE_HI * (0.35 + 0.35 * striation[..., None])
    v_shaft = np.clip(lv / 0.80, 0.0, 1.0)
    band_dark = np.zeros_like(v_shaft)
    for rt in [0.13, 0.30, 0.48, 0.66, 0.83]:
        band_dark = np.maximum(band_dark, np.exp(-(((v_shaft - rt) / 0.052) ** 2)))
    nk_col = nk_col * (1.0 - 0.90 * band_dark[..., None]) + C_BAND_DARK * (0.90 * band_dark[..., None])
    albedo[m] = np.clip(nk_col, 0.0, 1.0)[m]
    ao[m] = np.clip(0.90 - 0.30 * band_dark, 0.45, 1.0)[m]
    rough[m] = np.clip(0.58 + 0.22 * band_dark + 0.06 * (n_fine - 0.5), 0.42, 0.88)[m]
    height[m] = np.clip(0.50 + 0.08 * (striation - 0.5) - 0.10 * band_dark, 0.0, 1.0)[m]

    m, lu, lv = box_mask(UV_NECK_RINGS, pad=0.005)
    ring_col = C_BAND_DARK * (0.82 + 0.35 * fbm[..., None]) + C_CLOAK_HI * 0.12
    albedo[m] = np.clip(ring_col, 0.0, 1.0)[m]
    ao[m] = 0.80
    rough[m] = np.clip(0.76 + 0.08 * (n_fine - 0.5), 0.64, 0.88)[m]
    height[m] = np.clip(0.56 + 0.06 * (n_fine - 0.5), 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 5. SCULPTED ANATOMICAL RIBCAGE, STERNUM & CLAVICLES
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_TORSO, pad=0.008)
    v_t = np.clip(lv / 0.80, 0.0, 1.0)
    dist_front = np.minimum(lu, 1.0 - lu)
    v_arched = v_t + 0.14 * np.sin(dist_front * math.pi * 2.0) ** 1.3
    rib_wave = 0.5 + 0.5 * np.sin((v_arched - 0.24) * math.pi * 12.0)
    rib_crest = np.power(rib_wave, 0.72)

    in_rib_zone = np.clip((v_t - 0.26) / 0.07, 0.0, 1.0) * np.clip((0.83 - v_t) / 0.07, 0.0, 1.0)
    sternum_w = np.exp(-((dist_front / 0.055) ** 2)) * np.clip((v_t - 0.42) / 0.12, 0.0, 1.0)
    clavicle_line = np.exp(-(((v_t - (0.82 + 0.26 * dist_front)) / 0.032) ** 2)) * (dist_front < 0.24)
    subcostal = np.exp(-(((dist_front / 0.08) ** 2) + (((v_t - 0.34) / 0.09) ** 2)))

    rib_hi = np.clip(
        rib_crest * in_rib_zone * (1.0 - 0.85 * sternum_w)
        + sternum_w * 0.92
        + clavicle_line * 0.95
        + (1.0 - in_rib_zone) * 0.68
        - 0.42 * subcostal,
        0.0,
        1.0,
    )
    tr_col = (
        C_BONE_SHAD * (1.0 - rib_hi[..., None]) * 0.82
        + C_BONE_MID * (0.32 + 0.32 * rib_hi[..., None])
        + C_BONE_HI * np.clip((rib_hi - 0.38) * 1.60, 0.0, 1.0)[..., None] * 0.58
    )
    tr_col *= (0.90 + 0.16 * fbm)[..., None]
    albedo[m] = np.clip(tr_col, 0.0, 1.0)[m]
    ao[m] = np.clip(0.42 + 0.54 * rib_hi, 0.34, 1.0)[m]
    rough[m] = np.clip(0.68 - 0.15 * rib_hi + 0.08 * (n_fine - 0.5), 0.46, 0.86)[m]
    height[m] = np.clip(0.32 + 0.42 * rib_hi + 0.04 * (n_fine - 0.5), 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 6. SHOULDER COWL & DRAPED CHARCOAL LOINCLOTH
    # ------------------------------------------------------------------
    for box in (UV_COWL, UV_LOINCLOTH):
        m, lu, lv = box_mask(box, pad=0.006)
        fold = 0.5 + 0.5 * np.sin(lu * math.pi * 10.0 + 0.5 * n_broad)
        c_col = (
            C_CLOAK_DARK * (1.0 - fold[..., None]) * 0.58
            + C_CLOAK_MID * 0.46
            + C_CLOAK_HI * np.clip((fold - 0.38) * 1.45, 0.0, 1.0)[..., None] * 0.48
        )
        albedo[m] = np.clip(c_col * (0.88 + 0.22 * fbm[..., None]), 0.0, 1.0)[m]
        ao[m] = np.clip(0.60 + 0.34 * fold, 0.40, 1.0)[m]
        rough[m] = np.clip(0.86 + 0.06 * (n_fine - 0.5), 0.76, 0.95)[m]
        height[m] = np.clip(0.50 + 0.18 * (fold - 0.5) + 0.08 * (n_fine - 0.5), 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 7. BRAIDED HEMP ROPE BELT, KNOT & TASSEL TAIL
    # ------------------------------------------------------------------
    m, lu, lv = box_mask(UV_ROPE, pad=0.006)
    braid = 0.5 + 0.5 * np.sin((lu * 24.0 + lv * 36.0) * math.pi)
    strand = 0.5 + 0.5 * np.sin((lu * 48.0 - lv * 18.0) * math.pi)
    r_mix = np.clip(0.65 * braid + 0.20 * strand + 0.15 * fbm, 0.0, 1.0)
    rp_col = C_ROPE_SHAD * (1.0 - r_mix[..., None]) + C_ROPE_HI * r_mix[..., None]
    albedo[m] = np.clip(rp_col, 0.0, 1.0)[m]
    ao[m] = np.clip(0.58 + 0.38 * braid, 0.42, 1.0)[m]
    rough[m] = np.clip(0.88 + 0.06 * (n_grit - 0.5), 0.78, 0.96)[m]
    height[m] = np.clip(0.38 + 0.32 * braid + 0.10 * (strand - 0.5), 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # 8. SKELETAL ARMS, HANDS, FINGERS & LEGS, KNEES, GROUNDED FEET
    # ------------------------------------------------------------------
    for box in (UV_ARMS_HANDS, UV_LEGS_FEET):
        m, lu, lv = box_mask(box, pad=0.006)
        tendon = 0.5 + 0.5 * np.sin(lu * math.pi * 18.0 + 0.6 * n_med)
        bone_mix = np.clip(0.55 * tendon + 0.45 * fbm, 0.0, 1.0)
        b_col = (
            C_BONE_SHAD * (1.0 - bone_mix[..., None]) * 0.42
            + C_BONE_MID * (0.48 + 0.20 * (1.0 - bone_mix[..., None]))
            + C_BONE_HI * np.clip((bone_mix - 0.32) * 1.4, 0.0, 1.0)[..., None] * 0.52
        )
        albedo[m] = np.clip(b_col, 0.0, 1.0)[m]
        ao[m] = np.clip(0.72 + 0.24 * bone_mix, 0.50, 1.0)[m]
        rough[m] = np.clip(0.62 + 0.10 * (n_fine - 0.5), 0.46, 0.78)[m]
        height[m] = np.clip(0.46 + 0.14 * (tendon - 0.5) + 0.06 * (n_fine - 0.5), 0.0, 1.0)[m]

    # ------------------------------------------------------------------
    # TANGENT-SPACE NORMAL MAP FROM HEIGHT FIELD (OpenGL +Y up)
    # ------------------------------------------------------------------
    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_img = h_img.filter(ImageFilter.GaussianBlur(radius=0.7))
    hf = np.asarray(h_img, dtype=np.float32) / 255.0

    strength = 2.7
    gx = (np.roll(hf, -1, axis=1) - np.roll(hf, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(hf, 1, axis=0) - np.roll(hf, -1, axis=0)) * 0.5 * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(hf)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    normal_rgb = np.stack(
        [(nx * inv_len) * 0.5 + 0.5, (ny * inv_len) * 0.5 + 0.5, (nz * inv_len) * 0.5 + 0.5],
        axis=-1,
    )

    orm_rgb = np.stack(
        [np.clip(ao, 0.0, 1.0), np.clip(rough, 0.14, 0.96), np.clip(metal, 0.0, 1.0)],
        axis=-1,
    )

    albedo_path   = TEX_DIR / "hush_behind_b2_hemfix_albedo.png"
    orm_path      = TEX_DIR / "hush_behind_b2_hemfix_orm.png"
    normal_path   = TEX_DIR / "hush_behind_b2_hemfix_normal.png"
    emissive_path = TEX_DIR / "hush_behind_b2_hemfix_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 7. SHARED PBR MATERIAL (M_HushBehind_B2_HemFix — 4 x 1024x1024 Embedded PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_HushBehind_B2_HemFix")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (560, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1) Base Color (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2) ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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
    gltf_node.location = (220, -320)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3) Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4) Emissive Map (sRGB — 11 warm glowing golden lining eyes!)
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
# 8. MANDATORY ZERO-DEFECT TECHNICAL GATES (RE-IMPORTED GLB + RAW + BVH AUDIT)
# ==============================================================================

def _sutherland_hodgman_area(tri_a, tri_b):
    """Exact 2D polygon intersection area of two triangles (Sutherland-Hodgman)."""
    def orient_ccw(tri):
        p0, p1, p2 = tri
        area2 = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
        return [p0, p1, p2] if area2 >= 0.0 else [p0, p2, p1]

    poly = orient_ccw(tri_a)
    clip = orient_ccw(tri_b)

    for idx in range(3):
        c1 = clip[idx]
        c2 = clip[(idx + 1) % 3]
        ex = c2[0] - c1[0]
        ey = c2[1] - c1[1]

        def inside(p):
            return ex * (p[1] - c1[1]) - ey * (p[0] - c1[0]) >= -1e-13

        def intersect(s, e):
            dx = e[0] - s[0]
            dy = e[1] - s[1]
            denom = ex * dy - ey * dx
            if abs(denom) < 1e-15:
                return e
            num = ex * (c1[1] - s[1]) - ey * (c1[0] - s[0])
            t = num / denom
            return (s[0] + t * dx, s[1] + t * dy)

        out = []
        if not poly:
            return 0.0
        s = poly[-1]
        for e in poly:
            if inside(e):
                if not inside(s):
                    out.append(intersect(s, e))
                out.append(e)
            elif inside(s):
                out.append(intersect(s, e))
            s = e
        poly = out
        if len(poly) < 3:
            return 0.0

    area2 = 0.0
    m = len(poly)
    for i in range(m):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % m]
        area2 += x0 * y1 - x1 * y0
    return abs(area2) * 0.5


def audit_raw_gltf_normals(glb_path):
    """
    Parse raw glTF 2.0 binary POSITION, NORMAL, and indices buffers directly and
    assert zero opposing normal faces (both mean AND corner!).
    """
    raw = Path(glb_path).read_bytes()
    magic, ver, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67 and ver == 2 and length == len(raw)

    json_len, json_type = struct.unpack_from("<II", raw, 12)
    assert json_type == 0x4E4F534A
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<II", raw, bin_off)
    assert bin_type == 0x004E4942
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    def read_accessor(acc_idx):
        acc = doc["accessors"][acc_idx]
        bv = doc["bufferViews"][acc["bufferView"]]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        count = acc["count"]
        ctype = acc["componentType"]
        dtype_map = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
        ncomp_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
        dt = dtype_map[ctype]
        nc = ncomp_map[acc["type"]]
        stride = bv.get("byteStride", np.dtype(dt).itemsize * nc)
        itemsize = np.dtype(dt).itemsize * nc
        if stride == itemsize:
            arr = np.frombuffer(bin_data, dtype=dt, count=count * nc, offset=offset)
            return arr.reshape((count, nc)) if nc > 1 else arr
        out = np.empty((count, nc), dtype=dt)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dt, count=nc, offset=offset + i * stride)
        return out if nc > 1 else out.ravel()

    opposing_mean = 0
    opposing_any_corner = 0
    min_dot_mean = 1.0
    min_dot_corner = 1.0
    total_tris = 0

    for mesh in doc.get("meshes", []):
        for prim in mesh["primitives"]:
            pos = read_accessor(prim["attributes"]["POSITION"]).astype(np.float64)
            nrm = read_accessor(prim["attributes"]["NORMAL"]).astype(np.float64)
            idx = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)

            a = pos[idx[:, 0]]
            b = pos[idx[:, 1]]
            c = pos[idx[:, 2]]
            gn = np.cross(b - a, c - a)
            gn_len = np.linalg.norm(gn, axis=1, keepdims=True)
            gn_unit = gn / np.maximum(gn_len, 1e-15)

            vn0 = nrm[idx[:, 0]]
            vn1 = nrm[idx[:, 1]]
            vn2 = nrm[idx[:, 2]]
            mean_vn = (vn0 + vn1 + vn2) / 3.0
            mean_vn_unit = mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-15)

            dots_mean_raw = np.einsum("ij,ij->i", mean_vn, gn)
            dots_mean_unit = np.einsum("ij,ij->i", mean_vn_unit, gn_unit)
            d0 = np.einsum("ij,ij->i", vn0, gn_unit)
            d1 = np.einsum("ij,ij->i", vn1, gn_unit)
            d2 = np.einsum("ij,ij->i", vn2, gn_unit)
            min_c = np.minimum(np.minimum(d0, d1), d2)

            opposing_mean += int(np.sum(dots_mean_raw <= 0.0))
            opposing_any_corner += int(np.sum(min_c <= 0.0))
            min_dot_mean = min(min_dot_mean, float(dots_mean_unit.min()))
            min_dot_corner = min(min_dot_corner, float(min_c.min()))
            total_tris += len(idx)

    assert opposing_mean == 0, f"FAILED raw glTF mean normal check: {opposing_mean} opposing faces!"
    assert opposing_any_corner == 0, f"FAILED raw glTF corner normal check: {opposing_any_corner} opposing faces!"
    return {
        "raw_gltf_tris_checked": total_tris,
        "opposing_normal_faces": opposing_mean,
        "opposing_any_corner_faces": opposing_any_corner,
        "min_dot_mean_vn_gn": round(min_dot_mean, 5),
        "min_dot_corner_vn_gn": round(min_dot_corner, 5),
        "embedded_images": len(doc.get("images", [])),
        "has_emissive_texture": bool(doc["materials"][0].get("emissiveTexture")),
        "has_occlusion_texture": bool(doc["materials"][0].get("occlusionTexture")),
    }


def _count_connected_components(bm):
    bm.verts.ensure_lookup_table()
    visited = set()
    comps = 0
    for v in bm.verts:
        if v.index in visited:
            continue
        comps += 1
        stack = [v]
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    stack.append(o)
    return comps


def audit_all_shells_bvh_gaps(bm, mat_world):
    """
    Exact all-shells BVH nearest-shell-distance & contact-graph audit on the
    position-welded re-imported GLB mesh.
    Verifies BOTH:
      1. `max_shell_gap_m == 0.0` (zero floating shells > 0.0 mm!)
      2. `shell_contact_components == 1` (all shells form 1 connected sculpture!)
    """
    bm.faces.ensure_lookup_table()
    visited = set()
    shells = []
    for f in bm.faces:
        if f.index in visited:
            continue
        stack = [f]
        sf = []
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            sf.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        stack.append(nf)
        shells.append(sf)

    bvhs = []
    shell_verts = []
    shell_ctrs = []
    for sf in shells:
        vmap = {}
        verts = []
        polys = []
        for f in sf:
            tri = []
            for v in f.verts:
                if v.index not in vmap:
                    vmap[v.index] = len(verts)
                    verts.append(mat_world @ v.co)
                tri.append(vmap[v.index])
            polys.append(tuple(tri))
        bvhs.append(BVHTree.FromPolygons(verts, polys))
        shell_verts.append(verts)
        arr = np.array([[p.x, p.y, p.z] for p in verts], dtype=np.float64)
        shell_ctrs.append(arr.mean(axis=0))

    n = len(shells)
    adj = {i: set() for i in range(n)}
    for i in range(n):
        for j in range(i + 1, n):
            if bvhs[i].overlap(bvhs[j]):
                adj[i].add(j)
                adj[j].add(i)

    max_gap = 0.0
    floating_gt_0_5mm = 0
    floating_details = []
    for i in range(n):
        if adj[i]:
            continue
        min_d = 1e9
        best_j = -1
        for j in range(n):
            if i == j:
                continue
            for v in shell_verts[i]:
                _, _, _, dist = bvhs[j].find_nearest(v)
                if dist < min_d:
                    min_d = dist
                    best_j = j
            for v in shell_verts[j]:
                _, _, _, dist = bvhs[i].find_nearest(v)
                if dist < min_d:
                    min_d = dist
                    best_j = j
        max_gap = max(max_gap, float(min_d))
        if min_d > 0.0005:
            floating_gt_0_5mm += 1
        floating_details.append({
            "shell": i,
            "tris": len(shells[i]),
            "center": [round(float(x), 4) for x in shell_ctrs[i]],
            "gap_m": round(float(min_d), 6),
            "nearest_shell": best_j,
        })

    # Connected components in shell contact graph
    seen = set()
    contact_comps = 0
    for i in range(n):
        if i in seen:
            continue
        contact_comps += 1
        st = [i]
        while st:
            u = st.pop()
            if u in seen:
                continue
            seen.add(u)
            st.extend(adj[u] - seen)

    assert max_gap == 0.0, f"FAILED BVH all-shells gap check: max_shell_gap_m={max_gap:.6f} details={floating_details}"
    assert floating_gt_0_5mm == 0, f"FAILED floating shells > 0.5mm: {floating_details}"
    assert contact_comps == 1, f"FAILED single-sculpture contact connectivity: {contact_comps} disconnected islands!"

    return {
        "max_shell_gap_m": round(max_gap, 6),
        "floating_shells_gt_0_5mm": floating_gt_0_5mm,
        "shell_contact_components": contact_comps,
    }


def _seg_intersects_tri_strict(p0, p1, v0, v1, v2, eps=1e-7, exclude_endpoints=True):
    """
    Moller-Trumbore segment-triangle test with inclusive triangle boundary
    tolerance `eps`. When `exclude_endpoints=True`, ignores hits strictly at
    `t == 0` or `t == 1` (used for edges incident to a shared vertex). When
    `exclude_endpoints=False`, catches any hit on `[0, 1]` (used for non-incident
    edges including the opposite edge of a 1-shared-vertex pair).
    """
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
    if exclude_endpoints:
        return eps < t < 1.0 - eps
    return -eps <= t <= 1.0 + eps


def _coplanar_tris_overlap(pi, pj, area_eps=1e-10):
    """Check if two nearly-coplanar 3D triangles have positive 2D overlap area."""
    ni = np.cross(pi[1] - pi[0], pi[2] - pi[0])
    ni_len = float(np.linalg.norm(ni))
    nj = np.cross(pj[1] - pj[0], pj[2] - pj[0])
    nj_len = float(np.linalg.norm(nj))
    if ni_len < 1e-12 or nj_len < 1e-12:
        return False
    ni_u = ni / ni_len
    nj_u = nj / nj_len
    if abs(float(np.dot(ni_u, nj_u))) < 0.9999:
        return False
    # Check plane distance
    d_plane = np.abs((pj - pi[0]) @ ni_u)
    if float(d_plane.max()) > 1e-6:
        return False
    # Project onto 2D plane spanned by orthonormal basis (ex, ey)
    ex = pi[1] - pi[0]
    ex = ex / float(np.linalg.norm(ex))
    ey = np.cross(ni_u, ex)
    tri_a = [(float(np.dot(p - pi[0], ex)), float(np.dot(p - pi[0], ey))) for p in pi]
    tri_b = [(float(np.dot(p - pi[0], ex)), float(np.dot(p - pi[0], ey))) for p in pj]
    return _sutherland_hodgman_area(tri_a, tri_b) > area_eps


def audit_same_shell_self_intersections(glb_path, weld_dist=1e-5):
    """
    Exhaustive same-shell triangle-triangle self-intersection audit parsed
    directly from the exported binary GLB (welded at `weld_dist`).
    Tests ALL connected shells for:
      1. `same_shell_non_adjacent_crossings` (0 shared welded vertices):
         any edge of tri i piercing interior/boundary of tri j or vice versa.
      2. `same_shell_shared_1_vertex_crossings` (1 shared welded vertex):
         BOTH (a) the opposite edge of tri i crossing tri j (inclusive of
         endpoints) AND (b) either incident edge passing through tri j
         excluding only the shared vertex itself!
      3. `same_shell_coplanar_overlaps` (0 or 1 shared vertex):
         coplanar triangles with 2D overlap area > 1e-10.
    """
    raw = Path(glb_path).read_bytes()
    json_len, _ = struct.unpack_from("<II", raw, 12)
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
    bin_off = 20 + json_len
    bin_len, _ = struct.unpack_from("<II", raw, bin_off)
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    def read_accessor(acc_idx):
        acc = doc["accessors"][acc_idx]
        bv = doc["bufferViews"][acc["bufferView"]]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        count = acc["count"]
        ctype = acc["componentType"]
        dtype_map = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
        ncomp_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
        dt = dtype_map[ctype]
        nc = ncomp_map[acc["type"]]
        stride = bv.get("byteStride", np.dtype(dt).itemsize * nc)
        itemsize = np.dtype(dt).itemsize * nc
        if stride == itemsize:
            arr = np.frombuffer(bin_data, dtype=dt, count=count * nc, offset=offset)
            return arr.reshape((count, nc)) if nc > 1 else arr
        out = np.empty((count, nc), dtype=dt)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dt, count=nc, offset=offset + i * stride)
        return out if nc > 1 else out.ravel()

    prim = doc["meshes"][0]["primitives"][0]
    pos = read_accessor(prim["attributes"]["POSITION"]).astype(np.float64)
    idx = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)

    inv_w = 1.0 / weld_dist
    keys = np.round(pos * inv_w).astype(np.int64)
    unique_map = {}
    weld_id = np.empty(len(pos), dtype=np.int64)
    weld_pos = []
    for i, k in enumerate(map(tuple, keys)):
        if k not in unique_map:
            unique_map[k] = len(weld_pos)
            weld_pos.append(pos[i])
        weld_id[i] = unique_map[k]
    weld_pos = np.array(weld_pos, dtype=np.float64)
    wtris = weld_id[idx]

    v_to_tris = defaultdict(list)
    for ti, (a, b, c) in enumerate(wtris):
        v_to_tris[int(a)].append(ti)
        v_to_tris[int(b)].append(ti)
        v_to_tris[int(c)].append(ti)

    shell_of = np.full(len(wtris), -1, dtype=np.int64)
    shells = []
    for ti in range(len(wtris)):
        if shell_of[ti] != -1:
            continue
        sid = len(shells)
        stack = [ti]
        comp = []
        shell_of[ti] = sid
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for v in wtris[cur]:
                for nt in v_to_tris[int(v)]:
                    if shell_of[nt] == -1:
                        shell_of[nt] = sid
                        stack.append(nt)
        shells.append(comp)

    non_adj_hits = []
    shared1_hits = []
    coplanar_hits = []

    for sid, comp in enumerate(shells):
        comp_arr = np.array(comp, dtype=np.int64)
        pts = weld_pos[wtris[comp_arr]]
        bmin = pts.min(axis=1) - 1e-6
        bmax = pts.max(axis=1) + 1e-6

        for ia in range(len(comp_arr)):
            ti = int(comp_arr[ia])
            vi = wtris[ti]
            pi = weld_pos[vi]
            cands = np.where(
                (bmin[ia + 1 :, 0] <= bmax[ia, 0])
                & (bmax[ia + 1 :, 0] >= bmin[ia, 0])
                & (bmin[ia + 1 :, 1] <= bmax[ia, 1])
                & (bmax[ia + 1 :, 1] >= bmin[ia, 1])
                & (bmin[ia + 1 :, 2] <= bmax[ia, 2])
                & (bmax[ia + 1 :, 2] >= bmin[ia, 2])
            )[0]
            for off in cands:
                tj = int(comp_arr[ia + 1 + int(off)])
                vj = wtris[tj]
                shared = set(int(v) for v in vi).intersection(int(v) for v in vj)
                n_shared = len(shared)
                if n_shared >= 2:
                    continue
                pj = weld_pos[vj]

                if _coplanar_tris_overlap(pi, pj):
                    coplanar_hits.append((sid, ti, tj, n_shared))
                    continue

                crossed = False
                if n_shared == 0:
                    for a, b in ((0, 1), (1, 2), (2, 0)):
                        if _seg_intersects_tri_strict(
                            pi[a], pi[b], pj[0], pj[1], pj[2], eps=1e-7, exclude_endpoints=False
                        ):
                            crossed = True
                            break
                    if not crossed:
                        for a, b in ((0, 1), (1, 2), (2, 0)):
                            if _seg_intersects_tri_strict(
                                pj[a], pj[b], pi[0], pi[1], pi[2], eps=1e-7, exclude_endpoints=False
                            ):
                                crossed = True
                                break
                    if crossed:
                        non_adj_hits.append((sid, ti, tj))
                else:
                    # n_shared == 1: strict segment-through-face test!
                    sv = next(iter(shared))
                    for a, b in ((0, 1), (1, 2), (2, 0)):
                        is_opp = (int(vi[a]) != sv and int(vi[b]) != sv)
                        if _seg_intersects_tri_strict(
                            pi[a], pi[b], pj[0], pj[1], pj[2],
                            eps=1e-7,
                            exclude_endpoints=(not is_opp),
                        ):
                            crossed = True
                            break
                    if not crossed:
                        for a, b in ((0, 1), (1, 2), (2, 0)):
                            is_opp = (int(vj[a]) != sv and int(vj[b]) != sv)
                            if _seg_intersects_tri_strict(
                                pj[a], pj[b], pi[0], pi[1], pi[2],
                                eps=1e-7,
                                exclude_endpoints=(not is_opp),
                            ):
                                crossed = True
                                break
                    if crossed:
                        shared1_hits.append((sid, ti, tj))

    assert len(non_adj_hits) == 0, (
        f"FAILED same-shell non-adjacent self-intersections: {len(non_adj_hits)} {non_adj_hits[:10]}"
    )
    assert len(shared1_hits) == 0, (
        f"FAILED same-shell shared-1-vertex self-intersections: {len(shared1_hits)} {shared1_hits[:10]}"
    )
    assert len(coplanar_hits) == 0, (
        f"FAILED same-shell coplanar overlaps: {len(coplanar_hits)} {coplanar_hits[:10]}"
    )

    return {
        "shells_checked_for_self_intersection": len(shells),
        "same_shell_non_adjacent_crossings": len(non_adj_hits),
        "same_shell_shared_1_vertex_crossings": len(shared1_hits),
        "same_shell_coplanar_overlaps": len(coplanar_hits),
        "same_shell_total_self_intersections": len(non_adj_hits) + len(shared1_hits) + len(coplanar_hits),
    }


def audit_reimported_glb(glb_path, cloak_min_xz_cross=None):
    """Freshly re-import hush_behind_b2_hemfix.glb and run ALL zero-defect gates."""
    normal_audit = audit_raw_gltf_normals(glb_path)
    self_int_audit = audit_same_shell_self_intersections(glb_path)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "hush_behind", f"Wrong model extra: {extras_model}"
    assert len(mesh.materials) == 1, f"Expected 1 material, got {len(mesh.materials)}"
    assert mesh.materials[0].name == "M_HushBehind_B2_HemFix", f"Wrong material name: {mesh.materials[0].name}"

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    uv_layer = bm.loops.layers.uv.active
    assert uv_layer is not None, "Missing active UV layer on re-imported GLB"

    raw_gltf_vertices = len(bm.verts)
    n_tris = len(bm.faces)
    raw_components = _count_connected_components(bm)

    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    oob_uvs = 0
    zero_area_uv_tris = 0

    for f in bm.faces:
        assert len(f.loops) == 3
        pts = [(float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)) for l in f.loops]
        for ux, uy in pts:
            uv_min[0] = min(uv_min[0], ux)
            uv_min[1] = min(uv_min[1], uy)
            uv_max[0] = max(uv_max[0], ux)
            uv_max[1] = max(uv_max[1], uy)
            if ux < -1e-5 or ux > 1.0 + 1e-5 or uy < -1e-5 or uy > 1.0 + 1e-5:
                oob_uvs += 1
        area2 = abs(
            (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1])
            - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])
        )
        if area2 < 1e-10:
            zero_area_uv_tris += 1
        uv_tris.append(pts)

    tris_arr = np.array(uv_tris, dtype=np.float64)
    bb_min = tris_arr.min(axis=1)
    bb_max = tris_arr.max(axis=1)

    exact_uv_intersections = 0
    overlap_examples = []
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
            area = _sutherland_hodgman_area(uv_tris[i], uv_tris[j])
            if area > 1e-10:
                exact_uv_intersections += 1
                if len(overlap_examples) < 5:
                    overlap_examples.append((i, j, area))

    world_coords = np.array([list(obj.matrix_world @ v.co) for v in bm.verts], dtype=np.float64)
    bmin = world_coords.min(axis=0).tolist()
    bmax = world_coords.max(axis=0).tolist()
    dims = (world_coords.max(axis=0) - world_coords.min(axis=0)).tolist()

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.index_update()
    bm.edges.index_update()
    bm.faces.index_update()
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    position_welded_vertices = len(bm.verts)
    position_welded_shells = _count_connected_components(bm)
    non_manifold_edges = sum(1 for e in bm.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)

    visited_f = set()
    inverted_shells = 0
    for f in bm.faces:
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

    # Automated all-shells BVH nearest-shell-distance & contact-connectivity check!
    bvh_audit = audit_all_shells_bvh_gaps(bm, obj.matrix_world)

    bm.free()

    # Mandatory Zero-Defect Gate Assertions + Refmatch Budget Assertions
    assert 4400 <= n_tris <= 5600, f"Triangle budget out of [4400, 5600]: {n_tris}"
    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"deg={degenerate_faces}"
    assert loose_verts == 0, f"loose={loose_verts}"
    assert inverted_shells == 0, f"inv={inverted_shells}"
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections} {overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert abs(max(dims) - 1.0) < 1e-4, f"max_extent != 1.0: {dims}"
    assert abs(bmin[2]) < 1e-4, f"Z_min != 0.000: {bmin[2]}"

    return {
        "asset": "hush_behind_b2_hemfix (hush_behind)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "embedded_images": normal_audit["embedded_images"],
        "has_emissive_texture": normal_audit["has_emissive_texture"],
        "has_occlusion_texture": normal_audit["has_occlusion_texture"],
        "source_measured_from": "reimported_hush_behind_b2_hemfix.glb",
        "triangles": n_tris,
        "raw_gltf_vertices": raw_gltf_vertices,
        "position_welded_vertices": position_welded_vertices,
        "raw_components": raw_components,
        "position_welded_shells": position_welded_shells,
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "max_shell_gap_m": bvh_audit["max_shell_gap_m"],
        "floating_shells_gt_0_5mm": bvh_audit["floating_shells_gt_0_5mm"],
        "shell_contact_components": bvh_audit["shell_contact_components"],
        "shells_checked_for_self_intersection": self_int_audit["shells_checked_for_self_intersection"],
        "same_shell_non_adjacent_crossings": self_int_audit["same_shell_non_adjacent_crossings"],
        "same_shell_shared_1_vertex_crossings": self_int_audit["same_shell_shared_1_vertex_crossings"],
        "same_shell_coplanar_overlaps": self_int_audit["same_shell_coplanar_overlaps"],
        "same_shell_total_self_intersections": self_int_audit["same_shell_total_self_intersections"],
        "cloak_min_xz_quad_cross": round(float(cloak_min_xz_cross), 7) if cloak_min_xz_cross is not None else None,
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_normal_faces": normal_audit["opposing_normal_faces"],
        "opposing_any_corner_faces": normal_audit["opposing_any_corner_faces"],
        "min_dot_mean_vn_gn": normal_audit["min_dot_mean_vn_gn"],
        "min_dot_corner_vn_gn": normal_audit["min_dot_corner_vn_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "lining_eyes_count": len(LINING_EYES),
        "comparison_vs_original": {
            "original_raw_triangles": 15679,
            "original_unique_triangles": 13876,
            "original_shells": 56,
            "original_dimensions_xyz": [1.0, 0.30336, 0.86612],
            "triangle_reduction_pct_vs_raw": round((1.0 - n_tris / 15679.0) * 100.0, 1),
        },
    }


# ==============================================================================
# 9. PREVIEW CHECK SHEET (FRONT, BACK, PROFILE + REPAIRED LEFT/RIGHT OUTER HEMS)
# ==============================================================================

def _label_tile(im, text):
    out = im.copy()
    draw = ImageDraw.Draw(out)
    w = out.width
    draw.rectangle([0, 0, w, 26], fill=(18, 18, 22))
    draw.text((8, 7), text, fill=(242, 232, 200))
    return out


def _render_glb_views(glb_path, view_specs, tile_size=480, samples=32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = tile_size
    scene.render.resolution_y = tile_size
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.16, 0.16, 0.18, 1.0)
        bg.inputs["Strength"].default_value = 0.82

    def add_light(name, loc, target, energy, size=1.4, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key",      ( 1.9, -2.4, 2.0), (0.0, 0.0, 0.44), 130.0, size=1.4, color=(1.0, 0.97, 0.93))
    add_light("Fill",     (-2.1, -1.7, 1.2), (0.0, 0.0, 0.44),  68.0, size=1.9, color=(0.88, 0.92, 1.0))
    add_light("BackKey",  (-1.6,  2.4, 1.8), (0.0, 0.0, 0.44), 115.0, size=1.6, color=(0.98, 0.96, 1.0))
    add_light("BackFill", ( 1.8,  2.1, 1.1), (0.0, 0.0, 0.44),  65.0, size=1.8, color=(0.90, 0.94, 1.0))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    rendered = {}
    for tag, loc, tgt, lens in view_specs:
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        rendered[tag] = Image.open(tmp_png).convert("RGB")
        tmp_png.unlink(missing_ok=True)
    return rendered


def render_preview_check(glb_path, out_png_path):
    tile = 480
    views = [
        ("front",    ( 0.00, -1.94, 0.45), ( 0.00,  0.00, 0.44), 48.0),
        ("back",     ( 0.00,  1.94, 0.45), ( 0.00,  0.00, 0.44), 48.0),
        ("profile",  ( 1.94,  0.00, 0.45), ( 0.00,  0.00, 0.44), 48.0),
        # Close-ups directly targeting the 4 repaired outer-edge hem zones!
        ("cu_left",  (-0.62, -0.78, 0.38), (-0.42,  0.00, 0.36), 46.0),
        ("cu_right", ( 0.62, -0.78, 0.38), ( 0.42,  0.00, 0.36), 46.0),
        ("cu_hem",   ( 0.00, -1.28, 0.24), ( 0.00,  0.00, 0.23), 50.0),
    ]

    imgs = _render_glb_views(glb_path, views, tile_size=tile, samples=32)

    grid = [
        [
            _label_tile(imgs["front"], "HemFix Front (0 Self-Intersections)"),
            _label_tile(imgs["back"], "HemFix Back (Charcoal Cloak Drape)"),
            _label_tile(imgs["profile"], "HemFix Profile +90 deg (0.0mm Gap)"),
        ],
        [
            _label_tile(imgs["cu_left"], "Close-Up: Repaired Left Outer Cloak Hem & Edge"),
            _label_tile(imgs["cu_right"], "Close-Up: Repaired Right Outer Cloak Hem & Edge"),
            _label_tile(imgs["cu_hem"], "Close-Up: Jagged Lower Hem & 11 Glowing Eyes"),
        ],
    ]

    sheet = Image.new("RGB", (tile * 3, tile * 2))
    for r, row in enumerate(grid):
        for c, im in enumerate(row):
            sheet.paste(im, (c * tile, r * tile))
    sheet.save(out_png_path)


# ==============================================================================
# 10. MAIN ENTRYPOINT
# ==============================================================================

def main():
    print("[1/5] Building watertight Hush-Behind HemFix geometry (0 self-intersections, 0.0mm gaps)...")
    obj, head_center, cloak_min_xz_cross = build_hush_behind_mesh()
    print(f"      Cloak XZ quad convexity verified: min_cross = {cloak_min_xz_cross:.6e} (> 1e-5)")

    print("[2/5] Generating 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/5] Assigning M_HushBehind_B2_HemFix & saving packed hush_behind_b2_hemfix.blend...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)
    blend_path = OUT_DIR / "hush_behind_b2_hemfix.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting hush_behind_b2_hemfix.glb (export_extras=True)...")
    glb_path = OUT_DIR / "hush_behind_b2_hemfix.glb"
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

    print("[5/5] Running check-sculpt.mjs + fresh re-import audit (incl. strict self-intersection & BVH checks) + preview_check.png...")
    res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    print(res.stdout, end="")
    if res.stderr:
        print(res.stderr, end="")
    assert res.returncode == 0, f"check-sculpt.mjs failed with code {res.returncode}"

    metrics = audit_reimported_glb(glb_path, cloak_min_xz_cross=cloak_min_xz_cross)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print("Reconciled HemFix GLB Metrics:", json.dumps(metrics, indent=2))

    preview_path = OUT_DIR / "preview_check.png"
    render_preview_check(glb_path, preview_path)
    print("Done! All HemFix deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
