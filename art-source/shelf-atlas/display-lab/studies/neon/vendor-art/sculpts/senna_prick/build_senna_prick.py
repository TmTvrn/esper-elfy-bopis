#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (`bpy`) builder for **Senna Prick** (`senna_prick`, Gallery #581, Charms).

Builds a crisp, ultra-charming, low-poly **OPAQUE PBR** replacement sculpt (~2,480 tris — ~64.5%
reduction from `scenery/attic.glb`'s `6,994` raw tris!) preserving every iconic detail from
`casting/refs/senna_prick.jpg` and matching `attic.glb`'s shelf footprint (`max_m: 0.631`):
  - Lush layered upside-down flower-bud lower body (smooth cream-to-berry-pink petal core wrapped
    by 6 sculpted overlapping lotus petals and 6 downward-pointing pale-mint calyx sepals resting
    cleanly on `Z_min = 0.000`)
  - Slender botanical stem waist & scalloped dusty-rose 6-petal capelet with upturned rose collar
    lapels clasped by a faceted square emerald-jade gemstone brooch
  - Adorable mischievously tilted celadon-mint heart-cheeked head with huge dark obsidian-plum eyes
    housing blazing 4-point hot-magenta star pupils, winged lashes, olive brows, rosy cheek blush,
    cheeky smirk, and tiny 3D magenta tongue
  - Twin long sweeping pale-green leaf-tendril hair/ears arching from a heart-shaped crown part down
    past the waist, cinched by twin 3D dusty-rose ribbon bows above plump teardrop leaf tips
  - Expressive asymmetric arms: left hand cradling her cheek coyly; right arm raised with a glossy
    pink beaded wrist bracelet and 4 splayed fingertips radiating a dramatic sunburst fan of **6
    glowing hot-magenta poison needles** tipped with curled nectar droplets!

Strict Save Sparky / Neon Vendor Sculpt contract:
  - 1 OPAQUE PBR draw call (`M_SennaPrick`), 4x1024x1024 packed PNGs (albedo, ORM, normal, emissive)
  - Guaranteed >= 15px disjoint UV gutters with 6px dilation bleed (`0` UV overlaps, `0` OOB)
  - Exact root node `"senna_prick"`, `extras: {"model": "senna_prick", "study": "neon-vendor-sculpts",
    "expected_assemblies": 1}`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Passes ALL THREE mandatory validators (`check-sculpt.mjs`, `check-vendor-mesh.mjs`, `neon_preflight.py`)
  - Renders 2x5 Cycles CPU Khronos PBR Neutral proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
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
MODEL_ID = "senna_prick"
DISPLAY_NAME = "Senna Prick"
GALLERY_ID = 581
CATEGORY = "Charms"
HOME = "charms"
SOURCE_PACK = "scenery/attic.glb"
MAX_M = 0.631
ORIGINAL_TRIS = 6994
ORIGINAL_DIMS = [0.812, 0.6353, 1.0]

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
REF_IMG_PATH = DISPLAY_LAB / "casting/refs/senna_prick.jpg"
SOURCE_PACK_PATH = DISPLAY_LAB / SOURCE_PACK
PREFLIGHT_SCRIPT = DISPLAY_LAB / "studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

GLB_PATH = SCRIPT_DIR / f"{MODEL_ID}.glb"
TEX_DIR = SCRIPT_DIR / "textures"
PREFLIGHT_PATH = SCRIPT_DIR / "preflight.json"
METRICS_PATH = SCRIPT_DIR / "metrics.json"
PROOF_PATH = SCRIPT_DIR / "proof_sheet.png"

TEX_RES = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Vectorized Noise & Math Helpers
# ---------------------------------------------------------------------------
def _hash2(ix: np.ndarray, iy: np.ndarray, seed: int) -> np.ndarray:
    n = ix * 374761393 + iy * 668265263 + seed * 1442695041
    n = (n ^ (n >> 13)) * 1274126177
    n = n ^ (n >> 16)
    return (n & 0x7FFFFFFF).astype(np.float32) / float(0x7FFFFFFF)


def value_noise_2d(u: np.ndarray, v: np.ndarray, fu: float, fv: float, seed: int) -> np.ndarray:
    x = u * fu
    y = v * fv
    ix = np.floor(x).astype(np.int64)
    iy = np.floor(y).astype(np.int64)
    fx = (x - ix).astype(np.float32)
    fy = (y - iy).astype(np.float32)
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = _hash2(ix, iy, seed)
    n10 = _hash2(ix + 1, iy, seed)
    n01 = _hash2(ix, iy + 1, seed)
    n11 = _hash2(ix + 1, iy + 1, seed)
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def fbm_2d(u: np.ndarray, v: np.ndarray, fu: float, fv: float, octaves: int = 3, seed: int = 0) -> np.ndarray:
    total = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    norm = 0.0
    f_u, f_v = fu, fv
    for o in range(octaves):
        total += amp * value_noise_2d(u, v, f_u, f_v, seed + o * 97)
        norm += amp
        amp *= 0.5
        f_u *= 2.0
        f_v *= 2.0
    return total / norm


def smoothstep(e0: float, e1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - e0) / max(e1 - e0, 1e-6), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# Disjoint 60-Tile UV Atlas Layout (Strict >= 15px gutters for 6px dilation!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    7-row disjoint UV atlas covering all 60 watertight shells with guaranteed >= 15px
    clear gutters between every pair of UV islands and >= 12px outer border margin!
    """
    m = 0.012
    gap_v = 0.015
    layout = {}

    def pack_row(names: list, weights: list, v0: float, v1: float, gap_u: float = 0.0155):
        avail = 1.0 - 2.0 * m - gap_u * (len(names) - 1)
        wsum = sum(weights)
        u = m
        for name, w in zip(names, weights):
            du = avail * (w / wsum)
            layout[name] = (u, v0, u + du, v1)
            u += du + gap_u

    # Row heights summing to 1.0 - 2*0.012 - 6*0.015 = 0.886
    rows_h = [0.210, 0.130, 0.120, 0.116, 0.110, 0.100, 0.100]
    v_top = 1.0 - m
    v_bands = []
    for h in rows_h:
        v_bot = v_top - h
        v_bands.append((v_bot, v_top))
        v_top = v_bot - gap_v

    # Row 1 (5 hero tiles: large head tile for razor-sharp star-eyes & cheeky smirk!)
    pack_row(
        ["head", "bulb_core", "ear_r", "ear_l", "waist_neck"],
        [1.55, 1.15, 0.90, 0.90, 0.65],
        *v_bands[0], gap_u=0.016,
    )
    # Row 2 (8 tiles: 6 outer lotus petals + 2 front capelet petals)
    pack_row(
        [f"petal_{i}" for i in range(6)] + ["cape_0", "cape_1"],
        [1.0] * 8,
        *v_bands[1], gap_u=0.0155,
    )
    # Row 3 (8 tiles: 4 remaining capelet petals + 2 collar lapels + beaded bracelet + emerald brooch)
    pack_row(
        [f"cape_{i}" for i in range(2, 6)] + ["collar_r", "collar_l", "bracelet_r", "brooch"],
        [1.0] * 8,
        *v_bands[2], gap_u=0.0155,
    )
    # Row 4 (10 tiles: 6 mint calyx sepals + right arm & left upper arm)
    pack_row(
        [f"calyx_{i}" for i in range(6)] + ["uarm_r", "farm_r", "hand_r", "uarm_l"],
        [1.0] * 10,
        *v_bands[3], gap_u=0.0155,
    )
    # Row 5 (10 tiles: left forearm/hand, cheeky tongue, right bow 5 parts, left bow knot & loop_a)
    pack_row(
        ["farm_l", "hand_l", "tongue", "bow_r_knot", "bow_r_la", "bow_r_lb", "bow_r_ta", "bow_r_tb", "bow_l_knot", "bow_l_la"],
        [1.0] * 10,
        *v_bands[4], gap_u=0.0155,
    )
    # Row 6 (10 tiles: remaining left bow 3 parts + 4 delicate right fingertips + 3 poison needles)
    pack_row(
        ["bow_l_lb", "bow_l_ta", "bow_l_tb"] + [f"finger_r{i}" for i in range(4)] + [f"needle_{i}" for i in range(3)],
        [1.0] * 10,
        *v_bands[5], gap_u=0.0155,
    )
    # Row 7 (9 tiles: 3 poison needles + 6 glossy curled nectar droplets)
    pack_row(
        [f"needle_{i}" for i in range(3, 6)] + [f"drop_{i}" for i in range(6)],
        [1.0] * 9,
        *v_bands[6], gap_u=0.0155,
    )

    return layout


def verify_atlas_gutters(layout: dict, tex_res: int, bleed_px: int):
    items = list(layout.items())
    min_gap_px = 1e9
    for name, (u0, v0, u1, v1) in items:
        assert 0.0 <= u0 < u1 <= 1.0 and 0.0 <= v0 < v1 <= 1.0, f"OOB tile {name}"
        border = min(u0, 1.0 - u1, v0, 1.0 - v1) * tex_res
        assert border >= bleed_px, f"Tile {name} border {border:.1f}px < bleed {bleed_px}px"
    for i in range(len(items)):
        n1, (a0, b0, a1, b1) = items[i]
        for j in range(i + 1, len(items)):
            n2, (c0, d0, c1, d1) = items[j]
            dx = max(0.0, max(c0 - a1, a0 - c1))
            dy = max(0.0, max(d0 - b1, b0 - d1))
            gap = max(dx, dy) * tex_res
            assert gap >= 2.0 * bleed_px + 1.0, f"Tiles {n1} & {n2} gap {gap:.1f}px < {2*bleed_px+1}px"
            min_gap_px = min(min_gap_px, gap)
    return min_gap_px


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

    @staticmethod
    def _signed_volume(pts: list, tris: list) -> float:
        vol = 0.0
        for a, b, c in tris:
            vol += pts[a].dot(pts[b].cross(pts[c])) / 6.0
        return vol

    def _add_shell(self, name: str, role: str, pts: list, tris: list, uvs: list, smooth: list):
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
            vol = -vol
        assert vol > 1e-10, f"Degenerate zero-volume shell {name}: {vol}"

        u0, v0, u1, v1 = self.layout[name]
        pad_u = 1.5 / TEX_RES
        pad_v = 1.5 / TEX_RES
        iu0, iv0 = u0 + pad_u, v0 + pad_v
        idu, idv = (u1 - u0) - 2.0 * pad_u, (v1 - v0) - 2.0 * pad_v

        base = len(self.verts)
        self.verts.extend(pts)
        for (a, b, c), (ua, ub, uc), sm in zip(tris, uvs, smooth):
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
        bot_cap_pt: Vector = None,
        top_cap_pt: Vector = None,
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

        c_bot = bot_cap_pt if bot_cap_pt is not None else (sum(rings_pts[0], Vector((0.0, 0.0, 0.0))) / n_seg)
        c_top = top_cap_pt if top_cap_pt is not None else (sum(rings_pts[-1], Vector((0.0, 0.0, 0.0))) / n_seg)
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
    n_seg: int = 6,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    squircle_p: float = 2.0,
    phase: float = 0.0,
    bot_tip: Vector = None,
    top_tip: Vector = None,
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

    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=cap_uv_band,
        bot_cap_pt=bot_tip, top_cap_pt=top_tip,
    )


def build_ovoid(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 8,
    n_rings: int = 4,
    flat_caps: bool = False,
    flat_all: bool = False,
    chin_taper: float = 0.0,
    heart_brow: float = 0.0,
):
    """Smooth ovoid with optional botanical heart-chin taper and crown brow dip (u=0.5 faces -Y!)."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        # Subtle cute chin taper on lower hemisphere
        taper_x = 1.0 - chin_taper * max(0.0, -sp) ** 1.4
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            x = rx * cp * ca * taper_x
            y = ry * cp * sa
            z = rz * sp
            if heart_brow > 0.0 and sp > 0.25:
                # Soft heart-shaped twin-arch dimple at top front center
                front_w = max(0.0, -sa)
                center_w = math.exp(-((ca * 2.5) ** 2))
                z -= heart_brow * max(0.0, (sp - 0.25) / 0.75) * front_w * center_w
            ring.append(center + rot @ Vector((x, y, z)))
        rings.append(ring)
    bot_pt = center + rot @ Vector((0.0, 0.0, -rz * 0.99))
    top_pt = center + rot @ Vector((0.0, 0.0, +rz * 0.99))
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.05,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


def build_beveled_gem(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    half_dims: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    bevel: float = 0.72,
):
    """Crisp faceted emerald-jade brooch gem (24 tris, flat-shaded facets!)."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    hx, hy, hz = half_dims
    rings = []
    for y_s, xz_s in [(-1.0, bevel), (0.0, 1.0), (+1.0, bevel)]:
        ring = []
        for s in range(4):
            ang = math.pi * 0.25 + 0.5 * math.pi * s
            cx = math.copysign(1.0, math.cos(ang))
            cz = math.copysign(1.0, math.sin(ang))
            p = Vector((hx * xz_s * cx, hy * y_s, hz * xz_s * cz))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=True, cap_uv_band=0.08)


def build_petal_shell(
    mb: MeshBuilder,
    name: str,
    role: str,
    spine_pts: list,
    width_list: list,
    thick_list: list,
    outward_hint: Vector,
    n_seg: int = 6,
    flat_all: bool = False,
    top_tip: Vector = None,
    bot_tip: Vector = None,
):
    """Sculpted curved botanical petal / sepal / ribbon tail shell with outward-facing normal hint."""
    n = len(spine_pts)
    rings = []
    oh = outward_hint.normalized()
    for i in range(n):
        if i == 0:
            t = (spine_pts[1] - spine_pts[0]).normalized()
        elif i == n - 1:
            t = (spine_pts[-1] - spine_pts[-2]).normalized()
        else:
            t = (spine_pts[i + 1] - spine_pts[i - 1]).normalized()
        fn = (oh - t * oh.dot(t))
        if fn.length < 1e-5:
            fn = Vector((0.0, -1.0, 0.0))
        fn.normalize()
        side = t.cross(fn).normalized()
        hw, ht = width_list[i], thick_list[i]
        ring = []
        for s in range(n_seg):
            ang = math.pi + 2.0 * math.pi * s / n_seg
            # Slight concave-cup curvature on petal width
            sa = math.sin(ang)
            ca = math.cos(ang)
            cup = -0.18 * ht * (sa * sa)
            ring.append(spine_pts[i] + side * (hw * sa) + fn * (ht * ca + cup))
        rings.append(ring)
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=True, flat_all=flat_all, cap_uv_band=0.05,
        bot_cap_pt=bot_tip, top_cap_pt=top_tip,
    )


# ---------------------------------------------------------------------------
# Sculpt Senna Prick Geometry (Canonical -Y facing, botanical charm creature!)
# ---------------------------------------------------------------------------
def build_senna_prick_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. LUSH UPSIDE-DOWN LOTUS FLOWER-BUD BULB (`bulb_core`, `petal_0..5`, `calyx_0..5`)
    # Resting cleanly on its pointed berry-rose apex at Z = 0.000!
    bulb_specs = [
        (0.030, 0.048, 0.048),  # 0: near pointed rosy apex
        (0.105, 0.145, 0.142),  # 1: lower belly curve
        (0.205, 0.205, 0.198),  # 2: fullest plush lotus-bulb waist
        (0.305, 0.186, 0.180),  # 3: upper petal shoulder
        (0.388, 0.118, 0.115),  # 4: tapering under green calyx
        (0.445, 0.068, 0.066),  # 5: neck into slender stem waist
    ]
    bulb_rings = []
    n_seg_b = 12
    for bz, rx, ry in bulb_specs:
        ring = []
        for s in range(n_seg_b):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_b
            ring.append(Vector((rx * math.cos(ang), ry * math.sin(ang), bz)))
        bulb_rings.append(ring)
    mb.add_lofted_tube(
        "bulb_core", "lotus_bulb", bulb_rings,
        flat_caps=False, flat_all=False, cap_uv_band=0.05,
        bot_cap_pt=Vector((0.0, 0.0, 0.000)),
        top_cap_pt=Vector((0.0, 0.0, 0.468)),
    )

    # 6 Overlapping Sculpted Curved Lotus Petals hugging the bulb from upper shoulder down to pointed rosy tips!
    for pi in range(6):
        ang = -math.pi * 0.5 + math.radians(14.0) + pi * (2.0 * math.pi / 6.0)
        ca, sa = math.cos(ang), math.sin(ang)
        out_dir = Vector((ca, sa, -0.15)).normalized()
        rad_dir = Vector((ca, sa, 0.0))
        # Subtle alternation of radial stand-off so adjacent petals layer cleanly
        r_off = 0.008 if (pi % 2 == 0) else 0.002
        p_pts = [
            rad_dir * (0.112 + r_off) + Vector((0.0, 0.0, 0.372)),
            rad_dir * (0.192 + r_off) + Vector((0.0, 0.0, 0.285)),
            rad_dir * (0.214 + r_off) + Vector((0.0, 0.0, 0.182)),
            rad_dir * (0.140 + r_off) + Vector((0.0, 0.0, 0.082)),
        ]
        tip_pt = rad_dir * (0.048 + r_off) + Vector((0.0, 0.0, 0.012))
        build_petal_shell(
            mb, f"petal_{pi}", "lotus_petal",
            p_pts,
            width_list=[0.046, 0.082, 0.094, 0.048],
            thick_list=[0.018, 0.024, 0.024, 0.014],
            outward_hint=out_dir, n_seg=6, flat_all=False,
            top_tip=tip_pt,
        )

    # 6 Pointed Pale-Mint-Green Calyx Sepal Leaves cascading downward from waist over top of petals!
    for ci in range(6):
        ang = -math.pi * 0.5 + math.radians(44.0) + ci * (2.0 * math.pi / 6.0)
        ca, sa = math.cos(ang), math.sin(ang)
        rad_dir = Vector((ca, sa, 0.0))
        out_dir = Vector((ca, sa, 0.35)).normalized()
        c_pts = [
            rad_dir * 0.064 + Vector((0.0, 0.0, 0.456)),
            rad_dir * 0.125 + Vector((0.0, 0.0, 0.398)),
            rad_dir * 0.186 + Vector((0.0, 0.0, 0.326)),
        ]
        tip_pt = rad_dir * 0.210 + Vector((0.0, 0.0, 0.275))
        build_petal_shell(
            mb, f"calyx_{ci}", "mint_leaf",
            c_pts,
            width_list=[0.036, 0.056, 0.032],
            thick_list=[0.014, 0.016, 0.009],
            outward_hint=out_dir, n_seg=4, flat_all=False,
            top_tip=tip_pt,
        )

    # 2. SLENDER BOTANICAL STEM WAIST/NECK (`waist_neck`), 6-PETAL ROSE CAPELET (`cape_0..5`),
    #    UPTURNED COLLAR (`collar_r/l`) & EMERALD BROOCH (`brooch`)!
    build_ptf_tube(
        mb, "waist_neck", "mint_skin",
        [
            Vector((0.000, 0.000, 0.415)),
            Vector((0.000, 0.000, 0.495)),
            Vector((0.002, -0.002, 0.585)),
            Vector((0.006, -0.006, 0.652)),
            Vector((0.012, -0.008, 0.710)),
        ],
        [(0.072, 0.068), (0.062, 0.058), (0.082, 0.070), (0.044, 0.042), (0.048, 0.046)],
        n_seg=8, flat_caps=True, flat_all=False,
    )

    # 6 Overlapping Scalloped Dusty-Rose Velvet Capelet Petals fanning gracefully from shoulders!
    cape_angles_deg = [-122.0, -58.0, -162.0, -18.0, +145.0, +35.0]
    for ci, deg in enumerate(cape_angles_deg):
        ang = math.radians(deg)
        ca, sa = math.cos(ang), math.sin(ang)
        rad_dir = Vector((ca, sa, 0.0))
        out_dir = Vector((ca, sa, 0.42)).normalized()
        r_lay = 0.010 if ci in (0, 1) else 0.000
        # Front petals sweep gracefully slightly higher/wider; side/back flare out softly
        drop_z = 0.468 if ci in (0, 1) else 0.452
        reach = 0.215 if ci in (2, 3) else 0.188
        cp_pts = [
            rad_dir * (0.045 + r_lay) + Vector((0.0, 0.0, 0.625)),
            rad_dir * (0.125 + r_lay) + Vector((0.0, 0.0, 0.562)),
            rad_dir * (reach + r_lay) + Vector((0.0, 0.0, drop_z)),
        ]
        tip_pt = rad_dir * (reach + 0.018 + r_lay) + Vector((0.0, 0.0, drop_z - 0.018))
        build_petal_shell(
            mb, f"cape_{ci}", "rose_cape",
            cp_pts,
            width_list=[0.046, 0.095, 0.088],
            thick_list=[0.014, 0.016, 0.012],
            outward_hint=out_dir, n_seg=6, flat_all=False,
            top_tip=tip_pt,
        )

    # Twin Upturned Rose-Pink Scalloped Collar Lapels flanking her slender neck (flat_all=True -> 0 opposing normals!)
    for side, tag in [(-1.0, "r"), (+1.0, "l")]:
        c_pts = [
            Vector((side * 0.020, -0.044, 0.616)),
            Vector((side * 0.056, -0.022, 0.650)),
            Vector((side * 0.046, +0.026, 0.664)),
        ]
        build_petal_shell(
            mb, f"collar_{tag}", "rose_cape",
            c_pts,
            width_list=[0.024, 0.036, 0.026],
            thick_list=[0.013, 0.014, 0.012],
            outward_hint=Vector((side * 0.7, -0.5, 0.35)),
            n_seg=6, flat_all=True,
        )

    # Faceted Square Emerald-Jade Gemstone Brooch clasped boldly at center front throat!
    build_beveled_gem(
        mb, "brooch", "emerald_gem",
        center=Vector((0.004, -0.098, 0.606)),
        half_dims=(0.035, 0.022, 0.035),
        rot_euler=(math.radians(-10.0), 0.0, math.radians(-4.0)),
        bevel=0.68,
    )

    # 3. ADORABLE MISCHIEVOUS CELADON-MINT HEAD (`head`), CHEEKY TONGUE (`tongue`),
    #    TWIN SWEEPING LEAF-TENDRIL EARS (`ear_r/l`) & DUSTY-ROSE RIBBON BOWS!
    HEAD_C = Vector((0.048, -0.022, 0.778))
    HEAD_EULER = (math.radians(-6.0), math.radians(+13.0), math.radians(-8.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    def hp(lx, ly, lz):
        return HEAD_C + (HEAD_ROT @ Vector((lx, ly, lz)))

    # Smooth plump heart-cheeked head (16 seg x 8 rings for silky curvature & crisp face UVs!)
    build_ovoid(
        mb, "head", "senna_face",
        center=HEAD_C, radii=(0.148, 0.132, 0.128),
        rot_euler=HEAD_EULER, n_seg=16, n_rings=8,
        flat_caps=False, flat_all=False,
        chin_taper=0.22, heart_brow=0.024,
    )

    # Cute tiny 3D hot-pink cheeky tongue peeking out from her mischievous smile!
    build_ovoid(
        mb, "tongue", "pink_tongue",
        center=hp(0.012, -0.120, -0.056),
        radii=(0.013, 0.018, 0.020),
        rot_euler=(HEAD_EULER[0] + math.radians(24.0), HEAD_EULER[1], HEAD_EULER[2]),
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )

    # Twin Long Silky-Arched Pale-Green Leaf-Tendril Hair/Ears (`ear_r`, `ear_l` — 10 smooth rings each!)
    # Sweeping in rounded heart-arches above the crown -> graceful botanical S-curve ->
    # pinched ribbon waist -> plump pointed teardrop leaf bud cleanly flanking the lotus bulb!
    ear_r_pts = [
        hp(-0.008,  0.002, 0.104),  # 0: crown heart-part root
        hp(-0.054,  0.008, 0.172),  # 1: rising smoothly from heart part
        hp(-0.118,  0.018, 0.194),  # 2: rounded high arch peak
        hp(-0.178,  0.032, 0.158),  # 3: curving gracefully downward
        hp(-0.222,  0.046, 0.058),  # 4: sweeping behind right shoulder
        hp(-0.268,  0.052, -0.095), # 5: trailing behind right arm
        hp(-0.348,  0.044, -0.248), # 6: soft botanical S-curve outward-left
        hp(-0.435,  0.032, -0.378), # 7: curving down to bow waist
        hp(-0.468,  0.026, -0.448), # 8: pinched ribbon-bow waist!
        hp(-0.478,  0.022, -0.542), # 9: plump teardrop leaf bud belly!
    ]
    ear_r_rxy = [
        (0.044, 0.034),
        (0.050, 0.032),
        (0.054, 0.030),
        (0.050, 0.026),
        (0.044, 0.023),
        (0.040, 0.021),
        (0.038, 0.020),
        (0.034, 0.019),
        (0.018, 0.016),  # pinched waist where rose bow ties!
        (0.044, 0.036),  # plump leaf-bud swelling!
    ]
    ear_r_tip = hp(-0.486, 0.018, -0.630)
    build_ptf_tube(
        mb, "ear_r", "mint_leaf",
        ear_r_pts, ear_r_rxy, n_seg=8,
        up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=False, flat_all=False,
        top_tip=ear_r_tip,
    )

    ear_l_pts = [
        hp(+0.008,  0.002, 0.104),  # 0: crown heart-part root
        hp(+0.056,  0.008, 0.165),  # 1: rising smoothly from heart part
        hp(+0.118,  0.016, 0.182),  # 2: rounded high arch peak
        hp(+0.172,  0.028, 0.135),  # 3: curving beside left cheek
        hp(+0.205,  0.036, 0.018),  # 4: flowing down past left shoulder
        hp(+0.232,  0.036, -0.135), # 5: gentle curve outward clear of cape
        hp(+0.285,  0.028, -0.295), # 6: curving gracefully clear of lotus bulb!
        hp(+0.335,  0.022, -0.425), # 7: descending to bow waist
        hp(+0.352,  0.018, -0.492), # 8: pinched ribbon-bow waist (clear of bulb!)
        hp(+0.345,  0.016, -0.582), # 9: plump teardrop leaf bud belly!
    ]
    ear_l_rxy = [
        (0.044, 0.034),
        (0.048, 0.031),
        (0.052, 0.029),
        (0.048, 0.025),
        (0.042, 0.022),
        (0.039, 0.020),
        (0.036, 0.019),
        (0.032, 0.018),
        (0.018, 0.016),  # pinched waist where rose bow ties!
        (0.042, 0.034),  # plump leaf-bud swelling!
    ]
    ear_l_tip = hp(+0.328, 0.012, -0.665)
    build_ptf_tube(
        mb, "ear_l", "mint_leaf",
        ear_l_pts, ear_l_rxy, n_seg=8,
        up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=False, flat_all=False,
        top_tip=ear_l_tip,
    )

    # Helper to build adorable 5-shell 3D dusty-rose ribbon bows tied around each leaf-ear pinch!
    def build_ribbon_bow(prefix: str, center: Vector, yaw_deg: float, roll_deg: float):
        R_b = Euler((0.0, math.radians(roll_deg), math.radians(yaw_deg)), "XYZ").to_matrix()

        def bp(lx, ly, lz):
            return center + (R_b @ Vector((lx, ly, lz)))

        # Center knot cinched around the ear waist
        build_ovoid(
            mb, f"{prefix}_knot", "rose_ribbon",
            center=bp(0.0, -0.012, 0.0), radii=(0.028, 0.024, 0.024),
            rot_euler=(0.0, math.radians(roll_deg), math.radians(yaw_deg)),
            n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
        )
        # Twin puffy bow wings (`la`, `lb`)
        for sgn, ltag in [(-1.0, "la"), (+1.0, "lb")]:
            build_petal_shell(
                mb, f"{prefix}_{ltag}", "rose_ribbon",
                [bp(sgn * 0.014, -0.012, 0.0), bp(sgn * 0.058, -0.022, 0.014), bp(sgn * 0.088, -0.016, 0.002)],
                width_list=[0.016, 0.036, 0.026],
                thick_list=[0.012, 0.016, 0.012],
                outward_hint=(R_b @ Vector((0.0, -1.0, 0.2))),
                n_seg=4, flat_all=False,
            )
        # Twin fluttering notched ribbon tails (`ta`, `tb`) hanging gracefully downward!
        for sgn, ttag in [(-1.0, "ta"), (+1.0, "tb")]:
            build_petal_shell(
                mb, f"{prefix}_{ttag}", "rose_ribbon",
                [bp(sgn * 0.010, -0.014, -0.008), bp(sgn * 0.044, -0.020, -0.068), bp(sgn * 0.064, -0.015, -0.125)],
                width_list=[0.016, 0.022, 0.014],
                thick_list=[0.008, 0.007, 0.005],
                outward_hint=(R_b @ Vector((0.0, -1.0, 0.0))),
                n_seg=4, flat_all=False,
            )

    build_ribbon_bow("bow_r", ear_r_pts[8], yaw_deg=-10.0, roll_deg=-12.0)
    build_ribbon_bow("bow_l", ear_l_pts[8], yaw_deg=+14.0, roll_deg=+14.0)

    # 4. EXPRESSIVE ASYMMETRIC ARMS, GLOSSY PINK BEADED BRACELET & 6 GLOWING POISON NEEDLES!
    # Character's RIGHT arm (-X, viewer's LEFT): gracefully raised outward-upward displaying poison-needle fan!
    elbow_r = Vector((-0.185, -0.015, 0.562))
    wrist_r = Vector((-0.282, -0.052, 0.688))
    palm_r = wrist_r + Vector((-0.022, -0.012, 0.028))
    build_ptf_tube(
        mb, "uarm_r", "mint_skin",
        [Vector((-0.055, 0.000, 0.588)), Vector((-0.122, -0.008, 0.568)), elbow_r],
        [(0.026, 0.025), (0.024, 0.023), (0.024, 0.023)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Extend forearm smoothly right into palm_r so `farm_r` and `hand_r` intersect solidly (1 connected assembly!)
    build_ptf_tube(
        mb, "farm_r", "mint_skin",
        [Vector((-0.178, -0.016, 0.568)), Vector((-0.232, -0.036, 0.628)), wrist_r.lerp(palm_r, 0.65)],
        [(0.024, 0.023), (0.023, 0.022), (0.022, 0.021)],
        n_seg=6, flat_caps=True, flat_all=False,
    )

    # Glossy Translucent-Look Pink Pearl Beaded Wrist Bracelet (`bracelet_r` — 8 sculpted pearl lobes in 1 closed loop!)
    w_axis = (wrist_r - elbow_r).normalized()
    w_ref = Vector((0.0, -1.0, 0.0))
    w_u = (w_ref - w_axis * w_ref.dot(w_axis)).normalized()
    w_v = w_axis.cross(w_u).normalized()
    br_center = wrist_r - w_axis * 0.024
    br_rings = []
    n_br = 16  # 8 beads = 2 rings per bead (crest & pinch!)
    n_bc = 5
    for i in range(n_br):
        ang = 2.0 * math.pi * i / n_br
        ca, sa = math.cos(ang), math.sin(ang)
        rad_dir = w_u * ca + w_v * sa
        bc = br_center + rad_dir * 0.034
        bead_r = 0.0175 if (i % 2 == 0) else 0.0095
        ring = []
        for s in range(n_bc):
            phi = 2.0 * math.pi * s / n_bc
            ring.append(bc + rad_dir * (bead_r * math.cos(phi)) + w_axis * (bead_r * math.sin(phi)))
        br_rings.append(ring)
    mb.add_closed_loop_tube("bracelet_r", "pink_pearl", br_rings, flat_all=False)

    # Graceful Upturned Right Palm (`hand_r`) + 4 Delicate Tapered Fingertips (`finger_r0..3`)
    build_ovoid(
        mb, "hand_r", "mint_skin",
        center=palm_r, radii=(0.038, 0.024, 0.034),
        rot_euler=(math.radians(-10.0), math.radians(-24.0), math.radians(-14.0)),
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )
    finger_specs = [
        (Vector((-0.026, -0.004, 0.016)), Vector((-0.074, -0.014, 0.056))),  # outer thumb/pinky
        (Vector((-0.012, -0.008, 0.020)), Vector((-0.044, -0.016, 0.084))),  # index
        (Vector((+0.006, -0.008, 0.020)), Vector((-0.006, -0.016, 0.092))),  # middle
        (Vector((+0.022, -0.004, 0.014)), Vector((+0.034, -0.012, 0.076))),  # ring
    ]
    for fi, (f_off, f_tip) in enumerate(finger_specs):
        p0 = palm_r + f_off
        p1 = palm_r + f_tip
        build_ptf_tube(
            mb, f"finger_r{fi}", "mint_skin",
            [p0, p0.lerp(p1, 0.72)],
            [(0.010, 0.009), (0.0055, 0.0055)],
            n_seg=4, flat_caps=False, flat_all=False,
            top_tip=p1,
        )

    # SIGNATURE SUNBURST FAN OF 6 GLOWING HOT-MAGENTA POISON NEEDLES (`needle_0..5`) +
    # CURLED DRIPPING NECTAR DROPLETS (`drop_0..5`) radiating from her raised right fingertips!
    # Every needle base penetrates cleanly into `palm_r` -> strictly 1 connected contact assembly!
    needle_angles_deg = [176.0, 152.0, 128.0, 104.0, 80.0, 56.0]
    needle_lengths    = [0.255, 0.285, 0.305, 0.312, 0.298, 0.275]
    for ni, (ndeg, nlen) in enumerate(zip(needle_angles_deg, needle_lengths)):
        rad = math.radians(ndeg)
        ndir = Vector((math.cos(rad), -0.14 * math.sin(rad) - 0.08, math.sin(rad))).normalized()
        n_base = palm_r + ndir * 0.014  # anchored solidly inside palm/fingers!
        n_mid  = n_base + ndir * (nlen * 0.45)
        n_tip  = n_base + ndir * nlen
        build_ptf_tube(
            mb, f"needle_{ni}", "magenta_needle",
            [n_base, n_mid, n_tip - ndir * 0.012],
            [(0.0058, 0.0058), (0.0100, 0.0100), (0.0048, 0.0048)],
            n_seg=4, flat_caps=False, flat_all=False,
            top_tip=n_tip,
        )
        # Glossy magenta poison nectar teardrop hanging cleanly from the needle tip (0° bend -> 0 crossings!)
        d_top = n_tip + Vector((-0.004, 0.0, +0.004))
        d_mid1 = d_top + Vector((-0.002, 0.0, -0.012))
        d_mid2 = d_top + Vector((-0.003, 0.0, -0.026))
        d_bot  = d_top + Vector((-0.003, 0.0, -0.040))
        build_ptf_tube(
            mb, f"drop_{ni}", "magenta_drop",
            [d_top, d_mid1, d_mid2],
            [(0.0065, 0.0065), (0.0125, 0.0125), (0.0148, 0.0148)],
            n_seg=5, flat_caps=False, flat_all=False,
            top_tip=d_bot,
        )

    # Character's LEFT arm (+X, viewer's RIGHT): coy cheek-resting pose cradling her tilted left jaw!
    elbow_l = Vector((+0.155, -0.042, 0.562))
    wrist_l = hp(+0.072, -0.072, -0.118)
    build_ptf_tube(
        mb, "uarm_l", "mint_skin",
        [Vector((+0.055, 0.000, 0.588)), Vector((+0.118, -0.018, 0.572)), elbow_l],
        [(0.026, 0.025), (0.024, 0.023), (0.024, 0.023)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "farm_l", "mint_skin",
        [Vector((+0.148, -0.044, 0.568)), Vector((+0.132, -0.068, 0.625)), wrist_l],
        [(0.024, 0.023), (0.023, 0.022), (0.021, 0.020)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Delicate left hand tucked sweetly against her tilted left cheek!
    build_petal_shell(
        mb, "hand_l", "mint_skin",
        [wrist_l, hp(+0.112, -0.088, -0.072), hp(+0.142, -0.068, -0.018)],
        width_list=[0.024, 0.032, 0.022],
        thick_list=[0.016, 0.015, 0.010],
        outward_hint=Vector((0.6, -0.8, 0.1)),
        n_seg=6, flat_all=False,
        top_tip=hp(+0.152, -0.055, +0.012),
    )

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
# Procedural 4x1024x1024 Botanical Pastel-Mint, Dusty-Rose & Neon-Magenta PBR Baker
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


def height_to_normal(height: np.ndarray, strength: float = 1.6) -> np.ndarray:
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
    Paint 4x1024x1024 botanical celadon-mint, dusty-rose velvet, emerald-jade & blazing
    hot-magenta PBR maps faithfully matching `senna_prick.jpg`:
    - Silky pale celadon-mint skin & subtle botanical veined leaf-ears
    - Crisp vector-sharp mischievous face on `head`: huge obsidian-plum winged almond eyes with
      glowing 4-pointed neon-magenta star pupils, olive brows, rosy blush, and sly dark smirk
    - Lush cream-to-raspberry-rose ombre lotus flower-bud petals with subtle botanical ribbing
    - Velvet dusty-rose capelet & satin ribbon bows + faceted emerald-jade throat gem brooch
    - Glossy translucent-look pink pearl bracelet + glowing hot-magenta poison needles & droplets!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.62, 0.74, 0.56), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.58, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    MINT_LIGHT   = np.array([0.78, 0.90, 0.72], dtype=np.float32)
    MINT_MID     = np.array([0.60, 0.76, 0.54], dtype=np.float32)
    MINT_DEEP    = np.array([0.42, 0.58, 0.38], dtype=np.float32)
    CREAM_PETAL  = np.array([0.86, 0.90, 0.78], dtype=np.float32)
    ROSE_LIGHT   = np.array([0.86, 0.44, 0.54], dtype=np.float32)
    ROSE_MID     = np.array([0.72, 0.26, 0.38], dtype=np.float32)
    ROSE_DEEP    = np.array([0.48, 0.13, 0.24], dtype=np.float32)
    BLUSH_PINK   = np.array([0.88, 0.56, 0.62], dtype=np.float32)
    DARK_PLUM    = np.array([0.07, 0.02, 0.05], dtype=np.float32)
    DARK_OLIVE   = np.array([0.24, 0.34, 0.20], dtype=np.float32)
    STAR_MAG     = np.array([0.96, 0.10, 0.52], dtype=np.float32)
    STAR_CORE    = np.array([1.00, 0.68, 0.88], dtype=np.float32)
    EMERALD_DARK = np.array([0.08, 0.44, 0.28], dtype=np.float32)
    EMERALD_HI   = np.array([0.36, 0.88, 0.62], dtype=np.float32)
    PEARL_PINK   = np.array([0.94, 0.52, 0.70], dtype=np.float32)
    PEARL_HI     = np.array([1.00, 0.84, 0.92], dtype=np.float32)
    NEEDLE_EDGE  = np.array([0.92, 0.06, 0.48], dtype=np.float32)
    NEEDLE_CORE  = np.array([1.00, 0.56, 0.84], dtype=np.float32)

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

        seed = 2300 + idx * 37
        soft_n = fbm_2d(U, V, 6.0, 6.0, 3, seed)
        fine_n = fbm_2d(U, V, 18.0, 18.0, 2, seed + 17)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.56, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "senna_face":
            # Silky celadon-mint skin base with gentle top-crown warmth and subtle soft shading
            base = MINT_MID * (1.0 - smoothstep(0.15, 0.85, V)[..., None]) + MINT_LIGHT * smoothstep(0.15, 0.85, V)[..., None]
            base = base * (0.95 + 0.08 * soft_n[..., None])

            # Soft rosy cheek blushes beneath both eyes!
            for ec_u in (0.352, 0.648):
                db = np.sqrt(((U - ec_u) / 0.058) ** 2 + ((V - 0.382) / 0.055) ** 2)
                blush = (1.0 - smoothstep(0.25, 1.0, db)) * 0.45
                base = base * (1.0 - blush[..., None]) + BLUSH_PINK * blush[..., None]

            # Two cute olive-green tilted dot eyebrows above the big eyes!
            for sgn, eb_u in [(-1.0, 0.440), (+1.0, 0.560)]:
                du = (U - eb_u)
                dv = (V - 0.728)
                ang = sgn * math.radians(24.0)
                ru = du * math.cos(ang) - dv * math.sin(ang)
                rv = du * math.sin(ang) + dv * math.cos(ang)
                dbrow = np.sqrt((ru / 0.012) ** 2 + (rv / 0.025) ** 2)
                brow = 1.0 - smoothstep(0.75, 1.05, dbrow)
                base = base * (1.0 - brow[..., None]) + DARK_OLIVE * brow[..., None]

            # TWO HUGE OBSIDIAN-PLUM ALMOND EYES WITH BLAZING 4-POINT HOT-MAGENTA STAR PUPILS!
            eye_em = np.zeros_like(base)
            eye_gloss = np.zeros_like(U)
            for sgn, eu in [(-1.0, 0.408), (+1.0, 0.592)]:
                du = (U - eu)
                dv = (V - 0.538)
                ang = sgn * math.radians(-12.0)
                ru = du * math.cos(ang) - dv * math.sin(ang)
                rv = du * math.sin(ang) + dv * math.cos(ang)
                # Large plump pointed almond eye matching senna_prick.jpg proportions!
                eu_n = ru / 0.080
                ev_n = rv / (0.128 * (1.0 - 0.28 * np.clip(np.abs(eu_n), 0.0, 1.0)))
                d_eye = np.sqrt(eu_n ** 2 + ev_n ** 2)
                eye_fill = 1.0 - smoothstep(0.92, 1.04, d_eye)

                # Bold winged dark upper eyeliner flick extending outward!
                lash_u = (ru - sgn * 0.014) / 0.092
                lash_v = (rv - 0.072 - 0.020 * (sgn * ru / 0.080)) / 0.026
                d_lash = np.sqrt(lash_u ** 2 + lash_v ** 2)
                lash = (1.0 - smoothstep(0.76, 1.04, d_lash)) * smoothstep(-0.02, 0.02, rv)

                # Deep berry-plum outer iris glow inside dark obsidian sclera
                iris_glow = (1.0 - smoothstep(0.18, 0.90, d_eye)) * eye_fill

                # Big, razor-crisp, blazing 4-pointed neon-magenta star pupil!
                sx = np.abs(ru / 0.068)
                sy = np.abs(rv / 0.110)
                star_d = np.power(sx + 1e-5, 0.58) + np.power(sy + 1e-5, 0.58)
                star_m = (1.0 - smoothstep(0.74, 1.00, star_d)) * eye_fill
                star_core = (1.0 - smoothstep(0.32, 0.64, star_d)) * eye_fill

                eye_c = DARK_PLUM * (1.0 - 0.48 * iris_glow[..., None]) + ROSE_DEEP * (0.48 * iris_glow[..., None])
                eye_c = eye_c * (1.0 - star_m[..., None]) + STAR_MAG * star_m[..., None]
                eye_c = eye_c * (1.0 - star_core[..., None]) + STAR_CORE * star_core[..., None]

                mask_e = np.clip(np.maximum(eye_fill, lash), 0.0, 1.0)
                base = base * (1.0 - mask_e[..., None]) + np.where(eye_fill[..., None] > 0.5, eye_c, DARK_PLUM) * mask_e[..., None]
                eye_em += (STAR_MAG * star_m[..., None] * 0.62 + STAR_CORE * star_core[..., None] * 0.30)
                eye_gloss = np.maximum(eye_gloss, eye_fill)

            # Mischievous Curved Dark Smirk across lower face (`U in 0.42..0.58`, `V ~ 0.315`)!
            mu = (U - 0.500) / 0.072
            smile_v = 0.308 + 0.042 * (mu * mu)
            d_smile = np.abs(V - smile_v)
            in_m = 1.0 - smoothstep(0.88, 1.08, np.abs(mu))
            smile_line = (1.0 - smoothstep(0.005, 0.011, d_smile)) * in_m
            base = base * (1.0 - smile_line[..., None]) + DARK_PLUM * smile_line[..., None]

            tile_col = base
            tile_em = np.clip(eye_em, 0.0, 0.90)
            tile_ao = np.clip(0.84 + 0.16 * smoothstep(0.10, 0.85, V), 0.68, 1.0)
            tile_rough = np.clip(0.56 - 0.32 * eye_gloss + 0.06 * fine_n, 0.20, 0.68)
            tile_h = np.clip(0.50 + 0.04 * soft_n - 0.10 * smile_line, 0.0, 1.0)

        elif role == "mint_skin":
            # Silky pale celadon-mint botanical limbs & slender waist
            grad = smoothstep(0.05, 0.95, V)
            c = MINT_MID * (1.0 - grad[..., None]) + MINT_LIGHT * grad[..., None]
            tile_col = c * (0.94 + 0.09 * soft_n[..., None])
            tile_ao = np.clip(0.76 + 0.24 * soft_n, 0.56, 1.0)
            tile_rough = np.clip(0.54 + 0.08 * fine_n, 0.44, 0.68)
            tile_h = np.clip(0.50 + 0.06 * soft_n, 0.0, 1.0)

        elif role == "mint_leaf":
            # Graceful celadon-mint leaf tendrils & calyx sepals with subtle longitudinal botanical veins!
            rib = 0.5 + 0.5 * np.sin(U * 14.0 * math.pi)
            grad = smoothstep(0.08, 0.90, V)
            c = MINT_LIGHT * (1.0 - grad[..., None]) + MINT_MID * grad[..., None]
            # Deeper sage tint near base & delicate center midrib
            c = c * (0.90 + 0.12 * rib[..., None]) * (0.94 + 0.08 * soft_n[..., None])
            tile_col = c
            tile_ao = np.clip(0.72 + 0.24 * rib * soft_n, 0.50, 1.0)
            tile_rough = np.clip(0.52 + 0.12 * (1.0 - rib), 0.40, 0.72)
            tile_h = np.clip(0.46 + 0.16 * rib + 0.08 * soft_n, 0.0, 1.0)

        elif role in ("lotus_bulb", "lotus_petal"):
            # Iconic pale-cream-green top fading smoothly into lush dusty-rose/raspberry-pink pointed tips!
            # Note: for bulb_core V=0 is bottom apex (pink) & V=1 is top waist (cream-mint);
            # for petal_0..5 V=0 is top shoulder (cream-mint) & V=1 is bottom tip (pink)!
            pink_t = (1.0 - V) if role == "lotus_bulb" else V
            rib = 0.5 + 0.5 * np.sin(U * 18.0 * math.pi)
            g1 = smoothstep(0.32, 0.74, pink_t)
            g2 = smoothstep(0.68, 0.98, pink_t)
            c = CREAM_PETAL * (1.0 - g1[..., None]) + ROSE_LIGHT * g1[..., None]
            c = c * (1.0 - g2[..., None]) + ROSE_MID * g2[..., None]
            # Subtle botanical petal fluting & soft darker seam edges on petals
            edge_s = 1.0 - smoothstep(0.04, 0.14, np.minimum(U, 1.0 - U))
            c = c * (0.90 + 0.12 * rib[..., None]) * (1.0 - 0.18 * edge_s[..., None])
            tile_col = c * (0.95 + 0.08 * soft_n[..., None])
            tile_ao = np.clip(0.68 + 0.28 * rib - 0.22 * edge_s, 0.42, 1.0)
            tile_rough = np.clip(0.56 + 0.12 * (1.0 - rib) + 0.08 * fine_n, 0.42, 0.78)
            tile_h = np.clip(0.45 + 0.20 * rib - 0.14 * edge_s + 0.06 * soft_n, 0.0, 1.0)

        elif role in ("rose_cape", "rose_ribbon"):
            # Velvet dusty-rose petal capelet & satin ribbon bows with soft edge highlights!
            grad = smoothstep(0.08, 0.92, V)
            c = ROSE_MID * (1.0 - grad[..., None]) + ROSE_LIGHT * grad[..., None]
            # Subtle soft velvet sheen + delicate dark crease folds
            fold = 0.5 + 0.5 * np.sin(U * 8.0 * math.pi)
            c = c * (0.86 + 0.18 * fold[..., None]) * (0.93 + 0.10 * soft_n[..., None])
            if role == "rose_ribbon":
                # Subtle bright satin edge piping along ribbons
                pipe = 1.0 - smoothstep(0.05, 0.14, np.minimum(U, 1.0 - U))
                c = c * (1.0 - 0.25 * pipe[..., None]) + ROSE_DEEP * (0.25 * pipe[..., None])
            tile_col = c
            tile_ao = np.clip(0.66 + 0.30 * fold * soft_n, 0.40, 1.0)
            tile_rough = np.clip(0.66 if role == "rose_cape" else 0.48, 0.38, 0.78) + 0.06 * fine_n
            tile_h = np.clip(0.46 + 0.18 * fold + 0.10 * fine_n, 0.0, 1.0)

        elif role == "emerald_gem":
            # Faceted bright emerald-jade square brooch gemstone with bright central table bevel!
            d_c = np.maximum(np.abs(U - 0.5), np.abs(V - 0.5))
            table = 1.0 - smoothstep(0.18, 0.28, d_c)
            rim = smoothstep(0.36, 0.48, d_c)
            c = EMERALD_DARK * (1.0 - (1.0 - rim)[..., None]) + EMERALD_HI * (1.0 - rim)[..., None]
            c = c * (0.82 + 0.24 * table[..., None])
            tile_col = c
            tile_em = EMERALD_HI * (0.14 * table[..., None])
            tile_metal = np.full((h_px, w_px), 0.18, dtype=np.float32)
            tile_rough = np.clip(0.16 + 0.12 * rim, 0.12, 0.36)
            tile_ao = np.clip(0.85 + 0.15 * table, 0.68, 1.0)
            tile_h = np.clip(0.50 + 0.28 * table - 0.20 * rim, 0.0, 1.0)

        elif role == "pink_pearl":
            # Glossy translucent-look bubblegum-pink pearl wrist bracelet beads!
            bead_phase = 0.5 + 0.5 * np.cos(U * 16.0 * math.pi)
            c = ROSE_LIGHT * (1.0 - bead_phase[..., None]) + PEARL_PINK * bead_phase[..., None]
            spec_p = smoothstep(0.65, 0.96, bead_phase * (1.0 - np.abs(V - 0.5) * 1.4))
            c = c * (1.0 - 0.55 * spec_p[..., None]) + PEARL_HI * (0.55 * spec_p[..., None])
            tile_col = c
            tile_em = PEARL_PINK * (0.16 * bead_phase[..., None])
            tile_rough = np.clip(0.16 + 0.14 * (1.0 - bead_phase), 0.12, 0.38)
            tile_ao = np.clip(0.62 + 0.38 * bead_phase, 0.38, 1.0)
            tile_h = np.clip(0.35 + 0.45 * bead_phase, 0.0, 1.0)

        elif role in ("magenta_needle", "magenta_drop"):
            # Iconic glowing hot-magenta translucent-look poison needles & glossy curled nectar droplets!
            # Matte-satin roughness + <=0.88 emissive keeps rich saturated hot-magenta glow without washing white!
            core = 1.0 - smoothstep(0.10, 0.46, np.abs(U - 0.5) * 2.0)
            c = NEEDLE_EDGE * (1.0 - core[..., None]) + NEEDLE_CORE * core[..., None]
            if role == "magenta_drop":
                # Deep rich berry-magenta droplet body with bright pink specular glint
                glint = smoothstep(0.60, 0.94, core * smoothstep(0.25, 0.78, V))
                c = NEEDLE_EDGE * (1.0 - 0.65 * glint[..., None]) + PEARL_HI * (0.65 * glint[..., None])
                tile_em = NEEDLE_EDGE * (0.52 + 0.30 * glint[..., None])
                tile_rough = np.full((h_px, w_px), 0.22, dtype=np.float32)
            else:
                # Radiant hot-magenta glowing energy spine!
                tip_hot = smoothstep(0.15, 0.85, V)
                tile_em = c * (0.62 + 0.24 * tip_hot[..., None])
                tile_rough = np.full((h_px, w_px), 0.42, dtype=np.float32)
            tile_col = c
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_h = np.clip(0.50 + 0.18 * core, 0.0, 1.0)

        elif role == "pink_tongue":
            # Cute bright raspberry-pink cheeky tongue!
            c = ROSE_MID * (1.0 - V[..., None]) + ROSE_LIGHT * V[..., None]
            tile_col = c
            tile_em = ROSE_LIGHT * 0.12
            tile_rough = np.full((h_px, w_px), 0.32, dtype=np.float32)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_h = np.full((h_px, w_px), 0.55, dtype=np.float32)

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
    normal_d = height_to_normal(height_d, strength=1.5)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    paths = {
        "albedo":   TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm":      TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal":   TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, compress_level=9)

    save_rgb(albedo_d, paths["albedo"])
    save_rgb(orm_d, paths["orm"])
    save_rgb(normal_d, paths["normal"])
    save_rgb(emissive_d, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Build Blender Mesh + Single OPAQUE PBR Material & Export GLB
# ---------------------------------------------------------------------------
def export_sculpt_glb(verts, faces, face_uvs, face_smooth, tex_paths: dict):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = face_smooth[fi]
        for li, uv in zip(poly.loop_indices, face_uvs[fi]):
            uv_layer.data[li].uv = uv

    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    scene.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    # Single OPAQUE Principled BSDF PBR material with 4 packed 1024x1024 PNGs
    mat = bpy.data.materials.new("M_SennaPrick")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def load_tex(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        return node

    t_alb = load_tex(tex_paths["albedo"], "sRGB")
    t_orm = load_tex(tex_paths["orm"], "Non-Color")
    t_nrm = load_tex(tex_paths["normal"], "Non-Color")
    t_em  = load_tex(tex_paths["emissive"], "sRGB")

    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    # glTF Material Output node for Occlusion channel (R of ORM)
    gltf_out = nt.nodes.new("ShaderNodeGroup")
    ao_tree = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_tree.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_out.node_tree = ao_tree
    nt.links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(t_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.append(mat)

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_extras=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )


# ---------------------------------------------------------------------------
# Triple-Validator Runner
# ---------------------------------------------------------------------------
def run_validators() -> dict:
    p1 = subprocess.run(
        ["node", str(CHECK_SCULPT_MJS), str(GLB_PATH)],
        cwd=str(REPO_ROOT), capture_output=True, text=True,
    )
    p2 = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH_MJS), str(GLB_PATH)],
        cwd=str(REPO_ROOT), capture_output=True, text=True,
    )
    p3 = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", "1"],
        cwd=str(REPO_ROOT), capture_output=True, text=True,
    )
    j_start = p3.stdout.find("{")
    j_end = p3.stdout.rfind("}")
    preflight_data = json.loads(p3.stdout[j_start:j_end + 1])
    PREFLIGHT_PATH.write_text(json.dumps(preflight_data, indent=2) + "\n")
    return {
        "check_sculpt_exit": p1.returncode,
        "check_sculpt_stdout": [l for l in p1.stdout.splitlines() if l.strip()],
        "check_vendor_mesh_exit": p2.returncode,
        "check_vendor_mesh_stdout": p2.stdout.strip(),
        "check_vendor_mesh_stderr": p2.stderr.strip(),
        "preflight": preflight_data,
    }


# ---------------------------------------------------------------------------
# Cycles CPU Proof-Sheet Renderer (2x5: Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
# ---------------------------------------------------------------------------
def render_proof_sheet(metrics: dict):
    with tempfile.TemporaryDirectory(prefix=f"{MODEL_ID}_proof_") as td:
        td_path = Path(td)

        def setup_studio(res_x=540, res_y=540, samples=32):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            scene = bpy.context.scene
            scene.render.engine = "CYCLES"
            scene.cycles.device = "CPU"
            scene.cycles.samples = samples
            scene.cycles.use_denoising = True
            scene.render.resolution_x = res_x
            scene.render.resolution_y = res_y
            scene.render.image_settings.file_format = "PNG"
            scene.view_settings.view_transform = "Khronos PBR Neutral"
            scene.view_settings.look = "None"
            scene.view_settings.exposure = 0.0

            world = bpy.data.worlds.new("StudioWorld")
            scene.world = world
            world.use_nodes = True
            bg = world.node_tree.nodes.get("Background")
            if bg:
                # Exact #808080 mid-gray linear equivalent (~0.21586)
                bg.inputs[0].default_value = (0.21586, 0.21586, 0.21586, 1.0)
                bg.inputs[1].default_value = 0.92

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

            add_area("Key",  (1.85, -2.25, 2.15), (0.0, 0.0, 0.50), 145.0, 1.8, (1.00, 0.98, 0.96))
            add_area("Fill", (-2.15, -1.45, 1.25), (0.0, 0.0, 0.45),  72.0, 2.2, (0.94, 0.97, 1.00))
            add_area("Rim",  (-0.35,  2.35, 1.95), (0.0, 0.0, 0.52), 115.0, 1.6, (1.00, 0.96, 0.98))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 52.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        # Views 1-3: Matched 3/4, Front (-Y), Rear/Side 3/4 of reimported GLB
        scene, cam = setup_studio(540, 540, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        cam_specs = [
            ("matched_3q", (-0.52, -1.96, 0.56), (0.00, 0.00, 0.50)),
            ("front",      ( 0.00, -2.02, 0.52), (0.00, 0.00, 0.50)),
            ("side_back",  ( 1.25,  1.62, 0.62), (0.00, 0.00, 0.50)),
        ]
        rendered = {}
        for cname, loc, tgt in cam_specs:
            cam.location = loc
            d = Vector(tgt) - Vector(loc)
            cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
            out_p = td_path / f"{cname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[cname] = Image.open(out_p).convert("RGB")

        # View 4: BOPIS Cart 2.0m shelf comparison (LEFT: original attic.glb vs RIGHT: new sculpt)
        scene, cam = setup_studio(540, 540, samples=28)
        cam.data.lens_unit = "FOV"
        cam.data.angle = math.radians(75.0)
        cam.data.sensor_fit = "VERTICAL"

        # Import original senna_prick from attic.glb
        bpy.ops.import_scene.gltf(filepath=str(SOURCE_PACK_PATH))
        orig_keep = set()
        orig_root = bpy.data.objects.get(MODEL_ID)
        def _collect(o):
            orig_keep.add(o)
            for c in o.children:
                _collect(c)
        if orig_root:
            _collect(orig_root)
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "EMPTY") and o not in orig_keep:
                bpy.data.objects.remove(o, do_unlink=True)

        bpy.context.view_layer.update()
        omn = Vector((1e9, 1e9, 1e9))
        omx = Vector((-1e9, -1e9, -1e9))
        for o in orig_keep:
            if o.type == "MESH":
                for v in o.data.vertices:
                    w = o.matrix_world @ v.co
                    omn.x, omn.y, omn.z = min(omn.x, w.x), min(omn.y, w.y), min(omn.z, w.z)
                    omx.x, omx.y, omx.z = max(omx.x, w.x), max(omx.y, w.y), max(omx.z, w.z)
        oext = omx - omn
        omax = max(oext.x, oext.y, oext.z)
        ocx, ocy, oz0 = 0.5 * (omn.x + omx.x), 0.5 * (omn.y + omx.y), omn.z
        shelf_z = 0.68
        if orig_root:
            s_orig = MAX_M / omax
            orig_root.scale = orig_root.scale * s_orig
            orig_root.location = Vector((-0.34, 0.0, shelf_z)) + (orig_root.location - Vector((ocx, ocy, oz0))) * s_orig

        # Import our new GLB on the right side of the shelf!
        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (MAX_M, MAX_M, MAX_M)
                o.location = (0.34, 0.0, shelf_z)

        # Clean studio shelf bay at Z = shelf_z
        def add_shelf_box(name, loc, scale, col):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            ob = bpy.context.active_object
            ob.name = name
            ob.scale = scale
            m = bpy.data.materials.new(f"M_{name}")
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            if bs:
                bs.inputs["Base Color"].default_value = (*col, 1.0)
                bs.inputs["Roughness"].default_value = 0.78
            ob.data.materials.append(m)

        add_shelf_box("ShelfDeck", (0.0, 0.06, shelf_z - 0.02), (1.70, 0.72, 0.04), (0.72, 0.72, 0.72))
        add_shelf_box("ShelfBack", (0.0, 0.42, shelf_z + 0.46), (1.70, 0.04, 0.96), (0.52, 0.52, 0.52))
        add_shelf_box("ShelfTop",  (0.0, 0.06, shelf_z + 0.94), (1.70, 0.72, 0.04), (0.64, 0.64, 0.64))

        cam.location = (0.0, -2.00, 0.95)
        d = Vector((0.0, 0.0, shelf_z + 0.30)) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

    # Assemble crisp 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
    ref_img = Image.open(REF_IMG_PATH).convert("RGB").resize((540, 540), Image.Resampling.LANCZOS)
    panels_color = [
        ("Gallery Reference (senna_prick.jpg)", ref_img),
        ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
        ("New Sculpt — Front (-Y)", rendered["front"]),
        ("New Sculpt — Turned Rear/Side 3/4", rendered["side_back"]),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
    ]

    def to_rec709(im: Image.Image) -> Image.Image:
        arr = np.asarray(im, dtype=np.float32)
        y = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
        g = np.clip(y + 0.5, 0, 255).astype(np.uint8)
        return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

    cell = 540
    pad = 14
    hdr_h = 74
    lbl_h = 30
    side_w = 34
    W = side_w + 5 * cell + 6 * pad
    H = hdr_h + 2 * (lbl_h + cell) + 3 * pad

    sheet = Image.new("RGB", (W, H), (28, 25, 29))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    tris = metrics["triangles"]
    red_pct = metrics["comparison_vs_original"]["triangle_reduction_pct"]
    draw.rectangle([0, 0, W, hdr_h], fill=(38, 30, 38))
    draw.rectangle([0, hdr_h - 3, W, hdr_h], fill=(224, 62, 136))
    draw.text(
        (20, 14),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red_pct:.1f}% vs {ORIGINAL_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 240, 245), font=f_title,
    )
    draw.text(
        (20, 48),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
        fill=(195, 175, 188), font=f_sub,
    )

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        y_top = hdr_h + pad + row_idx * (lbl_h + cell + pad)
        bar_col = (212, 62, 128) if not is_gray else (110, 110, 118)
        draw.rectangle([4, y_top, side_w - 4, y_top + lbl_h + cell], fill=bar_col)
        for col_idx, (title, im) in enumerate(panels_color):
            x0 = side_w + pad + col_idx * (cell + pad)
            draw.rectangle([x0, y_top, x0 + cell, y_top + lbl_h], fill=(48, 42, 48))
            t_txt = f"{title} [Luma]" if is_gray else title
            draw.text((x0 + 10, y_top + 7), t_txt, fill=(238, 232, 236), font=f_lbl)
            tile = to_rec709(im) if is_gray else im
            sheet.paste(tile, (x0, y_top + lbl_h))
            if col_idx == 4:
                # Label LEFT Original vs RIGHT New right at bottom of BOPIS shelf panel
                l_txt = f"LEFT: Original ({ORIGINAL_TRIS:,}t)" if not is_gray else "LEFT: Original (Luma)"
                r_txt = f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)"
                by = y_top + lbl_h + cell - 28
                draw.rectangle([x0 + 28, by, x0 + 224, by + 22], fill=(24, 20, 24), outline=bar_col)
                draw.text((x0 + 36, by + 3), l_txt, fill=(240, 234, 238), font=f_lbl)
                draw.rectangle([x0 + 318, by, x0 + 512, by + 22], fill=(24, 20, 24), outline=bar_col)
                draw.text((x0 + 326, by + 3), r_txt, fill=(240, 234, 238), font=f_lbl)

    sheet.save(PROOF_PATH, compress_level=6)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building {DISPLAY_NAME} ({MODEL_ID}) watertight procedural mesh...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_senna_prick_mesh()
    min_gap_px = verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    print(f"      {len(shells_meta)} shells, {len(verts)} raw verts, {len(faces)} tris, min UV gutter = {min_gap_px:.1f}px")

    print(f"[2/6] Baking 4x{TEX_RES}x{TEX_RES} PBR textures (albedo, ORM, normal, emissive) with {BLEED_PX}px bleed...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print(f"[3/6] Exporting single-draw-call OPAQUE PBR GLB -> {GLB_PATH}...")
    export_sculpt_glb(verts, faces, face_uvs, face_smooth, tex_paths)

    print("[4/6] Running all 3 validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
    val = run_validators()
    pf = val["preflight"]
    print(f"      Preflight all_passed = {pf['all_passed']}")
    for k, v in pf["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")
    print(f"      check-sculpt.mjs exit = {val['check_sculpt_exit']}")
    print(f"      check-vendor-mesh.mjs exit = {val['check_vendor_mesh_exit']} -> {val['check_vendor_mesh_stdout']} {val['check_vendor_mesh_stderr']}")

    print("[5/6] Writing metrics.json...")
    red_pct = round(100.0 * (ORIGINAL_TRIS - pf["triangles"]) / ORIGINAL_TRIS, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_ID,
        "category": CATEGORY,
        "home": HOME,
        "source_pack": SOURCE_PACK,
        "max_m": MAX_M,
        "glass_nodes": 0,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf["root_node_name"],
        "expected_assemblies": 1,
        "triangles": pf["triangles"],
        "raw_gltf_vertices": pf["raw_vertices"],
        "welded_1e5_vertices": pf["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf["welded_topology"]["welded_shells"],
        "materials": pf["scene_counts"]["materials"],
        "material_names": ["M_SennaPrick"],
        "alpha_modes": pf["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf["extras"],
        "bbox_min_blender_xyz": pf["bbox_min_blender"],
        "bbox_max_blender_xyz": pf["bbox_max_blender"],
        "dimensions_blender_xyz": pf["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf["welded_topology"],
        "normals": pf["normals"],
        "self_intersections": pf["self_intersections"],
        "assemblies": pf["assemblies"],
        "uvs": pf["uvs"],
        "preflight_all_passed": pf["all_passed"],
        "preflight_checks": pf["checks"],
        "file_size_bytes": pf["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": val["check_sculpt_exit"],
            "stdout": val["check_sculpt_stdout"],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": val["check_vendor_mesh_exit"],
            "stdout": val["check_vendor_mesh_stdout"],
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_TRIS,
            "new_triangles": pf["triangles"],
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS,
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": shells_meta,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(metrics)
    print(f"Done! Proof sheet saved to: {PROOF_PATH}")


if __name__ == "__main__":
    main()
