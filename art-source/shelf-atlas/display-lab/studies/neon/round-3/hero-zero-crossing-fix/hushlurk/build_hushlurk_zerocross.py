#!/usr/bin/env python3
"""
Neon Round-3 Surgical Zero-Crossing Upgrade Builder for Hushlurk (`seam_stalker`)
Esper Elfy BOPIS Wonder Wheel Pilot — Round 3 Hero Zero-Crossing Fix

Builds directly on the accepted Round-2 Hushlurk design & Round-3 (> 60 deg)
sharp-edge normal fix while surgically eliminating ALL 38 non-adjacent + 10
single-shared-vertex same-shell crossings across Shell 0 (head/neck/torso),
Shell 8 (ragged mantle dome), and Shell 9 (left front arm wrist-to-palm):
1. Preserves exact accepted visual design: 17 alternating irregular teeth at
   1/18th intervals, deeply recessed crimson-void throat (-4.10), staggered matte
   pinhole eye sockets (1.60x halo/core ratio), deeper predatory crouch, broader
   splayed crimson-dipped claws, and closed-thickness ragged mantle.
2. Shell 0 fix: Smooth S-swoop head-rear exit along -HEAD_FRONT with quaternion
   parallel transport and evenly distributed roll into the crouched shoulder
   girdle (eliminates both the head-back/neck twist and neck-to-torso overlap).
3. Shell 8 fix: True dome upward normal on upper mantle rings and strictly nested
   outer/inner crown apexes (eliminates outer-cap-through-inner-lining crossings).
4. Shell 9 fix: Slight natural left-wrist repositioning eliminating the wrist-to-
   palm hairpin pinch while keeping all 4 splayed claw tip footprints identical.
5. Normals fix: Applies the Round-3 angle-based sharp-edge split (> 60 deg) so
   raw binary glTF normals have 0 opposing mean and 0 opposing corner normals.
6. Outputs strictly into studies/neon/round-3/hero-zero-crossing-fix/hushlurk/.
"""

import json
import math
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Quaternion
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = Path(
    "/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk"
)
TEX_DIR = OUT_DIR / "textures"
TEX_SIZE = 1024
SHARP_ANGLE_DEG = 60.0

OUT_DIR.mkdir(parents=True, exist_ok=True)
TEX_DIR.mkdir(parents=True, exist_ok=True)


# ==============================================================================
# 1. COORDINATE FRAME, MOUTH PROPORTIONS & EYE LANDMARKS
# ==============================================================================

HEAD_CENTER = Vector((0.242, -0.062, 0.788))
_fn = Vector((0.4816, -0.8727, -0.0802)).normalized()
_up = Vector((-0.1937, -0.1952, 0.9614)).normalized()
_up = (_up - _up.dot(_fn) * _fn).normalized()
_right = _up.cross(_fn).normalized()  # viewer-right when looking at face
_fn = _right.cross(_up).normalized()

HEAD_RIGHT = _right
HEAD_UP = _up
HEAD_FRONT = _fn

# Save Sparky mouth seam scale & exact ratios:
#   neutral half-gap = 1.16
#   throat recess    = -4.10
#   tooth bases      = +1.30
#   tooth tips       = +2.45
S_MOUTH = 0.0150
MOUTH_HALF_GAP = 1.16 * S_MOUTH  # 0.0174 m neutral half-gap
F_FRONT = 0.0580
F_TOOTH_TIP = F_FRONT - 0.0030                         # 0.0550 m
F_MOUTH_ZERO = F_TOOTH_TIP - 2.45 * S_MOUTH            # 0.01825 m
F_TOOTH_BASE = F_MOUTH_ZERO + 1.30 * S_MOUTH           # 0.03775 m
F_THROAT_DEEP = F_MOUTH_ZERO - 4.10 * S_MOUTH          # -0.04325 m

# Staggered pinhole ink sockets (viewer-left clearly higher than viewer-right along tilted face axis)
EYE_LEFT_RU = (-0.056, +0.056)
EYE_RIGHT_RU = (+0.056, +0.012)
# Exact source ink-socket ratio: core = 1.5, bruised halo = 2.4 (halo / core = 1.60x)
EYE_CORE_R = 0.0110
EYE_HALO_R = EYE_CORE_R * (2.4 / 1.5)  # 0.0176 m (1.60x core radius)

# Face planar UV region: [0.03, 0.45] x [0.52, 0.97]
FACE_U0, FACE_U1 = 0.03, 0.45
FACE_V0, FACE_V1 = 0.52, 0.97
FACE_R_MAX = 0.135
FACE_U_MAX = 0.235

# Teeth 5x4 UV atlas grid (17 teeth in cells 0..16)
TEETH_U0, TEETH_V0, TEETH_U1, TEETH_V1 = 0.75, 0.75, 0.98, 0.98
TEETH_COLS, TEETH_ROWS = 5, 4


def face_local_to_uv(r, u):
    uu = FACE_U0 + (r / (2.0 * FACE_R_MAX) + 0.5) * (FACE_U1 - FACE_U0)
    vv = FACE_V0 + (u / (2.0 * FACE_U_MAX) + 0.5) * (FACE_V1 - FACE_V0)
    return (
        max(FACE_U0 + 0.002, min(FACE_U1 - 0.002, uu)),
        max(FACE_V0 + 0.002, min(FACE_V1 - 0.002, vv)),
    )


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


def add_closed_tube(
    bm,
    uv_layer,
    centers,
    radii,
    n_sides,
    uv_rect,
    hint_up=Vector((0.0, 0.0, 1.0)),
    phase=0.0,
    cap_start=True,
    cap_end=True,
    smooth=True,
    tip_point_end=None,
    tip_point_start=None,
):
    """Build a watertight tubular mesh mapped cleanly into uv_rect with zero UV overlap."""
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
        _, prev_u, _ = frames[-1]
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
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[j],
                    rB[j],
                    rB[jn],
                    rA[jn],
                    (ua, va),
                    (ua, vb),
                    (ub, vb),
                    (ub, va),
                    smooth=smooth,
                )
            )

    if cap_start:
        vc = bm.verts.new(tip_point_start if tip_point_start is not None else centers[0])
        r0 = rings[0]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            ua = u0 + (j / n_sides) * (u1 - u0)
            ub = u0 + ((j + 1) / n_sides) * (u1 - u0)
            um = 0.5 * (ua + ub)
            faces.append(
                add_tri_uv(
                    bm,
                    uv_layer,
                    r0[j],
                    r0[jn],
                    vc,
                    (ua, tv0),
                    (ub, tv0),
                    (um, v0),
                    smooth=smooth,
                )
            )

    if cap_end:
        vc = bm.verts.new(tip_point_end if tip_point_end is not None else centers[-1])
        rL = rings[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            ua = u0 + (j / n_sides) * (u1 - u0)
            ub = u0 + ((j + 1) / n_sides) * (u1 - u0)
            um = 0.5 * (ua + ub)
            faces.append(
                add_tri_uv(
                    bm,
                    uv_layer,
                    rL[jn],
                    rL[j],
                    vc,
                    (ub, tv1),
                    (ua, tv1),
                    (um, v1),
                    smooth=smooth,
                )
            )

    return rings, faces


# ==============================================================================
# 3. BUILD OCTAGONAL HEAD + DEEPLY RECESSED THROAT + STAGGERED PINHOLE SOCKETS
# ==============================================================================

def build_head(bm, uv_layer):
    """
    Build Hushlurk's flat octagonal coffin-mask head:
    - Tight vertical mouth seam with neutral half-gap 1.16 * S_MOUTH (0.0174 m)
    - Inner gum shelf at +1.30 * S_MOUTH and deeply recessed throat cavern at -4.10 * S_MOUTH
    - Two unmistakably vertically staggered matte pinhole eye sockets
    - Crisp beveled octagonal rim tapering cleanly to a 10-vertex neck weld ring
    """
    outer_ru = [
        (0.000, +0.214),   # 0: Top crown apex
        (-0.070, +0.198),  # 1: Upper-left octagon corner
        (-0.114, +0.088),  # 2: Upper-mid-left
        (-0.106, -0.048),  # 3: Lower-mid-left
        (-0.064, -0.174),  # 4: Lower-left octagon corner
        (0.000, -0.208),   # 5: Bottom chin apex
        (+0.064, -0.174),  # 6: Lower-right octagon corner
        (+0.106, -0.048),  # 7: Lower-mid-right
        (+0.114, +0.088),  # 8: Upper-mid-right
        (+0.070, +0.198),  # 9: Upper-right octagon corner
    ]
    N = len(outer_ru)

    # Neutral half-gap = 1.16 * S_MOUTH = 0.0174 m at widest mid-seam
    hg = MOUTH_HALF_GAP
    lip_ru = [
        (0.000, +0.194),         # 0: Top mouth apex
        (-0.62 * hg, +0.138),    # 1
        (-1.00 * hg, +0.048),    # 2
        (-0.96 * hg, -0.048),    # 3
        (-0.60 * hg, -0.138),    # 4
        (0.000, -0.190),         # 5: Bottom mouth apex
        (+0.60 * hg, -0.138),    # 6
        (+0.96 * hg, -0.048),    # 7
        (+1.00 * hg, +0.048),    # 8
        (+0.62 * hg, +0.138),    # 9
    ]

    # Inner gum wall at tooth-base depth (+1.30 * S_MOUTH)
    gum_ru = [
        (0.000, +0.186),
        (-0.56 * hg, +0.130),
        (-0.90 * hg, +0.045),
        (-0.86 * hg, -0.045),
        (-0.54 * hg, -0.130),
        (0.000, -0.182),
        (+0.54 * hg, -0.130),
        (+0.86 * hg, -0.045),
        (+0.90 * hg, +0.045),
        (+0.56 * hg, +0.130),
    ]
    # Strictly nested UV positions for gum & deep throat rings (guarantees 0 UV overlap!)
    gum_uv_ru = [(r * 0.70, u * 0.94) for (r, u) in lip_ru]
    throat_uv_ru = [(r * 0.34, u * 0.86) for (r, u) in lip_ru]

    # Deeply recessed throat cavern at -4.10 * S_MOUTH (tapered inward to keep >30mm skull clearance)
    throat_ru = [
        (0.000, +0.132),
        (-0.26 * hg, +0.095),
        (-0.46 * hg, +0.036),
        (-0.44 * hg, -0.036),
        (-0.25 * hg, -0.095),
        (0.000, -0.130),
        (+0.25 * hg, -0.095),
        (+0.44 * hg, -0.036),
        (+0.46 * hg, +0.036),
        (+0.26 * hg, +0.095),
    ]

    F_BEVEL = 0.030
    F_MID_BACK = -0.034
    F_BACK = -0.092

    v_lip = [bm.verts.new(head_pt(r, u, F_FRONT)) for (r, u) in lip_ru]
    v_gum = [bm.verts.new(head_pt(r, u, F_TOOTH_BASE)) for (r, u) in gum_ru]
    v_throat = [bm.verts.new(head_pt(r, u, F_THROAT_DEEP)) for (r, u) in throat_ru]
    v_outer_front = [bm.verts.new(head_pt(r, u, F_FRONT - 0.003)) for (r, u) in outer_ru]
    v_bevel = [bm.verts.new(head_pt(r * 1.03, u * 1.01, F_BEVEL)) for (r, u) in outer_ru]
    v_mid_back = [bm.verts.new(head_pt(r * 0.82, u * 0.82, F_MID_BACK)) for (r, u) in outer_ru]
    v_rear = [bm.verts.new(head_pt(r * 0.40, u * 0.34, F_BACK)) for (r, u) in outer_ru]

    faces = []

    # A. Deep recessed throat floor (at -4.10 * S_MOUTH)
    faces.append(
        add_tri_uv(
            bm,
            uv_layer,
            v_throat[0],
            v_throat[1],
            v_throat[9],
            face_local_to_uv(*throat_uv_ru[0]),
            face_local_to_uv(*throat_uv_ru[1]),
            face_local_to_uv(*throat_uv_ru[9]),
            smooth=False,
        )
    )
    for (a, b, c, d) in [(1, 2, 8, 9), (2, 3, 7, 8), (3, 4, 6, 7)]:
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_throat[a],
                v_throat[b],
                v_throat[c],
                v_throat[d],
                face_local_to_uv(*throat_uv_ru[a]),
                face_local_to_uv(*throat_uv_ru[b]),
                face_local_to_uv(*throat_uv_ru[c]),
                face_local_to_uv(*throat_uv_ru[d]),
                smooth=False,
            )
        )
    faces.append(
        add_tri_uv(
            bm,
            uv_layer,
            v_throat[4],
            v_throat[5],
            v_throat[6],
            face_local_to_uv(*throat_uv_ru[4]),
            face_local_to_uv(*throat_uv_ru[5]),
            face_local_to_uv(*throat_uv_ru[6]),
            smooth=False,
        )
    )

    # B. Lip-to-gum inner mouth walls + gum-to-deep-throat cavern walls
    for i in range(N):
        inext = (i + 1) % N
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_lip[i],
                v_lip[inext],
                v_gum[inext],
                v_gum[i],
                face_local_to_uv(*lip_ru[i]),
                face_local_to_uv(*lip_ru[inext]),
                face_local_to_uv(*gum_uv_ru[inext]),
                face_local_to_uv(*gum_uv_ru[i]),
                smooth=False,
            )
        )
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_gum[i],
                v_gum[inext],
                v_throat[inext],
                v_throat[i],
                face_local_to_uv(*gum_uv_ru[i]),
                face_local_to_uv(*gum_uv_ru[inext]),
                face_local_to_uv(*throat_uv_ru[inext]),
                face_local_to_uv(*throat_uv_ru[i]),
                smooth=False,
            )
        )

    # C. Front octagonal cheek plates with staggered matte pinhole eye sockets
    def add_cheek_quad(i, inext):
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_outer_front[i],
                v_outer_front[inext],
                v_lip[inext],
                v_lip[i],
                face_local_to_uv(*outer_ru[i]),
                face_local_to_uv(*outer_ru[inext]),
                face_local_to_uv(*lip_ru[inext]),
                face_local_to_uv(*lip_ru[i]),
                smooth=False,
            )
        )

    for (i, inext) in [(0, 1), (3, 4), (4, 5), (5, 6), (6, 7), (9, 0)]:
        add_cheek_quad(i, inext)

    def add_eye_cheek(side, eye_ru):
        er, eu = eye_ru
        rad = 0.0125
        rim_pts_ru = [
            (er, eu + rad),
            (er - rad, eu),
            (er, eu - rad),
            (er + rad, eu),
        ]
        # Shallow matte pinhole socket dimple (0.0024 m recessed, zero specular glint)
        v_erim = [bm.verts.new(head_pt(r, u, F_FRONT - 0.0010)) for (r, u) in rim_pts_ru]
        v_ecenter = bm.verts.new(head_pt(er, eu, F_FRONT - 0.0034))
        uv_ecenter = face_local_to_uv(er, eu)
        uv_erim = [face_local_to_uv(r, u) for (r, u) in rim_pts_ru]

        for k in range(4):
            kn = (k + 1) % 4
            faces.append(
                add_tri_uv(
                    bm,
                    uv_layer,
                    v_erim[k],
                    v_erim[kn],
                    v_ecenter,
                    uv_erim[k],
                    uv_erim[kn],
                    uv_ecenter,
                    smooth=True,
                )
            )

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
                faces.append(
                    add_tri_uv(
                        bm,
                        uv_layer,
                        va,
                        vb,
                        vc,
                        face_local_to_uv(*pa),
                        face_local_to_uv(*pb),
                        face_local_to_uv(*pc),
                        smooth=False,
                    )
                )
            else:
                faces.append(
                    add_quad_uv(
                        bm,
                        uv_layer,
                        va,
                        vb,
                        vc,
                        vd,
                        face_local_to_uv(*pa),
                        face_local_to_uv(*pb),
                        face_local_to_uv(*pc),
                        face_local_to_uv(*pd),
                        smooth=False,
                    )
                )

    add_eye_cheek(-1.0, EYE_LEFT_RU)
    add_eye_cheek(+1.0, EYE_RIGHT_RU)

    # D. Outer octagonal bevel + back cranium
    bu0, bu1 = 0.49, 0.71
    bv0, bv1 = 0.70, 0.97
    rings_back = [v_outer_front, v_bevel, v_mid_back, v_rear]
    v_levels = [bv1, bv1 - 0.25 * (bv1 - bv0), bv0 + 0.35 * (bv1 - bv0), bv0 + 0.08 * (bv1 - bv0)]

    for ri in range(len(rings_back) - 1):
        rA, rB = rings_back[ri], rings_back[ri + 1]
        va, vb = v_levels[ri], v_levels[ri + 1]
        is_smooth = ri >= 1
        for i in range(N):
            inext = (i + 1) % N
            ua = bu0 + (i / N) * (bu1 - bu0)
            ub = bu0 + ((i + 1) / N) * (bu1 - bu0)
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[i],
                    rB[i],
                    rB[inext],
                    rA[inext],
                    (ua, va),
                    (ua, vb),
                    (ub, vb),
                    (ub, va),
                    smooth=is_smooth,
                )
            )

    return v_rear, faces


# ==============================================================================
# 4. BUILD 17 ALTERNATING IRREGULAR SMALL TEETH AT 1/18TH INTERVALS
# ==============================================================================

def build_teeth_17(bm, uv_layer):
    """
    Build 17 alternating irregular small pale-ivory teeth placed at 1/18th intervals
    (t = k/18 for k = 1..17) along the vertical mouth seam:
    - Tapered smoothly smaller near top and bottom apexes
    - Deterministic seeded +/-18-20% size, height, protrusion, and slight tilt variation
    - Anchored at tooth-base depth (+1.30 * S_MOUTH) on the inner gum wall and projecting
      inward & forward to tooth tips (+2.45 * S_MOUTH), overhanging the deeply recessed
      throat cavity (-4.10 * S_MOUTH)
    - Mapped cleanly into a 5x4 UV grid (cells 0..16) with zero overlap
    """
    n_teeth = 17
    rng = np.random.default_rng(1702)
    faces = []

    cell_w = (TEETH_U1 - TEETH_U0) / float(TEETH_COLS)
    cell_h = (TEETH_V1 - TEETH_V0) / float(TEETH_ROWS)
    pad = 0.004

    u_top = +0.184
    u_bot = -0.180

    for idx in range(n_teeth):
        k = idx + 1
        t = k / 18.0  # exact eighteenth intervals: 1/18 .. 17/18

        # Smooth taper smaller near both tips of the vertical slit
        env = math.sin(math.pi * t) ** 0.78

        # Deterministic organic irregularity (+/-18-20% width/height, slight tilt & jitter)
        var_w = float(rng.uniform(0.82, 1.18))
        var_h = float(rng.uniform(0.80, 1.20))
        var_f = float(rng.uniform(-0.0020, 0.0022))
        var_u = float(rng.uniform(-0.0018, 0.0018))
        var_r = float(rng.uniform(-0.0010, 0.0010))
        tilt_ang = float(rng.uniform(-0.24, 0.24))
        lean_u = float(rng.uniform(-0.0016, 0.0016))

        u_pos = u_top - t * (u_top - u_bot) + var_u
        base_sz = 0.0033 + 0.0051 * env
        rx = base_sz * var_w
        ru = base_sz * var_h * 0.90

        # Alternating left/right teeth overhanging the deep throat cleft
        side = -1.0 if (k % 2 == 1) else 1.0
        u_frac = min(0.97, abs(u_pos) / 0.194)
        lip_w_here = MOUTH_HALF_GAP * math.sqrt(max(0.02, 1.0 - u_frac * u_frac))

        # Base anchored on inner gum wall (+1.30 * S_MOUTH); crown projects inward to +2.45 * S_MOUTH
        r_base = side * (lip_w_here * 0.84 + rx * 0.28)
        r_crown = side * (0.0012 + 0.0022 * env) + var_r

        f_base = F_TOOTH_BASE
        f_crown = F_TOOTH_TIP + var_f - 0.0022 * (1.0 - env)

        # 4-corner tapered organic bone bead/molar with crooked crown rotation & slight bevel taper
        offs = [(1.0, 1.0), (-1.0, 1.0), (-1.0, -1.0), (1.0, -1.0)]
        s45 = 0.72
        ct, st = math.cos(tilt_ang), math.sin(tilt_ang)

        v_base = []
        v_crown = []
        for (ox, oy) in offs:
            bx = ox * rx * s45
            by = oy * ru * s45
            v_base.append(bm.verts.new(head_pt(r_base + bx, u_pos + by, f_base)))

            # Slightly narrower, rotated, organic beveled crown face (irregular nub rather than rigid cube)
            cx_local = ox * rx * s45 * 0.56
            cy_local = oy * ru * s45 * 0.56
            cx_rot = cx_local * ct - cy_local * st
            cy_rot = cx_local * st + cy_local * ct
            # Subtle per-corner protrusion bevel so crowns catch warm rounded ivory light
            corner_f = f_crown - 0.0008 * (1.0 if ox * side > 0 else 0.0)
            v_crown.append(
                bm.verts.new(
                    head_pt(r_crown + cx_rot, u_pos + lean_u + cy_rot, corner_f)
                )
            )

        col = idx % TEETH_COLS
        row = idx // TEETH_COLS
        cu0 = TEETH_U0 + col * cell_w + pad
        cu1 = TEETH_U0 + (col + 1) * cell_w - pad
        cv0 = TEETH_V0 + row * cell_h + pad
        cv1 = TEETH_V0 + (row + 1) * cell_h - pad

        v_bcap = cv0 + 0.14 * (cv1 - cv0)
        v_c = cv0 + 0.72 * (cv1 - cv0)

        # Back cap (inside gum wall, closes shell watertight)
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_base[3],
                v_base[2],
                v_base[1],
                v_base[0],
                (cu0, cv0),
                (cu1, cv0),
                (cu1, v_bcap),
                (cu0, v_bcap),
                smooth=False,
            )
        )
        # Tapered shaft quads
        for j in range(4):
            jn = (j + 1) % 4
            ua = cu0 + (j / 4.0) * (cu1 - cu0)
            ub = cu0 + ((j + 1) / 4.0) * (cu1 - cu0)
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    v_base[j],
                    v_base[jn],
                    v_crown[jn],
                    v_crown[j],
                    (ua, v_bcap),
                    (ub, v_bcap),
                    (ub, v_c),
                    (ua, v_c),
                    smooth=False,
                )
            )
        # Blunt irregular ivory front crown quad
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                v_crown[0],
                v_crown[1],
                v_crown[2],
                v_crown[3],
                (cu0 + 0.003, v_c),
                (cu1 - 0.003, v_c),
                (cu1 - 0.003, cv1),
                (cu0 + 0.003, cv1),
                smooth=False,
            )
        )

    return faces


# ==============================================================================
# 5. BUILD DRAMATIC S-SWOOP NECK + DEEPER CROUCHED ANGULAR TORSO
# ==============================================================================

def build_neck_and_torso(bm, uv_layer, head_rear_ring):
    N = len(head_rear_ring)  # 10

    # Deeper crouched hunched angular torso (4 stations = 90 tris, lean & crisp!)
    torso_stations = [
        (Vector((-0.008, -0.086, 0.438)), Vector((0.72, -0.08, 0.69)), 0.118, 0.078),  # hunched shoulder girdle
        (Vector((-0.078, -0.080, 0.392)), Vector((0.92, -0.08, 0.38)), 0.106, 0.084),  # low angular sternum keel
        (Vector((-0.195, -0.068, 0.386)), Vector((0.99, -0.05, 0.06)), 0.088, 0.076),  # crouched waist/haunch
        (Vector((-0.338, -0.056, 0.366)), Vector((0.98, -0.02, -0.14)), 0.058, 0.052), # rear rump
    ]

    # Dramatic predatory S-swoop exiting cleanly along -HEAD_FRONT behind v_rear
    # and sweeping smoothly down to the crouched shoulder girdle (zero twist/pinch!)
    neck_pts = [
        head_pt(0.0, 0.0, -0.092),
        head_pt(-0.016, +0.008, -0.132),  # clean rear exit behind v_rear along -HEAD_FRONT
        Vector((0.118, +0.018, 0.792)),   # arched upper nape swoop
        Vector((0.064, -0.034, 0.742)),   # sweeping down & back
        Vector((0.022, -0.068, 0.658)),   # mid S-curve inflection
        Vector((0.002, -0.080, 0.568)),   # forward dip toward crouched chest
        Vector((-0.004, -0.085, 0.498)),  # clavicle weld cleanly above shoulder girdle
    ]
    neck_radii = [
        (0.043, 0.050),
        (0.038, 0.046),
        (0.038, 0.043),
        (0.040, 0.044),
        (0.043, 0.046),
        (0.050, 0.052),
        (0.064, 0.060),
    ]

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

    # Compute smooth tangents + minimal-rotation quaternion parallel transport
    m_neck = len(neck_pts)
    fwds = [HEAD_FRONT.copy()]
    for i in range(1, m_neck):
        if i < m_neck - 1:
            fwds.append((neck_pts[i - 1] - neck_pts[i + 1]).normalized())
        else:
            fwds.append((neck_pts[i - 1] - torso_stations[0][0]).normalized())

    base_frames = [(HEAD_RIGHT.copy(), HEAD_UP.copy(), fwds[0])]
    for i in range(1, m_neck):
        pr, pu, pf = base_frames[-1]
        nf = fwds[i]
        q = pf.rotation_difference(nf)
        nr = (q @ pr).normalized()
        nu = (q @ pu).normalized()
        # Re-orthogonalize cleanly
        nu = (nu - nu.dot(nf) * nf).normalized()
        nr = nu.cross(nf).normalized()
        base_frames.append((nr, nu, nf))

    # Compute target shoulder frame (torso[0]) so total head->torso roll is
    # distributed smoothly across all neck rings (zero collarbone twist snap!)
    t0_fwd = torso_stations[0][1].normalized()
    t0_u = Vector((0.0, 0.0, 1.0)) - Vector((0.0, 0.0, 1.0)).dot(t0_fwd) * t0_fwd
    t0_u.normalize()
    t0_r = t0_u.cross(t0_fwd).normalized()

    end_r, end_u, end_f = base_frames[-1]
    q_to_t0 = end_f.rotation_difference(t0_fwd)
    r_in_t0 = (q_to_t0 @ end_r).normalized()
    u_in_t0 = (q_to_t0 @ end_u).normalized()
    roll_total = math.atan2(t0_r.dot(u_in_t0), t0_r.dot(r_in_t0))

    neck_rings = [head_rear_ring]
    cur_r, cur_u = HEAD_RIGHT.copy(), HEAD_UP.copy()
    for i in range(1, m_neck):
        br, bu, bf = base_frames[i]
        frac = i / float(m_neck - 1)
        ang = roll_total * frac
        ca, sa = math.cos(ang), math.sin(ang)
        r_vec = (ca * br + sa * bu).normalized()
        u_vec = (-sa * br + ca * bu).normalized()
        cur_r, cur_u = r_vec, u_vec

        rx, ry = neck_radii[i]
        ring = [
            bm.verts.new(neck_pts[i] + r_vec * (math.cos(a) * rx) + u_vec * (math.sin(a) * ry))
            for a in angles_10
        ]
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
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[j],
                    rB[j],
                    rB[jn],
                    rA[jn],
                    (ua, va),
                    (ua, vb),
                    (ub, vb),
                    (ub, va),
                    smooth=True,
                )
            )

    torso_rings = [neck_rings[-1]]
    prev_u = cur_u.copy()
    for (ctr, fwd_raw, rx, ry) in torso_stations:
        fwd = fwd_raw.normalized()
        u_vec = Vector((0.0, 0.0, 1.0)) - Vector((0.0, 0.0, 1.0)).dot(fwd) * fwd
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
            keel = 1.26 if idx_a == 5 else (1.07 if idx_a in (4, 6) else 1.0)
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
        is_smooth = ri >= 2
        for j in range(N):
            jn = (j + 1) % N
            ua = tu0 + (j / N) * (tu1 - tu0)
            ub = tu0 + ((j + 1) / N) * (tu1 - tu0)
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[j],
                    rB[j],
                    rB[jn],
                    rA[jn],
                    (ua, va),
                    (ua, vb),
                    (ub, vb),
                    (ub, va),
                    smooth=is_smooth,
                )
            )

    rump_tip = bm.verts.new(Vector((-0.368, -0.054, 0.358)))
    rL = torso_rings[-1]
    for j in range(N):
        jn = (j + 1) % N
        ua = tu0 + (j / N) * (tu1 - tu0)
        ub = tu0 + ((j + 1) / N) * (tu1 - tu0)
        um = 0.5 * (ua + ub)
        faces.append(
            add_tri_uv(
                bm,
                uv_layer,
                rL[j],
                rump_tip,
                rL[jn],
                (ua, tv_cap),
                (um, tv0),
                (ub, tv_cap),
                smooth=True,
            )
        )

    return faces


# ==============================================================================
# 6. BUILD CROUCHED FRONT ARMS + BROADER, BOLDER 4-CLAWED HANDS (Z = 0.000)
# ==============================================================================

def build_arm_and_hand(bm, uv_layer, shoulder_root, shoulder_out, elbow, wrist, claw_tips, uv_rect):
    u0, v0, u1, v1 = uv_rect
    v_split = v0 + 0.48 * (v1 - v0)
    arm_uv = (u0, v_split + 0.008, u1, v1)

    fore_mid = elbow.lerp(wrist, 0.50)
    avg_tip = sum(claw_tips, Vector((0, 0, 0))) / len(claw_tips)
    palm_dir = avg_tip - wrist
    palm_dir.z = 0.0
    palm_dir.normalize()
    palm_side = Vector((-palm_dir.y, palm_dir.x, 0.0)).normalized()
    palm_center = wrist + palm_dir * 0.042 + Vector((0, 0, -0.016))
    palm_center.z = max(palm_center.z, 0.026)

    # 6 stations (5 segments x 6 sides + 2 caps = 72 tris per arm)
    arm_centers = [
        shoulder_root,
        shoulder_out,
        elbow,
        fore_mid,
        wrist,
        palm_center,
    ]
    arm_radii = [
        (0.040, 0.042),
        (0.034, 0.035),
        (0.028, 0.027),
        (0.021, 0.021),
        (0.022, 0.020),
        (0.039, 0.020),  # chunkier broadened webbed palm pad
    ]

    _, arm_faces = add_closed_tube(
        bm,
        uv_layer,
        arm_centers,
        arm_radii,
        n_sides=6,
        uv_rect=arm_uv,
        hint_up=Vector((0.0, 0.0, 1.0)),
        cap_start=True,
        cap_end=True,
        smooth=True,
    )

    # 4 Broader, Bolder Faceted Splayed Claws (+40% width/thickness over Round 1!)
    # n_sides=4 with 45 deg phase gives crisp low-poly faceted talons & saves tris!
    claw_faces = []
    cw = (u1 - u0) / 4.0
    pad = 0.004
    for ci, tip in enumerate(claw_tips):
        c_uv = (u0 + ci * cw + pad, v0, u0 + (ci + 1) * cw - pad, v_split - 0.006)
        d = tip - palm_center
        knuckle1 = palm_center + d * 0.34 + Vector((0, 0, 0.028))
        knuckle2 = palm_center + d * 0.72 + Vector((0, 0, 0.021))
        tip_ground = Vector((tip.x, tip.y, 0.000))
        # Unique laterally offset root inside palm so shells NEVER pinch-weld at 1e-5!
        root_in = palm_center.lerp(wrist, 0.24) + palm_side * (0.0065 * (ci - 1.5))

        c_centers = [root_in, knuckle1, knuckle2, knuckle2.lerp(tip_ground, 0.60)]
        c_radii = [
            (0.0195, 0.0162),  # +48% width, +35% thickness vs Round 1
            (0.0180, 0.0150),  # bold meaty arched knuckle
            (0.0132, 0.0114),  # strong mid-talon
            (0.0078, 0.0068),  # crisp taper to sharp blood-dipped tip
        ]
        _, cf = add_closed_tube(
            bm,
            uv_layer,
            c_centers,
            c_radii,
            n_sides=4,
            phase=math.pi * 0.25,
            uv_rect=c_uv,
            hint_up=Vector((0.0, 0.0, 1.0)),
            cap_start=True,
            cap_end=True,
            tip_point_end=tip_ground,
            smooth=False,
        )
        claw_faces.extend(cf)

    return arm_faces + claw_faces


# ==============================================================================
# 7. BUILD CROUCHED HIND LEGS & BROADER HIND CLAWS (+40%)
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
        (0.031, 0.033),
        (0.026, 0.027),
        (0.025, 0.025),
        (0.018, 0.018),
        (0.016, 0.015),
    ]
    _, leg_faces = add_closed_tube(
        bm,
        uv_layer,
        centers,
        radii,
        n_sides=5,
        uv_rect=leg_uv,
        hint_up=Vector((0.0, 0.0, 1.0)),
        cap_start=True,
        cap_end=True,
        smooth=True,
    )

    toe_faces = []
    th = (v1 - v0) / len(toe_tips)
    for ti, tip in enumerate(toe_tips):
        t_uv = (u_split + 0.004, v0 + ti * th + 0.003, u1, v0 + (ti + 1) * th - 0.003)
        # Offset each toe root slightly so hind toes never share a welded start vertex
        toe_root = ankle + Vector((0.0, 0.0055 * (1.0 if ti == 0 else -1.0), 0.0))
        mid = toe_root.lerp(tip, 0.55) + Vector((0, 0, 0.008))
        _, tf = add_closed_tube(
            bm,
            uv_layer,
            [toe_root, mid],
            [(0.0130, 0.0112), (0.0078, 0.0070)],  # +42% broader hind talons
            n_sides=4,
            phase=math.pi * 0.25,
            uv_rect=t_uv,
            hint_up=Vector((0.0, 0.0, 1.0)),
            cap_start=True,
            cap_end=True,
            tip_point_end=tip,
            smooth=False,
        )
        toe_faces.extend(tf)

    return leg_faces + toe_faces


# ==============================================================================
# 8. BUILD CROUCHED CLOSED-THICKNESS RAGGED MANTLE (8 JAGGED TATTER POINTS)
# ==============================================================================

def build_ragged_mantle(bm, uv_layer):
    """
    Closed-thickness watertight ragged mantle hugging the lower crouched back/haunches
    cleanly behind the shoulders (zero arm clipping, 8 jagged pleated tatter points).
    """
    N_ANG = 16
    N_RINGS = 4

    cx, cy = -0.214, -0.056

    ring_specs = [
        (0.526, 0.068, 0.056, +0.070, 0.003, 0.011),
        (0.484, 0.152, 0.114, +0.024, 0.011, 0.012),
        (0.362, 0.194, 0.140, -0.010, 0.020, 0.009),
        (0.226, 0.208, 0.148, -0.014, 0.026, 0.005),
    ]

    outer_rings = []
    inner_rings = []

    for ri, (zb, rx, ry, xsh, pleat_amp, thick) in enumerate(ring_specs):
        oring = []
        iring = []
        for j in range(N_ANG):
            a = 2.0 * math.pi * j / N_ANG
            ca, sa = math.cos(a), math.sin(a)
            is_point = j % 2 == 0
            pleat = (1.0 if is_point else -0.85) * pleat_amp

            front_tuck = 1.0 - 0.18 * max(0.0, ca) * (1.0 if ri >= 2 else 0.45)
            front_lift = max(0.0, ca) * (0.052 if ri >= 2 else 0.016)
            back_drop = max(0.0, -ca) * (0.032 if ri >= 2 else 0.010)
            tatter_var = 0.016 * math.sin(j * 2.3 + 0.5) if ri == N_RINGS - 1 else 0.0
            hem_jag = (-0.048 if is_point else +0.028) if ri == N_RINGS - 1 else 0.0

            z = zb + front_lift - back_drop + hem_jag + tatter_var
            if ri == 0:
                z += 0.014 * (1.0 - abs(sa))

            r_x_eff = (rx * front_tuck) + pleat * (1.0 if abs(ca) > 0.3 else 0.7)
            r_y_eff = (ry * front_tuck) + pleat * (1.0 if abs(sa) > 0.3 else 0.7)

            px = cx + xsh + ca * r_x_eff
            py = cy + sa * r_y_eff

            if ri == 0:
                n_vec = Vector((ca * 0.72, sa * 0.72, 0.70)).normalized()
            elif ri == 1:
                n_vec = Vector((ca * 0.92, sa * 0.92, 0.38)).normalized()
            else:
                n_vec = Vector((ca, sa, 0.10)).normalized()

            p_out = Vector((px, py, z))
            p_in = p_out - n_vec * thick
            if ri == N_RINGS - 1:
                p_in.z += 0.003

            oring.append(bm.verts.new(p_out))
            iring.append(bm.verts.new(p_in))

        outer_rings.append(oring)
        inner_rings.append(iring)

    top_out_c = bm.verts.new(Vector((cx + 0.066, cy, 0.564)))
    top_in_c = bm.verts.new(Vector((cx + 0.066, cy, 0.551)))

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
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[j],
                    rB[j],
                    rB[jn],
                    rA[jn],
                    (ua, va),
                    (ua, vb),
                    (ub, vb),
                    (ub, va),
                    smooth=(ri < N_RINGS - 2),
                )
            )

    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = ou0 + (j / N_ANG) * (ou1 - ou0)
        ub = ou0 + ((j + 1) / N_ANG) * (ou1 - ou0)
        um = 0.5 * (ua + ub)
        faces.append(
            add_tri_uv(
                bm,
                uv_layer,
                outer_rings[0][j],
                outer_rings[0][jn],
                top_out_c,
                (ua, ov_cap),
                (ub, ov_cap),
                (um, ov1),
                smooth=True,
            )
        )

    for ri in range(N_RINGS - 1):
        rA, rB = inner_rings[ri], inner_rings[ri + 1]
        va = iv_cap + (ri / (N_RINGS - 1)) * (iv1 - iv_cap)
        vb = iv_cap + ((ri + 1) / (N_RINGS - 1)) * (iv1 - iv_cap)
        for j in range(N_ANG):
            jn = (j + 1) % N_ANG
            ua = iu0 + (j / N_ANG) * (iu1 - iu0)
            ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
            faces.append(
                add_quad_uv(
                    bm,
                    uv_layer,
                    rA[jn],
                    rB[jn],
                    rB[j],
                    rA[j],
                    (ub, va),
                    (ub, vb),
                    (ua, vb),
                    (ua, va),
                    smooth=True,
                )
            )

    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = iu0 + (j / N_ANG) * (iu1 - iu0)
        ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
        um = 0.5 * (ua + ub)
        faces.append(
            add_tri_uv(
                bm,
                uv_layer,
                inner_rings[0][jn],
                inner_rings[0][j],
                top_in_c,
                (ub, iv_cap),
                (ua, iv_cap),
                (um, iv0),
                smooth=True,
            )
        )

    rO = outer_rings[-1]
    rI = inner_rings[-1]
    for j in range(N_ANG):
        jn = (j + 1) % N_ANG
        ua = iu0 + (j / N_ANG) * (iu1 - iu0)
        ub = iu0 + ((j + 1) / N_ANG) * (iu1 - iu0)
        faces.append(
            add_quad_uv(
                bm,
                uv_layer,
                rO[j],
                rI[j],
                rI[jn],
                rO[jn],
                (ua, iv_hem),
                (ua, iv1),
                (ub, iv1),
                (ub, iv_hem),
                smooth=False,
            )
        )

    return faces


# ==============================================================================
# 9. ASSEMBLE FULL HUSHLURK R2 MESH & NORMALIZE EXACT SCALE / PIVOT
# ==============================================================================

def apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG):
    """
    Round-3 angle-based sharp-edge smoothing rule:
    Mark every manifold edge whose dihedral face angle exceeds `sharp_angle_deg`
    (60 deg) as sharp (`edge.smooth = False`), splitting vertex normals cleanly
    across creases/caps so raw binary glTF normals have 0/0 opposing faces.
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


def build_hushlurk_r3_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mesh = bpy.data.meshes.new("seam_stalker_r3_mesh")
    obj = bpy.data.objects.new("seam_stalker", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj

    # Required glTF extras metadata
    obj["model"] = "seam_stalker"
    obj["study"] = "neon-round-3"

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    head_rear_ring, _ = build_head(bm, uv_layer)
    build_teeth_17(bm, uv_layer)
    build_neck_and_torso(bm, uv_layer, head_rear_ring)

    # Left Front Arm + Hand + 4 Broader Splayed Claws (-Y side, deeper crouch!)
    # Wrist shifted slightly toward -Y/+Z to eliminate wrist-to-palm hairpin crossing
    # while keeping all 4 splayed claw tip footprints identical to Round 2.
    build_arm_and_hand(
        bm,
        uv_layer,
        shoulder_root=Vector((-0.015, -0.098, 0.440)),
        shoulder_out=Vector((-0.052, -0.184, 0.460)),
        elbow=Vector((-0.256, -0.294, 0.300)),
        wrist=Vector((-0.096, -0.052, 0.054)),
        claw_tips=[
            Vector((-0.116, -0.174, 0.000)),
            Vector((-0.022, -0.224, 0.000)),
            Vector((+0.070, -0.174, 0.000)),
            Vector((+0.104, -0.080, 0.000)),
        ],
        uv_rect=(0.50, 0.17, 0.73, 0.42),
    )

    # Right Front Arm + Hand + 4 Broader Splayed Claws (+X/+Y side, deeper crouch!)
    build_arm_and_hand(
        bm,
        uv_layer,
        shoulder_root=Vector((+0.016, -0.066, 0.442)),
        shoulder_out=Vector((+0.076, -0.014, 0.458)),
        elbow=Vector((+0.242, +0.108, 0.290)),
        wrist=Vector((+0.252, +0.262, 0.046)),
        claw_tips=[
            Vector((+0.186, +0.168, 0.000)),
            Vector((+0.286, +0.120, 0.000)),
            Vector((+0.386, +0.158, 0.000)),
            Vector((+0.402, +0.272, 0.000)),
        ],
        uv_rect=(0.75, 0.17, 0.98, 0.42),
    )

    # Tucked Crouched Hind Legs + Broader Crimson-Tipped Hind Claws
    build_hind_leg(
        bm,
        uv_layer,
        hip_root=Vector((-0.242, -0.092, 0.378)),
        knee=Vector((-0.348, -0.172, 0.232)),
        ankle=Vector((-0.244, -0.168, 0.140)),
        toe_tips=[
            Vector((-0.160, -0.148, 0.104)),
            Vector((-0.180, -0.190, 0.104)),
        ],
        uv_rect=(0.50, 0.02, 0.73, 0.14),
    )
    build_hind_leg(
        bm,
        uv_layer,
        hip_root=Vector((-0.242, -0.020, 0.378)),
        knee=Vector((-0.348, +0.048, 0.232)),
        ankle=Vector((-0.244, +0.044, 0.140)),
        toe_tips=[
            Vector((-0.160, +0.064, 0.104)),
            Vector((-0.180, +0.022, 0.104)),
        ],
        uv_rect=(0.75, 0.02, 0.98, 0.14),
    )

    build_ragged_mantle(bm, uv_layer)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")

    # Normalize exact height to 1.000 m with Z_min = 0.000 and centered XY pivot at (0, 0, 0)
    coords = np.array([list(v.co) for v in bm.verts])
    z_min, z_max = float(coords[:, 2].min()), float(coords[:, 2].max())
    scale_z = 1.0 / (z_max - z_min)
    cx = 0.5 * (float(coords[:, 0].min()) + float(coords[:, 0].max()))
    cy = 0.5 * (float(coords[:, 1].min()) + float(coords[:, 1].max()))

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale_z
        v.co.y = (v.co.y - cy) * scale_z
        v.co.z = (v.co.z - z_min) * scale_z

    # Track normalized head center for close-up diagnostic camera
    norm_head_center = Vector((
        (HEAD_CENTER.x - cx) * scale_z,
        (HEAD_CENTER.y - cy) * scale_z,
        (HEAD_CENTER.z - z_min) * scale_z,
    ))

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    sharp_edges = apply_clean_angle_sharp_edges(mesh, SHARP_ANGLE_DEG)
    print(f"  Applied > {SHARP_ANGLE_DEG:.0f} deg sharp-edge normal split: {sharp_edges} sharp edges")

    mesh.update()
    return obj, norm_head_center, sharp_edges


# ==============================================================================
# 10. GRITTY PAINTERLY 1024x1024 PBR TEXTURE GENERATOR (Round 2)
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
    S = TEX_SIZE
    u_lin = np.linspace(0.0, 1.0, S, dtype=np.float32)
    v_lin = np.linspace(1.0, 0.0, S, dtype=np.float32)
    U, V = np.meshgrid(u_lin, v_lin)

    n_broad = fbm_2d(S, S, (6, 12, 24, 48), (0.38, 0.30, 0.20, 0.12), seed=101)
    n_med = fbm_2d(S, S, (16, 32, 64, 128), (0.35, 0.30, 0.22, 0.13), seed=202)
    n_fine = fbm_2d(S, S, (48, 96, 192, 384), (0.32, 0.28, 0.22, 0.18), seed=303)
    n_blotch = fbm_2d(S, S, (10, 22, 46, 92), (0.38, 0.30, 0.20, 0.12), seed=404)
    n_speckle = fbm_2d(S, S, (64, 140, 280), (0.40, 0.35, 0.25), seed=505)

    grit = np.clip((n_fine - 0.5) * 1.4 + (n_speckle - 0.5) * 0.9, -0.5, 0.5)

    ao = np.full((S, S), 0.92, dtype=np.float32)
    rough = np.full((S, S), 0.76, dtype=np.float32)
    metal = np.full((S, S), 0.02, dtype=np.float32)
    height = np.full((S, S), 0.50, dtype=np.float32)

    # Authentic desaturated PS1 horror palette sampled from seam_stalker.jpg
    C_OCHRE_HI    = np.array([0.81, 0.74, 0.45], dtype=np.float32)
    C_OCHRE_MID   = np.array([0.66, 0.59, 0.36], dtype=np.float32)
    C_OLIVE_GRIME = np.array([0.40, 0.37, 0.25], dtype=np.float32)
    C_CRIMSON     = np.array([0.47, 0.14, 0.11], dtype=np.float32)
    C_CRIMSON_DK  = np.array([0.16, 0.04, 0.035], dtype=np.float32)
    C_THROAT_VOID = np.array([0.045, 0.010, 0.010], dtype=np.float32)
    C_CHARCOAL    = np.array([0.15, 0.13, 0.08], dtype=np.float32)
    C_EYE_VOID    = np.array([0.018, 0.016, 0.016], dtype=np.float32)
    C_IVORY_HI    = np.array([0.93, 0.89, 0.74], dtype=np.float32)
    C_IVORY_BASE  = np.array([0.56, 0.44, 0.28], dtype=np.float32)
    C_MANTLE_HI   = np.array([0.54, 0.49, 0.43], dtype=np.float32)
    C_MANTLE_DK   = np.array([0.21, 0.18, 0.15], dtype=np.float32)

    mottle = np.clip(0.45 * n_broad + 0.35 * n_med + 0.20 * n_fine + 0.25 * grit, 0.0, 1.0)
    albedo = C_OLIVE_GRIME * (1.0 - mottle[..., None]) + C_OCHRE_HI * mottle[..., None]
    height = 0.50 + 0.16 * (n_med - 0.5) + 0.12 * (n_fine - 0.5)

    # ------------------------------------------------------------------
    # REGION 1: OCTAGONAL FACE PLATE + DEEP RECESSED THROAT + STAGGERED EYES
    # ------------------------------------------------------------------
    m_face = (U >= 0.015) & (U <= 0.470) & (V >= 0.495) & (V <= 0.990)
    r_px = ((U - FACE_U0) / (FACE_U1 - FACE_U0) - 0.5) * (2.0 * FACE_R_MAX)
    u_px = ((V - FACE_V0) / (FACE_V1 - FACE_V0) - 0.5) * (2.0 * FACE_U_MAX)

    f_mot = np.clip(0.35 * n_broad + 0.35 * n_med + 0.30 * n_fine + 0.30 * grit, 0.0, 1.0)
    face_col = (
        C_OLIVE_GRIME * (1.0 - f_mot[..., None]) * 0.65
        + C_OCHRE_MID * 0.35
        + C_OCHRE_HI * f_mot[..., None] * 0.72
    )
    bruise = np.clip((n_blotch - 0.58) * 2.2 * n_fine, 0.0, 0.45)
    face_col = face_col * (1.0 - bruise[..., None]) + C_OLIVE_GRIME * bruise[..., None]

    # Irregular patchy dried-blood rust around outer octagonal rim, chin & crown
    oct_dist = np.maximum(np.abs(r_px) / 0.114, np.abs(u_px) / 0.210)
    oct_diag = (np.abs(r_px) / 0.118 + np.abs(u_px) / 0.232) * 0.78
    rim_metric = np.maximum(oct_dist, oct_diag)
    rim_blood = np.clip((rim_metric - 0.84 + 0.22 * (n_blotch - 0.48) + 0.10 * grit) / 0.16, 0.0, 1.0)
    chin_blood = np.clip((-u_px - 0.135 + 0.09 * (n_blotch - 0.45)) / 0.075, 0.0, 1.0) * 0.78
    brow_blood = np.clip((u_px - 0.155 + 0.07 * (n_blotch - 0.45)) / 0.06, 0.0, 1.0) * 0.68
    cheek_scab = (
        np.clip((n_blotch - 0.68) * 3.2, 0.0, 1.0)
        * np.clip((-u_px + 0.02) / 0.18, 0.0, 1.0)
        * 0.55
    )
    edge_stain = np.clip(np.maximum.reduce([rim_blood * 0.80, chin_blood, brow_blood, cheek_scab]), 0.0, 0.86)
    face_col = face_col * (1.0 - edge_stain[..., None]) + C_CRIMSON * edge_stain[..., None]

    # Vertical crimson mouth lip margin + deeply recessed crimson-black throat cavern
    u_norm = np.clip(np.abs(u_px) / 0.194, 0.0, 1.2)
    lip_w = MOUTH_HALF_GAP * np.sqrt(np.clip(1.0 - u_norm ** 1.85, 0.0, 1.0))

    # Frayed organic crimson border flanking the seam
    lip_halo = np.clip(1.0 - (np.abs(r_px) - lip_w) / (0.015 + 0.018 * n_blotch), 0.0, 1.0)
    lip_halo *= np.clip(1.0 - np.maximum(0.0, np.abs(u_px) - 0.188) / 0.022, 0.0, 1.0)
    face_col = face_col * (1.0 - 0.84 * lip_halo[..., None]) + C_CRIMSON * (0.84 * lip_halo[..., None])

    # Inside slit: lip -> gum wall (0.70*lip_w) -> abyssal recessed throat (<=0.34*lip_w)
    mouth_depth = np.clip(1.0 - np.abs(r_px) / np.maximum(lip_w, 0.003), 0.0, 1.0)
    mouth_depth *= (np.abs(u_px) <= 0.196).astype(np.float32)

    gum_band = np.clip(mouth_depth / 0.35, 0.0, 1.0)
    abyss_band = np.clip((mouth_depth - 0.30) / 0.45, 0.0, 1.0) ** 0.85

    mouth_col = C_CRIMSON * (1.0 - gum_band[..., None]) + C_CRIMSON_DK * gum_band[..., None]
    mouth_col = mouth_col * (1.0 - abyss_band[..., None]) + C_THROAT_VOID * abyss_band[..., None]

    in_mask = np.clip(mouth_depth * 4.5, 0.0, 1.0)
    face_col = face_col * (1.0 - in_mask[..., None]) + mouth_col * in_mask[..., None]

    # TWO STAGGERED MATTE VOID-BLACK PINHOLE INK SOCKETS (exact halo/core = 2.4/1.5 = 1.60x)
    eye_ao_acc = np.ones((S, S), dtype=np.float32)
    eye_rough_acc = np.full((S, S), 0.74, dtype=np.float32)
    eye_height_acc = np.zeros((S, S), dtype=np.float32)

    for (er, eu) in (EYE_LEFT_RU, EYE_RIGHT_RU):
        dr = r_px - er
        du = u_px - eu
        dist = np.hypot(dr, du)
        # Subtle organic grunge edge warp (preserves exact 1.60x average halo/core radius)
        warp = 0.90 + 0.20 * n_med + 0.10 * (n_fine - 0.5)
        d_org = dist / np.clip(warp, 0.78, 1.22)

        # Bruised charcoal-olive shadow halo extending cleanly to EYE_HALO_R = 1.60 * EYE_CORE_R
        halo_t = np.clip(1.0 - (d_org - EYE_CORE_R * 0.88) / (EYE_HALO_R - EYE_CORE_R * 0.88 + 0.0045), 0.0, 1.0)
        smudge = (halo_t ** 1.35) * (0.78 + 0.20 * n_fine)
        smudge = np.clip(smudge, 0.0, 0.88)
        face_col = face_col * (1.0 - smudge[..., None]) + C_CHARCOAL * smudge[..., None]

        # Crisp matte void-black ink core up to EYE_CORE_R (1.5 source units)
        pinhole = np.clip(1.0 - (dist - (EYE_CORE_R - 0.0018)) / 0.0036, 0.0, 1.0)
        face_col = face_col * (1.0 - pinhole[..., None]) + C_EYE_VOID * pinhole[..., None]

        eye_ao_acc *= (1.0 - 0.90 * pinhole - 0.34 * smudge)
        eye_rough_acc = eye_rough_acc * (1.0 - pinhole) + 0.93 * pinhole
        eye_height_acc -= 0.22 * pinhole + 0.09 * smudge

    albedo[m_face] = np.clip(face_col, 0.0, 1.0)[m_face]
    ao[m_face] = np.clip(eye_ao_acc * (1.0 - 0.82 * abyss_band - 0.30 * gum_band - 0.12 * rim_blood), 0.08, 1.0)[m_face]
    rough[m_face] = np.clip(eye_rough_acc + 0.10 * (n_med - 0.5) - 0.18 * abyss_band, 0.44, 0.94)[m_face]
    h_face = (
        0.52 + 0.14 * (n_med - 0.5) + 0.12 * (n_fine - 0.5) - 0.34 * abyss_band + eye_height_acc
    )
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
    # REGION 3: 17 IRREGULAR IVORY TEETH (5x4 UV Grid: U 0.75..0.98, V 0.75..0.98)
    # ------------------------------------------------------------------
    m_teeth = (U >= 0.735) & (U <= 0.995) & (V >= 0.735) & (V <= 0.995)
    cw_t = (TEETH_U1 - TEETH_U0) / float(TEETH_COLS)
    ch_t = (TEETH_V1 - TEETH_V0) / float(TEETH_ROWS)
    cell_col = np.clip(np.floor((U - TEETH_U0) / cw_t), 0, TEETH_COLS - 1)
    cell_row = np.clip(np.floor((V - TEETH_V0) / ch_t), 0, TEETH_ROWS - 1)
    cell_id = cell_row * TEETH_COLS + cell_col
    # Subtle per-tooth organic warmth/staining tint variation
    cell_tint = 0.90 + 0.14 * np.sin(cell_id * 1.73 + 0.4)
    cell_v = ((V - TEETH_V0) / ch_t) % 1.0
    tooth_tip = np.clip((cell_v - 0.14) / 0.46, 0.0, 1.0)
    t_col = C_IVORY_BASE * (1.0 - tooth_tip[..., None]) + C_IVORY_HI * tooth_tip[..., None]
    t_col *= (cell_tint * (0.94 + 0.10 * n_fine))[..., None]
    albedo[m_teeth] = np.clip(t_col, 0.0, 1.0)[m_teeth]
    ao[m_teeth] = (0.54 + 0.44 * tooth_tip)[m_teeth]
    rough[m_teeth] = np.clip(0.54 - 0.18 * tooth_tip + 0.05 * (n_fine - 0.5), 0.32, 0.66)[m_teeth]
    height[m_teeth] = (0.55 + 0.06 * (n_fine - 0.5))[m_teeth]

    # ------------------------------------------------------------------
    # REGION 4: S-SWOOP NECK (U: 0.48..0.72, V: 0.44..0.68)
    # ------------------------------------------------------------------
    m_neck = (U >= 0.475) & (U <= 0.730) & (V >= 0.435) & (V <= 0.685)
    nv = np.clip((V - 0.45) / 0.22, 0.0, 1.0)
    warp_v = nv + 0.14 * (n_broad - 0.5) + 0.08 * (n_med - 0.5)
    subtle_wrinkle = 0.5 + 0.5 * np.sin(warp_v * 2.0 * math.pi * 6.5 + 1.8 * n_blotch)
    wrinkle_mask = np.clip((subtle_wrinkle - 0.45) / 0.55, 0.0, 1.0) * np.clip(n_blotch * 1.45 - 0.25, 0.0, 1.0)

    nk_col = C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.62 + C_OCHRE_MID * (0.38 + 0.62 * mottle[..., None])
    nk_blood = np.clip(wrinkle_mask * 0.62 + np.clip(n_blotch - 0.58, 0.0, 1.0) * 1.65, 0.0, 0.74)
    nk_col = nk_col * (1.0 - nk_blood[..., None]) + C_CRIMSON * nk_blood[..., None]
    nk_grime = np.clip((1.0 - n_med) * 0.28 + wrinkle_mask * 0.20, 0.0, 0.45)
    nk_col *= 1.0 - nk_grime[..., None] * 0.55

    albedo[m_neck] = np.clip(nk_col, 0.0, 1.0)[m_neck]
    ao[m_neck] = (0.88 - 0.22 * wrinkle_mask)[m_neck]
    rough[m_neck] = np.clip(0.74 - 0.08 * wrinkle_mask + 0.10 * (n_med - 0.5), 0.54, 0.88)[m_neck]
    height[m_neck] = (0.50 - 0.14 * wrinkle_mask + 0.10 * (n_fine - 0.5))[m_neck]

    # ------------------------------------------------------------------
    # REGION 5: CROUCHED ANGULAR CHEST / TORSO (U: 0.74..0.99, V: 0.44..0.73)
    # ------------------------------------------------------------------
    m_torso = (U >= 0.735) & (U <= 0.995) & (V >= 0.435) & (V <= 0.735)
    tv = np.clip((V - 0.45) / 0.27, 0.0, 1.0)
    tr_col = (
        C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.52
        + C_OCHRE_HI * mottle[..., None] * 0.76
        + C_OCHRE_MID * 0.24
    )
    tr_blood = np.clip((n_blotch - 0.57) * 2.15, 0.0, 0.66) * (0.45 + 0.55 * tv)
    tr_col = tr_col * (1.0 - tr_blood[..., None]) + C_CRIMSON * tr_blood[..., None]
    tr_shade = 0.64 + 0.36 * np.clip(tv * 1.25, 0.0, 1.0)
    albedo[m_torso] = np.clip(tr_col * tr_shade[..., None], 0.0, 1.0)[m_torso]
    ao[m_torso] = (0.60 + 0.34 * tv)[m_torso]
    rough[m_torso] = np.clip(0.74 + 0.10 * (n_med - 0.5), 0.56, 0.88)[m_torso]

    # ------------------------------------------------------------------
    # REGION 6: RAGGED TATTERED MANTLE (U: 0.01..0.485, V: 0.01..0.485)
    # ------------------------------------------------------------------
    m_mantle_out = (U >= 0.01) & (U <= 0.485) & (V >= 0.17) & (V <= 0.485)
    mv = np.clip((V - 0.18) / 0.29, 0.0, 1.0)
    mu = np.clip((U - 0.02) / 0.45, 0.0, 1.0)
    fold_wave = 0.5 + 0.5 * np.cos(mu * 2.0 * math.pi * 8.0 + 0.35 * (n_broad - 0.5))
    cloth_tex = np.clip(0.40 * n_broad + 0.35 * n_med + 0.25 * n_fine + 0.25 * grit, 0.0, 1.0)
    fold_mix = np.clip(0.55 * fold_wave + 0.45 * cloth_tex, 0.0, 1.0)

    man_col = C_MANTLE_DK * (1.0 - fold_mix[..., None]) + C_MANTLE_HI * fold_mix[..., None]
    spine_ochre = np.clip((mv - 0.48) / 0.52, 0.0, 1.0) * 0.28 * cloth_tex
    man_col = man_col * (1.0 - spine_ochre[..., None]) + C_OCHRE_MID * spine_ochre[..., None]

    hem_blood = np.clip((0.23 - mv + 0.15 * (n_blotch - 0.48) + 0.06 * fold_wave) / 0.22, 0.0, 1.0)
    back_streak = np.clip((n_blotch - 0.67) * 3.4, 0.0, 1.0) * np.clip((mv - 0.45) / 0.40, 0.0, 1.0) * 0.72
    man_red = np.clip(np.maximum(hem_blood * 0.80, back_streak), 0.0, 0.82)
    man_col = man_col * (1.0 - man_red[..., None]) + C_CRIMSON * man_red[..., None]

    albedo[m_mantle_out] = np.clip(man_col, 0.0, 1.0)[m_mantle_out]
    ao[m_mantle_out] = (0.58 + 0.36 * fold_wave)[m_mantle_out]
    rough[m_mantle_out] = np.clip(0.84 - 0.10 * hem_blood + 0.08 * (n_fine - 0.5), 0.62, 0.92)[m_mantle_out]
    height[m_mantle_out] = (0.50 + 0.26 * (fold_wave - 0.5) + 0.12 * (n_fine - 0.5))[m_mantle_out]

    m_mantle_in = (U >= 0.01) & (U <= 0.485) & (V >= 0.01) & (V < 0.17)
    iv = np.clip((V - 0.02) / 0.14, 0.0, 1.0)
    in_col = C_MANTLE_DK * (0.60 + 0.40 * cloth_tex[..., None])
    lip_red = np.clip((iv - 0.65) / 0.35, 0.0, 1.0) * 0.72
    in_col = in_col * (1.0 - lip_red[..., None]) + C_CRIMSON_DK * lip_red[..., None]
    albedo[m_mantle_in] = np.clip(in_col, 0.0, 1.0)[m_mantle_in]
    ao[m_mantle_in] = (0.40 + 0.25 * iv)[m_mantle_in]
    rough[m_mantle_in] = 0.86

    # ------------------------------------------------------------------
    # REGION 7: FRONT ARMS, PALMS & BROADER BLOOD-DIPPED CLAWS
    # ------------------------------------------------------------------
    m_arms = (U >= 0.49) & (U <= 0.99) & (V >= 0.290) & (V <= 0.430)
    av = np.clip((V - 0.295) / 0.125, 0.0, 1.0)
    arm_col = (
        C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.52
        + C_OCHRE_HI * mottle[..., None] * 0.82
        + C_OCHRE_MID * 0.18
    )
    joint_noise = np.clip(n_blotch * 1.6 - 0.35, 0.0, 1.0)
    elbow_blood = np.exp(-(((av - 0.48 + 0.08 * (n_med - 0.5)) / 0.10) ** 2)) * 0.68 * joint_noise
    wrist_blood = np.exp(-(((av - 0.88 + 0.06 * (n_med - 0.5)) / 0.10) ** 2)) * 0.48 * joint_noise
    arm_red = np.clip(np.maximum(elbow_blood, wrist_blood) + 0.30 * np.clip(n_blotch - 0.62, 0.0, 1.0), 0.0, 0.74)
    arm_col = arm_col * (1.0 - arm_red[..., None]) + C_CRIMSON * arm_red[..., None]
    albedo[m_arms] = np.clip(arm_col, 0.0, 1.0)[m_arms]
    ao[m_arms] = (0.84 - 0.16 * elbow_blood)[m_arms]
    rough[m_arms] = np.clip(0.70 + 0.10 * (n_med - 0.5), 0.54, 0.86)[m_arms]

    # 8 Broader Splayed Front Claws: bold mottled ochre-bone fingers dipped in dried crimson
    m_claws = (U >= 0.49) & (U <= 0.99) & (V >= 0.160) & (V < 0.290)
    cv = np.clip((V - 0.170) / 0.114, 0.0, 1.0)
    cl_col = C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.40 + C_OCHRE_HI * (0.60 + 0.40 * mottle[..., None])
    claw_blood = np.clip((cv - 0.42 + 0.20 * (n_blotch - 0.48) + 0.10 * grit) / 0.30, 0.0, 1.0)
    claw_tip_dk = np.clip((cv - 0.72 + 0.08 * (n_med - 0.5)) / 0.26, 0.0, 1.0)
    cl_col = cl_col * (1.0 - claw_blood[..., None]) + C_CRIMSON * claw_blood[..., None]
    cl_col = cl_col * (1.0 - 0.50 * claw_tip_dk[..., None]) + C_CRIMSON_DK * (0.50 * claw_tip_dk[..., None])
    albedo[m_claws] = np.clip(cl_col, 0.0, 1.0)[m_claws]
    ao[m_claws] = (0.78 + 0.18 * cv)[m_claws]
    rough[m_claws] = np.clip(0.68 - 0.22 * claw_blood + 0.06 * (n_fine - 0.5), 0.42, 0.80)[m_claws]
    height[m_claws] = (0.50 + 0.08 * np.sin(U * 380.0) * claw_blood + 0.08 * (n_fine - 0.5))[m_claws]

    # ------------------------------------------------------------------
    # REGION 8: HIND LEGS & BROADER CRIMSON-DIPPED HIND TOES
    # ------------------------------------------------------------------
    m_hind = (U >= 0.49) & (U <= 0.99) & (V >= 0.01) & (V <= 0.155)
    u_local_h = np.where(U < 0.74, (U - 0.50) / 0.23, (U - 0.75) / 0.23)
    h_col = C_OLIVE_GRIME * (1.0 - mottle[..., None]) * 0.60 + C_OCHRE_MID * (0.40 + 0.60 * mottle[..., None])
    is_htoe = (u_local_h > 0.60).astype(np.float32)
    htoe_v = ((V - 0.02) / 0.06) % 1.0
    h_blood = np.clip(
        is_htoe * np.clip((htoe_v - 0.34 + 0.14 * (n_med - 0.5)) / 0.42, 0.0, 1.0) * 0.90
        + (1.0 - is_htoe) * 0.35 * np.clip(n_blotch - 0.52, 0.0, 1.0),
        0.0,
        0.86,
    )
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
    normal_rgb = np.stack(
        [(nx * inv_len) * 0.5 + 0.5, (ny * inv_len) * 0.5 + 0.5, (nz * inv_len) * 0.5 + 0.5],
        axis=-1,
    )

    orm_rgb = np.stack(
        [np.clip(ao, 0.0, 1.0), np.clip(rough, 0.30, 0.94), np.clip(metal, 0.0, 1.0)],
        axis=-1,
    )

    albedo_path = TEX_DIR / "hushlurk_r3_albedo.png"
    orm_path = TEX_DIR / "hushlurk_r3_orm.png"
    normal_path = TEX_DIR / "hushlurk_r3_normal.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ==============================================================================
# 11. MATERIAL SETUP (M_Hushlurk_R3 — BaseColor + ORM + Occlusion + Normal)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_Hushlurk_R3")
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
# 12. EXACT 2D UV TRIANGLE-TRIANGLE INTERSECTION AUDIT & RECONCILED GLB METRICS
# ==============================================================================

def _tri_2d_strict_overlap(tri_a, tri_b, eps=1e-9):
    """
    Exact 2D Separating Axis Theorem (SAT) test for strict interior overlap
    between two 2D triangles: returns True iff interior(tri_a) ∩ interior(tri_b) != empty.
    Cleanly ignores shared vertices and shared edges on opposite sides while catching
    folded adjacent triangles, crossing edges, and full containment.
    """
    for src, dst in ((tri_a, tri_b), (tri_b, tri_a)):
        p0, p1, p2 = src[0], src[1], src[2]
        # Ensure outward normals relative to src's winding
        area2 = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
        sign = 1.0 if area2 >= 0.0 else -1.0
        for a, b in ((p0, p1), (p1, p2), (p2, p0)):
            # Outward normal for CCW triangle is (dy, -dx)
            nx = (b[1] - a[1]) * sign
            ny = -(b[0] - a[0]) * sign
            nlen = math.hypot(nx, ny)
            if nlen < 1e-14:
                continue
            inv = 1.0 / nlen
            nx *= inv
            ny *= inv
            d0 = (dst[0][0] - a[0]) * nx + (dst[0][1] - a[1]) * ny
            d1 = (dst[1][0] - a[0]) * nx + (dst[1][1] - a[1]) * ny
            d2 = (dst[2][0] - a[0]) * nx + (dst[2][1] - a[1]) * ny
            if min(d0, d1, d2) >= -eps:
                return False
    return True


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


def audit_reimported_glb(glb_path, sharp_edges_marked):
    """
    Freshly re-import hushlurk_r3_zerocross.glb and compute 100% reconciled raw +
    position-welded metrics, exact 2D UV triangle-triangle intersections, extras
    verification, and shared neon_preflight 12/12 checks.
    """
    import sys
    sys.path.insert(0, "/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/tools")
    import neon_preflight

    preflight = neon_preflight.audit_glb(str(glb_path), expected_model="seam_stalker", expected_assemblies=1)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    # Verify custom glTF extras survived export -> re-import
    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "seam_stalker", f"Missing/wrong model extra: {extras_model}"
    assert extras_study == "neon-round-3", f"Missing/wrong study extra: {extras_study}"

    # --- 1. Raw re-imported GLB metrics & UV extraction ---
    bm_raw = bmesh.new()
    bm_raw.from_mesh(mesh)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Missing UV layer on re-imported GLB"

    raw_gltf_vertices = len(bm_raw.verts)
    n_tris = len(bm_raw.faces)
    raw_components = _count_connected_components(bm_raw)

    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    oob_uvs = 0
    zero_area_uv_tris = 0

    for f in bm_raw.faces:
        assert len(f.loops) == 3, f"Non-triangle face ({len(f.loops)} verts) in GLB"
        pts = [(float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)) for l in f.loops]
        for (ux, uy) in pts:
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

    # Exact 2D UV triangle-triangle intersection test across ALL pairs
    tris_arr = np.array(uv_tris, dtype=np.float64)  # (N, 3, 2)
    bb_min = tris_arr.min(axis=1)  # (N, 2)
    bb_max = tris_arr.max(axis=1)  # (N, 2)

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
            if _tri_2d_strict_overlap(uv_tris[i], uv_tris[j], eps=1e-9):
                exact_uv_intersections += 1
                if len(overlap_examples) < 5:
                    overlap_examples.append((i, j, uv_tris[i], uv_tris[j]))

    # World-space bounding box from re-imported GLB
    world_coords = np.array([list(obj.matrix_world @ v.co) for v in bm_raw.verts], dtype=np.float64)
    bmin = world_coords.min(axis=0).tolist()
    bmax = world_coords.max(axis=0).tolist()
    dims = (world_coords.max(axis=0) - world_coords.min(axis=0)).tolist()

    # --- 2. Position-welded (1e-5) topological manifold & shell volume audit ---
    bmesh.ops.remove_doubles(bm_raw, verts=bm_raw.verts[:], dist=1e-5)
    bm_raw.verts.index_update()
    bm_raw.edges.index_update()
    bm_raw.faces.index_update()
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    position_welded_vertices = len(bm_raw.verts)
    position_welded_shells = _count_connected_components(bm_raw)
    non_manifold_edges = sum(1 for e in bm_raw.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm_raw.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_raw.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm_raw.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm_raw.verts if len(v.link_edges) == 0)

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

    bm_raw.free()

    # Strict Round-3 assertions
    assert non_manifold_edges == 0, f"Non-manifold edges found: {non_manifold_edges}"
    assert boundary_edges == 0, f"Boundary edges found: {boundary_edges}"
    assert degenerate_faces == 0, f"Degenerate faces found: {degenerate_faces}"
    assert inverted_shells == 0, f"Inverted shells found: {inverted_shells}"
    assert exact_uv_intersections == 0, (
        f"Exact UV intersections found: {exact_uv_intersections}; samples: {overlap_examples}"
    )
    assert zero_area_uv_tris == 0, f"Zero-area UV tris found: {zero_area_uv_tris}"
    assert oob_uvs == 0, f"OOB UVs found: {oob_uvs}"

    return {
        "asset": "hushlurk_r3_zerocross (seam_stalker)",
        "model": extras_model,
        "study": extras_study,
        "root_node_name": preflight["root_node_name"],
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "alpha_modes": preflight["alpha_modes"],
        "uv_layers": len(mesh.uv_layers),
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "file_size_bytes": preflight["file_size_bytes"],
        "source_measured_from": "reimported_hushlurk_r3_zerocross.glb",
        "triangles": n_tris,
        "raw_gltf_vertices": preflight["raw_vertices"],
        "reimported_blender_vertices": raw_gltf_vertices,
        "position_welded_vertices": position_welded_vertices,
        "raw_components": raw_components,
        "position_welded_shells": position_welded_shells,
        "contact_assemblies": preflight["assemblies"]["contact_components"],
        "max_shell_gap_mm": 0.0 if preflight["assemblies"]["contact_components"] == 1 else None,
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "sharp_angle_threshold_deg": SHARP_ANGLE_DEG,
        "sharp_edges_marked": sharp_edges_marked,
        "normals": preflight["normals"],
        "self_intersections": preflight["self_intersections"],
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "preflight_checks": preflight["checks"],
        "preflight_all_passed": preflight["all_passed"],
        "spec_verification": {
            "teeth_count": 17,
            "teeth_interval": "1/18th (k=1..17)",
            "mouth_neutral_half_gap_ratio": 1.16,
            "mouth_throat_depth_ratio": -4.10,
            "mouth_tooth_base_ratio": 1.30,
            "mouth_tooth_tip_ratio": 2.45,
            "eye_halo_to_core_ratio": round(EYE_HALO_R / EYE_CORE_R, 4),
            "eye_left_ru": list(EYE_LEFT_RU),
            "eye_right_ru": list(EYE_RIGHT_RU),
            "eye_vertical_stagger_u": round(EYE_LEFT_RU[1] - EYE_RIGHT_RU[1], 4),
        },
        "comparison_vs_r2_normals_fixed": {
            "r2_triangles": 1362,
            "r2_same_shell_non_adj": 38,
            "r2_same_shell_shared1v": 10,
            "r3_triangles": n_tris,
            "r3_same_shell_non_adj": preflight["self_intersections"]["same_shell_non_adj"],
            "r3_same_shell_shared1v": preflight["self_intersections"]["same_shell_shared1v"],
        },
    }


# ==============================================================================
# 13. RE-IMPORT GLB & RENDER 2x2 DIAGNOSTIC SHEET (Khronos PBR Neutral)
# ==============================================================================

def render_preview_sheet(glb_path, out_png_path, head_target):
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

    add_light("Key", (2.0, -2.5, 2.2), (0.0, 0.0, 0.45), 145.0, size=1.4, color=(1.0, 0.97, 0.93))
    add_light("Fill", (-2.2, -1.6, 1.3), (0.0, 0.0, 0.45), 65.0, size=2.0, color=(0.90, 0.94, 1.0))
    add_light("Rim", (0.2, 2.4, 2.0), (0.0, 0.0, 0.45), 95.0, size=1.6, color=(1.0, 0.98, 0.96))

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        # 1. Matched Gallery 17 elevated 3/4 view
        ("gallery17", (0.42, -1.78, 0.88), (0.02, -0.02, 0.45), 50.0, "Matched Gallery 17 View (R3 Zero-Cross)"),
        # 2. Face Close-up: 17 irregular teeth, deep recessed throat, staggered pinhole eyes
        (
            "face_cu",
            tuple(head_target + HEAD_FRONT * 0.88 + HEAD_RIGHT * 0.08 + HEAD_UP * 0.02),
            tuple(head_target),
            58.0,
            "Face Close-Up (17 Teeth / Deep Throat / Staggered Eyes)",
        ),
        # 3. Front-Right 3/4 showing deeper crouch & broader claws
        ("front_r34", (1.55, -1.05, 0.82), (0.04, 0.00, 0.44), 48.0, "Front-Right 3/4 (Deeper Crouch & Broad Claws)"),
        # 4. Back-Left 3/4 showing low ragged mantle & hind claws
        ("back_l34", (-1.55, -1.15, 0.78), (-0.08, -0.04, 0.42), 48.0, "Back-Left 3/4 (Mantle & Hind Legs)"),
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
    print("[1/5] Building Round-3 zero-crossing watertight Hushlurk geometry...")
    obj, norm_head_center, sharp_edges = build_hushlurk_r3_mesh()

    print("[2/5] Generating painterly 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path = generate_pbr_textures()

    print("[3/5] Assigning M_Hushlurk_R3 and saving hushlurk_r3_zerocross.blend (packed)...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path)
    blend_path = OUT_DIR / "hushlurk_r3_zerocross.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    print("[4/5] Exporting glTF 2.0 binary (hushlurk_r3_zerocross.glb, export_extras=True)...")
    glb_path = OUT_DIR / "hushlurk_r3_zerocross.glb"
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

    print("[5/5] Re-importing hushlurk_r3_zerocross.glb for reconciled 12/12 audit + Cycles preview...")
    metrics = audit_reimported_glb(glb_path, sharp_edges)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print("Reconciled GLB Metrics:", json.dumps(metrics, indent=2))

    preview_path = OUT_DIR / "preview_check.png"
    render_preview_sheet(glb_path, preview_path, norm_head_center)
    print("Done! All Round-3 zero-crossing deliverables written to:", OUT_DIR)


if __name__ == "__main__":
    main()
