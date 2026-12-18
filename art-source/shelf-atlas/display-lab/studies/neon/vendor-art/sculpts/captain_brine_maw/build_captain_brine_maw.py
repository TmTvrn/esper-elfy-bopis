#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (`bpy`) builder for **Captain Brine Maw** (`captain_brine_maw`,
Gallery #502, Abyss).

Builds a gritty, ultra-iconic, low-poly **OPAQUE PBR** replacement sculpt (~2,220 tris — ~64%
reduction from `scenery/loop.glb`'s `6,196` raw tris!) preserving every detail from
`casting/refs/captain_brine_maw.jpg` and matching `loop.glb`'s shelf footprint (`max_m: 0.779`):
  - Barnacle-encrusted hunched mottled whale-hide cyclops head with ONE huge cloudy milky-white
    eye beneath a heavy scarred upper eyelid (slashed diagonally by twin crimson battle scars),
    an arched recessed vertical ivory baleen-tooth maw, and 8 volcano-shaped marine barnacles
    creeping across his crown and right peacoat shoulder
  - Thick chunky crimson-rust ribbed knit sailor scarf wound in layered folds around his neck
  - Heavy navy-blue double-breasted wool peacoat with upturned storm collar, crisp notched lapels,
    and 6 cream-bone 4-hole maritime coat buttons (`2 x 3`)
  - Webbed 3-fingered abyssal sea-creature hands: right webbed claw hanging low at his side, left
    hand clasping a tall rusted iron single-barbed whaler harpoon grounded on `Z = 0.000` with
    rope lashing and heavy hanging coils of dark tarred whaling rope
  - Asymmetric sea-captain legs grounded cleanly on `Z = 0.000`: scuffed black leather sailor boot
    on the right (`-X`) and a barnacled whalebone-socket driftwood peg-leg on the left (`+X`)!

Strict Save Sparky / Neon Vendor Sculpt contract:
  - 1 OPAQUE PBR draw call (`M_CaptainBrineMaw`), 4x1024x1024 packed PNGs (albedo, ORM, normal, emissive)
  - Guaranteed >= 15px disjoint UV gutters with 6px dilation bleed (`0` UV overlaps, `0` OOB)
  - Exact root node `"captain_brine_maw"`, `extras: {"model": "captain_brine_maw",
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
MODEL_ID = "captain_brine_maw"
DISPLAY_NAME = "Captain Brine Maw"
GALLERY_ID = 502
CATEGORY = "Abyss"
HOME = "abyss"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.779
ORIGINAL_TRIS = 6196
ORIGINAL_DIMS = [0.7785, 0.4312, 1.0]

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
REF_IMG_PATH = DISPLAY_LAB / "casting/refs/captain_brine_maw.jpg"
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
# Disjoint 46-Tile UV Atlas Layout (Strict >= 15.5px gutters for 6px dilation!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    6-row disjoint UV atlas covering all 46 watertight shells with guaranteed >= 15.5px
    clear gutters between every pair of UV islands and >= 12px outer border margin!
    """
    m = 0.012
    gap_v = 0.0152
    layout = {}

    def pack_row(names: list, weights: list, v0: float, v1: float, gap_u: float = 0.0155):
        avail = 1.0 - 2.0 * m - gap_u * (len(names) - 1)
        wsum = sum(weights)
        u = m
        for name, w in zip(names, weights):
            du = avail * (w / wsum)
            layout[name] = (u, v0, u + du, v1)
            u += du + gap_u

    # Row heights sum to 0.900; 2*0.012 + 5*0.0152 = 0.100 -> total 1.000
    rows_h = [0.220, 0.155, 0.145, 0.130, 0.125, 0.125]
    v_top = 1.0 - m
    v_bands = []
    for h in rows_h:
        v_bot = v_top - h
        v_bands.append((v_bot, v_top))
        v_top = v_bot - gap_v

    # Row 1 (5 large hero tiles: peacoat, whale head, scarred milky cyclops eye, baleen maw, upper scarf)
    pack_row(
        ["coat_body", "head", "eye_ball", "maw_baleen", "scarf_upper"],
        [1.35, 1.30, 0.85, 0.80, 0.85],
        *v_bands[0], gap_u=0.016,
    )
    # Row 2 (7 tiles: lower scarf, storm collar, 4 sleeve shells, scarred upper eyelid)
    pack_row(
        ["scarf_lower", "collar_back", "uarm_r", "farm_r", "uarm_l", "farm_l", "eyelid_top"],
        [1.1, 1.1, 1.0, 1.0, 1.0, 1.0, 0.8],
        *v_bands[1], gap_u=0.0155,
    )
    # Row 3 (8 tiles: lapels, black sea-boot, bone peg-leg, harpoon shaft, rope lashing)
    pack_row(
        ["lapel_r", "lapel_l", "boot_shaft", "boot_foot", "peg_cuff", "peg_leg", "harpoon_shaft", "rope_lash"],
        [1.0] * 8,
        *v_bands[2], gap_u=0.0155,
    )
    # Row 4 (9 tiles: hanging tarred rope coils, webbed sea hands & claws)
    pack_row(
        ["rope_coil_0", "rope_coil_1", "hand_r", "hand_l", "rfin_0", "rfin_1", "rfin_2", "lfin_0", "lfin_1"],
        [1.2, 1.2, 1.1, 1.1, 0.85, 0.85, 0.85, 0.85, 0.85],
        *v_bands[3], gap_u=0.0155,
    )
    # Row 5 (10 tiles: harpoon head/collar/barb, 6 bone peacoat buttons, first barnacle)
    pack_row(
        ["harpoon_collar", "harpoon_blade", "harpoon_barb"] + [f"btn_{i}" for i in range(6)] + ["barn_0"],
        [1.0] * 10,
        *v_bands[4], gap_u=0.0155,
    )
    # Row 6 (7 tiles: remaining 7 marine barnacles)
    pack_row(
        [f"barn_{i}" for i in range(1, 8)],
        [1.0] * 7,
        *v_bands[5], gap_u=0.016,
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
    n_seg: int = 8,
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
):
    """Smooth ovoid with u=0.5 facing -Y (front) and seam hidden at +Y (back)."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    bot_pt = center + rot @ Vector((0.0, 0.0, -rz * 0.99))
    top_pt = center + rot @ Vector((0.0, 0.0, +rz * 0.99))
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


def build_disc_button(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radius: float,
    thick: float,
    normal_dir: Vector,
    n_seg: int = 6,
):
    """Chunky round cream-bone maritime coat button (24 tris, crisp front face on V=1 cap!)."""
    n = normal_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u = n.cross(ref).normalized()
    v = n.cross(u).normalized()
    rings = []
    for t_s, r_s in [(-0.5, 0.85), (0.0, 1.0), (+0.5, 0.92)]:
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            ring.append(center + n * (thick * t_s) + (u * math.cos(ang) + v * math.sin(ang)) * (radius * r_s))
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=True, cap_uv_band=0.22)


def build_barnacle(
    mb: MeshBuilder,
    name: str,
    base_pt: Vector,
    out_dir: Vector,
    base_r: float,
    height: float,
):
    """Chunky volcano-shaped calcareous marine barnacle (16 tris, dark crater painted on top cap!)."""
    n = out_dir.normalized()
    p0 = base_pt - n * (height * 0.25)  # embed base solidly into host shell!
    p1 = base_pt + n * height
    build_ptf_tube(
        mb, name, "barnacle",
        [p0, p1],
        [(base_r, base_r), (base_r * 0.52, base_r * 0.52)],
        n_seg=4, flat_caps=True, flat_all=True, cap_uv_band=0.24,
        phase=math.pi / 4.0,
    )


def build_flap_shell(
    mb: MeshBuilder,
    name: str,
    role: str,
    spine_pts: list,
    width_list: list,
    thick_list: list,
    outward_hint: Vector,
    n_seg: int = 4,
    flat_all: bool = True,
):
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
            ang = math.pi * 0.25 + 2.0 * math.pi * s / n_seg
            ring.append(spine_pts[i] + side * (hw * math.cos(ang)) + fn * (ht * math.sin(ang)))
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=flat_all, cap_uv_band=0.06)


# ---------------------------------------------------------------------------
# Sculpt Captain Brine Maw Geometry (Canonical -Y facing, abyssal whaler!)
# ---------------------------------------------------------------------------
def build_captain_brine_maw_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. HEAVY NAVY-BLUE DOUBLE-BREASTED WOOL PEACOAT (`coat_body`, `collar_back`, `lapel_r/l`, `btn_0..5`)
    # Broad, burly, hunched sailor barrel torso (`Z = 0.245..0.725`)!
    coat_specs = [
        (Vector((0.00,  0.008, 0.245)), 0.238, 0.175, 2.5),  # 0: flared heavy wool hem
        (Vector((0.00,  0.000, 0.345)), 0.232, 0.178, 2.5),  # 1: lower belly
        (Vector((0.00, -0.010, 0.460)), 0.245, 0.188, 2.6),  # 2: burly waist/chest
        (Vector((0.00, -0.014, 0.585)), 0.268, 0.192, 2.7),  # 3: broad sailor chest
        (Vector((0.00, -0.005, 0.690)), 0.245, 0.178, 2.6),  # 4: hunched shoulders
        (Vector((0.00,  0.000, 0.740)), 0.178, 0.150, 2.4),  # 5: neck collar opening
    ]
    coat_rings = []
    n_seg_c = 12
    for tc, rx, ry, sp in coat_specs:
        ring = []
        for s in range(n_seg_c):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_c
            ca, sa = math.cos(ang), math.sin(ang)
            ex = 2.0 / sp
            cx = math.copysign(abs(ca) ** ex, ca)
            cy = math.copysign(abs(sa) ** ex, sa)
            ring.append(tc + Vector((rx * cx, ry * cy, 0.0)))
        coat_rings.append(ring)
    mb.add_lofted_tube("coat_body", "navy_wool", coat_rings, flat_caps=True, flat_all=False, cap_uv_band=0.06)

    # Wide Upturned Navy Wool Storm Collar framing the back & sides of his barnacled whale head!
    col_pts = [
        Vector((-0.210, -0.065, 0.720)),
        Vector((-0.205,  0.055, 0.768)),
        Vector((-0.115,  0.168, 0.802)),
        Vector(( 0.000,  0.195, 0.812)),
        Vector((+0.115,  0.168, 0.802)),
        Vector((+0.205,  0.055, 0.768)),
        Vector((+0.210, -0.065, 0.720)),
    ]
    build_ptf_tube(
        mb, "collar_back", "navy_wool",
        col_pts,
        [(0.022, 0.065), (0.024, 0.088), (0.024, 0.095), (0.024, 0.098),
         (0.024, 0.095), (0.024, 0.088), (0.022, 0.065)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True, squircle_p=2.8,
    )

    # Twin Crisp Notched Double-Breasted Peacoat Lapels folding boldly across upper chest!
    build_flap_shell(
        mb, "lapel_r", "navy_wool",
        [Vector((-0.175, -0.135, 0.715)), Vector((-0.140, -0.198, 0.635)), Vector((-0.070, -0.205, 0.562))],
        width_list=[0.048, 0.082, 0.056],
        thick_list=[0.018, 0.022, 0.016],
        outward_hint=Vector((-0.25, -1.0, 0.15)),
        n_seg=4, flat_all=True,
    )
    build_flap_shell(
        mb, "lapel_l", "navy_wool",
        [Vector((+0.175, -0.135, 0.715)), Vector((+0.140, -0.198, 0.635)), Vector((+0.070, -0.205, 0.562))],
        width_list=[0.048, 0.082, 0.056],
        thick_list=[0.018, 0.022, 0.016],
        outward_hint=Vector((+0.25, -1.0, 0.15)),
        n_seg=4, flat_all=True,
    )

    # 6 Iconic Cream-Bone 4-Hole Double-Breasted Maritime Coat Buttons (`2 columns x 3 rows`) embedded solidly into coat!
    btn_positions = [
        (Vector((-0.052, -0.192, 0.515)), Vector((-0.12, -1.0, 0.05))),
        (Vector((+0.088, -0.188, 0.520)), Vector((+0.22, -1.0, 0.05))),
        (Vector((-0.055, -0.186, 0.425)), Vector((-0.12, -1.0, 0.00))),
        (Vector((+0.086, -0.182, 0.430)), Vector((+0.22, -1.0, 0.00))),
        (Vector((-0.058, -0.174, 0.335)), Vector((-0.12, -1.0, -0.05))),
        (Vector((+0.084, -0.170, 0.340)), Vector((+0.22, -1.0, -0.05))),
    ]
    for bi, (bp, bn) in enumerate(btn_positions):
        build_disc_button(mb, f"btn_{bi}", "bone_button", bp, radius=0.026, thick=0.018, normal_dir=bn, n_seg=6)

    # 2. CHUNKY CRIMSON-RUST RIBBED KNIT SAILOR SCARF (`scarf_lower`, `scarf_upper`)
    def build_scarf_loop(name: str, z_c: float, rx: float, ry: float, tube_r: float, tilt_y: float):
        rings = []
        n_loop = 12
        n_sec = 6
        for i in range(n_loop):
            ang = math.pi * 0.5 + 2.0 * math.pi * i / n_loop
            ca, sa = math.cos(ang), math.sin(ang)
            dip = -0.025 * max(0.0, -sa)
            sc = Vector((rx * ca, -0.012 + ry * sa, z_c + dip + tilt_y * ca))
            rad = Vector((ca, sa, 0.0)).normalized()
            up_v = Vector((0.0, 0.0, 1.0))
            ring = []
            for s in range(n_sec):
                phi = 2.0 * math.pi * s / n_sec
                ring.append(sc + rad * (tube_r * 0.92 * math.cos(phi)) + up_v * (tube_r * 1.15 * math.sin(phi)))
            rings.append(ring)
        mb.add_closed_loop_tube(name, "knit_scarf", rings, flat_all=False)

    build_scarf_loop("scarf_lower", z_c=0.708, rx=0.168, ry=0.160, tube_r=0.044, tilt_y=+0.012)
    build_scarf_loop("scarf_upper", z_c=0.758, rx=0.164, ry=0.156, tube_r=0.040, tilt_y=-0.010)

    # 3. BARNACLE-ENCRUSTED CYCLOPS WHALE-MAW HEAD (`head`, `eye_ball`, `eyelid_top`, `maw_baleen`, `barn_0..7`)
    HEAD_C = Vector((0.000, -0.018, 0.848))
    HEAD_EULER = (math.radians(-6.0), 0.0, math.radians(-5.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    def hp(lx, ly, lz):
        return HEAD_C + (HEAD_ROT @ Vector((lx, ly, lz)))

    # Hunched massive whale-hide cranium dome (14 seg x 7 rings -> silky organic curves!)
    build_ovoid(
        mb, "head", "whale_skin",
        center=HEAD_C, radii=(0.162, 0.162, 0.148),
        rot_euler=HEAD_EULER, n_seg=14, n_rings=7,
        flat_caps=False, flat_all=False,
    )

    # ONE HUGE CLOUDY MILKY-WHITE CYCLOPS EYE SLASHED BY TWIN RED SCARS (`eye_ball`, `eyelid_top`)!
    build_ovoid(
        mb, "eye_ball", "milky_eye",
        center=hp(0.000, -0.132, +0.022),
        radii=(0.072, 0.042, 0.048),
        rot_euler=HEAD_EULER, n_seg=10, n_rings=5,
        flat_caps=False, flat_all=False,
    )
    # Heavy overhanging scarred upper eyelid casting a stern salty scowl over the milky eye!
    lid_pts = [
        hp(-0.084, -0.132, +0.036),
        hp(-0.045, -0.164, +0.056),
        hp( 0.000, -0.172, +0.060),
        hp(+0.045, -0.164, +0.056),
        hp(+0.084, -0.132, +0.036),
    ]
    build_ptf_tube(
        mb, "eyelid_top", "whale_lid",
        lid_pts,
        [(0.014, 0.014), (0.019, 0.020), (0.021, 0.022), (0.019, 0.020), (0.014, 0.014)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False,
    )

    # SIGNATURE ARCHED VERTICAL BALEEN-TOOTHED WHALE MAW (`maw_baleen`) tucked directly below the eye!
    build_ovoid(
        mb, "maw_baleen", "baleen_maw",
        center=hp(0.000, -0.134, -0.058),
        radii=(0.078, 0.040, 0.056),
        rot_euler=HEAD_EULER, n_seg=10, n_rings=4,
        flat_caps=False, flat_all=False,
    )

    # 8 Stubby Volcano-Shaped Calcareous Marine Barnacles embedded solidly on right scalp & right shoulder!
    head_barnacles = [
        (hp(-0.118, -0.048, +0.072), Vector((-0.82, -0.32, +0.48)), 0.028, 0.022),
        (hp(-0.132, -0.014, +0.025), Vector((-0.92, -0.12, +0.28)), 0.026, 0.020),
        (hp(-0.088, -0.032, +0.112), Vector((-0.58, -0.22, +0.78)), 0.026, 0.019),
        (hp(-0.040, -0.020, +0.136), Vector((-0.25, -0.15, +0.95)), 0.024, 0.017),
        (hp(+0.042, -0.010, +0.132), Vector((+0.28, -0.08, +0.94)), 0.023, 0.016),
    ]
    for bi, (bpt, bdir, br, bh) in enumerate(head_barnacles):
        build_barnacle(mb, f"barn_{bi}", bpt, HEAD_ROT @ bdir, br, bh)

    # 4. HEAVY PEACOAT SLEEVES & WEBBED 3-FINGERED ABYSSAL HANDS (`uarm_r/l`, `farm_r/l`, `hand_r/l`, `rfin_0..2`, `lfin_0..1`)
    elbow_r = Vector((-0.345, -0.005, 0.510))
    wrist_r = Vector((-0.365, -0.045, 0.372))
    build_ptf_tube(
        mb, "uarm_r", "navy_wool",
        [Vector((-0.205, -0.005, 0.648)), Vector((-0.288, -0.005, 0.605)), elbow_r],
        [(0.092, 0.088), (0.096, 0.092), (0.092, 0.088)],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.4,
    )
    build_ptf_tube(
        mb, "farm_r", "navy_wool",
        [Vector((-0.338, -0.008, 0.525)), Vector((-0.355, -0.028, 0.448)), wrist_r],
        [(0.090, 0.086), (0.088, 0.084), (0.078, 0.076)],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.4,
    )
    # 3 barnacles visibly encrusting the outer-upper surface of his weathered right peacoat sleeve!
    u_c0 = Vector((-0.245, -0.005, 0.628))
    u_c1 = Vector((-0.295, -0.005, 0.592))
    u_c2 = Vector((-0.328, -0.005, 0.538))
    sleeve_barnacles = [
        (u_c0 + Vector((-0.048, -0.022, +0.068)), Vector((-0.58, -0.24, +0.78)), 0.024, 0.022),
        (u_c1 + Vector((-0.072, -0.026, +0.046)), Vector((-0.80, -0.26, +0.54)), 0.024, 0.022),
        (u_c2 + Vector((-0.080, -0.026, +0.024)), Vector((-0.90, -0.28, +0.32)), 0.022, 0.020),
    ]
    for si, (bpt, bdir, br, bh) in enumerate(sleeve_barnacles):
        build_barnacle(mb, f"barn_{5 + si}", bpt, bdir, br, bh)

    # Mottled Olive-Gray Webbed Right Sea-Hand (`hand_r` + 3 splayed chunky webbed claws `rfin_0..2`)!
    palm_r = wrist_r + Vector((-0.008, -0.014, -0.035))
    build_ovoid(
        mb, "hand_r", "webbed_hand",
        center=palm_r, radii=(0.068, 0.056, 0.064),
        rot_euler=(math.radians(8.0), math.radians(14.0), math.radians(-12.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )
    rfin_specs = [
        (Vector((-0.035, -0.015, -0.032)), Vector((-0.068, -0.032, -0.105))),  # outer claw
        (Vector((+0.005, -0.028, -0.038)), Vector((+0.008, -0.068, -0.112))),  # middle claw
        (Vector((+0.042, -0.020, -0.022)), Vector((+0.088, -0.052, -0.058))),  # inner thumb claw
    ]
    for fi, (foff, ftip) in enumerate(rfin_specs):
        p0 = palm_r + foff
        p1 = palm_r + ftip
        build_ptf_tube(
            mb, f"rfin_{fi}", "webbed_hand",
            [p0, p0.lerp(p1, 0.65)],
            [(0.026, 0.024), (0.016, 0.015)],
            n_seg=6, flat_caps=False, flat_all=False,
            top_tip=p1,
        )

    # Character's LEFT arm (+X, viewer's RIGHT): extended outward to firmly grip his tall rusted Iron Harpoon!
    elbow_l = Vector((+0.335, -0.018, 0.638))
    wrist_l = Vector((+0.398, -0.072, 0.625))
    build_ptf_tube(
        mb, "uarm_l", "navy_wool",
        [Vector((+0.205, -0.005, 0.655)), Vector((+0.275, -0.012, 0.650)), elbow_l],
        [(0.090, 0.086), (0.092, 0.088), (0.086, 0.082)],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.4,
    )
    build_ptf_tube(
        mb, "farm_l", "navy_wool",
        [Vector((+0.320, -0.018, 0.638)), Vector((+0.365, -0.048, 0.632)), wrist_l],
        [(0.084, 0.080), (0.082, 0.078), (0.074, 0.072)],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.4,
    )
    # Left webbed hand clasping cleanly around the harpoon shaft!
    harp_grip = Vector((+0.378, -0.108, 0.622))
    palm_l = Vector((+0.415, -0.095, 0.622))
    build_ovoid(
        mb, "hand_l", "webbed_hand",
        center=palm_l, radii=(0.062, 0.056, 0.062),
        rot_euler=(0.0, math.radians(-12.0), math.radians(15.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )
    # Twin thick webbed fingers curling across front of the harpoon pole!
    for fi, dz in enumerate([+0.024, -0.022]):
        p0 = palm_l + Vector((-0.015, -0.032, dz))
        p1 = harp_grip + Vector((-0.032, -0.024, dz - 0.004))
        build_ptf_tube(
            mb, f"lfin_{fi}", "webbed_hand",
            [p0, p0.lerp(p1, 0.65)],
            [(0.022, 0.020), (0.015, 0.014)],
            n_seg=6, flat_caps=False, flat_all=False,
            top_tip=p1,
        )

    # 5. ASYMMETRIC SEA-CAPTAIN LEGS GROUNDED STRICTLY ON Z = 0.000!
    # RIGHT LEG (-X, viewer's LEFT): Scuffed Black Leather Sailor Boot (`boot_shaft`, `boot_foot`)!
    build_ptf_tube(
        mb, "boot_shaft", "leather_boot",
        [
            Vector((-0.145, 0.000, 0.285)),
            Vector((-0.155, -0.005, 0.205)),
            Vector((-0.162, -0.008, 0.130)),
            Vector((-0.165, -0.005, 0.072)),
        ],
        [(0.082, 0.080), (0.076, 0.074), (0.068, 0.068), (0.072, 0.076)],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.2,
    )
    # Grounded black leather boot foot resting flat on Z = 0.000!
    boot_yaw = math.radians(14.0)
    R_bt = Matrix.Rotation(boot_yaw, 3, "Z")
    boot_c = Vector((-0.172, -0.035, 0.0))
    boot_rings = []
    for bz, rx, ry, y_sh in [
        (0.000, 0.078, 0.118, -0.022),
        (0.034, 0.076, 0.115, -0.020),
        (0.072, 0.068, 0.095, -0.005),
        (0.098, 0.060, 0.075, +0.012),
    ]:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            p = Vector((rx * math.cos(ang), y_sh + ry * math.sin(ang), bz))
            ring.append(boot_c + (R_bt @ p))
        boot_rings.append(ring)
    mb.add_lofted_tube("boot_foot", "leather_boot", boot_rings, flat_caps=True, flat_all=False, cap_uv_band=0.07)

    # LEFT LEG (+X, viewer's RIGHT): Barnacled Whalebone Socket (`peg_cuff`) + Tapered Driftwood Peg-Leg (`peg_leg`) on Z = 0.000!
    build_ptf_tube(
        mb, "peg_cuff", "bone_peg",
        [
            Vector((+0.138, 0.010, 0.285)),
            Vector((+0.145, 0.006, 0.242)),
            Vector((+0.148, 0.004, 0.198)),
        ],
        [(0.078, 0.076), (0.084, 0.082), (0.062, 0.060)],
        n_seg=10, flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "peg_leg", "bone_peg",
        [
            Vector((+0.148, 0.004, 0.215)),
            Vector((+0.152, 0.002, 0.140)),
            Vector((+0.156, 0.000, 0.065)),
            Vector((+0.160, 0.000, 0.000)),  # grounded strictly on Z = 0.000!
        ],
        [(0.044, 0.044), (0.034, 0.034), (0.025, 0.025), (0.018, 0.018)],
        n_seg=8, flat_caps=True, flat_all=False,
    )

    # 6. TALL RUSTED IRON BARBED WHALER HARPOON & COILED TARRED WHALING ROPE!
    # Standing cleanly from Z = 0.000 (butt cap on shelf!) through left hand (`harp_grip`) up to Z = 1.000!
    h_bot = Vector((+0.308, -0.105, 0.000))
    h_top = Vector((+0.415, -0.112, 0.905))
    h_dir = (h_top - h_bot).normalized()
    # Verify shaft passes straight through harp_grip (~z=0.622 -> t~0.687 -> x=0.381, y=-0.110 -> dead center in hand_l!)
    build_ptf_tube(
        mb, "harpoon_shaft", "rusted_iron",
        [h_bot, h_bot + h_dir * 0.035, h_bot.lerp(h_top, 0.50), h_top],
        [(0.025, 0.025), (0.019, 0.019), (0.018, 0.018), (0.017, 0.017)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Forged socket collar ferrule below harpoon spearhead
    col_p0 = h_top - h_dir * 0.045
    col_p1 = h_top + h_dir * 0.025
    build_ptf_tube(
        mb, "harpoon_collar", "rusted_iron",
        [col_p0, col_p0.lerp(col_p1, 0.55), col_p1],
        [(0.024, 0.024), (0.029, 0.029), (0.019, 0.019)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    # Sharp forged rusted-iron whaler spearhead (`harpoon_blade`) + fierce asymmetric single iron barb (`harpoon_barb`)!
    b_base = h_top + h_dir * 0.010
    b_tip  = h_top + h_dir * 0.145
    build_ptf_tube(
        mb, "harpoon_blade", "rusted_iron",
        [b_base, b_base.lerp(b_tip, 0.35)],
        [(0.024, 0.012), (0.020, 0.010)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, top_tip=b_tip,
    )
    barb_root = b_base.lerp(b_tip, 0.52) + Vector((0.008, 0.0, 0.0))
    barb_tip  = b_base + Vector((+0.068, 0.0, +0.022))
    build_ptf_tube(
        mb, "harpoon_barb", "rusted_iron",
        [barb_root, barb_root.lerp(barb_tip, 0.55)],
        [(0.016, 0.010), (0.011, 0.008)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, top_tip=barb_tip,
    )

    # Thick Tarred Hemp Rope Lashing wound around shaft right below left hand (`rope_lash`) +
    # Twin Hanging Heavy Tarred Whaling Rope Coils (`rope_coil_0`, `rope_coil_1`)!
    lash_c = h_bot.lerp(h_top, 0.585)
    h_ref = Vector((0.0, -1.0, 0.0))
    h_u = (h_ref - h_dir * h_ref.dot(h_dir)).normalized()
    h_v = h_dir.cross(h_u).normalized()
    lash_rings = []
    for i in range(10):
        ang = 2.0 * math.pi * i / 10
        rdir = h_u * math.cos(ang) + h_v * math.sin(ang)
        rc = lash_c + rdir * 0.024
        ring = []
        for s in range(4):
            phi = 2.0 * math.pi * s / 4 + math.pi / 4
            ring.append(rc + rdir * (0.016 * math.cos(phi)) + h_dir * (0.028 * math.sin(phi)))
        lash_rings.append(ring)
    mb.add_closed_loop_tube("rope_lash", "tarred_rope", lash_rings, flat_all=False)

    # Two overlapping thick heavy vertical oval loops of tarred hemp rope hanging off `rope_lash`!
    for ci, (cx_off, cy_off, rx_c, rz_c, yaw_d) in enumerate([
        (+0.042, -0.012, 0.052, 0.135, -14.0),
        (+0.056, +0.012, 0.048, 0.128, +18.0),
    ]):
        coil_c = lash_c + Vector((cx_off, cy_off, -0.132))
        R_rc = Matrix.Rotation(math.radians(yaw_d), 3, "Z")
        coil_rings = []
        n_cl = 12
        n_cs = 5
        for i in range(n_cl):
            ang = 2.0 * math.pi * i / n_cl
            ca, sa = math.cos(ang), math.sin(ang)
            lp = Vector((rx_c * ca, 0.0, rz_c * sa))
            ln = Vector((ca / rx_c, 0.0, sa / rz_c)).normalized()
            lt = Vector((-rx_c * sa, 0.0, rz_c * ca)).normalized()
            lb = ln.cross(lt).normalized()
            wc = coil_c + (R_rc @ lp)
            wn = (R_rc @ ln).normalized()
            wb = (R_rc @ lb).normalized()
            ring = []
            for s in range(n_cs):
                phi = 2.0 * math.pi * s / n_cs
                ring.append(wc + wn * (0.016 * math.cos(phi)) + wb * (0.016 * math.sin(phi)))
            coil_rings.append(ring)
        mb.add_closed_loop_tube(f"rope_coil_{ci}", "tarred_rope", coil_rings, flat_all=False)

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
# Procedural 4x1024x1024 Abyssal Whaler PBR Texture Baker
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
    Paint 4x1024x1024 maritime abyssal PBR maps faithfully matching `captain_brine_maw.jpg`:
    - Heavy navy-blue wool peacoat with subtle woven felt grain, fold shadows & double-breasted placket seam
    - Chunky rust-crimson ribbed knit sailor scarf
    - Mottled pale-gray/olive whale-hide with purplish-pink dermal mottling & calcareous marine barnacles
    - Cloudy milky-white cyclops eye & heavy eyelid slashed diagonally by twin crimson battle scars
    - Arched vertical ivory baleen-tooth maw plates with deep dark recesses
    - Scuffed black leather sea-boot, carved driftwood/whalebone peg-leg, 4-hole bone buttons,
      rusted forged iron harpoon, and dark tarred twisted hemp whaling rope!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.10, 0.12, 0.18), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.85, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    NAVY_DARK   = np.array([0.072, 0.095, 0.160], dtype=np.float32)
    NAVY_MID    = np.array([0.140, 0.178, 0.280], dtype=np.float32)
    NAVY_HI     = np.array([0.215, 0.260, 0.370], dtype=np.float32)
    SCARF_DARK  = np.array([0.36, 0.105, 0.075], dtype=np.float32)
    SCARF_MID   = np.array([0.56, 0.180, 0.125], dtype=np.float32)
    SCARF_HI    = np.array([0.68, 0.255, 0.175], dtype=np.float32)
    WHALE_DARK  = np.array([0.26, 0.25, 0.23], dtype=np.float32)
    WHALE_MID   = np.array([0.48, 0.46, 0.42], dtype=np.float32)
    WHALE_PINK  = np.array([0.56, 0.38, 0.38], dtype=np.float32)
    EYE_MILK    = np.array([0.78, 0.82, 0.86], dtype=np.float32)
    EYE_SHADOW  = np.array([0.42, 0.46, 0.52], dtype=np.float32)
    SCAR_RED    = np.array([0.56, 0.08, 0.07], dtype=np.float32)
    BALEEN_IV   = np.array([0.66, 0.59, 0.45], dtype=np.float32)
    BALEEN_GAP  = np.array([0.07, 0.05, 0.04], dtype=np.float32)
    BONE_LIGHT  = np.array([0.76, 0.69, 0.54], dtype=np.float32)
    BONE_DARK   = np.array([0.42, 0.36, 0.26], dtype=np.float32)
    BOOT_BLACK  = np.array([0.06, 0.06, 0.065], dtype=np.float32)
    BOOT_SCUFF  = np.array([0.28, 0.22, 0.16], dtype=np.float32)
    IRON_DARK   = np.array([0.14, 0.13, 0.13], dtype=np.float32)
    IRON_RUST   = np.array([0.38, 0.20, 0.11], dtype=np.float32)
    IRON_EDGE   = np.array([0.48, 0.46, 0.44], dtype=np.float32)
    ROPE_DARK   = np.array([0.12, 0.095, 0.075], dtype=np.float32)
    ROPE_LIGHT  = np.array([0.32, 0.25, 0.18], dtype=np.float32)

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

        seed = 3100 + idx * 41
        n_med = fbm_2d(U, V, 8.0, 8.0, 3, seed)
        n_fine = fbm_2d(U, V, 26.0, 26.0, 2, seed + 17)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.85, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "navy_wool":
            # Heavy maritime felt wool peacoat with subtle salt-spray fading & double-breasted front placket!
            felt = fbm_2d(U, V, 20.0, 20.0, 2, seed + 23)
            c = NAVY_DARK * (1.0 - n_med[..., None]) + NAVY_MID * n_med[..., None]
            c = c * (0.88 + 0.22 * felt[..., None])
            hi = smoothstep(0.62, 0.94, n_med)
            c = c * (1.0 - 0.22 * hi[..., None]) + NAVY_HI * (0.22 * hi[..., None])
            placket = np.zeros_like(U)
            if name == "coat_body":
                placket = (1.0 - smoothstep(0.004, 0.012, np.abs(U - 0.455))) * smoothstep(0.06, 0.14, V) * (1.0 - smoothstep(0.76, 0.86, V))
                c = c * (1.0 - 0.65 * placket[..., None]) + NAVY_DARK * (0.65 * placket[..., None])
            tile_col = c
            tile_ao = np.clip(0.66 + 0.32 * n_med - 0.35 * placket, 0.32, 1.0)
            tile_rough = np.clip(0.88 + 0.08 * (1.0 - felt), 0.80, 0.96)
            tile_h = np.clip(0.50 + 0.16 * felt + 0.10 * n_fine - 0.24 * placket, 0.0, 1.0)

        elif role == "knit_scarf":
            # Authentic finely ribbed rust-crimson hand-knitted wool sailor scarf (warm yarn texture, no stark black stripes!)
            rib = 0.5 + 0.5 * np.sin((V * 24.0 + 0.25 * np.sin(U * 14.0 * math.pi)) * math.pi)
            stitch = 0.5 + 0.5 * np.sin(U * 52.0 * math.pi + rib * 1.2)
            c = SCARF_DARK * (1.0 - rib[..., None]) + SCARF_MID * rib[..., None]
            c = c * (0.88 + 0.18 * stitch[..., None]) * (0.90 + 0.16 * n_med[..., None])
            hi = smoothstep(0.68, 0.95, rib * stitch)
            c = c * (1.0 - 0.26 * hi[..., None]) + SCARF_HI * (0.26 * hi[..., None])
            tile_col = c
            tile_ao = np.clip(0.64 + 0.34 * rib, 0.42, 1.0)
            tile_rough = np.clip(0.88 + 0.08 * (1.0 - stitch), 0.80, 0.96)
            tile_h = np.clip(0.38 + 0.34 * rib + 0.16 * stitch, 0.0, 1.0)

        elif role in ("whale_skin", "whale_lid", "webbed_hand"):
            mottle = fbm_2d(U, V, 11.0, 11.0, 3, seed + 31)
            c = WHALE_DARK * (1.0 - mottle[..., None]) + WHALE_MID * mottle[..., None]
            pink_patch = smoothstep(0.56, 0.88, fbm_2d(U + 0.25, V + 0.17, 6.0, 6.0, 2, seed + 47))
            c = c * (1.0 - 0.35 * pink_patch[..., None]) + WHALE_PINK * (0.35 * pink_patch[..., None])
            speck = smoothstep(0.76, 0.94, n_fine)
            c = c * (1.0 - 0.28 * speck[..., None]) + BONE_LIGHT * (0.28 * speck[..., None])
            scar = np.zeros_like(U)
            if role == "whale_skin":
                s1 = np.abs((U - 0.518) - 0.42 * (V - 0.62))
                s2 = np.abs((U - 0.482) - 0.42 * (V - 0.62))
                in_brow = smoothstep(0.46, 0.54, V) * (1.0 - smoothstep(0.78, 0.86, V)) * (1.0 - smoothstep(0.08, 0.14, np.abs(U - 0.50)))
                scar = np.clip(((1.0 - smoothstep(0.005, 0.013, s1)) + 0.90 * (1.0 - smoothstep(0.004, 0.011, s2))) * in_brow, 0.0, 1.0)
                c = c * (1.0 - 0.84 * scar[..., None]) + SCAR_RED * (0.84 * scar[..., None])
            elif role == "whale_lid":
                s1 = np.abs((U - 0.50) - 0.35 * (V - 0.50))
                scar = 1.0 - smoothstep(0.022, 0.056, s1)
                c = c * (1.0 - 0.82 * scar[..., None]) + SCAR_RED * (0.82 * scar[..., None])
            elif role == "webbed_hand":
                web = smoothstep(0.35, 0.78, 1.0 - V) * 0.45
                c = c * (1.0 - web[..., None]) + WHALE_PINK * web[..., None]
            tile_col = c
            tile_ao = np.clip(0.58 + 0.38 * mottle - 0.28 * scar, 0.28, 1.0)
            tile_rough = np.clip(0.62 + 0.22 * (1.0 - mottle), 0.44, 0.88)
            tile_h = np.clip(0.48 + 0.22 * mottle + 0.18 * speck - 0.36 * scar, 0.0, 1.0)

        elif role == "milky_eye":
            # Iconic huge cloudy milky-white cyclops eye slashed diagonally by BOLD twin bloody-red battle scars!
            rad = np.sqrt(((U - 0.50) * 3.4) ** 2 + ((V - 0.50) * 2.4) ** 2)
            cloud = fbm_2d(U, V, 8.0, 8.0, 3, seed + 59)
            limbus = smoothstep(0.55, 1.05, rad)
            c = EYE_MILK * (1.0 - 0.45 * limbus[..., None]) + EYE_SHADOW * (0.45 * limbus[..., None])
            c = c * (0.88 + 0.18 * cloud[..., None])
            s1 = np.abs((U - 0.514) - 0.30 * (V - 0.50))
            s2 = np.abs((U - 0.474) - 0.30 * (V - 0.50))
            in_front = 1.0 - smoothstep(0.16, 0.26, np.abs(U - 0.50))
            scar = np.clip(((1.0 - smoothstep(0.007, 0.017, s1)) + 0.90 * (1.0 - smoothstep(0.006, 0.015, s2))) * in_front, 0.0, 1.0)
            c = c * (1.0 - 0.88 * scar[..., None]) + SCAR_RED * (0.88 * scar[..., None])
            tile_col = c
            tile_em = EYE_MILK * (0.06 * (1.0 - limbus) * (1.0 - scar))[..., None]
            tile_ao = np.clip(0.75 + 0.25 * (1.0 - limbus) - 0.38 * scar, 0.28, 1.0)
            tile_rough = np.clip(0.16 + 0.12 * limbus + 0.58 * scar, 0.12, 0.84)
            tile_h = np.clip(0.54 - 0.36 * scar, 0.0, 1.0)

        elif role == "baleen_maw":
            # Iconic vertical ribbed whale-baleen tooth grille framed by fleshy purple-pink gum rim!
            # Front hemisphere is U in [0.24, 0.76] -> paint ~11 razor-crisp vertical ivory baleen plates!
            u_front = (U - 0.50) / 0.26
            v_front = (V - 0.46) / 0.38
            # Arched mouth opening mask (flat bottom, high rounded arch top!)
            arch_d = np.sqrt((u_front ** 2) + np.maximum(0.0, v_front) ** 2)
            in_mouth = (1.0 - smoothstep(0.84, 0.96, arch_d)) * smoothstep(-0.92, -0.78, v_front)
            lip_rim = (smoothstep(0.76, 0.90, arch_d) * (1.0 - smoothstep(0.96, 1.18, arch_d))) * smoothstep(-0.98, -0.76, v_front)

            # Vertical baleen bars (high-contrast alternating ivory plate & dark abyssal slit!)
            bar_wave = 0.5 + 0.5 * np.cos((U - 0.50) * 44.0 * math.pi)
            bar_mask = smoothstep(0.26, 0.62, bar_wave)
            baleen_c = BALEEN_GAP * (1.0 - bar_mask[..., None]) + BALEEN_IV * bar_mask[..., None]
            # Slight root-to-tip shading on baleen plates
            baleen_c = baleen_c * (0.76 + 0.28 * (1.0 - smoothstep(0.15, 0.85, V))[..., None])

            skin_c = WHALE_DARK * (1.0 - n_med[..., None]) + WHALE_MID * n_med[..., None]
            lip_c = WHALE_PINK * (0.85 + 0.20 * n_med[..., None])
            c = skin_c * (1.0 - lip_rim[..., None]) + lip_c * lip_rim[..., None]
            c = c * (1.0 - in_mouth[..., None]) + baleen_c * in_mouth[..., None]

            tile_col = c
            tile_ao = np.clip(0.40 + 0.58 * (1.0 - in_mouth * (1.0 - bar_mask)), 0.18, 1.0)
            tile_rough = np.clip(0.55 + 0.30 * (1.0 - in_mouth * bar_mask), 0.38, 0.92)
            tile_h = np.clip(0.48 + 0.22 * lip_rim - 0.32 * in_mouth * (1.0 - bar_mask) + 0.16 * in_mouth * bar_mask, 0.0, 1.0)

        elif role == "barnacle":
            # Volcano-shaped calcareous bone-white marine barnacle with dark recessed crater on top (V > 0.74)!
            rib = 0.5 + 0.5 * np.sin(U * 14.0 * math.pi)
            top_cap = smoothstep(0.74, 0.82, V)
            crater = smoothstep(0.84, 0.96, V)
            c = BONE_DARK * (1.0 - rib[..., None]) + BONE_LIGHT * rib[..., None]
            c = c * (0.85 + 0.20 * n_med[..., None])
            c = c * (1.0 - 0.85 * crater[..., None]) + BALEEN_GAP * (0.85 * crater[..., None])
            tile_col = c
            tile_ao = np.clip(0.55 + 0.40 * rib - 0.55 * crater, 0.18, 1.0)
            tile_rough = np.clip(0.84 + 0.10 * (1.0 - rib), 0.72, 0.96)
            tile_h = np.clip(0.50 + 0.26 * rib - 0.45 * crater + 0.12 * top_cap * (1.0 - crater), 0.0, 1.0)

        elif role == "bone_button":
            # Cream-bone 4-hole maritime coat button! Front face sits on top cap (V > 0.76)
            c = BONE_DARK * (1.0 - 0.65 * n_med[..., None]) + BONE_LIGHT * (0.65 * n_med[..., None] + 0.25)
            # Paint 4 dark thread holes on the front cap band (V in [0.80, 0.96])
            hole = np.zeros_like(U)
            for hu in (0.125, 0.375, 0.625, 0.875):
                dh = np.sqrt(((U - hu) * 7.5) ** 2 + ((V - 0.89) * 14.0) ** 2)
                hole = np.maximum(hole, 1.0 - smoothstep(0.28, 0.48, dh))
            c = c * (1.0 - 0.82 * hole[..., None]) + BALEEN_GAP * (0.82 * hole[..., None])
            tile_col = c
            tile_ao = np.clip(0.72 + 0.24 * n_med - 0.55 * hole, 0.22, 1.0)
            tile_rough = np.clip(0.52 + 0.14 * n_fine, 0.42, 0.72)
            tile_h = np.clip(0.55 - 0.35 * hole + 0.10 * n_med, 0.0, 1.0)

        elif role == "leather_boot":
            # Scuffed dark black sailor sea-boot with warm brown weathered salt-scuffs on toe & sole welt!
            scuff = smoothstep(0.62, 0.92, n_med) * (0.5 + 0.5 * (1.0 - V))
            wrinkle = 0.5 + 0.5 * np.sin(V * 16.0 * math.pi + 1.5 * n_med)
            c = BOOT_BLACK * (0.85 + 0.25 * wrinkle[..., None])
            c = c * (1.0 - 0.55 * scuff[..., None]) + BOOT_SCUFF * (0.55 * scuff[..., None])
            tile_col = c
            tile_ao = np.clip(0.62 + 0.34 * wrinkle, 0.34, 1.0)
            tile_rough = np.clip(0.42 + 0.34 * scuff + 0.12 * (1.0 - wrinkle), 0.32, 0.86)
            tile_h = np.clip(0.48 + 0.22 * wrinkle + 0.12 * n_fine, 0.0, 1.0)

        elif role == "bone_peg":
            # Carved weathered whalebone / driftwood peg-leg with vertical wood/bone grain & barnacle cuff ridges!
            grain = fbm_2d(U * 3.5, V * 0.7, 8.0, 6.0, 3, seed + 67)
            c = BONE_DARK * (1.0 - grain[..., None]) + BONE_LIGHT * grain[..., None]
            if name == "peg_cuff":
                # Horizontal banded bone socket rings
                ring_g = 0.5 + 0.5 * np.sin(V * 14.0 * math.pi)
                c = c * (0.76 + 0.30 * ring_g[..., None])
                tile_h = np.clip(0.42 + 0.32 * ring_g + 0.14 * grain, 0.0, 1.0)
            else:
                tile_h = np.clip(0.46 + 0.28 * grain, 0.0, 1.0)
            tile_col = c
            tile_ao = np.clip(0.58 + 0.38 * grain, 0.32, 1.0)
            tile_rough = np.clip(0.76 + 0.14 * (1.0 - grain), 0.62, 0.94)

        elif role == "rusted_iron":
            # Forged weathered sea-rusted iron whaler harpoon with bright scraped metal edges!
            rust = smoothstep(0.42, 0.78, n_med)
            c = IRON_DARK * (1.0 - rust[..., None]) + IRON_RUST * rust[..., None]
            edge_hi = smoothstep(0.68, 0.94, n_fine) * (1.0 - rust)
            c = c * (1.0 - 0.55 * edge_hi[..., None]) + IRON_EDGE * (0.55 * edge_hi[..., None])
            tile_col = c
            tile_metal = np.clip(0.84 * (1.0 - 0.62 * rust), 0.22, 0.88)
            tile_rough = np.clip(0.36 + 0.44 * rust + 0.12 * n_fine, 0.28, 0.88)
            tile_ao = np.clip(0.60 + 0.36 * (1.0 - rust), 0.34, 1.0)
            tile_h = np.clip(0.50 + 0.22 * n_fine - 0.14 * rust, 0.0, 1.0)

        elif role == "tarred_rope":
            # Dark salt-tarred twisted hemp whaling rope coils & shaft lashing!
            twist = 0.5 + 0.5 * np.sin((U * 28.0 + V * 10.0) * math.pi)
            c = ROPE_DARK * (1.0 - twist[..., None]) + ROPE_LIGHT * twist[..., None]
            c = c * (0.84 + 0.24 * n_med[..., None])
            tile_col = c
            tile_ao = np.clip(0.48 + 0.48 * twist, 0.24, 1.0)
            tile_rough = np.full((h_px, w_px), 0.88, dtype=np.float32)
            tile_h = np.clip(0.34 + 0.46 * twist + 0.12 * n_fine, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_CaptainBrineMaw")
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
    nrm_map.inputs["Strength"].default_value = 0.90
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
                bg.inputs[1].default_value = 0.95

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

            add_area("Key",  (1.85, -2.25, 2.25), (0.0, 0.0, 0.50), 155.0, 1.8, (1.00, 0.98, 0.95))
            add_area("Fill", (-2.15, -1.45, 1.35), (0.0, 0.0, 0.45),  80.0, 2.2, (0.92, 0.96, 1.00))
            add_area("Rim",  (-0.35,  2.35, 1.95), (0.0, 0.0, 0.52), 125.0, 1.6, (0.94, 0.98, 1.00))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 52.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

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
        shelf_z = 0.62
        if orig_root:
            s_orig = MAX_M / omax
            orig_root.scale = orig_root.scale * s_orig
            orig_root.location = Vector((-0.38, 0.0, shelf_z)) + (orig_root.location - Vector((ocx, ocy, oz0))) * s_orig

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        for o in new_objs:
            if o.parent is None:
                o.scale = (MAX_M, MAX_M, MAX_M)
                o.location = (0.38, 0.0, shelf_z)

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

        add_shelf_box("ShelfDeck", (0.0, 0.06, shelf_z - 0.02), (1.80, 0.72, 0.04), (0.72, 0.72, 0.72))
        add_shelf_box("ShelfBack", (0.0, 0.42, shelf_z + 0.52), (1.80, 0.04, 1.08), (0.52, 0.52, 0.52))
        add_shelf_box("ShelfTop",  (0.0, 0.06, shelf_z + 1.06), (1.80, 0.72, 0.04), (0.64, 0.64, 0.64))

        cam.location = (0.0, -2.00, 0.95)
        d = Vector((0.0, 0.0, shelf_z + 0.38)) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

    ref_img = Image.open(REF_IMG_PATH).convert("RGB").resize((540, 540), Image.Resampling.LANCZOS)
    panels_color = [
        ("Gallery Reference (captain_brine_maw.jpg)", ref_img),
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

    sheet = Image.new("RGB", (W, H), (22, 26, 34))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    tris = metrics["triangles"]
    red_pct = metrics["comparison_vs_original"]["triangle_reduction_pct"]
    draw.rectangle([0, 0, W, hdr_h], fill=(28, 34, 46))
    draw.rectangle([0, hdr_h - 3, W, hdr_h], fill=(176, 68, 48))
    draw.text(
        (20, 14),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red_pct:.1f}% vs {ORIGINAL_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
        fill=(242, 244, 248), font=f_title,
    )
    draw.text(
        (20, 48),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
        fill=(178, 190, 206), font=f_sub,
    )

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        y_top = hdr_h + pad + row_idx * (lbl_h + cell + pad)
        bar_col = (168, 66, 48) if not is_gray else (106, 112, 122)
        draw.rectangle([4, y_top, side_w - 4, y_top + lbl_h + cell], fill=bar_col)
        for col_idx, (title, im) in enumerate(panels_color):
            x0 = side_w + pad + col_idx * (cell + pad)
            draw.rectangle([x0, y_top, x0 + cell, y_top + lbl_h], fill=(38, 44, 56))
            t_txt = f"{title} [Luma]" if is_gray else title
            draw.text((x0 + 10, y_top + 7), t_txt, fill=(236, 240, 245), font=f_lbl)
            tile = to_rec709(im) if is_gray else im
            sheet.paste(tile, (x0, y_top + lbl_h))
            if col_idx == 4:
                l_txt = f"LEFT: Original ({ORIGINAL_TRIS:,}t)" if not is_gray else "LEFT: Original (Luma)"
                r_txt = f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)"
                by = y_top + lbl_h + cell - 28
                draw.rectangle([x0 + 28, by, x0 + 224, by + 22], fill=(20, 24, 30), outline=bar_col)
                draw.text((x0 + 36, by + 3), l_txt, fill=(236, 240, 245), font=f_lbl)
                draw.rectangle([x0 + 318, by, x0 + 512, by + 22], fill=(20, 24, 30), outline=bar_col)
                draw.text((x0 + 326, by + 3), r_txt, fill=(236, 240, 245), font=f_lbl)

    sheet.save(PROOF_PATH, compress_level=6)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building {DISPLAY_NAME} ({MODEL_ID}) watertight procedural mesh...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_captain_brine_maw_mesh()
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
        "material_names": ["M_CaptainBrineMaw"],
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
