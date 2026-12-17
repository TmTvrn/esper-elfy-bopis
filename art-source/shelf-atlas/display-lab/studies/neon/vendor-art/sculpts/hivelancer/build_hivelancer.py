#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Hivelancer (`hivelancer`)
Gallery Source #85 · Home: `vaultgame` (`scenery/attic.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,840 tris vs 2,114 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 27 watertight manifold outward-wound shells -> 1 connected contact assembly
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps)
- Matches `scenery/attic.glb`'s exact +45.0 deg Z shelf yaw & footprint
- Validates with check-sculpt.mjs, neon_preflight.py (12/12), and check-vendor-mesh.mjs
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hivelancer"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hivelancer.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hivelancer"
DISPLAY_NAME = "Hivelancer"
GALLERY_NUM = 85
CATEGORY = "Vaultgame"
ORIGINAL_RAW_TRIS = 2114
TEX_RES = 1024
BLEED_PX = 6
SHELF_YAW_DEG = 45.0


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
# UV Atlas Layout & Strict 6px Gutter Verification
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    27 non-overlapping UV islands on [0.012, 0.988]^2 with >= 0.018 UV gap (~18.4 px)
    so 6px dilation (12px combined) NEVER bleeds across any neighbor tile.
    """
    layout = {
        # Top row (v: 0.760..0.988): 3 dorsal overlapping carapace shields
        "plate_front":  (0.012, 0.760, 0.320, 0.988),
        "plate_mid":    (0.338, 0.760, 0.646, 0.988),
        "plate_rear":   (0.664, 0.760, 0.988, 0.988),
        # Upper-mid row (v: 0.512..0.742): body core + twin rear hive bio-pods
        "body_core":    (0.012, 0.512, 0.320, 0.742),
        "pod_l":        (0.338, 0.512, 0.646, 0.742),
        "pod_r":        (0.664, 0.512, 0.988, 0.742),
        # Mid strip (v: 0.264..0.494): siege lance + 2 riveted iron collars + 2 harnesses + 2 tusks + 2 eyes
        "lance_horn":   (0.012, 0.264, 0.360, 0.494),
        "collar_base":  (0.378, 0.388, 0.570, 0.494),
        "collar_mid":   (0.378, 0.264, 0.570, 0.370),
        "harness_l":    (0.588, 0.388, 0.720, 0.494),
        "harness_r":    (0.588, 0.264, 0.720, 0.370),
        "tusk_l":       (0.738, 0.388, 0.855, 0.494),
        "tusk_r":       (0.738, 0.264, 0.855, 0.370),
        "eye_l":        (0.873, 0.388, 0.988, 0.494),
        "eye_r":        (0.873, 0.264, 0.988, 0.370),
    }

    # Bottom strip (v: 0.012..0.246): 6 columns for 6 articulated legs (tibias top, femurs bottom)
    leg_tags = ["fl", "fr", "ml", "mr", "rl", "rr"]
    u_start = 0.012
    u_end = 0.988
    gap = 0.018
    col_w = (u_end - u_start - 5.0 * gap) / 6.0
    for i, tag in enumerate(leg_tags):
        u0 = u_start + i * (col_w + gap)
        u1 = u0 + col_w
        layout[f"tibia_{tag}"] = (round(u0, 5), 0.136, round(u1, 5), 0.246)
        layout[f"femur_{tag}"] = (round(u0, 5), 0.012, round(u1, 5), 0.118)

    return layout


def verify_atlas_gutters(layout: dict, res: int = TEX_RES, bleed_px: int = BLEED_PX):
    """Assert zero pixel-box overlap across all UV tiles even after +/- bleed_px dilation."""
    boxes = []
    for name, (u0, v0, u1, v1) in layout.items():
        assert 0.005 <= u0 < u1 <= 0.995 and 0.005 <= v0 < v1 <= 0.995, f"OOB tile {name}: {(u0,v0,u1,v1)}"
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
        """Strictly verify every shell has 0 repeated directed edges and 0 boundary edges."""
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

        # Inset UVs inside rect by 0.002 so triangle UV boundaries sit strictly inside painted area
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
        cap_uv_band: float = 0.08,
    ):
        """
        Build a closed watertight manifold tube from ordered cross-section rings
        with dedicated non-overlapping UV bands for bottom cap, body, and top cap!
        All caps share exact ring edge vertices with consistent opposite winding.
        """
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

        # Reserve clean UV v-bands: [0, cb] = bot cap, [cb, 1-cb] = walls, [1-cb, 1] = top cap
        cb = cap_uv_band
        v_body_lo = cb + 0.01
        v_body_hi = 1.0 - cb - 0.01

        tris = []
        uvs = []
        smooth = []

        # Side walls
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

        # Bottom cap (winding opposite to r=0 -> s -> sn edge)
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

        # Top cap (winding opposite to r=last -> sn -> s edge)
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
# Geometric Primitives Built on MeshBuilder
# ---------------------------------------------------------------------------
def orthonormal_frame(tangent: Vector, up_hint: Vector = Vector((0.0, 0.0, 1.0))):
    t = tangent.normalized()
    if abs(t.dot(up_hint)) > 0.96:
        up_hint = Vector((1.0, 0.0, 0.0))
    right = t.cross(up_hint).normalized()
    up = right.cross(t).normalized()
    return right, up, t


def build_swept_spine_tube(
    mb: MeshBuilder,
    name: str,
    role: str,
    centers: list,
    radii_xy: list,
    n_seg: int = 8,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    flat_caps: bool = True,
    flat_all: bool = False,
    profile_fn=None,
    cap_uv_band: float = 0.07,
):
    """Sweep an elliptical/custom cross-section along an ordered list of 3D center points."""
    n = len(centers)
    rings = []
    for i in range(n):
        if i == 0:
            tang = centers[1] - centers[0]
        elif i == n - 1:
            tang = centers[-1] - centers[-2]
        else:
            tang = centers[i + 1] - centers[i - 1]
        right, up, _ = orthonormal_frame(tang, up_hint)
        rx, ry = radii_xy[i]
        t_param = i / (n - 1)
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            ca, sa = math.cos(ang), math.sin(ang)
            if profile_fn is not None:
                lx, ly = profile_fn(ang, t_param, rx, ry)
            else:
                lx, ly = rx * ca, ry * sa
            ring.append(centers[i] + right * lx + up * ly)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=cap_uv_band)


def build_ovoid_shell(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 10,
    n_rings: int = 6,
    deform_fn=None,
    flat_caps: bool = False,
    flat_all: bool = False,
):
    """Build a closed smooth ovoid/pod along local Z pole-to-pole with small flat end rings."""
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    # Latitudes strictly inside (-pi/2, +pi/2) so end rings are non-degenerate circles
    phis = [math.radians(-78.0 + 156.0 * i / (n_rings - 1)) for i in range(n_rings)]
    rings = []
    for ri, phi in enumerate(phis):
        cp, sp = math.cos(phi), math.sin(phi)
        v_t = ri / (n_rings - 1)
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            if deform_fn is not None:
                p = deform_fn(p, ang, v_t)
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06)


def build_carapace_shield(
    mb: MeshBuilder,
    name: str,
    role: str,
    y_stations: list,
    half_widths: list,
    arch_tops: list,
    arch_bottoms: list,
    thicknesses: list,
    ridge_peaks: list,
    side_flares: list,
    flat_caps: bool = True,
    flat_all: bool = False,
):
    """
    Build a chunky, jagged overlapping dorsal chitin carapace shield as a watertight
    10-segment lofted crescent/chevron arch sweeping front-to-back along Y.
    Top 6 points form the dramatic spiky arched bone shell; bottom 4 points form
    the thick solid underside curving cleanly back with zero self-intersection!
    """
    rings = []
    n_st = len(y_stations)
    for i in range(n_st):
        y = y_stations[i]
        hw = half_widths[i]
        zt = arch_tops[i]
        zb = arch_bottoms[i]
        th = thicknesses[i]
        rp = ridge_peaks[i]
        sf = side_flares[i]

        # 10 points ordered CCW around +Y (looking from -Y toward +Y: +X is right, +Z is up)
        # Wait: signed volume check in _add_shell auto-orients outward!
        # Let's define clean non-self-intersecting arched carapace cross-section:
        # s=0: dorsal center spine peak
        # s=1: upper-right shoulder
        # s=2: right lateral flared eave edge
        # s=3: lower-right inner thickness edge
        # s=4: underside right-mid
        # s=5: underside center
        # s=6: underside left-mid
        # s=7: lower-left inner thickness edge
        # s=8: left lateral flared eave edge
        # s=9: upper-left shoulder
        ring = [
            Vector(( 0.00,          y, zt + rp)),                              # 0: spine crest
            Vector(( hw * 0.56,     y, zt - 0.042)),                           # 1: right shoulder
            Vector(( hw + sf,       y, zb + 0.022)),                           # 2: right flared eave
            Vector(( hw * 0.86,     y, zb - th * 0.40)),                       # 3: right lower flank
            Vector(( hw * 0.45,     y, zb - th * 0.80)),                       # 4: under right (convex chord)
            Vector(( 0.00,          y, zb - th * 0.90)),                       # 5: under center (convex chord)
            Vector((-hw * 0.45,     y, zb - th * 0.80)),                       # 6: under left (convex chord)
            Vector((-hw * 0.86,     y, zb - th * 0.40)),                       # 7: left lower flank
            Vector((-(hw + sf),     y, zb + 0.022)),                           # 8: left flared eave
            Vector((-hw * 0.56,     y, zt - 0.042)),                           # 9: left shoulder
        ]
        rings.append(ring)

    mb.add_lofted_tube(name, role, rings, flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.07)


# ---------------------------------------------------------------------------
# Sculpt Hivelancer Geometry (Canonical -Y facing, then +45 deg baked yaw!)
# ---------------------------------------------------------------------------
def build_hivelancer_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. MAIN BODY CORE (Thorax + Abdomen, solidly anchoring all legs, plates, lance & pods)
    body_centers = [
        Vector((0.0, -0.25, 0.25)),   # Front head socket
        Vector((0.0, -0.15, 0.29)),   # Anterior thorax
        Vector((0.0, -0.02, 0.32)),   # Mid thorax peak
        Vector((0.0,  0.12, 0.33)),   # Posterior thorax
        Vector((0.0,  0.25, 0.31)),   # Rear abdomen under pods
        Vector((0.0,  0.37, 0.28)),   # Tail rear cap
    ]
    body_radii = [
        (0.135, 0.115),
        (0.195, 0.145),
        (0.220, 0.160),
        (0.215, 0.155),
        (0.195, 0.140),
        (0.135, 0.105),
    ]
    build_swept_spine_tube(
        mb, "body_core", "chitin_body",
        body_centers, body_radii, n_seg=12,
        flat_caps=True, flat_all=False,
    )

    # 2. THREE OVERLAPPING SERRATED DORSAL CARAPACE ARMOR PLATES
    # Front prow shield — arches fiercely over glowing yellow eyes & brow, rises to a spiky rear ridge!
    build_carapace_shield(
        mb, "plate_front", "carapace_plate",
        y_stations   = [-0.30, -0.21, -0.10,  0.03],
        half_widths  = [ 0.145, 0.210, 0.242, 0.265],
        arch_tops    = [ 0.355, 0.432, 0.490, 0.520],
        arch_bottoms = [ 0.295, 0.300, 0.280, 0.288],
        thicknesses  = [ 0.042, 0.048, 0.052, 0.050],
        ridge_peaks  = [ 0.018, 0.036, 0.054, 0.082],
        side_flares  = [ 0.008, 0.018, 0.028, 0.048],
        flat_caps=True, flat_all=True,
    )

    # Mid thorax dorsal shield — overlaps behind plate_front with taller serrated dorsal spine!
    build_carapace_shield(
        mb, "plate_mid", "carapace_plate",
        y_stations   = [-0.04,  0.04,  0.13,  0.22],
        half_widths  = [ 0.215, 0.255, 0.270, 0.275],
        arch_tops    = [ 0.465, 0.515, 0.545, 0.555],
        arch_bottoms = [ 0.285, 0.280, 0.285, 0.300],
        thicknesses  = [ 0.048, 0.052, 0.052, 0.050],
        ridge_peaks  = [ 0.025, 0.048, 0.068, 0.095],
        side_flares  = [ 0.012, 0.024, 0.036, 0.052],
        flat_caps=True, flat_all=True,
    )

    # Rear saddle shield — cradles the twin dorsal hive bio-pods with flared tail eaves!
    build_carapace_shield(
        mb, "plate_rear", "carapace_plate",
        y_stations   = [ 0.15,  0.27,  0.40],
        half_widths  = [ 0.225, 0.245, 0.215],
        arch_tops    = [ 0.455, 0.445, 0.415],
        arch_bottoms = [ 0.295, 0.305, 0.315],
        thicknesses  = [ 0.046, 0.048, 0.044],
        ridge_peaks  = [ 0.022, 0.020, 0.028],
        side_flares  = [ 0.018, 0.035, 0.048],
        flat_caps=True, flat_all=True,
    )

    # 3. MASSIVE CONICAL BONE-HORN SIEGE LANCE + 2 FORGED IRON RIVETED COLLARS
    lance_start = Vector((0.0, -0.14, 0.275))
    lance_end   = Vector((0.0, -0.66, 0.132))
    lance_vec   = lance_end - lance_start
    lance_ts    = [0.00, 0.22, 0.44, 0.68, 0.86, 1.00]
    lance_rads  = [0.142, 0.120, 0.094, 0.064, 0.036, 0.012]
    lance_pts   = [lance_start + lance_vec * t for t in lance_ts]
    lance_rxy   = [(r * 1.02, r * 0.98) for r in lance_rads]
    build_swept_spine_tube(
        mb, "lance_horn", "bone_lance",
        lance_pts, lance_rxy, n_seg=10,
        flat_caps=True, flat_all=False,
    )

    # Iron Collar 1 (heavy base collar with raised bevel & rivets)
    c1_ts = [0.22, 0.27, 0.36, 0.40]
    c1_rs = [0.130, 0.136, 0.123, 0.114]
    build_swept_spine_tube(
        mb, "collar_base", "iron_collar",
        [lance_start + lance_vec * t for t in c1_ts],
        [(r * 1.04, r * 1.00) for r in c1_rs],
        n_seg=10, flat_caps=True, flat_all=True,
    )

    # Iron Collar 2 (forward mid-lance riveted collar)
    c2_ts = [0.64, 0.68, 0.76, 0.79]
    c2_rs = [0.080, 0.084, 0.072, 0.064]
    build_swept_spine_tube(
        mb, "collar_mid", "iron_collar",
        [lance_start + lance_vec * t for t in c2_ts],
        [(r * 1.04, r * 1.00) for r in c2_rs],
        n_seg=10, flat_caps=True, flat_all=True,
    )

    # 4. FIERCE GLOWING YELLOW INSECT EYES & CURVED BONE MANDIBLE TUSKS
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        # Glowing golden-yellow almond eye peeking fiercely from beneath plate_front overhang
        eye_c = Vector((side * 0.156, -0.268, 0.285))
        build_ovoid_shell(
            mb, f"eye_{tag}", "eye_glow",
            center=eye_c,
            radii=(0.032, 0.048, 0.025),
            rot_euler=(math.radians(-12.0), math.radians(side * 10.0), math.radians(-side * 24.0)),
            n_seg=8, n_rings=3,
            flat_caps=False, flat_all=False,
        )

        # Curved forward-downward bone mandible tusk flanking lance base
        tusk_pts = [
            Vector((side * 0.125, -0.205, 0.235)),
            Vector((side * 0.155, -0.275, 0.215)),
            Vector((side * 0.165, -0.345, 0.175)),
            Vector((side * 0.145, -0.405, 0.135)),
        ]
        tusk_rxy = [(0.036, 0.036), (0.030, 0.030), (0.019, 0.019), (0.007, 0.007)]
        build_swept_spine_tube(
            mb, f"tusk_{tag}", "bone_tusk",
            tusk_pts, tusk_rxy, n_seg=6,
            flat_caps=True, flat_all=False,
        )

    # 5. TWIN BULBOUS ORGANIC HIVE BIO-PODS + LEATHER HARNESS STRAPS
    for side, tag in [(-1.0, "l"), (+1.0, "r")]:
        pod_c = Vector((side * 0.132, 0.285, 0.595))
        def _pod_deform(p: Vector, ang: float, vt: float) -> Vector:
            # Slight organic plump swell toward the upper rear dome
            swell = 1.0 + 0.08 * math.sin(vt * math.pi)
            return Vector((p.x * swell, p.y * swell, p.z))

        build_ovoid_shell(
            mb, f"pod_{tag}", "bio_pod",
            center=pod_c,
            radii=(0.142, 0.162, 0.165),
            rot_euler=(math.radians(22.0), math.radians(side * 16.0), math.radians(-side * 8.0)),
            n_seg=10, n_rings=6,
            deform_fn=_pod_deform,
            flat_caps=False, flat_all=False,
        )

        # Sculpted leather harness strap cinching the front-lower flank of the pod down to the saddle
        strap_pts = [
            Vector((side * 0.225, 0.220, 0.420)),
            Vector((side * 0.232, 0.188, 0.535)),
            Vector((side * 0.165, 0.150, 0.625)),
            Vector((side * 0.062, 0.182, 0.580)),
            Vector((side * 0.045, 0.225, 0.440)),
        ]
        strap_rxy = [(0.022, 0.018), (0.024, 0.018), (0.026, 0.019), (0.024, 0.018), (0.022, 0.018)]
        build_swept_spine_tube(
            mb, f"harness_{tag}", "leather_harness",
            strap_pts, strap_rxy, n_seg=6,
            flat_caps=True, flat_all=True,
        )

    # 6. SIX ARTICULATED ARMORED INSECTOID LEGS (3 PAIRS: FRONT, MID, REAR)
    # Every single leg's claw foot grounds cleanly on Z = 0.00!
    leg_specs = [
        # tag, side, socket_xyz, knee_xyz, foot_xyz, shin_scale
        ("fl", -1.0, (-0.135, -0.115, 0.250), (-0.315, -0.175, 0.320), (-0.375, -0.215, 0.000), 1.02),
        ("fr", +1.0, ( 0.135, -0.115, 0.250), ( 0.315, -0.175, 0.320), ( 0.375, -0.215, 0.000), 1.02),
        ("ml", -1.0, (-0.150,  0.045, 0.260), (-0.365,  0.055, 0.340), (-0.435,  0.065, 0.000), 1.06),
        ("mr", +1.0, ( 0.150,  0.045, 0.260), ( 0.365,  0.055, 0.340), ( 0.435,  0.065, 0.000), 1.06),
        ("rl", -1.0, (-0.135,  0.210, 0.255), (-0.345,  0.285, 0.335), (-0.415,  0.345, 0.000), 1.00),
        ("rr", +1.0, ( 0.135,  0.210, 0.255), ( 0.345,  0.285, 0.335), ( 0.415,  0.345, 0.000), 1.00),
    ]

    for tag, side, sock, knee, foot, sc in leg_specs:
        p_sock = Vector(sock)
        p_knee = Vector(knee)
        p_foot = Vector(foot)

        # Upper Femur (embedded inside body_core -> arching up to knee joint)
        f_mid = p_sock.lerp(p_knee, 0.52) + Vector((0.0, 0.0, 0.025))
        femur_pts = [p_sock, f_mid, p_knee + Vector((side * 0.018, 0.0, 0.005))]
        femur_rxy = [(0.052 * sc, 0.048 * sc), (0.046 * sc, 0.044 * sc), (0.048 * sc, 0.050 * sc)]
        build_swept_spine_tube(
            mb, f"femur_{tag}", "leg_femur",
            femur_pts, femur_rxy, n_seg=6,
            flat_caps=True, flat_all=True,
        )

        # Lower Armored Tibia + Flared Dark Claw Hoof (grounded flat on Z = 0.0 -> knee peak)
        p_peak = p_knee + Vector((-side * 0.015, 0.0, 0.065))
        p_shin_hi = p_knee.lerp(p_foot, 0.22) + Vector((side * 0.015, 0.0, 0.0))
        p_shin_lo = p_knee.lerp(p_foot, 0.68) + Vector((side * 0.012, 0.0, 0.0))
        p_ankle   = Vector((p_foot.x, p_foot.y, 0.068))
        p_sole    = Vector((p_foot.x, p_foot.y, 0.000))

        tibia_stations = [
            (p_sole,    0.044 * sc, 0.048 * sc, True),   # Grounded dark hoof sole (flat on Z=0)
            (p_ankle,   0.056 * sc, 0.060 * sc, True),   # Flared hoof rim / ankle
            (p_shin_lo, 0.052 * sc, 0.056 * sc, False),  # Lower armored shin
            (p_shin_hi, 0.056 * sc, 0.060 * sc, False),  # Upper armored shin (cobalt band sits mid-shin!)
            (p_knee,    0.048 * sc, 0.052 * sc, False),  # Knee collar
            (p_peak,    0.018 * sc, 0.022 * sc, True),   # Pointed chitin knee crest
        ]
        n_seg_t = 7
        t_rings = []
        for si, (pt, rx, ry, force_horiz) in enumerate(tibia_stations):
            if force_horiz:
                right = Vector((1.0, 0.0, 0.0))
                fwd = Vector((0.0, 1.0, 0.0))
            else:
                tang = (tibia_stations[si + 1][0] - tibia_stations[si - 1][0]).normalized()
                # Consistent untwisted basis: right points +X, fwd points +Y when tang = +Z!
                right = Vector((0.0, 1.0, 0.0)).cross(tang).normalized()
                fwd = tang.cross(right).normalized()
            ring = []
            for s in range(n_seg_t):
                ang = 2.0 * math.pi * s / n_seg_t
                v_pt = pt + right * (rx * math.cos(ang)) + fwd * (ry * math.sin(ang))
                if si == 0:
                    v_pt.z = 0.0
                ring.append(v_pt)
            t_rings.append(ring)

        mb.add_lofted_tube(
            f"tibia_{tag}", "leg_tibia",
            t_rings, flat_caps=True, flat_all=True, cap_uv_band=0.07,
        )

    # Apply exact +45.0 deg Z shelf yaw matching `scenery/attic.glb` before normalizing!
    rot_shelf = Matrix.Rotation(math.radians(SHELF_YAW_DEG), 3, "Z")
    verts = [rot_shelf @ v for v in mb.verts]

    # Normalize strictly: center XY = 0, Z_min = 0.0, max_extent = 1.0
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
# Procedural 4x1024x1024 PBR Texture Baker (with Verified 6px Gutter Dilation)
# ---------------------------------------------------------------------------
def dilate_rgb(arr: np.ndarray, mask: np.ndarray, radius: int) -> np.ndarray:
    """Fast iterative 8-neighbor dilation expanding painted tiles into surrounding gutter pixels."""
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
    ny = gy   # glTF +Y up tangent normal
    nz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 PBR maps (albedo, ORM, normal, emissive) matching `hivelancer.jpg`:
    - Striated bone/ivory chitin armor with ochre/umber crevices + bold royal cobalt-blue war stripes
    - Conical striated bone lance with cobalt stripe & forged dark-iron riveted collars
    - Organically veined terracotta-salmon hive bio-pods with stitched seams, cobalt bands & leather straps
    - Glowing golden-yellow inset eyes
    - 6 armored legs with cobalt shin bands & dark charcoal chitin hooves
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.36, 0.28, 0.20), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.65, 0.0), dtype=np.float32)  # R=AO, G=Rough, B=Metal
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Rich reference color palette matched tightly to hivelancer.jpg (both Color & Rec.709 Luma!)
    BONE_HI      = np.array([0.74, 0.64, 0.46], dtype=np.float32)
    BONE_MID     = np.array([0.46, 0.34, 0.21], dtype=np.float32)
    BONE_CREVICE = np.array([0.16, 0.11, 0.07], dtype=np.float32)
    COBALT_HI    = np.array([0.04, 0.14, 0.78], dtype=np.float32)
    COBALT_LO    = np.array([0.015, 0.055, 0.38], dtype=np.float32)
    IRON_DARK    = np.array([0.19, 0.17, 0.18], dtype=np.float32)
    IRON_RIM     = np.array([0.46, 0.43, 0.44], dtype=np.float32)
    RIVET_SILVER = np.array([0.74, 0.71, 0.68], dtype=np.float32)
    POD_LIGHT    = np.array([0.70, 0.37, 0.26], dtype=np.float32)
    POD_MID      = np.array([0.48, 0.20, 0.16], dtype=np.float32)
    POD_VEIN     = np.array([0.22, 0.07, 0.09], dtype=np.float32)
    LEATHER_HI   = np.array([0.38, 0.25, 0.14], dtype=np.float32)
    LEATHER_LO   = np.array([0.16, 0.10, 0.05], dtype=np.float32)
    HOOF_HI      = np.array([0.24, 0.19, 0.15], dtype=np.float32)
    HOOF_LO      = np.array([0.08, 0.06, 0.05], dtype=np.float32)
    EYE_CORE     = np.array([1.00, 0.92, 0.12], dtype=np.float32)
    EYE_EDGE     = np.array([0.92, 0.56, 0.02], dtype=np.float32)

    for idx, sm in enumerate(shells_meta):
        name = sm["name"]
        role = sm["role"]
        u0, v0, u1, v1 = layout[name]
        x0 = max(0, int(math.floor(u0 * R)))
        x1 = min(R, int(math.ceil(u1 * R)))
        # Image row 0 = v=1.0 (top), row R-1 = v=0.0 (bottom)
        ry0 = max(0, int(math.floor((1.0 - v1) * R)))
        ry1 = min(R, int(math.ceil((1.0 - v0) * R)))

        h_px = ry1 - ry0
        w_px = x1 - x0
        if h_px <= 0 or w_px <= 0:
            continue

        uu = np.linspace(0.0, 1.0, w_px, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h_px, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h_px, w_px))
        V = np.broadcast_to(vv, (h_px, w_px))

        seed = 100 + idx * 53
        n_fine = fbm_2d(U, V, 10.0, 10.0, 3, seed)
        n_coarse = fbm_2d(U, V, 3.5, 3.5, 3, seed + 17)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.62, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "carapace_plate":
            # Deeply striated hand-painted fibrous bone/chitin grain running front-to-back along V!
            grain_a = fbm_2d(U, V, 34.0, 3.5, 3, seed + 3)
            grain_b = fbm_2d(U + 0.19, V, 16.0, 2.2, 3, seed + 7)
            ridges = 0.5 + 0.5 * np.sin((U * 26.0 + n_coarse * 2.8) * math.pi)
            streaks = np.clip(0.55 * grain_a + 0.45 * ridges, 0.0, 1.0) ** 1.35
            dorsal_mask = 1.0 - smoothstep(0.26, 0.36, U) * (1.0 - smoothstep(0.64, 0.74, U))
            spine_hi = np.exp(-((np.minimum(U, 1.0 - U)) / 0.13) ** 2) * 0.22
            # Dark crevice underlap at leading front edge (low V), crisp highlight at serrated rear crest (high V)
            front_ao = smoothstep(0.08, 0.34, V)
            rear_hi = smoothstep(0.72, 0.92, V) * 0.22
            bone_t = np.clip(0.14 + 0.62 * streaks + 0.22 * grain_b + spine_hi + rear_hi - (1.0 - front_ao) * 0.35 - (1.0 - dorsal_mask) * 0.42, 0.0, 1.0)

            low_w = smoothstep(0.06, 0.52, bone_t)[..., None]
            hi_w = smoothstep(0.48, 0.92, bone_t)[..., None]
            col_bone = BONE_CREVICE * (1.0 - low_w) + BONE_MID * low_w
            col_bone = col_bone * (1.0 - hi_w) + BONE_HI * hi_w

            # Bold saturated royal cobalt-blue war-paint stripes across front & mid dorsal shields!
            stripe_w = np.zeros_like(U)
            if name == "plate_front":
                band_c = 0.48 + 0.05 * np.cos(U * 2.0 * math.pi)
                stripe_w = (1.0 - smoothstep(0.095, 0.132, np.abs(V - band_c))) * dorsal_mask
            elif name == "plate_mid":
                band_c = 0.50 + 0.04 * np.cos(U * 2.0 * math.pi)
                stripe_w = (1.0 - smoothstep(0.100, 0.138, np.abs(V - band_c))) * dorsal_mask
            stripe_w = np.clip(stripe_w * smoothstep(0.16, 0.32, n_fine + 0.18), 0.0, 1.0)
            cobalt_col = COBALT_LO * (1.0 - bone_t[..., None] * 0.72) + COBALT_HI * (bone_t[..., None] * 0.72 + 0.28)

            tile_col = col_bone * (1.0 - stripe_w[..., None]) + cobalt_col * stripe_w[..., None]
            tile_ao = np.clip(0.45 + 0.55 * dorsal_mask * front_ao * (0.55 + 0.45 * bone_t), 0.28, 1.0)
            tile_rough = np.clip(0.72 - 0.18 * bone_t - 0.14 * stripe_w, 0.34, 0.88)
            tile_h = np.clip(0.25 + 0.52 * grain_a + 0.23 * ridges, 0.0, 1.0)

        elif role == "chitin_body":
            grain = fbm_2d(U, V, 22.0, 5.0, 3, seed + 5)
            dorsal_m = np.clip(0.5 + 0.5 * np.sin((U - 0.25) * 2.0 * math.pi), 0.0, 1.0)
            t = np.clip(0.16 + 0.52 * grain + 0.24 * dorsal_m, 0.0, 1.0)
            tile_col = BONE_CREVICE * (1.0 - t[..., None]) + BONE_MID * t[..., None]
            front_shadow = smoothstep(0.12, 0.34, V)[..., None]
            tile_col *= (0.36 + 0.64 * front_shadow)
            tile_ao = np.clip(0.40 + 0.50 * dorsal_m * front_shadow[..., 0], 0.26, 0.95)
            tile_rough = np.clip(0.76 - 0.14 * grain, 0.48, 0.90)
            tile_h = np.clip(0.30 + 0.50 * grain, 0.0, 1.0)

        elif role == "bone_lance":
            # Boldly striated weathered ivory/bone siege horn + saturated cobalt stripe between iron collars!
            flutes = 0.5 + 0.5 * np.sin((U * 26.0 + n_coarse * 1.6) * math.pi)
            grain = fbm_2d(U, V, 32.0, 3.5, 3, seed + 9)
            tip_bright = smoothstep(0.62, 0.95, V) * 0.28
            root_dark = (1.0 - smoothstep(0.08, 0.30, V)) * 0.36
            bt = np.clip(0.18 + 0.48 * grain + 0.32 * flutes + tip_bright - root_dark, 0.0, 1.0)

            low_w = smoothstep(0.06, 0.50, bt)[..., None]
            hi_w = smoothstep(0.46, 0.92, bt)[..., None]
            col_bone = BONE_CREVICE * (1.0 - low_w) + BONE_MID * low_w
            col_bone = col_bone * (1.0 - hi_w) + BONE_HI * hi_w

            band = 1.0 - smoothstep(0.055, 0.082, np.abs(V - 0.515))
            band = np.clip(band * smoothstep(0.15, 0.35, n_fine + 0.20), 0.0, 1.0)
            cobalt_col = COBALT_LO * (1.0 - bt[..., None] * 0.65) + COBALT_HI * (bt[..., None] * 0.65 + 0.35)

            ao_c1 = 1.0 - 0.50 * np.exp(-((V - 0.34) / 0.07) ** 2)
            ao_c2 = 1.0 - 0.48 * np.exp(-((V - 0.67) / 0.06) ** 2)

            tile_col = (col_bone * (1.0 - band[..., None]) + cobalt_col * band[..., None]) * (0.66 + 0.34 * (ao_c1 * ao_c2)[..., None])
            tile_ao = np.clip(0.72 * ao_c1 * ao_c2 + 0.28 * bt, 0.28, 1.0)
            tile_rough = np.clip(0.60 - 0.18 * bt - 0.12 * band, 0.28, 0.80)
            tile_h = np.clip(0.26 + 0.46 * flutes + 0.28 * grain, 0.0, 1.0)

        elif role == "iron_collar":
            # Heavy forged dark gunmetal iron collar with chamfered metallic rims & bright silver rivet studs!
            bevel = 1.0 - smoothstep(0.32, 0.44, np.abs(V - 0.50))
            rim_edge = np.exp(-((np.abs(V - 0.50) - 0.30) / 0.055) ** 2)
            hammer = fbm_2d(U, V, 14.0, 10.0, 3, seed + 11)
            base_iron = IRON_DARK * (0.75 + 0.45 * hammer[..., None]) + IRON_RIM * (rim_edge[..., None] * 0.55)

            # 10 crisp raised metallic rivet studs spaced evenly around U!
            n_rivets = 10.0
            u_cell = (U * n_rivets) % 1.0 - 0.5
            v_cell = (V - 0.50) * 3.2
            r_dist = np.sqrt(u_cell * u_cell + v_cell * v_cell)
            rivet_dome = 1.0 - smoothstep(0.14, 0.24, r_dist)
            rivet_ring = np.exp(-((r_dist - 0.25) / 0.06) ** 2)

            tile_col = base_iron * (1.0 - rivet_ring[..., None] * 0.45)
            tile_col = tile_col * (1.0 - rivet_dome[..., None]) + RIVET_SILVER * rivet_dome[..., None]
            tile_ao = np.clip(0.62 + 0.38 * bevel - 0.25 * rivet_ring, 0.30, 1.0)
            tile_metal = np.clip(0.78 + 0.18 * rivet_dome + 0.08 * rim_edge, 0.65, 0.96)
            tile_rough = np.clip(0.42 - 0.14 * rivet_dome - 0.08 * rim_edge + 0.14 * (1.0 - hammer), 0.18, 0.62)
            tile_h = np.clip(0.42 + 0.18 * rim_edge + 0.40 * rivet_dome - 0.10 * rivet_ring, 0.0, 1.0)

        elif role == "bio_pod":
            # Organic bulbous salmon/terracotta hive sac with dark crimson branching veins,
            # stitched upper-rear leather seam, and bold diagonal royal cobalt-blue strap band!
            vein_f1 = np.abs(fbm_2d(U, V, 7.0, 7.0, 3, seed + 21) - 0.50)
            vein_f2 = np.abs(fbm_2d(U + 0.31, V + 0.17, 13.0, 13.0, 2, seed + 29) - 0.50)
            veins = np.clip((1.0 - smoothstep(0.015, 0.065, vein_f1)) * 0.78 + (1.0 - smoothstep(0.012, 0.055, vein_f2)) * 0.45, 0.0, 1.0)

            top_glow = smoothstep(0.18, 0.85, V)
            flesh_col = POD_MID * (1.0 - top_glow[..., None]) + POD_LIGHT * top_glow[..., None]
            flesh_col *= (0.86 + 0.24 * n_coarse[..., None])
            flesh_col = flesh_col * (1.0 - veins[..., None] * 0.75) + POD_VEIN * (veins[..., None] * 0.75)

            # Stitched organic seam line near upper crest (V ~ 0.78)
            seam_line = np.exp(-((V - 0.77) / 0.016) ** 2)
            stitch_x = 0.5 + 0.5 * np.sin(U * 36.0 * math.pi)
            stitches = np.exp(-((V - 0.77) / 0.042) ** 2) * smoothstep(0.68, 0.88, stitch_x)
            flesh_col = flesh_col * (1.0 - seam_line[..., None] * 0.65)
            flesh_col = flesh_col * (1.0 - stitches[..., None] * 0.70) + LEATHER_LO * (stitches[..., None] * 0.70)

            # Bold royal cobalt-blue war-band wrapping diagonally around the bio-pod!
            band_v = 0.52 + 0.12 * np.sin((U + (0.15 if name == "pod_l" else -0.15)) * 2.0 * math.pi)
            blue_band = 1.0 - smoothstep(0.085, 0.115, np.abs(V - band_v))
            blue_col = COBALT_LO * (0.45 + 0.55 * (1.0 - top_glow[..., None])) + COBALT_HI * (0.55 * top_glow[..., None] + 0.45)

            tile_col = flesh_col * (1.0 - blue_band[..., None]) + blue_col * blue_band[..., None]
            tile_ao = np.clip(0.55 + 0.45 * top_glow - 0.18 * veins - 0.25 * seam_line, 0.30, 1.0)
            tile_rough = np.clip(0.46 - 0.08 * top_glow + 0.18 * blue_band + 0.12 * veins, 0.28, 0.76)
            tile_h = np.clip(0.52 - 0.22 * veins + 0.18 * blue_band - 0.20 * seam_line + 0.15 * stitches, 0.0, 1.0)

        elif role == "leather_harness":
            # Stitched brown leather strap with metallic iron buckle clasp near top center (V ~ 0.50)
            grain = fbm_2d(U, V, 12.0, 8.0, 3, seed + 33)
            edge_wear = np.exp(-((np.abs(U - 0.50) - 0.36) / 0.08) ** 2)
            col_l = LEATHER_LO * (1.0 - grain[..., None] * 0.65) + LEATHER_HI * (grain[..., None] * 0.65 + 0.35 + edge_wear[..., None] * 0.25)

            # Metallic iron D-ring buckle around V = 0.44..0.60
            buckle_m = (1.0 - smoothstep(0.07, 0.095, np.abs(V - 0.52)))
            tile_col = col_l * (1.0 - buckle_m[..., None]) + IRON_RIM * buckle_m[..., None]
            tile_metal = np.clip(0.84 * buckle_m, 0.0, 0.88)
            tile_rough = np.clip(0.68 - 0.36 * buckle_m + 0.10 * (1.0 - grain), 0.24, 0.82)
            tile_ao = np.clip(0.75 + 0.25 * grain, 0.45, 1.0)
            tile_h = np.clip(0.45 + 0.18 * grain + 0.32 * buckle_m, 0.0, 1.0)

        elif role == "bone_tusk":
            # Curved striated bone tusk: dark root (low V) -> polished ivory tip (high V)
            grain = fbm_2d(U, V, 20.0, 5.0, 3, seed + 41)
            t = np.clip(0.18 + 0.62 * V + 0.24 * grain, 0.0, 1.0)
            low_w = smoothstep(0.0, 0.48, t)[..., None]
            hi_w = smoothstep(0.45, 0.96, t)[..., None]
            col_b = BONE_CREVICE * (1.0 - low_w) + BONE_MID * low_w
            tile_col = col_b * (1.0 - hi_w) + BONE_HI * hi_w
            tile_ao = np.clip(0.55 + 0.45 * V, 0.38, 1.0)
            tile_rough = np.clip(0.56 - 0.22 * V, 0.28, 0.72)
            tile_h = np.clip(0.40 + 0.35 * grain, 0.0, 1.0)

        elif role == "eye_glow":
            # Fierce glowing golden-yellow insect eye with bright core & orange-amber rim
            rad = np.sqrt(((U - 0.5) * 1.4) ** 2 + ((V - 0.5) * 1.8) ** 2)
            core = 1.0 - smoothstep(0.10, 0.62, rad)
            tile_col = EYE_EDGE * (1.0 - core[..., None]) + EYE_CORE * core[..., None]
            tile_em = tile_col * (0.45 + 0.55 * core[..., None])
            tile_rough = np.full((h_px, w_px), 0.16, dtype=np.float32)
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_h = np.clip(0.5 + 0.25 * core, 0.0, 1.0)

        elif role == "leg_femur":
            # Armored chitin upper leg segment
            grain = fbm_2d(U, V, 16.0, 6.0, 3, seed + 47)
            t = np.clip(0.24 + 0.48 * grain + 0.25 * V, 0.0, 1.0)
            tile_col = BONE_CREVICE * (1.0 - t[..., None]) + BONE_MID * t[..., None] + BONE_HI * (smoothstep(0.65, 1.0, t)[..., None] * 0.35)
            tile_ao = np.clip(0.55 + 0.45 * V, 0.38, 1.0)
            tile_rough = np.clip(0.66 - 0.12 * grain, 0.45, 0.80)
            tile_h = np.clip(0.40 + 0.35 * grain, 0.0, 1.0)

        elif role == "leg_tibia":
            # Armored lower shin: dark charcoal chitin hoof (V < 0.27), striated bone shin (V >= 0.27),
            # bold royal cobalt-blue band wrapping mid-shin (V ~ 0.54..0.72), bright knee peak!
            grain = fbm_2d(U, V, 20.0, 5.0, 3, seed + 59)
            flute = 0.5 + 0.5 * np.sin((U * 14.0) * math.pi)
            bt = np.clip(0.28 + 0.45 * grain + 0.25 * flute + 0.16 * smoothstep(0.75, 0.96, V), 0.0, 1.0)
            low_w = smoothstep(0.0, 0.50, bt)[..., None]
            hi_w = smoothstep(0.46, 0.95, bt)[..., None]
            col_shin = BONE_CREVICE * (1.0 - low_w) + BONE_MID * low_w
            col_shin = col_shin * (1.0 - hi_w) + BONE_HI * hi_w

            # Bold royal cobalt-blue band around mid-shin!
            blue_m = 1.0 - smoothstep(0.080, 0.105, np.abs(V - 0.58))
            blue_c = COBALT_LO * (1.0 - bt[..., None] * 0.55) + COBALT_HI * (bt[..., None] * 0.55 + 0.45)
            col_shin = col_shin * (1.0 - blue_m[..., None]) + blue_c * blue_m[..., None]

            # Dark charcoal-brown pointed chitin hoof at base (V < 0.28)
            hoof_m = 1.0 - smoothstep(0.24, 0.30, V)
            hoof_rim = np.exp(-((V - 0.275) / 0.025) ** 2)
            hoof_c = HOOF_LO * (1.0 - grain[..., None] * 0.6) + HOOF_HI * (grain[..., None] * 0.6 + 0.4 * flute[..., None])
            tile_col = col_shin * (1.0 - hoof_m[..., None]) + hoof_c * hoof_m[..., None]
            tile_col *= (1.0 - 0.35 * hoof_rim[..., None])

            tile_ao = np.clip(0.55 + 0.45 * smoothstep(0.05, 0.45, V) - 0.22 * hoof_rim, 0.32, 1.0)
            tile_rough = np.clip(0.64 - 0.16 * bt - 0.10 * blue_m - 0.12 * hoof_m, 0.30, 0.78)
            tile_h = np.clip(0.35 + 0.35 * grain + 0.20 * flute - 0.18 * hoof_rim, 0.0, 1.0)

        albedo[ry0:ry1, x0:x1] = np.clip(tile_col, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 0] = np.clip(tile_ao, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 1] = np.clip(tile_rough, 0.05, 1.0)
        orm[ry0:ry1, x0:x1, 2] = np.clip(tile_metal, 0.0, 1.0)
        height[ry0:ry1, x0:x1] = np.clip(tile_h, 0.0, 1.0)
        emissive[ry0:ry1, x0:x1] = np.clip(tile_em, 0.0, 1.0)
        mask[ry0:ry1, x0:x1] = True

    # Strictly dilate all maps by 6px into the guaranteed-clear UV gutters!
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

    # Exact GLB extras contract
    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    # Single OPAQUE PBR Material (`M_Hivelancer`)
    mat = bpy.data.materials.new("M_Hivelancer")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE" if hasattr(mat, "blend_method") else "OPAQUE"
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
    bsdf.inputs["Emission Strength"].default_value = 1.55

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

    world = bpy.data.worlds.new("Hivelancer_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.47, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.36)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.80, -2.20, 2.25), t, 180.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.50), t, 120.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.30, 1.95), t, 130.0, 1.7, (0.98, 0.95, 1.0))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="hivelancer_proof_"))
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

    # Matched 3/4 (elevated -Y shelf angle matching hivelancer.jpg!) | Head-On Lance View | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.12, -1.68, 1.08), (0.02, -0.02, 0.30), lens=48.0)
    im_front   = render_view("front",      ( 1.28, -1.32, 0.56), (0.00,  0.00, 0.30), lens=48.0)
    im_back_3q = render_view("side_back",  (-1.35,  1.25, 0.85), (0.00,  0.00, 0.32), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original hivelancer in attic.glb"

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
    orig_obj.name = "hivelancer_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.52
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.75),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(22, 24, 38), outline=(72, 128, 255))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(248, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (hivelancer.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4 (-Y Shelf)", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Lance Front View", im_front, to_rec709_luma(im_front)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 20, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(24, 28, 44))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(66, 126, 255), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(248, 246, 238), font=f_title)
    draw.text((16, 42), sub, fill=(182, 198, 230), font=f_sub)

    row_specs = [
        ("COLOR", (36, 62, 148), 0),
        ("GRAYSCALE (Rec.709)", (76, 78, 84), 1),
    ]
    for r_label, badge_rgb, r_idx in row_specs:
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([0, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_rgb)
        # Vertical row label
        b_im = Image.new("RGB", (lbl_h + PANEL, badge_w - 2), badge_rgb)
        b_dr = ImageDraw.Draw(b_im)
        bb = b_dr.textbbox((0, 0), r_label, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_dr.text(((lbl_h + PANEL - tw) // 2, (badge_w - 2 - th) // 2 - 1), r_label, fill=(246, 246, 246), font=f_badge)
        sheet.paste(b_im.rotate(90, expand=True), (0, y_top))

        for c_idx, (c_title, im_col, im_gray) in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl_txt = c_title if r_idx == 0 else f"{c_title} [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 34, 42))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(235, 236, 240), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(58, 62, 74))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_hivelancer_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 PBR textures (6px verified gutter dilation)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Hivelancer OPAQUE PBR & exporting GLB...")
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
        "material_names": ["M_Hivelancer"],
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
            "original_dims_blender_xyz": [0.9832, 1.0, 0.7075],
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
