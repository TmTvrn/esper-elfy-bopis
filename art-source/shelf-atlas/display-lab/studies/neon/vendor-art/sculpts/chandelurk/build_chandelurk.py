#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Chandelurk (`chandelurk`)
Gallery Source #268 · Home: `dollhouse` (`scenery/attic.glb`, max_m: 0.854, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,096 tris vs 1,888 raw -> ~42.0% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 23 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Rotund ribbed weathered cream-ivory chandelier bulb (`body_orb`) painted with 7 glowing
    electric-cyan vertical-slit eyes in a kohl filigree band, Victorian scroll brows, and a wide
    mischievous jagged sawtooth grin with curled cheek-scrolls
  - Ornate flared scalloped antique-brass Victorian chandelier cap (`crown_cap`), top hexagonal
    hanging brass loop (`top_ring`), center pyramid finial (`top_spike`), and stepped pointed
    bottom brass finial (`bot_finial`)
  - 6 curved spider-like scrolled antique-brass chandelier arms (`arm_0..5`: upper, wide middle,
    and lowest foreground pairs) tipped with 6 scalloped tulip-crown brass socket cups (`cup_0..5`)
    and 6 chiseled glowing arcane cyan teardrop crystal pendants (`crys_0..5`), with the lowest
    foreground crystal tips grounded cleanly on Z = 0.000
- Verified 6px UV gutter dilation (>=15px inter-island spacing, 0 UV overlaps)
- Canonical -Y facing (+Z glTF), Z_min == 0.0, max_extent == 1.0
- Validates with check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12)
- Renders 2x5 Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chandelurk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/chandelurk.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "chandelurk"
DISPLAY_NAME = "Chandelurk"
GALLERY_NUM = 268
CATEGORY = "Dollhouse"
HOME_ROOM = "dollhouse"
MAX_M = 0.854
ORIGINAL_RAW_TRIS = 1888
ORIGINAL_DIMS_BLENDER = [1.0000, 0.4122, 0.9525]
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


def make_closed_loft(rings: list, smooth: bool = True, smooth_caps: bool = False, v_vals: list = None):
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


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 12, n_lat: int = 6,
                         smooth: bool = True, rot_euler=(0.0, 0.0, 0.0), deform_fn=None):
    """Build a watertight ovoid/sphere shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    rings = []
    lats = np.linspace(-0.43 * math.pi, 0.43 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        lz = rz * sp
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            lx = r_x * math.cos(ang)
            ly = r_y * math.sin(ang)
            if deform_fn is not None:
                lx, ly, lz_i = deform_fn(phi, ang, lx, ly, lz)
            else:
                lz_i = lz
            p = rot_m @ Vector((lx, ly, lz_i))
            ring.append((cx + p.x, cy + p.y, cz + p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def make_vertical_torus_xz(center, maj_rx: float, maj_rz: float, min_r: float, min_y: float,
                           n_maj: int = 8, n_min: int = 4, smooth: bool = False):
    """Watertight periodic faceted hanging ring in the XZ plane (zero UV overlap)."""
    cx, cy, cz = center
    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj + math.pi / n_maj
        ct, st = math.cos(th), math.sin(th)
        px = cx + maj_rx * ct
        pz = cz + maj_rz * st
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            verts.append((px + ct * (min_r * cp), cy + min_y * sp, pz + st * (min_r * cp)))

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
            face_smooth.append(smooth)
            faces.append((a, c, d))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(smooth)
    return verts, faces, face_uvs, face_smooth


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 4, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.0, smooth: bool = False, smooth_caps: bool = False):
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


def make_crystal_pendant(top_xyz, length: float, max_r: float, n_seg: int = 6):
    """Build a crisp chiseled faceted hexagonal diamond-teardrop crystal hanging straight down (-Z)."""
    cx, cy, tz = top_xyz
    spec = [
        (tz - length,        max_r * 0.08),   # razor faceted bottom point
        (tz - length * 0.65, max_r * 1.00),   # widest diamond belly facet!
        (tz - length * 0.16, max_r * 0.56),   # tapered upper prism neck
        (tz + 0.025,         max_r * 0.42),   # anchored solidly inside brass socket cup!
    ]
    rings = []
    for z, r in spec:
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg + math.pi / n_seg
            ring.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


def make_socket_cup(top_xyz, cup_h: float, r_top: float, r_rim: float, n_seg: int = 6):
    """Build a scalloped faceted antique-brass tulip-crown socket cup embracing a hanging crystal."""
    cx, cy, tz = top_xyz
    rings = []
    # Strictly convex alternating scalloped rim radii (0.88 > 1.16 * cos(60 deg) = 0.58 -> 100% convex!)
    spec = [
        (tz - cup_h * 0.44, r_rim * 1.14, 0.86),  # bold scalloped tulip-crown brass rim
        (tz + cup_h * 0.08, r_rim * 0.86, 0.96),  # mid cup shoulder
        (tz + cup_h * 0.68, r_top,        1.00),  # anchored cleanly around brass arm tip!
    ]
    for z, r, alt in spec:
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            rs = r if (s % 2 == 0) else (r * alt)
            ring.append((cx + rs * math.cos(a), cy + rs * math.sin(a), z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Chandelurk 3D Sculpt Assembly (23 Watertight Manifold Shells -> 1 Assembly)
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
    # 1. CENTRAL WEATHERED CREAM-IVORY CHANDELIER BULB ORB (7 Glowing Cyan Eyes + Grin!)
    # =========================================================================
    def orb_sculpt(phi, ang, lx, ly, lz):
        # Slightly bulbous pumpkin/urn-bulb chandelier contour (fullest at mid-equator)
        rib = 1.0 + 0.025 * math.cos(ang * 6.0)
        return lx * rib, ly * rib, lz

    add_shell(
        "body_orb", "chandelurk_body",
        make_ellipsoid_shell(
            (0.0, 0.0, 0.468), rx=0.205, ry=0.192, rz=0.200,
            n_seg=12, n_lat=6, smooth=True, deform_fn=orb_sculpt
        )
    )

    # =========================================================================
    # 2. ORNATE FLARED SCALLOPED BRASS CROWN CAP, TOP HANGING LOOP & FINIALS
    # =========================================================================
    cap_spec = [
        (0.618, 0.168),  # wide scalloped bell rim hugging top of body_orb!
        (0.658, 0.132),  # sweeping concave Victorian bell waist
        (0.715, 0.072),  # slender fluted brass neck
        (0.768, 0.048),  # upper finial collar
        (0.785, 0.068),  # top brass flange ring supporting top_ring & top_spike!
    ]
    cap_rings = []
    for z, r in cap_spec:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8 + math.pi * 0.125
            ring.append((r * math.cos(a), r * math.sin(a), z))
        cap_rings.append(ring)
    add_shell("crown_cap", "ornate_brass", make_closed_loft(cap_rings, smooth=False))

    # Top chunky faceted hexagonal antique-brass hanging loop ring (reaches Z ~ 0.952!)
    add_shell("top_ring", "ornate_brass", make_vertical_torus_xz(
        center=(0.0, 0.0, 0.862), maj_rx=0.082, maj_rz=0.078, min_r=0.020, min_y=0.020,
        n_maj=8, n_min=4, smooth=False
    ))

    # Cute little faceted brass pyramid spike perched inside the base of top_ring!
    sp_rings = []
    for z, r in [(0.772, 0.036), (0.842, 0.004)]:
        ring = []
        for s in range(4):
            a = 2.0 * math.pi * s / 4 + math.pi * 0.25
            ring.append((r * math.cos(a), r * math.sin(a), z))
        sp_rings.append(ring)
    add_shell("top_spike", "ornate_brass", make_closed_loft(sp_rings, smooth=False))

    # Stepped pointed antique-brass bottom finial hanging beneath body_orb!
    bot_spec = [
        (0.140, 0.005),  # crisp hanging brass point
        (0.228, 0.064),  # wide faceted flared brass collar
        (0.252, 0.042),  # stepped neck waist
        (0.296, 0.056),  # anchored cleanly inside bottom of body_orb!
    ]
    bot_rings = []
    for z, r in bot_spec:
        ring = []
        for s in range(6):
            a = 2.0 * math.pi * s / 6 + math.pi / 6.0
            ring.append((r * math.cos(a), r * math.sin(a), z))
        bot_rings.append(ring)
    add_shell("bot_finial", "ornate_brass", make_closed_loft(bot_rings, smooth=False))

    # =========================================================================
    # 3. 6 SPIDER-LIKE SCROLLED BRASS ARMS + 6 SCALLOPED CUPS + 6 CYAN CRYSTALS
    # =========================================================================
    # Each entry: (idx, arm_pts, arm_rads, cup_top_xyz, cup_h, cup_r_top, cup_r_rim, crys_len, crys_r)
    # 3 on viewer's LEFT (-X), 3 on viewer's RIGHT (+X), matching chandelurk.jpg & attic.glb [1.00, 0.41, 0.95]!
    arm_configs = [
        # 0: Upper-Left high arched arm (slightly tucked back +Y)
        (
            0,
            [(-0.095, 0.020, 0.635), (-0.195, 0.035, 0.725), (-0.235, 0.048, 0.848), (-0.312, 0.052, 0.842), (-0.335, 0.052, 0.775)],
            [(0.024, 0.022), (0.022, 0.020), (0.023, 0.020), (0.024, 0.021), (0.022, 0.020)],
            (-0.335, 0.052, 0.768), 0.055, 0.026, 0.044, 0.145, 0.046,
        ),
        # 1: Upper-Right high arched arm
        (
            1,
            [(+0.095, 0.020, 0.635), (+0.195, 0.035, 0.725), (+0.235, 0.048, 0.848), (+0.312, 0.052, 0.842), (+0.335, 0.052, 0.775)],
            [(0.024, 0.022), (0.022, 0.020), (0.023, 0.020), (0.024, 0.021), (0.022, 0.020)],
            (+0.335, 0.052, 0.768), 0.055, 0.026, 0.044, 0.145, 0.046,
        ),
        # 2: Mid-Left wide sweeping chandelier arm (sets -X width extent!)
        (
            2,
            [(-0.165, -0.005, 0.545), (-0.285, -0.015, 0.568), (-0.345, -0.022, 0.688), (-0.432, -0.026, 0.648), (-0.448, -0.026, 0.548)],
            [(0.028, 0.024), (0.025, 0.022), (0.026, 0.023), (0.028, 0.024), (0.026, 0.023)],
            (-0.448, -0.026, 0.538), 0.064, 0.030, 0.054, 0.195, 0.056,
        ),
        # 3: Mid-Right wide sweeping chandelier arm (sets +X width extent!)
        (
            3,
            [(+0.165, -0.005, 0.545), (+0.285, -0.015, 0.568), (+0.345, -0.022, 0.688), (+0.432, -0.026, 0.648), (+0.448, -0.026, 0.548)],
            [(0.028, 0.024), (0.025, 0.022), (0.026, 0.023), (0.028, 0.024), (0.026, 0.023)],
            (+0.448, -0.026, 0.538), 0.064, 0.030, 0.054, 0.195, 0.056,
        ),
        # 4: Lower-Left foreground prominent hanging arm (crystal tip touches Z = 0.000!)
        (
            4,
            [(-0.155, -0.045, 0.375), (-0.258, -0.088, 0.435), (-0.335, -0.112, 0.405), (-0.355, -0.120, 0.305), (-0.348, -0.122, 0.242)],
            [(0.030, 0.026), (0.027, 0.024), (0.028, 0.025), (0.030, 0.026), (0.028, 0.025)],
            (-0.348, -0.122, 0.232), 0.070, 0.034, 0.060, 0.232, 0.066,
        ),
        # 5: Lower-Right foreground prominent hanging arm (crystal tip touches Z = 0.000!)
        (
            5,
            [(+0.155, -0.045, 0.375), (+0.258, -0.088, 0.435), (+0.335, -0.112, 0.405), (+0.355, -0.120, 0.305), (+0.348, -0.122, 0.242)],
            [(0.030, 0.026), (0.027, 0.024), (0.028, 0.025), (0.030, 0.026), (0.028, 0.025)],
            (+0.348, -0.122, 0.232), 0.070, 0.034, 0.060, 0.232, 0.066,
        ),
    ]

    for idx, apts, arads, cup_top, ch, crt, crr, clen, crad in arm_configs:
        add_shell(f"arm_{idx}", "ornate_brass", build_frame_tube(
            apts, arads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)),
            seam_angle=math.pi * 0.25, smooth=False
        ))
        add_shell(f"cup_{idx}", "ornate_brass", make_socket_cup(
            cup_top, cup_h=ch, r_top=crt, r_rim=crr, n_seg=6
        ))
        add_shell(f"crys_{idx}", "cyan_crystal", make_crystal_pendant(
            cup_top, length=clen, max_r=crad, n_seg=6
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

    # Row 1: Huge Hero Focal Tiles — 7-Eyed Grinning Porcelain Bulb & Ornate Brass Crown Cap (V = 0.580..0.988, 418px tall!)
    layout["body_orb"]  = (0.012, 0.580, 0.640, 0.988)
    layout["crown_cap"] = (0.656, 0.580, 0.988, 0.988)

    # Row 2: 6 Glowing Faceted Cyan Crystal Pendants (6 large tiles, V = 0.370..0.564, 199px tall!)
    place_row([f"crys_{i}" for i in range(6)], 0.370, 0.564, gap_u=0.016)

    # Row 3: 6 Scrolled Ornate Brass Chandelier Arms (6 tiles, V = 0.190..0.354, 168px tall!)
    place_row([f"arm_{i}" for i in range(6)], 0.190, 0.354, gap_u=0.016)

    # Row 4: 6 Scalloped Brass Socket Cups + Top Ring + Top Spike + Bottom Finial (9 tiles, V = 0.012..0.174, 166px tall!)
    place_row(
        [f"cup_{i}" for i in range(6)] + ["top_ring", "top_spike", "bot_finial"],
        0.012, 0.174, gap_u=0.0155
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
    Paint 4x1024x1024 weathered ivory-parchment bulb with 7 glowing electric-cyan vertical-slit eyes,
    Victorian curled wrought-iron filigree & mischievous jagged sawtooth grin, hammered antique brass
    with painted black scrollwork, and vivid glowing faceted cyan crystal teardrop pendants!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.55, 0.45, 0.28), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.55, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    IVORY_LIGHT  = np.array([0.845, 0.785, 0.665], dtype=np.float32)  # Aged bone-ivory ceramic bulb
    IVORY_GRUNGE = np.array([0.425, 0.345, 0.225], dtype=np.float32)  # Sooty sepia weathering patina
    INK_BLACK    = np.array([0.055, 0.052, 0.062], dtype=np.float32)  # Painted wrought-iron black filigree & grin
    BRASS_BRIGHT = np.array([0.815, 0.595, 0.195], dtype=np.float32)  # Burnished hammered antique brass
    BRASS_DARK   = np.array([0.245, 0.160, 0.048], dtype=np.float32)  # Deep patinated aged bronze shadow
    CYAN_DEEP    = np.array([0.018, 0.275, 0.720], dtype=np.float32)  # Deep sapphire-cyan crystal facet
    CYAN_GLOW    = np.array([0.055, 0.785, 0.995], dtype=np.float32)  # Vivid electric cyan arcane glow
    CYAN_CORE    = np.array([0.780, 0.975, 1.000], dtype=np.float32)  # Hot icy turquoise crystal/iris core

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

        seed = 2680 + idx * 37
        wrap = role in ("chandelurk_body", "ornate_brass", "cyan_crystal")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        med_n = fbm_2d(U, V, 18.0, 18.0, 3, seed + 19, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 31, wrap_u=wrap)

        # Shared hammered tarnished antique brass base
        t_br = np.clip(0.18 + 0.48 * soft_n + 0.34 * med_n, 0.0, 1.0)
        brass_base = BRASS_DARK * (1.0 - t_br[..., None]) + BRASS_BRIGHT * t_br[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.55, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "chandelurk_body":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] is bulb latitude!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            fx = (U - 0.50) / 0.25   # -1..+1 spans front 180 deg hemisphere!
            fz = (vn - 0.50) / 0.44  # -1..+1 spans vertical face zone!

            # Distressed weathered ivory ceramic bulb with clean vertical lamp-shade meridian ribs & sepia mottling!
            rib = 0.5 + 0.5 * np.cos(U * 12.0 * 2.0 * math.pi)
            rib_groove = 1.0 - smoothstep(0.06, 0.28, rib)
            t_iv = np.clip(0.28 + 0.44 * soft_n + 0.28 * med_n - 0.28 * rib_groove, 0.0, 1.0)
            col = IVORY_GRUNGE * (1.0 - t_iv[..., None]) + IVORY_LIGHT * t_iv[..., None]

            # Upper bold dark scalloped collar triangles pointing down from crown_cap (`vn > 0.74`)!
            spike_wave = 0.77 + 0.15 * np.abs(np.sin(U * 6.0 * math.pi))
            top_scallop = smoothstep(spike_wave - 0.022, spike_wave + 0.018, vn)
            # Lower aged soot shadow & scalloped collar above bot_finial (`vn < 0.16`)
            bot_wave = 0.14 - 0.07 * np.abs(np.sin(U * 6.0 * math.pi))
            bot_scallop = 1.0 - smoothstep(bot_wave - 0.018, bot_wave + 0.022, vn)
            bot_soot = 1.0 - smoothstep(0.06, 0.20, vn)

            # 7 GLOWING ELECTRIC-CYAN VERTICAL-SLIT EYES arrayed across front equator (`fz ~ +0.10`)!
            eye_specs = [
                ( 0.00, 0.10, 0.168, 0.238, 0.026),  # Hero giant central eye!
                (-0.31, 0.12, 0.114, 0.170, 0.020),  # Inner-left eye
                (+0.31, 0.12, 0.114, 0.170, 0.020),  # Inner-right eye
                (-0.55, 0.15, 0.088, 0.138, 0.016),  # Mid-left eye
                (+0.55, 0.15, 0.088, 0.138, 0.016),  # Mid-right eye
                (-0.75, 0.18, 0.070, 0.112, 0.013),  # Outer-left eye
                (+0.75, 0.18, 0.070, 0.112, 0.013),  # Outer-right eye
            ]
            kohl_band = np.zeros_like(U)
            iris_mask = np.zeros_like(U)
            iris_core = np.zeros_like(U)
            slit_mask = np.zeros_like(U)

            link_z = 0.11 + 0.08 * np.clip(np.abs(fx), 0.0, 1.0) ** 1.4
            kohl_band = np.maximum(
                kohl_band,
                (1.0 - smoothstep(0.84, 0.96, np.abs(fx))) * (1.0 - smoothstep(0.095, 0.155, np.abs(fz - link_z)))
            )

            for ex_c, ez_c, erx, erz, sw in eye_specs:
                d_eye = np.sqrt(((fx - ex_c) / erx) ** 2 + ((fz - ez_c) / erz) ** 2)
                kohl_r = 1.48 if abs(ex_c) < 0.05 else 1.42
                kohl_band = np.maximum(kohl_band, 1.0 - smoothstep(kohl_r - 0.16, kohl_r + 0.12, d_eye))
                e_in = 1.0 - smoothstep(0.86, 1.02, d_eye)
                e_hot = 1.0 - smoothstep(0.28, 0.76, d_eye)
                iris_mask = np.maximum(iris_mask, e_in)
                iris_core = np.maximum(iris_core, e_hot)
                d_slit = np.sqrt(((fx - ex_c) / sw) ** 2 + ((fz - ez_c) / (erz * 0.84)) ** 2)
                slit_mask = np.maximum(slit_mask, e_in * (1.0 - smoothstep(0.75, 1.05, d_slit)))

            # Pointed diamond filigree peaks above & below center eye!
            center_diam = (1.0 - smoothstep(0.04, 0.09, np.abs(fx))) * (1.0 - smoothstep(0.28, 0.42, np.abs(fz - 0.10)))
            kohl_band = np.maximum(kohl_band, center_diam)

            # Whimsical Victorian black spiral scroll brows & cheek curls!
            scrolls = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                sc_d = np.sqrt(((fx - sgn * 0.30) / 0.115) ** 2 + ((fz - 0.46) / 0.125) ** 2)
                ring_m = (1.0 - smoothstep(0.18, 0.32, np.abs(sc_d - 0.76))) * smoothstep(0.34, 0.42, fz)
                scrolls = np.maximum(scrolls, ring_m)
                ck_d = np.sqrt(((fx - sgn * 0.60) / 0.095) ** 2 + ((fz + 0.28) / 0.105) ** 2)
                ck_m = (1.0 - smoothstep(0.18, 0.34, np.abs(ck_d - 0.72)))
                scrolls = np.maximum(scrolls, ck_m)

            # HUGE BOLD MISCHIEVOUS JAGGED SAWTOOTH GRIN (`fx in -0.56..+0.56, fz in -0.76..-0.22`)!
            mx = fx / 0.56
            upper_g = -0.34 + 0.24 * (mx * mx)
            lower_g = -0.76 + 0.60 * (mx * mx)
            in_grin = (1.0 - smoothstep(0.92, 1.04, np.abs(mx))) * smoothstep(lower_g - 0.028, lower_g + 0.028, fz) * (1.0 - smoothstep(upper_g - 0.028, upper_g + 0.028, fz))

            # Bold chunky alternating triangular ivory teeth (4 big jagged upper/lower fangs for punchy shelf readability!)
            tooth_wave_u = np.abs(((fx * 3.8 + 0.5) % 1.0) - 0.5) * 2.0
            tooth_wave_l = np.abs(((fx * 3.8 + 0.0) % 1.0) - 0.5) * 2.0
            t_depth = np.maximum(0.05, (upper_g - lower_g) * 0.46)
            upper_teeth = in_grin * smoothstep(upper_g - t_depth * (1.0 - tooth_wave_u) - 0.022, upper_g - t_depth * (1.0 - tooth_wave_u) + 0.018, fz)
            lower_teeth = in_grin * (1.0 - smoothstep(lower_g + t_depth * (1.0 - tooth_wave_l) - 0.018, lower_g + t_depth * (1.0 - tooth_wave_l) + 0.022, fz))
            teeth_m = np.clip(np.maximum(upper_teeth, lower_teeth), 0.0, 1.0)

            # Clean weathered back: subtle vertical sepia rib streaks (NO waffle grid!)
            dark_paint = np.clip(np.maximum.reduce([top_scallop, bot_scallop * 0.85, kohl_band, scrolls, in_grin * (1.0 - 0.92 * teeth_m)]), 0.0, 1.0)
            col = col * (1.0 - 0.45 * bot_soot[..., None]) + IVORY_GRUNGE * (0.45 * bot_soot[..., None])
            col = col * (1.0 - 0.95 * dark_paint[..., None]) + INK_BLACK * (0.95 * dark_paint[..., None])

            # Electric cyan glowing irises + sharp black vertical slit pupils!
            eye_col = CYAN_DEEP * (1.0 - iris_core[..., None]) + CYAN_GLOW * iris_core[..., None]
            eye_hot = smoothstep(0.42, 0.90, iris_core)
            eye_col = eye_col * (1.0 - 0.65 * eye_hot[..., None]) + CYAN_CORE * (0.65 * eye_hot[..., None])
            glow_eye = iris_mask * (1.0 - slit_mask)
            col = col * (1.0 - glow_eye[..., None]) + eye_col * glow_eye[..., None]
            col = col * (1.0 - slit_mask[..., None]) + INK_BLACK * slit_mask[..., None]

            tile_col = col
            tile_em = eye_col * (glow_eye[..., None] * 1.45)
            tile_ao = np.clip(0.58 + 0.36 * soft_n - 0.26 * rib_groove - 0.42 * in_grin * (1.0 - teeth_m) + 0.42 * glow_eye, 0.16, 1.0)
            tile_rough = np.clip(0.68 + 0.16 * (1.0 - soft_n) - 0.50 * glow_eye, 0.14, 0.88)
            tile_h = np.clip(0.52 + 0.18 * rib - 0.30 * in_grin * (1.0 - teeth_m) + 0.14 * teeth_m - 0.14 * kohl_band, 0.0, 1.0)

        elif role == "ornate_brass":
            # Hammered antique gold/brass decorated with BOLD painted black Victorian gothic scallops & spiral scrollwork!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            if name == "crown_cap":
                # Dramatic black scalloped Victorian arches hugging bottom rim + vertical gothic filigree up neck!
                arch_h = 0.24 + 0.16 * np.abs(np.sin(U * 4.0 * math.pi))
                scallop_rim = 1.0 - smoothstep(arch_h - 0.025, arch_h + 0.025, vn)
                neck_fil = (1.0 - smoothstep(0.05, 0.15, np.abs(np.sin((U * 4.0 + vn * 2.5) * math.pi)))) * smoothstep(0.32, 0.44, vn) * (1.0 - smoothstep(0.78, 0.90, vn))
                filigree = np.clip(np.maximum(scallop_rim * 0.95, neck_fil * 0.80), 0.0, 1.0)
            elif name.startswith("cup_"):
                arch_h = 0.26 + 0.14 * np.abs(np.sin(U * 3.0 * math.pi))
                scallop_rim = 1.0 - smoothstep(arch_h - 0.025, arch_h + 0.025, vn)
                filigree = np.clip(scallop_rim * 0.90, 0.0, 1.0)
            elif name.startswith("arm_"):
                # Bold dark iron spiral filigree bands wrapping elbows & joints along each chandelier arm!
                swirl = 1.0 - smoothstep(0.06, 0.20, np.abs(np.sin((U * 3.0 + vn * 4.5 + 0.50 * soft_n) * math.pi)))
                filigree = np.clip(swirl * 0.84, 0.0, 1.0)
            else:
                swirl = 1.0 - smoothstep(0.05, 0.15, np.abs(np.sin((U * 4.0 + vn * 4.0 + 0.50 * soft_n) * math.pi)))
                filigree = np.clip(swirl * 0.48, 0.0, 1.0)

            col = brass_base * (1.0 - 0.90 * filigree[..., None]) + INK_BLACK * (0.90 * filigree[..., None])
            tile_col = col
            tile_ao = np.clip(0.50 + 0.44 * soft_n - 0.34 * filigree, 0.18, 1.0)
            tile_rough = np.clip(0.28 + 0.26 * (1.0 - med_n) + 0.42 * filigree, 0.18, 0.84)
            tile_metal = np.clip(0.88 * (1.0 - 0.85 * filigree), 0.08, 0.94)
            tile_h = np.clip(0.54 + 0.24 * med_n - 0.28 * filigree, 0.0, 1.0)

        elif role == "cyan_crystal":
            # Deep chiseled faceted sapphire-cyan crystal pendants with focused glowing turquoise belly core!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Crisp 6-sided alternating bright/dark crystal prism planes + sharp edge bevels!
            facet_idx = np.floor(U * 6.0)
            facet_shade = 0.58 + 0.42 * ((facet_idx % 2.0) * 0.65 + 0.35 * np.sin(facet_idx * 2.1 + seed))
            facet_edge = 1.0 - smoothstep(0.025, 0.095, np.abs(np.sin(U * 6.0 * math.pi)))
            belly_glow = (1.0 - smoothstep(0.08, 0.68, np.abs(vn - 0.34))) ** 1.5
            top_sh = smoothstep(0.60, 0.95, vn)

            t_cy = np.clip(0.16 + 0.52 * belly_glow * facet_shade + 0.28 * facet_edge + 0.14 * fine_n, 0.0, 1.0)
            col = CYAN_DEEP * (1.0 - t_cy[..., None]) + CYAN_GLOW * t_cy[..., None]
            hot = smoothstep(0.64, 0.96, belly_glow * (0.65 + 0.35 * facet_edge))
            col = col * (1.0 - 0.72 * hot[..., None]) + CYAN_CORE * (0.72 * hot[..., None])
            # Deep rich sapphire-navy upper neck tucking into scalloped brass cup!
            col = col * (1.0 - 0.62 * top_sh[..., None]) + (CYAN_DEEP * 0.35) * (0.62 * top_sh[..., None])

            tile_col = col
            # Focused jewel-like internal luminescence (deep shadows on upper/side facets, radiant lower core!)
            em_mask = np.clip((0.12 + 0.88 * belly_glow * facet_shade + 0.22 * facet_edge) * (1.0 - 0.80 * top_sh), 0.0, 1.05)
            tile_em = col * (em_mask[..., None] * 0.82)
            tile_ao = np.clip(0.52 + 0.44 * belly_glow * facet_shade - 0.34 * top_sh, 0.22, 1.0)
            tile_rough = np.clip(0.14 + 0.18 * (1.0 - fine_n), 0.10, 0.38)
            tile_metal = np.full((h_px, w_px), 0.15, dtype=np.float32)
            tile_h = np.clip(0.48 + 0.30 * facet_edge + 0.16 * fine_n, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=2.2)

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

    mat = bpy.data.materials.new("M_Chandelurk")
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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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


def setup_studio_scene(res_x: int = 440, res_y: int = 440, samples: int = 24):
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.48), 215.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 105.0, 2.4, (0.92, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.52), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="chandelurk_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.48))
        solo_shots = [
            ("matched_3q", (-0.60, -1.88, 0.72)),
            ("front",      (0.00, -2.02, 0.50)),
            ("side_back",  (1.22,  1.56, 0.68)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 1,888t from attic.glb, RIGHT: New Sculpt, max_m=0.854!)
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
        s_shelf = MAX_M  # exact catalog shelf scale max_m = 0.854!
        shelf_z = 0.62
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.47, 0.0, shelf_z)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.47, 0.0, shelf_z)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, shelf_z - 0.02))
        shelf = bpy.context.active_object
        shelf.scale = (3.2, 1.05, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.50, shelf_z + 0.52))
        backwall = bpy.context.active_object
        backwall.scale = (3.2, 0.04, 1.25)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, shelf_z + 1.02))
        topshelf = bpy.context.active_object
        topshelf.scale = (3.2, 1.05, 0.04)

        mat_sh = bpy.data.materials.new("ShelfMat")
        mat_sh.use_nodes = True
        bs = mat_sh.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = (0.82, 0.81, 0.79, 1.0)
        bs.inputs["Roughness"].default_value = 0.78
        for sh_o in (shelf, backwall, topshelf):
            sh_o.data.materials.append(mat_sh)

        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -1.78, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, shelf_z + 0.42)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (chandelurk.jpg)", ref_img),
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
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m (max_m={MAX_M})",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(32, 152, 198))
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
        "home": HOME_ROOM,
        "source_pack": "scenery/attic.glb",
        "max_m": MAX_M,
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
        "material_names": ["M_Chandelurk"],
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
