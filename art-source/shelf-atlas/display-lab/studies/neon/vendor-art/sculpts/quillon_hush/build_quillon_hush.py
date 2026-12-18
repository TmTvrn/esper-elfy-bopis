#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Quillon Hush (quillon_hush, Gallery #587, curios)
Surreal, spindly crimson-berry imp/curio figurine perched in a crossed-leg levitation pose:
  - Swept-back pointed crimson cranium with heavy half-lidded deadpan horizontal eyes,
    wide-open gaping oval fang mouth, and a long curling slate-grey tongue
  - Tall sinewy crimson neck emerging from an oversized draped charcoal-black cowl hood
  - Crossed X-wrap dark-charcoal chest vest exposing a gaunt crimson belly above a draped
    charcoal loincloth
  - Right arm perched above right knee, ringed with 5 stacked dark-iron forearm bangles and
    long spindly claw fingers poised near the cheek
  - Left arm raised with a hanging brushed-steel dog-tag charm on a dark wrist cord, gnarled
    crimson claw hand centered inside a glowing arcane halo ring radiating 8 sharp obsidian
    diamond blades with blazing white-hot glowing edges
  - Splayed crossed crimson legs tapering into pointed crimson blade-feet grounded cleanly at Z=0

Builds a clean, faithful, low-poly OPAQUE GLB replacement for quillon_hush:
  - Target budget: ~1,500–2,100 tris (vs 4,461 raw tris in loop.glb = ~61% reduction!)
  - 1 OPAQUE PBR material (M_QuillonHush), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "quillon_hush"
  - Extras: {"model": "quillon_hush", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/quillon_hush"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/quillon_hush.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "quillon_hush"
DISPLAY_NAME = "Quillon Hush"
GALLERY_NUM = 587
CATEGORY = "curios"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_QuillonHush"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_LOOP_TRIS = 4461
ORIGINAL_MAX_M = 0.589
ORIGINAL_DIMS_BLENDER = [0.8195, 0.3933, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Guaranteed >= 6px Gutter)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], bleed_px: int = 6):
    """Verify every pair of UV islands has zero overlap even after bleed_px gutter dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - bleed_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + bleed_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - bleed_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + bleed_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        n1, a0, b0, a1, b1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, c0, d0, c1, d1 = boxes[j]
            if a0 < c1 and c0 < a1 and b0 < d1 and d0 < b1:
                raise AssertionError(f"6px gutter overlap between {n1} {(a0,b0,a1,b1)} and {n2} {(c0,d0,c1,d1)}")


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Zero-Crossing Mesh Builders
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold winding on edge {(u_e, v_e)}"
            )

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

    def add_diamond(self, name: str, role: str, center, length_in: float, length_out: float,
                    half_w: float, half_t: float, rot_euler, rect: AtlasRect):
        """
        Razor-sharp 8-tri faceted obsidian diamond blade with crisp front/back kite UVs.
        Front half: u in [0.04, 0.46]; Back half: u in [0.54, 0.96], v in [0.04, 0.96].
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        pts = [
            Vector((0.0, 0.0, -length_in)),   # 0: inner tip
            Vector((0.0, 0.0, +length_out)),  # 1: outer tip
            Vector((+half_w, 0.0, 0.0)),      # 2: right edge
            Vector((0.0, +half_t, 0.0)),      # 3: back ridge
            Vector((-half_w, 0.0, 0.0)),      # 4: left edge
            Vector((0.0, -half_t, 0.0)),      # 5: front ridge
        ]
        verts = [c + (R @ p) for p in pts]
        # Front 4 triangles (centered at u=0.25, v=0.45)
        f_bot = (0.25, 0.04)
        f_top = (0.25, 0.96)
        f_mid = (0.25, 0.44)
        f_r   = (0.46, 0.44)
        f_l   = (0.04, 0.44)
        # Back 4 triangles (centered at u=0.75, v=0.45)
        b_bot = (0.75, 0.04)
        b_top = (0.75, 0.96)
        b_mid = (0.75, 0.44)
        b_r   = (0.96, 0.44)
        b_l   = (0.54, 0.44)

        tris = [
            (1, 5, 2), (1, 4, 5), (0, 2, 5), (0, 5, 4),  # Front 4
            (1, 2, 3), (1, 3, 4), (0, 3, 2), (0, 4, 3),  # Back 4
        ]
        uvs = [
            (f_top, f_mid, f_r), (f_top, f_l, f_mid), (f_bot, f_r, f_mid), (f_bot, f_mid, f_l),
            (b_top, b_r, b_mid), (b_top, b_mid, b_l), (b_bot, b_mid, b_r), (b_bot, b_l, b_mid),
        ]
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  major_segs: int, minor_segs: int, rot_euler, rect: AtlasRect):
        """Closed watertight manifold ring (zero poles/caps)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts = []
        for i in range(major_segs):
            th = 2.0 * math.pi * i / major_segs
            ct, st = math.cos(th), math.sin(th)
            for j in range(minor_segs):
                ph = 2.0 * math.pi * j / minor_segs
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct, rr * st, minor_r * sp))
                verts.append(c + (R @ p))

        def vid(i, j):
            return (i % major_segs) * minor_segs + (j % minor_segs)

        def u_of(i):
            return 0.02 + 0.96 * (i / major_segs)

        def v_of(j):
            return 0.02 + 0.96 * (j / minor_segs)

        tris, uvs = [], []
        for i in range(major_segs):
            u0, u1 = u_of(i), u_of(i + 1)
            for j in range(minor_segs):
                v0, v1 = v_of(j), v_of(j + 1)
                a = vid(i, j)
                b = vid(i + 1, j)
                d = vid(i + 1, j + 1)
                e = vid(i, j + 1)
                tris.append((a, b, d)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, d, e)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_box(self, name: str, role: str, center, size_xyz, rot_euler, rect: AtlasRect):
        c = Vector(center)
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        R = Euler(rot_euler, "XYZ").to_matrix()
        corners = [
            Vector((-hx, -hy, -hz)), Vector((+hx, -hy, -hz)),
            Vector((+hx, +hy, -hz)), Vector((-hx, +hy, -hz)),
            Vector((-hx, -hy, +hz)), Vector((+hx, -hy, +hz)),
            Vector((+hx, +hy, +hz)), Vector((-hx, +hy, +hz)),
        ]
        verts = [c + (R @ p) for p in corners]
        quads = [
            (0, 3, 2, 1), (4, 5, 6, 7),
            (0, 1, 5, 4), (2, 3, 7, 6),
            (0, 4, 7, 3), (1, 2, 6, 5),
        ]
        tris, uvs = [], []
        for qi, (a, b, d, e) in enumerate(quads):
            col = qi % 3
            row = qi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.01
            v1 = 0.02 + (row + 1) * 0.48 - 0.01
            tris.append((a, b, d)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, d, e)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_wing(self, name: str, role: str, contour_xz: list[tuple[float, float]],
                 center_xz: tuple[float, float], y_base: float, half_thick: float,
                 sweep_y_fn, rect: AtlasRect):
        pts = list(contour_xz)
        n = len(pts)
        cx, cz = center_xz
        xs = [p[0] for p in pts]
        zs = [p[1] for p in pts]
        x_min, x_max = min(xs), max(xs)
        z_min, z_max = min(zs), max(zs)
        x_span = max(1e-4, x_max - x_min)
        z_span = max(1e-4, z_max - z_min)

        def to_world(px, pz, dy_local):
            return Vector((px, y_base + sweep_y_fn(px, pz) + dy_local, pz))

        def uv_f(px, pz):
            return (0.02 + 0.45 * (px - x_min) / x_span, 0.03 + 0.94 * (pz - z_min) / z_span)

        def uv_b(px, pz):
            return (0.53 + 0.45 * (px - x_min) / x_span, 0.03 + 0.94 * (pz - z_min) / z_span)

        verts = [to_world(cx, cz, -half_thick), to_world(cx, cz, +half_thick)]
        f_mid, rim, b_mid = [], [], []
        f_mid_uv, rim_uv_f, rim_uv_b, b_mid_uv = [], [], [], []
        alpha = 0.72
        for px, pz in pts:
            mx = cx + alpha * (px - cx)
            mz = cz + alpha * (pz - cz)
            f_mid.append(len(verts)); verts.append(to_world(mx, mz, -half_thick * 0.78))
            rim.append(len(verts));   verts.append(to_world(px, pz, 0.0))
            b_mid.append(len(verts)); verts.append(to_world(mx, mz, +half_thick * 0.78))
            f_mid_uv.append(uv_f(mx, mz))
            rim_uv_f.append(uv_f(px, pz))
            rim_uv_b.append(uv_b(px, pz))
            b_mid_uv.append(uv_b(mx, mz))

        cf, cb = uv_f(cx, cz), uv_b(cx, cz)
        tris, uvs = [], []
        for i in range(n):
            i2 = (i + 1) % n
            tris.append((0, f_mid[i], f_mid[i2])); uvs.append((cf, f_mid_uv[i], f_mid_uv[i2]))
            tris.append((f_mid[i], rim[i], rim[i2])); uvs.append((f_mid_uv[i], rim_uv_f[i], rim_uv_f[i2]))
            tris.append((f_mid[i], rim[i2], f_mid[i2])); uvs.append((f_mid_uv[i], rim_uv_f[i2], f_mid_uv[i2]))
            tris.append((rim[i], b_mid[i], b_mid[i2])); uvs.append((rim_uv_b[i], b_mid_uv[i], b_mid_uv[i2]))
            tris.append((rim[i], b_mid[i2], rim[i2])); uvs.append((rim_uv_b[i], b_mid_uv[i2], rim_uv_b[i2]))
            tris.append((1, b_mid[i2], b_mid[i])); uvs.append((cb, b_mid_uv[i2], b_mid_uv[i]))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_xyz_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(ux, uy, uz):
            px, py, pz = ux * radius * sx, uy * radius * sy, uz * radius * sz
            if deform_xyz_fn is not None:
                px, py, pz = deform_xyz_fn(ux, uy, uz, px, py, pz)
            return c + (R @ Vector((px, py, pz)))

        verts = [xform(0.0, 0.0, 1.0), xform(0.0, 0.0, -1.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(r_idx):
            return 0.98 - 0.96 * (r_idx / rings)

        tris, uvs = [], []
        top_row = ring_ids[0]
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, top_row[s], top_row[s2]))
            uvs.append(((um, 0.98), (u0, v_of(1)), (u1, v_of(1))))

        for r in range(len(ring_ids) - 1):
            row0, row1 = ring_ids[r], ring_ids[r + 1]
            v0, v1 = v_of(r + 1), v_of(r + 2)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((row0[s], row1[s], row1[s2]))
                uvs.append(((u0, v0), (u0, v1), (u1, v1)))
                tris.append((row0[s], row1[s2], row0[s2]))
                uvs.append(((u0, v0), (u1, v1), (u1, v0)))

        bot_row = ring_ids[-1]
        v_bot = v_of(rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((bot_row[s], 1, bot_row[s2]))
            uvs.append(((u0, v_bot), (um, 0.02), (u1, v_bot)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, profile_rz: list[tuple[float, float]], segs: int,
                  rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  scale_xy=(1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy = scale_xy

        def xform(x, y, z):
            return c + (R @ Vector((x * sx, y * sy, z)))

        z_bot = profile_rz[0][1]
        z_top = profile_rz[-1][1]
        verts = [xform(0.0, 0.0, z_bot), xform(0.0, 0.0, z_top)]
        ring_ids = []
        n_rings = len(profile_rz)
        for rad, z in profile_rz:
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xform(rad * math.cos(theta), rad * math.sin(theta), z))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(ri):
            return 0.06 + 0.88 * (ri / max(1, n_rings - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for ri in range(n_rings - 1):
            r0, r1 = ring_ids[ri], ring_ids[ri + 1]
            v0, v1 = v_of(ri), v_of(ri + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n_rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list[tuple[float, float, float]],
                 radii: list[float], segs: int, rect: AtlasRect,
                 scale_ab=(1.0, 1.0), twist_rad: float = 0.0,
                 end_tip_sharp: bool = False):
        pts = [Vector(p) for p in points]
        n = len(pts)
        assert n >= 2 and len(radii) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
            tangents.append(t.normalized())

        ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.85 else Vector((1.0, 0.0, 0.0))
        norm = tangents[0].cross(ref).normalized()
        binorm = tangents[0].cross(norm).normalized()
        frames = [(norm, binorm)]
        for i in range(1, n):
            t_prev, t_cur = tangents[i - 1], tangents[i]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                norm = (q @ norm).normalized()
            norm = (norm - tangents[i] * norm.dot(tangents[i])).normalized()
            binorm = tangents[i].cross(norm).normalized()
            frames.append((norm, binorm))

        cap0 = pts[0] - tangents[0] * (radii[0] * 0.45)
        cap1 = pts[-1] + tangents[-1] * (radii[-1] * (1.35 if end_tip_sharp else 0.45))
        verts = [cap0, cap1]
        sa, sb = scale_ab
        ring_ids = []
        for i in range(n):
            frac = i / max(1, n - 1)
            tw = twist_rad * frac
            nn, bb = frames[i]
            n_rot = nn * math.cos(tw) + bb * math.sin(tw)
            b_rot = -nn * math.sin(tw) + bb * math.cos(tw)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                off = n_rot * (radii[i] * sa * math.cos(th)) + b_rot * (radii[i] * sb * math.sin(th))
                row.append(len(verts))
                verts.append(pts[i] + off)
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(i):
            return 0.06 + 0.88 * (i / max(1, n - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for i in range(n - 1):
            r0, r1 = ring_ids[i], ring_ids[i + 1]
            v0, v1 = v_of(i), v_of(i + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Quillon Hush Geometry Assembly
# ---------------------------------------------------------------------------
def build_quillon_hush_mesh():
    mb = MeshBuilder()

    # Non-overlapping UV Atlas with guaranteed >= 6px gutter (verified below)
    # Top Band (v in [0.64, 0.99]): Head (hero face!), Cowl Hood, Torso, Tongue
    r_head     = AtlasRect("head",      "head",      0.010, 0.640, 0.410, 0.990)
    r_cowl     = AtlasRect("cowl_hood", "charcoal",  0.430, 0.640, 0.710, 0.990)
    r_torso    = AtlasRect("torso",     "crimson",   0.730, 0.770, 0.990, 0.990)
    r_tongue   = AtlasRect("tongue",    "tongue",    0.730, 0.640, 0.855, 0.750)
    r_neck     = AtlasRect("neck",      "crimson",   0.875, 0.640, 0.990, 0.750)

    # Upper-Mid Band (v in [0.40, 0.62]): 8 Radiant Diamond Blades (4x2 grid) + Halo Ring + Vest X-Straps + Loincloth
    r_blades   = build_grid_rects("blade",  "blade",     8, 4, 2, 0.005, 0.400, 0.525, 0.620, pad=0.008)
    r_ring     = AtlasRect("blade_ring",    "halo_ring", 0.545, 0.520, 0.720, 0.620)
    r_loin     = AtlasRect("loincloth",     "charcoal",  0.545, 0.400, 0.720, 0.500)
    r_vest     = build_grid_rects("vest",   "charcoal",  2, 2, 1, 0.735, 0.520, 0.995, 0.620, pad=0.008)
    r_tag      = AtlasRect("dog_tag",       "pewter",    0.740, 0.400, 0.860, 0.500)
    r_wloop    = AtlasRect("wrist_loop",    "iron",      0.880, 0.400, 0.990, 0.500)

    # Lower-Mid Band (v in [0.19, 0.38]): Legs, Arms, 5 Forearm Bangles
    r_legs     = build_grid_rects("leg",    "crimson",   2, 2, 1, 0.005, 0.285, 0.495, 0.380, pad=0.008)
    r_arms     = build_grid_rects("arm",    "crimson",   2, 2, 1, 0.510, 0.285, 0.995, 0.380, pad=0.008)
    r_bangles  = build_grid_rects("bangle", "iron",      5, 5, 1, 0.005, 0.190, 0.745, 0.270, pad=0.008)
    r_hands    = build_grid_rects("hand",   "crimson",   2, 2, 1, 0.760, 0.190, 0.995, 0.270, pad=0.008)

    # Bottom Band (v in [0.005, 0.17]): 7 Long Spindly Claw Fingers (3 right + 4 left)
    r_fingers  = build_grid_rects("finger", "crimson",   7, 7, 1, 0.005, 0.020, 0.995, 0.165, pad=0.008)

    atlas = [
        r_head, r_cowl, r_torso, r_tongue, r_neck,
        *r_blades, r_ring, r_loin, *r_vest, r_tag, r_wloop,
        *r_legs, *r_arms, *r_bangles, *r_hands, *r_fingers,
    ]
    verify_atlas_gutters(atlas, bleed_px=6)

    # ------------------------------------------------------------------
    # 1. SWEPT-BACK CRIMSON ALIEN/IMP HEAD + SLITHERING SLATE-GREY TONGUE
    #    Wide brow, swept-back pointed occiput (+Y), drop-jaw oval fang mouth!
    # ------------------------------------------------------------------
    def head_deform(ux, uy, uz, px, py, pz):
        # Dramatic swept-back conical occiput (+Y) curving back and slightly right/up!
        back = max(0.0, uy)
        py += 0.072 * (back ** 1.35) * (1.0 - 0.35 * abs(uz))
        # Taper back crest horizontally and vertically toward its swept rear tip
        taper_b = 1.0 - 0.58 * (back ** 1.5)
        px *= taper_b
        # Narrow drop-jaw chin downward (uz < 0) while widening upper brow (uz > 0.1)
        jaw = max(0.0, -uz)
        brow = max(0.0, uz)
        px *= (1.0 + 0.32 * brow - 0.42 * jaw)
        pz -= 0.028 * (jaw ** 1.2)
        # Flatten front face slightly for deadpan horizontal eyes & gaping vertical mouth
        front = max(0.0, -uy)
        py += 0.012 * (front ** 2)
        return px, py, pz

    head_center = (-0.068, -0.010, 0.892)
    mb.add_sphere(
        "head", "head", head_center, 0.076, segs=12, rings=8,
        rect=r_head, scale_xyz=(1.02, 1.00, 1.06), rot_euler=(-0.05, 0.06, -0.18),
        deform_xyz_fn=head_deform,
    )

    # Long sinuous slate-grey tongue curling out of the gaping fang mouth!
    tongue_pts = [
        (-0.080, -0.062, 0.848),  # mouth interior root
        (-0.088, -0.095, 0.836),  # spilling over lower lip
        (-0.104, -0.108, 0.806),  # downward S-curve
        (-0.114, -0.104, 0.770),  # tapering droop
        (-0.116, -0.096, 0.742),  # slender curling tip
    ]
    tongue_rads = [0.015, 0.016, 0.014, 0.010, 0.0045]
    mb.add_tube(
        "tongue", "tongue", tongue_pts, tongue_rads, segs=6, rect=r_tongue,
        scale_ab=(1.15, 0.65), end_tip_sharp=True,
    )

    # ------------------------------------------------------------------
    # 2. LONG SINEWY CRIMSON NECK + GAUNT TORSO
    # ------------------------------------------------------------------
    mb.add_tube(
        "neck", "crimson",
        points=[
            (-0.068,  0.002, 0.845),  # skull base
            (-0.066,  0.008, 0.768),  # long slender neck mid
            (-0.058,  0.010, 0.690),  # lower neck inside cowl
            (-0.048,  0.008, 0.625),  # upper chest join
        ],
        radii=[0.022, 0.020, 0.024, 0.036],
        segs=7, rect=r_neck,
    )

    torso_profile = [
        (0.042, 0.355),  # pelvis base
        (0.056, 0.398),  # hip crest
        (0.046, 0.455),  # exposed gaunt crimson belly!
        (0.042, 0.515),  # slender waist
        (0.060, 0.585),  # ribcage
        (0.072, 0.645),  # shoulders
        (0.034, 0.678),  # collar socket
    ]
    mb.add_lathe(
        "torso", "crimson", torso_profile, segs=10, rect=r_torso,
        center=(-0.046, 0.006, 0.0), scale_xy=(1.08, 0.76),
    )

    # ------------------------------------------------------------------
    # 3. OVERSIZED CHARCOAL COWL HOOD + X-WRAP VEST + DRAPED LOINCLOTH
    # ------------------------------------------------------------------
    # Wide sculptural draped cowl collar rising high behind neck & curving around shoulders!
    cowl_pts = [
        (-0.140, -0.028, 0.638),  # right shoulder front drape
        (-0.150,  0.025, 0.685),  # right side cowl rise
        (-0.115,  0.078, 0.752),  # right back hood crest
        (-0.045,  0.095, 0.768),  # rear hood center crown
        ( 0.035,  0.078, 0.760),  # left back hood crest (tall dramatic flare!)
        ( 0.062,  0.025, 0.690),  # left side cowl drape
        ( 0.048, -0.028, 0.638),  # left shoulder front drape
    ]
    cowl_rads = [0.034, 0.046, 0.052, 0.054, 0.054, 0.048, 0.034]
    mb.add_tube(
        "cowl_hood", "charcoal", cowl_pts, cowl_rads, segs=8, rect=r_cowl,
        scale_ab=(1.25, 0.62),
    )

    # Crossed X-wrap charcoal vest bands tightly binding upper torso (exposing lower crimson belly!)
    vest_r_pts = [
        (-0.125, -0.025, 0.648),  # right shoulder front
        (-0.082, -0.048, 0.588),  # upper chest cross
        (-0.038, -0.048, 0.525),  # center waist X crossing!
        ( 0.008, -0.022, 0.468),  # left lower hip drape
        ( 0.022,  0.036, 0.440),  # back hem flare
    ]
    mb.add_tube(
        "vest_x_r", "charcoal", vest_r_pts, [0.032, 0.034, 0.030, 0.028, 0.022],
        segs=6, rect=r_vest[0], scale_ab=(0.38, 1.38),
    )
    vest_l_pts = [
        ( 0.036, -0.025, 0.648),  # left shoulder front
        (-0.006, -0.048, 0.588),  # upper chest cross
        (-0.052, -0.048, 0.525),  # center waist X crossing!
        (-0.098, -0.022, 0.468),  # right lower hip drape
        (-0.114,  0.036, 0.440),  # back hem flare
    ]
    mb.add_tube(
        "vest_x_l", "charcoal", vest_l_pts, [0.032, 0.034, 0.030, 0.028, 0.022],
        segs=6, rect=r_vest[1], scale_ab=(0.38, 1.38),
    )

    # Draped charcoal loincloth panel hanging cleanly between seated thighs!
    loin_pts = [
        (-0.096, 0.412),
        (-0.046, 0.422),
        ( 0.004, 0.412),
        ( 0.012, 0.345),
        (-0.004, 0.282),
        (-0.046, 0.270),
        (-0.088, 0.282),
        (-0.104, 0.345),
    ]
    mb.add_wing(
        "loincloth", "charcoal", loin_pts,
        center_xz=(-0.046, 0.352), y_base=-0.016, half_thick=0.042,
        sweep_y_fn=lambda px, pz: -0.024 * max(0.0, (0.39 - pz) / 0.12),
        rect=r_loin,
    )

    # ------------------------------------------------------------------
    # 4. GAUNT CRIMSON ARMS + 5 IRON FOREARM BANGLES + WRIST DOG-TAG + CLAW HANDS
    # ------------------------------------------------------------------
    # Right Arm (-X): elbow perched above right knee, forearm upright with 5 stacked iron bangles!
    arm_r_pts = [
        (-0.118,  0.004, 0.625),  # right shoulder
        (-0.152, -0.010, 0.542),  # upper arm
        (-0.168, -0.020, 0.478),  # elbow inner bend
        (-0.194, -0.024, 0.476),  # elbow outer U-base (smooth two-step curve!)
        (-0.206, -0.030, 0.545),  # lower forearm
        (-0.206, -0.036, 0.638),  # mid forearm (bangle zone!)
        (-0.200, -0.044, 0.722),  # right wrist near cheek
    ]
    arm_r_rads = [0.021, 0.016, 0.014, 0.014, 0.014, 0.014, 0.013]
    mb.add_tube("arm_r", "crimson", arm_r_pts, arm_r_rads, segs=6, rect=r_arms[0])

    # 5 Stacked Matte Dark-Iron Forearm Bangles on right forearm!
    bangle_prof = [(0.020, -0.007), (0.026, 0.000), (0.020, 0.007)]
    for bi in range(5):
        frac = bi / 4.0
        bx = -0.200 - 0.008 * frac
        by = -0.028 - 0.008 * frac
        bz = 0.562 + 0.028 * bi
        mb.add_lathe(
            f"bangle_{bi}", "iron", bangle_prof, segs=7, rect=r_bangles[bi],
            center=(bx, by, bz), rot_euler=(0.08, -0.10, 0.0), scale_xy=(1.04, 1.04),
        )

    # Right Claw Hand + 3 Long Spindly Fingers poised delicately near cheek/mouth!
    mb.add_sphere(
        "hand_r", "crimson", (-0.198, -0.046, 0.742), 0.020, 6, 4,
        rect=r_hands[0], scale_xyz=(0.95, 0.72, 1.25),
    )
    r_finger_specs = [
        [(-0.206, -0.046, 0.758), (-0.196, -0.052, 0.818), (-0.172, -0.056, 0.864)],  # outer long finger
        [(-0.196, -0.048, 0.760), (-0.178, -0.056, 0.822), (-0.152, -0.060, 0.862)],  # middle long finger
        [(-0.186, -0.048, 0.756), (-0.162, -0.056, 0.808), (-0.140, -0.058, 0.840)],  # inner finger near mouth
    ]
    for fi, fpts in enumerate(r_finger_specs):
        mb.add_tube(f"finger_r_{fi}", "crimson", fpts, [0.008, 0.006, 0.0032], segs=5, rect=r_fingers[fi], end_tip_sharp=True)

    # Left Arm (+X): sweeps down-right to elbow then up to raised claw hand inside blade halo!
    arm_l_pts = [
        ( 0.028,  0.004, 0.625),  # left shoulder
        ( 0.085, -0.004, 0.545),  # upper arm
        ( 0.132, -0.010, 0.482),  # elbow
        ( 0.175, -0.014, 0.518),  # forearm bend
        ( 0.232, -0.018, 0.608),  # mid forearm (wrist tag zone!)
        ( 0.268, -0.020, 0.692),  # raised left wrist
    ]
    arm_l_rads = [0.022, 0.017, 0.016, 0.016, 0.015, 0.014]
    mb.add_tube("arm_l", "crimson", arm_l_pts, arm_l_rads, segs=6, rect=r_arms[1])

    # Dark Cord Wrist Loop + Rectangular Brushed-Pewter Dog-Tag Charm hanging from left wrist!
    mb.add_torus(
        "wrist_loop", "iron", center=(0.240, -0.018, 0.608),
        major_r=0.028, minor_r=0.005, major_segs=8, minor_segs=4,
        rot_euler=(0.15, 0.52, 0.0), rect=r_wloop,
    )
    mb.add_box(
        "dog_tag", "pewter", center=(0.244, -0.018, 0.542),
        size_xyz=(0.044, 0.010, 0.076), rot_euler=(0.04, 0.06, -0.12), rect=r_tag,
    )

    # Raised Left Claw Hand + 4 Long Gnarled Fingers reaching directly into the arcane blade halo ring!
    mb.add_sphere(
        "hand_l", "crimson", (0.278, -0.020, 0.716), 0.022, 6, 4,
        rect=r_hands[1], scale_xyz=(1.05, 0.74, 1.25),
    )
    l_finger_specs = [
        [(0.266, -0.020, 0.728), (0.234, -0.022, 0.768), (0.202, -0.022, 0.780)],  # thumb/index reaching left ring!
        [(0.274, -0.020, 0.736), (0.278, -0.022, 0.802), (0.258, -0.022, 0.848)],  # tall claw reaching upper-left ring!
        [(0.286, -0.020, 0.734), (0.318, -0.022, 0.798), (0.312, -0.022, 0.858)],  # tall claw reaching top ring!
        [(0.294, -0.020, 0.722), (0.336, -0.022, 0.758), (0.376, -0.022, 0.752)],  # outer claw reaching right ring!
    ]
    for fi, fpts in enumerate(l_finger_specs):
        mb.add_tube(f"finger_l_{fi}", "crimson", fpts, [0.008, 0.006, 0.0032], segs=5, rect=r_fingers[3 + fi], end_tip_sharp=True)

    # ------------------------------------------------------------------
    # 5. ARCANE SUMMONING HALO RING + 8 RADIANT OBSIDIAN DIAMOND BLADES
    #    Ring bridges all 8 blades cleanly to left claw fingers (contact_components == 1!)
    # ------------------------------------------------------------------
    halo_center = Vector((0.296, -0.022, 0.752))
    halo_r = 0.112
    mb.add_torus(
        "blade_ring", "halo_ring", center=halo_center,
        major_r=halo_r, minor_r=0.0042, major_segs=12, minor_segs=4,
        rot_euler=(math.pi * 0.5, 0.0, 0.0), rect=r_ring,
    )

    # 8 Razor-Sharp Faceted Diamond Blades radiating symmetrically around the left claw hand!
    for bi in range(8):
        # Angles matching quillon_hush.jpg radial starburst
        ang = math.radians(15.0 + bi * 45.0)
        dir_xz = Vector((math.cos(ang), 0.0, math.sin(ang)))
        # Inner tip overlaps halo_ring cleanly!
        blade_pos = halo_center + dir_xz * (halo_r + 0.044)
        # Local +Z points radially along dir_xz -> rotate around Y by (pi/2 - ang)
        rot_y = math.pi * 0.5 - ang
        mb.add_diamond(
            f"blade_{bi}", "blade", center=blade_pos,
            length_in=0.056, length_out=0.068, half_w=0.024, half_t=0.007,
            rot_euler=(0.0, rot_y, 0.0), rect=r_blades[bi],
        )

    # ------------------------------------------------------------------
    # 6. SPLAYED CROSSED CRIMSON LEGS + POINTED BLADE-FEET GROUNDED AT Z = 0
    # ------------------------------------------------------------------
    # Right Leg (-X thigh -> wide bony right knee -> crosses over to pointed left-side foot at Z=0!)
    leg_r_pts = [
        (-0.072, -0.004, 0.372),  # right hip
        (-0.155, -0.024, 0.405),  # splayed upper thigh
        (-0.228, -0.036, 0.422),  # wide bony right knee!
        (-0.212, -0.042, 0.365),  # knee bend (smooth turn!)
        (-0.130, -0.046, 0.275),  # crossed shin angling down-right
        (-0.045, -0.042, 0.175),  # ankle crossing in front of left shin
        ( 0.005, -0.032, 0.095),  # elongated pointed crimson blade-foot
        ( 0.032, -0.024, 0.018),  # sharp foot tip grounded at Z=0!
    ]
    leg_r_rads = [0.036, 0.032, 0.027, 0.025, 0.023, 0.020, 0.024, 0.005]
    mb.add_tube("leg_r", "crimson", leg_r_pts, leg_r_rads, segs=7, rect=r_legs[0], end_tip_sharp=True)

    # Left Leg (+X thigh -> wide bony left knee -> crosses behind to pointed right-side foot at Z=0!)
    leg_l_pts = [
        (-0.018,  0.008, 0.372),  # left hip
        ( 0.088, -0.004, 0.398),  # splayed upper thigh
        ( 0.184, -0.012, 0.408),  # wide bony left knee!
        ( 0.168, -0.006, 0.352),  # knee bend
        ( 0.068,  0.004, 0.268),  # crossed shin angling down-left
        (-0.048,  0.012, 0.178),  # ankle crossing behind right shin
        (-0.096,  0.016, 0.102),  # elongated pointed crimson blade-foot
        (-0.125,  0.018, 0.026),  # sharp foot tip near floor!
    ]
    leg_l_rads = [0.036, 0.032, 0.027, 0.025, 0.023, 0.020, 0.024, 0.005]
    mb.add_tube("leg_l", "crimson", leg_l_pts, leg_l_rads, segs=7, rect=r_legs[1], end_tip_sharp=True)

    # ------------------------------------------------------------------
    # Normalize: Z_min == 0.0, X/Y centered at 0.0, max_extent == 1.0
    # ------------------------------------------------------------------
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = 1.0 / max(max_x - min_x, max_y - min_y, max_z - min_z)

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4x1K PBR Texture Painter + 6px Gutter Dilation
# ---------------------------------------------------------------------------
def dilate_islands(img_arr: np.ndarray, mask: np.ndarray, iters: int = 6) -> np.ndarray:
    out = img_arr.copy()
    cur_mask = mask.copy()
    h, w = cur_mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(iters):
        grown = cur_mask.copy()
        new_vals = np.zeros_like(out, dtype=np.float32)
        counts = np.zeros((h, w), dtype=np.float32)
        for dy, dx in shifts:
            src_y0 = max(0, -dy); src_y1 = min(h, h - dy)
            src_x0 = max(0, -dx); src_x1 = min(w, w - dx)
            dst_y0 = max(0,  dy); dst_y1 = min(h, h + dy)
            dst_x0 = max(0,  dx); dst_x1 = min(w, w + dx)
            sm = cur_mask[src_y0:src_y1, src_x0:src_x1]
            fill_here = sm & (~cur_mask[dst_y0:dst_y1, dst_x0:dst_x1])
            if np.any(fill_here):
                sub_src = out[src_y0:src_y1, src_x0:src_x1]
                new_vals[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += sub_src[fill_here]
                counts[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += 1.0
                grown[dst_y0:dst_y1, dst_x0:dst_x1] |= fill_here
        upd = counts > 0.0
        if not np.any(upd):
            break
        out[upd] = new_vals[upd] / counts[upd, None]
        cur_mask = grown
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.16, 0.08, 0.10], dtype=np.float32)
    ao     = np.full((H, W), 1.0, dtype=np.float32)
    rough  = np.full((H, W), 0.55, dtype=np.float32)
    metal  = np.full((H, W), 0.05, dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)
    mask   = np.zeros((H, W), dtype=bool)

    # Signature Quillon Hush Palette (sRGB float)
    CRIMSON    = np.array([0.74, 0.21, 0.29], dtype=np.float32)  # velvety deep crimson-berry skin
    CRIMSON_HI = np.array([0.88, 0.36, 0.44], dtype=np.float32)  # warm rose brow/sinew highlight
    CRIMSON_DK = np.array([0.42, 0.09, 0.14], dtype=np.float32)  # deep burgundy crease shadow
    CHARCOAL   = np.array([0.14, 0.14, 0.155], dtype=np.float32) # matte draped charcoal cloth
    CHAR_HI    = np.array([0.24, 0.235, 0.255], dtype=np.float32)# worn fold highlight
    TONGUE_GY  = np.array([0.46, 0.49, 0.54], dtype=np.float32)  # glossy cool slate-grey tongue
    IRON_DK    = np.array([0.24, 0.25, 0.27], dtype=np.float32)  # matte dark gunmetal bangles
    PEWTER     = np.array([0.62, 0.62, 0.64], dtype=np.float32)  # brushed steel dog-tag
    BLADE_CORE = np.array([0.28, 0.30, 0.34], dtype=np.float32)  # obsidian-steel diamond center
    WHITE_GLOW = np.array([0.96, 0.98, 1.00], dtype=np.float32)  # blazing white-silver blade edge
    EYE_WHITE  = np.array([0.94, 0.92, 0.88], dtype=np.float32)  # deadpan sclera
    MOUTH_VOID = np.array([0.05, 0.02, 0.03], dtype=np.float32)  # dark open maw

    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * W)))
        x1 = min(W, int(math.ceil(r.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)))
        if x1 <= x0 or y1 <= y0:
            continue

        yy, xx = np.mgrid[y0:y1, x0:x1]
        u = np.clip(((xx + 0.5) / W - r.u0) / max(1e-6, (r.u1 - r.u0)), 0.0, 1.0)
        v = np.clip((1.0 - (yy + 0.5) / H - r.v0) / max(1e-6, (r.v1 - r.v0)), 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

        sub_c  = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        sub_ao = np.ones((y1 - y0, x1 - x0), dtype=np.float32)
        sub_r  = np.full((y1 - y0, x1 - x0), 0.50, dtype=np.float32)
        sub_m  = np.full((y1 - y0, x1 - x0), 0.05, dtype=np.float32)
        sub_h  = np.full((y1 - y0, x1 - x0), 0.50, dtype=np.float32)
        sub_e  = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        if r.role == "head":
            # Sphere UV: u=0.75 is dead-front (-Y)! v=0.50 is equator, v=0.98 top crown, v=0.02 chin!
            # Signed horizontal front offset fx in [-0.5, 0.5] centered at u=0.75
            fx = ((u - 0.75 + 0.5) % 1.0) - 0.5
            # Base velvety crimson-berry skin with sculpted brow furrow & cheek hollows
            pore = 0.018 * np.sin(u * 95.0 + v * 75.0) * np.cos(u * 48.0 - v * 62.0)
            brow_hi = np.exp(-(((v - 0.72) / 0.10) ** 2)) * np.exp(-((fx / 0.22) ** 2))
            sub_c[:] = CRIMSON + (CRIMSON_HI - CRIMSON) * (0.45 * brow_hi[..., None]) + pore[..., None]
            sub_r[:] = 0.44 + 0.06 * np.abs(pore * 15.0)
            sub_m[:] = 0.04
            sub_h[:] = 0.52 + 0.14 * brow_hi + pore

            # DEADPAN HALF-LIDDED HORIZONTAL EYES (wide slits around fx = +-0.095, v = 0.62)
            # Left eye (fx > 0) & Right eye (fx < 0)
            ex_r = (fx + 0.090) / 0.065
            ex_l = (fx - 0.090) / 0.065
            ey   = (v - 0.625) / 0.042
            # Half-lidded shape: flat drooping top lid at ey > 0.15, curved lower rim!
            in_eye_r = (ex_r * ex_r + ey * ey < 1.0) & (ey < 0.18)
            in_eye_l = (ex_l * ex_l + ey * ey < 1.0) & (ey < 0.18)
            in_eyes = in_eye_r | in_eye_l

            # Dark eyeliner crease & heavy crimson drooping upper eyelid!
            lid_r = (ex_r * ex_r + ((v - 0.652) / 0.036) ** 2 < 1.25) & (v > 0.630)
            lid_l = (ex_l * ex_l + ((v - 0.652) / 0.036) ** 2 < 1.25) & (v > 0.630)
            eyeliner_r = (np.abs(v - 0.632) < 0.008) & (np.abs(ex_r) < 1.05)
            eyeliner_l = (np.abs(v - 0.632) < 0.008) & (np.abs(ex_l) < 1.05)

            # Pupils peeking from right under the heavy straight upper eyelids!
            pup_r = ((fx + 0.088) ** 2 + (v - 0.622) ** 2) < (0.018 ** 2)
            pup_l = ((fx - 0.088) ** 2 + (v - 0.622) ** 2) < (0.018 ** 2)
            in_pupils = in_eyes & (pup_r | pup_l)

            sub_c = np.where((lid_r | lid_l)[..., None], CRIMSON_HI * 0.95, sub_c)
            sub_h = np.where(lid_r | lid_l, 0.72, sub_h)
            sub_c = np.where(in_eyes[..., None], EYE_WHITE, sub_c)
            sub_r = np.where(in_eyes, 0.18, sub_r)
            sub_c = np.where(in_pupils[..., None], MOUTH_VOID, sub_c)
            sub_c = np.where((eyeliner_r | eyeliner_l)[..., None], CRIMSON_DK * 0.55, sub_c)
            sub_h = np.where(eyeliner_r | eyeliner_l, 0.34, sub_h)

            # WIDE-OPEN GAPING OVAL FANG MOUTH (centered at fx=0, v in [0.22, 0.52])
            mx = fx / 0.056
            mz = (v - 0.37) / 0.145
            m_dist = np.sqrt(mx * mx + mz * mz)
            in_mouth = m_dist < 1.0
            lip_rim = (m_dist >= 0.94) & (m_dist < 1.18)

            # Sharp little white fangs lining the upper arch & lower corners of the gaping mouth!
            upper_fangs = in_mouth & (v > 0.445) & (v < 0.505) & (np.sin(fx * 195.0) > 0.25)
            lower_fangs = in_mouth & (v > 0.235) & (v < 0.285) & (np.sin(fx * 180.0 + 0.7) > 0.40)
            fangs = upper_fangs | lower_fangs

            sub_c = np.where(lip_rim[..., None], CRIMSON_DK * 0.85, sub_c)
            sub_c = np.where(in_mouth[..., None], MOUTH_VOID, sub_c)
            sub_ao = np.where(in_mouth, 0.25, sub_ao)
            sub_h = np.where(in_mouth, 0.22, sub_h)
            sub_c = np.where(fangs[..., None], EYE_WHITE, sub_c)
            sub_ao = np.where(fangs, 0.95, sub_ao)
            sub_r = np.where(fangs, 0.20, sub_r)

        elif r.role == "blade":
            # Razor-sharp obsidian-steel diamond blade with BLAZING WHITE-HOT GLOWING EDGES!
            # Front kite centered at (0.25, 0.44), Back kite centered at (0.75, 0.44)
            is_front = u < 0.50
            bx = np.where(is_front, np.abs(u - 0.25) / 0.21, np.abs(u - 0.75) / 0.21)
            bz = np.where(v >= 0.44, (v - 0.44) / 0.52, (0.44 - v) / 0.40)
            # Diamond boundary: bx + bz == 1.0!
            d_edge = bx + bz
            edge_glow = np.clip((d_edge - 0.72) / 0.14, 0.0, 1.0)
            # Subtle metallic bevel sheen down center ridge
            ridge = np.clip(1.0 - bx * 1.4, 0.0, 1.0)
            core_col = BLADE_CORE * (0.72 + 0.45 * ridge[..., None])
            sub_c = core_col * (1.0 - edge_glow[..., None]) + WHITE_GLOW * edge_glow[..., None]
            sub_e = WHITE_GLOW * (edge_glow[..., None] * 1.35)
            sub_r = 0.26 * (1.0 - edge_glow) + 0.12 * edge_glow
            sub_m = 0.75 * (1.0 - edge_glow) + 0.10 * edge_glow
            sub_h = 0.65 - 0.25 * bx + 0.15 * edge_glow

        elif r.role == "halo_ring":
            # Delicate glowing white-silver arcane summoning thread linking all 8 blades!
            sub_c[:] = WHITE_GLOW
            sub_e[:] = WHITE_GLOW * 1.15
            sub_r[:] = 0.16
            sub_m[:] = 0.20

        elif r.role == "charcoal":
            # Matte heavy draped charcoal-black linen cowl, crossed vest & loincloth
            weave = 0.5 + 0.5 * (np.sin(u * 110.0) * np.sin(v * 110.0))
            fold = 0.5 + 0.5 * np.sin(u * 18.0 + v * 12.0)
            sub_c[:] = CHARCOAL + (CHAR_HI - CHARCOAL) * (0.55 * fold[..., None]) + 0.02 * (weave[..., None] - 0.5)
            sub_r[:] = 0.78 + 0.12 * weave
            sub_m[:] = 0.03
            sub_ao[:] = 0.68 + 0.32 * fold
            sub_h[:] = 0.46 + 0.12 * fold + 0.06 * weave

        elif r.role == "tongue":
            # Glossy cool slate-grey sinuous tongue with central groove
            groove = np.exp(-(((u - 0.50) / 0.10) ** 2))
            sub_c[:] = TONGUE_GY * (0.78 + 0.28 * (1.0 - groove[..., None]))
            sub_r[:] = 0.22 + 0.08 * groove
            sub_m[:] = 0.05
            sub_h[:] = 0.55 - 0.14 * groove

        elif r.role == "iron":
            # Matte weathered dark-iron forearm bangles & wrist cord
            brushed = 0.5 + 0.5 * np.sin(u * 90.0)
            sub_c[:] = IRON_DK * (0.85 + 0.25 * brushed[..., None])
            sub_r[:] = 0.38 + 0.12 * (1.0 - brushed)
            sub_m[:] = 0.80
            sub_h[:] = 0.52 + 0.05 * brushed

        elif r.role == "pewter":
            # Brushed weathered steel dog-tag pendant with recessed border
            brushed = 0.5 + 0.5 * np.sin(v * 120.0 + u * 20.0)
            border = np.clip(np.minimum(np.minimum(u, 1.0 - u), np.minimum(v, 1.0 - v)) / 0.12, 0.55, 1.0)
            sub_c[:] = PEWTER * (0.86 + 0.18 * brushed[..., None]) * border[..., None]
            sub_r[:] = 0.34 + 0.12 * (1.0 - brushed)
            sub_m[:] = 0.85
            sub_h[:] = 0.50 + 0.08 * border

        else:  # "crimson" (sinewy crimson-berry neck, torso, limbs, hands, claw fingers)
            sinew = 0.5 + 0.5 * np.cos(u * 4.0 * math.pi)
            joint_ao = np.clip(0.72 + 0.28 * np.sin(v * math.pi), 0.65, 1.0)
            sub_c[:] = CRIMSON_DK * (1.0 - joint_ao[..., None]) + CRIMSON * joint_ao[..., None]
            sub_c += (CRIMSON_HI - CRIMSON) * (0.34 * sinew * joint_ao)[..., None]
            sub_r[:] = 0.42 + 0.08 * (1.0 - sinew)
            sub_m[:] = 0.04
            sub_ao[:] = joint_ao
            sub_h[:] = 0.50 + 0.06 * sinew

        albedo[y0:y1, x0:x1] = np.clip(sub_c, 0.0, 1.0)
        ao[y0:y1, x0:x1]     = np.clip(sub_ao, 0.20, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(sub_r, 0.12, 0.94)
        metal[y0:y1, x0:x1]  = np.clip(sub_m, 0.0, 0.90)
        height[y0:y1, x0:x1] = np.clip(sub_h, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(sub_e, 0.0, 1.0)

    # 6px Gutter Dilation across all PBR channels
    albedo_d = dilate_islands(albedo, mask, iters=6)
    orm_raw  = np.stack([ao, rough, metal], axis=-1)
    orm_d    = dilate_islands(orm_raw, mask, iters=6)
    height_d = dilate_islands(height[..., None], mask, iters=6)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.6)
    emiss_d  = dilate_islands(emiss, mask, iters=6)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_p   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_p      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_p   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_p = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_p)
    save_rgb(orm_d, orm_p)
    save_rgb(normal_d, normal_p)
    save_rgb(emiss_d, emissive_p)
    return albedo_p, orm_p, normal_p, emissive_p


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (4 x 1K packed PNGs, shared ORM for AO + MR)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Alpha"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(p: Path, colorspace: str):
        im = bpy.data.images.load(str(p), check_existing=False)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_grp.nodes.new("NodeGroupInput")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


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

    world = bpy.data.worlds.new("Quillon_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.50, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 185.0, 1.5, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 120.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 135.0, 1.7, (1.0, 0.96, 0.96))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 100.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="qh_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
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

    im_3q      = render_view("matched_3q", (-0.34, -1.86, 0.56), (0.0, 0.0, 0.49), lens=50.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    im_back_3q = render_view("side_back",  ( 1.38,  1.38, 0.62), (0.0, 0.0, 0.49), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, f"Could not find original {MODEL_ID} in loop.glb"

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
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location  = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    add_area_light("Shelf_Key",  (-0.5, -1.7, 1.65), (0.0, 0.0, 0.95), 145.0, 1.4, (1.0, 0.98, 0.96))
    add_area_light("Shelf_Fill", ( 1.4, -1.5, 1.35), (0.0, 0.0, 0.95),  90.0, 1.5, (0.94, 0.97, 1.0))
    add_area_light("Shelf_Top",  ( 0.0, -0.3, 1.72), (0.0, 0.0, 0.90),  75.0, 1.6, (1.0, 0.97, 0.94))

    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # 3. Compose 2x5 Proof Sheet (Color Top Row, Rec.709 Luma Bottom Row)
    PAD = 12
    HEADER_H = 74
    LABEL_H = 30
    SIDE_W = 36
    cols = 5
    W_ALL = SIDE_W + cols * PANEL + (cols + 1) * PAD
    H_ALL = HEADER_H + 2 * (LABEL_H + PANEL + PAD) + PAD

    sheet = Image.new("RGB", (W_ALL, H_ALL), (26, 20, 22))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_LOOP_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(38, 22, 26))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(214, 72, 92), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 240, 242), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(206, 198, 204), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (182, 54, 72) if not is_luma else (92, 92, 100)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(252, 246, 248, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(48, 30, 34))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(248, 236, 238), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(108, 72, 80), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(22, 16, 18), outline=(214, 72, 92), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(250, 244, 246), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_quillon_hush_mesh()
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=False,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_lights=False,
        export_cameras=False,
    )
    print(f"Exported GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    # Run all 3 mandatory validators
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    print("=== check-sculpt.mjs ===")
    print(cs.stdout.strip())
    if cs.returncode != 0:
        print(cs.stderr, file=sys.stderr)
        sys.exit(cs.returncode)

    cv = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True)
    print("=== check-vendor-mesh.mjs ===")
    print(cv.stdout.strip())
    if cv.returncode != 0:
        print(cv.stderr, file=sys.stderr)
        sys.exit(cv.returncode)

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True,
    )
    print("=== neon_preflight.py ===")
    print(pf.stdout.strip())
    if pf.stderr.strip():
        print(pf.stderr.strip(), file=sys.stderr)
    raw_json = pf.stdout[pf.stdout.index("{"):]
    preflight_data = json.loads(raw_json)
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Write metrics.json from re-imported GLB metrics
    tri_count = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": glb_path.stat().st_size,
        "check_sculpt_mjs": {
            "exit_code": cs.returncode,
            "stdout": [line for line in cs.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv.returncode,
            "stdout": [line for line in cv.stdout.strip().splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_loop_triangles": ORIGINAL_LOOP_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round(100.0 * (1.0 - tri_count / ORIGINAL_LOOP_TRIS), 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_data.get("all_passed", False):
        print("ERROR: neon_preflight.py failed one or more checks!", file=sys.stderr)
        sys.exit(2)

    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
