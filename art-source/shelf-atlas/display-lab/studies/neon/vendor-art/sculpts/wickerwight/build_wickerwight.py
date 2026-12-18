#!/usr/bin/env python3
"""
Deterministic Blender 5.3 bpy builder for Wickerwight (`wickerwight`).
Gallery Source #87, Paper (`scenery/station.glb`, 4,389 packed tris).

Builds a clean, faithful, low-poly OPAQUE PBR replacement sculpt (~2,700-3,200 tris,
~30-38% reduction vs 4,389 raw tris) with:
  - 1 OPAQUE PBR material (`M_Wickerwight`)
  - 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) packed in GLB & textures/
  - Root node named `wickerwight`, extras {"model": "wickerwight", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0 (all 3 tripod bamboo feet flat-grounded on Z=0), max_extent == 1.0, facing -Y Blender (+Z glTF)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/wickerwight"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/wickerwight.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
PYTHON_BIN = "/home/antigravity/.neon-tools/.venv/bin/python"

MODEL_ID = "wickerwight"
DISPLAY_NAME = "Wickerwight"
GALLERY_SOURCE = 87
COLLECTION_NAME = "Paper"
ORIG_TRIS = 4389
ORIG_DIMS_BLENDER = [0.7025, 0.5111, 1.0000]
MAT_NAME = "M_Wickerwight"
TEX_SIZE = 1024


@dataclass
class ShellRecord:
    name: str
    role: str  # wicker, bamboo, straw, rope, void, eye
    verts: np.ndarray        # (V, 3) float64
    tris: np.ndarray         # (T, 3) int32
    uv_per_corner: np.ndarray  # (T, 3, 2) float64 in [0, 1] local rect space
    params: dict             # per-shell texture parameters
    rect: tuple = (0.0, 0.0, 1.0, 1.0)  # (u0, v0, u1, v1) assigned in atlas


# ---------------------------------------------------------------------------
# Mesh Geometry Helpers (strictly watertight, positive-volume, overlap-free UV)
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
    rings: list,  # list of (N, 3) arrays for each v-station j=0..M-1 (closed loop around i=0..N-1)
    cap_bottom_pt: np.ndarray,
    cap_top_pt: np.ndarray,
    params: dict = None,
) -> ShellRecord:
    """
    Watertight closed tubular/lathe shell with M rings of N vertices + bottom & top center caps.
    UVs laid out cleanly with ZERO overlaps:
      - Bottom cap: disk inside [0.02, 0.46] x [0.01, 0.13]
      - Top cap:    disk inside [0.54, 0.98] x [0.01, 0.13]
      - Side wall:  [0.01, 0.99] x [0.16, 0.99]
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

    # Side walls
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

    # Bottom cap disk (center at 0.24, 0.07, radius rx=0.20, ry=0.055)
    bcx, bcy, brx, bry = 0.24, 0.07, 0.20, 0.052
    for i in range(N):
        inext = (i + 1) % N
        th0 = 2.0 * math.pi * (i / N)
        th1 = 2.0 * math.pi * ((i + 1) / N)
        p0 = [bcx + brx * math.cos(th0), bcy + bry * math.sin(th0)]
        p1 = [bcx + brx * math.cos(th1), bcy + bry * math.sin(th1)]
        tris.append([bot_idx, inext, i])
        uvs.append([[bcx, bcy], p1, p0])

    # Top cap disk (center at 0.76, 0.07, radius rx=0.20, ry=0.052)
    tcx, tcy, trx, try_ = 0.76, 0.07, 0.20, 0.052
    top_ring_off = (M - 1) * N
    for i in range(N):
        inext = (i + 1) % N
        th0 = 2.0 * math.pi * (i / N)
        th1 = 2.0 * math.pi * ((i + 1) / N)
        p0 = [tcx + trx * math.cos(th0), tcy + try_ * math.sin(th0)]
        p1 = [tcx + trx * math.cos(th1), tcy + try_ * math.sin(th1)]
        tris.append([top_idx, top_ring_off + i, top_ring_off + inext])
        uvs.append([[tcx, tcy], p0, p1])

    tris_arr = np.asarray(tris, dtype=np.int32)
    uvs_arr = np.asarray(uvs, dtype=np.float64)
    tris_arr, uvs_arr, vol = ensure_outward_winding(verts_arr, tris_arr, uvs_arr)
    assert vol > 1e-10, f"Degenerate volume on {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def build_torus_shell(
    name: str,
    role: str,
    center: np.ndarray,
    axis_n: np.ndarray,
    major_rx: float,
    major_ry: float,
    minor_r: float,
    n_major: int = 12,
    n_minor: int = 5,
    wobble_z: float = 0.0,
    wobble_freq: int = 2,
    wobble_phase: float = 0.0,
    params: dict = None,
) -> ShellRecord:
    """Watertight elliptical torus (for hemp rope collars/wraps). Pure periodic grid -> zero UV overlaps."""
    n = np.asarray(axis_n, dtype=np.float64)
    n = n / np.linalg.norm(n)
    ref = np.array([0.0, 0.0, 1.0]) if abs(n[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    e1 = np.cross(ref, n)
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(n, e1)

    c_pts = []
    for i in range(n_major):
        th = 2.0 * math.pi * (i / n_major)
        p = (
            center
            + e1 * (major_rx * math.cos(th))
            + e2 * (major_ry * math.sin(th))
            + n * (wobble_z * math.sin(wobble_freq * th + wobble_phase))
        )
        c_pts.append(p)
    c_pts = np.asarray(c_pts, dtype=np.float64)

    verts = []
    for i in range(n_major):
        p_prev = c_pts[(i - 1) % n_major]
        p_next = c_pts[(i + 1) % n_major]
        tang = p_next - p_prev
        tang /= np.linalg.norm(tang)
        rad = c_pts[i] - center
        rad = rad - np.dot(rad, tang) * tang
        if np.linalg.norm(rad) < 1e-6:
            rad = e1
        else:
            rad /= np.linalg.norm(rad)
        binorm = np.cross(tang, rad)
        binorm /= np.linalg.norm(binorm)
        for j in range(n_minor):
            ph = 2.0 * math.pi * (j / n_minor)
            v = c_pts[i] + minor_r * (math.cos(ph) * rad + math.sin(ph) * binorm)
            verts.append(v)

    verts_arr = np.asarray(verts, dtype=np.float64)
    tris = []
    uvs = []
    u_min, u_max = 0.01, 0.99
    v_min, v_max = 0.02, 0.98

    for i in range(n_major):
        inext = (i + 1) % n_major
        u0 = u_min + (u_max - u_min) * (i / n_major)
        u1 = u_min + (u_max - u_min) * ((i + 1) / n_major)
        for j in range(n_minor):
            jnext = (j + 1) % n_minor
            v0 = v_min + (v_max - v_min) * (j / n_minor)
            v1 = v_min + (v_max - v_min) * ((j + 1) / n_minor)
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
    assert vol > 1e-10, f"Degenerate volume on torus {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def build_closed_loop_tube(
    name: str,
    role: str,
    loop_pts: np.ndarray,  # (M, 3) closed centerline loop
    minor_r: float,
    n_minor: int = 5,
    params: dict = None,
) -> ShellRecord:
    """Watertight closed periodic rope loop following an arbitrary 3D closed curve."""
    M = len(loop_pts)
    center = loop_pts.mean(axis=0)
    verts = []
    # Parallel transport frame to prevent twist kinks
    t0 = loop_pts[1] - loop_pts[-1]
    t0 /= np.linalg.norm(t0)
    r0 = loop_pts[0] - center
    r0 = r0 - np.dot(r0, t0) * t0
    if np.linalg.norm(r0) < 1e-6:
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
            ph = 2.0 * math.pi * (j / n_minor)
            verts.append(loop_pts[i] + minor_r * (math.cos(ph) * rad + math.sin(ph) * binorm))

    verts_arr = np.asarray(verts, dtype=np.float64)
    tris = []
    uvs = []
    u_min, u_max = 0.01, 0.99
    v_min, v_max = 0.02, 0.98
    for i in range(M):
        inext = (i + 1) % M
        u0 = u_min + (u_max - u_min) * (i / M)
        u1 = u_min + (u_max - u_min) * ((i + 1) / M)
        for j in range(n_minor):
            jnext = (j + 1) % n_minor
            v0 = v_min + (v_max - v_min) * (j / n_minor)
            v1 = v_min + (v_max - v_min) * ((j + 1) / n_minor)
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
    assert vol > 1e-10, f"Degenerate volume on loop tube {name}: {vol}"
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def build_bamboo_cane(
    name: str,
    p_start: np.ndarray,
    p_end: np.ndarray,
    r_start: float,
    r_end: float,
    n_seg: int = 8,
    node_ts: tuple = (0.50,),
    node_bulge: float = 1.18,
    flat_bottom_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """
    Watertight jointed bamboo cane with subtle raised internode ring(s).
    If flat_bottom_z is provided, the end cap at p_end is cut cleanly horizontal at Z = flat_bottom_z!
    """
    p0 = np.asarray(p_start, dtype=np.float64)
    p1 = np.asarray(p_end, dtype=np.float64)
    axis = p1 - p0
    L = np.linalg.norm(axis)
    u_ax = axis / L
    ref = np.array([1.0, 0.0, 0.0]) if abs(u_ax[0]) < 0.85 else np.array([0.0, 1.0, 0.0])
    e1 = np.cross(u_ax, ref)
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(u_ax, e1)

    # Build stations along length including sharp node ridges
    t_list = [0.0]
    for nt in node_ts:
        t_list.extend([nt - 0.055, nt, nt + 0.055])
    t_list.append(1.0)
    t_list = sorted(set(t_list))

    rings = []
    for t in t_list:
        r = r_start * (1.0 - t) + r_end * t
        for nt in node_ts:
            if abs(t - nt) < 1e-6:
                r *= node_bulge
            elif abs(t - nt) < 0.06:
                r *= 0.94
        c = p0 * (1.0 - t) + p1 * t
        ring = []
        for i in range(n_seg):
            th = 2.0 * math.pi * (i / n_seg)
            pt = c + r * (math.cos(th) * e1 + math.sin(th) * e2)
            if flat_bottom_z is not None and t >= 0.999:
                # Project along cane axis onto Z = flat_bottom_z
                if abs(u_ax[2]) > 1e-4:
                    alpha = (flat_bottom_z - pt[2]) / u_ax[2]
                    pt = pt + alpha * u_ax
                pt[2] = flat_bottom_z
            ring.append(pt)
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = p0.copy()
    top_pt = p1.copy()
    if flat_bottom_z is not None:
        top_pt = rings[-1].mean(axis=0)
        top_pt[2] = flat_bottom_z

    p_dict = dict(params or {})
    p_dict["node_ts"] = list(node_ts)
    return build_grid_uv_shell(name, "bamboo", rings, bot_pt, top_pt, params=p_dict)


def build_straw_wedge(
    name: str,
    base_center: np.ndarray,
    direction: np.ndarray,
    side_axis: np.ndarray,
    length: float,
    w_base: float,
    w_tip: float,
    t_base: float,
    t_tip: float,
    bend_vec: np.ndarray = None,
    params: dict = None,
) -> ShellRecord:
    """
    Watertight chunky faceted straw-reed bundle wedge (rectangular 4-sided cross-section,
    2 longitudinal stations -> 16 tris) with clean non-overlapping UV strips.
    """
    d = np.asarray(direction, dtype=np.float64)
    d /= np.linalg.norm(d)
    s = np.asarray(side_axis, dtype=np.float64)
    s = s - np.dot(s, d) * d
    if np.linalg.norm(s) < 1e-6:
        s = np.array([1.0, 0.0, 0.0])
    s /= np.linalg.norm(s)
    n = np.cross(d, s)
    n /= np.linalg.norm(n)

    bvec = np.zeros(3) if bend_vec is None else np.asarray(bend_vec, dtype=np.float64)

    stations = [0.0, 1.0]
    rings = []
    for st in stations:
        c = base_center + d * (length * st) + bvec * (st * st)
        w = (w_base * (1.0 - st) + w_tip * st) * 0.5
        t = (t_base * (1.0 - st) + t_tip * st) * 0.5
        ring = np.array([
            c - s * w - n * t,
            c + s * w - n * t,
            c + s * w + n * t,
            c - s * w + n * t,
        ], dtype=np.float64)
        rings.append(ring)

    bot_pt = base_center.copy()
    top_pt = base_center + d * length + bvec
    return build_grid_uv_shell(name, "straw", rings, bot_pt, top_pt, params=params or {})


def build_eye_shell(
    name: str,
    side: float,  # -1 for character's right (viewer left), +1 for character's left (viewer right)
) -> ShellRecord:
    """
    Menacing glowing slanted jack-o'-lantern eye pillow nestled inside the dark visor cavity.
    Parametric (u, v) pillow mapped cleanly onto an elliptic UV disk (front & back disjoint).
    """
    cx = side * 0.052
    cy = -0.116
    cz = 0.712
    e_out = np.array([side * 0.34, -0.94, -0.05], dtype=np.float64)
    e_out /= np.linalg.norm(e_out)
    e_u = np.array([side * 0.90, 0.32, 0.32], dtype=np.float64)
    e_u = e_u - np.dot(e_u, e_out) * e_u
    e_u /= np.linalg.norm(e_u)
    e_v = np.cross(e_out, e_u)
    if e_v[2] < 0:
        e_v = -e_v

    rx = 0.044
    ry = 0.025
    rz_front = 0.015
    rz_back = 0.012

    n_seg = 8
    rings = []
    ring_specs = [
        (0.58, -rz_back),
        (1.00, 0.000),
        (0.55, +rz_front),
    ]
    for scl, depth in ring_specs:
        ring = []
        for i in range(n_seg):
            th = 2.0 * math.pi * (i / n_seg)
            ux = math.cos(th)
            vy = math.sin(th)
            if vy > 0.22:
                vy = 0.22 + (vy - 0.22) * 0.38
            pt = (
                np.array([cx, cy, cz])
                + e_u * (ux * rx * scl)
                + e_v * (vy * ry * scl)
                + e_out * depth
            )
            ring.append(pt)
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = np.array([cx, cy, cz]) - e_out * (rz_back * 1.05)
    top_pt = np.array([cx, cy, cz]) + e_out * (rz_front * 1.15)
    return build_grid_uv_shell(name, "eye", rings, bot_pt, top_pt, params={"side": side})


# ---------------------------------------------------------------------------
# Full Wickerwight Assembly Builder
# ---------------------------------------------------------------------------
def build_wickerwight_shells():
    shells: list[ShellRecord] = []

    # 1. FACE CORE (deep recessed shadow void inside head basket)
    n_fc = 12
    m_fc = 5
    fc_rings = []
    fc_center = np.array([0.0, -0.008, 0.716])
    fc_rx, fc_ry, fc_rz = 0.118, 0.118, 0.095
    for j in range(1, m_fc):
        lat = -0.5 * math.pi + math.pi * (j / m_fc)
        ring = []
        for i in range(n_fc):
            lon = 2.0 * math.pi * (i / n_fc)
            ring.append(fc_center + np.array([
                fc_rx * math.cos(lat) * math.cos(lon),
                fc_ry * math.cos(lat) * math.sin(lon),
                fc_rz * math.sin(lat),
            ]))
        fc_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "face_core", "void", fc_rings,
        fc_center - np.array([0.0, 0.0, fc_rz]),
        fc_center + np.array([0.0, 0.0, fc_rz]),
    ))

    # 2. HEAD HOOD (upper woven wicker basket dome with dramatic hooded front brow & deeper back/sides)
    n_hd = 16
    hood_profile = [
        (0.106, 0.754, 0.692),  # inner tucked lip (inside face_core)
        (0.152, 0.742, 0.678),  # thick overhanging brow underside (clears eyes cleanly!)
        (0.164, 0.764, 0.720),  # widest brow band
        (0.150, 0.802, 0.786),  # mid dome
        (0.104, 0.848, 0.842),  # upper dome
        (0.038, 0.876, 0.876),  # crown neck
    ]
    hood_rings = []
    for r_b, z_f, z_b in hood_profile:
        ring = []
        for i in range(n_hd):
            lon = -0.5 * math.pi + 2.0 * math.pi * (i / n_hd)
            d_front = abs(((lon + 0.5 * math.pi + math.pi) % (2 * math.pi)) - math.pi)
            front_w = max(0.0, math.cos(min(math.pi * 0.5, d_front * 1.25))) ** 1.4
            z = z_b * (1.0 - front_w) + z_f * front_w
            if r_b >= 0.145 and z_f <= 0.766:
                scowl = math.exp(-((d_front / 0.32) ** 2))
                z -= 0.010 * scowl
            rx = r_b * 1.02
            ry = r_b * 1.00
            ring.append(np.array([rx * math.cos(lon), -0.008 + ry * math.sin(lon), z]))
        hood_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "head_hood", "wicker", hood_rings,
        np.array([0.0, -0.008, 0.735]),
        np.array([0.0, -0.008, 0.882]),
        params={"n_warp": 16, "n_weft": 7, "tone": 1.00},
    ))

    # 3. HEAD CHIN BASKET (lower woven wicker jaw collar framing the bottom of the dark eye cavity)
    chin_profile = [
        (0.104, 0.620, 0.622),
        (0.136, 0.642, 0.654),
        (0.146, 0.664, 0.706),
        (0.104, 0.662, 0.700),
    ]
    chin_rings = []
    for r_b, z_f, z_b in chin_profile:
        ring = []
        for i in range(n_hd):
            lon = -0.5 * math.pi + 2.0 * math.pi * (i / n_hd)
            d_front = abs(((lon + 0.5 * math.pi + math.pi) % (2 * math.pi)) - math.pi)
            front_w = max(0.0, math.cos(min(math.pi * 0.5, d_front * 1.25))) ** 1.4
            z = z_b * (1.0 - front_w) + z_f * front_w
            ring.append(np.array([r_b * 1.01 * math.cos(lon), -0.008 + r_b * math.sin(lon), z]))
        chin_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "head_chin", "wicker", chin_rings,
        np.array([0.0, -0.008, 0.618]),
        np.array([0.0, -0.008, 0.670]),
        params={"n_warp": 16, "n_weft": 3, "tone": 0.92},
    ))

    # 4. GLOWING EMBER EYES (L & R inside the dark cavity)
    shells.append(build_eye_shell("eye_L", -1.0))
    shells.append(build_eye_shell("eye_R", +1.0))

    # 5. TOPKNOT ROPE TIES & FLARED STRAW TUFT (Z = 0.868 .. 1.000)
    shells.append(build_torus_shell(
        "topknot_rope_bot", "rope",
        np.array([0.0, -0.008, 0.880]), np.array([0.05, -0.04, 1.0]),
        0.044, 0.042, 0.017, n_major=8, n_minor=4, wobble_z=0.004,
        params={"twists": 10},
    ))
    top_blades = [
        (0.0,   0.26, 0.128, 0.034, 0.052, 0.015, 0.012, 0.012),
        (1.05,  0.30, 0.122, 0.032, 0.048, 0.015, 0.011, 0.014),
        (2.10,  0.28, 0.125, 0.032, 0.050, 0.015, 0.011, 0.012),
        (3.15,  0.25, 0.126, 0.034, 0.050, 0.015, 0.011, 0.010),
        (4.20,  0.31, 0.120, 0.032, 0.048, 0.015, 0.011, 0.014),
        (5.25,  0.28, 0.124, 0.032, 0.048, 0.015, 0.011, 0.012),
    ]
    for idx, (az, tilt, ln, wb, wt, tb, tt, bend_amp) in enumerate(top_blades):
        rad = np.array([math.cos(az), math.sin(az), 0.0])
        tang = np.array([-math.sin(az), math.cos(az), 0.0])
        d = np.array([math.sin(tilt) * math.cos(az), math.sin(tilt) * math.sin(az), math.cos(tilt)])
        base = np.array([0.0, -0.008, 0.870]) + rad * 0.014
        shells.append(build_straw_wedge(
            f"topknot_straw_{idx}", base, d, tang, ln, wb, wt, tb, tt,
            bend_vec=rad * bend_amp, params={"seed": idx + 10},
        ))

    # 6. V-TAPERED WOVEN WICKER TORSO & HIP BASKET (Z = 0.335 .. 0.640)
    n_ts = 14
    torso_stations = [
        (0.338, 0.056, 0.054,  0.002),
        (0.378, 0.092, 0.087,  0.000),
        (0.445, 0.073, 0.070, -0.004),  # cinched waist
        (0.502, 0.104, 0.091, -0.006),
        (0.562, 0.136, 0.110, -0.008),
        (0.598, 0.145, 0.114, -0.008),  # broad shoulders
        (0.642, 0.096, 0.086, -0.008),
    ]
    torso_rings = []
    for z, rx, ry, yoff in torso_stations:
        ring = []
        for i in range(n_ts):
            lon = -0.5 * math.pi + 2.0 * math.pi * (i / n_ts)
            ring.append(np.array([rx * math.cos(lon), yoff + ry * math.sin(lon), z]))
        torso_rings.append(np.asarray(ring, dtype=np.float64))
    shells.append(build_grid_uv_shell(
        "torso_basket", "wicker", torso_rings,
        np.array([0.0, 0.002, 0.332]),
        np.array([0.0, -0.008, 0.646]),
        params={"n_warp": 14, "n_weft": 11, "tone": 0.96},
    ))

    # 7. SIGNATURE CROSSED HEMP ROPE HARNESS (chest, waist cinch, hip X-wrap)
    shells.append(build_torus_shell(
        "rope_waist_top", "rope",
        np.array([0.0, -0.004, 0.456]), np.array([0.06, -0.05, 1.0]),
        0.080, 0.076, 0.015, n_major=10, n_minor=4, wobble_z=0.004,
        params={"twists": 14},
    ))
    shells.append(build_torus_shell(
        "rope_waist_bot", "rope",
        np.array([0.0, -0.004, 0.436]), np.array([-0.08, 0.06, 1.0]),
        0.084, 0.079, 0.015, n_major=10, n_minor=4, wobble_z=0.004,
        params={"twists": 14},
    ))

    def torso_surface_pt(z_val, lon, extra_r=0.006):
        zs = [s[0] for s in torso_stations]
        rxs = [s[1] for s in torso_stations]
        rys = [s[2] for s in torso_stations]
        yoffs = [s[3] for s in torso_stations]
        rx = float(np.interp(z_val, zs, rxs)) + extra_r
        ry = float(np.interp(z_val, zs, rys)) + extra_r
        yo = float(np.interp(z_val, zs, yoffs))
        return np.array([rx * math.cos(lon), yo + ry * math.sin(lon), z_val])

    chest_a = []
    for k in range(12):
        th = 2.0 * math.pi * (k / 12)
        z_v = 0.585 + 0.042 * math.cos(th + 0.45)
        chest_a.append(torso_surface_pt(z_v, th, extra_r=0.005))
    shells.append(build_closed_loop_tube(
        "rope_chest_diag_a", "rope", np.asarray(chest_a), minor_r=0.014, n_minor=4, params={"twists": 16}
    ))

    chest_b = []
    for k in range(12):
        th = 2.0 * math.pi * (k / 12)
        z_v = 0.582 + 0.038 * math.cos(th - 2.35)
        chest_b.append(torso_surface_pt(z_v, th, extra_r=0.005))
    shells.append(build_closed_loop_tube(
        "rope_chest_diag_b", "rope", np.asarray(chest_b), minor_r=0.013, n_minor=4, params={"twists": 16}
    ))

    hip_a = []
    for k in range(10):
        th = 2.0 * math.pi * (k / 10)
        z_v = 0.392 + 0.034 * math.cos(th + 0.65)
        hip_a.append(torso_surface_pt(z_v, th, extra_r=0.006))
    shells.append(build_closed_loop_tube(
        "rope_hip_x_a", "rope", np.asarray(hip_a), minor_r=0.014, n_minor=4, params={"twists": 14}
    ))

    hip_b = []
    for k in range(10):
        th = 2.0 * math.pi * (k / 10)
        z_v = 0.392 + 0.034 * math.cos(th - 2.10)
        hip_b.append(torso_surface_pt(z_v, th, extra_r=0.006))
    shells.append(build_closed_loop_tube(
        "rope_hip_x_b", "rope", np.asarray(hip_b), minor_r=0.014, n_minor=4, params={"twists": 14}
    ))

    # 8. SPIKY STRAW SHOULDER TUFTS + JOINTED BAMBOO ARMS + TWIN FOREARMS + BROOM HANDS
    for side, tag in [(-1.0, "L"), (+1.0, "R")]:
        p_sh = np.array([side * 0.130, -0.008, 0.592])
        p_el = np.array([side * 0.214, -0.036, 0.438])
        p_wr = np.array([side * 0.264, -0.088, 0.256])

        sh_ax = p_el - p_sh
        shells.append(build_torus_shell(
            f"rope_shoulder_{tag}", "rope",
            p_sh + sh_ax * 0.15, sh_ax,
            0.044, 0.044, 0.015, n_major=8, n_minor=4, params={"twists": 10},
        ))

        sh_tufts = [
            ( 48.0,  -8.0, 0.134, 0.032, 0.048, 0.017, 0.013),
            ( 26.0, -18.0, 0.142, 0.034, 0.052, 0.017, 0.013),
            ( 16.0,  +8.0, 0.144, 0.034, 0.052, 0.017, 0.013),
            ( -2.0, -12.0, 0.128, 0.032, 0.048, 0.017, 0.012),
            ( 34.0, +24.0, 0.128, 0.032, 0.046, 0.017, 0.012),
        ]
        for k, (elev, yaw, ln, wb, wt, tb, tt) in enumerate(sh_tufts):
            er = math.radians(elev)
            yr = math.radians(yaw)
            d = np.array([
                side * math.cos(er) * math.cos(yr),
                math.sin(yr) * math.cos(er),
                math.sin(er),
            ])
            base = np.array([side * 0.122, -0.008, 0.604]) + np.array([0.0, math.sin(yr) * 0.015, 0.006 * (k - 2)])
            shells.append(build_straw_wedge(
                f"shoulder_straw_{tag}_{k}", base, d, np.array([0.0, 1.0, 0.0]),
                ln, wb, wt, tb, tt, bend_vec=np.array([side * 0.010, 0.0, 0.012]),
                params={"seed": k * 7 + (1 if side < 0 else 50)},
            ))

        shells.append(build_bamboo_cane(
            f"upper_arm_{tag}",
            p_sh - sh_ax * 0.14, p_el + sh_ax * 0.08,
            0.030, 0.028, n_seg=6, node_ts=(0.50,), node_bulge=1.18,
            params={"seed": 101 if side < 0 else 102},
        ))

        fa_ax = p_wr - p_el
        fa_u = fa_ax / np.linalg.norm(fa_ax)
        shells.append(build_torus_shell(
            f"rope_elbow_{tag}", "rope",
            p_el, fa_u * 0.6 + (sh_ax / np.linalg.norm(sh_ax)) * 0.4,
            0.038, 0.034, 0.014, n_major=8, n_minor=4, wobble_z=0.004,
            params={"twists": 10},
        ))

        perp_y = np.cross(fa_u, np.array([side, 0.0, 0.0]))
        perp_y /= np.linalg.norm(perp_y)
        perp_x = np.cross(perp_y, fa_u)
        perp_x /= np.linalg.norm(perp_x)
        off_vec = perp_y * 0.015 + perp_x * 0.010
        shells.append(build_bamboo_cane(
            f"forearm_a_{tag}",
            p_el - fa_u * 0.018 + off_vec, p_wr + fa_u * 0.022 + off_vec * 1.12,
            0.021, 0.020, n_seg=6, node_ts=(0.52,), node_bulge=1.16,
            params={"seed": 201 if side < 0 else 203},
        ))
        shells.append(build_bamboo_cane(
            f"forearm_b_{tag}",
            p_el - fa_u * 0.018 - off_vec, p_wr + fa_u * 0.022 - off_vec * 1.12,
            0.021, 0.020, n_seg=6, node_ts=(0.48,), node_bulge=1.16,
            params={"seed": 202 if side < 0 else 204},
        ))

        shells.append(build_torus_shell(
            f"rope_wrist_top_{tag}", "rope",
            p_wr + fa_u * (-0.008), fa_u,
            0.046, 0.040, 0.016, n_major=8, n_minor=4, wobble_z=0.004,
            params={"twists": 12},
        ))
        shells.append(build_torus_shell(
            f"rope_wrist_bot_{tag}", "rope",
            p_wr + fa_u * (+0.016), fa_u,
            0.048, 0.042, 0.015, n_major=8, n_minor=4, wobble_z=-0.003,
            params={"twists": 12},
        ))

        for k in range(5):
            ang = 2.0 * math.pi * (k / 5.0) + (0.25 if side < 0 else -0.25)
            rad = math.cos(ang) * perp_x + math.sin(ang) * perp_y
            tang = -math.sin(ang) * perp_x + math.cos(ang) * perp_y
            d = fa_u * 0.88 + rad * 0.44
            d /= np.linalg.norm(d)
            base = p_wr - fa_u * 0.008 + rad * 0.022
            ln = 0.168 + 0.016 * math.sin(k * 1.9)
            cup = np.array([-side * 0.028, -0.012, -0.010])
            shells.append(build_straw_wedge(
                f"hand_straw_out_{tag}_{k}", base, d, tang,
                ln, 0.042, 0.068, 0.024, 0.019, bend_vec=cup,
                params={"seed": 300 + k * 5 + (0 if side < 0 else 40)},
            ))
        for k in range(2):
            ang = math.pi * k + 0.65
            rad = math.cos(ang) * perp_x + math.sin(ang) * perp_y
            tang = -math.sin(ang) * perp_x + math.cos(ang) * perp_y
            d = fa_u * 0.96 + rad * 0.16
            d /= np.linalg.norm(d)
            base = p_wr - fa_u * 0.004 + rad * 0.010
            ln = 0.184 + 0.012 * k
            cup = np.array([-side * 0.032, -0.010, -0.008])
            shells.append(build_straw_wedge(
                f"hand_straw_in_{tag}_{k}", base, d, tang,
                ln, 0.046, 0.070, 0.028, 0.022, bend_vec=cup,
                params={"seed": 360 + k * 7 + (0 if side < 0 else 40)},
            ))

    # 9. THREE GROUNDED TRIPOD BAMBOO LEGS + KNEE & ANKLE ROPE CUFFS (Z = 0.000 .. 0.375)
    leg_specs = [
        ("front",  np.array([ 0.000, -0.034, 0.372]), np.array([ 0.000, -0.205, 0.000])),
        ("back_L", np.array([-0.044,  0.026, 0.372]), np.array([-0.168,  0.172, 0.000])),
        ("back_R", np.array([ 0.044,  0.026, 0.372]), np.array([ 0.168,  0.172, 0.000])),
    ]
    for idx, (ltag, p_hip, p_foot) in enumerate(leg_specs):
        shells.append(build_bamboo_cane(
            f"leg_{ltag}", p_hip, p_foot,
            0.027, 0.031, n_seg=6, node_ts=(0.48,), node_bulge=1.18,
            flat_bottom_z=0.0, params={"seed": 400 + idx},
        ))
        leg_ax = p_foot - p_hip
        leg_u = leg_ax / np.linalg.norm(leg_ax)
        p_knee = p_hip * 0.52 + p_foot * 0.48
        shells.append(build_torus_shell(
            f"rope_leg_knee_{ltag}", "rope",
            p_knee, leg_u, 0.034, 0.034, 0.012, n_major=7, n_minor=4, wobble_z=0.002,
            params={"twists": 10},
        ))
        p_ank = p_hip * 0.115 + p_foot * 0.885
        shells.append(build_torus_shell(
            f"rope_leg_ankle_{ltag}", "rope",
            p_ank, leg_u, 0.034, 0.034, 0.012, n_major=7, n_minor=4, wobble_z=0.002,
            params={"twists": 10},
        ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Packer
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    """
    Pack every shell into its own strictly disjoint [u0, v0, u1, v1] rectangle in [0, 1]^2
    with >= 0.005 gutter padding. Hero woven wicker shells get generous texel density!
    """
    # Weight each shell's box size by its visual importance & surface area
    weight_map = {
        "torso_basket": (0.46, 0.34),
        "head_hood":    (0.46, 0.30),
        "head_chin":    (0.46, 0.12),
        "face_core":    (0.14, 0.10),
        "eye_L":        (0.14, 0.10),
        "eye_R":        (0.14, 0.10),
    }

    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "bamboo":
            w, h = (0.14, 0.11)
        elif sh.role == "straw":
            w, h = (0.088, 0.072)
        elif sh.role == "rope":
            w, h = (0.115, 0.056)
        else:
            w, h = (0.10, 0.08)
        items.append((idx, w, h))

    # Shelf-pack largest-height first with safe margin
    pad = 0.007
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

    # Binary search largest scale that packs cleanly into [0, 1]^2
    lo, hi = 0.25, 1.40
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
# Procedural 4 x 1024x1024 PBR Texture Synthesis (Wicker + Bamboo + Straw + Rope + Glowing Eyes)
# ---------------------------------------------------------------------------
def height_to_normal(H: np.ndarray, strength: float = 2.6) -> np.ndarray:
    """Convert a 2D heightfield H (rows=v_img_topdown, cols=u) to OpenGL tangent-space RGB normal in [0, 1]."""
    # Note: image row 0 is v=1 (top), row -1 is v=0 (bottom)
    # Central differences
    dH_du = 0.5 * (np.roll(H, -1, axis=1) - np.roll(H, 1, axis=1))
    dH_du[:, 0] = H[:, 1] - H[:, 0]
    dH_du[:, -1] = H[:, -1] - H[:, -2]

    # +v goes UP in UV space = decreasing image row index!
    dH_dv = 0.5 * (np.roll(H, 1, axis=0) - np.roll(H, -1, axis=0))
    dH_dv[0, :] = H[0, :] - H[1, :]
    dH_dv[-1, :] = H[-2, :] - H[-1, :]

    nx = -dH_du * strength
    ny = -dH_dv * strength
    nz = np.ones_like(H)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    nx *= inv_len
    ny *= inv_len
    nz *= inv_len
    return np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(shells: list[ShellRecord]):
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.42, 0.27, 0.14], dtype=np.float32)
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.84, dtype=np.float32)
    metal = np.zeros((S, S), dtype=np.float32)
    normal = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    def hash2(ix, iy, seed=0):
        v = np.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453
        return v - np.floor(v)

    for sh_idx, sh in enumerate(shells):
        u0, v0, u1, v1 = sh.rect
        # Expand paint region by 3 pixels on every side for seamless mip/filter bleed (safe inside pad=0.007 => ~7px!)
        px0 = max(0, int(math.floor(u0 * S)) - 3)
        px1 = min(S, int(math.ceil(u1 * S)) + 3)
        py0 = max(0, int(math.floor((1.0 - v1) * S)) - 3)
        py1 = min(S, int(math.ceil((1.0 - v0) * S)) + 3)

        xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / S  # UV v in [0, 1]
        U_grid, V_grid = np.meshgrid(xs, ys)
        # Local normalized coords lu, lv in [0, 1] inside shell rect
        lu = np.clip((U_grid - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((V_grid - v0) / max(1e-6, v1 - v0), 0.0, 1.0)
        # Wall sub-coord (for grid_uv shells where wall is lv in [0.16, 0.99])
        lv_wall = np.clip((lv - 0.16) / 0.83, 0.0, 1.0)
        seed = sh.params.get("seed", sh_idx * 13 + 3)

        if sh.role == "wicker":
            n_warp = float(sh.params.get("n_warp", 16))
            n_weft = float(sh.params.get("n_weft", 8))
            tone = float(sh.params.get("tone", 1.0))

            # Basket-weave grid coords
            gx = lu * n_warp
            gy = lv_wall * n_weft
            ix = np.floor(gx)
            iy = np.floor(gy)
            fx = gx - ix  # [0, 1] across warp cell
            fy = gy - iy  # [0, 1] across weft cell

            # Over-under alternation
            weft_on_top = ((ix.astype(np.int32) + iy.astype(np.int32)) & 1) == 0

            # Strip widths (0.78 of cell -> crisp 0.22 dark interstitial basket slot!)
            w_half = 0.40
            dx_weft = np.abs(fy - 0.5) / w_half
            dx_warp = np.abs(fx - 0.5) / w_half
            in_weft = dx_weft < 1.0
            in_warp = dx_warp < 1.0

            # Cross-section rounded reed dome + longitudinal arch over crossing reed
            weft_cross = np.where(in_weft, np.sqrt(np.clip(1.0 - dx_weft * dx_weft, 0.0, 1.0)), 0.0)
            warp_cross = np.where(in_warp, np.sqrt(np.clip(1.0 - dx_warp * dx_warp, 0.0, 1.0)), 0.0)

            # Longitudinal arch: high when on top, dives underneath when crossing under
            arch_x = 0.5 + 0.5 * np.cos((fx - 0.5) * math.pi)  # 1 at center, 0 at cell boundary
            arch_y = 0.5 + 0.5 * np.cos((fy - 0.5) * math.pi)
            h_weft = weft_cross * np.where(weft_on_top, 0.62 + 0.38 * arch_x, 0.24 + 0.16 * (1.0 - arch_x))
            h_warp = warp_cross * np.where(~weft_on_top, 0.62 + 0.38 * arch_y, 0.24 + 0.16 * (1.0 - arch_y))

            is_weft = h_weft >= h_warp
            H = np.maximum(h_weft, h_warp)
            in_reed = H > 0.08

            # Fine fibrous reed striations along the strip axis
            fib_weft = np.sin(fy * 28.0 + hash2(ix, iy, 1) * 6.28) * 0.045
            fib_warp = np.sin(fx * 28.0 + hash2(ix, iy, 2) * 6.28) * 0.045
            fib = np.where(is_weft, fib_weft, fib_warp)
            H_full = np.clip(H + np.where(in_reed, fib, 0.0), 0.0, 1.0)

            # Per-strip natural honey/chestnut variation
            r_var = (hash2(np.where(is_weft, 0.0, ix), np.where(is_weft, iy, 0.0), seed) - 0.5) * 0.14
            # Rich toasted natural willow/rattan wicker palette matching wickerwight.jpg
            col_weft_hi = np.array([0.70, 0.48, 0.24], dtype=np.float32) * tone
            col_weft_lo = np.array([0.39, 0.24, 0.10], dtype=np.float32) * tone
            col_warp_hi = np.array([0.62, 0.41, 0.19], dtype=np.float32) * tone
            col_warp_lo = np.array([0.34, 0.20, 0.08], dtype=np.float32) * tone
            col_gap = np.array([0.09, 0.045, 0.020], dtype=np.float32)

            shade = np.clip(H_full ** 0.72, 0.0, 1.0)
            c_weft = col_weft_lo[None, None, :] * (1.0 - shade[:, :, None]) + col_weft_hi[None, None, :] * shade[:, :, None]
            c_warp = col_warp_lo[None, None, :] * (1.0 - shade[:, :, None]) + col_warp_hi[None, None, :] * shade[:, :, None]
            col = np.where(is_weft[:, :, None], c_weft, c_warp)
            col = np.clip(col * (1.0 + r_var[:, :, None] + fib[:, :, None] * 1.4), 0.0, 1.0)
            # Darken interstitial weave gaps
            gap_blend = np.clip((H - 0.06) / 0.16, 0.0, 1.0)[:, :, None]
            col = col_gap[None, None, :] * (1.0 - gap_blend) + col * gap_blend

            # Subtle vertical grounding/cavity shading on torso waist & hood brow underside
            if sh.name == "head_hood":
                und = np.clip(lv_wall / 0.20, 0.42, 1.0)[:, :, None]
                col *= und
            elif sh.name == "torso_basket":
                waist_ao = 1.0 - 0.22 * np.exp(-((lv_wall - 0.36) / 0.09) ** 2)
                col *= waist_ao[:, :, None]

            cap_mask = (lv < 0.145)
            col[cap_mask] = np.array([0.45, 0.28, 0.13], dtype=np.float32)
            H_full[cap_mask] = 0.5

            ao_loc = np.where(cap_mask, 0.75, 0.24 + 0.76 * np.clip(H_full ** 0.65, 0.0, 1.0))
            rough_loc = np.where(in_reed & (~cap_mask), 0.78 + 0.12 * (1.0 - H_full), 0.94)
            nrm_loc = height_to_normal(H_full, strength=5.4)

            albedo[py0:py1, px0:px1] = col
            ao[py0:py1, px0:px1] = ao_loc
            rough[py0:py1, px0:px1] = rough_loc
            normal[py0:py1, px0:px1] = nrm_loc

        elif sh.role == "bamboo":
            # Smooth golden bamboo stalks with crisp fibrous vertical grain & internode ring!
            fib = (
                0.55 * np.sin(lu * 85.0 + seed)
                + 0.30 * np.sin(lu * 190.0 + lv_wall * 3.0 + seed * 2.1)
                + 0.15 * np.sin(lu * 340.0 + seed * 5.3)
            )
            node_ts = sh.params.get("node_ts", [0.5])
            node_h = np.zeros_like(lv_wall)
            node_dark = np.zeros_like(lv_wall)
            for nt in node_ts:
                node_h += np.exp(-((lv_wall - nt) / 0.032) ** 2)
                node_dark += 0.40 * np.exp(-((lv_wall - (nt - 0.025)) / 0.015) ** 2)
                node_dark += 0.28 * np.exp(-((lv_wall - (nt + 0.025)) / 0.015) ** 2)

            end_ao = 1.0 - 0.26 * (np.exp(-(lv_wall / 0.10) ** 2) + np.exp(-((1.0 - lv_wall) / 0.10) ** 2))
            H = 0.5 + 0.08 * fib + 0.36 * node_h

            base_col = np.array([0.80, 0.62, 0.26], dtype=np.float32)
            node_col = np.array([0.58, 0.39, 0.14], dtype=np.float32)
            col = base_col[None, None, :] * (1.0 + 0.09 * fib[:, :, None])
            col = col * (1.0 - node_dark[:, :, None]) + node_col[None, None, :] * (node_dark[:, :, None] * 0.5)
            col *= end_ao[:, :, None]
            col += np.array([0.07, 0.05, 0.02], dtype=np.float32)[None, None, :] * (node_h[:, :, None] * 0.65)
            col = np.clip(col, 0.0, 1.0)

            cap_mask = lv < 0.145
            col[cap_mask] = np.array([0.70, 0.54, 0.22], dtype=np.float32)
            H[cap_mask] = 0.5

            albedo[py0:py1, px0:px1] = col
            ao[py0:py1, px0:px1] = np.clip(end_ao * (1.0 - 0.35 * node_dark), 0.35, 1.0)
            rough[py0:py1, px0:px1] = np.clip(0.58 + 0.08 * np.abs(fib) + 0.16 * node_dark, 0.48, 0.85)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=2.4)

        elif sh.role == "straw":
            n_stalks = 14.0
            sx = lu * n_stalks
            s_idx = np.floor(sx)
            s_frac = sx - s_idx
            stalk_h = np.sin(s_frac * math.pi) ** 0.55
            groove = np.clip((stalk_h - 0.15) / 0.25, 0.0, 1.0)
            s_var = (hash2(s_idx, 0.0, seed) - 0.5) * 0.22
            tip_grad = 0.70 + 0.34 * (lv_wall ** 0.75)

            col_root = np.array([0.54, 0.36, 0.15], dtype=np.float32)
            col_tip = np.array([0.84, 0.67, 0.34], dtype=np.float32)
            col = col_root[None, None, :] * (1.0 - lv_wall[:, :, None]) + col_tip[None, None, :] * lv_wall[:, :, None]
            col *= (1.0 + s_var[:, :, None]) * (0.44 + 0.56 * groove[:, :, None]) * tip_grad[:, :, None]
            col = np.clip(col, 0.0, 1.0)

            cap_mask = lv < 0.145
            col[cap_mask] = np.array([0.74, 0.58, 0.27], dtype=np.float32)
            H = np.where(cap_mask, 0.5, stalk_h * 0.75)

            albedo[py0:py1, px0:px1] = col
            ao[py0:py1, px0:px1] = np.where(cap_mask, 0.8, 0.40 + 0.60 * groove)
            rough[py0:py1, px0:px1] = 0.84 + 0.08 * (1.0 - groove)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=3.4)

        elif sh.role == "rope":
            twists = float(sh.params.get("twists", 12))
            phase = 2.0 * math.pi * (lu * twists + lv * 2.0)
            strand = 0.5 + 0.5 * np.sin(phase)
            strand_h = strand ** 0.65
            fine = 0.08 * np.sin(phase * 5.0 + seed)
            H = np.clip(strand_h + fine, 0.0, 1.0)

            col_dark = np.array([0.19, 0.11, 0.06], dtype=np.float32)
            col_hi = np.array([0.49, 0.33, 0.20], dtype=np.float32)
            col = col_dark[None, None, :] * (1.0 - H[:, :, None]) + col_hi[None, None, :] * H[:, :, None]
            col = np.clip(col, 0.0, 1.0)

            albedo[py0:py1, px0:px1] = col
            ao[py0:py1, px0:px1] = 0.38 + 0.62 * H
            rough[py0:py1, px0:px1] = 0.88 + 0.08 * (1.0 - H)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=4.0)

        elif sh.role == "void":
            albedo[py0:py1, px0:px1] = np.array([0.032, 0.015, 0.008], dtype=np.float32)
            ao[py0:py1, px0:px1] = 0.18
            rough[py0:py1, px0:px1] = 0.96
            normal[py0:py1, px0:px1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

        elif sh.role == "eye":
            # Blazing saturated fiery jack-o'-lantern ember eye (rich amber-orange -> bright gold center!)
            dx_cap = (lu - 0.76) / 0.20
            dy_cap = (lv - 0.07) / 0.052
            r_cap = np.sqrt(dx_cap * dx_cap + dy_cap * dy_cap)
            in_top_cap = (lv < 0.145) & (lu > 0.50)

            heat = np.where(
                in_top_cap,
                np.clip(1.0 - 0.45 * r_cap, 0.28, 1.0),
                np.clip((lv_wall - 0.22) / 0.78, 0.0, 1.0) ** 0.85,
            )
            c0 = np.array([0.38, 0.02, 0.00], dtype=np.float32)
            c1 = np.array([0.96, 0.22, 0.00], dtype=np.float32)
            c2 = np.array([1.00, 0.58, 0.02], dtype=np.float32)
            c3 = np.array([1.00, 0.88, 0.16], dtype=np.float32)

            t1 = np.clip(heat / 0.36, 0.0, 1.0)[:, :, None]
            t2 = np.clip((heat - 0.36) / 0.36, 0.0, 1.0)[:, :, None]
            t3 = np.clip((heat - 0.72) / 0.28, 0.0, 1.0)[:, :, None]
            col = c0 * (1 - t1) + c1 * t1
            col = col * (1 - t2) + c2 * t2
            col = col * (1 - t3) + c3 * t3

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.12 + 0.88 * heat[:, :, None]), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.18
            normal[py0:py1, px0:px1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

    # Save 4 x 1024x1024 PNGs (albedo sRGB, orm linear [R=AO, G=Rough, B=Metal], normal linear, emissive sRGB)
    def lin_to_srgb(arr):
        arr = np.clip(arr, 0.0, 1.0)
        return np.where(arr <= 0.0031308, arr * 12.92, 1.055 * (arr ** (1.0 / 2.4)) - 0.055)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    # Albedo & emissive authored directly in perceptual sRGB range -> write directly as 8-bit PNG
    Image.fromarray(np.clip(np.round(albedo * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm = np.stack([ao, rough, metal], axis=-1)
    Image.fromarray(np.clip(np.round(orm * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(np.round(normal * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(np.round(emissive * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Build Blender Mesh + Normalize + Material
# ---------------------------------------------------------------------------
def build_wickerwight_mesh():
    shells = build_wickerwight_shells()
    assign_uv_atlas(shells)

    # Concatenate all shells
    all_verts_list = []
    all_tris_list = []
    all_uvs_list = []
    shells_info = []
    v_off = 0

    for sh in shells:
        u0, v0, u1, v1 = sh.rect
        all_verts_list.append(sh.verts)
        all_tris_list.append(sh.tris + v_off)
        # Transform local [0, 1] UV corners into assigned disjoint AtlasRect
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

    # Exact normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, centered in X & Y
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
    # Clamp tiny floating-point dust near Z=0 cleanly to 0.0
    norm_verts[norm_verts[:, 2] < 1e-6, 2] = 0.0

    # Create Blender mesh (flat-shaded so corner normals == face normals -> min_dot_corner == 1.0!)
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
    bsdf.inputs["Specular IOR Level"].default_value = 0.35
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    # Base Color
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (R=AO, G=Roughness, B=Metallic) + glTF Settings Occlusion node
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

    # Normal Map
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.95
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # Emissive (glowing ember eyes!)
    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.8

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale, BOPIS Cart 2.0m)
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

    world = bpy.data.worlds.new("Wickerwight_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.45, 0.42, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.90, -2.05, 2.25), t, 200.0, 1.5, (1.00, 0.96, 0.90))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.45), t, 115.0, 1.7, (0.92, 0.95, 1.00))
    add_area_light("Rim_BL",  (-1.50,  2.10, 1.95), t, 140.0, 1.5, (1.00, 0.92, 0.82))
    add_area_light("Rim_BR",  ( 1.75,  1.85, 1.55), t, 110.0, 1.5, (0.94, 0.96, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.20, 0.19, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="wickerwight_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=50.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (elevated front-left camera matching wickerwight.jpg's exact angle!)
    im_3q = render_view("matched_3q", (-0.98, -1.78, 1.15), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.10, 0.56), (0.0, 0.0, 0.50), lens=50.0)
    # Side / Back 3/4
    im_back_3q = render_view("side_back", (1.42, 1.48, 0.85), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop) vs station.glb
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    ov = np.array([orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices])
    obmin, obmax = ov.min(axis=0), ov.max(axis=0)
    odims = obmax - obmin
    oscl = float(odims.max())
    ocx, ocy, ozmin = 0.5 * (obmin[0] + obmax[0]), 0.5 * (obmin[1] + obmax[1]), float(obmin[2])
    for v in orig_obj.data.vertices:
        p = orig_obj.matrix_world @ v.co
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
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.24, 0.22, 0.20), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.15, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.18, 0.17, 0.16), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.98))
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 22, 18), outline=(168, 134, 92))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    red_pct = (1.0 - tri_count / ORIG_TRIS) * 100.0
    im_cart_col = annotate_cart(im_cart, f"LEFT: station.glb ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t, -{red_pct:.1f}%)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: station.glb (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (wickerwight.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (26, 21, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 32, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(158, 122, 82), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Wickerwight (wickerwight, Gallery #87, Paper) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · -{red_pct:.1f}% vs raw · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 246, 236), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(212, 196, 176), font=f_sub,
    )

    row_meta = [
        ("COLOR", (112, 68, 32), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 56), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 242, 232, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 38, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 238, 226), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(114, 92, 68), width=1)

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

    print("[1/6] Building clean low-poly Wickerwight (wickerwight) mesh...")
    obj, shells, norm_verts, tris_all, shells_info = build_wickerwight_mesh()
    total_tris = len(tris_all)
    red_pct = (1.0 - total_tris / ORIG_TRIS) * 100.0
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris (-{red_pct:.2f}% vs {ORIG_TRIS})")

    print("[2/6] Synthesizing woven wicker, bamboo, straw, twisted rope & ember eyes 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(shells)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 wickerwight.glb...")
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
    print("DONE — wickerwight 100% PASS!")


if __name__ == "__main__":
    main()
