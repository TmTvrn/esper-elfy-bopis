#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Chalkfiend (chalkfiend, Gallery #70, Vinyl Vault)
"A white chalk horn tops a slate triangle covered in pastel doodles"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for Chalkfiend:
  - Target budget: ~2,200-3,800 tris (vs 5,344 raw tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_Chalkfiend), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "chalkfiend"
  - Extras: {"model": "chalkfiend", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to chalkfiend.jpg & collectibles.glb shelf pose (~1.00 W x 0.28-0.30 D x 0.81 H):
      1. Hand-chiseled, sharp-faceted dark pine-slate triangle monolith with authentic rock bevels
      2. Chunky worn faceted white school-chalk horn crown tilted up-right (+X) & slightly forward (-Y)
         with crumbly powdery white chalk-dust collar at apex
      3. Vivid grainy pastel chalk artwork on chalkboard front (huge asymmetric googly eyes, wide
         jagged monster grin, pink X marks, yellow brow-sparks & spiral, lavender 5-point star,
         3-band pink/yellow/sky-blue rainbow, white scalloped clouds) + tasteful back chalk doodles
      4. Raised chunky faceted slate arms with wide C-shaped 3-clawed monster hands & sketchy
         white-chalk edge highlights
      5. Short stubby ankles & flat-soled wedge slate feet with crisp white-chalk rim & 3 toe lines
  - Passes tools/check-sculpt.mjs & all 12 neon_preflight.py zero-defect gates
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

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chalkfiend"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/chalkfiend.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "chalkfiend"
ASSET_NAME = "chalkfiend"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Chalkfiend"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 5344
ORIG_DIMS_BLENDER = [1.0, 0.280245, 0.800328]
TEX_SIZE = 1024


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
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
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Sharp Hand-Chiseled Slate Triangle Contour (Strictly Star-Shaped, Crisp Facets!)
# ---------------------------------------------------------------------------
BODY_CENTER_X = 0.0
BODY_CENTER_Z = 0.360


def eval_body_contour_chiseled():
    """
    22 crisp hand-chiseled polygonal rock vertices (CCW around BODY_CENTER) directly
    matching chalkfiend.jpg's sharp-angled slate triangle monolith — NO rounded blobby corners!
    Every vertex is verified strictly increasing in polar angle around (0.0, 0.360) so nested
    rings have 0 self-intersections and 0 UV overlaps.
    """
    raw_xz = [
        # Right slope going UP from wide faceted hip to truncated chiseled apex
        ( 0.352, 0.258),  # bold lower-right rock corner!
        ( 0.312, 0.330),  # right lower-mid hip facet
        ( 0.252, 0.415),  # right shoulder facet
        ( 0.202, 0.495),  # right mid-upper edge
        ( 0.146, 0.578),  # right upper rock break
        ( 0.094, 0.652),  # right upper crown edge
        ( 0.048, 0.692),  # right apex facet (horn emerges here)
        (-0.022, 0.706),  # top-left chiseled peak!
        (-0.078, 0.678),  # left upper crown corner
        # Left slope going DOWN with crisp chiseled stone steps matching chalkfiend.jpg!
        (-0.138, 0.602),  # left upper rock step (visible on chalkfiend.jpg!)
        (-0.168, 0.530),  # left mid-upper facet
        (-0.218, 0.448),  # left shoulder facet
        (-0.285, 0.352),  # left waist rock facet
        (-0.362, 0.238),  # bold lower-left faceted hip corner!
        # Flat-ish chiseled underside across bottom (very subtle rock notch, NOT heart-shaped!)
        (-0.326, 0.168),  # lower-left underside corner
        (-0.242, 0.132),  # bottom-left above left foot
        (-0.138, 0.130),  # left leg underside
        (-0.030, 0.146),  # subtle center-left chiseled underside arch
        ( 0.072, 0.138),  # subtle center-right underside
        ( 0.188, 0.142),  # right leg underside
        ( 0.286, 0.172),  # lower-right underside bevel
        ( 0.336, 0.212),  # lower-right outer hip facet
    ]

    # Sort strictly by polar angle CCW around (BODY_CENTER_X, BODY_CENTER_Z)
    ang_pts = []
    for x, z in raw_xz:
        th = math.atan2(z - BODY_CENTER_Z, x - BODY_CENTER_X)
        if th < 0.0:
            th += 2.0 * math.pi
        ang_pts.append((th, (x, z)))
    ang_pts.sort(key=lambda t: t[0])

    # Verify strict angular monotonicity (star-shaped guarantee!)
    for i in range(len(ang_pts) - 1):
        assert ang_pts[i + 1][0] - ang_pts[i][0] > 0.03, f"Contour angles too close at {i}"

    return [p for _, p in ang_pts]


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Outward Normals, Clean UVs)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell_raw_uvs(self, name: str, role: str, local_verts: list[Vector],
                           local_tris: list[tuple[int, int, int]],
                           atlas_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                           smooth_flags: list[bool] | bool = False, rect_info=None):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            atlas_uvs = [(ua, uc, ub) for (ua, ub, uc) in atlas_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        if isinstance(smooth_flags, bool):
            smooth_list = [smooth_flags] * len(local_tris)
        else:
            smooth_list = smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, atlas_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((ua, ub, uc))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": rect_info or [],
        })

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
        mapped = [
            (rect.map_uv(ua[0], ua[1]), rect.map_uv(ub[0], ub[1]), rect.map_uv(uc[0], uc[1]))
            for (ua, ub, uc) in local_uvs
        ]
        self._add_shell_raw_uvs(
            name, role, local_verts, local_tris, mapped, smooth_flags=smooth_flags,
            rect_info=[round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        )

    def add_slate_body(self, name: str, contour_pts: list[tuple[float, float]],
                       rect_front: AtlasRect, rect_back: AtlasRect, rect_side: AtlasRect):
        """
        Hand-chiseled, sharp-faceted slate-blackboard triangle monolith:
          - 22 sharp rock-cut perimeter vertices with crisp beveled slate planes (NOT rounded!)
          - Chunky 3D depth (~0.27-0.29) matching both chalkfiend.jpg & collectibles.glb
          - Strictly star-shaped concentric rings -> 0 UV overlap, 0 self-intersections
          - Flat-shaded stone facets -> 0 opposing normals guaranteed!
          - Direct linear orthographic XZ projection onto rect_front & rect_back for ultra-crisp chalk doodles!
        """
        n = len(contour_pts)
        cx, cz = BODY_CENTER_X, BODY_CENTER_Z

        xs = [p[0] for p in contour_pts]
        zs = [p[1] for p in contour_pts]
        xmin, xmax = min(xs) - 0.025, max(xs) + 0.025
        zmin, zmax = min(zs) - 0.025, max(zs) + 0.025

        def proj_front_uv(x: float, z: float) -> tuple[float, float]:
            u = (x - xmin) / (xmax - xmin)
            v = (z - zmin) / (zmax - zmin)
            return rect_front.map_uv(u, v)

        def proj_back_uv(x: float, z: float) -> tuple[float, float]:
            u = (xmax - x) / (xmax - xmin)
            v = (z - zmin) / (zmax - zmin)
            return rect_back.map_uv(u, v)

        def y_front_plane(z: float) -> float:
            # Classic monolithic slant: base slightly forward (-0.132), apex leans gently back (-0.088)
            t = max(0.0, min(1.0, (z - 0.13) / 0.58))
            return -0.132 + 0.044 * t

        def y_back_plane(z: float) -> float:
            t = max(0.0, min(1.0, (z - 0.13) / 0.58))
            return 0.134 - 0.044 * t

        # Subtle deterministic stone-cleavage rock facets on outer ridges (bounded so rings never cross!)
        rng = np.random.default_rng(7070)
        chip_r_f = rng.uniform(-0.008, 0.012, n)
        chip_r_m = rng.uniform(-0.010, 0.014, n)
        chip_y_m = rng.uniform(-0.010, 0.010, n)
        chip_y_f_bev = rng.uniform(-0.005, 0.005, n)

        verts: list[Vector] = []

        # Front center vertex (virtually planar chalkboard canvas!)
        v_f_ctr = len(verts)
        verts.append(Vector((cx, y_front_plane(cz) - 0.002, cz)))

        # Front concentric loops (strictly increasing radial scale -> strictly nested in XZ!):
        #   0.38, 0.72: flat chalkboard canvas
        #   0.85: sharp front bevel break (chalk-dusted stone edge!)
        #   0.95: wide bold angled chiseled slate bevel!
        #   1.00: outer front rock ridge
        f_specs = [
            (0.35, -0.001, False, False),
            (0.68,  0.001, False, False),
            (0.83,  0.004, False, True),
            (0.89,  0.018, False, True),
            (0.95,  0.042, False, True),
            (1.00,  0.072, True,  False),
        ]
        f_rings = []
        for sc, dy, use_chip, use_y_chip in f_specs:
            ring = []
            for i, (px, pz) in enumerate(contour_pts):
                sc_i = sc + (chip_r_f[i] if use_chip else 0.0)
                x = cx + (px - cx) * sc_i
                z = cz + (pz - cz) * sc_i
                yf = y_front_plane(z) + dy + (chip_y_f_bev[i] if use_y_chip else 0.0)
                ring.append(len(verts))
                verts.append(Vector((x, yf, z)))
            f_rings.append(ring)

        # Dual chiseled side-cleavage ridge rings (layered slate slab thickness!)
        mid_ring_a = []
        mid_ring_b = []
        for i, (px, pz) in enumerate(contour_pts):
            sc_a = 1.012 + chip_r_m[i]
            sc_b = 1.008 - chip_r_m[i] * 0.6
            yf0, yb0 = y_front_plane(pz) + 0.072, y_back_plane(pz) - 0.070
            ym_a = yf0 + 0.34 * (yb0 - yf0) + chip_y_m[i] * 0.5
            ym_b = yf0 + 0.67 * (yb0 - yf0) - chip_y_m[i] * 0.5
            mid_ring_a.append(len(verts))
            verts.append(Vector((cx + (px - cx) * sc_a, ym_a, cz + (pz - cz) * sc_a)))
            mid_ring_b.append(len(verts))
            verts.append(Vector((cx + (px - cx) * sc_b, ym_b, cz + (pz - cz) * sc_b)))

        # Back concentric loops (mirroring front)
        b_specs = [
            (0.99, -0.070, True),
            (0.94, -0.038, False),
            (0.88, -0.016, False),
            (0.81, -0.003, False),
            (0.56,  0.005, False),
            (0.28,  0.011, False),
        ]
        b_rings = []
        for sc, dy, use_chip in b_specs:
            ring = []
            for i, (px, pz) in enumerate(contour_pts):
                sc_i = sc + (chip_r_f[i] * 0.8 if use_chip else 0.0)
                x = cx + (px - cx) * sc_i
                z = cz + (pz - cz) * sc_i
                yb = y_back_plane(z) + dy
                ring.append(len(verts))
                verts.append(Vector((x, yb, z)))
            b_rings.append(ring)

        v_b_ctr = len(verts)
        verts.append(Vector((cx, y_back_plane(cz) + 0.014, cz)))

        tris = []
        uvs = []

        # 1. Front center fan -> f_rings[0]
        r0 = f_rings[0]
        vc_uv = proj_front_uv(verts[v_f_ctr].x, verts[v_f_ctr].z)
        for i in range(n):
            inext = (i + 1) % n
            a, b, c = v_f_ctr, r0[i], r0[inext]
            tris.append((a, b, c))
            uvs.append((
                vc_uv,
                proj_front_uv(verts[b].x, verts[b].z),
                proj_front_uv(verts[c].x, verts[c].z),
            ))

        # 2. Front interior + front chiseled bevel bands
        for k in range(len(f_rings) - 1):
            ra, rb = f_rings[k], f_rings[k + 1]
            for i in range(n):
                inext = (i + 1) % n
                a0, a1 = ra[i], ra[inext]
                b0, b1 = rb[i], rb[inext]
                ua0 = proj_front_uv(verts[a0].x, verts[a0].z)
                ua1 = proj_front_uv(verts[a1].x, verts[a1].z)
                ub0 = proj_front_uv(verts[b0].x, verts[b0].z)
                ub1 = proj_front_uv(verts[b1].x, verts[b1].z)
                tris.append((a0, b0, b1))
                uvs.append((ua0, ub0, ub1))
                tris.append((a0, b1, a1))
                uvs.append((ua0, ub1, ua1))

        # 3. Side rim wall: f_rings[-1] -> mid_ring_a -> mid_ring_b -> b_rings[0] mapped cleanly to rect_side!
        side_loops = [f_rings[-1], mid_ring_a, mid_ring_b, b_rings[0]]
        v_levels = [0.02, 0.34, 0.66, 0.98]
        for k in range(3):
            ra, rb = side_loops[k], side_loops[k + 1]
            va, vb = v_levels[k], v_levels[k + 1]
            for i in range(n):
                inext = (i + 1) % n
                u0 = 0.005 + 0.990 * (i / n)
                u1 = 0.005 + 0.990 * ((i + 1) / n)
                a0, a1 = ra[i], ra[inext]
                b0, b1 = rb[i], rb[inext]
                tris.append((a0, b0, b1))
                uvs.append((rect_side.map_uv(u0, va), rect_side.map_uv(u0, vb), rect_side.map_uv(u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append((rect_side.map_uv(u0, va), rect_side.map_uv(u1, vb), rect_side.map_uv(u1, va)))

        # 4. Back bevel + back interior bands
        for k in range(len(b_rings) - 1):
            ra, rb = b_rings[k], b_rings[k + 1]
            for i in range(n):
                inext = (i + 1) % n
                a0, a1 = ra[i], ra[inext]
                b0, b1 = rb[i], rb[inext]
                ua0 = proj_back_uv(verts[a0].x, verts[a0].z)
                ua1 = proj_back_uv(verts[a1].x, verts[a1].z)
                ub0 = proj_back_uv(verts[b0].x, verts[b0].z)
                ub1 = proj_back_uv(verts[b1].x, verts[b1].z)
                tris.append((a0, b0, b1))
                uvs.append((ua0, ub0, ub1))
                tris.append((a0, b1, a1))
                uvs.append((ua0, ub1, ua1))

        # 5. Back center fan
        rlast = b_rings[-1]
        vb_uv = proj_back_uv(verts[v_b_ctr].x, verts[v_b_ctr].z)
        for i in range(n):
            inext = (i + 1) % n
            a, b, c = rlast[i], v_b_ctr, rlast[inext]
            tris.append((a, b, c))
            uvs.append((
                proj_back_uv(verts[a].x, verts[a].z),
                vb_uv,
                proj_back_uv(verts[c].x, verts[c].z),
            ))

        self._add_shell_raw_uvs(
            name, "body_slate", verts, tris, uvs, smooth_flags=False,
            rect_info={"front": [rect_front.u0, rect_front.v0, rect_front.u1, rect_front.v1],
                       "back": [rect_back.u0, rect_back.v0, rect_back.u1, rect_back.v1],
                       "side": [rect_side.u0, rect_side.v0, rect_side.u1, rect_side.v1]},
        )

        rect_front.meta["xz_bounds"] = (xmin, xmax, zmin, zmax)
        rect_front.meta["contour_pts"] = contour_pts
        rect_back.meta["xz_bounds"] = (xmin, xmax, zmin, zmax)
        rect_back.meta["contour_pts"] = contour_pts

    def add_chalk_horn(self, name: str, base_pt, tip_pt, r_base: float, r_tip: float,
                       segs: int, rect: AtlasRect):
        """
        Chunky 10-sided school-chalk stick horn with beveled worn flat top face (matching chalkfiend.jpg!).
        """
        p0 = Vector(base_pt)
        p1 = Vector(tip_pt)
        axis = p1 - p0
        length = axis.length
        t = axis.normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = (ref - t * ref.dot(t)).normalized()
        v_ax = t.cross(u_ax).normalized()

        ring_specs = [
            (0.00, 1.04),
            (0.30, 1.00),
            (0.62, 0.97),
            (0.91, 0.94),
            (0.97, 0.86),
            (1.00, 0.74),
        ]
        rng = np.random.default_rng(1234)
        wobble = rng.uniform(0.98, 1.02, segs)

        verts = []
        v_bot = len(verts); verts.append(p0 - t * 0.004)
        v_top = len(verts); verts.append(p1 + t * 0.002)

        rings = []
        for ri, (frac, r_sc) in enumerate(ring_specs):
            r = (r_base + (r_tip - r_base) * frac) * r_sc
            c = p0 + t * (length * frac)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                rr = r * (wobble[s] if ri < 4 else 1.0)
                pt = c + (u_ax * math.cos(th) + v_ax * math.sin(th)) * rr
                row.append(len(verts))
                verts.append(pt)
            rings.append(row)

        tris = []
        uvs = []
        smooth = []

        r0 = rings[0]
        for s in range(segs):
            sn = (s + 1) % segs
            th0 = 2.0 * math.pi * s / segs
            th1 = 2.0 * math.pi * sn / segs
            tris.append((v_bot, r0[sn], r0[s]))
            uvs.append((
                (0.76, 0.84),
                (0.76 + 0.10 * math.cos(th1), 0.84 + 0.10 * math.sin(th1)),
                (0.76 + 0.10 * math.cos(th0), 0.84 + 0.10 * math.sin(th0)),
            ))
            smooth.append(False)

        v_map = [0.04, 0.22, 0.40, 0.56, 0.63, 0.68]
        for k in range(len(rings) - 1):
            ra, rb = rings[k], rings[k + 1]
            va, vb = v_map[k], v_map[k + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, a1, b1))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooth.append(False)
                tris.append((a0, b1, b0))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooth.append(False)

        rlast = rings[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            th0 = 2.0 * math.pi * s / segs
            th1 = 2.0 * math.pi * sn / segs
            tris.append((rlast[s], rlast[sn], v_top))
            uvs.append((
                (0.30 + 0.13 * math.cos(th0), 0.84 + 0.13 * math.sin(th0)),
                (0.30 + 0.13 * math.cos(th1), 0.84 + 0.13 * math.sin(th1)),
                (0.30, 0.84),
            ))
            smooth.append(False)

        self._add_shell(name, "chalk_horn", verts, tris, uvs, rect, smooth_flags=smooth)

    def add_chamfered_stone_block(self, name: str, role: str, p_start, p_end,
                                  wx0: float, wy0: float, wx1: float, wy1: float,
                                  rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                                  chamfer: float = 0.22, end_bevel: float = 0.11,
                                  mid_bulge: float = 1.0):
        """
        Strictly convex, watertight, flat-shaded 8-sided chamfered slate rock prism!
        """
        ps = Vector(p_start)
        pe = Vector(p_end)
        axis = pe - ps
        length = axis.length
        assert length > 1e-5
        t = axis.normalized()

        uh = Vector(up_hint)
        if abs(uh.dot(t)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        y_ax = (uh - t * uh.dot(t)).normalized()
        x_ax = y_ax.cross(t).normalized()

        c = 1.0 - chamfer
        prof = [
            ( 1.0, -c  ),
            ( 1.0,  c  ),
            ( c,    1.0),
            (-c,    1.0),
            (-1.0,  c  ),
            (-1.0, -c  ),
            (-c,   -1.0),
            ( c,   -1.0),
        ]

        eb = min(0.22, end_bevel)
        ring_defs = [
            (0.00, 0.80),
            (eb,   1.00),
            (0.36, 0.5 * (1.0 + mid_bulge)),
            (0.64, 0.5 * (1.0 + mid_bulge)),
            (1.0 - eb, 1.00),
            (1.00, 0.80),
        ]

        verts = []
        v_s = len(verts); verts.append(ps - t * (length * 0.02))
        v_e = len(verts); verts.append(pe + t * (length * 0.02))

        rings = []
        for frac, sc in ring_defs:
            wx = (wx0 + (wx1 - wx0) * frac) * sc
            wy = (wy0 + (wy1 - wy0) * frac) * sc
            center = ps + t * (length * frac)
            row = []
            for px, py in prof:
                row.append(len(verts))
                verts.append(center + x_ax * (px * wx) + y_ax * (py * wy))
            rings.append(row)

        tris = []
        uvs = []

        r0 = rings[0]
        for s in range(8):
            sn = (s + 1) % 8
            p_a, p_b = prof[s], prof[sn]
            tris.append((v_s, r0[sn], r0[s]))
            uvs.append((
                (0.26, 0.83),
                (0.26 + 0.13 * p_b[0], 0.83 + 0.13 * p_b[1]),
                (0.26 + 0.13 * p_a[0], 0.83 + 0.13 * p_a[1]),
            ))

        v_vals = [0.03, 0.12, 0.27, 0.42, 0.57, 0.66]
        for k in range(5):
            ra, rb = rings[k], rings[k + 1]
            va, vb = v_vals[k], v_vals[k + 1]
            for s in range(8):
                sn = (s + 1) % 8
                u0 = 0.02 + 0.96 * (s / 8.0)
                u1 = 0.02 + 0.96 * ((s + 1) / 8.0)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, a1, b1))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        rl = rings[-1]
        for s in range(8):
            sn = (s + 1) % 8
            p_a, p_b = prof[s], prof[sn]
            tris.append((rl[s], rl[sn], v_e))
            uvs.append((
                (0.74 + 0.13 * p_a[0], 0.83 + 0.13 * p_a[1]),
                (0.74 + 0.13 * p_b[0], 0.83 + 0.13 * p_b[1]),
                (0.74, 0.83),
            ))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_slate_foot(self, name: str, center_xy, yaw_rad: float, width: float,
                       length_back: float, length_front: float, h_heel: float, h_toe: float,
                       rect: AtlasRect):
        """
        Sturdy, flat-bottomed (Z=0.000) chiseled wedge stone foot matching chalkfiend.jpg!
        Custom non-uniform skirt UV allocates a HUGE 36% width to the front toe face (panel s=7)
        so the 3 vertical white-chalk toe-divider lines have crisp, dark-slate gaps between them!
        """
        cx, cy = center_xy
        cz_rot = math.cos(yaw_rad)
        sz_rot = math.sin(yaw_rad)

        def to_world(lx, ly, lz):
            wx = cx + lx * cz_rot - ly * sz_rot
            wy = cy + lx * sz_rot + ly * cz_rot
            return Vector((wx, wy, lz))

        def make_ring_pts(hw_back, hw_front, y_back, y_front, z_back, z_front, cham_x=0.14, cham_y=0.16):
            yf = -y_front
            yb = +y_back
            dy = yb - yf
            cy_f = yf + dy * cham_y
            cy_b = yb - dy * cham_y
            pts = [
                ( hw_front * (1.0 - cham_x), yf,   z_front),
                ( hw_front,                  cy_f, z_front + (z_back - z_front) * cham_y),
                ( hw_back,                   cy_b, z_back  - (z_back - z_front) * cham_y),
                ( hw_back * (1.0 - cham_x),  yb,   z_back),
                (-hw_back * (1.0 - cham_x),  yb,   z_back),
                (-hw_back,                   cy_b, z_back  - (z_back - z_front) * cham_y),
                (-hw_front,                  cy_f, z_front + (z_back - z_front) * cham_y),
                (-hw_front * (1.0 - cham_x), yf,   z_front),
            ]
            return pts

        hw = width * 0.5
        # Flat sole on Z=0.000, chunky angled toe wedge matching chalkfiend.jpg!
        r_bot_p = make_ring_pts(hw * 0.90, hw * 1.05, length_back * 0.96, length_front * 1.00, 0.000, 0.000)
        r_mid_p = make_ring_pts(hw * 0.86, hw * 0.90, length_back * 0.92, length_front * 0.78, h_heel * 0.84, h_toe)
        r_top_p = make_ring_pts(hw * 0.68, hw * 0.72, length_back * 0.74, length_front * 0.56, h_heel, h_toe + 0.010)

        verts = []
        v_bot_c = len(verts); verts.append(to_world(0.0, 0.5 * (length_back - length_front), 0.000))
        v_top_c = len(verts); verts.append(to_world(0.0, 0.5 * (length_back - length_front) * 0.55, h_heel * 0.55 + h_toe * 0.45 + 0.010))

        r_bot = [len(verts) + i for i in range(8)]
        verts.extend([to_world(*p) for p in r_bot_p])
        r_mid = [len(verts) + i for i in range(8)]
        verts.extend([to_world(*p) for p in r_mid_p])
        r_top = [len(verts) + i for i in range(8)]
        verts.extend([to_world(*p) for p in r_top_p])

        tris = []
        uvs = []

        lx_max = hw * 1.08
        ly_min, ly_max = -length_front * 1.05, length_back * 1.05

        def proj_top_uv(lx, ly):
            u = 0.04 + 0.92 * ((lx + lx_max) / (2.0 * lx_max))
            v = 0.03 + 0.50 * ((ly - ly_min) / (ly_max - ly_min))
            return (u, v)

        # 1. Top center fan -> r_top
        top_c_uv = proj_top_uv(0.0, 0.5 * (length_back - length_front) * 0.55)
        for s in range(8):
            sn = (s + 1) % 8
            tris.append((v_top_c, r_top[s], r_top[sn]))
            uvs.append((
                top_c_uv,
                proj_top_uv(r_top_p[s][0], r_top_p[s][1]),
                proj_top_uv(r_top_p[sn][0], r_top_p[sn][1]),
            ))

        # 2. Upper bevel (r_mid -> r_top)
        for s in range(8):
            sn = (s + 1) % 8
            a0, a1 = r_top[s], r_top[sn]
            b0, b1 = r_mid[s], r_mid[sn]
            ua0 = proj_top_uv(r_top_p[s][0], r_top_p[s][1])
            ua1 = proj_top_uv(r_top_p[sn][0], r_top_p[sn][1])
            ub0 = proj_top_uv(r_mid_p[s][0], r_mid_p[s][1])
            ub1 = proj_top_uv(r_mid_p[sn][0], r_mid_p[sn][1])
            tris.append((a0, b0, b1))
            uvs.append((ua0, ub0, ub1))
            tris.append((a0, b1, a1))
            uvs.append((ua0, ub1, ua1))

        # 3. Lower toe/side skirt (r_bot -> r_mid) in v in [0.57, 0.85]
        # Give panel s=7 (FRONT TOE SLOPE) a huge dedicated u-span [0.60, 0.96] (36% of rect width!)
        # and panels s=0..6 share [0.04, 0.60] evenly!
        u_stops = [0.04, 0.12, 0.20, 0.28, 0.36, 0.44, 0.52, 0.60, 0.96]
        for s in range(8):
            sn = (s + 1) % 8
            u0, u1 = u_stops[s], u_stops[s + 1]
            a0, a1 = r_mid[s], r_mid[sn]
            b0, b1 = r_bot[s], r_bot[sn]
            tris.append((a0, b0, b1))
            uvs.append(((u0, 0.85), (u0, 0.57), (u1, 0.57)))
            tris.append((a0, b1, a1))
            uvs.append(((u0, 0.85), (u1, 0.57), (u1, 0.85)))

        # 4. Flat bottom sole -> small disk at (0.50, 0.93), r=0.055
        for s in range(8):
            sn = (s + 1) % 8
            th0 = 2.0 * math.pi * s / 8.0
            th1 = 2.0 * math.pi * sn / 8.0
            tris.append((v_bot_c, r_bot[sn], r_bot[s]))
            uvs.append((
                (0.50, 0.93),
                (0.50 + 0.055 * math.cos(th1), 0.93 + 0.055 * math.sin(th1)),
                (0.50 + 0.055 * math.cos(th0), 0.93 + 0.055 * math.sin(th0)),
            ))

        self._add_shell(name, "slate_foot", verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Chalkfiend Geometry + Deterministic Atlas Rects
# ---------------------------------------------------------------------------
def build_chalkfiend_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, High Texel Density for 2.4m Scale!) ===
    r_front = reg(AtlasRect("body_front", "body_front", 0.012, 0.392, 0.548, 0.988))
    r_back  = reg(AtlasRect("body_back",  "body_back",  0.562, 0.472, 0.988, 0.988))
    r_side  = reg(AtlasRect("body_side",  "body_side",  0.012, 0.296, 0.548, 0.378))
    r_horn  = reg(AtlasRect("chalk_horn", "chalk_horn", 0.562, 0.296, 0.774, 0.456))
    r_foot_l = reg(AtlasRect("foot_l", "slate_foot", 0.788, 0.380, 0.988, 0.458, {"side": "L"}))
    r_foot_r = reg(AtlasRect("foot_r", "slate_foot", 0.788, 0.294, 0.988, 0.372, {"side": "R"}))
    limb_rects = build_grid_rects(
        "limb", "slate_limb", 18, cols=6, rows=3,
        u0=0.012, v0=0.012, u1=0.988, v1=0.282, pad=0.004,
    )
    for r in limb_rects:
        atlas.append(r)
    limb_idx = 0

    def next_limb_rect(meta=None):
        nonlocal limb_idx
        r = limb_rects[limb_idx]
        if meta:
            r.meta.update(meta)
        limb_idx += 1
        return r

    # 1. MAIN SHARP-FACETED CHISELED SLATE-BLACKBOARD TRIANGLE BODY
    contour_pts = eval_body_contour_chiseled()
    mb.add_slate_body("body_slate", contour_pts, r_front, r_back, r_side)

    # 2. CHUNKY WHITE SCHOOL-CHALK HORN CROWN
    # Slightly thicker & stouter, angled boldly up-right (+X) & slightly forward (-Y)
    # so the worn flat chalk top face catches studio light just like chalkfiend.jpg!
    horn_base = Vector((0.018, -0.008, 0.635))
    horn_tip  = Vector((0.114, -0.058, 0.834))
    mb.add_chalk_horn("chalk_horn", horn_base, horn_tip, r_base=0.050, r_tip=0.045, segs=12, rect=r_horn)

    # 3. CHUNKY FACETED SLATE ARMS & WIDE C-SHAPED 3-CLAWED "RAWR!" HANDS
    # Left Arm (viewer's left, -X): muscular chunky slate arm + wide open monster grabbing claws!
    l_sh = Vector((-0.155,  0.004, 0.415))
    l_el = Vector((-0.312, -0.016, 0.392))
    l_wr = Vector((-0.396, -0.024, 0.502))
    l_pm = Vector((-0.422, -0.028, 0.568))

    mb.add_chamfered_stone_block(
        "arm_l_upper", "slate_limb", l_sh, l_el,
        wx0=0.058, wy0=0.056, wx1=0.055, wy1=0.054,
        rect=next_limb_rect({"part": "arm"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "arm_l_fore", "slate_limb", l_el + Vector((0.018, 0.0, -0.012)), l_wr,
        wx0=0.056, wy0=0.054, wx1=0.062, wy1=0.052,
        rect=next_limb_rect({"part": "arm"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "palm_l", "slate_limb", l_wr + Vector((0.012, 0.002, -0.024)), l_pm,
        wx0=0.068, wy0=0.050, wx1=0.076, wy1=0.048,
        rect=next_limb_rect({"part": "palm"}), up_hint=(0.0, -1.0, 0.0),
    )
    # Left 3 wide-splayed expressive monster claws (big C-shaped gap matching chalkfiend.jpg!)
    mb.add_chamfered_stone_block(
        "claw_l_thumb", "slate_limb",
        Vector((-0.382, -0.028, 0.516)), Vector((-0.288, -0.036, 0.580)),
        wx0=0.035, wy0=0.036, wx1=0.030, wy1=0.032,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    l_ct_kn = Vector((-0.448, -0.032, 0.662))
    mb.add_chamfered_stone_block(
        "claw_l_top_p", "slate_limb",
        Vector((-0.416, -0.028, 0.548)), l_ct_kn,
        wx0=0.036, wy0=0.036, wx1=0.032, wy1=0.034,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "claw_l_top_d", "slate_limb",
        l_ct_kn + Vector((-0.012, 0.002, -0.016)), Vector((-0.362, -0.044, 0.672)),
        wx0=0.032, wy0=0.032, wx1=0.027, wy1=0.028,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    l_co_kn = Vector((-0.498, -0.026, 0.596))
    mb.add_chamfered_stone_block(
        "claw_l_out_p", "slate_limb",
        Vector((-0.434, -0.026, 0.530)), l_co_kn,
        wx0=0.035, wy0=0.036, wx1=0.031, wy1=0.033,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "claw_l_out_d", "slate_limb",
        l_co_kn + Vector((0.008, 0.002, -0.014)), Vector((-0.456, -0.046, 0.644)),
        wx0=0.031, wy0=0.032, wx1=0.026, wy1=0.028,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )

    # Right Arm (viewer's right, +X): matching energetic RAWR claw counter-pose!
    r_sh = Vector((0.155,  0.004, 0.415))
    r_el = Vector((0.310, -0.014, 0.404))
    r_wr = Vector((0.394, -0.022, 0.512))
    r_pm = Vector((0.418, -0.026, 0.576))

    mb.add_chamfered_stone_block(
        "arm_r_upper", "slate_limb", r_sh, r_el,
        wx0=0.058, wy0=0.056, wx1=0.055, wy1=0.054,
        rect=next_limb_rect({"part": "arm"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "arm_r_fore", "slate_limb", r_el + Vector((-0.018, 0.0, -0.012)), r_wr,
        wx0=0.056, wy0=0.054, wx1=0.062, wy1=0.052,
        rect=next_limb_rect({"part": "arm"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "palm_r", "slate_limb", r_wr + Vector((-0.012, 0.002, -0.024)), r_pm,
        wx0=0.068, wy0=0.050, wx1=0.076, wy1=0.048,
        rect=next_limb_rect({"part": "palm"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "claw_r_thumb", "slate_limb",
        Vector((0.376, -0.026, 0.524)), Vector((0.288, -0.036, 0.586)),
        wx0=0.035, wy0=0.036, wx1=0.030, wy1=0.032,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    r_ct_kn = Vector((0.440, -0.030, 0.666))
    mb.add_chamfered_stone_block(
        "claw_r_top_p", "slate_limb",
        Vector((0.412, -0.026, 0.554)), r_ct_kn,
        wx0=0.036, wy0=0.036, wx1=0.032, wy1=0.034,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "claw_r_top_d", "slate_limb",
        r_ct_kn + Vector((0.012, 0.002, -0.016)), Vector((0.354, -0.042, 0.670)),
        wx0=0.032, wy0=0.032, wx1=0.027, wy1=0.028,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    r_co_kn = Vector((0.494, -0.024, 0.604))
    mb.add_chamfered_stone_block(
        "claw_r_out_p", "slate_limb",
        Vector((0.430, -0.024, 0.540)), r_co_kn,
        wx0=0.035, wy0=0.036, wx1=0.031, wy1=0.033,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_chamfered_stone_block(
        "claw_r_out_d", "slate_limb",
        r_co_kn + Vector((-0.008, 0.002, -0.014)), Vector((0.452, -0.044, 0.648)),
        wx0=0.031, wy0=0.032, wx1=0.026, wy1=0.028,
        rect=next_limb_rect({"part": "claw"}), up_hint=(0.0, -1.0, 0.0),
    )

    # 4. SHORT STUBBY ANKLES & CHUNKY FLAT-SOLED CHISELED WEDGE FEET (Z = 0.000!)
    mb.add_chamfered_stone_block(
        "leg_l", "slate_limb",
        Vector((-0.172, 0.012, 0.168)), Vector((-0.178, 0.014, 0.048)),
        wx0=0.068, wy0=0.068, wx1=0.064, wy1=0.064,
        rect=next_limb_rect({"part": "leg"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_slate_foot(
        "foot_l", center_xy=(-0.186, -0.012), yaw_rad=math.radians(-14.0),
        width=0.162, length_back=0.092, length_front=0.136,
        h_heel=0.086, h_toe=0.048, rect=r_foot_l,
    )

    mb.add_chamfered_stone_block(
        "leg_r", "slate_limb",
        Vector((0.172, 0.012, 0.168)), Vector((0.178, 0.014, 0.048)),
        wx0=0.068, wy0=0.068, wx1=0.064, wy1=0.064,
        rect=next_limb_rect({"part": "leg"}), up_hint=(0.0, -1.0, 0.0),
    )
    mb.add_slate_foot(
        "foot_r", center_xy=(0.186, -0.012), yaw_rad=math.radians(14.0),
        width=0.162, length_back=0.092, length_front=0.136,
        h_heel=0.086, h_toe=0.048, rect=r_foot_r,
    )

    assert limb_idx == 18, f"Expected 18 limb rects, used {limb_idx}"

    # -----------------------------------------------------------------------
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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
# Procedural 4 x 1024x1024 PBR Chalkboard & Pastel Doodle Texture Painter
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
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _fine_grain_2d(shape, seed=42):
    """Crisp pixel-scale powdery chalkboard tooth + micro-speckle texture."""
    rng = np.random.default_rng(seed)
    h, w = shape
    n_hi = rng.random((h, w), dtype=np.float32)
    n_mid = rng.random(((h + 1) // 2, (w + 1) // 2), dtype=np.float32)
    n_mid = np.repeat(np.repeat(n_mid, 2, axis=0), 2, axis=1)[:h, :w]
    n_lo = rng.random(((h + 3) // 4, (w + 3) // 4), dtype=np.float32)
    n_lo = np.repeat(np.repeat(n_lo, 4, axis=0), 4, axis=1)[:h, :w]
    return np.clip(0.45 * n_hi + 0.35 * n_mid + 0.20 * n_lo, 0.0, 1.0)


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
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


def _dist_to_segment(X, Z, p0, p1):
    ax, az = p0
    bx, bz = p1
    dx, dz = bx - ax, bz - az
    len2 = dx * dx + dz * dz + 1e-12
    t = np.clip(((X - ax) * dx + (Z - az) * dz) / len2, 0.0, 1.0)
    px = ax + t * dx
    pz = az + t * dz
    return np.sqrt((X - px) ** 2 + (Z - pz) ** 2)


def _dist_to_polyline(X, Z, pts, closed=False):
    dmin = np.full_like(X, 1e6, dtype=np.float32)
    n = len(pts)
    cnt = n if closed else n - 1
    for i in range(cnt):
        d = _dist_to_segment(X, Z, pts[i], pts[(i + 1) % n])
        np.minimum(dmin, d, out=dmin)
    return dmin


def _apply_chalk_stroke(col, chalk_mask, dist_field, width, rgb, grain, opacity=0.92, wobble=None):
    """
    Realistic powdery hand-drawn chalk stroke on textured schoolhouse slate!
    Lets dark slate grain peek subtly through the chalk powder for authentic 2.4m readability.
    """
    d = dist_field
    if wobble is not None:
        d = np.maximum(0.0, d + wobble * (width * 0.28))
    core = np.clip(1.0 - (d / max(1e-5, width)) ** 1.65, 0.0, 1.0)
    tooth = np.clip((grain - 0.18) / 0.68, 0.0, 1.0)
    alpha = np.clip(core * (0.48 + 0.60 * tooth) * opacity, 0.0, 0.94)
    halo = 0.10 * np.exp(-((d / (width * 1.85)) ** 2)) * grain * opacity
    a_tot = np.clip(alpha + halo, 0.0, 0.94)
    rgb_arr = np.array(rgb, dtype=np.float32)[None, None, :]
    col[:] = col * (1.0 - a_tot[:, :, None]) + rgb_arr * a_tot[:, :, None]
    np.maximum(chalk_mask, a_tot, out=chalk_mask)


def _point_in_poly(X, Z, poly_pts):
    inside = np.zeros(X.shape, dtype=bool)
    n = len(poly_pts)
    for i in range(n):
        x1, z1 = poly_pts[i]
        x2, z2 = poly_pts[(i + 1) % n]
        cond = ((z1 > Z) != (z2 > Z)) & (X < (x2 - x1) * (Z - z1) / ((z2 - z1) + 1e-12) + x1)
        inside ^= cond
    return inside


def _build_slate_base(lu, lv, seed=10):
    """
    Deep vintage schoolhouse pine-charcoal slate calibrated to chalkfiend.jpg's exact value & hue!
    Darker & richer than pass 1 so pastel chalk doodles pop cleanly in both Color & Rec.709 Luma.
    """
    h, w = lu.shape
    grain = _fine_grain_2d((h, w), seed=seed)
    cloud = _smooth_noise_2d(lu, lv, seed=seed + 1, freq_u=2.8, freq_v=2.8, octaves=4)
    # Crisp diagonal chalk-eraser sweeps across the chalkboard
    diag_u = lu * 0.78 + lv * 0.62
    diag_v = -lu * 0.62 + lv * 0.78
    eraser = _smooth_noise_2d(diag_u, diag_v, seed=seed + 2, freq_u=1.8, freq_v=11.0, octaves=3)
    scuff = np.clip((eraser - 0.54) / 0.46, 0.0, 1.0) * (0.40 + 0.60 * grain)

    # Rich deeper charcoal-pine chalkboard slate (matches chalkfiend.jpg luma!)
    slate_dark = np.array([0.140, 0.205, 0.188], dtype=np.float32)
    slate_mid  = np.array([0.210, 0.285, 0.262], dtype=np.float32)
    dust_col   = np.array([0.560, 0.610, 0.585], dtype=np.float32)

    col = slate_dark[None, None, :] * (1.0 - cloud[:, :, None]) + slate_mid[None, None, :] * cloud[:, :, None]
    col = col * (0.91 + 0.18 * grain[:, :, None])
    wipe = np.clip(0.22 * scuff + 0.08 * (cloud ** 2) * grain, 0.0, 0.34)
    col = col * (1.0 - wipe[:, :, None]) + dust_col[None, None, :] * wipe[:, :, None]

    slate_h = np.clip(0.55 * cloud + 0.25 * eraser + 0.20 * grain, 0.0, 1.0)
    return col, slate_h, grain


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.18, 0.25, 0.23], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.85
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    # Curated dusty pastel chalk palette faithfully matched to chalkfiend.jpg!
    C_WHITE    = (0.925, 0.908, 0.865)
    C_PINK     = (0.905, 0.535, 0.665)
    C_YELLOW   = (0.915, 0.870, 0.405)
    C_LAVENDER = (0.750, 0.595, 0.885)
    C_SKYBLUE  = (0.450, 0.765, 0.885)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "body_front":
            col, slate_h, grain = _build_slate_base(lu, lv, seed=101)
            chalk_mask = np.zeros_like(lu, dtype=np.float32)
            wobble = (_smooth_noise_2d(lu, lv, seed=111, freq_u=14.0, freq_v=14.0, octaves=2) - 0.5) * 2.0
            edge_break = _smooth_noise_2d(lu, lv, seed=119, freq_u=5.5, freq_v=5.5, octaves=3)

            xmin, xmax, zmin, zmax = rect.meta["xz_bounds"]
            contour_pts = rect.meta["contour_pts"]
            X = xmin + lu * (xmax - xmin)
            Z = zmin + lv * (zmax - zmin)

            # 0. Crisp chiseled outer bevel shading + organic broken chalk-dust edge wear (NOT sticker outline!)
            cx, cz = BODY_CENTER_X, BODY_CENTER_Z
            inner_rim_pts = [(cx + (px - cx) * 0.84, cz + (pz - cz) * 0.84) for (px, pz) in contour_pts]
            d_inner_rim = _dist_to_polyline(X, Z, inner_rim_pts, closed=True)
            inside_flat = _point_in_poly(X, Z, inner_rim_pts)
            col[~inside_flat] *= 0.82

            # Broken powdery chalk dust along chiseled ridge (modulated by noise so it feels natural & carved!)
            wear_a = np.clip(1.0 - (d_inner_rim / 0.008) ** 1.5, 0.0, 1.0) * np.clip((edge_break - 0.30) / 0.55, 0.0, 1.0) * grain * 0.45
            col[:] = col * (1.0 - wear_a[:, :, None]) + np.array((0.76, 0.80, 0.76), dtype=np.float32)[None, None, :] * wear_a[:, :, None]
            np.maximum(chalk_mask, wear_a, out=chalk_mask)

            # 1. CRUMBLY POWDERSPECKLED WHITE CHALK-DUST COLLAR AT APEX (tighter & crunchier than pass 1!)
            d_horn = np.sqrt(((X - 0.018) / 0.056) ** 2 + ((Z - 0.665) / 0.044) ** 2)
            ang_h = np.arctan2(Z - 0.665, X - 0.018)
            rays_h = 0.5 + 0.5 * np.sin(ang_h * 13.0 + 2.0 * wobble)
            speckle = np.clip((grain - 0.25) / 0.65, 0.0, 1.0)
            dust_burst = np.clip(
                np.exp(-(d_horn ** 2.1)) * (0.45 + 0.65 * speckle)
                + 0.36 * np.exp(-((d_horn * 0.78) ** 2.2)) * rays_h * speckle,
                0.0, 0.90,
            )
            col[:] = col * (1.0 - dust_burst[:, :, None]) + np.array(C_WHITE, dtype=np.float32)[None, None, :] * dust_burst[:, :, None]
            np.maximum(chalk_mask, dust_burst, out=chalk_mask)

            # 2. BIGGER, EXPRESSIVE CHALK-DRAWN FACE MATCHING chalkfiend.jpg!
            # Wide joyous sawtooth monster grin (5 upper zigzags + wide jagged lower jaw!)
            mouth_top = [
                (-0.132, 0.388), (-0.100, 0.354), (-0.066, 0.388),
                (-0.032, 0.352), ( 0.006, 0.396), ( 0.042, 0.362),
                ( 0.082, 0.408), ( 0.118, 0.385), ( 0.148, 0.448),
            ]
            mouth_bot = [
                ( 0.148, 0.448), ( 0.144, 0.368), ( 0.114, 0.288),
                ( 0.072, 0.258), ( 0.040, 0.298), (-0.004, 0.252),
                (-0.046, 0.292), (-0.088, 0.338), (-0.132, 0.388),
            ]
            mouth_poly = mouth_top[:-1] + mouth_bot[:-1]
            in_mouth = _point_in_poly(X, Z, mouth_poly)
            col[in_mouth] *= 0.68

            # Curved cheeky grin corner dimples
            l_dimple = [(-0.148, 0.358), (-0.142, 0.388), (-0.124, 0.408)]
            r_dimple = [( 0.136, 0.464), ( 0.154, 0.452), ( 0.166, 0.430)]
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, mouth_top), width=0.0112, rgb=C_WHITE, grain=grain, opacity=0.95, wobble=wobble)
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, mouth_bot), width=0.0112, rgb=C_WHITE, grain=grain, opacity=0.95, wobble=wobble)
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, l_dimple),  width=0.0085, rgb=C_WHITE, grain=grain, opacity=0.90, wobble=wobble)
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, r_dimple),  width=0.0085, rgb=C_WHITE, grain=grain, opacity=0.90, wobble=wobble)

            # HUGE Left Googly Eye (-X) + SMALLER Right Googly Eye (+X)
            d_eye_l_ring = np.abs(np.sqrt((X + 0.068) ** 2 + (Z - 0.486) ** 2) - 0.065)
            d_eye_l_dot  = np.sqrt((X + 0.048) ** 2 + (Z - 0.482) ** 2)
            _apply_chalk_stroke(col, chalk_mask, d_eye_l_ring, width=0.0118, rgb=C_WHITE, grain=grain, opacity=0.95, wobble=wobble)
            _apply_chalk_stroke(col, chalk_mask, d_eye_l_dot,  width=0.0155, rgb=C_WHITE, grain=grain, opacity=0.96, wobble=wobble)

            d_eye_r_ring = np.abs(np.sqrt((X - 0.080) ** 2 + (Z - 0.504) ** 2) - 0.036)
            d_eye_r_dot  = np.sqrt((X - 0.078) ** 2 + (Z - 0.504) ** 2)
            _apply_chalk_stroke(col, chalk_mask, d_eye_r_ring, width=0.0108, rgb=C_WHITE, grain=grain, opacity=0.95, wobble=wobble)
            _apply_chalk_stroke(col, chalk_mask, d_eye_r_dot,  width=0.0135, rgb=C_WHITE, grain=grain, opacity=0.96, wobble=wobble)

            # 3. CRISP PASTEL CHALK DOODLES (faithfully matched to chalkfiend.jpg!)
            # (a) Upper-left Pastel Pink 'X' above big eye
            for seg in [((-0.122, 0.625), (-0.062, 0.574)), ((-0.116, 0.568), (-0.064, 0.626))]:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, seg[0], seg[1]),
                                    width=0.0092, rgb=C_PINK, grain=grain, opacity=0.92, wobble=wobble)

            # (b) Upper-center/right Pastel Yellow radiating brow-sparks (4 short dashes!)
            yellow_sparks = [
                ((0.002, 0.570), (-0.016, 0.592)),
                ((0.034, 0.582), ( 0.026, 0.620)),
                ((0.074, 0.580), ( 0.080, 0.616)),
                ((0.112, 0.564), ( 0.132, 0.592)),
            ]
            for s0, s1 in yellow_sparks:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, s0, s1),
                                    width=0.0084, rgb=C_YELLOW, grain=grain, opacity=0.92, wobble=wobble)

            # (c) Mid-left tiny Pastel Yellow cheek dashes '='
            for s0, s1 in [((-0.190, 0.436), (-0.155, 0.442)), ((-0.178, 0.408), (-0.150, 0.416))]:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, s0, s1),
                                    width=0.0066, rgb=C_YELLOW, grain=grain, opacity=0.90, wobble=wobble)

            # (d) Lower-left Pastel Lavender 5-pointed Chalk Star!
            star_cx, star_cz = -0.214, 0.320
            star_pts = []
            for k in range(10):
                ang = math.radians(90 + k * 36)
                rr = 0.052 if k % 2 == 0 else 0.021
                star_pts.append((star_cx + rr * math.cos(ang), star_cz + rr * math.sin(ang)))
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, star_pts, closed=True),
                                width=0.0082, rgb=C_LAVENDER, grain=grain, opacity=0.93, wobble=wobble)

            # (e) Bottom-left 3-Band Pastel Rainbow (Pink outer, Yellow mid, Sky-blue inner)!
            rb_cx, rb_cz = -0.152, 0.168
            for rad, col_rb in [(0.122, C_PINK), (0.095, C_YELLOW), (0.068, C_SKYBLUE)]:
                arc_pts = [
                    (rb_cx + rad * math.cos(math.radians(a)), rb_cz + rad * math.sin(math.radians(a)))
                    for a in np.linspace(14.0, 168.0, 22)
                ]
                _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, arc_pts, closed=False),
                                    width=0.0092, rgb=col_rb, grain=grain, opacity=0.92, wobble=wobble)

            # Fluffy white chalk cloud under left edge of rainbow
            for cx_c, cz_c, rc in [(-0.258, 0.178, 0.024), (-0.232, 0.188, 0.026), (-0.204, 0.178, 0.022)]:
                pts_c = [(cx_c + rc * math.cos(a), cz_c + rc * math.sin(a)) for a in np.linspace(-0.1, math.pi + 0.1, 12)]
                _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, pts_c),
                                    width=0.0068, rgb=C_WHITE, grain=grain, opacity=0.84, wobble=wobble)

            # (f) Mid-right Pastel Pink 'X' beside right corner of grin
            for seg in [((0.172, 0.392), (0.222, 0.346)), ((0.176, 0.342), (0.218, 0.396))]:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, seg[0], seg[1]),
                                    width=0.0088, rgb=C_PINK, grain=grain, opacity=0.93, wobble=wobble)

            # (g) Lower-right Pastel Yellow Chalk Spiral!
            sp_cx, sp_cz = 0.244, 0.278
            sp_pts = []
            for t_sp in np.linspace(0.0, 3.6 * math.pi, 36):
                rr = 0.004 + 0.048 * (t_sp / (3.6 * math.pi))
                sp_pts.append((sp_cx + rr * math.cos(t_sp + 0.5), sp_cz + rr * math.sin(t_sp + 0.5)))
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, sp_pts, closed=False),
                                width=0.0078, rgb=C_YELLOW, grain=grain, opacity=0.93, wobble=wobble)

            # (h) Bottom-right White Chalk Scalloped Cloud!
            for cx_c, cz_c, rc in [(0.122, 0.194, 0.026), (0.160, 0.214, 0.030), (0.202, 0.206, 0.028), (0.238, 0.192, 0.024)]:
                pts_c = [(cx_c + rc * math.cos(a), cz_c + rc * math.sin(a)) for a in np.linspace(-0.2, math.pi + 0.2, 12)]
                _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, pts_c),
                                    width=0.0080, rgb=C_WHITE, grain=grain, opacity=0.90, wobble=wobble)

            # (i) Subtle diagonal chalk smudge scuff under chin (authentic classroom slate feel!)
            for seg in [((0.020, 0.196), (0.095, 0.252)), ((0.044, 0.182), (0.112, 0.236))]:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, seg[0], seg[1]),
                                    width=0.011, rgb=C_WHITE, grain=grain, opacity=0.26, wobble=wobble)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao = np.where(inside_flat, 0.94 + 0.06 * slate_h, 0.78 + 0.16 * slate_h)
            ao = np.where(in_mouth, ao * 0.86, ao)
            orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.82 + 0.05 * (1.0 - slate_h) + 0.11 * chalk_mask, 0.78, 0.95)
            orm[y0:y1, x0:x1, 2] = 0.0
            h_tot = np.clip(0.75 * slate_h + 0.25 * chalk_mask, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=1.55)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "body_back":
            col, slate_h, grain = _build_slate_base(lu, lv, seed=202)
            chalk_mask = np.zeros_like(lu, dtype=np.float32)
            wobble = (_smooth_noise_2d(lu, lv, seed=212, freq_u=14.0, freq_v=14.0, octaves=2) - 0.5) * 2.0
            edge_break = _smooth_noise_2d(lu, lv, seed=219, freq_u=5.5, freq_v=5.5, octaves=3)

            xmin, xmax, zmin, zmax = rect.meta["xz_bounds"]
            contour_pts = rect.meta["contour_pts"]
            X = xmax - lu * (xmax - xmin)
            Z = zmin + lv * (zmax - zmin)

            cx, cz = BODY_CENTER_X, BODY_CENTER_Z
            inner_rim_pts = [(cx + (px - cx) * 0.82, cz + (pz - cz) * 0.82) for (px, pz) in contour_pts]
            inside_flat = _point_in_poly(X, Z, inner_rim_pts)
            col[~inside_flat] *= 0.82

            d_brim = _dist_to_polyline(X, Z, inner_rim_pts, closed=True)
            wear_a = np.clip(1.0 - (d_brim / 0.008) ** 1.5, 0.0, 1.0) * np.clip((edge_break - 0.32) / 0.55, 0.0, 1.0) * grain * 0.42
            col[:] = col * (1.0 - wear_a[:, :, None]) + np.array((0.74, 0.78, 0.74), dtype=np.float32)[None, None, :] * wear_a[:, :, None]
            np.maximum(chalk_mask, wear_a, out=chalk_mask)

            # Tight crumbly chalk-dust collar at back of apex horn socket
            d_horn = np.sqrt(((X - 0.018) / 0.056) ** 2 + ((Z - 0.660) / 0.046) ** 2)
            speckle = np.clip((grain - 0.25) / 0.65, 0.0, 1.0)
            dust_b = np.clip(np.exp(-(d_horn ** 2.1)) * (0.42 + 0.60 * speckle), 0.0, 0.82)
            col[:] = col * (1.0 - dust_b[:, :, None]) + np.array(C_WHITE, dtype=np.float32)[None, None, :] * dust_b[:, :, None]
            np.maximum(chalk_mask, dust_b, out=chalk_mask)

            # Playful 360-deg back-of-slate pastel chalk doodles
            star_pts = [
                (0.005 + (0.068 if k % 2 == 0 else 0.028) * math.cos(math.radians(82 + k * 36)),
                 0.460 + (0.068 if k % 2 == 0 else 0.028) * math.sin(math.radians(82 + k * 36)))
                for k in range(10)
            ]
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, star_pts, closed=True),
                                width=0.0092, rgb=C_SKYBLUE, grain=grain, opacity=0.90, wobble=wobble)

            sp_pts = [
                (-0.125 + (0.005 + 0.052 * (t_sp / (3.6 * math.pi))) * math.cos(t_sp),
                  0.278 + (0.005 + 0.052 * (t_sp / (3.6 * math.pi))) * math.sin(t_sp))
                for t_sp in np.linspace(0.0, 3.6 * math.pi, 36)
            ]
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, sp_pts),
                                width=0.0082, rgb=C_PINK, grain=grain, opacity=0.90, wobble=wobble)

            zz_pts = [(0.020, 0.258), (0.064, 0.304), (0.106, 0.254), (0.152, 0.302), (0.194, 0.252)]
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, zz_pts),
                                width=0.0086, rgb=C_YELLOW, grain=grain, opacity=0.90, wobble=wobble)

            st2 = [
                (-0.088 + (0.036 if k % 2 == 0 else 0.015) * math.cos(math.radians(90 + k * 36)),
                  0.555 + (0.036 if k % 2 == 0 else 0.015) * math.sin(math.radians(90 + k * 36)))
                for k in range(10)
            ]
            _apply_chalk_stroke(col, chalk_mask, _dist_to_polyline(X, Z, st2, closed=True),
                                width=0.0074, rgb=C_LAVENDER, grain=grain, opacity=0.88, wobble=wobble)
            for seg in [((0.092, 0.410), (0.142, 0.360)), ((0.096, 0.358), (0.138, 0.412))]:
                _apply_chalk_stroke(col, chalk_mask, _dist_to_segment(X, Z, seg[0], seg[1]),
                                    width=0.0080, rgb=C_WHITE, grain=grain, opacity=0.86, wobble=wobble)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(np.where(inside_flat, 0.92, 0.78) + 0.06 * slate_h, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.83 + 0.05 * (1.0 - slate_h) + 0.10 * chalk_mask, 0.78, 0.95)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(0.75 * slate_h + 0.25 * chalk_mask, 0.0, 1.0), strength=1.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "body_side":
            col, slate_h, grain = _build_slate_base(lu, lv, seed=303)
            strata = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 7.0 + 0.4 * _smooth_noise_2d(lu, lv, seed=309, freq_u=6.0, freq_v=3.0, octaves=2)))
            col *= (0.76 + 0.24 * strata[:, :, None])
            edge_break = _smooth_noise_2d(lu, lv, seed=315, freq_u=10.0, freq_v=2.0, octaves=2)
            edge_d = np.minimum(lv, 1.0 - lv)
            chalk_edge = np.clip(1.0 - (edge_d / 0.10) ** 1.5, 0.0, 1.0) * (0.35 + 0.65 * grain) * np.clip(edge_break + 0.15, 0.0, 1.0) * 0.42
            col = col * (1.0 - chalk_edge[:, :, None]) + np.array(C_WHITE, dtype=np.float32)[None, None, :] * chalk_edge[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.18 * strata, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 + 0.08 * chalk_edge, 0.78, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(0.55 * strata + 0.45 * slate_h, 0.0, 1.0), strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "chalk_horn":
            h, w = lu.shape
            grain = _fine_grain_2d((h, w), seed=404)
            streak = _smooth_noise_2d(lu, lv, seed=405, freq_u=14.0, freq_v=2.2, octaves=3)
            mottle = _smooth_noise_2d(lu, lv, seed=406, freq_u=4.0, freq_v=4.0, octaves=3)

            chalk_lo = np.array([0.755, 0.735, 0.692], dtype=np.float32)
            chalk_hi = np.array([0.945, 0.935, 0.908], dtype=np.float32)
            mix_c = np.clip(0.50 * mottle + 0.28 * streak + 0.22 * grain, 0.0, 1.0)
            col = chalk_lo[None, None, :] * (1.0 - mix_c[:, :, None]) + chalk_hi[None, None, :] * mix_c[:, :, None]

            collar = np.clip((0.22 - lv) / 0.22, 0.0, 1.0) * (0.4 + 0.6 * grain) * 0.30
            col = col * (1.0 - collar[:, :, None]) + np.array([0.22, 0.29, 0.27], dtype=np.float32)[None, None, :] * collar[:, :, None]

            d_tip = np.sqrt((lu - 0.30) ** 2 + (lv - 0.84) ** 2)
            tip_scuff = np.exp(-((d_tip / 0.12) ** 2)) * (0.7 + 0.3 * grain)
            col = np.clip(col + tip_scuff[:, :, None] * 0.04, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * mix_c, 0.82, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.90 + 0.06 * grain, 0.86, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(mix_c, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "slate_limb":
            # === CHISELED SLATE ARMS, PALMS, CLAWS & ANKLES WITH SKETCHY WHITE-CHALK EDGE HIGHLIGHTS ===
            col, slate_h, grain = _build_slate_base(lu, lv, seed=500 + idx * 11)
            edge_break = _smooth_noise_2d(lu, lv, seed=520 + idx * 7, freq_u=7.0, freq_v=7.0, octaves=2)
            chalk_mask = np.zeros_like(lu, dtype=np.float32)

            u_norm = np.clip((lu - 0.02) / 0.96, 0.0, 1.0)
            in_side = (lv <= 0.68)

            cham_centers = [1.5 / 8.0, 3.5 / 8.0, 5.5 / 8.0, 7.5 / 8.0]
            d_cham = np.full_like(lu, 1.0)
            for cc in cham_centers:
                np.minimum(d_cham, np.abs(u_norm - cc), out=d_cham)

            part = rect.meta.get("part", "arm")
            # Crisp sketchy chalk edge-highlighting on claws & palms; subtler organic edge dust on arms/legs!
            if part == "claw":
                line_w, edge_str, end_str = 0.048, 0.96, 0.84
            elif part == "palm":
                line_w, edge_str, end_str = 0.042, 0.84, 0.64
            elif part == "leg":
                line_w, edge_str, end_str = 0.032, 0.46, 0.28
            else:
                line_w, edge_str, end_str = 0.034, 0.58, 0.36

            core_u = np.clip(1.0 - (d_cham / line_w) ** 1.6, 0.0, 1.0) * in_side.astype(np.float32)
            # Highlight distal end rim strongly on claws/palms (avoid grid-like stripes on mid-arm joints!)
            d_end_v = np.abs(lv - 0.575) if part == "claw" else np.minimum(np.abs(lv - 0.115), np.abs(lv - 0.575))
            core_v = np.clip(1.0 - (d_end_v / 0.032) ** 1.6, 0.0, 1.0) * in_side.astype(np.float32) * (end_str / max(0.1, edge_str))

            d_cap2 = np.abs(np.sqrt((lu - 0.74) ** 2 + (lv - 0.83) ** 2) - 0.118)
            core_cap = np.clip(1.0 - (d_cap2 / 0.025) ** 1.6, 0.0, 1.0) * (~in_side).astype(np.float32) * (end_str / max(0.1, edge_str))

            tooth = np.clip((grain - 0.16) / 0.66, 0.0, 1.0) * (0.68 + 0.42 * edge_break)
            chalk_a = np.clip(np.maximum(np.maximum(core_u, core_v), core_cap) * tooth * edge_str, 0.0, 0.94)
            col = col * (1.0 - chalk_a[:, :, None]) + np.array(C_WHITE, dtype=np.float32)[None, None, :] * chalk_a[:, :, None]
            chalk_mask = chalk_a

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.18 * slate_h, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.83 + 0.10 * chalk_mask, 0.78, 0.95)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(0.75 * slate_h + 0.25 * chalk_mask, 0.0, 1.0), strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "slate_foot":
            # === CHISELED SLATE FOOT WITH CLEAN WHITE-CHALK RIM + 3 SPACED TOE LINES! ===
            col, slate_h, grain = _build_slate_base(lu, lv, seed=700 + idx * 17)
            chalk_mask = np.zeros_like(lu, dtype=np.float32)
            wobble = (_smooth_noise_2d(lu, lv, seed=710 + idx, freq_u=12.0, freq_v=12.0, octaves=2) - 0.5) * 2.0

            # 1. Top bridge & front-bevel region (v in [0.03, 0.53]): clean chalk rectangle + 2 toe dividers!
            in_top = (lv <= 0.55)
            foot_rim = [(0.16, 0.10), (0.84, 0.10), (0.86, 0.46), (0.14, 0.46)]
            d_frim = _dist_to_polyline(lu, lv, foot_rim, closed=True)
            _apply_chalk_stroke(col, chalk_mask, np.where(in_top, d_frim, 1.0),
                                width=0.028, rgb=C_WHITE, grain=grain, opacity=0.86, wobble=wobble)
            for u_toe in (0.38, 0.62):
                d_t = _dist_to_segment(lu, lv, (u_toe, 0.02), (u_toe, 0.16))
                _apply_chalk_stroke(col, chalk_mask, np.where(in_top, d_t, 1.0),
                                    width=0.024, rgb=C_WHITE, grain=grain, opacity=0.86, wobble=wobble)

            # 2. Lower toe/side skirt strip (v in [0.57, 0.85]):
            # Panel s=7 (FRONT TOE FACE) spans u in [0.60, 0.96] -> HUGE clean space for 3 spaced dark slate toes!
            in_skirt = (lv >= 0.56) & (lv <= 0.87)
            d_sk_top = np.abs(lv - 0.835)
            _apply_chalk_stroke(col, chalk_mask, np.where(in_skirt, d_sk_top, 1.0),
                                width=0.024, rgb=C_WHITE, grain=grain, opacity=0.84, wobble=wobble)
            # Crisp spaced vertical chalk toe lines across [0.60 .. 0.96]: left edge, toe1/2, toe2/3, right edge!
            for u_sk in (0.615, 0.725, 0.835, 0.945):
                d_st = _dist_to_segment(lu, lv, (u_sk, 0.57), (u_sk, 0.84))
                _apply_chalk_stroke(col, chalk_mask, np.where(in_skirt, d_st, 1.0),
                                    width=0.017, rgb=C_WHITE, grain=grain, opacity=0.88, wobble=wobble)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.16 * slate_h, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 + 0.10 * chalk_mask, 0.78, 0.95)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(0.75 * slate_h + 0.25 * chalk_mask, 0.0, 1.0), strength=1.9)
            emi[y0:y1, x0:x1] = 0.0

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Chalkfiend)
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
    nrm_node.inputs["Strength"].default_value = 0.78
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB matte black -> Strength 0.01 ensures glTF packs all 4 maps cleanly!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.01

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

    world = bpy.data.worlds.new("Chalkfiend_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.46, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.62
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


def setup_studio_lights(target=(0.0, 0.0, 0.41)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.20, 2.05), t, 155.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 125.0, 1.7, (1.0, 0.98, 0.97))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (0.96, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="chalkfiend_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.41))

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

    # Matched 3/4 (matching chalkfiend.jpg's framing & angle closely!)
    im_3q = render_view("matched_3q", (-0.54, -1.56, 0.54), (0.0, 0.0, 0.40), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.66, 0.41), (0.0, 0.0, 0.40), lens=50.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.20, 1.32, 0.54), (0.0, 0.0, 0.40), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "chalkfiend":
            orig_obj = o
            orig_obj.name = "orig_chalkfiend"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.52
    HERO_SCALE = 1.00
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 26, 26), outline=(124, 152, 142))
            draw.text((x0 + 7, y0 + 3), txt, fill=(248, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (chalkfiend.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y)", im_front, to_rec709_luma(im_front)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 26, 25))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(30, 42, 39))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 152, 142), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Chalkfiend (chalkfiend, Gallery #70, Vinyl Vault) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 246, 238), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(188, 206, 198), font=f_sub)

    row_meta = [
        ("COLOR", (46, 78, 70), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 244, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 46, 43))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 242, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(84, 108, 100), width=1)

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

    print("[1/6] Building clean low-poly Chalkfiend mesh...")
    obj, atlas, shells_info = build_chalkfiend_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 PBR chalkboard & pastel doodle textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 chalkfiend.glb...")
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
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
    print("      check-sculpt.mjs exit:", cs_proc.returncode)
    for ln in cs_proc.stdout.splitlines():
        print("       ", ln)

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 70,
        "collection": "Vinyl Vault",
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
            "original_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
