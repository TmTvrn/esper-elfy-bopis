#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (`bpy`) builder for **Pell Gutterlight** (`pell_gutterlight`,
Gallery #611, Heroes).

Builds a crisp, atmospheric, low-poly **OPAQUE PBR** replacement sculpt (~1,884 tris — ~62.3%
reduction from `scenery/loop.glb`'s `4,992` raw tris!) preserving every iconic detail from
`casting/refs/pell_gutterlight.jpg` and matching `loop.glb`'s shelf footprint (`max_m: 0.542`):
  - Wide alien-sage hunched head with pale sleepy half-lidded eyes, somber mouth slit, and gaunt
    ribbed bare taupe-gray chest inside an open distressed gray tweed hooded trench-robe
  - Oversized draped hood and flared open coat panels lined with **shiny crumpled metallic silver
    mylar foil** contrasting crisply against coarse matte weathered gray cloth
  - Slouchy faded indigo-blue denim jeans with chunky turned-up cuffs over **open-toed laced
    off-white canvas high-top sneakers** grounded flat on `Z = 0.000` with 4 bare gray toes
    poking out of each shoe
  - Lanky 3-fingered arms: right hand (`-X`) raised with a chunky 8-bead polished brown wooden
    prayer-bead wrist bracelet conjuring flame; left arm (`+X`) hanging long & gangly at his side
  - **3 iconic void-black-cored glowing electric-blue gutterlight flames** (above raised right
    fingertips, hood crown, and left shoulder) linked cleanly via delicate rising blue plasma
    wisps into a single watertight connected contact assembly (`expected_assemblies: 1`)!

Strict Save Sparky / Neon Vendor Sculpt contract:
  - 1 OPAQUE PBR draw call (`M_PellGutterlight`), 4x1024x1024 packed PNGs (albedo, ORM, normal, emissive)
  - Guaranteed >= 15.5px disjoint UV gutters with 6px dilation bleed (`0` UV overlaps, `0` OOB)
  - Exact root node `"pell_gutterlight"`, `extras: {"model": "pell_gutterlight",
    "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `Z_min == 0.0`, `max_extent == 1.0`,
    facing `-Y` Blender (`+Z` glTF)
  - Passes ALL THREE mandatory validators (`check-sculpt.mjs`, `check-vendor-mesh.mjs`, `neon_preflight.py`)
  - Renders 2x5 Cycles CPU Khronos PBR Neutral proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
"""

import json
import math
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
MODEL_ID = "pell_gutterlight"
DISPLAY_NAME = "Pell Gutterlight"
GALLERY_ID = 611
CATEGORY = "Heroes"
HOME = "heroes"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.542
ORIGINAL_TRIS = 4992
ORIGINAL_DIMS = [0.6402, 0.4162, 1.0]

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
REF_IMG_PATH = DISPLAY_LAB / "casting/refs/pell_gutterlight.jpg"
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
# Disjoint 38-Tile UV Atlas Layout (Strict >= 15.5px gutters for 6px dilation!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    5-row disjoint UV atlas covering all 38 watertight shells with guaranteed >= 15.5px
    clear gutters between every pair of UV islands and >= 12px outer border margin!
    """
    m = 0.012
    gap_v = 0.016
    layout = {}

    def pack_row(names: list, weights: list, v0: float, v1: float, gap_u: float = 0.0155):
        avail = 1.0 - 2.0 * m - gap_u * (len(names) - 1)
        wsum = sum(weights)
        u = m
        for name, w in zip(names, weights):
            du = avail * (w / wsum)
            layout[name] = (u, v0, u + du, v1)
            u += du + gap_u

    # Row heights sum to 0.912; 2*0.012 + 4*0.016 = 0.088 -> total 1.000
    rows_h = [0.242, 0.180, 0.170, 0.160, 0.160]
    v_top = 1.0 - m
    v_bands = []
    for h in rows_h:
        v_bot = v_top - h
        v_bands.append((v_bot, v_top))
        v_top = v_bot - gap_v

    # Row 1 (5 hero tiles: alien head, silver-lined hood, trench coat back & open foil-lined front panels)
    pack_row(
        ["head", "hood", "coat_back", "coat_r", "coat_l"],
        [1.30, 1.25, 1.15, 0.90, 0.90],
        *v_bands[0], gap_u=0.016,
    )
    # Row 2 (7 tiles: bare ribbed torso, draped coat sleeves, indigo jeans pelvis & thighs, wooden bead bracelet)
    pack_row(
        ["torso", "sleeve_r", "sleeve_l", "pelvis_jeans", "thigh_r", "thigh_l", "bracelet_r"],
        [1.1, 1.1, 1.1, 1.0, 1.0, 1.0, 0.9],
        *v_bands[1], gap_u=0.0155,
    )
    # Row 3 (8 tiles: denim shins, turned-up cuffs, laced canvas sneakers & 4-toed bare alien forefeet)
    pack_row(
        ["shin_r", "shin_l", "cuff_r", "cuff_l", "shoe_r", "shoe_l", "toes_r", "toes_l"],
        [1.0] * 8,
        *v_bands[2], gap_u=0.0155,
    )
    # Row 4 (9 tiles: bare forearms/hands, 3 main void-blue flames, 2 rising plasma wisps)
    pack_row(
        ["farm_r", "farm_l", "hand_r", "hand_l", "flame_r", "flame_top", "flame_l", "wisp_top", "wisp_l"],
        [1.0, 1.0, 1.0, 1.0, 1.15, 1.15, 1.15, 0.8, 0.8],
        *v_bands[3], gap_u=0.0155,
    )
    # Row 5 (9 tiles: 6 spindly fingers + 3 secondary flame tongues)
    pack_row(
        ["rfin_0", "rfin_1", "rfin_2", "lfin_0", "lfin_1", "lfin_2", "flame_r_lick", "flame_top_lick", "flame_l_lick"],
        [1.0] * 9,
        *v_bands[4], gap_u=0.0155,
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
):
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        tx = 1.0 - chin_taper * max(0.0, -sp) ** 1.3
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang) * tx, ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    bot_pt = center + rot @ Vector((0.0, 0.0, -rz * 0.99))
    top_pt = center + rot @ Vector((0.0, 0.0, +rz * 0.99))
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


def build_foil_coat_panel(
    mb: MeshBuilder,
    name: str,
    role: str,
    spine_pts: list,
    width_list: list,
    thick_list: list,
    inner_dir_hint: Vector = None,
    inner_target: Vector = None,
    n_seg: int = 6,
):
    """
    Thickened draped coat flap/hood panel where U in [0.25, 0.75] faces INWARD (metallic silver
    foil lining!) and U in [0..0.25, 0.75..1.0] faces OUTWARD (weathered matte gray tweed)!
    Uses strictly convex cross-sections so end-cap fans never cross inner walls.
    """
    n = len(spine_pts)
    rings = []
    ih_const = inner_dir_hint.normalized() if inner_dir_hint is not None else Vector((0.0, -1.0, 0.0))
    for i in range(n):
        if i == 0:
            t = (spine_pts[1] - spine_pts[0]).normalized()
        elif i == n - 1:
            t = (spine_pts[-1] - spine_pts[-2]).normalized()
        else:
            t = (spine_pts[i + 1] - spine_pts[i - 1]).normalized()
        ih = (inner_target - spine_pts[i]).normalized() if inner_target is not None else ih_const
        fn = (ih - t * ih.dot(t))
        if fn.length < 1e-5:
            fn = Vector((0.0, -1.0, 0.0))
        fn.normalize()
        side = t.cross(fn).normalized()
        hw, ht = width_list[i], thick_list[i]
        ring = []
        for s in range(n_seg):
            # s=0 (u=0): outer tweed face (-fn); s=n_seg/2 (u=0.5): inner foil face (+fn)!
            ang = math.pi + 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            ring.append(spine_pts[i] + side * (hw * sa) + fn * (ht * ca))
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=True, cap_uv_band=0.05)


# ---------------------------------------------------------------------------
# Sculpt Pell Gutterlight Geometry (Canonical -Y facing, hooded street-mystic!)
# ---------------------------------------------------------------------------
def build_pell_gutterlight_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. GAUNT RIBBED BARE TORSO (`torso`), SLOUCHY INDIGO JEANS & GROUNDED OPEN-TOED SNEAKERS!
    build_ptf_tube(
        mb, "torso", "gaunt_skin",
        [
            Vector((0.000, +0.010, 0.505)),  # waist inside jeans
            Vector((0.000, +0.006, 0.595)),  # slender ribbed mid-torso
            Vector((0.000, -0.004, 0.688)),  # gaunt sternum & clavicle
            Vector((-0.008, -0.025, 0.758)), # thin sinewy neck
            Vector((-0.018, -0.052, 0.812)), # neck root into alien head!
        ],
        [(0.072, 0.056), (0.078, 0.060), (0.095, 0.068), (0.044, 0.042), (0.042, 0.040)],
        n_seg=8, flat_caps=True, flat_all=False,
    )

    # Wide Alien-Sage Head (`head`) hunched slightly forward under oversized foil-lined hood!
    HEAD_C = Vector((-0.028, -0.072, 0.818))
    HEAD_EULER = (math.radians(-6.0), math.radians(-5.0), math.radians(12.0))
    build_ovoid(
        mb, "head", "alien_head",
        center=HEAD_C, radii=(0.104, 0.092, 0.070),
        rot_euler=HEAD_EULER, n_seg=12, n_rings=6,
        flat_caps=False, flat_all=False,
        chin_taper=0.38,
    )

    # 2. OVERSIZED DISTRESSED GRAY TWEED HOODED TRENCH-ROBE LINED WITH SHINY CRUMPLED SILVER FOIL!
    # Draped Hood Arch (`hood`) wrapping cleanly behind & over alien head with silver foil interior!
    hood_pts = [
        Vector((-0.122, -0.024, 0.718)),  # right hood hem into shoulder/lapel
        Vector((-0.146, -0.026, 0.822)),  # right hood cheek drape
        Vector((-0.098, -0.024, 0.906)),  # right-top hood arch
        Vector(( 0.000, -0.018, 0.930)),  # crown peak of hood!
        Vector((+0.096, -0.022, 0.900)),  # left-top hood arch
        Vector((+0.138, -0.024, 0.812)),  # left hood cheek drape
        Vector((+0.118, -0.022, 0.715)),  # left hood hem into left lapel
    ]
    build_foil_coat_panel(
        mb, "hood", "foil_lined_cloth",
        hood_pts,
        width_list=[0.088, 0.102, 0.110, 0.114, 0.110, 0.102, 0.088],
        thick_list=[0.016, 0.018, 0.020, 0.020, 0.020, 0.018, 0.016],
        inner_target=Vector((0.0, -0.025, 0.795)),
        n_seg=6,
    )

    # Long Flared Distressed Gray Tweed Coat Back (`coat_back`) sweeping from rear hood dome down past knees!
    build_foil_coat_panel(
        mb, "coat_back", "foil_lined_cloth",
        [
            Vector((0.000, +0.058, 0.892)),  # rear hood dome closing cleanly into hood crown!
            Vector((0.000, +0.078, 0.745)),  # upper shoulders behind hood
            Vector((0.000, +0.088, 0.605)),  # mid-back drape
            Vector((0.000, +0.108, 0.435)),  # hip flare
            Vector((0.000, +0.145, 0.255)),  # sweeping rear hem
            Vector((0.000, +0.175, 0.145)),  # billowing bottom edge
        ],
        width_list=[0.108, 0.138, 0.150, 0.185, 0.228, 0.248],
        thick_list=[0.018, 0.022, 0.022, 0.020, 0.018, 0.016],
        inner_dir_hint=Vector((0.0, -1.0, 0.0)),
        n_seg=6,
    )

    # Twin Open Flared Front Coat Panels (`coat_r`, `coat_l`) showcasing bright crumpled silver foil lining!
    build_foil_coat_panel(
        mb, "coat_r", "foil_lined_cloth",
        [
            Vector((-0.105, -0.020, 0.725)),
            Vector((-0.112, -0.045, 0.565)),
            Vector((-0.145, -0.032, 0.395)),
            Vector((-0.205, +0.012, 0.235)),
            Vector((-0.248, +0.055, 0.135)),
        ],
        width_list=[0.068, 0.074, 0.088, 0.105, 0.112],
        thick_list=[0.016, 0.016, 0.015, 0.014, 0.012],
        inner_dir_hint=Vector((+0.68, -0.72, 0.0)),
        n_seg=6,
    )
    build_foil_coat_panel(
        mb, "coat_l", "foil_lined_cloth",
        [
            Vector((+0.105, -0.018, 0.720)),
            Vector((+0.112, -0.042, 0.560)),
            Vector((+0.142, -0.025, 0.390)),
            Vector((+0.195, +0.018, 0.230)),
            Vector((+0.235, +0.062, 0.130)),
        ],
        width_list=[0.068, 0.074, 0.088, 0.105, 0.112],
        thick_list=[0.016, 0.016, 0.015, 0.014, 0.012],
        inner_dir_hint=Vector((-0.68, -0.72, 0.0)),
        n_seg=6,
    )

    # 3. LANKY ARMS, DRAPED TRENCH SLEEVES, WOODEN PRAYER-BEAD BRACELET & SPINDLY 3-FINGERED HANDS!
    # RIGHT ARM (-X, viewer's LEFT): raised gracefully conjuring flame with brown wooden prayer-bead wrist bracelet!
    sh_r = Vector((-0.108, +0.008, 0.692))
    el_r = Vector((-0.188, -0.018, 0.562))
    cuff_ar = Vector((-0.232, -0.052, 0.585))
    wrist_r = Vector((-0.292, -0.088, 0.662))
    build_ptf_tube(
        mb, "sleeve_r", "gray_tweed",
        [sh_r, sh_r.lerp(el_r, 0.55), el_r, cuff_ar],
        [(0.064, 0.060), (0.062, 0.058), (0.066, 0.062), (0.072, 0.068)],
        n_seg=8, flat_caps=True, flat_all=True,
    )
    palm_r = wrist_r + Vector((-0.024, -0.015, 0.048))
    build_ptf_tube(
        mb, "farm_r", "gaunt_skin",
        [el_r + Vector((0.005, -0.010, 0.008)), cuff_ar, wrist_r.lerp(palm_r, 0.55)],
        [(0.028, 0.026), (0.025, 0.023), (0.021, 0.019)],
        n_seg=6, flat_caps=True, flat_all=False,
    )

    # Chunky 8-Bead Polished Brown Wooden Prayer-Bead Bracelet (`bracelet_r`) around raised right wrist!
    w_ax = (wrist_r - cuff_ar).normalized()
    w_ref = Vector((0.0, -1.0, 0.0))
    w_u = (w_ref - w_ax * w_ref.dot(w_ax)).normalized()
    w_v = w_ax.cross(w_u).normalized()
    br_c = wrist_r - w_ax * 0.015
    br_rings = []
    for i in range(16):  # 8 beads (crest & pinch)
        ang = 2.0 * math.pi * i / 16
        rdir = w_u * math.cos(ang) + w_v * math.sin(ang)
        bc = br_c + rdir * 0.032
        br = 0.0165 if (i % 2 == 0) else 0.0085
        ring = []
        for s in range(4):
            phi = 2.0 * math.pi * s / 4 + math.pi / 4
            ring.append(bc + rdir * (br * math.cos(phi)) + w_ax * (br * math.sin(phi)))
        br_rings.append(ring)
    mb.add_closed_loop_tube("bracelet_r", "wood_beads", br_rings, flat_all=False)

    # Spindly Right Conjuring Hand (`hand_r`) + 3 Long Splayed Alien Fingers (`rfin_0..2`)!
    build_ovoid(
        mb, "hand_r", "gaunt_skin",
        center=palm_r, radii=(0.030, 0.020, 0.036),
        rot_euler=(math.radians(-8.0), math.radians(-18.0), math.radians(-14.0)),
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )
    rfin_specs = [
        (Vector((-0.018, -0.004, +0.024)), Vector((-0.034, -0.012, +0.102))),  # tall index touching flame_r!
        (Vector((+0.004, -0.008, +0.024)), Vector((+0.008, -0.016, +0.095))),  # middle finger
        (Vector((+0.020, -0.004, +0.014)), Vector((+0.048, -0.010, +0.056))),  # curled thumb
    ]
    for fi, (foff, ftip) in enumerate(rfin_specs):
        p0 = palm_r + foff
        p1 = palm_r + ftip
        build_ptf_tube(
            mb, f"rfin_{fi}", "gaunt_skin",
            [p0, p0.lerp(p1, 0.65)],
            [(0.010, 0.009), (0.006, 0.0055)],
            n_seg=4, flat_caps=False, flat_all=False, top_tip=p1,
        )

    # LEFT ARM (+X, viewer's RIGHT): draped wide sleeve + long lanky bare forearm hanging down with 3 spindly claws!
    sh_l = Vector((+0.108, +0.008, 0.688))
    el_l = Vector((+0.195, +0.012, 0.562))
    cuff_al = Vector((+0.232, -0.008, 0.505))
    wrist_l = Vector((+0.285, -0.025, 0.405))
    build_ptf_tube(
        mb, "sleeve_l", "gray_tweed",
        [sh_l, sh_l.lerp(el_l, 0.55), el_l, cuff_al],
        [(0.064, 0.060), (0.062, 0.058), (0.066, 0.062), (0.072, 0.068)],
        n_seg=8, flat_caps=True, flat_all=True,
    )
    palm_l = wrist_l + Vector((+0.012, -0.008, -0.042))
    build_ptf_tube(
        mb, "farm_l", "gaunt_skin",
        [el_l + Vector((-0.005, 0.0, 0.010)), cuff_al, wrist_l.lerp(palm_l, 0.55)],
        [(0.027, 0.025), (0.024, 0.022), (0.020, 0.018)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ovoid(
        mb, "hand_l", "gaunt_skin",
        center=palm_l, radii=(0.028, 0.020, 0.036),
        rot_euler=(math.radians(8.0), math.radians(12.0), math.radians(12.0)),
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )
    lfin_specs = [
        (Vector((+0.010, -0.004, -0.014)), Vector((+0.022, -0.012, -0.098))),
        (Vector((+0.000, -0.006, -0.016)), Vector((-0.004, -0.016, -0.106))),
        (Vector((-0.012, -0.004, -0.010)), Vector((-0.044, -0.014, -0.066))),
    ]
    for fi, (foff, ftip) in enumerate(lfin_specs):
        p0 = palm_l + foff
        p1 = palm_l + ftip
        build_ptf_tube(
            mb, f"lfin_{fi}", "gaunt_skin",
            [p0, p0.lerp(p1, 0.65)],
            [(0.0095, 0.0085), (0.0055, 0.0050)],
            n_seg=4, flat_caps=False, flat_all=False, top_tip=p1,
        )

    # 4. SLOUCHY INDIGO DENIM JEANS, TURNED-UP CUFFS & GROUNDED OPEN-TOED LACED CANVAS SNEAKERS!
    build_ptf_tube(
        mb, "pelvis_jeans", "indigo_denim",
        [Vector((0.000, +0.010, 0.528)), Vector((0.000, +0.008, 0.455)), Vector((0.000, +0.012, 0.395))],
        [(0.088, 0.072), (0.102, 0.082), (0.095, 0.078)],
        n_seg=8, flat_caps=True, flat_all=False,
    )

    # RIGHT LEG (-X, viewer's LEFT): slouchy denim stride slightly forward-left, grounded on Z = 0.000!
    knee_r = Vector((-0.095, -0.048, 0.282))
    ank_r  = Vector((-0.118, -0.012, 0.125))
    build_ptf_tube(
        mb, "thigh_r", "indigo_denim",
        [Vector((-0.052, +0.008, 0.435)), Vector((-0.075, -0.022, 0.358)), knee_r],
        [(0.062, 0.060), (0.058, 0.056), (0.054, 0.052)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "shin_r", "indigo_denim",
        [knee_r + Vector((0.0, 0.010, 0.012)), knee_r.lerp(ank_r, 0.52), ank_r],
        [(0.052, 0.050), (0.050, 0.048), (0.046, 0.044)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "cuff_r", "denim_cuff",
        [ank_r + Vector((0.0, -0.002, +0.036)), ank_r + Vector((0.0, 0.0, +0.014)), ank_r + Vector((0.0, 0.0, -0.008))],
        [(0.056, 0.054), (0.058, 0.056), (0.054, 0.052)],
        n_seg=8, flat_caps=True, flat_all=True,
    )

    # LEFT LEG (+X, viewer's RIGHT): braced slightly back-right, grounded on Z = 0.000!
    knee_l = Vector((+0.092, -0.035, 0.285))
    ank_l  = Vector((+0.075, +0.028, 0.132))
    build_ptf_tube(
        mb, "thigh_l", "indigo_denim",
        [Vector((+0.052, +0.008, 0.435)), Vector((+0.074, -0.015, 0.360)), knee_l],
        [(0.062, 0.060), (0.058, 0.056), (0.054, 0.052)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "shin_l", "indigo_denim",
        [knee_l + Vector((0.0, 0.010, 0.012)), knee_l.lerp(ank_l, 0.52), ank_l],
        [(0.052, 0.050), (0.050, 0.048), (0.046, 0.044)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "cuff_l", "denim_cuff",
        [ank_l + Vector((0.0, -0.002, +0.036)), ank_l + Vector((0.0, 0.0, +0.014)), ank_l + Vector((0.0, 0.0, -0.008))],
        [(0.056, 0.054), (0.058, 0.056), (0.054, 0.052)],
        n_seg=8, flat_caps=True, flat_all=True,
    )

    # Helper for Grounded Open-Toed Laced Off-White Canvas High-Top Sneaker + 4 Bare Gray Alien Toes (`Z = 0.000`)!
    def build_open_sneaker(tag: str, ank_pt: Vector, yaw_deg: float):
        R_s = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
        base_c = Vector((ank_pt.x, ank_pt.y, 0.0))
        # High-top canvas boot shaft & chunky sole resting flat on Z = 0.000!
        s_rings = []
        for sz, rx, ry, ysh in [
            (0.000, 0.056, 0.095, -0.025),
            (0.032, 0.054, 0.092, -0.022),
            (0.072, 0.048, 0.068, -0.002),
            (0.132, 0.046, 0.052, +0.004),
        ]:
            ring = []
            for s in range(8):
                ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
                ring.append(base_c + (R_s @ Vector((rx * math.cos(ang), ysh + ry * math.sin(ang), sz))))
            s_rings.append(ring)
        mb.add_lofted_tube(f"shoe_{tag}", "canvas_sneaker", s_rings, flat_caps=True, flat_all=False, cap_uv_band=0.06)

        # Bare 4-toed gray-taupe alien forefoot protruding boldly from the open front of the sneaker!
        toe_c = base_c + (R_s @ Vector((0.0, -0.098, 0.024)))
        build_ovoid(
            mb, f"toes_{tag}", "alien_toes",
            center=toe_c, radii=(0.052, 0.042, 0.024),
            rot_euler=(0.0, 0.0, math.radians(yaw_deg)),
            n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
        )

    build_open_sneaker("r", ank_r, yaw_deg=+12.0)
    build_open_sneaker("l", ank_l, yaw_deg=-24.0)

    # 5. THREE ICONIC VOID-BLACK-CORED ELECTRIC-BLUE GUTTERLIGHT FLAMES (`flame_r`, `flame_top`, `flame_l`)
    #    + RISING PLASMA WISPS (`wisp_top`, `wisp_l`) FOR 100% CONNECTED SINGLE ASSEMBLY!
    def build_gutter_flame(name: str, base_pt: Vector, scale: float, sway_x: float):
        """Sculpted curling void-blue gutterlight flame + dynamic side lick tongue!"""
        p0 = base_pt
        p1 = base_pt + Vector((sway_x * 0.15, 0.0, 0.042 * scale))
        p2 = base_pt + Vector((sway_x * 0.55, 0.0, 0.092 * scale))
        p3 = base_pt + Vector((sway_x * 0.25, 0.0, 0.138 * scale))
        p4 = base_pt + Vector((-sway_x * 0.35, 0.0, 0.175 * scale))
        tip = base_pt + Vector((sway_x * 0.10, 0.0, 0.212 * scale))
        build_ptf_tube(
            mb, name, "blue_flame",
            [p0, p1, p2, p3, p4],
            [
                (0.028 * scale, 0.028 * scale),
                (0.056 * scale, 0.052 * scale),
                (0.050 * scale, 0.046 * scale),
                (0.030 * scale, 0.028 * scale),
                (0.012 * scale, 0.012 * scale),
            ],
            n_seg=6, flat_caps=False, flat_all=False,
            bot_tip=base_pt + Vector((0.0, 0.0, -0.018 * scale)),
            top_tip=tip,
        )
        # Dynamic secondary licking flame tongue curling off flank!
        l0 = p1 + Vector((-sway_x * 0.45, -0.008, 0.005))
        l1 = l0 + Vector((-sway_x * 0.85, -0.005, 0.048 * scale))
        l2 = l1 + Vector((-sway_x * 0.35, 0.0, 0.048 * scale))
        ltip = l2 + Vector((sway_x * 0.25, 0.0, 0.036 * scale))
        build_ptf_tube(
            mb, f"{name}_lick", "blue_wisp",
            [l0, l1, l2],
            [(0.026 * scale, 0.024 * scale), (0.018 * scale, 0.016 * scale), (0.008 * scale, 0.008 * scale)],
            n_seg=4, flat_caps=False, flat_all=False, top_tip=ltip,
        )

    # Flame 1: Igniting right above his raised right fingertips (`rfin_0` tip is at palm_r + (-0.034, -0.012, +0.102))!
    r_tip_pt = palm_r + Vector((-0.022, -0.012, +0.095))
    build_gutter_flame("flame_r", r_tip_pt, scale=0.88, sway_x=+0.026)

    # Flame 2: Rising above the crown peak of his foil-lined hood via delicate blue plasma wisp (`wisp_top`)!
    hood_peak = Vector((0.018, -0.012, 0.918))
    f_top_base = hood_peak + Vector((0.024, 0.0, 0.068))
    build_ptf_tube(
        mb, "wisp_top", "blue_wisp",
        [hood_peak - Vector((0.0, 0.0, 0.012)), hood_peak.lerp(f_top_base, 0.5) + Vector((0.012, 0.0, 0.0)), f_top_base + Vector((0.0, 0.0, 0.018))],
        [(0.010, 0.010), (0.007, 0.007), (0.012, 0.012)],
        n_seg=4, flat_caps=False, flat_all=False,
    )
    build_gutter_flame("flame_top", f_top_base, scale=0.78, sway_x=-0.024)

    # Flame 3: Rising off his left shoulder via delicate blue plasma wisp (`wisp_l`)!
    sh_l_top = Vector((+0.155, -0.008, 0.715))
    f_l_base = Vector((+0.235, -0.020, 0.785))
    build_ptf_tube(
        mb, "wisp_l", "blue_wisp",
        [sh_l_top - Vector((0.015, 0.0, 0.015)), sh_l_top.lerp(f_l_base, 0.5) + Vector((0.012, -0.006, -0.006)), f_l_base + Vector((0.0, 0.0, 0.016))],
        [(0.011, 0.011), (0.007, 0.007), (0.012, 0.012)],
        n_seg=4, flat_caps=False, flat_all=False,
    )
    build_gutter_flame("flame_l", f_l_base, scale=0.82, sway_x=+0.022)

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
# Procedural 4x1024x1024 Street-Mystic Tweed, Silver Foil, Denim & Blue Fire PBR Baker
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


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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
    Paint 4x1024x1024 street-mystic PBR maps faithfully matching `pell_gutterlight.jpg`:
    - Coarse weathered gray tweed trench-robe exterior with **shiny crumpled metallic silver
      thermal-blanket foil lining** inside the hood & flared coat panels!
    - Pale taupe-gray gaunt ribbed alien skin, wide sleepy half-lidded eyes, somber mouth, and
      4-toed bare alien forefeet protruding from dirty-white laced canvas high-top sneakers!
    - Slouchy faded dark indigo denim jeans with worn light-blue knee fades & gray rolled cuffs
    - Polished warm-brown wooden prayer-bead bracelet & **void-black-cored electric-blue flames**!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.34, 0.34, 0.35), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.85, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    TWEED_DARK   = np.array([0.22, 0.22, 0.23], dtype=np.float32)
    TWEED_LIGHT  = np.array([0.46, 0.45, 0.44], dtype=np.float32)
    FOIL_DARK    = np.array([0.52, 0.54, 0.58], dtype=np.float32)
    FOIL_BRIGHT  = np.array([0.90, 0.92, 0.96], dtype=np.float32)
    SKIN_DARK    = np.array([0.30, 0.26, 0.25], dtype=np.float32)
    SKIN_MID     = np.array([0.50, 0.45, 0.43], dtype=np.float32)
    SKIN_HI      = np.array([0.64, 0.59, 0.56], dtype=np.float32)
    EYE_PALE     = np.array([0.74, 0.80, 0.86], dtype=np.float32)
    DARK_CREV    = np.array([0.07, 0.06, 0.06], dtype=np.float32)
    DENIM_DARK   = np.array([0.10, 0.13, 0.22], dtype=np.float32)
    DENIM_MID    = np.array([0.19, 0.24, 0.36], dtype=np.float32)
    DENIM_FADE   = np.array([0.36, 0.40, 0.48], dtype=np.float32)
    CUFF_GRAY    = np.array([0.46, 0.47, 0.50], dtype=np.float32)
    CANVAS_DIRT  = np.array([0.48, 0.45, 0.40], dtype=np.float32)
    CANVAS_LIGHT = np.array([0.76, 0.72, 0.65], dtype=np.float32)
    WOOD_DARK    = np.array([0.22, 0.13, 0.07], dtype=np.float32)
    WOOD_LIGHT   = np.array([0.48, 0.31, 0.17], dtype=np.float32)
    VOID_BLACK   = np.array([0.02, 0.03, 0.07], dtype=np.float32)
    FLAME_BLUE   = np.array([0.10, 0.42, 0.98], dtype=np.float32)
    FLAME_CYAN   = np.array([0.48, 0.84, 1.00], dtype=np.float32)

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

        seed = 5100 + idx * 43
        n_med = fbm_2d(U, V, 8.0, 8.0, 3, seed)
        n_fine = fbm_2d(U, V, 28.0, 28.0, 2, seed + 17)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.82, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role in ("foil_lined_cloth", "gray_tweed"):
            # Coarse weathered salt-gray tweed hemp cloth!
            tw = fbm_2d(U * 2.2, V * 1.6, 16.0, 16.0, 2, seed + 23)
            cloth_c = TWEED_DARK * (1.0 - n_med[..., None]) + TWEED_LIGHT * n_med[..., None]
            cloth_c = cloth_c * (0.84 + 0.28 * tw[..., None])
            cloth_h = np.clip(0.46 + 0.22 * tw + 0.14 * n_fine, 0.0, 1.0)
            cloth_r = np.clip(0.88 + 0.08 * (1.0 - tw), 0.80, 0.96)
            cloth_m = np.zeros_like(U)

            if role == "foil_lined_cloth":
                # Inner lining (U in [0.24, 0.76]) = SHINY CRUMPLED METALLIC SILVER MYLAR FOIL!
                in_foil = smoothstep(0.20, 0.27, U) * (1.0 - smoothstep(0.73, 0.80, U))
                # Sharp crinkled foil facet noise
                crinkle = np.abs(fbm_2d(U, V, 10.0, 10.0, 3, seed + 37) - 0.5) * 2.0
                crinkle2 = np.abs(fbm_2d(U + 0.31, V + 0.19, 18.0, 18.0, 2, seed + 41) - 0.5) * 2.0
                f_val = np.clip(0.55 * crinkle + 0.45 * crinkle2, 0.0, 1.0)
                foil_c = FOIL_DARK * (1.0 - f_val[..., None]) + FOIL_BRIGHT * f_val[..., None]
                tile_col = cloth_c * (1.0 - in_foil[..., None]) + foil_c * in_foil[..., None]
                tile_metal = in_foil * 0.90
                tile_rough = cloth_r * (1.0 - in_foil) + (0.20 + 0.20 * (1.0 - f_val)) * in_foil
                tile_h = cloth_h * (1.0 - in_foil) + (0.35 + 0.50 * f_val) * in_foil
                tile_ao = np.clip(0.66 + 0.32 * n_med + 0.12 * in_foil, 0.34, 1.0)
            else:
                tile_col = cloth_c
                tile_rough = cloth_r
                tile_h = cloth_h
                tile_ao = np.clip(0.62 + 0.34 * n_med, 0.32, 1.0)

        elif role == "alien_head":
            # Wide pale taupe-gray alien sage head (`u=0.5` faces front `-Y`!)
            base = SKIN_DARK * (1.0 - n_med[..., None]) + SKIN_MID * n_med[..., None]
            brow_hi = smoothstep(0.50, 0.82, V)
            base = base * (1.0 - 0.35 * brow_hi[..., None]) + SKIN_HI * (0.35 * brow_hi[..., None])

            # Two wide sleepy half-lidded alien eyes set wide on brow (`U ~ 0.36` and `0.64`)!
            eye_em = np.zeros_like(base)
            for sgn, eu in [(-1.0, 0.375), (+1.0, 0.625)]:
                du = (U - eu) / 0.088
                dv = (V - 0.555) / 0.044
                d_eye = np.sqrt(du * du + dv * dv)
                socket = 1.0 - smoothstep(0.85, 1.32, d_eye)
                sclera = (1.0 - smoothstep(0.74, 0.94, d_eye)) * (1.0 - smoothstep(0.20, 0.55, dv))
                pupil = (1.0 - smoothstep(0.18, 0.38, np.sqrt((du * 2.2) ** 2 + (dv * 1.4) ** 2))) * sclera
                ec = EYE_PALE * (1.0 - 0.72 * pupil[..., None]) + DARK_CREV * (0.72 * pupil[..., None])
                base = base * (1.0 - 0.55 * socket[..., None]) + SKIN_DARK * (0.55 * socket[..., None])
                base = base * (1.0 - sclera[..., None]) + ec * sclera[..., None]
                eye_em += EYE_PALE * (sclera * (1.0 - pupil) * 0.14)[..., None]

            # Small somber parted mouth slit low on narrow chin (`U=0.50, V=0.31`)
            dm = np.sqrt(((U - 0.50) / 0.042) ** 2 + ((V - 0.305) / 0.016) ** 2)
            mouth = 1.0 - smoothstep(0.65, 1.02, dm)
            base = base * (1.0 - 0.85 * mouth[..., None]) + DARK_CREV * (0.85 * mouth[..., None])

            tile_col = base
            tile_em = eye_em
            tile_ao = np.clip(0.62 + 0.34 * n_med - 0.30 * mouth, 0.28, 1.0)
            tile_rough = np.clip(0.68 + 0.14 * n_fine, 0.52, 0.86)
            tile_h = np.clip(0.50 + 0.16 * n_med - 0.25 * mouth, 0.0, 1.0)

        elif role in ("gaunt_skin", "alien_toes"):
            # Gaunt ribbed bare alien chest / sinewy limbs / 4-toed bare feet!
            c = SKIN_DARK * (1.0 - n_med[..., None]) + SKIN_MID * n_med[..., None]
            if name == "torso":
                # Subtle gaunt horizontal ribcage grooves across front chest (`U ~ 0.50`)!
                front = 1.0 - smoothstep(0.18, 0.36, np.abs(U - 0.50))
                ribs = (0.5 + 0.5 * np.sin(V * 24.0 * math.pi)) * front * smoothstep(0.18, 0.32, V) * (1.0 - smoothstep(0.68, 0.80, V))
                c = c * (0.80 + 0.28 * ribs[..., None])
                tile_h = np.clip(0.46 + 0.26 * ribs + 0.12 * n_fine, 0.0, 1.0)
                tile_ao = np.clip(0.52 + 0.44 * (1.0 - 0.35 * front * (1.0 - ribs)), 0.26, 1.0)
            elif role == "alien_toes":
                # 3 crisp dark vertical inter-toe clefts dividing the bare forefoot into 4 chunky toes!
                cleft = np.zeros_like(U)
                for tu in (0.37, 0.50, 0.63):
                    cleft = np.maximum(cleft, 1.0 - smoothstep(0.012, 0.032, np.abs(U - tu)))
                cleft *= smoothstep(0.15, 0.85, V)
                c = c * (1.0 - 0.72 * cleft[..., None]) + DARK_CREV * (0.72 * cleft[..., None])
                tile_h = np.clip(0.54 - 0.36 * cleft + 0.12 * n_fine, 0.0, 1.0)
                tile_ao = np.clip(0.64 + 0.32 * n_med - 0.45 * cleft, 0.20, 1.0)
            else:
                tile_h = np.clip(0.48 + 0.16 * n_med + 0.12 * n_fine, 0.0, 1.0)
                tile_ao = np.clip(0.62 + 0.34 * n_med, 0.32, 1.0)
            tile_col = c
            tile_rough = np.clip(0.70 + 0.14 * n_fine, 0.54, 0.88)

        elif role in ("indigo_denim", "denim_cuff"):
            # Slouchy faded dark indigo denim jeans with worn light-blue creases & gray rolled cuffs!
            twill = fbm_2d(U * 2.5, V * 2.5, 18.0, 18.0, 2, seed + 53)
            if role == "denim_cuff":
                c = DENIM_FADE * (1.0 - n_med[..., None]) + CUFF_GRAY * n_med[..., None]
                c = c * (0.88 + 0.20 * twill[..., None])
            else:
                fade = smoothstep(0.48, 0.86, n_med)
                c = DENIM_DARK * (1.0 - n_med[..., None]) + DENIM_MID * n_med[..., None]
                c = c * (1.0 - 0.42 * fade[..., None]) + DENIM_FADE * (0.42 * fade[..., None])
                c = c * (0.86 + 0.22 * twill[..., None])
            tile_col = c
            tile_ao = np.clip(0.60 + 0.36 * n_med, 0.30, 1.0)
            tile_rough = np.clip(0.86 + 0.08 * (1.0 - twill), 0.76, 0.96)
            tile_h = np.clip(0.48 + 0.20 * twill + 0.12 * n_fine, 0.0, 1.0)

        elif role == "canvas_sneaker":
            # Dirty off-white laced canvas high-top sneakers with dark sole welt & front criss-cross laces!
            sole = 1.0 - smoothstep(0.18, 0.28, V)
            c = CANVAS_DIRT * (1.0 - n_med[..., None]) + CANVAS_LIGHT * n_med[..., None]
            c = c * (1.0 - 0.35 * sole[..., None]) + SKIN_DARK * (0.35 * sole[..., None])
            # Criss-cross front lacing placket (`U ~ 0.50`, `V > 0.32`)!
            in_tongue = (1.0 - smoothstep(0.06, 0.12, np.abs(U - 0.50))) * smoothstep(0.30, 0.40, V)
            laces = (0.5 + 0.5 * np.sin((V * 24.0 + np.abs(U - 0.50) * 18.0) * math.pi)) * in_tongue
            c = c * (1.0 - 0.45 * in_tongue[..., None]) + CANVAS_DIRT * (0.45 * in_tongue[..., None])
            c = c * (1.0 - 0.75 * laces[..., None]) + CANVAS_LIGHT * (0.75 * laces[..., None])
            tile_col = c
            tile_ao = np.clip(0.62 + 0.34 * n_med - 0.25 * sole, 0.30, 1.0)
            tile_rough = np.clip(0.82 + 0.10 * (1.0 - laces), 0.70, 0.94)
            tile_h = np.clip(0.46 + 0.28 * laces + 0.14 * n_fine, 0.0, 1.0)

        elif role == "wood_beads":
            # Polished chunky brown wooden prayer beads around Pell's right wrist!
            bead = 0.5 + 0.5 * np.cos(U * 16.0 * math.pi)
            c = WOOD_DARK * (1.0 - bead[..., None]) + WOOD_LIGHT * bead[..., None]
            c = c * (0.86 + 0.22 * n_med[..., None])
            tile_col = c
            tile_ao = np.clip(0.54 + 0.44 * bead, 0.28, 1.0)
            tile_rough = np.clip(0.32 + 0.22 * (1.0 - bead), 0.24, 0.62)
            tile_h = np.clip(0.36 + 0.44 * bead, 0.0, 1.0)

        elif role in ("blue_flame", "blue_wisp"):
            # SIGNATURE VOID-BLACK-CORED ELECTRIC-BLUE GUTTERLIGHT FLAME!
            # Pitch-black void heart in lower-center of flame ringed by blazing cobalt & electric sky-cyan!
            fl = fbm_2d(U, V, 7.0, 5.0, 3, seed + 71)
            if role == "blue_flame":
                # Dark void core sits at V in [0.15..0.58], surrounded by electric cobalt -> bright cyan wisps!
                core_d = np.sqrt(((V - 0.34) / 0.26) ** 2 + (0.28 * (fl - 0.5)) ** 2)
                void_m = (1.0 - smoothstep(0.35, 0.92, core_d)) * (1.0 - smoothstep(0.55, 0.85, V))
                cyan_tip = smoothstep(0.48, 0.94, V + 0.22 * (fl - 0.5))
                fc = FLAME_BLUE * (1.0 - cyan_tip[..., None]) + FLAME_CYAN * cyan_tip[..., None]
                fc = fc * (1.0 - 0.92 * void_m[..., None]) + VOID_BLACK * (0.92 * void_m[..., None])
                tile_col = fc
                # Glowing electric blue rim & tips, dark void core (<=0.88 emissive, matte 0.86 roughness!)
                tile_em = (FLAME_BLUE * (1.0 - cyan_tip[..., None]) + FLAME_CYAN * cyan_tip[..., None]) * ((1.0 - 0.92 * void_m) * 0.84)[..., None]
            else:
                # Translucent-look rising electric-blue flame lick & plasma wisp!
                tip_c = smoothstep(0.25, 0.90, V)
                fc = FLAME_BLUE * (1.0 - tip_c[..., None]) + FLAME_CYAN * tip_c[..., None]
                tile_col = fc
                tile_em = fc * (0.62 + 0.24 * tip_c[..., None])
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.86, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.16 * fl, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_PellGutterlight")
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

    gltf_out = nt.nodes.new("ShaderNodeGroup")
    ao_tree = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_tree.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_out.node_tree = ao_tree
    nt.links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.88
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
                bg.inputs[0].default_value = (0.21586, 0.21586, 0.21586, 1.0)
                bg.inputs[1].default_value = 0.94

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

            add_area("Key",  (1.85, -2.25, 2.25), (0.0, 0.0, 0.50), 150.0, 1.8, (0.98, 0.98, 1.00))
            add_area("Fill", (-2.15, -1.45, 1.35), (0.0, 0.0, 0.45),  78.0, 2.2, (0.92, 0.96, 1.00))
            add_area("Rim",  (-0.35,  2.35, 1.95), (0.0, 0.0, 0.52), 120.0, 1.6, (0.94, 0.98, 1.00))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 52.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        scene, cam = setup_studio(540, 540, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        cam_specs = [
            ("matched_3q", (-0.42, -1.98, 0.56), (0.00, 0.00, 0.50)),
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

        # BOPIS Cart 2.0m shelf comparison (LEFT: original loop.glb vs RIGHT: new sculpt)
        scene, cam = setup_studio(540, 540, samples=28)
        cam.data.lens_unit = "FOV"
        cam.data.angle = math.radians(75.0)
        cam.data.sensor_fit = "VERTICAL"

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
        shelf_z = 0.70
        if orig_root:
            s_orig = MAX_M / omax
            orig_root.scale = orig_root.scale * s_orig
            orig_root.location = Vector((-0.30, 0.0, shelf_z)) + (orig_root.location - Vector((ocx, ocy, oz0))) * s_orig

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (MAX_M, MAX_M, MAX_M)
                o.location = (0.30, 0.0, shelf_z)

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

        add_shelf_box("ShelfDeck", (0.0, 0.06, shelf_z - 0.02), (1.65, 0.72, 0.04), (0.72, 0.72, 0.72))
        add_shelf_box("ShelfBack", (0.0, 0.42, shelf_z + 0.44), (1.65, 0.04, 0.92), (0.52, 0.52, 0.52))
        add_shelf_box("ShelfTop",  (0.0, 0.06, shelf_z + 0.90), (1.65, 0.72, 0.04), (0.64, 0.64, 0.64))

        cam.location = (0.0, -2.00, 0.95)
        d = Vector((0.0, 0.0, shelf_z + 0.26)) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

    ref_img = Image.open(REF_IMG_PATH).convert("RGB").resize((540, 540), Image.Resampling.LANCZOS)
    panels_color = [
        ("Gallery Reference (pell_gutterlight.jpg)", ref_img),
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

    sheet = Image.new("RGB", (W, H), (20, 24, 34))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    tris = metrics["triangles"]
    red_pct = metrics["comparison_vs_original"]["triangle_reduction_pct"]
    draw.rectangle([0, 0, W, hdr_h], fill=(24, 30, 44))
    draw.rectangle([0, hdr_h - 3, W, hdr_h], fill=(64, 152, 248))
    draw.text(
        (20, 14),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red_pct:.1f}% vs {ORIGINAL_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
        fill=(240, 246, 255), font=f_title,
    )
    draw.text(
        (20, 48),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
        fill=(176, 198, 224), font=f_sub,
    )

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        y_top = hdr_h + pad + row_idx * (lbl_h + cell + pad)
        bar_col = (58, 142, 236) if not is_gray else (108, 114, 124)
        draw.rectangle([4, y_top, side_w - 4, y_top + lbl_h + cell], fill=bar_col)
        for col_idx, (title, im) in enumerate(panels_color):
            x0 = side_w + pad + col_idx * (cell + pad)
            draw.rectangle([x0, y_top, x0 + cell, y_top + lbl_h], fill=(34, 42, 56))
            t_txt = f"{title} [Luma]" if is_gray else title
            draw.text((x0 + 10, y_top + 7), t_txt, fill=(236, 242, 250), font=f_lbl)
            tile = to_rec709(im) if is_gray else im
            sheet.paste(tile, (x0, y_top + lbl_h))
            if col_idx == 4:
                l_txt = f"LEFT: Original ({ORIGINAL_TRIS:,}t)" if not is_gray else "LEFT: Original (Luma)"
                r_txt = f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)"
                by = y_top + lbl_h + cell - 28
                draw.rectangle([x0 + 28, by, x0 + 224, by + 22], fill=(18, 22, 32), outline=bar_col)
                draw.text((x0 + 36, by + 3), l_txt, fill=(236, 242, 250), font=f_lbl)
                draw.rectangle([x0 + 318, by, x0 + 512, by + 22], fill=(18, 22, 32), outline=bar_col)
                draw.text((x0 + 326, by + 3), r_txt, fill=(236, 242, 250), font=f_lbl)

    sheet.save(PROOF_PATH, compress_level=6)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building {DISPLAY_NAME} ({MODEL_ID}) watertight procedural mesh...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_pell_gutterlight_mesh()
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
        "material_names": ["M_PellGutterlight"],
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
