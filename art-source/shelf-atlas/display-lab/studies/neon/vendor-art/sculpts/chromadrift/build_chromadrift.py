#!/usr/bin/env python3
"""
Neon Sculpt Worker 1 — Chromadrift (chromadrift, Gallery Source #46, Skycity)
Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement sculpt for `chromadrift`:
  - Target budget: ~1,900–2,350 tris (within 1,800–3,200 target, upgrading from collectibles.glb's
    1,110-tri sideways vertex-colored lump to a razor-sharp symmetric synthwave cyber-shark/jet-head
    properly facing -Y Blender with bold glowing wrap-around 80s sunset visors, gleaming 3D interlocking
    icy-cyan zigzag teeth, massive swept-back prismatic dorsal & cheek wing-fins, rear thruster core,
    and full 4x1K PBR!)
  - 1 OPAQUE PBR material (`M_Chromadrift`), 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive)
  - Exact GLB contract:
      - Root node name: "chromadrift"
      - extras: {"model": "chromadrift", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
      - 1 scene, 1 node, 1 mesh, identity transform, alphaMode == "OPAQUE"
      - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes 100% of check-sculpt.mjs + all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale)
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

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chromadrift"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/chromadrift.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "chromadrift"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Chromadrift"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_TRIS = 1110
ORIG_DIMS_BLENDER = [1.0, 0.734692, 0.774973]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation
# ---------------------------------------------------------------------------
class AtlasRect:
    def __init__(self, name: str, role: str, u0: float, v0: float, u1: float, v1: float, meta=None):
        self.name = name
        self.role = role
        self.u0 = u0
        self.v0 = v0
        self.u1 = u1
        self.v1 = v1
        self.meta = meta or {}

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        u = min(1.0, max(0.0, u))
        v = min(1.0, max(0.0, v))
        return (self.u0 + u * (self.u1 - self.u0), self.v0 + v * (self.v1 - self.v0))


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0025, meta=None) -> list[AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    rects = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.002 and rv1 > rv0 + 0.002, f"Grid cell too small for {prefix}_{i}"
        m = dict(meta or {})
        m["index"] = i
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, m))
    return rects


# ---------------------------------------------------------------------------
# Watertight Analytical Faceted Synthwave MeshBuilder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.face_roles: list[str] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                rect.map_uv(ua[0], ua[1]),
                rect.map_uv(ub[0], ub[1]),
                rect.map_uv(uc[0], uc[1]),
            ))
            self.face_smooth.append(sm)
            self.face_roles.append(role)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_loft(self, name: str, role: str, rings_pts: list[list[Vector]], rect: AtlasRect,
                 cap_start: Vector | None = None, cap_end: Vector | None = None):
        M = len(rings_pts)
        N = len(rings_pts[0])
        assert M >= 2 and N >= 3
        c_start = cap_start if cap_start is not None else sum(rings_pts[0], Vector((0, 0, 0))) / N
        c_end = cap_end if cap_end is not None else sum(rings_pts[-1], Vector((0, 0, 0))) / N

        verts = [Vector(c_start), Vector(c_end)]
        ring_ids = []
        for r in rings_pts:
            assert len(r) == N
            row = []
            for p in r:
                row.append(len(verts))
                verts.append(Vector(p))
            ring_ids.append(row)

        tris, uvs = [], []
        for m in range(M - 1):
            va = 0.22 + 0.56 * (m / (M - 1))
            vb = 0.22 + 0.56 * ((m + 1) / (M - 1))
            ra, rb = ring_ids[m], ring_ids[m + 1]
            for s in range(N):
                sn = (s + 1) % N
                u0, u1 = 0.02 + 0.96 * (s / N), 0.02 + 0.96 * ((s + 1) / N)
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        for s in range(N):
            sn = (s + 1) % N
            u0, u1 = 0.02 + 0.96 * (s / N), 0.02 + 0.96 * ((s + 1) / N)
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.19), (u0, 0.19)))

        last_r = ring_ids[-1]
        for s in range(N):
            sn = (s + 1) % N
            u0, u1 = 0.02 + 0.96 * (s / N), 0.02 + 0.96 * ((s + 1) / N)
            tris.append((1, last_r[s], last_r[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.81), (u1, 0.81)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_frustum(self, name: str, role: str, p0, p1, r0: float, r1: float,
                    segs: int, rect: AtlasRect, bevel: float = 0.0, rot_phase: float = 0.0):
        a, b = Vector(p0), Vector(p1)
        axis = b - a
        L = axis.length
        assert L > 1e-6
        t_dir = axis / L
        ref = Vector((0.0, 0.0, 1.0)) if abs(t_dir.z) < 0.9 else Vector((0.0, 1.0, 0.0))
        u_dir = ref.cross(t_dir).normalized()
        v_dir = t_dir.cross(u_dir).normalized()

        if bevel > 0.0 and bevel * 2.4 < L:
            tb = bevel / L
            stations = [(0.0, max(1e-4, r0 - bevel * 0.7)), (tb, r0), (1.0 - tb, r1), (1.0, max(1e-4, r1 - bevel * 0.7))]
        else:
            stations = [(0.0, r0), (1.0, r1)]

        rings = []
        for ts, rs in stations:
            ctr = a + t_dir * (ts * L)
            rings.append([
                ctr + (u_dir * math.cos(rot_phase + 2.0 * math.pi * s / segs)
                       + v_dir * math.sin(rot_phase + 2.0 * math.pi * s / segs)) * rs
                for s in range(segs)
            ])
        self.add_loft(name, role, rings, rect, cap_start=a, cap_end=b)

    def add_tooth_prism(self, name: str, role: str, base_front: Vector, base_back: Vector,
                        inward_vec: Vector, tip_pos: Vector, rect: AtlasRect):
        """Sharp watertight 3D triangular-blade shark/sawtooth fang."""
        v0 = Vector(base_front)
        v1 = Vector(base_back)
        v2 = v1 + Vector(inward_vec)
        v3 = v0 + Vector(inward_vec)
        v4 = Vector(tip_pos)
        verts = [v0, v1, v2, v3, v4]
        tris = [
            (0, 1, 4),
            (1, 2, 4),
            (2, 3, 4),
            (3, 0, 4),
            (0, 3, 2),
            (0, 2, 1),
        ]
        uvs = [
            ((0.04, 0.54), (0.46, 0.54), (0.25, 0.96)),
            ((0.54, 0.54), (0.96, 0.54), (0.75, 0.96)),
            ((0.04, 0.04), (0.46, 0.04), (0.25, 0.46)),
            ((0.54, 0.04), (0.96, 0.04), (0.75, 0.46)),
            ((0.47, 0.47), (0.53, 0.47), (0.53, 0.53)),
            ((0.47, 0.47), (0.53, 0.53), (0.47, 0.53)),
        ]
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_faceted_visor_slab(self, name: str, role: str, quad_outer: list[Vector],
                               inward_offset: Vector, rect: AtlasRect, nx: int = 5, nz: int = 5,
                               bulge_amp: float = 0.012):
        """
        Watertight thick faceted visor panel with crisp front UV zone [0.04, 0.96] x [0.26, 0.96]
        for blazing razor-sharp 80s sunset stripes!
        quad_outer: [bot_front, bot_back, top_back, top_front]
        """
        p00, p10, p11, p01 = [Vector(p) for p in quad_outer]
        off = Vector(inward_offset)
        out_dir = -off.normalized()
        front_grid, back_grid, verts = [], [], []
        for iz in range(nz + 1):
            vz = iz / nz
            row_f, row_b = [], []
            for ix in range(nx + 1):
                ux = ix / nx
                p_bot = p00.lerp(p10, ux)
                p_top = p01.lerp(p11, ux)
                p = p_bot.lerp(p_top, vz)
                bulge = bulge_amp * math.sin(ux * math.pi) * math.sin(vz * math.pi)
                row_f.append(len(verts))
                verts.append(p + out_dir * bulge)
                row_b.append(len(verts))
                verts.append(p + off)
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris, uvs = [], []
        for iz in range(nz):
            va = 0.26 + 0.70 * (iz / nz)
            vb = 0.26 + 0.70 * ((iz + 1) / nz)
            for ix in range(nx):
                ua = 0.04 + 0.92 * (ix / nx)
                ub = 0.04 + 0.92 * ((ix + 1) / nx)
                a, b = front_grid[iz][ix], front_grid[iz][ix + 1]
                cc, d = front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, b, cc)); uvs.append(((ua, va), (ub, va), (ub, vb)))
                tris.append((a, cc, d)); uvs.append(((ua, va), (ub, vb), (ua, vb)))

        for iz in range(nz):
            va = 0.02 + 0.18 * (iz / nz)
            vb = 0.02 + 0.18 * ((iz + 1) / nz)
            for ix in range(nx):
                ua = 0.04 + 0.44 * (ix / nx)
                ub = 0.04 + 0.44 * ((ix + 1) / nx)
                a, b = back_grid[iz][ix], back_grid[iz][ix + 1]
                cc, d = back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, cc, b)); uvs.append(((ua, va), (ub, vb), (ub, va)))
                tris.append((a, d, cc)); uvs.append(((ua, va), (ua, vb), (ub, vb)))

        def add_rim(f_seq, b_seq, v0, v1, flip=False):
            M = len(f_seq) - 1
            for i in range(M):
                ua = 0.52 + 0.44 * (i / M)
                ub = 0.52 + 0.44 * ((i + 1) / M)
                f0, f1, b0, b1 = f_seq[i], f_seq[i + 1], b_seq[i], b_seq[i + 1]
                if not flip:
                    tris.append((f0, b0, b1)); uvs.append(((ua, v1), (ua, v0), (ub, v0)))
                    tris.append((f0, b1, f1)); uvs.append(((ua, v1), (ub, v0), (ub, v1)))
                else:
                    tris.append((f0, b1, b0)); uvs.append(((ua, v1), (ub, v0), (ua, v0)))
                    tris.append((f0, f1, b1)); uvs.append(((ua, v1), (ub, v1), (ub, v0)))

        add_rim(front_grid[0], back_grid[0], 0.02, 0.055, flip=False)
        add_rim(front_grid[nz], back_grid[nz], 0.065, 0.100, flip=True)
        add_rim([front_grid[i][0] for i in range(nz + 1)], [back_grid[i][0] for i in range(nz + 1)], 0.110, 0.145, flip=True)
        add_rim([front_grid[i][nx] for i in range(nz + 1)], [back_grid[i][nx] for i in range(nz + 1)], 0.155, 0.195, flip=False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Chromadrift Razor-Sharp Faceted Synthwave Cyber-Head Geometry (~2,050 tris!)
# ---------------------------------------------------------------------------
def build_chromadrift_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # UV ATLAS LAYOUT (Zero Overlaps)
    r_cranium    = reg(AtlasRect("upper_cranium", "prismatic",   0.010, 0.720, 0.480, 0.990))
    r_lower_jaw  = reg(AtlasRect("lower_jaw",     "prismatic",   0.500, 0.720, 0.990, 0.990))
    r_dorsal     = reg(AtlasRect("dorsal_fin",    "prismatic",   0.010, 0.470, 0.320, 0.700))
    r_cheek_l    = reg(AtlasRect("cheek_fin_l",   "prismatic",   0.340, 0.470, 0.655, 0.700))
    r_cheek_r    = reg(AtlasRect("cheek_fin_r",   "prismatic",   0.675, 0.470, 0.990, 0.700))

    r_visor_l    = reg(AtlasRect("visor_left",    "visor",       0.010, 0.230, 0.200, 0.450))
    r_visor_r    = reg(AtlasRect("visor_right",   "visor",       0.210, 0.230, 0.400, 0.450))
    r_visor_c    = reg(AtlasRect("visor_center",  "visor",       0.410, 0.345, 0.545, 0.450))
    r_vbezel_c   = reg(AtlasRect("vbezel_center", "obsidian",    0.410, 0.230, 0.545, 0.335))
    r_vbezel_l   = reg(AtlasRect("vbezel_left",   "obsidian",    0.555, 0.345, 0.680, 0.450))
    r_vbezel_r   = reg(AtlasRect("vbezel_right",  "obsidian",    0.555, 0.230, 0.680, 0.335))
    r_brow_crest = reg(AtlasRect("brow_ridge",    "prismatic",   0.690, 0.345, 0.825, 0.450))
    r_chin_barb  = reg(AtlasRect("chin_barb",     "prismatic",   0.690, 0.230, 0.825, 0.335))
    r_thrust_sh  = reg(AtlasRect("thruster_rim",  "obsidian",    0.835, 0.345, 0.990, 0.450))
    r_thrust_cor = reg(AtlasRect("thruster_core", "cyan_glow",   0.835, 0.230, 0.990, 0.335))

    r_mouth_cav  = reg(AtlasRect("mouth_core",    "obsidian",    0.010, 0.015, 0.145, 0.210))
    r_armor_l    = reg(AtlasRect("armor_rib_l",   "prismatic",   0.155, 0.115, 0.275, 0.210))
    r_armor_r    = reg(AtlasRect("armor_rib_r",   "prismatic",   0.155, 0.015, 0.275, 0.105))
    r_dorsal_sub = reg(AtlasRect("dorsal_spine",  "prismatic",   0.285, 0.115, 0.405, 0.210))
    r_keel_pad   = reg(AtlasRect("keel_pad",      "obsidian",    0.285, 0.015, 0.405, 0.105))
    tooth_rects  = build_grid_rects("tooth",      "tooth",       28, cols=7, rows=4,
                                    u0=0.415, v0=0.015, u1=0.990, v1=0.210, pad=0.002)
    atlas.extend(tooth_rects)

    # -----------------------------------------------------------------------
    # 1. RAZOR-SHARP FACETED UPPER CRANIUM & SNOUT (Facing -Y Blender!)
    # -----------------------------------------------------------------------
    def skull_ring(y: float, z_bot: float, z_mid: float, z_brow: float, z_top: float,
                   w_bot: float, w_mid: float, w_brow: float, w_top: float):
        return [
            Vector(( 0.000, y, z_top)),
            Vector((+w_top, y, z_top - 0.010)),
            Vector((+w_brow, y, z_brow)),
            Vector((+w_mid, y, z_mid)),
            Vector((+w_bot, y, z_bot + 0.008)),
            Vector(( 0.000, y, z_bot)),
            Vector((-w_bot, y, z_bot + 0.008)),
            Vector((-w_mid, y, z_mid)),
            Vector((-w_brow, y, z_brow)),
            Vector((-w_top, y, z_top - 0.010)),
        ]

    # Multi-station sleek origami-dragon upper head loft (8 stations = crisp sculptural planes!)
    cranium_rings = [
        skull_ring(-0.468, 0.145, 0.160, 0.175, 0.188, 0.016, 0.025, 0.018, 0.007),
        skull_ring(-0.390, 0.164, 0.198, 0.236, 0.264, 0.052, 0.072, 0.058, 0.022),
        skull_ring(-0.300, 0.188, 0.242, 0.304, 0.348, 0.092, 0.122, 0.104, 0.038),
        skull_ring(-0.190, 0.215, 0.285, 0.365, 0.422, 0.132, 0.168, 0.148, 0.054),
        skull_ring(-0.070, 0.242, 0.322, 0.415, 0.482, 0.158, 0.198, 0.178, 0.068),
        skull_ring(+0.060, 0.264, 0.348, 0.444, 0.512, 0.158, 0.200, 0.178, 0.068),
        skull_ring(+0.165, 0.275, 0.348, 0.432, 0.488, 0.138, 0.175, 0.154, 0.056),
        skull_ring(+0.245, 0.278, 0.335, 0.405, 0.452, 0.106, 0.138, 0.118, 0.042),
    ]
    mb.add_loft(
        "upper_cranium", "prismatic", cranium_rings, r_cranium,
        cap_start=Vector((0.0, -0.502, 0.156)),
        cap_end=Vector((0.0, +0.272, 0.365)),
    )

    # Sharp sculpted forehead / brow ridge overhanging the sunset visor!
    brow_rings = [
        skull_ring(-0.440, 0.172, 0.184, 0.198, 0.208, 0.012, 0.018, 0.014, 0.006),
        skull_ring(-0.310, 0.278, 0.308, 0.342, 0.364, 0.038, 0.052, 0.040, 0.014),
        skull_ring(-0.160, 0.378, 0.416, 0.458, 0.488, 0.064, 0.084, 0.066, 0.022),
        skull_ring(+0.020, 0.448, 0.488, 0.528, 0.562, 0.074, 0.094, 0.072, 0.024),
        skull_ring(+0.175, 0.425, 0.460, 0.495, 0.520, 0.056, 0.070, 0.054, 0.018),
    ]
    mb.add_loft(
        "brow_ridge", "prismatic", brow_rings, r_brow_crest,
        cap_start=Vector((0.0, -0.478, 0.180)),
        cap_end=Vector((0.0, +0.215, 0.468)),
    )

    # -----------------------------------------------------------------------
    # 2. SCULPTED LOWER JAW + CHIN PROW + REAR CHIN BARB (GROUNDED AT Z = 0.0!)
    # -----------------------------------------------------------------------
    def jaw_ring(y: float, z_bot: float, z_top: float, w_bot: float, w_top: float):
        zm = 0.5 * (z_bot + z_top)
        wm = max(w_bot, w_top) * 1.06
        return [
            Vector(( 0.000, y, z_top)),
            Vector((+w_top, y, z_top - 0.006)),
            Vector((+wm,    y, zm)),
            Vector((+w_bot, y, z_bot + 0.008)),
            Vector(( 0.000, y, z_bot)),
            Vector((-w_bot, y, z_bot + 0.008)),
            Vector((-wm,    y, zm)),
            Vector((-w_top, y, z_top - 0.006)),
        ]

    jaw_rings = [
        jaw_ring(-0.425, 0.018, 0.062, 0.020, 0.036),
        jaw_ring(-0.335, 0.000, 0.094, 0.058, 0.082),
        jaw_ring(-0.220, 0.006, 0.132, 0.094, 0.122),
        jaw_ring(-0.090, 0.028, 0.178, 0.118, 0.146),
        jaw_ring(+0.045, 0.075, 0.232, 0.122, 0.148),
        jaw_ring(+0.165, 0.148, 0.288, 0.102, 0.130),
        jaw_ring(+0.235, 0.205, 0.315, 0.074, 0.102),
    ]
    mb.add_loft(
        "lower_jaw", "prismatic", jaw_rings, r_lower_jaw,
        cap_start=Vector((0.0, -0.458, 0.030)),
        cap_end=Vector((0.0, +0.260, 0.260)),
    )

    keel_rings = [
        jaw_ring(-0.320, 0.000, 0.034, 0.048, 0.058),
        jaw_ring(-0.140, 0.000, 0.046, 0.064, 0.074),
        jaw_ring(+0.025, 0.000, 0.082, 0.048, 0.064),
    ]
    mb.add_loft(
        "keel_pad", "obsidian", keel_rings, r_keel_pad,
        cap_start=Vector((0.0, -0.352, 0.008)),
        cap_end=Vector((0.0, +0.060, 0.042)),
    )

    # Sharp violet-blue rear chin barb curving down & back under rear jaw!
    barb_rings = [
        jaw_ring(+0.045, 0.110, 0.228, 0.052, 0.066),
        jaw_ring(+0.140, 0.082, 0.182, 0.038, 0.050),
        jaw_ring(+0.220, 0.046, 0.112, 0.020, 0.028),
    ]
    mb.add_loft(
        "chin_barb", "prismatic", barb_rings, r_chin_barb,
        cap_start=Vector((0.0, +0.015, 0.175)),
        cap_end=Vector((0.0, +0.282, 0.012)),
    )

    # -----------------------------------------------------------------------
    # 3. RECESSED DARK-INDIGO MOUTH + 28 BOLD INTERLOCKING 3D ICY-CYAN ZIGZAG TEETH!
    #    Positioned FLUSH right along the outer jaw edge so EVERY zigzag tooth gleams
    #    unmistakably from Matched 3/4, Front (-Y), and 2.0m BOPIS Cart!
    # -----------------------------------------------------------------------
    mouth_rings = [
        jaw_ring(-0.425, 0.065, 0.148, 0.020, 0.026),
        jaw_ring(-0.275, 0.098, 0.196, 0.072, 0.086),
        jaw_ring(-0.095, 0.152, 0.246, 0.112, 0.128),
        jaw_ring(+0.085, 0.205, 0.288, 0.116, 0.132),
    ]
    mb.add_loft(
        "mouth_core", "obsidian", mouth_rings, r_mouth_cav,
        cap_start=Vector((0.0, -0.448, 0.106)),
        cap_end=Vector((0.0, +0.125, 0.248)),
    )

    # 7 upper + 7 lower interlocking razor-sharp zigzag teeth on EACH side (14 L + 14 R = 28 teeth!)
    tooth_idx = 0
    for side_sgn in (-1.0, +1.0):
        def up_gum(t):
            y = -0.442 + t * 0.495
            z = 0.148 + t * 0.108
            # Flush right along the outer cranium lip so teeth shine boldly outside dark mouth cavity!
            x = side_sgn * (0.028 + (t ** 0.80) * 0.136)
            return Vector((x, y, z))

        def lo_gum(t):
            y = -0.432 + t * 0.485
            z = 0.062 + t * 0.152
            x = side_sgn * (0.032 + (t ** 0.80) * 0.124)
            return Vector((x, y, z))

        # 7 upper downward-pointing razor sawteeth
        for k in range(7):
            t0 = 0.02 + k * 0.136
            t1 = t0 + 0.124
            tm = 0.5 * (t0 + t1)
            p_f, p_b, p_m = up_gum(t0), up_gum(t1), up_gum(tm)
            # Tip reaches boldly down into the lower jaw zigzag gap!
            lo_m = lo_gum(tm)
            gap_h = max(0.042, p_m.z - lo_m.z)
            tip = Vector((p_m.x - side_sgn * 0.005, p_m.y + 0.004, p_m.z - gap_h * 0.90))
            inward = Vector((-side_sgn * 0.038, 0.0, +0.012))
            mb.add_tooth_prism(
                f"tooth_up_{'L' if side_sgn < 0 else 'R'}_{k}", "tooth",
                base_front=p_f + Vector((0, 0, 0.016)),
                base_back=p_b + Vector((0, 0, 0.016)),
                inward_vec=inward, tip_pos=tip, rect=tooth_rects[tooth_idx],
            )
            tooth_idx += 1

        # 7 lower upward-pointing interlocking razor sawteeth (offset by half-tooth for crisp ZIGZAG!)
        for k in range(7):
            t0 = 0.088 + k * 0.132
            t1 = min(0.99, t0 + 0.120)
            tm = 0.5 * (t0 + t1)
            p_f, p_b, p_m = lo_gum(t0), lo_gum(t1), lo_gum(tm)
            up_m = up_gum(tm)
            gap_h = max(0.040, up_m.z - p_m.z)
            tip = Vector((p_m.x - side_sgn * 0.005, p_m.y - 0.004, p_m.z + gap_h * 0.88))
            inward = Vector((-side_sgn * 0.038, 0.0, -0.012))
            mb.add_tooth_prism(
                f"tooth_lo_{'L' if side_sgn < 0 else 'R'}_{k}", "tooth",
                base_front=p_f + Vector((0, 0, -0.016)),
                base_back=p_b + Vector((0, 0, -0.016)),
                inward_vec=inward, tip_pos=tip, rect=tooth_rects[tooth_idx],
            )
            tooth_idx += 1

    assert tooth_idx == 28

    # -----------------------------------------------------------------------
    # 4. BOLD PROUD WRAP-AROUND GLOWING 80s SUNSET VISORS (L + CENTER + R!)
    #    Positioned 100% PROUD outside the cranium slope (ZERO hull clipping!) so the
    #    blazing sunset-striped visor shines unmistakably from 3/4, Front (-Y) & 2.0m Cart!
    # -----------------------------------------------------------------------
    for sgn, r_vis, r_bez, r_arm, tag in [
        (-1.0, r_visor_l, r_vbezel_l, r_armor_l, "L"),
        (+1.0, r_visor_r, r_vbezel_r, r_armor_r, "R"),
    ]:
        # Proud angular cheek/brow dark-indigo bezel cleanly outside upper_cranium!
        # [bot_front, bot_back, top_back, top_front]
        bez_quad = [
            Vector((sgn * 0.095, -0.375, 0.215)),  # bot_front (proud outside snout!)
            Vector((sgn * 0.232, -0.045, 0.295)),  # bot_back (proud outside cheekbone!)
            Vector((sgn * 0.214, +0.055, 0.435)),  # top_back (swept fierce temple tip!)
            Vector((sgn * 0.088, -0.330, 0.308)),  # top_front (proud outside brow!)
        ]
        in_dir = Vector((-sgn * 0.075, +0.036, -0.015))
        mb.add_faceted_visor_slab(
            f"vbezel_{tag}", "obsidian", bez_quad,
            inward_offset=in_dir, rect=r_bez, nx=5, nz=4, bulge_amp=0.014,
        )
        # Blazing sunset-striped optical visor pane sitting cleanly proud inside dark bezel!
        ctr = sum(bez_quad, Vector((0, 0, 0))) / 4.0
        out_n = -in_dir.normalized()
        vis_quad = [
            ctr.lerp(p, 0.78) + out_n * 0.018
            for p in bez_quad
        ]
        mb.add_faceted_visor_slab(
            f"visor_{tag}", "visor", vis_quad,
            inward_offset=in_dir * 0.65, rect=r_vis, nx=6, nz=5, bulge_amp=0.014,
        )

        # Sleek angular cyber-armor cheek chine plate flowing into the cheek wing-fin!
        arm_rings = [
            [
                Vector((sgn * 0.140, -0.170, 0.242)),
                Vector((sgn * 0.198, -0.170, 0.264)),
                Vector((sgn * 0.178, -0.170, 0.306)),
                Vector((sgn * 0.125, -0.170, 0.282)),
            ],
            [
                Vector((sgn * 0.175, +0.035, 0.288)),
                Vector((sgn * 0.242, +0.035, 0.318)),
                Vector((sgn * 0.216, +0.035, 0.370)),
                Vector((sgn * 0.155, +0.035, 0.338)),
            ],
            [
                Vector((sgn * 0.145, +0.215, 0.322)),
                Vector((sgn * 0.200, +0.215, 0.346)),
                Vector((sgn * 0.180, +0.215, 0.388)),
                Vector((sgn * 0.130, +0.215, 0.362)),
            ],
        ]
        mb.add_loft(
            f"armor_rib_{tag}", "prismatic", arm_rings, r_arm,
            cap_start=Vector((sgn * 0.152, -0.230, 0.260)),
            cap_end=Vector((sgn * 0.168, +0.250, 0.354)),
        )

    # Front wrap-around sunset visor nose-bridge band sitting cleanly proud over front nose slope!
    c_bez_quad = [
        Vector((-0.098, -0.382, 0.215)),  # bot_left
        Vector((+0.098, -0.382, 0.215)),  # bot_right
        Vector((+0.090, -0.334, 0.308)),  # top_right
        Vector((-0.090, -0.334, 0.308)),  # top_left
    ]
    c_in = Vector((0.0, +0.080, -0.025))
    mb.add_faceted_visor_slab(
        "vbezel_center", "obsidian", c_bez_quad,
        inward_offset=c_in, rect=r_vbezel_c, nx=5, nz=4, bulge_amp=0.026,
    )
    c_ctr = sum(c_bez_quad, Vector((0, 0, 0))) / 4.0
    c_out = -c_in.normalized()
    c_vis_quad = [c_ctr.lerp(p, 0.78) + c_out * 0.018 for p in c_bez_quad]
    mb.add_faceted_visor_slab(
        "visor_center", "visor", c_vis_quad,
        inward_offset=c_in * 0.65, rect=r_visor_c, nx=5, nz=5, bulge_amp=0.024,
    )

    # -----------------------------------------------------------------------
    # 5. MASSIVE BOLD SWEPT-BACK PRISMATIC JET BLADE FINS (ELECTRIC CYAN TIPS!)
    #    Matches chromadrift.jpg's iconic wide, aggressive origami jet-shark fin profile!
    # -----------------------------------------------------------------------
    def blade_ring(center: Vector, half_w: float, half_h: float, tilt_x: float = 0.0):
        R = Euler((0.0, tilt_x, 0.0), "XYZ").to_matrix()
        local = [
            Vector(( 0.0,           0.0, +half_h)),
            Vector((+half_w,        0.0, +half_h * 0.32)),
            Vector((+half_w * 0.85, 0.0, -half_h * 0.36)),
            Vector(( 0.0,           0.0, -half_h)),
            Vector((-half_w * 0.85, 0.0, -half_h * 0.36)),
            Vector((-half_w,        0.0, +half_h * 0.32)),
        ]
        return [center + (R @ p) for p in local]

    # Tall bold central swept-back dorsal crest blade (wide dramatic profile like chromadrift.jpg!)
    dorsal_rings = [
        blade_ring(Vector((0.0, -0.065, 0.455)), 0.078, 0.112),
        blade_ring(Vector((0.0, +0.055, 0.568)), 0.068, 0.125),
        blade_ring(Vector((0.0, +0.185, 0.648)), 0.054, 0.112),
        blade_ring(Vector((0.0, +0.305, 0.708)), 0.036, 0.082),
        blade_ring(Vector((0.0, +0.395, 0.748)), 0.018, 0.044),
    ]
    mb.add_loft(
        "dorsal_fin", "prismatic", dorsal_rings, r_dorsal,
        cap_start=Vector((0.0, -0.185, 0.388)),
        cap_end=Vector((0.0, +0.478, 0.785)),
    )

    # Secondary crisp inner dorsal spine fairing bridging rear brow -> dorsal blade!
    spine_rings = [
        blade_ring(Vector((0.0, +0.040, 0.450)), 0.088, 0.065),
        blade_ring(Vector((0.0, +0.165, 0.495)), 0.072, 0.062),
        blade_ring(Vector((0.0, +0.265, 0.525)), 0.046, 0.044),
    ]
    mb.add_loft(
        "dorsal_spine", "prismatic", spine_rings, r_dorsal_sub,
        cap_start=Vector((0.0, -0.050, 0.420)),
        cap_end=Vector((0.0, +0.335, 0.548)),
    )

    # Twin BOLD wide swept-back cheek wing-fins (massive aerodynamic jet blades!)
    for sgn, r_fin, tag in [(-1.0, r_cheek_l, "L"), (+1.0, r_cheek_r, "R")]:
        fin_rings = [
            blade_ring(Vector((sgn * 0.145, +0.045, 0.338)), 0.082, 0.118, tilt_x=sgn * math.radians(22.0)),
            blade_ring(Vector((sgn * 0.210, +0.165, 0.388)), 0.072, 0.116, tilt_x=sgn * math.radians(26.0)),
            blade_ring(Vector((sgn * 0.270, +0.285, 0.438)), 0.054, 0.096, tilt_x=sgn * math.radians(30.0)),
            blade_ring(Vector((sgn * 0.320, +0.395, 0.482)), 0.032, 0.064, tilt_x=sgn * math.radians(32.0)),
            blade_ring(Vector((sgn * 0.355, +0.460, 0.512)), 0.016, 0.034, tilt_x=sgn * math.radians(34.0)),
        ]
        mb.add_loft(
            f"cheek_fin_{tag}", "prismatic", fin_rings, r_fin,
            cap_start=Vector((sgn * 0.092, -0.065, 0.295)),
            cap_end=Vector((sgn * 0.385, +0.515, 0.542)),
        )

    # -----------------------------------------------------------------------
    # 6. REAR CYBER-THRUSTER EXHAUST SHROUD & GLOWING CYAN CORE
    # -----------------------------------------------------------------------
    mb.add_frustum(
        "thruster_rim", "obsidian",
        p0=(0.0, +0.175, 0.345), p1=(0.0, +0.282, 0.355),
        r0=0.112, r1=0.092, segs=10, rect=r_thrust_sh, bevel=0.014, rot_phase=math.pi / 10.0,
    )
    mb.add_frustum(
        "thruster_core", "cyan_glow",
        p0=(0.0, +0.230, 0.350), p1=(0.0, +0.295, 0.358),
        r0=0.072, r1=0.058, segs=10, rect=r_thrust_cor, bevel=0.008, rot_phase=math.pi / 10.0,
    )

    # -----------------------------------------------------------------------
    # Normalize strictly: X_center = 0, Y_center = 0, Z_min = 0.0, max_extent = 1.0
    # -----------------------------------------------------------------------
    arr = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    bmin = arr.min(axis=0)
    bmax = arr.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - zmin) / max_ext))
        for v in mb.verts
    ]

    me = bpy.data.meshes.new(MODEL_ID)
    me.from_pydata(norm_verts, [], mb.faces)
    uv_layer = me.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(me.polygons):
        poly.use_smooth = mb.face_smooth[poly_idx]
        uvs_tri = mb.face_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uvs_tri[k]
    me.update()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, norm_verts, mb.faces, mb.face_uvs, mb.face_roles, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Seamless 3D World-Space Prismatic Synthwave + Sunset Visor 4x1K PBR Painter
# (CLEAN razor-sharp facets — NO wireframe edge lines!)
# ---------------------------------------------------------------------------
def _rect_to_px(rect: AtlasRect, pad_px: int = 4):
    W = H = TEX_SIZE
    x0 = max(0, int(math.floor(rect.u0 * W)) - pad_px)
    x1 = min(W, int(math.ceil(rect.u1 * W)) + pad_px)
    y0 = max(0, int(math.floor((1.0 - rect.v1) * H)) - pad_px)
    y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)) + pad_px)
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
    U, V = np.meshgrid(xs, ys)
    lu = np.clip((U - rect.u0) / max(1e-6, rect.u1 - rect.u0), 0.0, 1.0)
    lv = np.clip((V - rect.v0) / max(1e-6, rect.v1 - rect.v0), 0.0, 1.0)
    return x0, y0, x1, y1, lu, lv


def _dilate_uv_maps(mask: np.ndarray, arrays: list[np.ndarray], iters: int = 8):
    cur_mask = mask.copy()
    for _ in range(iters):
        padded_m = np.pad(cur_mask, 1, mode="constant", constant_values=False)
        nbr_up = padded_m[:-2, 1:-1]
        nbr_dn = padded_m[2:, 1:-1]
        nbr_lt = padded_m[1:-1, :-2]
        nbr_rt = padded_m[1:-1, 2:]
        grow = (~cur_mask) & (nbr_up | nbr_dn | nbr_lt | nbr_rt)
        if not np.any(grow):
            break
        cnt = nbr_up.astype(np.float32) + nbr_dn.astype(np.float32) + nbr_lt.astype(np.float32) + nbr_rt.astype(np.float32)
        safe_cnt = np.maximum(cnt, 1.0)
        for arr in arrays:
            if arr.ndim == 3:
                p = np.pad(arr, ((1, 1), (1, 1), (0, 0)), mode="edge")
                acc = (
                    p[:-2, 1:-1] * nbr_up[:, :, None] + p[2:, 1:-1] * nbr_dn[:, :, None]
                    + p[1:-1, :-2] * nbr_lt[:, :, None] + p[1:-1, 2:] * nbr_rt[:, :, None]
                )
                arr[grow] = acc[grow] / safe_cnt[grow, None]
            else:
                p = np.pad(arr, 1, mode="edge")
                acc = p[:-2, 1:-1] * nbr_up + p[2:, 1:-1] * nbr_dn + p[1:-1, :-2] * nbr_lt + p[1:-1, 2:] * nbr_rt
                arr[grow] = acc[grow] / safe_cnt[grow]
        cur_mask |= grow


def _prismatic_ramp(t: np.ndarray) -> np.ndarray:
    """
    Exact chromadrift.jpg synthwave prismatic color ramp:
      0.00: Blazing Hot Magenta (#FF0692)
      0.34: Vivid Neon Violet   (#A218FF)
      0.64: Electric Cobalt     (#1C58FF)
      1.00: Laser Electric Cyan (#0AF6FF)
    """
    t = np.clip(t, 0.0, 1.0)
    stops = [0.00, 0.34, 0.64, 1.00]
    cols = [
        np.array([1.00, 0.02, 0.58], dtype=np.float32),
        np.array([0.64, 0.09, 1.00], dtype=np.float32),
        np.array([0.10, 0.36, 1.00], dtype=np.float32),
        np.array([0.04, 0.96, 1.00], dtype=np.float32),
    ]
    out = np.zeros((*t.shape, 3), dtype=np.float32)
    for i in range(len(stops) - 1):
        s0, s1 = stops[i], stops[i + 1]
        c0, c1 = cols[i], cols[i + 1]
        mask = (t >= s0) & (t <= s1 + (1e-5 if i == len(stops) - 2 else 0.0))
        u = np.clip((t - s0) / max(1e-6, s1 - s0), 0.0, 1.0)
        u = u * u * (3.0 - 2.0 * u)
        seg = c0[None, None, :] * (1.0 - u[:, :, None]) + c1[None, None, :] * u[:, :, None]
        out = np.where(mask[:, :, None], seg, out)
    return out


def paint_pbr_textures(norm_verts, all_tris, all_uvs, all_roles, atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    V = np.array([[v.x, v.y, v.z] for v in norm_verts], dtype=np.float32)
    F = np.array(all_tris, dtype=np.int64)
    e1 = V[F[:, 1]] - V[F[:, 0]]
    e2 = V[F[:, 2]] - V[F[:, 0]]
    fn = np.cross(e1, e2)
    fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-8)

    pos_buf = np.zeros((H, W, 3), dtype=np.float32)
    nrm_buf = np.zeros((H, W, 3), dtype=np.float32)
    pris_mask = np.zeros((H, W), dtype=bool)

    for fi, (a, b, c) in enumerate(F):
        if all_roles[fi] != "prismatic":
            continue
        (u0, v0), (u1, v1), (u2, v2) = all_uvs[fi]
        x0, y0 = u0 * W, (1.0 - v0) * H
        x1, y1 = u1 * W, (1.0 - v1) * H
        x2, y2 = u2 * W, (1.0 - v2) * H

        ix0 = max(0, int(math.floor(min(x0, x1, x2))))
        ix1 = min(W - 1, int(math.ceil(max(x0, x1, x2))))
        iy0 = max(0, int(math.floor(min(y0, y1, y2))))
        iy1 = min(H - 1, int(math.ceil(max(y0, y1, y2))))
        if ix1 < ix0 or iy1 < iy0:
            continue

        xs = np.arange(ix0, ix1 + 1, dtype=np.float32) + 0.5
        ys = np.arange(iy0, iy1 + 1, dtype=np.float32) + 0.5
        XX, YY = np.meshgrid(xs, ys)
        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-9:
            continue
        w0 = ((y1 - y2) * (XX - x2) + (x2 - x1) * (YY - y2)) / denom
        w1 = ((y2 - y0) * (XX - x2) + (x0 - x2) * (YY - y2)) / denom
        w2 = 1.0 - w0 - w1
        inside = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
        if not np.any(inside):
            continue

        sub_pos = w0[inside, None] * V[a] + w1[inside, None] * V[b] + w2[inside, None] * V[c]
        ys_i, xs_i = np.nonzero(inside)
        gy, gx = iy0 + ys_i, ix0 + xs_i
        pos_buf[gy, gx] = sub_pos
        nrm_buf[gy, gx] = fn[fi]
        pris_mask[gy, gx] = True

    alb = np.full((H, W, 3), 0.14, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.26
    orm[:, :, 2] = 0.55
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    # Clean, silky, seamless 3D prismatic gradient (ZERO wireframe lines!)
    px, py, pz = pos_buf[:, :, 0], pos_buf[:, :, 1], pos_buf[:, :, 2]
    nx, ny, nz = nrm_buf[:, :, 0], nrm_buf[:, :, 1], nrm_buf[:, :, 2]

    t_grad = np.clip((py + 0.44) * 0.80 + (pz - 0.14) * 0.34 + np.abs(px) * 0.24, 0.0, 1.0)
    p_col = _prismatic_ramp(t_grad)

    # Smooth sculptural facet lighting contrast (bright upward bevel planes vs deep indigo underside!)
    up_shine = np.clip(nz * 0.72 - ny * 0.35 + 0.10, 0.0, 1.0) ** 1.45
    under_sh = np.clip(-nz * 0.88, 0.0, 1.0)
    p_col = p_col * (0.76 + 0.30 * up_shine[:, :, None]) * (1.0 - 0.36 * under_sh[:, :, None])
    # Subtle soft highlight tint on highest upward planes (matches chromadrift.jpg top ridge sheen!)
    p_col = np.clip(p_col + (up_shine ** 2.6)[:, :, None] * np.array([0.24, 0.22, 0.28], dtype=np.float32), 0.0, 1.0)

    # Satin pearlescent synthwave alloy (metallic ~0.48–0.62 so colors stay vivid & luminous, never dark!)
    p_ao = np.clip(0.96 - 0.28 * under_sh, 0.64, 1.0)
    p_rgh = np.clip(0.24 - 0.07 * up_shine, 0.14, 0.28)
    p_met = np.clip(0.46 + 0.18 * t_grad, 0.42, 0.66)
    p_emi = np.clip(p_col * (0.16 + 0.28 * (t_grad ** 1.5))[:, :, None], 0.0, 0.54)

    alb[pris_mask] = p_col[pris_mask]
    orm[pris_mask, 0] = p_ao[pris_mask]
    orm[pris_mask, 1] = p_rgh[pris_mask]
    orm[pris_mask, 2] = p_met[pris_mask]
    emi[pris_mask] = p_emi[pris_mask]

    _dilate_uv_maps(pris_mask, [alb, orm, nrm, emi], iters=8)

    # Paint dedicated accent roles (Blazing Sunset Visors, Deep Obsidian Bezels, Icy Teeth, Glowing Thruster!)
    for rect in atlas:
        if rect.role == "prismatic":
            continue
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=4)

        if rect.role == "visor":
            # ICONIC 80s OUTRUN SUNSET HORIZONTAL STRIPED VISOR (matches chromadrift.jpg!)
            tv = np.clip((lv - 0.26) / 0.70, 0.0, 1.0)
            tu = np.clip((lu - 0.04) / 0.92, 0.0, 1.0)

            c_mag = np.array([1.00, 0.06, 0.44], dtype=np.float32)
            c_org = np.array([1.00, 0.44, 0.02], dtype=np.float32)
            c_yel = np.array([1.00, 0.94, 0.06], dtype=np.float32)

            vcol = np.zeros((*tv.shape, 3), dtype=np.float32)
            vcol = np.where((tv < 0.22)[:, :, None], c_mag, vcol)
            vcol = np.where(((tv >= 0.22) & (tv < 0.42))[:, :, None], c_org, vcol)
            vcol = np.where(((tv >= 0.42) & (tv < 0.68))[:, :, None], c_yel, vcol)
            vcol = np.where(((tv >= 0.68) & (tv < 0.85))[:, :, None], c_org, vcol)
            vcol = np.where((tv >= 0.85)[:, :, None], c_mag, vcol)

            slash = np.exp(-(((tu * 0.85 - tv * 0.55 - 0.05) / 0.08) ** 2)) * 0.35
            vcol = np.clip(vcol + slash[:, :, None] * np.array([1.0, 0.98, 0.90], dtype=np.float32), 0.0, 1.0)

            alb[y0:y1, x0:x1] = vcol
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(vcol * 0.86, 0.0, 0.98)

        elif rect.role == "obsidian":
            c_obs = np.array([0.07, 0.02, 0.16], dtype=np.float32)
            c_hi  = np.array([0.14, 0.05, 0.28], dtype=np.float32)
            t_o = 0.5 + 0.5 * np.sin(lu * 10.0 + lv * 8.0)
            col = c_obs[None, None, :] * (1.0 - 0.30 * t_o[:, :, None]) + c_hi[None, None, :] * (0.30 * t_o[:, :, None])
            if rect.name == "mouth_core":
                col *= 0.38
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.74
            orm[y0:y1, x0:x1, 1] = 0.32 if rect.name != "mouth_core" else 0.82
            orm[y0:y1, x0:x1, 2] = 0.48 if rect.name != "mouth_core" else 0.04
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "tooth":
            # Blazing icy-cyan/white razor zigzag teeth (matches chromadrift.jpg!)
            c_tip = np.array([0.92, 0.99, 1.00], dtype=np.float32)
            c_gum = np.array([0.56, 0.92, 0.98], dtype=np.float32)
            t_t = np.clip((lv - 0.04) / 0.92, 0.0, 1.0)
            col = c_gum[None, None, :] * (1.0 - t_t[:, :, None]) + c_tip[None, None, :] * t_t[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.98
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.06
            emi[y0:y1, x0:x1] = col * 0.42

        elif rect.role == "cyan_glow":
            c_core = np.array([0.10, 0.98, 1.00], dtype=np.float32)
            c_hot  = np.array([0.85, 1.00, 1.00], dtype=np.float32)
            ring_p = np.exp(-(((lv - 0.50) / 0.25) ** 2))
            col = c_core[None, None, :] * (1.0 - 0.55 * ring_p[:, :, None]) + c_hot[None, None, :] * (0.55 * ring_p[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.18
            emi[y0:y1, x0:x1] = np.clip(col * 0.88, 0.0, 0.98)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Chromadrift)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 20)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 20)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.60
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.95

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Chromadrift_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.68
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
    add_area_light("Key_FR",   ( 1.85, -1.95, 2.05), t, 195.0, 1.4, (1.00, 0.96, 1.00))
    add_area_light("Fill_FL",  (-1.85, -1.85, 1.40), t, 125.0, 1.6, (0.88, 0.96, 1.00))
    add_area_light("Rim_BL",   (-1.45,  2.15, 1.85), t, 155.0, 1.5, (0.82, 0.96, 1.00))
    add_area_light("Rim_BR",   ( 1.90,  1.65, 1.35), t, 120.0, 1.5, (1.00, 0.86, 0.96))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="chromadrift_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.38))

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

    # Matched 3/4 (right-front 3/4 so snout points down-left, matching chromadrift.jpg 1:1!)
    im_3q = render_view("matched_3q", (1.52, -0.95, 0.56), (0.0, 0.02, 0.38), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.42), (0.0, 0.0, 0.38), lens=48.0)
    # Side / Back 3/4 Profile (showing glowing cyan thruster core & swept-back fins!)
    im_back_3q = render_view("side_back", (-1.35, 1.32, 0.58), (0.0, 0.0, 0.38), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "chromadrift":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    ov = np.array([orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices])
    obmin, obmax = ov.min(axis=0), ov.max(axis=0)
    odims = obmax - obmin
    oscl = float(odims.max())
    ocx, ocy, ozmin = 0.5 * (obmin[0] + obmax[0]), 0.5 * (obmin[1] + obmax[1]), float(obmin[2])
    for v in orig_obj.data.vertices:
        p = orig_obj.matrix_world @ v.co
        v.co = Vector(((p.x - ocx) / oscl, (p.y - ocy) / oscl, (p.z - ozmin) / oscl))
    orig_obj.matrix_world = Matrix.Identity(4)
    orig_obj.data.update()
    orig_obj.name = "chromadrift_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.52
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: collectibles ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: collectibles (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (chromadrift.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Chromadrift (chromadrift, Gallery #46, Skycity) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(240, 236, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 234, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 80, 114), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Chromadrift (chromadrift) mesh...")
    obj, norm_verts, all_tris, all_uvs, all_roles, atlas, shells_info = build_chromadrift_mesh()
    total_tris = len(all_tris)
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Baking seamless 3D prismatic gradient + sunset visor 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(
        norm_verts, all_tris, all_uvs, all_roles, atlas
    )
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 chromadrift.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print("      check-sculpt.mjs exit:", cs_proc.returncode)
    for ln in cs_proc.stdout.splitlines():
        print("       ", ln)

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    print("[5/6] Writing metrics.json...")
    dims_new = preflight_json["dims_blender"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Chromadrift",
        "gallery_source": 46,
        "collection": "Skycity",
        "source_scenery": "scenery/collectibles.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": dims_new,
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_collectibles_glb": {
            "original_packed_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "original_dims_blender_xyz_sideways": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz_facing_neg_y": dims_new,
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
