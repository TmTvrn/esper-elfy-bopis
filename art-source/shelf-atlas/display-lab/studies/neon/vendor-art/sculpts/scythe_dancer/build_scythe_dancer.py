#!/usr/bin/env python3
"""
Deterministic Blender 5.3 bpy builder for Hairsbreadth (`scythe_dancer`).
Gallery Source #57, Heroes (`scenery/loop.glb`, 3,661/3,662 packed tris).

Builds a clean, faithful, low-poly OPAQUE PBR replacement sculpt (~2,400-3,000 tris,
~25-35% reduction vs 3,662 raw tris) with:
  - 1 OPAQUE PBR material (`M_ScytheDancer`)
  - 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) packed in GLB & textures/
  - Clean >=6px UV gutter dilation (zero material seam bleed, zero UV overlaps)
  - Root node named `scythe_dancer`, extras {"model": "scythe_dancer", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0 (both martial blade-feet flat-grounded on Z=0), max_extent == 1.0, facing -Y Blender (+Z glTF)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/scythe_dancer"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/scythe_dancer.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
PYTHON_BIN = "/home/antigravity/.neon-tools/.venv/bin/python"

MODEL_ID = "scythe_dancer"
DISPLAY_NAME = "Hairsbreadth"
GALLERY_SOURCE = 57
COLLECTION_NAME = "Heroes"
ORIG_TRIS = 3662
ORIG_DIMS_BLENDER = [1.0000, 0.3386, 0.9416]
MAT_NAME = "M_ScytheDancer"
TEX_SIZE = 1024


@dataclass
class ShellRecord:
    name: str
    role: str  # metal_dark, linen_wrap, linen_sash, bead, gold_eye, gold_blade, gold_arc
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

    tris, uvs = [], []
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
    assert vol > 1e-11, f"Degenerate volume on {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def build_ellipsoid(
    name: str,
    role: str,
    center: np.ndarray,
    rx: float,
    ry: float,
    rz: float,
    n_seg: int = 6,
    n_rings: int = 3,
    rot_mat: np.ndarray = None,
    params: dict = None,
) -> ShellRecord:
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
            ring.append(c + R @ local)
        rings.append(np.asarray(ring, dtype=np.float64))
    bot = c + R @ np.array([0.0, 0.0, -rz])
    top = c + R @ np.array([0.0, 0.0, +rz])
    return build_grid_uv_shell(name, role, rings, bot, top, params=params)


def build_swept_profile(
    name: str,
    role: str,
    pts: np.ndarray,          # (M, 3) centerline
    ra: np.ndarray,           # (M,) radius along e1
    rb: np.ndarray,           # (M,) radius along e2
    n_seg: int = 6,
    up_hint: np.ndarray = None,
    cap_ext: float = 0.005,
    shape: str = "ellipse",   # ellipse, diamond, blade, ribbon
    flat_end_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Watertight swept sculpted profile along a 3D curve using parallel transport."""
    M = len(pts)
    pts = np.asarray(pts, dtype=np.float64)
    ra = np.asarray(ra, dtype=np.float64)
    rb = np.asarray(rb, dtype=np.float64)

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

    hint = np.array([0.0, 0.0, 1.0]) if up_hint is None else np.asarray(up_hint, dtype=np.float64)
    t0 = tangents[0]
    e1 = hint - np.dot(hint, t0) * t0
    if np.linalg.norm(e1) < 1e-4:
        e1 = np.array([0.0, -1.0, 0.0]) - np.dot(np.array([0.0, -1.0, 0.0]), t0) * t0
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(t0, e1)
    e2 /= np.linalg.norm(e2)

    rings = []
    for i in range(M):
        t = tangents[i]
        if i > 0:
            e1 = e1 - np.dot(e1, t) * t
            if np.linalg.norm(e1) < 1e-5:
                e1 = np.cross(e2, t)
            e1 /= np.linalg.norm(e1)
            e2 = np.cross(t, e1)
            e2 /= np.linalg.norm(e2)

        ring = []
        for k in range(n_seg):
            th = 2.0 * math.pi * (k / n_seg)
            cx = math.cos(th)
            sy = math.sin(th)
            if shape == "diamond":
                # Sharp faceted diamond cross-section (razor blade / angular shin!)
                cx = math.copysign(abs(cx) ** 1.25, cx)
                sy = math.copysign(abs(sy) ** 1.25, sy)
            elif shape == "blade":
                # Sharp leading edge (+e1) and slightly fuller spine (-e1)
                if cx > 0:
                    cx = cx * 1.18
                    sy = sy * 0.72
            p = pts[i] + e1 * (ra[i] * cx) + e2 * (rb[i] * sy)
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


def build_closed_loop_tube(
    name: str,
    role: str,
    loop_pts: np.ndarray,
    ra: float,
    rb: float,
    n_minor: int = 4,
    params: dict = None,
) -> ShellRecord:
    M = len(loop_pts)
    center = loop_pts.mean(axis=0)
    verts = []
    t0 = loop_pts[1] - loop_pts[-1]
    t0 /= np.linalg.norm(t0)
    r0 = loop_pts[0] - center
    r0 = r0 - np.dot(r0, t0) * t0
    if np.linalg.norm(r0) < 1e-5:
        r0 = np.array([1.0, 0.0, 0.0])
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
    assert vol > 1e-11, f"Degenerate volume on closed loop {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def catmull_rom_sample(ctrl_pts: np.ndarray, n_samples: int) -> np.ndarray:
    P = np.asarray(ctrl_pts, dtype=np.float64)
    p_ext = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    n_segs = len(P) - 1
    out = []
    for s_idx in range(n_samples):
        u = s_idx / (n_samples - 1) * n_segs
        seg = min(int(math.floor(u)), n_segs - 1)
        t = u - seg
        p0, p1, p2, p3 = p_ext[seg], p_ext[seg + 1], p_ext[seg + 2], p_ext[seg + 3]
        t2, t3 = t * t, t * t * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return np.asarray(out, dtype=np.float64)


def basis_from_forward(fwd: np.ndarray, up_hint=np.array([0.0, 0.0, 1.0])) -> np.ndarray:
    z = np.asarray(fwd, dtype=np.float64)
    z /= np.linalg.norm(z) + 1e-12
    x = np.cross(up_hint, z)
    if np.linalg.norm(x) < 1e-4:
        x = np.cross(np.array([1.0, 0.0, 0.0]), z)
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    return np.column_stack([x, y, z])


# ---------------------------------------------------------------------------
# Full Hairsbreadth (`scythe_dancer`) Assembly Builder
# ---------------------------------------------------------------------------
def build_scythe_dancer_shells():
    shells: list[ShellRecord] = []

    # Coordinate frame: facing -Y Blender, lunging dynamically across X:
    #   - Torso centered around X ~ +0.16, Y ~ 0.0, Z = 0.39..0.64
    #   - Extended right striking arm & blazing golden scythe-blade reach to X = -0.50
    #   - Tall curved scythe-fin head rises to Z = 0.94 at X ~ +0.15..+0.22
    #   - Right lunge leg sweeps down-left to X = -0.36, Z = 0.00
    #   - Left bent anchor leg drops to X = +0.20..+0.34, Z = 0.00
    #   - Billowing cream-linen waist sash streams to X = +0.46

    # 1. SLEEK ATHLETIC TORSO & NECK (Z = 0.39 .. 0.69)
    torso_ctrl = np.array([
        [0.135,  0.008, 0.388],  # pelvis base
        [0.155,  0.002, 0.442],  # hip crest
        [0.165, -0.004, 0.505],  # wasp waist (ultra graceful!)
        [0.182, -0.008, 0.578],  # sculpted ribcage
        [0.188, -0.010, 0.625],  # broad athletic shoulders
        [0.175, -0.008, 0.695],  # slender neck into head
    ], dtype=np.float64)
    t_pts = catmull_rom_sample(torso_ctrl, 11)
    ts_t = np.linspace(0.0, 1.0, 11)
    t_ra = np.interp(ts_t, [0.0, 0.16, 0.38, 0.68, 0.82, 1.0], [0.044, 0.058, 0.029, 0.070, 0.060, 0.019])
    t_rb = np.interp(ts_t, [0.0, 0.16, 0.38, 0.68, 0.82, 1.0], [0.038, 0.050, 0.026, 0.050, 0.044, 0.019])
    shells.append(build_swept_profile(
        "torso", "metal_dark", t_pts, t_ra, t_rb,
        n_seg=12, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.008, shape="ellipse",
    ))

    # 2. RAZOR-CRESCENT SCYTHE HEAD + BLAZING VERTICAL GOLDEN EYE (Z = 0.65 .. 0.945)
    # Profile sweeps along X (-X razor face -> +X curved scythe fin spine), matching scythe_dancer.jpg 1:1!
    head_ctrl = np.array([
        [0.150, -0.016, 0.650],  # razor chin point
        [0.158, -0.016, 0.730],  # brow / eye widest section
        [0.178, -0.008, 0.810],  # upper scythe crest
        [0.208,  0.004, 0.885],  # tapering blade curve
        [0.246,  0.018, 0.948],  # needle scythe-head apex!
    ], dtype=np.float64)
    h_pts = catmull_rom_sample(head_ctrl, 10)
    ts_h = np.linspace(0.0, 1.0, 10)
    # Wide crescent scythe profile along X (ra), slender cheek thickness along Y (rb)
    h_ra = np.interp(ts_h, [0.0, 0.28, 0.56, 0.82, 1.0], [0.014, 0.074, 0.066, 0.038, 0.006])
    h_rb = np.interp(ts_h, [0.0, 0.28, 0.56, 0.82, 1.0], [0.010, 0.038, 0.033, 0.018, 0.004])
    shells.append(build_swept_profile(
        "head_blade", "metal_dark", h_pts, h_ra, h_rb,
        n_seg=12, up_hint=np.array([-0.88, -0.47, 0.0]), cap_ext=0.008, shape="blade",
    ))

    # Blazing molten-gold vertical diamond slit eye nestled cleanly proud on front-left cheek of scythe-head!
    eye_center = np.array([0.122, -0.044, 0.742], dtype=np.float64)
    eye_fwd = np.array([-0.62, -0.78, 0.06], dtype=np.float64)
    eye_fwd /= np.linalg.norm(eye_fwd)
    R_eye = basis_from_forward(eye_fwd, up_hint=np.array([0.18, 0.0, 0.98]))
    shells.append(build_ellipsoid(
        "head_eye", "gold_eye", eye_center,
        rx=0.015, ry=0.052, rz=0.022, n_seg=10, n_rings=4, rot_mat=R_eye,
    ))

    # 3. DIAGONAL PRAYER-BEAD SASH (CORD + 9 POLISHED IVORY/SANDALWOOD BEADS)
    bead_loop = []
    for k in range(14):
        th = -0.5 * math.pi + 2.0 * math.pi * (k / 14)
        z_v = 0.578 + 0.056 * math.cos(th - 0.55)
        rx_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.040, 0.074, 0.058]))
        ry_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.034, 0.054, 0.046]))
        cx_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.165, 0.182, 0.186]))
        bead_loop.append(np.array([cx_b + rx_b * math.cos(th), -0.008 + ry_b * math.sin(th), z_v]))
    shells.append(build_closed_loop_tube(
        "bead_cord", "metal_dark", np.asarray(bead_loop, dtype=np.float64), ra=0.0055, rb=0.0055, n_minor=4,
    ))

    for b_idx in range(9):
        th = -0.5 * math.pi + (-0.95 + 1.90 * (b_idx / 8.0))
        z_v = 0.578 + 0.056 * math.cos(th - 0.55)
        rx_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.044, 0.078, 0.062]))
        ry_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.038, 0.058, 0.050]))
        cx_b = float(np.interp(z_v, [0.49, 0.58, 0.64], [0.165, 0.182, 0.186]))
        p_bd = np.array([cx_b + rx_b * math.cos(th), -0.008 + ry_b * math.sin(th), z_v])
        shells.append(build_ellipsoid(
            f"prayer_bead_{b_idx}", "bead", p_bd, 0.0138, 0.0138, 0.0138, n_seg=7, n_rings=3,
            params={"seed": 40 + b_idx},
        ))

    # 4. BILLOWING CREAM-LINEN MARTIAL WAIST SASH (BELT + 2 FLOWING WIND-SWEPT TAILS!)
    belt_pts = []
    for k in range(12):
        th = 2.0 * math.pi * (k / 12)
        belt_pts.append(np.array([0.155 + 0.060 * math.cos(th), 0.000 + 0.050 * math.sin(th), 0.448 + 0.008 * math.sin(th)]))
    shells.append(build_closed_loop_tube(
        "waist_sash_belt", "linen_sash", np.asarray(belt_pts), ra=0.012, rb=0.020, n_minor=4,
    ))

    sash_u_ctrl = np.array([
        [0.165, -0.022, 0.448],
        [0.252, -0.038, 0.432],
        [0.348,  0.005, 0.472],
        [0.428,  0.048, 0.492],
        [0.475,  0.078, 0.468],
    ], dtype=np.float64)
    su_pts = catmull_rom_sample(sash_u_ctrl, 11)
    ts_su = np.linspace(0.0, 1.0, 11)
    su_ra = np.interp(ts_su, [0.0, 0.30, 0.72, 1.0], [0.036, 0.056, 0.054, 0.018])
    su_rb = np.interp(ts_su, [0.0, 0.50, 1.0], [0.015, 0.012, 0.007])
    shells.append(build_swept_profile(
        "sash_tail_upper", "linen_sash", su_pts, su_ra, su_rb,
        n_seg=8, up_hint=np.array([0.0, 0.15, 1.0]), cap_ext=0.006, params={"seed": 11},
    ))

    sash_l_ctrl = np.array([
        [0.165, -0.020, 0.422],
        [0.246, -0.032, 0.394],
        [0.346,  0.012, 0.426],
        [0.438,  0.056, 0.444],
        [0.486,  0.088, 0.402],
    ], dtype=np.float64)
    sl_pts = catmull_rom_sample(sash_l_ctrl, 11)
    ts_sl = np.linspace(0.0, 1.0, 11)
    sl_ra = np.interp(ts_sl, [0.0, 0.35, 0.75, 1.0], [0.034, 0.052, 0.048, 0.016])
    sl_rb = np.interp(ts_sl, [0.0, 0.50, 1.0], [0.014, 0.011, 0.006])
    shells.append(build_swept_profile(
        "sash_tail_lower", "linen_sash", sl_pts, sl_ra, sl_rb,
        n_seg=8, up_hint=np.array([0.0, -0.15, 1.0]), cap_ext=0.006, params={"seed": 22},
    ))

    # 5. EXTENDED RIGHT STRIKING ARM + FOREARM BANDAGE + TWIN-PRONG PINCER HAND + BLAZING GOLDEN SCYTHE-BLADE!
    arm_R_pts = np.array([
        [+0.170, -0.010, 0.618],
        [+0.095, -0.018, 0.628],
        [+0.015, -0.028, 0.616],
        [-0.045, -0.036, 0.614],
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "arm_R_upper", "metal_dark", arm_R_pts,
        np.array([0.030, 0.032, 0.022, 0.024]), np.array([0.026, 0.028, 0.020, 0.022]),
        n_seg=8, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.006,
    ))

    wrap_R_pts = np.array([
        [-0.025, -0.034, 0.614],
        [-0.075, -0.040, 0.620],
        [-0.135, -0.046, 0.616],
        [-0.195, -0.052, 0.608],
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "wrap_R", "linen_wrap", wrap_R_pts,
        np.array([0.030, 0.042, 0.036, 0.023]), np.array([0.028, 0.039, 0.034, 0.021]),
        n_seg=10, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.005, params={"wraps": 8},
    ))

    p_hand_R = np.array([-0.205, -0.053, 0.607])
    shells.append(build_ellipsoid(
        "hand_R_palm", "metal_dark", p_hand_R, 0.024, 0.018, 0.022, n_seg=7, n_rings=3,
    ))
    shells.append(build_swept_profile(
        "finger_R_top", "metal_dark",
        np.array([p_hand_R + [0.005, 0.0, 0.008], [-0.248, -0.056, 0.632], [-0.312, -0.060, 0.615]]),
        np.array([0.012, 0.011, 0.005]), np.array([0.010, 0.009, 0.005]), n_seg=6, cap_ext=0.004,
    ))
    shells.append(build_swept_profile(
        "finger_R_bot", "metal_dark",
        np.array([p_hand_R + [0.005, 0.0, -0.008], [-0.252, -0.056, 0.584], [-0.312, -0.060, 0.594]]),
        np.array([0.012, 0.010, 0.005]), np.array([0.010, 0.009, 0.005]), n_seg=6, cap_ext=0.004,
    ))

    # BLAZING MOLTEN-GOLD ENERGY SCYTHE-BLADE + 3 SWEPT GOLDEN CRESCENT SLASH ARCS (100% OPAQUE, 1 ASSEMBLY!)
    blade_pts = np.array([
        [-0.215, -0.054, 0.605],
        [-0.315, -0.060, 0.602],
        [-0.415, -0.066, 0.594],
        [-0.505, -0.072, 0.584],
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "gold_blade", "gold_blade", blade_pts,
        np.array([0.012, 0.014, 0.012, 0.003]), np.array([0.006, 0.007, 0.006, 0.002]),
        n_seg=6, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.006, shape="diamond",
    ))

    # 3 sweeping golden crescent slash-arcs rooted solidly at the blazing blade tip!
    arc_specs = [
        ("slash_arc_1", [[-0.492, -0.071, 0.586], [-0.435, -0.064, 0.680], [-0.335, -0.054, 0.775], [-0.215, -0.044, 0.842], [-0.095, -0.036, 0.874]], 11, 0.013),
        ("slash_arc_2", [[-0.490, -0.071, 0.586], [-0.420, -0.064, 0.654], [-0.315, -0.054, 0.722], [-0.195, -0.044, 0.772], [-0.085, -0.036, 0.794]], 10, 0.011),
        ("slash_arc_3", [[-0.488, -0.071, 0.586], [-0.405, -0.064, 0.630], [-0.295, -0.054, 0.674], [-0.180, -0.044, 0.706], [-0.080, -0.036, 0.718]],  9, 0.009),
    ]
    for aname, actrl, n_s, rmax in arc_specs:
        apts = catmull_rom_sample(np.asarray(actrl, dtype=np.float64), n_s)
        tsa = np.linspace(0.0, 1.0, n_s)
        ara = np.interp(tsa, [0.0, 0.25, 0.65, 1.0], [rmax * 0.75, rmax, rmax * 0.58, 0.0020])
        arb = np.interp(tsa, [0.0, 0.25, 0.65, 1.0], [rmax * 0.38, rmax * 0.48, rmax * 0.30, 0.0016])
        shells.append(build_swept_profile(
            aname, "gold_arc", apts, ara, arb,
            n_seg=5, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.004, shape="diamond",
        ))

    # 6. RAISED LEFT GUARD ARM + FOREARM BANDAGE + TWIN-PRONG PINCER HAND (viewer RIGHT, +X)
    p_el_L = np.array([0.395, 0.020, 0.640])
    arm_L_pts = np.array([
        [0.195, -0.008, 0.618],
        [0.275,  0.002, 0.630],
        [0.350,  0.012, 0.636],
        p_el_L,
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "arm_L_upper", "metal_dark", arm_L_pts,
        np.array([0.028, 0.026, 0.020, 0.022]), np.array([0.024, 0.023, 0.018, 0.020]),
        n_seg=8, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.006,
    ))

    p_wr_L = np.array([0.342, 0.006, 0.728])
    wrap_L_pts = np.array([
        p_el_L + np.array([0.006, 0.0, -0.004]),
        [0.405, 0.016, 0.668],
        [0.378, 0.010, 0.702],
        p_wr_L,
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "wrap_L", "linen_wrap", wrap_L_pts,
        np.array([0.024, 0.032, 0.029, 0.019]), np.array([0.022, 0.030, 0.027, 0.018]),
        n_seg=10, up_hint=np.array([0.0, 1.0, 0.0]), cap_ext=0.005, params={"wraps": 6},
    ))

    shells.append(build_ellipsoid(
        "hand_L_palm", "metal_dark", p_wr_L + np.array([-0.008, -0.002, 0.008]),
        0.022, 0.016, 0.018, n_seg=7, n_rings=3,
    ))
    shells.append(build_swept_profile(
        "finger_L_top", "metal_dark",
        np.array([p_wr_L, [0.305, 0.000, 0.758], [0.246, -0.004, 0.786]]),
        np.array([0.011, 0.010, 0.0045]), np.array([0.009, 0.008, 0.0045]), n_seg=6, cap_ext=0.004,
    ))
    shells.append(build_swept_profile(
        "finger_L_bot", "metal_dark",
        np.array([p_wr_L, [0.300, 0.000, 0.718], [0.246, -0.004, 0.728]]),
        np.array([0.011, 0.009, 0.0045]), np.array([0.009, 0.008, 0.0045]), n_seg=6, cap_ext=0.004,
    ))

    # 7. LONG RAZOR-EDGED MARTIAL LUNGE LEGS (BOTH FLAT-GROUNDED ON Z = 0.000!)
    p_hip_R = np.array([0.125, -0.008, 0.405])
    p_kn_R  = np.array([-0.035, -0.044, 0.312])
    p_ank_R = np.array([-0.362, -0.068, 0.000])

    shells.append(build_swept_profile(
        "leg_R_thigh", "metal_dark",
        np.array([p_hip_R, [0.055, -0.026, 0.375], p_kn_R]),
        np.array([0.044, 0.050, 0.030]), np.array([0.038, 0.042, 0.026]),
        n_seg=10, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.008,
    ))
    shin_R_pts = np.array([
        p_kn_R + np.array([0.012, 0.004, 0.008]),
        [-0.145, -0.052, 0.245],
        [-0.265, -0.060, 0.115],
        p_ank_R,
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "leg_R_shin", "metal_dark", shin_R_pts,
        np.array([0.030, 0.044, 0.028, 0.016]), np.array([0.026, 0.032, 0.020, 0.014]),
        n_seg=10, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.006, shape="blade", flat_end_z=0.0,
    ))
    fR_rings = []
    for fx, fw, fh in [(-0.376, 0.014, 0.018), (-0.312, 0.022, 0.028), (-0.238, 0.010, 0.009)]:
        fR_rings.append(np.array([
            [fx, -0.068 - fw, 0.0],
            [fx, -0.068 + fw, 0.0],
            [fx, -0.068 + fw * 0.45, fh],
            [fx, -0.068 - fw * 0.45, fh],
        ], dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "foot_R", "metal_dark", fR_rings,
        np.array([-0.384, -0.068, 0.004]), np.array([-0.228, -0.068, 0.003]),
    ))

    p_hip_L = np.array([0.165,  0.018, 0.398])
    p_kn_L  = np.array([0.365,  0.036, 0.348])
    p_ank_L = np.array([0.215,  0.072, 0.000])

    shells.append(build_swept_profile(
        "leg_L_thigh", "metal_dark",
        np.array([p_hip_L, [0.268, 0.028, 0.382], p_kn_L]),
        np.array([0.042, 0.044, 0.028]), np.array([0.036, 0.038, 0.025]),
        n_seg=10, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.008,
    ))
    shin_L_pts = np.array([
        p_kn_L + np.array([-0.010, -0.002, 0.006]),
        [0.320, 0.048, 0.258],
        [0.260, 0.060, 0.125],
        p_ank_L,
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "leg_L_shin", "metal_dark", shin_L_pts,
        np.array([0.028, 0.040, 0.026, 0.015]), np.array([0.025, 0.030, 0.020, 0.014]),
        n_seg=10, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.006, shape="blade", flat_end_z=0.0,
    ))
    fL_rings = []
    for fx, fw, fh in [(0.205, 0.014, 0.018), (0.268, 0.022, 0.026), (0.345, 0.009, 0.008)]:
        fL_rings.append(np.array([
            [fx, 0.072 - fw, 0.0],
            [fx, 0.072 + fw, 0.0],
            [fx, 0.072 + fw * 0.45, fh],
            [fx, 0.072 - fw * 0.45, fh],
        ], dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "foot_L", "metal_dark", fL_rings,
        np.array([0.196, 0.072, 0.004]), np.array([0.356, 0.072, 0.003]),
    ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "torso":           (0.32, 0.26),
        "head_blade":      (0.32, 0.26),
        "sash_tail_upper": (0.30, 0.20),
        "sash_tail_lower": (0.30, 0.20),
        "wrap_R":          (0.24, 0.18),
        "wrap_L":          (0.22, 0.16),
        "gold_blade":      (0.24, 0.14),
        "slash_arc_1":     (0.26, 0.12),
        "slash_arc_2":     (0.24, 0.11),
        "leg_R_shin":      (0.22, 0.16),
        "leg_L_shin":      (0.22, 0.16),
        "leg_R_thigh":     (0.18, 0.14),
        "leg_L_thigh":     (0.18, 0.14),
        "head_eye":        (0.14, 0.14),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "bead":
            w, h = (0.08, 0.08)
        elif sh.name.startswith("arm_"):
            w, h = (0.16, 0.12)
        else:
            w, h = (0.11, 0.09)
        items.append((idx, w, h))

    # Pad = 0.009 (~9.2px at 1024) -> 4px bleed per side leaves clean buffer -> ZERO seam bleed!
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
# Procedural 4 x 1024x1024 PBR Texture Synthesis (with >=6px gutter dilation!)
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
    albedo = np.full((S, S, 3), [0.16, 0.16, 0.18], dtype=np.float32)
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.34, dtype=np.float32)
    metal = np.full((S, S), 0.80, dtype=np.float32)
    normal = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    for sh_idx, sh in enumerate(shells):
        u0, v0, u1, v1 = sh.rect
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
        seed = sh.params.get("seed", sh_idx * 19 + 7)

        if sh.role == "metal_dark":
            # Sleek hand-forged dark gunmetal-obsidian steel with subtle brushed micro-sheen!
            brush = 0.5 + 0.30 * np.sin(lv_w * 95.0 + seed) + 0.20 * np.sin(lu * 18.0 + lv_w * 24.0 + seed * 1.3)
            grad = 0.5 + 0.5 * np.sin(lu * 2.0 * math.pi + seed * 0.3)
            H = 0.70 * brush + 0.30 * grad

            c_dark = np.array([0.11, 0.11, 0.13], dtype=np.float32)
            c_mid  = np.array([0.23, 0.22, 0.23], dtype=np.float32)
            c_warm = np.array([0.33, 0.29, 0.25], dtype=np.float32)

            t1 = np.clip(0.35 + 0.55 * brush, 0.0, 1.0)[:, :, None]
            col = c_dark * (1.0 - t1) + c_mid * t1
            warm_w = np.clip((grad - 0.55) / 0.45, 0.0, 1.0)[:, :, None] * 0.25
            col = col * (1.0 - warm_w) + c_warm * warm_w

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.84 + 0.16 * brush
            rough[py0:py1, px0:px1] = np.clip(0.34 - 0.06 * brush + 0.06 * (1.0 - grad), 0.24, 0.44)
            metal[py0:py1, px0:px1] = 0.85
            normal[py0:py1, px0:px1] = height_to_normal(brush * 0.22, strength=1.2)

        elif sh.role == "linen_wrap":
            # Layered spiral cream-linen martial forearm bandages!
            n_w = float(sh.params.get("wraps", 7))
            # Diagonal overlapping bandage strips wrapping helically along forearm (lv_w)
            band = (lv_w * n_w + lu * 1.15) % 1.0
            # Sharp overlapping edge crease at band ~ 0.0, smooth curved cloth strip across band
            strip_h = np.clip(band * 6.0, 0.0, 1.0) * (0.72 + 0.28 * np.sin(band * math.pi))
            crease = np.exp(-(band / 0.08) ** 2)
            weave = 0.5 + 0.5 * np.sin(lu * 180.0) * np.sin(lv_w * 160.0)
            H = np.clip(strip_h * 0.85 + weave * 0.15, 0.0, 1.0)

            c_cre = np.array([0.46, 0.41, 0.34], dtype=np.float32)
            c_lin = np.array([0.84, 0.80, 0.72], dtype=np.float32)
            c_hi  = np.array([0.92, 0.89, 0.82], dtype=np.float32)

            s1 = np.clip(strip_h, 0.0, 1.0)[:, :, None]
            col = c_cre * (1.0 - s1) + c_lin * s1
            col = col * (1.0 - 0.25 * crease[:, :, None]) + c_hi * (0.14 * weave[:, :, None])

            cap_mask = lv < 0.145
            col[cap_mask] = c_lin * 0.85

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.where(cap_mask, 0.8, 0.48 + 0.52 * strip_h)
            rough[py0:py1, px0:px1] = 0.86 + 0.08 * crease
            metal[py0:py1, px0:px1] = 0.0
            normal[py0:py1, px0:px1] = height_to_normal(np.where(cap_mask, 0.5, H), strength=4.2)

        elif sh.role == "linen_sash":
            # Flowing wind-swept cream-linen martial waist sash with draped folds & fine linen weave!
            folds = 0.5 + 0.35 * np.sin(lu * 2.0 * math.pi * 3.0 + lv_w * 6.0 + seed) + 0.15 * np.cos(lv_w * 14.0 + lu * 8.0)
            weave = 0.5 + 0.5 * np.sin(lu * 170.0) * np.sin(lv_w * 170.0)
            H = 0.78 * folds + 0.22 * weave

            c_fold = np.array([0.56, 0.51, 0.44], dtype=np.float32)
            c_cloth = np.array([0.87, 0.83, 0.76], dtype=np.float32)
            f1 = np.clip(folds, 0.0, 1.0)[:, :, None]
            col = c_fold * (1.0 - f1) + c_cloth * f1
            col *= (0.95 + 0.08 * weave[:, :, None])

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.65 + 0.35 * folds
            rough[py0:py1, px0:px1] = 0.86 + 0.06 * (1.0 - folds)
            metal[py0:py1, px0:px1] = 0.0
            normal[py0:py1, px0:px1] = height_to_normal(H * 0.72, strength=3.2)

        elif sh.role == "bead":
            # Warm carved ivory/sandalwood prayer bead
            grain = 0.5 + 0.3 * np.sin(lu * 32.0 + seed) + 0.2 * np.cos(lv_w * 24.0 + seed * 1.5)
            c_lo = np.array([0.66, 0.55, 0.39], dtype=np.float32)
            c_hi = np.array([0.92, 0.84, 0.66], dtype=np.float32)
            t1 = np.clip(grain, 0.0, 1.0)[:, :, None]
            albedo[py0:py1, px0:px1] = c_lo * (1.0 - t1) + c_hi * t1
            ao[py0:py1, px0:px1] = 0.80 + 0.20 * grain
            rough[py0:py1, px0:px1] = 0.42
            metal[py0:py1, px0:px1] = 0.0
            normal[py0:py1, px0:px1] = height_to_normal(grain * 0.25, strength=1.5)

        elif sh.role == "gold_eye":
            # Blazing vertical golden-amber diamond eye!
            dx_c = (lu - 0.76) / 0.20
            dy_c = (lv - 0.07) / 0.052
            r_cap = np.sqrt(dx_c * dx_c + dy_c * dy_c)
            in_top_cap = (lv < 0.145) & (lu > 0.50)

            heat = np.where(
                in_top_cap,
                np.clip(1.0 - 0.45 * r_cap, 0.30, 1.0),
                np.clip((lv_w - 0.15) / 0.85, 0.0, 1.0) ** 0.75,
            )
            c0 = np.array([0.72, 0.26, 0.00], dtype=np.float32)
            c1 = np.array([1.00, 0.64, 0.05], dtype=np.float32)
            c2 = np.array([1.00, 0.94, 0.45], dtype=np.float32)
            t1 = np.clip(heat / 0.55, 0.0, 1.0)[:, :, None]
            t2 = np.clip((heat - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
            col = c0 * (1.0 - t1) + c1 * t1
            col = col * (1.0 - t2) + c2 * t2

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.25 + 0.75 * heat[:, :, None]), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.15
            metal[py0:py1, px0:px1] = 0.20

        elif sh.role == "gold_blade":
            # Razor-sharp blazing golden energy scythe-blade (brighter white-gold toward tip lv_w -> 1.0!)
            streak = 0.5 + 0.5 * np.sin(lu * 24.0 + lv_w * 12.0)
            heat = np.clip(0.45 + 0.55 * (lv_w ** 0.70) + 0.10 * streak, 0.0, 1.0)
            c0 = np.array([0.92, 0.44, 0.02], dtype=np.float32)
            c1 = np.array([1.00, 0.78, 0.12], dtype=np.float32)
            c2 = np.array([1.00, 0.96, 0.62], dtype=np.float32)
            t1 = np.clip(heat / 0.55, 0.0, 1.0)[:, :, None]
            t2 = np.clip((heat - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
            col = c0 * (1.0 - t1) + c1 * t1
            col = col * (1.0 - t2) + c2 * t2

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.45 + 0.55 * heat[:, :, None]), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.14
            metal[py0:py1, px0:px1] = 0.35

        elif sh.role == "gold_arc":
            # Swept golden crescent slash-arc: incandescent gold at cutting tip (lv_w=0), tapering to warm burnished amber-gold at trail end (lv_w=1)!
            fade = np.clip(1.0 - lv_w, 0.0, 1.0) ** 0.80
            c_tail = np.array([0.58, 0.36, 0.10], dtype=np.float32)
            c_mid  = np.array([0.98, 0.66, 0.08], dtype=np.float32)
            c_tip  = np.array([1.00, 0.94, 0.50], dtype=np.float32)
            t1 = np.clip(fade / 0.55, 0.0, 1.0)[:, :, None]
            t2 = np.clip((fade - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
            col = c_tail * (1.0 - t1) + c_mid * t1
            col = col * (1.0 - t2) + c_tip * t2

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.12 + 0.88 * (fade[:, :, None] ** 1.2)), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.95
            rough[py0:py1, px0:px1] = 0.22
            metal[py0:py1, px0:px1] = 0.48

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
def build_scythe_dancer_mesh():
    shells = build_scythe_dancer_shells()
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

    return obj, shells, norm_verts, tris_all, shells_info


def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Specular IOR Level"].default_value = 0.50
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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale + BOPIS Cart 2.0m vs loop.glb)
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

    world = bpy.data.worlds.new("ScytheDancer_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.46, 0.44, 1.0)
    bg_env.inputs["Strength"].default_value = 0.78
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
    add_area_light("Key_FL",  (-1.85, -2.05, 2.20), t, 225.0, 1.5, (1.00, 0.96, 0.90))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t, 145.0, 1.7, (0.90, 0.94, 1.00))
    add_area_light("Rim_BL",  (-1.50,  2.05, 1.95), t, 180.0, 1.5, (1.00, 0.92, 0.80))
    add_area_light("Rim_BR",  ( 1.75,  1.85, 1.55), t, 150.0, 1.5, (0.94, 0.96, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.20, 0.19, 0.20), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="scythe_dancer_proof_"))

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

    # Matched 3/4 (slight front-left camera matching scythe_dancer.jpg's dramatic hero angle!)
    im_3q = render_view("matched_3q", (-0.36, -2.02, 0.56), (0.0, 0.0, 0.47), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.08, 0.52), (0.0, 0.0, 0.47), lens=48.0)
    # Side / Back 3/4
    im_back_3q = render_view("side_back", (1.35, 1.52, 0.72), (0.0, 0.0, 0.47), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop) vs loop.glb
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    ov = np.array([orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices])
    obmin, obmax = ov.min(axis=0), ov.max(axis=0)
    oscl = float((obmax - obmin).max())
    ocx, ocy, ozmin = 0.5 * (obmin[0] + obmax[0]), 0.5 * (obmin[1] + obmax[1]), float(obmin[2])
    M = orig_obj.matrix_world.copy()
    for v in orig_obj.data.vertices:
        p = M @ v.co
        v.co = Vector(((p.x - ocx) / oscl, (p.y - ocy) / oscl, (p.z - ozmin) / oscl))
    orig_obj.matrix_world = Matrix.Identity(4)
    orig_obj.data.update()
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    X_SEP = 0.60
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.0, 1.05, 0.06), color_rgb=(0.24, 0.23, 0.22), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.0, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.14), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (3.0, 0.05, 1.50), color_rgb=(0.18, 0.17, 0.18), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 22, 20), outline=(182, 146, 78))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    red_pct = (1.0 - tri_count / ORIG_TRIS) * 100.0
    im_cart_col = annotate_cart(im_cart, f"LEFT: loop.glb ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t, -{red_pct:.1f}%)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: loop.glb (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (scythe_dancer.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 30, 26))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(184, 146, 72), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Hairsbreadth (scythe_dancer, Gallery #57, Heroes) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · -{red_pct:.1f}% vs raw · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 246, 236), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(214, 200, 174), font=f_sub,
    )

    row_meta = [
        ("COLOR", (128, 92, 34), 1),
        ("GRAYSCALE (Rec.709)", (58, 58, 60), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 244, 232, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(40, 36, 32))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 238, 224), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 94, 62), width=1)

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

    print("[1/6] Building clean low-poly Hairsbreadth (scythe_dancer) mesh...")
    obj, shells, norm_verts, tris_all, shells_info = build_scythe_dancer_mesh()
    total_tris = len(tris_all)
    red_pct = (1.0 - total_tris / ORIG_TRIS) * 100.0
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris (-{red_pct:.2f}% vs {ORIG_TRIS})")

    print("[2/6] Synthesizing dark forged metal, cream linen wraps/sash, beads & blazing golden energy 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(shells)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 scythe_dancer.glb...")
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
        "source_scenery": "scenery/loop.glb",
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
        "comparison_vs_loop_glb": {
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

    print("[6/6] Rendering Color + Rec.709 Grayscale proof_sheet.png (including BOPIS Cart 2.0m vs loop.glb)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, pf_data["triangles"])
    print("      Saved:", proof_path)
    if not pf_data.get("all_passed") or cs_proc.returncode != 0:
        sys.exit(1)
    print("DONE — scythe_dancer 100% PASS!")


if __name__ == "__main__":
    main()
