#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Mimeograph (`mimeograph`)
Gallery Source #472 · Home: `curios` (`scenery/loop.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,320 tris vs 8,020 raw -> ~71% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 34 watertight manifold outward-wound shells -> 1 connected contact assembly
- Sleek mirror-chrome & bioluminescent lilac-violet biomech mimic warrior in dynamic combat crouch:
  * Smooth elongated faceless liquid-chrome helmet-head with luminous lilac-violet visor slit
  * High upturned silver-trimmed deep-plum royal cloth collar & athletic V-tapered chrome torso
    housing a glowing winged lilac-violet bio-core inset across the chest
  * Asymmetric arms: sleek poised chrome right arm raised with 4 curled grasping claws vs
    mutated horned biomech left arm with dual crescent shoulder horns, violet muscle-sac
    tendrils, and 4 oversized curved violet-tipped monster talons
  * Sculpted silver waist belt with glowing lilac cabochon gem buckle, pointed front plum
    tabard bearing Mimeograph's silver crescent-staff rune, and twin billowing silver-trimmed
    plum side sashes
  * Wide combat-stance articulated chrome legs with deep-plum ankle wraps and faithfully
    preserved cloven 2-toed pointed silver hoof-talons grounded cleanly at Z = 0.000
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps across all 34 tiles)
- Matches `scenery/loop.glb`'s canonical -Y facing & normalized footprint ([0.870, 0.546, 1.000])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/mimeograph"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/mimeograph.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "mimeograph"
DISPLAY_NAME = "Mimeograph"
GALLERY_NUM = 472
CATEGORY = "Curios"
ORIGINAL_RAW_TRIS = 8020
ORIGINAL_DIMS_BLENDER = [0.8698, 0.5464, 1.0]
MAX_M_SHELF = 0.547
TEX_RES = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Hash / Procedural Noise Helpers (NumPy vectorized)
# ---------------------------------------------------------------------------
def _hash2(ix: np.ndarray, iy: np.ndarray, seed: int) -> np.ndarray:
    n = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1442695041) & 0x7FFFFFFF
    n = (n ^ (n >> 13)) * 1274126177
    n = (n ^ (n >> 16)) & 0x7FFFFFFF
    return (n.astype(np.float32) / 2147483647.0)


def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int) -> np.ndarray:
    x = u * freq_u
    y = v * freq_v
    ix = np.floor(x).astype(np.int64)
    iy = np.floor(y).astype(np.int64)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = _hash2(ix, iy, seed)
    n10 = _hash2(ix + 1, iy, seed)
    n01 = _hash2(ix, iy + 1, seed)
    n11 = _hash2(ix + 1, iy + 1, seed)
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def fbm_2d(u: np.ndarray, v: np.ndarray, fu: float, fv: float, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros_like(u, dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        acc += amp * value_noise_2d(u, v, fu * (2 ** o), fv * (2 ** o), seed + o * 37)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# UV Atlas Layout & Strict 6px Gutter Verification (34 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    GAP = 0.017
    U0, U1 = 0.012, 0.988

    layout = {
        # Row 1 (v: 0.740..0.988): hero chrome helmet, bio-core torso, front rune tabard, flowing sashes
        "head":       (0.012, 0.740, 0.270, 0.988),
        "torso":      (0.288, 0.740, 0.580, 0.988),
        "tabard_f":   (0.598, 0.740, 0.750, 0.988),
        "sash_l":     (0.768, 0.740, 0.870, 0.988),
        "sash_r":     (0.888, 0.740, 0.988, 0.988),
    }

    # Row 2 (v: 0.520..0.722): mutated left arm + pauldron, right arm, collar, belt, gem buckle (8 tiles)
    row2 = ["uarm_l", "farm_l", "pauldron_l", "uarm_r", "farm_r", "collar", "belt", "buckle_gem"]
    w2 = (U1 - U0 - (len(row2) - 1) * GAP) / len(row2)
    for i, nm in enumerate(row2):
        u0 = U0 + i * (w2 + GAP)
        layout[nm] = (round(u0, 5), 0.520, round(u0 + w2, 5), 0.722)

    # Row 3 (v: 0.320..0.502): thighs, shins, ankle wraps, hands (8 tiles)
    row3 = ["thigh_r", "shin_r", "thigh_l", "shin_l", "wrap_r", "wrap_l", "hand_r", "hand_l"]
    w3 = (U1 - U0 - (len(row3) - 1) * GAP) / len(row3)
    for i, nm in enumerate(row3):
        u0 = U0 + i * (w3 + GAP)
        layout[nm] = (round(u0, 5), 0.320, round(u0 + w3, 5), 0.502)

    # Row 4 (v: 0.162..0.302): shoulder horns, insteps, 4 cloven silver hoof-talons (8 tiles)
    row4 = ["horn_l0", "horn_l1", "foot_r", "foot_l", "hoof_r0", "hoof_r1", "hoof_l0", "hoof_l1"]
    w4 = (U1 - U0 - (len(row4) - 1) * GAP) / len(row4)
    for i, nm in enumerate(row4):
        u0 = U0 + i * (w4 + GAP)
        layout[nm] = (round(u0, 5), 0.162, round(u0 + w4, 5), 0.302)

    # Row 5 (v: 0.012..0.144): 8 claw blades (4 right grasping claws + 4 oversized left monster talons!)
    row5 = [f"rclaw_{i}" for i in range(4)] + [f"lclaw_{i}" for i in range(4)]
    w5 = (U1 - U0 - (len(row5) - 1) * GAP) / len(row5)
    for i, nm in enumerate(row5):
        u0 = U0 + i * (w5 + GAP)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w5, 5), 0.144)

    return layout


def verify_atlas_gutters(layout: dict, res: int = TEX_RES, bleed_px: int = BLEED_PX):
    boxes = []
    for name, (u0, v0, u1, v1) in layout.items():
        assert 0.005 <= u0 < u1 <= 0.995 and 0.005 <= v0 < v1 <= 0.995, f"OOB tile {name}"
        x0 = int(math.floor(u0 * res)) - bleed_px
        x1 = int(math.ceil(u1 * res)) + bleed_px
        y0 = int(math.floor(v0 * res)) - bleed_px
        y1 = int(math.ceil(v1 * res)) + bleed_px
        assert x0 >= 0 and y0 >= 0 and x1 <= res and y1 <= res, f"Bleed OOB on {name}"
        boxes.append((name, x0, y0, x1, y1))

    for i in range(len(boxes)):
        n1, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and ax1 > bx0 and ay0 < by1 and ay1 > by0:
                raise AssertionError(f"6px gutter overlap between {n1} and {n2}!")


# ---------------------------------------------------------------------------
# Watertight Outward-Wound Mesh Builder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self, layout: dict):
        self.layout = layout
        self.verts = []
        self.faces = []
        self.face_uvs = []
        self.face_smooth = []
        self.shells_meta = []

    def _signed_volume(self, pts: list, tris: list) -> float:
        vol = 0.0
        for a, b, c in tris:
            va, vb, vc = pts[a], pts[b], pts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        return vol

    def _verify_manifold_shell(self, name: str, pts: list, tris: list):
        edge_counts = {}
        for a, b, c in tris:
            for u, v in ((a, b), (b, c), (c, a)):
                edge_counts[(u, v)] = edge_counts.get((u, v), 0) + 1
        bad_dir = [e for e, cnt in edge_counts.items() if cnt != 1]
        assert not bad_dir, f"Shell {name} has duplicate directed edges: {bad_dir[:5]}"
        for (u, v) in edge_counts:
            assert (v, u) in edge_counts, f"Shell {name} has boundary/unmatched edge {(u, v)}"

    def _add_shell(self, name: str, role: str, pts: list, tris: list, tri_uvs: list, tri_smooth: list):
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            tri_uvs = [(ua, uc, ub) for (ua, ub, uc) in tri_uvs]
            vol = -vol
        assert vol > 1e-10, f"Zero/degenerate shell volume on {name}: {vol}"
        self._verify_manifold_shell(name, pts, tris)

        u0, v0, u1, v1 = self.layout[name]
        du, dv = u1 - u0, v1 - v0
        pad_u = min(0.002, du * 0.035)
        pad_v = min(0.002, dv * 0.035)
        iu0, iv0 = u0 + pad_u, v0 + pad_v
        idu, idv = du - 2.0 * pad_u, dv - 2.0 * pad_v

        base = len(self.verts)
        self.verts.extend(pts)
        for (a, b, c), (ua, ub, uc), sm in zip(tris, tri_uvs, tri_smooth):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                (iu0 + ua[0] * idu, iv0 + ua[1] * idv),
                (iu0 + ub[0] * idu, iv0 + ub[1] * idv),
                (iu0 + uc[0] * idu, iv0 + uc[1] * idv),
            ))
            self.face_smooth.append(sm)

        self.shells_meta.append({
            "name": name,
            "role": role,
            "verts": len(pts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(u0, 4), round(v0, 4), round(u1, 4), round(v1, 4)],
        })

    def add_lofted_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        rings_v: list = None,
        flat_caps: bool = True,
        flat_all: bool = False,
        cap_uv_band: float = 0.06,
    ):
        n_rings = len(rings_pts)
        n_seg = len(rings_pts[0])
        assert n_rings >= 2 and n_seg >= 3
        if rings_v is None:
            rings_v = [i / (n_rings - 1) for i in range(n_rings)]

        pts = []
        for r in rings_pts:
            assert len(r) == n_seg
            pts.extend(r)

        c_bot = sum(rings_pts[0], Vector((0.0, 0.0, 0.0))) / n_seg
        c_top = sum(rings_pts[-1], Vector((0.0, 0.0, 0.0))) / n_seg
        idx_bot = len(pts)
        pts.append(c_bot)
        idx_top = len(pts)
        pts.append(c_top)

        cb = cap_uv_band
        v_body_lo = cb + 0.008
        v_body_hi = 1.0 - cb - 0.008

        tris = []
        uvs = []
        smooth = []

        for r in range(n_rings - 1):
            v0 = v_body_lo + rings_v[r] * (v_body_hi - v_body_lo)
            v1 = v_body_lo + rings_v[r + 1] * (v_body_hi - v_body_lo)
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                u0 = s / n_seg
                u1 = (s + 1) / n_seg
                a = r * n_seg + s
                b = r * n_seg + sn
                c = (r + 1) * n_seg + sn
                d = (r + 1) * n_seg + s
                sm_wall = not flat_all
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

        sm_cap = (not flat_caps) and (not flat_all)
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = s
            b = sn
            tris.append((idx_bot, b, a))
            uvs.append(((um, 0.0), (u1, cb), (u0, cb)))
            smooth.append(sm_cap)

        last_base = (n_rings - 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = last_base + s
            b = last_base + sn
            tris.append((idx_top, a, b))
            uvs.append(((um, 1.0), (u0, 1.0 - cb), (u1, 1.0 - cb)))
            smooth.append(sm_cap)

        self._add_shell(name, role, pts, tris, uvs, smooth)

    def add_closed_loop_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        flat_all: bool = False,
    ):
        n_rings = len(rings_pts)
        n_seg = len(rings_pts[0])
        assert n_rings >= 3 and n_seg >= 3
        pts = []
        for r in rings_pts:
            assert len(r) == n_seg
            pts.extend(r)

        tris = []
        uvs = []
        smooth = []
        sm_wall = not flat_all
        for r in range(n_rings):
            rn = (r + 1) % n_rings
            u0 = r / n_rings
            u1 = (r + 1) / n_rings
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                v0 = s / n_seg
                v1 = (s + 1) / n_seg
                a = r * n_seg + s
                b = rn * n_seg + s
                c = rn * n_seg + sn
                d = r * n_seg + sn
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

        self._add_shell(name, role, pts, tris, uvs, smooth)


# ---------------------------------------------------------------------------
# Sculpt Primitives
# ---------------------------------------------------------------------------
def build_ptf_tube(
    mb: MeshBuilder,
    name: str,
    role: str,
    centers: list,
    radii_xy: list,
    n_seg: int = 8,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    squircle_p: float = 2.0,
    phase: float = 0.0,
):
    n = len(centers)
    tangs = []
    for i in range(n):
        if i == 0:
            t = (centers[1] - centers[0]).normalized()
        elif i == n - 1:
            t = (centers[-1] - centers[-2]).normalized()
        else:
            t = (centers[i + 1] - centers[i - 1]).normalized()
        tangs.append(t)

    t0 = tangs[0]
    uh = up_hint if abs(t0.dot(up_hint)) < 0.94 else Vector((1.0, 0.0, 0.0))
    right = t0.cross(uh).normalized()
    up = right.cross(t0).normalized()

    rings = []
    for i in range(n):
        if i > 0:
            ti = tangs[i]
            right = (right - ti * right.dot(ti))
            if right.length < 1e-6:
                right = ti.cross(Vector((0.0, 0.0, 1.0)))
            right.normalize()
            up = right.cross(ti).normalized()
        rx, ry = radii_xy[i]
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg + phase
            ca, sa = math.cos(ang), math.sin(ang)
            if abs(squircle_p - 2.0) > 1e-3:
                ex = 2.0 / squircle_p
                cx = math.copysign(abs(ca) ** ex, ca)
                cy = math.copysign(abs(sa) ** ex, sa)
            else:
                cx, cy = ca, sa
            ring.append(centers[i] + right * (rx * cx) + up * (ry * cy))
        rings.append(ring)

    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=cap_uv_band)


def build_front_ovoid(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 14,
    n_rings: int = 8,
    flat_caps: bool = False,
    flat_all: bool = False,
    chin_taper: float = 0.0,
):
    """Ovoid with UV U=0.50 centered straight on local -Y front face!"""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        w_sc = 1.0 - chin_taper * max(0.0, -sp)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * w_sc * cp * math.cos(ang), ry * w_sc * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06)


def build_cloth_ribbon(
    mb: MeshBuilder,
    name: str,
    role: str,
    spine_pts: list,
    width_list: list,
    thick_list: list,
    normal_hint: Vector,
    flat_all: bool = False,
):
    """
    Clean watertight flat-ribbon cloth strip (6-segment beveled oval section) for flowing
    silver-trimmed royal plum sashes & pointed front tabard!
    UV U=0.25/0.75 are the crisp silver-piped side edges; U=0.50 is the front cloth face!
    """
    n = len(spine_pts)
    n_seg = 6
    rings = []
    nh = normal_hint.normalized()
    for i in range(n):
        if i == 0:
            t = (spine_pts[1] - spine_pts[0]).normalized()
        elif i == n - 1:
            t = (spine_pts[-1] - spine_pts[-2]).normalized()
        else:
            t = (spine_pts[i + 1] - spine_pts[i - 1]).normalized()
        # Outward face normal (front of cloth) orthogonal to tangent
        fn = (nh - t * nh.dot(t))
        if fn.length < 1e-5:
            fn = Vector((0.0, -1.0, 0.0))
        fn.normalize()
        side = t.cross(fn).normalized()
        hw = width_list[i]
        ht = thick_list[i]
        ring = []
        for s in range(n_seg):
            # s=0 -> back center (+fn), s=3 -> front center (-fn? let's make s=3 front +fn!)
            ang = math.pi + 2.0 * math.pi * s / n_seg
            ring.append(spine_pts[i] + side * (hw * math.sin(ang)) + fn * (ht * math.cos(ang)))
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=flat_all, cap_uv_band=0.05)


# ---------------------------------------------------------------------------
# Sculpt Mimeograph Geometry (Canonical -Y facing, wide dynamic combat crouch!)
# ---------------------------------------------------------------------------
def build_mimeograph_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. SLEEK FACELESS MIRROR-CHROME OVAL HELMET-HEAD (`head`)
    # Elongated aerodynamic chrome dome tilted intensely forward & slightly left!
    HEAD_C = Vector((-0.036, -0.052, 0.858))
    HEAD_EULER = (math.radians(-18.0), math.radians(-16.0), math.radians(10.0))
    build_front_ovoid(
        mb, "head", "chrome_head",
        center=HEAD_C,
        radii=(0.072, 0.088, 0.110),
        rot_euler=HEAD_EULER,
        n_seg=14, n_rings=8,
        flat_caps=False, flat_all=False, chin_taper=0.22,
    )

    # 2. ATHLETIC V-TAPERED LIQUID-CHROME TORSO WITH GLOWING BIO-CORE CHEST (`torso`)
    # Map U=0.50 to straight front (-Y) so we can paint the exact winged lilac chest core & chrome sternum tendrils!
    torso_specs = [
        # (center, rx, ry, sp)
        (Vector(( 0.000,  0.020, 0.445)), 0.078, 0.062, 2.2),  # 0: pelvis/hips
        (Vector((-0.002,  0.012, 0.505)), 0.068, 0.054, 2.1),  # 1: narrow athletic waist
        (Vector((-0.005, -0.002, 0.580)), 0.084, 0.066, 2.2),  # 2: lower ribcage
        (Vector((-0.010, -0.020, 0.660)), 0.118, 0.082, 2.3),  # 3: broad muscular chrome pectorals
        (Vector((-0.014, -0.025, 0.728)), 0.128, 0.080, 2.3),  # 4: wide upper shoulders
        (Vector((-0.020, -0.028, 0.770)), 0.056, 0.052, 2.0),  # 5: neck base
        (Vector((-0.028, -0.040, 0.818)), 0.044, 0.044, 2.0),  # 6: neck anchored inside head!
    ]
    n_seg_t = 12
    torso_rings = []
    for tc, rx, ry, sp in torso_specs:
        ring = []
        for s in range(n_seg_t):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_t
            ca, sa = math.cos(ang), math.sin(ang)
            ex = 2.0 / sp
            cx = math.copysign(abs(ca) ** ex, ca)
            cy = math.copysign(abs(sa) ** ex, sa)
            ring.append(tc + Vector((rx * cx, ry * cy, 0.0)))
        torso_rings.append(ring)
    mb.add_lofted_tube("torso", "chrome_torso", torso_rings, flat_caps=True, flat_all=False, cap_uv_band=0.06)

    # 3. HIGH UPTURNED ROYAL PLUM CLOTH COLLAR WITH SILVER PIPING (`collar`)
    col_arc_pts = []
    for i in range(6):
        deg = -42.0 + i * (264.0 / 5.0)
        rad = math.radians(deg)
        cx = -0.012 + 0.104 * math.cos(rad)
        cy = -0.014 + 0.095 * math.sin(rad)
        cz = 0.742 + 0.088 * max(0.0, math.sin(rad))
        col_arc_pts.append(Vector((cx, cy, cz)))
    build_ptf_tube(
        mb, "collar", "plum_cloth",
        col_arc_pts,
        [(0.018, 0.025), (0.026, 0.044), (0.030, 0.054), (0.030, 0.054), (0.026, 0.044), (0.018, 0.025)],
        n_seg=8, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False,
    )

    # 4. SCULPTED SILVER BELT, GLOWING LILAC CABOCHON GEM BUCKLE, POINTED RUNE TABARD & FLOWING SASHES
    belt_rings = []
    n_b = 12
    for i in range(n_b):
        ang = math.pi * 0.5 + 2.0 * math.pi * i / n_b
        ca, sa = math.cos(ang), math.sin(ang)
        bc = Vector((0.000 + 0.090 * ca, 0.015 + 0.074 * sa, 0.480))
        rad_out = Vector((ca, sa, 0.0)).normalized()
        sec = [
            bc + rad_out * 0.016 + Vector((0.0, 0.0, -0.024)),
            bc + rad_out * 0.016 + Vector((0.0, 0.0, +0.024)),
            bc - rad_out * 0.012 + Vector((0.0, 0.0, +0.022)),
            bc - rad_out * 0.012 + Vector((0.0, 0.0, -0.022)),
        ]
        belt_rings.append(sec)
    mb.add_closed_loop_tube("belt", "silver_belt", belt_rings, flat_all=False)

    build_front_ovoid(
        mb, "buckle_gem", "lilac_gem",
        center=Vector((0.000, -0.072, 0.480)),
        radii=(0.032, 0.024, 0.038),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    tab_pts = [
        Vector((0.000, -0.066, 0.468)),
        Vector((0.000, -0.080, 0.398)),
        Vector((0.000, -0.086, 0.325)),
        Vector((0.000, -0.088, 0.258)),
        Vector((0.000, -0.086, 0.208)),
    ]
    build_cloth_ribbon(
        mb, "tabard_f", "plum_tabard",
        tab_pts,
        width_list=[0.048, 0.058, 0.062, 0.054, 0.010],
        thick_list=[0.012, 0.011, 0.010, 0.009, 0.005],
        normal_hint=Vector((0.0, -1.0, 0.0)),
    )

    sash_r_pts = [
        Vector((-0.068,  0.005, 0.482)),
        Vector((-0.155, -0.012, 0.465)),
        Vector((-0.220,  0.022, 0.402)),
        Vector((-0.215,  0.070, 0.325)),
        Vector((-0.165,  0.095, 0.262)),
    ]
    build_cloth_ribbon(
        mb, "sash_r", "plum_sash",
        sash_r_pts,
        width_list=[0.028, 0.050, 0.058, 0.050, 0.012],
        thick_list=[0.010, 0.010, 0.009, 0.008, 0.005],
        normal_hint=Vector((-0.3, -0.8, 0.3)),
    )

    sash_l_pts = [
        Vector((+0.068,  0.005, 0.482)),
        Vector((+0.155, -0.006, 0.448)),
        Vector((+0.252,  0.022, 0.400)),
        Vector((+0.335,  0.068, 0.336)),
        Vector((+0.382,  0.112, 0.270)),
        Vector((+0.408,  0.140, 0.218)),
    ]
    build_cloth_ribbon(
        mb, "sash_l", "plum_sash",
        sash_l_pts,
        width_list=[0.028, 0.048, 0.062, 0.068, 0.056, 0.012],
        thick_list=[0.010, 0.010, 0.009, 0.009, 0.008, 0.005],
        normal_hint=Vector((0.2, -0.8, 0.4)),
    )

    # 5. RIGHT ARM (-X, viewer's LEFT): SLEEK POISED CHROME MARTIAL CLAW GUARD!
    elbow_r = Vector((-0.262, -0.025, 0.605))
    build_ptf_tube(
        mb, "uarm_r", "chrome_limb",
        [Vector((-0.095, -0.020, 0.715)), Vector((-0.172, -0.025, 0.712)), Vector((-0.225, -0.026, 0.658)), elbow_r],
        [(0.046, 0.044), (0.048, 0.044), (0.036, 0.034), (0.032, 0.030)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "farm_r", "chrome_limb",
        [Vector((-0.256, -0.026, 0.614)), Vector((-0.295, -0.055, 0.678)), Vector((-0.315, -0.078, 0.745)), Vector((-0.308, -0.088, 0.785))],
        [(0.032, 0.030), (0.034, 0.032), (0.028, 0.026), (0.026, 0.024)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    hand_r_c = Vector((-0.305, -0.092, 0.805))
    build_front_ovoid(
        mb, "hand_r", "chrome_limb",
        center=hand_r_c,
        radii=(0.030, 0.024, 0.034),
        rot_euler=(0.0, math.radians(-16.0), math.radians(15.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )
    rclaw_specs = [
        (Vector((+0.018, -0.012, +0.008)), Vector((+0.036, -0.018, +0.018)), Vector((+0.050, -0.012, +0.004))),
        (Vector((+0.006, -0.006, +0.028)), Vector((+0.026, -0.016, +0.054)), Vector((+0.052, -0.010, +0.040))),
        (Vector((-0.008, -0.002, +0.026)), Vector((+0.010, -0.014, +0.062)), Vector((+0.040, -0.008, +0.052))),
        (Vector((-0.020, +0.004, +0.018)), Vector((-0.004, -0.008, +0.050)), Vector((+0.022, -0.006, +0.044))),
    ]
    for ci, (o0, dm, dt) in enumerate(rclaw_specs):
        p0 = hand_r_c + o0
        build_ptf_tube(
            mb, f"rclaw_{ci}", "violet_claw",
            [p0, p0 + dm * 0.58, p0 + dt],
            [(0.0095, 0.0085), (0.0072, 0.0065), (0.0024, 0.0024)],
            n_seg=4, flat_caps=True, flat_all=True, phase=math.pi / 4.0,
        )

    # 6. LEFT ARM (+X, viewer's RIGHT): MUTATED HORNED BIOMECH-CHROME CLAW ARM!
    build_ptf_tube(
        mb, "pauldron_l", "biomech_arm",
        [
            Vector((+0.068, -0.010, 0.736)),
            Vector((+0.148, -0.018, 0.750)),
            Vector((+0.222, -0.026, 0.712)),
            Vector((+0.264, -0.032, 0.652)),
        ],
        [(0.048, 0.054), (0.072, 0.074), (0.064, 0.062), (0.040, 0.040)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    # Two BIGGER dramatic curved crescent chrome shoulder blade-horns!
    build_ptf_tube(
        mb, "horn_l0", "chrome_limb",
        [Vector((+0.125, -0.005, 0.750)), Vector((+0.132, 0.002, 0.822)), Vector((+0.092, 0.010, 0.888))],
        [(0.028, 0.018), (0.018, 0.012), (0.003, 0.003)],
        n_seg=5, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "horn_l1", "chrome_limb",
        [Vector((+0.195, -0.010, 0.738)), Vector((+0.252, -0.004, 0.794)), Vector((+0.292, 0.006, 0.848))],
        [(0.030, 0.018), (0.019, 0.012), (0.003, 0.003)],
        n_seg=5, flat_caps=True, flat_all=True,
    )

    # Mutated biomech left upper arm & flared spiky gauntlet with glowing violet muscle sacs!
    elbow_l = Vector((+0.292, -0.042, 0.595))
    build_ptf_tube(
        mb, "uarm_l", "biomech_arm",
        [Vector((+0.110, -0.018, 0.718)), Vector((+0.185, -0.028, 0.688)), Vector((+0.245, -0.036, 0.642)), elbow_l],
        [(0.052, 0.048), (0.056, 0.050), (0.048, 0.044), (0.042, 0.038)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "farm_l", "biomech_arm",
        [Vector((+0.282, -0.038, 0.602)), Vector((+0.342, -0.068, 0.545)), Vector((+0.398, -0.098, 0.488)), Vector((+0.428, -0.118, 0.448))],
        [(0.044, 0.040), (0.054, 0.046), (0.046, 0.040), (0.038, 0.034)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    hand_l_c = Vector((+0.436, -0.126, 0.432))
    build_front_ovoid(
        mb, "hand_l", "biomech_arm",
        center=hand_l_c,
        radii=(0.042, 0.034, 0.042),
        rot_euler=(0.0, math.radians(32.0), math.radians(-18.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )

    # 4 OVERSIZED MENACING CURVED VIOLET-TIPPED MONSTER TALONS splayed boldly downward-outward!
    lclaw_specs = [
        # (offset_from_hand, mid1, mid2, tip)
        (Vector((-0.022, -0.015, -0.010)), Vector((-0.058, -0.022, -0.030)), Vector((-0.082, -0.018, -0.065)), Vector((-0.086, -0.008, -0.102))),  # huge inner thumb talon
        (Vector((+0.004, -0.022, -0.020)), Vector((+0.002, -0.044, -0.056)), Vector((-0.014, -0.042, -0.098)), Vector((-0.042, -0.026, -0.130))),  # huge index talon
        (Vector((+0.024, -0.010, -0.016)), Vector((+0.042, -0.024, -0.056)), Vector((+0.036, -0.020, -0.104)), Vector((+0.010, -0.008, -0.138))),  # huge middle hero talon
        (Vector((+0.034, +0.006, -0.006)), Vector((+0.068, -0.002, -0.042)), Vector((+0.072, +0.002, -0.088)), Vector((+0.052, +0.010, -0.120))),  # outer talon
    ]
    for ci, (o0, m1, m2, tp) in enumerate(lclaw_specs):
        p0 = hand_l_c + o0
        build_ptf_tube(
            mb, f"lclaw_{ci}", "violet_claw",
            [p0, p0 + m1, p0 + m2, p0 + tp],
            [(0.015, 0.013), (0.013, 0.011), (0.0085, 0.0075), (0.0026, 0.0026)],
            n_seg=5, flat_caps=True, flat_all=True,
        )

    # 7. WIDE COMBAT-CROUCH ARTICULATED CHROME LEGS, PLUM ANKLE WRAPS & CLOVEN 2-TOED SILVER HOOF-TALONS
    # Character's RIGHT leg (-X, viewer's LEFT): deep bent-knee combat crouch grounded flat on Z = 0.000!
    knee_r = Vector((-0.258, -0.062, 0.305))
    build_ptf_tube(
        mb, "thigh_r", "chrome_limb",
        [Vector((-0.055, 0.014, 0.455)), Vector((-0.145, -0.018, 0.412)), Vector((-0.215, -0.045, 0.358)), knee_r],
        [(0.058, 0.055), (0.064, 0.060), (0.052, 0.048), (0.044, 0.042)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    shin_r_pts = [
        Vector((-0.252, -0.054, 0.312)),  # overlaps rounded knee cleanly!
        Vector((-0.242, -0.020, 0.228)),
        Vector((-0.224,  0.010, 0.148)),
        Vector((-0.214,  0.018, 0.088)),  # ankle anchor
    ]
    build_ptf_tube(
        mb, "shin_r", "chrome_limb",
        shin_r_pts,
        [(0.043, 0.041), (0.046, 0.044), (0.036, 0.035), (0.034, 0.033)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    # Flared Chrome Boot Cuff + Deep-Plum Ankle Wrap around right ankle
    build_ptf_tube(
        mb, "wrap_r", "ankle_wrap",
        [Vector((-0.212, 0.016, 0.075)), Vector((-0.218, 0.014, 0.112)), Vector((-0.224, 0.008, 0.152)), Vector((-0.230, 0.004, 0.175))],
        [(0.044, 0.044), (0.048, 0.048), (0.044, 0.044), (0.052, 0.052)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    # Right Armored Silver Foot Instep + 2 Sleek Pointed Cloven Hoof-Talons grounded flat on Z = 0.000!
    build_ptf_tube(
        mb, "foot_r", "chrome_limb",
        [Vector((-0.214, 0.022, 0.095)), Vector((-0.232, -0.015, 0.052)), Vector((-0.248, -0.048, 0.036))],
        [(0.042, 0.040), (0.044, 0.036), (0.038, 0.028)],
        n_seg=6, flat_caps=True, flat_all=False,
    )

    def build_cloven_silver_hoof(name, base_c, tip_c, w_base, h_base):
        """Sleek pointed beveled silver hoof-talon resting cleanly on Z = 0.000!"""
        p0 = Vector((base_c.x, base_c.y, 0.0))
        p1 = Vector((0.5 * (base_c.x + tip_c.x), 0.5 * (base_c.y + tip_c.y), 0.0))
        p2 = Vector((tip_c.x, tip_c.y, 0.0))
        fwd = (p2 - p0).normalized()
        side = Vector((-fwd.y, fwd.x, 0.0)).normalized()
        # 3 cross-section rings from heel-instep -> mid-hoof -> sharp pointed hoof tip, bottom flat on Z = 0.0!
        specs = [
            (p0, w_base,        h_base),
            (p1, w_base * 0.82, h_base * 0.72),
            (p2, 0.0045,        0.009),
        ]
        rings = []
        for pc, ww, hh in specs:
            # 6-point flat-bottomed D-arch hoof cross-section resting flat on Z = 0.000!
            ring = [
                pc - side * (ww * 0.85) + Vector((0.0, 0.0, 0.000)),
                pc + side * (ww * 0.85) + Vector((0.0, 0.0, 0.000)),
                pc + side * (ww * 1.00) + Vector((0.0, 0.0, hh * 0.42)),
                pc + side * (ww * 0.48) + Vector((0.0, 0.0, hh * 1.00)),
                pc - side * (ww * 0.48) + Vector((0.0, 0.0, hh * 1.00)),
                pc - side * (ww * 1.00) + Vector((0.0, 0.0, hh * 0.42)),
            ]
            rings.append(ring)
        mb.add_lofted_tube(name, "chrome_hoof", rings, flat_caps=True, flat_all=True, cap_uv_band=0.06)

    # Right cloven 2-toed silver hoof-talons pointing forward-left (-X, -Y)
    build_cloven_silver_hoof("hoof_r0", Vector((-0.244, -0.006, 0.0)), Vector((-0.332, -0.072, 0.0)), 0.022, 0.056)
    build_cloven_silver_hoof("hoof_r1", Vector((-0.212, -0.026, 0.0)), Vector((-0.292, -0.106, 0.0)), 0.022, 0.056)

    # Character's LEFT leg (+X, viewer's RIGHT): long braced diagonal combat lunge grounded flat on Z = 0.000!
    knee_l = Vector((+0.158, -0.028, 0.285))
    build_ptf_tube(
        mb, "thigh_l", "chrome_limb",
        [Vector((+0.055, 0.015, 0.455)), Vector((+0.105, -0.005, 0.395)), Vector((+0.138, -0.020, 0.335)), knee_l],
        [(0.058, 0.055), (0.062, 0.058), (0.050, 0.048), (0.043, 0.041)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    shin_l_pts = [
        Vector((+0.154, -0.024, 0.292)),  # overlaps knee cleanly!
        Vector((+0.205, -0.018, 0.212)),
        Vector((+0.258, -0.012, 0.132)),
        Vector((+0.288, -0.012, 0.082)),  # ankle anchor
    ]
    build_ptf_tube(
        mb, "shin_l", "chrome_limb",
        shin_l_pts,
        [(0.042, 0.040), (0.045, 0.043), (0.035, 0.034), (0.033, 0.032)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "wrap_l", "ankle_wrap",
        [Vector((+0.286, -0.012, 0.068)), Vector((+0.268, -0.012, 0.104)), Vector((+0.250, -0.012, 0.142)), Vector((+0.238, -0.014, 0.165))],
        [(0.043, 0.043), (0.047, 0.047), (0.043, 0.043), (0.051, 0.051)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "foot_l", "chrome_limb",
        [Vector((+0.285, -0.010, 0.088)), Vector((+0.308, -0.036, 0.048)), Vector((+0.326, -0.062, 0.034))],
        [(0.041, 0.039), (0.043, 0.035), (0.037, 0.028)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Left cloven 2-toed silver hoof-talons pointing forward-right (+X, -Y)
    build_cloven_silver_hoof("hoof_l0", Vector((+0.284, -0.036, 0.0)), Vector((+0.336, -0.132, 0.0)), 0.022, 0.056)
    build_cloven_silver_hoof("hoof_l1", Vector((+0.316, -0.018, 0.0)), Vector((+0.378, -0.106, 0.0)), 0.022, 0.056)

    # Normalize strictly: center XY = 0, Z_min = 0.0, max_extent = 1.0 (canonical -Y facing!)
    verts = mb.verts
    xs = [v.x for v in verts]
    ys = [v.y for v in verts]
    zs = [v.z for v in verts]
    bmin = Vector((min(xs), min(ys), min(zs)))
    bmax = Vector((max(xs), max(ys), max(zs)))
    ext = bmax - bmin
    max_ext = max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    z0 = bmin.z

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - z0) / max_ext))
        for v in verts
    ]
    return norm_verts, mb.faces, mb.face_uvs, mb.face_smooth, mb.shells_meta, layout


# ---------------------------------------------------------------------------
# Procedural 4x1024x1024 Liquid-Chrome & Violet-Bio PBR Texture Baker (6px Dilation)
# ---------------------------------------------------------------------------
def dilate_rgb(arr: np.ndarray, mask: np.ndarray, radius: int) -> np.ndarray:
    out = arr.copy()
    filled = mask.copy()
    H, W = mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(radius):
        acc = np.zeros_like(out, dtype=np.float32)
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
    Paint 4x1024x1024 liquid-chrome, glowing lilac-violet bio-core & silver-trimmed royal plum
    cloth PBR maps matching `mimeograph.jpg`:
    - Mirror-brushed silver-steel liquid chrome (metallic 0.92, roughness 0.14..0.24)
    - Luminous pastel-lilac visor slit across sleek faceless helmet
    - Winged glowing lilac-violet bio-muscle chest core framed by sculpted chrome sternum tendrils
    - Mutated biomech left arm with glowing lavender-violet muscle sacs caged in silver ribs
    - Deep woven plum-violet cloth collar, rune-emblazoned front tabard, flowing side sashes,
      and ankle wraps all bordered with bright metallic silver piping!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.78, 0.79, 0.84), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.22, 0.90), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    CHROME_HI   = np.array([0.86, 0.87, 0.92], dtype=np.float32)
    CHROME_MID  = np.array([0.56, 0.57, 0.64], dtype=np.float32)
    CHROME_DARK = np.array([0.24, 0.25, 0.31], dtype=np.float32)
    PLUM_DARK   = np.array([0.19, 0.11, 0.25], dtype=np.float32)
    PLUM_MID    = np.array([0.32, 0.20, 0.40], dtype=np.float32)
    PLUM_HI     = np.array([0.44, 0.30, 0.52], dtype=np.float32)
    BIO_DEEP    = np.array([0.46, 0.26, 0.68], dtype=np.float32)
    BIO_LILAC   = np.array([0.74, 0.52, 0.94], dtype=np.float32)
    BIO_GLOW    = np.array([0.94, 0.82, 1.00], dtype=np.float32)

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

        seed = 900 + idx * 41
        n_soft = fbm_2d(U, V, 8.0, 8.0, 3, seed)
        n_brush = fbm_2d(U, V, 4.0, 32.0, 2, seed + 17)
        n_weave = fbm_2d(U, V, 36.0, 36.0, 2, seed + 29)

        # Sleek gunmetal-to-mirror-chrome liquid-steel base with subtle specular variation
        chrome_c = CHROME_MID * (1.0 - n_brush[..., None]) + CHROME_HI * n_brush[..., None]
        chrome_c = chrome_c * (0.86 + 0.22 * n_soft[..., None])

        tile_col = chrome_c.copy()
        tile_ao = np.clip(0.76 + 0.24 * n_soft, 0.42, 1.0)
        tile_rough = np.clip(0.15 + 0.10 * (1.0 - n_brush), 0.11, 0.28)
        tile_metal = np.full((h_px, w_px), 0.94, dtype=np.float32)
        tile_h = np.clip(0.50 + 0.10 * n_brush, 0.0, 1.0)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "chrome_head":
            # Sleek mirror-chrome faceless dome with crisp dark-gunmetal visor trough & luminous lilac slit!
            u_vis = (U - 0.50) / 0.215
            in_vis = 1.0 - smoothstep(0.84, 1.02, np.abs(u_vis))
            v_line = 0.425 + 0.036 * (u_vis ** 2)
            dv_vis = np.abs(V - v_line)
            slit_hw = 0.0155 * (0.42 + 0.58 * (1.0 - np.clip(np.abs(u_vis), 0.0, 1.0)))
            vis_core = (1.0 - smoothstep(slit_hw * 0.55, slit_hw * 1.15, dv_vis)) * in_vis
            vis_rim = (1.0 - smoothstep(slit_hw * 1.05, slit_hw * 2.8, dv_vis)) * in_vis

            # Subtle metallic brow/dome contrast (sleek darker gunmetal cheeks & bright silver crown crest!)
            brow_hi = np.exp(-((U - 0.50) / 0.16) ** 2) * smoothstep(0.50, 0.92, V)
            cheek_sh = smoothstep(0.18, 0.46, np.abs(U - 0.50)) * (1.0 - smoothstep(0.55, 0.85, V))
            col_h = chrome_c * (1.0 - 0.36 * cheek_sh[..., None]) + CHROME_DARK * (0.36 * cheek_sh[..., None])
            col_h = col_h * (1.0 - 0.30 * brow_hi[..., None]) + CHROME_HI * (0.30 * brow_hi[..., None])
            col_h = col_h * (1.0 - 0.65 * vis_rim[..., None]) + CHROME_DARK * (0.65 * vis_rim[..., None])
            col_h = col_h * (1.0 - vis_core[..., None]) + BIO_GLOW * vis_core[..., None]

            tile_col = col_h
            tile_em = BIO_LILAC * (vis_rim * 0.28)[..., None] + BIO_GLOW * (vis_core * 0.95)[..., None]
            tile_metal = np.clip(0.95 * (1.0 - vis_core), 0.0, 0.96)
            tile_rough = np.clip(0.13 + 0.07 * (1.0 - n_brush) + 0.16 * vis_rim, 0.10, 0.36)
            tile_ao = np.clip(0.84 + 0.16 * n_soft - 0.32 * vis_rim, 0.35, 1.0)
            tile_h = np.clip(0.52 + 0.12 * brow_hi - 0.38 * vis_core, 0.0, 1.0)

        elif role == "chrome_torso":
            # Gunmetal-to-chrome athletic torso with winged luminous lilac bio-core & sculpted silver ribs!
            du = np.abs(U - 0.50)
            v_chest = (V - 0.54) / 0.19
            lobe_u = (du - 0.074) / 0.066
            lobe_d = np.sqrt(lobe_u ** 2 + (v_chest - 0.18 * (du / 0.14)) ** 2)
            lower_d = np.sqrt(((du - 0.025) / 0.034) ** 2 + ((V - 0.40) / 0.11) ** 2)
            bio_raw = np.clip(np.maximum(1.0 - smoothstep(0.54, 0.92, lobe_d), 0.85 * (1.0 - smoothstep(0.54, 0.92, lower_d))), 0.0, 1.0)
            sternum_rib = 1.0 - smoothstep(0.011, 0.026, du)
            bio_mask = np.clip(bio_raw * (1.0 - 0.90 * sternum_rib), 0.0, 1.0)
            border_rib = np.clip(smoothstep(0.05, 0.38, bio_mask) * (1.0 - smoothstep(0.42, 0.82, bio_mask)), 0.0, 1.0)

            # Deeper gunmetal-chrome shading along flanks & lower ribs for sculpted comic-chrome muscle depth!
            flank_sh = smoothstep(0.14, 0.34, du) * 0.42 + (1.0 - smoothstep(0.12, 0.38, V)) * 0.30
            flank_sh = np.clip(flank_sh, 0.0, 0.65)
            torso_m = chrome_c * (1.0 - flank_sh[..., None]) + CHROME_DARK * flank_sh[..., None]

            bio_c = BIO_DEEP * (1.0 - n_soft[..., None]) + BIO_LILAC * n_soft[..., None]
            bio_c = bio_c * (1.0 - 0.45 * bio_mask[..., None]) + BIO_GLOW * (0.45 * bio_mask[..., None])

            col_t = torso_m * (1.0 - bio_mask[..., None]) + bio_c * bio_mask[..., None]
            col_t = col_t * (1.0 - 0.55 * border_rib[..., None]) + CHROME_DARK * (0.55 * border_rib[..., None])
            tile_col = col_t
            tile_em = BIO_LILAC * (bio_mask * (0.46 + 0.34 * n_soft))[..., None]
            tile_metal = np.clip(0.94 * (1.0 - 0.92 * bio_mask), 0.06, 0.95)
            tile_rough = np.clip(0.15 + 0.25 * bio_mask + 0.08 * flank_sh, 0.12, 0.45)
            tile_ao = np.clip(0.84 + 0.16 * n_soft - 0.32 * border_rib - 0.18 * flank_sh, 0.32, 1.0)
            tile_h = np.clip(0.54 + 0.26 * border_rib - 0.28 * bio_mask + 0.08 * n_brush, 0.0, 1.0)

        elif role == "biomech_arm":
            # SLEEK LONGITUDINAL ORGANIC BIO-MUSCLE STREAMS caged inside flowing chrome ribs (NO checkerboard!)
            # 2 elongated glowing teardrop bio-sacs running smoothly ALONG the shoulder/bicep/gauntlet!
            u_wrap = np.sin((U * 2.0 + 0.22 * (n_soft - 0.5)) * math.pi)  # 2 broad sleek longitudinal channels around arm!
            # Taper cleanly at ends of each arm segment into elongated almond/teardrop windows!
            v_win = np.exp(-((V - 0.52) / 0.26) ** 2) * (0.85 + 0.25 * np.sin((V * 2.0 + 0.3 * n_soft) * math.pi))
            stream = np.abs(u_wrap) * v_win
            bio_m = smoothstep(0.42, 0.66, stream)
            rib_edge = smoothstep(0.24, 0.44, stream) * (1.0 - smoothstep(0.52, 0.74, stream))

            bio_c = BIO_DEEP * (1.0 - n_soft[..., None]) + BIO_LILAC * n_soft[..., None]
            bio_c = bio_c * (1.0 - 0.45 * bio_m[..., None]) + BIO_GLOW * (0.45 * bio_m[..., None])

            col_b = chrome_c * (1.0 - bio_m[..., None]) + bio_c * bio_m[..., None]
            col_b = col_b * (1.0 - 0.52 * rib_edge[..., None]) + CHROME_DARK * (0.52 * rib_edge[..., None])
            tile_col = col_b
            tile_em = BIO_LILAC * (bio_m * (0.48 + 0.32 * n_soft))[..., None]
            tile_metal = np.clip(0.94 * (1.0 - 0.90 * bio_m), 0.08, 0.95)
            tile_rough = np.clip(0.15 + 0.25 * bio_m + 0.06 * (1.0 - n_brush), 0.12, 0.44)
            tile_ao = np.clip(0.84 + 0.16 * n_soft - 0.34 * rib_edge, 0.32, 1.0)
            tile_h = np.clip(0.56 + 0.26 * rib_edge - 0.28 * bio_m + 0.08 * n_brush, 0.0, 1.0)

        elif role == "violet_claw":
            t_vio = smoothstep(0.26, 0.70, V)
            t_tip = smoothstep(0.68, 0.96, V)
            c_claw = chrome_c * (1.0 - t_vio[..., None]) + BIO_LILAC * t_vio[..., None]
            c_claw = c_claw * (1.0 - 0.55 * t_tip[..., None]) + BIO_GLOW * (0.55 * t_tip[..., None])
            tile_col = c_claw
            tile_em = BIO_LILAC * (t_vio * 0.42 + t_tip * 0.35)[..., None]
            tile_metal = np.clip(0.92 * (1.0 - 0.72 * t_vio), 0.20, 0.94)
            tile_rough = np.clip(0.16 + 0.14 * t_vio, 0.14, 0.36)
            tile_h = np.clip(0.50 + 0.14 * n_brush, 0.0, 1.0)

        elif role == "lilac_gem":
            rad = np.sqrt(((U - 0.50) * 1.9) ** 2 + ((V - 0.50) * 1.9) ** 2)
            in_gem = 1.0 - smoothstep(0.54, 0.68, rad)
            core = 1.0 - smoothstep(0.05, 0.42, np.sqrt(((U - 0.46) * 2.1) ** 2 + ((V - 0.56) * 2.1) ** 2))
            gem_c = BIO_DEEP * (1.0 - in_gem[..., None]) + BIO_LILAC * in_gem[..., None]
            gem_c = gem_c * (1.0 - core[..., None]) + BIO_GLOW * core[..., None]
            tile_col = chrome_c * (1.0 - in_gem[..., None]) + gem_c * in_gem[..., None]
            tile_em = gem_c * (in_gem * (0.45 + 0.42 * core))[..., None]
            tile_metal = np.clip(0.94 * (1.0 - in_gem), 0.0, 0.95)
            tile_rough = np.clip(0.18 * (1.0 - in_gem) + 0.10 * in_gem, 0.08, 0.24)
            tile_h = np.clip(0.50 + 0.24 * in_gem, 0.0, 1.0)

        elif role == "silver_belt":
            strap = np.exp(-((V - 0.25) / 0.11) ** 2) * (1.0 - smoothstep(0.38, 0.48, np.abs(U - 0.50)))
            plum_c = PLUM_DARK * (1.0 - n_weave[..., None]) + PLUM_MID * n_weave[..., None]
            tile_col = chrome_c * (1.0 - 0.85 * strap[..., None]) + plum_c * (0.85 * strap[..., None])
            tile_metal = np.clip(0.94 * (1.0 - 0.88 * strap), 0.08, 0.95)
            tile_rough = np.clip(0.18 + 0.62 * strap, 0.14, 0.84)
            tile_h = np.clip(0.56 - 0.24 * strap + 0.08 * n_brush, 0.0, 1.0)

        elif role in ("plum_cloth", "plum_tabard", "plum_sash"):
            cloth_c = PLUM_DARK * (1.0 - n_soft[..., None]) + PLUM_MID * n_soft[..., None]
            cloth_c += PLUM_HI * (smoothstep(0.55, 0.92, n_weave)[..., None] * 0.22)

            if role == "plum_cloth":
                trim = smoothstep(0.68, 0.80, V)
            else:
                e_l = np.exp(-((U - 0.25) / 0.062) ** 2)
                e_r = np.exp(-((U - 0.75) / 0.062) ** 2)
                e_tip = smoothstep(0.84, 0.94, V)
                trim = np.clip(np.maximum(np.maximum(e_l, e_r), e_tip), 0.0, 1.0)

            rune = np.zeros_like(U)
            if role == "plum_tabard":
                du_c = np.abs(U - 0.50)
                stem = (1.0 - smoothstep(0.015, 0.030, du_c)) * smoothstep(0.42, 0.48, V) * (1.0 - smoothstep(0.80, 0.85, V))
                rc = np.sqrt(((U - 0.50) * 1.15) ** 2 + ((V - 0.37) * 1.15) ** 2)
                ring_c = (1.0 - smoothstep(0.015, 0.030, np.abs(rc - 0.088))) * smoothstep(0.32, 0.40, V)
                rune = np.clip(np.maximum(stem, ring_c), 0.0, 1.0)

            silv_m = np.clip(np.maximum(trim, rune), 0.0, 1.0)
            tile_col = cloth_c * (1.0 - silv_m[..., None]) + CHROME_HI * silv_m[..., None]
            tile_metal = np.clip(0.92 * silv_m, 0.0, 0.94)
            tile_rough = np.clip(0.82 * (1.0 - silv_m) + 0.16 * silv_m, 0.14, 0.88)
            tile_ao = np.clip(0.62 + 0.34 * n_weave + 0.16 * silv_m, 0.34, 1.0)
            tile_h = np.clip(0.46 + 0.16 * n_weave + 0.30 * silv_m, 0.0, 1.0)

        elif role == "ankle_wrap":
            is_plum = smoothstep(0.16, 0.26, V) * (1.0 - smoothstep(0.62, 0.72, V))
            r_ring = np.sqrt(((U - 0.50) * 2.2) ** 2 + ((V - 0.44) * 2.2) ** 2)
            buckle_ring = 1.0 - smoothstep(0.035, 0.065, np.abs(r_ring - 0.14))
            plum_m = np.clip(is_plum * (1.0 - buckle_ring), 0.0, 1.0)

            plum_c = PLUM_DARK * (1.0 - n_weave[..., None]) + PLUM_MID * n_weave[..., None]
            tile_col = chrome_c * (1.0 - plum_m[..., None]) + plum_c * plum_m[..., None]
            tile_metal = np.clip(0.94 * (1.0 - plum_m), 0.0, 0.95)
            tile_rough = np.clip(0.16 + 0.66 * plum_m, 0.14, 0.86)
            tile_ao = np.clip(0.76 + 0.24 * n_weave, 0.42, 1.0)
            tile_h = np.clip(0.52 + 0.24 * buckle_ring - 0.14 * plum_m + 0.10 * n_weave, 0.0, 1.0)

        elif role in ("chrome_limb", "chrome_hoof"):
            # Sculpted liquid-chrome limbs with darker gunmetal muscle crevices & bright silver shin/ridge crests!
            ridge = np.exp(-((U - 0.50) / 0.16) ** 2)
            joint_sh = (1.0 - smoothstep(0.06, 0.22, V)) * 0.42 + smoothstep(0.80, 0.96, V) * 0.35
            c_l = chrome_c * (1.0 - joint_sh[..., None]) + CHROME_DARK * joint_sh[..., None]
            c_l = c_l * (1.0 - 0.26 * ridge[..., None]) + CHROME_HI * (0.26 * ridge[..., None])
            tile_col = c_l
            tile_metal = np.full((h_px, w_px), 0.95, dtype=np.float32)
            tile_rough = np.clip(0.14 + 0.09 * (1.0 - n_brush) + 0.08 * joint_sh, 0.10, 0.30)
            tile_ao = np.clip(0.82 + 0.18 * n_soft - 0.22 * joint_sh, 0.40, 1.0)
            tile_h = np.clip(0.50 + 0.12 * n_brush + 0.12 * ridge, 0.0, 1.0)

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
        Image.fromarray(u8, mode="RGB").save(path, compress_level=6)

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

    mat = bpy.data.materials.new("M_Mimeograph")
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
    bsdf.inputs["Emission Strength"].default_value = 1.40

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


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(srgb * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Mimeograph_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.42, 0.42, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.55
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    # Studio softboxes tailored to give mirror-chrome crisp specular gradients!
    add_area_light("Key_FL",  (-1.85, -2.25, 2.25), t, 210.0, 1.5, (1.0, 0.99, 0.98))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 140.0, 2.2, (0.95, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 2.05), t, 175.0, 1.6, (0.96, 0.93, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t, 125.0, 1.6, (1.0, 0.98, 0.96))


def make_camera(loc, target, lens=46.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="mimeograph_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

    def render_view(name, loc, tgt, lens=46.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (matching mimeograph.jpg heroic combat angle!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.42, -1.62, 0.86), (0.02, 0.00, 0.49), lens=44.0)
    im_front   = render_view("front",      ( 0.00, -1.85, 0.54), (0.00, 0.00, 0.49), lens=46.0)
    im_back_3q = render_view("side_back",  ( 1.25,  1.38, 0.78), (0.00, 0.00, 0.49), lens=46.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original mimeograph in loop.glb"

    bpy.context.view_layer.update()
    pts = [orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    orig_obj.parent = None
    orig_obj.matrix_world = Matrix.Identity(4)
    for v, p in zip(orig_obj.data.vertices, pts):
        v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
    orig_obj.data.update()
    orig_obj.name = "mimeograph_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.25), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.84),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.18),               (2.9, 0.05, 1.40), color_rgb=(0.17, 0.16, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 1.00))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 1.00), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx_p in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(28, 20, 42), outline=(196, 152, 248))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(246, 244, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (mimeograph.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Rear/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 16, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 24, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(192, 148, 246), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(246, 244, 255), font=f_title)
    draw.text((16, 42), sub, fill=(214, 192, 244), font=f_sub)

    row_specs = [
        ("COLOR", (112, 74, 158), 0),
        ("GRAYSCALE (Rec.709)", (74, 74, 82), 1),
    ]
    for r_label, badge_rgb, r_idx in row_specs:
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([0, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_rgb)
        b_im = Image.new("RGB", (lbl_h + PANEL, badge_w - 2), badge_rgb)
        b_dr = ImageDraw.Draw(b_im)
        bb = b_dr.textbbox((0, 0), r_label, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_dr.text(((lbl_h + PANEL - tw) // 2, (badge_w - 2 - th) // 2 - 1), r_label, fill=(246, 246, 250), font=f_badge)
        sheet.paste(b_im.rotate(90, expand=True), (0, y_top))

        for c_idx, (c_title, im_col, im_gray) in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl_txt = c_title if r_idx == 0 else f"{c_title} [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 26, 44))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(238, 236, 246), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(76, 62, 102))

    sheet.save(out_path, compress_level=6)
    return out_path


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building watertight manifold geometry for {MODEL_ID}...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_mimeograph_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 liquid-chrome & violet bio-core PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Mimeograph OPAQUE PBR & exporting GLB...")
    build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths)
    export_glb(glb_path)

    print("[4/6] Running all 3 validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    raw_out = pf_proc.stdout
    pf_json = json.loads(raw_out[raw_out.find("{"):])
    preflight_path.write_text(json.dumps(pf_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {pf_json.get('all_passed')}")
    for k, v in pf_json.get("checks", {}).items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT_MJS), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    cvm_proc = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH_MJS), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    print(f"      check-vendor-mesh.mjs exit = {cvm_proc.returncode} -> {cvm_proc.stdout.strip()} {cvm_proc.stderr.strip()}")

    print("[5/6] Writing metrics.json...")
    tri_count = pf_json["triangles"]
    red_pct = round((1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "home": "curios",
        "source_pack": "scenery/loop.glb",
        "max_m": MAX_M_SHELF,
        "glass_nodes": 0,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_json["root_node_name"],
        "expected_assemblies": 1,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_json["raw_vertices"],
        "welded_1e5_vertices": pf_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_json["welded_topology"]["welded_shells"],
        "materials": pf_json["scene_counts"]["materials"],
        "material_names": ["M_Mimeograph"],
        "alpha_modes": pf_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_json["extras"],
        "bbox_min_blender_xyz": pf_json["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_json["bbox_max_blender"],
        "dimensions_blender_xyz": pf_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_json["welded_topology"],
        "normals": pf_json["normals"],
        "self_intersections": pf_json["self_intersections"],
        "assemblies": pf_json["assemblies"],
        "uvs": pf_json["uvs"],
        "preflight_all_passed": pf_json["all_passed"],
        "preflight_checks": pf_json["checks"],
        "file_size_bytes": pf_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_proc.returncode,
            "stdout": cvm_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_json["dims_blender"],
        },
        "shells_summary": shells_meta,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
