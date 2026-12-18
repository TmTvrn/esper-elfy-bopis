#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Longsight (`longsight`)
Gallery Source #457 · Home: `expedition` (`scenery/loop.glb`, max_m: 0.796, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,438 tris vs 2,737 raw -> ~47.5% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 32 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Muscular crouching scaly desert-reptile torso (`torso`) with battle scars & mottled olive-sand hide
  - Draped spotted papery shed-skin ghillie hood (`hood`) & tattered shoulder/flank camouflage shawls
    (`shawl_r`, `shawl_l`) overhanging the head and shoulders
  - Wrinkled fleshy reptilian orbital eye socket (`eye_socket`) framing a giant stepped gunmetal
    telescopic camera-lens cyclops eye (`lens_outer`, `lens_inner`) with a vivid glossy glowing
    deep-crimson striated iris (`eye_iris`)
  - Extended right sniper-arm (`arm_cannon_upper`) transforming into a gnarled fenestrated ivory-bone
    sniper barrel (`barrel_core`, `barrel_strut_0..2`) terminating in a flared, chipped, pitted
    hollow-bore weathered bone muzzle bell (`muzzle_bell`)
  - Three braced angular reptilian legs (`leg_fl`, `leg_rr`, `leg_rl`) with 9 splayed dark-obsidian
    taloned claws (`claw_fl_0..2`, `claw_rr_0..2`, `claw_rl_0..2`) firmly planted on Z = 0.000
  - Sweeping high-arching chameleon whip tail (`tail`) and 5 sharp bone dorsal ridge spines (`spine_0..4`)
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
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/longsight"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/longsight.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "longsight"
DISPLAY_NAME = "Longsight"
GALLERY_NUM = 457
CATEGORY = "Expedition"
ORIGINAL_RAW_TRIS = 2737
ORIGINAL_DIMS_BLENDER = [0.957244, 1.000000, 0.653127]
MAX_M = 0.796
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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 8, ref_up: Vector = Vector((0.0, 0.0, 1.0)),
                     seam_angle: float = 0.0, smooth: bool = True, smooth_caps: bool = False,
                     ring_mod_fn=None):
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
        u_ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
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
            ca, sa = math.cos(ang), math.sin(ang)
            r_x, r_y, dz_off = rx, ry, 0.0
            if ring_mod_fn is not None:
                r_x, r_y, dz_off = ring_mod_fn(i, ang, r_x, r_y)
            p = pts[i] + b0 * (r_x * ca) + b1 * (r_y * sa) + tangents[i] * dz_off
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth_caps)


def make_iris_dome(center: Vector, forward_dir: Vector, radius: float, depth: float, n_seg: int = 10):
    """
    Watertight convex cyclops optical lens dome with dedicated high-res polar UV disk
    on the front convex iris (`U, V in [0.06..0.94] x [0.22..0.96]`, centered at (0.50, 0.59))
    and disjoint small rear cap in `[0.34..0.66] x [0.02..0.16]`.
    Total tris: 2 * 3 * n_seg = 60 tris for n_seg = 10.
    """
    fwd = forward_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    up = (ref - fwd * ref.dot(fwd)).normalized()
    right = fwd.cross(up).normalized()

    # 3 rings: rear base (r=0.92, d=-0.40), front rim (r=1.00, d=0.0), mid dome (r=0.58, d=0.72*depth) + front apex (d=depth)
    ring_specs = [
        (-0.45 * depth, 0.92 * radius, 0.42),
        (0.05 * depth,  1.00 * radius, 0.35),
        (0.72 * depth,  0.56 * radius, 0.19),
    ]
    verts = []
    for d, r, _ in ring_specs:
        c = center + fwd * d
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + right * (r * math.cos(a)) + up * (r * math.sin(a))
            verts.append((p.x, p.y, p.z))

    p_back = center + fwd * (-0.50 * depth)
    p_apex = center + fwd * (1.00 * depth)
    idx_back = len(verts)
    verts.append((p_back.x, p_back.y, p_back.z))
    idx_apex = len(verts)
    verts.append((p_apex.x, p_apex.y, p_apex.z))

    faces, face_uvs, face_smooth = [], [], []
    # Front dome polar disk centered at (0.50, 0.59), max radius 0.36 in U and 0.34 in V
    fc_u, fc_v = 0.50, 0.59
    # Ring 0->1 side collar mapped to outer annulus [0.35..0.41], Ring 1->2 mapped [0.19..0.35], Ring 2->apex [0.0..0.19]
    uv_rads = [(0.41, 0.35), (0.35, 0.30), (0.19, 0.165)]
    for r_idx in range(2):
        ru0, rv0 = uv_rads[r_idx]
        ru1, rv1 = uv_rads[r_idx + 1]
        b0, b1 = r_idx * n_seg, (r_idx + 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            a0 = 2.0 * math.pi * s / n_seg
            a1 = 2.0 * math.pi * (s + 1) / n_seg
            uv00 = (fc_u + ru0 * math.cos(a0), fc_v + rv0 * math.sin(a0))
            uv10 = (fc_u + ru0 * math.cos(a1), fc_v + rv0 * math.sin(a1))
            uv01 = (fc_u + ru1 * math.cos(a0), fc_v + rv1 * math.sin(a0))
            uv11 = (fc_u + ru1 * math.cos(a1), fc_v + rv1 * math.sin(a1))
            faces.append((b0 + s, b0 + sn, b1 + sn))
            face_uvs.append((uv00, uv10, uv11))
            face_smooth.append(True)
            faces.append((b0 + s, b1 + sn, b1 + s))
            face_uvs.append((uv00, uv11, uv01))
            face_smooth.append(True)

    # Front apex fan
    ru2, rv2 = uv_rads[2]
    b2 = 2 * n_seg
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (fc_u + ru2 * math.cos(a0), fc_v + rv2 * math.sin(a0))
        uv1 = (fc_u + ru2 * math.cos(a1), fc_v + rv2 * math.sin(a1))
        faces.append((idx_apex, b2 + s, b2 + sn))
        face_uvs.append(((fc_u, fc_v), uv0, uv1))
        face_smooth.append(True)

    # Disjoint rear cap disk at (0.50, 0.085), radii (0.14, 0.06)
    bc_u, bc_v, bru, brv = 0.50, 0.085, 0.14, 0.06
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (bc_u + bru * math.cos(a0), bc_v + brv * math.sin(a0))
        uv1 = (bc_u + bru * math.cos(a1), bc_v + brv * math.sin(a1))
        faces.append((idx_back, sn, s))
        face_uvs.append(((bc_u, bc_v), uv1, uv0))
        face_smooth.append(False)

    return verts, faces, face_uvs, face_smooth


def make_axis_loft(origin: Vector, axis_dir: Vector, profiles: list, n_seg: int = 10,
                   smooth: bool = True, smooth_caps: bool = False):
    """
    Build a watertight loft along a straight axis (`origin + axis_dir * t`).
    `profiles`: list of `(t, rx, ry)` tuples; supports recessed hollow bores safely!
    """
    fwd = axis_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    up = (ref - fwd * ref.dot(fwd)).normalized()
    right = fwd.cross(up).normalized()

    rings = []
    for t, rx, ry in profiles:
        c = origin + fwd * t
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + right * (rx * math.cos(a)) + up * (ry * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth_caps)


# ---------------------------------------------------------------------------
# Longsight 3D Sculpt Assembly (32 Watertight Manifold Shells)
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

    # Shared sightline direction: aimed cleanly toward -Y with sniper convergence toward +X
    # matching canonical -Y facing AND the exact diagonal silhouette of loop.glb / longsight.jpg!
    eye_dir = Vector((0.20, -0.976, -0.07)).normalized()
    barrel_dir = Vector((0.34, -0.928, -0.155)).normalized()

    # =========================================================================
    # 1. CROUCHING SCALY REPTILE TORSO (Pelvis -> Waist -> Broad Hunched Shoulders)
    # =========================================================================
    torso_pts = [
        (-0.245,  0.305, 0.215),  # rear pelvis / tail root
        (-0.165,  0.200, 0.238),  # muscular haunches
        (-0.085,  0.085, 0.255),  # ribcage waist
        (-0.015, -0.025, 0.275),  # broad hunched sniper shoulders
        ( 0.038, -0.125, 0.275),  # heavy reptilian neck
        ( 0.075, -0.195, 0.258),  # skull / orbital base
    ]
    torso_rads = [
        (0.072, 0.062),
        (0.118, 0.092),
        (0.136, 0.102),
        (0.152, 0.118),
        (0.136, 0.116),
        (0.102, 0.094),
    ]
    add_shell("torso", "reptile_skin", build_frame_tube(
        torso_pts, torso_rads, n_seg=8, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # =========================================================================
    # 2. SPOTTED SHED-SKIN GHILLIE HOOD & TATTERED CAMOUFLAGE SHOULDER SHAWLS
    # =========================================================================
    # Sculpted ragged papery shed-skin hood overhanging the skull, eye socket, and shoulders
    # with bold scalloped front arch framing the stepped gunmetal telephoto lens!
    hood_center = Vector((0.062, -0.130, 0.285))
    hood_rings = []
    hood_specs = [
        # (z_center, y_shift, rx, ry, rag_amp)
        (0.198, -0.032, 0.186, 0.210, 0.044),  # jagged draping ragged bottom skirt
        (0.268, -0.022, 0.192, 0.215, 0.024),  # overhanging tattered cowl brow
        (0.342,  0.000, 0.175, 0.194, 0.014),  # crumpled upper mantle
        (0.402,  0.022, 0.132, 0.146, 0.006),  # ridged crown shoulder
        (0.438,  0.034, 0.062, 0.070, 0.000),  # crown apex ring
    ]
    for ri, (zc, ys, rx, ry, rag) in enumerate(hood_specs):
        ring = []
        for s in range(12):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 12  # U=0.50 at -Y front!
            ca, sa = math.cos(ang), math.sin(ang)
            # High peaked arch cut cleanly above the protruding dark telephoto lens (-Y, sa < -0.2)
            front_cut = max(0.0, -sa - 0.12)
            z_local = zc + (0.118 * front_cut if ri == 0 else (0.056 * front_cut if ri == 1 else 0.0))
            # Pronounced ragged papery shed-skin teeth along lower skirt & sides!
            z_local += rag * math.sin(5.0 * ang + 0.5) * (1.0 - 0.45 * front_cut)
            r_scale = 1.0 + 0.09 * math.cos(3.0 * ang + 0.4) + (0.06 * math.sin(6.0 * ang) if ri <= 1 else 0.0)
            lx = rx * r_scale * ca
            ly = ry * r_scale * sa + ys
            yaw = math.radians(-12.0)
            wx = hood_center.x + lx * math.cos(yaw) - ly * math.sin(yaw)
            wy = hood_center.y + lx * math.sin(yaw) + ly * math.cos(yaw)
            ring.append((wx, wy, z_local))
        hood_rings.append(ring)
    add_shell("hood", "ghillie_hood", make_closed_loft(hood_rings, smooth=True, smooth_caps=True))

    # Tattered shed-skin shoulder/flank shawl flaps draping dramatically off right (-X) flank & dorsal back!
    add_shell("shawl_r", "ghillie_shawl", build_frame_tube(
        [
            (-0.025, -0.045, 0.365),  # rooted on upper hood/shoulders
            (-0.135, -0.030, 0.295),  # draped over right shoulder
            (-0.210,  0.005, 0.185),  # ragged mid-flank curtain
            (-0.245,  0.045, 0.088),  # tattered hanging shed-skin tip!
        ],
        [(0.085, 0.034), (0.112, 0.038), (0.092, 0.026), (0.028, 0.012)],
        n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))
    add_shell("shawl_l", "ghillie_shawl", build_frame_tube(
        [
            (-0.045,  0.015, 0.360),  # rooted on upper back
            (-0.105,  0.115, 0.340),  # draped back along spine
            (-0.175,  0.215, 0.305),  # ragged rear camo mantle
            (-0.245,  0.295, 0.258),  # tattered tail-base fringe
        ],
        [(0.128, 0.036), (0.142, 0.040), (0.120, 0.034), (0.068, 0.024)],
        n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # =========================================================================
    # 3. WRINKLED REPTILIAN EYE SOCKET + BOLD STEPPED GUNMETAL LENS + CRIMSON IRIS
    # =========================================================================
    eye_origin = Vector((0.068, -0.175, 0.258))
    # Thick wrinkled fleshy reddish-brown orbital socket hugging the telephoto barrel
    add_shell("eye_socket", "eye_socket", make_axis_loft(
        eye_origin, eye_dir,
        [
            (-0.055, 0.114, 0.110),  # anchored deep inside skull/torso
            ( 0.018, 0.132, 0.126),  # thick wrinkled eyelid roll
            ( 0.072, 0.116, 0.112),  # tight orbital lip gripping gunmetal lens
        ],
        n_seg=10, smooth=True, smooth_caps=True
    ))

    # Bold stepped dark gunmetal outer telephoto camera barrel protruding prominently forward!
    add_shell("lens_outer", "gunmetal_lens", make_axis_loft(
        eye_origin, eye_dir,
        [
            (-0.015, 0.092, 0.092),  # rooted inside eye_socket
            ( 0.052, 0.106, 0.106),  # wide stepped rear telephoto housing
            ( 0.128, 0.104, 0.104),  # machined dark gunmetal cylinder
            ( 0.142, 0.092, 0.092),  # crisp beveled step shoulder
        ],
        n_seg=10, smooth=False, smooth_caps=False
    ))

    # Stepped smaller inner gunmetal lens bezel telescoping forward out of lens_outer!
    add_shell("lens_inner", "gunmetal_lens", make_axis_loft(
        eye_origin, eye_dir,
        [
            ( 0.105, 0.082, 0.082),  # anchored inside lens_outer
            ( 0.168, 0.086, 0.086),  # knurled telephoto focus ring
            ( 0.212, 0.082, 0.082),  # front optical bezel rim
            ( 0.220, 0.068, 0.068),  # recessed optical collar
        ],
        n_seg=10, smooth=False, smooth_caps=False
    ))

    # Glossy deep blood-crimson convex cyclops iris nestled inside lens_inner!
    add_shell("eye_iris", "crimson_iris", make_iris_dome(
        eye_origin + eye_dir * 0.208, eye_dir, radius=0.069, depth=0.030, n_seg=10
    ))

    # =========================================================================
    # 4. EXTENDED RIGHT SNIPER-ARM & FENESTRATED IVORY-BONE CANNON BARREL
    # =========================================================================
    # Muscular scarred/bandaged right upper arm sweeping forward from right shoulder (-X)!
    arm_pts = [
        (-0.095, -0.020, 0.255),  # right shoulder rooted inside torso
        (-0.165, -0.095, 0.215),  # heavy scaly upper arm
        (-0.155, -0.180, 0.172),  # bandaged bent sniper elbow
        (-0.095, -0.240, 0.152),  # muscular scarred forearm breech
        (-0.045, -0.280, 0.142),  # fused bone-cannon wrist socket!
    ]
    arm_rads = [
        (0.068, 0.064),
        (0.074, 0.068),
        (0.068, 0.062),
        (0.060, 0.056),
        (0.054, 0.052),
    ]
    add_shell("arm_cannon_upper", "reptile_arm", build_frame_tube(
        arm_pts, arm_rads, n_seg=7, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Barrel centerline origin at the fused bone-cannon wrist socket
    b_orig = Vector((-0.055, -0.270, 0.144))

    # Dark recessed inner marrow-shadow core tube running through the fenestrated bone barrel
    add_shell("barrel_core", "barrel_core", make_axis_loft(
        b_orig, barrel_dir,
        [
            (-0.025, 0.038, 0.036),  # anchored inside arm_cannon_upper
            ( 0.075, 0.026, 0.024),  # deep narrow marrow shadow core
            ( 0.185, 0.024, 0.022),  # mid barrel shadow core
            ( 0.265, 0.034, 0.032),  # anchored into muzzle_bell collar!
        ],
        n_seg=6, smooth=True, smooth_caps=False
    ))

    # 3 gnarled outer ivory-bone skeletal struts arching boldly around barrel_core for crisp 3D fenestration!
    b_fwd = barrel_dir.normalized()
    b_up = (Vector((0.0, 0.0, 1.0)) - b_fwd * b_fwd.z).normalized()
    b_right = b_fwd.cross(b_up).normalized()
    strut_angles = [math.radians(80.0), math.radians(-38.0), math.radians(-155.0)]
    for si, sang in enumerate(strut_angles):
        rad_dir = b_right * math.cos(sang) + b_up * math.sin(sang)
        s_pts = [
            b_orig + b_fwd * (-0.015) + rad_dir * 0.032,  # rooted in wrist
            b_orig + b_fwd * ( 0.068) + rad_dir * 0.056,  # boldly bowed fenestrated arch!
            b_orig + b_fwd * ( 0.160) + rad_dir * 0.050,  # gnarled scarred bone rib
            b_orig + b_fwd * ( 0.255) + rad_dir * 0.036,  # rooted in muzzle_bell!
        ]
        s_rads = [(0.016, 0.014), (0.017, 0.015), (0.016, 0.014), (0.018, 0.016)]
        add_shell(f"barrel_strut_{si}", "bone_strut", build_frame_tube(
            s_pts, s_rads, n_seg=4, ref_up=b_up, seam_angle=math.pi * 0.25, smooth=True
        ))

    # Bold flared weathered ivory-bone blunderbuss muzzle bell with genuine 3D hollow recessed bore!
    add_shell("muzzle_bell", "bone_muzzle", make_axis_loft(
        b_orig + b_fwd * 0.235, b_fwd,
        [
            ( 0.000, 0.046, 0.044),  # rear bone collar overlapping struts & barrel_core
            ( 0.072, 0.068, 0.066),  # flared pitted bone bell mid-wall
            ( 0.142, 0.092, 0.090),  # bold outer chipped ivory muzzle rim
            ( 0.154, 0.080, 0.078),  # thick weathered front lip bevel
            ( 0.142, 0.066, 0.064),  # inner muzzle throat rim
            ( 0.052, 0.036, 0.034),  # deep dark hollow bore floor (strictly inside outer cone!)
        ],
        n_seg=10, smooth=True, smooth_caps=False
    ))

    # =========================================================================
    # 5. THREE BRACED REPTILIAN LEGS & 9 SPLAYED DARK TALONS (PLANTED ON Z=0.0!)
    # =========================================================================
    def add_leg_and_claws(tag: str, leg_pts: list, leg_rads: list, foot_pos: tuple, claw_dirs: list):
        add_shell(f"leg_{tag}", "reptile_skin", build_frame_tube(
            leg_pts, leg_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
        ))
        fx, fy, fz = foot_pos
        for ci, (dx, dy, clen) in enumerate(claw_dirs):
            d2 = Vector((dx, dy, 0.0)).normalized()
            c_pts = [
                (fx - d2.x * 0.012, fy - d2.y * 0.012, fz + 0.012),             # rooted inside foot palm
                (fx + d2.x * (clen * 0.52), fy + d2.y * (clen * 0.52), 0.028),  # arched talon knuckle
                (fx + d2.x * clen, fy + d2.y * clen, 0.004),                     # sharp claw tip touching Z=0.000!
            ]
            c_rads = [(0.014, 0.014), (0.011, 0.012), (0.004, 0.004)]
            add_shell(f"claw_{tag}_{ci}", "dark_claw", build_frame_tube(
                c_pts, c_rads, n_seg=3, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
            ))

    # 5a. Front-Left bracing sniper arm (+X, viewer's right in longsight.jpg!)
    add_leg_and_claws(
        "fl",
        [
            ( 0.095, -0.020, 0.270),  # left shoulder rooted in torso
            ( 0.265, -0.025, 0.295),  # wiry out-flared upper arm
            ( 0.365, -0.035, 0.275),  # sharp bent reptilian elbow
            ( 0.375, -0.068, 0.078),  # slender scaly forearm
            ( 0.382, -0.082, 0.024),  # splayed wrist/palm planted firmly on floor
        ],
        [(0.048, 0.044), (0.042, 0.038), (0.038, 0.036), (0.032, 0.030), (0.044, 0.026)],
        (0.382, -0.082, 0.022),
        [
            (-0.42, -0.91, 0.095),  # inner forward claw
            ( 0.36, -0.93, 0.105),  # center forward claw
            ( 0.93, -0.36, 0.092),  # outer bracing claw
        ]
    )

    # 5b. Rear-Right crouched muscular haunch (-X, viewer's left in longsight.jpg!)
    add_leg_and_claws(
        "rr",
        [
            (-0.170,  0.205, 0.238),  # right hip rooted in torso
            (-0.335,  0.195, 0.272),  # muscular upper thigh
            (-0.435,  0.155, 0.252),  # crouched high reptilian knee
            (-0.395,  0.075, 0.078),  # angled scaly shin
            (-0.400,  0.055, 0.024),  # planted rear-right foot
        ],
        [(0.062, 0.056), (0.058, 0.052), (0.048, 0.044), (0.036, 0.032), (0.046, 0.028)],
        (-0.400, 0.055, 0.022),
        [
            (-0.92, -0.38, 0.092),  # outer left claw
            (-0.30, -0.95, 0.102),  # center forward claw
            ( 0.45, -0.89, 0.090),  # inner bracing claw
        ]
    )

    # 5c. Rear-Left stabilizing tripod leg (+X, +Y, matching loop.glb 3-leg stance!)
    add_leg_and_claws(
        "rl",
        [
            (-0.095,  0.245, 0.232),  # left hip rooted in torso
            ( 0.065,  0.305, 0.258),  # rear thigh
            ( 0.185,  0.325, 0.232),  # rear knee
            ( 0.205,  0.315, 0.075),  # rear shin
            ( 0.210,  0.302, 0.024),  # planted rear-left foot
        ],
        [(0.056, 0.050), (0.050, 0.046), (0.044, 0.040), (0.034, 0.030), (0.044, 0.026)],
        (0.210, 0.302, 0.022),
        [
            (-0.20, -0.98, 0.088),
            ( 0.48, -0.88, 0.094),
            ( 0.94, -0.32, 0.086),
        ]
    )

    # =========================================================================
    # 6. SWEEPING HIGH-ARCHING CHAMELEON WHIP TAIL (Matches Z ~ 0.65 & X ~ 0.95!)
    # =========================================================================
    tail_pts = [
        (-0.225,  0.285, 0.215),  # rooted firmly inside rear pelvis
        (-0.365,  0.385, 0.285),  # muscular tail base sweeping back-left
        (-0.445,  0.445, 0.445),  # steep scorpion/lizard upward arch
        (-0.325,  0.465, 0.610),  # upper left crest
        (-0.085,  0.435, 0.705),  # dramatic high arching apex halo!
        ( 0.175,  0.365, 0.695),  # graceful sweeping arch over right
        ( 0.385,  0.275, 0.605),  # tapering whip descent
        ( 0.515,  0.185, 0.485),  # fine curling whip tip!
    ]
    tail_rads = [
        (0.068, 0.062),
        (0.056, 0.050),
        (0.044, 0.040),
        (0.034, 0.032),
        (0.026, 0.024),
        (0.018, 0.017),
        (0.012, 0.011),
        (0.005, 0.005),
    ]
    add_shell("tail", "reptile_skin", build_frame_tube(
        tail_pts, tail_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # =========================================================================
    # 7. FIVE SHARP CURVED BONE DORSAL RIDGE SPINES (Back + Tail Crest!)
    # =========================================================================
    spine_specs = [
        # (base_xyz, mid_xyz, tip_xyz, base_r)
        ((-0.065,  0.065, 0.328), (-0.082,  0.092, 0.402), (-0.105,  0.125, 0.460), 0.020),
        ((-0.130,  0.155, 0.312), (-0.152,  0.185, 0.380), (-0.175,  0.218, 0.432), 0.018),
        ((-0.195,  0.245, 0.285), (-0.222,  0.278, 0.348), (-0.250,  0.310, 0.395), 0.016),
        ((-0.305,  0.345, 0.275), (-0.350,  0.388, 0.325), (-0.392,  0.425, 0.365), 0.015),
        ((-0.415,  0.428, 0.430), (-0.468,  0.458, 0.468), (-0.505,  0.478, 0.498), 0.013),
    ]
    for si, (p0, p1, p2, br) in enumerate(spine_specs):
        add_shell(f"spine_{si}", "bone_spine", build_frame_tube(
            [p0, p1, p2],
            [(br, br * 0.72), (br * 0.60, br * 0.46), (0.004, 0.004)],
            n_seg=3, ref_up=Vector((1.0, 0.0, 0.0)), smooth=False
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

    # Row 1: Hero Focal Tiles — Spotted Ghillie Hood, Glowing Crimson Cyclops Iris, Bone Muzzle Bell (356px tall!)
    layout["hood"]        = (0.012, 0.640, 0.376, 0.988)
    layout["eye_iris"]    = (0.392, 0.640, 0.634, 0.988)
    layout["muzzle_bell"] = (0.650, 0.640, 0.988, 0.988)

    # Row 2: Torso, Shawls, Telescopic Gunmetal Lens Barrels & Sniper Upper Arm (6 tiles, 214px tall!)
    place_row([
        "torso", "shawl_r", "shawl_l", "lens_outer", "lens_inner", "arm_cannon_upper"
    ], 0.415, 0.624, gap_u=0.016)

    # Row 3: Tail, 3 Braced Legs, Wrinkled Eye Socket & Barrel Core (6 tiles, 183px tall!)
    place_row([
        "tail", "leg_fl", "leg_rr", "leg_rl", "eye_socket", "barrel_core"
    ], 0.220, 0.399, gap_u=0.016)

    # Row 4: 3 Fenestrated Bone Struts & 5 Dorsal Ridge Spines (8 tiles, 98px tall!)
    place_row(
        [f"barrel_strut_{i}" for i in range(3)] + [f"spine_{i}" for i in range(5)],
        0.108, 0.204, gap_u=0.016
    )

    # Row 5: All 9 Obsidian-Horn Reptilian Claws (9 tiles, 82px tall!)
    place_row(
        [f"claw_fl_{i}" for i in range(3)]
        + [f"claw_rr_{i}" for i in range(3)]
        + [f"claw_rl_{i}" for i in range(3)],
        0.012, 0.092, gap_u=0.0155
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


def height_to_normal(height: np.ndarray, strength: float = 2.2) -> np.ndarray:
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
    Paint 4x1024x1024 PBR maps for Longsight:
    - Mottled sandy-olive desert reptile scales with reddish battle scars
    - Spotted papery shed-skin camouflage ghillie hood & tattered shoulder shawls
    - Wrinkled fleshy reddish-brown orbital eye socket
    - Brushed dark gunmetal stepped telescopic camera lens
    - Vivid glossy radial striated crimson cyclops iris with dark pupil & subtle emissive gleam
    - Porous aged ivory bone sniper barrel & pitted hollow-bore muzzle bell
    - Glossy dark charcoal-obsidian curved talons
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.48, 0.42, 0.32), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.68, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Calibrated Longsight Palette (drawn directly from longsight.jpg luma & chroma)
    SAND_LIGHT    = np.array([0.520, 0.455, 0.340], dtype=np.float32)  # Weathered dry desert shed-skin & scales
    SAND_MID      = np.array([0.345, 0.305, 0.215], dtype=np.float32)  # Deep olive-khaki reptile hide
    OLIVE_SPOT    = np.array([0.145, 0.135, 0.085], dtype=np.float32)  # Bold dark olive-brown camouflage spots!
    SCAR_CRIMSON  = np.array([0.365, 0.100, 0.090], dtype=np.float32)  # Battle scars & sinew seams
    SOCKET_FLESH  = np.array([0.320, 0.130, 0.105], dtype=np.float32)  # Wrinkled reptilian orbital flesh
    SOCKET_DARK   = np.array([0.135, 0.050, 0.045], dtype=np.float32)  # Deep socket crease shadow
    GUNMETAL_DARK = np.array([0.095, 0.100, 0.115], dtype=np.float32)  # Anodized dark cast-iron barrel
    GUNMETAL_EDGE = np.array([0.330, 0.345, 0.375], dtype=np.float32)  # Brushed gunmetal specular ridge
    IRIS_BRIGHT   = np.array([0.740, 0.055, 0.030], dtype=np.float32)  # Deep glossy blood-crimson iris
    IRIS_DEEP     = np.array([0.195, 0.012, 0.010], dtype=np.float32)  # Dark mahogany limbal iris border
    PUPIL_BLACK   = np.array([0.014, 0.010, 0.012], dtype=np.float32)  # Jet-black optical pupil
    BONE_IVORY    = np.array([0.765, 0.695, 0.575], dtype=np.float32)  # Pale bleached weathered bone muzzle
    BONE_GRIME    = np.array([0.355, 0.295, 0.220], dtype=np.float32)  # Grimy bone crevices & craters
    BORE_BLACK    = np.array([0.022, 0.018, 0.016], dtype=np.float32)  # Hollow gun barrel dark bore
    CLAW_DARK     = np.array([0.075, 0.068, 0.062], dtype=np.float32)  # Obsidian-charcoal keratin talon
    CLAW_BASE     = np.array([0.245, 0.205, 0.155], dtype=np.float32)  # Pale keratin talon root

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

        seed = 4570 + idx * 43
        wrap = role in ("reptile_skin", "reptile_arm", "ghillie_hood", "eye_socket", "gunmetal_lens", "bone_muzzle")
        soft_n = fbm_2d(U, V, 6.0, 6.0, 3, seed + 5, wrap_u=wrap)
        med_n = fbm_2d(U, V, 14.0, 14.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 32.0, 32.0, 2, seed + 29, wrap_u=wrap)

        # Diamond reptile scale pattern (crisp overlapping hexagonal/diamond lizard scales!)
        su = U * 28.0
        sv = V * 24.0
        sc1 = np.abs(np.sin((su + sv) * math.pi))
        sc2 = np.abs(np.sin((su - sv) * math.pi))
        scales = np.clip(np.minimum(sc1, sc2) * 1.35, 0.0, 1.0)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.68, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role in ("ghillie_hood", "ghillie_shawl"):
            # Papery mottled shed-skin ghillie camouflage with BOLD dark olive-brown leopard spots & tattered hem!
            spot_a = fbm_2d(U, V, 9.0, 8.0, 2, seed + 73, wrap_u=wrap)
            spot_b = value_noise_2d(U, V, 11.0, 9.0, seed + 109, wrap_u=wrap)
            spots = smoothstep(0.46, 0.62, 0.55 * spot_a + 0.45 * spot_b)
            # Fine papery shed-skin reptile mesh scales
            mesh_sc = np.clip(0.30 + 0.70 * scales, 0.0, 1.0)
            base = SAND_MID * (1.0 - soft_n[..., None]) + SAND_LIGHT * soft_n[..., None]
            col = base * (1.0 - 0.88 * spots[..., None]) + OLIVE_SPOT * (0.88 * spots[..., None])
            # Lacy dark frayed underside & ragged edge shadow along lower hood skirt (V ~ 0.14..0.30)
            hem = 1.0 - smoothstep(0.14, 0.30, V)
            fray = smoothstep(0.42, 0.66, med_n) * hem
            col = col * (1.0 - 0.52 * fray[..., None]) + OLIVE_SPOT * (0.52 * fray[..., None])
            # Crisp papery scale highlight contrast
            col = np.clip(col * (0.76 + 0.34 * mesh_sc[..., None]), 0.0, 1.0)

            tile_col = col
            tile_ao = np.clip(0.46 + 0.38 * mesh_sc - 0.28 * fray + 0.12 * soft_n, 0.18, 1.0)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - mesh_sc) - 0.05 * spots, 0.66, 0.95)
            tile_h = np.clip(0.30 + 0.48 * mesh_sc + 0.18 * med_n - 0.22 * fray, 0.0, 1.0)

        elif role in ("reptile_skin", "reptile_arm"):
            # Rich mottled desert-lizard scales with darker camouflage striping + crimson battle scars!
            band = 0.5 + 0.5 * np.sin((V * 11.0 + 1.3 * soft_n) * 2.0 * math.pi)
            mottle = smoothstep(0.40, 0.72, 0.52 * med_n + 0.48 * band)
            col = SAND_MID * (1.0 - mottle[..., None]) + SAND_LIGHT * mottle[..., None]
            dark_patch = smoothstep(0.54, 0.72, fbm_2d(U, V, 9.0, 9.0, 2, seed + 83, wrap_u=wrap))
            col = col * (1.0 - 0.68 * dark_patch[..., None]) + OLIVE_SPOT * (0.68 * dark_patch[..., None])
            # Diagonal crimson battle scars across upper arm / thighs / ribs (just like longsight.jpg!)
            scar_wave = np.abs(np.sin((U * 4.0 + V * 6.0 + 0.6 * soft_n) * math.pi))
            scar_m = (1.0 - smoothstep(0.018, 0.052, scar_wave)) * smoothstep(0.56, 0.70, soft_n)
            if role == "reptile_arm":
                wrist_wrap = 0.5 + 0.5 * np.sin(V * 32.0 * math.pi)
                scar_m = np.maximum(scar_m, (1.0 - smoothstep(0.025, 0.075, np.abs(V - 0.68))) * 0.60)
                col = col * (0.84 + 0.20 * wrist_wrap[..., None])
            col = col * (1.0 - 0.74 * scar_m[..., None]) + SCAR_CRIMSON * (0.74 * scar_m[..., None])
            col = np.clip(col * (0.80 + 0.28 * scales[..., None]), 0.0, 1.0)

            tile_col = col
            tile_ao = np.clip(0.48 + 0.38 * scales - 0.28 * scar_m + 0.10 * soft_n, 0.22, 1.0)
            tile_rough = np.clip(0.64 + 0.18 * (1.0 - scales) - 0.16 * scar_m, 0.40, 0.88)
            tile_h = np.clip(0.34 + 0.42 * scales + 0.16 * med_n - 0.32 * scar_m, 0.0, 1.0)

        elif role == "eye_socket":
            # Concentric wrinkled fleshy reddish-brown reptilian orbital ring!
            wrinkle = 0.5 + 0.5 * np.sin((V * 18.0 + 0.7 * soft_n) * 2.0 * math.pi)
            t = np.clip(0.25 + 0.55 * wrinkle + 0.20 * med_n, 0.0, 1.0)
            tile_col = SOCKET_DARK * (1.0 - t[..., None]) + SOCKET_FLESH * t[..., None]
            tile_ao = np.clip(0.36 + 0.54 * wrinkle, 0.18, 1.0)
            tile_rough = np.clip(0.40 + 0.18 * (1.0 - wrinkle), 0.28, 0.62)
            tile_h = np.clip(0.22 + 0.58 * wrinkle + 0.14 * fine_n, 0.0, 1.0)

        elif role == "gunmetal_lens":
            # Brushed dark anodized iron/gunmetal telescopic camera barrel with circumferential lathe grooves!
            lathe = 0.5 + 0.5 * np.sin(V * 78.0 * math.pi)
            knurl = 0.5 + 0.5 * np.sin(U * 48.0 * math.pi) * np.sin(V * 30.0 * math.pi)
            edge_hi = np.maximum(
                1.0 - smoothstep(0.015, 0.055, np.abs(V - 0.62)),
                1.0 - smoothstep(0.015, 0.050, np.abs(V - 0.83))
            )
            t = np.clip(0.16 + 0.36 * soft_n + 0.18 * lathe + 0.48 * edge_hi, 0.0, 1.0)
            tile_col = GUNMETAL_DARK * (1.0 - t[..., None]) + GUNMETAL_EDGE * t[..., None]
            tile_ao = np.clip(0.54 + 0.36 * soft_n + 0.15 * edge_hi, 0.26, 1.0)
            tile_rough = np.clip(0.36 - 0.14 * edge_hi + 0.12 * (1.0 - fine_n), 0.18, 0.52)
            tile_metal = np.clip(0.86 + 0.09 * edge_hi - 0.08 * (1.0 - soft_n), 0.74, 0.96)
            tile_h = np.clip(0.44 + 0.20 * lathe + 0.14 * knurl + 0.16 * edge_hi, 0.0, 1.0)

        elif role == "crimson_iris":
            # Sinister glossy deep blood-crimson striated cyclops eye centered at (0.50, 0.59)!
            dx = (U - 0.50) / 0.34
            dy = (V - 0.59) / 0.30
            rad = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)
            fibers = (
                0.50 * (0.5 + 0.5 * np.sin(ang * 28.0 + 2.4 * soft_n))
                + 0.30 * (0.5 + 0.5 * np.sin(ang * 52.0 - 2.0 * med_n))
                + 0.20 * fine_n
            )
            pupil = 1.0 - smoothstep(0.22, 0.31, rad)
            limbal = smoothstep(0.66, 0.92, rad)
            mid_ring = smoothstep(0.26, 0.38, rad) * (1.0 - smoothstep(0.66, 0.88, rad))

            iris_t = np.clip(0.18 + 0.82 * fibers * (0.55 + 0.45 * mid_ring), 0.0, 1.0)
            col = IRIS_DEEP * (1.0 - iris_t[..., None]) + IRIS_BRIGHT * iris_t[..., None]
            # Subtle rich scarlet inner fiber glint around pupil
            collarette = (1.0 - smoothstep(0.05, 0.14, np.abs(rad - 0.40))) * fibers
            col = np.clip(col + np.array([0.16, 0.03, 0.01], dtype=np.float32) * collarette[..., None], 0.0, 1.0)
            col = col * (1.0 - 0.82 * limbal[..., None]) + IRIS_DEEP * (0.82 * limbal[..., None])
            col = col * (1.0 - pupil[..., None]) + PUPIL_BLACK * pupil[..., None]

            tile_col = col
            # Restrained deep-crimson emissive gleam (preserves radial striations & black pupil cleanly!)
            tile_em = (col * np.array([0.85, 0.14, 0.08], dtype=np.float32)) * (mid_ring[..., None] * (0.30 + 0.70 * fibers[..., None]))
            tile_ao = np.clip(0.90 - 0.42 * limbal, 0.38, 1.0)
            tile_rough = np.clip(0.08 + 0.08 * limbal, 0.06, 0.22)
            tile_metal = np.full_like(U, 0.04)
            tile_h = np.clip(0.50 + 0.24 * fibers * mid_ring - 0.20 * pupil, 0.0, 1.0)

        elif role in ("bone_muzzle", "bone_strut", "bone_spine"):
            # Weathered porous bleached ivory bone with longitudinal striation, grime crevices, & sinew scars!
            grain = 0.5 + 0.5 * np.sin((U * 20.0 + 1.5 * soft_n) * math.pi)
            t = np.clip(0.24 + 0.46 * soft_n + 0.18 * grain + 0.14 * med_n, 0.0, 1.0)
            col = BONE_GRIME * (1.0 - t[..., None]) + BONE_IVORY * t[..., None]
            h_val = 0.45 + 0.22 * grain + 0.18 * med_n
            ao_val = 0.62 + 0.34 * soft_n
            rough_val = 0.64 + 0.18 * (1.0 - soft_n)

            if role == "bone_muzzle":
                # Pitted weathering craters on outer bell (V in 0.22..0.52)
                pits = smoothstep(0.68, 0.80, value_noise_2d(U, V, 11.0, 11.0, seed + 91, wrap_u=True)) * smoothstep(0.18, 0.30, V) * (1.0 - smoothstep(0.52, 0.62, V))
                col = col * (1.0 - 0.72 * pits[..., None]) + BONE_GRIME * (0.72 * pits[..., None])
                h_val = np.clip(h_val - 0.42 * pits, 0.0, 1.0)
                ao_val = np.clip(ao_val - 0.40 * pits, 0.18, 1.0)
                # Deep dark hollow gun bore inside muzzle_bell (rings 4->5 + top cap live at V > 0.66!)
                in_bore = smoothstep(0.64, 0.72, V)
                col = col * (1.0 - in_bore[..., None]) + BORE_BLACK * in_bore[..., None]
                ao_val = ao_val * (1.0 - 0.85 * in_bore) + 0.12 * in_bore
                rough_val = rough_val * (1.0 - in_bore) + 0.94 * in_bore
            elif role == "bone_strut":
                # Reddish-brown sinew cross-lashing scars along the gnarled bone barrel struts!
                sinew = (1.0 - smoothstep(0.03, 0.08, np.abs(V - 0.56))) + (1.0 - smoothstep(0.025, 0.065, np.abs(V - 0.38)))
                sinew = np.clip(sinew, 0.0, 1.0)
                col = col * (1.0 - 0.55 * sinew[..., None]) + SCAR_CRIMSON * (0.55 * sinew[..., None])

            tile_col = col
            tile_ao = np.clip(ao_val, 0.12, 1.0)
            tile_rough = np.clip(rough_val, 0.44, 0.94)
            tile_h = np.clip(h_val, 0.0, 1.0)

        elif role == "barrel_core":
            # Deep dark hollow skeletal marrow interior seen through the fenestrated bone struts!
            rib = 0.5 + 0.5 * np.sin(V * 24.0 * math.pi)
            t = np.clip(0.10 + 0.25 * rib + 0.15 * soft_n, 0.0, 1.0)
            tile_col = BORE_BLACK * (1.0 - t[..., None]) + BONE_GRIME * (0.45 * t[..., None])
            tile_ao = np.clip(0.18 + 0.26 * rib, 0.12, 0.52)
            tile_rough = np.full_like(U, 0.88)
            tile_h = np.clip(0.32 + 0.38 * rib, 0.0, 1.0)

        elif role == "dark_claw":
            # Sleek glossy dark obsidian-charcoal talons fading slightly paler at the keratin base!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            base_fade = 1.0 - smoothstep(0.05, 0.42, vn)
            ridge = 0.5 + 0.5 * np.sin(U * 14.0 * math.pi)
            col = CLAW_DARK * (1.0 - 0.65 * base_fade[..., None]) + CLAW_BASE * (0.65 * base_fade[..., None])
            col = np.clip(col + 0.04 * ridge[..., None], 0.0, 1.0)
            tile_col = col
            tile_ao = np.clip(0.62 + 0.32 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.24 + 0.18 * base_fade + 0.08 * (1.0 - ridge), 0.18, 0.52)
            tile_h = np.clip(0.46 + 0.20 * ridge + 0.10 * fine_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Longsight")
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
    nrm_map.inputs["Strength"].default_value = 1.05
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.85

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

    add_area("Key",  (-1.8, -2.2, 2.2), (0.0, 0.0, 0.30), 210.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.2),  (0.0, 0.0, 0.28), 100.0, 2.4, (0.92, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.35), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 48.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="longsight_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.28))
        solo_shots = [
            ("matched_3q", (-0.42, -1.48, 0.56)),
            ("front",      ( 0.00, -1.68, 0.36)),
            ("side_back",  ( 1.22,  1.26, 0.66)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 2,737t from loop.glb, RIGHT: New Sculpt, max_m=0.796)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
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
        s_shelf = MAX_M  # True shelf scale max_m = 0.796m
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.48, 0.0, 0.72)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.48, 0.0, 0.72)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.70))
        shelf = bpy.context.active_object
        shelf.scale = (3.2, 1.05, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.52, 1.25))
        backwall = bpy.context.active_object
        backwall.scale = (3.2, 0.04, 1.20)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.72))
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
        cam.location = (0.0, -1.62, 1.00)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.96)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (longsight.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(154, 48, 40))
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
        print("PREFLIGHT:", json.dumps(pf, indent=2), file=sys.stderr)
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
        "home": "expedition",
        "source_pack": "scenery/loop.glb",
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
        "material_names": ["M_Longsight"],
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
