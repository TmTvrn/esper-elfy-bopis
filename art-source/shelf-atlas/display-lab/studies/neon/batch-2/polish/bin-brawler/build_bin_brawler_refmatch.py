#!/usr/bin/env python3
"""
Neon Batch-2 Gallery-Anatomy Ref-Match Polish Builder — Crushbin (`bin_brawler`)

Writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/

Gallery-Anatomy Fix vs Batch-2:
  - Warm amber-peach glowing lid eyes: Shifts the two angled lid eyes in albedo &
    emissive from pink-white to fiery warm amber-peach (#FF9E44 rim -> #FFE8A6 core),
    matching `casting/refs/bin_brawler.jpg` and creating crisp color contrast against
    the 4 sculpted plum-magenta crusher jaw bars below.

Generates:
  - bin_brawler_b2_refmatch.blend (packed 4x 1024x1024 PBR textures)
  - bin_brawler_b2_refmatch.glb   (single shared PBR material M_BinBrawler_B2, extras)
  - textures/bin_brawler_b2_refmatch_{albedo,orm,normal,emissive}.png
  - metrics.json                  (100% reconciled from fresh re-imported GLB + raw GLB normal check)
  - refmatch_compare.png          (refs/bin_brawler.jpg vs b2 vs b2_refmatch in Front, Profile +90, Close-up Color + Rec.709 Grayscale)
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
from mathutils import Euler, Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ==============================================================================
# 0. PATHS & CONSTANTS
# ==============================================================================

OUT_DIR = Path(__file__).resolve().parent
TEX_DIR = OUT_DIR / "textures"
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
CHECK_SCULPT = REPO_ROOT / "tools" / "check-sculpt.mjs"
assert CHECK_SCULPT.exists(), f"Missing check-sculpt.mjs at {CHECK_SCULPT}"

B2_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-2/bin-brawler/bin_brawler_b2.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/bin_brawler.jpg"

TEX_SIZE = 1024

# UV Region IDs (each assigned a strictly disjoint rectangle in [0.02, 0.98]^2)
REG_OLIVE_METAL = 0      # Weathered olive-moss painted bin panels, lid shell, cheek panels
REG_STEEL_TRIM = 1       # Weathered industrial steel: apron plates, jaw lip, handle, cuffs, feet, hinges
REG_GLOVE_BODY = 2       # Plum-magenta padded leather boxing gloves (body, thumb, upper arms)
REG_GLOVE_KNUCKLE = 3    # Front outer knuckle faces of both gloves (receives signature battle-scuff patch)
REG_JAW_BARS = 4         # 4 sculpted vertical magenta crusher jaw bars inside mouth
REG_CAVITY_DARK = 5      # Recessed dark plum-gunmetal mouth throat & eye visor housing
REG_EYES_GLOW = 6        # Fiery warm amber-peach glowing lid eyes (#FF9E44 rim -> #FFE8A6 core)

UV_REGIONS = {
    REG_OLIVE_METAL:   (0.020, 0.470, 0.530, 0.980),
    REG_STEEL_TRIM:    (0.500, 0.980, 0.530, 0.980),
    REG_GLOVE_BODY:    (0.020, 0.340, 0.020, 0.495),
    REG_GLOVE_KNUCKLE: (0.365, 0.505, 0.020, 0.495),
    REG_JAW_BARS:      (0.530, 0.790, 0.210, 0.495),
    REG_CAVITY_DARK:   (0.530, 0.790, 0.020, 0.185),
    REG_EYES_GLOW:     (0.815, 0.980, 0.020, 0.495),
}


# ==============================================================================
# 1. WATERTIGHT MANIFOLD GEOMETRY PRIMITIVES
# ==============================================================================

def _tag_faces(faces, reg_layer, region_id, smooth=True):
    for f in faces:
        f[reg_layer] = region_id
        f.smooth = smooth


def add_lofted_shell(bm, reg_layer, rings, region_id, cap_bottom=True, cap_top=True,
                     smooth=True, face_reg_fn=None):
    """
    Build a strictly closed, outward-oriented watertight shell from a list of rings,
    where each ring is a list of N Vector((x,y,z)) points ordered CCW when viewed from +top.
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
        c_bot = sum((v.co for v in v_rings[0]), Vector((0, 0, 0))) / n_pts
        vc = bm.verts.new(c_bot)
        r0 = v_rings[0]
        for i in range(n_pts):
            j = (i + 1) % n_pts
            f = bm.faces.new((r0[j], r0[i], vc))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("bottom", 0, i) if face_reg_fn else region_id
            created.append(f)

    if cap_top:
        c_top = sum((v.co for v in v_rings[-1]), Vector((0, 0, 0))) / n_pts
        vc = bm.verts.new(c_top)
        rt = v_rings[-1]
        for i in range(n_pts):
            j = (i + 1) % n_pts
            f = bm.faces.new((rt[i], rt[j], vc))
            f.smooth = smooth
            f[reg_layer] = face_reg_fn("top", n_rings - 1, i) if face_reg_fn else region_id
            created.append(f)

    # Ensure outward signed volume for this shell
    bm.normal_update()
    vol = 0.0
    for f in created:
        vs = [v.co for v in f.verts]
        v0 = vs[0]
        for k in range(1, len(vs) - 1):
            vol += v0.dot(vs[k].cross(vs[k + 1])) / 6.0
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created)
    return created


def add_beveled_box(bm, reg_layer, size, matrix=None, bevel=0.012,
                    region_id=REG_STEEL_TRIM, taper_x=1.0, taper_y=1.0,
                    face_reg_fn=None):
    """
    Create a clean watertight chamfered box centered at origin in local space
    with dimensions (sx, sy, sz), optionally tapered at the top (+Z).
    """
    sx, sy, sz = size
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    b = min(bevel, hx * 0.35, hy * 0.35, hz * 0.35)
    M = matrix if matrix is not None else Matrix.Identity(4)

    def rect_oct(wx, wy, z, cb):
        # 8-point chamfered rectangle CCW from +Z
        return [
            M @ Vector((-wx + cb, -wy, z)),
            M @ Vector((+wx - cb, -wy, z)),
            M @ Vector((+wx, -wy + cb, z)),
            M @ Vector((+wx, +wy - cb, z)),
            M @ Vector((+wx - cb, +wy, z)),
            M @ Vector((-wx + cb, +wy, z)),
            M @ Vector((-wx, +wy - cb, z)),
            M @ Vector((-wx, -wy + cb, z)),
        ]

    # 4 Z-levels: bottom inset, bottom full, top full, top inset
    z_levels = [
        (-hz,      hx - b,           hy - b,           b * 0.65),
        (-hz + b,  hx,               hy,               b),
        (+hz - b,  hx * taper_x,     hy * taper_y,     b),
        (+hz,     (hx - b)*taper_x, (hy - b)*taper_y,  b * 0.65),
    ]
    rings = [rect_oct(wx, wy, z, cb) for (z, wx, wy, cb) in z_levels]
    return add_lofted_shell(bm, reg_layer, rings, region_id, smooth=True, face_reg_fn=face_reg_fn)


def add_beveled_poly_slab(bm, reg_layer, poly_2d, thickness, matrix=None,
                          bevel_z=0.008, bevel_in=0.006, region_id=REG_STEEL_TRIM,
                          face_reg_fn=None):
    """
    Extrude a 2D CCW polygon (in local XY plane) along local Z ∈ [-t/2, +t/2]
    with clean front/back chamfers, strictly watertight.
    Note: poly_2d must be star-shaped wrt its centroid for clean fan caps.
    """
    M = matrix if matrix is not None else Matrix.Identity(4)
    n = len(poly_2d)
    cx = sum(p[0] for p in poly_2d) / n
    cy = sum(p[1] for p in poly_2d) / n
    ht = thickness * 0.5
    bz = min(bevel_z, ht * 0.42)

    def inset_poly(scale_in):
        out = []
        for x, y in poly_2d:
            dx, dy = x - cx, y - cy
            dist = math.hypot(dx, dy)
            if dist > 1e-6 and scale_in > 0.0:
                f = max(0.25, (dist - scale_in) / dist)
                out.append((cx + dx * f, cy + dy * f))
            else:
                out.append((x, y))
        return out

    p_in = inset_poly(bevel_in)
    rings = [
        [M @ Vector((x, y, -ht)) for x, y in p_in],
        [M @ Vector((x, y, -ht + bz)) for x, y in poly_2d],
        [M @ Vector((x, y, +ht - bz)) for x, y in poly_2d],
        [M @ Vector((x, y, +ht)) for x, y in p_in],
    ]
    return add_lofted_shell(bm, reg_layer, rings, region_id, smooth=True, face_reg_fn=face_reg_fn)


def add_cylinder_beveled(bm, reg_layer, radius_bot, radius_top, height, segs=12,
                         bevel=0.008, matrix=None, region_id=REG_STEEL_TRIM,
                         face_reg_fn=None):
    """Watertight beveled cylinder along local Z ∈ [-h/2, +h/2]."""
    M = matrix if matrix is not None else Matrix.Identity(4)
    hh = height * 0.5
    bz = min(bevel, hh * 0.35)
    rb_in = max(radius_bot - bevel * 0.7, radius_bot * 0.5)
    rt_in = max(radius_top - bevel * 0.7, radius_top * 0.5)

    specs = [
        (-hh,      rb_in),
        (-hh + bz, radius_bot),
        (+hh - bz, radius_top),
        (+hh,      rt_in),
    ]
    rings = []
    for z, r in specs:
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            ring.append(M @ Vector((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    return add_lofted_shell(bm, reg_layer, rings, region_id, smooth=True, face_reg_fn=face_reg_fn)


def add_extruded_ring_cuff(bm, reg_layer, r_outer, r_inner, depth, segs=8,
                           bevel=0.008, matrix=None, outer_reg=REG_OLIVE_METAL,
                           trim_reg=REG_STEEL_TRIM):
    """
    Build a watertight thick octagonal/polygonal armored gauntlet cuff sleeve
    (solid thick-walled tube with beveled steel front/back rims and olive outer armor panels).
    Local axis along Z ∈ [-depth/2, +depth/2].
    """
    M = matrix if matrix is not None else Matrix.Identity(4)
    hd = depth * 0.5
    b = min(bevel, hd * 0.3, (r_outer - r_inner) * 0.35)

    # Profile loop around the wall cross-section (r, z) in CCW order so normals point outward
    prof = [
        (r_outer - b, -hd),
        (r_outer,     -hd + b),
        (r_outer,     +hd - b),
        (r_outer - b, +hd),
        (r_inner + b, +hd),
        (r_inner,     +hd - b),
        (r_inner,     -hd + b),
        (r_inner + b, -hd),
    ]
    # Segment index 1 is the outer cylindrical face (olive painted armor panel), rest is steel trim
    n_p = len(prof)
    v_grid = []
    for i in range(segs):
        a = (2.0 * math.pi * (i + 0.5)) / segs
        ca, sa = math.cos(a), math.sin(a)
        col = []
        for r, z in prof:
            col.append(bm.verts.new(M @ Vector((r * ca, r * sa, z))))
        v_grid.append(col)

    created = []
    for i in range(segs):
        j = (i + 1) % segs
        for k in range(n_p):
            kn = (k + 1) % n_p
            f = bm.faces.new((v_grid[i][k], v_grid[j][k], v_grid[j][kn], v_grid[i][kn]))
            f.smooth = True
            # Outer mid band is olive-green armor on sides/back/front, edges & rims are bare steel!
            f[reg_layer] = outer_reg if (k == 1) else trim_reg
            created.append(f)

    bm.normal_update()
    vol = 0.0
    for f in created:
        vs = [v.co for v in f.verts]
        v0 = vs[0]
        for k in range(1, len(vs) - 1):
            vol += v0.dot(vs[k].cross(vs[k + 1])) / 6.0
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created)
    return created


# ==============================================================================
# 2. HERO COMPONENT BUILDERS FOR CRUSHBIN (bin_brawler.jpg)
# ==============================================================================

def build_lower_bin_torso(bm, reg_layer):
    """
    Tapered weathered olive-moss metal bin torso with 3D vertical corrugated ribs,
    chunky steel vertical corner reinforcement rails, and 4 industrial corner feet
    resting dead-flat on Z = 0.000.
    """
    # Main ribbed tapered lower bin body: Z from 0.024 to 0.365
    # Perimeter has 20 vertices: 4 beveled corners + subtle vertical rib flutes on front, back, left, right
    def bin_ring(z, wx, wy, rib_amp):
        cb = 0.022
        pts = []
        # Front edge (-Y): left to right with 3 vertical ribs
        xs_f = [-wx + cb, -wx * 0.56, -wx * 0.44, -wx * 0.08, +wx * 0.08, +wx * 0.44, +wx * 0.56, +wx - cb]
        ribs_f = [0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0, 0.0]
        # Better clean ribbed wave: 2 bold recessed flutes along front & back
        pts.extend([
            Vector((-wx + cb,    -wy,             z)),
            Vector((-wx * 0.48,  -wy,             z)),
            Vector((-wx * 0.38,  -wy + rib_amp,   z)),
            Vector((-wx * 0.14,  -wy + rib_amp,   z)),
            Vector((-wx * 0.06,  -wy,             z)),
            Vector((+wx * 0.06,  -wy,             z)),
            Vector((+wx * 0.14,  -wy + rib_amp,   z)),
            Vector((+wx * 0.38,  -wy + rib_amp,   z)),
            Vector((+wx * 0.48,  -wy,             z)),
            Vector((+wx - cb,    -wy,             z)),
        ])
        # Right edge (+X)
        pts.extend([
            Vector((+wx,         -wy + cb,        z)),
            Vector((+wx,         -wy * 0.28,      z)),
            Vector((+wx - rib_amp, -wy * 0.16,    z)),
            Vector((+wx - rib_amp, +wy * 0.16,    z)),
            Vector((+wx,         +wy * 0.28,      z)),
            Vector((+wx,         +wy - cb,        z)),
        ])
        # Back edge (+Y)
        pts.extend([
            Vector((+wx - cb,    +wy,             z)),
            Vector((+wx * 0.45,  +wy,             z)),
            Vector((+wx * 0.34,  +wy - rib_amp,   z)),
            Vector((-wx * 0.34,  +wy - rib_amp,   z)),
            Vector((-wx * 0.45,  +wy,             z)),
            Vector((-wx + cb,    +wy,             z)),
        ])
        # Left edge (-X)
        pts.extend([
            Vector((-wx,         +wy - cb,        z)),
            Vector((-wx,         +wy * 0.28,      z)),
            Vector((-wx + rib_amp, +wy * 0.16,    z)),
            Vector((-wx + rib_amp, -wy * 0.16,    z)),
            Vector((-wx,         -wy * 0.28,      z)),
            Vector((-wx,         -wy + cb,        z)),
        ])
        # Shift slightly back (+0.025 Y) to balance jaw overhang
        return [Vector((p.x, p.y + 0.022, p.z)) for p in pts]

    # Z slices from bottom pan (0.022) to waist (0.370)
    rings = [
        bin_ring(0.022, 0.156, 0.132, 0.000),
        bin_ring(0.042, 0.172, 0.146, 0.008),
        bin_ring(0.180, 0.194, 0.158, 0.011),
        bin_ring(0.320, 0.214, 0.168, 0.011),
        bin_ring(0.365, 0.210, 0.166, 0.004),
        bin_ring(0.382, 0.192, 0.154, 0.000),
    ]
    # Corner bevel segments are steel trim; main panels are weathered olive green
    corner_indices = {9, 15, 21, 27}
    def torso_reg(kind, r_idx, i_idx):
        if kind in ("bottom", "top"):
            return REG_STEEL_TRIM
        if i_idx in corner_indices:
            return REG_STEEL_TRIM
        return REG_OLIVE_METAL

    add_lofted_shell(bm, reg_layer, rings, REG_OLIVE_METAL, smooth=True, face_reg_fn=torso_reg)

    # 4 Industrial Corner Steel Bumper-Boots / Feet (2 iconic tall front boots + 2 sturdy rear boots)
    # Resting DEAD FLAT on Z = 0.000!
    # Look at bin_brawler.jpg: two chunky steel rectangular pillar-boots at front-left & front-right!
    for sx in (-1.0, +1.0):
        # Front chunky steel boot: Z = 0.000..0.158, slightly canted outward at top to hug tapered bin
        m_front = (
            Matrix.Translation((sx * 0.148, -0.118, 0.079))
            @ Euler((math.radians(-4.0), math.radians(sx * -5.0), math.radians(sx * -8.0)), "XYZ").to_matrix().to_4x4()
        )
        # Keep bottom strictly flat at Z = 0.000 by clamping after transform (better: build explicit rings!)
        b_x0, b_x1 = sx * 0.106, sx * 0.184
        if b_x0 > b_x1:
            b_x0, b_x1 = b_x1, b_x0
        # Build angled front boot directly with exact flat sole at Z = 0.000
        def foot_ring(z, x_shift, y_f, y_b, hw, cb):
            cx = sx * (0.148 + x_shift)
            return [
                Vector((cx - hw + cb, y_f,      z)),
                Vector((cx + hw - cb, y_f,      z)),
                Vector((cx + hw,      y_f + cb, z)),
                Vector((cx + hw,      y_b - cb, z)),
                Vector((cx + hw - cb, y_b,      z)),
                Vector((cx - hw + cb, y_b,      z)),
                Vector((cx - hw,      y_b - cb, z)),
                Vector((cx - hw,      y_f + cb, z)),
            ]

        f_rings = [
            foot_ring(0.000, 0.000, -0.162, -0.074, 0.044, 0.008),
            foot_ring(0.012, 0.002, -0.168, -0.068, 0.049, 0.010),
            foot_ring(0.144, 0.022, -0.174, -0.080, 0.049, 0.010),
            foot_ring(0.158, 0.024, -0.164, -0.088, 0.042, 0.008),
        ]
        add_lofted_shell(bm, reg_layer, f_rings, REG_STEEL_TRIM, smooth=True)

        # Rear sturdy steel stabilizer foot: Z = 0.000..0.120
        r_rings = [
            foot_ring(0.000, -0.004, +0.104, +0.178, 0.042, 0.008),
            foot_ring(0.012, -0.002, +0.098, +0.184, 0.047, 0.009),
            foot_ring(0.108, +0.014, +0.106, +0.188, 0.047, 0.009),
            foot_ring(0.120, +0.016, +0.114, +0.180, 0.040, 0.008),
        ]
        add_lofted_shell(bm, reg_layer, r_rings, REG_STEEL_TRIM, smooth=True)


def build_waist_apron_collar(bm, reg_layer):
    """
    Iconic multi-plate flared weathered-steel armored skirt/collar right below the jaw box!
    Matches bin_brawler.jpg's 3 bold angled front steel plates (pointed center chevron +
    two flared flanking plates) plus side & rear armored collar plates wrapping 360 degrees.
    """
    # 1. Center Front Chevron Shield Plate (most prominent foreground plate!)
    poly_center = [
        (-0.088, +0.062),
        (+0.088, +0.062),
        (+0.098, -0.012),
        (+0.000, -0.072),  # Bold downward point!
        (-0.098, -0.012),
    ]
    m_center = (
        Matrix.Translation((0.0, -0.194, 0.332))
        @ Euler((math.radians(66.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_beveled_poly_slab(
        bm, reg_layer, poly_center, thickness=0.024, matrix=m_center,
        bevel_z=0.007, bevel_in=0.006, region_id=REG_STEEL_TRIM
    )

    # 2. Front-Left & Front-Right Flared Flanking Plates
    poly_flank = [
        (-0.072, +0.056),
        (+0.072, +0.056),
        (+0.082, -0.052),
        (-0.082, -0.052),
    ]
    for sx in (-1.0, +1.0):
        m_flank = (
            Matrix.Translation((sx * 0.146, -0.156, 0.342))
            @ Euler((math.radians(62.0), math.radians(sx * -12.0), math.radians(sx * 32.0)), "XYZ").to_matrix().to_4x4()
        )
        add_beveled_poly_slab(
            bm, reg_layer, poly_flank, thickness=0.022, matrix=m_flank,
            bevel_z=0.006, bevel_in=0.005, region_id=REG_STEEL_TRIM
        )

    # 3. Side Apron Plates (left & right hip armor)
    poly_side = [
        (-0.086, +0.048),
        (+0.086, +0.048),
        (+0.092, -0.044),
        (-0.092, -0.044),
    ]
    for sx in (-1.0, +1.0):
        m_side = (
            Matrix.Translation((sx * 0.214, 0.024, 0.348))
            @ Euler((math.radians(64.0), 0.0, math.radians(sx * 90.0)), "XYZ").to_matrix().to_4x4()
        )
        add_beveled_poly_slab(
            bm, reg_layer, poly_side, thickness=0.020, matrix=m_side,
            bevel_z=0.006, bevel_in=0.005, region_id=REG_STEEL_TRIM
        )

    # 4. Rear Apron Plates (completing the 360-degree industrial collar cleanly)
    poly_rear = [
        (-0.095, +0.052),
        (+0.095, +0.052),
        (+0.105, -0.048),
        (-0.105, -0.048),
    ]
    for sx in (-1.0, +1.0):
        m_rear = (
            Matrix.Translation((sx * 0.106, +0.186, 0.345))
            @ Euler((math.radians(-62.0), 0.0, math.radians(sx * -14.0)), "XYZ").to_matrix().to_4x4()
        )
        add_beveled_poly_slab(
            bm, reg_layer, poly_rear, thickness=0.022, matrix=m_rear,
            bevel_z=0.006, bevel_in=0.005, region_id=REG_STEEL_TRIM
        )


def build_upper_jaw_chassis(bm, reg_layer):
    """
    Heavy upper metal dumpster jaw frame (Z ≈ 0.375..0.635):
      - Solid mouth floor & dark plum-gunmetal rear throat enclosure (zero light leaks!)
      - Iconic CRENELLATED / JAGGED STEEL LOWER JAW LIP along front rim (bin_brawler.jpg!)
      - Thick octagonal beveled cheek/shoulder plates on left & right (steel rim + olive inner panel)
      - Dual rear heavy industrial steel lid-hinge posts
    """
    # 1. Main Rear & Floor Chassis Core Box (back wall + floor of mouth cavity)
    # Recessed back wall sits at Y ∈ [+0.052, +0.192], Z ∈ [0.398, 0.626] (>=7mm clear of torso, floor, rear apron, cheek!)
    m_back = Matrix.Translation((0.0, +0.122, 0.512))
    def back_reg(kind, r_idx, i_idx):
        if kind == "side" and i_idx == 0:
            return REG_CAVITY_DARK
        if kind == "side" and i_idx in (3, 4, 5, 7):
            return REG_OLIVE_METAL
        return REG_STEEL_TRIM

    add_beveled_box(
        bm, reg_layer, size=(0.450, 0.140, 0.228), matrix=m_back,
        bevel=0.014, region_id=REG_OLIVE_METAL, face_reg_fn=back_reg
    )

    # Thick jaw floor tray extending forward under the 4 crusher bars (inset X by 9mm from lip!)
    m_floor = Matrix.Translation((0.0, -0.025, 0.408))
    def floor_reg(kind, r_idx, i_idx):
        return REG_CAVITY_DARK if kind == "top" else REG_STEEL_TRIM
    add_beveled_box(
        bm, reg_layer, size=(0.422, 0.340, 0.068), matrix=m_floor,
        bevel=0.010, region_id=REG_STEEL_TRIM, face_reg_fn=floor_reg
    )

    # 2. Iconic CRENELLATED FRONT STEEL LOWER JAW LIP (bin_brawler.jpg!)
    m_lip_base = (
        Matrix.Translation((0.0, -0.184, 0.426))
        @ Euler((math.radians(-6.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_beveled_box(
        bm, reg_layer, size=(0.440, 0.058, 0.080), matrix=m_lip_base,
        bevel=0.008, region_id=REG_STEEL_TRIM
    )

    # 4 bold forged-steel jagged crusher teeth/notches spanning the lower lip (inset >=5mm from lip front face!)
    tooth_specs = [
        (-0.146, 0.078, 0.044, 0.452),
        (-0.042, 0.068, 0.036, 0.450),
        (+0.056, 0.070, 0.038, 0.450),
        (+0.150, 0.078, 0.044, 0.452),
    ]
    for tx, tw, th, tzb in tooth_specs:
        m_t = (
            Matrix.Translation((tx, -0.184, tzb + th * 0.5))
            @ Euler((math.radians(-6.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
        )
        add_beveled_box(
            bm, reg_layer, size=(tw, 0.046, th), matrix=m_t,
            bevel=0.006, taper_x=0.88, taper_y=0.92, region_id=REG_STEEL_TRIM
        )

    # 3. Left & Right Thick Chamfered Cheek / Shoulder Armor Walls (X ≈ ±0.228)
    cheek_poly = [
        (-0.185, -0.118),
        (+0.185, -0.118),
        (+0.198, +0.068),
        (+0.138, +0.134),
        (-0.125, +0.124),
        (-0.196, +0.035),
    ]
    for sx in (-1.0, +1.0):
        rot_cheek = Matrix((
            (0.0, 0.0, sx, 0.0),
            (1.0, 0.0, 0.0, 0.0),
            (0.0, 1.0, 0.0, 0.0),
            (0.0, 0.0, 0.0, 1.0),
        ))
        if sx < 0:
            rot_cheek = Matrix((
                (0.0,  0.0, -1.0, 0.0),
                (-1.0, 0.0,  0.0, 0.0),
                (0.0,  1.0,  0.0, 0.0),
                (0.0,  0.0,  0.0, 1.0),
            ))
            c_poly = [(-x, y) for (x, y) in reversed(cheek_poly)]
        else:
            c_poly = cheek_poly

        m_cheek = Matrix.Translation((sx * 0.224, +0.006, 0.508)) @ rot_cheek
        def cheek_reg(kind, r_idx, i_idx):
            if kind == "bottom":
                return REG_CAVITY_DARK
            return REG_STEEL_TRIM
        add_beveled_poly_slab(
            bm, reg_layer, c_poly, thickness=0.058, matrix=m_cheek,
            bevel_z=0.010, bevel_in=0.010, region_id=REG_STEEL_TRIM,
            face_reg_fn=cheek_reg
        )

        # Olive-green armor plate inlaid on the outer cheek face
        m_panel = Matrix.Translation((sx * 0.252, +0.012, 0.506))
        add_beveled_box(
            bm, reg_layer, size=(0.022, 0.212, 0.138), matrix=m_panel,
            bevel=0.006, region_id=REG_OLIVE_METAL
        )

    # 4. Dual Rear Heavy Industrial Steel Lid-Hinge Posts & Barrels (X = ±0.192, Y = +0.208, Z = 0.62)
    for sx in (-1.0, +1.0):
        m_post = Matrix.Translation((sx * 0.192, +0.208, 0.618))
        add_beveled_box(
            bm, reg_layer, size=(0.054, 0.062, 0.148), matrix=m_post,
            bevel=0.008, region_id=REG_STEEL_TRIM
        )
        m_pin = (
            Matrix.Translation((sx * 0.192, +0.214, 0.672))
            @ Euler((0.0, math.radians(90.0), 0.0), "XYZ").to_matrix().to_4x4()
        )
        add_cylinder_beveled(
            bm, reg_layer, radius_bot=0.024, radius_top=0.024, height=0.072,
            segs=8, bevel=0.005, matrix=m_pin, region_id=REG_STEEL_TRIM
        )


def build_crusher_jaw_bars(bm, reg_layer):
    """
    RESTORE SCULPTED MOUTH JAW BARS (bin_brawler.jpg!):
    4 chunky vertical rounded/beveled magenta crusher bars / accordion teeth packed
    side-by-side inside the open steel jaw cavity, bulging cleanly forward right
    behind and above the crenellated steel lower jaw lip!
    """
    bar_xs = [-0.138, -0.046, +0.046, +0.138]
    bar_hw = 0.039

    for idx, bx in enumerate(bar_xs):
        bulge_extra = 0.006 if idx in (1, 2) else 0.0
        prof_yz = [
            (+0.068, 0.425),
            (-0.142 - bulge_extra, 0.430),
            (-0.170 - bulge_extra, 0.468),
            (-0.176 - bulge_extra, 0.515),
            (-0.158 - bulge_extra, 0.562),
            (-0.114 - bulge_extra, 0.598),
            (-0.035, 0.612),
            (+0.068, 0.596),
        ]
        cy = sum(p[0] for p in prof_yz) / len(prof_yz)
        cz = sum(p[1] for p in prof_yz) / len(prof_yz)

        def inset_yz(amount):
            out = []
            for y, z in prof_yz:
                dy, dz = y - cy, z - cz
                d = math.hypot(dy, dz)
                f = max(0.3, (d - amount) / max(d, 1e-6))
                out.append((cy + dy * f, cz + dz * f))
            return out

        p_in = inset_yz(0.011)
        x_specs = [
            (bx - bar_hw,          p_in),
            (bx - bar_hw + 0.010,  prof_yz),
            (bx + bar_hw - 0.010,  prof_yz),
            (bx + bar_hw,          p_in),
        ]
        rings = [[Vector((x, y, z)) for (y, z) in pts] for (x, pts) in x_specs]
        add_lofted_shell(bm, reg_layer, rings, REG_JAW_BARS, smooth=True)


def build_hinged_lid_eyes_and_handle(bm, reg_layer):
    r"""
    RESTORE HINGED SCOWLING LID + WARM AMBER-PEACH LID EYES + TOP METAL HANDLE!
    Explicitly triangulates the non-convex lid cheek end-caps with 6 convex-safe
    non-overlapping triangles per side so there is ZERO coplanar cap foldover at
    x ≈ -0.248 / +0.260!
    """
    lid_pivot = Vector((0.0, +0.192, 0.655))
    lid_pitch = math.radians(-15.0)
    M_lid = (
        Matrix.Translation(lid_pivot)
        @ Euler((lid_pitch, 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )

    # 1. Heavy Beveled Dumpster Lid Slab with forward-overhanging scowling visor brow
    lid_yz = [
        (+0.040, -0.016),
        (-0.324, -0.016),
        (-0.378, -0.048),
        (-0.404, -0.032),
        (-0.344, +0.036),
        (-0.278, +0.056),
        (+0.030, +0.056),
        (+0.050, +0.032),
    ]
    cy = sum(p[0] for p in lid_yz) / len(lid_yz)
    cz = sum(p[1] for p in lid_yz) / len(lid_yz)

    def inset_lid(amount):
        out = []
        for y, z in lid_yz:
            dy, dz = y - cy, z - cz
            d = math.hypot(dy, dz)
            f = max(0.3, (d - amount) / max(d, 1e-6))
            out.append((cy + dy * f, cz + dz * f))
        return out

    lid_in = inset_lid(0.015)
    lx_specs = [
        (-0.264, lid_in),
        (-0.246, lid_yz),
        (-0.186, lid_yz),
        (+0.186, lid_yz),
        (+0.246, lid_yz),
        (+0.264, lid_in),
    ]
    lid_v_rings = [
        [bm.verts.new(M_lid @ Vector((x, y, z))) for (y, z) in pts]
        for (x, pts) in lx_specs
    ]

    # Build lid side walls + strictly planar non-overlapping 6-tri convex decomposition caps!
    lid_faces = []
    n_rings = len(lid_v_rings)
    n_pts = len(lid_yz)
    for r in range(n_rings - 1):
        r0 = lid_v_rings[r]
        r1 = lid_v_rings[r + 1]
        for i in range(n_pts):
            j = (i + 1) % n_pts
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.smooth = True
            if i == 0:
                f[reg_layer] = REG_CAVITY_DARK
            elif r in (0, 4) and i in (2, 3, 4):
                f[reg_layer] = REG_STEEL_TRIM
            else:
                f[reg_layer] = REG_OLIVE_METAL
            lid_faces.append(f)

    # Strictly convex decomposition of the 8-gon lid cheek profile along chord 1-4:
    #   Left visor quad (1,2,3,4) -> (1,2,4), (2,3,4)
    #   Right deck 6-gon (0,1,4,5,6,7) -> (0,1,7), (1,6,7), (1,5,6), (1,4,5)
    # ZERO centroid foldover, ZERO coplanar overlap at x ≈ -0.248 / +0.260!
    lid_cap_tris = [(1, 2, 4), (2, 3, 4), (0, 1, 7), (1, 6, 7), (1, 5, 6), (1, 4, 5)]
    # Bottom (-X) cheek cap: outward normal is -X
    r_neg = lid_v_rings[0]
    for a, b, c in lid_cap_tris:
        f = bm.faces.new((r_neg[a], r_neg[c], r_neg[b]))
        f.smooth = True
        f[reg_layer] = REG_STEEL_TRIM
        lid_faces.append(f)
    # Top (+X) cheek cap: outward normal is +X
    r_pos = lid_v_rings[-1]
    for a, b, c in lid_cap_tris:
        f = bm.faces.new((r_pos[a], r_pos[b], r_pos[c]))
        f.smooth = True
        f[reg_layer] = REG_STEEL_TRIM
        lid_faces.append(f)

    bm.normal_update()
    vol_lid = 0.0
    for f in lid_faces:
        vs = [v.co for v in f.verts]
        v0 = vs[0]
        for k in range(1, len(vs) - 1):
            vol_lid += v0.dot(vs[k].cross(vs[k + 1])) / 6.0
    if vol_lid < 0.0:
        bmesh.ops.reverse_faces(bm, faces=lid_faces)

    # 2. Chunky Bolted Steel Corner Bumper Caps on Front-Left & Front-Right of Lid
    #    Step proud by >=5mm in X and Z so ZERO near-coplanar overlap with lid cheek/flange!
    for sx in (-1.0, +1.0):
        m_cap = (
            M_lid
            @ Matrix.Translation((sx * 0.242, -0.332, +0.025))
            @ Euler((math.radians(32.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
        )
        add_beveled_box(
            bm, reg_layer, size=(0.066, 0.086, 0.054), matrix=m_cap,
            bevel=0.009, region_id=REG_STEEL_TRIM
        )

    # 3. RESTORED CHUNKY TRAPEZOIDAL INDUSTRIAL STEEL TOP HANDLE (bin_brawler.jpg!)
    handle_y = -0.165
    handle_path = [
        (Vector((-0.126, handle_y, +0.044)), Vector((+0.26, 0.0, +0.96)).normalized(), 0.023, 0.026),
        (Vector((-0.102, handle_y, +0.118)), Vector((+0.42, 0.0, +0.91)).normalized(), 0.022, 0.025),
        (Vector((-0.086, handle_y, +0.136)), Vector((+0.92, 0.0, +0.39)).normalized(), 0.021, 0.024),
        (Vector((+0.000, handle_y, +0.138)), Vector((+1.00, 0.0, +0.00)).normalized(), 0.021, 0.024),
        (Vector((+0.086, handle_y, +0.136)), Vector((+0.92, 0.0, -0.39)).normalized(), 0.021, 0.024),
        (Vector((+0.102, handle_y, +0.118)), Vector((+0.42, 0.0, -0.91)).normalized(), 0.022, 0.025),
        (Vector((+0.126, handle_y, +0.044)), Vector((+0.26, 0.0, -0.96)).normalized(), 0.023, 0.026),
    ]
    h_rings = []
    for pt, tang, rw, ry in handle_path:
        side_y = Vector((0.0, 1.0, 0.0))
        norm_xz = side_y.cross(tang).normalized()
        cb = 0.005
        sec = [
            (-rw + cb, -ry),
            (+rw - cb, -ry),
            (+rw,      -ry + cb),
            (+rw,      +ry - cb),
            (+rw - cb, +ry),
            (-rw + cb, +ry),
            (-rw,      +ry - cb),
            (-rw,      -ry + cb),
        ]
        ring = [M_lid @ (pt + norm_xz * u + side_y * v) for (u, v) in sec]
        h_rings.append(ring)
    add_lofted_shell(bm, reg_layer, h_rings, REG_STEEL_TRIM, cap_bottom=True, cap_top=True, smooth=True)

    # 4. RECESSED DARK PLUM EYE-VISOR HOUSING UNDER THE LID BROW
    m_visor = (
        M_lid
        @ Matrix.Translation((0.0, -0.298, -0.056))
        @ Euler((math.radians(16.0), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    )
    add_beveled_box(
        bm, reg_layer, size=(0.358, 0.114, 0.072), matrix=m_visor,
        bevel=0.008, taper_x=0.96, taper_y=0.92, region_id=REG_CAVITY_DARK
    )

    # 5. RESTORED TWO FIERCE WARM AMBER-PEACH GLOWING LID EYES (\   /)
    #    Clean >=4mm stepped clearances between visor front (-0.057), bezel (-0.063), and eye (-0.068)!
    for sx in (-1.0, +1.0):
        if sx < 0:
            eye_poly = [
                (-0.068, +0.022),
                (+0.060, -0.008),
                (+0.064, -0.022),
                (-0.048, -0.012),
            ]
        else:
            eye_poly = [
                (-0.064, -0.022),
                (-0.060, -0.008),
                (+0.068, +0.022),
                (+0.048, -0.012),
            ]

        rot_eye = Matrix((
            (1.0, 0.0,  0.0, 0.0),
            (0.0, 0.0, -1.0, 0.0),
            (0.0, 1.0,  0.0, 0.0),
            (0.0, 0.0,  0.0, 1.0),
        ))
        bezel_poly = [(x * 1.24, y * 1.48) for (x, y) in eye_poly]
        m_bezel = m_visor @ Matrix.Translation((sx * 0.088, -0.050, +0.002)) @ rot_eye
        add_beveled_poly_slab(
            bm, reg_layer, bezel_poly, thickness=0.026, matrix=m_bezel,
            bevel_z=0.004, bevel_in=0.004, region_id=REG_CAVITY_DARK
        )

        m_eye = m_visor @ Matrix.Translation((sx * 0.088, -0.057, +0.002)) @ rot_eye
        add_beveled_poly_slab(
            bm, reg_layer, eye_poly, thickness=0.022, matrix=m_eye,
            bevel_z=0.003, bevel_in=0.002, region_id=REG_EYES_GLOW
        )


def build_sculpted_boxing_glove(bm, reg_layer, matrix, mirror_x=1.0, scale=1.0):
    """
    Chunky sculpted plum-magenta padded boxing glove (matching bin_brawler.jpg!):
      - Bold clenched fist dome with 3 unmistakable recessed finger-division creases
        across the VISIBLE front/outer/knuckle punching surface!
      - Signature pale weathered battle-scuff patch mapped right onto the broad
        upper-outer knuckle plateau (REG_GLOVE_KNUCKLE).
      - Distinct sculpted tucked thumb pad nestled on the inner-bottom side of the fist.

    Local glove coords before `matrix`:
      - Wrist enters at Z = -0.095 * s
      - Knuckles punch forward along +Z up to +0.118 * s
      - Outer/top knuckle face (visible to camera!) is toward +X*mirror_x and -Y
      - Clenched curled fingers wrap across the +Z front & +Y inner-front face
    """
    s = scale
    # 16 circumferential points so 3 crisp clenched-finger creases carve deeply across the front/knuckle ridge!
    n_seg = 16
    z_slices = [
        (-0.092 * s, 0.064 * s, 0.060 * s, 0.000),  # wrist seat inside armored cuff
        (-0.060 * s, 0.090 * s, 0.084 * s, 0.004),  # padded base flare
        (-0.008 * s, 0.112 * s, 0.100 * s, 0.014),  # broad meaty mid-glove with knuckle valleys!
        (+0.050 * s, 0.112 * s, 0.098 * s, 0.018),  # bold sculpted clenched knuckle crest!
        (+0.092 * s, 0.090 * s, 0.078 * s, 0.014),  # rounded curled finger tops
        (+0.116 * s, 0.052 * s, 0.044 * s, 0.005),  # punching tip cap
    ]

    rings = []
    for z, rx, ry, c_amp in z_slices:
        ring = []
        for i in range(n_seg):
            a = 2.0 * math.pi * i / n_seg
            ca, sa = math.cos(a), math.sin(a)
            # Chunky squared-off boxing glove cross-section (superellipsoid p=2.8)
            sq = 1.0 / ((abs(ca) ** 2.8 + abs(sa) ** 2.8) ** (1.0 / 2.8))
            x = ca * sq * rx
            y = sa * sq * ry
            # Carve 3 bold clenched-finger grooves across the VISIBLE outer/front face!
            # In our arm poses (Euler X≈78°), local +Y points DOWN/FRONT and local -Y points UP/BACK;
            # local +Z points FORWARD (-Y world)! So grooves spaced along angle a around the
            # front-outer hemisphere (-0.55..+1.75 rad) read clearly from BOTH Front & 3/4 views!
            if c_amp > 0.0:
                groove = 0.0
                for g_ang in (-0.38, +0.38, +1.18):
                    da = abs(((a - g_ang + math.pi) % (2.0 * math.pi)) - math.pi)
                    if da < 0.26:
                        groove += math.cos(da / 0.26 * math.pi * 0.5) ** 2
                r_scale = 1.0 - c_amp * 1.15 * min(groove, 1.0)
                x *= r_scale
                y *= r_scale
            ring.append(matrix @ Vector((x * mirror_x, y, z)))
        rings.append(ring)

    # Tag the broad center-front/outer knuckle cap faces for the signature battle-scuff patch!
    def glove_reg(kind, r_idx, i_idx):
        if kind == "side" and r_idx in (2, 3) and i_idx in (0, 1, 2, 14, 15):
            return REG_GLOVE_KNUCKLE
        return REG_GLOVE_BODY

    add_lofted_shell(bm, reg_layer, rings, REG_GLOVE_BODY, smooth=True, face_reg_fn=glove_reg)

    # 2. Sculpted Tucked Padded Thumb nestled tightly along inner-lower edge of glove
    thumb_rings = []
    t_segs = 8
    t_path = [
        (Vector((-0.072 * s * mirror_x, +0.022 * s, -0.044 * s)), 0.038 * s, 0.036 * s),
        (Vector((-0.094 * s * mirror_x, +0.054 * s, -0.004 * s)), 0.045 * s, 0.042 * s),
        (Vector((-0.082 * s * mirror_x, +0.080 * s, +0.042 * s)), 0.042 * s, 0.038 * s),
        (Vector((-0.046 * s * mirror_x, +0.086 * s, +0.070 * s)), 0.034 * s, 0.030 * s),
        (Vector((-0.020 * s * mirror_x, +0.076 * s, +0.076 * s)), 0.020 * s, 0.018 * s),
    ]
    for k, (pt, rx, ry) in enumerate(t_path):
        if k == 0:
            tang = (t_path[1][0] - t_path[0][0]).normalized()
        elif k == len(t_path) - 1:
            tang = (t_path[-1][0] - t_path[-2][0]).normalized()
        else:
            tang = (t_path[k + 1][0] - t_path[k - 1][0]).normalized()
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(tang.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = tang.cross(up_ref).normalized()
        v_ax = tang.cross(u_ax).normalized()
        ring = []
        for i in range(t_segs):
            a = 2.0 * math.pi * i / t_segs
            p = pt + u_ax * (math.cos(a) * rx) + v_ax * (math.sin(a) * ry)
            ring.append(matrix @ p)
        thumb_rings.append(ring)
    add_lofted_shell(bm, reg_layer, thumb_rings, REG_GLOVE_BODY, smooth=True)


def build_arms_and_gloves(bm, reg_layer):
    """
    Build Crushbin's classic asymmetrical pugilist fighting stance (matching bin_brawler.jpg
    AND original exact footprint X = [-0.500, +0.500], Y = [-0.269, +0.269]):
      - Viewer's LEFT arm (-X): RAISED HIGH guard/hook fist with bold framing steel+olive cuff!
      - Viewer's RIGHT arm (+X): FORWARD & LOWER lead jab fist thrust cleanly forward to Y≈-0.27!
      - Clean shoulder-to-elbow-to-cuff seating from BOTH front and rear 3/4 angles!
    """
    # ==========================================================================
    # VIEWER'S LEFT ARM (-X): RAISED HIGH DEFENSIVE / HOOK GUARD STANCE
    # ==========================================================================
    m_fist_l = (
        Matrix.Translation((-0.398, -0.106, 0.492))
        @ Euler((math.radians(76.0), math.radians(-18.0), math.radians(-36.0)), "XYZ").to_matrix().to_4x4()
    )
    # Armored octagonal olive+steel wrist cuff framing the back/sides of the raised left glove
    m_cuff_l = m_fist_l @ Matrix.Translation((0.0, 0.0, -0.074))
    add_extruded_ring_cuff(
        bm, reg_layer, r_outer=0.122, r_inner=0.078, depth=0.104,
        segs=8, bevel=0.011, matrix=m_cuff_l,
        outer_reg=REG_OLIVE_METAL, trim_reg=REG_STEEL_TRIM
    )
    # Clean bicep/arm bridge connecting shoulder directly into the center of the left cuff
    p_sh_l = Vector((-0.248, +0.012, 0.492))
    p_cu_l = m_cuff_l @ Vector((0.0, 0.0, -0.025))
    mid_l = (p_sh_l + p_cu_l) * 0.5
    dir_l = (p_cu_l - p_sh_l)
    len_l = dir_l.length + 0.055
    q_l = dir_l.normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
    add_cylinder_beveled(
        bm, reg_layer, radius_bot=0.060, radius_top=0.066, height=len_l,
        segs=8, bevel=0.009, matrix=Matrix.Translation(mid_l) @ q_l,
        region_id=REG_GLOVE_BODY
    )
    build_sculpted_boxing_glove(bm, reg_layer, m_fist_l, mirror_x=-1.0, scale=1.00)

    # ==========================================================================
    # VIEWER'S RIGHT ARM (+X): FORWARD & SLIGHTLY LOWER LEAD JAB STANCE
    # ==========================================================================
    # Thrust slightly further forward (-Y) so depth hits exact ~0.538m & hero 3/4 presence!
    m_fist_r = (
        Matrix.Translation((+0.378, -0.172, 0.296))
        @ Euler((math.radians(82.0), math.radians(14.0), math.radians(26.0)), "XYZ").to_matrix().to_4x4()
    )
    # Bold armored octagonal olive+steel wrist cuff wrapping right lead glove
    m_cuff_r = m_fist_r @ Matrix.Translation((0.0, 0.0, -0.080))
    add_extruded_ring_cuff(
        bm, reg_layer, r_outer=0.128, r_inner=0.082, depth=0.114,
        segs=8, bevel=0.012, matrix=m_cuff_r,
        outer_reg=REG_OLIVE_METAL, trim_reg=REG_STEEL_TRIM
    )
    # Clean single angled bicep/elbow bridge from right shoulder directly into cuff rear center
    p_sh_r = Vector((+0.252, +0.014, 0.452))
    p_el_r = Vector((+0.348, -0.012, 0.376))
    p_cu_r = m_cuff_r @ Vector((0.0, 0.0, -0.032))
    for pa, pb, ra, rb in ((p_sh_r, p_el_r, 0.062, 0.064), (p_el_r, p_cu_r, 0.064, 0.068)):
        mid = (pa + pb) * 0.5
        vec = pb - pa
        q = vec.normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
        add_cylinder_beveled(
            bm, reg_layer, radius_bot=ra, radius_top=rb, height=vec.length + 0.048,
            segs=8, bevel=0.009, matrix=Matrix.Translation(mid) @ q,
            region_id=REG_GLOVE_BODY
        )
    build_sculpted_boxing_glove(bm, reg_layer, m_fist_r, mirror_x=+1.0, scale=1.10)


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


def _tri_strictly_valid_in_proj(f, u_ax, v_ax):
    """Return True if projected 2D triangle has strictly positive signed area (no foldover)."""
    pts = [(v.co.dot(u_ax), v.co.dot(v_ax)) for v in f.verts]
    return _poly_2d_area(pts) > 1e-10


def _project_chart_2d(faces):
    """
    Project a connected low-curvature group of faces onto its average normal plane.
    Returns (u_ax, v_ax, face_uvs_dict, bbox_min, bbox_max) if injective (no internal
    UV triangle overlap and all signed areas > 0), else None.
    """
    n_avg = Vector((0.0, 0.0, 0.0))
    for f in faces:
        n_avg += f.normal * f.calc_area()
    if n_avg.length < 1e-12:
        n_avg = faces[0].normal.copy()
    n_avg.normalize()

    # Deterministic tangent frame aligned with world Z where possible (vertical grime/stripes!)
    ref = Vector((0.0, 0.0, 1.0)) if abs(n_avg.z) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = ref.cross(n_avg).normalized()
    v_ax = n_avg.cross(u_ax).normalized()

    # Verify every face projects with strictly positive area (same orientation, no back-folding)
    face_pts = {}
    all_u = []
    all_v = []
    for f in faces:
        pts = [(l.vert.co.dot(u_ax), l.vert.co.dot(v_ax)) for l in f.loops]
        if _poly_2d_area(pts) <= 1e-10:
            return None
        face_pts[f] = pts
        for u, v in pts:
            all_u.append(u)
            all_v.append(v)

    # For charts with > 1 face, verify no non-adjacent triangle overlap inside the chart
    if len(faces) > 1:
        f_list = list(faces)
        tris = [face_pts[f] for f in f_list]
        for i in range(len(tris)):
            for j in range(i + 1, len(tris)):
                if _sutherland_hodgman_overlap_area(tris[i], tris[j]) > 1e-11:
                    return None

    return (
        face_pts,
        (min(all_u), min(all_v)),
        (max(all_u), max(all_v)),
    )


def _clip_polygon_halfplane(poly, a, b):
    """Clip 2D CCW polygon against left half-plane of directed edge a -> b."""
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
    """
    Exact Sutherland-Hodgman 2D polygon intersection area between two triangles.
    Returns exact area of intersection (>= 0.0).
    """
    # Ensure both triangles are CCW
    poly = list(tri_a)
    if _poly_2d_area(poly) < 0.0:
        poly.reverse()
    clip = list(tri_b)
    if _poly_2d_area(clip) < 0.0:
        clip.reverse()

    for i in range(3):
        a = clip[i]
        b = clip[(i + 1) % 3]
        poly = _clip_polygon_halfplane(poly, a, b)
        if len(poly) < 3:
            return 0.0
    return abs(_poly_2d_area(poly))


def assign_region_packed_uvs(bm, reg_layer):
    """
    Partition all triangulated faces into strictly injective low-curvature charts per UV region,
    then deterministically shelf-pack every chart's AABB inside its region's reserved rectangle
    in [0.02, 0.98]^2 with explicit padding — mathematically guaranteeing 0 UV overlaps!
    """
    uv_layer = bm.loops.layers.uv.verify()
    bm.normal_update()
    bm.faces.ensure_lookup_table()

    # Group faces by region
    reg_faces = {rid: [] for rid in UV_REGIONS}
    for f in bm.faces:
        rid = f[reg_layer]
        reg_faces[rid].append(f)

    max_chart_angle = math.radians(36.0)
    max_chart_faces = 18

    eye_chart_boxes = []

    for rid, faces in reg_faces.items():
        if not faces:
            continue
        u0, u1, v0, v1 = UV_REGIONS[rid]
        reg_w = u1 - u0
        reg_h = v1 - v0

        # Build connected low-curvature charts within this region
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
                        if seed_n.dot(nb.normal) < math.cos(math.radians(48.0)):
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
                    assert sp is not None, "Degenerate face encountered during UV projection"
                    charts.append(sp)
            else:
                charts.append(proj)

        items = []
        for face_pts, bmin, bmax in charts:
            w = max(bmax[0] - bmin[0], 1e-4)
            h = max(bmax[1] - bmin[1], 1e-4)
            items.append([w, h, bmin, face_pts])
        items.sort(key=lambda it: -it[1])

        pad = 0.0028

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
                placements.append((u0 + x, v0 + y, sw, sh, scale, bmin, face_pts))
                x += sw + pad
                row_h = max(row_h, sh)
            return placements

        total_area = sum(w * h for w, h, _, _ in items)
        hi = math.sqrt((reg_w * reg_h) / max(total_area, 1e-8)) * 1.4
        lo = 1e-4
        best = None
        for _ in range(32):
            mid = 0.5 * (lo + hi)
            p = try_pack(mid)
            if p is not None:
                best = p
                lo = mid
            else:
                hi = mid

        assert best is not None, f"Failed to shelf-pack UV region {rid}"

        for ox, oy, sw, sh, scale, bmin, face_pts in best:
            if rid == REG_EYES_GLOW:
                eye_chart_boxes.append((ox, oy, ox + sw, oy + sh))
            for f, pts in face_pts.items():
                for l, (pu, pv) in zip(f.loops, pts):
                    u_val = ox + (pu - bmin[0]) * scale
                    v_val = oy + (pv - bmin[1]) * scale
                    l[uv_layer].uv = (u_val, v_val)

    return eye_chart_boxes


# ==============================================================================
# 4. MASTER MESH BUILDER + EXACT BBOX NORMALIZATION + SHARP-EDGE RULE
# ==============================================================================

def build_bin_brawler_mesh():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    bm = bmesh.new()
    reg_layer = bm.faces.layers.int.new("uv_region")

    build_lower_bin_torso(bm, reg_layer)
    build_waist_apron_collar(bm, reg_layer)
    build_upper_jaw_chassis(bm, reg_layer)
    build_crusher_jaw_bars(bm, reg_layer)
    build_hinged_lid_eyes_and_handle(bm, reg_layer)
    build_arms_and_gloves(bm, reg_layer)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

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

    eye_chart_boxes = assign_region_packed_uvs(bm, reg_layer)

    bm.normal_update()
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(52.0))

    mesh = bpy.data.meshes.new("bin_brawler")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("bin_brawler", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "bin_brawler"
    obj["study"] = "neon-batch-2"

    return obj, eye_chart_boxes


# ==============================================================================
# 5. PROCEDURAL 1024x1024 PAINTERLY PBR TEXTURES (ALBEDO, ORM, NORMAL, EMISSIVE)
# ==============================================================================

def _value_noise(shape, cell_size, seed):
    rng = np.random.default_rng(seed)
    gh = max(2, shape[0] // cell_size + 2)
    gw = max(2, shape[1] // cell_size + 2)
    grid = rng.random((gh, gw), dtype=np.float32)

    yy = np.linspace(0, gh - 2, shape[0], dtype=np.float32)
    xx = np.linspace(0, gw - 2, shape[1], dtype=np.float32)
    y0 = np.floor(yy).astype(np.int32)
    x0 = np.floor(xx).astype(np.int32)
    fy = yy - y0
    fx = xx - x0
    # Smoothstep
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)

    v00 = grid[y0[:, None], x0[None, :]]
    v10 = grid[y0[:, None], x0[None, :] + 1]
    v01 = grid[y0[:, None] + 1, x0[None, :]]
    v11 = grid[y0[:, None] + 1, x0[None, :] + 1]

    top = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    bot = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return top * (1.0 - fy[:, None]) + bot * fy[:, None]


def _fbm(shape, seed_base):
    n1 = _value_noise(shape, 128, seed_base + 1)
    n2 = _value_noise(shape, 48, seed_base + 2)
    n3 = _value_noise(shape, 16, seed_base + 3)
    n4 = _value_noise(shape, 6, seed_base + 4)
    return 0.42 * n1 + 0.30 * n2 + 0.18 * n3 + 0.10 * n4


def generate_pbr_textures(eye_chart_boxes=None):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    S = TEX_SIZE

    # UV grid: U left->right [0..1], V bottom->top [0..1] (image row 0 is V=1.0!)
    u_lin = np.linspace(0.0, 1.0, S, dtype=np.float32)
    v_lin = np.linspace(1.0, 0.0, S, dtype=np.float32)
    U, V = np.meshgrid(u_lin, v_lin)

    # Multi-scale procedural noise layers
    n_broad = _value_noise((S, S), 96, 101)
    n_med = _value_noise((S, S), 32, 202)
    n_fine = _value_noise((S, S), 10, 303)
    n_grit = _value_noise((S, S), 4, 404)
    n_blotch = _fbm((S, S), 505)
    n_streak = _value_noise((S, S), 24, 606)
    n_streak = 0.55 * n_streak + 0.45 * np.roll(n_streak, 8, axis=0)
    n_streak = 0.50 * n_streak + 0.50 * np.roll(n_streak, 16, axis=0)

    albedo = np.full((S, S, 3), 0.28, dtype=np.float32)
    ao = np.full((S, S), 0.92, dtype=np.float32)
    rough = np.full((S, S), 0.65, dtype=np.float32)
    metal = np.full((S, S), 0.10, dtype=np.float32)
    height = np.full((S, S), 0.50, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    # Palette (calibrated directly to bin_brawler.jpg!)
    C_OLIVE_DK   = np.array([0.23, 0.28, 0.14], dtype=np.float32)
    C_OLIVE_MID  = np.array([0.38, 0.44, 0.26], dtype=np.float32)
    C_OLIVE_HI   = np.array([0.52, 0.58, 0.36], dtype=np.float32)
    C_RUST_DK    = np.array([0.30, 0.21, 0.17], dtype=np.float32)
    C_RUST_WARM  = np.array([0.46, 0.31, 0.22], dtype=np.float32)
    C_STEEL_DK   = np.array([0.28, 0.26, 0.25], dtype=np.float32)
    C_STEEL_MID  = np.array([0.50, 0.47, 0.44], dtype=np.float32)
    C_STEEL_HI   = np.array([0.69, 0.65, 0.60], dtype=np.float32)
    C_PLUM_DK    = np.array([0.24, 0.05, 0.16], dtype=np.float32)
    C_PLUM_MID   = np.array([0.52, 0.13, 0.36], dtype=np.float32)
    C_PLUM_HI    = np.array([0.70, 0.21, 0.49], dtype=np.float32)
    C_SCUFF      = np.array([0.64, 0.60, 0.55], dtype=np.float32)
    C_BAR_DK     = np.array([0.28, 0.04, 0.19], dtype=np.float32)
    C_BAR_MID    = np.array([0.68, 0.11, 0.46], dtype=np.float32)
    C_BAR_HI     = np.array([0.92, 0.28, 0.66], dtype=np.float32)
    C_CAVITY_BG  = np.array([0.16, 0.07, 0.13], dtype=np.float32)
    C_CAVITY_HI  = np.array([0.28, 0.12, 0.22], dtype=np.float32)
    # REF-MATCH FIX: Fiery warm amber-peach glowing lid eyes (#FF9E44 rim -> #FFE8A6 bright core)!
    C_EYE_RIM    = np.array([1.000, 0.620, 0.267], dtype=np.float32)  # #FF9E44 fiery warm amber-peach rim
    C_EYE_MID    = np.array([1.000, 0.773, 0.443], dtype=np.float32)  # #FFC571 luminous warm peach-gold mid
    C_EYE_CORE   = np.array([1.000, 0.910, 0.651], dtype=np.float32)  # #FFE8A6 blazing warm cream-amber core

    # ------------------------------------------------------------------
    # REGION 0: WEATHERED OLIVE-MOSS PAINTED BIN METAL (U: 0..0.485, V: 0.515..1.0)
    # ------------------------------------------------------------------
    m0 = (U <= 0.485) & (V >= 0.515)
    ol_mix = np.clip(0.45 * n_broad + 0.30 * n_med + 0.25 * n_fine, 0.0, 1.0)
    ol_col = C_OLIVE_DK * (1.0 - ol_mix[..., None]) * 0.48 + C_OLIVE_MID * 0.52
    ol_col = ol_col * (1.0 - ol_mix[..., None] * 0.52) + C_OLIVE_HI * (ol_mix[..., None] * 0.52)

    grime_st = np.clip((n_streak - 0.50) * 3.0, 0.0, 1.0)
    ol_col = ol_col * (1.0 - 0.62 * grime_st[..., None]) + C_OLIVE_DK * (0.62 * grime_st[..., None])
    rust_pat = np.clip((n_blotch - 0.57) * 3.3, 0.0, 1.0)
    ol_col = ol_col * (1.0 - 0.80 * rust_pat[..., None]) + C_RUST_DK * (0.80 * rust_pat[..., None])

    chip = np.clip((n_fine - 0.72) * 5.0 * n_blotch, 0.0, 1.0)
    ol_col = ol_col * (1.0 - 0.65 * chip[..., None]) + C_STEEL_HI * (0.65 * chip[..., None])

    panel_seam = (
        (np.abs(np.sin(U * math.pi * 12.0)) < 0.04)
        | (np.abs(np.sin(V * math.pi * 12.0)) < 0.04)
    ).astype(np.float32) * 0.32
    ol_col *= (1.0 - panel_seam[..., None] * 0.48)

    albedo[m0] = np.clip(ol_col, 0.0, 1.0)[m0]
    ao[m0] = np.clip(0.92 - 0.22 * grime_st - 0.25 * panel_seam - 0.16 * rust_pat, 0.40, 1.0)[m0]
    rough[m0] = np.clip(0.66 + 0.16 * rust_pat - 0.22 * chip + 0.10 * (n_med - 0.5), 0.38, 0.88)[m0]
    metal[m0] = np.clip(0.12 + 0.55 * chip - 0.08 * rust_pat, 0.03, 0.72)[m0]
    height[m0] = np.clip(0.54 + 0.14 * (n_med - 0.5) + 0.12 * (n_grit - 0.5) - 0.24 * panel_seam - 0.14 * rust_pat, 0.05, 0.95)[m0]

    # ------------------------------------------------------------------
    # REGION 1: WEATHERED INDUSTRIAL STEEL TRIM & RUST (U: 0.485..1.0, V: 0.515..1.0)
    # ------------------------------------------------------------------
    m1 = (U > 0.485) & (V >= 0.515)
    st_mix = np.clip(0.38 * n_broad + 0.34 * n_med + 0.28 * n_grit, 0.0, 1.0)
    st_col = C_STEEL_DK * (1.0 - st_mix[..., None]) * 0.48 + C_STEEL_MID * 0.52
    st_col = st_col * (1.0 - st_mix[..., None] * 0.52) + C_STEEL_HI * (st_mix[..., None] * 0.52)

    st_rust = np.clip((n_blotch - 0.48) * 2.5, 0.0, 1.0)
    st_rust_warm = np.clip((n_med - 0.54) * 3.0 * st_rust, 0.0, 1.0)
    st_speckle = np.clip((n_grit - 0.68) * 3.6, 0.0, 1.0)
    st_col = st_col * (1.0 - 0.66 * st_rust[..., None]) + C_RUST_DK * (0.66 * st_rust[..., None])
    st_col = st_col * (1.0 - 0.46 * st_rust_warm[..., None]) + C_RUST_WARM * (0.46 * st_rust_warm[..., None])
    st_col = st_col * (1.0 - 0.36 * st_speckle[..., None]) + C_STEEL_DK * (0.36 * st_speckle[..., None])

    brush = 0.5 + 0.5 * np.sin((U * 260.0 + V * 12.0 + n_fine * 6.0))
    st_col *= (0.93 + 0.12 * brush[..., None])

    bu = ((U * 26.0) % 1.0) - 0.5
    bv = ((V * 26.0) % 1.0) - 0.5
    bolt = np.clip(1.0 - np.hypot(bu, bv) / 0.14, 0.0, 1.0) * (n_broad > 0.42).astype(np.float32)

    albedo[m1] = np.clip(st_col * (1.0 - 0.22 * bolt[..., None]), 0.0, 1.0)[m1]
    ao[m1] = np.clip(0.90 - 0.26 * st_rust - 0.16 * bolt, 0.42, 1.0)[m1]
    rough[m1] = np.clip(0.52 + 0.28 * st_rust + 0.09 * (n_fine - 0.5) + 0.06 * st_speckle, 0.42, 0.86)[m1]
    metal[m1] = np.clip(0.66 - 0.48 * st_rust - 0.12 * st_speckle, 0.14, 0.74)[m1]
    height[m1] = np.clip(0.52 + 0.12 * (n_grit - 0.5) + 0.20 * bolt - 0.16 * st_rust + 0.06 * brush, 0.05, 0.95)[m1]

    # ------------------------------------------------------------------
    # REGION 2: PLUM-MAGENTA PADDED BOXING GLOVES & ARMS (U: 0..0.352, V: 0..0.515)
    # ------------------------------------------------------------------
    m2 = (U <= 0.352) & (V < 0.515)
    gl_mix = np.clip(0.45 * n_broad + 0.35 * n_med + 0.20 * n_grit, 0.0, 1.0)
    gl_col = C_PLUM_DK * (1.0 - gl_mix[..., None]) * 0.48 + C_PLUM_MID * 0.52
    gl_col = gl_col * (1.0 - gl_mix[..., None] * 0.48) + C_PLUM_HI * (gl_mix[..., None] * 0.48)
    pebble = 0.5 + 0.5 * np.sin(U * 340.0 + n_grit * 5.0) * np.cos(V * 340.0 + n_fine * 5.0)
    gl_col *= (0.91 + 0.14 * pebble[..., None])

    albedo[m2] = np.clip(gl_col, 0.0, 1.0)[m2]
    ao[m2] = np.clip(0.84 + 0.14 * gl_mix, 0.52, 1.0)[m2]
    rough[m2] = np.clip(0.52 + 0.16 * (1.0 - gl_mix) + 0.06 * pebble, 0.40, 0.76)[m2]
    metal[m2] = 0.03
    height[m2] = np.clip(0.52 + 0.14 * (n_fine - 0.5) + 0.10 * (pebble - 0.5), 0.10, 0.90)[m2]

    # ------------------------------------------------------------------
    # REGION 3: BOXING GLOVE KNUCKLE CAPS w/ SIGNATURE SCUFF PATCH (U: 0.352..0.518, V: 0..0.515)
    # ------------------------------------------------------------------
    m3 = (U > 0.352) & (U <= 0.518) & (V < 0.515)
    kn_col = C_PLUM_DK * 0.18 + C_PLUM_MID * (0.42 + 0.40 * gl_mix[..., None]) + C_PLUM_HI * (0.36 * gl_mix[..., None])
    kn_col *= (0.91 + 0.14 * pebble[..., None])

    su = ((U - 0.365) / 0.140) % 0.42 - 0.21
    sv = ((V - 0.020) / 0.475) % 0.28 - 0.14
    s_dist = np.hypot(su * 2.5, sv * 2.8) / np.clip(0.72 + 0.58 * n_fine + 0.32 * n_grit, 0.42, 1.48)
    scuff_mask = np.clip((0.17 - s_dist) / 0.06, 0.0, 1.0)
    kn_col = kn_col * (1.0 - 0.90 * scuff_mask[..., None]) + C_SCUFF * (0.90 * scuff_mask[..., None])

    albedo[m3] = np.clip(kn_col, 0.0, 1.0)[m3]
    ao[m3] = np.clip(0.86 - 0.12 * scuff_mask, 0.52, 1.0)[m3]
    rough[m3] = np.clip(0.50 + 0.34 * scuff_mask + 0.06 * pebble, 0.40, 0.88)[m3]
    metal[m3] = 0.03
    height[m3] = np.clip(0.52 + 0.12 * (pebble - 0.5) - 0.16 * scuff_mask, 0.10, 0.90)[m3]

    # ------------------------------------------------------------------
    # REGION 4: 4 SCULPTED MAGENTA CRUSHER JAW BARS (U: 0.518..0.802, V: 0.198..0.515)
    # ------------------------------------------------------------------
    m4 = (U > 0.518) & (U <= 0.802) & (V >= 0.198) & (V < 0.515)
    bar_mix = np.clip(0.42 * n_broad + 0.36 * n_med + 0.22 * n_grit, 0.0, 1.0)
    tread = 0.5 + 0.5 * np.sin(V * math.pi * 64.0 + n_fine * 2.5)
    bar_col = C_BAR_DK * (1.0 - bar_mix[..., None]) * 0.42 + C_BAR_MID * 0.58
    bar_col = bar_col * (1.0 - bar_mix[..., None] * 0.50) + C_BAR_HI * (bar_mix[..., None] * 0.50)
    bar_col *= (0.84 + 0.24 * tread[..., None])

    albedo[m4] = np.clip(bar_col, 0.0, 1.0)[m4]
    ao[m4] = np.clip(0.80 + 0.18 * bar_mix, 0.60, 1.0)[m4]
    rough[m4] = np.clip(0.46 + 0.16 * (1.0 - bar_mix) + 0.06 * (1.0 - tread), 0.38, 0.66)[m4]
    metal[m4] = 0.12
    height[m4] = np.clip(0.54 + 0.16 * (tread - 0.5) + 0.10 * (n_grit - 0.5), 0.10, 0.90)[m4]
    emissive[m4] = np.clip(bar_col * 0.18, 0.0, 1.0)[m4]

    # ------------------------------------------------------------------
    # REGION 5: DARK PLUM-GUNMETAL MOUTH CAVITY & EYE VISOR FRAME (U: 0.518..0.802, V: 0..0.198)
    # ------------------------------------------------------------------
    m5 = (U > 0.518) & (U <= 0.802) & (V < 0.198)
    cav_col = C_CAVITY_BG * (1.0 - n_med[..., None] * 0.55) + C_CAVITY_HI * (n_med[..., None] * 0.55)
    albedo[m5] = np.clip(cav_col, 0.0, 1.0)[m5]
    ao[m5] = 0.70
    rough[m5] = np.clip(0.70 + 0.12 * (n_fine - 0.5), 0.54, 0.88)[m5]
    metal[m5] = 0.24
    height[m5] = np.clip(0.48 + 0.08 * (n_grit - 0.5), 0.20, 0.80)[m5]

    # ------------------------------------------------------------------
    # REGION 6: FIERY WARM AMBER-PEACH GLOWING LID EYES (U: 0.802..1.0, V: 0..0.515)
    #           #FF9E44 fiery amber-peach rim -> #FFC571 mid -> #FFE8A6 bright core!
    # ------------------------------------------------------------------
    m6 = (U > 0.802) & (V < 0.515)
    # Default fiery warm amber-peach rim gradient across region (zero edge bleed)
    eu = np.clip((U - 0.815) / 0.165, 0.0, 1.0)
    ev = np.clip((V - 0.020) / 0.475, 0.0, 1.0)
    glow_t = np.clip(0.35 * np.sin(eu * math.pi) + 0.08 * (n_med - 0.5), 0.0, 1.0)

    # Paint a centered radial fiery amber-peach -> cream-gold core on every packed eye chart!
    if eye_chart_boxes:
        radial_t = np.zeros_like(U)
        for (bu0, bv0, bu1, bv1) in eye_chart_boxes:
            cu = 0.5 * (bu0 + bu1)
            cv = 0.5 * (bv0 + bv1)
            ru = max(0.5 * (bu1 - bu0), 1e-4)
            rv = max(0.5 * (bv1 - bv0), 1e-4)
            # Slightly larger ellipse mask (1.15x) so rim glows richly into bevel edges
            du_n = (U - cu) / ru
            dv_n = (V - cv) / rv
            r2 = du_n * du_n + dv_n * dv_n
            in_box = (U >= bu0 - 0.004) & (U <= bu1 + 0.004) & (V >= bv0 - 0.004) & (V <= bv1 + 0.004)
            local_glow = np.exp(-r2 * 1.65)
            radial_t = np.where(in_box, np.maximum(radial_t, local_glow), radial_t)
        glow_t = np.clip(0.18 + 0.82 * radial_t + 0.06 * (n_med - 0.5), 0.0, 1.0)

    eye_col = C_EYE_RIM * (1.0 - glow_t[..., None]) + C_EYE_MID * glow_t[..., None]
    core_t = np.clip((glow_t - 0.46) / 0.54, 0.0, 1.0) ** 1.25
    eye_col = eye_col * (1.0 - core_t[..., None]) + C_EYE_CORE * core_t[..., None]

    albedo[m6] = np.clip(eye_col, 0.0, 1.0)[m6]
    ao[m6] = 1.0
    rough[m6] = 0.18
    metal[m6] = 0.0
    height[m6] = 0.56
    # Vivid warm amber-peach emissive matching refs/bin_brawler.jpg!
    emissive[m6] = np.clip(eye_col, 0.0, 1.0)[m6]

    # ------------------------------------------------------------------
    # TANGENT-SPACE NORMAL MAP FROM HEIGHT FIELD
    # ------------------------------------------------------------------
    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_img = h_img.filter(ImageFilter.GaussianBlur(radius=0.85))
    hf = np.asarray(h_img, dtype=np.float32) / 255.0

    strength = 2.6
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
        [np.clip(ao, 0.0, 1.0), np.clip(rough, 0.14, 0.94), np.clip(metal, 0.0, 1.0)],
        axis=-1,
    )

    albedo_path = TEX_DIR / "bin_brawler_b2_refmatch_albedo.png"
    orm_path = TEX_DIR / "bin_brawler_b2_refmatch_orm.png"
    normal_path = TEX_DIR / "bin_brawler_b2_refmatch_normal.png"
    emissive_path = TEX_DIR / "bin_brawler_b2_refmatch_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 6. SINGLE SHARED PBR MATERIAL (M_BinBrawler_B2 — 4x 1024x1024 EMBEDDED PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_BinBrawler_B2")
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
    sep.location = (-120, 20)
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
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.78
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — fierce glowing lid eyes & subtle jaw-bar accent)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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
    """
    Parse raw glTF 2.0 binary POSITION, NORMAL, and indices buffers directly and assert:
        sum(dot(mean_vn, cross(b - a, c - a)) <= 0) == 0
    Also counts any single corner with dot(vn, gn) <= 0.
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

            a = pos[tris[:, 0]]
            b = pos[tris[:, 1]]
            c = pos[tris[:, 2]]
            gn_raw = np.cross(b - a, c - a)
            gn_len = np.linalg.norm(gn_raw, axis=1, keepdims=True)
            gn = gn_raw / np.maximum(gn_len, 1e-15)

            vn0 = nrm[tris[:, 0]]
            vn1 = nrm[tris[:, 1]]
            vn2 = nrm[tris[:, 2]]
            mean_vn = (vn0 + vn1 + vn2) / 3.0

            # Exact Codex criterion: dot(mean_vn, cross(b-a, c-a)) <= 0
            raw_dots = np.sum(mean_vn * gn_raw, axis=1)
            unit_mean_dots = np.sum((mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-15)) * gn, axis=1)
            c0 = np.sum(vn0 * gn, axis=1)
            c1 = np.sum(vn1 * gn, axis=1)
            c2 = np.sum(vn2 * gn, axis=1)
            c_min = np.minimum(np.minimum(c0, c1), c2)

            opposing_mean += int(np.sum(raw_dots <= 0.0))
            opposing_any_corner += int(np.sum(c_min <= 0.0))
            min_mean_dot = min(min_mean_dot, float(np.min(unit_mean_dots)))
            min_corner_dot = min(min_corner_dot, float(np.min(c_min)))
            total_tris += len(tris)

    return {
        "total_tris": total_tris,
        "opposing_normal_faces": opposing_mean,
        "any_corner_opposing_faces": opposing_any_corner,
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
    """
    Freshly re-import bin_brawler_b2.glb and run ALL mandatory zero-defect gates:
      - Extras verification (model == 'bin_brawler', study == 'neon-batch-2')
      - Topology on position-welded (1e-5) mesh: NM=0, B=0, W=0, degen=0, loose=0, inverted=0
      - EXACT 2D UV triangle-triangle overlap via Sutherland-Hodgman polygon area > 1e-10
      - EXACT raw glTF vertex-vs-geometric normal check == 0 opposing faces
    """
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "bin_brawler", f"Missing/wrong model extra: {extras_model}"
    assert extras_study == "neon-batch-2", f"Missing/wrong study extra: {extras_study}"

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
        area = abs(_poly_2d_area(pts))
        if area < 1e-10:
            zero_area_uv_tris += 1
        uv_tris.append(pts)

    # Exact Sutherland-Hodgman 2D UV triangle-triangle overlap check (area > 1e-10)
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

    # World-space bounding box from fresh re-imported GLB
    world_coords = np.array([list(obj.matrix_world @ v.co) for v in bm_raw.verts], dtype=np.float64)
    bmin = world_coords.min(axis=0).tolist()
    bmax = world_coords.max(axis=0).tolist()
    dims = (world_coords.max(axis=0) - world_coords.min(axis=0)).tolist()

    # Position-welded (1e-5) manifold & signed volume check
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

    # Automated Coplanar & Near-Coplanar Overlap Audit (including Codex lid-cheek check at x ≈ -0.248 / +0.260!)
    bm_raw.normal_update()
    tri_records = []
    for f in bm_raw.faces:
        vs = [obj.matrix_world @ v.co for v in f.verts]
        n = f.normal.copy()
        c = sum(vs, Vector((0.0, 0.0, 0.0))) / 3.0
        mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
        mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
        tri_records.append((f.index, vs, n, c, mn, mx))

    coplanar_opposite_overlaps = 0
    lid_cheek_near_coplanar_overlaps = 0
    for i in range(len(tri_records)):
        fi, vsi, ni, ci, mni, mxi = tri_records[i]
        for j in range(i + 1, len(tri_records)):
            fj, vsj, nj, cj, mnj, mxj = tri_records[j]
            dot_n = ni.dot(nj)
            if abs(dot_n) < 0.992:
                continue
            if mxi.x < mnj.x - 0.0025 or mxj.x < mni.x - 0.0025:
                continue
            if mxi.y < mnj.y - 0.0025 or mxj.y < mni.y - 0.0025:
                continue
            if mxi.z < mnj.z - 0.0025 or mxj.z < mni.z - 0.0025:
                continue
            pdist = abs((cj - ci).dot(ni))
            if pdist >= 0.0020:
                continue
            # Exact 2D projected triangle overlap area in the shared plane
            ref_v = Vector((0.0, 0.0, 1.0)) if abs(ni.z) < 0.9 else Vector((1.0, 0.0, 0.0))
            u_ax = ni.cross(ref_v).normalized()
            v_ax = ni.cross(u_ax).normalized()
            pa = [(p.dot(u_ax), p.dot(v_ax)) for p in vsi]
            pb = [(p.dot(u_ax), p.dot(v_ax)) for p in vsj]
            ov = _sutherland_hodgman_overlap_area(pa, pb)
            if ov > 1e-6:
                if dot_n < -0.992:
                    coplanar_opposite_overlaps += 1
                if (ci.z > 0.58 and abs(ni.x) > 0.85) or (cj.z > 0.58 and abs(nj.x) > 0.85):
                    lid_cheek_near_coplanar_overlaps += 1

    bm_raw.free()

    # Raw glTF vertex-vs-geometric normal check
    raw_nrm_audit = check_raw_glb_normals(glb_path)

    # Strict Zero-Defect Assertions
    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert coplanar_opposite_overlaps == 0, f"coplanar_opposite_overlaps={coplanar_opposite_overlaps}"
    assert lid_cheek_near_coplanar_overlaps == 0, (
        f"lid_cheek_near_coplanar_overlaps={lid_cheek_near_coplanar_overlaps}"
    )
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections}, examples={overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert raw_nrm_audit["opposing_normal_faces"] == 0, (
        f"Opposing normal faces: {raw_nrm_audit['opposing_normal_faces']}"
    )
    assert raw_nrm_audit["any_corner_opposing_faces"] == 0, (
        f"Any-corner opposing normal faces: {raw_nrm_audit['any_corner_opposing_faces']}"
    )
    assert abs(max(dims) - 1.0) < 1e-4, f"max_extent != 1.0: {dims}"

    return {
        "asset": "bin_brawler_b2_refmatch (Crushbin)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "embedded_images": raw_nrm_audit["embedded_images"],
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "source_measured_from": "reimported_bin_brawler_b2_refmatch.glb",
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
        "coplanar_opposite_normal_overlaps_lt_2mm": coplanar_opposite_overlaps,
        "lid_cheek_near_coplanar_overlaps_lt_2mm": lid_cheek_near_coplanar_overlaps,
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_normal_faces": raw_nrm_audit["opposing_normal_faces"],
        "any_corner_opposing_faces": raw_nrm_audit["any_corner_opposing_faces"],
        "min_unit_mean_vn_dot_gn": raw_nrm_audit["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_nrm_audit["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "max_extent": round(max(dims), 5),
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "comparison_vs_original": {
            "original_raw_glb_triangles": 19560,
            "original_unique_triangles": 9720,
            "original_duplicate_pct": 50.3,
            "original_shells": 75,
            "original_dimensions_xyz": [1.00000, 0.53798, 0.82095],
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 19560.0), 2),
            "triangle_reduction_vs_unique_pct": round(100.0 * (1.0 - n_tris / 9720.0), 2),
        },
    }


# ==============================================================================
# 8. CLOSE-UP + PROFILE SILHOUETTE COMPARISON SHEET (COLOR + REC.709 GRAYSCALE)
#    refs/bin_brawler.jpg vs b2 vs b2_refmatch in Front, Profile +90, Close-Up
# ==============================================================================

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


def _render_asset_views(glb_path: Path, cam_specs: list, res=480, samples=28):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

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
    scene.render.film_transparent = False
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
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.33, 0.33, 0.34, 1.0)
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

    add_light("Key",  (1.6, -2.2, 2.0), (0.0, 0.0, 0.42), 140.0, size=1.4, color=(1.0, 0.97, 0.94))
    add_light("Fill", (-2.0, -1.7, 1.1), (0.0, 0.0, 0.42), 70.0, size=2.0, color=(0.91, 0.95, 1.0))
    add_light("Rim",  (0.2,  2.3, 1.8), (0.0, 0.0, 0.44), 100.0, size=1.5, color=(1.0, 0.98, 0.96))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    out = {}
    for tag, loc, tgt, lens in cam_specs:
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_cmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        with Image.open(tmp_png) as im:
            out[tag] = im.convert("RGB").copy()
        tmp_png.unlink(missing_ok=True)
    return out


def render_refmatch_comparison_sheet(refmatch_glb: Path, out_png: Path, tris_count: int):
    RES = 480
    cams_b2 = [
        ("front",   (0.0, -1.75, 0.52), (0.0, 0.0, 0.41), 50.0),
        ("closeup", (-0.26, -1.06, 0.70), (0.0, -0.04, 0.58), 52.0),
        ("profile", (1.75, 0.00, 0.52), (0.0, 0.0, 0.41), 50.0),
    ]
    cams_rm = cams_b2 + [
        ("stance34", (-0.82, -1.48, 0.96), (0.0, -0.02, 0.40), 50.0),
    ]

    b2_imgs = _render_asset_views(B2_GLB, cams_b2, res=RES, samples=28)
    rm_imgs = _render_asset_views(refmatch_glb, cams_rm, res=RES, samples=28)

    with Image.open(REF_JPG) as im_ref:
        ref_im = im_ref.convert("RGB").resize((RES, RES), Image.Resampling.LANCZOS)

    rows = [
        [
            (ref_im, "Gallery Ref (bin_brawler.jpg)"),
            (b2_imgs["front"], "Batch-2 (b2) — Front (0°)"),
            (rm_imgs["front"], "Ref-Match (b2_refmatch) — Front (0°)"),
            (rm_imgs["stance34"], "Ref-Match — 3/4 Stance (Ref Angle)"),
        ],
        [
            (b2_imgs["closeup"], "Batch-2 (b2) — Close-Up (Pink Eyes)"),
            (rm_imgs["closeup"], "Ref-Match — Close-Up (Amber-Peach Eyes)"),
            (b2_imgs["profile"], "Batch-2 (b2) — Profile (+90°)"),
            (rm_imgs["profile"], "Ref-Match (b2_refmatch) — Profile (+90°)"),
        ],
        [
            (_to_rec709_luma(ref_im), "Gallery Ref — Rec.709 Grayscale"),
            (_to_rec709_luma(rm_imgs["front"]), "Ref-Match Front — Rec.709 Grayscale"),
            (_to_rec709_luma(rm_imgs["closeup"]), "Ref-Match Close-Up — Rec.709 Grayscale"),
            (_to_rec709_luma(rm_imgs["profile"]), "Ref-Match Profile (+90°) — Grayscale"),
        ],
    ]

    row_badges = ["FRONT + 3/4", "CLOSEUP + PROFILE", "GRAYSCALE CHECK"]
    badge_colors = [(72, 54, 42), (36, 74, 62), (62, 62, 68)]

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

    title = "Crushbin (bin_brawler) — Gallery-Anatomy Ref-Match Comparison"
    subtitle = (
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Identical Locked Cameras · "
        f"Warm Amber-Peach Lid Eyes (#FF9E44 -> #FFE8A6) vs Plum-Magenta Jaw Bars · {tris_count:,} tris"
    )
    draw.text((16, 12), title, fill=(246, 240, 226), font=f_title)
    draw.text((16, 40), subtitle, fill=(186, 182, 200), font=f_sub)
    draw.line([(12, title_h - 4), (total_w - 12, title_h - 4)], fill=(64, 58, 82), width=2)

    for r_idx, row in enumerate(rows):
        y_top = title_h + pad + r_idx * (label_h + RES + pad)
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


# ==============================================================================
# 9. MAIN PIPELINE
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/6] Building watertight Crushbin (bin_brawler_b2_refmatch) geometry...")
    obj, eye_chart_boxes = build_bin_brawler_mesh()

    print("[2/6] Generating 4x 1024x1024 procedural PBR textures (warm amber-peach lid eyes)...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures(eye_chart_boxes)

    print("[3/6] Assigning shared PBR material M_BinBrawler_B2...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    blend_path = OUT_DIR / "bin_brawler_b2_refmatch.blend"
    glb_path = OUT_DIR / "bin_brawler_b2_refmatch.glb"
    metrics_path = OUT_DIR / "metrics.json"
    compare_path = OUT_DIR / "refmatch_compare.png"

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

    print(f"[6/6] Rendering Close-Up + Profile Silhouette Comparison Sheet -> {compare_path.name}...")
    render_refmatch_comparison_sheet(glb_path, compare_path, metrics["triangles"])
    print("DONE!")


if __name__ == "__main__":
    main()
