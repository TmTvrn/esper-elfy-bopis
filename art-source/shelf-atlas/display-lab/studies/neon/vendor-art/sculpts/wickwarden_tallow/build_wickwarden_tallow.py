#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Wickwarden Tallow (`wickwarden_tallow`)
Gallery Source #495 · Home: `afterlight` (`scenery/attic.glb`, max_m: 0.466, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,876 tris vs 9,513 raw -> ~70% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 33 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Plump softly tilted melting beeswax candle body & smiling head (`body_wax`) with seamlessly
    mapped carved wax eye dimples and gentle crescent smile + 10 sculpted 3D teardrop wax drips (`drip_0..9`)
  - 3 braided smoldering crown wicks (`wick_0..2`) with charred shafts and glowing red-orange ember tips
  - Thick chestnut felted-wool shoulder capelet (`cape_mantle`), rolled hood-collar (`cape_collar`),
    and crossed triangular front chest lapels (`cape_lapel_l`, `cape_lapel_r`)
  - Twisted braided hemp rope belt (`rope_belt`) carrying 4 hanging cream spare wax candle stubs (`stub_0..3`)
  - Plump raised right wax arm (`arm_r`, -X) gripping a diagonal turned antique-brass candle snuffer
    (`snuffer_rod`, `snuffer_pommel`, `snuffer_collar`, `snuffer_hinge`, hollow-cup `snuffer_bell`),
    plus outstretched welcoming left wax arm (`arm_l`, +X) with cheerful thumb-up (`thumb_l`)
  - 2 stubby wax ankles (`leg_r`, `leg_l`) seated snugly inside carved warm-oak wooden clogs
    (`clog_r`, `clog_l`) resting strictly flat on Z = 0.000
- Verified 6px UV gutter dilation (>=15px inter-island spacing, 0 UV overlaps)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/wickwarden_tallow"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/wickwarden_tallow.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "wickwarden_tallow"
DISPLAY_NAME = "Wickwarden Tallow"
GALLERY_NUM = 495
CATEGORY = "Afterlight"
ORIGINAL_RAW_TRIS = 9513
ORIGINAL_DIMS_BLENDER = [0.8253, 0.5673, 1.0000]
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
# UV Atlas Layout & Strict 6px Gutter Verification (33 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {
        # Row 1 (v: 0.680..0.988): hero wax candle body+face, wool shoulder capelet, collar & lapels
        "body_wax":     (0.012, 0.680, 0.430, 0.988),
        "cape_mantle":  (0.448, 0.680, 0.690, 0.988),
        "cape_collar":  (0.708, 0.842, 0.988, 0.988),
        "cape_lapel_l": (0.708, 0.680, 0.840, 0.824),
        "cape_lapel_r": (0.856, 0.680, 0.988, 0.824),
    }

    def add_row(names, v0, v1, gap=0.016):
        u_start, u_end = 0.012, 0.988
        w = (u_end - u_start - (len(names) - 1) * gap) / len(names)
        for i, nm in enumerate(names):
            u0 = u_start + i * (w + gap)
            layout[nm] = (round(u0, 5), v0, round(u0 + w, 5), v1)

    # Row 2 (v: 0.465..0.662): arms, wooden clogs, brass snuffer bell, braided rope belt
    add_row(["arm_r", "arm_l", "clog_r", "clog_l", "snuffer_bell", "rope_belt"], 0.465, 0.662, gap=0.016)
    # Row 3 (v: 0.285..0.448): 4 spare wax stubs, 2 ankles, left thumb, brass snuffer rod
    add_row(["stub_0", "stub_1", "stub_2", "stub_3", "leg_r", "leg_l", "thumb_l", "snuffer_rod"], 0.285, 0.448, gap=0.016)
    # Row 4 (v: 0.140..0.268): 3 smoldering wicks + 3 turned brass fittings
    add_row(["wick_0", "wick_1", "wick_2", "snuffer_pommel", "snuffer_collar", "snuffer_hinge"], 0.140, 0.268, gap=0.016)
    # Row 5 (v: 0.012..0.123): 10 sculpted 3D melting beeswax drips
    add_row([f"drip_{i}" for i in range(10)], 0.012, 0.123, gap=0.015)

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
        flat_all: bool = False,
        cap_uv_band: float = 0.06,
        ring_smooth_override: list = None,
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
        sm_cap = (not flat_caps) and (not flat_all)

        for r in range(n_rings - 1):
            v0 = v_body_lo + rings_v[r] * (v_body_hi - v_body_lo)
            v1 = v_body_lo + rings_v[r + 1] * (v_body_hi - v_body_lo)
            sm_wall = ring_smooth_override[r] if ring_smooth_override is not None else (not flat_all)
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

    def add_closed_torus_loop(
        self,
        name: str,
        role: str,
        loop_centers: list,
        minor_rx: float,
        minor_rz: float,
        segs_v: int = 6,
        smooth: bool = True,
    ):
        """Watertight closed 3D torus/ring loop following an arbitrary closed 3D centerline."""
        nu = len(loop_centers)
        pts = []
        grid = []
        for i in range(nu):
            p_prev = loop_centers[(i - 1) % nu]
            p_cur = loop_centers[i]
            p_next = loop_centers[(i + 1) % nu]
            tang = (p_next - p_prev).normalized()
            up = Vector((0.0, 0.0, 1.0))
            rad_out = tang.cross(up)
            if rad_out.length < 1e-5:
                rad_out = Vector((1.0, 0.0, 0.0))
            rad_out.normalize()
            up_n = rad_out.cross(tang).normalized()
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j / segs_v)
                p = p_cur + rad_out * (minor_rx * math.cos(ph)) + up_n * (minor_rz * math.sin(ph))
                row.append(len(pts))
                pts.append(p)
            grid.append(row)

        tris, uvs, sm_list = [], [], []
        for i in range(nu):
            inext = (i + 1) % nu
            u0 = i / nu
            u1 = (i + 1) / nu
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0 = j / segs_v
                v1 = (j + 1) / segs_v
                a, b, c, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_list.append(smooth)
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_list.append(smooth)
        self._add_shell(name, role, pts, tris, uvs, sm_list)


def build_ptf_tube(
    mb: MeshBuilder,
    name: str,
    role: str,
    centers: list,
    radii_xy: list,
    n_seg: int = 8,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    ang_offset: float = 0.0,
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    c_bot_override: Vector = None,
    c_top_override: Vector = None,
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
    )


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
    phis = [math.radians(-70.0 + 140.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * (s / n_seg)
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    c_bot = center + rot @ Vector((0.0, 0.0, -rz))
    c_top = center + rot @ Vector((0.0, 0.0, +rz))
    mb.add_lofted_tube(
        name, role, rings,
        c_bot_override=c_bot, c_top_override=c_top,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.07,
    )


# ---------------------------------------------------------------------------
# Sculpt Wickwarden Tallow Geometry (Canonical -Y facing, cheerful tilted candle!)
# ---------------------------------------------------------------------------
def build_wickwarden_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # Helper: cheerful ~8° clockwise tilt of the plump candle torso/head toward +X (matching wickwarden_tallow.jpg!)
    tilt_rad = math.radians(-8.5)
    pivot_body = Vector((0.0, 0.02, 0.16))
    rot_tilt = Matrix.Rotation(tilt_rad, 3, "Y")

    def body_xf(local_p: Vector) -> Vector:
        return pivot_body + rot_tilt @ (local_p - pivot_body)

    # 1. PLUMP MELTING BEESWAX CANDLE BODY & SMILING HEAD (`body_wax`)
    # UV seam placed at BACK (+Y, s=0), so U = 0.50 is DEAD-CENTER FRONT FACE (-Y) -> 100% seamless smile & eye dimples!
    body_stations = [
        # (z, rx, ry) — softly tapered, smoothly rounded melting dome crown matching wickwarden_tallow.jpg!
        (0.140, 0.125, 0.115),  # 0: rounded candle bottom above clogs
        (0.195, 0.192, 0.175),  # 1: plump lower belly
        (0.275, 0.220, 0.200),  # 2: widest chubby waist (carries rope belt + 4 stubs!)
        (0.355, 0.214, 0.195),  # 3: upper belly
        (0.435, 0.196, 0.180),  # 4: lower chest under wool capelet
        (0.515, 0.176, 0.164),  # 5: upper chest / neck under collar
        (0.585, 0.168, 0.158),  # 6: lower smiling cheeks
        (0.652, 0.162, 0.152),  # 7: smiling face & dimpled eyes!
        (0.714, 0.146, 0.138),  # 8: softly tapering melting wax forehead
        (0.764, 0.114, 0.106),  # 9: rounded melting wax crown dome
        (0.796, 0.068, 0.064),  # 10: softly pooled top wax dome (anchors 3 smoldering wicks!)
    ]
    n_seg_body = 16
    body_rings = []
    for ri, (z_v, rx, ry) in enumerate(body_stations):
        ring = []
        for s in range(n_seg_body):
            ang = 2.0 * math.pi * (s / n_seg_body)
            wob = 1.0 + 0.014 * math.sin(ang * 3.0 + ri * 0.9)
            p_loc = Vector((-rx * math.sin(ang) * wob, 0.02 + ry * math.cos(ang) * wob, z_v))
            ring.append(body_xf(p_loc))
        body_rings.append(ring)

    mb.add_lofted_tube(
        "body_wax", "beeswax_face",
        body_rings,
        c_bot_override=body_xf(Vector((0.0, 0.02, 0.122))),
        c_top_override=body_xf(Vector((0.0, 0.02, 0.808))),
        flat_caps=False, flat_all=False, cap_uv_band=0.05,
    )

    # 2. TEN SCULPTED 3D MELTING BEESWAX TEARDROP DRIPS (`drip_0..9`)
    # Hug the curved dome temples, cheeks, arms & belly tightly (solidly anchored inside body/arms -> 1 assembly!)
    drip_specs = [
        # (idx, top_local, bot_local, r_top, r_bulge, use_body_xf)
        (0, Vector((-0.075, -0.068, 0.768)), Vector((-0.132, -0.095, 0.650)), 0.022, 0.024, True),  # Front-left temple drip
        (1, Vector((-0.032, -0.088, 0.778)), Vector((-0.045, -0.124, 0.722)), 0.017, 0.020, True),  # Soft forehead left drip
        (2, Vector(( 0.036, -0.090, 0.776)), Vector(( 0.048, -0.126, 0.714)), 0.018, 0.021, True),  # Soft forehead right drip
        (3, Vector(( 0.080, -0.066, 0.764)), Vector(( 0.136, -0.092, 0.642)), 0.022, 0.024, True),  # Front-right cheek drip
        (4, Vector(( 0.112, -0.012, 0.752)), Vector(( 0.156, -0.012, 0.630)), 0.022, 0.025, True),  # Right side crown drip
        (5, Vector((-0.110, -0.015, 0.754)), Vector((-0.154, -0.014, 0.642)), 0.022, 0.025, True),  # Left side crown drip
        (6, Vector((-0.268, -0.045, 0.562)), Vector((-0.278, -0.054, 0.462)), 0.020, 0.024, False), # Under raised -X arm
        (7, Vector((-0.315, -0.058, 0.625)), Vector((-0.332, -0.068, 0.520)), 0.019, 0.023, False), # Under raised -X wrist
        (8, Vector(( 0.285, -0.032, 0.392)), Vector(( 0.295, -0.040, 0.300)), 0.020, 0.024, False), # Under outstretched +X arm
        (9, Vector((-0.020, -0.165, 0.365)), Vector((-0.018, -0.192, 0.272)), 0.021, 0.024, True),  # Plump belly front drip
    ]
    for d_idx, pt_t, pt_b, rt, rb, use_xf in drip_specs:
        p0 = body_xf(pt_t) if use_xf else pt_t
        p3 = body_xf(pt_b) if use_xf else pt_b
        p1 = p0.lerp(p3, 0.35)
        p2 = p0.lerp(p3, 0.78)
        build_ptf_tube(
            mb, f"drip_{d_idx}", "beeswax_drip",
            [p0, p1, p2, p3],
            [(rt, rt), (rt * 0.82, rt * 0.82), (rb, rb), (rb * 0.42, rb * 0.42)],
            n_seg=6, flat_caps=False, flat_all=False, cap_uv_band=0.07,
        )

    # 3. THREE BRAIDED SMOLDERING CANDLE WICKS ON CROWN (`wick_0..2`)
    # Tall, clearly visible braided wicks tilted cheerfully with glowing red-orange ember tips!
    wick_specs = [
        # (idx, local_base, local_tip, rad)
        (0, Vector((-0.056, -0.004, 0.768)), Vector((-0.064, -0.012, 0.878)), 0.018),
        (1, Vector(( 0.008,  0.004, 0.778)), Vector(( 0.012, -0.004, 0.896)), 0.019),  # Center tallest wick!
        (2, Vector(( 0.072,  0.000, 0.758)), Vector(( 0.094, -0.008, 0.858)), 0.017),
    ]
    for w_idx, wb_loc, wt_loc, wr in wick_specs:
        wb = body_xf(wb_loc)
        wt = body_xf(wt_loc)
        wm1 = wb.lerp(wt, 0.40)
        wm2 = wb.lerp(wt, 0.80)
        build_ptf_tube(
            mb, f"wick_{w_idx}", "smoldering_wick",
            [wb, wm1, wm2, wt],
            [(wr * 1.12, wr * 1.12), (wr, wr), (wr * 0.94, wr * 0.94), (wr * 0.74, wr * 0.74)],
            n_seg=6, flat_caps=False, flat_all=False, cap_uv_band=0.07,
        )

    # 4. COZY CHESTNUT FELTED-WOOL SHOULDER CAPELET (`cape_mantle`, `cape_collar`, `cape_lapel_l`, `cape_lapel_r`)
    # Sits high & cozy around upper chest/shoulders (z = 0.35..0.58) matching wickwarden_tallow.jpg!
    cape_stations = [
        # (z, cy, rx, ry, back_flare)
        (0.345, 0.065, 0.252, 0.222, 0.036),  # 0: bottom scalloped capelet hem
        (0.410, 0.052, 0.246, 0.216, 0.024),  # 1: mid cape drape
        (0.475, 0.040, 0.232, 0.202, 0.014),  # 2: upper shoulder slope
        (0.532, 0.030, 0.208, 0.184, 0.006),  # 3: shoulder ridge
        (0.568, 0.025, 0.172, 0.158, 0.000),  # 4: neck seam tucked inside collar
    ]
    n_seg_cape = 14
    cape_rings = []
    for ri, (z_v, cy_v, rx, ry, bf) in enumerate(cape_stations):
        ring = []
        for s in range(n_seg_cape):
            ang = 2.0 * math.pi * (s / n_seg_cape)
            sa, ca = math.sin(ang), math.cos(ang)
            front_tuck = 0.85 if ca < -0.35 else 1.0
            back_boost = 1.0 + (bf * 2.2) * max(0.0, ca)
            fold = 1.0 + 0.028 * (1.0 - ri / 4.0) * math.cos(ang * 5.0)
            p_loc = Vector((-rx * sa * fold, cy_v + ry * ca * front_tuck * back_boost * fold, z_v))
            ring.append(body_xf(p_loc))
        cape_rings.append(ring)
    mb.add_lofted_tube(
        "cape_mantle", "felt_wool",
        cape_rings,
        c_bot_override=body_xf(Vector((0.0, 0.055, 0.360))),
        c_top_override=body_xf(Vector((0.0, 0.025, 0.572))),
        flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # Thick rolled cozy hood-collar torus framing Wickwarden's smiling chin & neck!
    collar_pts = []
    n_col = 14
    for i in range(n_col):
        ang = 2.0 * math.pi * (i / n_col)
        sa, ca = math.sin(ang), math.cos(ang)
        z_col = 0.545 + 0.048 * ca - 0.032 * max(0.0, -ca)
        r_col_x = 0.192 - 0.024 * max(0.0, -ca)
        r_col_y = 0.182
        p_loc = Vector((-r_col_x * sa, 0.032 + r_col_y * ca, z_col))
        collar_pts.append(body_xf(p_loc))
    mb.add_closed_torus_loop("cape_collar", "felt_wool", collar_pts, minor_rx=0.044, minor_rz=0.040, segs_v=6, smooth=True)

    # Two Iconic Crossed Triangular Pointed Front Wool Shawl Lapels (`cape_lapel_l`, `cape_lapel_r`)!
    # Start pinched right at the upper-chest V-clasp (z=0.515) & sweep diagonally down into crisp shawl points (z=0.395)!
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        lapel_centers = [
            body_xf(Vector((-side * 0.012, -0.150, 0.512))),  # 0: neat pinched chest knot under chin
            body_xf(Vector(( side * 0.068, -0.174, 0.488))),  # 1: diagonal shawl drape
            body_xf(Vector(( side * 0.145, -0.162, 0.445))),  # 2: broad triangular shawl wing
            body_xf(Vector(( side * 0.205, -0.115, 0.405))),  # 3: pointed shoulder hem corner merging cleanly into cape!
        ]
        lapel_rxy = [
            (0.024, 0.026),
            (0.028, 0.056),
            (0.026, 0.068),
            (0.016, 0.038),
        ]
        build_ptf_tube(
            mb, f"cape_lapel_{tag}", "felt_wool",
            lapel_centers, lapel_rxy, n_seg=8,
            up_hint=Vector((0.0, 0.0, 1.0)),
            flat_caps=False, flat_all=False, cap_uv_band=0.06,
        )

    # 5. TWISTED HEMP ROPE BELT (`rope_belt`) + 4 HANGING CREAM SPARE WAX STUBS (`stub_0..3`)
    belt_pts = []
    n_belt = 18
    for i in range(n_belt):
        ang = 2.0 * math.pi * (i / n_belt)
        sa, ca = math.sin(ang), math.cos(ang)
        z_b = 0.305 + 0.024 * ca
        p_loc = Vector((-0.224 * sa, 0.020 + 0.206 * ca, z_b))
        belt_pts.append(body_xf(p_loc))
    mb.add_closed_torus_loop("rope_belt", "hemp_rope", belt_pts, minor_rx=0.016, minor_rz=0.016, segs_v=6, smooth=True)

    stub_angles_deg = [-44.0, -15.0, +14.0, +42.0]
    for s_idx, ang_deg in enumerate(stub_angles_deg):
        rad_a = math.radians(ang_deg)
        sa, ca = math.sin(rad_a), math.cos(rad_a)
        top_loc = Vector((0.210 * sa, 0.020 - 0.198 * ca, 0.285))
        bot_loc = Vector((0.224 * sa, 0.020 - 0.214 * ca, 0.172))
        p0 = body_xf(top_loc + Vector((0.0, 0.0, 0.018)))
        p1 = body_xf(top_loc)
        p2 = body_xf(top_loc.lerp(bot_loc, 0.55))
        p3 = body_xf(bot_loc)
        build_ptf_tube(
            mb, f"stub_{s_idx}", "spare_stub",
            [p0, p1, p2, p3],
            [(0.016, 0.016), (0.031, 0.029), (0.033, 0.030), (0.031, 0.028)],
            n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.07,
        )

    # 6. TWO PLUMP WAX ARMS (`arm_r` on -X raised holding snuffer; `arm_l` on +X outstretched waving!)
    arm_r_pts = [
        Vector((-0.145,  0.005, 0.475)),
        Vector((-0.215, -0.015, 0.495)),
        Vector((-0.268, -0.035, 0.558)),
        Vector((-0.305, -0.052, 0.625)),
        Vector((-0.324, -0.062, 0.678)),
        Vector((-0.314, -0.066, 0.715)),
    ]
    arm_r_rxy = [
        (0.068, 0.066),
        (0.074, 0.070),
        (0.068, 0.066),
        (0.064, 0.062),
        (0.076, 0.072),
        (0.048, 0.046),
    ]
    build_ptf_tube(
        mb, "arm_r", "beeswax_limb",
        arm_r_pts, arm_r_rxy, n_seg=10,
        flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    arm_l_pts = [
        Vector((0.155,  0.012, 0.425)),
        Vector((0.228, -0.005, 0.405)),
        Vector((0.292, -0.024, 0.378)),
        Vector((0.348, -0.040, 0.358)),
        Vector((0.388, -0.050, 0.355)),
        Vector((0.410, -0.055, 0.362)),
    ]
    arm_l_rxy = [
        (0.066, 0.064),
        (0.068, 0.066),
        (0.062, 0.060),
        (0.058, 0.056),
        (0.064, 0.058),
        (0.040, 0.036),
    ]
    build_ptf_tube(
        mb, "arm_l", "beeswax_limb",
        arm_l_pts, arm_l_rxy, n_seg=10,
        flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    thumb_pts = [
        Vector((0.358, -0.046, 0.372)),
        Vector((0.375, -0.052, 0.415)),
        Vector((0.392, -0.056, 0.448)),
        Vector((0.400, -0.058, 0.464)),
    ]
    build_ptf_tube(
        mb, "thumb_l", "beeswax_limb",
        thumb_pts, [(0.030, 0.028), (0.028, 0.026), (0.024, 0.022), (0.014, 0.013)],
        n_seg=8, flat_caps=False, flat_all=False, cap_uv_band=0.07,
    )

    # 7. ICONIC ANTIQUE BRASS CANDLE SNUFFER (`snuffer_rod`, `pommel`, `collar`, `hinge`, HOLLOW `snuffer_bell`)
    # Positioned cleanly LEFT-ABOVE the head so the glinting brass bell hovers beside the 3 wicks (ZERO occlusion!)
    rod_bot = Vector((-0.412, -0.042, 0.488))
    rod_top = Vector((-0.205, -0.110, 0.978))
    rod_dir = (rod_top - rod_bot).normalized()
    rod_pts = [rod_bot.lerp(rod_top, t) for t in (0.0, 0.25, 0.50, 0.75, 1.0)]
    build_ptf_tube(
        mb, "snuffer_rod", "antique_brass",
        rod_pts, [(0.0125, 0.0125)] * 5,
        n_seg=8, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    build_ovoid(mb, "snuffer_pommel", "antique_brass", rod_bot - rod_dir * 0.008, (0.022, 0.022, 0.022), n_seg=8, n_rings=3)
    collar_pos = rod_bot.lerp(rod_top, 0.56)
    build_ovoid(mb, "snuffer_collar", "antique_brass", collar_pos, (0.024, 0.024, 0.018),
                rot_euler=(0.0, math.radians(-22.0), 0.0), n_seg=8, n_rings=3)
    hinge_pos = rod_top + Vector((0.012, -0.004, 0.008))
    build_ovoid(mb, "snuffer_hinge", "antique_brass", hinge_pos, (0.026, 0.026, 0.024), n_seg=8, n_rings=3)

    # GENUINE 3D HOLLOW FLARED ANTIQUE BRASS SNUFFER BELL (`snuffer_bell`)
    # Crown overlaps snuffer_hinge cleanly -> guaranteed solid contact (1 assembly!) & clear of all 3 wicks!
    bell_top = hinge_pos + Vector((0.014, -0.006, -0.008))
    bell_axis = Vector((0.36, -0.22, -0.90)).normalized()
    b_right = bell_axis.cross(Vector((0.0, 1.0, 0.0))).normalized()
    b_fwd = b_right.cross(bell_axis).normalized()

    bell_len = 0.148
    bell_prof = [
        (0.000 * bell_len, 0.026),  # 0: top crown embedded solidly into snuffer_hinge!
        (0.240 * bell_len, 0.054),  # 1: upper bell dome
        (0.680 * bell_len, 0.070),  # 2: bell mid-waist
        (0.950 * bell_len, 0.090),  # 3: flared outer brass bell rim!
        (1.000 * bell_len, 0.084),  # 4: rolled bottom lip
        (0.940 * bell_len, 0.074),  # 5: inner lip stepping into hollow bell cavity!
        (0.320 * bell_len, 0.044),  # 6: deep darkened soot-lined interior ceiling!
    ]
    n_seg_bell = 12
    bell_rings = []
    for h_b, r_b in bell_prof:
        ctr = bell_top + bell_axis * h_b
        ring = []
        for s in range(n_seg_bell):
            ang = 2.0 * math.pi * (s / n_seg_bell)
            ring.append(ctr + b_right * (r_b * math.cos(ang)) + b_fwd * (r_b * math.sin(ang)))
        bell_rings.append(ring)
    bell_ring_smooth = [True, True, True, False, False, False]
    mb.add_lofted_tube(
        "snuffer_bell", "brass_bell",
        bell_rings,
        rings_v=[0.00, 0.18, 0.42, 0.60, 0.70, 0.78, 0.94],
        c_bot_override=bell_top - bell_axis * 0.012,
        c_top_override=bell_top + bell_axis * (0.280 * bell_len),
        flat_caps=True, flat_all=False, cap_uv_band=0.05,
        ring_smooth_override=bell_ring_smooth,
    )

    # 8. TWO STUBBY WAX ANKLES (`leg_r`, `leg_l`) + CHUNKY CARVED WARM-OAK WOODEN CLOGS (`clog_r`, `clog_l`) ON Z = 0.000!
    clog_specs = [
        ("r", -0.122, 0.010, +20.0),
        ("l", +0.110, 0.016, -22.0),
    ]
    for tag, cx, cy, yaw_deg in clog_specs:
        leg_rings = []
        for z_l, r_l in [(0.055, 0.056), (0.115, 0.060), (0.185, 0.070)]:
            ring = []
            for s in range(8):
                ang = 2.0 * math.pi * (s / 8.0)
                ring.append(Vector((cx + r_l * math.cos(ang), cy + r_l * math.sin(ang), z_l)))
            leg_rings.append(ring)
        mb.add_lofted_tube(
            f"leg_{tag}", "beeswax_limb",
            leg_rings,
            c_bot_override=Vector((cx, cy, 0.045)),
            c_top_override=Vector((cx, cy, 0.200)),
            flat_caps=True, flat_all=False, cap_uv_band=0.07,
        )

        yaw_m = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
        clog_stations = [
            (0.000, -0.026, 0.074, 0.126, 0.080),  # 0: chunky flat oak clog sole on Z = 0.000!
            (0.034, -0.032, 0.084, 0.138, 0.086),  # 1: bulbous carved oak clog toe & sides
            (0.068, -0.024, 0.080, 0.124, 0.084),  # 2: carved upper clog vamp
            (0.096, -0.006, 0.070, 0.090, 0.078),  # 3: rounded wooden cuff rim around wax ankle
            (0.108,  0.002, 0.058, 0.064, 0.066),  # 4: ankle opening collar hugging wax leg!
        ]
        n_seg_clog = 10
        clog_rings = []
        for z_c, yo, rx, ry_f, ry_b in clog_stations:
            ring = []
            for s in range(n_seg_clog):
                ang = 2.0 * math.pi * (s / n_seg_clog)
                sa, ca = math.sin(ang), math.cos(ang)  # ca < 0 -> -Y toe!
                ry = ry_f if ca < 0.0 else ry_b
                # Gently rounded clog toe shape
                px = math.copysign(abs(sa) ** 0.85, sa) * rx
                py = yo + math.copysign(abs(ca) ** 0.85, ca) * ry
                p_w = Vector((cx, cy, 0.0)) + yaw_m @ Vector((px, py, z_c))
                ring.append(p_w)
            clog_rings.append(ring)

        sole_ctr = Vector((cx, cy, 0.0)) + yaw_m @ Vector((0.0, -0.022, 0.000))
        top_ctr  = Vector((cx, cy, 0.0)) + yaw_m @ Vector((0.0,  0.002, 0.102))
        mb.add_lofted_tube(
            f"clog_{tag}", "oak_clog",
            clog_rings,
            c_bot_override=sole_ctr,  # Strictly flat coplanar sole on Z = 0.000!
            c_top_override=top_ctr,
            flat_caps=True, flat_all=False, cap_uv_band=0.06,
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
# Procedural 4x1024x1024 Beeswax, Felted Wool, Antique Brass & Oak PBR Baker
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
    Paint 4x1024x1024 warm beeswax, carved smiling face, chestnut felted wool, antique brass,
    braided hemp rope, smoldering embers & warm oak clog PBR maps matching `wickwarden_tallow.jpg`!
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.78, 0.62, 0.44), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.50, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Palette directly calibrated to wickwarden_tallow.jpg!
    WAX_CREAM    = np.array([0.92, 0.78, 0.59], dtype=np.float32)  # Luminous warm beeswax highlight
    WAX_HONEY    = np.array([0.70, 0.50, 0.30], dtype=np.float32)  # Rich translucent honey-tallow midtone
    WAX_AMBER    = np.array([0.38, 0.21, 0.09], dtype=np.float32)  # Deep warm caramel wax dimple / crevice shade
    STUB_CREAM   = np.array([0.94, 0.87, 0.77], dtype=np.float32)  # Bright pale spare tallow stubs
    STUB_SHADE   = np.array([0.68, 0.56, 0.44], dtype=np.float32)
    WOOL_HI      = np.array([0.56, 0.27, 0.13], dtype=np.float32)  # Cozy cinnamon-chestnut felt highlight
    WOOL_MID     = np.array([0.38, 0.16, 0.072], dtype=np.float32) # Rich burnt-sienna wool midtone
    WOOL_DARK    = np.array([0.19, 0.075, 0.032], dtype=np.float32)# Shadowed wool fold
    BRASS_HI     = np.array([0.86, 0.66, 0.26], dtype=np.float32)  # Burnished antique brass gold
    BRASS_MID    = np.array([0.56, 0.38, 0.14], dtype=np.float32)  # Aged bronze patina
    BRASS_SOOT   = np.array([0.11, 0.06, 0.03], dtype=np.float32)  # Soot-darkened inner snuffer bell
    HEMP_HI      = np.array([0.84, 0.72, 0.54], dtype=np.float32)  # Pale braided hemp rope
    HEMP_SHADE   = np.array([0.44, 0.34, 0.22], dtype=np.float32)
    OAK_HI       = np.array([0.70, 0.44, 0.22], dtype=np.float32)  # Warm caramel-oak wooden clogs
    OAK_MID      = np.array([0.48, 0.27, 0.12], dtype=np.float32)
    OAK_DARK     = np.array([0.22, 0.11, 0.05], dtype=np.float32)
    WICK_CORD    = np.array([0.62, 0.46, 0.30], dtype=np.float32)  # Braided cotton wick cord
    WICK_CHAR    = np.array([0.14, 0.09, 0.07], dtype=np.float32)  # Charred upper wick
    EMBER_RED    = np.array([1.00, 0.20, 0.02], dtype=np.float32)  # Glowing smoldering ember tip
    EMBER_BRIGHT = np.array([1.00, 0.58, 0.08], dtype=np.float32)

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

        seed = 900 + idx * 41
        wrap = role in ("beeswax_face", "beeswax_drip", "beeswax_limb", "felt_wool", "hemp_rope", "oak_clog", "brass_bell")
        soft_n = fbm_2d(U, V, 8.0, 8.0, 3, seed + 5, wrap_u=wrap)
        grain_n = fbm_2d(U, V, 22.0, 22.0, 2, seed + 17, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 46.0, 46.0, 2, seed + 29, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.44, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        def paint_beeswax(warm_bias=0.0):
            flow = fbm_2d(U, V, 14.0, 5.0, 3, seed + 7, wrap_u=wrap)
            t = np.clip(0.30 + 0.38 * soft_n + 0.28 * flow + warm_bias, 0.0, 1.0)
            c = WAX_HONEY * (1.0 - t[..., None]) + WAX_CREAM * t[..., None]
            return c, flow

        if role == "beeswax_face":
            # U=0.50 is DEAD-CENTER FRONT FACE (-Y)!
            # Add warm honey-amber ambient depth under cape (V~0.35..0.52) & lower belly (V<0.24)
            under_cape = np.exp(-((V - 0.44) / 0.12) ** 2) * 0.24
            wax_c, flow = paint_beeswax(warm_bias=0.10 * smoothstep(0.56, 0.88, V) - 0.24 * (1.0 - smoothstep(0.08, 0.30, V)) - under_cape)

            # ADORABLE CARVED-IN-WAX SMILING FACE (matching wickwarden_tallow.jpg!)
            d_el = np.sqrt(((U - 0.450) / 0.027) ** 2 + ((V - 0.728) / 0.034) ** 2)
            d_er = np.sqrt(((U - 0.550) / 0.027) ** 2 + ((V - 0.728) / 0.034) ** 2)
            eye_dimple = np.clip(np.maximum(1.0 - smoothstep(0.36, 1.00, d_el), 1.0 - smoothstep(0.36, 1.00, d_er)), 0.0, 1.0)
            eye_rim_l = np.exp(-((U - 0.450) / 0.030) ** 2) * np.exp(-((V - 0.692) / 0.012) ** 2)
            eye_rim_r = np.exp(-((U - 0.550) / 0.030) ** 2) * np.exp(-((V - 0.692) / 0.012) ** 2)
            eye_rim = np.clip(np.maximum(eye_rim_l, eye_rim_r), 0.0, 1.0)

            du_s = (U - 0.500) / 0.092
            v_smile = 0.635 + 0.048 * (du_s ** 2)
            smile_span = 1.0 - smoothstep(0.86, 1.02, np.abs(du_s))
            smile_dist = np.abs(V - v_smile) / 0.014
            smile_groove = (1.0 - smoothstep(0.28, 1.00, smile_dist)) * smile_span
            lip_hi = (1.0 - smoothstep(0.24, 1.00, np.abs(V - (v_smile - 0.018)) / 0.012)) * smile_span

            crown_drip = smoothstep(0.76, 0.90, V) * (0.5 + 0.5 * np.sin(U * 38.0 + 2.0 * soft_n)) * 0.22

            carve = np.clip(np.maximum(eye_dimple * 1.00, smile_groove * 0.95), 0.0, 1.0)
            wax_c = wax_c * (1.0 - carve[..., None] * 0.88) + WAX_AMBER * (carve[..., None] * 0.88)
            wax_c = wax_c * (1.0 - crown_drip[..., None] * 0.35) + WAX_CREAM * (crown_drip[..., None] * 0.35)
            wax_c = np.clip(wax_c + WAX_CREAM * ((eye_rim * 0.16 + lip_hi * 0.14)[..., None]), 0.0, 1.0)

            tile_col = wax_c
            tile_ao = np.clip(0.84 + 0.16 * flow - 0.58 * carve - 0.16 * under_cape, 0.24, 1.0)
            tile_rough = np.clip(0.38 + 0.14 * (1.0 - flow) + 0.20 * carve, 0.26, 0.68)
            tile_h = np.clip(0.56 + 0.14 * flow + 0.12 * eye_rim + 0.10 * lip_hi - 0.52 * carve, 0.0, 1.0)

        elif role in ("beeswax_drip", "beeswax_limb"):
            tip_glow = smoothstep(0.55, 0.95, V) if role == "beeswax_drip" else 0.0
            wax_c, flow = paint_beeswax(warm_bias=0.04 + 0.14 * tip_glow)
            tile_col = wax_c
            tile_ao = np.clip(0.74 + 0.24 * flow, 0.42, 1.0)
            tile_rough = np.clip(0.34 + 0.14 * (1.0 - flow), 0.24, 0.54)
            tile_h = np.clip(0.54 + 0.16 * flow + 0.06 * grain_n, 0.0, 1.0)

        elif role == "smoldering_wick":
            # Braided cotton wick cord -> charred charcoal -> vivid glowing red-orange smoldering ember tip!
            twist = 0.5 + 0.5 * np.sin((U * 6.0 + V * 10.0) * 2.0 * math.pi)
            char_m = smoothstep(0.52, 0.72, V)
            ember_m = smoothstep(0.72, 0.84, V)
            ember_hot = smoothstep(0.84, 0.96, V)

            cord_c = WICK_CORD * (0.78 + 0.28 * twist[..., None])
            shaft_c = cord_c * (1.0 - char_m[..., None]) + WICK_CHAR * (char_m[..., None])
            tip_c = EMBER_RED * (1.0 - ember_hot[..., None]) + EMBER_BRIGHT * (ember_hot[..., None])

            tile_col = shaft_c * (1.0 - ember_m[..., None]) + tip_c * (ember_m[..., None])
            tile_em = tip_c * (ember_m * 0.78 + ember_hot * 0.35)[..., None]
            tile_ao = np.clip(0.58 + 0.32 * twist + 0.38 * ember_m, 0.36, 1.0)
            tile_rough = np.clip(0.88 - 0.10 * twist - 0.20 * ember_m, 0.54, 0.96)
            tile_h = np.clip(0.45 + 0.34 * twist, 0.0, 1.0)

        elif role == "felt_wool":
            # Cozy fuzzy burnt-chestnut felted wool shoulder capelet & crossed lapels!
            felt_f = fbm_2d(U, V, 38.0, 38.0, 3, seed + 31, wrap_u=wrap)
            # Subtle vertical cloak fold shading
            fold_s = 0.5 + 0.5 * np.sin(U * 10.0 * math.pi + 1.5 * soft_n)
            t = np.clip(0.28 + 0.40 * soft_n + 0.20 * fold_s + 0.16 * felt_f, 0.0, 1.0)
            wool_c = WOOL_DARK * (1.0 - t[..., None]) + WOOL_MID * t[..., None]
            hi_m = smoothstep(0.54, 0.86, felt_f * 0.55 + soft_n * 0.45)
            wool_c = wool_c * (1.0 - hi_m[..., None] * 0.62) + WOOL_HI * (hi_m[..., None] * 0.62)
            wool_c *= (0.88 + 0.22 * fine_n[..., None])

            tile_col = wool_c
            tile_ao = np.clip(0.48 + 0.34 * fold_s + 0.18 * felt_f, 0.30, 1.0)
            tile_rough = np.clip(0.92 - 0.06 * fine_n, 0.82, 0.98)
            tile_h = np.clip(0.46 + 0.24 * felt_f + 0.18 * fine_n + 0.12 * fold_s, 0.0, 1.0)

        elif role == "hemp_rope":
            # Crisp diagonal braided hemp rope belt!
            strand = 0.5 + 0.5 * np.sin((U * 26.0 + V * 3.0) * 2.0 * math.pi)
            strand_sharp = strand ** 0.7
            tile_col = HEMP_SHADE * (1.0 - strand_sharp[..., None]) + HEMP_HI * strand_sharp[..., None]
            tile_col *= (0.90 + 0.18 * fine_n[..., None])
            tile_ao = np.clip(0.46 + 0.52 * strand_sharp, 0.32, 1.0)
            tile_rough = np.clip(0.90 - 0.08 * strand_sharp, 0.76, 0.96)
            tile_h = np.clip(0.32 + 0.52 * strand_sharp + 0.10 * fine_n, 0.0, 1.0)

        elif role == "spare_stub":
            # Bright pale cream spare tallow candle stubs hanging from rope belt (with thin twine tie near top V < 0.18!)
            twine_m = 1.0 - smoothstep(0.10, 0.20, V)
            t = np.clip(0.42 + 0.38 * soft_n + 0.18 * grain_n, 0.0, 1.0)
            stub_c = STUB_SHADE * (1.0 - t[..., None]) + STUB_CREAM * t[..., None]
            tile_col = stub_c * (1.0 - twine_m[..., None]) + HEMP_SHADE * twine_m[..., None]
            tile_ao = np.clip(0.76 + 0.22 * soft_n - 0.22 * twine_m, 0.44, 1.0)
            tile_rough = np.clip(0.38 + 0.45 * twine_m + 0.10 * (1.0 - grain_n), 0.30, 0.90)
            tile_h = np.clip(0.56 + 0.14 * grain_n - 0.18 * twine_m, 0.0, 1.0)

        elif role in ("antique_brass", "brass_bell"):
            # Authentic burnished antique gold-brass snuffer!
            # For brass_bell: V > 0.72 is the recessed hollow interior -> dark soot-blackened bronze!
            t = np.clip(0.34 + 0.42 * soft_n + 0.22 * grain_n, 0.0, 1.0)
            brass_c = BRASS_MID * (1.0 - t[..., None]) + BRASS_HI * t[..., None]
            brass_c *= (0.90 + 0.18 * fine_n[..., None])
            if role == "brass_bell":
                inner_m = smoothstep(0.68, 0.76, V)
                rim_hi = np.exp(-((V - 0.64) / 0.045) ** 2)
                brass_c = np.clip(brass_c + BRASS_HI * (rim_hi * 0.22)[..., None], 0.0, 1.0)
                tile_col = brass_c * (1.0 - inner_m[..., None]) + BRASS_SOOT * inner_m[..., None]
                tile_metal = np.clip(0.90 - 0.48 * inner_m, 0.40, 0.94)
                tile_rough = np.clip(0.28 + 0.44 * inner_m + 0.10 * (1.0 - fine_n), 0.20, 0.80)
                tile_ao = np.clip(0.84 - 0.52 * inner_m + 0.14 * grain_n, 0.24, 1.0)
            else:
                tile_col = brass_c
                tile_metal = np.full((h_px, w_px), 0.90, dtype=np.float32)
                tile_rough = np.clip(0.28 + 0.12 * (1.0 - grain_n), 0.20, 0.46)
                tile_ao = np.clip(0.76 + 0.22 * grain_n, 0.48, 1.0)
            tile_h = np.clip(0.52 + 0.16 * grain_n + 0.10 * fine_n, 0.0, 1.0)

        elif role == "oak_clog":
            # Warm carved oak wooden clogs with subtle horizontal woodgrain & shadowed ankle cuff!
            wood_g = fbm_2d(U, V, 6.0, 26.0, 3, seed + 43, wrap_u=True)
            sole_dark = 1.0 - smoothstep(0.08, 0.22, V)
            cuff_dark = smoothstep(0.84, 0.96, V)
            t = np.clip(0.30 + 0.46 * wood_g + 0.22 * soft_n - 0.34 * sole_dark - 0.36 * cuff_dark, 0.0, 1.0)
            wood_c = OAK_DARK * (1.0 - t[..., None]) + OAK_MID * t[..., None]
            hi_m = smoothstep(0.50, 0.84, wood_g) * (1.0 - sole_dark) * (1.0 - cuff_dark)
            wood_c = wood_c * (1.0 - hi_m[..., None] * 0.65) + OAK_HI * (hi_m[..., None] * 0.65)
            tile_col = wood_c
            tile_ao = np.clip(0.54 + 0.34 * (1.0 - cuff_dark) + 0.12 * wood_g - 0.20 * sole_dark, 0.28, 1.0)
            tile_rough = np.clip(0.52 + 0.18 * (1.0 - wood_g) + 0.14 * sole_dark, 0.38, 0.80)
            tile_h = np.clip(0.50 + 0.24 * wood_g + 0.10 * fine_n, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_WickwardenTallow")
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
    bsdf.inputs["Emission Strength"].default_value = 1.35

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

    world = bpy.data.worlds.new("Wickwarden_Studio")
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
    bg_env.inputs["Color"].default_value = (0.52, 0.49, 0.45, 1.0)
    bg_env.inputs["Strength"].default_value = 0.76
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.20), t, 185.0, 1.7, (1.0, 0.97, 0.92))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.50), t, 120.0, 1.9, (0.96, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 130.0, 1.7, (1.0, 0.96, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.40), t,  95.0, 1.6, (1.0, 0.95, 0.88))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="wickwarden_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    # Matched 3/4 (matches wickwarden_tallow.jpg cheerful slight 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.68, -1.90, 0.72), (0.00, 0.00, 0.48), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -2.02, 0.56), (0.00, 0.00, 0.48), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.20,  1.55, 0.85), (0.00, 0.00, 0.48), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original wickwarden_tallow in attic.glb"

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
    orig_obj.name = "wickwarden_tallow_orig"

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(42, 24, 12), outline=(220, 158, 56))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 232), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (wickwarden_tallow.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (24, 18, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(50, 28, 16))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(218, 154, 52), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(252, 246, 234), font=f_title)
    draw.text((16, 42), sub, fill=(240, 204, 148), font=f_sub)

    row_specs = [
        ("COLOR", (174, 102, 28), 0),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 28, 18))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(242, 236, 228), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 58, 36))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_wickwarden_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 beeswax, wool-cape, antique-brass & oak PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_WickwardenTallow OPAQUE PBR & exporting GLB...")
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
        "home": "afterlight",
        "source_pack": "scenery/attic.glb",
        "max_m": 0.466,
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
        "material_names": ["M_WickwardenTallow"],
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
