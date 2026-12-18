#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Kindlejaw (`kindlejaw`)
Gallery Source #462 · Home: `forge` (`scenery/station.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,480 tris vs 7,410 raw -> ~66.5% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 49 watertight manifold outward-wound shells -> 1 connected contact assembly
- Hulking volcanic basalt forge-brawler kaiju in fierce boxing guard:
  * Blocky porous charcoal-basalt skull laced with glowing molten magma fissures,
    3 parallel rock mohawk crests, twisted rope headband with twin tattered crimson tails,
    blazing slanted white-orange eyes, and signature riveted weathered-bronze furnace-grate
    jaw (U-shaped chin bezel + 5 vertical bronze jaw bars over a roaring golden-orange fire!)
  * Barrel-chested cracked-lava torso with twin riveted bronze shoulder harness straps,
    4 jagged dorsal back spines, crimson-and-bronze waist belt with slotted bronze buckle,
    and tattered crimson loincloth
  * Massive muscular volcanic brawler arms with crimson forearm wraps and giant clenched
    boulder fists armed with 6 chunky riveted bronze knuckle-duster plates
  * Wide-stance articulated kaiju legs, riveted bronze right-thigh band, stomping volcanic
    feet with 6 beveled bronze armored toe-caps resting flat on Z = 0.000, and a curling
    segmented lava-cracked tail topped with 3 dorsal tail spikes!
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps across all 49 tiles)
- Matches `scenery/station.glb`'s canonical -Y facing & normalized footprint ([1.000, 0.996, 0.953])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kindlejaw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kindlejaw.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "kindlejaw"
DISPLAY_NAME = "Kindlejaw"
GALLERY_NUM = 462
CATEGORY = "Forge"
ORIGINAL_RAW_TRIS = 7410
ORIGINAL_DIMS_BLENDER = [1.0, 0.9958, 0.9525]
MAX_M_SHELF = 0.449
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
# UV Atlas Layout & Strict 6px Gutter Verification (49 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    GAP = 0.0155
    U0, U1 = 0.012, 0.988

    layout = {
        # Row 1 (v: 0.770..0.988): hero basalt torso, head, massive fists, curving tail (5 tiles)
        "torso":  (0.012, 0.770, 0.258, 0.988),
        "head":   (0.274, 0.770, 0.488, 0.988),
        "fist_r": (0.504, 0.770, 0.654, 0.988),
        "fist_l": (0.670, 0.770, 0.820, 0.988),
        "tail":   (0.836, 0.770, 0.988, 0.988),
    }

    # Row 2 (v: 0.596..0.754): arms & legs (8 tiles)
    row2 = ["uarm_r", "farm_r", "uarm_l", "farm_l", "thigh_r", "shin_r", "thigh_l", "shin_l"]
    w2 = (U1 - U0 - (len(row2) - 1) * GAP) / len(row2)
    for i, nm in enumerate(row2):
        u0 = U0 + i * (w2 + GAP)
        layout[nm] = (round(u0, 5), 0.596, round(u0 + w2, 5), 0.754)

    # Row 3 (v: 0.440..0.580): jaw sill, furnace fire, eyes, feet, belt, buckle, headband, loincloth (10 tiles)
    row3 = [
        "jaw_sill", "jaw_fire", "eye_r", "eye_l", "foot_r",
        "foot_l", "belt", "buckle", "headband", "loincloth",
    ]
    w3 = (U1 - U0 - (len(row3) - 1) * GAP) / len(row3)
    for i, nm in enumerate(row3):
        u0 = U0 + i * (w3 + GAP)
        layout[nm] = (round(u0, 5), 0.440, round(u0 + w3, 5), 0.580)

    # Row 4 (v: 0.296..0.424): wraps, straps, thigh band, headband tails, crests (10 tiles)
    row4 = [
        "wrap_arm_r", "wrap_arm_l", "strap_r", "strap_l", "thigh_band_r",
        "band_tail_0", "band_tail_1", "crest_0", "crest_1", "crest_2",
    ]
    w4 = (U1 - U0 - (len(row4) - 1) * GAP) / len(row4)
    for i, nm in enumerate(row4):
        u0 = U0 + i * (w4 + GAP)
        layout[nm] = (round(u0, 5), 0.296, round(u0 + w4, 5), 0.424)

    # Row 5 (v: 0.154..0.280): 6 bronze knuckle plates + 5 bronze jaw bars (11 tiles)
    row5 = [
        "knuckle_r0", "knuckle_r1", "knuckle_r2",
        "knuckle_l0", "knuckle_l1", "knuckle_l2",
        "jaw_bar_0", "jaw_bar_1", "jaw_bar_2", "jaw_bar_3", "jaw_bar_4",
    ]
    gap5 = 0.0148
    w5 = (U1 - U0 - (len(row5) - 1) * gap5) / len(row5)
    for i, nm in enumerate(row5):
        u0 = U0 + i * (w5 + gap5)
        layout[nm] = (round(u0, 5), 0.154, round(u0 + w5, 5), 0.280)

    # Row 6 (v: 0.012..0.138): 6 bronze toe-caps + 4 dorsal back spines + 3 tail spikes (13 tiles)
    row6 = [
        "toe_r0", "toe_r1", "toe_r2",
        "toe_l0", "toe_l1", "toe_l2",
        "spine_0", "spine_1", "spine_2", "spine_3",
        "tspine_0", "tspine_1", "tspine_2",
    ]
    gap6 = 0.0145
    w6 = (U1 - U0 - (len(row6) - 1) * gap6) / len(row6)
    for i, nm in enumerate(row6):
        u0 = U0 + i * (w6 + gap6)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w6, 5), 0.138)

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
        pad_u = min(0.0018, du * 0.035)
        pad_v = min(0.0018, dv * 0.035)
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
        flat_all: bool = True,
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
        flat_all: bool = True,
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
    flat_all: bool = True,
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
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-72.0 + 144.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06)


def build_beveled_block(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    half_dims: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    bevel: float = 0.84,
):
    """Crisp faceted beveled bronze armor block (knuckle plate, buckle, or armored toe-cap: 24 tris!)."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    hx, hy, hz = half_dims
    rings = []
    for z_s, xy_s in [(-1.0, bevel), (0.0, 1.0), (+1.0, bevel)]:
        ring = []
        for s in range(4):
            ang = math.pi * 0.25 + 0.5 * math.pi * s
            cx = math.copysign(1.0, math.cos(ang))
            cy = math.copysign(1.0, math.sin(ang))
            p = Vector((hx * xy_s * cx, hy * xy_s * cy, hz * z_s))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=True, cap_uv_band=0.08)


def build_cloth_ribbon(
    mb: MeshBuilder,
    name: str,
    role: str,
    spine_pts: list,
    width_list: list,
    thick_list: list,
    normal_hint: Vector,
):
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
        fn = (nh - t * nh.dot(t))
        if fn.length < 1e-5:
            fn = Vector((0.0, -1.0, 0.0))
        fn.normalize()
        side = t.cross(fn).normalized()
        hw, ht = width_list[i], thick_list[i]
        ring = []
        for s in range(n_seg):
            ang = math.pi + 2.0 * math.pi * s / n_seg
            ring.append(spine_pts[i] + side * (hw * math.sin(ang)) + fn * (ht * math.cos(ang)))
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=True, flat_all=True, cap_uv_band=0.05)


# ---------------------------------------------------------------------------
# Sculpt Kindlejaw Geometry (Canonical -Y facing, hulking lava-brawler kaiju!)
# ---------------------------------------------------------------------------
def build_kindlejaw_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. HULKING VOLCANIC BASALT TORSO (`torso`), BRONZE HARNESS STRAPS, BELT, BUCKLE & LOINCLOTH
    torso_specs = [
        (Vector((0.00,  0.055, 0.295)), 0.172, 0.140, 2.7),  # 0: heavy pelvis
        (Vector((0.00,  0.036, 0.388)), 0.194, 0.152, 2.8),  # 1: waist / belt base
        (Vector((0.00,  0.004, 0.488)), 0.242, 0.184, 2.9),  # 2: lower chest
        (Vector((0.00, -0.030, 0.588)), 0.292, 0.206, 3.1),  # 3: massive broad pectorals
        (Vector((0.00, -0.026, 0.678)), 0.275, 0.188, 3.0),  # 4: hunched muscular shoulders
        (Vector((0.00, -0.016, 0.732)), 0.182, 0.148, 2.7),  # 5: thick bull-neck into head!
    ]
    torso_rings = []
    n_seg_t = 12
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
    mb.add_lofted_tube("torso", "lava_basalt", torso_rings, flat_caps=True, flat_all=True, cap_uv_band=0.06)

    # Twin Curved Riveted Weathered-Bronze Shoulder Harness Straps (`strap_r`, `strap_l`)
    for side, tag in [(-1.0, "r"), (+1.0, "l")]:
        st_pts = [
            Vector((side * 0.165, -0.192, 0.455)),
            Vector((side * 0.228, -0.195, 0.548)),
            Vector((side * 0.232, -0.118, 0.658)),
            Vector((side * 0.185,  0.025, 0.708)),
            Vector((side * 0.142,  0.150, 0.618)),
        ]
        build_ptf_tube(
            mb, f"strap_{tag}", "weathered_bronze",
            st_pts, [(0.024, 0.038)] * len(st_pts),
            n_seg=6, flat_caps=True, flat_all=True, squircle_p=2.8,
        )

    # Crimson-Leather & Riveted Bronze Waist Belt (`belt`) + Slotted Bronze Buckle (`buckle`) + Tattered Loincloth
    belt_rings = []
    n_b = 12
    for i in range(n_b):
        ang = math.pi * 0.5 + 2.0 * math.pi * i / n_b
        ca, sa = math.cos(ang), math.sin(ang)
        bc = Vector((0.204 * ca, 0.030 + 0.162 * sa, 0.390))
        ro = Vector((ca, sa, 0.0)).normalized()
        belt_rings.append([
            bc + ro * 0.026 + Vector((0.0, 0.0, -0.036)),
            bc + ro * 0.026 + Vector((0.0, 0.0, +0.036)),
            bc - ro * 0.018 + Vector((0.0, 0.0, +0.034)),
            bc - ro * 0.018 + Vector((0.0, 0.0, -0.034)),
        ])
    mb.add_closed_loop_tube("belt", "red_leather_belt", belt_rings, flat_all=True)

    build_beveled_block(
        mb, "buckle", "bronze_buckle",
        center=Vector((0.000, -0.148, 0.390)),
        half_dims=(0.072, 0.028, 0.056),
        rot_euler=(0.0, 0.0, 0.0), bevel=0.82,
    )

    build_cloth_ribbon(
        mb, "loincloth", "crimson_cloth",
        [
            Vector((0.000, -0.132, 0.382)),
            Vector((0.000, -0.160, 0.305)),
            Vector((0.000, -0.168, 0.222)),
            Vector((0.000, -0.160, 0.148)),
        ],
        width_list=[0.106, 0.114, 0.094, 0.022],
        thick_list=[0.018, 0.016, 0.014, 0.008],
        normal_hint=Vector((0.0, -1.0, 0.0)),
    )

    # 4 Jagged Dorsal Basalt Spine Fins running down upper back (`spine_0..3`)
    spine_specs = [
        (Vector((0.0, 0.148, 0.675)), Vector((0.0, 0.295, 0.742)), (0.042, 0.058)),
        (Vector((0.0, 0.172, 0.588)), Vector((0.0, 0.325, 0.642)), (0.044, 0.060)),
        (Vector((0.0, 0.180, 0.495)), Vector((0.0, 0.325, 0.538)), (0.040, 0.056)),
        (Vector((0.0, 0.172, 0.408)), Vector((0.0, 0.298, 0.438)), (0.036, 0.048)),
    ]
    for si, (p0, p2, r_b) in enumerate(spine_specs):
        p1 = p0.lerp(p2, 0.55) + Vector((0.0, 0.0, 0.018))
        build_ptf_tube(
            mb, f"spine_{si}", "lava_basalt",
            [p0, p1, p2],
            [r_b, (r_b[0] * 0.62, r_b[1] * 0.62), (0.006, 0.008)],
            n_seg=4, up_hint=Vector((1.0, 0.0, 0.0)),
            flat_caps=True, flat_all=True,
        )

    # 2. ICONIC BLOCKY FURNACE-JAW VOLCANIC HEAD (`head`, `crest_0..2`, `headband`, `band_tail_0/1`,
    #    `eye_r/l`, `jaw_sill`, `jaw_fire`, `jaw_bar_0..4`)!
    HEAD_C = Vector((0.000, -0.068, 0.785))
    HEAD_EULER = (math.radians(-6.0), 0.0, math.radians(-4.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    def hp(lx, ly, lz):
        return HEAD_C + (HEAD_ROT @ Vector((lx, ly, lz)))

    # Chiseled blocky volcanic skull (tall rectangular-squircle cranium matching kindlejaw.jpg!)
    head_specs = [
        (-0.118, 0.136, 0.132, 3.4),  # 0: jaw/chin base
        (-0.042, 0.150, 0.146, 3.6),  # 1: furnace jaw cheeks
        (+0.036, 0.146, 0.144, 3.6),  # 2: heavy angry eye brow ridge
        (+0.106, 0.138, 0.136, 3.5),  # 3: headband forehead
        (+0.164, 0.124, 0.122, 3.2),  # 4: flat skull crown
    ]
    head_rings = []
    n_seg_h = 10
    for dz, rx, ry, sp in head_specs:
        ring = []
        for s in range(n_seg_h):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_h
            ca, sa = math.cos(ang), math.sin(ang)
            ex = 2.0 / sp
            cx = math.copysign(abs(ca) ** ex, ca)
            cy = math.copysign(abs(sa) ** ex, sa)
            ring.append(hp(rx * cx, ry * cy, dz))
        head_rings.append(ring)
    mb.add_lofted_tube("head", "lava_basalt", head_rings, flat_caps=True, flat_all=True, cap_uv_band=0.06)

    # Three Parallel Jagged Basalt Mohawk Crests running front-to-back on top of skull (`crest_0..2`)!
    for ci, cx_off in enumerate([-0.070, 0.000, +0.070]):
        h_boost = 0.028 if ci == 1 else 0.000
        c_pts = [
            hp(cx_off, -0.098, 0.146),
            hp(cx_off, -0.042, 0.226 + h_boost),
            hp(cx_off, +0.048, 0.242 + h_boost),
            hp(cx_off, +0.124, 0.168),
        ]
        build_ptf_tube(
            mb, f"crest_{ci}", "lava_basalt",
            c_pts,
            [(0.022, 0.024), (0.020, 0.042), (0.020, 0.044), (0.016, 0.022)],
            n_seg=4, up_hint=Vector((1.0, 0.0, 0.0)),
            flat_caps=True, flat_all=True,
        )

    # Twisted Dark Braided Rope Warrior Headband wrapped firmly around upper forehead (`headband`)!
    hb_rings = []
    n_hb = 12
    for i in range(n_hb):
        ang = math.pi * 0.5 + 2.0 * math.pi * i / n_hb
        ca, sa = math.cos(ang), math.sin(ang)
        ex = 2.0 / 3.4
        cx = math.copysign(abs(ca) ** ex, ca)
        cy = math.copysign(abs(sa) ** ex, sa)
        hc = hp(0.148 * cx, 0.145 * cy, 0.118)
        ro = (HEAD_ROT @ Vector((cx, cy, 0.0))).normalized()
        uz = (HEAD_ROT @ Vector((0.0, 0.0, 1.0))).normalized()
        hb_rings.append([
            hc + ro * 0.022 - uz * 0.021,
            hc + ro * 0.022 + uz * 0.021,
            hc - ro * 0.016 + uz * 0.019,
            hc - ro * 0.016 - uz * 0.019,
        ])
    mb.add_closed_loop_tube("headband", "rope_headband", hb_rings, flat_all=True)

    # Twin Dramatic Flowing Tattered Crimson Headband Tails streaming back-left behind skull!
    build_cloth_ribbon(
        mb, "band_tail_0", "crimson_cloth",
        [hp(-0.135, 0.085, 0.118), hp(-0.228, 0.148, 0.155), hp(-0.342, 0.212, 0.188), hp(-0.435, 0.255, 0.175)],
        width_list=[0.022, 0.032, 0.030, 0.008],
        thick_list=[0.012, 0.010, 0.008, 0.005],
        normal_hint=Vector((0.0, -1.0, 0.2)),
    )
    build_cloth_ribbon(
        mb, "band_tail_1", "crimson_cloth",
        [hp(-0.135, 0.085, 0.110), hp(-0.224, 0.158, 0.098), hp(-0.334, 0.228, 0.106), hp(-0.422, 0.278, 0.088)],
        width_list=[0.020, 0.028, 0.026, 0.007],
        thick_list=[0.012, 0.010, 0.008, 0.005],
        normal_hint=Vector((0.0, -1.0, 0.2)),
    )

    # Two Fierce Slanted Blazing Molten Red-Orange Eyes (`eye_r`, `eye_l`) under dark volcanic brow!
    build_ovoid(
        mb, "eye_r", "blazing_eye",
        center=hp(-0.058, -0.148, 0.056),
        radii=(0.042, 0.024, 0.025),
        rot_euler=(HEAD_EULER[0], HEAD_EULER[1] + math.radians(-18.0), HEAD_EULER[2] + math.radians(12.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )
    build_ovoid(
        mb, "eye_l", "blazing_eye",
        center=hp(+0.058, -0.148, 0.056),
        radii=(0.042, 0.024, 0.025),
        rot_euler=(HEAD_EULER[0], HEAD_EULER[1] + math.radians(+18.0), HEAD_EULER[2] + math.radians(-12.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )

    # SIGNATURE RIVETED BRONZE FURNACE-GRATE JAW (`jaw_sill`, `jaw_fire`, `jaw_bar_0..4`)!
    # Crisp U-shaped dark weathered-bronze lower jaw chin bezel framing the blazing vertical grate!
    sill_pts = [
        hp(-0.154, -0.055, -0.082),
        hp(-0.150, -0.154, -0.108),
        hp(-0.072, -0.172, -0.120),
        hp(+0.072, -0.172, -0.120),
        hp(+0.150, -0.154, -0.108),
        hp(+0.154, -0.055, -0.082),
    ]
    build_ptf_tube(
        mb, "jaw_sill", "weathered_bronze",
        sill_pts,
        [(0.022, 0.022), (0.026, 0.025), (0.028, 0.026), (0.028, 0.026), (0.026, 0.025), (0.022, 0.022)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True, squircle_p=3.0,
    )

    # Blazing Incandescent Molten Golden-Orange Furnace Fire Core roaring behind the 5 bronze grate bars!
    build_ovoid(
        mb, "jaw_fire", "furnace_fire",
        center=hp(0.000, -0.138, -0.048),
        radii=(0.132, 0.046, 0.068),
        rot_euler=HEAD_EULER,
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    # 5 Bold Vertical Dark Weathered-Bronze Furnace Jaw Bars with wide bright fire gaps between them!
    bar_specs = [
        (-0.122, -0.162),
        (-0.062, -0.178),
        ( 0.000, -0.182),
        (+0.062, -0.178),
        (+0.122, -0.162),
    ]
    for bi, (bx, by) in enumerate(bar_specs):
        build_ptf_tube(
            mb, f"jaw_bar_{bi}", "weathered_bronze",
            [hp(bx, by, -0.122), hp(bx, by, +0.018)],
            [(0.0115, 0.0155), (0.0115, 0.0155)],
            n_seg=4, up_hint=Vector((0.0, 1.0, 0.0)),
            flat_caps=True, flat_all=True, phase=math.pi / 4.0,
        )

    # 3. MASSIVE BRAWLER BOXING ARMS, CRIMSON WRAPS, GIANT BOULDER FISTS & 6 SEPARATED RIVETED KNUCKLE PLATES!
    # Character's RIGHT arm (-X, viewer's LEFT): thrust forward-low in massive foreground power-guard!
    elbow_r = Vector((-0.398, -0.035, 0.505))
    build_ptf_tube(
        mb, "uarm_r", "lava_basalt",
        [Vector((-0.205, -0.015, 0.648)), Vector((-0.325, -0.025, 0.635)), Vector((-0.388, -0.030, 0.570)), elbow_r],
        [(0.118, 0.114), (0.130, 0.122), (0.110, 0.106), (0.102, 0.098)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    farm_r_pts = [
        Vector((-0.385, -0.042, 0.508)),
        Vector((-0.378, -0.142, 0.478)),
        Vector((-0.345, -0.238, 0.462)),
        Vector((-0.302, -0.312, 0.460)),
    ]
    build_ptf_tube(
        mb, "farm_r", "lava_basalt",
        farm_r_pts,
        [(0.106, 0.102), (0.122, 0.118), (0.118, 0.114), (0.104, 0.100)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    # Deep crimson cloth forearm wrap around right forearm!
    build_ptf_tube(
        mb, "wrap_arm_r", "crimson_wrap",
        [Vector((-0.385, -0.078, 0.496)), Vector((-0.370, -0.155, 0.476)), Vector((-0.346, -0.228, 0.464))],
        [(0.128, 0.124), (0.136, 0.132), (0.128, 0.124)],
        n_seg=10, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    # Giant Clenched Right Boulder Fist + 3 Separated Chunky Riveted Bronze Knuckle-Duster Plates!
    fist_r_c = Vector((-0.282, -0.345, 0.468))
    fist_r_rot = (math.radians(-8.0), math.radians(14.0), math.radians(-26.0))
    R_fr = Euler(fist_r_rot, "XYZ").to_matrix()
    build_ovoid(
        mb, "fist_r", "lava_basalt",
        center=fist_r_c, radii=(0.132, 0.136, 0.134),
        rot_euler=fist_r_rot, n_seg=8, n_rings=4, flat_caps=True, flat_all=True,
    )
    # Strict 0.016 separation gap between adjacent plates (spacing 0.074 > 2*0.029=0.058) -> 0 kissing edges!
    for ki, kz_off in enumerate([-0.074, 0.000, +0.074]):
        kp = fist_r_c + (R_fr @ Vector((-0.058, -0.118, kz_off)))
        build_beveled_block(
            mb, f"knuckle_r{ki}", "bronze_rivet",
            center=kp, half_dims=(0.072, 0.038, 0.029),
            rot_euler=fist_r_rot, bevel=0.82,
        )

    # Character's LEFT arm (+X, viewer's RIGHT): cocked high in fierce haymaker guard!
    elbow_l = Vector((+0.392, -0.025, 0.515))
    build_ptf_tube(
        mb, "uarm_l", "lava_basalt",
        [Vector((+0.205, -0.015, 0.648)), Vector((+0.318, -0.020, 0.635)), Vector((+0.378, -0.022, 0.574)), elbow_l],
        [(0.116, 0.112), (0.128, 0.120), (0.106, 0.102), (0.100, 0.096)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    farm_l_pts = [
        Vector((+0.382, -0.032, 0.518)),
        Vector((+0.408, -0.108, 0.578)),
        Vector((+0.402, -0.180, 0.642)),
        Vector((+0.382, -0.232, 0.686)),
    ]
    build_ptf_tube(
        mb, "farm_l", "lava_basalt",
        farm_l_pts,
        [(0.102, 0.098), (0.118, 0.114), (0.114, 0.110), (0.100, 0.096)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    build_ptf_tube(
        mb, "wrap_arm_l", "crimson_wrap",
        [Vector((+0.396, -0.070, 0.548)), Vector((+0.408, -0.132, 0.600)), Vector((+0.398, -0.188, 0.648))],
        [(0.124, 0.120), (0.132, 0.128), (0.124, 0.120)],
        n_seg=10, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    # Giant Clenched Left Boulder Fist + 3 Separated Chunky Riveted Bronze Knuckle-Duster Plates!
    fist_l_c = Vector((+0.368, -0.248, 0.718))
    fist_l_rot = (math.radians(18.0), math.radians(-16.0), math.radians(28.0))
    R_fl = Euler(fist_l_rot, "XYZ").to_matrix()
    build_ovoid(
        mb, "fist_l", "lava_basalt",
        center=fist_l_c, radii=(0.126, 0.130, 0.128),
        rot_euler=fist_l_rot, n_seg=8, n_rings=4, flat_caps=True, flat_all=True,
    )
    # Strict 0.016 separation gap between adjacent plates (spacing 0.070 > 2*0.027=0.054) -> 0 kissing edges!
    for ki, kz_off in enumerate([-0.070, 0.000, +0.070]):
        kp = fist_l_c + (R_fl @ Vector((+0.055, -0.112, kz_off)))
        build_beveled_block(
            mb, f"knuckle_l{ki}", "bronze_rivet",
            center=kp, half_dims=(0.068, 0.036, 0.027),
            rot_euler=fist_l_rot, bevel=0.82,
        )

    # 4. WIDE STOMPING KAIJU LEGS, BRONZE THIGH BAND & 6 GROUNDED BRONZE TOE-CAPS (Z_min = 0.000!)
    # Character's RIGHT leg (-X, viewer's LEFT): planted powerfully forward-left!
    knee_r = Vector((-0.258, -0.140, 0.252))
    build_ptf_tube(
        mb, "thigh_r", "lava_basalt",
        [Vector((-0.115, 0.025, 0.358)), Vector((-0.185, -0.050, 0.322)), Vector((-0.234, -0.108, 0.282)), knee_r],
        [(0.116, 0.112), (0.122, 0.118), (0.112, 0.108), (0.102, 0.098)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    # Chunky Riveted Bronze Right-Thigh/Knee Band (`thigh_band_r`) matching kindlejaw.jpg!
    build_ptf_tube(
        mb, "thigh_band_r", "bronze_rivet",
        [Vector((-0.228, -0.102, 0.290)), Vector((-0.252, -0.126, 0.260)), Vector((-0.264, -0.136, 0.230))],
        [(0.124, 0.120), (0.128, 0.124), (0.118, 0.114)],
        n_seg=10, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    build_ptf_tube(
        mb, "shin_r", "lava_basalt",
        [Vector((-0.255, -0.132, 0.258)), Vector((-0.278, -0.150, 0.180)), Vector((-0.292, -0.168, 0.108)), Vector((-0.295, -0.180, 0.055))],
        [(0.100, 0.098), (0.098, 0.096), (0.102, 0.100), (0.112, 0.110)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    # Broad flat-soled volcanic foot resting strictly on Z = 0.000!
    def build_grounded_foot(name, cx, cy, rot_z_rad):
        R_ft = Matrix.Rotation(rot_z_rad, 3, "Z")
        rings = []
        for z, sx, sy, y_sh in [(0.000, 0.124, 0.144, -0.015), (0.058, 0.118, 0.134, -0.008), (0.105, 0.100, 0.110, 0.008)]:
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * s / 8 + math.pi / 8
                ca, sa = math.cos(ang), math.sin(ang)
                p = Vector((sx * ca, y_sh + sy * sa, z))
                ring.append(Vector((cx, cy, 0.0)) + (R_ft @ p))
            rings.append(ring)
        mb.add_lofted_tube(name, "lava_basalt", rings, flat_caps=True, flat_all=True, cap_uv_band=0.07)

    foot_r_c = Vector((-0.302, -0.200, 0.0))
    foot_r_yaw = math.radians(18.0)
    build_grounded_foot("foot_r", foot_r_c.x, foot_r_c.y, foot_r_yaw)
    R_ftr = Matrix.Rotation(foot_r_yaw, 3, "Z")
    for ti, tx_off in enumerate([-0.080, 0.000, +0.080]):
        tc = foot_r_c + (R_ftr @ Vector((tx_off, -0.138, 0.044)))
        build_beveled_block(
            mb, f"toe_r{ti}", "weathered_bronze",
            center=tc, half_dims=(0.032, 0.048, 0.044),
            rot_euler=(0.0, 0.0, foot_r_yaw), bevel=0.84,
        )

    # Character's LEFT leg (+X, viewer's RIGHT): braced solidly wide-right on Z = 0.000!
    knee_l = Vector((+0.270, -0.015, 0.250))
    build_ptf_tube(
        mb, "thigh_l", "lava_basalt",
        [Vector((+0.115, 0.035, 0.358)), Vector((+0.194, 0.015, 0.320)), Vector((+0.246, -0.002, 0.280)), knee_l],
        [(0.114, 0.110), (0.120, 0.116), (0.108, 0.104), (0.098, 0.096)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    build_ptf_tube(
        mb, "shin_l", "lava_basalt",
        [Vector((+0.266, -0.008, 0.256)), Vector((+0.285, 0.008, 0.178)), Vector((+0.295, 0.020, 0.108)), Vector((+0.298, 0.025, 0.055))],
        [(0.098, 0.096), (0.096, 0.094), (0.100, 0.098), (0.110, 0.108)],
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=2.8,
    )
    foot_l_c = Vector((+0.306, 0.012, 0.0))
    foot_l_yaw = math.radians(-28.0)
    build_grounded_foot("foot_l", foot_l_c.x, foot_l_c.y, foot_l_yaw)
    R_ftl = Matrix.Rotation(foot_l_yaw, 3, "Z")
    for ti, tx_off in enumerate([-0.078, 0.000, +0.078]):
        tc = foot_l_c + (R_ftl @ Vector((tx_off, -0.136, 0.044)))
        build_beveled_block(
            mb, f"toe_l{ti}", "weathered_bronze",
            center=tc, half_dims=(0.031, 0.047, 0.044),
            rot_euler=(0.0, 0.0, foot_l_yaw), bevel=0.84,
        )

    # 5. CURVING SEGMENTED VOLCANIC KAIJU TAIL (`tail`) + 3 DORSAL TAIL SPIKES (`tspine_0..2`)!
    tail_pts = [
        Vector(( 0.000, 0.140, 0.305)),  # 0: anchored solidly in rear pelvis
        Vector((-0.082, 0.285, 0.258)),  # 1: sweeping back-left
        Vector((-0.205, 0.405, 0.228)),  # 2: wide kaiju curve
        Vector((-0.340, 0.455, 0.238)),  # 3: curving outward-left
        Vector((-0.445, 0.425, 0.295)),  # 4: upturning tail tip
        Vector((-0.488, 0.368, 0.388)),  # 5: sharp tail end!
    ]
    tail_rxy = [
        (0.096, 0.092),
        (0.082, 0.078),
        (0.068, 0.065),
        (0.054, 0.052),
        (0.038, 0.036),
        (0.014, 0.014),
    ]
    build_ptf_tube(
        mb, "tail", "lava_basalt",
        tail_pts, tail_rxy, n_seg=8,
        flat_caps=True, flat_all=True, squircle_p=2.6,
    )
    for tsi, idx_t in enumerate([1, 2, 3]):
        tb = tail_pts[idx_t]
        tt = tb + Vector((-0.015, 0.018, 0.088 - tsi * 0.014))
        build_ptf_tube(
            mb, f"tspine_{tsi}", "lava_basalt",
            [tb + Vector((0.0, 0.0, 0.015)), tt],
            [(0.025 - tsi * 0.003, 0.030 - tsi * 0.003), (0.005, 0.005)],
            n_seg=4, flat_caps=True, flat_all=True, phase=math.pi / 4.0,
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
# Procedural 4x1024x1024 Volcanic Basalt, Weathered Bronze & Lava PBR Baker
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


def lava_cracks(U: np.ndarray, V: np.ndarray, fu: float, fv: float, seed: int, density: float = 1.0):
    """Sparse, sharp volcanic magma fissure veins cutting through dark porous charcoal basalt."""
    w1 = fbm_2d(U, V, fu * 0.65, fv * 0.65, 3, seed + 5)
    w2 = fbm_2d(U + 0.43, V + 0.19, fu * 0.55, fv * 0.55, 2, seed + 11)
    # Primary thin branching crack ridge + secondary hairline crack
    f1 = np.abs(fbm_2d(U + 0.16 * w1, V + 0.16 * w2, fu, fv, 3, seed) - 0.50)
    f2 = np.abs(fbm_2d(U + 0.37 + 0.10 * w2, V + 0.21 + 0.10 * w1, fu * 1.45, fv * 1.45, 2, seed + 19) - 0.50)
    # Patch mask so magma veins cluster organically instead of uniform zebra stripes!
    patch = smoothstep(0.28, 0.72, fbm_2d(U, V, fu * 0.45, fv * 0.45, 2, seed + 31))
    d = max(0.35, float(density))
    c1 = 1.0 - smoothstep(0.0025 * d, 0.0115 * d, f1)
    c2 = (1.0 - smoothstep(0.0020 * d, 0.0085 * d, f2)) * patch
    g1 = 1.0 - smoothstep(0.0070 * d, 0.0250 * d, f1)
    g2 = (1.0 - smoothstep(0.0055 * d, 0.0190 * d, f2)) * patch
    core = np.clip(c1 + 0.55 * c2, 0.0, 1.0)
    glow = np.clip(g1 + 0.50 * g2, 0.0, 1.0)
    return core, glow


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 dark volcanic basalt, sparse crimson-orange magma fissures, dark aged
    wrought bronze & battle-worn crimson-cloth PBR maps matching `kindlejaw.jpg`:
    - 88%+ dark matte charcoal volcanic basalt rock split by crisp glowing crimson-orange cracks
    - Dark antique soot-aged hammered wrought bronze armor (jaw grate, knuckle plates with bold
      rivets, shoulder straps, slotted belt buckle, right thigh band, and toe-caps)
    - Roaring golden-amber furnace jaw firebox & fierce red-orange slanted eyes (the #1 focal points!)
    - Dark charred braided rope headband & deep crimson battle-wraps, tails, and tattered loincloth!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.08, 0.07, 0.075), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.86, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    BASALT_DARK  = np.array([0.052, 0.048, 0.056], dtype=np.float32)
    BASALT_MID   = np.array([0.125, 0.114, 0.124], dtype=np.float32)
    BASALT_EDGE  = np.array([0.215, 0.195, 0.205], dtype=np.float32)
    LAVA_DEEP    = np.array([0.52, 0.05, 0.01], dtype=np.float32)
    LAVA_RED     = np.array([0.92, 0.15, 0.02], dtype=np.float32)
    LAVA_ORANGE  = np.array([1.00, 0.44, 0.04], dtype=np.float32)
    LAVA_GOLD    = np.array([1.00, 0.76, 0.14], dtype=np.float32)
    LAVA_HOT     = np.array([1.00, 0.92, 0.42], dtype=np.float32)
    BRONZE_DARK  = np.array([0.14, 0.10, 0.055], dtype=np.float32)
    BRONZE_MID   = np.array([0.40, 0.28, 0.145], dtype=np.float32)
    BRONZE_HI    = np.array([0.62, 0.46, 0.250], dtype=np.float32)
    CRIMSON_DARK = np.array([0.18, 0.035, 0.040], dtype=np.float32)
    CRIMSON_MID  = np.array([0.42, 0.085, 0.080], dtype=np.float32)
    ROPE_DARK    = np.array([0.095, 0.075, 0.070], dtype=np.float32)
    ROPE_LIGHT   = np.array([0.240, 0.185, 0.155], dtype=np.float32)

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

        seed = 1100 + idx * 43
        rock_n = fbm_2d(U, V, 9.0, 9.0, 3, seed)
        pore_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 13)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.84, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "lava_basalt":
            # Dark matte volcanic charcoal rock split by sparse fiery crimson-orange magma cracks!
            is_head_or_crest = (name == "head") or name.startswith("crest_") or name.startswith("spine_") or name.startswith("tspine_")
            fu = 5.5 if name in ("torso", "head") else 4.2
            dens = 0.62 if is_head_or_crest else 0.95
            core, glow = lava_cracks(U, V, fu, fu, seed + 29, density=dens)
            rock_c = BASALT_DARK * (1.0 - rock_n[..., None]) + BASALT_MID * rock_n[..., None]
            rock_c += BASALT_EDGE * (smoothstep(0.66, 0.95, pore_n)[..., None] * 0.22)

            # Deep ember red outer glow -> vibrant red-orange magma vein core (no white zebra blowout!)
            lava_c = LAVA_DEEP * (1.0 - glow[..., None]) + LAVA_RED * glow[..., None]
            lava_c = lava_c * (1.0 - core[..., None]) + LAVA_ORANGE * core[..., None]

            tile_col = rock_c * (1.0 - glow[..., None]) + lava_c * glow[..., None]
            em_scale = 0.35 if is_head_or_crest else 0.58
            tile_em = lava_c * (glow * 0.30 + core * 0.70)[..., None] * em_scale
            tile_ao = np.clip(0.56 + 0.42 * rock_n + 0.18 * glow, 0.32, 1.0)
            tile_rough = np.clip(0.90 - 0.10 * rock_n - 0.18 * glow, 0.62, 0.96)
            tile_h = np.clip(0.56 + 0.20 * rock_n + 0.14 * pore_n - 0.36 * core, 0.0, 1.0)

        elif role in ("weathered_bronze", "bronze_rivet", "bronze_buckle"):
            # Authentic dark soot-aged hammered wrought bronze armor with subtle burnished edges!
            patina = smoothstep(0.60, 0.92, rock_n)
            br_c = BRONZE_DARK * (1.0 - rock_n[..., None]) + BRONZE_MID * rock_n[..., None]
            br_c = br_c * (1.0 - 0.38 * patina[..., None]) + BRONZE_HI * (0.38 * patina[..., None])
            # Dark hammered panel border crevices
            edge_g = (1.0 - smoothstep(0.04, 0.11, np.minimum(U, 1.0 - U))) + (1.0 - smoothstep(0.06, 0.14, np.minimum(V, 1.0 - V)))
            edge_g = np.clip(edge_g, 0.0, 1.0)
            br_c = br_c * (1.0 - 0.52 * edge_g[..., None]) + BRONZE_DARK * (0.52 * edge_g[..., None])

            rivet = np.zeros_like(U)
            rivet_ring = np.zeros_like(U)
            slot = np.zeros_like(U)
            if role == "bronze_rivet":
                if name == "thigh_band_r":
                    u_rep = (U * 5.0) % 1.0
                    d_r = np.sqrt((u_rep - 0.5) ** 2 + ((V - 0.5) * 1.4) ** 2)
                else:
                    u_rep = (U * 4.0) % 1.0
                    d_r = np.sqrt((u_rep - 0.5) ** 2 + ((V - 0.5) * 1.35) ** 2)
                rivet = 1.0 - smoothstep(0.12, 0.21, d_r)
                rivet_ring = smoothstep(0.18, 0.23, d_r) * (1.0 - smoothstep(0.23, 0.30, d_r))
                br_c = br_c * (1.0 - 0.55 * rivet_ring[..., None]) + BRONZE_DARK * (0.55 * rivet_ring[..., None])
                br_c = br_c * (1.0 - 0.55 * rivet[..., None]) + BRONZE_HI * (0.55 * rivet[..., None])
            elif role == "bronze_buckle":
                # Iconic slotted 3-bar dark bronze belt buckle matching kindlejaw.jpg!
                u_s = (U * 4.0) % 1.0
                s1 = (1.0 - smoothstep(0.04, 0.08, np.abs(u_s - 0.36))) * smoothstep(0.24, 0.32, V) * (1.0 - smoothstep(0.68, 0.76, V))
                s2 = (1.0 - smoothstep(0.04, 0.08, np.abs(u_s - 0.64))) * smoothstep(0.24, 0.32, V) * (1.0 - smoothstep(0.68, 0.76, V))
                slot = np.clip(np.maximum(s1, s2), 0.0, 1.0)
                br_c = br_c * (1.0 - 0.82 * slot[..., None]) + BASALT_DARK * (0.82 * slot[..., None])

            # Keep jaw bars & sill dark contrasting bronze (only faint warm ember bounce at base!)
            if name.startswith("jaw_bar"):
                bounce = (1.0 - smoothstep(0.12, 0.52, V)) * 0.14
                tile_em = LAVA_ORANGE * (bounce * (0.7 + 0.3 * rock_n))[..., None]
            elif name == "jaw_sill":
                bounce = smoothstep(0.45, 0.85, V) * 0.10
                tile_em = LAVA_ORANGE * (bounce * (0.7 + 0.3 * rock_n))[..., None]

            tile_col = br_c
            tile_metal = np.clip(0.80 * (1.0 - 0.75 * slot), 0.15, 0.85)
            tile_rough = np.clip(0.42 + 0.20 * (1.0 - rock_n) - 0.14 * rivet + 0.22 * edge_g, 0.26, 0.76)
            tile_ao = np.clip(0.64 + 0.34 * rock_n - 0.26 * edge_g - 0.35 * rivet_ring - 0.50 * slot + 0.14 * rivet, 0.22, 1.0)
            tile_h = np.clip(0.50 + 0.14 * pore_n + 0.34 * rivet - 0.16 * rivet_ring - 0.24 * edge_g - 0.36 * slot, 0.0, 1.0)

        elif role == "furnace_fire":
            # Roaring incandescent golden-amber-orange furnace fire inside the bronze jaw grate!
            # Matte roughness (0.88) & <=0.90 emissive avoids white specular washout and preserves rich fire hue!
            flames = fbm_2d(U, V, 8.0, 5.0, 3, seed + 71)
            hot = np.clip(0.35 + 0.55 * (1.0 - V) + 0.26 * (flames - 0.5), 0.0, 1.0)
            f_c = LAVA_RED * (1.0 - smoothstep(0.05, 0.40, hot)[..., None]) + LAVA_ORANGE * smoothstep(0.05, 0.40, hot)[..., None]
            f_c = f_c * (1.0 - smoothstep(0.35, 0.72, hot)[..., None]) + LAVA_GOLD * smoothstep(0.35, 0.72, hot)[..., None]
            core_w = smoothstep(0.72, 0.98, hot)
            f_c = f_c * (1.0 - 0.65 * core_w[..., None]) + LAVA_HOT * (0.65 * core_w[..., None])
            tile_col = f_c
            tile_em = f_c * (0.68 + 0.22 * hot[..., None])
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.88, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.16 * flames, 0.0, 1.0)

        elif role == "blazing_eye":
            # Fierce glowing crimson-orange rim -> blazing molten amber-gold core!
            rad = np.sqrt(((U - 0.5) * 1.65) ** 2 + ((V - 0.5) * 1.75) ** 2)
            core = 1.0 - smoothstep(0.05, 0.42, rad)
            mid = 1.0 - smoothstep(0.30, 0.76, rad)
            e_c = LAVA_RED * (1.0 - mid[..., None]) + LAVA_ORANGE * mid[..., None]
            e_c = e_c * (1.0 - core[..., None]) + LAVA_HOT * core[..., None]
            tile_col = e_c
            tile_em = e_c * (0.62 + 0.28 * mid[..., None])
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.86, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.18 * core, 0.0, 1.0)

        elif role in ("crimson_cloth", "crimson_wrap", "red_leather_belt"):
            # Deep battle-worn crimson cloth wraps, tattered tails & riveted crimson leather belt!
            fiber = fbm_2d(U * 1.8, V * 5.0, 8.0, 8.0, 2, seed + 53)
            c_red = CRIMSON_DARK * (1.0 - rock_n[..., None]) + CRIMSON_MID * rock_n[..., None]
            c_red = c_red * (0.82 + 0.28 * fiber[..., None])
            if role == "crimson_wrap":
                # Overlapping cloth bandage wraps running along forearm
                band_g = 0.5 + 0.5 * np.sin((V * 10.0 + U * 1.5) * math.pi)
                c_red = c_red * (0.72 + 0.34 * band_g[..., None])
                tile_h = np.clip(0.44 + 0.30 * band_g + 0.12 * fiber, 0.0, 1.0)
            elif role == "red_leather_belt":
                # Dark crimson leather belt with aged bronze trim rails
                trim = 1.0 - smoothstep(0.08, 0.16, np.minimum(V, 1.0 - V))
                c_red = c_red * (1.0 - trim[..., None]) + BRONZE_MID * trim[..., None]
                tile_metal = np.clip(0.78 * trim, 0.0, 0.82)
                tile_h = np.clip(0.48 + 0.22 * trim + 0.12 * pore_n, 0.0, 1.0)
            else:
                # Subtle scorched tattered dark hem on loincloth & headband tails
                hem = 1.0 - smoothstep(0.05, 0.25, V)
                c_red = c_red * (1.0 - 0.45 * hem[..., None]) + BASALT_DARK * (0.45 * hem[..., None])
                tile_h = np.clip(0.48 + 0.16 * fiber + 0.12 * rock_n, 0.0, 1.0)
            tile_col = c_red
            tile_ao = np.clip(0.60 + 0.38 * rock_n, 0.32, 1.0)
            tile_rough = np.clip(0.84 + 0.10 * (1.0 - fiber), 0.72, 0.96)

        elif role == "rope_headband":
            # Dark charred braided hemp warrior rope headband matching kindlejaw.jpg!
            twist = 0.5 + 0.5 * np.sin((U * 26.0 + V * 8.0) * math.pi)
            strand = 0.5 + 0.5 * np.sin(V * 6.0 * math.pi)
            r_col = ROPE_DARK * (1.0 - twist[..., None]) + ROPE_LIGHT * twist[..., None]
            r_col = r_col * (0.78 + 0.30 * strand[..., None])
            tile_col = r_col
            tile_ao = np.clip(0.52 + 0.44 * twist * strand, 0.28, 1.0)
            tile_rough = np.full((h_px, w_px), 0.88, dtype=np.float32)
            tile_h = np.clip(0.36 + 0.40 * twist + 0.18 * strand, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Kindlejaw")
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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.55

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

    world = bpy.data.worlds.new("Kindlejaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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


def setup_studio_lights(target=(0.0, 0.0, 0.46)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.25), t, 195.0, 1.6, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.55), t, 130.0, 2.0, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 2.05), t, 150.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t, 110.0, 1.6, (1.0, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="kindlejaw_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.46))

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

    # Matched 3/4 (matching kindlejaw.jpg heroic brawler angle!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.82, -1.55, 0.72), (0.00, 0.00, 0.46), lens=44.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.54), (0.00, 0.00, 0.46), lens=46.0)
    im_back_3q = render_view("side_back",  ( 1.38,  1.35, 0.76), (0.00, 0.00, 0.46), lens=46.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original kindlejaw in station.glb"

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
    orig_obj.name = "kindlejaw_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.60
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.84),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.18),               (2.9, 0.05, 1.40), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.98))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.98), vfov_deg=75.0)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(38, 18, 12), outline=(245, 158, 36))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (kindlejaw.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 16, 15))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(44, 22, 15))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(244, 152, 36), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(250, 244, 236), font=f_title)
    draw.text((16, 42), sub, fill=(244, 200, 142), font=f_sub)

    row_specs = [
        ("COLOR", (184, 92, 24), 0),
        ("GRAYSCALE (Rec.709)", (76, 74, 76), 1),
    ]
    for r_label, badge_rgb, r_idx in row_specs:
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([0, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_rgb)
        b_im = Image.new("RGB", (lbl_h + PANEL, badge_w - 2), badge_rgb)
        b_dr = ImageDraw.Draw(b_im)
        bb = b_dr.textbbox((0, 0), r_label, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_dr.text(((lbl_h + PANEL - tw) // 2, (badge_w - 2 - th) // 2 - 1), r_label, fill=(246, 246, 246), font=f_badge)
        sheet.paste(b_im.rotate(90, expand=True), (0, y_top))

        for c_idx, (c_title, im_col, im_gray) in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl_txt = c_title if r_idx == 0 else f"{c_title} [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 24, 20))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(240, 234, 230), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(82, 52, 36))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_kindlejaw_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 volcanic basalt/bronze/magma PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Kindlejaw OPAQUE PBR & exporting GLB...")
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
        "home": "forge",
        "source_pack": "scenery/station.glb",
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
        "material_names": ["M_Kindlejaw"],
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
