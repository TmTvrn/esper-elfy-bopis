#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Kuro One-Stroke (`kuro_one_stroke`)
Gallery Source #500 · Home: `relay` (`scenery/loop.glb`, max_m: 0.559, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,484 tris vs 2,966 raw -> ~50.0% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 24 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Sleek glossy sumi-ink skull (`head_skull`) & slender black ink neck (`neck`)
  - Iconic bone-white porcelain oval mask (`mask_plate`) slashed diagonally by a bold dry-brush
    black sumi-ink stroke (lower-left to upper-right)
  - Sculpted ash-grey wrapped linen kimono torso (`torso_kimono`) with deep black-ink V-neck and
    overlapping lapels, cinched by a crisp white waist obi cord (`obi_cord`) & front knot (`obi_knot`)
  - Flaring asymmetrical draped kimono skirt (`skirt_kimono`) with a glossy black lacquer inkstone
    pouch (`inkstone_pouch`) strapped to the right hip (-X) by a white cord loop (`pouch_strap`)
  - Sweeping glossy wet sumi-ink spirit brush-tail (`ink_tail`) curling gracefully downward and
    across to +X toward the calligraphy brush tip
  - Billowing tied-back right kimono sleeve (`sleeve_right`) bound by a white tasuki sleeve-tie
    (`tasuki_band`, `tasuki_tail_a`, `tasuki_tail_b`), and flowing draped left kimono sleeve (`sleeve_left`)
  - Slender glossy sumi-ink arms & gripping hands (`arm_right/left`, `hand_right/left_palm/fingers`)
    wielding the giant diagonal calligraphy brush (`fude`) across the body
  - Segmented pale bleached-bamboo calligraphy brush shaft (`brush_shaft`) with flared ferrule
    (`brush_ferrule`) and lush teardrop goat-hair bristles (`brush_bristles`) dipped in wet glossy
    jet-black sumi ink sweeping down to Z = 0.000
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kuro_one_stroke"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kuro_one_stroke.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "kuro_one_stroke"
DISPLAY_NAME = "Kuro One-Stroke"
GALLERY_NUM = 500
CATEGORY = "Relay"
HOME_NAME = "relay"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.559
ORIGINAL_RAW_TRIS = 2966
ORIGINAL_DIMS_BLENDER = [0.5637, 0.3148, 1.0000]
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


def transform_geom(geom, rot_mat: Matrix, offset: Vector):
    verts, faces, face_uvs, face_smooth = geom
    out_v = []
    for p in verts:
        q = (rot_mat @ Vector(p)) + offset
        out_v.append((q.x, q.y, q.z))
    return out_v, faces, face_uvs, face_smooth


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 12, n_lat: int = 6,
                         smooth: bool = True, rot_euler=(0.0, 0.0, 0.0), z_squish_fn=None):
    """Build a watertight ovoid/sphere shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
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


def make_oriented_torus(center, maj_rx: float, maj_ry: float, min_r: float, min_z: float,
                        rot_euler=(0.0, 0.0, 0.0), n_maj: int = 10, n_min: int = 4, smooth: bool = False):
    """Build a watertight periodic elliptical torus hoop transformed by Euler rotation + center."""
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    c_vec = Vector(center)
    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        cx, cy = maj_rx * ct, maj_ry * st
        nx, ny = ct, st
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            lp = Vector((cx + nx * (min_r * cp), cy + ny * (min_r * cp), min_z * sp))
            wp = (rot_m @ lp) + c_vec
            verts.append((wp.x, wp.y, wp.z))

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


def make_beveled_pouch(center, dims_xyz, rot_euler, n_seg: int = 8):
    """Build a crisp beveled rounded-rectangle black lacquer inkstone case (suzuri)."""
    sx, sy, sz = dims_xyz
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    c_vec = Vector(center)
    # 8-point rounded-rectangle cross-section in XY
    # Corners chamfered for authentic lacquered inkstone case silhouette
    profile = [
        ( 0.65,  1.00), ( 1.00,  0.55),
        ( 1.00, -0.55), ( 0.65, -1.00),
        (-0.65, -1.00), (-1.00, -0.55),
        (-1.00,  0.55), (-0.65,  1.00),
    ]
    rings = []
    for z_fac, r_fac in [(-0.50, 0.86), (0.00, 1.00), (0.50, 0.86)]:
        ring = []
        for px, py in profile[:n_seg]:
            lp = Vector((px * sx * 0.5 * r_fac, py * sy * 0.5 * r_fac, z_fac * sz))
            wp = (rot_m @ lp) + c_vec
            ring.append((wp.x, wp.y, wp.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


def make_folded_sleeve(spine_pts: list, widths_xy: list, n_seg: int = 8,
                       ref_up: Vector = Vector((0.0, 1.0, 0.0)), smooth: bool = True):
    """Build a sculpted draped kimono sleeve with folded fabric cross-section (flattened in Y with crisp pleats)."""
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

        rx, ry = widths_xy[i]
        frac = i / max(1, n - 1)
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            # Crisp folded kimono drapery profile: subtly squared/pleated at outer cuff!
            pleat = 1.0 + (0.14 * frac) * math.cos(ang * 4.0)
            p = pts[i] + b0 * (rx * pleat * ca) + b1 * (ry * (1.0 - 0.12 * frac * abs(ca)) * sa)
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=False)


# ---------------------------------------------------------------------------
# Kuro One-Stroke 3D Sculpt Assembly (25 Watertight Manifold Shells)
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
    # 1. HEAD SKULL, ICONIC SLASHED WHITE PORCELAIN MASK & SLENDER INK NECK
    # =========================================================================
    # Shifted cleanly +X from the diagonal bamboo shaft for a crisp breathing gap!
    head_rot = (math.radians(7.0), math.radians(-10.0), math.radians(-5.0))
    head_rot_m = Euler(head_rot, "XYZ").to_matrix()
    head_ctr = Vector((0.056, 0.004, 0.834))

    add_shell(
        "head_skull", "sumi_ink",
        make_ellipsoid_shell(head_ctr, rx=0.064, ry=0.072, rz=0.082, n_seg=8, n_lat=5,
                             smooth=True, rot_euler=head_rot)
    )

    # Crisp oval convex bone-white porcelain mask facing -Y with clean rim framing skull
    mask_ctr = head_ctr + (head_rot_m @ Vector((0.0, -0.045, -0.004)))
    add_shell(
        "mask_plate", "porcelain_mask",
        make_ellipsoid_shell(mask_ctr, rx=0.068, ry=0.036, rz=0.089, n_seg=12, n_lat=5,
                             smooth=True, rot_euler=head_rot)
    )

    # Slender glossy black ink neck anchored deep inside upper kimono V-neck & head_skull
    add_shell("neck", "sumi_ink", build_frame_tube(
        [(0.008, 0.004, 0.650), (0.028, 0.004, 0.730), (0.048, 0.004, 0.802)],
        [(0.038, 0.034), (0.027, 0.026), (0.032, 0.032)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
    ))

    # =========================================================================
    # 2. WRAPPED ASH-GREY LINEN KIMONO TORSO & ASYMMETRICAL FLARING SKIRT
    # =========================================================================
    # Seam at +Y (ang = pi/2) so U = 0.50 is dead-center front (-Y) for V-neck & lapels!
    torso_spec = [
        # (cx, cy, z, rx, ry)
        (-0.046,  0.006, 0.452, 0.072, 0.062),  # lower waist anchored into skirt
        (-0.044,  0.004, 0.495, 0.064, 0.056),  # cinched waist beneath white obi cord
        (-0.028,  0.002, 0.566, 0.084, 0.068),  # mid wrapped ribcage
        (-0.012,  0.002, 0.640, 0.104, 0.074),  # chest & crisp V-neck lapels
        (-0.002,  0.004, 0.710, 0.116, 0.072),  # kimono shoulder slope
        ( 0.012,  0.005, 0.744, 0.062, 0.052),  # collar closing around black ink neck
    ]
    torso_rings = []
    for cx, cy, z, rx, ry in torso_spec:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((cx + rx * math.cos(ang), cy + ry * math.sin(ang), z))
        torso_rings.append(ring)
    add_shell("torso_kimono", "kimono_torso", make_closed_loft(torso_rings, smooth=True, smooth_caps=False))

    # Flaring asymmetrical pleated kimono skirt with dramatic windswept +X fold!
    skirt_rings = []
    skirt_spec = [
        # (cx, cy, z, rx, ry, billow_r_x, billow_r_z)
        (-0.044, 0.005, 0.506, 0.066, 0.058, 0.000,  0.000),  # tucked cleanly under obi cord
        (-0.046, 0.006, 0.440, 0.108, 0.084, 0.022,  0.012),  # upper hip drape flare
        (-0.048, 0.008, 0.360, 0.148, 0.106, 0.052,  0.032),  # windswept billowing +X kimono fold!
        (-0.052, 0.010, 0.282, 0.118, 0.088, 0.028,  0.034),  # sculpted hem framing emerging ink tail
    ]
    for cx, cy, z, rx, ry, bx, bz in skirt_spec:
        ring = []
        for s in range(10):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 10
            ca, sa = math.cos(ang), math.sin(ang)
            pleat = 1.0 + 0.08 * math.cos(ang * 5.0 + 0.3)
            right_w = max(0.0, ca)
            px = cx + rx * pleat * ca + bx * (right_w ** 1.35)
            py = cy + ry * pleat * sa
            pz = z + bz * (right_w ** 1.3) - 0.016 * max(0.0, -ca)
            ring.append((px, py, pz))
        skirt_rings.append(ring)
    add_shell("skirt_kimono", "kimono_cloth", make_closed_loft(skirt_rings, smooth=True, smooth_caps=False))

    # =========================================================================
    # 3. SWEEPING GLOSSY SUMI-INK SPIRIT TAIL (Echoing the Calligraphy Brush!)
    # =========================================================================
    tail_pts = [
        (-0.048,  0.008, 0.425),  # anchored deeply inside kimono skirt & torso
        (-0.062,  0.006, 0.308),  # emerging lush and glossy from beneath kimono hem
        (-0.054,  0.000, 0.205),  # graceful descending calligraphic belly
        (-0.014, -0.008, 0.122),  # sweeping smoothly rightward (+X)
        ( 0.058, -0.018, 0.064),  # tapering calligraphic ink arc
        ( 0.145, -0.030, 0.028),  # sleek wet brush-stroke taper
        ( 0.218, -0.042, 0.012),  # fine calligraphic ink tip echoing brush tip!
    ]
    tail_rads = [
        (0.070, 0.064), (0.064, 0.058), (0.052, 0.046), (0.038, 0.032),
        (0.024, 0.020), (0.013, 0.011), (0.006, 0.005),
    ]
    add_shell("ink_tail", "ink_tail", build_frame_tube(
        tail_pts, tail_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
    ))

    # =========================================================================
    # 4. WHITE OBI WAIST CORD, KNOT, PROMINENT BLACK LACQUER INKSTONE & STRAP
    # =========================================================================
    add_shell("obi_cord", "white_cord", make_oriented_torus(
        center=(-0.044, 0.004, 0.494), maj_rx=0.071, maj_ry=0.063, min_r=0.010, min_z=0.010,
        rot_euler=(math.radians(4.0), math.radians(7.0), 0.0), n_maj=10, n_min=4, smooth=False
    ))

    # Tied off-white waist knot at front-right hip (-X, -Y) connecting obi_cord & pouch_strap
    add_shell("obi_knot", "white_cord", make_ellipsoid_shell(
        (-0.100, -0.052, 0.488), rx=0.018, ry=0.016, rz=0.020, n_seg=6, n_lat=3, smooth=True
    ))

    # Prominent glossy black lacquer suzuri inkstone case resting cleanly in front of right hip!
    pouch_ctr = Vector((-0.146, -0.064, 0.410))
    pouch_rot = (math.radians(8.0), math.radians(24.0), math.radians(-22.0))
    add_shell("inkstone_pouch", "lacquer_pouch", make_beveled_pouch(
        pouch_ctr, dims_xyz=(0.088, 0.040, 0.118), rot_euler=pouch_rot, n_seg=8
    ))

    # Crisp white cotton cord strapped dead-center vertically around inkstone_pouch up into obi_knot!
    pouch_m = Euler(pouch_rot, "XYZ").to_matrix()
    strap_rot_m = pouch_m @ Matrix.Rotation(math.pi * 0.5, 3, "Y")
    strap_euler = strap_rot_m.to_euler("XYZ")
    strap_ctr = pouch_ctr + (pouch_m @ Vector((0.000, 0.0, 0.010)))
    add_shell("pouch_strap", "white_cord", make_oriented_torus(
        center=strap_ctr, maj_rx=0.070, maj_ry=0.025, min_r=0.0085, min_z=0.0085,
        rot_euler=strap_euler, n_maj=8, n_min=4, smooth=False
    ))

    # =========================================================================
    # 5. BILLOWING TIED-BACK RIGHT SLEEVE, TASUKI TIE & RAISED RIGHT ARM/HAND
    # =========================================================================
    # Upper sleeve gathering up the right shoulder/bicep to the white tasuki tie!
    r_sleeve_up_pts = [
        (-0.072,  0.006, 0.688),  # rooted solidly inside right shoulder of torso_kimono
        (-0.146, -0.002, 0.728),  # rising upper kimono shoulder-sleeve
        (-0.200, -0.012, 0.768),  # gathered snugly beneath white tasuki tie near elbow!
    ]
    add_shell("sleeve_right_up", "kimono_cloth", make_folded_sleeve(
        r_sleeve_up_pts, [(0.056, 0.050), (0.052, 0.044), (0.042, 0.038)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Dramatic billowing draped kimono sleeve wing hanging down-and-out from under the white tasuki tie!
    r_sleeve_pts = [
        (-0.168, -0.002, 0.738),  # rooted firmly inside sleeve_right_up & tasuki_band!
        (-0.214,  0.006, 0.686),  # billowing pleated upper fabric fall
        (-0.268,  0.018, 0.614),  # wide sweeping folded kimono cloth wing
        (-0.312,  0.028, 0.548),  # crisp angular draped sleeve cuff tip!
    ]
    r_sleeve_rads = [(0.046, 0.036), (0.068, 0.042), (0.086, 0.044), (0.058, 0.028)]
    add_shell("sleeve_right", "kimono_cloth", make_folded_sleeve(
        r_sleeve_pts, r_sleeve_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Crisp white tasuki sleeve-tie band cinching the gathered right upper sleeve!
    add_shell("tasuki_band", "white_cord", make_oriented_torus(
        center=(-0.184, -0.008, 0.752), maj_rx=0.048, maj_ry=0.044, min_r=0.011, min_z=0.011,
        rot_euler=(math.radians(8.0), math.radians(56.0), math.radians(-12.0)),
        n_maj=8, n_min=4, smooth=False
    ))

    # Fluttering white tasuki bow knot tails streaming cleanly from outer -X edge of tie!
    add_shell("tasuki_tail_a", "white_cord", build_frame_tube(
        [(-0.210, -0.018, 0.742), (-0.252, -0.022, 0.748), (-0.284, -0.024, 0.728)],
        [(0.014, 0.009), (0.018, 0.010), (0.008, 0.006)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("tasuki_tail_b", "white_cord", build_frame_tube(
        [(-0.212, -0.016, 0.732), (-0.246, -0.024, 0.706), (-0.264, -0.026, 0.674)],
        [(0.013, 0.009), (0.016, 0.009), (0.007, 0.005)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # Raised slender glossy black ink right arm emerging cleanly from gathered sleeve -> poised elbow -> top brush grip!
    r_arm_pts = [
        (-0.172, -0.006, 0.744),  # rooted deeply inside sleeve_right_up & tasuki_band
        (-0.232, -0.024, 0.806),  # rising upper arm into poised bent elbow
        (-0.236, -0.040, 0.854),  # raised angular calligrapher elbow peak!
        (-0.184, -0.068, 0.890),  # slender forearm sweeping right to brush top
        (-0.128, -0.088, 0.912),  # wrist meeting upper gripping hand!
    ]
    r_arm_rads = [(0.032, 0.030), (0.026, 0.025), (0.022, 0.021), (0.019, 0.018), (0.016, 0.015)]
    add_shell("arm_right", "sumi_ink", build_frame_tube(
        r_arm_pts, r_arm_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
    ))

    # Glossy black upper gripping hand & crisp curled fingers clasping top of bamboo brush!
    add_shell("hand_right_palm", "sumi_ink", build_frame_tube(
        [(-0.136, -0.086, 0.908), (-0.120, -0.094, 0.916), (-0.104, -0.098, 0.920)],
        [(0.020, 0.017), (0.024, 0.019), (0.018, 0.015)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True, smooth_caps=False
    ))
    add_shell("hand_right_fingers", "sumi_ink", build_frame_tube(
        [(-0.114, -0.100, 0.920), (-0.098, -0.106, 0.908), (-0.100, -0.088, 0.896)],
        [(0.015, 0.012), (0.017, 0.012), (0.012, 0.009)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 6. FLOWING DRAPED LEFT KIMONO SLEEVE & LOWER GRIPPING LEFT ARM/HAND (+X)
    # =========================================================================
    l_sleeve_pts = [
        (0.080,  0.008, 0.684),   # rooted solidly inside left shoulder of torso_kimono
        (0.152,  0.010, 0.626),   # sweeping upper left kimono sleeve
        (0.214,  0.018, 0.530),   # wide folded trapezoidal kimono drape behind brush
        (0.232,  0.026, 0.440),   # crisp angular draped sleeve cuff hem!
    ]
    l_sleeve_rads = [(0.054, 0.048), (0.068, 0.046), (0.084, 0.044), (0.056, 0.028)]
    add_shell("sleeve_left", "kimono_cloth", make_folded_sleeve(
        l_sleeve_pts, l_sleeve_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Glossy black left forearm emerging from sleeve_left to grip mid-shaft of bamboo brush!
    l_arm_pts = [
        (0.132,  0.002, 0.620),   # rooted deeply inside sleeve_left
        (0.158, -0.038, 0.576),   # bent lower elbow
        (0.082, -0.082, 0.594),   # forearm extending forward across chest
        (0.018, -0.098, 0.610),   # wrist gripping mid-shaft!
    ]
    l_arm_rads = [(0.028, 0.026), (0.022, 0.021), (0.018, 0.017), (0.016, 0.015)]
    add_shell("arm_left", "sumi_ink", build_frame_tube(
        l_arm_pts, l_arm_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True, smooth_caps=False
    ))

    # Glossy black lower gripping hand & crisp fingers wrapped around mid bamboo shaft!
    add_shell("hand_left_palm", "sumi_ink", build_frame_tube(
        [(0.026, -0.096, 0.608), (0.010, -0.102, 0.614), (-0.004, -0.106, 0.618)],
        [(0.019, 0.016), (0.023, 0.019), (0.017, 0.014)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True, smooth_caps=False
    ))
    add_shell("hand_left_fingers", "sumi_ink", build_frame_tube(
        [(0.004, -0.108, 0.618), (-0.012, -0.114, 0.606), (-0.008, -0.096, 0.594)],
        [(0.015, 0.012), (0.017, 0.012), (0.012, 0.009)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 7. HERO GIANT DIAGONAL CALLIGRAPHY BRUSH (BAMBOO SHAFT + FERRULE + BRISTLES)
    # =========================================================================
    # Clean ~25 deg diagonal leaving crisp negative space beside the white oval mask!
    p_top = Vector((-0.172, -0.088, 1.000))
    p_fer_top = Vector((0.120, -0.102, 0.362))
    shaft_ts = [0.00, 0.14, 0.28, 0.42, 0.56, 0.70, 0.85, 1.00]
    shaft_pts = [p_top.lerp(p_fer_top, t) for t in shaft_ts]
    shaft_rads = []
    for idx_t, t in enumerate(shaft_ts):
        base_r = 0.021 + 0.0075 * t
        bump = 0.0022 if idx_t in (1, 3, 5) else 0.0
        shaft_rads.append((base_r + bump, base_r + bump))
    add_shell("brush_shaft", "bamboo_shaft", build_frame_tube(
        shaft_pts, shaft_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
    ))

    # Flared pale-bamboo brush ferrule collar bridging bamboo shaft cleanly into bristle tuft!
    axis_b = (p_fer_top - p_top).normalized()
    fer_p0 = p_fer_top - axis_b * 0.032
    fer_p1 = p_fer_top + axis_b * 0.044
    fer_p2 = p_fer_top + axis_b * 0.122
    add_shell("brush_ferrule", "bamboo_shaft", build_frame_tube(
        [fer_p0, fer_p1, fer_p2],
        [(0.029, 0.029), (0.037, 0.037), (0.047, 0.047)],
        n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
    ))

    # Lush plump teardrop calligraphy bristles curving into glossy wet-ink calligraphic hook tip (Z=0.0)!
    b_start = fer_p2 - axis_b * 0.028
    bristle_pts = [
        b_start,
        fer_p2 + axis_b * 0.008,
        fer_p2 + axis_b * 0.068 + Vector((0.004, 0.002, 0.0)),
        fer_p2 + axis_b * 0.132 + Vector((0.014, 0.008, 0.0)),
        fer_p2 + axis_b * 0.194 + Vector((0.028, 0.014, 0.004)),
        fer_p2 + axis_b * 0.246 + Vector((0.048, 0.020, 0.012)),
        fer_p2 + axis_b * 0.280 + Vector((0.072, 0.024, 0.022)),
    ]
    bristle_rads = [
        (0.040, 0.040), (0.047, 0.047), (0.067, 0.064), (0.060, 0.057),
        (0.039, 0.037), (0.019, 0.018), (0.007, 0.006),
    ]
    add_shell("brush_bristles", "brush_bristles", build_frame_tube(
        bristle_pts, bristle_rads, n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True, smooth_caps=False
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

    # Row 1: Huge Hero Focal Tiles — Slashed Porcelain Mask, Kimono Torso & Inked Brush Bristles (346px tall!)
    layout["mask_plate"]     = (0.012, 0.650, 0.335, 0.988)
    layout["torso_kimono"]   = (0.351, 0.650, 0.665, 0.988)
    layout["brush_bristles"] = (0.681, 0.650, 0.988, 0.988)

    # Row 2: Major Drapery, Sweeping Ink Tail & Segmented Bamboo Shaft (5 tiles, 240px tall!)
    place_row([
        "skirt_kimono", "ink_tail", "brush_shaft", "sleeve_right", "sleeve_left"
    ], 0.400, 0.634, gap_u=0.016)

    # Row 3: Cranium, Black Lacquer Inkstone Pouch, Ferrule, Upper Sleeve, Arms & Ties (8 tiles, 193px tall!)
    place_row([
        "head_skull", "inkstone_pouch", "brush_ferrule", "sleeve_right_up",
        "arm_right", "arm_left", "obi_cord", "tasuki_band"
    ], 0.195, 0.384, gap_u=0.016)

    # Row 4: Neck, Knots, Strap, Tasuki Tails & Gripping Hands (9 tiles, 171px tall!)
    place_row([
        "neck", "obi_knot", "pouch_strap", "tasuki_tail_a", "tasuki_tail_b",
        "hand_right_palm", "hand_right_fingers", "hand_left_palm", "hand_left_fingers"
    ], 0.012, 0.179, gap_u=0.016)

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
    Paint 4x1024x1024 high-contrast sumi-e monochrome PBR atlas:
      - Bone-white satin porcelain mask with bold dry-brush diagonal sumi-ink slash
      - Deep lustrous glossy sumi-ink cranium, neck, limbs, gripping hands & striated ink tail
      - Weathered ash-grey woven linen kimono with V-neck black-ink opening, overlapping lapels & pleats
      - Crisp warm-white cotton waist obi cord, pouch strap & tasuki sleeve ribbon
      - Glossy black urushi-lacquer suzuri inkstone pouch with beveled seam
      - Pale segmented bleached bamboo brush shaft & ferrule with dark joint rings
      - Creamy ivory goat-hair bristles dipped in wet glossy jet-black sumi ink with jagged ink-wicking
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.38, 0.38, 0.40), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.65, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    PORCELAIN_HI   = np.array([0.895, 0.885, 0.865], dtype=np.float32)
    PORCELAIN_LO   = np.array([0.745, 0.735, 0.715], dtype=np.float32)
    SUMI_DEEP      = np.array([0.032, 0.035, 0.042], dtype=np.float32)
    SUMI_SHEEN     = np.array([0.145, 0.150, 0.168], dtype=np.float32)
    KIMONO_HI      = np.array([0.565, 0.568, 0.590], dtype=np.float32)
    KIMONO_MID     = np.array([0.390, 0.394, 0.418], dtype=np.float32)
    KIMONO_SHAD    = np.array([0.210, 0.215, 0.236], dtype=np.float32)
    CORD_LIGHT     = np.array([0.855, 0.845, 0.815], dtype=np.float32)
    CORD_DARK      = np.array([0.590, 0.578, 0.545], dtype=np.float32)
    BAMBOO_HI      = np.array([0.830, 0.780, 0.665], dtype=np.float32)
    BAMBOO_MID     = np.array([0.655, 0.595, 0.485], dtype=np.float32)
    BAMBOO_NODE    = np.array([0.360, 0.305, 0.235], dtype=np.float32)
    BRISTLE_CREAM  = np.array([0.855, 0.825, 0.755], dtype=np.float32)
    BRISTLE_SHAD   = np.array([0.560, 0.525, 0.460], dtype=np.float32)
    LACQUER_DARK   = np.array([0.052, 0.055, 0.065], dtype=np.float32)
    LACQUER_EDGE   = np.array([0.165, 0.172, 0.188], dtype=np.float32)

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

        seed = 5000 + idx * 41
        wrap = role in ("porcelain_mask", "sumi_ink", "ink_tail", "kimono_torso", "kimono_cloth",
                        "bamboo_shaft", "brush_bristles")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        med_n = fbm_2d(U, V, 18.0, 18.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 36.0, 36.0, 2, seed + 31, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.65, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)

        if role == "porcelain_mask":
            # Front (-Y) is U = 0.50, V in [0.14..0.86]
            # Subtle warm bone-white plaster/porcelain mottle + gentle rim shading
            mx = (U - 0.50) / 0.22   # -1 (left -X) .. +1 (right +X) across front mask hemisphere
            my = (V - 0.50) / 0.32   # -1 (chin) .. +1 (forehead)
            rim_d = np.sqrt(mx * mx + my * my)
            rim_sh = smoothstep(0.68, 1.15, rim_d)
            t_p = np.clip(0.55 + 0.32 * soft_n + 0.13 * med_n - 0.35 * rim_sh, 0.0, 1.0)
            col = PORCELAIN_LO * (1.0 - t_p[..., None]) + PORCELAIN_HI * t_p[..., None]

            # ICONIC DIAGONAL SUMI-INK BRUSH SLASH from lower-left (-X, low Z) to upper-right (+X, high Z)!
            # 32 deg in oval UV space maps cleanly to ~44 deg diagonal across the 3D oval mask!
            ca, sa = math.cos(math.radians(32.0)), math.sin(math.radians(32.0))
            s_along = mx * ca + my * sa
            s_perp = -mx * sa + my * ca

            # Main bold stroke core + 7 parallel dry-brush feathered bristles!
            slash = np.zeros_like(U)
            # Core saturated stroke
            core_w = 0.165 * (1.0 - 0.34 * (s_along ** 2))
            core_len = 1.0 - smoothstep(0.60, 0.92, np.abs(s_along + 0.04 * (med_n - 0.5)))
            core_m = (1.0 - smoothstep(core_w * 0.62, core_w * 1.15, np.abs(s_perp + 0.03 * (soft_n - 0.5)))) * core_len
            slash = np.maximum(slash, core_m)

            # Dry-brush individual bristle streaks feathering out at both tips!
            bristle_specs = [
                (-0.115, 0.022, 0.72, 0.96),
                (-0.075, 0.024, 0.80, 1.04),
                (-0.035, 0.026, 0.85, 1.08),
                ( 0.005, 0.028, 0.88, 1.10),
                ( 0.045, 0.025, 0.82, 1.04),
                ( 0.085, 0.022, 0.74, 0.98),
                ( 0.120, 0.018, 0.64, 0.88),
            ]
            for off_p, bw, l0, l1 in bristle_specs:
                jitter = 0.025 * (fine_n - 0.5)
                b_across = 1.0 - smoothstep(bw * 0.45, bw * 1.15, np.abs(s_perp - off_p + jitter))
                b_along = 1.0 - smoothstep(l0, l1, np.abs(s_along + 0.06 * (med_n - 0.5)))
                # Dry-brush micro-gaps near the feathered ends
                dry_gap = smoothstep(0.28, 0.65, fine_n + 0.38 * (1.0 - np.clip(np.abs(s_along), 0.0, 1.0)))
                slash = np.maximum(slash, b_across * b_along * dry_gap)

            # Restrict slash cleanly to the front mask face (not wrapping around the rear edge!)
            front_mask = 1.0 - smoothstep(0.88, 1.12, rim_d)
            slash = np.clip(slash * front_mask, 0.0, 1.0)

            ink_col = SUMI_DEEP * (1.0 - 0.25 * fine_n[..., None]) + SUMI_SHEEN * (0.25 * fine_n[..., None])
            col = col * (1.0 - slash[..., None]) + ink_col * slash[..., None]

            tile_col = col
            tile_ao = np.clip(0.82 + 0.16 * soft_n - 0.28 * rim_sh - 0.12 * slash, 0.42, 1.0)
            tile_rough = np.clip(0.46 + 0.10 * med_n - 0.22 * slash, 0.20, 0.62)
            tile_h = np.clip(0.54 + 0.08 * fine_n - 0.16 * rim_sh + 0.08 * slash, 0.0, 1.0)

        elif role == "sumi_ink":
            # Deep lustrous glossy-satin sumi ink (cranium, neck, slender arms & gripping hands)
            t = np.clip(0.18 + 0.42 * soft_n + 0.24 * med_n, 0.0, 1.0)
            col = SUMI_DEEP * (1.0 - t[..., None]) + SUMI_SHEEN * t[..., None]
            ao_v = 0.72 + 0.26 * soft_n
            h_v = 0.50 + 0.12 * med_n
            if "fingers" in name or "palm" in name:
                # Subtle sculpted knuckle/finger separation grooves
                fg = 1.0 - smoothstep(0.08, 0.22, np.abs(np.sin(U * 4.0 * math.pi)))
                col = col * (1.0 - 0.35 * fg[..., None])
                ao_v = ao_v - 0.26 * fg
                h_v = h_v - 0.24 * fg
            tile_col = col
            tile_ao = np.clip(ao_v, 0.32, 1.0)
            tile_rough = np.clip(0.24 + 0.14 * (1.0 - soft_n), 0.18, 0.42)
            tile_h = np.clip(h_v, 0.0, 1.0)

        elif role == "ink_tail":
            # Sweeping glossy liquid sumi-ink spirit brush-tail with wet longitudinal brushstroke ridges!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            streak_hi = 0.5 + 0.5 * np.sin((U * 44.0 + 1.8 * soft_n) * math.pi)
            streak_fine = 0.5 + 0.5 * np.sin((U * 96.0 + 2.5 * med_n) * math.pi)
            streaks = 0.60 * streak_hi + 0.40 * streak_fine
            # Slightly brighter wet-sheen highlight ridges along mid-tail, deepest black at tip!
            t = np.clip(0.12 + 0.52 * streaks * (0.65 + 0.35 * (1.0 - vn)) + 0.18 * soft_n, 0.0, 1.0)
            tile_col = SUMI_DEEP * (1.0 - t[..., None]) + SUMI_SHEEN * t[..., None]
            tile_ao = np.clip(0.55 + 0.40 * streaks, 0.28, 1.0)
            tile_rough = np.clip(0.18 + 0.16 * (1.0 - streaks), 0.14, 0.38)
            tile_h = np.clip(0.32 + 0.46 * streaks + 0.12 * fine_n, 0.0, 1.0)

        elif role == "kimono_torso":
            # Ash-grey woven linen kimono torso with deep black-ink V-neck opening & overlapping lapels!
            # U = 0.50 is dead-center front (-Y), vn in [0..1] from waist to collar
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            fx = (U - 0.50) / 0.25  # -1..+1 across front chest
            # Woven linen warp/weft grain + diagonal sculptural drapery folds
            weave = 0.5 + 0.25 * np.sin(U * 140.0 * math.pi) + 0.25 * np.sin(V * 140.0 * math.pi)
            drape = 0.5 + 0.5 * np.sin((U * 14.0 + vn * 5.0 + 1.2 * soft_n) * math.pi)
            t_cloth = np.clip(0.22 + 0.42 * drape + 0.24 * soft_n + 0.12 * weave, 0.0, 1.0)
            col = KIMONO_SHAD * (1.0 - t_cloth[..., None]) + KIMONO_HI * t_cloth[..., None]

            # Deep V-neck cutaway at upper front (vn > 0.42, |fx| < 0.48 * (vn - 0.36)) revealing black ink chest!
            v_half_w = np.maximum(0.0, 0.58 * (vn - 0.38))
            in_vneck = (1.0 - smoothstep(v_half_w - 0.04, v_half_w + 0.04, np.abs(fx))) * smoothstep(0.38, 0.44, vn)

            # Crisp overlapping kimono lapels (left-over-right crossing from collar down to waist!)
            lapel_l = (1.0 - smoothstep(0.04, 0.09, np.abs(fx - (0.58 * (vn - 0.38) + 0.08)))) * smoothstep(0.05, 0.15, vn)
            lapel_r = (1.0 - smoothstep(0.04, 0.09, np.abs(fx + (0.58 * (vn - 0.38) + 0.08)))) * smoothstep(0.35, 0.45, vn)
            lapel_seam = np.clip(np.maximum(lapel_l, lapel_r), 0.0, 1.0) * (1.0 - in_vneck)
            # Subtle raised bright lapel hem right beside the seam
            lapel_hi = (1.0 - smoothstep(0.08, 0.16, np.abs(fx - (0.58 * (vn - 0.38) + 0.14)))) * smoothstep(0.08, 0.18, vn) * (1.0 - in_vneck)

            col = col * (1.0 - 0.55 * lapel_seam[..., None]) + KIMONO_SHAD * (0.55 * lapel_seam[..., None])
            col = col * (1.0 - 0.32 * lapel_hi[..., None]) + KIMONO_HI * (0.32 * lapel_hi[..., None])

            # Deep glossy black ink chest inside V-neck
            ink_c = SUMI_DEEP * (1.0 - 0.30 * soft_n[..., None]) + SUMI_SHEEN * (0.30 * soft_n[..., None])
            col = col * (1.0 - in_vneck[..., None]) + ink_c * in_vneck[..., None]

            tile_col = col
            tile_ao = np.clip(0.54 + 0.38 * drape - 0.32 * lapel_seam - 0.25 * in_vneck, 0.20, 1.0)
            tile_rough = np.clip(0.80 * (1.0 - in_vneck) + 0.26 * in_vneck - 0.08 * weave * (1.0 - in_vneck), 0.20, 0.90)
            tile_h = np.clip(0.42 + 0.24 * drape + 0.14 * lapel_hi - 0.22 * lapel_seam - 0.26 * in_vneck + 0.08 * weave, 0.0, 1.0)

        elif role == "kimono_cloth":
            # Sculptural draped ash-grey woven kimono skirt & billowing sleeves!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            weave = 0.5 + 0.25 * np.sin(U * 140.0 * math.pi) + 0.25 * np.sin(V * 140.0 * math.pi)
            folds = 0.5 + 0.5 * np.sin((U * 16.0 + 0.8 * vn + 1.4 * soft_n) * math.pi)
            folds_2 = 0.5 + 0.5 * np.sin((U * 28.0 - 1.5 * vn + 1.8 * med_n) * math.pi)
            drape = 0.65 * folds + 0.35 * folds_2
            # Darken deep inner sleeve cuff & underside hem slightly for sculptural depth
            hem_edge = smoothstep(0.84, 0.96, vn)
            t_cloth = np.clip(0.18 + 0.46 * drape + 0.22 * soft_n + 0.10 * weave - 0.22 * hem_edge, 0.0, 1.0)
            col = KIMONO_SHAD * (1.0 - t_cloth[..., None]) + KIMONO_HI * t_cloth[..., None]
            # Crisp stitched kimono hem band right near edge
            hem_stitch = (1.0 - smoothstep(0.015, 0.032, np.abs(vn - 0.88)))
            col = col * (1.0 - 0.30 * hem_stitch[..., None]) + KIMONO_SHAD * (0.30 * hem_stitch[..., None])

            tile_col = col
            tile_ao = np.clip(0.48 + 0.44 * drape - 0.26 * hem_edge, 0.22, 1.0)
            tile_rough = np.clip(0.78 + 0.10 * (1.0 - drape) - 0.05 * weave, 0.68, 0.92)
            tile_h = np.clip(0.36 + 0.34 * drape + 0.10 * weave - 0.16 * hem_stitch, 0.0, 1.0)

        elif role == "white_cord":
            # Crisp warm-white twisted cotton obi cord, pouch strap & tasuki sleeve ribbon!
            twist = 0.5 + 0.5 * np.sin((U * 26.0 + V * 18.0 + 0.8 * soft_n) * math.pi)
            t = np.clip(0.28 + 0.46 * twist + 0.24 * soft_n, 0.0, 1.0)
            tile_col = CORD_DARK * (1.0 - t[..., None]) + CORD_LIGHT * t[..., None]
            tile_ao = np.clip(0.64 + 0.34 * twist, 0.35, 1.0)
            tile_rough = np.clip(0.72 + 0.12 * (1.0 - twist), 0.62, 0.88)
            tile_h = np.clip(0.36 + 0.42 * twist + 0.10 * fine_n, 0.0, 1.0)

        elif role == "lacquer_pouch":
            # Sleek glossy-satin Japanese black urushi lacquer suzuri inkstone case!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Crisp horizontal box-lid seam groove around mid-perimeter
            seam = 1.0 - smoothstep(0.020, 0.045, np.abs(vn - 0.50))
            edge_wear = smoothstep(0.72, 0.96, np.abs(vn - 0.50) * 2.0) * (0.4 + 0.6 * soft_n)
            t = np.clip(0.18 + 0.35 * soft_n + 0.42 * edge_wear - 0.30 * seam, 0.0, 1.0)
            tile_col = LACQUER_DARK * (1.0 - t[..., None]) + LACQUER_EDGE * t[..., None]
            tile_ao = np.clip(0.74 + 0.22 * soft_n - 0.42 * seam, 0.25, 1.0)
            tile_rough = np.clip(0.26 + 0.12 * (1.0 - soft_n) + 0.18 * seam, 0.20, 0.52)
            tile_h = np.clip(0.54 + 0.08 * fine_n - 0.34 * seam, 0.0, 1.0)

        elif role == "bamboo_shaft":
            # Warm pale bleached bamboo calligraphy brush shaft & flared ferrule!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Crisp longitudinal bamboo fibers along V (varying with U)
            fibers = 0.5 + 0.5 * np.sin((U * 54.0 + 1.2 * soft_n) * math.pi)
            t_b = np.clip(0.26 + 0.42 * fibers + 0.28 * soft_n, 0.0, 1.0)
            col = BAMBOO_MID * (1.0 - t_b[..., None]) + BAMBOO_HI * t_b[..., None]

            # Authentic segmented dark bamboo node rings!
            node_mask = np.zeros_like(U)
            node_ridge = np.zeros_like(U)
            node_vs = (0.14, 0.28, 0.42, 0.56, 0.70, 0.85) if name == "brush_shaft" else (0.12, 0.88)
            for nv in node_vs:
                d = np.abs(vn - nv)
                node_mask = np.maximum(node_mask, 1.0 - smoothstep(0.010, 0.022, d))
                node_ridge = np.maximum(node_ridge, 1.0 - smoothstep(0.018, 0.036, np.abs(d - 0.016)))

            col = col * (1.0 - 0.80 * node_mask[..., None]) + BAMBOO_NODE * (0.80 * node_mask[..., None])
            col = np.clip(col + 0.06 * node_ridge[..., None], 0.0, 1.0)

            tile_col = col
            tile_ao = np.clip(0.72 + 0.24 * fibers - 0.44 * node_mask, 0.26, 1.0)
            tile_rough = np.clip(0.46 + 0.14 * (1.0 - fibers) + 0.16 * node_mask, 0.36, 0.72)
            tile_h = np.clip(0.48 + 0.16 * fibers + 0.24 * node_ridge - 0.30 * node_mask, 0.0, 1.0)

        elif role == "brush_bristles":
            # ICONIC GIANT FUDE BRISTLES: Creamy ivory goat-hair upper half dipped in glossy wet sumi-ink tip!
            # rings[0] = top ferrule root (vn = 0.0), rings[-1] = bottom calligraphic tip (vn = 1.0)
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Fine individual hair strands + bundled bristle clumps along U
            hair_fine = 0.5 + 0.5 * np.sin((U * 110.0 + 1.4 * med_n) * math.pi)
            hair_clump = 0.5 + 0.5 * np.sin((U * 26.0 + 1.8 * soft_n) * math.pi)
            hairs = 0.58 * hair_fine + 0.42 * hair_clump

            # Pale creamy-ivory upper bristles
            cream_col = BRISTLE_SHAD * (1.0 - hairs[..., None]) + BRISTLE_CREAM * hairs[..., None]

            # Dramatic feathery jagged sumi-ink dip boundary rising irregularly up individual bristle strands!
            jag = (
                0.11 * np.sin(U * 18.0 * math.pi + 0.7)
                + 0.07 * np.sin(U * 46.0 * math.pi + 1.9)
                + 0.08 * (med_n - 0.5)
                + 0.05 * (hair_fine - 0.5)
            )
            ink_edge = 0.39 + jag
            ink_dip = smoothstep(ink_edge - 0.08, ink_edge + 0.10, vn)
            # Top cap (vn == 1.0 cap at U in [0.56..0.94], V in [0.89..0.98]) is the bottom inked tip -> solid black!
            tip_cap = smoothstep(0.87, 0.90, V)
            ink_dip = np.clip(np.maximum(ink_dip, tip_cap), 0.0, 1.0)

            wet_ink = SUMI_DEEP * (1.0 - 0.34 * hairs[..., None]) + SUMI_SHEEN * (0.34 * hairs[..., None])
            # Darken root slightly right where bristles exit the bamboo ferrule (vn < 0.08)
            root_ao = 1.0 - smoothstep(0.0, 0.12, vn)
            col = cream_col * (1.0 - ink_dip[..., None]) + wet_ink * ink_dip[..., None]
            col = col * (1.0 - 0.22 * root_ao[..., None])

            tile_col = col
            tile_ao = np.clip(0.52 + 0.42 * hairs - 0.25 * root_ao, 0.22, 1.0)
            # Creamy upper bristles are soft matte-satin (0.64), wet ink tip is sleek glossy (0.18)!
            tile_rough = np.clip((0.62 + 0.12 * (1.0 - hairs)) * (1.0 - ink_dip) + (0.18 + 0.12 * (1.0 - hairs)) * ink_dip, 0.14, 0.78)
            tile_h = np.clip(0.28 + 0.52 * hairs + 0.10 * fine_n, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=2.1)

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

    mat = bpy.data.materials.new("M_KuroOneStroke")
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.50), 215.0, 1.8, (1.00, 0.99, 0.96))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 105.0, 2.4, (0.93, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 155.0, 1.6, (0.98, 0.98, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="kuro_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.52, -1.78, 0.68)),
            ("front",      (0.00, -1.92, 0.52)),
            ("side_back",  (1.22,  1.48, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 2,966t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = MAX_M  # exact shelf scale (0.559m)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.24, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.24, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.4, 0.72, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.36, 1.18))
        backwall = bpy.context.active_object
        backwall.scale = (2.4, 0.04, 0.96)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.54))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.4, 0.72, 0.04)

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
        cam.location = (0.0, -1.14, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 1.05)) - cam.location).to_track_quat("-Z", "Y").to_euler()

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
        "material_names": ["M_KuroOneStroke"],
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
