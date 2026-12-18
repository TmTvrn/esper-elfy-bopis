#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Gildgrin (`gildgrin`)
Gallery Source #291 · Home: `vaultgame` (`scenery/attic.glb`, max_m: 0.31, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,950 tris vs 4,876 raw -> ~60% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 34 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Stepped faceted antique-gold spinning-top finial (`top_finial`, Z = 0.000)
  - Plump spherical rosy-bruised fleshy vault-body (`belly_orb`) wrapped in tattered off-white linen
    bandages, encrusted down the front (-Y) with a mosaic antique-gold belly plate and 5 bright
    glowing molten-gold furnace/coin slots!
  - Gleeful double-chinned cherub-goblin head (`head_orb`, `double_chin`, `nose_bud`) with flushed
    rosy cheeks, happy crescent squinting eyes, and a wide gap-toothed joyful laughing grin
  - Faceted antique-gold crown crest (`crown_band`, `crown_c`, `crown_l`, `crown_r`) and twin bold
    angular bent geometric antique-gold urn/vault handles (`handle_r`, `handle_l`)
  - Chubby linen-bandaged arms (`arm_r`, `arm_l`) with clasped rosy hands (`hand_r`, `hand_l`)
    tucked cheerfully under his double chin
  - Lower antique-gold rib-cage basket (`cage_ring_top`, `cage_ring_bot`, `cage_bar_0..5`) cradling
    bulging glossy deep rose-crimson viscera coils (`viscera_r`, `viscera_l`, `viscera_back`)
  - 8 embossed antique-gold coins (`coin_0..7`) embedded into his fleshy shoulders, belly, and back!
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gildgrin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gildgrin.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "gildgrin"
DISPLAY_NAME = "Gildgrin"
GALLERY_NUM = 291
CATEGORY = "Vaultgame"
ORIGINAL_RAW_TRIS = 4876
ORIGINAL_DIMS_BLENDER = [0.8821, 0.6148, 1.0000]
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


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 12, n_lat: int = 7,
                         smooth: bool = True, z_squish_fn=None):
    """Build a watertight ovoid/sphere shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
    cx, cy, cz = center
    rings = []
    # Latitude angles from near -pi/2 to near +pi/2 (avoid degenerate pole rings)
    lats = np.linspace(-0.43 * math.pi, 0.43 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        z = cz + rz * sp
        if z_squish_fn is not None:
            r_x, r_y, z = z_squish_fn(phi, r_x, r_y, z)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ring.append((cx + r_x * math.cos(ang), cy + r_y * math.sin(ang), z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def make_torus_ring(center_z: float, maj_rx: float, maj_ry: float, min_r: float, min_z: float,
                    n_maj: int = 12, n_min: int = 4, smooth: bool = False):
    """Build a watertight periodic elliptical torus hoop around the Z axis with 0 UV overlap."""
    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        cx, cy = maj_rx * ct, maj_ry * st
        # Outward radial unit vector
        nx, ny = ct, st
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            verts.append((cx + nx * (min_r * cp), cy + ny * (min_r * cp), center_z + min_z * sp))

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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 8, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.0, smooth: bool = True, smooth_caps: bool = False):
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


def make_coin_disc(center: Vector, normal: Vector, radius: float, thickness: float, n_seg: int = 8):
    """Build a crisp embossed octagonal antique-gold medallion coin oriented along `normal`."""
    n = normal.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    u = (ref - n * ref.dot(n)).normalized()
    v = n.cross(u).normalized()
    rings = []
    for dz, r_mul in [(-0.5 * thickness, 0.92), (0.5 * thickness, 1.00)]:
        c = center + n * dz
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + u * (radius * r_mul * math.cos(a)) + v * (radius * r_mul * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Gildgrin 3D Sculpt Assembly (34 Watertight Manifold Shells)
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
    # 1. STEPPED FACETED ANTIQUE-GOLD SPINNING-TOP FINIAL (Flat tip on Z = 0.0!)
    # =========================================================================
    fin_spec = [
        (0.000, 0.012),  # small flat spinning-top tip resting on Z = 0.000
        (0.055, 0.048),  # tier 1 flare
        (0.068, 0.078),  # tier 2 step
        (0.118, 0.088),  # tier 2 shoulder
        (0.132, 0.138),  # tier 3 collar flare
        (0.205, 0.165),  # anchored firmly inside belly_orb base!
    ]
    fin_rings = []
    for z, r in fin_spec:
        ring = []
        for s in range(8):
            ang = 2.0 * math.pi * s / 8 + math.pi * 0.125
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        fin_rings.append(ring)
    add_shell("top_finial", "antique_gold", make_closed_loft(fin_rings, smooth=False))

    # =========================================================================
    # 2. PLUMP SPHERICAL ROSY-BRUISED BELLY ORB (Bandages + 5 Glowing Gold Slots!)
    # =========================================================================
    def belly_shape(phi, rx, ry, z):
        # Slightly pear-plump rotund vault-belly (fullest at mid-belly Z ~ 0.46)
        if phi < 0.0:
            scale_low = 1.0 - 0.08 * (-phi / (0.5 * math.pi))
            rx *= scale_low
            ry *= scale_low
        return rx, ry, z

    add_shell(
        "belly_orb", "gild_belly",
        make_ellipsoid_shell((0.0, 0.0, 0.478), rx=0.312, ry=0.285, rz=0.305, n_seg=14, n_lat=8,
                             smooth=True, z_squish_fn=belly_shape)
    )

    # =========================================================================
    # 3. GLEEFUL DOUBLE-CHINNED CHERUB-GOBLIN HEAD + DOUBLE CHIN + BUTTON NOSE
    # =========================================================================
    add_shell(
        "head_orb", "gild_head",
        make_ellipsoid_shell((0.0, -0.042, 0.818), rx=0.165, ry=0.155, rz=0.128, n_seg=14, n_lat=7, smooth=True)
    )
    add_shell(
        "double_chin", "rosy_flesh",
        make_ellipsoid_shell((0.0, -0.138, 0.722), rx=0.118, ry=0.072, rz=0.046, n_seg=8, n_lat=4, smooth=True)
    )
    add_shell(
        "nose_bud", "rosy_flesh",
        make_ellipsoid_shell((0.0, -0.194, 0.848), rx=0.032, ry=0.032, rz=0.024, n_seg=6, n_lat=4, smooth=True)
    )

    # =========================================================================
    # 4. FACETED ANTIQUE-GOLD CROWN CREST (Coronet Band + 3 Tall Chunky Prongs!)
    # =========================================================================
    cb_rings = []
    for z, rx, ry in [(0.865, 0.142, 0.132), (0.910, 0.150, 0.138), (0.935, 0.115, 0.108)]:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8
            ring.append((rx * math.cos(a), -0.020 + ry * math.sin(a), z))
        cb_rings.append(ring)
    add_shell("crown_band", "antique_gold", make_closed_loft(cb_rings, smooth=False))

    # Central tall faceted gold crown block (reaches Z = 1.015 -> normalizes to 1.0!)
    add_shell("crown_c", "antique_gold", build_frame_tube(
        [(0.0, -0.028, 0.895), (0.0, -0.024, 0.960), (0.0, -0.020, 1.012), (0.0, -0.018, 1.028)],
        [(0.044, 0.038), (0.052, 0.044), (0.038, 0.032), (0.018, 0.016)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Flanking angled gold crown blocks
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        add_shell(f"crown_{side}", "antique_gold", build_frame_tube(
            [(sgn * 0.068, -0.008, 0.885), (sgn * 0.106, 0.004, 0.945), (sgn * 0.136, 0.014, 0.990)],
            [(0.034, 0.030), (0.038, 0.034), (0.022, 0.020)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 5. TWIN ANGULAR BENT ANTIQUE-GOLD VAULT SIDE-HANDLES (-X and +X)
    # =========================================================================
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        # Crisp angular bent C-handle arching from upper back/shoulder out to X=+-0.445 and back into mid-flank!
        h_pts = [
            (sgn * 0.165, 0.072, 0.815),   # rooted inside upper torso/shoulder back
            (sgn * 0.305, 0.064, 0.908),   # upper shoulder elbow peak
            (sgn * 0.442, 0.044, 0.822),   # outermost wide handle corner
            (sgn * 0.405, 0.032, 0.688),   # geometric inward jog
            (sgn * 0.352, 0.026, 0.590),   # lower handle bracket
            (sgn * 0.255, 0.022, 0.525),   # anchored solidly into belly_orb flank!
        ]
        h_rads = [(0.024, 0.022)] * 6
        add_shell(f"handle_{side}", "antique_gold", build_frame_tube(
            h_pts, h_rads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 6. CHUBBY BANDAGE-WRAPPED ARMS & CLASPED HANDS ON UPPER CHEST
    # =========================================================================
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        arm_pts = [
            (sgn * 0.235, -0.020, 0.680),  # shoulder root inside belly_orb
            (sgn * 0.315, -0.105, 0.635),  # plump upper arm curve
            (sgn * 0.295, -0.215, 0.592),  # chunky bent elbow
            (sgn * 0.218, -0.272, 0.642),  # bandaged forearm rising to chest
            (sgn * 0.145, -0.285, 0.682),  # wrist meeting clasped hand
        ]
        arm_rads = [(0.072, 0.068), (0.078, 0.074), (0.074, 0.070), (0.062, 0.058), (0.052, 0.048)]
        add_shell(f"arm_{side}", "bandaged_arm", build_frame_tube(
            arm_pts, arm_rads, n_seg=8, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
        ))

        # Chubby clasped hand tucked gleefully under double chin!
        h_pts = [
            (sgn * 0.158, -0.280, 0.678),  # overlaps wrist solidly
            (sgn * 0.105, -0.295, 0.706),  # plump palm/knuckles
            (sgn * 0.062, -0.282, 0.718),  # curled fingertips near chin
        ]
        add_shell(f"hand_{side}", "chubby_hand", build_frame_tube(
            h_pts, [(0.050, 0.042), (0.054, 0.044), (0.038, 0.032)],
            n_seg=8, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
        ))

    # =========================================================================
    # 7. LOWER ANTIQUE-GOLD RIB-CAGE BASKET & BULGING CRIMSON VISCERA COILS
    # =========================================================================
    # Upper and lower gold basket hoops hugging lower hemisphere of belly_orb
    add_shell("cage_ring_top", "antique_gold", make_torus_ring(
        center_z=0.382, maj_rx=0.298, maj_ry=0.272, min_r=0.022, min_z=0.022, n_maj=12, n_min=4, smooth=False
    ))
    add_shell("cage_ring_bot", "antique_gold", make_torus_ring(
        center_z=0.242, maj_rx=0.222, maj_ry=0.204, min_r=0.020, min_z=0.020, n_maj=12, n_min=4, smooth=False
    ))

    # 6 vertical curved antique-gold cage ribs bridging cage_ring_top -> cage_ring_bot -> top_finial!
    # Keep front center (-90 deg = -Y) open for the glowing furnace belly slots!
    bar_angles_deg = [-145.0, -178.0, 145.0, -35.0, 2.0, 35.0]
    for bi, deg in enumerate(bar_angles_deg):
        rad = math.radians(deg)
        ca, sa = math.cos(rad), math.sin(rad)
        b_pts = [
            (0.304 * ca, 0.278 * sa, 0.398),  # overlaps cage_ring_top & belly_orb
            (0.282 * ca, 0.258 * sa, 0.315),  # mid cage bar
            (0.226 * ca, 0.208 * sa, 0.236),  # overlaps cage_ring_bot
            (0.145 * ca, 0.135 * sa, 0.175),  # anchors into top_finial collar!
        ]
        add_shell(f"cage_bar_{bi}", "antique_gold", build_frame_tube(
            b_pts, [(0.018, 0.016)] * 4, n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)),
            seam_angle=math.pi * 0.25, smooth=False
        ))

    # 3 glossy deep rose-crimson bulging viscera coils nestled inside the lower gold cage (left, right, rear)!
    viscera_arcs = [
        ("r",    [(-0.220, -0.185, 0.345), (-0.288, -0.105, 0.318), (-0.302, 0.015, 0.292), (-0.258, 0.125, 0.268)]),
        ("l",    [(+0.220, -0.185, 0.345), (+0.288, -0.105, 0.318), (+0.302, 0.015, 0.292), (+0.258, 0.125, 0.268)]),
        ("back", [(-0.185,  0.195, 0.320), (-0.065,  0.252, 0.302), (+0.065, 0.252, 0.302), (+0.185, 0.195, 0.320)]),
    ]
    for vname, vpts in viscera_arcs:
        add_shell(f"viscera_{vname}", "crimson_viscera", build_frame_tube(
            vpts, [(0.036, 0.036), (0.048, 0.046), (0.048, 0.046), (0.036, 0.036)],
            n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
        ))

    # =========================================================================
    # 8. 8 EMBOSSED ANTIQUE-GOLD COINS EMBEDDED IN FLESH & SHOULDERS
    # =========================================================================
    coin_placements = [
        # (center_xyz, normal_xyz, radius)
        ((-0.272, -0.140, 0.692), (-0.75, -0.45, 0.45), 0.036),  # right upper arm coin
        ((+0.272, -0.140, 0.692), (+0.75, -0.45, 0.45), 0.036),  # left upper arm coin
        ((-0.138, -0.234, 0.562), (-0.42, -0.88, 0.22), 0.034),  # upper-left belly coin
        ((+0.138, -0.234, 0.562), (+0.42, -0.88, 0.22), 0.034),  # upper-right belly coin
        ((-0.178, -0.218, 0.458), (-0.56, -0.82, -0.05), 0.038), # mid-left belly coin
        ((+0.178, -0.218, 0.458), (+0.56, -0.82, -0.05), 0.038), # mid-right belly coin
        ((-0.142,  0.242, 0.585), (-0.42,  0.86, 0.26), 0.035),  # rear-left back coin
        ((+0.142,  0.242, 0.585), (+0.42,  0.86, 0.26), 0.035),  # rear-right back coin
    ]
    for ci, (cpos, cnrm, crad) in enumerate(coin_placements):
        add_shell(f"coin_{ci}", "gold_coin", make_coin_disc(
            Vector(cpos), Vector(cnrm), radius=crad, thickness=0.024, n_seg=6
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

    def place_row(names: list, v0: float, v1: float, gap_u: float = 0.0155, u_start: float = 0.012, u_end: float = 0.988):
        n = len(names)
        total_w = (u_end - u_start) - gap_u * (n - 1)
        w = total_w / n
        for idx, nm in enumerate(names):
            a = u_start + idx * (w + gap_u)
            layout[nm] = (a, v0, a + w, v1)

    # Row 1: Huge Hero Focal Tiles — Gleeful Face & Glowing Gilded Furnace-Belly (V = 0.640..0.988, 356px tall!)
    layout["head_orb"]  = (0.012, 0.640, 0.390, 0.988)
    layout["belly_orb"] = (0.406, 0.640, 0.988, 0.988)

    # Row 2: Bandaged Arms, Clasped Hands, Double Chin & Side Viscera (7 tiles, V = 0.415..0.624, 214px tall!)
    place_row([
        "arm_r", "arm_l", "hand_r", "hand_l", "double_chin", "viscera_r", "viscera_l"
    ], 0.415, 0.624, gap_u=0.016)

    # Row 3: Finial, Vault Handles, Gold Cage Hoops, Back Viscera, Crown Band, Nose (8 tiles, V = 0.220..0.399, 183px tall!)
    place_row([
        "top_finial", "handle_r", "handle_l", "cage_ring_top",
        "cage_ring_bot", "viscera_back", "crown_band", "nose_bud"
    ], 0.220, 0.399, gap_u=0.016)

    # Row 4: Crown Prongs & 6 Gold Cage Bars (9 tiles, V = 0.108..0.204, 98px tall!)
    place_row(
        ["crown_c", "crown_l", "crown_r"] + [f"cage_bar_{i}" for i in range(6)],
        0.108, 0.204, gap_u=0.0155
    )

    # Row 5: All 8 Embossed Gold Coins (8 tiles, V = 0.012..0.092, 82px tall!)
    place_row([f"coin_{i}" for i in range(8)], 0.012, 0.092, gap_u=0.016)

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
    Paint 4x1024x1024 mottled rosy-bruised cherub flesh, joyful squinting crescent eyes & gap-toothed grin,
    mosaic antique-gold furnace belly plate with 5 glowing molten-gold coin slots, tattered linen bandages,
    hammered antique gold handles/crown/cage/coins, and glossy rose-crimson viscera coils!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.68, 0.54, 0.48), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.58, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    SKIN_LIGHT    = np.array([0.725, 0.565, 0.485], dtype=np.float32)  # Weathered plump cherub flesh
    SKIN_BRUISE   = np.array([0.365, 0.185, 0.205], dtype=np.float32)  # Mottled rosy-plum skin fold & bruising
    CHEEK_ROSY    = np.array([0.585, 0.195, 0.220], dtype=np.float32)  # Flushed gleeful rosy cheeks!
    MOUTH_DARK    = np.array([0.145, 0.035, 0.048], dtype=np.float32)  # Deep joyful open laughing mouth cavity
    TONGUE_ROSE   = np.array([0.520, 0.180, 0.195], dtype=np.float32)  # Pink laughing tongue
    TOOTH_IVORY   = np.array([0.820, 0.745, 0.575], dtype=np.float32)  # Crooked little ivory teeth
    LINEN_LIGHT   = np.array([0.775, 0.725, 0.620], dtype=np.float32)  # Off-white tattered linen bandages
    LINEN_DIRTY   = np.array([0.455, 0.390, 0.315], dtype=np.float32)  # Weathered soiled bandage fold
    GOLD_BRIGHT   = np.array([0.860, 0.645, 0.190], dtype=np.float32)  # Burnished hammered antique gold
    GOLD_DARK     = np.array([0.365, 0.235, 0.065], dtype=np.float32)  # Patinated antique bronze-gold shadow
    MOLTEN_GLOW   = np.array([1.000, 0.800, 0.160], dtype=np.float32)  # Incandescent molten-gold belly furnace slot!
    VISCERA_DARK  = np.array([0.245, 0.070, 0.095], dtype=np.float32)  # Deep rose-crimson viscera crevice
    VISCERA_GLOSS = np.array([0.580, 0.230, 0.255], dtype=np.float32)  # Glossy bulging intestinal coil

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

        seed = 3100 + idx * 37
        wrap = role in ("gild_belly", "gild_head", "rosy_flesh", "bandaged_arm", "chubby_hand", "crimson_viscera")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        mottle_n = fbm_2d(U, V, 16.0, 16.0, 3, seed + 13, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 30.0, 30.0, 2, seed + 29, wrap_u=wrap)

        # Shared mottled rosy-bruised skin base with fine organic skin creases
        t_skin = np.clip(0.24 + 0.44 * soft_n + 0.34 * mottle_n, 0.0, 1.0)
        skin_base = SKIN_BRUISE * (1.0 - t_skin[..., None]) + SKIN_LIGHT * t_skin[..., None]
        vein_n = fbm_2d(U, V, 12.0, 12.0, 3, seed + 53, wrap_u=wrap)
        vein_m = 1.0 - smoothstep(0.015, 0.052, np.abs(vein_n - 0.50))
        skin_base = skin_base * (1.0 - 0.35 * vein_m[..., None]) + SKIN_BRUISE * (0.35 * vein_m[..., None])

        # Shared hammered mosaic antique-gold base (subtle pixelated vault-gold shimmer like gildgrin.jpg!)
        q_u = np.floor(U * 26.0) / 26.0
        q_v = np.floor(V * 26.0) / 26.0
        mos_n = value_noise_2d(q_u, q_v, 26.0, 26.0, seed + 61, wrap_u=False)
        t_gold = np.clip(0.20 + 0.44 * soft_n + 0.36 * mos_n, 0.0, 1.0)
        gold_base = GOLD_DARK * (1.0 - t_gold[..., None]) + GOLD_BRIGHT * t_gold[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.58, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "gild_belly":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] is belly latitude!
            bx = (U - 0.50) / 0.095  # Sleek centered vertical gold furnace column!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)

            col = skin_base.copy()
            # Subtle rosy belly blush & bruised flank folds
            flank_br = smoothstep(0.10, 0.32, np.abs(U - 0.50)) * (1.0 - smoothstep(0.45, 0.85, vn))
            col = col * (1.0 - 0.36 * flank_br[..., None]) + SKIN_BRUISE * (0.36 * flank_br[..., None])

            # Criss-crossing tattered off-white linen bandages around lower belly (vn ~ 0.12..0.34) & upper shoulders (vn ~ 0.76..0.90)!
            wrap1 = 1.0 - smoothstep(0.045, 0.068, np.abs(vn - (0.20 + 0.11 * np.sin((U - 0.25) * 2.0 * math.pi))))
            wrap2 = 1.0 - smoothstep(0.040, 0.062, np.abs(vn - (0.24 - 0.09 * np.sin((U - 0.35) * 2.0 * math.pi))))
            wrap_top = (1.0 - smoothstep(0.055, 0.080, np.abs(vn - 0.82))) * smoothstep(0.08, 0.15, np.abs(U - 0.50))
            band_m = np.clip(np.maximum(np.maximum(wrap1, wrap2), wrap_top), 0.0, 1.0)
            b_tex = 0.32 + 0.46 * soft_n + 0.22 * (0.5 + 0.5 * np.sin((vn * 38.0 + U * 12.0) * math.pi))
            band_c = LINEN_DIRTY * (1.0 - b_tex[..., None]) + LINEN_LIGHT * b_tex[..., None]

            # Central encrusted mosaic antique-gold belly plate (`U ~ 0.50, vn in 0.14..0.86`) with pixelated gilded edge!
            pix_edge = 0.70 + 0.28 * value_noise_2d(np.floor(U * 48.0) / 48.0, np.floor(V * 48.0) / 48.0, 48.0, 48.0, seed + 71)
            plate_m = (1.0 - smoothstep(pix_edge - 0.06, pix_edge + 0.06, np.abs(bx))) * smoothstep(0.12, 0.17, vn) * (1.0 - smoothstep(0.84, 0.89, vn))
            # Also vertical antique-gold rear spine rib at back (`U < 0.04 or U > 0.96`)!
            back_rib = (1.0 - smoothstep(0.025, 0.040, np.minimum(U, 1.0 - U))) * smoothstep(0.10, 0.16, vn) * (1.0 - smoothstep(0.86, 0.92, vn))
            gold_m = np.clip(np.maximum(plate_m, back_rib), 0.0, 1.0)

            # 5 BRIGHT GLOWING MOLTEN-GOLD HORIZONTAL FURNACE COIN-SLOTS stacked vertically down the gold belly plate!
            slots_glow = np.zeros_like(U)
            slots_frame = np.zeros_like(U)
            for sv in (0.24, 0.37, 0.50, 0.63, 0.76):
                in_x = 1.0 - smoothstep(0.32, 0.44, np.abs(bx))
                in_y = 1.0 - smoothstep(0.020, 0.034, np.abs(vn - sv))
                slots_glow = np.maximum(slots_glow, in_x * in_y)
                fr_x = 1.0 - smoothstep(0.42, 0.54, np.abs(bx))
                fr_y = 1.0 - smoothstep(0.032, 0.048, np.abs(vn - sv))
                slots_frame = np.maximum(slots_frame, fr_x * fr_y)

            col = col * (1.0 - band_m[..., None]) + band_c * band_m[..., None]
            col = col * (1.0 - gold_m[..., None]) + gold_base * gold_m[..., None]
            col = col * (1.0 - 0.68 * slots_frame[..., None]) + GOLD_DARK * (0.68 * slots_frame[..., None])
            # Hot incandescent white-yellow core inside every furnace slot!
            hot_core = smoothstep(0.35, 0.92, slots_glow)
            slot_col = MOLTEN_GLOW * (1.0 - 0.45 * hot_core[..., None]) + np.ones_like(col) * (0.45 * hot_core[..., None])
            col = col * (1.0 - slots_glow[..., None]) + slot_col * slots_glow[..., None]

            tile_col = col
            tile_em = slot_col * (slots_glow[..., None] * 1.15)
            tile_ao = np.clip(0.58 + 0.36 * soft_n - 0.32 * slots_frame - 0.16 * vein_m + 0.35 * slots_glow, 0.22, 1.0)
            tile_rough = np.clip(0.60 * (1.0 - gold_m) + 0.28 * gold_m + 0.22 * band_m * (1.0 - gold_m) - 0.20 * slots_glow, 0.16, 0.88)
            tile_metal = np.clip(0.86 * gold_m * (1.0 - slots_glow), 0.0, 0.92)
            tile_h = np.clip(0.48 + 0.18 * mottle_n + 0.18 * band_m + 0.20 * gold_m - 0.34 * slots_frame - 0.14 * vein_m, 0.0, 1.0)

        elif role == "gild_head":
            # Gleeful cherub-goblin face centered at U = 0.50 (-Y), V in [0.14..0.86]!
            fx = (U - 0.50) / 0.18  # -1..+1 across face width
            fz = (V - 0.50) / 0.30  # -1..+1 across face height
            col = skin_base.copy()

            # Flushed puffed rosy cheeks (`fx = +-0.58, fz = +0.02`)!
            cheeks = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                d_ch = np.sqrt(((fx - sgn * 0.56) / 0.34) ** 2 + ((fz - 0.02) / 0.28) ** 2)
                cheeks = np.maximum(cheeks, 1.0 - smoothstep(0.35, 1.05, d_ch))
            col = col * (1.0 - 0.62 * cheeks[..., None]) + CHEEK_ROSY * (0.62 * cheeks[..., None])

            # Happy squinting crescent laughing eyes (`fx = +-0.42, fz = +0.34`) with golden brow shimmer!
            eye_arc = np.zeros_like(U)
            brow_gold = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                ex = (fx - sgn * 0.42) / 0.26
                arc_z = 0.36 + 0.08 * (1.0 - np.clip(ex, -1.0, 1.0) ** 2)
                eye_arc = np.maximum(eye_arc, (1.0 - smoothstep(0.85, 1.08, np.abs(ex))) * (1.0 - smoothstep(0.028, 0.068, np.abs(fz - arc_z))))
                brow_gold = np.maximum(brow_gold, (1.0 - smoothstep(0.75, 1.05, np.abs(ex))) * (1.0 - smoothstep(0.035, 0.085, np.abs(fz - (arc_z + 0.10)))))

            # HUGE gleeful open laughing D-shaped grin (`fx in -0.58..+0.58, fz in -0.42..-0.02`)!
            mx = fx / 0.58
            upper_lip = -0.02 - 0.06 * (mx * mx)
            lower_lip = -0.44 + 0.36 * (mx * mx)
            in_mouth = (1.0 - smoothstep(0.92, 1.05, np.abs(mx))) * smoothstep(lower_lip - 0.03, lower_lip + 0.03, fz) * (1.0 - smoothstep(upper_lip - 0.03, upper_lip + 0.03, fz))
            mouth_rim = (1.0 - smoothstep(0.96, 1.12, np.abs(mx))) * smoothstep(lower_lip - 0.09, lower_lip - 0.02, fz) * (1.0 - smoothstep(upper_lip + 0.02, upper_lip + 0.09, fz))

            # Pink tongue at bottom of laughing mouth!
            d_tng = np.sqrt((fx / 0.34) ** 2 + ((fz + 0.33) / 0.16) ** 2)
            tongue = in_mouth * (1.0 - smoothstep(0.65, 0.98, d_tng))

            # Gap-toothed crooked ivory teeth (2 prominent upper buck teeth + side upper teeth + lower teeth row)!
            teeth = np.zeros_like(U)
            for tx in (-0.28, -0.09, +0.10, +0.29):
                dt = (1.0 - smoothstep(0.055, 0.082, np.abs(fx - tx))) * smoothstep(upper_lip - 0.12, upper_lip - 0.08, fz) * (1.0 - smoothstep(upper_lip - 0.02, upper_lip + 0.01, fz))
                teeth = np.maximum(teeth, dt)
            for tx in (-0.22, -0.07, +0.08, +0.23):
                dt = (1.0 - smoothstep(0.048, 0.072, np.abs(fx - tx))) * smoothstep(lower_lip - 0.01, lower_lip + 0.02, fz) * (1.0 - smoothstep(lower_lip + 0.07, lower_lip + 0.10, fz))
                teeth = np.maximum(teeth, dt)
            teeth = teeth * in_mouth

            # Small central forehead gold jewel crest
            fore_g = (1.0 - smoothstep(0.07, 0.13, np.abs(fx))) * smoothstep(0.52, 0.62, fz) * (1.0 - smoothstep(0.84, 0.94, fz))
            gold_f = np.clip(np.maximum(fore_g, brow_gold * 0.55), 0.0, 1.0)

            col = col * (1.0 - 0.45 * mouth_rim[..., None]) + CHEEK_ROSY * (0.45 * mouth_rim[..., None])
            col = col * (1.0 - 0.95 * in_mouth[..., None]) + MOUTH_DARK * (0.95 * in_mouth[..., None])
            col = col * (1.0 - 0.85 * tongue[..., None]) + TONGUE_ROSE * (0.85 * tongue[..., None])
            col = col * (1.0 - 0.95 * teeth[..., None]) + TOOTH_IVORY * (0.95 * teeth[..., None])
            col = col * (1.0 - 0.90 * eye_arc[..., None]) + MOUTH_DARK * (0.90 * eye_arc[..., None])
            col = col * (1.0 - gold_f[..., None]) + gold_base * gold_f[..., None]

            tile_col = col
            tile_ao = np.clip(0.66 + 0.30 * soft_n - 0.45 * in_mouth - 0.30 * eye_arc + 0.25 * teeth, 0.18, 1.0)
            tile_rough = np.clip(0.52 - 0.18 * tongue - 0.24 * gold_f + 0.12 * mottle_n, 0.22, 0.78)
            tile_metal = np.clip(0.85 * gold_f, 0.0, 0.90)
            tile_h = np.clip(0.50 + 0.18 * cheeks - 0.36 * in_mouth - 0.24 * eye_arc + 0.16 * teeth, 0.0, 1.0)

        elif role == "rosy_flesh":
            # Plump rosy double chin & cute flushed button nose!
            col = skin_base * 0.72 + CHEEK_ROSY * 0.28
            tile_col = col
            tile_ao = np.clip(0.64 + 0.32 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.52 + 0.16 * (1.0 - mottle_n), 0.36, 0.74)
            tile_h = np.clip(0.48 + 0.18 * soft_n, 0.0, 1.0)

        elif role == "bandaged_arm":
            # Plump mottled rosy arms wrapped in off-white linen bandages at shoulder & wrist + subtle gold leaf specks!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            b_sh = 1.0 - smoothstep(0.08, 0.13, np.abs(vn - 0.20))
            b_wr = 1.0 - smoothstep(0.10, 0.15, np.abs(vn - 0.76))
            band_m = np.clip(np.maximum(b_sh, b_wr), 0.0, 1.0)
            b_tex = 0.35 + 0.45 * soft_n + 0.20 * (0.5 + 0.5 * np.sin(vn * 44.0 * math.pi))
            band_c = LINEN_DIRTY * (1.0 - b_tex[..., None]) + LINEN_LIGHT * b_tex[..., None]
            # Gold leaf mosaic patch near wrist like gildgrin.jpg!
            gold_speck = (1.0 - smoothstep(0.04, 0.08, np.abs(vn - 0.88))) * smoothstep(0.55, 0.72, mos_n)

            col = skin_base * (1.0 - band_m[..., None]) + band_c * band_m[..., None]
            col = col * (1.0 - gold_speck[..., None]) + gold_base * gold_speck[..., None]
            tile_col = col
            tile_ao = np.clip(0.58 + 0.36 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.58 + 0.24 * band_m - 0.30 * gold_speck, 0.20, 0.88)
            tile_metal = np.clip(0.86 * gold_speck, 0.0, 0.90)
            tile_h = np.clip(0.46 + 0.16 * mottle_n + 0.24 * band_m, 0.0, 1.0)

        elif role == "chubby_hand":
            # Sculpted rosy clasped hands with 4 chubby curled finger grooves!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            f_groove = 1.0 - smoothstep(0.06, 0.16, np.abs(np.sin(U * 4.0 * math.pi)))
            f_m = f_groove * smoothstep(0.32, 0.55, vn)
            col = skin_base * (1.0 - 0.45 * f_m[..., None]) + SKIN_BRUISE * (0.45 * f_m[..., None])
            tile_col = col
            tile_ao = np.clip(0.64 + 0.32 * soft_n - 0.34 * f_m, 0.24, 1.0)
            tile_rough = np.clip(0.54 + 0.16 * (1.0 - soft_n), 0.36, 0.76)
            tile_h = np.clip(0.54 + 0.14 * soft_n - 0.34 * f_m, 0.0, 1.0)

        elif role == "crimson_viscera":
            # Glossy segmented deep rose-crimson bulging coils inside the lower gold cage!
            seg = 0.5 + 0.5 * np.sin((V * 14.0 + U * 3.0 + 0.8 * soft_n) * 2.0 * math.pi)
            t = np.clip(0.18 + 0.58 * seg + 0.22 * mottle_n, 0.0, 1.0)
            tile_col = VISCERA_DARK * (1.0 - t[..., None]) + VISCERA_GLOSS * t[..., None]
            tile_ao = np.clip(0.42 + 0.54 * seg, 0.22, 1.0)
            tile_rough = np.clip(0.24 + 0.18 * (1.0 - seg), 0.16, 0.48)
            tile_h = np.clip(0.28 + 0.54 * seg + 0.12 * fine_n, 0.0, 1.0)

        elif role in ("antique_gold", "gold_coin"):
            # Hammered pixelated/mosaic antique-gold vault hardware, handles, crown, finial, cage & coins!
            col = gold_base.copy()
            h_val = 0.48 + 0.22 * mos_n + 0.14 * soft_n
            if role == "gold_coin":
                # Embossed raised coin rim ring on top/bottom coin caps!
                for cx_c, cy_c in ((0.25, 0.065), (0.75, 0.935)):
                    dc = np.sqrt(((U - cx_c) / 0.15) ** 2 + ((V - cy_c) / 0.036) ** 2)
                    rim = (1.0 - smoothstep(0.08, 0.20, np.abs(dc - 0.78)))
                    col = np.clip(col + 0.12 * rim[..., None], 0.0, 1.0)
                    h_val = np.clip(h_val + 0.22 * rim, 0.0, 1.0)
            tile_col = col
            tile_ao = np.clip(0.62 + 0.36 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.24 + 0.26 * (1.0 - mos_n), 0.16, 0.58)
            tile_metal = np.clip(0.90 - 0.10 * (1.0 - soft_n), 0.72, 0.96)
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

    mat = bpy.data.materials.new("M_Gildgrin")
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
    bsdf.inputs["Emission Strength"].default_value = 2.1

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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.50), 210.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 100.0, 2.4, (0.92, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 140.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="gildgrin_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.75, -1.78, 0.85)),
            ("front",      (0.00, -1.96, 0.54)),
            ("side_back",  (1.22,  1.52, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 4,876t from attic.glb, RIGHT: New Sculpt)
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
        s_shelf = 0.36  # clear visibility at shelf scale (max_m=0.31)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.26, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.26, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.2, 0.70, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.34, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.2, 0.04, 0.90)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.44))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.2, 0.70, 0.04)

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
        cam.location = (0.0, -1.18, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.96)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (gildgrin.jpg)", ref_img),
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
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(168, 124, 42))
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
        "home": "vaultgame",
        "source_pack": "scenery/attic.glb",
        "max_m": 0.31,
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
        "material_names": ["M_Gildgrin"],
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
