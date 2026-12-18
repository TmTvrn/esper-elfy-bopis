#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Polewrack (polewrack, Gallery #238, Signal, `scenery/loop.glb`)

Bipolar magnetic arch-beast: a thick horseshoe-arched slab of raw sinewy crimson flesh clad along
its entire dorsal ridge in segmented, riveted, rusted-iron armor plates bristling with twin rows of
forged iron spikes, terminating at the front (-Y) in twin faceted glowing magnetic poles —
ELECTRIC BLUE on the left (-X) with blue-veined energy creeping backward, and FIERY CRIMSON RED
on the right (+X) with dark-fissured red energy creeping backward — braced on 4 angular splayed
quadruped legs with riveted knee cuffs and flared truncated-pyramid iron hooves grounded on Z=0.0.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `polewrack`:
  - Target budget: ~1,400–2,200 tris (clean single-draw-call replacement for 1,526-tri loop.glb node)
  - 1 OPAQUE PBR material (`M_Polewrack`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "polewrack"
  - Extras: {"model": "polewrack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/polewrack"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/polewrack.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "polewrack"
DISPLAY_NAME = "Polewrack"
GALLERY_ID = 238
COLLECTION = "Signal"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Polewrack"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1526
ORIG_PACKED_TRIS = 1526
ORIG_MAX_M = 0.469
ORIG_DIMS_BLENDER = [1.0, 0.896756, 0.894467]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >= 14px Gutters for 6px Dilation)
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


def build_grid_rects(
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0070,
    meta_fn=None,
) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        meta = {"index": i}
        if meta_fn is not None:
            meta.update(meta_fn(i))
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], pad_px: int = 6):
    """Verify every pair of UV islands has zero overlap even AFTER pad_px dilation!"""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - pad_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - pad_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + pad_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        ni, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            nj, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and bx0 < ax1 and ay0 < by1 and by0 < ay1:
                raise AssertionError(
                    f"Dilated UV gutter overlap ({pad_px}px) between {ni} {(ax0,ay0,ax1,ay1)} and {nj} {(bx0,by0,bx1,by1)}"
                )


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Outward-Wound, Zero Repeated Edges)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        """Assert EVERY undirected edge has exactly 2 incident faces with OPPOSITE directions."""
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(
        self, name: str, role: str, local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect, smooth_flags: list[bool] | bool = False,
    ):
        self._verify_consistent_manifold(name, local_tris)

        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has degenerate/zero volume ({vol})!"

        # Flat-sole outward cap check: any face strictly on z == 0.0 must face -Z!
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            if abs(va.z) < 1e-6 and abs(vb.z) < 1e-6 and abs(vc.z) < 1e-6:
                n = (vb - va).cross(vc - va)
                assert n.z < -1e-12, f"Shell {name} has inward flat-sole cap (nz={n.z})!"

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

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_ring_stack(
        self, name: str, role: str, rings: list[list[Vector]],
        start_cap: Vector, end_cap: Vector, rect: AtlasRect,
        side_smooth: bool = True, cap_smooth: bool = False,
        uv_along_u: bool = True,
    ):
        """
        Generic watertight closed convex-section ring stack with guaranteed consistent
        manifold edge directions and disjoint non-overlapping UV strips + end-cap fans.
        """
        n_rings = len(rings)
        n_seg = len(rings[0])
        assert n_rings >= 2 and n_seg >= 3

        verts = [Vector(start_cap)]
        ring_ids = []
        for ring in rings:
            assert len(ring) == n_seg
            row = []
            for p in ring:
                row.append(len(verts))
                verts.append(Vector(p))
            ring_ids.append(row)
        end_idx = len(verts)
        verts.append(Vector(end_cap))

        tris, uvs, sm = [], [], []

        def map_st(s_val, t_val):
            return (s_val, t_val) if uv_along_u else (t_val, s_val)

        # Start cap (s = 0.02 -> 0.08): side ring 0 uses r0[j] -> r0[jn], so start cap uses r0[jn] -> r0[j]
        r0 = ring_ids[0]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((0, r0[jn], r0[j]))
            uvs.append((map_st(0.02, 0.5 * (t0 + t1)), map_st(0.08, t1), map_st(0.08, t0)))
            sm.append(cap_smooth)

        # Side walls (s = 0.08 -> 0.92)
        for ri in range(n_rings - 1):
            sa = 0.08 + 0.84 * (ri / (n_rings - 1))
            sb = 0.08 + 0.84 * ((ri + 1) / (n_rings - 1))
            ra, rb = ring_ids[ri], ring_ids[ri + 1]
            for j in range(n_seg):
                jn = (j + 1) % n_seg
                t0 = 0.02 + 0.96 * (j / n_seg)
                t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append((map_st(sa, t0), map_st(sa, t1), map_st(sb, t1)))
                sm.append(side_smooth)
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append((map_st(sa, t0), map_st(sb, t1), map_st(sb, t0)))
                sm.append(side_smooth)

        # End cap (s = 0.92 -> 0.98): side last ring uses rl[jn] -> rl[j], so end cap uses rl[j] -> rl[jn]
        rl = ring_ids[-1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((end_idx, rl[j], rl[jn]))
            uvs.append((map_st(0.98, 0.5 * (t0 + t1)), map_st(0.92, t0), map_st(0.92, t1)))
            sm.append(cap_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_pole_cap(
        self, name: str, role: str, center: Vector, tangent_out: Vector,
        side_vec: Vector, up_vec: Vector, rx: float, rz: float,
        depth_back: float, depth_front: float, rect: AtlasRect,
    ):
        """
        Dedicated beveled octagonal magnetic pole end-cap!
        Maps the FRONT glowing energy face directly to a clean centered octagon in UV space
        (u,v in [0.16..0.84]) and wraps the beveled metallic collar around the outer UV margin
        with ZERO overlap so the glowing energy fissure pattern has razor-sharp pixel resolution!
        """
        # 8-vertex chamfered octagonal cross section (chunky bold pole snout matching polewrack.jpg!)
        profile_2d = [
            ( 0.56,  1.00),  # top-right corner
            ( 1.00,  0.50),  # upper-right shoulder
            ( 1.00, -0.48),  # lower-right jaw
            ( 0.54, -1.00),  # bottom-right bevel
            (-0.54, -1.00),  # bottom-left bevel
            (-1.00, -0.48),  # lower-left jaw
            (-1.00,  0.50),  # upper-left shoulder
            (-0.56,  1.00),  # top-left corner
        ]
        n_seg = len(profile_2d)

        # 3 rings from back (embedded in arch) -> front bevel lip -> recessed glowing face rim
        ring_specs = [
            (-depth_back,         1.00),  # ring 0: back rim embedded in arch
            ( depth_front * 0.58, 1.04),  # ring 1: bold outer iron bezel rim
            ( depth_front,        0.88),  # ring 2: wide glowing face inner bevel edge!
        ]
        verts = [
            center - tangent_out * (depth_back + 0.015),  # 0: back center cap
            center + tangent_out * (depth_front + 0.006), # 1: front glowing center vertex
        ]
        ring_ids = []
        for dist, sc in ring_specs:
            row = []
            for px, pz in profile_2d:
                p = center + tangent_out * dist + side_vec * (px * rx * sc) + up_vec * (pz * rz * sc)
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        tris, uvs, sm = [], [], []
        def oct_uv(idx, rad):
            px, pz = profile_2d[idx]
            return (0.50 + px * rad, 0.50 + pz * rad)

        # Back cap (placed cleanly in corner mini-octagon centered at (0.09, 0.09), radius 0.06 -> zero overlap!)
        r0 = ring_ids[0]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            th0 = 2.0 * math.pi * (j / n_seg)
            th1 = 2.0 * math.pi * ((j + 1) / n_seg)
            tris.append((0, r0[jn], r0[j]))
            uvs.append((
                (0.09, 0.09),
                (0.09 + 0.055 * math.cos(th1), 0.09 + 0.055 * math.sin(th1)),
                (0.09 + 0.055 * math.cos(th0), 0.09 + 0.055 * math.sin(th0)),
            ))
            sm.append(False)

        # Side collar (r0 -> r1): annulus rad 0.44 -> 0.37
        r1 = ring_ids[1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            a0, b0 = oct_uv(j, 0.44), oct_uv(jn, 0.44)
            a1, b1 = oct_uv(j, 0.37), oct_uv(jn, 0.37)
            tris.append((r0[j], r0[jn], r1[jn])); uvs.append((a0, b0, b1)); sm.append(False)
            tris.append((r0[j], r1[jn], r1[j]));  uvs.append((a0, b1, a1)); sm.append(False)

        # Front chamfer bevel (r1 -> r2): annulus rad 0.37 -> 0.31
        r2 = ring_ids[2]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            a1, b1 = oct_uv(j, 0.37), oct_uv(jn, 0.37)
            a2, b2 = oct_uv(j, 0.31), oct_uv(jn, 0.31)
            tris.append((r1[j], r1[jn], r2[jn])); uvs.append((a1, b1, b2)); sm.append(False)
            tris.append((r1[j], r2[jn], r2[j]));  uvs.append((a1, b2, a2)); sm.append(False)

        # Front glowing pole face (r2 -> center 1): wide inner octagon rad 0.31 -> (0.50, 0.50)!
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            a2, b2 = oct_uv(j, 0.31), oct_uv(jn, 0.31)
            tris.append((1, r2[j], r2[jn]))
            uvs.append(((0.50, 0.50), a2, b2))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_spike(
        self, name: str, role: str, base_center: Vector, axis_dir: Vector,
        base_r: float, length: float, rect: AtlasRect, n_sides: int = 4,
    ):
        """Sharp faceted forged-iron pyramidal dorsal spike (flat-shaded, watertight, outward-wound)."""
        ax = axis_dir.normalized()
        uh = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.85 else Vector((1.0, 0.0, 0.0))
        u = ax.cross(uh).normalized()
        v = ax.cross(u).normalized()

        # Sink base solidly into armor plate so contact is rock-solid
        b_ctr = base_center - ax * (base_r * 0.48)
        tip = base_center + ax * length
        bot_cap = b_ctr - ax * (base_r * 0.25)

        ring = []
        for i in range(n_sides):
            th = 2.0 * math.pi * (i / n_sides) + math.pi * 0.25
            ring.append(b_ctr + (u * math.cos(th) + v * math.sin(th)) * base_r)

        verts = [bot_cap, *ring, tip]
        tip_idx = len(verts) - 1
        tris, uvs = [], []

        # Base cap (outward = -ax)
        for i in range(n_sides):
            inext = (i + 1) % n_sides
            u0, u1 = 0.04 + 0.92 * (i / n_sides), 0.04 + 0.92 * ((i + 1) / n_sides)
            tris.append((0, 1 + inext, 1 + i))
            uvs.append(((0.5 * (u0 + u1), 0.04), (u1, 0.16), (u0, 0.16)))

        # Pyramidal blade facets (outward)
        for i in range(n_sides):
            inext = (i + 1) % n_sides
            u0, u1 = 0.04 + 0.92 * (i / n_sides), 0.04 + 0.92 * ((i + 1) / n_sides)
            tris.append((1 + i, 1 + inext, tip_idx))
            uvs.append(((u0, 0.18), (u1, 0.18), (0.5 * (u0 + u1), 0.96)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_rivet(
        self, name: str, role: str, center: Vector, normal_dir: Vector,
        radius: float, height: float, rect: AtlasRect, n_sides: int = 4,
    ):
        """Chunky faceted rusted-iron bolt/rivet stud embedded into an armor plate."""
        ax = normal_dir.normalized()
        uh = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.85 else Vector((1.0, 0.0, 0.0))
        u = ax.cross(uh).normalized()
        v = ax.cross(u).normalized()

        base = center - ax * (height * 0.70)
        mid = center + ax * (height * 0.55)
        top = center + ax * height

        r0, r1 = [], []
        for i in range(n_sides):
            th = 2.0 * math.pi * (i / n_sides) + math.pi * 0.25
            radial = u * math.cos(th) + v * math.sin(th)
            r0.append(base + radial * radius)
            r1.append(mid + radial * (radius * 0.78))
        self.add_ring_stack(
            name, role, [r0, r1], base - ax * (height * 0.22), top,
            rect, side_smooth=False, cap_smooth=False, uv_along_u=False,
        )

    def add_hoof(
        self, name: str, role: str, foot_xy: tuple[float, float],
        base_r: float, top_r: float, height: float, yaw: float,
        rect: AtlasRect, n_sides: int = 6,
    ):
        """
        Flared truncated-pyramid rusted-iron bell hoof resting STRICTLY flat on Z = 0.000!
        Explicitly verified outward -Z bottom sole winding.
        """
        fx, fy = foot_xy
        ring_defs = [
            (0.000,         base_r * 1.00),  # flat ground sole on Z = 0.000!
            (height * 0.18, base_r * 0.96),  # crisp lower iron lip
            (height * 0.88, top_r * 1.04),   # tapered flared iron bell skirt
            (height * 1.14, top_r * 0.86),   # top collar embedded into ankle
        ]
        rings = []
        for z, rad in ring_defs:
            row = []
            for i in range(n_sides):
                th = yaw + 2.0 * math.pi * (i / n_sides) + math.pi / n_sides
                ct, st = math.cos(th), math.sin(th)
                sx = math.copysign(abs(ct) ** 0.78, ct) * rad
                sy = math.copysign(abs(st) ** 0.78, st) * rad
                row.append(Vector((fx + sx, fy + sy, z)))
            rings.append(row)

        start_cap = Vector((fx, fy, 0.000))               # strictly on Z = 0.000!
        end_cap = Vector((fx, fy, height * 1.25))         # embedded inside ankle
        self.add_ring_stack(
            name, role, rings, start_cap, end_cap,
            rect, side_smooth=False, cap_smooth=False, uv_along_u=False,
        )

    def add_loft_tube(
        self, name: str, role: str, points: list[Vector], radii: list[tuple[float, float]],
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = True, cap_scale: float = 0.72, super_power: float = 1.0,
    ):
        """Parallel-transported closed lofted tube along arbitrary 3D centerline."""
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()
                if t.length < 1e-6:
                    t = pts[i + 1] - pts[i]
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.92:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, npv, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ npv).normalized()
            else:
                ni = npv.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        def ring_at(pt, ni, bi, rx, ry, sc=1.0):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx * sc
                py = math.copysign(abs(st) ** super_power, st) * ry * sc
                row.append(pt + ni * px + bi * py)
            return row

        rings = []
        ts, ns, bs = frames[0]
        rxs, rys = rxy[0]
        rms = 0.5 * (rxs + rys)
        rings.append(ring_at(pts[0] - ts * (rms * 0.25), ns, bs, rxs, rys, cap_scale))
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings.append(ring_at(pts[i], ni, bi, rxy[i][0], rxy[i][1], 1.0))
        te, ne, be = frames[-1]
        rxe, rye = rxy[-1]
        rme = 0.5 * (rxe + rye)
        rings.append(ring_at(pts[-1] + te * (rme * 0.25), ne, be, rxe, rye, cap_scale))

        start_cap = pts[0] - ts * (rms * 0.50)
        end_cap = pts[-1] + te * (rme * 0.50)
        self.add_ring_stack(
            name, role, rings, start_cap, end_cap,
            rect, side_smooth=side_smooth, cap_smooth=False, uv_along_u=True,
        )


# ---------------------------------------------------------------------------
# Horseshoe Arch Centerline Evaluator (s in [-1.0 (Blue -X) .. 0.0 (Crown +Y) .. +1.0 (Red +X)])
# ---------------------------------------------------------------------------
# Steep, dramatic hunched horseshoe arch matching polewrack.jpg:
# High rear crown (+Y, z=0.735) diving boldly forward into twin heavy octagonal poles (-Y, z=0.355)!
ARCH_CTRL = [
    # (s,     x,      y,      z,     rx,    rz)
    (-1.00, -0.265, -0.395, 0.355, 0.104, 0.108),  # Blue pole tip (-X, -Y)
    (-0.85, -0.285, -0.265, 0.425, 0.106, 0.112),  # Blue pole neck
    (-0.66, -0.320, -0.090, 0.525, 0.112, 0.120),  # Left front shoulder
    (-0.44, -0.315,  0.115, 0.635, 0.114, 0.122),  # Left rear haunch
    (-0.22, -0.190,  0.265, 0.710, 0.114, 0.118),  # Left crown bend
    ( 0.00,  0.000,  0.315, 0.735, 0.112, 0.115),  # High rear crown apex (+Y)
    ( 0.22,  0.190,  0.265, 0.710, 0.114, 0.118),  # Right crown bend
    ( 0.44,  0.315,  0.115, 0.635, 0.114, 0.122),  # Right rear haunch
    ( 0.66,  0.320, -0.090, 0.525, 0.112, 0.120),  # Right front shoulder
    ( 0.85,  0.285, -0.265, 0.425, 0.106, 0.112),  # Red pole neck
    ( 1.00,  0.265, -0.395, 0.355, 0.104, 0.108),  # Red pole tip (+X, -Y)
]


def _catmull_rom(p0, p1, p2, p3, t):
    t2 = t * t
    t3 = t2 * t
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * t
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
    )


def eval_arch(s: float):
    """Smooth Catmull-Rom interpolation along the horseshoe arch for s in [-1, 1]."""
    s = max(-1.0, min(1.0, float(s)))
    ss = [c[0] for c in ARCH_CTRL]
    vals = [np.array(c[1:], dtype=np.float64) for c in ARCH_CTRL]
    idx = 0
    for i in range(len(ss) - 1):
        if ss[i] <= s <= ss[i + 1]:
            idx = i
            break
    t = (s - ss[idx]) / max(1e-9, ss[idx + 1] - ss[idx])
    p0 = vals[max(0, idx - 1)]
    p1 = vals[idx]
    p2 = vals[min(len(vals) - 1, idx + 1)]
    p3 = vals[min(len(vals) - 1, idx + 2)]
    res = _catmull_rom(p0, p1, p2, p3, t)
    return Vector((res[0], res[1], res[2])), float(res[3]), float(res[4])


def eval_arch_frame(s: float):
    """
    Returns (pos, rx, rz, tangent, side_out, dorsal_up) at arch parameter s in [-1, 1].
    `tangent` points from Blue (-1) -> Red (+1).
    `dorsal_up` points upward/outward along the spiked armor ridge!
    `side_out` points horizontally outward from the horseshoe center!
    """
    eps = 0.008
    p, rx, rz = eval_arch(s)
    pm, _, _ = eval_arch(max(-1.0, s - eps))
    pp, _, _ = eval_arch(min(1.0, s + eps))
    T = (pp - pm).normalized()

    world_up = Vector((0.0, 0.0, 1.0))
    radial_xy = Vector((p.x, p.y + 0.10, 0.0))
    if radial_xy.length > 1e-4:
        radial_xy.normalize()
    up_blend = (world_up * 0.90 + radial_xy * 0.18).normalized()

    U = (up_blend - T * up_blend.dot(T)).normalized()
    S = T.cross(U).normalized()
    to_out = Vector((p.x, p.y + 0.15, 0.0))
    if to_out.length > 1e-4 and S.dot(to_out) < 0.0:
        S = -S
    return p, rx, rz, T, S, U


# ---------------------------------------------------------------------------
# Build Polewrack Geometry + Deterministic Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_polewrack_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >= 14px Gutters for 6px Dilation!) ===
    r_arch = reg(AtlasRect("arch_flesh",    "arch_flesh",    0.012, 0.625, 0.490, 0.988))
    r_blue = reg(AtlasRect("pole_cap_blue", "pole_cap_blue", 0.506, 0.625, 0.739, 0.988))
    r_red  = reg(AtlasRect("pole_cap_red",  "pole_cap_red",  0.755, 0.625, 0.988, 0.988))

    plate_rects = build_grid_rects(
        "armor_plate", "armor_plate", 9, cols=5, rows=2,
        u0=0.012, v0=0.345, u1=0.988, v1=0.609, pad=0.0070,
        meta_fn=lambda i: {"arch_t": i / 8.0},
    )
    atlas.extend(plate_rects)

    lm_rects = build_grid_rects(
        "limb", "limb_placeholder", 16, cols=8, rows=2,
        u0=0.012, v0=0.165, u1=0.988, v1=0.329, pad=0.0070,
    )
    leg_rects = lm_rects[0:4]
    hoof_rects = lm_rects[4:8]
    cuff_rects = lm_rects[8:12]
    tendon_rects = lm_rects[12:16]
    for i, r in enumerate(leg_rects):
        r.name, r.role, r.meta = f"leg_{i}", "leg_limb", {"index": i, "side": -1 if i % 2 == 0 else 1}
    for i, r in enumerate(hoof_rects):
        r.name, r.role, r.meta = f"hoof_{i}", "iron_hoof", {"index": i}
    for i, r in enumerate(cuff_rects):
        r.name, r.role, r.meta = f"knee_cuff_{i}", "knee_cuff", {"index": i}
    for i, r in enumerate(tendon_rects):
        r.name, r.role, r.meta = f"tendon_{i}", "flesh_tendon", {"index": i, "side": -1 if i < 2 else 1}
    atlas.extend(lm_rects)

    accent_rects = build_grid_rects(
        "accent", "accent", 34, cols=12, rows=3,
        u0=0.012, v0=0.012, u1=0.988, v1=0.149, pad=0.0068,
    )
    spike_rects = accent_rects[0:20]
    rivet_rects = accent_rects[20:34]
    for i, r in enumerate(spike_rects):
        r.name, r.role, r.meta = f"spike_{i}", "iron_spike", {"index": i}
    for i, r in enumerate(rivet_rects):
        r.name, r.role, r.meta = f"rivet_{i}", "iron_rivet", {"index": i}
    atlas.extend(accent_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    # -----------------------------------------------------------------------
    # 1. MAIN HORSESHOE SINEWY FLESH ARCH CORE (15 Stations, Muscular Octagonal Profile)
    # -----------------------------------------------------------------------
    flesh_profile_2d = [
        ( 0.58,  0.94),  # 0: top-outer bevel
        ( 1.02,  0.46),  # 1: upper-outer exposed muscular flank!
        ( 0.98, -0.44),  # 2: lower-outer flank
        ( 0.50, -0.96),  # 3: bottom-outer belly
        (-0.50, -0.96),  # 4: bottom-inner belly
        (-0.98, -0.44),  # 5: lower-inner flank
        (-1.02,  0.46),  # 6: upper-inner exposed muscular flank!
        (-0.58,  0.94),  # 7: top-inner bevel
    ]
    n_arch_st = 15
    s_vals = np.linspace(-0.96, 0.96, n_arch_st)
    arch_rings = []
    for si, sv in enumerate(s_vals):
        p, rx, rz, T, S, U = eval_arch_frame(sv)
        ripple = 1.0 + 0.032 * math.sin(sv * 11.0)
        row = []
        for j, (px, pz) in enumerate(flesh_profile_2d):
            belly_pinch = 0.86 if (pz < -0.5 and abs(sv) < 0.45) else 1.0
            pt = p + S * (px * rx * ripple) + U * (pz * rz * belly_pinch)
            row.append(pt)
        arch_rings.append(row)

    p_b, rx_b, rz_b, T_b, S_b, U_b = eval_arch_frame(-0.98)
    p_r, rx_r, rz_r, T_r, S_r, U_r = eval_arch_frame( 0.98)
    mb.add_ring_stack(
        "arch_flesh", "arch_flesh", arch_rings,
        start_cap=p_b - T_b * 0.025, end_cap=p_r + T_r * 0.025,
        rect=r_arch, side_smooth=True, cap_smooth=False, uv_along_u=True,
    )

    # -----------------------------------------------------------------------
    # 2. TWIN GLOWING MAGNETIC POLE END-CAPS (BLUE -X LEFT, RED +X RIGHT)
    # -----------------------------------------------------------------------
    p_blue, rx_bl, rz_bl, T_bl, S_bl, U_bl = eval_arch_frame(-0.985)
    mb.add_pole_cap(
        "pole_cap_blue", "pole_cap_blue",
        center=p_blue, tangent_out=-T_bl, side_vec=S_bl, up_vec=U_bl,
        rx=rx_bl * 1.12, rz=rz_bl * 1.12,
        depth_back=0.055, depth_front=0.052, rect=r_blue,
    )

    p_red, rx_rd, rz_rd, T_rd, S_rd, U_rd = eval_arch_frame(0.985)
    mb.add_pole_cap(
        "pole_cap_red", "pole_cap_red",
        center=p_red, tangent_out=T_rd, side_vec=S_rd, up_vec=U_rd,
        rx=rx_rd * 1.12, rz=rz_rd * 1.12,
        depth_back=0.055, depth_front=0.052, rect=r_red,
    )

    # -----------------------------------------------------------------------
    # 3. NINE SEGMENTED RIVETED RUSTED-IRON DORSAL ARMOR PLATES (CRISP SPINE CARAPACE!)
    # -----------------------------------------------------------------------
    # Sits crisply across the TOP ~40% of the arch (exposing the raw sinewy crimson flanks
    # and glowing blue/red veins below, just like polewrack.jpg!), with its bottom embedded
    # cleanly inside the muscular core!
    armor_profile_2d = [
        ( 0.56,  1.14),  # top-outer crest edge
        ( 1.02,  0.74),  # outer beveled armor rim
        ( 0.88,  0.42),  # outer skirt tucked cleanly into upper flesh flank!
        (-0.84,  0.42),  # inner skirt tucked cleanly into upper flesh flank!
        (-0.98,  0.74),  # inner beveled armor rim
        (-0.56,  1.14),  # top-inner crest edge
    ]
    plate_spans = [
        (-0.97, -0.76, 1.03),  # 0: Blue pole collar armor
        (-0.78, -0.55, 1.06),  # 1: Left front flank plate
        (-0.57, -0.34, 1.04),  # 2: Left mid-haunch plate
        (-0.36, -0.13, 1.07),  # 3: Left upper crown plate
        (-0.15,  0.15, 1.10),  # 4: Central hero crown keystone plate!
        ( 0.13,  0.36, 1.07),  # 5: Right upper crown plate
        ( 0.34,  0.57, 1.04),  # 6: Right mid-haunch plate
        ( 0.55,  0.78, 1.06),  # 7: Right front flank plate
        ( 0.76,  0.97, 1.03),  # 8: Red pole collar armor
    ]
    for pi, (s0, s1, h_boost) in enumerate(plate_spans):
        smid = 0.5 * (s0 + s1)
        s_list = [s0, smid, s1]
        p_rings = []
        for si, sv in enumerate(s_list):
            p, rx, rz, T, S, U = eval_arch_frame(sv)
            edge_sc = 0.96 if si in (0, 2) else 1.01
            # Pole collar plates (0 and 8) wrap slightly further around the snout sides like polewrack.jpg!
            side_drop = 0.24 if pi in (0, 8) else 0.42
            row = []
            for j, (px, pz) in enumerate(armor_profile_2d):
                pz_eff = side_drop if j in (2, 3) else pz
                pt = p + S * (px * rx * edge_sc) + U * (pz_eff * rz * h_boost * edge_sc)
                row.append(pt)
            p_rings.append(row)

        p0, _, rz0, T0, _, U0 = eval_arch_frame(s0)
        p1, _, rz1, T1, _, U1 = eval_arch_frame(s1)
        c0 = p0 + U0 * (rz0 * 0.74 * h_boost) - T0 * 0.006
        c1 = p1 + U1 * (rz1 * 0.74 * h_boost) + T1 * 0.006
        mb.add_ring_stack(
            f"armor_plate_{pi}", "armor_plate", p_rings,
            start_cap=c0, end_cap=c1, rect=plate_rects[pi],
            side_smooth=False, cap_smooth=False, uv_along_u=True,
        )

    # -----------------------------------------------------------------------
    # 4. TWENTY FORGED-IRON PYRAMIDAL DORSAL SPIKES (TALLER, SHARPER CROWN SILHOUETTE!)
    # -----------------------------------------------------------------------
    spike_specs = [
        # (s,    lat_offset, tilt_out, base_r, length)
        (-0.82,  0.46,  0.34, 0.025, 0.108),  # 0: Blue outer-front
        (-0.74, -0.40, -0.24, 0.023, 0.098),  # 1: Blue inner-front
        (-0.62,  0.50,  0.36, 0.029, 0.130),  # 2: Left shoulder outer
        (-0.52, -0.42, -0.24, 0.026, 0.114),  # 3: Left shoulder inner
        (-0.40,  0.50,  0.32, 0.032, 0.145),  # 4: Left haunch outer
        (-0.30, -0.40, -0.22, 0.028, 0.128),  # 5: Left haunch inner
        (-0.18,  0.44,  0.24, 0.034, 0.155),  # 6: Left crown outer
        (-0.10, -0.36, -0.18, 0.031, 0.145),  # 7: Left crown inner
        ( 0.00,  0.34,  0.16, 0.036, 0.165),  # 8: Central crown hero spike!
        ( 0.04, -0.38, -0.20, 0.031, 0.140),  # 9: Central crown twin
        ( 0.16,  0.44,  0.24, 0.034, 0.155),  # 10: Right crown outer
        ( 0.24, -0.40, -0.22, 0.029, 0.132),  # 11: Right crown inner
        ( 0.36,  0.52,  0.34, 0.033, 0.148),  # 12: Right haunch outer
        ( 0.46, -0.42, -0.24, 0.027, 0.120),  # 13: Right haunch inner
        ( 0.56,  0.54,  0.38, 0.034, 0.152),  # 14: Right shoulder hero outer!
        ( 0.66, -0.40, -0.26, 0.027, 0.118),  # 15: Right shoulder inner
        ( 0.74,  0.50,  0.36, 0.030, 0.135),  # 16: Red front outer
        ( 0.84, -0.38, -0.24, 0.024, 0.104),  # 17: Red front inner
        # Two outer shoulder spur spikes (matches polewrack.jpg right flank!)
        (-0.48,  0.84,  0.68, 0.026, 0.112),  # 18: Left flank spur
        ( 0.48,  0.84,  0.68, 0.027, 0.118),  # 19: Right flank spur
    ]
    for si, (sv, lat, tilt, br, slen) in enumerate(spike_specs):
        p, rx, rz, T, S, U = eval_arch_frame(sv)
        z_h = 1.05 if abs(lat) < 0.7 else 0.72
        base_pt = p + S * (lat * rx) + U * (z_h * rz)
        axis = (U + S * tilt).normalized()
        mb.add_spike(
            f"spike_{si}", "iron_spike", base_pt, axis,
            base_r=br, length=slen, rect=spike_rects[si], n_sides=4,
        )

    # -----------------------------------------------------------------------
    # 5. FOURTEEN HERO RAISED IRON RIVET BOLTS ON POLE COLLARS, CROWN & PLATES
    # -----------------------------------------------------------------------
    rivet_specs = [
        (-0.91,  0.90, 0.68,  0.80, 0.60, 0.017, 0.013),  # 0: Blue outer collar bolt
        (-0.91, -0.88, 0.68, -0.80, 0.60, 0.016, 0.012),  # 1: Blue inner collar bolt
        (-0.84,  0.36, 1.13,  0.18, 0.98, 0.015, 0.011),  # 2: Blue top deck bolt
        ( 0.91,  0.90, 0.68,  0.80, 0.60, 0.018, 0.014),  # 3: Red outer collar hero bolt!
        ( 0.91, -0.88, 0.68, -0.80, 0.60, 0.016, 0.012),  # 4: Red inner collar bolt
        ( 0.84,  0.36, 1.13,  0.18, 0.98, 0.015, 0.011),  # 5: Red top deck bolt
        (-0.60,  0.94, 0.64,  0.86, 0.50, 0.015, 0.012),  # 6
        (-0.34,  0.94, 0.66,  0.86, 0.50, 0.015, 0.012),  # 7
        (-0.12,  0.94, 0.70,  0.84, 0.54, 0.015, 0.012),  # 8
        ( 0.12,  0.94, 0.70,  0.84, 0.54, 0.015, 0.012),  # 9
        ( 0.34,  0.94, 0.66,  0.86, 0.50, 0.015, 0.012),  # 10
        ( 0.60,  0.94, 0.64,  0.86, 0.50, 0.015, 0.012),  # 11
        (-0.08,  0.00, 1.17,  0.00, 1.00, 0.014, 0.011),  # 12
        ( 0.08,  0.00, 1.17,  0.00, 1.00, 0.014, 0.011),  # 13
    ]
    for ri, (sv, lat, zh, ns, nu, rad, hgt) in enumerate(rivet_specs):
        p, rx, rz, T, S, U = eval_arch_frame(sv)
        pos = p + S * (lat * rx) + U * (zh * rz)
        nrm = (S * ns + U * nu).normalized()
        mb.add_rivet(
            f"rivet_{ri}", "iron_rivet", pos, nrm,
            radius=rad, height=hgt, rect=rivet_rects[ri], n_sides=4,
        )

    # -----------------------------------------------------------------------
    # 6. FOUR SPLAYED BENT QUADRUPED LEGS, RIVETED KNEE CUFFS & FLARED IRON HOOVES
    # -----------------------------------------------------------------------
    leg_defs = [
        # (idx, name, hip_s, hip_lat, knee_xyz, foot_xy, hoof_yaw, is_rear)
        (0, "leg_fl", -0.80, 0.45, (-0.390, -0.275, 0.245), (-0.365, -0.285),  0.30, False),
        (1, "leg_fr",  0.80, 0.45, ( 0.390, -0.275, 0.245), ( 0.365, -0.285), -0.30, False),
        (2, "leg_rl", -0.42, 0.56, (-0.455,  0.305, 0.325), (-0.400,  0.255),  0.45, True),
        (3, "leg_rr",  0.42, 0.56, ( 0.455,  0.305, 0.325), ( 0.400,  0.255), -0.45, True),
    ]
    for idx, lname, hip_s, hip_lat, k_xyz, f_xy, h_yaw, is_rear in leg_defs:
        hp, hrx, hrz, hT, hS, hU = eval_arch_frame(hip_s)
        hip_pt = hp + hS * (hip_lat * hrx) - hU * (0.35 * hrz)
        knee_pt = Vector(k_xyz)
        ankle_pt = Vector((f_xy[0], f_xy[1], 0.090))

        mid_upper = hip_pt.lerp(knee_pt, 0.52) + Vector((0.0, 0.0, 0.012))
        mid_lower = knee_pt.lerp(ankle_pt, 0.52)
        leg_pts = [hip_pt, mid_upper, knee_pt, mid_lower, ankle_pt]
        if is_rear:
            leg_rads = [(0.056, 0.052), (0.047, 0.043), (0.044, 0.042), (0.036, 0.035), (0.032, 0.032)]
        else:
            leg_rads = [(0.052, 0.048), (0.044, 0.041), (0.042, 0.040), (0.035, 0.034), (0.031, 0.031)]

        mb.add_loft_tube(
            lname, "leg_limb", leg_pts, leg_rads, n_seg=6,
            rect=leg_rects[idx], up_hint=(0.0, -1.0, 0.0),
            side_smooth=True, cap_scale=0.72, super_power=0.82,
        )

        mb.add_hoof(
            f"hoof_{idx}", "iron_hoof", f_xy,
            base_r=0.070, top_r=0.036, height=0.098, yaw=h_yaw,
            rect=hoof_rects[idx], n_sides=6,
        )

        cuff_pts = [
            hip_pt.lerp(knee_pt, 0.72),
            knee_pt + Vector((math.copysign(0.010, k_xyz[0]), 0.006 if is_rear else -0.006, 0.004)),
            knee_pt.lerp(ankle_pt, 0.30),
        ]
        cuff_rads = [(0.046, 0.044), (0.053, 0.051), (0.042, 0.040)]
        mb.add_loft_tube(
            f"knee_cuff_{idx}", "knee_cuff", cuff_pts, cuff_rads, n_seg=6,
            rect=cuff_rects[idx], up_hint=(0.0, -1.0, 0.0),
            side_smooth=False, cap_scale=0.76, super_power=0.72,
        )

    # -----------------------------------------------------------------------
    # 7. FOUR SCULPTED ROPY INNER-ARCH MUSCLE TENDON CORDS (ORGANIC UNDERBELLY DETAIL)
    # -----------------------------------------------------------------------
    tendon_configs = [
        (0, -0.78, -0.04, -0.48, -0.72, 0.025),
        (1, -0.68,  0.12,  0.46, -0.76, 0.023),
        (2,  0.04,  0.78, -0.48, -0.72, 0.025),
        (3, -0.12,  0.68,  0.46, -0.76, 0.023),
    ]
    for ti, s_a, s_b, lat_s, z_off, rad in tendon_configs:
        t_pts = []
        t_rads = []
        for k in range(5):
            frac = k / 4.0
            sv = s_a + (s_b - s_a) * frac
            p, rx, rz, T, S, U = eval_arch_frame(sv)
            bulge = math.sin(frac * math.pi)
            pt = p + S * (lat_s * rx) + U * ((z_off - 0.16 * bulge) * rz)
            t_pts.append(pt)
            r_cur = rad * (0.72 + 0.45 * bulge)
            t_rads.append((r_cur, r_cur * 0.85))
        mb.add_loft_tube(
            f"tendon_{ti}", "flesh_tendon", t_pts, t_rads, n_seg=5,
            rect=tendon_rects[ti], up_hint=(0.0, 0.0, 1.0),
            side_smooth=True, cap_scale=0.70, super_power=0.95,
        )

    # -----------------------------------------------------------------------
    # Normalize to exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 Painterly PBR Texture Generator (6px UV Gutter Dilation!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=4):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(octaves):
        fu = freq_u * (2 ** oct_i)
        fv = freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2.0 * math.pi * fu * u + p1) * np.cos(2.0 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2.0 * math.pi * (fu * u + fv * v) + p3) * np.sin(2.0 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = 6):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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

    # Faithful polewrack.jpg palette — moody weathered gunmetal-steel plates + warm rust + dark crimson flesh!
    IRON_DARK   = np.array([0.205, 0.195, 0.192], dtype=np.float32)
    IRON_MID    = np.array([0.425, 0.405, 0.392], dtype=np.float32)
    IRON_EDGE   = np.array([0.620, 0.595, 0.570], dtype=np.float32)
    RUST_ORANGE = np.array([0.490, 0.215, 0.088], dtype=np.float32)
    RUST_DARK   = np.array([0.235, 0.095, 0.045], dtype=np.float32)

    FLESH_DEEP  = np.array([0.115, 0.030, 0.032], dtype=np.float32)
    FLESH_MID   = np.array([0.335, 0.098, 0.088], dtype=np.float32)
    SINEW_HI    = np.array([0.520, 0.310, 0.265], dtype=np.float32)

    # Deep, hyper-saturated cobalt blue & blood crimson (stays rich under Khronos PBR Neutral!)
    BLUE_DEEP   = np.array([0.022, 0.048, 0.340], dtype=np.float32)
    BLUE_VIVID  = np.array([0.055, 0.195, 1.000], dtype=np.float32)
    BLUE_HOT    = np.array([0.140, 0.380, 1.000], dtype=np.float32)

    RED_DEEP    = np.array([0.270, 0.014, 0.014], dtype=np.float32)
    RED_VIVID   = np.array([0.940, 0.040, 0.022], dtype=np.float32)
    RED_HOT     = np.array([1.000, 0.115, 0.028], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.24, 0.19, 0.18], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.60
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "arch_flesh":
            # === RAW STRETCHED SINEWY FLESH CORE WITH CREEPING BLUE (-X) & RED (+X) VEINS! ===
            n_big = _smooth_noise_2d(lu, lv, seed=11, freq_u=6.0, freq_v=5.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=23, freq_u=14.0, freq_v=11.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=37, freq_u=28.0, freq_v=24.0, octaves=3)

            strand1 = np.abs(np.sin(2.0 * math.pi * (lv * 9.0 + lu * 1.6 + 0.95 * n_big)))
            strand2 = np.abs(np.sin(2.0 * math.pi * (lv * 15.0 - lu * 2.4 + 0.75 * n_med)))
            sinew = np.clip(1.0 - np.minimum(strand1, strand2) * 3.0, 0.0, 1.0)
            ridge = np.clip(0.55 * sinew + 0.30 * n_med + 0.15 * n_fin, 0.0, 1.0)

            col = FLESH_DEEP[None, None, :] * (1.0 - ridge[:, :, None]) + FLESH_MID[None, None, :] * ridge[:, :, None]
            cord_hi = np.clip((sinew - 0.48) / 0.52, 0.0, 1.0) * (0.55 + 0.45 * n_big)
            col = col * (1.0 - 0.62 * cord_hi[:, :, None]) + SINEW_HI[None, None, :] * (0.62 * cord_hi[:, :, None])

            # Bold electric BLUE branching veins creeping backward from Blue pole (lu < 0.38)!
            blue_zone = np.clip((0.40 - lu) / 0.30, 0.0, 1.0) ** 1.25
            bv1 = np.abs(np.sin(2.0 * math.pi * (lv * 5.5 + lu * 4.5 + 1.35 * n_big)))
            bv2 = np.abs(np.sin(2.0 * math.pi * (lv * 9.5 - lu * 5.2 + 1.05 * n_med)))
            blue_veins = np.clip(1.0 - np.minimum(bv1, bv2) * 3.6, 0.0, 1.0) * blue_zone
            blue_wash = (blue_zone ** 1.7) * 0.58
            col = col * (1.0 - blue_wash[:, :, None]) + BLUE_DEEP[None, None, :] * blue_wash[:, :, None]
            col = col * (1.0 - 0.95 * blue_veins[:, :, None]) + BLUE_VIVID[None, None, :] * (0.95 * blue_veins[:, :, None])

            # Bold fiery RED branching veins & crimson glow creeping backward from Red pole (lu > 0.62)!
            red_zone = np.clip((lu - 0.60) / 0.30, 0.0, 1.0) ** 1.25
            rv1 = np.abs(np.sin(2.0 * math.pi * (lv * 5.5 - lu * 4.5 + 1.35 * n_big)))
            rv2 = np.abs(np.sin(2.0 * math.pi * (lv * 9.5 + lu * 5.2 + 1.05 * n_med)))
            red_veins = np.clip(1.0 - np.minimum(rv1, rv2) * 3.6, 0.0, 1.0) * red_zone
            red_wash = (red_zone ** 1.6) * 0.62
            col = col * (1.0 - red_wash[:, :, None]) + RED_DEEP[None, None, :] * red_wash[:, :, None]
            col = col * (1.0 - 0.95 * red_veins[:, :, None]) + RED_VIVID[None, None, :] * (0.95 * red_veins[:, :, None])

            e_map = (
                BLUE_VIVID[None, None, :] * (blue_veins[:, :, None] * 0.85 + (blue_zone[:, :, None] ** 2.4) * 0.22)
                + RED_VIVID[None, None, :] * (red_veins[:, :, None] * 0.85 + (red_zone[:, :, None] ** 2.4) * 0.22)
            )

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.58 + 0.42 * ridge, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.16 * sinew, 0.28, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * sinew + 0.30 * n_med + 0.15 * n_fin, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(e_map, 0.0, 1.0)

        elif rect.role in ("pole_cap_blue", "pole_cap_red"):
            # === HERO GLOWING MAGNETIC POLE END-CAP + DARK FORGED-IRON BEZEL COLLAR ===
            is_blue = rect.role == "pole_cap_blue"
            dx = (lu - 0.50) / 0.31
            dy = (lv - 0.50) / 0.31
            rad = np.sqrt(dx * dx + dy * dy)
            rad_oct = np.maximum(np.maximum(np.abs(dx), np.abs(dy)), (np.abs(dx) + np.abs(dy)) / 1.52)
            ang = np.arctan2(dy, dx)

            n1 = _smooth_noise_2d(lu, lv, seed=51 if is_blue else 73, freq_u=9.0, freq_v=9.0, octaves=4)
            n2 = _smooth_noise_2d(lu, lv, seed=61 if is_blue else 83, freq_u=18.0, freq_v=18.0, octaves=3)

            # Darker weathered iron bezel collar framing the glowing pole like neon coals!
            rust_m = np.clip((n1 - 0.46) / 0.34, 0.0, 1.0)
            collar_col = (IRON_DARK * 0.85)[None, None, :] * (1.0 - n2[:, :, None]) + (IRON_MID * 0.85)[None, None, :] * n2[:, :, None]
            collar_col = collar_col * (1.0 - 0.55 * rust_m[:, :, None]) + RUST_ORANGE[None, None, :] * (0.55 * rust_m[:, :, None])

            core_mask = np.clip((1.03 - rad_oct) / 0.07, 0.0, 1.0)
            if is_blue:
                f1 = np.abs(np.sin(ang * 5.0 + 2.5 * n1))
                f2 = np.abs(np.sin(ang * 9.0 - rad * 3.8 + 2.2 * n2))
                fissure = np.clip(1.0 - np.minimum(f1, f2) * 3.1, 0.0, 1.0) * np.clip(rad / 0.20, 0.0, 1.0)
                center_hot = np.clip(1.0 - rad * 0.72, 0.0, 1.0) ** 1.35
                c_deep, c_viv, c_hot = BLUE_DEEP, BLUE_VIVID, BLUE_HOT
            else:
                x_cross = np.exp(-((np.abs(np.abs(dx) - np.abs(dy)) * 3.6) ** 2)) * np.clip(1.0 - rad * 0.55, 0.0, 1.0)
                f1 = np.abs(np.sin(ang * 6.0 + rad * 3.0 + 2.2 * n1))
                f2 = np.abs(np.sin(ang * 10.0 - rad * 2.5 + 1.9 * n2))
                fissure = np.clip(1.0 - np.minimum(f1, f2) * 2.8, 0.0, 1.0) * (1.0 - 0.72 * x_cross)
                center_hot = np.clip(0.58 * x_cross + 0.48 * np.clip(1.0 - rad * 0.75, 0.0, 1.0) ** 1.45, 0.0, 1.0)
                c_deep, c_viv, c_hot = RED_DEEP, RED_VIVID, RED_HOT

            rim_dark = np.clip((rad_oct - 0.58) / 0.42, 0.0, 1.0)
            face_col = c_viv[None, None, :] * (1.0 - 0.72 * rim_dark[:, :, None]) + c_deep[None, None, :] * (0.72 * rim_dark[:, :, None])
            face_col = face_col * (1.0 - 0.82 * fissure[:, :, None]) + (c_deep * 0.25)[None, None, :] * (0.82 * fissure[:, :, None])
            face_col = face_col * (1.0 - 0.68 * center_hot[:, :, None]) + c_hot[None, None, :] * (0.68 * center_hot[:, :, None])

            bevel_bleed = np.clip((1.35 - rad_oct) / 0.35, 0.0, 1.0) * (1.0 - core_mask) * (0.38 + 0.42 * n1)
            collar_col = collar_col * (1.0 - 0.48 * bevel_bleed[:, :, None]) + c_viv[None, None, :] * (0.48 * bevel_bleed[:, :, None])

            col = collar_col * (1.0 - core_mask[:, :, None]) + face_col * core_mask[:, :, None]
            e_face = face_col * (0.52 + 0.36 * center_hot[:, :, None]) * (1.0 - 0.70 * fissure[:, :, None])
            e_map = e_face * core_mask[:, :, None] + c_viv[None, None, :] * (bevel_bleed[:, :, None] * 0.35)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * (1.0 - rim_dark * 0.45), 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip((0.52 + 0.26 * rust_m) * (1.0 - core_mask) + 0.26 * core_mask, 0.22, 0.80)
            orm[y0:y1, x0:x1, 2] = np.clip((0.56 - 0.36 * rust_m) * (1.0 - core_mask), 0.0, 0.60)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n2 * (1.0 - core_mask) + 0.45 * (1.0 - fissure) * core_mask, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(e_map, 0.0, 1.0)

        elif rect.role in ("armor_plate", "knee_cuff", "iron_hoof"):
            # === HAMMERED RIVETED WEATHERED-STEEL ARMOR PLATES, KNEE CUFFS & DARK RUSTY HOOVES ===
            arch_t = rect.meta.get("arch_t", 0.5)
            n_big = _smooth_noise_2d(lu, lv, seed=101 + idx * 5, freq_u=5.0, freq_v=5.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=121 + idx * 5, freq_u=12.0, freq_v=12.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=141 + idx * 5, freq_u=26.0, freq_v=26.0, octaves=3)

            edge_u = np.minimum(lu, 1.0 - lu)
            edge_v = np.minimum(lv, 1.0 - lv)
            edge_d = np.minimum(edge_u, edge_v)
            edge_wear = np.clip((0.08 - edge_d) / 0.06, 0.0, 1.0) * (0.45 + 0.55 * n_fin)
            seam_dark = np.clip((0.036 - edge_d) / 0.036, 0.0, 1.0)

            h_iron = np.clip(0.42 * n_big + 0.38 * n_med + 0.20 * n_fin, 0.0, 1.0)
            dark_mult = 0.66 if rect.role == "iron_hoof" else (0.86 if rect.role == "knee_cuff" else 1.0)
            col = (IRON_DARK * dark_mult)[None, None, :] * (1.0 - h_iron[:, :, None]) + (IRON_MID * dark_mult)[None, None, :] * h_iron[:, :, None]
            col = col * (1.0 - 0.44 * edge_wear[:, :, None]) + (IRON_EDGE * dark_mult)[None, None, :] * (0.44 * edge_wear[:, :, None])

            rust_raw = np.clip((n_big * 0.65 + n_med * 0.35 - 0.44) / 0.34, 0.0, 1.0)
            if rect.role == "iron_hoof":
                rust_raw = np.clip(rust_raw + 0.55 * np.clip((0.44 - lv) / 0.36, 0.0, 1.0), 0.0, 1.0)
            else:
                rust_raw = np.clip(rust_raw + 0.38 * np.clip((0.20 - edge_d) / 0.17, 0.0, 1.0) * n_med, 0.0, 1.0)

            rust_c = RUST_DARK[None, None, :] * (1.0 - n_fin[:, :, None]) + RUST_ORANGE[None, None, :] * n_fin[:, :, None]
            col = col * (1.0 - 0.74 * rust_raw[:, :, None]) + rust_c * (0.74 * rust_raw[:, :, None])
            col = col * (1.0 - 0.48 * seam_dark[:, :, None])

            e_map = np.zeros_like(col)
            if rect.role == "armor_plate":
                riv_u = np.abs(((lu * 4.0) % 1.0) - 0.5) * 2.0
                riv_v = np.minimum(np.abs(lv - 0.14), np.abs(lv - 0.86))
                riv_dot = np.exp(-((riv_u * 4.2) ** 2 + (riv_v * 18.0) ** 2))
                col = col * (1.0 - 0.44 * riv_dot[:, :, None]) + RUST_ORANGE[None, None, :] * (0.44 * riv_dot[:, :, None])

                if arch_t < 0.26:
                    b_w = (1.0 - arch_t / 0.26) * np.clip((0.72 - lu) / 0.60, 0.0, 1.0)
                    bv = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lv * 5.0 + lu * 3.0 + 1.2 * n_big))) * 4.0, 0.0, 1.0) * b_w
                    col = col * (1.0 - 0.80 * bv[:, :, None]) + BLUE_VIVID[None, None, :] * (0.80 * bv[:, :, None])
                    e_map = BLUE_VIVID[None, None, :] * (bv[:, :, None] * 0.65)
                elif arch_t > 0.74:
                    r_w = ((arch_t - 0.74) / 0.26) * np.clip((lu - 0.28) / 0.60, 0.0, 1.0)
                    rv = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lv * 5.0 - lu * 3.0 + 1.2 * n_big))) * 4.0, 0.0, 1.0) * r_w
                    col = col * (1.0 - 0.80 * rv[:, :, None]) + RED_VIVID[None, None, :] * (0.80 * rv[:, :, None])
                    e_map = RED_VIVID[None, None, :] * (rv[:, :, None] * 0.65)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_iron - 0.28 * seam_dark, 0.44, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 + 0.34 * rust_raw - 0.12 * edge_wear, 0.32, 0.86)
            orm[y0:y1, x0:x1, 2] = np.clip(0.54 - 0.38 * rust_raw, 0.12, 0.60)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_med + 0.35 * n_fin - 0.28 * seam_dark, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(e_map, 0.0, 1.0)

        elif rect.role == "leg_limb":
            # === ARMORED-AND-FLESH QUADRUPED LEGS (RUSTED STEEL OUTER PLATING + BLOODY SINEW INNER!) ===
            n_big = _smooth_noise_2d(lu, lv, seed=171 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=191 + idx * 7, freq_u=14.0, freq_v=14.0, octaves=3)

            metal_band = np.clip(0.5 + 0.65 * np.cos(2.0 * math.pi * (lv - 0.50)), 0.0, 1.0)
            metal_mask = np.clip((metal_band - 0.40) / 0.22, 0.0, 1.0)

            sinew = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lv * 10.0 + 0.8 * n_big))) * 3.0, 0.0, 1.0)
            flesh_c = FLESH_DEEP[None, None, :] * (1.0 - sinew[:, :, None]) + FLESH_MID[None, None, :] * sinew[:, :, None]
            flesh_c = flesh_c * (1.0 - 0.44 * (sinew ** 2)[:, :, None]) + SINEW_HI[None, None, :] * (0.44 * (sinew ** 2)[:, :, None])

            rust_m = np.clip((n_big - 0.42) / 0.36, 0.0, 1.0)
            iron_c = (IRON_DARK * 0.88)[None, None, :] * (1.0 - n_med[:, :, None]) + (IRON_MID * 0.88)[None, None, :] * n_med[:, :, None]
            iron_c = iron_c * (1.0 - 0.68 * rust_m[:, :, None]) + RUST_ORANGE[None, None, :] * (0.68 * rust_m[:, :, None])

            col = flesh_c * (1.0 - metal_mask[:, :, None]) + iron_c * metal_mask[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.66 + 0.34 * n_med, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 * (1.0 - metal_mask) + (0.50 + 0.28 * rust_m) * metal_mask, 0.32, 0.82)
            orm[y0:y1, x0:x1, 2] = np.clip((0.52 - 0.34 * rust_m) * metal_mask, 0.0, 0.56)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * sinew * (1.0 - metal_mask) + 0.45 * n_med, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "flesh_tendon":
            # === ROPY INNER-ARCH MUSCLE TENDON CORDS ===
            n_t = _smooth_noise_2d(lu, lv, seed=211 + idx * 3, freq_u=12.0, freq_v=8.0, octaves=3)
            fib = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 6.0 + 0.7 * n_t))
            h_t = np.clip(0.55 * fib + 0.45 * n_t, 0.0, 1.0)
            col = FLESH_DEEP[None, None, :] * (1.0 - h_t[:, :, None]) + FLESH_MID[None, None, :] * h_t[:, :, None]
            col = col * (1.0 - 0.46 * (fib ** 2)[:, :, None]) + SINEW_HI[None, None, :] * (0.46 * (fib ** 2)[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.60 + 0.36 * h_t, 0.54, 0.96)
            orm[y0:y1, x0:x1, 1] = 0.36
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_t, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "iron_spike":
            # === DARK FORGED-IRON DORSAL SPIKES WITH RUSTY BASES & WORN GUNMETAL TIPS ===
            n_s = _smooth_noise_2d(lu, lv, seed=241 + idx * 3, freq_u=8.0, freq_v=8.0, octaves=3)
            tip_hi = np.clip((lv - 0.50) / 0.46, 0.0, 1.0)
            base_rust = np.clip((0.50 - lv) / 0.40, 0.0, 1.0) * (0.58 + 0.42 * n_s)
            col = (IRON_DARK * 0.78)[None, None, :] * (1.0 - 0.64 * tip_hi[:, :, None]) + (IRON_MID * 1.05)[None, None, :] * (0.64 * tip_hi[:, :, None])
            col = col * (1.0 - 0.72 * base_rust[:, :, None]) + RUST_ORANGE[None, None, :] * (0.72 * base_rust[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * tip_hi, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 + 0.32 * base_rust - 0.14 * tip_hi, 0.28, 0.80)
            orm[y0:y1, x0:x1, 2] = np.clip(0.58 - 0.38 * base_rust, 0.16, 0.64)
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "iron_rivet":
            # === CHUNKY WARM RUSTED-BRONZE / ORANGE-IRON BOLT HEADS ===
            n_r = _smooth_noise_2d(lu, lv, seed=281 + idx * 3, freq_u=8.0, freq_v=8.0, octaves=2)
            col = RUST_DARK[None, None, :] * (1.0 - n_r[:, :, None]) + (RUST_ORANGE * 1.15)[None, None, :] * n_r[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.86
            orm[y0:y1, x0:x1, 1] = 0.48
            orm[y0:y1, x0:x1, 2] = 0.48
            nrm[y0:y1, x0:x1] = _height_to_normal(n_r, strength=1.6)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_Polewrack)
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
    nrm_node.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.85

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

    world = bpy.data.worlds.new("Polewrack_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.47, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.70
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
    add_area_light("Key_FL",  (-1.60, -2.20, 2.00), t, 165.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 125.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 135.0, 1.6, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t, 100.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="polewrack_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.44))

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

    # Matched 3/4 matching polewrack.jpg (elevated front-right 3/4: Blue left-back, Red right-front!)
    im_3q = render_view("matched_3q", (0.96, -1.60, 0.96), (0.0, -0.02, 0.44), lens=48.0)
    # Front (-Y) straight-on view showcasing twin glowing Blue & Red magnetic poles!
    im_front = render_view("front", (0.0, -2.05, 0.56), (0.0, 0.0, 0.44), lens=50.0)
    # Side/Back 3/4 showcasing spiked riveted horseshoe armor arch, inner sinew & splayed legs!
    im_back_3q = render_view("side_back", (-1.38, 1.38, 0.96), (0.0, 0.0, 0.44), lens=48.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,526t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
            orig_obj.name = f"orig_{MODEL_ID}"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.52
    HERO_SCALE = ORIG_MAX_M * 1.45  # Clear BOPIS shelf comparison scale
    X_SEP = 0.48
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.72),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.10),               (3.1, 0.05, 1.40), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.84))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.80), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 24, 30), outline=(140, 110, 175))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 244), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (polewrack.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Poles)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 20, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 28, 36))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 96, 176), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 248, 242), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(216, 214, 224), font=f_sub,
    )

    row_meta = [
        ("COLOR", (56, 62, 128), 1),
        ("GRAYSCALE (Rec.709)", (58, 58, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 248, 244, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 36, 44))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 244, 242), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(104, 96, 134), width=1)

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
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} bipolar magnetic arch-beast mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_polewrack_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print("[2/6] Painting 4 x 1024x1024 PBR textures (6px UV gutter dilation)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)

    print(f"[3/6] Assigning single OPAQUE PBR material ({MAT_NAME}) & exporting GLB...")
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    print(f"      Exported: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    delta_raw = round(((tri_count - ORIG_RAW_TRIS) / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "model": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": ORIG_MAX_M,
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
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": tri_count,
            "delta_vs_raw_pct": delta_raw,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0 or vm_res.returncode != 0:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
