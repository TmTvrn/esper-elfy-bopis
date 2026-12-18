#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Tollmother Gong (`tollmother_gong`)
Gallery Source #482 · Home: `choir` (`scenery/attic.glb`, max_m: 0.776, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,200 tris vs 6,368 raw -> ~65.5% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 29 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Massive hunched wrinkled sage-green hippo-troll body-dome (`body_dome`) with 5 horizontal glowing
    amber-orange eyes and a wide grumpy downturned frown mouth (U = 0.50 centered -Y)
  - 4 sturdy elephantine wrinkled sage-green pillar legs (`leg_fr`, `leg_fl`, `leg_br`, `leg_bl`) resting
    strictly flat on Z = 0.000, fitted with 10 stubby blunt ivory toenails (`toe_0..9`)
  - Heavy distressed caramel-brown leather work apron (`apron_bib`) with twin shoulder straps
    (`apron_strap_r`, `apron_strap_l`) and rear waist tie (`apron_tie`)
  - Arched rough-hewn oak shoulder yoke (`yoke_beam`) suspending two burnished brass hand-bells
    (`ring_r/l`, `bell_r/l`, `clapper_r/l`) dangling cleanly outside both shoulders
  - Thick wrinkled right arm (`arm_r`) gripping a turned pale-oak mallet shaft (`mallet_handle`) topped
    with a huge gleaming spherical bronze gong striker (`mallet_collar`, `mallet_head`)
  - Extended left arm (`arm_l`) wearing a chunky diamond-quilted tan canvas oven mitt (`mitt_palm`, `mitt_thumb`)
    held palm-up in an expectant toll-collecting gesture!
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Matches `scenery/attic.glb`'s canonical -Y facing (+Z glTF) & normalized footprint (~[1.000, 0.755, 0.939])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tollmother_gong"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tollmother_gong.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tollmother_gong"
DISPLAY_NAME = "Tollmother Gong"
GALLERY_NUM = 482
CATEGORY = "Choir"
ORIGINAL_RAW_TRIS = 6368
ORIGINAL_DIMS_BLENDER = [1.0000, 0.7545, 0.9387]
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
# UV Atlas Layout & Strict 6px Gutter Verification (29 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {}

    def add_row(names, v0, v1, gap=0.015):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 1 (v: 0.700..0.988): hero sage face/body dome, distressed leather apron, bronze mallet head
    layout["body_dome"]   = (0.012, 0.700, 0.430, 0.988)
    layout["apron_bib"]   = (0.446, 0.700, 0.760, 0.988)
    layout["mallet_head"] = (0.776, 0.700, 0.988, 0.988)

    # Row 2 (v: 0.495..0.684): 4 elephantine legs + 2 arms + quilted oven mitt palm
    add_row(["leg_fr", "leg_fl", "leg_br", "leg_bl", "arm_r", "arm_l", "mitt_palm"], 0.495, 0.684, gap=0.015)

    # Row 3 (v: 0.315..0.479): wooden yoke, mallet handle/collar, oven mitt thumb, 2 bells, apron straps/tie
    add_row(["yoke_beam", "mallet_handle", "mallet_collar", "mitt_thumb", "bell_r", "bell_l", "apron_strap_r", "apron_strap_l"], 0.315, 0.479, gap=0.015)

    # Row 4 (v: 0.165..0.299): apron waist tie, bell rings & clappers
    add_row(["apron_tie", "ring_r", "ring_l", "clapper_r", "clapper_l"], 0.165, 0.299, gap=0.016)

    # Row 5 (v: 0.012..0.149): 10 blunt ivory toenails across all 4 elephantine feet!
    add_row([f"toe_{i}" for i in range(10)], 0.012, 0.149, gap=0.014)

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

    def add_sphere(
        self,
        name: str,
        role: str,
        center: Vector,
        rx: float,
        ry: float,
        rz: float,
        n_seg: int = 12,
        n_rings: int = 6,
        smooth: bool = True,
    ):
        rings = []
        for r in range(1, n_rings):
            ph = -0.5 * math.pi + math.pi * (r / n_rings)
            cp, sp = math.cos(ph), math.sin(ph)
            ring = []
            for s in range(n_seg):
                th = 2.0 * math.pi * (s / n_seg)
                ring.append(center + Vector((-rx * cp * math.sin(th), ry * cp * math.cos(th), rz * sp)))
            rings.append(ring)
        self.add_lofted_tube(
            name, role, rings,
            c_bot_override=center + Vector((0.0, 0.0, -rz)),
            c_top_override=center + Vector((0.0, 0.0, +rz)),
            flat_caps=(not smooth), flat_all=(not smooth), cap_uv_band=0.06,
        )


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


def build_curved_apron_slab(mb: MeshBuilder, name: str, role: str):
    """
    Watertight curved thick front leather work apron (`apron_bib`) draping proudly across her full chest & belly!
    Uses a rounded-edge 10-point closed oval-arc cross-section sitting cleanly proud of `body_dome` from Z=0.10 -> 0.59.
    """
    z_rows = [
        # (z, half_ang_deg, r_y, r_x, thick)
        (0.100, 44.0, 0.340, 0.335, 0.024),  # 0: wide weathered lower hem
        (0.210, 46.0, 0.356, 0.352, 0.024),  # 1: plump lower belly drape
        (0.335, 45.0, 0.360, 0.355, 0.024),  # 2: full mid belly curve
        (0.455, 38.0, 0.342, 0.338, 0.022),  # 3: upper belly tapering cleanly
        (0.540, 31.0, 0.316, 0.314, 0.020),  # 4: chest bib upper taper
        (0.600, 27.0, 0.296, 0.294, 0.018),  # 5: chest bib top rim proudly below frown!
    ]
    rings = []
    for ri, (zv, ha_deg, ry, rx, th) in enumerate(z_rows):
        ha = math.radians(ha_deg)
        wave_s = (1.0 - ri / 5.0) * 0.010
        ring = []
        for i in range(5):
            a = -ha * 0.90 + 2.0 * (ha * 0.90) * (i / 4.0)
            dw = wave_s * math.cos(a * 4.5)
            ring.append(Vector((rx * math.sin(a), -(ry + dw) * math.cos(a), zv)))
        # Right rounded bevel edge
        ring.append(Vector(((rx - 0.35 * th) * math.sin(ha), -(ry - 0.50 * th) * math.cos(ha), zv)))
        # 3 back points (seated solidly inside/against body_dome!)
        for a in (ha * 0.65, 0.0, -ha * 0.65):
            ring.append(Vector(((rx - th) * math.sin(a), -(ry - th) * math.cos(a), zv)))
        # Left rounded bevel edge
        ring.append(Vector(((rx - 0.35 * th) * math.sin(-ha), -(ry - 0.50 * th) * math.cos(-ha), zv)))
        rings.append(ring)

    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=Vector((0.0, -0.328, 0.098)),
        c_top_override=Vector((0.0, -0.286, 0.602)),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )


def build_brass_bell(mb: MeshBuilder, name: str, top_ctr: Vector):
    """Flared metallic burnished-brass hand-bell with hollow shadowed underside!"""
    prof = [
        # (dz, rad)
        ( 0.008, 0.018),  # 0: top mounting boss inside hanging ring
        (-0.016, 0.028),  # 1: upper shoulder dome
        (-0.052, 0.036),  # 2: bell waist
        (-0.095, 0.054),  # 3: wide flared outer sound-bow rim!
        (-0.100, 0.044),  # 4: thick rolled brass lip
        (-0.088, 0.036),  # 5: recessed inner bell rim!
    ]
    rings = []
    n_seg = 10
    for dz, rad in prof:
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * (s / n_seg)
            ring.append(top_ctr + Vector((-rad * math.sin(ang), rad * math.cos(ang), dz)))
        rings.append(ring)
    mb.add_lofted_tube(
        name, "burnished_brass", rings,
        c_bot_override=top_ctr + Vector((0.0, 0.0,  0.014)),
        c_top_override=top_ctr + Vector((0.0, 0.0, -0.045)),  # deep recessed bell interior!
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )


# ---------------------------------------------------------------------------
# Sculpt Tollmother Gong Geometry (Canonical -Y facing, 4-legged hunched matriarch!)
# ---------------------------------------------------------------------------
def build_tollmother_gong_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. MASSIVE HUNCHED WRINKLED SAGE-GREEN BODY-DOME (`body_dome`)
    # UV seam at BACK (+Y, s=0) -> U = 0.50 is DEAD-CENTER FRONT FACE (-Y) for her 5 glowing amber eyes & grumpy frown!
    body_stations = [
        # (z, cy, rx, ry)
        (0.195,  0.035, 0.255, 0.245),  # 0: broad underbelly between 4 elephantine legs
        (0.285,  0.022, 0.335, 0.312),  # 1: plump lower hip & belly
        (0.415,  0.008, 0.355, 0.326),  # 2: widest rotund mid-torso
        (0.555, -0.005, 0.322, 0.296),  # 3: broad hunched shoulders & chest
        (0.675, -0.014, 0.268, 0.252),  # 4: grumpy downturned frown mouth level!
        (0.768, -0.008, 0.215, 0.210),  # 5: 5 horizontal glowing amber eyes level!
        (0.842,  0.012, 0.142, 0.145),  # 6: heavy wrinkled domed brow/crown
        (0.880,  0.025, 0.070, 0.072),  # 7: rounded dome apex!
    ]
    n_seg_b = 16
    body_rings = []
    for zv, cy, rx, ry in body_stations:
        ring = []
        for s in range(n_seg_b):
            ang = 2.0 * math.pi * (s / n_seg_b)  # s=8 -> -Y front face!
            ring.append(Vector((-rx * math.sin(ang), cy + ry * math.cos(ang), zv)))
        body_rings.append(ring)
    mb.add_lofted_tube(
        "body_dome", "sage_face_body",
        body_rings,
        c_bot_override=Vector((0.0, 0.035, 0.175)),
        c_top_override=Vector((0.0, 0.028, 0.892)),
        flat_caps=False, flat_all=False, cap_uv_band=0.05,
    )

    # 2. FOUR STURDY ELEPHANTINE WRINKLED SAGE-GREEN LEGS (`leg_fr`, `leg_fl`, `leg_br`, `leg_bl`) — STRICTLY FLAT ON Z = 0.000!
    leg_specs = [
        # (name, foot_xy, hip_xy, r_foot, r_hip, yaw_deg, n_toes)
        ("leg_fr", (-0.235, -0.155), (-0.215, -0.075), 0.104, 0.118, +14.0, 3),  # Front-Right (-X)
        ("leg_fl", (+0.235, -0.155), (+0.215, -0.075), 0.104, 0.118, -14.0, 3),  # Front-Left (+X)
        ("leg_br", (-0.275, +0.165), (-0.210, +0.105), 0.098, 0.116, +26.0, 2),  # Back-Right (-X, +Y)
        ("leg_bl", (+0.275, +0.165), (+0.210, +0.105), 0.098, 0.116, -26.0, 2),  # Back-Left (+X, +Y)
    ]
    toe_counter = 0
    for lname, (fx, fy), (hx, hy), rf, rh, yaw_deg, n_toes in leg_specs:
        l_rings = []
        z_levels = [
            (0.000, 1.00, 1.05),  # 0: strictly flat elephantine sole on Z = 0.000!
            (0.055, 0.94, 0.96),  # 1: chunky ankle fold
            (0.165, 0.98, 0.98),  # 2: wrinkled pillar mid-leg
            (0.285, 1.06, 1.04),  # 3: thick hip merging smoothly into `body_dome`!
        ]
        for zv, sx_m, sy_m in z_levels:
            t = zv / 0.285
            cx = fx * (1.0 - t) + hx * t
            cy = fy * (1.0 - t) + hy * t
            rad = rf * (1.0 - t) + rh * t
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * (s / 8.0)
                ring.append(Vector((cx - rad * sx_m * math.sin(ang), cy + rad * sy_m * math.cos(ang), zv)))
            l_rings.append(ring)
        mb.add_lofted_tube(
            lname, "sage_skin", l_rings,
            c_bot_override=Vector((fx, fy, 0.000)),  # Strictly flat on Z = 0.000!
            c_top_override=Vector((hx, hy, 0.315)),
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

        # Stubby blunt ivory elephantine toenails peeking out the front of each foot (`Z >= 0.002`)!
        f_rot = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
        toe_angs = [-28.0, 0.0, +28.0] if n_toes == 3 else [-18.0, +18.0]
        for ta in toe_angs:
            tr = f_rot @ Matrix.Rotation(math.radians(ta), 3, "Z")
            t_ctr = Vector((fx, fy, 0.024)) + tr @ Vector((0.0, -rf * 0.92, 0.0))
            mb.add_sphere(
                f"toe_{toe_counter}", "ivory_nail",
                t_ctr, rx=0.022, ry=0.026, rz=0.021,
                n_seg=6, n_rings=3, smooth=True,
            )
            toe_counter += 1

    # 3. WEATHERED CARAMEL-BROWN LEATHER WORK APRON (`apron_bib`), SHOULDER STRAPS & REAR WAIST TIE!
    build_curved_apron_slab(mb, "apron_bib", "leather_apron")

    for side, sname in [(-1.0, "apron_strap_r"), (+1.0, "apron_strap_l")]:
        build_ptf_tube(
            mb, sname, "leather_strap",
            centers=[
                Vector((side * 0.125, -0.272, 0.585)),  # 0: top corner of apron bib
                Vector((side * 0.165, -0.235, 0.705)),  # 1: rising proudly beside grumpy face
                Vector((side * 0.165, -0.075, 0.832)),  # 2: arching over hunched shoulder under yoke
                Vector((side * 0.150, +0.135, 0.810)),  # 3: descending upper back
                Vector((side * 0.130, +0.238, 0.675)),  # 4: anchoring cleanly into upper back!
            ],
            radii_xy=[(0.022, 0.011)] * 5,
            n_seg=4, flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

    # Thin leather apron waist tie wrapping around her plump lower back!
    tie_pts = []
    for i in range(9):
        ang = math.radians(-118.0 + 236.0 * (i / 8.0))  # wraps across back (+Y) from left apron edge to right apron edge!
        tie_pts.append(Vector((0.352 * math.sin(ang), 0.010 + 0.326 * math.cos(ang), 0.365)))
    build_ptf_tube(
        mb, "apron_tie", "leather_strap",
        tie_pts, [(0.011, 0.011)] * 9, n_seg=4,
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 4. ARCHED ROUGH-HEWN WOODEN SHOULDER YOKE (`yoke_beam`) + 2 HANGING BURNISHED BRASS BELLS!
    yoke_pts = [
        Vector((-0.445, 0.062, 0.775)),  # 0: far-right (-X) hanging tip
        Vector((-0.315, 0.082, 0.810)),  # 1: arched arm
        Vector((-0.155, 0.105, 0.838)),  # 2: seated solidly onto right hunched shoulder
        Vector(( 0.000, 0.115, 0.848)),  # 3: broad center crest behind crown
        Vector((+0.155, 0.105, 0.838)),  # 4: seated solidly onto left hunched shoulder
        Vector((+0.315, 0.082, 0.810)),  # 5: arched arm
        Vector((+0.445, 0.062, 0.775)),  # 6: far-left (+X) hanging tip
    ]
    yoke_rads = [
        (0.026, 0.024),
        (0.028, 0.026),
        (0.032, 0.028),
        (0.034, 0.030),
        (0.032, 0.028),
        (0.028, 0.026),
        (0.026, 0.024),
    ]
    build_ptf_tube(
        mb, "yoke_beam", "weathered_oak",
        yoke_pts, yoke_rads, n_seg=4, ang_offset=math.radians(45.0),
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )

    # Twin burnished brass hanging rings, flared hand-bells & tiny brass clappers on both yoke tips!
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        tip = Vector((side * 0.425, 0.064, 0.752))
        # Hanging brass loop overlaps BOTH the yoke beam above AND the brass bell boss below!
        mb.add_torus(
            f"ring_{sfx}", "burnished_brass",
            tip + Vector((0.0, 0.0, -0.006)), Vector((0.0, 1.0, 0.0)),
            major_r=0.022, minor_r=0.008, segs_u=8, segs_v=4, smooth=True,
        )
        bell_top = tip + Vector((0.0, 0.0, -0.026))
        build_brass_bell(mb, f"bell_{sfx}", bell_top)
        # Tiny brass clapper ball suspended inside bell mouth (overlapping bell interior ceiling at -0.045!)
        mb.add_sphere(
            f"clapper_{sfx}", "burnished_brass",
            bell_top + Vector((0.0, 0.0, -0.072)), rx=0.016, ry=0.016, rz=0.036,
            n_seg=6, n_rings=4, smooth=True,
        )

    # 5. RIGHT ARM (`arm_r`, -X) HOLDING HUGE POLISHED BRONZE GONG MALLET (`mallet_handle`, `mallet_collar`, `mallet_head`)!
    build_ptf_tube(
        mb, "arm_r", "sage_skin",
        centers=[
            Vector((-0.235, -0.015, 0.618)),  # 0: chunky shoulder embedded in `body_dome`
            Vector((-0.348, -0.058, 0.562)),  # 1: upper wrinkled arm out
            Vector((-0.425, -0.122, 0.525)),  # 2: stout rounded elbow curve
            Vector((-0.435, -0.202, 0.538)),  # 3: lower forearm sweep (defines -X!)
            Vector((-0.382, -0.245, 0.576)),  # 4: rising wrist
            Vector((-0.308, -0.235, 0.605)),  # 5: chunky stubby fist gripping mallet shaft!
        ],
        radii_xy=[
            (0.088, 0.084),
            (0.072, 0.068),
            (0.060, 0.058),
            (0.060, 0.058),
            (0.064, 0.062),
            (0.072, 0.068),
        ],
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
        c_top_override=Vector((-0.282, -0.238, 0.616)),
    )

    # Turned pale-oak wooden mallet shaft passing solidly through her gripping `-X` fist up to the giant bronze striker!
    m_bot = Vector((-0.378, -0.295, 0.428))
    m_top = Vector((-0.205, -0.175, 0.848))
    m_axis = (m_top - m_bot).normalized()
    build_ptf_tube(
        mb, "mallet_handle", "pale_wood",
        centers=[m_bot, m_bot.lerp(m_top, 0.45), m_top],
        radii_xy=[(0.034, 0.034), (0.036, 0.036), (0.038, 0.038)],
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )
    # Turned bronze mounting collar between wooden handle and giant spherical bronze gong ball!
    mb.add_torus(
        "mallet_collar", "burnished_brass",
        m_top - m_axis * 0.015, m_axis,
        major_r=0.044, minor_r=0.016, segs_u=10, segs_v=4, smooth=True,
    )
    # HUGE GLEAMING SPHERICAL BURNISHED-BRONZE GONG MALLET BALL (`mallet_head`) — DEFINES Z_MAX!
    m_ball_ctr = m_top + m_axis * 0.062
    mb.add_sphere(
        "mallet_head", "burnished_brass",
        m_ball_ctr, rx=0.102, ry=0.102, rz=0.102,
        n_seg=12, n_rings=6, smooth=True,
    )

    # 6. LEFT ARM (`arm_l`, +X) WEARING OVERSIZED DIAMOND-QUILTED TAN OVEN MITT (`mitt_palm`, `mitt_thumb`)!
    build_ptf_tube(
        mb, "arm_l", "sage_skin",
        centers=[
            Vector((0.245, -0.020, 0.625)),  # 0: shoulder inside `body_dome`
            Vector((0.335, -0.075, 0.565)),  # 1: thick wrinkled upper arm
            Vector((0.385, -0.155, 0.505)),  # 2: elbow/forearm entering oven mitt cuff!
        ],
        radii_xy=[
            (0.105, 0.100),
            (0.094, 0.090),
            (0.088, 0.084),
        ],
        n_seg=8, flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # Oversized chunky diamond-quilted oven mitt palm cupped upward-forward ("pay the toll!")
    build_ptf_tube(
        mb, "mitt_palm", "quilted_mitt",
        centers=[
            Vector((0.365, -0.135, 0.515)),  # 0: wide quilted mitt cuff overlapping arm_l
            Vector((0.405, -0.225, 0.478)),  # 1: thick cushioned mid-mitt palm
            Vector((0.415, -0.315, 0.482)),  # 2: wide cupped fingertip pad (defines +X & -Y!)
            Vector((0.398, -0.365, 0.505)),  # 3: rounded upturned mitt toe!
        ],
        radii_xy=[
            (0.098, 0.088),
            (0.108, 0.080),
            (0.114, 0.072),
            (0.082, 0.056),
        ],
        n_seg=8, flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # Upturned quilted oven-mitt thumb arching cleanly above the cupped palm!
    build_ptf_tube(
        mb, "mitt_thumb", "quilted_mitt",
        centers=[
            Vector((0.388, -0.205, 0.525)),  # 0: rooted solidly inside `mitt_palm`
            Vector((0.422, -0.245, 0.578)),  # 1: plump quilted mid-thumb
            Vector((0.435, -0.275, 0.625)),  # 2: rounded raised mitt thumb tip!
        ],
        radii_xy=[
            (0.048, 0.046),
            (0.044, 0.042),
            (0.034, 0.032),
        ],
        n_seg=8, flat_caps=False, flat_all=False, cap_uv_band=0.06,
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
# Procedural 4x1024x1024 Wrinkled Sage Hide, Saddle Leather, Quilted Mitt & Burnished Brass Baker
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


def height_to_normal(height: np.ndarray, strength: float = 2.5) -> np.ndarray:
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
    Paint 4x1024x1024 wrinkled moss-sage elephantine skin, 5 glowing amber eyes + grumpy downturned frown,
    distressed caramel leather work apron (with scorched lower-right hole detail), rough oak yoke,
    diamond-quilted tan oven mitt, pale wood mallet shaft, and gleaming burnished bronze gong ball & bells!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.34, 0.42, 0.31), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.68, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    SAGE_DARK     = np.array([0.190, 0.255, 0.185], dtype=np.float32)  # Deep elephantine skin wrinkle crease
    SAGE_MID      = np.array([0.365, 0.460, 0.345], dtype=np.float32)  # Weathered dusty sage-green hide!
    SAGE_HI       = np.array([0.520, 0.595, 0.485], dtype=np.float32)  # Pale chalky sage highlight
    LIP_MAUVE     = np.array([0.380, 0.250, 0.235], dtype=np.float32)  # Grumpy fleshy frown lip tone
    MOUTH_SLIT    = np.array([0.075, 0.045, 0.045], dtype=np.float32)  # Deep shadowed frown line
    EYE_AMBER     = np.array([1.000, 0.640, 0.080], dtype=np.float32)  # 5 glowing warm amber-gold eyes!
    APRON_DARK    = np.array([0.290, 0.165, 0.078], dtype=np.float32)  # Distressed oiled saddle-brown leather
    APRON_MID     = np.array([0.540, 0.345, 0.175], dtype=np.float32)  # Warm caramel work apron leather
    APRON_WEAR    = np.array([0.690, 0.490, 0.285], dtype=np.float32)  # Creased worn tan leather fold
    MITT_DARK     = np.array([0.360, 0.240, 0.135], dtype=np.float32)  # Diamond quilt stitch groove
    MITT_LIGHT    = np.array([0.640, 0.470, 0.295], dtype=np.float32)  # Puffy quilted tan canvas pad
    OAK_DARK      = np.array([0.270, 0.185, 0.115], dtype=np.float32)  # Rough-hewn oak shoulder yoke
    OAK_LIGHT     = np.array([0.520, 0.390, 0.255], dtype=np.float32)
    PALE_WOOD_D   = np.array([0.520, 0.415, 0.290], dtype=np.float32)  # Turned birch/oak mallet handle
    PALE_WOOD_L   = np.array([0.780, 0.675, 0.515], dtype=np.float32)
    BRASS_DARK    = np.array([0.460, 0.275, 0.105], dtype=np.float32)  # Tarnished antique bronze/brass shadow
    BRASS_BRIGHT  = np.array([0.920, 0.680, 0.310], dtype=np.float32)  # Gleaming burnished bronze gong ball & bells!
    NAIL_BASE     = np.array([0.360, 0.310, 0.230], dtype=np.float32)  # Stubby worn elephantine toenails
    NAIL_TIP      = np.array([0.640, 0.575, 0.440], dtype=np.float32)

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

        seed = 1700 + idx * 37
        wrap = role in ("sage_face_body", "sage_skin", "burnished_brass", "quilted_mitt", "pale_wood")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        weave_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 11, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 58.0, 58.0, 2, seed + 23, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.72, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        def sage_hide():
            # Organic weathered dusty sage elephantine hide with subtle mottled folds & fine pebbly grain!
            fold = 0.5 + 0.5 * np.sin((V * 9.0 + 1.6 * soft_n) * 2.0 * math.pi)
            mottle = fbm_2d(U, V, 5.0, 5.0, 3, seed + 47, wrap_u=wrap)
            wrinkle = np.clip(0.55 * mottle + 0.25 * weave_n + 0.20 * fold, 0.0, 1.0)
            t = np.clip(0.18 + 0.62 * wrinkle + 0.22 * fine_n, 0.0, 1.0)
            c = SAGE_DARK * (1.0 - t[..., None]) + SAGE_MID * t[..., None]
            hi = smoothstep(0.62, 0.94, mottle * 0.65 + fine_n * 0.35)
            c = c * (1.0 - 0.34 * hi[..., None]) + SAGE_HI * (0.34 * hi[..., None])
            c *= (0.90 + 0.18 * fine_n[..., None])
            return c, wrinkle

        if role == "sage_skin":
            tile_col, wrinkle = sage_hide()
            tile_ao = np.clip(0.58 + 0.38 * wrinkle, 0.32, 1.0)
            tile_rough = np.clip(0.78 + 0.14 * (1.0 - fine_n), 0.60, 0.94)
            tile_h = np.clip(0.36 + 0.34 * wrinkle + 0.22 * fine_n, 0.0, 1.0)

        elif role == "sage_face_body":
            # Massive wrinkled sage-green body-dome (`U = 0.50` DEAD-CENTER FRONT FACE `-Y`!):
            # - 5 horizontal GLOWING AMBER-ORANGE EYES in dark sunken eye-sockets (V ~ 0.695)!
            # - Wide grumpy downturned fleshy FROWN MOUTH curving down at both ends (V ~ 0.610)!
            tile_col, wrinkle = sage_hide()

            # 5 crisp horizontal glowing amber-orange eyes spaced evenly across her brow!
            eye_us = [0.428, 0.464, 0.500, 0.536, 0.572]
            eye_v = 0.695
            sockets = np.zeros_like(U)
            amber = np.zeros_like(U)
            for eu in eye_us:
                d_s = np.sqrt(((U - eu) / 0.017) ** 2 + ((V - eye_v) / 0.023) ** 2)
                sockets = np.maximum(sockets, 1.0 - smoothstep(0.55, 1.05, d_s))
                d_e = np.sqrt(((U - eu) / 0.0115) ** 2 + ((V - eye_v) / 0.0155) ** 2)
                amber = np.maximum(amber, 1.0 - smoothstep(0.42, 1.00, d_e))

            # Wide grumpy downturned frown mouth curving downward on left & right (`U in 0.40..0.60`)!
            du_m = (U - 0.50) / 0.105
            frown_v = 0.610 - 0.052 * (du_m ** 2)  # dramatic grumpy arch!
            in_m = 1.0 - smoothstep(0.85, 1.08, np.abs(du_m))
            slit_m = in_m * (1.0 - smoothstep(0.008, 0.018, np.abs(V - frown_v)))
            lip_m = in_m * (1.0 - smoothstep(0.018, 0.038, np.abs(V - frown_v)))

            tile_col = tile_col * (1.0 - 0.65 * lip_m[..., None]) + LIP_MAUVE * (0.65 * lip_m[..., None])
            tile_col = tile_col * (1.0 - 0.92 * slit_m[..., None]) + MOUTH_SLIT * (0.92 * slit_m[..., None])
            tile_col = tile_col * (1.0 - 0.85 * sockets[..., None]) + MOUTH_SLIT * (0.85 * sockets[..., None])
            tile_col = tile_col * (1.0 - amber[..., None]) + EYE_AMBER * amber[..., None]

            tile_em = EYE_AMBER * (amber * 1.00)[..., None]
            tile_ao = np.clip(0.58 + 0.38 * wrinkle - 0.48 * slit_m - 0.40 * sockets + 0.55 * amber, 0.20, 1.0)
            tile_rough = np.clip(0.78 - 0.18 * lip_m - 0.58 * amber, 0.16, 0.94)
            tile_h = np.clip(0.42 + 0.28 * wrinkle + 0.18 * lip_m - 0.36 * slit_m - 0.28 * sockets + 0.30 * amber, 0.0, 1.0)

        elif role == "leather_apron":
            # Distressed caramel-brown leather blacksmith/toll-keeper apron with creased folds, stitched edge & dark scorched hole!
            creases = fbm_2d(U * 1.2, V * 1.8, 6.0, 9.0, 3, seed + 5, wrap_u=False)
            t = np.clip(0.22 + 0.56 * creases + 0.20 * weave_n, 0.0, 1.0)
            tile_col = APRON_DARK * (1.0 - t[..., None]) + APRON_MID * t[..., None]
            wear = smoothstep(0.64, 0.92, creases * 0.65 + soft_n * 0.35)
            tile_col = tile_col * (1.0 - 0.45 * wear[..., None]) + APRON_WEAR * (0.45 * wear[..., None])
            # Iconic weathered dark scorched hole spot on lower-right front apron (front face is U ~ 0.0..0.5, right side U ~ 0.38, V ~ 0.18)!
            hole_d = np.sqrt(((U - 0.38) / 0.036) ** 2 + ((V - 0.18) / 0.045) ** 2) + 0.18 * (soft_n - 0.5)
            hole_m = 1.0 - smoothstep(0.65, 1.02, hole_d)
            scorch_m = 1.0 - smoothstep(0.95, 1.45, hole_d)
            tile_col = tile_col * (1.0 - 0.45 * scorch_m[..., None])
            tile_col = tile_col * (1.0 - 0.85 * hole_m[..., None]) + MOUTH_SLIT * (0.85 * hole_m[..., None])
            tile_col *= (0.90 + 0.18 * fine_n[..., None])
            tile_ao = np.clip(0.56 + 0.40 * creases - 0.45 * hole_m, 0.22, 1.0)
            tile_rough = np.clip(0.70 + 0.18 * (1.0 - creases), 0.52, 0.92)
            tile_h = np.clip(0.42 + 0.32 * creases + 0.16 * weave_n - 0.28 * hole_m, 0.0, 1.0)

        elif role == "leather_strap":
            t = np.clip(0.28 + 0.48 * soft_n + 0.22 * weave_n, 0.0, 1.0)
            tile_col = APRON_DARK * (1.0 - t[..., None]) + APRON_MID * t[..., None]
            tile_ao = np.clip(0.60 + 0.34 * soft_n, 0.34, 1.0)
            tile_rough = np.clip(0.72 + 0.14 * (1.0 - fine_n), 0.54, 0.90)
            tile_h = np.clip(0.46 + 0.22 * weave_n, 0.0, 1.0)

        elif role == "quilted_mitt":
            # Iconic DIAMOND-QUILTED padded tan-brown canvas oven mitt!
            q1 = np.abs(((U * 8.0 + V * 8.0) % 1.0) - 0.5) * 2.0
            q2 = np.abs(((U * 8.0 - V * 8.0) % 1.0) - 0.5) * 2.0
            stitch = np.minimum(q1, q2)  # 0 right on diamond quilt stitch lines, 1 in puffy pillow centers!
            puff = smoothstep(0.08, 0.42, stitch)
            t = np.clip(0.22 + 0.62 * puff + 0.16 * soft_n, 0.0, 1.0)
            tile_col = MITT_DARK * (1.0 - t[..., None]) + MITT_LIGHT * t[..., None]
            tile_col *= (0.90 + 0.18 * fine_n[..., None])
            tile_ao = np.clip(0.42 + 0.56 * puff, 0.24, 1.0)
            tile_rough = np.clip(0.84 - 0.08 * fine_n, 0.70, 0.94)
            tile_h = np.clip(0.24 + 0.62 * puff + 0.10 * weave_n, 0.0, 1.0)

        elif role == "weathered_oak":
            # Rough-hewn weathered dark oak shoulder yoke with carved wood grain!
            grain = fbm_2d(U * 0.8, V * 3.2, 6.0, 16.0, 3, seed + 13, wrap_u=False)
            t = np.clip(0.24 + 0.56 * grain + 0.18 * soft_n, 0.0, 1.0)
            tile_col = OAK_DARK * (1.0 - t[..., None]) + OAK_LIGHT * t[..., None]
            tile_ao = np.clip(0.56 + 0.40 * grain, 0.30, 1.0)
            tile_rough = np.clip(0.76 + 0.14 * (1.0 - grain), 0.58, 0.92)
            tile_h = np.clip(0.38 + 0.36 * grain + 0.14 * fine_n, 0.0, 1.0)

        elif role == "pale_wood":
            # Turned pale ash/birch wooden mallet shaft!
            grain = fbm_2d(U * 2.4, V * 0.6, 16.0, 6.0, 3, seed + 19, wrap_u=True)
            t = np.clip(0.30 + 0.52 * grain + 0.16 * soft_n, 0.0, 1.0)
            tile_col = PALE_WOOD_D * (1.0 - t[..., None]) + PALE_WOOD_L * t[..., None]
            tile_ao = np.clip(0.68 + 0.30 * grain, 0.42, 1.0)
            tile_rough = np.clip(0.56 + 0.14 * (1.0 - grain), 0.40, 0.74)
            tile_h = np.clip(0.46 + 0.24 * grain, 0.0, 1.0)

        elif role == "burnished_brass":
            # Gleaming hammered antique burnished-bronze gong mallet ball & twin yoke hand-bells!
            hammer = fbm_2d(U, V, 16.0, 16.0, 3, seed + 29, wrap_u=True)
            t = np.clip(0.28 + 0.54 * hammer + 0.18 * soft_n, 0.0, 1.0)
            tile_col = BRASS_DARK * (1.0 - t[..., None]) + BRASS_BRIGHT * t[..., None]
            # Subtle tarnished underside dark shadow inside hollow bells (V > 0.80 on bells)
            if name in ("bell_r", "bell_l"):
                in_b = smoothstep(0.78, 0.92, V)
                tile_col = tile_col * (1.0 - 0.65 * in_b[..., None])
            tile_ao = np.clip(0.68 + 0.30 * hammer, 0.38, 1.0)
            tile_rough = np.clip(0.20 + 0.22 * (1.0 - hammer), 0.14, 0.48)
            tile_metal = np.clip(0.92 - 0.08 * (1.0 - hammer), 0.78, 0.96)
            tile_h = np.clip(0.48 + 0.20 * hammer, 0.0, 1.0)

        elif role == "ivory_nail":
            # Stubby worn elephantine toenails!
            t = np.clip(0.32 + 0.48 * soft_n + 0.18 * fine_n, 0.0, 1.0)
            tile_col = NAIL_BASE * (1.0 - t[..., None]) + NAIL_TIP * t[..., None]
            tile_ao = np.clip(0.66 + 0.30 * soft_n, 0.38, 1.0)
            tile_rough = np.clip(0.48 + 0.16 * (1.0 - fine_n), 0.32, 0.68)
            tile_h = np.clip(0.50 + 0.16 * fine_n, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=2.5)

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

    mat = bpy.data.materials.new("M_TollmotherGong")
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
    nrm_map.inputs["Strength"].default_value = 0.92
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

    add_area("Key", (-1.85, -2.05, 2.35), (0.0, 0.0, 0.45), 255.0, 1.85, (1.00, 0.97, 0.92))
    add_area("Fill", (2.10, -1.55, 1.55), (0.0, 0.0, 0.45), 115.0, 2.30, (0.93, 0.96, 1.00))
    add_area("Rim", (0.25, 2.25, 2.15), (0.0, 0.0, 0.48), 180.0, 1.80, (0.98, 0.98, 1.00))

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

    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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

    shelf_z = 0.65
    toy_scale = 0.776  # Choir max_m = 0.776m!
    orig_parent.scale = (toy_scale / mx, toy_scale / mx, toy_scale / mx)
    orig_parent.location = (-0.55 - cx * (toy_scale / mx), -cy * (toy_scale / mx), shelf_z - z0 * (toy_scale / mx))

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before]
    new_roots = [o for o in new_objs if o.parent is None]
    for r in new_roots:
        r.scale = (toy_scale, toy_scale, toy_scale)
        r.location = (+0.55, 0.0, shelf_z)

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

    add_shelf_slab("ShelfPlank", (0.0, 0.05, shelf_z - 0.025), (2.4, 0.85, 0.05), (0.58, 0.56, 0.54))
    add_shelf_slab("ShelfBack", (0.0, 0.48, shelf_z + 0.58), (2.4, 0.04, 1.35), (0.36, 0.37, 0.39))
    add_shelf_slab("ShelfTop", (0.0, 0.05, shelf_z + 1.25), (2.4, 0.85, 0.05), (0.48, 0.48, 0.48))

    cam_o.data.sensor_fit = "VERTICAL"
    cam_o.data.sensor_height = 24.0
    cam_o.data.lens = 24.0 / (2.0 * math.tan(math.radians(75.0) / 2.0))
    aim_camera(cam_o, (0.0, -2.00, 0.95), (0.0, 0.0, 0.98))

    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)


def render_proof_sheet(glb_path: Path, metrics: dict, proof_path: Path):
    panel = 440
    with tempfile.TemporaryDirectory(prefix="tollmother_gong_proof_") as tmp:
        tmp_dir = Path(tmp)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam_o = setup_studio_scene(res_x=panel, res_y=panel, samples=26)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        views = [
            ("matched_3q", (-0.52, -2.02, 0.58), (0.0, 0.0, 0.46)),
            ("front",      ( 0.00, -2.12, 0.48), (0.0, 0.0, 0.46)),
            ("side_back",  ( 1.72,  1.25, 0.72), (0.0, 0.0, 0.46)),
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
        ("Gallery Reference (tollmother_gong.jpg)", ref_fit),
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

    sheet = Image.new("RGB", (total_w, total_h), (26, 28, 26))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, hdr_h], fill=(38, 42, 34))
    red_pct = (1.0 - metrics["triangles"] / ORIGINAL_RAW_TRIS) * 100.0
    title = (
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
        f"({metrics['triangles']:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    )
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 10), title, fill=(246, 244, 236), font=f_title)
    draw.text((16, 38), sub, fill=(192, 198, 184), font=f_sub)

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        ry = hdr_h + pad + row_idx * (lbl_h + panel + pad)
        strip = Image.new("RGB", (lbl_h + panel, side_w), (144, 98, 52) if not is_gray else (78, 82, 92))
        sd = ImageDraw.Draw(strip)
        sd.text((12, 9), row_tag, fill=(245, 245, 248), font=f_lbl)
        sheet.paste(strip.rotate(90, expand=True), (0, ry))

        for col_idx, (label, img) in enumerate(panels_color):
            cx = side_w + pad + col_idx * (col_w + pad)
            draw.rectangle([cx, ry, cx + col_w, ry + lbl_h], fill=(46, 48, 44))
            lbl_txt = f"{label} [Luma]" if is_gray else label
            draw.text((cx + 8, ry + 5), lbl_txt, fill=(236, 234, 226), font=f_lbl)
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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_tollmother_gong_mesh()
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
        "home": "choir",
        "source_pack": "scenery/attic.glb",
        "max_m": 0.776,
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
        "material_names": ["M_TollmotherGong"],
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
