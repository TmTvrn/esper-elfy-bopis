#!/usr/bin/env python3
"""
Neon Batch-3 Art-Polish v3 Builder — Moplurk (ranger_gecko)

Surgical v3 head-fidelity polish addressing Claude's 09:30Z review at a SEPARATE path:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/
    - build_ranger_gecko_v3.py
    - ranger_gecko_b3_v3.blend (packed 3x 1024x1024 PBR textures)
    - ranger_gecko_b3_v3.glb   (single shared PBR material M_RangerGecko_B3_V3, embedded PNGs, extras)
    - textures/ranger_gecko_b3_v3_{albedo,orm,normal}.png
    - metrics.json             (100% reconciled from fresh re-imported GLB + raw binary glTF + strict SI + BVH contact)
    - preview_3q_match.png     (2x5 Color + Rec.709 Grayscale: Gallery Ref | Full-Toy 3/4 | Face Close-Up | Grin/Claws 3/4 | 2.0m Shelf)

Surgical v3 Head Fidelity Upgrades over v2 (preserving everything praised on v2):
  1. Half-lidded squinting eyes tucked snugly under the patrol cap brim / heavy flat-angled dark olive-charcoal
     upper eyelids (cutting cleanly across the top ~42% of the low-profile yellow-green almond irises — NOT
     bulging round crocodile eyes!) with small crisp black dot/short-slit pupils centered under the upper lid.
  2. Shorter, flatter, sleeker low-poly triangular/wedge muzzle tucked cleanly under the patrol cap brim
     (NOT a long round crocodile snout!) while preserving the broad upturned toothy grin, curved ivory fangs,
     and bright pale cream-tan lower jaw readable at 2.0 m shelf distance.
  3. Preserves all v2 praised elements: splayed 3-clawed hands/feet, patrol cap, 6-pouch tactical vest with
     handle, muscular camo limbs, arching striped tail with lush lime brush tuft, and zero-defect topology.
"""

import json
import math
import os
import struct
import subprocess
import sys
from collections import deque
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ==============================================================================
# 0. PATHS, CONSTANTS & DISJOINT UV ATLAS REGIONS
# ==============================================================================

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ranger_gecko.jpg"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024

# Disjoint UV Region IDs (every rectangle strictly inside [0.02, 0.98]^2 with >= 0.015 gutter)
REG_HIDE_CAMO    = 0   # Weathered charcoal-slate reptilian hide w/ warm khaki-tan leopard camo patches
REG_HEAD_SNOUT   = 1   # Lighter speckled grey-taupe head/snout/cap-crown camo w/ dark nose freckles
REG_VEST_CANVAS  = 2   # Rugged khaki-olive tactical utility vest, cargo pouches, flaps & cap headband
REG_STRAPS_DARK  = 3   # Dark olive-charcoal harness straps, dorsal grab handle, cinch belts
REG_CLAWS_TEETH  = 4   # Crisp bright weathered bone-ivory claws, fangs & grin teeth
REG_BRASS_BUCKLE = 5   # Antique field-brass pouch buckles & snap studs
REG_CHEEK_FRILLS = 6   # Sandy-khaki angular cheek-frill ruff fins
REG_BROW_OLIVE   = 7   # Heavy dark olive-charcoal hooded brow ridges & upper eyelids (NO red/maroon!)
REG_EYE_IRIS     = 8   # Wide sleepy yellow-green (#C4C83C) gecko irises
REG_EYE_PUPIL    = 9   # Crisp glossy jet-black small vertical-oval eye slits
REG_MOUTH_DARK   = 10  # Deep dark plum-charcoal mouth interior & nostril pits
REG_BRUSH_MOSS   = 11  # Upper-tier mossy-olive volumetric leafy tail brush plumes
REG_BRUSH_LIME   = 12  # Mid/lower vibrant chartreuse-to-lime leafy tail brush plumes
REG_PALE_JAW     = 13  # Distinct bright pale warm tan / cream-grey lower jaw (#A8A08E - #C5BCA8)

UV_REGIONS = {
    REG_HIDE_CAMO:    (0.020, 0.555, 0.505, 0.980),
    REG_HEAD_SNOUT:   (0.575, 0.980, 0.725, 0.980),
    REG_BRUSH_MOSS:   (0.575, 0.770, 0.505, 0.705),
    REG_BRUSH_LIME:   (0.785, 0.980, 0.505, 0.705),
    REG_VEST_CANVAS:  (0.020, 0.455, 0.020, 0.485),
    REG_STRAPS_DARK:  (0.475, 0.670, 0.020, 0.210),
    REG_PALE_JAW:     (0.475, 0.725, 0.230, 0.320),
    REG_CHEEK_FRILLS: (0.475, 0.725, 0.340, 0.405),
    REG_BROW_OLIVE:   (0.475, 0.725, 0.425, 0.485),
    REG_CLAWS_TEETH:  (0.690, 0.980, 0.020, 0.165),
    REG_BRASS_BUCKLE: (0.745, 0.980, 0.185, 0.245),
    REG_EYE_IRIS:     (0.745, 0.875, 0.265, 0.395),
    REG_EYE_PUPIL:    (0.895, 0.980, 0.265, 0.395),
    REG_MOUTH_DARK:   (0.745, 0.980, 0.415, 0.485),
}


# ==============================================================================
# 1. WATERTIGHT MANIFOLD SCULPTURAL PRIMITIVES
# ==============================================================================

def _ensure_outward_shell(bm, faces):
    """Flip face winding if signed volume of closed shell is negative."""
    bm.normal_update()
    vol = 0.0
    for f in faces:
        vs = [v.co for v in f.verts]
        v0 = vs[0]
        for k in range(1, len(vs) - 1):
            vol += v0.dot(vs[k].cross(vs[k + 1])) / 6.0
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=faces)


def add_lofted_shell(bm, reg_layer, rings, region_id, cap_bottom=True, cap_top=True,
                     smooth=True, face_reg_fn=None):
    """
    Build a strictly closed, outward-oriented watertight shell from a list of rings.
    Each ring is a list of N Vector((x, y, z)) points.
    """
    n_rings = len(rings)
    n_pts = len(rings[0])
    assert n_rings >= 2 and n_pts >= 3

    v_rings = []
    for ring in rings:
        assert len(ring) == n_pts
        v_rings.append([bm.verts.new(Vector(p)) for p in ring])

    created = []
    for r in range(n_rings - 1):
        r0 = v_rings[r]
        r1 = v_rings[r + 1]
        for i in range(n_pts):
            j = (i + 1) % n_pts
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("side", r, i) if face_reg_fn else region_id
            created.append(f)

    if cap_bottom:
        if n_pts == 4:
            r0 = v_rings[0]
            f = bm.faces.new((r0[3], r0[2], r0[1], r0[0]))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("bottom", 0, 0) if face_reg_fn else region_id
            created.append(f)
        else:
            c_bot = sum((v.co for v in v_rings[0]), Vector((0.0, 0.0, 0.0))) / n_pts
            vc = bm.verts.new(c_bot)
            r0 = v_rings[0]
            for i in range(n_pts):
                j = (i + 1) % n_pts
                f = bm.faces.new((r0[j], r0[i], vc))
                f.smooth = smooth
                f[reg_layer] = face_reg_fn("bottom", 0, i) if face_reg_fn else region_id
                created.append(f)

    if cap_top:
        if n_pts == 4:
            rt = v_rings[-1]
            f = bm.faces.new((rt[0], rt[1], rt[2], rt[3]))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("top", n_rings - 1, 0) if face_reg_fn else region_id
            created.append(f)
        else:
            c_top = sum((v.co for v in v_rings[-1]), Vector((0.0, 0.0, 0.0))) / n_pts
            vc = bm.verts.new(c_top)
            rt = v_rings[-1]
            for i in range(n_pts):
                j = (i + 1) % n_pts
                f = bm.faces.new((rt[i], rt[j], vc))
                f.smooth = smooth
                f[reg_layer] = face_reg_fn("top", n_rings - 1, i) if face_reg_fn else region_id
                created.append(f)

    _ensure_outward_shell(bm, created)
    return created


def add_pointed_loft(bm, reg_layer, base_pt, rings, tip_pt, region_id,
                     smooth=True, face_reg_fn=None):
    """
    Build a watertight pointed shell: base_pt -> rings[0] -> ... -> rings[-1] -> tip_pt.
    """
    n_rings = len(rings)
    n_pts = len(rings[0])
    v_base = bm.verts.new(Vector(base_pt))
    v_tip = bm.verts.new(Vector(tip_pt))
    v_rings = [[bm.verts.new(Vector(p)) for p in ring] for ring in rings]

    created = []
    r0 = v_rings[0]
    for i in range(n_pts):
        j = (i + 1) % n_pts
        f = bm.faces.new((r0[j], r0[i], v_base))
        f.smooth = smooth
        f[reg_layer] = face_reg_fn("bottom", 0, i) if face_reg_fn else region_id
        created.append(f)

    for r in range(n_rings - 1):
        ra = v_rings[r]
        rb = v_rings[r + 1]
        for i in range(n_pts):
            j = (i + 1) % n_pts
            f = bm.faces.new((ra[i], ra[j], rb[j], rb[i]))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("side", r, i) if face_reg_fn else region_id
            created.append(f)

    rt = v_rings[-1]
    for i in range(n_pts):
        j = (i + 1) % n_pts
        f = bm.faces.new((rt[i], rt[j], v_tip))
        f.smooth = smooth
        f[reg_layer] = face_reg_fn("top", n_rings, i) if face_reg_fn else region_id
        created.append(f)

    _ensure_outward_shell(bm, created)
    return created


def add_crisp_box(bm, reg_layer, size, matrix=None, bevel=0.005,
                  region_id=REG_VEST_CANVAS, taper_x=1.0, taper_y=1.0):
    """Crisp faceted low-poly beveled box."""
    sx, sy, sz = size
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    M = matrix if matrix is not None else Matrix.Identity(4)

    def rect4(wx, wy, z):
        return [
            M @ Vector((-wx, -wy, z)),
            M @ Vector((+wx, -wy, z)),
            M @ Vector((+wx, +wy, z)),
            M @ Vector((-wx, +wy, z)),
        ]

    if bevel <= 1e-5:
        rings = [
            rect4(hx, hy, -hz),
            rect4(hx * taper_x, hy * taper_y, +hz),
        ]
    else:
        b = min(bevel, hx * 0.30, hy * 0.30, hz * 0.30)
        rings = [
            rect4(hx - b, hy - b, -hz),
            rect4(hx, hy, -hz + b),
            rect4(hx * taper_x, hy * taper_y, +hz - b),
            rect4((hx - b) * taper_x, (hy - b) * taper_y, +hz),
        ]
    return add_lofted_shell(bm, reg_layer, rings, region_id, smooth=True)


def add_tube_along_path(bm, reg_layer, stations, segs=8, region_id=REG_HIDE_CAMO,
                        matrix=None, oval_ratios=None, cap_ends=True,
                        face_reg_fn=None, angle_offset=0.0):
    """
    Build a smooth parallel-transported watertight muscular tube along a 3D spine.
    stations: list of (Vector_pos, radius) or (Vector_pos, rx, ry).
    """
    M = matrix if matrix is not None else Matrix.Identity(4)
    pts = [Vector(st[0]) for st in stations]
    n = len(pts)
    assert n >= 2

    tangents = []
    for i in range(n):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        if t.length < 1e-9:
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t)

    ref = Vector((1.0, 0.0, 0.0)) if abs(tangents[0].x) < 0.85 else Vector((0.0, 0.0, 1.0))
    u0 = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
    v0 = tangents[0].cross(u0).normalized()
    frames = [(u0, v0)]
    for i in range(1, n):
        t_prev = tangents[i - 1]
        t_cur = tangents[i]
        u_prev, v_prev = frames[-1]
        axis = t_prev.cross(t_cur)
        if axis.length > 1e-7:
            angle = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            u_cur = (rot @ u_prev).normalized()
        else:
            u_cur = u_prev.copy()
        u_cur = (u_cur - t_cur * u_cur.dot(t_cur)).normalized()
        v_cur = t_cur.cross(u_cur).normalized()
        frames.append((u_cur, v_cur))

    rings = []
    for i, st in enumerate(stations):
        p = pts[i]
        if len(st) == 2:
            rx = ry = float(st[1])
        else:
            rx, ry = float(st[1]), float(st[2])
        if oval_ratios is not None:
            rx *= oval_ratios[0]
            ry *= oval_ratios[1]
        u_ax, v_ax = frames[i]
        ring = []
        for k in range(segs):
            a = angle_offset + 2.0 * math.pi * k / segs
            offset = u_ax * (rx * math.cos(a)) + v_ax * (ry * math.sin(a))
            ring.append(M @ (p + offset))
        rings.append(ring)

    return add_lofted_shell(
        bm, reg_layer, rings, region_id,
        cap_bottom=cap_ends, cap_top=cap_ends, smooth=True, face_reg_fn=face_reg_fn
    )


def add_ellipsoid(bm, reg_layer, radii, matrix=None, segs=8, rings_n=4,
                  region_id=REG_EYE_IRIS, face_reg_fn=None):
    """Watertight low-poly faceted ellipsoid centered at local origin."""
    M = matrix if matrix is not None else Matrix.Identity(4)
    rx, ry, rz = radii
    bot = M @ Vector((0.0, 0.0, -rz))
    top = M @ Vector((0.0, 0.0, +rz))
    rings = []
    for r in range(1, rings_n):
        phi = -0.5 * math.pi + math.pi * (r / rings_n)
        cp = math.cos(phi)
        sp = math.sin(phi)
        ring = []
        for i in range(segs):
            th = 2.0 * math.pi * i / segs
            ring.append(M @ Vector((rx * cp * math.cos(th), ry * cp * math.sin(th), rz * sp)))
        rings.append(ring)
    return add_pointed_loft(bm, reg_layer, bot, rings, top, region_id, smooth=True, face_reg_fn=face_reg_fn)


def add_tapered_claw_or_fang(bm, reg_layer, base_pos, direction, length, r_base,
                             curve_vec=None, segs=5, region_id=REG_CLAWS_TEETH,
                             matrix=None, n_mid=2, flat_ratio=0.90):
    """Watertight curved, sharp tapered bone claw, fang, tooth, or flattened cheek frill."""
    M = matrix if matrix is not None else Matrix.Identity(4)
    d = Vector(direction).normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    u = d.cross(ref).normalized()
    v = d.cross(u).normalized()
    cvec = Vector(curve_vec) if curve_vec is not None else Vector((0.0, 0.0, 0.0))

    p0 = Vector(base_pos)
    p_base_cap = M @ (p0 - d * (r_base * 0.35))
    if n_mid == 2:
        stations = [(0.00, 1.00, flat_ratio), (0.52, 0.56, flat_ratio * 0.56)]
    else:
        stations = [(0.00, 1.00, flat_ratio), (0.38, 0.72, flat_ratio * 0.70), (0.74, 0.34, flat_ratio * 0.34)]

    rings = []
    for t, su, sv in stations:
        ru, rv = r_base * su, r_base * sv
        center = p0 + d * (length * t) + cvec * (t * t)
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * k / segs
            ring.append(M @ (center + u * (ru * math.cos(a)) + v * (rv * math.sin(a))))
        rings.append(ring)
    p_tip = M @ (p0 + d * length + cvec)
    return add_pointed_loft(bm, reg_layer, p_base_cap, rings, p_tip, region_id, smooth=True)


# ==============================================================================
# 2. MOPLURK (RANGER_GECKO) V2 ANATOMICAL & COSTUME ASSEMBLIES
# ==============================================================================

def build_torso_and_neck(bm, reg_layer, M_body):
    """Chunky athletic crouched reptilian torso, pelvis, chest, and neck."""
    specs = [
        ((0.0, +0.290, 0.395), 0.095, 0.088),
        ((0.0, +0.205, 0.435), 0.122, 0.112),
        ((0.0, +0.095, 0.468), 0.136, 0.126),
        ((0.0, -0.025, 0.484), 0.144, 0.134),
        ((0.0, -0.135, 0.476), 0.132, 0.122),
        ((0.0, -0.220, 0.480), 0.092, 0.088),
        ((0.0, -0.312, 0.506), 0.078, 0.072),
    ]
    segs = 8
    rings = []
    for (cx, cy, cz), rx, rz in specs:
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * k / segs + math.pi / segs
            ca, sa = math.cos(a), math.sin(a)
            x = cx + rx * ca
            z_off = rz * sa * (1.06 if sa > 0.55 else 0.90 if sa < -0.55 else 1.0)
            ring.append(M_body @ Vector((x, cy, cz + z_off)))
        rings.append(ring)

    add_lofted_shell(bm, reg_layer, rings, REG_HIDE_CAMO, smooth=True)


def build_pouch(bm, reg_layer, M_pouch, size=(0.094, 0.060, 0.112)):
    """Sculpted 3D military utility pouch with folded flap, dark strap & brass snap."""
    sx, sy, sz = size
    add_crisp_box(
        bm, reg_layer, (sx, sy, sz),
        matrix=M_pouch, bevel=0.006, region_id=REG_VEST_CANVAS,
        taper_x=0.96, taper_y=0.96,
    )
    flap_m = (
        M_pouch
        @ Matrix.Translation((0.0, -sy * 0.14, sz * 0.28))
        @ Euler((math.radians(8.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_crisp_box(
        bm, reg_layer, (sx * 1.07, sy * 0.96, sz * 0.44),
        matrix=flap_m, bevel=0.0, region_id=REG_VEST_CANVAS,
    )
    strap_m = M_pouch @ Matrix.Translation((0.0, -sy * 0.50, -sz * 0.04))
    add_crisp_box(
        bm, reg_layer, (sx * 0.24, sy * 0.22, sz * 0.72),
        matrix=strap_m, bevel=0.0, region_id=REG_STRAPS_DARK,
    )
    stud_m = M_pouch @ Matrix.Translation((0.0, -sy * 0.57, sz * 0.10))
    add_crisp_box(
        bm, reg_layer, (sx * 0.28, sy * 0.20, sz * 0.17),
        matrix=stud_m, bevel=0.0, region_id=REG_BRASS_BUCKLE,
    )


def build_utility_vest_and_kit(bm, reg_layer, M_body):
    """6-pouch khaki-olive tactical utility harness/vest with dorsal top grab handle."""
    vest_specs = [
        ((0.0, +0.200, 0.442), 0.132, 0.122),
        ((0.0, +0.160, 0.456), 0.148, 0.138),
        ((0.0, +0.055, 0.482), 0.162, 0.150),
        ((0.0, -0.055, 0.488), 0.165, 0.152),
        ((0.0, -0.145, 0.478), 0.150, 0.138),
        ((0.0, -0.178, 0.474), 0.128, 0.118),
    ]
    segs = 8
    rings = []
    for (cx, cy, cz), rx, rz in vest_specs:
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * k / segs + math.pi / segs
            ca, sa = math.cos(a), math.sin(a)
            x = cx + rx * ca
            z = cz + rz * sa * (1.06 if sa > 0.5 else 0.94)
            ring.append(M_body @ Vector((x, cy, z)))
        rings.append(ring)

    def vest_face_reg(kind, r, i):
        return REG_STRAPS_DARK if r in (0, 4) else REG_VEST_CANVAS

    add_lofted_shell(bm, reg_layer, rings, REG_VEST_CANVAS, smooth=True, face_reg_fn=vest_face_reg)

    # Raised padded harness bands across back & chest
    for y_band, rx, rz, cz in [
        (+0.115, 0.172, 0.160, 0.468),
        (-0.085, 0.174, 0.162, 0.484),
    ]:
        b_rings = []
        for dy, sc in [(-0.022, 0.96), (0.000, 1.00), (+0.022, 0.96)]:
            ring = []
            for k in range(segs):
                a = 2.0 * math.pi * k / segs + math.pi / segs
                ring.append(M_body @ Vector((rx * sc * math.cos(a), y_band + dy, cz + rz * sc * math.sin(a))))
            b_rings.append(ring)
        add_lofted_shell(bm, reg_layer, b_rings, REG_VEST_CANVAS, smooth=True)

    # Spine webbing strip & front chest straps
    spine_strap_m = (
        M_body
        @ Matrix.Translation((0.0, +0.020, 0.626))
        @ Euler((math.radians(-6.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_crisp_box(bm, reg_layer, (0.068, 0.305, 0.026), matrix=spine_strap_m, bevel=0.0, region_id=REG_STRAPS_DARK)

    for side in (-1.0, +1.0):
        sh_m = (
            M_body
            @ Matrix.Translation((side * 0.110, -0.150, 0.526))
            @ Euler((math.radians(22.0), math.radians(-side * 28.0), math.radians(side * 16.0)), "XYZ").to_matrix().to_4x4()
        )
        add_crisp_box(bm, reg_layer, (0.044, 0.140, 0.028), matrix=sh_m, bevel=0.0, region_id=REG_STRAPS_DARK)

    # Dorsal Top Grab Handle Loop
    handle_base = (
        M_body
        @ Matrix.Translation((0.0, +0.075, 0.632))
        @ Euler((math.radians(-10.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_crisp_box(bm, reg_layer, (0.036, 0.032, 0.074), matrix=handle_base @ Matrix.Translation((0.0, +0.065, 0.030)), bevel=0.0, region_id=REG_STRAPS_DARK)
    add_crisp_box(bm, reg_layer, (0.036, 0.032, 0.074), matrix=handle_base @ Matrix.Translation((0.0, -0.065, 0.030)), bevel=0.0, region_id=REG_STRAPS_DARK)
    add_crisp_box(bm, reg_layer, (0.042, 0.170, 0.030), matrix=handle_base @ Matrix.Translation((0.0, 0.0, 0.068)), bevel=0.004, region_id=REG_STRAPS_DARK)

    # Six Sculpted 3D Utility Cargo Pouches
    for side in (-1.0, +1.0):
        out_yaw = math.radians(-90.0 if side < 0 else +90.0)
        m_upper = (
            M_body
            @ Matrix.Translation((side * 0.164, +0.105, 0.544))
            @ Euler((math.radians(-6.0), math.radians(side * 18.0), out_yaw), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_upper, size=(0.094, 0.060, 0.108))

        m_lower = (
            M_body
            @ Matrix.Translation((side * 0.172, +0.065, 0.382))
            @ Euler((math.radians(4.0), math.radians(-side * 14.0), out_yaw + math.radians(side * 8.0)), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_lower, size=(0.104, 0.068, 0.122))

        m_chest = (
            M_body
            @ Matrix.Translation((side * 0.092, -0.105, 0.354))
            @ Euler((math.radians(14.0), math.radians(-side * 12.0), out_yaw + math.radians(side * 42.0)), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_chest, size=(0.090, 0.062, 0.102))


def build_head_and_patrol_cap(bm, reg_layer, M_head):
    """
    Moplurk v3 Surgical Head + Patrol Cap honoring ranger_gecko.jpg & Claude's 09:30Z review:
      1. Shorter, flatter, sleeker low-poly triangular/wedge muzzle with a flat dorsal nose bridge
         tucked cleanly under the patrol cap brim (NO long round crocodile snout!).
      2. Low-profile, narrow horizontal almond/half-lidded squinting yellow-green eyes (#C4C83C)
         nestled directly under the patrol cap brim / heavy flat-angled dark olive-charcoal upper
         eyelids cutting straight across the top ~42% of the iris (NO bulging round crocodile eyes!),
         with small crisp black dot/short vertical slit pupils centered neatly under the upper lid.
      3. Preserves v2's praised broad upturned toothy grin, 2 bold curved ivory fangs + 10 crisp upper
         teeth against a deep dark mouth interior, and bright pale cream-tan lower jaw (NO underbite!).
      4. Preserves tucked sandy-khaki cheek-ruff fins and snug angular camo patrol cap + khaki headband.
    """
    # 1. Shorter, Flatter, Sleeker Low-Poly Wedge Cranium & Tapered Muzzle (strictly monotonic in Y)
    #    (y_pos, z_center, rx_width, rz_top, rz_bot, top_flat)
    skull_specs = [
        (+0.110, +0.020, 0.104, 0.066, 0.060, 0.86),  # Occiput / back of skull
        (+0.052, +0.024, 0.134, 0.070, 0.058, 0.88),  # Broad cheek cranium (snug under cap)
        (-0.012, +0.021, 0.128, 0.056, 0.034, 0.85),  # Mid-orbit / sleek recessed orbital cheek
        (-0.068, +0.014, 0.094, 0.041, 0.022, 0.82),  # Crisp narrow flat-angled dorsal nose bridge
        (-0.118, +0.007, 0.072, 0.031, 0.016, 0.78),  # Compact sleek wedge mid-muzzle
        (-0.158, +0.002, 0.052, 0.023, 0.013, 0.76),  # Nostril wedge front
        (-0.178, -0.002, 0.036, 0.016, 0.010, 0.75),  # Crisp compact blunt triangular nose tip
    ]
    segs = 8
    rings = []
    for y_pos, zc, rx, rzt, rzb, ftop in skull_specs:
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * k / segs + math.pi / segs
            ca, sa = math.cos(a), math.sin(a)
            x = rx * ca
            if sa >= 0.0:
                # Crisp flat horizontal top nose bridge facet sloping cleanly into orbital sides
                sa_flat = min(sa, 0.78) / 0.78
                z = zc + rzt * sa_flat * ftop
            else:
                z = zc - rzb * ((-sa) ** 0.90)
            ring.append(M_head @ Vector((x, y_pos, z)))
        rings.append(ring)
    add_lofted_shell(bm, reg_layer, rings, REG_HEAD_SNOUT, smooth=True)

    # 2. Dark Sculpted Nostril Pits (crisp paired ovals seated cleanly on the compact wedge nose tip)
    for side in (-1.0, +1.0):
        m_nos = (
            M_head
            @ Matrix.Translation((side * 0.020, -0.158, +0.014))
            @ Euler((math.radians(28.0), math.radians(-side * 22.0), math.radians(-side * 12.0)), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(bm, reg_layer, (0.0090, 0.0105, 0.0070), matrix=m_nos, segs=6, rings_n=3, region_id=REG_MOUTH_DARK)

    # 3. Broad Mischievous UP-CURVED Grinning Mouth Cavity (dark plum-charcoal smile!)
    mouth_specs = [
        (+0.034, +0.000, 0.112, 0.020),  # High upturned smile corner right under cheeks
        (-0.022, -0.014, 0.104, 0.024),  # Mid-cheek rising grin
        (-0.076, -0.021, 0.084, 0.024),  # Broad smiling mid-snout
        (-0.126, -0.021, 0.064, 0.021),  # Front fang zone
        (-0.162, -0.016, 0.042, 0.015),  # Front smile tip
    ]
    m_rings = []
    for y_p, z_c, rx, rz in mouth_specs:
        m_rings.append([
            M_head @ Vector((rx * math.cos(2.0 * math.pi * k / 8 + math.pi / 8),
                             y_p,
                             z_c + rz * math.sin(2.0 * math.pi * k / 8 + math.pi / 8)))
            for k in range(8)
        ])
    add_lofted_shell(bm, reg_layer, m_rings, REG_MOUTH_DARK, smooth=True)

    # 4. Distinct BRIGHT PALE LOWER JAW (REG_PALE_JAW: #A8A08E - #C5BCA8!)
    #    Tucked cleanly INSIDE the compact upper wedge lip width (no underbite!) while preserving
    #    bold pale-jaw + dark-grin contrast readable at 2.0 m shelf distance!
    jaw_specs = [
        (+0.064, -0.020, 0.106, 0.024, 0.030),  # Pale jaw hinge curving up into cheeks
        (+0.004, -0.036, 0.098, 0.019, 0.028),  # Broad pale lower mandible
        (-0.054, -0.047, 0.080, 0.017, 0.025),  # Sculpted pale mid-jaw curving under smile
        (-0.108, -0.045, 0.060, 0.016, 0.022),  # Tapered pale chin body
        (-0.146, -0.036, 0.040, 0.013, 0.018),  # Sleek tapered pale chin front
        (-0.163, -0.028, 0.024, 0.009, 0.012),  # Chin tip
    ]
    j_rings = []
    for y_p, z_c, rx, rzt, rzb in jaw_specs:
        ring = []
        for k in range(8):
            a = 2.0 * math.pi * k / 8 + math.pi / 8
            ca, sa = math.cos(a), math.sin(a)
            z = z_c + (rzt * sa if sa >= 0.0 else rzb * sa)
            ring.append(M_head @ Vector((rx * ca, y_p, z)))
        j_rings.append(ring)
    add_lofted_shell(bm, reg_layer, j_rings, REG_PALE_JAW, smooth=True)

    # 5. Bold Toothy Grin: 2 Prominent Curved Ivory Fangs + 10 Crisp Upper Grin Teeth stepping UP the smile!
    for side in (-1.0, +1.0):
        # Prominent curved downward front canine fang framing the compact wedge muzzle
        add_tapered_claw_or_fang(
            bm, reg_layer,
            base_pos=(side * 0.052, -0.128, -0.008),
            direction=(side * 0.05, -0.05, -1.0),
            length=0.068,
            r_base=0.0145,
            curve_vec=(-side * 0.006, +0.007, 0.0),
            segs=5,
            region_id=REG_CLAWS_TEETH,
            matrix=M_head,
            n_mid=2,
        )
        # 5 crisp pale upper teeth per side following the upturned smile curve cleanly!
        teeth_specs = [
            ((side * 0.014, -0.158, -0.007), (side * 0.05, -0.14, -1.0), 0.023, 0.0080),
            ((side * 0.033, -0.146, -0.009), (side * 0.10, -0.10, -1.0), 0.025, 0.0084),
            ((side * 0.070, -0.094, -0.009), (side * 0.22, -0.06, -1.0), 0.028, 0.0094),
            ((side * 0.088, -0.056, -0.003), (side * 0.25, -0.03, -1.0), 0.027, 0.0090),
            ((side * 0.100, -0.018, +0.005), (side * 0.28, -0.01, -1.0), 0.024, 0.0084),
        ]
        for pos, dvec, tlen, trad in teeth_specs:
            add_tapered_claw_or_fang(
                bm, reg_layer,
                base_pos=pos,
                direction=dvec,
                length=tlen,
                r_base=trad,
                segs=4,
                region_id=REG_CLAWS_TEETH,
                matrix=M_head,
                n_mid=2,
            )

    # 6. Half-Lidded Squinting Horizontal Almond Eyes Tucked Under the Cap Brim (NO bulging crocodile eyes!)
    #    Low-profile yellow-green iris (#C4C83C) nestled tightly against the orbital slope, sliced straight
    #    across the top ~40% by a heavy flat-angled dark olive-charcoal upper eyelid hood right beneath
    #    the patrol cap headband, with a small crisp black dot/short vertical slit pupil centered under the lid!
    for side in (-1.0, +1.0):
        eye_yaw = math.radians(-side * 22.0)
        # (a) Crisp dark lower/outer orbital eyelid rim framing the narrow horizontal almond crescent
        m_sock = (
            M_head
            @ Matrix.Translation((side * 0.064, -0.060, +0.035))
            @ Euler((math.radians(4.0), math.radians(side * 3.0), eye_yaw), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(
            bm, reg_layer, (0.045, 0.020, 0.024),
            matrix=m_sock, segs=8, rings_n=4, region_id=REG_STRAPS_DARK,
        )
        # (b) Low-profile horizontally elongated yellow-green (#C4C83C) almond iris (tucked flush, NOT bulging!)
        m_eye = (
            M_head
            @ Matrix.Translation((side * 0.066, -0.066, +0.038))
            @ Euler((math.radians(4.0), math.radians(side * 3.0), eye_yaw), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(
            bm, reg_layer, (0.042, 0.019, 0.022),
            matrix=m_eye, segs=8, rings_n=4, region_id=REG_EYE_IRIS,
        )
        # (c) Small crisp glossy black dot / short vertical slit pupil centered on the EXPOSED yellow-green
        #     almond crescent right beneath the straight heavy upper eyelid edge (clearly visible on BOTH eyes!)
        m_pupil = m_eye @ Matrix.Translation((side * 0.019, -0.0165, -0.0045))
        add_ellipsoid(
            bm, reg_layer, (0.0068, 0.0068, 0.0102),
            matrix=m_pupil, segs=6, rings_n=3, region_id=REG_EYE_PUPIL,
        )
        # (d) Heavy flat-angled dark OLIVE-CHARCOAL upper eyelid / brow hood cutting straight across
        #     the top ~40% of the yellow-green iris and tucking right up under the patrol cap brim!
        m_brow = (
            M_head
            @ Matrix.Translation((side * 0.070, -0.062, +0.055))
            @ Euler(
                (math.radians(-6.0), math.radians(-side * 12.0), math.radians(-side * 22.0)),
                "XYZ",
            ).to_matrix().to_4x4()
        )
        add_crisp_box(
            bm, reg_layer, (0.106, 0.068, 0.025),
            matrix=m_brow, bevel=0.004, region_id=REG_BROW_OLIVE,
            taper_x=0.94, taper_y=0.88,
        )

    # 7. Tucked, Swept-Back Sandy-Khaki Cheek-Frill Ruff Fins (3 neat triangular fins per cheek!)
    for side in (-1.0, +1.0):
        for bpos, dvec, flen, frad in [
            ((side * 0.104, +0.032, +0.042), (side * 0.76, +0.50, +0.40), 0.084, 0.024),
            ((side * 0.112, +0.028, +0.012), (side * 0.84, +0.46, +0.04), 0.096, 0.027),
            ((side * 0.100, +0.032, -0.018), (side * 0.78, +0.48, -0.28), 0.076, 0.022),
        ]:
            add_tapered_claw_or_fang(
                bm, reg_layer,
                base_pos=bpos,
                direction=dvec,
                length=flen,
                r_base=frad,
                curve_vec=(0.0, +0.012, 0.0),
                segs=4,
                region_id=REG_CHEEK_FRILLS,
                matrix=M_head,
                n_mid=2,
                flat_ratio=0.52,
            )

    # 8. Iconic Ranger Patrol Cap / Military Field Kepi seated SNUG right over the heavy upper eyelids!
    m_cap = (
        M_head
        @ Matrix.Translation((0.0, +0.014, +0.062))
        @ Euler((math.radians(5.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    cap_segs = 8
    # (a) Sturdy khaki-tan headband resting flush above the squinting eyes like a cap brim
    b_rings = []
    for z_h, rx, ry in [(0.000, 0.112, 0.112), (0.007, 0.126, 0.122), (0.038, 0.128, 0.124), (0.045, 0.116, 0.114)]:
        b_rings.append([
            m_cap @ Vector((rx * math.cos(2.0 * math.pi * k / cap_segs + math.pi / cap_segs),
                            ry * math.sin(2.0 * math.pi * k / cap_segs + math.pi / cap_segs), z_h))
            for k in range(cap_segs)
        ])
    add_lofted_shell(bm, reg_layer, b_rings, REG_VEST_CANVAS, smooth=True)

    # (b) Sleeker low-slung angular faceted camo patrol-cap crown hugging the headband cleanly
    c_rings = []
    for z_h, rx, ry, y_off in [
        (0.040, 0.114, 0.112, 0.000),
        (0.052, 0.132, 0.132, -0.006),
        (0.094, 0.140, 0.146, -0.014),
        (0.106, 0.122, 0.128, -0.016),
    ]:
        ring = []
        for k in range(cap_segs):
            a = 2.0 * math.pi * k / cap_segs + math.pi / cap_segs
            z_mod = z_h + (0.012 if math.sin(a) < -0.3 else -0.008 if math.sin(a) > 0.3 else 0.0)
            ring.append(m_cap @ Vector((rx * math.cos(a), ry * math.sin(a) + y_off, z_mod)))
        c_rings.append(ring)
    add_lofted_shell(bm, reg_layer, c_rings, REG_HIDE_CAMO, smooth=True)


def build_splayed_hand_or_foot(bm, reg_layer, ankle_local, forward_dir_xy, M_body,
                               scale=1.0, toe_spread_deg=44.0, is_front_hand=False):
    """
    Build a LARGE, widely splayed, angular bony 3-fingered hand or 3-toed foot matching ranger_gecko.jpg:
      - Chunky arched angular charcoal-slate fingers (taking ~65% of digit length — NO suction pads!)
      - Bold chunky triangular pale bone-ivory claws (~35% of digit length) gripping cleanly at Z ≈ 0.000!
    """
    fwd = Vector((forward_dir_xy[0], forward_dir_xy[1], 0.0)).normalized()
    right = Vector((fwd.y, -fwd.x, 0.0)).normalized()
    ankle = Vector(ankle_local)

    # 1. Chunky angular metacarpal / palm hub fused onto wrist/ankle
    pad_w = (0.118 if is_front_hand else 0.106) * scale
    pad_l = (0.108 if is_front_hand else 0.098) * scale
    pad_h = 0.058 * scale
    pad_center = Vector((ankle.x + fwd.x * 0.026 * scale, ankle.y + fwd.y * 0.026 * scale, pad_h * 0.50))
    yaw = math.atan2(fwd.y, fwd.x) + math.pi * 0.5
    m_pad = M_body @ Matrix.Translation(pad_center) @ Matrix.Rotation(yaw, 4, "Z")
    add_crisp_box(
        bm, reg_layer, (pad_w, pad_l, pad_h),
        matrix=m_pad, bevel=0.010 * scale, region_id=REG_HIDE_CAMO,
        taper_x=0.82, taper_y=0.84,
    )

    # 2. Three LARGE widely splayed chunky arched angular bony fingers/toes + bold triangular bone claws!
    finger_specs = [
        (-toe_spread_deg, 0.92),
        (0.0,             1.12),
        (+toe_spread_deg, 0.94),
    ]
    base_len = (0.132 if is_front_hand else 0.106) * scale
    claw_base_len = (0.072 if is_front_hand else 0.068) * scale

    for ang_deg, len_mult in finger_specs:
        ang = math.radians(ang_deg)
        t_dir = (fwd * math.cos(ang) + right * math.sin(ang)).normalized()
        t_len = base_len * len_mult

        # Chunky arched bony finger (rises cleanly to angular knuckle, angles down into bold claw socket!)
        p_root = Vector((pad_center.x + t_dir.x * 0.014 * scale, pad_center.y + t_dir.y * 0.014 * scale, 0.038 * scale))
        p_mid  = Vector((p_root.x + t_dir.x * t_len * 0.54, p_root.y + t_dir.y * t_len * 0.54, 0.046 * scale))
        p_knuc = Vector((p_root.x + t_dir.x * t_len,        p_root.y + t_dir.y * t_len,        0.025 * scale))

        add_tube_along_path(
            bm, reg_layer,
            [
                (p_root, 0.031 * scale, 0.026 * scale),
                (p_mid,  0.028 * scale, 0.024 * scale),
                (p_knuc, 0.024 * scale, 0.021 * scale),
            ],
            segs=5, region_id=REG_HIDE_CAMO, matrix=M_body,
        )

        # Bold chunky triangular pale bone-ivory claw gripping Z = 0.000!
        claw_len = claw_base_len * len_mult
        dz_target = -(p_knuc.z + 0.002 * scale)
        z_comp = max(-0.52, min(-0.24, dz_target / max(claw_len, 1e-4)))
        xy_comp = math.sqrt(max(0.05, 1.0 - z_comp * z_comp))
        claw_dir = Vector((t_dir.x * xy_comp, t_dir.y * xy_comp, z_comp)).normalized()

        add_tapered_claw_or_fang(
            bm, reg_layer,
            base_pos=(p_knuc.x - t_dir.x * 0.008 * scale, p_knuc.y - t_dir.y * 0.008 * scale, p_knuc.z + 0.002 * scale),
            direction=claw_dir,
            length=claw_len,
            r_base=0.024 * scale,
            curve_vec=(0.0, 0.0, -0.003 * scale),
            segs=5,
            region_id=REG_CLAWS_TEETH,
            matrix=M_body,
            n_mid=2,
        )


def build_four_muscular_limbs(bm, reg_layer, M_body):
    """
    Four chunky muscular crouching reptilian limbs + FOUR LARGE SPLAYED CLAWED HANDS/FEET
    with compact dynamic silhouette (~0.95 Z height ratio matching ranger_gecko.jpg & live pack!).
    """
    # 1. Rear-Right Hind Leg (-X_loc: viewer's LEFT hero crouched muscular haunch!)
    hl_viewer = [
        ((-0.070, +0.215, 0.415), 0.088, 0.084),
        ((-0.148, +0.268, 0.348), 0.086, 0.080),
        ((-0.216, +0.310, 0.258), 0.076, 0.070),
        ((-0.192, +0.282, 0.165), 0.065, 0.060),
        ((-0.170, +0.252, 0.082), 0.054, 0.050),
        ((-0.166, +0.238, 0.028), 0.050, 0.047),
    ]
    add_tube_along_path(bm, reg_layer, hl_viewer, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_hand_or_foot(
        bm, reg_layer, (-0.166, +0.236, 0.0), (-0.54, -0.84), M_body,
        scale=1.14, toe_spread_deg=41.0, is_front_hand=False,
    )

    # 2. Rear-Left Hind Leg (+X_loc: tucked rear-center under belly)
    hl_far = [
        ((+0.070, +0.195, 0.408), 0.082, 0.078),
        ((+0.135, +0.220, 0.335), 0.076, 0.072),
        ((+0.188, +0.232, 0.245), 0.068, 0.064),
        ((+0.172, +0.198, 0.155), 0.058, 0.054),
        ((+0.158, +0.152, 0.080), 0.050, 0.046),
        ((+0.155, +0.130, 0.028), 0.046, 0.043),
    ]
    add_tube_along_path(bm, reg_layer, hl_far, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_hand_or_foot(
        bm, reg_layer, (+0.155, +0.126, 0.0), (+0.15, -0.99), M_body,
        scale=1.06, toe_spread_deg=38.0, is_front_hand=False,
    )

    # 3. Front-Right Foreleg (-X_loc: viewer's front-center HERO reaching hand!)
    fl_viewer = [
        ((-0.110, -0.100, 0.445), 0.074, 0.070),
        ((-0.162, -0.072, 0.348), 0.068, 0.064),
        ((-0.190, -0.044, 0.242), 0.062, 0.058),
        ((-0.176, -0.112, 0.152), 0.056, 0.052),
        ((-0.164, -0.178, 0.080), 0.051, 0.047),
        ((-0.162, -0.208, 0.028), 0.049, 0.046),
    ]
    add_tube_along_path(bm, reg_layer, fl_viewer, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_hand_or_foot(
        bm, reg_layer, (-0.162, -0.212, 0.0), (-0.34, -0.94), M_body,
        scale=1.32, toe_spread_deg=47.0, is_front_hand=True,
    )

    # 4. Front-Left Foreleg (+X_loc: far-right bold reaching prowling hand!)
    fl_far = [
        ((+0.106, -0.128, 0.438), 0.070, 0.066),
        ((+0.144, -0.140, 0.338), 0.064, 0.060),
        ((+0.160, -0.160, 0.232), 0.058, 0.054),
        ((+0.156, -0.240, 0.142), 0.054, 0.050),
        ((+0.152, -0.312, 0.078), 0.049, 0.046),
        ((+0.150, -0.344, 0.028), 0.047, 0.044),
    ]
    add_tube_along_path(bm, reg_layer, fl_far, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_hand_or_foot(
        bm, reg_layer, (+0.150, -0.348, 0.0), (+0.10, -0.99), M_body,
        scale=1.26, toe_spread_deg=47.0, is_front_hand=True,
    )


def add_volumetric_leaf_plume(bm, reg_layer, root_pos, dir_vec, length, width,
                              thickness, curve_vec, region_id, matrix=None):
    """Solid, watertight, 3D volumetric leafy fern-brush plume."""
    M = matrix if matrix is not None else Matrix.Identity(4)
    d = Vector(dir_vec).normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(d.x) < 0.8 else Vector((0.0, 1.0, 0.0))
    u = d.cross(ref).normalized()
    v = d.cross(u).normalized()
    cvec = Vector(curve_vec)
    p0 = Vector(root_pos)

    base_pt = M @ (p0 - d * 0.018)
    ring_specs = [
        (0.24, width * 0.88, thickness * 0.90),
        (0.62, width * 0.72, thickness * 0.68),
    ]
    rings = []
    for t, hw, ht in ring_specs:
        c = p0 + d * (length * t) + cvec * (t * t)
        rings.append([
            M @ (c + u * hw),
            M @ (c + v * ht),
            M @ (c - u * hw),
            M @ (c - v * ht),
        ])
    tip_pt = M @ (p0 + d * length + cvec)
    return add_pointed_loft(bm, reg_layer, base_pt, rings, tip_pt, region_id, smooth=True)


def build_tail_and_volumetric_brush(bm, reg_layer, M_body):
    """Long arching leopard-camo tail sweeping high over the back and cap into lush mossy-lime brush tuft."""
    tail_stations = [
        ((+0.000, +0.260, 0.410), 0.092, 0.086),
        ((+0.000, +0.358, 0.472), 0.082, 0.076),
        ((-0.012, +0.440, 0.585), 0.074, 0.070),
        ((-0.014, +0.474, 0.730), 0.068, 0.064),
        ((-0.008, +0.438, 0.875), 0.064, 0.060),
        ((+0.000, +0.330, 0.980), 0.060, 0.056),
        ((+0.006, +0.175, 1.038), 0.058, 0.055),
        ((+0.014, +0.005, 1.055), 0.059, 0.055),
        ((+0.024, -0.165, 1.044), 0.062, 0.058),
        ((+0.036, -0.320, 1.018), 0.068, 0.062),
        ((+0.048, -0.440, 0.974), 0.078, 0.070),
        ((+0.056, -0.520, 0.918), 0.072, 0.066),
        ((+0.060, -0.554, 0.862), 0.046, 0.044),
    ]
    add_tube_along_path(bm, reg_layer, tail_stations, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)

    bulb_center = Vector((+0.052, -0.486, 0.944))

    tier1_specs = [
        ((-0.054, +0.064, +0.018), (-0.44, +0.24, -0.86), 0.148, 0.038, 0.028, (-0.014, +0.008, -0.018)),
        ((+0.054, +0.064, +0.018), (+0.44, +0.24, -0.86), 0.148, 0.038, 0.028, (+0.014, +0.008, -0.018)),
        ((-0.062, +0.006, +0.012), (-0.46, -0.08, -0.88), 0.168, 0.040, 0.028, (-0.012, -0.008, -0.020)),
        ((+0.062, +0.006, +0.012), (+0.46, -0.08, -0.88), 0.168, 0.040, 0.028, (+0.012, -0.008, -0.020)),
        ((-0.048, -0.056, +0.002), (-0.36, -0.36, -0.86), 0.162, 0.038, 0.026, (-0.010, -0.014, -0.018)),
        ((+0.048, -0.056, +0.002), (+0.36, -0.36, -0.86), 0.162, 0.038, 0.026, (+0.010, -0.014, -0.018)),
        ((+0.000, +0.072, +0.016), (+0.00, +0.34, -0.94), 0.142, 0.036, 0.026, (+0.000, +0.012, -0.016)),
        ((+0.000, -0.082, -0.008), (+0.00, -0.46, -0.88), 0.156, 0.038, 0.026, (+0.000, -0.018, -0.018)),
    ]
    for off, dvec, plen, pw, pt, cvec in tier1_specs:
        add_volumetric_leaf_plume(
            bm, reg_layer, bulb_center + Vector(off), dvec, plen, pw, pt, cvec,
            region_id=REG_BRUSH_MOSS, matrix=M_body,
        )

    tier2_specs = [
        ((-0.044, +0.036, -0.018), (-0.28, +0.16, -0.94), 0.184, 0.042, 0.030, (-0.008, +0.006, -0.020)),
        ((+0.044, +0.036, -0.018), (+0.28, +0.16, -0.94), 0.184, 0.042, 0.030, (+0.008, +0.006, -0.020)),
        ((-0.048, -0.018, -0.026), (-0.28, -0.16, -0.94), 0.198, 0.044, 0.030, (-0.010, -0.010, -0.022)),
        ((+0.048, -0.018, -0.026), (+0.28, -0.16, -0.94), 0.198, 0.044, 0.030, (+0.010, -0.010, -0.022)),
        ((+0.000, +0.048, -0.016), (+0.00, +0.24, -0.97), 0.176, 0.040, 0.028, (+0.000, +0.010, -0.018)),
        ((-0.028, -0.072, -0.030), (-0.16, -0.40, -0.90), 0.188, 0.040, 0.028, (-0.006, -0.016, -0.020)),
        ((+0.028, -0.072, -0.030), (+0.16, -0.40, -0.90), 0.188, 0.040, 0.028, (+0.006, -0.016, -0.020)),
    ]
    for off, dvec, plen, pw, pt, cvec in tier2_specs:
        add_volumetric_leaf_plume(
            bm, reg_layer, bulb_center + Vector(off), dvec, plen, pw, pt, cvec,
            region_id=REG_BRUSH_LIME, matrix=M_body,
        )

    tier3_specs = [
        ((+0.000, -0.006, -0.052), (+0.00, -0.04, -0.99), 0.198, 0.042, 0.030, (+0.000, -0.008, -0.018)),
        ((-0.026, +0.018, -0.048), (-0.14, +0.10, -0.98), 0.182, 0.038, 0.028, (-0.005, +0.005, -0.016)),
        ((+0.026, +0.018, -0.048), (+0.14, +0.10, -0.98), 0.182, 0.038, 0.028, (+0.005, +0.005, -0.016)),
        ((-0.018, -0.048, -0.054), (-0.10, -0.26, -0.96), 0.206, 0.040, 0.028, (-0.004, -0.012, -0.018)),
        ((+0.018, -0.048, -0.054), (+0.10, -0.26, -0.96), 0.206, 0.040, 0.028, (+0.004, -0.012, -0.018)),
    ]
    for off, dvec, plen, pw, pt, cvec in tier3_specs:
        add_volumetric_leaf_plume(
            bm, reg_layer, bulb_center + Vector(off), dvec, plen, pw, pt, cvec,
            region_id=REG_BRUSH_LIME, matrix=M_body,
        )


# ==============================================================================
# 3. EXACT NON-OVERLAPPING UV CHART PROJECTOR & REGION SHELF-PACKER
# ==============================================================================

def _poly_2d_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        a += x0 * y1 - x1 * y0
    return 0.5 * a


def _clip_polygon_halfplane(poly, a, b):
    if not poly:
        return []
    ex, ey = b[0] - a[0], b[1] - a[1]

    def inside(p):
        return (p[0] - a[0]) * ey - (p[1] - a[1]) * ex <= 1e-13

    def intersect(p1, p2):
        d1 = (p1[0] - a[0]) * ey - (p1[1] - a[1]) * ex
        d2 = (p2[0] - a[0]) * ey - (p2[1] - a[1]) * ex
        denom = d1 - d2
        if abs(denom) < 1e-15:
            return p1
        t = d1 / denom
        return (p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1]))

    out = []
    n = len(poly)
    for i in range(n):
        cur = poly[i]
        nxt = poly[(i + 1) % n]
        c_in = inside(cur)
        n_in = inside(nxt)
        if c_in and n_in:
            out.append(nxt)
        elif c_in and not n_in:
            out.append(intersect(cur, nxt))
        elif not c_in and n_in:
            out.append(intersect(cur, nxt))
            out.append(nxt)
    return out


def _sutherland_hodgman_overlap_area(tri_a, tri_b):
    poly = list(tri_a)
    if _poly_2d_area(poly) < 0.0:
        poly.reverse()
    clip = list(tri_b)
    if _poly_2d_area(clip) < 0.0:
        clip.reverse()
    for i in range(3):
        poly = _clip_polygon_halfplane(poly, clip[i], clip[(i + 1) % 3])
        if len(poly) < 3:
            return 0.0
    return abs(_poly_2d_area(poly))


def _project_chart_2d(faces):
    n_avg = Vector((0.0, 0.0, 0.0))
    for f in faces:
        n_avg += f.normal * f.calc_area()
    if n_avg.length < 1e-12:
        n_avg = faces[0].normal.copy()
    n_avg.normalize()

    ref = Vector((0.0, 0.0, 1.0)) if abs(n_avg.z) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = ref.cross(n_avg).normalized()
    v_ax = n_avg.cross(u_ax).normalized()

    face_pts = {}
    all_u, all_v = [], []
    for f in faces:
        pts = [(l.vert.co.dot(u_ax), l.vert.co.dot(v_ax)) for l in f.loops]
        if _poly_2d_area(pts) <= 1e-10:
            return None
        face_pts[f] = pts
        for u, v in pts:
            all_u.append(u)
            all_v.append(v)

    if len(faces) > 1:
        tris = [face_pts[f] for f in faces]
        for i in range(len(tris)):
            for j in range(i + 1, len(tris)):
                if _sutherland_hodgman_overlap_area(tris[i], tris[j]) > 1e-11:
                    return None

    return (face_pts, (min(all_u), min(all_v)), (max(all_u), max(all_v)))


def assign_region_packed_uvs(bm, reg_layer):
    """Partition all triangulated faces into strictly injective low-curvature charts per region."""
    uv_layer = bm.loops.layers.uv.verify()
    bm.normal_update()
    bm.faces.ensure_lookup_table()

    reg_faces = {rid: [] for rid in UV_REGIONS}
    for f in bm.faces:
        reg_faces[f[reg_layer]].append(f)

    max_chart_angle = math.radians(38.0)
    max_chart_faces = 18

    for rid, faces in reg_faces.items():
        if not faces:
            continue
        u0, u1, v0, v1 = UV_REGIONS[rid]
        reg_w = u1 - u0
        reg_h = v1 - v0

        fset = set(faces)
        visited = set()
        charts = []

        for seed in faces:
            if seed in visited:
                continue
            chart = [seed]
            visited.add(seed)
            seed_n = seed.normal.copy()
            queue = [seed]
            while queue and len(chart) < max_chart_faces:
                cur = queue.pop(0)
                for e in cur.edges:
                    for nb in e.link_faces:
                        if nb in visited or nb not in fset:
                            continue
                        if cur.normal.dot(nb.normal) < math.cos(max_chart_angle):
                            continue
                        if seed_n.dot(nb.normal) < math.cos(math.radians(50.0)):
                            continue
                        if len(chart) >= max_chart_faces:
                            break
                        trial = chart + [nb]
                        if _project_chart_2d(trial) is not None:
                            chart.append(nb)
                            visited.add(nb)
                            queue.append(nb)

            proj = _project_chart_2d(chart)
            if proj is None:
                for sf in chart:
                    sp = _project_chart_2d([sf])
                    assert sp is not None, "Degenerate face during UV projection"
                    charts.append(sp)
            else:
                charts.append(proj)

        items = []
        for face_pts, bmin, bmax in charts:
            w = max(bmax[0] - bmin[0], 1e-4)
            h = max(bmax[1] - bmin[1], 1e-4)
            items.append([w, h, bmin, face_pts])
        items.sort(key=lambda it: -it[1])

        pad = 0.0022

        def try_pack(scale):
            x = pad
            y = pad
            row_h = 0.0
            placements = []
            for w, h, bmin, face_pts in items:
                sw = w * scale
                sh = h * scale
                if sw + 2.0 * pad > reg_w or sh + 2.0 * pad > reg_h:
                    return None
                if x + sw + pad > reg_w:
                    x = pad
                    y += row_h + pad
                    row_h = 0.0
                if y + sh + pad > reg_h:
                    return None
                placements.append((u0 + x, v0 + y, scale, bmin, face_pts))
                x += sw + pad
                row_h = max(row_h, sh)
            return placements

        total_area = sum(w * h for w, h, _, _ in items)
        hi = math.sqrt((reg_w * reg_h) / max(total_area, 1e-8)) * 1.4
        lo = 1e-4
        best = None
        for _ in range(36):
            mid = 0.5 * (lo + hi)
            p = try_pack(mid)
            if p is not None:
                best = p
                lo = mid
            else:
                hi = mid

        assert best is not None, f"Failed to shelf-pack UV region {rid}"

        for ox, oy, scale, bmin, face_pts in best:
            for f, pts in face_pts.items():
                for l, (pu, pv) in zip(f.loops, pts):
                    l[uv_layer].uv = (ox + (pu - bmin[0]) * scale, oy + (pv - bmin[1]) * scale)


# ==============================================================================
# 4. MASTER MESH BUILDER + EXACT BBOX NORMALIZATION + SHARP-EDGE SPLIT RULE
# ==============================================================================

def build_ranger_gecko_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    reg_layer = bm.faces.layers.int.new("uv_region")

    # Match exact live-pack 3/4 crouching prowl orientation (yaw +64 deg around Z ->
    # X = 1.000 m max_extent, tight ~0.64 m Y depth, ~0.95 m Z height, facing -Y Blender!)
    M_body = Matrix.Rotation(math.radians(64.0), 4, "Z")

    # Head turns slyly toward the viewer (-Y) with expressive scale (1.08x) matching ranger_gecko.jpg!
    M_head = (
        M_body
        @ Matrix.Translation((-0.015, -0.348, 0.522))
        @ Euler((math.radians(-9.0), math.radians(5.0), math.radians(-44.0)), "XYZ").to_matrix().to_4x4()
        @ Matrix.Scale(1.08, 4)
    )

    build_torso_and_neck(bm, reg_layer, M_body)
    build_utility_vest_and_kit(bm, reg_layer, M_body)
    build_head_and_patrol_cap(bm, reg_layer, M_head)
    build_four_muscular_limbs(bm, reg_layer, M_body)
    build_tail_and_volumetric_brush(bm, reg_layer, M_body)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Exact live-pack bbox normalization: Center X=0, Center Y=0, Z_min=0.000, max_extent=1.00000 m!
    bm.verts.ensure_lookup_table()
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    zmin = min(zs)
    span_x = max(xs) - min(xs)
    span_y = max(ys) - min(ys)
    span_z = max(zs) - min(zs)
    max_span = max(span_x, span_y, span_z)
    scale_factor = 1.0 / max_span

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale_factor
        v.co.y = (v.co.y - cy) * scale_factor
        v.co.z = (v.co.z - zmin) * scale_factor

    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Verify every closed shell has strictly positive signed volume
    bm.faces.index_update()
    visited = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        stack = [f]
        shell = []
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            shell.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        stack.append(nf)
        vol = 0.0
        for tri in shell:
            v0, v1, v2 = [v.co for v in tri.verts]
            vol += v0.dot(v1.cross(v2)) / 6.0
        if vol < 0.0:
            bmesh.ops.reverse_faces(bm, faces=shell)

    assign_region_packed_uvs(bm, reg_layer)

    # Mandatory Sharp-Edge Normal Rule (> 48 deg dihedral marked sharp) -> 0 opposing normals!
    bm.normal_update()
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(48.0))

    mesh = bpy.data.meshes.new("ranger_gecko")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("ranger_gecko", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "ranger_gecko"
    obj["study"] = "neon-batch-3-v3"

    return obj


# ==============================================================================
# 5. PROCEDURAL 1024x1024 PAINTERLY PBR TEXTURES (ALBEDO, ORM, NORMAL)
# ==============================================================================

def _value_noise(h, w, cell, seed):
    rng = np.random.default_rng(seed)
    gh = max(2, h // cell + 3)
    gw = max(2, w // cell + 3)
    grid = rng.random((gh, gw), dtype=np.float32)

    ys = np.arange(h, dtype=np.float32) / float(cell)
    xs = np.arange(w, dtype=np.float32) / float(cell)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    fy = ys - y0
    fx = xs - x0
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)

    g00 = grid[y0[:, None], x0[None, :]]
    g10 = grid[y0[:, None], x0[None, :] + 1]
    g01 = grid[y0[:, None] + 1, x0[None, :]]
    g11 = grid[y0[:, None] + 1, x0[None, :] + 1]

    top = g00 * (1.0 - fx[None, :]) + g10 * fx[None, :]
    bot = g01 * (1.0 - fx[None, :]) + g11 * fx[None, :]
    return top * (1.0 - fy[:, None]) + bot * fy[:, None]


def _fbm(h, w, cells, weights, seed):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, (c, wt) in enumerate(zip(cells, weights)):
        out += _value_noise(h, w, c, seed + idx * 97) * wt
        wsum += wt
    return out / max(wsum, 1e-6)


def _uv_rect_px(rect, size=TEX_SIZE, bleed=7):
    u0, u1, v0, v1 = rect
    x0 = max(0, int(round(u0 * size)) - bleed)
    x1 = min(size, int(round(u1 * size)) + bleed)
    y0 = max(0, int(round((1.0 - v1) * size)) - bleed)
    y1 = min(size, int(round((1.0 - v0) * size)) + bleed)
    return x0, x1, y0, y1


def generate_pbr_textures():
    """
    Generate 3x 1024x1024 painterly PBR textures tuned specifically to ranger_gecko.jpg:
      - ranger_gecko_b3_v2_albedo.png (sRGB)
      - ranger_gecko_b3_v2_orm.png    (R=Occlusion, G=Roughness, B=Metallic)
      - ranger_gecko_b3_v2_normal.png (tangent-space normal map)
    """
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), (0.32, 0.30, 0.30), dtype=np.float32)
    ao = np.full((H, W), 0.92, dtype=np.float32)
    rough = np.full((H, W), 0.78, dtype=np.float32)
    metal = np.full((H, W), 0.00, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)

    def paint_region(rid, fn):
        x0, x1, y0, y1 = _uv_rect_px(UV_REGIONS[rid], TEX_SIZE, bleed=7)
        rh, rw = y1 - y0, x1 - x0
        a, o, r, m, hmap = fn(rh, rw)
        albedo[y0:y1, x0:x1] = np.clip(a, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(o, 0.0, 1.0)
        rough[y0:y1, x0:x1] = np.clip(r, 0.04, 1.0)
        metal[y0:y1, x0:x1] = np.clip(m, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(hmap, 0.0, 1.0)

    # 1. REG_HIDE_CAMO: Cool weathered charcoal-slate hide + warm sandy-khaki leopard camo patches w/ crisp dark spots!
    def fn_hide_camo(rh, rw):
        macro = _fbm(rh, rw, [32, 16, 8], [0.55, 0.30, 0.15], seed=101)
        spots = _fbm(rh, rw, [12, 6], [0.65, 0.35], seed=202)
        scales = _fbm(rh, rw, [6, 3], [0.60, 0.40], seed=303)
        grain = _value_noise(rh, rw, 3, seed=404)

        tan_mask = np.clip((macro - 0.54) * 9.0, 0.0, 1.0)
        spot_mask = np.clip((0.38 - spots) * 10.5, 0.0, 1.0)

        c_charcoal = np.array([0.28, 0.26, 0.27], dtype=np.float32)
        c_midgrey  = np.array([0.39, 0.365, 0.37], dtype=np.float32)
        c_tan      = np.array([0.66, 0.58, 0.40], dtype=np.float32)
        c_spot     = np.array([0.19, 0.175, 0.185], dtype=np.float32)

        base = c_charcoal[None, None, :] * (1.0 - scales[:, :, None] * 0.52) + c_midgrey[None, None, :] * (scales[:, :, None] * 0.52)
        col = base * (1.0 - tan_mask[:, :, None]) + c_tan[None, None, :] * tan_mask[:, :, None]
        sp = spot_mask * (0.42 + 0.58 * tan_mask)
        col = col * (1.0 - sp[:, :, None]) + c_spot[None, None, :] * sp[:, :, None]
        col *= (0.93 + 0.14 * grain[:, :, None])

        o = 0.86 + 0.12 * scales - 0.06 * sp
        r = 0.76 + 0.10 * (1.0 - scales) + 0.04 * tan_mask
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.46 + 0.24 * scales + 0.07 * grain - 0.05 * sp
        return col, o, r, m, hm

    paint_region(REG_HIDE_CAMO, fn_hide_camo)

    # 2. REG_HEAD_SNOUT: Lighter speckled cool grey-taupe snout & head w/ crisp dark nose freckles (matches ranger_gecko.jpg!)
    def fn_head_snout(rh, rw):
        macro = _fbm(rh, rw, [28, 14, 7], [0.55, 0.30, 0.15], seed=505)
        speck = _fbm(rh, rw, [9, 5], [0.65, 0.35], seed=606)
        scales = _fbm(rh, rw, [5, 3], [0.60, 0.40], seed=707)

        tan_mask = np.clip((macro - 0.60) * 7.5, 0.0, 1.0)
        dot_mask = np.clip((0.36 - speck) * 11.5, 0.0, 1.0)

        c_taupe_lo = np.array([0.42, 0.40, 0.405], dtype=np.float32)
        c_taupe_hi = np.array([0.54, 0.515, 0.51], dtype=np.float32)
        c_tan      = np.array([0.66, 0.59, 0.43], dtype=np.float32)
        c_dot      = np.array([0.22, 0.20, 0.21], dtype=np.float32)

        base = c_taupe_lo[None, None, :] * (1.0 - scales[:, :, None] * 0.65) + c_taupe_hi[None, None, :] * (scales[:, :, None] * 0.65)
        col = base * (1.0 - tan_mask[:, :, None] * 0.75) + c_tan[None, None, :] * (tan_mask[:, :, None] * 0.75)
        col = col * (1.0 - dot_mask[:, :, None] * 0.68) + c_dot[None, None, :] * (dot_mask[:, :, None] * 0.68)

        o = 0.88 + 0.10 * scales - 0.05 * dot_mask
        r = 0.74 + 0.10 * (1.0 - scales)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.20 * scales - 0.04 * dot_mask
        return col, o, r, m, hm

    paint_region(REG_HEAD_SNOUT, fn_head_snout)

    # 3. REG_PALE_JAW: Distinct bright pale warm tan / cream-grey lower jaw (#A8A08E - #C5BCA8)!
    def fn_pale_jaw(rh, rw):
        n = _fbm(rh, rw, [22, 10, 4], [0.55, 0.30, 0.15], seed=1919)
        fine = _value_noise(rh, rw, 4, seed=1921)
        # sRGB #A8A08E (0.659, 0.627, 0.557) to #C5BCA8 (0.773, 0.737, 0.659)
        c_lo = np.array([0.66, 0.63, 0.56], dtype=np.float32)
        c_hi = np.array([0.78, 0.745, 0.665], dtype=np.float32)
        col = c_lo[None, None, :] * (1.0 - n[:, :, None]) + c_hi[None, None, :] * n[:, :, None]
        col *= (0.96 + 0.08 * fine[:, :, None])
        o = 0.92 + 0.06 * n
        r = 0.70 + 0.10 * (1.0 - n)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.12 * n + 0.05 * fine
        return col, o, r, m, hm

    paint_region(REG_PALE_JAW, fn_pale_jaw)

    # 4. REG_VEST_CANVAS: Rugged weathered khaki-olive military canvas
    def fn_vest_canvas(rh, rw):
        dirt = _fbm(rh, rw, [40, 20, 10], [0.55, 0.30, 0.15], seed=808)
        mottle = _fbm(rh, rw, [16, 8], [0.60, 0.40], seed=858)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        weave = 0.5 + 0.25 * np.sin(xx * 2.1) + 0.25 * np.sin(yy * 2.1)
        micro = _value_noise(rh, rw, 3, seed=909)

        c_khaki_hi = np.array([0.62, 0.54, 0.37], dtype=np.float32)
        c_khaki_lo = np.array([0.43, 0.37, 0.25], dtype=np.float32)
        col = c_khaki_lo[None, None, :] * (1.0 - dirt[:, :, None]) + c_khaki_hi[None, None, :] * dirt[:, :, None]
        col *= (0.92 + 0.05 * weave[:, :, None] + 0.08 * mottle[:, :, None] + 0.05 * micro[:, :, None])

        o = 0.84 + 0.14 * dirt
        r = 0.86 + 0.08 * (1.0 - dirt)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.09 * weave + 0.14 * mottle + 0.06 * micro
        return col, o, r, m, hm

    paint_region(REG_VEST_CANVAS, fn_vest_canvas)

    # 5. REG_STRAPS_DARK: Heavy dark olive-brown leather/webbing harness straps & orbital socket rim
    def fn_straps_dark(rh, rw):
        wear = _fbm(rh, rw, [24, 10], [0.60, 0.40], seed=1010)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        rib = 0.5 + 0.5 * np.sin(yy * 1.4)

        c_dark = np.array([0.21, 0.19, 0.155], dtype=np.float32)
        c_edge = np.array([0.34, 0.30, 0.23], dtype=np.float32)
        col = c_dark[None, None, :] * (1.0 - wear[:, :, None] * 0.55) + c_edge[None, None, :] * (wear[:, :, None] * 0.55)
        col *= (0.93 + 0.09 * rib[:, :, None])

        o = 0.80 + 0.14 * wear
        r = 0.76 + 0.10 * (1.0 - wear)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.46 + 0.15 * rib + 0.09 * wear
        return col, o, r, m, hm

    paint_region(REG_STRAPS_DARK, fn_straps_dark)

    # 6. REG_CLAWS_TEETH: Crisp bright weathered cream-ivory bone claws, fangs & grin teeth!
    def fn_claws_teeth(rh, rw):
        streak = _fbm(rh, rw, [24, 8], [0.55, 0.45], seed=1111)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        ridges = 0.5 + 0.5 * np.sin(xx * 0.85 + streak * 4.0)

        c_ivory = np.array([0.92, 0.88, 0.74], dtype=np.float32)
        c_root  = np.array([0.74, 0.68, 0.54], dtype=np.float32)
        col = c_root[None, None, :] * (1.0 - streak[:, :, None] * 0.82) + c_ivory[None, None, :] * (streak[:, :, None] * 0.82)
        col *= (0.96 + 0.08 * ridges[:, :, None])

        o = 0.92 + 0.07 * streak
        r = 0.44 + 0.12 * (1.0 - streak)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.12 * ridges
        return col, o, r, m, hm

    paint_region(REG_CLAWS_TEETH, fn_claws_teeth)

    # 7. REG_BRASS_BUCKLE: Weathered antique field-brass buckles & snap buttons
    def fn_brass(rh, rw):
        patina = _fbm(rh, rw, [18, 7], [0.60, 0.40], seed=1212)
        c_brass = np.array([0.74, 0.60, 0.28], dtype=np.float32)
        c_dark  = np.array([0.46, 0.37, 0.18], dtype=np.float32)
        col = c_dark[None, None, :] * (1.0 - patina[:, :, None]) + c_brass[None, None, :] * patina[:, :, None]
        o = 0.86 + 0.12 * patina
        r = 0.34 + 0.16 * (1.0 - patina)
        m = np.full((rh, rw), 0.86, dtype=np.float32)
        hm = 0.50 + 0.10 * patina
        return col, o, r, m, hm

    paint_region(REG_BRASS_BUCKLE, fn_brass)

    # 8. REG_CHEEK_FRILLS: Warm sandy-khaki cheek-ruff spikes
    def fn_frills(rh, rw):
        n = _fbm(rh, rw, [20, 8], [0.60, 0.40], seed=1313)
        c_tan = np.array([0.74, 0.67, 0.50], dtype=np.float32)
        c_dk  = np.array([0.50, 0.45, 0.34], dtype=np.float32)
        col = c_dk[None, None, :] * (1.0 - n[:, :, None]) + c_tan[None, None, :] * n[:, :, None]
        o = 0.88 + 0.10 * n
        r = 0.72 + 0.10 * (1.0 - n)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.14 * n
        return col, o, r, m, hm

    paint_region(REG_CHEEK_FRILLS, fn_frills)

    # 9. REG_BROW_OLIVE: Heavy dark OLIVE-CHARCOAL hooded brow ridges & upper eyelids (NO red/maroon!)
    def fn_brow_olive(rh, rw):
        n = _fbm(rh, rw, [18, 7], [0.60, 0.40], seed=1414)
        c_olive_hi = np.array([0.34, 0.32, 0.27], dtype=np.float32)
        c_olive_lo = np.array([0.23, 0.22, 0.19], dtype=np.float32)
        col = c_olive_lo[None, None, :] * (1.0 - n[:, :, None]) + c_olive_hi[None, None, :] * n[:, :, None]
        o = 0.84 + 0.12 * n
        r = 0.72 + 0.12 * (1.0 - n)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.14 * n
        return col, o, r, m, hm

    paint_region(REG_BROW_OLIVE, fn_brow_olive)

    # 10. REG_EYE_IRIS: Wide sleepy yellow-green (#C4C83C) gecko irises!
    def fn_iris(rh, rw):
        n = _fbm(rh, rw, [14, 6], [0.60, 0.40], seed=1515)
        # #C4C83C = (0.769, 0.784, 0.235)
        c_bright = np.array([0.82, 0.84, 0.24], dtype=np.float32)
        c_warm   = np.array([0.66, 0.69, 0.18], dtype=np.float32)
        col = c_warm[None, None, :] * (1.0 - n[:, :, None]) + c_bright[None, None, :] * n[:, :, None]
        o = np.full((rh, rw), 0.99, dtype=np.float32)
        r = np.full((rh, rw), 0.20, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.02 * n
        return col, o, r, m, hm

    paint_region(REG_EYE_IRIS, fn_iris)

    # 11. REG_EYE_PUPIL: Crisp glossy jet-black eye slits
    def fn_pupil(rh, rw):
        col = np.full((rh, rw, 3), (0.025, 0.028, 0.022), dtype=np.float32)
        o = np.full((rh, rw), 0.96, dtype=np.float32)
        r = np.full((rh, rw), 0.12, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = np.full((rh, rw), 0.50, dtype=np.float32)
        return col, o, r, m, hm

    paint_region(REG_EYE_PUPIL, fn_pupil)

    # 12. REG_MOUTH_DARK: Deep dark plum-charcoal mouth interior & nostril pits (max contrast for teeth & pale jaw!)
    def fn_mouth(rh, rw):
        n = _fbm(rh, rw, [14, 6], [0.60, 0.40], seed=1616)
        c_hi = np.array([0.22, 0.10, 0.12], dtype=np.float32)
        c_lo = np.array([0.09, 0.04, 0.05], dtype=np.float32)
        col = c_lo[None, None, :] * (1.0 - n[:, :, None]) + c_hi[None, None, :] * n[:, :, None]
        o = np.full((rh, rw), 0.68, dtype=np.float32)
        r = np.full((rh, rw), 0.55, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.06 * n
        return col, o, r, m, hm

    paint_region(REG_MOUTH_DARK, fn_mouth)

    # 13. REG_BRUSH_MOSS: Upper-tier rich olive-moss leafy tail brush
    def fn_brush_moss(rh, rw):
        n = _fbm(rh, rw, [22, 9, 4], [0.50, 0.30, 0.20], seed=1717)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        veins = 0.5 + 0.5 * np.sin(xx * 0.75 + n * 5.0)
        c_moss_dk = np.array([0.22, 0.32, 0.08], dtype=np.float32)
        c_moss_hi = np.array([0.45, 0.65, 0.10], dtype=np.float32)
        col = c_moss_dk[None, None, :] * (1.0 - n[:, :, None]) + c_moss_hi[None, None, :] * n[:, :, None]
        col *= (0.86 + 0.24 * veins[:, :, None])
        o = 0.78 + 0.18 * veins
        r = 0.68 + 0.14 * (1.0 - veins)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.42 + 0.30 * veins
        return col, o, r, m, hm

    paint_region(REG_BRUSH_MOSS, fn_brush_moss)

    # 14. REG_BRUSH_LIME: Vibrant electric mossy-lime cascading fern brush tips
    def fn_brush_lime(rh, rw):
        n = _fbm(rh, rw, [20, 8, 4], [0.50, 0.30, 0.20], seed=1818)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        veins = 0.5 + 0.5 * np.sin(xx * 0.80 + n * 5.5)
        c_leaf_mid = np.array([0.42, 0.68, 0.08], dtype=np.float32)
        c_lime_pop = np.array([0.67, 0.91, 0.11], dtype=np.float32)
        col = c_leaf_mid[None, None, :] * (1.0 - n[:, :, None]) + c_lime_pop[None, None, :] * n[:, :, None]
        col *= (0.88 + 0.20 * veins[:, :, None])
        o = 0.84 + 0.14 * veins
        r = 0.62 + 0.14 * (1.0 - veins)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.44 + 0.28 * veins
        return col, o, r, m, hm

    paint_region(REG_BRUSH_LIME, fn_brush_lime)

    # Tangent-space normal map from height field
    h_pad = np.pad(height, 1, mode="edge")
    gx = (
        -1.0 * h_pad[:-2, :-2] + 1.0 * h_pad[:-2, 2:]
        -2.0 * h_pad[1:-1, :-2] + 2.0 * h_pad[1:-1, 2:]
        -1.0 * h_pad[2:, :-2] + 1.0 * h_pad[2:, 2:]
    )
    gy = (
        -1.0 * h_pad[:-2, :-2] - 2.0 * h_pad[:-2, 1:-1] - 1.0 * h_pad[:-2, 2:]
        +1.0 * h_pad[2:, :-2] + 2.0 * h_pad[2:, 1:-1] + 1.0 * h_pad[2:, 2:]
    )
    strength = 2.0
    nx = -gx * strength
    ny = +gy * strength
    nz = np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nrm_rgb = np.stack([
        (nx / nlen) * 0.5 + 0.5,
        (ny / nlen) * 0.5 + 0.5,
        (nz / nlen) * 0.5 + 0.5,
    ], axis=-1)

    orm_rgb = np.stack([ao, rough, metal], axis=-1)

    albedo_path = TEX_DIR / "ranger_gecko_b3_v3_albedo.png"
    orm_path = TEX_DIR / "ranger_gecko_b3_v3_orm.png"
    normal_path = TEX_DIR / "ranger_gecko_b3_v3_normal.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(nrm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ==============================================================================
# 6. SHARED PBR MATERIAL (M_RangerGecko_B3_V3, 3x 1024x1024 EMBEDDED PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_RangerGecko_B3_V3")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (200, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 300)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 0)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 0)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -320)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -300)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -300)
    nrm_node.inputs["Strength"].default_value = 0.60
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ==============================================================================
# 7. MANDATORY ZERO-DEFECT TECHNICAL GATES (RE-IMPORT + RAW GLB + STRICT SI)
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


def check_raw_glb_normals(glb_path: Path):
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

    opposing_mean = 0
    opposing_any_corner = 0
    min_mean_dot = 1e9
    min_corner_dot = 1e9
    total_tris = 0

    for mesh in doc.get("meshes", []):
        for prim in mesh.get("primitives", []):
            attrs = prim["attributes"]
            pos = read_accessor(attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(attrs["NORMAL"]).astype(np.float64)
            if "indices" in prim:
                tris = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)
            else:
                tris = np.arange(len(pos), dtype=np.int64).reshape(-1, 3)

            a, b, c = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
            gn_raw = np.cross(b - a, c - a)
            gn = gn_raw / np.maximum(np.linalg.norm(gn_raw, axis=1, keepdims=True), 1e-15)

            vn0, vn1, vn2 = nrm[tris[:, 0]], nrm[tris[:, 1]], nrm[tris[:, 2]]
            mean_vn = (vn0 + vn1 + vn2) / 3.0

            raw_dots = np.sum(mean_vn * gn_raw, axis=1)
            unit_mean_dots = np.sum(
                (mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-15)) * gn,
                axis=1,
            )
            c_min = np.minimum(
                np.minimum(np.sum(vn0 * gn, axis=1), np.sum(vn1 * gn, axis=1)),
                np.sum(vn2 * gn, axis=1),
            )

            opposing_mean += int(np.sum(raw_dots <= 0.0))
            opposing_any_corner += int(np.sum(c_min <= 0.0))
            min_mean_dot = min(min_mean_dot, float(np.min(unit_mean_dots)))
            min_corner_dot = min(min_corner_dot, float(np.min(c_min)))
            total_tris += len(tris)

    nodes = doc.get("nodes", [])
    assert len(nodes) >= 1, "glTF missing root node"
    root_node_name = nodes[0].get("name")
    assert root_node_name == "ranger_gecko", f"Expected glTF nodes[0].name == 'ranger_gecko', got {root_node_name!r}"

    return {
        "total_tris": total_tris,
        "gltf_root_node_name": root_node_name,
        "opposing_mean_vn": opposing_mean,
        "opposing_any_corner": opposing_any_corner,
        "min_unit_mean_vn_dot_gn": round(min_mean_dot, 5),
        "min_corner_vn_dot_gn": round(min_corner_dot, 5),
        "embedded_images": len(doc.get("images", [])),
    }


def _moller_trumbore_seg_tri(
    p0: np.ndarray,
    p1: np.ndarray,
    v0: np.ndarray,
    v1: np.ndarray,
    v2: np.ndarray,
    eps: float = 1e-7,
) -> bool:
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


def _check_shell_self_intersections_and_contact(bm_welded, world_mat) -> dict:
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
    same_shell_coplanar = 0
    bad_shells = []
    shell_bvhs = []
    shell_vert_lists = []

    def _coplanar_overlap(va, vb, eps_plane=1e-7, eps_area=1e-10):
        na = np.cross(va[1] - va[0], va[2] - va[0])
        la = float(np.linalg.norm(na))
        nb = np.cross(vb[1] - vb[0], vb[2] - vb[0])
        lb = float(np.linalg.norm(nb))
        if la < 1e-12 or lb < 1e-12:
            return False
        na /= la
        nb /= lb
        if abs(float(np.dot(na, nb))) < 1.0 - 1e-6:
            return False
        if max(abs(float(np.dot(p - va[0], na))) for p in vb) > eps_plane:
            return False
        ref = np.array([1.0, 0.0, 0.0]) if abs(na[0]) < 0.8 else np.array([0.0, 1.0, 0.0])
        u_ax = np.cross(na, ref)
        u_ax /= np.linalg.norm(u_ax)
        v_ax = np.cross(na, u_ax)
        pa = [(float(np.dot(p - va[0], u_ax)), float(np.dot(p - va[0], v_ax))) for p in va]
        pb = [(float(np.dot(p - va[0], u_ax)), float(np.dot(p - va[0], v_ax))) for p in vb]
        return _sutherland_hodgman_overlap_area(pa, pb) > eps_area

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
        s_coplanar = 0
        seen = set()
        for i, j in pairs:
            if i >= j or (i, j) in seen:
                continue
            seen.add((i, j))

            ti = tris[i]
            tj = tris[j]
            shared = set(ti).intersection(tj)
            n_sh = len(shared)

            vi = (verts_np[ti[0]], verts_np[ti[1]], verts_np[ti[2]])
            vj = (verts_np[tj[0]], verts_np[tj[1]], verts_np[tj[2]])

            if _coplanar_overlap(vi, vj):
                s_coplanar += 1
                continue

            if n_sh >= 2:
                continue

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
        same_shell_coplanar += s_coplanar
        if s_non_adj > 0 or s_shared1v > 0 or s_coplanar > 0:
            bad_shells.append({
                "shell_idx": s_idx,
                "tris": len(tris),
                "non_adj": s_non_adj,
                "shared1v": s_shared1v,
                "coplanar": s_coplanar,
            })

    n_shells = len(shells_faces)

    # Exact BVH contact graph (connected components of shells with overlap == 0.0 distance)
    contact_adj = [[] for _ in range(n_shells)]
    for i in range(n_shells):
        for j in range(i + 1, n_shells):
            if shell_bvhs[i].overlap(shell_bvhs[j]):
                contact_adj[i].append(j)
                contact_adj[j].append(i)

    seen_c = [False] * n_shells
    shell_contact_components = 0
    for i in range(n_shells):
        if seen_c[i]:
            continue
        shell_contact_components += 1
        q = deque([i])
        seen_c[i] = True
        while q:
            cur = q.popleft()
            for nb in contact_adj[cur]:
                if not seen_c[nb]:
                    seen_c[nb] = True
                    q.append(nb)

    if n_shells <= 1 or shell_contact_components == 1:
        max_shell_gap_m = 0.0
    else:
        def shell_dist(a: int, b: int) -> float:
            if shell_bvhs[a].overlap(shell_bvhs[b]):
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
        "same_shell_coplanar": same_shell_coplanar,
        "self_intersecting_shells": bad_shells,
        "shell_contact_components": shell_contact_components,
        "max_shell_gap_m": max_shell_gap_m,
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


def audit_reimported_glb(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "ranger_gecko", f"Wrong model extra: {extras_model}"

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
        assert len(f.loops) == 3, f"Non-triangle face ({len(f.loops)} verts)"
        pts = [(float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)) for l in f.loops]
        for (ux, uy) in pts:
            uv_min[0] = min(uv_min[0], ux)
            uv_min[1] = min(uv_min[1], uy)
            uv_max[0] = max(uv_max[0], ux)
            uv_max[1] = max(uv_max[1], uy)
            if ux < -1e-5 or ux > 1.0 + 1e-5 or uy < -1e-5 or uy > 1.0 + 1e-5:
                oob_uvs += 1
        if abs(_poly_2d_area(pts)) < 1e-10:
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
            area = _sutherland_hodgman_overlap_area(uv_tris[i], uv_tris[j])
            if area > 1e-10:
                exact_uv_intersections += 1
                if len(overlap_examples) < 5:
                    overlap_examples.append((i, j, area))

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

    si_contact = _check_shell_self_intersections_and_contact(bm_raw, obj.matrix_world)
    bm_raw.free()
    raw_nrm_audit = check_raw_glb_normals(glb_path)

    assert 3000 <= n_tris <= 3900, f"Triangle count {n_tris} outside target [3000, 3900]"
    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert si_contact["same_shell_non_adj"] == 0, f"same_shell_non_adj={si_contact['same_shell_non_adj']} -> {si_contact['self_intersecting_shells']}"
    assert si_contact["same_shell_shared1v"] == 0, f"same_shell_shared1v={si_contact['same_shell_shared1v']} -> {si_contact['self_intersecting_shells']}"
    assert si_contact["same_shell_coplanar"] == 0, f"same_shell_coplanar={si_contact['same_shell_coplanar']} -> {si_contact['self_intersecting_shells']}"
    assert si_contact["shell_contact_components"] == 1, f"shell_contact_components={si_contact['shell_contact_components']}"
    assert si_contact["max_shell_gap_m"] == 0.0, f"max_shell_gap_m={si_contact['max_shell_gap_m']}"
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections}, examples={overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert raw_nrm_audit["opposing_mean_vn"] == 0, f"opposing_mean_vn={raw_nrm_audit['opposing_mean_vn']}"
    assert raw_nrm_audit["opposing_any_corner"] == 0, f"opposing_any_corner={raw_nrm_audit['opposing_any_corner']}"

    return {
        "asset": "ranger_gecko_b3_v3 (Moplurk v3)",
        "model": extras_model,
        "gltf_root_node_name": raw_nrm_audit["gltf_root_node_name"],
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "embedded_images": raw_nrm_audit["embedded_images"],
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "source_measured_from": "reimported_ranger_gecko_b3_v3.glb",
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
        "shell_contact_components": si_contact["shell_contact_components"],
        "max_shell_gap_m": si_contact["max_shell_gap_m"],
        "same_shell_non_adj": si_contact["same_shell_non_adj"],
        "same_shell_shared1v": si_contact["same_shell_shared1v"],
        "same_shell_coplanar": si_contact["same_shell_coplanar"],
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_mean_vn": raw_nrm_audit["opposing_mean_vn"],
        "opposing_any_corner": raw_nrm_audit["opposing_any_corner"],
        "min_unit_mean_vn_dot_gn": raw_nrm_audit["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_nrm_audit["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "comparison_vs_original": {
            "original_raw_glb_triangles": 16276,
            "original_unique_triangles": 8138,
            "original_duplicate_pct": 50.0,
            "original_shells": 82,
            "original_dimensions_xyz": [1.00000, 0.62258, 0.96350],
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 16276.0), 2),
            "triangle_reduction_vs_unique_pct": round(100.0 * (1.0 - n_tris / 8138.0), 2),
        },
    }


# ==============================================================================
# 8. MANDATORY PREVIEW SHEET (preview_3q_match.png — COLOR + REC.709 GRAYSCALE)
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
    Surgical v3 art-polish comparison sheet (2x5: Color top / Rec.709 Grayscale bottom):
      Col 1: Gallery Reference (ranger_gecko.jpg)
      Col 2: v3 Full-Toy 3/4 Match (exact portrait yaw matching ranger_gecko.jpg)
      Col 3: v3 Tight Face Close-Up (half-lidded squinting eyes under cap brim + sleeker wedge muzzle + pale jaw)
      Col 4: v3 Grin, Pale Jaw & Splayed 3-Clawed Hands 3/4
      Col 5: v3 BOPIS Shelf Distance (~2.0 m, 0.72 m scale, 75 deg vFOV)
    """
    PANEL = 512

    def setup_cycles_world():
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 36
        scene.cycles.use_adaptive_sampling = True
        scene.cycles.adaptive_threshold = 0.02
        scene.cycles.use_denoising = True
        scene.render.resolution_x = PANEL
        scene.render.resolution_y = PANEL
        scene.render.film_transparent = False
        scene.view_settings.view_transform = "Khronos PBR Neutral"
        scene.view_settings.look = "None"

        world = bpy.data.worlds.new("Studio")
        scene.world = world
        world.use_nodes = True
        nt = world.node_tree
        nt.nodes.clear()
        out_n = nt.nodes.new("ShaderNodeOutputWorld")
        mix_n = nt.nodes.new("ShaderNodeMixShader")
        lp_n = nt.nodes.new("ShaderNodeLightPath")
        bg_cam = nt.nodes.new("ShaderNodeBackground")
        bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # #808080 sRGB
        bg_cam.inputs["Strength"].default_value = 1.0
        bg_env = nt.nodes.new("ShaderNodeBackground")
        bg_env.inputs["Color"].default_value = (0.35, 0.35, 0.36, 1.0)
        bg_env.inputs["Strength"].default_value = 0.55
        nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
        nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
        nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
        nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])

    def add_light(name, loc, target, energy, size=1.6, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    # Load fresh re-imported GLB for portrait 3/4 + tight face close-up + hands 3/4
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    setup_cycles_world()

    add_light("Key",  (1.9, -2.4, 2.2), (0.0, 0.0, 0.48), 155.0, size=1.5, color=(1.0, 0.98, 0.95))
    add_light("Fill", (-2.2, -1.7, 1.3), (0.0, 0.0, 0.48), 85.0,  size=2.0, color=(0.93, 0.96, 1.0))
    add_light("Rim",  (-0.2,  2.5, 2.0), (0.0, 0.0, 0.48), 110.0, size=1.6, color=(1.0, 0.99, 0.97))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    def render_cam(loc, tgt, lens=50.0, vfov_deg=None, tag="v"):
        if vfov_deg is not None:
            cam_data.sensor_fit = "VERTICAL"
            cam_data.angle = math.radians(vfov_deg)
        else:
            cam_data.sensor_fit = "AUTO"
            cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        bpy.context.scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_png).convert("RGB").copy()
        tmp_png.unlink(missing_ok=True)
        return im

    # Col 1: Gallery reference resized to 512x512
    im_ref = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # Col 2: Full-Toy 3/4 Match (exact portrait yaw & framing matching ranger_gecko.jpg!)
    im_3q = render_cam((0.10, -1.62, 0.72), (0.01, 0.0, 0.46), lens=50.0, tag="3q")

    # Col 3: Tight Face Close-Up (proving half-lidded squinting eyes under cap brim + flatter wedge muzzle!)
    im_face = render_cam((0.36, -0.76, 0.56), (0.20, -0.14, 0.49), lens=65.0, tag="face")

    # Col 4: Grin, Pale Lower Jaw & Splayed 3-Clawed Hands 3/4!
    im_close = render_cam((0.36, -1.08, 0.56), (0.14, -0.08, 0.40), lens=50.0, tag="close")

    # Col 5: Shelf-Distance View (2.0 m stop, 0.72 m BOPIS stage scale, 75 deg vFOV!)
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in mesh_objs:
        o.scale = (0.72, 0.72, 0.72)
        o.location = (0.0, 0.0, 0.96)

    for name, loc, sxy, col in [
        ("Shelf_Deck", (0.0, 0.06, 0.94), (2.2, 0.65), (0.24, 0.22, 0.27)),
        ("Shelf_Top",  (0.0, 0.06, 1.80), (2.2, 0.65), (0.13, 0.12, 0.15)),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        p = bpy.context.active_object
        p.name = name
        p.scale = (sxy[0], sxy[1], 0.04)
        m = bpy.data.materials.new(name + "_Mat")
        m.use_nodes = True
        bsdf = m.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*col, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.82
        p.data.materials.append(m)

    im_shelf = render_cam((0.0, -2.00, 1.24), (0.0, 0.0, 1.28), vfov_deg=75.0, tag="shelf")

    # Compose clean 2x5 comparison sheet (Color top / Rec.709 Grayscale bottom)
    headers = [
        "1. Gallery Ref (ranger_gecko.jpg)",
        "2. v3 Full-Toy 3/4 Match",
        "3. v3 Face: Half-Lidded Eyes & Wedge Muzzle",
        "4. v3 Grin, Pale Jaw & Splayed Claws",
        "5. v3 BOPIS Shelf (2.0 m, 0.72 m scale)",
    ]
    color_row = [im_ref, im_3q, im_face, im_close, im_shelf]
    luma_row = [_to_rec709_luma(im) for im in color_row]

    pad = 10
    title_h = 62
    lbl_h = 28
    badge_w = 54
    total_w = badge_w + pad + 5 * (PANEL + pad)
    total_h = title_h + pad + 2 * (lbl_h + PANEL + pad)

    canvas = Image.new("RGB", (total_w, total_h), (24, 22, 30))
    draw = ImageDraw.Draw(canvas)
    f_title = _load_font(20, bold=True)
    f_sub = _load_font(12, bold=False)
    f_lbl = _load_font(13, bold=True)

    draw.text((16, 10), "Moplurk (ranger_gecko) v3 Surgical Head Polish — Half-Lidded Squinting Eyes, Wedge Muzzle & 2.0 m Shelf Readability", fill=(248, 244, 232), font=f_title)
    draw.text((16, 38), "Cycles CPU · Khronos PBR Neutral · #808080 · Half-Lidded Squint Under Cap Brim + Shorter Flatter Wedge Muzzle + Pale Jaw Grin + Splayed Claws", fill=(186, 180, 200), font=f_sub)

    row_meta = [
        ("COLOR", (76, 52, 106), color_row),
        ("LUMA",  (60, 62, 72),  luma_row),
    ]
    for r_idx, (r_tag, r_col, imgs) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=r_col)
        draw.text((8, y_top + PANEL // 2), r_tag, fill=(242, 238, 226), font=f_sub)
        for c_idx, im in enumerate(imgs):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 35, 48))
            lbl = headers[c_idx] + (" (Rec.709)" if r_idx == 1 else "")
            draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 238, 225), font=f_lbl)
            canvas.paste(im, (x_left, y_top + lbl_h))

    canvas.save(out_png_path)


# ==============================================================================
# 9. MAIN PIPELINE
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/6] Building watertight Moplurk v3 (ranger_gecko_b3_v3) geometry...")
    obj = build_ranger_gecko_mesh()

    print("[2/6] Generating 3x 1024x1024 painterly PBR textures...")
    albedo_path, orm_path, normal_path = generate_pbr_textures()

    print("[3/6] Assigning shared PBR material M_RangerGecko_B3_V3...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path)

    blend_path = OUT_DIR / "ranger_gecko_b3_v3.blend"
    glb_path = OUT_DIR / "ranger_gecko_b3_v3.glb"
    metrics_path = OUT_DIR / "metrics.json"
    preview_path = OUT_DIR / "preview_3q_match.png"

    print(f"[4/6] Saving packed .blend -> {blend_path.name} and exporting .glb -> {glb_path.name}...")
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_apply=True,
    )

    print("[5/6] Auditing FRESH re-imported GLB + raw glTF normals + strict SI + check-sculpt.mjs...")
    metrics = audit_reimported_glb(glb_path)

    res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    print(res.stdout.strip())
    if res.stderr.strip():
        print(res.stderr.strip(), file=sys.stderr)
    assert res.returncode == 0, f"check-sculpt.mjs failed with exit code {res.returncode}"
    metrics["check_sculpt_exit_code"] = res.returncode
    metrics["check_sculpt_output"] = res.stdout.strip().splitlines()

    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(f"Reconciled metrics written to {metrics_path.name}:")
    print(json.dumps(metrics, indent=2))

    print(f"[6/6] Rendering 2x5 Cycles Khronos PBR Neutral preview -> {preview_path.name}...")
    render_preview_3q_match(glb_path, preview_path)
    print("DONE!")


if __name__ == "__main__":
    main()
