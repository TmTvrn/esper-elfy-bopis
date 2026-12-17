#!/usr/bin/env python3
"""
Deterministic Blender 5.3 bpy builder for Brimwinder Lull (`tide_reeler`).
Gallery Source #48, Bath (`scenery/station.glb`, 9,336 packed tris = 9,158 + 178 glass `tide_reeler_shell`).

Builds a clean, faithful, low-poly OPAQUE PBR replacement sculpt (~3,000-3,500 tris,
~64%+ reduction vs 9,336 raw tris), consolidating the transparent `tide_reeler_shell`
into 1 OPAQUE PBR material (`M_TideReeler`) with:
  - 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) packed in GLB & textures/
  - Clean >=6px UV gutter dilation (zero material seam bleed, zero UV overlaps)
  - Root node named `tide_reeler`, extras including `replaces_transparent_shell: true` & `replaces_shell_id: "tide_reeler_shell"`
  - Z_min == 0.0 (all 3 webbed tripod feet flat-grounded on Z=0), max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 100% PASS on tools/check-sculpt.mjs and neon_preflight.py (all 12 gates)
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

# Always import bpy before bmesh / mathutils
import bpy
import bmesh
from mathutils import Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tide_reeler"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tide_reeler.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
PYTHON_BIN = "/home/antigravity/.neon-tools/.venv/bin/python"

MODEL_ID = "tide_reeler"
SHELL_ID = "tide_reeler_shell"
DISPLAY_NAME = "Brimwinder Lull"
GALLERY_SOURCE = 48
COLLECTION_NAME = "Bath"
ORIG_BODY_TRIS = 9158
ORIG_SHELL_TRIS = 178
ORIG_TRIS = ORIG_BODY_TRIS + ORIG_SHELL_TRIS  # 9,336 packed tris
ORIG_DIMS_BLENDER = [1.0000, 0.5891, 0.9537]
MAT_NAME = "M_TideReeler"
TEX_SIZE = 1024


@dataclass
class ShellRecord:
    name: str
    role: str  # skin_net, skin, mouth, tooth, eye, stone, leather, shell, bronze, water
    verts: np.ndarray
    tris: np.ndarray
    uv_per_corner: np.ndarray
    params: dict
    rect: tuple = (0.0, 0.0, 1.0, 1.0)


# ---------------------------------------------------------------------------
# Watertight Analytical Mesh Helpers
# ---------------------------------------------------------------------------
def signed_volume(verts: np.ndarray, tris: np.ndarray) -> float:
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    return float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))) / 6.0)


def ensure_outward_winding(verts: np.ndarray, tris: np.ndarray, uv_corners: np.ndarray):
    vol = signed_volume(verts, tris)
    if vol < 0.0:
        tris = tris[:, [0, 2, 1]].copy()
        uv_corners = uv_corners[:, [0, 2, 1], :].copy()
        vol = -vol
    return tris, uv_corners, vol


def build_grid_uv_shell(
    name: str,
    role: str,
    rings: list,
    cap_bottom_pt: np.ndarray,
    cap_top_pt: np.ndarray,
    params: dict = None,
) -> ShellRecord:
    """
    Closed watertight lathe/tube shell with strictly disjoint UV regions:
      - Bottom cap disk: [0.02, 0.46] x [0.01, 0.13]
      - Top cap disk:    [0.54, 0.98] x [0.01, 0.13]
      - Side wall:       [0.01, 0.99] x [0.16, 0.99]
    """
    M = len(rings)
    N = len(rings[0])
    verts = []
    for r in rings:
        verts.extend(r)
    bot_idx = len(verts)
    verts.append(np.asarray(cap_bottom_pt, dtype=np.float64))
    top_idx = len(verts)
    verts.append(np.asarray(cap_top_pt, dtype=np.float64))
    verts_arr = np.asarray(verts, dtype=np.float64)

    tris = []
    uvs = []
    u_min, u_max = 0.01, 0.99
    v_wall_min, v_wall_max = 0.16, 0.99

    for j in range(M - 1):
        v0 = v_wall_min + (v_wall_max - v_wall_min) * (j / (M - 1))
        v1 = v_wall_min + (v_wall_max - v_wall_min) * ((j + 1) / (M - 1))
        for i in range(N):
            inext = (i + 1) % N
            u0 = u_min + (u_max - u_min) * (i / N)
            u1 = u_min + (u_max - u_min) * ((i + 1) / N)
            a = j * N + i
            b = j * N + inext
            c = (j + 1) * N + inext
            d = (j + 1) * N + i
            tris.append([a, b, c])
            uvs.append([[u0, v0], [u1, v0], [u1, v1]])
            tris.append([a, c, d])
            uvs.append([[u0, v0], [u1, v1], [u0, v1]])

    bcx, bcy, brx, bry = 0.24, 0.07, 0.20, 0.052
    for i in range(N):
        inext = (i + 1) % N
        th0 = 2.0 * math.pi * (i / N)
        th1 = 2.0 * math.pi * ((i + 1) / N)
        p0 = [bcx + brx * math.cos(th0), bcy + bry * math.sin(th0)]
        p1 = [bcx + brx * math.cos(th1), bcy + bry * math.sin(th1)]
        tris.append([bot_idx, inext, i])
        uvs.append([[bcx, bcy], p1, p0])

    tcx, tcy, trx, try_ = 0.76, 0.07, 0.20, 0.052
    top_off = (M - 1) * N
    for i in range(N):
        inext = (i + 1) % N
        th0 = 2.0 * math.pi * (i / N)
        th1 = 2.0 * math.pi * ((i + 1) / N)
        p0 = [tcx + trx * math.cos(th0), tcy + try_ * math.sin(th0)]
        p1 = [tcx + trx * math.cos(th1), tcy + try_ * math.sin(th1)]
        tris.append([top_idx, top_off + i, top_off + inext])
        uvs.append([[tcx, tcy], p0, p1])

    tris_arr = np.asarray(tris, dtype=np.int32)
    uvs_arr = np.asarray(uvs, dtype=np.float64)
    tris_arr, uvs_arr, vol = ensure_outward_winding(verts_arr, tris_arr, uvs_arr)
    assert vol > 1e-10, f"Degenerate volume on {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def build_ellipsoid(
    name: str,
    role: str,
    center: np.ndarray,
    rx: float,
    ry: float,
    rz: float,
    n_seg: int = 8,
    n_rings: int = 4,
    rot_mat: np.ndarray = None,
    flat_bottom_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Watertight ellipsoid aligned optionally by 3x3 rot_mat and optionally flattened at Z=flat_bottom_z."""
    c = np.asarray(center, dtype=np.float64)
    R = np.eye(3) if rot_mat is None else np.asarray(rot_mat, dtype=np.float64)
    rings = []
    for j in range(1, n_rings):
        lat = -0.5 * math.pi + math.pi * (j / n_rings)
        ring = []
        for i in range(n_seg):
            lon = 2.0 * math.pi * (i / n_seg)
            local = np.array([
                rx * math.cos(lat) * math.cos(lon),
                ry * math.cos(lat) * math.sin(lon),
                rz * math.sin(lat),
            ])
            pt = c + R @ local
            if flat_bottom_z is not None and pt[2] < flat_bottom_z:
                pt[2] = flat_bottom_z
            ring.append(pt)
        rings.append(np.asarray(ring, dtype=np.float64))
    bot = c + R @ np.array([0.0, 0.0, -rz])
    top = c + R @ np.array([0.0, 0.0, +rz])
    if flat_bottom_z is not None and bot[2] < flat_bottom_z:
        bot[2] = flat_bottom_z
    return build_grid_uv_shell(name, role, rings, bot, top, params=params)


def build_swept_tube(
    name: str,
    role: str,
    pts: np.ndarray,          # (M, 3) open centerline
    radii_a: np.ndarray,      # (M,) radius along normal 1
    radii_b: np.ndarray,      # (M,) radius along normal 2
    n_seg: int = 8,
    up_hint: np.ndarray = None,
    cap_ext: float = 0.008,
    flat_end_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Watertight swept elliptical tube along an open 3D curve using smooth parallel transport."""
    M = len(pts)
    pts = np.asarray(pts, dtype=np.float64)
    ra = np.asarray(radii_a, dtype=np.float64)
    rb = np.asarray(radii_b, dtype=np.float64)

    tangents = []
    for i in range(M):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == M - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        t /= np.linalg.norm(t) + 1e-12
        tangents.append(t)

    # Initial frame
    hint = np.array([0.0, 0.0, 1.0]) if up_hint is None else np.asarray(up_hint, dtype=np.float64)
    t0 = tangents[0]
    e1 = hint - np.dot(hint, t0) * t0
    if np.linalg.norm(e1) < 1e-4:
        e1 = np.array([1.0, 0.0, 0.0]) - np.dot(np.array([1.0, 0.0, 0.0]), t0) * t0
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(t0, e1)
    e2 /= np.linalg.norm(e2)

    rings = []
    for i in range(M):
        t = tangents[i]
        if i > 0:
            # Parallel transport previous e1 onto plane perpendicular to t
            e1 = e1 - np.dot(e1, t) * t
            if np.linalg.norm(e1) < 1e-5:
                e1 = np.cross(e2, t)
            e1 /= np.linalg.norm(e1)
            e2 = np.cross(t, e1)
            e2 /= np.linalg.norm(e2)

        ring = []
        for k in range(n_seg):
            th = 2.0 * math.pi * (k / n_seg)
            p = pts[i] + e1 * (ra[i] * math.cos(th)) + e2 * (rb[i] * math.sin(th))
            if flat_end_z is not None and i == M - 1:
                if abs(t[2]) > 1e-3:
                    alpha = (flat_end_z - p[2]) / t[2]
                    p = p + alpha * t
                p[2] = flat_end_z
            ring.append(p)
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = pts[0] - tangents[0] * cap_ext
    if flat_end_z is not None:
        top_pt = rings[-1].mean(axis=0)
        top_pt[2] = flat_end_z
    else:
        top_pt = pts[-1] + tangents[-1] * cap_ext
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params=params)


def build_closed_loop_ribbon(
    name: str,
    role: str,
    loop_pts: np.ndarray,
    ra: float,
    rb: float,
    n_minor: int = 4,
    params: dict = None,
) -> ShellRecord:
    """Watertight closed loop strap/cord following an arbitrary 3D closed curve."""
    M = len(loop_pts)
    center = loop_pts.mean(axis=0)
    verts = []
    t0 = loop_pts[1] - loop_pts[-1]
    t0 /= np.linalg.norm(t0)
    r0 = loop_pts[0] - center
    r0 = r0 - np.dot(r0, t0) * t0
    r0 /= np.linalg.norm(r0)
    prev_r = r0

    for i in range(M):
        tang = loop_pts[(i + 1) % M] - loop_pts[(i - 1) % M]
        tang /= np.linalg.norm(tang)
        rad = loop_pts[i] - center
        rad = rad - np.dot(rad, tang) * tang
        if np.linalg.norm(rad) < 1e-5:
            rad = prev_r - np.dot(prev_r, tang) * tang
        rad /= np.linalg.norm(rad)
        if np.dot(rad, prev_r) < 0.0:
            rad = -rad
        prev_r = rad
        binorm = np.cross(tang, rad)
        binorm /= np.linalg.norm(binorm)
        for j in range(n_minor):
            ph = 2.0 * math.pi * (j / n_minor) + (math.pi * 0.25 if n_minor == 4 else 0.0)
            verts.append(loop_pts[i] + ra * math.cos(ph) * rad + rb * math.sin(ph) * binorm)

    verts_arr = np.asarray(verts, dtype=np.float64)
    tris, uvs = [], []
    for i in range(M):
        inext = (i + 1) % M
        u0 = 0.01 + 0.98 * (i / M)
        u1 = 0.01 + 0.98 * ((i + 1) / M)
        for j in range(n_minor):
            jnext = (j + 1) % n_minor
            v0 = 0.02 + 0.96 * (j / n_minor)
            v1 = 0.02 + 0.96 * ((j + 1) / n_minor)
            a = i * n_minor + j
            b = inext * n_minor + j
            c = inext * n_minor + jnext
            d = i * n_minor + jnext
            tris.append([a, b, c])
            uvs.append([[u0, v0], [u1, v0], [u1, v1]])
            tris.append([a, c, d])
            uvs.append([[u0, v0], [u1, v1], [u0, v1]])

    tris_arr = np.asarray(tris, dtype=np.int32)
    uvs_arr = np.asarray(uvs, dtype=np.float64)
    tris_arr, uvs_arr, vol = ensure_outward_winding(verts_arr, tris_arr, uvs_arr)
    assert vol > 1e-10, f"Degenerate volume on closed loop {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def catmull_rom_sample(ctrl_pts: np.ndarray, n_samples: int) -> np.ndarray:
    """Smooth open Catmull-Rom spline sampling through control points."""
    P = np.asarray(ctrl_pts, dtype=np.float64)
    # Pad endpoints linearly
    p_ext = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    n_segs = len(P) - 1
    out = []
    for s_idx in range(n_samples):
        u = s_idx / (n_samples - 1) * n_segs
        seg = min(int(math.floor(u)), n_segs - 1)
        t = u - seg
        p0, p1, p2, p3 = p_ext[seg], p_ext[seg + 1], p_ext[seg + 2], p_ext[seg + 3]
        t2 = t * t
        t3 = t2 * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return np.asarray(out, dtype=np.float64)


def basis_from_forward(fwd: np.ndarray, up_hint=np.array([0.0, 0.0, 1.0])) -> np.ndarray:
    """Return 3x3 rotation matrix whose +Z column is fwd."""
    z = np.asarray(fwd, dtype=np.float64)
    z /= np.linalg.norm(z) + 1e-12
    x = np.cross(up_hint, z)
    if np.linalg.norm(x) < 1e-4:
        x = np.cross(np.array([1.0, 0.0, 0.0]), z)
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    return np.column_stack([x, y, z])


# ---------------------------------------------------------------------------
# Full Brimwinder Lull (tide_reeler) Assembly Builder
# ---------------------------------------------------------------------------
def build_tide_reeler_shells():
    shells: list[ShellRecord] = []

    # 1. PLUMP AMPHIBIOUS TOAD-BODY WITH INTEGRATED FISHING-NET VEST (Z = 0.19 .. 0.77)
    n_bd = 18
    body_stations = [
        # (z, rx, ry, y_off)
        (0.195, 0.145, 0.125,  0.012),
        (0.245, 0.228, 0.195,  0.008),
        (0.320, 0.270, 0.228,  0.000),
        (0.415, 0.285, 0.236, -0.006),  # widest plump belly
        (0.510, 0.272, 0.225, -0.008),
        (0.595, 0.238, 0.202, -0.012),  # broad shoulders
        (0.665, 0.195, 0.175, -0.020),  # broad frog-chin / jaw
        (0.720, 0.158, 0.146, -0.016),  # eye brow dome
        (0.758, 0.098, 0.092, -0.008),  # crown
    ]
    body_rings = []
    for z, rx, ry, yoff in body_stations:
        ring = []
        for i in range(n_bd):
            lon = -0.5 * math.pi + 2.0 * math.pi * (i / n_bd)
            # Subtle organic cheek bulge around jaw
            bulge = 1.0 + 0.04 * math.cos(2.0 * lon) if 0.62 <= z <= 0.71 else 1.0
            ring.append(np.array([rx * bulge * math.cos(lon), yoff + ry * math.sin(lon), z]))
        body_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "torso_body", "skin_net", body_rings,
        np.array([0.0, 0.012, 0.185]),
        np.array([0.0, -0.008, 0.770]),
        params={"net_v0": 0.10, "net_v1": 0.68},
    ))

    def body_surf(z_val, lon, extra_r=0.008):
        zs = [s[0] for s in body_stations]
        rxs = [s[1] for s in body_stations]
        rys = [s[2] for s in body_stations]
        yos = [s[3] for s in body_stations]
        rx = float(np.interp(z_val, zs, rxs)) + extra_r
        ry = float(np.interp(z_val, zs, rys)) + extra_r
        yo = float(np.interp(z_val, zs, yos))
        return np.array([rx * math.cos(lon), yo + ry * math.sin(lon), z_val])

    # 2. WIDE JOVIAL CORAL-PINK GRIN + LOWER LIP + 7 CUTE POINTED TEETH (Z = 0.64 .. 0.72)
    # Build mouth as a bold curved smiling crescent protruding slightly on the front face
    m_pts = []
    m_ra = []
    m_rb = []
    for k in range(9):
        t = -1.0 + 2.0 * (k / 8.0)  # -1 (left corner) -> +1 (right corner)
        # Smile curves upward at corners, tilting happily up toward raised left arm (+X)!
        lon = -0.5 * math.pi + t * 0.64
        z_m = 0.668 + 0.014 * t + 0.024 * (t * t)
        p = body_surf(z_m, lon, extra_r=0.004)
        m_pts.append(p)
        w_env = math.sqrt(max(0.08, 1.0 - 0.88 * t * t))
        m_ra.append(0.026 * w_env)  # vertical mouth height
        m_rb.append(0.019 * w_env)  # depth
    shells.append(build_swept_tube(
        "mouth_cavity", "mouth", np.asarray(m_pts), np.asarray(m_ra), np.asarray(m_rb),
        n_seg=6, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.004,
    ))

    # Lower wet teal grinning lip cradling the coral smile
    lip_pts = []
    lip_ra = []
    lip_rb = []
    for k in range(9):
        t = -1.0 + 2.0 * (k / 8.0)
        lon = -0.5 * math.pi + t * 0.68
        z_l = 0.648 + 0.014 * t + 0.032 * (t * t)
        lip_pts.append(body_surf(z_l, lon, extra_r=0.011))
        w_env = 0.65 + 0.35 * (1.0 - t * t)
        lip_ra.append(0.015 * w_env)
        lip_rb.append(0.016 * w_env)
    shells.append(build_swept_tube(
        "mouth_lip_bot", "skin", np.asarray(lip_pts), np.asarray(lip_ra), np.asarray(lip_rb),
        n_seg=6, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.004,
    ))

    # 7 cute cream-ivory little conical teeth along lower smile arc
    for k in range(7):
        t = -0.78 + 1.56 * (k / 6.0)
        lon = -0.5 * math.pi + t * 0.60
        z_t = 0.658 + 0.014 * t + 0.024 * (t * t)
        p_base = body_surf(z_t, lon, extra_r=0.016)
        p_tip = p_base + np.array([math.cos(lon) * 0.006, math.sin(lon) * 0.006, 0.022])
        shells.append(build_swept_tube(
            f"tooth_{k}", "tooth",
            np.array([p_base, p_tip]),
            np.array([0.0075, 0.0022]), np.array([0.0075, 0.0022]),
            n_seg=5, cap_ext=0.003,
        ))

    # 3. FIVE EXPRESSIVE CLUSTERED TOAD EYES + BROW SOCKETS (Z = 0.70 .. 0.75)
    # Matching tide_reeler.jpg's iconic 5-eye asymmetrical cluster above the smile!
    eye_specs = [
        # (lon_off_from_front, z_pos, radius)
        (-0.56, 0.705, 0.018),  # far right-outer small eye
        (-0.34, 0.718, 0.022),  # mid-right eye
        (-0.14, 0.742, 0.026),  # big top-left-center hero eye
        (+0.16, 0.738, 0.023),  # mid-left-center eye
        (+0.38, 0.746, 0.021),  # far left-outer upper eye
    ]
    for idx, (dlon, ez, er) in enumerate(eye_specs):
        lon = -0.5 * math.pi + dlon
        p_sock = body_surf(ez, lon, extra_r=0.002)
        out_dir = np.array([math.cos(lon), math.sin(lon), 0.20], dtype=np.float64)
        out_dir /= np.linalg.norm(out_dir)
        R_eye = basis_from_forward(out_dir)
        # Wet teal brow eyelid socket slightly behind/around eyeball
        shells.append(build_ellipsoid(
            f"eyelid_{idx}", "skin",
            p_sock - out_dir * 0.003, er * 1.32, er * 1.24, er * 0.92,
            n_seg=7, n_rings=3, rot_mat=R_eye,
        ))
        # Glossy creamy eyeball facing forward along +Z of R_eye (top cap disk = pupil!)
        shells.append(build_ellipsoid(
            f"eye_{idx}", "eye",
            p_sock + out_dir * (er * 0.42), er, er, er * 0.95,
            n_seg=8, n_rings=3, rot_mat=R_eye,
        ))

    # 4. STONE-FLOAT NECKLACE (CORD + 5 CHUNKY WEATHERED STONE BEADS) & DIAGONAL LEATHER STRAP
    cord_pts = []
    for k in range(14):
        th = -0.5 * math.pi + 2.0 * math.pi * (k / 14)
        # Sags slightly in front across chest (Z=0.585), higher around back neck (Z=0.635)
        z_c = 0.608 - 0.028 * math.cos(th + 0.5 * math.pi)
        cord_pts.append(body_surf(z_c, th, extra_r=0.011))
    shells.append(build_closed_loop_ribbon(
        "neck_cord", "leather", np.asarray(cord_pts), ra=0.010, rb=0.010, n_minor=4,
    ))

    # 5 chunky weathered sea-stone float beads strung across the front chest necklace
    bead_dlons = [-0.55, -0.28, 0.00, +0.28, +0.55]
    for idx, dlon in enumerate(bead_dlons):
        lon = -0.5 * math.pi + dlon
        z_b = 0.580 + 0.028 * (dlon * dlon)
        p_b = body_surf(z_b, lon, extra_r=0.022)
        tang = np.array([-math.sin(lon), math.cos(lon), 0.14 * dlon], dtype=np.float64)
        R_b = basis_from_forward(tang)
        shells.append(build_ellipsoid(
            f"stone_bead_{idx}", "stone",
            p_b, 0.032, 0.030, 0.030, n_seg=8, n_rings=3, rot_mat=R_b,
            params={"seed": 70 + idx},
        ))

    # Diagonal dark leather cross-body strap holding the seashell reel
    strap_pts = []
    for k in range(16):
        th = -0.5 * math.pi + 2.0 * math.pi * (k / 16)
        # Runs from high upper-left shoulder (+X, Z=0.61) down across front chest to reel (-X, Z=0.38)
        z_s = 0.495 + 0.125 * math.cos(th - 0.35)
        strap_pts.append(body_surf(z_s, th, extra_r=0.013))
    shells.append(build_closed_loop_ribbon(
        "reel_strap", "leather", np.asarray(strap_pts), ra=0.011, rb=0.026, n_minor=4,
    ))

    # 5. GIANT STRIPED SCALLOP-SHELL REEL & BRONZE HAND CRANK (front-right hip!)
    # Reel sits prominently at (-0.155, -0.215, 0.355), spool axis pointing out-left (-X, slightly -Y)
    reel_c = np.array([-0.155, -0.215, 0.355], dtype=np.float64)
    reel_ax = np.array([-0.88, -0.44, 0.16], dtype=np.float64)
    reel_ax /= np.linalg.norm(reel_ax)
    R_reel = basis_from_forward(reel_ax)

    # Fluted scalloped seashell spool (concave central barrel + two thick ribbed shell flanges!)
    # Stations along reel_ax from inner side (-0.095) to outer crank side (+0.095)
    reel_prof = [
        (-0.095, 0.118),  # inner shell rim
        (-0.068, 0.132),  # inner flange crest
        (-0.042, 0.094),  # spool recess
        ( 0.000, 0.090),  # spool waist
        (+0.042, 0.094),  # spool recess
        (+0.068, 0.132),  # outer flange crest
        (+0.095, 0.116),  # outer shell rim
    ]
    n_rl = 14
    reel_rings = []
    for s_ax, r_base in reel_prof:
        ring = []
        for i in range(n_rl):
            th = 2.0 * math.pi * (i / n_rl)
            # Subtle 7-lobe scallop flute wave around the shell rim!
            flute = 1.0 + 0.065 * math.cos(7.0 * th)
            local = np.array([r_base * flute * math.cos(th), r_base * flute * math.sin(th), s_ax])
            ring.append(reel_c + R_reel @ local)
        reel_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "reel_shell_drum", "shell", reel_rings,
        reel_c + R_reel @ np.array([0.0, 0.0, -0.080]),
        reel_c + R_reel @ np.array([0.0, 0.0, +0.088]),
        params={"ribs": 14},
    ))

    # Bronze/pewter hand crank emerging from outer face (+reel_ax) toward character's right fist!
    p_axle_0 = reel_c + R_reel @ np.array([0.0, 0.0, 0.070])
    p_axle_1 = reel_c + R_reel @ np.array([0.0, 0.0, 0.175])
    crank_up = np.array([0.0, -0.20, 1.0])
    crank_up = crank_up - np.dot(crank_up, reel_ax) * reel_ax
    crank_up /= np.linalg.norm(crank_up)
    p_crank_2 = p_axle_1 + crank_up * 0.088
    p_grip_end = p_crank_2 + reel_ax * 0.125

    shells.append(build_swept_tube(
        "reel_crank_hub", "bronze",
        np.array([p_axle_0, p_axle_0 + reel_ax * 0.036]),
        np.array([0.032, 0.028]), np.array([0.032, 0.028]), n_seg=7, cap_ext=0.004,
    ))
    shells.append(build_swept_tube(
        "reel_crank_bar", "bronze",
        np.array([p_axle_0, p_axle_1, p_crank_2, p_grip_end]),
        np.array([0.017, 0.017, 0.017, 0.019]), np.array([0.017, 0.017, 0.017, 0.019]),
        n_seg=6, cap_ext=0.005,
    ))

    # 6. EXPRESSIVE MUSCULAR AMPHIBIOUS ARMS & FISTS
    # Right arm (viewer LEFT, -X): arches wide from shoulder down to crank handle!
    p_fist_R = p_crank_2 + reel_ax * 0.078
    arm_R_ctrl = np.array([
        [-0.19, -0.02, 0.575],
        [-0.37, -0.04, 0.625],
        [-0.46, -0.10, 0.505],
        p_fist_R + np.array([-0.01, 0.03, 0.02]),
    ])
    arm_R_pts = catmull_rom_sample(arm_R_ctrl, 9)
    arm_R_r = np.array([0.072, 0.064, 0.058, 0.056, 0.054, 0.052, 0.050, 0.048, 0.044])
    shells.append(build_swept_tube(
        "arm_R", "skin", arm_R_pts, arm_R_r, arm_R_r * 0.94, n_seg=7, cap_ext=0.012,
    ))
    shells.append(build_ellipsoid(
        "fist_R", "skin", p_fist_R + np.array([0.005, -0.005, 0.005]),
        0.062, 0.056, 0.058, n_seg=8, n_rings=3,
    ))
    for fk in range(3):
        kn_pos = p_fist_R + np.array([-0.035 + 0.026 * fk, -0.044, -0.012 + 0.008 * fk])
        shells.append(build_ellipsoid(
            f"knuckle_R_{fk}", "skin", kn_pos, 0.020, 0.022, 0.026, n_seg=6, n_rings=3,
        ))

    # Left arm (viewer RIGHT, +X): reaching triumphantly UP & OUT holding the swirling water stream!
    p_fist_L = np.array([0.405, -0.055, 0.805])
    arm_L_ctrl = np.array([
        [0.19, -0.02, 0.565],
        [0.31, -0.03, 0.645],
        [0.38, -0.04, 0.725],
        p_fist_L,
    ])
    arm_L_pts = catmull_rom_sample(arm_L_ctrl, 8)
    arm_L_r = np.array([0.072, 0.062, 0.056, 0.054, 0.052, 0.050, 0.048, 0.044])
    shells.append(build_swept_tube(
        "arm_L", "skin", arm_L_pts, arm_L_r, arm_L_r * 0.94, n_seg=7, cap_ext=0.012,
    ))
    shells.append(build_ellipsoid(
        "fist_L", "skin", p_fist_L + np.array([0.010, -0.005, 0.012]),
        0.066, 0.060, 0.062, n_seg=8, n_rings=3,
    ))
    for fk in range(3):
        kn_pos = p_fist_L + np.array([0.026 + 0.014 * fk, -0.042, -0.014 + 0.022 * fk])
        shells.append(build_ellipsoid(
            f"knuckle_L_{fk}", "skin", kn_pos, 0.022, 0.024, 0.022, n_seg=6, n_rings=3,
        ))

    # 7. THREE STURDY AMPHIBIOUS TRIPOD LEGS + WEB-TOES FLAT-GROUNDED AT Z = 0.000!
    leg_defs = [
        ("front",  np.array([-0.020, -0.065, 0.255]), np.array([-0.035, -0.105, 0.135]), np.array([-0.052, -0.120, 0.000]), np.array([-0.15, -0.98, 0.0])),
        ("back_L", np.array([-0.165,  0.030, 0.255]), np.array([-0.245,  0.050, 0.135]), np.array([-0.305,  0.055, 0.000]), np.array([-0.82, -0.57, 0.0])),
        ("back_R", np.array([+0.175,  0.025, 0.255]), np.array([+0.255,  0.040, 0.135]), np.array([+0.315,  0.045, 0.000]), np.array([+0.82, -0.57, 0.0])),
    ]
    for ltag, p_hip, p_kn, p_ft, fdir in leg_defs:
        fdir = fdir / np.linalg.norm(fdir)
        fside = np.array([-fdir[1], fdir[0], 0.0])
        leg_pts = np.array([p_hip, p_kn, p_ft + np.array([0.0, 0.0, 0.048]), p_ft])
        leg_r = np.array([0.080, 0.066, 0.068, 0.072])
        shells.append(build_swept_tube(
            f"leg_{ltag}", "skin", leg_pts, leg_r, leg_r * 0.95,
            n_seg=7, cap_ext=0.015, flat_end_z=0.0,
        ))
        for tk, ang_deg in enumerate([-32.0, 0.0, +32.0]):
            ar = math.radians(ang_deg)
            tdir = fdir * math.cos(ar) + fside * math.sin(ar)
            R_toe = basis_from_forward(tdir)
            toe_c = p_ft + tdir * 0.068 + np.array([0.0, 0.0, 0.024])
            shells.append(build_ellipsoid(
                f"toe_{ltag}_{tk}", "skin", toe_c,
                0.024, 0.026, 0.046, n_seg=6, n_rings=3, rot_mat=R_toe, flat_bottom_z=0.0,
            ))

    # 8. CONSOLIDATED OPAQUE SWIRLING WATER-STREAM RIBBON (replaces glass `tide_reeler_shell`!)
    p_reel_mouth = reel_c - reel_ax * 0.055
    water_ctrl = np.array([
        p_reel_mouth,                                      # 0: inside seashell spool core
        [-0.02, -0.255, 0.295],                            # 1: sweeping right across lower belly
        [+0.25, -0.235, 0.345],                            # 2: right-front lower sweep
        [+0.36, -0.020, 0.405],                            # 3: right flank lower loop
        [+0.22, +0.225, 0.455],                            # 4: back-right sweep
        [-0.08, +0.255, 0.485],                            # 5: behind back
        [-0.29, +0.105, 0.495],                            # 6: left-back sweep (clears right arm!)
        [-0.17, -0.185, 0.485],                            # 7: crosses neatly above seashell reel!
        [+0.08, -0.245, 0.525],                            # 8: diagonal sweep up across chest
        [+0.34, -0.170, 0.590],                            # 9: sweeping out right
        [+0.47, -0.075, 0.695],                            # 10: dramatic outer right arc!
        p_fist_L + np.array([0.015, -0.005, 0.005]),       # 11: gripped solidly inside raised left fist!
        [+0.24, -0.045, 0.875],                            # 12: launching overhead leftwards
        [+0.04, -0.045, 0.935],                            # 13: high arching wave peak!
        [-0.12, -0.045, 0.925],                            # 14: wave crest bend
        [-0.19, -0.045, 0.855],                            # 15: curling Hokusai hook tip!
        [-0.13, -0.045, 0.808],                            # 16: curled wave-spray tip!
    ], dtype=np.float64)

    n_w = 34
    w_pts = catmull_rom_sample(water_ctrl, n_w)
    ts = np.linspace(0.0, 1.0, n_w)
    # Ribbon thickness: full surging stream out of reel -> wide dynamic ribbon around body ->
    # pinched slightly inside fist -> swelling into frothy wave crest -> tapering cleanly to hook tip!
    w_ra = np.interp(
        ts,
        [0.0, 0.12, 0.45, 0.68, 0.78, 0.88, 0.95, 1.0],
        [0.040, 0.044, 0.036, 0.034, 0.028, 0.044, 0.026, 0.009],
    )
    w_rb = np.interp(
        ts,
        [0.0, 0.12, 0.45, 0.68, 0.78, 0.88, 0.95, 1.0],
        [0.024, 0.022, 0.019, 0.018, 0.022, 0.024, 0.016, 0.007],
    )
    shells.append(build_swept_tube(
        "water_stream", "water", w_pts, w_ra, w_rb,
        n_seg=7, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.006,
        params={"crest_t": 0.78},
    ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "torso_body":      (0.50, 0.42),
        "water_stream":    (0.46, 0.30),
        "reel_shell_drum": (0.34, 0.24),
        "arm_R":           (0.18, 0.14),
        "arm_L":           (0.18, 0.14),
        "mouth_cavity":    (0.14, 0.10),
        "mouth_lip_bot":   (0.14, 0.07),
        "reel_strap":      (0.20, 0.08),
        "neck_cord":       (0.18, 0.06),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "eye":
            w, h = (0.11, 0.11)
        elif sh.role == "stone":
            w, h = (0.11, 0.09)
        elif sh.name.startswith("leg_"):
            w, h = (0.15, 0.13)
        elif sh.name.startswith("fist_"):
            w, h = (0.12, 0.10)
        elif sh.role == "bronze":
            w, h = (0.12, 0.08)
        elif sh.role == "tooth":
            w, h = (0.065, 0.065)
        else:
            w, h = (0.082, 0.068)
        items.append((idx, w, h))

    # Pad = 0.009 (~9.2 px at 1024) so 4px bleed per side leaves >1px clean buffer -> ZERO seam bleed!
    pad = 0.009
    order = sorted(items, key=lambda x: (-x[2], -x[1]))

    def try_pack(scale: float):
        x, y = pad, pad
        row_h = 0.0
        placed = {}
        for idx, w, h in order:
            sw, sh_ = w * scale, h * scale
            if x + sw + pad > 1.0:
                x = pad
                y += row_h + pad
                row_h = 0.0
            if y + sh_ + pad > 1.0:
                return None
            placed[idx] = (x, y, x + sw, y + sh_)
            x += sw + pad
            row_h = max(row_h, sh_)
        return placed

    lo, hi = 0.20, 1.40
    best = None
    for _ in range(28):
        mid = 0.5 * (lo + hi)
        res = try_pack(mid)
        if res is not None:
            best = res
            lo = mid
        else:
            hi = mid
    assert best is not None, "UV atlas packing failed"

    for idx, sh in enumerate(shells):
        sh.rect = best[idx]


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Synthesis (with clean 6px gutter dilation!)
# ---------------------------------------------------------------------------
def height_to_normal(H: np.ndarray, strength: float = 2.6) -> np.ndarray:
    dH_du = 0.5 * (np.roll(H, -1, axis=1) - np.roll(H, 1, axis=1))
    dH_du[:, 0] = H[:, 1] - H[:, 0]
    dH_du[:, -1] = H[:, -1] - H[:, -2]

    dH_dv = 0.5 * (np.roll(H, 1, axis=0) - np.roll(H, -1, axis=0))
    dH_dv[0, :] = H[0, :] - H[1, :]
    dH_dv[-1, :] = H[-2, :] - H[-1, :]

    nx = -dH_du * strength
    ny = -dH_dv * strength
    nz = np.ones_like(H)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    return np.stack([nx * inv_len * 0.5 + 0.5, ny * inv_len * 0.5 + 0.5, nz * inv_len * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(shells: list[ShellRecord]):
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.16, 0.30, 0.31], dtype=np.float32)
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.35, dtype=np.float32)
    metal = np.zeros((S, S), dtype=np.float32)
    normal = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    def hash2(ix, iy, seed=0):
        v = np.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453
        return v - np.floor(v)

    def wet_skin_pattern(lu, lv_w, seed):
        # Wet dark sea-teal amphibious toad skin with subtle organic pebbled pores & rich satin sheen!
        p1 = np.sin(lu * 62.0 + seed) * np.sin(lv_w * 54.0 + seed * 1.7)
        p2 = np.sin(lu * 135.0 + lv_w * 42.0 + seed * 2.3) * np.cos(lv_w * 118.0 - lu * 25.0)
        bumps = 0.5 + 0.28 * p1 + 0.22 * p2
        c_deep = np.array([0.11, 0.25, 0.26], dtype=np.float32)
        c_mid  = np.array([0.18, 0.36, 0.37], dtype=np.float32)
        c_hi   = np.array([0.28, 0.46, 0.45], dtype=np.float32)
        t1 = np.clip(bumps, 0.0, 1.0)[:, :, None]
        col = c_deep * (1.0 - t1) + c_mid * t1
        spec_fleck = np.clip((bumps - 0.65) / 0.35, 0.0, 1.0)[:, :, None]
        col = col * (1.0 - 0.35 * spec_fleck) + c_hi * (0.35 * spec_fleck)
        rgh = np.clip(0.38 - 0.06 * bumps + 0.08 * (1.0 - bumps), 0.30, 0.48)
        return col, bumps, rgh

    for sh_idx, sh in enumerate(shells):
        u0, v0, u1, v1 = sh.rect
        # 4px dilation on each side (safe inside pad=0.009 ~ 9px -> >= 6px total inter-island gutter bleed!)
        px0 = max(0, int(math.floor(u0 * S)) - 4)
        px1 = min(S, int(math.ceil(u1 * S)) + 4)
        py0 = max(0, int(math.floor((1.0 - v1) * S)) - 4)
        py1 = min(S, int(math.ceil((1.0 - v0) * S)) + 4)

        xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / S
        U_grid, V_grid = np.meshgrid(xs, ys)
        lu = np.clip((U_grid - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((V_grid - v0) / max(1e-6, v1 - v0), 0.0, 1.0)
        lv_w = np.clip((lv - 0.16) / 0.83, 0.0, 1.0)
        seed = sh.params.get("seed", sh_idx * 17 + 5)

        if sh.role == "skin_net":
            col, bumps, rgh = wet_skin_pattern(lu, lv_w, seed)
            H = bumps * 0.25

            nv0 = sh.params.get("net_v0", 0.10)
            nv1 = sh.params.get("net_v1", 0.68)
            in_vest = (lv_w >= nv0) & (lv_w <= nv1)

            nx_coord = lu * 16.0
            ny_coord = (lv_w - nv0) / max(1e-4, nv1 - nv0) * 8.5
            d1 = np.abs(((nx_coord + ny_coord) % 1.0) - 0.5)
            d2 = np.abs(((nx_coord - ny_coord) % 1.0) - 0.5)
            rope_w = 0.095
            s1 = np.clip(1.0 - d1 / rope_w, 0.0, 1.0)
            s2 = np.clip(1.0 - d2 / rope_w, 0.0, 1.0)
            knot = np.clip(1.0 - np.sqrt(d1 * d1 + d2 * d2) / (rope_w * 1.45), 0.0, 1.0)
            net_h = np.maximum(np.maximum(s1, s2) * 0.78, knot * 1.0)
            hem_bot = np.clip(1.0 - np.abs(lv_w - nv0) / 0.022, 0.0, 1.0)
            hem_top = np.clip(1.0 - np.abs(lv_w - nv1) / 0.022, 0.0, 1.0)
            net_h = np.where(in_vest, np.maximum(net_h, np.maximum(hem_bot, hem_top) * 0.90), 0.0)
            net_mask = net_h > 0.12

            twist = 0.5 + 0.5 * np.sin((nx_coord + ny_coord) * 28.0 + (nx_coord - ny_coord) * 28.0)
            rope_col = np.array([0.62, 0.50, 0.34], dtype=np.float32) * (0.76 + 0.30 * net_h[:, :, None] + 0.10 * twist[:, :, None])
            net_shadow = np.where(in_vest, np.clip(1.0 - np.minimum(d1, d2) / (rope_w * 2.1), 0.0, 1.0) * 0.42, 0.0)

            col = col * (1.0 - net_shadow[:, :, None])
            blend = np.clip((net_h - 0.08) / 0.24, 0.0, 1.0)[:, :, None]
            col = col * (1.0 - blend) + np.clip(rope_col, 0.0, 1.0) * blend
            rgh = np.where(net_mask, 0.86, rgh)
            ao_loc = np.where(net_mask, 0.62 + 0.38 * net_h, 1.0 - 0.50 * net_shadow)
            H_tot = np.where(net_mask, 0.30 + 0.70 * net_h, H)

            cap_mask = lv < 0.145
            col[cap_mask] = np.array([0.16, 0.34, 0.35], dtype=np.float32)
            rgh[cap_mask] = 0.38
            H_tot[cap_mask] = 0.25

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.where(cap_mask, 0.92, ao_loc)
            rough[py0:py1, px0:px1] = rgh
            normal[py0:py1, px0:px1] = height_to_normal(H_tot, strength=4.2)

        elif sh.role == "skin":
            col, bumps, rgh = wet_skin_pattern(lu, lv_w, seed)
            if sh.name.startswith("toe_"):
                tip = np.clip((lv_w - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
                col = col * (1.0 - 0.28 * tip) + np.array([0.48, 0.46, 0.38], dtype=np.float32) * (0.28 * tip)
            cap_mask = lv < 0.145
            col[cap_mask] = np.array([0.16, 0.34, 0.35], dtype=np.float32)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.84 + 0.16 * bumps
            rough[py0:py1, px0:px1] = np.where(cap_mask, 0.38, rgh)
            normal[py0:py1, px0:px1] = height_to_normal(bumps * 0.45, strength=2.4)

        elif sh.role == "mouth":
            rim = np.sin(lu * math.pi)
            c_dark = np.array([0.36, 0.11, 0.13], dtype=np.float32)
            c_pink = np.array([0.74, 0.34, 0.36], dtype=np.float32)
            t = np.clip(0.35 + 0.65 * rim, 0.0, 1.0)[:, :, None]
            albedo[py0:py1, px0:px1] = c_dark * (1.0 - t) + c_pink * t
            ao[py0:py1, px0:px1] = 0.55 + 0.40 * rim
            rough[py0:py1, px0:px1] = 0.26

        elif sh.role == "tooth":
            grad = 0.78 + 0.22 * lv_w[:, :, None]
            albedo[py0:py1, px0:px1] = np.array([0.93, 0.89, 0.78], dtype=np.float32) * grad
            ao[py0:py1, px0:px1] = 0.75 + 0.25 * lv_w
            rough[py0:py1, px0:px1] = 0.24

        elif sh.role == "eye":
            # Glossy creamy-white toad eyeball with crisp dark round pupil & bright catchlight!
            dx_c = (lu - 0.76) / 0.20
            dy_c = (lv - 0.07) / 0.052
            r_cap = np.sqrt(dx_c * dx_c + dy_c * dy_c)
            in_top_cap = (lv < 0.145) & (lu > 0.50)

            col = np.full((*lu.shape, 3), [0.95, 0.92, 0.82], dtype=np.float32)
            sclera_shade = np.clip(0.82 + 0.18 * lv_w, 0.78, 1.0)[:, :, None]
            col = np.where(in_top_cap[:, :, None], col, col * sclera_shade)

            # Crisp cute round black pupil (r_cap < 0.38) leaving wide creamy-white sclera visible!
            pupil = in_top_cap & (r_cap < 0.38)
            iris_ring = in_top_cap & (r_cap >= 0.38) & (r_cap < 0.48)
            col[iris_ring] = np.array([0.36, 0.34, 0.24], dtype=np.float32)
            col[pupil] = np.array([0.02, 0.03, 0.04], dtype=np.float32)
            glint = in_top_cap & (((dx_c + 0.13) ** 2 + (dy_c - 0.13) ** 2) < 0.022)
            col[glint] = np.array([1.0, 1.0, 1.0], dtype=np.float32)

            albedo[py0:py1, px0:px1] = col
            ao[py0:py1, px0:px1] = 0.96
            rough[py0:py1, px0:px1] = 0.14

        elif sh.role == "stone":
            # Weathered pitted limestone / sea-float necklace beads matching tide_reeler.jpg
            n1 = np.sin(lu * 24.0 + seed) * np.cos(lv_w * 20.0 + seed * 1.4)
            n2 = np.sin(lu * 62.0 - lv_w * 48.0 + seed * 3.1)
            pits = np.clip(0.5 + 0.30 * n1 + 0.20 * n2, 0.0, 1.0)
            c_lo = np.array([0.46, 0.44, 0.38], dtype=np.float32)
            c_hi = np.array([0.78, 0.76, 0.69], dtype=np.float32)
            col = c_lo * (1.0 - pits[:, :, None]) + c_hi * pits[:, :, None]
            # Darken drilled hole ends slightly
            hole_ao = 1.0 - 0.42 * (np.exp(-(lv_w / 0.14) ** 2) + np.exp(-((1.0 - lv_w) / 0.14) ** 2))
            col *= hole_ao[:, :, None]
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(hole_ao * (0.65 + 0.35 * pits), 0.35, 1.0)
            rough[py0:py1, px0:px1] = 0.84 + 0.10 * (1.0 - pits)
            normal[py0:py1, px0:px1] = height_to_normal(pits * 0.7, strength=3.4)

        elif sh.role == "leather":
            # Dark weathered wet sea-leather strap & necklace cord
            grain = 0.5 + 0.3 * np.sin(lu * 80.0 + lv * 12.0 + seed) + 0.2 * np.sin(lu * 190.0)
            edge_stitch = np.exp(-((lv - 0.15) / 0.04) ** 2) + np.exp(-((lv - 0.85) / 0.04) ** 2)
            c_lo = np.array([0.16, 0.11, 0.08], dtype=np.float32)
            c_hi = np.array([0.32, 0.23, 0.17], dtype=np.float32)
            col = c_lo * (1.0 - grain[:, :, None]) + c_hi * grain[:, :, None]
            col += np.array([0.08, 0.06, 0.04], dtype=np.float32) * (edge_stitch[:, :, None] * 0.35)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.72 + 0.28 * grain
            rough[py0:py1, px0:px1] = 0.62 + 0.14 * (1.0 - grain)
            normal[py0:py1, px0:px1] = height_to_normal(grain * 0.45, strength=2.2)

        elif sh.role == "shell":
            # Giant striped pearlescent scallop-shell reel (cream, rose-mauve & warm ochre bands + fluted ribs!)
            ribs = 0.5 + 0.5 * np.cos(lu * 2.0 * math.pi * 7.0)
            # Concentric shell growth bands along lv_w (rim -> waist -> rim)
            bands = 0.5 + 0.5 * np.sin(lv_w * 28.0 + 1.4 * np.sin(lu * 2.0 * math.pi * 7.0))
            fine = 0.5 + 0.5 * np.sin(lv_w * 96.0 + lu * 14.0)

            c_cream = np.array([0.88, 0.82, 0.74], dtype=np.float32)
            c_mauve = np.array([0.66, 0.50, 0.52], dtype=np.float32)
            c_ochre = np.array([0.52, 0.39, 0.31], dtype=np.float32)

            b1 = np.clip(bands, 0.0, 1.0)[:, :, None]
            col = c_mauve * (1.0 - b1) + c_cream * b1
            # Deeper warm ochre inside fluted valleys & recessed inner spool barrel
            recess = np.exp(-((lv_w - 0.50) / 0.22) ** 2)[:, :, None]
            valley = np.clip(1.0 - ribs, 0.0, 1.0)[:, :, None]
            col = col * (1.0 - 0.35 * valley) + c_ochre * (0.35 * valley)
            col *= (1.0 - 0.28 * recess) * (0.94 + 0.08 * fine[:, :, None])

            # Inner & outer caps: dark hollowed water-core on bottom cap, pearlescent spiral hub on top cap
            in_bot_cap = (lv < 0.145) & (lu <= 0.50)
            in_top_cap = (lv < 0.145) & (lu > 0.50)
            col[in_bot_cap] = np.array([0.08, 0.22, 0.26], dtype=np.float32)
            col[in_top_cap] = np.array([0.74, 0.65, 0.58], dtype=np.float32)

            H = np.where(lv < 0.145, 0.5, 0.55 * ribs + 0.30 * bands + 0.15 * fine)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.where(in_bot_cap, 0.35, 0.58 + 0.42 * ribs)
            rough[py0:py1, px0:px1] = np.clip(0.32 + 0.18 * (1.0 - ribs), 0.24, 0.58)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=4.2)

        elif sh.role == "bronze":
            # Weathered brushed marine bronze/pewter crank hardware!
            brush = 0.5 + 0.5 * np.sin(lu * 120.0 + seed)
            c_br = np.array([0.56, 0.49, 0.38], dtype=np.float32) * (0.88 + 0.20 * brush[:, :, None])
            albedo[py0:py1, px0:px1] = np.clip(c_br, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.85
            rough[py0:py1, px0:px1] = 0.32 + 0.08 * (1.0 - brush)
            metal[py0:py1, px0:px1] = 0.86
            normal[py0:py1, px0:px1] = height_to_normal(brush * 0.25, strength=1.4)

        elif sh.role == "water":
            # LUMINOUS OPAQUE SEA-GLASS WATER STREAM (consolidating transparent `tide_reeler_shell`!)
            # Helical flowing turquoise/aqua streaks + crisp bright seafoam crest along overhead wave curl!
            swirl_1 = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 3.0 - lv_w * 11.0))
            swirl_2 = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 5.0 - lv_w * 19.0 + 0.35))
            ripples = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 8.0 + lv_w * 28.0))
            flow = 0.55 * swirl_1 + 0.30 * swirl_2 + 0.15 * ripples

            # Seafoam intensifies along bright ridge streaks AND across the breaking overhead wave crest (lv_w > 0.78)
            crest_zone = np.clip((lv_w - 0.76) / 0.24, 0.0, 1.0)
            foam_streak = np.clip((flow - 0.66) / 0.30, 0.0, 1.0) ** 1.4
            foam = np.clip(foam_streak * (0.55 + 0.55 * crest_zone) + 0.42 * (crest_zone ** 1.5) * swirl_1, 0.0, 1.0)

            c_deep = np.array([0.04, 0.34, 0.42], dtype=np.float32)
            c_aqua = np.array([0.12, 0.74, 0.80], dtype=np.float32)
            c_bright = np.array([0.46, 0.92, 0.96], dtype=np.float32)
            c_foam = np.array([0.92, 0.98, 1.00], dtype=np.float32)

            f1 = np.clip(flow, 0.0, 1.0)[:, :, None]
            col = c_deep * (1.0 - f1) + c_aqua * f1
            hi_glint = np.clip((flow - 0.52) / 0.48, 0.0, 1.0)[:, :, None]
            col = col * (1.0 - 0.50 * hi_glint) + c_bright * (0.50 * hi_glint)
            fm = foam[:, :, None]
            col = col * (1.0 - fm) + c_foam * fm

            # Subtle sunlit sea-glass inner glow in emissive so OPAQUE water pops luminously against dark skin!
            em_col = (c_aqua * (0.35 + 0.50 * f1) + c_foam * (0.45 * fm)) * 0.52

            cap_mask = lv < 0.145
            col[cap_mask] = c_aqua
            em_col[cap_mask] = c_aqua * 0.30

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(em_col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.88 + 0.12 * flow
            # Ultra-glossy wet sea-glass water (roughness ~0.10 on liquid, ~0.34 on frothy white seafoam)
            rough[py0:py1, px0:px1] = np.clip(0.10 + 0.24 * foam, 0.08, 0.38)
            metal[py0:py1, px0:px1] = np.clip(0.16 * (1.0 - foam), 0.0, 0.18)
            normal[py0:py1, px0:px1] = height_to_normal(flow * 0.80 + foam * 0.20, strength=3.6)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray(np.clip(np.round(albedo * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm = np.stack([ao, rough, metal], axis=-1)
    Image.fromarray(np.clip(np.round(orm * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(np.round(normal * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(np.round(emissive * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Build Blender Mesh + Normalize + Single OPAQUE PBR Material
# ---------------------------------------------------------------------------
def build_tide_reeler_mesh():
    shells = build_tide_reeler_shells()
    assign_uv_atlas(shells)

    all_verts_list, all_tris_list, all_uvs_list, shells_info = [], [], [], []
    v_off = 0

    for sh in shells:
        u0, v0, u1, v1 = sh.rect
        all_verts_list.append(sh.verts)
        all_tris_list.append(sh.tris + v_off)
        uv_atlas = np.empty_like(sh.uv_per_corner)
        uv_atlas[:, :, 0] = u0 + sh.uv_per_corner[:, :, 0] * (u1 - u0)
        uv_atlas[:, :, 1] = v0 + sh.uv_per_corner[:, :, 1] * (v1 - v0)
        all_uvs_list.append(uv_atlas)

        vol = signed_volume(sh.verts, sh.tris)
        shells_info.append({
            "name": sh.name,
            "role": sh.role,
            "verts": int(len(sh.verts)),
            "tris": int(len(sh.tris)),
            "vol": round(vol, 7),
            "rect": [round(x, 4) for x in sh.rect],
        })
        v_off += len(sh.verts)

    verts_raw = np.vstack(all_verts_list)
    tris_all = np.vstack(all_tris_list)
    uvs_all = np.vstack(all_uvs_list)

    mn = verts_raw.min(axis=0)
    mx = verts_raw.max(axis=0)
    dims = mx - mn
    scale = 1.0 / float(dims.max())
    cx = 0.5 * (mn[0] + mx[0])
    cy = 0.5 * (mn[1] + mx[1])
    cz = float(mn[2])

    norm_verts = np.empty_like(verts_raw)
    norm_verts[:, 0] = (verts_raw[:, 0] - cx) * scale
    norm_verts[:, 1] = (verts_raw[:, 1] - cy) * scale
    norm_verts[:, 2] = (verts_raw[:, 2] - cz) * scale
    norm_verts[norm_verts[:, 2] < 1e-6, 2] = 0.0

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
    bm = bmesh.new()
    bm_verts = [bm.verts.new(tuple(v)) for v in norm_verts]
    bm.verts.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for t_idx, tri in enumerate(tris_all):
        f = bm.faces.new((bm_verts[int(tri[0])], bm_verts[int(tri[1])], bm_verts[int(tri[2])]))
        f.smooth = False
        for k, loop in enumerate(f.loops):
            loop[uv_layer].uv = (float(uvs_all[t_idx, k, 0]), float(uvs_all[t_idx, k, 1]))

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.matrix_world = Matrix.Identity(4)
    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = SHELL_ID

    return obj, shells, norm_verts, tris_all, shells_info


def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Specular IOR Level"].default_value = 0.52
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.72

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale + BOPIS Cart 2.0m vs station.glb)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    cands = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in cands:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("TideReeler_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.50, 0.54, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.05, 2.15), t, 210.0, 1.5, (0.98, 1.00, 1.00))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t, 125.0, 1.7, (0.90, 0.98, 1.00))
    add_area_light("Rim_BL",  (-1.55,  2.10, 1.90), t, 155.0, 1.5, (0.86, 0.98, 1.00))
    add_area_light("Rim_BR",  ( 1.75,  1.85, 1.50), t, 120.0, 1.5, (1.00, 0.96, 0.92))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.20, 0.22, 0.24), roughness=0.80):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="tide_reeler_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (slight front-left angle matching tide_reeler.jpg!)
    im_3q = render_view("matched_3q", (-0.42, -2.05, 0.62), (0.0, 0.0, 0.46), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.10, 0.54), (0.0, 0.0, 0.46), lens=48.0)
    # Side / Back 3/4
    im_back_3q = render_view("side_back", (1.42, 1.48, 0.80), (0.0, 0.0, 0.46), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop) vs station.glb (body + glass shell!)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in (MODEL_ID, SHELL_ID):
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert len(orig_objs) == 2, f"Expected body + shell in station.glb, found {[o.name for o in orig_objs]}"

    all_ov = np.vstack([
        np.array([o.matrix_world @ v.co for v in o.data.vertices])
        for o in orig_objs
    ])
    obmin, obmax = all_ov.min(axis=0), all_ov.max(axis=0)
    oscl = float((obmax - obmin).max())
    ocx, ocy, ozmin = 0.5 * (obmin[0] + obmax[0]), 0.5 * (obmin[1] + obmax[1]), float(obmin[2])
    for o in orig_objs:
        M = o.matrix_world.copy()
        for v in o.data.vertices:
            p = M @ v.co
            v.co = Vector(((p.x - ocx) / oscl, (p.y - ocy) / oscl, (p.z - ozmin) / oscl))
        o.matrix_world = Matrix.Identity(4)
        o.data.update()
        o.name = f"{o.name}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    X_SEP = 0.60
    for o in orig_objs:
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.0, 1.05, 0.06), color_rgb=(0.20, 0.23, 0.25), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.0, 1.05, 0.06), color_rgb=(0.13, 0.15, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (3.0, 0.05, 1.50), color_rgb=(0.15, 0.18, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(16, 28, 34), outline=(92, 168, 178))
            draw.text((x0 + 7, y0 + 3), txt, fill=(242, 252, 254), font=f)
        return out

    red_pct = (1.0 - tri_count / ORIG_TRIS) * 100.0
    im_cart_col = annotate_cart(im_cart, f"LEFT: station+glass ({ORIG_TRIS:,}t)", f"RIGHT: New OPAQUE ({tri_count:,}t, -{red_pct:.1f}%)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: station+glass (Luma)", "RIGHT: New OPAQUE (Luma)")

    cols = [
        ("Gallery Reference (tide_reeler.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (16, 24, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(20, 38, 44))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(78, 152, 164), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Brimwinder Lull (tide_reeler, Gallery #48, Bath) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · -{red_pct:.1f}% vs 9,336t · 1 OPAQUE PBR · Replaces Glass)",
        fill=(242, 252, 254), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · Consolidates tide_reeler_shell into 1 OPAQUE PBR",
        fill=(182, 214, 222), font=f_sub,
    )

    row_meta = [
        ("COLOR", (28, 92, 104), 1),
        ("GRAYSCALE (Rec.709)", (54, 60, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 252, 254, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(28, 42, 48))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(236, 248, 250), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(70, 114, 124), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Brimwinder Lull (tide_reeler) mesh (consolidating glass shell)...")
    obj, shells, norm_verts, tris_all, shells_info = build_tide_reeler_mesh()
    total_tris = len(tris_all)
    red_pct = (1.0 - total_tris / ORIG_TRIS) * 100.0
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris (-{red_pct:.2f}% vs {ORIG_TRIS})")

    print("[2/6] Synthesizing wet teal skin + rope net, scallop reel, bronze crank & luminous aqua water 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(shells)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 tide_reeler.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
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

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print("      check-sculpt.mjs exit:", cs_proc.returncode)
    for ln in cs_proc.stdout.splitlines():
        print("       ", ln)
    if cs_proc.returncode != 0:
        print("      STDERR:", cs_proc.stderr)

    pf_proc = subprocess.run(
        [PYTHON_BIN, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False,
    )
    pf_raw = pf_proc.stdout
    pf_json_str = pf_raw[pf_raw.index("{"):].strip()
    pf_data = json.loads(pf_json_str)
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    print(f"      neon_preflight.py exit={pf_proc.returncode}, all_passed={pf_data.get('all_passed')}")
    for k, v in pf_data.get("checks", {}).items():
        if not v:
            print(f"        FAIL: {k} -> {pf_data}")

    print("[5/6] Writing metrics.json...")
    dims_b = pf_data["dims_blender"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_SOURCE,
        "collection": COLLECTION_NAME,
        "source_scenery": "scenery/station.glb",
        "replaces_transparent_shell": True,
        "replaces_shell_id": SHELL_ID,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": pf_data["triangles"],
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": dims_b,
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
            "exit_code": cs_proc.returncode,
            "stdout": cs_proc.stdout.splitlines(),
        },
        "comparison_vs_station_glb": {
            "original_body_triangles": ORIG_BODY_TRIS,
            "original_glass_shell_triangles": ORIG_SHELL_TRIS,
            "original_packed_triangles": ORIG_TRIS,
            "new_triangles": pf_data["triangles"],
            "triangle_reduction_pct": round((1.0 - pf_data["triangles"] / ORIG_TRIS) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": dims_b,
            "dims_abs_delta": [round(abs(a - b), 4) for a, b in zip(ORIG_DIMS_BLENDER, dims_b)],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering Color + Rec.709 Grayscale proof_sheet.png (including BOPIS Cart 2.0m vs station.glb)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, pf_data["triangles"])
    print("      Saved:", proof_path)
    if not pf_data.get("all_passed") or cs_proc.returncode != 0:
        sys.exit(1)
    print("DONE — tide_reeler 100% PASS!")


if __name__ == "__main__":
    main()
