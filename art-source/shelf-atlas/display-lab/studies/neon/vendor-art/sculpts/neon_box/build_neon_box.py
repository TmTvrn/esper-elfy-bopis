#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Buzzglow (neon_box, Gallery #6, Bit Parade)
"Spiral tube eyes and a trailing plug suit the charging dock"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for neon_box:
  - Target budget: ~2,200-3,600 tris (vs 3,914 packed tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_NeonBox), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "neon_box"
  - Extras: {"model": "neon_box", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to neon_box.jpg & collectibles.glb shelf footprint (~0.96 W x 0.35 D x 1.00 H):
      1. Weathered dark gunmetal industrial steel open-cage frame (staggered non-coincident
         rails for 100% watertight manifold joints!) with copper-worn bevels, corner hex bolts,
         recessed dark satin front/back electronics plates, solid chassis floor plate, side
         junction box, and looping internal red & black power wires
      2. Iconic 3D glowing neon face: huge electric-cyan spiral tube left eye, smaller half-lit
         flickering teal spiral right eye with upper cyan arc, and hot-pink zigzag neon mouth
         held by dark metal brackets (with baked neon light spill on the dark faceplate!)
      3. Pair of blazing electric-yellow lightning-bolt neon antennae with metal clamp collars
         and feeder wires looping into the open top cage
      4. Gracefully arching black rubber power cord tail (+X) with steel clamp bands, riveted
         beveled plug housing, and 2 metallic gold prongs with warm charged tip glow
      5. Angular knee-bent robot legs bolted into the bottom chassis with hinge pucks and
         flat-soled (Z=0.0) boots wrapped with blazing electric-cyan LED toe strips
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/neon_box"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/neon_box.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "neon_box"
ASSET_NAME = "neon_box"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_NeonBox"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 3914
ORIG_DIMS_BLENDER = [0.9605, 0.3541, 1.0]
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


def round_polyline_corners(pts: list[Vector], radius: float, arc_steps: int = 3) -> list[Vector]:
    """
    Replace sharp polyline corners with smooth circular-arc fillets of radius >= 2.2 * tube_r
    so parallel-transport bent-glass neon tubes have ZERO self-intersections and ZERO opposing normals!
    """
    out = [pts[0].copy()]
    for i in range(1, len(pts) - 1):
        p_prev, p_cur, p_next = pts[i - 1], pts[i], pts[i + 1]
        v1 = p_prev - p_cur
        v2 = p_next - p_cur
        l1, l2 = v1.length, v2.length
        d1, d2 = v1 / l1, v2 / l2
        r_use = min(radius, l1 * 0.44, l2 * 0.44)
        p_in = p_cur + d1 * r_use
        p_out = p_cur + d2 * r_use
        for k in range(arc_steps + 1):
            t = k / arc_steps
            q = (1 - t) ** 2 * p_in + 2 * (1 - t) * t * p_cur + t ** 2 * p_out
            if (q - out[-1]).length > 1e-4:
                out.append(q)
    if (pts[-1] - out[-1]).length > 1e-4:
        out.append(pts[-1].copy())
    return out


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

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_mat: Matrix = None, front_hero_uv: bool = False):
        c = Vector(center)
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        R = rot_mat if rot_mat is not None else Matrix.Identity(3)

        corners_local = [
            Vector((-hx, -hy, -hz)),
            Vector((+hx, -hy, -hz)),
            Vector((+hx, -hy, +hz)),
            Vector((-hx, -hy, +hz)),
            Vector((-hx, +hy, -hz)),
            Vector((+hx, +hy, -hz)),
            Vector((+hx, +hy, +hz)),
            Vector((-hx, +hy, +hz)),
        ]
        verts = [c + (R @ p) for p in corners_local]

        quads = [
            (0, 1, 2, 3),  # front (-Y)
            (5, 4, 7, 6),  # back (+Y)
            (1, 5, 6, 2),  # right (+X)
            (4, 0, 3, 7),  # left (-X)
            (3, 2, 6, 7),  # top (+Z)
            (4, 5, 1, 0),  # bottom (-Z)
        ]

        tris, uvs = [], []
        if front_hero_uv:
            uv_boxes = [(0.02, 0.18, 0.98, 0.98)]
            for fi in range(5):
                u0 = 0.02 + fi * 0.192 + 0.005
                u1 = 0.02 + (fi + 1) * 0.192 - 0.005
                uv_boxes.append((u0, 0.02, u1, 0.14))
        else:
            uv_boxes = []
            for fi in range(6):
                col = fi % 3
                row = fi // 3
                u0 = 0.02 + col * 0.32 + 0.012
                u1 = 0.02 + (col + 1) * 0.32 - 0.012
                v0 = 0.02 + row * 0.48 + 0.018
                v1 = 0.02 + (row + 1) * 0.48 - 0.018
                uv_boxes.append((u0, v0, u1, v1))

        for (a, b, cc, d), (u0, v0, u1, v1) in zip(quads, uv_boxes):
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_beveled_bar(self, name: str, role: str, p_start, p_end,
                        wx: float, wy: float, rect: AtlasRect,
                        up_hint=(0.0, -1.0, 0.0), chamfer: float = 0.22):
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
            ( 1.0, -c), ( 1.0,  c), ( c,  1.0), (-c,  1.0),
            (-1.0,  c), (-1.0, -c), (-c, -1.0), ( c, -1.0),
        ]
        ring_defs = [(0.00, 0.84), (0.08, 1.00), (0.92, 1.00), (1.00, 0.84)]

        verts = []
        v_s = len(verts); verts.append(ps - t * min(0.004, length * 0.04))
        v_e = len(verts); verts.append(pe + t * min(0.004, length * 0.04))

        rings = []
        for frac, sc in ring_defs:
            center = ps + t * (length * frac)
            row = []
            for px, py in prof:
                row.append(len(verts))
                verts.append(center + x_ax * (px * wx * sc) + y_ax * (py * wy * sc))
            rings.append(row)

        tris, uvs = [], []
        r0 = rings[0]
        for s in range(8):
            sn = (s + 1) % 8
            p_a, p_b = prof[s], prof[sn]
            tris.append((v_s, r0[sn], r0[s]))
            uvs.append(((0.26, 0.83), (0.26 + 0.12 * p_b[0], 0.83 + 0.12 * p_b[1]), (0.26 + 0.12 * p_a[0], 0.83 + 0.12 * p_a[1])))

        v_vals = [0.03, 0.14, 0.55, 0.66]
        for k in range(3):
            ra, rb = rings[k], rings[k + 1]
            va, vb = v_vals[k], v_vals[k + 1]
            for s in range(8):
                sn = (s + 1) % 8
                u0 = 0.02 + 0.96 * (s / 8.0)
                u1 = 0.02 + 0.96 * ((s + 1) / 8.0)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        rl = rings[-1]
        for s in range(8):
            sn = (s + 1) % 8
            p_a, p_b = prof[s], prof[sn]
            tris.append((rl[s], rl[sn], v_e))
            uvs.append(((0.74 + 0.12 * p_a[0], 0.83 + 0.12 * p_a[1]), (0.74 + 0.12 * p_b[0], 0.83 + 0.12 * p_b[1]), (0.74, 0.83)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_cylinder(self, name: str, role: str, p_start, p_end, radius: float,
                     segs: int, rect: AtlasRect, smooth_side: bool = False):
        ps = Vector(p_start)
        pe = Vector(p_end)
        axis = pe - ps
        length = axis.length
        t = axis.normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = (ref - t * ref.dot(t)).normalized()
        v_ax = t.cross(u_ax).normalized()

        ring_defs = [(0.00, 0.82), (0.10, 1.00), (0.90, 1.00), (1.00, 0.82)]
        verts = []
        v_s = len(verts); verts.append(ps - t * min(0.003, length * 0.05))
        v_e = len(verts); verts.append(pe + t * min(0.003, length * 0.05))

        rings = []
        for frac, sc in ring_defs:
            c = ps + t * (length * frac)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(c + (u_ax * math.cos(th) + v_ax * math.sin(th)) * (radius * sc))
            rings.append(row)

        tris, uvs, smooth = [], [], []
        r0 = rings[0]
        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * sn / segs
            tris.append((v_s, r0[sn], r0[s]))
            uvs.append(((0.26, 0.84), (0.26 + 0.11 * math.cos(th1), 0.84 + 0.11 * math.sin(th1)),
                        (0.26 + 0.11 * math.cos(th0), 0.84 + 0.11 * math.sin(th0))))
            smooth.append(False)

        v_vals = [0.03, 0.14, 0.56, 0.67]
        for k in range(3):
            ra, rb = rings[k], rings[k + 1]
            va, vb = v_vals[k], v_vals[k + 1]
            sm_flag = smooth_side if k == 1 else False
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb))); smooth.append(sm_flag)
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb))); smooth.append(sm_flag)

        rl = rings[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * sn / segs
            tris.append((rl[s], rl[sn], v_e))
            uvs.append(((0.74 + 0.11 * math.cos(th0), 0.84 + 0.11 * math.sin(th0)),
                        (0.74 + 0.11 * math.cos(th1), 0.84 + 0.11 * math.sin(th1)), (0.74, 0.84)))
            smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radius: float,
                 segs: int, rect: AtlasRect, smooth: bool = True):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        assert n_pts >= 2

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                # Angle-bisector tangent prevents pinch on bent corners!
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        ref = Vector((0.0, -1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((0.0, 0.0, 1.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, _ = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (rot @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts = []
        rings_idx = []

        t_s, n_s, b_s = frames[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (radius * 0.92))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (radius * 0.52) + (n_s * math.cos(th) + b_s * math.sin(th)) * (radius * 0.72)
            mid_s.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * radius
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (radius * 0.52) + (n_e * math.cos(th) + b_e * math.sin(th)) * (radius * 0.72)
            mid_e.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (radius * 0.92))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0 = 0.02 + 0.96 * (j / segs)
            v1 = 0.02 + 0.96 * ((j + 1) / segs)
            vm = 0.5 * (v0 + v1)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua = 0.02 + 0.96 * ((r + 1) / total_steps)
            ub = 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0 = 0.02 + 0.96 * (j / segs)
                v1 = 0.02 + 0.96 * ((j + 1) / segs)
                a0, a1 = ra[j], ra[jn]
                b0, b1 = rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0 = 0.02 + 0.96 * (j / segs)
            v1 = 0.02 + 0.96 * ((j + 1) / segs)
            vm = 0.5 * (v0 + v1)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_robot_boot(self, name: str, center_xy, yaw_rad: float, width: float,
                       len_back: float, len_front: float, h_heel: float, h_toe: float,
                       rect: AtlasRect):
        cx, cy = center_xy
        cz_r, sz_r = math.cos(yaw_rad), math.sin(yaw_rad)

        def to_w(lx, ly, lz):
            return Vector((cx + lx * cz_r - ly * sz_r, cy + lx * sz_r + ly * cz_r, lz))

        def ring_pts(hw, yb, yf, z_b, z_f, ch=0.20):
            y0, y1 = -yf, +yb
            dy = y1 - y0
            return [
                ( hw * (1 - ch), y0,           z_f),
                ( hw,            y0 + dy * ch, z_f + (z_b - z_f) * 0.2),
                ( hw,            y1 - dy * ch, z_b - (z_b - z_f) * 0.1),
                ( hw * (1 - ch), y1,           z_b),
                (-hw * (1 - ch), y1,           z_b),
                (-hw,            y1 - dy * ch, z_b - (z_b - z_f) * 0.1),
                (-hw,            y0 + dy * ch, z_f + (z_b - z_f) * 0.2),
                (-hw * (1 - ch), y0,           z_f),
            ]

        hw = width * 0.5
        p_bot = ring_pts(hw * 0.98, len_back * 0.98, len_front * 1.00, 0.000, 0.000)
        p_lo  = ring_pts(hw * 1.02, len_back * 0.98, len_front * 1.02, h_heel * 0.45, h_toe * 0.48)
        p_hi  = ring_pts(hw * 1.00, len_back * 0.95, len_front * 0.98, h_heel * 0.78, h_toe * 0.86)
        p_top = ring_pts(hw * 0.76, len_back * 0.78, len_front * 0.74, h_heel, h_toe + 0.012)

        verts = []
        v_bot_c = len(verts); verts.append(to_w(0.0, 0.5 * (len_back - len_front), 0.000))
        v_top_c = len(verts); verts.append(to_w(0.0, 0.5 * (len_back - len_front) * 0.5, 0.55 * h_heel + 0.45 * h_toe + 0.012))

        r_bot = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_bot])
        r_lo  = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_lo])
        r_hi  = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_hi])
        r_top = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_top])

        tris, uvs = [], []
        loops = [r_bot, r_lo, r_hi, r_top]
        v_lv = [0.04, 0.24, 0.44, 0.64]
        for k in range(3):
            ra, rb = loops[k], loops[k + 1]
            va, vb = v_lv[k], v_lv[k + 1]
            for s in range(8):
                sn = (s + 1) % 8
                u0 = 0.02 + 0.96 * (s / 8.0)
                u1 = 0.02 + 0.96 * ((s + 1) / 8.0)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        for s in range(8):
            sn = (s + 1) % 8
            th0, th1 = 2.0 * math.pi * s / 8.0, 2.0 * math.pi * sn / 8.0
            tris.append((v_top_c, r_top[s], r_top[sn]))
            uvs.append(((0.28, 0.82), (0.28 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0)),
                        (0.28 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1))))

        for s in range(8):
            sn = (s + 1) % 8
            th0, th1 = 2.0 * math.pi * s / 8.0, 2.0 * math.pi * sn / 8.0
            tris.append((v_bot_c, r_bot[sn], r_bot[s]))
            uvs.append(((0.74, 0.82), (0.74 + 0.12 * math.cos(th1), 0.82 + 0.12 * math.sin(th1)),
                        (0.74 + 0.12 * math.cos(th0), 0.82 + 0.12 * math.sin(th0))))

        self._add_shell(name, "robot_boot", verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Buzzglow (neon_box) Geometry + Deterministic Atlas Rects
# ---------------------------------------------------------------------------
def build_neon_box_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, 0 Overlaps) ===
    r_faceplate = reg(AtlasRect("faceplate",   "faceplate",   0.012, 0.560, 0.485, 0.988))
    r_backplate = reg(AtlasRect("backplate",   "backplate",   0.500, 0.650, 0.820, 0.988))
    r_eye_cyan  = reg(AtlasRect("eye_cyan",    "neon_cyan",   0.835, 0.860, 0.988, 0.988))
    r_eye_teal  = reg(AtlasRect("eye_teal",    "neon_teal",   0.835, 0.720, 0.988, 0.848))
    r_mouth_pnk = reg(AtlasRect("mouth_pink",  "neon_pink",   0.835, 0.580, 0.988, 0.708))
    r_ant_l     = reg(AtlasRect("ant_l",       "neon_yellow", 0.500, 0.555, 0.660, 0.638))
    r_ant_r     = reg(AtlasRect("ant_r",       "neon_yellow", 0.670, 0.555, 0.825, 0.638))

    r_cord      = reg(AtlasRect("power_cord",  "rubber_cord", 0.012, 0.440, 0.240, 0.545))
    r_plug_body = reg(AtlasRect("plug_body",   "gunmetal",    0.252, 0.440, 0.420, 0.545, {"rivets": True}))
    r_prong_1   = reg(AtlasRect("prong_1",     "gold_prong",  0.432, 0.498, 0.545, 0.545))
    r_prong_2   = reg(AtlasRect("prong_2",     "gold_prong",  0.432, 0.440, 0.545, 0.488))
    r_boot_l    = reg(AtlasRect("boot_l",      "robot_boot",  0.558, 0.440, 0.768, 0.545))
    r_boot_r    = reg(AtlasRect("boot_r",      "robot_boot",  0.780, 0.440, 0.988, 0.545))

    # Bottom band: Grid of 40 cells (10 cols x 4 rows) for all steel rails, floor chassis,
    # corner hex bolts, brackets, clamps, wires, and legs!
    part_rects = build_grid_rects(
        "part", "gunmetal", 40, cols=10, rows=4,
        u0=0.012, v0=0.012, u1=0.988, v1=0.428, pad=0.003,
    )
    for r in part_rects:
        atlas.append(r)
    part_idx = 0

    def next_part(role="gunmetal", meta=None):
        nonlocal part_idx
        r = part_rects[part_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        part_idx += 1
        return r

    # -----------------------------------------------------------------------
    # Head Cage Transform: jaunty slight roll tilt matching neon_box.jpg!
    # -----------------------------------------------------------------------
    HEAD_CTR = Vector((-0.070, 0.005, 0.485))
    HEAD_ROT = Euler((0.0, math.radians(-8.5), 0.0), "XYZ").to_matrix()

    def H(lx, ly, lz) -> Vector:
        return HEAD_CTR + (HEAD_ROT @ Vector((lx, ly, lz)))

    # Chunkier head box proportions matching neon_box.jpg: W = 0.56, D = 0.27, H = 0.44
    HW, HD, HH = 0.280, 0.135, 0.220
    # STAGGERED rail cross-sections so NO two rails ever share coincident vertices/edges at 1e-5 welding!
    # Horizontal rails: 0.042 thick; Vertical rails: 0.036 thick; Depth tie-bars: 0.030 thick!
    RH, RV, RD = 0.042, 0.036, 0.030

    # 1. OPEN INDUSTRIAL STEEL CAGE (12 watertight non-coincident beams + floor chassis + front/back plates!)
    # Front 4 frame rails (Y = -HD)
    mb.add_box("rail_f_top", "gunmetal", H(0, -HD, +HH), (2 * HW + RH, RH, RH), next_part("steel_rail", {"bolts": True}), rot_mat=HEAD_ROT)
    mb.add_box("rail_f_bot", "gunmetal", H(0, -HD, -HH), (2 * HW + RH, RH, RH), next_part("steel_rail", {"bolts": True}), rot_mat=HEAD_ROT)
    mb.add_box("rail_f_l",   "gunmetal", H(-HW, -HD, 0), (RV, RV, 2 * HH + 0.012), next_part("steel_rail"), rot_mat=HEAD_ROT)
    mb.add_box("rail_f_r",   "gunmetal", H(+HW, -HD, 0), (RV, RV, 2 * HH + 0.012), next_part("steel_rail"), rot_mat=HEAD_ROT)

    # Back 4 frame rails (Y = +HD)
    mb.add_box("rail_b_top", "gunmetal", H(0, +HD, +HH), (2 * HW + RH, RH, RH), next_part("steel_rail"), rot_mat=HEAD_ROT)
    mb.add_box("rail_b_bot", "gunmetal", H(0, +HD, -HH), (2 * HW + RH, RH, RH), next_part("steel_rail"), rot_mat=HEAD_ROT)
    mb.add_box("rail_b_l",   "gunmetal", H(-HW, +HD, 0), (RV, RV, 2 * HH + 0.012), next_part("steel_rail"), rot_mat=HEAD_ROT)
    mb.add_box("rail_b_r",   "gunmetal", H(+HW, +HD, 0), (RV, RV, 2 * HH + 0.012), next_part("steel_rail"), rot_mat=HEAD_ROT)

    # 4 Depth Corner Tie-Bars (leaving TOP and LEFT/RIGHT SIDES visibly OPEN!)
    for tag, sx, sz in [("tl", -HW, +HH), ("tr", +HW, +HH), ("bl", -HW, -HH), ("br", +HW, -HH)]:
        mb.add_box(f"rail_d_{tag}", "gunmetal", H(sx, 0, sz), (RD, 2 * HD + 0.010, RD), next_part("steel_rail"), rot_mat=HEAD_ROT)

    # Solid bottom chassis plate spanning between front & back bottom rails (anchors BOTH legs solidly!)
    mb.add_box("chassis_floor", "gunmetal", H(0, 0, -HH + 0.004), (2 * HW - 0.014, 2 * HD - 0.004, 0.026),
               next_part("gunmetal"), rot_mat=HEAD_ROT)

    # Recessed dark satin front mounting plate + rear electronics backing plate (rotated 180 deg Z so vents & hazard badge face +Y back!)
    mb.add_box("faceplate", "faceplate", H(0, -HD + 0.024, 0), (2 * HW - 0.016, 0.024, 2 * HH - 0.016),
               r_faceplate, rot_mat=HEAD_ROT, front_hero_uv=True)
    BACK_ROT = HEAD_ROT @ Matrix.Rotation(math.pi, 3, "Z")
    mb.add_box("backplate", "backplate", H(0, +HD - 0.016, -0.012), (2 * HW - 0.016, 0.024, 2 * HH - 0.044),
               r_backplate, rot_mat=BACK_ROT, front_hero_uv=True)

    # 4 Proud Front Corner Hex Bolts (matching neon_box.jpg's iconic bolted industrial sign bezel!)
    for btag, sx, sz in [("bolt_tl", -HW + 0.004, +HH - 0.002), ("bolt_tr", +HW - 0.004, +HH - 0.002),
                         ("bolt_bl", -HW + 0.004, -HH + 0.002), ("bolt_br", +HW - 0.004, -HH + 0.002)]:
        mb.add_cylinder(btag, "steel_clamp", H(sx, -HD - 0.012, sz), H(sx, -HD - 0.032, sz),
                        radius=0.015, segs=6, rect=next_part("steel_clamp"))

    # Side Junction Box mounted cleanly on right-side bay (+HW) with bridge into right vertical rail
    mb.add_box("junction_box", "gunmetal", H(+HW + 0.006, 0.005, 0.005), (0.052, 0.102, 0.125),
               next_part("gunmetal", {"rivets": True}), rot_mat=HEAD_ROT)

    # 2. ICONIC GLOWING 3D SPIRAL NEON TUBE EYES + JAGGED HOT-PINK NEON MOUTH!
    # Left Eye (-X): HUGE blazing electric-cyan 2.15-turn smooth circular spiral neon tube (31 pts)!
    eyel_r_tube = 0.0145
    eyel_pts = []
    for k in range(31):
        t_sp = k / 30.0
        ang = math.radians(15.0) + t_sp * (2.15 * 2.0 * math.pi)
        rr = 0.026 + 0.088 * t_sp
        lx = -0.108 + rr * math.cos(ang)
        lz = +0.062 + rr * math.sin(ang)
        eyel_pts.append(H(lx, -HD - 0.016, lz))
    mb.add_tube("eye_cyan", "neon_cyan", eyel_pts, radius=eyel_r_tube, segs=6, rect=r_eye_cyan, smooth=True)

    # Right Eye (+X): SMALLER half-dimmed flickering teal 1.95-turn spiral neon tube (27 pts)!
    eyer_r_tube = 0.0122
    eyer_pts = []
    for k in range(27):
        t_sp = k / 26.0
        ang = math.radians(-110.0) + t_sp * (1.95 * 2.0 * math.pi)
        rr = 0.022 + 0.066 * t_sp
        lx = +0.122 + rr * math.cos(ang)
        lz = +0.050 + rr * math.sin(ang)
        eyer_pts.append(H(lx, -HD - 0.015, lz))
    mb.add_tube("eye_teal", "neon_teal", eyer_pts, radius=eyer_r_tube, segs=6, rect=r_eye_teal, smooth=True)

    # Zigzag Hot-Pink / Magenta Neon Mouth — clean open-angle bends + r=0.044 fillets (tube_r=0.0115) -> 0 crossings & 0 opposing normals!
    mouth_raw = [
        H(-0.236, -HD - 0.016, -0.072),
        H(-0.194, -HD - 0.016, -0.028),
        H(-0.146, -HD - 0.016, -0.148),
        H(-0.070, -HD - 0.016, -0.064),
        H(-0.002, -HD - 0.016, -0.152),
        H(+0.074, -HD - 0.016, -0.068),
        H(+0.138, -HD - 0.016, -0.146),
        H(+0.200, -HD - 0.016, -0.058),
        H(+0.236, -HD - 0.016, -0.098),
    ]
    mouth_pts = round_polyline_corners(mouth_raw, radius=0.044, arc_steps=2)
    mb.add_tube("mouth_pink", "neon_pink", mouth_pts, radius=0.0115, segs=6, rect=r_mouth_pnk, smooth=True)

    # Dark steel mounting brackets securing neon eyes & mouth firmly to faceplate!
    for btag, lx, lz, bw, bh in [
        ("brk_el_l", -0.208, +0.058, 0.034, 0.026),
        ("brk_el_r", -0.004, +0.058, 0.034, 0.026),
        ("brk_er_b", +0.122, -0.022, 0.026, 0.036),
        ("brk_m_l",  -0.146, -0.160, 0.028, 0.092),
        ("brk_m_r",  +0.138, -0.160, 0.028, 0.092),
    ]:
        mb.add_box(btag, "gunmetal", H(lx, -HD + 0.002, lz), (bw, 0.052, bh), next_part("steel_clamp"), rot_mat=HEAD_ROT)

    # 3. PAIR OF BLAZING ELECTRIC-YELLOW LIGHTNING-BOLT NEON ANTENNAE HORNS!
    mb.add_box("ant_sock_l", "gunmetal", H(-0.165, -HD + 0.015, +HH + 0.018), (0.056, 0.048, 0.036),
               next_part("gunmetal", {"rivets": True}), rot_mat=HEAD_ROT)
    mb.add_box("ant_sock_r", "gunmetal", H(+0.155, -HD + 0.015, +HH + 0.018), (0.056, 0.048, 0.036),
               next_part("gunmetal", {"rivets": True}), rot_mat=HEAD_ROT)

    # Left Yellow Lightning-Bolt Antenna ('<' bend, bold chunky neon tube matching neon_box.jpg!)
    ant_l_raw = [
        H(-0.165, -HD + 0.015, +HH + 0.006),
        H(-0.165, -HD + 0.012, +HH + 0.056),
        H(-0.252, -HD + 0.010, +HH + 0.126),
        H(-0.118, -HD + 0.005, +HH + 0.232),
    ]
    ant_l_pts = round_polyline_corners(ant_l_raw, radius=0.040, arc_steps=3)
    mb.add_tube("ant_l", "neon_yellow", ant_l_pts, radius=0.021, segs=7, rect=r_ant_l, smooth=True)
    mb.add_cylinder("ant_clamp_l", "steel_clamp", ant_l_pts[-2].lerp(ant_l_pts[-1], 0.45),
                    ant_l_pts[-2].lerp(ant_l_pts[-1], 0.65), radius=0.027, segs=8, rect=next_part("steel_clamp"))

    # Right Yellow Lightning-Bolt Antenna ('Z' bend matching neon_box.jpg!)
    ant_r_raw = [
        H(+0.155, -HD + 0.015, +HH + 0.006),
        H(+0.155, -HD + 0.012, +HH + 0.080),
        H(+0.292, -HD + 0.010, +HH + 0.112),
        H(+0.224, -HD + 0.005, +HH + 0.232),
    ]
    ant_r_pts = round_polyline_corners(ant_r_raw, radius=0.040, arc_steps=3)
    mb.add_tube("ant_r", "neon_yellow", ant_r_pts, radius=0.021, segs=7, rect=r_ant_r, smooth=True)
    mb.add_cylinder("ant_clamp_r", "steel_clamp", ant_r_pts[-2].lerp(ant_r_pts[-1], 0.42),
                    ant_r_pts[-2].lerp(ant_r_pts[-1], 0.62), radius=0.027, segs=8, rect=next_part("steel_clamp"))

    # 4. INTERNAL RED & BLACK POWER WIRES LOOPING THROUGH OPEN TOP & RIGHT CAGE!
    wire_l_blk = [
        ant_l_pts[-2].lerp(ant_l_pts[-1], 0.52),
        H(-0.175, -0.055, +HH + 0.080),
        H(-0.085, +0.018, +HH + 0.016),
        H(+0.065, +0.032, +HH - 0.016),
        H(+0.205, +0.012, +HH - 0.020),
        H(+HW,    +0.006, +0.038),
    ]
    mb.add_tube("wire_top_blk", "wire_black", wire_l_blk, radius=0.009, segs=5, rect=next_part("wire_black"), smooth=True)

    wire_top_red = [
        H(-0.165, -HD + 0.038, +HH - 0.010),
        H(-0.040, +0.000,      +HH + 0.018),
        H(+0.120, -0.022,      +HH - 0.008),
        H(+0.240, +0.018,      +HH - 0.016),
        H(+HW + 0.008, +0.020, +0.044),
    ]
    mb.add_tube("wire_top_red", "wire_red", wire_top_red, radius=0.009, segs=5, rect=next_part("wire_red"), smooth=True)

    wire_side_red = [
        H(+HW + 0.008, -0.022, -0.035),
        H(+HW + 0.016, -0.044, -0.125),
        H(+HW - 0.025, -0.022, -HH + 0.010),
    ]
    mb.add_tube("wire_side_red", "wire_red", wire_side_red, radius=0.009, segs=5, rect=next_part("wire_red"), smooth=True)

    wire_side_blk = [
        H(+HW + 0.008, +0.024, -0.035),
        H(+HW + 0.018, +0.046, -0.125),
        H(+HW - 0.020, +0.024, -HH + 0.010),
    ]
    mb.add_tube("wire_side_blk", "wire_black", wire_side_blk, radius=0.009, segs=5, rect=next_part("wire_black"), smooth=True)

    # 5. GRACEFUL ARCHING TRAILING POWER CORD (+X), CLAMP BANDS, PLUG & 2 METALLIC GOLD PRONGS!
    cord_pts = [
        H(+HW - 0.015, +0.030, -0.155),
        Vector((0.268, 0.028, 0.305)),
        Vector((0.342, 0.022, 0.376)),
        Vector((0.415, 0.014, 0.414)),
        Vector((0.480, 0.006, 0.394)),
        Vector((0.514, -0.002, 0.338)),
        Vector((0.512, -0.010, 0.276)),
        Vector((0.486, -0.018, 0.226)),
    ]
    mb.add_tube("power_cord", "rubber_cord", cord_pts, radius=0.022, segs=7, rect=r_cord, smooth=True)

    mb.add_cylinder("cord_clamp_1", "steel_clamp", cord_pts[2].lerp(cord_pts[3], 0.32),
                    cord_pts[2].lerp(cord_pts[3], 0.68), radius=0.028, segs=8, rect=next_part("steel_clamp"))
    mb.add_cylinder("cord_clamp_2", "steel_clamp", cord_pts[5].lerp(cord_pts[6], 0.32),
                    cord_pts[5].lerp(cord_pts[6], 0.68), radius=0.028, segs=8, rect=next_part("steel_clamp"))

    plug_dir = Vector((-0.52, -0.18, -0.84)).normalized()
    plug_start = cord_pts[-1] - plug_dir * 0.020
    plug_end   = plug_start + plug_dir * 0.104
    mb.add_beveled_bar("plug_body", "gunmetal", plug_start, plug_end,
                       wx=0.062, wy=0.048, rect=r_plug_body, up_hint=(0.0, -1.0, 0.0), chamfer=0.18)

    p_up = (Vector((0.0, -1.0, 0.0)) - plug_dir * Vector((0.0, -1.0, 0.0)).dot(plug_dir)).normalized()
    p_side = p_up.cross(plug_dir).normalized()
    for ptag, sgn, prect in [("prong_1", -1.0, r_prong_1), ("prong_2", +1.0, r_prong_2)]:
        pr_base = plug_end - plug_dir * 0.016 + p_side * (sgn * 0.026)
        pr_tip  = pr_base + plug_dir * 0.084
        mb.add_cylinder(ptag, "gold_prong", pr_base, pr_tip, radius=0.0125, segs=8, rect=prect, smooth_side=False)

    # 6. ANGULAR KNEE-BENT ROBOT LEGS ROOTED FIRMLY IN CHASSIS FLOOR + CYAN-TRIMMED BOOTS!
    # Both knees angle playfully in the iconic neon_box.jpg leaning stride!
    l_hip   = H(-0.165, -0.005, -HH + 0.022)  # firmly buried inside chassis_floor!
    l_knee  = Vector((-0.295,  0.024, 0.175))
    l_ankle = Vector((-0.215, -0.012, 0.068))

    r_hip   = H(+0.140, -0.005, -HH + 0.022)  # firmly buried inside chassis_floor!
    r_knee  = Vector(( 0.145,  0.026, 0.168))
    r_ankle = Vector(( 0.062, -0.018, 0.066))

    mb.add_beveled_bar("leg_l_thigh", "gunmetal", l_hip, l_knee, wx=0.030, wy=0.026, rect=next_part("gunmetal"))
    mb.add_beveled_bar("leg_l_shin",  "gunmetal", l_knee + Vector((0.008, -0.006, 0.012)), l_ankle,
                       wx=0.028, wy=0.025, rect=next_part("gunmetal"))
    mb.add_cylinder("hinge_l", "steel_clamp", l_ankle + Vector((-0.036, 0.0, 0.008)),
                    l_ankle + Vector((+0.036, 0.0, 0.008)), radius=0.026, segs=8, rect=next_part("steel_clamp"))
    mb.add_robot_boot("boot_l", center_xy=(-0.222, -0.050), yaw_rad=math.radians(14.0),
                      width=0.112, len_back=0.070, len_front=0.104, h_heel=0.080, h_toe=0.048, rect=r_boot_l)

    mb.add_beveled_bar("leg_r_thigh", "gunmetal", r_hip, r_knee, wx=0.030, wy=0.026, rect=next_part("gunmetal"))
    mb.add_beveled_bar("leg_r_shin",  "gunmetal", r_knee + Vector((-0.008, -0.006, 0.012)), r_ankle,
                       wx=0.028, wy=0.025, rect=next_part("gunmetal"))
    mb.add_cylinder("hinge_r", "steel_clamp", r_ankle + Vector((-0.036, 0.0, 0.008)),
                    r_ankle + Vector((+0.036, 0.0, 0.008)), radius=0.026, segs=8, rect=next_part("steel_clamp"))
    mb.add_robot_boot("boot_r", center_xy=(0.054, -0.056), yaw_rad=math.radians(-16.0),
                      width=0.114, len_back=0.072, len_front=0.108, h_heel=0.080, h_toe=0.048, rect=r_boot_r)

    assert part_idx <= 40, f"Exceeded part_rects grid: {part_idx}"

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
# Procedural 4 x 1024x1024 PBR Texture Painter (Weathered Steel, Neon Glow, Gold Prongs)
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


def _dist_to_segment(X, Y, p0, p1):
    ax, ay = p0
    bx, by = p1
    dx, dy = bx - ax, by - ay
    len2 = dx * dx + dy * dy + 1e-12
    t = np.clip(((X - ax) * dx + (Y - ay) * dy) / len2, 0.0, 1.0)
    return np.sqrt((X - (ax + t * dx)) ** 2 + (Y - (ay + t * dy)) ** 2)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.16, 0.16, 0.19], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.45
    orm[:, :, 2] = 0.55
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    STEEL_DARK = np.array([0.155, 0.145, 0.175], dtype=np.float32)
    STEEL_MID  = np.array([0.255, 0.240, 0.280], dtype=np.float32)
    COPPER_WR  = np.array([0.620, 0.320, 0.200], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "faceplate":
            n_surf = _smooth_noise_2d(lu, lv, seed=10, freq_u=5.0, freq_v=5.0, octaves=4)
            brush  = _smooth_noise_2d(lu, lv, seed=11, freq_u=28.0, freq_v=2.0, octaves=2)
            base_c = np.array([0.085, 0.082, 0.105], dtype=np.float32)
            hi_c   = np.array([0.140, 0.135, 0.168], dtype=np.float32)
            col = base_c[None, None, :] * (1.0 - n_surf[:, :, None]) + hi_c[None, None, :] * n_surf[:, :, None]
            col *= (0.94 + 0.12 * brush[:, :, None])

            fx = (lu - 0.50) / 0.48
            fz = (lv - 0.58) / 0.40
            in_front = (lv >= 0.17)

            # Baked neon light spill behind huge cyan left eye, dimmer teal right eye, & hot-pink mouth!
            glow_cyan = np.exp(-(((fx + 0.39) / 0.52) ** 2 + ((fz - 0.28) / 0.52) ** 2)) * in_front
            glow_teal = np.exp(-(((fx - 0.44) / 0.34) ** 2 + ((fz - 0.23) / 0.34) ** 2)) * in_front
            m_pts = [(-0.78, -0.24), (-0.54, -0.70), (-0.26, -0.30), (-0.01, -0.72), (0.28, -0.32), (0.50, -0.70), (0.78, -0.36)]
            d_m = np.full_like(fx, 10.0)
            for i_m in range(len(m_pts) - 1):
                np.minimum(d_m, _dist_to_segment(fx, fz, m_pts[i_m], m_pts[i_m + 1]), out=d_m)
            glow_pink = np.exp(-((d_m / 0.34) ** 2)) * in_front

            bounce = (
                glow_cyan[:, :, None] * np.array([0.04, 0.38, 0.42], dtype=np.float32)
                + glow_teal[:, :, None] * np.array([0.02, 0.11, 0.12], dtype=np.float32)
                + glow_pink[:, :, None] * np.array([0.48, 0.04, 0.28], dtype=np.float32)
            )
            col = np.clip(col + bounce * 0.85, 0.0, 1.0)
            alb[y0:y1, x0:x1] = col

            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.14 * n_surf, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 + 0.14 * n_surf, 0.32, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.32
            nrm[y0:y1, x0:x1] = _height_to_normal(0.6 * n_surf + 0.4 * brush, strength=0.9)
            emi[y0:y1, x0:x1] = np.clip(bounce * 0.26, 0.0, 0.34)

        elif rect.role == "backplate":
            n_surf = _smooth_noise_2d(lu, lv, seed=20, freq_u=5.0, freq_v=5.0, octaves=4)
            col = STEEL_DARK[None, None, :] * (1.0 - 0.6 * n_surf[:, :, None]) + STEEL_MID[None, None, :] * (0.6 * n_surf[:, :, None])
            in_front = (lv >= 0.17)
            fx = (lu - 0.50) / 0.48
            fz = (lv - 0.58) / 0.40
            border = ((np.abs(fx) > 0.84) | (np.abs(fz) > 0.84)) & in_front
            col = np.where(border[:, :, None], col * 0.75 + COPPER_WR * 0.16, col)

            vents = (np.abs(fx) < 0.62) & (fz > -0.62) & (fz < 0.08) & (np.sin(fz * 44.0) > 0.45) & in_front
            col = np.where(vents[:, :, None], col * 0.40, col)

            badge = (fx > 0.25) & (fx < 0.68) & (fz > 0.30) & (fz < 0.66) & in_front
            col = np.where(badge[:, :, None], np.array([0.86, 0.68, 0.12], dtype=np.float32), col)
            stripe = badge & (np.sin((fx + fz) * 32.0) > 0.25)
            col = np.where(stripe[:, :, None], np.array([0.12, 0.11, 0.13], dtype=np.float32), col)

            h_bp = np.where(vents, 0.20, 0.65 + 0.20 * n_surf)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.where(vents, 0.55, 0.88 + 0.10 * n_surf)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 + 0.16 * n_surf, 0.34, 0.62)
            orm[y0:y1, x0:x1, 2] = np.where(badge, 0.05, 0.55)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_bp, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "neon_cyan":
            # Blazing saturated electric cyan with crisp hot white-cyan filament centerline!
            core = np.exp(-(((lv - 0.50) / 0.22) ** 2))
            base = np.array([0.06, 0.88, 0.98], dtype=np.float32)
            hot  = np.array([0.78, 1.00, 1.00], dtype=np.float32)
            col = base[None, None, :] * (1.0 - core[:, :, None]) + hot[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.98, 0.0, 1.0)

        elif rect.role == "neon_teal":
            # Smaller dimmer flickering teal glass tube + sharp bright cyan top arc (matches neon_box.jpg!)
            core = np.exp(-(((lv - 0.50) / 0.25) ** 2))
            spark = np.exp(-(((lu - 0.72) / 0.11) ** 2))
            dim_base = np.array([0.13, 0.31, 0.32], dtype=np.float32)
            dim_core = np.array([0.24, 0.48, 0.48], dtype=np.float32)
            arc_col  = np.array([0.36, 0.98, 1.00], dtype=np.float32)
            col = dim_base[None, None, :] * (1.0 - 0.55 * core[:, :, None]) + dim_core[None, None, :] * (0.55 * core[:, :, None])
            col = col * (1.0 - spark[:, :, None] * 0.88) + arc_col[None, None, :] * (spark[:, :, None] * 0.88)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.16
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                np.array([0.03, 0.16, 0.16], dtype=np.float32)[None, None, :] * (0.55 + 0.45 * core[:, :, None])
                + arc_col[None, None, :] * (spark[:, :, None] * 0.90),
                0.0, 1.0,
            )

        elif rect.role == "neon_pink":
            # Blazing saturated hot-magenta neon mouth!
            core = np.exp(-(((lv - 0.50) / 0.22) ** 2))
            base = np.array([1.00, 0.08, 0.56], dtype=np.float32)
            hot  = np.array([1.00, 0.76, 0.94], dtype=np.float32)
            col = base[None, None, :] * (1.0 - core[:, :, None]) + hot[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.98, 0.0, 1.0)

        elif rect.role == "neon_yellow":
            # Blazing electric lemon-yellow neon antennae matching neon_box.jpg under Khronos PBR Neutral!
            core = np.exp(-(((lv - 0.50) / 0.24) ** 2))
            base = np.array([0.98, 0.94, 0.08], dtype=np.float32)
            hot  = np.array([1.00, 1.00, 0.78], dtype=np.float32)
            col = base[None, None, :] * (1.0 - core[:, :, None]) + hot[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 1.00, 0.0, 1.0)

        elif rect.role == "gold_prong":
            n_m = _smooth_noise_2d(lu, lv, seed=60 + idx, freq_u=6.0, freq_v=10.0, octaves=2)
            tip_glow = np.clip((lv - 0.10) / 0.55, 0.0, 1.0)
            brass = np.array([0.96, 0.72, 0.12], dtype=np.float32)
            hot_g = np.array([1.00, 0.92, 0.28], dtype=np.float32)
            col = brass[None, None, :] * (1.0 - 0.60 * tip_glow[:, :, None]) + hot_g[None, None, :] * (0.60 * tip_glow[:, :, None])
            col *= (0.94 + 0.10 * n_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.85  # genuine metallic brass prongs!
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m, strength=0.6)
            emi[y0:y1, x0:x1] = np.clip(hot_g[None, None, :] * (0.40 + 0.55 * tip_glow[:, :, None]), 0.0, 0.95)

        elif rect.role == "rubber_cord":
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 24.0)
            n_r = _smooth_noise_2d(lu, lv, seed=70, freq_u=8.0, freq_v=6.0, octaves=3)
            col = np.array([0.095, 0.095, 0.110], dtype=np.float32)[None, None, :] * (0.85 + 0.25 * n_r[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * n_r, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.72 + 0.10 * (1.0 - n_r), 0.66, 0.84)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * n_r + 0.5 * rib, strength=0.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "wire_red":
            n_w = _smooth_noise_2d(lu, lv, seed=80 + idx, freq_u=6.0, freq_v=4.0, octaves=2)
            col = np.array([0.78, 0.11, 0.15], dtype=np.float32)[None, None, :] * (0.82 + 0.30 * n_w[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.40
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "wire_black":
            n_w = _smooth_noise_2d(lu, lv, seed=85 + idx, freq_u=6.0, freq_v=4.0, octaves=2)
            col = np.array([0.11, 0.11, 0.13], dtype=np.float32)[None, None, :] * (0.85 + 0.25 * n_w[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "robot_boot":
            n_m = _smooth_noise_2d(lu, lv, seed=90 + idx, freq_u=5.0, freq_v=5.0, octaves=3)
            col = STEEL_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + STEEL_MID[None, None, :] * n_m[:, :, None]

            edge_w = np.clip(1.0 - np.abs(lv - 0.64) / 0.045, 0.0, 1.0) * (0.5 + 0.5 * n_m)
            col = col * (1.0 - 0.60 * edge_w[:, :, None]) + COPPER_WR[None, None, :] * (0.60 * edge_w[:, :, None])

            front_u = (lu <= 0.18) | (lu >= 0.72)
            strip_v = np.exp(-(((lv - 0.34) / 0.068) ** 2))
            led_mask = np.clip(strip_v * front_u.astype(np.float32) * 1.25, 0.0, 1.0)
            cyan_led = np.array([0.16, 0.96, 1.00], dtype=np.float32)
            hot_led  = np.array([0.82, 1.00, 1.00], dtype=np.float32)
            led_c = cyan_led[None, None, :] * (1.0 - 0.55 * led_mask[:, :, None]) + hot_led[None, None, :] * (0.55 * led_mask[:, :, None])

            col = col * (1.0 - led_mask[:, :, None]) + led_c * led_mask[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * n_m, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 * (1.0 - led_mask) + 0.12 * led_mask, 0.12, 0.58)
            orm[y0:y1, x0:x1, 2] = np.clip(0.62 * (1.0 - led_mask), 0.0, 0.65)
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m * (1.0 - led_mask) + led_mask, strength=1.4)
            emi[y0:y1, x0:x1] = np.clip(led_c * (led_mask[:, :, None] ** 1.15) * 0.98, 0.0, 1.0)

        elif rect.role == "steel_clamp":
            n_m = _smooth_noise_2d(lu, lv, seed=120 + idx, freq_u=12.0, freq_v=4.0, octaves=2)
            col = np.array([0.48, 0.49, 0.55], dtype=np.float32)[None, None, :] * (0.82 + 0.30 * n_m[:, :, None])
            d_b1 = np.sqrt((lu - 0.26) ** 2 + (lv - 0.84) ** 2)
            d_b2 = np.sqrt((lu - 0.74) ** 2 + (lv - 0.84) ** 2)
            bolt_ring = (np.abs(np.minimum(d_b1, d_b2) - 0.06) < 0.018)
            col = np.where(bolt_ring[:, :, None], col * 0.45, col)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.30
            orm[y0:y1, x0:x1, 2] = 0.82
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m, strength=1.0)
            emi[y0:y1, x0:x1] = 0.0

        else:
            n_m = _smooth_noise_2d(lu, lv, seed=200 + idx * 7, freq_u=5.0, freq_v=5.0, octaves=3)
            col = STEEL_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + STEEL_MID[None, None, :] * n_m[:, :, None]

            u_cell = (lu * 3.0) % 1.0
            v_cell = (lv * 2.0) % 1.0
            d_edge = np.minimum(np.minimum(u_cell, 1.0 - u_cell), np.minimum(v_cell, 1.0 - v_cell))
            rust = np.clip(1.0 - d_edge / 0.16, 0.0, 1.0) * np.clip((n_m - 0.24) / 0.54, 0.0, 1.0) * 0.78
            col = col * (1.0 - rust[:, :, None]) + COPPER_WR[None, None, :] * rust[:, :, None]

            if rect.meta.get("bolts") or rect.meta.get("rivets"):
                for rx, ry in [(0.16, 0.25), (0.84, 0.25), (0.16, 0.75), (0.84, 0.75)]:
                    d_rv = np.sqrt((u_cell - rx) ** 2 + (v_cell - ry) ** 2)
                    riv_hi = np.clip(1.0 - (d_rv / 0.085) ** 2, 0.0, 1.0)
                    col = col * (1.0 - 0.65 * riv_hi[:, :, None]) + np.array([0.52, 0.53, 0.58], dtype=np.float32)[None, None, :] * (0.65 * riv_hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * n_m, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 + 0.22 * rust + 0.10 * (1.0 - n_m), 0.32, 0.72)
            orm[y0:y1, x0:x1, 2] = np.clip(0.68 - 0.40 * rust, 0.20, 0.74)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.7 * n_m + 0.3 * rust, strength=1.5)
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
# Single OPAQUE PBR Material (M_NeonBox)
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
    nrm_node.inputs["Strength"].default_value = 0.78
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.20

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

    world = bpy.data.worlds.new("NeonBox_Studio")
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
    bg_env.inputs["Color"].default_value = (0.38, 0.40, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.55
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.05), t, 145.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  92.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 120.0, 1.7, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  85.0, 1.6, (0.94, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="neon_box_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    im_3q = render_view("matched_3q", (0.72, -1.66, 0.64), (0.0, 0.0, 0.48), lens=50.0)
    im_front = render_view("front", (0.0, -1.86, 0.50), (0.0, 0.0, 0.48), lens=50.0)
    im_back_3q = render_view("side_back", (1.28, 1.42, 0.64), (0.0, 0.0, 0.48), lens=50.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "neon_box":
            orig_obj = o
            orig_obj.name = "orig_neon_box"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(20, 18, 28), outline=(92, 198, 218))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 250, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (neon_box.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 18, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 24, 42))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(82, 196, 218), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Buzzglow (neon_box, Gallery #6, Bit Parade) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(246, 250, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(186, 206, 224), font=f_sub)

    row_meta = [
        ("COLOR", (38, 66, 92), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 246, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 30, 48))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 242, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(78, 96, 126), width=1)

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

    print("[1/6] Building clean low-poly Buzzglow (neon_box) mesh...")
    obj, atlas, shells_info = build_neon_box_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 PBR industrial steel & neon glow textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 neon_box.glb...")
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
        "gallery_id": 6,
        "collection": "Bit Parade",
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
