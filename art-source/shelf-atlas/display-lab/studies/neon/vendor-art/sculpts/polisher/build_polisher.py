#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Polisher (`polisher`)
Gallery Source #330 · Home: `bubble-tricks` (`scenery/station.glb`, max_m: 0.389, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,950 tris vs 4,096 raw -> ~52% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 52 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - 12-pleat fluted slate-blue mop/bristle skirt (`skirt_body`, Z = 0.000) splashed with frothy mint-teal soap suds
  - 8 pointed cream-ceramic chevron apron flaps (`apron_tab_0..7`) with seafoam-teal borders & dark trim
  - Segmented dark gunmetal-slate mechanical waist belt (`waist_belt`) with cream buckle plates & rivets
  - Domed cream-ceramic bell torso (`torso_dome`) with a mischievous wide toothy grin, foamy teal bubble
    splatters on both cheeks, 3-slot upper louver vents, and rear riveted maintenance panel
  - Protruding beveled ceramic cyclops bezel (`eye_bezel`) framing a luminous 8-blade swirling turquoise
    camera-shutter aperture iris (`eye_iris`) with a happy squinting dark crescent pupil
  - 12-pleat scalloped teapot-lid ceramic crown hat (`crown_lid`) topped by a teal-windowed octagonal knob (`crown_knob`)
  - 6 articulated mechanical arms (`upper_arm_*`, `elbow_*`, `forearm_*`) with dark metallic drum elbows
    and teal indicator slots, each wielding its own distinct cleaning tool:
      * Upper-Left: large tilted circular soapy buffing pad (`tool_ul_base`, `tool_ul_pad`)
      * Mid-Left: studded circular bristle scrub-disc with 7 raised teal bristle nubs (`tool_ml_base`, `tool_ml_nub_0..6`)
      * Lower-Left: scalloped ceramic cuff & plump lobed bubbly pom-pom mop (`tool_ll_cuff`, `tool_ll_mop`)
      * Upper-Right: wide rectangular deck scrub-brush with dark grip cap & teal bristles (`tool_ur_cap`, `tool_ur_block`, `tool_ur_bristles`)
      * Mid-Right: chunky rectangular porous seafoam-teal cleaning sponge (`tool_mr_base`, `tool_mr_sponge`)
      * Lower-Right: round ceramic cup buffer with frothy turquoise pad (`tool_lr_base`, `tool_lr_pad`)
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Canonical -Y facing (+Z glTF), Z_min == 0.0, max_extent == 1.0
- Validates with check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12)
- Renders 2x5 Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale + BOPIS cart comparison)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/polisher"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/polisher.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "polisher"
DISPLAY_NAME = "Polisher"
GALLERY_NUM = 330
CATEGORY = "Bubble Tricks"
HOME_ID = "bubble-tricks"
SOURCE_PACK = "scenery/station.glb"
MAX_M = 0.389
ORIGINAL_RAW_TRIS = 4096
ORIGINAL_DIMS_BLENDER = [1.0000, 0.6069, 0.7958]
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
      - Side wall:  U in [0.02, 0.98], V in [0.14, 0.86]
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


def make_front_disc_loft(center: Vector, normal: Vector, up_hint: Vector,
                         ring_specs: list, n_seg: int = 12,
                         smooth_side: bool = False, smooth_front: bool = False):
    """
    Watertight circular disc/dome oriented along `normal`, with dedicated high-res polar UV
    on the TOP/FRONT cap (`ring_specs[-1]`):
      - Front cap: circular disc centered at (0.39, 0.50), radius 0.35 (U in [0.04..0.74], V in [0.15..0.85])
      - Side wall: strip at U in [0.78..0.96], V in [0.22..0.96]
      - Back cap:  small disc centered at (0.87, 0.10), radius 0.08 (U in [0.79..0.95], V in [0.02..0.18])
    ring_specs: list of (z_along_normal, radius) from back -> front!
    Note: local +U aligns with `right` (screen right when looking at front) and +V aligns with `up`!
    """
    n = normal.normalized()
    up = (up_hint - n * up_hint.dot(n)).normalized()
    right = up.cross(n).normalized()  # right-hand: right x up = n!
    if right.cross(up).dot(n) < 0:
        right = -right

    rings = []
    for dz, rad in ring_specs:
        c = center + n * dz
        ring = []
        for s in range(n_seg):
            a = 2.0 * math.pi * s / n_seg
            p = c + right * (rad * math.cos(a)) + up * (rad * math.sin(a))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)

    n_rings = len(rings)
    verts = []
    for r in rings:
        verts.extend(r)

    bot_c = center + n * ring_specs[0][0]
    # Optional slight dome bulge on front cap center for convex lens/pad
    top_c = center + n * (ring_specs[-1][0] + 0.008 * max(rs[1] for rs in ring_specs))
    idx_bot = len(verts)
    verts.append((bot_c.x, bot_c.y, bot_c.z))
    idx_top = len(verts)
    verts.append((top_c.x, top_c.y, top_c.z))

    faces, face_uvs, face_smooth = [], [], []
    # Side wall mapped cleanly to right strip U in [0.78..0.96], V in [0.22..0.96]
    for r in range(n_rings - 1):
        u0 = 0.78 + 0.18 * (r / (n_rings - 1))
        u1 = 0.78 + 0.18 * ((r + 1) / (n_rings - 1))
        b0, b1 = r * n_seg, (r + 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            v0 = 0.22 + 0.74 * (s / n_seg)
            v1 = 0.22 + 0.74 * ((s + 1) / n_seg)
            i00, i10 = b0 + s, b0 + sn
            i01, i11 = b1 + s, b1 + sn
            faces.append((i00, i10, i11))
            face_uvs.append(((u0, v0), (u0, v1), (u1, v1)))
            face_smooth.append(smooth_side)
            faces.append((i00, i11, i01))
            face_uvs.append(((u0, v0), (u1, v1), (u1, v0)))
            face_smooth.append(smooth_side)

    # Back cap (hidden)
    bc_u, bc_v, br = 0.87, 0.10, 0.075
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (bc_u + br * math.cos(a0), bc_v + br * math.sin(a0))
        uv1 = (bc_u + br * math.cos(a1), bc_v + br * math.sin(a1))
        faces.append((idx_bot, sn, s))
        face_uvs.append(((bc_u, bc_v), uv1, uv0))
        face_smooth.append(False)

    # Hero Front cap!
    fc_u, fc_v, fr_u, fr_v = 0.39, 0.50, 0.35, 0.44
    top_base = (n_rings - 1) * n_seg
    for s in range(n_seg):
        sn = (s + 1) % n_seg
        a0 = 2.0 * math.pi * s / n_seg
        a1 = 2.0 * math.pi * (s + 1) / n_seg
        uv0 = (fc_u + fr_u * math.cos(a0), fc_v + fr_v * math.sin(a0))
        uv1 = (fc_u + fr_u * math.cos(a1), fc_v + fr_v * math.sin(a1))
        faces.append((idx_top, top_base + s, top_base + sn))
        face_uvs.append(((fc_u, fc_v), uv0, uv1))
        face_smooth.append(smooth_front)

    return verts, faces, face_uvs, face_smooth


def make_oriented_torus(center: Vector, normal: Vector, up_hint: Vector,
                        maj_r: float, min_r_rad: float, min_r_ax: float,
                        n_maj: int = 12, n_min: int = 4, smooth: bool = False):
    """Watertight periodic torus ring centered at `center` with hole axis `normal`."""
    n = normal.normalized()
    up = (up_hint - n * up_hint.dot(n)).normalized()
    right = up.cross(n).normalized()
    if right.cross(up).dot(n) < 0:
        right = -right

    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        rad_dir = right * ct + up * st
        c_pt = center + rad_dir * maj_r
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            p = c_pt + rad_dir * (min_r_rad * cp) + n * (min_r_ax * sp)
            verts.append((p.x, p.y, p.z))

    faces, face_uvs, face_smooth = [], [], []
    u_min, u_max = 0.02, 0.98
    v_min, v_max = 0.02, 0.98
    for i in range(n_maj):
        inext = (i + 1) % n_maj
        u0 = u_min + (u_max - u_min) * (i / n_maj)
        u1 = u_min + (u_max - u_min) * ((i + 1) / n_maj)
        for j in range(n_min):
            jnext = (j + 1) % n_min
            v0 = v_min + (v_max - v_min) * (j / n_min)
            v1 = v_min + (v_max - v_min) * ((j + 1) / n_min)
            a = i * n_min + j
            b = inext * n_min + j
            c = inext * n_min + jnext
            d = i * n_min + jnext
            faces.append((a, b, c))
            face_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            face_smooth.append(smooth)
            faces.append((a, c, d))
            face_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            face_smooth.append(smooth)
    return verts, faces, face_uvs, face_smooth


def make_straight_strut(p0: Vector, p1: Vector, r0_xy: tuple, r1_xy: tuple,
                        n_seg: int = 4, up_hint: Vector = Vector((0.0, 0.0, 1.0)),
                        seam_angle: float = math.pi * 0.25, smooth: bool = False):
    """Watertight straight tapered prism/cylinder from p0 to p1 (100% zero self-intersection)."""
    axis = (p1 - p0).normalized()
    u_ref = up_hint.normalized()
    if abs(axis.dot(u_ref)) > 0.92:
        u_ref = Vector((0.0, 1.0, 0.0)) if abs(axis.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    b1 = (u_ref - axis * u_ref.dot(axis)).normalized()
    b0 = b1.cross(axis).normalized()
    if b0.cross(b1).dot(axis) < 0:
        b0 = -b0

    rings = []
    for pt, (rx, ry) in ((p0, r0_xy), (p1, r1_xy)):
        ring = []
        for s in range(n_seg):
            ang = seam_angle + 2.0 * math.pi * s / n_seg
            p = pt + b0 * (rx * math.cos(ang)) + b1 * (ry * math.sin(ang))
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=smooth, smooth_caps=False)


def make_oriented_box(center: Vector, x_dir: Vector, y_dir: Vector, z_dir: Vector,
                      hx: float, hy: float, hz: float, bevel: float = 0.0):
    """
    Watertight oriented box (or slightly chamfered 3-ring box if bevel > 0) along orthonormal (x_dir, y_dir, z_dir).
    """
    xd = x_dir.normalized()
    zd = z_dir.normalized()
    yd = zd.cross(xd).normalized()
    xd = yd.cross(zd).normalized()

    corners_2d = [(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0)]
    if bevel > 1e-4:
        layers = [(-hz, 1.0 - bevel), (-hz * (1.0 - bevel * 1.4), 1.0),
                  (+hz * (1.0 - bevel * 1.4), 1.0), (+hz, 1.0 - bevel)]
    else:
        layers = [(-hz, 1.0), (+hz, 1.0)]

    rings = []
    for dz, sc in layers:
        ring = []
        for sx, sy in corners_2d:
            p = center + xd * (sx * hx * sc) + yd * (sy * hy * sc) + zd * dz
            ring.append((p.x, p.y, p.z))
        rings.append(ring)
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


def make_apron_shield(angle_rad: float, z_top: float, z_mid: float, z_bot: float,
                      r_top: float, r_mid: float, r_bot: float,
                      half_w: float, thickness: float):
    """
    Watertight 5-sided pointed ceramic shield/apron tab hanging outward along the skirt!
    Front pentagon face maps cleanly onto U in [0.05..0.68], V in [0.06..0.94] so painted chevron
    borders align directly with the 3D shield contour!
    """
    rad_dir = Vector((math.cos(angle_rad), math.sin(angle_rad), 0.0))
    tan_dir = Vector((-math.sin(angle_rad), math.cos(angle_rad), 0.0))

    # 5 contour points (CCW viewed from outside looking inward):
    # 0: top-left, 1: mid-left, 2: bottom-point, 3: mid-right, 4: top-right
    contour = [
        (-half_w * 0.92, r_top, z_top),
        (-half_w * 1.00, r_mid, z_mid),
        ( 0.00,          r_bot, z_bot),
        (+half_w * 1.00, r_mid, z_mid),
        (+half_w * 0.92, r_top, z_top),
    ]
    # Corresponding normalized UV coords on front shield region (U in 0.06..0.66, V in 0.06..0.94)
    uv_front = [
        (0.08, 0.92),
        (0.06, 0.36),
        (0.36, 0.06),
        (0.66, 0.36),
        (0.64, 0.92),
    ]
    uv_fc = (0.36, 0.52)

    back_ring = []
    front_ring = []
    for tw, rr, zz in contour:
        base_p = rad_dir * rr + tan_dir * tw + Vector((0.0, 0.0, zz))
        back_ring.append(tuple(base_p - rad_dir * (thickness * 0.55)))
        front_ring.append(tuple(base_p + rad_dir * (thickness * 0.45)))

    verts = list(back_ring) + list(front_ring)
    n = 5
    bc = tuple(sum(p[k] for p in back_ring) / n for k in range(3))
    fc = tuple(sum(p[k] for p in front_ring) / n for k in range(3))
    idx_b = len(verts)
    verts.append(bc)
    idx_f = len(verts)
    verts.append(fc)

    faces, face_uvs, face_smooth = [], [], []
    # Side edges -> right strip U in [0.74..0.86], V in [0.06..0.94]
    for s in range(n):
        sn = (s + 1) % n
        v0 = 0.06 + 0.88 * (s / n)
        v1 = 0.06 + 0.88 * ((s + 1) / n)
        i00, i10 = s, sn
        i01, i11 = n + s, n + sn
        faces.append((i00, i10, i11))
        face_uvs.append(((0.74, v0), (0.74, v1), (0.86, v1)))
        face_smooth.append(False)
        faces.append((i00, i11, i01))
        face_uvs.append(((0.74, v0), (0.86, v1), (0.86, v0)))
        face_smooth.append(False)

    # Back face -> far-right strip (hidden against skirt)
    uv_bc = (0.93, 0.50)
    uv_back = [(0.93 + 0.045 * math.cos(2 * math.pi * k / n), 0.50 + 0.35 * math.sin(2 * math.pi * k / n)) for k in range(n)]
    for s in range(n):
        sn = (s + 1) % n
        faces.append((idx_b, sn, s))
        face_uvs.append((uv_bc, uv_back[sn], uv_back[s]))
        face_smooth.append(False)

    # Front shield face!
    for s in range(n):
        sn = (s + 1) % n
        faces.append((idx_f, n + s, n + sn))
        face_uvs.append((uv_fc, uv_front[s], uv_front[sn]))
        face_smooth.append(False)

    return verts, faces, face_uvs, face_smooth


# ---------------------------------------------------------------------------
# Polisher 3D Sculpt Assembly (52 Watertight Manifold Shells)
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
    # 1. 12-PLEAT FLUTED SLATE-BLUE MOP/BRISTLE SKIRT (Rests cleanly on Z = 0.0)
    # =========================================================================
    n_pleats = 12
    n_skirt_seg = n_pleats * 2  # 24 alternating ridge/valley vertices!
    skirt_rings = []
    # (z, r_ridge, r_valley) — flares boldly outward like a pleated mop skirt (matches Y~0.607!)
    skirt_spec = [
        (0.000, 0.322, 0.278),
        (0.155, 0.278, 0.240),
        (0.315, 0.220, 0.194),
    ]
    for z, r_hi, r_lo in skirt_spec:
        ring = []
        for s in range(n_skirt_seg):
            # Seam at +Y (+pi/2) so U = 0.50 is dead-center front (-Y)
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_skirt_seg
            r = r_hi if (s % 2 == 0) else r_lo
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        skirt_rings.append(ring)
    add_shell("skirt_body", "pleated_skirt", make_closed_loft(skirt_rings, smooth=False))

    # =========================================================================
    # 2. SEGMENTED GUNMETAL-SLATE WAIST BELT (Z = 0.290..0.352)
    # =========================================================================
    belt_rings = []
    for z, r in [(0.290, 0.232), (0.321, 0.244), (0.352, 0.234)]:
        ring = []
        for s in range(12):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 12
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        belt_rings.append(ring)
    add_shell("waist_belt", "waist_belt", make_closed_loft(belt_rings, smooth=False))

    # =========================================================================
    # 3. 8 POINTED CREAM-CERAMIC CHEVRON APRON FLAPS AROUND WAIST
    # =========================================================================
    for k in range(8):
        # k=0 at -90 deg (-Y dead-center front), symmetrical left/right!
        ang = -math.pi * 0.5 + 2.0 * math.pi * k / 8.0
        add_shell(
            f"apron_tab_{k}", "apron_tab",
            make_apron_shield(
                angle_rad=ang,
                z_top=0.310, z_mid=0.222, z_bot=0.168,
                r_top=0.226, r_mid=0.264, r_bot=0.286,
                half_w=0.070, thickness=0.024,
            )
        )

    # =========================================================================
    # 4. DOMED CREAM-CERAMIC BELL TORSO (U=0.50 dead-center front -Y!)
    # =========================================================================
    # Smooth curved bell dome from waist Z=0.322 up to crown seat Z=0.658
    torso_spec = [
        (0.322, 0.224),
        (0.365, 0.252),
        (0.435, 0.258),
        (0.510, 0.244),
        (0.585, 0.205),
        (0.655, 0.132),
    ]
    torso_rings = []
    for z, r in torso_spec:
        ring = []
        for s in range(16):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 16
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        torso_rings.append(ring)
    add_shell("torso_dome", "torso_dome", make_closed_loft(torso_rings, smooth=True, smooth_caps=False))

    # =========================================================================
    # 5. BOLD PROTRUDING CYCLOPS EYE BEZEL & SWIRLING TURQUOISE APERTURE IRIS
    # =========================================================================
    eye_center = Vector((0.0, -0.232, 0.528))
    eye_normal = Vector((0.0, -0.945, 0.325)).normalized()
    eye_up = Vector((0.0, 0.325, 0.945)).normalized()

    add_shell(
        "eye_bezel", "eye_bezel",
        make_oriented_torus(
            center=eye_center + eye_normal * 0.015,
            normal=eye_normal, up_hint=eye_up,
            maj_r=0.106, min_r_rad=0.025, min_r_ax=0.032,
            n_maj=12, n_min=4, smooth=False,
        )
    )
    add_shell(
        "eye_iris", "eye_iris",
        make_front_disc_loft(
            center=eye_center,
            normal=eye_normal, up_hint=eye_up,
            ring_specs=[(-0.045, 0.098), (0.008, 0.100), (0.024, 0.090)],
            n_seg=12, smooth_side=False, smooth_front=True,
        )
    )

    # =========================================================================
    # 6. 12-PLEAT SCALLOPED CERAMIC CROWN HAT & OCTAGONAL STEAMER KNOB FINIAL
    # =========================================================================
    lid_rings = []
    # (z, r_ridge, r_valley) — 12 bold radial ceramic flutes like a pleated teapot cap!
    lid_spec = [
        (0.625, 0.178, 0.156),
        (0.660, 0.186, 0.162),
        (0.728, 0.074, 0.064),
    ]
    for z, r_hi, r_lo in lid_spec:
        ring = []
        for s in range(24):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 24
            r = r_hi if (s % 2 == 0) else r_lo
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        lid_rings.append(ring)
    add_shell("crown_lid", "crown_lid", make_closed_loft(lid_rings, smooth=False))

    knob_rings = []
    for z, r in [(0.702, 0.044), (0.726, 0.052), (0.778, 0.052), (0.794, 0.038)]:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8 + math.pi * 0.125
            ring.append((r * math.cos(ang), r * math.sin(ang), z))
        knob_rings.append(ring)
    add_shell("crown_knob", "crown_knob", make_closed_loft(knob_rings, smooth=False))

    # =========================================================================
    # 7. SIX ARTICULATED MECHANICAL ARMS (Upper Strut + Drum Elbow + Forearm Strut)
    #    Viewer's Left = -X (ul, ml, ll), Viewer's Right = +X (ur, mr, lr)
    # =========================================================================
    arm_specs = [
        # (tag, shoulder_xyz, elbow_xyz, wrist_xyz, elbow_axis_xyz)
        ("ul", (-0.182, -0.012, 0.562), (-0.348, -0.025, 0.635), (-0.325, -0.045, 0.742), (0.12, -0.98, 0.12)),
        ("ml", (-0.222, -0.015, 0.440), (-0.372, -0.022, 0.405), (-0.452, -0.045, 0.508), (0.10, -0.99, 0.05)),
        ("ll", (-0.212, -0.012, 0.322), (-0.370, -0.040, 0.315), (-0.425, -0.095, 0.185), (0.18, -0.96, 0.18)),
        ("ur", (+0.182, -0.012, 0.562), (+0.318, -0.010, 0.642), (+0.362, -0.018, 0.752), (-0.10, -0.99, 0.10)),
        ("mr", (+0.222, -0.012, 0.440), (+0.368, -0.018, 0.450), (+0.458, -0.028, 0.502), (-0.10, -0.99, 0.05)),
        ("lr", (+0.212, -0.012, 0.322), (+0.358, -0.028, 0.322), (+0.432, -0.062, 0.212), (-0.18, -0.96, 0.18)),
    ]

    for tag, sh, el, wr, eax in arm_specs:
        v_sh = Vector(sh)
        v_el = Vector(el)
        v_wr = Vector(wr)
        d_ax = Vector(eax).normalized()

        # Upper arm strut rooted deep inside torso/waist and terminating inside elbow drum
        dir1 = (v_el - v_sh).normalized()
        add_shell(
            f"upper_arm_{tag}", "arm_strut",
            make_straight_strut(
                v_sh - dir1 * 0.022, v_el + dir1 * 0.006,
                r0_xy=(0.032, 0.032), r1_xy=(0.026, 0.026),
                n_seg=4, up_hint=Vector((0.0, 1.0, 0.0)), smooth=False,
            )
        )

        # Cylindrical gunmetal-slate drum elbow joint (6-seg crisp mechanical hex-drum)
        add_shell(
            f"elbow_{tag}", "elbow_drum",
            make_straight_strut(
                v_el - d_ax * 0.036, v_el + d_ax * 0.036,
                r0_xy=(0.040, 0.040), r1_xy=(0.040, 0.040),
                n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False,
            )
        )

        # Forearm strut emerging from elbow drum into tool mount
        dir2 = (v_wr - v_el).normalized()
        add_shell(
            f"forearm_{tag}", "arm_strut",
            make_straight_strut(
                v_el - dir2 * 0.006, v_wr + dir2 * 0.026,
                r0_xy=(0.027, 0.027), r1_xy=(0.031, 0.031),
                n_seg=4, up_hint=Vector((0.0, 1.0, 0.0)), smooth=False,
            )
        )

    # =========================================================================
    # 8. SIX UNIQUE CLEANING TOOLS (Faithful to polisher.jpg!)
    # =========================================================================

    # 8A. UPPER-LEFT (-X top): Large Tilted Circular Soapy Buffing Disc Pad
    ul_c = Vector((-0.318, -0.052, 0.768))
    ul_n = Vector((-0.26, -0.78, 0.57)).normalized()
    ul_up = Vector((-0.20, 0.58, 0.79)).normalized()
    add_shell(
        "tool_ul_base", "tool_ceramic",
        make_front_disc_loft(
            center=ul_c, normal=ul_n, up_hint=ul_up,
            ring_specs=[(-0.026, 0.076), (0.000, 0.118), (0.016, 0.116)],
            n_seg=10, smooth_side=False, smooth_front=False,
        )
    )
    add_shell(
        "tool_ul_pad", "tool_pad",
        make_front_disc_loft(
            center=ul_c + ul_n * 0.012, normal=ul_n, up_hint=ul_up,
            ring_specs=[(-0.006, 0.112), (0.020, 0.116), (0.034, 0.100)],
            n_seg=10, smooth_side=False, smooth_front=True,
        )
    )

    # 8B. MID-LEFT (-X mid): Circular Studded Scrub-Brush Disc + 7 Raised Teal Nubs
    ml_c = Vector((-0.465, -0.052, 0.520))
    ml_n = Vector((-0.82, -0.48, 0.31)).normalized()
    ml_up = Vector((0.25, 0.18, 0.95)).normalized()
    ml_u = (ml_up - ml_n * ml_up.dot(ml_n)).normalized()
    ml_r = ml_u.cross(ml_n).normalized()
    add_shell(
        "tool_ml_base", "tool_ceramic",
        make_front_disc_loft(
            center=ml_c, normal=ml_n, up_hint=ml_u,
            ring_specs=[(-0.030, 0.048), (-0.004, 0.088), (0.015, 0.086)],
            n_seg=10, smooth_side=False, smooth_front=False,
        )
    )
    # Center bristle nub + 6 hexagonal ring bristle nubs!
    nub_offsets = [(0.0, 0.0)] + [
        (0.050 * math.cos(k * math.pi / 3.0 + 0.25), 0.050 * math.sin(k * math.pi / 3.0 + 0.25))
        for k in range(6)
    ]
    for ni, (nu, nv) in enumerate(nub_offsets):
        nc = ml_c + ml_r * nu + ml_u * nv
        add_shell(
            f"tool_ml_nub_{ni}", "tool_bristles",
            make_straight_strut(
                nc + ml_n * 0.002, nc + ml_n * 0.050,
                r0_xy=(0.018, 0.018), r1_xy=(0.016, 0.016),
                n_seg=4, up_hint=ml_u, seam_angle=math.pi * 0.25, smooth=False,
            )
        )

    # 8C. LOWER-LEFT (-X low): Scalloped Ceramic Cuff + Plump Lobed Soapy Pom-Pom Mop
    ll_w = Vector((-0.425, -0.095, 0.185))
    ll_n = Vector((-0.56, -0.52, -0.64)).normalized()
    ll_up = Vector((0.0, 0.0, 1.0))
    add_shell(
        "tool_ll_cuff", "tool_ceramic",
        make_front_disc_loft(
            center=ll_w + ll_n * 0.014, normal=ll_n, up_hint=ll_up,
            ring_specs=[(-0.026, 0.040), (0.004, 0.076), (0.028, 0.078)],
            n_seg=8, smooth_side=False, smooth_front=False,
        )
    )
    # Plump 6-lobed bubbly mop head (12-seg alternating ridge/valley ellipsoid!)
    ll_u = (ll_up - ll_n * ll_up.dot(ll_n)).normalized()
    ll_r = ll_u.cross(ll_n).normalized()
    mop_center = ll_w + ll_n * 0.074
    mop_rings = []
    for dz, r_hi, r_lo in [
        (-0.044, 0.062, 0.052),
        (-0.012, 0.084, 0.066),
        (+0.026, 0.078, 0.060),
        (+0.054, 0.048, 0.038),
    ]:
        c = mop_center + ll_n * dz
        ring = []
        for s in range(12):
            a = 2.0 * math.pi * s / 12
            r = r_hi if (s % 2 == 0) else r_lo
            p = c + ll_r * (r * math.cos(a)) + ll_u * (r * math.sin(a))
            ring.append((p.x, p.y, p.z))
        mop_rings.append(ring)
    add_shell("tool_ll_mop", "tool_mop", make_closed_loft(mop_rings, smooth=True, smooth_caps=False))

    # 8D. UPPER-RIGHT (+X top): Wide Rectangular Deck Scrub-Brush (Cap + Block + Bristles)
    ur_c = Vector((0.376, -0.022, 0.788))
    ur_z = Vector((0.35, -0.22, 0.91)).normalized()   # brush top normal tilted slightly toward front
    ur_x = Vector((0.92, -0.14, -0.36)).normalized()  # brush long axis
    ur_y = ur_z.cross(ur_x).normalized()
    ur_x = ur_y.cross(ur_z).normalized()
    add_shell(
        "tool_ur_block", "tool_ceramic",
        make_oriented_box(ur_c, ur_x, ur_y, ur_z, hx=0.106, hy=0.052, hz=0.026, bevel=0.14)
    )
    add_shell(
        "tool_ur_cap", "tool_dark_cap",
        make_oriented_box(ur_c + ur_z * 0.030, ur_x, ur_y, ur_z, hx=0.050, hy=0.034, hz=0.018, bevel=0.0)
    )
    add_shell(
        "tool_ur_bristles", "tool_bristles",
        make_oriented_box(ur_c - ur_z * 0.048, ur_x, ur_y, ur_z, hx=0.096, hy=0.044, hz=0.034, bevel=0.06)
    )

    # 8E. MID-RIGHT (+X mid): Chunky Rectangular Porous Seafoam-Teal Sponge
    mr_c = Vector((0.482, -0.030, 0.518))
    mr_z = Vector((0.48, -0.52, 0.70)).normalized()   # sponge top surface normal facing viewer slightly
    mr_x = Vector((0.72, -0.20, -0.66)).normalized()  # sponge long axis
    mr_y = mr_z.cross(mr_x).normalized()
    mr_x = mr_y.cross(mr_z).normalized()
    add_shell(
        "tool_mr_base", "tool_dark_cap",
        make_oriented_box(mr_c - mr_z * 0.026, mr_x, mr_y, mr_z, hx=0.076, hy=0.048, hz=0.015, bevel=0.0)
    )
    add_shell(
        "tool_mr_sponge", "tool_sponge",
        make_oriented_box(mr_c + mr_z * 0.016, mr_x, mr_y, mr_z, hx=0.078, hy=0.050, hz=0.036, bevel=0.14)
    )

    # 8F. LOWER-RIGHT (+X low): Round Ceramic Cup Buffer + Frothy Turquoise Pad
    lr_w = Vector((0.436, -0.062, 0.208))
    lr_n = Vector((0.52, -0.46, -0.72)).normalized()
    lr_up = Vector((0.0, 0.0, 1.0))
    add_shell(
        "tool_lr_base", "tool_ceramic",
        make_front_disc_loft(
            center=lr_w + lr_n * 0.014, normal=lr_n, up_hint=lr_up,
            ring_specs=[(-0.026, 0.048), (0.002, 0.090), (0.024, 0.094)],
            n_seg=10, smooth_side=False, smooth_front=False,
        )
    )
    add_shell(
        "tool_lr_pad", "tool_pad",
        make_front_disc_loft(
            center=lr_w + lr_n * 0.034, normal=lr_n, up_hint=lr_up,
            ring_specs=[(-0.008, 0.088), (0.018, 0.092), (0.032, 0.076)],
            n_seg=10, smooth_side=False, smooth_front=True,
        )
    )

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

    # Row 1: Huge Hero Focal Tiles — Ceramic Torso Dome (Grin+Bubbles+Vents) & Swirling Aperture Eye!
    layout["torso_dome"] = (0.012, 0.680, 0.640, 0.988)
    layout["eye_iris"]   = (0.656, 0.680, 0.988, 0.988)

    # Row 2: Pleated Mop Skirt, Fluted Ceramic Crown Lid, Segmented Waist Belt
    layout["skirt_body"] = (0.012, 0.480, 0.520, 0.664)
    layout["crown_lid"]  = (0.536, 0.480, 0.770, 0.664)
    layout["waist_belt"] = (0.786, 0.480, 0.988, 0.664)

    # Row 3: Hero Cleaning Tools, Eye Bezel & Crown Finial Knob (8 tiles)
    place_row([
        "tool_ul_pad", "tool_lr_pad", "tool_ll_mop", "tool_mr_sponge",
        "tool_ur_bristles", "tool_ur_block", "eye_bezel", "crown_knob"
    ], 0.340, 0.464, gap_u=0.016)

    # Row 4: All 8 Pointed Ceramic Chevron Apron Flaps (8 tiles)
    place_row([f"apron_tab_{i}" for i in range(8)], 0.235, 0.324, gap_u=0.016)

    # Row 5: All 12 Arm Struts (6 upper + 6 forearm)
    arm_tags = ["ul", "ml", "ll", "ur", "mr", "lr"]
    place_row(
        [f"upper_arm_{t}" for t in arm_tags] + [f"forearm_{t}" for t in arm_tags],
        0.145, 0.219, gap_u=0.0150
    )

    # Row 6: All 6 Drum Elbows + 6 Tool Bases/Caps/Cuffs (12 tiles)
    place_row(
        [f"elbow_{t}" for t in arm_tags] + [
            "tool_ul_base", "tool_ml_base", "tool_ll_cuff",
            "tool_ur_cap", "tool_mr_base", "tool_lr_base"
        ],
        0.068, 0.129, gap_u=0.0150
    )

    # Row 7: All 7 Studded Scrub-Brush Bristle Nubs (7 tiles)
    place_row([f"tool_ml_nub_{i}" for i in range(7)], 0.012, 0.052, gap_u=0.016)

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
    Paint 4x1024x1024 weathered cream ceramic panels, mischievous toothy grin, frothy seafoam-teal
    soap splatters, 8-blade swirling turquoise camera-shutter aperture eye, pleated slate-blue mop skirt
    with bubbly suds hem, chevron apron flaps, gunmetal belt/elbows, and 6 distinct soapy cleaning tools!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.70, 0.68, 0.63), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.55, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    CREAM_LIGHT   = np.array([0.745, 0.720, 0.655], dtype=np.float32)  # Warm weathered antique porcelain ceramic highlight
    CREAM_MID     = np.array([0.565, 0.545, 0.495], dtype=np.float32)  # Putty-cream weathered ceramic midtone
    CREAM_SHADOW  = np.array([0.335, 0.320, 0.290], dtype=np.float32)  # Grimy ceramic seam & bevel shadow
    SLATE_DARK    = np.array([0.175, 0.195, 0.225], dtype=np.float32)  # Deep gunmetal slate belt / elbows / louvers
    SLATE_MID     = np.array([0.280, 0.315, 0.360], dtype=np.float32)  # Pleated slate-blue skirt midtone
    SLATE_LIGHT   = np.array([0.415, 0.455, 0.505], dtype=np.float32)  # Pleated skirt ridge highlight
    TEAL_DEEP     = np.array([0.075, 0.335, 0.310], dtype=np.float32)  # Deep jade-teal aperture blade shadow
    TEAL_MID      = np.array([0.165, 0.545, 0.495], dtype=np.float32)  # Rich seafoam-jade bristles / sponge / bubbles
    TEAL_BRIGHT   = np.array([0.380, 0.735, 0.675], dtype=np.float32)  # Luminous seafoam highlight
    FOAM_WHITE    = np.array([0.695, 0.855, 0.820], dtype=np.float32)  # Natural painterly mint-cream soap suds
    CHARCOAL_INK  = np.array([0.060, 0.068, 0.078], dtype=np.float32)  # Bold dark pupil / mouth / seam outlines
    TOOTH_IVORY   = np.array([0.845, 0.815, 0.685], dtype=np.float32)  # Warm antique ivory grin teeth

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

        seed = 4200 + idx * 41
        wrap = role in ("torso_dome", "pleated_skirt", "waist_belt", "crown_lid", "crown_knob", "tool_mop")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        med_n  = fbm_2d(U, V, 18.0, 18.0, 3, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 36.0, 36.0, 2, seed + 29, wrap_u=wrap)

        # Shared weathered antique putty-cream ceramic base (matches polisher.jpg value range!)
        t_cer = np.clip(0.24 + 0.44 * soft_n + 0.30 * med_n, 0.0, 1.0)
        ceramic_base = CREAM_SHADOW * (1.0 - t_cer[..., None]) + CREAM_LIGHT * t_cer[..., None]
        ceramic_base = ceramic_base * 0.72 + CREAM_MID * 0.28

        tile_col = ceramic_base.copy()
        tile_ao = np.clip(0.72 + 0.24 * soft_n, 0.34, 1.0)
        tile_rough = np.clip(0.54 + 0.18 * (1.0 - med_n), 0.36, 0.80)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.clip(0.50 + 0.12 * med_n, 0.0, 1.0)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "torso_dome":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] covers Z = 0.322..0.655!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = ceramic_base.copy()

            # Subtle vertical weathering gradient (warmer darker near waist & crown rim)
            edge_wear = (1.0 - smoothstep(0.0, 0.16, vn)) + smoothstep(0.86, 1.0, vn)
            col = col * (1.0 - 0.28 * edge_wear[..., None]) + CREAM_SHADOW * (0.28 * edge_wear[..., None])

            # Crisp horizontal & vertical ceramic hull panel seams
            h_seam = np.maximum(
                1.0 - smoothstep(0.008, 0.017, np.abs(vn - 0.34)),
                1.0 - smoothstep(0.008, 0.017, np.abs(vn - 0.68)),
            )
            v_seam = np.zeros_like(U)
            for su in (0.14, 0.28, 0.72, 0.86):
                v_seam = np.maximum(v_seam, 1.0 - smoothstep(0.005, 0.011, np.abs(U - su)))
            seam = np.clip(np.maximum(h_seam, v_seam), 0.0, 1.0)
            col = col * (1.0 - 0.58 * seam[..., None]) + CREAM_SHADOW * (0.58 * seam[..., None])

            # 3 vertical dark-slate louver vents on upper-right & upper-left chest (just like polisher.jpg!)
            vents = np.zeros_like(U)
            for side in (-1.0, 1.0):
                for k in (-1, 0, 1):
                    vu = 0.50 + side * (0.132 + k * 0.018)
                    vx = np.abs(U - vu) / 0.006
                    vy = np.abs(vn - (0.76 - k * 0.015 * side)) / 0.072
                    slot = (1.0 - smoothstep(0.68, 1.02, vx)) * (1.0 - smoothstep(0.72, 1.02, vy))
                    vents = np.maximum(vents, slot)
            # Rear maintenance grille vents on back (+Y, near U = 0.04 & U = 0.96)
            back_u = np.minimum(U, 1.0 - U)
            back_panel = (1.0 - smoothstep(0.065, 0.078, back_u)) * smoothstep(0.28, 0.32, vn) * (1.0 - smoothstep(0.72, 0.76, vn))
            back_slats = back_panel * (1.0 - smoothstep(0.28, 0.42, np.abs(np.sin(vn * 26.0 * math.pi))))
            vents = np.maximum(vents, back_slats * 0.85)
            col = col * (1.0 - 0.88 * vents[..., None]) + SLATE_DARK * (0.88 * vents[..., None])

            # Painterly muted seafoam-teal soap bubble splatters on BOTH cheeks (U ~ 0.37 and 0.63)!
            soap_m = np.zeros_like(U)
            soap_hi = np.zeros_like(U)
            for side in (-1.0, 1.0):
                blobs = [
                    (0.50 + side * 0.128, 0.250, 0.040, 0.115),
                    (0.50 + side * 0.114, 0.398, 0.014, 0.040),
                    (0.50 + side * 0.138, 0.432, 0.011, 0.032),
                    (0.50 + side * 0.152, 0.358, 0.015, 0.044),
                    (0.50 + side * 0.410, 0.240, 0.024, 0.068),
                ]
                for bu, bv, ru, rv in blobs:
                    d = np.sqrt(((U - bu) / ru) ** 2 + ((vn - bv) / rv) ** 2)
                    soap_m = np.maximum(soap_m, 1.0 - smoothstep(0.80, 1.02, d))
                    dh = np.sqrt(((U - (bu - side * 0.006)) / (ru * 0.42)) ** 2 + ((vn - (bv + 0.016)) / (rv * 0.42)) ** 2)
                    soap_hi = np.maximum(soap_hi, 1.0 - smoothstep(0.70, 1.02, dh))
            soap_col = TEAL_MID * (1.0 - 0.55 * soap_hi[..., None]) + TEAL_BRIGHT * (0.55 * soap_hi[..., None])
            col = col * (1.0 - 0.78 * soap_m[..., None]) + soap_col * (0.78 * soap_m[..., None])

            # ICONIC WIDE CHEEKY TOOTHY GRIN centered right below the cyclops eye!
            gx = (U - 0.50) / 0.080  # -1..+1 across smile width
            upper_arc = 0.200 + 0.072 * (gx * gx)
            lower_arc = 0.075 + 0.155 * (gx * gx)
            in_border = (
                (1.0 - smoothstep(0.95, 1.08, np.abs(gx)))
                * smoothstep(lower_arc - 0.026, lower_arc - 0.006, vn)
                * (1.0 - smoothstep(upper_arc + 0.006, upper_arc + 0.026, vn))
            )
            in_teeth = (
                (1.0 - smoothstep(0.85, 0.95, np.abs(gx)))
                * smoothstep(lower_arc + 0.004, lower_arc + 0.018, vn)
                * (1.0 - smoothstep(upper_arc - 0.018, upper_arc - 0.004, vn))
            )
            t_div = np.zeros_like(U)
            for tx in (-0.66, -0.44, -0.22, 0.0, 0.22, 0.44, 0.66):
                t_div = np.maximum(t_div, 1.0 - smoothstep(0.024, 0.048, np.abs(gx - tx)))
            teeth_c = TOOTH_IVORY * (0.86 + 0.14 * smoothstep(lower_arc, upper_arc, vn))[..., None]
            teeth_c = teeth_c * (1.0 - 0.94 * t_div[..., None]) + CHARCOAL_INK * (0.94 * t_div[..., None])

            col = col * (1.0 - 0.96 * in_border[..., None]) + CHARCOAL_INK * (0.96 * in_border[..., None])
            col = col * (1.0 - 0.96 * in_teeth[..., None]) + teeth_c * (0.96 * in_teeth[..., None])

            tile_col = col
            tile_ao = np.clip(0.68 + 0.28 * soft_n - 0.28 * seam - 0.48 * vents - 0.44 * in_border + 0.30 * in_teeth, 0.16, 1.0)
            tile_rough = np.clip(0.52 - 0.10 * soap_m - 0.16 * in_teeth + 0.14 * (1.0 - med_n), 0.26, 0.80)
            tile_metal = np.clip(0.35 * vents, 0.0, 0.45)
            tile_h = np.clip(0.52 + 0.12 * med_n - 0.26 * seam - 0.38 * vents + 0.08 * soap_m - 0.30 * in_border + 0.24 * in_teeth * (1.0 - t_div), 0.0, 1.0)

        elif role == "eye_iris":
            # Hero circular disc centered at (0.39, 0.50), radii (0.35, 0.44)!
            dx = (U - 0.39) / 0.35
            dy = (V - 0.50) / 0.44
            rr = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)

            # 8 HIGH-CONTRAST overlapping swirling mechanical camera-shutter aperture blades!
            n_blades = 8.0
            spiral = (ang + 1.45 * rr) * n_blades / (2.0 * math.pi)
            blade_f = spiral - np.floor(spiral)  # 0..1 sawtooth across each overlapping blade
            blade_seam = (1.0 - smoothstep(0.03, 0.11, blade_f)) + smoothstep(0.90, 0.98, blade_f)
            blade_seam = np.clip(blade_seam, 0.0, 1.0)

            # Deep rich jade-turquoise base with strong blade bevel gradient (zero washout!)
            t_rad = np.clip(0.28 + 0.48 * (1.0 - rr) + 0.36 * blade_f, 0.0, 1.0)
            iris_c = TEAL_DEEP * (1.0 - t_rad[..., None]) + TEAL_BRIGHT * t_rad[..., None]
            # Crisp dark charcoal-teal shadow along every overlapping shutter seam!
            seam_col = TEAL_DEEP * 0.40 + CHARCOAL_INK * 0.60
            iris_c = iris_c * (1.0 - 0.82 * blade_seam[..., None]) + seam_col * (0.82 * blade_seam[..., None])
            # Bright mint highlight ridge right along each blade's leading lip
            lead_edge = smoothstep(0.11, 0.20, blade_f) * (1.0 - smoothstep(0.20, 0.34, blade_f))
            iris_c = iris_c * (1.0 - 0.38 * lead_edge[..., None]) + FOAM_WHITE * (0.38 * lead_edge[..., None])

            # Deep charcoal recessed outer shadow ring where iris sits inside bezel
            rim_sh = smoothstep(0.76, 0.98, rr)
            iris_c = iris_c * (1.0 - 0.78 * rim_sh[..., None]) + CHARCOAL_INK * (0.78 * rim_sh[..., None])

            # BOLD THICK HAPPY SQUINTING DARK CRESCENT PUPIL (`^` arch) right in center (polisher.jpg!)
            px = dx / 0.46
            p_top = 0.24 - 0.34 * (px * px)
            p_bot = 0.02 - 0.28 * (px * px)
            pupil = (
                (1.0 - smoothstep(0.88, 1.02, np.abs(px)))
                * smoothstep(p_bot - 0.04, p_bot + 0.03, dy)
                * (1.0 - smoothstep(p_top - 0.03, p_top + 0.04, dy))
            )
            # Subtle bright mint shimmer right beneath the squinting arch
            core_glow = (1.0 - smoothstep(0.08, 0.42, np.sqrt((dx / 0.75) ** 2 + ((dy + 0.09) / 0.55) ** 2))) * (1.0 - pupil)
            iris_c = iris_c * (1.0 - 0.32 * core_glow[..., None]) + FOAM_WHITE * (0.32 * core_glow[..., None])
            iris_c = iris_c * (1.0 - 0.98 * pupil[..., None]) + CHARCOAL_INK * (0.98 * pupil[..., None])

            tile_col = iris_c
            # Very gentle subtle emissive (keeps full painterly blade contrast without blowing out!)
            tile_em = iris_c * (0.06 * (1.0 - pupil) * (1.0 - rim_sh) * (1.0 - blade_seam))[..., None]
            tile_ao = np.clip(0.84 - 0.46 * blade_seam - 0.52 * rim_sh - 0.55 * pupil, 0.14, 1.0)
            tile_rough = np.clip(0.28 + 0.22 * blade_seam - 0.06 * core_glow, 0.18, 0.58)
            tile_metal = np.clip(0.16 * (1.0 - pupil), 0.0, 0.22)
            tile_h = np.clip(0.44 + 0.34 * blade_f - 0.38 * blade_seam - 0.36 * pupil, 0.0, 1.0)

        elif role == "eye_bezel":
            # Bold weathered warm slate-gray stone/metal lens bezel framing the cyclops eye (polisher.jpg!)
            bezel_base = SLATE_LIGHT * 0.55 + CREAM_SHADOW * 0.45
            col = bezel_base * (0.78 + 0.40 * soft_n[..., None])
            inner_rim = 1.0 - smoothstep(0.16, 0.32, np.abs(V - 0.50))
            ticks = 1.0 - smoothstep(0.05, 0.12, np.abs(np.sin(U * 12.0 * math.pi)))
            col = col * (1.0 - 0.58 * inner_rim[..., None]) + SLATE_DARK * (0.58 * inner_rim[..., None])
            col = col * (1.0 - 0.25 * ticks[..., None]) + CHARCOAL_INK * (0.25 * ticks[..., None])
            tile_col = col
            tile_ao = np.clip(0.68 + 0.26 * soft_n - 0.30 * inner_rim, 0.26, 1.0)
            tile_rough = np.clip(0.44 + 0.16 * (1.0 - med_n), 0.28, 0.68)
            tile_metal = np.clip(0.32 + 0.24 * inner_rim, 0.15, 0.60)
            tile_h = np.clip(0.56 - 0.26 * inner_rim - 0.14 * ticks, 0.0, 1.0)

        elif role == "pleated_skirt":
            # 12 crisp slate-blue vertical pleats + brush weave + patchy dappled seafoam soap suds hem!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            pleat_wave = 0.5 + 0.5 * np.cos(U * 12.0 * 2.0 * math.pi)
            bristle_grain = fbm_2d(U, V, 96.0, 10.0, 2, seed + 51, wrap_u=True)
            t_sk = np.clip(0.14 + 0.54 * pleat_wave + 0.30 * bristle_grain, 0.0, 1.0)
            col = SLATE_DARK * (1.0 - t_sk[..., None]) + SLATE_LIGHT * t_sk[..., None]

            # Patchy organic dappled seafoam soap suds clinging unevenly to bottom hem (polisher.jpg!)
            hem_noise = fbm_2d(U, V, 18.0, 10.0, 3, seed + 71, wrap_u=True)
            hem_edge = 0.07 + 0.16 * hem_noise
            suds_m = (1.0 - smoothstep(hem_edge - 0.04, hem_edge + 0.05, vn)) * smoothstep(0.28, 0.62, hem_noise + (0.20 - vn) * 2.2)
            bubble_n = fbm_2d(U, V, 34.0, 26.0, 3, seed + 83, wrap_u=True)
            suds_c = TEAL_MID * (1.0 - bubble_n[..., None]) + FOAM_WHITE * (bubble_n * 0.85)[..., None]
            col = col * (1.0 - 0.78 * suds_m[..., None]) + suds_c * (0.78 * suds_m[..., None])

            tile_col = col
            tile_ao = np.clip(0.42 + 0.50 * pleat_wave + 0.10 * suds_m, 0.22, 1.0)
            tile_rough = np.clip(0.72 + 0.16 * (1.0 - bristle_grain) - 0.10 * suds_m, 0.48, 0.92)
            tile_h = np.clip(0.30 + 0.44 * pleat_wave + 0.18 * bristle_grain + 0.10 * suds_m, 0.0, 1.0)

        elif role == "apron_tab":
            # Front shield region: U in [0.06..0.66], V in [0.06..0.92]
            cx = (U - 0.36) / 0.30
            d_side = 1.0 - np.abs(cx)
            d_top  = (0.92 - V) / 0.30
            d_bot  = (V - (0.06 + 0.30 * np.abs(cx))) / 0.30
            d_in = np.minimum(np.minimum(d_side, d_top), d_bot)

            col = ceramic_base.copy()
            # Delicate crisp dark outer bevel + signature seafoam-teal inset chevron stripe!
            outer_trim = 1.0 - smoothstep(0.01, 0.07, d_in)
            teal_stripe = smoothstep(0.11, 0.17, d_in) * (1.0 - smoothstep(0.23, 0.30, d_in))
            is_edge = smoothstep(0.69, 0.72, U)

            col = col * (1.0 - 0.62 * outer_trim[..., None]) + SLATE_DARK * (0.62 * outer_trim[..., None])
            col = col * (1.0 - 0.82 * teal_stripe[..., None]) + TEAL_MID * (0.82 * teal_stripe[..., None])
            col = col * (1.0 - is_edge[..., None]) + SLATE_DARK * is_edge[..., None]

            tile_col = col
            tile_ao = np.clip(0.74 + 0.22 * soft_n - 0.22 * outer_trim, 0.32, 1.0)
            tile_rough = np.clip(0.52 + 0.12 * (1.0 - med_n), 0.34, 0.74)
            tile_h = np.clip(0.56 - 0.18 * outer_trim - 0.10 * teal_stripe, 0.0, 1.0)

        elif role == "waist_belt":
            # Dark gunmetal-slate segmented mechanical belt with alternating weathered cream buckle plates!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            seg_f = (U * 12.0) % 1.0
            plate = (1.0 - smoothstep(0.26, 0.34, np.abs(seg_f - 0.50))) * smoothstep(0.20, 0.30, vn) * (1.0 - smoothstep(0.70, 0.80, vn))
            rivet = (1.0 - smoothstep(0.04, 0.09, np.sqrt((seg_f - 0.10) ** 2 + ((vn - 0.50) * 0.6) ** 2)))
            col = SLATE_DARK * (0.80 + 0.35 * soft_n[..., None])
            col = col * (1.0 - 0.88 * plate[..., None]) + ceramic_base * (0.88 * plate[..., None])
            col = np.clip(col + 0.16 * rivet[..., None], 0.0, 1.0)

            tile_col = col
            tile_ao = np.clip(0.54 + 0.34 * soft_n + 0.18 * plate, 0.24, 1.0)
            tile_rough = np.clip(0.42 + 0.14 * plate + 0.10 * (1.0 - med_n), 0.26, 0.68)
            tile_metal = np.clip(0.60 * (1.0 - plate) + 0.15 * plate, 0.10, 0.72)
            tile_h = np.clip(0.42 + 0.32 * plate + 0.20 * rivet, 0.0, 1.0)

        elif role == "crown_lid":
            # 12 scalloped cream-ceramic flutes with dark valley grooves & seafoam-teal lower rim!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            flute = 0.5 + 0.5 * np.cos(U * 12.0 * 2.0 * math.pi)
            col = ceramic_base * (0.72 + 0.32 * flute[..., None])
            rim_teal = (1.0 - smoothstep(0.16, 0.26, vn)) * (0.55 + 0.45 * flute)
            col = col * (1.0 - 0.82 * rim_teal[..., None]) + TEAL_MID * (0.82 * rim_teal[..., None])

            tile_col = col
            tile_ao = np.clip(0.52 + 0.44 * flute, 0.26, 1.0)
            tile_rough = np.clip(0.48 + 0.14 * (1.0 - flute), 0.30, 0.72)
            tile_h = np.clip(0.32 + 0.48 * flute + 0.08 * med_n, 0.0, 1.0)

        elif role == "crown_knob":
            # Octagonal ceramic finial knob with 8 turquoise-teal recessed steamer windows!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            win_u = (U * 8.0) % 1.0
            win = (1.0 - smoothstep(0.22, 0.30, np.abs(win_u - 0.50))) * smoothstep(0.20, 0.30, vn) * (1.0 - smoothstep(0.72, 0.82, vn))
            win_frame = (1.0 - smoothstep(0.30, 0.38, np.abs(win_u - 0.50))) * smoothstep(0.12, 0.22, vn) * (1.0 - smoothstep(0.80, 0.88, vn))
            col = ceramic_base.copy()
            col = col * (1.0 - 0.78 * win_frame[..., None]) + SLATE_DARK * (0.78 * win_frame[..., None])
            col = col * (1.0 - 0.92 * win[..., None]) + TEAL_MID * (0.92 * win[..., None])

            tile_col = col
            tile_em = TEAL_BRIGHT * (0.08 * win[..., None])
            tile_ao = np.clip(0.70 - 0.30 * win_frame + 0.22 * win, 0.26, 1.0)
            tile_rough = np.clip(0.48 - 0.20 * win, 0.22, 0.68)
            tile_h = np.clip(0.56 - 0.28 * win_frame - 0.10 * win, 0.0, 1.0)

        elif role == "arm_strut":
            # Cream ceramic square mechanical strut with dark corner bevel lines & 3 cute teal indicator bars!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            face_u = (U * 4.0) % 1.0
            edge_l = (1.0 - smoothstep(0.06, 0.14, face_u)) + smoothstep(0.86, 0.94, face_u)
            edge_l = np.clip(edge_l, 0.0, 1.0)
            bars = np.zeros_like(U)
            for bv in (0.38, 0.50, 0.62):
                b = (1.0 - smoothstep(0.18, 0.25, np.abs(face_u - 0.50))) * (1.0 - smoothstep(0.028, 0.046, np.abs(vn - bv)))
                bars = np.maximum(bars, b)
            col = ceramic_base * (1.0 - 0.45 * edge_l[..., None]) + CREAM_SHADOW * (0.45 * edge_l[..., None])
            col = col * (1.0 - 0.85 * bars[..., None]) + TEAL_MID * (0.85 * bars[..., None])

            tile_col = col
            tile_em = TEAL_BRIGHT * (0.05 * bars[..., None])
            tile_ao = np.clip(0.68 + 0.26 * soft_n - 0.28 * edge_l, 0.28, 1.0)
            tile_rough = np.clip(0.52 - 0.14 * bars + 0.12 * (1.0 - med_n), 0.30, 0.74)
            tile_h = np.clip(0.54 - 0.20 * edge_l - 0.16 * bars, 0.0, 1.0)

        elif role == "elbow_drum":
            # Dark metallic gunmetal-slate cylindrical elbow joint with lighter metallic bolt rings on end caps!
            col = SLATE_DARK * (0.76 + 0.40 * soft_n[..., None])
            bolt = np.zeros_like(U)
            for cx_c, cy_c in ((0.25, 0.065), (0.75, 0.935)):
                dc = np.sqrt(((U - cx_c) / 0.14) ** 2 + ((V - cy_c) / 0.036) ** 2)
                bolt = np.maximum(bolt, 1.0 - smoothstep(0.45, 0.68, dc))
            col = col * (1.0 - 0.55 * bolt[..., None]) + SLATE_LIGHT * (0.55 * bolt[..., None])
            tile_col = col
            tile_ao = np.clip(0.58 + 0.34 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.36 + 0.16 * (1.0 - med_n), 0.24, 0.60)
            tile_metal = np.clip(0.68 - 0.12 * (1.0 - soft_n), 0.48, 0.78)
            tile_h = np.clip(0.48 + 0.22 * bolt + 0.12 * med_n, 0.0, 1.0)

        elif role == "tool_pad":
            # Rich marbled seafoam-jade & creamy-mint soapy buffing pad (matches polisher.jpg!)
            foam_big = fbm_2d(U, V, 9.0, 9.0, 3, seed + 61)
            foam_bub = fbm_2d(U, V, 22.0, 22.0, 3, seed + 73)
            # High-contrast painterly marbling between TEAL_DEEP, TEAL_MID, and FOAM_WHITE
            mottle = np.clip(0.55 * foam_big + 0.45 * foam_bub, 0.0, 1.0)
            suds_hi = smoothstep(0.52, 0.78, mottle)
            suds_lo = 1.0 - smoothstep(0.24, 0.48, mottle)
            col = TEAL_MID * np.ones_like(ceramic_base)
            col = col * (1.0 - 0.85 * suds_hi[..., None]) + FOAM_WHITE * (0.85 * suds_hi[..., None])
            col = col * (1.0 - 0.72 * suds_lo[..., None]) + TEAL_DEEP * (0.72 * suds_lo[..., None])
            dx = (U - 0.39) / 0.35
            dy = (V - 0.50) / 0.44
            rim = smoothstep(0.74, 1.00, np.sqrt(dx * dx + dy * dy))
            col = col * (1.0 - 0.55 * rim[..., None]) + TEAL_DEEP * (0.55 * rim[..., None])

            tile_col = col
            tile_ao = np.clip(0.62 + 0.34 * mottle - 0.26 * rim, 0.28, 1.0)
            tile_rough = np.clip(0.68 + 0.18 * (1.0 - foam_big), 0.50, 0.90)
            tile_h = np.clip(0.30 + 0.52 * mottle + 0.16 * foam_bub, 0.0, 1.0)

        elif role == "tool_mop":
            # Plump 6-lobed bubbly jade-teal pom-pom mop head with creamy-mint suds on lobe crowns!
            lobe = 0.5 + 0.5 * np.cos(U * 6.0 * 2.0 * math.pi)
            bub = fbm_2d(U, V, 20.0, 20.0, 3, seed + 91, wrap_u=True)
            t = np.clip(0.14 + 0.50 * lobe + 0.38 * bub, 0.0, 1.0)
            hi = smoothstep(0.58, 0.88, t)
            col = TEAL_DEEP * (1.0 - t[..., None]) + TEAL_BRIGHT * t[..., None]
            col = col * (1.0 - 0.65 * hi[..., None]) + FOAM_WHITE * (0.65 * hi[..., None])
            tile_col = np.clip(col, 0.0, 1.0)
            tile_ao = np.clip(0.42 + 0.52 * lobe, 0.22, 1.0)
            tile_rough = np.clip(0.64 + 0.20 * (1.0 - bub), 0.46, 0.90)
            tile_h = np.clip(0.26 + 0.48 * lobe + 0.24 * bub, 0.0, 1.0)

        elif role == "tool_sponge":
            # Chunky seafoam-jade porous sponge with crisp light-mint & deep-teal sponge dots!
            col = TEAL_MID * (0.82 + 0.28 * soft_n[..., None])
            pores_hi = np.zeros_like(U)
            pores_lo = np.zeros_like(U)
            for k in range(20):
                pu = ((k * 0.371 + 0.13) % 0.88) + 0.06
                pv = ((k * 0.583 + 0.09) % 0.74) + 0.13
                pr = 0.026 + (k % 3) * 0.014
                dp = np.sqrt(((U - pu) / pr) ** 2 + ((V - pv) / pr) ** 2)
                if k % 3 == 0:
                    pores_lo = np.maximum(pores_lo, 1.0 - smoothstep(0.62, 1.00, dp))
                else:
                    pores_hi = np.maximum(pores_hi, 1.0 - smoothstep(0.62, 1.00, dp))
            col = col * (1.0 - 0.76 * pores_hi[..., None]) + FOAM_WHITE * (0.76 * pores_hi[..., None])
            col = col * (1.0 - 0.72 * pores_lo[..., None]) + TEAL_DEEP * (0.72 * pores_lo[..., None])

            tile_col = col
            tile_ao = np.clip(0.66 + 0.26 * soft_n - 0.40 * pores_lo, 0.24, 1.0)
            tile_rough = np.clip(0.76 + 0.14 * (1.0 - fine_n), 0.58, 0.94)
            tile_h = np.clip(0.54 + 0.14 * fine_n - 0.40 * pores_lo + 0.10 * pores_hi, 0.0, 1.0)

        elif role == "tool_bristles":
            # Crisp parallel-grooved jade-teal scrubbing bristles (brighter mint tips!)
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            hairs = 0.5 + 0.5 * np.sin((U * 48.0 + 0.4 * soft_n) * 2.0 * math.pi)
            tip = smoothstep(0.48, 0.95, vn)
            t = np.clip(0.18 + 0.46 * hairs + 0.36 * tip, 0.0, 1.0)
            col = TEAL_DEEP * (1.0 - t[..., None]) + TEAL_BRIGHT * t[..., None]
            col = col * (1.0 - 0.22 * tip[..., None]) + FOAM_WHITE * (0.22 * tip[..., None])

            tile_col = col
            tile_ao = np.clip(0.44 + 0.46 * hairs + 0.14 * tip, 0.22, 1.0)
            tile_rough = np.clip(0.60 + 0.20 * (1.0 - hairs), 0.42, 0.86)
            tile_h = np.clip(0.28 + 0.54 * hairs + 0.14 * fine_n, 0.0, 1.0)

        elif role == "tool_ceramic":
            # Weathered cream ceramic tool housing with crisp dark slate trim stripe
            trim = 1.0 - smoothstep(0.05, 0.13, np.abs(V - 0.50))
            col = ceramic_base * (1.0 - 0.48 * trim[..., None]) + SLATE_DARK * (0.48 * trim[..., None])
            tile_col = col
            tile_ao = np.clip(0.72 + 0.22 * soft_n - 0.22 * trim, 0.32, 1.0)
            tile_rough = np.clip(0.50 + 0.14 * (1.0 - med_n), 0.34, 0.72)
            tile_h = np.clip(0.54 - 0.18 * trim + 0.08 * med_n, 0.0, 1.0)

        elif role == "tool_dark_cap":
            # Dark gunmetal-slate brush cap & sponge backing plate
            col = SLATE_DARK * (0.82 + 0.34 * soft_n[..., None])
            tile_col = col
            tile_ao = np.clip(0.60 + 0.32 * soft_n, 0.28, 1.0)
            tile_rough = np.clip(0.40 + 0.16 * (1.0 - med_n), 0.24, 0.64)
            tile_metal = np.clip(0.58 - 0.10 * (1.0 - soft_n), 0.40, 0.70)
            tile_h = np.clip(0.50 + 0.14 * med_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Polisher")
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
    nrm_map.inputs["Strength"].default_value = 0.82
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.42), 210.0, 1.8, (1.00, 0.98, 0.95))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.40), 105.0, 2.4, (0.92, 0.96, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.46), 140.0, 1.6, (0.98, 0.98, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="polisher_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.40))
        solo_shots = [
            ("matched_3q", (-0.42, -1.48, 0.68)),
            ("front",      (0.00,  -1.56, 0.44)),
            ("side_back",  (0.98,   1.28, 0.62)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 4,096t from station.glb, RIGHT: New Sculpt)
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
        s_shelf = MAX_M
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.26, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.26, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.2, 0.70, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.34, 1.15))
        backwall = bpy.context.active_object
        backwall.scale = (2.2, 0.04, 0.90)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.44))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.2, 0.70, 0.04)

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
        cam.location = (0.0, -1.18, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.93)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (polisher.jpg)", ref_img),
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
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(42, 150, 140))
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
        "material_names": ["M_Polisher"],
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
