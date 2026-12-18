#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Kilnmouth (`kilnmouth`)
Gallery Source #211 · Home: `forge` (`scenery/station.glb`, max_m: 0.449, glass_nodes: 0)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~1,528 tris vs 1,578 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 19 watertight manifold outward-wound shells -> 1 connected contact assembly:
  - Faceted barrel-bodied kiln torso (`body`) wrapped in weathered baked-clay stone &
    branching arterial crimson-to-ember veins feeding up the dorsal spine
  - Chunky protruding octagonal masonry furnace collar (`maw_collar`, closed annular ring)
    framing a deeply recessed blazing yellow-orange firebox hearth (`furnace_core`)
  - 5 vertical forged-iron furnace grate bars (`bar_0..4`) anchored top & bottom inside collar
  - 5 stepped tapered polygonal dorsal chimney stacks (`chimney_0..4`) with real 3D recessed
    incandescent glowing molten craters at their tops
  - 4 stout blocky angular bent legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with flat soles
    planted strictly on Z = 0.000
  - Rear beveled iron ash-door hatch & stone frame (`rear_hatch_frame`, `rear_hatch_door`)
- Verified 6px UV gutter dilation (>=18px inter-island spacing, 0 UV overlaps)
- Matches `scenery/station.glb`'s canonical -Y facing (+Z glTF) & normalized footprint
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kilnmouth"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kilnmouth.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "kilnmouth"
DISPLAY_NAME = "Kilnmouth"
GALLERY_NUM = 211
CATEGORY = "Forge"
ORIGINAL_RAW_TRIS = 1578
ORIGINAL_DIMS_BLENDER = [0.8267, 1.0000, 0.9309]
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
# UV Atlas Layout & Strict 6px Gutter Verification (19 Non-Overlapping Tiles)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    layout = {
        # Row 1 (v: 0.620..0.988): hero barrel body + front octagonal furnace collar
        "body":        (0.012, 0.620, 0.610, 0.988),
        "maw_collar":  (0.628, 0.620, 0.988, 0.988),
        # Row 2 (v: 0.350..0.602): recessed blazing hearth core + 4 chunky bent legs
        "furnace_core": (0.012, 0.350, 0.240, 0.602),
    }

    leg_names = ["leg_fl", "leg_fr", "leg_bl", "leg_br"]
    u_leg0, u_end, gap = 0.258, 0.988, 0.018
    w_leg = (u_end - u_leg0 - (len(leg_names) - 1) * gap) / len(leg_names)
    for i, nm in enumerate(leg_names):
        u0 = u_leg0 + i * (w_leg + gap)
        layout[nm] = (round(u0, 5), 0.350, round(u0 + w_leg, 5), 0.602)

    # Row 3 (v: 0.145..0.332): 5 stepped hollow-top dorsal chimney stacks
    chim_names = [f"chimney_{i}" for i in range(5)]
    u_start = 0.012
    w_ch = (u_end - u_start - (len(chim_names) - 1) * gap) / len(chim_names)
    for i, nm in enumerate(chim_names):
        u0 = u_start + i * (w_ch + gap)
        layout[nm] = (round(u0, 5), 0.145, round(u0 + w_ch, 5), 0.332)

    # Row 4 (v: 0.012..0.127): 5 forged-iron grate bars + rear hatch frame & door
    row4_names = [f"bar_{i}" for i in range(5)] + ["rear_hatch_frame", "rear_hatch_door"]
    w_r4 = (u_end - u_start - (len(row4_names) - 1) * gap) / len(row4_names)
    for i, nm in enumerate(row4_names):
        u0 = u_start + i * (w_r4 + gap)
        layout[nm] = (round(u0, 5), 0.012, round(u0 + w_r4, 5), 0.127)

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

    def add_closed_annulus(
        self,
        name: str,
        role: str,
        profile_ry: list,
        center_xz: tuple,
        n_sides: int = 8,
        angle_offset: float = math.pi / 8.0,
        flat_all: bool = True,
    ):
        """
        Watertight closed polygonal annular collar (toroidal topology, facing -Y).
        profile_ry: list of (radius_xz, y_coord) ordered CCW around cross-section.
        """
        cx, cz = center_xz
        nv = len(profile_ry)
        pts = []
        grid = []
        for i in range(n_sides):
            ang = angle_offset + 2.0 * math.pi * (i / n_sides)
            dx = math.sin(ang)
            dz = math.cos(ang)
            row = []
            for r_xz, y_val in profile_ry:
                row.append(len(pts))
                pts.append(Vector((cx + dx * r_xz, y_val, cz + dz * r_xz)))
            grid.append(row)

        tris, uvs, smooth = [], [], []
        sm = not flat_all
        for i in range(n_sides):
            inext = (i + 1) % n_sides
            u0 = i / n_sides
            u1 = (i + 1) / n_sides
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


# ---------------------------------------------------------------------------
# Sculpt Kilnmouth Geometry (Canonical -Y facing, stout barrel forge beast!)
# ---------------------------------------------------------------------------
def build_kilnmouth_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. FACETED KILN BARREL TORSO (`body`) — 12-sided faceted barrel along Y (-0.33 .. +0.47)
    # Rings along Y: (y, cz, rx, rz_top, rz_bot)
    body_stations = [
        (-0.335, 0.425, 0.235, 0.215, 0.205),  # 0: front neck behind octagonal furnace collar
        (-0.265, 0.440, 0.295, 0.255, 0.232),  # 1: front shoulders (supports chimney_0 + front legs)
        (-0.160, 0.455, 0.332, 0.278, 0.255),  # 2: upper chest barrel bulge
        (-0.040, 0.462, 0.348, 0.285, 0.268),  # 3: widest mid-belly barrel
        ( 0.085, 0.460, 0.346, 0.282, 0.266),  # 4: mid-back arch peak
        ( 0.205, 0.450, 0.332, 0.268, 0.252),  # 5: rear haunch flank
        ( 0.315, 0.436, 0.296, 0.242, 0.228),  # 6: rear taper
        ( 0.405, 0.426, 0.240, 0.200, 0.190),  # 7: rear bevel
        ( 0.468, 0.422, 0.175, 0.155, 0.148),  # 8: rear end cap meeting ash hatch
    ]
    n_seg_body = 12
    body_rings = []
    for ri, (y_val, cz, rx, rz_t, rz_b) in enumerate(body_stations):
        t_y = ri / (len(body_stations) - 1)
        ring = []
        for s in range(n_seg_body):
            # ang = 0 is TOP dorsal spine (+Z), pi/2 is +X, pi is -Z belly, 3pi/2 is -X!
            ang = 2.0 * math.pi * (s / n_seg_body)
            sa, ca = math.sin(ang), math.cos(ang)
            rz = rz_t if ca >= 0.0 else rz_b
            # Slight blocky superellipse squaring on upper/side shoulders (matches kiln masonry!)
            x_raw = math.copysign(abs(sa) ** 0.88, sa) * rx
            z_raw = math.copysign(abs(ca) ** 0.88, ca) * rz
            # Subtle organic stone-rib undulation along flanks
            w_mid = math.sin(t_y * math.pi)
            rib = 1.0 + 0.018 * w_mid * math.cos(t_y * 4.0 * math.pi)
            ring.append(Vector((x_raw * rib, y_val, cz + z_raw * rib)))
        body_rings.append(ring)

    mb.add_lofted_tube(
        "body", "kiln_body",
        body_rings,
        c_bot_override=Vector((0.0, -0.355, 0.425)),
        c_top_override=Vector((0.0,  0.482, 0.422)),
        flat_caps=True, flat_all=True, cap_uv_band=0.05,
    )

    # 2. FRONT PROTRUDING OCTAGONAL FURNACE COLLAR (`maw_collar`) — 8 crisp facets facing -Y!
    # Center matches front barrel center (0, z=0.420); frontmost lip reaches y = -0.500!
    collar_cz = 0.420
    collar_profile = [
        # (radius_xz, y_coord) — closed 8-vertex chamfered thick octagonal sleeve!
        (0.248, -0.265),  # 0: outer rear embedded cleanly inside front shoulders
        (0.264, -0.360),  # 1: outer chunky stone shoulder collar bulge
        (0.258, -0.472),  # 2: outer front rim edge
        (0.236, -0.500),  # 3: outer front chamfer bevel (y = -0.500 frontmost!)
        (0.184, -0.500),  # 4: inner front lip rim
        (0.170, -0.476),  # 5: inner chamfer stepping into furnace throat
        (0.168, -0.370),  # 6: deep inner throat wall behind iron grate bars
        (0.174, -0.265),  # 7: inner rear wall meeting blazing furnace core
    ]
    mb.add_closed_annulus(
        "maw_collar", "stone_collar",
        collar_profile,
        center_xz=(0.0, collar_cz),
        n_sides=8,
        angle_offset=math.pi / 8.0,  # Flat top, bottom, left, right + 45° diagonal bevels!
        flat_all=True,
    )

    # 3. RECESSED BLAZING FURNACE HEARTH CORE (`furnace_core`) — Glowing fire behind grate bars!
    # Spans inside maw_collar from y = -0.295 forward to domed hearth face at y = -0.402 (clearly visible in 3/4!)
    core_stations = [
        (-0.295, 0.184),  # 0: back rim firmly embedded inside maw_collar inner wall
        (-0.345, 0.182),  # 1: mid hearth perimeter
        (-0.382, 0.154),  # 2: glowing fire dome shoulder
        (-0.400, 0.092),  # 3: inner fire front crest
    ]
    n_seg_core = 10
    core_rings = []
    for y_val, rad in core_stations:
        ring = []
        for s in range(n_seg_core):
            ang = 2.0 * math.pi * (s / n_seg_core)  # 0 = top (+Z), pi = bottom (-Z)
            ring.append(Vector((rad * math.sin(ang), y_val, collar_cz + rad * math.cos(ang))))
        core_rings.append(ring)
    mb.add_lofted_tube(
        "furnace_core", "furnace_fire",
        core_rings,
        rings_v=[0.0, 0.25, 0.58, 0.85],
        c_bot_override=Vector((0.0, -0.288, collar_cz)),
        c_top_override=Vector((0.0, -0.406, collar_cz)),
        flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # 4. FIVE VERTICAL FORGED-IRON FURNACE GRATE BARS (`bar_0..4`)
    # Bold wrought-iron vertical bars across the circular/octagonal opening, anchored top & bottom in collar!
    bar_specs = [
        # (idx, x_pos, half_h) — extend well into upper & lower collar inner walls for solid contact!
        (0, -0.114, 0.160),
        (1, -0.057, 0.190),
        (2,  0.000, 0.196),
        (3,  0.057, 0.190),
        (4,  0.114, 0.160),
    ]
    bar_y = -0.454
    bar_rx, bar_ry = 0.0138, 0.0145
    for idx, bx, hh in bar_specs:
        z_levels = [collar_cz - hh, collar_cz, collar_cz + hh]
        b_rings = []
        for z_val in z_levels:
            ring = []
            for s in range(4):
                ang = math.pi / 4.0 + 2.0 * math.pi * (s / 4.0)
                ring.append(Vector((bx + bar_rx * math.cos(ang) * 1.414, bar_y + bar_ry * math.sin(ang) * 1.414, z_val)))
            b_rings.append(ring)
        mb.add_lofted_tube(
            f"bar_{idx}", "iron_bar",
            b_rings,
            c_bot_override=Vector((bx, bar_y, collar_cz - hh - 0.004)),
            c_top_override=Vector((bx, bar_y, collar_cz + hh + 0.004)),
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
        )

    # 5. FIVE STEPPED HOLLOW-TOP DORSAL CHIMNEY STACKS (`chimney_0..4`)
    # Bold wide kiln smokestacks along X=0 dorsal ridge, forming the signature arched silhouette (tallest center = 0.931!)
    # Each chimney has a GENUINE 3D RECESSED GLOWING CRATER TOP clearly visible in 3/4 view!
    chimney_specs = [
        # (idx, y_base, z_base, height, r_base, r_top, tilt_y_deg)
        (0, -0.242, 0.620, 0.195, 0.114, 0.075, -6.5),  # Frontmost stack (broad flared shoulder!)
        (1, -0.098, 0.665, 0.228, 0.116, 0.077, -2.5),  # 2nd stack
        (2,  0.050, 0.678, 0.253, 0.120, 0.080,  0.0),  # Center hero tallest peak (Z_top = 0.931!)
        (3,  0.195, 0.658, 0.222, 0.114, 0.075,  3.5),  # 4th stack
        (4,  0.325, 0.612, 0.178, 0.102, 0.066,  7.5),  # Rearmost stack (tucked on rear slope!)
    ]
    n_seg_chim = 8
    for idx, cy_b, cz_b, ch_h, rb, rt, tilt_deg in chimney_specs:
        tilt_rad = math.radians(tilt_deg)
        axis_dir = Vector((0.0, math.sin(tilt_rad), math.cos(tilt_rad))).normalized()
        y_ortho = Vector((0.0, math.cos(tilt_rad), -math.sin(tilt_rad))).normalized()
        x_ortho = Vector((1.0, 0.0, 0.0))
        base_pt = Vector((0.0, cy_b, cz_b))

        # 6 profile rings: bottom (inside body) -> shoulder flare -> upper taper -> outer rim -> inner rim -> glowing crater floor!
        prof = [
            (-0.045,        rb * 1.08, rb * 1.12),  # 0: anchored deep inside body spine
            ( 0.26 * ch_h,  rb * 0.96, rb * 1.00),  # 1: flared masonry root emerging from back
            ( 0.90 * ch_h,  rt * 1.05, rt * 1.07),  # 2: upper tapered shaft
            ( 1.00 * ch_h,  rt * 1.00, rt * 1.02),  # 3: outer top lip
            ( 1.00 * ch_h,  rt * 0.74, rt * 0.76),  # 4: inner top lip (crisp dark charred stone rim!)
            ( 0.80 * ch_h,  rt * 0.58, rt * 0.60),  # 5: recessed glowing molten crater floor!
        ]
        ch_rings = []
        for h_off, rx, ry in prof:
            ctr = base_pt + axis_dir * h_off
            ring = []
            for s in range(n_seg_chim):
                ang = math.pi / 8.0 + 2.0 * math.pi * (s / n_seg_chim)
                p = ctr + x_ortho * (rx * math.cos(ang)) + y_ortho * (ry * math.sin(ang))
                ring.append(p)
            ch_rings.append(ring)

        c_bot = base_pt + axis_dir * (-0.055)
        c_crater = base_pt + axis_dir * (0.79 * ch_h)
        mb.add_lofted_tube(
            f"chimney_{idx}", "chimney_stack",
            ch_rings,
            rings_v=[0.00, 0.26, 0.62, 0.72, 0.80, 0.94],
            c_bot_override=c_bot,
            c_top_override=c_crater,
            flat_caps=True, flat_all=True, cap_uv_band=0.05,
        )

    # 6. FOUR STOUT BLOCKY ANGULAR BENT QUADRUPED LEGS (FLAT SOLES STRICTLY ON Z = 0.000!)
    # Strictly increasing Z levels -> mathematically guaranteed ZERO self-intersections!
    leg_configs = [
        # (name, side_x, y_hip, y_knee, y_foot, x_knee, x_foot)
        ("leg_fl", -1.0, -0.205, -0.250, -0.325, -0.336, -0.322),
        ("leg_fr", +1.0, -0.205, -0.250, -0.325, +0.336, +0.322),
        ("leg_bl", -1.0,  0.225,  0.295,  0.348, -0.324, -0.308),
        ("leg_br", +1.0,  0.225,  0.295,  0.348, +0.324, +0.308),
    ]
    n_seg_leg = 8
    for lname, sx, yh, yk, yf, xk, xf in leg_configs:
        xh = sx * 0.172
        # Stockier chunky blocky legs matching kilnmouth.jpg!
        stations = [
            (xf,                      yf,                      0.000, 0.074, 0.088),  # 0: flat foot sole on Z=0.000!
            (xf * 0.96 + xk * 0.04,   yf * 0.94 + yk * 0.06,   0.074, 0.068, 0.078),  # 1: chunky foot top / ankle
            (xf * 0.42 + xk * 0.58,   yf * 0.45 + yk * 0.55,   0.152, 0.064, 0.070),  # 2: lower blocky shin
            (xk,                      yk,                      0.236, 0.078, 0.082),  # 3: sharp outward-jutting knee joint!
            (xk * 0.55 + xh * 0.45,   yk * 0.55 + yh * 0.45,   0.305, 0.084, 0.090),  # 4: heavy muscular stone shoulder
            (xh,                      yh,                      0.355, 0.082, 0.088),  # 5: hip anchored deep inside barrel!
        ]
        l_rings = []
        for cx, cy, z_val, rx, ry in stations:
            ring = []
            for s in range(n_seg_leg):
                ang = math.pi / 8.0 + 2.0 * math.pi * (s / n_seg_leg)
                ct, st = math.cos(ang), math.sin(ang)
                # Crisp chamfered-box leg cross section (matches chunky faceted legs in kilnmouth.jpg!)
                dx = math.copysign(abs(ct) ** 0.58, ct) * rx
                dy = math.copysign(abs(st) ** 0.58, st) * ry
                ring.append(Vector((cx + dx, cy + dy, z_val)))
            l_rings.append(ring)

        mb.add_lofted_tube(
            lname, "kiln_leg",
            l_rings,
            c_bot_override=Vector((xf, yf, 0.000)),  # Perfectly coplanar flat sole on Z = 0.000!
            c_top_override=Vector((xh, yh, 0.368)),
            flat_caps=True, flat_all=True, cap_uv_band=0.06,
        )

    # 7. REAR FIREBOX ASH-DOOR HATCH & BEVELED STONE FRAME (`rear_hatch_frame`, `rear_hatch_door`)
    # Faithful to original station.glb back_+Y view! Strictly increasing Y planes -> zero self-intersections!
    def build_y_bevel_slab(name, role, y_specs, cz_s=0.422, n_s=8):
        s_rings = []
        for y_v, hx, hz in y_specs:
            ring = []
            for s in range(n_s):
                ang = math.pi / 8.0 + 2.0 * math.pi * (s / n_s)
                sa, ca = math.sin(ang), math.cos(ang)
                dx = math.copysign(abs(sa) ** 0.30, sa) * hx
                dz = math.copysign(abs(ca) ** 0.30, ca) * hz
                ring.append(Vector((dx, y_v, cz_s + dz)))
            s_rings.append(ring)
        mb.add_lofted_tube(
            name, role,
            s_rings,
            c_bot_override=Vector((0.0, y_specs[0][0] - 0.005, cz_s)),
            c_top_override=Vector((0.0, y_specs[-1][0] + 0.003, cz_s)),
            flat_caps=True, flat_all=True, cap_uv_band=0.07,
        )

    build_y_bevel_slab(
        "rear_hatch_frame", "stone_collar",
        [(0.420, 0.138, 0.132), (0.466, 0.132, 0.126), (0.484, 0.118, 0.112)],
    )
    build_y_bevel_slab(
        "rear_hatch_door", "iron_hatch",
        [(0.462, 0.104, 0.098), (0.492, 0.100, 0.094), (0.500, 0.088, 0.082)],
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
# Procedural 4x1024x1024 Weathered Kiln-Clay, Crimson Vein & Furnace Fire PBR Baker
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


def height_to_normal(height: np.ndarray, strength: float = 3.0) -> np.ndarray:
    gx = np.gradient(height, axis=1) * strength
    gy = np.gradient(height, axis=0) * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def vein_network_field(U: np.ndarray, V: np.ndarray, fu: float, fv: float, seed: int, wrap_u: bool = False):
    """
    Rich branching organic dark-crimson/ember vein network faithfully inspired by kilnmouth.jpg:
    Thick sinuous arterial veins + dense fine branching web carved into weathered clay-stone!
    """
    wu = fbm_2d(U, V, fu * 0.5, fv * 0.5, 3, seed + 5, wrap_u=wrap_u) - 0.5
    wv = fbm_2d(U, V, fu * 0.5, fv * 0.5, 3, seed + 17, wrap_u=wrap_u) - 0.5
    U1 = (U + 0.11 * wu) % 1.0 if wrap_u else (U + 0.11 * wu)
    V1 = V + 0.11 * wv
    f1 = np.abs(fbm_2d(U1, V1, fu, fv, 3, seed, wrap_u=wrap_u) - 0.50)
    U2 = (U + 0.37 - 0.08 * wv) % 1.0 if wrap_u else (U + 0.37 - 0.08 * wv)
    V2 = V + 0.23 + 0.08 * wu
    f2 = np.abs(fbm_2d(U2, V2, fu * 1.65, fv * 1.65, 3, seed + 29, wrap_u=wrap_u) - 0.50)
    primary = 1.0 - smoothstep(0.012, 0.068, f1)
    tributary = 0.85 * (1.0 - smoothstep(0.010, 0.048, f2))
    vein = np.clip(np.maximum(primary, tributary), 0.0, 1.0)
    core = np.clip(np.maximum(1.0 - smoothstep(0.006, 0.026, f1), 0.65 * (1.0 - smoothstep(0.005, 0.020, f2))), 0.0, 1.0)
    return vein, core


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 weathered terracotta-clay, crimson arterial veins, forged iron & blazing furnace PBR maps
    faithfully calibrated to `kilnmouth.jpg`'s value range and gritty kiln-baked patina:
    - Gritty mottled baked-clay / ochre-sandstone plates with deep soot-charred crevices
    - Dense branching arterial crimson veins across barrel flanks & legs heating to ember-orange at chimney roots
    - Weathered dark stone octagonal front collar with charred lip & deep ember-red inner throat bounce
    - Rich ember-red -> fiery orange -> focused lower-center golden hearth fire behind 5 dark forged-iron bars
    - 5 soot-darkened dorsal chimneys with fiery vein roots & blazing incandescent recessed molten craters
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.16, 0.09, 0.06), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.84, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.50, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Palette calibrated directly to kilnmouth.jpg foreground luminance & chroma
    CLAY_LIGHT   = np.array([0.49, 0.335, 0.235], dtype=np.float32)  # Weathered sandstone/ochre ridge highlights
    CLAY_MID     = np.array([0.29, 0.162, 0.102], dtype=np.float32)  # Gritty baked-kiln terracotta midtone
    CLAY_CHAR    = np.array([0.10, 0.052, 0.036], dtype=np.float32)  # Deep kiln soot & charred shadows
    STONE_LIGHT  = np.array([0.39, 0.312, 0.258], dtype=np.float32)  # Weathered octagonal collar masonry
    STONE_DARK   = np.array([0.13, 0.096, 0.080], dtype=np.float32)  # Soot-charred stone recess
    VEIN_CRIMSON = np.array([0.34, 0.048, 0.032], dtype=np.float32)  # Deep arterial dried-blood crimson veins
    VEIN_BLOOD   = np.array([0.14, 0.018, 0.014], dtype=np.float32)  # Recessed dark vein trench
    EMBER_DARK   = np.array([0.28, 0.030, 0.008], dtype=np.float32)  # Deep shadowy firebox edge
    EMBER_RED    = np.array([0.82, 0.135, 0.012], dtype=np.float32)  # Rich forge-red ember
    FIRE_ORANGE  = np.array([1.00, 0.380, 0.018], dtype=np.float32)  # Vivid roaring furnace orange
    FIRE_YELLOW  = np.array([1.00, 0.780, 0.100], dtype=np.float32)  # Focused golden flame core
    IRON_DARK    = np.array([0.11, 0.092, 0.086], dtype=np.float32)  # Soot-blackened forged iron bars
    IRON_EDGE    = np.array([0.25, 0.208, 0.190], dtype=np.float32)  # Hammered iron specular highlight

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
        wrap = role in ("kiln_body", "stone_collar", "chimney_stack", "kiln_leg")
        mottle_n = fbm_2d(U, V, 6.0, 6.0, 3, seed + 3, wrap_u=wrap)
        grain_n = fbm_2d(U, V, 14.0, 14.0, 3, seed, wrap_u=wrap)
        fine_n = fbm_2d(U, V, 34.0, 34.0, 2, seed + 11, wrap_u=wrap)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.86, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "kiln_body":
            # U=0 & U=1 -> top dorsal spine (+Z); U=0.5 -> belly (-Z); V=0 -> front, V=1 -> back!
            top_mask = 0.5 + 0.5 * np.cos(2.0 * math.pi * U)  # 1 at top spine, 0 at belly
            spine_band = smoothstep(0.72, 0.98, top_mask) * smoothstep(0.10, 0.22, V) * (1.0 - smoothstep(0.78, 0.92, V))
            belly_shade = 1.0 - smoothstep(0.12, 0.55, top_mask)

            # Gritty weathered baked-clay & soot-stained sandstone barrel hide
            clay_t = np.clip(0.24 + 0.42 * mottle_n + 0.28 * grain_n + 0.16 * top_mask - 0.36 * belly_shade, 0.0, 1.0)
            base_c = CLAY_CHAR * (1.0 - clay_t[..., None]) + CLAY_MID * clay_t[..., None]
            # Weathered pale-tan stone patches between dark veins (matches kilnmouth.jpg flanks!)
            patch_m = smoothstep(0.48, 0.80, mottle_n * 0.65 + grain_n * 0.35) * (0.45 + 0.55 * top_mask) * (1.0 - belly_shade * 0.7)
            base_c = base_c * (1.0 - patch_m[..., None] * 0.78) + CLAY_LIGHT * (patch_m[..., None] * 0.78)
            base_c *= (0.86 + 0.26 * fine_n[..., None])

            # Dense bold branching dark-crimson arterial veins sweeping down flanks from dorsal chimneys!
            vein, vcore = vein_network_field(U, V, 8.0, 6.0, seed + 23, wrap_u=True)
            chim_vs = [0.20, 0.35, 0.50, 0.66, 0.80]
            chim_glow = np.zeros_like(U)
            for cv in chim_vs:
                dv = (V - cv) / 0.070
                du = np.minimum(U, 1.0 - U) / 0.105
                chim_glow = np.maximum(chim_glow, np.exp(-(dv * dv + du * du)))

            # Fiery glow strictly confined to narrow vein cores right along upper spine & chimney roots!
            ember_heat = np.clip(vcore * (spine_band * 0.95 + chim_glow * 0.90), 0.0, 1.0)
            vein_c = VEIN_CRIMSON * (1.0 - vcore[..., None] * 0.60) + VEIN_BLOOD * (vcore[..., None] * 0.60)
            hot_c = EMBER_RED * (1.0 - ember_heat[..., None]) + FIRE_ORANGE * ember_heat[..., None]
            vein_final = vein_c * (1.0 - ember_heat[..., None]) + hot_c * ember_heat[..., None]

            tile_col = base_c * (1.0 - vein[..., None] * 0.94) + vein_final * (vein[..., None] * 0.94)
            tile_em = (EMBER_RED * 0.35 + FIRE_ORANGE * 0.65) * (ember_heat * 0.78)[..., None]
            tile_ao = np.clip(0.52 + 0.32 * top_mask + 0.18 * grain_n - 0.34 * vein * (1.0 - ember_heat), 0.24, 1.0)
            tile_rough = np.clip(0.90 - 0.10 * fine_n - 0.26 * vein - 0.18 * ember_heat, 0.42, 0.96)
            tile_h = np.clip(0.58 + 0.20 * grain_n + 0.14 * fine_n - 0.38 * vein, 0.0, 1.0)

        elif role == "stone_collar":
            # Octagonal front furnace stone collar (or rear hatch stone frame):
            # V in [0.0..0.52]: gritty dark weathered kiln-stone outer facets & charred front rim (ZERO glow on front rim!)
            # V in [0.60..0.90]: deep inner recessed throat wall catching subtle warm ember-red fire bounce!
            is_collar = (name == "maw_collar")
            stone_t = np.clip(0.20 + 0.48 * mottle_n + 0.30 * grain_n, 0.0, 1.0)
            joint_u = 1.0 - smoothstep(0.014, 0.042, np.abs((U * 8.0) % 1.0 - 0.5))
            stone_c = STONE_DARK * (1.0 - stone_t[..., None]) + STONE_LIGHT * stone_t[..., None]
            stone_c = stone_c * (1.0 - 0.38 * joint_u[..., None]) * (0.85 + 0.28 * fine_n[..., None])

            if is_collar:
                # Subtle soot-charred outer bevel & dark inner lip
                lip_scorch = np.exp(-((V - 0.50) / 0.085) ** 2)
                inner_deep = smoothstep(0.60, 0.76, V) * (1.0 - smoothstep(0.88, 0.96, V))
                bot_bias = 0.5 - 0.5 * np.cos(2.0 * math.pi * U)  # 1 at bottom, 0 at top
                fire_bounce = inner_deep * (0.45 + 0.55 * bot_bias) * (0.75 + 0.25 * grain_n)
                glow_c = EMBER_DARK * (1.0 - fire_bounce[..., None]) + EMBER_RED * fire_bounce[..., None]

                tile_col = stone_c * (1.0 - lip_scorch[..., None] * 0.52)
                tile_col = tile_col * (1.0 - fire_bounce[..., None] * 0.72) + glow_c * (fire_bounce[..., None] * 0.72)
                tile_em = EMBER_RED * (fire_bounce * 0.32)[..., None]
                tile_ao = np.clip(0.56 + 0.32 * grain_n - 0.28 * lip_scorch, 0.28, 1.0)
                tile_rough = np.clip(0.90 - 0.10 * fine_n - 0.16 * fire_bounce, 0.54, 0.96)
            else:
                tile_col = stone_c * 0.76
                tile_ao = np.clip(0.52 + 0.36 * grain_n, 0.30, 1.0)
                tile_rough = np.clip(0.88 - 0.10 * fine_n, 0.60, 0.96)
            tile_h = np.clip(0.54 + 0.24 * grain_n + 0.16 * fine_n - 0.26 * joint_u, 0.0, 1.0)

        elif role == "furnace_fire":
            # Deep roaring furnace hearth fire behind the 5 dark forged-iron bars!
            # Matches kilnmouth.jpg: dark ember edges -> vivid forge-orange flames -> focused lower-center golden hotspot!
            r_center = 1.0 - V  # 0 at front center cap, 1 at outer rear rim
            bot_shift = 0.5 - 0.5 * np.cos(2.0 * math.pi * U)  # 1 at bottom (-Z), 0 at top (+Z)
            # Vertical flickering flame tongues
            flame_n = fbm_2d(U, V, 10.0, 5.0, 3, seed + 41, wrap_u=True)
            # Distance from lower-center hotspot
            hot_d = np.clip(r_center - 0.14 * bot_shift - 0.12 * (flame_n - 0.5), 0.0, 1.0)
            core_heat = 1.0 - smoothstep(0.02, 0.26, hot_d)
            mid_heat = 1.0 - smoothstep(0.10, 0.56, hot_d)
            edge_heat = 1.0 - smoothstep(0.40, 0.88, r_center - 0.10 * (flame_n - 0.5))

            col = EMBER_DARK * (1.0 - edge_heat[..., None]) + EMBER_RED * edge_heat[..., None]
            col = col * (1.0 - mid_heat[..., None]) + FIRE_ORANGE * mid_heat[..., None]
            col = col * (1.0 - core_heat[..., None]) + FIRE_YELLOW * core_heat[..., None]
            tile_col = col
            tile_em = col * (0.22 + 0.45 * edge_heat + 0.42 * mid_heat + 0.26 * core_heat)[..., None]
            tile_ao = np.ones((h_px, w_px), dtype=np.float32)
            tile_rough = np.full((h_px, w_px), 0.42, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.24 * flame_n, 0.0, 1.0)

        elif role == "iron_bar":
            # Dark soot-blackened forged-iron grate bars with crisp silhouette contrast against blazing hearth!
            mid_v = np.exp(-((V - 0.42) / 0.24) ** 2)
            iron_t = np.clip(0.24 + 0.48 * grain_n + 0.22 * fine_n, 0.0, 1.0)
            bar_c = IRON_DARK * (1.0 - iron_t[..., None]) + IRON_EDGE * iron_t[..., None]
            warm_tint = mid_v * 0.16 * (0.6 + 0.4 * grain_n)
            tile_col = bar_c * (1.0 - warm_tint[..., None]) + EMBER_RED * warm_tint[..., None]
            tile_em = EMBER_RED * (mid_v * 0.03)[..., None]
            tile_metal = np.full((h_px, w_px), 0.80, dtype=np.float32)
            tile_rough = np.clip(0.48 - 0.12 * fine_n, 0.28, 0.64)
            tile_ao = np.clip(0.64 + 0.30 * grain_n, 0.42, 1.0)
            tile_h = np.clip(0.52 + 0.24 * fine_n, 0.0, 1.0)

        elif role == "iron_hatch":
            # Soot-darkened cast-iron rear firebox ash door with recessed bevel border
            edge_u = np.minimum(U, 1.0 - U)
            edge_v = np.minimum(V, 1.0 - V)
            bevel = smoothstep(0.06, 0.14, np.minimum(edge_u, edge_v))
            iron_t = np.clip(0.22 + 0.50 * grain_n + 0.20 * fine_n, 0.0, 1.0)
            tile_col = (IRON_DARK * (1.0 - iron_t[..., None]) + IRON_EDGE * iron_t[..., None]) * (0.68 + 0.32 * bevel[..., None])
            tile_metal = np.full((h_px, w_px), 0.62, dtype=np.float32)
            tile_rough = np.clip(0.58 - 0.12 * fine_n, 0.38, 0.76)
            tile_ao = np.clip(0.52 + 0.40 * bevel, 0.32, 1.0)
            tile_h = np.clip(0.44 + 0.28 * bevel + 0.14 * fine_n, 0.0, 1.0)

        elif role == "chimney_stack":
            # Exact UV ring mapping with cap_uv_band=0.05 (v_body 0.056..0.944):
            # - V in [0.00..0.695]: dark weathered soot-stained kiln stone outer walls with fiery magma root streaks!
            # - V in [0.695..0.766]: crisp dark soot-charred stone rim lip
            # - V in [0.766..1.000]: RICH SATURATED FORGE-ORANGE TO GOLDEN MOLTEN CRATER!
            outer_m = 1.0 - smoothstep(0.675, 0.700, V)
            rim_m = smoothstep(0.675, 0.700, V) * (1.0 - smoothstep(0.755, 0.780, V))
            crater_m = smoothstep(0.765, 0.795, V)
            crater_core = smoothstep(0.845, 0.960, V)

            soot_grad = smoothstep(0.24, 0.70, V)
            st_t = np.clip(0.28 + 0.46 * mottle_n + 0.22 * grain_n - 0.36 * soot_grad, 0.0, 1.0)
            outer_c = CLAY_CHAR * (1.0 - st_t[..., None]) + CLAY_MID * st_t[..., None]
            outer_c = outer_c * (0.86 + 0.26 * fine_n[..., None])
            # Crisp dark soot-blackened stone lip framing the glowing opening!
            outer_c = outer_c * (1.0 - 0.72 * rim_m[..., None]) + (STONE_DARK * 0.65) * (0.72 * rim_m[..., None])

            # Fiery orange-red glowing magma streaks rising cleanly from the chimney roots (matching kilnmouth.jpg!)
            vein, vcore = vein_network_field(U, V, 5.0, 3.0, seed + 61, wrap_u=True)
            root_heat = (1.0 - smoothstep(0.14, 0.50, V)) * outer_m
            flute_fire = np.clip(vcore * root_heat * 1.35 + (1.0 - smoothstep(0.08, 0.24, V)) * 0.40 * outer_m, 0.0, 1.0)
            flute_c = EMBER_RED * (1.0 - flute_fire[..., None]) + FIRE_ORANGE * flute_fire[..., None]
            outer_final = outer_c * (1.0 - flute_fire[..., None] * 0.88) + flute_c * (flute_fire[..., None] * 0.88)

            # Deep saturated molten orange-gold inside the crater (zero blue-channel washout / zero pink shift!)
            CRATER_ORANGE = np.array([1.00, 0.30, 0.005], dtype=np.float32)
            CRATER_GOLD   = np.array([1.00, 0.68, 0.025], dtype=np.float32)
            crater_c = EMBER_RED * (1.0 - crater_m[..., None]) + CRATER_ORANGE * crater_m[..., None]
            crater_c = crater_c * (1.0 - crater_core[..., None]) + CRATER_GOLD * crater_core[..., None]

            tile_col = outer_final * (1.0 - crater_m[..., None]) + crater_c * crater_m[..., None]
            tile_em = (
                flute_c * (flute_fire * 0.62)[..., None]
                + crater_c * (crater_m * 0.55 + crater_core * 0.38)[..., None]
            )
            tile_ao = np.clip(0.50 + 0.34 * grain_n - 0.32 * rim_m + 0.45 * crater_m, 0.28, 1.0)
            # Matte roughness inside crater prevents white studio lights from washing orange fire into pink!
            tile_rough = np.clip(0.90 - 0.10 * fine_n - 0.16 * flute_fire, 0.62, 0.96)
            tile_h = np.clip(0.52 + 0.24 * grain_n + 0.14 * fine_n - 0.28 * flute_fire, 0.0, 1.0)

        elif role == "kiln_leg":
            # Chunky blocky clay-stone legs with bold branching dark-crimson veins & charred hooves at V=0!
            hoof_dark = 1.0 - smoothstep(0.08, 0.30, V)
            knee_hi = np.exp(-((V - 0.62) / 0.18) ** 2)
            clay_t = np.clip(0.24 + 0.42 * mottle_n + 0.26 * grain_n + 0.22 * knee_hi - 0.42 * hoof_dark, 0.0, 1.0)
            base_c = CLAY_CHAR * (1.0 - clay_t[..., None]) + CLAY_MID * clay_t[..., None]
            hi_m = smoothstep(0.50, 0.84, mottle_n * 0.6 + grain_n * 0.4) * (0.35 + 0.65 * knee_hi) * (1.0 - hoof_dark)
            base_c = base_c * (1.0 - hi_m[..., None] * 0.68) + CLAY_LIGHT * (hi_m[..., None] * 0.68)
            base_c *= (0.86 + 0.26 * fine_n[..., None])

            vein, vcore = vein_network_field(U, V, 5.0, 4.0, seed + 79, wrap_u=True)
            vein_m = vein * smoothstep(0.14, 0.36, V)
            vein_c = VEIN_CRIMSON * (1.0 - vcore[..., None] * 0.58) + VEIN_BLOOD * (vcore[..., None] * 0.58)

            tile_col = base_c * (1.0 - vein_m[..., None] * 0.92) + vein_c * (vein_m[..., None] * 0.92)
            tile_ao = np.clip(0.48 + 0.36 * V + 0.14 * grain_n - 0.28 * vein_m, 0.26, 1.0)
            tile_rough = np.clip(0.88 - 0.10 * fine_n - 0.22 * vein_m, 0.48, 0.96)
            tile_h = np.clip(0.54 + 0.24 * grain_n + 0.14 * fine_n - 0.32 * vein_m, 0.0, 1.0)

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
    normal_d = height_to_normal(height_d, strength=3.0)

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

    mat = bpy.data.materials.new("M_Kilnmouth")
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
    nrm_map.inputs["Strength"].default_value = 0.95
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

    world = bpy.data.worlds.new("Kilnmouth_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.46, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.44)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.90, -2.15, 2.25), t, 185.0, 1.6, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.50), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 135.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.40), t,  95.0, 1.6, (1.0, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="kilnmouth_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.44))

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

    # Matched 3/4 (matches kilnmouth.jpg high front-left 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-1.18, -1.26, 1.36), (0.00, -0.02, 0.44), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.50), (0.00,  0.00, 0.44), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.22,  1.35, 1.18), (0.00,  0.00, 0.44), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original kilnmouth in station.glb"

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
    orig_obj.name = "kilnmouth_orig"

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
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.85),               (2.9, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.16),               (2.9, 0.05, 1.45), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.96))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.96), vfov_deg=75.0)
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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(42, 20, 14), outline=(255, 128, 22))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (kilnmouth.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (24, 16, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(48, 22, 16))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(255, 118, 20), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    sign_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · {sign_str} vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(250, 244, 236), font=f_title)
    draw.text((16, 42), sub, fill=(244, 186, 134), font=f_sub)

    row_specs = [
        ("COLOR", (186, 62, 20), 0),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(40, 25, 22))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(240, 234, 230), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(82, 48, 38))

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
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_kilnmouth_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 kiln-clay, crimson-vein & furnace-fire PBR textures (6px verified gutter)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Kilnmouth OPAQUE PBR & exporting GLB...")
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
        "home": "forge",
        "source_pack": "scenery/station.glb",
        "max_m": 0.449,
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
        "material_names": ["M_Kilnmouth"],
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
