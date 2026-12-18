#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Collarvent (`collarvent`)
Gallery Source #333 · Home: `metal` (`scenery/loop.glb`, max_m: 0.575, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,056 tris vs 1,908 raw -> ~44.7% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 32 watertight manifold outward-wound faceted shells -> 1 connected contact assembly:
  - Faceted oxidized verdigris-copper dome helmet (`head`) with upper-left battle dent and
    recessed black visor slit housing a glowing acid-neon-green stepped visor bar
  - Iconic tilted octagonal dark cast-iron high vent collar (`collar`) ringed by 8 beveled
    riveted corner buttress pillars (`collar_post_0..7`) framing glowing neon-green vertical
    louvered vent grilles around the perimeter
  - Flared open riveted industrial trench coat (`torso_core`, `shoulder_yoke`, `coat_back`,
    `coat_r`, `coat_l`, `placket_r`, `placket_l`, `pocket_r`) with verdigris-teal patinated
    lapels, rust mottling, and burnished metallic rivets
  - Asymmetric swaggering arms: right faceted arm (`arm_r_upper`, `arm_r_fore`, `cuff_r`, `hand_r`)
    bent sharply with fist tucked into right coat pocket; left arm (`arm_l_upper`, `sleeve_l`,
    `palm_l`, `finger_v1`, `finger_v2`, `finger_curled`, `thumb_l`) flaring into a bold chunky
    verdigris two-finger peace sign!
  - Wide-stance dark trousers (`leg_r`, `leg_l`) planted on beveled verdigris-iron boots
    (`boot_r`, `boot_l`) resting flat on Z = 0.000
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/collarvent"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/collarvent.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "collarvent"
DISPLAY_NAME = "Collarvent"
GALLERY_NUM = 333
CATEGORY = "Metal"
ORIGINAL_RAW_TRIS = 1908
ORIGINAL_DIMS_BLENDER = [0.950407, 0.588519, 1.000000]
MAX_M = 0.575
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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 4, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = math.pi * 0.25, smooth: bool = False, smooth_caps: bool = False):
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


def make_octagonal_collar(center: Vector, tilt_x_deg: float, outer_rx: float, outer_ry: float,
                          inner_rx: float, inner_ry: float, height: float, n_sides: int = 8):
    """
    Watertight hollow octagonal industrial vent collar tilted around X.
    Cross-section j=0..3:
      j=0: outer-bottom, j=1: outer-top (outer wall = j 0->1 -> V in [0.02..0.26]!)
      j=2: inner-top    (top rim   = j 1->2 -> V in [0.26..0.50])
      j=3: inner-bottom (inner wall= j 2->3 -> V in [0.50..0.74], bottom = j 3->0 -> V in [0.74..0.98])
    Wait: remap V so outer wall gets HUGE V span [0.04..0.58] for razor-sharp glowing green vent louvers!
    """
    rot = Matrix.Rotation(math.radians(tilt_x_deg), 3, "X")
    # 4 cross-section points (r_scale_x, r_scale_y, dz)
    sec = [
        (outer_rx, outer_ry, -0.5 * height),  # 0: outer bottom
        (outer_rx, outer_ry, +0.5 * height),  # 1: outer top
        (inner_rx, inner_ry, +0.5 * height),  # 2: inner top
        (inner_rx, inner_ry, -0.5 * height),  # 3: inner bottom
    ]
    v_stops = [0.04, 0.56, 0.72, 0.86, 0.98]

    verts = []
    # Start seam at +Y (pi/2) with half-step offset so flat panels face -Y front & angled sides!
    for i in range(n_sides):
        th = math.pi * 0.5 + 2.0 * math.pi * i / n_sides
        ct, st = math.cos(th), math.sin(th)
        for rx, ry, dz in sec:
            local = Vector((rx * ct, ry * st, dz))
            w = center + (rot @ local)
            verts.append((w.x, w.y, w.z))

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    for i in range(n_sides):
        i_next = (i + 1) % n_sides
        u0 = u_min + (u_max - u_min) * (i / n_sides)
        u1 = u_min + (u_max - u_min) * ((i + 1) / n_sides)
        for j in range(4):
            j_next = (j + 1) % 4
            v0 = v_stops[j]
            v1 = v_stops[j + 1]
            a = i * 4 + j
            b = i_next * 4 + j
            c = i_next * 4 + j_next
            d = i * 4 + j_next
            faces.append((a, b, c))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(False)
            faces.append((a, c, d))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(False)
    return verts, faces, face_uvs, face_smooth


def make_faceted_boot(cx: float, cy: float, yaw_deg: float, width: float, length: float, height: float):
    """Chunky beveled trapezoidal industrial boot resting DEAD FLAT on Z = 0.000!"""
    rot = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
    # 4 horizontal rings (6 vertices each) from flat sole (Z=0.0) up to ankle collar (Z=height)
    # Local coords: -Y is toe, +Y is heel, X is width
    ring_defs = [
        # (z, x_scale, y_front, y_back)
        (0.000, 0.52, -0.58 * length, +0.42 * length),  # flat sole bottom on Z=0.000!
        (0.032, 0.52, -0.58 * length, +0.42 * length),  # thick iron sole tread wall
        (0.088, 0.44, -0.42 * length, +0.36 * length),  # sloped armored verdigris toe box
        (height, 0.36, -0.22 * length, +0.28 * length),  # ankle cuff collar
    ]
    rings = []
    for z, xs, yf, yb in ring_defs:
        hw = width * xs
        ym = 0.5 * (yf + yb)
        # 6-gon boot footprint (hexagonal beveled toe & heel)
        pts_2d = [
            (0.0, yb),          # rear heel center
            (-hw * 0.85, ym + 0.12 * length),
            (-hw * 0.95, yf * 0.68),
            (0.0, yf),          # front beveled toe center
            (+hw * 0.95, yf * 0.68),
            (+hw * 0.85, ym + 0.12 * length),
        ]
        ring = []
        for lx, ly in pts_2d:
            w = rot @ Vector((lx, ly, 0.0))
            ring.append((cx + w.x, cy + w.y, z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Collarvent 3D Sculpt Assembly (32 Watertight Manifold Faceted Shells)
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
    # 1. FACETED VERDIGRIS-COPPER DOME HELMET (`head`) WITH BATTLE DENT & VISOR!
    # =========================================================================
    # Seam at +Y (ang = pi/2) so U = 0.50 is dead-center front (-Y, ang = 3*pi/2)!
    head_specs = [
        # (z, rx, ry, y_off)
        (0.675, 0.125, 0.125, -0.010),  # neck root anchored inside torso_core
        (0.752, 0.180, 0.178, -0.028),  # chin / lower visor cheek exposed right over collar rim!
        (0.822, 0.184, 0.182, -0.036),  # recessed fierce visor slit band!
        (0.888, 0.200, 0.194, -0.034),  # bold overhanging faceted brow ridge!
        (0.968, 0.164, 0.160, -0.016),  # dented upper dome slope
        (1.028, 0.074, 0.072, -0.005),  # flat-faceted crown apex (normalizes to Z = 1.0!)
    ]
    head_rings = []
    for ri, (z, rx, ry, yo) in enumerate(head_specs):
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ca, sa = math.cos(ang), math.sin(ang)
            r_mul = 1.0
            z_mod = z
            # Deeply recess the front visor slit (ri == 2, front -Y faces: sa < -0.45) under brow!
            if ri == 2 and sa < -0.45:
                r_mul = 0.80
            # Overhanging angular brow peak at front (ri == 3, front -Y)
            if ri == 3 and sa < -0.45:
                r_mul = 1.08
                z_mod -= 0.012
            # Iconic battle dent crater on upper-left forehead (ri == 4, s == 5 -> +X, -Y front-left!)
            if ri == 4 and s == 5:
                r_mul = 0.68
                z_mod -= 0.022
            ring.append((rx * r_mul * ca, yo + ry * r_mul * sa, z_mod))
        head_rings.append(ring)
    add_shell("head", "verdigris_head", make_closed_loft(head_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 2. ICONIC FORWARD-TILTED OCTAGONAL RIVETED VENT COLLAR + 8 PROUD PILLARS!
    # =========================================================================
    collar_center = Vector((0.0, -0.024, 0.708))
    # +17 deg around +X tilts front (-Y) DOWN and rear (+Y) UP so the glowing visor stares boldly over the rim!
    collar_tilt_deg = +17.0
    col_outer_rx, col_outer_ry = 0.282, 0.268
    col_inner_rx, col_inner_ry = 0.214, 0.202
    col_h = 0.146
    add_shell("collar", "collar_ring", make_octagonal_collar(
        collar_center, collar_tilt_deg, col_outer_rx, col_outer_ry, col_inner_rx, col_inner_ry, col_h, n_sides=8
    ))

    # 8 chunky beveled riveted iron corner buttress pillars standing proudly at all 8 octagonal corners!
    col_rot = Matrix.Rotation(math.radians(collar_tilt_deg), 3, "X")
    for pi in range(8):
        th = math.pi * 0.5 + 2.0 * math.pi * pi / 8
        ct, st = math.cos(th), math.sin(th)
        p_bot = collar_center + (col_rot @ Vector((col_outer_rx * 1.03 * ct, col_outer_ry * 1.03 * st, -0.53 * col_h)))
        p_top = collar_center + (col_rot @ Vector((col_outer_rx * 1.03 * ct, col_outer_ry * 1.03 * st, +0.53 * col_h)))
        add_shell(f"collar_post_{pi}", "collar_post", build_frame_tube(
            [p_bot, p_top], [(0.032, 0.032), (0.032, 0.032)],
            n_seg=4, ref_up=Vector((ct, st, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 3. DARK INNER TUNIC CORE & SLEEK SHOULDER YOKE
    # =========================================================================
    add_shell("torso_core", "dark_iron", build_frame_tube(
        [
            (0.0,  0.020, 0.245),  # hip / crotch base
            (0.0,  0.015, 0.395),  # waist
            (0.0,  0.005, 0.545),  # chest
            (0.0, -0.008, 0.655),  # upper chest under collar
            (0.0, -0.012, 0.745),  # heavy neck core joining head & collar!
        ],
        [(0.155, 0.125), (0.145, 0.118), (0.168, 0.128), (0.188, 0.142), (0.135, 0.125)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))

    # Sleek tapered verdigris-copper shoulder mantle tucked cleanly beneath the forward-tilted collar!
    yoke_rings = []
    for z, rx, ry in [(0.585, 0.232, 0.148), (0.638, 0.246, 0.158), (0.682, 0.215, 0.162)]:
        ring = []
        for s in range(8):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((rx * math.cos(a), -0.005 + ry * math.sin(a), z))
        yoke_rings.append(ring)
    add_shell("shoulder_yoke", "verdigris_metal", make_closed_loft(yoke_rings, smooth=False))

    # =========================================================================
    # 4. FLARED OPEN RIVETED TRENCH COAT (Back + Split Front Panels + Plackets + Pocket)
    # =========================================================================
    # Rear trench-coat skirt flaring out cleanly down the back (+Y)
    add_shell("coat_back", "coat_back", build_frame_tube(
        [
            (0.0,  0.075, 0.635),  # upper back rooted in shoulder_yoke
            (0.0,  0.105, 0.485),  # mid back
            (0.0,  0.155, 0.330),  # flared lower coat back
            (0.0,  0.215, 0.175),  # crisp verdigris-trimmed rear coat hem!
        ],
        [(0.210, 0.068), (0.235, 0.065), (0.285, 0.062), (0.335, 0.056)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))

    # Right (-X) & Left (+X) flared open A-line trench coat panels!
    for side, sgn, flare_x in (("r", -1.0, -0.345), ("l", 1.0, +0.265)):
        coat_pts = [
            (sgn * 0.140, -0.055, 0.640),  # lapel shoulder root
            (sgn * 0.175, -0.068, 0.515),  # upper rib panel
            (sgn * 0.225, -0.080, 0.385),  # flaring hip panel
            (sgn * 0.285, -0.095, 0.260),  # bold wide A-line skirt
            (flare_x,     -0.112, 0.155),  # heavy angled verdigris bottom hem!
        ]
        coat_rads = [
            (0.088, 0.052),
            (0.102, 0.056),
            (0.124, 0.060),
            (0.148, 0.062),
            (0.168, 0.056),
        ]
        add_shell(f"coat_{side}", "coat_panel", build_frame_tube(
            coat_pts, coat_rads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

        # Thick raised dark-iron riveted placket strip edging the open front split!
        pl_pts = [
            (sgn * 0.072, -0.105, 0.630),
            (sgn * 0.088, -0.120, 0.480),
            (sgn * 0.118, -0.135, 0.315),
            (sgn * 0.158, -0.150, 0.142),
        ]
        add_shell(f"placket_{side}", "riveted_placket", build_frame_tube(
            pl_pts, [(0.036, 0.026), (0.040, 0.028), (0.044, 0.028), (0.046, 0.026)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # Boxy riveted verdigris hip pocket on right coat skirt (-X) cradling right fist!
    add_shell("pocket_r", "verdigris_riveted", build_frame_tube(
        [(-0.275, -0.135, 0.315), (-0.305, -0.145, 0.235), (-0.335, -0.155, 0.155)],
        [(0.078, 0.036), (0.088, 0.038), (0.095, 0.036)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 5. RIGHT ARM BENT COOL INTO RIGHT COAT POCKET (-X, viewer's left!)
    # =========================================================================
    add_shell("arm_r_upper", "dark_iron", build_frame_tube(
        [(-0.195, -0.010, 0.625), (-0.315, -0.015, 0.560), (-0.405, -0.022, 0.485)],
        [(0.068, 0.062), (0.064, 0.058), (0.066, 0.060)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("arm_r_fore", "dark_iron", build_frame_tube(
        [(-0.395, -0.025, 0.492), (-0.335, -0.065, 0.425), (-0.268, -0.108, 0.358)],
        [(0.064, 0.058), (0.060, 0.056), (0.058, 0.054)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Chunky flared oxidized verdigris-teal riveted right sleeve cuff
    add_shell("cuff_r", "verdigris_riveted", build_frame_tube(
        [(-0.310, -0.078, 0.402), (-0.275, -0.102, 0.365), (-0.242, -0.125, 0.332)],
        [(0.072, 0.066), (0.078, 0.070), (0.076, 0.068)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Dark faceted right fist tucked snugly inside pocket_r!
    add_shell("hand_r", "dark_iron", build_frame_tube(
        [(-0.255, -0.118, 0.348), (-0.248, -0.132, 0.305), (-0.258, -0.138, 0.268)],
        [(0.052, 0.048), (0.056, 0.052), (0.044, 0.042)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))

    # =========================================================================
    # 6. LEFT ARM FLARED SLEEVE + ICONIC CHUNKY PEACE-SIGN HAND (+X, viewer's right!)
    # =========================================================================
    add_shell("arm_l_upper", "dark_iron", build_frame_tube(
        [(0.195, -0.008, 0.625), (0.255, 0.005, 0.535), (0.285, 0.010, 0.455)],
        [(0.066, 0.060), (0.062, 0.056), (0.064, 0.058)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Wide angular flared open trench-coat sleeve rising up to the peace-sign wrist!
    add_shell("sleeve_l", "coat_panel", build_frame_tube(
        [(0.275, 0.005, 0.458), (0.312, -0.042, 0.488), (0.345, -0.088, 0.532), (0.370, -0.122, 0.568)],
        [(0.066, 0.060), (0.084, 0.072), (0.104, 0.084), (0.118, 0.092)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Chunky faceted verdigris-copper palm emerging out of sleeve_l
    add_shell("palm_l", "verdigris_metal", build_frame_tube(
        [(0.340, -0.095, 0.535), (0.382, -0.142, 0.578), (0.418, -0.175, 0.602)],
        [(0.056, 0.048), (0.064, 0.052), (0.058, 0.046)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Upper peace-sign index finger pointing boldly UP-RIGHT!
    add_shell("finger_v1", "verdigris_metal", build_frame_tube(
        [(0.402, -0.165, 0.605), (0.458, -0.192, 0.658), (0.515, -0.218, 0.710)],
        [(0.026, 0.024), (0.024, 0.022), (0.020, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Lower peace-sign middle finger splayed cleanly OUT-RIGHT (crisp open V-gap!)
    add_shell("finger_v2", "verdigris_metal", build_frame_tube(
        [(0.412, -0.170, 0.588), (0.478, -0.190, 0.582), (0.542, -0.208, 0.575)],
        [(0.026, 0.024), (0.024, 0.022), (0.020, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Curled ring/pinky knuckle block tucked underneath the V-fingers
    add_shell("finger_curled", "verdigris_metal", build_frame_tube(
        [(0.392, -0.155, 0.558), (0.418, -0.192, 0.538), (0.395, -0.210, 0.525)],
        [(0.036, 0.032), (0.038, 0.032), (0.030, 0.026)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Chunky faceted thumb folded across the front of the palm/knuckles
    add_shell("thumb_l", "verdigris_metal", build_frame_tube(
        [(0.368, -0.152, 0.578), (0.395, -0.195, 0.572), (0.422, -0.208, 0.556)],
        [(0.028, 0.024), (0.026, 0.022), (0.022, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 7. WIDE-STANCE ANGULAR TROUSERS & CHUNKY BEVELED BOOTS (FLAT ON Z = 0.000!)
    # =========================================================================
    add_shell("leg_r", "dark_iron", build_frame_tube(
        [(-0.088, 0.012, 0.340), (-0.175, -0.005, 0.255), (-0.238, -0.018, 0.165), (-0.265, -0.025, 0.095)],
        [(0.088, 0.082), (0.084, 0.078), (0.078, 0.072), (0.068, 0.064)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("leg_l", "dark_iron", build_frame_tube(
        [( 0.082, 0.012, 0.340), ( 0.135, -0.005, 0.255), ( 0.162, -0.018, 0.165), ( 0.158, -0.022, 0.095)],
        [(0.088, 0.082), (0.084, 0.078), (0.078, 0.072), (0.068, 0.064)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # Chunky beveled verdigris-copper & dark-iron boots planted dead flat on Z = 0.000!
    add_shell("boot_r", "verdigris_boot", make_faceted_boot(-0.278, -0.055, yaw_deg=14.0, width=0.165, length=0.245, height=0.125))
    add_shell("boot_l", "verdigris_boot", make_faceted_boot(+0.165, -0.050, yaw_deg=-18.0, width=0.165, length=0.245, height=0.125))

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

    # Row 1: Huge Hero Focal Tiles — Dented Visor Helmet & Octagonal Glowing Vent Collar (356px tall!)
    layout["head"]   = (0.012, 0.640, 0.376, 0.988)
    layout["collar"] = (0.392, 0.640, 0.988, 0.988)

    # Row 2: Coat Panels, Back Skirt, Inner Core, Shoulder Yoke & Flared Left Sleeve (6 tiles, 214px tall!)
    place_row([
        "coat_r", "coat_l", "coat_back", "torso_core", "shoulder_yoke", "sleeve_l"
    ], 0.415, 0.624, gap_u=0.016)

    # Row 3: Riveted Plackets, Pocket, Chunky Boots, Right Cuff & Right Arm (8 tiles, 183px tall!)
    place_row([
        "placket_r", "placket_l", "pocket_r", "boot_r", "boot_l", "cuff_r", "arm_r_upper", "arm_r_fore"
    ], 0.220, 0.399, gap_u=0.016)

    # Row 4: Legs, Right Fist, Left Upper Arm & Peace-Sign Hand (8 tiles, 98px tall!)
    place_row([
        "leg_r", "leg_l", "hand_r", "arm_l_upper", "palm_l", "finger_v1", "finger_v2", "finger_curled"
    ], 0.108, 0.204, gap_u=0.016)

    # Row 5: Thumb + All 8 Riveted Octagonal Collar Corner Pillars (9 tiles, 82px tall!)
    place_row(
        ["thumb_l"] + [f"collar_post_{i}" for i in range(8)],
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
    Paint 4x1024x1024 industrial PBR maps for Collarvent:
    - Oxidized verdigris-teal patinated copper with painterly PS1 pixel-brushed grain & warm brown rust splotches
    - Riveted weathered dark charcoal cast-iron trench coat & octagonal vent housing
    - Burnished steel domed rivets down plackets, collar pillars, pocket & sleeve cuff
    - Vivid glowing neon-acid-green stepped visor bar & louvered octagonal collar vent grilles!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.20, 0.24, 0.23), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.62, 0.35), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Calibrated Collarvent Palette (moody oxidized verdigris & dark forged iron matching collarvent.jpg)
    VERD_LIGHT  = np.array([0.340, 0.470, 0.405], dtype=np.float32)  # Gritty oxidized verdigris copper
    VERD_DARK   = np.array([0.165, 0.260, 0.228], dtype=np.float32)  # Deep patinated verdigris shadow
    RUST_BROWN  = np.array([0.265, 0.145, 0.090], dtype=np.float32)  # Warm iron-oxide rust patches
    IRON_DARK   = np.array([0.095, 0.100, 0.108], dtype=np.float32)  # Heavy dark charcoal forged iron
    IRON_MID    = np.array([0.220, 0.226, 0.236], dtype=np.float32)  # Brushed weathered cast-iron highlight
    RIVET_STEEL = np.array([0.520, 0.535, 0.545], dtype=np.float32)  # Raised burnished steel rivet dome
    CAVITY_BLK  = np.array([0.018, 0.022, 0.018], dtype=np.float32)  # Deep black visor & vent recess
    NEON_GREEN  = np.array([0.340, 0.960, 0.030], dtype=np.float32)  # Rich electric acid-neon green!
    NEON_CORE   = np.array([0.580, 1.000, 0.120], dtype=np.float32)  # Saturated radioactive lime core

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

        seed = 3330 + idx * 41
        wrap = role in ("verdigris_head", "collar_ring", "verdigris_metal", "dark_iron", "verdigris_boot")
        soft_n = fbm_2d(U, V, 6.0, 6.0, 3, seed + 5, wrap_u=wrap)
        med_n = fbm_2d(U, V, 14.0, 14.0, 3, seed + 17, wrap_u=wrap)
        # Subtle PS1/hand-painted blocky metal patina pixelation (matches collarvent.jpg texture craft!)
        qu = np.floor(U * 34.0) / 34.0
        qv = np.floor(V * 34.0) / 34.0
        pix_n = value_noise_2d(qu, qv, 34.0, 34.0, seed + 31, wrap_u=False)

        # Shared oxidized verdigris-copper metal base with weathered rust patches
        vt = np.clip(0.22 + 0.44 * soft_n + 0.34 * pix_n, 0.0, 1.0)
        verd_base = VERD_DARK * (1.0 - vt[..., None]) + VERD_LIGHT * vt[..., None]
        rust_m = smoothstep(0.62, 0.80, fbm_2d(U, V, 8.0, 8.0, 3, seed + 53, wrap_u=wrap))
        verd_base = verd_base * (1.0 - 0.72 * rust_m[..., None]) + RUST_BROWN * (0.72 * rust_m[..., None])

        # Shared weathered dark cast-iron base with subtle rust specks
        it = np.clip(0.16 + 0.46 * soft_n + 0.38 * pix_n, 0.0, 1.0)
        iron_base = IRON_DARK * (1.0 - it[..., None]) + IRON_MID * it[..., None]
        iron_rust = smoothstep(0.72, 0.86, med_n) * 0.42
        iron_base = iron_base * (1.0 - iron_rust[..., None]) + RUST_BROWN * iron_rust[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.58, dtype=np.float32)
        tile_metal = np.full((h_px, w_px), 0.45, dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "verdigris_head":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] spans head rings 0..5!
            # Ring 2 (recessed visor band) is at V = 0.14 + 0.72*(2/5) = 0.428; Ring 1->3 spans V=0.28..0.57!
            col = verd_base.copy()
            # Dark rust grime pooled inside the upper-left battle dent (s=5 -> U ~ 0.625, V ~ 0.71)!
            d_dent = np.sqrt(((U - 0.625) / 0.090) ** 2 + ((V - 0.71) / 0.090) ** 2)
            dent_m = 1.0 - smoothstep(0.28, 1.05, d_dent)
            col = col * (1.0 - 0.80 * dent_m[..., None]) + RUST_BROWN * (0.80 * dent_m[..., None])

            # Bold recessed black visor cavity across front (-Y, U in [0.36..0.64], V in [0.34..0.55])!
            vx = (U - 0.50) / 0.135
            vy = (V - 0.445) / 0.088
            v_top = 0.82 - 0.24 * np.abs(vx)
            v_bot = -0.74 + 0.34 * (vx * vx)
            in_visor = (
                (1.0 - smoothstep(0.88, 1.02, np.abs(vx)))
                * smoothstep(v_bot - 0.09, v_bot + 0.09, vy)
                * (1.0 - smoothstep(v_top - 0.09, v_top + 0.09, vy))
            )

            # Iconic glowing neon acid-green horizontal visor bar with crisp central downward step notch!
            step_notch = np.where(np.abs(vx) < 0.22, -0.18, 0.06)
            bar_h = 0.28
            glow_bar = (
                (1.0 - smoothstep(0.68, 0.80, np.abs(vx)))
                * (1.0 - smoothstep(bar_h * 0.50, bar_h, np.abs(vy - step_notch)))
                * in_visor
            )
            hot = smoothstep(0.50, 0.94, glow_bar)
            glow_col = NEON_GREEN * (1.0 - 0.42 * hot[..., None]) + NEON_CORE * (0.42 * hot[..., None])

            col = col * (1.0 - 0.97 * in_visor[..., None]) + CAVITY_BLK * (0.97 * in_visor[..., None])
            col = col * (1.0 - glow_bar[..., None]) + glow_col * glow_bar[..., None]

            tile_col = col
            tile_em = glow_col * (glow_bar[..., None] * 1.15)
            tile_ao = np.clip(0.62 + 0.34 * soft_n - 0.45 * in_visor - 0.28 * dent_m + 0.45 * glow_bar, 0.14, 1.0)
            tile_rough = np.clip(0.56 + 0.18 * rust_m - 0.24 * glow_bar, 0.20, 0.86)
            tile_metal = np.clip(0.48 * (1.0 - rust_m) * (1.0 - in_visor), 0.0, 0.70)
            tile_h = np.clip(0.50 + 0.16 * pix_n - 0.40 * in_visor - 0.24 * dent_m, 0.0, 1.0)

        elif role == "collar_ring":
            # Outer wall lives in V in [0.04..0.56]; each of 8 octagonal sides occupies 1/8 of U in [0.02..0.98]!
            col = iron_base.copy()
            u_norm = np.clip((U - 0.02) / 0.96, 0.0, 0.9999)
            panel_u = (u_norm * 8.0) % 1.0  # 0..1 across each octagonal panel!
            v_outer = (V - 0.04) / 0.52     # 0..1 from bottom to top of outer collar wall!
            on_outer = smoothstep(-0.02, 0.03, v_outer) * (1.0 - smoothstep(0.97, 1.02, v_outer))

            # Recessed dark cast-iron vent bay centered in each octagonal panel with generous iron bezel!
            in_box = (
                on_outer
                * smoothstep(0.18, 0.23, panel_u) * (1.0 - smoothstep(0.77, 0.82, panel_u))
                * smoothstep(0.18, 0.24, v_outer) * (1.0 - smoothstep(0.76, 0.82, v_outer))
            )

            # 4 crisp saturated acid-neon-green vertical louvered vent bars per octagonal panel!
            slit_u = (panel_u - 0.23) / 0.54
            slit_phase = np.sin(slit_u * 4.0 * math.pi)
            in_slits = (
                in_box
                * smoothstep(0.01, 0.05, slit_u) * (1.0 - smoothstep(0.95, 0.99, slit_u))
                * smoothstep(0.25, 0.32, v_outer) * (1.0 - smoothstep(0.68, 0.75, v_outer))
                * smoothstep(0.28, 0.58, np.abs(slit_phase))
            )
            hot = smoothstep(0.55, 0.95, in_slits)
            glow_col = NEON_GREEN * (1.0 - 0.35 * hot[..., None]) + NEON_CORE * (0.35 * hot[..., None])

            # Dark interior collar well (V in 0.72..0.86)
            in_well = smoothstep(0.68, 0.74, V) * (1.0 - smoothstep(0.85, 0.90, V))

            col = col * (1.0 - 0.94 * in_box[..., None]) + CAVITY_BLK * (0.94 * in_box[..., None])
            col = col * (1.0 - in_slits[..., None]) + glow_col * in_slits[..., None]
            col = col * (1.0 - 0.72 * in_well[..., None]) + CAVITY_BLK * (0.72 * in_well[..., None])

            tile_col = col
            tile_em = glow_col * (in_slits[..., None] * 1.05)
            tile_ao = np.clip(0.60 + 0.32 * soft_n - 0.46 * in_box - 0.38 * in_well + 0.45 * in_slits, 0.14, 1.0)
            tile_rough = np.clip(0.46 + 0.18 * (1.0 - pix_n) - 0.20 * in_slits, 0.18, 0.80)
            tile_metal = np.clip(0.76 * (1.0 - in_box) * (1.0 - in_well), 0.0, 0.88)
            tile_h = np.clip(0.52 + 0.14 * pix_n - 0.42 * in_box + 0.20 * in_slits, 0.0, 1.0)

        elif role == "collar_post":
            # Chunky dark cast-iron corner buttress pillar studded with 2 raised burnished steel rivets!
            col = iron_base.copy()
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            rivs = np.zeros_like(U)
            for rv in (0.28, 0.72):
                for ru in (0.125, 0.375, 0.625, 0.875):
                    dr = np.sqrt(((U - ru) / 0.062) ** 2 + ((vn - rv) / 0.115) ** 2)
                    rivs = np.maximum(rivs, 1.0 - smoothstep(0.55, 0.95, dr))
            col = col * (1.0 - 0.90 * rivs[..., None]) + RIVET_STEEL * (0.90 * rivs[..., None])
            tile_col = col
            tile_ao = np.clip(0.58 + 0.32 * soft_n + 0.18 * rivs, 0.26, 1.0)
            tile_rough = np.clip(0.46 - 0.22 * rivs + 0.14 * (1.0 - pix_n), 0.18, 0.76)
            tile_metal = np.clip(0.78 + 0.15 * rivs, 0.62, 0.94)
            tile_h = np.clip(0.48 + 0.12 * pix_n + 0.40 * rivs, 0.0, 1.0)

        elif role == "riveted_placket":
            # Dark iron coat placket studded with a vertical row of 5 shiny metallic dome rivets!
            col = iron_base.copy()
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            rivs = np.zeros_like(U)
            for rv in (0.14, 0.32, 0.50, 0.68, 0.86):
                for ru in (0.125, 0.375, 0.625, 0.875):
                    dr = np.sqrt(((U - ru) / 0.048) ** 2 + ((vn - rv) / 0.042) ** 2)
                    rivs = np.maximum(rivs, 1.0 - smoothstep(0.55, 0.95, dr))
            col = col * (1.0 - 0.90 * rivs[..., None]) + RIVET_STEEL * (0.90 * rivs[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.34 * soft_n + 0.18 * rivs, 0.24, 1.0)
            tile_rough = np.clip(0.48 - 0.22 * rivs, 0.20, 0.76)
            tile_metal = np.clip(0.76 + 0.16 * rivs, 0.60, 0.94)
            tile_h = np.clip(0.48 + 0.12 * pix_n + 0.38 * rivs, 0.0, 1.0)

        elif role == "coat_panel":
            # Flared trench-coat panel: mostly dark charcoal iron body with bold oxidized verdigris bottom hem & inner lapel trim!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            hem_band = smoothstep(0.70, 0.76, vn)
            # Sleek verdigris lapel stripe along front edge (matching collarvent.jpg dark iron + teal trim!)
            lapel_stripe = smoothstep(0.40, 0.46, U) * (1.0 - smoothstep(0.62, 0.68, U))
            verd_m = np.clip(np.maximum(hem_band, lapel_stripe * 0.90), 0.0, 1.0)
            seam = 1.0 - smoothstep(0.012, 0.032, np.abs(vn - 0.72))
            col = iron_base * (1.0 - verd_m[..., None]) + verd_base * verd_m[..., None]
            col = col * (1.0 - 0.68 * seam[..., None]) + CAVITY_BLK * (0.68 * seam[..., None])

            tile_col = col
            tile_ao = np.clip(0.56 + 0.34 * soft_n - 0.35 * seam, 0.20, 1.0)
            tile_rough = np.clip(0.58 + 0.14 * rust_m * verd_m, 0.38, 0.84)
            tile_metal = np.clip(0.58 * (1.0 - verd_m) + 0.42 * verd_m * (1.0 - rust_m), 0.12, 0.78)
            tile_h = np.clip(0.50 + 0.14 * pix_n - 0.32 * seam, 0.0, 1.0)

        elif role == "coat_back":
            # Heavy dark charcoal rear coat tail with broad oxidized verdigris bottom hem stripe (matches cv_4view.png!)
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            hem_band = smoothstep(0.72, 0.78, vn)
            seam = 1.0 - smoothstep(0.012, 0.030, np.abs(vn - 0.74))
            col = iron_base * (1.0 - hem_band[..., None]) + verd_base * hem_band[..., None]
            col = col * (1.0 - 0.65 * seam[..., None]) + CAVITY_BLK * (0.65 * seam[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.34 * soft_n - 0.32 * seam, 0.22, 1.0)
            tile_rough = np.clip(0.56 + 0.14 * rust_m * hem_band, 0.38, 0.84)
            tile_metal = np.clip(0.58 * (1.0 - hem_band) + 0.42 * hem_band * (1.0 - rust_m), 0.14, 0.78)
            tile_h = np.clip(0.50 + 0.14 * pix_n - 0.30 * seam, 0.0, 1.0)

        elif role == "verdigris_riveted":
            # Oxidized verdigris-copper cuff & hip pocket studded with crisp metallic steel rivets!
            col = verd_base.copy()
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            rivs = np.zeros_like(U)
            for rv in (0.30, 0.70):
                for ru in (0.16, 0.42, 0.66, 0.88):
                    dr = np.sqrt(((U - ru) / 0.048) ** 2 + ((vn - rv) / 0.095) ** 2)
                    rivs = np.maximum(rivs, 1.0 - smoothstep(0.55, 0.95, dr))
            col = col * (1.0 - 0.90 * rivs[..., None]) + RIVET_STEEL * (0.90 * rivs[..., None])
            tile_col = col
            tile_ao = np.clip(0.60 + 0.34 * soft_n + 0.16 * rivs, 0.26, 1.0)
            tile_rough = np.clip(0.56 + 0.16 * rust_m - 0.28 * rivs, 0.20, 0.84)
            tile_metal = np.clip(0.46 * (1.0 - rust_m) + 0.46 * rivs, 0.12, 0.92)
            tile_h = np.clip(0.50 + 0.14 * pix_n + 0.36 * rivs, 0.0, 1.0)

        elif role == "verdigris_boot":
            # Chunky beveled verdigris-copper armored boot with thick dark-iron sole tread at bottom (vn < 0.36)!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            sole = 1.0 - smoothstep(0.30, 0.37, vn)
            seam = 1.0 - smoothstep(0.015, 0.036, np.abs(vn - 0.34))
            col = verd_base * (1.0 - sole[..., None]) + iron_base * sole[..., None]
            col = col * (1.0 - 0.68 * seam[..., None]) + CAVITY_BLK * (0.68 * seam[..., None])
            tile_col = col
            tile_ao = np.clip(0.56 + 0.36 * soft_n - 0.34 * seam, 0.22, 1.0)
            tile_rough = np.clip(0.58 + 0.16 * rust_m * (1.0 - sole) + 0.14 * sole, 0.38, 0.88)
            tile_metal = np.clip(0.48 * (1.0 - rust_m) * (1.0 - sole) + 0.65 * sole, 0.12, 0.82)
            tile_h = np.clip(0.50 + 0.14 * pix_n - 0.32 * seam, 0.0, 1.0)

        elif role == "verdigris_metal":
            # Pure patinated verdigris-copper armor plates, shoulder yoke & chunky peace-sign hand/fingers!
            tile_col = verd_base
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.54 + 0.20 * rust_m, 0.36, 0.84)
            tile_metal = np.clip(0.48 * (1.0 - rust_m), 0.12, 0.68)
            tile_h = np.clip(0.48 + 0.18 * pix_n + 0.12 * med_n, 0.0, 1.0)

        elif role == "dark_iron":
            # Heavy dark charcoal forged iron inner tunic, faceted sleeves, trousers & tucked fist
            tile_col = iron_base
            tile_ao = np.clip(0.56 + 0.36 * soft_n, 0.24, 1.0)
            tile_rough = np.clip(0.52 + 0.16 * (1.0 - pix_n), 0.34, 0.80)
            tile_metal = np.clip(0.68 - 0.16 * (1.0 - soft_n), 0.45, 0.84)
            tile_h = np.clip(0.48 + 0.16 * pix_n + 0.10 * med_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Collarvent")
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
    bsdf.inputs["Emission Strength"].default_value = 1.35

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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.50), 215.0, 1.8, (1.00, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 105.0, 2.4, (0.92, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 145.0, 1.6, (0.98, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="collarvent_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.52, -1.80, 0.72)),
            ("front",      ( 0.00, -1.92, 0.52)),
            ("side_back",  ( 1.24,  1.48, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 1,908t from loop.glb, RIGHT: New Sculpt, max_m=0.575)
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
        s_shelf = MAX_M  # True shelf scale max_m = 0.575m
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.36, 0.0, 0.72)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.36, 0.0, 0.72)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.70))
        shelf = bpy.context.active_object
        shelf.scale = (2.6, 0.85, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.42, 1.20))
        backwall = bpy.context.active_object
        backwall.scale = (2.6, 0.04, 1.05)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.62))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.6, 0.85, 0.04)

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
        cam.location = (0.0, -1.35, 1.02)
        cam.rotation_euler = (Vector((0.0, 0.0, 1.00)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (collarvent.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(74, 148, 86))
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
        "home": "metal",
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
        "material_names": ["M_Collarvent"],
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
