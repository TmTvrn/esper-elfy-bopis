#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Maestra Crescendo (maestro, Gallery #45, Orchestra Kits)
Sculptural porcelain tuning-fork conductor with ruby eye gem, sweeping ivory back-blade wings,
midnight-velvet tuxedo tailcoat with crimson rose boutonniere, white cuffs, and baton.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for maestro:
  - Target budget: ~2,400-3,800 tris (vs 14,438 packed tris in station.glb -> ~77% reduction!)
  - 1 OPAQUE PBR material (M_Maestro), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "maestro"
  - Extras: {"model": "maestro", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to maestro.jpg & station.glb shelf pose:
      1. Glossy bone-ivory porcelain tuning-fork head with sleek parallel tines & glowing
         faceted crimson-ruby marquise eye gem nestled in the U-cleft
      2. 5 soaring curved porcelain blade-wings fanning dramatically from upper back (2 left, 3 right)
      3. Tailored midnight-plum velvet tuxedo tailcoat with sharp peak lapels, slim porcelain V-neck,
         fitted buttoned wasp waist, vivid sculpted crimson-red velvet rose boutonniere, crisp
         starched white cuffs, and continuous smooth crescent-swept twin swallowtail coattails
      4. Graceful porcelain hands — tall raised left arm (-X) holding slender white conductor's baton,
         extended right arm (+X) in expressive orchestral crescendo gesture
      5. Smooth glossy porcelain sculpted ballet-pointe legs grounded cleanly at Z_min == 0.0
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/maestro"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/maestro.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "maestro"
ASSET_NAME = "maestro"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Maestro"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 14438
ORIG_DIMS_BLENDER = [0.6631, 0.5176, 1.0]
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xf(Vector((0.0, 0.0, 1.0))), xf(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = True, cap_scale: float = 0.72):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, _ = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts = []
        rings_idx = []

        t_s, n_s, b_s = frames[0]
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.85))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.45) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (rm_e * 0.45) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.85))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0 = 0.02 + 0.96 * (j / segs)
            v1 = 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua = 0.02 + 0.96 * ((r + 1) / total_steps)
            ub = 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0 = 0.02 + 0.96 * (j / segs)
                v1 = 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0 = 0.02 + 0.96 * (j / segs)
            v1 = 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_blade_wing(self, name: str, root_pt, mid_pt, tip_pt,
                       width_max: float, thick_max: float, blade_normal_hint,
                       rect: AtlasRect, n_steps: int = 8):
        p0, p1, p2 = Vector(root_pt), Vector(mid_pt), Vector(tip_pt)
        pts = [(1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2 for t in [i / n_steps for i in range(n_steps + 1)]]

        prof = [
            ( 1.00,  0.00),
            ( 0.35,  0.92),
            (-0.35,  0.92),
            (-1.00,  0.00),
            (-0.35, -0.92),
            ( 0.35, -0.92),
        ]

        verts = []
        rings = []
        n_hint = Vector(blade_normal_hint).normalized()

        t_start = (pts[1] - pts[0]).normalized()
        v_root = len(verts); verts.append(pts[0] - t_start * 0.010)

        for i in range(n_steps + 1):
            frac = i / n_steps
            if i == 0:
                ti = (pts[1] - pts[0]).normalized()
            elif i == n_steps:
                ti = (pts[-1] - pts[-2]).normalized()
            else:
                ti = (pts[i + 1] - pts[i - 1]).normalized()
            b_ax = (n_hint - ti * n_hint.dot(ti)).normalized()
            w_ax = b_ax.cross(ti).normalized()

            w_env = math.sin(math.pi * (0.12 + 0.86 * frac)) ** 0.85
            if frac > 0.85:
                w_env *= max(0.08, (1.0 - frac) / 0.15 * 0.85 + 0.12)
            w_i = width_max * max(0.14, w_env)
            th_i = thick_max * max(0.16, (1.0 - 0.72 * frac) * (0.45 + 0.55 * w_env))

            row = []
            for px, py in prof:
                row.append(len(verts))
                verts.append(pts[i] + w_ax * (px * w_i) + b_ax * (py * th_i))
            rings.append(row)

        t_end = (pts[-1] - pts[-2]).normalized()
        v_tip = len(verts); verts.append(pts[-1] + t_end * 0.014)

        tris, uvs = [], []
        r0 = rings[0]
        u_r0 = 0.06
        for j in range(6):
            jn = (j + 1) % 6
            v0, v1 = 0.02 + 0.96 * (j / 6.0), 0.02 + 0.96 * ((j + 1) / 6.0)
            tris.append((v_root, r0[jn], r0[j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for i in range(n_steps):
            ua = 0.06 + 0.88 * (i / n_steps)
            ub = 0.06 + 0.88 * ((i + 1) / n_steps)
            ra, rb = rings[i], rings[i + 1]
            for j in range(6):
                jn = (j + 1) % 6
                v0, v1 = 0.02 + 0.96 * (j / 6.0), 0.02 + 0.96 * ((j + 1) / 6.0)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        rl = rings[-1]
        for j in range(6):
            jn = (j + 1) % 6
            v0, v1 = 0.02 + 0.96 * (j / 6.0), 0.02 + 0.96 * ((j + 1) / 6.0)
            tris.append((rl[j], rl[jn], v_tip))
            uvs.append(((0.94, v0), (0.94, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, "porcelain_wing", verts, tris, uvs, rect, smooth_flags=False)

    def add_coattail(self, name: str, side_sign: float, rect: AtlasRect, nx: int = 3, nz: int = 10):
        """
        Couture C-infinity continuous sweeping midnight-velvet swallowtail coattail!
        Starts tucked tightly into the wasp waist (Z=0.58), flows in one unbroken graceful crescent
        arc around the gleaming porcelain thighs, and tapers smoothly to a poised pointed tip (Z=0.05)!
        Zero angular kinks, zero self-intersections, zero opposing normals!
        """
        verts = []
        front_grid = []
        back_grid = []

        for iz in range(nz + 1):
            tz = iz / nz  # 0 = fitted waist (Z=0.580), 1 = pointed hem tip (Z=0.048)
            z = 0.580 - 0.532 * tz

            # Smooth continuous centerline sweeping gracefully outward from waist then gently arching down!
            center_x = side_sign * (0.024 + 0.128 * math.sin(tz * math.pi * 0.68) + 0.015 * tz)
            # Smooth continuous leaf-blade half-width: snug at waist, full sweeping tail mid-thigh, razor point at bottom!
            half_w = 0.020 * (1.0 - tz) + 0.048 * (math.sin(tz * math.pi) ** 0.85) + 0.004
            if tz == 1.0:
                half_w = 0.0045  # crisp non-degenerate point!

            inner_x = center_x - side_sign * half_w
            outer_x = center_x + side_sign * half_w

            # Smooth continuous front-to-back drape wrapping softly around hips & legs
            y_base = -0.024 + 0.068 * math.sin(tz * math.pi * 0.72) + 0.026 * tz
            half_t = 0.0068 * (1.0 - 0.42 * tz)

            row_f, row_b = [], []
            for ix in range(nx + 1):
                tx = ix / nx  # 0 = inner leg-framing edge, 1 = outer flowing silhouette edge
                x = inner_x + (outer_x - inner_x) * tx
                # Soft organic velvet curve wrapping slightly backward (+Y) on outer edge
                y_wrap = y_base + 0.044 * (tx ** 1.3) * (1.0 - 0.50 * tz) - 0.010 * math.sin(tx * math.pi)
                out_n = Vector((side_sign * (0.48 + 0.38 * tx), -0.86 + 0.48 * tx, 0.0)).normalized()
                mid = Vector((x, y_wrap, z))
                row_f.append(len(verts)); verts.append(mid + out_n * half_t)
                row_b.append(len(verts)); verts.append(mid - out_n * half_t)
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris, uvs, smooth = [], [], []

        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.52 + (ix / nx) * 0.44, 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[0][ix], front_grid[0][ix + 1], back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[nz][ix], front_grid[nz][ix + 1], back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, "velvet_coat", verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Maestra Crescendo (maestro) Geometry + Deterministic Atlas Rects
# ---------------------------------------------------------------------------
def build_maestro_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    r_torso    = reg(AtlasRect("torso_coat", "velvet_torso", 0.012, 0.680, 0.300, 0.988))
    r_tail_l   = reg(AtlasRect("coattail_l", "velvet_coat",  0.312, 0.680, 0.545, 0.988))
    r_tail_r   = reg(AtlasRect("coattail_r", "velvet_coat",  0.558, 0.680, 0.790, 0.988))
    r_arm_l    = reg(AtlasRect("arm_l",      "velvet_coat",  0.802, 0.840, 0.988, 0.988))
    r_arm_r    = reg(AtlasRect("arm_r",      "velvet_coat",  0.802, 0.680, 0.988, 0.828))

    r_leg_l    = reg(AtlasRect("leg_l",      "porcelain",    0.012, 0.380, 0.165, 0.665))
    r_leg_r    = reg(AtlasRect("leg_r",      "porcelain",    0.175, 0.380, 0.328, 0.665))
    r_pelvis   = reg(AtlasRect("pelvis",     "porcelain",    0.340, 0.525, 0.485, 0.665))
    r_head_b   = reg(AtlasRect("head_base",  "porcelain",    0.340, 0.380, 0.485, 0.515))
    r_ruby     = reg(AtlasRect("ruby_eye",   "ruby_eye",     0.498, 0.525, 0.648, 0.665))
    r_rose     = reg(AtlasRect("rose_core",  "crimson_rose", 0.498, 0.380, 0.648, 0.515))

    wing_rects = build_grid_rects("wing", "porcelain_wing", 5, cols=5, rows=1,
                                  u0=0.660, v0=0.525, u1=0.988, v1=0.665, pad=0.003)
    for r in wing_rects:
        atlas.append(r)

    sub_rects = build_grid_rects("sub", "porcelain", 24, cols=8, rows=3,
                                 u0=0.012, v0=0.012, u1=0.988, v1=0.365, pad=0.003)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="porcelain", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. SLEEK SYMMETRIC PORCELAIN TUNING-FORK HEAD + CRIMSON RUBY EYE GEM!
    # -----------------------------------------------------------------------
    neck_pts = [
        (0.000, -0.002, 0.700),
        (0.000, -0.004, 0.742),
        (0.000, -0.006, 0.774),
        (0.000, -0.008, 0.802),
        (0.000, -0.008, 0.824),
    ]
    neck_rxy = [(0.022, 0.020), (0.014, 0.014), (0.016, 0.015), (0.035, 0.022), (0.042, 0.021)]
    mb.add_loft_tube("head_base", "porcelain", neck_pts, neck_rxy, segs=10, rect=r_head_b, smooth=True)

    # Tall, sleek, subtly tilted parallel porcelain tuning-fork tines matching maestro.jpg!
    prong_l_pts = [
        (-0.026, -0.008, 0.798),
        (-0.032, -0.008, 0.840),
        (-0.026, -0.007, 0.905),
        (-0.017, -0.005, 0.966),
        (-0.010, -0.004, 1.006),
    ]
    prong_l_rxy = [(0.016, 0.019), (0.014, 0.017), (0.013, 0.015), (0.011, 0.013), (0.008, 0.009)]
    mb.add_loft_tube("fork_prong_l", "porcelain", prong_l_pts, prong_l_rxy, segs=8, rect=next_sub("porcelain"), smooth=True)

    prong_r_pts = [
        (0.026, -0.008, 0.798),
        (0.032, -0.008, 0.840),
        (0.036, -0.007, 0.905),
        (0.040, -0.005, 0.966),
        (0.042, -0.004, 1.004),
    ]
    prong_r_rxy = [(0.016, 0.019), (0.014, 0.017), (0.013, 0.015), (0.011, 0.013), (0.008, 0.009)]
    mb.add_loft_tube("fork_prong_r", "porcelain", prong_r_pts, prong_r_rxy, segs=8, rect=next_sub("porcelain"), smooth=True)

    # Glowing Faceted Crimson-Ruby Marquise Eye Gem set right in the tuning-fork cleft!
    mb.add_sphere("ruby_eye", "ruby_eye", center=(0.002, -0.024, 0.810), radius=0.030,
                  segs=8, rings=5, rect=r_ruby, scale_xyz=(0.45, 0.44, 1.18), smooth=False)

    # -----------------------------------------------------------------------
    # 2. FIVE SOARING PORCELAIN BACK-BLADE WINGS (taller, sleeker harp-fan!)
    # -----------------------------------------------------------------------
    wing_specs = [
        # Left side (-X): 2 tall slender soaring porcelain blades
        ((-0.024, 0.028, 0.625), (-0.118, 0.095, 0.755), (-0.148, 0.148, 0.885), 0.024, 0.010, ( 0.35, -0.92, 0.15)),
        ((-0.018, 0.026, 0.640), (-0.072, 0.088, 0.805), (-0.068, 0.132, 0.955), 0.027, 0.011, ( 0.20, -0.96, 0.15)),
        # Right side (+X): 3 tall, dramatic sweeping porcelain crescent blades!
        (( 0.016, 0.026, 0.625), ( 0.105, 0.092, 0.805), ( 0.180, 0.150, 0.985), 0.035, 0.012, (-0.25, -0.95, 0.15)),
        (( 0.022, 0.028, 0.595), ( 0.170, 0.116, 0.745), ( 0.285, 0.184, 0.900), 0.034, 0.012, (-0.35, -0.92, 0.15)),
        (( 0.020, 0.030, 0.562), ( 0.198, 0.138, 0.665), ( 0.335, 0.210, 0.790), 0.030, 0.011, (-0.42, -0.89, 0.15)),
    ]
    for wi, (p0, p1, p2, wm, tm, nh) in enumerate(wing_specs):
        mb.add_blade_wing(f"wing_{wi}", p0, p1, p2, width_max=wm, thick_max=tm,
                          blade_normal_hint=nh, rect=wing_rects[wi], n_steps=8)

    # -----------------------------------------------------------------------
    # 3. TAILORED MIDNIGHT-VELVET TUXEDO TAILCOAT, SLIM V-NECK, VIVID ROSE & SWEEPING COATTAILS!
    # -----------------------------------------------------------------------
    torso_pts = [
        (0.000,  0.006, 0.512),  # sleek buttoned front point at hip
        (0.000,  0.004, 0.556),
        (0.000,  0.003, 0.590),  # hourglass wasp waist
        (0.000,  0.001, 0.640),
        (0.000,  0.000, 0.688),  # tailored chest
        (0.000,  0.002, 0.720),  # crisp broad tuxedo shoulders
    ]
    torso_rxy = [
        (0.056, 0.042),
        (0.044, 0.035),
        (0.038, 0.031),
        (0.058, 0.043),
        (0.078, 0.045),
        (0.072, 0.037),
    ]
    mb.add_loft_tube("torso_coat", "velvet_torso", torso_pts, torso_rxy, segs=12, rect=r_torso, smooth=True)

    # Slim graceful porcelain V-neck peeking ONLY at the upper throat/collarbone (matching maestro.jpg!)
    mb.add_sphere("chest_porcelain", "porcelain", center=(0.000, -0.025, 0.700), radius=0.032,
                  segs=8, rings=5, rect=next_sub("porcelain"), scale_xyz=(0.56, 0.52, 0.96), smooth=True)

    # Crisp folded satin-velvet peak lapels framing the slim V-neck!
    lapel_l_pts = [(-0.004, -0.034, 0.600), (-0.032, -0.044, 0.662), (-0.056, -0.034, 0.722), (-0.024, 0.012, 0.734)]
    mb.add_loft_tube("lapel_l", "velvet_lapel", lapel_l_pts,
                     [(0.011, 0.009), (0.022, 0.010), (0.024, 0.011), (0.014, 0.010)],
                     segs=6, rect=next_sub("velvet_lapel"), smooth=False)

    lapel_r_pts = [( 0.004, -0.034, 0.600), ( 0.032, -0.044, 0.662), ( 0.056, -0.034, 0.722), ( 0.024, 0.012, 0.734)]
    mb.add_loft_tube("lapel_r", "velvet_lapel", lapel_r_pts,
                     [(0.011, 0.009), (0.022, 0.010), (0.024, 0.011), (0.014, 0.010)],
                     segs=6, rect=next_sub("velvet_lapel"), smooth=False)

    # Rich, bold sculpted Crimson-Red Velvet Rose Boutonniere pinned proudly on left lapel (+X)!
    rose_ctr = Vector((0.042, -0.052, 0.662))
    mb.add_sphere("rose_core", "crimson_rose", rose_ctr, 0.024, segs=8, rings=5, rect=r_rose,
                  scale_xyz=(1.06, 0.76, 1.06), smooth=True)
    for pi in range(4):
        ang = math.radians(35 + pi * 90)
        p_off = Vector((math.cos(ang) * 0.021, 0.005, math.sin(ang) * 0.021))
        mb.add_sphere(f"rose_petal_{pi}", "crimson_rose", rose_ctr + p_off, 0.019,
                      segs=6, rings=4, rect=next_sub("crimson_rose"),
                      scale_xyz=(1.08, 0.58, 1.08), rot_euler=(0.0, ang, 0.0), smooth=True)

    # Twin Continuous Crescent-Swept Midnight-Velvet Swallowtail Coattails!
    mb.add_coattail("coattail_l", side_sign=-1.0, rect=r_tail_l, nx=3, nz=10)
    mb.add_coattail("coattail_r", side_sign=+1.0, rect=r_tail_r, nx=3, nz=10)

    # -----------------------------------------------------------------------
    # 4. TAILORED SLEEVES, STARCHED WHITE CUFFS, PORCELAIN HANDS & LONG BATON!
    # -----------------------------------------------------------------------
    # Raised Left Conducting Arm (-X): tall, elegant bend holding slender baton soaring high!
    arm_l_pts = [
        (-0.056,  0.002, 0.698),
        (-0.132, -0.002, 0.696),
        (-0.214, -0.006, 0.714),  # poised elbow
        (-0.252, -0.010, 0.772),
        (-0.288, -0.014, 0.836),  # raised wrist
    ]
    arm_l_rxy = [(0.027, 0.025), (0.023, 0.021), (0.021, 0.019), (0.020, 0.018), (0.019, 0.017)]
    mb.add_loft_tube("arm_l", "velvet_coat", arm_l_pts, arm_l_rxy, segs=8, rect=r_arm_l, smooth=True)

    cuff_l_dir = (Vector(arm_l_pts[-1]) - Vector(arm_l_pts[-2])).normalized()
    cuff_l_p0 = Vector(arm_l_pts[-1]) - cuff_l_dir * 0.018
    cuff_l_p1 = Vector(arm_l_pts[-1]) + cuff_l_dir * 0.026
    mb.add_loft_tube("cuff_l", "white_cuff", [cuff_l_p0, cuff_l_p1], [(0.024, 0.022), (0.027, 0.025)],
                     segs=10, rect=next_sub("white_cuff"), smooth=False)

    hand_l_base = cuff_l_p1 - cuff_l_dir * 0.006
    hand_l_kn   = hand_l_base + Vector((-0.010, -0.004, 0.058))
    mb.add_loft_tube("palm_l", "porcelain", [hand_l_base, hand_l_kn], [(0.013, 0.011), (0.015, 0.010)],
                     segs=8, rect=next_sub("porcelain"), smooth=True)
    for fi, fpts in enumerate([
        [hand_l_kn + Vector((-0.004, 0, -0.006)), hand_l_kn + Vector((0.026, -0.006, 0.030)), hand_l_kn + Vector((0.062, -0.008, 0.042))],
        [hand_l_kn + Vector(( 0.002, 0, -0.008)), hand_l_kn + Vector((0.032, -0.006, 0.014)), hand_l_kn + Vector((0.056, -0.008, 0.004))],
        [hand_l_kn + Vector(( 0.006, 0, -0.012)), hand_l_kn + Vector((0.028, -0.004, -0.004)), hand_l_kn + Vector((0.048, -0.006, -0.020))],
    ]):
        mb.add_loft_tube(f"finger_l_{fi}", "porcelain", fpts, [0.0058, 0.0048, 0.0034],
                         segs=6, rect=next_sub("porcelain"), smooth=True)

    # Long slender white conductor's baton angled gracefully up-right matching maestro.jpg!
    baton_p0 = hand_l_kn + Vector((0.014, -0.006, 0.024))
    baton_p1 = baton_p0 + Vector((0.185, -0.016, 0.106))
    mb.add_loft_tube("baton", "baton", [baton_p0, baton_p0.lerp(baton_p1, 0.5), baton_p1],
                     [0.0054, 0.0042, 0.0026], segs=6, rect=next_sub("baton"), smooth=True)

    # Extended Right Arm (+X): graceful downward-outward crescendo sweep!
    arm_r_pts = [
        (0.056,  0.002, 0.698),
        (0.122, -0.006, 0.642),
        (0.194, -0.014, 0.584),
        (0.266, -0.020, 0.528),
        (0.320, -0.024, 0.494),
    ]
    arm_r_rxy = [(0.027, 0.025), (0.023, 0.021), (0.021, 0.019), (0.019, 0.018), (0.018, 0.017)]
    mb.add_loft_tube("arm_r", "velvet_coat", arm_r_pts, arm_r_rxy, segs=8, rect=r_arm_r, smooth=True)

    cuff_r_dir = (Vector(arm_r_pts[-1]) - Vector(arm_r_pts[-2])).normalized()
    cuff_r_p0 = Vector(arm_r_pts[-1]) - cuff_r_dir * 0.016
    cuff_r_p1 = Vector(arm_r_pts[-1]) + cuff_r_dir * 0.026
    mb.add_loft_tube("cuff_r", "white_cuff", [cuff_r_p0, cuff_r_p1], [(0.023, 0.021), (0.026, 0.024)],
                     segs=10, rect=next_sub("white_cuff"), smooth=False)

    hand_r_base = cuff_r_p1 - cuff_r_dir * 0.006
    hand_r_kn   = hand_r_base + Vector((0.046, -0.004, -0.012))
    mb.add_loft_tube("palm_r", "porcelain", [hand_r_base, hand_r_kn], [(0.012, 0.010), (0.014, 0.009)],
                     segs=8, rect=next_sub("porcelain"), smooth=True)
    for fi, fpts in enumerate([
        [hand_r_kn + Vector((-0.006, 0,  0.002)), hand_r_kn + Vector((0.036, -0.004,  0.012)), hand_r_kn + Vector((0.074, -0.006,  0.016))],
        [hand_r_kn + Vector((-0.004, 0, -0.002)), hand_r_kn + Vector((0.038, -0.004, -0.002)), hand_r_kn + Vector((0.076, -0.006, -0.006))],
        [hand_r_kn + Vector((-0.008, 0, -0.006)), hand_r_kn + Vector((0.022, -0.004, -0.022)), hand_r_kn + Vector((0.048, -0.006, -0.034))],
    ]):
        mb.add_loft_tube(f"finger_r_{fi}", "porcelain", fpts, [0.0056, 0.0046, 0.0032],
                         segs=6, rect=next_sub("porcelain"), smooth=True)

    # -----------------------------------------------------------------------
    # 5. SCULPTED GLOSSY PORCELAIN PELVIS & POISED BALLET-POINTE LEGS (Z_min == 0.0)!
    # -----------------------------------------------------------------------
    mb.add_sphere("pelvis", "porcelain", center=(0.000, 0.002, 0.498), radius=0.064,
                  segs=10, rings=6, rect=r_pelvis, scale_xyz=(0.94, 0.70, 1.04), smooth=True)

    leg_l_pts = [
        ( 0.024, -0.004, 0.500),
        ( 0.022, -0.008, 0.415),
        ( 0.008, -0.010, 0.315),
        ( 0.001, -0.006, 0.215),
        (-0.004, -0.008, 0.115),
        (-0.008, -0.012, 0.042),
        (-0.010, -0.012, 0.006),
    ]
    leg_l_rxy = [
        (0.038, 0.036), (0.034, 0.032), (0.023, 0.023),
        (0.025, 0.026), (0.013, 0.014), (0.011, 0.013), (0.005, 0.006),
    ]
    mb.add_loft_tube("leg_l", "porcelain", leg_l_pts, leg_l_rxy, segs=10, rect=r_leg_l, smooth=True)

    leg_r_pts = [
        (-0.026,  0.004, 0.500),
        (-0.024,  0.006, 0.415),
        (-0.004,  0.012, 0.318),
        ( 0.014,  0.016, 0.222),
        ( 0.020,  0.012, 0.130),
        ( 0.018,  0.008, 0.068),
        ( 0.016,  0.006, 0.038),
    ]
    leg_r_rxy = [
        (0.037, 0.035), (0.033, 0.031), (0.022, 0.022),
        (0.024, 0.025), (0.013, 0.014), (0.011, 0.012), (0.005, 0.006),
    ]
    mb.add_loft_tube("leg_r", "porcelain", leg_r_pts, leg_r_rxy, segs=10, rect=r_leg_r, smooth=True)

    assert sub_idx <= 24, f"Exceeded sub_rects grid: {sub_idx}"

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
# Procedural 4 x 1024x1024 PBR Texture Painter (Porcelain, Midnight Velvet, Ruby, Crimson Rose)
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.88, 0.86, 0.82], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.25
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role in ("porcelain", "porcelain_wing", "baton"):
            n_p = _smooth_noise_2d(lu, lv, seed=10 + idx * 7, freq_u=3.0, freq_v=3.0, octaves=3)
            ivory_lo = np.array([0.840, 0.822, 0.785], dtype=np.float32)
            ivory_hi = np.array([0.962, 0.954, 0.930], dtype=np.float32)
            col = ivory_lo[None, None, :] * (1.0 - n_p[:, :, None]) + ivory_hi[None, None, :] * n_p[:, :, None]

            if rect.role == "porcelain_wing":
                root_ao = np.clip(0.84 + 0.16 * (lu ** 0.7), 0.82, 1.0)
                col *= root_ao[:, :, None]
                ridge = np.exp(-(((lv - 0.50) / 0.18) ** 2)) * 0.04
                col = np.clip(col + ridge[:, :, None], 0.0, 1.0)
                ao_w = root_ao
            else:
                ao_w = np.clip(0.92 + 0.08 * n_p, 0.88, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao_w
            orm[y0:y1, x0:x1, 1] = 0.17
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(n_p, strength=0.22)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("velvet_torso", "velvet_coat", "velvet_lapel"):
            n_f = _smooth_noise_2d(lu, lv, seed=100 + idx * 11, freq_u=5.0, freq_v=9.0, octaves=4)
            nap = _smooth_noise_2d(lu, lv, seed=140 + idx * 5, freq_u=26.0, freq_v=26.0, octaves=2)
            fold = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 4.0 + 0.45 * n_f))

            v_deep  = np.array([0.048, 0.036, 0.068], dtype=np.float32)
            v_sheen = np.array([0.155, 0.118, 0.200], dtype=np.float32)
            if rect.role == "velvet_lapel":
                v_deep  = np.array([0.080, 0.064, 0.106], dtype=np.float32)
                v_sheen = np.array([0.230, 0.190, 0.280], dtype=np.float32)

            mix_v = np.clip(0.50 * fold + 0.35 * n_f + 0.15 * nap, 0.0, 1.0)
            col = v_deep[None, None, :] * (1.0 - mix_v[:, :, None]) + v_sheen[None, None, :] * mix_v[:, :, None]

            if rect.role == "velvet_torso":
                d_btn = np.sqrt((lu - 0.36) ** 2 + (lv - 0.75) ** 2)
                btn = np.clip(1.0 - (d_btn / 0.025) ** 2, 0.0, 1.0)
                col = col * (1.0 - 0.45 * btn[:, :, None]) + np.array([0.36, 0.32, 0.42], dtype=np.float32)[None, None, :] * (0.45 * btn[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * mix_v, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.40 if rect.role == "velvet_lapel" else np.clip(0.84 - 0.14 * fold, 0.68, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.06 if rect.role == "velvet_lapel" else 0.00
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * fold + 0.45 * nap, strength=1.55)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "white_cuff":
            weave = _smooth_noise_2d(lu, lv, seed=210 + idx, freq_u=24.0, freq_v=24.0, octaves=2)
            col = np.array([0.930, 0.930, 0.924], dtype=np.float32)[None, None, :] * (0.94 + 0.08 * weave[:, :, None])
            hem = (np.abs(lu - 0.14) < 0.025) | (np.abs(lu - 0.86) < 0.025)
            col = np.where(hem[:, :, None], col * 0.90, col)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = 0.60
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(weave, strength=0.65)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ruby_eye":
            d_c = np.sqrt(((lu - 0.50) / 0.34) ** 2 + ((lv - 0.50) / 0.36) ** 2)
            core = np.clip(1.0 - d_c, 0.0, 1.0)
            r_dark = np.array([0.36, 0.01, 0.04], dtype=np.float32)
            r_mid  = np.array([0.92, 0.04, 0.10], dtype=np.float32)
            r_hot  = np.array([1.00, 0.44, 0.46], dtype=np.float32)
            col = r_dark[None, None, :] * (1.0 - core[:, :, None]) + r_mid[None, None, :] * core[:, :, None]
            hot_m = np.exp(-(((lu - 0.50) / 0.16) ** 2 + ((lv - 0.52) / 0.18) ** 2))
            col = col * (1.0 - 0.68 * hot_m[:, :, None]) + r_hot[None, None, :] * (0.68 * hot_m[:, :, None])
            glint = np.exp(-(((lu - 0.44) / 0.06) ** 2 + ((lv - 0.60) / 0.07) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.95, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.14
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                r_mid[None, None, :] * (0.30 + 0.60 * hot_m[:, :, None]) + glint[:, :, None] * 0.55,
                0.0, 1.0,
            )

        elif rect.role == "crimson_rose":
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 2.0
            rr = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)
            spiral = 0.5 + 0.5 * np.sin(rr * 24.0 + ang * 3.0)
            petal_edge = np.clip((spiral - 0.30) / 0.70, 0.0, 1.0)

            rose_lo = np.array([0.38, 0.015, 0.035], dtype=np.float32)
            rose_hi = np.array([0.94, 0.055, 0.115], dtype=np.float32)
            col = rose_lo[None, None, :] * (1.0 - petal_edge[:, :, None]) + rose_hi[None, None, :] * petal_edge[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * petal_edge, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.16 * petal_edge, 0.50, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(petal_edge, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(rose_hi[None, None, :] * (0.04 * petal_edge[:, :, None]), 0.0, 0.06)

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
# Single OPAQUE PBR Material (M_Maestro)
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
    nrm_node.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.35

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

    world = bpy.data.worlds.new("Maestro_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.42, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.10), t, 150.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  92.0, 1.9, (0.95, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.90), t, 130.0, 1.7, (1.0, 0.97, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="maestro_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=52.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (slight left-front 3/4 matching maestro.jpg's dramatic wing fan!)
    im_3q = render_view("matched_3q", (-0.42, -1.66, 0.54), (0.0, 0.0, 0.50), lens=52.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.72, 0.50), (0.0, 0.0, 0.50), lens=52.0)
    # Turned Side / Back 3/4 Profile (showing sweeping porcelain blade-wings & velvet coattails!)
    im_back_3q = render_view("side_back", (1.22, 1.32, 0.60), (0.0, 0.0, 0.50), lens=52.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 14,438t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "maestro":
            orig_obj = o
            orig_obj.name = "orig_maestro"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.52
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 16, 28), outline=(196, 62, 82))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 240), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (maestro.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 16, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 22, 38))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(196, 56, 78), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Maestra Crescendo (maestro, Gallery #45, Orchestra Kits) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 242), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(210, 196, 208), font=f_sub)

    row_meta = [
        ("COLOR", (112, 32, 48), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 246, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 28, 44))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 240, 242), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 74, 92), width=1)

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

    print("[1/6] Building clean low-poly Maestra Crescendo (maestro) mesh...")
    obj, atlas, shells_info = build_maestro_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 PBR porcelain, midnight-velvet & ruby textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 maestro.glb...")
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
        "gallery_id": 45,
        "collection": "Orchestra Kits / Noise Parade",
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
