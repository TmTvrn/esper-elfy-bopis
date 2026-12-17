#!/usr/bin/env python3
"""
Neon Sculpt Worker 1 — Rollergeist (rollergeist, Gallery Source #41, Motor)
Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement sculpt for `rollergeist`:
  - Target budget: ~2,000–3,400 tris (vs 2,564 vertex-color-only packed tris in collectibles.glb,
    upgrading to crisp real 3D recessed speaker-cone eyes, 3D yellow grin frame & blocky teeth,
    3 chunky retro trike wheels grounded on Z=0, yellow struts & hex bolts, graffiti drips, and 4x1K PBR!)
  - 1 OPAQUE PBR material (`M_Rollergeist`), 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive)
  - Exact GLB contract:
      - Root node name: "rollergeist"
      - extras: {"model": "rollergeist", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
      - 1 scene, 1 node, 1 mesh, identity transform, alphaMode == "OPAQUE"
      - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic rollergeist.jpg & collectibles.glb identity (~0.95 x 0.75 x 1.00):
      1. Chunky chamfered teal/cyan graffiti-splattered boombox chassis with raised hot-pink & acid-lime
         paint drips, roof lime lightning bolt, rear boombox vent grill & metallic silver hex bolts
      2. Two oversized asymmetric hexagonal hot-pink speaker-bezel eyes with silver corner bolts,
         real 3D recessed dark-charcoal faceted woofer cones & glowing golden-yellow dome pupils
      3. Wide cheeky tapered golden-yellow grin frame enclosing dark mouth cavity & 5 chunky 3D white teeth
      4. Three chunky faceted charcoal rubber trike wheels (1 front + 2 rear) painted with bright yellow
         lightning bolts, recessed hot-pink rims, metallic silver hex hub nuts & golden-yellow fork/struts,
         all 3 wheels grounded solidly at Z = 0.0
      5. Bent charcoal-and-pink striped roof antenna with hexagonal yellow collar & sharp yellow/pink arrow tip
      6. Golden-yellow rear spoiler fin spikes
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rollergeist"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rollergeist.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "rollergeist"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Rollergeist"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

# Reference collectibles.glb metrics measured directly from collectibles.glb (read-only)
ORIG_TRIS = 2564
ORIG_DIMS_BLENDER = [0.95375, 0.751099, 1.0]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003, meta=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
        m = dict(meta or {})
        m["index"] = i
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, m))
    return rects


# ---------------------------------------------------------------------------
# Watertight Analytical Low-Poly MeshBuilder (Zero Defects Guaranteed)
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

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), bot_scale=(1.0, 1.0), top_scale=(1.0, 1.0),
                front_tilt_z: float = 0.0):
        """
        Flat-shaded tapered 6-face box with clean 3x2 non-overlapping UV net:
          Col 0 Row 0: Front (-Y)  | Col 1 Row 0: Back (+Y)  | Col 2 Row 0: Right (+X)
          Col 0 Row 1: Left (-X)   | Col 1 Row 1: Top (+Z)   | Col 2 Row 1: Bottom (-Z)
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        bx, by = bot_scale
        tx, ty = top_scale

        raw = [
            (-hx * bx, -hy * by, -hz),  # 0 bot-front-left
            (+hx * bx, -hy * by, -hz),  # 1 bot-front-right
            (+hx * bx, +hy * by, -hz),  # 2 bot-back-right
            (-hx * bx, +hy * by, -hz),  # 3 bot-back-left
            (-hx * tx, -hy * ty + front_tilt_z, +hz),  # 4 top-front-left
            (+hx * tx, -hy * ty + front_tilt_z, +hz),  # 5 top-front-right
            (+hx * tx, +hy * ty, +hz),  # 6 top-back-right
            (-hx * tx, +hy * ty, +hz),  # 7 top-back-left
        ]
        verts = [c + (R @ Vector(p)) for p in raw]

        # 6 outward quads (CCW looking from outside)
        quads = [
            (4, 0, 1, 5),  # 0: front (-Y)
            (6, 2, 3, 7),  # 1: back (+Y)
            (5, 1, 2, 6),  # 2: right (+X)
            (7, 3, 0, 4),  # 3: left (-X)
            (7, 4, 5, 6),  # 4: top (+Z)
            (0, 3, 2, 1),  # 5: bottom (-Z)
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col = fi % 3
            row = fi // 3
            # Row 0 -> v in [0.515, 0.985]; Row 1 -> v in [0.015, 0.485]
            u0 = 0.015 + col * 0.325 + 0.008
            u1 = 0.015 + (col + 1) * 0.325 - 0.008
            v0 = (0.515 if row == 0 else 0.015) + 0.010
            v1 = (0.985 if row == 0 else 0.485) - 0.010
            tris.append((a, b, cc))
            uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d))
            uvs.append(((u0, v1), (u1, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_frustum(self, name: str, role: str, p0, p1, r0: float, r1: float,
                    segs: int, rect: AtlasRect, bevel: float = 0.0,
                    rot_phase: float = 0.0, scale_xy=(1.0, 1.0), smooth: bool = False):
        """Watertight closed polygonal frustum/prism along p0 -> p1 with non-overlapping UVs."""
        a, b = Vector(p0), Vector(p1)
        axis = b - a
        L = axis.length
        assert L > 1e-6
        t_dir = axis / L
        ref = Vector((0.0, 0.0, 1.0)) if abs(t_dir.z) < 0.9 else Vector((0.0, 1.0, 0.0))
        u_dir = ref.cross(t_dir).normalized()
        v_dir = t_dir.cross(u_dir).normalized()
        sx, sy = scale_xy

        if bevel > 0.0 and bevel * 2.4 < L:
            tb = bevel / L
            stations = [
                (0.0, max(1e-4, r0 - bevel * 0.72)),
                (tb, r0),
                (1.0 - tb, r1),
                (1.0, max(1e-4, r1 - bevel * 0.72)),
            ]
        else:
            stations = [(0.0, r0), (1.0, r1)]

        verts = [a.copy(), b.copy()]
        rings = []
        for ts, rs in stations:
            ctr = a + t_dir * (ts * L)
            row = []
            for s in range(segs):
                ang = rot_phase + 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(ctr + (u_dir * (math.cos(ang) * sx) + v_dir * (math.sin(ang) * sy)) * rs)
            rings.append(row)

        tris, uvs = [], []
        for ir in range(len(stations) - 1):
            va = 0.24 + 0.52 * stations[ir][0]
            vb = 0.24 + 0.52 * stations[ir + 1][0]
            ra, rb = rings[ir], rings[ir + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Bottom cap (p0): polar disk in [0.04, 0.46] x [0.02, 0.21]
        for s in range(segs):
            sn = (s + 1) % segs
            a0, a1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            uc, vc = 0.25, 0.115
            tris.append((0, rings[0][sn], rings[0][s]))
            uvs.append(((uc, vc), (uc + 0.19 * math.cos(a1), vc + 0.085 * math.sin(a1)),
                        (uc + 0.19 * math.cos(a0), vc + 0.085 * math.sin(a0))))

        # Top cap (p1): polar disk in [0.54, 0.96] x [0.79, 0.98]
        last_r = rings[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            a0, a1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            uc, vc = 0.75, 0.885
            tris.append((1, last_r[s], last_r[sn]))
            uvs.append(((uc, vc), (uc + 0.19 * math.cos(a0), vc + 0.085 * math.sin(a0)),
                        (uc + 0.19 * math.cos(a1), vc + 0.085 * math.sin(a1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_hollow_frame(self, name: str, role: str, center, outer_pts_2d: list[tuple[float, float]],
                         inner_pts_2d: list[tuple[float, float]], depth: float,
                         rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), front_bevel_scale: float = 0.94):
        """
        Watertight flat-shaded extruded hollow frame (for hexagonal speaker bezels & yellow grin rim!).
        Local space: (x, z) in frame plane, y in [-depth/2 (front), +depth/2 (back)].
        4 non-overlapping UV strips: front face, back face, outer wall, inner wall.
        """
        N = len(outer_pts_2d)
        assert len(inner_pts_2d) == N and N >= 3
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hd = depth * 0.5

        verts = []
        # 0..N-1: front outer; N..2N-1: front inner; 2N..3N-1: back outer; 3N..4N-1: back inner
        for (x, z) in outer_pts_2d:
            verts.append(c + (R @ Vector((x * front_bevel_scale, -hd, z * front_bevel_scale))))
        for (x, z) in inner_pts_2d:
            verts.append(c + (R @ Vector((x, -hd, z))))
        for (x, z) in outer_pts_2d:
            verts.append(c + (R @ Vector((x, +hd, z))))
        for (x, z) in inner_pts_2d:
            verts.append(c + (R @ Vector((x, +hd, z))))

        tris, uvs = [], []

        def strip_quads(rA, rB, v0, v1, flip=False):
            for i in range(N):
                inext = (i + 1) % N
                u0, u1 = 0.02 + 0.96 * (i / N), 0.02 + 0.96 * ((i + 1) / N)
                a0, a1 = rA + i, rA + inext
                b0, b1 = rB + i, rB + inext
                if not flip:
                    tris.append((a0, a1, b1)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                    tris.append((a0, b1, b0)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                else:
                    tris.append((a0, b1, a1)); uvs.append(((u0, v0), (u1, v1), (u1, v0)))
                    tris.append((a0, b0, b1)); uvs.append(((u0, v0), (u0, v1), (u1, v1)))

        # Front face (outer -> inner): v in [0.76, 0.98]
        strip_quads(0, N, 0.98, 0.76, flip=False)
        # Outer rim (front outer -> back outer): v in [0.51, 0.73]
        strip_quads(0, 2 * N, 0.73, 0.51, flip=True)
        # Inner rim (front inner -> back inner): v in [0.26, 0.48]
        strip_quads(N, 3 * N, 0.48, 0.26, flip=False)
        # Back face (back outer -> back inner): v in [0.02, 0.23]
        strip_quads(2 * N, 3 * N, 0.23, 0.02, flip=True)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_speaker_cone(self, name: str, role: str, center, outer_r: float,
                         cone_depth: float, back_thick: float, segs: int,
                         rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), rot_phase: float = 0.0):
        """
        Watertight flat-shaded inward-recessed faceted speaker woofer cone!
        Front rim at y=0 slopes cleanly inward to center apex at y=+cone_depth;
        back wall sits behind at y=cone_depth + back_thick (strictly positive thickness!).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        verts = []
        # 0 = recessed front center apex, 1 = back center apex
        verts.append(c + (R @ Vector((0.0, +cone_depth, 0.0))))
        verts.append(c + (R @ Vector((0.0, +cone_depth + back_thick, 0.0))))

        mid_ring = []
        rim_front = []
        rim_back = []
        for s in range(segs):
            ang = rot_phase + 2.0 * math.pi * s / segs
            ca, sa = math.cos(ang), math.sin(ang)
            mid_ring.append(len(verts))
            verts.append(c + (R @ Vector((outer_r * 0.52 * ca, cone_depth * 0.58, outer_r * 0.52 * sa))))
            rim_front.append(len(verts))
            verts.append(c + (R @ Vector((outer_r * ca, 0.0, outer_r * sa))))
            rim_back.append(len(verts))
            verts.append(c + (R @ Vector((outer_r * ca, cone_depth + back_thick, outer_r * sa))))

        tris, uvs = [], []

        def front_uv(ang, rn):
            return (0.50 + 0.44 * rn * math.cos(ang), 0.62 + 0.34 * rn * math.sin(ang))

        # Inner cone fan (0 -> mid_ring)
        for s in range(segs):
            sn = (s + 1) % segs
            a0, a1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            tris.append((0, mid_ring[sn], mid_ring[s]))
            uvs.append(((0.50, 0.62), front_uv(a1, 0.52), front_uv(a0, 0.52)))

        # Outer cone band (mid_ring -> rim_front)
        for s in range(segs):
            sn = (s + 1) % segs
            a0, a1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            tris.append((mid_ring[s], mid_ring[sn], rim_front[sn]))
            uvs.append((front_uv(a0, 0.52), front_uv(a1, 0.52), front_uv(a1, 1.0)))
            tris.append((mid_ring[s], rim_front[sn], rim_front[s]))
            uvs.append((front_uv(a0, 0.52), front_uv(a1, 1.0), front_uv(a0, 1.0)))

        # Outer cylinder edge (rim_front -> rim_back) -> v in [0.12, 0.24]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.03 + 0.94 * (s / segs), 0.03 + 0.94 * ((s + 1) / segs)
            tris.append((rim_front[s], rim_front[sn], rim_back[sn]))
            uvs.append(((u0, 0.24), (u1, 0.24), (u1, 0.12)))
            tris.append((rim_front[s], rim_back[sn], rim_back[s]))
            uvs.append(((u0, 0.24), (u1, 0.12), (u0, 0.12)))

        # Back cap (rim_back -> 1) -> v in [0.02, 0.10]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.03 + 0.94 * (s / segs), 0.03 + 0.94 * ((s + 1) / segs)
            tris.append((rim_back[s], rim_back[sn], 1))
            uvs.append(((u0, 0.10), (u1, 0.10), (0.5 * (u0 + u1), 0.02)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), smooth: bool = False):
        c = Vector(center)
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))

        verts = [xf(Vector((0, 0, 1))), xf(Vector((0, 0, -1)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(th), sp * math.sin(th), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs), 0.02 + 0.96 * ((s + 0.5) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va, vb = 0.98 - 0.96 * ((r + 1) / rings), 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs), 0.02 + 0.96 * ((s + 0.5) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_bent_pipe(self, name: str, role: str, points: list, radii: list, segs: int,
                      rect: AtlasRect, rot_phase: float = 0.0):
        """Flat-shaded watertight low-poly bent polygonal pipe with clean mitered joints & end-caps."""
        pts = [Vector(p) for p in points]
        n = len(pts)
        assert n >= 2 and len(radii) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = (pts[1] - pts[0]).normalized()
            elif i == n - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = ((pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()).normalized()
            tangents.append(t)

        t0 = tangents[0]
        ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n):
            ti = tangents[i]
            tp, np_, _ = frames[-1]
            ax = tp.cross(ti)
            if ax.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, ax.normalized()) @ np_).normalized()
            else:
                ni = np_.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts = [pts[0].copy(), pts[-1].copy()]
        rings = []
        for i in range(n):
            _, ni, bi = frames[i]
            ri = radii[i]
            row = []
            for s in range(segs):
                ang = rot_phase + 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(ang) + bi * math.sin(ang)) * ri)
            rings.append(row)

        tris, uvs = [], []
        # Side strips: u in [0.02, 0.98], v in [0.16, 0.84]
        for i in range(n - 1):
            va = 0.16 + 0.68 * (i / (n - 1))
            vb = 0.16 + 0.68 * ((i + 1) / (n - 1))
            ra, rb = rings[i], rings[i + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Start cap (0) -> v in [0.02, 0.13]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, rings[0][sn], rings[0][s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.13), (u0, 0.13)))

        # End cap (1) -> v in [0.87, 0.98]
        last_r = rings[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, last_r[s], last_r[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.87), (u1, 0.87)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_fin_wedge(self, name: str, role: str, base_center: Vector, tip_pos: Vector,
                      half_w: float, half_h: float, rect: AtlasRect):
        """Watertight triangular golden-yellow rear spoiler fin spike."""
        bc = Vector(base_center)
        tp = Vector(tip_pos)
        d = (tp - bc).normalized()
        up = Vector((0.0, 0.0, 1.0))
        right = up.cross(d).normalized()
        up = d.cross(right).normalized()

        # 4 base corners + 1 slightly blunt tip quad (2 tiny verts) or clean pyramid (5 verts, 6 tris!)
        v0 = bc - right * half_w - up * half_h
        v1 = bc + right * half_w - up * half_h
        v2 = bc + right * half_w + up * half_h
        v3 = bc - right * half_w + up * half_h
        v4 = tp
        verts = [v0, v1, v2, v3, v4]
        tris = [
            (0, 1, 4),  # bottom
            (1, 2, 4),  # right
            (2, 3, 4),  # top
            (3, 0, 4),  # left
            (0, 3, 2),  # base 1
            (0, 2, 1),  # base 2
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


# ---------------------------------------------------------------------------
# Build Rollergeist Full Geometry & UV Atlas
# ---------------------------------------------------------------------------
def build_rollergeist_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # UV ATLAS LAYOUT (Zero Overlap, Generous Texel Density on Graffiti Chassis, Tires & Eyes!)
    #   Top Half    (v in [0.48, 0.99]): Teal Graffiti Chassis (huge 0.58 x 0.50!), Roof Cap, 3 Tires
    #   Mid Band    (v in [0.22, 0.46]): 2 Speaker Cones, 2 Pink Hex Bezels, 3 Pink Rims, Yellow Grin Frame, Antenna
    #   Bottom Band (v in [0.01, 0.20]): 2 Yellow Pupils, Mouth Back, 5 Teeth, Struts/Fork, Collar, Fins, Hex Bolts
    # -----------------------------------------------------------------------
    r_chassis   = reg(AtlasRect("chassis_body", "chassis",      0.010, 0.490, 0.580, 0.990))
    r_roof      = reg(AtlasRect("chassis_roof", "roof_cap",     0.595, 0.750, 0.785, 0.990))
    tire_rects  = build_grid_rects("tire",      "tire",         3, cols=1, rows=3,
                                   u0=0.795, v0=0.490, u1=0.990, v1=0.990, pad=0.004)
    r_mouth_frm = reg(AtlasRect("mouth_frame",  "yellow_paint", 0.595, 0.490, 0.785, 0.735))
    atlas.extend(tire_rects)

    r_cone_l    = reg(AtlasRect("cone_left",    "speaker_cone", 0.010, 0.230, 0.200, 0.470))
    r_cone_r    = reg(AtlasRect("cone_right",   "speaker_cone", 0.210, 0.230, 0.400, 0.470))
    r_bezel_l   = reg(AtlasRect("bezel_left",   "pink_bezel",   0.410, 0.355, 0.590, 0.470))
    r_bezel_r   = reg(AtlasRect("bezel_right",  "pink_bezel",   0.410, 0.230, 0.590, 0.345))
    rim_rects   = build_grid_rects("wheel_rim", "pink_rim",     6, cols=3, rows=2,
                                   u0=0.600, v0=0.230, u1=0.835, v1=0.470, pad=0.003)
    r_ant_stalk = reg(AtlasRect("ant_stalk",    "ant_stalk",    0.845, 0.355, 0.990, 0.470))
    r_ant_tip   = reg(AtlasRect("ant_tip",      "ant_tip",      0.845, 0.230, 0.990, 0.345))
    atlas.extend(rim_rects)

    r_pupil_l   = reg(AtlasRect("pupil_left",   "yellow_glow",  0.010, 0.110, 0.105, 0.210))
    r_pupil_r   = reg(AtlasRect("pupil_right",  "yellow_glow",  0.010, 0.010, 0.105, 0.100))
    r_mouth_bk  = reg(AtlasRect("mouth_back",   "dark_cav",     0.115, 0.110, 0.220, 0.210))
    tooth_rects = build_grid_rects("tooth",     "tooth",        5, cols=5, rows=1,
                                   u0=0.115, v0=0.010, u1=0.365, v1=0.100, pad=0.003)
    strut_rects = build_grid_rects("strut",     "yellow_paint", 5, cols=5, rows=1,
                                   u0=0.230, v0=0.110, u1=0.560, v1=0.210, pad=0.003)
    r_collar    = reg(AtlasRect("ant_collar",   "yellow_paint", 0.570, 0.110, 0.660, 0.210))
    fin_rects   = build_grid_rects("rear_fin",  "yellow_paint", 2, cols=2, rows=1,
                                   u0=0.670, v0=0.110, u1=0.820, v1=0.210, pad=0.003)
    bolt_rects  = build_grid_rects("hex_bolt",  "chrome_bolt",  24, cols=12, rows=2,
                                   u0=0.375, v0=0.010, u1=0.990, v1=0.100, pad=0.002)
    r_axle_c    = reg(AtlasRect("axle_core",    "dark_metal",   0.830, 0.110, 0.990, 0.210))
    atlas.extend(tooth_rects)
    atlas.extend(strut_rects)
    atlas.extend(fin_rects)
    atlas.extend(bolt_rects)

    bolt_idx = 0

    def next_bolt_rect():
        nonlocal bolt_idx
        r = bolt_rects[bolt_idx]
        bolt_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. CHUNKY CHAMFERED TEAL GRAFFITI BOOMBOX CHASSIS + BEVELED ROOF CAP
    # -----------------------------------------------------------------------
    # Main chunky slightly wedge-tapered teal chassis (Z = 0.20 -> 0.62)
    mb.add_box(
        "chassis_body", "chassis",
        center=(0.0, 0.010, 0.415),
        size_xyz=(0.560, 0.460, 0.410),
        rect=r_chassis,
        bot_scale=(0.88, 0.88),
        top_scale=(1.02, 0.98),
        front_tilt_z=0.025,
    )
    # Sleek beveled upper roof hood cap (Z = 0.60 -> 0.69)
    mb.add_box(
        "chassis_roof", "roof_cap",
        center=(0.0, 0.018, 0.642),
        size_xyz=(0.555, 0.440, 0.092),
        rect=r_roof,
        bot_scale=(1.00, 1.00),
        top_scale=(0.86, 0.82),
    )

    # Golden-yellow rear spoiler fin spikes jutting back from upper shoulders!
    mb.add_fin_wedge(
        "rear_fin_right", "yellow_paint",
        base_center=Vector((+0.215, +0.205, 0.565)),
        tip_pos=Vector((+0.345, +0.345, 0.655)),
        half_w=0.048, half_h=0.068, rect=fin_rects[0],
    )
    mb.add_fin_wedge(
        "rear_fin_left", "yellow_paint",
        base_center=Vector((-0.215, +0.205, 0.565)),
        tip_pos=Vector((-0.345, +0.345, 0.655)),
        half_w=0.048, half_h=0.068, rect=fin_rects[1],
    )

    # -----------------------------------------------------------------------
    # 2. TWO GIANT HEXAGONAL HOT-PINK SPEAKER-CONE EYES + GOLDEN DOME PUPILS!
    #    Asymmetric cheeky tilt matching rollergeist.jpg!
    # -----------------------------------------------------------------------
    def hex_ring_pts(radius: float, rot_deg: float = 15.0):
        pts = []
        for k in range(6):
            ang = math.radians(rot_deg) + 2.0 * math.pi * k / 6.0
            pts.append((radius * math.cos(ang), radius * math.sin(ang)))
        return pts

    eye_specs = [
        # (name, center, outer_r, inner_r, rot_euler, hex_rot_deg, r_bezel, r_cone, r_pupil)
        ("left",  Vector((-0.145, -0.228, 0.528)), 0.140, 0.102,
         (math.radians(-6.0), math.radians(+7.0), math.radians(-5.0)), 22.0, r_bezel_l, r_cone_l, r_pupil_l),
        ("right", Vector((+0.125, -0.232, 0.495)), 0.128, 0.092,
         (math.radians(-6.0), math.radians(-8.0), math.radians(+5.0)), 14.0, r_bezel_r, r_cone_r, r_pupil_r),
    ]
    for ename, ectr, orad, irad, erot, hdeg, rb, rc, rp in eye_specs:
        outer_2d = hex_ring_pts(orad, rot_deg=hdeg)
        inner_2d = hex_ring_pts(irad, rot_deg=hdeg)
        mb.add_hollow_frame(
            f"bezel_{ename}", "pink_bezel",
            center=ectr, outer_pts_2d=outer_2d, inner_pts_2d=inner_2d,
            depth=0.072, rect=rb, rot_euler=erot, front_bevel_scale=0.92,
        )
        # Real 3D recessed dark-charcoal faceted woofer speaker cone nestled inside bezel!
        mb.add_speaker_cone(
            f"cone_{ename}", "speaker_cone",
            center=ectr + Vector((0.0, -0.008, 0.0)),
            outer_r=irad * 1.08, cone_depth=0.058, back_thick=0.030,
            segs=8, rect=rc, rot_euler=erot, rot_phase=math.radians(hdeg),
        )
        # Bright golden-yellow speaker-dome pupil sitting proudly at the center of the cone!
        R_eye = Euler(erot, "XYZ").to_matrix()
        pupil_pos = ectr + (R_eye @ Vector((0.0, +0.022, 0.0)))
        mb.add_sphere(
            f"pupil_{ename}", "yellow_glow",
            center=pupil_pos, radius=irad * 0.34,
            segs=8, rings=5, rect=rp, scale_xyz=(1.0, 0.90, 1.0), smooth=False,
        )
        # All 6 crisp metallic silver corner bolts around each pink hexagonal speaker bezel!
        for bk in range(6):
            bx_2d, bz_2d = outer_2d[bk]
            b_local = Vector((bx_2d * 0.81, -0.036, bz_2d * 0.81))
            bp0 = ectr + (R_eye @ (b_local + Vector((0.0, +0.024, 0.0))))
            bp1 = ectr + (R_eye @ (b_local + Vector((0.0, -0.010, 0.0))))
            mb.add_frustum(
                f"bolt_{ename}_{bk}", "chrome_bolt",
                p0=bp0, p1=bp1, r0=0.0105, r1=0.0095, segs=6, rect=next_bolt_rect(),
            )

    # -----------------------------------------------------------------------
    # 3. WIDE CHEEKY GOLDEN-YELLOW GRIN FRAME + DARK CAVITY + 5 CHUNKY 3D TEETH!
    # -----------------------------------------------------------------------
    mouth_ctr = Vector((-0.012, -0.228, 0.315))
    mouth_rot = (math.radians(-4.0), math.radians(+3.0), 0.0)
    m_outer = [
        (-0.225, +0.088),
        (+0.220, +0.072),
        (+0.170, -0.085),
        (-0.185, -0.070),
    ]
    m_inner = [
        (-0.175, +0.052),
        (+0.172, +0.040),
        (+0.135, -0.046),
        (-0.145, -0.038),
    ]
    mb.add_hollow_frame(
        "mouth_frame", "yellow_paint",
        center=mouth_ctr, outer_pts_2d=m_outer, inner_pts_2d=m_inner,
        depth=0.068, rect=r_mouth_frm, rot_euler=mouth_rot, front_bevel_scale=0.95,
    )
    mb.add_box(
        "mouth_back", "dark_cav",
        center=mouth_ctr + Vector((0.0, +0.024, 0.0)),
        size_xyz=(0.355, 0.044, 0.125),
        rect=r_mouth_bk, rot_euler=mouth_rot,
    )
    R_m = Euler(mouth_rot, "XYZ").to_matrix()
    for ti in range(5):
        tx = -0.118 + ti * 0.059
        tz_arch = -0.006 * ((ti - 2) ** 2) * 0.45
        t_pos = mouth_ctr + (R_m @ Vector((tx, +0.009, tz_arch)))
        mb.add_box(
            f"tooth_{ti}", "tooth",
            center=t_pos, size_xyz=(0.051, 0.036, 0.078),
            rect=tooth_rects[ti], rot_euler=mouth_rot,
            bot_scale=(0.94, 0.92), top_scale=(0.98, 0.96),
        )

    # 4 metallic silver chassis bolts anchored deeply into tapered lower chassis walls!
    chassis_bolts = [
        (Vector((-0.215, -0.145, 0.258)), Vector((-0.228, -0.225, 0.258))),  # front lower left
        (Vector((+0.205, -0.145, 0.268)), Vector((+0.218, -0.228, 0.268))),  # front lower right
        (Vector((-0.200, -0.060, 0.275)), Vector((-0.278, -0.060, 0.275))),  # side left
        (Vector((+0.200, -0.060, 0.275)), Vector((+0.278, -0.060, 0.275))),  # side right
    ]
    for bi, (bp0, bp1) in enumerate(chassis_bolts):
        mb.add_frustum(
            f"chassis_bolt_{bi}", "chrome_bolt",
            p0=bp0, p1=bp1, r0=0.017, r1=0.015, segs=6, rect=next_bolt_rect(),
        )

    # -----------------------------------------------------------------------
    # 4. THREE CHUNKY RETRO LOW-POLY TRIKE WHEELS & YELLOW FORK/STRUTS
    #    ALL 3 WHEELS GROUNDED SOLIDLY AT Z = 0.000!
    # -----------------------------------------------------------------------
    fw_r = 0.148
    fw_y = -0.248
    fw_w = 0.128
    fw_r_vert = fw_r / math.cos(math.pi / 12.0)
    mb.add_frustum(
        "tire_front", "tire",
        p0=(-fw_w * 0.5, fw_y, fw_r), p1=(+fw_w * 0.5, fw_y, fw_r),
        r0=fw_r_vert, r1=fw_r_vert, segs=12, rect=tire_rects[0],
        bevel=0.022, rot_phase=math.pi / 12.0,
    )
    for si, sgn in enumerate((-1.0, +1.0)):
        mb.add_frustum(
            f"rim_front_{si}", "pink_rim",
            p0=(sgn * (fw_w * 0.36), fw_y, fw_r), p1=(sgn * (fw_w * 0.54), fw_y, fw_r),
            r0=fw_r * 0.65, r1=fw_r * 0.58, segs=8, rect=rim_rects[si],
            bevel=0.006, rot_phase=math.pi / 8.0,
        )
        mb.add_frustum(
            f"hub_front_{si}", "chrome_bolt",
            p0=(sgn * (fw_w * 0.45), fw_y, fw_r), p1=(sgn * (fw_w * 0.62), fw_y, fw_r),
            r0=0.026, r1=0.024, segs=6, rect=next_bolt_rect(),
        )

    mb.add_bent_pipe(
        "front_fork_top", "yellow_paint",
        points=[
            (0.0, -0.170, 0.255),
            (0.0, -0.265, 0.275),
            (0.0, -0.325, 0.230),
        ],
        radii=[0.044, 0.042, 0.036], segs=6, rect=strut_rects[0], rot_phase=math.pi / 6.0,
    )
    for fi, sgn in enumerate((-1.0, +1.0)):
        mb.add_frustum(
            f"front_fork_leg_{fi}", "yellow_paint",
            p0=(sgn * 0.036, -0.258, 0.265), p1=(sgn * (fw_w * 0.52), fw_y, fw_r),
            r0=0.022, r1=0.024, segs=6, rect=strut_rects[1 + fi], bevel=0.004,
        )
    mb.add_frustum(
        "front_fork_bolt", "chrome_bolt",
        p0=(0.0, -0.270, 0.260), p1=(0.0, -0.328, 0.278),
        r0=0.017, r1=0.015, segs=6, rect=next_bolt_rect(),
    )

    rw_r = 0.178
    rw_r_vert = rw_r / math.cos(math.pi / 12.0)
    rw_y = +0.088
    rw_x = 0.388
    rw_w = 0.144
    mb.add_frustum(
        "rear_axle_core", "dark_metal",
        p0=(-rw_x, rw_y, rw_r), p1=(+rw_x, rw_y, rw_r),
        r0=0.034, r1=0.034, segs=8, rect=r_axle_c,
    )
    for ri, sgn in enumerate((-1.0, +1.0)):
        xc = sgn * rw_x
        mb.add_frustum(
            f"tire_rear_{ri}", "tire",
            p0=(xc - rw_w * 0.5, rw_y, rw_r), p1=(xc + rw_w * 0.5, rw_y, rw_r),
            r0=rw_r_vert, r1=rw_r_vert, segs=12, rect=tire_rects[1 + ri],
            bevel=0.026, rot_phase=math.pi / 12.0,
        )
        mb.add_frustum(
            f"rim_rear_out_{ri}", "pink_rim",
            p0=(xc + sgn * (rw_w * 0.34), rw_y, rw_r), p1=(xc + sgn * (rw_w * 0.54), rw_y, rw_r),
            r0=rw_r * 0.64, r1=rw_r * 0.58, segs=8, rect=rim_rects[2 + ri * 2],
            bevel=0.007, rot_phase=math.pi / 8.0,
        )
        mb.add_frustum(
            f"rim_rear_in_{ri}", "pink_rim",
            p0=(xc - sgn * (rw_w * 0.34), rw_y, rw_r), p1=(xc - sgn * (rw_w * 0.52), rw_y, rw_r),
            r0=rw_r * 0.60, r1=rw_r * 0.55, segs=8, rect=rim_rects[3 + ri * 2],
            bevel=0.006, rot_phase=math.pi / 8.0,
        )
        mb.add_frustum(
            f"hub_rear_{ri}", "chrome_bolt",
            p0=(xc + sgn * (rw_w * 0.44), rw_y, rw_r), p1=(xc + sgn * (rw_w * 0.64), rw_y, rw_r),
            r0=0.032, r1=0.028, segs=6, rect=next_bolt_rect(),
        )
        mb.add_frustum(
            f"rear_strut_{ri}", "yellow_paint",
            p0=(sgn * 0.220, +0.020, 0.295), p1=(sgn * 0.345, rw_y, rw_r + 0.012),
            r0=0.038, r1=0.032, segs=6, rect=strut_rects[3 + ri], bevel=0.005,
        )
        mb.add_frustum(
            f"strut_bolt_{ri}", "chrome_bolt",
            p0=(sgn * 0.285, +0.038, 0.232), p1=(sgn * 0.325, +0.015, 0.215),
            r0=0.018, r1=0.016, segs=6, rect=next_bolt_rect(),
        )

    assert bolt_idx <= 24, f"Exceeded 24 bolt rects: used {bolt_idx}"

    # -----------------------------------------------------------------------
    # 5. BENT CHARCOAL-AND-PINK ROOF ANTENNA WITH YELLOW COLLAR & ARROW TIP!
    # -----------------------------------------------------------------------
    # Hexagonal golden-yellow roof collar
    mb.add_frustum(
        "ant_collar", "yellow_paint",
        p0=(-0.010, -0.020, 0.650), p1=(-0.010, -0.020, 0.728),
        r0=0.072, r1=0.056, segs=6, rect=r_collar, bevel=0.006,
    )
    # Bent charcoal-and-pink striped antenna stalk curving up & back-right
    mb.add_bent_pipe(
        "ant_stalk", "ant_stalk",
        points=[
            (-0.010, -0.020, 0.700),
            ( 0.015,  0.005, 0.805),
            ( 0.055,  0.045, 0.905),
            ( 0.145,  0.110, 0.955),
        ],
        radii=[0.042, 0.038, 0.036, 0.034], segs=6, rect=r_ant_stalk, rot_phase=math.pi / 6.0,
    )
    # Chunky sharp lightning-arrow tip (bright golden-yellow body + vivid hot-pink razor tip!)
    mb.add_bent_pipe(
        "ant_tip", "ant_tip",
        points=[
            (0.120, 0.095, 0.945),
            (0.185, 0.145, 0.985),
            (0.275, 0.205, 0.925),
            (0.355, 0.255, 0.855),
        ],
        radii=[0.036, 0.052, 0.032, 0.004], segs=5, rect=r_ant_tip,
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

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 90s Neon-Graffiti & Retro Boombox-Trike 4 x 1024x1024 PBR Painter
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


def _paint_drips_mask(fu, fv, base_y, drip_specs, top_y=0.95):
    """
    Create crisp organic graffiti paint drip mask in face-local coords (fu, fv in [0, 1]).
    drip_specs: list of (x_center, width, drop_bottom_y)
    """
    # Upper paint splat band between base_y and top_y
    m = ((fv >= base_y) & (fv <= top_y)).astype(np.float32)
    for (xc, w, y_bot) in drip_specs:
        # Rounded drip pillar from base_y down to y_bot + round droplet bulb at y_bot!
        in_x = np.abs(fu - xc) < w
        in_pillar = in_x & (fv <= base_y + 0.05) & (fv >= y_bot)
        d_bulb = np.sqrt(((fu - xc) / (w * 1.15)) ** 2 + ((fv - y_bot) / (w * 1.25)) ** 2)
        in_bulb = d_bulb <= 1.0
        m = np.maximum(m, (in_pillar | in_bulb).astype(np.float32))
    return m


def _lightning_bolt_mask(u, v, cx, cy, sx=0.14, sy=0.28):
    """Crisp jagged 90s lightning bolt polygon mask."""
    du = (u - cx) / sx
    dv = (v - cy) / sy
    # Upper zigzag triangle: dv in [0.0, 1.0], center shifts from du=-0.35 to du=+0.25
    w_top = np.clip(0.32 * (1.0 - dv) + 0.08, 0.0, 0.45)
    c_top = -0.25 + 0.45 * dv
    m_top = (dv >= -0.05) & (dv <= 1.0) & (np.abs(du - c_top) <= w_top)
    # Lower zigzag spike: dv in [-1.0, 0.08], center shifts from du=-0.22 to du=+0.32
    w_bot = np.clip(0.34 * (1.0 + dv) + 0.06, 0.0, 0.45)
    c_bot = 0.25 + 0.45 * dv
    m_bot = (dv >= -1.0) & (dv <= 0.08) & (np.abs(du - c_bot) <= w_bot)
    return (m_top | m_bot).astype(np.float32)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.15, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.45
    orm[:, :, 2] = 0.15
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    # Signature 90s Rollergeist Neon Palette (rich punchy teal + darker charcoal cones matching rollergeist.jpg!)
    C_TEAL_HI  = np.array([0.00, 0.54, 0.56], dtype=np.float32)
    C_TEAL_LO  = np.array([0.00, 0.28, 0.34], dtype=np.float32)
    C_PINK_HI  = np.array([1.00, 0.06, 0.58], dtype=np.float32)
    C_PINK_LO  = np.array([0.70, 0.02, 0.38], dtype=np.float32)
    C_LIME_HI  = np.array([0.70, 0.98, 0.08], dtype=np.float32)
    C_LIME_LO  = np.array([0.44, 0.74, 0.04], dtype=np.float32)
    C_YEL_HI   = np.array([1.00, 0.84, 0.04], dtype=np.float32)
    C_YEL_LO   = np.array([0.82, 0.56, 0.02], dtype=np.float32)
    C_TIRE_HI  = np.array([0.24, 0.22, 0.27], dtype=np.float32)
    C_TIRE_LO  = np.array([0.10, 0.09, 0.13], dtype=np.float32)
    C_CHROME   = np.array([0.82, 0.85, 0.90], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=4)
        gr = _smooth_noise_2d(lu, lv, seed=120 + idx * 17, freq_u=6.0, freq_v=6.0)
        fine = _smooth_noise_2d(lu, lv, seed=640 + idx * 11, freq_u=18.0, freq_v=18.0)

        if rect.role == "chassis":
            # 3x2 box UV net:
            #   Row 0 (lv in [0.515, 0.985]): Col0=Front(-Y), Col1=Back(+Y), Col2=Right(+X)
            #   Row 1 (lv in [0.015, 0.485]): Col0=Left(-X),  Col1=Top(+Z),  Col2=Bottom(-Z)
            col = C_TEAL_LO[None, None, :] * (1.0 - (0.65 + 0.35 * gr)[:, :, None]) + C_TEAL_HI[None, None, :] * (0.65 + 0.35 * gr)[:, :, None]
            paint_h = 0.50 + 0.08 * fine
            rgh = np.full_like(lu, 0.38)
            met = np.full_like(lu, 0.28)
            ao  = np.clip(0.86 + 0.14 * gr, 0.78, 1.0)
            em  = np.zeros((lu.shape[0], lu.shape[1], 3), dtype=np.float32)

            def face_coords(c_idx, r_idx):
                u_min = 0.015 + c_idx * 0.325 + 0.008
                u_max = 0.015 + (c_idx + 1) * 0.325 - 0.008
                v_min = (0.515 if r_idx == 0 else 0.015) + 0.010
                v_max = (0.985 if r_idx == 0 else 0.485) - 0.010
                in_f = (lu >= u_min - 0.01) & (lu <= u_max + 0.01) & (lv >= v_min - 0.01) & (lv <= v_max + 0.01)
                fu = np.clip((lu - u_min) / max(1e-6, u_max - u_min), 0.0, 1.0)
                fv = np.clip((lv - v_min) / max(1e-6, v_max - v_min), 0.0, 1.0)
                return in_f, fu, fv

            # Subtle metallic panel edge wear around all 6 faces
            for ci in range(3):
                for ri in range(2):
                    in_f, fu, fv = face_coords(ci, ri)
                    border = in_f & ((fu < 0.04) | (fu > 0.96) | (fv < 0.04) | (fv > 0.96))
                    col[border] *= 0.84
                    ao[border] *= 0.85

            # 1) FRONT FACE (Col 0, Row 0): Hot-pink chin drips + Acid-lime lower-right drips + upper pink splat!
            in_fr, fu, fv = face_coords(0, 0)
            pink_fr = in_fr & (
                (_paint_drips_mask(fu, fv, 0.18, [(0.24, 0.032, 0.04), (0.33, 0.026, 0.07), (0.41, 0.028, 0.02)], top_y=0.24) > 0.5)
                | ((fu > 0.72) & (fv > 0.65) & (fv < 0.94))
            )
            lime_fr = in_fr & (
                _paint_drips_mask(fu, fv, 0.14, [(0.74, 0.035, 0.03), (0.83, 0.028, 0.06), (0.90, 0.025, 0.02)], top_y=0.20) > 0.5
            )
            col[pink_fr] = C_PINK_HI
            col[lime_fr] = C_LIME_HI
            paint_h[pink_fr | lime_fr] += 0.25
            rgh[pink_fr | lime_fr] = 0.18
            met[pink_fr | lime_fr] = 0.04
            em[pink_fr] = C_PINK_HI * 0.14
            em[lime_fr] = C_LIME_HI * 0.14

            # 2) RIGHT SIDE (Col 2, Row 0 — hero side in rollergeist.jpg!): BIG hot-pink & acid-lime graffiti drips!
            in_rt, fu, fv = face_coords(2, 0)
            pink_rt = in_rt & (
                _paint_drips_mask(
                    fu, fv, 0.60,
                    [(0.16, 0.038, 0.18), (0.28, 0.030, 0.36), (0.39, 0.042, 0.24), (0.52, 0.032, 0.42)],
                    top_y=0.84,
                ) > 0.5
            )
            lime_rt = in_rt & (
                (_paint_drips_mask(
                    fu, fv, 0.54,
                    [(0.48, 0.038, 0.22), (0.60, 0.032, 0.34), (0.72, 0.042, 0.16), (0.84, 0.034, 0.32)],
                    top_y=0.80,
                ) > 0.5)
                | (_paint_drips_mask(
                    fu, fv, 0.15,
                    [(0.12, 0.035, 0.03), (0.24, 0.032, 0.02), (0.35, 0.028, 0.05)],
                    top_y=0.22,
                ) > 0.5)
            )
            col[pink_rt] = C_PINK_HI
            col[lime_rt] = C_LIME_HI
            paint_h[pink_rt | lime_rt] += 0.28
            rgh[pink_rt | lime_rt] = 0.18
            met[pink_rt | lime_rt] = 0.04
            em[pink_rt] = C_PINK_HI * 0.16
            em[lime_rt] = C_LIME_HI * 0.16

            # 3) LEFT SIDE (Col 0, Row 1): Matching bold lime & hot-pink graffiti drips + lightning accent!
            in_lt, fu, fv = face_coords(0, 1)
            lime_lt = in_lt & (
                _paint_drips_mask(
                    fu, fv, 0.58,
                    [(0.20, 0.040, 0.22), (0.34, 0.032, 0.36), (0.48, 0.042, 0.18)],
                    top_y=0.82,
                ) > 0.5
            )
            pink_lt = in_lt & (
                _paint_drips_mask(
                    fu, fv, 0.54,
                    [(0.58, 0.036, 0.26), (0.70, 0.042, 0.16), (0.82, 0.034, 0.30)],
                    top_y=0.78,
                ) > 0.5
            )
            col[lime_lt] = C_LIME_HI
            col[pink_lt] = C_PINK_HI
            paint_h[lime_lt | pink_lt] += 0.28
            rgh[lime_lt | pink_lt] = 0.18
            met[lime_lt | pink_lt] = 0.04
            em[pink_lt] = C_PINK_HI * 0.16
            em[lime_lt] = C_LIME_HI * 0.16

            # 4) BACK FACE (Col 1, Row 0): Retro boombox exhaust/speaker vents + neon graffiti stripe!
            in_bk, fu, fv = face_coords(1, 0)
            vent_box = in_bk & (fu > 0.18) & (fu < 0.82) & (fv > 0.28) & (fv < 0.72)
            vent_slats = vent_box & (np.sin(fv * 44.0) > 0.15)
            col[vent_slats] = C_TIRE_LO
            paint_h[vent_slats] -= 0.30
            ao[vent_slats] *= 0.65
            # Diagonal neon pink & lime slash on back!
            slash_p = in_bk & (np.abs((fv - 0.82) - 0.22 * (fu - 0.5)) < 0.06)
            slash_l = in_bk & (np.abs((fv - 0.16) + 0.18 * (fu - 0.5)) < 0.055)
            col[slash_p] = C_PINK_HI
            col[slash_l] = C_LIME_HI
            em[slash_p] = C_PINK_HI * 0.14
            em[slash_l] = C_LIME_HI * 0.14

            # 5) BOTTOM FACE (Col 2, Row 1): Darker teal underbody
            in_bt, _, _ = face_coords(2, 1)
            col[in_bt] *= 0.68
            ao[in_bt] *= 0.72

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = rgh
            orm[y0:y1, x0:x1, 2] = met
            nrm[y0:y1, x0:x1] = _height_to_normal(paint_h, strength=2.6)
            emi[y0:y1, x0:x1] = em

        elif rect.role == "roof_cap":
            # Teal roof cap with bold electric ACID-LIME lightning bolt & hot-pink streak (matches rollergeist.jpg!)
            col = C_TEAL_LO[None, None, :] * (1.0 - (0.70 + 0.30 * gr)[:, :, None]) + C_TEAL_HI[None, None, :] * (0.70 + 0.30 * gr)[:, :, None]
            # Top face in 3x2 net is Col 1, Row 1: lu in [0.348, 0.657], lv in [0.025, 0.475]
            fu = np.clip((lu - 0.348) / 0.309, 0.0, 1.0)
            fv = np.clip((lv - 0.025) / 0.450, 0.0, 1.0)
            in_top = (lu >= 0.34) & (lu <= 0.66) & (lv >= 0.02) & (lv <= 0.48)
            bolt = in_top & (_lightning_bolt_mask(fu, fv, 0.62, 0.50, sx=0.22, sy=0.40) > 0.5)
            p_streak = in_top & (np.abs((fu - 0.35) - 0.35 * (fv - 0.5)) < 0.09)
            col[p_streak] = C_PINK_HI
            col[bolt] = C_LIME_HI
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = np.where(bolt | p_streak, 0.20, 0.36)
            orm[y0:y1, x0:x1, 2] = np.where(bolt | p_streak, 0.04, 0.28)
            h_r = 0.5 + 0.22 * (bolt | p_streak).astype(np.float32)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_r, strength=2.2)
            emi[y0:y1, x0:x1] = np.where(bolt[:, :, None], C_LIME_HI * 0.20, np.where(p_streak[:, :, None], C_PINK_HI * 0.16, 0.0))

        elif rect.role == "tire":
            # Chunky matte dark charcoal rubber tire painted with BOLD BRIGHT YELLOW LIGHTNING BOLTS!
            # Side tread band is v in [0.24, 0.76], sidewalls are polar caps!
            col = C_TIRE_LO[None, None, :] * (1.0 - gr[:, :, None]) + C_TIRE_HI[None, None, :] * gr[:, :, None]
            # Subtle rubber tread ridges across circumference
            tread = 0.5 + 0.5 * np.sin(lu * 2.0 * math.pi * 20.0)
            col = col * (0.88 + 0.16 * tread[:, :, None])

            # 3 crisp golden-yellow lightning bolts painted around the rubber tire tread!
            bolt_m = np.zeros_like(lu, dtype=np.float32)
            for k in range(3):
                uc = (k + 0.25) / 3.0
                bolt_m = np.maximum(bolt_m, _lightning_bolt_mask(lu, lv, uc, 0.50, sx=0.055, sy=0.22))
            # Also paint yellow lightning flashes on the rubber sidewalls (bottom & top polar caps!)
            for (uc, vc) in [(0.25, 0.115), (0.75, 0.885)]:
                dx = (lu - uc) / 0.19
                dy = (lv - vc) / 0.085
                rad = np.sqrt(dx * dx + dy * dy)
                ang = np.arctan2(dy, dx)
                # 2 bold yellow lightning wedges near tire rim on each sidewall!
                fl = (rad > 0.62) & (rad < 0.98) & (np.abs(np.sin(ang * 2.0 + 0.5)) > 0.82)
                bolt_m = np.maximum(bolt_m, fl.astype(np.float32))

            bm = bolt_m > 0.5
            col[bm] = C_YEL_HI
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * tread, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.where(bm, 0.34, 0.78)  # satin paint over matte rubber!
            orm[y0:y1, x0:x1, 2] = 0.03
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.18 * tread + 0.12 * bolt_m, strength=2.4)
            emi[y0:y1, x0:x1] = np.where(bm[:, :, None], C_YEL_HI * 0.12, 0.0)

        elif rect.role == "speaker_cone":
            # Deep faceted dark-charcoal speaker woofer cone with concentric acoustic paper ribs!
            # Front cone polar disk centered at (0.50, 0.62), radii (0.44, 0.34)
            dx = (lu - 0.50) / 0.44
            dy = (lv - 0.62) / 0.34
            rad = np.sqrt(dx * dx + dy * dy)
            ribs = 0.5 + 0.5 * np.sin(rad * 22.0)
            # Deeper dark charcoal woofer cone so bright golden pupils pop like rollergeist.jpg!
            val = np.clip(0.14 + 0.13 * np.sin(rad * math.pi) + 0.04 * ribs, 0.08, 0.30)
            col = np.stack([val * 0.96, val * 0.92, val * 1.08], axis=-1)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.38 * rad, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.58
            orm[y0:y1, x0:x1, 2] = 0.18
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.25 * ribs, strength=2.6)

        elif rect.role in ("pink_bezel", "pink_rim"):
            # Vivid glossy hot-magenta-pink speaker bezels & recessed trike wheel rims!
            col = C_PINK_LO[None, None, :] * (1.0 - (0.55 + 0.45 * gr)[:, :, None]) + C_PINK_HI[None, None, :] * (0.55 + 0.45 * gr)[:, :, None]
            # Crisp inner bevel shadow for recessed depth
            if rect.role == "pink_rim":
                # Recessed center cap darkening
                dx = (lu - 0.75) / 0.19
                dy = (lv - 0.885) / 0.085
                in_cap = (lv > 0.77) & (np.sqrt(dx * dx + dy * dy) < 0.68)
                col[in_cap] *= 0.55
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.22
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.10 * fine, strength=1.2)
            emi[y0:y1, x0:x1] = col * 0.14

        elif rect.role in ("yellow_paint", "yellow_glow"):
            col = C_YEL_LO[None, None, :] * (1.0 - (0.60 + 0.40 * gr)[:, :, None]) + C_YEL_HI[None, None, :] * (0.60 + 0.40 * gr)[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.16 if rect.role == "yellow_glow" else 0.30
            orm[y0:y1, x0:x1, 2] = 0.12 if rect.role == "yellow_glow" else 0.26
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * fine, strength=1.0)
            if rect.role == "yellow_glow":
                # Glowing bright golden-yellow speaker-dome eye pupils!
                emi[y0:y1, x0:x1] = C_YEL_HI * 0.62
            else:
                emi[y0:y1, x0:x1] = C_YEL_HI * 0.08

        elif rect.role == "ant_stalk":
            # Dark charcoal antenna stalk with a vivid HOT-PINK middle stripe band (matches rollergeist.jpg!)
            v_s = np.clip((lv - 0.16) / 0.68, 0.0, 1.0)
            pink_band = (v_s > 0.22) & (v_s < 0.52)
            col = C_TIRE_LO[None, None, :] * (1.0 - gr[:, :, None]) + C_TIRE_HI[None, None, :] * gr[:, :, None]
            col[pink_band] = C_PINK_HI
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = np.where(pink_band, 0.26, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.20
            emi[y0:y1, x0:x1] = np.where(pink_band[:, :, None], C_PINK_HI * 0.16, 0.0)

        elif rect.role == "ant_tip":
            # Bright golden-yellow lightning-arrow tip with vivid HOT-PINK razor tip!
            v_s = np.clip((lv - 0.16) / 0.68, 0.0, 1.0)
            is_tip = (v_s > 0.66) | (lv > 0.85)
            col = np.where(is_tip[:, :, None], C_PINK_HI[None, None, :], C_YEL_HI[None, None, :])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.15
            emi[y0:y1, x0:x1] = col * 0.24

        elif rect.role == "chrome_bolt":
            # Crisp metallic brushed steel hex bolts & wheel hub nuts!
            col = C_CHROME[None, None, :] * (0.86 + 0.14 * gr[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.88

        elif rect.role == "dark_metal":
            alb[y0:y1, x0:x1] = np.array([0.22, 0.23, 0.28], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.78
            orm[y0:y1, x0:x1, 1] = 0.36
            orm[y0:y1, x0:x1, 2] = 0.78

        elif rect.role == "dark_cav":
            alb[y0:y1, x0:x1] = np.array([0.05, 0.04, 0.07], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.50
            orm[y0:y1, x0:x1, 1] = 0.85
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "tooth":
            # Chunky warm cream-white glossy cartoon teeth!
            col = np.array([0.96, 0.94, 0.86], dtype=np.float32) * (0.94 + 0.06 * gr[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = col * 0.06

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
# Single OPAQUE PBR Material (M_Rollergeist)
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
    nrm_node.inputs["Strength"].default_value = 0.85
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

    world = bpy.data.worlds.new("Rollergeist_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.48, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.80, -2.15, 2.05), t, 160.0, 1.4, (1.00, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.40), t, 105.0, 1.7, (0.94, 0.98, 1.00))
    add_area_light("Rim_BL",  (-1.35,  2.25, 1.85), t, 130.0, 1.6, (1.00, 0.95, 0.98))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  95.0, 1.5, (0.94, 0.99, 1.00))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="rollergeist_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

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

    # Matched 3/4 (right-front elevated 3/4 matching rollergeist.jpg!)
    im_3q = render_view("matched_3q", (0.98, -1.62, 0.82), (0.0, 0.0, 0.46), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.90, 0.50), (0.0, 0.0, 0.46), lens=48.0)
    # Side / Back 3/4 Profile (showing rear boombox vents, rear spoiler fins, lightning tires & antenna!)
    im_back_3q = render_view("side_back", (-1.35, 1.38, 0.68), (0.0, 0.0, 0.46), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # LEFT: Original collectibles.glb (2,564t) | RIGHT: New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "rollergeist":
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
    orig_obj.name = "rollergeist_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.60
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.95, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        ("Gallery Reference (rollergeist.jpg)", ref_im, to_rec709_luma(ref_im)),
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
        f"Rollergeist (rollergeist, Gallery #41, Motor) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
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

    print("[1/6] Building clean low-poly Rollergeist (rollergeist) mesh...")
    obj, atlas, shells_info = build_rollergeist_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke 90s graffiti PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 rollergeist.glb...")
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
    footprint_deltas = [round(abs(a - b), 4) for a, b in zip(dims_new, ORIG_DIMS_BLENDER)]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Rollergeist",
        "gallery_source": 41,
        "collection": "Motor",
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
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": dims_new,
            "footprint_abs_delta_xyz": footprint_deltas,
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
