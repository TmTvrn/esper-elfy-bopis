#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   shield_hulk (Bulwark Oom)
  Source:  Gallery #40 (Island Fort, scenery/loop.glb, 4,077 raw tris, 0 glass nodes)
  Output:  shield_hulk.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("shield_hulk"), 1 mesh, 1 OPAQUE PBR material ("M_ShieldHulk")
  - extras: {"model": "shield_hulk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/ (6px UV gutter dilation)
  - Explicit outward cap/plate winding verification on flat soles, twin shields, and armor crests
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

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shield_hulk")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "shield_hulk.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/shield_hulk.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Procedural Watertight Mesh Helpers (with Explicit Outward Cap/Plate Checks)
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
    (critical for flat soles, shield plates, crests, and lathed caps!).
    """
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


def make_tube(points, radii, segs=8, cap_round=0.45, aspect_xy=(1.0, 1.0), up_hint=None):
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
    """
    Watertight closed thick rock slab / shield plate built from matching (ny, nx) front & back grids.
    Assigns strictly disjoint non-overlapping UVs to Front, Back, and all 4 Perimeter Bevel Rims,
    and explicitly verifies positive signed volume + outward front/back plate normals!
    """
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

    # 1. Front surface grid -> u in [0.05, 0.57], v in [0.09, 0.91]
    for j in range(ny - 1):
        v0 = 0.09 + 0.82 * (j / (ny - 1))
        v1 = 0.09 + 0.82 * ((j + 1) / (ny - 1))
        for i in range(nx - 1):
            u0 = 0.05 + 0.52 * (i / (nx - 1))
            u1 = 0.05 + 0.52 * ((i + 1) / (nx - 1))
            add_quad(
                fid(j, i), fid(j, i + 1), fid(j + 1, i + 1), fid(j + 1, i),
                (u0, v0), (u1, v0), (u1, v1), (u0, v1)
            )
    n_front_tris = len(faces)

    # 2. Back surface grid (reversed orientation) -> u in [0.65, 0.96], v in [0.09, 0.91]
    for j in range(ny - 1):
        v0 = 0.09 + 0.82 * (j / (ny - 1))
        v1 = 0.09 + 0.82 * ((j + 1) / (ny - 1))
        for i in range(nx - 1):
            u0 = 0.65 + 0.31 * (i / (nx - 1))
            u1 = 0.65 + 0.31 * ((i + 1) / (nx - 1))
            add_quad(
                bid(j, i), bid(j + 1, i), bid(j + 1, i + 1), bid(j, i + 1),
                (u0, v0), (u0, v1), (u1, v1), (u1, v0)
            )
    n_back_end = len(faces)

    # 3. Bottom perimeter edge (j = 0) -> u in [0.05, 0.57], v in [0.01, 0.07]
    for i in range(nx - 1):
        u0 = 0.05 + 0.52 * (i / (nx - 1))
        u1 = 0.05 + 0.52 * ((i + 1) / (nx - 1))
        add_quad(
            bid(0, i), bid(0, i + 1), fid(0, i + 1), fid(0, i),
            (u0, 0.01), (u1, 0.01), (u1, 0.07), (u0, 0.07)
        )

    # 4. Top perimeter edge (j = ny - 1) -> u in [0.05, 0.57], v in [0.93, 0.99]
    for i in range(nx - 1):
        u0 = 0.05 + 0.52 * (i / (nx - 1))
        u1 = 0.05 + 0.52 * ((i + 1) / (nx - 1))
        add_quad(
            fid(ny - 1, i), fid(ny - 1, i + 1), bid(ny - 1, i + 1), bid(ny - 1, i),
            (u0, 0.93), (u1, 0.93), (u1, 0.99), (u0, 0.99)
        )

    # 5. i = 0 perimeter edge -> u in [0.005, 0.035], v in [0.09, 0.91]
    for j in range(ny - 1):
        v0 = 0.09 + 0.82 * (j / (ny - 1))
        v1 = 0.09 + 0.82 * ((j + 1) / (ny - 1))
        add_quad(
            bid(j, 0), fid(j, 0), fid(j + 1, 0), bid(j + 1, 0),
            (0.005, v0), (0.035, v0), (0.035, v1), (0.005, v1)
        )

    # 6. i = nx - 1 perimeter edge -> u in [0.59, 0.63], v in [0.09, 0.91]
    for j in range(ny - 1):
        v0 = 0.09 + 0.82 * (j / (ny - 1))
        v1 = 0.09 + 0.82 * ((j + 1) / (ny - 1))
        add_quad(
            fid(j, nx - 1), bid(j, nx - 1), bid(j + 1, nx - 1), fid(j + 1, nx - 1),
            (0.59, v0), (0.63, v0), (0.63, v1), (0.59, v1)
        )

    verts, faces, face_uvs, vol = _fix_and_verify_winding(verts, faces, face_uvs)

    # Explicit outward plate normal verification on front & back faces of the slab!
    c_front = sum(verts[:back_off], Vector((0, 0, 0))) / back_off
    c_back = sum(verts[back_off:], Vector((0, 0, 0))) / back_off
    plate_out = (c_front - c_back).normalized()
    avg_fn = Vector((0, 0, 0))
    for f in faces[:n_front_tris]:
        avg_fn += (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
    avg_bn = Vector((0, 0, 0))
    for f in faces[n_front_tris:n_back_end]:
        avg_bn += (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
    assert avg_fn.dot(plate_out) > 0.0, f"Shield slab front plate normal inverted! dot={avg_fn.dot(plate_out)}"
    assert avg_bn.dot(plate_out) < 0.0, f"Shield slab back plate normal inverted! dot={avg_bn.dot(plate_out)}"
    return verts, faces, face_uvs, vol


def make_rock_fin(base_pts, peak_pts, thick_base=0.055, thick_peak=0.014, side_vec=(1, 0, 0)):
    """Watertight angular granite crest fin / battlement ridge built via verified make_slab."""
    sv = Vector(side_vec).normalized()
    n = len(base_pts)
    assert len(peak_pts) == n and n >= 2
    grid_r = [[], [], []]  # 3 height rows: base, mid-bevel, crest ridge
    grid_l = [[], [], []]
    for i in range(n):
        b = Vector(base_pts[i])
        p = Vector(peak_pts[i])
        m = b.lerp(p, 0.56)
        # Taper ends cleanly
        end_w = 0.55 if (i == 0 or i == n - 1) else 1.0
        tb = thick_base * end_w
        tm = (0.68 * thick_base + 0.32 * thick_peak) * end_w
        tp = thick_peak * end_w
        grid_r[0].append(b + sv * tb)
        grid_r[1].append(m + sv * tm)
        grid_r[2].append(p + sv * tp)
        grid_l[0].append(b - sv * tb)
        grid_l[1].append(m - sv * tm)
        grid_l[2].append(p - sv * tp)
    return make_slab(grid_r, grid_l)


# ---------------------------------------------------------------------------
# Assemble Complete Bulwark Oom (shield_hulk) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight shells for Bulwark Oom (`shield_hulk`).
    Matches packed `loop.glb` footprint: ~1.00 x 0.89 x 0.77, grounded flat on Z=0.0,
    facing -Y Blender (+Z glTF):
      - Twin colossal curved interlocking granite fortress shields sweeping from a jagged
        interlocking V-prow center seam out into tall horned battlement wing tips
      - Hunched rocky tortoise-golem torso with lush moss-draped stone shoulders
      - Jagged shark-fin granite dorsal spine ridges & flanking rock plates up to Z=0.766
      - Peeking triangular craggy stone brow, 3 glowing amber-gold eyes side-by-side,
        and a broad glossy dark-bronze vertically fluted ribbed chin-jaw plate
      - Massive wrinkled rocky forearms bracing behind the shields + 4 thick elephantine
        stone legs with flat-bottomed 4-toed granite feet grounded squarely at Z=0.000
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
    # 1. TWIN COLOSSAL INTERLOCKING GRANITE FORTRESS SHIELDS (Front -Y Hero!)
    # =========================================================================
    def build_shield(side_sign):
        """
        side_sign = -1 for viewer-left (-X), +1 for viewer-right (+X).
        Sweep u_t in [0..1] from center interlocking zigzag seam out to tall horned wing tips,
        v_t in [0..1] from bottom angled prow edge up to bold double-crested battlement rim.
        """
        nx, ny = 7, 7
        grid_f = []
        grid_b = []
        for j in range(ny):
            vt = j / (ny - 1)
            row_f = []
            row_b = []
            for i in range(nx):
                ut = i / (nx - 1)
                # Horizontal reach out to X = ±0.51 at horned upper battlement wing!
                x_max = 0.440 + 0.072 * (vt ** 0.85)
                # Bold jagged interlocking dovetail teeth along center vertical cleft (ut = 0)!
                # 3 big distinct craggy rock teeth stepping cleanly down the center seam
                zig_teeth = [0.0, 0.026, -0.020, 0.028, -0.018, 0.022, -0.008][j]
                # Keep crisp 1.6cm dark shadow cleft on front face, solid inner back overlap for contact!
                x_inner_front = side_sign * 0.012 + zig_teeth
                x_inner_back = -side_sign * 0.024 + 0.4 * zig_teeth

                xf = x_inner_front + side_sign * (ut ** 0.90) * (x_max - 0.014)
                xb = x_inner_back + side_sign * (ut ** 0.90) * (x_max - 0.032)

                # Sharp dramatic V-prow fortress wrap-around: juts boldly forward to Y = -0.46 at center,
                # sweeps aggressively back around the shoulders to Y = -0.10 at outer wing!
                curve_back = 0.345 * (ut ** 1.40)
                belly_bulge = -0.048 * math.sin(vt * math.pi)
                # 3 bold diagonal fractured granite strata ledges sweeping up-and-out across front face!
                strata_phase = (vt * 3.1 - ut * 0.72) * math.pi
                strata_ridge = 0.028 * (math.sin(strata_phase) ** 3) * (1.0 - 0.20 * ut)
                crag = 0.012 * math.cos(ut * 8.5 + vt * 5.2) * math.sin(vt * math.pi)

                yf = -0.455 + curve_back + belly_bulge - strata_ridge + crag
                thick = 0.108 + 0.026 * math.sin(vt * math.pi) * (1.0 - 0.30 * ut)
                yb = yf + thick

                # Iconic double-crested castle-gate silhouette from shield_hulk.jpg:
                # Bottom keel plunges to Z=0.072 near center prow, sweeps steeply up to Z=0.28 at outer wing;
                # Top battlement rises tall near inner corner (Z=0.468), dips slightly mid-span,
                # and flares dramatically UP into towering horned wing tips (Z=0.635)!
                z_bot = 0.072 + 0.215 * (ut ** 1.15)
                inner_shoulder_bump = 0.045 * math.exp(-((ut - 0.14) / 0.16) ** 2)
                z_top = 0.435 + inner_shoulder_bump + 0.205 * (ut ** 1.45) - 0.030 * math.sin(ut * math.pi)
                zf = z_bot + vt * (z_top - z_bot)
                zb = zf - 0.018 * (vt - 0.5)

                row_f.append(Vector((xf, yf, zf)))
                row_b.append(Vector((xb, yb, zb)))
            grid_f.append(row_f)
            grid_b.append(row_b)

        if side_sign < 0:
            grid_f = [list(reversed(r)) for r in grid_f]
            grid_b = [list(reversed(r)) for r in grid_b]
        return make_slab(grid_f, grid_b)

    add_shell("shield_l", "granite_shield", build_shield(-1))
    add_shell("shield_r", "granite_shield", build_shield(+1))

    # =========================================================================
    # 2. MASSIVE HUNCHED FORTRESS TORSO BOULDER & MOSS-DRAPED SHOULDERS
    # =========================================================================
    def torso_deform(v, phi, th):
        if v.z > 0:
            v.z *= 1.16
        else:
            v.z *= 0.84
        facet = 1.0 + 0.065 * math.cos(5.0 * th + 0.4) * math.cos(phi) + 0.042 * math.sin(4.0 * phi)
        v.x *= facet
        v.y *= (1.0 + 0.048 * math.sin(3.0 * th) * math.cos(phi))
        return v

    add_shell("torso_boulder", "granite_moss_back", make_sphere(
        center=(0.0, 0.068, 0.450), radius=0.295, segs=12, rings=6,
        scale=(1.24, 1.18, 0.96), rot_euler=(math.radians(-10), 0.0, 0.0),
        deform_fn=torso_deform
    ))

    # Two massive craggy mossy boulder shoulders rising high behind the twin shield wings!
    def shoulder_deform(v, phi, th):
        v.z *= 1.12 if phi > 0 else 0.88
        crag = 1.0 + 0.072 * math.cos(4.0 * th + phi * 2.2)
        v.x *= crag
        v.y *= crag
        return v

    add_shell("shoulder_l", "moss_shoulder", make_sphere(
        center=(-0.270, 0.008, 0.548), radius=0.188, segs=11, rings=5,
        scale=(1.08, 1.18, 0.98), rot_euler=(math.radians(-8), math.radians(-18), math.radians(12)),
        deform_fn=shoulder_deform
    ))
    add_shell("shoulder_r", "moss_shoulder", make_sphere(
        center=(0.270, 0.008, 0.548), radius=0.188, segs=11, rings=5,
        scale=(1.08, 1.18, 0.98), rot_euler=(math.radians(-8), math.radians(18), math.radians(-12)),
        deform_fn=shoulder_deform
    ))

    # =========================================================================
    # 3. TOWERING JAGGED DORSAL FORTRESS SPINE CRESTS & FLANKING ROCK PLATES
    #    Matches the dramatic sweeping mountain-ridge silhouette in shield_hulk.jpg!
    # =========================================================================
    add_shell("crest_0", "granite_crest", make_rock_fin(
        base_pts=[(0.0, -0.255, 0.595), (0.0, -0.155, 0.640), (0.0, -0.055, 0.665), (0.0, 0.035, 0.672)],
        peak_pts=[(0.0, -0.228, 0.652), (0.0, -0.125, 0.742), (0.0, -0.022, 0.785), (0.0, 0.062, 0.742)],
        thick_base=0.115, thick_peak=0.024, side_vec=(1, 0, 0)
    ))
    add_shell("crest_1", "granite_crest", make_rock_fin(
        base_pts=[(0.0, -0.015, 0.660), (0.0, 0.085, 0.665), (0.0, 0.185, 0.640), (0.0, 0.270, 0.590)],
        peak_pts=[(0.0,  0.005, 0.755), (0.0, 0.105, 0.818), (0.0, 0.208, 0.788), (0.0, 0.295, 0.688)],
        thick_base=0.122, thick_peak=0.026, side_vec=(1, 0, 0)
    ))
    add_shell("crest_2", "granite_crest", make_rock_fin(
        base_pts=[(0.0, 0.215, 0.600), (0.0, 0.305, 0.545), (0.0, 0.375, 0.470), (0.0, 0.415, 0.375)],
        peak_pts=[(0.0, 0.252, 0.708), (0.0, 0.348, 0.662), (0.0, 0.425, 0.568), (0.0, 0.455, 0.440)],
        thick_base=0.108, thick_peak=0.024, side_vec=(1, 0, 0)
    ))
    add_shell("crest_3", "granite_crest", make_rock_fin(
        base_pts=[(0.0, 0.355, 0.415), (0.0, 0.398, 0.335), (0.0, 0.408, 0.250), (0.0, 0.382, 0.188)],
        peak_pts=[(0.0, 0.415, 0.478), (0.0, 0.455, 0.385), (0.0, 0.455, 0.290), (0.0, 0.418, 0.215)],
        thick_base=0.095, thick_peak=0.024, side_vec=(1, 0, 0)
    ))

    # Broad stepped fortress spine fins behind the mossy shoulders (dramatic jagged shoulder horns!)
    for sgn, tag in [(-1, "l"), (+1, "r")]:
        sv = Vector((math.cos(math.radians(36)) * sgn, 0.0, -math.sin(math.radians(36))))
        add_shell(f"flank_fin_{tag}", "granite_crest", make_rock_fin(
            base_pts=[
                (sgn * 0.155, -0.025, 0.640),
                (sgn * 0.235,  0.095, 0.625),
                (sgn * 0.275,  0.225, 0.565),
                (sgn * 0.270,  0.330, 0.475),
            ],
            peak_pts=[
                (sgn * 0.205,  0.015, 0.745),
                (sgn * 0.318,  0.135, 0.732),
                (sgn * 0.358,  0.268, 0.658),
                (sgn * 0.335,  0.368, 0.532),
            ],
            thick_base=0.078, thick_peak=0.018, side_vec=sv
        ))
        add_shell(f"rump_fin_{tag}", "granite_crest", make_rock_fin(
            base_pts=[
                (sgn * 0.278, 0.155, 0.495),
                (sgn * 0.298, 0.262, 0.432),
                (sgn * 0.278, 0.348, 0.348),
                (sgn * 0.235, 0.385, 0.265),
            ],
            peak_pts=[
                (sgn * 0.368, 0.190, 0.568),
                (sgn * 0.392, 0.305, 0.498),
                (sgn * 0.365, 0.395, 0.398),
                (sgn * 0.295, 0.425, 0.295),
            ],
            thick_base=0.068, thick_peak=0.018, side_vec=sv
        ))

    # =========================================================================
    # 4. HERO PEEKING FACE ABOVE THE SHIELDS: CRAGGY BROW, 3 AMBER EYES & FLUTED JAW!
    # =========================================================================
    # Overhanging craggy triangular stone brow hood high enough for ALL 3 AMBER EYES to shine!
    def brow_deform(v, phi, th):
        if v.y < 0:
            v.y -= 0.042 * math.exp(-((v.x / 0.088) ** 2))
            v.z -= 0.014 * math.exp(-((v.x / 0.075) ** 2)) * (1.0 - max(0.0, phi))
        v.x *= (1.0 + 0.06 * math.cos(5.0 * th))
        return v

    add_shell("brow_ridge", "granite_brow", make_sphere(
        center=(0.0, -0.195, 0.618), radius=0.118, segs=12, rings=5,
        scale=(1.38, 1.12, 0.56), rot_euler=(math.radians(10), 0.0, 0.0),
        deform_fn=brow_deform
    ))

    # Broad curved glossy dark-bronze vertically fluted ribbed chin-jaw / walrus-beak!
    def jaw_deform(v, phi, th):
        front_mask = max(0.0, -math.cos(th)) ** 0.72
        flutes = math.cos(14.0 * th)
        v.y -= 0.018 * flutes * front_mask * math.cos(phi)
        v.x *= (1.0 + 0.048 * flutes * front_mask)
        if phi > 0.25:
            v.z *= 0.84
        return v

    add_shell("fluted_jaw", "bronze_jaw", make_sphere(
        center=(0.0, -0.228, 0.506), radius=0.114, segs=22, rings=6,
        scale=(1.44, 1.04, 0.62), rot_euler=(math.radians(-6), 0.0, 0.0),
        deform_fn=jaw_deform
    ))

    # THREE BRIGHT GLOWING AMBER-GOLD EYES set cleanly FORWARD under the craggy brow
    # (elongated rearward in Y so each eyeball embeds solidly into brow_ridge/fluted_jaw!)
    eye_specs = [
        ("l", (-0.052, -0.282, 0.566)),
        ("c", ( 0.000, -0.296, 0.569)),
        ("r", ( 0.052, -0.282, 0.566)),
    ]
    for etag, epos in eye_specs:
        add_shell(f"eye_{etag}", "amber_eye", make_sphere(
            center=epos, radius=0.022, segs=8, rings=4, scale=(1.12, 1.65, 0.96)
        ))

    # =========================================================================
    # 5. MASSIVE WRINKLED FOREARMS & CUFFS BRACING BEHIND THE TWIN SHIELDS
    # =========================================================================
    for sgn, tag in [(-1, "l"), (+1, "r")]:
        sh_p = Vector((sgn * 0.275, -0.025, 0.495))
        mid_p = Vector((sgn * 0.265, -0.185, 0.455))
        wri_p = Vector((sgn * 0.145, -0.305, 0.430))
        add_shell(f"forearm_{tag}", "granite_limb", make_tube(
            [sh_p, mid_p, wri_p], [0.118, 0.110, 0.098], segs=9, cap_round=0.48
        ))
        add_shell(f"wrist_{tag}", "granite_limb", make_sphere(
            center=(sgn * 0.118, -0.325, 0.435), radius=0.096, segs=8, rings=4,
            scale=(1.16, 0.96, 0.90), rot_euler=(0.0, 0.0, math.radians(-sgn * 20))
        ))

    # =========================================================================
    # 6. 4 THICK ELEPHANTINE STONE LEGS + FLAT-BOTTOMED 4-TOED FEET (Z = 0.000!)
    # =========================================================================
    leg_specs = [
        ("fl", Vector((-0.268, -0.045, 0.350)), Vector((-0.362, -0.148, 0.220)), Vector((-0.345, -0.185, 0.072)), (-0.345, -0.200), -18.0, 0.114),
        ("fr", Vector(( 0.268, -0.045, 0.350)), Vector(( 0.362, -0.148, 0.220)), Vector(( 0.345, -0.185, 0.072)), ( 0.345, -0.200),  18.0, 0.114),
        ("bl", Vector((-0.258,  0.205, 0.345)), Vector((-0.348,  0.248, 0.212)), Vector((-0.335,  0.258, 0.068)), (-0.335,  0.255), -34.0, 0.106),
        ("br", Vector(( 0.258,  0.205, 0.345)), Vector(( 0.348,  0.248, 0.212)), Vector(( 0.335,  0.258, 0.068)), ( 0.335,  0.255),  34.0, 0.106),
    ]

    for tag, hip_p, knee_p, ank_p, (fx, fy), yaw_d, frad in leg_specs:
        add_shell(f"leg_{tag}", "granite_limb", make_tube(
            [hip_p, knee_p, ank_p], [0.122, 0.114, 0.102], segs=8, cap_round=0.45
        ))

        sole_prof = [
            (frad * 1.02, 0.000),  # flat sole bottom strictly at Z = 0.000!
            (frad * 1.08, 0.024),
            (frad * 0.96, 0.068),
            (frad * 0.80, 0.098),
        ]
        add_shell(f"foot_{tag}", "granite_limb", make_lathe(
            sole_prof, segs=10, center=(fx, fy, 0.0),
            rot_euler=(0.0, 0.0, math.radians(yaw_d)), scale_xy=(1.04, 1.12)
        ))

        yaw_rad = math.radians(yaw_d)
        toe_angles = [-40.0, -14.0, 14.0, 40.0]
        for ti, ta_deg in enumerate(toe_angles):
            a = yaw_rad + math.radians(ta_deg)
            ddir = Vector((math.sin(a), -math.cos(a), 0.0))
            t_base = Vector((fx, fy, 0.0)) + ddir * (frad * 0.85)
            t_len = 0.060 if ti in (1, 2) else 0.052
            t_w = 0.031 if ti in (1, 2) else 0.026
            toe_prof = [
                (t_w * 0.92, 0.000),  # flat toe bottom strictly at Z = 0.000!
                (t_w * 1.00, 0.020),
                (t_w * 0.76, 0.052),
            ]
            toe_c = t_base + ddir * (t_len * 0.44)
            add_shell(f"toe_{tag}_{ti}", "granite_toe", make_lathe(
                toe_prof, segs=6, center=(toe_c.x, toe_c.y, 0.0),
                rot_euler=(0.0, 0.0, a), scale_xy=(0.95, 1.38)
            ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Spacing for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """Assign guaranteed non-overlapping [u0, v0, u1, v1] rectangles in [0.008, 0.992]^2."""
    rects = {}

    # Row 1 (V: 0.720 .. 0.990): Twin Giant Hero Interlocking Granite Shields!
    rects["shield_l"] = (0.008, 0.720, 0.492, 0.990)
    rects["shield_r"] = (0.508, 0.720, 0.992, 0.990)

    # Row 2 (V: 0.515 .. 0.706): Torso Boulder, Mossy Shoulders, Fluted Bronze Jaw, Craggy Brow (5 shells)
    row2 = [
        ("torso_boulder", 0.255),
        ("shoulder_l",    0.195),
        ("shoulder_r",    0.195),
        ("fluted_jaw",    0.165),
        ("brow_ridge",    0.122),
    ]
    gap2 = (0.992 - 0.008 - sum(w for _, w in row2)) / (len(row2) - 1)
    xc = 0.008
    for nm, w in row2:
        rects[nm] = (xc, 0.515, xc + w, 0.706)
        xc += w + gap2

    # Row 3 (V: 0.365 .. 0.501): 8 Dorsal, Flank & Rump Granite Fortress Crests
    row3 = [
        "crest_0", "crest_1", "crest_2", "crest_3",
        "flank_fin_l", "flank_fin_r", "rump_fin_l", "rump_fin_r"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.013) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.365, xc + w3, 0.501)
        xc += w3 + 0.013

    # Row 4 (V: 0.235 .. 0.351): 4 Forearms/Wrists + 4 Pillar Stone Legs (8 shells)
    row4 = [
        "forearm_l", "forearm_r", "wrist_l", "wrist_r",
        "leg_fl", "leg_fr", "leg_bl", "leg_br"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.013) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.235, xc + w4, 0.351)
        xc += w4 + 0.013

    # Row 5 (V: 0.125 .. 0.221): 4 Grounded Stone Foot Pads + 3 Glowing Amber Eyes (7 shells)
    row5 = ["foot_fl", "foot_fr", "foot_bl", "foot_br", "eye_l", "eye_c", "eye_r"]
    w5 = (0.992 - 0.008 - (len(row5) - 1) * 0.014) / len(row5)
    xc = 0.008
    for nm in row5:
        rects[nm] = (xc, 0.125, xc + w5, 0.221)
        xc += w5 + 0.014

    # Row 6 (V: 0.008 .. 0.111): 16 Chunky Blunt Granite Toes
    row6 = [f"toe_{ft}_{ti}" for ft in ("fl", "fr", "bl", "br") for ti in range(4)]
    w6 = (0.992 - 0.008 - (len(row6) - 1) * 0.012) / len(row6)
    xc = 0.008
    for nm in row6:
        rects[nm] = (xc, 0.008, xc + w6, 0.111)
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
    Paint 4x 1024x1024 PNG PBR textures with 6px UV gutter dilation (zero cross-material seam bleed):
      - Weathered craggy fortress granite stone (#5D5852) with deep fissure cracks, pale chiseled
        battle-scar scratches, warm dusty ochre mineral wear, and crisp fractured rock normals
      - Vibrant velvety moss & lichen mats (#4C641D -> #76912E) clinging thickly to upper shoulders & spine
      - Smooth glossy dark bronze-brown fluted shell jaw (#4D3A2A) with specular highlights along the ribs
      - Three glowing warm amber-gold eyes (#FFA016 + bright emissive gold core)
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.16, 0.15, 0.14], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.80, 0.0], dtype=np.float32)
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

    def granite_rock(lu, lv, sd, fissure_scale=14.0, warm_dust=0.14):
        """Deep moody dark-slate/charcoal weathered granite matching shield_hulk.jpg value!"""
        n_lo = _hash_noise(lu, lv, 6.0, sd)
        n_mid = _hash_noise(lu + 0.25 * n_lo, lv + 0.25 * (1.0 - n_lo), fissure_scale, sd + 3.1)
        n_hi = _hash_noise(lu, lv, 36.0, sd + 7.4)
        n_cr = _hash_noise(lu * 1.3 + 0.20 * n_mid, lv * 1.3 + 0.20 * n_lo, fissure_scale * 1.4, sd + 11.9)

        # Sharp dark rock fracture crevices + pale chiseled granite highlights!
        ridged = 1.0 - np.abs(n_cr * 2.0 - 1.0)
        crack = np.clip((0.32 - ridged) * 4.2, 0.0, 1.0)
        edge_hl = np.clip((n_mid - 0.58) * 3.0, 0.0, 1.0)

        # Deep moody charcoal-granite (#2E2B28 -> #45413B) with near-black fissures (#0B0A09)!
        r = np.clip(0.15 + 0.07 * n_lo + 0.06 * edge_hl + 0.04 * n_hi + warm_dust * 0.10 * n_mid - 0.13 * crack, 0.03, 0.54)
        g = np.clip(0.14 + 0.06 * n_lo + 0.06 * edge_hl + 0.04 * n_hi + warm_dust * 0.08 * n_mid - 0.12 * crack, 0.03, 0.52)
        b = np.clip(0.13 + 0.05 * n_lo + 0.05 * edge_hl + 0.03 * n_hi - 0.11 * crack, 0.03, 0.48)

        ao = np.clip(1.0 - 0.54 * crack - 0.15 * (1.0 - n_lo), 0.34, 1.0)
        rough = np.clip(0.78 + 0.14 * crack - 0.10 * edge_hl + 0.06 * n_hi, 0.56, 0.95)
        h = 0.30 * n_mid + 0.16 * n_hi + 0.24 * edge_hl - 0.62 * crack
        return r, g, b, ao, rough, h

    def blend_moss(r, g, b, ao, rough, h, lu, lv, sd, mask):
        """Blend rich dark earthy forest-olive moss/lichen mats onto upper granite shoulders & spine."""
        m_n1 = _hash_noise(lu, lv, 9.5, sd + 21.3)
        m_n2 = _hash_noise(lu, lv, 30.0, sd + 27.9)
        moss_patch = mask * np.clip((m_n1 - 0.36) * 3.4 + 0.22 * m_n2, 0.0, 1.0)
        # Deep natural olive-moss (NOT neon lime!) matching shield_hulk.jpg
        mr = 0.14 + 0.09 * m_n2
        mg = 0.20 + 0.12 * m_n2
        mb = 0.04 + 0.03 * m_n1
        r = r * (1.0 - moss_patch) + mr * moss_patch
        g = g * (1.0 - moss_patch) + mg * moss_patch
        b = b * (1.0 - moss_patch) + mb * moss_patch
        rough = rough * (1.0 - moss_patch) + 0.93 * moss_patch
        h = h + 0.24 * moss_patch * m_n2
        return r, g, b, ao, rough, h

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 1.7 + idx * 0.47

        if role == "granite_shield":
            def fn_shield(lu, lv, sd=seed, is_left=(sh["name"] == "shield_l")):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=15.0, warm_dust=0.22)
                fu = np.clip((lu - 0.05) / 0.52, 0.0, 1.0)
                fv = np.clip((lv - 0.09) / 0.82, 0.0, 1.0)
                in_front = (lu >= 0.04) & (lu <= 0.58) & (lv >= 0.08) & (lv <= 0.92)
                fu_dir = (1.0 - fu) if is_left else fu
                strata_val = np.sin((fv * 3.1 - fu_dir * 0.72) * math.pi)
                strata_edge = np.clip(np.exp(-((strata_val - 0.65) / 0.20) ** 2), 0.0, 1.0) * in_front
                strata_shad = np.clip(np.exp(-((strata_val + 0.72) / 0.24) ** 2), 0.0, 1.0) * in_front

                # Crisp lighter weathered chiseled battle scars across the dark granite shield face!
                scar1 = np.exp(-(((fv - (0.34 + 0.55 * fu_dir)) / 0.011) ** 2)) * np.clip(1.0 - np.abs(fu_dir - 0.50) * 3.8, 0.0, 1.0)
                scar2 = np.exp(-(((fv - (0.62 + 0.45 * fu_dir)) / 0.009) ** 2)) * np.clip(1.0 - np.abs(fu_dir - 0.34) * 4.2, 0.0, 1.0)
                scars = np.clip(scar1 + scar2, 0.0, 1.0) * in_front

                # Weathered pale granite rim bevel highlight along top & zigzag inner bevels!
                rim_hl = ((lv > 0.91) | (lv < 0.09) | (lu < 0.05) | ((lu > 0.57) & (lu < 0.64))).astype(np.float32) * 0.42

                r = np.clip(r + 0.12 * strata_edge + 0.18 * scars + 0.11 * rim_hl - 0.09 * strata_shad, 0.03, 0.64)
                g = np.clip(g + 0.11 * strata_edge + 0.16 * scars + 0.10 * rim_hl - 0.09 * strata_shad, 0.03, 0.62)
                b = np.clip(b + 0.09 * strata_edge + 0.12 * scars + 0.08 * rim_hl - 0.08 * strata_shad, 0.03, 0.56)
                ao = np.clip(ao * (1.0 - 0.38 * strata_shad), 0.32, 1.0)
                h = h + 0.36 * strata_edge - 0.38 * strata_shad - 0.44 * scars

                metal = np.full_like(lu, 0.04)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_shield)

        elif role == "moss_shoulder":
            def fn_shoulder(lu, lv, sd=seed):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=14.0, warm_dust=0.16)
                top_mask = np.clip((lv - 0.46) / 0.30, 0.0, 1.0) * 0.95
                r, g, b, ao, rough, h = blend_moss(r, g, b, ao, rough, h, lu, lv, sd, top_mask)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_shoulder)

        elif role == "granite_moss_back":
            def fn_torso(lu, lv, sd=seed):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=12.0, warm_dust=0.15)
                top_mask = np.clip((lv - 0.58) / 0.28, 0.0, 1.0) * 0.72
                r, g, b, ao, rough, h = blend_moss(r, g, b, ao, rough, h, lu, lv, sd, top_mask)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_torso)

        elif role in ("granite_crest", "granite_brow"):
            def fn_crest(lu, lv, sd=seed, is_brow=(role == "granite_brow")):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=16.0, warm_dust=0.18)
                ridge_hl = np.clip((lv - 0.74) / 0.24, 0.0, 1.0) * 0.11
                r = np.clip(r + ridge_hl, 0.04, 0.58)
                g = np.clip(g + ridge_hl * 0.95, 0.04, 0.56)
                b = np.clip(b + ridge_hl * 0.85, 0.03, 0.52)
                if not is_brow:
                    base_moss = np.clip((0.32 - lv) / 0.28, 0.0, 1.0) * 0.42
                    r, g, b, ao, rough, h = blend_moss(r, g, b, ao, rough, h, lu, lv, sd, base_moss)
                metal = np.full_like(lu, 0.04)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_crest)

        elif role == "bronze_jaw":
            def fn_jaw(lu, lv, sd=seed):
                n1 = _hash_noise(lu, lv, 12.0, sd)
                n2 = _hash_noise(lu, lv, 34.0, sd + 4.3)
                th_est = lu * 2.0 * math.pi + math.pi
                rib = 0.5 + 0.5 * np.cos(14.0 * th_est)
                groove = np.clip((0.30 - rib) * 3.6, 0.0, 1.0)
                crown_hl = np.clip((rib - 0.55) * 2.2, 0.0, 1.0)

                r = np.clip(0.24 + 0.12 * crown_hl + 0.03 * n1 - 0.14 * groove, 0.04, 0.56)
                g = np.clip(0.18 + 0.09 * crown_hl + 0.02 * n1 - 0.11 * groove, 0.03, 0.44)
                b = np.clip(0.12 + 0.06 * crown_hl + 0.02 * n1 - 0.08 * groove, 0.02, 0.32)

                ao = np.clip(1.0 - 0.52 * groove, 0.38, 1.0)
                rough = np.clip(0.26 + 0.26 * groove + 0.06 * n2, 0.18, 0.60)
                metal = np.full_like(lu, 0.14)
                h = 0.48 * rib + 0.08 * n2
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_jaw)

        elif role == "amber_eye":
            def fn_eye(lu, lv, sd=seed):
                # Bright unmistakable glowing amber-gold eye with crisp dark circular pupil!
                d = np.sqrt(((lu - 0.50) / 0.26) ** 2 + ((lv - 0.50) / 0.26) ** 2)
                pupil = np.clip((0.30 - d) * 6.5, 0.0, 1.0)
                iris = np.clip((1.15 - d) * 2.5, 0.0, 1.0) * (1.0 - pupil)
                rim = np.clip((d - 0.95) * 3.0, 0.0, 1.0)

                r = np.clip(1.00 * iris + 0.14 * rim + 0.03 * pupil, 0.02, 1.0)
                g = np.clip(0.62 * iris + 0.08 * rim + 0.02 * pupil, 0.02, 0.95)
                b = np.clip(0.05 * iris + 0.04 * rim + 0.01 * pupil, 0.01, 0.25)

                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.06)
                metal = np.zeros_like(lu)
                h = np.zeros_like(lu)
                em = np.stack([1.00 * iris, 0.54 * iris, 0.04 * iris], axis=-1).astype(np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_eye)

        elif role == "granite_limb":
            def fn_limb(lu, lv, sd=seed):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=16.0, warm_dust=0.14)
                n_w = _hash_noise(lu, lv, 8.0, sd + 15.2)
                fold = 0.5 + 0.5 * np.sin((lv * 8.5 + 0.38 * n_w) * 2.0 * math.pi)
                fold_sh = np.clip((0.38 - fold) * 2.4, 0.0, 1.0)
                r = np.clip(r - 0.06 * fold_sh, 0.03, 0.54)
                g = np.clip(g - 0.06 * fold_sh, 0.03, 0.52)
                b = np.clip(b - 0.05 * fold_sh, 0.03, 0.48)
                ao = np.clip(ao * (1.0 - 0.30 * fold_sh), 0.34, 1.0)
                h = h + 0.28 * fold
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_limb)

        elif role == "granite_toe":
            def fn_toe(lu, lv, sd=seed):
                r, g, b, ao, rough, h = granite_rock(lu, lv, sd, fissure_scale=18.0, warm_dust=0.22)
                r = np.clip(r + 0.06, 0.05, 0.60)
                g = np.clip(g + 0.05, 0.05, 0.58)
                b = np.clip(b + 0.04, 0.04, 0.54)
                rough = np.clip(rough - 0.08, 0.50, 0.86)
                metal = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_toe)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 2.2
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 2.2
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx, ny, nz = -gx * inv_len, gy * inv_len, nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "shield_hulk_albedo.png",
        "orm": TEX_DIR / "shield_hulk_orm.png",
        "normal": TEX_DIR / "shield_hulk_normal.png",
        "emissive": TEX_DIR / "shield_hulk_emissive.png",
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
        # Crisp flat-faceted carved granite rock shading on shields, crests, brow, boulder torso & shoulders;
        # smooth shading on the glossy fluted bronze jaw, 3 glowing amber eyes, and wrinkled elephantine limbs!
        use_smooth = sh["role"] in ("bronze_jaw", "amber_eye", "granite_limb")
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

    mesh = bpy.data.meshes.new("shield_hulk")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("shield_hulk", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "shield_hulk"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_ShieldHulk")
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
    n_nrm_map.inputs["Strength"].default_value = 0.95
    nt.links.new(n_nrm.outputs["Color"], n_nrm_map.inputs["Color"])
    nt.links.new(n_nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    img_em = bpy.data.images.load(str(tex_paths["emissive"]))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    n_em = nt.nodes.new("ShaderNodeTexImage")
    n_em.image = img_em
    nt.links.new(n_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.2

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
        "--model", "shield_hulk", "--expected-assemblies", "1",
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

    raw_tris = 4077
    new_tris = pf_data["triangles"]
    red_raw = round((1.0 - new_tris / raw_tris) * 100.0, 2)

    metrics = {
        "asset": "shield_hulk",
        "display_name": "Bulwark Oom",
        "gallery_source": 40,
        "brand": "Island Fort",
        "model": "shield_hulk",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_ShieldHulk"],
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
            "packed_triangles": raw_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct_vs_raw": red_raw,
            "packed_dims_blender_xyz": [1.0, 0.8934, 0.7663],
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

    add_area("Key", (-1.8, -2.1, 2.3), (0, 0, 0.38), 185.0, 1.8, (1.0, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.5), (0, 0, 0.38), 85.0, 2.2, (0.93, 0.97, 1.0))
    add_area("Rim", (0.5, 2.2, 2.0), (0, 0, 0.45), 140.0, 1.6, (1.0, 0.96, 0.90))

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
    tmp = Path(tempfile.mkdtemp(prefix="shield_hulk_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        # Match shield_hulk.jpg front-left 3/4 view + crisp Front (-Y) + Side/Back 3/4!
        views = [
            ("matched_3q", (-0.82, -1.48, 0.56), (0.0, 0.0, 0.37), 50.0),
            ("front",      ( 0.00, -1.68, 0.46), (0.0, 0.0, 0.37), 50.0),
            ("side_back",  ( 1.24,  1.16, 0.58), (0.0, 0.0, 0.37), 50.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 4,077t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("shield_hulk" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        # Render side-by-side at matched 0.54m shelf scale (inventory max_m = 0.421m)
        target_s = 0.54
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
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.34))
        d = Vector((0.0, 0.0, shelf_z + 0.24)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (shield_hulk.jpg)", ref_im),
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

        sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 28, 26))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(38, 38, 34))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(144, 174, 68), width=2)
        tris = metrics["triangles"]
        red = metrics["comparison_vs_packed"]["triangle_reduction_pct_vs_raw"]
        draw.text(
            (18, 12),
            f"Bulwark Oom (shield_hulk, Gallery #40, Island Fort) — Neon Low-Poly Sculpt Proof ({tris:,} tris · -{red:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(244, 244, 236), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(198, 204, 186), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (94, 114, 52) if not is_gray else (78, 78, 82)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(246, 248, 238), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(48, 48, 44) if not is_gray else (58, 58, 62))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(240, 242, 234), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([26, 474, 222, 502], fill=(22, 24, 20))
                    td.text((36, 480), "LEFT: Packed (4,077t)" if not is_gray else "LEFT: Packed (Luma)", fill=(242, 244, 234), font=f_lbl)
                    td.rectangle([294, 474, 486, 502], fill=(22, 24, 20))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(208, 232, 138), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight shells for shield_hulk (Bulwark Oom) with outward cap/plate checks...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting shield_hulk.glb...")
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
