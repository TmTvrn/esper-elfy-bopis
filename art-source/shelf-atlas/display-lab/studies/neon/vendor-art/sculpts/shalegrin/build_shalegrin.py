#!/usr/bin/env python3
"""
Deterministic Blender 5.3 bpy builder for Shalegrin (`shalegrin`).
Gallery Source #120, Quarry (`scenery/station.glb`, 7,780 packed tris, glass_nodes: 0).

Builds a clean, faithful, low-poly OPAQUE PBR replacement sculpt (~2,600-3,200 tris,
>58% reduction vs 7,780 raw tris) with:
  - 1 OPAQUE PBR material (`M_Shalegrin`)
  - 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) packed in GLB & textures/
  - Clean >=6px UV gutter dilation (zero material seam bleed, zero UV overlaps)
  - Explicit outward cap winding check on all flat soles & bases
  - Root node named `shalegrin`, extras {"model": "shalegrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0 (all 4 clawed fossil paws flat-grounded on Z=0), max_extent == 1.0, facing -Y Blender (+Z glTF)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shalegrin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/shalegrin.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
PYTHON_BIN = "/home/antigravity/.neon-tools/.venv/bin/python"

MODEL_ID = "shalegrin"
DISPLAY_NAME = "Shalegrin"
GALLERY_SOURCE = 120
COLLECTION_NAME = "Quarry"
ORIG_TRIS = 7780
ORIG_DIMS_BLENDER = [0.7957, 0.7754, 1.0000]
MAT_NAME = "M_Shalegrin"
TEX_SIZE = 1024


@dataclass
class ShellRecord:
    name: str
    role: str  # fossil_bone, fossil_rib, fossil_crest, quarry_rock, tooth, shadow_cavity, amber_eye
    verts: np.ndarray
    tris: np.ndarray
    uv_per_corner: np.ndarray
    params: dict
    rect: tuple = (0.0, 0.0, 1.0, 1.0)


# ---------------------------------------------------------------------------
# Watertight Analytical Mesh Helpers (with strict outward cap winding!)
# ---------------------------------------------------------------------------
def signed_volume(verts: np.ndarray, tris: np.ndarray) -> float:
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    return float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))) / 6.0)


def ensure_outward_winding(verts: np.ndarray, tris: np.ndarray, uv_corners: np.ndarray, name: str = ""):
    vol = signed_volume(verts, tris)
    if vol < 0.0:
        tris = tris[:, [0, 2, 1]].copy()
        uv_corners = uv_corners[:, [0, 2, 1], :].copy()
        vol = -vol
    assert vol > 1e-11, f"Degenerate volume on {name}: {vol}"
    # Explicit flat-sole outward cap-winding check: any face lying flat on Z == 0.0 MUST point -Z!
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    z_max_tri = np.maximum(np.maximum(v0[:, 2], v1[:, 2]), v2[:, 2])
    z_min_tri = np.minimum(np.minimum(v0[:, 2], v1[:, 2]), v2[:, 2])
    on_ground = (z_max_tri < 1e-5) & (z_min_tri > -1e-5)
    if np.any(on_ground):
        fn = np.cross(v1[on_ground] - v0[on_ground], v2[on_ground] - v0[on_ground])
        assert np.all(fn[:, 2] < 0.0), f"Inverted ground sole cap detected on {name}!"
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
    tris_arr, uvs_arr, _ = ensure_outward_winding(verts_arr, tris_arr, uvs_arr, name=name)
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
    crag_amp: float = 0.0,
    seed: int = 0,
    params: dict = None,
) -> ShellRecord:
    """Watertight ellipsoid (optionally faceted quarry rock via radial crag_amp, optionally flat-bottomed on Z=0)."""
    c = np.asarray(center, dtype=np.float64)
    R = np.eye(3) if rot_mat is None else np.asarray(rot_mat, dtype=np.float64)
    rings = []
    for j in range(1, n_rings):
        lat = -0.5 * math.pi + math.pi * (j / n_rings)
        ring = []
        for i in range(n_seg):
            lon = 2.0 * math.pi * (i / n_seg)
            jit = 1.0
            if crag_amp > 0.0:
                jit += crag_amp * (
                    0.55 * math.sin(3.0 * lon + 2.0 * lat + seed)
                    + 0.45 * math.cos(5.0 * lon - 3.0 * lat + seed * 1.7)
                )
            local = np.array([
                rx * jit * math.cos(lat) * math.cos(lon),
                ry * jit * math.cos(lat) * math.sin(lon),
                rz * jit * math.sin(lat),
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
    p_d = dict(params or {})
    p_d.setdefault("seed", seed)
    return build_grid_uv_shell(name, role, rings, bot, top, params=p_d)


def build_swept_profile(
    name: str,
    role: str,
    pts: np.ndarray,
    ra: np.ndarray,
    rb: np.ndarray,
    n_seg: int = 6,
    up_hint: np.ndarray = None,
    cap_ext: float = 0.005,
    shape: str = "ellipse",  # ellipse, flat_rib, square_bevel
    flat_end_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Watertight swept sculpted profile along a 3D curve using smooth parallel transport."""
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
        e1 = np.array([1.0, 0.0, 0.0]) - np.dot(np.array([1.0, 0.0, 0.0]), t0) * t0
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
            cx, sy = math.cos(th), math.sin(th)
            if shape == "square_bevel":
                cx = math.copysign(abs(cx) ** 0.65, cx)
                sy = math.copysign(abs(sy) ** 0.65, sy)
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


def build_flat_rib_torus(
    name: str,
    role: str,
    center: np.ndarray,
    axis_n: np.ndarray,
    major_rx: float,
    major_ry: float,
    r_thick: float,
    r_wide: float,
    n_major: int = 14,
    n_minor: int = 4,
    params: dict = None,
) -> ShellRecord:
    """Watertight chamfered flat-band fossil rib-ring torus (pure periodic grid -> 0 UV overlaps, 0 self-crossings!)."""
    n = np.asarray(axis_n, dtype=np.float64)
    n /= np.linalg.norm(n) + 1e-12
    e1 = np.array([1.0, 0.0, 0.0], dtype=np.float64)
    e1 = e1 - np.dot(e1, n) * n
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(n, e1)

    c_pts = []
    for i in range(n_major):
        th = 2.0 * math.pi * (i / n_major)
        c_pts.append(center + e1 * (major_rx * math.cos(th)) + e2 * (major_ry * math.sin(th)))
    c_pts = np.asarray(c_pts, dtype=np.float64)

    verts = []
    for i in range(n_major):
        tang = c_pts[(i + 1) % n_major] - c_pts[(i - 1) % n_major]
        tang /= np.linalg.norm(tang)
        rad = c_pts[i] - center
        rad = rad - np.dot(rad, tang) * tang
        rad /= np.linalg.norm(rad)
        binorm = np.cross(tang, rad)
        binorm /= np.linalg.norm(binorm)
        for j in range(n_minor):
            ph = 2.0 * math.pi * (j / n_minor) + (math.pi * 0.25 if n_minor == 4 else 0.0)
            verts.append(c_pts[i] + r_thick * math.cos(ph) * rad + r_wide * math.sin(ph) * binorm)

    verts_arr = np.asarray(verts, dtype=np.float64)
    tris, uvs = [], []
    for i in range(n_major):
        inext = (i + 1) % n_major
        u0 = 0.01 + 0.98 * (i / n_major)
        u1 = 0.01 + 0.98 * ((i + 1) / n_major)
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
    tris_arr, uvs_arr, _ = ensure_outward_winding(verts_arr, tris_arr, uvs_arr, name=name)
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


# ---------------------------------------------------------------------------
# Full Shalegrin (`shalegrin`) Assembly Builder
# ---------------------------------------------------------------------------
def build_shalegrin_shells():
    shells: list[ShellRecord] = []

    # Facing -Y Blender (+Z glTF), grounded cleanly on Z = 0.000!
    # 1. SIGNATURE S-ARCHED FOSSIL RIB-HOOP BODY (8 BOLD PARALLEL SANDSTONE RIB RINGS + DORSAL SPINE ROD!)
    # Rear lower hip-coil arch (rings 0..2) sweeping seamlessly into tall rising chest-neck rib hoops (rings 3..7)!
    rib_specs = [
        # (center_y, center_z, axis_y, axis_z, rx, ry, r_thick, r_wide)
        (+0.275, 0.278, -0.92, +0.38, 0.122, 0.120, 0.024, 0.029),  # 0: rear hip ring
        (+0.195, 0.308, -0.98, +0.20, 0.140, 0.136, 0.025, 0.030),  # 1: rear mid ring
        (+0.112, 0.316, -1.00, +0.02, 0.148, 0.140, 0.025, 0.030),  # 2: lower arch bridge
        (+0.025, 0.326, -0.90, -0.44, 0.160, 0.150, 0.026, 0.031),  # 3: front lower belly hoop
        (-0.042, 0.405, -0.58, -0.82, 0.174, 0.162, 0.027, 0.033),  # 4: broad hero chest hoop!
        (-0.055, 0.498, -0.34, -0.94, 0.166, 0.154, 0.026, 0.032),  # 5: upper chest hoop
        (-0.042, 0.590, -0.22, -0.97, 0.150, 0.140, 0.025, 0.030),  # 6: lower neck hoop
        (-0.032, 0.676, -0.18, -0.98, 0.128, 0.120, 0.024, 0.029),  # 7: upper neck hoop into skull!
    ]
    for r_idx, (cy, cz, ay, az, rx, ry, rt, rw) in enumerate(rib_specs):
        ax = np.array([0.0, ay, az], dtype=np.float64)
        ax /= np.linalg.norm(ax)
        shells.append(build_flat_rib_torus(
            f"rib_ring_{r_idx}", "fossil_rib",
            np.array([0.0, cy, cz]), ax, rx, ry, rt, rw,
            n_major=14, n_minor=4, params={"seed": 200 + r_idx * 11},
        ))

    # Two monotonic, gently arched dorsal vertebral beams crossing cleanly at (0, +0.08, 0.448):
    # spine_rear ties rings 0, 1, 2, 3 along the top ridge; spine_neck ties rings 4, 5, 6, 7 & skull up the back!
    rear_ctrl = np.array([
        [0.0, +0.317, 0.380],  # ring 0 dorsal top
        [0.0, +0.220, 0.431],  # ring 1 dorsal top
        [0.0, +0.115, 0.445],  # ring 2 dorsal top
        [0.0, -0.032, 0.448],  # ring 3 dorsal top (crosses spine_neck cleanly at y=+0.08!)
    ], dtype=np.float64)
    rear_pts = catmull_rom_sample(rear_ctrl, 6)
    rear_r = np.linspace(0.024, 0.026, 6)
    shells.append(build_swept_profile(
        "spine_rear", "fossil_bone", rear_pts, rear_r, rear_r * 0.85,
        n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.010,
    ))

    neck_ctrl = np.array([
        [0.0, +0.080, 0.320],  # ring 4 dorsal back
        [0.0, +0.079, 0.450],  # ring 5 dorsal back (locks solidly into spine_rear!)
        [0.0, +0.084, 0.562],  # ring 6 dorsal back
        [0.0, +0.077, 0.656],  # ring 7 dorsal back
        [0.0, +0.020, 0.770],  # skull_upper occiput anchor
    ], dtype=np.float64)
    neck_pts = catmull_rom_sample(neck_ctrl, 8)
    neck_r = np.linspace(0.026, 0.028, 8)
    shells.append(build_swept_profile(
        "spine_neck", "fossil_bone", neck_pts, neck_r, neck_r * 0.85,
        n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.010,
    ))

    # 2. BIG JOYFUL FOSSILIZED DINO-SKULL (facing -Y Blender, tilted playfully slightly upward, Z = 0.56 .. 0.89)
    u_skull_pts = np.array([
        [0.0, +0.008, 0.768],  # occiput (embeds solidly into spine_beam, rock_neck_mane & rib_ring_7!)
        [0.0, -0.098, 0.806],  # broad cranium
        [0.0, -0.195, 0.802],  # eye bridge
        [0.0, -0.305, 0.790],  # mid snout
        [0.0, -0.418, 0.778],  # broad rounded smiling dino muzzle tip!
    ], dtype=np.float64)
    u_ra = np.array([0.120, 0.156, 0.134, 0.110, 0.084])
    u_rb = np.array([0.080, 0.098, 0.076, 0.062, 0.048])
    shells.append(build_swept_profile(
        "skull_upper", "fossil_bone", u_skull_pts, u_ra, u_rb,
        n_seg=10, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.018, shape="square_bevel",
        params={"forehead_band": True},
    ))

    # Bold sculpted brow arches + PROUD deep dark eye sockets + blazing amber eyes!
    for side, tag in [(-1.0, "L"), (+1.0, "R")]:
        brow_pts = np.array([
            [side * 0.060, -0.112, 0.866],
            [side * 0.114, -0.175, 0.864],
            [side * 0.126, -0.242, 0.828],
        ], dtype=np.float64)
        shells.append(build_swept_profile(
            f"brow_ridge_{tag}", "fossil_bone", brow_pts,
            np.array([0.030, 0.036, 0.028]), np.array([0.026, 0.030, 0.024]),
            n_seg=6, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.008,
        ))
        # Proud, deeply recessed dark circular eye socket clearly visible from 3/4 AND Front!
        sock_c = np.array([side * 0.116, -0.186, 0.812], dtype=np.float64)
        sock_fwd = np.array([side * 0.62, -0.78, 0.08], dtype=np.float64)
        sock_fwd /= np.linalg.norm(sock_fwd)
        R_sock = basis_from_forward(sock_fwd)
        shells.append(build_ellipsoid(
            f"eye_socket_{tag}", "shadow_cavity", sock_c,
            rx=0.058, ry=0.052, rz=0.036, n_seg=8, n_rings=3, rot_mat=R_sock,
        ))
        # Blazing molten-amber pinpoint eye shining brightly inside the dark socket!
        shells.append(build_ellipsoid(
            f"eye_glow_{tag}", "amber_eye", sock_c + sock_fwd * 0.030,
            rx=0.026, ry=0.026, rz=0.022, n_seg=7, n_rings=3, rot_mat=R_sock,
        ))

    # Wide-open joyful hinged lower jaw!
    l_jaw_pts = np.array([
        [0.0, -0.062, 0.708],
        [0.0, -0.155, 0.652],
        [0.0, -0.260, 0.602],
        [0.0, -0.365, 0.578],
    ], dtype=np.float64)
    l_ra = np.array([0.120, 0.116, 0.102, 0.076])
    l_rb = np.array([0.046, 0.044, 0.040, 0.036])
    shells.append(build_swept_profile(
        "skull_lower", "fossil_bone", l_jaw_pts, l_ra, l_rb,
        n_seg=8, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.014, shape="square_bevel",
    ))

    # Deep dark shadowed inner mouth/throat cavity connecting upper & lower skull!
    shells.append(build_ellipsoid(
        "jaw_throat", "shadow_cavity", np.array([0.0, -0.145, 0.715]),
        rx=0.098, ry=0.112, rz=0.076, n_seg=8, n_rings=3,
    ))

    # 18 SHARP FOSSILIZED CONICAL DINO TEETH (10 upper + 8 lower along wide joyful smile!)
    for idx, t_arc in enumerate(np.linspace(-0.88, 0.88, 10)):
        ang = t_arc * 1.48
        tx = 0.106 * math.sin(ang)
        ty = -0.226 - 0.202 * math.cos(ang)
        tz_base = 0.752 - 0.008 * math.cos(ang)
        len_t = 0.050 + 0.008 * math.cos(ang)
        p_b = np.array([tx, ty, tz_base])
        p_tip = p_b + np.array([0.004 * math.sin(ang), -0.008 * math.cos(ang), -len_t])
        shells.append(build_swept_profile(
            f"tooth_up_{idx}", "tooth", np.array([p_b, p_tip]),
            np.array([0.016, 0.0025]), np.array([0.016, 0.0025]), n_seg=5, cap_ext=0.004,
        ))

    for idx, t_arc in enumerate(np.linspace(-0.84, 0.84, 8)):
        ang = t_arc * 1.42
        tx = 0.090 * math.sin(ang)
        ty = -0.204 - 0.168 * math.cos(ang)
        tz_base = 0.656 - 0.056 * math.cos(ang)
        len_t = 0.048 + 0.006 * math.cos(ang)
        p_b = np.array([tx, ty, tz_base])
        p_tip = p_b + np.array([0.004 * math.sin(ang), -0.014 * math.cos(ang), +len_t])
        shells.append(build_swept_profile(
            f"tooth_lo_{idx}", "tooth", np.array([p_b, p_tip]),
            np.array([0.015, 0.0025]), np.array([0.015, 0.0025]), n_seg=5, cap_ext=0.004,
        ))

    # 3. PUNK-ROCK FAN OF 5 LAYERED SANDSTONE CROWN CREST PLATES (embedded cleanly into skull + neck mane!)
    crest_specs = [
        (-0.122, 0.848, 14.0, 0.165, 0.068, 0.032),
        (-0.070, 0.850, 24.0, 0.188, 0.078, 0.036),  # tallest hero center plate!
        (-0.018, 0.830, 36.0, 0.172, 0.074, 0.034),
        (+0.026, 0.794, 48.0, 0.156, 0.068, 0.032),
        (+0.066, 0.750, 62.0, 0.142, 0.062, 0.030),
    ]
    for c_idx, (cy, cz, tilt_deg, ln, wx, ty) in enumerate(crest_specs):
        tr = math.radians(tilt_deg)
        d = np.array([0.0, math.sin(tr), math.cos(tr)], dtype=np.float64)
        # Embed root -0.045 into skull/neck mane so ALL 5 crest plates belong solidly to the single assembly!
        p0 = np.array([0.0, cy, cz]) - d * 0.045
        p1 = p0 + d * (ln * 0.58)
        p2 = p0 + d * (ln + 0.035)
        shells.append(build_swept_profile(
            f"crest_plate_{c_idx}", "fossil_crest", np.array([p0, p1, p2]),
            np.array([wx * 0.54, wx * 0.64, wx * 0.46]),
            np.array([ty * 0.56, ty * 0.60, ty * 0.42]),
            n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.006, shape="square_bevel",
            params={"seed": 80 + c_idx},
        ))

    # 4. FOUR STURDY ARTICULATED STONE-BONE LEGS + CHUNKY 3-TOED PAWS FLAT-GROUNDED ON Z = 0.000!
    # Clean straight upper/lower limb segments (zero bend pinching -> 0 self-crossings!) embedded solidly into rib rings!
    leg_defs = [
        ("FL", np.array([-0.145, -0.025, 0.352]), np.array([-0.244, -0.148, 0.222]), np.array([-0.270, -0.174, 0.000]), np.array([-0.28, -0.96, 0.0])),
        ("FR", np.array([+0.145, -0.025, 0.352]), np.array([+0.244, -0.148, 0.222]), np.array([+0.270, -0.174, 0.000]), np.array([+0.28, -0.96, 0.0])),
        ("BL", np.array([-0.122, +0.215, 0.300]), np.array([-0.220, +0.250, 0.198]), np.array([-0.240, +0.260, 0.000]), np.array([-0.38, -0.92, 0.0])),
        ("BR", np.array([+0.122, +0.215, 0.300]), np.array([+0.220, +0.250, 0.198]), np.array([+0.240, +0.260, 0.000]), np.array([+0.38, -0.92, 0.0])),
    ]
    for l_idx, (ltag, p_hip, p_kn, p_paw, fdir) in enumerate(leg_defs):
        fdir = fdir / np.linalg.norm(fdir)
        fside = np.array([-fdir[1], fdir[0], 0.0])

        p_mid_up = 0.5 * (p_hip + p_kn)
        shells.append(build_swept_profile(
            f"leg_upper_{ltag}", "fossil_bone",
            np.array([p_hip, p_mid_up, p_kn]),
            np.array([0.052, 0.048, 0.045]), np.array([0.050, 0.046, 0.043]),
            n_seg=7, cap_ext=0.010, params={"seed": 110 + l_idx},
        ))
        shells.append(build_swept_profile(
            f"leg_lower_{ltag}", "fossil_bone",
            np.array([p_kn + np.array([0.0, 0.0, 0.014]), p_kn * 0.45 + p_paw * 0.55, p_paw + np.array([0.0, 0.0, 0.025])]),
            np.array([0.046, 0.042, 0.058]), np.array([0.044, 0.040, 0.056]),
            n_seg=7, cap_ext=0.010, params={"seed": 130 + l_idx},
        ))
        shells.append(build_ellipsoid(
            f"paw_pad_{ltag}", "fossil_bone", p_paw + np.array([0.0, 0.0, 0.036]),
            rx=0.078, ry=0.078, rz=0.046, n_seg=8, n_rings=3, flat_bottom_z=0.0,
            seed=150 + l_idx,
        ))
        for tk, ang_deg in enumerate([-34.0, 0.0, +34.0]):
            ar = math.radians(ang_deg)
            tdir = fdir * math.cos(ar) + fside * math.sin(ar)
            R_toe = basis_from_forward(tdir)
            toe_c = p_paw + tdir * 0.070 + np.array([0.0, 0.0, 0.028])
            shells.append(build_ellipsoid(
                f"toe_{ltag}_{tk}", "fossil_bone", toe_c,
                rx=0.028, ry=0.031, rz=0.048, n_seg=6, n_rings=3, rot_mat=R_toe, flat_bottom_z=0.0,
                seed=180 + l_idx * 5 + tk,
            ))

    # 5. JAGGED WEATHERED QUARRY-ROCK OUTCROPS (embedded solidly into rib_ring_0, neck/crest, and outer paws!)
    rock_specs = [
        ("rock_back_tail", np.array([ 0.00,  0.348, 0.372]), 0.100, 0.094, 0.114, 0.22, 301),
        ("rock_neck_mane", np.array([ 0.00,  0.098, 0.735]), 0.086, 0.080, 0.072, 0.20, 302),
        ("rock_ankle_FL",  np.array([-0.314, -0.146, 0.068]), 0.058, 0.058, 0.072, 0.20, 303),
        ("rock_ankle_FR",  np.array([+0.314, -0.146, 0.068]), 0.058, 0.058, 0.072, 0.20, 304),
        ("rock_ankle_BL",  np.array([-0.276, +0.262, 0.085]), 0.056, 0.058, 0.076, 0.20, 305),
        ("rock_ankle_BR",  np.array([+0.276, +0.262, 0.085]), 0.056, 0.058, 0.076, 0.20, 306),
    ]
    for rname, rpos, rx, ry, rz, crag, rseed in rock_specs:
        shells.append(build_ellipsoid(
            rname, "quarry_rock", rpos, rx, ry, rz,
            n_seg=7, n_rings=4, flat_bottom_z=0.0, crag_amp=crag, seed=rseed,
        ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "skull_upper":    (0.36, 0.26),
        "skull_lower":    (0.26, 0.18),
        "spine_rear":     (0.14, 0.08),
        "spine_neck":     (0.16, 0.08),
        "rock_back_tail": (0.18, 0.15),
        "rock_neck_mane": (0.15, 0.12),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "fossil_rib":
            w, h = (0.24, 0.095)
        elif sh.role == "fossil_crest":
            w, h = (0.12, 0.09)
        elif sh.role == "quarry_rock":
            w, h = (0.12, 0.10)
        elif sh.name.startswith("leg_"):
            w, h = (0.11, 0.09)
        elif sh.name.startswith("paw_"):
            w, h = (0.10, 0.08)
        elif sh.role == "tooth":
            w, h = (0.058, 0.052)
        elif sh.role in ("amber_eye", "shadow_cavity"):
            w, h = (0.085, 0.075)
        else:
            w, h = (0.076, 0.064)
        items.append((idx, w, h))

    # Pad = 0.009 (~9.2px at 1024) -> 4px bleed per side -> >= 6px clean dilation & zero seam bleed!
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
# Procedural 4 x 1024x1024 PBR Texture Synthesis (Cracked Fossil Shale + Mineral Patches + Ember Eyes!)
# ---------------------------------------------------------------------------
def height_to_normal(H: np.ndarray, strength: float = 3.2) -> np.ndarray:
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
    albedo = np.full((S, S, 3), [0.68, 0.55, 0.36], dtype=np.float32)
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.86, dtype=np.float32)
    metal = np.zeros((S, S), dtype=np.float32)
    normal = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    def fossil_stone_fields(lu, lv_w, seed, freq_u=16.0, freq_v=14.0):
        # Multi-scale stratified sedimentary shale grain + sharp dark tectonic fissure cracks!
        strat = 0.5 + 0.30 * np.sin(lv_w * freq_v * 3.2 + 0.8 * np.sin(lu * freq_u + seed)) + 0.20 * np.cos(lu * freq_u * 2.4 + lv_w * freq_v * 1.6 + seed * 1.3)
        grain = 0.5 + 0.32 * np.sin(lu * 145.0 + lv_w * 35.0 + seed) * np.cos(lv_w * 128.0 - lu * 22.0) + 0.18 * np.sin(lu * 260.0 + seed * 2.1)
        # Sharp dark fossilized stone cracks (ridge-abs of low-freq interference!)
        c_wave1 = np.abs(np.sin(lu * freq_u * 0.85 + lv_w * freq_v * 0.45 + 0.6 * np.sin(lv_w * freq_v * 1.8 + seed)))
        c_wave2 = np.abs(np.cos(lu * freq_u * 0.42 - lv_w * freq_v * 1.10 + 0.5 * np.cos(lu * freq_u * 1.5 + seed * 2.3)))
        crack = np.clip(1.0 - np.minimum(c_wave1, c_wave2) / 0.085, 0.0, 1.0)
        # Chalky white quartzite/gypsum mineral patches matching shalegrin.jpg!
        patch_f = np.sin(lu * freq_u * 0.32 + seed * 0.7) * np.cos(lv_w * freq_v * 0.48 + seed * 1.1) + 0.35 * np.sin(lv_w * freq_v * 1.1 + lu * 4.0)
        white_patch = np.clip((patch_f - 0.62) / 0.14, 0.0, 1.0)
        return strat, grain, crack, white_patch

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
        seed = sh.params.get("seed", sh_idx * 17 + 11)

        if sh.role in ("fossil_bone", "fossil_rib", "fossil_crest"):
            fu = 10.0 if sh.role == "fossil_rib" else 14.0
            fv = 36.0 if sh.role == "fossil_rib" else 14.0
            strat, grain, crack, wpatch = fossil_stone_fields(lu, lv_w, seed, freq_u=fu, freq_v=fv)

            # Warm fossilized sandstone-bone palette matching shalegrin.jpg!
            c_dark = np.array([0.48, 0.35, 0.21], dtype=np.float32)
            c_buff = np.array([0.78, 0.65, 0.45], dtype=np.float32)
            c_hi   = np.array([0.87, 0.77, 0.59], dtype=np.float32)
            c_chalk = np.array([0.88, 0.85, 0.79], dtype=np.float32)
            c_crack = np.array([0.16, 0.10, 0.05], dtype=np.float32)

            t1 = np.clip(0.25 + 0.65 * strat + 0.15 * grain, 0.0, 1.0)[:, :, None]
            col = c_dark * (1.0 - t1) + c_buff * t1
            hi_w = np.clip((grain - 0.55) / 0.45, 0.0, 1.0)[:, :, None] * 0.35
            col = col * (1.0 - hi_w) + c_hi * hi_w

            # Forehead signature chalk-white mineral band on upper skull + scattered patches on ribs!
            if sh.params.get("forehead_band"):
                fh_band = np.exp(-((lv_w - 0.30) / 0.12) ** 2) * np.clip(0.6 + 0.5 * np.sin(lu * 18.0), 0.0, 1.0)
                wpatch = np.maximum(wpatch * 0.5, np.clip((fh_band - 0.35) / 0.30, 0.0, 1.0))
            elif sh.role == "fossil_crest":
                # Vertical layered shale ridges on crown crest plates
                ridge = 0.5 + 0.5 * np.sin(lu * 38.0 + seed)
                col *= (0.85 + 0.24 * ridge[:, :, None])
                wpatch *= 0.25

            wp = (wpatch * 0.78)[:, :, None]
            col = col * (1.0 - wp) + c_chalk * wp

            # Dark fossil cracks carved sharply into sandstone!
            ck = (crack * 0.82)[:, :, None]
            col = col * (1.0 - ck) + c_crack * ck

            H = np.clip(0.55 + 0.22 * strat + 0.18 * grain - 0.52 * crack, 0.0, 1.0)
            cap_mask = lv < 0.145
            col[cap_mask] = np.array([0.66, 0.53, 0.35], dtype=np.float32)
            H[cap_mask] = 0.5

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.where(cap_mask, 0.82, np.clip(0.92 - 0.55 * crack + 0.08 * strat, 0.30, 1.0))
            rough[py0:py1, px0:px1] = np.clip(0.84 + 0.10 * crack - 0.06 * wpatch, 0.74, 0.96)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=4.6)

        elif sh.role == "quarry_rock":
            # Raw jagged weathered sandstone quarry rock (warm golden-ochre mineral contrast!)
            strat, grain, crack, _ = fossil_stone_fields(lu, lv_w, seed, freq_u=12.0, freq_v=18.0)
            c_deep = np.array([0.34, 0.22, 0.11], dtype=np.float32)
            c_ochre = np.array([0.64, 0.46, 0.25], dtype=np.float32)
            c_sand = np.array([0.78, 0.62, 0.38], dtype=np.float32)

            t1 = np.clip(0.20 + 0.70 * strat + 0.20 * grain, 0.0, 1.0)[:, :, None]
            col = c_deep * (1.0 - t1) + c_ochre * t1
            hi = np.clip((grain - 0.58) / 0.42, 0.0, 1.0)[:, :, None] * 0.42
            col = col * (1.0 - hi) + c_sand * hi
            col *= (1.0 - 0.60 * crack[:, :, None])

            H = np.clip(0.50 + 0.28 * strat + 0.22 * grain - 0.48 * crack, 0.0, 1.0)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(0.86 - 0.52 * crack, 0.28, 1.0)
            rough[py0:py1, px0:px1] = 0.90 + 0.06 * crack
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=5.4)

        elif sh.role == "tooth":
            # Sharp weathered sandstone-ivory fossil fang (darker amber root -> crisp pale ivory tip!)
            g_v = np.clip(lv_w, 0.0, 1.0)[:, :, None]
            flute = 0.5 + 0.5 * np.sin(lu * 42.0 + seed)
            c_root = np.array([0.52, 0.39, 0.22], dtype=np.float32)
            c_tip  = np.array([0.90, 0.83, 0.68], dtype=np.float32)
            col = c_root * (1.0 - g_v) + c_tip * g_v
            col *= (0.94 + 0.08 * flute[:, :, None])
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.65 + 0.35 * lv_w
            rough[py0:py1, px0:px1] = 0.58
            normal[py0:py1, px0:px1] = height_to_normal(flute * 0.22, strength=1.8)

        elif sh.role == "shadow_cavity":
            # Deep dark earthy fossil-skull shadow recess inside eye sockets & open mouth throat
            albedo[py0:py1, px0:px1] = np.array([0.09, 0.055, 0.032], dtype=np.float32)
            ao[py0:py1, px0:px1] = 0.22
            rough[py0:py1, px0:px1] = 0.96

        elif sh.role == "amber_eye":
            # Blazing intense glowing amber-gold pinpoint eye inside dark skull socket!
            dx_c = (lu - 0.76) / 0.20
            dy_c = (lv - 0.07) / 0.052
            r_cap = np.sqrt(dx_c * dx_c + dy_c * dy_c)
            in_top_cap = (lv < 0.145) & (lu > 0.50)

            heat = np.where(
                in_top_cap,
                np.clip(1.0 - 0.35 * r_cap, 0.65, 1.0),
                np.clip(0.50 + 0.50 * lv_w, 0.45, 1.0),
            )
            c0 = np.array([0.92, 0.38, 0.02], dtype=np.float32)
            c1 = np.array([1.00, 0.70, 0.08], dtype=np.float32)
            c2 = np.array([1.00, 0.97, 0.48], dtype=np.float32)
            t1 = np.clip(heat / 0.55, 0.0, 1.0)[:, :, None]
            t2 = np.clip((heat - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
            col = c0 * (1.0 - t1) + c1 * t1
            col = col * (1.0 - t2) + c2 * t2

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.65 + 0.35 * heat[:, :, None]), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.14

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
def build_shalegrin_mesh():
    shells = build_shalegrin_shells()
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
    bsdf.inputs["Specular IOR Level"].default_value = 0.32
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
    nrm_map.inputs["Strength"].default_value = 0.95
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.6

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

    world = bpy.data.worlds.new("Shalegrin_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.45, 0.40, 1.0)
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
    add_area_light("Key_FL",  (-1.90, -2.05, 2.25), t, 205.0, 1.5, (1.00, 0.96, 0.88))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t, 120.0, 1.7, (0.92, 0.95, 1.00))
    add_area_light("Rim_BL",  (-1.55,  2.10, 1.95), t, 145.0, 1.5, (1.00, 0.92, 0.82))
    add_area_light("Rim_BR",  ( 1.75,  1.85, 1.55), t, 115.0, 1.5, (0.94, 0.96, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.22, 0.20, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="shalegrin_proof_"))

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

    # Matched 3/4 (camera on character's right-front (-X, -Y) so skull grins proudly to the right, matching shalegrin.jpg 1:1!)
    im_3q = render_view("matched_3q", (-1.58, -1.32, 0.72), (0.0, 0.0, 0.48), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.08, 0.56), (0.0, 0.0, 0.48), lens=48.0)
    # Side / Back 3/4 (showing rear rock tail, rib coil, crest plates & 4 grounded paws!)
    im_back_3q = render_view("side_back", (1.42, 1.48, 0.80), (0.0, 0.0, 0.48), lens=48.0)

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
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.0, 1.05, 0.06), color_rgb=(0.24, 0.22, 0.20), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.0, 1.05, 0.06), color_rgb=(0.15, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (3.0, 0.05, 1.50), color_rgb=(0.18, 0.17, 0.16), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 22, 16), outline=(176, 138, 86))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    red_pct = (1.0 - tri_count / ORIG_TRIS) * 100.0
    im_cart_col = annotate_cart(im_cart, f"LEFT: station.glb ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t, -{red_pct:.1f}%)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: station.glb (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (shalegrin.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (26, 22, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 34, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(172, 136, 84), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Shalegrin (shalegrin, Gallery #120, Quarry) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · -{red_pct:.1f}% vs 7,780t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 246, 234), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(214, 198, 174), font=f_sub,
    )

    row_meta = [
        ("COLOR", (120, 82, 38), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 56), 2),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 39, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 238, 224), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(116, 94, 66), width=1)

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

    print("[1/6] Building clean low-poly Shalegrin (shalegrin) mesh...")
    obj, shells, norm_verts, tris_all, shells_info = build_shalegrin_mesh()
    total_tris = len(tris_all)
    red_pct = (1.0 - total_tris / ORIG_TRIS) * 100.0
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris (-{red_pct:.2f}% vs {ORIG_TRIS})")

    print("[2/6] Synthesizing cracked fossil shale, chalk patches, ochre rock & ember eyes 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(shells)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 shalegrin.glb...")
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
            "original_dims_blender_xyz_sideways": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz_facing_neg_y": dims_b,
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
    print("DONE — shalegrin 100% PASS!")


if __name__ == "__main__":
    main()
