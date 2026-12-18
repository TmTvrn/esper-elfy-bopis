#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Thunder Yob (`thunder_yob`)
Gallery Source #474 · Home: `choir` (`scenery/attic.glb`, max_m: 0.557, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,200 tris vs 6,823 raw -> ~67.7% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 49 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Deep-squatting muscular purple gremlin torso (`torso`) clad in an open tattered black-leather punk vest
    (with 3D folded lapels `lapel_r`, `lapel_l`, silver snaps & yellow trim) and distressed black shorts
    with bold yellow racing stripes & silver rectangular belt buckle
  - Angular fierce purple skull-head (`head_skull`) with swept-back jagged ear-fins (`ear_r`, `ear_l`),
    glowing electric-yellow slant eyes, wide toothy grin, yellow lightning face stripes, and jaunty broken
    ivory bone/toothpick stub (`chew_bone`) sticking out the corner of his mouth
  - Towering blazing electric-yellow 6-spike swept punk mohawk (`mohawk_0..5`) + 4 jagged purple dorsal
    back-spines (`spine_0..3`)
  - Wide deep-squatting purple legs (`leg_r`, `leg_l`), studded black-leather ankle cuffs with yellow straps
    (`cuff_r`, `cuff_l`), flat clawed purple monster feet (`foot_r`, `foot_l`) on Z = 0.000, and 6 curved ivory
    toe claws (`toe_r_0..2`, `toe_l_0..2`)
  - Wiry purple arms with yellow lightning tattoos (`arm_r`, `arm_l`), 6 hanging clawed fingers
    (`finger_r_0..2`, `finger_l_0..2`), and 12 heavy metallic chrome-steel wrist chain coils & dangling
    interlocking links (`chain_r/l_0..2`, `drop_r/l_0..2`)
- Verified 6px UV gutter dilation (>=14px inter-island spacing, 0 UV overlaps)
- Matches `scenery/attic.glb`'s canonical -Y facing (+Z glTF) & normalized footprint (~[0.806, 0.494, 1.000])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/thunder_yob"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/thunder_yob.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "thunder_yob"
DISPLAY_NAME = "Thunder Yob"
GALLERY_NUM = 474
CATEGORY = "Choir"
ORIGINAL_RAW_TRIS = 6823
ORIGINAL_DIMS_BLENDER = [0.8057, 0.4942, 1.0000]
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
# UV Atlas Layout & Strict 6px Gutter Verification (49 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {}

    def add_row(names, v0, v1, gap=0.015):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 1 (v: 0.745..0.988): hero torso/vest, skull face/grin, crouched legs/shorts
    layout["torso"]      = (0.012, 0.745, 0.300, 0.988)
    layout["head_skull"] = (0.316, 0.745, 0.604, 0.988)
    layout["leg_r"]      = (0.620, 0.745, 0.796, 0.988)
    layout["leg_l"]      = (0.812, 0.745, 0.988, 0.988)

    # Row 2 (v: 0.555..0.729): lightning arms, monster feet, studded ankle cuffs, vest lapels
    add_row(["arm_r", "arm_l", "foot_r", "foot_l", "cuff_r", "cuff_l", "lapel_r", "lapel_l"], 0.555, 0.729, gap=0.015)

    # Row 3 (v: 0.415..0.539): 6 blazing yellow mohawk spikes + 4 purple dorsal spines
    add_row([f"mohawk_{i}" for i in range(6)] + [f"spine_{i}" for i in range(4)], 0.415, 0.539, gap=0.014)

    # Row 4 (v: 0.275..0.399): 12 metallic chrome-steel wrist chain coils & dangling chain links
    add_row(
        [f"chain_r_{i}" for i in range(3)] + [f"chain_l_{i}" for i in range(3)] +
        [f"drop_r_{i}" for i in range(3)] + [f"drop_l_{i}" for i in range(3)],
        0.275, 0.399, gap=0.014,
    )

    # Row 5 (v: 0.145..0.259): 6 gnarled clawed fingers + 2 jagged ear-fins + chewing bone stub
    add_row(
        [f"finger_r_{i}" for i in range(3)] + [f"finger_l_{i}" for i in range(3)] +
        ["ear_r", "ear_l", "chew_bone"],
        0.145, 0.259, gap=0.015,
    )

    # Row 6 (v: 0.012..0.129): 6 big curved ivory toe claws
    add_row([f"toe_r_{i}" for i in range(3)] + [f"toe_l_{i}" for i in range(3)], 0.012, 0.129, gap=0.015)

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

    def add_oval_link(
        self,
        name: str,
        role: str,
        center: Vector,
        rot_euler_deg: tuple,
        rx: float,
        rz: float,
        wire_r: float,
        segs_u: int = 8,
        segs_v: int = 4,
        smooth: bool = True,
    ):
        """Watertight oval steel chain link (64 tris at 8x4 or 48 tris at 8x3)."""
        rot = Euler(tuple(math.radians(a) for a in rot_euler_deg), "XYZ").to_matrix()
        loops = []
        for i in range(segs_u):
            th = 2.0 * math.pi * (i / segs_u)
            p_loc = Vector((rx * math.cos(th), 0.0, rz * math.sin(th)))
            # Outward radial unit vector in local XZ plane
            t_loc = Vector((-rx * math.sin(th), 0.0, rz * math.cos(th))).normalized()
            n_loc = Vector((t_loc.z, 0.0, -t_loc.x)).normalized()  # outward in XZ
            b_loc = Vector((0.0, 1.0, 0.0))
            loop = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j / segs_v)
                q_loc = p_loc + n_loc * (wire_r * math.cos(ph)) + b_loc * (wire_r * math.sin(ph))
                loop.append(center + rot @ q_loc)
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


def build_curved_spike(mb: MeshBuilder, name: str, role: str, pts: list, r_widths: list, r_depths: list, flat_all: bool = True):
    """Crisp 4-sided diamond-section faceted lightning spike (mohawk crest / dorsal spine / ear fin / claw)."""
    build_ptf_tube(
        mb, name, role,
        centers=pts,
        radii_xy=list(zip(r_widths, r_depths)),
        n_seg=4,
        up_hint=Vector((1.0, 0.0, 0.0)),
        flat_caps=True, flat_all=flat_all, cap_uv_band=0.06,
    )


# ---------------------------------------------------------------------------
# Sculpt Thunder Yob Geometry (Canonical -Y facing, iconic deep punk squat!)
# ---------------------------------------------------------------------------
def build_thunder_yob_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. HUNCHED MUSCULAR PURPLE TORSO + OPEN BLACK LEATHER VEST + SHORTS PELVIS (`torso`)
    # UV seam at BACK (+Y, s=0) -> U = 0.50 is DEAD-CENTER FRONT (-Y) for open vest, abs, silver buckle & yellow shorts stripe!
    torso_stations = [
        # (z, cx, cy, rx, ry)
        (0.245, 0.000,  0.052, 0.118, 0.088),  # 0: shorts crotch/pelvis base
        (0.305, 0.000,  0.044, 0.148, 0.108),  # 1: tattered black punk shorts hips
        (0.365, 0.000,  0.036, 0.128, 0.096),  # 2: black leather belt & silver buckle waist!
        (0.455, 0.000,  0.022, 0.118, 0.092),  # 3: lean taut mid-torso under open vest
        (0.555, 0.000,  0.006, 0.155, 0.116),  # 4: broad hunched punk shoulders
        (0.625, 0.000, -0.014, 0.122, 0.096),  # 5: hunched upper trap/collar ridge
        (0.665, 0.000, -0.036, 0.068, 0.064),  # 6: muscular neck thrust forward into skull!
    ]
    n_seg_t = 12
    torso_rings = []
    for zv, cx, cy, rx, ry in torso_stations:
        ring = []
        for s in range(n_seg_t):
            ang = 2.0 * math.pi * (s / n_seg_t)  # s=6 -> -Y front!
            ring.append(Vector((cx - rx * math.sin(ang), cy + ry * math.cos(ang), zv)))
        torso_rings.append(ring)
    mb.add_lofted_tube(
        "torso", "yob_torso",
        torso_rings,
        c_bot_override=Vector((0.0,  0.052, 0.232)),
        c_top_override=Vector((0.0, -0.042, 0.680)),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
    )

    # 2. SCULPTED 3D FOLDED BIKER VEST LAPELS (`lapel_r`, `lapel_l`) WITH YELLOW TRIM & SILVER SNAPS!
    for side, lname in [(-1.0, "lapel_r"), (+1.0, "lapel_l")]:
        build_ptf_tube(
            mb, lname, "punk_leather",
            centers=[
                Vector((side * 0.072, -0.078, 0.620)),  # 0: top collar lapel corner
                Vector((side * 0.115, -0.104, 0.562)),  # 1: crisp wide notched biker lapel point
                Vector((side * 0.088, -0.092, 0.482)),  # 2: lower vest front edge
                Vector((side * 0.076, -0.075, 0.415)),  # 3: tattered vest hem above belt
            ],
            radii_xy=[
                (0.022, 0.012),
                (0.036, 0.014),
                (0.028, 0.012),
                (0.020, 0.010),
            ],
            n_seg=4, flat_caps=True, flat_all=True, cap_uv_band=0.07,
        )

    # 3. FEROCIOUS ANGULAR PURPLE GREMLIN HEAD (`head_skull`) WITH WIDE TOOTHY GRIN & GLOWING YELLOW EYES!
    # Thrust forward & slightly cocked with sharp pointed chin and wide grin (`U = 0.50` centered `-Y`)!
    head_ctr = Vector((0.000, -0.105, 0.692))
    head_rot = Euler((math.radians(12.0), math.radians(0.0), math.radians(0.0)), "XYZ").to_matrix()
    head_prof = [
        # (dz, cy_off, rx, ry)
        (-0.112, -0.058, 0.036, 0.042),  # 0: razor-sharp jutting goblin chin point!
        (-0.068, -0.045, 0.088, 0.098),  # 1: lower toothy jaw
        (-0.022, -0.036, 0.118, 0.128),  # 2: wide toothy grin mid-mouth!
        ( 0.028, -0.020, 0.114, 0.126),  # 3: heavy angry brow & glowing yellow slant eyes!
        ( 0.074,  0.005, 0.092, 0.104),  # 4: swept forehead ridge
        ( 0.106,  0.025, 0.056, 0.072),  # 5: skull crown anchoring the mohawk!
    ]
    n_seg_h = 12
    head_rings = []
    for dz, cyo, rx, ry in head_prof:
        ring = []
        for s in range(n_seg_h):
            ang = 2.0 * math.pi * (s / n_seg_h)  # s=6 -> -Y front snout!
            # Angular narrow snout ridge at -Y front!
            snout_pull = 1.24 if math.cos(ang) < -0.5 else 1.0
            p_loc = Vector((-rx * math.sin(ang), cyo + ry * snout_pull * math.cos(ang), dz))
            ring.append(head_ctr + head_rot @ p_loc)
        head_rings.append(ring)
    mb.add_lofted_tube(
        "head_skull", "yob_head",
        head_rings,
        c_bot_override=head_ctr + head_rot @ Vector((0.0, -0.062, -0.128)),  # crisp chin tip!
        c_top_override=head_ctr + head_rot @ Vector((0.0,  0.028,  0.118)),
        flat_caps=False, flat_all=False, cap_uv_band=0.05,
    )

    # Swept-back jagged purple ear-fins / cheek-crests (`ear_r` on -X, `ear_l` on +X)!
    for side, ename in [(-1.0, "ear_r"), (+1.0, "ear_l")]:
        build_curved_spike(
            mb, ename, "purple_skin",
            pts=[
                head_ctr + Vector((side * 0.082,  0.000,  0.015)),  # 0: inside skull temple
                head_ctr + Vector((side * 0.142,  0.045,  0.042)),  # 1: flaring cheek fin
                head_ctr + Vector((side * 0.185,  0.108,  0.075)),  # 2: sharp swept-back ear tip!
            ],
            r_widths=[0.028, 0.022, 0.006],
            r_depths=[0.036, 0.028, 0.007],
            flat_all=True,
        )

    # Jaunty broken white bone / toothpick stub (`chew_bone`) sticking out the corner of his wide grin!
    build_ptf_tube(
        mb, "chew_bone", "ivory_claw",
        centers=[
            head_ctr + Vector((0.036, -0.132, -0.040)),  # 0: gripped firmly between fangs inside mouth
            head_ctr + Vector((0.078, -0.178, -0.034)),  # 1: mid shaft jutting diagonally out
            head_ctr + Vector((0.125, -0.212, -0.020)),  # 2: slightly upturned broken bone tip!
        ],
        radii_xy=[(0.012, 0.012), (0.011, 0.011), (0.013, 0.010)],
        n_seg=6, flat_caps=True, flat_all=False, cap_uv_band=0.07,
    )

    # 4. HUGE BLAZING ELECTRIC-YELLOW 6-SPIKE PUNK MOHAWK (`mohawk_0..5`) — DEFINES Z_MAX = 1.000!
    # Sweeps boldly from massive front-crest lightning horn backward over the skull crown!
    mohawk_specs = [
        # (name, pts[4], widths[4], depths[4])
        ("mohawk_0", [  # Hero massive front crest horn reaching Z = 1.000!
            Vector((0.0, -0.105, 0.745)),
            Vector((0.0, -0.118, 0.855)),
            Vector((0.0, -0.102, 0.960)),
            Vector((0.0, -0.068, 1.030)),
        ], [0.048, 0.044, 0.030, 0.007], [0.052, 0.048, 0.032, 0.008]),
        ("mohawk_1", [  # Tall sweeping 2nd crest spike
            Vector((0.0, -0.060, 0.760)),
            Vector((0.0, -0.055, 0.875)),
            Vector((0.0, -0.018, 0.975)),
            Vector((0.0,  0.032, 1.022)),
        ], [0.042, 0.038, 0.025, 0.006], [0.046, 0.042, 0.026, 0.007]),
        ("mohawk_2", [  # Arching 3rd crest spike
            Vector((0.0, -0.022, 0.762)),
            Vector((0.0,  0.005, 0.868)),
            Vector((0.0,  0.060, 0.955)),
            Vector((0.0,  0.118, 0.985)),
        ], [0.036, 0.032, 0.021, 0.005], [0.040, 0.036, 0.023, 0.006]),
        ("mohawk_3", [  # Swept 4th crest spike
            Vector((0.0,  0.012, 0.752)),
            Vector((0.0,  0.062, 0.842)),
            Vector((0.0,  0.125, 0.912)),
            Vector((0.0,  0.185, 0.930)),
        ], [0.026, 0.022, 0.015, 0.005], [0.034, 0.030, 0.019, 0.005]),
        ("mohawk_4", [  # Swept 5th rear spike
            Vector((0.0,  0.038, 0.735)),
            Vector((0.0,  0.098, 0.805)),
            Vector((0.0,  0.165, 0.855)),
            Vector((0.0,  0.222, 0.860)),
        ], [0.023, 0.019, 0.013, 0.004], [0.030, 0.026, 0.017, 0.005]),
        ("mohawk_5", [  # Lower nape yellow mohawk tail spike
            Vector((0.0,  0.055, 0.710)),
            Vector((0.0,  0.118, 0.760)),
            Vector((0.0,  0.182, 0.795)),
            Vector((0.0,  0.232, 0.790)),
        ], [0.020, 0.017, 0.011, 0.004], [0.026, 0.022, 0.014, 0.004]),
    ]
    for mname, mpts, mws, mds in mohawk_specs:
        build_curved_spike(mb, mname, "electric_mohawk", mpts, mws, mds, flat_all=True)

    # 5. FOUR JAGGED PURPLE DORSAL BACK-SPINES (`spine_0..3`) CURVING DOWN HIS HUNCHED SPINE!
    spine_specs = [
        ("spine_0", [Vector((0.0, 0.050, 0.650)), Vector((0.0, 0.135, 0.688)), Vector((0.0, 0.210, 0.695))], [0.024, 0.018, 0.005], [0.032, 0.022, 0.006]),
        ("spine_1", [Vector((0.0, 0.075, 0.590)), Vector((0.0, 0.165, 0.618)), Vector((0.0, 0.235, 0.612))], [0.026, 0.019, 0.005], [0.034, 0.024, 0.006]),
        ("spine_2", [Vector((0.0, 0.095, 0.520)), Vector((0.0, 0.180, 0.538)), Vector((0.0, 0.242, 0.522))], [0.024, 0.018, 0.005], [0.032, 0.022, 0.006]),
        ("spine_3", [Vector((0.0, 0.105, 0.445)), Vector((0.0, 0.175, 0.452)), Vector((0.0, 0.222, 0.432))], [0.020, 0.015, 0.004], [0.026, 0.018, 0.005]),
    ]
    for sname, spts, sws, sds in spine_specs:
        build_curved_spike(mb, sname, "purple_skin", spts, sws, sds, flat_all=True)

    # 6. WIDE DEEP-SQUATTING LEGS (`leg_r`, `leg_l`) + STUDDED ANKLE CUFFS (`cuff_r`, `cuff_l`) + FLAT CLAWED FEET!
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        # Deep crouched leg: hip -> wide splayed knee (covered in tattered black shorts + yellow stripe!) -> tucked calf -> ankle
        leg_pts = [
            Vector((side * 0.088,  0.042, 0.305)),  # 0: hip inside torso shorts
            Vector((side * 0.195, -0.018, 0.342)),  # 1: upper thigh in punk shorts
            Vector((side * 0.278, -0.062, 0.332)),  # 2: wide splayed knee!
            Vector((side * 0.272, -0.052, 0.252)),  # 3: tattered shorts hem / upper calf
            Vector((side * 0.222, -0.020, 0.172)),  # 4: lean purple shin curving in
            Vector((side * 0.188, -0.012, 0.095)),  # 5: ankle inside studded leather cuff
            Vector((side * 0.182, -0.018, 0.042)),  # 6: ankle joint inside foot!
        ]
        leg_rads = [
            (0.068, 0.064),
            (0.062, 0.058),
            (0.052, 0.048),
            (0.046, 0.044),
            (0.038, 0.036),
            (0.034, 0.034),
            (0.032, 0.032),
        ]
        build_ptf_tube(
            mb, f"leg_{sfx}", "yob_leg",
            leg_pts, leg_rads, n_seg=8,
            flat_caps=True, flat_all=False, cap_uv_band=0.05,
        )

        # Buckled black-leather studded ankle cuff with yellow straps (`cuff_r`, `cuff_l`)!
        cuff_ctr = Vector((side * 0.192, -0.015, 0.105))
        cuff_rings = []
        for dz, rad in [(-0.042, 0.048), (-0.014, 0.050), (+0.016, 0.050), (+0.044, 0.052)]:
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * (s / 8.0)
                ring.append(cuff_ctr + Vector((-rad * math.sin(ang), rad * math.cos(ang), dz)))
            cuff_rings.append(ring)
        mb.add_lofted_tube(
            f"cuff_{sfx}", "ankle_cuff", cuff_rings,
            c_bot_override=cuff_ctr + Vector((0.0, 0.0, -0.046)),
            c_top_override=cuff_ctr + Vector((0.0, 0.0,  0.048)),
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

        # Wide clawed monster foot resting STRICTLY FLAT on Z = 0.000!
        f_pos = Vector((side * 0.195, -0.048, 0.0))
        f_rot = Matrix.Rotation(math.radians(-side * 16.0), 3, "Z")
        f_prof = [
            # (z, cy_off, rx, ry)
            (0.000, -0.022, 0.070, 0.095),  # 0: strictly flat monster sole on Z = 0.000!
            (0.024, -0.018, 0.068, 0.092),  # 1: chunky toe knuckles
            (0.054,  0.004, 0.054, 0.068),  # 2: muscular foot arch
            (0.082,  0.022, 0.042, 0.048),  # 3: ankle heel base inside cuff!
        ]
        f_rings = []
        for zv, cyo, rx, ry in f_prof:
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * (s / 8.0)
                fw = 1.15 if math.cos(ang) < 0 else 0.85
                p_loc = Vector((-rx * fw * math.sin(ang), cyo + ry * math.cos(ang), zv))
                ring.append(f_pos + f_rot @ p_loc)
            f_rings.append(ring)
        mb.add_lofted_tube(
            f"foot_{sfx}", "purple_skin", f_rings,
            c_bot_override=f_pos + f_rot @ Vector((0.0, -0.022, 0.000)),  # Strictly flat on Z = 0.000!
            c_top_override=f_pos + f_rot @ Vector((0.0,  0.022, 0.090)),
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
        )

        # 3 BIG CURVED IVORY TOE CLAWS (`toe_r_0..2`, `toe_l_0..2`) — Strictly Z >= 0.004!
        toe_offsets = [(-0.042, 16.0), (0.000, 0.0), (+0.042, -16.0)]
        for t_i, (tx, tyaw) in enumerate(toe_offsets):
            t_rot = f_rot @ Matrix.Rotation(math.radians(tyaw), 3, "Z")
            t_base = f_pos + f_rot @ Vector((tx, -0.085, 0.022))
            build_ptf_tube(
                mb, f"toe_{sfx}_{t_i}", "ivory_claw",
                centers=[
                    t_base,
                    t_base + t_rot @ Vector((0.0, -0.036, -0.004)),
                    t_base + t_rot @ Vector((0.0, -0.068, -0.014)),  # tip hovers cleanly at Z = 0.008!
                ],
                radii_xy=[(0.017, 0.016), (0.012, 0.012), (0.004, 0.004)],
                n_seg=4, flat_caps=True, flat_all=True, cap_uv_band=0.07,
            )

    # 7. WIRY PURPLE LIGHTNING-TATTOOED ARMS (`arm_r`, `arm_l`), HANGING CLAWED FINGERS & HEAVY STEEL WRIST CHAINS!
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        # Angular bent punk arm draping lazily over the crouched knee!
        arm_pts = [
            Vector((side * 0.132,  0.004, 0.562)),  # 0: shoulder inside torso/vest
            Vector((side * 0.255, -0.008, 0.535)),  # 1: upper arm out
            Vector((side * 0.358, -0.028, 0.478)),  # 2: sharp angular elbow!
            Vector((side * 0.345, -0.085, 0.405)),  # 3: chain-wrapped upper forearm resting on knee
            Vector((side * 0.308, -0.132, 0.338)),  # 4: chain-wrapped wrist draping forward
            Vector((side * 0.278, -0.155, 0.272)),  # 5: big gnarled hanging purple palm!
            Vector((side * 0.268, -0.160, 0.232)),  # 6: knuckle ridge
        ]
        arm_rads = [
            (0.044, 0.042),
            (0.038, 0.036),
            (0.042, 0.038),
            (0.040, 0.038),
            (0.036, 0.034),
            (0.044, 0.032),
            (0.036, 0.026),
        ]
        build_ptf_tube(
            mb, f"arm_{sfx}", "yob_arm",
            arm_pts, arm_rads, n_seg=6,
            flat_caps=False, flat_all=False, cap_uv_band=0.05,
        )

        # 3 Long Gnarled Hanging Clawed Fingers (`finger_r/l_0..2`)!
        palm_c = arm_pts[5]
        f_specs = [
            (0, Vector((side * -0.028, -0.012, -0.022)), Vector((side * -0.038, -0.022, -0.068)), Vector((side * -0.022, -0.016, -0.106))),
            (1, Vector((side *  0.000, -0.016, -0.026)), Vector((side * -0.004, -0.028, -0.078)), Vector((side *  0.008, -0.018, -0.118))),
            (2, Vector((side *  0.026, -0.008, -0.022)), Vector((side *  0.034, -0.016, -0.070)), Vector((side *  0.028, -0.008, -0.106))),
        ]
        for fi, d0, d1, d2 in f_specs:
            build_ptf_tube(
                mb, f"finger_{sfx}_{fi}", "claw_finger",
                centers=[palm_c + d0 * 0.5, palm_c + d0, palm_c + d1, palm_c + d2],
                radii_xy=[(0.014, 0.014), (0.013, 0.013), (0.010, 0.010), (0.005, 0.005)],
                n_seg=4, flat_caps=False, flat_all=False, cap_uv_band=0.06,
            )

        # 3 Heavy Metallic Chrome-Steel Chain Coils wrapped tightly around each forearm (`chain_r/l_0..2`)!
        # Inner radius ~0.032 hugs the 0.038 forearm solidly so every coil is physically seated on the arm!
        coil_specs = [
            (0, arm_pts[2].lerp(arm_pts[3], 0.55), ( 56.0, side *  22.0, side * 12.0), 0.048, 0.046, 0.015),
            (1, arm_pts[3].lerp(arm_pts[4], 0.22), ( 48.0, side * -12.0, side * 18.0), 0.050, 0.048, 0.015),
            (2, arm_pts[3].lerp(arm_pts[4], 0.78), ( 52.0, side *  14.0, side * 24.0), 0.048, 0.046, 0.015),
        ]
        for ci, c_ctr, c_rot, rx_c, rz_c, wr_c in coil_specs:
            mb.add_oval_link(
                f"chain_{sfx}_{ci}", "steel_chain",
                c_ctr, c_rot, rx=rx_c, rz=rz_c, wire_r=wr_c,
                segs_u=8, segs_v=3, smooth=True,
            )

        # 3 Interlocking Dangling Vertical Steel Chain Links (`drop_r/l_0..2`) pulled taut by gravity!
        # Vertical pitch dz = -0.066 with rz = 0.042, wire_r = 0.011 -> each link's top wire rests solidly on the bottom wire above it!
        anchor = arm_pts[3].lerp(arm_pts[4], 0.30) + Vector((side * 0.036, -0.010, -0.042))
        drop_specs = [
            (0, anchor,                             (0.0, 0.0, side *  15.0)),  # front-facing oval
            (1, anchor + Vector((0.0, 0.0, -0.066)), (0.0, 0.0, side * 105.0)),  # 90-deg taut interlocked oval!
            (2, anchor + Vector((0.0, 0.0, -0.132)), (0.0, 0.0, side *  18.0)),  # bottom taut hanging oval!
        ]
        for di, d_ctr, d_rot in drop_specs:
            mb.add_oval_link(
                f"drop_{sfx}_{di}", "steel_chain",
                d_ctr, d_rot, rx=0.022, rz=0.042, wire_r=0.011,
                segs_u=8, segs_v=3, smooth=True,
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
# Procedural 4x1024x1024 Purple Lightning Skin, Punk Leather, Electric Mohawk & Chrome Chain Baker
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
    Paint 4x1024x1024 electric-purple gremlin skin with yellow lightning markings, glowing slant eyes,
    jagged toothy fang grin, blazing yellow punk mohawk, distressed black leather vest & shorts with
    yellow stripes + silver studs/buckle, bright ivory claws, and polished chrome-steel wrist chains!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.34, 0.20, 0.44), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.58, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    PURPLE_DARK   = np.array([0.220, 0.115, 0.320], dtype=np.float32)  # Deep royal-violet crease shadow
    PURPLE_MID    = np.array([0.465, 0.265, 0.595], dtype=np.float32)  # Iconic electric-purple gremlin skin!
    PURPLE_HI     = np.array([0.620, 0.415, 0.725], dtype=np.float32)  # Muscular purple sheen highlight
    YELLOW_VOLT   = np.array([0.990, 0.840, 0.080], dtype=np.float32)  # Blazing electric thunder-yellow!
    YELLOW_DEEP   = np.array([0.820, 0.560, 0.040], dtype=np.float32)  # Mohawk/stripe golden shadow
    LEATHER_DARK  = np.array([0.095, 0.090, 0.098], dtype=np.float32)  # Distressed black biker leather
    LEATHER_WORN  = np.array([0.205, 0.195, 0.205], dtype=np.float32)  # Scuffed charcoal leather wear
    STEEL_DARK    = np.array([0.460, 0.480, 0.520], dtype=np.float32)  # Heavy forged chrome-steel shadow
    STEEL_BRIGHT  = np.array([0.880, 0.900, 0.940], dtype=np.float32)  # Gleaming silver chain/buckle highlight
    IVORY_TIP     = np.array([0.930, 0.875, 0.720], dtype=np.float32)  # Sharp ivory claws, teeth & chew bone
    IVORY_BASE    = np.array([0.640, 0.550, 0.420], dtype=np.float32)
    MOUTH_DARK    = np.array([0.075, 0.025, 0.065], dtype=np.float32)  # Deep grinning mouth interior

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

        seed = 1500 + idx * 31
        wrap = role in ("yob_torso", "yob_head", "yob_leg", "yob_arm", "purple_skin", "ankle_cuff", "steel_chain")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 3, wrap_u=wrap)
        weave_n = fbm_2d(U, V, 26.0, 26.0, 2, seed + 11, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 58.0, 58.0, 2, seed + 23, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.56, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        def purple_base():
            t = np.clip(0.30 + 0.44 * soft_n + 0.24 * weave_n, 0.0, 1.0)
            c = PURPLE_DARK * (1.0 - t[..., None]) + PURPLE_MID * t[..., None]
            hi = smoothstep(0.65, 0.95, soft_n * 0.7 + fine_n * 0.3)
            return c * (1.0 - 0.35 * hi[..., None]) + PURPLE_HI * (0.35 * hi[..., None])

        if role == "purple_skin":
            tile_col = purple_base()
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.36, 1.0)
            tile_rough = np.clip(0.54 + 0.16 * (1.0 - fine_n), 0.38, 0.74)
            tile_h = np.clip(0.48 + 0.20 * weave_n, 0.0, 1.0)

        elif role == "yob_torso":
            # Muscular purple torso + distressed black shorts (V < 0.36) + silver belt buckle (V ~ 0.36) +
            # open black leather punk vest (V: 0.42..0.82, leaving purple chest/abs exposed at front |U-0.5| < 0.12)!
            skin_c = purple_base()
            l_t = np.clip(0.22 + 0.55 * weave_n + 0.22 * soft_n, 0.0, 1.0)
            leather_c = LEATHER_DARK * (1.0 - l_t[..., None]) + LEATHER_WORN * l_t[..., None]

            shorts_m = 1.0 - smoothstep(0.33, 0.38, V)
            belt_m = 1.0 - smoothstep(0.032, 0.052, np.abs(V - 0.36))
            # Rectangular silver belt buckle dead-center front (U = 0.50, V = 0.36)!
            buckle_m = (1.0 - smoothstep(0.042, 0.055, np.abs(U - 0.50))) * (1.0 - smoothstep(0.038, 0.050, np.abs(V - 0.36)))
            buckle_hole = (1.0 - smoothstep(0.020, 0.028, np.abs(U - 0.50))) * (1.0 - smoothstep(0.016, 0.024, np.abs(V - 0.36)))
            buckle_ring = np.clip(buckle_m - 0.85 * buckle_hole, 0.0, 1.0)
            # Bold yellow vertical front fly racing stripe on shorts!
            fly_yellow = shorts_m * (1.0 - smoothstep(0.035, 0.052, np.abs(U - 0.50)))
            # Open black biker vest covering back & sides, parting cleanly in front!
            vest_v = smoothstep(0.42, 0.46, V) * (1.0 - smoothstep(0.80, 0.86, V))
            vest_open = smoothstep(0.08, 0.11, np.abs(U - 0.50))
            vest_m = vest_v * vest_open
            # Bright yellow leather trim along the front vest edges!
            vest_trim = vest_v * (1.0 - smoothstep(0.008, 0.018, np.abs(np.abs(U - 0.50) - 0.095)))

            cloth_m = np.clip(np.maximum(shorts_m, np.maximum(belt_m, vest_m)), 0.0, 1.0)
            tile_col = skin_c * (1.0 - cloth_m[..., None]) + leather_c * cloth_m[..., None]
            y_m = np.clip(np.maximum(fly_yellow, vest_trim), 0.0, 1.0)
            tile_col = tile_col * (1.0 - y_m[..., None]) + YELLOW_VOLT * y_m[..., None]
            tile_col = tile_col * (1.0 - buckle_ring[..., None]) + STEEL_BRIGHT * buckle_ring[..., None]

            tile_ao = np.clip(0.58 + 0.36 * soft_n - 0.14 * belt_m, 0.32, 1.0)
            tile_rough = np.clip(0.56 + 0.18 * cloth_m - 0.36 * buckle_ring, 0.18, 0.84)
            tile_metal = np.clip(0.92 * buckle_ring, 0.0, 0.95)
            tile_h = np.clip(0.46 + 0.18 * weave_n + 0.16 * belt_m + 0.24 * buckle_ring + 0.10 * vest_m, 0.0, 1.0)

        elif role == "punk_leather":
            # Folded black biker vest lapels with yellow outer edge trim & bright silver snap button!
            l_t = np.clip(0.24 + 0.52 * weave_n + 0.22 * soft_n, 0.0, 1.0)
            tile_col = LEATHER_DARK * (1.0 - l_t[..., None]) + LEATHER_WORN * l_t[..., None]
            trim_m = smoothstep(0.76, 0.90, V) + (1.0 - smoothstep(0.08, 0.16, np.abs(U - 0.50))) * 0.65
            trim_m = np.clip(trim_m, 0.0, 1.0)
            stud_d = np.sqrt(((U - 0.50) / 0.14) ** 2 + ((V - 0.68) / 0.12) ** 2)
            stud_m = 1.0 - smoothstep(0.45, 0.85, stud_d)
            tile_col = tile_col * (1.0 - 0.85 * trim_m[..., None]) + YELLOW_VOLT * (0.85 * trim_m[..., None])
            tile_col = tile_col * (1.0 - stud_m[..., None]) + STEEL_BRIGHT * stud_m[..., None]
            tile_ao = np.clip(0.58 + 0.34 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.68 - 0.48 * stud_m, 0.18, 0.82)
            tile_metal = np.clip(0.92 * stud_m, 0.0, 0.95)
            tile_h = np.clip(0.48 + 0.20 * weave_n + 0.30 * stud_m, 0.0, 1.0)

        elif role == "yob_head":
            # Angular purple gremlin head (U = 0.50 is DEAD-CENTER FRONT -Y!):
            # - Wide ferocious dark grinning mouth band packed with CRISP JAGGED WHITE FANGS & dark tooth gaps!
            # - Angry diagonal GLOWING ELECTRIC-YELLOW SLANT EYES!
            # - Sharp narrow electric-yellow lightning brow scars flanking the mohawk root!
            tile_col = purple_base()

            # Sharp narrow vertical brow lightning scars!
            jag = 0.012 * np.sign(np.sin(V * 24.0))
            stripe_l = 1.0 - smoothstep(0.006, 0.013, np.abs(U - (0.432 + jag)))
            stripe_r = 1.0 - smoothstep(0.006, 0.013, np.abs(U - (0.568 - jag)))
            face_bolt = np.clip((stripe_l + stripe_r) * smoothstep(0.58, 0.63, V) * (1.0 - smoothstep(0.84, 0.90, V)), 0.0, 1.0)
            tile_col = tile_col * (1.0 - 0.90 * face_bolt[..., None]) + YELLOW_VOLT * (0.90 * face_bolt[..., None])

            # Wide jagged grin mouth curving upward toward cheeks!
            mouth_v_ctr = 0.36 + 0.14 * ((U - 0.50) / 0.22) ** 2
            mouth_h = 0.076 * (1.0 - smoothstep(0.16, 0.24, np.abs(U - 0.50)))
            mouth_m = (1.0 - smoothstep(0.78, 1.05, np.abs(V - mouth_v_ctr) / np.maximum(mouth_h, 1e-4))) * (1.0 - smoothstep(0.19, 0.24, np.abs(U - 0.50)))

            # Crisp sawtooth row of chunky sharp interlocking ivory fangs with clear dark mouth crevices!
            tooth_phase = np.abs(((U - 0.50) * 20.0) % 1.0 - 0.5) * 2.0  # 0..1 sharp triangular peaks
            tooth_v = (V - (mouth_v_ctr - mouth_h)) / np.maximum(2.0 * mouth_h, 1e-4)  # 0..1 bottom->top
            upper_fang = smoothstep(0.56, 0.70, tooth_v + 0.42 * (1.0 - tooth_phase))
            lower_fang = 1.0 - smoothstep(0.30, 0.44, tooth_v - 0.42 * tooth_phase)
            fangs = np.clip(mouth_m * np.maximum(upper_fang, lower_fang), 0.0, 1.0)

            tile_col = tile_col * (1.0 - mouth_m[..., None]) + MOUTH_DARK * mouth_m[..., None]
            tile_col = tile_col * (1.0 - fangs[..., None]) + IVORY_TIP * fangs[..., None]

            # Two furious slanted GLOWING ELECTRIC-YELLOW EYES!
            eye_acc = np.zeros_like(U)
            for sgn in (-1.0, +1.0):
                eu = 0.50 + sgn * 0.088
                ev = 0.555 + sgn * (U - eu) * 0.38  # fierce inward slant!
                d_e = np.sqrt(((U - eu) / 0.052) ** 2 + ((V - ev) / 0.025) ** 2)
                eye_acc = np.maximum(eye_acc, 1.0 - smoothstep(0.55, 1.02, d_e))

            tile_col = tile_col * (1.0 - eye_acc[..., None]) + YELLOW_VOLT * eye_acc[..., None]
            tile_em = YELLOW_VOLT * (eye_acc * 1.00 + face_bolt * 0.16)[..., None]

            tile_ao = np.clip(0.62 + 0.32 * soft_n - 0.42 * mouth_m + 0.42 * fangs + 0.35 * eye_acc, 0.22, 1.0)
            tile_rough = np.clip(0.52 - 0.26 * fangs - 0.32 * eye_acc, 0.16, 0.78)
            tile_h = np.clip(0.50 + 0.16 * weave_n - 0.28 * mouth_m + 0.34 * fangs + 0.18 * eye_acc, 0.0, 1.0)

        elif role == "electric_mohawk":
            # Blazing electric-yellow spiked punk mohawk with glowing golden-lemon tips & warm amber roots!
            root_g = smoothstep(0.05, 0.75, V)
            streak = 0.5 + 0.5 * np.sin((U * 14.0 + 0.4 * soft_n) * 2.0 * math.pi)
            t = np.clip(0.25 + 0.52 * root_g + 0.24 * streak, 0.0, 1.0)
            tile_col = YELLOW_DEEP * (1.0 - t[..., None]) + YELLOW_VOLT * t[..., None]
            tile_em = YELLOW_VOLT * (0.14 + 0.18 * root_g)[..., None]
            tile_ao = np.clip(0.66 + 0.32 * root_g, 0.42, 1.0)
            tile_rough = np.clip(0.42 - 0.10 * root_g, 0.26, 0.58)
            tile_h = np.clip(0.46 + 0.26 * streak + 0.12 * fine_n, 0.0, 1.0)

        elif role == "yob_leg":
            # Upper half (V < 0.52): distressed black punk shorts with CRISP NARROW YELLOW RACING STRIPE!
            # Lower half (V >= 0.52): muscular purple shin & calf!
            shorts_m = 1.0 - smoothstep(0.48, 0.55, V)
            stripe_m = shorts_m * (1.0 - smoothstep(0.032, 0.052, np.abs(U - 0.50)))
            skin_c = purple_base()
            l_t = np.clip(0.22 + 0.52 * weave_n + 0.22 * soft_n, 0.0, 1.0)
            leather_c = LEATHER_DARK * (1.0 - l_t[..., None]) + LEATHER_WORN * l_t[..., None]
            tile_col = skin_c * (1.0 - shorts_m[..., None]) + leather_c * shorts_m[..., None]
            tile_col = tile_col * (1.0 - stripe_m[..., None]) + YELLOW_VOLT * stripe_m[..., None]
            tile_ao = np.clip(0.58 + 0.36 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.54 + 0.24 * shorts_m, 0.38, 0.86)
            tile_h = np.clip(0.48 + 0.22 * weave_n + 0.10 * shorts_m, 0.0, 1.0)

        elif role == "yob_arm":
            # Purple muscular arm with bold zigzag ELECTRIC-YELLOW LIGHTNING TATTOO along upper arm & forearm!
            tile_col = purple_base()
            zig = 0.50 + 0.14 * np.sin(V * 5.0 * 2.0 * math.pi)
            bolt_m = (1.0 - smoothstep(0.045, 0.075, np.abs(U - zig))) * (1.0 - smoothstep(0.62, 0.72, V))
            tile_col = tile_col * (1.0 - 0.90 * bolt_m[..., None]) + YELLOW_VOLT * (0.90 * bolt_m[..., None])
            tile_em = YELLOW_VOLT * (bolt_m * 0.18)[..., None]
            tile_ao = np.clip(0.62 + 0.34 * soft_n, 0.36, 1.0)
            tile_rough = np.clip(0.52 - 0.10 * bolt_m, 0.36, 0.72)
            tile_h = np.clip(0.48 + 0.18 * weave_n + 0.08 * bolt_m, 0.0, 1.0)

        elif role == "claw_finger":
            # Purple gnarled finger transitioning cleanly into sharp ivory claw tip at V > 0.72!
            tip_m = smoothstep(0.68, 0.80, V)
            tile_col = purple_base() * (1.0 - tip_m[..., None]) + IVORY_TIP * tip_m[..., None]
            tile_ao = np.clip(0.64 + 0.30 * soft_n, 0.38, 1.0)
            tile_rough = np.clip(0.54 - 0.20 * tip_m, 0.26, 0.74)
            tile_h = np.clip(0.48 + 0.16 * fine_n + 0.12 * tip_m, 0.0, 1.0)

        elif role == "ankle_cuff":
            # Black studded leather ankle cuff with TWO bright yellow horizontal buckle straps & silver metal studs!
            l_t = np.clip(0.24 + 0.50 * weave_n + 0.20 * soft_n, 0.0, 1.0)
            tile_col = LEATHER_DARK * (1.0 - l_t[..., None]) + LEATHER_WORN * l_t[..., None]
            strap_m = np.maximum(
                1.0 - smoothstep(0.06, 0.10, np.abs(V - 0.34)),
                1.0 - smoothstep(0.06, 0.10, np.abs(V - 0.66)),
            )
            # Silver studs spaced around the leather straps
            stud_u = np.abs((U * 8.0) % 1.0 - 0.5)
            stud_v = np.minimum(np.abs(V - 0.20), np.abs(V - 0.80))
            stud_m = 1.0 - smoothstep(0.14, 0.24, np.sqrt((stud_u / 0.5) ** 2 + (stud_v / 0.12) ** 2))
            tile_col = tile_col * (1.0 - 0.85 * strap_m[..., None]) + YELLOW_VOLT * (0.85 * strap_m[..., None])
            tile_col = tile_col * (1.0 - stud_m[..., None]) + STEEL_BRIGHT * stud_m[..., None]
            tile_ao = np.clip(0.56 + 0.36 * soft_n, 0.32, 1.0)
            tile_rough = np.clip(0.68 - 0.46 * stud_m, 0.18, 0.84)
            tile_metal = np.clip(0.92 * stud_m, 0.0, 0.95)
            tile_h = np.clip(0.46 + 0.18 * weave_n + 0.14 * strap_m + 0.28 * stud_m, 0.0, 1.0)

        elif role == "ivory_claw":
            # Sharp curved ivory-cream toe claws & broken chewing bone!
            g = smoothstep(0.08, 0.82, V)
            t = np.clip(0.25 + 0.62 * g + 0.15 * soft_n, 0.0, 1.0)
            tile_col = IVORY_BASE * (1.0 - t[..., None]) + IVORY_TIP * t[..., None]
            tile_ao = np.clip(0.70 + 0.28 * g, 0.44, 1.0)
            tile_rough = np.clip(0.36 + 0.14 * (1.0 - g), 0.22, 0.56)
            tile_h = np.clip(0.50 + 0.16 * fine_n, 0.0, 1.0)

        elif role == "steel_chain":
            # Heavy forged gleaming chrome-silver steel wrist chains & dangling links!
            brushed = fbm_2d(U, V, 18.0, 12.0, 3, seed + 29, wrap_u=True)
            t = np.clip(0.28 + 0.54 * brushed + 0.18 * fine_n, 0.0, 1.0)
            tile_col = STEEL_DARK * (1.0 - t[..., None]) + STEEL_BRIGHT * t[..., None]
            tile_ao = np.clip(0.68 + 0.30 * brushed, 0.40, 1.0)
            tile_rough = np.clip(0.22 + 0.20 * (1.0 - brushed), 0.14, 0.48)
            tile_metal = np.clip(0.92 - 0.08 * (1.0 - brushed), 0.80, 0.96)
            tile_h = np.clip(0.50 + 0.18 * fine_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_ThunderYob")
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

    add_area("Key", (-1.85, -2.05, 2.35), (0.0, 0.0, 0.48), 255.0, 1.85, (1.00, 0.97, 0.94))
    add_area("Fill", (2.10, -1.55, 1.55), (0.0, 0.0, 0.48), 120.0, 2.30, (0.93, 0.96, 1.00))
    add_area("Rim", (0.25, 2.25, 2.15), (0.0, 0.0, 0.52), 185.0, 1.80, (0.98, 0.98, 1.00))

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
    toy_scale = 0.557  # Choir max_m = 0.557m!
    orig_parent.scale = (toy_scale / mx, toy_scale / mx, toy_scale / mx)
    orig_parent.location = (-0.48 - cx * (toy_scale / mx), -cy * (toy_scale / mx), shelf_z - z0 * (toy_scale / mx))

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before]
    new_roots = [o for o in new_objs if o.parent is None]
    for r in new_roots:
        r.scale = (toy_scale, toy_scale, toy_scale)
        r.location = (+0.48, 0.0, shelf_z)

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
    aim_camera(cam_o, (0.0, -2.00, 0.95), (0.0, 0.0, 0.92))

    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)


def render_proof_sheet(glb_path: Path, metrics: dict, proof_path: Path):
    panel = 440
    with tempfile.TemporaryDirectory(prefix="thunder_yob_proof_") as tmp:
        tmp_dir = Path(tmp)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam_o = setup_studio_scene(res_x=panel, res_y=panel, samples=26)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        views = [
            ("matched_3q", (-0.85, -1.95, 0.62), (0.0, 0.0, 0.48)),
            ("front",      ( 0.00, -2.15, 0.50), (0.0, 0.0, 0.48)),
            ("side_back",  ( 1.70,  1.25, 0.72), (0.0, 0.0, 0.48)),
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
        ("Gallery Reference (thunder_yob.jpg)", ref_fit),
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

    sheet = Image.new("RGB", (total_w, total_h), (26, 24, 34))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, hdr_h], fill=(38, 30, 52))
    red_pct = (1.0 - metrics["triangles"] / ORIGINAL_RAW_TRIS) * 100.0
    title = (
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
        f"({metrics['triangles']:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    )
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 10), title, fill=(246, 242, 252), font=f_title)
    draw.text((16, 38), sub, fill=(192, 184, 212), font=f_sub)

    for row_idx, (row_tag, is_gray) in enumerate([("COLOR", False), ("GRAYSCALE (Rec.709)", True)]):
        ry = hdr_h + pad + row_idx * (lbl_h + panel + pad)
        strip = Image.new("RGB", (lbl_h + panel, side_w), (124, 72, 168) if not is_gray else (78, 82, 92))
        sd = ImageDraw.Draw(strip)
        sd.text((12, 9), row_tag, fill=(245, 245, 248), font=f_lbl)
        sheet.paste(strip.rotate(90, expand=True), (0, ry))

        for col_idx, (label, img) in enumerate(panels_color):
            cx = side_w + pad + col_idx * (col_w + pad)
            draw.rectangle([cx, ry, cx + col_w, ry + lbl_h], fill=(44, 40, 56))
            lbl_txt = f"{label} [Luma]" if is_gray else label
            draw.text((cx + 8, ry + 5), lbl_txt, fill=(232, 228, 242), font=f_lbl)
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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_thunder_yob_mesh()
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
        "max_m": 0.557,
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
        "material_names": ["M_ThunderYob"],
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
