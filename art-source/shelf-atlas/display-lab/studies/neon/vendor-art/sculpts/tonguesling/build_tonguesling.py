#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Tonguesling (`tonguesling`)
Gallery Source #266 · Home: `ring` (`scenery/loop.glb`, max_m: 0.735, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,574 tris vs 3,496 raw -> ~55% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 42 watertight manifold outward-wound faceted shells -> 1 connected contact assembly:
  - Squat bulbous taupe-grey toad body (`body_core`) with acid-yellow dripping belly goo and bold
    magenta-pink cheek spirals flanking the wide-open manic grin
  - Twin bulging cream-ivory cartoon pie-cut eyes (`eye_r`, `eye_l`) framed by thick raspberry-pink
    eyelid arches (`eyelid_r`, `eyelid_l`)
  - Wide-open grinning mouth (`mouth_cavity`, `lip_upper`, `lip_lower`, blocky `teeth_upper`, and
    twin lower fangs `tooth_r`, `tooth_l`)
  - Massive raspberry-pink yellow-spotted coiling tongue (`tongue_wrap` looping tightly around chest
    and belly + `tongue_arch` soaring overhead in a scorpion-tail arc) terminating in a jagged
    acid-yellow barbed spearhead (`tongue_tip`, `barb_0..3`)
  - 4 chunky pink-and-yellow spotted head/dorsal warts (`wart_0..3`)
  - 4 squat toad legs (`leg_fr/fl/br/bl`), flat raspberry-pink webbed feet (`foot_fr/fl/br/bl`), and
    12 chunky flat-soled bone-ivory claws (`claw_*`) resting strictly flat on Z = 0.000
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tonguesling"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tonguesling.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tonguesling"
DISPLAY_NAME = "Tonguesling"
GALLERY_NUM = 266
CATEGORY = "Ring"
ORIGINAL_RAW_TRIS = 3496
ORIGINAL_DIMS_BLENDER = [0.763695, 0.690268, 1.000000]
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


def spiral_mask(dx: np.ndarray, dy: np.ndarray, turns: float = 2.0, width: float = 0.24,
                max_r: float = 0.92, flip: float = 1.0) -> np.ndarray:
    r = np.sqrt(dx * dx + dy * dy + 1e-8)
    ang = np.arctan2(dy, dx * flip)
    phase = r * turns - (ang / (2.0 * math.pi))
    dist = np.abs(phase - np.round(phase))
    band = 1.0 - smoothstep(width * 0.65, width * 1.15, dist)
    radial_fade = (1.0 - smoothstep(max_r * 0.80, max_r, r)) * smoothstep(0.05, 0.14, r)
    center_dot = 1.0 - smoothstep(0.11, 0.17, r)
    return np.clip(np.maximum(band * radial_fade, center_dot), 0.0, 1.0)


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


def make_closed_loft(rings: list, smooth: bool = False, smooth_caps: bool = False, v_vals: list = None):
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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 6, ref_up: Vector = Vector((0.0, 0.0, 1.0)),
                     seam_angle: float = 0.0, smooth: bool = False, smooth_caps: bool = False):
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
            p = pts[i] + b0 * (rx * math.cos(ang)) + b1 * (ry * math.sin(ang))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth_caps)


def make_faceted_ellipsoid(center: Vector, rx: float, ry: float, rz: float,
                           rot_euler: tuple = (0.0, 0.0, 0.0), n_rings: int = 4, n_seg: int = 6,
                           seam_angle: float = math.pi * 0.5, smooth: bool = False):
    rmat = Euler(rot_euler, "XYZ").to_matrix()
    rings = []
    for r in range(n_rings):
        lat = -0.80 * (math.pi * 0.5) + 1.60 * (math.pi * 0.5) * (r / (n_rings - 1))
        cl, sl = math.cos(lat), math.sin(lat)
        ring = []
        for s in range(n_seg):
            a = seam_angle + 2.0 * math.pi * s / n_seg
            local = Vector((rx * cl * math.cos(a), ry * cl * math.sin(a), rz * sl))
            p = center + (rmat @ local)
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth)


def make_dome_wart(base: Vector, direction: Vector, r_base: float, r_mid: float, r_tip: float,
                   height: float, n_seg: int = 5):
    d = direction.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.88 else Vector((1.0, 0.0, 0.0))
    u = (ref - d * ref.dot(d)).normalized()
    v = d.cross(u).normalized()
    rings = []
    for h, rad in [(0.0, r_base), (0.58 * height, r_mid), (height, r_tip)]:
        c = base + d * h
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + u * (rad * math.cos(a)) + v * (rad * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False)


def make_flat_claw(root_xy: tuple, dir_xy: tuple, length: float, w_root: float, w_tip: float,
                   h_root: float, h_tip: float):
    """Chunky 2-ring x 4-seg tapered bone-ivory claw resting strictly flat on Z = 0.000! (16 tris)"""
    r0 = Vector((root_xy[0], root_xy[1], 0.0))
    d = Vector((dir_xy[0], dir_xy[1], 0.0)).normalized()
    side = Vector((-d.y, d.x, 0.0))
    rings = []
    for t, w, h in [(0.0, w_root, h_root), (1.0, w_tip, h_tip)]:
        c = r0 + d * (t * length)
        p0 = c - side * (w * 0.52)
        p1 = c + side * (w * 0.52)
        p2 = c + side * (w * 0.36) + Vector((0.0, 0.0, h))
        p3 = c - side * (w * 0.36) + Vector((0.0, 0.0, h))
        rings.append([(p0.x, p0.y, 0.0), (p1.x, p1.y, 0.0), (p2.x, p2.y, p2.z), (p3.x, p3.y, p3.z)])
    return make_closed_loft(rings, smooth=False)


def make_sharp_barb(base: Vector, direction: Vector, up_hint: Vector, r_base: float, length: float):
    """Sharp 3-sided faceted spear barb (3 rings x 3 segs = 18 tris)."""
    d = direction.normalized()
    u = (up_hint - d * up_hint.dot(d)).normalized()
    v = d.cross(u).normalized()
    rings = []
    for t, r in [(0.0, r_base), (0.55, r_base * 0.55), (1.0, 0.005)]:
        c = base + d * (t * length)
        ring = []
        for s in range(3):
            a = 2.0 * math.pi * s / 3
            p = c + u * (r * math.cos(a)) + v * (r * 0.72 * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False)


# ---------------------------------------------------------------------------
# Tonguesling 3D Sculpt Assembly (42 Watertight Faceted Manifold Shells)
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
    # 1. SQUAT BULBOUS TOAD-FROG BODY (`body_core`)
    #    U = 0.50 is dead-center front (-Y) where cheek spirals & yellow belly goo sit!
    # =========================================================================
    body_spec = [
        # (z, yc, rx, ry)
        (0.085,  0.020, 0.165, 0.160),  # low squat rounded frog belly underside
        (0.180,  0.005, 0.258, 0.250),  # wide plump lower body
        (0.315,  0.000, 0.270, 0.262),  # chubby mid-torso hugged by tongue!
        (0.455,  0.002, 0.248, 0.242),  # upper chest / cheek jowls
        (0.575,  0.014, 0.208, 0.208),  # wide grinning face & snout
        (0.665,  0.035, 0.148, 0.156),  # frog brow & upper skull
        (0.718,  0.052, 0.068, 0.075),  # domed crown apex
    ]
    b_rings = []
    for z, yc, rx, ry in body_spec:
        ring = []
        for s in range(12):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 12
            ring.append((rx * math.cos(a), yc + ry * math.sin(a), z))
        b_rings.append(ring)
    add_shell("body_core", "toad_body", make_closed_loft(b_rings, smooth=False))

    # =========================================================================
    # 2. BIG CARTOON PIE-CUT EYES, RASPBERRY EYELIDS & WIDE OPEN GRINNING MOUTH
    # =========================================================================
    # Twin big bulging cream-ivory cartoon eyes perched atop the snout!
    add_shell("eye_r", "pie_eye", make_faceted_ellipsoid(
        Vector((-0.076, -0.158, 0.618)), 0.059, 0.056, 0.057,
        rot_euler=(-0.12, 0.08, 0.18), n_rings=4, n_seg=6, seam_angle=math.pi * 0.5, smooth=False
    ), meta={"side": "r"})
    add_shell("eye_l", "pie_eye", make_faceted_ellipsoid(
        Vector(( 0.076, -0.158, 0.618)), 0.059, 0.056, 0.057,
        rot_euler=(-0.12, -0.08, -0.18), n_rings=4, n_seg=6, seam_angle=math.pi * 0.5, smooth=False
    ), meta={"side": "l"})

    # Thick bright raspberry-pink arched eyelids hugging over each eye!
    lid_r_pts = [
        (-0.132, -0.140, 0.595),
        (-0.106, -0.168, 0.666),
        (-0.056, -0.170, 0.674),
        (-0.022, -0.164, 0.625),
    ]
    lid_l_pts = [(-x, y, z) for x, y, z in lid_r_pts]
    lid_rads = [(0.018, 0.018), (0.024, 0.022), (0.024, 0.022), (0.018, 0.018)]
    add_shell("eyelid_r", "pink_flesh", build_frame_tube(lid_r_pts, lid_rads, n_seg=5, smooth=False))
    add_shell("eyelid_l", "pink_flesh", build_frame_tube(lid_l_pts, lid_rads, n_seg=5, smooth=False))

    # Deep dark maroon-black open mouth interior cavity!
    cav_pts = [
        (-0.118, -0.164, 0.538),
        (-0.065, -0.198, 0.468),
        ( 0.000, -0.208, 0.452),
        ( 0.065, -0.198, 0.468),
        ( 0.118, -0.164, 0.538),
    ]
    add_shell("mouth_cavity", "mouth_dark", build_frame_tube(
        cav_pts, [(0.026, 0.032), (0.044, 0.058), (0.052, 0.066), (0.044, 0.058), (0.026, 0.032)],
        n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Thick raspberry-pink UPPER lip curving right below the bulging eyes (with nose-bridge bulge!)
    lip_u_pts = [
        (-0.145, -0.160, 0.562),
        (-0.088, -0.208, 0.556),
        ( 0.000, -0.228, 0.566),
        ( 0.088, -0.208, 0.556),
        ( 0.145, -0.160, 0.562),
    ]
    lip_u_rads = [(0.020, 0.019), (0.024, 0.022), (0.026, 0.024), (0.024, 0.022), (0.020, 0.019)]
    add_shell("lip_upper", "pink_flesh", build_frame_tube(
        lip_u_pts, lip_u_rads, n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Wide deep U-shaped raspberry-pink LOWER lip framing the open laughing maw!
    lip_l_pts = [
        (-0.142, -0.162, 0.552),
        (-0.106, -0.208, 0.448),
        ( 0.000, -0.230, 0.398),
        ( 0.106, -0.208, 0.448),
        ( 0.142, -0.162, 0.552),
    ]
    lip_l_rads = [(0.020, 0.019), (0.024, 0.022), (0.026, 0.024), (0.024, 0.022), (0.020, 0.019)]
    add_shell("lip_lower", "pink_flesh", build_frame_tube(
        lip_l_pts, lip_l_rads, n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Sculpted blocky bone-ivory UPPER tooth arch tucked cleanly beneath lip_upper!
    tu_pts = [
        (-0.108, -0.190, 0.532),
        (-0.056, -0.216, 0.526),
        ( 0.000, -0.226, 0.524),
        ( 0.056, -0.216, 0.526),
        ( 0.108, -0.190, 0.532),
    ]
    tu_rads = [(0.016, 0.024), (0.020, 0.030), (0.022, 0.032), (0.020, 0.030), (0.016, 0.024)]
    add_shell("teeth_upper", "blocky_teeth", build_frame_tube(
        tu_pts, tu_rads, n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Twin lower corner teeth flanking the emerging giant tongue!
    add_shell("tooth_r", "bone_ivory", make_dome_wart(
        Vector((-0.092, -0.200, 0.435)), Vector((0.18, -0.25, 0.95)), 0.020, 0.016, 0.010, 0.042, n_seg=3
    ))
    add_shell("tooth_l", "bone_ivory", make_dome_wart(
        Vector(( 0.092, -0.200, 0.435)), Vector((-0.18, -0.25, 0.95)), 0.020, 0.016, 0.010, 0.042, n_seg=3
    ))

    # =========================================================================
    # 3. 4 CHUNKY PINK-AND-YELLOW SPOTTED HEAD/DORSAL WARTS (`wart_0..3`)
    # =========================================================================
    wart_specs = [
        ("wart_0", (-0.015,  0.030, 0.665), (-0.06,  0.05, 1.00), 0.076, 0.068, 0.040, 0.098),  # central crown wart
        ("wart_1", (-0.148, -0.020, 0.580), (-0.65, -0.15, 0.74), 0.070, 0.062, 0.036, 0.092),  # right/viewer-left head wart!
        ("wart_2", ( 0.132,  0.015, 0.615), ( 0.58,  0.06, 0.81), 0.066, 0.056, 0.032, 0.084),  # left/viewer-right head wart!
        ("wart_3", ( 0.000,  0.175, 0.545), ( 0.00,  0.82, 0.58), 0.072, 0.062, 0.036, 0.088),  # upper back wart
    ]
    for wname, bxyz, dxyz, rb, rm, rt, wh in wart_specs:
        add_shell(wname, "spotted_wart", make_dome_wart(
            Vector(bxyz), Vector(dxyz), rb, rm, rt, wh, n_seg=5
        ))

    # =========================================================================
    # 4. GIANT COILING SPOTTED RASPBERRY-PINK TONGUE + JAGGED YELLOW BARBED TIP!
    #    Split into 2 cleanly overlapping shells (`tongue_wrap` + `tongue_arch`) so
    #    the 1.5-turn wrap & high overhead scorpion arch have 0 same-shell crossings!
    # =========================================================================
    # Shell A (`tongue_wrap`): emerges out of mouth, wraps snugly around chest/belly!
    wrap_pts = [
        ( 0.000, -0.148, 0.455),  # rooted deep inside open mouth cavity!
        ( 0.025, -0.238, 0.422),  # rolls thickly over lower lip
        ( 0.050, -0.302, 0.372),  # sweeps forward-outward from chin
        (-0.048, -0.316, 0.348),  # curves left (viewer's left, -X) across front chest!
        (-0.185, -0.280, 0.362),  # chunky upper chest coil
        (-0.286, -0.160, 0.402),  # wraps around character's right side (-X)
        (-0.292,  0.025, 0.432),  # sweeps toward back-left
        (-0.200,  0.220, 0.405),  # around rear-left back
        ( 0.000,  0.298, 0.348),  # across back (+Y)
        ( 0.210,  0.228, 0.305),  # curves around rear-right
        ( 0.298,  0.052, 0.278),  # right flank (+X, viewer's right)
        ( 0.280, -0.135, 0.248),  # sweeps forward into LOWER wrap!
        ( 0.160, -0.268, 0.215),  # lower front-right belly wrap
        ( 0.005, -0.302, 0.205),  # passes cleanly UNDER upper wrap across lower belly!
        (-0.155, -0.262, 0.228),  # lower front-left wrap
        (-0.270, -0.122, 0.268),  # meets rising scorpion arch root cleanly!
    ]
    wrap_rads = [
        (0.058, 0.042), (0.062, 0.046), (0.064, 0.050), (0.064, 0.054),
        (0.064, 0.056), (0.064, 0.056), (0.064, 0.056), (0.062, 0.054),
        (0.062, 0.054), (0.062, 0.054), (0.062, 0.054), (0.060, 0.052),
        (0.058, 0.050), (0.058, 0.050), (0.058, 0.050), (0.060, 0.052),
    ]
    add_shell("tongue_wrap", "spotted_tongue", build_frame_tube(
        wrap_pts, wrap_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Shell B (`tongue_arch`): rises powerfully from rear-left (-X, +Y) up to Z=1.00 and arcs forward over the head!
    arch_pts = [
        (-0.252,  0.045, 0.432),  # firmly welded into upper-back-left side of tongue_wrap & body_core!
        (-0.340,  0.060, 0.562),  # thick upward sweeping bend on viewer's left!
        (-0.358,  0.025, 0.712),  # bold faceted high outer bend (matches tonguesling.jpg!)
        (-0.290, -0.020, 0.852),  # curves inward over the head
        (-0.162, -0.055, 0.948),  # soaring overhead crest
        (-0.025, -0.080, 0.974),  # apex of scorpion tongue arch (~Z = 1.00!)
        ( 0.102, -0.105, 0.945),  # arcs forward-right above the face
        ( 0.195, -0.130, 0.888),  # tapers smoothly into yellow barbed spearhead!
        ( 0.242, -0.144, 0.842),  # collar anchored inside tongue_tip!
    ]
    arch_rads = [
        (0.066, 0.058), (0.068, 0.060), (0.066, 0.058), (0.060, 0.052),
        (0.054, 0.048), (0.048, 0.044), (0.044, 0.040), (0.040, 0.036), (0.036, 0.032),
    ]
    add_shell("tongue_arch", "spotted_tongue", build_frame_tube(
        arch_pts, arch_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Bold jagged acid-yellow barbed spearhead (`tongue_tip` + 4 chunky swept-back barbs `barb_0..3`)!
    tip_p0 = Vector((0.205, -0.134, 0.878))
    tip_dir = Vector((0.70, -0.24, -0.67)).normalized()
    tip_pts = [
        tip_p0,
        tip_p0 + tip_dir * 0.072,
        tip_p0 + tip_dir * 0.155,
        tip_p0 + tip_dir * 0.255,  # bold deadly spear point hovering in front-right above face!
    ]
    tip_rads = [(0.044, 0.056), (0.044, 0.062), (0.028, 0.038), (0.006, 0.006)]
    add_shell("tongue_tip", "venom_tip", build_frame_tube(
        tip_pts, tip_rads, n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # 4 bold chunky swept-back sawtooth barbs (2 upper edge, 2 lower edge) embedded cleanly into `tongue_tip`!
    tip_up = (Vector((0.0, 0.0, 1.0)) - tip_dir * tip_dir.z).normalized()
    tip_side = tip_dir.cross(tip_up).normalized()
    barb_specs = [
        ("barb_0", tip_p0 + tip_dir * 0.042, (-tip_dir * 0.42 + tip_up * 0.91), tip_side, 0.034, 0.088),
        ("barb_1", tip_p0 + tip_dir * 0.112, (-tip_dir * 0.40 + tip_up * 0.92), tip_side, 0.030, 0.078),
        ("barb_2", tip_p0 + tip_dir * 0.048, (-tip_dir * 0.46 - tip_up * 0.89), tip_side, 0.034, 0.086),
        ("barb_3", tip_p0 + tip_dir * 0.118, (-tip_dir * 0.42 - tip_up * 0.91), tip_side, 0.028, 0.074),
    ]
    for bname, bbase, bdir, bup, br, bl in barb_specs:
        add_shell(bname, "venom_tip", make_sharp_barb(bbase, bdir, bup, br, bl))

    # =========================================================================
    # 5. 4 SQUAT TOAD LEGS, FLAT PINK WEBBED FEET & 12 FLAT BONE-IVORY CLAWS (Z=0!)
    # =========================================================================
    leg_configs = [
        # (name, pts, foot_xy, claw_angles)
        ("fr", [(-0.155, -0.115, 0.205), (-0.238, -0.175, 0.135), (-0.235, -0.202, 0.030)],
         (-0.238, -0.214), [-2.35, -1.78, -1.22]),
        ("fl", [( 0.155, -0.115, 0.205), ( 0.238, -0.175, 0.135), ( 0.235, -0.202, 0.030)],
         ( 0.238, -0.214), [-1.92, -1.36, -0.78]),
        ("br", [(-0.165,  0.110, 0.225), (-0.278,  0.145, 0.155), (-0.272,  0.145, 0.030)],
         (-0.276,  0.135), [-2.78, -2.28, -1.78]),
        ("bl", [( 0.165,  0.110, 0.225), ( 0.278,  0.145, 0.155), ( 0.272,  0.145, 0.030)],
         ( 0.276,  0.135), [-1.36, -0.86, -0.36]),
    ]
    leg_rads = [(0.096, 0.088), (0.080, 0.076), (0.058, 0.058)]
    for tag, lpts, (fx, fy), c_angs in leg_configs:
        add_shell(f"leg_{tag}", "toad_leg", build_frame_tube(lpts, leg_rads, n_seg=6, smooth=False))
        # Flat raspberry-pink webbed foot pad resting strictly on Z = 0.000!
        f_rings = []
        for z, rx, ry in [(0.000, 0.078, 0.076), (0.036, 0.074, 0.072), (0.068, 0.054, 0.054)]:
            ring = []
            for s in range(6):
                a = 2.0 * math.pi * s / 6
                ring.append((fx + rx * math.cos(a), fy + ry * math.sin(a), z))
            f_rings.append(ring)
        add_shell(f"foot_{tag}", "pink_flesh", make_closed_loft(f_rings, smooth=False))
        # 3 chunky flat-soled bone-ivory claws radiating from foot pad (strictly Z = 0.000!)
        for ci, ang in enumerate(c_angs):
            dx, dy = math.cos(ang), math.sin(ang)
            clen = 0.078 if ci == 1 else 0.068
            add_shell(f"claw_{tag}_{ci}", "bone_ivory", make_flat_claw(
                (fx + dx * 0.038, fy + dy * 0.038), (dx, dy),
                length=clen, w_root=0.038, w_tip=0.022, h_root=0.044, h_tip=0.022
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

    # Row 1: Primary Hero Focal Shells — Swirl-Cheek Toad Body + Giant Spotted Coiling Tongue!
    layout["body_core"]   = (0.012, 0.672, 0.456, 0.988)
    layout["tongue_wrap"] = (0.472, 0.672, 0.742, 0.988)
    layout["tongue_arch"] = (0.758, 0.672, 0.988, 0.988)

    # Row 2: Pie-Cut Cartoon Eyes, Pink Eyelids, Grinning Lips & Upper Teeth (7 tiles, V = 0.480..0.656)
    place_row([
        "eye_r", "eye_l", "eyelid_r", "eyelid_l", "lip_upper", "lip_lower", "teeth_upper"
    ], 0.480, 0.656, gap_u=0.016)

    # Row 3: Mouth Cavity, Yellow Spear Tip, 4 Spotted Head Warts & 3 Squat Legs (9 tiles, V = 0.312..0.464)
    place_row([
        "mouth_cavity", "tongue_tip", "wart_0", "wart_1", "wart_2", "wart_3", "leg_fr", "leg_fl", "leg_br"
    ], 0.312, 0.464, gap_u=0.0155)

    # Row 4: 4th Leg, 4 Pink Feet, 2 Lower Fangs & 4 Spear Barbs (11 tiles, V = 0.158..0.296)
    place_row([
        "leg_bl", "foot_fr", "foot_fl", "foot_br", "foot_bl",
        "tooth_r", "tooth_l", "barb_0", "barb_1", "barb_2", "barb_3"
    ], 0.158, 0.296, gap_u=0.0153)

    # Row 5: All 12 Flat-Soled Bone-Ivory Claws (12 tiles, V = 0.012..0.142)
    place_row([
        "claw_fr_0", "claw_fr_1", "claw_fr_2",
        "claw_fl_0", "claw_fl_1", "claw_fl_2",
        "claw_br_0", "claw_br_1", "claw_br_2",
        "claw_bl_0", "claw_bl_1", "claw_bl_2",
    ], 0.012, 0.142, gap_u=0.0152)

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
# Procedural 4x1K Painterly Faceted PBR Texture Synthesis + 6px Gutter Dilation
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
    Paint 4x1024x1024 painterly wooden-carved Tonguesling textures:
    - Dusty taupe/mauve-grey mottled toad body with bright magenta-pink cheek spirals & acid-yellow goo drips
    - Rich raspberry-magenta coiling tongue & dorsal warts studded with glowing chartreuse-yellow spots
    - Vivid acid-yellow/gold mottled barbed spearhead
    - Warm cream-ivory cartoon eyeballs with glossy black pie-cut pupils
    - Weathered blocky bone-ivory teeth & claws
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.42, 0.36, 0.37), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.78, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    TAUPE_LIGHT   = np.array([0.510, 0.435, 0.445], dtype=np.float32)  # Dusty mauve-taupe toad highlight
    TAUPE_MID     = np.array([0.330, 0.275, 0.288], dtype=np.float32)  # Earthy dark greyish-brown toad body
    TAUPE_DARK    = np.array([0.175, 0.142, 0.155], dtype=np.float32)  # Deep charcoal-taupe mottling
    PINK_BRIGHT   = np.array([0.745, 0.165, 0.365], dtype=np.float32)  # Rich berry-raspberry tongue/lips!
    PINK_MID      = np.array([0.555, 0.095, 0.245], dtype=np.float32)  # Deep fleshy crimson-magenta tongue
    PINK_DARK     = np.array([0.300, 0.045, 0.135], dtype=np.float32)  # Shaded plum-crimson tongue underside
    ACID_YELLOW   = np.array([0.880, 0.830, 0.085], dtype=np.float32)  # Electric venomous chartreuse-yellow!
    ACID_OCHRE    = np.array([0.480, 0.415, 0.065], dtype=np.float32)  # Mottled olive-gold spear shading
    EYE_CREAM     = np.array([0.885, 0.825, 0.590], dtype=np.float32)  # Warm cream-ivory cartoon eyeball
    EYE_SHADE     = np.array([0.625, 0.540, 0.360], dtype=np.float32)  # Shaded eyeball rim
    PUPIL_BLACK   = np.array([0.040, 0.034, 0.040], dtype=np.float32)  # Glossy cartoon pie-cut black pupil
    BONE_LIGHT    = np.array([0.790, 0.715, 0.505], dtype=np.float32)  # Weathered bone-ivory teeth & claws
    BONE_DARK     = np.array([0.300, 0.240, 0.148], dtype=np.float32)  # Dark tooth crevices & claw roots
    MOUTH_DARK    = np.array([0.105, 0.028, 0.042], dtype=np.float32)  # Deep maroon-black mouth interior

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

        seed = 6300 + idx * 41
        wrap = role in ("toad_body", "toad_leg", "pie_eye", "pink_flesh", "spotted_wart", "spotted_tongue", "venom_tip")
        broad_n = fbm_2d(U, V, 6.0, 6.0, 3, seed + 5, wrap_u=wrap)
        mottle_n = fbm_2d(U, V, 14.0, 14.0, 3, seed + 17, wrap_u=wrap)
        brush_n = fbm_2d(U, V, 32.0, 32.0, 2, seed + 29, wrap_u=wrap)
        dab = 0.58 * mottle_n + 0.42 * np.floor(mottle_n * 5.0) / 5.0

        # Shared painterly dusty taupe-grey toad skin base
        t_sk = np.clip(0.25 + 0.55 * dab + 0.25 * broad_n, 0.0, 1.0)
        dark_patch = smoothstep(0.54, 0.76, (1.0 - broad_n) * 0.75 + (1.0 - mottle_n) * 0.35)
        taupe_base = TAUPE_MID * (1.0 - t_sk[..., None]) + TAUPE_LIGHT * t_sk[..., None]
        taupe_base = taupe_base * (1.0 - 0.75 * dark_patch[..., None]) + TAUPE_DARK * (0.75 * dark_patch[..., None])
        taupe_base = taupe_base * (0.86 + 0.28 * brush_n[..., None])

        # Shared fleshy raspberry-pink base
        t_pk = np.clip(0.25 + 0.52 * dab + 0.25 * broad_n, 0.0, 1.0)
        pink_base = PINK_MID * (1.0 - t_pk[..., None]) + PINK_BRIGHT * t_pk[..., None]
        pink_base = pink_base * (1.0 - 0.48 * dark_patch[..., None]) + PINK_DARK * (0.48 * dark_patch[..., None])
        pink_base = pink_base * (0.88 + 0.24 * brush_n[..., None])

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.78, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "toad_body":
            # U = 0.50 is dead-center front (-Y)!
            sw_r = spiral_mask((U - 0.355) / 0.072, (V - 0.585) / 0.088, turns=1.95, width=0.25, max_r=0.95, flip=1.0)
            sw_l = spiral_mask((U - 0.645) / 0.072, (V - 0.585) / 0.088, turns=1.95, width=0.25, max_r=0.95, flip=-1.0)
            sw_both = np.clip(np.maximum(sw_r, sw_l), 0.0, 1.0)

            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            drip_h = 0.22 + 0.12 * np.sin(U * 14.0 * 2.0 * math.pi + 0.5) + 0.07 * np.sin(U * 23.0 * 2.0 * math.pi)
            goo_band = (1.0 - smoothstep(drip_h - 0.03, drip_h + 0.03, vn)) * smoothstep(0.02, 0.10, vn)
            goo_mask = goo_band * smoothstep(0.32, 0.58, mottle_n * 0.7 + 0.35)
            flank_spots = smoothstep(0.75, 0.85, value_noise_2d(U, V, 12.0, 9.0, seed + 83, wrap_u=True)) * (1.0 - smoothstep(0.42, 0.58, vn))

            col = taupe_base * (1.0 - 0.90 * sw_both[..., None]) + PINK_BRIGHT * (0.90 * sw_both[..., None])
            col = col * (1.0 - 0.72 * flank_spots[..., None]) + PINK_MID * (0.72 * flank_spots[..., None])
            col = col * (1.0 - 0.82 * goo_mask[..., None]) + ACID_YELLOW * (0.82 * goo_mask[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * dab - 0.12 * sw_both, 0.28, 1.0)
            tile_rough = np.clip(0.80 - 0.28 * goo_mask + 0.10 * (1.0 - brush_n), 0.42, 0.94)
            tile_h = np.clip(0.44 + 0.28 * dab + 0.18 * brush_n + 0.14 * goo_mask - 0.10 * sw_both, 0.0, 1.0)

        elif role == "toad_leg":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            dk = np.sqrt(((U - 0.50) / 0.24) ** 2 + ((vn - 0.52) / 0.22) ** 2)
            k_pink = 1.0 - smoothstep(0.62, 0.95, dk)
            k_yel = 1.0 - smoothstep(0.24, 0.52, dk)
            col = taupe_base * (1.0 - 0.88 * k_pink[..., None]) + PINK_BRIGHT * (0.88 * k_pink[..., None])
            col = col * (1.0 - 0.90 * k_yel[..., None]) + ACID_YELLOW * (0.90 * k_yel[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.38 * dab, 0.28, 1.0)
            tile_rough = np.clip(0.80 + 0.12 * (1.0 - brush_n), 0.62, 0.94)
            tile_h = np.clip(0.44 + 0.26 * dab + 0.22 * k_pink + 0.14 * brush_n, 0.0, 1.0)

        elif role == "pie_eye":
            ex = (U - 0.50) / 0.175
            ey = (V - 0.50) / 0.225
            er = np.sqrt(ex * ex + ey * ey)
            px = ex + (0.14 if sm["meta"].get("side") == "r" else -0.14)
            py = ey + 0.06
            pr = np.sqrt(px * px + py * py + 1e-8)
            pang = np.arctan2(py, px)
            in_wedge = (pang > 0.30) & (pang < 1.12)
            pupil = (1.0 - smoothstep(0.42, 0.52, pr)) * (~in_wedge).astype(np.float32)

            t_e = np.clip(1.0 - smoothstep(0.30, 1.45, er) + 0.12 * dab, 0.0, 1.0)
            eye_c = EYE_SHADE * (1.0 - t_e[..., None]) + EYE_CREAM * t_e[..., None]
            tile_col = eye_c * (1.0 - 0.96 * pupil[..., None]) + PUPIL_BLACK * (0.96 * pupil[..., None])
            tile_ao = np.clip(0.70 + 0.26 * t_e - 0.35 * pupil, 0.22, 1.0)
            tile_rough = np.clip(0.42 * (1.0 - pupil) + 0.16 * pupil, 0.14, 0.72)
            tile_h = np.clip(0.56 + 0.14 * brush_n - 0.16 * pupil, 0.0, 1.0)

        elif role == "pink_flesh":
            tile_col = pink_base
            if name == "lip_upper":
                vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
                n1 = 1.0 - smoothstep(0.028, 0.052, np.sqrt(((vn - 0.45) * 1.4) ** 2 + ((U - 0.50) * 1.2) ** 2))
                n2 = 1.0 - smoothstep(0.028, 0.052, np.sqrt(((vn - 0.55) * 1.4) ** 2 + ((U - 0.50) * 1.2) ** 2))
                nost = np.clip(np.maximum(n1, n2), 0.0, 1.0)
                tile_col = tile_col * (1.0 - 0.92 * nost[..., None]) + MOUTH_DARK * (0.92 * nost[..., None])
            tile_ao = np.clip(0.54 + 0.40 * dab, 0.26, 1.0)
            tile_rough = np.clip(0.54 + 0.20 * (1.0 - dab), 0.38, 0.82)
            tile_h = np.clip(0.44 + 0.30 * dab + 0.18 * brush_n, 0.0, 1.0)

        elif role == "spotted_wart":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            yel_tip = smoothstep(0.62, 0.88, vn + 0.10 * (mottle_n - 0.5))
            yel_tip = np.maximum(yel_tip, smoothstep(0.86, 0.90, V))
            tile_col = pink_base * (1.0 - 0.88 * yel_tip[..., None]) + ACID_YELLOW * (0.88 * yel_tip[..., None])
            tile_ao = np.clip(0.56 + 0.38 * dab, 0.28, 1.0)
            tile_rough = np.clip(0.58 - 0.18 * yel_tip + 0.12 * (1.0 - brush_n), 0.34, 0.84)
            tile_h = np.clip(0.44 + 0.32 * dab + 0.18 * yel_tip, 0.0, 1.0)

        elif role == "spotted_tongue":
            # Aspect-ratio-matched discrete round chartreuse-yellow polka spots on deep raspberry-pink tongue!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Tile grid matched to real physical circumference (~0.35) vs arc length (~2.3 wrap / ~1.3 arch)!
            nu = 3.0
            nv = 18.0 if name == "tongue_wrap" else 10.0
            gu = U * nu
            gv = vn * nv
            iu = np.floor(gu).astype(np.int64) % int(nu)
            iv = np.floor(gv).astype(np.int64)
            fu = gu - np.floor(gu)
            fv = gv - np.floor(gv)
            # Jitter spot center deterministically per cell!
            jx = 0.28 + 0.44 * _hash2(iu, iv, seed + 131)
            jy = 0.28 + 0.44 * _hash2(iu, iv, seed + 197)
            has_spot = (_hash2(iu, iv, seed + 251) > 0.36).astype(np.float32)
            sr = 0.16 + 0.16 * _hash2(iu, iv, seed + 307)
            dist = np.sqrt((fu - jx) ** 2 + (fv - jy) ** 2)
            yel_spots = (1.0 - smoothstep(sr * 0.65, sr * 1.10, dist)) * has_spot
            halo = (1.0 - smoothstep(sr * 0.95, sr * 1.65, dist)) * has_spot

            t_col = pink_base * (1.0 - 0.35 * halo[..., None]) + PINK_BRIGHT * (0.35 * halo[..., None])
            tile_col = t_col * (1.0 - 0.90 * yel_spots[..., None]) + ACID_YELLOW * (0.90 * yel_spots[..., None])
            tile_ao = np.clip(0.54 + 0.38 * dab + 0.10 * yel_spots, 0.26, 1.0)
            tile_rough = np.clip(0.48 + 0.22 * (1.0 - dab) - 0.12 * yel_spots, 0.30, 0.78)
            tile_h = np.clip(0.42 + 0.24 * dab + 0.28 * yel_spots + 0.12 * brush_n, 0.0, 1.0)

        elif role == "venom_tip":
            # Vivid mottled acid-yellow/gold barbed spearhead (with ultra-subtle 0.08 toxic sheen in emissive!)
            t_v = np.clip(0.28 + 0.52 * dab + 0.24 * broad_n, 0.0, 1.0)
            col = ACID_OCHRE * (1.0 - t_v[..., None]) + ACID_YELLOW * t_v[..., None]
            col = col * (0.88 + 0.24 * brush_n[..., None])
            tile_col = col
            tile_em = ACID_YELLOW * (t_v[..., None] * 0.08)
            tile_ao = np.clip(0.62 + 0.34 * dab, 0.30, 1.0)
            tile_rough = np.clip(0.40 + 0.26 * (1.0 - dab), 0.26, 0.76)
            tile_h = np.clip(0.44 + 0.32 * dab + 0.18 * brush_n, 0.0, 1.0)

        elif role == "blocky_teeth":
            # 5 chunky rectangular weathered ivory teeth separated by crisp dark seams along V!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            tooth_phase = vn * 5.0
            seam = 1.0 - smoothstep(0.05, 0.13, np.abs(tooth_phase - np.round(tooth_phase)))
            t_col = BONE_LIGHT * (0.82 + 0.26 * dab[..., None]) * (0.90 + 0.20 * brush_n[..., None])
            tile_col = t_col * (1.0 - 0.88 * seam[..., None]) + BONE_DARK * (0.88 * seam[..., None])
            tile_ao = np.clip(0.84 - 0.58 * seam, 0.18, 1.0)
            tile_rough = np.clip(0.56 + 0.22 * seam, 0.40, 0.86)
            tile_h = np.clip(0.68 - 0.46 * seam + 0.12 * brush_n, 0.0, 1.0)

        elif role == "bone_ivory":
            # Weathered carved bone-ivory claws & lower fangs (slightly darker at base root, pale ivory tips!)
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            t_b = np.clip(0.25 + 0.55 * vn + 0.22 * dab, 0.0, 1.0)
            tile_col = BONE_DARK * (1.0 - t_b[..., None]) + BONE_LIGHT * t_b[..., None]
            tile_col = tile_col * (0.90 + 0.20 * brush_n[..., None])
            tile_ao = np.clip(0.58 + 0.38 * vn, 0.28, 1.0)
            tile_rough = np.clip(0.62 + 0.20 * (1.0 - brush_n), 0.44, 0.88)
            tile_h = np.clip(0.46 + 0.28 * dab + 0.18 * brush_n, 0.0, 1.0)

        elif role == "mouth_dark":
            tile_col = MOUTH_DARK * (0.75 + 0.35 * mottle_n[..., None])
            tile_ao = np.full((h_px, w_px), 0.20, dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.86, dtype=np.float32)
            tile_h = np.full((h_px, w_px), 0.28, dtype=np.float32)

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

    mat = bpy.data.materials.new("M_Tonguesling")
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
    bg_env.inputs["Strength"].default_value = 0.76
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.48), 220.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 115.0, 2.4, (0.94, 0.96, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.52), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="tonguesling_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.48))
        solo_shots = [
            ("matched_3q", (-1.05, -1.78, 0.72)),
            ("front",      ( 0.00, -2.05, 0.54)),
            ("side_back",  ( 1.50,  1.40, 0.68)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 3,496t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = 0.735  # max_m from catalog!
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.38, 0.0, 0.72)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.38, 0.0, 0.72)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.70))
        shelf = bpy.context.active_object
        shelf.scale = (2.8, 0.95, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.46, 1.20))
        backwall = bpy.context.active_object
        backwall.scale = (2.8, 0.04, 1.1)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.62))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.8, 0.95, 0.04)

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
        cam.rotation_euler = (Vector((0.0, 0.0, 1.04)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (tonguesling.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(198, 48, 102))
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

    print(f"[1/6] Sculpting {DISPLAY_NAME} ({MODEL_ID}) watertight faceted shells...")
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
        "home": "ring",
        "source_pack": "scenery/loop.glb",
        "max_m": 0.735,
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
        "material_names": ["M_Tonguesling"],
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
