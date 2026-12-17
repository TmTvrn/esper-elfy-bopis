#!/usr/bin/env python3
"""
Neon Geometry & Materials Builder for Hushlurk (`seam_stalker`)
Esper Elfy BOPIS Wonder Wheel Pilot

Builds a clean, watertight, manifold low-poly Hushlurk mesh with:
- Exact pose, proportions, orientation, and spatial envelope matching loop.glb `seam_stalker`
- Crisp flat octagonal tilted face plate with narrow recessed vertical crimson mouth seam
- 16 sculpted alternating pale-ivory molar/bead teeth seated cleanly inside the vertical cleft
- Two unmistakable matte pinhole black eyes in mottled charcoal-olive smudged hollows
- Smoothly arched continuous neck welded seamlessly to torso & skull (no floating collar cones)
- Angular crouched ribcage with solidly connected shoulders (no floating right arm!), slender
  angular arms, and gripping 4-clawed hands planted cleanly on Z=0
- Crouched tucked hind legs with small crimson-tipped hind claws
- Solid closed-thickness tattered ragged mantle positioned cleanly behind the shoulders
  (zero floating loose triangles, zero arm clipping!)
- Hand-authored non-overlapping 1024x1024 UV0 atlas + gritty painterly PBR maps
- Clean glTF 2.0 export (`hushlurk_study.glb`), editable `.blend`, `metrics.json`, and `preview_check.png`
"""

import json
import math
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/hushlurk")
TEX_DIR = OUT_DIR / "textures"
TEX_SIZE = 1024

OUT_DIR.mkdir(parents=True, exist_ok=True)
TEX_DIR.mkdir(parents=True, exist_ok=True)


# ==============================================================================
# 1. COORDINATE FRAME & ANATOMICAL LANDMARKS (matching loop.glb `seam_stalker`)
# ==============================================================================

HEAD_CENTER = Vector((0.228, -0.055, 0.790))
_fn = Vector((0.4816, -0.8727, -0.0802)).normalized()
_up = Vector((-0.1937, -0.1952, 0.9614)).normalized()
_up = (_up - _up.dot(_fn) * _fn).normalized()
_right = _up.cross(_fn).normalized()  # right x up = fn (viewer-right when facing face)
_fn = _right.cross(_up).normalized()

HEAD_RIGHT = _right
HEAD_UP = _up
HEAD_FRONT = _fn

# Pinhole eye positions in head local (r, u) coordinates — flanking the vertical tooth seam
EYE_R = 0.057
EYE_U = 0.036

# Face planar UV mapping helper (maps head local (r, u) into [0.03, 0.45] x [0.52, 0.97])
FACE_U0, FACE_U1 = 0.03, 0.45
FACE_V0, FACE_V1 = 0.52, 0.97
FACE_R_MAX = 0.135
FACE_U_MAX = 0.235


def face_local_to_uv(r, u):
    uu = FACE_U0 + (r / (2.0 * FACE_R_MAX) + 0.5) * (FACE_U1 - FACE_U0)
    vv = FACE_V0 + (u / (2.0 * FACE_U_MAX) + 0.5) * (FACE_V1 - FACE_V0)
    return (max(FACE_U0 + 0.002, min(FACE_U1 - 0.002, uu)),
            max(FACE_V0 + 0.002, min(FACE_V1 - 0.002, vv)))


def head_pt(r, u, f):
    return HEAD_CENTER + HEAD_RIGHT * r + HEAD_UP * u + HEAD_FRONT * f


# ==============================================================================
# 2. GEOMETRY HELPERS (watertight manifold + zero-overlap UVs)
# ==============================================================================

def make_frame(tangent, hint_up=Vector((0.0, 0.0, 1.0))):
    t = tangent.normalized()
    u = hint_up - hint_up.dot(t) * t
    if u.length < 1e-4:
        alt = Vector((1.0, 0.0, 0.0))
        u = alt - alt.dot(t) * t
    u.normalize()
    s = t.cross(u).normalized()
    return s, u, t


def ring_points(center, s, u, rx, ry, n, phase=0.0):
    pts = []
    for i in range(n):
        a = phase + 2.0 * math.pi * i / n
        pts.append(center + s * (math.cos(a) * rx) + u * (math.sin(a) * ry))
    return pts


def add_quad_uv(bm, uv_layer, v0, v1, v2, v3, uv0, uv1, uv2, uv3, smooth=True):
    f = bm.faces.new((v0, v1, v2, v3))
    f.smooth = smooth
    for loop, uv in zip(f.loops, (uv0, uv1, uv2, uv3)):
        loop[uv_layer].uv = uv
    return f


def add_tri_uv(bm, uv_layer, v0, v1, v2, uv0, uv1, uv2, smooth=True):
    f = bm.faces.new((v0, v1, v2))
    f.smooth = smooth
    for loop, uv in zip(f.loops, (uv0, uv1, uv2)):
        loop[uv_layer].uv = uv
    return f


def add_closed_tube(bm, uv_layer, centers, radii, n_sides, uv_rect,
                    hint_up=Vector((0.0, 0.0, 1.0)), phase=0.0,
                    cap_start=True, cap_end=True, smooth=True,
                    tip_point_end=None, tip_point_start=None):
    """
    Build a watertight tubular mesh along `centers` with (rx, ry) `radii`,
    mapping all faces cleanly into `uv_rect = (u0, v0, u1, v1)` with zero UV overlap
    and non-zero UV area on every triangle (including tip fans).
    """
    u0, v0, u1, v1 = uv_rect
    cap_pad_start = 0.08 * (v1 - v0) if cap_start else 0.0
    cap_pad_end = 0.08 * (v1 - v0) if cap_end else 0.0
    tv0 = v0 + cap_pad_start
    tv1 = v1 - cap_pad_end

    m = len(centers)
    tangents = []
    for i in range(m):
        if i == 0:
            t = (centers[1] - centers[0]).normalized()
        elif i == m - 1:
            t = (centers[-1] - centers[-2]).normalized()
        else:
            t = (centers[i + 1] - centers[i - 1]).normalized()
        tangents.append(t)

    frames = []
    s0, u0_vec, t0 = make_frame(tangents[0], hint_up)
    frames.append((s0, u0_vec, t0))
    for i in range(1, m):
        prev_s, prev_u, prev_t = frames[-1]
        t = tangents[i]
        u_new = prev_u - prev_u.dot(t) * t
        if u_new.length < 1e-4:
            s_new, u_new, _ = make_frame(t, hint_up)
        else:
            u_new.normalize()
            s_new = t.cross(u_new).normalized()
        frames.append((s_new, u_new, t))

    rings = []
    for i in range(m):
        s, u_vec, _ = frames[i]
        rx, ry = radii[i] if isinstance(radii[i], (tuple, list)) else (radii[i], radii[i])
        pts = ring_points(centers[i], s, u_vec, rx, ry, n_sides, phase=phase)
        rings.append([bm.verts.new(p) for p in pts])

    arc = [0.0]
    for i in range(1, m):
        arc.append(arc[-1] + (centers[i] - centers[i - 1]).length)
    total_arc = max(arc[-1], 1e-6)
    vs = [tv0 + (a / total_arc) * (tv1 - tv0) for a in arc]

    faces = []
    for i in range(m - 1):
        rA, rB = rings[i], rings[i + 1]
        va, vb = vs[i], vs[i + 1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            ua = u0 + (j / n_sides) * (u1 - u0)
            ub = u0 + ((j + 1) / n_sides) * (u1 - u0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[j], rB[j], rB[jn], rA[jn],
                (ua, va), (ua, vb), (ub, vb), (ub, va),
                smooth=smooth,
            ))

    if cap_start:
        vc = bm.verts.new(tip_point_start if tip_point_start is not None else centers[0])
        r0 = rings[0]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            ua = u0 + (j / n_sides) * (u1 - u0)
            ub = u0 + ((j + 1) / n_sides) * (u1 - u0)
            um = 0.5 * (ua + ub)
            faces.append(add_tri_uv(bm, uv_layer, r0[j], r0[jn], vc,
                                    (ua, tv0), (ub, tv0), (um, v0), smooth=smooth))

    if cap_end:
        vc = bm.verts.new(tip_point_end if tip_point_end is not None else centers[-1])
        rL = rings[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            ua = u0 + (j / n_sides) * (u1 - u0)
            ub = u0 + ((j + 1) / n_sides) * (u1 - u0)
            um = 0.5 * (ua + ub)
            faces.append(add_tri_uv(bm, uv_layer, rL[jn], rL[j], vc,
                                    (ub, tv1), (ua, tv1), (um, v1), smooth=smooth))

    return rings, faces


# ==============================================================================
# 3. BUILD OCTAGONAL HEAD + TIGHT VERTICAL MOUTH SEAM + MATTE PINHOLE SOCKETS
# ==============================================================================

def build_head(bm, uv_layer):
    """
    Build Hushlurk's iconic flat octagonal coffin-mask head:
    - Tighter vertical crimson mouth seam matching `seam_stalker.jpg`
    - Very subtle flat-matte pinhole eye dimples (0.0018m recessed, zero specular glint!)
    - Crisp beveled octagonal side rim tapering into an angular back cranium
    - Clean 10-vertex rear socket welded continuously to the arched neck
    """
    outer_ru = [
        (0.000,  0.214),   # 0: Top center (crown seam)
        (-0.068, 0.198),   # 1: Upper-left octagon corner
        (-0.112, 0.088),   # 2: Upper-mid-left
        (-0.106, -0.048),  # 3: Lower-mid-left
        (-0.062, -0.175),  # 4: Lower-left octagon corner
        (0.000, -0.210),   # 5: Bottom center (chin seam)
        (0.062, -0.175),   # 6: Lower-right octagon corner
        (0.106, -0.048),   # 7: Lower-mid-right
        (0.112,  0.088),   # 8: Upper-mid-right
        (0.068,  0.198),   # 9: Upper-right octagon corner
    ]
    N = len(outer_ru)

    # Narrower, eerier vertical mouth seam matching `seam_stalker.jpg`
    lip_ru = [
        (0.000,  0.196),   # 0: Top mouth apex
        (-0.015, 0.140),   # 1
        (-0.025, 0.048),   # 2
        (-0.024, -0.048),  # 3
        (-0.014, -0.140),  # 4
        (0.000, -0.194),   # 5: Bottom mouth apex
        (0.014, -0.140),   # 6
        (0.024, -0.048),   # 7
        (0.025,  0.048),   # 8
        (0.015,  0.140),   # 9
    ]

    trough_ru = [
        (0.000,  0.190),   # 0
        (-0.005, 0.135),   # 1
        (-0.009, 0.048),   # 2
        (-0.009, -0.048),  # 3
        (-0.005, -0.135),  # 4
        (0.000, -0.188),   # 5
        (0.005, -0.135),   # 6
        (0.009, -0.048),   # 7
        (0.009,  0.048),   # 8
        (0.005,  0.135),   # 9
    ]

    F_FRONT = 0.056
    F_BEVEL = 0.030
    F_MID_BACK = -0.028
    F_BACK = -0.088
    F_TROUGH = 0.018

    v_lip = [bm.verts.new(head_pt(r, u, F_FRONT)) for (r, u) in lip_ru]
    v_trough = [bm.verts.new(head_pt(r, u, F_TROUGH)) for (r, u) in trough_ru]
    v_outer_front = [bm.verts.new(head_pt(r, u, F_FRONT - 0.003)) for (r, u) in outer_ru]
    v_bevel = [bm.verts.new(head_pt(r * 1.03, u * 1.01, F_BEVEL)) for (r, u) in outer_ru]
    v_mid_back = [bm.verts.new(head_pt(r * 0.78, u * 0.80, F_MID_BACK)) for (r, u) in outer_ru]
    v_rear = [bm.verts.new(head_pt(r * 0.43, u * 0.45, F_BACK)) for (r, u) in outer_ru]

    faces = []

    # A. Recessed mouth trough floor
    faces.append(add_tri_uv(bm, uv_layer, v_trough[0], v_trough[1], v_trough[9],
                            face_local_to_uv(*trough_ru[0]),
                            face_local_to_uv(*trough_ru[1]),
                            face_local_to_uv(*trough_ru[9]), smooth=False))
    for (a, b, c, d) in [(1, 2, 8, 9), (2, 3, 7, 8), (3, 4, 6, 7)]:
        faces.append(add_quad_uv(bm, uv_layer, v_trough[a], v_trough[b], v_trough[c], v_trough[d],
                                 face_local_to_uv(*trough_ru[a]),
                                 face_local_to_uv(*trough_ru[b]),
                                 face_local_to_uv(*trough_ru[c]),
                                 face_local_to_uv(*trough_ru[d]), smooth=False))
    faces.append(add_tri_uv(bm, uv_layer, v_trough[4], v_trough[5], v_trough[6],
                            face_local_to_uv(*trough_ru[4]),
                            face_local_to_uv(*trough_ru[5]),
                            face_local_to_uv(*trough_ru[6]), smooth=False))

    # B. Recessed mouth cleft walls
    for i in range(N):
        inext = (i + 1) % N
        faces.append(add_quad_uv(
            bm, uv_layer,
            v_lip[i], v_lip[inext], v_trough[inext], v_trough[i],
            face_local_to_uv(*lip_ru[i]),
            face_local_to_uv(*lip_ru[inext]),
            face_local_to_uv(*trough_ru[inext]),
            face_local_to_uv(*trough_ru[i]),
            smooth=False,
        ))

    # C. Front octagonal cheek plates with very subtle recessed matte pinhole sockets
    def add_cheek_quad(i, inext):
        faces.append(add_quad_uv(
            bm, uv_layer,
            v_outer_front[i], v_outer_front[inext], v_lip[inext], v_lip[i],
            face_local_to_uv(*outer_ru[i]),
            face_local_to_uv(*outer_ru[inext]),
            face_local_to_uv(*lip_ru[inext]),
            face_local_to_uv(*lip_ru[i]),
            smooth=False,
        ))

    for (i, inext) in [(0, 1), (3, 4), (4, 5), (5, 6), (6, 7), (9, 0)]:
        add_cheek_quad(i, inext)

    def add_eye_cheek(side):
        er = side * EYE_R
        eu = EYE_U
        rad = 0.011
        rim_pts_ru = [
            (er, eu + rad),
            (er - rad, eu),
            (er, eu - rad),
            (er + rad, eu),
        ]
        # Very shallow 0.0020m pinhole dimple so cheek stays crisp flat mask with zero harsh specular facet
        v_erim = [bm.verts.new(head_pt(r, u, F_FRONT - 0.001)) for (r, u) in rim_pts_ru]
        v_ecenter = bm.verts.new(head_pt(er, eu, F_FRONT - 0.0030))
        uv_ecenter = face_local_to_uv(er, eu)
        uv_erim = [face_local_to_uv(r, u) for (r, u) in rim_pts_ru]

        for k in range(4):
            kn = (k + 1) % 4
            faces.append(add_tri_uv(
                bm, uv_layer, v_erim[k], v_erim[kn], v_ecenter,
                uv_erim[k], uv_erim[kn], uv_ecenter, smooth=True
            ))

        if side < 0:
            quads = [
                (v_outer_front[1], v_erim[0], v_erim[3], v_lip[1],
                 outer_ru[1], rim_pts_ru[0], rim_pts_ru[3], lip_ru[1]),
                (v_outer_front[1], v_outer_front[2], v_erim[1], v_erim[0],
                 outer_ru[1], outer_ru[2], rim_pts_ru[1], rim_pts_ru[0]),
                (v_outer_front[2], v_outer_front[3], v_erim[2], v_erim[1],
                 outer_ru[2], outer_ru[3], rim_pts_ru[2], rim_pts_ru[1]),
                (v_outer_front[3], v_lip[3], v_erim[2], None,
                 outer_ru[3], lip_ru[3], rim_pts_ru[2], None),
                (v_lip[3], v_lip[2], v_erim[3], v_erim[2],
                 lip_ru[3], lip_ru[2], rim_pts_ru[3], rim_pts_ru[2]),
                (v_lip[2], v_lip[1], v_erim[3], None,
                 lip_ru[2], lip_ru[1], rim_pts_ru[3], None),
            ]
        else:
            quads = [
                (v_lip[9], v_erim[1], v_erim[0], v_outer_front[9],
                 lip_ru[9], rim_pts_ru[1], rim_pts_ru[0], outer_ru[9]),
                (v_outer_front[8], v_outer_front[9], v_erim[0], v_erim[3],
                 outer_ru[8], outer_ru[9], rim_pts_ru[0], rim_pts_ru[3]),
                (v_outer_front[7], v_outer_front[8], v_erim[3], v_erim[2],
                 outer_ru[7], outer_ru[8], rim_pts_ru[3], rim_pts_ru[2]),
                (v_lip[7], v_outer_front[7], v_erim[2], None,
                 lip_ru[7], outer_ru[7], rim_pts_ru[2], None),
                (v_lip[8], v_lip[7], v_erim[2], v_erim[1],
                 lip_ru[8], lip_ru[7], rim_pts_ru[2], rim_pts_ru[1]),
                (v_lip[9], v_lip[8], v_erim[1], None,
                 lip_ru[9], lip_ru[8], rim_pts_ru[1], None),
            ]

        for va, vb, vc, vd, pa, pb, pc, pd in quads:
            if vd is None:
                faces.append(add_tri_uv(bm, uv_layer, va, vb, vc,
                                        face_local_to_uv(*pa), face_local_to_uv(*pb), face_local_to_uv(*pc),
                                        smooth=False))
            else:
                faces.append(add_quad_uv(bm, uv_layer, va, vb, vc, vd,
                                         face_local_to_uv(*pa), face_local_to_uv(*pb),
                                         face_local_to_uv(*pc), face_local_to_uv(*pd),
                                         smooth=False))

    add_eye_cheek(-1.0)
    add_eye_cheek(+1.0)

    # D. Outer octagonal bevel + back cranium
    bu0, bu1 = 0.49, 0.71
    bv0, bv1 = 0.70, 0.97
    rings_back = [v_outer_front, v_bevel, v_mid_back, v_rear]
    v_levels = [bv1, bv1 - 0.25 * (bv1 - bv0), bv0 + 0.35 * (bv1 - bv0), bv0 + 0.08 * (bv1 - bv0)]

    for ri in range(len(rings_back) - 1):
        rA, rB = rings_back[ri], rings_back[ri + 1]
        va, vb = v_levels[ri], v_levels[ri + 1]
        is_smooth = (ri >= 1)
        for i in range(N):
            inext = (i + 1) % N
            ua = bu0 + (i / N) * (bu1 - bu0)
            ub = bu0 + ((i + 1) / N) * (bu1 - bu0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[i], rB[i], rB[inext], rA[inext],
                (ua, va), (ua, vb), (ub, vb), (ub, va),
                smooth=is_smooth,
            ))

    return v_rear, faces


# ==============================================================================
# 4. BUILD 16 SCULPTED CHISEL/BEAD IVORY TEETH (tight interlocking zip-row!)
# ==============================================================================

def build_teeth(bm, uv_layer):
    """
    Build 16 individual sculpted pale-ivory bead/square teeth tightly interlocking
    down the vertical mouth seam (just like `seam_stalker.jpg`).
    Uses square-faced low-poly molar/bead geometry (blunt ivory crown face catching
    warm light instead of spiky pyramids!).
    """
    n_teeth = 16
    faces = []
    grid_u0, grid_v0, grid_u1, grid_v1 = 0.75, 0.75, 0.98, 0.98
    cell_w = (grid_u1 - grid_u0) / 4.0
    cell_h = (grid_v1 - grid_v0) / 4.0
    pad = 0.005

    for idx in range(n_teeth):
        t = idx / (n_teeth - 1)
        u_pos = 0.172 - t * 0.344
        # Graduated scale: bold chunky bone beads in middle, smaller near crown & chin
        mid_factor = math.sin(math.pi * (0.10 + 0.80 * t))
        scale = 0.0062 + 0.0056 * mid_factor
        # Tight alternating left/right interlocking zip-row
        side = -1.0 if (idx % 2 == 0) else 1.0
        r_pos = side * (0.0038 + 0.0020 * mid_factor)

        f_base = 0.020
        f_crown = 0.052 + 0.006 * mid_factor

        # 6-quad (12-tri) tapered blunt-crowned bone bead catching warm ivory light cleanly
        rx = scale * 0.98
        ru = scale * 0.98
        offs = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
        s45 = 0.72

        v_base = [bm.verts.new(head_pt(r_pos + ox * rx * s45, u_pos + oy * ru * s45, f_base))
                  for (ox, oy) in offs]
        v_crown = [bm.verts.new(head_pt(r_pos - side * scale * 0.10 + ox * rx * s45 * 0.66,
                                        u_pos + oy * ru * s45 * 0.66, f_crown))
                   for (ox, oy) in offs]

        col = idx % 4
        row = idx // 4
        cu0 = grid_u0 + col * cell_w + pad
        cu1 = grid_u0 + (col + 1) * cell_w - pad
        cv0 = grid_v0 + row * cell_h + pad
        cv1 = grid_v0 + (row + 1) * cell_h - pad

        v_bcap = cv0 + 0.14 * (cv1 - cv0)
        v_c = cv0 + 0.74 * (cv1 - cv0)

        # Back cap quad (seated inside mouth trough, closes shell watertight)
        faces.append(add_quad_uv(
            bm, uv_layer, v_base[3], v_base[2], v_base[1], v_base[0],
            (cu0, cv0), (cu1, cv0), (cu1, v_bcap), (cu0, v_bcap), smooth=False
        ))
        # Tapered shaft quads
        for j in range(4):
            jn = (j + 1) % 4
            ua = cu0 + (j / 4.0) * (cu1 - cu0)
            ub = cu0 + ((j + 1) / 4.0) * (cu1 - cu0)
            faces.append(add_quad_uv(
                bm, uv_layer, v_base[j], v_base[jn], v_crown[jn], v_crown[j],
                (ua, v_bcap), (ub, v_bcap), (ub, v_c), (ua, v_c), smooth=False
            ))
        # Blunt bright ivory front crown quad
        faces.append(add_quad_uv(
            bm, uv_layer, v_crown[0], v_crown[1], v_crown[2], v_crown[3],
            (cu0 + 0.004, v_c), (cu1 - 0.004, v_c), (cu1 - 0.004, cv1), (cu0 + 0.004, cv1), smooth=False
        ))

    return faces


# ==============================================================================
# 5. BUILD CONTINUOUS ARCHED NECK + ANGULAR LOW-POLY CHEST/TORSO
# ==============================================================================

def build_neck_and_torso(bm, uv_layer, head_rear_ring):
    N = len(head_rear_ring)  # 10

    neck_pts = [
        head_pt(0.0, 0.0, -0.088),
        Vector((0.145, -0.036, 0.800)),
        Vector((0.088, -0.056, 0.768)),
        Vector((0.038, -0.072, 0.715)),
        Vector((0.008, -0.082, 0.648)),
        Vector((-0.010, -0.088, 0.578)),
    ]
    neck_radii = [
        (0.043, 0.050),
        (0.039, 0.045),
        (0.041, 0.045),
        (0.044, 0.047),
        (0.050, 0.051),
        (0.064, 0.064),
    ]

    neck_rings = [head_rear_ring]
    angles_10 = [
        math.pi * 0.50,
        math.pi * 0.66,
        math.pi * 0.88,
        math.pi * 1.12,
        math.pi * 1.34,
        math.pi * 1.50,
        math.pi * 1.66,
        math.pi * 1.88,
        math.pi * 0.12,
        math.pi * 0.34,
    ]

    cur_r = HEAD_RIGHT.copy()
    cur_u = HEAD_UP.copy()
    for i in range(1, len(neck_pts)):
        if i < len(neck_pts) - 1:
            fwd = (neck_pts[i - 1] - neck_pts[i + 1]).normalized()
        else:
            fwd = (neck_pts[i - 1] - neck_pts[i]).normalized()
        u_vec = (cur_u - cur_u.dot(fwd) * fwd)
        if u_vec.length < 1e-4:
            u_vec = Vector((0.0, 0.0, 1.0))
            u_vec = (u_vec - u_vec.dot(fwd) * fwd)
        u_vec.normalize()
        r_vec = u_vec.cross(fwd).normalized()
        cur_r, cur_u = r_vec, u_vec

        rx, ry = neck_radii[i]
        ring = [bm.verts.new(neck_pts[i] + r_vec * (math.cos(a) * rx) + u_vec * (math.sin(a) * ry))
                for a in angles_10]
        neck_rings.append(ring)

    nu0, nu1 = 0.49, 0.71
    nv0, nv1 = 0.45, 0.67
    faces = []
    for ri in range(len(neck_rings) - 1):
        rA, rB = neck_rings[ri], neck_rings[ri + 1]
        va = nv1 - (ri / (len(neck_rings) - 1)) * (nv1 - nv0)
        vb = nv1 - ((ri + 1) / (len(neck_rings) - 1)) * (nv1 - nv0)
        for j in range(N):
            jn = (j + 1) % N
            ua = nu0 + (j / N) * (nu1 - nu0)
            ub = nu0 + ((j + 1) / N) * (nu1 - nu0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[j], rB[j], rB[jn], rA[jn],
                (ua, va), (ua, vb), (ub, vb), (ub, va),
                smooth=True,
            ))

    # Broad angular crouched ribcage & chest (solidly housing both shoulders!)
    torso_stations = [
        (Vector((0.006, -0.095, 0.530)), Vector((0.55, -0.18, 0.81)), 0.114, 0.086),  # wide shoulder/clavicle girdle
        (Vector((-0.062, -0.086, 0.482)), Vector((0.90, -0.10, 0.42)), 0.104, 0.090), # crisp angular ribcage keel
        (Vector((-0.165, -0.072, 0.470)), Vector((0.99, -0.06, 0.10)), 0.086, 0.078), # waist
        (Vector((-0.268, -0.062, 0.458)), Vector((0.99, -0.04, 0.04)), 0.082, 0.072), # hips/haunches
        (Vector((-0.340, -0.058, 0.445)), Vector((0.98, -0.02, -0.15)), 0.054, 0.050),
    ]

    torso_rings = [neck_rings[-1]]
    prev_u = cur_u.copy()
    for (ctr, fwd_raw, rx, ry) in torso_stations:
        fwd = fwd_raw.normalized()
        u_vec = (Vector((0.0, 0.0, 1.0)) - Vector((0.0, 0.0, 1.0)).dot(fwd) * fwd)
        if u_vec.length < 1e-4:
            u_vec = prev_u - prev_u.dot(fwd) * fwd
        u_vec.normalize()
        r_vec = u_vec.cross(fwd).normalized()
        if r_vec.dot(cur_r) < 0:
            r_vec = -r_vec
            u_vec = fwd.cross(r_vec).normalized()
        prev_u = u_vec

        ring = []
        for idx_a, a in enumerate(angles_10):
            ca, sa = math.cos(a), math.sin(a)
            # Iconic angular faceted sternum keel on chest bottom (matching seam_stalker.jpg)
            keel = 1.24 if idx_a == 5 else (1.06 if idx_a in (4, 6) else 1.0)
            p = ctr + r_vec * (ca * rx) + u_vec * (sa * ry * keel)
            ring.append(bm.verts.new(p))
        torso_rings.append(ring)

    tu0, tu1 = 0.75, 0.98
    tv0, tv1 = 0.45, 0.72
    tv_cap = tv0 + 0.08 * (tv1 - tv0)

    for ri in range(len(torso_rings) - 1):
        rA, rB = torso_rings[ri], torso_rings[ri + 1]
        va = tv1 - (ri / (len(torso_rings) - 1)) * (tv1 - tv_cap)
        vb = tv1 - ((ri + 1) / (len(torso_rings) - 1)) * (tv1 - tv_cap)
        # Keep front chest slightly faceted/crisp (low-poly PS1 angular chest!), smooth further back
        is_smooth = (ri >= 2)
        for j in range(N):
            jn = (j + 1) % N
            ua = tu0 + (j / N) * (tu1 - tu0)
            ub = tu0 + ((j + 1) / N) * (tu1 - tu0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[j], rB[j], rB[jn], rA[jn],
                (ua, va), (ua, vb), (ub, vb), (ub, va),
                smooth=is_smooth,
            ))

    rump_tip = bm.verts.new(Vector((-0.365, -0.056, 0.438)))
    rL = torso_rings[-1]
    for j in range(N):
        jn = (j + 1) % N
        ua = tu0 + (j / N) * (tu1 - tu0)
        ub = tu0 + ((j + 1) / N) * (tu1 - tu0)
        um = 0.5 * (ua + ub)
        faces.append(add_tri_uv(bm, uv_layer, rL[j], rump_tip, rL[jn],
                                (ua, tv_cap), (um, tv0), (ub, tv_cap), smooth=True))

    return faces


# ==============================================================================
# 6. BUILD FRONT ARMS + PALMS + 4 SPLAYED ARTICULATED CLAWS (grounded on Z=0!)
# ==============================================================================

def build_arm_and_hand(bm, uv_layer, shoulder_root, shoulder_out, elbow, wrist,
                       claw_tips, uv_rect):
    u0, v0, u1, v1 = uv_rect
    v_split = v0 + 0.48 * (v1 - v0)
    arm_uv = (u0, v_split + 0.008, u1, v1)

    upper_mid = shoulder_out.lerp(elbow, 0.52)
    fore_mid = elbow.lerp(wrist, 0.50)
    avg_tip = sum(claw_tips, Vector((0, 0, 0))) / len(claw_tips)
    palm_dir = (avg_tip - wrist)
    palm_dir.z = 0.0
    palm_dir.normalize()
    palm_center = wrist + palm_dir * 0.036 + Vector((0, 0, -0.016))
    palm_center.z = max(palm_center.z, 0.028)

    arm_centers = [
        shoulder_root,
        shoulder_out,
        upper_mid,
        elbow,
        fore_mid,
        wrist,
        palm_center,
    ]
    arm_radii = [
        (0.038, 0.040),
        (0.032, 0.034),
        (0.023, 0.024),
        (0.027, 0.026),
        (0.019, 0.020),
        (0.018, 0.018),
        (0.028, 0.017),
    ]

    _, arm_faces = add_closed_tube(
        bm, uv_layer, arm_centers, arm_radii, n_sides=6,
        uv_rect=arm_uv, hint_up=Vector((0.0, 0.0, 1.0)),
        cap_start=True, cap_end=True, smooth=True,
    )

    claw_faces = []
    cw = (u1 - u0) / 4.0
    pad = 0.004
    for ci, tip in enumerate(claw_tips):
        c_uv = (u0 + ci * cw + pad, v0, u0 + (ci + 1) * cw - pad, v_split - 0.006)
        d = tip - palm_center
        knuckle1 = palm_center + d * 0.35 + Vector((0, 0, 0.025))
        knuckle2 = palm_center + d * 0.72 + Vector((0, 0, 0.017))
        tip_ground = Vector((tip.x, tip.y, 0.000))
        root_in = palm_center.lerp(wrist, 0.25)

        c_centers = [root_in, knuckle1, knuckle2, knuckle2.lerp(tip_ground, 0.65)]
        c_radii = [
            (0.013, 0.012),
            (0.012, 0.011),
            (0.0090, 0.0085),
            (0.0055, 0.0052),
        ]
        _, cf = add_closed_tube(
            bm, uv_layer, c_centers, c_radii, n_sides=5,
            uv_rect=c_uv, hint_up=Vector((0.0, 0.0, 1.0)),
            cap_start=True, cap_end=True,
            tip_point_end=tip_ground, smooth=False,
        )
        claw_faces.extend(cf)

    return arm_faces + claw_faces


# ==============================================================================
# 7. BUILD TUCKED HIND LEGS & HIND CLAWS
# ==============================================================================

def build_hind_leg(bm, uv_layer, hip_root, knee, ankle, toe_tips, uv_rect):
    u0, v0, u1, v1 = uv_rect
    u_split = u0 + 0.62 * (u1 - u0)
    leg_uv = (u0, v0, u_split - 0.005, v1)

    centers = [
        hip_root,
        hip_root.lerp(knee, 0.55),
        knee,
        knee.lerp(ankle, 0.55),
        ankle,
    ]
    radii = [
        (0.030, 0.032),
        (0.025, 0.026),
        (0.024, 0.024),
        (0.017, 0.017),
        (0.014, 0.014),
    ]
    _, leg_faces = add_closed_tube(
        bm, uv_layer, centers, radii, n_sides=6,
        uv_rect=leg_uv, hint_up=Vector((0.0, 0.0, 1.0)),
        cap_start=True, cap_end=True, smooth=True,
    )

    toe_faces = []
    th = (v1 - v0) / len(toe_tips)
    for ti, tip in enumerate(toe_tips):
        t_uv = (u_split + 0.004, v0 + ti * th + 0.003, u1, v0 + (ti + 1) * th - 0.003)
        mid = ankle.lerp(tip, 0.55) + Vector((0, 0, 0.008))
        _, tf = add_closed_tube(
            bm, uv_layer, [ankle, mid], [(0.009, 0.008), (0.0055, 0.005)],
            n_sides=4, uv_rect=t_uv, hint_up=Vector((0.0, 0.0, 1.0)),
            cap_start=True, cap_end=True, tip_point_end=tip, smooth=False,
        )
        toe_faces.extend(tf)

    return leg_faces + toe_faces


# ==============================================================================
# 8. BUILD CLOSED-THICKNESS RAGGED MANTLE (draping cleanly BEHIND shoulders!)
# ==============================================================================

def build_ragged_mantle(bm, uv_layer):
    """
    Build Hushlurk's hunched ragged tattered mantle/shroud draping over the back and
    flanks BEHIND the front shoulders (so neither arm clips through the mantle!).
    100% WATERTIGHT CLOSED-THICKNESS manifold shell with 8 jagged tattered points.
    """
    N_ANG = 16
    N_RINGS = 5

    # Positioned cleanly over back & haunches behind front shoulders
    cx, cy = -0.214, -0.056

    ring_specs = [
        (0.614, 0.064, 0.054,  0.072, 0.002, 0.011),
        (0.586, 0.142, 0.106,  0.032, 0.008, 0.012),
        (0.504, 0.186, 0.132, -0.008, 0.015, 0.011),
        (0.396, 0.200, 0.138, -0.014, 0.022, 0.008),
        (0.296, 0.208, 0.142, -0.016, 0.026, 0.0045),
    ]

    outer_rings = []
    inner_rings = []

    for ri, (zb, rx, ry, xsh, pleat_amp, thick) in enumerate(ring_specs):
        oring = []
        iring = []
        for j in range(N_ANG):
            a = 2.0 * math.pi * j / N_ANG
            ca, sa = math.cos(a), math.sin(a)
            is_point = (j % 2 == 0)
            pleat = (1.0 if is_point else -0.85) * pleat_amp

            # Tuck the front-left quadrant slightly back so the left upper arm clears cleanly!
            front_tuck = 1.0 - 0.16 * max(0.0, ca) * (1.0 if ri >= 2 else 0.4)
            front_lift = max(0.0, ca) * (0.056 if ri >= 2 else 0.018)
            back_drop = max(0.0, -ca) * (0.036 if ri >= 3 else 0.010)
            tatter_var = 0.016 * math.sin(j * 2.3 + 0.5) if ri == N_RINGS - 1 else 0.0
            hem_jag = (-0.048 if is_point else +0.028) if ri == N_RINGS - 1 else 0.0

            z = zb + front_lift - back_drop + hem_jag + tatter_var
            if ri == 0:
                z += 0.014 * (1.0 - abs(sa))

            r_x_eff = (rx * front_tuck) + pleat * (1.0 if abs(ca) > 0.3 else 0.7)
            r_y_eff = (ry * front_tuck) + pleat * (1.0 if abs(sa) > 0.3 else 0.7)

            px = cx + xsh + ca * r_x_eff
            py = cy + sa * r_y_eff

            nx = ca / max(rx, 0.05)
            ny = sa / max(ry, 0.05)
            nz = 0.65 if ri == 0 else (0.35 if ri == 1 else 0.08)
            n_vec = Vector((nx, ny, nz)).normalized()

            p_out = Vector((px, py, z))
            p_in = p_out - n_vec * thick
            if ri == N_RINGS - 1:
                p_in.z += 0.003

            oring.append(bm.verts.new(p_out))
            iring.append(bm.verts.new(p_in))

        outer_rings.append(oring)
        inner_rings.append(iring)

    top_out_c = bm.verts.new(Vector((cx + 0.068, cy, 0.630)))
    top_in_c = bm.verts.new(Vector((cx + 0.068, cy, 0.618)))

    faces = []
    ou0, ou1 = 0.02, 0.47
    ov0, ov1 = 0.18, 0.47
    ov_cap = ov1 - 0.06 * (ov1 - ov0)

    iu0, iu1 = 0.02, 0.47
    iv0, iv1 = 0.02, 0.15
    iv_hem = iv1 + 0.012
    iv_cap = iv0 + 0.02

    for ri in range(N_RINGS - 1):
        rA, rB = outer_rings[ri], outer_rings[ri + 1]
        va = ov_cap - (ri / (N_RINGS - 1)) * (ov_cap - ov0)
        vb = ov_cap - ((ri + 1) / (N_RINGS - 1)) * (ov_cap - ov0)
        for j in range(N_ANG):
            jn = (j + 1) % N_ANG
            ua = ou0 + (j / N_ANG) * (ou1 - ou0)
            ub = ou0 + ((j + 1) / N_ANG) * (ou1 - ou0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[j], rB[j], rB[jn], rA[jn],
                (ua, va), (ua, vb), (ub, vb), (ub, va),
                smooth=(ri < N_RINGS - 2),
            ))

    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = ou0 + (j / N_ANG) * (ou1 - ou0)
        ub = ou0 + ((j + 1) / N_ANG) * (ou1 - ou0)
        um = 0.5 * (ua + ub)
        faces.append(add_tri_uv(
            bm, uv_layer,
            outer_rings[0][j], outer_rings[0][jn], top_out_c,
            (ua, ov_cap), (ub, ov_cap), (um, ov1), smooth=True,
        ))

    for ri in range(N_RINGS - 1):
        rA, rB = inner_rings[ri], inner_rings[ri + 1]
        va = iv_cap + (ri / (N_RINGS - 1)) * (iv1 - iv_cap)
        vb = iv_cap + ((ri + 1) / (N_RINGS - 1)) * (iv1 - iv_cap)
        for j in range(N_ANG):
            jn = (j + 1) % N_ANG
            ua = iu0 + (j / N_ANG) * (iu1 - iu0)
            ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
            faces.append(add_quad_uv(
                bm, uv_layer,
                rA[jn], rB[jn], rB[j], rA[j],
                (ub, va), (ub, vb), (ua, vb), (ua, va),
                smooth=True,
            ))

    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = iu0 + (j / N_ANG) * (iu1 - iu0)
        ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
        um = 0.5 * (ua + ub)
        faces.append(add_tri_uv(
            bm, uv_layer,
            inner_rings[0][jn], inner_rings[0][j], top_in_c,
            (ub, iv_cap), (ua, iv_cap), (um, iv0), smooth=True,
        ))

    rO = outer_rings[-1]
    rI = inner_rings[-1]
    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = iu0 + (j / N_ANG) * (iu1 - iu0)
        ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
        faces.append(add_quad_uv(
            bm, uv_layer,
            rO[j], rI[j], rI[jn], rO[jn],
            (ua, iv_hem), (ua, iv1), (ub, iv1), (ub, iv_hem),
            smooth=False,
        ))

    return faces


# ==============================================================================
# 9. ASSEMBLE FULL HUSHLURK MESH & NORMALIZE EXACT SCALE / PIVOT
# ==============================================================================

def build_hushlurk_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mesh = bpy.data.meshes.new("seam_stalker_mesh")
    obj = bpy.data.objects.new("seam_stalker", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    head_rear_ring, _ = build_head(bm, uv_layer)
    build_teeth(bm, uv_layer)
    build_neck_and_torso(bm, uv_layer, head_rear_ring)

    # Left Front Arm + Hand + 4 Splayed Claws (-Y side, solidly connected to ribcage!)
    build_arm_and_hand(
        bm, uv_layer,
        shoulder_root=Vector((-0.015, -0.105, 0.525)),
        shoulder_out=Vector((-0.048, -0.184, 0.546)),
        elbow=Vector((-0.265, -0.285, 0.395)),
        wrist=Vector((-0.106, -0.008, 0.054)),
        claw_tips=[
            Vector((-0.102, -0.156, 0.000)),
            Vector((-0.016, -0.204, 0.000)),
            Vector((+0.062, -0.156, 0.000)),
            Vector((+0.088, -0.070, 0.000)),
        ],
        uv_rect=(0.50, 0.17, 0.73, 0.42),
    )

    # Right Front Arm + Hand + 4 Splayed Claws (+X/+Y side, solidly connected to ribcage!)
    build_arm_and_hand(
        bm, uv_layer,
        shoulder_root=Vector((+0.016, -0.070, 0.526)),
        shoulder_out=Vector((+0.070, -0.018, 0.544)),
        elbow=Vector((+0.252, +0.095, 0.378)),
        wrist=Vector((+0.268, +0.278, 0.058)),
        claw_tips=[
            Vector((+0.220, +0.192, 0.000)),
            Vector((+0.308, +0.148, 0.000)),
            Vector((+0.396, +0.172, 0.000)),
            Vector((+0.408, +0.278, 0.000)),
        ],
        uv_rect=(0.75, 0.17, 0.98, 0.42),
    )

    # Tucked Hind Legs + Small Crimson-Tipped Hind Claws
    build_hind_leg(
        bm, uv_layer,
        hip_root=Vector((-0.235, -0.095, 0.458)),
        knee=Vector((-0.340, -0.166, 0.295)),
        ankle=Vector((-0.244, -0.166, 0.200)),
        toe_tips=[
            Vector((-0.172, -0.152, 0.172)),
            Vector((-0.188, -0.182, 0.172)),
        ],
        uv_rect=(0.50, 0.02, 0.73, 0.14),
    )
    build_hind_leg(
        bm, uv_layer,
        hip_root=Vector((-0.235, -0.022, 0.458)),
        knee=Vector((-0.340, +0.044, 0.295)),
        ankle=Vector((-0.244, +0.044, 0.200)),
        toe_tips=[
            Vector((-0.172, +0.058, 0.172)),
            Vector((-0.188, +0.028, 0.172)),
        ],
        uv_rect=(0.75, 0.02, 0.98, 0.14),
    )

    build_ragged_mantle(bm, uv_layer)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY')

    # Normalize exact height to 1.000 m with Z_min = 0.000 and centered XY ground-pivot at (0, 0, 0)
    coords = np.array([list(v.co) for v in bm.verts])
    z_min, z_max = float(coords[:, 2].min()), float(coords[:, 2].max())
    scale_z = 1.0 / (z_max - z_min)
    cx = 0.5 * (float(coords[:, 0].min()) + float(coords[:, 0].max()))
    cy = 0.5 * (float(coords[:, 1].min()) + float(coords[:, 1].max()))

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale_z
        v.co.y = (v.co.y - cy) * scale_z
        v.co.z = (v.co.z - z_min) * scale_z

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    mesh.update()
    return obj


# ==============================================================================
# 10. GRITTY PAINTERLY 1024x1024 PBR TEXTURE GENERATOR (PS1 Horror Aesthetic)
# ==============================================================================

def fbm_2d(h, w, scales=(4, 8, 16, 32, 64), weights=(0.35, 0.28, 0.20, 0.11, 0.06), seed=42):
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), dtype=np.float32)
    for sc, wt in zip(scales, weights):
        grid = rng.random((sc, sc), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L").resize((w, h), Image.BICUBIC)
        out += (np.asarray(im, dtype=np.float32) / 255.0) * wt
    out = (out - out.min()) / max(out.max() - out.min(), 1e-6)
    return out


def generate_pbr_textures():
    """
    Generate gritty, mottled, hand-painted retro-horror 1024x1024 PBR textures matching
    `casting/refs/seam_stalker.jpg`:
    - Weathered sickly ochre-bone with olive-ash grime speckles & dry-brush blotches
    - Organic irregular dried blood-rust stains (NOT flat uniform orange gradients!)
    - Matte void-black pinhole eyes set in soft organic charcoal-olive smudged hollows
    - Narrow dark-crimson vertical mouth seam + pale warm-ivory teeth
    - Fractured organic sinew/crease weathering on neck (NO zebra stripes!)
    - Dusty ash-taupe tattered mantle with blood-rust clinging mainly to the ragged hem tips
    - Streaky dried-blood claw tips over mottled ochre-bone fingers
    """
    S = TEX_SIZE
    u_lin = np.linspace(0.0, 1.0, S, dtype=np.float32)
    v_lin = np.linspace(1.0, 0.0, S, dtype=np.float32)
    U, V = np.meshgrid(u_lin, v_lin)

    # Rich multi-scale organic painterly noise fields + domain-warped grunge
    n_broad = fbm_2d(S, S, (6, 12, 24, 48), (0.38, 0.30, 0.20, 0.12), seed=101)
    n_med = fbm_2d(S, S, (16, 32, 64, 128), (0.35, 0.30, 0.22, 0.13), seed=202)
    n_fine = fbm_2d(S, S, (48, 96, 192, 384), (0.32, 0.28, 0.22, 0.18), seed=303)
    n_blotch = fbm_2d(S, S, (10, 22, 46, 92), (0.38, 0.30, 0.20, 0.12), seed=404)
    n_speckle = fbm_2d(S, S, (64, 140, 280), (0.40, 0.35, 0.25), seed=505)

    # Gritty brushstroke contrast variation
    grit = np.clip((n_fine - 0.5) * 1.4 + (n_speckle - 0.5) * 0.9, -0.5, 0.5)

    albedo = np.zeros((S, S, 3), dtype=np.float32)
    ao = np.full((S, S), 0.92, dtype=np.float32)
    rough = np.full((S, S), 0.76, dtype=np.float32)
    metal = np.full((S, S), 0.02, dtype=np.float32)
    height = np.full((S, S), 0.50, dtype=np.float32)

    # Authentic desaturated horror palette sampled from `seam_stalker.jpg`
    C_OCHRE_HI   = np.array([0.80, 0.73, 0.45], dtype=np.float32)  # #CCBA73 weathered bone highlight
    C_OCHRE_MID  = np.array([0.66, 0.59, 0.36], dtype=np.float32)  # #A8965C sickly ochre bone
    C_OLIVE_GRIME= np.array([0.41, 0.38, 0.26], dtype=np.float32)  # #696142 aged olive-ash grime
    C_CRIMSON    = np.array([0.46, 0.15, 0.12], dtype=np.float32)  # #75261F dried crimson-rust
    C_CRIMSON_DK = np.array([0.21, 0.06, 0.05], dtype=np.float32)  # #360F0D deep clot / mouth cleft
    C_CHARCOAL   = np.array([0.16, 0.14, 0.09], dtype=np.float32)  # #292417 bruised eye hollow smudge
    C_EYE_VOID   = np.array([0.025, 0.022, 0.022], dtype=np.float32) # #060606 matte dead pinhole
    C_IVORY_HI   = np.array([0.92, 0.88, 0.74], dtype=np.float32)  # #EBE0BD aged ivory tooth crown
    C_IVORY_BASE = np.array([0.58, 0.46, 0.30], dtype=np.float32)  # #94754D stained tooth base
    C_MANTLE_HI  = np.array([0.54, 0.49, 0.43], dtype=np.float32)  # #8A7D6E weathered ash-taupe cloth
    C_MANTLE_MID = np.array([0.40, 0.36, 0.31], dtype=np.float32)  # #665C4F mid-fold grime cloth
    C_MANTLE_DK  = np.array([0.22, 0.19, 0.16], dtype=np.float32)  # #383029 deep pleated shadow

    # Base mottled weathered bone canvas
    mottle = np.clip(0.45 * n_broad + 0.35 * n_med + 0.20 * n_fine + 0.25 * grit, 0.0, 1.0)
    albedo = C_OLIVE_GRIME * (1.0 - mottle[..., None]) + C_OCHRE_HI * mottle[..., None]
    height = 0.50 + 0.16 * (n_med - 0.5) + 0.12 * (n_fine - 0.5)

    # ------------------------------------------------------------------
    # REGION 1: OCTAGONAL FACE PLATE (U: 0.02..0.46, V: 0.50..0.98)
    # ------------------------------------------------------------------
    m_face = (U >= 0.015) & (U <= 0.470) & (V >= 0.495) & (V <= 0.990)
    r_px = ((U - FACE_U0) / (FACE_U1 - FACE_U0) - 0.5) * (2.0 * FACE_R_MAX)
    u_px = ((V - FACE_V0) / (FACE_V1 - FACE_V0) - 0.5) * (2.0 * FACE_U_MAX)

    # Gritty mottled parchment/bone cheeks with bruised olive-grey patches
    f_mot = np.clip(0.35 * n_broad + 0.35 * n_med + 0.30 * n_fine + 0.30 * grit, 0.0, 1.0)
    face_col = (C_OLIVE_GRIME * (1.0 - f_mot[..., None]) * 0.65 +
                C_OCHRE_MID * 0.35 +
                C_OCHRE_HI * f_mot[..., None] * 0.72)
    # Dark weathered speckle pores/bruising across cheeks
    bruise = np.clip((n_blotch - 0.58) * 2.2 * n_fine, 0.0, 0.45)
    face_col = face_col * (1.0 - bruise[..., None]) + C_OLIVE_GRIME * bruise[..., None]

    # Irregular patchy dried-blood rust clinging strictly to outer octagonal rim, chin & crown
    oct_dist = np.maximum(np.abs(r_px) / 0.112, np.abs(u_px) / 0.210)
    oct_diag = (np.abs(r_px) / 0.118 + np.abs(u_px) / 0.232) * 0.78
    rim_metric = np.maximum(oct_dist, oct_diag)
    # Noisy irregular blood rim (only hugs the actual edge + chin/brow!)
    rim_blood = np.clip((rim_metric - 0.84 + 0.22 * (n_blotch - 0.48) + 0.10 * grit) / 0.16, 0.0, 1.0)
    chin_blood = np.clip((-u_px - 0.135 + 0.09 * (n_blotch - 0.45)) / 0.075, 0.0, 1.0) * 0.78
    brow_blood = np.clip((u_px - 0.155 + 0.07 * (n_blotch - 0.45)) / 0.06, 0.0, 1.0) * 0.68
    # Patchy scab splatter near lower-left cheek (echoing seam_stalker.jpg)
    cheek_scab = np.clip((n_blotch - 0.68) * 3.2, 0.0, 1.0) * np.clip((-u_px + 0.02) / 0.18, 0.0, 1.0) * 0.55
    edge_stain = np.clip(np.maximum.reduce([rim_blood * 0.80, chin_blood, brow_blood, cheek_scab]), 0.0, 0.86)
    face_col = face_col * (1.0 - edge_stain[..., None]) + C_CRIMSON * edge_stain[..., None]

    # Narrow vertical crimson mouth seam & deep dark cleft
    u_norm = np.clip(np.abs(u_px) / 0.196, 0.0, 1.2)
    lip_w = 0.026 * np.sqrt(np.clip(1.0 - u_norm ** 1.8, 0.0, 1.0))
    # Organic frayed crimson lip margin (irregular blotchy red border around mouth seam)
    lip_halo = np.clip(1.0 - (np.abs(r_px) - lip_w) / (0.015 + 0.018 * n_blotch), 0.0, 1.0)
    lip_halo *= np.clip(1.0 - np.maximum(0.0, np.abs(u_px) - 0.188) / 0.022, 0.0, 1.0)
    face_col = face_col * (1.0 - 0.82 * lip_halo[..., None]) + C_CRIMSON * (0.82 * lip_halo[..., None])

    mouth_inside = np.clip(1.0 - np.abs(r_px) / np.maximum(lip_w, 0.004), 0.0, 1.0)
    mouth_inside *= (np.abs(u_px) <= 0.198).astype(np.float32)
    deep_cleft = np.clip(mouth_inside ** 0.65, 0.0, 1.0)
    mouth_col = C_CRIMSON * (1.0 - deep_cleft[..., None]) + C_CRIMSON_DK * deep_cleft[..., None]
    in_mask = np.clip(mouth_inside * 3.5, 0.0, 1.0)
    face_col = face_col * (1.0 - in_mask[..., None]) + mouth_col * in_mask[..., None]

    # TWO MATTE DEAD-VOID PINHOLE EYES WITH ORGANIC MOTTLED CHARCOAL-OLIVE SMUDGES!
    eye_ao_acc = np.ones((S, S), dtype=np.float32)
    eye_rough_acc = np.full((S, S), 0.74, dtype=np.float32)
    eye_height_acc = np.zeros((S, S), dtype=np.float32)

    for side in (-1.0, 1.0):
        er = side * EYE_R
        eu = EYE_U
        dr = r_px - er
        du = u_px - eu
        dist = np.hypot(dr, du)
        # Organic noise-warped distance (NO artificial starburst rays!)
        warp = 0.82 + 0.36 * n_med + 0.16 * (n_fine - 0.5)
        d_org = dist / np.clip(warp, 0.65, 1.35)

        # Soft mottled charcoal-sepia hollow smudge surrounding pinhole
        smudge = np.exp(-((d_org / 0.021) ** 1.7)) * (0.68 + 0.25 * n_fine)
        smudge = np.clip(smudge, 0.0, 0.84)
        face_col = face_col * (1.0 - smudge[..., None]) + C_CHARCOAL * smudge[..., None]

        # Crisp matte void-black pinhole core (radius ~0.0095m, zero shiny glint!)
        pinhole = np.clip(1.0 - (dist - 0.0078) / 0.0042, 0.0, 1.0)
        face_col = face_col * (1.0 - pinhole[..., None]) + C_EYE_VOID * pinhole[..., None]

        eye_ao_acc *= (1.0 - 0.85 * pinhole - 0.28 * smudge)
        # Keep pinhole MATTE (roughness 0.90) so it reads as a dead black hole, not a glossy bead!
        eye_rough_acc = eye_rough_acc * (1.0 - pinhole) + 0.90 * pinhole
        eye_height_acc -= 0.18 * pinhole + 0.08 * smudge

    albedo[m_face] = np.clip(face_col, 0.0, 1.0)[m_face]
    ao[m_face] = np.clip(eye_ao_acc * (1.0 - 0.62 * deep_cleft - 0.12 * rim_blood), 0.14, 1.0)[m_face]
    rough[m_face] = np.clip(eye_rough_acc + 0.10 * (n_med - 0.5) - 0.12 * deep_cleft, 0.45, 0.92)[m_face]
    h_face = (0.52 + 0.14 * (n_med - 0.5) + 0.12 * (n_fine - 0.5)
              - 0.28 * deep_cleft + eye_height_acc)
    height[m_face] = h_face[m_face]

    # ------------------------------------------------------------------
    # REGION 2: BACK OF HEAD / BEVELS (U: 0.48..0.72, V: 0.69..0.98)
    # ------------------------------------------------------------------
    m_bhead = (U >= 0.475) & (U <= 0.730) & (V >= 0.685) & (V <= 0.990)
    bh_v = np.clip((V - 0.70) / 0.27, 0.0, 1.0)
    bh_col = C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.65 + C_OCHRE_MID * (0.35 + 0.65 * mottle[..., None])
    bh_red = np.clip((1.0 - bh_v) * 0.35 + 0.55 * np.clip(n_blotch - 0.48, 0.0, 1.0) * 1.9, 0.0, 0.75)
    bh_col = bh_col * (1.0 - bh_red[..., None]) + C_CRIMSON * bh_red[..., None]
    albedo[m_bhead] = np.clip(bh_col, 0.0, 1.0)[m_bhead]
    ao[m_bhead] = (0.70 + 0.24 * bh_v)[m_bhead]
    rough[m_bhead] = np.clip(0.74 + 0.10 * (n_med - 0.5), 0.52, 0.88)[m_bhead]

    # ------------------------------------------------------------------
    # REGION 3: 16 SCULPTED IVORY TEETH (U: 0.74..0.99, V: 0.74..0.99)
    # ------------------------------------------------------------------
    m_teeth = (U >= 0.735) & (U <= 0.995) & (V >= 0.735) & (V <= 0.995)
    cell_v = ((V - 0.75) / (0.23 / 4.0)) % 1.0
    tooth_tip = np.clip((cell_v - 0.14) / 0.48, 0.0, 1.0)
    t_col = C_IVORY_BASE * (1.0 - tooth_tip[..., None]) + C_IVORY_HI * tooth_tip[..., None]
    t_col *= (0.94 + 0.10 * n_fine[..., None])
    albedo[m_teeth] = np.clip(t_col, 0.0, 1.0)[m_teeth]
    ao[m_teeth] = (0.58 + 0.40 * tooth_tip)[m_teeth]
    rough[m_teeth] = np.clip(0.52 - 0.16 * tooth_tip + 0.05 * (n_fine - 0.5), 0.32, 0.65)[m_teeth]
    height[m_teeth] = (0.55 + 0.05 * (n_fine - 0.5))[m_teeth]

    # ------------------------------------------------------------------
    # REGION 4: ARCHED NECK — ORGANIC WEATHERED SINEW & GRIME (NO ZEBRA STRIPES!)
    # (U: 0.48..0.72, V: 0.44..0.68)
    # ------------------------------------------------------------------
    m_neck = (U >= 0.475) & (U <= 0.730) & (V >= 0.435) & (V <= 0.685)
    nv = np.clip((V - 0.45) / 0.22, 0.0, 1.0)
    nu = np.clip((U - 0.49) / 0.22, 0.0, 1.0)
    # Subtle broken organic skin wrinkles warped heavily by multi-scale fBm noise
    warp_v = nv + 0.14 * (n_broad - 0.5) + 0.08 * (n_med - 0.5)
    subtle_wrinkle = 0.5 + 0.5 * np.sin(warp_v * 2.0 * math.pi * 6.5 + 1.8 * n_blotch)
    # Modulate wrinkles strongly by blotch mask so they appear as natural patchy sinew creases!
    wrinkle_mask = np.clip((subtle_wrinkle - 0.45) / 0.55, 0.0, 1.0) * np.clip(n_blotch * 1.45 - 0.25, 0.0, 1.0)

    nk_col = (C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.62 +
              C_OCHRE_MID * (0.38 + 0.62 * mottle[..., None]))
    # Subtle dusty taupe shadow along underside + patchy dried-blood sinew stains
    nk_blood = np.clip(wrinkle_mask * 0.58 + np.clip(n_blotch - 0.60, 0.0, 1.0) * 1.65, 0.0, 0.72)
    nk_col = nk_col * (1.0 - nk_blood[..., None]) + C_CRIMSON * nk_blood[..., None]
    # Darken neck creases organically
    nk_grime = np.clip((1.0 - n_med) * 0.28 + wrinkle_mask * 0.20, 0.0, 0.45)
    nk_col *= (1.0 - nk_grime[..., None] * 0.55)

    albedo[m_neck] = np.clip(nk_col, 0.0, 1.0)[m_neck]
    ao[m_neck] = (0.88 - 0.22 * wrinkle_mask)[m_neck]
    rough[m_neck] = np.clip(0.74 - 0.08 * wrinkle_mask + 0.10 * (n_med - 0.5), 0.54, 0.88)[m_neck]
    height[m_neck] = (0.50 - 0.14 * wrinkle_mask + 0.10 * (n_fine - 0.5))[m_neck]

    # ------------------------------------------------------------------
    # REGION 5: ANGULAR CHEST / TORSO — MOTTLED OCHRE-BONE STERNUM!
    # (U: 0.74..0.99, V: 0.44..0.73)
    # ------------------------------------------------------------------
    m_torso = (U >= 0.735) & (U <= 0.995) & (V >= 0.435) & (V <= 0.735)
    tv = np.clip((V - 0.45) / 0.27, 0.0, 1.0)  # 1=front chest/clavicle, 0=rump
    tr_col = (C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.52 +
              C_OCHRE_HI * mottle[..., None] * 0.76 +
              C_OCHRE_MID * 0.24)
    # Subtle patchy dried crimson along clavicle & rib creases (not solid dark brown!)
    tr_blood = np.clip((n_blotch - 0.58) * 2.1, 0.0, 0.65) * (0.45 + 0.55 * tv)
    tr_col = tr_col * (1.0 - tr_blood[..., None]) + C_CRIMSON * tr_blood[..., None]
    # Brighten front sternum/chest slightly like seam_stalker.jpg, darken rear under mantle
    tr_shade = 0.64 + 0.36 * np.clip(tv * 1.25, 0.0, 1.0)
    albedo[m_torso] = np.clip(tr_col * tr_shade[..., None], 0.0, 1.0)[m_torso]
    ao[m_torso] = (0.60 + 0.34 * tv)[m_torso]
    rough[m_torso] = np.clip(0.74 + 0.10 * (n_med - 0.5), 0.56, 0.88)[m_torso]

    # ------------------------------------------------------------------
    # REGION 6: RAGGED TATTERED MANTLE — WEATHERED ASH-TAUPE + BLOODY HEM TIPS!
    # (U: 0.01..0.485, V: 0.01..0.485)
    # ------------------------------------------------------------------
    m_mantle_out = (U >= 0.01) & (U <= 0.485) & (V >= 0.17) & (V <= 0.485)
    mv = np.clip((V - 0.18) / 0.29, 0.0, 1.0)  # 1=top back crest, 0=jagged hem tips
    mu = np.clip((U - 0.02) / 0.45, 0.0, 1.0)
    # Deep pleated vertical drapery folds (matching 8 tatter ridges)
    fold_wave = 0.5 + 0.5 * np.cos(mu * 2.0 * math.pi * 8.0 + 0.35 * (n_broad - 0.5))
    cloth_tex = np.clip(0.40 * n_broad + 0.35 * n_med + 0.25 * n_fine + 0.25 * grit, 0.0, 1.0)
    fold_mix = np.clip(0.55 * fold_wave + 0.45 * cloth_tex, 0.0, 1.0)

    man_col = (C_MANTLE_DK * (1.0 - fold_mix[..., None]) +
               C_MANTLE_HI * fold_mix[..., None])
    # Subtle dirty ochre weathering on upper back folds
    spine_ochre = np.clip((mv - 0.48) / 0.52, 0.0, 1.0) * 0.28 * cloth_tex
    man_col = man_col * (1.0 - spine_ochre[..., None]) + C_OCHRE_MID * spine_ochre[..., None]

    # Jagged dried-crimson bloodstains clinging ONLY to the tattered bottom hem tips (mv < 0.28)
    # plus a few organic streaks high up on the hunched back (just like seam_stalker.jpg!)
    hem_blood = np.clip((0.23 - mv + 0.15 * (n_blotch - 0.48) + 0.06 * fold_wave) / 0.22, 0.0, 1.0)
    back_streak = np.clip((n_blotch - 0.67) * 3.4, 0.0, 1.0) * np.clip((mv - 0.45) / 0.40, 0.0, 1.0) * 0.72
    man_red = np.clip(np.maximum(hem_blood * 0.80, back_streak), 0.0, 0.82)
    man_col = man_col * (1.0 - man_red[..., None]) + C_CRIMSON * man_red[..., None]

    albedo[m_mantle_out] = np.clip(man_col, 0.0, 1.0)[m_mantle_out]
    ao[m_mantle_out] = (0.58 + 0.36 * fold_wave)[m_mantle_out]
    rough[m_mantle_out] = np.clip(0.84 - 0.10 * hem_blood + 0.08 * (n_fine - 0.5), 0.62, 0.92)[m_mantle_out]
    height[m_mantle_out] = (0.50 + 0.26 * (fold_wave - 0.5) + 0.12 * (n_fine - 0.5))[m_mantle_out]

    # Inner mantle + closed hem lip
    m_mantle_in = (U >= 0.01) & (U <= 0.485) & (V >= 0.01) & (V < 0.17)
    iv = np.clip((V - 0.02) / 0.14, 0.0, 1.0)
    in_col = C_MANTLE_DK * (0.60 + 0.40 * cloth_tex[..., None])
    lip_red = np.clip((iv - 0.65) / 0.35, 0.0, 1.0) * 0.72
    in_col = in_col * (1.0 - lip_red[..., None]) + C_CRIMSON_DK * lip_red[..., None]
    albedo[m_mantle_in] = np.clip(in_col, 0.0, 1.0)[m_mantle_in]
    ao[m_mantle_in] = (0.40 + 0.25 * iv)[m_mantle_in]
    rough[m_mantle_in] = 0.86

    # ------------------------------------------------------------------
    # REGION 7: FRONT ARMS, PALMS & SPLAYED BLOOD-TIPPED CLAWS
    # (U: 0.49..0.99, V: 0.16..0.43)
    # ------------------------------------------------------------------
    m_arms = (U >= 0.49) & (U <= 0.99) & (V >= 0.290) & (V <= 0.430)
    av = np.clip((V - 0.295) / 0.125, 0.0, 1.0)  # 0=shoulder, ~0.5=elbow, 1=palm
    arm_col = (C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.52 +
               C_OCHRE_HI * mottle[..., None] * 0.82 +
               C_OCHRE_MID * 0.18)
    # Patchy, noise-broken blood scuffs around bony elbows & wrists (NOT straight stripes!)
    joint_noise = np.clip(n_blotch * 1.6 - 0.35, 0.0, 1.0)
    elbow_blood = np.exp(-(((av - 0.48 + 0.08 * (n_med - 0.5)) / 0.10) ** 2)) * 0.68 * joint_noise
    wrist_blood = np.exp(-(((av - 0.88 + 0.06 * (n_med - 0.5)) / 0.10) ** 2)) * 0.48 * joint_noise
    arm_red = np.clip(np.maximum(elbow_blood, wrist_blood) + 0.30 * np.clip(n_blotch - 0.62, 0.0, 1.0), 0.0, 0.74)
    arm_col = arm_col * (1.0 - arm_red[..., None]) + C_CRIMSON * arm_red[..., None]
    albedo[m_arms] = np.clip(arm_col, 0.0, 1.0)[m_arms]
    ao[m_arms] = (0.84 - 0.16 * elbow_blood)[m_arms]
    rough[m_arms] = np.clip(0.70 + 0.10 * (n_med - 0.5), 0.54, 0.86)[m_arms]

    # 8 Splayed Front Claws: streaky organic dried blood tips over mottled ochre-bone fingers
    m_claws = (U >= 0.49) & (U <= 0.99) & (V >= 0.160) & (V < 0.290)
    cv = np.clip((V - 0.170) / 0.114, 0.0, 1.0)  # 0=knuckle root, 1=claw tip
    cl_col = (C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.42 +
              C_OCHRE_HI * (0.58 + 0.42 * mottle[..., None]))
    claw_blood = np.clip((cv - 0.44 + 0.22 * (n_blotch - 0.48) + 0.10 * grit) / 0.32, 0.0, 1.0)
    claw_tip_dk = np.clip((cv - 0.74 + 0.08 * (n_med - 0.5)) / 0.26, 0.0, 1.0)
    cl_col = cl_col * (1.0 - claw_blood[..., None]) + C_CRIMSON * claw_blood[..., None]
    cl_col = cl_col * (1.0 - 0.48 * claw_tip_dk[..., None]) + C_CRIMSON_DK * (0.48 * claw_tip_dk[..., None])
    albedo[m_claws] = np.clip(cl_col, 0.0, 1.0)[m_claws]
    ao[m_claws] = (0.78 + 0.18 * cv)[m_claws]
    rough[m_claws] = np.clip(0.68 - 0.22 * claw_blood + 0.06 * (n_fine - 0.5), 0.42, 0.80)[m_claws]
    height[m_claws] = (0.50 + 0.08 * np.sin(U * 380.0) * claw_blood + 0.08 * (n_fine - 0.5))[m_claws]

    # ------------------------------------------------------------------
    # REGION 8: TUCKED HIND LEGS & CRIMSON-TIPPED HIND CLAWS
    # ------------------------------------------------------------------
    m_hind = (U >= 0.49) & (U <= 0.99) & (V >= 0.01) & (V <= 0.155)
    u_local_h = np.where(U < 0.74, (U - 0.50) / 0.23, (U - 0.75) / 0.23)
    h_col = (C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.60 +
             C_OCHRE_MID * (0.40 + 0.60 * mottle[..., None]))
    is_htoe = (u_local_h > 0.60).astype(np.float32)
    htoe_v = ((V - 0.02) / 0.06) % 1.0
    h_blood = np.clip(is_htoe * np.clip((htoe_v - 0.35 + 0.14 * (n_med - 0.5)) / 0.45, 0.0, 1.0) * 0.88
                      + (1.0 - is_htoe) * 0.35 * np.clip(n_blotch - 0.52, 0.0, 1.0), 0.0, 0.84)
    h_col = h_col * (1.0 - h_blood[..., None]) + C_CRIMSON * h_blood[..., None]
    albedo[m_hind] = np.clip(h_col * (0.76 + 0.24 * is_htoe)[..., None], 0.0, 1.0)[m_hind]
    ao[m_hind] = (0.64 + 0.22 * is_htoe)[m_hind]
    rough[m_hind] = np.clip(0.72 - 0.18 * is_htoe * h_blood, 0.46, 0.86)[m_hind]

    # ------------------------------------------------------------------
    # TANGENT-SPACE NORMAL MAP FROM HEIGHT FIELD
    # ------------------------------------------------------------------
    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_img = h_img.filter(ImageFilter.GaussianBlur(radius=0.8))
    hf = np.asarray(h_img, dtype=np.float32) / 255.0

    strength = 2.4
    gx = (np.roll(hf, -1, axis=1) - np.roll(hf, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(hf, 1, axis=0) - np.roll(hf, -1, axis=0)) * 0.5 * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(hf)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    normal_rgb = np.stack([(nx * inv_len) * 0.5 + 0.5,
                           (ny * inv_len) * 0.5 + 0.5,
                           (nz * inv_len) * 0.5 + 0.5], axis=-1)

    orm_rgb = np.stack([
        np.clip(ao, 0.0, 1.0),
        np.clip(rough, 0.30, 0.92),
        np.clip(metal, 0.0, 1.0),
    ], axis=-1)

    albedo_path = TEX_DIR / "hushlurk_albedo.png"
    orm_path = TEX_DIR / "hushlurk_orm.png"
    normal_path = TEX_DIR / "hushlurk_normal.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ==============================================================================
# 11. MATERIAL SETUP (glTF 2.0 PBR: BaseColor + ORM + Normal + Occlusion)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_Hushlurk")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (500, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-400, 260)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-400, -40)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, -40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, -280)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-400, -340)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -340)
    nrm_node.inputs["Strength"].default_value = 0.72
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ==============================================================================
# 12. METRICS, TOPOLOGY & UV INTEGRITY AUDIT
# ==============================================================================

def audit_mesh(obj):
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    uv_layer = bm.loops.layers.uv.active
    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    wire = sum(1 for e in bm.edges if e.is_wire)
    degenerate = sum(1 for f in bm.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)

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

    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    uv_oob = 0
    uv_zero_area = 0
    for f in bm.faces:
        uvs = [l[uv_layer].uv for l in f.loops]
        for uv in uvs:
            uv_min[0] = min(uv_min[0], uv.x)
            uv_min[1] = min(uv_min[1], uv.y)
            uv_max[0] = max(uv_max[0], uv.x)
            uv_max[1] = max(uv_max[1], uv.y)
            if uv.x < -1e-5 or uv.x > 1.0 + 1e-5 or uv.y < -1e-5 or uv.y > 1.0 + 1e-5:
                uv_oob += 1
        if len(uvs) == 3:
            area2 = abs((uvs[1].x - uvs[0].x) * (uvs[2].y - uvs[0].y) -
                        (uvs[2].x - uvs[0].x) * (uvs[1].y - uvs[0].y))
            if area2 < 1e-10:
                uv_zero_area += 1

    coords = np.array([list(v.co) for v in bm.verts])
    bmin = coords.min(axis=0).tolist()
    bmax = coords.max(axis=0).tolist()
    dims = (coords.max(axis=0) - coords.min(axis=0)).tolist()

    visited_f = set()
    neg_shells = 0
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
        if vol <= 0.0:
            neg_shells += 1

    n_verts = len(bm.verts)
    n_tris = len(bm.faces)
    bm.free()

    return {
        "asset": "hushlurk (seam_stalker)",
        "triangles": n_tris,
        "vertices": n_verts,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "connected_components": comps,
        "non_manifold_edges": non_manifold,
        "boundary_edges": boundary,
        "wire_edges": wire,
        "degenerate_faces": degenerate,
        "loose_verts": loose_verts,
        "inverted_volume_shells": neg_shells,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "uv_out_of_bounds_loops": uv_oob,
        "uv_zero_area_tris": uv_zero_area,
        "comparison_vs_original": {
            "original_raw_glb_triangles": 1630,
            "original_blender_polygons": 815,
            "original_vertices": 1522,
            "original_unique_positions": 579,
            "original_connected_components": 314,
            "original_non_manifold_edges": 1637,
            "original_boundary_edges": 1637,
            "original_uv_layers": 0,
            "original_dimensions_xyz": [0.87045, 0.61006, 1.0],
        },
    }


# ==============================================================================
# 13. RE-IMPORT GLB & RENDER 2x2 DIAGNOSTIC SHEET (Khronos PBR Neutral)
# ==============================================================================

def render_preview_sheet(glb_path, out_png_path):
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
        bg.inputs["Color"].default_value = (0.18, 0.18, 0.19, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    def add_light(name, loc, target, energy, size=1.5, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        direction = Vector(target) - lobj.location
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    add_light("Key", (2.0, -2.5, 2.2), (0.0, 0.0, 0.5), 140.0, size=1.4, color=(1.0, 0.97, 0.93))
    add_light("Fill", (-2.2, -1.6, 1.3), (0.0, 0.0, 0.5), 65.0, size=2.0, color=(0.90, 0.94, 1.0))
    add_light("Rim", (0.2, 2.4, 2.0), (0.0, 0.0, 0.5), 95.0, size=1.6, color=(1.0, 0.98, 0.96))

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    head_target = HEAD_CENTER
    views = [
        ("orig_34",  (0.35, -1.85, 0.65), (0.02, -0.02, 0.48), 50.0, "Original 3/4 Cam"),
        ("face_cu",  tuple(head_target + HEAD_FRONT * 0.82 + HEAD_RIGHT * 0.08 + HEAD_UP * 0.04),
                     tuple(head_target), 65.0, "Face Close-Up (Eyes + Teeth)"),
        ("alt_34",   (1.55, -1.05, 0.82), (0.04, 0.00, 0.46), 48.0, "Right-Front 3/4 (Shoulders & Claws)"),
        ("back_34",  (-1.55, -1.15, 0.78), (-0.08, -0.04, 0.44), 48.0, "Back-Left 3/4 (Mantle & Hind Legs)"),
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
        draw.rectangle([0, 0, 512, 24], fill=(20, 20, 22))
        draw.text((8, 6), label, fill=(235, 230, 210))
        tiles.append(im)
        tmp_png.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024))
    sheet.paste(tiles[0], (0, 0))
    sheet.paste(tiles[1], (512, 0))
    sheet.paste(tiles[2], (0, 512))
    sheet.paste(tiles[3], (512, 512))
    sheet.save(out_png_path)


# ==============================================================================
# 14. MAIN ENTRYPOINT
# ==============================================================================

def main():
    print("[1/5] Building clean watertight Hushlurk geometry...")
    obj = build_hushlurk_mesh()

    print("[2/5] Generating painterly 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path = generate_pbr_textures()

    print("[3/5] Assigning PBR material and saving hushlurk_study.blend...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path)

    metrics = audit_mesh(obj)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print("Metrics:", json.dumps(metrics, indent=2))

    blend_path = OUT_DIR / "hushlurk_study.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting glTF 2.0 binary (hushlurk_study.glb)...")
    glb_path = OUT_DIR / "hushlurk_study.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
    )

    print("[5/5] Re-importing GLB and rendering diagnostic preview_check.png...")
    preview_path = OUT_DIR / "preview_check.png"
    render_preview_sheet(glb_path, preview_path)
    print("Done! All deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
