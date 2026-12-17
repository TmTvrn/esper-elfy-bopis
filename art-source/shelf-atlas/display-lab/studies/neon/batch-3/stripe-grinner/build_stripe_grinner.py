#!/usr/bin/env python3
"""
Neon Batch-3 Production Build Script: Skewshade (`stripe_grinner`)
Branch: neon/wonder-pilot

Honors the Save Sparky Gallery plate (`casting/refs/stripe_grinner.jpg`) and matches
exact original bbox & facing from `/tmp/stripe_grinner_original.blend`:
  - Unit height Z = 1.000 m, dims ~ [0.65, 0.55, 1.000] m, origin (0, 0, 0), Z_min = 0.000
  - Razor-sharp ~90-deg bent hunchback spine & solid angular faceted limbs (3-clawed hands,
    zigzag grounded stilt-feet)
  - Dimensional sculpted angular shield/dagger mask face with deep smoky hollow eye sockets,
    asymmetrical bulging bone-parchment eyeballs, and wicked jagged toothed grin
  - Crisp UV-aligned painted weathered bone-parchment (#D8D1BE) & matte charcoal-ink
    (#1A1B1E) German Expressionist woodcut stripes (ZERO jagged vertex-color zigzags)
  - 1 shared PBR material (`M_StripeGrinner_B3`), 3 x 1024x1024 embedded PNGs
    (baseColor, ORM metallicRoughness+occlusion, normal)
  - Target 1,800-3,000 clean unique manifold triangles (-84%+ vs 15,874 raw original)
  - Zero-defect gates verified on fresh GLB re-import + raw glTF binary parse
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
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter

# ---------------------------------------------------------------------------
# Constants & Paths
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

REPO_ROOT = SCRIPT_DIR.parents[6]  # .../esper-elfy-bopis

ASSET_NAME = "stripe_grinner_b3"
MODEL_ID = "stripe_grinner"
STUDY_ID = "neon-batch-3"
MATERIAL_NAME = "M_StripeGrinner_B3"
TEX_SIZE = 1024

ORIG_RAW_TRIS = 15874
ORIG_UNIQUE_TRIS = 7937
ORIG_SHELLS = 15
ORIG_BBOX_SIZE = [0.64992, 0.54574, 1.0]

# UV Atlas Layout (all regions strictly disjoint with >= 14 px gutters!)
UV_FACE = (0.020, 0.540, 0.435, 0.975)         # Mask front face (~425x445 px)
UV_HEAD_BACK = (0.460, 0.765, 0.980, 0.975)    # Head crown, side cheeks & rear cranium
UV_EYE_L_FRONT = (0.465, 0.555, 0.605, 0.735)  # Larger eye front hemisphere (polar)
UV_EYE_R_FRONT = (0.625, 0.555, 0.765, 0.735)  # Smaller eye front hemisphere (polar)
UV_EYE_L_BACK = (0.790, 0.655, 0.875, 0.735)   # Eye rear caps
UV_EYE_R_BACK = (0.895, 0.655, 0.980, 0.735)
UV_HEAD_CAP = (0.790, 0.555, 0.980, 0.635)     # Head rear closing cap

UV_SPINE = (0.020, 0.285, 0.475, 0.515)        # Bent 90-deg hunchback spine/torso/neck
UV_LEG_L = (0.500, 0.285, 0.730, 0.515)        # Far (+Y) zigzag leg
UV_LEG_R = (0.750, 0.285, 0.980, 0.515)        # Near (-Y) zigzag leg

UV_ARM_L = (0.020, 0.025, 0.240, 0.260)        # Far (+Y) angular arm + palm
UV_ARM_R = (0.260, 0.025, 0.480, 0.260)        # Near (-Y) angular arm + palm

# 6 crooked claws in a 3x2 disjoint grid inside (0.500..0.825, 0.025..0.260)
UV_CLAWS = [
    (0.500, 0.150, 0.595, 0.255),
    (0.615, 0.150, 0.710, 0.255),
    (0.730, 0.150, 0.825, 0.255),
    (0.500, 0.025, 0.595, 0.130),
    (0.615, 0.025, 0.710, 0.130),
    (0.730, 0.025, 0.825, 0.130),
]

# Cap allocator region inside (0.845..0.980, 0.025..0.260)
CAP_ATLAS_BOX = (0.845, 0.025, 0.980, 0.260)


class CapUVAllocator:
    """Packs end-cap UV polygons into strictly disjoint mini-cells inside CAP_ATLAS_BOX."""

    def __init__(self, box=CAP_ATLAS_BOX, cols=4, rows=6, pad=0.004):
        self.u0, self.v0, self.u1, self.v1 = box
        self.cols = cols
        self.rows = rows
        self.pad = pad
        self.idx = 0
        self.allocated = []

    def next_rect(self, tag="dark"):
        assert self.idx < self.cols * self.rows, "CapUVAllocator out of slots!"
        c = self.idx % self.cols
        r = self.idx // self.cols
        self.idx += 1
        cw = (self.u1 - self.u0) / self.cols
        ch = (self.v1 - self.v0) / self.rows
        ru0 = self.u0 + c * cw + self.pad
        ru1 = self.u0 + (c + 1) * cw - self.pad
        rv0 = self.v0 + r * ch + self.pad
        rv1 = self.v0 + (r + 1) * ch - self.pad
        rect = (ru0, rv0, ru1, rv1)
        self.allocated.append((rect, tag))
        return rect


# ---------------------------------------------------------------------------
# Geometry Helpers (Strict Closed Watertight Manifold + Non-Overlapping UVs)
# ---------------------------------------------------------------------------
def _orthonormal_frame(tangent, up_hint=Vector((0.0, 1.0, 0.0))):
    t = tangent.normalized()
    if abs(t.dot(up_hint.normalized())) > 0.92:
        up_hint = Vector((1.0, 0.0, 0.0)) if abs(t.x) < 0.8 else Vector((0.0, 0.0, 1.0))
    b = up_hint.cross(t).normalized()
    n = t.cross(b).normalized()
    return t, n, b


def _ensure_shell_outward(faces):
    """Ensure a closed triangulated shell has strictly positive signed volume."""
    vol = 0.0
    for f in faces:
        v0, v1, v2 = f.verts[0].co, f.verts[1].co, f.verts[2].co
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        for f in faces:
            f.normal_flip()
        return -vol
    return vol


def add_lofted_prism(
    bm,
    uv_layer,
    rings,
    uv_rect,
    cap_alloc,
    v_coords=None,
    cap_start_tag="dark",
    cap_end_tag="dark",
    cap_extrude=0.002,
):
    """
    Create a closed watertight triangulated loft from `rings` (list of R rings,
    each having N Vector points in consistent cyclic order).
    """
    R = len(rings)
    N = len(rings[0])
    assert R >= 2 and N >= 3

    if v_coords is None:
        centers = [sum(ring, Vector((0, 0, 0))) / N for ring in rings]
        dists = [0.0]
        for i in range(1, R):
            dists.append(dists[-1] + (centers[i] - centers[i - 1]).length)
        tot = max(dists[-1], 1e-6)
        v_coords = [d / tot for d in dists]

    u0, v0, u1, v1 = uv_rect
    du = u1 - u0
    dv = v1 - v0

    bm_rings = [[bm.verts.new(p) for p in ring] for ring in rings]
    shell_faces = []

    for r in range(R - 1):
        va = v0 + v_coords[r] * dv
        vb = v0 + v_coords[r + 1] * dv
        for i in range(N):
            inext = (i + 1) % N
            ua = u0 + (i / N) * du
            ub = u0 + ((i + 1) / N) * du

            p00 = bm_rings[r][i]
            p01 = bm_rings[r][inext]
            p11 = bm_rings[r + 1][inext]
            p10 = bm_rings[r + 1][i]

            f1 = bm.faces.new((p00, p01, p11))
            f1.loops[0][uv_layer].uv = (ua, va)
            f1.loops[1][uv_layer].uv = (ub, va)
            f1.loops[2][uv_layer].uv = (ub, vb)
            shell_faces.append(f1)

            f2 = bm.faces.new((p00, p11, p10))
            f2.loops[0][uv_layer].uv = (ua, va)
            f2.loops[1][uv_layer].uv = (ub, vb)
            f2.loops[2][uv_layer].uv = (ua, vb)
            shell_faces.append(f2)

    def build_cap(ring_verts, flip_winding, extrude_vec, tag):
        cu0, cv0, cu1, cv1 = cap_alloc.next_rect(tag)
        uc = 0.5 * (cu0 + cu1)
        vc = 0.5 * (cv0 + cv1)
        ur = 0.45 * (cu1 - cu0)
        vr = 0.45 * (cv1 - cv0)

        center_co = sum((v.co for v in ring_verts), Vector((0, 0, 0))) / N + extrude_vec
        vc_bm = bm.verts.new(center_co)

        for i in range(N):
            inext = (i + 1) % N
            a0 = 2.0 * math.pi * (i / N)
            a1 = 2.0 * math.pi * ((i + 1) / N)
            uv_a = (uc + ur * math.cos(a0), vc + vr * math.sin(a0))
            uv_b = (uc + ur * math.cos(a1), vc + vr * math.sin(a1))
            if flip_winding:
                f = bm.faces.new((vc_bm, ring_verts[inext], ring_verts[i]))
                f.loops[0][uv_layer].uv = (uc, vc)
                f.loops[1][uv_layer].uv = uv_b
                f.loops[2][uv_layer].uv = uv_a
            else:
                f = bm.faces.new((vc_bm, ring_verts[i], ring_verts[inext]))
                f.loops[0][uv_layer].uv = (uc, vc)
                f.loops[1][uv_layer].uv = uv_a
                f.loops[2][uv_layer].uv = uv_b
            shell_faces.append(f)

    c0 = sum((v.co for v in bm_rings[0]), Vector((0, 0, 0))) / N
    c1 = sum((v.co for v in bm_rings[1]), Vector((0, 0, 0))) / N
    d_start = (c0 - c1).normalized() * cap_extrude if cap_extrude > 0 else Vector((0, 0, 0))

    c_last = sum((v.co for v in bm_rings[-1]), Vector((0, 0, 0))) / N
    c_prev = sum((v.co for v in bm_rings[-2]), Vector((0, 0, 0))) / N
    d_end = (c_last - c_prev).normalized() * cap_extrude if cap_extrude > 0 else Vector((0, 0, 0))

    build_cap(bm_rings[0], True, d_start, cap_start_tag)
    build_cap(bm_rings[-1], False, d_end, cap_end_tag)

    _ensure_shell_outward(shell_faces)
    return shell_faces


def make_faceted_ring(center, normal, binormal, rx, ry, sides=6, phase=0.0, ridge_boost=None, custom_angles=None):
    """Generate an N-sided angular shadow-puppet cross-section ring around `center`."""
    pts = []
    if custom_angles is not None:
        angles = [math.radians(a) for a in custom_angles]
    else:
        angles = [phase + 2.0 * math.pi * (i / sides) for i in range(sides)]
    for i, ang in enumerate(angles):
        ca = math.cos(ang)
        sa = math.sin(ang)
        sx, sy = rx, ry
        if ridge_boost and i in ridge_boost:
            bx, by = ridge_boost[i]
            sx *= bx
            sy *= by
        pts.append(center + normal * (ca * sx) + binormal * (sa * sy))
    return pts


def build_chain_rings(
    joints,
    sides=6,
    phase=0.0,
    up_hint=Vector((0.0, 1.0, 0.0)),
    flat_end_z=None,
    custom_angles=None,
    parallel_transport=False,
):
    """Build mitered angular rings along a polyline of joints."""
    rings = []
    n_j = len(joints)
    prev_t = None
    prev_n = None
    for k, (pos, rx, ry, rb) in enumerate(joints):
        if k == 0:
            tang = (joints[1][0] - pos).normalized()
        elif k == n_j - 1:
            tang = (pos - joints[k - 1][0]).normalized()
        else:
            t_in = (pos - joints[k - 1][0]).normalized()
            t_out = (joints[k + 1][0] - pos).normalized()
            tang = t_in + t_out
            if tang.length < 1e-5:
                tang = t_out
            else:
                tang.normalize()
        if parallel_transport and prev_t is not None:
            rot = prev_t.rotation_difference(tang)
            n_vec = (rot @ prev_n).normalized()
            b_vec = n_vec.cross(tang).normalized()
            n_vec = tang.cross(b_vec).normalized()
        else:
            _, n_vec, b_vec = _orthonormal_frame(tang, up_hint=up_hint)
        prev_t, prev_n = tang, n_vec
        ring = make_faceted_ring(
            pos, n_vec, b_vec, rx, ry,
            sides=sides, phase=phase, ridge_boost=rb, custom_angles=custom_angles,
        )
        if flat_end_z is not None and k == n_j - 1:
            ring = [Vector((p.x, p.y, flat_end_z)) for p in ring]
        rings.append(ring)
    return rings


# ---------------------------------------------------------------------------
# 1. Razor-Sharp ~90-Degree Bent Hunchback Spine / Torso / Pelvis / Neck
# ---------------------------------------------------------------------------
def build_spine(bm, uv_layer, cap_alloc):
    """
    Iconic razor-sharp ~90-degree bent hunchback shadow-puppet spine matching
    `casting/refs/stripe_grinner.jpg`:
      - Steep angular back rising from a sharp faceted pelvis/hip wedge
      - Single crisp triangular ~90-deg origami hunch apex at Z = 1.000
      - Sharp downward-forward shoulder bridge & solid angular neck merging seamlessly
        into the rear cranium of the mask head
      - 8-sided chamfered-diamond origami cross-section with prominent dorsal spine ridge
    """
    spine_spec = [
        # (pos, rx_depth, ry_halfwidth, dorsal_boost)
        (Vector((-0.188, 0.000, 0.555)), 0.030, 0.068, {4: (1.20, 1.0)}),  # Pelvis tailbone base
        (Vector((-0.206, 0.000, 0.625)), 0.044, 0.090, {4: (1.26, 1.0)}),  # Sharp angular hip wedge!
        (Vector((-0.244, 0.000, 0.725)), 0.056, 0.096, {4: (1.32, 1.0)}),  # Crisp outer hip-back kink
        (Vector((-0.205, 0.000, 0.855)), 0.058, 0.094, {4: (1.24, 1.0)}),  # Straight steep upper back rise
        (Vector((-0.132, 0.000, 0.968)), 0.064, 0.088, {4: (1.45, 1.0)}),  # RAZOR-SHARP ~90-DEG HUNCH APEX!
        (Vector((-0.022, 0.003, 0.922)), 0.056, 0.086, {4: (1.18, 1.0)}),  # Sharp ~90-deg forward downward plane
        (Vector(( 0.056, 0.024, 0.876)), 0.046, 0.064, {4: (1.14, 1.0)}),  # Shoulder-to-neck drop (tucked behind brow)
        (Vector(( 0.096, 0.048, 0.824)), 0.036, 0.044, {4: (1.10, 1.0)}),  # Angular neck entering rear cranium
        (Vector(( 0.118, 0.072, 0.764)), 0.028, 0.032, {4: (1.06, 1.0)}),  # Deeply anchored inside rear cranium
    ]

    # 8-sided angular origami cross-section:
    # i=0: ventral chest keel (+n), i=1,2,3: +Y flanks, i=4: RAZOR DORSAL RIDGE (-n), i=5,6,7: -Y flanks
    angles_deg = [0, 38, 92, 146, 180, 214, 268, 322]
    rings = []
    for k, (pos, rx, ry, rb) in enumerate(spine_spec):
        if k == 0:
            tang = (spine_spec[1][0] - pos).normalized()
        elif k == len(spine_spec) - 1:
            tang = (pos - spine_spec[k - 1][0]).normalized()
        else:
            t_in = (pos - spine_spec[k - 1][0]).normalized()
            t_out = (spine_spec[k + 1][0] - pos).normalized()
            tang = (t_in + t_out).normalized()

        b_vec = Vector((0.0, 1.0, 0.0))
        n_vec = tang.cross(b_vec).normalized()
        if k <= 4 and n_vec.x < 0:
            n_vec = -n_vec
        if k >= 5 and n_vec.z > 0:
            n_vec = -n_vec

        ring = []
        for i, adeg in enumerate(angles_deg):
            ang = math.radians(adeg)
            ca, sa = math.cos(ang), math.sin(ang)
            sx, sy = rx, ry
            if rb and i in rb:
                sx *= rb[i][0]
                sy *= rb[i][1]
            # Hollow ventral keel slightly to deepen the dramatic under-arch!
            if i == 0:
                sx *= 0.72
            elif i in (1, 7):
                sx *= 0.86
            pt = pos + n_vec * (ca * sx) + b_vec * (sa * sy)
            ring.append(pt)
        rings.append(ring)

    # Pin the razor-sharp ~90-degree origami apex peak cleanly at Z = 1.000!
    rings[4][4] = Vector((-0.140, 0.000, 1.000))
    rings[4][3] = Vector((-0.132, +0.048, 0.986))
    rings[4][5] = Vector((-0.132, -0.048, 0.986))

    return add_lofted_prism(
        bm, uv_layer, rings, UV_SPINE, cap_alloc,
        cap_start_tag="dark", cap_end_tag="dark", cap_extrude=0.004,
    )


# ---------------------------------------------------------------------------
# 2. Sculpted 3D Angular Mask Head + Bulging Asymmetrical Eyeballs
# ---------------------------------------------------------------------------
def _mask_half_width(tz):
    """
    Crisp faceted kite-shield / dagger-wedge mask profile matching `stripe_grinner.jpg`:
      - Flat horizontal angular crown at tz = +1.0
      - Sharp angular temple/cheekbone corner around tz = +0.18
      - Razor-straight dagger taper down to sharp pointed chin at tz = -1.0
    """
    if tz >= 0.22:
        # Flat-topped angular brow slightly wider at upper temples than cheekbones
        t = (tz - 0.22) / 0.78
        return 0.092 * (1.0 - 0.05 * t)
    else:
        # Razor-straight dramatic dagger-jaw taper down to sharp chin!
        t = (tz + 1.0) / 1.22  # 0 at chin, 1 at cheekbone corner
        return 0.0075 + 0.0845 * (t ** 1.04)


# NOTE on local head axes:
#   front = (+0.44, -0.89, -0.10), back (+hy) = -front = (-0.44, +0.89, +0.10), up (+hz) ~ +Z
#   right (+hx) = up x back ~ (-0.89, -0.44, 0) => +hx points toward VIEWER'S LEFT (spine side)!
#   -hx points toward VIEWER'S RIGHT (outer/far side)!
# In stripe_grinner.jpg (mirrored to match original facing), the LARGER manic eye is on the
# SPINE side (viewer's LEFT -> +hx!), and the SMALLER eye is on the OUTER side (viewer's RIGHT -> -hx!).
EYE_BIG_LOCAL = (+0.028, 0.032, 0.0335)   # (hx, hz, radius) - Larger bulging eye (viewer LEFT / spine side)
EYE_SML_LOCAL = (-0.033, 0.020, 0.0260)   # (hx, hz, radius) - Smaller bulging eye (viewer RIGHT / outer side)


def _head_transform():
    """
    World transform for the sculpted angular mask head:
    Matches `/tmp/stripe_grinner_original.blend` exact facing & eerie forward-down gaze!
    """
    origin = Vector((0.154, 0.004, 0.692))
    front = Vector((0.44, -0.89, -0.10)).normalized()
    up_world = Vector((0.06, 0.03, 1.0)).normalized()
    back = -front
    right = up_world.cross(back).normalized()  # +hx (viewer's left / spine side)
    up = back.cross(right).normalized()        # +hz (crown up)

    return Matrix((
        (right.x, back.x, up.x, origin.x),
        (right.y, back.y, up.y, origin.y),
        (right.z, back.z, up.z, origin.z),
        (0.0,     0.0,    0.0,  1.0),
    ))


def build_sculpted_head_and_eyes(bm, uv_layer, cap_alloc):
    """
    Build:
      1) Closed watertight 3D sculpted angular dagger-shield mask head (12x14 front grid
         for crisp eye-socket concavities, sharp brow/nasal ridge, angular cheek planes,
         and deep sculpted cranium wedge flowing cleanly into the hunched neck).
      2) Two 3D sculpted smooth bulging asymmetrical bone-parchment eyeballs (18x5 rings).
    """
    M = _head_transform()

    HZ_BOT = -0.194   # Sharp pointed dagger chin
    HZ_TOP = +0.146   # Flat angular crown

    NX = 12  # 12 quads across -> 13 verts
    NZ = 14  # 14 quads tall -> 15 rows

    def face_point_local(tx, tz):
        hz = 0.5 * (HZ_BOT + HZ_TOP) + 0.5 * (HZ_TOP - HZ_BOT) * tz
        hw = _mask_half_width(tz)
        hx = tx * hw

        # Sculptural 3D relief:
        # 1. Crisp angular central nasal/brow keel projecting proudly forward (-hy)
        ridge = -0.022 * (1.0 - abs(tx) ** 1.15)
        # 2. Gentle brow forward overhang + dagger-chin forward jut
        vert_curve = -0.008 * math.cos(0.5 * math.pi * tz) - 0.009 * max(0.0, -tz - 0.35)
        # 3. Crisp outer temple/cheek bevel sweeping backward
        edge_bevel = 0.012 * (tx ** 4) + 0.007 * max(0.0, tz - 0.72) ** 2

        # 4. Deeply sculpted concave eye sockets cradling the bulging eyeballs!
        sock_depth = 0.0
        for ex, ez, er in (EYE_BIG_LOCAL, EYE_SML_LOCAL):
            dx = (hx - ex) / (er * 1.16)
            dz = (hz - ez) / (er * 1.26)
            d2 = dx * dx + dz * dz
            if d2 < 1.0:
                sock_depth += 0.024 * ((1.0 - d2) ** 1.35)

        # 5. Subtle sculpted recessed jaw/grin shadow trough
        # Note: +hx is viewer's LEFT (spine side), -hx is viewer's RIGHT (outer side).
        # Slant the wicked smirk slightly upward toward the spine-side cheek (+hx)!
        grin_z = -0.088 + 0.36 * hx
        dg = abs(hz - grin_z) / 0.020
        if dg < 1.0 and abs(tx) < 0.80 and tz < -0.10:
            sock_depth += 0.006 * (1.0 - dg) * (1.0 - (tx / 0.80) ** 2)

        hy = ridge + vert_curve + edge_bevel + sock_depth
        return Vector((hx, hy, hz))

    def face_uv(tx, tz):
        """
        Monotone non-overlapping planar UV inside UV_FACE.
        Map nu so that viewer's LEFT (+hx) is on the LEFT of the texture image (nu=0)
        and viewer's RIGHT (-hx) is on the RIGHT (nu=1) — intuitive painting coordinates!
        """
        u0, v0, u1, v1 = UV_FACE
        hw = _mask_half_width(tz)
        hx = tx * hw
        # nu increases as hx decreases (viewer left -> viewer right)
        nu = 0.5 - hx / 0.200
        nv = 0.5 * (tz + 1.0)
        return (u0 + nu * (u1 - u0), v0 + nv * (v1 - v0))

    grid_v = []
    grid_uv = []
    for iz in range(NZ + 1):
        tz = -1.0 + 2.0 * (iz / NZ)
        row_v = []
        row_uv = []
        for ix in range(NX + 1):
            tx = -1.0 + 2.0 * (ix / NX)
            p_loc = face_point_local(tx, tz)
            row_v.append(bm.verts.new(M @ p_loc))
            row_uv.append(face_uv(tx, tz))
        grid_v.append(row_v)
        grid_uv.append(row_uv)

    head_faces = []
    for iz in range(NZ):
        for ix in range(NX):
            v00 = grid_v[iz][ix]
            v10 = grid_v[iz][ix + 1]
            v11 = grid_v[iz + 1][ix + 1]
            v01 = grid_v[iz + 1][ix]

            uv00 = grid_uv[iz][ix]
            uv10 = grid_uv[iz][ix + 1]
            uv11 = grid_uv[iz + 1][ix + 1]
            uv01 = grid_uv[iz + 1][ix]

            f1 = bm.faces.new((v00, v10, v11))
            f1.loops[0][uv_layer].uv = uv00
            f1.loops[1][uv_layer].uv = uv10
            f1.loops[2][uv_layer].uv = uv11
            head_faces.append(f1)

            f2 = bm.faces.new((v00, v11, v01))
            f2.loops[0][uv_layer].uv = uv00
            f2.loops[1][uv_layer].uv = uv11
            f2.loops[2][uv_layer].uv = uv01
            head_faces.append(f2)

    # Perimeter loop of front face
    perim_front = []
    perim_tx_tz = []
    for ix in range(0, NX + 1):
        perim_front.append(grid_v[0][ix])
        perim_tx_tz.append((-1.0 + 2.0 * (ix / NX), -1.0))
    for iz in range(1, NZ + 1):
        perim_front.append(grid_v[iz][NX])
        perim_tx_tz.append((+1.0, -1.0 + 2.0 * (iz / NZ)))
    for ix in range(NX - 1, -1, -1):
        perim_front.append(grid_v[NZ][ix])
        perim_tx_tz.append((-1.0 + 2.0 * (ix / NX), +1.0))
    for iz in range(NZ - 1, 0, -1):
        perim_front.append(grid_v[iz][0])
        perim_tx_tz.append((-1.0, -1.0 + 2.0 * (iz / NZ)))

    P = len(perim_front)

    # Extrude deep sculptural angular cranium wedge seamlessly sweeping into the hunched neck!
    back_specs = [
        # (depth_hy, scale_x, scale_z, z_top_shift, z_bot_shift)
        (0.016, 1.02, 1.00, +0.002, +0.005),  # Crisp mask rim bevel
        (0.068, 0.80, 0.84, +0.024, +0.058),  # Swept angular cheek/crown side facets
        (0.122, 0.42, 0.46, +0.020, +0.122),  # Tapered rear cranium merging cleanly into neck!
    ]

    back_rings = [perim_front]
    for hy_add, sx, sz, z_top_shift, z_bot_shift in back_specs:
        ring = []
        for tx, tz in perim_tx_tz:
            p0 = face_point_local(tx, tz)
            t_up = 0.5 * (tz + 1.0)
            z_shift = z_bot_shift * (1.0 - t_up) + z_top_shift * t_up
            hx_new = p0.x * sx
            hz_new = p0.z * sz + z_shift
            hy_new = max(p0.y, 0.005) + hy_add * (0.62 + 0.38 * t_up)
            ring.append(bm.verts.new(M @ Vector((hx_new, hy_new, hz_new))))
        back_rings.append(ring)

    bu0, bv0, bu1, bv1 = UV_HEAD_BACK
    bdu = bu1 - bu0
    bdv = bv1 - bv0
    R_b = len(back_rings)
    for r in range(R_b - 1):
        va = bv0 + (r / (R_b - 1)) * bdv
        vb = bv0 + ((r + 1) / (R_b - 1)) * bdv
        for i in range(P):
            inext = (i + 1) % P
            ua = bu0 + (i / P) * bdu
            ub = bu0 + ((i + 1) / P) * bdu
            p00 = back_rings[r][i]
            p01 = back_rings[r][inext]
            p11 = back_rings[r + 1][inext]
            p10 = back_rings[r + 1][i]

            f1 = bm.faces.new((p00, p11, p01))
            f1.loops[0][uv_layer].uv = (ua, va)
            f1.loops[1][uv_layer].uv = (ub, vb)
            f1.loops[2][uv_layer].uv = (ub, va)
            head_faces.append(f1)

            f2 = bm.faces.new((p00, p10, p11))
            f2.loops[0][uv_layer].uv = (ua, va)
            f2.loops[1][uv_layer].uv = (ua, vb)
            f2.loops[2][uv_layer].uv = (ub, vb)
            head_faces.append(f2)

    cu0, cv0, cu1, cv1 = UV_HEAD_CAP
    cuc, cvc = 0.5 * (cu0 + cu1), 0.5 * (cv0 + cv1)
    cur, cvr = 0.44 * (cu1 - cu0), 0.44 * (cv1 - cv0)
    last_ring = back_rings[-1]
    rear_center_loc = Vector((0.0, 0.142, 0.068))
    vc_rear = bm.verts.new(M @ rear_center_loc)
    for i in range(P):
        inext = (i + 1) % P
        a0 = 2.0 * math.pi * (i / P)
        a1 = 2.0 * math.pi * ((i + 1) / P)
        f = bm.faces.new((vc_rear, last_ring[inext], last_ring[i]))
        f.loops[0][uv_layer].uv = (cuc, cvc)
        f.loops[1][uv_layer].uv = (cuc + cur * math.cos(a1), cvc + cvr * math.sin(a1))
        f.loops[2][uv_layer].uv = (cuc + cur * math.cos(a0), cvc + cvr * math.sin(a0))
        head_faces.append(f)

    _ensure_shell_outward(head_faces)

    # ------------------------------------------------------------------
    # Two Smooth Sculpted 3D Bulging Asymmetrical Eyeballs (18x5 rings!)
    # ------------------------------------------------------------------
    def add_eyeball(eye_spec, uv_front_rect, uv_back_rect, n_seg=18, n_lat=5):
        ex, ez, er = eye_spec
        # Embedded cleanly inside the sculpted concave socket while bulging expressively forward!
        ey = -0.002
        center_loc = Vector((ex, ey, ez))
        rx_e, ry_e, rz_e = er * 0.96, er * 0.88, er * 1.12

        v_front_pole = bm.verts.new(M @ (center_loc + Vector((0.0, -ry_e, 0.0))))
        v_back_pole = bm.verts.new(M @ (center_loc + Vector((0.0, +ry_e, 0.0))))

        lat_rings = []
        total_rings = 2 * n_lat - 1
        for lr in range(1, total_rings + 1):
            phi = math.pi * (lr / (2 * n_lat))
            sp = math.sin(phi)
            cp = math.cos(phi)
            ring = []
            for s in range(n_seg):
                th = 2.0 * math.pi * (s / n_seg)
                pt = center_loc + Vector((
                    rx_e * sp * math.cos(th),
                    -ry_e * cp,
                    rz_e * sp * math.sin(th),
                ))
                ring.append(bm.verts.new(M @ pt))
            lat_rings.append((phi, ring))

        eye_faces = []

        def polar_uv(rect, frac_r, theta):
            ru0, rv0, ru1, rv1 = rect
            uc = 0.5 * (ru0 + ru1)
            vc = 0.5 * (rv0 + rv1)
            rr_u = 0.46 * (ru1 - ru0) * frac_r
            rr_v = 0.46 * (rv1 - rv0) * frac_r
            return (uc + rr_u * math.cos(theta), vc + rr_v * math.sin(theta))

        f_uc = 0.5 * (uv_front_rect[0] + uv_front_rect[2])
        f_vc = 0.5 * (uv_front_rect[1] + uv_front_rect[3])
        r0 = lat_rings[0][1]
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            th0 = 2.0 * math.pi * (s / n_seg)
            th1 = 2.0 * math.pi * ((s + 1) / n_seg)
            f = bm.faces.new((v_front_pole, r0[s], r0[sn]))
            f.loops[0][uv_layer].uv = (f_uc, f_vc)
            f.loops[1][uv_layer].uv = polar_uv(uv_front_rect, 1.0 / n_lat, th0)
            f.loops[2][uv_layer].uv = polar_uv(uv_front_rect, 1.0 / n_lat, th1)
            eye_faces.append(f)

        for lr in range(0, n_lat - 1):
            ra = lat_rings[lr][1]
            rb = lat_rings[lr + 1][1]
            fa = (lr + 1) / n_lat
            fb = (lr + 2) / n_lat
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                th0 = 2.0 * math.pi * (s / n_seg)
                th1 = 2.0 * math.pi * ((s + 1) / n_seg)
                uv00 = polar_uv(uv_front_rect, fa, th0)
                uv10 = polar_uv(uv_front_rect, fa, th1)
                uv11 = polar_uv(uv_front_rect, fb, th1)
                uv01 = polar_uv(uv_front_rect, fb, th0)

                f1 = bm.faces.new((ra[s], rb[s], rb[sn]))
                f1.loops[0][uv_layer].uv = uv00
                f1.loops[1][uv_layer].uv = uv01
                f1.loops[2][uv_layer].uv = uv11
                eye_faces.append(f1)

                f2 = bm.faces.new((ra[s], rb[sn], ra[sn]))
                f2.loops[0][uv_layer].uv = uv00
                f2.loops[1][uv_layer].uv = uv11
                f2.loops[2][uv_layer].uv = uv10
                eye_faces.append(f2)

        b_uc = 0.5 * (uv_back_rect[0] + uv_back_rect[2])
        b_vc = 0.5 * (uv_back_rect[1] + uv_back_rect[3])
        for lr in range(n_lat - 1, total_rings - 1):
            ra = lat_rings[lr][1]
            rb = lat_rings[lr + 1][1]
            fa = (2 * n_lat - (lr + 1)) / n_lat
            fb = (2 * n_lat - (lr + 2)) / n_lat
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                th0 = 2.0 * math.pi * (s / n_seg)
                th1 = 2.0 * math.pi * ((s + 1) / n_seg)
                uv00 = polar_uv(uv_back_rect, fa, th0)
                uv10 = polar_uv(uv_back_rect, fa, th1)
                uv11 = polar_uv(uv_back_rect, fb, th1)
                uv01 = polar_uv(uv_back_rect, fb, th0)

                f1 = bm.faces.new((ra[s], rb[s], rb[sn]))
                f1.loops[0][uv_layer].uv = uv00
                f1.loops[1][uv_layer].uv = uv01
                f1.loops[2][uv_layer].uv = uv11
                eye_faces.append(f1)

                f2 = bm.faces.new((ra[s], rb[sn], ra[sn]))
                f2.loops[0][uv_layer].uv = uv00
                f2.loops[1][uv_layer].uv = uv11
                f2.loops[2][uv_layer].uv = uv10
                eye_faces.append(f2)

        rlast = lat_rings[-1][1]
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            th0 = 2.0 * math.pi * (s / n_seg)
            th1 = 2.0 * math.pi * ((s + 1) / n_seg)
            f = bm.faces.new((rlast[s], v_back_pole, rlast[sn]))
            f.loops[0][uv_layer].uv = polar_uv(uv_back_rect, 1.0 / n_lat, th0)
            f.loops[1][uv_layer].uv = (b_uc, b_vc)
            f.loops[2][uv_layer].uv = polar_uv(uv_back_rect, 1.0 / n_lat, th1)
            eye_faces.append(f)

        _ensure_shell_outward(eye_faces)
        return eye_faces

    add_eyeball(EYE_BIG_LOCAL, UV_EYE_L_FRONT, UV_EYE_L_BACK)
    add_eyeball(EYE_SML_LOCAL, UV_EYE_R_FRONT, UV_EYE_R_BACK)
    return head_faces


# ---------------------------------------------------------------------------
# 3. Long Spindly-Yet-Solid Angular Arms & 3-Clawed Hands (6-sided faceted!)
# ---------------------------------------------------------------------------
def build_arms_and_claws(bm, uv_layer, cap_alloc):
    """
    Build two sharp-jointed angular shadow-puppet arms (solid 6-sided chamfered-diamond
    prisms!) ending in splayed faceted palms, each with 3 articulated 2-segment crooked
    claws deeply anchored inside the palm. Tuned to match exact [0.65, 0.55, 1.00] bbox!
    """
    # 6-sided crisp chamfered-diamond angular profile
    limb_angles = [0, 54, 126, 180, 234, 306]

    # Arm R (Near -Y side, reaching Y_min ~ -0.273!)
    arm_r_joints = [
        (Vector((-0.036, -0.028, 0.912)), 0.036, 0.034, None),  # Root deeply seated inside torso shoulder socket
        (Vector((-0.072, -0.112, 0.840)), 0.036, 0.032, None),  # Sharp angular shoulder peak
        (Vector((-0.120, -0.150, 0.715)), 0.026, 0.024, None),  # Upper arm taper
        (Vector((-0.162, -0.178, 0.612)), 0.034, 0.028, None),  # SHARP JUTTING ELBOW!
        (Vector((-0.074, -0.200, 0.514)), 0.025, 0.022, None),  # Upper forearm
        (Vector(( 0.026, -0.220, 0.416)), 0.022, 0.019, None),  # Lower forearm
        (Vector(( 0.082, -0.234, 0.360)), 0.023, 0.020, None),  # Angular wrist bend
        (Vector(( 0.124, -0.246, 0.308)), 0.023, 0.038, None),  # Splayed faceted palm fan
        (Vector(( 0.136, -0.248, 0.278)), 0.014, 0.030, None),  # Knuckle bridge
    ]
    rings_ar = build_chain_rings(
        arm_r_joints, sides=6, up_hint=Vector((0, 1, 0)), custom_angles=limb_angles,
    )
    add_lofted_prism(bm, uv_layer, rings_ar, UV_ARM_R, cap_alloc, cap_start_tag="dark", cap_end_tag="dark")

    # Arm L (Far +Y side, reaching X_max ~ +0.335, Y_max ~ +0.273!)
    arm_l_joints = [
        (Vector((-0.018, +0.032, 0.908)), 0.036, 0.034, None),  # Root deeply seated inside torso shoulder socket
        (Vector((-0.032, +0.114, 0.842)), 0.036, 0.032, None),  # Sharp angular shoulder peak
        (Vector((-0.044, +0.152, 0.718)), 0.026, 0.024, None),  # Upper arm taper
        (Vector((-0.048, +0.178, 0.604)), 0.034, 0.028, None),  # SHARP JUTTING ELBOW!
        (Vector(( 0.052, +0.198, 0.510)), 0.025, 0.022, None),  # Upper forearm
        (Vector(( 0.154, +0.216, 0.422)), 0.022, 0.019, None),  # Lower forearm
        (Vector(( 0.214, +0.228, 0.370)), 0.023, 0.020, None),  # Angular wrist bend
        (Vector(( 0.264, +0.242, 0.316)), 0.023, 0.038, None),  # Splayed faceted palm fan
        (Vector(( 0.278, +0.244, 0.286)), 0.014, 0.030, None),  # Knuckle bridge
    ]
    rings_al = build_chain_rings(
        arm_l_joints, sides=6, up_hint=Vector((0, 1, 0)), custom_angles=limb_angles,
    )
    add_lofted_prism(bm, uv_layer, rings_al, UV_ARM_L, cap_alloc, cap_start_tag="dark", cap_end_tag="dark")

    # 6 Crooked Articulated 2-Segment Angular Claws (3 per hand, rooted deeply inside palm!)
    claw_chains = [
        # --- Hand R (-Y) 3 claws ---
        [  # R outer/rear claw
            (Vector(( 0.112, -0.248, 0.308)), 0.013, 0.012, None),
            (Vector(( 0.072, -0.268, 0.268)), 0.011, 0.010, None),
            (Vector(( 0.048, -0.274, 0.176)), 0.005, 0.005, None),
        ],
        [  # R middle longest claw
            (Vector(( 0.130, -0.248, 0.302)), 0.013, 0.012, None),
            (Vector(( 0.148, -0.264, 0.254)), 0.011, 0.010, None),
            (Vector(( 0.156, -0.270, 0.152)), 0.005, 0.005, None),
        ],
        [  # R inner/thumb claw
            (Vector(( 0.134, -0.230, 0.306)), 0.012, 0.011, None),
            (Vector(( 0.178, -0.214, 0.272)), 0.010, 0.010, None),
            (Vector(( 0.192, -0.200, 0.194)), 0.005, 0.005, None),
        ],
        # --- Hand L (+Y) 3 claws ---
        [  # L outer/forward claw (sets X_max ~ +0.326, Y_max ~ +0.270)
            (Vector(( 0.266, +0.242, 0.310)), 0.013, 0.012, None),
            (Vector(( 0.302, +0.262, 0.272)), 0.011, 0.010, None),
            (Vector(( 0.324, +0.270, 0.186)), 0.005, 0.005, None),
        ],
        [  # L middle longest claw
            (Vector(( 0.268, +0.234, 0.304)), 0.013, 0.012, None),
            (Vector(( 0.290, +0.238, 0.256)), 0.011, 0.010, None),
            (Vector(( 0.300, +0.242, 0.156)), 0.005, 0.005, None),
        ],
        [  # L inner/thumb claw
            (Vector(( 0.254, +0.222, 0.310)), 0.012, 0.011, None),
            (Vector(( 0.226, +0.194, 0.272)), 0.010, 0.010, None),
            (Vector(( 0.212, +0.180, 0.196)), 0.005, 0.005, None),
        ],
    ]

    for idx, chain in enumerate(claw_chains):
        rings_c = build_chain_rings(
            chain, sides=4, phase=math.radians(45), up_hint=Vector((0, 0, 1)),
            parallel_transport=True,
        )
        add_lofted_prism(
            bm, uv_layer, rings_c, UV_CLAWS[idx], cap_alloc,
            cap_start_tag="light", cap_end_tag="dark", cap_extrude=0.001,
        )


# ---------------------------------------------------------------------------
# 4. Two Zigzag Angular Shadow-Puppet Legs Grounded Solidly on Z = 0.000
# ---------------------------------------------------------------------------
def build_legs(bm, uv_layer, cap_alloc):
    """
    Build two iconic sharp-zigzag angular legs (solid 6-sided chamfered-diamond prisms!)
    descending from the hunched pelvis down to flat-grounded stilt-foot pads on Z = 0.000!
    """
    limb_angles = [0, 54, 126, 180, 234, 306]

    # Leg R (Near/Rear -Y side, sharp hock bend sets X_min ~ -0.316!)
    leg_r_joints = [
        (Vector((-0.192, -0.052, 0.645)), 0.044, 0.038, None),  # Root embedded inside pelvis
        (Vector((-0.200, -0.098, 0.558)), 0.038, 0.034, None),  # Upper thigh
        (Vector((-0.162, -0.128, 0.432)), 0.038, 0.032, None),  # SHARP FORWARD KNEE!
        (Vector((-0.242, -0.144, 0.338)), 0.029, 0.026, None),  # Mid calf sweep back
        (Vector((-0.304, -0.154, 0.244)), 0.032, 0.026, None),  # SHARP BACKWARD HOCK (X_min!)
        (Vector((-0.290, -0.152, 0.126)), 0.022, 0.020, None),  # Lower shin taper
        (Vector((-0.270, -0.150, 0.000)), 0.013, 0.013, None),  # Grounded flat stilt-foot pad!
    ]
    rings_lr = build_chain_rings(
        leg_r_joints, sides=6, up_hint=Vector((0, 1, 0)),
        flat_end_z=0.0, custom_angles=limb_angles,
    )
    add_lofted_prism(
        bm, uv_layer, rings_lr, UV_LEG_R, cap_alloc,
        cap_start_tag="dark", cap_end_tag="dark", cap_extrude=0.0,
    )

    # Leg L (Far/Front +Y side)
    leg_l_joints = [
        (Vector((-0.172, +0.052, 0.650)), 0.044, 0.038, None),  # Root embedded inside pelvis
        (Vector((-0.140, +0.106, 0.564)), 0.038, 0.034, None),  # Upper thigh
        (Vector((-0.072, +0.148, 0.438)), 0.038, 0.032, None),  # SHARP FORWARD KNEE!
        (Vector((-0.140, +0.166, 0.340)), 0.029, 0.026, None),  # Mid calf sweep back
        (Vector((-0.198, +0.178, 0.244)), 0.032, 0.026, None),  # SHARP BACKWARD HOCK!
        (Vector((-0.144, +0.184, 0.126)), 0.022, 0.020, None),  # Lower shin taper
        (Vector((-0.092, +0.188, 0.000)), 0.013, 0.013, None),  # Grounded flat stilt-foot pad!
    ]
    rings_ll = build_chain_rings(
        leg_l_joints, sides=6, up_hint=Vector((0, 1, 0)),
        flat_end_z=0.0, custom_angles=limb_angles,
    )
    add_lofted_prism(
        bm, uv_layer, rings_ll, UV_LEG_L, cap_alloc,
        cap_start_tag="dark", cap_end_tag="dark", cap_extrude=0.0,
    )


# ---------------------------------------------------------------------------
# Assemble Complete Character Mesh + Normalize + Sharp-Edge Split
# ---------------------------------------------------------------------------
def build_character_mesh():
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    cap_alloc = CapUVAllocator()

    build_spine(bm, uv_layer, cap_alloc)
    build_sculpted_head_and_eyes(bm, uv_layer, cap_alloc)
    build_arms_and_claws(bm, uv_layer, cap_alloc)
    build_legs(bm, uv_layer, cap_alloc)

    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Uniformly normalize to exact unit height Z = 1.00000, centered X/Y = 0, Z_min = 0.00000
    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts])
    bmin = coords.min(axis=0)
    bmax = coords.max(axis=0)
    dims = bmax - bmin
    max_ext = float(np.max(dims))
    scale = 1.0 / max_ext

    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = bmin[2]

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.normal_update()

    # Crisp shadow-puppet sharp-edge split (> 48 deg dihedral angle)!
    sharp_angle_rad = math.radians(48.0)
    sharp_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > sharp_angle_rad
    ]
    if sharp_edges:
        bmesh.ops.split_edges(bm, edges=sharp_edges)

    bm.normal_update()

    me = bpy.data.meshes.new(ASSET_NAME)
    bm.to_mesh(me)
    bm.free()

    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()

    obj = bpy.data.objects.new(ASSET_NAME, me)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID

    return obj, cap_alloc.allocated


# ---------------------------------------------------------------------------
# Procedural High-Craft 1024x1024 PBR Texture Painting (Woodcut Parchment & Ink)
# ---------------------------------------------------------------------------
def _fbm_noise(h, w, seed=42, octaves=4):
    """Fast deterministic multi-octave value noise in [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for oc in range(octaves):
        gh = max(4, h // (2 ** (octaves - oc + 2)))
        gw = max(4, w // (2 ** (octaves - oc + 2)))
        grid = rng.random((gh, gw), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L").resize((w, h), Image.BICUBIC)
        acc += (np.asarray(im, dtype=np.float32) / 255.0) * amp
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def _streaky_noise(h, w, seed=77):
    """Directional dry-brush woodblock/parchment fiber streaks running along V (vertical)."""
    rng = np.random.default_rng(seed)
    # High frequency across X (u), stretched softly along Y (v) -> authentic woodcut brush strokes!
    grid = rng.random((h // 16, w // 3), dtype=np.float32)
    im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L").resize((w, h), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32) / 255.0


def _uv_to_px_box(rect, size=TEX_SIZE, bleed=6):
    u0, v0, u1, v1 = rect
    x0 = max(0, int(math.floor(u0 * size)) - bleed)
    x1 = min(size, int(math.ceil(u1 * size)) + bleed)
    y0 = max(0, int(math.floor((1.0 - v1) * size)) - bleed)
    y1 = min(size, int(math.ceil((1.0 - v0) * size)) + bleed)
    return x0, y0, x1, y1


def _paint_woodcut_stripes(
    alb, ao, rough, height,
    rect, n_stripes, skew_u, chevron_amp,
    noise_lo, noise_hi, streaks,
    dark_ends=(0.12, 0.12),
    u_sides=6,
    ventral_darken=0.0,
    phase_offset=0.0,
    ink_ratio=0.40,
    bleed=6,
):
    """
    Paint German Expressionist woodcut shadow-puppet stripes matching `stripe_grinner.jpg`:
      - Weathered warm olive-bone parchment (#D6D0BC) with dry-brush charcoal streaks
      - Bold sweeping diagonal/chevron charcoal-ink (#1A1B1E) strokes wrapping seamlessly
        around every faceted prism (NO sterile candy-cane zebra rings!)
      - Rich matte ink-wash darkening on inner undersides, joints, ankles & claw tips
      - Subtle worn parchment highlights along sharp origami facet edges
    """
    x0, y0, x1, y1 = _uv_to_px_box(rect, TEX_SIZE, bleed=bleed)
    u0, v0, u1, v1 = rect
    du = max(u1 - u0, 1e-6)
    dv = max(v1 - v0, 1e-6)

    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / TEX_SIZE
    U, V = np.meshgrid((xs - u0) / du, (ys - v0) / dv)
    Uc = np.clip(U, 0.0, 1.0)
    Vc = np.clip(V, 0.0, 1.0)

    n1 = noise_lo[y0:y1, x0:x1]
    n2 = noise_hi[y0:y1, x0:x1]
    st = streaks[y0:y1, x0:x1]

    # Periodic around-circumference wave so u=0 and u=1 match seamlessly!
    theta = 2.0 * math.pi * Uc
    # Asymmetric sweeping chevron + subtle diagonal woodcut modulation
    chevron = chevron_amp * (np.abs(((Uc * 2.0) % 2.0) - 1.0) - 0.5)
    skew = skew_u * np.sin(theta) + 0.14 * np.cos(2.0 * theta)
    # Dry-brush ink feathering along brush grain (authentic woodblock edge, NOT jagged triangles!)
    dry_brush = 0.075 * (st - 0.5) + 0.040 * (n2 - 0.5)

    # Slight variable band thickness so stripes look hand-inked, not mechanical!
    warp_v = Vc + 0.035 * np.sin(2.0 * math.pi * Vc * 1.5 + phase_offset)
    phase = warp_v * n_stripes + chevron + skew + dry_brush + phase_offset
    frac = phase - np.floor(phase)

    # Crisp-yet-painterly dry-brush ink band edge
    edge = 0.085
    ink_mask = np.clip((ink_ratio - frac) / edge + 0.5, 0.0, 1.0)
    ink_mask = np.maximum(ink_mask, np.clip((frac - (1.0 - edge * 0.8)) / (edge * 0.8), 0.0, 1.0))

    # Add subtle dry-brush charcoal shading wisps along the parchment facets!
    charcoal_wash = np.clip((st - 0.58) * 1.35 * (0.5 + 0.5 * n1), 0.0, 0.42)
    ink_mask = np.clip(ink_mask + charcoal_wash * (1.0 - ink_mask) * 0.65, 0.0, 1.0)

    # Ventral/underside shadow darkening (around u ~ 0.0 / 1.0 where i=0 ventral keel sits!)
    if ventral_darken > 0.0:
        dist_ventral = np.minimum(Uc, 1.0 - Uc)  # 0 at ventral keel, 0.5 at dorsal spine crest
        v_shadow = np.clip((0.26 - dist_ventral) / 0.22, 0.0, 1.0) ** 1.3
        ink_mask = np.clip(ink_mask + ventral_darken * v_shadow, 0.0, 1.0)

    # Dark ink-wash pooling at joint roots & tips (armpits, pelvis, ankles, claw tips!)
    d0, d1 = dark_ends
    if d0 > 0:
        end0 = np.clip((d0 - Vc) / max(d0, 1e-4), 0.0, 1.0) ** 1.35
        ink_mask = np.clip(ink_mask + 0.88 * end0, 0.0, 1.0)
    if d1 > 0:
        end1 = np.clip((Vc - (1.0 - d1)) / max(d1, 1e-4), 0.0, 1.0) ** 1.35
        ink_mask = np.clip(ink_mask + 0.92 * end1, 0.0, 1.0)

    # Origami facet-edge highlight & subtle sepia/olive shadow modulation
    facet_pos = (Uc * u_sides) % 1.0
    crease_dist = np.minimum(facet_pos, 1.0 - facet_pos)
    edge_wear = np.clip(1.0 - crease_dist / 0.15, 0.0, 1.0)

    # Weathered warm olive-bone parchment (#D4CEB8) matching stripe_grinner.jpg
    parch_r = 210.0 - 20.0 * (n1 - 0.5) - 14.0 * (st - 0.5) + 12.0 * edge_wear
    parch_g = 207.0 - 18.0 * (n1 - 0.5) - 13.0 * (st - 0.5) + 11.0 * edge_wear
    parch_b = 180.0 - 22.0 * (n1 - 0.5) - 15.0 * (st - 0.5) + 8.0 * edge_wear

    # Olive-sepia shadow wash on mid-facets
    parch_r -= 20.0 * (1.0 - edge_wear) * n1
    parch_g -= 16.0 * (1.0 - edge_wear) * n1
    parch_b -= 22.0 * (1.0 - edge_wear) * n1

    # Matte charcoal-ink (#1B1D1D) with faint slate dry-brush highlight on sharp edges
    ink_r = 25.0 + 11.0 * n2 + 16.0 * edge_wear
    ink_g = 27.0 + 11.0 * n2 + 16.0 * edge_wear
    ink_b = 26.0 + 10.0 * n2 + 14.0 * edge_wear

    r_ch = parch_r * (1.0 - ink_mask) + ink_r * ink_mask
    g_ch = parch_g * (1.0 - ink_mask) + ink_g * ink_mask
    b_ch = parch_b * (1.0 - ink_mask) + ink_b * ink_mask

    alb[y0:y1, x0:x1, 0] = np.clip(r_ch, 0, 255)
    alb[y0:y1, x0:x1, 1] = np.clip(g_ch, 0, 255)
    alb[y0:y1, x0:x1, 2] = np.clip(b_ch, 0, 255)

    ao_val = 0.96 - 0.16 * ink_mask - 0.08 * (1.0 - edge_wear)
    if d0 > 0:
        ao_val -= 0.16 * np.clip((d0 - Vc) / max(d0, 1e-4), 0.0, 1.0)
    if d1 > 0:
        ao_val -= 0.16 * np.clip((Vc - (1.0 - d1)) / max(d1, 1e-4), 0.0, 1.0)
    ao[y0:y1, x0:x1] = np.clip(ao_val, 0.42, 1.0)

    rough[y0:y1, x0:x1] = np.clip(0.80 + 0.11 * ink_mask + 0.04 * (st - 0.5), 0.66, 0.96)
    h_val = 0.56 + 0.11 * (st - 0.5) - 0.05 * ink_mask + 0.09 * edge_wear
    height[y0:y1, x0:x1] = np.clip(h_val, 0.0, 1.0)


def _paint_head_cranium(alb, ao, rough, height, noise_lo, noise_hi, streaks):
    """
    Paint the head crown, cheek sides, and rear cranium (`UV_HEAD_BACK`) with bold
    longitudinal woodcut strokes flowing FROM the forehead/crown STRAIGHT BACK into the
    neck (matching `stripe_grinner.jpg`, eliminating concentric frame stripes!).
    """
    x0, y0, x1, y1 = _uv_to_px_box(UV_HEAD_BACK, TEX_SIZE, bleed=6)
    u0, v0, u1, v1 = UV_HEAD_BACK
    du = max(u1 - u0, 1e-6)
    dv = max(v1 - v0, 1e-6)

    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / TEX_SIZE
    U, V = np.meshgrid((xs - u0) / du, (ys - v0) / dv)
    Uc = np.clip(U, 0.0, 1.0)
    Vc = np.clip(V, 0.0, 1.0)

    n1 = noise_lo[y0:y1, x0:x1]
    n2 = noise_hi[y0:y1, x0:x1]
    st = streaks[y0:y1, x0:x1]

    # Stripes sweep diagonally around U and V so the flat top crown & angular cheeks
    # carry expressive diagonal woodcut wedges flowing back into the dark neck!
    theta = 2.0 * math.pi * Uc
    phase = 3.0 * Uc + 1.15 * Vc + 0.18 * np.sin(2.0 * theta) + 0.07 * (st - 0.5)
    frac = phase - np.floor(phase)
    ink_mask = np.clip((0.46 - frac) / 0.09 + 0.5, 0.0, 1.0)
    ink_mask = np.maximum(ink_mask, np.clip((frac - 0.92) / 0.08, 0.0, 1.0))

    # Darken rear cranium slightly as it merges into the shadowed neck
    rear_shade = np.clip((Vc - 0.58) / 0.42, 0.0, 1.0) ** 1.3
    ink_mask = np.clip(ink_mask + 0.55 * rear_shade, 0.0, 1.0)

    parch_r = 208.0 - 22.0 * (n1 - 0.5) - 12.0 * (st - 0.5)
    parch_g = 205.0 - 20.0 * (n1 - 0.5) - 12.0 * (st - 0.5)
    parch_b = 178.0 - 24.0 * (n1 - 0.5) - 14.0 * (st - 0.5)

    ink_r = 26.0 + 10.0 * n2
    ink_g = 28.0 + 10.0 * n2
    ink_b = 27.0 + 9.0 * n2

    alb[y0:y1, x0:x1, 0] = np.clip(parch_r * (1.0 - ink_mask) + ink_r * ink_mask, 0, 255)
    alb[y0:y1, x0:x1, 1] = np.clip(parch_g * (1.0 - ink_mask) + ink_g * ink_mask, 0, 255)
    alb[y0:y1, x0:x1, 2] = np.clip(parch_b * (1.0 - ink_mask) + ink_b * ink_mask, 0, 255)

    ao[y0:y1, x0:x1] = np.clip(0.92 - 0.16 * ink_mask - 0.18 * rear_shade, 0.45, 1.0)
    rough[y0:y1, x0:x1] = np.clip(0.82 + 0.10 * ink_mask, 0.68, 0.96)
    height[y0:y1, x0:x1] = np.clip(0.55 + 0.10 * (st - 0.5) - 0.05 * ink_mask, 0.0, 1.0)


def _paint_mask_face(alb, ao, rough, height, noise_lo, noise_hi, streaks):
    """
    Paint the iconic expressive Skewshade shadow-puppet mask face inside UV_FACE!
    Faithfully honors EVERY detail of `casting/refs/stripe_grinner.jpg`:
      - Weathered warm olive-bone parchment with subtle dry-brush woodcut shading
      - Bold tapering charcoal-ink forehead/temple brush wedges framing the pale V-brow
      - Organic, smoky, hand-inked charcoal hollow eye sockets with feathery soot wisps
        (NO regular gear-cog spikes!)
      - Razor-sharp, wicked, asymmetrical angled jagged grin with bold dark triangular
        shadow gaps and sharp bone-parchment fangs (NO cartoon oval border!)
    """
    x0, y0, x1, y1 = _uv_to_px_box(UV_FACE, TEX_SIZE, bleed=8)
    u0, v0, u1, v1 = UV_FACE
    du = u1 - u0
    dv = v1 - v0

    HZ_BOT, HZ_TOP = -0.194, 0.146

    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / TEX_SIZE
    NU, NV = np.meshgrid((xs - u0) / du, (ys - v0) / dv)

    # Remember face_uv: nu = 0.5 - hx / 0.200  =>  hx = (0.5 - nu) * 0.200
    # So viewer's LEFT (spine side, larger eye) is +hx (nu < 0.5)!
    HX = (0.5 - NU) * 0.200
    TZ = 2.0 * NV - 1.0
    HZ = 0.5 * (HZ_BOT + HZ_TOP) + 0.5 * (HZ_TOP - HZ_BOT) * TZ

    n1 = noise_lo[y0:y1, x0:x1]
    n2 = noise_hi[y0:y1, x0:x1]
    st = streaks[y0:y1, x0:x1]

    # Base weathered bone-parchment with crisp central brow/nasal light catch
    brow_bright = np.clip(1.0 - np.abs(HX) / 0.088, 0.0, 1.0)
    parch_r = 218.0 + 10.0 * brow_bright - 16.0 * (n1 - 0.5) - 10.0 * (st - 0.5)
    parch_g = 215.0 + 9.0 * brow_bright - 15.0 * (n1 - 0.5) - 10.0 * (st - 0.5)
    parch_b = 191.0 + 6.0 * brow_bright - 18.0 * (n1 - 0.5) - 12.0 * (st - 0.5)

    # Subtle smoky olive-sepia cheek & temple shading
    edge_shade = np.clip((np.abs(HX) / 0.086) ** 2.0, 0.0, 1.0)
    parch_r -= 32.0 * edge_shade
    parch_g -= 28.0 * edge_shade
    parch_b -= 32.0 * edge_shade

    # Subtle vertical woodcut dry-brush strokes along the lower cheeks/chin
    cheek_wisps = np.clip((st - 0.62) * 1.4, 0.0, 0.28) * np.clip((-0.02 - HZ) / 0.14, 0.0, 1.0)
    parch_r -= 48.0 * cheek_wisps
    parch_g -= 44.0 * cheek_wisps
    parch_b -= 42.0 * cheek_wisps

    ink = np.zeros_like(HX, dtype=np.float32)
    ao_f = np.full_like(HX, 0.96, dtype=np.float32)
    h_f = 0.62 + 0.08 * (st - 0.5)

    # 1. Expressive Angular Forehead Charcoal-Ink Strokes (matching stripe_grinner.jpg!)
    crown_t = np.clip((HZ - 0.068) / (HZ_TOP - 0.068), 0.0, 1.0)
    # Tapered jagged temple wedges flanking the bright V-shaped brow
    t_left = np.clip((HX - 0.044 - 0.036 * (1.0 - crown_t) + 0.012 * (st - 0.5)) / 0.008, 0.0, 1.0) * np.clip((HZ - 0.058) / 0.030, 0.0, 1.0)
    t_right = np.clip((-HX - 0.044 - 0.036 * (1.0 - crown_t) + 0.012 * (st - 0.5)) / 0.008, 0.0, 1.0) * np.clip((HZ - 0.052) / 0.030, 0.0, 1.0)
    # Sweeping vertical dry-brush crown streaks descending into the brow
    b1 = np.exp(-((HX - 0.018 - 0.010 * crown_t) / 0.0065) ** 2) * np.clip((HZ - 0.090 + 0.015 * (st - 0.5)) / 0.025, 0.0, 1.0)
    b2 = np.exp(-((HX + 0.014 + 0.008 * crown_t) / 0.0055) ** 2) * np.clip((HZ - 0.096 + 0.015 * (st - 0.5)) / 0.025, 0.0, 1.0)
    b3 = np.exp(-((HX - 0.001) / 0.0045) ** 2) * np.clip((HZ - 0.112) / 0.022, 0.0, 1.0)
    forehead_ink = np.clip(np.maximum.reduce([t_left, t_right, b1 * 0.90, b2 * 0.85, b3 * 0.78]), 0.0, 1.0)
    ink = np.maximum(ink, forehead_ink)

    # 2. Organic Smoky Charcoal Hollow Eye Sockets with Feathery Ink Wisps (NO gear cogs!)
    for idx_e, (ex, ez, er) in enumerate((EYE_BIG_LOCAL, EYE_SML_LOCAL)):
        dx = HX - ex
        dz = HZ - ez
        ang = np.arctan2(dz, dx)
        # Slightly egg-oval vertical socket halo
        rad = np.sqrt((dx / (er * 1.15)) ** 2 + (dz / (er * 1.28)) ** 2)

        # Organic irregular feathery charcoal smudge + subtle vertical soot streaks (like stripe_grinner.jpg!)
        # Combine multi-frequency incommensurate angular waves + vertical brush noise
        organic_wisp = (
            0.14 * np.sin(ang * 3.0 + 1.1 * idx_e)
            + 0.10 * np.cos(ang * 5.0 - 0.7)
            + 0.07 * np.sin(ang * 11.0 + 2.0 * n2)
            + 0.24 * (st - 0.45)
        )
        # Deep smoky tear-drop shadow pulling downward beneath the eyes & upward along inner brow!
        down_drip = 0.22 * np.clip(-np.sin(ang), 0.0, 1.0) ** 1.4
        up_brow = 0.16 * np.clip(np.sin(ang), 0.0, 1.0) ** 1.6

        # Solid deep black inner socket core
        core_ink = np.clip((1.12 + 0.08 * (n2 - 0.5) - rad) / 0.10, 0.0, 1.0)
        # Smoky feathery outer soot halo
        halo_rad = 1.24 + organic_wisp + down_drip + up_brow
        halo_ink = np.clip((halo_rad - rad) / 0.24, 0.0, 1.0) * (0.72 + 0.28 * st)

        sock_ink = np.clip(np.maximum(core_ink, halo_ink), 0.0, 1.0)
        ink = np.maximum(ink, sock_ink)
        ao_f = np.minimum(ao_f, 1.0 - 0.56 * core_ink - 0.22 * halo_ink)
        h_f -= 0.26 * np.clip(1.0 - rad / 1.12, 0.0, 1.0)

    # 3. Wicked Razor-Sharp Jagged Shadow-Puppet Grin (NO cartoon oval border!)
    # Matches stripe_grinner.jpg: an asymmetrical sharp upward-slanted smirk slash across the
    # tapering dagger chin, broken by crisp dark triangular gaps between sharp bone fangs!
    hz_grin = -0.088 + 0.40 * HX + 2.4 * (HX ** 2)
    x_lo, x_hi = -0.026, +0.042
    u_g = (HX - x_lo) / (x_hi - x_lo)
    in_g = np.clip(np.minimum(u_g / 0.08, (1.0 - u_g) / 0.08), 0.0, 1.0)

    # Guard against float32 sin(pi) = -8.74e-8 producing NaN when raised to fractional power!
    arch = np.maximum(np.sin(np.clip(u_g, 0.0, 1.0) * math.pi), 0.0) ** 0.78
    saw_u = u_g * 5.2
    tri = 1.0 - 2.0 * np.abs((saw_u % 1.0) - 0.5)
    dy = HZ - hz_grin

    half_open = 0.0018 + 0.0165 * arch
    zigzag_y = (tri - 0.48) * (half_open * 1.85)

    # Pure wicked jagged W-tooth dark ink crevice & dark wedge gaps (ZERO oval outer loop!)
    zig_line = np.exp(-(((dy - zigzag_y * 0.62) / (0.0025 + 0.0020 * arch)) ** 2)) * in_g
    # Deep dark triangular shadow pockets nestled between upper & lower fangs
    mouth_core = np.clip((half_open * 0.85 - np.abs(dy)) / 0.0024, 0.0, 1.0) * in_g
    upper_fang = np.clip((dy - (half_open * 0.90 - 1.50 * half_open * tri)) / 0.0016, 0.0, 1.0) * mouth_core
    tri_b = 1.0 - 2.0 * np.abs(((saw_u + 0.5) % 1.0) - 0.5)
    lower_fang = np.clip(((-half_open * 0.90 + 1.35 * half_open * tri_b) - dy) / 0.0016, 0.0, 1.0) * mouth_core
    fangs = np.clip(np.maximum(upper_fang, lower_fang), 0.0, 1.0) * np.clip(arch / 0.22, 0.0, 1.0)

    # Crisp tapered smirk-corner slash extending slightly past the teeth
    corner_slash = np.exp(-((dy / 0.0018) ** 2)) * np.clip((1.12 - np.abs((u_g - 0.5) * 2.0)) / 0.14, 0.0, 1.0) * np.clip((np.abs((u_g - 0.5) * 2.0) - 0.78) / 0.18, 0.0, 1.0)

    grin_dark = np.clip(np.maximum.reduce([zig_line * 0.96, mouth_core * (1.0 - 0.90 * fangs) * 0.94, corner_slash * 0.85]), 0.0, 1.0)

    ink = np.maximum(ink, grin_dark)
    ao_f = np.minimum(ao_f, 1.0 - 0.54 * grin_dark)
    h_f -= 0.30 * grin_dark - 0.07 * fangs

    # Subtle dark charcoal shadow at razor chin tip
    chin_shade = np.clip((-0.172 - HZ) / 0.022, 0.0, 1.0) * 0.38
    ink = np.maximum(ink, chin_shade)

    ink_r = 21.0 + 8.0 * n2
    ink_g = 22.0 + 8.0 * n2
    ink_b = 23.0 + 7.0 * n2

    r_ch = parch_r * (1.0 - ink) + ink_r * ink + 22.0 * fangs
    g_ch = parch_g * (1.0 - ink) + ink_g * ink + 21.0 * fangs
    b_ch = parch_b * (1.0 - ink) + ink_b * ink + 16.0 * fangs

    assert np.isfinite(r_ch).all() and np.isfinite(ao_f).all() and np.isfinite(h_f).all(), "Non-finite mask texture!"

    alb[y0:y1, x0:x1, 0] = np.clip(r_ch, 0, 255)
    alb[y0:y1, x0:x1, 1] = np.clip(g_ch, 0, 255)
    alb[y0:y1, x0:x1, 2] = np.clip(b_ch, 0, 255)

    ao[y0:y1, x0:x1] = np.clip(ao_f, 0.40, 1.0)
    rough[y0:y1, x0:x1] = np.clip(0.78 + 0.14 * ink + 0.03 * (st - 0.5), 0.65, 0.96)
    height[y0:y1, x0:x1] = np.clip(h_f, 0.0, 1.0)


def _paint_eyeball(alb, ao, rough, height, rect, noise_hi, pupil_offset=(0.0, 0.0), pupil_r=0.13):
    """
    Paint a bulging warm bone-ivory shadow-puppet eyeball inside its polar disk UV tile:
      - Luminous warm bone-ivory center (#EAE5D3)
      - Organic olive-charcoal shading around the outer hemisphere seated inside the dark socket
      - Tiny eerie matte-charcoal pinpoint pupil with subtle dusty halo (matching stripe_grinner.jpg!)
    """
    x0, y0, x1, y1 = _uv_to_px_box(rect, TEX_SIZE, bleed=6)
    u0, v0, u1, v1 = rect
    uc = 0.5 * (u0 + u1)
    vc = 0.5 * (v0 + v1)
    ru = 0.46 * (u1 - u0)
    rv = 0.46 * (v1 - v0)

    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / TEX_SIZE
    X, Y = np.meshgrid((xs - uc) / max(ru, 1e-6), (ys - vc) / max(rv, 1e-6))

    R = np.sqrt(X * X + Y * Y)
    px, py = pupil_offset
    Rp = np.sqrt((X - px) ** 2 + (Y - py) ** 2)
    n2 = noise_hi[y0:y1, x0:x1]

    rim = np.clip((R - 0.44) / 0.56, 0.0, 1.0) ** 1.5
    scl_r = 234.0 - 82.0 * rim - 9.0 * (n2 - 0.5)
    scl_g = 231.0 - 76.0 * rim - 9.0 * (n2 - 0.5)
    scl_b = 208.0 - 84.0 * rim - 10.0 * (n2 - 0.5)

    iris_ring = np.exp(-((Rp - pupil_r * 1.55) / (pupil_r * 0.55)) ** 2) * 0.25
    scl_r -= 46.0 * iris_ring
    scl_g -= 42.0 * iris_ring
    scl_b -= 48.0 * iris_ring

    pupil = np.clip((pupil_r - Rp) / 0.032 + 0.5, 0.0, 1.0)

    r_ch = scl_r * (1.0 - pupil) + 16.0 * pupil
    g_ch = scl_g * (1.0 - pupil) + 17.0 * pupil
    b_ch = scl_b * (1.0 - pupil) + 18.0 * pupil

    alb[y0:y1, x0:x1, 0] = np.clip(r_ch, 0, 255)
    alb[y0:y1, x0:x1, 1] = np.clip(g_ch, 0, 255)
    alb[y0:y1, x0:x1, 2] = np.clip(b_ch, 0, 255)

    ao[y0:y1, x0:x1] = np.clip(1.0 - 0.44 * rim, 0.50, 1.0)
    rough[y0:y1, x0:x1] = np.clip(0.28 + 0.26 * rim - 0.05 * pupil, 0.20, 0.62)
    height[y0:y1, x0:x1] = np.clip(0.65 - 0.04 * pupil + 0.02 * (n2 - 0.5), 0.0, 1.0)


def _paint_flat_tile(alb, ao, rough, height, rect, rgb, ao_v=0.72, rough_v=0.88):
    x0, y0, x1, y1 = _uv_to_px_box(rect, TEX_SIZE, bleed=5)
    alb[y0:y1, x0:x1, 0] = rgb[0]
    alb[y0:y1, x0:x1, 1] = rgb[1]
    alb[y0:y1, x0:x1, 2] = rgb[2]
    ao[y0:y1, x0:x1] = ao_v
    rough[y0:y1, x0:x1] = rough_v
    height[y0:y1, x0:x1] = 0.50


def paint_pbr_textures(cap_registry):
    """Synthesize and save 3 x 1024x1024 embedded PBR PNGs: albedo, ORM, normal."""
    noise_lo = _fbm_noise(TEX_SIZE, TEX_SIZE, seed=307, octaves=4)
    noise_hi = _fbm_noise(TEX_SIZE, TEX_SIZE, seed=911, octaves=5)
    streaks = _streaky_noise(TEX_SIZE, TEX_SIZE, seed=521)

    alb = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    alb[:, :, 0] = 56.0
    alb[:, :, 1] = 56.0
    alb[:, :, 2] = 51.0

    ao = np.full((TEX_SIZE, TEX_SIZE), 0.90, dtype=np.float32)
    rough = np.full((TEX_SIZE, TEX_SIZE), 0.85, dtype=np.float32)
    height = np.full((TEX_SIZE, TEX_SIZE), 0.50, dtype=np.float32)

    # 1. Bent ~90-deg Hunchback Spine (bold woodcut chevrons + deeply shadowed ventral arch!)
    _paint_woodcut_stripes(
        alb, ao, rough, height, UV_SPINE,
        n_stripes=3.6, skew_u=0.36, chevron_amp=0.78,
        noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
        dark_ends=(0.14, 0.14), u_sides=8, ventral_darken=0.72,
        phase_offset=0.18, ink_ratio=0.40,
    )

    # 2. Head Crown, Cheeks & Rear Cranium (diagonal woodcut strokes sweeping into neck!)
    _paint_head_cranium(alb, ao, rough, height, noise_lo, noise_hi, streaks)
    _paint_flat_tile(alb, ao, rough, height, UV_HEAD_CAP, (28, 30, 29), ao_v=0.62, rough_v=0.92)

    # 3. Mask Front Face (smoky hollow sockets, forehead wedges, wicked jagged grin!)
    _paint_mask_face(alb, ao, rough, height, noise_lo, noise_hi, streaks)

    # 4. Bulging Asymmetrical Eyeballs (tiny eerie pinpoint pupils looking forward!)
    _paint_eyeball(alb, ao, rough, height, UV_EYE_L_FRONT, noise_hi, pupil_offset=(-0.04, -0.02), pupil_r=0.125)
    _paint_eyeball(alb, ao, rough, height, UV_EYE_R_FRONT, noise_hi, pupil_offset=(+0.05, +0.02), pupil_r=0.135)
    _paint_flat_tile(alb, ao, rough, height, UV_EYE_L_BACK, (36, 36, 33), ao_v=0.58, rough_v=0.86)
    _paint_flat_tile(alb, ao, rough, height, UV_EYE_R_BACK, (36, 36, 33), ao_v=0.58, rough_v=0.86)

    # 5. Long Angular Arms (dramatic 4.2-band sweeping woodcut strokes, NOT zebra rings!)
    _paint_woodcut_stripes(
        alb, ao, rough, height, UV_ARM_L,
        n_stripes=4.2, skew_u=0.34, chevron_amp=0.64,
        noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
        dark_ends=(0.16, 0.06), u_sides=6, ventral_darken=0.42,
        phase_offset=0.12, ink_ratio=0.39,
    )
    _paint_woodcut_stripes(
        alb, ao, rough, height, UV_ARM_R,
        n_stripes=4.2, skew_u=-0.34, chevron_amp=0.64,
        noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
        dark_ends=(0.16, 0.06), u_sides=6, ventral_darken=0.42,
        phase_offset=0.58, ink_ratio=0.39,
    )

    # 6. Two Zigzag Angular Legs (dramatic woodcut chevrons + dark ink-dipped stilt-foot tips!)
    _paint_woodcut_stripes(
        alb, ao, rough, height, UV_LEG_L,
        n_stripes=4.4, skew_u=0.35, chevron_amp=0.66,
        noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
        dark_ends=(0.16, 0.22), u_sides=6, ventral_darken=0.40,
        phase_offset=0.08, ink_ratio=0.41,
    )
    _paint_woodcut_stripes(
        alb, ao, rough, height, UV_LEG_R,
        n_stripes=4.4, skew_u=-0.35, chevron_amp=0.66,
        noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
        dark_ends=(0.16, 0.22), u_sides=6, ventral_darken=0.40,
        phase_offset=0.52, ink_ratio=0.41,
    )

    # 7. Six Articulated Crooked Claws (pale bone knuckles dipping into matte charcoal-ink claws!)
    for idx, crect in enumerate(UV_CLAWS):
        _paint_woodcut_stripes(
            alb, ao, rough, height, crect,
            n_stripes=1.4, skew_u=0.18, chevron_amp=0.32,
            noise_lo=noise_lo, noise_hi=noise_hi, streaks=streaks,
            dark_ends=(0.04, 0.48), u_sides=4, ventral_darken=0.25,
            phase_offset=0.25 * idx, ink_ratio=0.35,
        )

    # 8. All End Caps
    for crect, tag in cap_registry:
        rgb = (198, 194, 172) if tag == "light" else (26, 28, 27)
        _paint_flat_tile(alb, ao, rough, height, crect, rgb, ao_v=0.68, rough_v=0.90)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    Image.fromarray(np.clip(alb, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path, optimize=True)

    orm = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.uint8)
    orm[:, :, 0] = np.clip(ao * 255.0, 0, 255).astype(np.uint8)
    orm[:, :, 1] = np.clip(rough * 255.0, 0, 255).astype(np.uint8)
    orm[:, :, 2] = 0
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    Image.fromarray(orm, mode="RGB").save(orm_path, optimize=True)

    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_smooth = np.asarray(h_img.filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float32) / 255.0

    gx = np.zeros_like(h_smooth)
    gy = np.zeros_like(h_smooth)
    gx[:, 1:-1] = (h_smooth[:, 2:] - h_smooth[:, :-2]) * 0.5
    gy[1:-1, :] = (h_smooth[2:, :] - h_smooth[:-2, :]) * 0.5

    strength = 4.6
    nx = -gx * strength
    ny = +gy * strength
    nz = np.ones_like(h_smooth)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen

    nrm = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.uint8)
    nrm[:, :, 0] = np.clip((nx * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    nrm[:, :, 1] = np.clip((ny * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    nrm[:, :, 2] = np.clip((nz * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    Image.fromarray(nrm, mode="RGB").save(normal_path, optimize=True)

    return albedo_path, orm_path, normal_path


# ---------------------------------------------------------------------------
# PBR Material (`M_StripeGrinner_B3`, 3 Embedded 1024x1024 PNGs)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name=MATERIAL_NAME)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (240, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Base Color (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 300)
    img_alb = bpy.data.images.load(str(albedo_path), check_existing=True)
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 0)
    img_orm = bpy.data.images.load(str(orm_path), check_existing=True)
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.mode = "RGB"
    sep.location = (-100, 0)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.get("glTF Material Output")
    if gltf_ng is None:
        gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (240, -320)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color, Tangent Space)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -300)
    img_nrm = bpy.data.images.load(str(normal_path), check_existing=True)
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -300)
    nrm_map.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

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


def _seg_tri_strict_intersect(p0, p1, a, b, c, eps=1e-9):
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-12:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * float(np.dot(s, h))
    if u < eps or u > 1.0 - eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * float(np.dot(d, q))
    if v < eps or u + v > 1.0 - eps:
        return False
    t = inv_det * float(np.dot(e2, q))
    return eps < t < 1.0 - eps


def _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2):
    for p, q in ((v0, v1), (v1, v2), (v2, v0)):
        if _seg_tri_strict_intersect(p, q, u0, u1, u2):
            return True
    for p, q in ((u0, u1), (u1, u2), (u2, u0)):
        if _seg_tri_strict_intersect(p, q, v0, v1, v2):
            return True
    return False


def _point_tri_dist_sq(p, a, b, c):
    ab = b - a
    ac = c - a
    ap = p - a
    d1 = float(np.dot(ab, ap))
    d2 = float(np.dot(ac, ap))
    if d1 <= 0.0 and d2 <= 0.0:
        return float(np.dot(ap, ap))
    bp = p - b
    d3 = float(np.dot(ab, bp))
    d4 = float(np.dot(ac, bp))
    if d3 >= 0.0 and d4 <= d3:
        return float(np.dot(bp, bp))
    vc = d1 * d4 - d3 * d2
    if vc <= 0.0 and d1 >= 0.0 and d3 <= 0.0:
        v = d1 / (d1 - d3)
        diff = p - (a + v * ab)
        return float(np.dot(diff, diff))
    cp = p - c
    d5 = float(np.dot(ab, cp))
    d6 = float(np.dot(ac, cp))
    if d6 >= 0.0 and d5 <= d6:
        return float(np.dot(cp, cp))
    vb = d5 * d2 - d1 * d6
    if vb <= 0.0 and d2 >= 0.0 and d6 <= 0.0:
        w = d2 / (d2 - d6)
        diff = p - (a + w * ac)
        return float(np.dot(diff, diff))
    va = d3 * d6 - d5 * d4
    if va <= 0.0 and (d4 - d3) >= 0.0 and (d5 - d6) >= 0.0:
        w = (d4 - d3) / ((d4 - d3) + (d5 - d6))
        diff = p - (b + w * (c - b))
        return float(np.dot(diff, diff))
    denom = 1.0 / (va + vb + vc)
    v = vb * denom
    w = vc * denom
    diff = p - (a + ab * v + ac * w)
    return float(np.dot(diff, diff))


def _seg_seg_dist_sq(p1, q1, p2, q2):
    d1 = q1 - p1
    d2 = q2 - p2
    r = p1 - p2
    a = float(np.dot(d1, d1))
    e = float(np.dot(d2, d2))
    f = float(np.dot(d2, r))
    if a <= 1e-18 and e <= 1e-18:
        return float(np.dot(r, r))
    if a <= 1e-18:
        s = 0.0
        t = max(0.0, min(1.0, f / e))
    else:
        c = float(np.dot(d1, r))
        if e <= 1e-18:
            t = 0.0
            s = max(0.0, min(1.0, -c / a))
        else:
            b = float(np.dot(d1, d2))
            denom = a * e - b * b
            s = max(0.0, min(1.0, (b * f - c * e) / denom)) if denom != 0.0 else 0.0
            t = (b * s + f) / e
            if t < 0.0:
                t = 0.0
                s = max(0.0, min(1.0, -c / a))
            elif t > 1.0:
                t = 1.0
                s = max(0.0, min(1.0, (b - c) / a))
    diff = (p1 + d1 * s) - (p2 + d2 * t)
    return float(np.dot(diff, diff))


def _tri_tri_dist(v0, v1, v2, u0, u1, u2):
    if _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2):
        return 0.0
    d2 = min(
        _point_tri_dist_sq(v0, u0, u1, u2),
        _point_tri_dist_sq(v1, u0, u1, u2),
        _point_tri_dist_sq(v2, u0, u1, u2),
        _point_tri_dist_sq(u0, v0, v1, v2),
        _point_tri_dist_sq(u1, v0, v1, v2),
        _point_tri_dist_sq(u2, v0, v1, v2),
    )
    for a1, a2 in ((v0, v1), (v1, v2), (v2, v0)):
        for b1, b2 in ((u0, u1), (u1, u2), (u2, u0)):
            ed2 = _seg_seg_dist_sq(a1, a2, b1, b2)
            if ed2 < d2:
                d2 = ed2
    return math.sqrt(max(d2, 0.0))


def _audit_welded_self_intersections_and_gaps(bm_weld):
    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()
    bm_weld.verts.index_update()
    bm_weld.faces.index_update()

    wpos = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_weld.verts], dtype=np.float64)
    wfaces = np.array([[v.index for v in f.verts] for f in bm_weld.faces], dtype=np.int64)

    # Connected shells
    visited_f = set()
    shell_faces = []
    for f in bm_weld.faces:
        if f.index not in visited_f:
            sf = []
            stack = [f]
            visited_f.add(f.index)
            while stack:
                cf = stack.pop()
                sf.append(cf.index)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_f:
                            visited_f.add(nf.index)
                            stack.append(nf)
            shell_faces.append(sf)

    same_shell_non_adj = 0
    same_shell_shared1v = 0
    for sfaces in shell_faces:
        m = len(sfaces)
        tris = wpos[wfaces[sfaces]]
        tmins = tris.min(axis=1)
        tmaxs = tris.max(axis=1)
        for ii in range(m):
            fi = sfaces[ii]
            vi = set(wfaces[fi])
            for jj in range(ii + 1, m):
                if (tmaxs[ii, 0] < tmins[jj, 0] - 1e-9 or tmaxs[jj, 0] < tmins[ii, 0] - 1e-9 or
                    tmaxs[ii, 1] < tmins[jj, 1] - 1e-9 or tmaxs[jj, 1] < tmins[ii, 1] - 1e-9 or
                    tmaxs[ii, 2] < tmins[jj, 2] - 1e-9 or tmaxs[jj, 2] < tmins[ii, 2] - 1e-9):
                    continue
                fj = sfaces[jj]
                common = vi & set(wfaces[fj])
                if len(common) >= 2:
                    continue
                if len(common) == 0:
                    if _tri_tri_intersect_non_adj(*tris[ii], *tris[jj]):
                        same_shell_non_adj += 1
                elif len(common) == 1:
                    cv = next(iter(common))
                    a_o = [v for v in wfaces[fi] if v != cv]
                    b_o = [v for v in wfaces[fj] if v != cv]
                    if (_seg_tri_strict_intersect(wpos[a_o[0]], wpos[a_o[1]], wpos[cv], wpos[b_o[0]], wpos[b_o[1]]) or
                        _seg_tri_strict_intersect(wpos[b_o[0]], wpos[b_o[1]], wpos[cv], wpos[a_o[0]], wpos[a_o[1]])):
                        same_shell_shared1v += 1

    # Inter-shell exact contact graph & MST max gap
    n_sh = len(shell_faces)
    sh_tris = [wpos[wfaces[sf]] for sf in shell_faces]
    sh_bmin = [t.min(axis=(0, 1)) for t in sh_tris]
    sh_bmax = [t.max(axis=(0, 1)) for t in sh_tris]
    dist_mat = np.full((n_sh, n_sh), np.inf, dtype=np.float64)
    for i in range(n_sh):
        dist_mat[i, i] = 0.0
        ti = sh_tris[i]
        imin = ti.min(axis=1)
        imax = ti.max(axis=1)
        for j in range(i + 1, n_sh):
            gap_vec = np.maximum(0.0, np.maximum(sh_bmin[i] - sh_bmax[j], sh_bmin[j] - sh_bmax[i]))
            lb = float(np.linalg.norm(gap_vec))
            if lb > 0.08:
                dist_mat[i, j] = dist_mat[j, i] = lb
                continue
            tj = sh_tris[j]
            jmin = tj.min(axis=1)
            jmax = tj.max(axis=1)
            best = np.inf
            for a in range(len(ti)):
                for b in range(len(tj)):
                    gv = np.maximum(0.0, np.maximum(imin[a] - jmax[b], jmin[b] - imax[a]))
                    if float(np.dot(gv, gv)) >= best * best:
                        continue
                    d = _tri_tri_dist(*ti[a], *tj[b])
                    if d < best:
                        best = d
                        if best == 0.0:
                            break
                if best == 0.0:
                    break
            dist_mat[i, j] = dist_mat[j, i] = best

    # Contact components (dist <= 1e-6)
    visited_s = set()
    contact_comps = 0
    for i in range(n_sh):
        if i not in visited_s:
            contact_comps += 1
            st = [i]
            visited_s.add(i)
            while st:
                c = st.pop()
                for j in range(n_sh):
                    if j not in visited_s and dist_mat[c, j] <= 1e-6:
                        visited_s.add(j)
                        st.append(j)

    # Max gap across Minimum Spanning Tree of all shells (0.0 iff all shells form 1 touching component!)
    in_tree = {0}
    max_mst_edge = 0.0
    while len(in_tree) < n_sh:
        best_e = np.inf
        best_next = -1
        for u in in_tree:
            for v in range(n_sh):
                if v not in in_tree and dist_mat[u, v] < best_e:
                    best_e = dist_mat[u, v]
                    best_next = v
        in_tree.add(best_next)
        if best_e > max_mst_edge:
            max_mst_edge = best_e

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "shell_contact_components": contact_comps,
        "max_shell_gap_m": round(float(max_mst_edge), 6),
    }


# ---------------------------------------------------------------------------
# Fresh GLB Re-Import Audit + 2x2 Cycles Khronos PBR Neutral Preview Render
# ---------------------------------------------------------------------------
def audit_and_render_from_reimported_glb(glb_path, out_png_path, check_sculpt_out):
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
    si_gap_audit = _audit_welded_self_intersections_and_gaps(bm_weld)

    bm_raw.free()
    bm_weld.free()

    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    mat_names = [m.get("name") for m in glb_doc.get("materials", [])]
    embedded_images = len(glb_doc.get("images", []))

    # STRICT MANDATORY ZERO-DEFECT TECHNICAL GATES
    assert 1800 <= raw_tris <= 3000, f"Triangle count {raw_tris} outside 1800..3000 target!"
    assert raw_nrm_audit["opposing_normal_faces"] == 0, f"OPPOSING NORMAL FACES: {raw_nrm_audit}"
    assert raw_nrm_audit["opposing_any_corner_faces"] == 0, f"OPPOSING CORNER FACES: {raw_nrm_audit}"
    assert uv_audit["exact_uv_intersections"] == 0, f"UV INTERSECTIONS: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"ZERO-AREA UV TRIS: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVS: {uv_audit}"
    assert non_manifold_edges == 0, f"Non-manifold welded edges: {non_manifold_edges}"
    assert boundary_edges == 0, f"Boundary welded edges: {boundary_edges}"
    assert wire_edges == 0, f"Wire welded edges: {wire_edges}"
    assert degenerate_faces == 0, f"Degenerate faces: {degenerate_faces}"
    assert loose_verts == 0, f"Loose verts: {loose_verts}"
    assert inward_shells == 0, f"Inward normal shells: {inward_shells}"
    assert si_gap_audit["same_shell_non_adj"] == 0, f"SAME-SHELL NON-ADJ INTERSECTIONS: {si_gap_audit}"
    assert si_gap_audit["same_shell_shared1v"] == 0, f"SAME-SHELL SHARED-1V INTERSECTIONS: {si_gap_audit}"
    assert si_gap_audit["shell_contact_components"] == 1, f"FLOATING SHELLS: {si_gap_audit}"
    assert si_gap_audit["max_shell_gap_m"] == 0.0, f"SHELL GAP > 0: {si_gap_audit}"
    assert len(mat_names) == 1 and mat_names[0] == MATERIAL_NAME, f"Unexpected materials: {mat_names}"
    assert embedded_images == 3, f"Expected 3 embedded PNGs (albedo/orm/normal), got {embedded_images}"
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
        "same_shell_non_adj": si_gap_audit["same_shell_non_adj"],
        "same_shell_shared1v": si_gap_audit["same_shell_shared1v"],
        "shell_contact_components": si_gap_audit["shell_contact_components"],
        "max_shell_gap_m": si_gap_audit["max_shell_gap_m"],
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
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_unique_triangles": ORIG_UNIQUE_TRIS,
            "new_triangles": raw_tris,
            "triangle_reduction_vs_raw_pct": round((1.0 - raw_tris / ORIG_RAW_TRIS) * 100.0, 2),
            "triangle_reduction_vs_unique_pct": round((1.0 - raw_tris / ORIG_UNIQUE_TRIS) * 100.0, 2),
            "original_shells": ORIG_SHELLS,
            "new_welded_shells": welded_components,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }

    # 3. Render 2x2 Cycles Khronos PBR Neutral Verification Sheet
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
        bg.inputs["Color"].default_value = (0.24, 0.24, 0.25, 1.0)
        bg.inputs["Strength"].default_value = 0.85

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

    add_light("Key",  "AREA", ( 0.9, -1.65, 1.45), (50, 0,  26), 95.0, size=1.2, color=(1.0, 0.98, 0.94))
    add_light("Fill", "AREA", (-1.4, -1.15, 0.95), (64, 0, -50), 48.0, size=1.6, color=(0.90, 0.94, 1.0))
    add_light("Rim",  "AREA", (-0.5,  1.65, 1.35), (122, 0, 165), 78.0, size=1.1, color=(1.0, 0.96, 0.88))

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
        ("Front (-Y)",           ( 0.00, -1.72, 0.50), (0.00, 0.00, 0.50), 50.0),
        ("Close-up Mask Face",   ( 0.44, -0.60, 0.65), (0.14, 0.00, 0.67), 62.0),
        ("Profile +90 (+X)",     ( 1.72,  0.00, 0.50), (0.00, 0.00, 0.50), 50.0),
        ("Back 3/4 Silhouette",  (-1.05,  1.38, 0.58), (0.00, 0.00, 0.50), 50.0),
    ]

    imgs = []
    for label, loc, tgt, lens in views:
        tmp_path = OUT_DIR / f"_tmp_{label[:6].strip()}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_path).convert("RGB")
        draw = ImageDraw.Draw(im)
        draw.rectangle([8, 8, 178, 30], fill=(18, 19, 22))
        draw.text((14, 13), label, fill=(232, 226, 208))
        imgs.append(im)
        tmp_path.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024), (48, 49, 52))
    for im, (px, py) in zip(imgs, [(0, 0), (512, 0), (0, 512), (512, 512)]):
        sheet.paste(im, (px, py))
    sheet.save(out_png_path)

    return metrics


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly watertight Skewshade (stripe_grinner) mesh...")
    obj, cap_registry = build_character_mesh()

    print("[2/5] Painting 3 x 1024x1024 PBR textures (albedo, ORM, normal)...")
    albedo_path, orm_path, normal_path = paint_pbr_textures(cap_registry)
    build_pbr_material(obj, albedo_path, orm_path, normal_path)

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
