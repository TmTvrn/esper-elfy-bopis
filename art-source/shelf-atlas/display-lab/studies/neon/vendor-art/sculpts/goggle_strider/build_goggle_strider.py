#!/usr/bin/env python3
"""
Neon Sculpt Worker 1 — Goggle Strider ("Periscout", Gallery Source #19, Little Inventors)
"Telescoping eyes tower over red stripes and four pointed legs"

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement sculpt for `goggle_strider`:
  - Target budget: ~2,050–2,200 tris (within 2,000–3,600 target & leaner than collectibles.glb's 2,224 tris,
    upgrading from vertex-color-only geometry to full 4x1K PBR hand-crafted mechanical toy finish!)
  - 1 OPAQUE PBR material (`M_GoggleStrider`), 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive)
  - Exact GLB contract:
      - Root node name: "goggle_strider"
      - extras: {"model": "goggle_strider", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
      - 1 scene, 1 node, 1 mesh, identity transform, alphaMode == "OPAQUE"
      - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic goggle_strider.jpg & collectibles.glb identity (~0.52 x 0.56 x 1.00):
      1. Compact riveted leather/brass barrel torso draped with crimson-red & cream striped canvas saddle,
         side girth straps & brass buckles, and crimson hip mount brackets
      2. Four sturdy jointed octagonal strider legs with chunky knee blocks, double crimson stripes on lower
         shins, and dark burnished-wood/iron pointed feet grounded cleanly on Z = 0.0
      3. Rear tilted wooden flagpole with finial & crisp crimson swallowtail scout pennant flag
      4. Towering 4-stage riveted octagonal telescoping brass/parchment periscope neck
      5. Expressive riveted snout box with surprised open dark-crimson mouth & 5 tiny sharp white teeth
      6. Giant oversized red-and-brass binocular goggle housings with bulging glossy ivory optical lenses,
         crisp dark pupils, specular glints & subtle lens emissive pop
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/goggle_strider"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/goggle_strider.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "goggle_strider"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GoggleStrider"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

# Reference collectibles.glb metrics measured directly from collectibles.glb (read-only)
ORIG_TRIS = 2224
ORIG_DIMS_BLENDER = [0.522821, 0.562695, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rects (Zero Overlaps, Zero OOB, Zero-Area Free)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004, meta=None) -> list[AtlasRect]:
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
        m = dict(meta or {})
        m["index"] = i
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, m))
    return rects


# ---------------------------------------------------------------------------
# Watertight Analytical Mechanical/Organic MeshBuilder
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

    def add_frustum(self, name: str, role: str, p0, p1, r0: float, r1: float,
                    segs: int, rect: AtlasRect, bevel: float = 0.0,
                    rot_phase: float = 0.0, scale_xy=(1.0, 1.0), smooth: bool = False):
        """
        Watertight closed polygonal frustum/prism along p0 -> p1 (optional beveled ends).
        UV layout inside rect (0 overlaps, strictly positive area):
          - Side bands: u in [0.02, 0.98], v in [0.24, 0.76] (v=0.24 at p0, v=0.76 at p1)
          - Bottom cap (p0): polar disk in u in [0.04, 0.46], v in [0.02, 0.21]
          - Top cap (p1): polar disk in u in [0.54, 0.96], v in [0.02, 0.21]
          (Wait: reserve v in [0.79, 0.98] for top cap & [0.02, 0.21] for bottom cap so side is centered!)
        """
        a = Vector(p0)
        b = Vector(p1)
        axis = b - a
        L = axis.length
        assert L > 1e-6
        t_dir = axis / L
        ref = Vector((0.0, 1.0, 0.0)) if abs(t_dir.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_dir = ref.cross(t_dir).normalized()
        v_dir = t_dir.cross(u_dir).normalized()
        sx, sy = scale_xy

        # Profile stations along axis: (t_along, radius)
        if bevel > 0.0 and bevel * 2.5 < L:
            tb = bevel / L
            stations = [
                (0.0, max(1e-4, r0 - bevel * 0.65)),
                (tb, r0),
                (1.0 - tb, r1),
                (1.0, max(1e-4, r1 - bevel * 0.65)),
            ]
        else:
            stations = [(0.0, r0), (1.0, r1)]

        verts = []
        # 0 = bottom center, 1 = top center
        verts.append(a.copy())
        verts.append(b.copy())

        rings = []
        for ts, rs in stations:
            ctr = a + t_dir * (ts * L)
            row = []
            for s in range(segs):
                ang = rot_phase + 2.0 * math.pi * s / segs
                p = ctr + (u_dir * (math.cos(ang) * sx) + v_dir * (math.sin(ang) * sy)) * rs
                row.append(len(verts))
                verts.append(p)
            rings.append(row)

        tris = []
        uvs = []
        n_st = len(stations)

        # Side quads: u in [0.02, 0.98], v in [0.24, 0.76]
        for ir in range(n_st - 1):
            va = 0.24 + 0.52 * stations[ir][0]
            vb = 0.24 + 0.52 * stations[ir + 1][0]
            ra, rb = rings[ir], rings[ir + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Bottom cap (ring 0 -> center 0): polar disk in [0.04, 0.46] x [0.02, 0.21]
        for s in range(segs):
            sn = (s + 1) % segs
            a0 = 2.0 * math.pi * s / segs
            a1 = 2.0 * math.pi * (s + 1) / segs
            uc, vc = 0.25, 0.115
            u0, v0 = uc + 0.19 * math.cos(a0), vc + 0.085 * math.sin(a0)
            u1, v1 = uc + 0.19 * math.cos(a1), vc + 0.085 * math.sin(a1)
            tris.append((0, rings[0][sn], rings[0][s]))
            uvs.append(((uc, vc), (u1, v1), (u0, v0)))

        # Top cap (ring -1 -> center 1): polar disk in [0.54, 0.96] x [0.79, 0.98]
        last_r = rings[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            a0 = 2.0 * math.pi * s / segs
            a1 = 2.0 * math.pi * (s + 1) / segs
            uc, vc = 0.75, 0.885
            u0, v0 = uc + 0.19 * math.cos(a0), vc + 0.085 * math.sin(a0)
            u1, v1 = uc + 0.19 * math.cos(a1), vc + 0.085 * math.sin(a1)
            tris.append((1, last_r[s], last_r[sn]))
            uvs.append(((uc, vc), (u0, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), top_taper=(1.0, 1.0), front_taper=(1.0, 1.0)):
        """Flat-shaded tapered 6-face mechanical box with crisp 3x2 non-overlapping box UV net."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        tx, ty = top_taper
        fx, fz = front_taper

        # 8 corners (local: -Y is front, +Z is top)
        raw = [
            (-hx, -hy, -hz),  # 0 bot-front-left
            (+hx, -hy, -hz),  # 1 bot-front-right
            (+hx, +hy, -hz),  # 2 bot-back-right
            (-hx, +hy, -hz),  # 3 bot-back-left
            (-hx, -hy, +hz),  # 4 top-front-left
            (+hx, -hy, +hz),  # 5 top-front-right
            (+hx, +hy, +hz),  # 6 top-back-right
            (-hx, +hy, +hz),  # 7 top-back-left
        ]
        verts = []
        for x, y, z in raw:
            if z > 0:
                x *= tx
                y *= ty
            if y < 0:
                x *= fx
                z *= fz
            verts.append(c + (R @ Vector((x, y, z))))

        # 6 outward quads
        quads = [
            (4, 0, 1, 5),  # 0: front (-Y)
            (6, 2, 3, 7),  # 1: back (+Y)
            (5, 1, 2, 6),  # 2: right (+X)
            (7, 3, 0, 4),  # 3: left (-X)
            (7, 4, 5, 6),  # 4: top (+Z)
            (0, 3, 2, 1),  # 5: bottom (-Z)
        ]
        tris = []
        uvs = []
        for fi, (a, b, cc, d) in enumerate(quads):
            col = fi % 3
            row = fi // 3
            u0 = 0.02 + col * 0.32 + 0.015
            u1 = 0.02 + (col + 1) * 0.32 - 0.015
            v0 = 0.02 + row * 0.48 + 0.025
            v1 = 0.02 + (row + 1) * 0.48 - 0.025
            tris.append((a, b, cc))
            uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d))
            uvs.append(((u0, v1), (u1, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   pole_axis: str = "Z"):
        """
        Smooth watertight UV sphere.
        If pole_axis == "Y", front pole is -Y (ideal for optical eye lenses!) with clean polar front UV disk!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            return c + (R @ q)

        if pole_axis == "Y":
            assert rings % 2 == 0 and rings >= 6
            verts = [xform(Vector((0.0, -1.0, 0.0))), xform(Vector((0.0, +1.0, 0.0)))]
            ring_ids = []
            for r in range(1, rings):
                phi = math.pi * r / rings
                sp, cp = math.sin(phi), math.cos(phi)
                row = []
                for s in range(segs):
                    th = 2.0 * math.pi * s / segs
                    row.append(len(verts))
                    verts.append(xform(Vector((sp * math.cos(th), -cp, sp * math.sin(th)))))
                ring_ids.append(row)

            eq = rings // 2
            tris, uvs = [], []

            def front_uv(th, tn):
                return (0.50 + 0.44 * tn * math.cos(th), 0.60 + 0.36 * tn * math.sin(th))

            t1 = 1.0 / eq
            for s in range(segs):
                sn = (s + 1) % segs
                th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
                tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
                uvs.append(((0.50, 0.60), front_uv(th1, t1), front_uv(th0, t1)))

            for r in range(eq - 1):
                ta, tb = (r + 1) / eq, (r + 2) / eq
                ra, rb = ring_ids[r], ring_ids[r + 1]
                for s in range(segs):
                    sn = (s + 1) % segs
                    th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
                    tris.append((ra[s], ra[sn], rb[sn]))
                    uvs.append((front_uv(th0, ta), front_uv(th1, ta), front_uv(th1, tb)))
                    tris.append((ra[s], rb[sn], rb[s]))
                    uvs.append((front_uv(th0, ta), front_uv(th1, tb), front_uv(th0, tb)))

            back_bands = rings - eq
            for br in range(back_bands - 1):
                r = (eq - 1) + br
                va = 0.20 - 0.18 * (br / back_bands)
                vb = 0.20 - 0.18 * ((br + 1) / back_bands)
                ra, rb = ring_ids[r], ring_ids[r + 1]
                for s in range(segs):
                    sn = (s + 1) % segs
                    u0, u1 = 0.03 + 0.94 * (s / segs), 0.03 + 0.94 * ((s + 1) / segs)
                    tris.append((ra[s], ra[sn], rb[sn]))
                    uvs.append(((u0, va), (u1, va), (u1, vb)))
                    tris.append((ra[s], rb[sn], rb[s]))
                    uvs.append(((u0, va), (u1, vb), (u0, vb)))

            v_last = 0.20 - 0.18 * ((back_bands - 1) / back_bands)
            last_row = ring_ids[-1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.03 + 0.94 * (s / segs), 0.03 + 0.94 * ((s + 1) / segs)
                tris.append((last_row[s], last_row[sn], 1))
                uvs.append(((u0, v_last), (u1, v_last), (0.5 * (u0 + u1), 0.02)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)
            return

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs), 0.02 + 0.96 * ((s + 0.5) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_swallowtail_flag(self, name: str, role: str, root_top: Vector, root_bot: Vector,
                             fly_dir: Vector, length: float, notch_depth: float,
                             thickness: float, rect: AtlasRect):
        """
        Watertight thick crimson swallowtail scout pennant flag (flat-shaded, zero opposing normals,
        non-overlapping front, back & 5 rim UV regions!).
        """
        fdir = fly_dir.normalized()
        up_axis = (root_top - root_bot)
        height = up_axis.length
        u_dir = up_axis / height
        side = u_dir.cross(fdir).normalized()
        fdir = side.cross(u_dir).normalized()

        # 5 perimeter points in (fly, height) coordinates -> swallowtail V-notch on trailing edge!
        # 0: root_bot, 1: root_top, 2: fly_top, 3: notch_mid, 4: fly_bot
        mid_root = 0.5 * (root_top + root_bot)
        pts_2d = [
            (0.0, -0.50 * height),                      # 0 root_bot
            (0.0, +0.50 * height),                      # 1 root_top
            (length, +0.34 * height),                   # 2 fly_top
            (length - notch_depth, 0.0),                # 3 notch_mid
            (length, -0.44 * height),                   # 4 fly_bot
        ]
        # Internal center vertex so the non-convex V-notch triangulates cleanly without self-overlap!
        c_pt = (0.35 * length, -0.02 * height)

        ht = thickness * 0.5
        verts = []
        # Left (+side) 0..5, Right (-side) 6..11 (index 5 & 11 are interior center)
        for sign in (+1.0, -1.0):
            for (fx, fz) in pts_2d + [c_pt]:
                # Gentle natural flag wave along fly direction
                wave = 0.005 * math.sin((fx / max(1e-5, length)) * math.pi)
                verts.append(mid_root + fdir * fx + u_dir * fz + side * (sign * ht + wave))

        tris, uvs = [], []

        def map_face_uv(fx, fz, u_min, u_max, v_min, v_max):
            tu = fx / max(1e-5, length)
            tv = (fz / max(1e-5, height)) + 0.5
            return (u_min + tu * (u_max - u_min), v_min + tv * (v_max - v_min))

        # Left side face (+side) -> u in [0.03, 0.46], v in [0.24, 0.96]
        all_2d = pts_2d + [c_pt]
        for k in range(5):
            kn = (k + 1) % 5
            tris.append((5, k, kn))
            uvs.append((
                map_face_uv(*all_2d[5], 0.03, 0.46, 0.24, 0.96),
                map_face_uv(*all_2d[k], 0.03, 0.46, 0.24, 0.96),
                map_face_uv(*all_2d[kn], 0.03, 0.46, 0.24, 0.96),
            ))

        # Right side face (-side) -> u in [0.54, 0.97], v in [0.24, 0.96]
        for k in range(5):
            kn = (k + 1) % 5
            tris.append((11, 6 + kn, 6 + k))
            uvs.append((
                map_face_uv(*all_2d[5], 0.54, 0.97, 0.24, 0.96),
                map_face_uv(*all_2d[kn], 0.54, 0.97, 0.24, 0.96),
                map_face_uv(*all_2d[k], 0.54, 0.97, 0.24, 0.96),
            ))

        # 5 perimeter edge strips -> u in [0.03, 0.97], v in [0.03, 0.18]
        for k in range(5):
            kn = (k + 1) % 5
            u0 = 0.03 + 0.94 * (k / 5.0)
            u1 = 0.03 + 0.94 * ((k + 1) / 5.0)
            l0, l1 = k, kn
            r0, r1 = 6 + k, 6 + kn
            tris.append((l0, r0, r1))
            uvs.append(((u0, 0.18), (u0, 0.03), (u1, 0.03)))
            tris.append((l0, r1, l1))
            uvs.append(((u0, 0.18), (u1, 0.03), (u1, 0.18)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Goggle Strider ("Periscout") Full Geometry & UV Atlas
# ---------------------------------------------------------------------------
def build_goggle_strider_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # UV ATLAS LAYOUT (Strictly Non-Overlapping Dedicated Rects!)
    #   Row Top    (v in [0.68, 0.99]): Left Eye Lens, Right Eye Lens, Goggle Barrels & Bridge
    #   Row Mid-Hi (v in [0.40, 0.66]): Striped Saddle Cover, Torso Barrel, Flag & Pole, Neck Shafts & Collars
    #   Row Mid-Lo (v in [0.18, 0.38]): 4 Lower Striped Legs, 4 Upper Femurs, 4 Pointed Feet
    #   Row Bottom (v in [0.01, 0.16]): Head Snout, Mouth, Teeth, Hip Brackets, Knee Blocks, Buckles/Straps
    # -----------------------------------------------------------------------
    r_eye_l      = reg(AtlasRect("eye_left",       "eye",          0.010, 0.690, 0.310, 0.990, {"side": "L"}))
    r_eye_r      = reg(AtlasRect("eye_right",      "eye",          0.325, 0.690, 0.625, 0.990, {"side": "R"}))
    r_gog_l      = reg(AtlasRect("goggle_left",    "goggle_drum",  0.640, 0.845, 0.815, 0.990))
    r_gog_r      = reg(AtlasRect("goggle_right",   "goggle_drum",  0.825, 0.845, 0.990, 0.990))
    r_gog_rim_l  = reg(AtlasRect("goggle_rim_l",   "goggle_rim",   0.640, 0.690, 0.770, 0.835))
    r_gog_rim_r  = reg(AtlasRect("goggle_rim_r",   "goggle_rim",   0.780, 0.690, 0.910, 0.835))
    r_gog_bridge = reg(AtlasRect("goggle_bridge",  "brass_dark",   0.920, 0.690, 0.990, 0.835))

    r_saddle     = reg(AtlasRect("saddle_cover",   "saddle",       0.010, 0.405, 0.330, 0.670))
    r_torso      = reg(AtlasRect("torso_barrel",   "leather",      0.345, 0.405, 0.560, 0.670))
    r_flag       = reg(AtlasRect("flag_pennant",   "crimson",      0.575, 0.545, 0.735, 0.670))
    r_flagpole   = reg(AtlasRect("flagpole",       "wood_tan",     0.575, 0.405, 0.650, 0.535))
    r_flagmount  = reg(AtlasRect("flag_mount",     "brass_dark",   0.660, 0.470, 0.735, 0.535))
    r_flagfinial = reg(AtlasRect("flag_finial",    "wood_tan",     0.660, 0.405, 0.735, 0.462))

    # 8 telescoping neck parts (4 shafts + 4 riveted octagonal flange rings)
    neck_shaft_rects = build_grid_rects("neck_shaft", "neck_shaft", 4, cols=2, rows=2,
                                        u0=0.745, v0=0.540, u1=0.990, v1=0.670, pad=0.003)
    neck_ring_rects  = build_grid_rects("neck_ring",  "brass_ring", 5, cols=3, rows=2,
                                        u0=0.745, v0=0.405, u1=0.990, v1=0.532, pad=0.003)
    atlas.extend(neck_shaft_rects)
    atlas.extend(neck_ring_rects)

    # 4 legs: 4 lower striped shins, 4 upper femurs, 4 pointed feet
    shin_rects  = build_grid_rects("leg_shin",  "leg_striped", 4, cols=4, rows=1,
                                   u0=0.010, v0=0.190, u1=0.490, v1=0.390, pad=0.004)
    femur_rects = build_grid_rects("leg_femur", "wood_tan",    4, cols=4, rows=1,
                                   u0=0.500, v0=0.295, u1=0.990, v1=0.390, pad=0.004)
    foot_rects  = build_grid_rects("leg_foot",  "foot_tip",    4, cols=4, rows=1,
                                   u0=0.500, v0=0.190, u1=0.990, v1=0.285, pad=0.004)
    atlas.extend(shin_rects)
    atlas.extend(femur_rects)
    atlas.extend(foot_rects)

    # Bottom row: Head box, jaw, mouth cavity, 5 teeth, 4 hip mounts, 4 knee blocks, 2 straps, 2 buckles
    r_head       = reg(AtlasRect("head_box",    "head_metal", 0.010, 0.015, 0.145, 0.175))
    r_jaw        = reg(AtlasRect("head_jaw",    "head_metal", 0.155, 0.095, 0.245, 0.175))
    r_mouth      = reg(AtlasRect("mouth_cav",   "mouth_dark", 0.155, 0.015, 0.245, 0.088))
    tooth_rects  = build_grid_rects("tooth",    "tooth",      5, cols=5, rows=1,
                                    u0=0.255, v0=0.095, u1=0.445, v1=0.175, pad=0.003)
    strap_rects  = build_grid_rects("strap",    "leather",    2, cols=2, rows=1,
                                    u0=0.255, v0=0.015, u1=0.350, v1=0.088, pad=0.003)
    buckle_rects = build_grid_rects("buckle",   "brass_gold", 2, cols=2, rows=1,
                                    u0=0.358, v0=0.015, u1=0.445, v1=0.088, pad=0.003)
    hip_rects    = build_grid_rects("hip",      "crimson",    4, cols=4, rows=1,
                                    u0=0.455, v0=0.095, u1=0.720, v1=0.175, pad=0.003)
    knee_rects   = build_grid_rects("knee",     "brass_ring", 4, cols=4, rows=1,
                                    u0=0.455, v0=0.015, u1=0.720, v1=0.088, pad=0.003)
    r_gog_back_l = reg(AtlasRect("gog_back_l",  "brass_dark", 0.730, 0.015, 0.855, 0.175))
    r_gog_back_r = reg(AtlasRect("gog_back_r",  "brass_dark", 0.865, 0.015, 0.990, 0.175))
    atlas.extend(tooth_rects)
    atlas.extend(strap_rects)
    atlas.extend(buckle_rects)
    atlas.extend(hip_rects)
    atlas.extend(knee_rects)

    # -----------------------------------------------------------------------
    # 1. COMPACT BARREL TORSO + STRIPED CANVAS SADDLE + GIRTH STRAPS & BUCKLES
    #    Matches collectibles.glb stance: W ~ 0.52, D ~ 0.56, H = 1.00, facing -Y!
    # -----------------------------------------------------------------------
    # Horizontal octagonal leather-and-brass drum barrel running along Y (front -0.095 to back +0.135)
    mb.add_frustum(
        "torso_barrel", "leather",
        p0=(0.0, -0.098, 0.395), p1=(0.0, +0.138, 0.400),
        r0=0.094, r1=0.086, segs=10, rect=r_torso,
        bevel=0.016, rot_phase=math.pi / 10.0, scale_xy=(1.04, 0.96), smooth=False,
    )
    # Red-and-cream striped circus/scout saddle cover draped over upper barrel!
    mb.add_frustum(
        "saddle_cover", "saddle",
        p0=(0.0, -0.072, 0.412), p1=(0.0, +0.118, 0.418),
        r0=0.104, r1=0.096, segs=10, rect=r_saddle,
        bevel=0.014, rot_phase=math.pi / 10.0, scale_xy=(1.06, 0.92), smooth=False,
    )

    # Left & Right leather girth straps + chunky square brass belt buckles on torso sides!
    for idx_s, sx in enumerate((-1.0, +1.0)):
        mb.add_box(
            f"strap_{idx_s}", "leather",
            center=(sx * 0.102, +0.032, 0.372),
            size_xyz=(0.022, 0.092, 0.044),
            rect=strap_rects[idx_s],
            rot_euler=(0.0, math.radians(sx * -12.0), 0.0),
        )
        mb.add_box(
            f"buckle_{idx_s}", "brass_gold",
            center=(sx * 0.112, +0.032, 0.372),
            size_xyz=(0.018, 0.042, 0.046),
            rect=buckle_rects[idx_s],
            rot_euler=(0.0, math.radians(sx * -12.0), 0.0),
        )

    # -----------------------------------------------------------------------
    # 2. FOUR STURDY JOINTED STRIDER LEGS (DOUBLE RED STRIPES + POINTED FEET AT Z=0.0!)
    #    Matches collectibles.glb exact 4-point spider-scout footprint (~0.52 x 0.56)!
    # -----------------------------------------------------------------------
    leg_specs = [
        # (name, hip_pos, knee_pos, ankle_pos, foot_tip_pos, hip_rot_z)
        ("fl", (-0.082, -0.045, 0.372), (-0.172, -0.155, 0.352), (-0.232, -0.242, 0.076), (-0.248, -0.268, 0.000)),
        ("fr", (+0.082, -0.045, 0.372), (+0.172, -0.155, 0.352), (+0.232, -0.242, 0.076), (+0.248, -0.268, 0.000)),
        ("bl", (-0.080, +0.075, 0.368), (-0.180, +0.168, 0.342), (-0.234, +0.238, 0.074), (-0.250, +0.262, 0.000)),
        ("br", (+0.080, +0.075, 0.368), (+0.180, +0.168, 0.342), (+0.234, +0.238, 0.074), (+0.250, +0.262, 0.000)),
    ]

    for li, (tag, hip_p, knee_p, ankle_p, foot_p) in enumerate(leg_specs):
        p_hip = Vector(hip_p)
        p_knee = Vector(knee_p)
        p_ank = Vector(ankle_p)
        p_foot = Vector(foot_p)

        # Crimson riveted hip mount socket bridging barrel -> upper femur!
        dir_hk = (p_knee - p_hip).normalized()
        mb.add_frustum(
            f"hip_{tag}", "crimson",
            p0=p_hip - dir_hk * 0.032, p1=p_hip + dir_hk * 0.044,
            r0=0.038, r1=0.029, segs=6, rect=hip_rects[li], bevel=0.004,
            rot_phase=math.pi / 6.0,
        )
        # Upper octagonal wood/parchment femur extending hip -> knee
        mb.add_frustum(
            f"femur_{tag}", "wood_tan",
            p0=p_hip + dir_hk * 0.015, p1=p_knee + dir_hk * 0.008,
            r0=0.025, r1=0.024, segs=6, rect=femur_rects[li], bevel=0.004,
            rot_phase=math.pi / 6.0,
        )
        # Chunky octagonal riveted knee joint block!
        yaw = math.atan2(dir_hk.y, dir_hk.x)
        mb.add_box(
            f"knee_{tag}", "brass_ring",
            center=p_knee,
            size_xyz=(0.052, 0.052, 0.054),
            rect=knee_rects[li],
            rot_euler=(0.0, 0.0, yaw),
            top_taper=(0.90, 0.90),
        )
        # Lower tapered octagonal shin with DOUBLE CRIMSON RED STRIPES (knee -> ankle)!
        dir_ka = (p_ank - p_knee).normalized()
        mb.add_frustum(
            f"shin_{tag}", "leg_striped",
            p0=p_knee - dir_ka * 0.010, p1=p_ank + dir_ka * 0.010,
            r0=0.027, r1=0.0185, segs=8, rect=shin_rects[li], bevel=0.004,
            rot_phase=math.pi / 8.0,
        )
        # Dark chestnut/iron pointed peg foot resting cleanly on Z = 0.0!
        # Tiny 0.0032 radius bottom pad guarantees zero degenerate triangles while reading razor-pointed!
        mb.add_frustum(
            f"foot_{tag}", "foot_tip",
            p0=p_ank - dir_ka * 0.008, p1=p_foot,
            r0=0.0195, r1=0.0034, segs=8, rect=foot_rects[li], bevel=0.0,
            rot_phase=math.pi / 8.0,
        )

    # -----------------------------------------------------------------------
    # 3. REAR TILTED WOODEN FLAGPOLE + CRIMSON SWALLOWTAIL SCOUT PENNANT FLAG
    # -----------------------------------------------------------------------
    mb.add_box(
        "flag_mount", "brass_dark",
        center=(0.0, +0.095, 0.492),
        size_xyz=(0.044, 0.046, 0.042),
        rect=r_flagmount,
        rot_euler=(math.radians(-16.0), 0.0, 0.0),
    )
    pole_bot = Vector((0.0, +0.092, 0.482))
    pole_top = Vector((0.0, +0.136, 0.625))
    mb.add_frustum(
        "flagpole", "wood_tan",
        p0=pole_bot, p1=pole_top,
        r0=0.0105, r1=0.0085, segs=6, rect=r_flagpole, bevel=0.002,
    )
    mb.add_sphere(
        "flag_finial", "wood_tan",
        center=pole_top + Vector((0.0, 0.002, 0.006)),
        radius=0.0135, segs=8, rings=6, rect=r_flagfinial,
    )
    # Crisp crimson swallowtail pennant flying cleanly backward (+Y)
    mb.add_swallowtail_flag(
        "flag_pennant", "crimson",
        root_top=pole_bot.lerp(pole_top, 0.90),
        root_bot=pole_bot.lerp(pole_top, 0.36),
        fly_dir=Vector((0.0, +1.0, -0.18)),
        length=0.088, notch_depth=0.028, thickness=0.008,
        rect=r_flag,
    )

    # -----------------------------------------------------------------------
    # 4. TOWERING 4-STAGE TELESCOPING OCTAGONAL PERISCOPE NECK (Z = 0.44 -> 0.83)
    #    Rises proudly from front-top of barrel with crisp riveted collar flanges!
    # -----------------------------------------------------------------------
    # Slight alert forward lean matching goggle_strider.jpg & collectibles.glb!
    neck_pts = [
        Vector((0.0, -0.086, 0.442)),  # 0: base collar bottom (deeply embedded in front barrel!)
        Vector((0.0, -0.090, 0.515)),  # 1: stage 1 top
        Vector((0.0, -0.095, 0.618)),  # 2: stage 2 top
        Vector((0.0, -0.100, 0.720)),  # 3: stage 3 top
        Vector((0.0, -0.105, 0.815)),  # 4: stage 4 top (under chin/head!)
    ]
    shaft_rads = [
        (0.068, 0.056),
        (0.050, 0.043),
        (0.041, 0.035),
        (0.033, 0.028),
    ]
    for si in range(4):
        p0 = neck_pts[si] - Vector((0.0, 0.0, 0.012))
        p1 = neck_pts[si + 1] + Vector((0.0, 0.0, 0.012))
        r0, r1 = shaft_rads[si]
        mb.add_frustum(
            f"neck_shaft_{si}", "neck_shaft",
            p0=p0, p1=p1, r0=r0, r1=r1, segs=8,
            rect=neck_shaft_rects[si], bevel=0.004, rot_phase=math.pi / 8.0,
        )

    # 5 riveted octagonal brass/parchment collar flanges along the telescoping neck!
    collar_specs = [
        (0.456, 0.492, 0.082, 0.074),  # wide base mounting collar on chest!
        (0.510, 0.544, 0.066, 0.062),  # collar 1
        (0.612, 0.644, 0.055, 0.051),  # collar 2
        (0.712, 0.742, 0.046, 0.043),  # collar 3
        (0.796, 0.822, 0.039, 0.037),  # top chin collar under head box!
    ]
    for ci, (zb, zt, rb, rt) in enumerate(collar_specs):
        frac = (0.5 * (zb + zt) - 0.442) / (0.815 - 0.442)
        yc = -0.086 + frac * (-0.105 - (-0.086))
        mb.add_frustum(
            f"neck_collar_{ci}", "brass_ring",
            p0=(0.0, yc, zb), p1=(0.0, yc - 0.002, zt),
            r0=rb, r1=rt, segs=8, rect=neck_ring_rects[ci],
            bevel=0.005, rot_phase=math.pi / 8.0,
        )

    # -----------------------------------------------------------------------
    # 5. EXPRESSIVE RIVETED HEAD SNOUT + OPEN SURPRISED TOOTHY MOUTH!
    # -----------------------------------------------------------------------
    # Main little snout head box perched atop neck
    mb.add_box(
        "head_box", "head_metal",
        center=(0.0, -0.118, 0.858),
        size_xyz=(0.082, 0.086, 0.076),
        rect=r_head,
        rot_euler=(math.radians(6.0), 0.0, 0.0),
        top_taper=(0.94, 0.92),
        front_taper=(0.88, 0.92),
    )
    # Jutting lower chin lip under open mouth (iconic surprised gasp in goggle_strider.jpg!)
    mb.add_box(
        "head_jaw", "head_metal",
        center=(0.0, -0.150, 0.826),
        size_xyz=(0.076, 0.046, 0.018),
        rect=r_jaw,
        rot_euler=(math.radians(10.0), 0.0, 0.0),
        front_taper=(0.92, 0.88),
    )
    # Recessed dark-crimson open mouth interior block
    mb.add_box(
        "mouth_cav", "mouth_dark",
        center=(0.0, -0.150, 0.848),
        size_xyz=(0.062, 0.038, 0.044),
        rect=r_mouth,
        rot_euler=(math.radians(6.0), 0.0, 0.0),
        top_taper=(0.70, 0.90),
    )
    # 5 cute sharp little white teeth peeking out inside the surprised mouth!
    tooth_specs = [
        ((-0.015, -0.163, 0.871), (-0.014, -0.167, 0.852), 0.0068),  # upper left fang
        ((+0.015, -0.163, 0.871), (+0.014, -0.167, 0.852), 0.0068),  # upper right fang
        ((-0.019, -0.164, 0.829), (-0.019, -0.168, 0.845), 0.0060),  # lower left tooth
        (( 0.000, -0.166, 0.829), ( 0.000, -0.170, 0.846), 0.0064),  # lower center tooth
        ((+0.019, -0.164, 0.829), (+0.019, -0.168, 0.845), 0.0060),  # lower right tooth
    ]
    for ti, (tb, tt, tr) in enumerate(tooth_specs):
        mb.add_frustum(
            f"tooth_{ti}", "tooth",
            p0=tb, p1=tt, r0=tr, r1=0.0014, segs=4, rect=tooth_rects[ti],
        )

    # -----------------------------------------------------------------------
    # 6. GIANT OVERSIZED BINOCULAR GOGGLE EYES (THE SHOWSTOPPER!)
    # -----------------------------------------------------------------------
    mb.add_box(
        "goggle_bridge", "brass_dark",
        center=(0.0, -0.114, 0.920),
        size_xyz=(0.120, 0.058, 0.058),
        rect=r_gog_bridge,
        rot_euler=(math.radians(4.0), 0.0, 0.0),
    )

    goggle_specs = [
        ("left",  -1.0, Vector((-0.076, -0.122, 0.942)), 0.074, math.radians(-11.0), r_gog_l, r_gog_rim_l, r_gog_back_l, r_eye_l),
        ("right", +1.0, Vector((+0.076, -0.122, 0.936)), 0.072, math.radians(+11.0), r_gog_r, r_gog_rim_r, r_gog_back_r, r_eye_r),
    ]
    for side_nm, sx, g_ctr, g_rad, yaw_out, rg_drum, rg_rim, rg_back, rg_eye in goggle_specs:
        g_dir = Vector((math.sin(yaw_out), -math.cos(yaw_out), 0.06)).normalized()
        # 1) Main thick crimson-enameled 10-sided goggle drum
        mb.add_frustum(
            f"goggle_drum_{side_nm}", "goggle_drum",
            p0=g_ctr - g_dir * 0.038, p1=g_ctr + g_dir * 0.034,
            r0=g_rad * 0.96, r1=g_rad * 1.00, segs=10, rect=rg_drum,
            bevel=0.007, rot_phase=math.pi / 10.0,
        )
        # 2) Front riveted crimson-and-brass goggle bezel ring (bold crimson face + brass rim!)
        mb.add_frustum(
            f"goggle_rim_{side_nm}", "goggle_rim",
            p0=g_ctr + g_dir * 0.018, p1=g_ctr + g_dir * 0.040,
            r0=g_rad * 1.05, r1=g_rad * 0.99, segs=10, rect=rg_rim,
            bevel=0.006, rot_phase=math.pi / 10.0,
        )
        # 3) Rear brass housing cap
        mb.add_frustum(
            f"goggle_back_{side_nm}", "brass_dark",
            p0=g_ctr - g_dir * 0.050, p1=g_ctr - g_dir * 0.022,
            r0=g_rad * 0.78, r1=g_rad * 0.92, segs=10, rect=rg_back,
            bevel=0.005, rot_phase=math.pi / 10.0,
        )
        # 4) Huge bulging glossy ivory optical eye lens
        eye_quat = Vector((0.0, -1.0, 0.0)).rotation_difference(g_dir)
        mb.add_sphere(
            f"eye_lens_{side_nm}", "eye",
            center=g_ctr + g_dir * 0.018,
            radius=g_rad * 0.81,
            segs=12, rings=6, rect=rg_eye,
            scale_xyz=(1.0, 0.74, 1.0),
            rot_euler=eye_quat.to_euler(),
            pole_axis="Y",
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
# Procedural Hand-Crafted 4 x 1024x1024 PBR Painter (Weathered Brass, Crimson Stripes, Glossy Lenses)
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


def _rivets_band(lu, lv, n_rivets=8, v_center=0.50, r_u=0.018, r_v=0.055):
    riv = np.zeros_like(lu, dtype=np.float32)
    for k in range(n_rivets):
        uc = (k + 0.5) / n_rivets
        du = np.abs(lu - uc)
        du = np.minimum(du, 1.0 - du)
        d2 = (du / r_u) ** 2 + ((lv - v_center) / r_v) ** 2
        riv = np.maximum(riv, np.clip(1.0 - d2, 0.0, 1.0))
    return riv


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.65, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.55
    orm[:, :, 2] = 0.10
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=4)
        gr = _smooth_noise_2d(lu, lv, seed=200 + idx * 19, freq_u=6.0, freq_v=6.0)
        fine = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=16.0, freq_v=16.0)

        if rect.role == "eye":
            # Bulging glossy warm-ivory optical glass eye lens (exact goggle_strider.jpg look!)
            # Front polar disk centered at lu=0.50, lv=0.60, radii (0.44, 0.36)
            ex = (lu - 0.50) / 0.44
            ez = (lv - 0.60) / 0.36
            rad = np.sqrt(ex * ex + ez * ez)

            c_ivory_hi = np.array([0.99, 0.97, 0.82], dtype=np.float32)  # bright butter-cream lens
            c_ivory_md = np.array([0.86, 0.82, 0.56], dtype=np.float32)  # warm antique lens rim
            c_bezel_sh = np.array([0.42, 0.34, 0.18], dtype=np.float32)  # deep olive-amber socket rim shadow
            c_pupil    = np.array([0.04, 0.03, 0.03], dtype=np.float32)  # crisp jet-black vertical oval pupil

            # Smooth radial warm curvature + deep recessed rim AO ring
            rim_t = np.clip((rad - 0.45) / 0.55, 0.0, 1.0) ** 1.35
            edge_sh = np.clip((rad - 0.78) / 0.22, 0.0, 1.0) ** 1.40
            col = c_ivory_hi[None, None, :] * (1.0 - rim_t[:, :, None]) + c_ivory_md[None, None, :] * rim_t[:, :, None]
            col = col * (1.0 - edge_sh[:, :, None] * 0.72) + c_bezel_sh[None, None, :] * (edge_sh[:, :, None] * 0.72)

            # Subtle glassy warm-amber optical ring concentric sheen
            lens_ring = np.exp(-((rad - 0.66) / 0.08) ** 2) * 0.08
            col = np.clip(col + lens_ring[:, :, None], 0.0, 1.0)

            # Expressive slightly inward-focused crisp vertical-oval pupil (iconic Periscout bug-eyes!)
            px_off = +0.06 if rect.meta.get("side") == "L" else -0.06
            p_rad = np.sqrt(((ex - px_off) / 0.17) ** 2 + ((ez - 0.02) / 0.27) ** 2)
            pupil_m = np.clip((1.0 - p_rad) / 0.12, 0.0, 1.0)
            col = col * (1.0 - pupil_m[:, :, None]) + c_pupil[None, None, :] * pupil_m[:, :, None]

            # Crisp bright optical glass specular catchlights (upper-left hero glint + tiny lower-right reflection!)
            g1 = np.exp(-(((ex - px_off + 0.16) / 0.12) ** 2 + ((ez - 0.24) / 0.11) ** 2))
            g2 = np.exp(-(((ex - px_off - 0.14) / 0.07) ** 2 + ((ez + 0.22) / 0.07) ** 2))
            g_pup = np.exp(-(((ex - px_off + 0.05) / 0.055) ** 2 + ((ez - 0.10) / 0.065) ** 2))
            glint = np.clip((g1 * 0.95 + g2 * 0.55 + g_pup * 1.10 - 0.30) / 0.35, 0.0, 1.0)
            col = col * (1.0 - glint[:, :, None] * 0.92) + np.array([1.0, 1.0, 0.98], dtype=np.float32) * (glint[:, :, None] * 0.92)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(1.0 - edge_sh * 0.38, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.07   # ultra-glossy optical lens!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Subtle optical luminance + crisp glint pop (suppressed over black pupil!)
            emi_f = (0.14 * (1.0 - edge_sh) * (1.0 - pupil_m * 0.95) + 0.55 * glint)
            emi[y0:y1, x0:x1] = np.clip(col * emi_f[:, :, None], 0.0, 0.72)

        elif rect.role == "goggle_drum":
            # Crimson enameled metal binocular drum bordered with dark brass seams & rivets!
            # Side band is v in [0.24, 0.76]
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            seam = np.exp(-((v_side - 0.08) / 0.05) ** 2) + np.exp(-((v_side - 0.92) / 0.05) ** 2)
            riv = _rivets_band(lu, lv, n_rivets=10, v_center=0.50, r_u=0.016, r_v=0.045)

            c_red_hi = np.array([0.74, 0.14, 0.12], dtype=np.float32)
            c_red_lo = np.array([0.44, 0.07, 0.07], dtype=np.float32)
            c_brass  = np.array([0.76, 0.58, 0.34], dtype=np.float32)
            col = c_red_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_red_hi[None, None, :] * gr[:, :, None]
            col = col * (1.0 - np.clip(seam, 0.0, 1.0)[:, :, None] * 0.45)
            col = col * (1.0 - riv[:, :, None] * 0.85) + c_brass[None, None, :] * (riv[:, :, None] * 0.85)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * gr - 0.18 * np.clip(seam, 0.0, 1.0), 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.36 + 0.14 * (1.0 - fine) - 0.14 * riv, 0.20, 0.54)
            orm[y0:y1, x0:x1, 2] = np.clip(0.42 + 0.40 * riv, 0.35, 0.85)
            h = np.clip(0.50 + 0.15 * gr - 0.25 * np.clip(seam, 0.0, 1.0) + 0.40 * riv, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.6)

        elif rect.role == "goggle_rim":
            # Iconic goggle_strider.jpg crimson-red inner goggle bezel framed by thin riveted antique-brass rim!
            # Front cap (p1) is polar disk centered at (0.75, 0.885), radii (0.19, 0.085)
            dx_f = (lu - 0.75) / 0.19
            dy_f = (lv - 0.885) / 0.085
            rf = np.sqrt(dx_f * dx_f + dy_f * dy_f)
            is_front_cap = (lv > 0.77).astype(np.float32)

            c_red_hi   = np.array([0.76, 0.12, 0.10], dtype=np.float32)
            c_red_lo   = np.array([0.46, 0.06, 0.06], dtype=np.float32)
            c_brass_hi = np.array([0.84, 0.72, 0.50], dtype=np.float32)
            c_brass_lo = np.array([0.52, 0.39, 0.24], dtype=np.float32)

            c_red   = c_red_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_red_hi[None, None, :] * gr[:, :, None]
            c_brass = c_brass_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_brass_hi[None, None, :] * gr[:, :, None]

            # Outer beveled side band is weathered brass with tiny rivets; front cap face is rich crimson enamel!
            riv = _rivets_band(lu, lv, n_rivets=10, v_center=0.50, r_u=0.017, r_v=0.055)
            # On front cap: inner 88% is bold crimson-red rim, outer 12% kisses warm brass edge!
            cap_brass = np.clip((rf - 0.86) / 0.14, 0.0, 1.0)
            front_col = c_red * (1.0 - cap_brass[:, :, None]) + c_brass * cap_brass[:, :, None]
            # Side band: bold crimson upper half + brass riveted lower trim!
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            side_red = np.clip((v_side - 0.42) / 0.18, 0.0, 1.0)
            side_col = c_brass * (1.0 - side_red[:, :, None]) + c_red * side_red[:, :, None]
            side_col = np.clip(side_col + riv[:, :, None] * 0.16, 0.0, 1.0)

            col = side_col * (1.0 - is_front_cap[:, :, None]) + front_col * is_front_cap[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * gr, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.34
            orm[y0:y1, x0:x1, 2] = 0.48
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.18 * gr + 0.35 * riv, strength=2.4)

        elif rect.role in ("brass_ring", "brass_gold", "brass_dark"):
            # Riveted antique brushed parchment-brass / golden-steel collars, bezels & buckles!
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            edge_ao = np.exp(-((v_side - 0.04) / 0.07) ** 2) + np.exp(-((v_side - 0.96) / 0.07) ** 2)
            riv = _rivets_band(lu, lv, n_rivets=8, v_center=0.50, r_u=0.018, r_v=0.055) if rect.role == "brass_ring" else np.zeros_like(lu)
            brush = _smooth_noise_2d(lu, lv, seed=400 + idx, freq_u=22.0, freq_v=4.0)

            if rect.role == "brass_ring":
                c_hi = np.array([0.82, 0.71, 0.50], dtype=np.float32)
                c_lo = np.array([0.50, 0.37, 0.22], dtype=np.float32)
                met_base = 0.56
                rgh_base = 0.36
            elif rect.role == "brass_gold":
                c_hi = np.array([0.90, 0.72, 0.38], dtype=np.float32)
                c_lo = np.array([0.56, 0.40, 0.16], dtype=np.float32)
                met_base = 0.78
                rgh_base = 0.28
            else:
                c_hi = np.array([0.58, 0.40, 0.24], dtype=np.float32)
                c_lo = np.array([0.32, 0.20, 0.12], dtype=np.float32)
                met_base = 0.62
                rgh_base = 0.40

            t_m = np.clip(0.55 * gr + 0.45 * brush, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_m[:, :, None]) + c_hi[None, None, :] * t_m[:, :, None]
            col = col * (1.0 - np.clip(edge_ao, 0.0, 1.0)[:, :, None] * 0.38)
            col = col * (1.0 - riv[:, :, None] * 0.42) + np.array([0.28, 0.20, 0.12], dtype=np.float32) * (riv[:, :, None] * 0.22)
            riv_hi = np.clip((riv - 0.45) / 0.55, 0.0, 1.0)
            col = np.clip(col + riv_hi[:, :, None] * 0.22, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * t_m - 0.26 * np.clip(edge_ao, 0.0, 1.0), 0.54, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rgh_base + 0.12 * (1.0 - brush) - 0.08 * riv_hi, 0.18, 0.54)
            orm[y0:y1, x0:x1, 2] = np.clip(met_base + 0.18 * riv_hi, 0.42, 0.88)
            h = np.clip(0.45 + 0.15 * brush - 0.24 * np.clip(edge_ao, 0.0, 1.0) + 0.44 * riv, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.9)

        elif rect.role == "neck_shaft":
            # Brushed telescoping antique cream-brass shaft with deeper warm telescope-joint shadows!
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            joint_sh = np.exp(-((v_side - 0.03) / 0.14) ** 2) + np.exp(-((v_side - 0.97) / 0.14) ** 2)
            vert_grain = _smooth_noise_2d(lu, lv, seed=550 + idx, freq_u=18.0, freq_v=3.0)

            c_hi = np.array([0.82, 0.74, 0.56], dtype=np.float32)
            c_lo = np.array([0.50, 0.40, 0.26], dtype=np.float32)
            t_s = np.clip(0.50 * gr + 0.50 * vert_grain, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_s[:, :, None]) + c_hi[None, None, :] * t_s[:, :, None]
            col = col * (1.0 - np.clip(joint_sh, 0.0, 1.0)[:, :, None] * 0.48)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.36 * np.clip(joint_sh, 0.0, 1.0), 0.50, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.34 + 0.14 * (1.0 - vert_grain), 0.24, 0.50)
            orm[y0:y1, x0:x1, 2] = 0.52
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.20 * vert_grain, strength=1.9)

        elif rect.role == "saddle":
            # ICONIC RED-AND-CREAM STRIPED CANVAS SADDLE COVER (rich toasted parchment + bold crimson!)
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            stripe_mid = np.exp(-((v_side - 0.52) / 0.22) ** 4)
            stripe_frt = np.exp(-((v_side - 0.07) / 0.10) ** 4)
            red_mask = np.clip(stripe_mid + stripe_frt * 0.90, 0.0, 1.0)
            weave = 0.5 + 0.25 * np.sin(2.0 * math.pi * lu * 28.0) * np.sin(2.0 * math.pi * lv * 22.0)

            c_cream_hi = np.array([0.85, 0.77, 0.60], dtype=np.float32)
            c_cream_lo = np.array([0.62, 0.50, 0.34], dtype=np.float32)
            c_red_hi   = np.array([0.74, 0.10, 0.09], dtype=np.float32)
            c_red_lo   = np.array([0.46, 0.05, 0.05], dtype=np.float32)

            c_cream = c_cream_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_cream_hi[None, None, :] * gr[:, :, None]
            c_red   = c_red_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_red_hi[None, None, :] * gr[:, :, None]
            col = c_cream * (1.0 - red_mask[:, :, None]) + c_red * red_mask[:, :, None]
            border = np.abs(red_mask - 0.5) < 0.15
            col = col * (1.0 - border.astype(np.float32)[:, :, None] * 0.22)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * weave, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 - 0.10 * gr, 0.66, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * weave + 0.35 * gr, strength=2.6)

        elif rect.role == "leg_striped":
            # ICONIC WARM PARCHMENT OCTAGONAL STRIDER LEGS WITH TWO BOLD CRIMSON RED HORIZONTAL STRIPES!
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            band1 = np.exp(-((v_side - 0.48) / 0.075) ** 6)
            band2 = np.exp(-((v_side - 0.72) / 0.075) ** 6)
            red_m = np.clip(band1 + band2, 0.0, 1.0)
            wood_g = _smooth_noise_2d(lu, lv, seed=820 + idx, freq_u=14.0, freq_v=3.0)

            c_tan_hi = np.array([0.83, 0.72, 0.52], dtype=np.float32)
            c_tan_lo = np.array([0.58, 0.46, 0.30], dtype=np.float32)
            c_red_hi = np.array([0.74, 0.10, 0.09], dtype=np.float32)
            c_red_lo = np.array([0.48, 0.05, 0.05], dtype=np.float32)

            t_w = np.clip(0.55 * wood_g + 0.45 * gr, 0.0, 1.0)
            c_tan = c_tan_lo[None, None, :] * (1.0 - t_w[:, :, None]) + c_tan_hi[None, None, :] * t_w[:, :, None]
            c_red = c_red_lo[None, None, :] * (1.0 - t_w[:, :, None]) + c_red_hi[None, None, :] * t_w[:, :, None]
            col = c_tan * (1.0 - red_m[:, :, None]) + c_red * red_m[:, :, None]
            end_ao = np.exp(-((v_side - 0.02) / 0.11) ** 2) + np.exp(-((v_side - 0.98) / 0.11) ** 2)
            col = col * (1.0 - np.clip(end_ao, 0.0, 1.0)[:, :, None] * 0.34)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 - 0.28 * np.clip(end_ao, 0.0, 1.0), 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.64 - 0.12 * red_m + 0.10 * (1.0 - wood_g), 0.44, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.24 * wood_g, strength=2.4)

        elif rect.role in ("wood_tan", "head_metal"):
            wood_g = _smooth_noise_2d(lu, lv, seed=910 + idx, freq_u=10.0, freq_v=5.0)
            c_hi = np.array([0.82, 0.71, 0.52], dtype=np.float32)
            c_lo = np.array([0.54, 0.42, 0.27], dtype=np.float32)
            t_w = np.clip(0.55 * gr + 0.45 * wood_g, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_w[:, :, None]) + c_hi[None, None, :] * t_w[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * t_w, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.46 if rect.role == "head_metal" else 0.64
            orm[y0:y1, x0:x1, 2] = 0.36 if rect.role == "head_metal" else 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.22 * wood_g, strength=2.2)

        elif rect.role == "crimson":
            # Rich storybook crimson enamel/cloth (swallowtail flag & hip mount plates!)
            c_hi = np.array([0.82, 0.13, 0.12], dtype=np.float32)
            c_lo = np.array([0.52, 0.06, 0.06], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_hi[None, None, :] * gr[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * gr, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.64 if rect.name == "flag_pennant" else 0.46
            orm[y0:y1, x0:x1, 2] = 0.02 if rect.name == "flag_pennant" else 0.24
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.20 * fine, strength=2.0)

        elif rect.role == "leather":
            # Warm weathered chestnut/walnut leather barrel & girth straps
            c_hi = np.array([0.52, 0.35, 0.23], dtype=np.float32)
            c_lo = np.array([0.30, 0.19, 0.12], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_hi[None, None, :] * gr[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * gr, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.68 - 0.12 * fine, 0.52, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * gr + 0.45 * fine, strength=2.6)

        elif rect.role == "foot_tip":
            # Dark burnished chestnut-bronze pointed peg feet!
            v_side = np.clip((lv - 0.24) / 0.52, 0.0, 1.0)
            c_hi = np.array([0.42, 0.29, 0.22], dtype=np.float32)
            c_lo = np.array([0.22, 0.14, 0.11], dtype=np.float32)
            t_f = np.clip(0.55 * gr + 0.45 * (1.0 - v_side), 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_f[:, :, None]) + c_hi[None, None, :] * t_f[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * gr, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.42
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.18 * fine, strength=2.2)

        elif rect.role == "mouth_dark":
            # Deep dark crimson-mahogany surprised mouth cavity!
            c_hi = np.array([0.38, 0.07, 0.08], dtype=np.float32)
            c_lo = np.array([0.14, 0.02, 0.03], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - gr[:, :, None]) + c_hi[None, None, :] * gr[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.60
            orm[y0:y1, x0:x1, 1] = 0.55
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "tooth":
            # Crisp bright cream-white cute sharp little teeth!
            alb[y0:y1, x0:x1] = np.array([0.96, 0.93, 0.85], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.array([0.08, 0.07, 0.06], dtype=np.float32)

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
# Single OPAQUE PBR Material (M_GoggleStrider)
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

    # 4. Emissive Map (sRGB — subtle optical lens glint highlight!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.70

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

    world = bpy.data.worlds.new("GoggleStrider_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.43, 0.45, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.80, -2.15, 2.05), t, 165.0, 1.4, (1.00, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.35), t, 100.0, 1.7, (0.94, 0.97, 1.00))
    add_area_light("Rim_BL",  (-1.35,  2.25, 1.85), t, 130.0, 1.6, (1.00, 0.95, 0.92))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  95.0, 1.5, (0.94, 0.98, 1.00))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="goggle_strider_proof_"))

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

    # Matched 3/4 (right-front 3/4 matching goggle_strider.jpg!)
    im_3q = render_view("matched_3q", (1.10, -1.48, 0.72), (0.0, 0.0, 0.48), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    # Side / Back 3/4 Profile (showing striped saddle, buckle, flag & 4 legs!)
    im_back_3q = render_view("side_back", (-1.38, 1.25, 0.65), (0.0, 0.0, 0.48), lens=50.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # LEFT: Original collectibles.glb (2,224t) | RIGHT: New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "goggle_strider":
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
    orig_obj.name = "goggle_strider_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.48
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        ("Gallery Reference (goggle_strider.jpg)", ref_im, to_rec709_luma(ref_im)),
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
        f"Periscout (goggle_strider, Gallery #19, Little Inventors) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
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

    print("[1/6] Building clean low-poly Periscout (goggle_strider) mesh...")
    obj, atlas, shells_info = build_goggle_strider_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 goggle_strider.glb...")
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
        "display_name": "Periscout",
        "gallery_source": 19,
        "collection": "Little Inventors",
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
            "triangle_delta_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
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
