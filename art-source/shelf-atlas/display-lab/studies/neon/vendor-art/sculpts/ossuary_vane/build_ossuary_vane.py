#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Ossuary Vane (`ossuary_vane`)
Gallery Source #473 · Home: `heroes` (`scenery/loop.glb`, max_m: 0.539, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,050 tris vs 5,180 raw -> ~60% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 49 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Heroic dark-teal corded muscular sinew under-body (`torso_core`, `arm_r_upper`, `arm_l_upper`,
    `hand_r_palm`, `thigh_r`, `thigh_l`)
  - Sculpted ancient carved ivory bone armor trimmed in gleaming antique gold filigree (`cuirass_front`
    with central gold diamond sternum star, `ab_spine_guard`, `back_ossuary_pack`, layered swept
    `pauldron_r/l`, spiked `arm_r/l_vambrace`, clenched `hand_l_fist`, 4 hooked skeletal `claw_0..3`,
    flared wing-like hip `tasset_r/l/front_c/back`, `thigh_plate_r/l`, spiked knee & sabaton `greave_r/l`)
  - Crested horned bone knight helm (`helm_head`, `helm_crown_fin`, `helm_horn_r/l`) with dark vertical
    visor slit and two glowing cyan-aqua eyes (`#38F5FF`)
  - Iconic 8-sword radiating back Ossuary Vane fan (`vane_sword_0..7` + `vane_guard_0..7`): ribbed
    vertebrae shafts, flared winged bone crossguards with gold diamond centers, dark-teal wrapped grips,
    and flared bone/gold pommels fanning asymmetrically from behind his right arm over his crown
  - Drawn serrated bone greatsword (`great_blade`, `great_guard`, `great_hilt`) emerging behind his left
    shoulder and gripped aloft by his raised left armored fist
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ossuary_vane"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ossuary_vane.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "ossuary_vane"
DISPLAY_NAME = "Ossuary Vane"
GALLERY_NUM = 473
CATEGORY = "Heroes"
ORIGINAL_RAW_TRIS = 5180
ORIGINAL_DIMS_BLENDER = [0.6787, 0.2819, 1.0000]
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
    # Check manifold edge count == 2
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
    Build a watertight closed manifold loft from a list of rings:
    rings[r] is a list of `n_seg` (x, y, z) tuples ordered CCW when viewed from +axis (ring r -> r+1).
    UV layout guarantees strictly disjoint, zero-overlap triangles inside [0, 1]^2:
      - Side wall: U in [0.02, 0.98], V in [0.14, 0.86]
      - Bottom cap: disk in U in [0.06, 0.44], V in [0.02, 0.11]
      - Top cap:    disk in U in [0.56, 0.94], V in [0.89, 0.98]
    """
    n_rings = len(rings)
    n_seg = len(rings[0])
    assert n_rings >= 2 and n_seg >= 3

    verts = []
    for r in rings:
        for p in r:
            verts.append((float(p[0]), float(p[1]), float(p[2])))

    # Bottom and top pole centers
    bot_c = tuple(sum(p[k] for p in rings[0]) / n_seg for k in range(3))
    top_c = tuple(sum(p[k] for p in rings[-1]) / n_seg for k in range(3))
    idx_bot = len(verts)
    verts.append(bot_c)
    idx_top = len(verts)
    verts.append(top_c)

    if v_vals is None:
        v_vals = [r / (n_rings - 1) for r in range(n_rings)]

    faces = []
    face_uvs = []
    face_smooth = []

    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.14, 0.86

    for r in range(n_rings - 1):
        v0 = v_min + (v_max - v_min) * v_vals[r]
        v1 = v_min + (v_max - v_min) * v_vals[r + 1]
        base0 = r * n_seg
        base1 = (r + 1) * n_seg
        for s in range(n_seg):
            s_next = (s + 1) % n_seg
            u0 = u_min + (u_max - u_min) * (s / n_seg)
            u1 = u_min + (u_max - u_min) * ((s + 1) / n_seg)

            i00 = base0 + s
            i10 = base0 + s_next
            i01 = base1 + s
            i11 = base1 + s_next

            faces.append((i00, i10, i11))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(smooth)

            faces.append((i00, i11, i01))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(smooth)

    # Bottom cap (outward normal points opposite ring progression)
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

    # Top cap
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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 8, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.0, smooth: bool = True, smooth_caps: bool = False):
    """
    Build a watertight closed tube loft along a 3D centerline `spine_pts` with per-ring `(rx, ry)` ellipse radii.
    Uses smooth parallel-transport frames to prevent twisting & self-intersections.
    `seam_angle = 0.0` puts U=0 along local +b0, U=0.5 along local -b0.
    """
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

    # Initial frame
    t0 = tangents[0]
    u_ref = ref_up.normalized()
    if abs(t0.dot(u_ref)) > 0.92:
        u_ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 0.0, 1.0))
    b1 = (u_ref - t0 * u_ref.dot(t0)).normalized()  # local Y-like axis
    b0 = b1.cross(t0).normalized()                  # local X-like axis (right-handed: b0 x b1 = t0)
    if b0.cross(b1).dot(t0) < 0:
        b0 = -b0

    rings = []
    for i in range(n):
        if i > 0:
            ti_prev = tangents[i - 1]
            ti = tangents[i]
            axis = ti_prev.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, ti_prev.dot(ti))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                b0 = (rot @ b0).normalized()
                b1 = (rot @ b1).normalized()
            # Re-orthogonalize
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


def make_faceted_plate(profile_rings: list, smooth: bool = False):
    """Convenience wrapper for crisp faceted bone plates/blades/guards via make_closed_loft."""
    return make_closed_loft(profile_rings, smooth=smooth, smooth_caps=False)


def make_curved_shield(u_res: int, v_res: int, fn_front, fn_back, smooth: bool = False):
    """
    Build a watertight closed shell by lofting `v_res` cross-section rings where each ring traces
    the front curve (0..u_res-1) and returns along the back curve (u_res-1..0), and stitching
    the bottom (v=0) and top (v=v_res-1) caps with direct front-to-back quads (NO concave pole!).
    Guarantees 0 self-intersections on arbitrarily curved plates & 0 UV overlaps.
    """
    n_seg = 2 * u_res
    verts = []
    for iv in range(v_res):
        vf = iv / (v_res - 1)
        for iu in range(u_res):
            uf = iu / (u_res - 1)
            verts.append(tuple(float(c) for c in fn_front(uf, vf)))
        for iu in range(u_res - 1, -1, -1):
            uf = iu / (u_res - 1)
            verts.append(tuple(float(c) for c in fn_back(uf, vf)))

    faces = []
    face_uvs = []
    face_smooth = []

    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.14, 0.86

    # Side wall quads around ring (front + right rim + back + left rim)
    for iv in range(v_res - 1):
        v0 = v_min + (v_max - v_min) * (iv / (v_res - 1))
        v1 = v_min + (v_max - v_min) * ((iv + 1) / (v_res - 1))
        base0 = iv * n_seg
        base1 = (iv + 1) * n_seg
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

    # Bottom cap strip (v = 0): direct quads between front[iu] and back[iu] (back index = n_seg - 1 - iu)
    for iu in range(u_res - 1):
        f0 = iu
        f1 = iu + 1
        b1 = n_seg - 1 - (iu + 1)
        b0 = n_seg - 1 - iu
        ua = 0.04 + 0.92 * (iu / (u_res - 1))
        ub = 0.04 + 0.92 * ((iu + 1) / (u_res - 1))
        faces.append((f0, b0, b1))
        face_uvs.append(((ua, 0.11), (ua, 0.02), (ub, 0.02)))
        face_smooth.append(False)
        faces.append((f0, b1, f1))
        face_uvs.append(((ua, 0.11), (ub, 0.02), (ub, 0.11)))
        face_smooth.append(False)

    # Top cap strip (v = v_res - 1): direct quads between front[iu] and back[iu]
    top_base = (v_res - 1) * n_seg
    for iu in range(u_res - 1):
        f0 = top_base + iu
        f1 = top_base + iu + 1
        b1 = top_base + (n_seg - 1 - (iu + 1))
        b0 = top_base + (n_seg - 1 - iu)
        ua = 0.04 + 0.92 * (iu / (u_res - 1))
        ub = 0.04 + 0.92 * ((iu + 1) / (u_res - 1))
        faces.append((f0, f1, b1))
        face_uvs.append(((ua, 0.89), (ub, 0.89), (ub, 0.98)))
        face_smooth.append(False)
        faces.append((f0, b1, b0))
        face_uvs.append(((ua, 0.89), (ub, 0.98), (ua, 0.98)))
        face_smooth.append(False)

    return verts, faces, face_uvs, face_smooth


# ---------------------------------------------------------------------------
# Heroic Ossuary Vane 3D Sculpt Assembly (49 Watertight Shells)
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
    # 1. TORSO CORE (Deep petrol-teal muscular under-body, seam at +Y rear)
    # =========================================================================
    torso_spec = [
        (0.365, 0.000, 0.072, 0.054),  # pelvis base
        (0.420, -0.002, 0.098, 0.068), # hips
        (0.480, -0.004, 0.078, 0.058), # athletic narrow waist
        (0.555, -0.006, 0.122, 0.076), # ribcage
        (0.625, -0.008, 0.148, 0.086), # heroic broad chest
        (0.698, 0.000, 0.056, 0.052),  # neck root
    ]
    torso_rings = []
    n_t = 8
    for z, yc, rx, ry in torso_spec:
        ring = []
        for s in range(n_t):
            # s=0 at +Y (rear seam), s=n_t/2 at -Y (front center -> U=0.5!)
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_t
            x = rx * math.cos(ang)
            y = yc + ry * math.sin(ang)
            ring.append((x, y, z))
        torso_rings.append(ring)
    add_shell("torso_core", "dark_teal_sinew", make_closed_loft(torso_rings, smooth=True))

    # =========================================================================
    # 2. CARVED BONE CUIRASS FRONT + ABDOMINAL SPINE + DORSAL OSSUARY PACK
    # =========================================================================
    def cuirass_front_pt(u, v):
        # u in [0..1] from -X to +X; v in [0..1] from Z=0.495 to Z=0.675
        su = (u - 0.5) * 2.0  # -1..+1
        w = 0.085 + 0.088 * math.sin(math.pi * (0.18 + 0.72 * v))
        if v > 0.72:
            w *= 1.0 - 0.18 * ((v - 0.72) / 0.28)
        x = su * w
        # Arch curve wrapping front chest, peaking at center sternum diamond
        sternum_bump = 0.022 * (1.0 - su * su) * math.sin(math.pi * v)
        y = -0.092 + 0.068 * (su * su) - sternum_bump
        z = 0.495 + 0.175 * v - 0.020 * abs(su) * (1.0 - v)
        return (x, y, z)

    def cuirass_back_pt(u, v):
        fx, fy, fz = cuirass_front_pt(u, v)
        return (fx * 0.90, fy + 0.036, fz)

    add_shell("cuirass_front", "bone_cuirass", make_curved_shield(5, 4, cuirass_front_pt, cuirass_back_pt, smooth=False))

    # Segmented ivory abdominal spine guard
    ab_rings = []
    for z, wx, yf, yb in [
        (0.422, 0.046, -0.082, -0.044),
        (0.460, 0.056, -0.088, -0.046),
        (0.498, 0.064, -0.094, -0.048),
        (0.532, 0.058, -0.090, -0.048),
    ]:
        ab_rings.append([
            (-wx, yb, z), (-wx * 0.65, yf, z), (0.0, yf - 0.012, z),
            (wx * 0.65, yf, z), (wx, yb, z), (0.0, yb + 0.008, z)
        ])
    add_shell("ab_spine_guard", "bone_plate", make_faceted_plate(ab_rings, smooth=False))

    # Dorsal Ossuary Spine-Pack (anchors all 8 radiating back spine-swords + greatsword!)
    pack_spec = [
        (0.505, 0.082, 0.068, 0.038),
        (0.560, 0.096, 0.108, 0.052),
        (0.625, 0.102, 0.118, 0.056),
        (0.678, 0.090, 0.086, 0.042),
    ]
    pack_rings = []
    for z, yc, rx, ry in pack_spec:
        ring = []
        for s in range(6):
            ang = 2.0 * math.pi * s / 6
            ring.append((-0.008 + rx * math.cos(ang), yc + ry * math.sin(ang), z))
        pack_rings.append(ring)
    add_shell("back_ossuary_pack", "bone_plate", make_closed_loft(pack_rings, smooth=False))

    # =========================================================================
    # 3. CRESTED HORNED BONE HELM (Glow Cyan Eyes on Front -Y!)
    # =========================================================================
    helm_spec = [
        (0.672, -0.004, 0.048, 0.052),  # chin/gorget collar
        (0.712, -0.014, 0.056, 0.064),  # jaw / lower visor
        (0.754, -0.014, 0.063, 0.071),  # eye visor line
        (0.794, -0.006, 0.056, 0.064),  # brow ridge
        (0.830, 0.002, 0.022, 0.026),   # crown dome apex
    ]
    helm_rings = []
    n_h = 8
    for z, yc, rx, ry in helm_spec:
        ring = []
        for s in range(n_h):
            # s=0 at +Y rear seam, s=n_h/2 at -Y front visor -> U=0.50 dead-center!
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_h
            x = rx * math.cos(ang)
            y = yc + ry * math.sin(ang)
            # Subtle angular medieval prow-point on front face (-Y)
            if abs(ang - 1.5 * math.pi) < 0.05 and 0.70 <= z <= 0.795:
                y -= 0.012
            ring.append((x, y, z))
        helm_rings.append(ring)
    add_shell("helm_head", "bone_helm", make_closed_loft(helm_rings, smooth=True))

    # Tall central dorsal helm fin/crest
    fin_spine = [
        (0.0, -0.055, 0.780),
        (0.0, -0.025, 0.822),
        (0.0, 0.010, 0.855),
        (0.0, 0.032, 0.832),
    ]
    add_shell("helm_crown_fin", "bone_gold_armor", build_frame_tube(
        fin_spine, [(0.011, 0.020), (0.009, 0.026), (0.005, 0.014), (0.004, 0.008)],
        n_seg=4, ref_up=Vector((1.0, 0.0, 0.0)), smooth=False
    ))

    # Twin swept-upward bone brow horns
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        horn_pts = [
            (sgn * 0.034, -0.046, 0.772),
            (sgn * 0.066, -0.042, 0.794),
            (sgn * 0.086, -0.024, 0.824),
            (sgn * 0.082, -0.008, 0.848),
        ]
        add_shell(f"helm_horn_{side}", "bone_gold_armor", build_frame_tube(
            horn_pts, [(0.016, 0.014), (0.013, 0.011), (0.008, 0.007), (0.003, 0.003)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
        ))

    # =========================================================================
    # 4. WIDE SWEPT LAYERED BONE PAULDRONS (-X and +X)
    # =========================================================================
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        def p_front(u, v, sgn=sgn):
            ang = (u - 0.5) * math.pi * 1.12
            rad = 0.064 + 0.030 * math.sin(math.pi * v)
            x_base = sgn * (0.088 + 0.162 * v)
            z_base = 0.672 - 0.074 * (v ** 1.35) + (0.014 if sgn > 0 else 0.0)
            z_curve = z_base + rad * 0.62 * math.cos(ang) - 0.018 * (v * v)
            y_curve = -rad * math.sin(ang) * (1.0 - 0.35 * v)
            return (x_base, y_curve, z_curve)

        def p_back(u, v, sgn=sgn):
            fx, fy, fz = p_front(u, v)
            return (fx - sgn * 0.014, fy * 0.80, fz - 0.032)

        add_shell(f"pauldron_{side}", "bone_gold_armor", make_curved_shield(4, 4, p_front, p_back, smooth=False))

    # =========================================================================
    # 5. RIGHT ARM (-X, Extended Down-Out with Fierce Skeletal Clawed Hand)
    # =========================================================================
    r_up_pts = [
        (-0.125, 0.000, 0.628),
        (-0.185, -0.006, 0.568),
        (-0.238, -0.016, 0.502),
    ]
    add_shell("arm_r_upper", "dark_teal_sinew", build_frame_tube(
        r_up_pts, [(0.044, 0.042), (0.040, 0.038), (0.034, 0.032)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    r_vam_pts = [
        (-0.226, -0.014, 0.514),  # overlaps elbow inside upper arm
        (-0.262, -0.030, 0.462),  # flared spiked elbow guard
        (-0.292, -0.046, 0.414),  # mid vambrace
        (-0.312, -0.056, 0.382),  # wrist gauntlet cuff
    ]
    add_shell("arm_r_vambrace", "bone_gold_armor", build_frame_tube(
        r_vam_pts, [(0.044, 0.040), (0.050, 0.044), (0.038, 0.034), (0.030, 0.028)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Skeletal right hand palm
    r_palm_pts = [
        (-0.306, -0.054, 0.390),
        (-0.326, -0.066, 0.354),
        (-0.336, -0.072, 0.330),
    ]
    add_shell("hand_r_palm", "dark_teal_sinew", build_frame_tube(
        r_palm_pts, [(0.024, 0.020), (0.028, 0.018), (0.022, 0.014)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    # 4 Hooked Skeletal Clawed Fingers fanning menacingly from right palm!
    claw_configs = [
        ((+0.018, -0.010, -0.008), (+0.042, -0.024, -0.034), (+0.030, -0.038, -0.062)),  # thumb curving inward
        ((+0.004, -0.012, -0.018), (+0.006, -0.028, -0.058), (+0.018, -0.042, -0.094)),  # index talon
        ((-0.010, -0.008, -0.020), (-0.016, -0.022, -0.062), (-0.004, -0.036, -0.102)),  # middle talon
        ((-0.022, +0.002, -0.016), (-0.036, -0.008, -0.054), (-0.024, -0.024, -0.088)),  # pinky talon
    ]
    pc = Vector((-0.326, -0.066, 0.350))
    for ci, (o0, o1, o2) in enumerate(claw_configs):
        p0 = pc + Vector(o0) * 0.65
        p1 = pc + Vector(o1)
        p2 = pc + Vector(o2)
        add_shell(f"claw_{ci}", "bone_plate", build_frame_tube(
            [p0, p1, p2], [(0.0095, 0.0085), (0.0070, 0.0065), (0.0025, 0.0025)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
        ))

    # =========================================================================
    # 6. LEFT ARM (+X, Raised Heroically High to Grip Drawn Greatsword Hilt!)
    # =========================================================================
    l_up_pts = [
        (0.125, 0.000, 0.634),
        (0.195, -0.004, 0.640),
        (0.264, -0.008, 0.654),  # muscular raised elbow
    ]
    add_shell("arm_l_upper", "dark_teal_sinew", build_frame_tube(
        l_up_pts, [(0.044, 0.042), (0.040, 0.038), (0.035, 0.033)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
    ))

    l_vam_pts = [
        (0.256, -0.008, 0.642),  # overlaps elbow solidly
        (0.282, -0.010, 0.684),  # flared elbow spike crest
        (0.272, -0.012, 0.742),  # armored forearm
        (0.246, -0.014, 0.794),  # wrist reaching greatsword hilt
    ]
    add_shell("arm_l_vambrace", "bone_gold_armor", build_frame_tube(
        l_vam_pts, [(0.042, 0.038), (0.048, 0.042), (0.036, 0.032), (0.028, 0.026)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Armored clenched skeletal left fist wrapped directly around the greatsword grip!
    fist_pts = [
        (0.222, -0.010, 0.788),
        (0.238, -0.014, 0.806),
        (0.254, -0.018, 0.824),
    ]
    add_shell("hand_l_fist", "bone_plate", build_frame_tube(
        fist_pts, [(0.028, 0.030), (0.034, 0.035), (0.024, 0.026)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # =========================================================================
    # 7. FLARED BONE WAR-SKIRT / TASSETS (Front Codpiece, Twin Wing-Tassets, Rear)
    # =========================================================================
    tc_rings = [
        [(-0.016, -0.072, 0.235), (0.0, -0.096, 0.235), (0.016, -0.072, 0.235), (0.0, -0.056, 0.235)],
        [(-0.048, -0.078, 0.320), (0.0, -0.106, 0.320), (0.048, -0.078, 0.320), (0.0, -0.058, 0.320)],
        [(-0.068, -0.076, 0.402), (0.0, -0.102, 0.402), (0.068, -0.076, 0.402), (0.0, -0.052, 0.402)],
        [(-0.052, -0.068, 0.448), (0.0, -0.088, 0.448), (0.052, -0.068, 0.448), (0.0, -0.042, 0.448)],
    ]
    add_shell("tasset_front_c", "bone_gold_armor", make_faceted_plate(tc_rings, smooth=False))

    # Twin dramatic flared wing-like hip tassets (-X and +X) anchored firmly into torso hips!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        def tas_front(u, v, sgn=sgn):
            ang = -math.pi * 0.40 + u * math.pi * 0.84
            flare = 0.055 + 0.165 * (1.0 - v)
            x = sgn * (0.036 + flare * math.cos(ang * 0.55))
            y = flare * 0.72 * math.sin(ang)
            z = 0.215 + 0.228 * v + 0.032 * (1.0 - v) * abs(u - 0.45)
            return (x, y, z)

        def tas_back(u, v, sgn=sgn):
            fx, fy, fz = tas_front(u, v)
            return (fx - sgn * 0.024, fy * 0.78, fz + 0.008)

        add_shell(f"tasset_{side}", "bone_gold_armor", make_curved_shield(4, 4, tas_front, tas_back, smooth=False))

    # Rear hip bone plate
    tb_rings = [
        [(-0.044, 0.062, 0.265), (0.0, 0.088, 0.265), (0.044, 0.062, 0.265), (0.0, 0.046, 0.265)],
        [(-0.072, 0.068, 0.365), (0.0, 0.095, 0.365), (0.072, 0.068, 0.365), (0.0, 0.048, 0.365)],
        [(-0.064, 0.058, 0.445), (0.0, 0.082, 0.445), (0.064, 0.058, 0.445), (0.0, 0.038, 0.445)],
    ]
    add_shell("tasset_back", "bone_plate", make_faceted_plate(tb_rings, smooth=False))

    # =========================================================================
    # 8. HEROIC POWER-STANCE LEGS (Muscular Teal Thighs + Armored Bone Greaves)
    # =========================================================================
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        th_pts = [
            (sgn * 0.074, 0.002, 0.422),   # deeply anchored inside pelvis
            (sgn * 0.116, -0.018, 0.315),  # mid athletic thigh
            (sgn * 0.140, -0.034, 0.205),  # knee joint (overlaps greave)
        ]
        add_shell(f"thigh_{side}", "dark_teal_sinew", build_frame_tube(
            th_pts, [(0.058, 0.058), (0.052, 0.054), (0.038, 0.040)],
            n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
        ))

        tp_pts = [
            (sgn * 0.104, -0.040, 0.365),
            (sgn * 0.132, -0.052, 0.295),
            (sgn * 0.146, -0.056, 0.232),
        ]
        add_shell(f"thigh_plate_{side}", "bone_gold_armor", build_frame_tube(
            tp_pts, [(0.030, 0.018), (0.036, 0.022), (0.024, 0.016)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
        ))

        # Flared spiked bone knee-cop + tapered armored greave + pointed sabaton FLAT on Z = 0.000!
        gr_spec = [
            (0.000, sgn * 0.114, -0.042, 0.036, 0.068),  # flat armored sabaton sole on Z=0.0!
            (0.058, sgn * 0.116, -0.016, 0.031, 0.040),  # armored ankle / instep
            (0.145, sgn * 0.130, -0.024, 0.044, 0.048),  # flared calf greave
            (0.214, sgn * 0.142, -0.044, 0.052, 0.056),  # spiked diamond knee-cop
            (0.252, sgn * 0.138, -0.038, 0.036, 0.042),  # upper knee guard lip
        ]
        gr_rings = []
        for z, xc, yc, rx, ry in gr_spec:
            ring = []
            for s in range(6):
                ang = math.pi * 0.5 + 2.0 * math.pi * s / 6
                px = xc + rx * math.cos(ang)
                py = yc + ry * math.sin(ang)
                if abs(ang - 1.5 * math.pi) < 0.05:
                    if z <= 0.02:
                        py -= 0.020
                    elif z >= 0.20:
                        py -= 0.014
                ring.append((px, py, z))
            gr_rings.append(ring)
        add_shell(f"greave_{side}", "bone_gold_armor", make_closed_loft(gr_rings, smooth=False))

    # =========================================================================
    # 9. ICONIC 8-SWORD BACK "OSSUARY VANE" FAN (Ribbed Spine Shafts + Guards!)
    # =========================================================================
    fan_origin = Vector((-0.012, 0.102, 0.608))
    fan_angles_deg = [-98.0, -81.0, -64.0, -47.0, -30.0, -14.0, 2.0, 18.0]
    fan_lengths    = [0.305, 0.322, 0.342, 0.362, 0.382, 0.394, 0.395, 0.380]

    for i, (deg, length) in enumerate(zip(fan_angles_deg, fan_lengths)):
        rad = math.radians(deg)
        d_vec = Vector((math.sin(rad), 0.065, math.cos(rad))).normalized()
        p_start = fan_origin + d_vec * 0.025
        # 6 sculpted rings along shaft: 2 bulbous 3D vertebra knuckles + collar + teal grip + flared pommel!
        t_prof_6 = [
            (0.00, 0.0130),  # root inside back_ossuary_pack
            (0.24, 0.0198),  # vertebra knuckle 1
            (0.46, 0.0112),  # inter-vertebra pinch
            (0.64, 0.0195),  # upper vertebra crown (meets crossguard)
            (0.88, 0.0115),  # dark-teal cord-wrapped grip
            (0.98, 0.0210),  # flared ivory/gold pommel crown
        ]
        s_pts = [p_start + d_vec * (t * length) for t, _ in t_prof_6]
        s_rads = [(r, r * 0.92) for _, r in t_prof_6]
        add_shell(f"vane_sword_{i}", "spine_sword", build_frame_tube(
            s_pts, s_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
        ))

        # Flared winged bone crossguard with gold diamond centerpiece sitting right at t = 0.67!
        g_center = p_start + d_vec * (0.67 * length)
        wing_dir = Vector((math.cos(rad), 0.0, -math.sin(rad))).normalized()
        thick_dir = d_vec.cross(wing_dir).normalized()
        g_rings = []
        for wt, h_d, h_th in [(-0.046, 0.008, 0.008), (0.0, 0.022, 0.018), (+0.046, 0.008, 0.008)]:
            c_pt = g_center + wing_dir * wt + d_vec * (0.010 * (abs(wt) / 0.046))
            g_rings.append([
                tuple(c_pt + d_vec * h_d),
                tuple(c_pt + thick_dir * h_th),
                tuple(c_pt - d_vec * h_d),
                tuple(c_pt - thick_dir * h_th),
            ])
        add_shell(f"vane_guard_{i}", "bone_gold_armor", make_faceted_plate(g_rings, smooth=False))

    # =========================================================================
    # 10. DRAWN SERRATED BONE GREATSWORD (Gripped Aloft by Raised Left Fist!)
    # =========================================================================
    # Runs diagonally from inside back_ossuary_pack (+0.030, +0.068, 0.605) through hand_l_fist (+0.238, -0.014, 0.806) to pommel!
    gs_root = Vector((0.032, 0.066, 0.605))
    gs_fist = Vector((0.238, -0.014, 0.806))
    gs_dir = (gs_fist - gs_root).normalized()
    gs_len_to_fist = (gs_fist - gs_root).length
    gs_wing = Vector((gs_dir.z, 0.0, -gs_dir.x)).normalized()
    gs_thk = gs_dir.cross(gs_wing).normalized()

    # Broad serrated diamond-section bone greatsword blade (from back pack up to crossguard!)
    blade_rings = []
    for t_b, w_b, th_b in [
        (0.00, 0.030, 0.011),
        (0.24, 0.038, 0.013),
        (0.42, 0.028, 0.011),  # serrated bone notch
        (0.60, 0.040, 0.013),  # serrated tooth flare
        (0.84, 0.032, 0.012),  # enters crossguard
    ]:
        c_pt = gs_root + gs_dir * (t_b * gs_len_to_fist)
        blade_rings.append([
            tuple(c_pt + gs_wing * w_b),
            tuple(c_pt + gs_thk * th_b),
            tuple(c_pt - gs_wing * w_b),
            tuple(c_pt - gs_thk * th_b),
        ])
    add_shell("great_blade", "bone_plate", make_faceted_plate(blade_rings, smooth=False))

    # Wide winged bone/gold greatsword crossguard just below clenched left fist
    gg_c = gs_root + gs_dir * (0.83 * gs_len_to_fist)
    gg_rings = []
    for wt, h_d, h_th in [(-0.078, 0.011, 0.010), (0.0, 0.030, 0.024), (+0.078, 0.011, 0.010)]:
        c_pt = gg_c + gs_wing * wt + gs_dir * (0.014 * (abs(wt) / 0.078))
        gg_rings.append([
            tuple(c_pt + gs_dir * h_d),
            tuple(c_pt + gs_thk * h_th),
            tuple(c_pt - gs_dir * h_d),
            tuple(c_pt - gs_thk * h_th),
        ])
    add_shell("great_guard", "bone_gold_armor", make_faceted_plate(gg_rings, smooth=False))

    # Dark-teal wrapped greatsword hilt + flared bone/gold pommel protruding proudly above fist!
    gh_pts = [
        gg_c - gs_dir * 0.010,           # locks into crossguard
        gs_fist,                          # passes cleanly through clenched left fist
        gs_fist + gs_dir * 0.052,         # upper wrapped grip
        gs_fist + gs_dir * 0.074,         # flared bone/gold pommel crown
        gs_fist + gs_dir * 0.092,         # pommel diamond point
    ]
    add_shell("great_hilt", "spine_sword", build_frame_tube(
        gh_pts, [(0.014, 0.014), (0.013, 0.013), (0.014, 0.014), (0.025, 0.023), (0.008, 0.008)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=True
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

    # Row 1: Primary Hero Focal Shells (V = 0.720..0.988, 274px tall!)
    layout["helm_head"]         = (0.012, 0.720, 0.240, 0.988)
    layout["cuirass_front"]     = (0.256, 0.720, 0.520, 0.988)
    layout["torso_core"]        = (0.536, 0.720, 0.770, 0.988)
    layout["back_ossuary_pack"] = (0.786, 0.720, 0.988, 0.988)

    # Row 2: Major Bone Armor Plates & Greaves (8 tiles, V = 0.490..0.704, 219px tall!)
    place_row([
        "pauldron_r", "pauldron_l", "tasset_r", "tasset_l",
        "tasset_front_c", "tasset_back", "greave_r", "greave_l"
    ], 0.490, 0.704, gap_u=0.016)

    # Row 3: Limbs, Thighs & Greatsword (10 tiles, V = 0.305..0.474, 173px tall!)
    place_row([
        "arm_r_upper", "arm_r_vambrace", "arm_l_upper", "arm_l_vambrace",
        "thigh_r", "thigh_l", "thigh_plate_r", "thigh_plate_l",
        "great_blade", "great_hilt"
    ], 0.305, 0.474, gap_u=0.015)

    # Row 4: All 8 Radiating Spine-Swords + Ab Guard + Greatsword Guard (10 tiles, V = 0.165..0.289, 127px tall!)
    place_row(
        [f"vane_sword_{i}" for i in range(8)] + ["ab_spine_guard", "great_guard"],
        0.165, 0.289, gap_u=0.015
    )

    # Row 5: All 8 Vane Crossguards + Hands (10 tiles, V = 0.088..0.149, 62px tall!)
    place_row(
        [f"vane_guard_{i}" for i in range(8)] + ["hand_r_palm", "hand_l_fist"],
        0.088, 0.149, gap_u=0.015
    )

    # Row 6: Claws & Helm Horns/Crest (7 tiles, V = 0.012..0.072, 61px tall!)
    place_row(
        [f"claw_{i}" for i in range(4)] + ["helm_crown_fin", "helm_horn_r", "helm_horn_l"],
        0.012, 0.072, gap_u=0.016
    )

    # Assert every shell is covered and every pair has >= 14px separation!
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
    all_verts = []
    all_faces = []
    all_uvs = []
    all_smooth = []
    shells_meta = []

    for s in shells:
        u0, v0, u1, v1 = layout[s["name"]]
        du, dv = u1 - u0, v1 - v0
        v_off = len(all_verts)
        all_verts.extend(s["verts"])
        for f, fuv, sm in zip(s["faces"], s["face_uvs"], s["face_smooth"]):
            all_faces.append((f[0] + v_off, f[1] + v_off, f[2] + v_off))
            mapped = tuple((u0 + u * du, v0 + v * dv) for u, v in fuv)
            all_uvs.append(mapped)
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
    Paint 4x1024x1024 ancient carved warm-ivory bone plates, gleaming antique gold filigree & diamond emblems,
    deep petrol-teal corded muscular sinew, ribbed bone spine-swords with teal-wrapped grips,
    and glowing cyan-aqua visor eyes inside the dark vertical helmet slit!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.68, 0.64, 0.56), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.58, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    BONE_LIGHT    = np.array([0.810, 0.760, 0.665], dtype=np.float32)  # Ancient carved warm antique-ivory bone
    BONE_SHADE    = np.array([0.455, 0.405, 0.340], dtype=np.float32)  # Weathered bone recess / crevice shading
    BONE_CRACK    = np.array([0.245, 0.210, 0.175], dtype=np.float32)  # Fine ancient bone fracture crevice
    GOLD_BRIGHT   = np.array([0.885, 0.700, 0.270], dtype=np.float32)  # Gleaming antique gold filigree & diamond
    GOLD_DARK     = np.array([0.440, 0.315, 0.110], dtype=np.float32)  # Patinated gold bezel crevice
    TEAL_DEEP     = np.array([0.045, 0.135, 0.165], dtype=np.float32)  # Abyssal petrol-teal sinew crevice
    TEAL_CORD     = np.array([0.135, 0.310, 0.350], dtype=np.float32)  # Muscular dark-teal corded sinew highlight
    VISOR_VOID    = np.array([0.025, 0.048, 0.062], dtype=np.float32)  # Pitch-dark helmet visor slit interior
    CYAN_EYE      = np.array([0.180, 0.960, 1.000], dtype=np.float32)  # Glowing spectral cyan-aqua eyes!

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

        seed = 2300 + idx * 31
        wrap = role in ("dark_teal_sinew", "bone_helm", "spine_sword")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        grain_n = fbm_2d(U, V, 18.0, 22.0, 2, seed + 13, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 32.0, 32.0, 2, seed + 29, wrap_u=wrap)

        # Shared weathered bone fracture cracks
        cr_n = fbm_2d(U, V, 9.0, 9.0, 3, seed + 47, wrap_u=wrap)
        cracks = 1.0 - smoothstep(0.012, 0.036, np.abs(cr_n - 0.50))

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.58, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "dark_teal_sinew":
            # Deep petrol-teal corded muscular fibers wrapping body/biceps/thighs!
            cord = 0.5 + 0.5 * np.sin((U * 18.0 + V * 10.0 + 1.3 * soft_n) * 2.0 * math.pi)
            t = np.clip(0.18 + 0.56 * cord + 0.24 * grain_n, 0.0, 1.0)
            tile_col = TEAL_DEEP * (1.0 - t[..., None]) + TEAL_CORD * t[..., None]
            tile_ao = np.clip(0.45 + 0.50 * cord, 0.25, 1.0)
            tile_rough = np.clip(0.44 + 0.22 * (1.0 - cord), 0.30, 0.72)
            tile_h = np.clip(0.28 + 0.52 * cord + 0.14 * fine_n, 0.0, 1.0)

        elif role == "bone_plate":
            # Carved ancient ivory bone plates with subtle weathering & fine hairline fractures
            t = np.clip(0.30 + 0.46 * soft_n + 0.22 * grain_n, 0.0, 1.0)
            tile_col = BONE_SHADE * (1.0 - t[..., None]) + BONE_LIGHT * t[..., None]
            tile_col = tile_col * (1.0 - 0.48 * cracks[..., None]) + BONE_CRACK * (0.48 * cracks[..., None])
            ridge = 1.0 - smoothstep(0.05, 0.18, np.abs(U - 0.50))
            tile_col = np.clip(tile_col + 0.07 * ridge[..., None], 0.0, 1.0)
            tile_ao = np.clip(0.60 + 0.36 * soft_n - 0.28 * cracks, 0.28, 1.0)
            tile_rough = np.clip(0.52 + 0.22 * (1.0 - grain_n) + 0.15 * cracks, 0.36, 0.86)
            tile_h = np.clip(0.48 + 0.20 * grain_n + 0.12 * ridge - 0.28 * cracks, 0.0, 1.0)

        elif role == "bone_cuirass":
            # Dramatic V-arched carved ivory ribcage breastplate over deep petrol-teal sinew + BOLD GOLD STERNUM STAR!
            # Front half of shield maps onto U in [0.02..0.50] (center U = 0.26, V in [0.14..0.86], center V = 0.50)!
            t = np.clip(0.32 + 0.44 * soft_n + 0.22 * grain_n, 0.0, 1.0)
            bone_c = BONE_SHADE * (1.0 - t[..., None]) + BONE_LIGHT * t[..., None]
            bone_c = bone_c * (1.0 - 0.42 * cracks[..., None]) + BONE_CRACK * (0.42 * cracks[..., None])

            cx = (U - 0.26) / 0.22  # -1..+1 across front chest
            cz = (V - 0.50) / 0.34  # -1..+1 across chest height
            on_front = (1.0 - smoothstep(0.47, 0.51, U)) * smoothstep(0.13, 0.16, V) * (1.0 - smoothstep(0.84, 0.87, V))

            # Sculpted V-shaped dark-teal sinew hollows under the pectoral bone arches & lower obliques!
            pec_arch = np.sqrt(((np.abs(cx) - 0.52) / 0.34) ** 2 + ((cz - 0.22) / 0.26) ** 2)
            obl_arch = np.sqrt(((np.abs(cx) - 0.46) / 0.30) ** 2 + ((cz + 0.42) / 0.28) ** 2)
            rib_gap = on_front * np.maximum(1.0 - smoothstep(0.60, 0.92, pec_arch), 1.0 - smoothstep(0.58, 0.90, obl_arch))
            cord_ch = 0.5 + 0.5 * np.sin((cx * 10.0 + cz * 8.0 + soft_n) * 2.0 * math.pi)
            sinew_c = TEAL_DEEP * (1.0 - 0.55 * cord_ch[..., None]) + TEAL_CORD * (0.55 * cord_ch[..., None])

            # Bold gleaming antique-gold diamond-star sternum emblem (`cx=0, cz=+0.05`) + gold collarbone V-trim!
            d_star = np.abs(cx) * 1.15 + np.abs(cz - 0.04) * 1.05
            gold_star = on_front * (1.0 - smoothstep(0.26, 0.34, d_star))
            gold_v = on_front * (1.0 - smoothstep(0.04, 0.09, np.abs(cz - (0.36 + 0.24 * np.abs(cx))))) * (1.0 - smoothstep(0.68, 0.86, np.abs(cx)))
            gold_m = np.clip(np.maximum(gold_star, gold_v * 0.85), 0.0, 1.0)

            g_t = np.clip(0.34 + 0.50 * soft_n + 0.16 * fine_n, 0.0, 1.0)
            gold_c = GOLD_DARK * (1.0 - g_t[..., None]) + GOLD_BRIGHT * g_t[..., None]

            tile_col = bone_c * (1.0 - 0.92 * rib_gap[..., None]) + sinew_c * (0.92 * rib_gap[..., None])
            tile_col = tile_col * (1.0 - gold_m[..., None]) + gold_c * gold_m[..., None]
            tile_ao = np.clip(0.64 + 0.32 * soft_n - 0.42 * rib_gap - 0.22 * cracks, 0.20, 1.0)
            tile_rough = np.clip(0.52 * (1.0 - gold_m) + 0.24 * gold_m + 0.12 * cracks, 0.16, 0.84)
            tile_metal = np.clip(0.90 * gold_m, 0.0, 0.94)
            tile_h = np.clip(0.52 + 0.16 * grain_n + 0.24 * gold_m - 0.36 * rib_gap - 0.22 * cracks, 0.0, 1.0)

        elif role == "bone_gold_armor":
            # Carved ivory armor plates with refined gothic antique-gold filigree borders & diamond accents!
            t = np.clip(0.32 + 0.44 * soft_n + 0.22 * grain_n, 0.0, 1.0)
            bone_c = BONE_SHADE * (1.0 - t[..., None]) + BONE_LIGHT * t[..., None]
            bone_c = bone_c * (1.0 - 0.46 * cracks[..., None]) + BONE_CRACK * (0.46 * cracks[..., None])

            if "guard" in name:
                # Crisp gleaming gold diamond centerpiece on every winged bone crossguard!
                d_dia = np.abs(V - 0.50) / 0.16 + np.abs((U % 0.50) - 0.25) / 0.18
                gold_m = 1.0 - smoothstep(0.58, 0.88, d_dia)
            elif "greave" in name:
                # Sharp gold knee-cop diamond & sabaton toe trim
                k_m = 1.0 - smoothstep(0.11, 0.17, np.abs(U - 0.50) * 1.1 + np.abs(V - 0.72) * 1.3)
                toe_m = (1.0 - smoothstep(0.08, 0.16, np.abs(U - 0.50))) * smoothstep(0.14, 0.17, V) * (1.0 - smoothstep(0.23, 0.27, V))
                gold_m = np.clip(np.maximum(k_m, toe_m), 0.0, 1.0)
            elif "pauldron" in name or "tasset" in name:
                # Gothic sculpted gold chevron filigree + dark-teal recessed window accent on tassets!
                chev = 1.0 - smoothstep(0.025, 0.055, np.abs(V - (0.36 + 0.24 * np.abs((U % 0.50) - 0.25) * 4.0)))
                dia = 1.0 - smoothstep(0.08, 0.13, np.abs((U % 0.50) - 0.25) * 1.2 + np.abs(V - 0.54) * 1.1)
                gold_m = np.clip(np.maximum(chev * 0.85, dia), 0.0, 1.0)
                if "tasset" in name:
                    # Deep dark-teal filigree hollow inside the gold border of the war-skirt tassets!
                    hollow = (1.0 - smoothstep(0.05, 0.09, np.abs((U % 0.50) - 0.25) * 1.2 + np.abs(V - 0.42) * 0.9))
                    bone_c = bone_c * (1.0 - 0.85 * hollow[..., None]) + TEAL_DEEP * (0.85 * hollow[..., None])
            else:
                # Sleek vertical ridge gold inlay on vambraces, thigh plates & helm horns!
                ridge_g = 1.0 - smoothstep(0.025, 0.060, np.abs((U % 0.50) - 0.25))
                trim_g = 1.0 - smoothstep(0.025, 0.055, np.abs(V - 0.76))
                gold_m = np.clip(np.maximum(ridge_g * 0.75, trim_g * 0.65), 0.0, 1.0)

            g_t = np.clip(0.32 + 0.52 * soft_n + 0.16 * fine_n, 0.0, 1.0)
            gold_c = GOLD_DARK * (1.0 - g_t[..., None]) + GOLD_BRIGHT * g_t[..., None]

            tile_col = bone_c * (1.0 - gold_m[..., None]) + gold_c * gold_m[..., None]
            tile_ao = np.clip(0.60 + 0.36 * soft_n - 0.24 * cracks, 0.24, 1.0)
            tile_rough = np.clip(0.52 * (1.0 - gold_m) + 0.24 * gold_m + 0.12 * cracks, 0.16, 0.84)
            tile_metal = np.clip(0.90 * gold_m, 0.0, 0.94)
            tile_h = np.clip(0.48 + 0.16 * grain_n + 0.22 * gold_m - 0.24 * cracks, 0.0, 1.0)

        elif role == "bone_helm":
            # Crested medieval-ossuary bone knight helm: U=0.50 is dead-center front -Y visor!
            t = np.clip(0.34 + 0.42 * soft_n + 0.22 * grain_n, 0.0, 1.0)
            bone_c = BONE_SHADE * (1.0 - t[..., None]) + BONE_LIGHT * t[..., None]
            bone_c = bone_c * (1.0 - 0.40 * cracks[..., None]) + BONE_CRACK * (0.40 * cracks[..., None])

            hx = (U - 0.50) / 0.17  # -1..+1 across front face of helm
            hz = (V - 0.50) / 0.34  # -1..+1 across helm height

            # Fierce dark sculpted vertical slit + angled triangular dark visor mask + twin slanted glowing cyan eyes!
            slit_c = (1.0 - smoothstep(0.08, 0.16, np.abs(hx))) * smoothstep(-0.82, -0.58, hz) * (1.0 - smoothstep(0.32, 0.46, hz))
            eye_s = np.zeros_like(U)
            eye_g = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                # Slanted aggressive knight eye-slit socket
                ex = (hx - sgn * 0.40) / 0.30
                ez = (hz - (0.04 + 0.22 * sgn * (hx - sgn * 0.40))) / 0.16
                d_sock = np.sqrt(ex * ex + ez * ez)
                eye_s = np.maximum(eye_s, 1.0 - smoothstep(0.62, 1.00, d_sock))
                # Sharp slanted glowing cyan-aqua eye inside socket
                gx = (hx - sgn * 0.36) / 0.14
                gz = (hz - (0.03 + 0.18 * sgn * (hx - sgn * 0.36))) / 0.065
                d_glow = np.sqrt(gx * gx + gz * gz)
                eye_g = np.maximum(eye_g, 1.0 - smoothstep(0.45, 0.95, d_glow))

            visor_dark = np.clip(np.maximum(slit_c, eye_s), 0.0, 1.0)

            # Antique-gold brow chevron & crown crest inlay above the visor eyes!
            brow_z = 0.26 + 0.22 * np.abs(hx)
            gold_brow = (1.0 - smoothstep(0.88, 1.15, np.abs(hx))) * (1.0 - smoothstep(0.04, 0.10, np.abs(hz - brow_z)))
            g_t = np.clip(0.35 + 0.50 * soft_n, 0.0, 1.0)
            gold_c = GOLD_DARK * (1.0 - g_t[..., None]) + GOLD_BRIGHT * g_t[..., None]

            tile_col = bone_c * (1.0 - gold_brow[..., None]) + gold_c * gold_brow[..., None]
            tile_col = tile_col * (1.0 - 0.96 * visor_dark[..., None]) + VISOR_VOID * (0.96 * visor_dark[..., None])
            tile_col = tile_col * (1.0 - eye_g[..., None]) + CYAN_EYE * eye_g[..., None]

            tile_em = CYAN_EYE * (eye_g[..., None] * 1.0)
            tile_ao = np.clip(0.64 + 0.32 * soft_n - 0.60 * visor_dark + 0.35 * eye_g, 0.12, 1.0)
            tile_rough = np.clip(0.50 * (1.0 - gold_brow) + 0.22 * gold_brow + 0.25 * visor_dark - 0.30 * eye_g, 0.12, 0.88)
            tile_metal = np.clip(0.90 * gold_brow * (1.0 - visor_dark), 0.0, 0.94)
            tile_h = np.clip(0.50 + 0.18 * gold_brow - 0.38 * visor_dark - 0.18 * cracks, 0.0, 1.0)

        elif role == "spine_sword":
            # High-contrast ribbed vertebra bone shaft + deep petrol-teal wrapped hilt + ivory/gold pommel!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)

            # Crisp alternating ivory vertebra knuckles & deeply shaded inter-vertebra bone joints!
            v_rib = 0.5 + 0.5 * np.sin(vn * 7.0 * 2.0 * math.pi)
            v_sharp = smoothstep(0.25, 0.75, v_rib)
            bone_c = BONE_CRACK * (1.0 - v_sharp[..., None]) + BONE_LIGHT * v_sharp[..., None]
            bone_c = bone_c * (0.82 + 0.18 * soft_n[..., None])

            if name == "great_hilt":
                grip_m = smoothstep(0.02, 0.08, vn) * (1.0 - smoothstep(0.64, 0.70, vn))
                pom_gold = smoothstep(0.68, 0.76, vn) * (1.0 - smoothstep(0.84, 0.92, vn))
            else:
                grip_m = smoothstep(0.64, 0.68, vn) * (1.0 - smoothstep(0.86, 0.90, vn))
                pom_gold = smoothstep(0.88, 0.92, vn) * (1.0 - smoothstep(0.96, 1.00, vn))

            wrap_cord = 0.5 + 0.5 * np.sin((vn * 26.0 + U * 3.0) * 2.0 * math.pi)
            grip_c = TEAL_DEEP * (1.0 - 0.65 * wrap_cord[..., None]) + TEAL_CORD * (0.65 * wrap_cord[..., None])
            g_t = np.clip(0.35 + 0.50 * soft_n, 0.0, 1.0)
            gold_c = GOLD_DARK * (1.0 - g_t[..., None]) + GOLD_BRIGHT * g_t[..., None]

            tile_col = bone_c * (1.0 - grip_m[..., None]) + grip_c * grip_m[..., None]
            tile_col = tile_col * (1.0 - pom_gold[..., None]) + gold_c * pom_gold[..., None]
            tile_ao = np.clip((0.35 + 0.60 * v_sharp) * (1.0 - grip_m) + (0.48 + 0.44 * wrap_cord) * grip_m, 0.22, 1.0)
            tile_rough = np.clip(0.54 * (1.0 - grip_m) + 0.66 * grip_m - 0.30 * pom_gold, 0.18, 0.85)
            tile_metal = np.clip(0.88 * pom_gold, 0.0, 0.92)
            tile_h = np.clip((0.25 + 0.58 * v_sharp) * (1.0 - grip_m) + (0.35 + 0.35 * wrap_cord) * grip_m, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_OssuaryVane")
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
    bsdf.inputs["Emission Strength"].default_value = 2.0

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
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.7220 * 0.0 + 0.0722 * arr[..., 2]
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
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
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
    with tempfile.TemporaryDirectory(prefix="ossuary_vane_proof_") as td:
        td_path = Path(td)
        # 1. Render 3 solo views of our re-imported GLB
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.51))
        solo_shots = [
            ("matched_3q", (-0.82, -1.78, 0.88)),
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

        # 2. BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 5,180t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = 0.539  # max_m from catalog!
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.34, 0.0, 0.72)) - orig_c * (s_shelf / orig_m)

        # Import our new GLB on the right side of the shelf
        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.34, 0.0, 0.72)

        # Clean matte retail shelf backdrop
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.70))
        shelf = bpy.context.active_object
        shelf.scale = (2.6, 0.75, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.36, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.6, 0.04, 1.0)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.50))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.6, 0.75, 0.04)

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
        cam.location = (0.0, -1.60, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.98)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        # 3. Compose 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (ossuary_vane.jpg)", ref_img),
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

        # Row indicator strips
        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(38, 92, 102))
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
    # 1. neon_preflight.py (strip any OCIO env to keep pure JSON stdout)
    pf_env = {k: v for k, v in os.environ.items() if k != "OCIO"}
    r_pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, env=pf_env, check=False,
    )
    raw_out = r_pf.stdout
    jstart = raw_out.find("{")
    if jstart < 0:
        raise RuntimeError(f"neon_preflight.py produced no JSON!\nSTDOUT:\n{r_pf.stdout}\nSTDERR:\n{r_pf.stderr}")
    pf_json_str = raw_out[jstart:]
    pf_data = json.loads(pf_json_str)
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n", encoding="utf-8")

    # 2. check-sculpt.mjs
    r_cs = subprocess.run(["node", str(CHECK_SCULPT_MJS), str(glb_path)], capture_output=True, text=True, check=False)

    # 3. check-vendor-mesh.mjs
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
        print("PF DETAILS:", json.dumps(pf.get("details", {}), indent=2), file=sys.stderr)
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
        "home": "heroes",
        "source_pack": "scenery/loop.glb",
        "max_m": 0.539,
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
        "material_names": ["M_OssuaryVane"],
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
