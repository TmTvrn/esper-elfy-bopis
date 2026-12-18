#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Prism Heddle (`prism_heddle`)
Gallery Source #530 · Home: `charms` (`scenery/attic.glb`, max_m: 0.774, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,456 tris vs 8,385 raw -> ~70.7% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 53 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Sleek dark obsidian-charcoal sculptural column (`body_column`) flaring smoothly into a
    grounded trumpet pedestal base on Z = 0.000
  - Asymmetric pleated cream-linen draped gown (`drape_wrap`) crossing diagonally over shoulder & hip
  - Sleek obsidian head (`head_shell`) circled by a glowing parchment visor band with 5 luminous
    warm golden-white orb lights
  - Tall flared pleated cream-linen crown headdress (`headdress_crown`) cinched by a braided
    jet-black cord (`headdress_cord`) and open-front draping linen headscarf (`veil_drape`)
  - 6 graceful slender charcoal arms (`arm_u_l/r`, `arm_m_l/r`, `arm_l_l/r`) wearing 6 smooth
    cream-ivory wrist bangles (`bangle_0..5`)
  - Tilted rectangular pale-birch wooden peg loom frame (`loom_frame`) studded with 16 upright
    wooden pegs (`peg_0..15`) cradled firmly in her lower pair of hands
  - 12 luminous 3D rainbow light-thread strands (`thread_0..11`) fanning from all 4 raised
    pinching hands down to the loom rails + 6 glowing crisscross rainbow warp/weft strands
    (`loom_strand_0..5`) woven across the open loom interior!
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Matches `scenery/attic.glb`'s canonical -Y facing (+Z glTF) & normalized footprint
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prism_heddle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/prism_heddle.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "prism_heddle"
DISPLAY_NAME = "Prism Heddle"
GALLERY_NUM = 530
CATEGORY = "Charms"
ORIGINAL_RAW_TRIS = 8385
ORIGINAL_DIMS_BLENDER = [0.7704, 0.5908, 1.0000]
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
# UV Atlas Layout & Strict 6px Gutter Verification (53 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {}

    def add_row(names, v0, v1, gap=0.015):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 1 (v: 0.720..0.988): hero sculptural body, linen drape, visor head, flared crown, headscarf veil
    layout["body_column"]     = (0.012, 0.720, 0.236, 0.988)
    layout["drape_wrap"]      = (0.252, 0.720, 0.458, 0.988)
    layout["head_shell"]      = (0.474, 0.720, 0.654, 0.988)
    layout["headdress_crown"] = (0.670, 0.720, 0.822, 0.988)
    layout["veil_drape"]      = (0.838, 0.720, 0.988, 0.988)

    # Row 2 (v: 0.530..0.704): 6 graceful arms, braided cord, wooden loom frame
    add_row(["arm_u_l", "arm_u_r", "arm_m_l", "arm_m_r", "arm_l_l", "arm_l_r", "headdress_cord", "loom_frame"], 0.530, 0.704, gap=0.015)

    # Row 3 (v: 0.400..0.514): 6 ivory wrist bangles + 6 woven rainbow warp/weft loom strands
    add_row([f"bangle_{i}" for i in range(6)] + [f"loom_strand_{i}" for i in range(6)], 0.400, 0.514, gap=0.014)

    # Row 4 (v: 0.270..0.384): 12 hand-to-loom rainbow light-thread strands
    add_row([f"thread_{i}" for i in range(12)], 0.270, 0.384, gap=0.014)

    # Row 5 (v: 0.140..0.254): first 8 wooden loom pegs
    add_row([f"peg_{i}" for i in range(8)], 0.140, 0.254, gap=0.015)

    # Row 6 (v: 0.012..0.124): remaining 8 wooden loom pegs
    add_row([f"peg_{i}" for i in range(8, 16)], 0.012, 0.124, gap=0.015)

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
# Watertight Outward-Wound Manifold Mesh Builder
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
        edges = {}
        for a, b, c in tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:5]}"

    def _add_shell(self, name: str, role: str, pts: list, tris: list, tri_uvs: list, tri_smooth: list, meta: dict = None):
        self._verify_manifold_shell(name, pts, tris)
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            tri_uvs = [(ua, uc, ub) for (ua, ub, uc) in tri_uvs]
            vol = -vol
        assert vol > 1e-11, f"Zero/degenerate shell volume on {name}: {vol}"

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

        info = {
            "name": name,
            "role": role,
            "verts": len(pts),
            "tris": len(tris),
            "vol": round(vol, 8),
            "rect": [round(u0, 4), round(v0, 4), round(u1, 4), round(v1, 4)],
        }
        if meta:
            info["meta"] = meta
        self.shells_meta.append(info)

    def add_lofted_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        rings_v: list = None,
        c_bot_override: Vector = None,
        c_top_override: Vector = None,
        flat_caps: bool = True,
        flat_all: bool = False,
        cap_uv_band: float = 0.06,
        meta: dict = None,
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

        c_bot = c_bot_override if c_bot_override is not None else (sum(rings_pts[0], Vector((0.0, 0.0, 0.0))) / n_seg)
        c_top = c_top_override if c_top_override is not None else (sum(rings_pts[-1], Vector((0.0, 0.0, 0.0))) / n_seg)
        idx_bot = len(pts)
        pts.append(c_bot)
        idx_top = len(pts)
        pts.append(c_top)

        cb = cap_uv_band
        v_body_lo = cb + 0.006
        v_body_hi = 1.0 - cb - 0.006

        tris, uvs, smooth = [], [], []
        sm_wall = not flat_all
        sm_cap = (not flat_caps) and (not flat_all)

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
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            tris.append((idx_bot, sn, s))
            uvs.append(((um, 0.0), (u1, cb), (u0, cb)))
            smooth.append(sm_cap)

        last_base = (n_rings - 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            tris.append((idx_top, last_base + s, last_base + sn))
            uvs.append(((um, 1.0), (u0, 1.0 - cb), (u1, 1.0 - cb)))
            smooth.append(sm_cap)

        self._add_shell(name, role, pts, tris, uvs, smooth, meta=meta)

    def add_closed_loop_ring(
        self,
        name: str,
        role: str,
        ring_loops: list,
        flat_all: bool = True,
    ):
        nu = len(ring_loops)
        nv = len(ring_loops[0])
        pts = []
        grid = []
        for i in range(nu):
            row = []
            for j in range(nv):
                row.append(len(pts))
                pts.append(ring_loops[i][j])
            grid.append(row)

        tris, uvs, smooth = [], [], []
        sm = not flat_all
        for i in range(nu):
            inext = (i + 1) % nu
            u0 = i / nu
            u1 = (i + 1) / nu
            for j in range(nv):
                jnext = (j + 1) % nv
                v0 = j / nv
                v1 = (j + 1) / nv
                a, b, c, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); smooth.append(sm)
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); smooth.append(sm)
        self._add_shell(name, role, pts, tris, uvs, smooth)

    def add_torus(
        self,
        name: str,
        role: str,
        center: Vector,
        axis: Vector,
        major_r: float,
        minor_r: float,
        segs_u: int = 8,
        segs_v: int = 4,
        smooth: bool = True,
    ):
        ax = axis.normalized()
        uh = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_dir = ax.cross(uh).normalized()
        v_dir = ax.cross(u_dir).normalized()
        loops = []
        for i in range(segs_u):
            th = 2.0 * math.pi * (i / segs_u)
            rad = u_dir * math.cos(th) + v_dir * math.sin(th)
            c_i = center + rad * major_r
            loop = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j / segs_v)
                loop.append(c_i + rad * (minor_r * math.cos(ph)) + ax * (minor_r * math.sin(ph)))
            loops.append(loop)
        self.add_closed_loop_ring(name, role, loops, flat_all=(not smooth))


def build_ptf_tube(
    mb: MeshBuilder,
    name: str,
    role: str,
    centers: list,
    radii_xy: list,
    n_seg: int = 6,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    ang_offset: float = 0.0,
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    c_bot_override: Vector = None,
    c_top_override: Vector = None,
    meta: dict = None,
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
            right = right - ti * right.dot(ti)
            if right.length < 1e-6:
                right = ti.cross(Vector((0.0, 0.0, 1.0)))
            right.normalize()
            up = right.cross(ti).normalized()
        rx, ry = radii_xy[i]
        ring = []
        for s in range(n_seg):
            ang = ang_offset + 2.0 * math.pi * (s / n_seg)
            ring.append(centers[i] + right * (rx * math.cos(ang)) + up * (ry * math.sin(ang)))
        rings.append(ring)

    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=c_bot_override,
        c_top_override=c_top_override,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=cap_uv_band,
        meta=meta,
    )


def build_straight_strand(mb: MeshBuilder, name: str, role: str, p0: Vector, p1: Vector, rad: float = 0.0052, meta: dict = None):
    """Ultra-lean 3-sided watertight luminous rainbow light-thread prism (12 tris!)."""
    d = (p1 - p0)
    axis = d.normalized()
    uh = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    rx = axis.cross(uh).normalized()
    ry = rx.cross(axis).normalized()
    rings = []
    for pt in (p0, p1):
        ring = []
        for s in range(3):
            ang = 2.0 * math.pi * (s / 3.0)
            ring.append(pt + rx * (rad * math.cos(ang)) + ry * (rad * math.sin(ang)))
        rings.append(ring)
    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=p0 - axis * 0.002,
        c_top_override=p1 + axis * 0.002,
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
        meta=meta,
    )


# ---------------------------------------------------------------------------
# Sculpt Prism Heddle Geometry (Canonical -Y facing, 6-armed prismatic weaver!)
# ---------------------------------------------------------------------------
def build_prism_heddle_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # Slight elegant spine curve along Y (+0.08 back at base -> +0.02 at chest -> -0.01 at head)
    # 1. SLEEK OBSIDIAN-CHARCOAL SCULPTURAL PEDESTAL COLUMN (`body_column`) — Strictly flat base on Z = 0.000!
    col_stations = [
        # (z, cx, cy, rx, ry)
        (0.000,  0.000, 0.070, 0.148, 0.142),  # 0: flat trumpet pedestal sole on Z = 0.000!
        (0.022,  0.000, 0.070, 0.142, 0.136),  # 1: molded base rim
        (0.068,  0.000, 0.068, 0.088, 0.084),  # 2: graceful concave trumpet flare
        (0.145, -0.005, 0.064, 0.058, 0.056),  # 3: slender pedestal stem
        (0.240, -0.008, 0.058, 0.074, 0.068),  # 4: lower draped skirt curve
        (0.345, -0.006, 0.050, 0.092, 0.080),  # 5: sculpted hip curve
        (0.455,  0.000, 0.042, 0.072, 0.064),  # 6: slender waist
        (0.545,  0.004, 0.036, 0.086, 0.074),  # 7: graceful upper torso
        (0.625,  0.006, 0.032, 0.098, 0.076),  # 8: smooth dark shoulders (anchors 6 arms!)
        (0.675,  0.008, 0.026, 0.050, 0.044),  # 9: collarbone taper
        (0.722,  0.010, 0.016, 0.030, 0.030),  # 10: slender swan neck
        (0.758,  0.012, 0.008, 0.032, 0.032),  # 11: neck into head
    ]
    n_seg_col = 14
    col_rings = []
    for z_v, cx, cy, rx, ry in col_stations:
        ring = []
        for s in range(n_seg_col):
            ang = 2.0 * math.pi * (s / n_seg_col)
            ring.append(Vector((cx - rx * math.sin(ang), cy + ry * math.cos(ang), z_v)))
        col_rings.append(ring)
    mb.add_lofted_tube(
        "body_column", "obsidian_skin",
        col_rings,
        c_bot_override=Vector((0.0, 0.070, 0.000)),  # Perfectly flat sole on Z = 0.000!
        c_top_override=Vector((0.012, 0.008, 0.775)),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )

    # 2. ASYMMETRIC PLEATED CREAM-LINEN DRAPED GOWN (`drape_wrap`)
    # Wraps diagonally from +X right shoulder down across torso & hips to z=0.20 (leaving dark base & -X shoulder bare!)
    drape_stations = [
        # (z, cx, cy, rx, ry)
        (0.200, -0.014, 0.058, 0.062, 0.058),  # 0: tapered lower linen skirt hem
        (0.280, -0.010, 0.052, 0.086, 0.076),  # 1: lower hip wrap
        (0.365, -0.004, 0.046, 0.102, 0.086),  # 2: full pleated hip sash
        (0.455,  0.004, 0.040, 0.080, 0.072),  # 3: cinched pleated waist
        (0.542,  0.014, 0.034, 0.095, 0.082),  # 4: diagonal bust wrap
        (0.618,  0.026, 0.028, 0.086, 0.074),  # 5: asymmetric upper-right shoulder drape
        (0.668,  0.036, 0.024, 0.052, 0.050),  # 6: shoulder sash peak
    ]
    n_seg_drape = 12
    drape_rings = []
    for ri, (z_v, cx, cy, rx, ry) in enumerate(drape_stations):
        ring = []
        for s in range(n_seg_drape):
            ang = 2.0 * math.pi * (s / n_seg_drape)
            # Subtle sculpted diagonal cloth pleat ripple
            pleat = 1.0 + 0.026 * math.sin(ang * 4.0 + ri * 0.85)
            ring.append(Vector((cx - rx * math.sin(ang) * pleat, cy + ry * math.cos(ang) * pleat, z_v)))
        drape_rings.append(ring)
    mb.add_lofted_tube(
        "drape_wrap", "cream_linen",
        drape_rings,
        c_bot_override=Vector((-0.014, 0.058, 0.190)),
        c_top_override=Vector(( 0.036, 0.024, 0.676)),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 3. SLEEK OBSIDIAN HEAD WITH GLOWING 5-DOT VISOR BAND (`head_shell`)
    # UV seam at BACK (+Y, s=0) -> U = 0.50 is DEAD-CENTER FRONT FACE (-Y) for crisp 5-orb glowing visor!
    head_ctr = Vector((0.015, 0.002, 0.798))
    head_tilt = Matrix.Rotation(math.radians(-10.0), 3, "Y") @ Matrix.Rotation(math.radians(-6.0), 3, "X")
    head_prof = [
        (-0.072, 0.036, 0.042),  # 0: sleek pointed chin
        (-0.040, 0.062, 0.070),  # 1: lower face under visor
        (-0.006, 0.074, 0.082),  # 2: glowing 5-dot visor lower band!
        ( 0.028, 0.074, 0.082),  # 3: glowing 5-dot visor upper band!
        ( 0.060, 0.066, 0.072),  # 4: dark brow beneath headscarf
        ( 0.084, 0.046, 0.050),  # 5: head crown inside headdress
    ]
    n_seg_head = 12
    head_rings = []
    for dz, rx, ry in head_prof:
        ring = []
        for s in range(n_seg_head):
            ang = 2.0 * math.pi * (s / n_seg_head)  # s=n/2 -> -Y front!
            p_loc = Vector((-rx * math.sin(ang), ry * math.cos(ang), dz))
            ring.append(head_ctr + head_tilt @ p_loc)
        head_rings.append(ring)
    mb.add_lofted_tube(
        "head_shell", "obsidian_visor",
        head_rings,
        c_bot_override=head_ctr + head_tilt @ Vector((0.0, 0.0, -0.080)),
        c_top_override=head_ctr + head_tilt @ Vector((0.0, 0.0,  0.092)),
        flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # 4. TALL FLARED PLEATED LINEN CROWN HEADDRESS (`headdress_crown`) + BRAIDED BLACK CORD (`headdress_cord`) + VEIL (`veil_drape`)
    crown_base = head_ctr + head_tilt @ Vector((0.0, 0.010, 0.068))
    crown_stations = [
        # (dz, rx, ry)
        (-0.008, 0.076, 0.080),  # 0: seated snugly on head crown under black cord
        ( 0.024, 0.072, 0.076),  # 1: pinched cord waist
        ( 0.068, 0.094, 0.088),  # 2: flaring pleated mid-crown
        ( 0.115, 0.116, 0.098),  # 3: wide majestic crown upper flare
        ( 0.132, 0.112, 0.092),  # 4: softly beveled top rim (Z_max = 1.000!)
    ]
    n_seg_crown = 12
    crown_rings = []
    for ri, (dz, rx, ry) in enumerate(crown_stations):
        ring = []
        for s in range(n_seg_crown):
            ang = 2.0 * math.pi * (s / n_seg_crown)
            pleat = 1.0 + 0.032 * (ri / 4.0) * math.cos(ang * 6.0)
            p_loc = Vector((-rx * math.sin(ang) * pleat, ry * math.cos(ang) * pleat, dz))
            ring.append(crown_base + head_tilt @ p_loc)
        crown_rings.append(ring)
    mb.add_lofted_tube(
        "headdress_crown", "cream_linen",
        crown_rings,
        c_bot_override=crown_base + head_tilt @ Vector((0.0, 0.0, -0.015)),
        c_top_override=crown_base + head_tilt @ Vector((0.0, 0.0,  0.126)),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # Thick braided jet-black cord cinched tightly around headdress waist!
    cord_ctr = crown_base + head_tilt @ Vector((0.0, 0.0, 0.022))
    cord_axis = head_tilt @ Vector((0.0, 0.0, 1.0))
    mb.add_torus("headdress_cord", "black_cord", cord_ctr, cord_axis, major_r=0.078, minor_r=0.014, segs_u=14, segs_v=6, smooth=True)

    # Open-front flowing cream-linen headscarf (`veil_drape`) framing the dark head & glowing visor cleanly!
    veil_pts = [
        head_ctr + head_tilt @ Vector((-0.122,  0.008, -0.140)),  # 0: left draped hem beside shoulder
        head_ctr + head_tilt @ Vector((-0.112,  0.038, -0.042)),  # 1: left cheek curtain behind ear
        head_ctr + head_tilt @ Vector((-0.088,  0.068,  0.056)),  # 2: left temple curving into cord
        head_ctr + head_tilt @ Vector(( 0.000,  0.094,  0.076)),  # 3: back hood crest tucked behind brow
        head_ctr + head_tilt @ Vector(( 0.088,  0.068,  0.056)),  # 4: right temple curving into cord
        head_ctr + head_tilt @ Vector(( 0.106,  0.038, -0.042)),  # 5: right cheek curtain behind ear
        head_ctr + head_tilt @ Vector(( 0.094,  0.012, -0.125)),  # 6: right draped hem beside shoulder
    ]
    veil_rxy = [
        (0.016, 0.044),
        (0.020, 0.054),
        (0.022, 0.048),
        (0.026, 0.052),
        (0.022, 0.048),
        (0.020, 0.054),
        (0.016, 0.042),
    ]
    build_ptf_tube(
        mb, "veil_drape", "cream_linen",
        veil_pts, veil_rxy, n_seg=8,
        up_hint=Vector((0.0, 1.0, 0.0)),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 5. SIX GRACEFUL SLENDER OBSIDIAN ARMS + 6 CREAM IVORY WRIST BANGLES (`bangle_0..5`)
    # Exact 6-arm weaving choreography from prism_heddle.jpg!
    # Record exact fingertip anchor positions for the 4 upper/mid hands so rainbow threads connect with ZERO gap!
    arm_specs = [
        # (name, points[7], radii[7], bangle_idx)
        # Top-Left (-X, viewer's left): sweeps wide & arches high overhead pinching magenta/cyan threads!
        ("arm_u_l", [
            Vector((-0.060,  0.032, 0.625)),  # 0: shoulder inside torso
            Vector((-0.195,  0.020, 0.648)),  # 1: upper arm out
            Vector((-0.340, -0.010, 0.708)),  # 2: high graceful elbow (defines -X!)
            Vector((-0.325, -0.070, 0.818)),  # 3: forearm rising (bangle here!)
            Vector((-0.265, -0.115, 0.885)),  # 4: arched wrist
            Vector((-0.205, -0.132, 0.872)),  # 5: delicate hand arching over
            Vector((-0.185, -0.138, 0.838)),  # 6: pinching fingertips!
        ], [0.028, 0.024, 0.022, 0.020, 0.018, 0.020, 0.011], 0),

        # Top-Right (+X, viewer's right): sweeps gracefully out & up pinching gold/red/orange threads!
        ("arm_u_r", [
            Vector(( 0.068,  0.030, 0.618)),  # 0: shoulder inside torso
            Vector(( 0.185,  0.010, 0.605)),  # 1: upper arm out
            Vector(( 0.258, -0.025, 0.612)),  # 2: graceful elbow
            Vector(( 0.312, -0.085, 0.682)),  # 3: forearm rising (bangle here!)
            Vector(( 0.352, -0.125, 0.728)),  # 4: arched wrist
            Vector(( 0.382, -0.135, 0.708)),  # 5: delicate hand
            Vector(( 0.365, -0.142, 0.668)),  # 6: pinching fingertips!
        ], [0.028, 0.024, 0.022, 0.020, 0.018, 0.020, 0.011], 1),

        # Mid-Left (-X): sweeps out & curls gracefully forward pinching lime/green/yellow threads!
        ("arm_m_l", [
            Vector((-0.062,  0.036, 0.562)),  # 0: mid-left shoulder inside torso
            Vector((-0.200,  0.018, 0.545)),  # 1: upper arm
            Vector((-0.348, -0.025, 0.532)),  # 2: wide elbow
            Vector((-0.342, -0.095, 0.602)),  # 3: forearm rising (bangle here!)
            Vector((-0.295, -0.142, 0.648)),  # 4: arched wrist
            Vector((-0.245, -0.158, 0.635)),  # 5: delicate hand
            Vector((-0.232, -0.165, 0.602)),  # 6: pinching fingertips!
        ], [0.026, 0.023, 0.021, 0.019, 0.017, 0.019, 0.011], 2),

        # Mid-Right (+X): sweeps gracefully out-right pinching electric violet/purple threads!
        ("arm_m_r", [
            Vector(( 0.065,  0.035, 0.558)),  # 0: mid-right shoulder inside torso
            Vector(( 0.182,  0.015, 0.525)),  # 1: upper arm
            Vector(( 0.275, -0.035, 0.495)),  # 2: elbow
            Vector(( 0.335, -0.095, 0.528)),  # 3: forearm (bangle here!)
            Vector(( 0.375, -0.132, 0.556)),  # 4: arched wrist
            Vector(( 0.398, -0.140, 0.542)),  # 5: delicate hand (defines +X!)
            Vector(( 0.382, -0.148, 0.508)),  # 6: pinching fingertips!
        ], [0.026, 0.023, 0.021, 0.019, 0.017, 0.019, 0.011], 3),

        # Bottom-Left (-X): cradles left rail of the tilted wooden peg loom firmly!
        ("arm_l_l", [
            Vector((-0.058,  0.038, 0.502)),  # 0: lower shoulder inside torso
            Vector((-0.185,  0.008, 0.458)),  # 1: upper arm down
            Vector((-0.305, -0.048, 0.395)),  # 2: elbow
            Vector((-0.312, -0.120, 0.362)),  # 3: forearm (bangle here!)
            Vector((-0.278, -0.168, 0.352)),  # 4: wrist
            Vector((-0.235, -0.186, 0.352)),  # 5: palm cradling wooden loom rail!
            Vector((-0.195, -0.195, 0.356)),  # 6: fingers gripping rail cleanly
        ], [0.026, 0.023, 0.021, 0.020, 0.019, 0.022, 0.014], 4),

        # Bottom-Right (+X): cradles right rail of the tilted wooden peg loom firmly!
        ("arm_l_r", [
            Vector(( 0.058,  0.038, 0.498)),  # 0: lower shoulder inside torso
            Vector(( 0.172,  0.005, 0.445)),  # 1: upper arm down
            Vector(( 0.275, -0.058, 0.365)),  # 2: elbow
            Vector(( 0.282, -0.132, 0.318)),  # 3: forearm (bangle here!)
            Vector(( 0.248, -0.180, 0.305)),  # 4: wrist
            Vector(( 0.205, -0.198, 0.302)),  # 5: palm cradling wooden loom rail!
            Vector(( 0.168, -0.208, 0.308)),  # 6: fingers gripping rail cleanly
        ], [0.026, 0.023, 0.021, 0.020, 0.019, 0.022, 0.014], 5),
    ]

    hand_tips = {}
    for aname, apts, arads, b_idx in arm_specs:
        build_ptf_tube(
            mb, aname, "obsidian_skin",
            apts, [(r, r) for r in arads], n_seg=6,
            flat_caps=False, flat_all=False, cap_uv_band=0.06,
        )
        hand_tips[aname] = apts[-1]
        # Place smooth cream-ivory bangle cleanly around wrist (between station 3 and 4!)
        b_ctr = apts[3].lerp(apts[4], 0.35)
        b_axis = (apts[4] - apts[3]).normalized()
        mb.add_torus(f"bangle_{b_idx}", "ivory_bangle", b_ctr, b_axis, major_r=0.025, minor_r=0.0075, segs_u=8, segs_v=4, smooth=True)

    # 6. TILTED RECTANGULAR WOODEN PEG LOOM FRAME (`loom_frame`) + 16 WOODEN PEGS (`peg_0..15`)
    # Cradled firmly in both lower hands (`arm_l_l` & `arm_l_r`) & angled dramatically toward viewer!
    loom_ctr = Vector((0.005, -0.175, 0.335))
    loom_rot = Euler((math.radians(22.0), math.radians(8.0), math.radians(-16.0)), "XYZ").to_matrix()
    loom_hx, loom_hy = 0.245, 0.175
    rail_w, rail_h = 0.016, 0.013

    def loom_pt(lx: float, ly: float, lz: float = 0.0) -> Vector:
        return loom_ctr + loom_rot @ Vector((lx, ly, lz))

    loom_up = (loom_rot @ Vector((0.0, 0.0, 1.0))).normalized()

    # 4 corners of rectangular wooden loom frame -> watertight closed rectangular torus loop (32 tris!)
    corners_xy = [
        (-loom_hx, -loom_hy),  # 0: Front-Left
        ( loom_hx, -loom_hy),  # 1: Front-Right
        ( loom_hx,  loom_hy),  # 2: Back-Right
        (-loom_hx,  loom_hy),  # 3: Back-Left
    ]
    frame_loops = []
    for cx_c, cy_c in corners_xy:
        sx = 1.0 if cx_c > 0 else -1.0
        sy = 1.0 if cy_c > 0 else -1.0
        ox, oy = cx_c + sx * rail_w, cy_c + sy * rail_w
        ix, iy = cx_c - sx * rail_w, cy_c - sy * rail_w
        loop = [
            loom_pt(ox, oy, -rail_h),
            loom_pt(ox, oy, +rail_h),
            loom_pt(ix, iy, +rail_h),
            loom_pt(ix, iy, -rail_h),
        ]
        frame_loops.append(loop)
    mb.add_closed_loop_ring("loom_frame", "birch_wood", frame_loops, flat_all=True)

    # 16 Upright Wooden Loom Pegs evenly spaced along all 4 rails (4 pegs per side!)
    peg_positions = []
    # Front rail (-hy): 4 pegs (0..3)
    for t in (-0.68, -0.23, +0.23, +0.68):
        peg_positions.append((t * loom_hx, -loom_hy))
    # Back rail (+hy): 4 pegs (4..7)
    for t in (-0.68, -0.23, +0.23, +0.68):
        peg_positions.append((t * loom_hx, +loom_hy))
    # Left rail (-hx): 4 pegs (8..11)
    for t in (-0.64, -0.21, +0.21, +0.64):
        peg_positions.append((-loom_hx, t * loom_hy))
    # Right rail (+hx): 4 pegs (12..15)
    for t in (-0.64, -0.21, +0.21, +0.64):
        peg_positions.append((+loom_hx, t * loom_hy))

    peg_top_pts = []
    for p_idx, (px, py) in enumerate(peg_positions):
        p_base = loom_pt(px, py, 0.0)  # Embedded solidly inside wooden loom rail!
        p_top = loom_pt(px, py, rail_h + 0.032)
        peg_top_pts.append(p_top)
        # 4-sided slender birch peg (16 tris each!)
        rx_p = (loom_rot @ Vector((1.0, 0.0, 0.0))).normalized() * 0.0068
        ry_p = (loom_rot @ Vector((0.0, 1.0, 0.0))).normalized() * 0.0068
        r_b = [p_base + rx_p * math.cos(a) + ry_p * math.sin(a) for a in (0.785, 2.356, 3.927, 5.498)]
        r_t = [p_top  + rx_p * 0.85 * math.cos(a) + ry_p * 0.85 * math.sin(a) for a in (0.785, 2.356, 3.927, 5.498)]
        mb.add_lofted_tube(
            f"peg_{p_idx}", "birch_wood",
            [r_b, r_t],
            c_bot_override=p_base - loom_up * 0.004,
            c_top_override=p_top + loom_up * 0.003,
            flat_caps=True, flat_all=True, cap_uv_band=0.07,
        )

    # 7. ICONIC LUMINOUS 3D RAINBOW PRISM LIGHT-THREADS!
    # 12 taut iridescent light-strands fanning cleanly from all 4 raised pinching hands onto the wooden loom rails!
    # (Each strand starts inside its pinching fingertip & ends embedded inside the wooden loom frame -> 1 connected assembly!)
    # Colors encoded via hue_start / hue_end in shell meta!
    thread_specs = [
        # Top-Left hand (`arm_u_l`): vibrant magenta -> violet -> electric blue fan!
        ("arm_u_l", loom_pt(-0.82 * loom_hx, -0.78 * loom_hy, 0.004), (0.86, 0.94)),  # Hot pink-magenta
        ("arm_u_l", loom_pt(-0.48 * loom_hx, -0.96 * loom_hy, 0.004), (0.78, 0.86)),  # Violet-magenta
        ("arm_u_l", loom_pt(-0.18 * loom_hx, -0.96 * loom_hy, 0.004), (0.60, 0.72)),  # Cyan-blue

        # Mid-Left hand (`arm_m_l`): vibrant lime -> emerald -> cyan -> gold fan!
        ("arm_m_l", loom_pt(-0.96 * loom_hx, -0.15 * loom_hy, 0.004), (0.14, 0.24)),  # Gold-lime
        ("arm_m_l", loom_pt(-0.36 * loom_hx, -0.96 * loom_hy, 0.004), (0.30, 0.42)),  # Bright emerald-green
        ("arm_m_l", loom_pt( 0.14 * loom_hx, -0.96 * loom_hy, 0.004), (0.48, 0.58)),  # Vivid cyan-aqua

        # Top-Right hand (`arm_u_r`): vibrant yellow -> coral-orange -> hot-red fan!
        ("arm_u_r", loom_pt( 0.12 * loom_hx,  0.96 * loom_hy, 0.004), (0.14, 0.24)),  # Solar yellow-lime
        ("arm_u_r", loom_pt( 0.62 * loom_hx,  0.96 * loom_hy, 0.004), (0.06, 0.14)),  # Golden orange
        ("arm_u_r", loom_pt( 0.96 * loom_hx, -0.25 * loom_hy, 0.004), (0.96, 0.04)),  # Coral-crimson red

        # Mid-Right hand (`arm_m_r`): vibrant magenta -> violet -> ultraviolet fan!
        ("arm_m_r", loom_pt( 0.28 * loom_hx, -0.96 * loom_hy, 0.004), (0.84, 0.92)),  # Neon pink-magenta
        ("arm_m_r", loom_pt( 0.76 * loom_hx, -0.96 * loom_hy, 0.004), (0.74, 0.82)),  # Electric purple
        ("arm_m_r", loom_pt( 0.96 * loom_hx,  0.35 * loom_hy, 0.004), (0.66, 0.76)),  # Deep indigo-violet
    ]
    for t_idx, (hand_k, p_loom, (h0, h1)) in enumerate(thread_specs):
        p_hand = hand_tips[hand_k]
        build_straight_strand(
            mb, f"thread_{t_idx}", "rainbow_thread",
            p_hand, p_loom, rad=0.0036,
            meta={"h0": h0, "h1": h1},
        )

    # 6 Crisscross Luminous Rainbow Warp & Weft Strands stretched tightly across the open loom interior!
    loom_strands = [
        # 3 warp strands (front rail -> back rail) sweeping left->right across rainbow spectrum
        (loom_pt(-0.62 * loom_hx, -loom_hy, 0.005), loom_pt(-0.62 * loom_hx, +loom_hy, 0.005), (0.04, 0.16)),  # Red -> Yellow
        (loom_pt( 0.00 * loom_hx, -loom_hy, 0.005), loom_pt( 0.00 * loom_hx, +loom_hy, 0.005), (0.34, 0.52)),  # Green -> Cyan
        (loom_pt(+0.62 * loom_hx, -loom_hy, 0.005), loom_pt(+0.62 * loom_hx, +loom_hy, 0.005), (0.72, 0.88)),  # Violet -> Magenta
        # 3 weft strands (left rail -> right rail) sweeping full rainbow gradient!
        (loom_pt(-loom_hx, -0.58 * loom_hy, 0.009), loom_pt(+loom_hx, -0.58 * loom_hy, 0.009), (0.08, 0.78)),  # Gold -> Green -> Violet
        (loom_pt(-loom_hx,  0.00 * loom_hy, 0.009), loom_pt(+loom_hx,  0.00 * loom_hy, 0.009), (0.16, 0.86)),  # Lime -> Cyan -> Magenta
        (loom_pt(-loom_hx, +0.58 * loom_hy, 0.009), loom_pt(+loom_hx, +0.58 * loom_hy, 0.009), (0.94, 0.64)),  # Pink -> Orange -> Blue
    ]
    for s_idx, (pa, pb, (h0, h1)) in enumerate(loom_strands):
        build_straight_strand(
            mb, f"loom_strand_{s_idx}", "rainbow_thread",
            pa, pb, rad=0.0040,
            meta={"h0": h0, "h1": h1},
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
# Procedural 4x1024x1024 Obsidian, Cream Linen, Birch Wood & Rainbow Light PBR Baker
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


def hsv_to_rgb_np(h: np.ndarray, s: float = 0.92, v: float = 1.0) -> np.ndarray:
    """Vectorized HSV -> vibrant iridescent rainbow RGB."""
    h6 = (h % 1.0) * 6.0
    i = np.floor(h6).astype(np.int32) % 6
    f = h6 - np.floor(h6)
    p = np.full_like(h, v * (1.0 - s))
    q = v * (1.0 - f * s)
    t = v * (1.0 - (1.0 - f) * s)
    vv = np.full_like(h, v)
    r = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [vv, q, p, p, t, vv])
    g = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [t, vv, vv, q, p, p])
    b = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [p, p, t, vv, vv, q])
    return np.stack([r, g, b], axis=-1).astype(np.float32)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 dark satin obsidian, pleated warm cream linen, glowing 5-dot visor,
    pale birch wood loom & vivid iridescent rainbow light-threads matching `prism_heddle.jpg`!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.20, 0.17, 0.18), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.50, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    OBSIDIAN_DARK  = np.array([0.11, 0.095, 0.105], dtype=np.float32)  # Deep velvety charcoal-plum obsidian
    OBSIDIAN_SHEEN = np.array([0.23, 0.205, 0.215], dtype=np.float32)  # Satin porcelain-stone highlight
    LINEN_CREAM    = np.array([0.92, 0.85, 0.72], dtype=np.float32)    # Warm sunlit ivory pleated linen
    LINEN_SHADE    = np.array([0.62, 0.53, 0.42], dtype=np.float32)    # Warm folded pleat shadow
    VISOR_BAND     = np.array([0.42, 0.35, 0.27], dtype=np.float32)    # Bronzed parchment eye-visor strip
    ORB_GOLD       = np.array([1.00, 0.96, 0.80], dtype=np.float32)    # Crisp luminous 5-dot eye orbs!
    CORD_BLACK     = np.array([0.07, 0.06, 0.065], dtype=np.float32)   # Twisted jet-black headdress cord
    IVORY_BANGLE   = np.array([0.92, 0.84, 0.68], dtype=np.float32)    # Smooth polished ivory bangles
    BIRCH_HI       = np.array([0.84, 0.72, 0.54], dtype=np.float32)    # Pale carved birch loom wood
    BIRCH_MID      = np.array([0.64, 0.50, 0.34], dtype=np.float32)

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

        seed = 1100 + idx * 37
        wrap = role in ("obsidian_skin", "obsidian_visor", "cream_linen", "black_cord", "ivory_bangle")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        weave_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 11, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 54.0, 54.0, 2, seed + 23, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.48, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "obsidian_skin":
            # Sleek matte-satin sculpted charcoal-plum obsidian porcelain body & 6 slender arms!
            t = np.clip(0.28 + 0.44 * soft_n + 0.24 * weave_n, 0.0, 1.0)
            tile_col = OBSIDIAN_DARK * (1.0 - t[..., None]) + OBSIDIAN_SHEEN * t[..., None]
            tile_col *= (0.92 + 0.14 * fine_n[..., None])
            tile_ao = np.clip(0.72 + 0.26 * soft_n, 0.42, 1.0)
            tile_rough = np.clip(0.36 + 0.14 * (1.0 - fine_n), 0.24, 0.56)
            tile_metal = np.full((h_px, w_px), 0.12, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.10 * fine_n, 0.0, 1.0)

        elif role == "obsidian_visor":
            # Sleek obsidian head with horizontal bronzed visor band & 5 CRISP LUMINOUS GOLDEN-WHITE ORB LIGHTS!
            # U=0.50 is DEAD-CENTER FRONT FACE (-Y)!
            t = np.clip(0.26 + 0.44 * soft_n + 0.22 * weave_n, 0.0, 1.0)
            skin_c = OBSIDIAN_DARK * (1.0 - t[..., None]) + OBSIDIAN_SHEEN * t[..., None]

            band_m = (1.0 - smoothstep(0.064, 0.088, np.abs(V - 0.48))) * (1.0 - smoothstep(0.21, 0.28, np.abs(U - 0.50)))
            # 5 glowing golden-white circular light orbs spaced evenly across the front visor!
            orb_us = [0.352, 0.426, 0.500, 0.574, 0.648]
            orbs = np.zeros_like(U)
            for ou in orb_us:
                d_o = np.sqrt(((U - ou) / 0.025) ** 2 + ((V - 0.48) / 0.042) ** 2)
                orbs = np.maximum(orbs, 1.0 - smoothstep(0.38, 1.00, d_o))

            visor_c = VISOR_BAND * (1.0 - orbs[..., None]) + ORB_GOLD * orbs[..., None]
            tile_col = skin_c * (1.0 - band_m[..., None]) + visor_c * band_m[..., None]
            tile_em = VISOR_BAND * (band_m * 0.12)[..., None] + ORB_GOLD * (orbs * band_m * 1.00)[..., None]
            tile_ao = np.clip(0.74 + 0.26 * band_m, 0.45, 1.0)
            tile_rough = np.clip(0.36 - 0.18 * band_m, 0.16, 0.54)
            tile_metal = np.clip(0.12 * (1.0 - band_m), 0.0, 0.20)
            tile_h = np.clip(0.50 + 0.14 * band_m + 0.18 * orbs, 0.0, 1.0)

        elif role == "cream_linen":
            # Sunlit warm cream pleated linen (diagonal sash pleats on dress, vertical pleats on flared crown & veil!)
            if name == "drape_wrap":
                pleat = 0.5 + 0.5 * np.sin((U * 8.0 + V * 6.0) * 2.0 * math.pi + 0.8 * soft_n)
            else:
                pleat = 0.5 + 0.5 * np.sin((U * 14.0) * 2.0 * math.pi + 0.6 * soft_n)
            t = np.clip(0.28 + 0.44 * pleat + 0.26 * soft_n, 0.0, 1.0)
            tile_col = LINEN_SHADE * (1.0 - t[..., None]) + LINEN_CREAM * t[..., None]
            tile_col *= (0.92 + 0.14 * fine_n[..., None])
            tile_ao = np.clip(0.56 + 0.42 * pleat, 0.34, 1.0)
            tile_rough = np.clip(0.84 - 0.08 * fine_n, 0.70, 0.94)
            tile_h = np.clip(0.38 + 0.38 * pleat + 0.12 * weave_n, 0.0, 1.0)

        elif role == "black_cord":
            # Twisted jet-black braided headdress cord!
            twist = 0.5 + 0.5 * np.sin((U * 18.0 + V * 2.0) * 2.0 * math.pi)
            tile_col = CORD_BLACK * (0.68 + 0.65 * twist[..., None])
            tile_ao = np.clip(0.42 + 0.52 * twist, 0.26, 1.0)
            tile_rough = np.clip(0.76 - 0.14 * twist, 0.52, 0.90)
            tile_h = np.clip(0.32 + 0.52 * twist, 0.0, 1.0)

        elif role == "ivory_bangle":
            # Smooth lustrous cream-ivory wrist bangles!
            t = np.clip(0.50 + 0.32 * soft_n + 0.16 * weave_n, 0.0, 1.0)
            tile_col = (IVORY_BANGLE * 0.78) * (1.0 - t[..., None]) + IVORY_BANGLE * t[..., None]
            tile_ao = np.clip(0.80 + 0.18 * soft_n, 0.55, 1.0)
            tile_rough = np.clip(0.26 + 0.10 * (1.0 - fine_n), 0.18, 0.42)
            tile_h = np.clip(0.54 + 0.08 * fine_n, 0.0, 1.0)

        elif role == "birch_wood":
            # Pale warm carved birch loom rails & upright wooden pegs!
            wood_g = fbm_2d(U, V, 18.0, 4.0, 3, seed + 19, wrap_u=False)
            t = np.clip(0.36 + 0.44 * wood_g + 0.18 * soft_n, 0.0, 1.0)
            tile_col = BIRCH_MID * (1.0 - t[..., None]) + BIRCH_HI * t[..., None]
            tile_ao = np.clip(0.68 + 0.30 * wood_g, 0.44, 1.0)
            tile_rough = np.clip(0.58 + 0.14 * (1.0 - wood_g), 0.42, 0.78)
            tile_h = np.clip(0.48 + 0.22 * wood_g, 0.0, 1.0)

        elif role == "rainbow_thread":
            # IRIDESCENT GLOWING PRISMATIC RAINBOW LIGHT-THREADS!
            meta = sm.get("meta", {})
            h0 = float(meta.get("h0", 0.0))
            h1 = float(meta.get("h1", 0.5))
            # Smooth chromatic spectrum shift along thread length V!
            dh = h1 - h0
            if dh > 0.5:
                dh -= 1.0
            elif dh < -0.5:
                dh += 1.0
            hue = (h0 + dh * V) % 1.0
            rgb = hsv_to_rgb_np(hue, s=0.88, v=1.0)
            # Subtle incandescent white-hot shimmer along core
            shimmer = 0.85 + 0.15 * np.sin(V * 24.0 + U * 6.0)
            tile_col = np.clip(rgb * shimmer[..., None], 0.0, 1.0)
            tile_em = np.clip(rgb * 0.92, 0.0, 1.0)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.22, dtype=np.float32)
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

    mat = bpy.data.materials.new("M_PrismHeddle")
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
    bsdf.inputs["Emission Strength"].default_value = 1.50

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

    world = bpy.data.worlds.new("PrismHeddle_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.52, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.20, 2.25), t, 180.0, 1.7, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.50), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 135.0, 1.7, (0.98, 0.96, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.40), t,  95.0, 1.6, (1.0, 0.96, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="prism_heddle_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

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

    # Matched 3/4 (matches prism_heddle.jpg graceful 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.65, -1.92, 0.78), (0.00, 0.00, 0.50), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -2.02, 0.58), (0.00, 0.00, 0.50), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.25,  1.50, 0.88), (0.00, 0.00, 0.50), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original prism_heddle in attic.glb"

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
    orig_obj.name = "prism_heddle_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.90, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.88),               (2.9, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.55, 1.18),               (2.9, 0.05, 1.48), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(24, 18, 38), outline=(170, 128, 255))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(248, 244, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (prism_heddle.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 16, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(170, 120, 255), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(248, 244, 255), font=f_title)
    draw.text((16, 42), sub, fill=(208, 190, 244), font=f_sub)

    row_specs = [
        ("COLOR", (118, 66, 186), 0),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 26, 42))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(238, 234, 246), font=f_lbl)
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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_prism_heddle_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 obsidian, linen, birch & prismatic rainbow PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_PrismHeddle OPAQUE PBR & exporting GLB...")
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
        "home": "charms",
        "source_pack": "scenery/attic.glb",
        "max_m": 0.774,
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
        "material_names": ["M_PrismHeddle"],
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
