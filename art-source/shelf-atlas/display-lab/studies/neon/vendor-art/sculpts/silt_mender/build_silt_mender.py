#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Silt Mender (`silt_mender`)
Gallery Source #551 · Home: `front27` (`scenery/station.glb`, max_m: 0.824, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,950 tris vs 4,238 raw -> ~54% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 30 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Squat rotund wet-river-clay body (`body_orb`) with sculpted brow/lip contour, wide solemn frown,
    and two glossy off-white pearl bead eyes (`eye_r`, `eye_l`)
  - Tilted woven conical bamboo/straw rain hat (`hat_cone`, `hat_rim`, `hat_knot_band`, `hat_topknot`)
  - Draped frayed burlap apron (`apron_cloth`) with sewn square patch (`apron_patch`) and twin braided
    neck cords (`strap_r`, `strap_l`)
  - Four sturdy splayed mud legs (`leg_fr`, `leg_fl`, `leg_br`, `leg_bl`) resting cleanly on Z = 0.000,
    each bound with coiled hemp rope ankle wraps (`wrap_fr`, `wrap_fl`, `wrap_br`, `wrap_bl`)
  - Heavy silt-splattered right arm (`arm_r`) with sculpted 3-fingered mud paw (`hand_r`, `finger_r0..2`)
    gripping a weathered dark-wood mortar trowel (`trowel_handle`, `trowel_blade`)
  - Raised waving left arm (`arm_l`) with iconic two-lobed split clay mitten hand
    (`mitten_l_palm`, `mitten_l_inner`, `mitten_l_outer`)
  - Glossy golden-ochre silt mound (`silt_blob_blade`), dynamic pouring parabolic silt stream (`silt_stream`),
    and twin connected impact splash crests (`silt_splash_a`, `silt_splash_b`) landing directly onto a
    hand-molded 3-brick golden silt stack (`brick_bot`, `brick_mid`, `brick_top`, resting on Z = 0.000)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/silt_mender"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/silt_mender.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "silt_mender"
DISPLAY_NAME = "Silt Mender"
GALLERY_NUM = 551
CATEGORY = "Front27"
HOME_ID = "front27"
SOURCE_PACK = "scenery/station.glb"
MAX_M = 0.824
ORIGINAL_RAW_TRIS = 4238
ORIGINAL_DIMS_BLENDER = [1.0000, 0.5314, 0.7625]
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
                         smooth: bool = True, deform_fn=None):
    """Build a watertight ovoid/sphere shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
    cx, cy, cz = center
    rings = []
    lats = np.linspace(-0.43 * math.pi, 0.43 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        z = cz + rz * sp
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            px = cx + r_x * math.cos(ang)
            py = cy + r_y * math.sin(ang)
            pz = z
            if deform_fn is not None:
                px, py, pz = deform_fn(phi, ang, px, py, pz)
            ring.append((px, py, pz))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def make_torus_ring(center: Vector, rot_mat: Matrix, maj_rx: float, maj_ry: float, min_r: float, min_z: float,
                    n_maj: int = 12, n_min: int = 5, smooth: bool = True):
    """Build a watertight periodic elliptical torus hoop transformed by rot_mat + center."""
    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        cx, cy = maj_rx * ct, maj_ry * st
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min
            cp, sp = math.cos(ph), math.sin(ph)
            local = Vector((cx + ct * (min_r * cp), cy + st * (min_r * cp), min_z * sp))
            w = center + (rot_mat @ local)
            verts.append((w.x, w.y, w.z))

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


def make_pillow_brick(center: Vector, half_x: float, half_y: float, height: float, yaw_deg: float = 0.0,
                      n_seg: int = 10, seed_phase: float = 0.0):
    """Build a hand-patted pillowy rounded-rectangle wet silt brick with organic wobble."""
    rot_z = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
    # 4 Z-rings: flat bottom resting at center.z, plump lower swell, plump upper swell, tucked top bevel
    z_spec = [
        (0.00 * height, 0.86),
        (0.28 * height, 1.00),
        (0.74 * height, 0.99),
        (1.00 * height, 0.84),
    ]
    rings = []
    for r_idx, (dz, r_mul) in enumerate(z_spec):
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg + math.pi / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            # Superellipse (n = 3.2) for chunky hand-molded rounded-rectangle clay brick!
            sgn_x = 1.0 if ca >= 0.0 else -1.0
            sgn_y = 1.0 if sa >= 0.0 else -1.0
            sx = sgn_x * (abs(ca) ** 0.62)
            sy = sgn_y * (abs(sa) ** 0.62)
            # Subtle organic hand-patted clay undulation
            wob = 1.0 + 0.032 * math.sin(ang * 3.0 + seed_phase + r_idx * 0.7)
            local = Vector((half_x * r_mul * wob * sx, half_y * r_mul * wob * sy, dz))
            w = center + (rot_z @ local)
            ring.append((w.x, w.y, w.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=True, smooth_caps=False)


def make_curved_apron(body_cx: float, body_cy: float, z_top: float, z_bot: float,
                      n_cols: int = 5, n_rows: int = 4, thickness: float = 0.022):
    """Build a watertight draped burlap apron hugging cleanly OUTSIDE the front (-Y) belly curve."""
    rings = []
    for r in range(n_rows):
        t = r / (n_rows - 1)  # 0 at bottom (wider, gently draped), 1 at top (narrower collar under chin)
        z = z_bot + (z_top - z_bot) * t
        # Angle span around front (-Y = -pi/2): broad draped hem flaring smoothly from chest collar
        half_ang = math.radians(48.0 - 15.0 * t)
        # Generous outer radius clearing body_orb & lower-lip bulge cleanly with zero belly poke-through!
        rad_x = 0.244 - 0.018 * t + 0.016 * math.sin(t * math.pi)
        rad_y = 0.232 - 0.016 * t + 0.016 * math.sin(t * math.pi)
        ring = []
        # Front surface from left (-half_ang) to right (+half_ang)
        for c in range(n_cols):
            u = c / (n_cols - 1)
            a = -0.5 * math.pi - half_ang + 2.0 * half_ang * u
            rip = (1.0 - t) * 0.006 * math.sin(u * 2.5 * math.pi)
            px = body_cx + (rad_x + rip) * math.cos(a)
            py = body_cy + (rad_y + rip) * math.sin(a)
            ring.append((px, py, z))
        # Back surface tucked smoothly inside belly curvature
        for c in range(n_cols - 1, -1, -1):
            u = c / (n_cols - 1)
            a = -0.5 * math.pi - half_ang + 2.0 * half_ang * u
            px = body_cx + (rad_x - thickness) * math.cos(a)
            py = body_cy + (rad_y - thickness) * math.sin(a)
            ring.append((px, py, z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Silt Mender 3D Sculpt Assembly (37 Watertight Manifold Shells)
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

    # Body center sits slightly left-of-center (-X) so the 3-brick golden silt stack balances on +X!
    BODY_CX, BODY_CY, BODY_CZ = -0.118, 0.032, 0.362

    # =========================================================================
    # 1. SQUAT PLUMP WET-CLAY TORSO / HEAD DOME + PEARL BEAD EYES
    # =========================================================================
    def body_deform(phi, ang, px, py, pz):
        dx = px - BODY_CX
        dy = py - BODY_CY
        front_w = max(0.0, -math.sin(ang))
        # Fuller pear-plump lower belly
        if phi < 0.0:
            belly_mul = 1.0 + 0.08 * math.sin(-phi)
            dx *= belly_mul
            dy *= belly_mul
        # Plump wet-clay chin / lower-lip bulge right beneath the solemn frown (phi ~ 0.14..0.34)
        lip_bump = math.exp(-((phi - 0.24) / 0.16) ** 2) * (front_w ** 2)
        dy -= 0.014 * lip_bump
        # Gentle broad brow dome above eyes
        brow_bump = math.exp(-((phi - 0.56) / 0.16) ** 2) * (front_w ** 2)
        dy -= 0.010 * brow_bump
        return BODY_CX + dx, BODY_CY + dy, pz

    add_shell(
        "body_orb", "mud_body",
        make_ellipsoid_shell(
            (BODY_CX, BODY_CY, BODY_CZ), rx=0.224, ry=0.198, rz=0.214,
            n_seg=14, n_lat=8, smooth=True, deform_fn=body_deform
        )
    )

    # Two wide-set glossy off-white pearl bead eyes clearly visible beneath the raised straw hat brim!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        ex = BODY_CX + sgn * 0.084
        ey = BODY_CY - 0.160
        ez = BODY_CZ + 0.100 + (0.008 if sgn > 0 else -0.006)
        add_shell(
            f"eye_{side}", "bead_eye",
            make_ellipsoid_shell((ex, ey, ez), rx=0.0145, ry=0.0155, rz=0.0145, n_seg=6, n_lat=3, smooth=True)
        )

    # =========================================================================
    # 2. TILTED WOVEN CONICAL BAMBOO/STRAW HAT (`hat_cone`, `hat_rim`, `hat_knot_band`, `hat_topknot`)
    # =========================================================================
    # Negative X rotation tilts +Z backward (+Y), lifting the front brim cleanly above both eyes!
    HAT_C = Vector((BODY_CX - 0.022, BODY_CY + 0.008, BODY_CZ + 0.148))
    HAT_ROT = Euler((math.radians(-11.0), math.radians(-16.0), math.radians(-2.0)), "XYZ").to_matrix()

    # Flatter, authentically wide-angled woven sugegasa cone (recessed underside anchored into head dome!)
    hat_spec = [
        (-0.028, 0.186),  # recessed base anchored solidly inside head dome
        (0.000,  0.224),  # wide crisp conical brim
        (0.056,  0.128),  # gently curved woven mid-slope
        (0.114,  0.034),  # tapered apex entering top-knot band
    ]
    hat_rings = []
    for hz, hr in hat_spec:
        ring = []
        for s in range(12):
            a = 2.0 * math.pi * s / 12
            w = HAT_C + (HAT_ROT @ Vector((hr * math.cos(a), hr * math.sin(a), hz)))
            ring.append((w.x, w.y, w.z))
        hat_rings.append(ring)
    add_shell("hat_cone", "straw_hat", make_closed_loft(hat_rings, smooth=True, smooth_caps=False))

    # Braided straw rim roll encircling the conical brim
    add_shell("hat_rim", "straw_rim", make_torus_ring(
        center=HAT_C + (HAT_ROT @ Vector((0.0, 0.0, 0.000))),
        rot_mat=HAT_ROT, maj_rx=0.222, maj_ry=0.222, min_r=0.016, min_z=0.014,
        n_maj=12, n_min=5, smooth=True
    ))

    # Twisted straw tie-collar at the cone apex
    kb_rings = []
    for hz, hr in [(0.102, 0.038), (0.128, 0.040)]:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8
            w = HAT_C + (HAT_ROT @ Vector((hr * math.cos(a), hr * math.sin(a), hz)))
            ring.append((w.x, w.y, w.z))
        kb_rings.append(ring)
    add_shell("hat_knot_band", "straw_knot", make_closed_loft(kb_rings, smooth=True, smooth_caps=False))

    # Flared bundled straw topknot stalk rooted solidly inside hat_knot_band (hz=0.112 -> 0.188)!
    tk_rings = []
    for hz, hr in [(0.112, 0.022), (0.156, 0.028), (0.188, 0.033)]:
        ring = []
        for s in range(6):
            a = 2.0 * math.pi * s / 6
            w = HAT_C + (HAT_ROT @ Vector((hr * math.cos(a), hr * math.sin(a), hz)))
            ring.append((w.x, w.y, w.z))
        tk_rings.append(ring)
    add_shell("hat_topknot", "straw_knot", make_closed_loft(tk_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 3. FRAYED BURLAP APRON + SEWN PATCH + TWIN BRAIDED NECK STRAPS
    # =========================================================================
    add_shell(
        "apron_cloth", "burlap_apron",
        make_curved_apron(BODY_CX, BODY_CY, z_top=0.382, z_bot=0.195, n_cols=5, n_rows=4, thickness=0.026)
    )

    # Sewn darker-tan burlap square patch sitting cleanly outside the lower-right (+X) apron surface!
    patch_ang = -0.5 * math.pi + math.radians(24.0)
    patch_n = Vector((math.cos(patch_ang), math.sin(patch_ang), 0.0)).normalized()
    patch_u = Vector((-math.sin(patch_ang), math.cos(patch_ang), 0.0)).normalized()
    patch_v = Vector((0.0, 0.0, 1.0))
    patch_c = Vector((BODY_CX + 0.248 * math.cos(patch_ang), BODY_CY + 0.236 * math.sin(patch_ang), 0.268))
    p_rings = []
    for dn, sc in [(-0.014, 0.96), (0.008, 1.00)]:
        c = patch_c + patch_n * dn
        ring = [
            tuple(c + patch_u * (-0.036 * sc) + patch_v * (-0.038 * sc)),
            tuple(c + patch_u * (+0.036 * sc) + patch_v * (-0.038 * sc)),
            tuple(c + patch_u * (+0.036 * sc) + patch_v * (+0.038 * sc)),
            tuple(c + patch_u * (-0.036 * sc) + patch_v * (+0.038 * sc)),
        ]
        p_rings.append(ring)
    add_shell("apron_patch", "burlap_patch", make_closed_loft(p_rings, smooth=False, smooth_caps=False))

    # Twin thin braided hemp neck straps looping visibly from apron top corners up over shoulders!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        s_pts = [
            (BODY_CX + sgn * 0.112, BODY_CY - 0.192, 0.370),  # anchored inside apron upper corner
            (BODY_CX + sgn * 0.168, BODY_CY - 0.135, 0.422),  # curving clearly around clay cheek/collar
            (BODY_CX + sgn * 0.188, BODY_CY - 0.045, 0.478),  # rising over shoulder under hat brim
            (BODY_CX + sgn * 0.140, BODY_CY + 0.055, 0.502),  # tucked solidly into upper back under hat
        ]
        add_shell(f"strap_{side}", "hemp_cord", build_frame_tube(
            s_pts, [(0.011, 0.010)] * 4, n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)),
            seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 4. FOUR STURDY SPLAYED MUD LEGS + COILED HEMP ROPE ANKLE WRAPS (Feet on Z = 0.000!)
    # =========================================================================
    leg_specs = [
        ("fr", (BODY_CX - 0.125, BODY_CY - 0.065, 0.240), (BODY_CX - 0.172, BODY_CY - 0.092, 0.096), (BODY_CX - 0.198, BODY_CY - 0.108, 0.000)),
        ("fl", (BODY_CX + 0.085, BODY_CY - 0.075, 0.235), (BODY_CX + 0.112, BODY_CY - 0.098, 0.096), (BODY_CX + 0.125, BODY_CY - 0.112, 0.000)),
        ("br", (BODY_CX - 0.130, BODY_CY + 0.095, 0.240), (BODY_CX - 0.178, BODY_CY + 0.122, 0.096), (BODY_CX - 0.205, BODY_CY + 0.136, 0.000)),
        ("bl", (BODY_CX + 0.095, BODY_CY + 0.090, 0.240), (BODY_CX + 0.138, BODY_CY + 0.118, 0.096), (BODY_CX + 0.162, BODY_CY + 0.132, 0.000)),
    ]
    for lname, p_hip, p_ank, p_foot in leg_specs:
        leg_rings = []
        for pt, r_xy in [(p_foot, 0.044), (p_ank, 0.047), (p_hip, 0.065)]:
            ring = []
            for s in range(7):
                a = 2.0 * math.pi * s / 7
                ring.append((pt[0] + r_xy * math.cos(a), pt[1] + r_xy * math.sin(a), pt[2]))
            leg_rings.append(ring)
        add_shell(f"leg_{lname}", "mud_limb", make_closed_loft(leg_rings, smooth=True, smooth_caps=False))

        v_foot, v_ank, v_hip = Vector(p_foot), Vector(p_ank), Vector(p_hip)
        w_bot = v_foot.lerp(v_ank, 0.56)
        w_mid = v_ank.lerp(v_hip, 0.08)
        w_top = v_ank.lerp(v_hip, 0.36)
        wrap_rings = []
        for pt, r_xy in [(w_bot, 0.056), (w_mid, 0.063), (w_top, 0.059)]:
            ring = []
            for s in range(7):
                a = 2.0 * math.pi * s / 7
                ring.append((pt.x + r_xy * math.cos(a), pt.y + r_xy * math.sin(a), pt.z))
            wrap_rings.append(ring)
        add_shell(f"wrap_{lname}", "hemp_cord", make_closed_loft(wrap_rings, smooth=True, smooth_caps=False))

    # =========================================================================
    # 5. BIG SILT-SPLATTERED RIGHT ARM (-X) + SCULPTED 3-FINGERED MUD PAW
    # =========================================================================
    arm_r_pts = [
        (BODY_CX - 0.165, BODY_CY - 0.015, 0.408),  # shoulder root inside body_orb
        (BODY_CX - 0.268, BODY_CY - 0.055, 0.376),  # thick upper arm curving out
        (BODY_CX - 0.328, BODY_CY - 0.115, 0.312),  # big bulging mud elbow (-X extreme!)
        (BODY_CX - 0.320, BODY_CY - 0.175, 0.258),  # thick lower forearm curving inward
        (BODY_CX - 0.275, BODY_CY - 0.205, 0.242),  # chunky wrist entering mud paw
    ]
    arm_r_rads = [(0.072, 0.068), (0.074, 0.070), (0.078, 0.074), (0.068, 0.064), (0.058, 0.056)]
    add_shell("arm_r", "mud_arm_r", build_frame_tube(
        arm_r_pts, arm_r_rads, n_seg=8, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Chubby palm/knuckle mass gripping the dark wooden trowel handle
    add_shell("hand_r", "mud_arm_r", make_ellipsoid_shell(
        (BODY_CX - 0.250, BODY_CY - 0.212, 0.236), rx=0.056, ry=0.054, rz=0.052, n_seg=8, n_lat=4, smooth=True
    ))

    # 3 plump sculpted clay fingers wrapping visibly around the front of the trowel handle!
    for fi, dx_off in enumerate((-0.026, 0.002, 0.030)):
        fx = BODY_CX - 0.246 + dx_off
        f_pts = [
            (fx, BODY_CY - 0.238, 0.272),  # top knuckle overlapping hand_r
            (fx, BODY_CY - 0.260, 0.236),  # curling down front of wooden handle
            (fx, BODY_CY - 0.234, 0.198),  # tucked beneath handle
        ]
        add_shell(f"finger_r{fi}", "mud_arm_r", build_frame_tube(
            f_pts, [(0.017, 0.016), (0.018, 0.017), (0.014, 0.013)],
            n_seg=5, ref_up=Vector((1.0, 0.0, 0.0)), smooth=True
        ))

    # =========================================================================
    # 6. RAISED WAVING LEFT ARM (+X) + ICONIC PLUMP TWO-LOBED CLAY MITTEN HAND
    # =========================================================================
    arm_l_pts = [
        (BODY_CX + 0.155, BODY_CY + 0.005, 0.422),  # left shoulder root inside body_orb
        (BODY_CX + 0.250, BODY_CY + 0.018, 0.452),  # sweeping clay arm outward
        (BODY_CX + 0.332, BODY_CY + 0.015, 0.506),  # graceful upward elbow curve
        (BODY_CX + 0.374, BODY_CY + 0.005, 0.584),  # thick rising wrist
    ]
    arm_l_rads = [(0.065, 0.060), (0.063, 0.058), (0.070, 0.060), (0.078, 0.056)]
    add_shell("arm_l", "mud_limb", build_frame_tube(
        arm_l_pts, arm_l_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Broad plump rounded clay mitten palm
    add_shell("mitten_l_palm", "mud_limb", make_ellipsoid_shell(
        (BODY_CX + 0.388, BODY_CY + 0.002, 0.628), rx=0.086, ry=0.056, rz=0.080, n_seg=8, n_lat=4, smooth=True
    ))

    # Tall plump rounded inner mitten lobe (reaches peak height Z ~ 0.77!)
    add_shell("mitten_l_inner", "mud_limb", build_frame_tube(
        [
            (BODY_CX + 0.354, BODY_CY + 0.002, 0.625),
            (BODY_CX + 0.356, BODY_CY - 0.002, 0.688),
            (BODY_CX + 0.370, BODY_CY - 0.004, 0.742),
            (BODY_CX + 0.380, BODY_CY - 0.004, 0.766),
        ],
        [(0.054, 0.046), (0.054, 0.046), (0.042, 0.036), (0.022, 0.020)],
        n_seg=7, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=True
    ))

    # Companion plump rounded outer mitten lobe with tight charming V-notch!
    add_shell("mitten_l_outer", "mud_limb", build_frame_tube(
        [
            (BODY_CX + 0.414, BODY_CY + 0.002, 0.614),
            (BODY_CX + 0.448, BODY_CY - 0.002, 0.668),
            (BODY_CX + 0.468, BODY_CY - 0.004, 0.712),
            (BODY_CX + 0.474, BODY_CY - 0.004, 0.730),
        ],
        [(0.048, 0.042), (0.048, 0.042), (0.036, 0.032), (0.020, 0.018)],
        n_seg=7, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=True
    ))

    # =========================================================================
    # 7. WEATHERED DARK-WOOD MORTAR TROWEL / MUD PADDLE
    # =========================================================================
    add_shell("trowel_handle", "wood_trowel", build_frame_tube(
        [
            (BODY_CX - 0.295, BODY_CY - 0.224, 0.242),  # butt end inside right paw
            (BODY_CX - 0.155, BODY_CY - 0.240, 0.228),  # neck entering paddle blade
        ],
        [(0.022, 0.017), (0.024, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # Broad flat rustic dark-wood paddle angled visibly toward viewer (-28 deg X tilt)!
    blade_c = Vector((BODY_CX - 0.062, BODY_CY - 0.252, 0.214))
    blade_rot = Euler((math.radians(-28.0), math.radians(10.0), math.radians(-8.0)), "XYZ").to_matrix()
    blade_spec = [
        (-0.100, 0.060, 0.013),  # inner shoulder near handle
        ( 0.005, 0.082, 0.014),  # wide mid-paddle
        ( 0.102, 0.078, 0.012),  # pouring lip edge!
    ]
    blade_rings = []
    for bx, bw, bt in blade_spec:
        ring = []
        for dy, dz in [(-bw, -bt), (bw, -bt), (bw, bt), (-bw, bt)]:
            w = blade_c + (blade_rot @ Vector((bx, dy, dz)))
            ring.append((w.x, w.y, w.z))
        blade_rings.append(ring)
    add_shell("trowel_blade", "wood_trowel", make_closed_loft(blade_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 8. GLOSSY GOLDEN-OCHRE POURING SILT STREAM + CONNECTED SPLASH CRESTS
    # =========================================================================
    add_shell("silt_blob_blade", "golden_silt", make_ellipsoid_shell(
        (BODY_CX + 0.024, BODY_CY - 0.250, 0.216), rx=0.068, ry=0.052, rz=0.044, n_seg=8, n_lat=4, smooth=True
    ))

    # Graceful arching parabolic liquid silt stream pouring from trowel lip straight into top brick!
    STACK_CX, STACK_CY = 0.295, -0.145
    stream_pts = [
        (BODY_CX + 0.032, BODY_CY - 0.248, 0.220),  # rooted firmly in silt_blob_blade
        (0.015,           -0.218,          0.232),  # thick viscous crest lifting off trowel lip
        (0.095,           -0.205,          0.228),  # smooth liquid arc
        (0.175,           -0.185,          0.205),  # accelerating downward curve
        (0.242,           -0.165,          0.168),  # pouring angle
        (STACK_CX - 0.008, STACK_CY - 0.006, 0.138),  # splashing firmly into brick_top!
    ]
    stream_rads = [
        (0.038, 0.030),
        (0.033, 0.024),
        (0.027, 0.020),
        (0.025, 0.019),
        (0.027, 0.021),
        (0.050, 0.046),
    ]
    add_shell("silt_stream", "golden_silt", build_frame_tube(
        stream_pts, stream_rads, n_seg=7, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Two dynamic sculptural liquid splash crests rising directly OUT of the impact pool (ZERO floating parts!)
    add_shell("silt_splash_a", "golden_silt", build_frame_tube(
        [
            (STACK_CX - 0.004, STACK_CY - 0.006, 0.140),
            (STACK_CX + 0.026, STACK_CY - 0.002, 0.175),
            (STACK_CX + 0.050, STACK_CY + 0.002, 0.206),
        ],
        [(0.023, 0.021), (0.014, 0.013), (0.008, 0.008)],
        n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=True
    ))
    add_shell("silt_splash_b", "golden_silt", build_frame_tube(
        [
            (STACK_CX - 0.016, STACK_CY - 0.012, 0.140),
            (STACK_CX - 0.030, STACK_CY - 0.020, 0.172),
            (STACK_CX - 0.036, STACK_CY - 0.026, 0.198),
        ],
        [(0.020, 0.018), (0.012, 0.011), (0.007, 0.007)],
        n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=True
    ))

    # =========================================================================
    # 9. STACK OF 3 HAND-MOLDED GLOSSY GOLDEN-OCHRE SILT BRICKS (Bottom on Z = 0.000!)
    # =========================================================================
    add_shell("brick_bot", "golden_silt", make_pillow_brick(
        Vector((STACK_CX, STACK_CY, 0.000)), half_x=0.146, half_y=0.112, height=0.058,
        yaw_deg=3.0, n_seg=10, seed_phase=0.4
    ))
    add_shell("brick_mid", "golden_silt", make_pillow_brick(
        Vector((STACK_CX - 0.005, STACK_CY + 0.004, 0.051)), half_x=0.144, half_y=0.110, height=0.058,
        yaw_deg=-4.5, n_seg=10, seed_phase=2.1
    ))
    add_shell("brick_top", "golden_silt", make_pillow_brick(
        Vector((STACK_CX + 0.003, STACK_CY - 0.003, 0.102)), half_x=0.140, half_y=0.106, height=0.058,
        yaw_deg=2.0, n_seg=10, seed_phase=4.2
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
# Deterministic Disjoint UV Atlas Layout (>= 14px Inter-Island Gutters!)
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

    # Row 1: Huge Hero Focal Tiles — Mud Face/Body, Woven Straw Hat, Draped Burlap Apron (V = 0.650..0.988, 346px tall!)
    layout["body_orb"]    = (0.012, 0.650, 0.440, 0.988)
    layout["hat_cone"]    = (0.456, 0.650, 0.750, 0.988)
    layout["apron_cloth"] = (0.766, 0.650, 0.988, 0.988)

    # Row 2: Silt Bricks, Pouring Silt Stream, Trowel Blade, Right Arm & Left Arm (7 tiles, V = 0.440..0.634, 198px tall!)
    place_row([
        "brick_top", "brick_mid", "brick_bot", "silt_stream", "trowel_blade", "arm_r", "arm_l"
    ], 0.440, 0.634, gap_u=0.016)

    # Row 3: Hat Rim, 4 Legs, Mitten Palm & Lobes (8 tiles, V = 0.250..0.424, 178px tall!)
    place_row([
        "hat_rim", "leg_fr", "leg_fl", "leg_br", "leg_bl",
        "mitten_l_palm", "mitten_l_inner", "mitten_l_outer"
    ], 0.250, 0.424, gap_u=0.016)

    # Row 4: 4 Ankle Rope Wraps, Hand, Silt Blob, Trowel Handle, Apron Patch (8 tiles, V = 0.115..0.234, 122px tall!)
    place_row([
        "wrap_fr", "wrap_fl", "wrap_br", "wrap_bl",
        "hand_r", "silt_blob_blade", "trowel_handle", "apron_patch"
    ], 0.115, 0.234, gap_u=0.016)

    # Row 5: Small Accent Shells — Eyes, Straps, Hat Knot/Topknot, Fingers, Splash Crests (11 tiles, V = 0.012..0.099, 89px tall!)
    place_row([
        "eye_r", "eye_l", "strap_r", "strap_l",
        "hat_knot_band", "hat_topknot", "finger_r0", "finger_r1", "finger_r2",
        "silt_splash_a", "silt_splash_b"
    ], 0.012, 0.099, gap_u=0.0155)

    shell_names = [s["name"] for s in shells]
    missing = set(shell_names) - set(layout.keys())
    if missing:
        raise RuntimeError(f"Missing UV rectangles for shells: {sorted(missing)}")
    extra = set(layout.keys()) - set(shell_names)
    if extra:
        raise RuntimeError(f"Extra UV rectangles not in shells: {sorted(extra)}")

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


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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
    Paint 4x1024x1024 rich wet-clay river mud with solemn wide frown & subtle clay ridges,
    glossy pearl bead eyes, finely woven concentric bamboo/straw conical hat, frayed burlap apron
    with golden silt smudges & cross-stitched patch, coiled hemp ankle wraps, weathered dark-wood
    mortar trowel, and luscious glossy golden-ochre wet silt stream & 3-brick stack!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.38, 0.28, 0.20), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.55, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Rich, reference-faithful palette from silt_mender.jpg!
    CLAY_DARK     = np.array([0.195, 0.132, 0.088], dtype=np.float32)  # Deep wet mud shadow crease
    CLAY_MID      = np.array([0.365, 0.268, 0.192], dtype=np.float32)  # Earthy river-silt clay body
    CLAY_HIGH     = np.array([0.525, 0.405, 0.305], dtype=np.float32)  # Sunlit damp clay lump highlight
    MOUTH_DARK    = np.array([0.055, 0.032, 0.022], dtype=np.float32)  # Deep solemn frown slit
    BEAD_IVORY    = np.array([0.920, 0.895, 0.825], dtype=np.float32)  # Glossy pale bead eye
    STRAW_DARK    = np.array([0.410, 0.275, 0.140], dtype=np.float32)  # Recessed woven reed shadow
    STRAW_MID     = np.array([0.695, 0.515, 0.295], dtype=np.float32)  # Golden woven bamboo straw
    STRAW_LIGHT   = np.array([0.855, 0.695, 0.445], dtype=np.float32)  # Bright sunlit dried straw rib
    BURLAP_DARK   = np.array([0.505, 0.420, 0.310], dtype=np.float32)  # Coarse sackcloth weave crevice
    BURLAP_LIGHT  = np.array([0.815, 0.745, 0.615], dtype=np.float32)  # Natural oatmeal burlap linen
    PATCH_DARK    = np.array([0.355, 0.245, 0.145], dtype=np.float32)  # Darker stitched apron patch shadow
    PATCH_LIGHT   = np.array([0.595, 0.445, 0.295], dtype=np.float32)  # Warm tan burlap patch
    WOOD_DARK     = np.array([0.145, 0.092, 0.058], dtype=np.float32)  # Dark wet-stained timber grain
    WOOD_MID      = np.array([0.305, 0.205, 0.132], dtype=np.float32)  # Weathered rustic wooden paddle
    SILT_DARK     = np.array([0.340, 0.190, 0.040], dtype=np.float32)  # Deep rich wet ochre fold
    SILT_MID      = np.array([0.595, 0.365, 0.075], dtype=np.float32)  # Lush caramelized golden-ochre silt
    SILT_HIGH     = np.array([0.780, 0.520, 0.145], dtype=np.float32)  # Glossy wet golden silt highlight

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

        seed = 5510 + idx * 41
        wrap = role in ("mud_body", "mud_limb", "mud_arm_r", "straw_hat", "straw_rim", "hemp_cord", "golden_silt")
        soft_n = fbm_2d(U, V, 7.0, 7.0, 3, seed + 3, wrap_u=wrap)
        med_n = fbm_2d(U, V, 16.0, 16.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 31, wrap_u=wrap)

        # Shared sculptural wet river-clay base with tactile hand-pressed clay lumps & wet mottling
        t_clay = np.clip(0.18 + 0.44 * soft_n + 0.36 * med_n + 0.10 * fine_n, 0.0, 1.0)
        clay_base = np.where(
            t_clay[..., None] < 0.5,
            CLAY_DARK * (1.0 - 2.0 * t_clay[..., None]) + CLAY_MID * (2.0 * t_clay[..., None]),
            CLAY_MID * (2.0 - 2.0 * t_clay[..., None]) + CLAY_HIGH * (2.0 * t_clay[..., None] - 1.0),
        )
        # Subtle sculptural clay creases/thumbprints
        crease = 1.0 - smoothstep(0.02, 0.075, np.abs(med_n - 0.50))
        clay_base = clay_base * (1.0 - 0.26 * crease[..., None]) + CLAY_DARK * (0.26 * crease[..., None])

        # Shared lush golden-ochre wet silt base
        t_silt = np.clip(0.15 + 0.48 * soft_n + 0.34 * med_n + 0.12 * fine_n, 0.0, 1.0)
        silt_base = np.where(
            t_silt[..., None] < 0.5,
            SILT_DARK * (1.0 - 2.0 * t_silt[..., None]) + SILT_MID * (2.0 * t_silt[..., None]),
            SILT_MID * (2.0 - 2.0 * t_silt[..., None]) + SILT_HIGH * (2.0 * t_silt[..., None] - 1.0),
        )

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)

        if role == "mud_body":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] is body latitude!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            fx = (U - 0.50) / 0.165  # -1..+1 across wide face
            col = clay_base.copy()

            # Warm sunlit damp-clay brightening across wide face & plump chin!
            face_w = np.exp(-((fx / 1.25) ** 2)) * np.exp(-(((vn - 0.62) / 0.26) ** 2))
            col = col * (1.0 - 0.20 * face_w[..., None]) + CLAY_HIGH * (0.20 * face_w[..., None])

            # Hat-brim cast shadow band high on upper forehead (vn > 0.80)
            hat_sh = smoothstep(0.79, 0.90, vn)
            col = col * (1.0 - 0.48 * hat_sh[..., None]) + CLAY_DARK * (0.48 * hat_sh[..., None])

            # ICONIC WIDE SOLEMN DOWNTURNED FROWN MOUTH (`fx in -0.94..+0.94`, peaking at `vn = 0.675`, drooping down!)
            mx = fx / 0.94
            frown_v = 0.678 - 0.105 * (mx * mx) + 0.015 * fx  # gentle charming tilt matching hat & eyes!
            in_x = 1.0 - smoothstep(0.88, 1.04, np.abs(mx))
            mouth_slit = in_x * (1.0 - smoothstep(0.017, 0.036, np.abs(vn - frown_v)))
            mouth_halo = in_x * (1.0 - smoothstep(0.028, 0.078, np.abs(vn - frown_v)))
            lip_hi = in_x * (1.0 - smoothstep(0.016, 0.056, np.abs(vn - (frown_v - 0.052))))

            # Subtle recessed dark clay eye-sockets around bead eye positions (`fx = +-0.52, vn ~ 0.73`)!
            sockets = np.zeros_like(U)
            for sgn, dv_eye in ((-1.0, -0.012), (+1.0, +0.014)):
                de = np.sqrt(((fx - sgn * 0.52) / 0.19) ** 2 + ((vn - (0.728 + dv_eye)) / 0.050) ** 2)
                sockets = np.maximum(sockets, 1.0 - smoothstep(0.42, 1.05, de))

            # Subtle golden silt smudges on lower flanks/belly
            silt_smudge = smoothstep(0.58, 0.78, soft_n) * (1.0 - smoothstep(0.24, 0.50, vn)) * 0.40

            col = col * (1.0 - 0.48 * mouth_halo[..., None]) + CLAY_DARK * (0.48 * mouth_halo[..., None])
            col = col * (1.0 - 0.28 * lip_hi[..., None]) + CLAY_HIGH * (0.28 * lip_hi[..., None])
            col = col * (1.0 - 0.96 * mouth_slit[..., None]) + MOUTH_DARK * (0.96 * mouth_slit[..., None])
            col = col * (1.0 - 0.62 * sockets[..., None]) + CLAY_DARK * (0.62 * sockets[..., None])
            col = col * (1.0 - silt_smudge[..., None]) + silt_base * silt_smudge[..., None]

            tile_col = col
            tile_ao = np.clip(0.64 + 0.32 * soft_n - 0.62 * mouth_slit - 0.34 * sockets - 0.26 * hat_sh, 0.14, 1.0)
            tile_rough = np.clip(0.36 + 0.16 * (1.0 - med_n) + 0.38 * mouth_slit - 0.12 * lip_hi - 0.10 * silt_smudge, 0.18, 0.85)
            tile_h = np.clip(0.50 + 0.18 * med_n + 0.18 * lip_hi - 0.46 * mouth_slit - 0.26 * sockets - 0.12 * crease, 0.0, 1.0)

        elif role == "bead_eye":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = BEAD_IVORY * (0.92 + 0.08 * soft_n[..., None])
            tile_col = col
            tile_ao = np.clip(0.78 + 0.22 * vn, 0.45, 1.0)
            tile_rough = np.clip(0.14 + 0.08 * (1.0 - soft_n), 0.10, 0.24)
            tile_h = np.clip(0.55 + 0.10 * fine_n, 0.0, 1.0)

        elif role == "mud_limb":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = clay_base.copy()
            h_v = 0.48 + 0.20 * med_n - 0.14 * crease
            if name.startswith("leg_"):
                toe_g = (1.0 - smoothstep(0.03, 0.08, np.abs(U - 0.50))) * (1.0 - smoothstep(0.18, 0.36, vn))
                col = col * (1.0 - 0.55 * toe_g[..., None]) + CLAY_DARK * (0.55 * toe_g[..., None])
                h_v = h_v - 0.28 * toe_g
            tile_col = col
            tile_ao = np.clip(0.58 + 0.36 * soft_n - 0.16 * crease, 0.24, 1.0)
            tile_rough = np.clip(0.32 + 0.18 * (1.0 - med_n), 0.20, 0.58)
            tile_h = np.clip(h_v, 0.0, 1.0)

        elif role == "mud_arm_r":
            # Heavy right arm & mud paw with natural wet golden-silt smears on lower forearm/elbow!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            silt_m = smoothstep(0.38, 0.62, vn) * (1.0 - smoothstep(0.76, 0.96, vn)) * smoothstep(0.40, 0.72, soft_n + 0.10) * 0.78
            if name in ("hand_r",) or name.startswith("finger_"):
                silt_m = smoothstep(0.52, 0.76, soft_n) * 0.42
            col = clay_base * (1.0 - silt_m[..., None]) + silt_base * silt_m[..., None]
            tile_col = col
            tile_ao = np.clip(0.60 + 0.34 * soft_n - 0.14 * crease, 0.25, 1.0)
            tile_rough = np.clip(0.34 * (1.0 - silt_m) + 0.18 * silt_m + 0.12 * (1.0 - med_n), 0.14, 0.56)
            tile_h = np.clip(0.48 + 0.20 * med_n + 0.14 * silt_m - 0.12 * crease, 0.0, 1.0)

        elif role == "straw_hat":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            ring_wave = 0.5 + 0.5 * np.sin(vn * 18.0 * 2.0 * math.pi + 0.35 * soft_n)
            spoke_phase = U * 12.0
            spoke = 1.0 - smoothstep(0.06, 0.15, np.abs(spoke_phase - np.round(spoke_phase)))
            weave = 0.55 * ring_wave + 0.45 * spoke + 0.18 * (soft_n - 0.5)
            t_s = np.clip(weave, 0.0, 1.0)
            col = np.where(
                t_s[..., None] < 0.45,
                STRAW_DARK * (1.0 - t_s[..., None] / 0.45) + STRAW_MID * (t_s[..., None] / 0.45),
                STRAW_MID * (1.0 - (t_s[..., None] - 0.45) / 0.55) + STRAW_LIGHT * ((t_s[..., None] - 0.45) / 0.55),
            )
            under = 1.0 - smoothstep(0.16, 0.26, vn)
            col = col * (1.0 - 0.38 * under[..., None]) + STRAW_DARK * (0.38 * under[..., None])
            tile_col = col
            tile_ao = np.clip(0.44 + 0.52 * ring_wave + 0.18 * spoke - 0.25 * under, 0.22, 1.0)
            tile_rough = np.clip(0.74 + 0.14 * (1.0 - ring_wave), 0.62, 0.92)
            tile_h = np.clip(0.24 + 0.46 * ring_wave + 0.26 * spoke + 0.08 * fine_n, 0.0, 1.0)

        elif role in ("straw_rim", "straw_knot"):
            if role == "straw_rim":
                braid = 0.5 + 0.5 * np.sin((U * 26.0 + V * 4.0) * 2.0 * math.pi)
            else:
                if name == "hat_topknot":
                    braid = 0.5 + 0.5 * np.sin((U * 14.0 + 0.25 * soft_n) * 2.0 * math.pi)
                else:
                    braid = 0.5 + 0.5 * np.sin((V * 7.0 + U * 4.0) * 2.0 * math.pi)
            t_b = np.clip(0.22 + 0.62 * braid + 0.18 * soft_n, 0.0, 1.0)
            col = STRAW_DARK * (1.0 - t_b[..., None]) + STRAW_LIGHT * t_b[..., None]
            tile_col = col
            tile_ao = np.clip(0.46 + 0.50 * braid, 0.24, 1.0)
            tile_rough = np.clip(0.76 + 0.12 * (1.0 - braid), 0.66, 0.92)
            tile_h = np.clip(0.25 + 0.55 * braid + 0.10 * fine_n, 0.0, 1.0)

        elif role == "burlap_apron":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            warp = 0.5 + 0.5 * np.sin(U * 62.0 * 2.0 * math.pi)
            weft = 0.5 + 0.5 * np.sin(V * 54.0 * 2.0 * math.pi)
            weave = 0.5 * warp + 0.5 * weft
            t_b = np.clip(0.26 + 0.44 * weave + 0.30 * soft_n, 0.0, 1.0)
            col = BURLAP_DARK * (1.0 - t_b[..., None]) + BURLAP_LIGHT * t_b[..., None]

            # Warm golden-ochre silt smudges smeared gently along the left/lower apron fold!
            smudge = smoothstep(0.50, 0.78, soft_n + 0.14 * (1.0 - vn)) * (1.0 - smoothstep(0.48, 0.85, vn)) * 0.48
            col = col * (1.0 - smudge[..., None]) + silt_base * smudge[..., None]

            # Frayed vertical thread streaks along very bottom hem (vn < 0.09)
            fray = (1.0 - smoothstep(0.05, 0.11, vn)) * (0.5 + 0.5 * np.sin(U * 48.0 * 2.0 * math.pi))
            col = col * (1.0 - 0.38 * fray[..., None]) + BURLAP_DARK * (0.38 * fray[..., None])

            # Stitched hem border near top collar (vn > 0.90)
            hem = smoothstep(0.88, 0.94, vn)
            col = col * (1.0 - 0.22 * hem[..., None]) + BURLAP_DARK * (0.22 * hem[..., None])

            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * weave - 0.18 * fray, 0.28, 1.0)
            tile_rough = np.clip(0.84 - 0.26 * smudge + 0.08 * (1.0 - weave), 0.48, 0.95)
            tile_h = np.clip(0.32 + 0.42 * weave + 0.14 * soft_n - 0.18 * fray, 0.0, 1.0)

        elif role == "burlap_patch":
            warp = 0.5 + 0.5 * np.sin(U * 26.0 * 2.0 * math.pi)
            weft = 0.5 + 0.5 * np.sin(V * 26.0 * 2.0 * math.pi)
            weave = 0.5 * warp + 0.5 * weft
            col = PATCH_DARK * (1.0 - weave[..., None]) + PATCH_LIGHT * weave[..., None]
            stitch = (1.0 - smoothstep(0.04, 0.09, np.minimum(np.minimum(U, 1.0 - U), np.minimum(V, 1.0 - V))))
            dash = 0.5 + 0.5 * np.sin((U + V) * 28.0 * math.pi)
            st_m = stitch * smoothstep(0.45, 0.70, dash)
            col = col * (1.0 - 0.65 * st_m[..., None]) + WOOD_DARK * (0.65 * st_m[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * weave - 0.28 * st_m, 0.25, 1.0)
            tile_rough = np.clip(0.86 + 0.08 * (1.0 - weave), 0.74, 0.96)
            tile_h = np.clip(0.35 + 0.38 * weave + 0.18 * st_m, 0.0, 1.0)

        elif role == "hemp_cord":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            if name.startswith("wrap_"):
                coil = 0.5 + 0.5 * np.sin((vn * 5.0 + U * 0.65 + 0.12 * soft_n) * 2.0 * math.pi)
                twist = 0.5 + 0.5 * np.sin((U * 18.0 + vn * 14.0) * 2.0 * math.pi)
                pat = 0.72 * coil + 0.28 * twist
            else:
                pat = 0.5 + 0.5 * np.sin((vn * 14.0 + U * 4.0) * 2.0 * math.pi)
            t_r = np.clip(0.18 + 0.66 * pat + 0.16 * soft_n, 0.0, 1.0)
            col = STRAW_DARK * (1.0 - t_r[..., None]) + STRAW_LIGHT * t_r[..., None]
            tile_col = col
            tile_ao = np.clip(0.36 + 0.62 * pat, 0.20, 1.0)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - pat), 0.66, 0.94)
            tile_h = np.clip(0.18 + 0.68 * pat + 0.10 * fine_n, 0.0, 1.0)

        elif role == "wood_trowel":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            grain = fbm_2d(U, V, 18.0, 5.0, 3, seed + 71, wrap_u=False)
            t_w = np.clip(0.18 + 0.58 * grain + 0.24 * soft_n, 0.0, 1.0)
            col = WOOD_DARK * (1.0 - t_w[..., None]) + WOOD_MID * t_w[..., None]
            silt_coat = np.zeros_like(U)
            if name == "trowel_blade":
                # Thick glossy golden silt smeared heavily over the pouring right end (`vn > 0.45`)!
                silt_coat = smoothstep(0.42, 0.72, vn + 0.20 * (soft_n - 0.5))
                col = col * (1.0 - silt_coat[..., None]) + silt_base * silt_coat[..., None]
            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * grain, 0.26, 1.0)
            tile_rough = np.clip(0.58 * (1.0 - silt_coat) + 0.18 * silt_coat + 0.12 * (1.0 - grain), 0.14, 0.78)
            tile_h = np.clip(0.42 + 0.24 * grain + 0.22 * silt_coat, 0.0, 1.0)

        elif role == "golden_silt":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            if name == "silt_stream":
                flow = 0.5 + 0.5 * np.sin((U * 7.0 + 1.1 * soft_n) * 2.0 * math.pi)
                t_g = np.clip(0.24 + 0.44 * flow + 0.32 * med_n, 0.0, 1.0)
                col = np.where(
                    t_g[..., None] < 0.5,
                    SILT_DARK * (1.0 - 2.0 * t_g[..., None]) + SILT_MID * (2.0 * t_g[..., None]),
                    SILT_MID * (2.0 - 2.0 * t_g[..., None]) + SILT_HIGH * (2.0 * t_g[..., None] - 1.0),
                )
                h_val = 0.34 + 0.44 * flow + 0.16 * med_n
                ao_v = np.clip(0.60 + 0.36 * soft_n, 0.28, 1.0)
            else:
                pat = fbm_2d(U, V, 10.0, 10.0, 3, seed + 83, wrap_u=True)
                col = silt_base.copy()
                # Deep rich wet contact seam shading along bottom AND top bevel of each stacked brick!
                seam_bot = 1.0 - smoothstep(0.05, 0.28, vn)
                seam_top = smoothstep(0.76, 0.96, vn) * (0.0 if name == "brick_top" else 0.48)
                seam_sh = np.clip(np.maximum(seam_bot * 0.65, seam_top), 0.0, 1.0)
                col = col * (1.0 - seam_sh[..., None]) + SILT_DARK * (seam_sh[..., None])
                h_val = 0.34 + 0.44 * pat + 0.16 * fine_n - 0.24 * seam_sh
                ao_v = np.clip(0.64 + 0.32 * soft_n - 0.42 * seam_sh, 0.20, 1.0)
            tile_col = col
            tile_ao = ao_v
            tile_rough = np.clip(0.14 + 0.14 * (1.0 - med_n), 0.10, 0.30)
            tile_h = np.clip(h_val, 0.0, 1.0)

        albedo[ry0:ry1, x0:x1] = np.clip(tile_col, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 0] = np.clip(tile_ao, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 1] = np.clip(tile_rough, 0.05, 1.0)
        orm[ry0:ry1, x0:x1, 2] = np.clip(tile_metal, 0.0, 1.0)
        height[ry0:ry1, x0:x1] = np.clip(tile_h, 0.0, 1.0)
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

    mat = bpy.data.materials.new("M_SiltMender")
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
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.47, 1.0)
    bg_env.inputs["Strength"].default_value = 0.78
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.38), 220.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.35), 110.0, 2.4, (0.93, 0.96, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.8),   (0.0, 0.0, 0.42), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="silt_mender_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.36))
        solo_shots = [
            ("matched_3q", (-0.52, -1.68, 0.62)),
            ("front",      (0.00, -1.80, 0.40)),
            ("side_back",  (1.05,  1.45, 0.62)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 4,238t from station.glb, RIGHT: New Sculpt)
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
        s_shelf = MAX_M  # true shelf scale (max_m = 0.824)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.52, 0.0, 0.70)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.52, 0.0, 0.70)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.68))
        shelf = bpy.context.active_object
        shelf.scale = (3.0, 0.85, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.42, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (3.0, 0.04, 1.10)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.56))
        topshelf = bpy.context.active_object
        topshelf.scale = (3.0, 0.85, 0.04)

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
        cam.location = (0.0, -1.95, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.98)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (silt_mender.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(176, 122, 42))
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
        "home": HOME_ID,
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
        "material_names": ["M_SiltMender"],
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
