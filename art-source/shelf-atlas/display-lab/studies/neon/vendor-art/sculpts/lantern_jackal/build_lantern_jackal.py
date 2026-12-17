#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   lantern_jackal (Lurklimb)
  Source:  Gallery #39 (Rally / Adventure Club, scenery/station.glb, 3,178 packed / 3,250 inventory tris)
  Output:  lantern_jackal.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("lantern_jackal"), 1 mesh, 1 OPAQUE PBR material ("M_LanternJackal")
  - extras: {"model": "lantern_jackal", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_jackal")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "lantern_jackal.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lantern_jackal.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Primitives
# ---------------------------------------------------------------------------

def make_uv_grid_quads(verts, rings, segs, cap_bottom=True, cap_top=True):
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


def make_lathe(profile_rz, segs=10, center=(0, 0, 0), rot_euler=(0, 0, 0),
               scale_xy=(1.0, 1.0), ring_fn=None):
    """Watertight closed lathe with u=0.5 aligned to FRONT (-Y)."""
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
    return _fix_winding(verts, faces, face_uvs)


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
    return _fix_winding(verts, faces, face_uvs)


def make_wedge_plate(p_base, p_tip, w_base, w_tip, thick, up_hint=(0, 0, 1)):
    """Watertight angular pointed leaf/ear/tatter flap built as flat 4-ring 6-seg tube."""
    pb = Vector(p_base)
    pt = Vector(p_tip)
    mid1 = pb.lerp(pt, 0.35)
    mid2 = pb.lerp(pt, 0.72)
    pts = [pb, mid1, mid2, pt]
    w_m1 = w_base * 0.92 + w_tip * 0.08
    w_m2 = w_base * 0.45 + w_tip * 0.55
    radii = [w_base * 0.5, w_m1 * 0.5, w_m2 * 0.5, max(w_tip * 0.5, 0.004)]
    aspect = (thick / max(w_base, 1e-4), 1.0)
    return make_tube(pts, radii, segs=6, cap_round=0.4, aspect_xy=aspect, up_hint=up_hint)


# ---------------------------------------------------------------------------
# Assemble Complete Lurklimb (lantern_jackal) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Lurklimb (`lantern_jackal`).
    Matches packed `station.glb` footprint: ~0.88 x 0.58 x 1.00, grounded flat on Z=0.0,
    facing -Y Blender (+Z glTF), sleek angular crouching jackal silhouette with giant
    arching hooked lantern tail hovering over the pointed grinning snout!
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
    # 1. HUNCHED TORSO, TATTERED BURLAP TUNIC, BELT, BANDOLIER & 3 FLASKS
    # =========================================================================
    # Lean crouched torso spine sloping forward-up toward right-front (-Y / +X)
    pelvis_c = Vector((-0.075, 0.075, 0.395))
    chest_c  = Vector(( 0.020, -0.025, 0.545))
    sh_base  = Vector(( 0.045, -0.045, 0.585))

    add_shell("torso_body", "jackal_coat", make_tube(
        [pelvis_c - Vector((0.02, 0.02, 0.02)), pelvis_c.lerp(chest_c, 0.5), chest_c, sh_base],
        [0.068, 0.076, 0.088, 0.068], segs=9, cap_round=0.45, aspect_xy=(1.05, 0.88)
    ))

    # Lean tattered sand-burlap scavenger tunic hugging the crouched torso
    tunic_c = Vector((-0.025, 0.022, 0.450))
    tunic_rot = (math.radians(-30), math.radians(14), math.radians(-18))
    tunic_prof = [
        (0.084, -0.135),
        (0.088, -0.062),
        (0.072,  0.000),  # cinched tightly at waist belt
        (0.082,  0.072),
        (0.066,  0.140),
    ]
    def tunic_shape(v, ri, si, th):
        v.x *= 1.04
        v.y *= 0.86
        if ri == 0:
            v.z -= 0.032 * math.sin(4.0 * th + 0.5)
        return v

    add_shell("tunic_drape", "burlap_tunic", make_lathe(
        tunic_prof, segs=10, center=tunic_c, rot_euler=tunic_rot, ring_fn=tunic_shape
    ))

    # 3 Hanging Jagged Burlap Tatter Flaps draping cleanly between the crouched legs!
    add_shell("tatter_front", "burlap_tunic", make_wedge_plate(
        (-0.038, -0.015, 0.370), (-0.048, -0.048, 0.175), 0.088, 0.012, 0.016, up_hint=(0, -1, 0)
    ))
    add_shell("tatter_left", "burlap_tunic", make_wedge_plate(
        (-0.112, 0.038, 0.395), (-0.205, 0.012, 0.275), 0.078, 0.012, 0.016, up_hint=(-1, -0.4, 0)
    ))
    add_shell("tatter_back", "burlap_tunic", make_wedge_plate(
        (-0.068, 0.092, 0.382), (-0.090, 0.135, 0.220), 0.080, 0.012, 0.016, up_hint=(0, 1, 0)
    ))

    # Dark Weathered Leather Waist Belt cinching the tunic
    belt_c = Vector((-0.032, 0.026, 0.422))
    add_shell("waist_belt", "leather_dark", make_lathe(
        [(0.078, -0.017), (0.086, 0.000), (0.078, 0.017)],
        segs=10, center=belt_c, rot_euler=(math.radians(-26), math.radians(14), math.radians(-18)),
        scale_xy=(1.06, 0.90)
    ))

    # Diagonal Dark Leather Bandolier Strap crossing the chest & holding 3 stoneware flasks!
    strap_pts = [
        Vector((-0.028,  0.036, 0.610)),
        Vector((-0.015, -0.052, 0.588)),
        Vector(( 0.024, -0.092, 0.502)),
        Vector(( 0.070, -0.080, 0.420)),
        Vector(( 0.052,  0.022, 0.402)),
    ]
    add_shell("chest_strap", "leather_dark", make_tube(
        strap_pts, [0.015, 0.017, 0.017, 0.017, 0.014], segs=6, cap_round=0.35, aspect_xy=(1.2, 0.55)
    ))

    # 3 Hanging Bulbous Glazed Stoneware Flasks slung neatly along the diagonal chest bandolier!
    jug_prof = [
        (0.020, -0.046),
        (0.038, -0.028),
        (0.036, -0.004),
        (0.020,  0.020),
        (0.023,  0.036),
        (0.016,  0.042),
    ]
    jug_specs = [
        ("jug_0", (-0.010, -0.082, 0.512), (12, 8, -10), 1.00),
        ("jug_1", ( 0.032, -0.108, 0.448), (16, 12, -16), 0.94),
        ("jug_2", ( 0.074, -0.098, 0.402), (14, 16, -22), 0.84),
    ]
    for jnm, jpos, jrot, jsc in jug_specs:
        p_sc = [(r * jsc, z * jsc) for r, z in jug_prof]
        add_shell(jnm, "potion_jug", make_lathe(
            p_sc, segs=8, center=jpos, rot_euler=tuple(math.radians(a) for a in jrot)
        ))

    # =========================================================================
    # 2. NECK, ANGULAR POINTED JACKAL SNOUT, SWEPT-BACK EARS & TOOTHY GRIN
    # =========================================================================
    neck_p0 = Vector((0.024, -0.032, 0.562))
    neck_p1 = Vector((0.072, -0.078, 0.658))
    add_shell("neck", "jackal_coat", make_tube(
        [neck_p0, neck_p0.lerp(neck_p1, 0.5), neck_p1],
        [0.054, 0.042, 0.044], segs=7, cap_round=0.45
    ))

    # Pointed wedge jackal skull & elongated snout projecting forward-right (+X / -Y) with downward dip!
    # Positive X rotation pitches -Y nose DOWNWARD; positive Z yaw turns -Y toward +X (viewer right)!
    head_orig = Vector((0.052, -0.076, 0.676))
    head_rot = (math.radians(14), math.radians(4), math.radians(54))
    head_m = Euler(head_rot, 'XYZ').to_matrix()

    snout_pts_loc = [
        Vector((0.0,  0.052,  0.012)),  # occiput back of skull
        Vector((0.0,  0.000,  0.022)),  # brow / cranium
        Vector((0.0, -0.095,  0.016)),  # sleek muzzle bridge
        Vector((0.0, -0.190,  0.010)),  # long pointed snout
        Vector((0.0, -0.232,  0.004)),  # sharp dark nose tip!
    ]
    snout_pts = [head_orig + head_m @ p for p in snout_pts_loc]
    add_shell("head_snout", "jackal_head", make_tube(
        snout_pts, [0.044, 0.054, 0.040, 0.026, 0.015],
        segs=8, cap_round=0.45, aspect_xy=(0.76, 1.06), up_hint=(0, 0, 1)
    ))

    # Lower jaw mandible angled slightly open in a sly wide jackal grin!
    jaw_pts_loc = [
        Vector((0.0,  0.010, -0.022)),
        Vector((0.0, -0.088, -0.046)),
        Vector((0.0, -0.182, -0.056)),
    ]
    jaw_pts = [head_orig + head_m @ p for p in jaw_pts_loc]
    add_shell("lower_jaw", "jackal_coat", make_tube(
        jaw_pts, [0.030, 0.024, 0.013], segs=6, cap_round=0.4, aspect_xy=(0.82, 0.68), up_hint=(0, 0, 1)
    ))

    # Recessed dark grinning mouth strip inside the open jaw
    mouth_pts_loc = [
        Vector((0.0, -0.025, -0.014)),
        Vector((0.0, -0.115, -0.024)),
        Vector((0.0, -0.182, -0.026)),
    ]
    mouth_pts = [head_orig + head_m @ p for p in mouth_pts_loc]
    add_shell("mouth_inner", "mouth_dark", make_tube(
        mouth_pts, [0.022, 0.020, 0.011], segs=6, cap_round=0.35, aspect_xy=(0.86, 0.62), up_hint=(0, 0, 1)
    ))

    # 6 Sharp Cream-Bone Triangular Teeth lining both sides of the sly grin!
    for s_tag, sx in [("l", -1.0), ("r", 1.0)]:
        for ti, (ty, tz_top, tz_bot, tw) in enumerate([
            (-0.074, -0.012, -0.042, 0.0072),
            (-0.122, -0.016, -0.048, 0.0080),
            (-0.168, -0.018, -0.050, 0.0085),
        ]):
            if ti % 2 == 0:
                p_b = head_orig + head_m @ Vector((sx * 0.019, ty, tz_top + 0.010))
                p_t = head_orig + head_m @ Vector((sx * 0.021, ty, tz_bot + 0.005))
            else:
                p_b = head_orig + head_m @ Vector((sx * 0.018, ty, tz_bot - 0.008))
                p_t = head_orig + head_m @ Vector((sx * 0.020, ty, tz_top - 0.002))
            add_shell(f"tooth_{s_tag}_{ti}", "bone_claw", make_tube(
                [p_b, p_t], [tw, tw * 0.24], segs=5, cap_round=0.45
            ))

    # Two Long Swept-Back Angular Jackal Ears flaring dramatically back-left behind the head!
    ear_l_pts = [
        head_orig + head_m @ Vector((-0.024, 0.018, 0.032)),
        head_orig + head_m @ Vector((-0.058, 0.115, 0.068)),
        head_orig + head_m @ Vector((-0.095, 0.210, 0.062)),
    ]
    add_shell("ear_l", "jackal_ear", make_tube(
        ear_l_pts, [0.032, 0.028, 0.005], segs=6, cap_round=0.45, aspect_xy=(0.42, 1.35), up_hint=(0, 0, 1)
    ))

    ear_r_pts = [
        head_orig + head_m @ Vector((0.024, 0.020, 0.036)),
        head_orig + head_m @ Vector((0.046, 0.120, 0.078)),
        head_orig + head_m @ Vector((0.072, 0.215, 0.076)),
    ]
    add_shell("ear_r", "jackal_ear", make_tube(
        ear_r_pts, [0.032, 0.028, 0.005], segs=6, cap_round=0.45, aspect_xy=(0.42, 1.35), up_hint=(0, 0, 1)
    ))

    # =========================================================================
    # 3. HERO FEATURE: GIANT ARCHING HOOKED TAIL + COLLAR + GLOWING LANTERN BULB!
    # =========================================================================
    tail_ctrl = [
        Vector((-0.088,  0.105, 0.405)),
        Vector((-0.268,  0.175, 0.485)),
        Vector((-0.348,  0.185, 0.688)),
        Vector((-0.275,  0.115, 0.898)),
        Vector((-0.095,  0.010, 0.970)),
        Vector(( 0.052, -0.075, 0.922)),
    ]
    tail_pts = catmull_rom_sample(tail_ctrl, samples_per_seg=2)
    n_t = len(tail_pts)
    tail_r = []
    for i in range(n_t):
        t = i / (n_t - 1)
        r = 0.044 * (1.0 - 0.58 * t) + 0.006 * math.sin(math.pi * t)
        tail_r.append(r)
    add_shell("tail_arch", "jackal_coat", make_tube(tail_pts, tail_r, segs=7, cap_round=0.45))

    tip_p = tail_pts[-1]
    bulb_dir = Vector((0.46, -0.32, -0.83)).normalized()
    bulb_quat = bulb_dir.to_track_quat("-Z", "Y")
    bulb_rot = bulb_quat.to_euler("XYZ")

    collar_c = tip_p + bulb_dir * 0.012
    add_shell("tail_collar", "tail_collar", make_lathe(
        [(0.022, -0.016), (0.032, 0.000), (0.026, 0.016)],
        segs=9, center=collar_c, rot_euler=bulb_rot
    ))

    # Sharper faceted diamond/teardrop glowing lantern bulb dangling above the snout!
    bulb_c = tip_p + bulb_dir * 0.092
    bulb_prof = [
        (0.005, -0.092),  # sharp luminous amber-cream lantern point!
        (0.034, -0.056),
        (0.056, -0.012),  # widest glowing faceted lantern belly
        (0.048,  0.038),  # dappled slate-indigo upper calyx
        (0.024,  0.078),  # anchored inside tail_collar
    ]
    add_shell("tail_lantern", "tail_lantern", make_lathe(
        bulb_prof, segs=8, center=bulb_c, rot_euler=bulb_rot, scale_xy=(0.94, 1.06)
    ))

    # =========================================================================
    # 4. WIDE-PLANTED LANKY FOREARMS & SPLAYED 3-CLAWED HANDS (Z_min = 0.000)
    # =========================================================================
    def add_clawed_paw(prefix, px, py, yaw_deg, claw_spread_deg, claw_len, paw_r):
        """Grounded palm/foot pad + 3 splayed articulated digits ending in sharp bone claws on Z=0."""
        yaw = math.radians(yaw_deg)
        ym = Euler((0, 0, yaw), 'XYZ').to_matrix()
        # Grounded palm/foot pad touching Z = 0.000 cleanly
        pad_c = Vector((px, py, paw_r * 0.52))
        add_shell(f"{prefix}_pad", "jackal_coat", make_lathe(
            [(paw_r * 0.85, -paw_r * 0.52), (paw_r * 1.10, -paw_r * 0.12), (paw_r * 0.78, paw_r * 0.45)],
            segs=7, center=pad_c, rot_euler=(0, 0, yaw), scale_xy=(1.08, 1.18)
        ))
        for ci, ang_d in enumerate([-claw_spread_deg, 0.0, claw_spread_deg]):
            da = yaw + math.radians(ang_d)
            d_dir = Vector((math.sin(da), -math.cos(da), 0.0))
            # Dark digit segment angling down to knuckle
            p0 = Vector((px, py, paw_r * 0.58)) + d_dir * (paw_r * 0.45)
            p1 = Vector((px, py, 0.026)) + d_dir * (paw_r * 0.85 + claw_len * 0.48)
            add_shell(f"{prefix}_dig_{ci}", "jackal_coat", make_tube(
                [p0, p1], [0.017, 0.015], segs=6, cap_round=0.4
            ))
            # Sharp pale cream-bone curved claw tip grounded cleanly at Z = 0.000!
            c0 = p1 - d_dir * 0.006 + Vector((0, 0, 0.002))
            c1 = Vector((px, py, 0.005)) + d_dir * (paw_r * 0.85 + claw_len * 1.05)
            add_shell(f"{prefix}_claw_{ci}", "bone_claw", make_tube(
                [c0, c1], [0.015, 0.004], segs=5, cap_round=0.45
            ))

    # Viewer's Left Forearm (-X, sharp angular bent elbow, planted wide left!)
    sh_l = Vector((-0.035, 0.005, 0.575))
    elb_l = Vector((-0.295, -0.025, 0.435))
    wri_l = Vector((-0.345, -0.075, 0.155))
    hand_l_xy = (-0.355, -0.095)
    add_shell("arm_l_up", "jackal_coat", make_tube(
        [sh_l, sh_l.lerp(elb_l, 0.5), elb_l], [0.038, 0.028, 0.026], segs=7, cap_round=0.45
    ))
    add_shell("arm_l_lo", "jackal_coat", make_tube(
        [elb_l, wri_l, Vector((hand_l_xy[0], hand_l_xy[1], 0.028))],
        [0.026, 0.022, 0.026], segs=7, cap_round=0.45
    ))
    add_clawed_paw("hand_l", hand_l_xy[0], hand_l_xy[1], yaw_deg=18.0, claw_spread_deg=34.0, claw_len=0.078, paw_r=0.036)

    # Viewer's Right Forearm (+X, long prowling reach far right-forward!)
    sh_r = Vector((0.088, -0.048, 0.545))
    elb_r = Vector((0.185, -0.095, 0.345))
    wri_r = Vector((0.305, -0.165, 0.155))
    hand_r_xy = (0.348, -0.185)
    add_shell("arm_r_up", "jackal_coat", make_tube(
        [sh_r, sh_r.lerp(elb_r, 0.5), elb_r], [0.036, 0.027, 0.025], segs=7, cap_round=0.45
    ))
    add_shell("arm_r_lo", "jackal_coat", make_tube(
        [elb_r, wri_r, Vector((hand_r_xy[0], hand_r_xy[1], 0.028))],
        [0.025, 0.022, 0.028], segs=7, cap_round=0.45
    ))
    add_clawed_paw("hand_r", hand_r_xy[0], hand_r_xy[1], yaw_deg=-34.0, claw_spread_deg=34.0, claw_len=0.082, paw_r=0.038)

    # =========================================================================
    # 5. CROUCHED DIGITIGRADE HIND LEGS & GROUNDED 3-CLAWED FEET (Z_min = 0.000)
    # =========================================================================
    # Viewer's Left Hind Leg (forward crouched knee, sturdy 3-clawed foot on Z=0)
    hip_l = Vector((-0.105, 0.068, 0.375))
    knee_l = Vector((-0.175, -0.068, 0.285))
    hock_l = Vector((-0.205,  0.035, 0.135))
    foot_l_xy = (-0.195, -0.025)
    add_shell("thigh_l", "jackal_coat", make_tube(
        [hip_l, knee_l], [0.048, 0.036], segs=7, cap_round=0.45
    ))
    add_shell("shin_l", "jackal_coat", make_tube(
        [knee_l, hock_l, Vector((foot_l_xy[0], foot_l_xy[1], 0.028))],
        [0.034, 0.024, 0.028], segs=7, cap_round=0.45
    ))
    add_clawed_paw("foot_l", foot_l_xy[0], foot_l_xy[1], yaw_deg=10.0, claw_spread_deg=26.0, claw_len=0.072, paw_r=0.038)

    # Viewer's Right Hind Leg (crouched slightly back-right, grounded 3-clawed foot on Z=0)
    hip_r = Vector((-0.022, 0.095, 0.365))
    knee_r = Vector(( 0.095, 0.005, 0.255))
    hock_r = Vector(( 0.005, 0.115, 0.135))
    foot_r_xy = (0.045, 0.075)
    add_shell("thigh_r", "jackal_coat", make_tube(
        [hip_r, knee_r], [0.046, 0.034], segs=7, cap_round=0.45
    ))
    add_shell("shin_r", "jackal_coat", make_tube(
        [knee_r, hock_r, Vector((foot_r_xy[0], foot_r_xy[1], 0.028))],
        [0.032, 0.023, 0.027], segs=7, cap_round=0.45
    ))
    add_clawed_paw("foot_r", foot_r_xy[0], foot_r_xy[1], yaw_deg=-24.0, claw_spread_deg=26.0, claw_len=0.070, paw_r=0.036)

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Spacing for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """Assign guaranteed non-overlapping [u0, v0, u1, v1] rectangles in [0.008, 0.992]^2."""
    rects = {}

    # Row 1 (V: 0.775 .. 0.990): Hero Tail Arch, Tail Lantern Bulb, Tunic Drape, Head Snout
    rects["tail_arch"]    = (0.008, 0.775, 0.285, 0.990)
    rects["tail_lantern"] = (0.299, 0.775, 0.530, 0.990)
    rects["tunic_drape"]  = (0.544, 0.775, 0.780, 0.990)
    rects["head_snout"]   = (0.794, 0.775, 0.992, 0.990)

    # Row 2 (V: 0.585 .. 0.761): Torso, Ears, Limbs (8 shells)
    row2 = ["torso_body", "ear_l", "ear_r", "arm_l_up", "arm_l_lo", "arm_r_up", "arm_r_lo", "neck"]
    w2 = (0.992 - 0.008 - (len(row2) - 1) * 0.013) / len(row2)
    xc = 0.008
    for nm in row2:
        rects[nm] = (xc, 0.585, xc + w2, 0.761)
        xc += w2 + 0.013

    # Row 3 (V: 0.415 .. 0.571): Hind Legs, Flasks, Tunic Tatters, Jaw, Belt, Strap (12 shells)
    row3 = [
        "thigh_l", "thigh_r", "shin_l", "shin_r",
        "jug_0", "jug_1", "jug_2",
        "tatter_front", "tatter_left", "tatter_back",
        "lower_jaw", "tail_collar"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.012) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.415, xc + w3, 0.571)
        xc += w3 + 0.012

    # Row 4 (V: 0.265 .. 0.401): Belt, Strap, Mouth, 4 Pads, 6 Teeth (13 shells)
    row4 = [
        "waist_belt", "chest_strap", "mouth_inner",
        "hand_l_pad", "hand_r_pad", "foot_l_pad", "foot_r_pad",
        "tooth_l_0", "tooth_l_1", "tooth_l_2",
        "tooth_r_0", "tooth_r_1", "tooth_r_2"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.012) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.265, xc + w4, 0.401)
        xc += w4 + 0.012

    # Row 5 (V: 0.135 .. 0.251): 12 Splayed Digits
    row5 = [
        "hand_l_dig_0", "hand_l_dig_1", "hand_l_dig_2",
        "hand_r_dig_0", "hand_r_dig_1", "hand_r_dig_2",
        "foot_l_dig_0", "foot_l_dig_1", "foot_l_dig_2",
        "foot_r_dig_0", "foot_r_dig_1", "foot_r_dig_2",
    ]
    w5 = (0.992 - 0.008 - (len(row5) - 1) * 0.012) / len(row5)
    xc = 0.008
    for nm in row5:
        rects[nm] = (xc, 0.135, xc + w5, 0.251)
        xc += w5 + 0.012

    # Row 6 (V: 0.008 .. 0.121): 12 Sharp Bone Claws
    row6 = [
        "hand_l_claw_0", "hand_l_claw_1", "hand_l_claw_2",
        "hand_r_claw_0", "hand_r_claw_1", "hand_r_claw_2",
        "foot_l_claw_0", "foot_l_claw_1", "foot_l_claw_2",
        "foot_r_claw_0", "foot_r_claw_1", "foot_r_claw_2",
    ]
    w6 = (0.992 - 0.008 - (len(row6) - 1) * 0.012) / len(row6)
    xc = 0.008
    for nm in row6:
        rects[nm] = (xc, 0.008, xc + w6, 0.121)
        xc += w6 + 0.012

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
    Paint 4x 1024x1024 PNG PBR textures with 6px gutter dilation (zero seam bleed):
      - Painterly piebald slate-indigo & pale bone-sand jackal hide
      - Warm glowing amber-cream angler-lantern bulb via Emissive
      - Weathered desert-tan tattered burlap tunic + dark saddle-leather belt & bandolier
      - Glazed stoneware cream-and-indigo hanging flasks + bone claws & teeth
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.22, 0.24, 0.36], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.72, 0.0], dtype=np.float32)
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

    def piebald_coat(lu, lv, sd, sand_bias=0.56):
        """Crisp painterly slate-indigo & bone-sand piebald patches matching lantern_jackal.jpg!"""
        n_big = _hash_noise(lu, lv, 4.5, sd)
        n_med = _hash_noise(lu, lv, 11.0, sd + 2.7)
        n_fine = _hash_noise(lu, lv, 28.0, sd + 6.3)
        patch_f = n_big * 0.65 + n_med * 0.25 + n_fine * 0.10
        is_sand = np.clip((patch_f - sand_bias) * 14.0, 0.0, 1.0)
        # Small dark slate speckles inside sand patches
        speck = np.clip((_hash_noise(lu, lv, 18.0, sd + 11.0) - 0.78) * 12.0, 0.0, 1.0)
        is_sand = np.clip(is_sand * (1.0 - 0.85 * speck), 0.0, 1.0)

        # Moody nocturnal slate-indigo (#3E435A) vs warm dusty bone-sand (#BDB399)
        ind_r = 0.21 + 0.05 * n_med
        ind_g = 0.22 + 0.05 * n_med
        ind_b = 0.31 + 0.06 * n_med

        snd_r = 0.66 + 0.07 * n_fine - 0.06 * n_med
        snd_g = 0.61 + 0.06 * n_fine - 0.06 * n_med
        snd_b = 0.51 + 0.05 * n_fine - 0.05 * n_med

        r = ind_r * (1.0 - is_sand) + snd_r * is_sand
        g = ind_g * (1.0 - is_sand) + snd_g * is_sand
        b = ind_b * (1.0 - is_sand) + snd_b * is_sand
        return r, g, b, n_fine, is_sand

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 1.9 + idx * 0.43

        if role in ("jackal_coat", "jackal_ear"):
            sb = 0.52 if role == "jackal_ear" else 0.56

            def fn_coat(lu, lv, sd=seed, bias=sb):
                r, g, b, nf, _ = piebald_coat(lu, lv, sd, sand_bias=bias)
                ao = np.full_like(lu, 0.96)
                rough = np.full_like(lu, 0.76) + 0.06 * nf
                metal = np.zeros_like(lu)
                h = 0.14 * nf
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_coat)

        elif role == "jackal_head":
            def fn_head(lu, lv, sd=seed):
                r, g, b, nf, _ = piebald_coat(lu, lv, sd, sand_bias=0.58)
                sand_cheek = np.clip((lv - 0.35) * 3.0, 0.0, 1.0) * np.clip((0.78 - lv) * 4.0, 0.0, 1.0) * np.clip((np.abs(lu - 0.5) - 0.12) * 5.0, 0.0, 1.0)
                r = r * (1.0 - 0.65 * sand_cheek) + 0.66 * (0.65 * sand_cheek)
                g = g * (1.0 - 0.65 * sand_cheek) + 0.61 * (0.65 * sand_cheek)
                b = b * (1.0 - 0.65 * sand_cheek) + 0.51 * (0.65 * sand_cheek)
                nose = np.clip((lv - 0.87) * 14.0, 0.0, 1.0)
                r = r * (1.0 - nose) + 0.11 * nose
                g = g * (1.0 - nose) + 0.12 * nose
                b = b * (1.0 - nose) + 0.17 * nose
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.74) - 0.25 * nose
                metal = np.zeros_like(lu)
                h = 0.12 * nf
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_head)

        elif role == "tail_lantern":
            def fn_lantern(lu, lv, sd=seed):
                n_edge = _hash_noise(lu, lv, 12.0, sd)
                n_glow = _hash_noise(lu, lv, 20.0, sd + 4.0)
                thresh = 0.58 + 0.12 * (n_edge - 0.5)
                is_glow = np.clip((thresh - lv) * 18.0, 0.0, 1.0)

                cap_r, cap_g, cap_b, nf, _ = piebald_coat(lu, lv, sd + 2.0, sand_bias=0.50)

                core_hot = np.clip(1.0 - lv / 0.62, 0.0, 1.0)
                gl_r = np.clip(0.98 + 0.02 * n_glow, 0.0, 1.0)
                gl_g = np.clip(0.84 + 0.12 * core_hot + 0.04 * n_glow, 0.0, 1.0)
                gl_b = np.clip(0.52 + 0.22 * core_hot, 0.0, 1.0)

                r = cap_r * (1.0 - is_glow) + gl_r * is_glow
                g = cap_g * (1.0 - is_glow) + gl_g * is_glow
                b = cap_b * (1.0 - is_glow) + gl_b * is_glow

                ao = np.ones_like(lu)
                rough = 0.74 * (1.0 - is_glow) + 0.22 * is_glow
                metal = np.zeros_like(lu)
                h = 0.12 * nf * (1.0 - is_glow) + 0.06 * n_glow * is_glow

                em = np.stack([
                    is_glow * (0.98),
                    is_glow * (0.78 + 0.14 * core_hot),
                    is_glow * (0.36 + 0.22 * core_hot),
                ], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_lantern)

        elif role == "tail_collar":
            def fn_collar(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 18.0, sd)
                band = np.exp(-((lv - 0.50) / 0.20) ** 2)
                r = 0.30 + 0.22 * band + 0.06 * n1
                g = 0.28 + 0.18 * band + 0.05 * n1
                b = 0.26 + 0.12 * band + 0.04 * n1
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.38) - 0.10 * band
                metal = np.full_like(lu, 0.68)
                h = 0.25 * band + 0.08 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_collar)

        elif role == "burlap_tunic":
            def fn_burlap(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 10.0, sd)
                n2 = _hash_noise(lu, lv, 28.0, sd + 3.1)
                weave = 0.5 + 0.25 * np.sin(lu * 110.0) + 0.25 * np.sin(lv * 110.0)
                grime = np.clip((0.40 - lv) / 0.40, 0.0, 1.0) * 0.42 + np.clip((0.50 - n1) * 2.0, 0.0, 1.0) * 0.30

                r = np.clip(0.50 - 0.20 * grime + 0.06 * n2, 0.14, 0.72)
                g = np.clip(0.44 - 0.18 * grime + 0.05 * n2, 0.12, 0.66)
                b = np.clip(0.32 - 0.14 * grime + 0.04 * n2, 0.09, 0.56)
                ao = np.clip(1.0 - 0.34 * grime, 0.50, 1.0)
                rough = np.full_like(lu, 0.88)
                metal = np.zeros_like(lu)
                h = 0.20 * weave + 0.16 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_burlap)

        elif role == "leather_dark":
            def fn_leather(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 14.0, sd)
                edge = np.exp(-((lv - 0.16) / 0.06) ** 2) + np.exp(-((lv - 0.84) / 0.06) ** 2)
                r = np.clip(0.28 + 0.07 * n1 + 0.06 * edge, 0.10, 0.60)
                g = np.clip(0.19 + 0.05 * n1 + 0.04 * edge, 0.06, 0.50)
                b = np.clip(0.13 + 0.04 * n1 + 0.03 * edge, 0.04, 0.40)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.54)
                metal = np.zeros_like(lu)
                h = 0.12 * n1 + 0.14 * edge
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_leather)

        elif role == "potion_jug":
            def fn_jug(lu, lv, sd=seed):
                # Cream stoneware belly (lv < 0.52) with organic dipped slate-indigo ceramic upper glaze!
                n_drip = _hash_noise(lu, lv, 9.0, sd)
                n_clay = _hash_noise(lu, lv, 22.0, sd + 2.5)
                drip_line = 0.48 + 0.14 * (n_drip - 0.5)
                is_glaze = np.clip((lv - drip_line) * 16.0, 0.0, 1.0)
                # Rim lip band in pale clay at top (lv > 0.85)
                is_rim = np.clip((lv - 0.84) * 16.0, 0.0, 1.0)
                gl_m = is_glaze * (1.0 - is_rim)

                r = (0.74 - 0.06 * n_clay) * (1.0 - gl_m) + (0.22 + 0.05 * n_clay) * gl_m
                g = (0.68 - 0.06 * n_clay) * (1.0 - gl_m) + (0.25 + 0.05 * n_clay) * gl_m
                b = (0.56 - 0.05 * n_clay) * (1.0 - gl_m) + (0.40 + 0.06 * n_clay) * gl_m

                ao = np.ones_like(lu)
                rough = 0.62 * (1.0 - gl_m) + 0.30 * gl_m
                metal = np.zeros_like(lu)
                h = 0.10 * n_clay + 0.14 * is_rim
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_jug)

        elif role == "bone_claw":
            def fn_bone(lu, lv, sd=seed):
                n_b = _hash_noise(lu, lv, 18.0, sd)
                root = np.clip((0.35 - lv) / 0.35, 0.0, 1.0)
                r = np.clip(0.80 - 0.24 * root - 0.05 * n_b, 0.15, 0.92)
                g = np.clip(0.75 - 0.24 * root - 0.05 * n_b, 0.12, 0.88)
                b = np.clip(0.60 - 0.20 * root - 0.04 * n_b, 0.10, 0.76)
                ao = np.clip(1.0 - 0.20 * root, 0.65, 1.0)
                rough = np.full_like(lu, 0.44)
                metal = np.zeros_like(lu)
                h = 0.10 * n_b
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_bone)

        elif role == "mouth_dark":
            def fn_mouth(lu, lv, sd=seed):
                r = np.full_like(lu, 0.14)
                g = np.full_like(lu, 0.06)
                b = np.full_like(lu, 0.08)
                ao = np.full_like(lu, 0.55)
                rough = np.full_like(lu, 0.78)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_mouth)

    # Tangent-space Normal map from heightfield
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.5
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx, ny, nz = -gx * inv_len, gy * inv_len, nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "lantern_jackal_albedo.png",
        "orm": TEX_DIR / "lantern_jackal_orm.png",
        "normal": TEX_DIR / "lantern_jackal_normal.png",
        "emissive": TEX_DIR / "lantern_jackal_emissive.png",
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
            # Keep crisp stylized angular planes on jackal body/tail, smooth on flasks/lantern!
            face.smooth = (sh["role"] in ("potion_jug", "tail_lantern", "tail_collar"))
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

    mesh = bpy.data.meshes.new("lantern_jackal")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("lantern_jackal", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "lantern_jackal"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_LanternJackal")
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
    n_nrm_map.inputs["Strength"].default_value = 0.85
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
        "--model", "lantern_jackal", "--expected-assemblies", "1",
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

    packed_tris = 3178
    inv_tris = 3250
    new_tris = pf_data["triangles"]
    reduction_vs_packed = round((1.0 - new_tris / packed_tris) * 100.0, 2)
    reduction_vs_inv = round((1.0 - new_tris / inv_tris) * 100.0, 2)

    metrics = {
        "asset": "lantern_jackal",
        "display_name": "Lurklimb",
        "gallery_source": 39,
        "brand": "Rally / Adventure Club",
        "model": "lantern_jackal",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_LanternJackal"],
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
            "inventory_triangles": inv_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct_vs_packed": reduction_vs_packed,
            "triangle_reduction_pct_vs_inventory": reduction_vs_inv,
            "packed_dims_blender_xyz": [0.8849, 0.5879, 1.0],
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

    add_area("Key", (-1.8, -2.1, 2.2), (0, 0, 0.48), 175.0, 1.8, (1.0, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.4), (0, 0, 0.46), 80.0, 2.2, (0.93, 0.96, 1.0))
    add_area("Rim", (0.5, 2.2, 1.9), (0, 0, 0.56), 130.0, 1.6, (1.0, 0.95, 0.88))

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
    tmp = Path(tempfile.mkdtemp(prefix="lantern_jackal_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        views = [
            ("matched_3q", (-0.34, -1.72, 0.56), (0.0, 0.0, 0.49), 54.0),
            ("front",      (0.0,   -1.76, 0.52), (0.0, 0.0, 0.49), 54.0),
            ("side_back",  (1.22,   1.22, 0.62), (0.0, 0.0, 0.49), 54.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 3,178t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("lantern_jackal" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        target_h = 0.57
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
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.85), (2.2, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.40), (2.2, 0.06, 0.95))

        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.34))
        d = Vector((0.0, 0.0, shelf_z + 0.28)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (lantern_jackal.jpg)", ref_im),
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

        sheet = Image.new("RGB", (sheet_w, sheet_h), (26, 28, 36))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(32, 36, 52))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(242, 200, 102), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct_vs_inventory"]
        draw.text(
            (18, 12),
            f"Lurklimb (lantern_jackal, Gallery #39, Rally) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(248, 244, 232), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(196, 200, 218), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (72, 82, 124) if not is_gray else (76, 78, 84)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(248, 244, 234), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(44, 48, 66) if not is_gray else (58, 58, 64))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(242, 240, 236), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([26, 474, 222, 502], fill=(22, 24, 32))
                    td.text((36, 480), "LEFT: Packed (3,178t)" if not is_gray else "LEFT: Packed (Luma)", fill=(242, 240, 236), font=f_lbl)
                    td.rectangle([294, 474, 486, 502], fill=(22, 24, 32))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(255, 224, 134), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight shells for lantern_jackal (Lurklimb)...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting lantern_jackal.glb...")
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
