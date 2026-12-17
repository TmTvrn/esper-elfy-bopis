#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   rivet_brute (Coverbreaker)
  Source:  Gallery #12 (Rampart, scenery/loop.glb, 11,708 packed tris)
  Output:  rivet_brute.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("rivet_brute"), 1 mesh, 1 OPAQUE PBR material ("M_RivetBrute")
  - extras: {"model": "rivet_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/ (6px UV gutter dilation)
  - Zero-defect 12/12 neon_preflight.py PASS & check-sculpt.mjs exit 0
"""

import os
import sys
import json
import math
import shutil
import tempfile
import subprocess
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_brute")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "rivet_brute.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rivet_brute.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Primitives
# ---------------------------------------------------------------------------

def make_uv_grid_quads(verts, rings, segs, cap_bottom=True, cap_top=True):
    """Watertight triangulated loft faces + matching per-face UVs in [0,1]^2."""
    faces = []
    face_uvs = []
    ring_start = 1 if cap_bottom else 0
    total_v_steps = (rings - 1) + (1 if cap_bottom else 0) + (1 if cap_top else 0)
    v_offset = 1 if cap_bottom else 0

    if cap_bottom:
        v0 = 0.0
        v1 = 1.0 / total_v_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = 0.5 * (u0 + u1)
            faces.append([0, ring_start + sn, ring_start + s])
            face_uvs.append([(um, v0), (u1, v1), (u0, v1)])

    for r in range(rings - 1):
        va = (r + v_offset) / total_v_steps
        vb = (r + 1 + v_offset) / total_v_steps
        r0 = ring_start + r * segs
        r1 = ring_start + (r + 1) * segs
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            a, b, c, d = r0 + s, r0 + sn, r1 + sn, r1 + s
            faces.append([a, b, c])
            face_uvs.append([(u0, va), (u1, va), (u1, vb)])
            faces.append([a, c, d])
            face_uvs.append([(u0, va), (u1, vb), (u0, vb)])

    if cap_top:
        np_idx = len(verts) - 1
        r_last = ring_start + (rings - 1) * segs
        va = (rings - 1 + v_offset) / total_v_steps
        vb = 1.0
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = 0.5 * (u0 + u1)
            faces.append([r_last + s, r_last + sn, np_idx])
            face_uvs.append([(u0, va), (u1, va), (um, vb)])

    return faces, face_uvs


def _fix_winding(verts, faces, face_uvs):
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol


def make_lathe(profile_rz, segs=12, center=(0, 0, 0), rot_euler=(0, 0, 0),
               scale_xy=(1.0, 1.0), ring_fn=None):
    """Watertight closed lathe with u=0.5 centered on FRONT (-Y)."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy = scale_xy

    z_bot = profile_rz[0][1]
    z_top = profile_rz[-1][1]
    verts = [rot_m @ Vector((0.0, 0.0, z_bot)) + Vector((cx, cy, cz))]

    for ri, (rad, z) in enumerate(profile_rz):
        r_eff = max(rad, 1e-4)
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi
            v_loc = Vector((r_eff * math.sin(th) * sx, -r_eff * math.cos(th) * sy, z))
            if ring_fn is not None:
                v_loc = ring_fn(v_loc, ri, s, th)
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))

    verts.append(rot_m @ Vector((0.0, 0.0, z_top)) + Vector((cx, cy, cz)))
    faces, face_uvs = make_uv_grid_quads(verts, len(profile_rz), segs, cap_bottom=True, cap_top=True)
    return _fix_winding(verts, faces, face_uvs)


def make_bevel_box(center, size_xyz, rot_euler=(0, 0, 0), bevel=0.16, segs=8, deform_fn=None):
    """
    Watertight chunky beveled armor block built via 4-ring squircle lathe.
    Ideal for riveted iron blocks, knuckle bars, knee shields, and sabaton toes!
    """
    sx, sy, sz = size_xyz
    hx, hy, hz = 0.5 * sx, 0.5 * sy, 0.5 * sz
    b = max(0.05, min(0.40, bevel))
    prof = [
        (1.0 - b, -hz),
        (1.0,     -hz * (1.0 - b)),
        (1.0,      hz * (1.0 - b)),
        (1.0 - b,  hz),
    ]
    p_exp = 0.28  # squircle corner sharpness

    def sq_fn(v, ri, si, th):
        ct = math.sin(th)
        st = -math.cos(th)
        r_s = math.hypot(v.x, v.y)
        ux = math.copysign(abs(ct) ** p_exp, ct) * hx * r_s
        uy = math.copysign(abs(st) ** p_exp, st) * hy * r_s
        out = Vector((ux, uy, v.z))
        if deform_fn is not None:
            out = deform_fn(out, ri, si, th)
        return out

    return make_lathe(prof, segs=segs, center=center, rot_euler=rot_euler, ring_fn=sq_fn)


def make_sphere(center, radius, segs=12, rings=6, scale=(1, 1, 1), rot_euler=(0, 0, 0), deform_fn=None):
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy, sz = scale

    verts = [rot_m @ Vector((0.0, 0.0, -radius * sz)) + Vector((cx, cy, cz))]
    for r in range(1, rings):
        phi = -0.5 * math.pi + math.pi * r / rings
        rr = radius * math.cos(phi)
        zz = radius * math.sin(phi) * sz
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi
            v_loc = Vector((rr * math.sin(th) * sx, -rr * math.cos(th) * sy, zz))
            if deform_fn is not None:
                v_loc = deform_fn(v_loc, phi, th)
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))
    verts.append(rot_m @ Vector((0.0, 0.0, radius * sz)) + Vector((cx, cy, cz)))
    faces, face_uvs = make_uv_grid_quads(verts, rings - 1, segs, cap_bottom=True, cap_top=True)
    return _fix_winding(verts, faces, face_uvs)


def make_tube(points, radii, segs=8, cap_round=0.45, aspect_xy=(1.0, 1.0), squircle=False, up_hint=None):
    pts = [Vector(p) for p in points]
    n = len(pts)
    assert n == len(radii) and n >= 2

    tans = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        if t.length < 1e-8:
            t = Vector((0, 0, 1))
        tans.append(t.normalized())

    if up_hint is not None:
        ref = Vector(up_hint).normalized()
    else:
        ref = Vector((0, -1, 0)) if abs(tans[0].y) < 0.85 else Vector((1, 0, 0))
    n0 = ref - tans[0] * ref.dot(tans[0])
    if n0.length < 1e-6:
        ref = Vector((1, 0, 0))
        n0 = ref - tans[0] * ref.dot(tans[0])
    n_vec = n0.normalized()
    b_vec = tans[0].cross(n_vec).normalized()

    frames = [(n_vec, b_vec)]
    for i in range(1, n):
        t_prev, t_cur = tans[i - 1], tans[i]
        axis = t_prev.cross(t_cur)
        sin_a = axis.length
        cos_a = max(-1.0, min(1.0, t_prev.dot(t_cur)))
        if sin_a > 1e-7:
            q_m = Matrix.Rotation(math.atan2(sin_a, cos_a), 3, axis.normalized())
            n_vec = (q_m @ n_vec).normalized()
        n_vec = (n_vec - t_cur * n_vec.dot(t_cur)).normalized()
        b_vec = t_cur.cross(n_vec).normalized()
        frames.append((n_vec, b_vec))

    ax, ay = aspect_xy
    verts = [pts[0] - tans[0] * (radii[0] * cap_round)]
    for i in range(n):
        nv, bv = frames[i]
        r = max(radii[i], 1e-4)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            ct, st = math.cos(th), math.sin(th)
            if squircle:
                ct = math.copysign(abs(ct) ** 0.45, ct)
                st = math.copysign(abs(st) ** 0.45, st)
            verts.append(pts[i] + nv * (ct * r * ax) + bv * (st * r * ay))
    verts.append(pts[-1] + tans[-1] * (radii[-1] * cap_round))
    faces, face_uvs = make_uv_grid_quads(verts, n, segs, cap_bottom=True, cap_top=True)
    return _fix_winding(verts, faces, face_uvs)


def make_curved_plate(center, radius, thickness, arc_u_deg=140.0, arc_v_deg=110.0,
                      nu=8, nv=5, rot_euler=(0, 0, 0), scale=(1, 1, 1)):
    """
    Build a watertight thick curved spherical armor dome plate (e.g., giant shoulder pauldron!)
    with crisp beveled outer/inner surfaces and closed rim edges — zero self-intersections!
    Constructed cleanly as a closed surface loft around the outer dome -> beveled rim -> inner dome.
    """
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy, sz = scale

    # Build as closed-meridian lathe of a thick hollow dome cap (strictly positive radius, thickness >= 0.025)
    # Local +Z is the dome apex!
    max_phi = math.radians(arc_v_deg * 0.52)
    r_out = radius
    r_in = max(0.02, radius - thickness)

    # Profile stations from outer rim -> outer dome -> inner dome -> inner rim?
    # Better: south pole at inner apex (z = r_in), rings sweep inner dome -> rounded bottom lip -> outer dome -> north pole at outer apex (z = r_out)!
    # Strictly separated inner vs outer radii by `thickness` -> 0 crossings & 0 opposing normals!
    prof = []
    # Inner dome (from near inner apex down to inner lip)
    for k in range(1, nv):
        a = max_phi * (k / nv)
        prof.append((r_in * math.sin(a), r_in * math.cos(a)))
    # Rounded bottom beveled rim lip
    a_lip = max_phi
    r_mid = 0.5 * (r_in + r_out)
    prof.append((r_in * math.sin(a_lip), r_in * math.cos(a_lip)))
    prof.append((r_mid * math.sin(a_lip + 0.05), r_mid * math.cos(a_lip + 0.05)))
    prof.append((r_out * math.sin(a_lip), r_out * math.cos(a_lip)))
    # Outer dome (from outer lip back up toward outer apex)
    for k in range(nv - 1, 0, -1):
        a = max_phi * (k / nv)
        prof.append((r_out * math.sin(a), r_out * math.cos(a)))

    # Manually construct poles at inner apex (south) and outer apex (north)
    verts = [rot_m @ Vector((0.0, 0.0, r_in * sz)) + Vector((cx, cy, cz))]
    segs = nu
    for ri, (rr, zz) in enumerate(prof):
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi
            # Slight oblong armor stretch (wider fore-aft along Y, broad across X)
            v_loc = Vector((rr * math.sin(th) * sx, -rr * math.cos(th) * sy, zz * sz))
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))
    verts.append(rot_m @ Vector((0.0, 0.0, r_out * sz)) + Vector((cx, cy, cz)))

    faces, face_uvs = make_uv_grid_quads(verts, len(prof), segs, cap_bottom=True, cap_top=True)
    return _fix_winding(verts, faces, face_uvs)


# ---------------------------------------------------------------------------
# Assemble Complete Coverbreaker (rivet_brute) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Coverbreaker (`rivet_brute`).
    Matches packed `loop.glb` footprint: X width = 1.00, Y depth ~ 0.60, Z height ~ 0.744,
    grounded flat on Z = 0.0, facing -Y (viewer left = -X, viewer right = +X).
    """
    shells = []

    def add_shell(name, role, result):
        verts, faces, face_uvs, vol = result[:4]
        shells.append({
            "name": name,
            "role": role,
            "verts": verts,
            "faces": faces,
            "face_uvs": face_uvs,
            "vol": vol,
        })

    # =========================================================================
    # 1. THREE-TOED RIVETED IRON SABATON STOMPER BOOTS (Z = 0.000 .. 0.135)
    #    Viewer's left boot forward-left (-0.16, -0.05), right boot back-right (+0.14, +0.06)
    # =========================================================================
    def add_sabaton(tag, fx, fy, yaw_deg):
        yaw = math.radians(yaw_deg)
        ym = Euler((0, 0, yaw), 'XYZ').to_matrix()

        # Heavy armored iron foot heel/instep block sitting flat on Z = 0.000
        add_shell(
            f"boot_base_{tag}", "iron_boot",
            make_bevel_box((fx, fy + 0.012, 0.048), (0.145, 0.175, 0.096),
                           rot_euler=(0, 0, yaw), bevel=0.14, segs=8)
        )

        # Three chunky beveled iron toe plates fanning forward (all bottom at Z=0.000)
        for ti, (tx, ty, tw, tyaw) in enumerate([
            (-0.046, -0.072, 0.046, 12.0),
            ( 0.000, -0.084, 0.050,  0.0),
            ( 0.046, -0.072, 0.046, -12.0),
        ]):
            t_pos = Vector((fx, fy, 0.036)) + ym @ Vector((tx, ty, 0.0))
            add_shell(
                f"boot_toe_{tag}_{ti}", "iron_armor",
                make_bevel_box(t_pos, (tw, 0.076, 0.072),
                               rot_euler=(math.radians(8), 0, yaw + math.radians(tyaw)),
                               bevel=0.16, segs=6)
            )

        # Heavy riveted ankle cuff collar
        cuff_pos = Vector((fx, fy + 0.018, 0.120))
        add_shell(
            f"shin_cuff_{tag}", "iron_dark",
            make_bevel_box(cuff_pos, (0.118, 0.118, 0.072), rot_euler=(0, 0, yaw), bevel=0.20, segs=8)
        )
        return Vector((fx, fy + 0.018, 0.145))

    ank_l = add_sabaton("l", fx=-0.162, fy=-0.048, yaw_deg=14.0)
    ank_r = add_sabaton("r", fx= 0.142, fy= 0.068, yaw_deg=-22.0)

    # =========================================================================
    # 2. THICK MUSCULAR LEGS, ARMORED KNEE-GUARDS & PELVIS LOINPLATE (Z = 0.12..0.38)
    # =========================================================================
    knee_l = Vector((-0.148, -0.062, 0.215))
    knee_r = Vector(( 0.135,  0.035, 0.215))
    hip_l  = Vector((-0.098,  0.018, 0.330))
    hip_r  = Vector(( 0.098,  0.042, 0.330))

    # Muscular shins & thighs
    add_shell("thigh_l", "brute_skin", make_tube(
        [ank_l - Vector((0, 0, 0.02)), knee_l, hip_l],
        [0.056, 0.072, 0.088], segs=10, cap_round=0.45
    ))
    add_shell("thigh_r", "brute_skin", make_tube(
        [ank_r - Vector((0, 0, 0.02)), knee_r, hip_r],
        [0.056, 0.072, 0.088], segs=10, cap_round=0.45
    ))

    # Angular riveted iron knee-guards facing boldly forward (-Y)
    add_shell("knee_guard_l", "iron_armor", make_bevel_box(
        knee_l + Vector((-0.008, -0.048, 0.006)), (0.105, 0.068, 0.118),
        rot_euler=(math.radians(-10), math.radians(-5), math.radians(12)), bevel=0.18, segs=8
    ))
    add_shell("knee_guard_r", "iron_armor", make_bevel_box(
        knee_r + Vector((0.012, -0.046, 0.006)), (0.105, 0.068, 0.118),
        rot_euler=(math.radians(-10), math.radians(5), math.radians(-20)), bevel=0.18, segs=8
    ))

    # Armored Iron Pelvis Belt & Loinplate
    add_shell("pelvis_belt", "iron_armor", make_lathe(
        [(0.115, -0.068), (0.148, -0.018), (0.152, 0.032), (0.125, 0.062)],
        segs=12, center=(0.0, 0.032, 0.345), scale_xy=(1.12, 0.90)
    ))

    # =========================================================================
    # 3. HULKING HUNCHED MUSCULAR TORSO & RIVETED CHEST HARNESS (Z = 0.34..0.68)
    # =========================================================================
    # Broad muscular V-taper barrel chest leaning forward (-Y) with rounded domed trapezius hump!
    torso_prof = [
        (0.130, -0.155),
        (0.175, -0.065),
        (0.228,  0.035),
        (0.226,  0.112),
        (0.165,  0.168),
        (0.088,  0.205),
    ]
    def torso_shape(v, ri, si, th):
        v.x *= 1.16
        v.y *= 0.92
        if ri >= 2 and v.y > 0:
            v.z += 0.032 * (v.y / 0.22)
        return v

    add_shell("torso_core", "brute_skin", make_lathe(
        torso_prof, segs=14, center=(0.0, 0.048, 0.495),
        rot_euler=(math.radians(14), 0.0, math.radians(-4)), ring_fn=torso_shape
    ))

    # Upper riveted iron collar/chest yoke curving boldly across the pectoral line
    chest_pts = [
        Vector((-0.185, -0.015, 0.520)),
        Vector((-0.115, -0.128, 0.482)),
        Vector(( 0.000, -0.164, 0.456)),
        Vector(( 0.115, -0.128, 0.482)),
        Vector(( 0.185, -0.015, 0.520)),
    ]
    add_shell("chest_yoke", "iron_armor", make_tube(
        chest_pts, [0.046, 0.052, 0.056, 0.052, 0.046], segs=8, cap_round=0.35,
        aspect_xy=(0.62, 1.25), squircle=True, up_hint=(0, 0, 1)
    ))

    # Stacked segmented curved abdominal iron armor plates
    add_shell("chest_ab_0", "iron_dark", make_bevel_box(
        (0.0, -0.128, 0.405), (0.195, 0.095, 0.072),
        rot_euler=(math.radians(14), 0, 0), bevel=0.20, segs=8
    ))
    add_shell("chest_ab_1", "iron_armor", make_bevel_box(
        (0.0, -0.105, 0.352), (0.162, 0.088, 0.062),
        rot_euler=(math.radians(8), 0, 0), bevel=0.20, segs=8
    ))

    # Heavy riveted iron dorsal backplate spanning the hunched shoulders
    add_shell("back_plate", "iron_armor", make_bevel_box(
        (0.0, 0.192, 0.535), (0.295, 0.095, 0.215),
        rot_euler=(math.radians(-18), 0, 0), bevel=0.22, segs=8
    ))

    # =========================================================================
    # 4. TWO ENORMOUS DOMED RIVETED IRON SHOULDER PAULDRONS (Z = 0.48..0.744)
    #    Left pauldron features bold embossed double-chevrons!
    # =========================================================================
    add_shell("pauldron_l", "iron_pauldron_chev", make_curved_plate(
        center=(-0.218, 0.030, 0.568), radius=0.210, thickness=0.042,
        arc_v_deg=118.0, nu=12, nv=4,
        rot_euler=(math.radians(8), math.radians(-36), math.radians(12)),
        scale=(1.02, 1.08, 0.98)
    ))
    add_shell("pauldron_rim_l", "iron_dark", make_tube(
        [
            Vector((-0.145, -0.090, 0.565)),
            Vector((-0.142, -0.010, 0.692)),
            Vector((-0.142,  0.095, 0.680)),
            Vector((-0.145,  0.145, 0.575)),
        ],
        [0.025, 0.032, 0.032, 0.025], segs=6, cap_round=0.4, squircle=True
    ))

    add_shell("pauldron_r", "iron_pauldron", make_curved_plate(
        center=(0.218, 0.055, 0.558), radius=0.204, thickness=0.040,
        arc_v_deg=116.0, nu=12, nv=4,
        rot_euler=(math.radians(10), math.radians(38), math.radians(-14)),
        scale=(1.02, 1.08, 0.98)
    ))
    add_shell("pauldron_rim_r", "iron_dark", make_tube(
        [
            Vector((0.145, -0.072, 0.558)),
            Vector((0.142,  0.010, 0.684)),
            Vector((0.142,  0.112, 0.672)),
            Vector((0.145,  0.155, 0.568)),
        ],
        [0.025, 0.032, 0.032, 0.025], segs=6, cap_round=0.4, squircle=True
    ))

    # =========================================================================
    # 5. HUNCHED ARMORED HEAD, BLAZING ORANGE VISOR & ROARING UNDERBITE JAW
    # =========================================================================
    head_c = Vector((0.022, -0.148, 0.562))
    head_rot = (math.radians(6), math.radians(0), math.radians(-8))
    head_m = Euler(head_rot, 'XYZ').to_matrix()

    # Heavy muscular roaring jaw & cheekbones protruding boldly forward!
    add_shell("head_jaw", "brute_skin", make_bevel_box(
        head_c + head_m @ Vector((0.0, 0.015, -0.025)), (0.145, 0.155, 0.145),
        rot_euler=head_rot, bevel=0.28, segs=10
    ))

    # Domed dark-iron helmet cap & heavy overhanging armored visor brow
    add_shell("helm_dome", "iron_dark", make_sphere(
        head_c + head_m @ Vector((0.0, 0.018, 0.044)), 0.072, segs=12, rings=6,
        scale=(1.02, 1.08, 0.72), rot_euler=head_rot
    ))
    add_shell("helm_brow", "iron_armor", make_bevel_box(
        head_c + head_m @ Vector((0.0, -0.046, 0.044)), (0.128, 0.068, 0.032),
        rot_euler=head_rot, bevel=0.22, segs=8
    ))
    # Side iron ear-bolts on helmet temples
    for eb_tag, sx in [("l", -0.070), ("r", 0.070)]:
        add_shell(f"ear_bolt_{eb_tag}", "iron_armor", make_sphere(
            head_c + head_m @ Vector((sx, -0.006, 0.026)), 0.020, segs=8, rings=4,
            scale=(0.65, 1.0, 1.0), rot_euler=head_rot
        ))

    # BLAZING GLOWING FIERY-ORANGE VISOR SLIT tucked right beneath the overhanging brow!
    add_shell("orange_visor", "orange_visor", make_bevel_box(
        head_c + head_m @ Vector((0.0, -0.064, 0.024)), (0.098, 0.032, 0.024),
        rot_euler=head_rot, bevel=0.28, segs=8
    ))

    # Recessed dark crimson roaring open mouth cavity + thick sculpted lower lip rim
    add_shell("mouth_cavity", "mouth_dark", make_bevel_box(
        head_c + head_m @ Vector((0.0, -0.058, -0.038)), (0.104, 0.044, 0.066),
        rot_euler=head_rot, bevel=0.24, segs=8
    ))
    add_shell("lower_lip", "brute_skin", make_bevel_box(
        head_c + head_m @ Vector((0.0, -0.066, -0.076)), (0.126, 0.056, 0.032),
        rot_euler=head_rot, bevel=0.30, segs=8
    ))

    # 4 Chunky Blunt Ivory/Stone Underbite Fangs & Teeth jutting upward from lower jaw!
    fang_specs = [
        ("fang_0", -0.040, -0.068, -0.050, 0.011, 0.038),  # big left tusk
        ("fang_1", -0.014, -0.072, -0.054, 0.009, 0.026),  # inner left tooth
        ("fang_2",  0.014, -0.072, -0.054, 0.009, 0.026),  # inner right tooth
        ("fang_3",  0.040, -0.068, -0.050, 0.011, 0.038),  # big right tusk
    ]
    for fnm, fx_o, fy_o, fz_o, frad, fht in fang_specs:
        f_bot = head_c + head_m @ Vector((fx_o, fy_o, fz_o - 0.022))
        f_top = head_c + head_m @ Vector((fx_o, fy_o - 0.004, fz_o + fht))
        add_shell(fnm, "ivory_fang", make_tube(
            [f_bot, f_bot.lerp(f_top, 0.6), f_top],
            [frad * 1.15, frad * 0.95, frad * 0.58], segs=6, cap_round=0.45
        ))

    # =========================================================================
    # 6. MASSIVE MUSCULAR ARMS & TWO OUTSIZED RIVETED IRON GAUNTLET FISTS!
    #    Left fist (-X) thrust boldly forward & raised; Right fist (+X) swinging wide & lower!
    # =========================================================================
    def build_mega_arm_and_fist(side_tag, sx, sh_pos, elb_pos, wrist_pos, fist_pos, fist_rot_deg):
        # Bulging knotted muscular bicep & forearm
        add_shell(f"bicep_{side_tag}", "brute_skin", make_tube(
            [sh_pos, sh_pos.lerp(elb_pos, 0.52) + Vector((sx * 0.018, 0.008, 0.014)), elb_pos],
            [0.092, 0.108, 0.092], segs=10, cap_round=0.50
        ))
        add_shell(f"forearm_{side_tag}", "brute_skin", make_tube(
            [elb_pos, elb_pos.lerp(wrist_pos, 0.52) + Vector((sx * 0.012, -0.012, 0.008)), wrist_pos],
            [0.092, 0.098, 0.096], segs=10, cap_round=0.45
        ))

        # Heavy dark-iron riveted wrist collar cuff encircling the forearm-gauntlet joint
        w_dir = (fist_pos - wrist_pos).normalized()
        w_rot = Euler(tuple(math.radians(a) for a in fist_rot_deg), 'XYZ')
        wm = w_rot.to_matrix()

        cuff_c = wrist_pos.lerp(fist_pos, 0.25)
        add_shell(f"wrist_cuff_{side_tag}", "iron_dark", make_bevel_box(
            cuff_c, (0.195, 0.195, 0.092),
            rot_euler=(w_rot.x + math.radians(90), w_rot.y, w_rot.z),
            bevel=0.18, segs=8
        ))

        # Giant riveted iron fist core block (palm + upper metacarpal armor)
        add_shell(f"fist_core_{side_tag}", "iron_gauntlet", make_bevel_box(
            fist_pos, (0.215, 0.205, 0.215), rot_euler=w_rot, bevel=0.20, segs=8
        ))

        # Thick riveted outer back-hand armor shield wrapping outer side of gauntlet!
        shield_c = fist_pos + wm @ Vector((sx * 0.092, 0.005, 0.015))
        add_shell(f"gauntlet_shield_{side_tag}", "iron_armor", make_bevel_box(
            shield_c, (0.072, 0.228, 0.228), rot_euler=w_rot, bevel=0.18, segs=8
        ))

        # 4 Huge Chunky Segmented Riveted Iron Knuckle-Finger Bars curled tightly across front!
        # Staggered cleanly in Z with small gaps between bars so zero unwanted vertex welding!
        for fi, (fz_off, fw_scale) in enumerate([
            ( 0.078, 0.96),
            ( 0.026, 1.04),
            (-0.026, 1.00),
            (-0.078, 0.92),
        ]):
            # Each knuckle finger sweeps from outer back-hand across front knuckles and curls inward!
            p0 = fist_pos + wm @ Vector((sx * 0.068, -0.055, fz_off))
            p1 = fist_pos + wm @ Vector((sx * 0.020, -0.118 * fw_scale, fz_off))
            p2 = fist_pos + wm @ Vector((-sx * 0.068, -0.088 * fw_scale, fz_off))
            p3 = fist_pos + wm @ Vector((-sx * 0.074, -0.020, fz_off))
            add_shell(f"finger_{side_tag}_{fi}", "iron_gauntlet", make_tube(
                [p0, p1, p2, p3],
                [0.023, 0.025, 0.024, 0.021],
                segs=6, cap_round=0.35, aspect_xy=(1.08, 0.88), squircle=True
            ))

        # Stout chunky armored iron thumb clamping across the top-inner knuckles!
        th0 = fist_pos + wm @ Vector((-sx * 0.025, -0.045, 0.085))
        th1 = fist_pos + wm @ Vector((-sx * 0.078, -0.105, 0.068))
        th2 = fist_pos + wm @ Vector((-sx * 0.022, -0.125, 0.025))
        add_shell(f"thumb_{side_tag}", "iron_armor", make_tube(
            [th0, th1, th2], [0.032, 0.034, 0.028], segs=6, cap_round=0.4, squircle=True
        ))

    # Viewer's Left Arm & Giant Fist (-X, raised slightly & thrust forward toward -Y!)
    build_mega_arm_and_fist(
        side_tag="l", sx=-1.0,
        sh_pos=Vector((-0.235, 0.035, 0.505)),
        elb_pos=Vector((-0.345, -0.035, 0.420)),
        wrist_pos=Vector((-0.355, -0.135, 0.345)),
        fist_pos=Vector((-0.335, -0.205, 0.305)),
        fist_rot_deg=(12.0, -14.0, 26.0),
    )

    # Viewer's Right Arm & Giant Fist (+X, swinging wider & lower!)
    build_mega_arm_and_fist(
        side_tag="r", sx=1.0,
        sh_pos=Vector((0.235, 0.055, 0.495)),
        elb_pos=Vector((0.335, 0.015, 0.385)),
        wrist_pos=Vector((0.365, -0.085, 0.285)),
        fist_pos=Vector((0.378, -0.155, 0.245)),
        fist_rot_deg=(16.0, 18.0, -32.0),
    )

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Gutter for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """
    Pack all watertight shells cleanly into [0.008, 0.992]^2 with >= 0.012 UV spacing (~12px)
    so 6px gutter dilation never collides between adjacent islands!
    """
    rects = {}

    # Row 1 (V: 0.775 .. 0.990): Giant Pauldrons + Torso Core + Back Plate
    rects["pauldron_l"] = (0.008, 0.775, 0.280, 0.990)
    rects["pauldron_r"] = (0.294, 0.775, 0.566, 0.990)
    rects["torso_core"] = (0.580, 0.775, 0.815, 0.990)
    rects["back_plate"] = (0.829, 0.775, 0.992, 0.990)

    # Row 2 (V: 0.585 .. 0.761): Giant Fists, Shields, Wrist Cuffs, Chest Yoke
    row2 = [
        ("fist_core_l", 0.16), ("fist_core_r", 0.16),
        ("gauntlet_shield_l", 0.13), ("gauntlet_shield_r", 0.13),
        ("wrist_cuff_l", 0.11), ("wrist_cuff_r", 0.11),
        ("chest_yoke", 0.11),
    ]
    total_w2 = sum(w for _, w in row2)
    avail2 = 0.992 - 0.008 - (len(row2) - 1) * 0.013
    xc = 0.008
    for nm, w in row2:
        dw = avail2 * (w / total_w2)
        rects[nm] = (xc, 0.585, xc + dw, 0.761)
        xc += dw + 0.013

    # Row 3 (V: 0.420 .. 0.571): Muscular Limbs, Head, Helm, Pelvis, Abs
    row3 = [
        "bicep_l", "bicep_r", "forearm_l", "forearm_r",
        "thigh_l", "thigh_r", "pelvis_belt", "head_jaw", "helm_dome"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.013) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.420, xc + w3, 0.571)
        xc += w3 + 0.013

    # Row 4 (V: 0.270 .. 0.406): Boots, Knees, Shins, Pauldron Rims, Abs, Brow, Visor
    row4 = [
        "boot_base_l", "boot_base_r", "knee_guard_l", "knee_guard_r",
        "shin_cuff_l", "shin_cuff_r", "pauldron_rim_l", "pauldron_rim_r",
        "chest_ab_0", "chest_ab_1", "orange_visor"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.013) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.270, xc + w4, 0.406)
        xc += w4 + 0.013

    # Row 5 (V: 0.135 .. 0.256): 8 Mega Knuckle Fingers + 2 Thumbs + Helm Brow + Mouth + Lip
    row5 = [
        "finger_l_0", "finger_l_1", "finger_l_2", "finger_l_3", "thumb_l",
        "finger_r_0", "finger_r_1", "finger_r_2", "finger_r_3", "thumb_r",
        "helm_brow", "mouth_cavity", "lower_lip"
    ]
    w5 = (0.992 - 0.008 - (len(row5) - 1) * 0.013) / len(row5)
    xc = 0.008
    for nm in row5:
        rects[nm] = (xc, 0.135, xc + w5, 0.256)
        xc += w5 + 0.013

    # Row 6 (V: 0.008 .. 0.121): 6 Boot Toes + 4 Fangs + 2 Ear Bolts
    row6 = [
        "boot_toe_l_0", "boot_toe_l_1", "boot_toe_l_2",
        "boot_toe_r_0", "boot_toe_r_1", "boot_toe_r_2",
        "fang_0", "fang_1", "fang_2", "fang_3",
        "ear_bolt_l", "ear_bolt_r"
    ]
    w6 = (0.992 - 0.008 - (len(row6) - 1) * 0.013) / len(row6)
    xc = 0.008
    for nm in row6:
        rects[nm] = (xc, 0.008, xc + w6, 0.121)
        xc += w6 + 0.013

    for s in shells:
        assert s["name"] in rects, f"Missing UV rect for {s['name']}"
        s["rect"] = [round(x, 4) for x in rects[s["name"]]]
    return rects


# ---------------------------------------------------------------------------
# Procedural 4x 1024x1024 PBR Texture Painting (6px UV Gutter Dilation)
# ---------------------------------------------------------------------------

def _hash_noise(u, v, scale=32.0, seed=1.0):
    x = u * scale + seed * 17.3
    y = v * scale + seed * 31.7
    ix = np.floor(x)
    iy = np.floor(y)
    fx = x - ix
    fy = y - iy
    fx = fx * fx * (3.0 - 2.0 * fx)
    fy = fy * fy * (3.0 - 2.0 * fy)

    def h(a, b):
        val = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
        return val - np.floor(val)

    n00 = h(ix, iy)
    n10 = h(ix + 1, iy)
    n01 = h(ix, iy + 1)
    n11 = h(ix + 1, iy + 1)
    return (n00 * (1 - fx) + n10 * fx) * (1 - fy) + (n01 * (1 - fx) + n11 * fx) * fy


def paint_pbr_textures(shells):
    """
    Paint 4x 1024x1024 PNG PBR textures with 6px UV gutter dilation (zero seam bleed):
      - Heavy weathered forged iron/steel armor with crisp rivets, plate seams, rust patina & chevrons
      - Leathery warm bronze-brown muscular clay-hide with fibrous normal detail
      - Blazing molten fiery-orange glowing visor (Emissive)
      - Aged ivory underbite fangs & deep dark roaring mouth interior
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.24, 0.21, 0.19], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.38, 0.65], dtype=np.float32)
    height = np.zeros((H, W), dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    def paint_rect(rect, fn, pad_px=6):
        u0, v0, u1, v1 = rect
        x0 = max(0, int(math.floor(u0 * W)) - pad_px)
        x1 = min(W, int(math.ceil(u1 * W)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - v1) * H)) - pad_px)
        y1 = min(H, int(math.ceil((1.0 - v0) * H)) + pad_px)
        if x1 <= x0 or y1 <= y0:
            return
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        U, V = np.meshgrid(xs, ys)
        lu = np.clip((U - u0) / max(u1 - u0, 1e-6), 0.0, 1.0)
        lv = np.clip((V - v0) / max(v1 - v0, 1e-6), 0.0, 1.0)
        a_out, o_out, h_out, e_out = fn(lu, lv)
        albedo[y0:y1, x0:x1] = a_out
        orm[y0:y1, x0:x1] = o_out
        height[y0:y1, x0:x1] = h_out
        emissive[y0:y1, x0:x1] = e_out

    def make_rivet_row(lu, lv, u_centers, v_centers, ru=0.022, rv=0.028):
        """Return (rivet_bump, rivet_ao) for grid of hemispherical steel rivets."""
        bump = np.zeros_like(lu)
        ring = np.zeros_like(lu)
        for uc in u_centers:
            for vc in v_centers:
                d2 = ((lu - uc) / ru) ** 2 + ((lv - vc) / rv) ** 2
                bump = np.maximum(bump, np.sqrt(np.clip(1.0 - d2, 0.0, 1.0)))
                ring = np.maximum(ring, np.exp(-((np.sqrt(d2) - 1.15) / 0.35) ** 2))
        return bump, ring

    def weathered_iron_base(lu, lv, sd, dark_shift=0.0):
        n1 = _hash_noise(lu, lv, 12.0, sd)
        n2 = _hash_noise(lu, lv, 34.0, sd + 4.1)
        scratch = _hash_noise(lu * 0.4, lv * 2.5, 28.0, sd + 9.2)
        patina = np.clip((n1 * 0.65 + n2 * 0.35 - 0.58) * 2.8, 0.0, 1.0)

        # Heavy gunmetal-pewter forged steel with subtle warm dark-bronze grime patina
        base_v = (0.44 - dark_shift) + 0.13 * n1 + 0.08 * scratch
        r = base_v * 1.03 * (1.0 - 0.32 * patina) + 0.16 * patina
        g = base_v * 0.99 * (1.0 - 0.38 * patina) + 0.12 * patina
        b = base_v * 0.95 * (1.0 - 0.44 * patina) + 0.09 * patina

        ao = np.clip(1.0 - 0.18 * patina, 0.72, 1.0)
        rough = np.clip(0.26 + 0.12 * n2 + 0.22 * patina - 0.08 * scratch, 0.16, 0.64)
        metal = np.clip(0.88 - 0.30 * patina, 0.48, 0.93)
        h = 0.16 * n1 + 0.10 * n2 - 0.08 * scratch
        return r, g, b, ao, rough, metal, h

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 2.3 + idx * 0.41

        if role in ("iron_pauldron", "iron_pauldron_chev"):
            is_chev = (role == "iron_pauldron_chev")

            def fn_pauldron(lu, lv, sd=seed, chev=is_chev):
                r, g, b, ao, rough, metal, h = weathered_iron_base(lu, lv, sd, dark_shift=0.02)

                seam = np.exp(-((lv - 0.68) / 0.018) ** 2) + np.exp(-((lv - 0.86) / 0.018) ** 2)
                edge_wear = np.exp(-((lv - 0.66) / 0.025) ** 2) + np.exp(-((lv - 0.56) / 0.022) ** 2)

                u_riv = np.linspace(0.06, 0.94, 10)
                riv_b, riv_ao = make_rivet_row(lu, lv, u_riv, [0.62, 0.76], ru=0.018, rv=0.024)

                # Bold embossed double-chevron rank ribs on viewer's left pauldron!
                chev_h = np.zeros_like(lu)
                if chev:
                    du = np.abs(lu - 0.50)
                    for vc in (0.75, 0.83):
                        v_line = vc - 0.42 * du
                        in_w = (du < 0.19).astype(np.float32)
                        chev_h = np.maximum(chev_h, np.exp(-((lv - v_line) / 0.022) ** 2) * in_w)

                r = np.clip(r * (1.0 - 0.45 * seam) + 0.18 * edge_wear + 0.24 * riv_b - 0.14 * riv_ao + 0.18 * chev_h, 0.0, 1.0)
                g = np.clip(g * (1.0 - 0.45 * seam) + 0.17 * edge_wear + 0.22 * riv_b - 0.14 * riv_ao + 0.17 * chev_h, 0.0, 1.0)
                b = np.clip(b * (1.0 - 0.45 * seam) + 0.16 * edge_wear + 0.20 * riv_b - 0.13 * riv_ao + 0.16 * chev_h, 0.0, 1.0)

                ao = np.clip(ao * (1.0 - 0.42 * seam) * (1.0 - 0.30 * riv_ao), 0.35, 1.0)
                rough = np.clip(rough - 0.08 * riv_b - 0.06 * edge_wear + 0.12 * seam, 0.16, 0.72)
                h = h - 0.45 * seam + 0.65 * riv_b + 0.55 * chev_h
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_pauldron)

        elif role in ("iron_armor", "iron_gauntlet", "iron_boot", "iron_dark"):
            d_shift = 0.12 if role == "iron_dark" else (0.04 if role == "iron_boot" else 0.0)

            def fn_iron(lu, lv, sd=seed, ds=d_shift):
                r, g, b, ao, rough, metal, h = weathered_iron_base(lu, lv, sd, dark_shift=ds)

                seam_u = np.exp(-((lu - 0.08) / 0.018) ** 2) + np.exp(-((lu - 0.92) / 0.018) ** 2)
                seam_v = np.exp(-((lv - 0.16) / 0.022) ** 2) + np.exp(-((lv - 0.84) / 0.022) ** 2)
                seam = np.clip(seam_u + seam_v, 0.0, 1.0)
                wear = np.exp(-((lv - 0.22) / 0.03) ** 2) + np.exp(-((lv - 0.78) / 0.03) ** 2)

                riv_b, riv_ao = make_rivet_row(lu, lv, [0.18, 0.50, 0.82], [0.24, 0.76], ru=0.034, rv=0.042)

                r = np.clip(r * (1.0 - 0.42 * seam) + 0.14 * wear + 0.24 * riv_b - 0.12 * riv_ao, 0.0, 1.0)
                g = np.clip(g * (1.0 - 0.42 * seam) + 0.13 * wear + 0.22 * riv_b - 0.12 * riv_ao, 0.0, 1.0)
                b = np.clip(b * (1.0 - 0.42 * seam) + 0.12 * wear + 0.20 * riv_b - 0.11 * riv_ao, 0.0, 1.0)
                ao = np.clip(ao * (1.0 - 0.38 * seam) * (1.0 - 0.28 * riv_ao), 0.38, 1.0)
                rough = np.clip(rough - 0.08 * riv_b - 0.06 * wear + 0.12 * seam, 0.16, 0.72)
                h = h - 0.40 * seam + 0.62 * riv_b
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_iron)

        elif role == "brute_skin":
            def fn_skin(lu, lv, sd=seed):
                # Gritty desaturated weathered umber / rocky clay-brown hide matching rivet_brute.jpg!
                n1 = _hash_noise(lu, lv, 10.0, sd)
                n2 = _hash_noise(lu, lv, 26.0, sd + 3.7)
                fibers = _hash_noise(lu * 2.2, lv * 0.7, 22.0, sd + 7.4)
                crease = np.clip((0.46 - n1) * 3.0, 0.0, 1.0)

                r = np.clip(0.24 + 0.10 * n1 + 0.05 * fibers - 0.10 * crease, 0.06, 0.70)
                g = np.clip(0.165 + 0.075 * n1 + 0.035 * fibers - 0.075 * crease, 0.04, 0.60)
                b = np.clip(0.125 + 0.06 * n1 + 0.03 * fibers - 0.055 * crease, 0.03, 0.52)
                ao = np.clip(1.0 - 0.32 * crease, 0.56, 1.0)
                rough = np.clip(0.32 + 0.16 * crease + 0.06 * n2, 0.24, 0.58)
                metal = np.zeros_like(lu)
                h = 0.30 * n1 + 0.14 * fibers - 0.24 * crease
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_skin)

        elif role == "orange_visor":
            def fn_visor(lu, lv, sd=seed):
                # Blazing molten orange visor with incandescent golden-yellow center slit!
                core = np.exp(-((lv - 0.50) / 0.26) ** 2)
                r = np.full_like(lu, 1.00)
                g = np.clip(0.42 + 0.48 * core, 0.0, 1.0)
                b = np.clip(0.03 + 0.30 * core, 0.0, 1.0)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.12)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                # Full-strength blazing orange-gold emissive!
                em = np.stack([
                    np.full_like(lu, 1.00),
                    np.clip(0.38 + 0.54 * core, 0.0, 1.0),
                    np.clip(0.02 + 0.26 * core, 0.0, 1.0),
                ], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_visor)

        elif role == "mouth_dark":
            def fn_mouth(lu, lv, sd=seed):
                # Deep dark roaring mouth interior with faint upper teeth row along top edge
                tooth_row = np.clip((lv - 0.72) * 8.0, 0.0, 1.0) * (0.5 + 0.5 * np.cos(lu * 6.0 * 2.0 * np.pi))
                tooth_m = np.clip((tooth_row - 0.35) * 3.0, 0.0, 1.0)
                r = 0.16 * (1.0 - tooth_m) + 0.78 * tooth_m
                g = 0.045 * (1.0 - tooth_m) + 0.72 * tooth_m
                b = 0.035 * (1.0 - tooth_m) + 0.62 * tooth_m
                ao = np.full_like(lu, 0.55) + 0.40 * tooth_m
                rough = np.full_like(lu, 0.72) - 0.30 * tooth_m
                metal = np.zeros_like(lu)
                h = 0.25 * tooth_m
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_mouth)

        elif role == "ivory_fang":
            def fn_fang(lu, lv, sd=seed):
                n_b = _hash_noise(lu, lv, 18.0, sd)
                gum = np.clip((0.28 - lv) / 0.28, 0.0, 1.0)
                r = np.clip(0.84 - 0.24 * gum - 0.05 * n_b, 0.0, 1.0)
                g = np.clip(0.78 - 0.28 * gum - 0.05 * n_b, 0.0, 1.0)
                b = np.clip(0.67 - 0.28 * gum - 0.05 * n_b, 0.0, 1.0)
                ao = np.clip(1.0 - 0.22 * gum, 0.65, 1.0)
                rough = np.full_like(lu, 0.34)
                metal = np.zeros_like(lu)
                h = 0.08 * n_b
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_fang)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.9
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.9
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx = -gx * inv_len
    ny = gy * inv_len
    nz = nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "rivet_brute_albedo.png",
        "orm": TEX_DIR / "rivet_brute_orm.png",
        "normal": TEX_DIR / "rivet_brute_normal.png",
        "emissive": TEX_DIR / "rivet_brute_emissive.png",
    }
    Image.fromarray(to_u8(albedo), mode="RGB").save(paths["albedo"], optimize=True)
    Image.fromarray(to_u8(orm), mode="RGB").save(paths["orm"], optimize=True)
    Image.fromarray(to_u8(normal), mode="RGB").save(paths["normal"], optimize=True)
    Image.fromarray(to_u8(emissive), mode="RGB").save(paths["emissive"], optimize=True)
    return paths


# ---------------------------------------------------------------------------
# Assemble Normalized Mesh, OPAQUE PBR Material & Export GLB
# ---------------------------------------------------------------------------

def build_and_export_glb(shells, tex_paths):
    bpy.ops.wm.read_factory_settings(use_empty=True)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for sh in shells:
        u0, v0, u1, v1 = sh["rect"]
        du, dv = u1 - u0, v1 - v0
        bm_verts = [bm.verts.new(v) for v in sh["verts"]]
        for f, fuv in zip(sh["faces"], sh["face_uvs"]):
            try:
                face = bm.faces.new([bm_verts[i] for i in f])
            except ValueError:
                continue
            face.smooth = True
            for loop, (lu, lv) in zip(face.loops, fuv):
                loop[uv_layer].uv = (u0 + lu * du, v0 + lv * dv)

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    mn = coords.min(axis=0)
    mx = coords.max(axis=0)
    dims = mx - mn
    scale = 1.0 / float(max(dims))
    cx = 0.5 * (mn[0] + mx[0])
    cy = 0.5 * (mn[1] + mx[1])
    zmin = mn[2]

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    mesh = bpy.data.meshes.new("rivet_brute")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("rivet_brute", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "rivet_brute"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_RivetBrute")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    img_alb = bpy.data.images.load(str(tex_paths["albedo"]))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    n_alb = nt.nodes.new("ShaderNodeTexImage")
    n_alb.image = img_alb
    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])

    img_orm = bpy.data.images.load(str(tex_paths["orm"]))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    n_orm = nt.nodes.new("ShaderNodeTexImage")
    n_orm.image = img_orm
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ng_node = nt.nodes.new("ShaderNodeGroup")
    ng_node.node_tree = gltf_ng
    nt.links.new(sep.outputs["Red"], ng_node.inputs["Occlusion"])

    img_nrm = bpy.data.images.load(str(tex_paths["normal"]))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    n_nrm = nt.nodes.new("ShaderNodeTexImage")
    n_nrm.image = img_nrm
    n_nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    n_nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(n_nrm.outputs["Color"], n_nrm_map.inputs["Color"])
    nt.links.new(n_nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    img_em = bpy.data.images.load(str(tex_paths["emissive"]))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    n_em = nt.nodes.new("ShaderNodeTexImage")
    n_em.image = img_em
    nt.links.new(n_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    mesh.materials.append(mat)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_extras=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_apply=True,
    )
    print(f"Exported {GLB_PATH} ({GLB_PATH.stat().st_size:,} bytes)")


# ---------------------------------------------------------------------------
# Preflight & Proof Sheet Rendering
# ---------------------------------------------------------------------------

def run_preflight_and_metrics(shells):
    pf_cmd = [
        VENV_PY, str(PREFLIGHT_SCRIPT), str(GLB_PATH),
        "--model", "rivet_brute", "--expected-assemblies", "1",
    ]
    pf_res = subprocess.run(pf_cmd, capture_output=True, text=True)
    print(pf_res.stdout)
    if pf_res.stderr:
        print("PREFLIGHT STDERR:", pf_res.stderr)

    raw_out = pf_res.stdout
    pf_data = json.loads(raw_out[raw_out.index("{"):])
    PREFLIGHT_PATH.write_text(json.dumps(pf_data, indent=2) + "\n")

    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(GLB_PATH)], capture_output=True, text=True)
    print(cs_res.stdout.strip())

    packed_tris = 11708
    new_tris = pf_data["triangles"]
    reduction_pct = round((1.0 - new_tris / packed_tris) * 100.0, 2)

    metrics = {
        "asset": "rivet_brute",
        "display_name": "Coverbreaker",
        "gallery_source": 12,
        "brand": "Rampart",
        "model": "rivet_brute",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_RivetBrute"],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": [line for line in cs_res.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_packed": {
            "packed_triangles": packed_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct": reduction_pct,
            "packed_dims_blender_xyz": [1.0, 0.6171, 0.7444],
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": [
            {
                "name": s["name"],
                "role": s["role"],
                "verts": len(s["verts"]),
                "tris": len(s["faces"]),
                "vol": round(s["vol"], 7),
                "rect": s["rect"],
            }
            for s in shells
        ],
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    return pf_data, metrics


def _setup_studio_scene(res=512, samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.215, 0.215, 0.215, 1.0)
        bg.inputs["Strength"].default_value = 0.90

    def add_area(name, loc, target, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return lo

    add_area("Key", (-1.8, -2.1, 2.2), (0, 0, 0.38), 185.0, 1.8, (1.0, 0.97, 0.93))
    add_area("Fill", (2.1, -1.6, 1.3), (0, 0, 0.36), 85.0, 2.2, (0.93, 0.96, 1.0))
    add_area("Rim", (0.5, 2.1, 1.9), (0, 0, 0.44), 140.0, 1.6, (1.0, 0.96, 0.90))

    cam_d = bpy.data.cameras.new("Cam")
    cam_o = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o
    return scene, cam_o


def _aim_cam(cam_o, loc, target, lens=50.0, sensor_width=36.0):
    cam_o.data.lens = lens
    cam_o.data.sensor_width = sensor_width
    cam_o.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def render_proof_sheet(metrics):
    tmp = Path(tempfile.mkdtemp(prefix="rivet_brute_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        views = [
            ("matched_3q", (-0.52, -1.62, 0.44), (0.0, 0.0, 0.36), 54.0),
            ("front",      (0.0,   -1.72, 0.42), (0.0, 0.0, 0.36), 54.0),
            ("side_back",  (1.22,   1.22, 0.54), (0.0, 0.0, 0.36), 54.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 11,708t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("rivet_brute" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        target_s = 0.727
        for o in keep:
            o.scale = (target_s, target_s, target_s)
            o.location = (-0.52, 0.0, shelf_z)

        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        for o in bpy.data.objects:
            if o not in before and o.type == "MESH":
                o.scale = (target_s, target_s, target_s)
                o.location = (0.52, 0.0, shelf_z)

        shelf_mat = bpy.data.materials.new("ShelfMat")
        shelf_mat.use_nodes = True
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.58, 0.56, 0.60, 1.0)
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.72

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            b = bpy.context.active_object
            b.name = name
            b.scale = scale
            b.data.materials.append(shelf_mat)

        add_box("ShelfBase", (0.0, 0.12, shelf_z - 0.03), (2.4, 0.90, 0.06))
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.95), (2.4, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.45), (2.4, 0.06, 1.05))

        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.34))
        d = Vector((0.0, 0.0, shelf_z + 0.30)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (rivet_brute.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis_cart"]),
        ]

        pw, ph = 512, 512
        pad = 12
        label_h = 28
        header_h = 68
        side_w = 34
        sheet_w = side_w + 5 * pw + 6 * pad
        sheet_h = header_h + 2 * (ph + label_h) + 3 * pad

        sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 25, 24))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(42, 34, 28))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(240, 128, 32), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct"]
        draw.text(
            (18, 12),
            f"Coverbreaker (rivet_brute, Gallery #12, Rampart) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(252, 244, 234), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(212, 194, 178), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (182, 86, 22) if not is_gray else (78, 78, 84)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(250, 244, 238), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(54, 46, 42) if not is_gray else (58, 58, 64))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(244, 238, 232), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([24, 474, 224, 502], fill=(22, 18, 16))
                    td.text((34, 480), "LEFT: Packed (11,708t)" if not is_gray else "LEFT: Packed (Luma)", fill=(245, 238, 232), font=f_lbl)
                    td.rectangle([294, 474, 488, 502], fill=(22, 18, 16))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(255, 182, 92), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight shells for rivet_brute (Coverbreaker)...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting rivet_brute.glb...")
    build_and_export_glb(shells, tex_paths)

    print("[5/6] Running neon_preflight.py + check-sculpt.mjs & writing metrics.json...")
    pf_data, metrics = run_preflight_and_metrics(shells)
    if not pf_data.get("all_passed", False):
        print("ERROR: Preflight checks did not all pass!", json.dumps(pf_data["checks"], indent=2))
        sys.exit(1)

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(metrics)


if __name__ == "__main__":
    main()
