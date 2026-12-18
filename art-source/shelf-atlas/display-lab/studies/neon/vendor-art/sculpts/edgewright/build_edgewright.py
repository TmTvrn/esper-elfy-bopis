#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Edgewright (`edgewright`)
Gallery Source #451 · Home: `heroes` (`scenery/loop.glb`, max_m: 0.551, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,120 tris vs 1,894 raw -> ~41% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 36 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Razor-beaked midnight-steel assassin helm (`helm_main`, `neck`) with glowing crimson-magenta
    visor eye slit, swept dorsal fin (`helm_fin_top`), twin silver-ivory wing crests (`helm_wing_r/l`),
    and twin lower cheek spurs (`helm_spur_r/l`)
  - Wasp-waisted layered ribbed indigo-steel torso (`torso`) with silver gorget V-chevron and
    flared angular winged pauldrons (`pauldron_r/l`)
  - Cinched pleated crimson waist sash (`sash_belt`, `sash_knot`) streaming into three dynamic
    billowing tattered crimson cloth tails (`sash_tail_0..2`)
  - Right arm (`upper_arm_r`, `forearm_r`, `hand_r`) hanging poised with a curved ivory-silver
    forearm blade (`blade_r`) and signature ivory wrist collar ring (`ring_r`)
  - Left arm (`upper_arm_l`, `forearm_l`, `hand_l`) folded across the waist with ivory wrist ring
    (`ring_l`) and massive double-tiered sweeping silver-ivory gauntlet scythe-blade (`blade_l_main`,
    `blade_l_upper`)
  - Swept armored hip tassets (`tasset_r/l`), faceted legs (`thigh_r/l`, `shin_r/l`), razor upturned
    ivory-silver knee fins (`knee_r/l`), and needle-point clawed sabaton blade-feet (`foot_r/l`,
    right blade-tip resting cleanly on Z = 0.000)
- Verified 6px UV gutter dilation (>= 15px inter-island spacing, 0 UV overlaps)
- Canonical -Y facing (+Z glTF), Z_min == 0.0, max_extent == 1.0
- Validates with check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12)
- Renders 2x5 Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/edgewright"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/edgewright.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "edgewright"
DISPLAY_NAME = "Edgewright"
GALLERY_NUM = 451
CATEGORY = "Heroes"
SHELF_MAX_M = 0.551
ORIGINAL_RAW_TRIS = 1894
ORIGINAL_DIMS_BLENDER = [0.7590, 0.4874, 1.0000]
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


def transform_geom(geom, mat: Matrix):
    verts, faces, face_uvs, face_smooth = geom
    nverts = []
    for p in verts:
        q = mat @ Vector(p)
        nverts.append((float(q.x), float(q.y), float(q.z)))
    return nverts, faces, face_uvs, face_smooth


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


def make_oriented_torus(center: Vector, axis: Vector, maj_r: float, min_r: float, min_ax: float,
                        n_maj: int = 6, n_min: int = 4, smooth: bool = False):
    """Watertight faceted metallic collar torus ring centered at `center` with hole along `axis`."""
    ax = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    b0 = (ref - ax * ref.dot(ax)).normalized()
    b1 = ax.cross(b0).normalized()

    verts = []
    for i in range(n_maj):
        th = 2.0 * math.pi * i / n_maj
        ct, st = math.cos(th), math.sin(th)
        rad_dir = b0 * ct + b1 * st
        c_pt = center + rad_dir * maj_r
        for j in range(n_min):
            ph = 2.0 * math.pi * j / n_min + math.pi * 0.25
            cp, sp = math.cos(ph), math.sin(ph)
            p = c_pt + rad_dir * (min_r * cp) + ax * (min_ax * sp)
            verts.append((float(p.x), float(p.y), float(p.z)))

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


def build_frame_tube(spine_pts: list, radii_xy: list, n_seg: int = 4, ref_up: Vector = Vector((0.0, 1.0, 0.0)),
                     seam_angle: float = 0.0, smooth: bool = False, smooth_caps: bool = False):
    """Watertight closed faceted blade/limb loft along a 3D centerline using parallel-transport frames."""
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


def make_beak_helm_local():
    """
    Aerodynamic razor-beaked steel assassin helm in local space:
    Points forward along -Y, swept back along +Y!
    Seam at +Y so U=0.50 is dead-center front (-Y) where the glowing crimson eye-slit sits!
    """
    # (z, y_shift, rx, ry_front, ry_back, v_val)
    specs = [
        (-0.042, -0.014, 0.026, 0.056, 0.044, 0.00),  # sharp silver chin/jaw base
        (-0.012, -0.024, 0.046, 0.098, 0.072, 0.28),  # recessed crimson visor band!
        (0.016,  -0.048, 0.068, 0.168, 0.105, 0.56),  # long narrow predatory hawk-beak brow!
        (0.052,  +0.010, 0.046, 0.102, 0.096, 0.84),  # sleek swept faceted steel crown
        (0.074,  +0.046, 0.016, 0.045, 0.058, 1.00),  # sharp dorsal ridge spine
    ]
    rings, v_vals = [], []
    n_seg = 6
    for z, yc, rx, ry_f, ry_b, vv in specs:
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            ry = ry_f if sa < 0.0 else ry_b
            ring.append((rx * ca, yc + ry * sa, z))
        rings.append(ring)
        v_vals.append(vv)
    return make_closed_loft(rings, smooth=False, smooth_caps=False, v_vals=v_vals)


# ---------------------------------------------------------------------------
# Edgewright 3D Sculpt Assembly (36 Watertight Manifold Shells)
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
    # 1. SLEEK WASP-WAISTED RIBBED STEEL TORSO, NECK & WINGED PAULDRONS
    # =========================================================================
    # Seam at +Y (U=0.50 is dead-center front -Y)!
    torso_spec = [
        # (z, y_off, rx, ry, v_val)
        (0.470,  0.012, 0.048, 0.044, 0.00),  # narrow armored pelvis base
        (0.540,  0.006, 0.056, 0.050, 0.22),  # tapered waist tucked inside crimson sash
        (0.605,  0.000, 0.052, 0.046, 0.42),  # sleek wasp-waist rib constriction
        (0.680, -0.006, 0.086, 0.066, 0.68),  # flared armored rib-chest
        (0.750, -0.008, 0.112, 0.072, 0.88),  # broad heroic shoulders & silver gorget collar
        (0.790, -0.005, 0.050, 0.046, 1.00),  # collar base meeting armored neck
    ]
    t_rings, t_vs = [], []
    for z, yc, rx, ry, vv in torso_spec:
        ring = []
        for s in range(6):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 6
            ring.append((rx * math.cos(ang), yc + ry * math.sin(ang), z))
        t_rings.append(ring)
        t_vs.append(vv)
    add_shell("torso", "steel_torso", make_closed_loft(t_rings, smooth=False, v_vals=t_vs))

    # Sleek armored neck reaching cleanly up into helm_main
    add_shell("neck", "steel_armor", build_frame_tube(
        [(0.0, -0.005, 0.772), (0.0, -0.014, 0.822), (0.006, -0.022, 0.870)],
        [(0.036, 0.036), (0.028, 0.030), (0.032, 0.032)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # Twin flared razor-edged angular navy-steel pauldrons!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        p_pts = [
            (sgn * 0.062, -0.006, 0.772),   # anchored solidly into upper torso shoulder
            (sgn * 0.140, -0.008, 0.756),   # broad angular pauldron crown
            (sgn * 0.232, +0.006, 0.704),   # sharp sweeping outer wing-tip!
        ]
        add_shell(f"pauldron_{side}", "steel_armor", build_frame_tube(
            p_pts, [(0.048, 0.026), (0.060, 0.030), (0.010, 0.007)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
        ))

    # =========================================================================
    # 2. RAZOR-BEAKED ASSASSIN HELM, GLOWING CRIMSON EYE & SWEPT CRESTS
    # =========================================================================
    # Heroic +28 deg Z turn (nose toward -Y/+X, crests sweeping gracefully back to +Y/-X like edgewright.jpg!)
    m_helm = (
        Matrix.Translation((0.006, -0.026, 0.880))
        @ Matrix.Rotation(math.radians(+28.0), 4, "Z")
        @ Matrix.Rotation(math.radians(12.0), 4, "X")
    )
    add_shell("helm_main", "assassin_helm", transform_geom(make_beak_helm_local(), m_helm))

    # Sleek horizontally-swept curved navy-steel dorsal shark-fin crest arching smoothly back!
    fin_local = build_frame_tube(
        [(0.0, -0.070, 0.028), (0.0, +0.020, 0.074), (0.0, +0.125, 0.104), (0.0, +0.228, 0.098)],
        [(0.010, 0.026), (0.012, 0.036), (0.009, 0.026), (0.004, 0.006)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
    )
    add_shell("helm_fin_top", "steel_armor", transform_geom(fin_local, m_helm))

    # Twin razor-sharp swept-back IVORY-SILVER temple wing-blades (arcing back-horizontally like falcon feathers!)
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        wing_local = build_frame_tube(
            [(sgn * 0.036, 0.002, 0.022), (sgn * 0.068, 0.125, 0.054), (sgn * 0.088, 0.258, 0.082)],
            [(0.010, 0.022), (0.008, 0.024), (0.004, 0.006)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
        )
        add_shell(f"helm_wing_{side}", "ivory_blade", transform_geom(wing_local, m_helm))

        # Lower curved silver-steel rear cheek spurs sweeping back-down behind jaw!
        spur_local = build_frame_tube(
            [(sgn * 0.032, 0.018, -0.004), (sgn * 0.062, 0.122, 0.012), (sgn * 0.078, 0.225, -0.010)],
            [(0.009, 0.018), (0.008, 0.018), (0.004, 0.005)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
        )
        add_shell(f"helm_spur_{side}", "ivory_blade", transform_geom(spur_local, m_helm))

    # =========================================================================
    # 3. CINCHED PLEATED CRIMSON WAIST SASH, FRONT KNOT & 3 BILLOWING TAILS
    # =========================================================================
    # Thick pleated crimson sash wrapping snugly around waist Z = 0.515..0.595!
    sash_rings = []
    for z_s, rx_s, ry_s in [(0.508, 0.078, 0.070), (0.552, 0.088, 0.078), (0.596, 0.074, 0.066)]:
        ring = []
        for s in range(8):
            a = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append((rx_s * math.cos(a), 0.004 + ry_s * math.sin(a), z_s))
        sash_rings.append(ring)
    add_shell("sash_belt", "crimson_sash", make_closed_loft(sash_rings, smooth=True))

    # Tied front sash knot centered slightly right (+X) on waist belt!
    knot_pts = [(0.008, -0.056, 0.548), (0.014, -0.082, 0.550)]
    add_shell("sash_knot", "crimson_sash", build_frame_tube(
        knot_pts, [(0.032, 0.028), (0.024, 0.022)], n_seg=6, ref_up=Vector((0.0, 0.0, 1.0)), smooth=True
    ))

    # 3 Dramatic Billowing Tattered Crimson Cloth Tails streaming down-right (+X, +Y, -Z)!
    tail_specs = [
        # Longest central dramatic crimson sash streamer sweeping down-right to Z = 0.16!
        ("sash_tail_0", [
            (0.015, -0.060, 0.542),
            (0.078, -0.032, 0.452),
            (0.148, +0.018, 0.348),
            (0.212, +0.065, 0.245),
            (0.238, +0.090, 0.155),
        ], [(0.028, 0.009), (0.052, 0.010), (0.060, 0.009), (0.038, 0.007), (0.008, 0.005)]),
        # Upper wind-swept secondary tattered ribbon flaring further out to +X!
        ("sash_tail_1", [
            (0.025, -0.048, 0.548),
            (0.110, -0.008, 0.480),
            (0.205, +0.045, 0.418),
            (0.295, +0.088, 0.368),
            (0.352, +0.112, 0.338),
        ], [(0.024, 0.008), (0.044, 0.009), (0.048, 0.008), (0.030, 0.006), (0.007, 0.005)]),
        # Lower inner crimson drape sweeping across front-right thigh & back!
        ("sash_tail_2", [
            (0.005, -0.054, 0.532),
            (0.042, -0.015, 0.435),
            (0.095, +0.040, 0.332),
            (0.140, +0.092, 0.248),
            (0.155, +0.125, 0.195),
        ], [(0.024, 0.008), (0.040, 0.009), (0.044, 0.008), (0.028, 0.006), (0.007, 0.005)]),
    ]
    for tname, tpts, trads in tail_specs:
        add_shell(tname, "crimson_sash", build_frame_tube(
            tpts, trads, n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
        ))

    # =========================================================================
    # 4. RIGHT ARM (VIEWER LEFT, -X) — POISED WITH CURVED IVORY FOREARM BLADE
    # =========================================================================
    sh_r = Vector((-0.112, -0.006, 0.742))
    el_r = Vector((-0.188, -0.002, 0.618))
    wr_r = Vector((-0.268, -0.036, 0.468))
    ha_r_mid = Vector((-0.278, -0.048, 0.415))
    ha_r_tip = Vector((-0.248, -0.068, 0.378))

    add_shell("upper_arm_r", "steel_armor", build_frame_tube(
        [sh_r, (sh_r + el_r) * 0.5 + Vector((-0.008, 0.0, 0.0)), el_r],
        [(0.028, 0.026), (0.026, 0.024), (0.022, 0.020)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("forearm_r", "steel_armor", build_frame_tube(
        [el_r + Vector((0.006, 0.0, 0.012)), (el_r + wr_r) * 0.5, wr_r],
        [(0.024, 0.022), (0.028, 0.024), (0.019, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Razor-curved IVORY-SILVER outer forearm blade (BROAD face rx visible in front/3-4 camera!)
    add_shell("blade_r", "ivory_blade", build_frame_tube(
        [
            el_r + Vector((-0.018, 0.002, 0.028)),
            (el_r + wr_r) * 0.5 + Vector((-0.036, -0.006, 0.005)),
            wr_r + Vector((-0.028, -0.010, -0.008)),
            wr_r + Vector((-0.026, -0.024, -0.112)),
        ],
        [(0.016, 0.008), (0.032, 0.010), (0.028, 0.009), (0.006, 0.004)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))
    # Signature IVORY-SILVER wrist collar ring (snug & intersecting blade_r/forearm_r so 1 assembly!)
    wr_r_ax = (wr_r - el_r).normalized()
    add_shell("ring_r", "ivory_ring", make_oriented_torus(
        center=wr_r + Vector((-0.004, -0.002, 0.014)), axis=wr_r_ax, maj_r=0.032, min_r=0.012, min_ax=0.012, n_maj=6, n_min=4
    ))
    # Menacing curled clawed steel hand
    add_shell("hand_r", "steel_claw", build_frame_tube(
        [wr_r + Vector((0.0, 0.0, 0.010)), ha_r_mid, ha_r_tip],
        [(0.018, 0.016), (0.022, 0.014), (0.012, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # =========================================================================
    # 5. LEFT ARM (VIEWER RIGHT, +X) — BENT ACROSS WAIST WITH MEGA SCYTHE-BLADE!
    # =========================================================================
    sh_l = Vector((+0.105, -0.004, 0.740))
    el_l = Vector((+0.215, -0.026, 0.678))
    wr_l = Vector((+0.125, -0.088, 0.618))
    ha_l_mid = Vector((+0.072, -0.098, 0.606))
    ha_l_tip = Vector((+0.040, -0.090, 0.578))

    add_shell("upper_arm_l", "steel_armor", build_frame_tube(
        [sh_l, (sh_l + el_l) * 0.5, el_l],
        [(0.027, 0.025), (0.024, 0.022), (0.022, 0.020)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    add_shell("forearm_l", "steel_armor", build_frame_tube(
        [el_l + Vector((0.010, 0.005, 0.006)), (el_l + wr_l) * 0.5, wr_l],
        [(0.024, 0.022), (0.026, 0.022), (0.019, 0.018)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))
    # Signature IVORY-SILVER left wrist collar ring!
    wr_l_ax = (wr_l - el_l).normalized()
    add_shell("ring_l", "ivory_ring", make_oriented_torus(
        center=wr_l + Vector((0.010, 0.006, 0.005)), axis=wr_l_ax, maj_r=0.032, min_r=0.012, min_ax=0.012, n_maj=6, n_min=4
    ))
    # Poised curled clawed steel hand near the front crimson waist sash
    add_shell("hand_l", "steel_claw", build_frame_tube(
        [wr_l + Vector((0.008, 0.004, 0.002)), ha_l_mid, ha_l_tip],
        [(0.018, 0.016), (0.022, 0.014), (0.012, 0.008)],
        n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=math.pi * 0.25, smooth=False
    ))

    # MASSIVE BROAD SWEEPING IVORY-SILVER GAUNTLET SCYTHE-BLADE (rx = BROAD screen face, ry = razor thin depth!)
    add_shell("blade_l_main", "ivory_blade", build_frame_tube(
        [
            wr_l + Vector((0.012, -0.004, -0.004)),     # rooted squarely at wrist & ring_l!
            Vector((+0.205, -0.056, 0.610)),            # wide armored blade base hugging forearm_l
            Vector((+0.305, -0.036, 0.562)),            # sweeping broad scythe-blade belly!
            Vector((+0.398, -0.016, 0.495)),            # tapering razor edge
            Vector((+0.478, +0.002, 0.422)),            # needle-sharp heroic blade tip!
        ],
        [(0.026, 0.012), (0.052, 0.013), (0.048, 0.011), (0.030, 0.009), (0.006, 0.004)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))
    # Stepped upper overlapping razor notch-blade stacked cleanly atop blade_l_main!
    add_shell("blade_l_upper", "ivory_blade", build_frame_tube(
        [
            Vector((+0.195, -0.036, 0.674)),            # rooted solidly into elbow/forearm_l
            Vector((+0.292, -0.024, 0.625)),            # flared stepped blade ridge overlapping blade_l_main
            Vector((+0.378, -0.010, 0.565)),            # crisp stepped secondary cutting point
        ],
        [(0.032, 0.010), (0.038, 0.010), (0.006, 0.004)],
        n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
    ))

    # =========================================================================
    # 6. ARMORED HIP TASSETS, DYNAMIC LEGS, IVORY KNEE FINS & NEEDLE SABATONS!
    # =========================================================================
    # Swept armored navy-steel hip skirt tassets flaring off waist/hips!
    for side, sgn in (("r", -1.0), ("l", 1.0)):
        tas_pts = [
            (sgn * 0.042, 0.000, 0.526),   # rooted inside waist/pelvis
            (sgn * 0.122, 0.004, 0.464),   # broad flared armor hip guard
            (sgn * 0.180, 0.016, 0.394),   # razor outer hip blade tip!
        ]
        add_shell(f"tasset_{side}", "steel_armor", build_frame_tube(
            tas_pts, [(0.046, 0.022), (0.058, 0.024), (0.010, 0.006)],
            n_seg=4, ref_up=Vector((0.0, 0.0, 1.0)), seam_angle=0.0, smooth=False
        ))

    # Right leg (viewer LEFT, -X): dynamic forward stride reaching cleanly down to Z = 0.000!
    hip_r = Vector((-0.044, 0.008, 0.495))
    kn_r  = Vector((-0.118, -0.024, 0.335))
    an_r  = Vector((-0.172, +0.016, 0.132))
    ft_r0 = Vector((-0.178, -0.004, 0.110))
    ft_r1 = Vector((-0.194, -0.032, 0.055))
    ft_r2 = Vector((-0.200, -0.048, 0.000))  # needle sabaton tip resting cleanly on Z = 0.000!

    # Left leg (viewer RIGHT, +X): poised slightly back & elevated like edgewright.jpg & loop.glb!
    hip_l = Vector((+0.042, 0.012, 0.492))
    kn_l  = Vector((+0.045, +0.006, 0.335))
    an_l  = Vector((+0.078, +0.046, 0.165))
    ft_l0 = Vector((+0.082, +0.030, 0.142))
    ft_l1 = Vector((+0.095, +0.006, 0.095))
    ft_l2 = Vector((+0.104, -0.006, 0.052))  # poised airborne blade-tip!

    for side, hip, kn, an, f0, f1, f2 in (
        ("r", hip_r, kn_r, an_r, ft_r0, ft_r1, ft_r2),
        ("l", hip_l, kn_l, an_l, ft_l0, ft_l1, ft_l2),
    ):
        add_shell(f"thigh_{side}", "steel_armor", build_frame_tube(
            [hip + Vector((0.0, 0.0, 0.018)), (hip + kn) * 0.5, kn],
            [(0.040, 0.040), (0.036, 0.036), (0.025, 0.026)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))
        # Razor-sharp upturned IVORY-SILVER knee blade guard jutting off front of knee!
        add_shell(f"knee_{side}", "ivory_blade", build_frame_tube(
            [kn + Vector((0.0, -0.004, -0.024)), kn + Vector((0.0, -0.030, 0.016)), kn + Vector((0.0, -0.036, 0.064))],
            [(0.016, 0.014), (0.020, 0.018), (0.005, 0.005)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=0.0, smooth=False
        ))
        # Sculpted tapering navy-steel shin greave
        add_shell(f"shin_{side}", "steel_armor", build_frame_tube(
            [kn + Vector((0.0, 0.004, 0.014)), kn * 0.65 + an * 0.35 + Vector((0.0, -0.006, 0.0)), kn * 0.25 + an * 0.75, an],
            [(0.028, 0.028), (0.032, 0.032), (0.020, 0.022), (0.015, 0.016)],
            n_seg=4, ref_up=Vector((0.0, 1.0, 0.0)), seam_angle=math.pi * 0.25, smooth=False
        ))
        # Needle-point clawed IVORY-SILVER & STEEL sabaton blade-foot!
        add_shell(f"foot_{side}", "sabaton_foot", build_frame_tube(
            [an + Vector((0.0, 0.0, 0.016)), f0, f1, f2],
            [(0.022, 0.024), (0.026, 0.028), (0.016, 0.018), (0.005, 0.005)],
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

    # Row 1: Huge Hero Focal Tiles — Assassin Helm, Ribbed Torso & Mega Scythe-Blade (V = 0.665..0.988, 330px tall!)
    layout["helm_main"]    = (0.012, 0.665, 0.360, 0.988)
    layout["torso"]        = (0.376, 0.665, 0.695, 0.988)
    layout["blade_l_main"] = (0.711, 0.665, 0.988, 0.988)

    # Row 2: Crimson Sash Belt & 3 Flowing Tails + Secondary Forearm Blades (6 tiles, V = 0.460..0.649, 193px tall!)
    place_row([
        "sash_belt", "sash_tail_0", "sash_tail_1", "sash_tail_2", "blade_r", "blade_l_upper"
    ], 0.460, 0.649, gap_u=0.016)

    # Row 3: Pauldrons, Hip Tassets, Thighs & Shins (8 tiles, V = 0.285..0.444, 163px tall!)
    place_row([
        "pauldron_r", "pauldron_l", "tasset_r", "tasset_l",
        "thigh_r", "thigh_l", "shin_r", "shin_l"
    ], 0.285, 0.444, gap_u=0.016)

    # Row 4: Helm Crests & Mechanical Arms (9 tiles, V = 0.140..0.269, 132px tall!)
    place_row([
        "helm_fin_top", "helm_wing_r", "helm_wing_l", "helm_spur_r", "helm_spur_l",
        "upper_arm_r", "forearm_r", "upper_arm_l", "forearm_l"
    ], 0.140, 0.269, gap_u=0.0155)

    # Row 5: Neck, Sash Knot, Wrist Rings, Claw Hands, Knee Fins & Sabaton Feet (10 tiles, V = 0.012..0.124)
    place_row([
        "neck", "sash_knot", "ring_r", "ring_l", "hand_r",
        "hand_l", "knee_r", "knee_l", "foot_r", "foot_l"
    ], 0.012, 0.124, gap_u=0.0155)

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
    Paint 4x1024x1024 brushed midnight indigo-steel layered armor, gleaming bone-silver/ivory alloy
    scythe-blades & wrist rings, matte pleated crimson-carmine assassin waist sash & tattered ribbons,
    and fierce glowing ruby-magenta visor eye slit!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.20, 0.25, 0.34), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.36, 0.85), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    STEEL_LIGHT  = np.array([0.335, 0.405, 0.545], dtype=np.float32)  # Burnished slate-indigo steel highlight
    STEEL_DARK   = np.array([0.085, 0.112, 0.178], dtype=np.float32)  # Deep midnight gunmetal armor shadow
    IVORY_EDGE   = np.array([0.840, 0.805, 0.750], dtype=np.float32)  # Gleaming bone-silver alloy cutting edge!
    IVORY_FLAT   = np.array([0.520, 0.495, 0.455], dtype=np.float32)  # Weathered brushed silver blade fuller
    SASH_BRIGHT  = np.array([0.665, 0.105, 0.145], dtype=np.float32)  # Rich carmine-crimson sash fold highlight
    SASH_DEEP    = np.array([0.235, 0.028, 0.045], dtype=np.float32)  # Deep shadowed pleated crimson cloth
    VISOR_BLACK  = np.array([0.045, 0.025, 0.040], dtype=np.float32)  # Deep obsidian visor socket
    EYE_CRIMSON  = np.array([1.000, 0.120, 0.320], dtype=np.float32)  # Fierce glowing ruby-magenta visor eye!
    EYE_CORE     = np.array([1.000, 0.720, 0.820], dtype=np.float32)  # Incandescent visor pupil highlight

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

        seed = 5400 + idx * 43
        wrap = role in ("assassin_helm", "steel_torso", "crimson_sash")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        brush_n = fbm_2d(U, V, 6.0, 34.0, 2, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 29, wrap_u=wrap)

        # Shared brushed midnight indigo-steel metal base
        t_st = np.clip(0.20 + 0.44 * soft_n + 0.34 * brush_n, 0.0, 1.0)
        steel_base = STEEL_DARK * (1.0 - t_st[..., None]) + STEEL_LIGHT * t_st[..., None]

        # Shared brushed bone-silver/ivory alloy base
        t_iv = np.clip(0.28 + 0.42 * soft_n + 0.30 * brush_n, 0.0, 1.0)
        ivory_base = IVORY_FLAT * (1.0 - t_iv[..., None]) + IVORY_EDGE * t_iv[..., None]

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.32, dtype=np.float32)
        tile_metal = np.full((h_px, w_px), 0.86, dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "assassin_helm":
            # U=0.50 is dead-center front (-Y), vn in [0..1] goes chin -> visor -> brow -> crown!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            col = steel_base.copy()

            # Silver-ivory chin guard & lower cheek trim (vn < 0.20)
            chin_iv = 1.0 - smoothstep(0.14, 0.22, vn)
            # Crisp silver trim line tracing the razor brow ridge (vn ~ 0.54)
            brow_trim = 1.0 - smoothstep(0.012, 0.026, np.abs(vn - 0.54))
            ivory_m = np.clip(np.maximum(chin_iv, brow_trim * 0.65), 0.0, 1.0)

            # Dark obsidian recessed visor band across front-sides (vn in 0.22..0.46, |U - 0.50| < 0.26)
            in_visor = (1.0 - smoothstep(0.22, 0.28, np.abs(U - 0.50))) * smoothstep(0.21, 0.26, vn) * (1.0 - smoothstep(0.45, 0.50, vn))

            # Fierce glowing crimson-magenta slanted assassin eye-slit right under brow overhang!
            ex = (U - 0.50) / 0.165
            eye_v = 0.345 + 0.040 * np.abs(ex)
            eye_m = (1.0 - smoothstep(0.82, 1.02, np.abs(ex))) * (1.0 - smoothstep(0.028, 0.056, np.abs(vn - eye_v)))
            eye_hot = (1.0 - smoothstep(0.45, 0.85, np.abs(ex))) * (1.0 - smoothstep(0.014, 0.030, np.abs(vn - eye_v)))
            eye_col = EYE_CRIMSON * (1.0 - 0.55 * eye_hot[..., None]) + EYE_CORE * (0.55 * eye_hot[..., None])

            col = col * (1.0 - ivory_m[..., None]) + ivory_base * ivory_m[..., None]
            col = col * (1.0 - 0.94 * in_visor[..., None]) + VISOR_BLACK * (0.94 * in_visor[..., None])
            col = col * (1.0 - eye_m[..., None]) + eye_col * eye_m[..., None]

            tile_col = col
            tile_em = eye_col * (eye_m[..., None] * 1.65)
            tile_ao = np.clip(0.66 + 0.28 * soft_n - 0.45 * in_visor + 0.45 * eye_m, 0.18, 1.0)
            tile_rough = np.clip(0.28 + 0.16 * (1.0 - brush_n) - 0.10 * eye_m, 0.14, 0.52)
            tile_metal = np.clip(0.88 * (1.0 - in_visor) * (1.0 - eye_m) + 0.72 * ivory_m * (1.0 - in_visor), 0.0, 0.92)
            tile_h = np.clip(0.52 + 0.18 * brow_trim - 0.38 * in_visor + 0.14 * eye_m, 0.0, 1.0)

        elif role == "steel_torso":
            # Layered chevron ribbed indigo-steel torso with sleek IVORY-SILVER collar/sternum V-chevron!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            ax = np.abs(U - 0.50)
            rib_phase = (vn * 8.5 + ax * 2.2) % 1.0
            rib_groove = 1.0 - smoothstep(0.06, 0.15, rib_phase)
            rib_hi = smoothstep(0.58, 0.94, rib_phase)

            col = steel_base * (0.76 + 0.30 * rib_hi[..., None])
            col = col * (1.0 - 0.70 * rib_groove[..., None]) + STEEL_DARK * (0.70 * rib_groove[..., None])

            # Sleek sharp IVORY-SILVER downward-pointing V-shaped gorget collar & narrow sternum blade-crest!
            v_center = 0.68 + 0.95 * ax
            gorget_v = (1.0 - smoothstep(0.026, 0.044, np.abs(vn - v_center))) * (1.0 - smoothstep(0.18, 0.24, ax)) * smoothstep(0.62, 0.68, vn)
            sternum_pt = (1.0 - smoothstep(0.022, 0.036, ax + 0.16 * np.abs(vn - 0.62))) * smoothstep(0.46, 0.52, vn) * (1.0 - smoothstep(0.76, 0.82, vn))
            collar_rim = smoothstep(0.90, 0.95, vn)
            silver_m = np.clip(np.maximum(np.maximum(gorget_v, sternum_pt), collar_rim * 0.82), 0.0, 1.0)

            col = col * (1.0 - silver_m[..., None]) + ivory_base * silver_m[..., None]
            tile_col = col
            tile_ao = np.clip(0.64 + 0.28 * soft_n - 0.38 * rib_groove, 0.20, 1.0)
            tile_rough = np.clip(0.28 + 0.18 * (1.0 - rib_hi) - 0.04 * silver_m, 0.16, 0.54)
            tile_metal = np.clip(0.88 - 0.10 * silver_m, 0.72, 0.94)
            tile_h = np.clip(0.50 + 0.20 * rib_hi - 0.32 * rib_groove + 0.22 * silver_m, 0.0, 1.0)

        elif role in ("steel_armor", "steel_claw"):
            # Layered indigo-steel armor plates with subtle diagonal plate bevel seams & bright edge speculars!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            plate_seam = 1.0 - smoothstep(0.03, 0.08, np.abs((vn * 4.0) % 1.0 - 0.5))
            # Sharp bright metallic edge highlight along blade/plate ridge
            edge_hi = 1.0 - smoothstep(0.05, 0.14, np.abs((U * 4.0) % 1.0 - 0.5))
            col = steel_base * (0.86 + 0.26 * edge_hi[..., None])
            col = col * (1.0 - 0.55 * plate_seam[..., None]) + STEEL_DARK * (0.55 * plate_seam[..., None])
            if role == "steel_claw":
                # Subtle silver-tipped claw highlights near fingertips (vn > 0.72)
                claw_tip = smoothstep(0.70, 0.90, vn)
                col = col * (1.0 - 0.55 * claw_tip[..., None]) + ivory_base * (0.55 * claw_tip[..., None])

            tile_col = col
            tile_ao = np.clip(0.64 + 0.30 * soft_n - 0.32 * plate_seam, 0.24, 1.0)
            tile_rough = np.clip(0.26 + 0.18 * (1.0 - brush_n), 0.16, 0.52)
            tile_metal = np.clip(0.88 - 0.08 * fine_n, 0.74, 0.94)
            tile_h = np.clip(0.50 + 0.16 * edge_hi - 0.28 * plate_seam + 0.08 * fine_n, 0.0, 1.0)

        elif role in ("ivory_blade", "ivory_ring"):
            # Gleaming bone-silver/ivory alloy scythe-blades & wrist rings with etched fuller lines & razor edges!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            face_u = (U * 4.0) % 1.0
            # Dark etched center fuller groove + bright gleaming honed cutting edge!
            fuller = 1.0 - smoothstep(0.04, 0.11, np.abs(face_u - 0.50))
            honed = smoothstep(0.24, 0.44, np.abs(face_u - 0.50))
            col = ivory_base * (0.84 + 0.22 * honed[..., None])
            if role == "ivory_blade":
                # Subtle dark steel root socket at base of blade (`vn < 0.15`) + battle-nick etched lines!
                root_st = 1.0 - smoothstep(0.08, 0.18, vn)
                col = col * (1.0 - 0.45 * fuller[..., None]) + IVORY_FLAT * (0.45 * fuller[..., None])
                col = col * (1.0 - 0.75 * root_st[..., None]) + steel_base * (0.75 * root_st[..., None])
            else:
                # Subtle dark bevel inlay rivets around the circular ivory wrist ring!
                riv = 1.0 - smoothstep(0.03, 0.07, np.abs((U * 6.0) % 1.0 - 0.5))
                col = col * (1.0 - 0.40 * riv[..., None]) + STEEL_DARK * (0.40 * riv[..., None])

            tile_col = col
            tile_ao = np.clip(0.72 + 0.24 * soft_n - 0.24 * fuller, 0.30, 1.0)
            tile_rough = np.clip(0.22 + 0.16 * (1.0 - honed) + 0.08 * fine_n, 0.14, 0.46)
            tile_metal = np.clip(0.78 + 0.12 * honed, 0.65, 0.92)
            tile_h = np.clip(0.54 + 0.18 * honed - 0.26 * fuller, 0.0, 1.0)

        elif role == "sabaton_foot":
            # Clawed midnight-steel ankle guard transitioning sharply into gleaming IVORY-SILVER needle blade-toe!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Lower half / needle tip (vn > 0.45) is bright bone-silver sabaton blade; upper ankle is indigo-steel!
            iv_m = smoothstep(0.38, 0.58, vn)
            col = steel_base * (1.0 - iv_m[..., None]) + ivory_base * iv_m[..., None]
            seam = 1.0 - smoothstep(0.02, 0.06, np.abs(vn - 0.48))
            col = col * (1.0 - 0.55 * seam[..., None]) + STEEL_DARK * (0.55 * seam[..., None])

            tile_col = col
            tile_ao = np.clip(0.66 + 0.28 * soft_n - 0.25 * seam, 0.24, 1.0)
            tile_rough = np.clip(0.26 + 0.14 * (1.0 - brush_n), 0.16, 0.48)
            tile_metal = np.clip(0.86 - 0.08 * iv_m, 0.72, 0.92)
            tile_h = np.clip(0.50 + 0.18 * iv_m - 0.25 * seam, 0.0, 1.0)

        elif role == "crimson_sash":
            # Rich matte pleated carmine-crimson cloth waist sash & weathered tattered tails!
            vn = np.clip((V - 0.14) / 0.72, 0.0, 1.0)
            # Diagonal dramatic cloth pleats + woven textile micro-grain
            pleat = 0.5 + 0.5 * np.sin((U * 14.0 + vn * 6.0 + 0.9 * soft_n) * 2.0 * math.pi)
            weave = 0.5 + 0.5 * np.sin(U * 96.0 * math.pi) * np.sin(V * 96.0 * math.pi)
            # Weathered dark frayed shading toward tail tips (`vn > 0.72`)
            fray_dark = smoothstep(0.70, 0.96, vn) * (0.45 + 0.55 * fine_n)
            t_c = np.clip(0.16 + 0.58 * pleat + 0.18 * soft_n + 0.08 * weave - 0.35 * fray_dark, 0.0, 1.0)
            col = SASH_DEEP * (1.0 - t_c[..., None]) + SASH_BRIGHT * t_c[..., None]

            tile_col = col
            tile_ao = np.clip(0.46 + 0.48 * pleat - 0.20 * fray_dark, 0.20, 1.0)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - pleat), 0.68, 0.95)
            tile_metal = np.zeros_like(U)
            tile_h = np.clip(0.32 + 0.46 * pleat + 0.12 * weave, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Edgewright")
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
    bsdf.inputs["Emission Strength"].default_value = 2.6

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


def setup_studio_scene(res_x: int = 440, res_y: int = 440, samples: int = 24, aim_z: float = 0.50):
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
    bg_env.inputs["Color"].default_value = (0.48, 0.50, 0.56, 1.0)
    bg_env.inputs["Strength"].default_value = 0.85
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

    add_area("Key",  (-1.8, -2.2, 2.3), (0.0, 0.0, aim_z), 230.0, 1.8, (1.00, 0.99, 0.96))
    add_area("Fill", (2.1, -1.6, 1.3),  (0.0, 0.0, aim_z - 0.05), 125.0, 2.4, (0.90, 0.95, 1.00))
    add_area("Rim",  (0.2, 2.2, 1.9),   (0.0, 0.0, aim_z + 0.05), 165.0, 1.6, (0.96, 0.97, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(glb_path: Path, proof_path: Path, metrics: dict):
    with tempfile.TemporaryDirectory(prefix="edgewright_proof_") as td:
        td_path = Path(td)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24, aim_z=0.50)

        aim = Vector((0.0, 0.0, 0.50))
        solo_shots = [
            ("matched_3q", (-0.65, -1.85, 0.68)),
            ("front",      (0.00,  -1.98, 0.52)),
            ("side_back",  (1.22,   1.52, 0.70)),
        ]
        rendered = {}
        for sname, loc in solo_shots:
            cam.location = loc
            cam.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{sname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[sname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m Shelf Comparison (LEFT: Original 1,894t from loop.glb, RIGHT: New Sculpt at max_m = 0.551m)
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

        CART_DECK_Z = 0.68
        s_shelf = SHELF_MAX_M  # Exact 0.551m Heroes shelf scale!
        orig_holder.scale = (s_shelf / orig_m, s_shelf / orig_m, s_shelf / orig_m)
        orig_holder.location = Vector((-0.34, 0.0, CART_DECK_Z)) - orig_c * (s_shelf / orig_m)

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (s_shelf, s_shelf, s_shelf)
                o.location = (+0.34, 0.0, CART_DECK_Z)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, CART_DECK_Z - 0.025))
        shelf = bpy.context.active_object
        shelf.scale = (2.6, 0.78, 0.05)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.42, 1.12))
        backwall = bpy.context.active_object
        backwall.scale = (2.6, 0.05, 1.05)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, 1.56))
        topshelf = bpy.context.active_object
        topshelf.scale = (2.6, 0.78, 0.05)

        mat_sh = bpy.data.materials.new("ShelfMat")
        mat_sh.use_nodes = True
        bs = mat_sh.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = (0.34, 0.34, 0.36, 1.0)
        bs.inputs["Roughness"].default_value = 0.82
        for sh_o in (shelf, backwall, topshelf):
            sh_o.data.materials.append(mat_sh)

        scene, cam = setup_studio_scene(res_x=440, res_y=440, samples=24, aim_z=0.95)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -1.65, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()

        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        bopis_img = Image.open(bopis_p).convert("RGB")

        ref_img = Image.open(REF_JPG).convert("RGB").resize((440, 440), Image.Resampling.LANCZOS)
        panels_color = [
            ("Gallery Reference (edgewright.jpg)", ref_img),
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
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart max_m={SHELF_MAX_M}m @ 2.0m",
            fill=(185, 182, 175),
            font=f_sub,
        )

        y_row0 = hdr_h + pad
        y_row1 = y_row0 + cap_h + ph + pad
        draw.rectangle([0, y_row0, left_w, y_row0 + cap_h + ph], fill=(156, 36, 52))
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
        "home": "heroes",
        "source_pack": "scenery/loop.glb",
        "shelf_max_m": SHELF_MAX_M,
        "max_m": SHELF_MAX_M,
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
        "material_names": ["M_Edgewright"],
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
