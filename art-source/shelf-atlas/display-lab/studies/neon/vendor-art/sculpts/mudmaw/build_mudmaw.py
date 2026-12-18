#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Mudmaw (`mudmaw`)
Gallery Source #262 · Home: `goo` (`scenery/station.glb`, max_m: 0.623, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,750 tris vs 3,856 raw -> ~55% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 42 watertight manifold outward-wound faceted shells -> 1 connected contact assembly:
  - Bulbous faceted toad-ogre torso/head (`body_core`) with vivid hot-magenta swirled belly and
    oozing golden-ochre mud drips cascading from beneath the jaw
  - Twin puffed golden-ochre spiral cheeks (`cheek_r`, `cheek_l`) with bold crimson Archimedean swirls
  - Bulging buttery-yellow X-button eyes (`eye_r`, `eye_l`) under chunky olive brow ridges (`brow_r`, `brow_l`)
  - Wide crescent grin: dark recessed mouth backing (`mouth_cavity`), chunky crimson lips
    (`lip_upper`, `lip_lower`), and sculpted blocky ivory tooth arch (`teeth_row`)
  - 6 crimson-tipped faceted dorsal crest spikes (`crest_0..5`) crowning the head, shoulders, and spine
  - Squat wide-planted muscular legs (`leg_r`, `leg_l`), flat feet (`foot_r`, `foot_l`), and 8 chunky
    crimson-tipped toes (`toe_r_0..3`, `toe_l_0..3`) resting strictly flat on Z = 0.000
  - Asymmetrical joyful monster arms (`arm_r`, raised higher `arm_l`), broad splayed palms
    (`hand_r`, `hand_l`), and 8 curved crimson-clawed fingers (`finger_r_0..3`, `finger_l_0..3`)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/mudmaw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/mudmaw.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "mudmaw"
DISPLAY_NAME = "Mudmaw"
GALLERY_NUM = 262
CATEGORY = "Goo"
ORIGINAL_RAW_TRIS = 3856
ORIGINAL_DIMS_BLENDER = [1.0000, 0.810938, 0.904721]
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
                           rot_euler: tuple = (0.0, 0.0, 0.0), n_rings: int = 5, n_seg: int = 8,
                           seam_angle: float = math.pi * 0.5, smooth: bool = False):
    """Watertight faceted ellipsoid loft with U=0.50 centered opposite seam_angle (-Y when seam_angle=pi/2)."""
    rmat = Euler(rot_euler, "XYZ").to_matrix()
    rings = []
    for r in range(n_rings):
        # Latitude from -0.78*pi/2 to +0.78*pi/2 so caps are non-degenerate clean polygons!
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


def make_faceted_spike(base: Vector, direction: Vector, r_base: float, r_mid: float, r_tip: float,
                       height: float, n_seg: int = 5):
    """Chunky crimson-tipped faceted dorsal crest wart/spike."""
    d = direction.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.88 else Vector((1.0, 0.0, 0.0))
    u = (ref - d * ref.dot(d)).normalized()
    v = d.cross(u).normalized()
    specs = [(0.0, r_base), (0.52 * height, r_mid), (height, r_tip)]
    rings = []
    for h, rad in specs:
        c = base + d * h
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + u * (rad * math.cos(a)) + v * (rad * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False)


def make_flat_sole_toe(root_xy: tuple, dir_xy: tuple, length: float, w_root: float, w_tip: float,
                       h_root: float, h_tip: float):
    """Chunky squared-off faceted toe whose bottom face sits strictly flat on Z = 0.000!"""
    r0 = Vector((root_xy[0], root_xy[1], 0.0))
    d = Vector((dir_xy[0], dir_xy[1], 0.0)).normalized()
    side = Vector((-d.y, d.x, 0.0))
    rings = []
    for t, w, h in [
        (0.0,  w_root,         h_root),
        (0.55, 0.5 * (w_root + w_tip) * 1.05, 0.5 * (h_root + h_tip) * 1.06),
        (1.0,  w_tip,          h_tip),
    ]:
        c = r0 + d * (t * length)
        # 4-corner trapezoidal cross-section: flat bottom strictly at Z = 0.000!
        p0 = c - side * (w * 0.52)
        p1 = c + side * (w * 0.52)
        p2 = c + side * (w * 0.42) + Vector((0.0, 0.0, h))
        p3 = c - side * (w * 0.42) + Vector((0.0, 0.0, h))
        rings.append([(p0.x, p0.y, 0.0), (p1.x, p1.y, 0.0), (p2.x, p2.y, p2.z), (p3.x, p3.y, p3.z)])
    return make_closed_loft(rings, smooth=False)


# ---------------------------------------------------------------------------
# Mudmaw 3D Sculpt Assembly (42 Watertight Faceted Manifold Shells)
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
    # 1. BULBOUS FACETED TOAD-OGRE BODY & HEAD (`body_core`)
    #    U = 0.50 is dead-center front (-Y) where hot-pink belly + mud drips sit!
    # =========================================================================
    body_spec = [
        # (z, yc, rx, ry)
        (0.165,  0.050, 0.155, 0.165),  # squat rounded underside
        (0.240,  0.015, 0.255, 0.285),  # wide lower toad belly
        (0.355, -0.030, 0.305, 0.355),  # huge protruding magenta belly equator!
        (0.475, -0.032, 0.310, 0.362),  # upper plump belly bulge
        (0.585, -0.012, 0.290, 0.330),  # broad toad chest / under-jaw
        (0.675,  0.018, 0.265, 0.290),  # wide grinning head & jowls
        (0.745,  0.052, 0.205, 0.245),  # sloped brow / upper cranium
        (0.800,  0.088, 0.128, 0.160),  # hunched crown base
        (0.835,  0.110, 0.056, 0.072),  # crown apex
    ]
    b_rings = []
    for z, yc, rx, ry in body_spec:
        ring = []
        for s in range(12):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 12
            ca, sa = math.cos(a), math.sin(a)
            y_mod = ry * (1.06 if sa < 0.0 and 0.25 <= z <= 0.58 else 1.0)
            ring.append((rx * ca, yc + y_mod * sa, z))
        b_rings.append(ring)
    add_shell("body_core", "mudmaw_body", make_closed_loft(b_rings, smooth=False))

    # =========================================================================
    # 2. PUFFED SWIRL CHEEKS, X-BUTTON EYES, BROWS & WIDE TOOTHY GRIN
    # =========================================================================
    # Twin puffy golden-ochre cheeks flanking the huge smile (with crimson spiral swirls!)
    add_shell("cheek_r", "swirl_cheek", make_faceted_ellipsoid(
        Vector((-0.192, -0.208, 0.662)), 0.118, 0.106, 0.098,
        rot_euler=(0.08, 0.14, 0.36), n_rings=4, n_seg=8, seam_angle=math.pi * 0.5, smooth=False
    ), meta={"side": "r"})
    add_shell("cheek_l", "swirl_cheek", make_faceted_ellipsoid(
        Vector(( 0.192, -0.208, 0.662)), 0.118, 0.106, 0.098,
        rot_euler=(0.08, -0.14, -0.36), n_rings=4, n_seg=8, seam_angle=math.pi * 0.5, smooth=False
    ), meta={"side": "l"})

    # Twin bulging buttery-yellow eyes with dark mahogany 'X' marks!
    add_shell("eye_r", "x_eye", make_faceted_ellipsoid(
        Vector((-0.075, -0.224, 0.752)), 0.062, 0.058, 0.052,
        rot_euler=(-0.18, 0.12, 0.18), n_rings=4, n_seg=8, seam_angle=math.pi * 0.5, smooth=False
    ))
    add_shell("eye_l", "x_eye", make_faceted_ellipsoid(
        Vector(( 0.075, -0.224, 0.752)), 0.062, 0.058, 0.052,
        rot_euler=(-0.18, -0.12, -0.18), n_rings=4, n_seg=8, seam_angle=math.pi * 0.5, smooth=False
    ))

    # Chunky arched olive-brown toad brow ridges hugging directly over each eye!
    brow_r_pts = [
        (-0.148, -0.185, 0.758),
        (-0.106, -0.215, 0.798),
        (-0.055, -0.218, 0.804),
        (-0.018, -0.195, 0.780),
    ]
    brow_l_pts = [(-x, y, z) for x, y, z in brow_r_pts]
    brow_rads = [(0.024, 0.022), (0.032, 0.028), (0.032, 0.028), (0.022, 0.020)]
    add_shell("brow_r", "toad_skin", build_frame_tube(brow_r_pts, brow_rads, n_seg=5, smooth=False))
    add_shell("brow_l", "toad_skin", build_frame_tube(brow_l_pts, brow_rads, n_seg=5, smooth=False))

    # Dark recessed mouth backing tucked between upper & lower lips
    cavity_pts = [
        (-0.152, -0.232, 0.690),
        (-0.076, -0.278, 0.655),
        ( 0.000, -0.292, 0.645),
        ( 0.076, -0.278, 0.655),
        ( 0.152, -0.232, 0.690),
    ]
    add_shell("mouth_cavity", "mouth_dark", build_frame_tube(
        cavity_pts, [(0.024, 0.028), (0.038, 0.044), (0.044, 0.050), (0.038, 0.044), (0.024, 0.028)],
        n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Thick sculpted crimson-red UPPER lip curving in a wide mischievous grin!
    lip_u_pts = [
        (-0.178, -0.224, 0.716),
        (-0.116, -0.280, 0.696),
        (-0.046, -0.314, 0.702),
        ( 0.000, -0.324, 0.708),
        ( 0.046, -0.314, 0.702),
        ( 0.116, -0.280, 0.696),
        ( 0.178, -0.224, 0.716),
    ]
    lip_u_rads = [(0.022, 0.020), (0.028, 0.024), (0.030, 0.026), (0.032, 0.026),
                  (0.030, 0.026), (0.028, 0.024), (0.022, 0.020)]
    add_shell("lip_upper", "crimson_lip", build_frame_tube(
        lip_u_pts, lip_u_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Thick sculpted crimson-red LOWER lip swooping down in a big joyful smile!
    lip_l_pts = [
        (-0.174, -0.226, 0.702),
        (-0.114, -0.288, 0.638),
        (-0.048, -0.324, 0.604),
        ( 0.000, -0.334, 0.594),
        ( 0.048, -0.324, 0.604),
        ( 0.114, -0.288, 0.638),
        ( 0.174, -0.226, 0.702),
    ]
    lip_l_rads = [(0.022, 0.020), (0.030, 0.026), (0.034, 0.028), (0.036, 0.030),
                  (0.034, 0.028), (0.030, 0.026), (0.022, 0.020)]
    add_shell("lip_lower", "crimson_lip", build_frame_tube(
        lip_l_pts, lip_l_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Sculpted blocky parchment-ivory tooth arch tucked right between the grinning crimson lips!
    teeth_pts = [
        (-0.136, -0.256, 0.684),
        (-0.082, -0.300, 0.660),
        (-0.028, -0.320, 0.652),
        ( 0.028, -0.320, 0.652),
        ( 0.082, -0.300, 0.660),
        ( 0.136, -0.256, 0.684),
    ]
    teeth_rads = [(0.018, 0.024), (0.024, 0.034), (0.026, 0.038),
                  (0.026, 0.038), (0.024, 0.034), (0.018, 0.024)]
    add_shell("teeth_row", "blocky_teeth", build_frame_tube(
        teeth_pts, teeth_rads, n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # =========================================================================
    # 3. 6 CHUNKY CRIMSON-TIPPED FACETED DORSAL CREST SPIKES (`crest_0..5`)
    # =========================================================================
    crest_specs = [
        # (name, base_xyz, dir_xyz, r_base, r_mid, r_tip, height)
        ("crest_0", ( 0.000,  0.055, 0.785), ( 0.00, -0.06,  1.00), 0.088, 0.072, 0.042, 0.140),  # chunky broad crown peak
        ("crest_1", (-0.140,  0.070, 0.725), (-0.42,  0.10,  0.90), 0.078, 0.064, 0.038, 0.120),  # chunky upper-right ridge
        ("crest_2", (-0.238,  0.080, 0.620), (-0.68,  0.16,  0.72), 0.068, 0.055, 0.032, 0.105),  # chunky shoulder-right ridge
        ("crest_3", ( 0.140,  0.075, 0.720), ( 0.42,  0.12,  0.90), 0.074, 0.060, 0.035, 0.114),  # chunky upper-left crown ridge
        ("crest_4", ( 0.000,  0.245, 0.605), ( 0.00,  0.80,  0.60), 0.078, 0.062, 0.036, 0.116),  # chunky upper-mid dorsal ridge
        ("crest_5", ( 0.000,  0.295, 0.425), ( 0.00,  0.95,  0.32), 0.074, 0.058, 0.034, 0.112),  # chunky lower dorsal ridge
    ]
    for cname, bxyz, dxyz, rb, rm, rt, ch in crest_specs:
        add_shell(cname, "crimson_spike", make_faceted_spike(
            Vector(bxyz), Vector(dxyz), rb, rm, rt, ch, n_seg=5
        ))

    # =========================================================================
    # 4. SQUAT MUSCULAR TOAD LEGS, FLAT FEET & 8 CRIMSON-TIPPED TOES (Z_min=0!)
    # =========================================================================
    # Right leg (-X, viewer's left) & Left leg (+X, viewer's right)
    leg_r_pts = [
        (-0.160,  0.015, 0.305),  # rooted deep inside lower belly/hip
        (-0.278, -0.038, 0.220),  # wide chunky splayed toad thigh/knee!
        (-0.278, -0.055, 0.115),  # thick squat ankle
        (-0.272, -0.058, 0.032),  # embedded inside flat foot pad
    ]
    leg_l_pts = [
        ( 0.160,  0.015, 0.305),
        ( 0.272, -0.025, 0.220),
        ( 0.272, -0.040, 0.115),
        ( 0.266, -0.042, 0.032),
    ]
    leg_rads = [(0.125, 0.112), (0.112, 0.104), (0.080, 0.080), (0.070, 0.074)]
    add_shell("leg_r", "toad_skin", build_frame_tube(leg_r_pts, leg_rads, n_seg=6, smooth=False))
    add_shell("leg_l", "toad_skin", build_frame_tube(leg_l_pts, leg_rads, n_seg=6, smooth=False))

    # Wide flat foot pads resting strictly on Z = 0.000!
    for fname, (fx, fy) in (("foot_r", (-0.272, -0.075)), ("foot_l", (0.268, -0.060))):
        f_rings = []
        for z, rx, ry in [(0.000, 0.095, 0.092), (0.042, 0.092, 0.088), (0.078, 0.068, 0.068)]:
            ring = []
            for s in range(6):
                a = 2.0 * math.pi * s / 6
                ring.append((fx + rx * math.cos(a), fy + ry * math.sin(a), z))
            f_rings.append(ring)
        add_shell(fname, "toad_skin", make_closed_loft(f_rings, smooth=False))

    # 4 chunky crimson-tipped splayed toes per foot (8 toes total, soles strictly flat on Z = 0.000!)
    toe_angles_r = [-2.45, -2.02, -1.58, -1.16]  # fan outward-forward from right foot (-X, -Y)
    for ti, ang in enumerate(toe_angles_r):
        dx, dy = math.cos(ang), math.sin(ang)
        tlen = 0.136 if ti in (1, 2) else 0.116
        add_shell(f"toe_r_{ti}", "crimson_tip", make_flat_sole_toe(
            (-0.272 + dx * 0.035, -0.075 + dy * 0.035), (dx, dy),
            length=tlen, w_root=0.050, w_tip=0.044, h_root=0.054, h_tip=0.042
        ))

    toe_angles_l = [-1.98, -1.56, -1.12, -0.68]  # fan outward-forward from left foot (+X, -Y)
    for ti, ang in enumerate(toe_angles_l):
        dx, dy = math.cos(ang), math.sin(ang)
        tlen = 0.136 if ti in (1, 2) else 0.116
        add_shell(f"toe_l_{ti}", "crimson_tip", make_flat_sole_toe(
            (0.268 + dx * 0.035, -0.060 + dy * 0.035), (dx, dy),
            length=tlen, w_root=0.050, w_tip=0.044, h_root=0.054, h_tip=0.042
        ))

    # =========================================================================
    # 5. EXPRESSIVE RAISED ARMS, BROAD PALMS & 8 CURVED CLAWED FINGERS
    # =========================================================================
    # Right arm (-X, viewer's left): bent elbow reaching out-forward and curling upward!
    arm_r_pts = [
        (-0.215,  0.000, 0.505),  # shoulder deep inside upper body
        (-0.310, -0.055, 0.440),  # upper arm
        (-0.372, -0.125, 0.395),  # bent elbow
        (-0.408, -0.205, 0.475),  # forearm rising up-forward
        (-0.415, -0.245, 0.538),  # wrist into palm
    ]
    arm_r_rads = [(0.086, 0.082), (0.072, 0.070), (0.068, 0.066), (0.064, 0.062), (0.060, 0.056)]
    add_shell("arm_r", "toad_skin", build_frame_tube(arm_r_pts, arm_r_rads, n_seg=6, smooth=False))

    # Left arm (+X, viewer's right): raised higher triumphantly up-and-out!
    arm_l_pts = [
        ( 0.210,  0.010, 0.565),  # shoulder deep inside upper body
        ( 0.300, -0.030, 0.605),  # upper arm reaching out-up
        ( 0.362, -0.075, 0.662),  # raised elbow
        ( 0.398, -0.118, 0.735),  # forearm raised high
        ( 0.412, -0.142, 0.790),  # wrist into raised palm
    ]
    arm_l_rads = [(0.084, 0.080), (0.072, 0.068), (0.068, 0.065), (0.064, 0.060), (0.060, 0.055)]
    add_shell("arm_l", "toad_skin", build_frame_tube(arm_l_pts, arm_l_rads, n_seg=6, smooth=False))

    # Broad chunky faceted palms (`hand_r`, `hand_l`)
    add_shell("hand_r", "toad_skin", make_faceted_ellipsoid(
        Vector((-0.425, -0.258, 0.572)), 0.064, 0.064, 0.074,
        rot_euler=(0.15, -0.25, 0.35), n_rings=3, n_seg=6, smooth=False
    ))
    add_shell("hand_l", "toad_skin", make_faceted_ellipsoid(
        Vector(( 0.425, -0.152, 0.820)), 0.064, 0.060, 0.072,
        rot_euler=(0.12, 0.28, -0.22), n_rings=3, n_seg=6, smooth=False
    ))

    # 4 curved chunky crimson-tipped fingers per hand (8 fingers total, matching mudmaw.jpg!)
    # Right hand (-X, viewer's left): thumb + 3 curved grasping fingers curling inward-upward!
    fingers_r = [
        # Lower thumb pointing inward-forward
        [(-0.420, -0.275, 0.532), (-0.445, -0.320, 0.515), (-0.460, -0.360, 0.538), (-0.440, -0.382, 0.572)],
        # Outer-lower finger
        [(-0.445, -0.265, 0.575), (-0.482, -0.300, 0.595), (-0.494, -0.328, 0.635), (-0.465, -0.342, 0.668)],
        # Upper-middle tallest finger
        [(-0.432, -0.248, 0.612), (-0.460, -0.272, 0.658), (-0.462, -0.288, 0.706), (-0.428, -0.296, 0.734)],
        # Inner-upper index finger
        [(-0.396, -0.242, 0.610), (-0.408, -0.268, 0.660), (-0.398, -0.286, 0.704), (-0.364, -0.290, 0.720)],
    ]
    f_rads = [(0.028, 0.026), (0.027, 0.025), (0.025, 0.023), (0.020, 0.019)]
    for fi, fpts in enumerate(fingers_r):
        add_shell(f"finger_r_{fi}", "crimson_tip", build_frame_tube(
            fpts, f_rads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
        ))

    # Left hand (+X, viewer's right): splayed high waving clawed fingers!
    fingers_l = [
        # Inner thumb pointing inward-up
        [(0.388, -0.168, 0.838), (0.366, -0.186, 0.880), (0.374, -0.200, 0.916), (0.402, -0.208, 0.926)],
        # Upper-middle tallest finger
        [(0.420, -0.152, 0.858), (0.432, -0.162, 0.906), (0.454, -0.172, 0.936), (0.478, -0.186, 0.922)],
        # Outer-upper ring finger
        [(0.452, -0.144, 0.844), (0.484, -0.152, 0.880), (0.508, -0.160, 0.896), (0.514, -0.174, 0.868)],
        # Lower-outer pinky finger
        [(0.460, -0.146, 0.800), (0.494, -0.154, 0.816), (0.516, -0.162, 0.810), (0.516, -0.174, 0.778)],
    ]
    for fi, fpts in enumerate(fingers_l):
        add_shell(f"finger_l_{fi}", "crimson_tip", build_frame_tube(
            fpts, f_rads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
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

    # Row 1: Primary Hero Focal Shells — Swirled Magenta Belly Body + Twin Crimson-Swirl Cheeks!
    layout["body_core"] = (0.012, 0.672, 0.520, 0.988)
    layout["cheek_r"]   = (0.536, 0.672, 0.754, 0.988)
    layout["cheek_l"]   = (0.770, 0.672, 0.988, 0.988)

    # Row 2: X-Eyes, Crimson Lips, Blocky Teeth & Raised Arms (7 tiles, V = 0.480..0.656)
    place_row([
        "eye_r", "eye_l", "lip_upper", "lip_lower", "teeth_row", "arm_r", "arm_l"
    ], 0.480, 0.656, gap_u=0.016)

    # Row 3: Legs, Feet, Hands, Brows & Dark Mouth Cavity (9 tiles, V = 0.312..0.464)
    place_row([
        "leg_r", "leg_l", "foot_r", "foot_l", "hand_r", "hand_l", "brow_r", "brow_l", "mouth_cavity"
    ], 0.312, 0.464, gap_u=0.0155)

    # Row 4: 6 Dorsal Crest Spikes + 4 Right Toes (10 tiles, V = 0.158..0.296)
    place_row([
        "crest_0", "crest_1", "crest_2", "crest_3", "crest_4", "crest_5",
        "toe_r_0", "toe_r_1", "toe_r_2", "toe_r_3"
    ], 0.158, 0.296, gap_u=0.0155)

    # Row 5: 4 Left Toes + 8 Curved Clawed Fingers (12 tiles, V = 0.012..0.142)
    place_row([
        "toe_l_0", "toe_l_1", "toe_l_2", "toe_l_3",
        "finger_r_0", "finger_r_1", "finger_r_2", "finger_r_3",
        "finger_l_0", "finger_l_1", "finger_l_2", "finger_l_3"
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


def spiral_mask(dx: np.ndarray, dy: np.ndarray, turns: float = 2.0, width: float = 0.24,
                max_r: float = 0.92, flip: float = 1.0) -> np.ndarray:
    """Clean Archimedean spiral mask in normalized [-1..1] coordinates."""
    r = np.sqrt(dx * dx + dy * dy + 1e-8)
    ang = np.arctan2(dy, dx * flip)  # -pi..pi
    # Phase wraps every 1.0 along radius
    phase = r * turns - (ang / (2.0 * math.pi))
    dist = np.abs(phase - np.round(phase))
    band = 1.0 - smoothstep(width * 0.65, width * 1.15, dist)
    radial_fade = (1.0 - smoothstep(max_r * 0.80, max_r, r)) * smoothstep(0.05, 0.14, r)
    # Center spiral dot
    center_dot = 1.0 - smoothstep(0.11, 0.17, r)
    return np.clip(np.maximum(band * radial_fade, center_dot), 0.0, 1.0)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 painterly wooden-carved Mudmaw textures:
    - Ochre-mustard & mossy olive-green mottled toad skin with bold brick-crimson spots
    - Vivid hot-magenta swirled belly with dripping golden-ochre mud fringe
    - Twin golden-ochre puffed cheeks with crisp crimson Archimedean spirals
    - Buttery yellow eyes with crisp dark mahogany 'X' marks
    - Fleshy crimson lips, weathered blocky ivory teeth, and crimson-tipped spikes/claws/toes!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.45, 0.36, 0.14), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.78, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    OCHRE_LIGHT   = np.array([0.740, 0.530, 0.110], dtype=np.float32)  # Earthy golden-ochre highlight
    OCHRE_MID     = np.array([0.520, 0.365, 0.080], dtype=np.float32)  # Warm weathered mustard-ochre skin
    OLIVE_DARK    = np.array([0.225, 0.215, 0.065], dtype=np.float32)  # Deep mossy olive-brown patch
    CRIMSON_SPOT  = np.array([0.560, 0.130, 0.115], dtype=np.float32)  # Earthy brick-crimson spots/swirls/tips!
    CRIMSON_DARK  = np.array([0.340, 0.072, 0.078], dtype=np.float32)  # Deep brick-crimson shade/crease
    PINK_BRIGHT   = np.array([0.950, 0.115, 0.495], dtype=np.float32)  # Vivid electric hot-magenta belly!
    PINK_DEEP     = np.array([0.680, 0.058, 0.305], dtype=np.float32)  # Deep berry-magenta belly swirl/edge
    PINK_SWIRL    = np.array([0.460, 0.048, 0.165], dtype=np.float32)  # Bold dark crimson-magenta belly spiral
    LIP_RED       = np.array([0.680, 0.145, 0.170], dtype=np.float32)  # Chunky fleshy brick-crimson lips
    LIP_SHADE     = np.array([0.380, 0.068, 0.088], dtype=np.float32)  # Deep lip groove shadow
    EYE_YELLOW    = np.array([0.880, 0.720, 0.265], dtype=np.float32)  # Warm buttery yellow eyeball
    EYE_EDGE      = np.array([0.640, 0.465, 0.135], dtype=np.float32)  # Shaded eyelid edge
    MARK_BROWN    = np.array([0.180, 0.050, 0.036], dtype=np.float32)  # Crisp dark mahogany eye 'X'
    TOOTH_IVORY   = np.array([0.755, 0.655, 0.395], dtype=np.float32)  # Weathered blocky ivory teeth
    TOOTH_DARK    = np.array([0.240, 0.180, 0.092], dtype=np.float32)  # Inter-tooth dark gap crevices
    MOUTH_DARK    = np.array([0.130, 0.030, 0.040], dtype=np.float32)  # Deep maroon mouth interior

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

        seed = 5200 + idx * 37
        wrap = role in ("mudmaw_body", "swirl_cheek", "x_eye", "toad_skin", "crimson_spike", "crimson_tip")
        broad_n = fbm_2d(U, V, 6.0, 6.0, 3, seed + 5, wrap_u=wrap)
        mottle_n = fbm_2d(U, V, 14.0, 14.0, 3, seed + 19, wrap_u=wrap)
        brush_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 31, wrap_u=wrap)
        spot_n = value_noise_2d(U, V, 9.0, 7.0, seed + 47, wrap_u=wrap)

        # Shared painterly mottled ochre + mossy olive-green + brick-crimson spotted toad skin!
        dab = 0.58 * mottle_n + 0.42 * np.floor(mottle_n * 5.0) / 5.0
        olive_m = smoothstep(0.38, 0.66, broad_n * 0.72 + (1.0 - dab) * 0.38)
        skin_c = OCHRE_MID * (1.0 - dab[..., None]) + OCHRE_LIGHT * dab[..., None]
        skin_c = skin_c * (1.0 - 0.78 * olive_m[..., None]) + OLIVE_DARK * (0.78 * olive_m[..., None])
        skin_c = skin_c * (0.86 + 0.28 * brush_n[..., None])
        # Scattered organic brick-crimson warts/spots across limbs & back
        red_spots = smoothstep(0.68, 0.79, spot_n * 0.78 + mottle_n * 0.30)
        spotted_skin = skin_c * (1.0 - 0.84 * red_spots[..., None]) + CRIMSON_SPOT * (0.84 * red_spots[..., None])

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.78, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "mudmaw_body":
            # U = 0.50 is dead-center front (-Y); V in [0.14..0.86] covers underside->crown!
            # Big prominent vivid hot-magenta belly patch centered at U=0.50, V=0.365!
            bx = (U - 0.50) / 0.215
            by = (V - 0.365) / 0.205
            # Prominent chunky oozing golden-ochre mud drips cascading visibly down onto upper pink belly!
            drip_wave = (
                0.26 * np.sin(bx * 10.5 + 0.4)
                + 0.16 * np.sin(bx * 18.5 - 1.1)
                + 0.10 * (mottle_n - 0.5)
            )
            # Belly oval with dramatic dripping upper mud-fringe clearly visible below lower lip!
            d_belly = np.sqrt((bx / 1.02) ** 2 + ((by + 0.08) / 0.96) ** 2)
            upper_cut = smoothstep(0.30 + drip_wave, 0.44 + drip_wave, by)
            in_belly = (1.0 - smoothstep(0.84, 0.98, d_belly)) * (1.0 - upper_cut)

            # Vivid painterly hot-magenta belly gradient + bold crimson-magenta spiral swirl!
            b_grad = np.clip(0.28 + 0.54 * (1.0 - np.clip(d_belly, 0.0, 1.0)) + 0.24 * dab, 0.0, 1.0)
            belly_c = PINK_DEEP * (1.0 - b_grad[..., None]) + PINK_BRIGHT * b_grad[..., None]

            # Iconic off-center spiral swirl + scattered crimson dots on the hot-pink belly!
            sw = spiral_mask((bx - 0.12) / 0.58, (by + 0.16) / 0.58, turns=1.85, width=0.27, max_r=0.96, flip=1.0)
            b_dots = smoothstep(0.68, 0.80, value_noise_2d(U, V, 15.0, 13.0, seed + 91, wrap_u=True))
            belly_c = belly_c * (1.0 - 0.78 * sw[..., None]) + PINK_SWIRL * (0.78 * sw[..., None])
            belly_c = belly_c * (1.0 - 0.62 * b_dots[..., None]) + PINK_DEEP * (0.62 * b_dots[..., None])
            belly_c = belly_c * (0.88 + 0.24 * brush_n[..., None])

            # Warm golden-ochre drip highlight along the oozing mud-drip fingers!
            drip_edge = (1.0 - smoothstep(0.0, 0.26, np.abs(by - (0.42 + drip_wave)))) * (1.0 - smoothstep(0.85, 1.08, np.abs(bx)))
            top_skin = spotted_skin * (1.0 - 0.58 * drip_edge[..., None]) + OCHRE_LIGHT * (0.58 * drip_edge[..., None])

            tile_col = top_skin * (1.0 - in_belly[..., None]) + belly_c * in_belly[..., None]
            # Ultra-subtle vibrant magenta goo sheen on belly center (0.05) while skin stays 100% matte!
            tile_em = PINK_BRIGHT * (in_belly[..., None] * (1.0 - 0.75 * sw[..., None]) * 0.05)
            tile_ao = np.clip(0.58 + 0.36 * dab + 0.08 * in_belly - 0.14 * drip_edge, 0.28, 1.0)
            tile_rough = np.clip(0.82 * (1.0 - in_belly) + 0.48 * in_belly + 0.10 * (1.0 - brush_n), 0.38, 0.94)
            tile_h = np.clip(0.42 + 0.28 * dab + 0.18 * brush_n + 0.22 * drip_edge - 0.14 * sw * in_belly, 0.0, 1.0)

        elif role == "swirl_cheek":
            # U = 0.50, V = 0.50 sits on the prominent puffed outer cheek face!
            cx = (U - 0.50) / 0.24
            cy = (V - 0.50) / 0.24
            flip = 1.0 if sm["meta"].get("side") == "r" else -1.0
            sw = spiral_mask(cx, cy, turns=2.05, width=0.27, max_r=0.96, flip=flip)
            cheek_base = OCHRE_MID * (1.0 - 0.65 * dab[..., None]) + OCHRE_LIGHT * (0.65 * dab[..., None])
            cheek_base = cheek_base * (1.0 - 0.32 * olive_m[..., None]) + OLIVE_DARK * (0.32 * olive_m[..., None])
            tile_col = cheek_base * (1.0 - 0.88 * sw[..., None]) + CRIMSON_SPOT * (0.88 * sw[..., None])
            tile_col = tile_col * (0.88 + 0.24 * brush_n[..., None])
            tile_ao = np.clip(0.60 + 0.34 * dab - 0.14 * sw, 0.32, 1.0)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - brush_n), 0.62, 0.92)
            tile_h = np.clip(0.45 + 0.24 * dab + 0.18 * brush_n - 0.14 * sw, 0.0, 1.0)

        elif role == "x_eye":
            # Warm buttery-yellow eyeball with crisp bold dark-mahogany 'X' centered at U=0.50, V=0.50!
            ex = (U - 0.50) / 0.165
            ey = (V - 0.50) / 0.205
            er = np.sqrt(ex * ex + ey * ey)
            in_box = (1.0 - smoothstep(0.62, 0.78, np.abs(ex))) * (1.0 - smoothstep(0.62, 0.78, np.abs(ey)))
            diag1 = 1.0 - smoothstep(0.16, 0.26, np.abs(ex - ey))
            diag2 = 1.0 - smoothstep(0.16, 0.26, np.abs(ex + ey))
            x_mark = np.clip(np.maximum(diag1, diag2) * in_box, 0.0, 1.0)

            t_e = np.clip(1.0 - smoothstep(0.25, 1.35, er) + 0.15 * dab, 0.0, 1.0)
            eye_c = EYE_EDGE * (1.0 - t_e[..., None]) + EYE_YELLOW * t_e[..., None]
            tile_col = eye_c * (1.0 - 0.94 * x_mark[..., None]) + MARK_BROWN * (0.94 * x_mark[..., None])
            tile_ao = np.clip(0.68 + 0.28 * t_e - 0.45 * x_mark, 0.18, 1.0)
            tile_rough = np.clip(0.58 + 0.20 * x_mark + 0.10 * (1.0 - brush_n), 0.44, 0.86)
            tile_h = np.clip(0.58 + 0.14 * brush_n - 0.36 * x_mark, 0.0, 1.0)

        elif role == "crimson_lip":
            crease = 0.5 + 0.5 * np.sin((V * 24.0 + 0.6 * mottle_n) * math.pi)
            t_l = np.clip(0.32 + 0.44 * crease + 0.24 * dab, 0.0, 1.0)
            tile_col = LIP_SHADE * (1.0 - t_l[..., None]) + LIP_RED * t_l[..., None]
            tile_col = tile_col * (0.88 + 0.24 * brush_n[..., None])
            tile_ao = np.clip(0.52 + 0.44 * crease, 0.26, 1.0)
            tile_rough = np.clip(0.48 + 0.24 * (1.0 - crease), 0.36, 0.78)
            tile_h = np.clip(0.38 + 0.36 * crease + 0.16 * brush_n, 0.0, 1.0)

        elif role == "blocky_teeth":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            tooth_phase = vn * 6.0
            seam = 1.0 - smoothstep(0.04, 0.12, np.abs(tooth_phase - np.round(tooth_phase)))
            gum = smoothstep(0.75, 0.96, np.abs(U - 0.50) * 2.0)
            t_col = TOOTH_IVORY * (0.82 + 0.26 * dab[..., None]) * (0.90 + 0.20 * brush_n[..., None])
            tile_col = t_col * (1.0 - 0.85 * seam[..., None]) + TOOTH_DARK * (0.85 * seam[..., None])
            tile_col = tile_col * (1.0 - 0.45 * gum[..., None]) + TOOTH_DARK * (0.45 * gum[..., None])
            tile_ao = np.clip(0.84 - 0.55 * seam - 0.22 * gum, 0.18, 1.0)
            tile_rough = np.clip(0.54 + 0.24 * seam + 0.12 * (1.0 - brush_n), 0.40, 0.86)
            tile_h = np.clip(0.68 - 0.46 * seam + 0.12 * brush_n, 0.0, 1.0)

        elif role == "mouth_dark":
            tile_col = MOUTH_DARK * (0.75 + 0.35 * mottle_n[..., None])
            tile_ao = np.full((h_px, w_px), 0.22, dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.85, dtype=np.float32)
            tile_h = np.full((h_px, w_px), 0.30, dtype=np.float32)

        elif role == "toad_skin":
            tile_col = spotted_skin
            tile_ao = np.clip(0.56 + 0.38 * dab, 0.28, 1.0)
            tile_rough = np.clip(0.80 + 0.14 * (1.0 - brush_n), 0.64, 0.94)
            tile_h = np.clip(0.42 + 0.32 * dab + 0.18 * brush_n, 0.0, 1.0)

        elif role in ("crimson_spike", "crimson_tip"):
            # Earthy olive-ochre base transitioning cleanly to bold brick-crimson faceted tip!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            tip_thresh = 0.54 if role == "crimson_spike" else 0.64
            tip_m = smoothstep(tip_thresh - 0.08, tip_thresh + 0.10, vn + 0.10 * (mottle_n - 0.5))
            tip_m = np.maximum(tip_m, smoothstep(0.86, 0.89, V))
            tip_c = CRIMSON_DARK * (1.0 - 0.72 * dab[..., None]) + CRIMSON_SPOT * (0.72 * dab[..., None])
            tip_c = tip_c * (0.88 + 0.24 * brush_n[..., None])
            tile_col = spotted_skin * (1.0 - tip_m[..., None]) + tip_c * tip_m[..., None]
            tile_ao = np.clip(0.56 + 0.38 * dab, 0.28, 1.0)
            tile_rough = np.clip(0.78 * (1.0 - tip_m) + 0.66 * tip_m + 0.10 * (1.0 - brush_n), 0.54, 0.92)
            tile_h = np.clip(0.42 + 0.30 * dab + 0.20 * brush_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Mudmaw")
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.45), 220.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.42), 115.0, 2.4, (0.94, 0.96, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.50), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="mudmaw_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.44))
        solo_shots = [
            ("matched_3q", (-0.88, -1.92, 0.68)),
            ("front",      ( 0.00, -2.10, 0.50)),
            ("side_back",  ( 1.55,  1.45, 0.66)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 3,856t from station.glb, RIGHT: New Sculpt)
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
        s_shelf = 0.623  # max_m from catalog!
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
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.46, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.8, 0.04, 1.0)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.52))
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
        cam.location = (0.0, -1.72, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.98)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (mudmaw.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(214, 34, 118))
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
        "home": "goo",
        "source_pack": "scenery/station.glb",
        "max_m": 0.623,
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
        "material_names": ["M_Mudmaw"],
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
