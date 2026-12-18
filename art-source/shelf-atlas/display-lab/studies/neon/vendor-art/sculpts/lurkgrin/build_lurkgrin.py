#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Lurkgrin (`lurkgrin`)
Gallery Source #178 · Home: `front20` (`scenery/loop.glb`, max_m: 0.526, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,600 tris vs 1,986 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 27 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Faceted angular peaked linen cowl/hood (`hood_dome`) & thick peaked diamond-arch opening rim
    (`hood_rim`) painted with bold crimson spiral flank markings & dorsal stripe, plus 2 ragged
    hanging crimson-tipped hood tails (`cowl_tail_l`, `cowl_tail_r`)
  - Deep shadowed face void (`face_core`) framing 2 huge staring aged-ivory eyes (`eye_l`, `eye_r`)
    with vertical black slit pupils and a massive cheek-to-cheek clenched piano-key grin
    (`teeth_block`) bordered by thick vivid crimson lips (`upper_lip`, `lower_lip`)
  - Hunched lean torso (`torso`) supported by 2 crouched angular hind legs (`leg_l`, `leg_r`) with
    crimson-dipped flat-soled wedge feet (`foot_l`, `foot_r`) planted on Z = 0.000
  - 2 long lanky angular knuckle-walking arms (`arm_l`, `arm_r`) with crimson chevron bands,
    broad blood-splattered palms (`palm_l`, `palm_r`), and 8 arched crimson-dipped clawed fingers
    (`finger_l0..3`, `finger_r0..3`) gripping firmly onto Z = 0.000
- Verified 6px UV gutter dilation (>=18px inter-island spacing, 0 UV overlaps)
- Matches `scenery/loop.glb`'s canonical -Y facing (+Z glTF) & normalized footprint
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lurkgrin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lurkgrin.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "lurkgrin"
DISPLAY_NAME = "Lurkgrin"
GALLERY_NUM = 178
CATEGORY = "Front20"
ORIGINAL_RAW_TRIS = 1986
ORIGINAL_DIMS_BLENDER = [1.0000, 0.7667, 0.8268]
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
# UV Atlas Layout & Strict 6px Gutter Verification (27 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {
        # Row 1 (v: 0.650..0.988): hero hooded cowl, peaked rim, wide clenched teeth, shadowed face void
        "hood_dome":   (0.012, 0.650, 0.430, 0.988),
        "hood_rim":    (0.448, 0.650, 0.720, 0.988),
        "teeth_block": (0.738, 0.790, 0.988, 0.988),
        "face_core":   (0.738, 0.650, 0.988, 0.772),
    }

    # Row 2 (v: 0.415..0.632): arms, crouched legs, torso + stacked staring eyes
    row2_limbs = ["arm_l", "arm_r", "leg_l", "leg_r", "torso"]
    u_start, u_limb_end, gap = 0.012, 0.800, 0.018
    w2 = (u_limb_end - u_start - (len(row2_limbs) - 1) * gap) / len(row2_limbs)
    for i, nm in enumerate(row2_limbs):
        u0 = u_start + i * (w2 + gap)
        layout[nm] = (round(u0, 5), 0.415, round(u0 + w2, 5), 0.632)
    layout["eye_l"] = (0.818, 0.532, 0.988, 0.632)
    layout["eye_r"] = (0.818, 0.415, 0.988, 0.514)

    # Row 3 (v: 0.210..0.397): crimson lips, palms, crimson wedge feet, hanging hood flaps (8 tiles)
    row3_names = ["upper_lip", "lower_lip", "palm_l", "palm_r", "foot_l", "foot_r", "cowl_tail_l", "cowl_tail_r"]
    u_end = 0.988
    w3 = (u_end - u_start - (len(row3_names) - 1) * gap) / len(row3_names)
    for i, nm in enumerate(row3_names):
        u0 = u_start + i * (w3 + gap)
        layout[nm] = (round(u0, 5), 0.210, round(u0 + w3, 5), 0.397)

    # Row 4 (v: 0.012..0.192): 8 arched crimson-dipped clawed fingers (4 per hand)
    row4_names = [f"finger_l{i}" for i in range(4)] + [f"finger_r{i}" for i in range(4)]
    w4 = (u_end - u_start - (len(row4_names) - 1) * gap) / len(row4_names)
    for i, nm in enumerate(row4_names):
        u0 = u_start + i * (w4 + gap)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w4, 5), 0.192)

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

    def _add_shell(self, name: str, role: str, pts: list, tris: list, tri_uvs: list, tri_smooth: list):
        self._verify_manifold_shell(name, pts, tris)
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            tri_uvs = [(ua, uc, ub) for (ua, ub, uc) in tri_uvs]
            vol = -vol
        assert vol > 1e-9, f"Zero/degenerate shell volume on {name}: {vol}"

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
        c_bot_override: Vector = None,
        c_top_override: Vector = None,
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

        self._add_shell(name, role, pts, tris, uvs, smooth)

    def add_closed_loop_ring(
        self,
        name: str,
        role: str,
        ring_loops: list,
        flat_all: bool = True,
    ):
        """
        Watertight closed toroidal shell from explicit list of profile loops around a closed contour.
        ring_loops: list of N_u loops, each a list of N_v Vector points forming a closed cross-section.
        """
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
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm)

        self._add_shell(name, role, pts, tris, uvs, smooth)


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
    flat_all: bool = True,
    cap_uv_band: float = 0.06,
    c_bot_override: Vector = None,
    c_top_override: Vector = None,
):
    """Parallel-transport frame swept tube — zero ring twisting along curved limbs/lips/teeth/fingers!"""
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
    )


# ---------------------------------------------------------------------------
# Sculpt Lurkgrin Geometry (Canonical -Y facing, hunched wide-clawed lurker!)
# ---------------------------------------------------------------------------
def build_lurkgrin_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. HUNCHED ANGULAR PEAKED LINEN HOOD / COWL DOME (`hood_dome`)
    # Crisp faceted triangular-peaked medieval hood sweeping from brow visor back over hunched back hump!
    hood_stations = [
        # (y, cz, rx, rz_top, rz_bot, peak_sharp)
        (-0.148, 0.565, 0.184, 0.215, 0.160, 1.28),  # 0: front cowl behind sharp peaked visor rim
        (-0.045, 0.580, 0.244, 0.236, 0.182, 1.24),  # 1: angular flat-sided hood cheeks & tall crest
        ( 0.068, 0.578, 0.282, 0.238, 0.192, 1.18),  # 2: widest hunched shoulders (Z_top ≈ 0.83!)
        ( 0.178, 0.558, 0.268, 0.222, 0.186, 1.10),  # 3: hunched mid-back hump
        ( 0.272, 0.522, 0.222, 0.184, 0.162, 1.04),  # 4: tapering back hood
        ( 0.340, 0.482, 0.152, 0.132, 0.122, 1.00),  # 5: rear hood back seam
        ( 0.375, 0.462, 0.086, 0.076, 0.072, 1.00),  # 6: rear hood close
    ]
    n_seg_hood = 12
    hood_rings = []
    for y_val, cz, rx, rzt, rzb, pk in hood_stations:
        ring = []
        for s in range(n_seg_hood):
            ang = 2.0 * math.pi * (s / n_seg_hood)
            sa, ca = math.sin(ang), math.cos(ang)
            rz = rzt if ca >= 0.0 else rzb
            # Razor-crisp triangular roof peak at s=0 (ca=1) & faceted side slopes matching lurkgrin.jpg!
            peak_boost = 1.0 + (pk - 1.0) * (max(0.0, ca) ** 4)
            # Pinch upper-side width slightly for sharper A-frame hood silhouette!
            a_frame = 1.0 - 0.14 * max(0.0, ca)
            x_v = math.copysign(abs(sa) ** 0.78, sa) * rx * a_frame
            z_v = math.copysign(abs(ca) ** 0.90, ca) * rz * peak_boost
            ring.append(Vector((x_v, y_val, cz + z_v)))
        hood_rings.append(ring)

    mb.add_lofted_tube(
        "hood_dome", "linen_hood",
        hood_rings,
        c_bot_override=Vector((0.0, -0.110, 0.565)),  # Recessed behind face_core!
        c_top_override=Vector((0.0,  0.383, 0.460)),  # Matches original Y_max = 0.383!
        flat_caps=True, flat_all=True, cap_uv_band=0.05,
    )

    # 2. OVERHANGING ANGULAR PEAKED DIAMOND HOOD OPENING RIM (`hood_rim`)
    # Sharp triangular gothic peak jutting forward over brow (y=-0.258, z=0.818), sloping to angular cheeks & pointed chin!
    contour_xz_y = [
        # (x_in, z_in, x_out, z_out, y_front, y_back) — ordered clockwise looking from -Y (0 = TOP PEAK!)
        ( 0.000, 0.742,  0.000, 0.818, -0.256, -0.105),  # 0: razor-sharp pointed gothic hood peak!
        ( 0.128, 0.656,  0.168, 0.696, -0.196, -0.075),  # 1: crisp straight A-frame upper-right slope
        ( 0.184, 0.556,  0.236, 0.572, -0.168, -0.055),  # 2: wide angular right cheek corner
        ( 0.138, 0.460,  0.182, 0.438, -0.162, -0.055),  # 3: lower-right jaw frame
        ( 0.000, 0.388,  0.000, 0.340, -0.172, -0.065),  # 4: pointed lower chin V-hem!
        (-0.138, 0.460, -0.182, 0.438, -0.162, -0.055),  # 5: lower-left jaw frame
        (-0.184, 0.556, -0.236, 0.572, -0.168, -0.055),  # 6: wide angular left cheek corner
        (-0.128, 0.656, -0.168, 0.696, -0.196, -0.075),  # 7: crisp straight A-frame upper-left slope
    ]
    rim_loops = []
    for xi, zi, xo, zo, yf, yb in contour_xz_y:
        xm = 0.5 * (xi + xo)
        zm = 0.5 * (zi + zo)
        ym = 0.5 * (yf + yb)
        loop = [
            Vector((xo * 1.02, yb,        zo)),          # 0: outer rear embedded in hood_dome
            Vector((xo * 1.03, ym,        zo)),          # 1: outer bevel ridge
            Vector((xo * 0.94 + xi * 0.06, yf, zo * 0.94 + zi * 0.06)),  # 2: front outer cloth edge
            Vector((xi * 0.94 + xo * 0.06, yf + 0.010, zi * 0.94 + zo * 0.06)),  # 3: front inner cloth lip
            Vector((xi,        ym,        zi)),          # 4: deep shadowed inner hood lining
            Vector((xm,        yb,        zm)),          # 5: inner rear closing back into hood_dome
        ]
        rim_loops.append(loop)
    mb.add_closed_loop_ring("hood_rim", "hood_cowl_rim", rim_loops, flat_all=True)

    # 3. TWO RAGGED POINTED HANGING HOOD TAILS (`cowl_tail_l`, `cowl_tail_r`)
    # Faithful to lurkgrin.jpg: sharp pointed cloth flaps stained crimson dangling beneath the chin/cheeks!
    tail_specs = [
        ("cowl_tail_l", -1.0, Vector((-0.122, -0.118, 0.470)), Vector((-0.106, -0.122, 0.365)), Vector((-0.095, -0.118, 0.268))),
        ("cowl_tail_r", +1.0, Vector(( 0.122, -0.118, 0.470)), Vector(( 0.110, -0.120, 0.376)), Vector(( 0.098, -0.116, 0.292))),
    ]
    for tname, side, p0, p1, p2 in tail_specs:
        build_ptf_tube(
            mb, tname, "cowl_tail",
            [p0, p1, p2],
            [(0.048, 0.022), (0.032, 0.016), (0.005, 0.004)],
            n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
            ang_offset=math.pi / 4.0, flat_caps=True, flat_all=True,
        )

    # 4. DEEP SHADOWED INNER FACE VOID (`face_core`)
    fc_stations = [
        (-0.040, 0.562, 0.194, 0.180),
        (-0.105, 0.562, 0.182, 0.168),
        (-0.150, 0.560, 0.158, 0.148),
        (-0.168, 0.556, 0.116, 0.106),
    ]
    fc_rings = []
    for y_v, cz_v, rx, rz in fc_stations:
        ring = []
        for s in range(10):
            ang = 2.0 * math.pi * (s / 10.0)
            ring.append(Vector((rx * math.sin(ang), y_v, cz_v + rz * math.cos(ang))))
        fc_rings.append(ring)
    mb.add_lofted_tube(
        "face_core", "face_shadow",
        fc_rings,
        c_bot_override=Vector((0.0, -0.025, 0.562)),
        c_top_override=Vector((0.0, -0.174, 0.554)),
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )

    # 5. TWO HUGE MANIC STARING EYES (`eye_l`, `eye_r`) — Front pole (V=1.0) points STRAIGHT -Y!
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        ex, ey, ez = side * 0.070, -0.144, 0.642
        e_prof = [
            ( 0.036, 0.024, 0.028),  # 0: rear embedded inside face_core
            ( 0.012, 0.045, 0.052),  # 1: widest sclera equator
            (-0.014, 0.043, 0.049),  # 2: front corneal shoulder
            (-0.030, 0.026, 0.030),  # 3: front iris ring
        ]
        e_rings = []
        for dy, rx, rz in e_prof:
            ring = []
            for s in range(10):
                ang = 2.0 * math.pi * (s / 10.0)
                ring.append(Vector((ex + rx * math.sin(ang), ey + dy, ez + rz * math.cos(ang))))
            e_rings.append(ring)
        mb.add_lofted_tube(
            f"eye_{tag}", "staring_eye",
            e_rings,
            rings_v=[0.0, 0.30, 0.65, 0.88],
            c_bot_override=Vector((ex, ey + 0.045, ez)),
            c_top_override=Vector((ex, ey - 0.036, ez)),
            flat_caps=False, flat_all=False, cap_uv_band=0.08,
        )

    # 6. MASSIVE CHEEK-TO-CHEEK CLENCHED GRIN (`teeth_block`) + THICK VIVID CRIMSON LIPS (`upper_lip`, `lower_lip`)
    teeth_pts = [
        Vector((-0.156, -0.118, 0.568)),  # 0: far left cheek grin corner
        Vector((-0.118, -0.158, 0.516)),  # 1: mid-left smile curve
        Vector((-0.058, -0.184, 0.488)),  # 2: front-left incisors
        Vector(( 0.000, -0.194, 0.478)),  # 3: huge center piano-key tooth wall!
        Vector(( 0.058, -0.184, 0.488)),  # 4: front-right incisors
        Vector(( 0.118, -0.158, 0.516)),  # 5: mid-right smile curve
        Vector(( 0.156, -0.118, 0.568)),  # 6: far right cheek grin corner
    ]
    teeth_rxy = [
        (0.022, 0.022),
        (0.032, 0.048),
        (0.036, 0.064),
        (0.038, 0.070),  # Bold huge clenched piano-key teeth!
        (0.036, 0.064),
        (0.032, 0.048),
        (0.022, 0.022),
    ]
    build_ptf_tube(
        mb, "teeth_block", "clenched_teeth",
        teeth_pts, teeth_rxy, n_seg=10,
        up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )

    ulip_pts = [
        Vector((-0.166, -0.122, 0.584)),
        Vector((-0.122, -0.168, 0.564)),
        Vector((-0.060, -0.198, 0.554)),
        Vector(( 0.000, -0.208, 0.548)),
        Vector(( 0.060, -0.198, 0.554)),
        Vector(( 0.122, -0.168, 0.564)),
        Vector(( 0.166, -0.122, 0.584)),
    ]
    ulip_rxy = [
        (0.016, 0.015),
        (0.021, 0.019),
        (0.024, 0.022),
        (0.025, 0.023),
        (0.024, 0.022),
        (0.021, 0.019),
        (0.016, 0.015),
    ]
    build_ptf_tube(
        mb, "upper_lip", "crimson_lip",
        ulip_pts, ulip_rxy, n_seg=6,
        up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )

    llip_pts = [
        Vector((-0.166, -0.120, 0.566)),
        Vector((-0.122, -0.164, 0.478)),
        Vector((-0.062, -0.190, 0.426)),
        Vector(( 0.000, -0.202, 0.396)),  # Sharp bold V-pointed crimson grin chin!
        Vector(( 0.062, -0.190, 0.426)),
        Vector(( 0.122, -0.164, 0.478)),
        Vector(( 0.166, -0.120, 0.566)),
    ]
    llip_rxy = [
        (0.016, 0.015),
        (0.023, 0.021),
        (0.025, 0.025),
        (0.027, 0.030),
        (0.025, 0.025),
        (0.023, 0.021),
        (0.016, 0.015),
    ]
    build_ptf_tube(
        mb, "lower_lip", "crimson_lip",
        llip_pts, llip_rxy, n_seg=6,
        up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )

    # 7. COMPACT HUNCHED SHADOWED TORSO (`torso`) — Bridges hood_dome down to crouched pelvis!
    torso_stations = [
        (0.245, 0.110, 0.105, 0.092),  # 0: crouched pelvis bottom
        (0.320, 0.115, 0.132, 0.112),  # 1: narrow dark waist
        (0.410, 0.110, 0.168, 0.135),  # 2: ribcage
        (0.495, 0.100, 0.205, 0.155),  # 3: upper chest embedded inside hood_dome
        (0.560, 0.090, 0.185, 0.145),  # 4: anchored deep inside hunched shoulders
    ]
    t_rings = []
    for z_v, cy_v, rx, ry in torso_stations:
        ring = []
        for s in range(8):
            ang = math.pi / 8.0 + 2.0 * math.pi * (s / 8.0)
            ring.append(Vector((rx * math.cos(ang), cy_v + ry * math.sin(ang), z_v)))
        t_rings.append(ring)
    mb.add_lofted_tube(
        "torso", "linen_torso",
        t_rings,
        c_bot_override=Vector((0.0, 0.110, 0.232)),
        c_top_override=Vector((0.0, 0.090, 0.575)),
        flat_caps=True, flat_all=True, cap_uv_band=0.06,
    )

    # 8. TWO LONG LANKY ANGULAR KNUCKLE-WALKING ARMS (`arm_l`, `arm_r`) + HUGE FLARED PALMS + 8 ARCHED CLAWED FINGERS!
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        arm_pts = [
            Vector((side * 0.175,  0.065, 0.560)),  # 0: anchored deep inside hood/shoulder
            Vector((side * 0.290,  0.045, 0.552)),  # 1: chunky blocky angular shoulder cap
            Vector((side * 0.398,  0.048, 0.440)),  # 2: upper bicep (crimson chevron band #1!)
            Vector((side * 0.448,  0.032, 0.340)),  # 3: sharp outward-jutting angular elbow!
            Vector((side * 0.398, -0.072, 0.215)),  # 4: heavy flared forearm (crimson chevron band #2!)
            Vector((side * 0.368, -0.175, 0.125)),  # 5: broad heavy wrist meeting crimson palm
        ]
        arm_rxy = [
            (0.070, 0.070),
            (0.078, 0.074),
            (0.058, 0.056),
            (0.062, 0.060),
            (0.076, 0.072),
            (0.088, 0.076),
        ]
        build_ptf_tube(
            mb, f"arm_{tag}", "linen_arm",
            arm_pts, arm_rxy, n_seg=6,
            up_hint=Vector((0.0, 0.0, 1.0)),
            ang_offset=math.pi / 6.0,
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
        )

        # Massive chunky blood-drenched palm / knuckle block bridging wrist to 4 huge clawed fingers!
        palm_pts = [
            Vector((side * 0.368, -0.152, 0.138)),  # 0: wrist root overlapping arm end
            Vector((side * 0.382, -0.218, 0.114)),  # 1: wide arched metacarpal palm
            Vector((side * 0.392, -0.268, 0.098)),  # 2: broad chunky knuckle bridge
        ]
        palm_rxy = [
            (0.092, 0.062),
            (0.108, 0.056),
            (0.104, 0.046),
        ]
        build_ptf_tube(
            mb, f"palm_{tag}", "crimson_palm",
            palm_pts, palm_rxy, n_seg=6,
            up_hint=Vector((0.0, 0.0, 1.0)),
            ang_offset=math.pi / 6.0,
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
        )

        # 4 HUGE Arched Crimson-Dipped Clawed Fingers per hand — built with pure untwisted frames, ZERO crossings!
        # All 4 flat fingertip pads plant strictly on Z = 0.000!
        finger_specs = [
            # (f_idx, root_xyz, knuckle_xyz, tip_xy, rad_base)
            (0, Vector((side * 0.312, -0.240, 0.102)), Vector((side * 0.258, -0.292, 0.088)), (side * 0.238, -0.324), 0.032),  # Inner thumb-claw
            (1, Vector((side * 0.354, -0.264, 0.102)), Vector((side * 0.340, -0.342, 0.088)), (side * 0.334, -0.380), 0.034),  # Index claw
            (2, Vector((side * 0.402, -0.260, 0.102)), Vector((side * 0.422, -0.344, 0.088)), (side * 0.428, -0.382), 0.035),  # Middle hero claw
            (3, Vector((side * 0.448, -0.238, 0.098)), Vector((side * 0.486, -0.304, 0.082)), (side * 0.498, -0.336), 0.031),  # Outer claw (wide X=1.0!)
        ]
        for f_idx, p_root, p_knuck, (tx, ty), frad in finger_specs:
            p_mid = Vector((0.35 * p_knuck.x + 0.65 * tx, 0.35 * p_knuck.y + 0.65 * ty, 0.044))
            p_tip = Vector((tx, ty, 0.000))
            # Consistent right-handed frame across ALL 4 rings:
            # lat = f_dir x (+Z) = (f_dir.y, -f_dir.x, 0) — NEVER flips sign between rings!
            f_dir = Vector((tx - p_root.x, ty - p_root.y, 0.0)).normalized()
            f_lat = Vector((f_dir.y, -f_dir.x, 0.0)).normalized()

            t0 = (p_knuck - p_root).normalized()
            u0 = f_lat.cross(t0).normalized()   # Points upward (+Z-ish)
            t1 = (p_mid - p_root).normalized()
            u1 = f_lat.cross(t1).normalized()   # Points up & forward
            t2 = (p_tip - p_knuck).normalized()
            u2 = f_lat.cross(t2).normalized()   # Points forward (+f_dir-ish)
            # Ring 3 sits strictly flat on Z = 0.000 with same (f_lat, f_dir) orientation -> ZERO twist!
            u3 = f_dir

            ring0, ring1, ring2, ring3 = [], [], [], []
            for s in range(4):
                ang = math.pi / 4.0 + 2.0 * math.pi * (s / 4.0)
                ca, sa = math.cos(ang), math.sin(ang)
                ring0.append(p_root  + f_lat * (frad * ca)        + u0 * (frad * 0.92 * sa))
                ring1.append(p_knuck + f_lat * (frad * 0.88 * ca) + u1 * (frad * 0.82 * sa))
                ring2.append(p_mid   + f_lat * (frad * 0.72 * ca) + u2 * (frad * 0.72 * sa))
                ring3.append(p_tip   + f_lat * (frad * 0.56 * ca) + u3 * (frad * 0.62 * sa))

            mb.add_lofted_tube(
                f"finger_{tag}{f_idx}", "crimson_finger",
                [ring0, ring1, ring2, ring3],
                c_bot_override=p_root - t0 * 0.012,
                c_top_override=p_tip,  # Flat tip pad resting strictly on Z = 0.000!
                flat_caps=True, flat_all=True, cap_uv_band=0.06,
            )

    # 9. TWO CROUCHED ANGULAR HIND LEGS (`leg_l`, `leg_r`) + FLAT-SOLED CRIMSON WEDGE FEET (`foot_l`, `foot_r`)
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        # Crouched hind leg: hip inside pelvis -> forward-splayed angular knee -> tucked ankle inside foot!
        leg_pts = [
            Vector((side * 0.088, 0.135, 0.285)),  # 0: hip inside pelvis/torso
            Vector((side * 0.175, 0.105, 0.268)),  # 1: upper thigh
            Vector((side * 0.215, 0.052, 0.205)),  # 2: forward-jutting angular crouching knee!
            Vector((side * 0.188, 0.135, 0.125)),  # 3: backward-angled calf
            Vector((side * 0.176, 0.172, 0.052)),  # 4: ankle anchored solidly inside crimson foot!
        ]
        leg_rxy = [
            (0.056, 0.056),
            (0.054, 0.054),
            (0.052, 0.052),
            (0.044, 0.044),
            (0.046, 0.046),
        ]
        build_ptf_tube(
            mb, f"leg_{tag}", "linen_leg",
            leg_pts, leg_rxy, n_seg=6,
            up_hint=Vector((0.0, 1.0, 0.0)),
            ang_offset=math.pi / 6.0,
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
        )

        # Blocky crimson-dipped wedge hind foot planted strictly flat on Z = 0.000!
        # Strictly increasing Z planes -> guaranteed zero self-intersections & flat Z=0.000 sole!
        foot_stations = [
            (side * 0.185, 0.135, 0.000, 0.064, 0.105),  # 0: flat foot sole on Z=0.000!
            (side * 0.184, 0.145, 0.026, 0.060, 0.095),  # 1: low toe wedge
            (side * 0.180, 0.162, 0.058, 0.052, 0.072),  # 2: instep slope
            (side * 0.176, 0.174, 0.088, 0.046, 0.054),  # 3: ankle collar overlapping leg!
        ]
        f_rings = []
        for cx, cy, z_v, rx, ry in foot_stations:
            ring = []
            for s in range(6):
                ang = math.pi / 6.0 + 2.0 * math.pi * (s / 6.0)
                ring.append(Vector((cx + rx * math.cos(ang), cy + ry * math.sin(ang), z_v)))
            f_rings.append(ring)
        mb.add_lofted_tube(
            f"foot_{tag}", "crimson_foot",
            f_rings,
            c_bot_override=Vector((side * 0.185, 0.135, 0.000)),  # Strictly flat on Z=0.000!
            c_top_override=Vector((side * 0.176, 0.174, 0.098)),
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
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
# Procedural 4x1024x1024 Weathered Linen, Tribal Crimson & Manic Grin PBR Baker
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


def spiral_emblem_mask(U: np.ndarray, V: np.ndarray, uc: float, vc: float, rx: float, rv: float, flip_x: float = 1.0) -> np.ndarray:
    """Crisp painted tribal spiral emblem (matches lurkgrin.jpg's iconic crimson hood swirl!)."""
    dx = (U - uc) / rx * flip_x
    dy = (V - vc) / rv
    r = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)  # -pi..pi
    # Archimedean spiral with ~2.2 turns, outer radius ~1.0
    # Distance to nearest spiral arm r_k = 0.14 + 0.34 * ((ang + pi)/(2*pi) + k)
    arm_dist = np.full_like(r, 99.0)
    for k in (-1, 0, 1, 2):
        r_arm = 0.10 + 0.35 * ((ang + math.pi) / (2.0 * math.pi) + k)
        arm_dist = np.minimum(arm_dist, np.abs(r - r_arm))
    # Confine spiral inside outer radius 0.96 & smooth brush stroke width
    inside = 1.0 - smoothstep(0.86, 1.00, r)
    stroke = (1.0 - smoothstep(0.065, 0.110, arm_dist)) * inside
    # Center dot
    dot = 1.0 - smoothstep(0.07, 0.13, r)
    return np.clip(np.maximum(stroke, dot), 0.0, 1.0)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 weathered bone-linen, ritual crimson tribal markings, manic staring eyes & clenched
    piano-key grin PBR maps faithfully matching `lurkgrin.jpg`!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.48, 0.42, 0.37), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.86, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Palette directly calibrated to lurkgrin.jpg!
    LINEN_HI     = np.array([0.72, 0.65, 0.58], dtype=np.float32)  # Pale dirty bone-linen highlight
    LINEN_MID    = np.array([0.50, 0.43, 0.38], dtype=np.float32)  # Weathered smudged parchment midtone
    LINEN_GRIME  = np.array([0.22, 0.17, 0.15], dtype=np.float32)  # Gritty shadowed cloth grime
    CRIMSON_HI   = np.array([0.46, 0.048, 0.050], dtype=np.float32) # Sinister dark dried-blood crimson paint
    CRIMSON_DEEP = np.array([0.18, 0.016, 0.018], dtype=np.float32) # Deep shadowed dried-blood crimson
    VOID_DARK    = np.array([0.048, 0.014, 0.014], dtype=np.float32)# Pitch-dark shadowed hood cavity
    IVORY_BRIGHT = np.array([0.84, 0.77, 0.58], dtype=np.float32)  # Aged bone-ivory teeth & eyes
    IVORY_SHADE  = np.array([0.44, 0.36, 0.23], dtype=np.float32)  # Gum-line / eye-rim sepia shade
    INK_BLACK    = np.array([0.032, 0.022, 0.020], dtype=np.float32)# Crisp tooth gaps & slit pupils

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

        seed = 700 + idx * 47
        wrap = role in ("linen_hood", "hood_cowl_rim", "linen_arm", "linen_leg", "linen_torso", "crimson_palm", "crimson_foot")
        mottle = fbm_2d(U, V, 7.0, 7.0, 3, seed + 5, wrap_u=wrap)
        weave = fbm_2d(U, V, 26.0, 26.0, 2, seed + 13, wrap_u=wrap)
        grit = fbm_2d(U, V, 52.0, 52.0, 2, seed + 29, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.88, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        def paint_weathered_linen(bright_bias=0.0):
            t = np.clip(0.32 + 0.45 * mottle + 0.22 * weave + bright_bias, 0.0, 1.0)
            c = LINEN_GRIME * (1.0 - t[..., None]) + LINEN_MID * t[..., None]
            hi = smoothstep(0.45, 0.82, mottle * 0.65 + weave * 0.35 + bright_bias * 0.5)
            c = c * (1.0 - hi[..., None] * 0.72) + LINEN_HI * (hi[..., None] * 0.72)
            # Subtle woven linen / smudged grime grain
            c *= (0.88 + 0.22 * grit[..., None])
            return c

        if role == "linen_hood":
            # U=0 & U=1 -> top hood dorsal peak; U=0.80 -> upper front-left hood cheek (prime 3/4 view!); U=0.20 -> upper front-right!
            # V=0.06 -> front hood edge; V=0.94 -> rear back peak!
            top_m = 0.5 + 0.5 * np.cos(2.0 * math.pi * U)
            base_c = paint_weathered_linen(bright_bias=0.10 * top_m - 0.14 * (1.0 - top_m))

            # Iconic bold crimson tribal SPIRAL placed prominently on upper front-left & front-right hood shoulders!
            sp_l = spiral_emblem_mask(U, V, uc=0.82, vc=0.24, rx=0.115, rv=0.165, flip_x=+1.0)
            sp_r = spiral_emblem_mask(U, V, uc=0.18, vc=0.24, rx=0.115, rv=0.165, flip_x=-1.0)
            # Bold crimson dorsal spine band running back from hood crown + trailing shoulder stripes!
            du_top = np.minimum(U, 1.0 - U)
            spine_band = (1.0 - smoothstep(0.032, 0.058, du_top + 0.015 * (mottle - 0.5))) * smoothstep(0.18, 0.30, V)
            # Trailing red blood-stripe curving down behind each spiral
            tail_l = np.exp(-(((U - 0.72) + 0.05 * np.sin(V * 7.0)) / 0.022) ** 2) * smoothstep(0.28, 0.44, V) * (1.0 - smoothstep(0.68, 0.86, V))
            tail_r = np.exp(-(((U - 0.28) - 0.05 * np.sin(V * 7.0)) / 0.022) ** 2) * smoothstep(0.28, 0.44, V) * (1.0 - smoothstep(0.68, 0.86, V))

            red_paint = np.clip(np.maximum.reduce([sp_l, sp_r, spine_band * 0.95, tail_l * 0.82, tail_r * 0.82]), 0.0, 1.0)
            red_paint = np.clip(red_paint * (0.82 + 0.32 * weave), 0.0, 1.0)
            red_c = CRIMSON_DEEP * (1.0 - mottle[..., None]) + CRIMSON_HI * mottle[..., None]

            tile_col = base_c * (1.0 - red_paint[..., None] * 0.94) + red_c * (red_paint[..., None] * 0.94)
            tile_ao = np.clip(0.58 + 0.32 * top_m + 0.14 * weave - 0.12 * red_paint, 0.32, 1.0)
            tile_rough = np.clip(0.90 - 0.10 * grit - 0.16 * red_paint, 0.58, 0.96)
            tile_h = np.clip(0.52 + 0.22 * weave + 0.12 * grit - 0.08 * red_paint, 0.0, 1.0)

        elif role == "hood_cowl_rim":
            # V in [0..0.50]: weathered pale linen outer hood rim with subtle crimson splatters & grime
            # V in [0.55..0.95]: pitch-dark shadowed inner hood lining framing the glowing grin & eyes!
            inner_m = smoothstep(0.46, 0.60, V) * (1.0 - smoothstep(0.90, 0.98, V))
            base_c = paint_weathered_linen(bright_bias=0.06)
            # Subtle crimson blood streaks along lower chin V-point (U around 0.50!) & upper rim flecks
            chin_m = np.exp(-((U - 0.50) / 0.14) ** 2) * (1.0 - inner_m)
            fleck = smoothstep(0.62, 0.82, mottle) * (0.35 + 0.65 * chin_m) * (1.0 - inner_m)
            red_c = CRIMSON_DEEP * 0.4 + CRIMSON_HI * 0.6
            outer_c = base_c * (1.0 - fleck[..., None] * 0.78) + red_c * (fleck[..., None] * 0.78)

            tile_col = outer_c * (1.0 - inner_m[..., None]) + VOID_DARK * inner_m[..., None]
            tile_ao = np.clip((0.68 + 0.28 * weave) * (1.0 - 0.65 * inner_m), 0.22, 1.0)
            tile_rough = np.clip(0.90 - 0.08 * grit, 0.68, 0.96)
            tile_h = np.clip(0.52 + 0.20 * weave + 0.12 * grit, 0.0, 1.0)

        elif role == "cowl_tail":
            # Pointed hanging linen cloth flaps stained dark crimson toward their ragged tips (high V)!
            base_c = paint_weathered_linen(bright_bias=-0.05)
            tip_blood = smoothstep(0.32, 0.78, V + 0.16 * (mottle - 0.5))
            red_c = CRIMSON_DEEP * (1.0 - weave[..., None]) + CRIMSON_HI * weave[..., None]
            tile_col = base_c * (1.0 - tip_blood[..., None] * 0.94) + red_c * (tip_blood[..., None] * 0.94)
            tile_ao = np.clip(0.54 + 0.34 * (1.0 - V) + 0.12 * weave, 0.30, 1.0)
            tile_rough = np.clip(0.88 - 0.14 * tip_blood, 0.56, 0.95)
            tile_h = np.clip(0.50 + 0.20 * weave, 0.0, 1.0)

        elif role == "face_shadow":
            # Pitch-dark velvety shadowed hood cavity with tiny crimson-black depth variation
            tile_col = VOID_DARK * (0.75 + 0.45 * mottle[..., None])
            tile_ao = np.full((h_px, w_px), 0.28, dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.95, dtype=np.float32)
            tile_h = np.clip(0.48 + 0.12 * weave, 0.0, 1.0)

        elif role == "staring_eye":
            # Front pole (V=1.0) points straight -Y!
            # Crisp vertical black rectangular/slit pupil at center -> bright aged ivory sclera -> shadowed rim!
            r_front = 1.0 - V  # 0 at dead center front pole!
            # Make pupil slightly taller vertically (U=0, 0.5 -> Z axis) than horizontally (U=0.25, 0.75 -> X axis)!
            horiz_w = 1.0 + 0.48 * (np.sin(2.0 * math.pi * U) ** 2)
            pupil_d = r_front * horiz_w
            pupil_m = 1.0 - smoothstep(0.085, 0.115, pupil_d)
            # Subtle sepia rim shading around outer sclera edge (V < 0.55)
            rim_shade = 1.0 - smoothstep(0.30, 0.68, V)
            sclera = IVORY_BRIGHT * (1.0 - rim_shade[..., None] * 0.75) + IVORY_SHADE * (rim_shade[..., None] * 0.75)
            sclera *= (0.94 + 0.10 * weave[..., None])

            tile_col = sclera * (1.0 - pupil_m[..., None]) + INK_BLACK * pupil_m[..., None]
            # Gentle readability glow strictly on the ivory sclera so eyes gleam eerily from inside the shadowed hood!
            tile_em = sclera * ((1.0 - pupil_m) * smoothstep(0.35, 0.75, V) * 0.18)[..., None]
            tile_ao = np.clip(0.45 + 0.55 * smoothstep(0.25, 0.65, V), 0.30, 1.0)
            tile_rough = np.clip(0.28 + 0.35 * rim_shade, 0.18, 0.72)
            tile_h = np.clip(0.55 + 0.15 * (1.0 - rim_shade) - 0.10 * pupil_m, 0.0, 1.0)

        elif role == "clenched_teeth":
            # HERO CLENCHED PIANO-KEY GRIN matching lurkgrin.jpg!
            # V runs left -> right across the smile (0.06..0.94);
            # U=0 & U=1 is DEAD-CENTER FRONT HORIZONTAL BITE LINE; U=0.25 upper gums, U=0.75 lower gums!
            # Horizontal bite seam right at front center (du_front = min(U, 1-U))
            du_front = np.minimum(U, 1.0 - U)
            bite_line = 1.0 - smoothstep(0.012, 0.028, du_front)
            # 8 crisp evenly spaced clenched vertical teeth across V in [0.08..0.92]
            tooth_phase = ((V - 0.08) / 0.84) * 8.0
            tooth_frac = np.abs((tooth_phase % 1.0) - 0.5)  # 0.5 at vertical tooth gaps!
            vert_gap = smoothstep(0.425, 0.475, tooth_frac)
            # Subtle per-tooth horizontal bevel shading (brightest in middle of each tooth!)
            tooth_crown = 1.0 - smoothstep(0.18, 0.45, tooth_frac)
            # Darken toward upper & lower crimson gum roots (du_front > 0.18) and corners (V near 0 or 1)
            gum_shade = smoothstep(0.14, 0.28, du_front)
            corner_shade = 1.0 - smoothstep(0.06, 0.22, np.minimum(V, 1.0 - V))
            tooth_base = IVORY_BRIGHT * (0.78 + 0.22 * tooth_crown[..., None])
            tooth_base = tooth_base * (1.0 - gum_shade[..., None] * 0.55) + IVORY_SHADE * (gum_shade[..., None] * 0.55)
            tooth_base = tooth_base * (1.0 - corner_shade[..., None] * 0.42) + IVORY_SHADE * (corner_shade[..., None] * 0.42)
            tooth_base *= (0.93 + 0.12 * weave[..., None])

            gap_mask = np.clip(np.maximum(bite_line, vert_gap), 0.0, 1.0)
            tile_col = tooth_base * (1.0 - gap_mask[..., None] * 0.94) + INK_BLACK * (gap_mask[..., None] * 0.94)
            # Gentle pale enamel readability inside shadowed hood!
            tile_em = tooth_base * ((1.0 - gap_mask) * (1.0 - gum_shade) * 0.12)[..., None]
            tile_ao = np.clip(0.92 - 0.58 * gap_mask - 0.28 * gum_shade, 0.22, 1.0)
            tile_rough = np.clip(0.32 + 0.48 * gap_mask + 0.20 * gum_shade, 0.24, 0.88)
            tile_h = np.clip(0.62 + 0.16 * tooth_crown - 0.45 * gap_mask, 0.0, 1.0)

        elif role == "crimson_lip":
            # Thick bold vivid crimson lips framing the wide clenched grin!
            t = np.clip(0.30 + 0.45 * mottle + 0.22 * weave, 0.0, 1.0)
            tile_col = CRIMSON_DEEP * (1.0 - t[..., None]) + CRIMSON_HI * t[..., None]
            tile_col *= (0.90 + 0.18 * grit[..., None])
            tile_ao = np.clip(0.55 + 0.35 * mottle, 0.32, 1.0)
            tile_rough = np.clip(0.52 - 0.12 * weave, 0.34, 0.68)
            tile_h = np.clip(0.54 + 0.20 * weave, 0.0, 1.0)

        elif role == "linen_torso":
            # Dark-shadowed hunched rib/torso wrapped in grimy linen & crimson streaks
            base_c = paint_weathered_linen(bright_bias=-0.18)
            streak = smoothstep(0.54, 0.78, mottle) * 0.65
            red_c = CRIMSON_DEEP * 0.6 + CRIMSON_HI * 0.4
            tile_col = base_c * (1.0 - streak[..., None]) + red_c * streak[..., None]
            tile_ao = np.clip(0.42 + 0.32 * V + 0.14 * weave, 0.26, 1.0)
            tile_rough = np.clip(0.90 - 0.08 * grit, 0.70, 0.96)
            tile_h = np.clip(0.50 + 0.22 * weave, 0.0, 1.0)

        elif role == "linen_arm":
            # Long pale weathered linen arms with TWO BOLD CRIMSON ZIGZAG / CHEVRON ARMBANDS (matches lurkgrin.jpg!)
            # V=0.06 at shoulder -> V=0.50 at elbow -> V=0.94 at wrist!
            base_c = paint_weathered_linen(bright_bias=0.06)
            zig = 0.036 * np.abs(((U * 3.0) % 1.0) - 0.5) * 2.0
            band_upper = np.exp(-(((V - 0.34) + zig) / 0.042) ** 2)
            band_fore  = np.exp(-(((V - 0.72) - zig) / 0.046) ** 2)
            # Blood splatter climbing slightly up from crimson wrist (V > 0.88)
            wrist_dip = smoothstep(0.84, 0.96, V + 0.08 * (mottle - 0.5))
            red_m = np.clip(np.maximum.reduce([band_upper, band_fore, wrist_dip]) * (0.80 + 0.32 * weave), 0.0, 1.0)
            red_c = CRIMSON_DEEP * (1.0 - mottle[..., None]) + CRIMSON_HI * mottle[..., None]

            tile_col = base_c * (1.0 - red_m[..., None] * 0.92) + red_c * (red_m[..., None] * 0.92)
            tile_ao = np.clip(0.58 + 0.30 * weave - 0.14 * red_m, 0.34, 1.0)
            tile_rough = np.clip(0.88 - 0.14 * red_m, 0.54, 0.95)
            tile_h = np.clip(0.52 + 0.22 * weave + 0.10 * grit, 0.0, 1.0)

        elif role == "crimson_palm":
            # Dramatic blood-dipped transition from mottled linen wrist (low V) -> drenched deep crimson knuckles (high V)!
            base_c = paint_weathered_linen(bright_bias=0.02)
            drip = smoothstep(0.28, 0.68, V + 0.22 * (mottle - 0.5) + 0.10 * np.sin(U * 18.0))
            red_c = CRIMSON_DEEP * (1.0 - weave[..., None] * 0.6) + CRIMSON_HI * (weave[..., None] * 0.6)
            tile_col = base_c * (1.0 - drip[..., None] * 0.96) + red_c * (drip[..., None] * 0.96)
            tile_ao = np.clip(0.54 + 0.32 * (1.0 - V) + 0.14 * weave, 0.32, 1.0)
            tile_rough = np.clip(0.82 - 0.30 * drip, 0.40, 0.92)
            tile_h = np.clip(0.52 + 0.22 * weave, 0.0, 1.0)

        elif role == "crimson_finger":
            # Bold blood-drenched clawed fingers: rich crimson at knuckle darkening to deep dried blood at claw tips!
            tip_dark = smoothstep(0.45, 0.95, V)
            t = np.clip(0.35 + 0.45 * mottle + 0.20 * weave - 0.38 * tip_dark, 0.0, 1.0)
            tile_col = CRIMSON_DEEP * (1.0 - t[..., None]) + CRIMSON_HI * t[..., None]
            tile_col *= (0.88 + 0.20 * grit[..., None])
            tile_ao = np.clip(0.48 + 0.38 * (1.0 - tip_dark) + 0.14 * weave, 0.28, 1.0)
            tile_rough = np.clip(0.54 - 0.14 * weave, 0.34, 0.72)
            tile_h = np.clip(0.52 + 0.20 * weave + 0.12 * grit, 0.0, 1.0)

        elif role == "linen_leg":
            # Crouched pale weathered linen hind legs with crimson vertical thigh stripe & blood-stained ankle!
            base_c = paint_weathered_linen(bright_bias=-0.06)
            stripe = np.exp(-(((U - 0.25) + 0.05 * (mottle - 0.5)) / 0.075) ** 2) * (1.0 - smoothstep(0.68, 0.90, V))
            ankle_dip = smoothstep(0.76, 0.95, V + 0.10 * (mottle - 0.5))
            red_m = np.clip(np.maximum(stripe, ankle_dip) * (0.80 + 0.30 * weave), 0.0, 1.0)
            red_c = CRIMSON_DEEP * (1.0 - mottle[..., None]) + CRIMSON_HI * mottle[..., None]
            tile_col = base_c * (1.0 - red_m[..., None] * 0.90) + red_c * (red_m[..., None] * 0.90)
            tile_ao = np.clip(0.48 + 0.34 * weave, 0.30, 1.0)
            tile_rough = np.clip(0.88 - 0.16 * red_m, 0.52, 0.95)
            tile_h = np.clip(0.52 + 0.22 * weave, 0.0, 1.0)

        elif role == "crimson_foot":
            # Blocky blood-dipped crimson wedge feet grounded on Z=0!
            sole_dark = 1.0 - smoothstep(0.08, 0.32, V)
            t = np.clip(0.32 + 0.44 * mottle + 0.20 * weave - 0.34 * sole_dark, 0.0, 1.0)
            tile_col = CRIMSON_DEEP * (1.0 - t[..., None]) + CRIMSON_HI * t[..., None]
            tile_col *= (0.88 + 0.20 * grit[..., None])
            tile_ao = np.clip(0.44 + 0.38 * V + 0.14 * weave, 0.28, 1.0)
            tile_rough = np.clip(0.58 - 0.12 * weave, 0.38, 0.76)
            tile_h = np.clip(0.52 + 0.20 * weave, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_Lurkgrin")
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
    bsdf.inputs["Emission Strength"].default_value = 1.00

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

    world = bpy.data.worlds.new("Lurkgrin_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.40)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.20, 2.15), t, 180.0, 1.6, (1.0, 0.98, 0.95))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="lurkgrin_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.40))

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

    # Matched 3/4 (matches lurkgrin.jpg dramatic front-left 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.98, -1.62, 0.92), (0.00, 0.00, 0.40), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.46), (0.00, 0.00, 0.40), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.25,  1.40, 0.88), (0.00, 0.00, 0.40), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original lurkgrin in loop.glb"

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
    orig_obj.name = "lurkgrin_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.60
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.0, 0.90, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.80),               (3.0, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.15),               (3.0, 0.05, 1.42), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.94))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.92), vfov_deg=75.0)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(40, 14, 16), outline=(210, 44, 48))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 240), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (lurkgrin.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 16, 16))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(46, 16, 18))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(208, 42, 46), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(250, 244, 240), font=f_title)
    draw.text((16, 42), sub, fill=(236, 186, 182), font=f_sub)

    row_specs = [
        ("COLOR", (166, 32, 36), 0),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 22, 24))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(240, 234, 234), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(82, 42, 44))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_lurkgrin_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 linen-cowl, crimson-spiral & manic-grin PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Lurkgrin OPAQUE PBR & exporting GLB...")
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
        "home": "front20",
        "source_pack": "scenery/loop.glb",
        "max_m": 0.526,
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
        "material_names": ["M_Lurkgrin"],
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
