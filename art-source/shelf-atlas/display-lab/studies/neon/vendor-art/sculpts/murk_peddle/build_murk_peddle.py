#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Murk Peddle (`murk_peddle`)
Gallery Source #533 · Home: `market` (`scenery/attic.glb`, max_m: 0.639, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,360 tris vs 7,281 raw -> ~67.6% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 30 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Heavy flared mossy-green wool greatcoat (`coat_body`) with pleated wavy skirt hem & center placket
  - Tall hollow upturned funnel-collar (`collar_hood`) casting pitch-black interior shadow around
    a shadowed head (`eye_head`) shining with 4 asymmetric glowing pale-yellow-white eyes
  - Wide bell-flared hanging sleeves (`sleeve_r`, `sleeve_l`) + splayed dark webbed feet (`foot_r`, `foot_l`)
    resting flat on Z = 0.000
  - 4 carved ivory femur-bone toggle clasps (`bone_0..3`) down the front center placket
  - Woven chestnut wicker back-basket (`basket_body`), ajar domed wicker lid (`basket_lid`),
    top woven loop handle (`lid_handle`), and braided backpack straps (`strap_r`, `strap_l`)
  - Gaunt plum-purple forearms & hands (`arm_r`, `arm_l`) with 4 splayed beckoning claws (`claw_0..3`)
  - Weathered pewter/tin hollow grain scoop (`scoop_handle`, `scoop_bowl`) + hanging tan cord (`cup_cord`)
    with 3 dangling pewter measuring cups (`cup_0..2`)
  - 3 stylized billowing seafoam-white murk/mist plumes (`murk_back`, `murk_side`, `murk_scoop`)
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Matches `scenery/attic.glb`'s canonical -Y facing (+Z glTF) & normalized footprint (~[1.00, 0.88, 0.91])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/murk_peddle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/murk_peddle.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "murk_peddle"
DISPLAY_NAME = "Murk Peddle"
GALLERY_NUM = 533
CATEGORY = "Market"
ORIGINAL_RAW_TRIS = 7281
ORIGINAL_DIMS_BLENDER = [1.0000, 0.8976, 0.9089]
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
# UV Atlas Layout & Strict 6px Gutter Verification (30 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {}

    def add_row(names, v0, v1, gap=0.015):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 1 (v: 0.720..0.988): hero moss coat, upturned hollow collar, glowing 4-eye face, wicker basket
    layout["coat_body"]   = (0.012, 0.720, 0.312, 0.988)
    layout["collar_hood"] = (0.328, 0.720, 0.556, 0.988)
    layout["eye_head"]    = (0.572, 0.720, 0.752, 0.988)
    layout["basket_body"] = (0.768, 0.720, 0.988, 0.988)

    # Row 2 (v: 0.495..0.704): bell sleeves, wicker lid, 3 billowing seafoam murk plumes
    add_row(["sleeve_r", "sleeve_l", "basket_lid", "murk_back", "murk_side", "murk_scoop"], 0.495, 0.704, gap=0.015)

    # Row 3 (v: 0.305..0.479): pewter scoop bowl/handle, backpack straps, plum arms, webbed feet
    add_row(["scoop_bowl", "scoop_handle", "strap_r", "strap_l", "arm_r", "arm_l", "foot_r", "foot_l"], 0.305, 0.479, gap=0.015)

    # Row 4 (v: 0.155..0.289): 4 carved bone toggles + 3 hanging pewter measuring cups + cup cord
    add_row(["bone_0", "bone_1", "bone_2", "bone_3", "cup_0", "cup_1", "cup_2", "cup_cord"], 0.155, 0.289, gap=0.015)

    # Row 5 (v: 0.012..0.139): 4 splayed plum claws + basket lid handle
    add_row(["claw_0", "claw_1", "claw_2", "claw_3", "lid_handle"], 0.012, 0.139, gap=0.016)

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


def build_bone_toggle(mb: MeshBuilder, name: str, center: Vector, half_len: float = 0.056, tilt_y: float = 0.0):
    """Sculpted ivory femur/dog-bone coat toggle clasp (36 tris, pinched waist + knobby ends)."""
    rot = Matrix.Rotation(math.radians(tilt_y), 3, "Y")
    # 5 stations along X: bulbous ends, pinched waist
    prof = [
        (-half_len,        0.017, 0.015),
        (-half_len * 0.62, 0.011, 0.010),
        ( 0.0,             0.010, 0.009),
        (+half_len * 0.62, 0.011, 0.010),
        (+half_len,        0.017, 0.015),
    ]
    rings = []
    n_seg = 6
    for dx, ry, rz in prof:
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * (s / n_seg)
            # Slight vertical twin-knuckle flare at ends!
            knuckle = 1.18 if abs(dx) > half_len * 0.8 else 1.0
            p_loc = Vector((dx, ry * math.cos(ang), rz * knuckle * math.sin(ang)))
            ring.append(center + rot @ p_loc)
        rings.append(ring)
    mb.add_lofted_tube(
        name, "bone_toggle", rings,
        c_bot_override=center + rot @ Vector((-half_len - 0.008, 0.0, 0.0)),
        c_top_override=center + rot @ Vector((+half_len + 0.008, 0.0, 0.0)),
        flat_caps=False, flat_all=False, cap_uv_band=0.07,
    )


def build_tin_cup(mb: MeshBuilder, name: str, top_ctr: Vector, tilt_euler: tuple, r_top: float = 0.032, r_bot: float = 0.038, height: float = 0.072):
    """Weathered pewter cylindrical measuring bucket hanging from the hip cord."""
    rot = Euler(tuple(math.radians(a) for a in tilt_euler), "XYZ").to_matrix()
    prof = [
        (-height,       r_bot),
        (-height * 0.5, 0.5 * (r_bot + r_top)),
        ( 0.0,          r_top),
        ( 0.008,        r_top * 1.06),  # subtle rolled top lip
    ]
    rings = []
    n_seg = 8
    for dz, rad in prof:
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * (s / n_seg)
            ring.append(top_ctr + rot @ Vector((-rad * math.sin(ang), rad * math.cos(ang), dz)))
        rings.append(ring)
    mb.add_lofted_tube(
        name, "pewter_metal", rings,
        c_bot_override=top_ctr + rot @ Vector((0.0, 0.0, -height)),
        c_top_override=top_ctr + rot @ Vector((0.0, 0.0, -0.012)),  # subtle recessed cup mouth!
        flat_caps=True, flat_all=False, cap_uv_band=0.07,
    )


# ---------------------------------------------------------------------------
# Sculpt Murk Peddle Geometry (Canonical -Y facing, wide stout silhouette!)
# ---------------------------------------------------------------------------
def build_murk_peddle_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. HEAVY FLARED PLEATED MOSS-GREEN WOOL GREATCOAT (`coat_body`)
    # Broad, hunched, conical pleated cloak sweeping down to Z = 0.068 (exposing dark webbed feet on Z = 0.000!)
    # UV seam at BACK (+Y, s=0) -> U = 0.50 is DEAD-CENTER FRONT PLACKET (-Y)!
    coat_stations = [
        # (z, cx, cy, rx, ry, pleat_amp)
        (0.068,  0.000, -0.010, 0.345, 0.280, 0.068),  # 0: wide billowing pleated skirt hem!
        (0.145,  0.000, -0.012, 0.315, 0.258, 0.056),  # 1: lower skirt folds
        (0.255,  0.000, -0.014, 0.270, 0.232, 0.044),  # 2: mid skirt
        (0.375,  0.000, -0.012, 0.235, 0.208, 0.032),  # 3: sturdy torso waist
        (0.495,  0.000, -0.008, 0.215, 0.195, 0.022),  # 4: hunched chest
        (0.595,  0.000, -0.004, 0.192, 0.175, 0.012),  # 5: broad rounded shoulders
        (0.655,  0.000, -0.006, 0.145, 0.135, 0.000),  # 6: neck base under funnel collar
    ]
    n_seg_coat = 16
    coat_rings = []
    for ri, (zv, cx, cy, rx, ry, pamp) in enumerate(coat_stations):
        ring = []
        for s in range(n_seg_coat):
            ang = 2.0 * math.pi * (s / n_seg_coat)  # s = n/2 -> -Y front!
            # Bold vertical cloak folds (6 deep waves around skirt, calm at center placket)
            pleat = 1.0 + pamp * math.cos(ang * 6.0)
            # Slight downward skirt scallop dip on outer folds
            z_wave = -0.016 * (1.0 - ri / 6.0) * math.cos(ang * 6.0) if ri <= 1 else 0.0
            ring.append(Vector((cx - rx * math.sin(ang) * pleat, cy + ry * math.cos(ang) * pleat, zv + z_wave)))
        coat_rings.append(ring)
    mb.add_lofted_tube(
        "coat_body", "moss_coat",
        coat_rings,
        c_bot_override=Vector((0.0, -0.010, 0.075)),
        c_top_override=Vector((0.0, -0.006, 0.675)),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )

    # 2. TWO WIDE FLAT DARK PLUM-BROWN WEBBED FEET (`foot_r` on -X, `foot_l` on +X) — STRICTLY FLAT ON Z = 0.000!
    foot_specs = [
        ("foot_r", Vector((-0.215, -0.070, 0.0)), +22.0),  # viewer's left (-X), splayed outward
        ("foot_l", Vector((+0.195, -0.075, 0.0)), -20.0),  # viewer's right (+X), splayed outward
    ]
    for fname, fpos, yaw_deg in foot_specs:
        frot = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
        # Wide fan-like paddle foot resting flat on Z = 0.000 and rising into coat_body at Z = 0.115!
        f_prof = [
            # (z, cy_off, rx, ry)
            (0.000, -0.032, 0.095, 0.118),  # 0: wide flat webbed sole on Z = 0.000!
            (0.022, -0.028, 0.090, 0.112),  # 1: thick flat flipper edge
            (0.058, -0.005, 0.068, 0.082),  # 2: arched upper instep
            (0.115,  0.015, 0.055, 0.060),  # 3: ankle embedded cleanly inside coat_body!
        ]
        f_rings = []
        for zv, cyo, rx, ry in f_prof:
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * (s / 8.0)
                # Slight broader toe-fan at front (-Y)
                front_w = 1.15 if math.cos(ang) < 0 else 0.85
                p_loc = Vector((-rx * front_w * math.sin(ang), cyo + ry * math.cos(ang), zv))
                ring.append(fpos + frot @ p_loc)
            f_rings.append(ring)
        mb.add_lofted_tube(
            fname, "webbed_foot", f_rings,
            c_bot_override=fpos + frot @ Vector((0.0, -0.032, 0.000)),  # Strictly flat on Z = 0.000!
            c_top_override=fpos + frot @ Vector((0.0,  0.015, 0.130)),
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

    # 3. TALL HOLLOW UPTURNED FUNNEL-COLLAR (`collar_hood`) — Double-walled watertight flared hood-collar!
    # Wide high back/side hood walls flare dramatically up, while the FRONT (-Y) dips into a deep open V-mouth
    # cleanly revealing the pitch-black void & 4 glowing yellow eyes!
    collar_ctr = Vector((0.000, -0.012, 0.605))
    n_seg_col = 12
    # Stations go: outer base -> outer mid -> outer rim -> inner rim -> inner deep cavity!
    collar_prof = [
        # (dz, rx, ry, v_frac, front_dip)
        (-0.045, 0.168, 0.158, 0.00, 0.015),  # 0: outer base seated deep in coat shoulders
        ( 0.088, 0.212, 0.195, 0.24, 0.075),  # 1: outer flaring mid-wall
        ( 0.228, 0.252, 0.228, 0.48, 0.195),  # 2: wide tall hood crest with DEEP open front V-cleft!
        ( 0.236, 0.224, 0.200, 0.56, 0.190),  # 3: thick beveled inner upper rim!
        ( 0.085, 0.180, 0.164, 0.80, 0.070),  # 4: deep shadowed inner wall
        (-0.015, 0.128, 0.120, 1.00, 0.010),  # 5: inner cavity floor!
    ]
    collar_rings = []
    collar_vs = []
    for dz, rx, ry, vf, fdip in collar_prof:
        ring = []
        for s in range(n_seg_col):
            ang = 2.0 * math.pi * (s / n_seg_col)  # s=n/2 (-Y) is FRONT V-notch!
            front_f = max(0.0, -math.cos(ang)) ** 1.35  # broad, clean open triangular front V-mouth!
            x = -rx * math.sin(ang)
            y = ry * math.cos(ang) - 0.036 * front_f * (1.0 if dz > 0.12 else 0.35)
            z = dz - fdip * front_f
            ring.append(collar_ctr + Vector((x, y, z)))
        collar_rings.append(ring)
        collar_vs.append(vf)
    mb.add_lofted_tube(
        "collar_hood", "moss_collar",
        collar_rings, rings_v=collar_vs,
        c_bot_override=collar_ctr + Vector((0.0, 0.0, -0.055)),
        c_top_override=collar_ctr + Vector((0.0, 0.0, -0.018)),  # deep dark cavity floor!
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )

    # 4. PITCH-BLACK SHADOWED HEAD WITH 4 ASYMMETRIC GLOWING EYES (`eye_head`)
    # Nested cleanly inside the open V-mouth of `collar_hood`, facing dead-center -Y (U = 0.50)!
    eye_ctr = Vector((0.000, -0.048, 0.728))
    eye_prof = [
        (-0.088, 0.078, 0.078),
        (-0.052, 0.112, 0.114),
        ( 0.000, 0.124, 0.126),
        ( 0.052, 0.108, 0.110),
        ( 0.084, 0.072, 0.074),
    ]
    eye_rings = []
    for dz, rx, ry in eye_prof:
        ring = []
        for s in range(12):
            ang = 2.0 * math.pi * (s / 12.0)  # s=6 -> -Y front face!
            ring.append(eye_ctr + Vector((-rx * math.sin(ang), ry * math.cos(ang), dz)))
        eye_rings.append(ring)
    mb.add_lofted_tube(
        "eye_head", "void_eyes",
        eye_rings,
        c_bot_override=eye_ctr + Vector((0.0, 0.0, -0.098)),
        c_top_override=eye_ctr + Vector((0.0, 0.0,  0.094)),
        flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # 5. FOUR CARVED IVORY BONE TOGGLE CLASPS (`bone_0..3`) DOWN THE FRONT CENTER PLACKET!
    bone_specs = [
        ("bone_0", Vector((0.000, -0.205, 0.525)), 0.054,  3.0),
        ("bone_1", Vector((0.000, -0.220, 0.432)), 0.056, -2.5),
        ("bone_2", Vector((0.000, -0.236, 0.340)), 0.058,  2.0),
        ("bone_3", Vector((0.000, -0.252, 0.248)), 0.058, -3.5),
    ]
    for bname, bpos, blen, btilt in bone_specs:
        build_bone_toggle(mb, bname, bpos, half_len=blen, tilt_y=btilt)

    # 6. WIDE BELL-FLARED HANGING SLEEVES (`sleeve_r` on -X, `sleeve_l` on +X)
    # Right sleeve (-X, viewer's left): drapes generously downward over scoop-holding arm
    build_ptf_tube(
        mb, "sleeve_r", "moss_coat",
        centers=[
            Vector((-0.145, -0.015, 0.565)),  # 0: shoulder inside coat_body
            Vector((-0.250, -0.032, 0.510)),  # 1: upper draped arm
            Vector((-0.320, -0.055, 0.415)),  # 2: wide flaring bell elbow
            Vector((-0.340, -0.075, 0.315)),  # 3: wide draped hanging cuff!
        ],
        radii_xy=[
            (0.090, 0.090),
            (0.102, 0.098),
            (0.118, 0.112),
            (0.132, 0.118),
        ],
        n_seg=10, flat_caps=True, flat_all=False, cap_uv_band=0.06,
        c_top_override=Vector((-0.310, -0.062, 0.375)),  # recessed dark interior cuff!
    )

    # Left sleeve (+X, viewer's right): sweeps outward horizontally to the beckoning clawed hand
    build_ptf_tube(
        mb, "sleeve_l", "moss_coat",
        centers=[
            Vector((0.145, -0.015, 0.565)),  # 0: shoulder inside coat_body
            Vector((0.225, -0.025, 0.555)),  # 1: upper arm out
            Vector((0.295, -0.035, 0.540)),  # 2: flaring mid-sleeve
            Vector((0.340, -0.045, 0.520)),  # 3: wide open bell cuff!
        ],
        radii_xy=[
            (0.086, 0.086),
            (0.094, 0.090),
            (0.108, 0.100),
            (0.122, 0.108),
        ],
        n_seg=10, flat_caps=True, flat_all=False, cap_uv_band=0.06,
        c_top_override=Vector((0.300, -0.040, 0.530)),  # recessed dark interior cuff!
    )

    # 7. HUGE WOVEN WICKER BACK-BASKET (`basket_body`), POPPED LID (`basket_lid`), HANDLE (`lid_handle`) & STRAPS!
    # Tilted diagonally back-left (-X, +Y) so woven dome lid & top loop handle peek proudly above the left shoulder!
    bsk_base = Vector((-0.125, 0.195, 0.405))
    bsk_rot = Euler((math.radians(-16.0), math.radians(-20.0), math.radians(10.0)), "XYZ").to_matrix()

    def bsk_pt(lx: float, ly: float, lz: float) -> Vector:
        return bsk_base + bsk_rot @ Vector((lx, ly, lz))

    bsk_prof = [
        (0.000, 0.138, 0.132),  # 0: rounded wicker bottom
        (0.078, 0.166, 0.156),  # 1: lower basket swell
        (0.220, 0.190, 0.178),  # 2: mid woven belly
        (0.365, 0.210, 0.198),  # 3: upper flared rim
        (0.405, 0.216, 0.202),  # 4: thick braided rim lip!
    ]
    bsk_rings = []
    for lz, rx, ry in bsk_prof:
        ring = []
        for s in range(12):
            ang = 2.0 * math.pi * (s / 12.0)
            ring.append(bsk_pt(-rx * math.sin(ang), ry * math.cos(ang), lz))
        bsk_rings.append(ring)
    mb.add_lofted_tube(
        "basket_body", "wicker_basket", bsk_rings,
        c_bot_override=bsk_pt(0.0, 0.0, -0.025),
        c_top_override=bsk_pt(0.0, 0.0,  0.350),  # recessed top mouth for overflowing mist!
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # Popped-ajar domed woven wicker lid tilted proudly over the overflowing seafoam mist!
    lid_ctr = bsk_pt(-0.048, 0.022, 0.475)
    lid_rot = bsk_rot @ Euler((math.radians(-10.0), math.radians(-18.0), 0.0), "XYZ").to_matrix()
    lid_prof = [
        (-0.014, 0.208, 0.198),  # 0: underside rim
        ( 0.006, 0.218, 0.208),  # 1: thick braided lid edge
        ( 0.046, 0.152, 0.146),  # 2: gently domed upper slope
        ( 0.070, 0.072, 0.070),  # 3: top crown
    ]
    lid_rings = []
    for lz, rx, ry in lid_prof:
        ring = []
        for s in range(12):
            ang = 2.0 * math.pi * (s / 12.0)
            ring.append(lid_ctr + lid_rot @ Vector((-rx * math.sin(ang), ry * math.cos(ang), lz)))
        lid_rings.append(ring)
    mb.add_lofted_tube(
        "basket_lid", "wicker_basket", lid_rings,
        c_bot_override=lid_ctr + lid_rot @ Vector((0.0, 0.0, -0.008)),
        c_top_override=lid_ctr + lid_rot @ Vector((0.0, 0.0,  0.078)),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # Cute arched woven wicker top handle loop on top of the popped lid!
    hdl_ctr = lid_ctr + lid_rot @ Vector((0.0, 0.0, 0.078))
    hdl_axis = (lid_rot @ Vector((0.0, 1.0, 0.0))).normalized()
    mb.add_torus("lid_handle", "wicker_basket", hdl_ctr, hdl_axis, major_r=0.040, minor_r=0.013, segs_u=10, segs_v=4, smooth=True)

    # Two thick braided leather/rope backpack shoulder straps looping over both shoulders into the basket!
    build_ptf_tube(
        mb, "strap_r", "leather_strap",
        centers=[
            bsk_pt(-0.10, -0.10, 0.34),         # 0: upper-left basket anchor
            Vector((-0.185,  0.055, 0.655)),    # 1: over right (-X) shoulder crest
            Vector((-0.195, -0.135, 0.565)),    # 2: front right chest curve
            Vector((-0.230, -0.155, 0.445)),    # 3: under right arm
            Vector((-0.235,  0.035, 0.395)),    # 4: sweeping back around flank
            bsk_pt(-0.11, -0.08, 0.09),         # 5: lower basket anchor
        ],
        radii_xy=[(0.024, 0.016)] * 6,
        n_seg=6, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )
    build_ptf_tube(
        mb, "strap_l", "leather_strap",
        centers=[
            bsk_pt( 0.13, -0.10, 0.32),         # 0: upper-right basket anchor
            Vector(( 0.155,  0.065, 0.640)),    # 1: over left (+X) shoulder crest
            Vector(( 0.175, -0.135, 0.550)),    # 2: front left chest curve
            Vector(( 0.215, -0.145, 0.430)),    # 3: under left arm
            Vector(( 0.205,  0.055, 0.375)),    # 4: sweeping back toward basket
            bsk_pt( 0.12, -0.06, 0.08),         # 5: lower basket anchor
        ],
        radii_xy=[(0.024, 0.016)] * 6,
        n_seg=6, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 8. GAUNT PLUM-PURPLE FOREARMS & CLAWED HANDS (`arm_r`, `arm_l`, `claw_0..3`)
    # Right arm (-X): emerges downward from sleeve_r, gripping the pewter scoop handle!
    build_ptf_tube(
        mb, "arm_r", "plum_skin",
        centers=[
            Vector((-0.285, -0.048, 0.465)),  # 0: inside sleeve_r
            Vector((-0.305, -0.085, 0.395)),  # 1: slender bony forearm
            Vector((-0.310, -0.142, 0.338)),  # 2: wrist
            Vector((-0.300, -0.195, 0.302)),  # 3: gripping palm wrapping scoop handle!
            Vector((-0.288, -0.228, 0.285)),  # 4: curled fingers
        ],
        radii_xy=[
            (0.032, 0.030),
            (0.027, 0.026),
            (0.024, 0.023),
            (0.034, 0.030),
            (0.024, 0.022),
        ],
        n_seg=6, flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # Left arm (+X): extends dramatically outward from sleeve_l into beckoning splayed claw-hand!
    palm_l = Vector((0.425, -0.092, 0.525))
    build_ptf_tube(
        mb, "arm_l", "plum_skin",
        centers=[
            Vector((0.265, -0.032, 0.542)),  # 0: inside sleeve_l
            Vector((0.335, -0.055, 0.538)),  # 1: bony forearm
            Vector((0.388, -0.078, 0.535)),  # 2: slender wrist
            palm_l,                           # 3: gnarled palm
            Vector((0.452, -0.105, 0.515)),  # 4: knuckle ridge
        ],
        radii_xy=[
            (0.030, 0.028),
            (0.025, 0.024),
            (0.023, 0.022),
            (0.032, 0.026),
            (0.024, 0.020),
        ],
        n_seg=6, flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # 4 Dramatic Crooked Splayed Beckoning Claws/Fingers (`claw_0..3`) radiating from `arm_l`!
    claw_specs = [
        # (name, pts[4], radii[4])
        ("claw_0", [  # Top arched index finger
            palm_l + Vector((0.015, -0.010,  0.014)),
            palm_l + Vector((0.056, -0.022,  0.045)),
            palm_l + Vector((0.095, -0.030,  0.030)),
            palm_l + Vector((0.108, -0.035, -0.008)),
        ], [0.013, 0.011, 0.009, 0.005]),
        ("claw_1", [  # Middle long splayed claw
            palm_l + Vector((0.020, -0.006,  0.004)),
            palm_l + Vector((0.064, -0.010,  0.006)),
            palm_l + Vector((0.100, -0.015, -0.026)),
            palm_l + Vector((0.105, -0.022, -0.065)),
        ], [0.013, 0.011, 0.009, 0.005]),
        ("claw_2", [  # Ring curled finger
            palm_l + Vector((0.018,  0.004, -0.008)),
            palm_l + Vector((0.052,  0.005, -0.034)),
            palm_l + Vector((0.072, -0.004, -0.072)),
            palm_l + Vector((0.064, -0.015, -0.102)),
        ], [0.012, 0.010, 0.008, 0.005]),
        ("claw_3", [  # Downward opposing thumb
            palm_l + Vector((0.002, -0.016, -0.010)),
            palm_l + Vector((0.010, -0.038, -0.046)),
            palm_l + Vector((0.026, -0.050, -0.078)),
            palm_l + Vector((0.042, -0.046, -0.096)),
        ], [0.013, 0.011, 0.009, 0.005]),
    ]
    for cname, cpts, crads in claw_specs:
        build_ptf_tube(
            mb, cname, "plum_skin",
            cpts, [(r, r) for r in crads], n_seg=4,
            flat_caps=False, flat_all=False, cap_uv_band=0.06,
        )

    # 9. WEATHERED PEWTER/TIN HOLLOW GRAIN SCOOP (`scoop_handle` + `scoop_bowl`) IN RIGHT HAND (-X)!
    # Angled forward-right (+X, -Y, -Z) pouring billowing seafoam mist out of its open U-shaped trough!
    scoop_ctr = Vector((-0.228, -0.278, 0.258))
    scoop_rot = Euler((math.radians(-22.0), math.radians(18.0), math.radians(-38.0)), "XYZ").to_matrix()

    def scp_pt(lx: float, ly: float, lz: float) -> Vector:
        return scoop_ctr + scoop_rot @ Vector((lx, ly, lz))

    # Turned cylindrical metal scoop handle gripped cleanly by `arm_r`!
    build_ptf_tube(
        mb, "scoop_handle", "pewter_metal",
        centers=[
            scp_pt(0.0,  0.195, 0.010),  # 0: pommel end above wrist
            scp_pt(0.0,  0.145, 0.010),  # 1: gripped shaft inside hand
            scp_pt(0.0,  0.075, 0.008),  # 2: ferrule collar joining scoop back!
        ],
        radii_xy=[
            (0.022, 0.022),
            (0.017, 0.017),
            (0.024, 0.024),
        ],
        n_seg=6, flat_caps=True, flat_all=False, cap_uv_band=0.07,
    )

    # Genuine hollow watertight U-shaped pewter scoop trough (`scoop_bowl`) with clean rolled front rim!
    scp_prof = [
        # (ly, rx, rz_bot, rz_top) — double-walled hollow scoop with 2-step rolled bevel lip -> 0 opposing normals!
        ( 0.088, 0.058, -0.052, 0.044),  # 0: closed back wall base
        ( 0.025, 0.086, -0.070, 0.064),  # 1: wide curved body
        (-0.068, 0.094, -0.068, 0.062),  # 2: flared front outer rim
        (-0.082, 0.088, -0.062, 0.056),  # 3: rolled front lip apex!
        (-0.074, 0.076, -0.052, 0.046),  # 4: inner lip bevel!
        ( 0.020, 0.066, -0.050, 0.046),  # 5: deep inner trough wall
        ( 0.068, 0.042, -0.036, 0.030),  # 6: inner back floor!
    ]
    scp_rings = []
    n_seg_scp = 10
    for ly, rx, rzb, rzt in scp_prof:
        ring = []
        for s in range(n_seg_scp):
            ang = 2.0 * math.pi * (s / n_seg_scp)
            ca, sa = math.cos(ang), math.sin(ang)
            x = rx * sa
            z = rzt * ca if ca >= 0 else rzb * (-ca)
            # Scoop front lip slopes back cleanly at top (+Z) so mouth faces up-forward!
            lip_cut = 0.052 * max(0.0, ca) if ly < -0.03 else 0.0
            ring.append(scp_pt(x, ly + lip_cut, z))
        scp_rings.append(ring)
    mb.add_lofted_tube(
        "scoop_bowl", "pewter_metal", scp_rings,
        c_bot_override=scp_pt(0.0, 0.096, 0.000),
        c_top_override=scp_pt(0.0, 0.072, 0.000),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 10. HANGING TAN HIP CORD (`cup_cord`) + 3 DANGLING PEWTER MEASURING CUPS (`cup_0..2`) ON LOWER-RIGHT (+X) SKIRT!
    cord_pts = [
        Vector((0.065, -0.232, 0.355)),  # 0: knotted cleanly into front coat waist
        Vector((0.125, -0.258, 0.312)),  # 1: cup 0 hang point
        Vector((0.188, -0.262, 0.285)),  # 2: cup 1 hang point
        Vector((0.252, -0.246, 0.262)),  # 3: cup 2 hang point
        Vector((0.295, -0.215, 0.245)),  # 4: tucked cleanly into side coat skirt
    ]
    build_ptf_tube(
        mb, "cup_cord", "leather_strap",
        cord_pts, [(0.009, 0.009)] * 5, n_seg=4,
        flat_caps=True, flat_all=False, cap_uv_band=0.07,
    )
    build_tin_cup(mb, "cup_0", Vector((0.122, -0.264, 0.298)), (-12.0, -14.0,  10.0), r_top=0.028, r_bot=0.035, height=0.066)
    build_tin_cup(mb, "cup_1", Vector((0.186, -0.268, 0.270)), (-14.0, -18.0,  18.0), r_top=0.027, r_bot=0.034, height=0.064)
    build_tin_cup(mb, "cup_2", Vector((0.248, -0.250, 0.246)), (-16.0, -24.0,  26.0), r_top=0.026, r_bot=0.033, height=0.062)

    # 11. THREE ICONIC BILLOWING SEAFOAM-WHITE MURK/MIST PLUMES (`murk_back`, `murk_side`, `murk_scoop`)!
    # Smooth, lush, sculpted vapor ribbons with gentle bend radii -> ZERO self-intersections & ZERO opposing normals!
    # `murk_back`: Surges thick out of the open wicker basket (bridging `basket_body` <-> `basket_lid` <-> `collar_hood`!)
    build_ptf_tube(
        mb, "murk_back", "seafoam_murk",
        centers=[
            bsk_pt(-0.07, -0.02, 0.36),        # 0: deeply rooted inside wicker basket mouth
            bsk_pt(-0.02, -0.01, 0.43),        # 1: wedged firmly under popped `basket_lid` (connects lid!)
            Vector((-0.140,  0.145, 0.835)),   # 2: billowing crest behind left collar
            Vector((-0.020,  0.135, 0.865)),   # 3: lofty arch curling over collar rim
            Vector(( 0.110,  0.105, 0.845)),   # 4: sweeping rightward over back
            Vector(( 0.205,  0.075, 0.780)),   # 5: cascading down behind right shoulder
            Vector(( 0.255,  0.045, 0.680)),   # 6: merging cleanly into `murk_side`!
        ],
        radii_xy=[
            (0.064, 0.052),
            (0.074, 0.058),
            (0.068, 0.056),
            (0.062, 0.050),
            (0.054, 0.044),
            (0.048, 0.040),
            (0.040, 0.036),
        ],
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # `murk_side`: Dramatic swirling seafoam S-plume coiling around the outstretched +X clawed hand & sleeve!
    build_ptf_tube(
        mb, "murk_side", "seafoam_murk",
        centers=[
            Vector((0.235,  0.035, 0.685)),   # 0: connected smoothly to `murk_back` & upper coat
            Vector((0.335,  0.025, 0.675)),   # 1: curling over `+X` sleeve
            Vector((0.445,  0.010, 0.635)),   # 2: arching above the beckoning claws
            Vector((0.505, -0.025, 0.540)),   # 3: outer rightmost plume crest (defines +X!)
            Vector((0.495, -0.065, 0.425)),   # 4: sweeping gracefully underneath claws
            Vector((0.405, -0.090, 0.365)),   # 5: curling inward beneath sleeve_l
            Vector((0.295, -0.105, 0.358)),   # 6: tapering mist tail kissing side coat!
        ],
        radii_xy=[
            (0.042, 0.038),
            (0.052, 0.044),
            (0.056, 0.048),
            (0.058, 0.050),
            (0.052, 0.044),
            (0.042, 0.036),
            (0.024, 0.020),
        ],
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # `murk_scoop`: Lush ribbon of glowing seafoam mist pouring smoothly out of the hollow pewter scoop across the front skirt!
    build_ptf_tube(
        mb, "murk_scoop", "seafoam_murk",
        centers=[
            scp_pt(0.00,  0.015, 0.002),      # 0: deeply seated inside hollow pewter `scoop_bowl`!
            Vector((-0.205, -0.330, 0.228)),  # 1: overflowing over front scoop lip
            Vector((-0.125, -0.372, 0.175)),  # 2: cascading forward-right
            Vector((-0.025, -0.382, 0.138)),  # 3: sweeping across lower front placket
            Vector(( 0.088, -0.362, 0.128)),  # 4: buoyant curve across front skirt
            Vector(( 0.188, -0.328, 0.155)),  # 5: playful upturned mist swirl!
            Vector(( 0.238, -0.302, 0.202)),  # 6: wispy curling vapor finial
        ],
        radii_xy=[
            (0.044, 0.036),
            (0.050, 0.040),
            (0.052, 0.044),
            (0.048, 0.040),
            (0.042, 0.036),
            (0.032, 0.028),
            (0.016, 0.014),
        ],
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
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
# Procedural 4x1024x1024 Moss Wool, Wicker, Pewter, Bone, Plum Skin & Murk PBR Baker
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
    Paint 4x1024x1024 weathered mossy-green wool coat, pitch-black hollow collar + 4 glowing eyes,
    woven chestnut wicker basket, aged pewter scoop/cups, carved ivory bone clasps, dusty plum skin,
    and swirling ethereal seafoam-white murk plumes matching `murk_peddle.jpg`!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.14, 0.19, 0.12), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.72, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    MOSS_DARK    = np.array([0.085, 0.145, 0.080], dtype=np.float32)  # Deep forest-moss coat shadow
    MOSS_MID     = np.array([0.195, 0.295, 0.140], dtype=np.float32)  # Weathered olive-moss wool
    MOSS_TRIM    = np.array([0.380, 0.440, 0.220], dtype=np.float32)  # Faded chartreuse-moss edge wear
    VOID_BLACK   = np.array([0.015, 0.015, 0.018], dtype=np.float32)  # Cavernous shadow inside collar
    EYE_GLOW     = np.array([1.000, 0.960, 0.720], dtype=np.float32)  # Warm pale-yellow glowing eyes!
    WICKER_DARK  = np.array([0.210, 0.125, 0.068], dtype=np.float32)  # Deep chestnut wicker crevice
    WICKER_HI    = np.array([0.520, 0.345, 0.195], dtype=np.float32)  # Warm honey-brown reed weave
    STRAP_DARK   = np.array([0.240, 0.155, 0.088], dtype=np.float32)  # Braided brown rope/leather strap
    STRAP_HI     = np.array([0.460, 0.315, 0.180], dtype=np.float32)
    PLUM_DARK    = np.array([0.165, 0.120, 0.180], dtype=np.float32)  # Shadowed plum-purple claws
    PLUM_HI      = np.array([0.340, 0.255, 0.345], dtype=np.float32)  # Dusty violet knuckle highlight
    FOOT_DARK    = np.array([0.160, 0.125, 0.125], dtype=np.float32)  # Dark plum-brown webbed feet
    FOOT_HI      = np.array([0.320, 0.255, 0.220], dtype=np.float32)
    BONE_IVORY   = np.array([0.840, 0.765, 0.560], dtype=np.float32)  # Aged bone toggle ivory
    BONE_SHADE   = np.array([0.460, 0.385, 0.255], dtype=np.float32)
    PEWTER_DARK  = np.array([0.300, 0.300, 0.290], dtype=np.float32)  # Weathered antique tin/pewter
    PEWTER_HI    = np.array([0.660, 0.650, 0.610], dtype=np.float32)
    MURK_DEEP    = np.array([0.420, 0.560, 0.500], dtype=np.float32)  # Misty seafoam-sage core swirl
    MURK_BRIGHT  = np.array([0.840, 0.915, 0.860], dtype=np.float32)  # Ethereal pale ghostly seafoam!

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

        seed = 1300 + idx * 41
        wrap = role in ("moss_coat", "moss_collar", "void_eyes", "wicker_basket", "pewter_metal", "plum_skin", "seafoam_murk")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        weave_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 11, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 58.0, 58.0, 2, seed + 23, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.78, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "moss_coat":
            # Heavy coarse weathered moss-green wool greatcoat with vertical cloth folds & chartreuse worn hems!
            folds = 0.5 + 0.5 * np.cos(U * 6.0 * 2.0 * math.pi)
            t = np.clip(0.28 + 0.34 * folds + 0.30 * soft_n + 0.14 * weave_n, 0.0, 1.0)
            tile_col = MOSS_DARK * (1.0 - t[..., None]) + MOSS_MID * t[..., None]
            # Subtle faded chartreuse-moss highlights along fold ridges & lower hem/cuff wear
            ridge = smoothstep(0.68, 0.96, folds * 0.7 + soft_n * 0.4)
            hem_wear = (1.0 - smoothstep(0.06, 0.22, V)) * 0.45
            trim_m = np.clip(ridge * 0.42 + hem_wear, 0.0, 0.75)
            tile_col = tile_col * (1.0 - trim_m[..., None]) + MOSS_TRIM * trim_m[..., None]
            # Dark vertical front coat opening slit down U = 0.50 on `coat_body`!
            if name == "coat_body":
                slit = 1.0 - smoothstep(0.008, 0.022, np.abs(U - 0.50))
                tile_col = tile_col * (1.0 - 0.72 * slit[..., None])
            # Dark interior cuff shadow on sleeves near top cap V > 0.88!
            if name in ("sleeve_r", "sleeve_l"):
                cuff_in = smoothstep(0.84, 0.94, V)
                tile_col = tile_col * (1.0 - 0.85 * cuff_in[..., None])
            tile_col *= (0.88 + 0.22 * fine_n[..., None])
            tile_ao = np.clip(0.48 + 0.48 * folds * (0.65 + 0.35 * soft_n), 0.28, 1.0)
            tile_rough = np.clip(0.86 + 0.10 * (1.0 - fine_n), 0.74, 0.98)
            tile_h = np.clip(0.36 + 0.34 * folds + 0.18 * weave_n + 0.10 * fine_n, 0.0, 1.0)

        elif role == "moss_collar":
            # Upturned funnel-collar: weathered moss-green outer wall (V < 0.52), chartreuse worn rim (V ~ 0.50),
            # plunging into VELVETY PITCH-BLACK INTERIOR SHADOW (V > 0.58) so the 4 eyes glow out of darkness!
            inner_m = smoothstep(0.51, 0.61, V)
            rim_m = 1.0 - smoothstep(0.025, 0.075, np.abs(V - 0.50))
            t = np.clip(0.32 + 0.42 * soft_n + 0.22 * weave_n, 0.0, 1.0)
            outer_c = MOSS_DARK * (1.0 - t[..., None]) + MOSS_MID * t[..., None]
            outer_c = outer_c * (1.0 - 0.55 * rim_m[..., None]) + MOSS_TRIM * (0.55 * rim_m[..., None])
            tile_col = outer_c * (1.0 - inner_m[..., None]) + VOID_BLACK * inner_m[..., None]
            tile_ao = np.clip((0.68 + 0.30 * soft_n) * (1.0 - 0.75 * inner_m), 0.15, 1.0)
            tile_rough = np.clip(0.86 + 0.10 * inner_m, 0.76, 0.98)
            tile_h = np.clip(0.45 + 0.24 * weave_n * (1.0 - inner_m) + 0.14 * rim_m, 0.0, 1.0)

        elif role == "void_eyes":
            # Pitch-black void face inside collar with 4 ICONIC ASYMMETRIC GLOWING PALE-YELLOW EYES!
            # U = 0.50 is DEAD-CENTER FRONT (-Y)!
            tile_col = np.broadcast_to(VOID_BLACK, (h_px, w_px, 3)).copy()
            eye_specs = [
                (0.440, 0.535, 0.052, 0.068, True),   # Big charismatic left eye with pinpoint dark pupil!
                (0.522, 0.592, 0.029, 0.038, False),  # Upper-middle eye
                (0.514, 0.455, 0.028, 0.036, False),  # Lower-middle eye
                (0.578, 0.515, 0.026, 0.034, False),  # Rightmost eye
            ]
            glow_acc = np.zeros_like(U)
            pupil_acc = np.zeros_like(U)
            for eu, ev, ru, rv, has_pupil in eye_specs:
                d = np.sqrt(((U - eu) / ru) ** 2 + ((V - ev) / rv) ** 2)
                g = 1.0 - smoothstep(0.58, 1.08, d)
                glow_acc = np.maximum(glow_acc, g)
                if has_pupil:
                    dp = np.sqrt(((U - (eu - 0.005)) / (ru * 0.24)) ** 2 + ((V - ev) / (rv * 0.24)) ** 2)
                    pupil_acc = np.maximum(pupil_acc, 1.0 - smoothstep(0.55, 1.0, dp))

            lit = np.clip(glow_acc * (1.0 - 0.88 * pupil_acc), 0.0, 1.0)
            tile_col = VOID_BLACK * (1.0 - lit[..., None]) + EYE_GLOW * lit[..., None]
            tile_em = EYE_GLOW * (lit * 1.00)[..., None]
            tile_ao = np.clip(0.35 + 0.65 * lit, 0.25, 1.0)
            tile_rough = np.clip(0.95 - 0.70 * lit, 0.20, 0.96)
            tile_h = np.clip(0.45 + 0.30 * lit, 0.0, 1.0)

        elif role == "wicker_basket":
            # Crisp woven chestnut-brown reed wicker cross-hatch basketry!
            if name == "basket_lid":
                # Concentric woven lid coils + radial ribs
                hoop = 0.5 + 0.5 * np.sin(V * 14.0 * 2.0 * math.pi)
                rib = 0.5 + 0.5 * np.sin(U * 22.0 * 2.0 * math.pi)
            else:
                # Staggered horizontal woven wicker strips + vertical upright staves!
                row_idx = np.floor(V * 24.0)
                stagger = (row_idx % 2.0) * 0.5
                hoop = 0.5 + 0.5 * np.sin(V * 24.0 * 2.0 * math.pi)
                rib = 0.5 + 0.5 * np.sin((U * 18.0 + stagger) * 2.0 * math.pi)
            wicker = np.clip(0.58 * hoop + 0.42 * rib, 0.0, 1.0)
            t = np.clip(0.18 + 0.68 * wicker + 0.18 * soft_n, 0.0, 1.0)
            tile_col = WICKER_DARK * (1.0 - t[..., None]) + WICKER_HI * t[..., None]
            tile_col *= (0.90 + 0.18 * fine_n[..., None])
            tile_ao = np.clip(0.42 + 0.56 * wicker, 0.26, 1.0)
            tile_rough = np.clip(0.76 + 0.14 * (1.0 - wicker), 0.58, 0.92)
            tile_h = np.clip(0.24 + 0.60 * wicker + 0.10 * fine_n, 0.0, 1.0)

        elif role == "leather_strap":
            # Braided chestnut hemp/leather backpack straps & cup cord!
            twist = 0.5 + 0.5 * np.sin((V * 22.0 + U * 3.0) * 2.0 * math.pi)
            t = np.clip(0.25 + 0.55 * twist + 0.18 * soft_n, 0.0, 1.0)
            tile_col = STRAP_DARK * (1.0 - t[..., None]) + STRAP_HI * t[..., None]
            tile_ao = np.clip(0.48 + 0.48 * twist, 0.30, 1.0)
            tile_rough = np.clip(0.78 - 0.10 * twist, 0.58, 0.90)
            tile_h = np.clip(0.32 + 0.52 * twist, 0.0, 1.0)

        elif role == "plum_skin":
            # Gaunt dusty-violet/plum clawed arms & crooked fingers!
            t = np.clip(0.30 + 0.46 * soft_n + 0.22 * weave_n, 0.0, 1.0)
            tile_col = PLUM_DARK * (1.0 - t[..., None]) + PLUM_HI * t[..., None]
            tile_col *= (0.92 + 0.16 * fine_n[..., None])
            tile_ao = np.clip(0.64 + 0.32 * soft_n, 0.38, 1.0)
            tile_rough = np.clip(0.62 + 0.16 * (1.0 - fine_n), 0.44, 0.80)
            tile_h = np.clip(0.48 + 0.18 * weave_n, 0.0, 1.0)

        elif role == "webbed_foot":
            # Wide dark plum-brown webbed/fan feet with subtle toe-rib creases!
            ribs = 0.5 + 0.5 * np.sin(U * 5.0 * 2.0 * math.pi)
            t = np.clip(0.26 + 0.38 * ribs + 0.32 * soft_n, 0.0, 1.0)
            tile_col = FOOT_DARK * (1.0 - t[..., None]) + FOOT_HI * t[..., None]
            tile_ao = np.clip(0.55 + 0.40 * ribs, 0.32, 1.0)
            tile_rough = np.clip(0.72 + 0.14 * (1.0 - soft_n), 0.52, 0.88)
            tile_h = np.clip(0.42 + 0.30 * ribs + 0.12 * fine_n, 0.0, 1.0)

        elif role == "bone_toggle":
            # Carved aged ivory femur-bone clasp with dark twine binding wrapped tightly around the center waist (V ~ 0.50)!
            bind_m = 1.0 - smoothstep(0.055, 0.095, np.abs(V - 0.50))
            t = np.clip(0.42 + 0.38 * soft_n + 0.18 * weave_n, 0.0, 1.0)
            bone_c = BONE_SHADE * (1.0 - t[..., None]) + BONE_IVORY * t[..., None]
            tile_col = bone_c * (1.0 - bind_m[..., None]) + STRAP_DARK * bind_m[..., None]
            tile_ao = np.clip(0.70 + 0.25 * soft_n - 0.28 * bind_m, 0.35, 1.0)
            tile_rough = np.clip(0.48 + 0.32 * bind_m, 0.34, 0.88)
            tile_h = np.clip(0.52 + 0.16 * soft_n + 0.22 * bind_m, 0.0, 1.0)

        elif role == "pewter_metal":
            # Hammered weathered antique pewter/tin scoop & measuring buckets (metallic satin sheen + patina!)
            patina = fbm_2d(U, V, 14.0, 14.0, 3, seed + 29, wrap_u=wrap)
            t = np.clip(0.26 + 0.52 * patina + 0.20 * fine_n, 0.0, 1.0)
            tile_col = PEWTER_DARK * (1.0 - t[..., None]) + PEWTER_HI * t[..., None]
            # Slight subtle seam bands on cups/scoop
            band = 1.0 - smoothstep(0.03, 0.07, np.abs(V - 0.82))
            tile_col = tile_col * (1.0 - 0.18 * band[..., None])
            tile_ao = np.clip(0.68 + 0.28 * patina, 0.42, 1.0)
            tile_rough = np.clip(0.32 + 0.26 * (1.0 - patina), 0.20, 0.64)
            tile_metal = np.clip(0.84 - 0.16 * (1.0 - patina), 0.58, 0.92)
            tile_h = np.clip(0.48 + 0.22 * fine_n + 0.14 * band, 0.0, 1.0)

        elif role == "seafoam_murk":
            # Lush, swirling ethereal seafoam-sage mist plumes with rich sculpted vapor depth & subtle ghostly glow!
            swirl = fbm_2d(U + 0.24 * np.sin(V * 10.0), V * 1.4, 7.0, 12.0, 3, seed + 17, wrap_u=True)
            wisp = 0.5 + 0.5 * np.sin((U * 4.0 + V * 6.0 + 1.5 * swirl) * 2.0 * math.pi)
            t = np.clip(0.20 + 0.46 * wisp + 0.32 * swirl, 0.0, 1.0)
            tile_col = MURK_DEEP * (1.0 - t[..., None]) + MURK_BRIGHT * t[..., None]
            # Gentle ethereal luminous seafoam mist glow (preserves Cycles light/shadow depth!)
            tile_em = tile_col * (0.05 + 0.05 * wisp)[..., None]
            tile_ao = np.clip(0.62 + 0.36 * wisp, 0.44, 1.0)
            tile_rough = np.clip(0.88 - 0.08 * wisp, 0.74, 0.96)
            tile_h = np.clip(0.38 + 0.34 * wisp + 0.18 * swirl, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_MurkPeddle")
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
    bg_lit.inputs["Strength"].default_value = 0.58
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

    add_area("Key", (-1.85, -2.05, 2.35), (0.0, 0.0, 0.45), 255.0, 1.85, (1.00, 0.97, 0.93))
    add_area("Fill", (2.10, -1.55, 1.55), (0.0, 0.0, 0.45), 115.0, 2.30, (0.93, 0.96, 1.00))
    add_area("Rim", (0.25, 2.25, 2.15), (0.0, 0.0, 0.50), 175.0, 1.80, (0.98, 0.98, 1.00))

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
    toy_scale = 0.639  # Market max_m = 0.639m!
    orig_parent.scale = (toy_scale / mx, toy_scale / mx, toy_scale / mx)
    orig_parent.location = (-0.52 - cx * (toy_scale / mx), -cy * (toy_scale / mx), shelf_z - z0 * (toy_scale / mx))

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before]
    new_roots = [o for o in new_objs if o.parent is None]
    for r in new_roots:
        r.scale = (toy_scale, toy_scale, toy_scale)
        r.location = (+0.52, 0.0, shelf_z)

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

    add_shelf_slab("ShelfPlank", (0.0, 0.05, shelf_z - 0.025), (2.4, 0.75, 0.05), (0.58, 0.56, 0.54))
    add_shelf_slab("ShelfBack", (0.0, 0.44, shelf_z + 0.55), (2.4, 0.04, 1.25), (0.36, 0.37, 0.39))
    add_shelf_slab("ShelfTop", (0.0, 0.05, shelf_z + 1.15), (2.4, 0.75, 0.05), (0.48, 0.48, 0.48))

    cam_o.data.sensor_fit = "VERTICAL"
    cam_o.data.sensor_height = 24.0
    cam_o.data.lens = 24.0 / (2.0 * math.tan(math.radians(75.0) / 2.0))
    aim_camera(cam_o, (0.0, -2.00, 0.95), (0.0, 0.0, 0.93))

    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)


def render_proof_sheet(glb_path: Path, metrics: dict, proof_path: Path):
    panel = 440
    with tempfile.TemporaryDirectory(prefix="murk_peddle_proof_") as tmp:
        tmp_dir = Path(tmp)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam_o = setup_studio_scene(res_x=panel, res_y=panel, samples=26)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        views = [
            ("matched_3q", (-0.65, -2.05, 0.62), (0.0, 0.0, 0.46)),
            ("front",      ( 0.00, -2.18, 0.48), (0.0, 0.0, 0.46)),
            ("side_back",  ( 1.75,  1.25, 0.70), (0.0, 0.0, 0.46)),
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
        ("Gallery Reference (murk_peddle.jpg)", ref_fit),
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

    sheet = Image.new("RGB", (total_w, total_h), (26, 28, 34))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, hdr_h], fill=(32, 36, 44))
    red_pct = (1.0 - metrics["triangles"] / ORIGINAL_RAW_TRIS) * 100.0
    title = (
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
        f"({metrics['triangles']:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    )
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 10), title, fill=(242, 245, 250), font=f_title)
    draw.text((16, 38), sub, fill=(176, 184, 198), font=f_sub)

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        ry = hdr_h + pad + row_idx * (lbl_h + panel + pad)
        strip = Image.new("RGB", (lbl_h + panel, side_w), (54, 118, 72) if not is_gray else (78, 82, 92))
        sd = ImageDraw.Draw(strip)
        sd.text((12, 9), row_tag, fill=(245, 245, 248), font=f_lbl)
        sheet.paste(strip.rotate(90, expand=True), (0, ry))

        for col_idx, (label, img) in enumerate(panels_color):
            cx = side_w + pad + col_idx * (col_w + pad)
            draw.rectangle([cx, ry, cx + col_w, ry + lbl_h], fill=(42, 46, 54))
            lbl_txt = f"{label} [Luma]" if is_gray else label
            draw.text((cx + 8, ry + 5), lbl_txt, fill=(228, 232, 240), font=f_lbl)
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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_murk_peddle_mesh()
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
        "home": "market",
        "source_pack": "scenery/attic.glb",
        "max_m": 0.639,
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
        "material_names": ["M_MurkPeddle"],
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
