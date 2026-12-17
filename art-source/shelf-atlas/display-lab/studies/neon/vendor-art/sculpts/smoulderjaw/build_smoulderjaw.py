#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Smoulderjaw (`smoulderjaw`)
Gallery Source #164 · Home: `vinyl` (`scenery/station.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,584 tris vs 1,656 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 30 watertight manifold outward-wound shells -> 1 connected contact assembly
- Charred porous volcanic basalt/obsidian rock crisscrossed by emissive molten
  magma veins, huge roaring fiery-rimmed jaws with 10 glowing ivory-tipped fangs,
  hot furnace tongue, V-angled basalt brows framing blazing molten eyes, 3 dorsal
  lava spine spikes, wide muscular clawed forearms with 6 oversized fiery claws,
  and 2 sturdy grounded volcanic hind paws on Z = 0.0!
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps)
- Matches `scenery/station.glb`'s canonical -Y facing & normalized footprint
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/smoulderjaw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/smoulderjaw.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "smoulderjaw"
DISPLAY_NAME = "Smoulderjaw"
GALLERY_NUM = 164
CATEGORY = "Vinyl"
ORIGINAL_RAW_TRIS = 1656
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
# UV Atlas Layout & Strict 6px Gutter Verification (30 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {
        # Row 1 (v: 0.720..0.988): hero basalt torso/head + massive clawed arms
        "head_body":   (0.012, 0.720, 0.380, 0.988),
        "arm_l":       (0.398, 0.720, 0.684, 0.988),
        "arm_r":       (0.702, 0.720, 0.988, 0.988),
        # Row 2 (v: 0.490..0.702): jaws, furnace maw, molten tongue, glowing eyes
        "upper_jaw":   (0.012, 0.490, 0.240, 0.702),
        "lower_jaw":   (0.258, 0.490, 0.486, 0.702),
        "maw_cavity":  (0.504, 0.490, 0.660, 0.702),
        "lava_tongue": (0.678, 0.490, 0.824, 0.702),
        "eye_l":       (0.842, 0.606, 0.988, 0.702),
        "eye_r":       (0.842, 0.490, 0.988, 0.588),
    }

    # Row 3 (v: 0.286..0.472): 7 shells (2 hind legs, 3 dorsal lava spikes, 2 heavy brows)
    row3_names = ["hind_l", "hind_r", "spine_0", "spine_1", "spine_2", "brow_l", "brow_r"]
    u_start, u_end, gap3 = 0.012, 0.988, 0.018
    w3 = (u_end - u_start - (len(row3_names) - 1) * gap3) / len(row3_names)
    for i, nm in enumerate(row3_names):
        u0 = u_start + i * (w3 + gap3)
        layout[nm] = (round(u0, 5), 0.286, round(u0 + w3, 5), 0.472)

    # Row 4 (v: 0.148..0.268): 6 oversized fiery front claws
    row4_names = ["claw_l0", "claw_l1", "claw_l2", "claw_r0", "claw_r1", "claw_r2"]
    gap4 = 0.018
    w4 = (u_end - u_start - (len(row4_names) - 1) * gap4) / len(row4_names)
    for i, nm in enumerate(row4_names):
        u0 = u_start + i * (w4 + gap4)
        layout[nm] = (round(u0, 5), 0.148, round(u0 + w4, 5), 0.268)

    # Row 5 (v: 0.012..0.130): 10 sharp roaring fangs (5 upper + 5 lower)
    row5_names = [f"tooth_u{i}" for i in range(5)] + [f"tooth_l{i}" for i in range(5)]
    gap5 = 0.016
    w5 = (u_end - u_start - (len(row5_names) - 1) * gap5) / len(row5_names)
    for i, nm in enumerate(row5_names):
        u0 = u_start + i * (w5 + gap5)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w5, 5), 0.130)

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
        assert vol > 1e-9, f"Zero/degenerate shell volume on {name}: {vol}"
        self._verify_manifold_shell(name, pts, tris)

        u0, v0, u1, v1 = self.layout[name]
        du, dv = u1 - u0, v1 - v0
        pad_u = min(0.002, du * 0.03)
        pad_v = min(0.002, dv * 0.03)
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
        cap_uv_band: float = 0.07,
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


# ---------------------------------------------------------------------------
# Untwisted Sweep & Ovoid Helpers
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
    cap_uv_band: float = 0.07,
):
    """Parallel-transport frame swept tube — guarantees ZERO ring twisting along curved limbs/claws!"""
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

    # Initial frame
    t0 = tangs[0]
    uh = up_hint if abs(t0.dot(up_hint)) < 0.94 else Vector((1.0, 0.0, 0.0))
    right = t0.cross(uh).normalized()
    up = right.cross(t0).normalized()

    rings = []
    for i in range(n):
        if i > 0:
            # Parallel transport previous (right, up) onto tangs[i]
            ti = tangs[i]
            right = (right - ti * right.dot(ti))
            if right.length < 1e-6:
                right = ti.cross(Vector((0.0, 0.0, 1.0)))
            right.normalize()
            up = right.cross(ti).normalized()
        rx, ry = radii_xy[i]
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            ring.append(centers[i] + right * (rx * math.cos(ang)) + up * (ry * math.sin(ang)))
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
    n_rings: int = 3,
    flat_caps: bool = False,
    flat_all: bool = False,
):
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.07)


# ---------------------------------------------------------------------------
# Sculpt Smoulderjaw Geometry (Canonical -Y facing, wide crouching volcanic beast!)
# ---------------------------------------------------------------------------
def build_smoulderjaw_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. COMPACT HUNCHBACKED VOLCANIC BASALT TORSO + SKULL (`head_body`)
    body_centers = [
        Vector((0.0,  0.24, 0.22)),  # 0: rear basalt rump
        Vector((0.0,  0.16, 0.27)),  # 1: hind haunch
        Vector((0.0,  0.07, 0.33)),  # 2: hunched mid-back peak
        Vector((0.0, -0.02, 0.36)),  # 3: broad muscular shoulders
        Vector((0.0, -0.10, 0.38)),  # 4: skull & eye socket mass
        Vector((0.0, -0.18, 0.40)),  # 5: upper snout bridge
        Vector((0.0, -0.23, 0.39)),  # 6: nose crest
    ]
    body_rxy = [
        (0.135, 0.115),
        (0.195, 0.155),
        (0.225, 0.180),
        (0.235, 0.185),
        (0.215, 0.165),
        (0.180, 0.125),
        (0.120, 0.075),
    ]
    build_ptf_tube(
        mb, "head_body", "lava_basalt",
        body_centers, body_rxy, n_seg=14,
        flat_caps=True, flat_all=True,
    )

    # 2. MASSIVE ROARING UPPER & LOWER VOLCANIC JAWS + FURNACE MAW + MOLTEN TONGUE
    # Upper Jaw Arch (broad fiery snout lip overhanging the roaring maw!)
    uj_centers = [
        Vector((0.0, -0.10, 0.365)),
        Vector((0.0, -0.18, 0.375)),
        Vector((0.0, -0.25, 0.375)),
        Vector((0.0, -0.295, 0.360)),
    ]
    uj_rxy = [(0.195, 0.068), (0.198, 0.065), (0.175, 0.055), (0.115, 0.036)]
    build_ptf_tube(
        mb, "upper_jaw", "lava_jaw",
        uj_centers, uj_rxy, n_seg=10,
        flat_caps=True, flat_all=True,
    )

    # Lower Jaw (wide-open roaring under-jaw sweeping down & forward with fiery chin!)
    lj_centers = [
        Vector((0.0, -0.04, 0.215)),
        Vector((0.0, -0.12, 0.165)),
        Vector((0.0, -0.205, 0.125)),
        Vector((0.0, -0.265, 0.115)),
    ]
    lj_rxy = [(0.185, 0.065), (0.192, 0.062), (0.172, 0.052), (0.115, 0.038)]
    build_ptf_tube(
        mb, "lower_jaw", "lava_jaw",
        lj_centers, lj_rxy, n_seg=10,
        flat_caps=True, flat_all=True,
    )

    # Deep Dark-Crimson Furnace Throat / Maw Cavity bridging upper & lower jaws cleanly into body
    maw_centers = [
        Vector((0.0, -0.03, 0.275)),
        Vector((0.0, -0.10, 0.265)),
        Vector((0.0, -0.16, 0.258)),
    ]
    maw_rxy = [(0.170, 0.125), (0.155, 0.115), (0.125, 0.095)]
    build_ptf_tube(
        mb, "maw_cavity", "furnace_maw",
        maw_centers, maw_rxy, n_seg=10,
        flat_caps=True, flat_all=False,
    )

    # Chunky Glowing Molten-Red Tongue resting inside the roaring lower jaw!
    tg_centers = [
        Vector((0.0, -0.08, 0.230)),
        Vector((0.0, -0.145, 0.205)),
        Vector((0.0, -0.205, 0.180)),
        Vector((0.0, -0.240, 0.168)),
    ]
    tg_rxy = [(0.095, 0.045), (0.098, 0.046), (0.082, 0.038), (0.045, 0.022)]
    build_ptf_tube(
        mb, "lava_tongue", "lava_tongue",
        tg_centers, tg_rxy, n_seg=8,
        flat_caps=False, flat_all=False,
    )

    # 3. FIERCE V-ANGLED BASALT EYEBROWS + BLAZING MOLTEN EYES
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        # Heavy angular scowling volcanic rock brow ridge
        brow_pts = [
            Vector((side * 0.015, -0.235, 0.435)),  # Inner V-furrow crease
            Vector((side * 0.105, -0.220, 0.485)),  # Mid brow peak
            Vector((side * 0.195, -0.175, 0.465)),  # Outer temple corner
        ]
        brow_rxy = [(0.036, 0.032), (0.044, 0.038), (0.036, 0.032)]
        build_ptf_tube(
            mb, f"brow_{tag}", "basalt_brow",
            brow_pts, brow_rxy, n_seg=6,
            flat_caps=True, flat_all=True,
        )

        # Glowing incandescent yellow-orange molten eye peeking fiercely beneath brow!
        eye_c = Vector((side * 0.095, -0.225, 0.425))
        build_ovoid(
            mb, f"eye_{tag}", "magma_eye",
            center=eye_c,
            radii=(0.056, 0.044, 0.038),
            rot_euler=(math.radians(-8.0), math.radians(-side * 16.0), math.radians(-side * 18.0)),
            n_seg=8, n_rings=3,
            flat_caps=False, flat_all=False,
        )

    # 4. THREE STEPPED VOLCANIC DORSAL SPINE SPIKES (Running from skull crown down the back!)
    spine_specs = [
        # name, base_pt, mid_pt, tip_pt, r_base
        ("spine_0", Vector((0.0, -0.05, 0.47)), Vector((0.0, -0.03, 0.59)), Vector((0.0,  0.00, 0.675)), (0.068, 0.095)),
        ("spine_1", Vector((0.0,  0.08, 0.44)), Vector((0.0,  0.11, 0.54)), Vector((0.0,  0.15, 0.610)), (0.058, 0.082)),
        ("spine_2", Vector((0.0,  0.18, 0.37)), Vector((0.0,  0.22, 0.46)), Vector((0.0,  0.26, 0.525)), (0.050, 0.070)),
    ]
    for sname, p0, p1, p2, (rx, ry) in spine_specs:
        build_ptf_tube(
            mb, sname, "dorsal_spike",
            [p0, p1, p2],
            [(rx, ry), (rx * 0.65, ry * 0.68), (0.012, 0.016)],
            n_seg=6, up_hint=Vector((1.0, 0.0, 0.0)),
            flat_caps=True, flat_all=True,
        )

    # 5. TEN RAZOR-SHARP GLOWING IVORY-TO-EMBER FANGS (5 Upper + 5 Lower!)
    # Upper fangs jutting sharply downward from upper_jaw arch
    upper_fang_specs = [
        # idx, x, y, z_root, length, rad, tilt_x
        (0, -0.140, -0.215, 0.355, 0.092, 0.025, -0.012),  # Left canine (big!)
        (1, -0.072, -0.260, 0.362, 0.082, 0.022, -0.006),
        (2,  0.000, -0.278, 0.365, 0.076, 0.022,  0.000),  # Center fang
        (3,  0.072, -0.260, 0.362, 0.082, 0.022,  0.006),
        (4,  0.140, -0.215, 0.355, 0.092, 0.025,  0.012),  # Right canine (big!)
    ]
    for idx, fx, fy, fz, flen, frad, tx in upper_fang_specs:
        p0 = Vector((fx, fy, fz + 0.015))
        p1 = Vector((fx + tx * 0.5, fy - 0.008, fz - flen * 0.45))
        p2 = Vector((fx + tx, fy - 0.005, fz - flen))
        build_ptf_tube(
            mb, f"tooth_u{idx}", "lava_fang",
            [p0, p1, p2],
            [(frad, frad), (frad * 0.58, frad * 0.58), (0.004, 0.004)],
            n_seg=4, flat_caps=True, flat_all=True,
        )

    # Lower fangs jutting sharply upward from lower_jaw arch
    lower_fang_specs = [
        (0, -0.138, -0.195, 0.155, 0.096, 0.026, -0.014),  # Left lower canine (big!)
        (1, -0.072, -0.238, 0.138, 0.080, 0.022, -0.006),
        (2,  0.000, -0.256, 0.132, 0.086, 0.023,  0.000),  # Center lower fang (hero!)
        (3,  0.072, -0.238, 0.138, 0.080, 0.022,  0.006),
        (4,  0.138, -0.195, 0.155, 0.096, 0.026,  0.014),  # Right lower canine (big!)
    ]
    for idx, fx, fy, fz, flen, frad, tx in lower_fang_specs:
        p0 = Vector((fx, fy, fz - 0.015))
        p1 = Vector((fx + tx * 0.5, fy - 0.010, fz + flen * 0.48))
        p2 = Vector((fx + tx, fy - 0.006, fz + flen))
        build_ptf_tube(
            mb, f"tooth_l{idx}", "lava_fang",
            [p0, p1, p2],
            [(frad, frad), (frad * 0.58, frad * 0.58), (0.004, 0.004)],
            n_seg=4, flat_caps=True, flat_all=True,
        )

    # 6. TWO WIDE MUSCULAR VOLCANIC FOREARMS + 6 GIANT FIERY CLAWS (3 per paw!)
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        # Muscular basalt arm sweeping wide from shoulder out & forward into heavy paw!
        arm_pts = [
            Vector((side * 0.165,  0.010, 0.345)),  # 0: deep inside shoulder
            Vector((side * 0.275, -0.015, 0.355)),  # 1: angular magma shoulder cap
            Vector((side * 0.355, -0.045, 0.285)),  # 2: upper arm
            Vector((side * 0.395, -0.095, 0.215)),  # 3: elbow / forearm
            Vector((side * 0.425, -0.155, 0.160)),  # 4: heavy wrist
            Vector((side * 0.440, -0.195, 0.135)),  # 5: broad paw knuckle block
        ]
        arm_rxy = [
            (0.085, 0.085),
            (0.092, 0.088),
            (0.072, 0.068),
            (0.076, 0.072),
            (0.084, 0.068),
            (0.088, 0.062),
        ]
        build_ptf_tube(
            mb, f"arm_{tag}", "lava_arm",
            arm_pts, arm_rxy, n_seg=8,
            flat_caps=True, flat_all=True,
        )

        # 3 oversized curving glowing lava-tipped claws fanning cleanly out from each front paw!
        paw_base = Vector((side * 0.432, -0.175, 0.138))
        claw_offsets = [
            # (c_idx, dx_out, dy_fwd, dz_tip, rad_scale)
            (0, side * 0.085, -0.045, -0.098, 0.92),  # Outer claw (defines wide X=+/-0.50 span!)
            (1, side * 0.032, -0.095, -0.118, 1.08),  # Center hero claw (longest!)
            (2, -side * 0.025, -0.088, -0.092, 0.92), # Inner claw
        ]
        for c_idx, dx, dy, dz, rsc in claw_offsets:
            p0 = paw_base + Vector((dx * 0.22, dy * 0.18, 0.005))
            p1 = paw_base + Vector((dx * 0.58, dy * 0.62, dz * 0.30))
            p2 = paw_base + Vector((dx * 0.85, dy * 0.90, dz * 0.68))
            p3 = paw_base + Vector((dx * 1.00, dy * 1.00, dz * 1.00))
            build_ptf_tube(
                mb, f"claw_{tag}{c_idx}", "lava_claw",
                [p0, p1, p2, p3],
                [(0.036 * rsc, 0.032 * rsc), (0.032 * rsc, 0.028 * rsc), (0.019 * rsc, 0.017 * rsc), (0.005, 0.005)],
                n_seg=5, flat_caps=True, flat_all=True,
            )

    # 7. TWO STURDY GROUNDED VOLCANIC HIND LEGS (Strictly flat-soled on Z = 0.000!)
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        z_levels = [0.000, 0.048, 0.125, 0.225]
        centers_xy = [
            (side * 0.145, 0.105),  # Grounded flared volcanic hind paw
            (side * 0.142, 0.115),  # Ankle
            (side * 0.135, 0.125),  # Lower thigh
            (side * 0.125, 0.120),  # Hip anchored solidly inside body
        ]
        rxy_h = [
            (0.074, 0.088),
            (0.068, 0.076),
            (0.062, 0.066),
            (0.076, 0.078),
        ]
        h_rings = []
        n_seg_h = 8
        for zi, (z, (cx, cy), (rx, ry)) in enumerate(zip(z_levels, centers_xy, rxy_h)):
            ring = []
            for s in range(n_seg_h):
                ang = 2.0 * math.pi * s / n_seg_h
                ring.append(Vector((cx + rx * math.cos(ang), cy + ry * math.sin(ang), z)))
            h_rings.append(ring)
        mb.add_lofted_tube(
            f"hind_{tag}", "lava_hind",
            h_rings, flat_caps=True, flat_all=True, cap_uv_band=0.08,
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
# Procedural 4x1024x1024 Volcanic Magma PBR Texture Baker (6px Gutter Dilation)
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


def lava_cracks_field(U: np.ndarray, V: np.ndarray, fu: float, fv: float, seed: int):
    """Return (crack_core, crack_glow) glowing volcanic magma fissure network!"""
    w1 = fbm_2d(U, V, fu * 0.7, fv * 0.7, 3, seed + 5)
    f1 = np.abs(fbm_2d(U + 0.14 * w1, V + 0.14 * w1, fu, fv, 3, seed) - 0.50)
    f2 = np.abs(fbm_2d(U + 0.37, V + 0.21, fu * 1.6, fv * 1.6, 2, seed + 19) - 0.50)
    core = np.clip((1.0 - smoothstep(0.010, 0.042, f1)) + 0.65 * (1.0 - smoothstep(0.008, 0.032, f2)), 0.0, 1.0)
    glow = np.clip((1.0 - smoothstep(0.025, 0.095, f1)) + 0.55 * (1.0 - smoothstep(0.020, 0.075, f2)), 0.0, 1.0)
    return core, glow


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 volcanic basalt & incandescent magma PBR maps matching `smoulderjaw.jpg`:
    - Charred dark obsidian/basalt rock plates with recessed glowing magma fissures
    - Fiery orange-yellow glowing jaw rims & hot furnace-red throat/tongue
    - Blazing yellow-orange molten eyes
    - Fiery lava-rooted, razor-sharp cream-ivory glowing fangs & giant front claws
    - Glowing volcanic dorsal spine crests
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.14, 0.10, 0.12), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.80, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    BASALT_DARK  = np.array([0.11, 0.08, 0.10], dtype=np.float32)
    BASALT_MID   = np.array([0.23, 0.16, 0.18], dtype=np.float32)
    BASALT_EDGE  = np.array([0.36, 0.24, 0.22], dtype=np.float32)
    LAVA_RED     = np.array([0.85, 0.12, 0.02], dtype=np.float32)
    LAVA_ORANGE  = np.array([1.00, 0.44, 0.03], dtype=np.float32)
    LAVA_YELLOW  = np.array([1.00, 0.88, 0.16], dtype=np.float32)
    FURNACE_DARK = np.array([0.26, 0.03, 0.02], dtype=np.float32)
    IVORY_TIP    = np.array([0.98, 0.90, 0.72], dtype=np.float32)
    IVORY_WARM   = np.array([0.96, 0.64, 0.24], dtype=np.float32)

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

        seed = 300 + idx * 43
        rock_n = fbm_2d(U, V, 14.0, 14.0, 3, seed)
        pore_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 13)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.78, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role in ("lava_basalt", "lava_arm", "lava_hind", "basalt_brow"):
            # Porous dark volcanic basalt crust split by incandescent glowing magma cracks!
            fu = 7.0 if role == "lava_basalt" else 5.5
            fv = 7.0 if role == "lava_basalt" else 5.5
            core, glow = lava_cracks_field(U, V, fu, fv, seed + 29)

            # Extra molten shoulder band on arms (V ~ 0.25..0.38) & glowing knuckle/toe collars!
            extra_lava = np.zeros_like(U)
            if role == "lava_arm":
                sh_band = np.exp(-((V - 0.28) / 0.075) ** 2) * (0.65 + 0.35 * rock_n)
                wrist_band = np.exp(-((V - 0.82) / 0.065) ** 2) * (0.55 + 0.45 * rock_n)
                extra_lava = np.clip(np.maximum(sh_band, wrist_band), 0.0, 1.0)
            elif role == "lava_hind":
                toe_band = (1.0 - smoothstep(0.14, 0.30, V)) * (0.65 + 0.35 * rock_n)
                extra_lava = np.clip(toe_band, 0.0, 1.0)
            elif role == "lava_basalt":
                # Fiery heat near front snout rim (high V > 0.80)
                extra_lava = smoothstep(0.76, 0.94, V) * (0.55 + 0.45 * rock_n)

            glow = np.clip(np.maximum(glow, extra_lava * 0.92), 0.0, 1.0)
            core = np.clip(np.maximum(core, extra_lava * 0.65), 0.0, 1.0)

            rock_c = BASALT_DARK * (1.0 - rock_n[..., None]) + BASALT_MID * rock_n[..., None]
            rock_c += BASALT_EDGE * (smoothstep(0.62, 0.95, pore_n)[..., None] * 0.28)
            lava_c = LAVA_RED * (1.0 - glow[..., None]) + LAVA_ORANGE * glow[..., None]
            lava_c = lava_c * (1.0 - core[..., None]) + LAVA_YELLOW * core[..., None]

            tile_col = rock_c * (1.0 - glow[..., None]) + lava_c * glow[..., None]
            tile_em = lava_c * (glow * 0.55 + core * 0.45)[..., None]
            tile_ao = np.clip(0.62 + 0.38 * rock_n + 0.25 * glow, 0.38, 1.0)
            tile_rough = np.clip(0.84 - 0.14 * rock_n - 0.42 * glow, 0.30, 0.94)
            tile_h = np.clip(0.55 + 0.22 * rock_n + 0.14 * pore_n - 0.38 * core, 0.0, 1.0)

        elif role == "lava_jaw":
            # Fiery blazing orange-yellow volcanic jaw lip & chin rims over dark basalt cheeks!
            core, glow = lava_cracks_field(U, V, 6.0, 5.0, seed + 31)
            lip_heat = smoothstep(0.42, 0.88, V)
            heat = np.clip(np.maximum(glow * 0.85, lip_heat * (0.78 + 0.22 * rock_n)), 0.0, 1.0)
            hot_core = np.clip(np.maximum(core * 0.85, smoothstep(0.68, 0.95, V) * 0.65), 0.0, 1.0)

            rock_c = BASALT_DARK * (1.0 - rock_n[..., None]) + BASALT_MID * rock_n[..., None]
            lava_c = LAVA_RED * (1.0 - heat[..., None]) + LAVA_ORANGE * heat[..., None]
            lava_c = lava_c * (1.0 - hot_core[..., None]) + LAVA_YELLOW * hot_core[..., None]

            tile_col = rock_c * (1.0 - heat[..., None]) + lava_c * heat[..., None]
            tile_em = lava_c * (heat * 0.48 + hot_core * 0.42)[..., None]
            tile_ao = np.clip(0.58 + 0.42 * heat, 0.36, 1.0)
            tile_rough = np.clip(0.76 - 0.32 * heat, 0.32, 0.88)
            tile_h = np.clip(0.50 + 0.20 * rock_n - 0.25 * core, 0.0, 1.0)

        elif role == "furnace_maw":
            # Deep dark-crimson furnace throat glowing dimly in the depths!
            depth_g = smoothstep(0.15, 0.85, V) * (0.55 + 0.45 * rock_n)
            tile_col = FURNACE_DARK * (1.0 - depth_g[..., None] * 0.6) + LAVA_RED * (depth_g[..., None] * 0.6)
            tile_em = LAVA_RED * (depth_g * 0.30)[..., None]
            tile_ao = np.clip(0.32 + 0.35 * depth_g, 0.25, 0.80)
            tile_rough = np.full((h_px, w_px), 0.65, dtype=np.float32)
            tile_h = np.clip(0.45 + 0.18 * rock_n, 0.0, 1.0)

        elif role == "lava_tongue":
            # Hot glowing molten crimson-orange tongue inside the roaring maw!
            t = np.clip(0.28 + 0.50 * V + 0.24 * (rock_n - 0.5), 0.0, 1.0)
            tile_col = LAVA_RED * (1.0 - t[..., None]) + LAVA_ORANGE * t[..., None]
            tile_em = tile_col * (0.35 + 0.35 * t[..., None])
            tile_ao = np.clip(0.52 + 0.48 * V, 0.36, 1.0)
            tile_rough = np.clip(0.40 + 0.14 * (1.0 - rock_n), 0.26, 0.60)
            tile_h = np.clip(0.52 + 0.20 * rock_n, 0.0, 1.0)

        elif role == "magma_eye":
            # Fierce glowing yellow-white hot core -> fiery orange-red molten eye rim!
            rad = np.sqrt(((U - 0.5) * 1.45) ** 2 + ((V - 0.5) * 1.55) ** 2)
            core_m = 1.0 - smoothstep(0.08, 0.44, rad)
            mid_m = 1.0 - smoothstep(0.32, 0.74, rad)
            tile_col = LAVA_RED * (1.0 - mid_m[..., None]) + LAVA_ORANGE * mid_m[..., None]
            tile_col = tile_col * (1.0 - core_m[..., None]) + LAVA_YELLOW * core_m[..., None]
            tile_em = tile_col * (0.45 + 0.55 * mid_m[..., None])
            tile_rough = np.full((h_px, w_px), 0.16, dtype=np.float32)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_h = np.clip(0.50 + 0.24 * core_m, 0.0, 1.0)

        elif role == "dorsal_spike":
            # Glowing lava dorsal spine fins: dark obsidian ridges with blazing orange-yellow crest & tip!
            core, glow = lava_cracks_field(U, V, 5.0, 5.0, seed + 53)
            tip_heat = smoothstep(0.26, 0.86, V)
            h_f = np.clip(np.maximum(tip_heat * (0.76 + 0.24 * rock_n), glow * 0.85), 0.0, 1.0)
            hot = np.clip(smoothstep(0.55, 0.94, V) * 0.72 + core * 0.35, 0.0, 1.0)
            rock_c = BASALT_DARK * (1.0 - rock_n[..., None]) + BASALT_MID * rock_n[..., None]
            lava_c = LAVA_RED * (1.0 - h_f[..., None]) + LAVA_ORANGE * h_f[..., None]
            lava_c = lava_c * (1.0 - hot[..., None]) + LAVA_YELLOW * hot[..., None]
            tile_col = rock_c * (1.0 - h_f[..., None]) + lava_c * h_f[..., None]
            tile_em = lava_c * (h_f * 0.48 + hot * 0.38)[..., None]
            tile_ao = np.clip(0.52 + 0.48 * V, 0.35, 1.0)
            tile_rough = np.clip(0.78 - 0.34 * h_f, 0.32, 0.88)
            tile_h = np.clip(0.45 + 0.30 * rock_n, 0.0, 1.0)

        elif role in ("lava_fang", "lava_claw"):
            # Iconic Smoulderjaw gradient matching smoulderjaw.jpg:
            # Dark basalt knuckle / fiery red-orange lava collar at root -> blazing warm orange -> bright cream-ivory razor tip!
            if role == "lava_claw":
                v_red = smoothstep(0.10, 0.34, V)
                v_org = smoothstep(0.28, 0.56, V)
                v_tip = smoothstep(0.50, 0.84, V)
                col_c = BASALT_MID * (1.0 - v_red[..., None]) + LAVA_RED * v_red[..., None]
                col_c = col_c * (1.0 - v_org[..., None]) + IVORY_WARM * v_org[..., None]
                col_c = col_c * (1.0 - v_tip[..., None]) + IVORY_TIP * v_tip[..., None]
                em_m = smoothstep(0.18, 0.85, V) * 0.34
            else:
                v_org = smoothstep(0.08, 0.36, V)
                v_tip = smoothstep(0.30, 0.74, V)
                col_c = LAVA_ORANGE * (1.0 - v_org[..., None]) + IVORY_WARM * v_org[..., None]
                col_c = col_c * (1.0 - v_tip[..., None]) + IVORY_TIP * v_tip[..., None]
                em_m = smoothstep(0.10, 0.85, V) * 0.28

            tile_col = col_c * (0.90 + 0.16 * rock_n[..., None])
            tile_em = tile_col * em_m[..., None]
            tile_ao = np.clip(0.58 + 0.42 * V, 0.40, 1.0)
            tile_rough = np.clip(0.56 - 0.24 * V, 0.24, 0.68)
            tile_h = np.clip(0.45 + 0.24 * rock_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Smoulderjaw")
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
    bsdf.inputs["Emission Strength"].default_value = 1.45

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

    world = bpy.data.worlds.new("Smoulderjaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.70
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


def setup_studio_lights(target=(0.0, 0.0, 0.34)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.96, 0.90))


def make_camera(loc, target, lens=48.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="smoulderjaw_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.34))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (matches smoulderjaw.jpg fierce lunging 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.75, -1.62, 0.72), (0.00, 0.00, 0.32), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -1.82, 0.44), (0.00, 0.00, 0.32), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.25,  1.25, 0.66), (0.00, 0.00, 0.32), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original smoulderjaw in station.glb"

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
    orig_obj.name = "smoulderjaw_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.78),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.40), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.90))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.90), vfov_deg=75.0)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(38, 16, 12), outline=(255, 128, 22))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (smoulderjaw.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 14, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(46, 18, 14))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(255, 118, 20), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(250, 244, 236), font=f_title)
    draw.text((16, 42), sub, fill=(244, 186, 134), font=f_sub)

    row_specs = [
        ("COLOR", (186, 56, 18), 0),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 24, 22))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(240, 234, 230), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(78, 46, 38))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_smoulderjaw_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 volcanic basalt/magma PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Smoulderjaw OPAQUE PBR & exporting GLB...")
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
    print(f"      check-vendor-mesh.mjs exit = {cvm_proc.returncode} -> {cvm_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    tri_count = pf_json["triangles"]
    red_pct = round((1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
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
        "material_names": ["M_Smoulderjaw"],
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
            "original_dims_blender_xyz": [1.0, 0.5933, 0.6635],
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
