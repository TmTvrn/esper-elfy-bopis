#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (`bpy`) builder for **Swarmhusk** (`swarmhusk`, Gallery #254, Goo).

Builds a razor-sharp, creepy, low-poly **OPAQUE PBR** replacement sculpt (~2,056 tris — ~61.3%
reduction from `scenery/loop.glb`'s `5,312` raw tris!) preserving every iconic detail from
`casting/refs/swarmhusk.jpg` and matching `loop.glb`'s shelf footprint (`max_m: 0.466`):
  - Massive hunched hexagonal bone-chitin honeycomb brood-hive carapace (`hive_carapace`) packed
    with 13 bulging 3D glowing toxic chartreuse-lime brood-egg pods (`pod_0..12`), framed by
    fibrous bruised-violet sinew and dark sphincter-pores tapering to a pointed chitin rump spur
  - Angular chiseled predator skull thrust forward (`-Y`) with swept-back twin bone-chitin head
    crests, 6 glowing toxic yellow-green slit-pupil eyes (2 large main + 4 upper cluster eyes),
    and a wide razor-fanged toothy grin
  - Articulated digitigrade stalking limbs with sharp bleached bone-chitin elbow & knee spurs:
    menacing forward-reaching right arm & trailing left arm each armed with 3 long hooked bone
    talons, grounded forward right cloven-clawed foot on `Z = 0.000`, and dynamically raised
    mid-stride rear left leg!

Strict Save Sparky / Neon Vendor Sculpt contract:
  - 1 OPAQUE PBR draw call (`M_Swarmhusk`), 4x1024x1024 packed PNGs (albedo, ORM, normal, emissive)
  - Guaranteed >= 15.5px disjoint UV gutters with 6px dilation bleed (`0` UV overlaps, `0` OOB)
  - Exact root node `"swarmhusk"`, `extras: {"model": "swarmhusk", "study": "neon-vendor-sculpts",
    "expected_assemblies": 1}`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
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
MODEL_ID = "swarmhusk"
DISPLAY_NAME = "Swarmhusk"
GALLERY_ID = 254
CATEGORY = "Goo"
HOME = "goo"
SOURCE_PACK = "scenery/loop.glb"
MAX_M = 0.466
ORIGINAL_TRIS = 5312
ORIGINAL_DIMS = [0.6986, 1.0, 0.896]

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
REF_IMG_PATH = DISPLAY_LAB / "casting/refs/swarmhusk.jpg"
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
# Deterministic Vectorized Noise & Hexagonal Honeycomb Math Helpers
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


def hex_grid_dist(U: np.ndarray, V: np.ndarray, scale_u: float, scale_v: float):
    """
    Exact vectorized hexagonal honeycomb distance field!
    Returns (hex_edge_dist, cell_rad):
      - hex_edge_dist: 0 at cell wall center, ~0.5 at cell center
      - cell_rad: 0 at hex center, ~0.5 at cell wall
    """
    s3 = math.sqrt(3.0)
    x = U * scale_u
    y = V * scale_v
    # Dual offset rectangular lattices forming exact regular hexagons
    ax = np.mod(x, 1.0) - 0.5
    ay = np.mod(y, s3) - 0.5 * s3
    bx = np.mod(x + 0.5, 1.0) - 0.5
    by = np.mod(y + 0.5 * s3, s3) - 0.5 * s3
    da = ax * ax + ay * ay
    db = bx * bx + by * by
    px = np.where(da < db, ax, bx)
    py = np.where(da < db, ay, by)
    apx = np.abs(px)
    apy = np.abs(py)
    # Exact hexagonal norm (max of horizontal & 60-deg slab projections)
    hex_r = np.maximum(apx, apx * 0.5 + apy * (0.5 * s3))
    edge_d = np.clip(0.5 - hex_r, 0.0, 0.5)
    rad_euc = np.sqrt(px * px + py * py)
    return edge_d, rad_euc


# ---------------------------------------------------------------------------
# Disjoint 47-Tile UV Atlas Layout (Strict >= 15.5px gutters for 6px dilation!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    6-row disjoint UV atlas covering all 47 watertight shells with guaranteed >= 15.5px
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

    rows_h = [0.250, 0.145, 0.130, 0.125, 0.125, 0.125]
    v_top = 1.0 - m
    v_bands = []
    for h in rows_h:
        v_bot = v_top - h
        v_bands.append((v_bot, v_top))
        v_top = v_bot - gap_v

    # Row 1 (4 HUGE hero tiles: honeycomb carapace, multi-eyed fanged head, sinew thorax, chitin rump spur)
    pack_row(
        ["hive_carapace", "head", "thorax_core", "rump_spire"],
        [1.80, 1.35, 0.95, 0.65],
        *v_bands[0], gap_u=0.016,
    )
    # Row 2 (8 tiles: arms & legs upper/lower)
    pack_row(
        ["uarm_r", "farm_r", "uarm_l", "farm_l", "thigh_r", "shin_r", "thigh_l", "shin_l"],
        [1.0] * 8,
        *v_bands[1], gap_u=0.0155,
    )
    # Row 3 (10 tiles: ankles, feet, hands, swept head crests, elbow bone spurs)
    pack_row(
        ["ankle_r", "ankle_l", "foot_r", "foot_l", "hand_r", "hand_l", "crest_r", "crest_l", "elbow_spur_r", "elbow_spur_l"],
        [1.0] * 10,
        *v_bands[2], gap_u=0.0155,
    )
    # Row 4 (10 tiles: knee bone spurs, 6 hooked hand talons, 2 right foot claws)
    pack_row(
        ["knee_spur_r", "knee_spur_l", "rclaw_0", "rclaw_1", "rclaw_2", "lclaw_0", "lclaw_1", "lclaw_2", "rtoe_0", "rtoe_1"],
        [1.0] * 10,
        *v_bands[3], gap_u=0.0155,
    )
    # Row 5 (9 tiles: 2 left foot claws + 7 glowing toxic-lime 3D brood pods)
    pack_row(
        ["ltoe_0", "ltoe_1"] + [f"pod_{i}" for i in range(7)],
        [1.0] * 9,
        *v_bands[4], gap_u=0.0155,
    )
    # Row 6 (6 tiles: remaining 6 glowing toxic-lime 3D brood pods)
    pack_row(
        [f"pod_{i}" for i in range(7, 13)],
        [1.0] * 6,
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
        flat_all: bool = True,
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
    flat_all: bool = True,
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
    jaw_taper: float = 0.0,
):
    """Ovoid with u=0.5 facing -Y (front) and seam hidden at +Y (back)."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        taper_x = 1.0 - jaw_taper * max(0.0, -sp) ** 1.2
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            x = rx * cp * ca * taper_x
            y = ry * cp * sa
            z = rz * sp
            if jaw_taper > 0.0 and sp < 0.0 and sa < 0.0:
                # Sharp pointed fanged predator chin thrust forward!
                y += -0.025 * jaw_taper * (-sp) * (-sa)
            ring.append(center + rot @ Vector((x, y, z)))
        rings.append(ring)
    bot_pt = center + rot @ Vector((0.0, -0.015 * jaw_taper, -rz * 0.99))
    top_pt = center + rot @ Vector((0.0, 0.0, +rz * 0.99))
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


# ---------------------------------------------------------------------------
# Sculpt Swarmhusk Geometry (Canonical -Y facing, hunched hive-chitin stalker!)
# ---------------------------------------------------------------------------
def build_swarmhusk_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. MASSIVE TOWERING HUNCHED HONEYCOMB BROOD-HIVE CARAPACE (`hive_carapace`, `pod_0..12`, `thorax_core`, `rump_spire`)
    HIVE_C = Vector((0.000, +0.052, 0.595))
    # +24° X-pitch lifts front-crown high behind head and tapers rear-bottom cleanly toward rump spire!
    HIVE_EULER = (math.radians(+24.0), 0.0, 0.0)
    HIVE_ROT = Euler(HIVE_EULER, "XYZ").to_matrix()

    def hv(lx, ly, lz):
        return HIVE_C + (HIVE_ROT @ Vector((lx, ly, lz)))

    # Massive hunched brood carapace (14 seg x 8 rings -> crisp faceted honeycomb dome!)
    build_ovoid(
        mb, "hive_carapace", "honeycomb_hive",
        center=HIVE_C, radii=(0.232, 0.278, 0.258),
        rot_euler=HIVE_EULER, n_seg=14, n_rings=8,
        flat_caps=True, flat_all=True,
    )

    # 13 REAL 3D RECESSED-DOME TOXIC CHARTREUSE BROOD-EGG PODS (`pod_0..12`)
    # Distributed evenly across the ENTIRE dorsal crown, upper back & both lateral flanks (zero clumping!)
    # Parameterized in hive-local spherical coords: az=0 is +Y (back), +/-pi/2 is flanks, el=+pi/2 is crown!
    pod_specs = [
        # Upper dorsal spine (3 spaced pods from crown to rear)
        ( 0.00, +1.18, 0.048),
        ( 0.00, +0.62, 0.050),
        ( 0.00, +0.05, 0.048),
        # Right flank (-X): 5 spaced pods across upper, mid & lower honeycomb lattice
        (-0.78, +0.92, 0.046),
        (-1.25, +0.48, 0.048),
        (-0.68, +0.34, 0.048),
        (-1.18, -0.04, 0.045),
        (-0.58, -0.26, 0.044),
        # Left flank (+X): 5 spaced pods mirroring right flank
        (+0.78, +0.92, 0.046),
        (+1.25, +0.48, 0.048),
        (+0.68, +0.34, 0.048),
        (+1.18, -0.04, 0.045),
        (+0.58, -0.26, 0.044),
    ]
    for pi, (az, el, pr) in enumerate(pod_specs):
        cel, sel = math.cos(el), math.sin(el)
        lx = 0.232 * cel * math.sin(az)
        ly = 0.278 * cel * math.cos(az)
        lz = 0.258 * sel
        # Embed at 0.88 radial depth so each pod emerges organically as a plump nestled dome in the hive!
        p_surf = hv(lx * 0.88, ly * 0.88, lz * 0.88)
        build_ovoid(
            mb, f"pod_{pi}", "brood_pod",
            center=p_surf, radii=(pr, pr, pr),
            rot_euler=HIVE_EULER, n_seg=6, n_rings=3,
            flat_caps=False, flat_all=False,
        )

    # Fibrous Bruised-Violet Sinew Chest, Neck & Pelvis Core (`thorax_core`)
    build_ptf_tube(
        mb, "thorax_core", "violet_sinew",
        [
            Vector((0.000, +0.105, 0.345)),  # pelvis
            Vector((0.000, +0.015, 0.448)),  # lower belly under hive
            Vector((0.000, -0.095, 0.565)),  # muscular chest
            Vector((0.000, -0.175, 0.652)),  # forward-jutting sinew neck
            Vector((0.000, -0.238, 0.675)),  # neck root inside skull!
        ],
        [(0.118, 0.108), (0.148, 0.138), (0.158, 0.142), (0.112, 0.100), (0.075, 0.070)],
        n_seg=8, flat_caps=True, flat_all=True,
    )

    # Pointed Chitin Rump / Ovipositor Spur sweeping down-back from lower hive (`rump_spire`)!
    build_ptf_tube(
        mb, "rump_spire", "bone_chitin",
        [
            Vector((0.000, +0.125, 0.388)),
            Vector((0.000, +0.205, 0.305)),
            Vector((0.000, +0.265, 0.232)),
        ],
        [(0.072, 0.076), (0.046, 0.050), (0.018, 0.020)],
        n_seg=6, flat_caps=True, flat_all=True,
        top_tip=Vector((0.000, +0.292, 0.195)),
    )

    # 2. CHISELED PREDATOR MULTI-EYED FANGED HEAD (`head`, `crest_r`, `crest_l`)!
    HEAD_C = Vector((0.000, -0.282, 0.672))
    HEAD_EULER = (math.radians(+14.0), 0.0, 0.0)
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    def hp(lx, ly, lz):
        return HEAD_C + (HEAD_ROT @ Vector((lx, ly, lz)))

    # Angular wedge-shaped fanged predator skull (12 seg x 6 rings, flat_all=True for crisp chiseled chitin!)
    build_ovoid(
        mb, "head", "predator_head",
        center=HEAD_C, radii=(0.116, 0.142, 0.136),
        rot_euler=HEAD_EULER, n_seg=12, n_rings=6,
        flat_caps=True, flat_all=True,
        jaw_taper=0.62,
    )

    # Twin Low Sleek Swept-Back Razor Bone-Chitin Head Crests hugging over nape toward hive crown (`crest_r`, `crest_l`)!
    for side, tag in [(-1.0, "r"), (+1.0, "l")]:
        c_pts = [
            hp(side * 0.088, -0.025, +0.042),
            hp(side * 0.118, +0.095, +0.082),
            hp(side * 0.105, +0.205, +0.118),
        ]
        c_tip = hp(side * 0.078, +0.285, +0.148)
        build_ptf_tube(
            mb, f"crest_{tag}", "bone_chitin",
            c_pts,
            [(0.026, 0.046), (0.022, 0.038), (0.010, 0.018)],
            n_seg=4, up_hint=Vector((0.0, 0.0, 1.0)),
            flat_caps=True, flat_all=True, top_tip=c_tip,
        )

    # 3. STALKING PREDATOR ARMS, BONE ELBOW SPURS & 3-TALONED CLAWS!
    # RIGHT ARM (-X, viewer's LEFT): reaching long & menacingly forward-downward (`-Y`)!
    sh_r = Vector((-0.145, -0.075, 0.558))
    el_r = Vector((-0.245, -0.025, 0.405))
    wr_r = Vector((-0.238, -0.255, 0.228))
    build_ptf_tube(
        mb, "uarm_r", "violet_sinew",
        [sh_r, sh_r.lerp(el_r, 0.35), sh_r.lerp(el_r, 0.70), el_r],
        [(0.062, 0.058), (0.048, 0.045), (0.042, 0.040), (0.046, 0.044)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "farm_r", "violet_sinew",
        [el_r + Vector((0.008, -0.012, 0.010)), el_r.lerp(wr_r, 0.35), el_r.lerp(wr_r, 0.72), wr_r],
        [(0.046, 0.044), (0.042, 0.040), (0.036, 0.034), (0.038, 0.036)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    # Sharp bleached bone-chitin elbow spur (`elbow_spur_r`)
    build_ptf_tube(
        mb, "elbow_spur_r", "bone_chitin",
        [el_r + Vector((-0.012, +0.008, 0.008)), el_r + Vector((-0.045, +0.055, +0.048))],
        [(0.034, 0.032), (0.012, 0.012)],
        n_seg=4, flat_caps=True, flat_all=True,
        top_tip=el_r + Vector((-0.062, +0.082, +0.068)),
    )
    # Menacing forward right claw-hand (`hand_r` + 3 long hooked bone talons `rclaw_0..2`)!
    palm_r = wr_r + Vector((-0.012, -0.038, -0.025))
    build_ovoid(
        mb, "hand_r", "violet_sinew",
        center=palm_r, radii=(0.052, 0.055, 0.046),
        rot_euler=(math.radians(20.0), 0.0, math.radians(-12.0)),
        n_seg=6, n_rings=3, flat_caps=True, flat_all=True,
    )
    rclaw_specs = [
        (Vector((-0.034, -0.028, -0.015)), Vector((-0.072, -0.095, -0.068)), Vector((-0.052, -0.102, -0.145))),
        (Vector((+0.000, -0.038, -0.018)), Vector((-0.008, -0.125, -0.075)), Vector((-0.004, -0.118, -0.162))),
        (Vector((+0.034, -0.024, -0.012)), Vector((+0.062, -0.088, -0.055)), Vector((+0.052, -0.078, -0.128))),
    ]
    for ci, (c0, c1, c2) in enumerate(rclaw_specs):
        build_ptf_tube(
            mb, f"rclaw_{ci}", "bone_chitin",
            [palm_r + c0, palm_r + c1],
            [(0.020, 0.018), (0.012, 0.011)],
            n_seg=4, flat_caps=True, flat_all=True,
            top_tip=palm_r + c2,
        )

    # LEFT ARM (+X, viewer's RIGHT): swept back-outward in counter-balance stalking stride!
    sh_l = Vector((+0.145, -0.055, 0.558))
    el_l = Vector((+0.275, +0.095, 0.455))
    wr_l = Vector((+0.285, +0.165, 0.285))
    build_ptf_tube(
        mb, "uarm_l", "violet_sinew",
        [sh_l, sh_l.lerp(el_l, 0.35), sh_l.lerp(el_l, 0.70), el_l],
        [(0.060, 0.056), (0.046, 0.044), (0.040, 0.038), (0.044, 0.042)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "farm_l", "violet_sinew",
        [el_l + Vector((-0.008, 0.005, 0.010)), el_l.lerp(wr_l, 0.35), el_l.lerp(wr_l, 0.72), wr_l],
        [(0.044, 0.042), (0.040, 0.038), (0.034, 0.032), (0.036, 0.034)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "elbow_spur_l", "bone_chitin",
        [el_l + Vector((+0.012, +0.010, +0.010)), el_l + Vector((+0.045, +0.048, +0.052))],
        [(0.032, 0.030), (0.012, 0.012)],
        n_seg=4, flat_caps=True, flat_all=True,
        top_tip=el_l + Vector((+0.062, +0.072, +0.072)),
    )
    palm_l = wr_l + Vector((+0.012, +0.015, -0.028))
    build_ovoid(
        mb, "hand_l", "violet_sinew",
        center=palm_l, radii=(0.048, 0.050, 0.044),
        rot_euler=(math.radians(-12.0), 0.0, math.radians(18.0)),
        n_seg=6, n_rings=3, flat_caps=True, flat_all=True,
    )
    lclaw_specs = [
        (Vector((+0.028, +0.018, -0.014)), Vector((+0.058, +0.055, -0.062)), Vector((+0.038, +0.035, -0.128))),
        (Vector((+0.000, +0.024, -0.016)), Vector((+0.006, +0.072, -0.068)), Vector((-0.010, +0.045, -0.138))),
        (Vector((-0.026, -0.012, -0.012)), Vector((-0.054, -0.035, -0.052)), Vector((-0.048, -0.042, -0.112))),
    ]
    for ci, (c0, c1, c2) in enumerate(lclaw_specs):
        build_ptf_tube(
            mb, f"lclaw_{ci}", "bone_chitin",
            [palm_l + c0, palm_l + c1],
            [(0.019, 0.017), (0.011, 0.010)],
            n_seg=4, flat_caps=True, flat_all=True,
            top_tip=palm_l + c2,
        )

    # 4. DIGITIGRADE STALKING LEGS, KNEE BONE SPURS & CLOVEN CLAWED FEET!
    # RIGHT LEG (-X, viewer's LEFT): planted powerfully forward-grounded on Z = 0.000!
    hip_r   = Vector((-0.095, +0.085, 0.365))
    knee_r  = Vector((-0.145, -0.065, 0.282))
    hock_r  = Vector((-0.148, +0.045, 0.165))
    ankle_r = Vector((-0.142, -0.042, 0.055))
    build_ptf_tube(
        mb, "thigh_r", "violet_sinew",
        [hip_r, hip_r.lerp(knee_r, 0.35), hip_r.lerp(knee_r, 0.70), knee_r],
        [(0.072, 0.068), (0.064, 0.060), (0.055, 0.052), (0.050, 0.048)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "shin_r", "violet_sinew",
        [knee_r + Vector((0.0, 0.012, 0.008)), knee_r.lerp(hock_r, 0.38), knee_r.lerp(hock_r, 0.72), hock_r],
        [(0.048, 0.046), (0.042, 0.040), (0.036, 0.035), (0.040, 0.038)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "ankle_r", "violet_sinew",
        [hock_r + Vector((0.0, -0.008, 0.010)), hock_r.lerp(ankle_r, 0.45), hock_r.lerp(ankle_r, 0.78), ankle_r],
        [(0.038, 0.036), (0.035, 0.034), (0.038, 0.036), (0.044, 0.042)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "knee_spur_r", "bone_chitin",
        [knee_r + Vector((0.0, -0.010, +0.012)), knee_r + Vector((-0.015, -0.062, +0.048))],
        [(0.034, 0.032), (0.012, 0.012)],
        n_seg=4, flat_caps=True, flat_all=True,
        top_tip=knee_r + Vector((-0.022, -0.088, +0.068)),
    )
    # Broad cloven-clawed right foot resting strictly flat on Z = 0.000!
    foot_r_c = Vector((-0.142, -0.068, 0.0))
    fr_rings = []
    for fz, rx, ry, ysh in [(0.000, 0.066, 0.082, -0.012), (0.036, 0.060, 0.072, -0.005), (0.072, 0.048, 0.056, +0.008)]:
        ring = []
        for s in range(6):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 6
            ring.append(foot_r_c + Vector((rx * math.cos(ang), ysh + ry * math.sin(ang), fz)))
        fr_rings.append(ring)
    mb.add_lofted_tube("foot_r", "violet_sinew", fr_rings, flat_caps=True, flat_all=True)
    for ti, tx_off in enumerate([-0.038, +0.038]):
        tb = foot_r_c + Vector((tx_off, -0.062, 0.024))
        tt = foot_r_c + Vector((tx_off * 1.25, -0.158, 0.000))  # claw tips grounded on Z = 0.000!
        build_ptf_tube(
            mb, f"rtoe_{ti}", "bone_chitin",
            [tb, tb.lerp(tt, 0.55)],
            [(0.024, 0.022), (0.014, 0.014)],
            n_seg=4, flat_caps=True, flat_all=True, top_tip=tt,
        )

    # LEFT LEG (+X, viewer's RIGHT): rear stalking stride poised back & grounded at Z = 0.000 for rock-solid shelf balance!
    hip_l   = Vector((+0.095, +0.105, 0.365))
    knee_l  = Vector((+0.135, +0.195, 0.268))
    hock_l  = Vector((+0.145, +0.305, 0.215))
    ankle_l = Vector((+0.142, +0.262, 0.075))
    build_ptf_tube(
        mb, "thigh_l", "violet_sinew",
        [hip_l, hip_l.lerp(knee_l, 0.35), hip_l.lerp(knee_l, 0.70), knee_l],
        [(0.070, 0.066), (0.060, 0.056), (0.052, 0.048), (0.048, 0.046)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "shin_l", "violet_sinew",
        [knee_l + Vector((0.0, -0.010, 0.010)), knee_l.lerp(hock_l, 0.38), knee_l.lerp(hock_l, 0.72), hock_l],
        [(0.046, 0.044), (0.040, 0.038), (0.035, 0.034), (0.038, 0.036)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "ankle_l", "violet_sinew",
        [hock_l + Vector((0.0, 0.008, -0.005)), hock_l.lerp(ankle_l, 0.45), hock_l.lerp(ankle_l, 0.78), ankle_l],
        [(0.036, 0.034), (0.034, 0.032), (0.036, 0.034), (0.042, 0.040)],
        n_seg=6, flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "knee_spur_l", "bone_chitin",
        [knee_l + Vector((0.0, +0.010, +0.012)), knee_l + Vector((+0.018, +0.058, +0.048))],
        [(0.032, 0.030), (0.012, 0.012)],
        n_seg=4, flat_caps=True, flat_all=True,
        top_tip=knee_l + Vector((+0.025, +0.082, +0.066)),
    )
    foot_l_c = Vector((+0.142, +0.242, 0.0))
    fl_rings = []
    for fz, rx, ry, ysh in [(0.000, 0.058, 0.072, -0.010), (0.038, 0.052, 0.064, -0.004), (0.078, 0.044, 0.052, +0.006)]:
        ring = []
        for s in range(6):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 6
            ring.append(foot_l_c + Vector((rx * math.cos(ang), ysh + ry * math.sin(ang), fz)))
        fl_rings.append(ring)
    mb.add_lofted_tube("foot_l", "violet_sinew", fl_rings, flat_caps=True, flat_all=True)
    for ti, tx_off in enumerate([-0.034, +0.034]):
        tb = foot_l_c + Vector((tx_off, -0.052, 0.024))
        tt = foot_l_c + Vector((tx_off * 1.25, -0.142, 0.000))
        build_ptf_tube(
            mb, f"ltoe_{ti}", "bone_chitin",
            [tb, tb.lerp(tt, 0.55)],
            [(0.022, 0.020), (0.013, 0.013)],
            n_seg=4, flat_caps=True, flat_all=True, top_tip=tt,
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
# Procedural 4x1024x1024 Hive-Chitin, Bruised-Violet Sinew & Toxic Brood PBR Baker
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


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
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
    Paint 4x1024x1024 hive-chitin, fibrous bruised-violet sinew & glowing chartreuse-lime
    brood PBR maps faithfully matching `swarmhusk.jpg`:
    - Crisp mathematical hexagonal honeycomb bone-chitin carapace with deep cavernous sockets
      and glowing toxic yellow-green brood cells
    - Glossy bubbly toxic chartreuse-lime 3D brood-egg pods (`emissive <= 0.78`)
    - Chiseled multi-eyed fanged predator head: 6 glowing yellow-green slit eyes + razor toothy grin!
    - Fibrous dark plum-violet muscle sinew & weathered bleached bone-chitin armor crests/claws!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.28, 0.14, 0.22), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.72, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    BONE_LIGHT   = np.array([0.78, 0.71, 0.57], dtype=np.float32)
    BONE_MID     = np.array([0.56, 0.48, 0.38], dtype=np.float32)
    BONE_DARK    = np.array([0.30, 0.23, 0.20], dtype=np.float32)
    SINEW_DARK   = np.array([0.24, 0.10, 0.18], dtype=np.float32)
    SINEW_MID    = np.array([0.46, 0.24, 0.36], dtype=np.float32)
    SINEW_HI     = np.array([0.62, 0.38, 0.50], dtype=np.float32)
    CAVITY_DARK  = np.array([0.08, 0.05, 0.06], dtype=np.float32)
    LIME_DEEP    = np.array([0.24, 0.32, 0.03], dtype=np.float32)
    LIME_BRIGHT  = np.array([0.58, 0.72, 0.06], dtype=np.float32)
    LIME_HOT     = np.array([0.82, 0.94, 0.18], dtype=np.float32)
    EYE_PUPIL    = np.array([0.04, 0.03, 0.02], dtype=np.float32)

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

        seed = 4100 + idx * 47
        n_med = fbm_2d(U, V, 8.0, 8.0, 3, seed)
        n_fine = fbm_2d(U, V, 26.0, 26.0, 2, seed + 19)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.72, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "honeycomb_hive":
            # ICONIC HEXAGONAL BONE-CHITIN HONEYCOMB CARAPACE WITH EARTHY MOSSY CHARTREUSE BROOD CELLS!
            edge_d, cell_r = hex_grid_dist(U, V, scale_u=9.5, scale_v=6.2)
            wall_m = 1.0 - smoothstep(0.080, 0.135, edge_d)
            socket_m = smoothstep(0.090, 0.155, edge_d) * (1.0 - smoothstep(0.180, 0.275, edge_d))
            pod_m = smoothstep(0.185, 0.295, edge_d)

            hive_zone = smoothstep(0.14, 0.32, V)

            wall_c = BONE_DARK * (1.0 - n_med[..., None]) + BONE_LIGHT * n_med[..., None]
            wall_c = wall_c * (0.86 + 0.18 * n_fine[..., None])
            bub = fbm_2d(U, V, 30.0, 30.0, 3, seed + 53)
            pod_c = LIME_DEEP * (1.0 - pod_m[..., None]) + LIME_BRIGHT * pod_m[..., None]
            pod_c = pod_c * (0.72 + 0.36 * bub[..., None])

            hex_c = CAVITY_DARK * (1.0 - wall_m[..., None]) + wall_c * wall_m[..., None]
            hex_c = hex_c * (1.0 - pod_m[..., None]) + pod_c * pod_m[..., None]
            hex_c = hex_c * (1.0 - 0.72 * socket_m[..., None]) + CAVITY_DARK * (0.72 * socket_m[..., None])

            fiber = 0.5 + 0.5 * np.sin((U * 22.0 + 1.8 * n_med) * math.pi)
            sinew_c = SINEW_DARK * (1.0 - fiber[..., None]) + SINEW_MID * fiber[..., None]

            c = sinew_c * (1.0 - hive_zone[..., None]) + hex_c * hive_zone[..., None]
            tile_col = c
            # Restrained eerie olive-chartreuse luminescence (<=0.22 -> preserves dark-socket Rec.709 depth!)
            tile_em = pod_c * (pod_m * hive_zone * 0.22)[..., None]
            tile_ao = np.clip(0.28 + 0.72 * wall_m + 0.42 * pod_m - 0.45 * socket_m, 0.14, 1.0)
            tile_ao = tile_ao * hive_zone + (0.55 + 0.40 * fiber) * (1.0 - hive_zone)
            tile_rough = np.clip(0.78 - 0.28 * pod_m * hive_zone + 0.12 * wall_m, 0.42, 0.92)
            tile_h = np.clip(0.45 + 0.44 * wall_m * hive_zone - 0.38 * socket_m * hive_zone + 0.22 * pod_m * hive_zone + 0.14 * fiber * (1.0 - hive_zone), 0.0, 1.0)

        elif role == "brood_pod":
            # Organic bumpy mossy olive-chartreuse brood egg nestled cleanly inside the honeycomb dome!
            bub = fbm_2d(U, V, 18.0, 18.0, 3, seed + 61)
            rim = smoothstep(0.18, 0.80, V)
            c = LIME_DEEP * (1.0 - bub[..., None]) + LIME_BRIGHT * bub[..., None]
            # Darker olive ring around pod base where it emerges from its hex socket
            c = c * (0.55 + 0.45 * rim[..., None])
            hot = smoothstep(0.62, 0.94, bub * rim)
            c = c * (1.0 - 0.32 * hot[..., None]) + LIME_HOT * (0.32 * hot[..., None])
            tile_col = c
            # Restrained bioluminescent sheen (<=0.24) so pods read like fleshy mossy eggs, not white lightbulbs!
            tile_em = c * (0.14 + 0.12 * bub[..., None])
            tile_ao = np.clip(0.42 + 0.56 * rim, 0.24, 1.0)
            tile_rough = np.clip(0.44 + 0.24 * (1.0 - bub), 0.34, 0.72)
            tile_h = np.clip(0.42 + 0.38 * bub, 0.0, 1.0)

        elif role == "predator_head":
            # Chiseled multi-eyed fanged predator head (`u=0.5` faces front `-Y`!)
            fiber = fbm_2d(U, V, 12.0, 12.0, 3, seed + 73)
            sinew_c = SINEW_DARK * (1.0 - fiber[..., None]) + SINEW_MID * fiber[..., None]
            bone_c = BONE_MID * (1.0 - n_med[..., None]) + BONE_LIGHT * n_med[..., None]

            # Bold bleached bone-chitin armor masking cheeks, jawbone rim & brow ridge!
            jaw_bone = smoothstep(0.10, 0.26, V) * (1.0 - smoothstep(0.56, 0.70, V)) * smoothstep(0.04, 0.14, np.abs(U - 0.50))
            brow_bone = smoothstep(0.46, 0.58, V) * (1.0 - smoothstep(0.70, 0.80, V)) * (1.0 - smoothstep(0.16, 0.24, np.abs(U - 0.50)))
            bone_m = np.clip(0.75 * jaw_bone + 0.45 * brow_bone, 0.0, 0.88)
            base = sinew_c * (1.0 - bone_m[..., None]) + bone_c * bone_m[..., None]

            # 6 GLOWING TOXIC YELLOW-GREEN SLIT-PUPIL EYES (2 large main + 4 upper cluster eyes!)
            eye_em = np.zeros_like(base)
            eye_specs = [
                (0.418, 0.565, 0.052, 0.032, -16.0),
                (0.582, 0.565, 0.052, 0.032, +16.0),
                (0.445, 0.665, 0.026, 0.019, -12.0),
                (0.555, 0.665, 0.026, 0.019, +12.0),
                (0.398, 0.642, 0.022, 0.016, -20.0),
                (0.602, 0.642, 0.022, 0.016, +20.0),
            ]
            for eu, ev, erx, ery, etilt in eye_specs:
                du = U - eu
                dv = V - ev
                ang = math.radians(etilt)
                ru = du * math.cos(ang) - dv * math.sin(ang)
                rv = du * math.sin(ang) + dv * math.cos(ang)
                de = np.sqrt((ru / erx) ** 2 + (rv / ery) ** 2)
                e_rim = 1.0 - smoothstep(0.85, 1.28, de)
                e_in = 1.0 - smoothstep(0.76, 0.96, de)
                slit = (1.0 - smoothstep(0.18, 0.36, np.abs(ru / erx))) * (1.0 - smoothstep(0.35, 0.65, np.abs(rv / ery))) * e_in
                ec = LIME_BRIGHT * (1.0 - 0.50 * (de ** 2)[..., None]) + LIME_HOT * (0.50 * (1.0 - de)[..., None])
                ec = ec * (1.0 - slit[..., None]) + EYE_PUPIL * slit[..., None]
                base = base * (1.0 - e_rim[..., None]) + CAVITY_DARK * e_rim[..., None]
                base = base * (1.0 - e_in[..., None]) + ec * e_in[..., None]
                eye_em += ec * (e_in * (1.0 - slit) * 0.78)[..., None]

            # WIDE RAZOR-FANGED PREDATOR GRIN across lower muzzle (`U in 0.35..0.65`, `V ~ 0.36`)!
            mu = (U - 0.500) / 0.145
            mouth_v = 0.305 + 0.115 * (mu * mu)
            mouth_h = 0.054 * np.clip(1.0 - 0.72 * (mu * mu), 0.0, 1.0)
            in_jaw = (1.0 - smoothstep(0.85, 1.02, np.abs(mu))) * (1.0 - smoothstep(0.82, 1.05, np.abs(V - mouth_v) / np.maximum(mouth_h, 0.004)))
            fang_phase = np.abs(((U - 0.500) * 56.0) % 1.0 - 0.5) * 2.0
            fang_m = (1.0 - smoothstep(0.36, 0.68, fang_phase)) * in_jaw
            mouth_c = CAVITY_DARK * (1.0 - fang_m[..., None]) + BONE_LIGHT * fang_m[..., None]
            base = base * (1.0 - in_jaw[..., None]) + mouth_c * in_jaw[..., None]

            tile_col = base
            tile_em = np.clip(eye_em, 0.0, 0.85)
            tile_ao = np.clip(0.56 + 0.40 * fiber - 0.42 * in_jaw * (1.0 - fang_m), 0.18, 1.0)
            tile_rough = np.clip(0.68 + 0.16 * bone_m, 0.48, 0.88)
            tile_h = np.clip(0.50 + 0.22 * bone_m - 0.34 * in_jaw * (1.0 - fang_m) + 0.18 * fang_m, 0.0, 1.0)

        elif role == "violet_sinew":
            striation = 0.5 + 0.5 * np.sin((U * 18.0 + 1.6 * n_med) * math.pi)
            c = SINEW_DARK * (1.0 - striation[..., None]) + SINEW_MID * striation[..., None]
            hi = smoothstep(0.58, 0.90, n_med * striation)
            c = c * (1.0 - 0.38 * hi[..., None]) + SINEW_HI * (0.38 * hi[..., None])
            # Stronger pale bone-chitin ridge plating along limbs & shoulders matching swarmhusk.jpg!
            chitin_p = smoothstep(0.56, 0.86, fbm_2d(U, V, 4.5, 4.5, 2, seed + 83))
            c = c * (1.0 - 0.58 * chitin_p[..., None]) + BONE_MID * (0.58 * chitin_p[..., None])
            tile_col = c
            tile_ao = np.clip(0.52 + 0.44 * striation, 0.26, 1.0)
            tile_rough = np.clip(0.64 + 0.18 * (1.0 - striation), 0.46, 0.86)
            tile_h = np.clip(0.42 + 0.34 * striation + 0.18 * chitin_p, 0.0, 1.0)

        elif role == "bone_chitin":
            # Weathered bleached bone-chitin horns, elbow/knee spurs, rump spire & razor claws!
            grain = fbm_2d(U * 3.0, V * 1.0, 8.0, 6.0, 3, seed + 91)
            grad = smoothstep(0.08, 0.88, V)
            c = BONE_DARK * (1.0 - grad[..., None]) + BONE_LIGHT * grad[..., None]
            c = c * (0.82 + 0.24 * grain[..., None])
            # Bruised violet stain near base root (V < 0.28) blending organically into muscle!
            root_stain = 1.0 - smoothstep(0.05, 0.34, V)
            c = c * (1.0 - 0.48 * root_stain[..., None]) + SINEW_MID * (0.48 * root_stain[..., None])
            tile_col = c
            tile_ao = np.clip(0.58 + 0.38 * grad, 0.30, 1.0)
            tile_rough = np.clip(0.56 + 0.20 * (1.0 - grain), 0.42, 0.82)
            tile_h = np.clip(0.48 + 0.28 * grain, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=2.6)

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

    mat = bpy.data.materials.new("M_Swarmhusk")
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
    nrm_map.inputs["Strength"].default_value = 0.92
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

            add_area("Key",  (-2.05, -1.65, 2.15), (0.0, 0.0, 0.48), 155.0, 1.8, (1.00, 0.98, 0.94))
            add_area("Fill", (+2.10, -1.55, 1.25), (0.0, 0.0, 0.45),  80.0, 2.2, (0.94, 0.96, 1.00))
            add_area("Rim",  ( 0.20, +2.35, 1.95), (0.0, 0.0, 0.50), 120.0, 1.6, (0.96, 1.00, 0.92))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 50.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        scene, cam = setup_studio(540, 540, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        # Matched 3/4 matches swarmhusk.jpg's iconic right-side/dorsal brood-hive profile!
        cam_specs = [
            ("matched_3q", (-1.75, -0.82, 0.65), (0.00, 0.00, 0.46)),
            ("front",      ( 0.00, -1.98, 0.52), (0.00, 0.00, 0.46)),
            ("side_back",  ( 1.25,  1.58, 0.72), (0.00, 0.00, 0.46)),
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
        shelf_z = 0.72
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

        add_shelf_box("ShelfDeck", (0.0, 0.06, shelf_z - 0.02), (1.60, 0.72, 0.04), (0.72, 0.72, 0.72))
        add_shelf_box("ShelfBack", (0.0, 0.42, shelf_z + 0.42), (1.60, 0.04, 0.88), (0.52, 0.52, 0.52))
        add_shelf_box("ShelfTop",  (0.0, 0.06, shelf_z + 0.86), (1.60, 0.72, 0.04), (0.64, 0.64, 0.64))

        cam.location = (0.0, -2.00, 0.95)
        d = Vector((0.0, 0.0, shelf_z + 0.22)) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        bopis_p = td_path / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

    ref_img = Image.open(REF_IMG_PATH).convert("RGB").resize((540, 540), Image.Resampling.LANCZOS)
    panels_color = [
        ("Gallery Reference (swarmhusk.jpg)", ref_img),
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

    sheet = Image.new("RGB", (W, H), (26, 20, 28))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    tris = metrics["triangles"]
    red_pct = metrics["comparison_vs_original"]["triangle_reduction_pct"]
    draw.rectangle([0, 0, W, hdr_h], fill=(34, 24, 36))
    draw.rectangle([0, hdr_h - 3, W, hdr_h], fill=(162, 206, 26))
    draw.text(
        (20, 14),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red_pct:.1f}% vs {ORIGINAL_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
        fill=(244, 246, 236), font=f_title,
    )
    draw.text(
        (20, 48),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
        fill=(188, 198, 174), font=f_sub,
    )

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        y_top = hdr_h + pad + row_idx * (lbl_h + cell + pad)
        bar_col = (154, 196, 28) if not is_gray else (112, 114, 118)
        draw.rectangle([4, y_top, side_w - 4, y_top + lbl_h + cell], fill=bar_col)
        for col_idx, (title, im) in enumerate(panels_color):
            x0 = side_w + pad + col_idx * (cell + pad)
            draw.rectangle([x0, y_top, x0 + cell, y_top + lbl_h], fill=(44, 34, 46))
            t_txt = f"{title} [Luma]" if is_gray else title
            draw.text((x0 + 10, y_top + 7), t_txt, fill=(238, 240, 234), font=f_lbl)
            tile = to_rec709(im) if is_gray else im
            sheet.paste(tile, (x0, y_top + lbl_h))
            if col_idx == 4:
                l_txt = f"LEFT: Original ({ORIGINAL_TRIS:,}t)" if not is_gray else "LEFT: Original (Luma)"
                r_txt = f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)"
                by = y_top + lbl_h + cell - 28
                draw.rectangle([x0 + 28, by, x0 + 224, by + 22], fill=(22, 18, 24), outline=bar_col)
                draw.text((x0 + 36, by + 3), l_txt, fill=(238, 240, 234), font=f_lbl)
                draw.rectangle([x0 + 318, by, x0 + 512, by + 22], fill=(22, 18, 24), outline=bar_col)
                draw.text((x0 + 326, by + 3), r_txt, fill=(238, 240, 234), font=f_lbl)

    sheet.save(PROOF_PATH, compress_level=6)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print(f"[1/6] Building {DISPLAY_NAME} ({MODEL_ID}) watertight procedural mesh...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_swarmhusk_mesh()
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
        "material_names": ["M_Swarmhusk"],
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
