#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Wheelward (`wheelward`)
Gallery Source #298 · Home: `optics` (`scenery/station.glb`, max_m: 1.022, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,200 tris vs 5,381 raw -> ~59.1% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 77 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Serene cracked-porcelain sun-face medallion (`face_hub`) with planar-mapped front facial features
    (almond eyes, sculpted nose shadow, gentle smile, fine crimson-brown porcelain crackle veins)
  - Notched tarnished-gold antique-brass bezel ring (`bezel_ring`) studded with 9 radial brass gear-lugs
    (`lug_0..8`)
  - Organic crimson-maroon fleshy tendon/viscera collar (`tendon_ring`) nestled between the 9 arm roots
  - Concentric antique-brass astrolabe frame (`outer_ring`, `mid_ring`, 9 radial brass spokes `spoke_0..8`)
  - 9 radiating pale veined-flesh arms & open cupped palms (`arm_0..8`) with 36 sculpted splayed 3D fingers
    (`finger_0..35`, 4 splayed fingers per hand)
  - 9 glowing iridescent rainbow spectral prism orbs (`orb_0..8`) nestled dead-center in every open palm!
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Canonical -Y facing (+Z glTF), Z_min == 0.0, max_extent == 1.0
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/wheelward"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/wheelward.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "wheelward"
DISPLAY_NAME = "Wheelward"
GALLERY_NUM = 298
CATEGORY = "Optics"
ORIGINAL_RAW_TRIS = 5381
ORIGINAL_DIMS_BLENDER = [0.8283, 0.6223, 1.0000]
TEX_RES = 1024
BLEED_PX = 6
N_ARMS = 9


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


def hsv_to_rgb_np(h: np.ndarray, s: float = 0.90, v: float = 1.0) -> np.ndarray:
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


# ---------------------------------------------------------------------------
# UV Atlas Layout & Strict 6px Gutter Verification (77 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {}

    def add_row(names, v0, v1, gap=0.014):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 1 (v: 0.720..0.988): hero porcelain sun-face medallion + concentric brass rings + crimson tendon collar
    layout["face_hub"]    = (0.012, 0.720, 0.370, 0.988)
    layout["outer_ring"]  = (0.386, 0.720, 0.525, 0.988)
    layout["mid_ring"]    = (0.541, 0.720, 0.680, 0.988)
    layout["bezel_ring"]  = (0.696, 0.720, 0.835, 0.988)
    layout["tendon_ring"] = (0.851, 0.720, 0.988, 0.988)

    # Row 2 (v: 0.560..0.704): 9 radiating veined-flesh arms & open palms
    add_row([f"arm_{i}" for i in range(N_ARMS)], 0.560, 0.704, gap=0.014)

    # Row 3 (v: 0.430..0.544): 9 glowing spectral rainbow prism palm orbs
    add_row([f"orb_{i}" for i in range(N_ARMS)], 0.430, 0.544, gap=0.014)

    # Row 4 (v: 0.335..0.415): 9 radial antique-brass astrolabe spokes
    add_row([f"spoke_{i}" for i in range(N_ARMS)], 0.335, 0.415, gap=0.014)

    # Row 5 (v: 0.245..0.320): 9 notched antique-brass bezel gear-lugs
    add_row([f"lug_{i}" for i in range(N_ARMS)], 0.245, 0.320, gap=0.014)

    # Rows 6-8 (3 x 12 = 36 splayed 3D fingers across all 9 hands!)
    add_row([f"finger_{i}" for i in range(0, 12)], 0.165, 0.230, gap=0.014)
    add_row([f"finger_{i}" for i in range(12, 24)], 0.088, 0.150, gap=0.014)
    add_row([f"finger_{i}" for i in range(24, 36)], 0.012, 0.073, gap=0.014)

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

    def add_wheel_torus(
        self,
        name: str,
        role: str,
        center: Vector,
        major_r: float,
        minor_r_rad: float,
        minor_r_y: float,
        segs_u: int = 18,
        segs_v: int = 4,
        ang_v_offset: float = 0.785398,
        lumpy_amp: float = 0.0,
        flat_all: bool = True,
    ):
        """Concentric wheel ring in the XZ plane (axis along Y)."""
        loops = []
        for i in range(segs_u):
            th = 2.0 * math.pi * (i / segs_u)
            rad_dir = Vector((math.cos(th), 0.0, math.sin(th)))
            lump = 1.0 + lumpy_amp * math.sin(th * N_ARMS)
            c_i = center + rad_dir * major_r
            loop = []
            for j in range(segs_v):
                ph = ang_v_offset + 2.0 * math.pi * (j / segs_v)
                loop.append(
                    c_i
                    + rad_dir * (minor_r_rad * lump * math.cos(ph))
                    + Vector((0.0, minor_r_y * lump * math.sin(ph), 0.0))
                )
            loops.append(loop)
        self.add_closed_loop_ring(name, role, loops, flat_all=flat_all)

    def add_planar_medallion(
        self,
        name: str,
        role: str,
        center: Vector,
        radius: float,
        front_bulge: float,
        back_bulge: float,
        n_seg: int = 16,
    ):
        """
        Watertight lenticular sun-face medallion facing straight -Y!
        Front dome maps planar (X, Z) cleanly onto U in [0.04..0.52], V in [0.06..0.94] -> ZERO polar distortion!
        Back dome maps cleanly onto U in [0.56..0.96], V in [0.06..0.94] -> ZERO UV overlap!
        """
        pts = []
        # 0: front center pole (-Y)
        pts.append(center + Vector((0.0, -front_bulge, 0.0)))
        # Ring 1 (r = 0.55 R, front mid-dome): indices 1..n_seg
        for s in range(n_seg):
            a = 2.0 * math.pi * (s / n_seg)
            pts.append(center + Vector((0.55 * radius * math.cos(a), -front_bulge * 0.72, 0.55 * radius * math.sin(a))))
        # Ring 2 (r = 1.00 R, rim equator): indices 1+n_seg .. 2*n_seg
        for s in range(n_seg):
            a = 2.0 * math.pi * (s / n_seg)
            pts.append(center + Vector((radius * math.cos(a), 0.0, radius * math.sin(a))))
        # Ring 3 (r = 0.55 R, back mid-dome): indices 1+2*n_seg .. 3*n_seg
        for s in range(n_seg):
            a = 2.0 * math.pi * (s / n_seg)
            pts.append(center + Vector((0.55 * radius * math.cos(a), +back_bulge * 0.72, 0.55 * radius * math.sin(a))))
        # Back center pole (+Y): index 1+3*n_seg
        idx_back = len(pts)
        pts.append(center + Vector((0.0, +back_bulge, 0.0)))

        def uv_front(x_norm: float, z_norm: float):
            return (0.28 + 0.22 * x_norm, 0.50 + 0.42 * z_norm)

        def uv_back(x_norm: float, z_norm: float):
            return (0.76 + 0.18 * x_norm, 0.50 + 0.40 * z_norm)

        tris, uvs, smooth = [], [], []
        # Front center fan (facing -Y: outward normal points -Y -> CCW viewed from -Y: 0 -> r1[s] -> r1[sn])
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            a0, a1 = 2.0 * math.pi * (s / n_seg), 2.0 * math.pi * (sn / n_seg)
            i1a, i1b = 1 + s, 1 + sn
            tris.append((0, i1a, i1b))
            uvs.append((uv_front(0.0, 0.0), uv_front(0.55 * math.cos(a0), 0.55 * math.sin(a0)), uv_front(0.55 * math.cos(a1), 0.55 * math.sin(a1))))
            smooth.append(True)

            # Front mid-ring to equator
            i2a, i2b = 1 + n_seg + s, 1 + n_seg + sn
            uf1a = uv_front(0.55 * math.cos(a0), 0.55 * math.sin(a0))
            uf1b = uv_front(0.55 * math.cos(a1), 0.55 * math.sin(a1))
            uf2a = uv_front(math.cos(a0), math.sin(a0))
            uf2b = uv_front(math.cos(a1), math.sin(a1))
            tris.append((i1a, i2a, i2b)); uvs.append((uf1a, uf2a, uf2b)); smooth.append(True)
            tris.append((i1a, i2b, i1b)); uvs.append((uf1a, uf2b, uf1b)); smooth.append(True)

            # Equator to back mid-ring
            i3a, i3b = 1 + 2 * n_seg + s, 1 + 2 * n_seg + sn
            ub2a = uv_back(math.cos(a0), math.sin(a0))
            ub2b = uv_back(math.cos(a1), math.sin(a1))
            ub3a = uv_back(0.55 * math.cos(a0), 0.55 * math.sin(a0))
            ub3b = uv_back(0.55 * math.cos(a1), 0.55 * math.sin(a1))
            tris.append((i2a, i3a, i3b)); uvs.append((ub2a, ub3a, ub3b)); smooth.append(True)
            tris.append((i2a, i3b, i2b)); uvs.append((ub2a, ub3b, ub2b)); smooth.append(True)

            # Back center fan
            tris.append((i3a, idx_back, i3b))
            uvs.append((ub3a, uv_back(0.0, 0.0), ub3b))
            smooth.append(True)

        self._add_shell(name, role, pts, tris, uvs, smooth)

    def add_prism_orb(self, name: str, role: str, center: Vector, radius: float, n_seg: int = 8, n_rings: int = 4, hue_offset: float = 0.0):
        """Luminous spectral rainbow prism lens orb aligned along Y so the spectral pinwheel faces straight -Y!"""
        rings = []
        for r in range(1, n_rings):
            ph = -0.5 * math.pi + math.pi * (r / n_rings)  # -pi/2 (-Y front pole!) -> +pi/2 (+Y back pole)
            cp, sp = math.cos(ph), math.sin(ph)
            ring = []
            for s in range(n_seg):
                th = 2.0 * math.pi * (s / n_seg)
                ring.append(center + Vector((radius * cp * math.cos(th), radius * sp, radius * cp * math.sin(th))))
            rings.append(ring)
        self.add_lofted_tube(
            name, role, rings,
            c_bot_override=center + Vector((0.0, -radius, 0.0)),  # front pole facing straight -Y!
            c_top_override=center + Vector((0.0, +radius, 0.0)),
            flat_caps=False, flat_all=False, cap_uv_band=0.06,
            meta={"hue_offset": hue_offset},
        )


def build_straight_box_bar(mb: MeshBuilder, name: str, role: str, p0: Vector, p1: Vector, w_tan: float, w_y: float):
    """Crisp 4-sided chamfered antique-brass radial spoke / gear lug (16 tris)."""
    d = (p1 - p0).normalized()
    y_dir = Vector((0.0, 1.0, 0.0))
    t_dir = d.cross(y_dir).normalized()
    rings = []
    for pt in (p0, p1):
        ring = [
            pt - t_dir * w_tan - y_dir * w_y,
            pt + t_dir * w_tan - y_dir * w_y,
            pt + t_dir * w_tan + y_dir * w_y,
            pt - t_dir * w_tan + y_dir * w_y,
        ]
        rings.append(ring)
    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=p0 - d * 0.002,
        c_top_override=p1 + d * 0.002,
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )


def build_finger_prong(mb: MeshBuilder, name: str, role: str, p0: Vector, p1: Vector, rad0: float, rad1: float):
    """Lean 3-sided watertight sculpted splayed finger (12 tris!)."""
    d = (p1 - p0).normalized()
    y_dir = Vector((0.0, 1.0, 0.0))
    t_dir = d.cross(y_dir).normalized()
    rings = []
    for pt, rad in ((p0, rad0), (p1, rad1)):
        ring = []
        for s in range(3):
            ang = 2.0 * math.pi * (s / 3.0) + 0.5236
            ring.append(pt + t_dir * (rad * math.cos(ang)) + y_dir * (rad * 0.85 * math.sin(ang)))
        rings.append(ring)
    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=p0 - d * 0.004,
        c_top_override=p1 + d * 0.005,
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )


# ---------------------------------------------------------------------------
# Sculpt Wheelward Geometry (Canonical -Y facing, 9-armed optics sun-wheel!)
# ---------------------------------------------------------------------------
def build_wheelward_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    wheel_ctr = Vector((0.0, 0.0, 0.500))

    # 1. SERENE CRACKED-PORCELAIN SUN-FACE MEDALLION (`face_hub`) — Facing straight -Y!
    mb.add_planar_medallion(
        "face_hub", "porcelain_face",
        center=wheel_ctr + Vector((0.0, -0.020, 0.0)),
        radius=0.145, front_bulge=0.072, back_bulge=0.048,
        n_seg=16,
    )

    # 2. NOTCHED ANTIQUE-BRASS BEZEL RING (`bezel_ring`) + 9 RADIAL BRASS GEAR-LUGS (`lug_0..8`)!
    mb.add_wheel_torus(
        "bezel_ring", "antique_brass",
        center=wheel_ctr + Vector((0.0, -0.022, 0.0)),
        major_r=0.146, minor_r_rad=0.022, minor_r_y=0.026,
        segs_u=18, segs_v=4, flat_all=True,
    )
    for k in range(N_ARMS):
        th = math.radians(90.0 - k * (360.0 / N_ARMS))  # aligned with all 9 arms!
        r_dir = Vector((math.cos(th), 0.0, math.sin(th)))
        p0 = wheel_ctr + Vector((0.0, -0.024, 0.0)) + r_dir * 0.125
        p1 = wheel_ctr + Vector((0.0, -0.024, 0.0)) + r_dir * 0.190
        build_straight_box_bar(mb, f"lug_{k}", "antique_brass", p0, p1, w_tan=0.019, w_y=0.028)

    # 3. ORGANIC CRIMSON-MAROON FLESHY TENDON/VISCERA COLLAR (`tendon_ring`)!
    mb.add_wheel_torus(
        "tendon_ring", "crimson_tendon",
        center=wheel_ctr + Vector((0.0, +0.008, 0.0)),
        major_r=0.205, minor_r_rad=0.058, minor_r_y=0.042,
        segs_u=18, segs_v=4, lumpy_amp=0.16, flat_all=False,
    )

    # 4. CONCENTRIC ANTIQUE-BRASS ASTROLABE WHEEL FRAME (`outer_ring`, `mid_ring`, `spoke_0..8`)!
    # Seated neatly behind the radiating flesh arms (`Y = +0.024`)!
    mb.add_wheel_torus(
        "outer_ring", "antique_brass",
        center=wheel_ctr + Vector((0.0, +0.024, 0.0)),
        major_r=0.415, minor_r_rad=0.026, minor_r_y=0.030,
        segs_u=18, segs_v=4, flat_all=True,
    )
    mb.add_wheel_torus(
        "mid_ring", "antique_brass",
        center=wheel_ctr + Vector((0.0, +0.024, 0.0)),
        major_r=0.295, minor_r_rad=0.017, minor_r_y=0.022,
        segs_u=18, segs_v=4, flat_all=True,
    )
    # 9 Radial Brass Astrolabe Spokes offset halfway between the 9 arms (`20° + k * 40°`)!
    for k in range(N_ARMS):
        th = math.radians(90.0 - (k + 0.5) * (360.0 / N_ARMS))
        r_dir = Vector((math.cos(th), 0.0, math.sin(th)))
        p0 = wheel_ctr + Vector((0.0, +0.022, 0.0)) + r_dir * 0.135
        p1 = wheel_ctr + Vector((0.0, +0.022, 0.0)) + r_dir * 0.418
        build_straight_box_bar(mb, f"spoke_{k}", "antique_brass", p0, p1, w_tan=0.015, w_y=0.020)

    # 5. NINE RADIATING VEINED-FLESH ARMS + OPEN CUPPED PALMS (`arm_0..8`), 36 SPLAYED FINGERS & 9 RAINBOW PRISM ORBS!
    finger_idx = 0
    for k in range(N_ARMS):
        th = math.radians(90.0 - k * (360.0 / N_ARMS))  # arm 0 straight UP (12 o'clock)!
        r_dir = Vector((math.cos(th), 0.0, math.sin(th)))
        t_dir = Vector((-math.sin(th), 0.0, math.cos(th)))  # tangent CCW in XZ
        y_dir = Vector((0.0, 1.0, 0.0))

        # Sculpted arm from bezel root (r=0.14) -> slender wrist (r=0.32) -> wide open palm (r=0.415)!
        arm_stations = [
            # (r_dist, y_off, w_tan, w_y)
            (0.140, -0.008, 0.056, 0.036),  # 0: broad muscular root overlapping bezel & tendon_ring
            (0.255, -0.005, 0.042, 0.030),  # 1: slender veined forearm
            (0.345, -0.004, 0.036, 0.026),  # 2: wrist crossing outer brass wheel rim!
            (0.418, -0.008, 0.058, 0.024),  # 3: broad flattened open palm cradling glowing rainbow prism orb!
        ]
        arm_rings = []
        n_seg_a = 6
        for r_d, y_o, wt, wy in arm_stations:
            c_pt = wheel_ctr + r_dir * r_d + y_dir * y_o
            ring = []
            for s in range(n_seg_a):
                ang = 2.0 * math.pi * (s / n_seg_a)
                ring.append(c_pt + t_dir * (wt * math.cos(ang)) + y_dir * (wy * math.sin(ang)))
            arm_rings.append(ring)
        palm_top = wheel_ctr + r_dir * 0.432 + y_dir * (-0.008)
        mb.add_lofted_tube(
            f"arm_{k}", "veined_flesh", arm_rings,
            c_bot_override=wheel_ctr + r_dir * 0.130 + y_dir * (-0.008),
            c_top_override=palm_top,
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

        # 4 Sculpted Splayed 3D Fingers radiating cleanly from each open palm (thumb + index + middle + pinky)!
        palm_base = wheel_ctr + r_dir * 0.405 + y_dir * (-0.008)
        f_layout = [
            # (tan_off, spread_deg, length, r0, r1)
            (-0.042, -34.0, 0.088, 0.014, 0.006),  # Thumb splayed out
            (-0.018, -10.0, 0.106, 0.013, 0.006),  # Index finger
            (+0.012, +10.0, 0.112, 0.013, 0.006),  # Middle finger (tallest!)
            (+0.038, +28.0, 0.092, 0.012, 0.005),  # Ring/pinky finger
        ]
        for t_off, sp_deg, flen, fr0, fr1 in f_layout:
            sa = math.radians(sp_deg)
            f_dir = (r_dir * math.cos(sa) + t_dir * math.sin(sa)).normalized()
            p0 = palm_base + t_dir * t_off + r_dir * 0.008
            p1 = p0 + f_dir * flen + y_dir * (-0.008)  # subtle cupped forward curve!
            build_finger_prong(mb, f"finger_{finger_idx}", "veined_flesh", p0, p1, fr0, fr1)
            finger_idx += 1

        # GLOWING IRIDESCENT RAINBOW PRISM ORB (`orb_0..8`) NESTLED DEAD-CENTER IN EVERY OPEN PALM!
        orb_ctr = wheel_ctr + r_dir * 0.408 + y_dir * (-0.032)
        mb.add_prism_orb(
            f"orb_{k}", "rainbow_orb",
            center=orb_ctr, radius=0.036, n_seg=8, n_rings=4,
            hue_offset=(k / N_ARMS),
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
# Procedural 4x1024x1024 Porcelain Sun-Face, Tarnished Brass, Veined Flesh & Rainbow Orbs Baker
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
    Paint 4x1024x1024 serene cracked-porcelain sun-face, tarnished antique gold/brass astrolabe frame,
    organic crimson-maroon fleshy tendons, pale veined sculptural arms/hands, and glowing rainbow palm orbs!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.62, 0.54, 0.46), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.55, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    PORC_LIGHT    = np.array([0.840, 0.775, 0.695], dtype=np.float32)  # Pale antique ivory porcelain/stone
    PORC_SHADE    = np.array([0.580, 0.495, 0.425], dtype=np.float32)  # Soft facial cheek/nose modeling shadow
    VEIN_RUST     = np.array([0.420, 0.165, 0.130], dtype=np.float32)  # Fine reddish-brown porcelain crackle veins
    EYE_DARK      = np.array([0.105, 0.075, 0.070], dtype=np.float32)  # Deep serene almond eye lash/pupil
    EYE_IRIS      = np.array([0.410, 0.445, 0.415], dtype=np.float32)  # Calm slate-hazel iris
    LIP_TONE      = np.array([0.560, 0.375, 0.315], dtype=np.float32)  # Gentle serene rose-terracotta lips
    BRASS_DARK    = np.array([0.360, 0.245, 0.095], dtype=np.float32)  # Patinated antique-bronze crevice
    BRASS_GOLD    = np.array([0.820, 0.640, 0.255], dtype=np.float32)  # Warm tarnished antique-gold astrolabe!
    TENDON_DEEP   = np.array([0.240, 0.075, 0.085], dtype=np.float32)  # Deep crimson viscera crevice
    TENDON_GLOSS  = np.array([0.580, 0.235, 0.220], dtype=np.float32)  # Organic shiny rose-crimson tendon
    FLESH_PALE    = np.array([0.785, 0.695, 0.620], dtype=np.float32)  # Pale weathered sculptural arm flesh
    FLESH_SHADE   = np.array([0.540, 0.435, 0.380], dtype=np.float32)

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

        seed = 1900 + idx * 29
        wrap = role in ("antique_brass", "crimson_tendon", "veined_flesh", "rainbow_orb")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        weave_n = fbm_2d(U, V, 20.0, 20.0, 2, seed + 11, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 23, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.56, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "porcelain_face":
            # Planar front sun-face mapped onto U in [0.06..0.50], V in [0.08..0.92], center = (0.28, 0.50)!
            # Back dome mapped onto U in [0.58..0.94] -> tarnished antique-brass medallion backing!
            is_front = 1.0 - smoothstep(0.52, 0.55, U)
            fx = (U - 0.28) / 0.22  # -1..+1 across face width!
            fz = (V - 0.50) / 0.42  # -1..+1 across face height!
            r_face = np.sqrt(fx * fx + fz * fz)

            # Base antique porcelain with soft spherical face shading & perimeter-weighted reddish-brown crackle veins!
            t_p = np.clip(0.42 + 0.36 * (1.0 - np.clip(r_face, 0.0, 1.0)) + 0.20 * soft_n, 0.0, 1.0)
            face_c = PORC_SHADE * (1.0 - t_p[..., None]) + PORC_LIGHT * t_p[..., None]

            # Delicate crackle veins strongest on forehead/temples/cheeks, softer over central eyes/nose/mouth
            vn1 = fbm_2d(U * 1.4, V * 1.4, 10.0, 10.0, 3, seed + 51, wrap_u=False)
            crackle_raw = 1.0 - smoothstep(0.015, 0.045, np.abs(vn1 - 0.50))
            crackle = crackle_raw * (0.22 + 0.78 * smoothstep(0.36, 0.78, r_face))
            face_c = face_c * (1.0 - 0.42 * crackle[..., None]) + VEIN_RUST * (0.42 * crackle[..., None])

            # Serene Renaissance almond eyes (`fx = +-0.34, fz = +0.16`) with socket modeling, iris & dark pupil!
            socket = np.zeros_like(U)
            sclera = np.zeros_like(U)
            iris = np.zeros_like(U)
            pupil = np.zeros_like(U)
            liner = np.zeros_like(U)
            brows = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                ex = (fx - sgn * 0.34) / 0.23
                ez = (fz - 0.16) / 0.115
                d_eye = np.sqrt(ex * ex + ez * ez)
                d_sock = np.sqrt(((fx - sgn * 0.34) / 0.30) ** 2 + ((fz - 0.18) / 0.18) ** 2)
                socket = np.maximum(socket, 1.0 - smoothstep(0.45, 1.15, d_sock))
                sclera = np.maximum(sclera, 1.0 - smoothstep(0.72, 1.00, d_eye))
                d_ir = np.sqrt(((fx - sgn * 0.34) / 0.105) ** 2 + ((fz - 0.155) / 0.10) ** 2)
                iris = np.maximum(iris, 1.0 - smoothstep(0.62, 0.96, d_ir))
                d_pup = np.sqrt(((fx - sgn * 0.34) / 0.048) ** 2 + ((fz - 0.155) / 0.048) ** 2)
                pupil = np.maximum(pupil, 1.0 - smoothstep(0.55, 0.92, d_pup))
                # Upper eyelid dark crease & lashes + subtle lower rim
                lid_z = 0.16 + 0.100 * np.sqrt(np.maximum(0.0, 1.0 - np.clip(ex, -1.0, 1.0) ** 2))
                low_z = 0.16 - 0.085 * np.sqrt(np.maximum(0.0, 1.0 - np.clip(ex, -1.0, 1.0) ** 2))
                liner = np.maximum(liner, (1.0 - smoothstep(0.92, 1.14, np.abs(ex))) * (1.0 - smoothstep(0.016, 0.040, np.abs(fz - lid_z))))
                liner = np.maximum(liner, 0.45 * (1.0 - smoothstep(0.85, 1.05, np.abs(ex))) * (1.0 - smoothstep(0.010, 0.024, np.abs(fz - low_z))))
                # Graceful arched eyebrows above eyes
                br_z = 0.33 + 0.060 * (1.0 - np.clip(ex * 0.85, -1.0, 1.0) ** 2)
                brows = np.maximum(brows, (1.0 - smoothstep(0.92, 1.15, np.abs(ex * 0.85))) * (1.0 - smoothstep(0.016, 0.040, np.abs(fz - br_z))))

            # Sculpted nose bridge highlight, lateral bridge shadow & nostril crease (`fx ~ 0, fz in -0.16..+0.22`)
            nose_hi = (1.0 - smoothstep(0.04, 0.11, np.abs(fx))) * smoothstep(-0.18, -0.05, fz) * (1.0 - smoothstep(0.16, 0.28, fz))
            nose_sh = (1.0 - smoothstep(0.05, 0.15, np.abs(np.abs(fx) - 0.095))) * smoothstep(-0.18, -0.04, fz) * (1.0 - smoothstep(0.14, 0.24, fz))
            nostril_sh = (1.0 - smoothstep(0.06, 0.16, np.abs(fx))) * (1.0 - smoothstep(0.025, 0.065, np.abs(fz + 0.17)))

            # Gentle calm Mona-Lisa smiling lips (`fx in -0.29..+0.29, fz ~ -0.35`)!
            mx = fx / 0.29
            smile_z = -0.36 + 0.060 * (mx * mx)
            in_m = 1.0 - smoothstep(0.85, 1.08, np.abs(mx))
            lip_full = in_m * (1.0 - smoothstep(0.040, 0.082, np.abs(fz - smile_z)))
            lip_line = in_m * (1.0 - smoothstep(0.010, 0.026, np.abs(fz - smile_z)))
            chin_sh = in_m * (1.0 - smoothstep(0.025, 0.070, np.abs(fz - (smile_z - 0.095))))

            face_c = face_c * (1.0 - 0.34 * socket[..., None]) + PORC_SHADE * (0.34 * socket[..., None])
            face_c = face_c * (1.0 - 0.26 * nose_sh[..., None]) + PORC_SHADE * (0.26 * nose_sh[..., None])
            face_c = face_c * (1.0 - 0.34 * nostril_sh[..., None]) + PORC_SHADE * (0.34 * nostril_sh[..., None])
            face_c = face_c * (1.0 - 0.26 * chin_sh[..., None]) + PORC_SHADE * (0.26 * chin_sh[..., None])
            face_c = np.clip(face_c + (PORC_LIGHT - face_c) * (0.30 * nose_hi[..., None]), 0.0, 1.0)
            face_c = face_c * (1.0 - 0.68 * brows[..., None]) + (PORC_SHADE * 0.58) * (0.68 * brows[..., None])
            face_c = face_c * (1.0 - 0.82 * sclera[..., None]) + np.array([0.90, 0.87, 0.82], dtype=np.float32) * (0.82 * sclera[..., None])
            face_c = face_c * (1.0 - 0.90 * iris[..., None]) + EYE_IRIS * (0.90 * iris[..., None])
            face_c = face_c * (1.0 - 0.92 * pupil[..., None]) + EYE_DARK * (0.92 * pupil[..., None])
            face_c = face_c * (1.0 - 0.92 * liner[..., None]) + EYE_DARK * (0.92 * liner[..., None])
            face_c = face_c * (1.0 - 0.76 * lip_full[..., None]) + LIP_TONE * (0.76 * lip_full[..., None])
            face_c = face_c * (1.0 - 0.86 * lip_line[..., None]) + EYE_DARK * (0.86 * lip_line[..., None])

            # Tarnished antique-brass back medallion plate for the back half!
            b_t = np.clip(0.28 + 0.50 * soft_n + 0.20 * weave_n, 0.0, 1.0)
            back_c = BRASS_DARK * (1.0 - b_t[..., None]) + BRASS_GOLD * b_t[..., None]

            tile_col = back_c * (1.0 - is_front[..., None]) + face_c * is_front[..., None]
            tile_ao = np.clip((0.70 + 0.26 * soft_n - 0.22 * socket - 0.28 * liner - 0.24 * lip_line) * is_front + (0.65 + 0.30 * soft_n) * (1.0 - is_front), 0.26, 1.0)
            tile_rough = np.clip((0.46 - 0.18 * iris - 0.10 * pupil + 0.12 * crackle) * is_front + (0.34 + 0.20 * (1.0 - soft_n)) * (1.0 - is_front), 0.16, 0.78)
            tile_metal = np.clip(0.84 * (1.0 - is_front), 0.0, 0.90)
            tile_h = np.clip((0.50 + 0.16 * nose_hi + 0.14 * lip_full - 0.16 * socket - 0.18 * crackle - 0.20 * liner) * is_front + (0.48 + 0.18 * weave_n) * (1.0 - is_front), 0.0, 1.0)

        elif role == "antique_brass":
            # Patinated tarnished antique-gold astrolabe wheel rims, gear-lugs & spokes!
            patina = fbm_2d(U, V, 12.0, 12.0, 3, seed + 17, wrap_u=wrap)
            t = np.clip(0.24 + 0.56 * patina + 0.18 * fine_n, 0.0, 1.0)
            tile_col = BRASS_DARK * (1.0 - t[..., None]) + BRASS_GOLD * t[..., None]
            tile_ao = np.clip(0.62 + 0.36 * patina, 0.34, 1.0)
            tile_rough = np.clip(0.28 + 0.26 * (1.0 - patina), 0.18, 0.62)
            tile_metal = np.clip(0.88 - 0.14 * (1.0 - patina), 0.66, 0.94)
            tile_h = np.clip(0.46 + 0.24 * patina + 0.10 * fine_n, 0.0, 1.0)

        elif role == "crimson_tendon":
            # Organic glistening deep crimson-maroon viscera & sinew collar nestled between arm roots!
            cord = 0.5 + 0.5 * np.sin((U * 27.0 + V * 6.0 + 1.4 * soft_n) * 2.0 * math.pi)
            t = np.clip(0.18 + 0.58 * cord + 0.22 * weave_n, 0.0, 1.0)
            tile_col = TENDON_DEEP * (1.0 - t[..., None]) + TENDON_GLOSS * t[..., None]
            tile_ao = np.clip(0.42 + 0.54 * cord, 0.24, 1.0)
            tile_rough = np.clip(0.28 + 0.18 * (1.0 - cord), 0.18, 0.52)
            tile_h = np.clip(0.30 + 0.52 * cord + 0.10 * fine_n, 0.0, 1.0)

        elif role == "veined_flesh":
            # Pale antique-stone/sculptural flesh arms & fingers with fine reddish-brown crackle veins!
            t = np.clip(0.32 + 0.44 * soft_n + 0.22 * weave_n, 0.0, 1.0)
            tile_col = FLESH_SHADE * (1.0 - t[..., None]) + FLESH_PALE * t[..., None]
            vn = fbm_2d(U, V * 1.6, 8.0, 10.0, 3, seed + 41, wrap_u=wrap)
            crackle = 1.0 - smoothstep(0.015, 0.045, np.abs(vn - 0.50))
            tile_col = tile_col * (1.0 - 0.50 * crackle[..., None]) + VEIN_RUST * (0.50 * crackle[..., None])
            # Crimson fleshy root shadow near V < 0.16 on arms!
            if name.startswith("arm_"):
                root_m = 1.0 - smoothstep(0.04, 0.20, V)
                tile_col = tile_col * (1.0 - 0.55 * root_m[..., None]) + TENDON_GLOSS * (0.55 * root_m[..., None])
            tile_ao = np.clip(0.58 + 0.38 * soft_n - 0.22 * crackle, 0.30, 1.0)
            tile_rough = np.clip(0.56 + 0.16 * (1.0 - fine_n), 0.40, 0.78)
            tile_h = np.clip(0.48 + 0.16 * weave_n - 0.20 * crackle, 0.0, 1.0)

        elif role == "rainbow_orb":
            # LUMINOUS IRIDESCENT RAINBOW SPECTRAL PRISM PINWHEEL ORBS IN EVERY PALM!
            # U wraps 0..1 around the front -Y pole -> smooth 360-degree rainbow wheel facing straight at viewer!
            meta = sm.get("meta", {})
            h_off = float(meta.get("hue_offset", 0.0))
            hue = (U + h_off + 0.12 * V) % 1.0
            rgb = hsv_to_rgb_np(hue, s=0.86, v=1.0)
            # Soft pearlescent incandescent white-hot lens core at front pole (V ~ 0.0..0.28)!
            core = 1.0 - smoothstep(0.04, 0.28, V)
            rgb_pearl = rgb * (1.0 - 0.52 * core[..., None]) + np.ones_like(rgb) * (0.52 * core[..., None])
            tile_col = np.clip(rgb_pearl, 0.0, 1.0)
            tile_em = np.clip(rgb_pearl * 0.90, 0.0, 1.0)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.14, dtype=np.float32)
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

    mat = bpy.data.materials.new("M_Wheelward")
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


def to_rec709_grayscale(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def setup_studio_scene(res_x: int = 440, res_y: int = 440, samples: int = 24):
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
    scene.render.film_transparent = False

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    wn = world.node_tree.nodes
    wn.clear()
    out_w = wn.new("ShaderNodeOutputWorld")
    bg_cam = wn.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_lit = wn.new("ShaderNodeBackground")
    bg_lit.inputs["Color"].default_value = (0.58, 0.60, 0.63, 1.0)
    bg_lit.inputs["Strength"].default_value = 0.60
    lp = wn.new("ShaderNodeLightPath")
    mix_s = wn.new("ShaderNodeMixShader")
    world.node_tree.links.new(lp.outputs["Is Camera Ray"], mix_s.inputs["Fac"])
    world.node_tree.links.new(bg_lit.outputs["Background"], mix_s.inputs[1])
    world.node_tree.links.new(bg_cam.outputs["Background"], mix_s.inputs[2])
    world.node_tree.links.new(mix_s.outputs["Shader"], out_w.inputs["Surface"])

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = loc
        direction = Vector(target) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return lo

    add_area("Key", (-1.85, -2.05, 2.35), (0.0, 0.0, 0.50), 255.0, 1.85, (1.00, 0.97, 0.92))
    add_area("Fill", (2.10, -1.55, 1.55), (0.0, 0.0, 0.50), 120.0, 2.30, (0.93, 0.96, 1.00))
    add_area("Rim", (0.25, 2.25, 2.15), (0.0, 0.0, 0.50), 185.0, 1.80, (0.98, 0.98, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 52.0
    cam_o = bpy.data.objects.new("Cam", cam_d)
    bpy.context.collection.objects.link(cam_o)
    scene.camera = cam_o
    return scene, cam_o


def aim_camera(cam_o, loc, target):
    cam_o.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    cam_o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_bopis_cart_comparison(new_glb: Path, out_png: Path, res: int = 440):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene, cam_o = setup_studio_scene(res_x=res, res_y=res, samples=22)

    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = [o for o in bpy.data.objects if MODEL_ID in o.name.lower()]
    orig_roots = [o for o in orig_objs if not o.parent or MODEL_ID not in o.parent.name.lower()]

    def collect_desc(obj):
        out = [obj]
        for c in obj.children:
            out.extend(collect_desc(c))
        return out

    keep = set()
    for r in orig_roots:
        keep.update(collect_desc(r))
    for o in list(bpy.data.objects):
        if o.type in ("MESH", "EMPTY") and o not in keep:
            bpy.data.objects.remove(o, do_unlink=True)

    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in keep:
        if o.type == "MESH":
            eo = o.evaluated_get(deps)
            m = eo.to_mesh()
            mw = eo.matrix_world
            for v in m.vertices:
                pts.append(mw @ v.co)
            eo.to_mesh_clear()
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    mx = max(ext.x, ext.y, ext.z)
    cx, cy, z0 = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y), bmin.z

    orig_parent = bpy.data.objects.new("OrigNorm", None)
    bpy.context.collection.objects.link(orig_parent)
    for r in orig_roots:
        mw = r.matrix_world.copy()
        r.parent = orig_parent
        r.matrix_parent_inverse = orig_parent.matrix_world.inverted()
        r.matrix_world = mw

    shelf_z = 0.50
    toy_scale = 1.022  # Optics max_m = 1.022m!
    orig_parent.scale = (toy_scale / mx, toy_scale / mx, toy_scale / mx)
    orig_parent.location = (-0.64 - cx * (toy_scale / mx), -cy * (toy_scale / mx), shelf_z - z0 * (toy_scale / mx))

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before]
    new_roots = [o for o in new_objs if o.parent is None]
    for r in new_roots:
        r.scale = (toy_scale, toy_scale, toy_scale)
        r.location = (+0.64, 0.0, shelf_z)

    def add_shelf_slab(name, loc, scale, col):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        ob = bpy.context.active_object
        ob.name = name
        ob.scale = scale
        mat = bpy.data.materials.new(f"M_{name}")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*col, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.78
        ob.data.materials.append(mat)

    add_shelf_slab("ShelfPlank", (0.0, 0.05, shelf_z - 0.025), (2.8, 0.90, 0.05), (0.58, 0.56, 0.54))
    add_shelf_slab("ShelfBack", (0.0, 0.52, shelf_z + 0.65), (2.8, 0.04, 1.50), (0.36, 0.37, 0.39))
    add_shelf_slab("ShelfTop", (0.0, 0.05, shelf_z + 1.38), (2.8, 0.90, 0.05), (0.48, 0.48, 0.48))

    cam_o.data.sensor_fit = "VERTICAL"
    cam_o.data.sensor_height = 24.0
    cam_o.data.lens = 24.0 / (2.0 * math.tan(math.radians(75.0) / 2.0))
    aim_camera(cam_o, (0.0, -2.00, 0.95), (0.0, 0.0, 1.00))

    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)


def render_proof_sheet(glb_path: Path, metrics: dict, proof_path: Path):
    panel = 440
    with tempfile.TemporaryDirectory(prefix="wheelward_proof_") as tmp:
        tmp_dir = Path(tmp)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam_o = setup_studio_scene(res_x=panel, res_y=panel, samples=26)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        views = [
            ("matched_3q", (-0.95, -1.85, 0.62), (0.0, 0.0, 0.50)),
            ("front",      ( 0.00, -2.10, 0.50), (0.0, 0.0, 0.50)),
            ("side_back",  ( 1.45,  1.50, 0.65), (0.0, 0.0, 0.50)),
        ]
        rendered = {}
        for vname, loc, tgt in views:
            aim_camera(cam_o, loc, tgt)
            p = tmp_dir / f"{vname}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(p).convert("RGB")

        bopis_p = tmp_dir / "bopis_cart.png"
        render_bopis_cart_comparison(glb_path, bopis_p, res=panel)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

    ref_im = Image.open(REF_JPG).convert("RGB")
    rw, rh = ref_im.size
    scale = min(panel / rw, panel / rh)
    nw, nh = int(round(rw * scale)), int(round(rh * scale))
    ref_fit = Image.new("RGB", (panel, panel), (128, 128, 128))
    ref_fit.paste(ref_im.resize((nw, nh), Image.Resampling.LANCZOS), ((panel - nw) // 2, (panel - nh) // 2))

    bopis_draw = ImageDraw.Draw(rendered["bopis"])
    f_tiny = load_font(12, bold=True)
    bopis_draw.rectangle([14, panel - 34, 200, panel - 10], fill=(22, 24, 30))
    bopis_draw.text((22, panel - 29), f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", fill=(235, 235, 240), font=f_tiny)
    bopis_draw.rectangle([panel - 190, panel - 34, panel - 14, panel - 10], fill=(22, 24, 30))
    bopis_draw.text((panel - 182, panel - 29), f"RIGHT: New ({metrics['triangles']:,}t)", fill=(235, 235, 240), font=f_tiny)

    panels_color = [
        ("Gallery Reference (wheelward.jpg)", ref_fit),
        ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
        ("New Sculpt — Front (-Y)", rendered["front"]),
        ("New Sculpt — Turned Rear/Side 3/4", rendered["side_back"]),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
    ]

    hdr_h = 62
    lbl_h = 26
    pad = 10
    side_w = 34
    col_w = panel
    total_w = side_w + 5 * col_w + 6 * pad
    total_h = hdr_h + 2 * (lbl_h + panel) + 3 * pad

    sheet = Image.new("RGB", (total_w, total_h), (28, 26, 24))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, hdr_h], fill=(44, 38, 30))
    red_pct = (1.0 - metrics["triangles"] / ORIGINAL_RAW_TRIS) * 100.0
    title = (
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
        f"({metrics['triangles']:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    )
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 10), title, fill=(248, 244, 232), font=f_title)
    draw.text((16, 38), sub, fill=(202, 192, 174), font=f_sub)

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        ry = hdr_h + pad + row_idx * (lbl_h + panel + pad)
        strip = Image.new("RGB", (lbl_h + panel, side_w), (162, 122, 54) if not is_gray else (78, 82, 92))
        sd = ImageDraw.Draw(strip)
        sd.text((12, 9), row_tag, fill=(245, 245, 248), font=f_lbl)
        sheet.paste(strip.rotate(90, expand=True), (0, ry))

        for col_idx, (label, img) in enumerate(panels_color):
            cx = side_w + pad + col_idx * (col_w + pad)
            draw.rectangle([cx, ry, cx + col_w, ry + lbl_h], fill=(50, 44, 38))
            lbl_txt = f"{label} [Luma]" if is_gray else label
            draw.text((cx + 8, ry + 5), lbl_txt, fill=(238, 232, 222), font=f_lbl)
            tile_im = to_rec709_grayscale(img) if is_gray else img
            if is_gray and col_idx == 4:
                td = ImageDraw.Draw(tile_im)
                td.rectangle([14, panel - 34, 200, panel - 10], fill=(22, 24, 30))
                td.text((22, panel - 29), "LEFT: Original (Luma)", fill=(235, 235, 240), font=f_tiny)
                td.rectangle([panel - 190, panel - 34, panel - 14, panel - 10], fill=(22, 24, 30))
                td.text((panel - 182, panel - 29), "RIGHT: New (Luma)", fill=(235, 235, 240), font=f_tiny)
            sheet.paste(tile_im, (cx, ry + lbl_h))

    sheet.save(proof_path, compress_level=6)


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

    print(f"[1/6] Sculpting {DISPLAY_NAME} (`{MODEL_ID}`) watertight manifold geometry...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_wheelward_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(faces)} tris, {len(verts)} raw verts.")

    print("[2/6] Baking 4x1024x1024 procedural PBR atlas with strict 6px UV gutter dilation...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print(f"[3/6] Building Blender 5.3 OPAQUE PBR mesh & exporting {glb_path.name}...")
    build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths)
    export_glb(glb_path)
    print(f"      Exported {glb_path} ({glb_path.stat().st_size:,} bytes).")

    print("[4/6] Running all 3 mandatory validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
    pf_env = {k: v for k, v in os.environ.items() if k != "OCIO"}
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False, env=pf_env,
    )
    pf_raw = pf_proc.stdout
    pf_json_str = pf_raw[pf_raw.index("{"):] if "{" in pf_raw else pf_raw
    if pf_json_str.strip():
        preflight_path.write_text(pf_json_str, encoding="utf-8")
    pf_data = json.loads(pf_json_str)
    print(f"      neon_preflight all_passed = {pf_data['all_passed']} (exit {pf_proc.returncode})")
    for k, v in pf_data["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT_MJS), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    cvm_proc = subprocess.run(["node", str(CHECK_VENDOR_MESH_MJS), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cvm_proc.returncode} -> {cvm_proc.stdout.strip()}")

    if not pf_data["all_passed"] or cs_proc.returncode != 0 or cvm_proc.returncode != 0:
        print("VALIDATION FAILED!", file=sys.stderr)
        print("check-sculpt stderr:", cs_proc.stderr, file=sys.stderr)
        print("check-vendor-mesh stderr:", cvm_proc.stderr, file=sys.stderr)
        sys.exit(1)

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "home": "optics",
        "source_pack": "scenery/station.glb",
        "max_m": 1.022,
        "glass_nodes": 0,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": pf_data["triangles"],
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_Wheelward"],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_proc.returncode,
            "stdout": cvm_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": pf_data["triangles"],
            "triangle_reduction_pct": round((1.0 - pf_data["triangles"] / ORIGINAL_RAW_TRIS) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_meta,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, metrics, proof_path)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
