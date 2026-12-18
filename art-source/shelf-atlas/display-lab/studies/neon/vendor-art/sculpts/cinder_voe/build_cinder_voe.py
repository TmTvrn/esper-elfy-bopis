#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Cinder Voe (`cinder_voe`)
Gallery Source #513 · Home: `relay` (`scenery/loop.glb`, max_m: 0.545, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,850 tris vs 4,412 raw -> ~58% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 26 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Gaunt ash-cracked dark-charcoal stilt-walker body (`torso_core`, `neck_tube`, `leg_r`, `leg_l`
    resting flat on blunt stilt pegs at Z = 0.000, `arm_r`, `hand_r`, `arm_l`, `hand_l`)
  - Elongated dark-charcoal skull (`head_skull`) fitted with a pale antique-ivory porcelain mask
    featuring 2 glowing fiery-orange ember eyes and 3 dark vertical chin breather slits
  - Conical woven bamboo/rattan traveler's kasa hat (`kasa_hat`) slung diagonally behind his upper
    back on a twisted hemp neck cord (`hat_cord`)
  - Draped weathered ash-gray tattered linen shroud (`robe_wrap`, `robe_loin`) and 3 wind-swept
    streaming tattered cape pennants (`cape_tail_0..2`) fluttering rearward
  - Chunky forged-iron right wrist shackle (`iron_shackle`) and long-handled chainmail ember-catcher
    net (`net_shaft`, `net_pommel`, `net_hoop`, glowing chainmail `net_pouch`, `ember_bed`)
  - Continuous glowing molten-orange flame spiral (`flame_spiral`) rising out of the ember net,
    coiling around his left arm, and branching into 3 licking fire tongues (`flame_lick_0..2`)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cinder_voe"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cinder_voe.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "cinder_voe"
DISPLAY_NAME = "Cinder Voe"
GALLERY_NUM = 513
CATEGORY = "Relay"
ORIGINAL_RAW_TRIS = 4412
ORIGINAL_DIMS_BLENDER = [0.4976, 0.9231, 1.0000]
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


def make_curved_shield(u_res: int, v_res: int, fn_front, fn_back, smooth: bool = False):
    """Watertight curved plate/cloth ribbon with direct front-to-back quad caps (0 self-crossings!)."""
    n_seg = 2 * u_res
    verts = []
    for iv in range(v_res):
        vf = iv / (v_res - 1)
        for iu in range(u_res):
            verts.append(tuple(float(c) for c in fn_front(iu / (u_res - 1), vf)))
        for iu in range(u_res - 1, -1, -1):
            verts.append(tuple(float(c) for c in fn_back(iu / (u_res - 1), vf)))

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.14, 0.86

    for iv in range(v_res - 1):
        v0 = v_min + (v_max - v_min) * (iv / (v_res - 1))
        v1 = v_min + (v_max - v_min) * ((iv + 1) / (v_res - 1))
        base0, base1 = iv * n_seg, (iv + 1) * n_seg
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

    for iu in range(u_res - 1):
        f0, f1 = iu, iu + 1
        b1, b0 = n_seg - 1 - (iu + 1), n_seg - 1 - iu
        ua = 0.04 + 0.92 * (iu / (u_res - 1))
        ub = 0.04 + 0.92 * ((iu + 1) / (u_res - 1))
        faces.append((f0, b0, b1))
        face_uvs.append(((ua, 0.11), (ua, 0.02), (ub, 0.02)))
        face_smooth.append(False)
        faces.append((f0, b1, f1))
        face_uvs.append(((ua, 0.11), (ub, 0.02), (ub, 0.11)))
        face_smooth.append(False)

    top_base = (v_res - 1) * n_seg
    for iu in range(u_res - 1):
        f0, f1 = top_base + iu, top_base + iu + 1
        b1, b0 = top_base + (n_seg - 1 - (iu + 1)), top_base + (n_seg - 1 - iu)
        ua = 0.04 + 0.92 * (iu / (u_res - 1))
        ub = 0.04 + 0.92 * ((iu + 1) / (u_res - 1))
        faces.append((f0, f1, b1))
        face_uvs.append(((ua, 0.89), (ub, 0.89), (ub, 0.98)))
        face_smooth.append(False)
        faces.append((f0, b1, b0))
        face_uvs.append(((ua, 0.89), (ub, 0.98), (ua, 0.98)))
        face_smooth.append(False)

    return verts, faces, face_uvs, face_smooth


def make_oriented_torus(center: Vector, axis_u: Vector, axis_v: Vector, maj_ru: float, maj_rv: float,
                        min_r: float, n_maj: int = 12, n_min: int = 4, smooth: bool = False):
    """Build a watertight periodic elliptical torus hoop in an arbitrary 3D plane."""
    u = axis_u.normalized()
    v = (axis_v - u * axis_v.dot(u)).normalized()
    w = u.cross(v).normalized()
    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        p_ring = center + u * (maj_ru * ct) + v * (maj_rv * st)
        radial = (u * ct + v * st).normalized()
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            p = p_ring + radial * (min_r * math.cos(ph)) + w * (min_r * math.sin(ph))
            verts.append((p.x, p.y, p.z))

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


# ---------------------------------------------------------------------------
# Cinder Voe 3D Sculpt Assembly (26 Watertight Manifold Shells)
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
    # 1. GAUNT ASH-CRACKED TORSO, CRANE NECK & PORCELAIN-MASKED SKULL
    # =========================================================================
    torso_spec = [
        (0.430, 0.032, 0.056, 0.044),  # narrow pelvis
        (0.510, 0.026, 0.052, 0.042),  # gaunt waist
        (0.605, 0.018, 0.068, 0.050),  # slender ribcage
        (0.688, 0.008, 0.078, 0.052),  # narrow shoulders
        (0.735, -0.002, 0.036, 0.034), # neck base
    ]
    t_rings = []
    for z, yc, rx, ry in torso_spec:
        ring = []
        for s in range(8):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((rx * math.cos(a), yc + ry * math.sin(a), z))
        t_rings.append(ring)
    add_shell("torso_core", "ash_body", make_closed_loft(t_rings, smooth=True))

    # Long slender forward-craning ash neck
    add_shell("neck_tube", "ash_body", build_frame_tube(
        [(0.0, 0.006, 0.710), (0.0, -0.036, 0.768), (0.0, -0.082, 0.816), (0.0, -0.105, 0.848)],
        [(0.034, 0.032), (0.028, 0.028), (0.025, 0.025), (0.032, 0.032)],
        n_seg=6, ref_up=Vector((1.0, 0.0, 0.0)), smooth=True
    ))

    # Sleek elongated dark-charcoal skull with antique-ivory porcelain mask centered at U = 0.50 (-Y)!
    head_spec = [
        (0.790, -0.138, 0.026, 0.034),  # narrow masked chin
        (0.816, -0.132, 0.042, 0.054),  # lower cheek / breather slits
        (0.854, -0.122, 0.052, 0.068),  # glowing ember eyes level
        (0.892, -0.108, 0.052, 0.066),  # brow / rounded cranium
        (0.922, -0.095, 0.036, 0.046),  # upper skull
        (0.938, -0.088, 0.014, 0.018),  # skull crown
    ]
    h_rings = []
    for z, yc, rx, ry in head_spec:
        ring = []
        for s in range(12):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 12
            ring.append((rx * math.cos(a), yc + ry * math.sin(a), z))
        h_rings.append(ring)
    add_shell("head_skull", "ash_mask_head", make_closed_loft(h_rings, smooth=True))

    # =========================================================================
    # 2. SPINDLY STILT-PEG LEGS (Resting Strictly Flat on Z = 0.000!)
    # =========================================================================
    # Right stilt leg (planted slightly back-left)
    leg_r_spec = [
        (0.000, -0.064, 0.062, 0.014, 0.014),  # flat blunt stilt-peg sole on Z = 0.000!
        (0.042, -0.066, 0.060, 0.019, 0.019),  # hoof/peg ankle collar
        (0.215, -0.064, 0.036, 0.022, 0.024),  # spindly knee
        (0.350, -0.052, 0.032, 0.026, 0.028),  # upper thigh
        (0.465, -0.036, 0.032, 0.032, 0.032),  # anchored inside pelvis
    ]
    # Left stilt leg (striding slightly forward-right)
    leg_l_spec = [
        (0.000,  0.068, -0.058, 0.014, 0.014), # flat blunt stilt-peg sole on Z = 0.000!
        (0.042,  0.068, -0.056, 0.019, 0.019), # hoof/peg ankle collar
        (0.215,  0.064, -0.032, 0.022, 0.024), # spindly knee
        (0.350,  0.052,  0.002, 0.026, 0.028), # upper thigh
        (0.465,  0.036,  0.028, 0.032, 0.032), # anchored inside pelvis
    ]
    for lname, lspec in (("leg_r", leg_r_spec), ("leg_l", leg_l_spec)):
        l_rings = []
        for z, xc, yc, rx, ry in lspec:
            ring = []
            for s in range(6):
                a = 2.0 * math.pi * s / 6
                ring.append((xc + rx * math.cos(a), yc + ry * math.sin(a), z))
            l_rings.append(ring)
        add_shell(lname, "ash_body", make_closed_loft(l_rings, smooth=True))

    # =========================================================================
    # 3. DRAPED TATTERED ASH-GRAY LINEN SHROUD, LOIN DRAPE & 3 CAPE PENNANTS
    # =========================================================================
    robe_spec = [
        (0.410, 0.028, 0.074, 0.058),
        (0.485, 0.025, 0.062, 0.050),
        (0.568, 0.020, 0.078, 0.060),
        (0.648, 0.014, 0.098, 0.068),
        (0.715, 0.012, 0.074, 0.056),
    ]
    rb_rings = []
    for z, yc, rx, ry in robe_spec:
        ring = []
        for s in range(8):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((rx * math.cos(a), yc + ry * math.sin(a), z))
        rb_rings.append(ring)
    add_shell("robe_wrap", "tattered_linen", make_closed_loft(rb_rings, smooth=True))

    # Hanging front/center tattered loin-drape falling between stilt legs!
    def loin_front(u, v):
        # u in 0..1 across width, v in 0..1 from pointed bottom tip (Z=0.14) up to waist (Z=0.47)
        su = (u - 0.5) * 2.0
        w = 0.012 + 0.058 * (v ** 0.72)
        x = su * w
        y = -0.048 + 0.045 * (1.0 - v) + 0.012 * (su * su)
        z = 0.145 + 0.325 * v + 0.022 * abs(su) * (1.0 - v)
        return (x, y, z)

    def loin_back(u, v):
        fx, fy, fz = loin_front(u, v)
        return (fx * 0.90, fy + 0.018, fz)

    add_shell("robe_loin", "tattered_linen", make_curved_shield(4, 4, loin_front, loin_back, smooth=False))

    # 3 Wind-swept streaming tattered cape pennants fluttering backward toward +Y!
    cape_specs = [
        # (name, z_root, z_tip, y_tip, x_off, width_root)
        ("cape_tail_0", 0.635, 0.555, 0.435, -0.028, 0.062),  # upper long wind pennant
        ("cape_tail_1", 0.575, 0.455, 0.455,  0.008, 0.068),  # longest mid wind pennant
        ("cape_tail_2", 0.510, 0.350, 0.385, -0.018, 0.055),  # lower tattered pennant
    ]
    for cname, zr, zt, yt, xoff, wr in cape_specs:
        def c_front(u, v, zr=zr, zt=zt, yt=yt, xoff=xoff, wr=wr):
            # v=0 anchored firmly inside robe_wrap (+Y back), v=1 fluttering tattered rear tip!
            su = (u - 0.5) * 2.0
            half_h = wr * (1.0 - 0.80 * (v ** 1.25))
            y = 0.048 + (yt - 0.048) * v
            wave_x = xoff + 0.034 * math.sin(v * math.pi * 1.4) * (0.4 + 0.6 * v)
            z = zr + (zt - zr) * v + su * half_h + 0.016 * math.sin(v * math.pi * 2.0)
            return (wave_x - 0.010, y, z)

        def c_back(u, v, c_front=c_front):
            fx, fy, fz = c_front(u, v)
            return (fx + 0.020, fy, fz)

        add_shell(cname, "tattered_linen", make_curved_shield(3, 5, c_front, c_back, smooth=False))

    # =========================================================================
    # 4. CONICAL WOVEN BAMBOO TRAVELER'S HAT (KASA) & HEMP NECK CORD
    # =========================================================================
    # Tilted shallow conical hat slung on upper back (-X/+Y)!
    hat_c = Vector((-0.028, 0.148, 0.775))
    hat_n = Vector((-0.24, 0.78, 0.58)).normalized()  # outward cone apex direction
    hat_u = (Vector((1.0, 0.0, 0.0)) - hat_n * hat_n.x).normalized()
    hat_v = hat_n.cross(hat_u).normalized()

    # Watertight hollow-cone profile: underside (0->1->2) -> rim (2->3) -> topside (3->4->5)!
    kasa_prof = [
        (0.016, 0.036),  # inner peak
        (0.112, 0.010),  # inner mid slope
        (0.184, -0.012), # bottom rim edge
        (0.184,  0.004), # top rim edge
        (0.108,  0.032), # outer mid slope
        (0.016,  0.064), # outer crown peak
    ]
    k_rings = []
    for r, h in kasa_prof:
        ring = []
        for s in range(14):
            a = 2.0 * math.pi * s / 14
            p = hat_c + hat_n * h + hat_u * (r * math.cos(a)) + hat_v * (r * math.sin(a))
            ring.append((p.x, p.y, p.z))
        k_rings.append(ring)
    add_shell("kasa_hat", "woven_bamboo", make_closed_loft(k_rings, smooth=False))

    # Twisted hemp cord looping from kasa_hat around his neck/chest!
    cord_pts = [
        (-0.028,  0.148, 0.775),  # anchored inside kasa_hat center
        (-0.068,  0.052, 0.742),
        (-0.048, -0.034, 0.708),
        ( 0.000, -0.056, 0.692),  # hangs across front collar
        ( 0.048, -0.034, 0.708),
        ( 0.062,  0.052, 0.742),
        ( 0.008,  0.142, 0.775),  # returns into kasa_hat
    ]
    add_shell("hat_cord", "woven_bamboo", build_frame_tube(
        cord_pts, [(0.009, 0.009)] * len(cord_pts), n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # =========================================================================
    # 5. GAUNT ARMS, HEAVY FORGED-IRON WRIST SHACKLE & HANDS
    # =========================================================================
    # Right arm (-X): long spindly arm reaching down to hold the ember-net shaft!
    arm_r_pts = [
        (-0.072,  0.010, 0.682),  # shoulder root inside torso/robe
        (-0.122,  0.012, 0.560),  # upper arm
        (-0.136,  0.006, 0.440),  # elbow
        (-0.138, -0.008, 0.335),  # wrist inside iron shackle
        (-0.134, -0.020, 0.275),  # enters right hand
    ]
    add_shell("arm_r", "ash_body", build_frame_tube(
        arm_r_pts, [(0.024, 0.022), (0.020, 0.019), (0.018, 0.018), (0.017, 0.017), (0.016, 0.016)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Chunky forged dark-iron wrist shackle on right forearm!
    add_shell("iron_shackle", "forged_iron", build_frame_tube(
        [(-0.138, -0.003, 0.368), (-0.138, -0.009, 0.334), (-0.136, -0.015, 0.298)],
        [(0.036, 0.036), (0.038, 0.038), (0.035, 0.035)],
        n_seg=8, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Elongated gaunt right hand clamping onto net shaft
    add_shell("hand_r", "ash_body", build_frame_tube(
        [(-0.134, -0.018, 0.286), (-0.132, -0.026, 0.256), (-0.126, -0.036, 0.228)],
        [(0.020, 0.018), (0.026, 0.022), (0.018, 0.015)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # Left arm (+X): reaching forward (-Y) & bending down onto the iron net rim!
    arm_l_pts = [
        (0.072,  0.010, 0.682),   # shoulder root
        (0.112, -0.075, 0.648),   # bicep reaching forward
        (0.132, -0.168, 0.608),   # sharp gaunt elbow
        (0.128, -0.258, 0.495),   # forearm descending toward net
        (0.112, -0.335, 0.382),   # wrist meeting net hoop!
    ]
    add_shell("arm_l", "ash_body", build_frame_tube(
        arm_l_pts, [(0.024, 0.022), (0.020, 0.019), (0.019, 0.019), (0.018, 0.017), (0.016, 0.016)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Gaunt left hand gripping the top of the iron net hoop!
    add_shell("hand_l", "ash_body", build_frame_tube(
        [(0.112, -0.330, 0.392), (0.106, -0.348, 0.364), (0.098, -0.362, 0.338)],
        [(0.020, 0.018), (0.025, 0.021), (0.018, 0.015)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # =========================================================================
    # 6. FORGED-IRON CHAINMAIL EMBER-CATCHER NET (Shaft + Hoop + Glowing Pouch!)
    # =========================================================================
    # Slender dark-iron shaft passing through hand_r forward into net_hoop!
    shaft_p0 = Vector((-0.158,  0.048, 0.220))
    shaft_p1 = Vector(( 0.018, -0.268, 0.312))
    shaft_pts = [shaft_p0.lerp(shaft_p1, t) for t in (0.0, 0.35, 0.70, 1.0)]
    add_shell("net_shaft", "forged_iron", build_frame_tube(
        shaft_pts, [(0.011, 0.011)] * 4, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Forged-iron spherical pommel finial at rear end of net_shaft
    pom_d = (shaft_p0 - shaft_p1).normalized()
    add_shell("net_pommel", "forged_iron", build_frame_tube(
        [shaft_p0 - pom_d * 0.010, shaft_p0 + pom_d * 0.008, shaft_p0 + pom_d * 0.024],
        [(0.014, 0.014), (0.021, 0.021), (0.010, 0.010)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # Oval forged-iron hoop rim held by hand_l and welded to net_shaft!
    hoop_c = Vector((0.068, -0.355, 0.335))
    hoop_u = Vector((0.96, -0.22, 0.16)).normalized()
    hoop_v = Vector((0.18, 0.94, 0.28)).normalized()
    hoop_v = (hoop_v - hoop_u * hoop_v.dot(hoop_u)).normalized()
    hoop_w = hoop_u.cross(hoop_v).normalized()
    if hoop_w.z < 0:
        hoop_w = -hoop_w
    add_shell("net_hoop", "forged_iron", make_oriented_torus(
        hoop_c, hoop_u, hoop_v, maj_ru=0.098, maj_rv=0.122, min_r=0.013, n_maj=12, n_min=4, smooth=False
    ))

    # Sagging woven-chainmail pouch sweeping gracefully back-downward from tilted hoop rim!
    pouch_frames = [
        # (center_vec, rx, ry) from rounded trailing ember belly up to tilted hoop rim
        (hoop_c + Vector((-0.032,  0.032, -0.188)), 0.032, 0.038),
        (hoop_c + Vector((-0.022,  0.022, -0.152)), 0.074, 0.088),
        (hoop_c + Vector((-0.010,  0.008, -0.085)), 0.096, 0.116),
        (hoop_c - hoop_w * 0.004,                   0.094, 0.116),
    ]
    p_rings = []
    for idx_r, (pc, rx, ry) in enumerate(pouch_frames):
        # Gradually align cross-section to tilted hoop plane toward top rim!
        t_al = idx_r / (len(pouch_frames) - 1)
        ru = (Vector((1.0, 0.0, 0.0)).lerp(hoop_u, t_al)).normalized()
        rv = (Vector((0.0, 1.0, 0.0)).lerp(hoop_v, t_al))
        rv = (rv - ru * rv.dot(ru)).normalized()
        ring = []
        for s in range(12):
            a = 2.0 * math.pi * s / 12
            p = pc + ru * (rx * math.cos(a)) + rv * (ry * math.sin(a))
            ring.append((p.x, p.y, p.z))
        p_rings.append(ring)
    add_shell("net_pouch", "chainmail_net", make_closed_loft(p_rings, smooth=True))

    # Glowing dark-charred coal & molten ember bed nestled INSIDE net_pouch (not capping the rim!)
    eb_rings = []
    for z, xc, yc, rx, ry in [
        (0.205, 0.050, -0.338, 0.048, 0.056),
        (0.258, 0.058, -0.348, 0.072, 0.086),
        (0.304, 0.064, -0.354, 0.064, 0.076),
        (0.326, 0.066, -0.356, 0.026, 0.032),
    ]:
        ring = []
        for s in range(8):
            a = 2.0 * math.pi * s / 8
            ring.append((xc + rx * math.cos(a), yc + ry * math.sin(a), z))
        eb_rings.append(ring)
    add_shell("ember_bed", "ember_coals", make_closed_loft(eb_rings, smooth=True))

    # =========================================================================
    # 7. CONTINUOUS SPIRALLING FLAME RIBBON & 3 BRANCHING FIRE TONGUES!
    # =========================================================================
    # Smoothly rises out of ember_bed, coils organically around arm_l forearm/elbow, and sweeps to Z=1.00!
    spiral_pts = [
        (0.066, -0.356, 0.295),  # rooted deep inside ember_bed
        (0.086, -0.382, 0.340),  # sweeps up from inner net
        (0.124, -0.388, 0.388),  # curves outside wrist/hand_l
        (0.156, -0.352, 0.432),  # smooth helix around outer forearm
        (0.158, -0.292, 0.472),  # sweeps behind forearm
        (0.120, -0.252, 0.506),  # wraps inner side of forearm (touches arm_l!)
        (0.106, -0.218, 0.548),  # curls around front of elbow
        (0.142, -0.185, 0.588),  # spirals over elbow crest
        (0.152, -0.162, 0.630),  # wraps outer bicep/elbow (touches arm_l!)
        (0.122, -0.178, 0.675),  # lifts gracefully into rising fire plume
        (0.104, -0.205, 0.728),  # smooth rising S-wave
        (0.116, -0.228, 0.785),  # sweeping bright flame curve
        (0.126, -0.232, 0.845),  # graceful upper arc
        (0.112, -0.214, 0.905),  # curving back toward apex
        (0.094, -0.188, 0.960),  # tapering upper flame curl
        (0.078, -0.168, 1.008),  # glowing pointed flame tip (normalizes to Z = 1.0!)
    ]
    spiral_rads = [
        (0.022, 0.018), (0.020, 0.015), (0.018, 0.013), (0.017, 0.012),
        (0.016, 0.011), (0.017, 0.012), (0.018, 0.012), (0.020, 0.013),
        (0.022, 0.014), (0.023, 0.014), (0.023, 0.013), (0.021, 0.012),
        (0.018, 0.011), (0.014, 0.009), (0.009, 0.007), (0.003, 0.003),
    ]
    add_shell("flame_spiral", "flame_fire", build_frame_tube(
        spiral_pts, spiral_rads, n_seg=5, ref_up=Vector((1.0, 0.0, 0.0)), smooth=True
    ))

    # 3 sculpted fiery flame licks branching gracefully off `flame_spiral` (100% connected, 0 floaters!)
    lick_paths = [
        # Branch 0: curls gracefully forward-up from upper plume
        ([(0.116, -0.228, 0.785), (0.136, -0.268, 0.822), (0.142, -0.306, 0.865),
          (0.124, -0.332, 0.906), (0.096, -0.340, 0.938)],
         [(0.016, 0.011), (0.015, 0.010), (0.012, 0.008), (0.008, 0.006), (0.003, 0.003)]),
        # Branch 1: curls up-back near head/crown like cinder_voe.jpg
        ([(0.122, -0.230, 0.840), (0.098, -0.252, 0.886), (0.072, -0.250, 0.936),
          (0.052, -0.226, 0.980), (0.032, -0.194, 1.014)],
         [(0.015, 0.010), (0.014, 0.009), (0.011, 0.008), (0.007, 0.005), (0.003, 0.003)]),
        # Branch 2: lower dynamic flame tongue sweeping forward-up from elbow wrap
        ([(0.148, -0.168, 0.625), (0.172, -0.205, 0.668), (0.188, -0.252, 0.712),
          (0.186, -0.292, 0.752), (0.168, -0.320, 0.784)],
         [(0.016, 0.011), (0.015, 0.010), (0.012, 0.008), (0.008, 0.006), (0.003, 0.003)]),
    ]
    for li, (lpts, lrads) in enumerate(lick_paths):
        add_shell(f"flame_lick_{li}", "flame_fire", build_frame_tube(
            lpts, lrads, n_seg=5, ref_up=Vector((1.0, 0.0, 0.0)), smooth=True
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

    # Row 1: Primary Hero Focal Shells — Porcelain Mask Skull, Woven Bamboo Kasa Hat, Glowing Chainmail Net!
    layout["head_skull"] = (0.012, 0.650, 0.330, 0.988)
    layout["kasa_hat"]   = (0.346, 0.650, 0.670, 0.988)
    layout["net_pouch"]  = (0.686, 0.650, 0.988, 0.988)

    # Row 2: Draped Tattered Linen Robes, Streaming Cape Pennants & Flame Spiral (6 tiles, V = 0.380..0.634)
    place_row([
        "robe_wrap", "robe_loin", "cape_tail_0", "cape_tail_1", "cape_tail_2", "flame_spiral"
    ], 0.380, 0.634, gap_u=0.016)

    # Row 3: Gaunt Charcoal Torso, Stilt Legs, Arms, Net Hoop & Ember Bed (7 tiles, V = 0.175..0.364)
    place_row([
        "torso_core", "leg_r", "leg_l", "arm_r", "arm_l", "net_hoop", "ember_bed"
    ], 0.175, 0.364, gap_u=0.016)

    # Row 4: Neck, Cord, Shackle, Hands, Net Shaft/Pommel & Flame Licks (10 tiles, V = 0.012..0.159)
    place_row([
        "neck_tube", "hat_cord", "iron_shackle", "hand_r", "hand_l",
        "net_shaft", "net_pommel", "flame_lick_0", "flame_lick_1", "flame_lick_2"
    ], 0.012, 0.159, gap_u=0.015)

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
    Paint 4x1024x1024 ash-cracked dark-charcoal ceramic limbs, pale ivory porcelain mask with glowing
    fiery-orange eyes & 3 vertical breather slits, radial woven bamboo kasa hat, weathered ash-gray
    linen robes, hammered dark-iron hardware, glowing ember-filled chainmail net, and blazing fire ribbons!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.28, 0.25, 0.24), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.65, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    ASH_DARK      = np.array([0.135, 0.115, 0.125], dtype=np.float32)  # Burnt dark charcoal-plum body
    ASH_MID       = np.array([0.275, 0.230, 0.235], dtype=np.float32)  # Dusty ash-charcoal ceramic surface
    ASH_VEIN      = np.array([0.520, 0.460, 0.420], dtype=np.float32)  # Pale kiln-crackle ash veins
    MASK_IVORY    = np.array([0.875, 0.835, 0.745], dtype=np.float32)  # Antique cracked ivory porcelain mask!
    MASK_SHADE    = np.array([0.625, 0.560, 0.485], dtype=np.float32)  # Soft aged mask edge shading
    SLIT_DARK     = np.array([0.050, 0.035, 0.035], dtype=np.float32)  # Deep eye sockets & 3 chin breather slits
    BAMBOO_DARK   = np.array([0.320, 0.280, 0.225], dtype=np.float32)  # Weathered rattan recess
    BAMBOO_LIGHT  = np.array([0.650, 0.595, 0.495], dtype=np.float32)  # Sun-bleached woven bamboo ribs
    LINEN_DARK    = np.array([0.285, 0.270, 0.255], dtype=np.float32)  # Soot-stained ash-gray burlap fold
    LINEN_LIGHT   = np.array([0.615, 0.590, 0.550], dtype=np.float32)  # Weathered pale ash-gray shroud cloth
    IRON_DARK     = np.array([0.145, 0.135, 0.140], dtype=np.float32)  # Forged soot-black iron
    IRON_EDGE     = np.array([0.415, 0.390, 0.375], dtype=np.float32)  # Burnished forged iron sheen
    FIRE_RED      = np.array([0.940, 0.140, 0.012], dtype=np.float32)  # Deep blazing ember-red-orange
    FIRE_ORANGE   = np.array([1.000, 0.400, 0.024], dtype=np.float32)  # Vivid molten relay orange
    FIRE_YELLOW   = np.array([1.000, 0.780, 0.160], dtype=np.float32)  # Hot golden-amber flame core!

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

        seed = 4100 + idx * 31
        wrap = role in ("ash_body", "ash_mask_head", "woven_bamboo", "chainmail_net", "ember_coals", "flame_fire", "forged_iron")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        grain_n = fbm_2d(U, V, 18.0, 18.0, 2, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 32.0, 32.0, 2, seed + 29, wrap_u=wrap)

        # Shared cracked charcoal-ash skin base
        cr_n = fbm_2d(U, V, 10.0, 10.0, 3, seed + 43, wrap_u=wrap)
        ash_cracks = 1.0 - smoothstep(0.012, 0.036, np.abs(cr_n - 0.50))
        t_ash = np.clip(0.25 + 0.50 * soft_n + 0.25 * grain_n, 0.0, 1.0)
        ash_base = ASH_DARK * (1.0 - t_ash[..., None]) + ASH_MID * t_ash[..., None]
        ash_base = ash_base * (1.0 - 0.45 * ash_cracks[..., None]) + ASH_VEIN * (0.45 * ash_cracks[..., None])

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.65, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "ash_body":
            tile_col = ash_base
            tile_ao = np.clip(0.55 + 0.40 * soft_n - 0.18 * ash_cracks, 0.25, 1.0)
            tile_rough = np.clip(0.56 + 0.24 * (1.0 - grain_n), 0.38, 0.86)
            tile_h = np.clip(0.50 + 0.16 * grain_n - 0.24 * ash_cracks, 0.0, 1.0)

        elif role == "ash_mask_head":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86]!
            fx = (U - 0.50) / 0.182  # -1..+1 across porcelain mask width (clear in 3/4 & front!)
            fz = (V - 0.46) / 0.32   # -1..+1 across mask height (shifted slightly down toward chin)
            # Sleek tapered oval mask shape (wider at forehead/eyes, tapering cleanly at chin)
            w_mod = 0.86 + 0.22 * np.clip(fz, -1.0, 1.0)
            d_mask = np.sqrt((fx / w_mod) ** 2 + (fz / 0.96) ** 2)
            in_mask = 1.0 - smoothstep(0.88, 0.98, d_mask)
            mask_rim = (1.0 - smoothstep(0.03, 0.08, np.abs(d_mask - 0.92)))

            # Aged antique ivory porcelain mask base with subtle shading & delicate crackle
            t_m = np.clip(0.44 + 0.38 * (1.0 - np.clip(d_mask, 0.0, 1.0)) + 0.18 * soft_n, 0.0, 1.0)
            mask_c = MASK_SHADE * (1.0 - t_m[..., None]) + MASK_IVORY * t_m[..., None]
            mask_c = mask_c * (1.0 - 0.20 * ash_cracks[..., None]) + MASK_SHADE * (0.20 * ash_cracks[..., None])

            # 2 round dark eye sockets (`fx = +-0.35, fz = +0.05`) with GLOWING FIERY-ORANGE EMBER EYES!
            sock = np.zeros_like(U)
            eye_glow = np.zeros_like(U)
            eye_core = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                de = np.sqrt(((fx - sgn * 0.35) / 0.23) ** 2 + ((fz - 0.05) / 0.23) ** 2)
                sock = np.maximum(sock, 1.0 - smoothstep(0.76, 1.06, de))
                eye_glow = np.maximum(eye_glow, 1.0 - smoothstep(0.30, 0.80, de))
                eye_core = np.maximum(eye_core, 1.0 - smoothstep(0.08, 0.42, de))

            # 3 crisp dark vertical chin breather slits (`fx = -0.21, 0.0, +0.21; fz in -0.70..-0.36`)!
            slits = np.zeros_like(U)
            for sx in (-0.21, 0.0, +0.21):
                s_h = 0.16 if abs(sx) < 0.05 else 0.13
                sl = (1.0 - smoothstep(0.045, 0.075, np.abs(fx - sx))) * (1.0 - smoothstep(s_h - 0.03, s_h + 0.03, np.abs(fz + 0.54)))
                slits = np.maximum(slits, sl)

            fire_eye_c = FIRE_ORANGE * (1.0 - eye_core[..., None]) + FIRE_YELLOW * eye_core[..., None]
            mask_c = mask_c * (1.0 - 0.94 * sock[..., None]) + SLIT_DARK * (0.94 * sock[..., None])
            mask_c = mask_c * (1.0 - 0.94 * slits[..., None]) + SLIT_DARK * (0.94 * slits[..., None])
            mask_c = mask_c * (1.0 - eye_glow[..., None]) + fire_eye_c * eye_glow[..., None]

            tile_col = ash_base * (1.0 - in_mask[..., None]) + mask_c * in_mask[..., None]
            tile_col = tile_col * (1.0 - 0.45 * mask_rim[..., None]) + SLIT_DARK * (0.45 * mask_rim[..., None])
            tile_em = fire_eye_c * (eye_glow[..., None] * in_mask[..., None] * 1.10)
            tile_ao = np.clip(0.62 + 0.34 * soft_n - 0.50 * (sock + slits) * in_mask + 0.35 * eye_glow, 0.14, 1.0)
            tile_rough = np.clip(0.62 * (1.0 - in_mask) + 0.42 * in_mask - 0.25 * eye_glow, 0.16, 0.85)
            tile_h = np.clip(0.46 + 0.16 * in_mask - 0.35 * (sock + slits) * in_mask - 0.18 * ash_cracks, 0.0, 1.0)

        elif role == "woven_bamboo":
            # Authentic radial bamboo spokes + concentric woven rattan rings on the conical kasa hat!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            rad_ribs = 0.5 + 0.5 * np.sin(U * 32.0 * 2.0 * math.pi)
            conc_weave = 0.5 + 0.5 * np.sin(vn * 24.0 * 2.0 * math.pi + rad_ribs * 1.6)
            t_b = np.clip(0.20 + 0.38 * rad_ribs + 0.28 * conc_weave + 0.16 * soft_n, 0.0, 1.0)
            tile_col = BAMBOO_DARK * (1.0 - t_b[..., None]) + BAMBOO_LIGHT * t_b[..., None]
            # Dark woven rim binding band right at the outer brim (`vn ~ 0.45..0.55`)!
            brim_m = 1.0 - smoothstep(0.03, 0.07, np.abs(vn - 0.50))
            tile_col = tile_col * (1.0 - 0.45 * brim_m[..., None]) + BAMBOO_DARK * (0.45 * brim_m[..., None])
            tile_ao = np.clip(0.50 + 0.46 * (0.5 * rad_ribs + 0.5 * conc_weave), 0.24, 1.0)
            tile_rough = np.clip(0.70 + 0.18 * (1.0 - conc_weave), 0.52, 0.92)
            tile_h = np.clip(0.32 + 0.34 * rad_ribs + 0.28 * conc_weave, 0.0, 1.0)

        elif role == "tattered_linen":
            # Organic soot-weathered ash-gray linen shroud (broad diagonal chest wraps, lengthwise wind folds on tails!)
            cloth_n = fbm_2d(U, V, 5.0, 5.0, 3, seed + 71, wrap_u=(name == "robe_wrap"))
            burlap = 0.5 + 0.5 * np.sin(U * 56.0 * math.pi) * np.sin(V * 56.0 * math.pi)
            if name == "robe_wrap":
                # Broad organic diagonal shawl folds wrapping across torso/shoulders
                f1 = 0.5 + 0.5 * np.sin((U * 1.0 + V * 2.8 + 0.55 * cloth_n) * 2.0 * math.pi)
                f2 = 0.5 + 0.5 * np.sin((U * 2.0 - V * 1.6 + 0.70 * soft_n) * 2.0 * math.pi)
                fold = 0.62 * f1 + 0.38 * f2
            else:
                # Lengthwise wind-streaming cloth creases running ALONG V (no horizontal zebra stripes!)
                f1 = 0.5 + 0.5 * np.sin((U * 4.5 + 0.45 * V + 0.65 * cloth_n) * 2.0 * math.pi)
                f2 = 0.5 + 0.5 * np.sin((U * 9.0 - 0.30 * V + 0.40 * grain_n) * 2.0 * math.pi)
                fold = 0.70 * f1 + 0.30 * f2
            t_l = np.clip(0.28 + 0.34 * fold + 0.28 * cloth_n + 0.10 * burlap, 0.0, 1.0)
            tile_col = LINEN_DARK * (1.0 - t_l[..., None]) + LINEN_LIGHT * t_l[..., None]
            # Subtle soot-charred darkening near tattered bottom/rear hem!
            soot = smoothstep(0.62, 0.94, V) if "cape" in name else (1.0 - smoothstep(0.14, 0.36, V))
            tile_col = tile_col * (1.0 - 0.38 * soot[..., None]) + ASH_DARK * (0.38 * soot[..., None])
            tile_ao = np.clip(0.54 + 0.34 * fold + 0.12 * cloth_n, 0.28, 1.0)
            tile_rough = np.clip(0.76 + 0.16 * (1.0 - burlap), 0.62, 0.94)
            tile_h = np.clip(0.36 + 0.32 * fold + 0.16 * cloth_n + 0.14 * burlap, 0.0, 1.0)

        elif role == "forged_iron":
            # Hammered soot-dark forged iron wrist shackle, net pole & oval basket hoop!
            t_i = np.clip(0.22 + 0.52 * soft_n + 0.24 * fine_n, 0.0, 1.0)
            tile_col = IRON_DARK * (1.0 - t_i[..., None]) + IRON_EDGE * t_i[..., None]
            tile_ao = np.clip(0.58 + 0.38 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.36 + 0.28 * (1.0 - soft_n), 0.22, 0.68)
            tile_metal = np.clip(0.84 - 0.16 * (1.0 - soft_n), 0.62, 0.92)
            tile_h = np.clip(0.46 + 0.24 * grain_n + 0.12 * fine_n, 0.0, 1.0)

        elif role == "chainmail_net":
            # Woven dark-iron chainmail basket glowing INCANDESCENT MOLTEN-ORANGE from the hot embers inside!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Bold diamond chainmail link lattice readable from 2m shelf distance!
            d1 = np.abs(np.sin((U * 20.0 + vn * 11.0) * math.pi))
            d2 = np.abs(np.sin((U * 20.0 - vn * 11.0) * math.pi))
            wire = np.clip(np.maximum(1.0 - smoothstep(0.18, 0.36, d1), 1.0 - smoothstep(0.18, 0.36, d2)), 0.0, 1.0)
            gap = 1.0 - wire

            # Organic molten ember glow strongest in lower-mid pouch belly (modulated by noise, dark smoky top!)
            belly_grad = 1.0 - smoothstep(0.08, 0.72, vn + 0.16 * (soft_n - 0.5))
            ember_zone = np.clip(belly_grad * (0.55 + 0.55 * grain_n), 0.0, 1.0)
            # Also light up the bottom cap disk (`V < 0.12`) so underside of pouch glows warmly!
            ember_zone = np.maximum(ember_zone, (1.0 - smoothstep(0.10, 0.13, V)) * 0.85)
            # Keep top cap (`V > 0.88`) dark smoky interior recess!
            top_cap = smoothstep(0.87, 0.90, V)
            ember_zone = ember_zone * (1.0 - 0.85 * top_cap)
            glow_m = gap * ember_zone

            iron_c = IRON_DARK * (1.0 - 0.68 * soft_n[..., None]) + IRON_EDGE * (0.68 * soft_n[..., None])
            # Subtle warm ember rim reflection on lower iron wire links
            iron_c = iron_c * (1.0 - 0.22 * ember_zone[..., None]) + FIRE_RED * (0.22 * ember_zone[..., None])
            hot_t = smoothstep(0.32, 0.90, ember_zone * (0.55 + 0.55 * grain_n))
            c_mid = FIRE_RED * (1.0 - hot_t[..., None]) + FIRE_ORANGE * hot_t[..., None]
            hot2 = smoothstep(0.72, 0.98, ember_zone * grain_n * 1.4)
            ember_c = c_mid * (1.0 - hot2[..., None]) + FIRE_YELLOW * hot2[..., None]

            tile_col = iron_c * wire[..., None] + (ASH_DARK * (1.0 - ember_zone[..., None]) + ember_c * ember_zone[..., None]) * gap[..., None]
            tile_em = ember_c * (glow_m[..., None] * 0.95)
            tile_ao = np.clip(0.45 + 0.50 * wire + 0.35 * glow_m, 0.22, 1.0)
            tile_rough = np.clip(0.34 * wire + 0.58 * gap - 0.22 * glow_m, 0.16, 0.82)
            tile_metal = np.clip(0.86 * wire, 0.0, 0.92)
            tile_h = np.clip(0.28 + 0.56 * wire + 0.10 * fine_n, 0.0, 1.0)

        elif role == "ember_coals":
            # Dark charred cinders & incandescent red-orange molten fissures nestled deep inside the net!
            coal_n = fbm_2d(U, V, 10.0, 10.0, 3, seed + 83, wrap_u=True)
            fissure = 1.0 - smoothstep(0.06, 0.30, np.abs(coal_n - 0.50))
            hot_patch = smoothstep(0.48, 0.82, soft_n * 0.65 + fissure * 0.55)
            coal_dark = ASH_DARK * (0.65 + 0.35 * grain_n[..., None])
            ember_c = FIRE_RED * (1.0 - hot_patch[..., None]) + FIRE_ORANGE * hot_patch[..., None]
            core_hot = smoothstep(0.74, 0.96, hot_patch)
            ember_c = ember_c * (1.0 - core_hot[..., None]) + FIRE_YELLOW * core_hot[..., None]
            glow = np.clip(0.32 + 0.68 * fissure * 0.85 + 0.35 * hot_patch, 0.0, 1.0)
            tile_col = coal_dark * (1.0 - glow[..., None]) + ember_c * glow[..., None]
            tile_em = ember_c * (glow[..., None] * 0.82)
            tile_ao = np.clip(0.40 + 0.60 * glow, 0.20, 1.0)
            tile_rough = np.clip(0.78 - 0.45 * glow, 0.25, 0.88)
            tile_h = np.clip(0.30 + 0.52 * coal_n, 0.0, 1.0)

        elif role == "flame_fire":
            # Rich vivid molten red-orange & golden-amber sculptural fire ribbon (saturated under PBR Neutral!)
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            streak = 0.5 + 0.5 * np.sin((U * 3.0 + vn * 4.0 + 1.3 * soft_n) * 2.0 * math.pi)
            # Deeper fiery red-orange edges & tips, hot golden-orange core along center/base!
            core_t = np.clip(0.18 + 0.52 * streak + 0.28 * (1.0 - vn), 0.0, 1.0)
            c1 = FIRE_RED * (1.0 - core_t[..., None]) + FIRE_ORANGE * core_t[..., None]
            hot = smoothstep(0.68, 0.96, core_t)
            fire_c = c1 * (1.0 - hot[..., None]) + FIRE_YELLOW * hot[..., None]
            tile_col = fire_c
            # Keep emissive richly orange-red without clipping all 3 RGB channels to white!
            em_gain = (0.72 + 0.26 * core_t)[..., None]
            tile_em = np.clip(fire_c * em_gain, 0.0, 1.0)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.28, dtype=np.float32)
            tile_h = np.clip(0.42 + 0.38 * streak, 0.0, 1.0)

        albedo[ry0:ry1, x0:x1] = np.clip(tile_col, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 0] = np.clip(tile_ao, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 1] = np.clip(tile_rough, 0.05, 1.0)
        orm[ry0:ry1, x0:x1, 2] = np.clip(tile_metal, 0.0, 1.0)
        height[ry0:ry1, x0:x1] = np.clip(tile_h, 0.0, 1.0)
        emissive[ry0:ry1, x0:x1] = np.clip(tile_em, 0.0, 1.0)
        mask[ry0:ry1, x0:x1] = True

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

    mat = bpy.data.materials.new("M_CinderVoe")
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
    bsdf.inputs["Emission Strength"].default_value = 1.6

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
    with tempfile.TemporaryDirectory(prefix="cinder_voe_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-1.55, -1.25, 0.72)),
            ("front",      (0.00,  -2.05, 0.54)),
            ("side_back",  (1.45,   1.35, 0.68)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 4,412t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = 0.545  # max_m from catalog!
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.34, 0.0, 0.72)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.34, 0.0, 0.72)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.70))
        shelf = bpy.context.active_object
        shelf.scale = (2.6, 0.90, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.44, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.6, 0.04, 1.0)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.50))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.6, 0.90, 0.04)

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
        cam.location = (0.0, -1.62, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.98)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (cinder_voe.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(195, 86, 32))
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
        "home": "relay",
        "source_pack": "scenery/loop.glb",
        "max_m": 0.545,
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
        "material_names": ["M_CinderVoe"],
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
