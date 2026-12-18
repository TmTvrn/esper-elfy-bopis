#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Palm Sentinel (Palmscope, Gallery #33, Robot Commander)
"A giant open palm brings its bright amber lens to the front of a box"

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for palm_sentinel:
  - Target budget: ~2,000-3,400 tris (aiming ~2,150-2,480 tris vs 2,628 packed loop.glb tris)
  - 1 OPAQUE PBR material (M_PalmSentinel), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "palm_sentinel"
  - Exact extras: {"model": "palm_sentinel", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to palm_sentinel.jpg & loop.glb canonical footprint (~0.954 x 0.553 x 1.000):
      1. Ancient weathered sandstone-bronze & verdigris-patina faceted sentinel robot body
         over a dark slate-teal angular low-poly skeletal frame
      2. Iconic wide 4-sided pyramidal hooded helm (split verdigris/sandstone patina) casting
         deep shadow over two recessed glowing trapezoidal amber optical eyes
      3. Dramatic V-shaped chest gorget with hanging sandstone tabards, layered upper mantle,
         and angular pentagonal waist tasset skirt
      4. Giant raised left open palm (+X, -Y) featuring a thick chamfered octagonal recessed
         bezel housing a gleaming mosaic-faceted glowing amber optical cabochon lens, crowned
         by 4 bold splayed 2-segment articulated mechanical fingers with verdigris tips
      5. Lowered right open palm (-X, -Y) with chunky octagonal gauntlet cuff, matching
         recessed glowing amber palm lens, and 4 articulated downward-curled mechanical fingers
      6. Sweeping 2-tier hinged armored cape fanning diagonally behind/below the giant palm
      7. Dynamic action stance with extended left spire-boot grounded cleanly at Z=0.0 and
         bent right knee hovering dynamically in stride
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/palm_sentinel"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/palm_sentinel.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "palm_sentinel"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PalmSentinel"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_LOOP_TRIS = 2628
ORIG_LOOP_DIMS = [0.9544, 0.5531, 1.0]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocator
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


class RectPool:
    def __init__(self, rects: list[AtlasRect]):
        self.rects = rects
        self.idx = 0

    def take(self, name: str | None = None, role: str | None = None, meta: dict | None = None) -> AtlasRect:
        assert self.idx < len(self.rects), f"RectPool exhausted at {self.idx} (name={name})"
        r = self.rects[self.idx]
        self.idx += 1
        if name is not None:
            r.name = name
        if role is not None:
            r.role = role
        if meta is not None:
            r.meta.update(meta)
        return r


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003) -> list[AtlasRect]:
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


def _sub_rect_uvs(col: int, row: int, cols: int, rows: int, pad: float = 0.04) -> tuple[float, float, float, float]:
    cw = 1.0 / cols
    ch = 1.0 / rows
    u0 = col * cw + pad * cw
    u1 = (col + 1) * cw - pad * cw
    v0 = 1.0 - (row + 1) * ch + pad * ch
    v1 = 1.0 - row * ch - pad * ch
    return u0, v0, u1, v1


def make_basis(z_dir: Vector, up_hint: Vector = Vector((0, 0, 1))) -> Matrix:
    """Build orthonormal right-handed 3x3 rotation matrix whose local +Z aligns with z_dir."""
    z = z_dir.normalized()
    if abs(z.dot(up_hint.normalized())) > 0.96:
        up_hint = Vector((1, 0, 0))
    x = up_hint.cross(z).normalized()
    y = z.cross(x).normalized()
    m = Matrix((
        (x.x, y.x, z.x, 0.0),
        (x.y, y.y, z.y, 0.0),
        (x.z, y.z, z.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    return m


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Zero Opposing Normals, Zero UV Overlap)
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
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has near-zero volume ({vol})"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_box(self, name: str, role: str, corners8: list[Vector], rect: AtlasRect):
        """Watertight 8-corner hexahedron. Bottom 0..3 CCW from +Z, top 4..7 CCW from +Z."""
        verts = [Vector(c) for c in corners8]
        quads = [
            (0, 1, 5, 4),  # front
            (1, 2, 6, 5),  # right
            (2, 3, 7, 6),  # back
            (3, 0, 4, 7),  # left
            (4, 5, 6, 7),  # top
            (3, 2, 1, 0),  # bottom
        ]
        tris, uvs = [], []
        for qi, (a, b, c, d) in enumerate(quads):
            u0, v0, u1, v1 = _sub_rect_uvs(qi % 3, qi // 3, 3, 2, pad=0.05)
            tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_tapered_box(self, name: str, role: str, p0: Vector, p1: Vector,
                        size0: tuple[float, float], size1: tuple[float, float],
                        rect: AtlasRect, up_hint: Vector = Vector((0, 0, 1)), roll_deg: float = 0.0):
        """Tapered rectangular beam/plate from p0 to p1 with cross-sections (wx, wy)."""
        axis = p1 - p0
        length = axis.length
        assert length > 1e-5
        m = make_basis(axis, up_hint)
        if abs(roll_deg) > 1e-4:
            m = m @ Matrix.Rotation(math.radians(roll_deg), 4, "Z")

        hx0, hy0 = size0[0] * 0.5, size0[1] * 0.5
        hx1, hy1 = size1[0] * 0.5, size1[1] * 0.5
        local_pts = [
            Vector((-hx0, -hy0, 0.0)), Vector((+hx0, -hy0, 0.0)),
            Vector((+hx0, +hy0, 0.0)), Vector((-hx0, +hy0, 0.0)),
            Vector((-hx1, -hy1, length)), Vector((+hx1, -hy1, length)),
            Vector((+hx1, +hy1, length)), Vector((-hx1, +hy1, length)),
        ]
        world_pts = [p0 + (m @ pt) for pt in local_pts]
        self.add_box(name, role, world_pts, rect)

    def add_chamfer_finger_seg(self, name: str, role: str, p0: Vector, p1: Vector,
                               size0: tuple[float, float], size1: tuple[float, float],
                               rect: AtlasRect, up_hint: Vector = Vector((0, 0, 1)),
                               roll_deg: float = 0.0, bevel: float = 0.14):
        """Crisp 8-sided chamfered rectangular prism (mechanical finger / armor block)."""
        axis = p1 - p0
        length = axis.length
        m = make_basis(axis, up_hint)
        if abs(roll_deg) > 1e-4:
            m = m @ Matrix.Rotation(math.radians(roll_deg), 4, "Z")

        def chamfer_ring(hx, hy, z):
            bx, by = hx * (1.0 - bevel), hy * (1.0 - bevel)
            return [
                Vector((-bx, -hy, z)), Vector((+bx, -hy, z)),
                Vector((+hx, -by, z)), Vector((+hx, +by, z)),
                Vector((+bx, +hy, z)), Vector((-bx, +hy, z)),
                Vector((-hx, +by, z)), Vector((-hx, -by, z)),
            ]

        r0 = chamfer_ring(size0[0] * 0.5, size0[1] * 0.5, 0.0)
        r1 = chamfer_ring(size1[0] * 0.5, size1[1] * 0.5, length)
        c0 = Vector((0.0, 0.0, 0.0))
        c1 = Vector((0.0, 0.0, length))
        verts = [p0 + (m @ pt) for pt in (r0 + r1 + [c0, c1])]
        ic0, ic1 = 16, 17

        tris, uvs = [], []
        # Side strip: V in [0.04..0.72], U across 8 faces
        for i in range(8):
            j = (i + 1) % 8
            u0 = 0.03 + (i / 8.0) * 0.94
            u1 = 0.03 + ((i + 1) / 8.0) * 0.94
            v0, v1 = 0.04, 0.72
            tris.append((i, j, 8 + j)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((i, 8 + j, 8 + i)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        # Bottom cap (left square in top UV band) & Top cap (right square in top UV band)
        for i in range(8):
            j = (i + 1) % 8
            a0 = 2.0 * math.pi * i / 8.0
            a1 = 2.0 * math.pi * j / 8.0
            # Bottom cap (center at 0.25, 0.86)
            bu_c, bv_c, br = 0.25, 0.86, 0.11
            tris.append((ic0, j, i))
            uvs.append(((bu_c, bv_c), (bu_c + br * math.cos(a1), bv_c + br * math.sin(a1)),
                        (bu_c + br * math.cos(a0), bv_c + br * math.sin(a0))))
            # Top cap (center at 0.75, 0.86)
            tu_c, tv_c, tr = 0.75, 0.86, 0.11
            tris.append((ic1, 8 + i, 8 + j))
            uvs.append(((tu_c, tv_c), (tu_c + tr * math.cos(a0), tv_c + tr * math.sin(a0)),
                        (tu_c + tr * math.cos(a1), tv_c + tr * math.sin(a1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_faceted_frustum(self, name: str, role: str, p0: Vector, p1: Vector,
                            r0_xy: tuple[float, float], r1_xy: tuple[float, float],
                            sides: int, rect: AtlasRect,
                            up_hint: Vector = Vector((0, 0, 1)), roll_deg: float = 0.0,
                            mid_bulge: float = 0.0, phase_rad: float = 0.0):
        """Watertight N-sided faceted limb/torso/cuff frustum (optional mid ring bulge)."""
        axis = p1 - p0
        length = axis.length
        m = make_basis(axis, up_hint)
        if abs(roll_deg) > 1e-4:
            m = m @ Matrix.Rotation(math.radians(roll_deg), 4, "Z")

        if abs(mid_bulge) > 1e-5:
            rings_spec = [
                (0.0, r0_xy[0], r0_xy[1]),
                (0.5, 0.5 * (r0_xy[0] + r1_xy[0]) * (1.0 + mid_bulge),
                      0.5 * (r0_xy[1] + r1_xy[1]) * (1.0 + mid_bulge)),
                (1.0, r1_xy[0], r1_xy[1]),
            ]
        else:
            rings_spec = [(0.0, r0_xy[0], r0_xy[1]), (1.0, r1_xy[0], r1_xy[1])]

        local_verts = []
        for frac, rx, ry in rings_spec:
            z = frac * length
            for i in range(sides):
                ang = phase_rad + 2.0 * math.pi * i / sides
                local_verts.append(Vector((rx * math.cos(ang), ry * math.sin(ang), z)))
        ic0 = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, 0.0)))
        ic1 = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, length)))

        verts = [p0 + (m @ pt) for pt in local_verts]
        tris, uvs = [], []
        nr = len(rings_spec)

        for r in range(nr - 1):
            v0 = 0.04 + (r / (nr - 1)) * 0.68
            v1 = 0.04 + ((r + 1) / (nr - 1)) * 0.68
            for i in range(sides):
                j = (i + 1) % sides
                a = r * sides + i
                b = r * sides + j
                c = (r + 1) * sides + j
                d = (r + 1) * sides + i
                u0 = 0.03 + (i / sides) * 0.94
                u1 = 0.03 + ((i + 1) / sides) * 0.94
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_off = (nr - 1) * sides
        for i in range(sides):
            j = (i + 1) % sides
            a0 = 2.0 * math.pi * i / sides
            a1 = 2.0 * math.pi * j / sides
            tris.append((ic0, j, i))
            uvs.append(((0.25, 0.86), (0.25 + 0.11 * math.cos(a1), 0.86 + 0.11 * math.sin(a1)),
                        (0.25 + 0.11 * math.cos(a0), 0.86 + 0.11 * math.sin(a0))))
            tris.append((ic1, top_off + i, top_off + j))
            uvs.append(((0.75, 0.86), (0.75 + 0.11 * math.cos(a0), 0.86 + 0.11 * math.sin(a0)),
                        (0.75 + 0.11 * math.cos(a1), 0.86 + 0.11 * math.sin(a1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_palm_bezel_housing(self, name: str, role: str, center: Vector,
                               palm_normal: Vector, up_hint: Vector,
                               r_outer_x: float, r_outer_y: float,
                               r_bezel_in: float, half_thick: float,
                               lip_proud: float, socket_depth: float,
                               sides: int, rect: AtlasRect,
                               roll_deg: float = 0.0, back_bulge: float = 0.015):
        """
        Thick watertight faceted octagonal/heptagonal open-palm housing with:
          - Sculpted solid beveled back plate
          - Thick outer faceted stone perimeter walls
          - Raised chamfered front verdigris-patina bezel rim
          - Recessed inner socket bowl that cradles the glowing amber optical lens!
        Local +Z points along palm_normal (outward from the palm face toward viewer).
        """
        m = make_basis(palm_normal, up_hint)
        if abs(roll_deg) > 1e-4:
            m = m @ Matrix.Rotation(math.radians(roll_deg), 4, "Z")

        # 5 concentric rings + 2 center vertices (front socket center & back center)
        # Ring 0: back bevel inner (r*0.76, z = -half_thick - back_bulge)
        # Ring 1: back outer perimeter (r_out, z = -half_thick)
        # Ring 2: front outer perimeter (r_out, z = +half_thick)
        # Ring 3: front raised bezel inner lip (r_bezel_in, z = +half_thick + lip_proud)
        # Ring 4: recessed socket floor perimeter (r_bezel_in*0.86, z = +half_thick - socket_depth)
        phase = math.pi / sides
        ring_specs = [
            (r_outer_x * 0.72, r_outer_y * 0.72, -half_thick - back_bulge * 0.7),
            (r_outer_x,        r_outer_y,        -half_thick),
            (r_outer_x * 0.98, r_outer_y * 0.98, +half_thick),
            (r_bezel_in,       r_bezel_in,       +half_thick + lip_proud),
            (r_bezel_in * 0.85, r_bezel_in * 0.85, +half_thick - socket_depth),
        ]
        local_verts = []
        for rx, ry, z in ring_specs:
            for i in range(sides):
                ang = phase + 2.0 * math.pi * i / sides
                local_verts.append(Vector((rx * math.cos(ang), ry * math.sin(ang), z)))
        i_back_c = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -half_thick - back_bulge)))
        i_sock_c = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, +half_thick - socket_depth - 0.005)))

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs = [], []

        # Map front bezel + socket into top half of atlas rect (V: 0.45..0.98)
        # Map side wall + back plate into bottom half (V: 0.02..0.42)
        # 1) Back center fan (Ring 0 -> back_c): UV disc centered at (0.24, 0.21), r=0.17
        for i in range(sides):
            j = (i + 1) % sides
            a0 = phase + 2.0 * math.pi * i / sides
            a1 = phase + 2.0 * math.pi * j / sides
            tris.append((i_back_c, j, i))
            uvs.append((
                (0.24, 0.21),
                (0.24 + 0.14 * math.cos(a1), 0.21 + 0.14 * math.sin(a1)),
                (0.24 + 0.14 * math.cos(a0), 0.21 + 0.14 * math.sin(a0)),
            ))

        # 2) Back bevel (Ring 0 -> Ring 1) & Outer perimeter wall (Ring 1 -> Ring 2):
        #    Packed neatly in bottom-right strip U: [0.46..0.97], V: [0.03..0.41]
        for seg_idx, (r_a, r_b, v0, v1) in enumerate([(0, 1, 0.03, 0.19), (1, 2, 0.21, 0.40)]):
            for i in range(sides):
                j = (i + 1) % sides
                u0 = 0.46 + (i / sides) * 0.51
                u1 = 0.46 + ((i + 1) / sides) * 0.51
                a = r_a * sides + i
                b = r_a * sides + j
                c = r_b * sides + j
                d = r_b * sides + i
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        # 3) Front chamfered bezel (Ring 2 -> Ring 3), Socket wall (Ring 3 -> Ring 4),
        #    and Socket floor (Ring 4 -> sock_c):
        #    Concentric polar disc in top half centered at (0.50, 0.71), max radius = 0.26!
        #    Outer sandstone rim [r=0.25 -> 0.15], recessed verdigris/dark socket [r=0.15 -> 0.0]
        cx_u, cy_v = 0.50, 0.71
        r_uv = {2: 0.255, 3: 0.155, 4: 0.090}
        for r_a, r_b in [(2, 3), (3, 4)]:
            ra_u, rb_u = r_uv[r_a], r_uv[r_b]
            for i in range(sides):
                j = (i + 1) % sides
                a0 = phase + 2.0 * math.pi * i / sides
                a1 = phase + 2.0 * math.pi * j / sides
                va = r_a * sides + i
                vb = r_a * sides + j
                vc = r_b * sides + j
                vd = r_b * sides + i
                ua = (cx_u + ra_u * math.cos(a0), cy_v + ra_u * math.sin(a0))
                ub = (cx_u + ra_u * math.cos(a1), cy_v + ra_u * math.sin(a1))
                uc = (cx_u + rb_u * math.cos(a1), cy_v + rb_u * math.sin(a1))
                ud = (cx_u + rb_u * math.cos(a0), cy_v + rb_u * math.sin(a0))
                tris.append((va, vb, vc)); uvs.append((ua, ub, uc))
                tris.append((va, vc, vd)); uvs.append((ua, uc, ud))

        for i in range(sides):
            j = (i + 1) % sides
            a0 = phase + 2.0 * math.pi * i / sides
            a1 = phase + 2.0 * math.pi * j / sides
            va = 4 * sides + i
            vb = 4 * sides + j
            ua = (cx_u + r_uv[4] * math.cos(a0), cy_v + r_uv[4] * math.sin(a0))
            ub = (cx_u + r_uv[4] * math.cos(a1), cy_v + r_uv[4] * math.sin(a1))
            tris.append((va, vb, i_sock_c))
            uvs.append((ua, ub, (cx_u, cy_v)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_amber_lens_dome(self, name: str, role: str, center: Vector,
                            palm_normal: Vector, up_hint: Vector,
                            radius: float, dome_height: float, back_depth: float,
                            n_seg: int, n_rings: int, rect: AtlasRect):
        """
        Watertight cabochon amber optical lens dome.
        Front hemisphere uses smooth normals and clean polar-disc UVs (center at 0.50, 0.56)
        so our painted pixel-faceted glowing amber mosaic maps distortion-free onto the orb!
        Back cap sits embedded deep inside the palm socket.
        """
        m = make_basis(palm_normal, up_hint)
        local_verts = []
        # Front apex
        local_verts.append(Vector((0.0, 0.0, dome_height)))
        # Rings from near-apex down to equator (z = 0)
        for ri in range(1, n_rings + 1):
            theta = (math.pi * 0.5) * (ri / n_rings)
            rr = radius * math.sin(theta)
            zz = dome_height * math.cos(theta)
            for si in range(n_seg):
                phi = 2.0 * math.pi * si / n_seg
                local_verts.append(Vector((rr * math.cos(phi), rr * math.sin(phi), zz)))
        # Back rim embedded inside socket
        back_ring_start = len(local_verts)
        for si in range(n_seg):
            phi = 2.0 * math.pi * si / n_seg
            local_verts.append(Vector((radius * 0.84 * math.cos(phi), radius * 0.84 * math.sin(phi), -back_depth)))
        i_back_c = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -back_depth - 0.008)))

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs, smooths = [], [], []

        # Front polar disc UV centered at (0.50, 0.58), radius 0.38
        fcx, fcy, fr_max = 0.50, 0.58, 0.38

        def dome_uv(ring_idx: int, seg_idx: int):
            frac = ring_idx / n_rings
            phi = 2.0 * math.pi * seg_idx / n_seg
            return (fcx + fr_max * frac * math.cos(phi), fcy + fr_max * frac * math.sin(phi))

        # Apex cap triangles
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            tris.append((0, 1 + si, 1 + sj))
            uvs.append(((fcx, fcy), dome_uv(1, si), dome_uv(1, sj)))
            smooths.append(True)

        # Dome rings
        for ri in range(1, n_rings):
            r0 = 1 + (ri - 1) * n_seg
            r1 = 1 + ri * n_seg
            for si in range(n_seg):
                sj = (si + 1) % n_seg
                u00, u01 = dome_uv(ri, si), dome_uv(ri, sj)
                u10, u11 = dome_uv(ri + 1, si), dome_uv(ri + 1, sj)
                tris.append((r0 + si, r1 + si, r1 + sj)); uvs.append((u00, u10, u11)); smooths.append(True)
                tris.append((r0 + si, r1 + sj, r0 + sj)); uvs.append((u00, u11, u01)); smooths.append(True)

        # Back rim collar & back cap packed safely in bottom strip V: [0.02..0.15] (strictly non-overlapping!)
        eq_start = 1 + (n_rings - 1) * n_seg
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            u0 = 0.04 + (si / n_seg) * 0.44
            u1 = 0.04 + ((si + 1) / n_seg) * 0.44
            tris.append((eq_start + si, back_ring_start + si, back_ring_start + sj))
            uvs.append(((u0, 0.14), (u0, 0.03), (u1, 0.03)))
            smooths.append(False)
            tris.append((eq_start + si, back_ring_start + sj, eq_start + sj))
            uvs.append(((u0, 0.14), (u1, 0.03), (u1, 0.14)))
            smooths.append(False)

            # Back cap disc in bottom-right corner centered at (0.76, 0.085), r=0.06
            a0 = 2.0 * math.pi * si / n_seg
            a1 = 2.0 * math.pi * sj / n_seg
            tris.append((i_back_c, back_ring_start + sj, back_ring_start + si))
            uvs.append(((0.76, 0.085),
                        (0.76 + 0.058 * math.cos(a1), 0.085 + 0.058 * math.sin(a1)),
                        (0.76 + 0.058 * math.cos(a0), 0.085 + 0.058 * math.sin(a0))))
            smooths.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_pyramid_helm(self, name: str, role: str, center: Vector,
                         rot_euler: Euler, width_x: float, depth_y: float,
                         brim_h: float, crown_h: float, rect: AtlasRect):
        """
        Iconic wide 4-sided faceted pyramidal hood/helm from palm_sentinel.jpg!
        Flat-shaded crisp triangular roof slopes + thick beveled vertical brim + recessed underside.
        UVs map left slopes (-X) into left half (verdigris patina) & right slopes (+X) into right half (sandstone)!
        """
        m = rot_euler.to_matrix().to_4x4()
        hx, hy = width_x * 0.5, depth_y * 0.5
        # Slightly asymmetric diamond-rectangular pyramid (wider across X, pointed slightly forward)
        # Vertices:
        # 0: apex (0, -0.008, crown_h)
        # 1..4: upper eave corners (front-left, front-right, back-right, back-left)
        # 5..8: lower brim corners (slightly wider overhang)
        # 9: bottom center
        local_verts = [
            Vector((0.0, -0.010, crown_h)),                       # 0 apex
            Vector((-hx * 0.96, -hy * 1.02, brim_h)),             # 1 FL upper
            Vector((+hx * 0.96, -hy * 1.02, brim_h)),             # 2 FR upper
            Vector((+hx * 0.94, +hy * 0.96, brim_h)),             # 3 BR upper
            Vector((-hx * 0.94, +hy * 0.96, brim_h)),             # 4 BL upper
            Vector((-hx * 1.03, -hy * 1.08, 0.0)),                # 5 FL lower
            Vector((+hx * 1.03, -hy * 1.08, 0.0)),                # 6 FR lower
            Vector((+hx * 1.00, +hy * 1.02, 0.0)),                # 7 BR lower
            Vector((-hx * 1.00, +hy * 1.02, 0.0)),                # 8 BL lower
            Vector((0.0, 0.0, 0.014)),                            # 9 underside center (slightly recessed)
        ]
        # Wait: split front roof slope down the center ridge (apex -> front-center-eave) so left half is
        # verdigris-teal and right half is sandstone-tan EXACTLY like palm_sentinel.jpg!!
        # Let's add front-mid upper (10), front-mid lower (11), back-mid upper (12), back-mid lower (13)
        local_verts.extend([
            Vector((0.0, -hy * 1.08, brim_h)),                    # 10 F-mid upper
            Vector((0.0, -hy * 1.14, -0.006)),                    # 11 F-mid lower (subtle pointed brow peak!)
            Vector((0.0, +hy * 1.00, brim_h)),                    # 12 B-mid upper
            Vector((0.0, +hy * 1.06, 0.0)),                       # 13 B-mid lower
        ])
        verts = [center + (m @ pt) for pt in local_verts]

        # Perimeter order CCW around +Z (6 vertices per ring):
        # 0: FL(1/5), 1: FM(10/11), 2: FR(2/6), 3: BR(3/7), 4: BM(12/13), 5: BL(4/8)
        u_ring = [1, 10, 2, 3, 12, 4]
        l_ring = [5, 11, 6, 7, 13, 8]

        tris, uvs = [], []
        # 6 roof triangles packed in top half V: [0.46..0.97]
        # Left side triangles (indices 5=BL->FL, 0=FL->FM, 4=BM->BL) -> left half U: [0.03..0.48] (verdigris!)
        # Right side triangles (indices 1=FM->FR, 2=FR->BR, 3=BR->BM) -> right half U: [0.52..0.97] (sandstone!)
        roof_uv_slots = {
            5: ((0.04, 0.48), (0.18, 0.48), (0.11, 0.94)),  # BL->FL (verdigris)
            0: ((0.20, 0.48), (0.34, 0.48), (0.27, 0.94)),  # FL->FM (verdigris front-left!)
            4: ((0.35, 0.48), (0.48, 0.48), (0.41, 0.94)),  # BM->BL (verdigris)
            1: ((0.52, 0.48), (0.66, 0.48), (0.59, 0.94)),  # FM->FR (sandstone front-right!)
            2: ((0.68, 0.48), (0.82, 0.48), (0.75, 0.94)),  # FR->BR (sandstone)
            3: ((0.83, 0.48), (0.96, 0.48), (0.89, 0.94)),  # BR->BM (sandstone)
        }
        for k in range(6):
            kn = (k + 1) % 6
            ua, ub, uc = roof_uv_slots[k]
            tris.append((0, u_ring[k], u_ring[kn]))
            uvs.append((uc, ua, ub))

        # 6 brim vertical quads in middle band V: [0.24..0.42]
        # Left half k in {5,0,4} -> U in [0.03..0.48]; Right half k in {1,2,3} -> U in [0.52..0.97]
        brim_x_slots = {5: (0.03, 0.17), 0: (0.18, 0.32), 4: (0.33, 0.47),
                        1: (0.53, 0.67), 2: (0.68, 0.82), 3: (0.83, 0.97)}
        for k in range(6):
            kn = (k + 1) % 6
            x0, x1 = brim_x_slots[k]
            v0, v1 = 0.25, 0.42
            a, b, c, d = l_ring[k], l_ring[kn], u_ring[kn], u_ring[k]
            tris.append((a, b, c)); uvs.append(((x0, v0), (x1, v0), (x1, v1)))
            tris.append((a, c, d)); uvs.append(((x0, v0), (x1, v1), (x0, v1)))

        # 6 underside triangles in bottom band V: [0.03..0.20] (dark shadowed underside!)
        for k in range(6):
            kn = (k + 1) % 6
            x0 = 0.04 + (k / 6.0) * 0.92
            x1 = 0.04 + ((k + 1) / 6.0) * 0.92
            xm = 0.5 * (x0 + x1)
            tris.append((9, l_ring[kn], l_ring[k]))
            uvs.append(((xm, 0.19), (x1 - 0.005, 0.03), (x0 + 0.005, 0.03)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Palm Sentinel Mesh Construction (100% Faithful to palm_sentinel.jpg)
# ---------------------------------------------------------------------------
def build_palm_sentinel_mesh():
    mb = MeshBuilder()

    # Non-overlapping deterministic UV Atlas layout
    r_l_lens = AtlasRect("l_palm_lens", "lens_amber", 0.010, 0.725, 0.285, 0.990)
    r_r_lens = AtlasRect("r_palm_lens", "lens_amber", 0.295, 0.725, 0.485, 0.990)
    r_l_palm = AtlasRect("l_palm_body", "palm_housing", 0.495, 0.725, 0.785, 0.990)
    r_helm   = AtlasRect("helm_crown",  "helm_split", 0.795, 0.725, 0.990, 0.990)

    r_r_palm = AtlasRect("r_palm_body", "palm_housing", 0.010, 0.470, 0.225, 0.715)
    pool_cuffs = RectPool(build_grid_rects("cuff", "cuff_striped", 4, 4, 1, 0.235, 0.470, 0.675, 0.715, pad=0.004))
    r_head_core = AtlasRect("head_core", "visor_dark", 0.685, 0.598, 0.835, 0.715)
    r_eye_r     = AtlasRect("eye_right", "eye_amber",  0.845, 0.598, 0.990, 0.715)
    r_eye_l     = AtlasRect("eye_left",  "eye_amber",  0.845, 0.470, 0.990, 0.588)
    r_neck      = AtlasRect("neck_post", "slate",      0.685, 0.470, 0.835, 0.588)

    pool_fingers = RectPool(build_grid_rects("finger", "finger_plate", 24, 6, 4, 0.010, 0.225, 0.620, 0.460, pad=0.003))
    pool_slate   = RectPool(build_grid_rects("slate",  "slate",        16, 4, 4, 0.630, 0.225, 0.990, 0.460, pad=0.003))

    pool_cape    = RectPool(build_grid_rects("cape",   "cape_plate",   18, 6, 3, 0.010, 0.010, 0.580, 0.215, pad=0.003))
    pool_armor   = RectPool(build_grid_rects("armor",  "sandstone",    18, 6, 3, 0.590, 0.010, 0.990, 0.215, pad=0.003))

    atlas: list[AtlasRect] = [
        r_l_lens, r_r_lens, r_l_palm, r_helm, r_r_palm,
        r_head_core, r_eye_r, r_eye_l, r_neck,
    ] + pool_cuffs.rects + pool_fingers.rects + pool_slate.rects + pool_cape.rects + pool_armor.rects

    # -----------------------------------------------------------------------
    # 1. CORE TORSO, WAIST, PELVIS (Dark Slate-Teal Faceted Robot Frame)
    # -----------------------------------------------------------------------
    # Character faces -Y (front), leans dynamically slightly toward -X (viewer's left)
    # while thrusting giant left palm forward-up-right (+X, -Y, +Z)!
    torso_bot = Vector((-0.075, 0.025, 0.495))
    torso_top = Vector((-0.095, -0.005, 0.665))
    mb.add_faceted_frustum(
        "torso_core", "slate", torso_bot, torso_top,
        (0.072, 0.062), (0.098, 0.078), sides=6,
        rect=pool_slate.take("torso_core", "slate"),
        up_hint=Vector((0, -1, 0)), mid_bulge=0.08, phase_rad=math.pi / 6.0,
    )

    waist_bot = Vector((-0.065, 0.032, 0.410))
    waist_top = Vector((-0.078, 0.020, 0.525))
    mb.add_faceted_frustum(
        "waist_core", "slate", waist_bot, waist_top,
        (0.056, 0.048), (0.066, 0.056), sides=6,
        rect=pool_slate.take("waist_core", "slate"),
        up_hint=Vector((0, -1, 0)), phase_rad=math.pi / 6.0,
    )

    pelvis_bot = Vector((-0.060, 0.028, 0.345))
    pelvis_top = Vector((-0.066, 0.030, 0.440))
    mb.add_faceted_frustum(
        "pelvis_core", "slate", pelvis_bot, pelvis_top,
        (0.068, 0.056), (0.078, 0.062), sides=6,
        rect=pool_slate.take("pelvis_core", "slate"),
        up_hint=Vector((0, -1, 0)), mid_bulge=0.06, phase_rad=math.pi / 6.0,
    )

    # -----------------------------------------------------------------------
    # 2. ICONIC PYRAMIDAL HOODED HELM + RECESSED GLOWING AMBER VISOR EYES
    # -----------------------------------------------------------------------
    neck_p0 = Vector((-0.105, -0.015, 0.635))
    neck_p1 = Vector((-0.135, -0.045, 0.710))
    mb.add_faceted_frustum(
        "neck_post", "slate", neck_p0, neck_p1,
        (0.034, 0.032), (0.038, 0.036), sides=6,
        rect=r_neck, up_hint=Vector((0, -1, 0)),
    )

    # Recessed dark visor head block (angled slightly down & right-front, matching palm_sentinel.jpg!)
    head_rot = Euler((math.radians(-9.0), math.radians(-10.0), math.radians(-15.0)), "XYZ")
    head_mat = head_rot.to_matrix().to_4x4()
    head_center = Vector((-0.145, -0.062, 0.735))

    # Build tapered angular dark face block with recessed front visor cheeks
    hc_p0 = head_center + (head_mat @ Vector((0.0, 0.0, -0.056)))
    hc_p1 = head_center + (head_mat @ Vector((0.0, 0.0, +0.054)))
    mb.add_faceted_frustum(
        "head_core", "visor_dark", hc_p0, hc_p1,
        (0.062, 0.060), (0.088, 0.080), sides=6,
        rect=r_head_core, up_hint=head_mat @ Vector((0, -1, 0)), phase_rad=math.pi / 6.0,
    )

    # Two glowing trapezoidal amber eyes embedded cleanly into front visor slopes!
    for side_sign, eye_name, eye_rect in [(-1.0, "eye_right", r_eye_r), (+1.0, "eye_left", r_eye_l)]:
        yaw = math.radians(-side_sign * 22.0)
        em = head_mat @ Matrix.Rotation(yaw, 4, "Z")
        e_p0 = head_center + (head_mat @ Vector((side_sign * 0.036, -0.052, -0.008)))
        e_p1 = e_p0 + (em @ Vector((0.0, -0.040, -0.002)))
        mb.add_tapered_box(
            eye_name, "eye_amber", e_p0, e_p1,
            (0.050, 0.030), (0.044, 0.024),
            rect=eye_rect, up_hint=head_mat @ Vector((0, 0, 1)), roll_deg=side_sign * 8.0,
        )

    # Wide 4-sided faceted pyramidal hat/helm perched boldly over the visor!
    helm_base = head_center + (head_mat @ Vector((0.0, -0.005, 0.028)))
    mb.add_pyramid_helm(
        "helm_crown", "helm_split", helm_base, head_rot,
        width_x=0.258, depth_y=0.222, brim_h=0.030, crown_h=0.138, rect=r_helm,
    )

    # -----------------------------------------------------------------------
    # 3. CHEST V-GORGET, HANGING TABARDS, UPPER MANTLE, & WAIST TASSETS
    # -----------------------------------------------------------------------
    mb.add_tapered_box(
        "collar_v_left", "verdigris",
        Vector((-0.112, -0.088, 0.565)), Vector((+0.022, -0.025, 0.680)),
        (0.046, 0.038), (0.054, 0.044),
        rect=pool_armor.take("collar_v_left", "verdigris"), up_hint=Vector((0, -1, 0)),
    )
    mb.add_tapered_box(
        "collar_v_right", "sandstone",
        Vector((-0.108, -0.086, 0.562)), Vector((-0.205, -0.028, 0.648)),
        (0.044, 0.038), (0.048, 0.040),
        rect=pool_armor.take("collar_v_right", "sandstone"), up_hint=Vector((0, -1, 0)),
    )
    mb.add_tapered_box(
        "chest_plate_left", "sandstone",
        Vector((-0.055, -0.074, 0.502)), Vector((+0.010, -0.060, 0.638)),
        (0.052, 0.034), (0.062, 0.040),
        rect=pool_armor.take("chest_plate_left", "sandstone"), up_hint=Vector((0, -1, 0)), roll_deg=-10.0,
    )
    mb.add_tapered_box(
        "chest_plate_right", "sandstone",
        Vector((-0.132, -0.070, 0.534)), Vector((-0.176, -0.050, 0.628)),
        (0.042, 0.032), (0.048, 0.036),
        rect=pool_armor.take("chest_plate_right", "sandstone"), up_hint=Vector((0, -1, 0)), roll_deg=12.0,
    )
    mb.add_tapered_box(
        "pauldron_left", "sandstone",
        Vector((-0.015, 0.010, 0.654)), Vector((+0.078, -0.030, 0.644)),
        (0.076, 0.070), (0.070, 0.064),
        rect=pool_armor.take("pauldron_left", "sandstone"), up_hint=Vector((0, 0, 1)), roll_deg=-8.0,
    )
    mb.add_tapered_box(
        "pauldron_right", "verdigris",
        Vector((-0.150, 0.005, 0.618)), Vector((-0.228, -0.025, 0.572)),
        (0.064, 0.060), (0.058, 0.054),
        rect=pool_armor.take("pauldron_right", "verdigris"), up_hint=Vector((0, 0, 1)), roll_deg=14.0,
    )

    mb.add_tapered_box(
        "mantle_top_0", "sandstone",
        Vector((-0.075, 0.045, 0.672)), Vector((+0.058, 0.090, 0.626)),
        (0.118, 0.044), (0.132, 0.042),
        rect=pool_armor.take("mantle_top_0", "sandstone"), up_hint=Vector((0, 1, 0)),
    )
    mb.add_tapered_box(
        "mantle_top_1", "verdigris",
        Vector((-0.055, 0.068, 0.630)), Vector((+0.088, 0.114, 0.564)),
        (0.128, 0.038), (0.148, 0.038),
        rect=pool_armor.take("mantle_top_1", "verdigris"), up_hint=Vector((0, 1, 0)),
    )

    mb.add_tapered_box(
        "tasset_front", "sandstone",
        Vector((-0.066, -0.046, 0.450)), Vector((-0.082, -0.070, 0.304)),
        (0.080, 0.036), (0.044, 0.028),
        rect=pool_armor.take("tasset_front", "sandstone"), up_hint=Vector((0, -1, 0)), roll_deg=-6.0,
    )
    mb.add_tapered_box(
        "tasset_right_hip", "sandstone",
        Vector((-0.112, -0.010, 0.456)), Vector((-0.178, -0.054, 0.350)),
        (0.056, 0.034), (0.048, 0.028),
        rect=pool_armor.take("tasset_right_hip", "sandstone"), up_hint=Vector((0, -1, 0)), roll_deg=18.0,
    )
    mb.add_tapered_box(
        "tasset_left_hip", "sandstone",
        Vector((-0.008, -0.006, 0.448)), Vector((+0.046, -0.038, 0.374)),
        (0.054, 0.032), (0.046, 0.026),
        rect=pool_armor.take("tasset_left_hip", "sandstone"), up_hint=Vector((0, -1, 0)), roll_deg=-22.0,
    )
    mb.add_tapered_box(
        "tasset_back", "verdigris",
        Vector((-0.055, 0.072, 0.446)), Vector((-0.045, 0.098, 0.332)),
        (0.090, 0.034), (0.068, 0.028),
        rect=pool_armor.take("tasset_back", "verdigris"), up_hint=Vector((0, 1, 0)),
    )

    # -----------------------------------------------------------------------
    # 4. HERO LEFT ARM & GIANT OPEN PALM + HUGE AMBER LENS (+X, -Y, +Z)
    # -----------------------------------------------------------------------
    l_sh = Vector((+0.010, 0.000, 0.620))
    l_wr = Vector((+0.125, -0.118, 0.622))
    mb.add_faceted_frustum(
        "l_upper_arm", "slate", l_sh, l_wr,
        (0.046, 0.044), (0.050, 0.048), sides=6,
        rect=pool_slate.take("l_upper_arm", "slate"),
        up_hint=Vector((0, 0, 1)),
    )

    l_cuff_p0 = Vector((+0.068, -0.062, 0.618))
    l_cuff_p1 = Vector((+0.165, -0.158, 0.628))
    mb.add_faceted_frustum(
        "l_wrist_cuff", "cuff_striped", l_cuff_p0, l_cuff_p1,
        (0.088, 0.092), (0.098, 0.102), sides=8,
        rect=pool_cuffs.take("l_wrist_cuff", "cuff_striped"),
        up_hint=Vector((0, 0, 1)), phase_rad=math.pi / 8.0,
    )

    # Giant Open Palm Housing — larger, bolder, thrust heroically forward (-Y)!
    l_palm_center = Vector((+0.236, -0.200, 0.642))
    l_palm_normal = Vector((+0.12, -0.980, +0.16)).normalized()
    l_palm_up     = Vector((-0.05, +0.15, +0.987)).normalized()
    l_palm_basis  = make_basis(l_palm_normal, l_palm_up)

    mb.add_faceted_frustum(
        "l_wrist_bridge", "slate",
        Vector((+0.128, -0.122, 0.624)), l_palm_center - l_palm_normal * 0.015,
        (0.060, 0.060), (0.074, 0.074), sides=8,
        rect=pool_slate.take("l_wrist_bridge", "slate"),
        up_hint=Vector((0, 0, 1)),
    )

    mb.add_palm_bezel_housing(
        "l_palm_body", "palm_housing", l_palm_center, l_palm_normal, l_palm_up,
        r_outer_x=0.178, r_outer_y=0.172, r_bezel_in=0.114,
        half_thick=0.058, lip_proud=0.018, socket_depth=0.025,
        sides=8, rect=r_l_palm, roll_deg=0.0, back_bulge=0.020,
    )

    # HUGE Gleaming Mosaic-Faceted Glowing Amber Cabochon Optical Lens (20x7 = lush silhouette!)
    l_lens_center = l_palm_center + l_palm_normal * 0.040
    mb.add_amber_lens_dome(
        "l_palm_lens", "lens_amber", l_lens_center, l_palm_normal, l_palm_up,
        radius=0.107, dome_height=0.064, back_depth=0.036,
        n_seg=20, n_rings=7, rect=r_l_lens,
    )

    # 4 HUGE Chunky Monumental Splayed Fingers + Beveled Knuckle Collars!
    l_finger_specs = [
        # (name, angle_deg_from_up, root_r, prox_len, dist_len, base_w, base_d, fwd_curl_deg)
        ("l_fin_0", +41.0, 0.122, 0.126, 0.112, 0.088, 0.072, 10.0),
        ("l_fin_1", +12.0, 0.128, 0.150, 0.138, 0.092, 0.076,  7.0),
        ("l_fin_2", -16.0, 0.128, 0.144, 0.130, 0.090, 0.074,  9.0),
        ("l_fin_3", -43.0, 0.122, 0.124, 0.112, 0.084, 0.070, 12.0),
    ]
    for fname, ang_deg, root_r, plen, dlen, bw, bd, curl_deg in l_finger_specs:
        ar = math.radians(ang_deg)
        dir_local = Vector((-math.sin(ar), math.cos(ar), 0.05)).normalized()
        p_root = l_palm_center + (l_palm_basis @ (dir_local * root_r))
        p_knuc = p_root + (l_palm_basis @ (dir_local * plen))
        cr = math.radians(curl_deg)
        dist_dir_local = (dir_local * math.cos(cr) + Vector((0.0, 0.0, math.sin(cr)))).normalized()
        p_d0 = p_knuc - (l_palm_basis @ (dir_local * 0.020))
        p_tip = p_knuc + (l_palm_basis @ (dist_dir_local * dlen))

        mb.add_chamfer_finger_seg(
            f"{fname}_prox", "finger_plate", p_root, p_knuc,
            (bw, bd), (bw * 0.96, bd * 0.94),
            rect=pool_fingers.take(f"{fname}_prox", "finger_plate", {"is_tip": False}),
            up_hint=l_palm_normal, bevel=0.14,
        )
        # Beveled dark-verdigris knuckle collar ring between proximal & distal phalanges!
        k0 = p_knuc - (l_palm_basis @ (dir_local * 0.024))
        k1 = p_knuc + (l_palm_basis @ (dist_dir_local * 0.022))
        mb.add_chamfer_finger_seg(
            f"{fname}_knuc", "verdigris", k0, k1,
            (bw * 1.03, bd * 1.03), (bw * 1.01, bd * 1.01),
            rect=pool_fingers.take(f"{fname}_knuc", "verdigris"),
            up_hint=l_palm_normal, bevel=0.18,
        )
        mb.add_chamfer_finger_seg(
            f"{fname}_dist", "finger_tip", p_d0, p_tip,
            (bw * 0.94, bd * 0.92), (bw * 0.88, bd * 0.86),
            rect=pool_fingers.take(f"{fname}_dist", "finger_tip", {"is_tip": True}),
            up_hint=l_palm_normal, bevel=0.15,
        )

    bolster_dir = Vector((-0.82, -0.56, 0.0)).normalized()
    b_p0 = l_palm_center + (l_palm_basis @ (bolster_dir * 0.105))
    b_p1 = l_palm_center + (l_palm_basis @ (bolster_dir * 0.184))
    mb.add_chamfer_finger_seg(
        "l_palm_bolster", "sandstone", b_p0, b_p1,
        (0.076, 0.072), (0.062, 0.064),
        rect=pool_armor.take("l_palm_bolster", "sandstone"),
        up_hint=l_palm_normal, bevel=0.16,
    )

    # -----------------------------------------------------------------------
    # 5. LOWERED RIGHT ARM & SMALLER OPEN PALM + AMBER LENS (-X, -Y)
    # -----------------------------------------------------------------------
    r_sh = Vector((-0.180, -0.010, 0.586))
    r_el = Vector((-0.275, -0.070, 0.468))
    mb.add_faceted_frustum(
        "r_upper_arm", "slate", r_sh, r_el,
        (0.040, 0.038), (0.044, 0.042), sides=6,
        rect=pool_slate.take("r_upper_arm", "slate"),
        up_hint=Vector((0, -1, 0)),
    )

    r_cuff_p0 = Vector((-0.242, -0.052, 0.506))
    r_cuff_p1 = Vector((-0.308, -0.098, 0.414))
    mb.add_faceted_frustum(
        "r_wrist_cuff", "cuff_striped", r_cuff_p0, r_cuff_p1,
        (0.072, 0.074), (0.080, 0.082), sides=8,
        rect=pool_cuffs.take("r_wrist_cuff", "cuff_striped"),
        up_hint=Vector((0, -1, 0)), phase_rad=math.pi / 8.0,
    )

    # Pulled subtly inward so overall W/H aspect ratio matches loop.glb (~0.95 x 0.55 x 1.00)!
    r_palm_center = Vector((-0.332, -0.114, 0.354))
    r_palm_normal = Vector((-0.24, -0.945, +0.22)).normalized()
    r_palm_up     = Vector((+0.30, +0.14, +0.943)).normalized()
    r_palm_basis  = make_basis(r_palm_normal, r_palm_up)

    mb.add_faceted_frustum(
        "r_wrist_bridge", "slate",
        Vector((-0.280, -0.076, 0.448)), r_palm_center - r_palm_normal * 0.012,
        (0.046, 0.046), (0.058, 0.058), sides=8,
        rect=pool_slate.take("r_wrist_bridge", "slate"),
        up_hint=Vector((0, -1, 0)),
    )

    mb.add_palm_bezel_housing(
        "r_palm_body", "palm_housing", r_palm_center, r_palm_normal, r_palm_up,
        r_outer_x=0.108, r_outer_y=0.104, r_bezel_in=0.068,
        half_thick=0.038, lip_proud=0.013, socket_depth=0.018,
        sides=8, rect=r_r_palm, roll_deg=0.0, back_bulge=0.014,
    )

    # Right Palm Glowing Amber Optical Lens (14x6 smooth cabochon!)
    r_lens_center = r_palm_center + r_palm_normal * 0.025
    mb.add_amber_lens_dome(
        "r_palm_lens", "lens_amber", r_lens_center, r_palm_normal, r_palm_up,
        radius=0.063, dome_height=0.039, back_depth=0.024,
        n_seg=14, n_rings=6, rect=r_r_lens,
    )

    # 4 Articulated Downward-Curled Chunky Fingers on Lowered Right Hand
    r_finger_specs = [
        ("r_fin_0", -58.0, 0.078, 0.070, 0.056, 0.048, 0.042, 28.0),
        ("r_fin_1", -24.0, 0.082, 0.080, 0.072, 0.050, 0.044, 32.0),
        ("r_fin_2",  +8.0, 0.082, 0.084, 0.076, 0.050, 0.044, 30.0),
        ("r_fin_3", +38.0, 0.078, 0.072, 0.062, 0.048, 0.042, 24.0),
    ]
    for fname, ang_deg, root_r, plen, dlen, bw, bd, curl_deg in r_finger_specs:
        ar = math.radians(ang_deg)
        dir_local = Vector((math.sin(ar), -math.cos(ar), 0.08)).normalized()
        p_root = r_palm_center + (r_palm_basis @ (dir_local * root_r))
        p_knuc = p_root + (r_palm_basis @ (dir_local * plen))
        cr = math.radians(curl_deg)
        dist_dir_local = (dir_local * math.cos(cr) + Vector((0.0, 0.0, math.sin(cr)))).normalized()
        p_d0 = p_knuc - (r_palm_basis @ (dir_local * 0.015))
        p_tip = p_knuc + (r_palm_basis @ (dist_dir_local * dlen))

        mb.add_chamfer_finger_seg(
            f"{fname}_prox", "finger_plate", p_root, p_knuc,
            (bw, bd), (bw * 0.94, bd * 0.92),
            rect=pool_fingers.take(f"{fname}_prox", "finger_plate", {"is_tip": False}),
            up_hint=r_palm_normal, bevel=0.14,
        )
        mb.add_chamfer_finger_seg(
            f"{fname}_dist", "finger_tip", p_d0, p_tip,
            (bw * 0.92, bd * 0.90), (bw * 0.82, bd * 0.80),
            rect=pool_fingers.take(f"{fname}_dist", "finger_tip", {"is_tip": True}),
            up_hint=r_palm_normal, bevel=0.15,
        )

    # -----------------------------------------------------------------------
    # 6. SWEEPING 2-TIER HINGED ARMORED CAPE (Sweeps diagonally +X, +Y!)
    # -----------------------------------------------------------------------
    cape_anchor = Vector((-0.020, 0.078, 0.614))
    cape_specs = [
        (0, Vector((-0.020, 0.005, -0.020)), Vector((+0.056, 0.112, 0.392)), Vector((+0.132, 0.156, 0.252)), 0.074, 0.092, 0.100, -24.0, "cape_verdigris", "cape_sandstone"),
        (1, Vector((+0.012, 0.015, -0.008)), Vector((+0.128, 0.136, 0.424)), Vector((+0.226, 0.192, 0.278)), 0.078, 0.098, 0.108, -28.0, "cape_verdigris", "cape_sandstone"),
        (2, Vector((+0.040, 0.020, +0.002)), Vector((+0.198, 0.152, 0.462)), Vector((+0.312, 0.214, 0.314)), 0.078, 0.100, 0.110, -32.0, "cape_sandstone", "cape_sandstone"),
        (3, Vector((+0.062, 0.018, +0.010)), Vector((+0.264, 0.158, 0.504)), Vector((+0.388, 0.224, 0.362)), 0.074, 0.094, 0.102, -36.0, "cape_verdigris", "cape_sandstone"),
    ]
    for ci, top_off, mid_pt, bot_pt, wt, wm, wb, rdeg, urole, lrole in cape_specs:
        p_top = cape_anchor + top_off
        mb.add_tapered_box(
            f"cape_upper_{ci}", urole, p_top, mid_pt,
            (wt, 0.028), (wm, 0.030),
            rect=pool_cape.take(f"cape_upper_{ci}", urole),
            up_hint=Vector((0, 1, 0)), roll_deg=rdeg,
        )
        seam_dir = (bot_pt - mid_pt).normalized()
        h0 = mid_pt - seam_dir * 0.024 + Vector((0, -0.014, 0))
        h1 = mid_pt + seam_dir * 0.026 + Vector((0, -0.014, 0))
        mb.add_tapered_box(
            f"cape_hinge_{ci}", "sandstone", h0, h1,
            (wm * 0.54, 0.038), (wm * 0.54, 0.038),
            rect=pool_cape.take(f"cape_hinge_{ci}", "sandstone"),
            up_hint=Vector((0, 1, 0)), roll_deg=rdeg,
        )
        p_low_start = mid_pt - seam_dir * 0.018 + Vector((0, 0.008, 0))
        mb.add_tapered_box(
            f"cape_lower_{ci}", lrole, p_low_start, bot_pt,
            (wm * 0.98, 0.028), (wb, 0.026),
            rect=pool_cape.take(f"cape_lower_{ci}", lrole),
            up_hint=Vector((0, 1, 0)), roll_deg=rdeg,
        )

    # -----------------------------------------------------------------------
    # 7. DYNAMIC STANCE LEGS & POINTED SPIRE BOOTS (Left foot grounded Z=0!)
    # -----------------------------------------------------------------------
    # LEFT LEG (viewer's RIGHT, +X, extended dynamic leg reaching ground contact!)
    l_hip  = Vector((-0.022, 0.022, 0.392))
    l_knee = Vector((+0.036, -0.012, 0.236))
    l_ank  = Vector((+0.074, +0.010, 0.132))
    l_toe  = Vector((+0.122, +0.028, -0.048))  # Extended spire boot -> H reaches 1.000!

    mb.add_faceted_frustum(
        "l_thigh", "slate", l_hip, l_knee,
        (0.050, 0.048), (0.046, 0.046), sides=6,
        rect=pool_slate.take("l_thigh", "slate"),
        up_hint=Vector((0, -1, 0)), mid_bulge=0.08,
    )
    mb.add_faceted_frustum(
        "l_shin", "slate", l_knee + Vector((-0.008, -0.005, 0.020)), l_ank,
        (0.042, 0.042), (0.036, 0.036), sides=6,
        rect=pool_slate.take("l_shin", "slate"),
        up_hint=Vector((0, -1, 0)),
    )
    # Chunky sandstone ankle/shin armor cuff (matching palm_sentinel.jpg!)
    l_sc0 = l_knee.lerp(l_ank, 0.38)
    l_sc1 = l_knee.lerp(l_ank, 1.05)
    mb.add_faceted_frustum(
        "l_shin_cuff", "cuff_striped", l_sc0, l_sc1,
        (0.056, 0.056), (0.062, 0.062), sides=6,
        rect=pool_cuffs.take("l_shin_cuff", "cuff_striped"),
        up_hint=Vector((0, -1, 0)), phase_rad=math.pi / 6.0,
    )
    # Pointed diamond-section slate-teal spire boot grounding cleanly at Z = 0.0!
    l_boot_top = l_ank + Vector((-0.006, -0.004, 0.022))
    mb.add_faceted_frustum(
        "l_foot_spire", "slate", l_boot_top, l_toe,
        (0.052, 0.050), (0.012, 0.012), sides=4,
        rect=pool_slate.take("l_foot_spire", "slate"),
        up_hint=Vector((0, -1, 0)), mid_bulge=-0.04, phase_rad=math.pi / 4.0,
    )

    # RIGHT LEG (viewer's LEFT, -X, dynamic bent knee hovering above floor!)
    r_hip  = Vector((-0.105, 0.022, 0.388))
    r_knee = Vector((-0.205, -0.058, 0.285))
    r_ank  = Vector((-0.155, +0.022, 0.192))
    r_toe  = Vector((-0.195, +0.038, 0.108))

    mb.add_faceted_frustum(
        "r_thigh", "slate", r_hip, r_knee,
        (0.046, 0.044), (0.042, 0.042), sides=6,
        rect=pool_slate.take("r_thigh", "slate"),
        up_hint=Vector((0, -1, 0)), mid_bulge=0.06,
    )
    mb.add_faceted_frustum(
        "r_shin", "slate", r_knee + Vector((0.010, 0.012, 0.015)), r_ank,
        (0.040, 0.040), (0.034, 0.034), sides=6,
        rect=pool_slate.take("r_shin", "slate"),
        up_hint=Vector((0, -1, 0)),
    )
    # Chunky sandstone knee/shin guard wrapping the bent right knee!
    r_kc0 = r_knee.lerp(r_ank, -0.15)
    r_kc1 = r_knee.lerp(r_ank, 0.58)
    mb.add_faceted_frustum(
        "r_knee_cuff", "cuff_striped", r_kc0, r_kc1,
        (0.058, 0.058), (0.054, 0.054), sides=6,
        rect=pool_cuffs.take("r_knee_cuff", "cuff_striped"),
        up_hint=Vector((0, -1, 0)), phase_rad=math.pi / 6.0,
    )
    # Pointed right spire boot hovering dynamically
    r_boot_top = r_ank + Vector((0.008, -0.004, 0.022))
    mb.add_faceted_frustum(
        "r_foot_spire", "slate", r_boot_top, r_toe,
        (0.046, 0.044), (0.011, 0.011), sides=4,
        rect=pool_slate.take("r_foot_spire", "slate"),
        up_hint=Vector((0, -1, 0)), phase_rad=math.pi / 4.0,
    )

    # -----------------------------------------------------------------------
    # Normalize strictly to Z_min == 0.0, center XY at (0,0), max_extent == 1.0
    # -----------------------------------------------------------------------
    pts = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    bmin = pts.min(axis=0)
    bmax = pts.max(axis=0)
    dims = bmax - bmin
    sc = 1.0 / float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    z0 = bmin[2]

    norm_verts = [
        Vector(((v.x - cx) * sc, (v.y - cy) * sc, (v.z - z0) * sc))
        for v in mb.verts
    ]

    # Create Blender mesh & object
    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        tri_uvs = mb.face_uvs[fi]
        for li, uv in zip(poly.loop_indices, tri_uvs):
            uv_layer.data[li].uv = uv

    mesh.validate(verbose=False)
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    ndims = (dims * sc).round(4).tolist()
    print(f"      Normalized dims (W x D x H): {ndims[0]:.4f} x {ndims[1]:.4f} x {ndims[2]:.4f}")
    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural High-Craft 4 x 1024x1024 PBR Texture Painting
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    ys = np.linspace(0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0, grid_x, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = g[yi[:, None], xi[None, :]]
    v10 = g[yi[:, None], xi[None, :] + 1]
    v01 = g[yi[:, None] + 1, xi[None, :]]
    v11 = g[yi[:, None] + 1, xi[None, :] + 1]
    v0 = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    v1 = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return v0 * (1.0 - fy[:, None]) + v1 * fy[:, None]


def fbm_2d(h: int, w: int, base_grid: int, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    norm = 0.0
    for o in range(octaves):
        g = max(2, base_grid * (2 ** o))
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 131)
        norm += amp
        amp *= 0.5
    return acc / norm


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    """Convert scalar height [0..1] into OpenGL (+Y) tangent-space normal RGB [0..1]."""
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    # Image row increases downward (V decreases downward), so +Y tangent normal is +gy!
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    n = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(n * 0.5 + 0.5, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    # Neutral warm weathered base for gutters so mip bleeding is seamless
    albedo = np.full((H, W, 3), [0.36, 0.34, 0.30], dtype=np.float32)
    ao     = np.full((H, W), 0.90, dtype=np.float32)
    rough  = np.full((H, W), 0.72, dtype=np.float32)
    metal  = np.full((H, W), 0.14, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    # Precompute reusable seamless noise fields
    n_macro = fbm_2d(H, W, 12, 4, seed=401)
    n_med   = fbm_2d(H, W, 36, 3, seed=409)
    n_fine  = fbm_2d(H, W, 120, 2, seed=421)
    n_pat   = fbm_2d(H, W, 18, 4, seed=433)

    # Palette (sRGB floats closely calibrated to palm_sentinel.jpg in both Color and Rec.709 Luma!)
    SAND_HI  = np.array([0.66, 0.52, 0.34], dtype=np.float32)
    SAND_MID = np.array([0.52, 0.39, 0.24], dtype=np.float32)
    SAND_LO  = np.array([0.31, 0.22, 0.13], dtype=np.float32)

    VERD_HI  = np.array([0.34, 0.48, 0.44], dtype=np.float32)
    VERD_MID = np.array([0.22, 0.35, 0.32], dtype=np.float32)
    VERD_LO  = np.array([0.13, 0.23, 0.22], dtype=np.float32)

    SLATE_HI  = np.array([0.28, 0.38, 0.36], dtype=np.float32)
    SLATE_MID = np.array([0.18, 0.26, 0.25], dtype=np.float32)
    SLATE_LO  = np.array([0.10, 0.15, 0.15], dtype=np.float32)

    def rect_px(r: AtlasRect, bleed: int = 3):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        return x0, y0, x1, y1

    def local_uv_grid(r: AtlasRect, x0: int, y0: int, x1: int, y1: int):
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        uu = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        vv = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        return np.broadcast_to(uu, (y1 - y0, x1 - x0)), np.broadcast_to(vv, (y1 - y0, x1 - x0))

    def paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.25, edge_wear=True):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        np_ = n_pat[y0:y1, x0:x1]

        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = SAND_LO[None, None, :] * (1.0 - t[:, :, None]) + SAND_HI[None, None, :] * t[:, :, None]

        # Stronger ancient pitted stone & weathering speckles matching palm_sentinel.jpg
        pits = np.clip((0.35 - nf) * 4.8, 0.0, 1.0)
        col *= (1.0 - 0.38 * pits[:, :, None])

        # Organic verdigris-teal patina patches pooling in recesses/spots
        pat_mask = np.clip((np_ - (1.0 - patina_amt * 1.55)) * 4.5, 0.0, 1.0)
        verd_col = VERD_LO[None, None, :] * (1.0 - nd[:, :, None]) + VERD_HI[None, None, :] * nd[:, :, None]
        col = col * (1.0 - pat_mask[:, :, None]) + verd_col * pat_mask[:, :, None]

        r_val = 0.74 + 0.14 * (1.0 - nm) - 0.08 * pat_mask + 0.10 * pits
        m_val = 0.10 + 0.12 * pat_mask + 0.06 * nm
        a_val = 0.92 - 0.22 * pits - 0.10 * pat_mask
        h_val = 0.56 + 0.15 * nm + 0.09 * nd - 0.25 * pits

        if edge_wear:
            edge_d = np.minimum(np.minimum(uu, 1.0 - uu), np.minimum(vv, 1.0 - vv))
            seam = np.clip((0.050 - edge_d) / 0.050, 0.0, 1.0)
            bevel_hi = np.clip(1.0 - np.abs(edge_d - 0.072) / 0.036, 0.0, 1.0)
            col = col * (1.0 - 0.36 * seam[:, :, None]) + SAND_HI[None, None, :] * (0.18 * bevel_hi[:, :, None])
            a_val *= (1.0 - 0.32 * seam)
            h_val -= 0.18 * seam

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(r_val, 0.38, 0.94)
        metal[y0:y1, x0:x1]  = np.clip(m_val, 0.0, 0.42)
        ao[y0:y1, x0:x1]     = np.clip(a_val, 0.40, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_val, 0.0, 1.0)

    def paint_verdigris_block(x0, y0, x1, y1, uu, vv, sand_chip=0.28):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        np_ = n_pat[y0:y1, x0:x1]

        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = VERD_LO[None, None, :] * (1.0 - t[:, :, None]) + VERD_HI[None, None, :] * t[:, :, None]

        edge_d = np.minimum(np.minimum(uu, 1.0 - uu), np.minimum(vv, 1.0 - vv))
        chip_mask = np.clip(((0.12 - edge_d) * 5.0 + (np_ - (1.0 - sand_chip)) * 3.2), 0.0, 1.0)
        sand_c = SAND_MID[None, None, :] * (0.85 + 0.30 * nd[:, :, None])
        col = col * (1.0 - chip_mask[:, :, None]) + sand_c * chip_mask[:, :, None]

        pits = np.clip((0.32 - nf) * 4.2, 0.0, 1.0)
        col *= (1.0 - 0.32 * pits[:, :, None])

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.66 + 0.12 * chip_mask + 0.10 * pits, 0.40, 0.90)
        metal[y0:y1, x0:x1]  = np.clip(0.24 - 0.10 * chip_mask, 0.08, 0.38)
        ao[y0:y1, x0:x1]     = np.clip(0.90 - 0.24 * pits - 0.22 * np.clip((0.045 - edge_d) / 0.045, 0.0, 1.0), 0.42, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.54 + 0.14 * nm - 0.20 * pits - 0.08 * chip_mask, 0.0, 1.0)

    def paint_amber_lens(x0, y0, x1, y1, uu, vv):
        """
        Signature deep jewel-like mosaic-faceted glowing amber optical cabochon lens from palm_sentinel.jpg!
        Rich burnt-amber mahogany rim -> vivid saturated honey-amber dome -> crisp golden upper-left glare,
        with distinct optical mosaic tiles that read unmistakably in BOTH Color and Rec.709 Grayscale!
        """
        du = (uu - 0.50) / 0.38
        dv = (vv - 0.58) / 0.38
        rad = np.sqrt(du * du + dv * dv)

        # Distinct 12x12 pixel-mosaic optical cells matching palm_sentinel.jpg!
        cells = 11.0
        qu = (np.floor(du * cells) + 0.5) / cells
        qv = (np.floor(dv * cells) + 0.5) / cells
        qrad = np.sqrt(qu * qu + qv * qv)
        # Upper-left jewel specular hotspot (matches palm_sentinel.jpg exact light direction!)
        hl_q = np.sqrt((qu + 0.28) ** 2 + (qv - 0.28) ** 2)
        hl_s = np.sqrt((du + 0.28) ** 2 + (dv - 0.28) ** 2)
        hl = 0.65 * hl_q + 0.35 * hl_s

        fu = np.abs((du * cells) - np.floor(du * cells) - 0.5) * 2.0
        fv = np.abs((dv * cells) - np.floor(dv * cells) - 0.5) * 2.0
        cell_edge = np.clip((np.maximum(fu, fv) - 0.76) / 0.24, 0.0, 1.0)

        cell_hash = np.sin(np.floor(du * cells) * 12.9898 + np.floor(dv * cells) * 78.233) * 43758.5453
        cell_hash = cell_hash - np.floor(cell_hash)

        r_blend = np.clip(0.62 * qrad + 0.38 * rad, 0.0, 1.10)
        hot_core = np.clip(1.0 - hl * 1.38, 0.0, 1.0) ** 1.75
        mid_glow = np.clip(1.0 - r_blend * 0.92, 0.0, 1.0) ** 1.15
        rim_dark = np.clip((r_blend - 0.52) / 0.48, 0.0, 1.0) ** 1.15

        # Saturated jewel-amber albedo (zero milky white washout!)
        c_hot = np.array([1.00, 0.76, 0.14], dtype=np.float32)
        c_mid = np.array([0.82, 0.36, 0.02], dtype=np.float32)
        c_rim = np.array([0.24, 0.06, 0.00], dtype=np.float32)

        col = c_mid[None, None, :] * (1.0 - hot_core[:, :, None]) + c_hot[None, None, :] * hot_core[:, :, None]
        col = col * (1.0 - rim_dark[:, :, None]) + c_rim[None, None, :] * rim_dark[:, :, None]
        col *= (0.88 + 0.18 * cell_hash[:, :, None] - 0.14 * cell_edge[:, :, None])

        # Controlled deep-amber emissive glow: dark rim (0.04) -> rich glowing tangerine -> crisp gold hotspot
        e_col = np.zeros_like(col)
        e_col[:, :, 0] = (0.08 + 0.58 * mid_glow + 0.34 * hot_core) * (0.90 + 0.14 * cell_hash)
        e_col[:, :, 1] = (0.02 + 0.26 * mid_glow + 0.48 * hot_core) * (0.90 + 0.14 * cell_hash)
        e_col[:, :, 2] = (0.00 + 0.01 * mid_glow + 0.09 * (hot_core ** 2))
        e_col *= (1.0 - 0.22 * cell_edge[:, :, None]) * (1.0 - 0.72 * rim_dark[:, :, None])

        is_back = vv < 0.18
        col[is_back] = np.array([0.14, 0.11, 0.08], dtype=np.float32)
        e_col[is_back] = 0.0

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(e_col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.where(is_back, 0.72, np.clip(0.08 + 0.10 * cell_edge + 0.05 * rim_dark, 0.07, 0.25))
        metal[y0:y1, x0:x1]  = np.where(is_back, 0.30, 0.05)
        ao[y0:y1, x0:x1]     = np.where(is_back, 0.55, np.clip(1.0 - 0.38 * rim_dark, 0.55, 1.0))
        height[y0:y1, x0:x1] = np.where(is_back, 0.45, np.clip(0.62 - 0.24 * cell_edge + 0.08 * cell_hash, 0.0, 1.0))

    # Paint every island by role
    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=3)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "lens_amber":
            paint_amber_lens(x0, y0, x1, y1, uu, vv)

        elif r.role == "palm_housing":
            paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.25, edge_wear=False)
            # Bold weathered VERDIGRIS-TEAL octagonal inner bezel ring framing the amber orb!
            du = uu - 0.50
            dv = vv - 0.71
            rad = np.sqrt(du * du + dv * dv)
            in_top = vv > 0.43
            np_ = n_pat[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            ring_blend = np.clip((0.212 - rad + (np_ - 0.5) * 0.050) / 0.025, 0.0, 1.0) * in_top.astype(np.float32)
            verd_c = VERD_LO[None, None, :] * (1.0 - nd[:, :, None]) + VERD_MID[None, None, :] * nd[:, :, None]
            albedo[y0:y1, x0:x1] = albedo[y0:y1, x0:x1] * (1.0 - ring_blend[:, :, None]) + verd_c * ring_blend[:, :, None]
            # Deep shadowed socket cavity right behind the amber lens
            sock_blend = np.clip((0.125 - rad) / 0.025, 0.0, 1.0) * in_top.astype(np.float32)
            albedo[y0:y1, x0:x1] *= (1.0 - 0.72 * sock_blend[:, :, None])
            ao[y0:y1, x0:x1] = np.clip(ao[y0:y1, x0:x1] * (1.0 - 0.58 * sock_blend), 0.25, 1.0)
            metal[y0:y1, x0:x1] = np.clip(metal[y0:y1, x0:x1] + 0.14 * ring_blend, 0.0, 0.42)
            rough[y0:y1, x0:x1] = np.clip(rough[y0:y1, x0:x1] - 0.10 * ring_blend, 0.42, 0.90)
            groove = np.exp(-((rad - 0.165) / 0.008) ** 2) * in_top.astype(np.float32)
            albedo[y0:y1, x0:x1] *= (1.0 - 0.34 * groove[:, :, None])
            height[y0:y1, x0:x1] = np.clip(height[y0:y1, x0:x1] - 0.24 * groove, 0.0, 1.0)

        elif r.role == "helm_split":
            paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.20, edge_wear=True)
            xm = int(0.5 * (x0 + x1))
            if xm > x0:
                uu_l, vv_l = local_uv_grid(r, x0, y0, xm, y1)
                paint_verdigris_block(x0, y0, xm, y1, uu_l, vv_l, sand_chip=0.24)
            under = vv < 0.22
            albedo[y0:y1, x0:x1][under] = np.array([0.11, 0.16, 0.16], dtype=np.float32)
            ao[y0:y1, x0:x1][under] = 0.45
            rough[y0:y1, x0:x1][under] = 0.86

        elif r.role == "cuff_striped":
            paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.18, edge_wear=True)
            np_ = n_pat[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            stripe = ((np.sin(uu * math.pi * 6.0) + (np_ - 0.5) * 0.55) > 0.24) & (vv < 0.72)
            verd_c = VERD_LO[None, None, :] * (1.0 - nd[:, :, None]) + VERD_HI[None, None, :] * nd[:, :, None]
            albedo[y0:y1, x0:x1] = np.where(stripe[:, :, None], verd_c, albedo[y0:y1, x0:x1])
            metal[y0:y1, x0:x1] = np.where(stripe, 0.26, metal[y0:y1, x0:x1])

        elif r.role in ("finger_plate", "finger_tip"):
            paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.20, edge_wear=True)
            np_ = n_pat[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            verd_c = VERD_LO[None, None, :] * (1.0 - nd[:, :, None]) + VERD_HI[None, None, :] * nd[:, :, None]
            if r.role == "finger_tip" or r.meta.get("is_tip"):
                tip_mask = np.clip(((vv - 0.44 + (np_ - 0.5) * 0.14) / 0.08), 0.0, 1.0)
                is_bot_cap = (vv > 0.73) & (uu < 0.50)
                tip_mask = np.where(is_bot_cap, 0.15, tip_mask)
                albedo[y0:y1, x0:x1] = albedo[y0:y1, x0:x1] * (1.0 - tip_mask[:, :, None]) + verd_c * tip_mask[:, :, None]
                metal[y0:y1, x0:x1] = np.clip(metal[y0:y1, x0:x1] + 0.14 * tip_mask, 0.0, 0.40)
            else:
                knuck = np.clip(1.0 - np.abs(vv - 0.68) / 0.05, 0.0, 1.0) * (vv < 0.73)
                albedo[y0:y1, x0:x1] *= (1.0 - 0.32 * knuck[:, :, None])
                ao[y0:y1, x0:x1] *= (1.0 - 0.28 * knuck)
                height[y0:y1, x0:x1] -= 0.20 * knuck

        elif r.role in ("cape_verdigris", "verdigris"):
            paint_verdigris_block(x0, y0, x1, y1, uu, vv, sand_chip=0.28)

        elif r.role in ("cape_sandstone", "cape_plate", "sandstone"):
            paint_sandstone_block(x0, y0, x1, y1, uu, vv, patina_amt=0.30, edge_wear=True)

        elif r.role == "slate":
            nm = n_macro[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
            col = SLATE_LO[None, None, :] * (1.0 - t[:, :, None]) + SLATE_HI[None, None, :] * t[:, :, None]
            edge_d = np.minimum(np.minimum(uu, 1.0 - uu), np.minimum(vv, 1.0 - vv))
            hi = np.clip(1.0 - np.abs(edge_d - 0.055) / 0.04, 0.0, 1.0)
            col += np.array([0.07, 0.10, 0.09], dtype=np.float32)[None, None, :] * hi[:, :, None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(0.52 + 0.14 * (1.0 - nm), 0.38, 0.72)
            metal[y0:y1, x0:x1]  = np.clip(0.36 + 0.12 * nm, 0.22, 0.55)
            ao[y0:y1, x0:x1]     = np.clip(0.88 - 0.18 * np.clip((0.04 - edge_d) / 0.04, 0.0, 1.0), 0.50, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.10 * nd + 0.06 * nf, 0.0, 1.0)

        elif r.role == "visor_dark":
            nd = n_med[y0:y1, x0:x1]
            albedo[y0:y1, x0:x1] = np.clip(
                np.array([0.08, 0.12, 0.12], dtype=np.float32)[None, None, :] * (0.85 + 0.30 * nd[:, :, None]),
                0.0, 1.0,
            )
            rough[y0:y1, x0:x1]  = 0.64
            metal[y0:y1, x0:x1]  = 0.32
            ao[y0:y1, x0:x1]     = 0.58
            height[y0:y1, x0:x1] = 0.48 + 0.05 * nd

        elif r.role == "eye_amber":
            cu = (uu * 3.0) % 1.0
            cv = (vv * 2.0) % 1.0
            d = np.sqrt(((cu - 0.5) * 2.0) ** 2 + ((cv - 0.5) * 2.0) ** 2)
            core = np.clip(1.0 - d * 0.95, 0.0, 1.0) ** 1.15
            albedo[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * core, 0.0, 1.0)
            albedo[y0:y1, x0:x1, 1] = np.clip(0.42 + 0.54 * core, 0.0, 1.0)
            albedo[y0:y1, x0:x1, 2] = np.clip(0.04 + 0.36 * (core ** 2), 0.0, 1.0)
            emiss[y0:y1, x0:x1, 0]  = np.clip(0.82 + 0.18 * core, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 1]  = np.clip(0.38 + 0.56 * core, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 2]  = np.clip(0.02 + 0.28 * (core ** 2), 0.0, 1.0)
            rough[y0:y1, x0:x1]     = 0.10
            metal[y0:y1, x0:x1]     = 0.05
            ao[y0:y1, x0:x1]        = 1.0
            height[y0:y1, x0:x1]    = 0.55 + 0.12 * core

    normal = height_to_normal(height, strength=3.0)
    orm = np.stack([ao, rough, metal], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(albedo, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(normal, normal_path)
    save_rgb(emiss, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Blender 5.3 OPAQUE PBR Material Graph (Packed into GLB)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.72

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale 2x5)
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

    world = bpy.data.worlds.new("PalmSentinel_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.44, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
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
    add_area_light("Key_FL",  (-1.65, -2.10, 2.25), t, 155.0, 1.5, (1.00, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t,  92.0, 1.8, (0.94, 0.97, 1.00))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.95), t, 120.0, 1.6, (0.98, 0.96, 1.00))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.40), t,  88.0, 1.6, (0.96, 0.98, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.21), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="palm_sentinel_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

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

    # Matched dramatic high 3/4 portrait angle matching palm_sentinel.jpg!
    im_3q = render_view("portrait_3q", (0.38, -1.28, 0.78), (0.01, -0.02, 0.50), lens=40.0)
    im_front = render_view("front", (0.0, -1.62, 0.54), (0.0, 0.0, 0.50), lens=46.0)
    im_back_3q = render_view("side_back", (-1.18, 1.24, 0.72), (0.0, 0.0, 0.50), lens=46.0)

    # BOPIS Cart 2.0m Comparison (LEFT: Original from loop.glb vs RIGHT: New OPAQUE PBR)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "palm_sentinel":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find palm_sentinel in loop.glb"

    orig_obj.parent = None
    orig_obj.location = (0, 0, 0)
    orig_obj.rotation_euler = (0, 0, 0)
    orig_obj.scale = (1, 1, 1)
    verts = [Vector(v.co) for v in orig_obj.data.vertices]
    bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
    bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for v in orig_obj.data.vertices:
        v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
    orig_obj.data.update()
    orig_obj.name = "orig_palm_sentinel"

    existing = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.data.objects if o not in existing and o.type == "MESH"]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.0)
    new_obj.scale = (1.0, 1.0, 1.0)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.20, 0.23, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.13, 0.16, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.15, 0.18, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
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
        for txt, cx_i in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_i - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 34, 34), outline=(218, 148, 52))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 232), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (palm_sentinel.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 28, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 42, 40))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 144, 52), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_LOOP_TRIS) * 100.0
    delta_str = f"-{red_pct:.1f}%" if red_pct >= 0 else f"+{-red_pct:.1f}%"
    draw.text(
        (16, 10),
        f"Palm Sentinel / Palmscope (palm_sentinel, Gallery #33, Robot Commander) — {tri_count:,} tris ({delta_str}) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 244, 228), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(196, 214, 206), font=f_sub,
    )

    row_meta = [
        ("COLOR", (158, 92, 28), 1),
        ("GRAYSCALE (Rec.709)", (52, 60, 60), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 48, 46))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 224), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 134, 124), width=1)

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

    print("[1/6] Building clean low-poly Palm Sentinel (Palmscope) mesh...")
    obj, atlas, shells_info = build_palm_sentinel_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 GLB...")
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
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Palmscope (Palm Sentinel)",
        "gallery_source": "#33",
        "department": "Robot Commander",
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
        "comparison_vs_loop_glb": {
            "original_triangles": ORIG_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_LOOP_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_LOOP_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
