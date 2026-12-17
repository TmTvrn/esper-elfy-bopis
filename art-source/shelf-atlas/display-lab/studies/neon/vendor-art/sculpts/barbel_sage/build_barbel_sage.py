#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   barbel_sage (Elder Nub)
  Source:  Gallery #41 (Thimble, scenery/attic.glb, 7,355 packed / 7,389 raw tris, 0 glass nodes)
  Output:  barbel_sage.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("barbel_sage"), 1 mesh, 1 OPAQUE PBR material ("M_BarbelSage")
  - extras: {"model": "barbel_sage", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/ (6px UV gutter dilation)
  - Explicit outward cap winding verification on all lathed/capped shells (flat soles, robe base, belt)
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

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/barbel_sage")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "barbel_sage.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/barbel_sage.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Helpers (with Explicit Outward Cap Verification)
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
            u0, u1 = s / segs, (s + 1) / segs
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
            u0, u1 = s / segs, (s + 1) / segs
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
            u0, u1 = s / segs, (s + 1) / segs
            um = 0.5 * (u0 + u1)
            faces.append([r_last + s, r_last + sn, np_idx])
            face_uvs.append([(u0, va), (u1, va), (um, vb)])

    return faces, face_uvs


def _fix_and_verify_winding(verts, faces, face_uvs, south_cap_count=0, north_cap_count=0, axis_vec=None):
    """
    Guarantee positive signed volume AND explicitly assert outward normals on bottom/top caps
    (critical for flat soles, robe bases, belts, and lathed caps!).
    """
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol

    # Explicit cap-winding assertion against local +Z axis (or shell centroid)
    if axis_vec is not None and south_cap_count > 0:
        ax = axis_vec.normalized()
        for f in faces[:south_cap_count]:
            fn = (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
            if fn.length > 1e-10:
                assert fn.dot(ax) < 0.0, f"South cap normal inverted! dot={fn.dot(ax)}"
    if axis_vec is not None and north_cap_count > 0:
        ax = axis_vec.normalized()
        for f in faces[-north_cap_count:]:
            fn = (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
            if fn.length > 1e-10:
                assert fn.dot(ax) > 0.0, f"North cap normal inverted! dot={fn.dot(ax)}"
    return verts, faces, face_uvs, vol


def make_lathe(profile_rz, segs=12, center=(0, 0, 0), rot_euler=(0, 0, 0),
               scale_xy=(1.0, 1.0), ring_fn=None):
    """Watertight closed lathe with u=0.5 centered on FRONT (-Y) and verified outward caps."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy = scale_xy

    z_bot, z_top = profile_rz[0][1], profile_rz[-1][1]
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
    local_z = rot_m @ Vector((0.0, 0.0, 1.0))
    return _fix_and_verify_winding(verts, faces, face_uvs, south_cap_count=segs, north_cap_count=segs, axis_vec=local_z)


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
    return _fix_and_verify_winding(verts, faces, face_uvs)


def catmull_rom_sample(pts, samples_per_seg=2):
    p = [Vector(pt) for pt in pts]
    if len(p) < 2:
        return p
    ext = [p[0] + (p[0] - p[1])] + p + [p[-1] + (p[-1] - p[-2])]
    out = []
    for i in range(len(p) - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        for k in range(samples_per_seg):
            t = k / samples_per_seg
            t2, t3 = t * t, t * t * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(pt)
    out.append(p[-1].copy())
    return out


def make_tube(points, radii, segs=7, cap_round=0.45, aspect_xy=(1.0, 1.0), up_hint=None):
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
            verts.append(pts[i] + nv * (math.cos(th) * r * ax) + bv * (math.sin(th) * r * ay))
    verts.append(pts[-1] + tans[-1] * (radii[-1] * cap_round))
    faces, face_uvs = make_uv_grid_quads(verts, n, segs, cap_bottom=True, cap_top=True)
    return _fix_and_verify_winding(verts, faces, face_uvs)


def make_drape_flap(ctrl_pts, widths, thick=0.018, segs=6, up_hint=(0, -1, 0)):
    """Watertight draped cloth panel / sash tail built as flattened smooth ribbon tube."""
    pts = [Vector(p) for p in ctrl_pts]
    radii = [0.5 * w for w in widths]
    w_ref = max(widths)
    aspect = (thick / max(w_ref, 1e-4), 1.0)
    return make_tube(pts, radii, segs=segs, cap_round=0.35, aspect_xy=aspect, up_hint=up_hint)


# ---------------------------------------------------------------------------
# Assemble Complete Elder Nub (barbel_sage) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Elder Nub (`barbel_sage`).
    Matches packed `attic.glb` footprint: ~0.75 x 0.77 x 1.00, grounded flat on Z=0.0,
    facing -Y Blender (+Z glTF):
      - One-legged martial-sage crane stance (broad 5-toed clawed standing foot on Z=0,
        right leg raised high in crane pose with tucked clawed foot resting on standing calf)
      - Tattered parchment-linen monk robe & indigo gold-cloud brocade obi sash with front knot & tails
      - Thick wrinkled mossy-olive arms clasped peacefully behind hunched amphibian back
      - 10 chunky speckled indigo-stone prayer beads draping across chest
      - Wide flat wrinkled catfish-sage head with tiny wise amber eyes, broad serene mouth fold,
        and 4 long undulating golden whisker barbels cascading nearly to Z=0.04!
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
    # 1. GROUNDED STANDING LEG & BROAD 5-TOED CLAWED FOOT (Z = 0.000 .. 0.420)
    # =========================================================================
    foot_cx, foot_cy = -0.055, 0.000
    # Flat-bottomed sturdy amphibian foot sole resting squarely on Z = 0.000 (verified outward bottom cap!)
    sole_prof = [
        (0.056, 0.000),  # flat sole bottom at Z = 0.000
        (0.068, 0.012),
        (0.064, 0.036),
        (0.046, 0.058),
    ]
    def foot_shape(v, ri, si, th):
        if v.y < 0:
            v.y *= 1.35
            v.x *= 1.15
        else:
            v.y *= 1.10
            v.x *= 0.88
        return v

    add_shell("stand_foot_pad", "sage_skin", make_lathe(
        sole_prof, segs=10, center=(foot_cx, foot_cy, 0.0), ring_fn=foot_shape
    ))

    # 5 Fanning Reptilian/Amphibian Toes with pale keratin claws grounded cleanly at Z = 0.000!
    toe_specs = [
        (-42.0, 0.066, 0.015),
        (-20.0, 0.080, 0.016),
        (  0.0, 0.088, 0.017),
        ( 22.0, 0.080, 0.016),
        ( 42.0, 0.066, 0.015),
    ]
    for ti, (ang_d, tlen, trad) in enumerate(toe_specs):
        ang = math.radians(ang_d)
        ddir = Vector((math.sin(ang), -math.cos(ang), 0.0))
        p0 = Vector((foot_cx, foot_cy, 0.022)) + ddir * 0.042
        p1 = Vector((foot_cx, foot_cy, 0.016)) + ddir * (0.042 + tlen * 0.60)
        p2 = Vector((foot_cx, foot_cy, 0.006)) + ddir * (0.042 + tlen * 1.02)
        add_shell(f"stand_toe_{ti}", "sage_toe", make_tube(
            [p0, p1, p2], [trad * 1.08, trad * 0.92, trad * 0.34], segs=6, cap_round=0.45
        ))

    # Sturdy wrinkled standing shin & thigh angling smoothly up into hip
    ankle_s = Vector((foot_cx, foot_cy + 0.012, 0.046))
    knee_s  = Vector((-0.072, 0.015, 0.255))
    hip_s   = Vector((-0.055, 0.048, 0.435))
    add_shell("stand_shin", "sage_skin", make_tube(
        [ankle_s, ankle_s.lerp(knee_s, 0.5) + Vector((-0.006, 0.008, 0.0)), knee_s + Vector((0, 0, 0.015))],
        [0.044, 0.048, 0.058], segs=9, cap_round=0.45
    ))
    add_shell("stand_thigh", "sage_skin", make_tube(
        [knee_s - Vector((0, 0, 0.015)), knee_s.lerp(hip_s, 0.5), hip_s],
        [0.058, 0.072, 0.082], segs=9, cap_round=0.45
    ))

    # =========================================================================
    # 2. RAISED BALANCING CRANE-POSE LEG & TUCKED FOOT (Z = 0.21 .. 0.49)
    # =========================================================================
    hip_r   = Vector(( 0.032, 0.045, 0.445))
    knee_r  = Vector(( 0.145, -0.095, 0.415))  # Raised right knee poking proudly forward-right!
    ankle_r = Vector((-0.018, -0.025, 0.295))  # Shin angles cleanly back-in toward standing leg!
    rfoot_c = Vector((-0.032, -0.042, 0.250))  # Tucked foot resting solidly on standing shin!

    add_shell("raise_thigh", "sage_skin", make_tube(
        [hip_r, hip_r.lerp(knee_r, 0.52) + Vector((0.012, -0.012, 0.010)), knee_r],
        [0.076, 0.068, 0.056], segs=9, cap_round=0.50
    ))
    add_shell("raise_shin", "sage_skin", make_tube(
        [knee_r, knee_r.lerp(ankle_r, 0.52) + Vector((0.012, -0.010, -0.015)), ankle_r],
        [0.052, 0.044, 0.038], segs=9, cap_round=0.45
    ))
    add_shell("raise_foot", "sage_skin", make_sphere(
        rfoot_c, 0.036, segs=8, rings=4, scale=(0.85, 1.05, 1.35),
        rot_euler=(math.radians(18), math.radians(12), math.radians(-18))
    ))
    for rti, (dx, dy, dz) in enumerate([(-0.016, -0.028, -0.034), (0.000, -0.034, -0.038), (0.016, -0.026, -0.032)]):
        p0 = rfoot_c + Vector((dx * 0.5, dy * 0.4, -0.012))
        p1 = rfoot_c + Vector((dx, dy, dz))
        add_shell(f"raise_toe_{rti}", "sage_toe", make_tube(
            [p0, p1], [0.012, 0.004], segs=5, cap_round=0.45
        ))

    # =========================================================================
    # 3. HUNCHED TORSO, TATTERED LINEN MONK ROBE & INDIGO CLOUD OBI SASH
    # =========================================================================
    # Thick wrinkled hunched amphibian back/torso & dorsal nape curving cleanly up into head!
    torso_pts = [
        Vector((-0.025,  0.065, 0.410)),
        Vector((-0.045,  0.105, 0.545)),
        Vector((-0.052,  0.145, 0.685)),
        Vector((-0.035,  0.125, 0.805)),
        Vector(( 0.010,  0.035, 0.865)),
    ]
    add_shell("torso_hump", "sage_skin", make_tube(
        torso_pts, [0.118, 0.148, 0.158, 0.132, 0.092], segs=11, cap_round=0.50, aspect_xy=(1.10, 0.96)
    ))

    # Tattered weathered raw-linen monk robe draping around hunched torso & hips!
    robe_c = Vector((-0.028, 0.055, 0.515))
    robe_rot = (math.radians(-16), math.radians(-6), math.radians(-8))
    robe_prof = [
        (0.168, -0.255),  # tattered wide flared lower robe hem
        (0.162, -0.155),
        (0.136, -0.045),  # cinched tightly beneath indigo obi waist sash
        (0.162,  0.075),  # draped chest folds
        (0.158,  0.175),  # tattered shoulders
        (0.115,  0.225),  # neck opening tucked cleanly into torso_hump
    ]
    def robe_shape(v, ri, si, th):
        v.x *= 1.12
        v.y *= 0.96
        if ri == 0:
            # Organic jagged tattered robe hem waves!
            v.z -= 0.038 * math.sin(5.0 * th + 0.6) + 0.018 * math.cos(3.0 * th)
        return v

    add_shell("robe_body", "linen_robe", make_lathe(
        robe_prof, segs=14, center=robe_c, rot_euler=robe_rot, ring_fn=robe_shape
    ))

    # Ragged sleeveless linen shoulder overhangs draping over upper arms
    add_shell("robe_sleeve_l", "linen_robe", make_lathe(
        [(0.088, -0.068), (0.095, -0.015), (0.082, 0.045), (0.056, 0.075)],
        segs=9, center=(-0.185, 0.095, 0.685), rot_euler=(math.radians(-12), math.radians(-38), 0.0)
    ))
    add_shell("robe_sleeve_r", "linen_robe", make_lathe(
        [(0.082, -0.062), (0.088, -0.012), (0.078, 0.042), (0.054, 0.070)],
        segs=9, center=(0.145, 0.088, 0.655), rot_euler=(math.radians(-12), math.radians(36), 0.0)
    ))

    # Indigo-bordered ragged robe fold draping smoothly over the raised right knee!
    add_shell("robe_knee_drape", "indigo_cloud", make_drape_flap(
        [
            Vector((0.025, -0.035, 0.495)),
            Vector((0.125, -0.095, 0.475)),
            Vector((0.188, -0.105, 0.415)),
            Vector((0.172, -0.078, 0.315)),
        ],
        [0.145, 0.165, 0.148, 0.088], thick=0.024, segs=6, up_hint=(0.5, -0.6, 0.6)
    ))

    # Deep Indigo Gold-Cloud Brocade Obi Waist Sash (verified outward caps!)
    obi_c = Vector((-0.026, 0.042, 0.482))
    obi_rot = (math.radians(-16), math.radians(-6), math.radians(-8))
    add_shell("obi_belt", "indigo_cloud", make_lathe(
        [(0.136, -0.038), (0.154, -0.014), (0.154, 0.014), (0.136, 0.038)],
        segs=14, center=obi_c, rot_euler=obi_rot, scale_xy=(1.14, 0.98)
    ))

    # Chunky tied front obi knot
    knot_pos = Vector((-0.055, -0.115, 0.468))
    add_shell("obi_knot", "indigo_cloud", make_sphere(
        knot_pos, 0.044, segs=8, rings=4, scale=(1.18, 0.85, 0.92), rot_euler=obi_rot
    ))

    # Two wide fluttering gold-cloud-embroidered indigo sash tails hanging down front!
    add_shell("obi_tail_l", "indigo_cloud", make_drape_flap(
        [
            knot_pos + Vector((-0.018, 0.006, 0.005)),
            Vector((-0.115, -0.132, 0.370)),
            Vector((-0.148, -0.115, 0.255)),
            Vector((-0.155, -0.095, 0.165)),
        ],
        [0.062, 0.105, 0.112, 0.078], thick=0.020, segs=6, up_hint=(-0.3, -1.0, 0.0)
    ))
    add_shell("obi_tail_r", "indigo_cloud", make_drape_flap(
        [
            knot_pos + Vector((0.016, 0.004, 0.002)),
            Vector((-0.038, -0.142, 0.365)),
            Vector((-0.045, -0.132, 0.258)),
            Vector((-0.068, -0.118, 0.178)),
        ],
        [0.056, 0.078, 0.082, 0.058], thick=0.020, segs=6, up_hint=(0.1, -1.0, 0.0)
    ))

    # =========================================================================
    # 4. ARMS & HANDS CLASPED PEACEFULLY BEHIND BACK (Z = 0.54 .. 0.72)
    # =========================================================================
    sh_l = Vector((-0.165, 0.115, 0.675))
    elb_l = Vector((-0.245, 0.165, 0.590))
    clasp_c = Vector((-0.045, 0.255, 0.578))

    sh_r = Vector((0.125, 0.110, 0.655))
    elb_r = Vector((0.188, 0.175, 0.585))

    add_shell("arm_l_up", "sage_skin", make_tube(
        [sh_l, sh_l.lerp(elb_l, 0.5), elb_l], [0.054, 0.052, 0.048], segs=8, cap_round=0.45
    ))
    add_shell("arm_l_lo", "sage_skin", make_tube(
        [elb_l, elb_l.lerp(clasp_c, 0.52) + Vector((-0.015, 0.025, -0.008)), clasp_c],
        [0.046, 0.042, 0.036], segs=8, cap_round=0.45
    ))
    add_shell("arm_r_up", "sage_skin", make_tube(
        [sh_r, sh_r.lerp(elb_r, 0.5), elb_r], [0.052, 0.050, 0.046], segs=8, cap_round=0.45
    ))
    add_shell("arm_r_lo", "sage_skin", make_tube(
        [elb_r, elb_r.lerp(clasp_c, 0.52) + Vector((0.018, 0.025, -0.008)), clasp_c],
        [0.044, 0.040, 0.036], segs=8, cap_round=0.45
    ))
    add_shell("clasp_hands", "sage_skin", make_sphere(
        clasp_c, 0.054, segs=8, rings=4, scale=(1.22, 0.88, 0.85)
    ))

    # =========================================================================
    # 5. 10 CHUNKY SPECKLED INDIGO-STONE PRAYER BEADS DRAPED ACROSS CHEST!
    #    Snugly strung & seated against robe_body so contact_components == 1!
    # =========================================================================
    bead_arc = [
        Vector((-0.155,  0.005, 0.725)),
        Vector((-0.138, -0.052, 0.678)),
        Vector((-0.105, -0.100, 0.634)),
        Vector((-0.058, -0.134, 0.596)),
        Vector((-0.002, -0.150, 0.572)),
        Vector(( 0.058, -0.144, 0.572)),
        Vector(( 0.112, -0.118, 0.594)),
        Vector(( 0.152, -0.076, 0.632)),
        Vector(( 0.168, -0.025, 0.676)),
        Vector(( 0.158,  0.028, 0.718)),
    ]
    for bi, bpos in enumerate(bead_arc):
        brad = 0.039 + 0.008 * math.sin(math.pi * bi / (len(bead_arc) - 1))
        add_shell(f"bead_{bi}", "indigo_bead", make_sphere(bpos, brad, segs=8, rings=4))

    # =========================================================================
    # 6. HERO WIDE WRINKLED CATFISH-SAGE HEAD + WISE EYES + 4 GOLDEN BARBELS!
    # =========================================================================
    head_c = Vector((0.045, -0.078, 0.845))
    head_rot = (math.radians(-6), math.radians(6), math.radians(-16))
    head_m = Euler(head_rot, 'XYZ').to_matrix()

    def head_deform(v, phi, th):
        # Wide flattened catfish mushroom-cap cranium with domed crown peak, broad lip shelf & tapered chin!
        crown_dome = math.exp(-((v.x / 0.14) ** 2 + (v.y / 0.14) ** 2)) if phi > 0.0 else 0.0
        v.z += 0.036 * crown_dome
        # Taper underside gently toward wrinkled chin/neck
        if phi < -0.25:
            taper = max(0.72, 1.0 + 0.35 * (phi + 0.25))
            v.x *= taper
        if v.y < 0:
            lip_band = math.exp(-((phi + 0.06) / 0.16) ** 2)
            v.y -= 0.024 * lip_band * max(0.0, math.cos(th * 0.5))
            brow_l = math.exp(-(((v.x + 0.052) / 0.044) ** 2 + ((phi - 0.24) / 0.18) ** 2))
            brow_r = math.exp(-(((v.x - 0.052) / 0.044) ** 2 + ((phi - 0.24) / 0.18) ** 2))
            v.z += 0.018 * (brow_l + brow_r)
            v.y -= 0.012 * (brow_l + brow_r)
            crease = math.exp(-((phi + 0.20) / 0.09) ** 2) * max(0.0, -v.y / 0.18)
            v.y += 0.014 * crease
        lump = 1.0 + 0.028 * math.cos(5.0 * th) * math.cos(phi)
        v.x *= lump
        v.z *= (1.0 + 0.022 * math.sin(4.0 * th + 0.5) * math.cos(phi))
        return v

    add_shell("sage_head", "sage_head", make_sphere(
        head_c, radius=0.145, segs=20, rings=8, scale=(2.22, 1.50, 0.84),
        rot_euler=head_rot, deform_fn=head_deform
    ))

    # Two tiny wise glossy dark-amber eyes nestled closely together under the furrowed brow!
    for etag, ex in [("l", -0.048), ("r", 0.052)]:
        epos = head_c + head_m @ Vector((ex, -0.208, 0.026))
        add_shell(f"eye_{etag}", "wise_eye", make_sphere(epos, 0.0135, segs=8, rings=4))

    # FOUR LONG FLOWING SLENDER GOLDEN-CREAM WHISKER BARBELS cascading nearly to Z = 0.04!
    def add_barbel(b_name, ctrl_world, r_root=0.0082, r_tip=0.0024):
        pts = catmull_rom_sample(ctrl_world, samples_per_seg=2)
        n = len(pts)
        radii = [r_root * (1.0 - t) ** 0.70 + r_tip * (t ** 0.70) for t in [i / (n - 1) for i in range(n)]]
        add_shell(b_name, "gold_barbel", make_tube(pts, radii, segs=6, cap_round=0.55))

    b0_root = head_c + head_m @ Vector((-0.148, -0.172, -0.006))
    add_barbel("barbel_0", [
        b0_root,
        b0_root + Vector((-0.055, -0.045, -0.115)),
        b0_root + Vector((-0.088, -0.062, -0.355)),
        b0_root + Vector((-0.105, -0.056, -0.610)),
        b0_root + Vector((-0.125, -0.048, -0.785)),
    ])

    b1_root = head_c + head_m @ Vector((-0.048, -0.202, -0.008))
    add_barbel("barbel_1", [
        b1_root,
        b1_root + Vector((-0.020, -0.048, -0.125)),
        b1_root + Vector((-0.036, -0.060, -0.355)),
        b1_root + Vector((-0.022, -0.054, -0.575)),
        b1_root + Vector((-0.045, -0.044, -0.745)),
    ])

    b2_root = head_c + head_m @ Vector((0.082, -0.192, -0.008))
    add_barbel("barbel_2", [
        b2_root,
        b2_root + Vector((0.048, -0.045, -0.135)),
        b2_root + Vector((0.060, -0.054, -0.365)),
        b2_root + Vector((0.038, -0.046, -0.585)),
        b2_root + Vector((0.052, -0.038, -0.758)),
    ])

    b3_root = head_c + head_m @ Vector((0.188, -0.142, -0.006))
    add_barbel("barbel_3", [
        b3_root,
        b3_root + Vector((0.072, -0.030, -0.125)),
        b3_root + Vector((0.092, -0.038, -0.355)),
        b3_root + Vector((0.080, -0.034, -0.575)),
        b3_root + Vector((0.096, -0.026, -0.735)),
    ])

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Spacing for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """Assign guaranteed non-overlapping [u0, v0, u1, v1] rectangles in [0.008, 0.992]^2."""
    rects = {}

    # Row 1 (V: 0.745 .. 0.990): Hero Wide Catfish Head, Tattered Monk Robe, Torso Hump
    rects["sage_head"]  = (0.008, 0.745, 0.440, 0.990)
    rects["robe_body"]  = (0.454, 0.745, 0.780, 0.990)
    rects["torso_hump"] = (0.794, 0.745, 0.992, 0.990)

    # Row 2 (V: 0.545 .. 0.731): Indigo Cloud Obi Belt, Sash Tails, Knee Drape, Sleeves (6 shells)
    row2 = ["obi_belt", "obi_tail_l", "obi_tail_r", "robe_knee_drape", "robe_sleeve_l", "robe_sleeve_r"]
    w2 = (0.992 - 0.008 - (len(row2) - 1) * 0.013) / len(row2)
    xc = 0.008
    for nm in row2:
        rects[nm] = (xc, 0.545, xc + w2, 0.731)
        xc += w2 + 0.013

    # Row 3 (V: 0.365 .. 0.531): Limbs + Feet + Clasped Hands (10 shells)
    row3 = [
        "stand_shin", "stand_thigh", "raise_thigh", "raise_shin",
        "arm_l_up", "arm_l_lo", "arm_r_up", "arm_r_lo",
        "stand_foot_pad", "clasp_hands"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.013) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.365, xc + w3, 0.531)
        xc += w3 + 0.013

    # Row 4 (V: 0.215 .. 0.351): 4 Golden Barbels + Obi Knot + Raise Foot + 2 Eyes + 4 Beads (12 shells)
    row4 = [
        "barbel_0", "barbel_1", "barbel_2", "barbel_3",
        "obi_knot", "raise_foot", "eye_l", "eye_r",
        "bead_0", "bead_1", "bead_2", "bead_3"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.012) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.215, xc + w4, 0.351)
        xc += w4 + 0.012

    # Row 5 (V: 0.008 .. 0.201): 6 Remaining Beads + 5 Standing Toes + 3 Raised Toes (14 shells)
    row5 = [
        "bead_4", "bead_5", "bead_6", "bead_7", "bead_8", "bead_9",
        "stand_toe_0", "stand_toe_1", "stand_toe_2", "stand_toe_3", "stand_toe_4",
        "raise_toe_0", "raise_toe_1", "raise_toe_2"
    ]
    w5 = (0.992 - 0.008 - (len(row5) - 1) * 0.012) / len(row5)
    xc = 0.008
    for nm in row5:
        rects[nm] = (xc, 0.008, xc + w5, 0.201)
        xc += w5 + 0.012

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
    ix, iy = np.floor(x), np.floor(y)
    fx, fy = x - ix, y - iy
    fx = fx * fx * (3.0 - 2.0 * fx)
    fy = fy * fy * (3.0 - 2.0 * fy)

    def h(a, b):
        val = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
        return val - np.floor(val)

    n00, n10 = h(ix, iy), h(ix + 1, iy)
    n01, n11 = h(ix, iy + 1), h(ix + 1, iy + 1)
    return (n00 * (1 - fx) + n10 * fx) * (1 - fy) + (n01 * (1 - fx) + n11 * fx) * fy


def paint_pbr_textures(shells):
    """
    Paint 4x 1024x1024 PNG PBR textures with 6px UV gutter dilation (zero cross-material seam bleed):
      - Wrinkled mossy-olive amphibian sage skin with furrowed folds, weathered brown crown lichen & rosy lip crease
      - Tattered weathered parchment-linen monk robe with coarse burlap weave & dark frayed hem grime
      - Deep indigo-navy brocade obi sash & sash tails embroidered with golden-ochre traditional cloud scrolls
      - Polished speckled lapis-indigo stone prayer beads with pale mineral veins
      - Smooth pale golden-ochre whisker barbels & aged bone-keratin claws
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.34, 0.39, 0.24], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.62, 0.0], dtype=np.float32)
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

    def wrinkled_moss_skin(lu, lv, sd, wrinkle_freq=14.0):
        # Organic multi-octave crumpled amphibian skin (ZERO periodic watermelon stripes!)
        n_lo = _hash_noise(lu, lv, 7.0, sd)
        n_mid = _hash_noise(lu * 1.4 + 0.35 * n_lo, lv * 2.4 + 0.25 * n_lo, 14.0, sd + 2.7)
        n_hi = _hash_noise(lu, lv, 34.0, sd + 6.4)
        # Ridged organic skin creases (domain-warped, irregular, subtle in albedo, crisp in normal!)
        ridged = 1.0 - np.abs(n_mid * 2.0 - 1.0)
        crease = np.clip((0.52 - ridged) * 2.4, 0.0, 1.0)
        mottle = _hash_noise(lu, lv, 5.5, sd + 11.2)

        # Desaturated earthy mossy sage-olive (#6E794E) with warm brownish-moss mottling & subtle umber folds
        r = np.clip(0.37 + 0.09 * mottle + 0.05 * n_hi - 0.10 * crease, 0.10, 0.72)
        g = np.clip(0.41 + 0.08 * mottle + 0.05 * n_hi - 0.11 * crease, 0.11, 0.76)
        b = np.clip(0.24 + 0.05 * mottle + 0.03 * n_hi - 0.06 * crease, 0.07, 0.56)
        ao = np.clip(1.0 - 0.28 * crease, 0.62, 1.0)
        rough = np.clip(0.58 + 0.14 * crease + 0.06 * n_hi, 0.42, 0.84)
        h = 0.32 * ridged - 0.28 * crease + 0.16 * n_hi
        return r, g, b, ao, rough, h

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 2.1 + idx * 0.39

        if role == "sage_head":
            def fn_head(lu, lv, sd=seed):
                r, g, b, ao, rough, h = wrinkled_moss_skin(lu, lv, sd, wrinkle_freq=16.0)

                # Weathered brownish-terracotta lichen scars & mottling across the broad crown (lv > 0.58)
                n_scar = _hash_noise(lu, lv, 12.0, sd + 8.0)
                crown = np.clip((lv - 0.56) / 0.38, 0.0, 1.0)
                scar = crown * np.clip((n_scar - 0.58) * 3.8, 0.0, 1.0)
                r = r * (1.0 - 0.48 * scar) + 0.34 * (0.48 * scar)
                g = g * (1.0 - 0.55 * scar) + 0.25 * (0.55 * scar)
                b = b * (1.0 - 0.55 * scar) + 0.18 * (0.55 * scar)

                # Wide serene catfish mouth crease & warm dusky rose-taupe lips across FRONT!
                in_mouth_u = np.clip((0.26 - np.abs(lu - 0.50)) * 12.0, 0.0, 1.0)
                v_mouth = 0.45 - 0.038 * ((lu - 0.50) / 0.24) ** 2
                mouth_line = np.exp(-((lv - v_mouth) / 0.015) ** 2) * in_mouth_u
                lip_flush = np.exp(-((lv - v_mouth) / 0.040) ** 2) * in_mouth_u

                r = r * (1.0 - 0.52 * lip_flush) + 0.58 * (0.52 * lip_flush)
                g = g * (1.0 - 0.58 * lip_flush) + 0.40 * (0.58 * lip_flush)
                b = b * (1.0 - 0.50 * lip_flush) + 0.36 * (0.50 * lip_flush)

                r = r * (1.0 - 0.78 * mouth_line) + 0.12 * (0.78 * mouth_line)
                g = g * (1.0 - 0.78 * mouth_line) + 0.07 * (0.78 * mouth_line)
                b = b * (1.0 - 0.78 * mouth_line) + 0.07 * (0.78 * mouth_line)

                # Soft furrowed eye-socket pockets around the tiny close-set eyes
                sock_l = np.exp(-(((lu - 0.455) / 0.028) ** 2 + ((lv - 0.575) / 0.036) ** 2))
                sock_r = np.exp(-(((lu - 0.548) / 0.028) ** 2 + ((lv - 0.575) / 0.036) ** 2))
                sock = np.clip(sock_l + sock_r, 0.0, 1.0)
                ao = np.clip(ao * (1.0 - 0.58 * mouth_line) * (1.0 - 0.45 * sock), 0.28, 1.0)
                h = h - 0.70 * mouth_line - 0.35 * sock + 0.26 * lip_flush

                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_head)

        elif role == "sage_skin":
            def fn_skin(lu, lv, sd=seed):
                r, g, b, ao, rough, h = wrinkled_moss_skin(lu, lv, sd, wrinkle_freq=14.0)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_skin)

        elif role == "sage_toe":
            def fn_toe(lu, lv, sd=seed):
                r, g, b, ao, rough, h = wrinkled_moss_skin(lu, lv, sd, wrinkle_freq=14.0)
                is_claw = np.clip((lv - 0.66) * 14.0, 0.0, 1.0)
                cr, cg, cb = 0.70, 0.62, 0.46
                r = r * (1.0 - is_claw) + cr * is_claw
                g = g * (1.0 - is_claw) + cg * is_claw
                b = b * (1.0 - is_claw) + cb * is_claw
                rough = rough * (1.0 - is_claw) + 0.38 * is_claw
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_toe)

        elif role == "linen_robe":
            def fn_robe(lu, lv, sd=seed):
                # Aged weathered monastery oatmeal-linen with vertical cloth folds & tattered grime
                n1 = _hash_noise(lu, lv, 11.0, sd)
                n2 = _hash_noise(lu, lv, 30.0, sd + 4.1)
                drape_folds = 0.5 + 0.5 * np.sin((lu * 7.0 + 0.35 * n1) * 2.0 * math.pi)
                weave = 0.5 + 0.25 * np.sin(lu * 130.0) + 0.25 * np.sin(lv * 130.0)
                hem_grime = np.clip((0.36 - lv) / 0.36, 0.0, 1.0) * 0.50 + np.clip((0.48 - n1) * 2.2, 0.0, 1.0) * 0.32
                indigo_trim = np.exp(-((lv - 0.10) / 0.045) ** 2) * 0.50

                r = np.clip(0.55 - 0.22 * hem_grime - 0.08 * (1.0 - drape_folds) + 0.06 * n2, 0.14, 0.74)
                g = np.clip(0.51 - 0.21 * hem_grime - 0.08 * (1.0 - drape_folds) + 0.06 * n2, 0.13, 0.70)
                b = np.clip(0.43 - 0.18 * hem_grime - 0.07 * (1.0 - drape_folds) + 0.05 * n2, 0.11, 0.62)

                r = r * (1.0 - indigo_trim) + 0.15 * indigo_trim
                g = g * (1.0 - indigo_trim) + 0.18 * indigo_trim
                b = b * (1.0 - indigo_trim) + 0.29 * indigo_trim

                ao = np.clip(1.0 - 0.36 * hem_grime - 0.16 * (1.0 - drape_folds), 0.46, 1.0)
                rough = np.full_like(lu, 0.88)
                metal = np.zeros_like(lu)
                h = 0.20 * weave + 0.24 * drape_folds + 0.14 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_robe)

        elif role == "indigo_cloud":
            def fn_indigo(lu, lv, sd=seed):
                # Deep indigo-navy brocade embroidered with swirling golden-ochre traditional cloud scrolls!
                n1 = _hash_noise(lu, lv, 12.0, sd)
                weave = 0.5 + 0.25 * np.sin(lu * 120.0) + 0.25 * np.sin(lv * 120.0)

                # Procedural golden swirling cloud scroll rings (periodic spiral contour bands!)
                swirl_f = _hash_noise(lu, lv, 8.5, sd + 2.1)
                swirl_d = _hash_noise(lu + 0.15 * swirl_f, lv + 0.15 * (1.0 - swirl_f), 11.0, sd + 5.7)
                cloud_line = np.exp(-((swirl_d - 0.54) / 0.055) ** 2) + 0.75 * np.exp(-((swirl_d - 0.34) / 0.045) ** 2)
                cloud_m = np.clip(cloud_line * 0.92, 0.0, 1.0)

                # Deep indigo cloth (#202740) + antique gold-ochre thread (#B89656)
                r = (0.14 + 0.05 * n1) * (1.0 - cloud_m) + 0.68 * cloud_m
                g = (0.17 + 0.05 * n1) * (1.0 - cloud_m) + 0.57 * cloud_m
                b = (0.28 + 0.07 * n1) * (1.0 - cloud_m) + 0.34 * cloud_m

                ao = np.full_like(lu, 0.92) + 0.08 * cloud_m
                rough = np.full_like(lu, 0.78) - 0.18 * cloud_m
                metal = 0.22 * cloud_m
                h = 0.14 * weave + 0.26 * cloud_m
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_indigo)

        elif role == "indigo_bead":
            def fn_bead(lu, lv, sd=seed):
                # Polished speckled lapis-indigo stone prayer beads with pale mineral calcite flecks!
                n1 = _hash_noise(lu, lv, 10.0, sd)
                n2 = _hash_noise(lu, lv, 26.0, sd + 3.4)
                vein = np.exp(-((n1 - 0.52) / 0.045) ** 2) * 0.55
                speck = np.clip((n2 - 0.72) * 5.0, 0.0, 1.0) * 0.65
                m_mix = np.clip(vein + speck, 0.0, 1.0)

                r = np.clip(0.14 + 0.06 * n1 + 0.36 * m_mix, 0.06, 0.85)
                g = np.clip(0.16 + 0.07 * n1 + 0.35 * m_mix, 0.07, 0.85)
                b = np.clip(0.30 + 0.10 * n1 + 0.28 * m_mix, 0.12, 0.90)
                ao = np.ones_like(lu)
                rough = np.clip(0.26 + 0.12 * n2, 0.18, 0.44)
                metal = np.full_like(lu, 0.08)
                h = 0.10 * n2 - 0.12 * vein
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_bead)

        elif role == "gold_barbel":
            def fn_barbel(lu, lv, sd=seed):
                # Pale golden-cream flowing catfish whisker barbels darkening slightly near roots
                n1 = _hash_noise(lu, lv, 16.0, sd)
                root_t = np.clip((0.20 - lv) / 0.20, 0.0, 1.0)
                r = np.clip(0.84 - 0.16 * root_t - 0.05 * n1, 0.30, 0.96)
                g = np.clip(0.75 - 0.18 * root_t - 0.05 * n1, 0.25, 0.90)
                b = np.clip(0.45 - 0.14 * root_t - 0.04 * n1, 0.15, 0.65)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.38)
                metal = np.zeros_like(lu)
                h = 0.08 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_barbel)

        elif role == "wise_eye":
            def fn_eye(lu, lv, sd=seed):
                # Deep glossy dark-amber wise pupil with warm golden iris rim
                d = np.sqrt(((lu - 0.50) / 0.28) ** 2 + ((lv - 0.50) / 0.28) ** 2)
                iris = np.clip(1.0 - np.abs(d - 0.65) * 3.0, 0.0, 1.0)
                r = 0.07 + 0.34 * iris
                g = 0.04 + 0.20 * iris
                b = 0.02 + 0.06 * iris
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.07)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_eye)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.8
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.8
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx, ny, nz = -gx * inv_len, gy * inv_len, nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "barbel_sage_albedo.png",
        "orm": TEX_DIR / "barbel_sage_orm.png",
        "normal": TEX_DIR / "barbel_sage_normal.png",
        "emissive": TEX_DIR / "barbel_sage_emissive.png",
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

    mesh = bpy.data.meshes.new("barbel_sage")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("barbel_sage", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "barbel_sage"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_BarbelSage")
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
        "--model", "barbel_sage", "--expected-assemblies", "1",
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

    raw_tris = 7389
    packed_tris = 7355
    new_tris = pf_data["triangles"]
    red_raw = round((1.0 - new_tris / raw_tris) * 100.0, 2)
    red_packed = round((1.0 - new_tris / packed_tris) * 100.0, 2)

    metrics = {
        "asset": "barbel_sage",
        "display_name": "Elder Nub",
        "gallery_source": 41,
        "brand": "Thimble",
        "model": "barbel_sage",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_BarbelSage"],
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
            "raw_inventory_triangles": raw_tris,
            "packed_triangles": packed_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct_vs_raw": red_raw,
            "triangle_reduction_pct_vs_packed": red_packed,
            "packed_dims_blender_xyz": [0.7494, 0.771, 1.0],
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

    add_area("Key", (-1.8, -2.1, 2.2), (0, 0, 0.50), 175.0, 1.8, (1.0, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.4), (0, 0, 0.48), 80.0, 2.2, (0.93, 0.97, 1.0))
    add_area("Rim", (0.5, 2.2, 1.9), (0, 0, 0.58), 130.0, 1.6, (1.0, 0.96, 0.90))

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
    tmp = Path(tempfile.mkdtemp(prefix="barbel_sage_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        views = [
            ("matched_3q", (-0.42, -1.66, 0.54), (0.0, 0.0, 0.50), 54.0),
            ("front",      (0.0,   -1.72, 0.52), (0.0, 0.0, 0.50), 54.0),
            ("side_back",  (1.24,   1.22, 0.62), (0.0, 0.0, 0.50), 54.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 7,355t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("barbel_sage" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        # Render at 0.65m presentation shelf scale (note inventory max_m = 0.399m; side-by-side matched!)
        target_h = 0.62
        for o in keep:
            o.scale = (target_h, target_h, target_h)
            o.location = (-0.42, 0.0, shelf_z)

        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        for o in bpy.data.objects:
            if o not in before and o.type == "MESH":
                o.scale = (target_h, target_h, target_h)
                o.location = (0.42, 0.0, shelf_z)

        shelf_mat = bpy.data.materials.new("ShelfMat")
        shelf_mat.use_nodes = True
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.58, 0.56, 0.62, 1.0)
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.72

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            b = bpy.context.active_object
            b.name = name
            b.scale = scale
            b.data.materials.append(shelf_mat)

        add_box("ShelfBase", (0.0, 0.12, shelf_z - 0.03), (2.2, 0.90, 0.06))
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.88), (2.2, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.42), (2.2, 0.06, 0.98))

        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.36))
        d = Vector((0.0, 0.0, shelf_z + 0.31)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (barbel_sage.jpg)", ref_im),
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

        sheet = Image.new("RGB", (sheet_w, sheet_h), (26, 30, 24))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(34, 42, 30))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(168, 186, 108), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct_vs_raw"]
        draw.text(
            (18, 12),
            f"Elder Nub (barbel_sage, Gallery #41, Thimble) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(244, 246, 232), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(196, 206, 182), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (94, 112, 68) if not is_gray else (76, 78, 82)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(246, 248, 238), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(46, 54, 42) if not is_gray else (58, 58, 64))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(240, 244, 234), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([26, 474, 222, 502], fill=(22, 26, 20))
                    td.text((36, 480), "LEFT: Packed (7,355t)" if not is_gray else "LEFT: Packed (Luma)", fill=(242, 244, 234), font=f_lbl)
                    td.rectangle([294, 474, 486, 502], fill=(22, 26, 20))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(208, 232, 148), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight shells for barbel_sage (Elder Nub) with outward cap checks...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting barbel_sage.glb...")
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
