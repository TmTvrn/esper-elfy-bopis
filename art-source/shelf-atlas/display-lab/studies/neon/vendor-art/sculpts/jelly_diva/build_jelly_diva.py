#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   jelly_diva (Madame Aspic)
  Source:  Gallery #73 (Runway, scenery/attic.glb, 6,807 packed tris across jelly_diva + jelly_diva_shell)
  Output:  jelly_diva.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("jelly_diva"), 1 mesh, 1 OPAQUE PBR material ("M_JellyDiva")
  - extras: {"model": "jelly_diva", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/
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

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_diva")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "jelly_diva.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/jelly_diva.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Helpers
# ---------------------------------------------------------------------------

def _ensure_outward(verts, faces):
    """Compute signed volume; flip face winding if negative."""
    vol = 0.0
    for f in faces:
        v0 = verts[f[0]]
        for k in range(1, len(f) - 1):
            v1 = verts[f[k]]
            v2 = verts[f[k + 1]]
            vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        vol = -vol
    return verts, faces, vol


def make_uv_grid_quads(verts, rings, segs, cap_bottom=True, cap_top=True, closed_u=True):
    """
    Create watertight triangulated faces + per-face UV coordinates (u in [0,1], v in [0,1])
    for a loft of `rings` closed rings (each `segs` verts), optionally capped at south/north poles.
    Vertex layout:
      - if cap_bottom: idx 0 is south pole, rings start at 1
      - else: rings start at 0
      - if cap_top: last idx is north pole
    Returns (faces, face_uvs).
    """
    faces = []
    face_uvs = []
    ring_start = 1 if cap_bottom else 0
    total_v_steps = (rings - 1) + (1 if cap_bottom else 0) + (1 if cap_top else 0)
    v_offset = 1 if cap_bottom else 0

    # South pole cap
    if cap_bottom:
        v0 = 0.0
        v1 = 1.0 / total_v_steps
        for s in range(segs):
            s_next = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = 0.5 * (u0 + u1)
            i_b = ring_start + s
            i_bn = ring_start + s_next
            faces.append([0, i_bn, i_b])
            face_uvs.append([(um, v0), (u1, v1), (u0, v1)])

    # Middle ring strips
    for r in range(rings - 1):
        va = (r + v_offset) / total_v_steps
        vb = (r + 1 + v_offset) / total_v_steps
        r0 = ring_start + r * segs
        r1 = ring_start + (r + 1) * segs
        for s in range(segs):
            s_next = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            a = r0 + s
            b = r0 + s_next
            c = r1 + s_next
            d = r1 + s
            faces.append([a, b, c])
            face_uvs.append([(u0, va), (u1, va), (u1, vb)])
            faces.append([a, c, d])
            face_uvs.append([(u0, va), (u1, vb), (u0, vb)])

    # North pole cap
    if cap_top:
        np_idx = len(verts) - 1
        r_last = ring_start + (rings - 1) * segs
        va = (rings - 1 + v_offset) / total_v_steps
        vb = 1.0
        for s in range(segs):
            s_next = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = 0.5 * (u0 + u1)
            a = r_last + s
            b = r_last + s_next
            faces.append([a, b, np_idx])
            face_uvs.append([(u0, va), (u1, va), (um, vb)])

    return faces, face_uvs


def make_lathe(profile_rz, segs=16, center=(0, 0, 0), rot_euler=(0, 0, 0),
               scale_xy=(1.0, 1.0), angle_offset=0.0, ring_fn=None):
    """
    Build a watertight closed lathe mesh from profile_rz = [(r, z), ...].
    First and last points with r > 0 get flat/rounded pole caps automatically.
    theta=0 aligns with -Y (front) when angle_offset=0:
      x = r * sin(theta), y = -r * cos(theta)
    so u=0.5 is back (+Y) and u=0/1 is front (-Y), or shift angle_offset=pi so u=0.5 is front (-Y)!
    We use angle_offset=pi by default so u=0.5 sits dead center on the FRONT (-Y) face with no UV seam!
    """
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy = scale_xy

    # Ensure strictly positive radii for rings; add south/north pole
    z_bot = profile_rz[0][1]
    z_top = profile_rz[-1][1]
    verts = []
    # South pole
    p_s = rot_m @ Vector((0.0, 0.0, z_bot)) + Vector((cx, cy, cz))
    verts.append(p_s)

    for r_idx, (rad, z) in enumerate(profile_rz):
        r_eff = max(rad, 1e-4)
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi + angle_offset
            # th = pi -> sin=0, -cos=+1 (back); th = 2*pi -> sin=0, -cos=-1 (front) -> u=0.5 is front (-Y)!
            # Wait: at s=0, th=pi -> y = +r (back). At s=segs/2, th=2*pi -> y = -r (front)!
            # Right-hand check: s increases -> th increases -> x = r*sin(th) goes negative at pi+eps,
            # at th=2*pi (front), sin(2pi+eps)>0 (+X), so u increases from -X (viewer left) to +X (viewer right) across FRONT!
            x = r_eff * math.sin(th) * sx
            y = -r_eff * math.cos(th) * sy
            v_loc = Vector((x, y, z))
            if ring_fn is not None:
                v_loc = ring_fn(v_loc, r_idx, s, th)
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))

    # North pole
    p_n = rot_m @ Vector((0.0, 0.0, z_top)) + Vector((cx, cy, cz))
    verts.append(p_n)

    faces, face_uvs = make_uv_grid_quads(verts, len(profile_rz), segs, cap_bottom=True, cap_top=True)
    # Check signed volume & preserve UV pairing if flipped
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol


def make_sphere(center, radius, segs=16, rings=9, scale=(1.0, 1.0, 1.0), rot_euler=(0, 0, 0), deform_fn=None):
    """Watertight UV sphere with u=0.5 facing -Y (front)."""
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
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol


def make_torus(center, major_r, minor_r, major_segs=20, minor_segs=8, rot_euler=(0, 0, 0), scale=(1, 1, 1)):
    """Watertight torus ring."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy, sz = scale
    verts = []
    for i in range(major_segs):
        th = 2.0 * math.pi * i / major_segs
        ct, st = math.cos(th), math.sin(th)
        for j in range(minor_segs):
            ph = 2.0 * math.pi * j / minor_segs
            cp, sp = math.cos(ph), math.sin(ph)
            rr = major_r + minor_r * cp
            v_loc = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))

    faces = []
    face_uvs = []
    for i in range(major_segs):
        inext = (i + 1) % major_segs
        u0 = i / major_segs
        u1 = (i + 1) / major_segs
        for j in range(minor_segs):
            jnext = (j + 1) % minor_segs
            v0 = j / minor_segs
            v1 = (j + 1) / minor_segs
            a = i * minor_segs + j
            b = inext * minor_segs + j
            c = inext * minor_segs + jnext
            d = i * minor_segs + jnext
            faces.append([a, b, c])
            face_uvs.append([(u0, v0), (u1, v0), (u1, v1)])
            faces.append([a, c, d])
            face_uvs.append([(u0, v0), (u1, v1), (u0, v1)])

    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol


def catmull_rom_sample(pts, samples_per_seg=4):
    """Smooth Catmull-Rom spline sampling through control points."""
    p = [Vector(pt) for pt in pts]
    if len(p) < 2:
        return p
    ext = [p[0] + (p[0] - p[1])] + p + [p[-1] + (p[-1] - p[-2])]
    out = []
    for i in range(len(p) - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        n = samples_per_seg
        for k in range(n):
            t = k / n
            t2 = t * t
            t3 = t2 * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(pt)
    out.append(p[-1].copy())
    return out


def make_tube(points, radii, segs=10, cap_round=0.6, aspect_xy=(1.0, 1.0), up_hint=None):
    """
    Build a watertight smooth parallel-transport tube along `points` with matching `radii`.
    `cap_round` adds rounded dome poles at start and end.
    """
    pts = [Vector(p) for p in points]
    n = len(pts)
    assert n == len(radii) and n >= 2

    # Compute tangents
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

    # Initial frame
    if up_hint is not None:
        ref = Vector(up_hint).normalized()
    else:
        ref = Vector((0, -1, 0)) if abs(tans[0].y) < 0.85 else Vector((1, 0, 0))
    n0 = (ref - tans[0] * ref.dot(tans[0]))
    if n0.length < 1e-6:
        ref = Vector((1, 0, 0))
        n0 = (ref - tans[0] * ref.dot(tans[0]))
    n_vec = n0.normalized()
    b_vec = tans[0].cross(n_vec).normalized()

    frames = [(n_vec, b_vec)]
    for i in range(1, n):
        t_prev = tans[i - 1]
        t_cur = tans[i]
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
    verts = []
    # Start dome pole
    p_start = pts[0] - tans[0] * (radii[0] * cap_round)
    verts.append(p_start)

    for i in range(n):
        nv, bv = frames[i]
        r = max(radii[i], 1e-4)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            offset = nv * (math.cos(th) * r * ax) + bv * (math.sin(th) * r * ay)
            verts.append(pts[i] + offset)

    # End dome pole
    p_end = pts[-1] + tans[-1] * (radii[-1] * cap_round)
    verts.append(p_end)

    faces, face_uvs = make_uv_grid_quads(verts, n, segs, cap_bottom=True, cap_top=True)
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol


def make_ruffled_bell_sleeve(shoulder_pt, mouth_pt, axis_dir, segs=24):
    """
    Build Madame Aspic's signature giant ruffled translucent-look ruby jellyfish trumpet bell sleeve!
    Single continuous watertight thick-walled closed manifold shell:
      - 6 smooth broad couture scallops across 24 angular segments (4 segs/wave -> buttery rounded lobes)
      - Strictly separated outer vs inner radius by >= 0.022 everywhere -> zero crossings/opposing normals
    """
    p0 = Vector(shoulder_pt)
    p1 = Vector(mouth_pt)
    fwd = (p1 - p0).normalized()
    up_ref = Vector((0.0, 0.0, 1.0))
    right = fwd.cross(up_ref).normalized()
    up = right.cross(fwd).normalized()

    L = (p1 - p0).length

    stations = [
        # Outer arm -> flared trumpet exterior
        (0.03, 0.042, 0.000, 0.000),
        (0.24, 0.048, 0.001, 0.000),
        (0.48, 0.082, 0.005, 0.002),
        (0.72, 0.136, 0.012, 0.006),
        (0.95, 0.194, 0.018, 0.009),
        # Thick rounded glossy ruffled lip
        (1.015, 0.188, 0.017, 0.009),
        (1.005, 0.166, 0.015, 0.008),
        # Deep concave inner cavity wall (cleanly >= 0.024 inside outer wall!)
        (0.83, 0.128, 0.009, 0.004),
        (0.58, 0.072, 0.003, 0.001),
        (0.32, 0.022, 0.000, 0.000),
    ]

    def spine_center(t):
        return p0 + fwd * (t * L) + up * (0.016 * math.sin(math.pi * min(t, 1.0)))

    verts = []
    verts.append(p0 - fwd * 0.016)

    n_lobes = 6  # 24 / 6 = 4 segs per wave -> lush, smoothly rounded jellyfish bell ruffles!
    for st_idx, (t_ax, r_base, r_amp, z_amp) in enumerate(stations):
        c = spine_center(t_ax)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            wave = math.sin(n_lobes * th + 0.3)
            r = r_base + r_amp * wave
            rx = r * 0.94
            rz = r * 1.08
            dz_ax = z_amp * math.cos(n_lobes * th + 0.3)
            pt = c + right * (rx * math.cos(th)) + up * (rz * math.sin(th)) + fwd * dz_ax
            verts.append(pt)

    verts.append(spine_center(0.28))

    faces, face_uvs = make_uv_grid_quads(verts, len(stations), segs, cap_bottom=True, cap_top=True)
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol
    return verts, faces, face_uvs, vol, spine_center, fwd, right, up, L


# ---------------------------------------------------------------------------
# Assemble Complete Madame Aspic (jelly_diva) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Madame Aspic (`jelly_diva`).
    Coordinate convention:
      - Facing -Y (front), viewer's left is -X, viewer's right is +X, up is +Z.
      - Grounded on Z = 0.0, scaled to max_extent == 1.0 later.
    Returns list of dicts: {name, role, verts, faces, face_uvs, vol}.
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
    # 1. CHUNKY WHITE PLATFORM ANKLE BOOTS (Z = 0.000 .. 0.185)
    #    Viewer's left boot (-X, planted forward), viewer's right boot (+X, angled slightly out)
    # =========================================================================
    def add_boot(side_tag, bx, by, yaw_deg, pitch_ankle_deg):
        yaw = math.radians(yaw_deg)
        # Chunky lug platform sole (flat bottom at Z=0.000, thick rounded sides)
        sole_prof = [
            (0.044, 0.000),
            (0.054, 0.010),
            (0.053, 0.032),
            (0.042, 0.045),
        ]
        def sole_shape(v, ri, si, th):
            if v.y < 0:
                v.y *= 1.52
                v.x *= 0.95
            else:
                v.y *= 1.15
                v.x *= 0.84
            if ri in (1, 2):
                lug = 1.0 + 0.04 * math.cos(10.0 * th)
                v.x *= lug
                v.y *= lug
            return v

        add_shell(
            f"boot_sole_{side_tag}", "white_boot_sole",
            make_lathe(sole_prof, segs=10, center=(bx, by, 0.0), rot_euler=(0, 0, yaw), ring_fn=sole_shape)
        )

        # Glossy white rounded toe box + vamp + heel counter (Z = 0.032 .. 0.102)
        upper_prof = [
            (0.038, 0.034),
            (0.048, 0.056),
            (0.043, 0.082),
            (0.032, 0.100),
        ]
        def upper_shape(v, ri, si, th):
            if v.y < 0:
                toe_len = 1.48 - 0.14 * ri
                v.y *= max(1.02, toe_len)
                v.x *= 0.90
                if ri >= 2:
                    v.z -= 0.010 * (-v.y / 0.06)
            else:
                v.y *= 1.06
                v.x *= 0.84
            return v

        add_shell(
            f"boot_upper_{side_tag}", "white_boot",
            make_lathe(upper_prof, segs=10, center=(bx, by, 0.0), rot_euler=(0, 0, yaw), ring_fn=upper_shape)
        )

        # Clear-vinyl upper boot shaft filled with glowing ruby jelly + meniscus + white trim!
        tilt_x = math.radians(pitch_ankle_deg)
        shaft_prof = [
            (0.034, 0.000),
            (0.038, 0.045),
            (0.042, 0.096),
        ]
        add_shell(
            f"boot_shaft_{side_tag}", "boot_jelly_shaft",
            make_lathe(shaft_prof, segs=10, center=(bx, by + 0.008, 0.076),
                       rot_euler=(0.0, tilt_x, yaw), scale_xy=(0.94, 1.05))
        )

        # Glossy white top boot cuff collar rim
        cuff_prof = [
            (0.036, -0.008),
            (0.047, 0.003),
            (0.036, 0.014),
        ]
        cuff_x = bx + math.sin(tilt_x) * 0.092
        cuff_z = 0.076 + math.cos(tilt_x) * 0.092
        add_shell(
            f"boot_cuff_{side_tag}", "white_boot",
            make_lathe(cuff_prof, segs=10, center=(cuff_x, by + 0.008, cuff_z),
                       rot_euler=(0.0, tilt_x, yaw), scale_xy=(0.95, 1.06))
        )
        return Vector((cuff_x, by + 0.008, cuff_z))

    top_l = add_boot("l", bx=-0.068, by=0.055, yaw_deg=10.0, pitch_ankle_deg=-2.0)
    top_r = add_boot("r", bx=0.088, by=0.085, yaw_deg=-28.0, pitch_ankle_deg=-14.0)

    # =========================================================================
    # 2. RUBY JELLY ANKLES (Z = 0.160 .. 0.248)
    # =========================================================================
    knee_l = Vector((-0.072, 0.025, 0.355))
    knee_r = Vector((-0.008, -0.010, 0.338))

    hem_l = top_l.lerp(knee_l, 0.44)
    add_shell("ankle_l", "jelly_skin", make_tube(
        [top_l - Vector((0, 0, 0.018)), top_l.lerp(hem_l, 0.5), hem_l + Vector((0, 0, 0.018))],
        [0.030, 0.031, 0.034], segs=8, cap_round=0.4
    ))

    hem_r = top_r.lerp(knee_r, 0.46)
    add_shell("ankle_r", "jelly_skin", make_tube(
        [top_r - Vector((0, 0, 0.018)), top_r.lerp(hem_r, 0.5), hem_r + Vector((0, 0, 0.018))],
        [0.030, 0.031, 0.035], segs=8, cap_round=0.4
    ))

    # =========================================================================
    # 3. GLOSSY BLACK PATENT LEATHER CAPRI PANTS (Z = 0.220 .. 0.535)
    # =========================================================================
    hip_l = Vector((-0.092, 0.065, 0.478))
    hip_r = Vector((0.024, 0.058, 0.462))

    calf_l_pts = [
        hem_l - Vector((0, 0, 0.006)),
        hem_l.lerp(knee_l, 0.48) + Vector((-0.004, 0.005, 0.0)),
        knee_l + Vector((0, 0, 0.014)),
    ]
    add_shell("calf_l", "patent_black", make_tube(calf_l_pts, [0.039, 0.045, 0.046], segs=10, cap_round=0.45))

    calf_r_pts = [
        hem_r - Vector((0, 0, 0.006)),
        hem_r.lerp(knee_r, 0.48) + Vector((0.006, 0.005, 0.0)),
        knee_r + Vector((0, 0, 0.014)),
    ]
    add_shell("calf_r", "patent_black", make_tube(calf_r_pts, [0.039, 0.046, 0.048], segs=10, cap_round=0.45))

    thigh_l_pts = [
        knee_l - Vector((0, 0, 0.012)),
        knee_l.lerp(hip_l, 0.48) + Vector((-0.018, -0.004, 0.0)),
        hip_l + Vector((0.014, 0.0, 0.012)),
    ]
    add_shell("thigh_l", "patent_black", make_tube(thigh_l_pts, [0.048, 0.068, 0.068], segs=10, cap_round=0.5))

    thigh_r_pts = [
        knee_r - Vector((0, 0, 0.012)),
        knee_r.lerp(hip_r, 0.50) + Vector((0.008, -0.010, 0.0)),
        hip_r + Vector((-0.008, 0.0, 0.012)),
    ]
    add_shell("thigh_r", "patent_black", make_tube(thigh_r_pts, [0.050, 0.066, 0.064], segs=10, cap_round=0.5))

    # Smooth hourglass hip sway (sleek taper into waist so corset V-hem stays 100% visible!)
    pelvis_prof = [
        (0.066, -0.064),
        (0.098, -0.024),
        (0.104, 0.008),
        (0.082, 0.042),
        (0.058, 0.064),
    ]
    def pelvis_shape(v, ri, si, th):
        if v.x < 0:
            v.x *= 1.15
            v.z += 0.010 * (-v.x / 0.12)
        else:
            v.x *= 0.94
        v.y *= 0.80
        if v.y > 0:
            v.y *= 1.10
        return v

    add_shell(
        "pelvis_hips", "patent_black",
        make_lathe(pelvis_prof, segs=14, center=(-0.034, 0.066, 0.472),
                   rot_euler=(math.radians(-4), math.radians(12), math.radians(-8)),
                   ring_fn=pelvis_shape)
    )

    # =========================================================================
    # 4. BLACK COUTURE CORSET BODICE + WHITE PIPING + SILVER ZIPPER (Z = 0.505 .. 0.720)
    # =========================================================================
    corset_center = Vector((0.022, 0.058, 0.614))
    # Slight upward chest tilt (-4 deg X) catches key light cleanly across white piping & silver zipper!
    corset_rot = (math.radians(-4), math.radians(-14), math.radians(-8))
    corset_prof = [
        (0.062, -0.098),
        (0.072, -0.060),
        (0.066, -0.022),
        (0.080, 0.020),
        (0.092, 0.056),
        (0.080, 0.084),
    ]
    def corset_shape(v, ri, si, th):
        v.x *= 1.05
        v.y *= 0.86
        if v.y < 0 and ri in (4, 5):
            side_lobe = math.exp(-((abs(v.x) - 0.044) / 0.036) ** 2)
            v.y -= 0.024 * side_lobe
            if ri == 5:
                center_dip = math.exp(-(v.x / 0.024) ** 2)
                v.z -= 0.016 * center_dip
        if v.y < 0 and ri in (0, 1):
            center_v = math.exp(-(v.x / 0.048) ** 2)
            v.z -= 0.018 * center_v
        return v

    add_shell(
        "corset_torso", "corset_black",
        make_lathe(corset_prof, segs=16, center=corset_center, rot_euler=corset_rot, ring_fn=corset_shape)
    )

    corset_m = Euler(corset_rot, 'XYZ').to_matrix()
    zip_pos = corset_center + corset_m @ Vector((0.002, -0.084, 0.046))
    add_shell(
        "zipper_pull", "silver_metal",
        make_sphere(zip_pos, 0.011, segs=6, rings=3, scale=(0.55, 0.45, 1.35), rot_euler=corset_rot)
    )

    for stag, sx_sign in [("l", -1.0), ("r", 1.0)]:
        strap_local = [
            Vector((sx_sign * 0.056, -0.066, 0.068)),
            Vector((sx_sign * 0.070, -0.032, 0.118)),
            Vector((sx_sign * 0.070, 0.020, 0.128)),
            Vector((sx_sign * 0.060, 0.055, 0.072)),
        ]
        strap_world = [corset_center + corset_m @ p for p in strap_local]
        add_shell(
            f"strap_{stag}", "corset_strap",
            make_tube(strap_world, [0.0090] * len(strap_world), segs=5, cap_round=0.4, aspect_xy=(1.25, 0.55))
        )

    # =========================================================================
    # 5. GLOWING RUBY-JELLY UPPER CHEST, NECK, WHITE CHOKER & SILVER O-RING
    # =========================================================================
    chest_pos = corset_center + corset_m @ Vector((0.0, 0.002, 0.098))
    chest_prof = [
        (0.060, -0.034),
        (0.086, 0.004),
        (0.076, 0.036),
        (0.042, 0.056),
    ]
    add_shell(
        "jelly_chest", "jelly_chest",
        make_lathe(chest_prof, segs=12, center=chest_pos, rot_euler=corset_rot, scale_xy=(1.10, 0.82))
    )

    neck_base = corset_center + corset_m @ Vector((0.0, 0.002, 0.135))
    neck_top = corset_center + corset_m @ Vector((0.008, -0.006, 0.200))
    add_shell(
        "jelly_neck", "jelly_skin",
        make_tube([neck_base, neck_base.lerp(neck_top, 0.5), neck_top], [0.031, 0.029, 0.031], segs=8, cap_round=0.4)
    )

    choker_pos = neck_base.lerp(neck_top, 0.45)
    choker_rot = (math.radians(-4), math.radians(-12), math.radians(-8))
    choker_prof = [
        (0.032, -0.013),
        (0.038, 0.000),
        (0.032, 0.013),
    ]
    add_shell(
        "white_choker", "white_choker",
        make_lathe(choker_prof, segs=12, center=choker_pos, rot_euler=choker_rot, scale_xy=(1.02, 1.06))
    )

    choker_m = Euler(choker_rot, 'XYZ').to_matrix()
    oring_pos = choker_pos + choker_m @ Vector((0.0, -0.040, -0.016))
    add_shell(
        "choker_ring", "silver_metal",
        make_torus(oring_pos, major_r=0.014, minor_r=0.0038, major_segs=10, minor_segs=4,
                   rot_euler=(math.radians(82), math.radians(-12), math.radians(-8)))
    )

    # =========================================================================
    # 6. ROUND GLOSSY RUBY-JELLY HEAD WITH EMISSIVE EYES & BEAMING SMILE
    # =========================================================================
    head_c = neck_top + Vector((0.010, -0.008, 0.046))
    head_rot = (math.radians(0), math.radians(-10), math.radians(-12))
    add_shell(
        "jelly_head", "jelly_head",
        make_sphere(head_c, radius=0.081, segs=16, rings=8, scale=(1.06, 0.98, 0.94), rot_euler=head_rot)
    )
    head_m = Euler(head_rot, 'XYZ').to_matrix()

    # =========================================================================
    # 7. HIGH SWEEPING GELATINOUS PONYTAIL + HAIR TIE + DRIPPING BANGS
    #    Billowing lush S-curves wide to viewer's right (+X) matching jelly_diva.jpg!
    # =========================================================================
    tie_pos = head_c + head_m @ Vector((0.044, 0.018, 0.068))
    tie_rot = (math.radians(-15), math.radians(38), math.radians(-15))
    add_shell(
        "hair_tie", "dark_metal",
        make_torus(tie_pos, major_r=0.025, minor_r=0.0085, major_segs=10, minor_segs=4, rot_euler=tie_rot)
    )

    def make_jelly_strand(name, ctrl_pts, r_base, r_mid, r_neck, r_drop, segs=6, sps=2):
        pts = catmull_rom_sample(ctrl_pts, samples_per_seg=sps)
        n = len(pts)
        radii = []
        for i in range(n):
            t = i / (n - 1)
            if t < 0.70:
                u = t / 0.70
                r = r_base * (1.0 - u) + r_mid * u + 0.005 * math.sin(math.pi * u)
            elif t < 0.85:
                u = (t - 0.70) / 0.15
                r = r_mid * (1.0 - u) + r_neck * u
            else:
                u = (t - 0.85) / 0.15
                r = r_neck + (r_drop - r_neck) * math.sin(math.pi * min(1.0, u * 0.88))
            radii.append(max(r, 0.0045))
        add_shell(name, "jelly_hair", make_tube(pts, radii, segs=segs, cap_round=0.75))

    # Wide billowing S-curve cascade sweeping generously right (+X) with outward-flaring drip tips
    make_jelly_strand("pony_0", [
        tie_pos + Vector((-0.012, 0.004, -0.012)),
        tie_pos + Vector((0.085, 0.010, 0.086)),
        tie_pos + Vector((0.235, 0.022, 0.052)),
        tie_pos + Vector((0.305, 0.020, -0.022)),
    ], r_base=0.027, r_mid=0.014, r_neck=0.006, r_drop=0.014, segs=6, sps=2)

    make_jelly_strand("pony_1", [
        tie_pos + Vector((-0.008, 0.000, -0.010)),
        tie_pos + Vector((0.115, -0.008, 0.052)),
        tie_pos + Vector((0.245, -0.004, -0.042)),
        tie_pos + Vector((0.342, 0.006, -0.115)),
    ], r_base=0.028, r_mid=0.015, r_neck=0.006, r_drop=0.014, segs=6, sps=2)

    make_jelly_strand("pony_2", [
        tie_pos + Vector((-0.006, 0.010, -0.014)),
        tie_pos + Vector((0.110, 0.024, 0.018)),
        tie_pos + Vector((0.215, 0.032, -0.105)),
        tie_pos + Vector((0.310, 0.024, -0.205)),
    ], r_base=0.026, r_mid=0.014, r_neck=0.006, r_drop=0.014, segs=6, sps=2)

    make_jelly_strand("pony_3", [
        tie_pos + Vector((-0.010, 0.015, -0.018)),
        tie_pos + Vector((0.082, 0.036, -0.016)),
        tie_pos + Vector((0.165, 0.040, -0.155)),
        tie_pos + Vector((0.245, 0.030, -0.275)),
    ], r_base=0.025, r_mid=0.014, r_neck=0.006, r_drop=0.015, segs=6, sps=2)

    make_jelly_strand("pony_4", [
        tie_pos + Vector((-0.018, 0.012, -0.012)),
        tie_pos + Vector((0.058, 0.038, 0.085)),
        tie_pos + Vector((0.195, 0.054, 0.024)),
        tie_pos + Vector((0.242, 0.048, -0.095)),
    ], r_base=0.025, r_mid=0.014, r_neck=0.006, r_drop=0.014, segs=6, sps=2)

    bang_root = head_c + head_m @ Vector((-0.015, -0.010, 0.062))
    make_jelly_strand("bang_0", [
        bang_root + Vector((0.015, 0.005, -0.008)),
        bang_root + Vector((-0.068, -0.010, 0.004)),
        bang_root + Vector((-0.118, -0.018, -0.088)),
    ], r_base=0.017, r_mid=0.009, r_neck=0.005, r_drop=0.009, segs=5, sps=2)

    make_jelly_strand("bang_1", [
        bang_root + Vector((0.010, -0.005, -0.010)),
        bang_root + Vector((-0.056, -0.026, -0.024)),
        bang_root + Vector((-0.088, -0.028, -0.106)),
    ], r_base=0.015, r_mid=0.008, r_neck=0.005, r_drop=0.009, segs=5, sps=2)

    # =========================================================================
    # 8. RIGHT ARM (VIEWER'S RIGHT, +X) — GRACEFUL CHEEK-REST POSE
    # =========================================================================
    sh_r = corset_center + corset_m @ Vector((0.084, 0.002, 0.095))
    elbow_r = Vector((0.205, 0.048, 0.628))
    wrist_r = head_c + head_m @ Vector((0.078, -0.020, -0.036))

    add_shell("arm_r_upper", "jelly_skin", make_tube(
        [sh_r - Vector((0.015, 0, 0)), sh_r.lerp(elbow_r, 0.52) + Vector((0.014, 0.005, 0.0)), elbow_r],
        [0.031, 0.027, 0.026], segs=8, cap_round=0.55
    ))

    add_shell("arm_r_fore", "jelly_skin", make_tube(
        [elbow_r - Vector((0.004, 0, 0.004)), elbow_r.lerp(wrist_r, 0.5) + Vector((0.012, -0.018, -0.008)), wrist_r],
        [0.026, 0.023, 0.017], segs=8, cap_round=0.55
    ))

    palm_r = wrist_r + head_m @ Vector((0.002, -0.008, 0.020))
    add_shell("hand_r", "jelly_skin", make_sphere(
        palm_r, 0.021, segs=8, rings=4, scale=(0.68, 0.85, 1.25), rot_euler=head_rot
    ))
    for fi, (df_y, df_z, flen) in enumerate([(-0.012, 0.028, 0.034), (0.000, 0.032, 0.038), (0.012, 0.026, 0.032)]):
        f_base = palm_r + head_m @ Vector((-0.002, df_y * 0.7, 0.012))
        f_mid = palm_r + head_m @ Vector((-0.008, df_y, df_z * 0.65))
        f_tip = palm_r + head_m @ Vector((-0.016, df_y * 0.9, df_z + flen * 0.35))
        add_shell(f"rf_{fi}", "jelly_skin", make_tube(
            [f_base, f_mid, f_tip], [0.0072, 0.0065, 0.0050], segs=5, cap_round=0.6
        ))

    # =========================================================================
    # 9. SIGNATURE HERO FEATURE: GIANT RUFFLED JELLY MEGAPHONE BELL SLEEVE
    #    Extended proudly left (-X) & forward (-Y) with 6 smooth couture ruffles
    #    + 5 prominently visible graduated pearly-pink bubbles clinging to inner cavity!
    # =========================================================================
    sh_l = corset_center + corset_m @ Vector((-0.074, -0.005, 0.102))
    mouth_l = Vector((-0.318, -0.175, 0.780))

    bell_res = make_ruffled_bell_sleeve(sh_l, mouth_l, mouth_l - sh_l, segs=24)
    add_shell("bell_arm_sleeve", "jelly_bell", bell_res)
    spine_center, fwd, right, up, L = bell_res[4:]

    # Graduated arc of 5 glossy pink pearls descending inside the dark crimson cavity wall facing -Y!
    # Angle ~ -1.35..+1.25 rad sits cleanly on the visible back-inner bowl wall from Front & Matched 3/4!
    bubble_specs = [
        (0.50, -1.15, 0.015),
        (0.62, -0.65, 0.020),
        (0.73, -0.10, 0.027),
        (0.83,  0.48, 0.035),
        (0.92,  1.08, 0.043),
    ]

    def interp_inner_r(t_ax):
        pts_ir = [(0.32, 0.022), (0.58, 0.072), (0.83, 0.128), (1.005, 0.166)]
        for k in range(len(pts_ir) - 1):
            t0, r0 = pts_ir[k]
            t1, r1 = pts_ir[k + 1]
            if t0 <= t_ax <= t1:
                u = (t_ax - t0) / (t1 - t0)
                return r0 * (1.0 - u) + r1 * u
        return 0.13

    for bi, (t_ax, ang, brad) in enumerate(bubble_specs):
        r_wall = interp_inner_r(t_ax)
        r_off = max(0.0, r_wall - 0.45 * brad)
        rx = r_off * 0.94
        rz = r_off * 1.08
        b_center = spine_center(t_ax) + right * (rx * math.cos(ang)) + up * (rz * math.sin(ang))
        add_shell(f"bell_bubble_{bi}", "jelly_bubble", make_sphere(b_center, brad, segs=8, rings=4))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """
    Assign guaranteed non-overlapping [u0, v0, u1, v1] UV rectangles in [0.005, 0.995]^2
    for every shell in `shells`. Every island gets generous texel density and >= 0.006 gutter.
    """
    rects = {}

    # Top row (V: 0.745 .. 0.994): Hero bell sleeve + Head + Corset
    rects["bell_arm_sleeve"] = (0.006, 0.745, 0.440, 0.994)
    rects["jelly_head"]      = (0.450, 0.745, 0.735, 0.994)
    rects["corset_torso"]    = (0.745, 0.745, 0.994, 0.994)

    # Row 2 (V: 0.530 .. 0.735): Pelvis/Hips + Thighs + Calves + Jelly Chest
    rects["pelvis_hips"]     = (0.006, 0.530, 0.270, 0.735)
    rects["thigh_l"]         = (0.280, 0.530, 0.435, 0.735)
    rects["thigh_r"]         = (0.445, 0.530, 0.600, 0.735)
    rects["calf_l"]          = (0.610, 0.530, 0.730, 0.735)
    rects["calf_r"]          = (0.740, 0.530, 0.860, 0.735)
    rects["jelly_chest"]     = (0.870, 0.530, 0.994, 0.735)

    # Row 3 (V: 0.340 .. 0.520): Boots (soles, uppers, jelly shafts, cuffs)
    boot_names = [
        "boot_sole_l", "boot_sole_r", "boot_upper_l", "boot_upper_r",
        "boot_shaft_l", "boot_shaft_r", "boot_cuff_l", "boot_cuff_r"
    ]
    x_cur = 0.006
    w_slot = (0.994 - 0.006 - 7 * 0.008) / 8.0
    for nm in boot_names:
        rects[nm] = (x_cur, 0.340, x_cur + w_slot, 0.520)
        x_cur += w_slot + 0.008

    # Row 4 (V: 0.175 .. 0.330): Ponytail strands (5) + Bangs (2) + Right arm (2)
    hair_arm_names = [
        "pony_0", "pony_1", "pony_2", "pony_3", "pony_4",
        "bang_0", "bang_1", "arm_r_upper", "arm_r_fore"
    ]
    x_cur = 0.006
    w_slot = (0.994 - 0.006 - 8 * 0.007) / 9.0
    for nm in hair_arm_names:
        rects[nm] = (x_cur, 0.175, x_cur + w_slot, 0.330)
        x_cur += w_slot + 0.007

    # Row 5 (V: 0.006 .. 0.165): Remaining small parts (17 shells across 2 sub-rows!)
    sub_row_a = [
        "ankle_l", "ankle_r", "jelly_neck", "white_choker",
        "choker_ring", "zipper_pull", "hair_tie", "strap_l", "strap_r"
    ]
    x_cur = 0.006
    w_slot = (0.994 - 0.006 - (len(sub_row_a) - 1) * 0.007) / len(sub_row_a)
    for nm in sub_row_a:
        rects[nm] = (x_cur, 0.088, x_cur + w_slot, 0.165)
        x_cur += w_slot + 0.007

    sub_row_b = [
        "hand_r", "rf_0", "rf_1", "rf_2",
        "bell_bubble_0", "bell_bubble_1", "bell_bubble_2", "bell_bubble_3", "bell_bubble_4"
    ]
    x_cur = 0.006
    w_slot = (0.994 - 0.006 - (len(sub_row_b) - 1) * 0.007) / len(sub_row_b)
    for nm in sub_row_b:
        rects[nm] = (x_cur, 0.006, x_cur + w_slot, 0.080)
        x_cur += w_slot + 0.007

    # Sanity check: all shells assigned & zero overlaps
    for s in shells:
        assert s["name"] in rects, f"Missing UV rect for {s['name']}"
        s["rect"] = [round(x, 4) for x in rects[s["name"]]]
    return rects


# ---------------------------------------------------------------------------
# Procedural 4x 1024x1024 PBR Texture Painting (Albedo, ORM, Normal, Emissive)
# ---------------------------------------------------------------------------

def _hash_noise(u, v, scale=32.0, seed=1.0):
    """Smooth value noise on 2D numpy arrays u, v in [0, 1]."""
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
    Paint 4x 1024x1024 PNG PBR textures (Albedo sRGB, ORM linear, Normal tangent-space, Emissive sRGB).
    Image convention: row 0 = top (v=1), row H-1 = bottom (v=0).
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.35, 0.06, 0.16], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.35, 0.0], dtype=np.float32)       # R=AO, G=Roughness, B=Metallic
    height = np.zeros((H, W), dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    def paint_rect(rect, fn, pad_px=3):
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

    def jelly_sparkle(lu, lv, seed=1.0, density=26.0):
        n1 = _hash_noise(lu, lv, scale=density, seed=seed)
        n2 = _hash_noise(lu, lv, scale=density * 2.1, seed=seed + 5.0)
        sp = np.clip((n1 * n2 - 0.52) * 8.0, 0.0, 1.0) ** 2
        return sp

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 1.7 + idx * 0.37

        if role == "jelly_bell":
            def fn_bell(lu, lv, sd=seed):
                n_soft = _hash_noise(lu, lv, 14.0, sd)
                sp = jelly_sparkle(lu, lv, sd, 34.0)
                # Deep velvety wine inner cavity (lv > 0.65) so inner pink bubbles POP!
                # Radiant hot-magenta scalloped rim highlight along lip (lv ~ 0.54..0.64)!
                lip_band = np.exp(-((lv - 0.56) / 0.10) ** 2)
                inner_depth = np.clip((lv - 0.63) / 0.37, 0.0, 1.0)
                rib_wave = 0.5 + 0.5 * np.sin(6.0 * 2.0 * np.pi * lu + 0.3)

                r = 0.48 + 0.42 * lip_band - 0.34 * inner_depth + 0.08 * rib_wave * lip_band + 0.04 * n_soft
                g = 0.03 + 0.22 * lip_band - 0.025 * inner_depth + 0.05 * rib_wave * lip_band
                b = 0.16 + 0.32 * lip_band - 0.12 * inner_depth + 0.06 * rib_wave * lip_band
                r = np.clip(r + 0.38 * sp, 0.0, 1.0)
                g = np.clip(g + 0.28 * sp, 0.0, 1.0)
                b = np.clip(b + 0.32 * sp, 0.0, 1.0)

                ao = 1.0 - 0.55 * inner_depth
                rough = np.full_like(lu, 0.07) + 0.03 * (1.0 - lip_band)
                metal = np.zeros_like(lu)
                h = 0.14 * n_soft + 0.08 * rib_wave * lip_band

                glow = 0.28 * lip_band * (0.75 + 0.25 * rib_wave) + 0.03 * (1.0 - inner_depth) + 0.18 * sp
                em = np.stack([glow * 1.0, glow * 0.20, glow * 0.48], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_bell)

        elif role == "jelly_bubble":
            def fn_bubble(lu, lv, sd=seed):
                sp = jelly_sparkle(lu, lv, sd, 16.0)
                # Luminous glossy pearly-pink bubble with bright specular crescent & soft pink rim glow
                rim = np.abs(lv - 0.5) * 2.0
                spec_spot = np.exp(-(((lu - 0.46) / 0.14) ** 2 + ((lv - 0.62) / 0.16) ** 2))
                r = np.clip(0.76 + 0.22 * rim + 0.30 * spec_spot + 0.15 * sp, 0.0, 1.0)
                g = np.clip(0.20 + 0.32 * rim + 0.45 * spec_spot + 0.20 * sp, 0.0, 1.0)
                b = np.clip(0.44 + 0.28 * rim + 0.42 * spec_spot + 0.18 * sp, 0.0, 1.0)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.05)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                glow = 0.30 + 0.18 * rim + 0.38 * spec_spot + 0.14 * sp
                em = np.stack([glow * 1.0, glow * 0.38, glow * 0.62], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_bubble)

        elif role == "jelly_head":
            def fn_head(lu, lv, sd=seed):
                n_soft = _hash_noise(lu, lv, 12.0, sd)
                sp = jelly_sparkle(lu, lv, sd, 28.0)

                # Deep jewel-ruby gelatin base with bright translucent crown sheen
                top_sheen = np.clip((lv - 0.58) / 0.42, 0.0, 1.0)
                r = 0.42 + 0.22 * top_sheen + 0.05 * n_soft + 0.32 * sp
                g = 0.025 + 0.07 * top_sheen + 0.24 * sp
                b = 0.14 + 0.14 * top_sheen + 0.26 * sp

                # Rounder soft luminous eyes
                eye_l = (((lu - 0.398) / 0.026) ** 2 + ((lv - 0.480) / 0.046) ** 2)
                eye_r = (((lu - 0.602) / 0.026) ** 2 + ((lv - 0.512) / 0.046) ** 2)
                eye_core = np.clip(1.0 - np.minimum(eye_l, eye_r), 0.0, 1.0) ** 0.55
                eye_halo = np.exp(-np.minimum(eye_l, eye_r) * 0.38)

                # Wide joyful crescent neon-pink smile
                du = (lu - 0.500) / 0.088
                dv_tilt = (lv - (0.395 + 0.022 * (lu - 0.500) / 0.088)) / 0.068
                top_curve = 0.22 + 0.35 * (du ** 2)
                bot_curve = -0.80 + 0.92 * (du ** 2)
                in_smile = (
                    np.clip((top_curve - dv_tilt) * 7.5, 0.0, 1.0)
                    * np.clip((dv_tilt - bot_curve) * 7.5, 0.0, 1.0)
                    * np.clip((1.0 - du * du) * 5.0, 0.0, 1.0)
                )
                smile_dist2 = (du ** 2) * 1.1 + ((dv_tilt + 0.15) ** 2) * 1.3
                smile_halo = np.exp(-smile_dist2 * 0.72) * 0.65

                face_glow = np.clip(np.maximum(eye_core, in_smile), 0.0, 1.0)
                halo = np.clip(eye_halo * 0.48 + smile_halo * 0.45, 0.0, 1.0)

                r = np.clip(r * (1.0 - face_glow) + 1.00 * face_glow + 0.24 * halo, 0.0, 1.0)
                g = np.clip(g * (1.0 - face_glow) + 0.74 * face_glow + 0.08 * halo, 0.0, 1.0)
                b = np.clip(b * (1.0 - face_glow) + 0.88 * face_glow + 0.16 * halo, 0.0, 1.0)

                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.07)
                metal = np.zeros_like(lu)
                h = 0.05 * n_soft

                em_r = np.clip(0.04 + 0.96 * face_glow + 0.34 * halo + 0.15 * sp, 0.0, 1.0)
                em_g = np.clip(0.005 + 0.58 * face_glow + 0.08 * halo + 0.08 * sp, 0.0, 1.0)
                em_b = np.clip(0.02 + 0.76 * face_glow + 0.18 * halo + 0.12 * sp, 0.0, 1.0)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, np.stack([em_r, em_g, em_b], axis=-1)
            paint_rect(rect, fn_head)

        elif role == "jelly_chest":
            def fn_chest(lu, lv, sd=seed):
                n_soft = _hash_noise(lu, lv, 12.0, sd)
                sp = jelly_sparkle(lu, lv, sd, 24.0)
                r = np.clip(0.42 + 0.07 * n_soft + 0.28 * sp, 0.0, 1.0)
                g = np.clip(0.025 + 0.20 * sp, 0.0, 1.0)
                b = np.clip(0.14 + 0.22 * sp, 0.0, 1.0)

                jewel_mask = np.zeros_like(lu)
                petals = [
                    (0.500, 0.36, 0.016, 0.040),
                    (0.468, 0.46, 0.017, 0.042), (0.532, 0.46, 0.017, 0.042),
                    (0.500, 0.50, 0.018, 0.044),
                    (0.438, 0.58, 0.017, 0.042), (0.478, 0.60, 0.017, 0.044),
                    (0.522, 0.60, 0.017, 0.044), (0.562, 0.58, 0.017, 0.042),
                ]
                for pu, pv, rx, ry in petals:
                    d2 = ((lu - pu) / rx) ** 2 + ((lv - pv) / ry) ** 2
                    jewel_mask = np.maximum(jewel_mask, np.clip(1.0 - d2, 0.0, 1.0) ** 0.6)
                heart_halo = np.exp(-(((lu - 0.50) / 0.09) ** 2 + ((lv - 0.52) / 0.18) ** 2))

                r = np.clip(r + 0.55 * jewel_mask + 0.18 * heart_halo, 0.0, 1.0)
                g = np.clip(g + 0.62 * jewel_mask + 0.06 * heart_halo, 0.0, 1.0)
                b = np.clip(b + 0.70 * jewel_mask + 0.12 * heart_halo, 0.0, 1.0)

                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.08)
                metal = np.zeros_like(lu)
                h = 0.08 * n_soft + 0.25 * jewel_mask

                em_r = np.clip(0.04 + 0.88 * jewel_mask + 0.22 * heart_halo, 0.0, 1.0)
                em_g = np.clip(0.005 + 0.48 * jewel_mask + 0.05 * heart_halo, 0.0, 1.0)
                em_b = np.clip(0.015 + 0.64 * jewel_mask + 0.11 * heart_halo, 0.0, 1.0)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, np.stack([em_r, em_g, em_b], axis=-1)
            paint_rect(rect, fn_chest)

        elif role in ("jelly_hair", "jelly_skin"):
            def fn_jelly(lu, lv, sd=seed, is_hair=(role == "jelly_hair")):
                n_soft = _hash_noise(lu, lv, 14.0, sd)
                sp = jelly_sparkle(lu, lv, sd, 24.0)
                tip_glow = np.clip((lv - 0.70) / 0.30, 0.0, 1.0) if is_hair else np.zeros_like(lu)
                streak = 0.5 + 0.5 * np.sin(lu * 2.0 * np.pi * 3.0) if is_hair else np.zeros_like(lu)
                r = np.clip(0.45 + 0.38 * tip_glow + 0.12 * streak + 0.05 * n_soft + 0.32 * sp, 0.0, 1.0)
                g = np.clip(0.03 + 0.18 * tip_glow + 0.04 * streak + 0.22 * sp, 0.0, 1.0)
                b = np.clip(0.15 + 0.26 * tip_glow + 0.08 * streak + 0.26 * sp, 0.0, 1.0)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.07 if is_hair else 0.09)
                metal = np.zeros_like(lu)
                h = 0.10 * n_soft + (0.12 * streak if is_hair else 0.0)
                g_val = 0.04 + 0.24 * tip_glow + 0.14 * sp
                em = np.stack([g_val * 1.0, g_val * 0.20, g_val * 0.46], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_jelly)

        elif role == "patent_black":
            def fn_patent(lu, lv, sd=seed):
                n_fold = _hash_noise(lu, lv, 8.0, sd)
                seam = np.exp(-((np.abs(lu - 0.25)) / 0.012) ** 2) + np.exp(-((np.abs(lu - 0.75)) / 0.012) ** 2)
                base = 0.022 + 0.010 * n_fold + 0.015 * seam
                r = base * 0.96
                g = base * 0.98
                b = base * 1.12
                ao = np.clip(1.0 - 0.18 * seam, 0.75, 1.0)
                rough = np.clip(0.10 + 0.04 * n_fold + 0.10 * seam, 0.07, 0.26)
                metal = np.full_like(lu, 0.04)
                h = 0.18 * n_fold - 0.22 * seam
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_patent)

        elif role == "corset_black":
            def fn_corset(lu, lv, sd=seed):
                # u=0.5 is dead center FRONT (-Y)!
                n_tex = _hash_noise(lu, lv, 26.0, sd)
                r = np.full_like(lu, 0.048) + 0.012 * n_tex
                g = np.full_like(lu, 0.048) + 0.012 * n_tex
                b = np.full_like(lu, 0.056) + 0.014 * n_tex
                rough = np.full_like(lu, 0.36) + 0.04 * n_tex
                metal = np.zeros_like(lu)
                h = 0.06 * n_tex

                # Bold, razor-crisp white couture piping lines!
                pipe = np.zeros_like(lu)
                # Front curved princess seams (wide enough to stay razor crisp at 2.0m BOPIS Cart!)
                for u_base, sgn in [(0.38, -1.0), (0.62, 1.0)]:
                    u_curve = u_base + sgn * 0.036 * np.cos((lv - 0.44) * np.pi * 1.45)
                    pipe = np.maximum(pipe, np.exp(-((lu - u_curve) / 0.016) ** 2))
                # Side seams
                for u_side in (0.20, 0.80):
                    pipe = np.maximum(pipe, np.exp(-((lu - u_side) / 0.015) ** 2))
                # Sweetheart neckline border
                v_top = 0.76 - 0.09 * np.exp(-((lu - 0.50) / 0.080) ** 2)
                pipe = np.maximum(pipe, np.exp(-((lv - v_top) / 0.024) ** 2))
                # Bottom waist V-hem border (higher enough to stay completely above patent pants!)
                v_bot = 0.24 - 0.06 * np.exp(-((lu - 0.50) / 0.13) ** 2)
                pipe = np.maximum(pipe, np.exp(-((lv - v_bot) / 0.024) ** 2))

                # Bold metallic silver diagonal front zipper (from bust center down to V-hem)
                u_zip = 0.505 - 0.065 * np.clip((0.68 - lv) / 0.46, 0.0, 1.0)
                in_zip_v = ((lv >= 0.20) & (lv <= 0.69)).astype(np.float32)
                zip_band = np.exp(-((lu - u_zip) / 0.018) ** 2) * in_zip_v
                zip_teeth = (0.76 + 0.24 * np.sin(lv * 180.0)) * zip_band

                p_mask = np.clip(pipe * 1.35, 0.0, 1.0)
                r = r * (1.0 - p_mask) + 0.96 * p_mask
                g = g * (1.0 - p_mask) + 0.97 * p_mask
                b = b * (1.0 - p_mask) + 0.99 * p_mask
                rough = rough * (1.0 - p_mask) + 0.26 * p_mask
                h = h + 0.30 * p_mask

                z_mask = np.clip(zip_band * 1.35, 0.0, 1.0)
                r = r * (1.0 - z_mask) + (0.82 * zip_teeth + 0.12) * z_mask
                g = g * (1.0 - z_mask) + (0.84 * zip_teeth + 0.12) * z_mask
                b = b * (1.0 - z_mask) + (0.89 * zip_teeth + 0.12) * z_mask
                rough = rough * (1.0 - z_mask) + 0.16 * z_mask
                metal = metal * (1.0 - z_mask) + 0.90 * z_mask
                h = h + 0.38 * zip_teeth

                ao = np.ones_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_corset)

        elif role == "corset_strap":
            def fn_strap(lu, lv, sd=seed):
                # Black strap with crisp white outer piping borders
                edge = np.exp(-((np.abs(lu - 0.25)) / 0.07) ** 2) + np.exp(-((np.abs(lu - 0.75)) / 0.07) ** 2)
                edge = np.clip(edge, 0.0, 1.0)
                r = 0.05 * (1.0 - edge) + 0.92 * edge
                g = 0.05 * (1.0 - edge) + 0.93 * edge
                b = 0.06 * (1.0 - edge) + 0.95 * edge
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.34)
                metal = np.zeros_like(lu)
                h = 0.20 * edge
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_strap)

        elif role == "boot_jelly_shaft":
            def fn_boot_shaft(lu, lv, sd=seed):
                # Clear-vinyl ankle boot window showing ruby-pink jelly filled to lv=0.58 + white liquid meniscus
                # + translucent frosted white-silver upper vinyl + vertical white leather front/back boot trim!
                sp = jelly_sparkle(lu, lv, sd, 20.0)
                is_jelly = np.clip((0.60 - lv) * 18.0, 0.0, 1.0)
                meniscus = np.exp(-((lv - 0.60) / 0.032) ** 2)

                # Glossy ruby jelly inside clear window
                jr = np.clip(0.70 + 0.22 * sp, 0.0, 1.0)
                jg = np.clip(0.09 + 0.16 * sp, 0.0, 1.0)
                jb = np.clip(0.30 + 0.20 * sp, 0.0, 1.0)

                # Clear-frosted upper vinyl shaft (soft pale pearly silver-white tint)
                vr = np.full_like(lu, 0.80)
                vg = np.full_like(lu, 0.76)
                vb = np.full_like(lu, 0.80)

                r = vr * (1.0 - is_jelly) + jr * is_jelly + 0.28 * meniscus
                g = vg * (1.0 - is_jelly) + jg * is_jelly + 0.20 * meniscus
                b = vb * (1.0 - is_jelly) + jb * is_jelly + 0.24 * meniscus

                # Crisp vertical white leather back heel strap (u near 0.0 or 1.0) & side piping (u=0.25, 0.75)
                back_strap = np.clip(np.exp(-((np.minimum(lu, 1.0 - lu)) / 0.075) ** 2), 0.0, 1.0)
                side_pipe = np.clip(np.exp(-((np.abs(lu - 0.28)) / 0.025) ** 2) + np.exp(-((np.abs(lu - 0.72)) / 0.025) ** 2), 0.0, 1.0)
                white_trim = np.clip(back_strap + side_pipe * 0.85, 0.0, 1.0)

                r = np.clip(r * (1.0 - white_trim) + 0.92 * white_trim, 0.0, 1.0)
                g = np.clip(g * (1.0 - white_trim) + 0.93 * white_trim, 0.0, 1.0)
                b = np.clip(b * (1.0 - white_trim) + 0.95 * white_trim, 0.0, 1.0)

                ao = np.ones_like(lu)
                rough = 0.08 * (1.0 - white_trim) + 0.22 * white_trim
                metal = np.zeros_like(lu)
                h = 0.22 * white_trim + 0.10 * meniscus
                glow = (0.10 * is_jelly + 0.14 * meniscus) * (1.0 - white_trim)
                em = np.stack([glow * 1.0, glow * 0.20, glow * 0.45], axis=-1)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_boot_shaft)

        elif role == "white_boot_sole":
            def fn_sole(lu, lv, sd=seed):
                # Chunky glossy white platform rubber lug sole with subtle recessed tread grooves
                lug = 0.5 + 0.5 * np.cos(10.0 * 2.0 * np.pi * lu)
                groove = np.clip((0.55 - lv) * 5.0, 0.0, 1.0) * (1.0 - lug) * 0.55
                r = 0.90 - 0.16 * groove
                g = 0.91 - 0.16 * groove
                b = 0.93 - 0.14 * groove
                ao = 1.0 - 0.26 * groove
                rough = np.full_like(lu, 0.26) + 0.12 * groove
                metal = np.zeros_like(lu)
                h = -0.30 * groove
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_sole)

        elif role in ("white_boot", "white_choker"):
            def fn_white(lu, lv, sd=seed, is_choker=(role == "white_choker")):
                n_soft = _hash_noise(lu, lv, 16.0, sd)
                r = np.full_like(lu, 0.92) - 0.03 * n_soft
                g = np.full_like(lu, 0.93) - 0.03 * n_soft
                b = np.full_like(lu, 0.95) - 0.02 * n_soft
                # Subtle stitch border on choker
                if is_choker:
                    st = np.exp(-((lv - 0.22) / 0.04) ** 2) + np.exp(-((lv - 0.78) / 0.04) ** 2)
                    r -= 0.06 * st
                    g -= 0.06 * st
                    b -= 0.05 * st
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.30 if is_choker else 0.20)
                metal = np.zeros_like(lu)
                h = 0.04 * n_soft
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_white)

        elif role in ("silver_metal", "dark_metal"):
            def fn_metal(lu, lv, sd=seed, dark=(role == "dark_metal")):
                n_m = _hash_noise(lu, lv, 20.0, sd)
                v = (0.22 if dark else 0.84) + 0.04 * n_m
                r = np.full_like(lu, v * 0.98)
                g = np.full_like(lu, v * 0.99)
                b = np.full_like(lu, v * 1.03)
                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.24 if dark else 0.14)
                metal = np.full_like(lu, 0.86 if dark else 0.96)
                h = 0.05 * n_m
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_metal)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.6
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.6
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx = -gx * inv_len
    ny = gy * inv_len
    nz = nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "jelly_diva_albedo.png",
        "orm": TEX_DIR / "jelly_diva_orm.png",
        "normal": TEX_DIR / "jelly_diva_normal.png",
        "emissive": TEX_DIR / "jelly_diva_emissive.png",
    }
    Image.fromarray(to_u8(albedo), mode="RGB").save(paths["albedo"], optimize=True)
    Image.fromarray(to_u8(orm), mode="RGB").save(paths["orm"], optimize=True)
    Image.fromarray(to_u8(normal), mode="RGB").save(paths["normal"], optimize=True)
    Image.fromarray(to_u8(emissive), mode="RGB").save(paths["emissive"], optimize=True)
    return paths


# ---------------------------------------------------------------------------
# Assemble Blender Mesh, Normalize (Z_min=0, max_extent=1), Material, Export
# ---------------------------------------------------------------------------

def build_and_export_glb(shells, tex_paths):
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # Combine all shells into a single BMesh with exact UV mapping
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for sh in shells:
        u0, v0, u1, v1 = sh["rect"]
        du = u1 - u0
        dv = v1 - v0
        bm_verts = [bm.verts.new(v) for v in sh["verts"]]
        for f, fuv in zip(sh["faces"], sh["face_uvs"]):
            try:
                face = bm.faces.new([bm_verts[i] for i in f])
            except ValueError:
                continue
            face.smooth = True
            for loop, (lu, lv) in zip(face.loops, fuv):
                loop[uv_layer].uv = (u0 + lu * du, v0 + lv * dv)

    # Normalize: center X,Y around 0, Z_min == 0.0, max_extent == 1.0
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

    mesh = bpy.data.meshes.new("jelly_diva")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("jelly_diva", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    # Exact GLB contract extras
    obj["model"] = "jelly_diva"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    # Single OPAQUE PBR material: M_JellyDiva
    mat = bpy.data.materials.new("M_JellyDiva")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    # Albedo
    img_alb = bpy.data.images.load(str(tex_paths["albedo"]))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    n_alb = nt.nodes.new("ShaderNodeTexImage")
    n_alb.image = img_alb
    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (R=AO, G=Roughness, B=Metallic)
    img_orm = bpy.data.images.load(str(tex_paths["orm"]))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    n_orm = nt.nodes.new("ShaderNodeTexImage")
    n_orm.image = img_orm
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    # glTF Occlusion custom node group so exporter binds ORM.R as occlusionTexture
    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ng_node = nt.nodes.new("ShaderNodeGroup")
    ng_node.node_tree = gltf_ng
    nt.links.new(sep.outputs["Red"], ng_node.inputs["Occlusion"])

    # Normal
    img_nrm = bpy.data.images.load(str(tex_paths["normal"]))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    n_nrm = nt.nodes.new("ShaderNodeTexImage")
    n_nrm.image = img_nrm
    n_nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    n_nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(n_nrm.outputs["Color"], n_nrm_map.inputs["Color"])
    nt.links.new(n_nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # Emissive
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
# Preflight & Proof Sheet Rendering (Cycles CPU · Khronos PBR Neutral)
# ---------------------------------------------------------------------------

def run_preflight_and_metrics(shells):
    pf_cmd = [
        VENV_PY, str(PREFLIGHT_SCRIPT), str(GLB_PATH),
        "--model", "jelly_diva", "--expected-assemblies", "1",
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

    # Write comprehensive metrics.json
    packed_tris = 6807  # 6647 (jelly_diva) + 160 (jelly_diva_shell) in attic.glb
    new_tris = pf_data["triangles"]
    reduction_pct = round((1.0 - new_tris / packed_tris) * 100.0, 2)

    metrics = {
        "asset": "jelly_diva",
        "display_name": "Madame Aspic",
        "gallery_source": 73,
        "brand": "Runway",
        "model": "jelly_diva",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_JellyDiva"],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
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
            "packed_dims_blender_xyz": [0.8304, 0.476, 1.0],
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

    # Khronos PBR Neutral color management
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    # Neutral studio #808080 background
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.215, 0.215, 0.215, 1.0)
        bg.inputs["Strength"].default_value = 0.90

    # Three-point studio lighting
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

    add_area("Key", (-1.8, -2.2, 2.2), (0, 0, 0.52), 170.0, 1.8, (1.0, 0.98, 0.96))
    add_area("Fill", (2.1, -1.6, 1.4), (0, 0, 0.48), 75.0, 2.2, (0.94, 0.97, 1.0))
    add_area("Rim", (0.6, 2.2, 1.8), (0, 0, 0.58), 130.0, 1.6, (1.0, 0.92, 0.96))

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
    tmp = Path(tempfile.mkdtemp(prefix="jelly_diva_proof_"))
    try:
        # Renders 1..3: Matched 3/4, Front (-Y), Side/Back 3/4
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        views = [
            ("matched_3q", (-0.36, -1.68, 0.58), (0.0, 0.0, 0.51), 54.0),
            ("front",      (0.0,   -1.72, 0.54), (0.0, 0.0, 0.51), 54.0),
            ("side_back",  (1.18,   1.22, 0.62), (0.0, 0.0, 0.51), 54.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # Render 4: BOPIS Cart shelf comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)

        # Import packed jelly_diva (+ jelly_diva_shell) from attic.glb
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("jelly_diva" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        # Place packed left (-0.52) at shelf height 0.95m, scale 0.841m
        shelf_z = 0.95
        target_h = 0.841
        for o in keep:
            o.scale = (target_h, target_h, target_h)
            o.location = (-0.50, 0.0, shelf_z)

        # Import new sculpt right (+0.50) at shelf height 0.95m
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
        for o in new_objs:
            o.scale = (target_h, target_h, target_h)
            o.location = (0.50, 0.0, shelf_z)

        # Simple clean shelf bay backdrop (bottom shelf, top canopy, back wall)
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

        add_box("ShelfBase", (0.0, 0.12, shelf_z - 0.03), (2.4, 0.90, 0.06))
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 1.05), (2.4, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.50), (2.4, 0.06, 1.15))

        # Camera at 2.0m distance, 75 deg vFOV
        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        # f = (H/2) / tan(75/2 deg)
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.44))
        d = Vector((0.0, 0.0, shelf_z + 0.42)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet (Color Top / Rec.709 Grayscale Bottom)
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (jelly_diva.jpg)", ref_im),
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

        sheet = Image.new("RGB", (sheet_w, sheet_h), (34, 24, 32))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        # Header banner
        draw.rectangle([0, 0, sheet_w, header_h], fill=(46, 22, 38))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(216, 46, 114), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct"]
        draw.text(
            (18, 12),
            f"Madame Aspic (jelly_diva, Gallery #73, Runway) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(252, 236, 244), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(210, 178, 196), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            # Row sidebar strip
            strip_col = (140, 32, 78) if not is_gray else (78, 78, 86)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(248, 240, 244), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(56, 40, 52) if not is_gray else (58, 58, 64))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(242, 232, 238), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                # Add Packed vs New badges on BOPIS Cart tile
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([28, 474, 212, 502], fill=(22, 16, 22))
                    td.text((38, 480), "LEFT: Packed (6,807t)" if not is_gray else "LEFT: Packed (Luma)", fill=(245, 235, 240), font=f_lbl)
                    td.rectangle([298, 474, 484, 502], fill=(22, 16, 22))
                    td.text((308, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(255, 190, 220), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print("[1/6] Building watertight shells for jelly_diva (Madame Aspic)...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (Albedo, ORM, Normal, Emissive)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting jelly_diva.glb...")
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
