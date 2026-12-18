#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Gourdmaestro (`gourdmaestro`)
Gallery Source #308 · Home: `orchestraKits` (`scenery/station.glb`, max_m: 0.773, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,064 tris vs 1,899 raw -> ~44.0% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 24 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Stepped faceted spinning-top finial (`base_finial`, Z = 0.000) with teal-and-ochre tiered rings
  - Plump faceted mottled terracotta gourd body (`gourd_body`) featuring 5 blazing incandescent
    hexagonal amber sound holes across the front belly, an ornate pointed teal-and-gold chest bib,
    and scalloped teal-and-gold lower base trim
  - Gold-trimmed verdigris-teal baroque cloak wrapping the rear (`cape_back`) and flaring out as
    crisp angular side flaps (`cape_r`, `cape_l`) beneath twin domed Aztec/baroque shoulder pauldrons
    (`pauldron_r`, `pauldron_l`)
  - Fluted 10-pleat golden-ochre baroque ruff collar (`ruff_collar`) cinched by a brass-gold collar
    band (`neck_collar_ring`)
  - Faceted boxy terracotta clay head (`head_box`) with recessed dark-barred glowing amber organ
    resonator grille mouth
  - Twin angled wooden stalks (`eye_stalk_r`, `eye_stalk_l`) topped by hexagonal terracotta-and-teal
    eye housings (`eye_pod_r`, `eye_pod_l`) glowing with fiery golden-amber cat-slit eyes
  - Angular bent wooden conductor arms (`arm_r`, `arm_l`) with striped teal-and-gold wrist cuffs
    (`cuff_r`, `cuff_l`) and expressive 3-pronged wooden conducting hands (`hand_r/l_outer/mid/thumb`)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gourdmaestro"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gourdmaestro.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "gourdmaestro"
DISPLAY_NAME = "Gourdmaestro"
GALLERY_NUM = 308
CATEGORY = "OrchestraKits"
HOME_NAME = "orchestraKits"
SOURCE_PACK = "scenery/station.glb"
MAX_M = 0.773
ORIGINAL_RAW_TRIS = 1899
ORIGINAL_DIMS_BLENDER = [0.8166, 0.4660, 1.0000]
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


def hex_sdf(px: np.ndarray, py: np.ndarray, rx: float, ry: float) -> np.ndarray:
    """Pointed-top hexagonal distance metric (<= 1.0 inside hexagon stretched to rx, ry)."""
    ax = np.abs(px) / max(rx, 1e-6)
    ay = np.abs(py) / max(ry, 1e-6)
    return np.maximum(ax, 0.5 * ax + 0.8660254 * ay)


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


def make_closed_loft(rings: list, smooth: bool = False, smooth_caps: bool = False,
                     v_vals: list = None, bot_c_override=None, top_c_override=None):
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

    bot_c = tuple(bot_c_override) if bot_c_override is not None else tuple(sum(p[k] for p in rings[0]) / n_seg for k in range(3))
    top_c = tuple(top_c_override) if top_c_override is not None else tuple(sum(p[k] for p in rings[-1]) / n_seg for k in range(3))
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


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 10, n_lat: int = 6,
                         smooth: bool = False, rot_euler=(0.0, 0.0, 0.0), z_squish_fn=None):
    """Build a watertight ovoid/gourd shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    c_vec = Vector(center)
    rings = []
    lats = np.linspace(-0.42 * math.pi, 0.42 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        z = rz * sp
        if z_squish_fn is not None:
            r_x, r_y, z = z_squish_fn(phi, r_x, r_y, z)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            local_p = Vector((r_x * math.cos(ang), r_y * math.sin(ang), z))
            wp = (rot_m @ local_p) + c_vec
            ring.append((wp.x, wp.y, wp.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def make_hex_eye_pod(center, rx: float, rz: float, depth: float, rot_euler=(0.0, 0.0, 0.0)):
    """
    Build a watertight faceted hexagonal stalk-eye housing facing -Y with dedicated HUGE front-face UV!
      - Front hexagonal eye face (-Y): U in [0.08..0.92], V in [0.28..0.96] (zero distortion for cat-slit iris!)
      - Side bevel housing wall: U in [0.02..0.98], V in [0.12..0.24]
      - Back hexagonal cap (+Y): U in [0.35..0.65], V in [0.02..0.10]
    """
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    c_vec = Vector(center)
    n_seg = 6
    # Hexagonal angles: pointed top & bottom or flat sides (like gourdmaestro.jpg's horizontal-elongated hexagon!)
    # Angles 0, 60, 120, 180, 240, 300 deg give crisp pointed left/right corners and flat top/bottom!
    spec = [
        (+0.50 * depth, 0.82),  # ring 0: rear (+Y)
        ( 0.00 * depth, 1.00),  # ring 1: wide mid-bevel
        (-0.50 * depth, 0.88),  # ring 2: front (-Y) glowing eye bezel!
    ]
    verts = []
    for y_off, r_mul in spec:
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            lp = Vector((rx * r_mul * math.cos(a), y_off, rz * r_mul * math.sin(a)))
            wp = (rot_m @ lp) + c_vec
            verts.append((wp.x, wp.y, wp.z))

    back_c = (rot_m @ Vector((0.0, +0.52 * depth, 0.0))) + c_vec
    front_c = (rot_m @ Vector((0.0, -0.52 * depth, 0.0))) + c_vec
    idx_back = len(verts)
    verts.append((back_c.x, back_c.y, back_c.z))
    idx_front = len(verts)
    verts.append((front_c.x, front_c.y, front_c.z))

    faces, face_uvs, face_smooth = [], [], []
    # Side bevel wall (rings 0->1->2) -> V in [0.12, 0.24]
    u_min, u_max = 0.02, 0.98
    v_levels = [0.12, 0.18, 0.24]
    for r in range(2):
        b0, b1 = r * n_seg, (r + 1) * n_seg
        v0, v1 = v_levels[r], v_levels[r + 1]
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = u_min + (u_max - u_min) * (s / n_seg)
            u1 = u_min + (u_max - u_min) * ((s + 1) / n_seg)
            faces.append((b0 + s, b0 + sn, b1 + sn))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(False)
            faces.append((b0 + s, b1 + sn, b1 + s))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(False)

    # Rear hexagonal cap (+Y) -> U in [0.35..0.65], V in [0.02..0.10]
    bc_u, bc_v, br_u, br_v = 0.50, 0.06, 0.14, 0.038
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0, a1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (bc_u + br_u * math.cos(a0), bc_v + br_v * math.sin(a0))
        uv1 = (bc_u + br_u * math.cos(a1), bc_v + br_v * math.sin(a1))
        faces.append((idx_back, sn, s))
        face_uvs.append(((bc_u, bc_v), uv1, uv0))
        face_smooth.append(False)

    # HUGE HERO FRONT HEXAGONAL EYE CAP (-Y) -> U in [0.08..0.92], V in [0.28..0.96]!
    fc_u, fc_v, fr_u, fr_v = 0.50, 0.62, 0.41, 0.33
    front_base = 2 * n_seg
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0, a1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (fc_u + fr_u * math.cos(a0), fc_v + fr_v * math.sin(a0))
        uv1 = (fc_u + fr_u * math.cos(a1), fc_v + fr_v * math.sin(a1))
        faces.append((idx_front, front_base + s, front_base + sn))
        face_uvs.append(((fc_u, fc_v), uv0, uv1))
        face_smooth.append(False)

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


def make_pauldron_dome(center, rx: float, ry: float, rz: float, rot_euler=(0.0, 0.0, 0.0), n_seg: int = 8):
    """Build a faceted baroque shoulder pauldron dome with flared stepped lower rim."""
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    c_vec = Vector(center)
    spec = [
        (-0.22 * rz, 1.04),  # flared lower border rim
        ( 0.05 * rz, 0.98),  # shoulder cap mid-skirt
        ( 0.52 * rz, 0.72),  # upper dome curve
        ( 0.86 * rz, 0.32),  # faceted crown cap
    ]
    rings = []
    for z_off, r_mul in spec:
        ring = []
        for s in range(n_seg):
            a = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            lp = Vector((rx * r_mul * math.cos(a), ry * r_mul * math.sin(a), z_off))
            wp = (rot_m @ lp) + c_vec
            ring.append((wp.x, wp.y, wp.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Gourdmaestro 3D Sculpt Assembly (24 Watertight Manifold Shells)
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
    # 1. STEPPED FACETED SPINNING-TOP FINIAL (Flat tip resting cleanly on Z = 0.0!)
    # =========================================================================
    fin_spec = [
        (0.000, 0.011),  # pointed spinning-top tip resting on Z = 0.000
        (0.052, 0.044),  # lower teal-trimmed cone
        (0.088, 0.078),  # flared gold-rimmed mid-collar
        (0.116, 0.068),  # stepped terracotta waist
        (0.195, 0.125),  # anchored deep inside gourd_body base!
    ]
    fin_rings = []
    for z, r in fin_spec:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8 + math.pi * 0.125
            ring.append((r * math.cos(a), r * math.sin(a), z))
        fin_rings.append(ring)
    add_shell("base_finial", "finial_trim", make_closed_loft(fin_rings, smooth=False))

    # =========================================================================
    # 2. PLUMP FACETED TERRACOTTA GOURD BODY (5 Glowing Hex Sound Holes + Bib!)
    # =========================================================================
    def gourd_shape(phi, rx, ry, z):
        # Slightly fuller plump upper-mid amphora belly tapering cleanly toward finial!
        if phi > 0.0:
            s_hi = 1.0 + 0.05 * math.sin(phi * 1.4)
            rx *= s_hi
            ry *= s_hi
        else:
            s_lo = 1.0 - 0.10 * (-phi / (0.5 * math.pi))
            rx *= s_lo
            ry *= s_lo
        return rx, ry, z

    add_shell(
        "gourd_body", "gourd_body",
        make_ellipsoid_shell((0.0, 0.0, 0.376), rx=0.228, ry=0.208, rz=0.246, n_seg=10, n_lat=6,
                             smooth=False, z_squish_fn=gourd_shape)
    )

    # =========================================================================
    # 3. GOLD-TRIMMED VERDIGRIS-TEAL BAROQUE CLOAK (Rear Mantle + Side Flaps!)
    # =========================================================================
    # Curved rear mantle cleanly enveloping the back (+Y) of gourd_body with zero poke-through!
    cb_spec = [
        (0.215, 0.215, 0.192, 0.068),
        (0.325, 0.246, 0.228, 0.058),
        (0.455, 0.240, 0.224, 0.052),
        (0.568, 0.184, 0.172, 0.042),
    ]
    cb_rings = []
    for z, rx, ry_back, y_front in cb_spec:
        pts_2d = [
            (-rx * 0.92,  y_front),
            (-rx * 0.72,  ry_back * 0.88),
            ( 0.00,       ry_back * 1.12),
            (+rx * 0.72,  ry_back * 0.88),
            (+rx * 0.92,  y_front),
            ( 0.00,       y_front * 0.65),
        ]
        cb_rings.append([(x, y, z) for x, y in pts_2d])
    add_shell("cape_back", "teal_cape", make_closed_loft(cb_rings, smooth=False))

    # Twin crisp gold-bordered flared teal capelet flaps draping down both flanks (-X and +X)!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        c_pts = [
            (sgn * 0.165,  0.005, 0.568),  # anchored under pauldron & into gourd_body!
            (sgn * 0.226, -0.008, 0.482),  # upper shoulder capelet flare
            (sgn * 0.264, -0.014, 0.372),  # sweeping side cloak panel
            (sgn * 0.285, -0.012, 0.262),  # crisp flared lower corner visible from front -Y!
        ]
        c_rads = [(0.022, 0.058), (0.024, 0.082), (0.024, 0.104), (0.018, 0.095)]
        add_shell(f"cape_{side}", "teal_cape", build_frame_tube(
            c_pts, c_rads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 4. BAROQUE GOLDEN-OCHRE PLEATED RUFF COLLAR & BRASS NECK BAND
    # =========================================================================
    nc_rings = []
    for z, rx, ry in [(0.568, 0.122, 0.114), (0.592, 0.118, 0.110), (0.616, 0.110, 0.104)]:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8 + math.pi * 0.125
            ring.append((rx * math.cos(a), ry * math.sin(a), z))
        nc_rings.append(ring)
    add_shell("neck_collar_ring", "ochre_gold", make_closed_loft(nc_rings, smooth=False))

    # ICONIC 10-PLEAT FLUTED ACCORDION RUFF COLLAR flaring dramatically around head_box!
    ruff_rings = []
    ruff_spec = [
        (0.585, 0.092, 0.106, 0.088, 0.100),  # anchored inside neck_collar_ring & gourd_body
        (0.648, 0.122, 0.148, 0.114, 0.138),  # mid fluted cone
        (0.742, 0.168, 0.208, 0.156, 0.194),  # dramatic wide pleated baroque rim!
    ]
    for z, rxi, rxo, ryi, ryo in ruff_spec:
        ring = []
        for s in range(20):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 20
            rx_s = rxo if (s % 2 == 0) else rxi
            ry_s = ryo if (s % 2 == 0) else ryi
            z_mod = z - (0.018 if math.sin(a) < -0.35 and z > 0.70 else 0.0)
            ring.append((rx_s * math.cos(a), ry_s * math.sin(a), z_mod))
        ruff_rings.append(ring)
    add_shell("ruff_collar", "ruff_pleat", make_closed_loft(
        ruff_rings, smooth=False, smooth_caps=False, top_c_override=(0.0, 0.0, 0.715)
    ))

    # =========================================================================
    # 5. FACETED TERRACOTTA HEAD WITH BARRED GLOWING ORGAN MOUTH & STALK-EYES!
    # =========================================================================
    head_rot = (math.radians(4.0), math.radians(-4.0), 0.0)
    head_m = Euler(head_rot, "XYZ").to_matrix()
    head_base = Vector((0.0, -0.010, 0.748))

    h_rings = []
    for z_l, rx_h, ry_h in [(-0.115, 0.070, 0.066), (-0.010, 0.076, 0.070), (0.084, 0.072, 0.066), (0.115, 0.055, 0.050)]:
        ring = []
        for s in range(8):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ca, sa = math.cos(a), math.sin(a)
            sq = 1.0 / (max(abs(ca), abs(sa)) * 0.78 + 0.22)
            lp = Vector((rx_h * ca * sq * 0.90, ry_h * sa * sq * 0.90, z_l))
            wp = (head_m @ lp) + head_base
            ring.append((wp.x, wp.y, wp.z))
        h_rings.append(ring)
    add_shell("head_box", "head_organ", make_closed_loft(h_rings, smooth=False))

    # Twin angled wooden/brass eye stalks sprouting from top corners of head_box -> bold hexagonal glowing eye pods!
    stalk_specs = [
        ("r", -1.0, (-0.048, -0.010, 0.836), (-0.090, -0.022, 0.908), (-0.116, -0.032, 0.955), (math.radians(4.0), math.radians(-10.0), math.radians(-8.0))),
        ("l", +1.0, (+0.048, -0.010, 0.840), (+0.086, -0.020, 0.918), (+0.112, -0.030, 0.970), (math.radians(4.0), math.radians(+10.0), math.radians(+8.0))),
    ]
    for side, sgn, p0, p1, p2, eye_rot in stalk_specs:
        add_shell(f"eye_stalk_{side}", "wood_ochre", build_frame_tube(
            [p0, p1, p2], [(0.018, 0.018), (0.015, 0.015), (0.018, 0.018)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))
        eye_ctr = Vector(p2) + Vector((sgn * 0.004, -0.006, 0.028))
        add_shell(f"eye_pod_{side}", "glow_eye", make_hex_eye_pod(
            eye_ctr, rx=0.076, rz=0.062, depth=0.058, rot_euler=eye_rot
        ))

    # =========================================================================
    # 6. TWIN DOMED AZTEC/BAROQUE SHOULDER PAULDRONS (-X and +X)
    # =========================================================================
    add_shell("pauldron_r", "pauldron_ornate", make_pauldron_dome(
        center=(-0.210, -0.004, 0.562), rx=0.140, ry=0.122, rz=0.095,
        rot_euler=(math.radians(4.0), math.radians(-22.0), math.radians(6.0)), n_seg=8
    ))
    add_shell("pauldron_l", "pauldron_ornate", make_pauldron_dome(
        center=(+0.210, -0.004, 0.574), rx=0.136, ry=0.120, rz=0.092,
        rot_euler=(math.radians(4.0), math.radians(+24.0), math.radians(-6.0)), n_seg=8
    ))

    # =========================================================================
    # 7. ANGULAR CONDUCTOR ARMS, STRIPED WRIST CUFFS & 3-PRONGED MAESTRO HANDS!
    # =========================================================================
    # Right arm (-X): poised conducting gesture sweeping out & upward (compact shelf span!)
    r_arm_pts = [
        (-0.180, -0.002, 0.556),
        (-0.268, -0.010, 0.504),
        (-0.318, -0.022, 0.455),
        (-0.376, -0.054, 0.592),
    ]
    add_shell("arm_r", "wood_ochre", build_frame_tube(
        r_arm_pts, [(0.024, 0.024), (0.021, 0.021), (0.020, 0.020), (0.021, 0.021)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("cuff_r", "striped_cuff", build_frame_tube(
        [(-0.358, -0.044, 0.552), (-0.388, -0.060, 0.618)],
        [(0.036, 0.036), (0.042, 0.042)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))
    add_shell("hand_r_outer", "wood_ochre", build_frame_tube(
        [(-0.378, -0.056, 0.598), (-0.408, -0.070, 0.652), (-0.422, -0.080, 0.720), (-0.386, -0.086, 0.770)],
        [(0.020, 0.018), (0.018, 0.016), (0.015, 0.013), (0.009, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("hand_r_mid", "wood_ochre", build_frame_tube(
        [(-0.378, -0.056, 0.602), (-0.382, -0.076, 0.668), (-0.342, -0.088, 0.710)],
        [(0.017, 0.016), (0.014, 0.013), (0.009, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("hand_r_thumb", "wood_ochre", build_frame_tube(
        [(-0.374, -0.056, 0.602), (-0.354, -0.078, 0.646), (-0.324, -0.084, 0.658)],
        [(0.016, 0.015), (0.013, 0.012), (0.009, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # Left arm (+X): raised higher in grand orchestral crescendo gesture!
    l_arm_pts = [
        (+0.180, -0.002, 0.568),
        (+0.270, -0.012, 0.556),
        (+0.332, -0.026, 0.550),
        (+0.378, -0.056, 0.718),
    ]
    add_shell("arm_l", "wood_ochre", build_frame_tube(
        l_arm_pts, [(0.024, 0.024), (0.021, 0.021), (0.020, 0.020), (0.021, 0.021)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("cuff_l", "striped_cuff", build_frame_tube(
        [(+0.364, -0.046, 0.672), (+0.388, -0.062, 0.740)],
        [(0.036, 0.036), (0.042, 0.042)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))
    add_shell("hand_l_outer", "wood_ochre", build_frame_tube(
        [(+0.380, -0.058, 0.724), (+0.408, -0.072, 0.786), (+0.418, -0.082, 0.858), (+0.378, -0.086, 0.908)],
        [(0.020, 0.018), (0.018, 0.016), (0.015, 0.013), (0.009, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("hand_l_mid", "wood_ochre", build_frame_tube(
        [(+0.378, -0.058, 0.726), (+0.382, -0.078, 0.794), (+0.340, -0.088, 0.836)],
        [(0.017, 0.016), (0.014, 0.013), (0.009, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("hand_l_thumb", "wood_ochre", build_frame_tube(
        [(+0.374, -0.058, 0.726), (+0.354, -0.080, 0.770), (+0.324, -0.086, 0.780)],
        [(0.016, 0.015), (0.013, 0.012), (0.009, 0.008)],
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

    # Row 1: Huge Hero Focal Tiles — Glowing Gourd Body, Barred Organ Head & Pleated Ruff (356px tall!)
    layout["gourd_body"]  = (0.012, 0.640, 0.460, 0.988)
    layout["head_box"]    = (0.476, 0.640, 0.720, 0.988)
    layout["ruff_collar"] = (0.736, 0.640, 0.988, 0.988)

    # Row 2: Blazing Hex Cat-Slit Eyes, Ornate Pauldrons & Rear Cloak (5 tiles, 224px tall!)
    place_row([
        "eye_pod_r", "eye_pod_l", "pauldron_r", "pauldron_l", "cape_back"
    ], 0.405, 0.624, gap_u=0.016)

    # Row 3: Side Cape Flaps, Finial, Collar Band, Arms & Right Cuff (7 tiles, 193px tall!)
    place_row([
        "cape_r", "cape_l", "base_finial", "neck_collar_ring", "arm_r", "arm_l", "cuff_r"
    ], 0.200, 0.389, gap_u=0.016)

    # Row 4: Left Cuff, Eye Stalks & 6 Expressive Conducting Fingers (9 tiles, 176px tall!)
    place_row([
        "cuff_l", "eye_stalk_r", "eye_stalk_l",
        "hand_r_outer", "hand_r_mid", "hand_r_thumb",
        "hand_l_outer", "hand_l_mid", "hand_l_thumb"
    ], 0.012, 0.184, gap_u=0.016)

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
    Paint 4x1024x1024 retro-painterly terracotta, verdigris teal, antique ochre-gold & glowing amber PBR atlas:
      - Mottled hand-painted clay terracotta gourd with 5 blazing hexagonal amber sound holes & teal-gold chest bib
      - Faceted terracotta head with recessed dark-barred glowing amber organ resonator mouth
      - Fluted golden-ochre baroque accordion ruff collar
      - Hexagonal terracotta-and-teal eye housings with glowing golden-amber irises & razor-sharp black cat-slits
      - Ornate Aztec/baroque shoulder pauldrons, gold-bordered verdigris-teal cape, striped wrist cuffs & wooden limbs
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.48, 0.22, 0.11), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.68, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    TERRA_HI   = np.array([0.645, 0.270, 0.120], dtype=np.float32)  # Warm hand-painted terracotta clay highlight
    TERRA_MID  = np.array([0.465, 0.180, 0.078], dtype=np.float32)  # Rich earthenware clay midtone
    TERRA_SHAD = np.array([0.225, 0.085, 0.038], dtype=np.float32)  # Deep baked-clay shadow crevice
    TEAL_HI    = np.array([0.205, 0.405, 0.380], dtype=np.float32)  # Oxidized verdigris-teal enamel highlight
    TEAL_DARK  = np.array([0.095, 0.205, 0.205], dtype=np.float32)  # Deep baroque teal patina
    GOLD_HI    = np.array([0.815, 0.620, 0.255], dtype=np.float32)  # Warm antique ochre-gold trim
    GOLD_DARK  = np.array([0.435, 0.305, 0.110], dtype=np.float32)  # Patinated ochre-bronze fold
    WOOD_HI    = np.array([0.760, 0.625, 0.385], dtype=np.float32)  # Aged pale-ochre carved wood
    WOOD_DARK  = np.array([0.415, 0.315, 0.175], dtype=np.float32)  # Carved wood grain shadow
    AMBER_EDGE = np.array([0.960, 0.360, 0.015], dtype=np.float32)  # Deep fiery molten-amber window rim
    AMBER_CORE = np.array([1.000, 0.720, 0.040], dtype=np.float32)  # Rich incandescent golden-amber core!
    SLIT_BLK   = np.array([0.020, 0.016, 0.018], dtype=np.float32)  # Deep jet-black cat-slit pupil / cavity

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

        seed = 3080 + idx * 43
        wrap = role in ("gourd_body", "head_organ", "ruff_pleat", "pauldron_ornate", "finial_trim", "ochre_gold", "striped_cuff")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        med_n = fbm_2d(U, V, 18.0, 18.0, 3, seed + 17, wrap_u=wrap)
        q_u = np.floor(U * 34.0) / 34.0
        q_v = np.floor(V * 34.0) / 34.0
        pix_n = value_noise_2d(q_u, q_v, 34.0, 34.0, seed + 59, wrap_u=False)

        t_terra = np.clip(0.18 + 0.42 * soft_n + 0.24 * med_n + 0.20 * pix_n, 0.0, 1.0)
        terra_base = TERRA_SHAD * (1.0 - t_terra[..., None]) + TERRA_HI * t_terra[..., None]

        t_teal = np.clip(0.20 + 0.46 * soft_n + 0.34 * pix_n, 0.0, 1.0)
        teal_base = TEAL_DARK * (1.0 - t_teal[..., None]) + TEAL_HI * t_teal[..., None]

        t_gold = np.clip(0.22 + 0.44 * soft_n + 0.34 * pix_n, 0.0, 1.0)
        gold_base = GOLD_DARK * (1.0 - t_gold[..., None]) + GOLD_HI * t_gold[..., None]

        t_wood = np.clip(0.20 + 0.42 * soft_n + 0.36 * pix_n, 0.0, 1.0)
        wood_base = WOOD_DARK * (1.0 - t_wood[..., None]) + WOOD_HI * t_wood[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.72, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "gourd_body":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            fx = (U - 0.50) / 0.24

            col = terra_base.copy()
            rib = 0.5 + 0.5 * np.cos(U * 10.0 * 2.0 * math.pi)
            col = col * (0.88 + 0.18 * rib[..., None])

            # 1) ORNATE POINTED TEAL-AND-GOLD CHEST BIB hanging down from collar at U = 0.50!
            bib_w = np.clip(0.30 * smoothstep(0.62, 0.88, vn) + 0.04, 0.0, 0.34)
            in_bib = (1.0 - smoothstep(bib_w - 0.03, bib_w + 0.03, np.abs(fx))) * smoothstep(0.64, 0.68, vn)
            bib_border = (1.0 - smoothstep(bib_w + 0.03, bib_w + 0.09, np.abs(fx))) * smoothstep(0.60, 0.65, vn) * (1.0 - in_bib)
            bib_stripe = in_bib * (1.0 - smoothstep(0.05, 0.09, np.abs(fx))) * smoothstep(0.70, 0.76, vn)

            # 2) SCALLOPED TEAL-AND-GOLD LOWER BASE BAND around bottom of gourd (vn < 0.20)!
            scallop = 0.17 + 0.045 * np.cos(U * 8.0 * 2.0 * math.pi)
            base_teal = 1.0 - smoothstep(scallop - 0.02, scallop + 0.02, vn)
            base_gold = (1.0 - smoothstep(scallop + 0.01, scallop + 0.045, vn)) * (1.0 - base_teal)
            top_teal = smoothstep(0.86, 0.90, vn)

            teal_m = np.clip(np.maximum(np.maximum(in_bib, base_teal), top_teal), 0.0, 1.0)
            gold_m = np.clip(np.maximum(np.maximum(bib_border, bib_stripe), base_gold), 0.0, 1.0)

            col = col * (1.0 - teal_m[..., None]) + teal_base * teal_m[..., None]
            col = col * (1.0 - gold_m[..., None]) + gold_base * gold_m[..., None]

            # 3) 5 CRISP TALL POINTED-HEXAGON GLOWING AMBER SOUND HOLES across front gourd belly!
            windows = [
                ( 0.00, 0.42, 0.145, 0.165),  # tall sleek central resonance window!
                (-0.46, 0.54, 0.105, 0.105),  # upper-left pointed hex window
                (+0.46, 0.54, 0.105, 0.105),  # upper-right pointed hex window
                (-0.39, 0.30, 0.088, 0.088),  # lower-left pointed hex window
                (+0.39, 0.30, 0.088, 0.088),  # lower-right pointed hex window
            ]
            win_glow = np.zeros_like(U)
            win_core = np.zeros_like(U)
            win_rim = np.zeros_like(U)
            for wx, wv, wrx, wrv in windows:
                d_hex = hex_sdf(fx - wx, vn - wv, wrx, wrv)
                g_m = 1.0 - smoothstep(0.86, 1.00, d_hex)
                c_m = 1.0 - smoothstep(0.18, 0.84, d_hex)
                r_m = (1.0 - smoothstep(1.00, 1.28, d_hex)) * (1.0 - g_m)
                win_glow = np.maximum(win_glow, g_m)
                win_core = np.maximum(win_core, c_m)
                win_rim = np.maximum(win_rim, r_m)

            col = col * (1.0 - 0.80 * win_rim[..., None]) + TERRA_SHAD * (0.80 * win_rim[..., None])
            amber_c = AMBER_EDGE * (1.0 - win_core[..., None]) + AMBER_CORE * win_core[..., None]
            amber_c = np.clip(amber_c * (0.90 + 0.14 * pix_n[..., None]), 0.0, 1.0)
            col = col * (1.0 - win_glow[..., None]) + amber_c * win_glow[..., None]

            tile_col = col
            tile_em = amber_c * (win_glow[..., None] * 1.05)
            tile_ao = np.clip(0.62 + 0.32 * soft_n - 0.48 * win_rim + 0.35 * win_glow, 0.16, 1.0)
            tile_rough = np.clip(0.76 * (1.0 - teal_m - gold_m) + 0.54 * teal_m + 0.38 * gold_m - 0.45 * win_glow, 0.16, 0.88)
            tile_metal = np.clip(0.45 * gold_m * (1.0 - win_glow), 0.0, 0.60)
            tile_h = np.clip(0.50 + 0.14 * pix_n + 0.14 * gold_m - 0.40 * win_rim - 0.25 * win_glow, 0.0, 1.0)

        elif role == "head_organ":
            # Boxy terracotta clay head with bold dark recessed 4-bar glowing amber organ grille at U=0.50!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            fx = (U - 0.50) / 0.14
            col = terra_base.copy()

            in_x = 1.0 - smoothstep(0.70, 0.80, np.abs(fx))
            in_y = smoothstep(0.16, 0.22, vn) * (1.0 - smoothstep(0.84, 0.90, vn))
            mouth_open = in_x * in_y
            mouth_bevel = (1.0 - smoothstep(0.80, 0.96, np.abs(fx))) * smoothstep(0.10, 0.18, vn) * (1.0 - smoothstep(0.88, 0.96, vn)) * (1.0 - mouth_open)

            # 4 bold bright ochre-gold vertical organ bars spanning deep dark glowing mouth chamber!
            bars = np.zeros_like(U)
            for bx_p in (-0.46, -0.15, +0.15, +0.46):
                bars = np.maximum(bars, 1.0 - smoothstep(0.055, 0.088, np.abs(fx - bx_p)))
            bars = bars * mouth_open

            # Deep dark cavity at top transitioning to warm molten amber resonance at bottom of grille!
            glow_grad = smoothstep(0.68, 0.18, vn)
            cavity_col = SLIT_BLK * (1.0 - 0.72 * glow_grad[..., None]) + AMBER_EDGE * (0.72 * glow_grad[..., None])
            cavity_glow = mouth_open * (1.0 - bars)

            col = col * (1.0 - 0.70 * mouth_bevel[..., None]) + TERRA_SHAD * (0.70 * mouth_bevel[..., None])
            col = col * (1.0 - cavity_glow[..., None]) + cavity_col * cavity_glow[..., None]
            col = col * (1.0 - bars[..., None]) + WOOD_HI * bars[..., None]

            tile_col = col
            tile_em = (AMBER_EDGE * 0.70 + AMBER_CORE * 0.30) * (cavity_glow[..., None] * glow_grad[..., None] * 0.95)
            tile_ao = np.clip(0.64 + 0.30 * soft_n - 0.50 * mouth_bevel - 0.45 * cavity_glow + 0.26 * bars, 0.12, 1.0)
            tile_rough = np.clip(0.76 - 0.32 * bars - 0.18 * cavity_glow, 0.28, 0.88)
            tile_metal = np.clip(0.35 * bars, 0.0, 0.50)
            tile_h = np.clip(0.52 + 0.14 * pix_n - 0.45 * cavity_glow + 0.32 * bars - 0.22 * mouth_bevel, 0.0, 1.0)

        elif role == "glow_eye":
            is_front = smoothstep(0.25, 0.28, V)
            ex = (U - 0.50) / 0.38
            ey = (V - 0.62) / 0.30
            d_eye = np.maximum(np.abs(ey), 0.5 * np.abs(ey) + 0.8660254 * np.abs(ex))

            is_teal_back = 1.0 - smoothstep(0.16, 0.19, V)
            housing_col = terra_base * (1.0 - is_teal_back[..., None]) + teal_base * is_teal_back[..., None]

            in_iris = (1.0 - smoothstep(0.74, 0.84, d_eye)) * is_front
            core_ir = (1.0 - smoothstep(0.16, 0.72, d_eye)) * in_iris
            # Bold vertical diamond cat-slit jet-black pupil!
            slit_w = np.maximum(0.0, 0.26 * (1.0 - np.clip(np.abs(ey) / 0.78, 0.0, 1.0)))
            in_pupil = (1.0 - smoothstep(slit_w - 0.025, slit_w + 0.025, np.abs(ex))) * (1.0 - smoothstep(0.74, 0.82, np.abs(ey))) * in_iris

            iris_col = AMBER_EDGE * (1.0 - core_ir[..., None]) + AMBER_CORE * core_ir[..., None]
            front_col = terra_base * (1.0 - in_iris[..., None]) + iris_col * in_iris[..., None]
            front_col = front_col * (1.0 - in_pupil[..., None]) + SLIT_BLK * in_pupil[..., None]

            col = housing_col * (1.0 - is_front[..., None]) + front_col * is_front[..., None]
            em_mask = in_iris * (1.0 - in_pupil)

            tile_col = col
            tile_em = iris_col * (em_mask[..., None] * 1.05)
            tile_ao = np.clip(0.68 + 0.28 * soft_n + 0.30 * em_mask, 0.30, 1.0)
            tile_rough = np.clip(0.66 * (1.0 - in_iris) + 0.18 * in_iris, 0.14, 0.80)
            tile_h = np.clip(0.54 + 0.12 * pix_n - 0.22 * in_iris, 0.0, 1.0)

        elif role == "ruff_pleat":
            # Fluted 10-pleat baroque golden-ochre accordion ruff collar!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            pleat = 0.5 + 0.5 * np.cos(U * 10.0 * 2.0 * math.pi)
            grain = 0.5 + 0.5 * np.sin((U * 80.0 + 1.2 * soft_n) * math.pi)
            t = np.clip(0.14 + 0.58 * pleat + 0.18 * grain + 0.10 * pix_n, 0.0, 1.0)
            col = GOLD_DARK * (1.0 - t[..., None]) + WOOD_HI * t[..., None]
            # Crisp bright gilded top rim edge
            rim_hi = smoothstep(0.88, 0.98, vn)
            col = np.clip(col + 0.08 * rim_hi[..., None], 0.0, 1.0)
            tile_col = col
            tile_ao = np.clip(0.36 + 0.62 * pleat, 0.20, 1.0)
            tile_rough = np.clip(0.62 + 0.16 * (1.0 - pleat), 0.48, 0.84)
            tile_metal = np.clip(0.18 * pleat, 0.0, 0.30)
            tile_h = np.clip(0.22 + 0.64 * pleat + 0.10 * grain, 0.0, 1.0)

        elif role == "pauldron_ornate":
            # Iconic domed Aztec/baroque shoulder pauldron: terracotta crown + teal dome + stepped ochre-gold & terracotta key-fret rim!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Crown patch at top (vn > 0.72) + top cap (V > 0.87)
            crown_m = np.clip(np.maximum(smoothstep(0.70, 0.75, vn), smoothstep(0.86, 0.89, V)), 0.0, 1.0)
            crown_ring = (1.0 - smoothstep(0.025, 0.050, np.abs(vn - 0.71)))
            # Stepped crenelated ochre-gold & terracotta key-fret border along lower rim (vn in 0.08..0.38)!
            step_wave = np.where((np.floor(U * 8.0) % 2) < 0.5, 0.34, 0.16)
            fret_terra = (1.0 - smoothstep(step_wave - 0.04, step_wave, vn)) * smoothstep(0.04, 0.08, vn)
            fret_gold = (1.0 - smoothstep(0.03, 0.07, np.abs(vn - step_wave))) + (1.0 - smoothstep(0.06, 0.10, vn))
            fret_gold = np.clip(fret_gold, 0.0, 1.0)

            col = teal_base.copy()
            col = col * (1.0 - fret_terra[..., None]) + terra_base * fret_terra[..., None]
            col = col * (1.0 - crown_m[..., None]) + terra_base * crown_m[..., None]
            gold_all = np.clip(np.maximum(fret_gold, crown_ring), 0.0, 1.0)
            col = col * (1.0 - gold_all[..., None]) + gold_base * gold_all[..., None]

            tile_col = col
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.56 * (1.0 - gold_all) + 0.38 * gold_all + 0.14 * crown_m, 0.32, 0.80)
            tile_metal = np.clip(0.45 * gold_all, 0.0, 0.58)
            tile_h = np.clip(0.46 + 0.14 * pix_n + 0.24 * gold_all, 0.0, 1.0)

        elif role == "teal_cape":
            # Oxidized verdigris-teal baroque cloak with bold antique ochre-gold hem & side borders!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Gold border along bottom hem (vn > 0.84 for cape_r/l, vn < 0.14 for cape_back) & outer vertical seams
            if name == "cape_back":
                gold_hem = 1.0 - smoothstep(0.11, 0.16, vn)
                gold_side = 1.0 - smoothstep(0.06, 0.10, np.minimum(U, 1.0 - U))
            else:
                gold_hem = smoothstep(0.84, 0.89, vn)
                gold_side = (1.0 - smoothstep(0.08, 0.13, np.abs(U - 0.25))) + (1.0 - smoothstep(0.08, 0.13, np.abs(U - 0.75)))
            gold_m = np.clip(np.maximum(gold_hem, gold_side), 0.0, 1.0)

            col = teal_base * (1.0 - gold_m[..., None]) + gold_base * gold_m[..., None]
            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * soft_n, 0.26, 1.0)
            tile_rough = np.clip(0.62 * (1.0 - gold_m) + 0.40 * gold_m, 0.34, 0.82)
            tile_metal = np.clip(0.42 * gold_m, 0.0, 0.55)
            tile_h = np.clip(0.46 + 0.14 * pix_n + 0.22 * gold_m, 0.0, 1.0)

        elif role == "finial_trim":
            # Stepped terracotta, teal & ochre-gold spinning-top finial!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            band_teal = (1.0 - smoothstep(0.12, 0.18, np.abs(vn - 0.28))) + smoothstep(0.80, 0.86, vn)
            band_gold = 1.0 - smoothstep(0.06, 0.10, np.abs(vn - 0.54))
            band_teal = np.clip(band_teal, 0.0, 1.0)
            col = terra_base * (1.0 - band_teal[..., None]) + teal_base * band_teal[..., None]
            col = col * (1.0 - band_gold[..., None]) + gold_base * band_gold[..., None]
            tile_col = col
            tile_ao = np.clip(0.60 + 0.36 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.66 - 0.24 * band_gold, 0.34, 0.82)
            tile_metal = np.clip(0.45 * band_gold, 0.0, 0.58)
            tile_h = np.clip(0.48 + 0.14 * pix_n + 0.22 * band_gold, 0.0, 1.0)

        elif role == "striped_cuff":
            # Striped teal, terracotta & ochre-gold conductor wrist cuff!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            rim_g = (1.0 - smoothstep(0.16, 0.22, vn)) + smoothstep(0.78, 0.84, vn)
            stripe_g = 1.0 - smoothstep(0.08, 0.16, np.abs(np.sin(U * 6.0 * math.pi)))
            gold_m = np.clip(np.maximum(rim_g, stripe_g * 0.85), 0.0, 1.0)
            col = teal_base * (1.0 - gold_m[..., None]) + gold_base * gold_m[..., None]
            tile_col = col
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.56 * (1.0 - gold_m) + 0.38 * gold_m, 0.32, 0.76)
            tile_metal = np.clip(0.44 * gold_m, 0.0, 0.56)
            tile_h = np.clip(0.48 + 0.14 * pix_n + 0.22 * gold_m, 0.0, 1.0)

        elif role == "ochre_gold":
            tile_col = gold_base
            tile_ao = np.clip(0.64 + 0.32 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.38 + 0.18 * (1.0 - pix_n), 0.28, 0.62)
            tile_metal = np.full((h_px, w_px), 0.46, dtype=np.float32)
            tile_h = np.clip(0.48 + 0.18 * pix_n, 0.0, 1.0)

        elif role == "wood_ochre":
            # Carved wooden/ochre conducting arms, hands & eye stalks!
            grain = 0.5 + 0.5 * np.sin((U * 32.0 + 1.4 * soft_n) * math.pi)
            col = wood_base * (0.86 + 0.22 * grain[..., None])
            tile_col = col
            tile_ao = np.clip(0.64 + 0.32 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.68 + 0.14 * (1.0 - grain), 0.52, 0.86)
            tile_h = np.clip(0.46 + 0.18 * grain + 0.12 * pix_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Gourdmaestro")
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
    bsdf.inputs["Emission Strength"].default_value = 1.45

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
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="gourd_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.68, -1.80, 0.78)),
            ("front",      (0.00, -1.96, 0.52)),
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

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 1,899t from station.glb, RIGHT: New Sculpt)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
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
        s_shelf = MAX_M  # exact shelf scale (0.773m)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.38, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.38, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.8, 0.85, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.42, 1.24))
        backwall = bpy.context.active_object
        backwall.scale = (2.8, 0.04, 1.06)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.72))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.8, 0.85, 0.04)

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
        cam.location = (0.0, -1.52, 0.98)
        cam.rotation_euler = (Vector((0.0, 0.0, 1.15)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            (f"Gallery Reference ({MODEL_ID}.jpg)", ref_img),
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
        print("PF DETAILS:", json.dumps({k: pf.get(k) for k in ("normals", "welded_topology", "self_intersections", "assemblies", "uvs")}, indent=2), file=sys.stderr)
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
        "home": HOME_NAME,
        "source_pack": SOURCE_PACK,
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
        "material_names": ["M_Gourdmaestro"],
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
