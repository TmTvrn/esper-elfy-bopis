#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Smogtusk (`smogtusk`)
Gallery Source #227 · Home: `forge` (`scenery/station.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,740 tris vs 1,493 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 25 watertight manifold outward-wound shells -> 1 connected contact assembly
- Faceted cast-iron & oxidized brick-rust forge brute in dynamic charging stride:
  * Broad hunched V-tapered iron torso + armored dorsal carapace (no separate head!)
  * Twin hollow-rimmed shoulder smokestacks with recessed blazing orange-amber flues
  * Protruding arched beveled chest furnace hood housing 7 vertical dark forged-iron
    grate bars in front of a recessed incandescent molten orange-gold firebox
  * Massive faceted pauldron shoulders + contralateral charging arms ending in heavy
    hooked C-pincer claw gauntlets (left arm swung forward, right arm pulled back)
  * Powerful striding armored legs (right leg planted forward flat on Z=0.000, left leg
    pushing off behind) terminating in iconic split/cloven 2-toed forged-iron hooves!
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/smogtusk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/smogtusk.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "smogtusk"
DISPLAY_NAME = "Smogtusk"
GALLERY_NUM = 227
CATEGORY = "Forge"
ORIGINAL_RAW_TRIS = 1493
ORIGINAL_DIMS_BLENDER = [0.9767, 0.7141, 1.0]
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
# UV Atlas Layout & Strict 6px Gutter Verification (25 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {
        # Row 1 (v: 0.720..0.988): hero forge torso, armored back carapace, twin hollow smokestacks
        "torso":        (0.012, 0.720, 0.340, 0.988),
        "back_plate":   (0.358, 0.720, 0.556, 0.988),
        "stack_l":      (0.574, 0.720, 0.772, 0.988),
        "stack_r":      (0.790, 0.720, 0.988, 0.988),
        # Row 2 (v: 0.468..0.702): charging arms & striding legs
        "arm_l":        (0.012, 0.468, 0.242, 0.702),
        "arm_r":        (0.260, 0.468, 0.490, 0.702),
        "leg_r":        (0.508, 0.468, 0.738, 0.702),
        "leg_l":        (0.756, 0.468, 0.988, 0.702),
        # Row 3 (v: 0.266..0.450): furnace visor hood, ribbed hood brow, blazing fire core
        "furnace_hood": (0.012, 0.266, 0.388, 0.450),
        "furnace_brow": (0.406, 0.266, 0.680, 0.450),
        "furnace_core": (0.698, 0.266, 0.988, 0.450),
    }

    # Row 4 (v: 0.136..0.248): 8 shells — 4 hooked claw/thumb parts + 4 cloven hoof toes
    row4_names = [
        "claw_l", "thumb_l", "claw_r", "thumb_r",
        "hoof_r0", "hoof_r1", "hoof_l0", "hoof_l1",
    ]
    u_start, u_end, gap4 = 0.012, 0.988, 0.016
    w4 = (u_end - u_start - (len(row4_names) - 1) * gap4) / len(row4_names)
    for i, nm in enumerate(row4_names):
        u0 = u_start + i * (w4 + gap4)
        layout[nm] = (round(u0, 5), 0.136, round(u0 + w4, 5), 0.248)

    # Row 5 (v: 0.012..0.118): 7 vertical dark forged-iron furnace grate bars
    row5_names = [f"grate_bar_{i}" for i in range(7)]
    gap5 = 0.018
    w5 = (u_end - u_start - (len(row5_names) - 1) * gap5) / len(row5_names)
    for i, nm in enumerate(row5_names):
        u0 = u_start + i * (w5 + gap5)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w5, 5), 0.118)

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
        """Watertight closed torus-topology loop of cross-section rings (zero caps, 100% manifold!)."""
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
# Sculpt Primitives: PTF Swept Tube, Hollow Smokestack, Arched Furnace Hood, Ovoid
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
    """Parallel-transport frame swept tube with optional chiseled superellipse cross-section."""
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


def build_hollow_smokestack(
    mb: MeshBuilder,
    name: str,
    role: str,
    base_pt: Vector,
    axis_dir: Vector,
    height: float,
    r_base: float,
    r_top_out: float,
    r_top_in: float,
    well_depth: float,
    n_seg: int = 10,
):
    """
    Watertight hollow-topped forge smokestack:
      - Outer wall rises from base_pt (anchored inside shoulder) tapering to top rim
      - Crisp beveled iron rim turns inward into a deep recessed glowing flue well
      - Closed glowing hearth floor inside well + closed base inside shoulder
    UV V parameter is explicitly scheduled so:
      V in [0.00..0.52]: outer oxidized iron & soot wall
      V in [0.52..0.60]: beveled dark iron rim lip
      V in [0.60..1.00]: recessed blazing orange-amber inner flue & hearth floor!
    """
    ax = axis_dir.normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(ax.y) < 0.9 else Vector((1.0, 0.0, 0.0))
    rx_v = ref.cross(ax).normalized()
    ry_v = ax.cross(rx_v).normalized()

    # (h_along_axis, radius, uv_v_norm)
    profile = [
        (0.00 * height,              r_base,                   0.00),  # 0: base inside shoulder
        (0.30 * height,              r_base * 0.85,            0.18),  # 1: lower flared stack
        (0.66 * height,              r_top_out * 1.02,         0.36),  # 2: upper soot neck
        (0.95 * height,              r_top_out * 1.04,         0.50),  # 3: crisp upper rim collar
        (1.00 * height,              r_top_out,                0.56),  # 4: outer dark iron lip
        (1.00 * height,              r_top_in,                 0.64),  # 5: inner dark iron lip edge
        (height - well_depth * 0.44, r_top_in * 0.90,          0.82),  # 6: inner glowing flue mid
        (height - well_depth,        r_top_in * 0.78,          1.00),  # 7: inner glowing flue floor
    ]

    rings = []
    rings_v = []
    for h_val, rad, rv in profile:
        c = base_pt + ax * h_val
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg + math.pi / n_seg
            ring.append(c + rx_v * (rad * math.cos(ang)) + ry_v * (rad * math.sin(ang)))
        rings.append(ring)
        rings_v.append(rv)

    mb.add_lofted_tube(
        name, role, rings, rings_v=rings_v,
        flat_caps=True, flat_all=True, cap_uv_band=0.05,
    )


def build_arched_furnace_hood(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    rot_z_rad: float,
    half_w: float,
    arch_h_top: float,
    sill_drop: float,
    n_arch: int = 14,
):
    """
    Watertight torus-topology arched furnace hood bezel framing the glowing grate opening!
    Cross-section profile wraps around the D-shaped/oven-arch opening:
      - Crisp beveled dark-iron front rim lip protruding toward -Y
      - Outer sloped forged-iron casing anchoring solidly back into the torso
      - Deep recessed dark inner jamb framing the 7 vertical grate bars & glowing fire core!
    """
    rot_m = Matrix.Rotation(rot_z_rad, 3, "Z")

    arch_pts = []
    arch_out = []
    for i in range(n_arch):
        theta = 2.0 * math.pi * i / n_arch
        ct, st = math.cos(theta), math.sin(theta)
        x = half_w * ct
        if st >= 0.0:
            z = arch_h_top * (st ** 0.82)
        else:
            z = -sill_drop * ((-st) ** 0.72)
        arch_pts.append((x, z))

    for i in range(n_arch):
        px, pz = arch_pts[(i - 1) % n_arch]
        nx, nz = arch_pts[(i + 1) % n_arch]
        tx, tz = nx - px, nz - pz
        ox, oz = tz, -tx
        ol = math.hypot(ox, oz) + 1e-8
        arch_out.append((ox / ol, oz / ol))

    # Slimmer, sharper forged-iron bezel cross-section so the glowing barred grate reads HUGE!
    section = [
        ( 0.000, -0.054),  # 0: inner front bevel edge
        ( 0.017, -0.064),  # 1: sharp front rim crest
        ( 0.044, -0.042),  # 2: outer front bevel
        ( 0.058,  0.036),  # 3: outer rear casing (embeds inside torso!)
        ( 0.012,  0.044),  # 4: inner rear casing (embeds behind firebox!)
        (-0.004, -0.014),  # 5: inner dark recessed jamb wall
    ]

    rings = []
    for i in range(n_arch):
        ax_x, ax_z = arch_pts[i]
        ox, oz = arch_out[i]
        ring = []
        for r_out, dy in section:
            top_boost = 1.15 if ax_z > 0.0 else 0.92
            lx = ax_x + ox * r_out * top_boost
            lz = ax_z + oz * r_out * top_boost
            bow_y = -0.022 * (1.0 - (ax_x / (half_w + 1e-6)) ** 2)
            ly = dy + bow_y
            p = center + (rot_m @ Vector((lx, ly, lz)))
            ring.append(p)
        rings.append(ring)

    mb.add_closed_loop_tube(name, role, rings, flat_all=True)


def build_ovoid(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 10,
    n_rings: int = 4,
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
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06)


# ---------------------------------------------------------------------------
# Sculpt Smogtusk Geometry (Canonical -Y facing, charging forge brute!)
# ---------------------------------------------------------------------------
def build_smogtusk_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # Subtle natural stride twist (torso rotated +6 deg around Z toward charging stride)
    TWIST = math.radians(6.0)
    R_TW = Matrix.Rotation(TWIST, 3, "Z")

    def tw(x, y, z):
        p = R_TW @ Vector((x, y, 0.0))
        return Vector((p.x, p.y, z))

    # 1. MASSIVE FACETED V-TAPERED CAST-IRON TORSO (`torso`)
    torso_specs = [
        (tw(0.00,  0.055, 0.315), 0.125, 0.105, 2.6),  # 0: armored pelvis base
        (tw(0.00,  0.042, 0.395), 0.162, 0.132, 2.7),  # 1: hip block
        (tw(0.00,  0.022, 0.485), 0.205, 0.160, 2.8),  # 2: lower rib / waist flare
        (tw(0.00, -0.018, 0.590), 0.268, 0.200, 3.0),  # 3: massive lower chest
        (tw(0.00, -0.045, 0.695), 0.305, 0.208, 3.1),  # 4: broad angular forged shoulders
        (tw(0.00, -0.028, 0.785), 0.268, 0.168, 3.0),  # 5: upper trap yoke
        (tw(0.00,  0.008, 0.822), 0.192, 0.118, 2.6),  # 6: saddle top between smokestacks
    ]
    n_seg_t = 12
    torso_rings = []
    for c, rx, ry, sp in torso_specs:
        ring = []
        for s in range(n_seg_t):
            ang = 2.0 * math.pi * s / n_seg_t + math.pi / n_seg_t
            ca, sa = math.cos(ang), math.sin(ang)
            ex = 2.0 / sp
            cx = math.copysign(abs(ca) ** ex, ca)
            cy = math.copysign(abs(sa) ** ex, sa)
            bulge_y = 1.08 if sa < 0 else 0.96
            dip_z = -0.032 * (1.0 - abs(ca)) if c.z > 0.795 else 0.0
            p_local = Vector((rx * cx, ry * cy * bulge_y, dip_z))
            ring.append(c + (R_TW @ p_local))
        torso_rings.append(ring)
    mb.add_lofted_tube("torso", "forge_iron", torso_rings, flat_caps=True, flat_all=True, cap_uv_band=0.06)

    # 2. ARMORED DORSAL BOILER CARAPACE (`back_plate`)
    back_centers = [
        tw(0.0, 0.115, 0.435),
        tw(0.0, 0.148, 0.540),
        tw(0.0, 0.152, 0.655),
        tw(0.0, 0.118, 0.750),
        tw(0.0, 0.068, 0.805),
    ]
    back_rxy = [
        (0.118, 0.060),
        (0.180, 0.084),
        (0.212, 0.090),
        (0.180, 0.074),
        (0.118, 0.046),
    ]
    build_ptf_tube(
        mb, "back_plate", "forge_iron",
        back_centers, back_rxy, n_seg=10,
        up_hint=Vector((0.0, 1.0, 0.0)),
        flat_caps=True, flat_all=True, squircle_p=2.7, phase=math.pi / 10.0,
    )

    # 3. TWIN CHUNKY HOLLOW-RIMMED SHOULDER SMOKESTACKS (`stack_r`, `stack_l`)
    # Bold tapered octagonal/decagonal flue pipes rising to Z = 1.000 (exact tallest dimension!)
    build_hollow_smokestack(
        mb, "stack_r", "smokestack",
        base_pt=tw(-0.198, -0.010, 0.708),
        axis_dir=(R_TW @ Vector((-0.15, -0.06, 1.0))).normalized(),
        height=0.345,
        r_base=0.126,
        r_top_out=0.096,
        r_top_in=0.076,
        well_depth=0.135,
        n_seg=10,
    )
    build_hollow_smokestack(
        mb, "stack_l", "smokestack",
        base_pt=tw(+0.198, -0.010, 0.702),
        axis_dir=(R_TW @ Vector((+0.16, -0.05, 1.0))).normalized(),
        height=0.338,
        r_base=0.124,
        r_top_out=0.094,
        r_top_in=0.074,
        well_depth=0.135,
        n_seg=10,
    )

    # 4. HERO WIDE ARCHED CHEST FURNACE HOOD, RIBBED BROW, BLAZING FIRE CORE & 7 BOLDER GRATE BARS
    furnace_center = tw(0.00, -0.210, 0.602)
    build_arched_furnace_hood(
        mb, "furnace_hood", "furnace_hood",
        center=furnace_center,
        rot_z_rad=TWIST,
        half_w=0.162,
        arch_h_top=0.100,
        sill_drop=0.054,
        n_arch=14,
    )

    # Ribbed cast-iron dome brow sloping back from top of furnace arch into upper chest ridge
    brow_centers = [
        tw(0.00, -0.236, 0.698),
        tw(0.00, -0.188, 0.752),
        tw(0.00, -0.112, 0.790),
        tw(0.00, -0.025, 0.808),
    ]
    brow_rxy = [
        (0.158, 0.038),
        (0.162, 0.050),
        (0.138, 0.044),
        (0.092, 0.028),
    ]
    build_ptf_tube(
        mb, "furnace_brow", "furnace_brow",
        brow_centers, brow_rxy, n_seg=8,
        up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True, squircle_p=2.6, phase=math.pi / 8.0,
    )

    # Recessed Blazing Molten Orange-Amber Furnace Fire Core inside chest behind the bars!
    build_ovoid(
        mb, "furnace_core", "furnace_fire",
        center=tw(0.00, -0.194, 0.610),
        radii=(0.160, 0.062, 0.098),
        rot_euler=(0.0, 0.0, TWIST),
        n_seg=10, n_rings=4,
        flat_caps=False, flat_all=False,
    )

    # Seven Bold Vertical Dark Forged-Iron Furnace Grate Bars cleanly spanning bottom sill to top arch!
    bar_xs = [-0.126, -0.084, -0.042, 0.000, +0.042, +0.084, +0.126]
    for b_idx, bx in enumerate(bar_xs):
        u_norm = abs(bx) / 0.162
        arch_curve = math.sqrt(max(0.08, 1.0 - u_norm * u_norm))
        z_bot = 0.602 - 0.064 * (arch_curve ** 0.72) - 0.015
        z_top = 0.602 + 0.106 * (arch_curve ** 0.82) + 0.016
        bow_y = -0.252 - 0.018 * (1.0 - u_norm * u_norm)
        p0 = tw(bx, bow_y, z_bot)
        p1 = tw(bx, bow_y, z_top)
        build_ptf_tube(
            mb, f"grate_bar_{b_idx}", "grate_bar",
            [p0, p1],
            [(0.0110, 0.0125), (0.0110, 0.0125)],
            n_seg=4, up_hint=Vector((0.0, 1.0, 0.0)),
            flat_caps=True, flat_all=True, phase=math.pi / 4.0,
        )

    # 5. MASSIVE FACETED PAULDRON ARMS & BEEFIER HOOKED C-PINCER CLAW GAUNTLETS
    # Character's LEFT arm (+X, viewer's RIGHT): SWUNG FORWARD & OUT in heavy foreground charge!
    arm_l_pts = [
        tw(+0.220, -0.025, 0.685),  # 0: anchored deep in shoulder torso
        tw(+0.322, -0.045, 0.685),  # 1: massive angular outer pauldron peak
        tw(+0.382, -0.092, 0.600),  # 2: thick faceted bicep
        tw(+0.408, -0.170, 0.512),  # 3: bent elbow joint
        tw(+0.392, -0.262, 0.442),  # 4: massive flared forearm gauntlet
        tw(+0.362, -0.322, 0.395),  # 5: chunky wrist/knuckle block
    ]
    arm_l_rxy = [
        (0.098, 0.098),
        (0.124, 0.118),
        (0.092, 0.088),
        (0.088, 0.086),
        (0.110, 0.102),
        (0.096, 0.088),
    ]
    build_ptf_tube(
        mb, "arm_l", "forge_limb",
        arm_l_pts, arm_l_rxy, n_seg=8,
        flat_caps=True, flat_all=True, squircle_p=2.8, phase=math.pi / 8.0,
    )

    # Left Hand: Heavy hooked outer claw-fingers block + opposing inner thumb claw -> bold C-grip!
    claw_l_pts = [
        tw(+0.375, -0.305, 0.402),
        tw(+0.382, -0.388, 0.352),
        tw(+0.340, -0.410, 0.285),
        tw(+0.275, -0.368, 0.268),
    ]
    build_ptf_tube(
        mb, "claw_l", "forge_claw",
        claw_l_pts,
        [(0.072, 0.064), (0.074, 0.058), (0.056, 0.046), (0.025, 0.021)],
        n_seg=6, flat_caps=True, flat_all=True, squircle_p=2.6,
    )
    thumb_l_pts = [
        tw(+0.325, -0.312, 0.392),
        tw(+0.262, -0.340, 0.372),
        tw(+0.222, -0.346, 0.335),
        tw(+0.218, -0.324, 0.300),
    ]
    build_ptf_tube(
        mb, "thumb_l", "forge_claw",
        thumb_l_pts,
        [(0.042, 0.038), (0.038, 0.034), (0.028, 0.024), (0.012, 0.012)],
        n_seg=5, flat_caps=True, flat_all=True,
    )

    # Character's RIGHT arm (-X, viewer's LEFT): PULLED BACK & OUT in powerful counter-swing!
    arm_r_pts = [
        tw(-0.220, -0.015, 0.685),  # 0: anchored deep in right shoulder torso
        tw(-0.332,  0.005, 0.690),  # 1: massive angular right pauldron
        tw(-0.422,  0.055, 0.618),  # 2: upper arm angled out/back
        tw(-0.448,  0.088, 0.528),  # 3: wide bent elbow
        tw(-0.420,  0.022, 0.445),  # 4: heavy flared forearm angled forward-inward
        tw(-0.378, -0.038, 0.392),  # 5: wrist/knuckle block
    ]
    arm_r_rxy = [
        (0.098, 0.098),
        (0.124, 0.118),
        (0.090, 0.086),
        (0.088, 0.086),
        (0.106, 0.098),
        (0.092, 0.084),
    ]
    build_ptf_tube(
        mb, "arm_r", "forge_limb",
        arm_r_pts, arm_r_rxy, n_seg=8,
        flat_caps=True, flat_all=True, squircle_p=2.8, phase=math.pi / 8.0,
    )

    # Right Hand: Matching heavy hooked outer claw block + opposing inner thumb claw!
    claw_r_pts = [
        tw(-0.388, -0.030, 0.398),
        tw(-0.400, -0.100, 0.348),
        tw(-0.365, -0.120, 0.288),
        tw(-0.308, -0.092, 0.272),
    ]
    build_ptf_tube(
        mb, "claw_r", "forge_claw",
        claw_r_pts,
        [(0.068, 0.060), (0.068, 0.054), (0.052, 0.042), (0.023, 0.019)],
        n_seg=6, flat_caps=True, flat_all=True, squircle_p=2.6,
    )
    thumb_r_pts = [
        tw(-0.342, -0.038, 0.392),
        tw(-0.295, -0.072, 0.375),
        tw(-0.262, -0.082, 0.340),
        tw(-0.260, -0.065, 0.308),
    ]
    build_ptf_tube(
        mb, "thumb_r", "forge_claw",
        thumb_r_pts,
        [(0.039, 0.036), (0.036, 0.032), (0.026, 0.022), (0.011, 0.011)],
        n_seg=5, flat_caps=True, flat_all=True,
    )

    # 6. POWERFUL STRIDING ARMORED LEGS + ICONIC CLOVEN 2-TOED FORGED-IRON HOOVES
    # Character's RIGHT leg (-X): STRIDING BOLDLY FORWARD (`-Y`), planted solidly flat on Z = 0.000!
    leg_r_pts = [
        tw(-0.098,  0.025, 0.400),  # 0: anchored solidly in pelvis
        tw(-0.130, -0.065, 0.335),  # 1: massive angled upper thigh
        tw(-0.136, -0.165, 0.258),  # 2: angular faceted knee cap
        tw(-0.120, -0.160, 0.165),  # 3: heavy lower shin
        tw(-0.110, -0.185, 0.090),  # 4: flared heavy iron ankle
        tw(-0.106, -0.195, 0.036),  # 5: hoof base collar (anchors both cloven toes!)
    ]
    leg_r_rxy = [
        (0.098, 0.102),
        (0.104, 0.112),
        (0.096, 0.104),
        (0.082, 0.086),
        (0.092, 0.096),
        (0.088, 0.090),
    ]
    build_ptf_tube(
        mb, "leg_r", "forge_limb",
        leg_r_pts, leg_r_rxy, n_seg=8,
        flat_caps=True, flat_all=True, squircle_p=2.8, phase=math.pi / 8.0,
    )

    def build_grounded_hoof_toe(name, cx, cy, z_bot, z_top, rx, ry_f, ry_b, tilt_y=0.0):
        """Crisp faceted wedge hoof toe with strictly flat bottom sole at z_bot!"""
        z_levels = [z_bot, z_bot + 0.035, z_top]
        scales = [(1.08, 1.10), (0.98, 0.96), (0.82, 0.78)]
        y_shifts = [0.0, 0.012, 0.030]
        rings = []
        n_seg_h = 6
        for z, (sx, sy), ys in zip(z_levels, scales, y_shifts):
            ring = []
            for s in range(n_seg_h):
                ang = 2.0 * math.pi * s / n_seg_h + math.pi / n_seg_h
                ca, sa = math.cos(ang), math.sin(ang)
                rad_y = ry_f if sa < 0 else ry_b
                lx = cx + rx * sx * ca
                ly = cy + ys + rad_y * sy * sa
                lz = z + (tilt_y * (ly - cy) if z > z_bot + 1e-4 else 0.0)
                ring.append(tw(lx, ly, lz))
            rings.append(ring)
        mb.add_lofted_tube(name, "forge_hoof", rings, flat_caps=True, flat_all=True, cap_uv_band=0.08)

    # Two distinct broad cloven front hoof toes with unmistakable center V-cleft!
    build_grounded_hoof_toe("hoof_r0", -0.156, -0.238, 0.000, 0.102, rx=0.042, ry_f=0.096, ry_b=0.072)
    build_grounded_hoof_toe("hoof_r1", -0.056, -0.238, 0.000, 0.102, rx=0.042, ry_f=0.096, ry_b=0.072)

    # Character's LEFT leg (+X): KICKED BACKWARD (`+Y`) pushing off dynamically in stride!
    leg_l_pts = [
        tw(+0.098,  0.052, 0.395),
        tw(+0.118,  0.120, 0.318),
        tw(+0.122,  0.172, 0.238),
        tw(+0.118,  0.245, 0.168),
        tw(+0.114,  0.300, 0.108),
        tw(+0.108,  0.315, 0.068),
    ]
    leg_l_rxy = [
        (0.095, 0.098),
        (0.098, 0.105),
        (0.088, 0.094),
        (0.078, 0.082),
        (0.086, 0.090),
        (0.080, 0.082),
    ]
    build_ptf_tube(
        mb, "leg_l", "forge_limb",
        leg_l_pts, leg_l_rxy, n_seg=8,
        flat_caps=True, flat_all=True, squircle_p=2.8, phase=math.pi / 8.0,
    )

    for h_idx, dx_toe in [(0, -0.044), (1, +0.044)]:
        p0 = tw(+0.108 + dx_toe, 0.305, 0.100)
        p1 = tw(+0.108 + dx_toe, 0.328, 0.050)
        p2 = tw(+0.108 + dx_toe, 0.290, 0.016)
        build_ptf_tube(
            mb, f"hoof_l{h_idx}", "forge_hoof",
            [p0, p1, p2],
            [(0.040, 0.052), (0.044, 0.062), (0.036, 0.050)],
            n_seg=6, up_hint=Vector((0.0, 1.0, 0.0)),
            flat_caps=True, flat_all=True, squircle_p=2.6,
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
# Procedural 4x1024x1024 Cast-Iron & Furnace PBR Texture Baker (6px Dilation)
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
    Paint 4x1024x1024 weathered forged cast-iron, brick-rust & glowing furnace PBR maps
    matching `smogtusk.jpg`:
    - Soot-black forged cast-iron mottled with oxidized brick-rust terracotta bands & streaks
    - Hollow smokestack chimneys transitioning from rusty-iron shoulder base -> charred soot
      collar -> beveled dark iron lip -> blazing incandescent orange-amber inner flue well
    - Ribbed cast-iron furnace brow & arched hood rim with faint warm furnace bounce-light
    - Matte charred-black iron vertical grate bars against a blazing molten golden-orange firebox
    - Soot-charred hooked C-claws & cloven forged-iron hooves with rust highlights on upper facets
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.09, 0.08, 0.08), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.72, 0.28), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Exact Smogtusk forge palette sampled from smogtusk.jpg:
    # Dark charred soot-iron charcoal + gritty weathered brick-rust + rich molten furnace orange!
    SOOT_BLACK  = np.array([0.055, 0.050, 0.052], dtype=np.float32)
    SOOT_DARK   = np.array([0.115, 0.102, 0.098], dtype=np.float32)
    IRON_MID    = np.array([0.215, 0.195, 0.188], dtype=np.float32)
    IRON_EDGE   = np.array([0.330, 0.295, 0.275], dtype=np.float32)
    RUST_DEEP   = np.array([0.310, 0.105, 0.068], dtype=np.float32)
    RUST_BRIGHT = np.array([0.540, 0.185, 0.105], dtype=np.float32)
    FIRE_RED    = np.array([0.780, 0.160, 0.015], dtype=np.float32)
    FIRE_ORANGE = np.array([1.000, 0.390, 0.025], dtype=np.float32)
    FIRE_AMBER  = np.array([1.000, 0.640, 0.095], dtype=np.float32)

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

        seed = 500 + idx * 53
        # Multi-scale gritty hammered cast-iron mottling + vertical soot streaks + fine forged grain
        mottle = fbm_2d(U, V, 7.5, 7.5, 3, seed)
        streak = fbm_2d(U, V, 22.0, 4.5, 3, seed + 17)
        grit = fbm_2d(U, V, 44.0, 44.0, 3, seed + 31)
        speck = value_noise_2d(U, V, 92.0, 92.0, seed + 47)

        # Reusable gritty iron & rust bases
        iron_base = SOOT_BLACK * (1.0 - mottle[..., None]) + SOOT_DARK * mottle[..., None]
        iron_base = iron_base * (0.78 + 0.42 * grit[..., None]) + IRON_MID * (smoothstep(0.54, 0.88, grit)[..., None] * 0.42)
        iron_base += IRON_EDGE * (smoothstep(0.76, 0.98, speck)[..., None] * 0.16)
        rust_base = RUST_DEEP * (1.0 - mottle[..., None]) + RUST_BRIGHT * mottle[..., None]
        rust_base = rust_base * (0.76 + 0.44 * grit[..., None])

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.70, dtype=np.float32)
        tile_metal = np.full((h_px, w_px), 0.34, dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "forge_iron":
            # Heavy dark charred cast-iron torso & back streaked with weathered brick-rust bands
            band = 0.5 + 0.5 * np.sin((V * 3.2 + 0.55 * mottle) * math.pi)
            soot_streaks = smoothstep(0.42, 0.76, streak)
            rust_w = np.clip((0.18 + 0.68 * band * (0.45 + 0.55 * mottle)) * (1.0 - 0.68 * soot_streaks), 0.0, 0.88)
            # Dark charred soot waist/abdomen (low V) and top saddle (high V) for deep value contrast
            soot_ends = np.clip((1.0 - smoothstep(0.10, 0.38, V)) * 0.72 + smoothstep(0.82, 0.98, V) * 0.45, 0.0, 0.92)
            rust_w = rust_w * (1.0 - soot_ends)

            tile_col = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            tile_ao = np.clip(0.50 + 0.48 * grit - 0.20 * soot_ends - 0.10 * soot_streaks, 0.28, 1.0)
            tile_rough = np.clip(0.60 + 0.24 * rust_w + 0.14 * (1.0 - grit), 0.42, 0.92)
            tile_metal = np.clip(0.44 - 0.26 * rust_w - 0.16 * soot_ends, 0.08, 0.54)
            tile_h = np.clip(0.48 + 0.22 * mottle + 0.22 * grit - 0.14 * soot_streaks, 0.0, 1.0)

        elif role == "smokestack":
            # In add_lofted_tube (cap_uv_band=0.05 -> v_body=[0.058..0.942]):
            #   ring 3 (0.50) -> V=0.500, ring 4 (0.56 outer lip) -> V=0.553,
            #   ring 5 (0.64 inner lip) -> V=0.624, ring 6 (0.82 inner mid) -> V=0.783, ring 7 (1.00 floor) -> V=0.942
            is_inner = smoothstep(0.620, 0.642, V)
            is_lip = np.exp(-((V - 0.585) / 0.036) ** 2)

            soot_rise = smoothstep(0.16, 0.46, V)
            vert_soot = smoothstep(0.38, 0.72, streak)
            rust_w = np.clip((1.0 - soot_rise * 0.82) * (0.55 + 0.45 * mottle) * (1.0 - 0.62 * vert_soot), 0.0, 0.86)
            outer_c = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            # Crisp dark matte soot-charred iron top rim lip (no specular washout!)
            lip_c = SOOT_BLACK * 0.65 + SOOT_DARK * (0.35 + 0.20 * grit[..., None])
            outer_c = outer_c * (1.0 - 0.90 * is_lip[..., None]) + lip_c * (0.90 * is_lip[..., None])

            # Recessed inner flue well: rich molten furnace ORANGE right across the visible upper inner wall
            # brightening to hot molten AMBER-GOLD deeper into the throat (matches smogtusk.jpg!)
            depth_t = smoothstep(0.625, 0.780, V)
            fire_flk = 0.88 + 0.12 * mottle
            inner_c = FIRE_ORANGE * (1.0 - 0.65 * depth_t[..., None]) + FIRE_AMBER * (0.65 * depth_t[..., None])

            tile_col = outer_c * (1.0 - is_inner[..., None]) + inner_c * is_inner[..., None]
            tile_em = inner_c * (is_inner * (0.58 + 0.30 * depth_t) * fire_flk)[..., None]
            tile_ao = np.clip((0.48 + 0.48 * grit) * (1.0 - is_inner) + 1.0 * is_inner, 0.30, 1.0)
            tile_rough = np.clip((0.64 + 0.22 * rust_w + 0.08 * is_lip) * (1.0 - is_inner) + 0.90 * is_inner, 0.40, 0.94)
            tile_metal = np.clip((0.40 - 0.22 * rust_w) * (1.0 - is_inner) * (1.0 - 0.5 * is_lip), 0.0, 0.54)
            tile_h = np.clip(0.50 + 0.20 * mottle + 0.18 * grit + 0.10 * is_lip, 0.0, 1.0)

        elif role == "furnace_hood":
            # Dark charred cast-iron arched bezel with weathered rust outer flank & subtle warm inner jamb
            inner_jamb = np.clip(smoothstep(0.72, 0.94, V) + (1.0 - smoothstep(0.00, 0.14, V)), 0.0, 1.0)
            rust_w = np.clip((0.38 + 0.52 * mottle) * (1.0 - inner_jamb * 0.85) * (1.0 - 0.52 * smoothstep(0.42, 0.78, streak)), 0.0, 0.80)
            base_c = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            jamb_glow = smoothstep(0.78, 0.95, V) * (0.45 + 0.55 * mottle)
            tile_col = base_c * (1.0 - 0.35 * jamb_glow[..., None]) + FIRE_RED * (0.35 * jamb_glow[..., None])
            tile_em = FIRE_RED * (jamb_glow * 0.18)[..., None]
            tile_ao = np.clip(0.54 + 0.42 * grit - 0.24 * inner_jamb, 0.28, 1.0)
            tile_rough = np.clip(0.58 + 0.24 * rust_w, 0.40, 0.88)
            tile_metal = np.clip(0.46 - 0.24 * rust_w, 0.10, 0.58)
            tile_h = np.clip(0.50 + 0.22 * mottle + 0.18 * grit, 0.0, 1.0)

        elif role == "furnace_brow":
            # Bold vertical dark soot-charred ribs alternating with weathered brick-rust ridges (matches smogtusk.jpg!)
            rib_pat = np.abs(np.sin(U * 5.0 * math.pi))
            dark_stripe = 1.0 - smoothstep(0.12, 0.44, rib_pat)
            rust_w = np.clip((0.50 + 0.48 * mottle) * (1.0 - 0.86 * dark_stripe), 0.0, 0.85)
            tile_col = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            tile_ao = np.clip(0.58 + 0.38 * grit - 0.30 * dark_stripe, 0.26, 1.0)
            tile_rough = np.clip(0.60 + 0.22 * rust_w, 0.42, 0.88)
            tile_metal = np.clip(0.44 - 0.22 * rust_w, 0.12, 0.56)
            tile_h = np.clip(0.54 + 0.18 * mottle - 0.30 * dark_stripe + 0.16 * grit, 0.0, 1.0)

        elif role == "furnace_fire":
            # Deep blazing molten furnace orange-amber heart behind the 7 dark iron grate bars!
            # Rich saturated fiery orange gradient (never washed-out flat white!)
            dist = np.sqrt(((U - 0.5) * 1.45) ** 2 + ((V - 0.5) * 1.55) ** 2)
            core_g = np.clip(1.0 - smoothstep(0.06, 0.68, dist), 0.0, 1.0)
            flames = fbm_2d(U, V, 9.0, 5.5, 3, seed + 71)
            hot = np.clip(core_g * (0.72 + 0.36 * flames) + 0.14 * flames, 0.0, 1.0)
            mid_c = FIRE_RED * (1.0 - hot[..., None]) + FIRE_ORANGE * hot[..., None]
            amber_m = smoothstep(0.52, 0.94, hot)
            tile_col = mid_c * (1.0 - amber_m[..., None]) + FIRE_AMBER * amber_m[..., None]
            tile_em = tile_col * (0.62 + 0.62 * hot[..., None])
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.28, dtype=np.float32)
            tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
            tile_h = np.clip(0.50 + 0.22 * flames, 0.0, 1.0)

        elif role == "grate_bar":
            # Matte charred soot-black forged-iron vertical bars for maximum silhouette punch!
            tile_col = SOOT_BLACK * (0.65 + 0.45 * grit[..., None]) + SOOT_DARK * (0.30 * mottle[..., None])
            tile_ao = np.clip(0.45 + 0.40 * grit, 0.28, 0.90)
            tile_rough = np.clip(0.52 + 0.22 * (1.0 - grit), 0.36, 0.78)
            tile_metal = np.full((h_px, w_px), 0.52, dtype=np.float32)
            tile_h = np.clip(0.52 + 0.22 * grit, 0.0, 1.0)

        elif role == "forge_limb":
            # Bold alternating weathered brick-rust & dark soot-charred cast-iron armor bands
            # (dark soot joints at shoulder crease, elbow/knee, and wrist/ankle!)
            band_arm = np.exp(-((V - 0.22) / 0.13) ** 2) + np.exp(-((V - 0.70) / 0.13) ** 2)
            soot_str = smoothstep(0.42, 0.78, streak)
            rust_w = np.clip(band_arm * (0.58 + 0.42 * mottle) * (1.0 - 0.52 * soot_str), 0.0, 0.86)
            joint_dark = np.exp(-((V - 0.47) / 0.10) ** 2) * 0.78 + smoothstep(0.82, 0.98, V) * 0.60
            rust_w = np.clip(rust_w * (1.0 - joint_dark), 0.0, 0.86)

            tile_col = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            tile_ao = np.clip(0.50 + 0.48 * grit - 0.22 * joint_dark, 0.28, 1.0)
            tile_rough = np.clip(0.58 + 0.24 * rust_w + 0.14 * (1.0 - grit), 0.38, 0.90)
            tile_metal = np.clip(0.46 - 0.24 * rust_w - 0.14 * joint_dark, 0.10, 0.58)
            tile_h = np.clip(0.50 + 0.22 * mottle + 0.20 * grit, 0.0, 1.0)

        elif role in ("forge_claw", "forge_hoof"):
            # Heavily charred soot-black cast-iron claws & cloven hooves with subtle rust near wrist/ankle!
            base_rust = (1.0 - smoothstep(0.14, 0.48, V)) if role == "forge_claw" else smoothstep(0.56, 0.92, V)
            rust_w = np.clip(base_rust * (0.42 + 0.42 * mottle), 0.0, 0.68)

            tile_col = iron_base * (1.0 - rust_w[..., None]) + rust_base * rust_w[..., None]
            tile_ao = np.clip(0.46 + 0.48 * grit, 0.28, 1.0)
            tile_rough = np.clip(0.52 + 0.24 * rust_w + 0.12 * (1.0 - grit), 0.34, 0.86)
            tile_metal = np.clip(0.52 - 0.24 * rust_w, 0.16, 0.64)
            tile_h = np.clip(0.50 + 0.24 * grit + 0.16 * mottle, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Smogtusk")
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
    bsdf.inputs["Emission Strength"].default_value = 1.65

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

    world = bpy.data.worlds.new("Smogtusk_Studio")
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
    bg_env.inputs["Color"].default_value = (0.52, 0.50, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.78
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.25), t, 195.0, 1.6, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.55), t, 130.0, 2.0, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 2.05), t, 145.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t, 105.0, 1.6, (1.0, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="smogtusk_proof_"))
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

    # Matched high-3/4 matching smogtusk.jpg exact heroic charging angle! | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.52, -1.24, 1.18), (0.00, -0.02, 0.47), lens=42.0)
    im_front   = render_view("front",      ( 0.00, -1.82, 0.56), (0.00,  0.00, 0.48), lens=46.0)
    im_back_3q = render_view("side_back",  ( 1.32,  1.28, 0.86), (0.00,  0.00, 0.48), lens=46.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original smogtusk in station.glb"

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
    orig_obj.name = "smogtusk_orig"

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(38, 18, 12), outline=(245, 118, 28))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (smogtusk.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    draw.rectangle([0, 0, W_out, title_h], fill=(44, 20, 15))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(238, 108, 28), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    delta_pct = (tri_count / ORIGINAL_RAW_TRIS - 1.0) * 100.0
    sign_str = f"+{delta_pct:.1f}%" if delta_pct >= 0 else f"{delta_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(250, 244, 236), font=f_title)
    draw.text((16, 42), sub, fill=(242, 184, 134), font=f_sub)

    row_specs = [
        ("COLOR", (176, 62, 22), 0),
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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_smogtusk_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 cast-iron/rust/furnace PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Smogtusk OPAQUE PBR & exporting GLB...")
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
        "material_names": ["M_Smogtusk"],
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
