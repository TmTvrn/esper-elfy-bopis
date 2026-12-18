#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Dinner Server (`dinner_server`)
Gallery Source #323 · Home: `bake` (`scenery/attic.glb`, max_m: 0.881, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,300 tris vs 2,490 raw -> ~48% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 39 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Politely bowing faceted ivory-porcelain cloche dome head (`cloche_dome`) with dark curved
    horizontal visor eye-slit, symmetrical terracotta heraldic lotus crest, oxidized copper rim,
    and chunky faceted hexagonal copper pull-ring handle (`ring_stem`, `cloche_ring`)
  - 4 stacked glowing amber-orange chafing-dish torso tiers (`tier_0..3`) with flared cream
    porcelain lotus-painted skirts, oxidized copper saucer lips, recessed incandescent hearth
    bowls, and 4 glowing peach-gold front dish-orbs (`orb_0..3`) set into dark-copper bezels
  - Continuous internal dark-copper spine column (`torso_core`) and beveled porcelain shoulder
    yoke (`shoulder_yoke`) connecting head, all 4 dish tiers, apron skirt, and both arms cleanly
  - Articulated 4-plate terraced porcelain hanging apron skirt (`apron_main`) tapering to a crisp
    shield point on Z = 0.000, clamped by 8 chunky copper side-hinge clasps (`clasp_r0..3`,
    `clasp_l0..3`) and flanked by 4 layered terracotta-and-sage hip tasset blades (`tasset_*`)
  - Articulated mechanical porcelain-and-copper butler arms: right arm (`shoulder_r`, `upper_arm_r`,
    `elbow_r`, `forearm_r`, `hand_r`) politely folded across the waist; left arm (`shoulder_l`,
    `upper_arm_l`, `elbow_l`, `forearm_l`, `wrist_l`, `palm_l`, `thumb_l`, `fingers_l`) extended
    in an inviting open-palm presenting gesture!
- Verified 6px UV gutter dilation (>= 15px inter-island spacing, 0 UV overlaps)
- Canonical -Y facing (+Z glTF), Z_min == 0.0, max_extent == 1.0
- Validates with check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12)
- Renders 2x5 Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dinner_server"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dinner_server.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "dinner_server"
DISPLAY_NAME = "Dinner Server"
GALLERY_NUM = 323
CATEGORY = "Bake"
SHELF_MAX_M = 0.881
ORIGINAL_RAW_TRIS = 2490
ORIGINAL_DIMS_BLENDER = [0.6180, 0.4597, 1.0000]
TEX_RES = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Hash / Procedural Noise Helpers (NumPy vectorized)
# ---------------------------------------------------------------------------
def _hash2(ix: np.ndarray, iy: np.ndarray, seed: int) -> np.ndarray:
    n = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1442695041) & 0x7FFFFFFF
    n = (n ^ (n >> 13)) * 1274126177
    n = (n ^ (n >> 16)) & 0x7FFFFFFF
    return n.astype(np.float32) / 2147483647.0


def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int, wrap_u: bool = False) -> np.ndarray:
    x = u * freq_u
    y = v * freq_v
    ix = np.floor(x).astype(np.int64)
    iy = np.floor(y).astype(np.int64)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    if wrap_u:
        p = max(1, int(round(freq_u)))
        ix0 = ix % p
        ix1 = (ix + 1) % p
    else:
        ix0 = ix
        ix1 = ix + 1
    n00 = _hash2(ix0, iy, seed)
    n10 = _hash2(ix1, iy, seed)
    n01 = _hash2(ix0, iy + 1, seed)
    n11 = _hash2(ix1, iy + 1, seed)
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def fbm_2d(u: np.ndarray, v: np.ndarray, fu: float, fv: float, octaves: int, seed: int, wrap_u: bool = False) -> np.ndarray:
    acc = np.zeros_like(u, dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        acc += amp * value_noise_2d(u, v, fu * (2 ** o), fv * (2 ** o), seed + o * 37, wrap_u=wrap_u)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lotus_motif_mask(dx: np.ndarray, dy: np.ndarray) -> np.ndarray:
    """
    Crisp stylized symmetrical terracotta lotus/fleur-de-lis emblem matching dinner_server.jpg!
    dx in [-1, 1] across motif width, dy in [-1, 1] across motif height.
    """
    ax = np.abs(dx)
    # Central tall diamond-spear petal
    c_petal = (1.0 - smoothstep(0.24, 0.30, ax + 0.32 * np.abs(dy - 0.10))) * smoothstep(-0.65, -0.50, dy) * (1.0 - smoothstep(0.82, 0.96, dy))
    # Flanking angled wing-petals (angled upward-outward like lotus leaves)
    w_x = ax - 0.42
    w_y = dy + 0.08 - 0.55 * (ax - 0.25)
    wing = (1.0 - smoothstep(0.24, 0.31, np.abs(w_x) * 0.85 + np.abs(w_y) * 0.95)) * smoothstep(0.14, 0.22, ax) * smoothstep(-0.60, -0.45, dy)
    # Small lower flared side-scrolls
    s_x = ax - 0.68
    s_y = dy + 0.46
    scroll = (1.0 - smoothstep(0.18, 0.25, np.abs(s_x) * 0.90 + np.abs(s_y) * 1.15)) * smoothstep(0.36, 0.44, ax)
    # Small ivory cutout diamond accent in center for authentic folk-ceramic feel
    hole = 1.0 - smoothstep(0.08, 0.13, ax * 1.1 + np.abs(dy + 0.18) * 1.1)
    m = np.maximum(np.maximum(c_petal, wing), scroll)
    return np.clip(m * (1.0 - 0.72 * hole), 0.0, 1.0)


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Primitives (Zero UV Overlap, Verified Outward Winding)
# ---------------------------------------------------------------------------
def signed_volume(verts: list, faces: list) -> float:
    vol = 0.0
    for a, b, c in faces:
        va, vb, vc = verts[a], verts[b], verts[c]
        vol += (
            va[0] * (vb[1] * vc[2] - vb[2] * vc[1])
            - va[1] * (vb[0] * vc[2] - vb[2] * vc[0])
            + va[2] * (vb[0] * vc[1] - vb[1] * vc[0])
        )
    return vol / 6.0


def verify_and_orient_shell(name: str, verts: list, faces: list, face_uvs: list, face_smooth: list):
    vol = signed_volume(verts, faces)
    if abs(vol) < 1e-11:
        raise RuntimeError(f"Shell {name} has near-zero signed volume ({vol})!")
    if vol < 0.0:
        faces = [(a, c, b) for a, b, c in faces]
        face_uvs = [(u0, u2, u1) for u0, u1, u2 in face_uvs]
        vol = -vol
    ec = {}
    for a, b, c in faces:
        for p, q in ((a, b), (b, c), (c, a)):
            k = (p, q) if p < q else (q, p)
            ec[k] = ec.get(k, 0) + 1
    bad = [k for k, cnt in ec.items() if cnt != 2]
    if bad:
        raise RuntimeError(f"Shell {name} has {len(bad)} non-manifold/boundary edges!")
    return verts, faces, face_uvs, face_smooth, vol


def transform_geom(geom, mat: Matrix):
    verts, faces, face_uvs, face_smooth = geom
    nverts = []
    for p in verts:
        q = mat @ Vector(p)
        nverts.append((float(q.x), float(q.y), float(q.z)))
    return nverts, faces, face_uvs, face_smooth


def make_closed_loft(rings: list, smooth: bool = False, smooth_caps: bool = False, v_vals: list = None):
    """
    Watertight closed manifold loft with strictly disjoint, zero-overlap UV mapping:
      - Side wall: U in [0.02, 0.98], V in [0.14, 0.86]
      - Bottom cap: U in [0.06, 0.44], V in [0.02, 0.11]
      - Top cap:    U in [0.56, 0.94], V in [0.89, 0.98]
    """
    n_rings = len(rings)
    n_seg = len(rings[0])
    verts = []
    for r in rings:
        for p in r:
            verts.append((float(p[0]), float(p[1]), float(p[2])))

    bot_c = tuple(sum(p[k] for p in rings[0]) / n_seg for k in range(3))
    top_c = tuple(sum(p[k] for p in rings[-1]) / n_seg for k in range(3))
    idx_bot = len(verts)
    verts.append(bot_c)
    idx_top = len(verts)
    verts.append(top_c)

    if v_vals is None:
        v_vals = [r / (n_rings - 1) for r in range(n_rings)]

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.14, 0.86

    for r in range(n_rings - 1):
        v0 = v_min + (v_max - v_min) * v_vals[r]
        v1 = v_min + (v_max - v_min) * v_vals[r + 1]
        base0, base1 = r * n_seg, (r + 1) * n_seg
        for s in range(n_seg):
            s_next = (s + 1) % n_seg
            u0 = u_min + (u_max - u_min) * (s / n_seg)
            u1 = u_min + (u_max - u_min) * ((s + 1) / n_seg)
            i00, i10 = base0 + s, base0 + s_next
            i01, i11 = base1 + s, base1 + s_next
            faces.append((i00, i10, i11))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(smooth)
            faces.append((i00, i11, i01))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(smooth)

    bc_u, bc_v, br_u, br_v = 0.25, 0.065, 0.17, 0.042
    for s in range(n_seg):
        s_next = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (bc_u + br_u * math.cos(a0), bc_v + br_v * math.sin(a0))
        uv1 = (bc_u + br_u * math.cos(a1), bc_v + br_v * math.sin(a1))
        faces.append((idx_bot, s_next, s))
        face_uvs.append(((bc_u, bc_v), uv1, uv0))
        face_smooth.append(smooth_caps)

    tc_u, tc_v, tr_u, tr_v = 0.75, 0.935, 0.17, 0.042
    top_base = (n_rings - 1) * n_seg
    for s in range(n_seg):
        s_next = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (tc_u + tr_u * math.cos(a0), tc_v + tr_v * math.sin(a0))
        uv1 = (tc_u + tr_u * math.cos(a1), tc_v + tr_v * math.sin(a1))
        faces.append((idx_top, top_base + s, top_base + s_next))
        face_uvs.append(((tc_u, tc_v), uv0, uv1))
        face_smooth.append(smooth_caps)

    return verts, faces, face_uvs, face_smooth


def make_box_12(hx: float, hy: float, hz: float):
    """Crisp 12-triangle watertight box with zero-overlap 3x2 UV layout."""
    verts = [
        (-hx, -hy, -hz), (+hx, -hy, -hz), (+hx, +hy, -hz), (-hx, +hy, -hz),
        (-hx, -hy, +hz), (+hx, -hy, +hz), (+hx, +hy, +hz), (-hx, +hy, +hz),
    ]
    quads = [
        (0, 1, 5, 4, (0.04, 0.04, 0.31, 0.46)),  # -Y front
        (2, 3, 7, 6, (0.36, 0.04, 0.63, 0.46)),  # +Y back
        (1, 2, 6, 5, (0.68, 0.04, 0.96, 0.46)),  # +X right
        (3, 0, 4, 7, (0.04, 0.54, 0.31, 0.96)),  # -X left
        (4, 5, 6, 7, (0.36, 0.54, 0.63, 0.96)),  # +Z top
        (3, 2, 1, 0, (0.68, 0.54, 0.96, 0.96)),  # -Z bottom
    ]
    faces, face_uvs, face_smooth = [], [], []
    for a, b, c, d, (u0, v0, u1, v1) in quads:
        faces.append((a, b, c))
        face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
        face_smooth.append(False)
        faces.append((a, c, d))
        face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        face_smooth.append(False)
    return verts, faces, face_uvs, face_smooth


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 8, n_lat: int = 4, smooth: bool = True):
    """Watertight ovoid/sphere shell with seam at +Y so U = 0.50 is dead-center front (-Y)."""
    cx, cy, cz = center
    rings = []
    lats = np.linspace(-0.40 * math.pi, 0.40 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        z = cz + rz * sp
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ring.append((cx + r_x * math.cos(ang), cy + r_y * math.sin(ang), z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def make_vertical_ring(maj_rx: float, maj_rz: float, min_r: float, min_y: float, n_maj: int = 6, n_min: int = 4):
    """Watertight chunky faceted copper serving-lid pull-ring standing upright in the X-Z plane!"""
    verts = []
    for i in range(n_maj):
        # Slightly wider trapezoidal/hexagonal handle profile matching dinner_server.jpg!
        th = 2.0 * math.pi * i / n_maj + math.pi / n_maj
        ct, st = math.cos(th), math.sin(th)
        widen = 1.12 if st > 0.0 else 0.88
        cx, cz = maj_rx * widen * ct, maj_rz * st
        nx, nz = ct, st
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            verts.append((cx + nx * (min_r * cp), min_y * sp, cz + nz * (min_r * cp)))

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.02, 0.98
    for i in range(n_maj):
        i_next = (i + 1) % n_maj
        u0 = u_min + (u_max - u_min) * (i / n_maj)
        u1 = u_min + (u_max - u_min) * ((i + 1) / n_maj)
        for j in range(n_min):
            j_next = (j + 1) % n_min
            v0 = v_min + (v_max - v_min) * (j / n_min)
            v1 = v_min + (v_max - v_min) * ((j + 1) / n_min)
            a = i * n_min + j
            b = i_next * n_min + j
            c = i_next * n_min + j_next
            d = i * n_min + j_next
            faces.append((a, b, c))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(False)
            faces.append((a, c, d))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(False)
    return verts, faces, face_uvs, face_smooth


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 4, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.25 * math.pi, smooth: bool = False, smooth_caps: bool = False):
    """Watertight closed tube loft along a 3D centerline using parallel-transport frames."""
    n = len(spine_pts)
    pts = [Vector(p) for p in spine_pts]
    tangents = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tangents.append(t.normalized())

    t0 = tangents[0]
    u_ref = ref_up.normalized()
    if abs(t0.dot(u_ref)) > 0.92:
        u_ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 0.0, 1.0))
    b1 = (u_ref - t0 * u_ref.dot(t0)).normalized()
    b0 = b1.cross(t0).normalized()
    if b0.cross(b1).dot(t0) < 0:
        b0 = -b0

    rings = []
    for i in range(n):
        if i > 0:
            ti_prev, ti = tangents[i - 1], tangents[i]
            axis = ti_prev.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, ti_prev.dot(ti))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                b0 = (rot @ b0).normalized()
                b1 = (rot @ b1).normalized()
            b1 = (b1 - ti * b1.dot(ti)).normalized()
            b0 = b1.cross(ti).normalized()
            if b0.cross(b1).dot(ti) < 0:
                b0 = -b0

        rx, ry = radii_xy[i]
        ring = []
        for s in range(n_seg):
            ang = seam_angle + 2.0 * math.pi * s / n_seg
            p = pts[i] + b0 * (rx * math.cos(ang)) + b1 * (ry * math.sin(ang))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth_caps)


def make_cylinder_drum(center: Vector, axis: Vector, radius: float, half_len: float, n_seg: int = 6):
    """Chunky beveled riveted copper mechanical joint drum oriented along `axis`."""
    ax = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    b0 = (ref - ax * ref.dot(ax)).normalized()
    b1 = ax.cross(b0).normalized()
    rings = []
    for t_len, r_mul in [(-half_len, 0.78), (-half_len * 0.55, 1.0), (+half_len * 0.55, 1.0), (+half_len, 0.78)]:
        c = center + ax * t_len
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + b0 * (radius * r_mul * math.cos(a)) + b1 * (radius * r_mul * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


def make_cloche_dome_local(rx: float = 0.162, ry: float = 0.156, n_seg: int = 10):
    """Faceted porcelain serving-cloche bell dome with seam at +Y so U = 0.50 is dead-center front (-Y)."""
    # (z_local, scale_r, v_val)
    profile = [
        (-0.022, 0.96, 0.00),  # copper base lip underside
        (-0.004, 1.02, 0.14),  # copper rim flare
        (0.056,  0.94, 0.44),  # main porcelain visor band
        (0.112,  0.65, 0.78),  # upper dome shoulder (heraldic lotus band)
        (0.142,  0.24, 1.00),  # copper apex crown collar
    ]
    rings = []
    v_vals = []
    for z, sc, vv in profile:
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ring.append((rx * sc * math.cos(ang), ry * sc * math.sin(ang), z))
        rings.append(ring)
        v_vals.append(vv)
    return make_closed_loft(rings, smooth=False, smooth_caps=False, v_vals=v_vals)


def make_chafing_tier_local(rx: float, ry: float, skirt_h: float = 0.036, dish_depth: float = 0.014, n_seg: int = 8):
    """
    Faceted chafing-dish torso tier with seam at +Y (U = 0.50 is front -Y):
      - Ring 0 -> 1: flared porcelain lampshade skirt (wider at bottom, narrows to copper rim)
      - Ring 1 -> 2: raised oxidized copper saucer rim lip
      - Ring 2 -> 3: recessed glowing amber-orange concave dish platter floor
      - Top cap closes cleanly across center above bottom cap (strictly non-self-intersecting!).
    """
    profile = [
        (-skirt_h,           1.06, 0.00),  # bottom flared copper-trimmed skirt edge
        (0.006,              0.94, 0.48),  # top of porcelain skirt / outer copper saucer lip
        (0.012,              0.84, 0.62),  # inner edge of raised copper saucer lip
        (0.012 - dish_depth, 0.38, 1.00),  # recessed glowing orange hearth dish floor
    ]
    rings = []
    v_vals = []
    for z, sc, vv in profile:
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ring.append((rx * sc * math.cos(ang), ry * sc * math.sin(ang), z))
        rings.append(ring)
        v_vals.append(vv)
    return make_closed_loft(rings, smooth=False, smooth_caps=False, v_vals=v_vals)


# ---------------------------------------------------------------------------
# Dinner Server 3D Sculpt Assembly (39 Watertight Manifold Shells)
# ---------------------------------------------------------------------------
def build_all_shells() -> list:
    shells = []

    def add_shell(name: str, role: str, geom, meta: dict = None):
        v, f, uv, sm = geom
        v, f, uv, sm, vol = verify_and_orient_shell(name, v, f, uv, sm)
        shells.append({
            "name": name,
            "role": role,
            "verts": v,
            "faces": f,
            "face_uvs": uv,
            "face_smooth": sm,
            "vol": vol,
            "meta": meta or {},
        })

    # =========================================================================
    # 1. ARTICULATED 4-PLATE HANGING PORCELAIN APRON SKIRT (Tip on Z = 0.000!)
    # =========================================================================
    # Seam at +Y (U=0.50 is dead-center front -Y), 6-sided faceted architectural shield!
    apron_spec = [
        # (z, rx, ry, y_center, v_val)
        (0.000, 0.010, 0.008, 0.056, 0.00),  # sharp shield point resting cleanly at Z = 0.000
        (0.058, 0.098, 0.068, 0.054, 0.15),  # bottom pointed chevron plate flare (Plate 4)
        (0.146, 0.106, 0.072, 0.052, 0.35),  # top of Plate 4
        (0.154, 0.115, 0.078, 0.050, 0.39),  # stepped overhang edge of Plate 3
        (0.240, 0.110, 0.076, 0.048, 0.58),  # top of Plate 3
        (0.248, 0.120, 0.082, 0.046, 0.62),  # stepped overhang edge of Plate 2
        (0.334, 0.116, 0.080, 0.044, 0.80),  # top of Plate 2
        (0.342, 0.125, 0.086, 0.042, 0.84),  # stepped overhang edge of Plate 1 (waist)
        (0.440, 0.116, 0.084, 0.040, 1.00),  # anchored firmly inside tier_0 & torso_core!
    ]
    apron_rings, apron_vs = [], []
    shield_angs = [
        math.radians(90.0),    # +Y back seam
        math.radians(150.0),   # rear-left (-X, +Y)
        math.radians(218.0),   # front-left (-X, -Y)
        math.radians(270.0),   # front center (-Y) -> U = 0.50!
        math.radians(322.0),   # front-right (+X, -Y)
        math.radians(30.0),    # rear-right (+X, +Y)
    ]
    for z, rx, ry, yc, vv in apron_spec:
        ring = []
        for ang in shield_angs:
            ring.append((rx * math.cos(ang), yc + ry * math.sin(ang), z))
        apron_rings.append(ring)
        apron_vs.append(vv)
    add_shell("apron_main", "porcelain_apron", make_closed_loft(apron_rings, smooth=False, v_vals=apron_vs))

    # 8 Chunky Copper Side-Hinge Clasps along left & right edges of the 4 apron plates!
    clasp_zs = [0.104, 0.198, 0.292, 0.386]
    for ci, cz in enumerate(clasp_zs):
        t_h = ci / 3.0
        for side, sgn in (("r", -1.0), ("l", 1.0)):
            cx = sgn * (0.082 + 0.015 * t_h)
            cy = 0.010 - 0.008 * t_h
            m_cl = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(sgn * math.radians(18.0), 4, "Z")
            add_shell(f"clasp_{side}{ci}", "copper_hw", transform_geom(make_box_12(0.016, 0.016, 0.015), m_cl))

    # 4 Layered Terracotta Side-Tasset Blades (broad tailored hip flaps framing the apron!)
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        # Upper outer shorter pointed flap
        t_up_pts = [
            (sgn * 0.102, 0.036, 0.422),   # rooted firmly inside waist of apron_main!
            (sgn * 0.140, 0.042, 0.330),   # tailored flared hip flap
            (sgn * 0.156, 0.050, 0.264),   # crisp pointed tip
        ]
        add_shell(f"tasset_{side}_up", "terracotta_tasset", build_frame_tube(
            t_up_pts, [(0.014, 0.048), (0.014, 0.058), (0.006, 0.012)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))
        # Lower slightly longer pointed flap tucked neatly behind/below upper flap
        t_lo_pts = [
            (sgn * 0.096, 0.050, 0.358),   # rooted inside apron_main!
            (sgn * 0.134, 0.058, 0.268),   # flared lower blade
            (sgn * 0.150, 0.066, 0.196),   # crisp pointed tip
        ]
        add_shell(f"tasset_{side}_lo", "terracotta_tasset", build_frame_tube(
            t_lo_pts, [(0.012, 0.044), (0.012, 0.052), (0.006, 0.012)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 2. INTERNAL DARK-COPPER SPINE CORE & PORCELAIN SHOULDER YOKE
    # =========================================================================
    # Continuous dark-copper core linking apron_main -> all 4 dish tiers -> shoulder_yoke -> cloche_dome!
    core_pts = [
        (0.0,  0.044, 0.365),  # anchored deep inside apron_main
        (0.0,  0.054, 0.480),  # rear/center of tier_0..1 (set slightly back so glowing bowls stay deep!)
        (0.0,  0.042, 0.595),  # rear/center of tier_1..2
        (0.0,  0.016, 0.720),  # rear/center of tier_2..3 & shoulder_yoke
        (0.0, -0.046, 0.855),  # anchored cleanly up inside cloche_dome!
    ]
    core_rads = [(0.056, 0.042), (0.064, 0.044), (0.068, 0.046), (0.068, 0.046), (0.050, 0.042)]
    add_shell("torso_core", "copper_core", build_frame_tube(
        core_pts, core_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))

    # Chunky faceted cream-porcelain mechanical shoulder yoke block bridging torso_core to both shoulders!
    yoke_pts = [
        (-0.184, 0.042, 0.715),
        (-0.088, 0.058, 0.742),
        (+0.088, 0.058, 0.734),
        (+0.172, 0.045, 0.705),
    ]
    yoke_rads = [(0.038, 0.046), (0.054, 0.060), (0.054, 0.060), (0.038, 0.046)]
    add_shell("shoulder_yoke", "porcelain_yoke", build_frame_tube(
        yoke_pts, yoke_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
    ))

    # =========================================================================
    # 3. 4 STACKED GLOWING CHAFING-DISH TIERS & 4 GLOWING FRONT ORBS
    # =========================================================================
    # Open glowing hearth dish gaps so all 4 glowing orange bowls & pearl orbs shine cleanly!
    tier_specs = [
        # (idx, center_xyz, rx, ry, skirt_h, pitch_deg, orb_xyz, orb_r)
        (0, (0.0,  0.028, 0.445), 0.122, 0.110, 0.030,  9.0, (0.0, -0.052, 0.480), 0.026),
        (1, (0.0,  0.008, 0.534), 0.136, 0.122, 0.036, 13.0, (0.0, -0.075, 0.572), 0.028),
        (2, (0.0, -0.016, 0.628), 0.148, 0.132, 0.038, 17.0, (0.0, -0.100, 0.668), 0.030),
        (3, (0.0, -0.046, 0.728), 0.156, 0.140, 0.040, 21.0, (0.0, -0.126, 0.782), 0.034),
    ]
    for idx, cpos, rx, ry, sh, pitch, opos, orad in tier_specs:
        m_tier = Matrix.Translation(cpos) @ Matrix.Rotation(math.radians(pitch), 4, "X")
        add_shell(
            f"tier_{idx}", "chafing_tier",
            transform_geom(make_chafing_tier_local(rx, ry, skirt_h=sh, dish_depth=0.015, n_seg=8), m_tier)
        )
        # Glowing central dish orb projecting clearly forward while its copper rear socket anchors into torso_core!
        m_orb = Matrix.Translation((opos[0], opos[1] + 0.050, opos[2])) @ Matrix.Rotation(math.radians(pitch), 4, "X")
        add_shell(
            f"orb_{idx}", "glow_orb",
            transform_geom(make_ellipsoid_shell((0.0, 0.0, 0.0), rx=orad, ry=orad * 3.4, rz=orad * 0.94, n_seg=6, n_lat=3, smooth=True), m_orb)
        )

    # =========================================================================
    # 4. BOWING PORCELAIN CLOCHE DOME HEAD & CHUNKY COPPER PULL-RING HANDLE
    # =========================================================================
    head_pitch = math.radians(26.0)
    head_roll = math.radians(-4.5)  # Gracious polite butler head-tilt matching dinner_server.jpg!
    head_center = Vector((0.008, -0.095, 0.828))
    m_head = Matrix.Translation(head_center) @ Matrix.Rotation(head_roll, 4, "Y") @ Matrix.Rotation(head_pitch, 4, "X")
    add_shell("cloche_dome", "cloche_head", transform_geom(make_cloche_dome_local(rx=0.162, ry=0.156, n_seg=10), m_head))

    # Small copper finial boss anchoring cloche_ring cleanly onto dome crown!
    stem_rings = []
    for z_l, r_l in [(0.126, 0.028), (0.156, 0.017)]:
        ring = []
        for s in range(6):
            a = 2.0 * math.pi * s / 6
            ring.append((r_l * math.cos(a), r_l * math.sin(a), z_l))
        stem_rings.append(ring)
    add_shell("ring_stem", "copper_hw", transform_geom(make_closed_loft(stem_rings, smooth=False), m_head))

    # Chunky upright faceted copper pull-ring handle!
    m_ring = m_head @ Matrix.Translation((0.0, 0.0, 0.184))
    add_shell("cloche_ring", "copper_hw", transform_geom(
        make_vertical_ring(maj_rx=0.038, maj_rz=0.034, min_r=0.011, min_y=0.013, n_maj=6, n_min=4), m_ring
    ))

    # =========================================================================
    # 5. RIGHT ARM (VIEWER LEFT, -X) — POLITELY FOLDED ACROSS WAIST
    # =========================================================================
    sh_r = Vector((-0.195, 0.022, 0.718))
    el_r = Vector((-0.268, -0.012, 0.535))
    wr_r = Vector((-0.136, -0.106, 0.405))
    ha_r_mid = Vector((-0.070, -0.124, 0.386))
    ha_r_tip = Vector((-0.006, -0.120, 0.370))

    add_shell("shoulder_r", "copper_joint", make_cylinder_drum(sh_r, Vector((1.0, -0.25, 0.15)), radius=0.040, half_len=0.034, n_seg=6))
    add_shell("upper_arm_r", "porcelain_limb", build_frame_tube(
        [sh_r + Vector((-0.010, -0.005, -0.015)), el_r + Vector((0.006, 0.004, 0.010))],
        [(0.024, 0.024), (0.020, 0.020)], n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("elbow_r", "copper_joint", make_cylinder_drum(el_r, Vector((0.25, 0.96, 0.05)), radius=0.033, half_len=0.025, n_seg=6))
    add_shell("forearm_r", "porcelain_forearm", build_frame_tube(
        [el_r + Vector((0.008, -0.008, -0.008)), wr_r + Vector((-0.006, 0.004, 0.006))],
        [(0.025, 0.022), (0.028, 0.022)], n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Polite flat folded butler hand resting squarely across the top of the apron!
    add_shell("hand_r", "butler_hand", build_frame_tube(
        [wr_r + Vector((-0.010, 0.006, 0.004)), ha_r_mid, ha_r_tip],
        [(0.024, 0.014), (0.031, 0.013), (0.021, 0.009)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 6. LEFT ARM (VIEWER RIGHT, +X) — INVITING OPEN-PALM PRESENTING GESTURE!
    # =========================================================================
    sh_l = Vector((+0.180, 0.028, 0.702))
    el_l = Vector((+0.220, -0.006, 0.528))
    wr_l = Vector((+0.332, -0.068, 0.602))
    pm_l0 = Vector((+0.345, -0.072, 0.608))
    pm_l1 = Vector((+0.404, -0.088, 0.625))

    add_shell("shoulder_l", "copper_joint", make_cylinder_drum(sh_l, Vector((1.0, 0.20, -0.10)), radius=0.038, half_len=0.032, n_seg=6))
    add_shell("upper_arm_l", "porcelain_limb", build_frame_tube(
        [sh_l + Vector((0.006, -0.006, -0.015)), el_l + Vector((-0.004, 0.004, 0.010))],
        [(0.022, 0.022), (0.019, 0.019)], n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("elbow_l", "copper_joint", make_cylinder_drum(el_l, Vector((-0.25, 0.96, 0.05)), radius=0.033, half_len=0.025, n_seg=6))
    add_shell("forearm_l", "porcelain_forearm", build_frame_tube(
        [el_l + Vector((0.010, -0.006, 0.006)), wr_l],
        [(0.028, 0.023), (0.020, 0.017)], n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("wrist_l", "copper_hw", build_frame_tube(
        [wr_l + Vector((-0.012, 0.006, -0.006)), pm_l0 + Vector((0.012, -0.004, 0.004))],
        [(0.021, 0.017), (0.021, 0.017)], n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Presenting hand palm (bolder & super readable at 2.0m shelf distance!)
    add_shell("palm_l", "porcelain_palm", build_frame_tube(
        [pm_l0, pm_l1],
        [(0.028, 0.014), (0.034, 0.014)], n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Upturned welcoming thumb jutting cleanly off upper edge of palm_l!
    add_shell("thumb_l", "porcelain_limb", build_frame_tube(
        [Vector((+0.372, -0.080, 0.628)), Vector((+0.432, -0.084, 0.684))],
        [(0.014, 0.011), (0.009, 0.008)], n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Gently cupped welcoming butler fingers extending off front edge of palm_l!
    add_shell("fingers_l", "butler_hand", build_frame_tube(
        [Vector((+0.394, -0.086, 0.616)), Vector((+0.440, -0.094, 0.626)), Vector((+0.474, -0.098, 0.646))],
        [(0.029, 0.012), (0.027, 0.010), (0.019, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    return shells


# ---------------------------------------------------------------------------
# Normalize World Coordinates (Z_min == 0.0, max_extent == 1.0, centered XY)
# ---------------------------------------------------------------------------
def normalize_shells(shells: list) -> dict:
    xs, ys, zs = [], [], []
    for s in shells:
        for x, y, z in s["verts"]:
            xs.append(x)
            ys.append(y)
            zs.append(z)
    xmin, xmax = min(xs), max(xs)
    ymin, ymax = min(ys), max(ys)
    zmin, zmax = min(zs), max(zs)
    cx = 0.5 * (xmin + xmax)
    cy = 0.5 * (ymin + ymax)
    dx, dy, dz = xmax - xmin, ymax - ymin, zmax - zmin
    scale = 1.0 / max(dx, dy, dz)

    for s in shells:
        s["verts"] = [((x - cx) * scale, (y - cy) * scale, (z - zmin) * scale) for x, y, z in s["verts"]]
        s["vol"] = s["vol"] * (scale ** 3)

    return {
        "scale": scale,
        "dims_blender": [round(dx * scale, 6), round(dy * scale, 6), round(dz * scale, 6)],
        "bbox_min": [round(-0.5 * dx * scale, 6), round(-0.5 * dy * scale, 6), 0.0],
        "bbox_max": [round(0.5 * dx * scale, 6), round(0.5 * dy * scale, 6), round(dz * scale, 6)],
    }


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Layout (>= 15px Inter-Island Gutters!)
# ---------------------------------------------------------------------------
def build_uv_layout(shells: list) -> dict:
    layout = {}

    def place_row(names: list, v0: float, v1: float, gap_u: float = 0.016, u_start: float = 0.012, u_end: float = 0.988):
        n = len(names)
        total_w = (u_end - u_start) - gap_u * (n - 1)
        w = total_w / n
        for idx, nm in enumerate(names):
            a = u_start + idx * (w + gap_u)
            layout[nm] = (a, v0, a + w, v1)

    # Row 1: Huge Hero Focal Tiles — Cloche Dome Head & 4-Plate Lotus Apron (V = 0.660..0.988, 336px tall!)
    layout["cloche_dome"] = (0.012, 0.660, 0.486, 0.988)
    layout["apron_main"]  = (0.502, 0.660, 0.988, 0.988)

    # Row 2: 4 Glowing Chafing-Dish Torso Tiers (V = 0.460..0.644, 188px tall!)
    place_row(["tier_0", "tier_1", "tier_2", "tier_3"], 0.460, 0.644, gap_u=0.016)

    # Row 3: Spine Core, Shoulder Yoke, 4 Terracotta Side Tassets, Cloche Pull-Ring (7 tiles, V = 0.310..0.444)
    place_row([
        "torso_core", "shoulder_yoke", "tasset_r_up", "tasset_r_lo",
        "tasset_l_up", "tasset_l_lo", "cloche_ring"
    ], 0.310, 0.444, gap_u=0.016)

    # Row 4: 4 Glowing Front Orbs + Porcelain Arms, Forearms, Hands & Palm (10 tiles, V = 0.185..0.294)
    place_row([
        "orb_0", "orb_1", "orb_2", "orb_3",
        "upper_arm_r", "forearm_r", "hand_r", "upper_arm_l", "forearm_l", "palm_l"
    ], 0.185, 0.294, gap_u=0.0155)

    # Row 5: Mechanical Copper Joints, Wrist, Thumb, Presenting Fingers, Ring Stem (8 tiles, V = 0.088..0.169)
    place_row([
        "shoulder_r", "elbow_r", "shoulder_l", "elbow_l",
        "wrist_l", "thumb_l", "fingers_l", "ring_stem"
    ], 0.088, 0.169, gap_u=0.016)

    # Row 6: All 8 Chunky Apron Copper Hinge Clasps (8 tiles, V = 0.012..0.072)
    place_row(
        [f"clasp_r{i}" for i in range(4)] + [f"clasp_l{i}" for i in range(4)],
        0.012, 0.072, gap_u=0.016
    )

    shell_names = [s["name"] for s in shells]
    missing = set(shell_names) - set(layout.keys())
    if missing:
        raise RuntimeError(f"Missing UV rectangles for shells: {sorted(missing)}")

    min_gutter_px = 9999.0
    items = list(layout.items())
    for i in range(len(items)):
        n1, (a0, b0, a1, b1) = items[i]
        for j in range(i + 1, len(items)):
            n2, (c0, d0, c1, d1) = items[j]
            dx = max(0.0, max(c0 - a1, a0 - c1))
            dy = max(0.0, max(d0 - b1, b0 - d1))
            dist_px = max(dx, dy) * TEX_RES
            if dist_px < min_gutter_px:
                min_gutter_px = dist_px
            if dist_px < 13.5:
                raise RuntimeError(f"UV tiles {n1} and {n2} too close ({dist_px:.1f}px < 14px)!")
    print(f"      UV Atlas verified: {len(items)} disjoint tiles, min inter-island gutter = {min_gutter_px:.1f}px (>= 14px)")
    return layout


def combine_shells(shells: list, layout: dict):
    all_verts, all_faces, all_uvs, all_smooth, shells_meta = [], [], [], [], []
    for s in shells:
        u0, v0, u1, v1 = layout[s["name"]]
        du, dv = u1 - u0, v1 - v0
        v_off = len(all_verts)
        all_verts.extend(s["verts"])
        for f, fuv, sm in zip(s["faces"], s["face_uvs"], s["face_smooth"]):
            all_faces.append((f[0] + v_off, f[1] + v_off, f[2] + v_off))
            all_uvs.append(tuple((u0 + u * du, v0 + v * dv) for u, v in fuv))
            all_smooth.append(sm)
        shells_meta.append({
            "name": s["name"],
            "role": s["role"],
            "verts": len(s["verts"]),
            "tris": len(s["faces"]),
            "vol": round(s["vol"], 8),
            "rect": [round(u0, 5), round(v0, 5), round(u1, 5), round(v1, 5)],
            "meta": s["meta"],
        })
    return all_verts, all_faces, all_uvs, all_smooth, shells_meta


# ---------------------------------------------------------------------------
# Procedural 4x1K PBR Texture Synthesis + 6px Gutter Dilation
# ---------------------------------------------------------------------------
def dilate_rgb(img: np.ndarray, mask: np.ndarray, iters: int = 6) -> np.ndarray:
    out = img.copy()
    filled = mask.copy()
    H, W = mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(iters):
        acc = np.zeros_like(out)
        cnt = np.zeros((H, W, 1), dtype=np.float32)
        for dy, dx in shifts:
            src_m = np.zeros_like(filled)
            src_c = np.zeros_like(out)
            y0s, y1s = max(0, -dy), min(H, H - dy)
            x0s, x1s = max(0, -dx), min(W, W - dx)
            y0d, y1d = max(0, dy), min(H, H + dy)
            x0d, x1d = max(0, dx), min(W, W + dx)
            src_m[y0d:y1d, x0d:x1d] = filled[y0s:y1s, x0s:x1s]
            src_c[y0d:y1d, x0d:x1d] = out[y0s:y1s, x0s:x1s]
            w = src_m[..., None].astype(np.float32)
            acc += src_c * w
            cnt += w
        need = (~filled) & (cnt[..., 0] > 0.5)
        out[need] = acc[need] / np.maximum(cnt[need], 1.0)
        filled[need] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = np.gradient(height, axis=1) * strength
    gy = np.gradient(height, axis=0) * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 weathered ivory-porcelain enamel, terracotta-vermilion folk lotus crests,
    muted sage-olive trim bands, hammered oxidized copper hardware with riveted joint caps,
    terracotta hip tassets, dark cloche visor slit, and warm glowing amber-orange chafing-dish
    hearth bowls + glowing pearl orbs!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.76, 0.71, 0.59), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.52, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    PORC_LIGHT    = np.array([0.665, 0.605, 0.485], dtype=np.float32)  # Aged warm parchment-ivory porcelain highlight
    PORC_WEATHER  = np.array([0.395, 0.340, 0.255], dtype=np.float32)  # Warm antique sepia porcelain edge patina & grime
    SAGE_TRIM     = np.array([0.355, 0.395, 0.315], dtype=np.float32)  # Muted sage-olive painted border stripe
    LOTUS_RUST    = np.array([0.685, 0.295, 0.195], dtype=np.float32)  # Bold terracotta-vermilion floral crest!
    TASSET_RED    = np.array([0.505, 0.215, 0.150], dtype=np.float32)  # Rich weathered terracotta hip tasset
    TASSET_DARK   = np.array([0.275, 0.110, 0.080], dtype=np.float32)  # Deep shaded terracotta tasset fold
    COPPER_BRIGHT = np.array([0.585, 0.330, 0.205], dtype=np.float32)  # Hammered burnished warm copper
    COPPER_DARK   = np.array([0.225, 0.112, 0.075], dtype=np.float32)  # Oxidized dark bronze-copper crevice
    VISOR_SLIT    = np.array([0.115, 0.025, 0.028], dtype=np.float32)  # Deep dark-maroon cloche eye-slit
    HEARTH_AMBER  = np.array([1.000, 0.505, 0.180], dtype=np.float32)  # Warm glowing orange dish-warmer hearth!
    HEARTH_PEACH  = np.array([1.000, 0.805, 0.485], dtype=np.float32)  # Bright incandescent dish/orb core!

    for idx, sm in enumerate(shells_meta):
        name = sm["name"]
        role = sm["role"]
        u0, v0, u1, v1 = layout[name]
        x0 = max(0, int(math.floor(u0 * R)))
        x1 = min(R, int(math.ceil(u1 * R)))
        ry0 = max(0, int(math.floor((1.0 - v1) * R)))
        ry1 = min(R, int(math.ceil((1.0 - v0) * R)))
        h_px, w_px = ry1 - ry0, x1 - x0
        if h_px <= 0 or w_px <= 0:
            continue

        uu = np.linspace(0.0, 1.0, w_px, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h_px, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h_px, w_px))
        V = np.broadcast_to(vv, (h_px, w_px))

        seed = 4300 + idx * 41
        wrap = role in ("cloche_head", "chafing_tier", "porcelain_apron", "glow_orb", "copper_core")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        grime_n = fbm_2d(U, V, 18.0, 18.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 31, wrap_u=wrap)

        # Shared aged porcelain ceramic base (warm antique parchment with sepia patina & fine glaze crazing)
        t_porc = np.clip(0.24 + 0.48 * soft_n + 0.26 * grime_n, 0.0, 1.0)
        porc_base = PORC_WEATHER * (1.0 - t_porc[..., None]) + PORC_LIGHT * t_porc[..., None]
        craze = 1.0 - smoothstep(0.012, 0.036, np.abs(grime_n - 0.50))
        porc_base = porc_base * (1.0 - 0.24 * craze[..., None]) + PORC_WEATHER * (0.24 * craze[..., None])

        # Shared hammered oxidized copper base
        t_cop = np.clip(0.24 + 0.46 * soft_n + 0.30 * fine_n, 0.0, 1.0)
        copper_base = COPPER_DARK * (1.0 - t_cop[..., None]) + COPPER_BRIGHT * t_cop[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "cloche_head":
            # Side wall: V in [0.14..0.86], U=0.50 is dead-center front (-Y)!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = porc_base.copy()

            # Lower copper rim (vn < 0.15) & upper copper crown collar (vn > 0.88) + caps!
            is_cap = (V < 0.125) | (V > 0.875)
            cop_band = np.clip(
                (1.0 - smoothstep(0.13, 0.165, vn)) + smoothstep(0.86, 0.90, vn) + is_cap.astype(np.float32),
                0.0, 1.0
            )
            # Vertical panel seam lines & sage-olive decorative border stripes flanking front & sides!
            sage_m = np.zeros_like(U)
            for su in (0.31, 0.69, 0.12, 0.88):
                sage_m = np.maximum(sage_m, 1.0 - smoothstep(0.016, 0.025, np.abs(U - su)))
            # Horizontal sage collar accent just below copper apex
            sage_top = (1.0 - smoothstep(0.032, 0.048, np.abs(vn - 0.80))) * (0.45 + 0.55 * (1.0 - smoothstep(0.06, 0.14, np.abs(U - 0.50))))
            sage_m = np.clip(np.maximum(sage_m * smoothstep(0.18, 0.24, vn) * (1.0 - smoothstep(0.82, 0.87, vn)), sage_top), 0.0, 1.0)

            # Bold symmetrical terracotta heraldic lotus emblem dead-center front above visor + side/back repeats!
            lotus_m = np.zeros_like(U)
            for cu, sx in ((0.50, 0.132), (0.21, 0.095), (0.79, 0.095)):
                dx = (U - cu) / sx
                dy = (vn - 0.62) / 0.22
                lotus_m = np.maximum(lotus_m, lotus_motif_mask(dx, dy))
            # Thin terracotta dome top ring band right under apex
            lotus_ring = (1.0 - smoothstep(0.018, 0.030, np.abs(vn - 0.85)))
            lotus_m = np.clip(np.maximum(lotus_m, lotus_ring * 0.88), 0.0, 1.0)

            # Iconic dark horizontal slightly curved butler VISOR EYE-SLIT dead-center front (U=0.50, vn=0.26..0.34)!
            vx = (U - 0.50) / 0.118
            v_curve = 0.295 - 0.028 * (1.0 - np.clip(vx, -1.0, 1.0) ** 2)
            visor_m = (1.0 - smoothstep(0.84, 0.96, np.abs(vx))) * (1.0 - smoothstep(0.026, 0.040, np.abs(vn - v_curve)))
            visor_rim = (1.0 - smoothstep(0.90, 1.06, np.abs(vx))) * (1.0 - smoothstep(0.042, 0.062, np.abs(vn - v_curve)))

            # Warm dark-orange subtle glow reflected onto bottom cap underside of the cloche dome!
            is_bot_cap = (V < 0.125).astype(np.float32)

            col = col * (1.0 - 0.82 * sage_m[..., None]) + SAGE_TRIM * (0.82 * sage_m[..., None])
            col = col * (1.0 - 0.92 * lotus_m[..., None]) + LOTUS_RUST * (0.92 * lotus_m[..., None])
            col = col * (1.0 - 0.60 * visor_rim[..., None]) + COPPER_DARK * (0.60 * visor_rim[..., None])
            col = col * (1.0 - 0.97 * visor_m[..., None]) + VISOR_SLIT * (0.97 * visor_m[..., None])
            col = col * (1.0 - cop_band[..., None]) + copper_base * cop_band[..., None]
            # Warm bounce under the dome lip
            col = col * (1.0 - 0.52 * is_bot_cap[..., None]) + HEARTH_AMBER * (0.52 * is_bot_cap[..., None])

            tile_col = col
            tile_em = HEARTH_AMBER * (is_bot_cap[..., None] * 0.25)
            tile_ao = np.clip(0.64 + 0.30 * soft_n - 0.54 * visor_m - 0.22 * visor_rim, 0.16, 1.0)
            tile_rough = np.clip(0.46 * (1.0 - cop_band) + 0.34 * cop_band + 0.14 * grime_n - 0.12 * visor_m, 0.20, 0.78)
            tile_metal = np.clip(0.84 * cop_band * (1.0 - is_bot_cap * 0.5), 0.0, 0.90)
            tile_h = np.clip(0.50 + 0.14 * cop_band + 0.08 * lotus_m - 0.44 * visor_m - 0.18 * visor_rim, 0.0, 1.0)

        elif role == "chafing_tier":
            # Profile v_vals: [0.00..0.48] outer flared porcelain skirt, [0.48..0.62] copper lip, [0.62..1.00] & top cap glowing hearth!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            is_top_cap = (V > 0.875).astype(np.float32)
            is_bot_cap = (V < 0.125).astype(np.float32)

            col = porc_base.copy()
            # Sage vertical border accents & 3 bold terracotta lotus crests around the flared porcelain skirt!
            lotus_m = np.zeros_like(U)
            sage_m = np.zeros_like(U)
            for cu in (0.20, 0.50, 0.80):
                dx = (U - cu) / 0.102
                dy = (vn - 0.27) / 0.17
                lotus_m = np.maximum(lotus_m, lotus_motif_mask(dx, dy))
            for su in (0.06, 0.35, 0.65, 0.94):
                sage_m = np.maximum(sage_m, (1.0 - smoothstep(0.014, 0.022, np.abs(U - su))) * smoothstep(0.07, 0.13, vn) * (1.0 - smoothstep(0.42, 0.47, vn)))

            # Bottom thin copper rim (vn < 0.09) + upper saucer copper lip (vn in 0.44..0.63)
            cop_bot = 1.0 - smoothstep(0.075, 0.105, vn)
            cop_lip = smoothstep(0.43, 0.47, vn) * (1.0 - smoothstep(0.61, 0.65, vn))
            cop_m = np.clip(np.maximum(np.maximum(cop_bot, cop_lip), is_bot_cap), 0.0, 1.0)

            # Glowing amber-orange hearth bowl interior (vn > 0.62 AND top cap!)
            hearth_m = np.clip(np.maximum(smoothstep(0.62, 0.68, vn) * (1.0 - is_bot_cap), is_top_cap), 0.0, 1.0)
            h_core = np.clip(0.32 + 0.42 * soft_n + 0.26 * is_top_cap + 0.18 * smoothstep(0.72, 0.98, vn), 0.0, 1.0)
            hearth_col = HEARTH_AMBER * (1.0 - h_core[..., None]) + HEARTH_PEACH * h_core[..., None]

            col = col * (1.0 - 0.78 * sage_m[..., None]) + SAGE_TRIM * (0.78 * sage_m[..., None])
            col = col * (1.0 - 0.92 * lotus_m[..., None]) + LOTUS_RUST * (0.92 * lotus_m[..., None])
            col = col * (1.0 - cop_m[..., None]) + copper_base * cop_m[..., None]
            col = col * (1.0 - hearth_m[..., None]) + hearth_col * hearth_m[..., None]
            # Warm glowing bounce on underside of tier
            col = col * (1.0 - 0.45 * is_bot_cap[..., None]) + HEARTH_AMBER * (0.45 * is_bot_cap[..., None])

            tile_col = col
            tile_em = hearth_col * (hearth_m[..., None] * 1.15) + HEARTH_AMBER * (is_bot_cap[..., None] * 0.22)
            tile_ao = np.clip(0.64 + 0.30 * soft_n + 0.32 * hearth_m, 0.24, 1.0)
            tile_rough = np.clip(0.48 * (1.0 - cop_m) + 0.34 * cop_m + 0.14 * grime_n - 0.10 * hearth_m, 0.22, 0.78)
            tile_metal = np.clip(0.84 * cop_m * (1.0 - hearth_m), 0.0, 0.90)
            tile_h = np.clip(0.48 + 0.20 * cop_lip + 0.10 * lotus_m - 0.18 * hearth_m + 0.08 * fine_n, 0.0, 1.0)

        elif role == "glow_orb":
            # Front (-Y, U=0.50) is bright glowing peach-gold pearl bulb framed by dark oxidized copper bezel ring!
            dx = (U - 0.50) / 0.19
            dy = (V - 0.50) / 0.31
            d = np.sqrt(dx * dx + dy * dy)
            bulb_m = 1.0 - smoothstep(0.64, 0.80, d)
            bezel_m = (1.0 - smoothstep(0.94, 1.14, d)) * (1.0 - bulb_m)
            core_hot = 1.0 - smoothstep(0.0, 0.62, d)
            bulb_col = HEARTH_AMBER * (1.0 - core_hot[..., None]) + HEARTH_PEACH * core_hot[..., None]

            col = COPPER_DARK * 0.85 + copper_base * 0.15
            col = col * (1.0 - bezel_m[..., None]) + copper_base * bezel_m[..., None]
            col = col * (1.0 - bulb_m[..., None]) + bulb_col * bulb_m[..., None]

            tile_col = col
            tile_em = bulb_col * (bulb_m[..., None] * 1.55)
            tile_ao = np.clip(0.55 + 0.45 * bulb_m + 0.20 * soft_n, 0.25, 1.0)
            tile_rough = np.clip(0.38 - 0.18 * bulb_m, 0.16, 0.58)
            tile_metal = np.clip(0.85 * (1.0 - bulb_m), 0.0, 0.90)
            tile_h = np.clip(0.45 + 0.25 * bezel_m + 0.30 * bulb_m, 0.0, 1.0)

        elif role == "porcelain_apron":
            # Articulated 4-plate cream porcelain front apron (U in 0.24..0.76) + dark copper-brown paneled back!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            is_front = (1.0 - smoothstep(0.24, 0.28, np.abs(U - 0.50))) * ((V >= 0.13) & (V <= 0.87)).astype(np.float32)

            # Front cream porcelain with flanking sage-olive vertical trim bands & 4 stacked terracotta lotus crests!
            front_col = porc_base.copy()
            # Sage-olive twin vertical margin stripes along left & right edges of the front plates
            sage_l = 1.0 - smoothstep(0.016, 0.024, np.abs(U - 0.365))
            sage_r = 1.0 - smoothstep(0.016, 0.024, np.abs(U - 0.635))
            sage_m = np.clip(np.maximum(sage_l, sage_r) * smoothstep(0.06, 0.12, vn) * (1.0 - smoothstep(0.92, 0.97, vn)), 0.0, 1.0)

            # Dark copper border trim along outer edges of front apron
            edge_cop = smoothstep(0.165, 0.205, np.abs(U - 0.50))

            # 4 stacked bold terracotta lotus motifs aligned cleanly to the 4 hanging plates!
            lotus_m = np.zeros_like(U)
            for pv, ph_s, pw_s in ((0.20, 0.115, 0.105), (0.48, 0.095, 0.095), (0.71, 0.090, 0.092), (0.91, 0.075, 0.088)):
                dx = (U - 0.50) / pw_s
                dy = (vn - pv) / ph_s
                lotus_m = np.maximum(lotus_m, lotus_motif_mask(dx, dy))

            # Crisp recessed dark horizontal plate-overlap seams matching the 3D stepped apron rings!
            seam_m = np.zeros_like(U)
            for sv in (0.36, 0.60, 0.82):
                seam_m = np.maximum(seam_m, 1.0 - smoothstep(0.010, 0.022, np.abs(vn - sv)))

            front_col = front_col * (1.0 - 0.80 * sage_m[..., None]) + SAGE_TRIM * (0.80 * sage_m[..., None])
            front_col = front_col * (1.0 - 0.92 * lotus_m[..., None]) + LOTUS_RUST * (0.92 * lotus_m[..., None])
            front_col = front_col * (1.0 - 0.85 * edge_cop[..., None]) + copper_base * (0.85 * edge_cop[..., None])
            front_col = front_col * (1.0 - 0.78 * seam_m[..., None]) + COPPER_DARK * (0.78 * seam_m[..., None])

            # Rear panel: rich dark oxidized copper-rust armor backing (matching attic.glb back view!)
            back_col = (COPPER_DARK * 0.55 + TASSET_DARK * 0.45) * (0.75 + 0.40 * soft_n[..., None])
            back_col = back_col * (1.0 - 0.60 * seam_m[..., None]) + COPPER_DARK * 0.5 * (0.60 * seam_m[..., None])

            col = back_col * (1.0 - is_front[..., None]) + front_col * is_front[..., None]

            tile_col = col
            tile_ao = np.clip(0.68 + 0.28 * soft_n - 0.42 * seam_m, 0.20, 1.0)
            tile_rough = np.clip(0.44 * is_front + 0.52 * (1.0 - is_front) + 0.14 * grime_n, 0.24, 0.78)
            tile_metal = np.clip(0.76 * edge_cop * is_front + 0.42 * (1.0 - is_front), 0.0, 0.86)
            tile_h = np.clip(0.52 + 0.10 * lotus_m * is_front - 0.36 * seam_m + 0.12 * edge_cop, 0.0, 1.0)

        elif role == "terracotta_tasset":
            # Layered weathered terracotta-rust hip blades with sage-olive central leaf accent & copper trim!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            t_red = np.clip(0.28 + 0.46 * soft_n + 0.26 * grime_n, 0.0, 1.0)
            col = TASSET_DARK * (1.0 - t_red[..., None]) + TASSET_RED * t_red[..., None]

            # Muted sage-olive leaf/spear motif down each flat face of the tasset blade
            face_u = (U * 4.0) % 1.0
            dx = (face_u - 0.50) / 0.28
            dy = (vn - 0.52) / 0.32
            leaf = (1.0 - smoothstep(0.32, 0.44, np.abs(dx) + 0.55 * np.abs(dy))) * smoothstep(0.15, 0.25, vn)
            # Subtle cream outline & dark copper top/bottom hem
            hem = (1.0 - smoothstep(0.06, 0.11, vn)) + smoothstep(0.88, 0.94, vn)
            hem = np.clip(hem, 0.0, 1.0)

            col = col * (1.0 - 0.78 * leaf[..., None]) + SAGE_TRIM * (0.78 * leaf[..., None])
            col = col * (1.0 - 0.85 * hem[..., None]) + copper_base * (0.85 * hem[..., None])

            tile_col = col
            tile_ao = np.clip(0.62 + 0.32 * soft_n, 0.26, 1.0)
            tile_rough = np.clip(0.56 + 0.16 * grime_n - 0.18 * hem, 0.28, 0.80)
            tile_metal = np.clip(0.75 * hem, 0.0, 0.82)
            tile_h = np.clip(0.48 + 0.14 * leaf + 0.16 * hem + 0.08 * fine_n, 0.0, 1.0)

        elif role in ("porcelain_yoke", "porcelain_limb", "porcelain_forearm", "porcelain_palm"):
            # Weathered cream porcelain mechanical shoulder yoke, arms, forearms & presenting palm!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = porc_base.copy()
            cuff = np.clip((1.0 - smoothstep(0.08, 0.13, vn)) + smoothstep(0.87, 0.92, vn), 0.0, 1.0)
            # Painted terracotta chevron/lotus accent on forearms and presenting palm!
            motif_m = np.zeros_like(U)
            if role in ("porcelain_forearm", "porcelain_palm"):
                face_u = (U * 4.0) % 1.0
                dx = (face_u - 0.50) / 0.34
                dy = (vn - 0.50) / 0.26
                motif_m = lotus_motif_mask(dx, dy)
            col = col * (1.0 - 0.88 * motif_m[..., None]) + LOTUS_RUST * (0.88 * motif_m[..., None])
            col = col * (1.0 - 0.88 * cuff[..., None]) + copper_base * (0.88 * cuff[..., None])

            tile_col = col
            tile_ao = np.clip(0.68 + 0.28 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.44 * (1.0 - cuff) + 0.34 * cuff + 0.12 * grime_n, 0.22, 0.74)
            tile_metal = np.clip(0.84 * cuff, 0.0, 0.88)
            tile_h = np.clip(0.50 + 0.16 * cuff + 0.08 * motif_m + 0.06 * fine_n, 0.0, 1.0)

        elif role == "butler_hand":
            # Articulated cream porcelain butler hands/fingers with crisp dark finger grooves & knuckle seams!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            face_u = (U * 4.0) % 1.0
            # 3 dark horizontal finger-separation grooves dividing the 4 articulated fingers!
            fg = np.zeros_like(U)
            for fu in (0.25, 0.50, 0.75):
                fg = np.maximum(fg, 1.0 - smoothstep(0.032, 0.060, np.abs(face_u - fu)))
            fg = fg * smoothstep(0.26, 0.36, vn)
            # Knuckle articulation cross-grooves & wrist copper cuff
            kn = (1.0 - smoothstep(0.025, 0.048, np.abs(vn - 0.54))) + (1.0 - smoothstep(0.022, 0.042, np.abs(vn - 0.78)))
            kn = np.clip(kn, 0.0, 1.0)
            cuff = 1.0 - smoothstep(0.08, 0.14, vn)

            col = porc_base.copy()
            col = col * (1.0 - 0.72 * fg[..., None]) + COPPER_DARK * (0.72 * fg[..., None])
            col = col * (1.0 - 0.45 * kn[..., None]) + COPPER_DARK * (0.45 * kn[..., None])
            col = col * (1.0 - 0.85 * cuff[..., None]) + copper_base * (0.85 * cuff[..., None])

            tile_col = col
            tile_ao = np.clip(0.66 + 0.28 * soft_n - 0.42 * fg - 0.22 * kn, 0.20, 1.0)
            tile_rough = np.clip(0.46 + 0.12 * grime_n - 0.10 * cuff, 0.24, 0.74)
            tile_metal = np.clip(0.82 * cuff, 0.0, 0.86)
            tile_h = np.clip(0.52 - 0.36 * fg - 0.18 * kn + 0.14 * cuff, 0.0, 1.0)

        elif role in ("copper_hw", "copper_joint", "copper_core"):
            # Hammered oxidized copper hardware, riveted shoulder/elbow drums, apron clasps & dark spine core!
            col = copper_base.copy()
            h_val = 0.48 + 0.18 * soft_n + 0.14 * fine_n
            if role == "copper_core":
                col = col * 0.55 + COPPER_DARK * 0.45
            elif role == "copper_joint":
                # Riveted bolt ring on top & bottom caps of shoulder/elbow mechanical drums (matching dinner_server.jpg!)
                riv = np.zeros_like(U)
                for cx_c, cy_c in ((0.25, 0.065), (0.75, 0.935)):
                    for bi in range(6):
                        ba = 2.0 * math.pi * bi / 6.0
                        rx_b = cx_c + 0.10 * math.cos(ba)
                        ry_b = cy_c + 0.025 * math.sin(ba)
                        db = np.sqrt(((U - rx_b) / 0.022) ** 2 + ((V - ry_b) / 0.008) ** 2)
                        riv = np.maximum(riv, 1.0 - smoothstep(0.55, 1.0, db))
                col = np.clip(col + 0.16 * riv[..., None], 0.0, 1.0)
                h_val = np.clip(h_val + 0.28 * riv, 0.0, 1.0)

            tile_col = col
            tile_ao = np.clip(0.60 + 0.36 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.28 + 0.24 * (1.0 - soft_n), 0.18, 0.58)
            tile_metal = np.clip(0.88 - 0.10 * grime_n, 0.70, 0.94)
            tile_h = np.clip(h_val, 0.0, 1.0)

        albedo[ry0:ry1, x0:x1] = np.clip(tile_col, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 0] = np.clip(tile_ao, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 1] = np.clip(tile_rough, 0.05, 1.0)
        orm[ry0:ry1, x0:x1, 2] = np.clip(tile_metal, 0.0, 1.0)
        height[ry0:ry1, x0:x1] = np.clip(tile_h, 0.0, 1.0)
        emissive[ry0:ry1, x0:x1] = np.clip(tile_em, 0.0, 1.0)
        mask[ry0:ry1, x0:x1] = True

    # Strict 6px gutter dilation into guaranteed-clear UV gutters!
    albedo_d = dilate_rgb(albedo, mask, BLEED_PX)
    orm_d = dilate_rgb(orm, mask, BLEED_PX)
    height_d = dilate_rgb(height[..., None], mask, BLEED_PX)[..., 0]
    emissive_d = dilate_rgb(emissive, mask, BLEED_PX)
    normal_d = height_to_normal(height_d, strength=2.0)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    paths = {
        "albedo":   TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm":      TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal":   TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, compress_level=9, optimize=True)

    save_rgb(albedo_d, paths["albedo"])
    save_rgb(orm_d, paths["orm"])
    save_rgb(normal_d, paths["normal"])
    save_rgb(emissive_d, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Blender Mesh & Single OPAQUE PBR Material Builder + glTF Export
# ---------------------------------------------------------------------------
def build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths: dict):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly, uvs, sm in zip(mesh.polygons, face_uvs, face_smooth):
        poly.use_smooth = sm
        for li, uv in zip(poly.loop_indices, uvs):
            uv_layer.data[li].uv = uv
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_DinnerServer")
    mat.use_nodes = True
    if hasattr(mat, "blend_method"):
        mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(tex_paths["albedo"], "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(tex_paths["orm"], "Non-Color")
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    nt.links.new(sep_orm.outputs["Red"], grp_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(tex_paths["normal"], "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.8

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def export_glb(glb_path: Path):
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_apply=True,
        use_selection=False,
    )


# ---------------------------------------------------------------------------
# Proof-Sheet Studio Rendering (Fast Cycles CPU · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_grayscale(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def setup_studio_scene(res_x: int = 440, res_y: int = 440, samples: int = 24, aim_z: float = 0.50):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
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
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.42, 0.43, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, aim_z), 210.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, aim_z - 0.05), 105.0, 2.4, (0.92, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, aim_z + 0.05), 140.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="dinner_server_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24, aim_z=0.50)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.52, -1.85, 0.72)),
            ("front",      (0.00,  -1.95, 0.52)),
            ("side_back",  (1.18,   1.55, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 2,490t from attic.glb, RIGHT: New Sculpt at max_m = 0.881m)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
        orig_keep = set()
        orig_root = None
        for o in bpy.data.objects:
            if o.name == MODEL_ID or MODEL_ID in o.name.lower():
                orig_root = o
                break
        if orig_root is not None:
            def collect(o):
                orig_keep.add(o)
                for c in o.children:
                    collect(c)
            collect(orig_root)
        for o in list(bpy.data.objects):
            if o not in orig_keep:
                bpy.data.objects.remove(o, do_unlink=True)

        bpy.context.view_layer.update()
        deps = bpy.context.evaluated_depsgraph_get()
        min_v = Vector((1e9, 1e9, 1e9))
        max_v = Vector((-1e9, -1e9, -1e9))
        for o in orig_keep:
            if o.type == "MESH":
                ev = o.evaluated_get(deps)
                me = ev.to_mesh()
                for v in me.vertices:
                    w = o.matrix_world @ v.co
                    for k in range(3):
                        min_v[k] = min(min_v[k], w[k])
                        max_v[k] = max(max_v[k], w[k])
                ev.to_mesh_clear()
        orig_sz = max_v - min_v
        orig_m = max(orig_sz) if max(orig_sz) > 1e-6 else 1.0
        orig_c = Vector(((min_v.x + max_v.x) * 0.5, (min_v.y + max_v.y) * 0.5, min_v.z))

        orig_holder = bpy.data.objects.new("OrigHolder", None)
        bpy.context.scene.collection.objects.link(orig_holder)
        for o in orig_keep:
            if o.parent is None:
                o.parent = orig_holder

        CART_DECK_Z = 0.50
        s_shelf = SHELF_MAX_M  # Exact 0.881m Bake shelf scale!
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.44, 0.0, CART_DECK_Z)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (+0.44, 0.0, CART_DECK_Z)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, CART_DECK_Z - 0.025))
        shelf = bpy.context.active_object
        shelf.scale = (3.2, 0.85, 0.05)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.48, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (3.2, 0.05, 1.45)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, 1.82))
        topshelf = bpy.context.active_object
        topshelf.scale = (3.2, 0.85, 0.05)

        mat_sh = bpy.data.materials.new("ShelfMat")
        mat_sh.use_nodes = True
        bs = mat_sh.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = (0.24, 0.23, 0.22, 1.0)
        bs.inputs["Roughness"].default_value = 0.82
        for sh_o in (shelf, backwall, topshelf):
            sh_o.data.materials.append(mat_sh)

        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24, aim_z=0.95)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -2.0, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (dinner_server.jpg)", ref_img),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Turned Rear/Side 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", bopis_img),
        ]

        pw, ph = 440, 440
        pad = 12
        hdr_h = 68
        cap_h = 26
        left_w = 34
        W = left_w + pad + 5 * (pw + pad)
        H = hdr_h + pad + 2 * (cap_h + ph + pad)

        canvas = Image.new("RGB", (W, H), (28, 28, 30))
        draw = ImageDraw.Draw(canvas)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_cap = load_font(13, bold=True)
        f_badge = load_font(12, bold=True)

        tris = metrics["triangles"]
        red = metrics["comparison_vs_original"]["triangle_reduction_pct"]
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
            fill=(242, 238, 230),
            font=f_title,
        )
        draw.text(
            (18, 42),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart max_m={SHELF_MAX_M}m @ 2.0m",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(176, 92, 54))
        draw.rectangle([0, y_row1, left_w, y_row1 + cap_h + ph], fill=(78, 82, 88))

        for row_idx, is_gray in enumerate((False, True)):
            y0 = y_row0 if row_idx == 0 else y_row1
            for col_idx, (title, im) in enumerate(panels_color):
                x0 = left_w + pad + col_idx * (pw + pad)
                draw.rectangle([x0, y0, x0 + pw, y0 + cap_h], fill=(42, 42, 46))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((x0 + 8, y0 + 5), lbl, fill=(230, 228, 222), font=f_cap)

                tile = to_rec709_grayscale(im) if is_gray else im.copy()
                if col_idx == 4:
                    tdraw = ImageDraw.Draw(tile)
                    tdraw.rectangle([0, ph - 26, pw, ph], fill=(22, 22, 25))
                    l_txt = f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)" if not is_gray else "LEFT: Original (Luma)"
                    r_txt = f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)"
                    tdraw.text((10, ph - 20), l_txt, fill=(235, 230, 220), font=f_badge)
                    tdraw.text((pw // 2 + 16, ph - 20), r_txt, fill=(235, 230, 220), font=f_badge)

                canvas.paste(tile, (x0, y0 + cap_h))

        canvas.save(proof_path, compress_level=6)


# ---------------------------------------------------------------------------
# Triple-Validator Execution & Telemetry Writer
# ---------------------------------------------------------------------------
def run_validators(glb_path: Path, preflight_path: Path) -> dict:
    pf_env = {k: v for k, v in os.environ.items() if k != "OCIO"}
    r_pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, env=pf_env, check=False,
    )
    raw_out = r_pf.stdout
    jstart = raw_out.find("{")
    if jstart < 0:
        raise RuntimeError(f"neon_preflight.py produced no JSON!\nSTDOUT:\n{r_pf.stdout}\nSTDERR:\n{r_pf.stderr}")
    pf_data = json.loads(raw_out[jstart:])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n", encoding="utf-8")

    r_cs = subprocess.run(["node", str(CHECK_SCULPT_MJS), str(glb_path)], capture_output=True, text=True, check=False)
    r_vm = subprocess.run(["node", str(CHECK_VENDOR_MESH_MJS), str(glb_path)], capture_output=True, text=True, check=False)

    return {
        "preflight_exit": r_pf.returncode,
        "preflight": pf_data,
        "check_sculpt_exit": r_cs.returncode,
        "check_sculpt_stdout": [ln for ln in r_cs.stdout.splitlines() if ln.strip()],
        "check_sculpt_stderr": r_cs.stderr.strip(),
        "check_vendor_mesh_exit": r_vm.returncode,
        "check_vendor_mesh_stdout": r_vm.stdout.strip(),
        "check_vendor_mesh_stderr": r_vm.stderr.strip(),
    }


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Sculpting {DISPLAY_NAME} ({MODEL_ID}) watertight shells...")
    shells = build_all_shells()
    norm = normalize_shells(shells)
    layout = build_uv_layout(shells)
    verts, faces, face_uvs, face_smooth, shells_meta = combine_shells(shells, layout)
    print(f"      Built {len(shells)} shells, {len(faces):,} triangles, dims={norm['dims_blender']}")

    print(f"[2/6] Baking 4x{TEX_RES}x{TEX_RES} PBR textures with {BLEED_PX}px UV gutter dilation...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print(f"[3/6] Building single-material OPAQUE Blender mesh & exporting {glb_path.name}...")
    build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths)
    export_glb(glb_path)
    fsize = glb_path.stat().st_size
    print(f"      Exported {glb_path} ({fsize:,} bytes).")

    print("[4/6] Running all 3 mandatory validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
    val = run_validators(glb_path, preflight_path)
    pf = val["preflight"]
    print(f"      neon_preflight all_passed = {pf['all_passed']} (exit {val['preflight_exit']})")
    for k, v in pf["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")
    print(f"      check-sculpt.mjs exit = {val['check_sculpt_exit']}")
    print(f"      check-vendor-mesh.mjs exit = {val['check_vendor_mesh_exit']} -> {val['check_vendor_mesh_stdout']}")

    if not pf["all_passed"] or val["preflight_exit"] != 0 or val["check_sculpt_exit"] != 0 or val["check_vendor_mesh_exit"] != 0:
        print("ERROR: One or more validators failed!", file=sys.stderr)
        print("CS STDERR:", val["check_sculpt_stderr"], file=sys.stderr)
        print("VM STDERR:", val["check_vendor_mesh_stderr"], file=sys.stderr)
        sys.exit(1)

    print("[5/6] Writing metrics.json...")
    wt = pf.get("welded_topology", {})
    nrm = pf.get("normals", {})
    si = pf.get("self_intersections", {})
    asm = pf.get("assemblies", {})
    uvc = pf.get("uvs", {})
    n_tris = len(faces)
    red_pct = round((1.0 - n_tris / ORIGINAL_RAW_TRIS) * 100.0, 2)

    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "home": "bake",
        "source_pack": "scenery/attic.glb",
        "shelf_max_m": SHELF_MAX_M,
        "max_m": SHELF_MAX_M,
        "glass_nodes": 0,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": MODEL_ID,
        "expected_assemblies": 1,
        "triangles": n_tris,
        "raw_gltf_vertices": pf.get("raw_vertices", len(verts)),
        "welded_1e5_vertices": wt.get("welded_verts", 0),
        "welded_1e5_connected_shells": wt.get("welded_shells", len(shells)),
        "materials": 1,
        "material_names": ["M_DinnerServer"],
        "alpha_modes": ["OPAQUE"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": {
            "model": MODEL_ID,
            "study": "neon-vendor-sculpts",
            "expected_assemblies": 1,
        },
        "bbox_min_blender_xyz": norm["bbox_min"],
        "bbox_max_blender_xyz": norm["bbox_max"],
        "dimensions_blender_xyz": norm["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": wt,
        "normals": nrm,
        "self_intersections": si,
        "assemblies": asm,
        "uvs": uvc,
        "preflight_all_passed": pf["all_passed"],
        "preflight_checks": pf["checks"],
        "file_size_bytes": fsize,
        "check_sculpt_mjs": {
            "exit_code": val["check_sculpt_exit"],
            "stdout": val["check_sculpt_stdout"],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": val["check_vendor_mesh_exit"],
            "stdout": val["check_vendor_mesh_stdout"],
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": n_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": norm["dims_blender"],
        },
        "shells_summary": shells_meta,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, metrics)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
