#!/usr/bin/env python3
"""
Deterministic Blender 5.3 low-poly OPAQUE PBR sculpt builder for `tidebauble`
(Tidebauble — Gallery Source #137, Tide, `scenery/collectibles.glb`).

Zero image generation: procedurally builds clean, watertight, outward-wound
3D geometry + 4x1024x1024 PBR textures (albedo, ORM, normal, emissive) with
>= 6px UV gutter dilation, exports normalized GLB (`Z_min == 0.0`,
`max_extent == 1.0`, facing `-Y` Blender / `+Z` glTF, 1 OPAQUE material
`M_Tidebauble`), validates with `check-sculpt.mjs`, Astra's `check-vendor-mesh.mjs`,
and `neon_preflight.py`, and renders a Cycles CPU Khronos PBR Neutral `#808080`
studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m vs collectibles.glb).
"""

import json
import math
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
MODEL_ID = "tidebauble"
DISPLAY_NAME = "Tidebauble"
GALLERY_NUM = 137
COLLECTION = "Tide"
MATERIAL_NAME = "M_Tidebauble"
STUDY_ID = "neon-vendor-sculpts"
ORIG_RAW_TRIS = 4510

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
OUT_GLB = SCRIPT_DIR / f"{MODEL_ID}.glb"
TEX_DIR = SCRIPT_DIR / "textures"
PROOF_PATH = SCRIPT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = SCRIPT_DIR / "preflight.json"
METRICS_PATH = SCRIPT_DIR / "metrics.json"

REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tidebauble.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
VENDOR_MESH_JS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Geometry Helpers (Watertight, Manifold, Outward-Wound, Disjoint UVs)
# ---------------------------------------------------------------------------
@dataclass
class ShellRecord:
    name: str
    role: str
    verts: np.ndarray          # (V, 3) float64
    tris: np.ndarray           # (F, 3) int32
    uv_per_corner: np.ndarray  # (F, 3, 2) float64 in [0, 1]^2
    params: dict = field(default_factory=dict)
    rect: tuple = (0.0, 0.0, 1.0, 1.0)


def signed_volume(verts: np.ndarray, tris: np.ndarray) -> float:
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    return float(np.einsum("ij,ij->i", v0, np.cross(v1, v2)).sum() / 6.0)


def ensure_outward_winding(verts: np.ndarray, tris: np.ndarray, uvs: np.ndarray, name: str = ""):
    vol = signed_volume(verts, tris)
    if vol < 0.0:
        tris = tris[:, [0, 2, 1]].copy()
        uvs = uvs[:, [0, 2, 1], :].copy()
        vol = -vol
    assert vol > 1e-11, f"Degenerate or zero-volume shell `{name}` (vol={vol})"

    # Explicit flat-sole outward cap check: any triangle flat on Z == 0.0 must face -Z!
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    flat_sole = (np.abs(v0[:, 2]) < 1e-6) & (np.abs(v1[:, 2]) < 1e-6) & (np.abs(v2[:, 2]) < 1e-6)
    if np.any(flat_sole):
        ns = np.cross(v1[flat_sole] - v0[flat_sole], v2[flat_sole] - v0[flat_sole])
        assert np.all(ns[:, 2] < -1e-12), f"Inward flat-sole cap winding detected on `{name}`!"
    return tris, uvs, vol


def build_grid_uv_shell(
    name: str,
    role: str,
    rings: list[np.ndarray],
    bot_pt: np.ndarray,
    top_pt: np.ndarray,
    params: dict = None,
) -> ShellRecord:
    """Watertight closed ring-stack with dedicated disjoint UV strip for side wall + bottom/top caps."""
    n_rings = len(rings)
    n_seg = len(rings[0])
    verts = [np.asarray(bot_pt, dtype=np.float64)]
    for r in rings:
        for p in r:
            verts.append(np.asarray(p, dtype=np.float64))
    verts.append(np.asarray(top_pt, dtype=np.float64))
    verts_arr = np.asarray(verts, dtype=np.float64)

    bot_idx = 0
    top_idx = len(verts_arr) - 1

    def ring_idx(ri, si):
        return 1 + ri * n_seg + (si % n_seg)

    tris = []
    uvs = []

    # Side walls mapped to u in [0.01, 0.99], v in [0.16, 0.99]
    for ri in range(n_rings - 1):
        v0 = 0.16 + 0.83 * (ri / (n_rings - 1))
        v1 = 0.16 + 0.83 * ((ri + 1) / (n_rings - 1))
        for si in range(n_seg):
            u0 = 0.01 + 0.98 * (si / n_seg)
            u1 = 0.01 + 0.98 * ((si + 1) / n_seg)
            a = ring_idx(ri, si)
            b = ring_idx(ri, si + 1)
            c = ring_idx(ri + 1, si + 1)
            d = ring_idx(ri + 1, si)
            tris.append([a, b, c])
            uvs.append([[u0, v0], [u1, v0], [u1, v1]])
            tris.append([a, c, d])
            uvs.append([[u0, v0], [u1, v1], [u0, v1]])

    # Bottom cap in lower-left disjoint disk (u=[0.02..0.46], v=[0.01..0.14])
    bc_u, bc_v, rad_u, rad_v = 0.24, 0.075, 0.20, 0.060
    for si in range(n_seg):
        th0 = 2.0 * math.pi * (si / n_seg)
        th1 = 2.0 * math.pi * ((si + 1) / n_seg)
        a = ring_idx(0, si)
        b = ring_idx(0, si + 1)
        tris.append([bot_idx, b, a])
        uvs.append([
            [bc_u, bc_v],
            [bc_u + rad_u * math.cos(th1), bc_v + rad_v * math.sin(th1)],
            [bc_u + rad_u * math.cos(th0), bc_v + rad_v * math.sin(th0)],
        ])

    # Top cap in lower-right disjoint disk (u=[0.54..0.98], v=[0.01..0.14])
    tc_u, tc_v = 0.76, 0.075
    for si in range(n_seg):
        th0 = 2.0 * math.pi * (si / n_seg)
        th1 = 2.0 * math.pi * ((si + 1) / n_seg)
        a = ring_idx(n_rings - 1, si)
        b = ring_idx(n_rings - 1, si + 1)
        tris.append([top_idx, a, b])
        uvs.append([
            [tc_u, tc_v],
            [tc_u + rad_u * math.cos(th0), tc_v + rad_v * math.sin(th0)],
            [tc_u + rad_u * math.cos(th1), tc_v + rad_v * math.sin(th1)],
        ])

    tris_arr = np.asarray(tris, dtype=np.int32)
    uvs_arr = np.asarray(uvs, dtype=np.float64)
    tris_arr, uvs_arr, _ = ensure_outward_winding(verts_arr, tris_arr, uvs_arr, name=name)
    return ShellRecord(name=name, role=role, verts=verts_arr, tris=tris_arr, uv_per_corner=uvs_arr, params=params or {})


def basis_from_forward(fwd: np.ndarray, up_hint=np.array([0.0, 0.0, 1.0])) -> np.ndarray:
    z = np.asarray(fwd, dtype=np.float64)
    z /= np.linalg.norm(z) + 1e-12
    x = np.cross(up_hint, z)
    if np.linalg.norm(x) < 1e-4:
        x = np.cross(np.array([1.0, 0.0, 0.0]), z)
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    return np.column_stack([x, y, z])


def build_ellipsoid(
    name: str,
    role: str,
    center: np.ndarray,
    rx: float,
    ry: float,
    rz: float,
    n_seg: int = 10,
    n_rings: int = 4,
    rot_mat: np.ndarray = None,
    flat_bottom_z: float = None,
    seed: int = 0,
    params: dict = None,
) -> ShellRecord:
    R = np.eye(3) if rot_mat is None else np.asarray(rot_mat, dtype=np.float64)
    c = np.asarray(center, dtype=np.float64)
    rings = []
    for ri in range(n_rings):
        lat = -0.5 * math.pi + math.pi * ((ri + 1) / (n_rings + 1))
        clat = math.cos(lat)
        slat = math.sin(lat)
        ring = []
        for si in range(n_seg):
            lon = 2.0 * math.pi * (si / n_seg)
            local = np.array([rx * clat * math.cos(lon), ry * clat * math.sin(lon), rz * slat], dtype=np.float64)
            p = c + R @ local
            if flat_bottom_z is not None and p[2] < flat_bottom_z:
                p[2] = flat_bottom_z
            ring.append(p)
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = c + R @ np.array([0.0, 0.0, -rz], dtype=np.float64)
    top_pt = c + R @ np.array([0.0, 0.0, +rz], dtype=np.float64)
    if flat_bottom_z is not None and bot_pt[2] < flat_bottom_z:
        bot_pt[2] = flat_bottom_z
    p_dict = dict(params or {})
    p_dict.setdefault("seed", seed)
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params=p_dict)


def build_seaglass_shard(
    name: str,
    role: str,
    center: np.ndarray,
    normal_dir: np.ndarray,
    rx: float,
    ry: float,
    thick: float,
    n_seg: int = 10,
    seed: int = 0,
    up_hint=np.array([0.0, 0.0, 1.0]),
    params: dict = None,
) -> ShellRecord:
    """Chunky tumbled frosted sea-glass shard slab with organic wavy perimeter & rounded edges."""
    R = basis_from_forward(normal_dir, up_hint=up_hint)
    c = np.asarray(center, dtype=np.float64)
    hz = thick * 0.5
    s = seed * 2.13

    def shard_ring(r_scale: float, z_val: float):
        pts = []
        for si in range(n_seg):
            th = 2.0 * math.pi * (si / n_seg)
            # Soft tumbled sea-glass irregular contour (squarish-rounded pebble silhouette!)
            wobble = 1.0 + 0.14 * math.sin(2.0 * th + s) + 0.09 * math.cos(3.0 * th - s * 0.7)
            ca, sa = math.cos(th), math.sin(th)
            ca = math.copysign(abs(ca) ** 0.72, ca)
            sa = math.copysign(abs(sa) ** 0.72, sa)
            lx = rx * r_scale * wobble * ca
            ly = ry * r_scale * wobble * sa
            # Slight dome curve matching the turtle-shell back
            dome = -0.14 * hz * (r_scale ** 2)
            pts.append(c + R @ np.array([lx, ly, z_val + dome], dtype=np.float64))
        return np.asarray(pts, dtype=np.float64)

    rings = [
        shard_ring(0.76, -hz),
        shard_ring(1.00, 0.0),
        shard_ring(0.78, +hz),
    ]
    bot_pt = c + R @ np.array([0.0, 0.0, -hz * 1.05], dtype=np.float64)
    top_pt = c + R @ np.array([0.0, 0.0, +hz * 1.12], dtype=np.float64)
    p_dict = dict(params or {})
    p_dict.setdefault("seed", seed)
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params=p_dict)


def build_barnacle_cone(
    name: str,
    role: str,
    center: np.ndarray,
    normal_dir: np.ndarray,
    r_base: float,
    r_top: float,
    height: float,
    n_seg: int = 8,
    seed: int = 0,
) -> ShellRecord:
    """Truncated ribbed volcano-cone barnacle with recessed dark crater opening."""
    R = basis_from_forward(normal_dir)
    c = np.asarray(center, dtype=np.float64)

    def b_ring(rad: float, z_val: float, flute_amp: float = 0.0):
        pts = []
        for si in range(n_seg):
            th = 2.0 * math.pi * (si / n_seg)
            fl = 1.0 + flute_amp * (1.0 if si % 2 == 0 else -1.0)
            pts.append(c + R @ np.array([rad * fl * math.cos(th), rad * fl * math.sin(th), z_val], dtype=np.float64))
        return np.asarray(pts, dtype=np.float64)

    rings = [
        b_ring(r_base, -0.012, 0.07),
        b_ring(r_base * 0.76, height * 0.52, 0.08),
        b_ring(r_top, height, 0.05),
    ]
    bot_pt = c + R @ np.array([0.0, 0.0, -0.015], dtype=np.float64)
    # Recessed dark crater center (well above base -> 0 self-crossings, deep 3D crater!)
    top_pt = c + R @ np.array([0.0, 0.0, height * 0.58], dtype=np.float64)
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params={"seed": seed})


def build_bottle_snout(
    name: str,
    role: str,
    y_start: float,
    z_center: float,
    n_seg: int = 12,
) -> ShellRecord:
    """Real 3D hollow flared sea-glass bottle-neck snout pointing forward (-Y) with thick rounded lip!"""
    # Stations along -Y: (y_val, rx, rz)
    stations = [
        (y_start,        0.105, 0.105),  # 0: deeply embedded inside body_core
        (y_start - 0.10, 0.088, 0.088),  # 1: slender bottle neck
        (y_start - 0.17, 0.100, 0.100),  # 2: neck widening into lip collar
        (y_start - 0.21, 0.118, 0.118),  # 3: thick rounded bottle lip outer rim!
        (y_start - 0.23, 0.095, 0.095),  # 4: lip front curve
        (y_start - 0.215, 0.060, 0.060), # 5: inner mouth rim
    ]
    rings = []
    for yv, rx, rz in stations:
        ring = []
        for si in range(n_seg):
            th = 2.0 * math.pi * (si / n_seg)
            ring.append(np.array([rx * math.cos(th), yv, z_center + rz * math.sin(th)], dtype=np.float64))
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = np.array([0.0, y_start + 0.02, z_center], dtype=np.float64)
    # Recessed hollow dark-teal bore center (safe inside neck -> 0 self-crossings!)
    top_pt = np.array([0.0, y_start - 0.145, z_center], dtype=np.float64)
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params={"seed": 55, "bottle_snout": True})


def build_swept_profile(
    name: str,
    role: str,
    pts: np.ndarray,
    ra: np.ndarray,
    rb: np.ndarray,
    n_seg: int = 6,
    up_hint=np.array([0.0, 0.0, 1.0]),
    cap_ext: float = 0.008,
    flat_bottom_z: float = None,
    params: dict = None,
) -> ShellRecord:
    pts = np.asarray(pts, dtype=np.float64)
    ra = np.asarray(ra, dtype=np.float64)
    rb = np.asarray(rb, dtype=np.float64)
    n = len(pts)

    tangents = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tangents.append(t / (np.linalg.norm(t) + 1e-12))

    t0 = tangents[0]
    u0 = np.asarray(up_hint, dtype=np.float64)
    u0 = u0 - np.dot(u0, t0) * t0
    if np.linalg.norm(u0) < 1e-4:
        u0 = np.array([1.0, 0.0, 0.0]) - np.dot(np.array([1.0, 0.0, 0.0]), t0) * t0
    u_vec = u0 / np.linalg.norm(u0)

    frames = []
    for i in range(n):
        ti = tangents[i]
        u_vec = u_vec - np.dot(u_vec, ti) * ti
        u_vec /= np.linalg.norm(u_vec) + 1e-12
        v_vec = np.cross(ti, u_vec)
        v_vec /= np.linalg.norm(v_vec) + 1e-12
        frames.append((u_vec.copy(), v_vec.copy()))

    rings = []
    for i in range(n):
        u_v, v_v = frames[i]
        ring = []
        for si in range(n_seg):
            ang = 2.0 * math.pi * (si / n_seg)
            p = pts[i] + (ra[i] * math.cos(ang)) * u_v + (rb[i] * math.sin(ang)) * v_v
            if flat_bottom_z is not None and p[2] < flat_bottom_z:
                p[2] = flat_bottom_z
            ring.append(p)
        rings.append(np.asarray(ring, dtype=np.float64))

    bot_pt = pts[0] - tangents[0] * cap_ext
    top_pt = pts[-1] + tangents[-1] * cap_ext
    if flat_bottom_z is not None:
        if bot_pt[2] < flat_bottom_z:
            bot_pt[2] = flat_bottom_z
        if top_pt[2] < flat_bottom_z:
            top_pt[2] = flat_bottom_z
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


# ---------------------------------------------------------------------------
# Full Tidebauble (`tidebauble`) Assembly Builder
# ---------------------------------------------------------------------------
def build_tidebauble_shells():
    shells: list[ShellRecord] = []

    # Facing -Y Blender (+Z glTF), grounded cleanly on Z = 0.000!
    # 1. PLUMP FROSTED AQUA SEA-GLASS BODY + FLARED HOLLOW BOTTLE-NECK SNOUT
    shells.append(build_ellipsoid(
        "body_core", "frosted_aqua_glass",
        center=np.array([0.0, +0.025, 0.425]),
        rx=0.258, ry=0.318, rz=0.238, n_seg=14, n_rings=7, seed=10,
    ))
    # Flared hollow turquoise sea-glass bottle-neck snout sticking cleanly forward (-Y)!
    shells.append(build_bottle_snout(
        "snout_bottle", "frosted_aqua_glass",
        y_start=-0.245, z_center=0.355, n_seg=12,
    ))

    # 2. TWO BIG GLOSSY HONEY-AMBER GLASS MARBLE EYES!
    for side, etag in [(-1.0, "R"), (+1.0, "L")]:
        eye_c = np.array([side * 0.148, -0.215, 0.445], dtype=np.float64)
        eye_fwd = np.array([side * 0.62, -0.76, 0.18], dtype=np.float64)
        R_eye = basis_from_forward(eye_fwd)
        shells.append(build_ellipsoid(
            f"eye_marble_{etag}", "amber_marble", eye_c,
            rx=0.072, ry=0.072, rz=0.068, n_seg=12, n_rings=5,
            rot_mat=R_eye, seed=20 + (0 if side < 0 else 1),
        ))

    # 3. FOUR CHUNKY FROSTED COBALT-BLUE SEA-GLASS BOTTLE-PEG LEGS (Z_min == 0.0) + COBALT BELLY BEAD!
    leg_specs = [
        # (tag, hip_xyz, foot_xyz)
        ("FL", (+0.155, -0.105, 0.255), (+0.180, -0.130, 0.000)),
        ("FR", (-0.155, -0.105, 0.255), (-0.180, -0.130, 0.000)),
        ("BL", (+0.160, +0.185, 0.265), (+0.190, +0.210, 0.000)),
        ("BR", (-0.160, +0.185, 0.265), (-0.190, +0.210, 0.000)),
    ]
    for l_idx, (ltag, p_hip, p_foot) in enumerate(leg_specs):
        p0 = np.asarray(p_hip, dtype=np.float64)
        p3 = np.asarray(p_foot, dtype=np.float64)
        pts = np.array([
            p0,
            p0 * 0.55 + p3 * 0.45,
            p0 * 0.14 + p3 * 0.86,
            p3 + np.array([0.0, 0.0, 0.008]),
        ], dtype=np.float64)
        shells.append(build_swept_profile(
            f"leg_{ltag}", "cobalt_glass", pts,
            np.array([0.070, 0.076, 0.080, 0.066]),
            np.array([0.070, 0.076, 0.080, 0.066]),
            n_seg=10, cap_ext=0.010, flat_bottom_z=0.0,
            params={"seed": 30 + l_idx},
        ))
    # Cute glossy royal-cobalt glass bead tucked under the front chest
    shells.append(build_ellipsoid(
        "belly_bead", "cobalt_glass",
        center=np.array([0.0, -0.145, 0.190]),
        rx=0.056, ry=0.052, rz=0.044, n_seg=8, n_rings=3, seed=39,
    ))

    # 4. SHINGLED MOUND OF TUMBLED FROSTED SEA-GLASS SHARDS OVER SHELL BACK (8 Mint + 4 Honey-Amber!)
    # Every shard embeds solidly into body_core/neighbors for 100% single contact assembly!
    mint_shards = [
        # (name, center, normal_dir, rx, ry, thick, seed)
        ("shard_mint_front_crown", [ 0.00, -0.075, 0.650], [ 0.00, -0.42, 0.90], 0.178, 0.142, 0.082, 101),
        ("shard_mint_top_peak",    [ 0.00, +0.105, 0.695], [ 0.00,  0.18, 0.98], 0.188, 0.165, 0.095, 102),
        ("shard_mint_rear_dome",   [ 0.00, +0.275, 0.570], [ 0.00,  0.68, 0.73], 0.175, 0.155, 0.088, 103),
        ("shard_mint_mid_L",       [+0.185, +0.020, 0.555], [+0.74, -0.10, 0.66], 0.168, 0.142, 0.078, 104),
        ("shard_mint_mid_R",       [-0.185, +0.020, 0.555], [-0.74, -0.10, 0.66], 0.168, 0.142, 0.078, 105),
        ("shard_mint_rear_L",      [+0.195, +0.205, 0.450], [+0.78, +0.50, 0.36], 0.155, 0.135, 0.074, 106),
        ("shard_mint_rear_R",      [-0.195, +0.205, 0.450], [-0.78, +0.50, 0.36], 0.155, 0.135, 0.074, 107),
        ("shard_mint_low_L",       [+0.185, +0.175, 0.305], [+0.88, +0.35, -0.25], 0.108, 0.092, 0.062, 108),
    ]
    for sname, spos, snrm, rx, ry, th, sseed in mint_shards:
        shells.append(build_seaglass_shard(
            sname, "seaglass_mint", np.array(spos), np.array(snrm),
            rx, ry, th, n_seg=10, seed=sseed,
        ))

    # 4 Warm Honey-Amber Frosted Sea-Glass Shards nestled along lower flanks (gorgeous warm-cool pop!)
    amber_shards = [
        ("shard_amber_flank_L", [+0.235, +0.035, 0.380], [+0.94, -0.12, 0.30], 0.138, 0.118, 0.068, 121),
        ("shard_amber_low_FL",  [+0.205, -0.105, 0.280], [+0.82, -0.52, 0.22], 0.095, 0.072, 0.056, 122),
        ("shard_amber_flank_R", [-0.235, +0.035, 0.380], [-0.94, -0.12, 0.30], 0.132, 0.112, 0.066, 123),
        ("shard_amber_front_R", [-0.205, -0.105, 0.515], [-0.78, -0.50, 0.38], 0.102, 0.085, 0.058, 124),
    ]
    for sname, spos, snrm, rx, ry, th, sseed in amber_shards:
        shells.append(build_seaglass_shard(
            sname, "seaglass_amber", np.array(spos), np.array(snrm),
            rx, ry, th, n_seg=10, seed=sseed,
        ))

    # 5. CLUSTERS OF STRIPED CREAM-AND-ROSE VOLCANO BARNACLES!
    barnacle_specs = [
        # (name, pos, normal_dir, r_base, r_top, height, seed)
        ("barnacle_crown_0", [+0.015, +0.035, 0.742], [+0.05, -0.18, 0.98], 0.068, 0.037, 0.068, 201),
        ("barnacle_crown_1", [-0.088, -0.058, 0.706], [-0.36, -0.40, 0.84], 0.058, 0.031, 0.060, 202),
        ("barnacle_shldr_R", [-0.215, -0.090, 0.585], [-0.74, -0.35, 0.56], 0.048, 0.026, 0.050, 203),
        ("barnacle_low_L0",  [+0.232, -0.085, 0.340], [+0.88, -0.45, 0.10], 0.048, 0.026, 0.046, 204),
        ("barnacle_low_L1",  [+0.246, -0.018, 0.285], [+0.95, -0.22, -0.15], 0.046, 0.025, 0.044, 205),
        ("barnacle_mid_L0",  [+0.272, +0.160, 0.460], [+0.92, +0.30, 0.24], 0.052, 0.029, 0.050, 206),
        ("barnacle_mid_L1",  [+0.262, +0.228, 0.415], [+0.88, +0.46, 0.10], 0.046, 0.025, 0.044, 207),
        ("barnacle_mid_L2",  [+0.264, +0.195, 0.372], [+0.92, +0.38, -0.08], 0.044, 0.023, 0.042, 208),
        ("barnacle_rear_R",  [-0.248, +0.165, 0.442], [-0.90, +0.35, 0.22], 0.048, 0.026, 0.046, 209),
    ]
    for bname, bpos, bnrm, rb, rt, bh, bseed in barnacle_specs:
        shells.append(build_barnacle_cone(
            bname, "barnacle", np.array(bpos), np.array(bnrm),
            rb, rt, bh, n_seg=8, seed=bseed,
        ))

    # 6. DRAPED GLOSSY OLIVE-GREEN KELP / SEAWEED FRONDS CASCADING PROUDLY FROM CROWN DOWN FLANK & TAIL!
    kelp_paths = [
        # (name, ctrl_pts, w_profile, t_profile, seed)
        ("kelp_main_L", np.array([
            [+0.035, +0.055, 0.745],
            [+0.155, +0.068, 0.718],
            [+0.248, +0.095, 0.615],
            [+0.280, +0.075, 0.485],
            [+0.276, +0.048, 0.378],
        ]), [0.032, 0.044, 0.042, 0.030, 0.010], [0.016, 0.018, 0.016, 0.013, 0.007], 301),
        ("kelp_side_L", np.array([
            [+0.048, +0.072, 0.742],
            [+0.165, +0.130, 0.688],
            [+0.258, +0.180, 0.585],
            [+0.292, +0.210, 0.490],
        ]), [0.028, 0.036, 0.032, 0.010], [0.015, 0.016, 0.014, 0.007], 302),
        ("kelp_tail_drape", np.array([
            [+0.145, +0.255, 0.562],
            [+0.228, +0.308, 0.468],
            [+0.268, +0.352, 0.345],
            [+0.276, +0.382, 0.215],
        ]), [0.028, 0.038, 0.032, 0.010], [0.015, 0.016, 0.014, 0.007], 303),
        ("kelp_front_curls", np.array([
            [+0.028, +0.035, 0.745],
            [+0.118, +0.015, 0.678],
            [+0.178, -0.025, 0.568],
        ]), [0.028, 0.034, 0.011], [0.014, 0.015, 0.008], 304),
    ]
    for kname, kctrl, kw, kt, kseed in kelp_paths:
        n_s = 6
        kpts = catmull_rom_sample(kctrl, n_s)
        kw_s = np.interp(np.linspace(0, 1, n_s), np.linspace(0, 1, len(kw)), kw)
        kt_s = np.interp(np.linspace(0, 1, n_s), np.linspace(0, 1, len(kt)), kt)
        shells.append(build_swept_profile(
            kname, "kelp_frond", kpts, kw_s, kt_s,
            n_seg=4, up_hint=np.array([0.0, 1.0, 0.0]), cap_ext=0.008,
            params={"seed": kseed},
        ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "body_core":    (0.32, 0.24),
        "snout_bottle": (0.24, 0.16),
        "eye_marble_L": (0.18, 0.14),
        "eye_marble_R": (0.18, 0.14),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role in ("seaglass_mint", "seaglass_amber"):
            w, h = (0.18, 0.13)
        elif sh.role == "cobalt_glass":
            w, h = (0.15, 0.11)
        elif sh.role == "barnacle":
            w, h = (0.12, 0.09)
        elif sh.role == "kelp_frond":
            w, h = (0.14, 0.085)
        else:
            w, h = (0.12, 0.09)
        items.append((idx, w, h))

    # Pad = 0.009 (~9.2px at 1024) + 4px bleed per side -> >= 6px clean dilation & zero seam bleed!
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
# Procedural 4 x 1024x1024 PBR Texture Synthesis
# ---------------------------------------------------------------------------
def height_to_normal(H: np.ndarray, strength: float = 3.0) -> np.ndarray:
    dH_du = 0.5 * (np.roll(H, -1, axis=1) - np.roll(H, 1, axis=1))
    dH_du[:, 0] = H[:, 1] - H[:, 0]
    dH_du[:, -1] = H[:, -1] - H[:, -2]

    dH_dv = 0.5 * (np.roll(H, 1, axis=0) - np.roll(H, -1, axis=0))
    dH_dv[0, :] = H[0, :] - H[1, :]
    dH_dv[-1, :] = H[-2, :] - H[-1, :]

    nx = -dH_du * strength
    ny = -dH_dv * strength
    nz = np.ones_like(H)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    return np.stack([nx * inv * 0.5 + 0.5, ny * inv * 0.5 + 0.5, nz * inv * 0.5 + 0.5], axis=-1)


def frost_fields(u: np.ndarray, v: np.ndarray, seed: int, freq: float = 16.0):
    s = seed * 1.91
    a = np.sin(u * freq + s + 0.8 * np.cos(v * freq * 0.9 + s))
    b = np.cos(u * freq * 2.3 - v * freq * 1.9 + s * 1.4)
    c = np.sin(u * freq * 4.7 + v * freq * 4.1 - s * 0.8)
    pit = np.clip(0.5 + 0.25 * a + 0.15 * b + 0.10 * c, 0.0, 1.0)
    # Tumbled sea-glass micro-scuff C-scratches!
    scuff_raw = np.abs(np.sin(u * freq * 1.7 + v * freq * 1.3 + 1.4 * b + s))
    scuff = np.clip((0.11 - scuff_raw) / 0.11, 0.0, 1.0)
    return pit, scuff


def synthesize_pbr_textures(shells: list[ShellRecord]):
    albedo = np.full((TEX_SIZE, TEX_SIZE, 3), 0.48, dtype=np.float32)
    ao = np.ones((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    rough = np.full((TEX_SIZE, TEX_SIZE), 0.55, dtype=np.float32)
    metal = np.zeros((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    normal = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    normal[:, :, 0] = 0.5
    normal[:, :, 1] = 0.5
    normal[:, :, 2] = 1.0
    emissive = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)

    bleed = 4
    for sh in shells:
        u0, v0, u1, v1 = sh.rect
        px0 = max(0, int(math.floor(u0 * TEX_SIZE)) - bleed)
        px1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + bleed)
        py0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - bleed)
        py1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + bleed)

        h_px, w_px = py1 - py0, px1 - px0
        if h_px <= 0 or w_px <= 0:
            continue

        xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / TEX_SIZE
        ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / TEX_SIZE
        uu, vv = np.meshgrid(xs, ys)
        lu = np.clip((uu - u0) / max(u1 - u0, 1e-6), 0.0, 1.0)
        lv = np.clip((vv - v0) / max(v1 - v0, 1e-6), 0.0, 1.0)
        lv_w = np.clip((lv - 0.16) / 0.83, 0.0, 1.0)
        seed = int(sh.params.get("seed", 1))

        if sh.role == "frosted_aqua_glass":
            # Pale ice-aqua tumbled sea-glass body + brighter turquoise bottle-neck snout with dark recessed bore!
            pit, scuff = frost_fields(lu, lv_w, seed, freq=18.0)
            c_deep = np.array([0.32, 0.62, 0.66], dtype=np.float32)
            c_mid  = np.array([0.52, 0.78, 0.82], dtype=np.float32)
            c_frst = np.array([0.84, 0.93, 0.94], dtype=np.float32)

            if sh.params.get("bottle_snout"):
                # Snout transitions from pale aqua neck -> vibrant sea-glass turquoise lip -> dark teal hollow throat!
                c_lip = np.array([0.36, 0.84, 0.76], dtype=np.float32)
                c_bore = np.array([0.11, 0.30, 0.30], dtype=np.float32)
                t_lip = np.clip((lv_w - 0.25) / 0.55, 0.0, 1.0)[:, :, None]
                col = c_mid * (1.0 - t_lip) + c_lip * t_lip
                # Top cap is the recessed hollow bottle throat!
                in_bore = (lv < 0.152) & (lu > 0.50)
                col = np.where(in_bore[:, :, None], c_bore, col)
                ao_map = np.where(in_bore, 0.28, 0.96)
                # Frosty white tumble-ring on flared lip rim
                lip_frost = np.exp(-((lv_w - 0.68) / 0.14) ** 2) * (0.40 + 0.45 * scuff)
                col = col * (1.0 - lip_frost[:, :, None] * 0.55) + c_frst * (lip_frost[:, :, None] * 0.55)
                em_col = np.where(in_bore[:, :, None], 0.0, col * 0.16)
            else:
                col = c_deep * (1.0 - pit[:, :, None]) + c_mid * pit[:, :, None]
                fr = np.clip(0.22 + 0.55 * scuff + 0.18 * pit, 0.0, 0.72)[:, :, None]
                col = col * (1.0 - fr * 0.50) + c_frst * (fr * 0.50)
                ao_map = np.clip(0.92 + 0.08 * pit, 0.80, 1.0)
                em_col = col * 0.12

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(em_col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = ao_map
            rough[py0:py1, px0:px1] = np.clip(0.38 + 0.24 * scuff + 0.12 * pit, 0.30, 0.74)
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.18 * pit - 0.30 * scuff, strength=2.6)

        elif sh.role == "seaglass_mint":
            # Frosted mint / seafoam-green tumbled sea-glass shards with bright frosty-white rims!
            pit, scuff = frost_fields(lu, lv_w, seed, freq=16.0)
            dx_b = (lu - 0.24) / 0.20; dy_b = (lv - 0.075) / 0.060
            dx_t = (lu - 0.76) / 0.20; dy_t = (lv - 0.075) / 0.060
            r_cap = np.where(lu < 0.50, np.sqrt(dx_b * dx_b + dy_b * dy_b), np.sqrt(dx_t * dx_t + dy_t * dy_t))
            in_cap = lv < 0.152
            edge_frost = np.where(in_cap, np.clip((r_cap - 0.55) / 0.45, 0.0, 1.0), 0.72 + 0.25 * scuff)

            c_core = np.array([0.34, 0.72, 0.58], dtype=np.float32)
            c_mid  = np.array([0.48, 0.82, 0.68], dtype=np.float32)
            c_rim  = np.array([0.82, 0.94, 0.89], dtype=np.float32)

            col = c_core * (1.0 - pit[:, :, None]) + c_mid * pit[:, :, None]
            fw = np.clip(edge_frost * 0.68 + scuff * 0.28, 0.0, 0.85)[:, :, None]
            col = col * (1.0 - fw) + c_rim * fw

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * 0.15, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.96
            rough[py0:py1, px0:px1] = np.clip(0.36 + 0.30 * fw[:, :, 0], 0.30, 0.76)
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.22 * pit - 0.28 * scuff, strength=2.8)

        elif sh.role == "seaglass_amber":
            # Warm honey-amber / sea-glass orange frosted shards with golden-white tumbled edges!
            pit, scuff = frost_fields(lu, lv_w, seed, freq=16.0)
            dx_b = (lu - 0.24) / 0.20; dy_b = (lv - 0.075) / 0.060
            dx_t = (lu - 0.76) / 0.20; dy_t = (lv - 0.075) / 0.060
            r_cap = np.where(lu < 0.50, np.sqrt(dx_b * dx_b + dy_b * dy_b), np.sqrt(dx_t * dx_t + dy_t * dy_t))
            in_cap = lv < 0.152
            edge_frost = np.where(in_cap, np.clip((r_cap - 0.55) / 0.45, 0.0, 1.0), 0.68 + 0.25 * scuff)

            c_deep = np.array([0.74, 0.40, 0.04], dtype=np.float32)
            c_mid  = np.array([0.92, 0.60, 0.09], dtype=np.float32)
            c_rim  = np.array([0.98, 0.84, 0.48], dtype=np.float32)

            col = c_deep * (1.0 - pit[:, :, None]) + c_mid * pit[:, :, None]
            fw = np.clip(edge_frost * 0.62 + scuff * 0.24, 0.0, 0.80)[:, :, None]
            col = col * (1.0 - fw) + c_rim * fw

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * 0.20, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.96
            rough[py0:py1, px0:px1] = np.clip(0.32 + 0.28 * fw[:, :, 0], 0.26, 0.72)
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.22 * pit - 0.26 * scuff, strength=2.8)

        elif sh.role == "cobalt_glass":
            # Deep vibrant frosted cobalt-blue sea-glass bottle legs + glossy belly bead!
            pit, scuff = frost_fields(lu, lv_w, seed, freq=20.0)
            c_deep = np.array([0.11, 0.16, 0.68], dtype=np.float32)
            c_mid  = np.array([0.20, 0.30, 0.86], dtype=np.float32)
            c_frst = np.array([0.66, 0.74, 0.95], dtype=np.float32)

            # Extra frosty white tumbled scuffing toward the rounded bottom soles (lv_w near 1.0!)
            bot_frost = np.clip((lv_w - 0.55) / 0.45, 0.0, 1.0) * 0.48
            col = c_deep * (1.0 - pit[:, :, None]) + c_mid * pit[:, :, None]
            fw = np.clip(scuff * 0.48 + bot_frost, 0.0, 0.72)[:, :, None]
            col = col * (1.0 - fw) + c_frst * fw

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * 0.10, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.94
            rough[py0:py1, px0:px1] = np.clip(0.28 + 0.38 * fw[:, :, 0], 0.20, 0.74)
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.18 * pit - 0.32 * scuff, strength=2.8)

        elif sh.role == "amber_marble":
            # Big glossy honey-amber glass marble eye: deep burnt-caramel rim, glowing golden caustic & crisp white glint!
            dx_t = (lu - 0.76) / 0.20
            dy_t = (lv - 0.075) / 0.060
            r_cap = np.sqrt(dx_t * dx_t + dy_t * dy_t)
            in_front = (lv < 0.152) & (lu > 0.50)

            # Deep rich caramel outer glass -> warm glowing golden caustic core
            caustic = np.where(
                in_front,
                np.clip(1.0 - 0.88 * r_cap, 0.0, 1.0) ** 1.35,
                np.clip((lv_w - 0.38) / 0.62, 0.0, 1.0) ** 1.60,
            )
            c_rim  = np.array([0.34, 0.10, 0.005], dtype=np.float32)
            c_mid  = np.array([0.82, 0.35, 0.015], dtype=np.float32)
            c_glow = np.array([1.00, 0.82, 0.08], dtype=np.float32)
            t1 = np.clip(caustic / 0.52, 0.0, 1.0)[:, :, None]
            t2 = np.clip((caustic - 0.52) / 0.48, 0.0, 1.0)[:, :, None]
            col = c_rim * (1.0 - t1) + c_mid * t1
            col = col * (1.0 - t2) + c_glow * t2

            # Crisp white glass reflection highlight dot on upper hemisphere
            glint_w = np.exp(-(((lu - 0.62) / 0.055) ** 2 + ((lv_w - 0.72) / 0.075) ** 2))
            glint_c = np.where(in_front, np.exp(-(((dx_t - 0.28) / 0.20) ** 2 + ((dy_t - 0.28) / 0.20) ** 2)), 0.0)
            glint = np.clip(np.maximum(glint_w, glint_c), 0.0, 1.0)[:, :, None]
            col = col * (1.0 - glint * 0.90) + np.array([1.0, 0.99, 0.95], dtype=np.float32) * (glint * 0.90)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.08 + 0.55 * (caustic[:, :, None] ** 1.4)) + glint * 0.35, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.06

        elif sh.role == "barnacle":
            # Creamy ivory-bone barnacle with rose-mauve vertical ribs + deep dark crater top cap!
            ribs = 0.5 + 0.5 * np.sin(lu * 50.0 + seed)
            grooves = np.clip((0.28 - ribs) / 0.28, 0.0, 1.0)
            c_ivory = np.array([0.86, 0.80, 0.74], dtype=np.float32)
            c_rose  = np.array([0.56, 0.36, 0.38], dtype=np.float32)
            c_dark  = np.array([0.11, 0.09, 0.08], dtype=np.float32)

            # Vertical rose-brown banding fading toward cream rim
            rose_w = np.clip(grooves * 0.75 + (1.0 - lv_w) * 0.22, 0.0, 0.85)[:, :, None]
            col = c_ivory * (1.0 - rose_w) + c_rose * rose_w

            # Top cap is the deep dark crater interior!
            in_crater = (lv < 0.152) & (lu > 0.50)
            col = np.where(in_crater[:, :, None], c_dark, col)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.where(in_crater, 0.22, np.clip(0.94 - 0.38 * grooves, 0.45, 1.0))
            rough[py0:py1, px0:px1] = 0.84
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.35 * ribs, strength=4.2)

        elif sh.role == "kelp_frond":
            # Wet glossy olive-yellow-green kelp / seaweed ribbons with central midrib vein!
            vein = np.exp(-((lu - 0.50) / 0.10) ** 2)
            ripple = 0.5 + 0.5 * np.sin(lv_w * 28.0 + lu * 12.0 + seed)
            c_dark  = np.array([0.24, 0.34, 0.06], dtype=np.float32)
            c_olive = np.array([0.46, 0.58, 0.12], dtype=np.float32)
            c_vein  = np.array([0.62, 0.72, 0.22], dtype=np.float32)

            t = np.clip(0.25 + 0.60 * ripple, 0.0, 1.0)[:, :, None]
            col = c_dark * (1.0 - t) + c_olive * t
            col = col * (1.0 - vein[:, :, None] * 0.50) + c_vein * (vein[:, :, None] * 0.50)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.90
            rough[py0:py1, px0:px1] = 0.30
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.30 * vein + 0.18 * ripple, strength=3.4)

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
def build_tidebauble_mesh():
    shells = build_tidebauble_shells()
    assign_uv_atlas(shells)
    albedo_path, orm_path, normal_path, emissive_path = synthesize_pbr_textures(shells)

    all_verts, all_tris, all_uvs = [], [], []
    v_offset = 0
    shells_summary = []

    for sh in shells:
        u0, v0, u1, v1 = sh.rect
        du, dv = u1 - u0, v1 - v0
        uv_mapped = np.empty_like(sh.uv_per_corner)
        uv_mapped[:, :, 0] = u0 + sh.uv_per_corner[:, :, 0] * du
        uv_mapped[:, :, 1] = v0 + sh.uv_per_corner[:, :, 1] * dv

        all_verts.append(sh.verts)
        all_tris.append(sh.tris + v_offset)
        all_uvs.append(uv_mapped)
        shells_summary.append({
            "name": sh.name,
            "role": sh.role,
            "verts": int(len(sh.verts)),
            "tris": int(len(sh.tris)),
            "vol": round(signed_volume(sh.verts, sh.tris), 7),
            "rect": [round(float(x), 4) for x in sh.rect],
        })
        v_offset += len(sh.verts)

    V = np.vstack(all_verts)
    F = np.vstack(all_tris)
    UV = np.vstack(all_uvs)

    # Normalize: center X & Y, Z_min == 0.0, max_extent == 1.0
    bmin = V.min(axis=0)
    bmax = V.max(axis=0)
    V[:, 0] -= 0.5 * (bmin[0] + bmax[0])
    V[:, 1] -= 0.5 * (bmin[1] + bmax[1])
    V[:, 2] -= bmin[2]
    dims = V.max(axis=0) - V.min(axis=0)
    V *= (1.0 / float(dims.max()))
    V[V[:, 2] < 1e-9, 2] = 0.0

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
    bm = bmesh.new()
    bm_verts = [bm.verts.new(tuple(p)) for p in V]
    bm.verts.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for fi, (a, b, c) in enumerate(F):
        face = bm.faces.new((bm_verts[int(a)], bm_verts[int(b)], bm_verts[int(c)]))
        face.smooth = True
        for li, loop in enumerate(face.loops):
            loop[uv_layer].uv = (float(UV[fi, li, 0]), float(UV[fi, li, 1]))

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new(MATERIAL_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_out_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_out_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_out_grp
    nt.links.new(sep_orm.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm
    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    img_em = bpy.data.images.load(str(emissive_path))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    tex_em.image = img_em
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    mesh.materials.append(mat)

    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_extras=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )
    return shells_summary


# ---------------------------------------------------------------------------
# Cycles CPU Khronos PBR Neutral #808080 Studio Proof Sheet Renderer
# ---------------------------------------------------------------------------
def setup_cycles_studio(scene, res_x=512, res_y=512, samples=32):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.2158, 0.2158, 0.2158, 1.0)
    bg.inputs["Strength"].default_value = 0.90

    def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        scene.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    add_area_light("KeyLight",  ( 2.2, -2.4, 2.7), (0.0, 0.0, 0.45), 220.0, 2.0, (1.0, 0.98, 0.95))
    add_area_light("FillLight", (-2.6, -1.8, 1.6), (0.0, 0.0, 0.42), 115.0, 2.5, (0.93, 0.97, 1.0))
    add_area_light("RimLight",  (-0.5,  2.7, 2.2), (0.0, 0.0, 0.50), 150.0, 1.8, (1.0, 1.0, 1.0))


def render_camera(scene, loc, target, out_path: Path, lens_mm=50.0, vfov_deg=None):
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 24.0
    if vfov_deg is not None:
        cam_data.lens = 12.0 / math.tan(math.radians(vfov_deg * 0.5))
    else:
        cam_data.lens = lens_mm
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(loc)
    cam_obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj
    scene.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data, do_unlink=True)


def render_proof_sheet(new_tris: int, red_pct: float):
    tmp = Path(tempfile.mkdtemp(prefix=f"{MODEL_ID}_proof_"))

    # --- 1. Studio Hero Views ---
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles_studio(scene, res_x=512, res_y=512, samples=32)
    bpy.ops.import_scene.gltf(filepath=str(OUT_GLB))

    target = (0.0, 0.0, 0.44)
    # Matched 3/4: front-left view matching tidebauble.jpg (bottle snout lower-left, kelp + barnacles right!)
    render_camera(scene, (1.65, -1.55, 0.90), target, tmp / "matched_3q.png", lens_mm=50.0)
    # Front (-Y)
    render_camera(scene, (0.0, -2.25, 0.58), (0.0, 0.0, 0.42), tmp / "front.png", lens_mm=50.0)
    # Side / Back 3/4
    render_camera(scene, (-1.65, 1.50, 0.95), (0.0, 0.02, 0.44), tmp / "side_back.png", lens_mm=50.0)

    # --- 2. BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop: LEFT collectibles.glb vs RIGHT new GLB) ---
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles_studio(scene, res_x=512, res_y=512, samples=32)

    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_objs = [o for o in list(bpy.context.scene.objects) if o.name == MODEL_ID]
    for o in list(bpy.context.scene.objects):
        if o not in orig_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    shelf_z = 0.48
    shelf_h = 1.00
    x_sep = 0.58
    if orig_objs:
        oo = orig_objs[0]
        bpy.context.view_layer.update()
        pts = np.array([list(oo.matrix_world @ v.co) for v in oo.data.vertices])
        bmin, bmax = pts.min(axis=0), pts.max(axis=0)
        sc = shelf_h / float((bmax - bmin).max())
        oo.scale = (oo.scale.x * sc, oo.scale.y * sc, oo.scale.z * sc)
        bpy.context.view_layer.update()
        pts2 = np.array([list(oo.matrix_world @ v.co) for v in oo.data.vertices])
        bmin2, bmax2 = pts2.min(axis=0), pts2.max(axis=0)
        cx2, cy2 = 0.5 * (bmin2[0] + bmax2[0]), 0.5 * (bmin2[1] + bmax2[1])
        oo.location.x += (-x_sep - cx2)
        oo.location.y += (0.0 - cy2)
        oo.location.z += (shelf_z - bmin2[2])

    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(OUT_GLB))
    new_objs = [o for o in bpy.context.scene.objects if o not in before and o.type == "MESH"]
    for no in new_objs:
        no.scale = (shelf_h, shelf_h, shelf_h)
        no.location = (x_sep, 0.0, shelf_z)

    def add_box(name, loc, dims, color):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        bo = bpy.context.active_object
        bo.name = name
        bo.scale = dims
        m = bpy.data.materials.new(f"M_{name}")
        m.use_nodes = True
        bs = m.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = (*color, 1.0)
        bs.inputs["Roughness"].default_value = 0.80
        bo.data.materials.append(m)

    add_box("ShelfPlank", (0.0, 0.05, shelf_z - 0.03), (3.00, 1.05, 0.06), (0.64, 0.62, 0.59))
    add_box("ShelfTop",   (0.0, 0.05, 1.82),           (3.00, 1.05, 0.06), (0.52, 0.50, 0.48))
    add_box("ShelfBack",  (0.0, 0.62, 1.12),           (3.00, 0.05, 1.50), (0.36, 0.36, 0.37))

    render_camera(scene, (0.0, -2.0, 0.95), (0.0, 0.0, 0.95), tmp / "bopis_cart.png", vfov_deg=75.0)

    # --- 3. Compose 2x5 Proof Sheet ---
    tile_w, tile_h = 460, 460
    pad_x, pad_y = 14, 14
    hdr_h = 74
    sub_h = 26
    left_m = 46

    W = left_m + 5 * tile_w + 6 * pad_x
    H = hdr_h + 2 * (sub_h + tile_h) + 3 * pad_y + 10
    sheet = Image.new("RGB", (W, H), (36, 36, 38))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    draw.rectangle([0, 0, W, hdr_h - 4], fill=(22, 34, 38))
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(82, 206, 178))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {COLLECTION}) — Neon Vendor Sculpt Proof Sheet "
        f"({new_tris:,} tris · -{red_pct:.1f}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(242, 248, 246), font=f_title,
    )
    draw.text(
        (20, 44),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(182, 218, 210), font=f_sub,
    )

    def load_fit(p: Path):
        return Image.open(p).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)

    panels = [
        ("Gallery Reference (tidebauble.jpg)",  load_fit(REF_IMG)),
        ("New Sculpt — Matched 3/4",            load_fit(tmp / "matched_3q.png")),
        ("New Sculpt — Front (-Y)",             load_fit(tmp / "front.png")),
        ("New Sculpt — Side/Back 3/4",          load_fit(tmp / "side_back.png")),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", load_fit(tmp / "bopis_cart.png")),
    ]

    def to_rec709_gray(im: Image.Image) -> Image.Image:
        arr = np.asarray(im, dtype=np.float32)
        luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
        g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
        return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

    for row_idx, (r_lbl, r_col) in enumerate([("COLOR", (82, 206, 178)), ("GRAYSCALE (Rec.709)", (130, 140, 144))]):
        ry = hdr_h + pad_y + row_idx * (sub_h + tile_h + pad_y)
        draw.rectangle([8, ry, 34, ry + sub_h + tile_h], fill=r_col)
        txt_img = Image.new("RGBA", (sub_h + tile_h, 24), (0, 0, 0, 0))
        td = ImageDraw.Draw(txt_img)
        td.text((sub_h + tile_h // 2 - 60, 4), r_lbl, fill=(18, 22, 24, 255), font=f_lbl)
        rot = txt_img.rotate(90, expand=True)
        sheet.paste(rot, (10, ry), rot)

    for col_idx, (title, im_col) in enumerate(panels):
        cx = left_m + pad_x + col_idx * (tile_w + pad_x)
        for row_idx, im in enumerate([im_col, to_rec709_gray(im_col)]):
            cy = hdr_h + pad_y + row_idx * (sub_h + tile_h + pad_y)
            draw.rectangle([cx, cy, cx + tile_w, cy + sub_h], fill=(52, 54, 58))
            lbl = title if row_idx == 0 else f"{title} [Luma]"
            draw.text((cx + 8, cy + 5), lbl, fill=(235, 240, 238), font=f_lbl)
            sheet.paste(im, (cx, cy + sub_h))
            if col_idx == 4:
                cap_y = cy + sub_h + tile_h - 28
                draw.rectangle([cx + 12, cap_y, cx + 226, cap_y + 22], fill=(22, 24, 26), outline=(82, 206, 178))
                draw.text((cx + 18, cap_y + 4), f"LEFT: collectibles ({ORIG_RAW_TRIS:,}t)", fill=(235, 240, 238), font=f_lbl)
                draw.rectangle([cx + 234, cap_y, cx + tile_w - 12, cap_y + 22], fill=(22, 24, 26), outline=(82, 206, 178))
                draw.text((cx + 240, cap_y + 4), f"RIGHT: New ({new_tris:,}t, -{red_pct:.1f}%)", fill=(160, 245, 226), font=f_lbl)

    sheet.save(PROOF_PATH)
    print(f"      Saved: {PROOF_PATH}")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building `{MODEL_ID}` ({DISPLAY_NAME}, Gallery #{GALLERY_NUM}, {COLLECTION})...")
    shells_summary = build_tidebauble_mesh()
    print(f"      Exported: {OUT_GLB} ({OUT_GLB.stat().st_size:,} bytes, {len(shells_summary)} shells)")

    print("[2/6] Running check-sculpt.mjs...")
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(OUT_GLB)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-sculpt.mjs exit={cs_res.returncode}")
    for line in cs_res.stdout.strip().splitlines():
        print(f"        {line}")

    print("[3/6] Running Astra's check-vendor-mesh.mjs...")
    vm_res = subprocess.run(
        ["node", str(VENDOR_MESH_JS), str(OUT_GLB)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-vendor-mesh.mjs exit={vm_res.returncode}: {vm_res.stdout.strip()}")

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
    pf_res = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(OUT_GLB), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False,
    )
    raw_out = pf_res.stdout
    pf_json = json.loads(raw_out[raw_out.index("{"):])
    PREFLIGHT_PATH.write_text(json.dumps(pf_json, indent=2) + "\n")
    print(f"      neon_preflight.py exit={pf_res.returncode}, all_passed={pf_json.get('all_passed')}")

    new_tris = int(pf_json["triangles"])
    red_pct = round(100.0 * (ORIG_RAW_TRIS - new_tris) / ORIG_RAW_TRIS, 2)

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "collection": COLLECTION,
        "source_scenery": "scenery/collectibles.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_json["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_json["raw_vertices"],
        "welded_1e5_vertices": pf_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_json["welded_topology"]["welded_shells"],
        "materials": pf_json["scene_counts"]["materials"],
        "material_names": [MATERIAL_NAME],
        "alpha_modes": pf_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": pf_json["extras"],
        "bbox_min_blender_xyz": pf_json["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_json["bbox_max_blender"],
        "dimensions_blender_xyz": pf_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_json["welded_topology"],
        "normals": pf_json["normals"],
        "self_intersections": pf_json["self_intersections"],
        "assemblies": pf_json["assemblies"],
        "uvs": pf_json["uvs"],
        "preflight_all_passed": pf_json["all_passed"],
        "preflight_checks": pf_json["checks"],
        "check_vendor_mesh": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip(),
        },
        "file_size_bytes": pf_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "comparison_vs_collectibles_glb": {
            "original_packed_triangles": ORIG_RAW_TRIS,
            "new_triangles": new_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": [0.7533, 1.0, 0.9018],
            "new_dims_blender_xyz_facing_neg_y": pf_json["dims_blender"],
        },
        "shells_summary": shells_summary,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering Color + Rec.709 Grayscale proof_sheet.png (including BOPIS Cart 2.0m vs collectibles.glb)...")
    render_proof_sheet(new_tris, red_pct)

    ok = (cs_res.returncode == 0) and (vm_res.returncode == 0) and bool(pf_json.get("all_passed"))
    if not ok:
        print(f"FAIL — cs={cs_res.returncode}, vm={vm_res.returncode}, pf_all_passed={pf_json.get('all_passed')}")
        sys.exit(1)
    print(f"DONE — {MODEL_ID} 100% PASS ({new_tris:,} tris, -{red_pct:.2f}% vs {ORIG_RAW_TRIS:,}t)!")


if __name__ == "__main__":
    main()
