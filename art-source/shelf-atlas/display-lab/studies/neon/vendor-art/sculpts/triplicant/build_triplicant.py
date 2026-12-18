#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Triplicant (`triplicant`)
Gallery Source #311 · Home: `marionettes` (`scenery/attic.glb`, max_m: 0.668, glass_nodes: 0)
Category: Afterlight — "Three bickering red, blue and yellow light faces stage a puppet show on one collar"
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,106 tris vs 1,926 raw -> ~42.6% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 25 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Ornate flared 12-sided burgundy & pewter-silver court-mage bell-robe (`robe_body`) resting cleanly
    on `Z = 0.000`, inlaid with silver chevron apron trim, central golden-yellow chest diamond,
    flanking cyan-blue hip gems, and lower red skirt panels, plus twin pointed front coat-tail hem tabs
    (`hem_tab_r`, `hem_tab_l`) and sculpted circular pewter neck collar (`collar_ring`)
  - 8-pointed scalloped pewter-bordered jester collar (`collar_tab_0..7`) inlaid with vibrant Red,
    Cyan-Blue, and Golden-Yellow enamel gems around the full 360-degree neckline
  - 3 curved serpentine burgundy-and-pewter striped puppet necks (`neck_r`, `neck_c`, `neck_l`) rising
    from the collar opening
  - 3 iconic faceted spherical puppet heads (`head_red`, `head_blue`, `head_yellow`) striped in royal
    burgundy and brushed pewter with glowing RGB emissive light faces:
    - Left (`-X`): Angry shouting neon-red furrowed eyes & wide roaring mouth (`head_red`)
    - Center (tallest, `Z = 1.000`): Grumpy scowling ice-cyan eyes & frowning pout (`head_blue`)
    - Right (`+X`): Cheerful beaming golden-yellow squinting eyes & wide crescent grin (`head_yellow`)
  - Twin wide flared burgundy bell-sleeves (`sleeve_r`, `sleeve_l`) trimmed with pewter & yellow cuffs
  - Expressive chunky faceted pewter marionette hands: clenched right fist (`fist_r`, `-X`) and raised
    theatrical gesturing left palm (`palm_l`, `+X`) with 3 blocky splayed fingers (`finger_l_0..2`)
- Verified 6px UV gutter dilation (>=16px inter-island spacing, 0 UV overlaps)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/triplicant"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/triplicant.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "triplicant"
DISPLAY_NAME = "Triplicant"
GALLERY_NUM = 311
CATEGORY = "Afterlight"
HOME_ZONE = "marionettes"
SOURCE_PACK = "scenery/attic.glb"
MAX_M = 0.668
ORIGINAL_RAW_TRIS = 1926
ORIGINAL_DIMS_BLENDER = [0.7738, 0.5355, 1.0000]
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


def make_faceted_globe(center, rx: float, ry: float, rz: float, n_seg: int = 10, n_lat: int = 5,
                       rot_euler=(0.0, 0.0, 0.0), smooth: bool = False):
    """Build a crisp faceted puppet globe with UV seam at +Y (U = 0.50 is dead-center front -Y!)."""
    cx, cy, cz = center
    rot = Matrix.Identity(3)
    if any(abs(a) > 1e-6 for a in rot_euler):
        rot = Matrix.Rotation(rot_euler[2], 3, "Z") @ Matrix.Rotation(rot_euler[1], 3, "Y") @ Matrix.Rotation(rot_euler[0], 3, "X")
    rings = []
    lats = np.linspace(-0.41 * math.pi, 0.41 * math.pi, n_lat)
    for phi in lats:
        cp, sp = math.cos(phi), math.sin(phi)
        r_x, r_y = rx * cp, ry * cp
        z_local = rz * sp
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = rot @ Vector((r_x * math.cos(ang), r_y * math.sin(ang), z_local))
            ring.append((cx + p.x, cy + p.y, cz + p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=smooth)


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 5, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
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


def make_bevel_tab(spine_pts: list, widths: list, thicknesses: list, out_normal: Vector):
    """
    Build a watertight faceted 4-sided pointed diamond jester-collar or coat-tail tab along `spine_pts`.
    UV side wall: U=0.25 is outer top ridge, U=0.0/0.5 are bevel side edges, V=0.14 (root) -> 0.86 (point!).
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

    n_ref = out_normal.normalized()
    rings = []
    for i in range(n):
        t = tangents[i]
        n_loc = n_ref - t * n_ref.dot(t)
        if n_loc.length < 1e-4:
            alt = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.8 else Vector((1.0, 0.0, 0.0))
            n_loc = (alt - t * alt.dot(t)).normalized()
        else:
            n_loc.normalize()
        w_dir = t.cross(n_loc).normalized()

        w, th, p = widths[i], thicknesses[i], pts[i]
        p_r = p + w_dir * w
        p_t = p + n_loc * th
        p_l = p - w_dir * w
        p_b = p - n_loc * (th * 0.85)
        rings.append([
            (p_r.x, p_r.y, p_r.z),
            (p_t.x, p_t.y, p_t.z),
            (p_l.x, p_l.y, p_l.z),
            (p_b.x, p_b.y, p_b.z),
        ])
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Triplicant 3D Sculpt Assembly (25 Watertight Manifold Shells)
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
    # 1. ORNATE FLARED BURGUNDY & PEWTER BELL-ROBE (Flat Base on Z = 0.000!)
    # =========================================================================
    # Seam at +Y so U = 0.50 is dead-center front (-Y) for crisp symmetric chevron trim & gems!
    robe_spec = [
        # (z, rx, ry)
        (0.000, 0.272, 0.252),  # wide grounded flared bell-skirt hem on Z = 0.000
        (0.115, 0.238, 0.218),  # lower scalloped skirt apron flare
        (0.255, 0.168, 0.155),  # mid flared robe waist
        (0.395, 0.145, 0.135),  # cinched court-mage upper waist
        (0.520, 0.162, 0.148),  # upper shoulder bodice anchored cleanly under collar!
    ]
    robe_rings = []
    for z, rx, ry in robe_spec:
        ring = []
        for s in range(12):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 12
            ring.append((rx * math.cos(ang), ry * math.sin(ang), z))
        robe_rings.append(ring)
    add_shell("robe_body", "robe", make_closed_loft(robe_rings, smooth=False, smooth_caps=False))

    # Twin pointed scalloped front-hem pewter coat-tail tabs hugging the front bell skirt down to Z = 0.000!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        ht_pts = [
            (sgn * 0.088, -0.155, 0.168),  # rooted deeply inside lower front bell skirt!
            (sgn * 0.094, -0.212, 0.082),  # flush beveled pewter coat-tail crest
            (sgn * 0.088, -0.242, 0.008),  # pointed coat-tail tip resting at Z = 0.000!
        ]
        add_shell(f"hem_tab_{side}", "hem_tab", make_bevel_tab(
            ht_pts, widths=[0.044, 0.060, 0.008], thicknesses=[0.015, 0.014, 0.006],
            out_normal=Vector((sgn * 0.28, -0.94, 0.14))
        ))

    # Sculpted circular pewter neck collar rim (`Z = 0.495..0.558`) cradling the 3 puppet necks!
    col_rings = []
    for z, rx, ry in [(0.495, 0.154, 0.142), (0.558, 0.138, 0.128)]:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((rx * math.cos(ang), ry * math.sin(ang), z))
        col_rings.append(ring)
    add_shell("collar_ring", "pewter_trim", make_closed_loft(col_rings, smooth=False, smooth_caps=False))

    # =========================================================================
    # 2. 8-POINTED SCALLOPED JESTER/MAGE COLLAR WITH PRIMARY ENAMEL GEMS
    # =========================================================================
    # Arranged 360 deg around the neckline (-90 = front -Y, -180/+180 = -X, 0 = +X, +90 = back +Y)!
    # Matches triplicant.jpg exact front gem order: Red (outer-L), Red (inner-L), Blue (center), Yellow (inner-R), Red (outer-R)!
    collar_specs = [
        # (name, azimuth_deg, flare_mid, flare_tip, tip_z, width_mid, gem_color)
        ("collar_tab_0",  -90.0, 0.202, 0.248, 0.408, 0.072, "blue"),    # Front center: Cyan-Blue gem!
        ("collar_tab_1", -132.0, 0.212, 0.258, 0.424, 0.072, "red"),     # Front-left: Red gem!
        ("collar_tab_2",  -48.0, 0.212, 0.258, 0.424, 0.072, "yellow"),  # Front-right: Yellow gem!
        ("collar_tab_3", -174.0, 0.222, 0.278, 0.464, 0.068, "red"),     # Outer-left shoulder pauldron: Red!
        ("collar_tab_4",   -6.0, 0.222, 0.278, 0.464, 0.068, "red"),     # Outer-right shoulder pauldron: Red!
        ("collar_tab_5",  138.0, 0.204, 0.248, 0.432, 0.068, "yellow"),  # Rear-left: Yellow gem!
        ("collar_tab_6",   90.0, 0.198, 0.240, 0.418, 0.070, "blue"),    # Rear-center: Cyan-Blue gem!
        ("collar_tab_7",   42.0, 0.204, 0.248, 0.432, 0.068, "red"),     # Rear-right: Red gem!
    ]
    for tname, az_deg, f_mid, f_tip, tz, w_mid, gem_col in collar_specs:
        rad = math.radians(az_deg)
        ca, sa = math.cos(rad), math.sin(rad)
        r_dir = Vector((ca, sa, 0.0))
        p0 = r_dir * 0.108 + Vector((0.0, 0.0, 0.540))  # rooted deeply inside collar_ring!
        p1 = r_dir * f_mid + Vector((0.0, 0.0, 0.488))
        p2 = r_dir * f_tip + Vector((0.0, 0.0, tz))
        out_n = (r_dir * 0.55 + Vector((0.0, 0.0, 0.84))).normalized()
        add_shell(tname, f"collar_{gem_col}", make_bevel_tab(
            [p0, p1, p2], widths=[0.046, w_mid, 0.006], thicknesses=[0.019, 0.019, 0.005],
            out_normal=out_n
        ))

    # =========================================================================
    # 3. THREE STOUT CURVED SERPENTINE STRIPED MARIONETTE NECKS (`neck_r`, `neck_c`, `neck_l`)
    # =========================================================================
    neck_specs = [
        ("neck_r", [
            (-0.072,  0.005, 0.502),  # rooted deeply inside collar_ring!
            (-0.132, -0.006, 0.578),
            (-0.195, -0.018, 0.642),
            (-0.236, -0.025, 0.698),
            (-0.244, -0.028, 0.748),  # anchored deeply inside head_red!
        ]),
        ("neck_c", [
            ( 0.000,  0.010, 0.502),  # rooted deeply inside collar_ring!
            ( 0.008,  0.008, 0.598),
            (-0.014,  0.002, 0.690),  # signature graceful puppet S-curve!
            (-0.010, -0.010, 0.785),
            (-0.004, -0.018, 0.862),  # anchored deeply inside head_blue!
        ]),
        ("neck_l", [
            ( 0.072,  0.005, 0.502),  # rooted deeply inside collar_ring!
            ( 0.136, -0.004, 0.585),
            ( 0.196, -0.014, 0.655),
            ( 0.232, -0.022, 0.715),
            ( 0.242, -0.026, 0.770),  # anchored deeply inside head_yellow!
        ]),
    ]
    neck_rads = [(0.044, 0.042), (0.040, 0.038), (0.036, 0.034), (0.034, 0.032), (0.036, 0.034)]
    for nname, npts in neck_specs:
        add_shell(nname, "striped_neck", build_frame_tube(
            npts, neck_rads, n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
        ))

    # =========================================================================
    # 4. THREE ICONIC BOLD FACETED GLOWING RGB PUPPET HEADS (Red / Blue / Yellow!)
    # =========================================================================
    # Left (-X): Angry Shouting RED Head (yawed slightly toward center, bickering!)
    add_shell("head_red", "face_red", make_faceted_globe(
        (-0.252, -0.030, 0.768), rx=0.120, ry=0.118, rz=0.120, n_seg=10, n_lat=5,
        rot_euler=(0.06, -0.14, 0.28), smooth=False
    ))
    # Center (tallest, reaches Z = 1.000!): Grumpy Scowling CYAN-BLUE Head!
    add_shell("head_blue", "face_blue", make_faceted_globe(
        (-0.004, -0.022, 0.880), rx=0.122, ry=0.120, rz=0.122, n_seg=10, n_lat=5,
        rot_euler=(-0.10, 0.02, -0.04), smooth=False
    ))
    # Right (+X): Cheerful Grinning YELLOW Head (yawed slightly inward, gleaming!)
    add_shell("head_yellow", "face_yellow", make_faceted_globe(
        ( 0.252, -0.028, 0.794), rx=0.118, ry=0.116, rz=0.118, n_seg=10, n_lat=5,
        rot_euler=(0.04, 0.14, -0.24), smooth=False
    ))

    # =========================================================================
    # 5. WIDE FLARED BURGUNDY BELL-SLEEVES WITH PEWTER & YELLOW CUFFS
    # =========================================================================
    # Right sleeve (-X, viewer's left): bent downward/inward toward clenched fist!
    sleeve_r_pts = [
        (-0.122,  0.000, 0.464),  # rooted deeply inside upper robe torso!
        (-0.222, -0.008, 0.415),  # upper sleeve
        (-0.305, -0.022, 0.355),  # bent elbow flare
        (-0.288, -0.048, 0.292),  # wide bell cuff flare
        (-0.262, -0.068, 0.248),  # pewter-silver & yellow cuff rim!
    ]
    sleeve_r_rads = [(0.046, 0.044), (0.048, 0.046), (0.060, 0.056), (0.076, 0.070), (0.080, 0.072)]
    add_shell("sleeve_r", "bell_sleeve", build_frame_tube(
        sleeve_r_pts, sleeve_r_rads, n_seg=6, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Left sleeve (+X, viewer's right): raised outward in theatrical puppet gesture!
    sleeve_l_pts = [
        ( 0.122,  0.000, 0.464),  # rooted deeply inside upper robe torso!
        ( 0.192, -0.008, 0.422),  # upper sleeve
        ( 0.250, -0.018, 0.388),  # angled theatrical elbow
        ( 0.295, -0.032, 0.405),  # flared bell cuff rising
        ( 0.328, -0.044, 0.422),  # wide pewter-silver & yellow cuff rim!
    ]
    sleeve_l_rads = [(0.046, 0.044), (0.048, 0.046), (0.058, 0.054), (0.072, 0.066), (0.078, 0.070)]
    add_shell("sleeve_l", "bell_sleeve", build_frame_tube(
        sleeve_l_pts, sleeve_l_rads, n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # =========================================================================
    # 6. EXPRESSIVE CHUNKY FACETED PEWTER MARIONETTE HANDS
    # =========================================================================
    # Right hand (-X): chunky clenched pewter fist tucked below bell cuff!
    fist_r_pts = [
        (-0.274, -0.056, 0.276),  # rooted deeply inside sleeve_r cuff!
        (-0.236, -0.088, 0.238),  # blocky knuckles
        (-0.200, -0.105, 0.226),  # clenched fist front
    ]
    add_shell("fist_r", "pewter_hand", build_frame_tube(
        fist_r_pts, [(0.044, 0.040), (0.050, 0.046), (0.040, 0.036)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Left hand (+X): raised theatrical palm + 3 blocky splayed puppet fingers!
    palm_l_pts = [
        ( 0.308, -0.036, 0.415),  # rooted deeply inside sleeve_l cuff!
        ( 0.350, -0.052, 0.438),  # wide puppet palm
        ( 0.385, -0.062, 0.452),  # knuckle ridge
    ]
    add_shell("palm_l", "pewter_hand", build_frame_tube(
        palm_l_pts, [(0.038, 0.034), (0.044, 0.036), (0.036, 0.028)],
        n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # 3 bold blocky splayed fingers (thumb raised up-out, index straight out, lower finger angled down!)
    left_fingers = [
        ("finger_l_0", [(0.354, -0.052, 0.448), (0.380, -0.062, 0.502), (0.400, -0.068, 0.548)]),  # raised upper thumb/finger
        ("finger_l_1", [(0.370, -0.058, 0.452), (0.415, -0.068, 0.466), (0.454, -0.074, 0.474)]),  # outstretched middle finger!
        ("finger_l_2", [(0.368, -0.058, 0.440), (0.404, -0.072, 0.412), (0.428, -0.082, 0.382)]),  # lower splayed finger
    ]
    for fname, fpts in left_fingers:
        add_shell(fname, "pewter_hand", build_frame_tube(
            fpts, [(0.019, 0.017), (0.017, 0.015), (0.013, 0.012)],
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
# Deterministic Disjoint UV Atlas Layout (>= 16px Inter-Island Gutters!)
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

    # Row 1: Huge Hero Glowing RGB Faces (3 tiles, V = 0.660..0.988 -> 336px tall x 315px wide EACH!)
    place_row(["head_red", "head_blue", "head_yellow"], 0.660, 0.988, gap_u=0.016)

    # Row 2: Hero Ornate Bell-Robe & Flared Bell-Sleeves (V = 0.360..0.644 -> 290px tall!)
    layout["robe_body"] = (0.012, 0.360, 0.576, 0.644)
    layout["sleeve_r"]  = (0.592, 0.360, 0.782, 0.644)
    layout["sleeve_l"]  = (0.798, 0.360, 0.988, 0.644)

    # Row 3: 8 Scalloped Pewter & Primary-Gem Collar Tabs (V = 0.200..0.344 -> 147px tall!)
    place_row([f"collar_tab_{i}" for i in range(8)], 0.200, 0.344, gap_u=0.016)

    # Row 4: 3 Striped Puppet Necks, Collar Ring & Twin Front Hem Tabs (6 tiles, V = 0.098..0.184 -> 88px tall!)
    place_row(["neck_r", "neck_c", "neck_l", "collar_ring", "hem_tab_r", "hem_tab_l"], 0.098, 0.184, gap_u=0.016)

    # Row 5: Chunky Pewter Fist, Palm & 3 Splayed Fingers (5 tiles, V = 0.012..0.082 -> 72px tall!)
    place_row(["fist_r", "palm_l", "finger_l_0", "finger_l_1", "finger_l_2"], 0.012, 0.082, gap_u=0.016)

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
    Paint 4x1024x1024 Theatrical Marionette PBR textures matching triplicant.jpg:
    - Royal burgundy-crimson velvet & painted wood robe/sleeves/globe-stripes
    - Weathered brushed pewter-silver trim, collar frames, cuffs & puppet hands
    - Three iconic glowing RGB light faces (Angry Red shout, Grumpy Cyan frown, Happy Yellow grin)
    - Primary Red, Cyan-Blue, and Golden-Yellow beveled enamel gems across collar, cuffs, chest & skirt!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.34, 0.07, 0.14), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.62, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    BURG_DARK   = np.array([0.215, 0.038, 0.092], dtype=np.float32)  # Deep shadow royal burgundy
    BURG_BRIGHT = np.array([0.455, 0.088, 0.178], dtype=np.float32)  # Rich velvet burgundy-crimson
    PEWTER_DARK = np.array([0.315, 0.315, 0.340], dtype=np.float32)  # Shaded stone-pewter trim
    PEWTER_HI   = np.array([0.585, 0.585, 0.605], dtype=np.float32)  # Weathered matte-satin pewter-silver
    VISOR_BLUE  = np.array([0.175, 0.225, 0.310], dtype=np.float32)  # Cool dark slate-blue visor faceplate
    VISOR_RED   = np.array([0.250, 0.048, 0.105], dtype=np.float32)  # Dark crimson angry faceplate
    VISOR_YEL   = np.array([0.235, 0.215, 0.200], dtype=np.float32)  # Warm smoky slate happy faceplate

    GEM_RED     = np.array([0.920, 0.095, 0.085], dtype=np.float32)  # Vibrant ruby-red enamel
    GEM_BLUE    = np.array([0.120, 0.640, 0.980], dtype=np.float32)  # Vivid sky-cyan enamel
    GEM_YELLOW  = np.array([0.960, 0.720, 0.060], dtype=np.float32)  # Bright golden-yellow enamel

    GLOW_RED    = np.array([1.000, 0.100, 0.040], dtype=np.float32)  # Vivid neon shouting red face light!
    GLOW_RED_IN = np.array([0.360, 0.018, 0.022], dtype=np.float32)  # Deep dark-crimson roaring throat!
    GLOW_BLUE   = np.array([0.100, 0.800, 1.000], dtype=np.float32)  # Vivid neon grumpy ice-cyan face light!
    GLOW_YELLOW = np.array([1.000, 0.820, 0.050], dtype=np.float32)  # Vivid neon grinning golden-yellow light!

    GEM_MAP = {"red": GEM_RED, "blue": GEM_BLUE, "yellow": GEM_YELLOW}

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

        seed = 6200 + idx * 53
        wrap = role in ("robe", "face_red", "face_blue", "face_yellow", "striped_neck", "bell_sleeve", "pewter_trim")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        brush_n = fbm_2d(U, V, 24.0, 10.0, 3, seed + 17, wrap_u=wrap)
        pix_n = value_noise_2d(np.floor(U * 26.0) / 26.0, np.floor(V * 26.0) / 26.0, 26.0, 26.0, seed + 41, wrap_u=False)

        t_b = np.clip(0.24 + 0.44 * soft_n + 0.32 * pix_n, 0.0, 1.0)
        burg_col = BURG_DARK * (1.0 - t_b[..., None]) + BURG_BRIGHT * t_b[..., None]

        t_p = np.clip(0.26 + 0.40 * soft_n + 0.34 * brush_n, 0.0, 1.0)
        pewter_col = PEWTER_DARK * (1.0 - t_p[..., None]) + PEWTER_HI * t_p[..., None]

        vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.64, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role in ("face_red", "face_blue", "face_yellow"):
            # Faceted striped burgundy + pewter puppet globe with bold glowing RGB faceplate at U = 0.50 (-Y)!
            stripe = 0.5 + 0.5 * np.cos((U - 0.50) * 6.0 * math.pi)
            is_pewter = smoothstep(0.42, 0.58, stripe)
            col = burg_col * (1.0 - is_pewter[..., None]) + pewter_col * is_pewter[..., None]

            # Front faceplate window centered at U = 0.50, V = 0.50!
            fx = (U - 0.50) / 0.21  # -1..+1 across face width
            fz = (V - 0.50) / 0.26  # -1..+1 across face height
            ax = np.abs(fx)
            vis_m = (1.0 - smoothstep(0.92, 1.04, ax)) * (1.0 - smoothstep(0.84, 0.96, np.abs(fz)))
            vis_rim = (1.0 - smoothstep(1.02, 1.22, ax)) * (1.0 - smoothstep(0.94, 1.14, np.abs(fz))) * (1.0 - vis_m)

            glow_m = np.zeros_like(U)
            glow_col = np.zeros_like(col)
            visor_bg = VISOR_BLUE

            if role == "face_red":
                visor_bg = VISOR_RED
                # ANGRY SHOUTING RED FACE: 2 furious inward-pointing radial wedge eyes (\ /) + HUGE roaring mouth!
                in_ax = smoothstep(0.14, 0.22, ax) * (1.0 - smoothstep(0.76, 0.84, ax))
                e_lo = 0.24 + 0.14 * np.clip(ax - 0.16, 0.0, 0.70)
                e_hi = 0.36 + 0.50 * np.clip(ax - 0.16, 0.0, 0.70)
                eyes = in_ax * smoothstep(e_lo - 0.04, e_lo + 0.04, fz) * (1.0 - smoothstep(e_hi - 0.04, e_hi + 0.04, fz)) * vis_m

                # Huge open roaring trapezoid/arch mouth (`fz in -0.74..+0.06`) with BLAZING red rim & DARK crimson throat!
                mw = 0.22 + 0.44 * (1.0 - np.clip((fz + 0.74) / 0.80, 0.0, 1.0))
                in_mouth = (1.0 - smoothstep(mw - 0.04, mw + 0.04, ax)) * smoothstep(-0.74, -0.66, fz) * (1.0 - smoothstep(0.02, 0.10, fz)) * vis_m
                mouth_inner = (1.0 - smoothstep(mw - 0.18, mw - 0.10, ax)) * smoothstep(-0.58, -0.50, fz) * (1.0 - smoothstep(-0.14, -0.06, fz)) * vis_m
                mouth_rim = np.clip(in_mouth - mouth_inner, 0.0, 1.0)

                hot_m = np.clip(np.maximum(eyes, mouth_rim), 0.0, 1.0)
                glow_m = np.clip(hot_m + 0.18 * mouth_inner, 0.0, 1.0)
                glow_col = GLOW_RED * hot_m[..., None] + GLOW_RED_IN * (mouth_inner * (1.0 - hot_m) * 0.25)[..., None]
                col = col * (1.0 - vis_m[..., None]) + visor_bg * vis_m[..., None]
                col = col * (1.0 - in_mouth[..., None]) + GLOW_RED_IN * in_mouth[..., None]
                col = col * (1.0 - hot_m[..., None]) + GLOW_RED * hot_m[..., None]

            elif role == "face_blue":
                visor_bg = VISOR_BLUE
                # GRUMPY SCOWLING CYAN-BLUE FACE: 2 bold angry furrowed cyan wedge eyes (\ /) + inverted-U cyan frown!
                in_ax = smoothstep(0.14, 0.22, ax) * (1.0 - smoothstep(0.78, 0.86, ax))
                e_lo = 0.02 + 0.14 * np.clip(ax - 0.16, 0.0, 0.70)
                e_hi = 0.22 + 0.44 * np.clip(ax - 0.16, 0.0, 0.70)
                eyes = in_ax * smoothstep(e_lo - 0.04, e_lo + 0.04, fz) * (1.0 - smoothstep(e_hi - 0.04, e_hi + 0.04, fz)) * vis_m

                # Glowing ice-cyan frowning trapezoid/arch pout (`fz in -0.62..-0.24`)!
                f_hi = -0.24 - 0.20 * (ax / 0.48) ** 2
                f_lo = -0.60 - 0.06 * (ax / 0.48) ** 2
                frown = (
                    (1.0 - smoothstep(0.42, 0.50, ax))
                    * smoothstep(f_lo - 0.04, f_lo + 0.04, fz)
                    * (1.0 - smoothstep(f_hi - 0.04, f_hi + 0.04, fz))
                ) * vis_m

                glow_m = np.clip(np.maximum(eyes, frown), 0.0, 1.0)
                glow_col = GLOW_BLUE * glow_m[..., None]
                col = col * (1.0 - vis_m[..., None]) + visor_bg * vis_m[..., None]
                col = col * (1.0 - glow_m[..., None]) + GLOW_BLUE * glow_m[..., None]

            elif role == "face_yellow":
                visor_bg = VISOR_YEL
                # HAPPY GRINNING YELLOW FACE: 2 crisp angled golden-yellow squinting happy wedge eyes + wide beaming smile!
                in_ax = smoothstep(0.14, 0.22, ax) * (1.0 - smoothstep(0.74, 0.82, ax))
                e_lo = 0.18 + 0.26 * np.clip(ax - 0.16, 0.0, 0.65)
                e_hi = 0.36 + 0.36 * np.clip(ax - 0.16, 0.0, 0.65)
                eyes = in_ax * smoothstep(e_lo - 0.04, e_lo + 0.04, fz) * (1.0 - smoothstep(e_hi - 0.04, e_hi + 0.04, fz)) * vis_m

                # Wide joyful beaming golden-yellow D-shaped crescent smile (`fx in -0.74..+0.74, fz in -0.68..-0.08`)!
                sm_x = fx / 0.74
                sm_top = -0.08 - 0.06 * (sm_x * sm_x)
                sm_bot = -0.68 + 0.56 * (sm_x * sm_x)
                smile = (
                    (1.0 - smoothstep(0.92, 1.04, np.abs(sm_x)))
                    * smoothstep(sm_bot - 0.04, sm_bot + 0.04, fz)
                    * (1.0 - smoothstep(sm_top - 0.04, sm_top + 0.04, fz))
                ) * vis_m

                glow_m = np.clip(np.maximum(eyes, smile), 0.0, 1.0)
                glow_col = GLOW_YELLOW * glow_m[..., None]
                col = col * (1.0 - vis_m[..., None]) + visor_bg * vis_m[..., None]
                col = col * (1.0 - glow_m[..., None]) + GLOW_YELLOW * glow_m[..., None]

            col = col * (1.0 - 0.55 * vis_rim[..., None]) + pewter_col * (0.55 * vis_rim[..., None])
            tile_col = col
            tile_em = glow_col * 1.12
            tile_ao = np.clip(0.56 + 0.36 * soft_n + 0.25 * glow_m - 0.18 * vis_rim, 0.25, 1.0)
            tile_rough = np.clip(0.64 * (1.0 - is_pewter) + 0.54 * is_pewter - 0.36 * glow_m, 0.16, 0.82)
            tile_metal = np.clip(0.22 * is_pewter * (1.0 - vis_m) * (1.0 - glow_m), 0.0, 0.28)
            tile_h = np.clip(0.48 + 0.16 * is_pewter + 0.16 * vis_rim - 0.18 * glow_m, 0.0, 1.0)

        elif role == "robe":
            # Ornate Burgundy Court-Mage Bell-Robe with Weathered Pewter Chevron Trim & Primary Enamel Gems!
            col = burg_col.copy()
            pewter_m = np.zeros_like(U)
            gem_m = np.zeros_like(U)
            gem_col = np.zeros_like(col)

            hem_trim = 1.0 - smoothstep(0.065, 0.095, vn)
            pewter_m = np.maximum(pewter_m, hem_trim)

            dx_f = np.abs(U - 0.50)
            center_frame = (1.0 - smoothstep(0.048, 0.062, dx_f)) * smoothstep(0.40, 0.45, vn) * (1.0 - smoothstep(0.86, 0.91, vn))
            chev_center = 0.10 + 0.20 * (1.0 - np.clip(vn / 0.55, 0.0, 1.0))
            chev_band = (1.0 - smoothstep(0.022, 0.036, np.abs(dx_f - chev_center))) * smoothstep(0.06, 0.10, vn) * (1.0 - smoothstep(0.68, 0.74, vn))
            belt_band = (1.0 - smoothstep(0.024, 0.040, np.abs(vn - 0.68))) * (1.0 - smoothstep(0.18, 0.24, dx_f))
            top_trim = smoothstep(0.88, 0.93, vn)
            pewter_m = np.clip(np.maximum.reduce([pewter_m, center_frame, chev_band, belt_band, top_trim]), 0.0, 1.0)

            # 1) Central Chest GOLDEN-YELLOW Diamond Gem (`U = 0.50, vn ~ 0.63`)!
            d_chest = np.abs(dx_f / 0.034) + np.abs((vn - 0.63) / 0.130)
            g_yel = 1.0 - smoothstep(0.82, 1.02, d_chest)
            gem_m = np.maximum(gem_m, g_yel)
            gem_col = np.where(g_yel[..., None] > 0.1, GEM_YELLOW, gem_col)

            # 2) Flanking Mid-Hip CYAN-BLUE Trapezoid Gems (`U = 0.50 +- 0.105, vn ~ 0.44`)!
            for sgn in (-1.0, +1.0):
                d_hip = np.maximum(np.abs((U - (0.50 + sgn * 0.105)) / 0.028), np.abs((vn - 0.44) / 0.092))
                g_blu = 1.0 - smoothstep(0.80, 1.02, d_hip)
                pewter_m = np.maximum(pewter_m, 1.0 - smoothstep(1.15, 1.45, d_hip))
                gem_m = np.maximum(gem_m, g_blu)
                gem_col = np.where(g_blu[..., None] > 0.1, GEM_BLUE, gem_col)

            # 3) Lower Side Skirt RUBY-RED Panels (`U = 0.50 +- 0.175, vn ~ 0.21`)!
            for sgn in (-1.0, +1.0):
                d_low = np.maximum(np.abs((U - (0.50 + sgn * 0.175)) / 0.032), np.abs((vn - 0.21) / 0.118))
                g_red = 1.0 - smoothstep(0.80, 1.02, d_low)
                pewter_m = np.maximum(pewter_m, 1.0 - smoothstep(1.15, 1.45, d_low))
                gem_m = np.maximum(gem_m, g_red)
                gem_col = np.where(g_red[..., None] > 0.1, GEM_RED, gem_col)

            # 4) Rear Skirt Decorative Pewter Vertical Panel & Subtle Blue Back Gem!
            dx_b = np.minimum(U, 1.0 - U)
            back_trim = (1.0 - smoothstep(0.035, 0.052, dx_b)) * smoothstep(0.08, 0.14, vn) * (1.0 - smoothstep(0.86, 0.92, vn))
            pewter_m = np.maximum(pewter_m, back_trim)
            d_bgem = np.abs(dx_b / 0.024) + np.abs((vn - 0.54) / 0.11)
            g_back = 1.0 - smoothstep(0.82, 1.02, d_bgem)
            gem_m = np.maximum(gem_m, g_back)
            gem_col = np.where(g_back[..., None] > 0.1, GEM_BLUE, gem_col)

            pleat = 0.5 + 0.5 * np.cos(U * 12.0 * math.pi)
            col = col * (0.82 + 0.26 * pleat[..., None])
            col = col * (1.0 - pewter_m[..., None]) + pewter_col * pewter_m[..., None]
            col = col * (1.0 - gem_m[..., None]) + gem_col * gem_m[..., None]

            tile_col = col
            tile_em = gem_col * (gem_m[..., None] * 0.24)
            tile_ao = np.clip(0.54 + 0.34 * soft_n + 0.14 * pleat + 0.16 * gem_m, 0.26, 1.0)
            tile_rough = np.clip(0.70 * (1.0 - pewter_m) + 0.56 * pewter_m - 0.28 * gem_m, 0.20, 0.86)
            tile_metal = np.clip(0.22 * pewter_m * (1.0 - gem_m), 0.0, 0.28)
            tile_h = np.clip(0.44 + 0.16 * pleat + 0.24 * pewter_m + 0.20 * gem_m, 0.0, 1.0)

        elif role.startswith("collar_"):
            # Pointed pewter-silver jester collar tab with bold inlaid Red, Blue, or Yellow enamel gem!
            gem_key = role.split("_")[1]
            g_rgb = GEM_MAP[gem_key]
            top_side = 1.0 - smoothstep(0.46, 0.54, U)
            col = burg_col * (1.0 - top_side[..., None]) + pewter_col * top_side[..., None]
            du_g = np.abs(U - 0.25) / 0.162
            dv_g = np.abs(vn - 0.48) / 0.310
            gem_m = (1.0 - smoothstep(0.76, 0.96, np.maximum(du_g, dv_g * 0.88 + du_g * 0.22))) * top_side
            bezel_m = (1.0 - smoothstep(0.92, 1.15, np.maximum(du_g, dv_g * 0.88 + du_g * 0.22))) * (1.0 - gem_m) * top_side

            col = col * (1.0 - 0.55 * bezel_m[..., None]) + PEWTER_DARK * (0.55 * bezel_m[..., None])
            col = col * (1.0 - gem_m[..., None]) + g_rgb * gem_m[..., None]

            tile_col = col
            tile_em = g_rgb * (gem_m[..., None] * 0.28)
            tile_ao = np.clip(0.58 + 0.34 * soft_n - 0.26 * bezel_m + 0.20 * gem_m, 0.24, 1.0)
            tile_rough = np.clip(0.56 * top_side + 0.70 * (1.0 - top_side) - 0.30 * gem_m, 0.18, 0.84)
            tile_metal = np.clip(0.22 * top_side * (1.0 - gem_m), 0.0, 0.28)
            tile_h = np.clip(0.50 + 0.18 * top_side - 0.22 * bezel_m + 0.24 * gem_m, 0.0, 1.0)

        elif role == "hem_tab":
            # Pointed pewter-framed burgundy front coat-tail hem tab!
            top_side = 1.0 - smoothstep(0.46, 0.54, U)
            inner_burg = (1.0 - smoothstep(0.11, 0.15, np.abs(U - 0.25))) * smoothstep(0.12, 0.22, vn) * (1.0 - smoothstep(0.72, 0.84, vn)) * top_side
            col = pewter_col * (1.0 - inner_burg[..., None]) + burg_col * inner_burg[..., None]
            tile_col = col
            tile_ao = np.clip(0.56 + 0.36 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.56 * (1.0 - inner_burg) + 0.68 * inner_burg, 0.42, 0.82)
            tile_metal = np.clip(0.22 * (1.0 - inner_burg), 0.0, 0.28)
            tile_h = np.clip(0.54 + 0.12 * soft_n - 0.18 * inner_burg, 0.0, 1.0)

        elif role == "bell_sleeve":
            # Royal burgundy flared bell sleeve with bold pewter-silver cuff band & inlaid GOLDEN-YELLOW cuff gem!
            cuff_m = smoothstep(0.68, 0.74, vn)
            col = burg_col * (1.0 - cuff_m[..., None]) + pewter_col * cuff_m[..., None]
            gem_strip = smoothstep(0.76, 0.80, vn) * (1.0 - smoothstep(0.92, 0.96, vn)) * (0.5 + 0.5 * np.cos(U * 4.0 * math.pi))
            gem_m = smoothstep(0.45, 0.62, gem_strip)
            col = col * (1.0 - gem_m[..., None]) + GEM_YELLOW * gem_m[..., None]
            tile_col = col
            tile_em = GEM_YELLOW * (gem_m[..., None] * 0.24)
            tile_ao = np.clip(0.54 + 0.36 * soft_n + 0.16 * gem_m, 0.26, 1.0)
            tile_rough = np.clip(0.68 * (1.0 - cuff_m) + 0.56 * cuff_m - 0.28 * gem_m, 0.20, 0.84)
            tile_metal = np.clip(0.22 * cuff_m * (1.0 - gem_m), 0.0, 0.28)
            tile_h = np.clip(0.46 + 0.22 * cuff_m + 0.18 * gem_m, 0.0, 1.0)

        elif role == "striped_neck":
            # Alternating vertical brushed pewter & royal burgundy marionette neck stripes!
            st = 0.5 + 0.5 * np.cos(U * 4.0 * math.pi)
            is_pew = smoothstep(0.42, 0.58, st)
            col = burg_col * (1.0 - is_pew[..., None]) + pewter_col * is_pew[..., None]
            tile_col = col
            tile_ao = np.clip(0.54 + 0.36 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.66 * (1.0 - is_pew) + 0.56 * is_pew, 0.42, 0.80)
            tile_metal = np.clip(0.20 * is_pew, 0.0, 0.26)
            tile_h = np.clip(0.48 + 0.16 * is_pew + 0.10 * brush_n, 0.0, 1.0)

        elif role in ("pewter_trim", "pewter_hand"):
            # Weathered stone-pewter puppet hands & neck collar ring!
            col = pewter_col.copy()
            tile_col = col
            tile_ao = np.clip(0.60 + 0.34 * soft_n, 0.30, 1.0)
            tile_rough = np.clip(0.54 + 0.14 * (1.0 - brush_n), 0.44, 0.72)
            tile_metal = np.clip(0.22 + 0.08 * soft_n, 0.16, 0.32)
            tile_h = np.clip(0.50 + 0.18 * brush_n, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=1.9)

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

    mat = bpy.data.materials.new("M_Triplicant")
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
    bsdf.inputs["Emission Strength"].default_value = 1.70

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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.52), 215.0, 1.8, (1.00, 0.98, 0.95))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.46), 110.0, 2.4, (0.93, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.56), 150.0, 1.6, (0.98, 0.96, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="triplicant_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.52))
        solo_shots = [
            ("matched_3q", (-0.62, -1.78, 0.78)),
            ("front",      (0.00, -1.94, 0.54)),
            ("side_back",  (1.18,  1.54, 0.72)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart Shelf Comparison (LEFT: Original 1,926t from attic.glb, RIGHT: New Sculpt, max_m = 0.668)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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
        s_shelf = MAX_M  # true shelf scale (max_m = 0.668)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.36, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.36, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.6, 0.75, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.36, 1.24))
        backwall = bpy.context.active_object
        backwall.scale = (2.6, 0.04, 1.06)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.62))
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
        cam.location = (0.0, -1.58, 1.12)
        cam.rotation_euler = (Vector((0.0, 0.0, 1.12)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (triplicant.jpg)", ref_img),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Turned Rear/Side 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=1.12m, 75° vFOV, 0.668m)", bopis_img),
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
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Shelf (max_m=0.668)",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(138, 36, 72))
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
        "home": HOME_ZONE,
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
        "material_names": ["M_Triplicant"],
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
