#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Hoarfrost Pane (`hoarfrost_pane`)
Gallery Source #514 · Home: `relay` (`scenery/loop.glb`, max_m: 0.51, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,640 tris vs 3,684 raw -> ~55.5% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 39 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Slightly tilted hourglass-waisted frosted windowpane (`pane_glass`) framed by four forged wrought-iron
    bars (`frame_top`, `frame_bot`, `frame_r`, `frame_l`) with flared gothic corner finials
  - Glowing 3D crystalline 6-pointed frost-star eyes (`eye_star_r`, `eye_star_l`) and deadpan flat
    frost-bar mouth (`mouth_bar`) mounted cleanly in relief on the upper frosted pane
  - Billowing diamond-quilted cream-white winter curtain cape (`cape_roll`, `cape_drape`) clipped over
    the top bar by three wrought-iron bone-scroll clasps (`clasp_0..2`)
  - Skeletal forged wrought-iron arms (`arm_r_up/low`, `hand_r`, `arm_l_up/low`, `claw_l0..3`) and
    wide-stance legs (`leg_r_up/low`, `leg_l_up/low`) with 4-spoke star-tripod iron feet (`foot_r_a/b`,
    `foot_l_a/b`) resting flat on Z = 0.000, plus a strapped cream-leather knee pouch (`knee_pouch`,
    `pouch_strap_top`, `pouch_strap_bot`) on the bent left leg
  - Giant diagonal hoarfrost ice broadsword (`sword_hilt`, `sword_guard`, `sword_blade`) bristling
    with six jagged crystalline frost-fern shards (`frost_spike_0..5`) and a sweeping luminous
    connected frost slash crescent (`frost_arc`)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hoarfrost_pane"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hoarfrost_pane.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hoarfrost_pane"
DISPLAY_NAME = "Hoarfrost Pane"
GALLERY_NUM = 514
CATEGORY = "Relay"
HOME_ID = "relay"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.51
ORIGINAL_RAW_TRIS = 3684
ORIGINAL_DIMS_BLENDER = [0.9416, 0.3871, 1.0000]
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


def make_closed_loft(rings: list, smooth: bool = True, smooth_caps: bool = False,
                     v_vals: list = None, u_fracs: list = None):
    """
    Watertight closed manifold loft with strictly disjoint, zero-overlap UV mapping:
      - Side wall: U in [0.02, 0.98], V in [0.14, 0.86]
      - Bottom cap: U in [0.06, 0.44], V in [0.02, 0.11]
      - Top cap:    U in [0.56, 0.94], V in [0.89, 0.98]
    Optional `u_fracs` (len == n_seg + 1, monotonic 0..1) lets wide slab faces claim proportional UV width!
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
    if u_fracs is None:
        u_fracs = [s / n_seg for s in range(n_seg + 1)]

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.14, 0.86

    for r in range(n_rings - 1):
        v0 = v_min + (v_max - v_min) * v_vals[r]
        v1 = v_min + (v_max - v_min) * v_vals[r + 1]
        base0, base1 = r * n_seg, (r + 1) * n_seg
        for s in range(n_seg):
            s_next = (s + 1) % n_seg
            u0 = u_min + (u_max - u_min) * u_fracs[s]
            u1 = u_min + (u_max - u_min) * u_fracs[s + 1]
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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 6, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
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


def make_crystal_star(center: Vector, right_v: Vector, up_v: Vector, normal_v: Vector,
                      r_out: float, r_in: float, thickness: float, n_pts: int = 6):
    """Build a crisp 3D faceted crystalline 6-pointed frost star prism protruding along `normal_v`."""
    n = normal_v.normalized()
    u = right_v.normalized()
    v = up_v.normalized()
    rings = []
    for dn, sc in [(-0.45 * thickness, 0.95), (0.55 * thickness, 1.00)]:
        c = center + n * dn
        ring = []
        for k in range(2 * n_pts):
            a = math.pi * 0.5 + math.pi * k / n_pts
            r = (r_out if k % 2 == 0 else r_in) * sc
            p = c + u * (r * math.cos(a)) + v * (r * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    # Slight raised jewel center on front face by nudging top cap center forward via closed loft?
    # Flat crisp bevelled star prism has 0 opposing normals and razor-sharp readability!
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


def make_pane_transform():
    """Heroic slightly tilted windowpane coordinate frame matching hoarfrost_pane.jpg."""
    # Top leans slightly toward -X (roll ~ +11 deg around Y, tiny yaw ~ -4 deg around Z)
    origin = Vector((-0.070, 0.010, 0.655))
    rot = Euler((math.radians(-4.0), math.radians(-12.0), math.radians(-4.0)), "XYZ").to_matrix()
    return origin, rot


def make_quilted_cape(origin: Vector, rot: Matrix):
    """Build billowing diamond-quilted padded winter curtain cape sweeping behind and to -X."""
    row_specs = [
        # (t_row, x_left, x_right, y_back, z_val, sway_amp)
        (0.00, -0.495, -0.155, 0.140, 0.475, 0.020),  # broad billowing bottom-left hem!
        (0.25, -0.415, -0.095, 0.114, 0.592, 0.017),
        (0.50, -0.335, -0.030, 0.088, 0.712, 0.014),
        (0.75, -0.268, +0.024, 0.064, 0.832, 0.009),
        (1.00, -0.235, +0.015, 0.036, 0.945, 0.004),  # tucked cleanly into cape_roll at top bar!
    ]
    n_cols = 5
    thick = 0.022
    rings = []
    for t, xl, xr, yb, zv, amp in row_specs:
        ring = []
        for c in range(n_cols):
            u = c / (n_cols - 1)
            px = xl + (xr - xl) * u
            wave_y = amp * math.sin(u * 2.2 * math.pi + 0.5 * t)
            wave_z = -0.026 * (1.0 - t) * (1.0 - u) + 0.014 * math.sin(u * math.pi)
            py = yb + wave_y + 0.024 * (1.0 - u) * (1.0 - t)
            pz = zv + wave_z
            ring.append((px, py, pz))
        for c in range(n_cols - 1, -1, -1):
            u = c / (n_cols - 1)
            px = xl + (xr - xl) * u
            wave_y = amp * math.sin(u * 2.2 * math.pi + 0.5 * t)
            wave_z = -0.026 * (1.0 - t) * (1.0 - u) + 0.014 * math.sin(u * math.pi)
            py = yb + wave_y + 0.024 * (1.0 - u) * (1.0 - t) - thick
            pz = zv + wave_z
            ring.append((px, py, pz))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Hoarfrost Pane 3D Sculpt Assembly (43 Watertight Manifold Shells)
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

    PANE_O, PANE_R = make_pane_transform()

    def p2w(lx: float, ly: float, lz: float) -> Vector:
        return PANE_O + (PANE_R @ Vector((lx, ly, lz)))

    # =========================================================================
    # 1. HOURGLASS-WAISTED FROSTED WINDOWPANE + GLOWING FROST-STAR EYES & MOUTH
    # =========================================================================
    pane_z_spec = [
        (-0.295, 0.132, 0.015),  # bottom rail seating
        (-0.100, 0.114, 0.015),  # subtle gothic hourglass waist cinch
        (+0.100, 0.118, 0.015),  # mid-upper pane
        (+0.295, 0.136, 0.015),  # top rail seating
    ]
    pane_rings = []
    for lz, hw, ht in pane_z_spec:
        pts_l = [(-hw, -ht, lz), (+hw, -ht, lz), (+hw, +ht, lz), (-hw, +ht, lz)]
        pane_rings.append([tuple(p2w(*pt)) for pt in pts_l])
    add_shell("pane_glass", "frost_pane", make_closed_loft(
        pane_rings, smooth=False, smooth_caps=False, u_fracs=[0.0, 0.42, 0.50, 0.92, 1.0]
    ))

    # Glowing 3D 6-pointed crystalline frost-star eyes mounted in relief on the upper frosted pane!
    pane_right = PANE_R @ Vector((1.0, 0.0, 0.0))
    pane_up = PANE_R @ Vector((0.0, 0.0, 1.0))
    pane_front = PANE_R @ Vector((0.0, -1.0, 0.0))
    for side, lx in (("r", -0.052), ("l", +0.052)):
        add_shell(f"eye_star_{side}", "frost_eye", make_crystal_star(
            center=p2w(lx, -0.018, 0.195),
            right_v=pane_right, up_v=pane_up, normal_v=pane_front,
            r_out=0.044, r_in=0.016, thickness=0.016, n_pts=6
        ))

    # Deadpan flat glowing frost-bar mouth right beneath the twin frost stars!
    mb_rings = []
    for ly in (-0.010, -0.025):
        ring = [
            tuple(p2w(-0.036, ly, 0.118)),
            tuple(p2w(+0.036, ly, 0.118)),
            tuple(p2w(+0.036, ly, 0.130)),
            tuple(p2w(-0.036, ly, 0.130)),
        ]
        mb_rings.append(ring)
    add_shell("mouth_bar", "frost_eye", make_closed_loft(mb_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 2. FORGED WROUGHT-IRON WINDOW FRAME (4 Rails with Gothic Flared Corners & Knuckles!)
    # =========================================================================
    add_shell("frame_r", "wrought_iron", build_frame_tube(
        [p2w(-0.155, 0.0, -0.315), p2w(-0.136, 0.0, -0.255), p2w(-0.118, 0.0, 0.000),
         p2w(-0.132, 0.0, +0.245), p2w(-0.160, 0.0, +0.320)],
        [(0.024, 0.024), (0.022, 0.022), (0.018, 0.020), (0.022, 0.022), (0.025, 0.025)],
        n_seg=6, ref_up=pane_front, smooth=False
    ))
    add_shell("frame_l", "wrought_iron", build_frame_tube(
        [p2w(+0.152, 0.0, -0.315), p2w(+0.134, 0.0, -0.255), p2w(+0.120, 0.0, 0.000),
         p2w(+0.134, 0.0, +0.245), p2w(+0.156, 0.0, +0.320)],
        [(0.024, 0.024), (0.022, 0.022), (0.018, 0.020), (0.022, 0.022), (0.025, 0.025)],
        n_seg=6, ref_up=pane_front, smooth=False
    ))
    add_shell("frame_top", "wrought_iron", build_frame_tube(
        [p2w(-0.164, 0.0, +0.312), p2w(-0.075, 0.0, +0.300), p2w(+0.075, 0.0, +0.300), p2w(+0.162, 0.0, +0.312)],
        [(0.025, 0.025), (0.020, 0.021), (0.020, 0.021), (0.025, 0.025)],
        n_seg=6, ref_up=pane_front, smooth=False
    ))
    add_shell("frame_bot", "wrought_iron", build_frame_tube(
        [p2w(-0.158, 0.0, -0.306), p2w(-0.075, 0.0, -0.296), p2w(+0.075, 0.0, -0.296), p2w(+0.156, 0.0, -0.306)],
        [(0.025, 0.025), (0.020, 0.021), (0.020, 0.021), (0.025, 0.025)],
        n_seg=6, ref_up=pane_front, smooth=False
    ))

    # =========================================================================
    # 3. DIAMOND-QUILTED WHITE WINTER CURTAIN CAPE + 3 WROUGHT-IRON BONE CLASPS
    # =========================================================================
    add_shell("cape_roll", "quilted_cape", build_frame_tube(
        [p2w(-0.132, 0.014, +0.312), p2w(-0.045, 0.016, +0.316),
         p2w(+0.045, 0.016, +0.316), p2w(+0.130, 0.014, +0.312)],
        [(0.028, 0.026), (0.032, 0.028), (0.032, 0.028), (0.028, 0.026)],
        n_seg=8, ref_up=pane_front, smooth=True
    ))
    add_shell("cape_drape", "quilted_cape", make_quilted_cape(PANE_O, PANE_R))

    for ci, lx in enumerate((-0.078, 0.000, +0.078)):
        c_pts = [
            p2w(lx, +0.042, +0.326),
            p2w(lx, +0.012, +0.348),
            p2w(lx, -0.024, +0.325),
            p2w(lx, -0.022, +0.278),
        ]
        c_rads = [(0.014, 0.012), (0.012, 0.011), (0.013, 0.011), (0.010, 0.009)]
        add_shell(f"clasp_{ci}", "wrought_iron", build_frame_tube(
            c_pts, c_rads, n_seg=5, ref_up=pane_right, smooth=False
        ))

    # =========================================================================
    # 4. SKELETAL WROUGHT-IRON ARMS + CLAWED HANDS
    # =========================================================================
    p_sh_r = p2w(-0.125, -0.004, +0.065)
    p_el_r = Vector((-0.342, -0.028, 0.625))
    p_wr_r = Vector((-0.312, -0.105, 0.455))
    add_shell("arm_r_up", "wrought_iron", build_frame_tube(
        [p_sh_r, p_sh_r.lerp(p_el_r, 0.25), p_sh_r.lerp(p_el_r, 0.75), p_el_r],
        [(0.022, 0.022), (0.014, 0.014), (0.014, 0.014), (0.023, 0.023)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))
    p_el_r_low = p_el_r + (p_el_r - p_wr_r).normalized() * 0.008 + Vector((0.002, 0.002, 0.002))
    add_shell("arm_r_low", "wrought_iron", build_frame_tube(
        [p_el_r_low, p_el_r.lerp(p_wr_r, 0.28), p_el_r.lerp(p_wr_r, 0.76), p_wr_r],
        [(0.021, 0.021), (0.014, 0.014), (0.013, 0.013), (0.020, 0.020)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))
    add_shell("hand_r", "wrought_iron", build_frame_tube(
        [p_wr_r + Vector((-0.028, -0.008, -0.012)), p_wr_r + Vector((0.002, -0.012, -0.005)), p_wr_r + Vector((0.032, -0.008, 0.006))],
        [(0.023, 0.021), (0.027, 0.024), (0.023, 0.021)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Left Arm (+X side): high arching skeletal arm fanning 4 sharp iron spider-claws down onto ice blade!
    p_sh_l = p2w(+0.125, -0.004, +0.095)
    p_el_l = Vector((+0.198, -0.032, 0.875))
    p_wr_l = Vector((+0.268, -0.094, 0.746))
    add_shell("arm_l_up", "wrought_iron", build_frame_tube(
        [p_sh_l, p_sh_l.lerp(p_el_l, 0.25), p_sh_l.lerp(p_el_l, 0.75), p_el_l],
        [(0.021, 0.021), (0.013, 0.013), (0.013, 0.013), (0.022, 0.022)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))
    p_el_l_low = p_el_l + (p_el_l - p_wr_l).normalized() * 0.008 + Vector((-0.002, 0.002, 0.002))
    add_shell("arm_l_low", "wrought_iron", build_frame_tube(
        [p_el_l_low, p_el_l.lerp(p_wr_l, 0.25), p_el_l.lerp(p_wr_l, 0.75), p_wr_l],
        [(0.020, 0.020), (0.013, 0.013), (0.012, 0.012), (0.018, 0.018)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))
    claw_targets = [
        Vector((+0.195, -0.106, 0.625)),
        Vector((+0.250, -0.112, 0.630)),
        Vector((+0.308, -0.112, 0.658)),
        Vector((+0.358, -0.108, 0.690)),
    ]
    for ci, tip in enumerate(claw_targets):
        base_c = p_wr_l + Vector((0.0045 * (ci - 1.5), -0.002 * (ci % 2), 0.005 + 0.002 * ci))
        mid = base_c.lerp(tip, 0.45) + Vector((0.008 * (ci - 1.5), -0.012, 0.016))
        add_shell(f"claw_l{ci}", "wrought_iron", build_frame_tube(
            [base_c, mid, tip],
            [(0.011, 0.010), (0.0075, 0.0065), (0.003, 0.003)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 5. SKELETAL WROUGHT-IRON LEGS + 4-SPOKE STAR FEET (Z = 0.000) + KNEE POUCH
    # =========================================================================
    p_hip_r = p2w(-0.132, 0.0, -0.295)
    p_kn_r = Vector((-0.268, -0.012, 0.205))
    p_an_r = Vector((-0.362, -0.018, 0.038))
    add_shell("leg_r_up", "wrought_iron", build_frame_tube(
        [p_hip_r, p_hip_r.lerp(p_kn_r, 0.26), p_hip_r.lerp(p_kn_r, 0.74), p_kn_r],
        [(0.025, 0.025), (0.016, 0.016), (0.016, 0.016), (0.024, 0.024)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))
    p_kn_r_low = p_kn_r + (p_kn_r - p_an_r).normalized() * 0.008 + Vector((0.002, 0.002, 0.001))
    add_shell("leg_r_low", "wrought_iron", build_frame_tube(
        [p_kn_r_low, p_kn_r.lerp(p_an_r, 0.25), p_kn_r.lerp(p_an_r, 0.78), p_an_r],
        [(0.022, 0.022), (0.015, 0.015), (0.014, 0.014), (0.021, 0.021)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    p_hip_l = p2w(+0.132, 0.0, -0.295)
    p_kn_l = Vector((+0.192, -0.010, 0.278))
    p_an_l = Vector((+0.098, +0.002, 0.038))
    add_shell("leg_l_up", "wrought_iron", build_frame_tube(
        [p_hip_l, p_hip_l.lerp(p_kn_l, 0.28), p_hip_l.lerp(p_kn_l, 0.72), p_kn_l],
        [(0.025, 0.025), (0.016, 0.016), (0.016, 0.016), (0.024, 0.024)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))
    p_kn_l_low = p_kn_l + (p_kn_l - p_an_l).normalized() * 0.008 + Vector((-0.002, 0.002, 0.001))
    add_shell("leg_l_low", "wrought_iron", build_frame_tube(
        [p_kn_l_low, p_kn_l.lerp(p_an_l, 0.25), p_kn_l.lerp(p_an_l, 0.78), p_an_l],
        [(0.022, 0.022), (0.015, 0.015), (0.014, 0.014), (0.021, 0.021)],
        n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    for fname, ank in (("r", p_an_r), ("l", p_an_l)):
        add_shell(f"foot_{fname}_a", "wrought_iron", build_frame_tube(
            [Vector((ank.x - 0.068, ank.y - 0.036, 0.006)), Vector((ank.x, ank.y, 0.035)), Vector((ank.x + 0.068, ank.y + 0.036, 0.006))],
            [(0.006, 0.006), (0.020, 0.018), (0.006, 0.006)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
        ))
        add_shell(f"foot_{fname}_b", "wrought_iron", build_frame_tube(
            [Vector((ank.x + 0.062, ank.y - 0.052, 0.006)), Vector((ank.x + 0.002, ank.y - 0.002, 0.039)), Vector((ank.x - 0.062, ank.y + 0.052, 0.006))],
            [(0.006, 0.006), (0.019, 0.017), (0.006, 0.006)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    shin_dir = (p_an_l - p_kn_l).normalized()
    shin_mid = p_kn_l.lerp(p_an_l, 0.28)
    shin_out = Vector((1.0, -0.15, 0.0)).normalized()
    shin_fwd = shin_out.cross(shin_dir).normalized()
    for sname, t_s in (("top", 0.19), ("bot", 0.38)):
        sc = p_kn_l.lerp(p_an_l, t_s)
        add_shell(f"pouch_strap_{sname}", "leather_pouch", build_frame_tube(
            [sc - shin_dir * 0.012, sc + shin_dir * 0.012],
            [(0.025, 0.025), (0.025, 0.025)],
            n_seg=6, ref_up=shin_out, smooth=False
        ))
    p_c = shin_mid + shin_out * 0.032
    pouch_rings = []
    for ds, r_m in [(-0.036, 0.88), (-0.012, 1.00), (+0.026, 1.00), (+0.038, 0.85)]:
        c = p_c + shin_dir * ds
        ring = [
            tuple(c + shin_out * (-0.020 * r_m) + shin_fwd * (-0.024 * r_m)),
            tuple(c + shin_out * (+0.020 * r_m) + shin_fwd * (-0.024 * r_m)),
            tuple(c + shin_out * (+0.020 * r_m) + shin_fwd * (+0.024 * r_m)),
            tuple(c + shin_out * (-0.020 * r_m) + shin_fwd * (+0.024 * r_m)),
        ]
        pouch_rings.append(ring)
    add_shell("knee_pouch", "leather_pouch", make_closed_loft(pouch_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 6. GIANT HOARFROST ICE BROADSWORD + JAGGED FROST SHARDS + SLASH CRESCENT
    # =========================================================================
    sw_pommel = Vector((-0.445, -0.118, 0.422))
    sw_guard_p = Vector((-0.232, -0.114, 0.492))
    sw_tip = Vector((+0.405, -0.106, 0.708))
    sw_dir = (sw_tip - sw_pommel).normalized()
    sw_flat = Vector((0.0, -1.0, 0.0))
    sw_up = sw_dir.cross(sw_flat).normalized()
    if sw_up.z < 0:
        sw_up = -sw_up

    add_shell("sword_hilt", "wrought_iron", build_frame_tube(
        [sw_pommel, sw_pommel.lerp(sw_guard_p, 0.14), sw_pommel.lerp(sw_guard_p, 0.86), sw_guard_p + sw_dir * 0.008],
        [(0.023, 0.023), (0.014, 0.014), (0.015, 0.015), (0.021, 0.021)],
        n_seg=6, ref_up=sw_up, smooth=False
    ))
    add_shell("sword_guard", "wrought_iron", build_frame_tube(
        [sw_guard_p - sw_dir * 0.016, sw_guard_p + sw_dir * 0.008, sw_guard_p + sw_dir * 0.028],
        [(0.020, 0.036), (0.024, 0.052), (0.018, 0.034)],
        n_seg=6, ref_up=sw_up, smooth=False
    ))

    blade_specs = [
        (0.00, 0.044, 0.015, 0.000),
        (0.28, 0.052, 0.016, 0.000),
        (0.62, 0.062, 0.016, 0.000),
        (0.88, 0.068, 0.015, +0.006),
        (1.00, 0.014, 0.008, +0.034),
    ]
    blade_rings = []
    for bt, hw, ht, up_shift in blade_specs:
        c = sw_guard_p.lerp(sw_tip, bt) + sw_up * up_shift
        pts_b = [
            c + sw_flat * ht + sw_up * (0.72 * hw),
            c + sw_flat * ht - sw_up * (0.72 * hw),
            c - sw_up * hw,
            c - sw_flat * ht - sw_up * (0.72 * hw),
            c - sw_flat * ht + sw_up * (0.72 * hw),
            c + sw_up * hw,
        ]
        blade_rings.append([(p.x, p.y, p.z) for p in pts_b])
    add_shell("sword_blade", "frost_sword", make_closed_loft(
        blade_rings, smooth=False, smooth_caps=False, u_fracs=[0.0, 0.36, 0.43, 0.50, 0.86, 0.93, 1.0]
    ))

    # 6 bold swept crystalline hoarfrost fern-shards raking forward along the lower cutting edge!
    spike_specs = [
        (0.16, 0.042, 0.046),
        (0.30, 0.046, 0.058),
        (0.45, 0.052, 0.066),
        (0.60, 0.056, 0.072),
        (0.75, 0.058, 0.074),
        (0.88, 0.052, 0.068),
    ]
    for si, (bt, hw, slen) in enumerate(spike_specs):
        base_p = sw_guard_p.lerp(sw_tip, bt) - sw_up * (hw * 0.65)
        tip_p = base_p - sw_up * (slen * 0.78) + sw_dir * (slen * 0.95)
        add_shell(f"frost_spike_{si}", "frost_crystal", build_frame_tube(
            [base_p, tip_p],
            [(0.018, 0.013), (0.003, 0.003)],
            n_seg=4, ref_up=sw_flat, seam_angle=math.pi * 0.25, smooth=False
        ))

    # Graceful 7-point sweeping crystalline hoarfrost slash crescent curving smoothly around blade tip!
    arc_pts = [
        sw_guard_p.lerp(sw_tip, 0.64) - sw_up * 0.046,
        sw_guard_p.lerp(sw_tip, 0.82) - sw_up * 0.056,
        sw_tip + Vector((+0.015, 0.000, -0.044)),
        sw_tip + Vector((+0.052, 0.004, +0.008)),
        sw_tip + Vector((+0.062, 0.008, +0.078)),
        sw_tip + Vector((+0.042, 0.012, +0.145)),
        sw_tip + Vector((-0.010, 0.016, +0.192)),
    ]
    arc_rads = [
        (0.011, 0.015),
        (0.013, 0.022),
        (0.014, 0.026),
        (0.014, 0.028),
        (0.012, 0.022),
        (0.008, 0.014),
        (0.003, 0.005),
    ]
    add_shell("frost_arc", "frost_crystal", build_frame_tube(
        arc_pts, arc_rads, n_seg=5, ref_up=sw_flat, smooth=True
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

    def place_row(names: list, v0: float, v1: float, gap_u: float = 0.0155, u_start: float = 0.012, u_end: float = 0.988):
        n = len(names)
        total_w = (u_end - u_start) - gap_u * (n - 1)
        w = total_w / n
        for idx, nm in enumerate(names):
            a = u_start + idx * (w + gap_u)
            layout[nm] = (a, v0, a + w, v1)

    # Row 1: Huge Hero Focal Tiles — Frosted Windowpane, Quilted Curtain Cape, Hoarfrost Ice Broadsword!
    layout["pane_glass"]  = (0.012, 0.640, 0.420, 0.988)
    layout["cape_drape"]  = (0.436, 0.640, 0.700, 0.988)
    layout["sword_blade"] = (0.716, 0.640, 0.988, 0.988)

    # Row 2: Frame Rails, Cape Roll, Frost Arc, Knee Pouch (7 tiles, V = 0.430..0.624, 198px tall!)
    place_row([
        "frame_r", "frame_l", "frame_top", "frame_bot",
        "cape_roll", "frost_arc", "knee_pouch"
    ], 0.430, 0.624, gap_u=0.016)

    # Row 3: Skeletal Iron Arms, Legs & Sword Hilt/Guard (10 tiles, V = 0.255..0.414, 162px tall!)
    place_row([
        "arm_r_up", "arm_r_low", "arm_l_up", "arm_l_low",
        "leg_r_up", "leg_r_low", "leg_l_up", "leg_l_low",
        "sword_hilt", "sword_guard"
    ], 0.255, 0.414, gap_u=0.0155)

    # Row 4: Clasps, Star Eyes, Mouth Bar, Hand, Pouch Straps, Star Feet (11 tiles, V = 0.118..0.239, 124px tall!)
    place_row([
        "clasp_0", "clasp_1", "clasp_2",
        "eye_star_r", "eye_star_l", "mouth_bar", "hand_r",
        "foot_r_a", "foot_r_b", "foot_l_a", "foot_l_b"
    ], 0.118, 0.239, gap_u=0.0155)

    # Row 5: Frost Spikes, Left Claws & Pouch Straps (12 tiles, V = 0.012..0.102, 92px tall!)
    place_row([
        "frost_spike_0", "frost_spike_1", "frost_spike_2",
        "frost_spike_3", "frost_spike_4", "frost_spike_5",
        "claw_l0", "claw_l1", "claw_l2", "claw_l3",
        "pouch_strap_top", "pouch_strap_bot"
    ], 0.012, 0.102, gap_u=0.0155)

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


def fern_frost_field(px: np.ndarray, py: np.ndarray, origins: list, seed: int = 0) -> np.ndarray:
    """Synthesize feathery crystalline branching hoarfrost fern plumes across a 2D face!"""
    acc = np.zeros_like(px, dtype=np.float32)
    fine = fbm_2d(px, py, 28.0, 28.0, 2, seed + 19, wrap_u=False)
    for ox, oy, ang_deg, length, width in origins:
        ca = math.cos(math.radians(ang_deg))
        sa = math.sin(math.radians(ang_deg))
        dx = px - ox
        dy = py - oy
        along = dx * ca + dy * sa
        perp = -dx * sa + dy * ca
        t = along / max(length, 1e-4)
        in_len = smoothstep(-0.04, 0.08, t) * (1.0 - smoothstep(0.88, 1.05, t))
        # Main fern rib spine
        spine = (1.0 - smoothstep(0.012, 0.036, np.abs(perp))) * in_len
        # Branching chevron frost needles fanning at ~52 deg off the spine!
        chevron = np.abs(perp) - 0.65 * np.abs(np.sin((along * 26.0 - np.abs(perp) * 18.0 + 0.4 * fine) * math.pi)) * width * (1.0 - 0.65 * np.clip(t, 0.0, 1.0))
        plume = (1.0 - smoothstep(0.0, width * (0.95 - 0.55 * np.clip(t, 0.0, 1.0)), np.abs(perp))) * in_len
        needles = (0.5 + 0.5 * np.sin((along * 46.0 - np.abs(perp) * 32.0 + 1.4 * fine) * math.pi))
        frond = np.clip(np.maximum(spine, plume * (0.45 + 0.55 * needles) * smoothstep(0.25, 0.72, fine + 0.25)), 0.0, 1.0)
        acc = np.maximum(acc, frond)
    return acc


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 OPAQUE PBR textures:
    - Translucent-looking glacial blue frosted windowpane covered in feathery crystalline hoarfrost ferns
    - Glowing cool-cyan 6-pointed frost-star eyes & deadpan frost-bar mouth
    - Diamond-quilted cream-white winter curtain cape with puffed stitch pillowing
    - Patinated forged dark wrought iron with warm antique bronze-pewter edge highlights
    - Stitched cream-leather knee pouch & straps
    - Glacial crystalline broadsword encrusted in frosty white-cyan fern rime & luminous slash arc
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.30, 0.42, 0.54), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.45, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    ICE_DEEP      = np.array([0.135, 0.245, 0.365], dtype=np.float32)  # Deep glacial windowpane glass shadow
    ICE_MID       = np.array([0.295, 0.455, 0.600], dtype=np.float32)  # Clear frosted winter pane slate-blue
    ICE_FROST     = np.array([0.815, 0.915, 0.985], dtype=np.float32)  # Crystalline hoarfrost fern crystal
    ICE_WHITE     = np.array([0.970, 0.990, 1.000], dtype=np.float32)  # Pure rime-frost peak glint
    EYE_CYAN      = np.array([0.560, 0.855, 1.000], dtype=np.float32)  # Cool glacial star-eye glow
    IRON_DARK     = np.array([0.125, 0.122, 0.130], dtype=np.float32)  # Recessed forged iron crevice
    IRON_MID      = np.array([0.275, 0.268, 0.275], dtype=np.float32)  # Hammered gunmetal wrought iron
    IRON_BRONZE   = np.array([0.465, 0.415, 0.350], dtype=np.float32)  # Warm patinated bronze-iron highlight
    CAPE_SHADOW   = np.array([0.495, 0.555, 0.625], dtype=np.float32)  # Crisp cool-shadowed quilted stitch valley
    CAPE_CREAM    = np.array([0.905, 0.900, 0.880], dtype=np.float32)  # Padded off-white winter curtain
    LEATHER_DARK  = np.array([0.565, 0.520, 0.445], dtype=np.float32)  # Stitched cream leather crease
    LEATHER_LIGHT = np.array([0.855, 0.820, 0.745], dtype=np.float32)  # Soft pale-cream satchel leather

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

        seed = 5140 + idx * 37
        soft_n = fbm_2d(U, V, 7.0, 7.0, 3, seed + 3, wrap_u=False)
        med_n = fbm_2d(U, V, 18.0, 18.0, 3, seed + 17, wrap_u=False)
        fine_n = fbm_2d(U, V, 38.0, 38.0, 2, seed + 31, wrap_u=False)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.45, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "frost_pane":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            in_front = (U >= 0.01) & (U <= 0.43)
            fx = np.where(in_front, np.clip((U - 0.02) / 0.403, 0.0, 1.0), np.clip((U - 0.50) / 0.403, 0.0, 1.0))

            edge_dist = np.minimum(np.minimum(fx, 1.0 - fx), np.minimum(vn, 1.0 - vn))
            rim_frost = 1.0 - smoothstep(0.02, 0.13, edge_dist)
            t_ice = np.clip(0.22 + 0.38 * soft_n + 0.24 * med_n + 0.18 * (1.0 - vn), 0.0, 1.0)
            col = ICE_DEEP * (1.0 - t_ice[..., None]) + ICE_MID * t_ice[..., None]

            ferns = fern_frost_field(fx, vn, [
                (0.05, 0.08,  48.0, 0.72, 0.24),
                (0.32, 0.04,  58.0, 0.68, 0.22),
                (0.92, 0.14, 128.0, 0.66, 0.22),
                (0.10, 0.34,  44.0, 0.64, 0.20),
                (0.88, 0.46, 134.0, 0.58, 0.20),
                (0.55, 0.18,  72.0, 0.54, 0.18),
            ], seed=seed + 51)
            # Keep upper face clear deep slate-blue so the glowing 6-point star eyes pop dramatically!
            face_clear = np.exp(-(((fx - 0.50) / 0.42) ** 2)) * smoothstep(0.56, 0.74, vn)
            ferns = np.clip(ferns * (1.0 - 0.78 * face_clear) + rim_frost * (0.38 + 0.30 * med_n) * (1.0 - 0.5 * face_clear), 0.0, 1.0)

            eye_halo = np.zeros_like(U)
            for ex in (0.31, 0.69):
                de = np.sqrt(((fx - ex) / 0.16) ** 2 + ((vn - 0.83) / 0.10) ** 2)
                eye_halo = np.maximum(eye_halo, (1.0 - smoothstep(0.15, 1.0, de)) * in_front.astype(np.float32))
            dm = np.sqrt(((fx - 0.50) / 0.18) ** 2 + ((vn - 0.72) / 0.05) ** 2)
            eye_halo = np.maximum(eye_halo, (1.0 - smoothstep(0.15, 1.0, dm)) * in_front.astype(np.float32) * 0.65)

            frost_c = ICE_FROST * (1.0 - 0.55 * fine_n[..., None]) + ICE_WHITE * (0.55 * fine_n[..., None])
            col = col * (1.0 - 0.90 * ferns[..., None]) + frost_c * (0.90 * ferns[..., None])
            col = np.clip(col + EYE_CYAN * (0.20 * eye_halo[..., None]), 0.0, 1.0)

            frame_ao = 1.0 - smoothstep(0.0, 0.08, edge_dist)
            col = col * (1.0 - 0.42 * frame_ao[..., None]) + ICE_DEEP * (0.42 * frame_ao[..., None])

            tile_col = col
            tile_em = EYE_CYAN * (0.06 * ferns[..., None] + 0.28 * eye_halo[..., None])
            tile_ao = np.clip(0.72 + 0.24 * soft_n - 0.36 * frame_ao + 0.16 * ferns, 0.28, 1.0)
            tile_rough = np.clip(0.12 + 0.38 * ferns + 0.08 * (1.0 - med_n), 0.08, 0.62)
            tile_h = np.clip(0.40 + 0.46 * ferns + 0.10 * fine_n - 0.14 * frame_ao, 0.0, 1.0)

        elif role == "frost_eye":
            dc = np.sqrt(((U - 0.75) / 0.18) ** 2 + ((V - 0.935) / 0.045) ** 2)
            core = 1.0 - smoothstep(0.15, 0.95, dc)
            col = EYE_CYAN * (0.36 - 0.28 * core[..., None]) + ICE_WHITE * (0.64 + 0.28 * core[..., None])
            tile_col = np.clip(col, 0.0, 1.0)
            tile_em = EYE_CYAN * (0.65 + 0.35 * core[..., None]) + ICE_WHITE * (0.40 * core[..., None])
            tile_ao = np.ones_like(U)
            tile_rough = np.clip(0.12 + 0.10 * (1.0 - soft_n), 0.08, 0.26)
            tile_h = np.clip(0.55 + 0.30 * core + 0.10 * fine_n, 0.0, 1.0)

        elif role == "frost_sword":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            in_front = U < 0.48
            across = np.where(in_front, np.clip((U - 0.02) / 0.35, 0.0, 1.0), np.clip(1.0 - (U - 0.50) / 0.35, 0.0, 1.0))

            # Clear deeper glacial glass upper blade contrasting sharply with snow-white hoarfrost fern edge!
            t_ice = np.clip(0.18 + 0.36 * soft_n + 0.26 * vn + 0.14 * (1.0 - across), 0.0, 1.0)
            col = ICE_DEEP * (1.0 - t_ice[..., None]) + ICE_MID * t_ice[..., None]

            ferns = fern_frost_field(vn, across, [
                (0.06, 0.96, -120.0, 0.44, 0.16),
                (0.20, 0.96, -125.0, 0.52, 0.18),
                (0.35, 0.96, -128.0, 0.58, 0.20),
                (0.50, 0.96, -130.0, 0.64, 0.22),
                (0.66, 0.96, -132.0, 0.70, 0.24),
                (0.82, 0.96, -135.0, 0.74, 0.24),
                (0.95, 0.85, -145.0, 0.58, 0.20),
            ], seed=seed + 71)
            edge_rime = smoothstep(0.58, 0.94, across + 0.22 * (med_n - 0.5))
            frost_m = np.clip(np.maximum(ferns, edge_rime * (0.72 + 0.28 * fine_n)), 0.0, 1.0)
            spine_hi = (1.0 - smoothstep(0.02, 0.09, across)) * 0.50

            frost_c = ICE_FROST * (1.0 - 0.55 * fine_n[..., None]) + ICE_WHITE * (0.55 * fine_n[..., None])
            col = col * (1.0 - 0.92 * frost_m[..., None]) + frost_c * (0.92 * frost_m[..., None])
            col = np.clip(col + ICE_WHITE * (spine_hi[..., None] * 0.45), 0.0, 1.0)

            tile_col = col
            tile_em = EYE_CYAN * (0.14 * frost_m[..., None] + 0.08 * spine_hi[..., None])
            tile_ao = np.clip(0.74 + 0.24 * soft_n, 0.36, 1.0)
            tile_rough = np.clip(0.10 + 0.36 * frost_m + 0.08 * (1.0 - med_n), 0.08, 0.56)
            tile_h = np.clip(0.38 + 0.50 * frost_m + 0.10 * fine_n, 0.0, 1.0)

        elif role == "frost_crystal":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            feath = 0.5 + 0.5 * np.sin((vn * 24.0 + U * 10.0 + 1.2 * soft_n) * math.pi)
            t_c = np.clip(0.32 + 0.48 * feath + 0.20 * vn, 0.0, 1.0)
            col = EYE_CYAN * (1.0 - t_c[..., None]) + ICE_WHITE * t_c[..., None]
            tile_col = col
            tile_em = EYE_CYAN * (0.28 + 0.26 * t_c[..., None])
            tile_ao = np.clip(0.75 + 0.25 * feath, 0.45, 1.0)
            tile_rough = np.clip(0.16 + 0.24 * (1.0 - feath), 0.12, 0.46)
            tile_h = np.clip(0.32 + 0.52 * feath + 0.12 * fine_n, 0.0, 1.0)

        elif role == "wrought_iron":
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            joint_wear = 1.0 - smoothstep(0.08, 0.32, np.minimum(vn, 1.0 - vn))
            t_fe = np.clip(0.20 + 0.44 * soft_n + 0.28 * med_n + 0.26 * joint_wear, 0.0, 1.0)
            col = np.where(
                t_fe[..., None] < 0.52,
                IRON_DARK * (1.0 - t_fe[..., None] / 0.52) + IRON_MID * (t_fe[..., None] / 0.52),
                IRON_MID * (1.0 - (t_fe[..., None] - 0.52) / 0.48) + IRON_BRONZE * ((t_fe[..., None] - 0.52) / 0.48),
            )
            tile_col = col
            tile_ao = np.clip(0.58 + 0.38 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.40 - 0.14 * joint_wear - 0.10 * med_n + 0.08 * fine_n, 0.20, 0.56)
            tile_metal = np.clip(0.86 + 0.08 * joint_wear - 0.08 * (1.0 - soft_n), 0.72, 0.95)
            tile_h = np.clip(0.42 + 0.26 * med_n + 0.14 * fine_n, 0.0, 1.0)

        elif role == "quilted_cape":
            d1 = np.abs(np.sin((U * 14.0 + V * 10.0) * math.pi))
            d2 = np.abs(np.sin((U * 14.0 - V * 10.0) * math.pi))
            seam = np.maximum(1.0 - smoothstep(0.05, 0.17, d1), 1.0 - smoothstep(0.05, 0.17, d2))
            pillow = np.sqrt(np.clip(d1 * d2, 0.0, 1.0))
            weave = 0.5 + 0.5 * np.sin(U * 72.0 * math.pi) * np.sin(V * 72.0 * math.pi)
            t_q = np.clip(0.24 + 0.62 * pillow + 0.14 * soft_n - 0.42 * seam, 0.0, 1.0)
            col = CAPE_SHADOW * (1.0 - t_q[..., None]) + CAPE_CREAM * t_q[..., None]
            if name == "cape_drape":
                inner = smoothstep(0.48, 0.54, U)
                col = col * (1.0 - 0.26 * inner[..., None]) + CAPE_SHADOW * (0.26 * inner[..., None])
            tile_col = col
            tile_ao = np.clip(0.42 + 0.56 * pillow - 0.38 * seam, 0.20, 1.0)
            tile_rough = np.clip(0.84 + 0.08 * (1.0 - weave), 0.74, 0.95)
            tile_h = np.clip(0.22 + 0.66 * pillow - 0.36 * seam + 0.06 * weave, 0.0, 1.0)

        elif role == "leather_pouch":
            # Stitched cream-leather knee satchel & buckle straps!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            t_l = np.clip(0.32 + 0.44 * soft_n + 0.22 * med_n, 0.0, 1.0)
            col = LEATHER_DARK * (1.0 - t_l[..., None]) + LEATHER_LIGHT * t_l[..., None]
            h_v = 0.48 + 0.18 * soft_n
            if name == "knee_pouch":
                # Satchel flap seam across upper third (`vn ~ 0.66`) + stitched edge + tiny center snap stud!
                flap = 1.0 - smoothstep(0.015, 0.045, np.abs(vn - 0.66))
                stud = 1.0 - smoothstep(0.03, 0.065, np.sqrt((U - 0.25) ** 2 + (vn - 0.62) ** 2))
                col = col * (1.0 - 0.58 * flap[..., None]) + LEATHER_DARK * (0.58 * flap[..., None])
                col = col * (1.0 - 0.70 * stud[..., None]) + IRON_BRONZE * (0.70 * stud[..., None])
                h_v = h_v - 0.26 * flap + 0.22 * stud
            tile_col = col
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.72 + 0.14 * (1.0 - med_n), 0.56, 0.88)
            tile_h = np.clip(h_v, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_HoarfrostPane")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.46, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.80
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.50), 215.0, 1.8, (1.00, 0.99, 0.97))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.45), 110.0, 2.4, (0.90, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.55), 150.0, 1.6, (0.96, 0.98, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="hoarfrost_pane_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.49))
        solo_shots = [
            ("matched_3q", (-0.65, -1.78, 0.72)),
            ("front",      (0.00, -1.94, 0.52)),
            ("side_back",  (1.12,  1.52, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 3,684t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = MAX_M  # true shelf scale (max_m = 0.51)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.34, 0.0, 0.74)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.34, 0.0, 0.74)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.72))
        shelf = bpy.context.active_object
        shelf.scale = (2.4, 0.75, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.36, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.4, 0.04, 0.95)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.48))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.4, 0.75, 0.04)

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
        cam.location = (0.0, -1.42, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.98)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (hoarfrost_pane.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(72, 124, 168))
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
        "material_names": ["M_HoarfrostPane"],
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
