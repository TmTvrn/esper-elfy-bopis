#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Hexbloom (`hexbloom`)
Gallery Source #377 · Home: `metal` (`scenery/loop.glb`, max_m: 0.575, glass_nodes: 0)
Category: Moss & Moon — "One eye peers from a hood of black petals edged with deep pink"
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,440 tris vs 2,938 raw -> ~51% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 46 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Shadowed inner blossom head core (`head_core`) cradling a single fierce glowing hot-magenta
    almond cyclops eye (`eye_orb`) with a sharp black vertical slit pupil
  - Arching crooked pale-bark flower-stalk stem loop (`top_stem`) crowning the hood apex (`Z = 1.000`)
  - 9 overlapping drooping dark charcoal-plum hood petals (`hood_petal_0..8`) with dithered/pixelated
    vibrant magenta-pink tips and dry golden-ochre botanical veins, asymmetrically parted around the eye
  - Gnarled faceted pale bark-bone hourglass torso (`torso`) topped by twin dark-petal shoulder collars
    (`collar_r`, `collar_l`) and wrapped at the hips by a 5-petal flared tunic skirt (`skirt_0..4`)
  - 9 sweeping stepped wing-like dark-petal cape blades (`cape_0..8`) fanning wide behind torso & legs
    with tiered pixelated magenta-pink tips visible from front and back
  - Dramatic pointing left arm (`arm_l`, `+X` side) with elongated magenta-tipped pointing index claw
    (`hand_l_index`) and 3 curled claws (`hand_l_thumb`, `hand_l_mid`, `hand_l_ring`)
  - Angular bent right arm (`arm_r`, `-X` side) with 3 splayed magenta-tipped claws (`hand_r_claw_0..2`)
  - Wide-stance faceted bark-bone legs (`leg_r`, `leg_l`) planted cleanly on 3-petaled dark-leaf feet
    (`foot_r_0..2`, `foot_l_0..2`) resting flat on `Z = 0.000`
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hexbloom"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hexbloom.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hexbloom"
DISPLAY_NAME = "Hexbloom"
GALLERY_NUM = 377
CATEGORY = "Moss & Moon"
HOME_ZONE = "metal"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.575
ORIGINAL_RAW_TRIS = 2938
ORIGINAL_DIMS_BLENDER = [0.8546, 0.3894, 1.0000]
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


def make_ellipsoid_shell(center, rx: float, ry: float, rz: float, n_seg: int = 8, n_lat: int = 4,
                         smooth: bool = True, rot_euler=(0.0, 0.0, 0.0)):
    """Build a watertight ovoid/sphere shell with seam at +Y (so U = 0.50 is dead-center front -Y!)."""
    cx, cy, cz = center
    rot = Matrix.Identity(3)
    if any(abs(a) > 1e-6 for a in rot_euler):
        rot = Matrix.Rotation(rot_euler[2], 3, "Z") @ Matrix.Rotation(rot_euler[1], 3, "Y") @ Matrix.Rotation(rot_euler[0], 3, "X")
    rings = []
    lats = np.linspace(-0.42 * math.pi, 0.42 * math.pi, n_lat)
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


def make_petal_blade(spine_pts: list, widths: list, thicknesses: list, out_normal: Vector,
                     camber: float = 0.0, flat_z_sole: float = None):
    """
    Build a watertight faceted 4-sided diamond botanical petal blade along `spine_pts` (root -> tip).
    - `out_normal`: direction the outer petal ridge faces.
    - `camber`: slight concave cupping toward the inner side (positive bends edges slightly back).
    - `flat_z_sole`: if set (e.g. 0.0 for leaf feet), clamps bottom ridge & side edges flat on Z = flat_z_sole.
    UV V runs 0.14 (root) -> 0.86 (tip), top cap is 0.89..0.98 (tip!).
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

        w = widths[i]
        th = thicknesses[i]
        p = pts[i]

        if flat_z_sole is not None:
            # Grounded leaf foot petal: bottom ridge flat on Z = flat_z_sole, peaked ridge on top!
            z_bot = flat_z_sole
            z_edge = flat_z_sole + max(0.002, th * 0.22)
            z_top = max(p.z, flat_z_sole + th)
            p_r = Vector((p.x + w_dir.x * w, p.y + w_dir.y * w, z_edge))
            p_t = Vector((p.x, p.y, z_top))
            p_l = Vector((p.x - w_dir.x * w, p.y - w_dir.y * w, z_edge))
            p_b = Vector((p.x, p.y, z_bot))
        else:
            edge_back = -n_loc * (camber * w)
            p_r = p + w_dir * w + edge_back
            p_t = p + n_loc * th
            p_l = p - w_dir * w + edge_back
            p_b = p - n_loc * (th * 0.72)

        rings.append([
            (p_r.x, p_r.y, p_r.z),
            (p_t.x, p_t.y, p_t.z),
            (p_l.x, p_l.y, p_l.z),
            (p_b.x, p_b.y, p_b.z),
        ])
    return make_closed_loft(rings, smooth=False, smooth_caps=False)


# ---------------------------------------------------------------------------
# Hexbloom 3D Sculpt Assembly (46 Watertight Manifold Shells)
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
    # 1. INNER BLOSSOM HEAD CORE & SINGLE GLOWING MAGENTA CYCLOPS EYE
    # =========================================================================
    # Head sits slightly shifted -X (viewer's left) just like hexbloom.jpg dynamic poise!
    head_c = Vector((-0.036, -0.014, 0.802))
    add_shell(
        "head_core", "shadow_core",
        make_ellipsoid_shell(head_c, rx=0.088, ry=0.082, rz=0.095, n_seg=8, n_lat=4, smooth=False)
    )
    # Single fierce glowing hot-magenta almond eye peering out from under the dark petal hood!
    # Angled upward toward +X (+18 deg) & tucked neatly under the dark brow petal!
    eye_c = Vector((-0.012, -0.082, 0.798))
    add_shell(
        "eye_orb", "hex_eye",
        make_ellipsoid_shell(eye_c, rx=0.056, ry=0.024, rz=0.030, n_seg=8, n_lat=4,
                             smooth=True, rot_euler=(0.06, -0.30, -0.16))
    )

    # =========================================================================
    # 2. CROOKED ARCHING WOODY FLOWER-STALK STEM AT APEX (Z = 1.000!)
    # =========================================================================
    stem_pts = [
        (-0.048, -0.022, 0.890),  # rooted solidly inside head_core crown
        (-0.036, -0.016, 0.956),  # rising out of lush petal hood apex
        (-0.004,  0.012, 0.998),  # highest crooked stalk peak (normalizes to Z = 1.0!)
        ( 0.034,  0.048, 0.978),  # arching gracefully toward rear-right
        ( 0.046,  0.078, 0.916),  # descending rear stem curve
        ( 0.014,  0.052, 0.848),  # anchored back into rear crown of head_core!
    ]
    stem_rads = [(0.022, 0.020), (0.019, 0.017), (0.017, 0.015), (0.015, 0.014), (0.014, 0.013), (0.015, 0.014)]
    add_shell("top_stem", "bark_bone", build_frame_tube(
        stem_pts, stem_rads, n_seg=4, ref_up=Vector((1.0, 0.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 3. LUSH VOLUMINOUS DROOPING BLACK-PETAL BELL-FLOWER HOOD (9 Wide Petals!)
    # =========================================================================
    # Wide overlapping gothic dahlia hood arching high from Z = 0.935 down to Z = 0.64..0.73!
    # Left side (-X) cascades dramatically low like bangs; right/front parts cleanly to reveal the glowing eye!
    hood_specs = [
        # (name, azimuth_deg, flare_mid, flare_tip, tip_z, width_mid, role)
        ("hood_petal_0", -114.0, 0.165, 0.175, 0.662, 0.078, "dark_petal"),  # long sweeping front-left bangs!
        ("hood_petal_1", -144.0, 0.208, 0.242, 0.648, 0.088, "dark_petal"),  # lush wide left-front bell petal
        ("hood_petal_2", -176.0, 0.222, 0.264, 0.684, 0.092, "dark_petal"),  # far-left oversized gothic dahlia wing
        ("hood_petal_3",  142.0, 0.195, 0.228, 0.710, 0.092, "dark_petal"),  # full rear-left dome petal
        ("hood_petal_4",   94.0, 0.175, 0.198, 0.718, 0.094, "dark_petal"),  # lush back-center crown petal
        ("hood_petal_5",   44.0, 0.188, 0.220, 0.716, 0.090, "dark_petal"),  # rear-right dome petal
        ("hood_petal_6",    2.0, 0.198, 0.236, 0.732, 0.084, "dark_petal"),  # right-side flared hood petal
        ("hood_petal_7",  -36.0, 0.156, 0.172, 0.726, 0.068, "dark_petal"),  # front-right framing petal beside eye!
        ("hood_petal_8",  -76.0, 0.128, 0.146, 0.818, 0.072, "dark_petal"),  # overhanging dark brow petal over eye!
    ]
    crown_root = Vector((-0.040, -0.015, 0.922))
    for pname, az_deg, f_mid, f_tip, tz, w_mid, role in hood_specs:
        rad = math.radians(az_deg)
        ca, sa = math.cos(rad), math.sin(rad)
        r_dir = Vector((ca, sa, 0.0))
        # Lush smooth domed arch: gentle crown lift before sweeping outward & downward to sharp tip!
        p0 = crown_root + r_dir * 0.010 + Vector((0.0, 0.0, -0.008))
        p1 = crown_root + r_dir * (f_mid * 0.58) + Vector((0.0, 0.0,  0.008))
        p2 = crown_root + r_dir * (f_mid * 1.00) + Vector((0.0, 0.0, (tz - 0.922) * 0.52))
        p3 = crown_root + r_dir * (f_tip * 1.00) + Vector((0.0, 0.0,  tz - 0.922))
        out_n = (r_dir * 0.82 + Vector((0.0, 0.0, 0.52))).normalized()
        add_shell(pname, role, make_petal_blade(
            [p0, p1, p2, p3],
            widths=[0.034, w_mid * 0.92, w_mid, 0.004],
            thicknesses=[0.015, 0.016, 0.013, 0.003],
            out_normal=out_n,
            camber=0.05,
        ))

    # =========================================================================
    # 4. GNARLED FACETED BARK-BONE HOURGLASS TORSO & DARK SHOULDER COLLAR
    # =========================================================================
    torso_spec = [
        # (cx, cy, z, rx, ry) — slender Gothic puppet-stalk torso!
        (-0.022,  0.005, 0.455, 0.056, 0.044),  # pelvis base (anchors legs & skirt!)
        (-0.020,  0.002, 0.525, 0.036, 0.030),  # wasp-thin pinched woody waist
        (-0.025, -0.005, 0.605, 0.068, 0.046),  # angular faceted ribcage/sternum
        (-0.028, -0.006, 0.658, 0.082, 0.044),  # wide bony clavicles/shoulders
        (-0.032, -0.010, 0.715, 0.030, 0.028),  # slender gnarled neck
        (-0.035, -0.014, 0.772, 0.038, 0.034),  # anchored deeply into head_core!
    ]
    torso_rings = []
    for cx, cy, z, rx, ry in torso_spec:
        ring = []
        for s in range(6):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 6
            # Subtle sharp sternum ridge in front (-Y, ang = 3*pi/2)
            r_boost = 1.14 if s == 3 else 1.0
            ring.append((cx + rx * math.cos(ang), cy + ry * r_boost * math.sin(ang), z))
        torso_rings.append(ring)
    add_shell("torso", "bark_bone", make_closed_loft(torso_rings, smooth=False, smooth_caps=False))

    # Twin pointed dark-petal shoulder mantle collars draping over clavicles!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        c_pts = [
            (-0.028 + sgn * 0.018,  0.006, 0.692),  # rooted into neck/upper chest
            (-0.028 + sgn * 0.088, -0.012, 0.666),  # draping over shoulder cap
            (-0.028 + sgn * 0.140, -0.025, 0.618),  # pointed magenta shoulder tip!
        ]
        add_shell(f"collar_{side}", "dark_petal", make_petal_blade(
            c_pts, widths=[0.038, 0.052, 0.004], thicknesses=[0.012, 0.011, 0.003],
            out_normal=Vector((sgn * 0.35, -0.65, 0.65)), camber=0.10
        ))

    # =========================================================================
    # 5. DRAMATIC TIERED WING-LIKE BLACK-PETAL CAPE (9 Stepped Blades!)
    # =========================================================================
    # Fans wide behind the slender torso in 3 dramatic jagged tiers on both -X and +X plus rear center!
    # Wide sweeping wing flare on +X beneath pointing arm matches hexbloom.jpg's striking dark silhouette!
    cape_specs = [
        # Upper wing-tier blades (high flare, angled outward like moth/dahlia wings!)
        ("cape_0", (-0.045, 0.022, 0.660), (-0.180, 0.074, 0.568), (-0.295, 0.114, 0.455), 0.074, (-0.35, 0.88, 0.30)),
        ("cape_1", (-0.005, 0.022, 0.660), ( 0.155, 0.074, 0.568), ( 0.285, 0.112, 0.460), 0.076, ( 0.35, 0.88, 0.30)),
        # Mid wing-tier blades (sweeping broader & lower!)
        ("cape_2", (-0.045, 0.025, 0.632), (-0.195, 0.095, 0.468), (-0.318, 0.145, 0.312), 0.082, (-0.30, 0.92, 0.22)),
        ("cape_3", (-0.005, 0.025, 0.632), ( 0.175, 0.095, 0.466), ( 0.312, 0.145, 0.310), 0.084, ( 0.30, 0.92, 0.22)),
        # Lower long dramatic outer cape plumes!
        ("cape_4", (-0.040, 0.028, 0.602), (-0.175, 0.112, 0.386), (-0.282, 0.168, 0.208), 0.084, (-0.22, 0.95, 0.15)),
        ("cape_5", (-0.008, 0.028, 0.602), ( 0.158, 0.112, 0.384), ( 0.278, 0.168, 0.205), 0.086, ( 0.22, 0.95, 0.15)),
        # Deep inner rear cape blades framing the legs & creating lush back silhouette!
        ("cape_6", (-0.035, 0.030, 0.598), (-0.098, 0.125, 0.395), (-0.155, 0.178, 0.218), 0.078, (-0.12, 0.98, 0.12)),
        ("cape_7", (-0.010, 0.030, 0.598), ( 0.078, 0.125, 0.395), ( 0.142, 0.178, 0.215), 0.078, ( 0.12, 0.98, 0.12)),
        # Central rear spine plume (longest dark tail tip visible between legs!)
        ("cape_8", (-0.022, 0.032, 0.625), (-0.022, 0.132, 0.390), (-0.022, 0.188, 0.188), 0.082, ( 0.00, 0.99, 0.10)),
    ]
    for cname, p0, p1, p2, w_mid, onrm in cape_specs:
        add_shell(cname, "dark_petal", make_petal_blade(
            [p0, p1, p2],
            widths=[0.040, w_mid, 0.004],
            thicknesses=[0.014, 0.012, 0.003],
            out_normal=Vector(onrm),
            camber=0.05,
        ))

    # =========================================================================
    # 6. FLARED 5-PETAL WAIST TUNIC SKIRT (Bark-Front + Dark-Magenta Petals!)
    # =========================================================================
    skirt_specs = [
        # Pale weathered bark-leaf front-left overlap petal (iconic detail in hexbloom.jpg!)
        ("skirt_0", (-0.040, -0.016, 0.525), (-0.098, -0.068, 0.450), (-0.138, -0.095, 0.375), 0.046, (-0.52, -0.82, 0.22), "bark_petal"),
        # Front-center dark magenta-tipped loin petal
        ("skirt_1", (-0.018, -0.018, 0.525), (-0.015, -0.064, 0.428), (-0.020, -0.078, 0.328), 0.046, ( 0.02, -0.96, 0.20), "dark_petal"),
        # Front-right pale-edged dark petal
        ("skirt_2", ( 0.006, -0.012, 0.525), ( 0.056, -0.052, 0.442), ( 0.088, -0.066, 0.362), 0.044, ( 0.58, -0.78, 0.22), "bark_petal"),
        # Side-left & side-right dark waist petals bridging to rear cape!
        ("skirt_3", (-0.048,  0.005, 0.522), (-0.118,  0.005, 0.448), (-0.155,  0.008, 0.372), 0.048, (-0.95, -0.15, 0.25), "dark_petal"),
        ("skirt_4", ( 0.012,  0.005, 0.522), ( 0.082,  0.008, 0.445), ( 0.118,  0.014, 0.368), 0.048, ( 0.95, -0.10, 0.25), "dark_petal"),
    ]
    for sname, p0, p1, p2, w_mid, onrm, role in skirt_specs:
        add_shell(sname, role, make_petal_blade(
            [p0, p1, p2],
            widths=[0.028, w_mid, 0.004],
            thicknesses=[0.011, 0.010, 0.003],
            out_normal=Vector(onrm),
            camber=0.08,
        ))

    # =========================================================================
    # 7. DRAMATIC POINTING LEFT ARM (+X SIDE!) & BOLD HEX-CASTING CLAWED HAND
    # =========================================================================
    arm_l_pts = [
        ( 0.022, -0.006, 0.648),  # shoulder root deeply inside torso
        ( 0.110, -0.020, 0.658),  # slender upper arm
        ( 0.180, -0.028, 0.678),  # knobby bony elbow
        ( 0.248, -0.046, 0.710),  # forearm rising toward hex-point
        ( 0.302, -0.058, 0.734),  # chunky gnarled wrist / palm knuckle
    ]
    arm_l_rads = [(0.025, 0.023), (0.019, 0.018), (0.024, 0.022), (0.019, 0.018), (0.029, 0.025)]
    add_shell("arm_l", "bark_bone", build_frame_tube(
        arm_l_pts, arm_l_rads, n_seg=5, ref_up=Vector((0.0, 0.0, 1.0)), smooth=False
    ))

    # Extended iconic pointing index finger with BOLD long sharp magenta tip reaching X = +0.445!
    idx_pts = [
        ( 0.282, -0.054, 0.730),  # deeply overlaps wrist/palm!
        ( 0.338, -0.062, 0.748),  # chunky bony index knuckle
        ( 0.392, -0.068, 0.764),  # bold magenta claw taper start
        ( 0.445, -0.072, 0.776),  # razor-sharp magenta hex-pointing tip!
    ]
    idx_rads = [(0.026, 0.024), (0.021, 0.019), (0.016, 0.014), (0.003, 0.003)]
    add_shell("hand_l_index", "claw_point", build_frame_tube(
        idx_pts, idx_rads, n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # 3 bold curled hanging bony fingers under the pointing left hand (thumb, middle, ring) with magenta claw tips!
    curled_claws = [
        ("hand_l_thumb", [(0.288, -0.058, 0.722), (0.296, -0.078, 0.676), (0.312, -0.084, 0.626)]),
        ("hand_l_mid",   [(0.312, -0.060, 0.728), (0.358, -0.068, 0.680), (0.328, -0.072, 0.618)]),
        ("hand_l_ring",  [(0.310, -0.044, 0.726), (0.366, -0.046, 0.692), (0.348, -0.048, 0.638)]),
    ]
    for cl_name, cl_pts in curled_claws:
        add_shell(cl_name, "claw_finger", build_frame_tube(
            cl_pts, [(0.018, 0.016), (0.014, 0.013), (0.003, 0.003)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 8. ANGULAR BENT RIGHT ARM (-X SIDE!) & 3 SPLAYED WITCH CLAWS
    # =========================================================================
    arm_r_pts = [
        (-0.075, -0.006, 0.644),  # shoulder root deeply inside torso
        (-0.155, -0.016, 0.596),  # slender upper arm descending
        (-0.222, -0.025, 0.556),  # sharp angular bony elbow
        (-0.278, -0.048, 0.492),  # bent forearm descending outward
        (-0.324, -0.066, 0.432),  # gnarled bony wrist/palm
    ]
    arm_r_rads = [(0.024, 0.022), (0.018, 0.017), (0.024, 0.022), (0.018, 0.017), (0.026, 0.022)]
    add_shell("arm_r", "bark_bone", build_frame_tube(
        arm_r_pts, arm_r_rads, n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # 3 splayed crooked witch-claws radiating downward/outward from right palm (`X` down to `-0.415`!)
    right_claws = [
        ("hand_r_claw_0", [(-0.316, -0.062, 0.438), (-0.376, -0.078, 0.400), (-0.415, -0.088, 0.348)]),  # outer splayed finger
        ("hand_r_claw_1", [(-0.322, -0.066, 0.432), (-0.358, -0.084, 0.372), (-0.372, -0.092, 0.312)]),  # middle claw
        ("hand_r_claw_2", [(-0.316, -0.056, 0.428), (-0.314, -0.074, 0.370), (-0.306, -0.080, 0.320)]),  # inner thumb claw
    ]
    for cl_name, cl_pts in right_claws:
        add_shell(cl_name, "claw_finger", build_frame_tube(
            cl_pts, [(0.017, 0.015), (0.013, 0.012), (0.003, 0.003)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))

    # =========================================================================
    # 9. WIDE-STANCE FACETED BARK-BONE LEGS & BOLD 3-PETAL LEAF FEET (Z=0.0!)
    # =========================================================================
    # Right leg (-X, slight dynamic stride forward toward -Y)
    leg_r_pts = [
        (-0.048,  0.002, 0.478),  # hip root deeply inside pelvis
        (-0.095, -0.025, 0.375),  # slender thigh
        (-0.145, -0.052, 0.280),  # knobby angular knee!
        (-0.188, -0.042, 0.158),  # slender lower shin
        (-0.222, -0.036, 0.036),  # ankle firmly intersecting foot petals!
    ]
    leg_rads = [(0.028, 0.026), (0.022, 0.021), (0.030, 0.028), (0.021, 0.020), (0.026, 0.024)]
    add_shell("leg_r", "bark_bone", build_frame_tube(
        leg_r_pts, leg_rads, n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Left leg (+X, slightly back toward +Y for authentic hexbloom.jpg contrapposto stance!)
    leg_l_pts = [
        ( 0.008,  0.006, 0.478),  # hip root deeply inside pelvis
        ( 0.058, -0.006, 0.375),  # slender thigh
        ( 0.105, -0.022, 0.282),  # knobby angular knee!
        ( 0.142,  0.002, 0.158),  # slender lower shin
        ( 0.172,  0.022, 0.036),  # ankle firmly intersecting foot petals!
    ]
    add_shell("leg_l", "bark_bone", build_frame_tube(
        leg_l_pts, leg_rads, n_seg=5, ref_up=Vector((0.0, 1.0, 0.0)), smooth=False
    ))

    # Bold 3-Petaled Splayed Dark-Leaf Feet resting flat on Z = 0.000!
    foot_configs = [
        ("r", Vector((-0.222, -0.036, 0.040)), [-150.0, -96.0, -38.0]),  # viewer's left foot splayed forward-outward
        ("l", Vector(( 0.172,  0.022, 0.040)), [-132.0, -76.0, -22.0]),  # viewer's right foot splayed forward-outward
    ]
    for fside, ankle, toe_angles in foot_configs:
        for ti, deg in enumerate(toe_angles):
            rad = math.radians(deg)
            d = Vector((math.cos(rad), math.sin(rad), 0.0))
            length = 0.146 if ti == 1 else 0.122
            p0 = Vector((ankle.x - d.x * 0.016, ankle.y - d.y * 0.016, 0.052))  # rooted deeply inside ankle!
            p1 = Vector((ankle.x + d.x * (length * 0.50), ankle.y + d.y * (length * 0.50), 0.032))
            p2 = Vector((ankle.x + d.x * length, ankle.y + d.y * length, 0.008))
            role = "foot_center_petal" if ti == 1 else "dark_petal"
            add_shell(f"foot_{fside}_{ti}", role, make_petal_blade(
                [p0, p1, p2],
                widths=[0.030, 0.048 if ti == 1 else 0.042, 0.004],
                thicknesses=[0.044, 0.028, 0.007],
                out_normal=Vector((0.0, 0.0, 1.0)),
                flat_z_sole=0.0,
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

    # Row 1: Huge Hero Focal Tiles — Glowing Magenta Eye, Shadow Head Core, Bark Torso & Crown Stem (V = 0.720..0.988, 274px tall!)
    layout["eye_orb"]   = (0.012, 0.720, 0.350, 0.988)
    layout["torso"]     = (0.366, 0.720, 0.650, 0.988)
    layout["head_core"] = (0.666, 0.720, 0.820, 0.988)
    layout["top_stem"]  = (0.836, 0.720, 0.988, 0.988)

    # Row 2: 9 Drooping Black-Petal Hood Blades (V = 0.548..0.704, 160px tall!)
    place_row([f"hood_petal_{i}" for i in range(9)], 0.548, 0.704, gap_u=0.0155)

    # Row 3: 9 Sweeping Tiered Cape Blades (V = 0.376..0.532, 160px tall!)
    place_row([f"cape_{i}" for i in range(9)], 0.376, 0.532, gap_u=0.0155)

    # Row 4: 5 Skirt Petals, 2 Shoulder Collars & Both Bark-Bone Arms (9 tiles, V = 0.236..0.360, 127px tall!)
    place_row(
        [f"skirt_{i}" for i in range(5)] + ["collar_r", "collar_l", "arm_r", "arm_l"],
        0.236, 0.360, gap_u=0.0155
    )

    # Row 5: Both Legs & 6 Grounded Leaf-Foot Petals (8 tiles, V = 0.118..0.220, 104px tall!)
    place_row(
        ["leg_r", "leg_l", "foot_r_0", "foot_r_1", "foot_r_2", "foot_l_0", "foot_l_1", "foot_l_2"],
        0.118, 0.220, gap_u=0.016
    )

    # Row 6: All 7 Pointing & Splayed Magenta-Tipped Claws (7 tiles, V = 0.012..0.102, 92px tall!)
    place_row(
        ["hand_l_index", "hand_l_thumb", "hand_l_mid", "hand_l_ring",
         "hand_r_claw_0", "hand_r_claw_1", "hand_r_claw_2"],
        0.012, 0.102, gap_u=0.016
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
    Paint 4x1024x1024 Gothic-Botanical PBR textures matching hexbloom.jpg:
    - Deep charcoal-plum fibrous petals with dry golden-ochre crack veins & retro pixelated/dithered
      vibrant magenta-pink tips
    - Desiccated weathered pale bark-bone torso, stem, and gnarled limbs with bruised rose-brown crevices
    - Intense glowing neon-magenta cyclops eye with razor-sharp black vertical slit pupil & dark calyx lid
    - Satin-glowing hot-magenta pointing hex-finger & witch claw tips!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.18, 0.13, 0.15), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.72, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    PETAL_DARK    = np.array([0.115, 0.085, 0.098], dtype=np.float32)  # Deep velvet charcoal-plum petal
    PETAL_MID     = np.array([0.235, 0.175, 0.192], dtype=np.float32)  # Weathered dusty plum-brown highlight
    VEIN_OCHRE    = np.array([0.560, 0.385, 0.235], dtype=np.float32)  # Dry golden-ochre cracked leaf vein!
    PINK_DEEP     = np.array([0.620, 0.085, 0.345], dtype=np.float32)  # Deep berry-magenta petal border
    PINK_BRIGHT   = np.array([0.940, 0.165, 0.540], dtype=np.float32)  # Vibrant hot-magenta petal & claw tip!
    PINK_GLOW     = np.array([1.000, 0.220, 0.640], dtype=np.float32)  # Glowing neon-magenta cyclops eye!
    EYE_PUPIL     = np.array([0.030, 0.010, 0.025], dtype=np.float32)  # Razor-sharp black vertical slit pupil
    BARK_LIGHT    = np.array([0.745, 0.665, 0.555], dtype=np.float32)  # Pale weathered driftwood-bone highlight
    BARK_MID      = np.array([0.525, 0.435, 0.355], dtype=np.float32)  # Aged woody bark midtone
    BARK_DARK     = np.array([0.265, 0.170, 0.175], dtype=np.float32)  # Bruised rose-brown bark crack & joint shadow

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

        seed = 4700 + idx * 43
        wrap = role in ("hex_eye", "shadow_core", "bark_bone")
        soft_n = fbm_2d(U, V, 6.0, 8.0, 3, seed + 5, wrap_u=wrap)
        grain_n = fbm_2d(U, V, 26.0, 7.0, 3, seed + 19, wrap_u=wrap)  # longitudinal bark/petal fiber striations!
        fine_n = fbm_2d(U, V, 28.0, 28.0, 2, seed + 31, wrap_u=wrap)

        # Quantized pixelated dither noise (captures hexbloom.jpg's signature retro-pixel petal tip bleed!)
        q_u = np.floor(U * 18.0) / 18.0
        q_v = np.floor(V * 24.0) / 24.0
        pix_n = value_noise_2d(q_u, q_v, 18.0, 24.0, seed + 71, wrap_u=False)

        # Shared weathered bark-bone texture
        t_bark = np.clip(0.18 + 0.44 * soft_n + 0.38 * grain_n, 0.0, 1.0)
        bark_col = BARK_DARK * (1.0 - smoothstep(0.0, 0.52, t_bark)[..., None]) + BARK_MID * smoothstep(0.0, 0.52, t_bark)[..., None]
        bark_col = bark_col * (1.0 - smoothstep(0.42, 0.92, t_bark)[..., None]) + BARK_LIGHT * smoothstep(0.42, 0.92, t_bark)[..., None]
        crack_m = 1.0 - smoothstep(0.012, 0.046, np.abs(grain_n - 0.48))
        bark_col = bark_col * (1.0 - 0.58 * crack_m[..., None]) + BARK_DARK * (0.58 * crack_m[..., None])

        # Normalized length along loft (0.0 at root/bottom cap -> 1.0 at tip/top cap!)
        tip_t = np.clip((V - 0.14) / 0.72, 0.0, 1.0)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.72, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "hex_eye":
            # U = 0.50 is dead-center front (-Y), V in [0.14..0.86] is vertical eye height!
            ex = (U - 0.50) / 0.22  # -1..+1 across almond eye width
            ez = (V - 0.50) / 0.34  # -1..+1 across almond eye height
            # Sharp pointed gothic almond aperture boundary!
            almond_h = np.maximum(0.01, 0.94 * (1.0 - np.clip(ex, -1.0, 1.0) ** 2))
            in_eye = (1.0 - smoothstep(0.90, 1.03, np.abs(ex))) * (1.0 - smoothstep(almond_h - 0.08, almond_h + 0.06, np.abs(ez)))
            lid_rim = (1.0 - smoothstep(0.94, 1.16, np.abs(ex))) * (1.0 - smoothstep(almond_h + 0.02, almond_h + 0.26, np.abs(ez))) * (1.0 - in_eye)

            # Razor-sharp vertical cat-like black slit pupil (glancing slightly toward pointing +X hand!)
            p_x = (ex - 0.08) / 0.15
            p_z = ez / 0.78
            d_pupil = np.sqrt(p_x * p_x + p_z * p_z)
            pupil_m = in_eye * (1.0 - smoothstep(0.76, 1.02, d_pupil))

            # Rich saturated deep-magenta -> intense hot-magenta iris glow (stays vivid pink, never washed white!)
            radial_glow = 1.0 - np.clip(np.sqrt((ex * 0.80) ** 2 + (ez * 0.95) ** 2), 0.0, 1.0)
            iris_col = PINK_DEEP * (1.0 - radial_glow[..., None]) + PINK_GLOW * radial_glow[..., None]

            col = PETAL_DARK * (0.75 + 0.22 * soft_n[..., None])
            col = col * (1.0 - 0.55 * lid_rim[..., None]) + (PINK_DEEP * 0.55) * (0.55 * lid_rim[..., None])
            col = col * (1.0 - in_eye[..., None]) + iris_col * in_eye[..., None]
            col = col * (1.0 - 0.98 * pupil_m[..., None]) + EYE_PUPIL * (0.98 * pupil_m[..., None])

            glow_m = in_eye * (1.0 - 0.96 * pupil_m)
            tile_col = col
            tile_em = iris_col * (glow_m[..., None] * 1.25)
            tile_ao = np.clip(0.50 + 0.50 * in_eye - 0.25 * lid_rim, 0.22, 1.0)
            tile_rough = np.clip(0.72 * (1.0 - in_eye) + 0.14 * in_eye, 0.12, 0.84)
            tile_h = np.clip(0.45 + 0.26 * in_eye - 0.18 * lid_rim, 0.0, 1.0)

        elif role == "shadow_core":
            # Deep dark velvet calyx core behind the hood petals with subtle plum-magenta inner veins
            t_s = np.clip(0.22 + 0.45 * soft_n + 0.25 * grain_n, 0.0, 1.0)
            col = PETAL_DARK * (1.0 - 0.35 * t_s[..., None]) + PETAL_MID * (0.35 * t_s[..., None])
            front_m = np.exp(-((U - 0.50) / 0.16) ** 2)
            col = col * (1.0 - 0.22 * front_m[..., None]) + PINK_DEEP * (0.22 * front_m[..., None])
            tile_col = col
            tile_ao = np.clip(0.38 + 0.40 * soft_n, 0.20, 0.88)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - soft_n), 0.62, 0.94)
            tile_h = np.clip(0.42 + 0.22 * grain_n, 0.0, 1.0)

        elif role in ("dark_petal", "foot_center_petal"):
            # Deep charcoal-plum ribbed botanical petals with golden-ochre dry cracks & crisp pixelated deep-pink tips!
            rib = 0.5 + 0.5 * np.cos(U * 4.0 * math.pi)
            t_p = np.clip(0.14 + 0.42 * grain_n + 0.24 * soft_n + 0.14 * rib, 0.0, 1.0)
            col = PETAL_DARK * (1.0 - t_p[..., None]) + PETAL_MID * t_p[..., None]

            # Dry golden-ochre cracked leaf veins running down the midrib (signature detail in hexbloom.jpg!)
            mid_crack = np.exp(-((np.abs(U - 0.38) / 0.09) ** 2)) * (1.0 - smoothstep(0.012, 0.058, np.abs(grain_n - 0.50)))
            mid_crack *= smoothstep(0.16, 0.32, tip_t) * (1.0 - smoothstep(0.74, 0.86, tip_t))
            col = col * (1.0 - 0.78 * mid_crack[..., None]) + VEIN_OCHRE * (0.78 * mid_crack[..., None])

            # On center foot petal, add pale bark-bone dorsal tendon running from ankle onto middle toe!
            if role == "foot_center_petal":
                tendon = np.exp(-((U - 0.38) / 0.18) ** 2) * (1.0 - smoothstep(0.38, 0.68, tip_t))
                col = col * (1.0 - 0.82 * tendon[..., None]) + bark_col * (0.82 * tendon[..., None])

            # Tight retro pixelated/dithered deep-pink/magenta petal tip (~22-26% of tip, matching hexbloom.jpg!)
            base_cut = 0.73 if name.startswith("cape_") else 0.70
            tip_thresh = base_cut + 0.16 * pix_n
            pink_deep_m = smoothstep(tip_thresh - 0.05, tip_thresh + 0.04, tip_t)
            pink_bright_m = smoothstep(tip_thresh + 0.06, tip_thresh + 0.16, tip_t)
            col = col * (1.0 - pink_deep_m[..., None]) + PINK_DEEP * pink_deep_m[..., None]
            col = col * (1.0 - pink_bright_m[..., None]) + (PINK_BRIGHT * 0.86) * pink_bright_m[..., None]

            # Subtle deep-pink botanical sheen only on extreme pointed tips
            tip_em = pink_bright_m * smoothstep(0.84, 0.98, tip_t)
            tile_col = col
            tile_em = PINK_DEEP * (tip_em[..., None] * 0.08)
            tile_ao = np.clip(0.44 + 0.44 * soft_n + 0.14 * tip_t - 0.18 * (1.0 - rib), 0.22, 1.0)
            tile_rough = np.clip(0.78 - 0.22 * pink_bright_m + 0.10 * (1.0 - grain_n), 0.42, 0.92)
            tile_metal = np.clip(0.05 * pink_bright_m, 0.0, 0.08)
            tile_h = np.clip(0.42 + 0.26 * grain_n + 0.16 * rib - 0.26 * mid_crack, 0.0, 1.0)

        elif role == "bark_petal":
            # Pale desiccated bark-leaf waist petal with dark bruised roots & dusty magenta-plum tip!
            col = bark_col.copy()
            tip_thresh = 0.70 + 0.18 * pix_n
            dark_edge = smoothstep(tip_thresh - 0.12, tip_thresh + 0.02, tip_t)
            pink_tip = smoothstep(tip_thresh + 0.04, tip_thresh + 0.16, tip_t)
            col = col * (1.0 - 0.72 * dark_edge[..., None]) + PETAL_DARK * (0.72 * dark_edge[..., None])
            col = col * (1.0 - 0.80 * pink_tip[..., None]) + PINK_DEEP * (0.80 * pink_tip[..., None])
            tile_col = col
            tile_ao = np.clip(0.54 + 0.38 * soft_n - 0.20 * crack_m, 0.26, 1.0)
            tile_rough = np.clip(0.74 - 0.16 * pink_tip + 0.12 * (1.0 - soft_n), 0.46, 0.90)
            tile_h = np.clip(0.46 + 0.24 * grain_n - 0.26 * crack_m, 0.0, 1.0)

        elif role == "bark_bone":
            # Desiccated pale bark-bone torso, stem, arms, and legs with dark woody creases & bruised joints!
            col = bark_col.copy()
            # Subtle rose-plum bruise accents near joints (ends and mid-segment knuckles)
            joint_m = np.exp(-((tip_t - 0.50) / 0.10) ** 2) * 0.45 + smoothstep(0.84, 0.98, tip_t) * 0.35
            col = col * (1.0 - 0.42 * joint_m[..., None]) + BARK_DARK * (0.42 * joint_m[..., None])
            # On torso, accentuate chest hollow & waist shadow
            if name == "torso":
                sternum = np.exp(-((U - 0.50) / 0.09) ** 2) * smoothstep(0.45, 0.72, tip_t)
                col = np.clip(col + 0.10 * sternum[..., None], 0.0, 1.0)
            tile_col = col
            tile_ao = np.clip(0.54 + 0.38 * soft_n - 0.26 * crack_m, 0.24, 1.0)
            tile_rough = np.clip(0.72 + 0.16 * (1.0 - soft_n), 0.52, 0.90)
            tile_h = np.clip(0.48 + 0.24 * grain_n - 0.32 * crack_m, 0.0, 1.0)

        elif role in ("claw_point", "claw_finger"):
            # Bony skeletal fingers transitioning cleanly into vibrant satin-magenta hex-casting claw tips!
            col = bark_col.copy()
            # Pointing index finger has a LONG dramatic magenta hex-tip (starts at tip_t ~ 0.46!); other claws at ~ 0.58!
            start_t = 0.44 if role == "claw_point" else 0.56
            band_t = start_t + 0.08 * pix_n
            m_deep = smoothstep(band_t - 0.06, band_t + 0.04, tip_t)
            m_bright = smoothstep(band_t + 0.06, band_t + 0.18, tip_t)
            col = col * (1.0 - m_deep[..., None]) + PINK_DEEP * m_deep[..., None]
            col = col * (1.0 - m_bright[..., None]) + PINK_BRIGHT * m_bright[..., None]

            em_strength = 0.42 if role == "claw_point" else 0.22
            tile_col = col
            tile_em = PINK_GLOW * (m_bright[..., None] * em_strength)
            tile_ao = np.clip(0.56 + 0.36 * soft_n + 0.15 * m_bright - 0.20 * crack_m, 0.26, 1.0)
            tile_rough = np.clip(0.70 * (1.0 - m_bright) + 0.26 * m_bright, 0.22, 0.86)
            tile_metal = np.clip(0.10 * m_bright, 0.0, 0.14)
            tile_h = np.clip(0.48 + 0.20 * grain_n - 0.22 * crack_m, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Hexbloom")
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
    bsdf.inputs["Emission Strength"].default_value = 2.2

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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, 0.52), 220.0, 1.8, (1.00, 0.98, 0.95))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, 0.46), 115.0, 2.4, (0.93, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, 0.56), 155.0, 1.6, (0.98, 0.96, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="hexbloom_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.65, -1.78, 0.72)),
            ("front",      (0.00, -1.94, 0.52)),
            ("side_back",  (1.15,  1.56, 0.68)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 2,938t from loop.glb, RIGHT: New Sculpt)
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
        s_shelf = MAX_M  # true shelf scale (max_m = 0.575)
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.34, 0.0, 0.78)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (0.34, 0.0, 0.78)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.76))
        shelf = bpy.context.active_object
        shelf.scale = (2.4, 0.70, 0.04)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.34, 1.18))
        backwall = bpy.context.active_object
        backwall.scale = (2.4, 0.04, 0.96)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.52))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.4, 0.70, 0.04)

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
        cam.location = (0.0, -1.42, 1.05)
        cam.rotation_euler = (Vector((0.0, 0.0, 1.06)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (hexbloom.jpg)", ref_img),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Turned Rear/Side 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=1.05m, 75° vFOV, 0.575m)", bopis_img),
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
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Shelf (max_m=0.575)",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(178, 38, 108))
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
        "material_names": ["M_Hexbloom"],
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
