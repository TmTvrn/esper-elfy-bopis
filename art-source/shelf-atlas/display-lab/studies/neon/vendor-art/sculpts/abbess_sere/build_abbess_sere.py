#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Abbess Sere (`abbess_sere`)
Gallery Source #590 · Home: `market` (`scenery/attic.glb`, max_m: 0.877, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,380 tris vs 2,628 raw -> ~47.5% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 28 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Spectral tapered pale ashen torso (`torso_body`) descending to a ghostly point on Z = 0.000
    with subtle anatomical rib/clavicle shading and diagonal scars across the lower abdomen
  - Solemn bowed & gently tilted elongated alabaster head (`head_egg`) with sorrowful upturned brows,
    downcast closed violet-bruised eyes, delicate nose, and serene downturned lips
  - Ribbed dark charcoal wrapped turban/wimple (`head_wrap`) framing the pale oval face up to Z = 1.000
  - Layered draped nun's habit (`cloak_back`, `lapel_r`, `lapel_l`) in matte dark charcoal wool
    with folded creamy bone-ivory inner lining
  - Flared dark charcoal right bell-sleeve (`sleeve_r`) ringed with 3 crisp bone-ivory liturgical stripes,
    emerging into a slender pale forearm (`arm_r_fore`), palm (`hand_r_palm`), and 3 elongated
    skeletal fingers (`finger_r_0..2`) pressed solemnly over her chest
  - Dark wrought-iron open-bottom crescent medallion (`pendant_crescent`) suspended from twin dark
    necklace cords (`neck_cord_r`, `neck_cord_l`) resting against her sternum
  - Monumental shattered-stone arcane claw arm (`claw_core_arc`, `claw_palm`, 7 jagged faceted slate
    debris plates `shard_0..6`, and 4 colossal hooked stone talons `talon_thumb/index/mid/pinky`)
    sweeping boldly across +X and lunging forward (-Y) with incandescent violet-amethyst fissure glow
    — 100% physically bridged into 1 connected contact assembly (zero floating fragments!)
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/abbess_sere"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/abbess_sere.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "abbess_sere"
DISPLAY_NAME = "Abbess Sere"
GALLERY_NUM = 590
CATEGORY = "Market"
HOME_ROOM = "market"
MAX_M = 0.877
ORIGINAL_RAW_TRIS = 2628
ORIGINAL_DIMS_BLENDER = [0.9384, 0.5679, 1.0000]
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


def crack_pattern(u: np.ndarray, v: np.ndarray, fu: float, fv: float, seed: int, wrap_u: bool = False, width: float = 0.030) -> np.ndarray:
    """Crisp narrow fractured-stone crack mask (1.0 inside deep fissures, 0.0 on solid stone plates)."""
    n1 = fbm_2d(u, v, fu, fv, 3, seed + 11, wrap_u=wrap_u)
    n2 = fbm_2d(u + 0.12 * n1, v + 0.12 * n1, fu * 1.45, fv * 1.45, 3, seed + 47, wrap_u=wrap_u)
    c1 = 1.0 - smoothstep(width * 0.25, width, np.abs(n1 - 0.50))
    c2 = 1.0 - smoothstep(width * 0.22, width * 0.85, np.abs(n2 - 0.48))
    return np.clip(np.maximum(c1, 0.80 * c2), 0.0, 1.0)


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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 8, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.0, smooth: bool = True, smooth_caps: bool = False,
                     jagged_seed: int = None, jagged_amp: float = 0.0):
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
            mul = 1.0
            if jagged_seed is not None and jagged_amp > 0.0:
                # Deterministic faceted stone irregularity (preserves convex cross-section!)
                h = math.sin((i + 1) * 19.37 + (s + 1) * 7.13 + jagged_seed * 3.1)
                mul = 1.0 + jagged_amp * h
            p = pts[i] + b0 * (rx * mul * math.cos(ang)) + b1 * (ry * mul * math.sin(ang))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth_caps)


# ---------------------------------------------------------------------------
# Abbess Sere 3D Sculpt Assembly (28 Watertight Manifold Shells -> 1 Assembly)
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
    # 1. SPECTRAL TAPERED ASHEN TORSO (Ghostly pointed base resting on Z = 0.0!)
    # =========================================================================
    torso_spec = [
        # (cx, cy, z, rx, ry)
        (-0.220,  0.002, 0.000, 0.009, 0.009),  # ghostly tapered point on Z = 0.000
        (-0.214, -0.004, 0.145, 0.044, 0.036),  # lower spectral taper
        (-0.202, -0.012, 0.290, 0.076, 0.056),  # lower hip / belly
        (-0.190, -0.018, 0.430, 0.098, 0.070),  # mid abdomen (under crescent pendant)
        (-0.184, -0.020, 0.565, 0.115, 0.078),  # ribcage & sternum (under right hand)
        (-0.188, -0.012, 0.678, 0.128, 0.076),  # clavicles & shoulders (left shoulder meets claw!)
        (-0.204, -0.018, 0.750, 0.046, 0.044),  # slender pale neck
        (-0.214, -0.028, 0.812, 0.044, 0.044),  # anchored firmly inside head_egg!
    ]
    torso_rings = []
    for cx, cy, z, rx, ry in torso_spec:
        ring = []
        for s in range(10):
            # Seam at +Y so U = 0.50 is dead-center front (-Y)!
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 10
            ring.append((cx + rx * math.cos(ang), cy + ry * math.sin(ang), z))
        torso_rings.append(ring)
    add_shell("torso_body", "ashen_torso", make_closed_loft(torso_rings, smooth=True, smooth_caps=True))

    # =========================================================================
    # 2. SOLEMN BOWED ELONGATED ALABASTER HEAD & WRAPPED DARK CHARCOAL TURBAN
    # =========================================================================
    # +X rotation bows forehead forward & chin downward toward chest; -Y tilts crown gently to viewer's left!
    head_rot = (math.radians(+16.0), math.radians(-10.0), math.radians(-4.0))
    def head_sculpt(phi, ang, lx, ly, lz):
        # Elongated noble forehead tapering gracefully to narrow chin!
        if phi < 0.0:
            t = (-phi) / (0.45 * math.pi)
            lx *= (1.0 - 0.30 * t)
            ly *= (1.0 - 0.18 * t)
        else:
            t = phi / (0.45 * math.pi)
            lx *= (1.0 + 0.04 * t)
        return lx, ly, lz

    add_shell(
        "head_egg", "abbess_face",
        make_ellipsoid_shell(
            (-0.222, -0.056, 0.858), rx=0.076, ry=0.084, rz=0.106,
            n_seg=12, n_lat=6, smooth=True, rot_euler=head_rot, deform_fn=head_sculpt
        )
    )

    # Thick prominent ribbed dark charcoal cloth turban/wimple crowning her forehead & back up to Z ~ 1.01!
    def wrap_sculpt(phi, ang, lx, ly, lz):
        # Slightly flatten front (-Y) so head_egg's pale face emerges cleanly while crown arches tall above forehead!
        if ly < 0.0:
            ly *= 0.84
        if phi > 0.05:
            t = phi / (0.45 * math.pi)
            lx *= (1.0 + 0.12 * t)
            ly *= (1.0 + 0.10 * t)
        return lx, ly, lz

    add_shell(
        "head_wrap", "turban_cloth",
        make_ellipsoid_shell(
            (-0.232, 0.002, 0.896), rx=0.112, ry=0.108, rz=0.118,
            n_seg=10, n_lat=5, smooth=True, rot_euler=head_rot, deform_fn=wrap_sculpt
        )
    )

    # =========================================================================
    # 3. LAYERED DRAPED NUN'S HABIT CLOAK (3 Watertight Convex Draped Panels)
    # =========================================================================
    # Broad heavy charcoal-wool rear mantle with bone-cream inner lining
    cloak_spec = [
        # (cx, cy, z, rx, ry)
        (-0.265, 0.095, 0.155, 0.128, 0.040),  # lower draped cape hem
        (-0.252, 0.118, 0.305, 0.205, 0.064),  # lower back sweep
        (-0.240, 0.124, 0.495, 0.236, 0.074),  # broad mid-back cloak volume (bold dark silhouette!)
        (-0.222, 0.110, 0.690, 0.222, 0.072),  # wide hooded dark shoulders
        (-0.218, 0.076, 0.810, 0.168, 0.060),  # nape & hood drape
        (-0.225, 0.042, 0.888, 0.112, 0.048),  # rooted firmly behind head_wrap!
    ]
    cloak_rings = []
    for cx, cy, z, rx, ry in cloak_spec:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((cx + rx * math.cos(ang), cy + ry * math.sin(ang), z))
        cloak_rings.append(ring)
    add_shell("cloak_back", "cloak_main", make_closed_loft(cloak_rings, smooth=True, smooth_caps=False))

    # Viewer's-left (her right) dark charcoal habit drape with crisp folded cream-ivory INNER lapel trim!
    lapel_r_pts = [
        (-0.296, -0.015, 0.862),  # anchored into head_wrap & cloak_back
        (-0.358, -0.008, 0.745),  # curving broadly over dark right shoulder
        (-0.398, -0.014, 0.585),  # billowing dark charcoal shoulder/sleeve cascade
        (-0.382, -0.026, 0.410),  # dark outer drape cradling striped cuff
        (-0.352, -0.024, 0.238),  # dramatic lower fold with ivory lining peeking inside
        (-0.356, -0.010, 0.095),  # pointed trailing hem tip!
    ]
    lapel_r_rads = [(0.050, 0.028), (0.076, 0.040), (0.088, 0.044), (0.082, 0.042), (0.064, 0.032), (0.024, 0.014)]
    add_shell("lapel_r", "lapel_r_cloth", build_frame_tube(
        lapel_r_pts, lapel_r_rads, n_seg=6, ref_up=Vector((0.0, -1.0, 0.0)), smooth=True
    ))

    # Viewer's-right (her left) dark charcoal shoulder mantle with crisp cream-ivory INNER border facing neck!
    lapel_l_pts = [
        (-0.148, -0.010, 0.862),  # anchored into head_wrap & cloak_back
        (-0.095,  0.012, 0.768),  # dark habit sweeping over left shoulder
        (-0.056,  0.054, 0.635),  # framing upper shattered arm root
        (-0.062,  0.082, 0.470),  # dark habit fold hanging behind claw
        (-0.112,  0.084, 0.315),  # lower left mantle drape
    ]
    lapel_l_rads = [(0.048, 0.026), (0.070, 0.038), (0.078, 0.040), (0.068, 0.036), (0.040, 0.022)]
    add_shell("lapel_l", "lapel_l_cloth", build_frame_tube(
        lapel_l_pts, lapel_l_rads, n_seg=6, ref_up=Vector((0.0, -1.0, 0.0)), smooth=True
    ))

    # =========================================================================
    # 4. STRIPED BELL-SLEEVE & DELICATE RIGHT HAND PRESSED OVER HER HEART
    # =========================================================================
    # Smoothly curved draped dark charcoal bell-sleeve with 3 crisp bone-ivory cuff stripes!
    sleeve_pts = [
        (-0.435, -0.012, 0.382),  # billowing dark elbow fold overlapping lapel_r cleanly!
        (-0.418, -0.048, 0.432),  # mid-sleeve diagonal sweep
        (-0.382, -0.082, 0.478),  # striped bell-cuff band
        (-0.340, -0.106, 0.512),  # open striped cuff angled toward chest!
    ]
    sleeve_rads = [(0.060, 0.052), (0.076, 0.064), (0.070, 0.060), (0.054, 0.048)]
    add_shell("sleeve_r", "striped_sleeve", build_frame_tube(
        sleeve_pts, sleeve_rads, n_seg=8, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Slender pale ashen forearm emerging from the striped cuff
    add_shell("arm_r_fore", "ashen_limb", build_frame_tube(
        [(-0.365, -0.095, 0.494), (-0.326, -0.108, 0.534), (-0.292, -0.114, 0.562)],
        [(0.032, 0.028), (0.026, 0.023), (0.022, 0.019)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Flattened graceful pale palm resting on her upper chest
    add_shell("hand_r_palm", "ashen_limb", build_frame_tube(
        [(-0.298, -0.112, 0.558), (-0.264, -0.116, 0.588), (-0.236, -0.110, 0.610)],
        [(0.024, 0.016), (0.030, 0.015), (0.026, 0.013)],
        n_seg=6, ref_up=Vector((0.0, -1.0, 0.0)), smooth=True
    ))

    # 3 slender elongated saintly fingers splayed delicately across her sternum
    finger_specs = [
        ("finger_r_0", [(-0.248, -0.110, 0.608), (-0.218, -0.104, 0.638), (-0.192, -0.095, 0.664)]),
        ("finger_r_1", [(-0.242, -0.112, 0.600), (-0.205, -0.106, 0.620), (-0.174, -0.096, 0.634)]),
        ("finger_r_2", [(-0.242, -0.112, 0.588), (-0.212, -0.108, 0.594), (-0.188, -0.102, 0.598)]),
    ]
    for fnm, fpts in finger_specs:
        add_shell(fnm, "ashen_limb", build_frame_tube(
            fpts, [(0.009, 0.008), (0.007, 0.006), (0.004, 0.004)],
            n_seg=4, ref_up=Vector((0.0, -1.0, 0.0)), smooth=True
        ))

    # =========================================================================
    # 5. DARK FORGED-IRON CRESCENT MEDALLION NECKLACE
    # =========================================================================
    add_shell("neck_cord_r", "forged_iron", build_frame_tube(
        [(-0.238, -0.056, 0.742), (-0.214, -0.096, 0.605), (-0.196, -0.096, 0.478)],
        [(0.007, 0.007), (0.007, 0.007), (0.007, 0.007)],
        n_seg=4, ref_up=Vector((0.0, -1.0, 0.0)), smooth=False
    ))
    add_shell("neck_cord_l", "forged_iron", build_frame_tube(
        [(-0.162, -0.056, 0.742), (-0.172, -0.096, 0.605), (-0.188, -0.096, 0.478)],
        [(0.007, 0.007), (0.007, 0.007), (0.007, 0.007)],
        n_seg=4, ref_up=Vector((0.0, -1.0, 0.0)), smooth=False
    ))

    # Iconic open-bottom crescent/horseshoe dark wrought-iron pendant resting against belly!
    pend_pts = []
    pend_cx, pend_cy, pend_cz, pend_r = -0.192, -0.094, 0.438, 0.044
    # Sweep from -60 deg counterclockwise up over +90 deg (top) around to +240 deg (open at bottom -90 deg!)
    for deg in (-60.0, 0.0, 60.0, 120.0, 180.0, 240.0):
        rad = math.radians(deg)
        pend_pts.append((pend_cx + pend_r * math.cos(rad), pend_cy, pend_cz + pend_r * math.sin(rad)))
    add_shell("pendant_crescent", "forged_iron", build_frame_tube(
        pend_pts, [(0.011, 0.010)] * len(pend_pts),
        n_seg=4, ref_up=Vector((0.0, -1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 6. MONUMENTAL SHATTERED-STONE ARCANE VIOLET CLAW ARM (100% Connected!)
    # =========================================================================
    # Continuous jagged stone-and-violet-fissure sweeping arm arc from left shoulder to massive claw palm!
    arc_pts = [
        (-0.105, -0.005, 0.675),  # deeply anchored inside torso_body left shoulder!
        (-0.008,  0.022, 0.732),  # fractured shoulder burst
        ( 0.132,  0.046, 0.768),  # high sweeping upper arc
        ( 0.285,  0.032, 0.715),  # upper-right sweeping elbow crest
        ( 0.382, -0.005, 0.585),  # bold outermost right curve
        ( 0.348, -0.068, 0.442),  # massive rocky wrist turning forward (-Y)
        ( 0.248, -0.118, 0.402),  # coalescing directly into claw_palm hub!
    ]
    arc_rads = [
        (0.044, 0.038),
        (0.046, 0.040),
        (0.048, 0.044),
        (0.056, 0.050),
        (0.066, 0.058),
        (0.078, 0.070),
        (0.094, 0.084),
    ]
    add_shell("claw_core_arc", "claw_core", build_frame_tube(
        arc_pts, arc_rads, n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)),
        seam_angle=0.25, smooth=False, jagged_seed=17, jagged_amp=0.14
    ))

    # Heavy craggy faceted stone palm mass with incandescent violet energy cracks!
    def palm_sculpt(phi, ang, lx, ly, lz):
        j = 1.0 + 0.13 * math.sin(ang * 3.0 + phi * 4.0)
        return lx * j, ly * j, lz * j

    add_shell(
        "claw_palm", "claw_palm",
        make_ellipsoid_shell(
            (0.240, -0.125, 0.400), rx=0.110, ry=0.102, rz=0.098,
            n_seg=6, n_lat=4, smooth=False, deform_fn=palm_sculpt
        )
    )

    # 7 Jagged Faceted Stone Debris Plates jutting dynamically off claw_core_arc (0 floating parts!)
    shard_specs = [
        # (name, p_root_inside_arc, p_mid, p_tip_jutting_out, r0, r1, r2, seed)
        ("shard_0", (-0.032,  0.015, 0.715), (-0.022, -0.018, 0.756), (-0.002, -0.032, 0.792), (0.036, 0.022), (0.044, 0.024), (0.014, 0.010), 101),
        ("shard_1", ( 0.108,  0.042, 0.765), ( 0.135,  0.028, 0.808), ( 0.184,  0.018, 0.822), (0.038, 0.022), (0.048, 0.024), (0.014, 0.010), 102),
        ("shard_2", ( 0.258,  0.036, 0.728), ( 0.312,  0.026, 0.772), ( 0.368,  0.014, 0.785), (0.042, 0.024), (0.052, 0.026), (0.016, 0.010), 103),
        ("shard_3", ( 0.358,  0.008, 0.635), ( 0.408, -0.002, 0.658), ( 0.448, -0.012, 0.630), (0.044, 0.026), (0.054, 0.028), (0.016, 0.010), 104),
        ("shard_4", ( 0.372, -0.024, 0.535), ( 0.422, -0.035, 0.515), ( 0.448, -0.052, 0.468), (0.046, 0.026), (0.054, 0.028), (0.016, 0.010), 105),
        ("shard_5", ( 0.338, -0.072, 0.422), ( 0.388, -0.095, 0.388), ( 0.418, -0.112, 0.335), (0.044, 0.026), (0.050, 0.026), (0.016, 0.010), 106),
        ("shard_6", ( 0.205,  0.032, 0.732), ( 0.188, -0.008, 0.688), ( 0.148, -0.035, 0.652), (0.034, 0.020), (0.040, 0.022), (0.012, 0.009), 107),
    ]
    for snm, p0, p1, p2, r0, r1, r2, sd in shard_specs:
        add_shell(snm, "stone_shard", build_frame_tube(
            [p0, p1, p2], [r0, r1, r2], n_seg=4,
            ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25,
            smooth=False, jagged_seed=sd, jagged_amp=0.12
        ))

    # 4 COLOSSAL HOOKED STONE TALONS reaching menacingly left & forward (-X, -Y) from claw_palm!
    talon_specs = [
        # 1. Massive upper thumb hooking up, then arching sharply left-down!
        (
            "talon_thumb",
            [
                ( 0.245, -0.105, 0.455),
                ( 0.195, -0.128, 0.558),
                ( 0.110, -0.146, 0.592),
                ( 0.036, -0.158, 0.562),
                (-0.010, -0.168, 0.512),
            ],
            [(0.062, 0.054), (0.054, 0.046), (0.040, 0.034), (0.025, 0.021), (0.008, 0.007)],
            201,
        ),
        # 2. Huge reaching upper-middle index talon lunging far left-forward toward her waist!
        (
            "talon_index",
            [
                ( 0.212, -0.128, 0.432),
                ( 0.108, -0.172, 0.472),
                ( 0.002, -0.212, 0.462),
                (-0.068, -0.240, 0.420),
                (-0.102, -0.255, 0.365),
            ],
            [(0.064, 0.056), (0.056, 0.048), (0.042, 0.036), (0.026, 0.022), (0.008, 0.007)],
            202,
        ),
        # 3. Colossal foreground central spear-talon thrusting aggressively forward-down (-Y)!
        (
            "talon_mid",
            [
                ( 0.230, -0.140, 0.378),
                ( 0.148, -0.228, 0.362),
                ( 0.075, -0.295, 0.312),
                ( 0.018, -0.335, 0.252),
                (-0.025, -0.348, 0.198),
            ],
            [(0.070, 0.062), (0.060, 0.052), (0.044, 0.038), (0.026, 0.022), (0.008, 0.007)],
            203,
        ),
        # 4. Sweeping lower framing pinky talon curving down & hooking back inward!
        (
            "talon_pinky",
            [
                ( 0.285, -0.102, 0.352),
                ( 0.322, -0.145, 0.270),
                ( 0.252, -0.185, 0.208),
                ( 0.162, -0.208, 0.198),
                ( 0.095, -0.220, 0.214),
            ],
            [(0.058, 0.050), (0.050, 0.042), (0.038, 0.032), (0.023, 0.020), (0.007, 0.006)],
            204,
        ),
    ]
    for tnm, tpts, trads, tsd in talon_specs:
        add_shell(tnm, "stone_talon", build_frame_tube(
            tpts, trads, n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)),
            seam_angle=math.pi * 0.25, smooth=False, jagged_seed=tsd, jagged_amp=0.11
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

    # Row 1: Huge Hero Focal Tiles — Solemn Face, Spectral Torso & Glowing Claw Core (V = 0.650..0.988, 346px tall!)
    layout["head_egg"]      = (0.012, 0.650, 0.340, 0.988)
    layout["torso_body"]    = (0.356, 0.650, 0.680, 0.988)
    layout["claw_core_arc"] = (0.696, 0.650, 0.988, 0.988)

    # Row 2: Habit Cloak, Turban, Lapels & Striped Sleeve (5 large cloth tiles, V = 0.425..0.634, 214px tall!)
    place_row([
        "cloak_back", "head_wrap", "lapel_r", "lapel_l", "sleeve_r"
    ], 0.425, 0.634, gap_u=0.016)

    # Row 3: Claw Palm + 4 Colossal Hooked Stone Talons (5 tiles, V = 0.230..0.409, 183px tall!)
    place_row([
        "claw_palm", "talon_thumb", "talon_index", "talon_mid", "talon_pinky"
    ], 0.230, 0.409, gap_u=0.016)

    # Row 4: 7 Jagged Shattered-Stone Debris Plates (7 tiles, V = 0.112..0.214, 104px tall!)
    place_row([f"shard_{i}" for i in range(7)], 0.112, 0.214, gap_u=0.016)

    # Row 5: Right Forearm, Palm, 3 Fingers, Twin Necklace Cords & Crescent Medallion (8 tiles, V = 0.012..0.096, 86px tall!)
    place_row([
        "arm_r_fore", "hand_r_palm", "finger_r_0", "finger_r_1", "finger_r_2",
        "neck_cord_r", "neck_cord_l", "pendant_crescent"
    ], 0.012, 0.096, gap_u=0.016)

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
    Paint 4x1024x1024 pale ashen scarred skin, sorrowful closed violet-bruised face,
    deep charcoal wool nun's habit with creamy bone-ivory lining & 3 sleeve stripes,
    forged dark iron crescent medallion, and shattered lavender-grey stone claw plates
    radiating incandescent arcane violet-amethyst fissure energy!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.38, 0.36, 0.40), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.72, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    ASH_LIGHT    = np.array([0.620, 0.598, 0.628], dtype=np.float32)  # Pale alabaster-ash skin highlight
    ASH_MID      = np.array([0.455, 0.432, 0.468], dtype=np.float32)  # Weathered ashen grey-lilac skin
    ASH_SHADOW   = np.array([0.245, 0.228, 0.265], dtype=np.float32)  # Deep skin hollow & spectral fold
    EYE_BRUISE   = np.array([0.295, 0.165, 0.385], dtype=np.float32)  # Bruised lilac-violet eye shadow
    LASH_INK     = np.array([0.055, 0.032, 0.072], dtype=np.float32)  # Closed sorrowful lash & brow line
    SCAR_DARK    = np.array([0.225, 0.135, 0.138], dtype=np.float32)  # Diagonal old abdomen claw scars
    HABIT_DARK   = np.array([0.068, 0.068, 0.082], dtype=np.float32)  # Deep charcoal-black nun's wool
    HABIT_FOLD   = np.array([0.165, 0.165, 0.188], dtype=np.float32)  # Charcoal cloth weave highlight
    CREAM_LIGHT  = np.array([0.745, 0.702, 0.610], dtype=np.float32)  # Bone-ivory habit lining & stripes
    CREAM_DIRTY  = np.array([0.445, 0.405, 0.340], dtype=np.float32)  # Weathered soiled ivory fold
    IRON_DARK    = np.array([0.120, 0.115, 0.118], dtype=np.float32)  # Forged dark iron medallion shadow
    IRON_EDGE    = np.array([0.310, 0.295, 0.285], dtype=np.float32)  # Burnished wrought-iron rim
    STONE_LIGHT  = np.array([0.465, 0.438, 0.515], dtype=np.float32)  # Weathered lavender-slate stone ridge
    STONE_DARK   = np.array([0.155, 0.140, 0.198], dtype=np.float32)  # Deep dark granite fracture shadow
    VIOLET_GLOW  = np.array([0.520, 0.115, 0.960], dtype=np.float32)  # Deep arcane amethyst crevice energy
    VIOLET_CORE  = np.array([0.840, 0.540, 1.000], dtype=np.float32)  # Bright inner violet fissure seam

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

        seed = 5900 + idx * 41
        wrap = role in ("abbess_face", "ashen_torso", "ashen_limb", "turban_cloth", "cloak_main", "striped_sleeve")
        soft_n = fbm_2d(U, V, 7.0, 7.0, 3, seed + 3, wrap_u=wrap)
        med_n = fbm_2d(U, V, 16.0, 16.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 32.0, 32.0, 2, seed + 31, wrap_u=wrap)

        # Shared pale weathered alabaster-ashen skin base
        t_ash = np.clip(0.28 + 0.42 * soft_n + 0.30 * med_n, 0.0, 1.0)
        ash_base = ASH_SHADOW * (1.0 - t_ash[..., None]) + ASH_LIGHT * t_ash[..., None]
        pore_m = 1.0 - smoothstep(0.012, 0.045, np.abs(med_n - 0.50))
        ash_base = ash_base * (1.0 - 0.22 * pore_m[..., None]) + ASH_SHADOW * (0.22 * pore_m[..., None])

        # Shared dark charcoal wool weave base
        weave = 0.5 + 0.5 * np.sin(U * 76.0 * math.pi) * np.sin(V * 76.0 * math.pi)
        t_hab = np.clip(0.18 + 0.54 * soft_n + 0.28 * weave, 0.0, 1.0)
        habit_base = HABIT_DARK * (1.0 - t_hab[..., None]) + HABIT_FOLD * t_hab[..., None]

        # Shared creamy bone-ivory weathered linen base
        t_crm = np.clip(0.28 + 0.46 * soft_n + 0.26 * med_n, 0.0, 1.0)
        cream_base = CREAM_DIRTY * (1.0 - t_crm[..., None]) + CREAM_LIGHT * t_crm[..., None]

        # Shared cracked dark weathered lavender-slate stone base (chipped high-contrast rocky facets!)
        cracks = crack_pattern(U, V, 6.0, 6.0, seed + 59, wrap_u=False, width=0.026)
        rock_chip = fbm_2d(U, V, 12.0, 12.0, 3, seed + 67, wrap_u=False)
        t_st = np.clip(0.16 + 0.46 * rock_chip + 0.38 * fine_n, 0.0, 1.0)
        stone_base = STONE_DARK * (1.0 - t_st[..., None]) + STONE_LIGHT * t_st[..., None]
        # Dark fractured rock crevices even where non-emissive!
        fine_cr = crack_pattern(U, V, 11.0, 11.0, seed + 73, wrap_u=False, width=0.024)
        stone_base = stone_base * (1.0 - 0.52 * fine_cr[..., None]) + (STONE_DARK * 0.48) * (0.52 * fine_cr[..., None])

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.72, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "abbess_face":
            # Elongated serene sorrowful face dead-center at U = 0.50 (-Y), V in [0.14..0.86]!
            fx = (U - 0.50) / 0.165
            fz = (V - 0.50) / 0.305
            col = ash_base * 0.68 + ASH_LIGHT * 0.32

            # Sculpted cheekbone & temple hollow shading
            cheek_sh = smoothstep(0.42, 1.02, np.abs(fx)) * (1.0 - smoothstep(0.28, 0.78, np.abs(fz + 0.14)))
            col = col * (1.0 - 0.38 * cheek_sh[..., None]) + ASH_SHADOW * (0.38 * cheek_sh[..., None])

            # Subtle vertical porcelain forehead suture seam (`fx ~ 0, fz in 0.44..0.90`)
            suture = (1.0 - smoothstep(0.012, 0.036, np.abs(fx - 0.02 * np.sin(fz * 14.0)))) * smoothstep(0.44, 0.54, fz) * (1.0 - smoothstep(0.84, 0.94, fz))
            col = col * (1.0 - 0.38 * suture[..., None]) + ASH_SHADOW * (0.38 * suture[..., None])

            # Deep bruised amethyst-violet eye-socket shadows & sorrowful closed downcast eyes!
            socket = np.zeros_like(U)
            eye_lash = np.zeros_like(U)
            brows = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                # Bruised violet eye hollow extending subtly down beneath closed lids
                d_sock = np.sqrt(((fx - sgn * 0.40) / 0.30) ** 2 + ((fz + 0.03) / 0.21) ** 2)
                socket = np.maximum(socket, 1.0 - smoothstep(0.20, 1.05, d_sock))

                # Bold downcast closed sorrowful eye arc (sweeping steeply down toward outer corners!)
                ex = (fx - sgn * 0.40) / 0.27
                ex_c = np.clip(ex, -1.0, 1.0)
                lash_z = -0.02 - 0.095 * (1.0 - ex_c * ex_c) + 0.055 * sgn * ex_c
                lash_m = (1.0 - smoothstep(0.88, 1.08, np.abs(ex))) * (1.0 - smoothstep(0.024, 0.062, np.abs(fz - lash_z)))
                eye_lash = np.maximum(eye_lash, lash_m)

                # Crisp mournful upturned inner eyebrows (`fx = +-0.32, fz ~ 0.22..0.38`)!
                bx = (fx - sgn * 0.33) / 0.21
                bx_c = np.clip(bx, -1.0, 1.0)
                inner_t = 0.5 * (1.0 - sgn * bx_c)
                brow_z = 0.20 + 0.19 * (inner_t ** 1.3)
                brow_m = (1.0 - smoothstep(0.84, 1.06, np.abs(bx))) * (1.0 - smoothstep(0.018, 0.046, np.abs(fz - brow_z)))
                brows = np.maximum(brows, brow_m)

            # Delicate vertical nose ridge highlight & faint nostrils
            nose_hi = (1.0 - smoothstep(0.04, 0.13, np.abs(fx))) * smoothstep(-0.26, -0.10, fz) * (1.0 - smoothstep(0.14, 0.26, fz))
            nostrils = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                dn = np.sqrt(((fx - sgn * 0.085) / 0.052) ** 2 + ((fz + 0.26) / 0.032) ** 2)
                nostrils = np.maximum(nostrils, 1.0 - smoothstep(0.42, 0.96, dn))

            # Gentle small solemn downturned serene closed mouth (`fx in -0.20..+0.20, fz ~ -0.50`)
            mx = fx / 0.22
            mouth_z = -0.50 - 0.028 * (1.0 - np.clip(mx, -1.0, 1.0) ** 2)
            mouth_line = (1.0 - smoothstep(0.84, 1.06, np.abs(mx))) * (1.0 - smoothstep(0.014, 0.038, np.abs(fz - mouth_z)))
            lip_tint = (1.0 - smoothstep(0.80, 1.10, np.abs(mx))) * (1.0 - smoothstep(0.028, 0.072, np.abs(fz - mouth_z)))

            col = col * (1.0 - 0.62 * socket[..., None]) + EYE_BRUISE * (0.62 * socket[..., None])
            col = np.clip(col + 0.07 * nose_hi[..., None], 0.0, 1.0)
            col = col * (1.0 - 0.52 * nostrils[..., None]) + ASH_SHADOW * (0.52 * nostrils[..., None])
            col = col * (1.0 - 0.26 * lip_tint[..., None]) + ASH_SHADOW * (0.26 * lip_tint[..., None])
            col = col * (1.0 - 0.82 * mouth_line[..., None]) + LASH_INK * (0.82 * mouth_line[..., None])
            col = col * (1.0 - 0.96 * eye_lash[..., None]) + LASH_INK * (0.96 * eye_lash[..., None])
            col = col * (1.0 - 0.90 * brows[..., None]) + LASH_INK * (0.90 * brows[..., None])

            tile_col = col
            tile_ao = np.clip(0.72 + 0.26 * soft_n - 0.30 * socket - 0.45 * eye_lash - 0.22 * mouth_line, 0.18, 1.0)
            tile_rough = np.clip(0.64 + 0.14 * (1.0 - soft_n) - 0.08 * nose_hi, 0.46, 0.84)
            tile_h = np.clip(0.52 + 0.14 * nose_hi - 0.28 * socket - 0.24 * eye_lash - 0.14 * mouth_line - 0.14 * suture, 0.0, 1.0)

        elif role == "ashen_torso":
            # Pale ghostly torso: U = 0.50 is dead-center front (-Y), V in [0.14..0.86] is Z=0..0.81!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = ash_base.copy()

            # Vertical spectral tapering skin-folds near lower ghostly tip (vn < 0.36)
            pleat = 0.5 + 0.5 * np.sin((U * 14.0 + 0.6 * soft_n) * 2.0 * math.pi)
            low_m = 1.0 - smoothstep(0.18, 0.46, vn)
            col = col * (1.0 - 0.32 * low_m[..., None] * (1.0 - pleat[..., None])) + ASH_SHADOW * (0.32 * low_m[..., None] * (1.0 - pleat[..., None]))

            # Subtle sternum / clavicle shadow & ribcage contour on front (`U ~ 0.50`)
            sternum = (1.0 - smoothstep(0.02, 0.07, np.abs(U - 0.50))) * smoothstep(0.56, 0.66, vn) * (1.0 - smoothstep(0.80, 0.90, vn))
            clav = (1.0 - smoothstep(0.022, 0.048, np.abs(vn - (0.81 + 0.04 * np.abs(U - 0.50))))) * (1.0 - smoothstep(0.08, 0.18, np.abs(U - 0.50)))
            col = col * (1.0 - 0.26 * sternum[..., None]) + ASH_SHADOW * (0.26 * sternum[..., None])
            col = np.clip(col + 0.08 * clav[..., None], 0.0, 1.0)

            # Diagonal old claw-like scars across lower-left belly (`U ~ 0.54..0.64, vn ~ 0.28..0.46`, matching ref!)
            scars = np.zeros_like(U)
            for off in (-0.024, 0.0, 0.026):
                d_sc = np.abs((vn - 0.36) - 1.15 * (U - (0.57 + off)))
                in_sc = (1.0 - smoothstep(0.004, 0.011, d_sc)) * smoothstep(0.51, 0.54, U) * (1.0 - smoothstep(0.62, 0.66, U))
                scars = np.maximum(scars, in_sc)
            col = col * (1.0 - 0.72 * scars[..., None]) + SCAR_DARK * (0.72 * scars[..., None])

            # Fractured stone transition & faint arcane violet seepage on her left shoulder (`U ~ 0.70..0.85, vn > 0.72`)!
            sh_m = smoothstep(0.66, 0.74, U) * (1.0 - smoothstep(0.84, 0.92, U)) * smoothstep(0.68, 0.78, vn)
            sh_cr = cracks * sh_m
            col = col * (1.0 - 0.72 * sh_m[..., None]) + stone_base * (0.72 * sh_m[..., None])
            col = col * (1.0 - 0.70 * sh_cr[..., None]) + VIOLET_GLOW * (0.70 * sh_cr[..., None])

            tile_col = col
            tile_em = VIOLET_GLOW * (sh_cr[..., None] * 0.45)
            tile_ao = np.clip(0.62 + 0.34 * soft_n - 0.25 * low_m * (1.0 - pleat) - 0.32 * scars, 0.22, 1.0)
            tile_rough = np.clip(0.68 + 0.16 * (1.0 - soft_n), 0.50, 0.88)
            tile_h = np.clip(0.50 + 0.16 * pleat * low_m + 0.12 * clav - 0.28 * scars - 0.26 * sh_cr, 0.0, 1.0)

        elif role == "ashen_limb":
            # Slender pale ashen right forearm, palm & delicate fingers with subtle knuckle/tendon shading
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            tendon = 0.5 + 0.5 * np.sin(U * 6.0 * math.pi)
            col = ash_base * (0.88 + 0.12 * tendon[..., None])
            tile_col = col
            tile_ao = np.clip(0.68 + 0.28 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.66 + 0.14 * (1.0 - med_n), 0.48, 0.84)
            tile_h = np.clip(0.50 + 0.14 * tendon + 0.10 * med_n, 0.0, 1.0)

        elif role == "turban_cloth":
            # Deep charcoal ribbed wrapped headscarf/turban with bold parallel diagonal fabric wrap folds!
            folds = 0.5 + 0.5 * np.sin((V * 14.0 + U * 3.0 + 0.4 * soft_n) * 2.0 * math.pi)
            fold_crevice = 1.0 - smoothstep(0.15, 0.45, folds)
            col = habit_base * (0.68 + 0.46 * folds[..., None])
            col = col * (1.0 - 0.60 * fold_crevice[..., None]) + (HABIT_DARK * 0.45) * (0.60 * fold_crevice[..., None])
            tile_col = col
            tile_ao = np.clip(0.38 + 0.58 * folds, 0.16, 1.0)
            tile_rough = np.clip(0.82 + 0.10 * (1.0 - folds), 0.70, 0.94)
            tile_h = np.clip(0.20 + 0.66 * folds + 0.10 * weave, 0.0, 1.0)

        elif role == "cloak_main":
            # Broad draped dark charcoal habit cloak; ONLY narrow inner cavity facing her torso (`U ~ 0.40..0.60`) is cream!
            inner_m = (1.0 - smoothstep(0.08, 0.15, np.abs(U - 0.50)))
            drape = 0.5 + 0.5 * np.sin((U * 10.0 + 0.5 * soft_n) * 2.0 * math.pi)
            col = habit_base * (1.0 - inner_m[..., None]) + cream_base * inner_m[..., None]
            col = col * (0.78 + 0.26 * drape[..., None])
            tile_col = col
            tile_ao = np.clip(0.46 + 0.48 * drape, 0.20, 1.0)
            tile_rough = np.clip(0.82 + 0.10 * (1.0 - drape), 0.70, 0.94)
            tile_h = np.clip(0.36 + 0.40 * drape + 0.12 * weave, 0.0, 1.0)

        elif role in ("lapel_r_cloth", "lapel_l_cloth"):
            # Bold DARK CHARCOAL outer habit folds with a CRISP NARROW BONE-CREAM INNER LINING BORDER facing her chest/face!
            if role == "lapel_r_cloth":
                # Viewer's left lapel: inner (+X, front-right) border is U < 0.22 or U > 0.86; outer (-X, front-left & back) is DEEP CHARCOAL!
                cream_m = np.maximum(1.0 - smoothstep(0.18, 0.25, U), smoothstep(0.84, 0.90, U))
                edge_seam = (1.0 - smoothstep(0.014, 0.042, np.abs(U - 0.22))) + (1.0 - smoothstep(0.014, 0.042, np.abs(U - 0.87)))
            else:
                # Viewer's right lapel: inner (-X, front-left) border is U in [0.30..0.58]; outer (+X shoulder & back) is DEEP CHARCOAL!
                cream_m = smoothstep(0.28, 0.35, U) * (1.0 - smoothstep(0.54, 0.62, U))
                edge_seam = (1.0 - smoothstep(0.014, 0.042, np.abs(U - 0.31))) + (1.0 - smoothstep(0.014, 0.042, np.abs(U - 0.58)))
            edge_seam = np.clip(edge_seam, 0.0, 1.0)
            fold_v = 0.5 + 0.5 * np.sin((U * 6.0 + V * 4.0 + 0.5 * soft_n) * 2.0 * math.pi)
            col = habit_base * (1.0 - cream_m[..., None]) + cream_base * cream_m[..., None]
            col = col * (0.80 + 0.24 * fold_v[..., None])
            col = col * (1.0 - 0.45 * edge_seam[..., None]) + (HABIT_DARK * 0.5) * (0.45 * edge_seam[..., None])

            tile_col = col
            tile_ao = np.clip(0.52 + 0.44 * fold_v - 0.26 * edge_seam, 0.20, 1.0)
            tile_rough = np.clip(0.80 + 0.12 * (1.0 - fold_v), 0.68, 0.94)
            tile_h = np.clip(0.42 + 0.30 * fold_v + 0.16 * cream_m - 0.22 * edge_seam, 0.0, 1.0)

        elif role == "striped_sleeve":
            # Deep charcoal draped bell-sleeve with 3 BOLD CRISP PARALLEL BONE-IVORY LITURGICAL STRIPES near cuff!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            stripes = np.zeros_like(U)
            for sv in (0.64, 0.76, 0.88):
                stripes = np.maximum(stripes, 1.0 - smoothstep(0.022, 0.036, np.abs(vn - sv)))
            top_cap = smoothstep(0.88, 0.91, V)
            cream_m = np.clip(np.maximum(stripes, top_cap * 0.85), 0.0, 1.0)
            fold = 0.5 + 0.5 * np.sin((U * 8.0 + 0.4 * soft_n) * 2.0 * math.pi)
            col = habit_base * (1.0 - cream_m[..., None]) + cream_base * cream_m[..., None]
            col = col * (0.80 + 0.24 * fold[..., None])

            tile_col = col
            tile_ao = np.clip(0.48 + 0.46 * fold, 0.20, 1.0)
            tile_rough = np.clip(0.82 + 0.10 * (1.0 - fold), 0.68, 0.94)
            tile_h = np.clip(0.40 + 0.28 * fold + 0.22 * stripes, 0.0, 1.0)

        elif role == "forged_iron":
            # Hammered dark wrought-iron crescent medallion & dark iron necklace cords
            t_ir = np.clip(0.20 + 0.46 * soft_n + 0.34 * fine_n, 0.0, 1.0)
            tile_col = IRON_DARK * (1.0 - t_ir[..., None]) + IRON_EDGE * t_ir[..., None]
            tile_ao = np.clip(0.54 + 0.42 * soft_n, 0.24, 1.0)
            tile_rough = np.clip(0.38 + 0.22 * (1.0 - fine_n), 0.28, 0.64)
            tile_metal = np.clip(0.82 - 0.14 * (1.0 - soft_n), 0.62, 0.92)
            tile_h = np.clip(0.46 + 0.26 * fine_n + 0.14 * soft_n, 0.0, 1.0)

        elif role in ("claw_core", "claw_palm", "stone_shard", "stone_talon"):
            # Moody dark weathered granite/slate plates split by TIGHT CONCENTRATED ARCANE VIOLET FISSURES!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            if role == "claw_core":
                # Concentrated arcane amethyst fissures pulsing inside the shattered stone arm!
                cr_a = crack_pattern(U, V, 5.5, 9.0, seed + 71, width=0.024)
                glow_m = np.clip(cr_a * 0.95, 0.0, 1.0)
                em_gain = 1.00
            elif role == "claw_palm":
                # Deep glowing amethyst core radiating between craggy knuckle slabs!
                cr_a = crack_pattern(U, V, 6.0, 6.0, seed + 83, width=0.028)
                glow_m = np.clip(cr_a * 1.05, 0.0, 1.0)
                em_gain = 1.15
            elif role == "stone_shard":
                # Solid weathered grey-slate debris plates with subtle violet glow ONLY right at their root seam!
                cr_a = crack_pattern(U, V, 5.0, 5.0, seed + 97, width=0.020)
                root_m = 1.0 - smoothstep(0.06, 0.34, vn)
                glow_m = np.clip(cr_a * (0.20 + 0.75 * root_m), 0.0, 1.0)
                em_gain = 0.78
            else:
                # Colossal carved stone talons: solid weathered craggy slate blades with deep violet energy
                # glowing strictly along the knuckle base crevices (vn < 0.45), fading to raw cracked stone tips!
                cr_a = crack_pattern(U, V, 5.0, 8.0, seed + 113, width=0.022)
                base_m = 1.0 - smoothstep(0.08, 0.48, vn)
                glow_m = np.clip(cr_a * base_m * 0.95, 0.0, 1.0)
                em_gain = 0.90

            # Crisp dark bevel rim bordering each glowing crack so stone slabs read solid and three-dimensional!
            rim_dark = smoothstep(0.06, 0.34, glow_m) * (1.0 - smoothstep(0.45, 0.76, glow_m))
            hot_core = smoothstep(0.62, 0.96, glow_m)
            v_col = VIOLET_GLOW * (1.0 - 0.42 * hot_core[..., None]) + VIOLET_CORE * (0.42 * hot_core[..., None])

            col = stone_base.copy()
            if role == "stone_talon":
                # Subtle worn pale-slate stone ridge highlight toward sharp talon tips
                tip_pale = smoothstep(0.64, 0.96, vn)
                col = col * (1.0 - 0.32 * tip_pale[..., None]) + STONE_LIGHT * (0.32 * tip_pale[..., None])
            col = col * (1.0 - 0.65 * rim_dark[..., None]) + (STONE_DARK * 0.38) * (0.65 * rim_dark[..., None])
            col = col * (1.0 - glow_m[..., None]) + v_col * glow_m[..., None]

            tile_col = col
            tile_em = v_col * (glow_m[..., None] * em_gain)
            tile_ao = np.clip(0.46 + 0.46 * rock_chip - 0.36 * rim_dark - 0.24 * fine_cr + 0.40 * glow_m, 0.16, 1.0)
            tile_rough = np.clip(0.78 - 0.42 * glow_m + 0.12 * (1.0 - fine_n), 0.24, 0.94)
            tile_metal = np.clip(0.06 * (1.0 - glow_m), 0.0, 0.10)
            tile_h = np.clip(0.58 + 0.26 * fine_n + 0.14 * rock_chip - 0.50 * glow_m - 0.28 * fine_cr - 0.22 * rim_dark, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=2.4)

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

    mat = bpy.data.materials.new("M_AbbessSere")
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
    nrm_map.inputs["Strength"].default_value = 0.92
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
    bg_env.inputs["Strength"].default_value = 0.75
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.50), 215.0, 1.8, (1.00, 0.98, 0.95))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 105.0, 2.4, (0.93, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 145.0, 1.6, (0.98, 0.96, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="abbess_sere_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.52, -1.92, 0.68)),
            ("front",      (0.00, -2.02, 0.52)),
            ("side_back",  (1.25,  1.58, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 2,628t from attic.glb, RIGHT: New Sculpt, max_m=0.877!)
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
        s_shelf = MAX_M  # exact catalog shelf scale max_m = 0.877!
        shelf_z = 0.62
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.46, 0.0, shelf_z)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.46, 0.0, shelf_z)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, shelf_z - 0.02))
        shelf = bpy.context.active_object
        shelf.scale = (3.2, 1.05, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.50, shelf_z + 0.54))
        backwall = bpy.context.active_object
        backwall.scale = (3.2, 0.04, 1.25)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, shelf_z + 1.04))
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
        cam.rotation_euler = (Vector((0.0, 0.0, shelf_z + 0.44)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (abbess_sere.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(122, 76, 176))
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
        "material_names": ["M_AbbessSere"],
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
