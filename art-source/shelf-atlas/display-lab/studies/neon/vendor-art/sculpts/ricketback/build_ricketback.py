#!/usr/bin/env python3
"""
Deterministic Blender 5.3 low-poly OPAQUE PBR sculpt builder for `ricketback`
(Ricketback — Gallery Source #160, Ring, `scenery/loop.glb`).

Zero image generation: procedurally builds clean, watertight, outward-wound
3D geometry + 4x1024x1024 painterly PBR textures (albedo, ORM, normal, emissive)
with >= 6px UV gutter dilation, exports normalized GLB (`Z_min == 0.0`,
`max_extent == 1.0`, facing `-Y` Blender / `+Z` glTF, 1 OPAQUE material
`M_Ricketback`), validates with `check-sculpt.mjs`, Astra's `check-vendor-mesh.mjs`,
and `neon_preflight.py`, and renders a Cycles CPU Khronos PBR Neutral `#808080`
studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m vs loop.glb).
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
MODEL_ID = "ricketback"
DISPLAY_NAME = "Ricketback"
GALLERY_NUM = 160
COLLECTION = "Ring"
MATERIAL_NAME = "M_Ricketback"
STUDY_ID = "neon-vendor-sculpts"
ORIG_RAW_TRIS = 2610

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
OUT_GLB = SCRIPT_DIR / f"{MODEL_ID}.glb"
TEX_DIR = SCRIPT_DIR / "textures"
PROOF_PATH = SCRIPT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = SCRIPT_DIR / "preflight.json"
METRICS_PATH = SCRIPT_DIR / "metrics.json"

REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ricketback.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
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


def build_swept_profile(
    name: str,
    role: str,
    pts: np.ndarray,
    ra: np.ndarray,
    rb: np.ndarray,
    n_seg: int = 6,
    up_hint=np.array([0.0, 0.0, 1.0]),
    cap_ext: float = 0.008,
    shape: str = "round",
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
            ang = 2.0 * math.pi * (si / n_seg) + (math.pi / n_seg if shape == "square_bevel" else 0.0)
            ca, sa = math.cos(ang), math.sin(ang)
            if shape == "square_bevel":
                ca = math.copysign(abs(ca) ** 0.58, ca)
                sa = math.copysign(abs(sa) ** 0.58, sa)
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


def rot_y(deg: float) -> np.ndarray:
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0.0, s], [0.0, 1.0, 0.0], [-s, 0.0, c]], dtype=np.float64)


def rot_x(deg: float) -> np.ndarray:
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return np.array([[1.0, 0.0, 0.0], [0.0, c, -s], [0.0, s, c]], dtype=np.float64)


def rot_z(deg: float) -> np.ndarray:
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)


# ---------------------------------------------------------------------------
# Full Ricketback (`ricketback`) Assembly Builder
# ---------------------------------------------------------------------------
def build_ricketback_shells():
    shells: list[ShellRecord] = []

    # Facing -Y Blender (+Z glTF), grounded cleanly on Z = 0.000!
    # In Front (-Y) view: viewer's LEFT = -X (character's RIGHT arm scratching head!),
    # viewer's RIGHT = +X (character's LEFT arm dangling long down past knee!).

    # 1. SLENDER HUNCHED GOBLIN TORSO + MASSIVE SIGNATURE HUNCHBACK + 2 BACK STAPLES!
    torso_pts = np.array([
        [+0.020, +0.025, 0.485],  # pelvis/hips
        [+0.032, +0.012, 0.595],  # lean narrow waist
        [+0.055, +0.015, 0.725],  # hunched chest/shoulders
        [+0.085, +0.068, 0.835],  # upper hunched shoulder hump
    ], dtype=np.float64)
    shells.append(build_swept_profile(
        "torso_core", "goblin_skin", torso_pts,
        np.array([0.072, 0.058, 0.088, 0.092]),
        np.array([0.062, 0.052, 0.082, 0.088]),
        n_seg=7, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.016,
        params={"seed": 10},
    ))
    # Giant bulbous asymmetrical hunchback swelling high & back-left (+X, +Y, Z=0.62..0.96)!
    R_hump = rot_x(-18.0) @ rot_z(-12.0)
    shells.append(build_ellipsoid(
        "hunchback_dome", "goblin_skin",
        center=np.array([+0.102, +0.135, 0.785]),
        rx=0.118, ry=0.140, rz=0.172, n_seg=9, n_rings=4,
        rot_mat=R_hump, seed=11,
    ))
    # 2 iconic curved tan leather/bone belt-staple loops stitched into the back of the hump!
    for st_i, (sz, sx) in enumerate([(0.828, +0.180), (0.758, +0.188)]):
        st_pts = np.array([
            [sx - 0.028, +0.135, sz + 0.012],
            [sx + 0.026, +0.155, sz + 0.010],
            [sx + 0.030, +0.162, sz - 0.014],
            [sx - 0.026, +0.145, sz - 0.016],
        ], dtype=np.float64)
        shells.append(build_swept_profile(
            f"hump_staple_{st_i}", "strap_tan", st_pts,
            np.array([0.011, 0.012, 0.012, 0.011]), np.array([0.010, 0.011, 0.011, 0.010]),
            n_seg=4, up_hint=np.array([0.0, 1.0, 0.0]), cap_ext=0.005,
            params={"seed": 15 + st_i},
        ))

    # 2. TATTERED MUSTARD-OCHRE SHOULDER SCARF / MANTLE + RUST-RED RAGGED LOINCLOTH!
    shells.append(build_swept_profile(
        "scarf_mantle", "mustard_cloth",
        np.array([
            [-0.015, -0.025, 0.752],
            [+0.055, +0.048, 0.888],
            [+0.155, +0.022, 0.825],
            [+0.158, -0.025, 0.738],
        ]),
        np.array([0.046, 0.058, 0.060, 0.048]),
        np.array([0.036, 0.046, 0.048, 0.038]),
        n_seg=6, up_hint=np.array([0.0, 0.0, 1.0]), cap_ext=0.010, shape="square_bevel",
        params={"seed": 20},
    ))
    # Two hanging jagged mustard scarf tails draping down front chest
    for t_i, (tx, ty, tz_end) in enumerate([(+0.018, -0.042, 0.625), (+0.072, -0.048, 0.610)]):
        shells.append(build_swept_profile(
            f"scarf_tail_{t_i}", "mustard_cloth",
            np.array([[tx, ty + 0.018, 0.765], [tx + 0.005, ty, 0.695], [tx - 0.004, ty - 0.008, tz_end]]),
            np.array([0.028, 0.026, 0.010]), np.array([0.014, 0.012, 0.006]),
            n_seg=4, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.006,
            params={"seed": 22 + t_i},
        ))

    # Ragged rust-red tattered loincloth wrapped around narrow goblin waist with 3 pointed tatters!
    shells.append(build_swept_profile(
        "loincloth_belt", "rust_cloth",
        np.array([[+0.020, +0.022, 0.562], [+0.020, +0.018, 0.495], [+0.020, +0.015, 0.452]]),
        np.array([0.080, 0.088, 0.076]), np.array([0.068, 0.074, 0.066]),
        n_seg=8, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.008,
        params={"seed": 25},
    ))
    for fl_i, (fx, fy, fz_bot, fw) in enumerate([
        (-0.022, -0.056, 0.365, 0.030),
        (+0.022, -0.064, 0.345, 0.036),
        (+0.068, -0.045, 0.395, 0.026),
        (+0.024, +0.084, 0.385, 0.046),
    ]):
        shells.append(build_swept_profile(
            f"loincloth_flap_{fl_i}", "rust_cloth",
            np.array([[fx, fy * 0.75, 0.525], [fx, fy, 0.445], [fx * 1.05, fy * 1.08, fz_bot]]),
            np.array([fw, fw * 0.92, 0.008]), np.array([0.015, 0.013, 0.005]),
            n_seg=4, up_hint=np.array([1.0, 0.0, 0.0]), cap_ext=0.005,
            params={"seed": 26 + fl_i},
        ))

    # 3. EXPRESSIVE TILTED GOBLIN HEAD, HUGE POINTED BAT EARS, BUGGING EYES, BUCK TEETH & SPIKY HAIR!
    head_c = np.array([-0.042, -0.105, 0.785], dtype=np.float64)
    R_head = rot_y(-18.0) @ rot_x(+6.0)

    shells.append(build_swept_profile(
        "neck_bridge", "goblin_skin",
        np.array([[+0.035, -0.010, 0.755], head_c + R_head @ np.array([0.0, +0.035, -0.015])]),
        np.array([0.048, 0.042]), np.array([0.048, 0.042]),
        n_seg=6, cap_ext=0.012, params={"seed": 30},
    ))
    shells.append(build_ellipsoid(
        "head_skull", "goblin_skin", head_c,
        rx=0.088, ry=0.082, rz=0.076, n_seg=8, n_rings=4, rot_mat=R_head, seed=31,
        params={"face_skull": True},
    ))
    jaw_c = head_c + R_head @ np.array([0.0, -0.068, -0.036])
    shells.append(build_ellipsoid(
        "head_muzzle", "goblin_skin", jaw_c,
        rx=0.056, ry=0.042, rz=0.038, n_seg=6, n_rings=2, rot_mat=R_head, seed=32,
    ))
    mouth_c = head_c + R_head @ np.array([0.0, -0.095, -0.042])
    shells.append(build_ellipsoid(
        "mouth_cavity", "dark_cavity", mouth_c,
        rx=0.040, ry=0.018, rz=0.022, n_seg=6, n_rings=2, rot_mat=R_head, seed=33,
    ))
    for t_i, tx_o in enumerate([-0.016, +0.015]):
        tp0 = head_c + R_head @ np.array([tx_o, -0.104, -0.024])
        tp1 = head_c + R_head @ np.array([tx_o, -0.106, -0.048])
        shells.append(build_swept_profile(
            f"buck_tooth_{t_i}", "ivory_nail", np.array([tp0, tp1]),
            np.array([0.009, 0.007]), np.array([0.007, 0.005]),
            n_seg=4, cap_ext=0.003, params={"seed": 34 + t_i},
        ))

    # TWO BIG BUGGING ASYMMETRIC GOBLIN EYES inside bruised sockets!
    for side, etag, er, pup_shift in [(-1.0, "R", 0.038, (-0.15, -0.08)), (+1.0, "L", 0.035, (-0.18, +0.28))]:
        ec = head_c + R_head @ np.array([side * 0.044, -0.072, +0.018])
        efwd = R_head @ np.array([side * 0.25, -0.96, 0.05])
        R_eye = basis_from_forward(efwd)
        shells.append(build_ellipsoid(
            f"eye_ball_{etag}", "eye_cream", ec,
            rx=er, ry=er, rz=er * 0.92, n_seg=9, n_rings=4, rot_mat=R_eye,
            seed=36 + (0 if side < 0 else 1),
            params={"pup_u": pup_shift[0], "pup_v": pup_shift[1]},
        ))

    # TWO HUGE POINTED FLARED GOBLIN BAT-EARS with front-facing warm dusty rose-pink inner hollows!
    for side, etag in [(-1.0, "R"), (+1.0, "L")]:
        e0 = head_c + R_head @ np.array([side * 0.072, +0.005, +0.012])
        e1 = head_c + R_head @ np.array([side * 0.145, +0.014, +0.005])
        e2 = head_c + R_head @ np.array([side * 0.222, +0.026, -0.018])
        shells.append(build_swept_profile(
            f"ear_{etag}", "ear_pink", np.array([e0, e1, e2]),
            np.array([0.034, 0.056, 0.008]), np.array([0.018, 0.022, 0.006]),
            n_seg=6, up_hint=R_head @ np.array([0.0, 0.0, 1.0]), cap_ext=0.008,
            params={"seed": 40 + (0 if side < 0 else 1), "front_u": 0.75 if side < 0 else 0.25},
        ))

    # 4 SPIKY DARK-BROWN HAIR TUFTS ON CROWN!
    tuft_specs = [
        (-0.022, -0.005, +0.068, [-0.042, -0.018, +0.135]),
        (-0.002, +0.000, +0.072, [-0.010, -0.010, +0.155]),
        (+0.018, +0.005, +0.070, [+0.038, -0.002, +0.145]),
        (+0.032, +0.015, +0.066, [+0.068, +0.012, +0.122]),
    ]
    for h_i, (x0, y0, z0, tip_l) in enumerate(tuft_specs):
        p0 = head_c + R_head @ np.array([x0, y0, z0])
        p1 = head_c + R_head @ np.array(tip_l)
        shells.append(build_swept_profile(
            f"hair_tuft_{h_i}", "hair_tuft", np.array([p0, p1]),
            np.array([0.012, 0.003]), np.array([0.010, 0.003]),
            n_seg=4, cap_ext=0.004, params={"seed": 45 + h_i},
        ))

    # 4. SIGNATURE ASYMMETRICAL SKINNY ARMS (RIGHT ARM SCRATCHING HEAD, LEFT ARM DANGLING LONG!)
    # 4a. RIGHT ARM (-X, viewer's left): wide bony elbow -> high overhead scratching top of head!
    p_sh_R = np.array([-0.025, -0.015, 0.725])
    p_el_R = np.array([-0.335, -0.060, 0.655])
    p_wr_R = np.array([-0.268, -0.085, 0.885])
    p_hd_R = np.array([-0.148, -0.095, 0.942])

    shells.append(build_swept_profile(
        "arm_R_upper", "goblin_skin",
        np.array([p_sh_R, 0.5 * (p_sh_R + p_el_R), p_el_R]),
        np.array([0.032, 0.024, 0.028]), np.array([0.032, 0.024, 0.028]),
        n_seg=6, cap_ext=0.010, params={"seed": 50, "wrap_red": True},
    ))
    shells.append(build_ellipsoid(
        "elbow_R", "goblin_skin", p_el_R,
        rx=0.032, ry=0.030, rz=0.032, n_seg=6, n_rings=2, seed=51,
    ))
    shells.append(build_swept_profile(
        "arm_R_fore", "goblin_skin",
        np.array([p_el_R, 0.5 * (p_el_R + p_wr_R), p_wr_R]),
        np.array([0.026, 0.028, 0.030]), np.array([0.026, 0.028, 0.030]),
        n_seg=6, cap_ext=0.010, params={"seed": 52, "wrap_red": True},
    ))
    shells.append(build_swept_profile(
        "hand_R_palm", "goblin_skin",
        np.array([p_wr_R, p_hd_R]),
        np.array([0.030, 0.036]), np.array([0.026, 0.026]),
        n_seg=6, cap_ext=0.008, params={"seed": 53},
    ))
    # Scratching bent index finger + curled thumb reaching right into the crown hair tufts!
    shells.append(build_swept_profile(
        "finger_R_scratch_0", "goblin_skin",
        np.array([p_hd_R + np.array([0.015, 0.0, 0.010]), p_hd_R + np.array([0.068, -0.005, -0.012])]),
        np.array([0.016, 0.012]), np.array([0.015, 0.011]),
        n_seg=5, cap_ext=0.006, params={"seed": 54},
    ))
    shells.append(build_swept_profile(
        "finger_R_scratch_1", "goblin_skin",
        np.array([p_hd_R + np.array([0.060, -0.005, -0.008]), head_c + R_head @ np.array([-0.018, -0.008, +0.105])]),
        np.array([0.013, 0.009]), np.array([0.012, 0.009]),
        n_seg=5, cap_ext=0.006, params={"seed": 55},
    ))
    shells.append(build_swept_profile(
        "thumb_R_curl", "goblin_skin",
        np.array([p_hd_R + np.array([0.005, -0.008, -0.016]), p_hd_R + np.array([0.025, -0.012, -0.062])]),
        np.array([0.015, 0.011]), np.array([0.014, 0.010]),
        n_seg=5, cap_ext=0.006, params={"seed": 56},
    ))

    # 4b. LEFT ARM (+X, viewer's right): long lanky arm hanging down past knee with BIG gnarled 4-fingered hand!
    p_sh_L = np.array([+0.132, +0.015, 0.742])
    p_el_L = np.array([+0.268, -0.015, 0.545])
    p_wr_L = np.array([+0.248, -0.055, 0.340])
    # Overlap palm solidly into wrist (z=0.305 + rz=0.048 = 0.353 > p_wr_L_z=0.340 -> 100% locked!)
    p_hd_L = np.array([+0.245, -0.062, 0.305])

    shells.append(build_swept_profile(
        "arm_L_upper", "goblin_skin",
        np.array([p_sh_L, 0.5 * (p_sh_L + p_el_L), p_el_L]),
        np.array([0.036, 0.026, 0.030]), np.array([0.036, 0.026, 0.030]),
        n_seg=6, cap_ext=0.012, params={"seed": 60, "wrap_red": True},
    ))
    shells.append(build_ellipsoid(
        "elbow_L", "goblin_skin", p_el_L,
        rx=0.034, ry=0.032, rz=0.034, n_seg=6, n_rings=2, seed=61,
    ))
    shells.append(build_swept_profile(
        "arm_L_fore", "goblin_skin",
        np.array([p_el_L, 0.5 * (p_el_L + p_wr_L), p_wr_L]),
        np.array([0.030, 0.028, 0.032]), np.array([0.030, 0.028, 0.032]),
        n_seg=6, cap_ext=0.018, params={"seed": 62, "wrap_ochre": True},
    ))
    shells.append(build_ellipsoid(
        "hand_L_palm", "goblin_skin", p_hd_L,
        rx=0.045, ry=0.035, rz=0.048, n_seg=6, n_rings=2, seed=63,
    ))
    # 4 gnarled dangling goblin fingers + thumb curling inward on the oversized left hand!
    for f_i, (fx, fy, fz_len, cur_x) in enumerate([
        (-0.048, -0.018, 0.072, -0.022),  # thumb curving inward
        (-0.022, -0.012, 0.102, -0.016),  # index
        (+0.008, -0.005, 0.112, -0.014),  # middle
        (+0.036, +0.008, 0.095, -0.018),  # pinky
    ]):
        f0 = p_hd_L + np.array([fx * 0.78, fy, -0.024])
        f1 = p_hd_L + np.array([fx + cur_x * 0.3, fy - 0.012, -0.024 - fz_len * 0.55])
        f2 = p_hd_L + np.array([fx + cur_x, fy - 0.018, -0.024 - fz_len])
        shells.append(build_swept_profile(
            f"finger_L_{f_i}", "goblin_skin", np.array([f0, f1, f2]),
            np.array([0.015, 0.013, 0.010]), np.array([0.014, 0.012, 0.009]),
            n_seg=5, cap_ext=0.005, params={"seed": 64 + f_i},
        ))

    # 5. SKINNY CROOKED GOBLIN LEGS + GIANT 3-TOED CLAWED FEET GROUNDED FLAT ON Z = 0.000!
    # Right leg (-X, forward/outer stance) & Left leg (+X, slightly back/inner stance) matching ricketback.jpg!
    leg_defs = [
        # (tag, p_hip, p_knee, p_ankle, wrap_style)
        ("R", np.array([-0.032, +0.005, 0.495]), np.array([-0.145, -0.068, 0.352]), np.array([-0.155, -0.072, 0.078]), "wrap_ochre"),
        ("L", np.array([+0.075, +0.025, 0.485]), np.array([+0.095, -0.015, 0.342]), np.array([+0.062, +0.055, 0.078]), "wrap_red"),
    ]
    for l_idx, (ltag, p_hip, p_kn, p_ank, w_style) in enumerate(leg_defs):
        shells.append(build_swept_profile(
            f"leg_thigh_{ltag}", "goblin_skin",
            np.array([p_hip, 0.5 * (p_hip + p_kn), p_kn]),
            np.array([0.034, 0.026, 0.030]), np.array([0.034, 0.026, 0.030]),
            n_seg=6, cap_ext=0.012, params={"seed": 70 + l_idx * 4, "wrap_red": True},
        ))
        shells.append(build_ellipsoid(
            f"knee_{ltag}", "goblin_skin", p_kn,
            rx=0.036, ry=0.036, rz=0.036, n_seg=6, n_rings=2, seed=71 + l_idx * 4,
        ))
        # Crooked shin bending back-then-down (straight 2-segment bone via calf kink -> 0 self-crossings!)
        p_calf = p_kn * 0.48 + p_ank * 0.52 + np.array([0.042 if ltag == "R" else -0.032, +0.035, 0.025])
        shells.append(build_swept_profile(
            f"leg_shin_up_{ltag}", "goblin_skin",
            np.array([p_kn, 0.5 * (p_kn + p_calf), p_calf]),
            np.array([0.028, 0.025, 0.028]), np.array([0.028, 0.025, 0.028]),
            n_seg=6, cap_ext=0.010, params={"seed": 72 + l_idx * 4, w_style: True},
        ))
        shells.append(build_swept_profile(
            f"leg_shin_lo_{ltag}", "goblin_skin",
            np.array([p_calf, 0.5 * (p_calf + p_ank), p_ank]),
            np.array([0.028, 0.024, 0.034]), np.array([0.028, 0.024, 0.034]),
            n_seg=6, cap_ext=0.012, params={"seed": 73 + l_idx * 4, "wrap_red": True},
        ))
        # GIANT WIDE GOBLIN FOOT PAD GROUNDED FLAT ON Z = 0.000!
        foot_c = np.array([p_ank[0], p_ank[1] - 0.028, 0.044], dtype=np.float64)
        f_yaw = rot_z(+16.0 if ltag == "R" else -12.0)
        shells.append(build_ellipsoid(
            f"foot_pad_{ltag}", "goblin_skin", foot_c,
            rx=0.072, ry=0.088, rz=0.048, n_seg=8, n_rings=3,
            rot_mat=f_yaw, flat_bottom_z=0.0, seed=80 + l_idx,
        ))
        # 3 BIG SPLAYED GOBLIN TOES + PALE CLAW NAILS FLAT ON Z = 0.000!
        for t_i, (ang_deg, t_len) in enumerate([(-28.0, 0.072), (0.0, 0.082), (+28.0, 0.068)]):
            tdir = f_yaw @ np.array([math.sin(math.radians(ang_deg)), -math.cos(math.radians(ang_deg)), 0.0])
            R_toe = basis_from_forward(tdir)
            toe_c = foot_c + tdir * (t_len * 0.92) + np.array([0.0, 0.0, -0.016])
            shells.append(build_ellipsoid(
                f"toe_{ltag}_{t_i}", "goblin_skin", toe_c,
                rx=0.024, ry=0.026, rz=0.044, n_seg=6, n_rings=2,
                rot_mat=R_toe, flat_bottom_z=0.0, seed=85 + l_idx * 3 + t_i,
            ))
            # Pale triangular toenail sitting cleanly on tip of each toe
            nail_c = toe_c + tdir * 0.030 + np.array([0.0, 0.0, -0.004])
            shells.append(build_ellipsoid(
                f"nail_{ltag}_{t_i}", "ivory_nail", nail_c,
                rx=0.018, ry=0.017, rz=0.022, n_seg=5, n_rings=2,
                rot_mat=R_toe, flat_bottom_z=0.0, seed=92 + l_idx * 3 + t_i,
            ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Packer (>= 6px gutter dilation!)
# ---------------------------------------------------------------------------
def assign_uv_atlas(shells: list[ShellRecord]):
    weight_map = {
        "torso_core":     (0.24, 0.16),
        "hunchback_dome": (0.26, 0.20),
        "head_skull":     (0.24, 0.18),
        "scarf_mantle":   (0.20, 0.12),
        "loincloth_belt": (0.20, 0.12),
        "eye_ball_R":     (0.16, 0.14),
        "eye_ball_L":     (0.16, 0.14),
    }
    items = []
    for idx, sh in enumerate(shells):
        if sh.name in weight_map:
            w, h = weight_map[sh.name]
        elif sh.role == "ear_pink":
            w, h = (0.16, 0.10)
        elif sh.name.startswith("arm_") or sh.name.startswith("leg_"):
            w, h = (0.13, 0.095)
        elif sh.name.startswith("foot_"):
            w, h = (0.13, 0.095)
        elif sh.role in ("mustard_cloth", "rust_cloth"):
            w, h = (0.11, 0.08)
        elif sh.role in ("hair_tuft", "ivory_nail", "strap_tan", "dark_cavity"):
            w, h = (0.072, 0.056)
        else:
            w, h = (0.088, 0.068)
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
# Procedural 4 x 1024x1024 Hand-Painted Goblin PBR Texture Synthesis
# ---------------------------------------------------------------------------
def height_to_normal(H: np.ndarray, strength: float = 2.8) -> np.ndarray:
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


def painterly_noise(u: np.ndarray, v: np.ndarray, seed: int, freq: float = 10.0):
    s = seed * 1.77
    a = np.sin(u * freq + s + 0.8 * np.cos(v * freq * 0.9 + s * 0.5))
    b = np.cos(u * freq * 2.2 - v * freq * 1.8 + s * 1.2)
    c = np.sin(u * freq * 4.5 + v * freq * 3.7 - s * 0.6)
    return np.clip(0.5 + 0.28 * a + 0.14 * b + 0.08 * c, 0.0, 1.0)


def synthesize_pbr_textures(shells: list[ShellRecord]):
    albedo = np.full((TEX_SIZE, TEX_SIZE, 3), 0.36, dtype=np.float32)
    ao = np.ones((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    rough = np.full((TEX_SIZE, TEX_SIZE), 0.78, dtype=np.float32)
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

        if sh.role == "goblin_skin":
            # Painterly mottled sage-teal goblin skin with warm dusty-ochre bony highlights & painted cloth bands!
            n1 = painterly_noise(lu, lv_w, seed, freq=12.0)
            n2 = painterly_noise(lu, lv_w, seed + 30, freq=26.0)
            c_deep = np.array([0.22, 0.30, 0.27], dtype=np.float32)
            c_sage = np.array([0.38, 0.49, 0.43], dtype=np.float32)
            c_bone = np.array([0.62, 0.57, 0.42], dtype=np.float32)
            c_rust = np.array([0.54, 0.24, 0.14], dtype=np.float32)
            c_ochr = np.array([0.68, 0.48, 0.14], dtype=np.float32)

            t = np.clip(0.2 + 0.65 * n1 + 0.15 * n2, 0.0, 1.0)[:, :, None]
            col = c_deep * (1.0 - t) + c_sage * t
            # Warm bony highlight mottling on joints & ridges
            warm = np.clip((n2 - 0.56) / 0.44, 0.0, 1.0)[:, :, None] * 0.45
            col = col * (1.0 - warm) + c_bone * warm

            # Bruised rusty-brown eye socket shading on head_skull
            if sh.params.get("face_skull"):
                bruise = np.exp(-((lv_w - 0.56) / 0.16) ** 2) * 0.42
                col = col * (1.0 - bruise[:, :, None]) + c_rust * bruise[:, :, None]

            # Painted striped rust-red or mustard-ochre cloth bands wrapping arms & shins!
            H = 0.5 + 0.18 * n1 + 0.10 * n2
            if sh.params.get("wrap_red"):
                band = (np.abs(lv_w - 0.52) < 0.22).astype(np.float32)
                stripe = 0.5 + 0.5 * np.sin(lv_w * 48.0)
                w_col = c_rust * (0.78 + 0.25 * stripe[:, :, None])
                col = col * (1.0 - band[:, :, None] * 0.92) + w_col * (band[:, :, None] * 0.92)
                H += band * 0.18 * stripe
            elif sh.params.get("wrap_ochre"):
                band = (np.abs(lv_w - 0.50) < 0.26).astype(np.float32)
                stripe = 0.5 + 0.5 * np.sin(lv_w * 42.0)
                w_col = c_ochr * (0.80 + 0.24 * stripe[:, :, None])
                col = col * (1.0 - band[:, :, None] * 0.92) + w_col * (band[:, :, None] * 0.92)
                H += band * 0.18 * stripe

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = np.clip(0.86 + 0.14 * n1, 0.65, 1.0)
            rough[py0:py1, px0:px1] = 0.78
            normal[py0:py1, px0:px1] = height_to_normal(H, strength=2.6)

        elif sh.role == "ear_pink":
            # Sage-green outer goblin ear + warm dusty rose-pink inner ear membrane facing -Y!
            n1 = painterly_noise(lu, lv_w, seed, freq=14.0)
            c_out  = np.array([0.36, 0.44, 0.38], dtype=np.float32)
            c_pink = np.array([0.74, 0.40, 0.38], dtype=np.float32)
            c_deep = np.array([0.48, 0.21, 0.20], dtype=np.float32)
            fu = float(sh.params.get("front_u", 0.50))
            du_wrap = np.minimum(np.abs(lu - fu), 1.0 - np.abs(lu - fu))
            inner = np.exp(-((du_wrap / 0.24) ** 2)) * np.clip(1.0 - lv_w * 0.20, 0.35, 1.0)
            pink_col = c_deep * (1.0 - n1[:, :, None]) + c_pink * n1[:, :, None]
            col = c_out * (1.0 - inner[:, :, None] * 0.92) + pink_col * (inner[:, :, None] * 0.92)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.88
            rough[py0:py1, px0:px1] = 0.74
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.20 * n1, strength=2.4)

        elif sh.role == "mustard_cloth":
            # Tattered weathered mustard-gold scarf & mantle!
            n1 = painterly_noise(lu, lv_w, seed, freq=16.0)
            weave = 0.5 + 0.5 * np.sin(lu * 64.0) * np.cos(lv_w * 54.0)
            c_lo = np.array([0.44, 0.30, 0.08], dtype=np.float32)
            c_hi = np.array([0.78, 0.58, 0.15], dtype=np.float32)
            t = np.clip(0.2 + 0.65 * n1 + 0.15 * weave, 0.0, 1.0)[:, :, None]
            col = c_lo * (1.0 - t) + c_hi * t
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.86
            rough[py0:py1, px0:px1] = 0.88
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.22 * weave + 0.15 * n1, strength=3.0)

        elif sh.role == "rust_cloth":
            # Ragged rust-terracotta tattered loincloth!
            n1 = painterly_noise(lu, lv_w, seed, freq=14.0)
            fold = 0.5 + 0.5 * np.sin(lu * 24.0 + seed)
            c_lo = np.array([0.28, 0.11, 0.07], dtype=np.float32)
            c_hi = np.array([0.62, 0.26, 0.16], dtype=np.float32)
            t = np.clip(0.18 + 0.55 * fold + 0.27 * n1, 0.0, 1.0)[:, :, None]
            col = c_lo * (1.0 - t) + c_hi * t
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.82
            rough[py0:py1, px0:px1] = 0.90
            normal[py0:py1, px0:px1] = height_to_normal(0.5 + 0.25 * fold + 0.14 * n1, strength=3.2)

        elif sh.role == "strap_tan":
            # Warm weathered tan leather/bone hump staples
            n1 = painterly_noise(lu, lv_w, seed, freq=16.0)
            col = np.array([0.48, 0.39, 0.26], dtype=np.float32) * (0.78 + 0.32 * n1[:, :, None])
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.88
            rough[py0:py1, px0:px1] = 0.82

        elif sh.role == "hair_tuft":
            # Dark warm umber-brown spiky goblin hair tufts
            n1 = painterly_noise(lu, lv_w, seed, freq=18.0)
            col = np.array([0.22, 0.14, 0.11], dtype=np.float32) * (0.75 + 0.38 * n1[:, :, None])
            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.85
            rough[py0:py1, px0:px1] = 0.86

        elif sh.role == "ivory_nail":
            # Pale worn cream-ivory toenails & buck teeth
            g = np.clip(lv_w, 0.0, 1.0)[:, :, None]
            c_root = np.array([0.46, 0.40, 0.29], dtype=np.float32)
            c_tip  = np.array([0.84, 0.79, 0.64], dtype=np.float32)
            albedo[py0:py1, px0:px1] = np.clip(c_root * (1.0 - g) + c_tip * g, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 0.92
            rough[py0:py1, px0:px1] = 0.56

        elif sh.role == "dark_cavity":
            albedo[py0:py1, px0:px1] = np.array([0.08, 0.04, 0.035], dtype=np.float32)
            ao[py0:py1, px0:px1] = 0.20
            rough[py0:py1, px0:px1] = 0.95

        elif sh.role == "eye_cream":
            # Big glossy bulging cream-ivory goblin eyeballs with warm pink-brown rim & quirky dark off-center pupils!
            pu = float(sh.params.get("pup_u", 0.0))
            pv = float(sh.params.get("pup_v", 0.0))
            dx_t = (lu - 0.76) / 0.20
            dy_t = (lv - 0.075) / 0.060
            in_front = (lv < 0.152) & (lu > 0.50)

            r_iris = np.sqrt((dx_t - pu) ** 2 + (dy_t - pv) ** 2)
            r_edge = np.sqrt(dx_t * dx_t + dy_t * dy_t)
            c_sclera = np.array([0.92, 0.88, 0.72], dtype=np.float32)
            c_rim    = np.array([0.52, 0.28, 0.20], dtype=np.float32)
            c_pupil  = np.array([0.05, 0.04, 0.04], dtype=np.float32)

            # Warm bruised sclera rim toward the back/socket edge of the eyeball
            rim_w = np.where(in_front, np.clip((r_edge - 0.72) / 0.28, 0.0, 1.0) * 0.55, np.clip(1.0 - lv_w * 0.95, 0.0, 1.0) * 0.75)
            col = c_sclera * (1.0 - rim_w[:, :, None]) + c_rim * rim_w[:, :, None]

            # Crisp black asymmetric pupil dot on the front hemisphere + tiny white glint!
            pupil_m = np.where(in_front, np.clip((0.32 - r_iris) / 0.07, 0.0, 1.0), 0.0)[:, :, None]
            col = col * (1.0 - pupil_m) + c_pupil * pupil_m
            glint = np.where(in_front, np.exp(-(((dx_t - pu - 0.12) / 0.10) ** 2 + ((dy_t - pv - 0.14) / 0.10) ** 2)), 0.0)[:, :, None]
            col = col * (1.0 - glint * 0.90) + np.array([1.0, 1.0, 0.98], dtype=np.float32) * (glint * 0.90)

            albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
            emissive[py0:py1, px0:px1] = np.clip(col * 0.10, 0.0, 1.0)
            ao[py0:py1, px0:px1] = 1.0
            rough[py0:py1, px0:px1] = 0.16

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
def build_ricketback_mesh():
    shells = build_ricketback_shells()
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

    # Crisp stylized planar shading matching ricketback.jpg's charming angular hand-painted look!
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

    add_area_light("KeyLight",  (-1.9, -2.5, 2.7), (0.0, 0.0, 0.50), 220.0, 2.0, (1.0, 0.98, 0.94))
    add_area_light("FillLight", ( 2.5, -1.9, 1.6), (0.0, 0.0, 0.45), 115.0, 2.5, (0.93, 0.96, 1.0))
    add_area_light("RimLight",  ( 0.5,  2.7, 2.2), (0.0, 0.0, 0.55), 145.0, 1.8, (1.0, 1.0, 1.0))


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

    target = (0.0, 0.0, 0.50)
    # Matched 3/4: slight front-right angle matching ricketback.jpg exactly!
    render_camera(scene, (-0.52, -2.28, 0.68), target, tmp / "matched_3q.png", lens_mm=50.0)
    # Front (-Y)
    render_camera(scene, (0.0, -2.35, 0.62), target, tmp / "front.png", lens_mm=50.0)
    # Side / Back 3/4 (showing giant hunchback dome, back staples, mustard scarf & lanky arms!)
    render_camera(scene, (1.65, 1.55, 0.92), (0.0, 0.04, 0.52), tmp / "side_back.png", lens_mm=50.0)

    # --- 2. BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop: LEFT loop.glb vs RIGHT new GLB) ---
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles_studio(scene, res_x=512, res_y=512, samples=32)

    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = [o for o in list(bpy.context.scene.objects) if o.name == MODEL_ID]
    for o in list(bpy.context.scene.objects):
        if o not in orig_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    shelf_z = 0.48
    shelf_h = 1.00
    x_sep = 0.56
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

    draw.rectangle([0, 0, W, hdr_h - 4], fill=(32, 30, 24))
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(208, 152, 54))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {COLLECTION}) — Neon Vendor Sculpt Proof Sheet "
        f"({new_tris:,} tris · -{red_pct:.1f}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(246, 244, 236), font=f_title,
    )
    draw.text(
        (20, 44),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(220, 206, 178), font=f_sub,
    )

    def load_fit(p: Path):
        return Image.open(p).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)

    panels = [
        ("Gallery Reference (ricketback.jpg)",  load_fit(REF_IMG)),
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

    for row_idx, (r_lbl, r_col) in enumerate([("COLOR", (208, 152, 54)), ("GRAYSCALE (Rec.709)", (130, 140, 144))]):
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
                draw.rectangle([cx + 12, cap_y, cx + 216, cap_y + 22], fill=(22, 24, 26), outline=(208, 152, 54))
                draw.text((cx + 18, cap_y + 4), f"LEFT: loop.glb ({ORIG_RAW_TRIS:,}t)", fill=(235, 240, 238), font=f_lbl)
                draw.rectangle([cx + 228, cap_y, cx + tile_w - 12, cap_y + 22], fill=(22, 24, 26), outline=(208, 152, 54))
                draw.text((cx + 234, cap_y + 4), f"RIGHT: New ({new_tris:,}t, -{red_pct:.1f}%)", fill=(246, 222, 160), font=f_lbl)

    sheet.save(PROOF_PATH)
    print(f"      Saved: {PROOF_PATH}")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building `{MODEL_ID}` ({DISPLAY_NAME}, Gallery #{GALLERY_NUM}, {COLLECTION})...")
    shells_summary = build_ricketback_mesh()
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
        "source_scenery": "scenery/loop.glb",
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
        "comparison_vs_loop_glb": {
            "original_packed_triangles": ORIG_RAW_TRIS,
            "new_triangles": new_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": [0.7758, 0.5285, 1.0],
            "new_dims_blender_xyz_facing_neg_y": pf_json["dims_blender"],
        },
        "shells_summary": shells_summary,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering Color + Rec.709 Grayscale proof_sheet.png (including BOPIS Cart 2.0m vs loop.glb)...")
    render_proof_sheet(new_tris, red_pct)

    ok = (cs_res.returncode == 0) and (vm_res.returncode == 0) and bool(pf_json.get("all_passed"))
    if not ok:
        print(f"FAIL — cs={cs_res.returncode}, vm={vm_res.returncode}, pf_all_passed={pf_json.get('all_passed')}")
        sys.exit(1)
    print(f"DONE — {MODEL_ID} 100% PASS ({new_tris:,} tris, -{red_pct:.2f}% vs {ORIG_RAW_TRIS:,}t)!")


if __name__ == "__main__":
    main()
