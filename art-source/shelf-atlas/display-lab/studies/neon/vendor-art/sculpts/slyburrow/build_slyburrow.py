#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   slyburrow (Slyburrow)
  Source:  Gallery #197 (marionettes, scenery/attic.glb, 2,989 raw tris, max_m: 0.617, 0 glass nodes)
  Output:  slyburrow.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("slyburrow"), 1 mesh, 1 OPAQUE PBR material ("M_Slyburrow")
  - extras: {"model": "slyburrow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/ (6px UV gutter dilation)
  - Explicit outward cap/plate winding verification on all flat soles, toes, bowler hat, vest, & lop ears
  - Zero-defect 12/12 neon_preflight.py PASS, check-sculpt.mjs exit 0, & check-vendor-mesh.mjs PASS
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

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/slyburrow")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "slyburrow.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/slyburrow.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Helpers (with Explicit Outward Cap/Plate Checks)
# ---------------------------------------------------------------------------

def make_uv_grid_quads(verts, rings, segs, cap_bottom=True, cap_top=True):
    """Watertight triangulated loft faces + strictly non-overlapping per-face UVs in [0,1]^2."""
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
    """Guarantee positive signed volume AND assert outward normals on bottom/top caps."""
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol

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
               scale_xy=(1.0, 1.0), phase_rad=0.0, ring_fn=None):
    """Watertight closed lathe with u=0.5 centered on FRONT (-Y) and verified outward caps."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy = scale_xy

    z_bot, z_top = profile_rz[0][1], profile_rz[-1][1]
    verts = [rot_m @ Vector((0.0, 0.0, z_bot)) + Vector((cx, cy, cz))]
    for ri, (rad, z) in enumerate(profile_rz):
        r_eff = max(rad, 1e-4)
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi + phase_rad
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


def make_slab(grid_front, grid_back):
    """Watertight closed curved ribbon slab (for long lop ears) with strictly disjoint UVs & outward verification."""
    ny = len(grid_front)
    nx = len(grid_front[0])
    assert len(grid_back) == ny and len(grid_back[0]) == nx

    verts = []
    for j in range(ny):
        for i in range(nx):
            verts.append(Vector(grid_front[j][i]))
    back_off = ny * nx
    for j in range(ny):
        for i in range(nx):
            verts.append(Vector(grid_back[j][i]))

    def fid(j, i):
        return j * nx + i

    def bid(j, i):
        return back_off + j * nx + i

    faces = []
    face_uvs = []

    def add_quad(a, b, c, d, uva, uvb, uvc, uvd):
        faces.append([a, b, c])
        face_uvs.append([uva, uvb, uvc])
        faces.append([a, c, d])
        face_uvs.append([uva, uvc, uvd])

    # Front (inner rosy ear surface) -> u in [0.05, 0.56], v in [0.08, 0.92]
    for j in range(ny - 1):
        v0 = 0.08 + 0.84 * (j / (ny - 1))
        v1 = 0.08 + 0.84 * ((j + 1) / (ny - 1))
        for i in range(nx - 1):
            u0 = 0.05 + 0.51 * (i / (nx - 1))
            u1 = 0.05 + 0.51 * ((i + 1) / (nx - 1))
            add_quad(
                fid(j, i), fid(j, i + 1), fid(j + 1, i + 1), fid(j + 1, i),
                (u0, v0), (u1, v0), (u1, v1), (u0, v1)
            )
    n_front_tris = len(faces)

    # Back (outer brown fur ear surface) -> u in [0.64, 0.96], v in [0.08, 0.92]
    for j in range(ny - 1):
        v0 = 0.08 + 0.84 * (j / (ny - 1))
        v1 = 0.08 + 0.84 * ((j + 1) / (ny - 1))
        for i in range(nx - 1):
            u0 = 0.64 + 0.32 * (i / (nx - 1))
            u1 = 0.64 + 0.32 * ((i + 1) / (nx - 1))
            add_quad(
                bid(j, i), bid(j + 1, i), bid(j + 1, i + 1), bid(j, i + 1),
                (u0, v0), (u0, v1), (u1, v1), (u1, v0)
            )
    n_back_end = len(faces)

    # 4 perimeter rim strips in disjoint border bands
    for i in range(nx - 1):
        u0 = 0.05 + 0.51 * (i / (nx - 1))
        u1 = 0.05 + 0.51 * ((i + 1) / (nx - 1))
        add_quad(bid(0, i), bid(0, i + 1), fid(0, i + 1), fid(0, i),
                 (u0, 0.01), (u1, 0.01), (u1, 0.065), (u0, 0.065))
        add_quad(fid(ny - 1, i), fid(ny - 1, i + 1), bid(ny - 1, i + 1), bid(ny - 1, i),
                 (u0, 0.935), (u1, 0.935), (u1, 0.99), (u0, 0.99))

    for j in range(ny - 1):
        v0 = 0.08 + 0.84 * (j / (ny - 1))
        v1 = 0.08 + 0.84 * ((j + 1) / (ny - 1))
        add_quad(bid(j, 0), fid(j, 0), fid(j + 1, 0), bid(j + 1, 0),
                 (0.005, v0), (0.035, v0), (0.035, v1), (0.005, v1))
        add_quad(fid(j, nx - 1), bid(j, nx - 1), bid(j + 1, nx - 1), fid(j + 1, nx - 1),
                 (0.585, v0), (0.625, v0), (0.625, v1), (0.585, v1))

    verts, faces, face_uvs, vol = _fix_and_verify_winding(verts, faces, face_uvs)
    return verts, faces, face_uvs, vol


# ---------------------------------------------------------------------------
# Assemble Complete Slyburrow (slyburrow) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Slyburrow (`slyburrow`, Gallery #197, marionettes).
    Matches `slyburrow.jpg` & packed `attic.glb` footprint (~0.68 x 0.53 x 1.00,
    grounded flat on Z=0.0, facing -Y Blender / +Z glTF):
      - Hunched forward-leaning gangly marionette hare/shrew figure in an olive-plaid
        Victorian waistcoat with pointed cream shirt collar, 3 brass buttons & pocket-watch chain
      - Expressive angular wedge skull with pointed upturned pinkish-tan snout, wide sly smirk,
        and half-lidded scheming golden-yellow eyes
      - Tiny jaunty dark-brown bowler derby hat with burnt-rust ribbon band perched atop crown (Z_max=1.0)
      - Two extra-long drooping teardrop lop ears hanging down past the waist with warm rose-pink
        inner skin and pale cream tapered tips
      - Long gangly right arm (-X) hanging loosely down with a 4-digit skeletal hand;
        bent left arm (+X) reaching cleanly up to stroke his sly chin thoughtfully!
      - Bent-knee spindly legs planted on broad flat-bottomed 3-toed burrow feet at Z=0.000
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
    # 1. HUNCHED TORSO, OLIVE-PLAID VICTORIAN WAISTCOAT, COLLAR & POCKET CHAIN
    # =========================================================================
    # Hunched forward-tilted waistcoat torso (tilted ~28 deg forward toward -Y!)
    vest_c = Vector((0.0, 0.065, 0.615))
    vest_rot = (math.radians(-26), 0.0, 0.0)
    vest_m = Euler(vest_rot, 'XYZ').to_matrix()

    vest_prof = [
        (0.088, -0.172),  # tapered waistcoat tails bottom
        (0.112, -0.105),
        (0.122, -0.015),  # slim pinched ribcage
        (0.126,  0.085),  # hunched upper chest
        (0.104,  0.165),  # sloped narrow shoulders
        (0.068,  0.205),  # neck opening
    ]
    def vest_shape(v, ri, si, th):
        v.x *= 0.88
        v.y *= 1.08
        # Classic pointed twin front waistcoat hem dips & coat-tail dip at back!
        if ri == 0:
            v.z -= 0.022 * abs(math.cos(th))
        return v

    add_shell("vest_body", "plaid_vest", make_lathe(
        vest_prof, segs=12, center=vest_c, rot_euler=vest_rot, ring_fn=vest_shape
    ))

    # Slim furred dark-brown pelvis/hips transitioning cleanly from tailored waistcoat tails into legs!
    pelvis_c = Vector((0.0, 0.115, 0.468))
    add_shell("pelvis_base", "fur_dark", make_sphere(
        center=pelvis_c, radius=0.074, segs=10, rings=5, scale=(0.94, 0.92, 0.96),
        rot_euler=(math.radians(-18), 0.0, 0.0)
    ))

    # Crisp cream-white vintage pointed shirt collar lapels peeking at neck!
    for sgn, tag in [(-1, "r"), (+1, "l")]:
        c_pos = Vector((sgn * 0.056, -0.052, 0.772))
        add_shell(f"collar_{tag}", "shirt_collar", make_tube(
            [
                c_pos + Vector((-sgn * 0.020, 0.045, 0.048)),
                c_pos + Vector((sgn * 0.016, 0.008, 0.015)),
                c_pos + Vector((sgn * 0.008, -0.032, -0.042)),
            ],
            [0.022, 0.026, 0.010], segs=6, cap_round=0.35, aspect_xy=(0.45, 1.25)
        ))

    # 3 Chunky vintage brass/wooden waistcoat buttons placed directly on vest_body front placket!
    for bi, (z_loc, r_loc) in enumerate([(0.062, 0.124), (-0.015, 0.122), (-0.095, 0.113)]):
        b_world = vest_c + vest_m @ Vector((0.0, -r_loc * 1.08, z_loc))
        add_shell(f"btn_{bi}", "brass_button", make_lathe(
            [(0.017, -0.022), (0.018, 0.006), (0.014, 0.012)],
            segs=7, center=b_world, rot_euler=(math.radians(64), 0.0, 0.0)
        ))

    # Gleaming curved brass pocket-watch chain draped across viewer-left (-X) side of vest!
    chain_pts = [
        Vector((-0.018, -0.052, 0.582)),
        Vector((-0.062, -0.050, 0.556)),
        Vector((-0.095, -0.022, 0.542)),
        Vector((-0.112,  0.018, 0.556)),
        Vector((-0.104,  0.052, 0.585)),
    ]
    add_shell("watch_chain", "brass_chain", make_tube(
        chain_pts, [0.009, 0.0085, 0.0085, 0.0085, 0.009], segs=5, cap_round=0.45
    ))

    # =========================================================================
    # 2. NECK, EXPRESSIVE SLY WEDGE HEAD, POINTED SNOUT, HALF-LIDDED EYES & BOWLER HAT
    # =========================================================================
    add_shell("neck", "fur_mid", make_tube(
        [Vector((0.0, 0.025, 0.745)), Vector((0.0, -0.038, 0.805)), Vector((0.0, -0.092, 0.835))],
        [0.068, 0.058, 0.064], segs=8, cap_round=0.45
    ))

    head_c = Vector((0.0, -0.108, 0.848))
    head_rot = (math.radians(-6), math.radians(4), math.radians(-8))
    head_m = Euler(head_rot, 'XYZ').to_matrix()

    def head_deform(v, phi, th):
        if v.y < 0:
            snout_t = max(0.0, -v.y / 0.115)
            # Sleek tapered forward-projecting shrew-hare wedge muzzle!
            v.y *= (1.0 + 0.48 * math.exp(-((phi - 0.05) / 0.42) ** 2))
            v.x *= (1.0 - 0.42 * (snout_t ** 1.25))
            v.z -= 0.016 * (snout_t ** 1.4)
            cheek = math.exp(-((phi + 0.14) / 0.22) ** 2) * (abs(math.sin(th)) ** 1.2)
            v.x *= (1.0 + 0.16 * cheek)
            mouth = math.exp(-((phi + 0.22) / 0.10) ** 2) * max(0.0, -math.cos(th))
            v.y += 0.012 * mouth
        v.x *= (1.0 + 0.04 * math.cos(4.0 * th))
        return v

    add_shell("head_skull", "face_head", make_sphere(
        center=head_c, radius=0.096, segs=14, rings=7, scale=(0.98, 1.32, 0.86),
        rot_euler=head_rot, deform_fn=head_deform
    ))

    # Sleek tapered pointed nose tip blending smoothly from the wedge bridge!
    snout_pos = head_c + head_m @ Vector((0.0, -0.172, -0.004))
    add_shell("snout_tip", "snout_pink", make_lathe(
        [(0.032, -0.028), (0.024, 0.008), (0.012, 0.038), (0.004, 0.052)],
        segs=8, center=snout_pos, rot_euler=(math.radians(96), math.radians(4), math.radians(-8)),
        scale_xy=(0.90, 0.72)
    ))

    for sgn, tag in [(-1, "r"), (+1, "l")]:
        epos = head_c + head_m @ Vector((sgn * 0.054, -0.096, 0.022))
        add_shell(f"eye_{tag}", "sly_eye", make_sphere(
            center=epos, radius=0.025, segs=8, rings=4, scale=(1.05, 0.86, 0.86),
            rot_euler=(0.0, 0.0, math.radians(-sgn * 18))
        ))
        lpos = head_c + head_m @ Vector((sgn * 0.056, -0.098, 0.033))
        add_shell(f"lid_{tag}", "fur_light", make_sphere(
            center=lpos, radius=0.027, segs=8, rings=3, scale=(1.18, 0.96, 0.52),
            rot_euler=(math.radians(-10), math.radians(-sgn * 12), math.radians(-sgn * 18))
        ))

    hat_c = head_c + head_m @ Vector((0.0, -0.018, 0.072))
    hat_rot = (math.radians(-12), math.radians(10), math.radians(-8))
    add_shell("hat_brim", "bowler_hat", make_lathe(
        [(0.068, -0.008), (0.096, 0.002), (0.098, 0.014), (0.078, 0.016), (0.062, 0.010)],
        segs=12, center=hat_c, rot_euler=hat_rot, scale_xy=(0.94, 1.12)
    ))
    add_shell("hat_crown", "bowler_crown", make_lathe(
        [(0.068, 0.006), (0.070, 0.032), (0.066, 0.068), (0.050, 0.094), (0.026, 0.106)],
        segs=12, center=hat_c, rot_euler=hat_rot, scale_xy=(0.94, 1.08)
    ))

    # =========================================================================
    # 3. TWO SLENDER EXTRA-LONG DROOPING LOP EARS (Z = 0.885 -> 0.30, framing plaid vest!)
    # =========================================================================
    def build_lop_ear(side_sign):
        nx, ny = 4, 8
        grid_f = []
        grid_b = []
        for j in range(ny):
            vt = j / (ny - 1)
            # Slender elegant lop-ear ribbon profile matching slyburrow.jpg (leaves plaid vest visible!)
            width = 0.010 + 0.036 * (math.sin(vt * math.pi) ** 0.72) * (1.16 - 0.30 * vt)
            if vt < 0.08:
                width = 0.009
            elif vt > 0.92:
                width = 0.022

            z_c = 0.295 + 0.590 * vt
            # Drape cleanly slightly outward beside the cheeks/chest so front vest & buttons stay visible!
            x_base = side_sign * (0.082 + 0.052 * (1.0 - vt * 0.65) + (0.016 if side_sign < 0 else 0.022) * math.sin(vt * math.pi))
            y_base = -0.098 - 0.055 * (1.0 - vt) - (0.016 if side_sign < 0 else 0.006) * math.sin(vt * math.pi)
            if vt > 0.84:
                t_root = (vt - 0.84) / 0.16
                x_base = x_base * (1.0 - 0.45 * t_root)
                y_base = y_base * (1.0 - 0.12 * t_root)

            if side_sign < 0:
                n_face = Vector((-0.78, -0.62, 0.0)).normalized()
                w_axis = Vector((0.62, -0.78, 0.0)).normalized()
            else:
                n_face = Vector((-0.24, -0.97, 0.0)).normalized()
                w_axis = Vector((0.97, -0.24, 0.0)).normalized()

            thick = 0.011 + 0.006 * math.sin(vt * math.pi)
            row_f = []
            row_b = []
            for i in range(nx):
                ut = (i / (nx - 1)) * 2.0 - 1.0
                cup = 0.008 * (1.0 - ut * ut)
                c_pt = Vector((x_base, y_base, z_c)) + w_axis * (ut * width)
                p_front = c_pt + n_face * (0.5 * thick - cup)
                p_back  = c_pt - n_face * (0.5 * thick + 0.3 * cup)
                row_f.append(p_front)
                row_b.append(p_back)
            grid_f.append(row_f)
            grid_b.append(row_b)

        return make_slab(grid_f, grid_b)

    add_shell("ear_r", "lop_ear", build_lop_ear(-1))
    add_shell("ear_l", "lop_ear", build_lop_ear(+1))

    # =========================================================================
    # 4. GANGLY HANGING RIGHT ARM (-X) + 4-DIGIT SKELETAL HAND (Z = 0.16 .. 0.74)
    # =========================================================================
    r_sh  = Vector((-0.098,  0.055, 0.728))
    r_elb = Vector((-0.308,  0.122, 0.592))
    r_wri = Vector((-0.292,  0.082, 0.312))

    add_shell("arm_r_up", "fur_mid", make_tube(
        [r_sh, r_sh.lerp(r_elb, 0.5) + Vector((-0.008, 0.006, 0.010)), r_elb],
        [0.036, 0.024, 0.021], segs=7, cap_round=0.48
    ))
    add_shell("arm_r_lo", "fur_light", make_tube(
        [r_elb, r_elb.lerp(r_wri, 0.5), r_wri],
        [0.021, 0.019, 0.021], segs=7, cap_round=0.45
    ))
    r_palm = r_wri + Vector((-0.004, -0.008, -0.028))
    add_shell("hand_r_palm", "fur_pale", make_sphere(
        center=r_palm, radius=0.032, segs=8, rings=4, scale=(0.68, 1.05, 1.48),
        rot_euler=(math.radians(8), math.radians(-8), 0.0)
    ))
    r_finger_specs = [
        ("r_finger_0", [r_palm + Vector(( 0.008, -0.022, -0.006)), r_palm + Vector(( 0.026, -0.056, -0.042)), r_palm + Vector(( 0.034, -0.068, -0.078))]),
        ("r_finger_1", [r_palm + Vector(( 0.000, -0.016, -0.036)), r_palm + Vector(( 0.012, -0.036, -0.088)), r_palm + Vector(( 0.038, -0.044, -0.118))]),
        ("r_finger_2", [r_palm + Vector((-0.004,  0.002, -0.038)), r_palm + Vector(( 0.006, -0.008, -0.095)), r_palm + Vector(( 0.034, -0.014, -0.125))]),
        ("r_finger_3", [r_palm + Vector((-0.008,  0.018, -0.032)), r_palm + Vector((-0.002,  0.014, -0.082)), r_palm + Vector(( 0.022,  0.008, -0.106))]),
    ]
    for fnm, fpts in r_finger_specs:
        add_shell(fnm, "fur_pale", make_tube(fpts, [0.011, 0.009, 0.006], segs=5, cap_round=0.45))

    # =========================================================================
    # 5. BENT THINKING LEFT ARM (+X) + CHIN-STROKING HAND! (Z = 0.44 .. 0.79)
    # =========================================================================
    l_sh   = Vector(( 0.092,  0.038, 0.722))
    l_elb  = Vector(( 0.148, -0.068, 0.462))
    l_wri  = Vector(( 0.062, -0.180, 0.708))
    l_palm = Vector(( 0.052, -0.188, 0.726))

    add_shell("arm_l_up", "fur_mid", make_tube(
        [l_sh, l_sh.lerp(l_elb, 0.5), l_elb], [0.034, 0.022, 0.019], segs=7, cap_round=0.48
    ))
    add_shell("arm_l_lo", "fur_light", make_tube(
        [l_elb, l_elb.lerp(l_wri, 0.5), l_wri], [0.019, 0.018, 0.020], segs=7, cap_round=0.45
    ))
    add_shell("hand_l_palm", "fur_pale", make_sphere(
        center=l_palm, radius=0.030, segs=8, rings=4, scale=(0.82, 0.96, 1.32),
        rot_euler=(math.radians(-18), math.radians(15), math.radians(-12))
    ))
    l_finger_specs = [
        ("l_finger_0", [l_palm + Vector((-0.006, -0.010, 0.022)), l_palm + Vector((-0.024, -0.020, 0.054)), Vector((0.004, -0.192, 0.788))]),
        ("l_finger_1", [l_palm + Vector(( 0.008, -0.012, 0.018)), l_palm + Vector(( 0.002, -0.034, 0.034)), l_palm + Vector((-0.024, -0.026, 0.022))]),
        ("l_finger_2", [l_palm + Vector(( 0.016, -0.004, 0.006)), l_palm + Vector(( 0.012, -0.024, 0.014)), l_palm + Vector((-0.012, -0.018, 0.002))]),
    ]
    for fnm, fpts in l_finger_specs:
        add_shell(fnm, "fur_pale", make_tube(fpts, [0.0105, 0.009, 0.0065], segs=5, cap_round=0.45))

    # =========================================================================
    # 6. GANGLY BENT-KNEE LEGS + BROAD FLAT-BOTTOMED 3-TOED FEET (Z = 0.000!)
    # =========================================================================
    leg_specs = [
        ("r", Vector((-0.058, 0.115, 0.455)), Vector((-0.148,  0.005, 0.312)), Vector((-0.155,  0.105, 0.062)), (-0.158,  0.088), -16.0),
        ("l", Vector(( 0.055, 0.102, 0.455)), Vector(( 0.115, -0.042, 0.312)), Vector(( 0.122,  0.035, 0.062)), ( 0.125,  0.012),  14.0),
    ]
    for tag, hip_p, knee_p, ank_p, (fx, fy), yaw_d in leg_specs:
        add_shell(f"thigh_{tag}", "fur_dark", make_tube(
            [hip_p, hip_p.lerp(knee_p, 0.5), knee_p], [0.042, 0.030, 0.025], segs=7, cap_round=0.48
        ))
        add_shell(f"shin_{tag}", "fur_mid", make_tube(
            [knee_p, knee_p.lerp(ank_p, 0.45) + Vector((0.0, 0.018, 0.012)), ank_p],
            [0.025, 0.023, 0.026], segs=7, cap_round=0.45
        ))

        # Broad flat-bottomed burrow foot pad strictly grounded on Z = 0.000 (verified outward bottom cap!)
        sole_prof = [
            (0.052, 0.000),  # flat sole strictly at Z = 0.000!
            (0.056, 0.018),
            (0.046, 0.046),
            (0.032, 0.066),
        ]
        add_shell(f"foot_{tag}", "fur_mid", make_lathe(
            sole_prof, segs=8, center=(fx, fy, 0.0),
            rot_euler=(0.0, 0.0, math.radians(yaw_d)), scale_xy=(1.04, 1.28)
        ))

        # 3 Chunky long splayed burrow toes fanning forward from each foot (flat bottoms at Z = 0.000!)
        yaw_rad = math.radians(yaw_d)
        for ti, ta_deg in enumerate([-28.0, 0.0, 28.0]):
            a = yaw_rad + math.radians(ta_deg)
            ddir = Vector((math.sin(a), -math.cos(a), 0.0))
            t_len = 0.072 if ti == 1 else 0.060
            t_c = Vector((fx, fy, 0.0)) + ddir * (0.048 + t_len * 0.44)
            toe_prof = [
                (0.018, 0.000),  # flat toe bottom strictly at Z = 0.000!
                (0.021, 0.016),
                (0.016, 0.034),
            ]
            add_shell(f"toe_{tag}_{ti}", "fur_light", make_lathe(
                toe_prof, segs=6, center=(t_c.x, t_c.y, 0.0),
                rot_euler=(0.0, 0.0, a), scale_xy=(0.88, 1.95)
            ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Spacing for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """Assign guaranteed non-overlapping [u0, v0, u1, v1] rectangles in [0.008, 0.992]^2."""
    rects = {}

    # Row 1 (V: 0.720 .. 0.990): Hero Plaid Waistcoat, Expressive Sly Head, Twin Long Lop Ears (4 shells)
    rects["vest_body"]  = (0.008, 0.720, 0.305, 0.990)
    rects["head_skull"] = (0.319, 0.720, 0.595, 0.990)
    rects["ear_r"]      = (0.609, 0.720, 0.793, 0.990)
    rects["ear_l"]      = (0.807, 0.720, 0.992, 0.990)

    # Row 2 (V: 0.510 .. 0.706): Bowler Hat, Pelvis, Neck, Snout, Collars, Watch Chain (8 shells)
    row2 = [
        "hat_crown", "hat_brim", "pelvis_base", "neck",
        "snout_tip", "collar_r", "collar_l", "watch_chain"
    ]
    w2 = (0.992 - 0.008 - (len(row2) - 1) * 0.013) / len(row2)
    xc = 0.008
    for nm in row2:
        rects[nm] = (xc, 0.510, xc + w2, 0.706)
        xc += w2 + 0.013

    # Row 3 (V: 0.335 .. 0.496): Arms, Legs, Hands, Feet (12 shells)
    row3 = [
        "arm_r_up", "arm_r_lo", "arm_l_up", "arm_l_lo",
        "thigh_r", "thigh_l", "shin_r", "shin_l",
        "hand_r_palm", "hand_l_palm", "foot_r", "foot_l"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.012) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.335, xc + w3, 0.496)
        xc += w3 + 0.012

    # Row 4 (V: 0.168 .. 0.321): Eyes, Eyelids, Buttons, 6 Toes (13 shells)
    row4 = [
        "eye_r", "eye_l", "lid_r", "lid_l",
        "btn_0", "btn_1", "btn_2",
        "toe_r_0", "toe_r_1", "toe_r_2",
        "toe_l_0", "toe_l_1", "toe_l_2"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.012) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.168, xc + w4, 0.321)
        xc += w4 + 0.012

    # Row 5 (V: 0.008 .. 0.154): 7 Marionette Fingers (4 Right + 3 Left)
    row5 = [
        "r_finger_0", "r_finger_1", "r_finger_2", "r_finger_3",
        "l_finger_0", "l_finger_1", "l_finger_2"
    ]
    w5 = (0.992 - 0.008 - (len(row5) - 1) * 0.013) / len(row5)
    xc = 0.008
    for nm in row5:
        rects[nm] = (xc, 0.008, xc + w5, 0.154)
        xc += w5 + 0.013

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
      - Hand-painted Tim-Burton-esque woody-furred brown & pale parchment-tan burrow creature skin
      - Vintage woven olive-green & mustard-gold tartan plaid Victorian waistcoat with subtle tweed weave
      - Warm dusty rose-pink inner lop ears framed by tan-brown fur edges & pale cream tips
      - Dark charcoal-brown felt bowler derby hat with burnt-terracotta ribbon band
      - Sly scheming golden-yellow eyes with crisp dark pupils & subtle warm glow
      - Antique brass pocket-watch chain & waistcoat buttons, cream-linen shirt collar
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.38, 0.27, 0.18], dtype=np.float32)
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

    def painterly_fur(lu, lv, sd, base_rgb):
        """Stylized brushed wooden-marionette / short-furred brown pelt texture."""
        n1 = _hash_noise(lu, lv, 9.0, sd)
        n2 = _hash_noise(lu * 2.2, lv * 0.65, 28.0, sd + 4.3)
        n3 = _hash_noise(lu, lv, 42.0, sd + 9.7)
        streak = 0.5 + 0.5 * (n2 - 0.5) * 1.8
        r0, g0, b0 = base_rgb
        r = np.clip(r0 + 0.08 * (n1 - 0.5) + 0.05 * (streak - 0.5) + 0.03 * n3, 0.06, 0.92)
        g = np.clip(g0 + 0.07 * (n1 - 0.5) + 0.04 * (streak - 0.5) + 0.03 * n3, 0.05, 0.88)
        b = np.clip(b0 + 0.05 * (n1 - 0.5) + 0.03 * (streak - 0.5) + 0.02 * n3, 0.04, 0.82)
        ao = np.clip(0.92 + 0.08 * n1, 0.72, 1.0)
        rough = np.clip(0.76 + 0.12 * n3, 0.58, 0.92)
        h = 0.22 * streak + 0.14 * n3
        return r, g, b, ao, rough, h

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 2.3 + idx * 0.41

        if role == "plaid_vest":
            def fn_vest(lu, lv, sd=seed):
                # Fine vintage muted olive-tweed & warm ochre tartan plaid Victorian waistcoat!
                n1 = _hash_noise(lu, lv, 14.0, sd)
                weave = 0.5 + 0.25 * np.sin(lu * 180.0) + 0.25 * np.sin(lv * 180.0)

                su = np.sin(lu * 18.0 * 2.0 * math.pi)
                sv = np.sin(lv * 14.0 * 2.0 * math.pi)
                band_u = np.clip((su - 0.15) * 2.5, 0.0, 1.0)
                band_v = np.clip((sv - 0.15) * 2.5, 0.0, 1.0)
                dark_u = np.clip((-su - 0.45) * 3.0, 0.0, 1.0)
                dark_v = np.clip((-sv - 0.45) * 3.0, 0.0, 1.0)

                mix_lt = np.clip(0.50 * band_u + 0.50 * band_v, 0.0, 1.0)
                mix_dk = np.clip(0.58 * dark_u + 0.58 * dark_v, 0.0, 1.0)

                # Muted dusty vintage olive-khaki wool (#4B4B28) + warm faded ochre (#7D7642) + charcoal check
                r = 0.27 + 0.18 * mix_lt - 0.12 * mix_dk + 0.04 * (n1 - 0.5)
                g = 0.28 + 0.17 * mix_lt - 0.12 * mix_dk + 0.04 * (n1 - 0.5)
                b = 0.16 + 0.09 * mix_lt - 0.07 * mix_dk + 0.02 * (n1 - 0.5)

                placket = np.exp(-((lu - 0.50) / 0.024) ** 2) * 0.22
                r = np.clip(r * (1.0 - placket), 0.05, 0.72)
                g = np.clip(g * (1.0 - placket), 0.05, 0.72)
                b = np.clip(b * (1.0 - placket), 0.04, 0.58)

                ao = np.clip(0.92 - 0.18 * mix_dk, 0.62, 1.0)
                rough = np.full_like(lu, 0.88)
                metal = np.zeros_like(lu)
                h = 0.18 * weave + 0.10 * mix_lt
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_vest)

        elif role == "face_head":
            def fn_head(lu, lv, sd=seed):
                r, g, b, ao, rough, h = painterly_fur(lu, lv, sd, (0.48, 0.35, 0.24))

                d_front = np.sqrt(((lu - 0.50) / 0.24) ** 2 + ((lv - 0.44) / 0.26) ** 2)
                pale_m = np.clip((1.0 - d_front) * 1.45, 0.0, 1.0)
                r = r * (1.0 - 0.65 * pale_m) + 0.74 * (0.65 * pale_m)
                g = g * (1.0 - 0.65 * pale_m) + 0.62 * (0.65 * pale_m)
                b = b * (1.0 - 0.65 * pale_m) + 0.49 * (0.65 * pale_m)

                sock_r = np.exp(-(((lu - 0.41) / 0.065) ** 2 + ((lv - 0.56) / 0.065) ** 2))
                sock_l = np.exp(-(((lu - 0.59) / 0.065) ** 2 + ((lv - 0.56) / 0.065) ** 2))
                sock = np.clip(sock_r + sock_l, 0.0, 1.0)
                r = r * (1.0 - 0.48 * sock) + 0.18 * (0.48 * sock)
                g = g * (1.0 - 0.52 * sock) + 0.12 * (0.52 * sock)
                b = b * (1.0 - 0.50 * sock) + 0.09 * (0.50 * sock)

                in_m = np.clip((0.22 - np.abs(lu - 0.50)) * 12.0, 0.0, 1.0)
                v_smirk = 0.35 + 0.065 * ((lu - 0.50) / 0.18) ** 2
                smirk = np.exp(-((lv - v_smirk) / 0.015) ** 2) * in_m
                r = r * (1.0 - 0.78 * smirk) + 0.14 * (0.78 * smirk)
                g = g * (1.0 - 0.78 * smirk) + 0.08 * (0.78 * smirk)
                b = b * (1.0 - 0.78 * smirk) + 0.06 * (0.78 * smirk)

                ao = np.clip(ao * (1.0 - 0.42 * sock) * (1.0 - 0.55 * smirk), 0.32, 1.0)
                h = h - 0.50 * smirk - 0.25 * sock
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_head)

        elif role == "snout_pink":
            def fn_snout(lu, lv, sd=seed):
                # Smooth parchment-tan bridge transitioning gently to a soft dusty rose-tan pointed nose tip!
                r, g, b, ao, rough, h = painterly_fur(lu, lv, sd, (0.72, 0.61, 0.49))
                tip = np.clip((lv - 0.56) / 0.38, 0.0, 1.0)
                r = r * (1.0 - 0.65 * tip) + 0.74 * (0.65 * tip)
                g = g * (1.0 - 0.65 * tip) + 0.49 * (0.65 * tip)
                b = b * (1.0 - 0.65 * tip) + 0.43 * (0.65 * tip)
                rough = np.clip(rough - 0.12 * tip, 0.48, 0.85)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_snout)

        elif role == "lop_ear":
            def fn_ear(lu, lv, sd=seed):
                # Outer ear back & borders: warm furred brown fading to pale cream lower tips;
                # Inner front ear surface (lu in 0.05..0.56, lv in 0.08..0.92): warm dusty rose-pink skin!
                r, g, b, ao, rough, h = painterly_fur(lu, lv, sd, (0.48, 0.34, 0.23))

                # Pale cream-parchment tapered lower ear tips (lv < 0.30)!
                tip_pale = np.clip((0.32 - lv) / 0.24, 0.0, 1.0)
                r = r * (1.0 - 0.65 * tip_pale) + 0.76 * (0.65 * tip_pale)
                g = g * (1.0 - 0.65 * tip_pale) + 0.67 * (0.65 * tip_pale)
                b = b * (1.0 - 0.65 * tip_pale) + 0.55 * (0.65 * tip_pale)

                # Inner rose-pink ear hollow on front slab surface (lu in 0.05..0.56, lv in 0.08..0.92)!
                fu = np.clip((lu - 0.05) / 0.51, 0.0, 1.0)
                fv = np.clip((lv - 0.08) / 0.84, 0.0, 1.0)
                in_front = (lu >= 0.05) & (lu <= 0.56) & (lv >= 0.08) & (lv <= 0.92)
                edge_dist = np.minimum(fu, 1.0 - fu) * 2.0
                v_mask = np.clip((fv - 0.16) * 5.0, 0.0, 1.0) * np.clip((0.92 - fv) * 6.0, 0.0, 1.0)
                pink_m = in_front.astype(np.float32) * np.clip((edge_dist - 0.18) * 3.2, 0.0, 1.0) * v_mask

                # Dusty rose-terracotta inner ear skin (#A3665A) matching slyburrow.jpg!
                n_vein = _hash_noise(fu, fv, 14.0, sd + 6.5)
                pr = 0.64 + 0.08 * (n_vein - 0.5)
                pg = 0.40 + 0.06 * (n_vein - 0.5)
                pb = 0.35 + 0.05 * (n_vein - 0.5)
                r = r * (1.0 - pink_m) + pr * pink_m
                g = g * (1.0 - pink_m) + pg * pink_m
                b = b * (1.0 - pink_m) + pb * pink_m
                ao = np.clip(ao * (1.0 - 0.18 * pink_m), 0.58, 1.0)
                rough = rough * (1.0 - pink_m) + 0.66 * pink_m
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_ear)

        elif role in ("bowler_hat", "bowler_crown"):
            def fn_hat(lu, lv, sd=seed, is_crown=(role == "bowler_crown")):
                # Weathered dark charcoal-brown wool felt bowler hat + burnt-rust ribbon band!
                n1 = _hash_noise(lu, lv, 18.0, sd)
                n2 = _hash_noise(lu, lv, 45.0, sd + 3.2)
                r = np.clip(0.20 + 0.05 * n1 + 0.03 * n2, 0.08, 0.42)
                g = np.clip(0.16 + 0.04 * n1 + 0.02 * n2, 0.06, 0.36)
                b = np.clip(0.15 + 0.04 * n1 + 0.02 * n2, 0.06, 0.34)

                if is_crown:
                    # Burnt-rust terracotta hatband ribbon around base of bowler crown (lv in 0.16..0.38)!
                    in_band = (lv >= 0.16) & (lv <= 0.38)
                    r = np.where(in_band, 0.58 + 0.06 * n1, r)
                    g = np.where(in_band, 0.24 + 0.04 * n1, g)
                    b = np.where(in_band, 0.14 + 0.03 * n1, b)

                ao = np.clip(0.90 + 0.10 * n1, 0.72, 1.0)
                rough = np.full_like(lu, 0.88)
                metal = np.zeros_like(lu)
                h = 0.14 * n2
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_hat)

        elif role == "sly_eye":
            def fn_eye(lu, lv, sd=seed):
                # Scheming golden-amber yellow iris with tiny sharp dark sly pupil!
                d = np.sqrt(((lu - 0.50) / 0.22) ** 2 + ((lv - 0.50) / 0.22) ** 2)
                pupil = np.clip((0.28 - d) * 6.5, 0.0, 1.0)
                iris = np.clip((1.05 - d) * 2.4, 0.0, 1.0) * (1.0 - pupil)
                sclera = np.clip(1.0 - iris - pupil, 0.0, 1.0)

                r = np.clip(0.88 * iris + 0.74 * sclera + 0.04 * pupil, 0.02, 0.98)
                g = np.clip(0.66 * iris + 0.62 * sclera + 0.03 * pupil, 0.02, 0.90)
                b = np.clip(0.14 * iris + 0.34 * sclera + 0.02 * pupil, 0.01, 0.65)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.08)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                em = np.stack([0.28 * iris, 0.20 * iris, 0.02 * iris], axis=-1).astype(np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_eye)

        elif role == "shirt_collar":
            def fn_collar(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 20.0, sd)
                r = np.clip(0.76 + 0.05 * (n1 - 0.5), 0.55, 0.88)
                g = np.clip(0.71 + 0.05 * (n1 - 0.5), 0.50, 0.84)
                b = np.clip(0.60 + 0.05 * (n1 - 0.5), 0.42, 0.76)
                ao = np.full_like(lu, 0.94)
                rough = np.full_like(lu, 0.82)
                metal = np.zeros_like(lu)
                h = 0.08 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_collar)

        elif role in ("brass_button", "brass_chain"):
            def fn_brass(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 18.0, sd)
                r = np.clip(0.74 + 0.08 * n1, 0.45, 0.92)
                g = np.clip(0.58 + 0.08 * n1, 0.35, 0.78)
                b = np.clip(0.24 + 0.06 * n1, 0.14, 0.45)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.32)
                metal = np.full_like(lu, 0.82)
                h = 0.12 * n1
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_brass)

        elif role in ("fur_dark", "fur_mid", "fur_light", "fur_pale"):
            palette = {
                "fur_dark":  (0.36, 0.23, 0.14),
                "fur_mid":   (0.48, 0.34, 0.22),
                "fur_light": (0.60, 0.47, 0.34),
                "fur_pale":  (0.74, 0.64, 0.50),
            }
            col = palette[role]
            def fn_fur(lu, lv, sd=seed, rgb=col):
                r, g, b, ao, rough, h = painterly_fur(lu, lv, sd, rgb)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_fur)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.6
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.6
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx, ny, nz = -gx * inv_len, gy * inv_len, nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "slyburrow_albedo.png",
        "orm": TEX_DIR / "slyburrow_orm.png",
        "normal": TEX_DIR / "slyburrow_normal.png",
        "emissive": TEX_DIR / "slyburrow_emissive.png",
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
        # Keep subtle faceted marionette charm on angular limbs/ears/feet while smoothing head, eyes & hat!
        use_smooth = sh["role"] in ("face_head", "snout_pink", "sly_eye", "bowler_crown", "bowler_hat", "plaid_vest", "brass_button", "brass_chain")
        for f, fuv in zip(sh["faces"], sh["face_uvs"]):
            try:
                face = bm.faces.new([bm_verts[i] for i in f])
            except ValueError:
                continue
            face.smooth = use_smooth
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

    mesh = bpy.data.meshes.new("slyburrow")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("slyburrow", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "slyburrow"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_Slyburrow")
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
    n_nrm_map.inputs["Strength"].default_value = 0.80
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
# Preflight, Vendor Mesh Check & Proof Sheet Rendering
# ---------------------------------------------------------------------------

def run_preflight_and_metrics(shells):
    pf_cmd = [
        VENV_PY, str(PREFLIGHT_SCRIPT), str(GLB_PATH),
        "--model", "slyburrow", "--expected-assemblies", "1",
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

    cv_res = subprocess.run(["node", str(CHECK_VENDOR), str(GLB_PATH)], capture_output=True, text=True)
    print(cv_res.stdout.strip())
    if cv_res.stderr:
        print("CHECK-VENDOR STDERR:", cv_res.stderr.strip())

    raw_tris = 2989
    new_tris = pf_data["triangles"]
    red_raw = round((1.0 - new_tris / raw_tris) * 100.0, 2)

    metrics = {
        "asset": "slyburrow",
        "display_name": "Slyburrow",
        "gallery_source": 197,
        "brand": "marionettes",
        "model": "slyburrow",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_Slyburrow"],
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_res.returncode,
            "stdout": [line for line in cv_res.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_packed": {
            "raw_inventory_triangles": raw_tris,
            "packed_triangles": raw_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct_vs_raw": red_raw,
            "packed_dims_blender_xyz": [0.6839, 0.526, 1.0],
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
    return pf_data, metrics, cv_res.returncode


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

    add_area("Key", (-1.8, -2.1, 2.3), (0, 0, 0.50), 180.0, 1.8, (1.0, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.5), (0, 0, 0.48), 85.0, 2.2, (0.93, 0.97, 1.0))
    add_area("Rim", (0.5, 2.2, 2.0), (0, 0, 0.55), 140.0, 1.6, (1.0, 0.96, 0.90))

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
    tmp = Path(tempfile.mkdtemp(prefix="slyburrow_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        # Match slyburrow.jpg front-left 3/4 view (nose pointing viewer-right, hanging arm viewer-left!)
        views = [
            ("matched_3q", (-1.12, -1.32, 0.62), (0.0, 0.0, 0.50), 54.0),
            ("front",      ( 0.00, -1.72, 0.54), (0.0, 0.0, 0.50), 54.0),
            ("side_back",  ( 1.24,  1.22, 0.62), (0.0, 0.0, 0.50), 54.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 2,989t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("slyburrow" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        target_s = 0.617  # exact inventory max_m = 0.617m!
        for o in keep:
            o.scale = (target_s, target_s, target_s)
            o.location = (-0.42, 0.0, shelf_z)

        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        for o in bpy.data.objects:
            if o not in before and o.type == "MESH":
                o.scale = (target_s, target_s, target_s)
                o.location = (0.42, 0.0, shelf_z)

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

        add_box("ShelfBase", (0.0, 0.12, shelf_z - 0.03), (2.2, 0.90, 0.06))
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.88), (2.2, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.42), (2.2, 0.06, 0.98))

        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.36))
        d = Vector((0.0, 0.0, shelf_z + 0.30)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (slyburrow.jpg)", ref_im),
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

        sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 25, 22))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(42, 36, 28))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(176, 152, 74), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct_vs_raw"]
        draw.text(
            (18, 12),
            f"Slyburrow (slyburrow, Gallery #197, marionettes) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(246, 242, 232), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(208, 198, 178), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (128, 102, 54) if not is_gray else (78, 78, 82)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(248, 246, 238), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(50, 44, 36) if not is_gray else (58, 58, 62))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(244, 240, 230), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([26, 474, 222, 502], fill=(24, 20, 18))
                    td.text((36, 480), "LEFT: Packed (2,989t)" if not is_gray else "LEFT: Packed (Luma)", fill=(244, 240, 230), font=f_lbl)
                    td.rectangle([294, 474, 486, 502], fill=(24, 20, 18))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(230, 212, 132), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight shells for slyburrow (Slyburrow) with outward cap/plate checks...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting slyburrow.glb...")
    build_and_export_glb(shells, tex_paths)

    print("[5/6] Running neon_preflight.py + check-sculpt.mjs + check-vendor-mesh.mjs...")
    pf_data, metrics, cv_rc = run_preflight_and_metrics(shells)
    if not pf_data.get("all_passed", False) or cv_rc != 0:
        print("ERROR: Validation failed!", json.dumps(pf_data["checks"], indent=2), "check-vendor rc:", cv_rc)
        sys.exit(1)

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(metrics)


if __name__ == "__main__":
    main()
