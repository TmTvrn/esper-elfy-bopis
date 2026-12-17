#!/usr/bin/env python3
"""
Neon Batch-3 Production Builder — Moplurk (ranger_gecko)

Generates inside studies/neon/batch-3/ranger-gecko/:
  - ranger_gecko_b3.blend (packed 3x 1024x1024 PBR textures)
  - ranger_gecko_b3.glb   (single shared PBR material M_RangerGecko_B3, embedded PNGs, extras)
  - textures/ranger_gecko_b3_{albedo,orm,normal}.png
  - metrics.json          (100% reconciled from fresh re-imported GLB + raw GLB normal check)
  - preview_check.png     (2x2 Cycles Khronos PBR Neutral diagnostic render of re-imported GLB)

Exact target live-pack bbox (Blender XYZ, facing -Y / +Z glTF):
  width X = 1.00000 m (max_extent = 1.0), depth Y ≈ 0.62258 m, height Z ≈ 0.96350 m, resting on Z = 0.000.
"""

import json
import math
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw

# ==============================================================================
# 0. PATHS, CONSTANTS & DISJOINT UV ATLAS REGIONS
# ==============================================================================

OUT_DIR = Path(
    "/home/antigravity/TmTvrn/esper-elfy-bopis/"
    "art-source/shelf-atlas/display-lab/studies/neon/batch-3/ranger-gecko"
)
TEX_DIR = OUT_DIR / "textures"
CHECK_SCULPT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/tools/check-sculpt.mjs")

TEX_SIZE = 1024

# Disjoint UV Region IDs (every rectangle strictly inside [0.02, 0.98]^2 with >= 0.015 gutter)
REG_HIDE_CAMO = 0      # Weathered charcoal-slate reptilian hide w/ warm khaki-tan leopard camo patches
REG_HEAD_SNOUT = 1     # Finer speckled charcoal-and-khaki head/snout/cap-crown camo
REG_VEST_CANVAS = 2    # Rugged khaki-olive tactical utility vest, cargo pouches, flaps & cap headband
REG_STRAPS_DARK = 3    # Dark olive-charcoal harness straps, dorsal grab handle, cinch belts
REG_CLAWS_TEETH = 4    # Weathered bone-ivory splayed claws, canine fangs & grin teeth
REG_BRASS_BUCKLE = 5   # Antique field-brass pouch buckles & snap studs
REG_CHEEK_FRILLS = 6   # Sandy-khaki angular spiky cheek-frill fins
REG_BROW_RUSSET = 7    # Dusty reddish-russet/plum heavy hooded brow ridges & upper eyelids
REG_EYE_IRIS = 8       # Bright vivid acid-yellow / chartreuse gecko irises
REG_EYE_PUPIL = 9      # Glossy jet-black vertical-oval reptilian pupils
REG_MOUTH_DARK = 10    # Deep dark reddish-plum mouth interior & dark nostril pits
REG_BRUSH_MOSS = 11    # Upper-tier mossy-olive volumetric leafy tail brush plumes
REG_BRUSH_LIME = 12    # Mid/lower vibrant chartreuse-to-lime leafy tail brush plumes

UV_REGIONS = {
    REG_HIDE_CAMO:    (0.020, 0.555, 0.505, 0.980),
    REG_HEAD_SNOUT:   (0.575, 0.980, 0.725, 0.980),
    REG_BRUSH_MOSS:   (0.575, 0.770, 0.505, 0.705),
    REG_BRUSH_LIME:   (0.785, 0.980, 0.505, 0.705),
    REG_VEST_CANVAS:  (0.020, 0.470, 0.020, 0.485),
    REG_STRAPS_DARK:  (0.490, 0.725, 0.020, 0.245),
    REG_CHEEK_FRILLS: (0.490, 0.725, 0.265, 0.370),
    REG_BROW_RUSSET:  (0.490, 0.725, 0.390, 0.485),
    REG_CLAWS_TEETH:  (0.745, 0.980, 0.020, 0.165),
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
    """
    Crisp faceted low-poly beveled box (28 tris with top/bottom bevel, or 12 tris if bevel<=0).
    Ideal for tactical pouches, flaps, straps, buckles, grab handle & brows!
    """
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
                             matrix=None, n_mid=2):
    """Watertight curved, sharp tapered bone claw, fang, or cheek frill."""
    M = matrix if matrix is not None else Matrix.Identity(4)
    d = Vector(direction).normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    u = d.cross(ref).normalized()
    v = d.cross(u).normalized()
    cvec = Vector(curve_vec) if curve_vec is not None else Vector((0.0, 0.0, 0.0))

    p0 = Vector(base_pos)
    p_base_cap = M @ (p0 - d * (r_base * 0.32))
    if n_mid == 2:
        stations = [(0.00, 1.00, 0.90), (0.52, 0.56, 0.50)]
    else:
        stations = [(0.00, 1.00, 0.90), (0.38, 0.72, 0.64), (0.74, 0.34, 0.30)]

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
# 2. MOPLURK (RANGER_GECKO) ANATOMICAL & COSTUME ASSEMBLIES
# ==============================================================================

def build_torso_and_neck(bm, reg_layer, M_body):
    """
    Chunky, athletic crouched reptilian torso, pelvis, chest, and neck (watertight 8-sided loft).
    In body-local space: -Y is forward, +Y is back/pelvis, +Z is up.
    """
    specs = [
        ((0.0, +0.290, 0.395), 0.095, 0.088),  # Pelvis / tail root
        ((0.0, +0.205, 0.435), 0.122, 0.112),  # Muscular hips
        ((0.0, +0.095, 0.468), 0.136, 0.126),  # Arched lumbar/ribcage
        ((0.0, -0.025, 0.484), 0.144, 0.134),  # Deep broad chest
        ((0.0, -0.135, 0.476), 0.132, 0.122),  # Shoulders
        ((0.0, -0.220, 0.478), 0.090, 0.086),  # Neck base
        ((0.0, -0.305, 0.502), 0.072, 0.068),  # Neck into skull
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
    """
    Sculpted 3D military utility pouch (clean low-poly faceted silhouette):
      - Beveled khaki canvas body
      - Overhanging beveled folded top flap
      - Dark vertical cinch strap + antique brass buckle snap
    """
    sx, sy, sz = size
    # 1. Main pouch body (28 tris)
    add_crisp_box(
        bm, reg_layer, (sx, sy, sz),
        matrix=M_pouch, bevel=0.006, region_id=REG_VEST_CANVAS,
        taper_x=0.96, taper_y=0.96,
    )
    # 2. Overhanging folded top flap (12 tris — crisp military canvas crease!)
    flap_m = (
        M_pouch
        @ Matrix.Translation((0.0, -sy * 0.14, sz * 0.28))
        @ Euler((math.radians(8.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_crisp_box(
        bm, reg_layer, (sx * 1.07, sy * 0.96, sz * 0.44),
        matrix=flap_m, bevel=0.0, region_id=REG_VEST_CANVAS,
    )
    # 3. Dark vertical cinch strap (12 tris)
    strap_m = M_pouch @ Matrix.Translation((0.0, -sy * 0.50, -sz * 0.04))
    add_crisp_box(
        bm, reg_layer, (sx * 0.24, sy * 0.22, sz * 0.72),
        matrix=strap_m, bevel=0.0, region_id=REG_STRAPS_DARK,
    )
    # 4. Antique brass snap/buckle stud (12 tris)
    stud_m = M_pouch @ Matrix.Translation((0.0, -sy * 0.57, sz * 0.10))
    add_crisp_box(
        bm, reg_layer, (sx * 0.28, sy * 0.20, sz * 0.17),
        matrix=stud_m, bevel=0.0, region_id=REG_BRASS_BUCKLE,
    )


def build_utility_vest_and_kit(bm, reg_layer, M_body):
    """
    Detailed field-scout khaki-olive canvas tactical utility vest & harness:
      - Faceted padded vest chassis hugging ribcage & chest
      - Two raised padded harness rib-straps across back & chest
      - Iconic dorsal top grab-handle loop on upper spine
      - 6 chunky 3D cargo pouches with folded flaps, straps & brass buckles
    """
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

    # Iconic Dorsal Top Grab Handle Loop (clearly visible on vest back in ranger_gecko.jpg!)
    handle_base = (
        M_body
        @ Matrix.Translation((0.0, +0.075, 0.632))
        @ Euler((math.radians(-10.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_crisp_box(bm, reg_layer, (0.036, 0.032, 0.074), matrix=handle_base @ Matrix.Translation((0.0, +0.065, 0.030)), bevel=0.0, region_id=REG_STRAPS_DARK)
    add_crisp_box(bm, reg_layer, (0.036, 0.032, 0.074), matrix=handle_base @ Matrix.Translation((0.0, -0.065, 0.030)), bevel=0.0, region_id=REG_STRAPS_DARK)
    add_crisp_box(bm, reg_layer, (0.042, 0.170, 0.030), matrix=handle_base @ Matrix.Translation((0.0, 0.0, 0.068)), bevel=0.004, region_id=REG_STRAPS_DARK)

    # Six Sculpted 3D Utility Cargo Pouches (3 viewer-facing hero side + 3 mirrored far side!)
    for side in (-1.0, +1.0):
        out_yaw = math.radians(-90.0 if side < 0 else +90.0)
        # (a) Upper flank pouch
        m_upper = (
            M_body
            @ Matrix.Translation((side * 0.164, +0.105, 0.544))
            @ Euler((math.radians(-6.0), math.radians(side * 18.0), out_yaw), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_upper, size=(0.094, 0.060, 0.108))

        # (b) Lower hip/flank pouch
        m_lower = (
            M_body
            @ Matrix.Translation((side * 0.172, +0.065, 0.382))
            @ Euler((math.radians(4.0), math.radians(-side * 14.0), out_yaw + math.radians(side * 8.0)), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_lower, size=(0.104, 0.068, 0.122))

        # (c) Front-chest / belly pouch
        m_chest = (
            M_body
            @ Matrix.Translation((side * 0.092, -0.105, 0.354))
            @ Euler((math.radians(14.0), math.radians(-side * 12.0), out_yaw + math.radians(side * 42.0)), "XYZ").to_matrix().to_4x4()
        )
        build_pouch(bm, reg_layer, m_chest, size=(0.090, 0.062, 0.102))


def build_head_and_patrol_cap(bm, reg_layer, M_head):
    """
    Expressive angular gecko-scout head + military patrol cap honoring ranger_gecko.jpg:
      - Faceted angular cranium & tapered snout + dark nostril ovals
      - Dark reddish-plum grinning mouth cavity + sculpted lower mandible
      - 2 prominent downward ivory canine fangs + 6 upper grin teeth
      - Bright acid-yellow almond eyes + bold forward-gazing glossy black pupils!
      - Heavy slanted reddish-russet overhanging upper eyelids / brow ridges
      - 6 sharp spiky sandy-tan cheek-frill fins (3 per cheek)
      - Iconic ranger patrol cap: khaki-tan headband + faceted camo military crown
    """
    # 1. Angular Cranium & Tapered Snout (8-sided sculpted cross-sections)
    skull_specs = [
        (+0.105, +0.015, 0.090, 0.068, 0.056, 0.85),
        (+0.055, +0.016, 0.122, 0.080, 0.064, 0.88),
        (-0.008, +0.016, 0.125, 0.078, 0.052, 0.86),
        (-0.070, +0.012, 0.096, 0.064, 0.036, 0.84),
        (-0.130, +0.006, 0.074, 0.048, 0.026, 0.82),
        (-0.178, +0.002, 0.054, 0.034, 0.018, 0.80),
        (-0.200, +0.000, 0.035, 0.022, 0.012, 0.80),
    ]
    segs = 8
    rings = []
    for y_pos, zc, rx, rzt, rzb, ftop in skull_specs:
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * k / segs + math.pi / segs
            ca, sa = math.cos(a), math.sin(a)
            x = rx * ca
            z = zc + (rzt * (sa ** 0.85) * ftop if sa >= 0.0 else -rzb * ((-sa) ** 0.90))
            ring.append(M_head @ Vector((x, y_pos, z)))
        rings.append(ring)
    add_lofted_shell(bm, reg_layer, rings, REG_HEAD_SNOUT, smooth=True)

    # 2. Dark Sculpted Nostril Pits
    for side in (-1.0, +1.0):
        m_nos = (
            M_head
            @ Matrix.Translation((side * 0.025, -0.178, +0.018))
            @ Euler((math.radians(28.0), math.radians(-side * 22.0), 0.0), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(bm, reg_layer, (0.010, 0.009, 0.006), matrix=m_nos, segs=5, rings_n=3, region_id=REG_MOUTH_DARK)

    # 3. Sly Grinning Mouth Cavity (dark reddish-plum smirk wedge)
    mouth_specs = [
        (+0.025, -0.022, 0.090, 0.024),
        (-0.048, -0.020, 0.086, 0.022),
        (-0.118, -0.018, 0.066, 0.018),
        (-0.170, -0.014, 0.044, 0.013),
    ]
    m_rings = []
    for y_p, z_c, rx, rz in mouth_specs:
        m_rings.append([
            M_head @ Vector((rx * math.cos(2.0 * math.pi * k / 6), y_p, z_c + rz * math.sin(2.0 * math.pi * k / 6)))
            for k in range(6)
        ])
    add_lofted_shell(bm, reg_layer, m_rings, REG_MOUTH_DARK, smooth=True)

    # 4. Sculpted Angular Lower Jaw / Chin
    jaw_specs = [
        (+0.055, -0.044, 0.084, 0.024),
        (-0.025, -0.048, 0.076, 0.022),
        (-0.100, -0.043, 0.060, 0.018),
        (-0.160, -0.034, 0.040, 0.013),
        (-0.180, -0.028, 0.025, 0.009),
    ]
    j_rings = []
    for y_p, z_c, rx, rz in jaw_specs:
        j_rings.append([
            M_head @ Vector((rx * math.cos(2.0 * math.pi * k / 6), y_p, z_c + rz * math.sin(2.0 * math.pi * k / 6)))
            for k in range(6)
        ])
    add_lofted_shell(bm, reg_layer, j_rings, REG_HEAD_SNOUT, smooth=True)

    # 5. Two Prominent Long Ivory Canine Fangs + 6 Crisp Upper Grin Teeth
    for side in (-1.0, +1.0):
        add_tapered_claw_or_fang(
            bm, reg_layer,
            base_pos=(side * 0.056, -0.130, -0.016),
            direction=(side * 0.08, -0.06, -1.0),
            length=0.068,
            r_base=0.014,
            curve_vec=(-side * 0.006, +0.006, 0.0),
            segs=5,
            region_id=REG_CLAWS_TEETH,
            matrix=M_head,
            n_mid=2,
        )
        for pos, tlen, trad in [
            ((side * 0.024, -0.160, -0.012), 0.021, 0.0080),
            ((side * 0.074, -0.088, -0.014), 0.023, 0.0085),
            ((side * 0.086, -0.046, -0.012), 0.021, 0.0080),
        ]:
            add_tapered_claw_or_fang(
                bm, reg_layer,
                base_pos=pos,
                direction=(side * 0.14, -0.08, -1.0),
                length=tlen,
                r_base=trad,
                segs=4,
                region_id=REG_CLAWS_TEETH,
                matrix=M_head,
                n_mid=2,
            )

    # 6. Bright Acid-Yellow Almond Eyes + Bold Forward-Gazing Glossy Black Pupils + Heavy Russet Brows
    for side in (-1.0, +1.0):
        eye_yaw = math.radians(-side * 24.0)
        # (a) Subtle dark orbital socket rim framing the bright yellow eyeball
        m_sock = (
            M_head
            @ Matrix.Translation((side * 0.066, -0.068, +0.022))
            @ Euler((math.radians(4.0), math.radians(side * 4.0), eye_yaw), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(
            bm, reg_layer, (0.045, 0.032, 0.029),
            matrix=m_sock, segs=8, rings_n=4, region_id=REG_STRAPS_DARK,
        )
        # (b) Bright chartreuse-yellow eyeball seated prominently under brow
        m_eye = (
            M_head
            @ Matrix.Translation((side * 0.068, -0.075, +0.024))
            @ Euler((math.radians(4.0), math.radians(side * 4.0), eye_yaw), "XYZ").to_matrix().to_4x4()
        )
        add_ellipsoid(
            bm, reg_layer, (0.042, 0.032, 0.026),
            matrix=m_eye, segs=8, rings_n=4, region_id=REG_EYE_IRIS,
        )
        # (c) Bold glossy jet-black vertical-oval pupil seated proudly on front-outer iris face!
        m_pupil = m_eye @ Matrix.Translation((side * 0.011, -0.028, -0.002))
        add_ellipsoid(
            bm, reg_layer, (0.015, 0.015, 0.019),
            matrix=m_pupil, segs=6, rings_n=3, region_id=REG_EYE_PUPIL,
        )
        # (d) Heavy Overhanging Russet-Plum Upper Eyelid / Brow Ridge slanting slyly down toward nose!
        m_brow = (
            M_head
            @ Matrix.Translation((side * 0.076, -0.072, +0.053))
            @ Euler(
                (math.radians(-10.0), math.radians(-side * 18.0), math.radians(-side * 25.0)),
                "XYZ",
            ).to_matrix().to_4x4()
        )
        add_crisp_box(
            bm, reg_layer, (0.122, 0.080, 0.028),
            matrix=m_brow, bevel=0.005, region_id=REG_BROW_RUSSET,
            taper_x=1.08, taper_y=0.88,
        )

    # 7. Six Sharp Spiky Sandy-Tan Cheek-Frill Fins (3 dramatic tiered spikes per cheek!)
    for side in (-1.0, +1.0):
        for bpos, dvec, flen, frad in [
            ((side * 0.096, +0.020, +0.044), (side * 0.92, +0.28, +0.46), 0.116, 0.025),
            ((side * 0.106, +0.016, +0.008), (side * 0.98, +0.20, +0.05), 0.134, 0.028),
            ((side * 0.094, +0.022, -0.024), (side * 0.90, +0.24, -0.34), 0.102, 0.023),
        ]:
            add_tapered_claw_or_fang(
                bm, reg_layer,
                base_pos=bpos,
                direction=dvec,
                length=flen,
                r_base=frad,
                curve_vec=(0.0, +0.014, 0.0),
                segs=4,
                region_id=REG_CHEEK_FRILLS,
                matrix=M_head,
                n_mid=2,
            )

    # 8. Iconic Ranger Patrol Cap / Military Field Kepi
    m_cap = (
        M_head
        @ Matrix.Translation((0.0, +0.008, +0.068))
        @ Euler((math.radians(7.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    cap_segs = 8
    # (a) Sturdy khaki-tan headband
    b_rings = []
    for z_h, rx, ry in [(0.000, 0.106, 0.116), (0.008, 0.118, 0.128), (0.044, 0.120, 0.130), (0.052, 0.110, 0.120)]:
        b_rings.append([
            m_cap @ Vector((rx * math.cos(2.0 * math.pi * k / cap_segs + math.pi / cap_segs),
                            ry * math.sin(2.0 * math.pi * k / cap_segs + math.pi / cap_segs), z_h))
            for k in range(cap_segs)
        ])
    add_lofted_shell(bm, reg_layer, b_rings, REG_VEST_CANVAS, smooth=True)

    # (b) Angular faceted camo patrol-cap crown
    c_rings = []
    for z_h, rx, ry, y_off in [
        (0.046, 0.108, 0.118, 0.000),
        (0.060, 0.122, 0.132, -0.004),
        (0.122, 0.134, 0.146, -0.010),
        (0.138, 0.120, 0.132, -0.012),
    ]:
        ring = []
        for k in range(cap_segs):
            a = 2.0 * math.pi * k / cap_segs + math.pi / cap_segs
            z_mod = z_h + (0.010 if math.sin(a) < -0.3 else -0.006 if math.sin(a) > 0.3 else 0.0)
            ring.append(m_cap @ Vector((rx * math.cos(a), ry * math.sin(a) + y_off, z_mod)))
        c_rings.append(ring)
    add_lofted_shell(bm, reg_layer, c_rings, REG_HEAD_SNOUT, smooth=True)


def build_splayed_foot(bm, reg_layer, ankle_local, forward_dir_xy, M_body,
                       scale=1.0, toe_spread_deg=35.0):
    """
    Build a chunky, expressive 3-toed splayed reptilian foot/hand with 3 bold sculpted
    bone-ivory claws planted cleanly flat on Z = 0.000 (ALL parts transformed by M_body!).
    """
    fwd = Vector((forward_dir_xy[0], forward_dir_xy[1], 0.0)).normalized()
    right = Vector((fwd.y, -fwd.x, 0.0)).normalized()
    ankle = Vector(ankle_local)

    # 1. Chunky beveled palm/sole pad fused cleanly onto ankle and resting squarely on Z = 0.000!
    pad_center = Vector((ankle.x + fwd.x * 0.022 * scale, ankle.y + fwd.y * 0.022 * scale, 0.027 * scale))
    yaw = math.atan2(fwd.y, fwd.x) + math.pi * 0.5  # align local -Y with fwd
    m_pad = M_body @ Matrix.Translation(pad_center) @ Matrix.Rotation(yaw, 4, "Z")
    add_crisp_box(
        bm, reg_layer, (0.098 * scale, 0.092 * scale, 0.054 * scale),
        matrix=m_pad, bevel=0.011 * scale, region_id=REG_HIDE_CAMO,
        taper_x=0.80, taper_y=0.84,
    )

    # 2. Three splayed muscular toes + 3 chunky pointed bone-ivory claws gripping Z = 0.000!
    for ang_deg, len_mult in [(-toe_spread_deg, 0.88), (0.0, 1.05), (+toe_spread_deg, 0.90)]:
        ang = math.radians(ang_deg)
        t_dir = (fwd * math.cos(ang) + right * math.sin(ang)).normalized()
        t_len = 0.088 * scale * len_mult

        p_root = Vector((pad_center.x + t_dir.x * 0.016 * scale, pad_center.y + t_dir.y * 0.016 * scale, 0.032 * scale))
        p_mid  = Vector((p_root.x + t_dir.x * t_len * 0.54, p_root.y + t_dir.y * t_len * 0.54, 0.029 * scale))
        p_knuc = Vector((p_root.x + t_dir.x * t_len, p_root.y + t_dir.y * t_len, 0.023 * scale))

        add_tube_along_path(
            bm, reg_layer,
            [
                (p_root, 0.026 * scale, 0.023 * scale),
                (p_mid,  0.023 * scale, 0.020 * scale),
                (p_knuc, 0.020 * scale, 0.018 * scale),
            ],
            segs=5, region_id=REG_HIDE_CAMO, matrix=M_body,
        )

        # Bold bone-ivory claw emerging from toe tip, curving cleanly down onto Z = 0.000!
        claw_len = 0.074 * scale * len_mult
        claw_dir = Vector((t_dir.x * 0.92, t_dir.y * 0.92, -0.35)).normalized()
        add_tapered_claw_or_fang(
            bm, reg_layer,
            base_pos=(p_knuc.x - t_dir.x * 0.006 * scale, p_knuc.y - t_dir.y * 0.006 * scale, p_knuc.z + 0.002 * scale),
            direction=claw_dir,
            length=claw_len,
            r_base=0.019 * scale,
            curve_vec=(0.0, 0.0, -0.004 * scale),
            segs=5,
            region_id=REG_CLAWS_TEETH,
            matrix=M_body,
            n_mid=2,
        )


def build_four_muscular_limbs(bm, reg_layer, M_body):
    """
    Four chunky, muscular, 8-sided crouching reptilian limbs + 4 splayed 3-toed clawed feet
    planted firmly at Z = 0.000 — honoring ranger_gecko.jpg's sturdy prowling crouch!
    """
    # 1. Rear-Right Hind Leg (-X_loc: viewer's LEFT hero crouched muscular haunch!)
    hl_viewer = [
        ((-0.070, +0.215, 0.415), 0.088, 0.084),  # Muscular hip
        ((-0.148, +0.268, 0.348), 0.086, 0.080),  # Thick upper thigh
        ((-0.216, +0.312, 0.258), 0.075, 0.070),  # Bold angular knee
        ((-0.192, +0.285, 0.165), 0.065, 0.060),  # Muscular calf
        ((-0.170, +0.255, 0.080), 0.053, 0.050),  # Stout shin
        ((-0.166, +0.242, 0.026), 0.049, 0.046),  # Ankle fused right into palm pad!
    ]
    add_tube_along_path(bm, reg_layer, hl_viewer, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_foot(bm, reg_layer, (-0.166, +0.240, 0.0), (-0.52, -0.85), M_body, scale=1.08, toe_spread_deg=35.0)

    # 2. Rear-Left Hind Leg (+X_loc: tucked rear-center under belly)
    hl_far = [
        ((+0.070, +0.195, 0.408), 0.082, 0.078),
        ((+0.135, +0.220, 0.335), 0.076, 0.072),
        ((+0.188, +0.232, 0.245), 0.068, 0.064),
        ((+0.172, +0.198, 0.155), 0.058, 0.054),
        ((+0.158, +0.152, 0.078), 0.049, 0.046),
        ((+0.155, +0.130, 0.026), 0.045, 0.042),
    ]
    add_tube_along_path(bm, reg_layer, hl_far, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_foot(bm, reg_layer, (+0.155, +0.126, 0.0), (+0.15, -0.99), M_body, scale=1.00, toe_spread_deg=33.0)

    # 3. Front-Right Foreleg (-X_loc: viewer's front-center HERO reaching forelimb!)
    fl_viewer = [
        ((-0.110, -0.100, 0.445), 0.074, 0.070),  # Broad muscular shoulder
        ((-0.160, -0.072, 0.348), 0.068, 0.064),  # Muscular upper arm
        ((-0.186, -0.042, 0.242), 0.062, 0.058),  # Sharp angular crouched elbow
        ((-0.168, -0.110, 0.152), 0.056, 0.052),  # Stout forearm
        ((-0.152, -0.172, 0.078), 0.050, 0.046),  # Muscular wrist
        ((-0.148, -0.198, 0.026), 0.047, 0.044),  # Wrist fused right into palm pad!
    ]
    add_tube_along_path(bm, reg_layer, fl_viewer, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_foot(bm, reg_layer, (-0.148, -0.202, 0.0), (-0.16, -0.98), M_body, scale=1.20, toe_spread_deg=37.0)

    # 4. Front-Left Foreleg (+X_loc: far-right reaching forelimb defining prowling stride!)
    fl_far = [
        ((+0.106, -0.128, 0.438), 0.070, 0.066),  # Far shoulder
        ((+0.144, -0.142, 0.338), 0.064, 0.060),  # Upper arm
        ((+0.160, -0.165, 0.232), 0.058, 0.054),  # Elbow
        ((+0.160, -0.255, 0.142), 0.053, 0.050),  # Reaching forearm
        ((+0.158, -0.338, 0.074), 0.048, 0.045),  # Wrist
        ((+0.158, -0.376, 0.026), 0.045, 0.042),  # Wrist fused right into palm pad!
    ]
    add_tube_along_path(bm, reg_layer, fl_far, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)
    build_splayed_foot(bm, reg_layer, (+0.158, -0.380, 0.0), (+0.22, -0.97), M_body, scale=1.16, toe_spread_deg=37.0)


def add_volumetric_leaf_plume(bm, reg_layer, root_pos, dir_vec, length, width,
                              thickness, curve_vec, region_id, matrix=None):
    """
    Build a solid, watertight, 3D volumetric leafy fern-brush plume (diamond-faceted
    tapered frond with real thickness — ZERO flat strips or wire hoops!).
    """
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
    """
    Iconic curving leopard-camo tail sweeping high over the back and forward over the cap,
    terminating in a lush, volumetric, cascading moss-and-lime leafy brush (20 solid 3D plumes!).
    Clears the patrol cap cleanly so both the cap crown and drooping fern-mop silhouette pop!
    """
    tail_stations = [
        ((+0.000, +0.260, 0.410), 0.092, 0.086),  # Pelvis root
        ((+0.000, +0.358, 0.468), 0.082, 0.076),  # Sweeping back
        ((-0.012, +0.440, 0.575), 0.074, 0.070),  # Rear bend
        ((-0.014, +0.474, 0.715), 0.068, 0.064),  # Rising vertical back arch
        ((-0.008, +0.438, 0.848), 0.064, 0.060),  # Upper rear curve
        ((+0.000, +0.330, 0.946), 0.060, 0.056),  # High rear crest
        ((+0.006, +0.175, 0.998), 0.058, 0.055),  # High apex (matches ~0.964 normalized height!)
        ((+0.014, +0.005, 1.012), 0.059, 0.055),  # Sweeping forward over back
        ((+0.024, -0.165, 1.000), 0.062, 0.058),  # Approaching head
        ((+0.036, -0.320, 0.972), 0.068, 0.062),  # High above patrol cap (clean clearance!)
        ((+0.048, -0.438, 0.926), 0.078, 0.070),  # Thickened leafy brush head
        ((+0.056, -0.515, 0.868), 0.072, 0.066),  # Forward-drooping brush crown
        ((+0.060, -0.548, 0.812), 0.046, 0.044),  # Brush core tip
    ]
    add_tube_along_path(bm, reg_layer, tail_stations, segs=8, region_id=REG_HIDE_CAMO, matrix=M_body)

    # Volumetric Layered Moss-and-Lime Leafy Brush Plumes (20 closed 3D solid fern plumes!)
    bulb_center = Vector((+0.052, -0.482, 0.896))

    # Tier 1: Upper olive-moss collar tufts (8 solid plumes wrapping & transitioning from camo tail)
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

    # Tier 2: Mid-layer full lush chartreuse-lime leafy tufts (7 rich overlapping solid plumes!)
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

    # Tier 3: Lowest vibrant electric-lime hanging fern tips (5 dramatic cascading plumes!)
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
    """
    Partition all triangulated faces into strictly injective low-curvature charts per region
    and deterministically shelf-pack inside each region's disjoint rectangle -> 0 UV overlaps!
    """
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

        pad = 0.0024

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
        for _ in range(34):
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

    # Match exact live-pack 3/4 dynamic crouching prowl orientation (yaw +64 deg around Z ->
    # tight ~0.64 m Y depth, ~0.96 m Z height, 1.000 m X width, matching Gallery plate 1:1!)
    M_body = Matrix.Rotation(math.radians(64.0), 4, "Z")

    # Head turns craftily back toward the viewer (-Y) for direct sly eye contact in Front view!
    M_head = (
        M_body
        @ Matrix.Translation((-0.015, -0.340, 0.518))
        @ Euler((math.radians(-6.0), math.radians(4.0), math.radians(-34.0)), "XYZ").to_matrix().to_4x4()
    )

    build_torso_and_neck(bm, reg_layer, M_body)
    build_utility_vest_and_kit(bm, reg_layer, M_body)
    build_head_and_patrol_cap(bm, reg_layer, M_head)
    build_four_muscular_limbs(bm, reg_layer, M_body)
    build_tail_and_volumetric_brush(bm, reg_layer, M_body)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Exact live-pack bbox normalization:
    # Center X = 0.0, Center Y = 0.0, Z_min = 0.000, max_extent = 1.00000 m!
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

    # Triangulate BEFORE UV packing & sharp-edge marking so exported glTF matches 1:1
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

    # Mandatory Sharp-Edge Normal Rule (> 50 deg dihedral marked sharp) -> 0 opposing normals!
    bm.normal_update()
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(50.0))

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
    obj["study"] = "neon-batch-3"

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
    Generate 3x 1024x1024 painterly hand-crafted PBR textures tailored to ranger_gecko.jpg:
      - ranger_gecko_b3_albedo.png (sRGB)
      - ranger_gecko_b3_orm.png    (R=Occlusion, G=Roughness, B=Metallic)
      - ranger_gecko_b3_normal.png (tangent-space normal map)
    """
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), (0.28, 0.26, 0.26), dtype=np.float32)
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

    # 1. REG_HIDE_CAMO: Authentic ~65% weathered charcoal-slate hide + ~35% warm khaki-tan leopard camo patches w/ dark spots!
    def fn_hide_camo(rh, rw):
        macro = _fbm(rh, rw, [32, 16, 8], [0.55, 0.30, 0.15], seed=101)
        spots = _fbm(rh, rw, [12, 6], [0.65, 0.35], seed=202)
        scales = _fbm(rh, rw, [6, 3], [0.60, 0.40], seed=303)
        grain = _value_noise(rh, rw, 3, seed=404)

        # ~35% organic leopard-camo tan patches (no long stripes!)
        tan_mask = np.clip((macro - 0.55) * 9.0, 0.0, 1.0)
        spot_mask = np.clip((0.37 - spots) * 10.0, 0.0, 1.0)

        c_charcoal = np.array([0.24, 0.22, 0.225], dtype=np.float32)
        c_midgrey  = np.array([0.34, 0.31, 0.305], dtype=np.float32)
        c_tan      = np.array([0.65, 0.56, 0.37], dtype=np.float32)
        c_spot     = np.array([0.16, 0.145, 0.15], dtype=np.float32)

        base = c_charcoal[None, None, :] * (1.0 - scales[:, :, None] * 0.50) + c_midgrey[None, None, :] * (scales[:, :, None] * 0.50)
        col = base * (1.0 - tan_mask[:, :, None]) + c_tan[None, None, :] * tan_mask[:, :, None]
        sp = spot_mask * (0.40 + 0.60 * tan_mask)
        col = col * (1.0 - sp[:, :, None]) + c_spot[None, None, :] * sp[:, :, None]
        col *= (0.92 + 0.16 * grain[:, :, None])

        o = 0.84 + 0.14 * scales - 0.08 * sp
        r = 0.72 + 0.10 * (1.0 - scales) + 0.05 * tan_mask
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.45 + 0.26 * scales + 0.08 * grain - 0.06 * sp
        return col, o, r, m, hm

    paint_region(REG_HIDE_CAMO, fn_hide_camo)

    # 2. REG_HEAD_SNOUT: Finer speckled charcoal-slate & warm tan leopard camo (head, snout, cap crown)
    def fn_head_snout(rh, rw):
        macro = _fbm(rh, rw, [28, 14, 7], [0.55, 0.30, 0.15], seed=505)
        speck = _fbm(rh, rw, [9, 5], [0.65, 0.35], seed=606)
        scales = _fbm(rh, rw, [5, 3], [0.60, 0.40], seed=707)

        tan_mask = np.clip((macro - 0.57) * 8.0, 0.0, 1.0)
        dot_mask = np.clip((0.36 - speck) * 11.0, 0.0, 1.0)

        c_slate = np.array([0.33, 0.305, 0.31], dtype=np.float32)
        c_tan   = np.array([0.62, 0.53, 0.35], dtype=np.float32)
        c_dot   = np.array([0.16, 0.145, 0.15], dtype=np.float32)

        col = c_slate[None, None, :] * (1.0 - tan_mask[:, :, None]) + c_tan[None, None, :] * tan_mask[:, :, None]
        col = col * (1.0 - dot_mask[:, :, None] * 0.72) + c_dot[None, None, :] * (dot_mask[:, :, None] * 0.72)
        col *= (0.91 + 0.18 * scales[:, :, None])

        o = 0.86 + 0.12 * scales - 0.06 * dot_mask
        r = 0.68 + 0.12 * (1.0 - scales)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.22 * scales - 0.05 * dot_mask
        return col, o, r, m, hm

    paint_region(REG_HEAD_SNOUT, fn_head_snout)

    # 3. REG_VEST_CANVAS: Rugged weathered khaki-olive military canvas (soft subtle cloth weave + grime!)
    def fn_vest_canvas(rh, rw):
        dirt = _fbm(rh, rw, [40, 20, 10], [0.55, 0.30, 0.15], seed=808)
        mottle = _fbm(rh, rw, [16, 8], [0.60, 0.40], seed=858)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        weave = 0.5 + 0.25 * np.sin(xx * 2.1) + 0.25 * np.sin(yy * 2.1)
        micro = _value_noise(rh, rw, 3, seed=909)

        c_khaki_hi = np.array([0.60, 0.52, 0.35], dtype=np.float32)
        c_khaki_lo = np.array([0.41, 0.35, 0.235], dtype=np.float32)
        col = c_khaki_lo[None, None, :] * (1.0 - dirt[:, :, None]) + c_khaki_hi[None, None, :] * dirt[:, :, None]
        col *= (0.92 + 0.05 * weave[:, :, None] + 0.08 * mottle[:, :, None] + 0.05 * micro[:, :, None])

        o = 0.83 + 0.14 * dirt
        r = 0.86 + 0.08 * (1.0 - dirt)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.09 * weave + 0.14 * mottle + 0.06 * micro
        return col, o, r, m, hm

    paint_region(REG_VEST_CANVAS, fn_vest_canvas)

    # 4. REG_STRAPS_DARK: Heavy dark olive-brown leather/webbing harness straps & dorsal grab handle
    def fn_straps_dark(rh, rw):
        wear = _fbm(rh, rw, [24, 10], [0.60, 0.40], seed=1010)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        rib = 0.5 + 0.5 * np.sin(yy * 1.4)

        c_dark = np.array([0.22, 0.19, 0.145], dtype=np.float32)
        c_edge = np.array([0.35, 0.30, 0.22], dtype=np.float32)
        col = c_dark[None, None, :] * (1.0 - wear[:, :, None] * 0.6) + c_edge[None, None, :] * (wear[:, :, None] * 0.6)
        col *= (0.93 + 0.10 * rib[:, :, None])

        o = 0.80 + 0.14 * wear
        r = 0.74 + 0.12 * (1.0 - wear)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.46 + 0.16 * rib + 0.10 * wear
        return col, o, r, m, hm

    paint_region(REG_STRAPS_DARK, fn_straps_dark)

    # 5. REG_CLAWS_TEETH: Weathered cream-ivory bone claws, canine fangs & teeth
    def fn_claws_teeth(rh, rw):
        streak = _fbm(rh, rw, [24, 8], [0.55, 0.45], seed=1111)
        yy, xx = np.mgrid[0:rh, 0:rw].astype(np.float32)
        ridges = 0.5 + 0.5 * np.sin(xx * 0.85 + streak * 4.0)

        c_ivory = np.array([0.85, 0.79, 0.64], dtype=np.float32)
        c_root  = np.array([0.60, 0.53, 0.39], dtype=np.float32)
        col = c_root[None, None, :] * (1.0 - streak[:, :, None] * 0.78) + c_ivory[None, None, :] * (streak[:, :, None] * 0.78)
        col *= (0.94 + 0.10 * ridges[:, :, None])

        o = 0.88 + 0.10 * streak
        r = 0.42 + 0.14 * (1.0 - streak)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.14 * ridges
        return col, o, r, m, hm

    paint_region(REG_CLAWS_TEETH, fn_claws_teeth)

    # 6. REG_BRASS_BUCKLE: Weathered antique field-brass buckles & pouch snap buttons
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

    # 7. REG_CHEEK_FRILLS: Warm sandy-khaki cheek spikes
    def fn_frills(rh, rw):
        n = _fbm(rh, rw, [20, 8], [0.60, 0.40], seed=1313)
        c_tan = np.array([0.74, 0.65, 0.45], dtype=np.float32)
        c_dk  = np.array([0.46, 0.40, 0.29], dtype=np.float32)
        col = c_dk[None, None, :] * (1.0 - n[:, :, None]) + c_tan[None, None, :] * n[:, :, None]
        o = 0.88 + 0.10 * n
        r = 0.68 + 0.12 * (1.0 - n)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.16 * n
        return col, o, r, m, hm

    paint_region(REG_CHEEK_FRILLS, fn_frills)

    # 8. REG_BROW_RUSSET: Iconic dusty reddish-russet/plum hooded eyelids & brow ridges
    def fn_brow(rh, rw):
        n = _fbm(rh, rw, [18, 7], [0.60, 0.40], seed=1414)
        c_russet = np.array([0.46, 0.27, 0.26], dtype=np.float32)
        c_deep   = np.array([0.31, 0.18, 0.19], dtype=np.float32)
        col = c_deep[None, None, :] * (1.0 - n[:, :, None]) + c_russet[None, None, :] * n[:, :, None]
        o = 0.84 + 0.12 * n
        r = 0.64 + 0.14 * (1.0 - n)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.48 + 0.14 * n
        return col, o, r, m, hm

    paint_region(REG_BROW_RUSSET, fn_brow)

    # 9. REG_EYE_IRIS: Vivid acid-yellow / chartreuse reptile iris
    def fn_iris(rh, rw):
        n = _fbm(rh, rw, [14, 6], [0.60, 0.40], seed=1515)
        c_bright = np.array([0.87, 0.90, 0.14], dtype=np.float32)
        c_warm   = np.array([0.66, 0.72, 0.10], dtype=np.float32)
        col = c_warm[None, None, :] * (1.0 - n[:, :, None]) + c_bright[None, None, :] * n[:, :, None]
        o = np.full((rh, rw), 0.98, dtype=np.float32)
        r = np.full((rh, rw), 0.18, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.03 * n
        return col, o, r, m, hm

    paint_region(REG_EYE_IRIS, fn_iris)

    # 10. REG_EYE_PUPIL: Glossy jet-black reptilian pupil
    def fn_pupil(rh, rw):
        col = np.full((rh, rw, 3), (0.035, 0.038, 0.028), dtype=np.float32)
        o = np.full((rh, rw), 0.96, dtype=np.float32)
        r = np.full((rh, rw), 0.10, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = np.full((rh, rw), 0.50, dtype=np.float32)
        return col, o, r, m, hm

    paint_region(REG_EYE_PUPIL, fn_pupil)

    # 11. REG_MOUTH_DARK: Deep dark reddish-plum mouth interior & nostril pits
    def fn_mouth(rh, rw):
        n = _fbm(rh, rw, [14, 6], [0.60, 0.40], seed=1616)
        c_hi = np.array([0.28, 0.13, 0.15], dtype=np.float32)
        c_lo = np.array([0.13, 0.06, 0.07], dtype=np.float32)
        col = c_lo[None, None, :] * (1.0 - n[:, :, None]) + c_hi[None, None, :] * n[:, :, None]
        o = np.full((rh, rw), 0.72, dtype=np.float32)
        r = np.full((rh, rw), 0.48, dtype=np.float32)
        m = np.zeros((rh, rw), dtype=np.float32)
        hm = 0.50 + 0.08 * n
        return col, o, r, m, hm

    paint_region(REG_MOUTH_DARK, fn_mouth)

    # 12. REG_BRUSH_MOSS: Upper-tier rich olive-moss leafy tail brush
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

    # 13. REG_BRUSH_LIME: Vibrant electric mossy-lime cascading fern brush tips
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
    strength = 2.1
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

    albedo_path = TEX_DIR / "ranger_gecko_b3_albedo.png"
    orm_path = TEX_DIR / "ranger_gecko_b3_orm.png"
    normal_path = TEX_DIR / "ranger_gecko_b3_normal.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(nrm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ==============================================================================
# 6. SHARED PBR MATERIAL (M_RangerGecko_B3, 3x 1024x1024 EMBEDDED PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_RangerGecko_B3")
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
    nrm_node.inputs["Strength"].default_value = 0.65
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ==============================================================================
# 7. MANDATORY ZERO-DEFECT TECHNICAL GATES (FRESH RE-IMPORT + RAW GLB PARSER)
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

    return {
        "total_tris": total_tris,
        "opposing_normal_faces": opposing_mean,
        "opposing_any_corner_faces": opposing_any_corner,
        "min_unit_mean_vn_dot_gn": round(min_mean_dot, 5),
        "min_corner_vn_dot_gn": round(min_corner_dot, 5),
        "embedded_images": len(doc.get("images", [])),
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

    bm_raw.free()
    raw_nrm_audit = check_raw_glb_normals(glb_path)

    assert 3000 <= n_tris <= 4200, f"Triangle count {n_tris} outside target [3000, 4200]"
    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections}, examples={overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert raw_nrm_audit["opposing_normal_faces"] == 0, f"opposing_normal_faces={raw_nrm_audit['opposing_normal_faces']}"
    assert raw_nrm_audit["opposing_any_corner_faces"] == 0, f"opposing_any_corner_faces={raw_nrm_audit['opposing_any_corner_faces']}"

    return {
        "asset": "ranger_gecko_b3 (Moplurk)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "embedded_images": raw_nrm_audit["embedded_images"],
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "source_measured_from": "reimported_ranger_gecko_b3.glb",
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
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_normal_faces": raw_nrm_audit["opposing_normal_faces"],
        "opposing_any_corner_faces": raw_nrm_audit["opposing_any_corner_faces"],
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
# 8. 2x2 CYCLES KHRONOS PBR NEUTRAL DIAGNOSTIC RENDER OF RE-IMPORTED GLB
# ==============================================================================

def render_preview_sheet(glb_path: Path, out_png_path: Path):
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
        bg.inputs["Color"].default_value = (0.30, 0.30, 0.31, 1.0)
        bg.inputs["Strength"].default_value = 0.92

    def add_light(name, loc, target, energy, size=1.6, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key", (1.6, -2.3, 2.2), (0.0, 0.0, 0.45), 145.0, size=1.5, color=(1.0, 0.98, 0.94))
    add_light("Fill", (-2.1, -1.6, 1.2), (0.0, 0.0, 0.45), 78.0, size=2.0, color=(0.92, 0.95, 1.0))
    add_light("Rim", (-0.4, 2.4, 1.9), (0.0, 0.0, 0.48), 105.0, size=1.6, color=(1.0, 0.99, 0.96))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        ("front",   (0.0, -1.92, 0.62),   (0.0, 0.0, 0.48),    50.0, "1. Front Hero View (Gallery Angle)"),
        ("closeup", (0.28, -1.12, 0.64),  (0.10, -0.08, 0.54), 54.0, "2. Close-Up: Head, Patrol Cap & Kit Vest"),
        ("profile", (1.92, 0.0, 0.54),    (0.0, 0.0, 0.48),    50.0, "3. Profile +90 deg Silhouette"),
        ("back34",  (-1.35, +1.55, 0.92), (0.0, 0.0, 0.48),    50.0, "4. Back 3/4 (Tail Arch, Brush & Pouches)"),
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
        draw.rectangle([0, 0, 512, 24], fill=(22, 22, 25))
        draw.text((8, 6), label, fill=(242, 238, 220))
        tiles.append(im)
        tmp_png.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024))
    sheet.paste(tiles[0], (0, 0))
    sheet.paste(tiles[1], (512, 0))
    sheet.paste(tiles[2], (0, 512))
    sheet.paste(tiles[3], (512, 512))
    sheet.save(out_png_path)


# ==============================================================================
# 9. MAIN PIPELINE
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/6] Building watertight Moplurk (ranger_gecko_b3) geometry...")
    obj = build_ranger_gecko_mesh()

    print("[2/6] Generating 3x 1024x1024 painterly PBR textures...")
    albedo_path, orm_path, normal_path = generate_pbr_textures()

    print("[3/6] Assigning shared PBR material M_RangerGecko_B3...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path)

    blend_path = OUT_DIR / "ranger_gecko_b3.blend"
    glb_path = OUT_DIR / "ranger_gecko_b3.glb"
    metrics_path = OUT_DIR / "metrics.json"
    preview_path = OUT_DIR / "preview_check.png"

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

    print("[5/6] Auditing FRESH re-imported GLB + raw glTF normals + check-sculpt.mjs...")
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

    print(f"[6/6] Rendering 2x2 Cycles Khronos PBR Neutral preview -> {preview_path.name}...")
    render_preview_sheet(glb_path, preview_path)
    print("DONE!")


if __name__ == "__main__":
    main()
