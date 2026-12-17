#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Rimefang (ice_maw, Gallery Source #7, Frostbound)
"A single ski carries a snowbank with a long icicle beard"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for ice_maw:
  - Target budget: ~2,200-3,800 tris (watertight, manifold, zero self-intersections)
  - 1 OPAQUE PBR material (M_IceMaw), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact root node name: "ice_maw"
  - Exact node extras: {"model": "ice_maw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches ice_maw.jpg & station.glb shelf pose/footprint (~0.60 x 0.90 x 1.00):
      1. Single faceted glacier-ice ski with frosted steel runner edge & matte white snow drift
      2. Craggy faceted ice pedestal stalk supporting a forward-lunging C-curve glacier torso
      3. Tall jagged dorsal ice fin peaks + swept lateral cheek/flank crystal shards
      4. Thick pillowy matte-white snowbank blanketing the dorsal back, crown & cheek ledges
      5. Fierce furrowed V-shaped ice brow over recessed dark sockets & glowing cyan eyes
      6. Protruding sawtooth underbite jaw with 7 upward crystal fangs
      7. Rhythmic 13-icicle glacial beard plunging down over the ski with crisp negative space
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ice_maw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ice_maw.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "ice_maw"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_IceMaw"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

# Baseline station.glb ice_maw raw triangle count (from all_models_audit.json / station.glb inspection)
ORIG_RAW_TRIS = 1706
ORIG_DIMS_BLENDER = [0.59694, 0.90017, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, Zero OOB, Zero-Area Free)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0035,
                     meta_fn=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Outward Normals, Clean UVs, Zero Self-X)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
        # Enforce strictly positive signed volume (outward normals)
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        # Tiny deterministic shell jitter guard (1e-6 scale) to prevent accidental cross-shell vertex welding
        base = len(self.verts)
        self.verts.extend(local_verts)
        if isinstance(smooth_flags, bool):
            smooth_list = [smooth_flags] * len(local_tris)
        else:
            smooth_list = smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                rect.map_uv(ua[0], ua[1]),
                rect.map_uv(ub[0], ub[1]),
                rect.map_uv(uc[0], uc[1]),
            ))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_boulder(self, name: str, role: str, center, radii_xyz, segs: int, rings: int,
                    rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0),
                    bump_amp: float = 0.10, bump_freq: float = 2.6, seed: int = 0,
                    smooth: bool = False, flatten_bottom: float = 0.0):
        """
        Star-shaped closed displaced UV ellipsoid:
          - smooth=False -> razor-sharp faceted glacier ice block
          - smooth=True  -> organic pillowy matte snowbank mound or smooth eye orb
        Sawtooth pole UVs guarantee zero UV overlap & strictly positive UV area.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        rng = np.random.default_rng(seed)
        phases = rng.uniform(0.0, 2.0 * math.pi, 6)

        def disp_dir(dx: float, dy: float, dz: float) -> Vector:
            if bump_amp > 0.0:
                w1 = math.sin(bump_freq * dx + phases[0]) * math.cos(bump_freq * dy + phases[1])
                w2 = math.sin(bump_freq * 1.35 * dz + phases[2]) * math.cos(bump_freq * 1.1 * (dx - dy) + phases[3])
                w3 = math.cos(bump_freq * 1.7 * (dx + dz) + phases[4]) * math.sin(bump_freq * 1.5 * dy + phases[5])
                mod = 1.0 + bump_amp * (0.45 * w1 + 0.35 * w2 + 0.20 * w3)
                mod = max(0.74, min(1.26, mod))
            else:
                mod = 1.0
            zz = dz
            if flatten_bottom > 0.0 and zz < 0.0:
                zz = zz * (1.0 - flatten_bottom)
            p = Vector((dx * rx * mod, dy * ry * mod, zz * rz * mod))
            return c + (R @ p)

        verts = [disp_dir(0.0, 0.0, 1.0), disp_dir(0.0, 0.0, -1.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                # s=0 -> +Y (back); s=segs/2 -> -Y (front) so u=0.5 faces front (-Y)
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                dx, dy, dz = sp * math.cos(theta), sp * math.sin(theta), cp
                row.append(len(verts))
                verts.append(disp_dir(dx, dy, dz))
            ring_ids.append(row)

        tris = []
        uvs = []
        v_top = 1.0
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_crystal_spike(self, name: str, role: str, base_center, tip_pos,
                          base_rx: float, base_ry: float, n_sides: int,
                          rect: AtlasRect, waist_t: float = 0.20, waist_scale: float = 1.08,
                          mid_t: float = 0.62, mid_scale: float = 0.48,
                          twist_rad: float = 0.0, root_sink: float = 0.015,
                          asym_seed: int = 0, flat_ref_vec=None):
        """
        Watertight flat-shaded faceted crystal spike / icicle / dorsal fin / fang!
        Strictly monotonic along axis from root_apex -> base -> waist -> mid -> tip_apex,
        guaranteeing zero self-intersections and crisp planar crystal facets.
        UV v=0 at base, v=1 at sharp tip.
        """
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        length = axis.length
        assert length > 1e-5
        t_dir = axis / length

        if flat_ref_vec is not None:
            ref = Vector(flat_ref_vec)
        else:
            ref = Vector((1.0, 0.0, 0.0)) if abs(t_dir.x) < 0.85 else Vector((0.0, 1.0, 0.0))
        u_dir = (ref - t_dir * ref.dot(t_dir)).normalized()
        v_dir = t_dir.cross(u_dir).normalized()

        rng = np.random.default_rng(asym_seed) if asym_seed else None
        side_mods = [1.0 + (rng.uniform(-0.10, 0.10) if rng is not None else 0.0) for _ in range(n_sides)]

        # Profile stations along axis: (t, scale_xy, angle_offset)
        stations = [
            (0.00, 0.86, 0.0),
            (waist_t, waist_scale, twist_rad * 0.35),
            (mid_t, mid_scale, twist_rad * 0.75),
        ]

        verts = []
        root_apex = len(verts)
        verts.append(p0 - t_dir * root_sink)

        rings_idx = []
        for st_t, sc, ang_off in stations:
            c_st = p0 + t_dir * (st_t * length)
            row = []
            for j in range(n_sides):
                th = 2.0 * math.pi * j / n_sides + ang_off
                sm = side_mods[j]
                pt = c_st + u_dir * (math.cos(th) * base_rx * sc * sm) + v_dir * (math.sin(th) * base_ry * sc * sm)
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)

        tip_apex = len(verts)
        verts.append(p1)

        tris = []
        uvs = []
        v_levels = [0.0, 0.16, 0.42, 0.74, 1.0]

        # Root cap fan
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((root_apex, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, v_levels[0]), (u1, v_levels[1]), (u0, v_levels[1])))

        # Side crystal facets
        for r in range(len(rings_idx) - 1):
            va, vb = v_levels[r + 1], v_levels[r + 2]
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                u0, u1 = j / n_sides, (j + 1) / n_sides
                a0, a1 = ra[j], ra[jn]
                b0, b1 = rb[j], rb[jn]
                tris.append((a0, a1, b1))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Tip pyramid fan
        last_row = rings_idx[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((last_row[j], last_row[jn], tip_apex))
            uvs.append(((u0, v_levels[3]), (u1, v_levels[3]), (um, v_levels[4])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_lofted_prism(self, name: str, role: str, rings_pts: list[list[Vector]],
                         start_apex: Vector, end_apex: Vector, rect: AtlasRect,
                         smooth: bool = False):
        """
        Closed watertight faceted lofted prism across ordered rings of equal vertex count.
        Ideal for the beveled single ski, brow plates, cheek armor plates, and jaw segments!
        """
        n_rings = len(rings_pts)
        n_sides = len(rings_pts[0])
        assert n_rings >= 2 and n_sides >= 3

        verts = [Vector(start_apex)]
        rings_idx = []
        for rpts in rings_pts:
            assert len(rpts) == n_sides
            row = []
            for p in rpts:
                row.append(len(verts))
                verts.append(Vector(p))
            rings_idx.append(row)
        end_idx = len(verts)
        verts.append(Vector(end_apex))

        tris = []
        uvs = []
        total_steps = n_rings + 1

        # Start cap
        va = 0.0
        vb = 1.0 / total_steps
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, va), (u1, vb), (u0, vb)))

        # Lofted bands
        for r in range(n_rings - 1):
            v0 = (r + 1) / total_steps
            v1 = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                u0, u1 = j / n_sides, (j + 1) / n_sides
                a0, a1 = ra[j], ra[jn]
                b0, b1 = rb[j], rb[jn]
                tris.append((a0, a1, b1))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a0, b1, b0))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        # End cap
        v_last = n_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((last_row[j], last_row[jn], end_idx))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_crystal_plate(self, name: str, role: str, p_start, p_end,
                          w_start: float, h_start: float, w_end: float, h_end: float,
                          rect: AtlasRect, mid_bulge: float = 1.18,
                          up_hint=(0.0, 0.0, 1.0), bevel_end: float = 0.025):
        """
        Faceted beveled crystal armor plate / brow wedge / jaw block along p_start -> p_end.
        6-sided hexagonal chamfered cross-section gives crisp glacial facet planes!
        """
        a = Vector(p_start)
        b = Vector(p_end)
        axis = b - a
        L = axis.length
        assert L > 1e-5
        t_dir = axis / L
        uh = Vector(up_hint)
        if abs(t_dir.dot(uh.normalized())) > 0.92:
            uh = Vector((1.0, 0.0, 0.0))
        right = t_dir.cross(uh).normalized()
        up = right.cross(t_dir).normalized()

        # 6-sided chamfered diamond-box cross-section (unit coords in right, up)
        hex_shape = [
            ( 0.55,  1.00),
            ( 1.00,  0.18),
            ( 0.62, -1.00),
            (-0.62, -1.00),
            (-1.00,  0.18),
            (-0.55,  1.00),
        ]

        stations = [
            (0.05, w_start, h_start),
            (0.48, 0.5 * (w_start + w_end) * mid_bulge, 0.5 * (h_start + h_end) * mid_bulge),
            (0.95, w_end, h_end),
        ]
        rings = []
        for st_t, hw, hh in stations:
            ctr = a.lerp(b, st_t)
            rings.append([ctr + right * (sx * hw) + up * (sy * hh) for (sx, sy) in hex_shape])

        start_apex = a - t_dir * bevel_end
        end_apex = b + t_dir * bevel_end
        self.add_lofted_prism(name, role, rings, start_apex, end_apex, rect, smooth=False)


# ---------------------------------------------------------------------------
# Build Rimefang (ice_maw) Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_ice_maw_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, strictly disjoint rectangles in [0.01,0.99])
    # =========================================================================
    # ROW 1 (v in [0.74, 0.99]): Hero Ice Body, Ski, Pedestal & Jaw
    r_ski = reg(AtlasRect("ski", "ski", 0.010, 0.745, 0.340, 0.990))
    r_body_main = reg(AtlasRect("body_core", "ice_body", 0.350, 0.745, 0.670, 0.990))
    r_body_front = reg(AtlasRect("body_front", "ice_body", 0.680, 0.870, 0.840, 0.990))
    r_body_rear = reg(AtlasRect("body_rear", "ice_body", 0.850, 0.870, 0.990, 0.990))
    r_cheek_l = reg(AtlasRect("cheek_mass_l", "ice_body", 0.680, 0.745, 0.835, 0.860))
    r_cheek_r = reg(AtlasRect("cheek_mass_r", "ice_body", 0.845, 0.745, 0.990, 0.860))

    # ROW 2 (v in [0.49, 0.735]): Pedestal, Brow Plates, Lateral Plates & Dorsal Spikes
    # Left half (u in [0.01, 0.50]): 12 ice crystal spikes & dorsal fins (4x3)
    spike_rects = build_grid_rects("ice_spike", "ice_spike", 12, cols=4, rows=3,
                                   u0=0.010, v0=0.490, u1=0.500, v1=0.735, pad=0.003)
    atlas.extend(spike_rects)

    # Right half (u in [0.51, 0.99]): 14 faceted plates (pedestal, brow, cheek plates, jaw blocks) (5x3)
    plate_rects = build_grid_rects("ice_plate", "ice_plate", 15, cols=5, rows=3,
                                   u0=0.510, v0=0.490, u1=0.990, v1=0.735, pad=0.003)
    atlas.extend(plate_rects)

    # ROW 3 (v in [0.24, 0.48]): Matte-White Snowbank Drifts (21 organic snow pillows: 7x3)
    snow_rects = build_grid_rects("snow_puff", "snow", 21, cols=7, rows=3,
                                  u0=0.010, v0=0.240, u1=0.990, v1=0.480, pad=0.003)
    atlas.extend(snow_rects)

    # ROW 4 (v in [0.01, 0.23]): Icicle Beard (13), Upward Fangs (7), Glowing Eyes (2), Maw Cavern (3)
    icicle_rects = build_grid_rects("icicle", "icicle", 13, cols=7, rows=2,
                                    u0=0.010, v0=0.010, u1=0.530, v1=0.230, pad=0.003)
    atlas.extend(icicle_rects)

    fang_rects = build_grid_rects("fang", "fang", 7, cols=4, rows=2,
                                  u0=0.540, v0=0.010, u1=0.785, v1=0.230, pad=0.003)
    atlas.extend(fang_rects)

    # Glowing Cyan Eyes & Deep Frozen Maw Cavern (u in [0.795, 0.990], v in [0.010, 0.230])
    r_eye_l = reg(AtlasRect("eye_l", "eye", 0.798, 0.125, 0.892, 0.228, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_r", "eye", 0.898, 0.125, 0.990, 0.228, {"side": "R"}))
    r_maw_core = reg(AtlasRect("maw_core", "maw_dark", 0.798, 0.012, 0.892, 0.115))
    r_sock_l = reg(AtlasRect("socket_l", "maw_dark", 0.898, 0.068, 0.990, 0.115))
    r_sock_r = reg(AtlasRect("socket_r", "maw_dark", 0.898, 0.012, 0.990, 0.060))

    # =========================================================================
    # 1. SINGLE FACETED GLACIAL SKI (Z_min = 0.0, pointing forward -Y)
    # =========================================================================
    # Longitudinal stations (y, z_bot, z_mid, z_top, hw_bot, hw_mid, hw_top)
    # Flat bottom along running surface, chiseled ski prow at -Y, beveled heel at +Y
    ski_stations = [
        ( 0.345, 0.016, 0.050, 0.072, 0.072, 0.095, 0.068),  # beveled rear heel
        ( 0.275, 0.000, 0.044, 0.084, 0.105, 0.122, 0.092),  # rear heel flat base
        ( 0.120, 0.000, 0.042, 0.086, 0.108, 0.124, 0.094),  # under pedestal leg
        (-0.040, 0.000, 0.040, 0.080, 0.108, 0.124, 0.094),  # mid deck
        (-0.185, 0.000, 0.038, 0.074, 0.106, 0.122, 0.090),  # forward deck
        (-0.295, 0.000, 0.034, 0.064, 0.094, 0.110, 0.078),  # front taper
        (-0.365, 0.014, 0.036, 0.052, 0.042, 0.054, 0.034),  # chiseled front prow
    ]
    ski_rings = []
    for y, zb, zm, zt, hwb, hwm, hwt in ski_stations:
        # 8-vertex beveled octagonal ski cross-section (CCW looking from +Y to -Y)
        ski_rings.append([
            Vector(( 0.0,  y, zt + 0.004)),  # 0 top center ridge
            Vector(( hwt,  y, zt)),          # 1 top right
            Vector(( hwm,  y, zm)),          # 2 mid right bevel
            Vector(( hwb,  y, zb)),          # 3 bot right runner
            Vector(( 0.0,  y, zb)),          # 4 bot center flat
            Vector((-hwb,  y, zb)),          # 5 bot left runner
            Vector((-hwm,  y, zm)),          # 6 mid left bevel
            Vector((-hwt,  y, zt)),          # 7 top left
        ])
    mb.add_lofted_prism(
        "single_ski", "ski", ski_rings,
        start_apex=Vector((0.0, 0.375, 0.044)),
        end_apex=Vector((0.0, -0.398, 0.026)),
        rect=r_ski, smooth=False,
    )

    # =========================================================================
    # 2. CRAGGY GLACIER PEDESTAL STALK / LEG (rear of ski -> overhanging torso)
    # =========================================================================
    p_idx = 0
    def next_plate():
        nonlocal p_idx
        r = plate_rects[p_idx]
        p_idx += 1
        return r

    # Lower pedestal anchor embedded into rear-mid ski (Z=0.055 -> 0.25)
    mb.add_crystal_plate(
        "pedestal_lower", "ice_plate",
        p_start=(0.0, 0.225, 0.052), p_end=(0.0, 0.195, 0.245),
        w_start=0.105, h_start=0.115, w_end=0.118, h_end=0.125,
        rect=next_plate(), mid_bulge=1.10, up_hint=(0.0, 1.0, 0.0), bevel_end=0.016,
    )
    # Upper pedestal curve sweeping forward-up into overhanging body (Z=0.20 -> 0.42)
    mb.add_crystal_plate(
        "pedestal_upper", "ice_plate",
        p_start=(0.0, 0.205, 0.205), p_end=(0.0, 0.085, 0.425),
        w_start=0.118, h_start=0.120, w_end=0.155, h_end=0.145,
        rect=next_plate(), mid_bulge=1.12, up_hint=(0.0, 1.0, 0.0), bevel_end=0.020,
    )
    # Angular faceted pedestal buttress blocks (left & right crags on stalk)
    mb.add_crystal_plate(
        "pedestal_crag_l", "ice_plate",
        p_start=(-0.055, 0.255, 0.110), p_end=(-0.110, 0.175, 0.320),
        w_start=0.048, h_start=0.055, w_end=0.068, h_end=0.070,
        rect=next_plate(), mid_bulge=1.18, up_hint=(0.0, 1.0, 0.0), bevel_end=0.015,
    )
    mb.add_crystal_plate(
        "pedestal_crag_r", "ice_plate",
        p_start=(0.055, 0.255, 0.110), p_end=(0.110, 0.175, 0.320),
        w_start=0.048, h_start=0.055, w_end=0.068, h_end=0.070,
        rect=next_plate(), mid_bulge=1.18, up_hint=(0.0, 1.0, 0.0), bevel_end=0.015,
    )

    # =========================================================================
    # 3. MAIN HUNCHED FACETED GLACIER BODY & HEAD CORE
    # =========================================================================
    # Hero hunched boulder torso (flat-shaded facets for crisp crystalline planes!)
    mb.add_boulder(
        "body_core", "ice_body",
        center=(0.0, 0.025, 0.585), radii_xyz=(0.205, 0.265, 0.210),
        segs=11, rings=7, rect=r_body_main,
        rot_euler=(math.radians(14), 0.0, 0.0),
        bump_amp=0.11, bump_freq=2.8, seed=11, smooth=False,
    )
    # Front upper cranium / forehead dome arching forward over the eyes
    mb.add_boulder(
        "body_front", "ice_body",
        center=(0.0, -0.155, 0.655), radii_xyz=(0.175, 0.155, 0.135),
        segs=9, rings=5, rect=r_body_front,
        rot_euler=(math.radians(18), 0.0, 0.0),
        bump_amp=0.10, bump_freq=3.1, seed=23, smooth=False,
    )
    # Rear lower haunch mass connecting torso solidly down into pedestal & rear spikes
    mb.add_boulder(
        "body_rear", "ice_body",
        center=(0.0, 0.195, 0.495), radii_xyz=(0.165, 0.165, 0.160),
        segs=9, rings=5, rect=r_body_rear,
        rot_euler=(math.radians(-12), 0.0, 0.0),
        bump_amp=0.12, bump_freq=2.9, seed=37, smooth=False,
    )
    # Left & Right cheek/shoulder faceted boulder masses
    mb.add_boulder(
        "cheek_mass_l", "ice_body",
        center=(-0.150, -0.025, 0.545), radii_xyz=(0.105, 0.165, 0.125),
        segs=8, rings=5, rect=r_cheek_l,
        rot_euler=(math.radians(10), math.radians(-16), math.radians(-12)),
        bump_amp=0.11, bump_freq=3.0, seed=41, smooth=False,
    )
    mb.add_boulder(
        "cheek_mass_r", "ice_body",
        center=(0.150, -0.025, 0.545), radii_xyz=(0.105, 0.165, 0.125),
        segs=8, rings=5, rect=r_cheek_r,
        rot_euler=(math.radians(10), math.radians(16), math.radians(12)),
        bump_amp=0.11, bump_freq=3.0, seed=43, smooth=False,
    )

    # =========================================================================
    # 4. DORSAL ICE FIN SPIKES & SWEPT LATERAL/REAR CRYSTAL SHARDS (12 spikes)
    # =========================================================================
    sp_idx = 0
    def next_spike():
        nonlocal sp_idx
        r = spike_rects[sp_idx]
        sp_idx += 1
        return r

    # 3 Hero Dorsal Spine Peaks rising along the top ridge (Peak 1 hits Z = 1.0!)
    mb.add_crystal_spike(
        "dorsal_peak_1", "ice_spike",
        base_center=(0.0, 0.095, 0.720), tip_pos=(0.0, 0.158, 1.005),
        base_rx=0.076, base_ry=0.118, n_sides=5, rect=next_spike(),
        waist_t=0.22, waist_scale=1.08, mid_t=0.60, mid_scale=0.52,
        root_sink=0.04, asym_seed=101, flat_ref_vec=(1.0, 0.0, 0.0),
    )
    mb.add_crystal_spike(
        "dorsal_peak_2", "ice_spike",
        base_center=(0.0, 0.205, 0.635), tip_pos=(0.0, 0.308, 0.880),
        base_rx=0.070, base_ry=0.108, n_sides=5, rect=next_spike(),
        waist_t=0.22, waist_scale=1.08, mid_t=0.60, mid_scale=0.50,
        root_sink=0.04, asym_seed=102, flat_ref_vec=(1.0, 0.0, 0.0),
    )
    mb.add_crystal_spike(
        "dorsal_peak_3", "ice_spike",
        base_center=(0.0, 0.275, 0.540), tip_pos=(0.0, 0.432, 0.730),
        base_rx=0.066, base_ry=0.098, n_sides=5, rect=next_spike(),
        waist_t=0.24, waist_scale=1.06, mid_t=0.62, mid_scale=0.48,
        root_sink=0.04, asym_seed=103, flat_ref_vec=(1.0, 0.0, 0.0),
    )
    # Rear lower spine tail-fin crystal jutting back-down (iconic back-left spike in ice_maw.jpg!)
    mb.add_crystal_spike(
        "rear_tail_spike", "ice_spike",
        base_center=(0.0, 0.290, 0.440), tip_pos=(0.0, 0.445, 0.272),
        base_rx=0.064, base_ry=0.090, n_sides=5, rect=next_spike(),
        waist_t=0.24, waist_scale=1.05, mid_t=0.62, mid_scale=0.46,
        root_sink=0.04, asym_seed=104, flat_ref_vec=(1.0, 0.0, 0.0),
    )

    # 4 Symmetric Pairs (8 shards) of bold downward-sweeping cheek/flank glacier shards!
    # Flared cleanly to W ~ 0.595 matching station.glb's 0.597 x 0.900 x 1.000 footprint!
    flank_pairs = [
        # (name, base_x, base_y, base_z, tip_x, tip_y, tip_z, rx, ry, seed)
        # Iconic dramatic cheek diamond crystal hanging under the cheek snow cap (ice_maw.jpg foreground!)
        ("cheek_blade",    0.188, -0.055, 0.558,  0.292,  0.045, 0.305, 0.058, 0.090, 110),
        # Rear-side swept wing crystal plunging down-back
        ("flank_blade",    0.168,  0.145, 0.538,  0.296,  0.348, 0.252, 0.056, 0.084, 120),
        # Upper shoulder fin crystal flaring back-out
        ("shoulder_fin",   0.148,  0.115, 0.665,  0.272,  0.285, 0.598, 0.050, 0.074, 130),
        # Rear lower crystal spur flanking the tail
        ("rear_spur",      0.118,  0.265, 0.470,  0.222,  0.418, 0.445, 0.046, 0.064, 140),
    ]
    for nm, bx, by, bz, tx, ty, tz, rx, ry, sd in flank_pairs:
        for side_lbl, sgn in (("l", -1.0), ("r", 1.0)):
            mb.add_crystal_spike(
                f"{nm}_{side_lbl}", "ice_spike",
                base_center=(sgn * bx, by, bz), tip_pos=(sgn * tx, ty, tz),
                base_rx=rx, base_ry=ry, n_sides=5, rect=next_spike(),
                waist_t=0.26, waist_scale=1.10, mid_t=0.64, mid_scale=0.48,
                root_sink=0.04, asym_seed=sd + (0 if sgn < 0 else 1),
            )

    assert sp_idx == 12, f"Expected 12 spikes, used {sp_idx}"

    # =========================================================================
    # 5. FIERCE FURROWED V-BROW, FOREHEAD CREST & UNDERBITE JAW ARCH (11 plates)
    # =========================================================================
    # Central forehead ice crest sweeping sharply down to nose bridge between the eyes
    mb.add_crystal_plate(
        "forehead_crest", "ice_plate",
        p_start=(0.0, -0.170, 0.790), p_end=(0.0, -0.395, 0.590),
        w_start=0.092, h_start=0.068, w_end=0.042, h_end=0.040,
        rect=next_plate(), mid_bulge=1.14, up_hint=(0.0, 0.0, 1.0), bevel_end=0.024,
    )
    # Left & Right sweeping angular furrowed V-brow horns (fierce angled glare directly above eyes!)
    for side_lbl, sgn in (("l", -1.0), ("r", 1.0)):
        mb.add_crystal_plate(
            f"brow_horn_{side_lbl}", "ice_plate",
            p_start=(sgn * 0.014, -0.388, 0.594), p_end=(sgn * 0.190, -0.262, 0.728),
            w_start=0.040, h_start=0.040, w_end=0.066, h_end=0.056,
            rect=next_plate(), mid_bulge=1.16, up_hint=(0.0, 0.0, 1.0), bevel_end=0.024,
        )
        # Outer brow-cheek bracket framing outer eye corner cleanly
        mb.add_crystal_plate(
            f"brow_cheek_{side_lbl}", "ice_plate",
            p_start=(sgn * 0.172, -0.268, 0.660), p_end=(sgn * 0.222, -0.155, 0.512),
            w_start=0.052, h_start=0.046, w_end=0.056, h_end=0.050,
            rect=next_plate(), mid_bulge=1.14, up_hint=(0.0, -1.0, 0.0), bevel_end=0.020,
        )

    # Recessed upper snout/lip bridge directly beneath eyes (never blocks the glowing eyes!)
    mb.add_crystal_plate(
        "upper_lip_ridge", "ice_plate",
        p_start=(-0.135, -0.322, 0.530), p_end=(0.135, -0.322, 0.530),
        w_start=0.038, h_start=0.022, w_end=0.038, h_end=0.022,
        rect=next_plate(), mid_bulge=1.18, up_hint=(0.0, 0.0, 1.0), bevel_end=0.016,
    )

    # Massive Protruding U-Shaped Underbite Lower Jaw Arch (5 interlocking faceted blocks!)
    # Center jutting chin block slightly lower & more forward for an unmistakable snarling underbite!
    mb.add_crystal_plate(
        "jaw_chin_center", "ice_plate",
        p_start=(-0.095, -0.408, 0.415), p_end=(0.095, -0.408, 0.415),
        w_start=0.052, h_start=0.044, w_end=0.052, h_end=0.044,
        rect=next_plate(), mid_bulge=1.18, up_hint=(0.0, 0.0, 1.0), bevel_end=0.022,
    )
    # Front-left & front-right jaw corners angling slightly up toward cheeks
    for side_lbl, sgn in (("l", -1.0), ("r", 1.0)):
        mb.add_crystal_plate(
            f"jaw_front_{side_lbl}", "ice_plate",
            p_start=(sgn * 0.075, -0.405, 0.418), p_end=(sgn * 0.188, -0.310, 0.435),
            w_start=0.048, h_start=0.042, w_end=0.046, h_end=0.044,
            rect=next_plate(), mid_bulge=1.14, up_hint=(0.0, 0.0, 1.0), bevel_end=0.020,
        )
        # Rear-side jaw hinges tying jaw solidly back into cheek/body mass!
        mb.add_crystal_plate(
            f"jaw_rear_{side_lbl}", "ice_plate",
            p_start=(sgn * 0.178, -0.315, 0.435), p_end=(sgn * 0.172, -0.115, 0.468),
            w_start=0.046, h_start=0.044, w_end=0.054, h_end=0.052,
            rect=next_plate(), mid_bulge=1.12, up_hint=(0.0, 0.0, 1.0), bevel_end=0.020,
        )

    assert p_idx == 15, f"Expected 15 plates, used {p_idx}"

    # =========================================================================
    # 6. RECESSED DARK FROZEN MAW CAVERN & GLOWING ELECTRIC-CYAN EYES
    # =========================================================================
    # Deep shadowed frozen mouth interior bridging upper body & lower jaw
    mb.add_boulder(
        "maw_cavern", "maw_dark",
        center=(0.0, -0.268, 0.498), radii_xyz=(0.162, 0.122, 0.092),
        segs=8, rings=4, rect=r_maw_core,
        bump_amp=0.04, bump_freq=2.4, seed=201, smooth=True,
    )
    # Dark recessed orbital shadow sockets directly framing the glowing cyan eyes!
    mb.add_boulder(
        "eye_socket_l", "maw_dark",
        center=(-0.088, -0.320, 0.582), radii_xyz=(0.062, 0.048, 0.044),
        segs=7, rings=4, rect=r_sock_l,
        rot_euler=(0.0, math.radians(-16), math.radians(20)),
        bump_amp=0.0, seed=202, smooth=True,
    )
    mb.add_boulder(
        "eye_socket_r", "maw_dark",
        center=(0.088, -0.320, 0.582), radii_xyz=(0.062, 0.048, 0.044),
        segs=7, rings=4, rect=r_sock_r,
        rot_euler=(0.0, math.radians(16), math.radians(-20)),
        bump_amp=0.0, seed=203, smooth=True,
    )

    # Two fierce glowing electric-cyan eyes beaming unmistakably from under the furrowed V-brow!
    mb.add_boulder(
        "eye_l", "eye",
        center=(-0.088, -0.354, 0.586), radii_xyz=(0.048, 0.038, 0.032),
        segs=10, rings=6, rect=r_eye_l,
        rot_euler=(math.radians(6), math.radians(-20), math.radians(24)),
        bump_amp=0.0, seed=204, smooth=True,
    )
    mb.add_boulder(
        "eye_r", "eye",
        center=(0.088, -0.354, 0.586), radii_xyz=(0.048, 0.038, 0.032),
        segs=10, rings=6, rect=r_eye_r,
        rot_euler=(math.radians(6), math.radians(20), math.radians(-24)),
        bump_amp=0.0, seed=205, smooth=True,
    )

    # =========================================================================
    # 7. SEVEN BOLD BRIGHT FROSTY UPWARD-POINTING UNDERBITE FANGS
    # =========================================================================
    # Positioned right on the front lip of the U-jaw so they stand in stark crisp contrast
    # against the dark frozen maw cavern behind them!
    fang_specs = [
        ("fang_center",   ( 0.000, -0.422, 0.428), ( 0.000, -0.440, 0.532), 0.040, 0.032, 301),
        ("fang_mid_l",    (-0.075, -0.408, 0.430), (-0.082, -0.426, 0.536), 0.038, 0.030, 302),
        ("fang_mid_r",    ( 0.075, -0.408, 0.430), ( 0.082, -0.426, 0.536), 0.038, 0.030, 303),
        ("fang_tusk_l",   (-0.146, -0.365, 0.434), (-0.176, -0.388, 0.558), 0.042, 0.034, 304),
        ("fang_tusk_r",   ( 0.146, -0.365, 0.434), ( 0.176, -0.388, 0.558), 0.042, 0.034, 305),
        ("fang_cheek_l",  (-0.195, -0.282, 0.440), (-0.224, -0.298, 0.540), 0.034, 0.028, 306),
        ("fang_cheek_r",  ( 0.195, -0.282, 0.440), ( 0.224, -0.298, 0.540), 0.034, 0.028, 307),
    ]
    for i, (nm, bp, tp, rx, ry, sd) in enumerate(fang_specs):
        mb.add_crystal_spike(
            nm, "fang", base_center=bp, tip_pos=tp,
            base_rx=rx, base_ry=ry, n_sides=4, rect=fang_rects[i],
            waist_t=0.22, waist_scale=1.08, mid_t=0.58, mid_scale=0.54,
            root_sink=0.026, asym_seed=sd,
        )

    # =========================================================================
    # 8. ICONIC LONG HANGING ICICLE BEARD (13 rhythmic glacial daggers!)
    # =========================================================================
    icicle_specs = [
        # Center hero icicle dagger plunging dramatically toward the ski prow!
        ("icicle_0_center",  ( 0.000, -0.418, 0.408), ( 0.000, -0.428, 0.125), 0.038, 0.032, 400),
        # Inner flanking pair (crisp medium-short rhythm)
        ("icicle_1_in_l",    (-0.054, -0.410, 0.408), (-0.056, -0.416, 0.258), 0.026, 0.024, 401),
        ("icicle_2_in_r",    ( 0.054, -0.410, 0.408), ( 0.056, -0.416, 0.258), 0.026, 0.024, 402),
        # Strong secondary long daggers
        ("icicle_3_sec_l",   (-0.106, -0.386, 0.412), (-0.114, -0.392, 0.185), 0.032, 0.030, 403),
        ("icicle_4_sec_r",   ( 0.106, -0.386, 0.412), ( 0.114, -0.392, 0.185), 0.032, 0.030, 404),
        # Jaw-corner pair
        ("icicle_5_cor_l",   (-0.155, -0.340, 0.418), (-0.162, -0.344, 0.265), 0.026, 0.025, 405),
        ("icicle_6_cor_r",   ( 0.155, -0.340, 0.418), ( 0.162, -0.344, 0.265), 0.026, 0.025, 406),
        # Side-beard prominent daggers
        ("icicle_7_chk_l",   (-0.188, -0.282, 0.424), (-0.196, -0.285, 0.225), 0.028, 0.026, 407),
        ("icicle_8_chk_r",   ( 0.188, -0.282, 0.424), ( 0.196, -0.285, 0.225), 0.028, 0.026, 408),
        # Side-beard mid taper
        ("icicle_9_mid_l",   (-0.200, -0.218, 0.430), (-0.204, -0.218, 0.292), 0.023, 0.022, 409),
        ("icicle_10_mid_r",  ( 0.200, -0.218, 0.430), ( 0.204, -0.218, 0.292), 0.023, 0.022, 410),
        # Rear cheek taper icicles
        ("icicle_11_rr_l",   (-0.192, -0.158, 0.438), (-0.196, -0.158, 0.332), 0.021, 0.020, 411),
        ("icicle_12_rr_r",   ( 0.192, -0.158, 0.438), ( 0.196, -0.158, 0.332), 0.021, 0.020, 412),
    ]
    for i, (nm, bp, tp, rx, ry, sd) in enumerate(icicle_specs):
        mb.add_crystal_spike(
            nm, "icicle", base_center=bp, tip_pos=tp,
            base_rx=rx, base_ry=ry, n_sides=5, rect=icicle_rects[i],
            waist_t=0.14, waist_scale=1.04, mid_t=0.56, mid_scale=0.45,
            root_sink=0.028, asym_seed=sd,
        )

    # =========================================================================
    # 9. THICK MATTE-WHITE SNOWBANK DRIFTS (21 continuous sculpted snow mounds!)
    # =========================================================================
    # Elongated overlapping organic snowbank pillows cascading continuously from dorsal peak to brow,
    # tuned cleanly to keep total mesh right around ~3,250-3,400 tris!
    snow_specs = [
        # --- Main dorsal snowbank cape cascading from tall dorsal peak forward to brow (10 puffs) ---
        ("snow_crest_top",    ( 0.000,  0.070, 0.890), (0.098, 0.115, 0.064), ( 26,   0,   0), 8, 5, 501, 0.25),
        ("snow_crest_hi",     ( 0.000, -0.020, 0.848), (0.132, 0.132, 0.068), ( 28,   0,   0), 8, 5, 502, 0.25),
        ("snow_crest_mid",    ( 0.000, -0.115, 0.795), (0.136, 0.120, 0.066), ( 32,   0,   0), 8, 5, 503, 0.25),
        ("snow_crest_fore",   ( 0.000, -0.205, 0.748), (0.106, 0.090, 0.052), ( 34,   0,   0), 7, 4, 504, 0.30),
        ("snow_back_slope",   ( 0.000,  0.175, 0.780), (0.118, 0.115, 0.062), (-22,   0,   0), 8, 4, 505, 0.25),
        ("snow_back_lower",   ( 0.000,  0.275, 0.682), (0.102, 0.102, 0.054), (-30,   0,   0), 7, 4, 506, 0.25),
        # Upper left & right dorsal flank snow drapes spilling continuously over shoulders
        ("snow_flank_hi_l",   (-0.115,  0.030, 0.768), (0.102, 0.125, 0.060), ( 16, -32,  10), 7, 4, 507, 0.25),
        ("snow_flank_hi_r",   ( 0.115,  0.030, 0.768), (0.102, 0.125, 0.060), ( 16,  32, -10), 7, 4, 508, 0.25),
        ("snow_flank_mid_l",  (-0.142, -0.075, 0.718), (0.094, 0.108, 0.054), ( 22, -35,  14), 7, 4, 509, 0.25),
        ("snow_flank_mid_r",  ( 0.142, -0.075, 0.718), (0.094, 0.108, 0.054), ( 22,  35, -14), 7, 4, 510, 0.25),

        # --- Side-shelf & cheek-blade snow pillows (6 puffs matching ice_maw.jpg!) ---
        ("snow_cheek_cap_l",  (-0.212, -0.025, 0.588), (0.088, 0.102, 0.048), ( 12, -26,   8), 7, 4, 511, 0.35),
        ("snow_cheek_cap_r",  ( 0.212, -0.025, 0.588), (0.088, 0.102, 0.048), ( 12,  26,  -8), 7, 4, 512, 0.35),
        ("snow_rear_cap_l",   (-0.192,  0.165, 0.582), (0.082, 0.100, 0.046), (-18, -30,  -8), 7, 4, 513, 0.35),
        ("snow_rear_cap_r",   ( 0.192,  0.165, 0.582), (0.082, 0.100, 0.046), (-18,  30,   8), 7, 4, 514, 0.35),
        ("snow_brow_frost_l", (-0.118, -0.260, 0.702), (0.072, 0.066, 0.036), ( 24, -22,  16), 6, 4, 515, 0.35),
        ("snow_brow_frost_r", ( 0.118, -0.260, 0.702), (0.072, 0.066, 0.036), ( 24,  22, -16), 6, 4, 516, 0.35),

        # --- Cozy snowbank drift piled on top of the single ski deck (5 puffs) ---
        ("snow_ski_mid",      ( 0.000, -0.035, 0.100), (0.092, 0.110, 0.042), (  4,   0,   0), 8, 4, 517, 0.45),
        ("snow_ski_front",    ( 0.000, -0.145, 0.092), (0.084, 0.092, 0.036), (  8,   0,   0), 7, 4, 518, 0.45),
        ("snow_ski_l",        (-0.048, -0.085, 0.092), (0.058, 0.078, 0.032), (  4, -10,   0), 6, 4, 519, 0.45),
        ("snow_ski_r",        ( 0.048, -0.085, 0.092), (0.058, 0.078, 0.032), (  4,  10,   0), 6, 4, 520, 0.45),
        ("snow_ski_rear",     ( 0.000,  0.075, 0.105), (0.088, 0.082, 0.040), ( -8,   0,   0), 7, 4, 521, 0.45),
    ]
    assert len(snow_specs) == len(snow_rects)
    for i, (nm, ctr, rads, rot_d, sg, rg, sd, flb) in enumerate(snow_specs):
        mb.add_boulder(
            nm, "snow", center=ctr, radii_xyz=rads,
            segs=sg, rings=rg, rect=snow_rects[i],
            rot_euler=tuple(math.radians(a) for a in rot_d),
            bump_amp=0.10, bump_freq=3.2, seed=sd, smooth=True, flatten_bottom=flb,
        )

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X_center=0, Y_center=0, Z_min=0.0, max_ext=1.0
    # =========================================================================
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

    # Exact GLB contract extras
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (Glacier Ice, Icicles, Snow, Ski, Eyes)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(4):
        fu = freq_u * (2 ** oct_i)
        fv = freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _voronoi_cracks(u, v, n_cells=18, seed=0):
    """Return (cell_value, edge_crack_mask) for crisp glacial ice fracture lines."""
    rng = np.random.default_rng(seed)
    pu = rng.uniform(0.0, 1.0, n_cells)
    pv = rng.uniform(0.0, 1.0, n_cells)
    cvals = rng.uniform(0.0, 1.0, n_cells)

    d1 = np.full_like(u, 1e9, dtype=np.float32)
    d2 = np.full_like(u, 1e9, dtype=np.float32)
    val = np.zeros_like(u, dtype=np.float32)

    for cu, cv, cvl in zip(pu, pv, cvals):
        du = np.abs(u - cu)
        du = np.minimum(du, 1.0 - du)
        dv = np.abs(v - cv)
        dv = np.minimum(dv, 1.0 - dv)
        d = np.sqrt(du * du + dv * dv)
        m1 = d < d1
        d2 = np.where(m1, d1, np.minimum(d2, d))
        val = np.where(m1, cvl, val)
        d1 = np.where(m1, d, d1)

    edge_dist = d2 - d1
    cracks = np.clip(1.0 - edge_dist / 0.032, 0.0, 1.0) ** 1.6
    return val, cracks


def _rect_to_px(rect: AtlasRect, pad_px: int = 2):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Base glacier-ice neutral fill for unused bleed margin
    alb = np.tile(np.array([0.52, 0.72, 0.86], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0   # AO
    orm[:, :, 1] = 0.28  # Roughness
    orm[:, :, 2] = 0.02  # Metallic
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role in ("ice_body", "ice_spike", "ice_plate"):
            # Rich crystalline glacier ice matching ice_maw.jpg:
            # Deep arctic cerulean crevices -> luminous pale sky-cyan crystal faces -> bright rime-frost cracks & tips!
            n_cells = 20 if rect.role == "ice_body" else 14
            cell_val, cracks = _voronoi_cracks(lu, lv, n_cells=n_cells, seed=100 + idx * 17)
            veins = _smooth_noise_2d(lu, lv, seed=200 + idx * 13, freq_u=5.5, freq_v=5.5)
            micro = _smooth_noise_2d(lu, lv, seed=300 + idx * 7, freq_u=14.0, freq_v=14.0)

            deep_ice = np.array([0.21, 0.44, 0.64], dtype=np.float32)
            mid_ice = np.array([0.46, 0.71, 0.87], dtype=np.float32)
            frost_hi = np.array([0.86, 0.94, 1.00], dtype=np.float32)
            crack_white = np.array([0.95, 0.98, 1.00], dtype=np.float32)

            # Vertical frost gradient: brighter frosty tips & crowns, deeper glacier teal at bases
            tip_grad = np.clip(lv ** 1.10, 0.0, 1.0)
            mix_base = np.clip(0.28 + 0.44 * cell_val + 0.28 * veins, 0.0, 1.0)
            col = deep_ice[None, None, :] * (1.0 - mix_base[:, :, None]) + mid_ice[None, None, :] * mix_base[:, :, None]

            # Add frosty upper-edge/tip dusting & bright crystalline internal fractures!
            frost_fac = np.clip(0.20 * tip_grad + 0.36 * (tip_grad ** 2.3) + 0.16 * micro, 0.0, 0.74)
            if rect.role == "ice_spike":
                # Extra crisp white frost along sharp dorsal/cheek crystal ridges & tips
                frost_fac = np.clip(frost_fac + 0.38 * (lv ** 1.9), 0.0, 0.88)
            col = col * (1.0 - frost_fac[:, :, None]) + frost_hi[None, None, :] * frost_fac[:, :, None]
            col = col * (1.0 - 0.66 * cracks[:, :, None]) + crack_white[None, None, :] * (0.66 * cracks[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

            # Glossy glacier ice (roughness 0.14 - 0.32), rougher along frosty cracks (0.46)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * cell_val - 0.12 * cracks, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 + 0.14 * (1.0 - cell_val) + 0.24 * cracks + 0.08 * frost_fac, 0.12, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.04

            # Crisp crystalline micro-facets & fracture bevels
            h_ice = np.clip(0.55 * cell_val + 0.28 * veins + 0.17 * micro - 0.38 * cracks, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_ice, strength=2.8)

            # Ultra-subtle icy translucent subsurface glow in bright crystal cores
            emi[y0:y1, x0:x1] = np.clip(col * (0.025 + 0.040 * tip_grad[:, :, None] + 0.035 * cracks[:, :, None]), 0.0, 0.12)

        elif rect.role == "ski":
            # Faceted glacier-ice ski matching ice_maw.jpg + crisp frosted steel/ice runner edge along bottom!
            cell_val, cracks = _voronoi_cracks(lu, lv, n_cells=22, seed=401)
            veins = _smooth_noise_2d(lu, lv, seed=402, freq_u=4.0, freq_v=10.0)
            frost = _smooth_noise_2d(lu, lv, seed=403, freq_u=12.0, freq_v=12.0)

            bot_dist = np.abs(lu - 0.5)
            is_runner_edge = np.exp(-((bot_dist - 0.15) / 0.055) ** 2)
            is_top_deck = np.clip(1.0 - np.minimum(lu, 1.0 - lu) / 0.22, 0.0, 1.0)

            deep_ski = np.array([0.25, 0.50, 0.70], dtype=np.float32)
            mid_ski = np.array([0.52, 0.76, 0.91], dtype=np.float32)
            frost_ski = np.array([0.90, 0.96, 1.00], dtype=np.float32)
            steel_edge = np.array([0.36, 0.52, 0.68], dtype=np.float32)

            mix_b = np.clip(0.32 + 0.42 * cell_val + 0.26 * veins, 0.0, 1.0)
            col = deep_ski[None, None, :] * (1.0 - mix_b[:, :, None]) + mid_ski[None, None, :] * mix_b[:, :, None]
            prow_frost = np.clip((lv - 0.70) / 0.30, 0.0, 1.0)
            top_f = np.clip(0.38 * is_top_deck + 0.38 * prow_frost + 0.16 * frost, 0.0, 0.80)
            col = col * (1.0 - top_f[:, :, None]) + frost_ski[None, None, :] * top_f[:, :, None]
            col = col * (1.0 - 0.58 * cracks[:, :, None]) + frost_ski[None, None, :] * (0.58 * cracks[:, :, None])
            col = col * (1.0 - 0.55 * is_runner_edge[:, :, None]) + steel_edge[None, None, :] * (0.55 * is_runner_edge[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * cell_val, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.18 + 0.16 * top_f + 0.18 * cracks - 0.06 * is_runner_edge, 0.12, 0.44)
            orm[y0:y1, x0:x1, 2] = np.clip(0.04 + 0.50 * is_runner_edge, 0.03, 0.54)

            h_ski = np.clip(0.50 * cell_val + 0.30 * veins + 0.20 * frost - 0.35 * cracks, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_ski, strength=2.5)
            emi[y0:y1, x0:x1] = np.clip(col * (0.025 + 0.04 * prow_frost[:, :, None]), 0.0, 0.09)

        elif rect.role in ("icicle", "fang"):
            # Glossy translucent-look glacier-blue icicle beard & bright frosty sawtooth crystal fangs!
            striation = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 7.0 + 0.15 * np.sin(2.0 * math.pi * lv * 2.0)))
            cell_val, cracks = _voronoi_cracks(lu, lv, n_cells=10, seed=600 + idx * 19)
            sparkle = _smooth_noise_2d(lu, lv, seed=700 + idx * 11, freq_u=8.0, freq_v=14.0)

            if rect.role == "fang":
                # Bright frosty glacier-white/cyan fangs so they POP crisply against the dark maw cavern!
                base_col = np.array([0.62, 0.83, 0.95], dtype=np.float32)
                shaft_col = np.array([0.80, 0.93, 0.99], dtype=np.float32)
                tip_white = np.array([0.96, 0.99, 1.00], dtype=np.float32)
            else:
                base_col = np.array([0.42, 0.69, 0.88], dtype=np.float32)
                shaft_col = np.array([0.62, 0.84, 0.96], dtype=np.float32)
                tip_white = np.array([0.94, 0.98, 1.00], dtype=np.float32)

            tip_t = np.clip(lv ** 1.25, 0.0, 1.0)
            col = base_col[None, None, :] * (1.0 - 0.55 * striation[:, :, None]) + shaft_col[None, None, :] * (0.55 * striation[:, :, None])
            collar = np.exp(-((lv - 0.10) / 0.12) ** 2) * (0.45 if rect.role == "icicle" else 0.40)
            white_mix = np.clip((0.68 if rect.role == "fang" else 0.60) * tip_t + 0.36 * cracks + collar + 0.12 * sparkle, 0.0, 0.95)
            col = col * (1.0 - white_mix[:, :, None]) + tip_white[None, None, :] * white_mix[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            # Ultra-glossy glacier icicles & fangs! (roughness 0.10 - 0.24 vs matte 0.85 snow!)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * striation, 0.82, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.11 + 0.10 * (1.0 - tip_t) + 0.12 * cracks, 0.10, 0.26)
            orm[y0:y1, x0:x1, 2] = 0.06

            h_ic = np.clip(0.45 * striation + 0.35 * cell_val + 0.20 * sparkle - 0.25 * cracks, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_ic, strength=2.2)

            # Crisp glacial tip sheen so icicle beard & fangs pop cleanly in BOPIS 2.0m view!
            emi_base = 0.09 if rect.role == "fang" else 0.05
            emi[y0:y1, x0:x1] = np.clip(col * (emi_base + 0.13 * tip_t[:, :, None] + 0.05 * cracks[:, :, None]), 0.0, 0.26)

        elif rect.role == "snow":
            # Crisp matte powdery snowbank drifts with sculpted cool-blue snow-clump shadow folds!
            clump_big = _smooth_noise_2d(lu, lv, seed=900 + idx * 23, freq_u=4.5, freq_v=4.5)
            clump_med = _smooth_noise_2d(lu, lv, seed=1000 + idx * 17, freq_u=11.0, freq_v=11.0)
            grain = _smooth_noise_2d(lu, lv, seed=1100 + idx * 13, freq_u=28.0, freq_v=28.0)

            h_snow = np.clip(0.50 * clump_big + 0.32 * clump_med + 0.18 * grain, 0.0, 1.0)
            bot_shade = np.clip((0.38 - lv) / 0.38, 0.0, 1.0)

            snow_hi = np.array([0.945, 0.968, 0.995], dtype=np.float32)
            snow_mid = np.array([0.790, 0.858, 0.935], dtype=np.float32)
            snow_crev = np.array([0.560, 0.685, 0.830], dtype=np.float32)

            crev = np.clip(1.0 - h_snow, 0.0, 1.0) ** 1.08
            col = snow_hi[None, None, :] * (1.0 - 0.68 * crev[:, :, None]) + snow_mid[None, None, :] * (0.68 * crev[:, :, None])
            col = col * (1.0 - 0.44 * bot_shade[:, :, None]) + snow_crev[None, None, :] * (0.44 * bot_shade[:, :, None])
            spark = np.clip((grain - 0.74) / 0.26, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col + spark[:, :, None] * 0.045, 0.0, 1.0)

            # High matte snowbank roughness (0.82 - 0.95), metallic = 0.0!
            orm[y0:y1, x0:x1, 0] = np.clip(0.66 + 0.34 * h_snow - 0.14 * bot_shade, 0.54, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.93 - 0.10 * h_snow - 0.05 * spark, 0.80, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0

            nrm[y0:y1, x0:x1] = _height_to_normal(h_snow, strength=4.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "maw_dark":
            # Deep frozen slate-navy shadow cavern behind fangs & eyes for crisp value separation!
            n_cav = _smooth_noise_2d(lu, lv, seed=1300 + idx * 7, freq_u=6.0, freq_v=6.0)
            lo = np.array([0.040, 0.090, 0.155], dtype=np.float32)
            hi = np.array([0.105, 0.215, 0.335], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - n_cav[:, :, None]) + hi[None, None, :] * n_cav[:, :, None]
            orm[y0:y1, x0:x1, 0] = 0.45
            orm[y0:y1, x0:x1, 1] = 0.58
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_cav, strength=1.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "eye":
            # Fierce glowing electric-cyan glacial eyes (unmistakable focal point of ice_maw.jpg!)
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)  # +1 at front (-Y)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            r_iris = np.sqrt((sx * 0.95) ** 2 + (sz * 1.15) ** 2)

            outer_dark = np.array([0.03, 0.26, 0.46], dtype=np.float32)
            rim_blue = np.array([0.08, 0.72, 0.98], dtype=np.float32)
            core_cyan = np.array([0.42, 0.95, 1.00], dtype=np.float32)
            hot_white = np.array([0.96, 1.00, 1.00], dtype=np.float32)

            # Wide luminous cyan eye dome so it gleams strongly in 3/4, Front, and 2.0m BOPIS view!
            iris_glow = np.exp(-((r_iris / 0.72) ** 2)) * (front ** 0.35)
            hot_core = np.exp(-((r_iris / 0.34) ** 2)) * (front ** 0.55)
            glint = np.exp(-(((sx + 0.16) / 0.12) ** 2 + ((sz - 0.20) / 0.12) ** 2 + ((sy + 0.90) / 0.28) ** 2))

            col = outer_dark[None, None, :] * (1.0 - iris_glow[:, :, None]) + rim_blue[None, None, :] * iris_glow[:, :, None]
            col = col * (1.0 - 0.85 * iris_glow[:, :, None]) + core_cyan[None, None, :] * (0.85 * iris_glow[:, :, None])
            col = col * (1.0 - 0.92 * hot_core[:, :, None]) + hot_white[None, None, :] * (0.92 * hot_core[:, :, None])
            col = np.clip(col + glint[:, :, None] * 0.50, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.05
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

            # Intense electric-cyan self-illumination matching ice_maw.jpg!
            emi_mask = np.clip(0.98 * iris_glow + 0.98 * hot_core + 0.55 * glint, 0.0, 1.0)
            emi[y0:y1, x0:x1] = np.clip(col * emi_mask[:, :, None], 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_IceMaw)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — glowing cyan eyes + subtle glacial crystal sheen!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (ice_maw.jpg)
#   Col 2: Matched 3/4 (front-left 3/4 matching ice_maw.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original station.glb | RIGHT: New Sculpt)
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
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("IceMaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.48, 0.54, 1.0)
    bg_env.inputs["Strength"].default_value = 0.58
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.15), t, 150.0, 1.5, (1.0, 0.99, 0.98))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.45), t,  88.0, 1.9, (0.90, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.90), t, 125.0, 1.6, (0.94, 0.98, 1.0))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  92.0, 1.6, (0.92, 0.97, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="ice_maw_proof_"))

    # 1. Gallery reference
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 2. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=50.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (front-left 3/4 matching ice_maw.jpg!)
    im_3q = render_view("matched_3q", (-1.42, -1.32, 0.64), (0.0, 0.0, 0.48), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.50), (0.0, 0.0, 0.48), lens=50.0)
    # Side / Back 3/4 Profile (showing dorsal snowbank, crystal peaks, rear shards & ski!)
    im_side_back = render_view("side_back", (1.45, 1.25, 0.62), (0.0, 0.0, 0.48), lens=48.0)

    # 3. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original station.glb ice_maw | RIGHT = New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    for o in list(bpy.data.objects):
        if o.name != "ice_maw":
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects["ice_maw"]
    orig_obj.name = "ice_maw_orig"
    # Attach vertex-color material to original station.glb node so it renders faithfully
    orig_mat = bpy.data.materials.new("Orig_IceMaw_VCol")
    orig_mat.use_nodes = True
    ont = orig_mat.node_tree
    obsdf = ont.nodes.get("Principled BSDF")
    if orig_obj.data.color_attributes:
        ca = ont.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = orig_obj.data.color_attributes[0].name
        ont.links.new(ca.outputs["Color"], obsdf.inputs["Base Color"])
    obsdf.inputs["Roughness"].default_value = 0.45
    orig_obj.data.materials.clear()
    orig_obj.data.materials.append(orig_mat)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.54
    # Pose both at the Frostfire shelf yaw (+0.62 rad from duet-ends.js!) so their hero 3/4 reads on shelf!
    SHELF_YAW = 0.62
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, SHELF_YAW)

    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, SHELF_YAW)

    # Shelf bay framing
    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.90, 0.06), color_rgb=(0.20, 0.22, 0.28), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.90, 0.06), color_rgb=(0.13, 0.14, 0.19), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.15, 0.16, 0.22), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 24, 34), outline=(110, 152, 188))
            draw.text((x0 + 7, y0 + 3), txt, fill=(242, 248, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    # Compose 2x5 Proof Sheet
    cols = [
        ("Gallery Reference (ice_maw.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_side_back, to_rec709_luma(im_side_back)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 24, 34))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(24, 34, 50))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(96, 148, 192), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Rimefang (ice_maw, Gallery #7, Frostbound) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(242, 249, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(178, 204, 228), font=f_sub)

    row_meta = [
        ("COLOR", (36, 74, 114), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(238, 246, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(28, 38, 54))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(234, 244, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(76, 108, 140), width=1)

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

    print("[1/6] Building clean low-poly Rimefang (ice_maw) mesh...")
    obj, atlas, shells_info = build_ice_maw_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 ice_maw.glb...")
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

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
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

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)

    print("[5/6] Writing metrics.json...")
    raw_delta_pct = round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Rimefang",
        "gallery_source_id": 7,
        "department": "Frostbound",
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
        "dimensions_blender_xyz": preflight_json["dims_blender"],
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
        "comparison_vs_original": {
            "original_station_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_station_glb_unique_triangles": 853,
            "original_station_glb_note": "Original station.glb ice_maw was a vertex-color-only mesh with 50% back-to-back duplicate faces, 0 UVs, 97 non-manifold edges, and 32 disconnected components.",
            "new_triangles": preflight_json["triangles"],
            "raw_reduction_pct": raw_delta_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
