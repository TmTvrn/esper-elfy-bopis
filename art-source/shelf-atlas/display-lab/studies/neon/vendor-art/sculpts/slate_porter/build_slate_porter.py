#!/usr/bin/env python3
"""
Deterministic Blender 5.3 low-poly OPAQUE PBR sculpt builder for `slate_porter`
(Batten Squall — Gallery Source #60, Quarry, `scenery/station.glb`).

Zero image generation: procedurally builds clean, watertight, outward-wound
3D geometry + 4x1024x1024 PBR textures (albedo, ORM, normal, emissive) with
>= 6px UV gutter dilation, exports normalized GLB (`Z_min == 0.0`,
`max_extent == 1.0`, facing `-Y` Blender / `+Z` glTF, 1 OPAQUE material
`M_SlatePorter`), validates with `check-sculpt.mjs`, `neon_preflight.py`,
and Astra's `check-vendor-mesh.mjs`, and renders a Cycles CPU Khronos PBR
Neutral `#808080` studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m).
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
MODEL_ID = "slate_porter"
DISPLAY_NAME = "Batten Squall"
GALLERY_NUM = 60
COLLECTION = "Quarry"
MATERIAL_NAME = "M_SlatePorter"
STUDY_ID = "neon-vendor-sculpts"
ORIG_RAW_TRIS = 3262

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
OUT_GLB = SCRIPT_DIR / f"{MODEL_ID}.glb"
TEX_DIR = SCRIPT_DIR / "textures"
PROOF_PATH = SCRIPT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = SCRIPT_DIR / "preflight.json"
METRICS_PATH = SCRIPT_DIR / "metrics.json"

REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/slate_porter.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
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
    n_seg: int = 8,
    n_rings: int = 3,
    rot_mat: np.ndarray = None,
    flat_bottom_z: float = None,
    bevel_sq: float = 0.0,
    seed: int = 0,
    params: dict = None,
) -> ShellRecord:
    """Watertight ellipsoid or superellipsoid stone/knuckle/eye shell."""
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
            cx = math.cos(lon)
            sy = math.sin(lon)
            if bevel_sq > 0.0:
                p_exp = 1.0 - 0.55 * bevel_sq
                cx = math.copysign(abs(cx) ** p_exp, cx)
                sy = math.copysign(abs(sy) ** p_exp, sy)
            local = np.array([rx * clat * cx, ry * clat * sy, rz * slat], dtype=np.float64)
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


def build_swept_profile(
    name: str,
    role: str,
    pts: np.ndarray,
    ra: np.ndarray,
    rb: np.ndarray,
    n_seg: int = 8,
    up_hint=np.array([0.0, 0.0, 1.0]),
    cap_ext: float = 0.010,
    shape: str = "round",
    flat_bottom_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Swept watertight prism/tube using parallel transport frames (zero twist!)."""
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

    # Parallel-transport orthonormal frame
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
            ang = 2.0 * math.pi * (si / n_seg) + (math.pi / n_seg if shape == "square_bevel" else 0.0)
            ca, sa = math.cos(ang), math.sin(ang)
            if shape == "square_bevel":
                ca = math.copysign(abs(ca) ** 0.58, ca)
                sa = math.copysign(abs(sa) ** 0.58, sa)
            elif shape == "oct_slab":
                ca = math.copysign(abs(ca) ** 0.35, ca)
                sa = math.copysign(abs(sa) ** 0.35, sa)
            p = pts[i] + (ra[i] * ca) * u_v + (rb[i] * sa) * v_v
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


def build_beveled_box(
    name: str,
    role: str,
    center: np.ndarray,
    hx: float,
    hy: float,
    hz: float,
    bevel: float = 0.012,
    rot_mat: np.ndarray = None,
    flat_bottom_z: float = None,
    params: dict = None,
) -> ShellRecord:
    """Clean watertight chamfered rectangular slate slab / stone block (8-seg chamfered cross section, 4 rings)."""
    R = np.eye(3) if rot_mat is None else np.asarray(rot_mat, dtype=np.float64)
    c = np.asarray(center, dtype=np.float64)
    bx = min(bevel, hx * 0.28)
    by = min(bevel, hy * 0.28)
    bz = min(bevel, hz * 0.28)

    # 8-point chamfered rectangle in XY
    def rect_ring(sx, sy, z_val):
        ix = max(sx - bx, sx * 0.5)
        iy = max(sy - by, sy * 0.5)
        pts_2d = [
            (+sx, +iy), (+ix, +sy),
            (-ix, +sy), (-sx, +iy),
            (-sx, -iy), (-ix, -sy),
            (+ix, -sy), (+sx, -iy),
        ]
        out = []
        for x, y in pts_2d:
            p = c + R @ np.array([x, y, z_val], dtype=np.float64)
            if flat_bottom_z is not None and p[2] < flat_bottom_z:
                p[2] = flat_bottom_z
            out.append(p)
        return np.asarray(out, dtype=np.float64)

    rings = [
        rect_ring(hx - bx * 0.65, hy - by * 0.65, -hz),
        rect_ring(hx, hy, -hz + bz),
        rect_ring(hx, hy, +hz - bz),
        rect_ring(hx - bx * 0.65, hy - by * 0.65, +hz),
    ]
    bot_pt = c + R @ np.array([0.0, 0.0, -hz], dtype=np.float64)
    top_pt = c + R @ np.array([0.0, 0.0, +hz], dtype=np.float64)
    if flat_bottom_z is not None and bot_pt[2] < flat_bottom_z:
        bot_pt[2] = flat_bottom_z
    return build_grid_uv_shell(name, role, rings, bot_pt, top_pt, params=params)


def build_hex_crystal_tile(
    name: str,
    role: str,
    center: np.ndarray,
    normal_dir: np.ndarray,
    up_hint: np.ndarray,
    radius: float,
    thickness: float,
    aspect_x: float = 1.0,
    aspect_y: float = 1.0,
    angle_offset: float = 0.0,
    params: dict = None,
) -> ShellRecord:
    """Watertight beveled hexagonal crystalline shield tile with clean bright emissive perimeter."""
    R = basis_from_forward(normal_dir, up_hint=up_hint)
    c = np.asarray(center, dtype=np.float64)
    hz = thickness * 0.5
    bev = min(radius * 0.14, thickness * 0.35)

    def hex_ring(r_scale: float, z_val: float):
        pts = []
        for k in range(6):
            th = angle_offset + 2.0 * math.pi * (k / 6.0)
            lx = radius * r_scale * aspect_x * math.cos(th)
            ly = radius * r_scale * aspect_y * math.sin(th)
            pts.append(c + R @ np.array([lx, ly, z_val], dtype=np.float64))
        return np.asarray(pts, dtype=np.float64)

    # 3 rings: back face inset -> outer sharp hex rim -> front face inset (crisp glowing bevel + flat crystal face!)
    rings = [
        hex_ring(0.86, -hz),
        hex_ring(1.00, 0.0),
        hex_ring(0.86, +hz),
    ]
    bot_pt = c + R @ np.array([0.0, 0.0, -hz - 0.0008], dtype=np.float64)
    top_pt = c + R @ np.array([0.0, 0.0, +hz + 0.0008], dtype=np.float64)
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
# Full Batten Squall (`slate_porter`) Assembly Builder
# ---------------------------------------------------------------------------
def build_slate_porter_shells():
    shells: list[ShellRecord] = []

    # Facing -Y Blender (+Z glTF), grounded cleanly on Z = 0.000!
    # Right side of character = -X (facing viewer in Matched 3/4 view matching slate_porter.jpg!)
    # Left side of character = +X. Rear slate stack at +Y, glowing hex crescent shield at -Y!

    # 1. FOUR-LEGGED QUARRY-STONE BENCH BODY & UPPER TORSO CORE
    shells.append(build_beveled_box(
        "body_bench", "quarry_stone",
        center=np.array([0.0, +0.165, 0.405]),
        hx=0.168, hy=0.228, hz=0.068, bevel=0.018,
        params={"seed": 10},
    ))
    shells.append(build_beveled_box(
        "chest_core", "quarry_stone",
        center=np.array([0.0, -0.045, 0.495]),
        hx=0.155, hy=0.125, hz=0.145, bevel=0.032,
        params={"seed": 11},
    ))

    # 4 STURDY QUARRY-STONE PILLAR LEGS + CHUNKY 3-TOED PAWS FLAT-GROUNDED ON Z = 0.000!
    leg_defs = [
        # (tag, hip_xy, foot_xy)
        ("FR", (-0.128, -0.055), (-0.142, -0.088)),
        ("FL", (+0.128, -0.055), (+0.142, -0.088)),
        ("BR", (-0.128, +0.320), (-0.140, +0.335)),
        ("BL", (+0.128, +0.320), (+0.140, +0.335)),
    ]
    for l_idx, (ltag, (hx, hy), (fx, fy)) in enumerate(leg_defs):
        leg_pts = np.array([
            [hx, hy, 0.415],
            [0.5 * (hx + fx), 0.5 * (hy + fy), 0.220],
            [fx, fy, 0.042],
        ], dtype=np.float64)
        shells.append(build_swept_profile(
            f"leg_{ltag}", "quarry_stone", leg_pts,
            np.array([0.058, 0.054, 0.062]), np.array([0.062, 0.058, 0.066]),
            n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.014, shape="square_bevel",
            params={"seed": 20 + l_idx},
        ))
        # Flat-grounded blocky stone paw pad (Z_min == 0.0)
        shells.append(build_beveled_box(
            f"paw_{ltag}", "quarry_stone",
            center=np.array([fx, fy - 0.018, 0.042]),
            hx=0.068, hy=0.084, hz=0.042, bevel=0.014, flat_bottom_z=0.0,
            params={"seed": 30 + l_idx},
        ))
        # 3 sculpted blocky stone toes along front edge (-Y) of each paw, flat on Z = 0.0!
        for t_idx, tx_off in enumerate([-0.042, 0.0, +0.042]):
            shells.append(build_ellipsoid(
                f"toe_{ltag}_{t_idx}", "quarry_stone",
                center=np.array([fx + tx_off, fy - 0.095, 0.026]),
                rx=0.022, ry=0.032, rz=0.028, n_seg=5, n_rings=2,
                bevel_sq=0.45, flat_bottom_z=0.0, seed=40 + l_idx * 3 + t_idx,
            ))

    # 2. STACK OF 4 DARK CHARCOAL SLATE SLABS + 2 BRAIDED HEMP ROPE STRAPS ON BACK!
    for s_idx in range(4):
        z_slab = 0.488 + s_idx * 0.044
        # Slight natural hand-stacked offset
        y_jit = (s_idx % 2 - 0.5) * 0.008
        shells.append(build_beveled_box(
            f"slate_slab_{s_idx}", "dark_slate",
            center=np.array([0.0, +0.215 + y_jit, z_slab]),
            hx=0.186, hy=0.172, hz=0.020, bevel=0.006,
            params={"seed": 60 + s_idx},
        ))

    # 2 braided hemp ropes strapping the 4 slate slabs tightly onto body_bench!
    # Built as 3 clean straight/gently-curved segments per strap (top + right flank + left flank) -> 0 tight-bend self-crossings!
    for r_idx, ry in enumerate([+0.135, +0.295]):
        # Top strap spanning across top slab (z = 0.652)
        shells.append(build_swept_profile(
            f"rope_top_{r_idx}", "hemp_rope",
            np.array([[-0.194, ry, 0.646], [0.0, ry, 0.658], [+0.194, ry, 0.646]]),
            np.array([0.015, 0.015, 0.015]), np.array([0.014, 0.014, 0.014]),
            n_seg=6, up_hint=np.array([0.0, 1.0, 0.0]), cap_ext=0.008,
            params={"seed": 70 + r_idx},
        ))
        # Left & right vertical flank ropes anchoring into side knots on body_bench
        for side, stag in [(-1.0, "R"), (+1.0, "L")]:
            shells.append(build_swept_profile(
                f"rope_side_{r_idx}_{stag}", "hemp_rope",
                np.array([[side * 0.192, ry, 0.650], [side * 0.194, ry, 0.545], [side * 0.174, ry, 0.435]]),
                np.array([0.014, 0.014, 0.014]), np.array([0.014, 0.014, 0.014]),
                n_seg=6, up_hint=np.array([0.0, 1.0, 0.0]), cap_ext=0.008,
                params={"seed": 75 + r_idx * 2 + (0 if side < 0 else 1)},
            ))
            shells.append(build_ellipsoid(
                f"rope_knot_{r_idx}_{stag}", "hemp_rope",
                center=np.array([side * 0.172, ry, 0.432]),
                rx=0.024, ry=0.024, rz=0.026, n_seg=6, n_rings=2,
                seed=80 + r_idx * 2 + (0 if side < 0 else 1),
            ))

    # 3. DRAPED WEATHERED BROWN LEATHER PONCHO / CLOAK OVER SHOULDERS & FRONT TORSO
    # High folded shoulder cowl collar framing the blocky stone head
    shells.append(build_swept_profile(
        "cloak_collar", "leather_cloak",
        np.array([
            [-0.175, +0.025, 0.565],
            [-0.125, +0.088, 0.642],
            [ 0.000, +0.102, 0.665],
            [+0.125, +0.088, 0.642],
            [+0.175, +0.025, 0.565],
        ]),
        np.array([0.044, 0.054, 0.056, 0.054, 0.044]),
        np.array([0.036, 0.042, 0.044, 0.042, 0.036]),
        n_seg=7, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.012,
        params={"seed": 90},
    ))
    # 4 sweeping cascading leather poncho drapes over the flanks & shoulders (rich folded silhouette!)
    drape_specs = [
        # (name, pts, ra, rb)
        ("cloak_drape_R_front",
         np.array([[-0.135, -0.020, 0.618], [-0.188, -0.055, 0.445], [-0.215, -0.048, 0.245]]),
         np.array([0.046, 0.078, 0.092]), np.array([0.030, 0.034, 0.024])),
        ("cloak_drape_R_rear",
         np.array([[-0.128, +0.060, 0.612], [-0.192, +0.072, 0.448], [-0.228, +0.082, 0.258]]),
         np.array([0.048, 0.082, 0.098]), np.array([0.030, 0.034, 0.024])),
        ("cloak_drape_L_front",
         np.array([[+0.135, -0.020, 0.618], [+0.188, -0.055, 0.445], [+0.215, -0.048, 0.245]]),
         np.array([0.046, 0.078, 0.092]), np.array([0.030, 0.034, 0.024])),
        ("cloak_drape_L_rear",
         np.array([[+0.128, +0.060, 0.612], [+0.192, +0.072, 0.448], [+0.228, +0.082, 0.258]]),
         np.array([0.048, 0.082, 0.098]), np.array([0.030, 0.034, 0.024])),
        ("cloak_bib_front",
         np.array([[0.0, -0.108, 0.560], [0.0, -0.155, 0.420], [0.0, -0.165, 0.260]]),
         np.array([0.115, 0.132, 0.118]), np.array([0.028, 0.030, 0.022])),
    ]
    for d_idx, (dname, dpts, dra, drb) in enumerate(drape_specs):
        up_h = np.array([0.0, 1.0, 0.0]) if "R_" in dname or "L_" in dname else np.array([1.0, 0.0, 0.0])
        shells.append(build_swept_profile(
            dname, "leather_cloak", dpts, dra, drb,
            n_seg=6, up_hint=up_h, cap_ext=0.010, shape="square_bevel",
            params={"seed": 95 + d_idx},
        ))

    # 4. CARVED CHUNKY STONE BLOCK HEAD + DEEP VISOR SLIT + TWIN GLOWING AMBER EYES!
    # Tilted very slightly forward/down with focused craftsperson intensity
    tilt_h = math.radians(6.0)
    R_head = np.array([
        [1.0, 0.0, 0.0],
        [0.0, math.cos(tilt_h), -math.sin(tilt_h)],
        [0.0, math.sin(tilt_h),  math.cos(tilt_h)],
    ], dtype=np.float64)
    head_c = np.array([0.0, -0.155, 0.635], dtype=np.float64)
    shells.append(build_beveled_box(
        "head_block", "quarry_stone",
        center=head_c, hx=0.098, hy=0.094, hz=0.088, bevel=0.016, rot_mat=R_head,
        params={"seed": 110, "head_mouth": True},
    ))
    # Deep dark rectangular visor slit inset across front face (-Y) of stone head
    shells.append(build_beveled_box(
        "visor_slit", "visor_cavity",
        center=head_c + R_head @ np.array([0.0, -0.088, +0.016]),
        hx=0.076, hy=0.018, hz=0.024, bevel=0.004, rot_mat=R_head,
        params={"seed": 111},
    ))
    # Twin blazing molten-amber round eyes inside the dark visor slit!
    for side, etag in [(-1.0, "R"), (+1.0, "L")]:
        eye_c = head_c + R_head @ np.array([side * 0.036, -0.098, +0.016])
        shells.append(build_ellipsoid(
            f"eye_{etag}", "amber_eye", eye_c,
            rx=0.017, ry=0.014, rz=0.017, n_seg=7, n_rings=3,
            rot_mat=R_head, seed=115 + (0 if side < 0 else 1),
        ))

    # 5. EXPRESSIVE STONE ARMS + WRAPPED LEATHER WRIST BRACERS + HANDS + IRON L-BATTEN TOOL!
    # 5a. RIGHT ARM (-X, lower front arm pressing open 5-fingered stone palm into the glowing hex shield!)
    p_sh_R = np.array([-0.148, -0.055, 0.495])
    p_el_R = np.array([-0.188, -0.185, 0.405])
    p_wr_R = np.array([-0.112, -0.398, 0.502])
    shells.append(build_swept_profile(
        "arm_R_upper", "quarry_stone",
        np.array([p_sh_R, 0.5 * (p_sh_R + p_el_R), p_el_R]),
        np.array([0.056, 0.052, 0.052]), np.array([0.056, 0.052, 0.052]),
        n_seg=7, cap_ext=0.014, params={"seed": 120},
    ))
    shells.append(build_ellipsoid(
        "elbow_R", "quarry_stone", p_el_R,
        rx=0.056, ry=0.056, rz=0.054, n_seg=7, n_rings=2, seed=119,
    ))
    shells.append(build_swept_profile(
        "arm_R_fore", "quarry_stone",
        np.array([p_el_R, 0.5 * (p_el_R + p_wr_R), p_wr_R]),
        np.array([0.052, 0.048, 0.046]), np.array([0.052, 0.048, 0.046]),
        n_seg=7, cap_ext=0.022, params={"seed": 121},
    ))
    # Ribbed brown leather wrist wrap on lower right forearm
    wR_0 = p_el_R * 0.52 + p_wr_R * 0.48
    wR_1 = p_el_R * 0.08 + p_wr_R * 0.92
    shells.append(build_swept_profile(
        "wrist_wrap_R", "leather_wrap",
        np.array([wR_0, 0.5 * (wR_0 + wR_1), wR_1]),
        np.array([0.056, 0.058, 0.055]), np.array([0.056, 0.058, 0.055]),
        n_seg=8, cap_ext=0.006, params={"seed": 122},
    ))
    # Open upright stone palm anchored solidly onto arm_R_fore wrist AND pressed flush into hex_tile_2!
    palm_c = np.array([-0.100, -0.435, 0.532])
    R_palm = basis_from_forward(np.array([0.14, -0.96, 0.22]), up_hint=np.array([0.0, 0.0, 1.0]))
    shells.append(build_beveled_box(
        "hand_R_palm", "quarry_stone", palm_c,
        hx=0.056, hy=0.056, hz=0.024, bevel=0.008, rot_mat=R_palm,
        params={"seed": 123},
    ))
    # 4 upright fingers + thumb splayed cleanly along the inner shield surface!
    for f_idx, (fx_off, f_len) in enumerate([(-0.038, 0.070), (-0.013, 0.084), (+0.013, 0.082), (+0.038, 0.068)]):
        fb = palm_c + R_palm @ np.array([fx_off, +0.040, 0.0])
        ft = palm_c + R_palm @ np.array([fx_off * 1.06, +0.040 + f_len, 0.006])
        shells.append(build_swept_profile(
            f"finger_R_{f_idx}", "quarry_stone",
            np.array([fb, ft]),
            np.array([0.013, 0.010]), np.array([0.013, 0.010]),
            n_seg=5, cap_ext=0.006, params={"seed": 125 + f_idx},
        ))
    # Thumb
    tb = palm_c + R_palm @ np.array([-0.046, +0.006, 0.0])
    tt = palm_c + R_palm @ np.array([-0.084, +0.050, -0.002])
    shells.append(build_swept_profile(
        "thumb_R", "quarry_stone",
        np.array([tb, tt]),
        np.array([0.014, 0.011]), np.array([0.014, 0.011]),
        n_seg=5, cap_ext=0.006, params={"seed": 129},
    ))

    # 5b. LEFT ARM (+X / upper shoulder, raised HIGH overhead holding the dark forged-iron L-batten tool!)
    p_sh_L = np.array([+0.095, +0.035, 0.615])
    p_el_L = np.array([+0.035, +0.062, 0.862])
    p_wr_L = np.array([-0.048, -0.148, 0.870])
    shells.append(build_swept_profile(
        "arm_L_upper", "quarry_stone",
        np.array([p_sh_L, 0.5 * (p_sh_L + p_el_L), p_el_L]),
        np.array([0.054, 0.052, 0.054]), np.array([0.054, 0.052, 0.054]),
        n_seg=7, cap_ext=0.016, params={"seed": 130},
    ))
    shells.append(build_ellipsoid(
        "elbow_L", "quarry_stone", p_el_L,
        rx=0.058, ry=0.058, rz=0.056, n_seg=7, n_rings=2, seed=129,
    ))
    shells.append(build_swept_profile(
        "arm_L_fore", "quarry_stone",
        np.array([p_el_L, 0.5 * (p_el_L + p_wr_L), p_wr_L]),
        np.array([0.054, 0.052, 0.048]), np.array([0.054, 0.052, 0.048]),
        n_seg=7, cap_ext=0.016, params={"seed": 131},
    ))
    # Ribbed brown leather wrist wrap on raised upper forearm
    wL_0 = p_el_L * 0.62 + p_wr_L * 0.38
    wL_1 = p_el_L * 0.18 + p_wr_L * 0.82
    shells.append(build_swept_profile(
        "wrist_wrap_L", "leather_wrap",
        np.array([wL_0, 0.5 * (wL_0 + wL_1), wL_1]),
        np.array([0.060, 0.062, 0.058]), np.array([0.060, 0.062, 0.058]),
        n_seg=8, cap_ext=0.006, params={"seed": 132},
    ))
    # Clenched stone fist gripping the forged-iron L-batten handle
    fist_c = np.array([-0.062, -0.185, 0.852])
    shells.append(build_beveled_box(
        "hand_L_fist", "quarry_stone", fist_c,
        hx=0.054, hy=0.058, hz=0.048, bevel=0.014,
        params={"seed": 133},
    ))

    # 5c. DARK FORGED-IRON L-SHAPED BATTEN / HOOK TOOL (held in raised fist -> hooks top edge of hex shield!)
    shells.append(build_swept_profile(
        "tool_handle", "iron_tool",
        np.array([[-0.055, -0.055, 0.832], [-0.060, -0.185, 0.828], [-0.065, -0.335, 0.805]]),
        np.array([0.016, 0.016, 0.015]), np.array([0.018, 0.018, 0.017]),
        n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.008, shape="square_bevel",
        params={"seed": 140},
    ))
    # Upward-angled iron adze/batten head hooked right onto the top hex crystal tile!
    shells.append(build_swept_profile(
        "tool_hook", "iron_tool",
        np.array([[-0.065, -0.330, 0.794], [-0.065, -0.322, 0.882]]),
        np.array([0.020, 0.015]), np.array([0.022, 0.016]),
        n_seg=6, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.008, shape="square_bevel",
        params={"seed": 141},
    ))

    # 6. HERO GLOWING CYAN-TURQUOISE HEXAGONAL CRYSTAL CRESCENT SHIELD!
    # Sweeping C-shaped curved barrier in front (-Y) of the porter (z = 0.14 .. 0.96),
    # arranged as a crisp overlapping 2-row honeycomb crescent of 9 beveled hexagonal prism tiles!
    # Every tile overlaps its neighbors along glowing beveled edges AND locks into hand_R_palm + tool_hook!
    shield_center = np.array([-0.032, -0.168, 0.542], dtype=np.float64)
    R_arc = 0.342

    hex_specs = [
        # (theta_deg along C-arc from bottom -68 to top +60, x_offset, radius, aspect_x, aspect_y)
        (-68.0, -0.105, 0.124, 1.06, 1.00),  # 0: wide flared bottom-right hero hex
        (-36.0, -0.092, 0.124, 1.04, 1.00),  # 1: lower-mid right hex
        ( -4.0, -0.084, 0.124, 1.04, 1.00),  # 2: mid-right hex (pressed flush by hand_R_palm!)
        (+28.0, -0.072, 0.118, 1.02, 1.00),  # 3: upper-mid right hex
        (+60.0, -0.052, 0.112, 0.98, 1.02),  # 4: top-peak crescent tip hex (hooked by tool_hook!)

        (-52.0, +0.068, 0.120, 1.04, 1.00),  # 5: bottom-left staggered hex
        (-20.0, +0.074, 0.122, 1.04, 1.00),  # 6: lower-mid left hex
        (+12.0, +0.072, 0.120, 1.04, 1.00),  # 7: mid-left hex
        (+44.0, +0.060, 0.112, 1.00, 1.00),  # 8: upper-left hex
    ]
    for h_idx, (th_deg, x_off, rad, ax_s, ay_s) in enumerate(hex_specs):
        th = math.radians(th_deg)
        bowl_y = 0.042 * ((x_off / 0.10) ** 2)
        pos = np.array([
            shield_center[0] + x_off,
            shield_center[1] - R_arc * math.cos(th) + bowl_y,
            shield_center[2] + R_arc * math.sin(th),
        ], dtype=np.float64)
        n_dir = np.array([
            x_off * 1.35,
            -math.cos(th),
            math.sin(th),
        ], dtype=np.float64)
        n_dir /= np.linalg.norm(n_dir)
        tang_arc = np.array([0.0, math.sin(th), math.cos(th)], dtype=np.float64)
        shells.append(build_hex_crystal_tile(
            f"hex_tile_{h_idx}", "hex_crystal",
            center=pos, normal_dir=n_dir, up_hint=tang_arc,
            radius=rad, thickness=0.032, aspect_x=ax_s, aspect_y=ay_s,
            angle_offset=math.pi / 6.0,
            params={"seed": 200 + h_idx * 7},
        ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "body_bench":          (0.24, 0.18),
        "chest_core":          (0.20, 0.16),
        "head_block":          (0.24, 0.18),
        "cloak_collar":        (0.20, 0.10),
        "cloak_bib_front":     (0.18, 0.14),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "hex_crystal":
            w, h = (0.19, 0.14)
        elif sh.role == "dark_slate":
            w, h = (0.18, 0.11)
        elif sh.role == "leather_cloak":
            w, h = (0.17, 0.13)
        elif sh.role == "leather_wrap":
            w, h = (0.13, 0.09)
        elif sh.name.startswith("leg_") or sh.name.startswith("arm_"):
            w, h = (0.13, 0.10)
        elif sh.name.startswith("paw_") or sh.name.startswith("hand_"):
            w, h = (0.12, 0.09)
        elif sh.role == "hemp_rope":
            w, h = (0.10, 0.065)
        elif sh.role == "iron_tool":
            w, h = (0.12, 0.075)
        elif sh.role in ("amber_eye", "visor_cavity"):
            w, h = (0.09, 0.07)
        else:
            w, h = (0.075, 0.060)
        items.append((idx, w, h))

    # Pad = 0.009 (~9.2px at 1024) + 4px bleed per side -> >= 6px clean dilation & 0 seam bleed!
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
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    return np.stack([nx * inv * 0.5 + 0.5, ny * inv * 0.5 + 0.5, nz * inv * 0.5 + 0.5], axis=-1)


def fbm_2d(u: np.ndarray, v: np.ndarray, seed: int, freq_u: float = 8.0, freq_v: float = 8.0):
    s = seed * 1.73
    a = np.sin(u * freq_u + s + 0.9 * np.cos(v * freq_v * 0.8 + s * 0.4))
    b = np.cos(u * freq_u * 2.1 - v * freq_v * 1.7 + s * 1.3)
    c = np.sin(u * freq_u * 4.3 + v * freq_v * 3.9 - s * 0.7)
    val = 0.5 + 0.28 * a + 0.14 * b + 0.08 * c
    crack_src = np.abs(np.sin(u * freq_u * 1.4 + v * freq_v * 0.9 + 1.1 * b + s))
    crack = np.clip((0.10 - crack_src) / 0.10, 0.0, 1.0)
    return np.clip(val, 0.0, 1.0), crack


def synthesize_pbr_textures(shells: list[ShellRecord]):
    albedo = np.full((TEX_SIZE, TEX_SIZE, 3), 0.34, dtype=np.float32)
    ao = np.ones((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    rough = np.full((TEX_SIZE, TEX_SIZE), 0.85, dtype=np.float32)
    metal = np.zeros((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    normal = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    normal[:, :, 0] = 0.5
    normal[:, :, 1] = 0.5
    normal[:, :, 2] = 1.0
    emissive = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)

    # 4px dilation bleed per side (8px total inside 9.2px gutter -> zero cross-material seam bleed!)
    bleed = 4
    for sh in shells:
        u0, v0, u1, v1 = sh.rect
        px0 = max(0, int(math.floor(u0 * TEX_SIZE)) - bleed)
        px1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + bleed)
        py0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - bleed)
        py1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + bleed)

        h_px = py1 - py0
        w_px = px1 - px0
        if h_px <= 0 or w_px <= 0:
            continue

        xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / TEX_SIZE
        ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / TEX_SIZE
        uu, vv = np.meshgrid(xs, ys)
        lu = np.clip((uu - u0) / max(u1 - u0, 1e-6), 0.0, 1.0)
        lv = np.clip((vv - v0) / max(v1 - v0, 1e-6), 0.0, 1.0)
        lv_w = np.clip((lv - 0.16) / 0.83, 0.0, 1.0)
        seed = int(sh.params.get("seed", 1))

        if sh.role == "quarry_stone":
            # Weathered cool sage-grey-green quarry stone with warm ochre moss specks & carved cracks!
            g, ck = fbm_2d(lu, lv_w, seed, freq_u=14.0, freq_v=14.0)
            g2, _ = fbm_2d(lu, lv_w, seed + 50, freq_u=28.0, freq_v=26.0)
            c_dark = np.array([0.23, 0.27, 0.25], dtype=np.float32)
            c_mid  = np.array([0.42, 0.48, 0.44], dtype=np.float32)
            c_hi   = np.array([0.56, 0.60, 0.54], dtype=np.float32)
            c_moss = np.array([0.46, 0.42, 0.31], dtype=np.float32)
            c_ck   = np.array([0.11, 0.13, 0.12], dtype=np.float32)

            t = np.clip(0.2 + 0.7 * g + 0.15 * g2, 0.0, 1.0)[:, :, None]
            col = c_dark * (1.0 - t) + c_mid * t
            hi = np.clip((g2 - 0.60) / 0.40, 0.0, 1.0)[:, :, None] * 0.45
            col = col * (1.0 - hi) + c_hi * hi
            # Subtle warm quarry dust/ochre weathering blotches
            dust = np.clip((np.sin(lu * 11.0 + seed) * np.cos(lv_w * 9.0 - seed) - 0.25) / 0.55, 0.0, 1.0)[:, :, None] * 0.32
            col = col * (1.0 - dust) + c_moss * dust

            # Carved horizontal mouth notch on stone head_block
            if sh.params.get("head_mouth"):
                mouth = np.exp(-((lv_w - 0.34) / 0.032) ** 2) * np.clip(1.0 - np.abs(lu - 0.50) * 2.5, 0.0, 1.0)
                ck = np.maximum(ck, mouth * 0.95)

            col = col * (1.0 - 0.78 * ck[:, :, None]) + c_ck * (0.78 * ck[:, :, None])
            H = np.clip(0.55 + 0.22 * g + 0.15 * g2 - 0.50 * ck, 0.0, 1.0)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(0.92 - 0.55 * ck + 0.06 * g, 0.30, 1.0)
            rough[py0:py1, px0:px1] = np.clip(0.84 + 0.10 * ck - 0.06 * g2, 0.74, 0.96)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=4.2)

        elif sh.role == "dark_slate":
            # Heavy dark charcoal-brown layered quarry slate slabs with pale chalky beveled edges!
            g, ck = fbm_2d(lu, lv_w, seed, freq_u=16.0, freq_v=22.0)
            c_deep = np.array([0.13, 0.11, 0.10], dtype=np.float32)
            c_mid  = np.array([0.24, 0.21, 0.19], dtype=np.float32)
            c_edge = np.array([0.39, 0.35, 0.31], dtype=np.float32)

            col = c_deep * (1.0 - g[:, :, None]) + c_mid * g[:, :, None]
            # Chipped lighter wear along slab bevel rims (lv_w near 0.25 or 0.75)
            rim = np.exp(-((lv_w - 0.28) / 0.08) ** 2) + np.exp(-((lv_w - 0.72) / 0.08) ** 2)
            rim = np.clip(rim * 0.55, 0.0, 0.65)[:, :, None]
            col = col * (1.0 - rim) + c_edge * rim
            col *= (1.0 - 0.45 * ck[:, :, None])

            H = np.clip(0.55 + 0.20 * g - 0.35 * ck, 0.0, 1.0)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(0.90 - 0.40 * ck, 0.40, 1.0)
            rough[py0:py1, px0:px1] = np.clip(0.68 + 0.16 * (1.0 - g), 0.56, 0.88)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=3.4)

        elif sh.role == "hemp_rope":
            # Twisting braided warm tan hemp rope!
            twist = 0.5 + 0.5 * np.sin((lu * 18.0 + lv_w * 42.0) * math.pi + seed)
            fiber = 0.5 + 0.5 * np.sin(lu * 55.0 - lv_w * 20.0)
            c_lo = np.array([0.34, 0.24, 0.13], dtype=np.float32)
            c_hi = np.array([0.66, 0.52, 0.33], dtype=np.float32)
            t = np.clip(0.15 + 0.75 * twist + 0.10 * fiber, 0.0, 1.0)[:, :, None]
            col = c_lo * (1.0 - t) + c_hi * t
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.62 + 0.38 * twist
            rough[py0:py1, px0:px1] = 0.90
            normal[py0:py1, px0:px1] = height_to_normal(twist * 0.75 + fiber * 0.25, strength=4.8)

        elif sh.role in ("leather_cloak", "leather_wrap"):
            # Rich weathered dark-saddle brown leather poncho & ribbed wrist wraps!
            g, ck = fbm_2d(lu, lv_w, seed, freq_u=12.0, freq_v=14.0)
            c_dark = np.array([0.16, 0.075, 0.032], dtype=np.float32)
            c_mid  = np.array([0.35, 0.175, 0.075], dtype=np.float32)
            c_worn = np.array([0.52, 0.30, 0.14], dtype=np.float32)

            if sh.role == "leather_wrap":
                # Horizontal wrapped leather strap ribs around forearm!
                bands = 0.5 + 0.5 * np.sin(lv_w * 34.0 + seed)
                groove = np.clip((0.18 - bands) / 0.18, 0.0, 1.0)
                t = np.clip(0.25 + 0.55 * bands + 0.20 * g, 0.0, 1.0)[:, :, None]
                col = c_dark * (1.0 - t) + c_mid * t
                col *= (1.0 - 0.55 * groove[:, :, None])
                H = np.clip(0.55 + 0.30 * bands - 0.40 * groove, 0.0, 1.0)
            else:
                # Cascading creased weathered cloak leather folds + warm burnished fold highlights
                fold = 0.5 + 0.5 * np.sin(lu * 18.0 + 1.2 * np.cos(lv_w * 7.0) + seed)
                t = np.clip(0.18 + 0.62 * fold + 0.20 * g, 0.0, 1.0)[:, :, None]
                col = c_dark * (1.0 - t) + c_mid * t
                hi = np.clip((fold - 0.65) / 0.35, 0.0, 1.0)[:, :, None] * 0.45
                col = col * (1.0 - hi) + c_worn * hi
                col *= (1.0 - 0.35 * ck[:, :, None])
                H = np.clip(0.50 + 0.28 * fold + 0.16 * g - 0.25 * ck, 0.0, 1.0)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(0.88 - 0.30 * (1.0 - H), 0.38, 1.0)
            rough[py0:py1, px0:px1] = np.clip(0.58 + 0.22 * (1.0 - g), 0.48, 0.84)
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=3.8)

        elif sh.role == "iron_tool":
            # Dark hammered forged iron L-batten hammer/adze with metallic edge gleam!
            g, ck = fbm_2d(lu, lv_w, seed, freq_u=18.0, freq_v=18.0)
            c_iron = np.array([0.21, 0.19, 0.18], dtype=np.float32)
            c_glnt = np.array([0.46, 0.43, 0.40], dtype=np.float32)
            col = c_iron * (1.0 - 0.45 * g[:, :, None]) + c_glnt * (0.45 * g[:, :, None])
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.88
            rough[py0:py1, px0:px1] = np.clip(0.36 + 0.18 * (1.0 - g), 0.28, 0.56)
            metal[py0:py1, px0:px1] = 0.86
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.25 * g - 0.20 * ck, strength=2.6)

        elif sh.role == "visor_cavity":
            # Deep obsidian shadow inside the rectangular eye visor slit
            albedo[py0:py1, px0:px1] = np.array([0.05, 0.04, 0.035], dtype=np.float32)
            ao[py0:py1, px0:px1] = 0.18
            rough[py0:py1, px0:px1] = 0.96

        elif sh.role == "amber_eye":
            # Blazing glowing amber-orange furnace eyes shining inside dark visor slit!
            dx_c = (lu - 0.76) / 0.20
            dy_c = (lv - 0.075) / 0.060
            r_cap = np.sqrt(dx_c * dx_c + dy_c * dy_c)
            in_cap = (lv < 0.15) & (lu > 0.50)
            heat = np.where(in_cap, np.clip(1.0 - 0.30 * r_cap, 0.70, 1.0), np.clip(0.55 + 0.45 * lv_w, 0.50, 1.0))

            c0 = np.array([0.95, 0.34, 0.02], dtype=np.float32)
            c1 = np.array([1.00, 0.68, 0.08], dtype=np.float32)
            c2 = np.array([1.00, 0.97, 0.52], dtype=np.float32)
            t1 = np.clip(heat / 0.55, 0.0, 1.0)[:, :, None]
            t2 = np.clip((heat - 0.55) / 0.45, 0.0, 1.0)[:, :, None]
            col = c0 * (1.0 - t1) + c1 * t1
            col = col * (1.0 - t2) + c2 * t2

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * (0.72 + 0.28 * heat[:, :, None]), 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.12

        elif sh.role == "hex_crystal":
            # HERO GLOWING CYAN-TURQUOISE HEXAGONAL ENERGY/CRYSTAL SHIELD TILE!
            # Faceted luminous teal-aqua crystal interior + bright glowing aqua-white beveled perimeter rims!
            g, ck = fbm_2d(lu, lv_w, seed, freq_u=14.0, freq_v=14.0)
            # On caps (lv < 0.15): radial distance from hex center -> brighter glowing rim near edge!
            dx_b = (lu - 0.24) / 0.20
            dy_b = (lv - 0.075) / 0.060
            dx_t = (lu - 0.76) / 0.20
            dy_t = (lv - 0.075) / 0.060
            r_b = np.sqrt(dx_b * dx_b + dy_b * dy_b)
            r_t = np.sqrt(dx_t * dx_t + dy_t * dy_t)
            in_cap = lv < 0.152
            r_cap = np.where(lu < 0.50, r_b, r_t)
            cap_rim = np.clip((r_cap - 0.58) / 0.42, 0.0, 1.0) ** 1.35

            # On beveled side walls (lv >= 0.152): outer mid-bevel ridge (lv_w ≈ 0.5) glows brightest!
            bevel_glow = np.exp(-((lv_w - 0.50) / 0.34) ** 2)
            rim_glow = np.where(in_cap, cap_rim, np.clip(0.55 + 0.45 * bevel_glow, 0.0, 1.0))

            c_core = np.array([0.08, 0.62, 0.56], dtype=np.float32)
            c_mid  = np.array([0.18, 0.88, 0.78], dtype=np.float32)
            c_rim  = np.array([0.74, 1.00, 0.96], dtype=np.float32)

            # Subtle internal crystalline fracture shimmer
            shimmer = np.clip(0.35 + 0.55 * g + 0.35 * ck, 0.0, 1.0)[:, :, None]
            col = c_core * (1.0 - shimmer) + c_mid * shimmer
            col = col * (1.0 - rim_glow[:, :, None] * 0.82) + c_rim * (rim_glow[:, :, None] * 0.82)

            # Luminous cyan-mint emissive so the shield unmistakably glows like translucent energy in OPAQUE PBR!
            em_str = np.where(in_cap, 0.28 + 0.62 * cap_rim + 0.16 * ck, 0.65 + 0.35 * bevel_glow)
            em = np.clip(col * em_str[:, :, None], 0.0, 1.0)

            H = np.clip(0.55 + 0.14 * g - 0.22 * ck, 0.0, 1.0)
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = em
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = np.clip(0.14 + 0.08 * ck, 0.12, 0.26)
            metal[py0:py1, px0:px1] = 0.08
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=1.8)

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
def build_slate_porter_mesh():
    shells = build_slate_porter_shells()
    assign_uv_atlas(shells)
    albedo_path, orm_path, normal_path, emissive_path = synthesize_pbr_textures(shells)

    all_verts = []
    all_tris = []
    all_uvs = []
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
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    V[:, 0] -= cx
    V[:, 1] -= cy
    V[:, 2] -= bmin[2]
    dims = V.max(axis=0) - V.min(axis=0)
    scale = 1.0 / float(dims.max())
    V *= scale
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
        face.smooth = False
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

    # Exact GLB contract extras
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = 1

    # Single OPAQUE PBR material (`M_SlatePorter`)
    mat = bpy.data.materials.new(MATERIAL_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    # Base Color
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (R=AO via glTF Material Output, G=Roughness, B=Metallic)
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

    # Normal Map
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm
    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # Emissive (glowing cyan hex crystal crescent + blazing amber visor eyes!)
    tex_em = nt.nodes.new("ShaderNodeTexImage")
    img_em = bpy.data.images.load(str(emissive_path))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    tex_em.image = img_em
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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
    # Linear ~0.2158 -> sRGB #808080 neutral studio gray!
    bg.inputs["Color"].default_value = (0.2158, 0.2158, 0.2158, 1.0)
    bg.inputs["Strength"].default_value = 0.85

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

    add_area_light("KeyLight", (-2.4, -2.5, 2.8), (0.0, 0.0, 0.50), 230.0, 2.0, (1.0, 0.98, 0.95))
    add_area_light("FillLight", (2.8, -1.8, 1.5), (0.0, 0.0, 0.45), 95.0, 2.6, (0.93, 0.96, 1.0))
    add_area_light("RimLight", (0.8, 2.8, 2.2), (0.0, 0.0, 0.55), 140.0, 1.8, (1.0, 1.0, 1.0))


def render_camera(scene, loc, target, out_path: Path, lens_mm=52.0, vfov_deg=None):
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

    # --- 1. Studio Hero Views (Matched 3/4, Front -Y, Side/Back 3/4) ---
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles_studio(scene, res_x=512, res_y=512, samples=32)
    bpy.ops.import_scene.gltf(filepath=str(OUT_GLB))

    target = (0.0, -0.02, 0.48)
    # Matched 3/4: front-right view matching slate_porter.jpg (slate stack left, glowing hex shield right!)
    render_camera(scene, (-1.90, -1.35, 0.92), target, tmp / "matched_3q.png", lens_mm=50.0)
    # Front (-Y)
    render_camera(scene, (0.0, -2.28, 0.62), (0.0, 0.0, 0.48), tmp / "front.png", lens_mm=50.0)
    # Side / Back 3/4 (showing stacked slate slabs, hemp ropes, draped poncho & raised tool arm!)
    render_camera(scene, (1.65, 1.48, 0.98), (0.0, 0.04, 0.48), tmp / "side_back.png", lens_mm=50.0)

    # --- 2. BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop: LEFT station.glb vs RIGHT new GLB) ---
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles_studio(scene, res_x=512, res_y=512, samples=32)

    # Import original `slate_porter` from station.glb
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = [o for o in list(bpy.context.scene.objects) if o.name == MODEL_ID]
    for o in list(bpy.context.scene.objects):
        if o not in orig_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    # Normalize both to 1.0m side-by-side on CART_DECK_Z=0.48, X_SEP=0.58 (exact BOPIS 2.0m studio standard!)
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

    # Import new normalized GLB at identical 1.0m scale placed at X=+x_sep, Z=shelf_z
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(OUT_GLB))
    new_objs = [o for o in bpy.context.scene.objects if o not in before and o.type == "MESH"]
    for no in new_objs:
        no.scale = (shelf_h, shelf_h, shelf_h)
        no.location = (x_sep, 0.0, shelf_z)

    # Shelf plank & back wall for grounded BOPIS cart depth cues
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

    # BOPIS Cart eye-level camera: Z=0.95m, 75 deg vFOV, 2.0m stop!
    render_camera(scene, (0.0, -2.0, 0.95), (0.0, 0.0, 0.95), tmp / "bopis_cart.png", vfov_deg=75.0)

    # --- 3. Compose 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale) ---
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

    # Header bar
    draw.rectangle([0, 0, W, hdr_h - 4], fill=(24, 30, 32))
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(56, 206, 192))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {COLLECTION}) — Neon Vendor Sculpt Proof Sheet "
        f"({new_tris:,} tris · -{red_pct:.1f}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(242, 246, 244), font=f_title,
    )
    draw.text(
        (20, 44),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(185, 208, 206), font=f_sub,
    )

    # Load & resize 5 panels
    def load_fit(p: Path):
        im = Image.open(p).convert("RGB")
        return im.resize((tile_w, tile_h), Image.Resampling.LANCZOS)

    panels = [
        ("Gallery Reference (slate_porter.jpg)", load_fit(REF_IMG)),
        ("New Sculpt — Matched 3/4",             load_fit(tmp / "matched_3q.png")),
        ("New Sculpt — Front (-Y)",              load_fit(tmp / "front.png")),
        ("New Sculpt — Side/Back 3/4",           load_fit(tmp / "side_back.png")),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", load_fit(tmp / "bopis_cart.png")),
    ]

    def to_rec709_gray(im: Image.Image) -> Image.Image:
        arr = np.asarray(im, dtype=np.float32)
        luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
        g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
        return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

    # Left row banners
    for row_idx, (r_lbl, r_col) in enumerate([("COLOR", (56, 206, 192)), ("GRAYSCALE (Rec.709)", (130, 140, 144))]):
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
                # Caption strip inside BOPIS panel
                cap_y = cy + sub_h + tile_h - 28
                draw.rectangle([cx + 12, cap_y, cx + 216, cap_y + 22], fill=(22, 24, 26), outline=(56, 206, 192))
                draw.text((cx + 18, cap_y + 4), f"LEFT: station.glb ({ORIG_RAW_TRIS:,}t)", fill=(235, 240, 238), font=f_lbl)
                draw.rectangle([cx + 228, cap_y, cx + tile_w - 12, cap_y + 22], fill=(22, 24, 26), outline=(56, 206, 192))
                draw.text((cx + 234, cap_y + 4), f"RIGHT: New ({new_tris:,}t, -{red_pct:.1f}%)", fill=(160, 245, 236), font=f_lbl)

    sheet.save(PROOF_PATH)
    print(f"      Saved: {PROOF_PATH}")


# ---------------------------------------------------------------------------
# Main Pipeline: Build -> Validate (all 3 gates!) -> Metrics -> Proof Sheet
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building `{MODEL_ID}` ({DISPLAY_NAME}, Gallery #{GALLERY_NUM}, {COLLECTION})...")
    shells_summary = build_slate_porter_mesh()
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
    if vm_res.stderr.strip():
        print(f"      stderr: {vm_res.stderr.strip()}")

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
        "source_scenery": "scenery/station.glb",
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
        "comparison_vs_station_glb": {
            "original_packed_triangles": ORIG_RAW_TRIS,
            "new_triangles": new_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": [0.9389, 0.6011, 1.0],
            "new_dims_blender_xyz_facing_neg_y": pf_json["dims_blender"],
        },
        "shells_summary": shells_summary,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering Color + Rec.709 Grayscale proof_sheet.png (including BOPIS Cart 2.0m vs station.glb)...")
    render_proof_sheet(new_tris, red_pct)

    ok = (cs_res.returncode == 0) and (vm_res.returncode == 0) and bool(pf_json.get("all_passed"))
    if not ok:
        print(f"FAIL — cs={cs_res.returncode}, vm={vm_res.returncode}, pf_all_passed={pf_json.get('all_passed')}")
        sys.exit(1)
    print(f"DONE — {MODEL_ID} 100% PASS ({new_tris:,} tris, -{red_pct:.2f}% vs {ORIG_RAW_TRIS:,}t)!")


if __name__ == "__main__":
    main()
