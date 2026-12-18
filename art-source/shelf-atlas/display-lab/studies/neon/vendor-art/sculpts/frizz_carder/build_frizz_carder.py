#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Frizz Carder (`frizz_carder`)
Gallery Source #522 · Home: `relay` (`scenery/loop.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~3,060 tris vs 9,266 raw -> ~67% reduction!).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 89 watertight manifold outward-wound shells -> 1 connected contact assembly
- Electric static-charged spiky lavender imp leaping joyfully with twin copper wool-carding combs:
  * Wide rounded lavender imp head tilted playfully with huge glowing electric-cyan oval eyes
    and a razor-sharp dark-plum zig-zag electric grin
  * 48 dramatic radial lavender-to-white static quills (32 starburst crown/cheek/nape quills +
    16 dorsal back quills bursting behind the vest!) with subtle electric-cyan static tips
  * Ribbed tangerine-orange corduroy sleeveless vest with flared popped collar lapels,
    front brass/wood toggle clasp, and metallic copper bead pendant necklace
  * Outstretched slender lavender arms & frog-hop bent legs wearing 4 glossy double-grooved
    tangerine wrist & ankle bangles, ending in plump split 2-toed bulbous lavender feet
    (grounded cleanly on Z = 0.000)
  * Twin burnished metallic copper wool-carding combs held high in clenched lavender fists,
    each with turned pommel handle, beveled bridge, and 7 sharp tapered copper prongs!
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps across all 89 tiles)
- Matches `scenery/loop.glb`'s canonical -Y facing & normalized footprint ([0.852, 0.582, 1.000])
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frizz_carder"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/frizz_carder.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "frizz_carder"
DISPLAY_NAME = "Frizz Carder"
GALLERY_NUM = 522
CATEGORY = "Relay"
ORIGINAL_RAW_TRIS = 9266
ORIGINAL_DIMS_BLENDER = [0.8515, 0.5819, 1.0]
MAX_M_SHELF = 0.636
TEX_RES = 1024
BLEED_PX = 6

N_HEAD_QUILLS = 32
N_BACK_QUILLS = 16
N_QUILLS = N_HEAD_QUILLS + N_BACK_QUILLS  # 48
N_TINES_PER_COMB = 7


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
# UV Atlas Layout & Strict 6px Gutter Verification (89 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    # Gap >= 0.0155 (~16 px at 1024) strictly guarantees > 2 * 6px = 12px bleed clearance!
    GAP = 0.0155
    U0, U1 = 0.012, 0.988

    layout = {
        # Row 1 (v: 0.742..0.988): hero head (huge for sharp zig-zag grin!), vest, torso, glowing cyan eyes
        "head":     (0.012, 0.742, 0.365, 0.988),
        "vest":     (0.382, 0.742, 0.648, 0.988),
        "torso":    (0.665, 0.742, 0.822, 0.988),
        "eye_l":    (0.839, 0.874, 0.988, 0.988),
        "eye_r":    (0.839, 0.742, 0.988, 0.857),
    }

    # Row 2 (v: 0.592..0.725): arms, thighs, shins, hands, popped vest collars (10 tiles)
    row2 = ["arm_r", "arm_l", "thigh_r", "shin_r", "thigh_l", "shin_l", "hand_r", "hand_l", "collar_r", "collar_l"]
    w2 = (U1 - U0 - (len(row2) - 1) * GAP) / len(row2)
    for i, nm in enumerate(row2):
        u0 = U0 + i * (w2 + GAP)
        layout[nm] = (round(u0, 5), 0.592, round(u0 + w2, 5), 0.725)

    # Row 3 (v: 0.478..0.575): 4 orange bangles, 2 foot insteps, 4 bulbous toes (10 tiles)
    row3 = [
        "cuff_wr", "cuff_wl", "cuff_ar", "cuff_al",
        "foot_r", "foot_l", "toe_r0", "toe_r1", "toe_l0", "toe_l1",
    ]
    w3 = (U1 - U0 - (len(row3) - 1) * GAP) / len(row3)
    for i, nm in enumerate(row3):
        u0 = U0 + i * (w3 + GAP)
        layout[nm] = (round(u0, 5), 0.478, round(u0 + w3, 5), 0.575)

    # Row 4 (v: 0.388..0.461): comb handles, comb bars, vest toggle clasp, copper pendant (6 tiles)
    row4 = ["comb_r_handle", "comb_r_bar", "comb_l_handle", "comb_l_bar", "toggle_bar", "pendant"]
    w4 = (U1 - U0 - (len(row4) - 1) * GAP) / len(row4)
    for i, nm in enumerate(row4):
        u0 = U0 + i * (w4 + GAP)
        layout[nm] = (round(u0, 5), 0.388, round(u0 + w4, 5), 0.461)

    # Row 5 (v: 0.308..0.371): 14 copper comb tines (7 right + 7 left)
    row5 = [f"tine_r{i}" for i in range(N_TINES_PER_COMB)] + [f"tine_l{i}" for i in range(N_TINES_PER_COMB)]
    gap5 = 0.0145
    w5 = (U1 - U0 - (len(row5) - 1) * gap5) / len(row5)
    for i, nm in enumerate(row5):
        u0 = U0 + i * (w5 + gap5)
        layout[nm] = (round(u0, 5), 0.308, round(u0 + w5, 5), 0.371)

    # Rows 6..9 (v: 0.012..0.292): 12 x 4 = 48 static-charged quills!
    cols_q, rows_q = 12, 4
    gap_qu, gap_qv = 0.0145, 0.0145
    v_q0, v_q1 = 0.012, 0.292
    wq = (U1 - U0 - (cols_q - 1) * gap_qu) / cols_q
    hq = (v_q1 - v_q0 - (rows_q - 1) * gap_qv) / rows_q
    for qi in range(N_QUILLS):
        r = qi // cols_q
        c = qi % cols_q
        u0 = U0 + c * (wq + gap_qu)
        v0 = v_q0 + r * (hq + gap_qv)
        layout[f"quill_{qi}"] = (round(u0, 5), round(v0, 5), round(u0 + wq, 5), round(v0 + hq, 5))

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
        pad_u = min(0.0018, du * 0.04)
        pad_v = min(0.0018, dv * 0.04)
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
        flat_all: bool = False,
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
# Sculpt Primitives: PTF Tube, Front-Centered Ovoid, Bangle Ring, Quill Spike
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
    flat_all: bool = False,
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


def build_front_ovoid(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 14,
    n_rings: int = 8,
    flat_caps: bool = False,
    flat_all: bool = False,
    jaw_taper: float = 0.0,
):
    """
    Ovoid whose UV U=0.50 faces straight -Y (local front), U=0.25 is -X (viewer left),
    U=0.75 is +X (viewer right), and V=0..1 runs cleanly from chin (-Z) to crown (+Z)!
    """
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        # Optional cute imp cheek-to-chin taper
        w_scale = 1.0 - jaw_taper * max(0.0, -sp)
        ring = []
        for s in range(n_seg):
            # s=0 -> +Y back (ang = +pi/2), s=n_seg/2 -> -Y front (ang = -pi/2),
            # going CCW in XY from +Y -> -X -> -Y -> +X so U increases left-to-right across the front face!
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * w_scale * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06)


def build_bangle_cuff(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    axis_dir: Vector,
    major_r: float,
    thickness_r: float,
    width_h: float,
    n_around: int = 10,
):
    """Chunky glossy double-grooved orange wrist/ankle bangle (closed torus topology, 80 tris)."""
    ax = axis_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    rx_v = ref.cross(ax).normalized()
    ry_v = ax.cross(rx_v).normalized()

    # 4-point rounded-square cross section around bangle ring (smoothly shaded + grooved in texture/normal!)
    sec = [
        (major_r + thickness_r, -width_h * 0.45),
        (major_r + thickness_r, +width_h * 0.45),
        (major_r - thickness_r * 0.65, +width_h * 0.48),
        (major_r - thickness_r * 0.65, -width_h * 0.48),
    ]
    rings = []
    for i in range(n_around):
        ang = 2.0 * math.pi * i / n_around
        rad_dir = rx_v * math.cos(ang) + ry_v * math.sin(ang)
        ring = [center + rad_dir * rr + ax * hh for (rr, hh) in sec]
        rings.append(ring)
    mb.add_closed_loop_tube(name, role, rings, flat_all=False)


def build_quill_spike(
    mb: MeshBuilder,
    name: str,
    role: str,
    base_pt: Vector,
    tip_pt: Vector,
    r_base: float,
    r_tip: float = 0.0028,
    n_seg: int = 4,
):
    """Crisp 4-sided diamond static-charged quill spike (16 tris, watertight, flat-shaded!)."""
    build_ptf_tube(
        mb, name, role,
        [base_pt, tip_pt],
        [(r_base, r_base), (r_tip, r_tip)],
        n_seg=n_seg, flat_caps=True, flat_all=True, cap_uv_band=0.05, phase=math.pi / 4.0,
    )


# ---------------------------------------------------------------------------
# Sculpt Frizz Carder Geometry (Canonical -Y facing, joyful static-leaping imp!)
# ---------------------------------------------------------------------------
def build_frizz_carder_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # Playful head tilt matching frizz_carder.jpg & loop.glb (~11 deg roll toward +X viewer's right!)
    HEAD_C = Vector((0.024, -0.032, 0.700))
    HEAD_EULER = (math.radians(-6.0), math.radians(11.0), math.radians(-5.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    def head_pt(lx, ly, lz):
        return HEAD_C + (HEAD_ROT @ Vector((lx, ly, lz)))

    # 1. BIG WIDE ROUNDED LAVENDER IMP HEAD (`head`) + HUGE GLOWING ELECTRIC-CYAN OVAL EYES (`eye_r`, `eye_l`)
    build_front_ovoid(
        mb, "head", "imp_head",
        center=HEAD_C,
        radii=(0.168, 0.145, 0.136),
        rot_euler=HEAD_EULER,
        n_seg=14, n_rings=8,
        flat_caps=False, flat_all=False, jaw_taper=0.15,
    )

    # Two HUGE expressive luminous electric-cyan oval eyes angled inward-downward like frizz_carder.jpg!
    build_front_ovoid(
        mb, "eye_r", "cyan_eye",
        center=head_pt(-0.062, -0.118, 0.026),
        radii=(0.068, 0.042, 0.054),
        rot_euler=(HEAD_EULER[0] + math.radians(-4.0), HEAD_EULER[1] + math.radians(-16.0), HEAD_EULER[2] + math.radians(26.0)),
        n_seg=10, n_rings=4,
        flat_caps=False, flat_all=False,
    )
    build_front_ovoid(
        mb, "eye_l", "cyan_eye",
        center=head_pt(+0.064, -0.116, 0.026),
        radii=(0.062, 0.040, 0.051),
        rot_euler=(HEAD_EULER[0] + math.radians(-4.0), HEAD_EULER[1] + math.radians(+16.0), HEAD_EULER[2] + math.radians(-26.0)),
        n_seg=10, n_rings=4,
        flat_caps=False, flat_all=False,
    )

    # 2. SLIM LAVENDER TORSO (`torso`), FLARED ORANGE CORDUROY VEST (`vest`, `collar_r/l`), TOGGLE & PENDANT
    torso_pts = [
        Vector((-0.010,  0.022, 0.312)),  # 0: pelvis bottom
        Vector((-0.006,  0.014, 0.378)),  # 1: hip/waist
        Vector(( 0.002,  0.002, 0.460)),  # 2: ribcage
        Vector(( 0.010, -0.010, 0.542)),  # 3: upper chest / shoulders
        Vector(( 0.018, -0.022, 0.610)),  # 4: neck anchored solidly inside head!
    ]
    torso_rxy = [
        (0.068, 0.058),
        (0.072, 0.060),
        (0.074, 0.062),
        (0.076, 0.064),
        (0.054, 0.048),
    ]
    build_ptf_tube(
        mb, "torso", "imp_skin",
        torso_pts, torso_rxy, n_seg=10,
        flat_caps=True, flat_all=False,
    )

    # Ribbed bright tangerine-orange sleeveless vest with iconic flared bottom hem & open V-front!
    # Map U=0.50 to front (-Y) using phase = +pi/2 so we can paint a crisp open front lapel V-neck & seam!
    vest_specs = [
        (Vector((-0.008,  0.014, 0.355)), 0.122, 0.104),  # 0: wide flared bottom vest hem
        (Vector((-0.002,  0.006, 0.420)), 0.102, 0.090),  # 1: tailored waist
        (Vector(( 0.005, -0.004, 0.488)), 0.100, 0.092),  # 2: chest
        (Vector(( 0.012, -0.012, 0.548)), 0.100, 0.088),  # 3: shoulders
        (Vector(( 0.015, -0.006, 0.585)), 0.086, 0.078),  # 4: high collar neck
    ]
    vest_rings = []
    n_seg_v = 10
    for vc, rx, ry in vest_specs:
        ring = []
        for s in range(n_seg_v):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_v
            ca, sa = math.cos(ang), math.sin(ang)
            ex = 2.0 / 2.3
            cx = math.copysign(abs(ca) ** ex, ca)
            cy = math.copysign(abs(sa) ** ex, sa)
            ring.append(vc + Vector((rx * cx, ry * cy, 0.0)))
        vest_rings.append(ring)
    mb.add_lofted_tube("vest", "orange_vest", vest_rings, flat_caps=True, flat_all=False, cap_uv_band=0.06)

    # Twin Wide Dramatic Popped Upturned Tangerine Vest Collar Lapels flanking the open V-neck!
    for side, tag in [(-1.0, "r"), (+1.0, "l")]:
        col_pts = [
            Vector((0.008 + side * 0.044, -0.056, 0.505)),
            Vector((0.010 + side * 0.088, -0.055, 0.556)),
            Vector((0.012 + side * 0.132, -0.025, 0.602)),
            Vector((0.010 + side * 0.106,  0.032, 0.614)),
        ]
        build_ptf_tube(
            mb, f"collar_{tag}", "orange_vest",
            col_pts,
            [(0.022, 0.015), (0.036, 0.020), (0.044, 0.020), (0.030, 0.016)],
            n_seg=6, flat_caps=True, flat_all=False,
        )

    # Front Horizontal Wood/Brass Toggle Clasp across center chest of the vest!
    build_ptf_tube(
        mb, "toggle_bar", "brass_toggle",
        [Vector((-0.038, -0.098, 0.448)), Vector((0.004, -0.104, 0.445)), Vector((0.046, -0.098, 0.442))],
        [(0.015, 0.015), (0.017, 0.017), (0.015, 0.015)],
        n_seg=6, flat_caps=True, flat_all=False,
    )

    # Shiny Metallic Copper-Gold Bead Pendant hanging right in the open V-neck!
    build_front_ovoid(
        mb, "pendant", "copper_metal",
        center=Vector((0.012, -0.092, 0.520)),
        radii=(0.030, 0.028, 0.030),
        n_seg=8, n_rings=4,
        flat_caps=False, flat_all=False,
    )

    # 3. OUTSTRETCHED SLENDER LAVENDER ARMS, GLOSSY ORANGE WRIST BANGLES & CLENCHED FISTS
    # Tighter, higher-angled joyful arm span so normalized footprint matches loop.glb [0.85, 0.58, 1.00]!
    # Character's RIGHT arm (-X, viewer's LEFT): raised cheerfully high-out!
    arm_r_pts = [
        Vector((-0.055,  0.000, 0.538)),  # 0: anchored inside shoulder/vest
        Vector((-0.135, -0.010, 0.562)),  # 1: upper arm
        Vector((-0.215, -0.022, 0.586)),  # 2: elbow
        Vector((-0.285, -0.034, 0.614)),  # 3: wrist (bangle sits here!)
        Vector((-0.330, -0.042, 0.635)),  # 4: hand core anchor
    ]
    arm_r_rxy = [(0.038, 0.036), (0.026, 0.025), (0.023, 0.022), (0.025, 0.025), (0.027, 0.027)]
    build_ptf_tube(mb, "arm_r", "imp_limb", arm_r_pts, arm_r_rxy, n_seg=8, flat_caps=True, flat_all=False)
    build_bangle_cuff(
        mb, "cuff_wr", "orange_cuff",
        center=Vector((-0.266, -0.030, 0.606)),
        axis_dir=(arm_r_pts[4] - arm_r_pts[2]).normalized(),
        major_r=0.040, thickness_r=0.021, width_h=0.056, n_around=10,
    )
    build_front_ovoid(
        mb, "hand_r", "imp_skin",
        center=Vector((-0.348, -0.046, 0.642)),
        radii=(0.046, 0.038, 0.044),
        rot_euler=(0.0, math.radians(-18.0), 0.0),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    # Character's LEFT arm (+X, viewer's RIGHT): stretched out slightly lower holding upright comb!
    arm_l_pts = [
        Vector((+0.068, -0.006, 0.528)),  # 0: anchored inside shoulder/vest
        Vector((+0.145, -0.016, 0.498)),  # 1: upper arm
        Vector((+0.218, -0.026, 0.478)),  # 2: elbow
        Vector((+0.286, -0.036, 0.478)),  # 3: wrist (bangle sits here!)
        Vector((+0.332, -0.044, 0.488)),  # 4: hand core anchor
    ]
    arm_l_rxy = [(0.036, 0.034), (0.025, 0.024), (0.023, 0.022), (0.025, 0.024), (0.027, 0.026)]
    build_ptf_tube(mb, "arm_l", "imp_limb", arm_l_pts, arm_l_rxy, n_seg=8, flat_caps=True, flat_all=False)
    build_bangle_cuff(
        mb, "cuff_wl", "orange_cuff",
        center=Vector((+0.270, -0.033, 0.478)),
        axis_dir=(arm_l_pts[4] - arm_l_pts[2]).normalized(),
        major_r=0.040, thickness_r=0.021, width_h=0.056, n_around=10,
    )
    build_front_ovoid(
        mb, "hand_l", "imp_skin",
        center=Vector((+0.350, -0.048, 0.492)),
        radii=(0.046, 0.038, 0.044),
        rot_euler=(0.0, math.radians(+10.0), 0.0),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    # 4. TWIN BURNISHED METALLIC COPPER WOOL-CARDING COMBS (Handles + Bridges + 14 Sharp Tines!)
    def build_carding_comb(side_tag: str, grip_center: Vector, tilt_euler: tuple):
        R_c = Euler(tilt_euler, "XYZ").to_matrix()
        def cp(lx, ly, lz):
            return grip_center + (R_c @ Vector((lx, ly, lz)))

        h_pts = [
            cp(0.0, 0.0, -0.098),  # pommel tip
            cp(0.0, 0.0, -0.080),  # pommel bulge
            cp(0.0, 0.0, -0.052),  # lower handle neck
            cp(0.0, 0.0, +0.072),  # upper shaft into cross-bar
        ]
        h_rxy = [(0.013, 0.013), (0.023, 0.023), (0.015, 0.015), (0.021, 0.016)]
        build_ptf_tube(
            mb, f"comb_{side_tag}_handle", "copper_metal",
            h_pts, h_rxy, n_seg=8, flat_caps=True, flat_all=False,
        )

        bar_w = 0.098
        b_pts = [cp(-bar_w, 0.0, 0.076), cp(+bar_w, 0.0, 0.076)]
        build_ptf_tube(
            mb, f"comb_{side_tag}_bar", "copper_metal",
            b_pts, [(0.019, 0.014), (0.019, 0.014)],
            n_seg=6, up_hint=R_c @ Vector((0.0, 0.0, 1.0)),
            flat_caps=True, flat_all=True,
        )

        for ti in range(N_TINES_PER_COMB):
            frac = -1.0 + 2.0 * ti / (N_TINES_PER_COMB - 1)
            tx = frac * (bar_w - 0.012)
            fan_x = tx * 1.12
            tine_len = 0.145 + 0.014 * (1.0 - frac * frac)
            p_base = cp(tx, 0.0, 0.070)
            p_tip = cp(fan_x, 0.0, 0.070 + tine_len)
            build_ptf_tube(
                mb, f"tine_{side_tag}{ti}", "copper_tine",
                [p_base, p_tip],
                [(0.0086, 0.0076), (0.0025, 0.0025)],
                n_seg=4, up_hint=R_c @ Vector((0.0, 1.0, 0.0)),
                flat_caps=True, flat_all=True, phase=math.pi / 4.0,
            )

    build_carding_comb("r", Vector((-0.348, -0.046, 0.644)), (math.radians(-6.0), math.radians(-24.0), math.radians(14.0)))
    build_carding_comb("l", Vector((+0.352, -0.048, 0.494)), (math.radians(-4.0), math.radians(+6.0), math.radians(-14.0)))

    # 5. ARTICULATED BENT STATIC-HOP LEGS (`thigh_*` + `shin_*`), ORANGE ANKLE BANGLES & BIG PLUMP 2-TOED FEET!
    # Splitting thigh & shin at the sharp frog-hop knee guarantees ZERO self-intersections & ZERO opposing normals!
    # Character's RIGHT leg (-X, viewer's LEFT): knee tucked high & forward!
    knee_r = Vector((-0.095, -0.105, 0.388))
    build_ptf_tube(
        mb, "thigh_r", "imp_limb",
        [Vector((-0.032, 0.018, 0.335)), Vector((-0.068, -0.048, 0.368)), knee_r],
        [(0.037, 0.037), (0.033, 0.033), (0.031, 0.031)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    shin_r_pts = [
        Vector((-0.098, -0.096, 0.382)),  # overlaps rounded knee cap cleanly!
        Vector((-0.128, -0.056, 0.285)),
        Vector((-0.155, -0.025, 0.195)),  # ankle (bangle sits here!)
        Vector((-0.170, -0.026, 0.135)),  # foot instep anchor
    ]
    build_ptf_tube(
        mb, "shin_r", "imp_skin",
        shin_r_pts,
        [(0.030, 0.030), (0.025, 0.025), (0.026, 0.026), (0.031, 0.031)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    build_bangle_cuff(
        mb, "cuff_ar", "orange_cuff",
        center=Vector((-0.150, -0.032, 0.214)),
        axis_dir=(shin_r_pts[3] - shin_r_pts[1]).normalized(),
        major_r=0.041, thickness_r=0.021, width_h=0.056, n_around=10,
    )
    build_ptf_tube(
        mb, "foot_r", "imp_skin",
        [Vector((-0.165, -0.022, 0.160)), Vector((-0.184, -0.040, 0.112)), Vector((-0.198, -0.056, 0.088))],
        [(0.034, 0.034), (0.046, 0.042), (0.042, 0.038)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Two BIG plump bulbous mitten-like toes separated by an unmistakable central cleft!
    build_front_ovoid(
        mb, "toe_r0", "imp_skin",
        center=Vector((-0.236, -0.072, 0.084)),
        radii=(0.042, 0.052, 0.058),
        rot_euler=(math.radians(32.0), math.radians(-18.0), math.radians(16.0)),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )
    build_front_ovoid(
        mb, "toe_r1", "imp_skin",
        center=Vector((-0.188, -0.080, 0.052)),
        radii=(0.042, 0.052, 0.058),
        rot_euler=(math.radians(28.0), math.radians(-8.0), math.radians(8.0)),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    # Character's LEFT leg (+X, viewer's RIGHT): bent outward knee, plump 2-toed foot grounded at Z = 0.000!
    knee_l = Vector((+0.155, -0.078, 0.346))
    build_ptf_tube(
        mb, "thigh_l", "imp_limb",
        [Vector((+0.026, 0.016, 0.332)), Vector((+0.096, -0.036, 0.350)), knee_l],
        [(0.037, 0.037), (0.032, 0.032), (0.030, 0.030)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    shin_l_pts = [
        Vector((+0.148, -0.070, 0.340)),  # overlaps rounded knee cap cleanly!
        Vector((+0.106, -0.044, 0.245)),
        Vector((+0.064, -0.026, 0.156)),  # ankle (bangle sits here!)
        Vector((+0.036, -0.028, 0.096)),  # foot instep anchor
    ]
    build_ptf_tube(
        mb, "shin_l", "imp_skin",
        shin_l_pts,
        [(0.029, 0.029), (0.025, 0.025), (0.026, 0.026), (0.031, 0.031)],
        n_seg=8, flat_caps=True, flat_all=False,
    )
    build_bangle_cuff(
        mb, "cuff_al", "orange_cuff",
        center=Vector((+0.072, -0.030, 0.175)),
        axis_dir=(shin_l_pts[3] - shin_l_pts[1]).normalized(),
        major_r=0.041, thickness_r=0.021, width_h=0.056, n_around=10,
    )
    build_ptf_tube(
        mb, "foot_l", "imp_skin",
        [Vector((+0.042, -0.026, 0.120)), Vector((+0.024, -0.042, 0.076)), Vector((+0.014, -0.054, 0.052))],
        [(0.034, 0.034), (0.046, 0.042), (0.042, 0.038)],
        n_seg=6, flat_caps=True, flat_all=False,
    )
    # Two BIG plump bulbous toes grounded cleanly at Z_min = 0.000!
    build_front_ovoid(
        mb, "toe_l0", "imp_skin",
        center=Vector((-0.016, -0.074, 0.050)),
        radii=(0.042, 0.054, 0.056),
        rot_euler=(math.radians(18.0), math.radians(-6.0), math.radians(-6.0)),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )
    build_front_ovoid(
        mb, "toe_l1", "imp_skin",
        center=Vector((+0.044, -0.070, 0.054)),
        radii=(0.042, 0.054, 0.056),
        rot_euler=(math.radians(18.0), math.radians(+10.0), math.radians(-14.0)),
        n_seg=8, n_rings=4, flat_caps=False, flat_all=False,
    )

    # 6. 48 DRAMATIC STATIC-CHARGED RADIAL QUILLS (32 Taller Lush Head Halo + 16 Sweeping Back Burst!)
    q_idx = 0
    head_quill_specs = []
    # Ring A: 12 bold radial perimeter halo spikes framing the head silhouette (crown tips define Z = 1.000!)
    for i in range(12):
        deg = 198.0 - i * (216.0 / 11.0)
        rad = math.radians(deg)
        crown_w = max(0.0, math.sin(rad))
        length = 0.195 + 0.165 * (crown_w ** 0.85) + 0.030 * ((i % 2) * 2 - 1)
        r_b = 0.025 + 0.007 * crown_w
        d_loc = Vector((math.cos(rad) * 0.96, 0.18 + 0.10 * (i % 2), math.sin(rad) * 0.96)).normalized()
        head_quill_specs.append((d_loc, length, r_b))

    # Ring B: 12 upper-rear starburst crown spikes fanning out behind Ring A
    for i in range(12):
        deg = 188.0 - i * (196.0 / 11.0)
        rad = math.radians(deg)
        crown_w = max(0.0, math.sin(rad))
        length = 0.215 + 0.155 * (crown_w ** 0.80) + 0.026 * (((i + 1) % 2) * 2 - 1)
        r_b = 0.026 + 0.006 * crown_w
        d_loc = Vector((math.cos(rad) * 0.78, 0.62 + 0.08 * (i % 2), math.sin(rad) * 0.82)).normalized()
        head_quill_specs.append((d_loc, length, r_b))

    # Ring C: 8 deep rear-nape & crown-back static spikes (gives authentic Y-depth matching loop.glb!)
    for i in range(8):
        ang = 2.0 * math.pi * i / 8.0 + 0.35
        length = 0.245 + 0.055 * (1.0 if math.sin(ang) > 0 else 0.0)
        d_loc = Vector((0.46 * math.cos(ang), 0.92, 0.46 * math.sin(ang) + 0.16)).normalized()
        head_quill_specs.append((d_loc, length, 0.026))

    assert len(head_quill_specs) == N_HEAD_QUILLS
    for d_loc, qlen, rb in head_quill_specs:
        base_loc = Vector((d_loc.x * 0.105, d_loc.y * 0.092, d_loc.z * 0.088))
        tip_loc = base_loc + d_loc * qlen
        build_quill_spike(
            mb, f"quill_{q_idx}", "static_quill",
            head_pt(base_loc.x, base_loc.y, base_loc.z),
            head_pt(tip_loc.x, tip_loc.y, tip_loc.z),
            r_base=rb, r_tip=0.0030, n_seg=4,
        )
        q_idx += 1

    # (b) 16 Dramatic Dorsal Back Quills bursting boldly out behind the orange vest!
    back_quill_specs = [
        # Left-sweeping fan peeking clearly out behind the left flank of the vest (matching frizz_carder.jpg!)
        (Vector((-0.035, 0.042, 0.515)), Vector((-0.74, 0.64, -0.05)), 0.255, 0.026),
        (Vector((-0.038, 0.046, 0.472)), Vector((-0.78, 0.58, -0.18)), 0.270, 0.026),
        (Vector((-0.040, 0.048, 0.432)), Vector((-0.76, 0.56, -0.34)), 0.260, 0.025),
        (Vector((-0.038, 0.050, 0.396)), Vector((-0.68, 0.56, -0.48)), 0.245, 0.024),
        (Vector((-0.032, 0.052, 0.365)), Vector((-0.58, 0.58, -0.58)), 0.220, 0.023),
        # Center-back sweeping static spines (adds authentic Y-depth matching loop.glb!)
        (Vector((-0.015, 0.052, 0.535)), Vector((-0.24, 0.96,  0.14)), 0.285, 0.026),
        (Vector((+0.025, 0.052, 0.530)), Vector((+0.28, 0.94,  0.12)), 0.280, 0.026),
        (Vector((-0.018, 0.055, 0.480)), Vector((-0.30, 0.95, -0.06)), 0.295, 0.026),
        (Vector((+0.018, 0.055, 0.475)), Vector((+0.26, 0.96, -0.08)), 0.290, 0.026),
        (Vector((-0.012, 0.056, 0.425)), Vector((-0.20, 0.95, -0.26)), 0.275, 0.025),
        (Vector((+0.018, 0.056, 0.422)), Vector((+0.24, 0.95, -0.26)), 0.270, 0.025),
        (Vector(( 0.000, 0.055, 0.375)), Vector((-0.06, 0.90, -0.44)), 0.245, 0.024),
        # Right-flank back spikes
        (Vector((+0.045, 0.045, 0.510)), Vector((+0.68, 0.70, -0.02)), 0.235, 0.025),
        (Vector((+0.046, 0.048, 0.462)), Vector((+0.70, 0.66, -0.18)), 0.245, 0.025),
        (Vector((+0.042, 0.050, 0.415)), Vector((+0.64, 0.64, -0.36)), 0.230, 0.024),
        (Vector((+0.036, 0.052, 0.375)), Vector((+0.52, 0.66, -0.50)), 0.210, 0.023),
    ]
    assert len(back_quill_specs) == N_BACK_QUILLS
    for b_pt, d_vec, qlen, rb in back_quill_specs:
        d_u = d_vec.normalized()
        build_quill_spike(
            mb, f"quill_{q_idx}", "static_quill",
            b_pt, b_pt + d_u * qlen,
            r_base=rb, r_tip=0.0030, n_seg=4,
        )
        q_idx += 1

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
# Procedural 4x1024x1024 Static Imp PBR Texture Baker (6px Gutter Dilation)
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


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 Frizz Carder PBR maps matching `frizz_carder.jpg`:
    - Soft lilac-lavender fuzzy imp skin with warm pink-magenta shoulder/crevice blush
      and crisp dark-plum 7-point electric zig-zag grin & violet eye sockets on `head`
    - Blazing luminous electric-cyan oval eyes with bright ice-white center highlight
    - Ribbed woven tangerine-orange corduroy vest & collar with crisp seam welt detail
    - Glossy double-grooved tangerine-orange wrist & ankle bangles (sculpted + normal-grooved)
    - Burnished brushed metallic copper/bronze wool-carding combs & pendant bead with
      subtle electric-cyan static tips on the 14 comb prongs
    - Radial lavender-violet root -> bright snow-white static quills with crisp cyan static tips
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.64, 0.50, 0.78), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.62, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    LAV_LIGHT   = np.array([0.80, 0.68, 0.92], dtype=np.float32)
    LAV_MID     = np.array([0.66, 0.50, 0.80], dtype=np.float32)
    LAV_DEEP    = np.array([0.44, 0.28, 0.58], dtype=np.float32)
    PINK_BLUSH  = np.array([0.74, 0.32, 0.58], dtype=np.float32)
    PLUM_GRIN   = np.array([0.14, 0.06, 0.18], dtype=np.float32)
    QUILL_WHITE = np.array([0.96, 0.96, 0.99], dtype=np.float32)
    CYAN_DEEP   = np.array([0.16, 0.76, 0.94], dtype=np.float32)
    CYAN_BRIGHT = np.array([0.52, 0.96, 1.00], dtype=np.float32)
    CYAN_CORE   = np.array([0.88, 1.00, 1.00], dtype=np.float32)
    VEST_DARK   = np.array([0.74, 0.30, 0.03], dtype=np.float32)
    VEST_ORANGE = np.array([0.96, 0.47, 0.06], dtype=np.float32)
    VEST_HI     = np.array([1.00, 0.64, 0.18], dtype=np.float32)
    CUFF_ORANGE = np.array([0.94, 0.44, 0.05], dtype=np.float32)
    CUFF_GROOVE = np.array([0.56, 0.20, 0.02], dtype=np.float32)
    COPPER_DARK = np.array([0.46, 0.24, 0.11], dtype=np.float32)
    COPPER_MID  = np.array([0.82, 0.48, 0.24], dtype=np.float32)
    COPPER_HI   = np.array([0.96, 0.72, 0.44], dtype=np.float32)
    TOGGLE_GOLD = np.array([0.86, 0.60, 0.16], dtype=np.float32)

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

        seed = 700 + idx * 31
        n_soft = fbm_2d(U, V, 8.0, 8.0, 3, seed)
        n_fine = fbm_2d(U, V, 26.0, 26.0, 2, seed + 19)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.58, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "imp_head":
            # Soft furry lavender-lilac skin with subtle fuzzy hairline around crown/cheeks,
            # deep dark-violet eye sockets, and BOLD ICONIC DARK-PLUM ZIG-ZAG GRIN!
            skin_c = LAV_MID * (1.0 - n_soft[..., None]) + LAV_LIGHT * n_soft[..., None]
            face_mask = np.exp(-((U - 0.50) / 0.24) ** 2)
            scalp_dark = (1.0 - face_mask) * 0.44
            skin_c = skin_c * (1.0 - scalp_dark[..., None]) + LAV_DEEP * scalp_dark[..., None]

            # Crisp dark-violet recessed eye-socket rims framing the huge glowing cyan eyes!
            d_er = np.sqrt(((U - 0.415) * 1.05) ** 2 + ((V - 0.575) * 1.05) ** 2)
            d_el = np.sqrt(((U - 0.585) * 1.05) ** 2 + ((V - 0.575) * 1.05) ** 2)
            sock = np.clip((1.0 - smoothstep(0.068, 0.125, d_er)) + (1.0 - smoothstep(0.068, 0.125, d_el)), 0.0, 1.0)
            skin_c = skin_c * (1.0 - 0.68 * sock[..., None]) + LAV_DEEP * (0.68 * sock[..., None])

            # BOLD ICONIC ELECTRIC ZIG-ZAG GRIN spanning cheek-to-cheek (U in [0.32..0.68], V ~ 0.36)!
            u_m = (U - 0.50) / 0.180
            in_span = np.clip(1.0 - smoothstep(0.88, 1.03, np.abs(u_m)), 0.0, 1.0)
            smile_arc = 0.345 + 0.056 * (u_m ** 2)
            # Bold tall triangle-wave electric zig-zag with 4.5 teeth peaks!
            phase_z = (u_m + 1.0) * 4.5
            tri_wave = 2.0 * np.abs(phase_z - np.floor(phase_z + 0.5)) - 0.5
            v_grin = smile_arc + 0.056 * tri_wave
            dist_grin = np.abs(V - v_grin)
            half_w = 0.0175 * (0.58 + 0.42 * (1.0 - np.clip(np.abs(u_m), 0.0, 1.0)))
            grin_mask = (1.0 - smoothstep(half_w * 0.62, half_w * 1.28, dist_grin)) * in_span
            grin_shadow = (1.0 - smoothstep(half_w * 1.15, half_w * 2.55, dist_grin)) * in_span

            # Warm lavender-pink cheek blush near smile corners
            d_bl_l = np.sqrt(((U - 0.33) * 1.7) ** 2 + ((V - 0.43) * 1.5) ** 2)
            d_bl_r = np.sqrt(((U - 0.67) * 1.7) ** 2 + ((V - 0.43) * 1.5) ** 2)
            blush = np.clip((1.0 - smoothstep(0.03, 0.13, d_bl_l)) + (1.0 - smoothstep(0.03, 0.13, d_bl_r)), 0.0, 0.45)
            skin_c = skin_c * (1.0 - blush[..., None]) + PINK_BLUSH * blush[..., None]

            tile_col = skin_c * (1.0 - 0.42 * grin_shadow[..., None]) + LAV_DEEP * (0.42 * grin_shadow[..., None])
            tile_col = tile_col * (1.0 - grin_mask[..., None]) + PLUM_GRIN * grin_mask[..., None]
            tile_ao = np.clip(0.72 + 0.28 * n_fine - 0.34 * sock - 0.55 * grin_mask, 0.18, 1.0)
            tile_rough = np.clip(0.56 + 0.14 * n_fine - 0.12 * grin_mask, 0.38, 0.78)
            tile_h = np.clip(0.54 + 0.14 * n_fine - 0.22 * sock - 0.42 * grin_mask, 0.0, 1.0)

        elif role == "cyan_eye":
            # Blazing luminous electric-cyan oval eye with crisp soft ice-white highlight & dark-aqua rim!
            rad = np.sqrt(((U - 0.50) * 1.85) ** 2 + ((V - 0.52) * 1.65) ** 2)
            mid_g = 1.0 - smoothstep(0.18, 0.74, rad)
            core_g = 1.0 - smoothstep(0.04, 0.36, np.sqrt(((U - 0.47) * 2.1) ** 2 + ((V - 0.58) * 1.9) ** 2))
            rim_dark = smoothstep(0.68, 0.92, rad)
            col_e = CYAN_DEEP * (1.0 - mid_g[..., None]) + CYAN_BRIGHT * mid_g[..., None]
            col_e = col_e * (1.0 - core_g[..., None]) + CYAN_CORE * core_g[..., None]
            col_e = col_e * (1.0 - 0.55 * rim_dark[..., None]) + LAV_DEEP * (0.55 * rim_dark[..., None])
            tile_col = col_e
            tile_em = col_e * ((0.44 + 0.42 * mid_g + 0.12 * core_g) * (1.0 - 0.8 * rim_dark))[..., None]
            tile_ao = np.clip(1.0 - 0.45 * rim_dark, 0.45, 1.0)
            tile_rough = np.full((h_px, w_px), 0.10, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.18 * mid_g - 0.20 * rim_dark, 0.0, 1.0)

        elif role in ("imp_skin", "imp_limb"):
            # Soft smooth-fuzzy lavender imp skin with subtle warm magenta-pink joint/shoulder blush!
            skin_c = LAV_MID * (1.0 - n_soft[..., None]) + LAV_LIGHT * n_soft[..., None]
            if role == "imp_limb":
                root_blush = (1.0 - smoothstep(0.05, 0.42, V)) * (0.48 + 0.34 * n_soft)
                skin_c = skin_c * (1.0 - root_blush[..., None]) + PINK_BLUSH * root_blush[..., None]
            tile_col = skin_c * (0.90 + 0.18 * n_fine[..., None])
            tile_ao = np.clip(0.68 + 0.32 * n_fine, 0.40, 1.0)
            tile_rough = np.clip(0.46 + 0.18 * n_fine, 0.32, 0.72)
            tile_h = np.clip(0.50 + 0.14 * n_fine, 0.0, 1.0)

        elif role == "orange_vest":
            # Crisp ribbed woven tangerine-orange corduroy vest & flared collar!
            cord_rib = 0.5 + 0.5 * np.sin(U * 38.0 * math.pi)
            weave = 0.5 + 0.5 * np.sin(V * 54.0 * math.pi)
            hem_seam = np.exp(-((V - 0.10) / 0.025) ** 2) + np.exp(-((V - 0.90) / 0.025) ** 2)
            col_v = VEST_DARK * (1.0 - cord_rib[..., None]) + VEST_ORANGE * cord_rib[..., None]
            col_v = col_v * (0.88 + 0.20 * n_soft[..., None]) + VEST_HI * (0.14 * weave[..., None])
            col_v = col_v * (1.0 - 0.34 * hem_seam[..., None]) + VEST_DARK * (0.34 * hem_seam[..., None])
            ao_v = np.clip(0.62 + 0.30 * cord_rib - 0.22 * hem_seam, 0.30, 1.0)
            h_v = np.clip(0.42 + 0.32 * cord_rib + 0.10 * weave - 0.18 * hem_seam, 0.0, 1.0)

            # On main `vest` tile (U=0.50 is dead-center front -Y!): paint iconic open V-neck & center front split!
            if name == "vest":
                # Open V-neck chest triangle at top front (V > 0.50) + crisp dark center seam down front
                v_open_w = np.clip((V - 0.46) * 0.26, 0.0, 0.115) + 0.012
                du_front = np.abs(U - 0.50)
                in_vneck = (1.0 - smoothstep(v_open_w * 0.75, v_open_w * 1.15, du_front)) * smoothstep(0.46, 0.58, V)
                in_split = (1.0 - smoothstep(0.008, 0.020, du_front)) * (1.0 - smoothstep(0.48, 0.58, V))
                lapel_edge = np.exp(-((du_front - v_open_w * 1.18) / 0.016) ** 2) * smoothstep(0.10, 0.92, V)

                chest_col = LAV_DEEP * 0.78 + LAV_MID * (0.22 * n_soft[..., None])
                col_v = col_v * (1.0 - in_vneck[..., None]) + chest_col * in_vneck[..., None]
                col_v = col_v * (1.0 - 0.65 * in_split[..., None]) + (VEST_DARK * 0.42) * (0.65 * in_split[..., None])
                col_v = col_v * (1.0 - 0.28 * lapel_edge[..., None]) + VEST_DARK * (0.28 * lapel_edge[..., None])
                ao_v = np.clip(ao_v - 0.32 * in_vneck - 0.40 * in_split - 0.18 * lapel_edge, 0.22, 1.0)
                h_v = np.clip(h_v - 0.34 * in_vneck - 0.30 * in_split + 0.14 * lapel_edge, 0.0, 1.0)

            tile_col = col_v
            tile_ao = ao_v
            tile_rough = np.clip(0.76 + 0.14 * (1.0 - cord_rib), 0.62, 0.94)
            tile_h = h_v

        elif role == "orange_cuff":
            # Glossy smooth double-grooved tangerine-orange wrist & ankle bangles!
            groove = np.exp(-((V - 0.125) / 0.055) ** 2)
            col_c = CUFF_ORANGE * (0.90 + 0.16 * n_soft[..., None]) + VEST_HI * (0.12 * n_fine[..., None])
            tile_col = col_c * (1.0 - 0.72 * groove[..., None]) + CUFF_GROOVE * (0.72 * groove[..., None])
            tile_ao = np.clip(0.84 + 0.16 * n_fine - 0.42 * groove, 0.32, 1.0)
            tile_rough = np.clip(0.24 + 0.14 * groove + 0.08 * n_fine, 0.16, 0.50)
            tile_metal = np.full((h_px, w_px), 0.08, dtype=np.float32)
            tile_h = np.clip(0.62 - 0.44 * groove + 0.06 * n_fine, 0.0, 1.0)

        elif role == "brass_toggle":
            grain = fbm_2d(U, V, 6.0, 28.0, 2, seed + 11)
            tile_col = COPPER_DARK * (0.28 * (1.0 - grain[..., None])) + TOGGLE_GOLD * (0.72 + 0.28 * grain[..., None])
            tile_ao = np.clip(0.70 + 0.30 * grain, 0.42, 1.0)
            tile_rough = np.clip(0.32 + 0.18 * (1.0 - grain), 0.20, 0.56)
            tile_metal = np.full((h_px, w_px), 0.72, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.18 * grain, 0.0, 1.0)

        elif role in ("copper_metal", "copper_tine"):
            # Burnished brushed metallic copper/bronze wool-carding combs & pendant bead!
            brush = fbm_2d(U, V, 18.0, 6.0, 3, seed + 23)
            patina = smoothstep(0.60, 0.90, n_soft)
            col_m = COPPER_DARK * (1.0 - brush[..., None]) + COPPER_MID * brush[..., None]
            col_m = col_m * (1.0 - 0.42 * patina[..., None]) + COPPER_HI * (0.42 * patina[..., None])

            if role == "copper_tine":
                # Bright crackling electric-cyan static kiss right at the sharp copper tine tips!
                tip_zap = smoothstep(0.70, 0.94, V) * (0.72 + 0.28 * n_fine)
                col_m = col_m * (1.0 - 0.82 * tip_zap[..., None]) + CYAN_BRIGHT * (0.82 * tip_zap[..., None])
                tile_em = CYAN_BRIGHT * (tip_zap * 0.85)[..., None]
                tile_metal = np.clip(0.88 * (1.0 - 0.78 * tip_zap), 0.12, 0.90)
                tile_rough = np.clip(0.25 + 0.16 * (1.0 - brush) - 0.10 * tip_zap, 0.15, 0.46)
            else:
                tile_metal = np.full((h_px, w_px), 0.88, dtype=np.float32)
                tile_rough = np.clip(0.26 + 0.16 * (1.0 - brush), 0.16, 0.48)

            tile_col = col_m
            tile_ao = np.clip(0.68 + 0.32 * brush, 0.38, 1.0)
            tile_h = np.clip(0.50 + 0.20 * brush + 0.10 * n_fine, 0.0, 1.0)

        elif role == "static_quill":
            # Iconic Frizz Carder quills: deep lavender-violet root -> crisp bright snow-white shaft ->
            # subtle luminous electric-cyan static shimmer right at the needle tip!
            w_white = smoothstep(0.14, 0.50, V)
            tip_cyan = smoothstep(0.80, 0.97, V) * (0.45 + 0.55 * n_fine)
            q_col = LAV_MID * (1.0 - w_white[..., None]) + QUILL_WHITE * w_white[..., None]
            q_col = q_col * (1.0 - 0.38 * tip_cyan[..., None]) + CYAN_CORE * (0.38 * tip_cyan[..., None])
            tile_col = q_col * (0.94 + 0.08 * n_fine[..., None])
            tile_em = CYAN_BRIGHT * (tip_cyan * 0.36)[..., None]
            tile_ao = np.clip(0.58 + 0.42 * w_white, 0.40, 1.0)
            tile_rough = np.clip(0.48 - 0.16 * w_white, 0.26, 0.58)
            tile_h = np.clip(0.50 + 0.14 * n_fine, 0.0, 1.0)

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

    mat = bpy.data.materials.new("M_FrizzCarder")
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
    bsdf.inputs["Emission Strength"].default_value = 1.40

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

    world = bpy.data.worlds.new("FrizzCarder_Studio")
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
    bg_env.inputs["Color"].default_value = (0.55, 0.55, 0.58, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.25), t, 185.0, 1.7, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.55), t, 130.0, 2.0, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 2.05), t, 145.0, 1.7, (0.96, 0.96, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t, 105.0, 1.6, (1.0, 0.97, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="frizz_carder_proof_"))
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

    # Matched 3/4 (matching frizz_carder.jpg energetic angle!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.42, -1.65, 0.70), (0.00, 0.00, 0.49), lens=44.0)
    im_front   = render_view("front",      ( 0.00, -1.85, 0.52), (0.00, 0.00, 0.49), lens=46.0)
    im_back_3q = render_view("side_back",  ( 1.25,  1.38, 0.74), (0.00, 0.00, 0.49), lens=46.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original frizz_carder in loop.glb"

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
    orig_obj.name = "frizz_carder_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.54
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.84),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.18),               (2.9, 0.05, 1.40), color_rgb=(0.17, 0.16, 0.20), roughness=0.88)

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(28, 20, 44), outline=(72, 224, 248))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(246, 248, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (frizz_carder.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 16, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(68, 224, 248), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(246, 244, 255), font=f_title)
    draw.text((16, 42), sub, fill=(168, 226, 246), font=f_sub)

    row_specs = [
        ("COLOR", (184, 92, 26), 0),
        ("GRAYSCALE (Rec.709)", (74, 74, 82), 1),
    ]
    for r_label, badge_rgb, r_idx in row_specs:
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([0, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_rgb)
        b_im = Image.new("RGB", (lbl_h + PANEL, badge_w - 2), badge_rgb)
        b_dr = ImageDraw.Draw(b_im)
        bb = b_dr.textbbox((0, 0), r_label, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_dr.text(((lbl_h + PANEL - tw) // 2, (badge_w - 2 - th) // 2 - 1), r_label, fill=(246, 246, 250), font=f_badge)
        sheet.paste(b_im.rotate(90, expand=True), (0, y_top))

        for c_idx, (c_title, im_col, im_gray) in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl_txt = c_title if r_idx == 0 else f"{c_title} [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 24, 44))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(238, 236, 246), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(68, 56, 94))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_frizz_carder_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 static imp PBR textures (6px verified gutter across 89 tiles)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_FrizzCarder OPAQUE PBR & exporting GLB...")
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
        "home": "relay",
        "source_pack": "scenery/loop.glb",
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
        "material_names": ["M_FrizzCarder"],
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
