#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Zippermaw (zippermaw, Gallery #115, Vinyl)
Retro Japanese sofubi vinyl cyclops kaiju monster with 5 red/cream-striped crown horns,
giant bloodshot teal-iris cyclops eye, huge roaring fanged maw with coral tongue, glowing
fiery-amber belly core framed by a cream/vermilion starburst, wide-stance ribbed teal vinyl
limbs with zigzag cuffs & ivory claws, and a gleaming brushed-steel dorsal zipper track +
pull tab running down its curved spine!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for zippermaw:
  - Target budget: ~2,200-3,600 tris (vs 4,199 packed tris in loop.glb -> ~28% reduction!)
  - 1 OPAQUE PBR material (M_Zippermaw), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "zippermaw"
  - Extras: {"model": "zippermaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to zippermaw.jpg & loop.glb shelf pose (~0.67 W x 0.53 D x 1.00 H)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/zippermaw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/zippermaw.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "zippermaw"
ASSET_NAME = "zippermaw"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Zippermaw"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 4199
ORIG_DIMS_BLENDER = [0.6729, 0.5268, 1.0]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >=14px Gutters for 6px Dilation)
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
        assert ru1 > ru0 + 0.010 and rv1 > rv0 + 0.010, f"Grid cell too small for {prefix}_{i}"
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
                # theta=pi/2 at s=0 (+Y back), theta=3*pi/2 at s=segs/2 (-Y front -> lu=0.50!)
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

    def add_kaiju_body(self, name: str, role: str, rect: AtlasRect, segs: int = 16):
        """
        Sculpted pear-shaped retro sofubi kaiju body (plump belly, rounded rump, tapered cyclops dome).
        UV layout: lu = 0.50 is exact front center (-Y), lu = 0/1 is back spine (+Y); lv = 0..1 bottom->top!
        """
        # Profile rings: (z, y_shift, rx, ry_front, ry_back)
        profile = [
            (0.225,  0.008, 0.165, 0.150, 0.155),  # lower pelvis underbelly
            (0.295, -0.008, 0.255, 0.242, 0.222),  # wide plump lower belly & rump
            (0.382, -0.020, 0.270, 0.256, 0.232),  # fullest chubby belly core zone
            (0.475, -0.014, 0.246, 0.226, 0.215),  # chest / shoulder girth
            (0.570, -0.010, 0.218, 0.200, 0.190),  # mouth / jaw level
            (0.668, -0.008, 0.200, 0.188, 0.176),  # cheek / lower eye level
            (0.758, -0.004, 0.178, 0.172, 0.160),  # cyclops brow dome
            (0.826,  0.004, 0.128, 0.122, 0.116),  # upper crown
        ]
        n_rings = len(profile)
        verts = [
            Vector((0.0,  0.008, 0.862)),  # top crown pole (idx 0)
            Vector((0.0,  0.008, 0.195)),  # bottom pelvis pole (idx 1)
        ]
        ring_ids = []
        # Build top-to-bottom so ring_ids[0] is crown (v near 0.98) and ring_ids[-1] is pelvis (v near 0.02)
        for z, ys, rx, ryf, ryb in reversed(profile):
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(theta), math.sin(theta)
                # Asymmetric front/back depth so belly protrudes forward (-Y) & rump curves gracefully (+Y)
                ry = ryf if st < 0.0 else ryb
                # Subtle retro sofubi organic fullness
                px = rx * ct
                py = ys + ry * st
                row.append(len(verts))
                verts.append(Vector((px, py, z)))
            ring_ids.append(row)

        total_steps = n_rings + 1
        tris, uvs = [], []
        v_top = 0.98
        v_r0 = 0.98 - 0.96 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r0), (u1, v_r0)))

        for r in range(n_rings - 1):
            va = 0.98 - 0.96 * ((r + 1) / total_steps)
            vb = 0.98 - 0.96 * ((r + 2) / total_steps)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 0.02 + 0.96 / total_steps
        v_bot = 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                rr = major_r + minor_r * math.cos(ph)
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * math.sin(ph) * sz))
                row.append(len(verts)); verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0 = 0.02 + 0.96 * (i / segs_u)
            u1 = 0.02 + 0.96 * ((i + 1) / segs_u)
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0 = 0.02 + 0.96 * (j / segs_v)
                v1 = 0.02 + 0.96 * ((j + 1) / segs_v)
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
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

        verts, rings_idx = [], []

        t_s, n_s, b_s = frames[0]
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.78))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.42) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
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
            p = pts[-1] + t_e * (rm_e * 0.42) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.78))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = 0.02 + 0.96 * ((r + 1) / total_steps), 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_chamfer_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                        rot_euler=(0.0, 0.0, 0.0), ch: float = 0.18):
        """Clean flat-shaded chamfered box (for metallic zipper slider & pull tab)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5

        def to_w(lx, ly, lz):
            return c + (R @ Vector((lx, ly, lz)))

        def oct_ring(rx, ry, z):
            return [
                ( rx * (1 - ch), -ry, z),
                ( rx, -ry * (1 - ch), z),
                ( rx,  ry * (1 - ch), z),
                ( rx * (1 - ch),  ry, z),
                (-rx * (1 - ch),  ry, z),
                (-rx,  ry * (1 - ch), z),
                (-rx, -ry * (1 - ch), z),
                (-rx * (1 - ch), -ry, z),
            ]

        verts = [to_w(0, 0, -hz), to_w(0, 0, hz)]
        r0 = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in oct_ring(hx * 0.92, hy * 0.92, -hz)])
        r1 = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in oct_ring(hx, hy, -hz * 0.65)])
        r2 = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in oct_ring(hx, hy,  hz * 0.65)])
        r3 = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in oct_ring(hx * 0.92, hy * 0.92,  hz)])

        tris, uvs = [], []
        loops = [r0, r1, r2, r3]
        v_lv = [0.04, 0.24, 0.44, 0.62]
        for k in range(3):
            ra, rb = loops[k], loops[k + 1]
            va, vb = v_lv[k], v_lv[k + 1]
            for s in range(8):
                sn = (s + 1) % 8
                u0, u1 = 0.02 + 0.96 * (s / 8.0), 0.02 + 0.96 * ((s + 1) / 8.0)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        for s in range(8):
            sn = (s + 1) % 8
            th0, th1 = 2.0 * math.pi * s / 8.0, 2.0 * math.pi * sn / 8.0
            tris.append((1, r3[s], r3[sn]))
            uvs.append(((0.28, 0.80), (0.28 + 0.14 * math.cos(th0), 0.80 + 0.14 * math.sin(th0)),
                        (0.28 + 0.14 * math.cos(th1), 0.80 + 0.14 * math.sin(th1))))
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.74, 0.80), (0.74 + 0.14 * math.cos(th1), 0.80 + 0.14 * math.sin(th1)),
                        (0.74 + 0.14 * math.cos(th0), 0.80 + 0.14 * math.sin(th0))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_kaiju_foot(self, name: str, role: str, center_xy, yaw_rad: float,
                       width: float, len_back: float, len_front: float, height: float,
                       rect: AtlasRect):
        """Chunky retro sofubi kaiju foot resting FLAT on Z = 0.000!"""
        cx, cy = center_xy
        cr, sr = math.cos(yaw_rad), math.sin(yaw_rad)

        def to_w(lx, ly, lz):
            return Vector((cx + lx * cr - ly * sr, cy + lx * sr + ly * cr, lz))

        def foot_ring(hw, yb, yf, z, front_w_fac=1.12):
            # Rounded trapezoidal kaiju paw: slightly wider across the toes (-Y)!
            return [
                ( hw * front_w_fac * 0.72, -yf, z),
                ( hw * front_w_fac,        -yf * 0.45, z),
                ( hw * 0.96,                yb * 0.40, z),
                ( hw * 0.65,                yb, z),
                (-hw * 0.65,                yb, z),
                (-hw * 0.96,                yb * 0.40, z),
                (-hw * front_w_fac,        -yf * 0.45, z),
                (-hw * front_w_fac * 0.72, -yf, z),
            ]

        hw = width * 0.5
        verts = [
            to_w(0.0, 0.35 * (len_back - len_front), 0.000),      # bottom flat sole center
            to_w(0.0, 0.35 * (len_back - len_front), height),     # top instep dome
        ]
        r_bot = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in foot_ring(hw * 0.96, len_back * 0.96, len_front * 0.96, 0.000)])
        r_mid = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in foot_ring(hw * 1.04, len_back * 1.00, len_front * 1.02, height * 0.48)])
        r_top = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in foot_ring(hw * 0.78, len_back * 0.80, len_front * 0.74, height * 0.90)])

        tris, uvs, sm = [], [], []
        loops = [r_bot, r_mid, r_top]
        v_lv = [0.04, 0.34, 0.62]
        for k in range(2):
            ra, rb = loops[k], loops[k + 1]
            va, vb = v_lv[k], v_lv[k + 1]
            for s in range(8):
                sn = (s + 1) % 8
                u0, u1 = 0.02 + 0.96 * (s / 8.0), 0.02 + 0.96 * ((s + 1) / 8.0)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va))); sm.append(True)

        for s in range(8):
            sn = (s + 1) % 8
            th0, th1 = 2.0 * math.pi * s / 8.0, 2.0 * math.pi * sn / 8.0
            tris.append((1, r_top[s], r_top[sn]))
            uvs.append(((0.28, 0.82), (0.28 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0)),
                        (0.28 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1))))
            sm.append(True)
            tris.append((0, r_bot[sn], r_bot[s]))
            uvs.append(((0.74, 0.82), (0.74 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1)),
                        (0.74 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0))))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Zippermaw Geometry + Deterministic UV Atlas (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_zippermaw_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >=0.016 UV = 16px Gutters for 6px Dilation!) ===
    # Top band (v: 0.640 -> 0.986): Giant Body Hero Map + Giant Cyclops Eyeball + Glowing Belly Orb!
    r_body      = reg(AtlasRect("body",          "kaiju_body",   0.012, 0.642, 0.488, 0.986))
    r_eyeball   = reg(AtlasRect("eyeball",       "cyclops_eye",  0.506, 0.642, 0.742, 0.986))
    r_belly_orb = reg(AtlasRect("belly_orb",     "amber_core",   0.760, 0.642, 0.986, 0.986))

    # Middle band (v: 0.398 -> 0.624): Arms, Legs, Dorsal Zipper Track, Mouth Rim & Eye Rim!
    r_arm_l     = reg(AtlasRect("arm_l",         "vinyl_limb",   0.012, 0.398, 0.156, 0.624))
    r_arm_r     = reg(AtlasRect("arm_r",         "vinyl_limb",   0.174, 0.398, 0.318, 0.624))
    r_leg_l     = reg(AtlasRect("leg_l",         "vinyl_limb",   0.336, 0.398, 0.480, 0.624))
    r_leg_r     = reg(AtlasRect("leg_r",         "vinyl_limb",   0.498, 0.398, 0.642, 0.624))
    r_zipper    = reg(AtlasRect("zipper_track",  "metal_zipper", 0.660, 0.398, 0.788, 0.624))
    r_mouth_rim = reg(AtlasRect("mouth_rim",     "vermilion",    0.806, 0.518, 0.986, 0.624))
    r_eye_rim   = reg(AtlasRect("eye_rim",       "vermilion",    0.806, 0.398, 0.986, 0.500))

    # Bottom grid (v: 0.012 -> 0.380): 36 cells (9 cols x 4 rows, pad=0.008 -> 16px gaps!)
    # for 5 striped horns, mouth cavity, tongue, 8 fangs, belly bezel, slider+pull, hands, feet, 12 claws!
    sub_rects = build_grid_rects("sub", "ivory_claw", 36, cols=9, rows=4,
                                 u0=0.012, v0=0.012, u1=0.988, v1=0.382, pad=0.008)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="ivory_claw", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. CHUNKY PEAR-SHAPED RETRO SOFUBI KAIJU BODY
    # -----------------------------------------------------------------------
    mb.add_kaiju_body("body", "kaiju_body", r_body, segs=16)

    # -----------------------------------------------------------------------
    # 2. FIVE CROWN HORNS (Chunky Blunt Red & Cream Striped Sofubi Fan!)
    # -----------------------------------------------------------------------
    horn_specs = [
        # (name, p_base, p_tip, r_base, r_tip)
        ("horn_0", ( 0.000, -0.006, 0.818), ( 0.000, -0.018, 0.962), 0.056, 0.024),  # chunky center crown horn!
        ("horn_1", (-0.098, -0.002, 0.775), (-0.158, -0.012, 0.896), 0.052, 0.022),  # upper left horn
        ("horn_2", ( 0.098, -0.002, 0.775), ( 0.158, -0.012, 0.896), 0.052, 0.022),  # upper right horn
        ("horn_3", (-0.168,  0.008, 0.702), (-0.244,  0.002, 0.785), 0.046, 0.020),  # lower outer left horn
        ("horn_4", ( 0.168,  0.008, 0.702), ( 0.244,  0.002, 0.785), 0.046, 0.020),  # lower outer right horn
    ]
    for hname, pb, pt, rb, rt in horn_specs:
        mb.add_loft_tube(hname, "striped_horn", [pb, pt], [rb, rt],
                         segs=8, rect=next_sub("striped_horn"), smooth=True)

    # -----------------------------------------------------------------------
    # 3. GIANT CYCLOPS EYE (Sculpted Vermilion Eyelid Rim + Glossy Bloodshot Teal-Iris Orb!)
    # -----------------------------------------------------------------------
    eye_ctr = Vector((0.0, -0.162, 0.730))
    mb.add_torus("eye_rim", "vermilion", eye_ctr, major_r=0.078, minor_r=0.022,
                 segs_u=14, segs_v=5, rect=r_eye_rim,
                 rot_euler=(math.radians(78.0), 0.0, 0.0), scale_xyz=(1.18, 0.84, 0.96), smooth=True)
    mb.add_sphere("eyeball", "cyclops_eye", eye_ctr + Vector((0.0, -0.010, 0.0)), 0.076,
                  segs=14, rings=8, rect=r_eyeball,
                  scale_xyz=(1.12, 0.86, 0.88), rot_euler=(math.radians(-10.0), 0.0, 0.0), smooth=True)

    # -----------------------------------------------------------------------
    # 4. HUGE ROARING FANGED MAW (Vermilion Lips, Deep Cavity, Coral Tongue & 8 Ivory Fangs!)
    # -----------------------------------------------------------------------
    maw_ctr = Vector((0.0, -0.192, 0.568))
    mb.add_torus("mouth_rim", "vermilion", maw_ctr, major_r=0.100, minor_r=0.026,
                 segs_u=14, segs_v=5, rect=r_mouth_rim,
                 rot_euler=(math.radians(86.0), 0.0, 0.0), scale_xyz=(1.16, 0.86, 0.92), smooth=True)
    # Dark crimson inner maw recess backing
    mb.add_sphere("mouth_cavity", "maw_dark", maw_ctr + Vector((0.0, 0.030, 0.0)), 0.098,
                  segs=10, rings=5, rect=next_sub("maw_dark"),
                  scale_xyz=(1.12, 0.65, 0.84), smooth=True)
    # Plump sculpted coral-pink tongue resting inside lower maw!
    mb.add_sphere("tongue", "coral_tongue", maw_ctr + Vector((0.0, 0.008, -0.044)), 0.058,
                  segs=8, rings=5, rect=next_sub("coral_tongue"),
                  scale_xyz=(1.18, 0.85, 0.56), smooth=True)

    # 4 Chunky Upper Conical Ivory Fangs pointing downward from upper lip!
    for fi, (fx, fz_len, fr) in enumerate([
        (-0.072, 0.044, 0.017),
        (-0.024, 0.052, 0.019),
        ( 0.024, 0.052, 0.019),
        ( 0.072, 0.044, 0.017),
    ]):
        fy = -0.202 + abs(fx) * 0.24
        fz_top = maw_ctr.z + 0.076 - abs(fx) * 0.22
        mb.add_loft_tube(f"fang_u{fi}", "ivory_claw",
                         [(fx, fy, fz_top), (fx * 1.02, fy - 0.008, fz_top - fz_len)],
                         [fr, 0.0038], segs=5, rect=next_sub("ivory_claw"), smooth=True)

    # 4 Chunky Lower Conical Ivory Fangs pointing upward from lower lip!
    for fi, (fx, fz_len, fr) in enumerate([
        (-0.068, 0.042, 0.016),
        (-0.022, 0.048, 0.018),
        ( 0.022, 0.048, 0.018),
        ( 0.068, 0.042, 0.016),
    ]):
        fy = -0.204 + abs(fx) * 0.24
        fz_bot = maw_ctr.z - 0.074 + abs(fx) * 0.20
        mb.add_loft_tube(f"fang_l{fi}", "ivory_claw",
                         [(fx, fy, fz_bot), (fx * 1.02, fy - 0.008, fz_bot + fz_len)],
                         [fr, 0.0038], segs=5, rect=next_sub("ivory_claw"), smooth=True)

    # -----------------------------------------------------------------------
    # 5. GLOWING FIERY-AMBER BELLY CORE ORB + RAISED VERMILION BEZEL RING!
    # -----------------------------------------------------------------------
    belly_ctr = Vector((0.0, -0.236, 0.360))
    mb.add_torus("belly_ring", "vermilion", belly_ctr, major_r=0.090, minor_r=0.018,
                 segs_u=14, segs_v=5, rect=next_sub("vermilion"),
                 rot_euler=(math.radians(96.0), 0.0, 0.0), scale_xyz=(0.98, 1.06, 0.90), smooth=True)
    mb.add_sphere("belly_orb", "amber_core", belly_ctr + Vector((0.0, -0.006, 0.0)), 0.086,
                  segs=12, rings=6, rect=r_belly_orb,
                  scale_xyz=(0.96, 0.58, 1.04), smooth=True)

    # -----------------------------------------------------------------------
    # 6. SIGNATURE METALLIC DORSAL ZIPPER TRACK, SLIDER CARRIAGE & PULL TAB!
    # -----------------------------------------------------------------------
    # Curves tightly down the back spine (+Y) embedded cleanly halfway into the vinyl body!
    zip_pts = [
        (0.0, 0.154, 0.744),  # upper nape behind crown
        (0.0, 0.178, 0.658),  # upper back (slider mounts here!)
        (0.0, 0.202, 0.558),  # mid upper spine
        (0.0, 0.226, 0.452),  # widest rounded back
        (0.0, 0.226, 0.348),  # lower curved rump
        (0.0, 0.198, 0.268),  # lower rump zipper stop
    ]
    mb.add_loft_tube("zipper_track", "metal_zipper", zip_pts,
                     [(0.026, 0.018), (0.028, 0.020), (0.028, 0.020), (0.028, 0.020), (0.026, 0.019), (0.022, 0.016)],
                     segs=8, rect=r_zipper, up_hint=(0.0, 1.0, 0.0), smooth=False)

    # Chunky antique brushed-steel zipper slider carriage + hanging pull tab near upper spine!
    mb.add_chamfer_box("zipper_slider", "metal_pull", (0.0, 0.190, 0.678), (0.044, 0.032, 0.052),
                       rect=next_sub("metal_pull"), rot_euler=(math.radians(-16.0), 0.0, 0.0))
    mb.add_chamfer_box("zipper_pull", "metal_pull", (0.0, 0.222, 0.625), (0.038, 0.014, 0.088),
                       rect=next_sub("metal_pull"), rot_euler=(math.radians(-18.0), 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 7. CHUNKY RIBBED TEAL ARMS, ZIGZAG WRIST CUFFS & 3-CLAWED KAIJU HANDS!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_arm in ((-1, "l", r_arm_l), (1, "r", r_arm_r)):
        arm_pts = [
            (side * 0.175, -0.015, 0.515),  # shoulder solidly inside torso
            (side * 0.252, -0.068, 0.482),  # chunky ribbed bicep
            (side * 0.278, -0.148, 0.486),  # forward forearm & zigzag cuff
            (side * 0.284, -0.212, 0.500),  # wrist
        ]
        mb.add_loft_tube(f"arm_{s_lbl}", "vinyl_limb", arm_pts,
                         [(0.075, 0.072), (0.068, 0.066), (0.062, 0.060), (0.052, 0.050)],
                         segs=8, rect=r_arm, smooth=True)

        h_ctr = Vector((side * 0.288, -0.240, 0.506))
        mb.add_sphere(f"hand_{s_lbl}", "vinyl_skin", h_ctr, 0.056, segs=8, rings=4,
                      rect=next_sub("vinyl_skin"), scale_xyz=(1.05, 1.12, 0.90), smooth=True)

        # 3 Chunky Splayed Cream-Ivory Hand Claws!
        claw_offsets = [
            (side * -0.028, -0.036,  0.022, side * -0.018, -0.044,  0.008),  # inner upper thumb-claw
            (side *  0.006, -0.042,  0.008, side *  0.008, -0.048, -0.006),  # center claw
            (side *  0.036, -0.034, -0.014, side *  0.028, -0.042, -0.016),  # outer lower claw
        ]
        for ci, (ox, oy, oz, dx, dy, dz) in enumerate(claw_offsets):
            p0 = h_ctr + Vector((ox, oy, oz))
            p1 = p0 + Vector((dx, dy, dz))
            mb.add_loft_tube(f"claw_{s_lbl}{ci}", "ivory_claw", [p0, p1],
                             [0.018, 0.0048], segs=5, rect=next_sub("ivory_claw"), smooth=True)

    # -----------------------------------------------------------------------
    # 8. WIDE-STANCE STOCKY RIBBED LEGS, ZIGZAG ANKLE CUFFS & FLAT 3-TOED FEET (Z=0.0!)
    # -----------------------------------------------------------------------
    for side, s_lbl, r_leg in ((-1, "l", r_leg_l), (1, "r", r_leg_r)):
        yaw = side * math.radians(-16.0)
        leg_pts = [
            (side * 0.132,  0.002, 0.312),  # chunky hip solidly inside lower body
            (side * 0.184, -0.038, 0.228),  # sturdy bent kaiju knee
            (side * 0.194, -0.020, 0.140),  # muscular shin
            (side * 0.194, -0.012, 0.070),  # zigzag ankle cuff entering foot!
        ]
        mb.add_loft_tube(f"leg_{s_lbl}", "vinyl_limb", leg_pts,
                         [(0.106, 0.102), (0.092, 0.088), (0.078, 0.074), (0.068, 0.064)],
                         segs=8, rect=r_leg, smooth=True)

        f_xy = (side * 0.200, -0.048)
        mb.add_kaiju_foot(f"foot_{s_lbl}", "vinyl_skin", f_xy, yaw_rad=yaw,
                          width=0.154, len_back=0.094, len_front=0.122, height=0.088,
                          rect=next_sub("vinyl_skin"))

        # 3 Plump Rounded Cream-Ivory Kaiju Toe Claws along the front of each foot!
        cr, sr = math.cos(yaw), math.sin(yaw)
        for ti, lx in enumerate((-0.046, 0.0, 0.046)):
            ly = -0.112 + abs(lx) * 0.22
            wx = f_xy[0] + lx * cr - ly * sr
            wy = f_xy[1] + lx * sr + ly * cr
            mb.add_sphere(f"toe_{s_lbl}{ti}", "ivory_claw", (wx, wy, 0.030), 0.024,
                          segs=6, rings=4, rect=next_sub("ivory_claw"),
                          scale_xyz=(0.94, 1.24, 1.04), rot_euler=(0.0, 0.0, yaw), smooth=True)

    assert sub_idx <= 36, f"Exceeded sub_rects grid: {sub_idx}"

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
# Procedural 4 x 1024x1024 Retro Sofubi Vinyl & Brushed-Steel PBR Painter
# (Clean 6px UV gutter dilation — ZERO seam bleed!)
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

    TEAL_LO = np.array([0.130, 0.275, 0.325], dtype=np.float32)
    TEAL_HI = np.array([0.265, 0.455, 0.505], dtype=np.float32)
    RED_LO  = np.array([0.520, 0.120, 0.085], dtype=np.float32)
    RED_HI  = np.array([0.755, 0.215, 0.145], dtype=np.float32)
    CREAM   = np.array([0.855, 0.785, 0.615], dtype=np.float32)
    SCUFF   = np.array([0.720, 0.620, 0.440], dtype=np.float32)
    STEEL_LO = np.array([0.34, 0.33, 0.32], dtype=np.float32)
    STEEL_HI = np.array([0.84, 0.82, 0.78], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.19, 0.35, 0.40], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.58
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "kaiju_body":
            # === RETRO SOFUBI TEAL VINYL + VINTAGE VERMILION & CREAM ZIGZAG STARBURST MASKS! ===
            n_v = _smooth_noise_2d(lu, lv, seed=10, freq_u=10.0, freq_v=10.0, octaves=4)
            n_wear = _smooth_noise_2d(lu, lv, seed=17, freq_u=18.0, freq_v=16.0, octaves=3)
            # Subtle organic sofubi vinyl hide wrinkles & horizontal kaiju ribbing
            wrinkle = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 18.0 + 0.35 * n_v))
            h_v = np.clip(0.55 * n_v + 0.45 * wrinkle, 0.0, 1.0)

            col = TEAL_LO[None, None, :] * (1.0 - h_v[:, :, None]) + TEAL_HI[None, None, :] * h_v[:, :, None]
            red_c = RED_LO[None, None, :] * (1.0 - n_v[:, :, None]) + RED_HI[None, None, :] * n_v[:, :, None]

            # 1) BELLY STARBURST MASK (centered at lu=0.50, lv=0.27 — right around the glowing belly core!)
            dx_b = (lu - 0.50) * 1.95
            dy_b = (lv - 0.27) * 1.15
            rad_b = np.sqrt(dx_b * dx_b + dy_b * dy_b)
            ang_b = np.arctan2(dy_b, dx_b)
            # Sharp 12-point vintage sofubi starburst zigzag boundary!
            zig_b = 0.048 * np.abs(((ang_b * 12.0 / (2.0 * math.pi)) % 1.0) * 2.0 - 1.0)
            r_cream_b = 0.255 + zig_b
            r_red_b   = 0.208 + zig_b
            m_cream_b = np.clip((r_cream_b - rad_b) / 0.012, 0.0, 1.0)
            m_red_b   = np.clip((r_red_b - rad_b) / 0.012, 0.0, 1.0)
            col = col * (1.0 - m_cream_b[:, :, None]) + CREAM[None, None, :] * m_cream_b[:, :, None]
            col = col * (1.0 - m_red_b[:, :, None]) + red_c * m_red_b[:, :, None]

            # 2) FACE / EYE / MAW ZIGZAG MASK (centered at lu=0.50, lv=0.68 — bold cream & red spikes around face!)
            dx_f = (lu - 0.50) * 2.05
            dy_f = (lv - 0.68) * 1.18
            rad_f = np.sqrt(dx_f * dx_f + dy_f * dy_f)
            ang_f = np.arctan2(dy_f, dx_f)
            zig_f = 0.044 * np.abs(((ang_f * 14.0 / (2.0 * math.pi)) % 1.0) * 2.0 - 1.0)
            r_cream_f = 0.245 + zig_f
            r_red_f   = 0.200 + zig_f
            m_cream_f = np.clip((r_cream_f - rad_f) / 0.012, 0.0, 1.0)
            m_red_f   = np.clip((r_red_f - rad_f) / 0.012, 0.0, 1.0)
            col = col * (1.0 - m_cream_f[:, :, None]) + CREAM[None, None, :] * m_cream_f[:, :, None]
            col = col * (1.0 - m_red_f[:, :, None]) + red_c * m_red_f[:, :, None]

            # 3) Deep crimson-black shadow directly behind the open roaring mouth cavity
            d_maw = np.sqrt(((lu - 0.50) / 0.082) ** 2 + ((lv - 0.56) / 0.088) ** 2)
            m_maw = np.clip((1.0 - d_maw) / 0.15, 0.0, 1.0)
            col = col * (1.0 - m_maw[:, :, None]) + np.array([0.11, 0.025, 0.025], dtype=np.float32)[None, None, :] * m_maw[:, :, None]

            # 4) Vintage sofubi dry-brush tan scuffing along raised ribs & crease wear!
            scuff_m = np.clip((n_wear - 0.60) / 0.26, 0.0, 1.0) * (0.34 + 0.36 * wrinkle)
            col = col * (1.0 - 0.44 * scuff_m[:, :, None]) + SCUFF[None, None, :] * (0.44 * scuff_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_v, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.60 - 0.14 * h_v + 0.10 * scuff_m, 0.42, 0.76)  # vintage satin sofubi vinyl
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_v, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cyclops_eye":
            # === GIANT GLOSSY BLOODSHOT TEAL-EMERALD CYCLOPS EYE (crisp circular iris at lu=0.50, lv=0.50!) ===
            n_e = _smooth_noise_2d(lu, lv, seed=25, freq_u=14.0, freq_v=14.0, octaves=3)
            # Warm glossy vintage cream sclera
            sclera = np.array([0.92, 0.88, 0.77], dtype=np.float32)[None, None, :] * (0.94 + 0.08 * n_e[:, :, None])

            # Correct spherical UV aspect ratio (lu spans 360 deg on wider X, lv spans 180 deg on shorter Z)
            # -> scale dx by 2.85 and dy by 1.18 so the iris renders as a RAZOR-SHARP CIRCLE!
            dx = (lu - 0.50) * 2.85
            dy = (lv - 0.50) * 1.18
            rad = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)
            veins = np.exp(-((np.sin(ang * 9.0 + 3.2 * n_e) / 0.11) ** 2)) * np.clip((rad - 0.24) / 0.14, 0.0, 1.0)
            col = sclera * (1.0 - 0.62 * veins[:, :, None]) + np.array([0.74, 0.14, 0.12], dtype=np.float32)[None, None, :] * (0.62 * veins[:, :, None])

            # Deep dark teal outer iris limbal ring + vibrant radial teal-emerald & gold-flecked circular iris!
            iris_r = 0.27
            limbal = np.clip((iris_r + 0.028 - rad) / 0.018, 0.0, 1.0)
            iris_in = np.clip((iris_r - rad) / 0.016, 0.0, 1.0)
            rays = 0.5 + 0.5 * np.sin(ang * 26.0 + 1.8 * n_e)
            iris_col = (
                np.array([0.05, 0.30, 0.34], dtype=np.float32)[None, None, :] * (1.0 - rays[:, :, None])
                + np.array([0.14, 0.58, 0.54], dtype=np.float32)[None, None, :] * rays[:, :, None]
            )
            # Warm golden-amber starburst ring around pupil (matching zippermaw.jpg!)
            gold_ring = np.exp(-(((rad - 0.155) / 0.042) ** 2)) * (0.45 + 0.55 * rays)
            iris_col = iris_col * (1.0 - 0.52 * gold_ring[:, :, None]) + np.array([0.92, 0.78, 0.30], dtype=np.float32)[None, None, :] * (0.52 * gold_ring[:, :, None])

            col = col * (1.0 - limbal[:, :, None]) + np.array([0.03, 0.10, 0.12], dtype=np.float32)[None, None, :] * limbal[:, :, None]
            col = col * (1.0 - iris_in[:, :, None]) + iris_col * iris_in[:, :, None]

            # Deep crisp circular black cyclops pupil!
            pup = np.clip((0.112 - rad) / 0.014, 0.0, 1.0)
            col = col * (1.0 - pup[:, :, None]) + np.array([0.015, 0.015, 0.02], dtype=np.float32)[None, None, :] * pup[:, :, None]

            # Crisp circular glossy studio catchlight glint on upper-left of iris/pupil!
            gl1 = np.exp(-((((lu - 0.478) * 2.85) / 0.068) ** 2 + (((lv - 0.555) * 1.18) / 0.068) ** 2))
            gl2 = np.exp(-((((lu - 0.522) * 2.85) / 0.034) ** 2 + (((lv - 0.452) * 1.18) / 0.034) ** 2))
            col = np.clip(col + (0.95 * gl1 + 0.55 * gl2)[:, :, None], 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09  # ultra-glossy glassy acrylic sofubi toy eye!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(iris_col * iris_in[:, :, None] * 0.08 + (gl1 * 0.22)[:, :, None], 0.0, 0.28)

        elif rect.role == "amber_core":
            # === DEEP FIERY MOLTEN-AMBER BELLY CORE ORB (rich glowing amber-gold -> vivid molten orange!) ===
            n_c = _smooth_noise_2d(lu, lv, seed=33, freq_u=7.0, freq_v=7.0, octaves=4)
            n_swirl = _smooth_noise_2d(lu, lv, seed=77, freq_u=11.0, freq_v=11.0, octaves=3)
            dx = (lu - 0.50) * 2.4
            dy = (lv - 0.50) * 1.8
            rad = np.sqrt(dx * dx + dy * dy)
            hot = np.clip(1.0 - rad * 1.08 + 0.34 * (n_c - 0.5) + 0.16 * (n_swirl - 0.5), 0.0, 1.0)
            c_edge = np.array([0.78, 0.16, 0.01], dtype=np.float32)
            c_mid  = np.array([0.98, 0.44, 0.02], dtype=np.float32)
            c_hot  = np.array([1.00, 0.86, 0.14], dtype=np.float32)
            t1 = np.clip(hot * 2.0, 0.0, 1.0)
            t2 = np.clip(hot * 2.0 - 1.0, 0.0, 1.0)
            col = c_edge[None, None, :] * (1.0 - t1[:, :, None]) + c_mid[None, None, :] * t1[:, :, None]
            col = col * (1.0 - t2[:, :, None]) + c_hot[None, None, :] * t2[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14  # glossy translucent-look amber core!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_c, strength=0.7)
            emi[y0:y1, x0:x1] = np.clip(col * (0.48 + 0.52 * hot[:, :, None]), 0.0, 1.0)

        elif rect.role == "vinyl_limb":
            # === RIBBED TEAL-BLUE SOFUBI LIMBS WITH CREAM/VERMILION ZIGZAG WRIST & ANKLE CUFFS! ===
            # Note: loft_tube maps lu along limb (0=shoulder/hip -> 1=wrist/ankle!), lv around circumference!
            n_l = _smooth_noise_2d(lu, lv, seed=45 + idx, freq_u=12.0, freq_v=8.0, octaves=3)
            n_w = _smooth_noise_2d(lu, lv, seed=55 + idx, freq_u=16.0, freq_v=14.0, octaves=3)
            # Chunky horizontal sofubi accordion folds along limb!
            ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 11.0)
            h_l = np.clip(0.65 * ribs + 0.35 * n_l, 0.0, 1.0)
            col = TEAL_LO[None, None, :] * (1.0 - h_l[:, :, None]) + TEAL_HI[None, None, :] * h_l[:, :, None]
            red_c = RED_LO[None, None, :] * (1.0 - n_l[:, :, None]) + RED_HI[None, None, :] * n_l[:, :, None]

            # Bold cream-bordered vermilion zigzag cuff near wrist/ankle (lu ~ 0.62..0.90)!
            zig = 0.048 * np.abs(((lv * 6.0) % 1.0) * 2.0 - 1.0)
            m_cream = np.clip((lu - (0.58 + zig)) / 0.016, 0.0, 1.0) * np.clip(((0.90 + zig * 0.5) - lu) / 0.016, 0.0, 1.0)
            m_red   = np.clip((lu - (0.63 + zig)) / 0.016, 0.0, 1.0) * np.clip(((0.86 + zig * 0.5) - lu) / 0.016, 0.0, 1.0)
            col = col * (1.0 - m_cream[:, :, None]) + CREAM[None, None, :] * m_cream[:, :, None]
            col = col * (1.0 - m_red[:, :, None]) + red_c * m_red[:, :, None]

            # Vintage scuff dry-brush on raised rib crests
            scuff_m = np.clip((n_w - 0.58) / 0.25, 0.0, 1.0) * ribs
            col = col * (1.0 - 0.40 * scuff_m[:, :, None]) + SCUFF[None, None, :] * (0.40 * scuff_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_l, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.60 - 0.14 * h_l + 0.08 * scuff_m, 0.42, 0.74)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_l, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "vinyl_skin":
            # === WEATHERED TEAL-BLUE SOFUBI HANDS & FEET ===
            n_s = _smooth_noise_2d(lu, lv, seed=70 + idx, freq_u=9.0, freq_v=9.0, octaves=3)
            col = TEAL_LO[None, None, :] * (1.0 - n_s[:, :, None]) + TEAL_HI[None, None, :] * n_s[:, :, None]
            scuff_m = np.clip((n_s - 0.62) / 0.25, 0.0, 1.0)
            col = col * (1.0 - 0.38 * scuff_m[:, :, None]) + SCUFF[None, None, :] * (0.38 * scuff_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * n_s, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 + 0.12 * scuff_m, 0.46, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "striped_horn":
            # === ALTERNATING VINTAGE CREAM & VERMILION-RED STRIPED CROWN HORNS! ===
            # Note: visible loft body spans lu in [0.36..0.70] + rounded tip [0.70..1.00]!
            n_h = _smooth_noise_2d(lu, lv, seed=90 + idx, freq_u=10.0, freq_v=8.0, octaves=3)
            # Crisp 4 visible bands along exposed horn: cream base -> red mid-band -> cream upper -> red tip!
            m_red = (
                np.clip((lu - 0.44) / 0.025, 0.0, 1.0) * np.clip((0.58 - lu) / 0.025, 0.0, 1.0)
                + np.clip((lu - 0.70) / 0.025, 0.0, 1.0)
            )
            m_red = np.clip(m_red, 0.0, 1.0)
            red_c = RED_LO[None, None, :] * (1.0 - n_h[:, :, None]) + RED_HI[None, None, :] * n_h[:, :, None]
            col = CREAM[None, None, :] * (1.0 - m_red[:, :, None]) + red_c * m_red[:, :, None]
            # Vintage cream scuff wear along horn ridges
            scuff_m = np.clip((n_h - 0.60) / 0.25, 0.0, 1.0)
            col = col * (1.0 - 0.30 * scuff_m[:, :, None]) + SCUFF[None, None, :] * (0.30 * scuff_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * n_h, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.54 + 0.14 * scuff_m, 0.44, 0.70)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_h, strength=1.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "vermilion":
            # === SCULPTED CORAL-VERMILION EYELID RIM, LIPS & BELLY BEZEL ===
            n_r = _smooth_noise_2d(lu, lv, seed=110 + idx, freq_u=10.0, freq_v=10.0, octaves=3)
            col = RED_LO[None, None, :] * (1.0 - n_r[:, :, None]) + RED_HI[None, None, :] * n_r[:, :, None]
            scuff_m = np.clip((n_r - 0.64) / 0.24, 0.0, 1.0)
            col = col * (1.0 - 0.32 * scuff_m[:, :, None]) + SCUFF[None, None, :] * (0.32 * scuff_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * n_r, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.52 + 0.12 * scuff_m, 0.40, 0.68)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_r, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "maw_dark":
            # === DEEP DARK CRIMSON-BROWN ROARING MAW INTERIOR ===
            n_m = _smooth_noise_2d(lu, lv, seed=120, freq_u=6.0, freq_v=6.0, octaves=2)
            col = np.array([0.14, 0.032, 0.028], dtype=np.float32)[None, None, :] * (0.75 + 0.45 * n_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.65
            orm[y0:y1, x0:x1, 1] = 0.48
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "coral_tongue":
            # === SCULPTED GLOSSY PINKISH-CORAL TONGUE ===
            n_t = _smooth_noise_2d(lu, lv, seed=125, freq_u=8.0, freq_v=8.0, octaves=3)
            col = np.array([0.62, 0.19, 0.17], dtype=np.float32)[None, None, :] * (1.0 - n_t[:, :, None]) + np.array([0.84, 0.34, 0.28], dtype=np.float32)[None, None, :] * n_t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = 0.34
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_t, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ivory_claw":
            # === VINTAGE IVORY-CREAM FANGS, HAND CLAWS & TOE CLAWS ===
            n_c = _smooth_noise_2d(lu, lv, seed=140 + idx, freq_u=6.0, freq_v=6.0, octaves=3)
            base_grad = np.clip(0.75 + 0.28 * lu, 0.72, 1.05)  # slightly warmer weathered base -> brighter tip!
            col = np.array([0.90, 0.84, 0.68], dtype=np.float32)[None, None, :] * base_grad[:, :, None] * (0.90 + 0.14 * n_c[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * lu, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.12 * lu, 0.26, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(n_c, strength=1.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "metal_zipper":
            # === GLEAMING INTERLOCKING BRUSHED-STEEL DORSAL ZIPPER TRACK! ===
            # Alternating zipper teeth along lu (spine length) + dark fabric tape edges along lv!
            n_z = _smooth_noise_2d(lu, lv, seed=180, freq_u=24.0, freq_v=12.0, octaves=3)
            teeth_a = np.clip(np.sin(2.0 * math.pi * lu * 28.0) * 2.4 + 0.5, 0.0, 1.0)
            teeth_b = np.clip(np.sin(2.0 * math.pi * (lu * 28.0 + 0.5)) * 2.4 + 0.5, 0.0, 1.0)
            # Interlocking left/right zipper teeth rows
            is_left = (lv < 0.50).astype(np.float32)
            teeth = teeth_a * is_left + teeth_b * (1.0 - is_left)
            # Dark canvas tape margins near outer seam edges
            tape_mask = np.clip((np.abs(lv - 0.50) - 0.34) / 0.06, 0.0, 1.0)
            h_z = np.clip((0.72 * teeth + 0.28 * n_z) * (1.0 - tape_mask), 0.0, 1.0)

            metal_c = STEEL_LO[None, None, :] * (1.0 - h_z[:, :, None]) + STEEL_HI[None, None, :] * h_z[:, :, None]
            tape_c = np.array([0.16, 0.15, 0.13], dtype=np.float32)[None, None, :]
            col = metal_c * (1.0 - tape_mask[:, :, None]) + tape_c * tape_mask[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h_z, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 * (1.0 - tape_mask) + 0.78 * tape_mask, 0.20, 0.82)
            orm[y0:y1, x0:x1, 2] = np.clip(0.92 * (1.0 - tape_mask), 0.0, 0.94)  # crisp metallic steel teeth!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_z, strength=3.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "metal_pull":
            # === CHUNKY BRUSHED-STEEL ZIPPER SLIDER & SLOTTED PULL TAB ===
            n_p = _smooth_noise_2d(lu, lv, seed=195 + idx, freq_u=14.0, freq_v=6.0, octaves=3)
            # Dark recessed pull-tab slot detail on front face
            slot = np.exp(-(((lu - 0.28) / 0.05) ** 2 + ((lv - 0.80) / 0.05) ** 2))
            h_p = np.clip((0.55 + 0.45 * n_p) * (1.0 - 0.65 * slot), 0.0, 1.0)
            col = STEEL_LO[None, None, :] * (1.0 - h_p[:, :, None]) + STEEL_HI[None, None, :] * h_p[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_p, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.26 - 0.08 * n_p, 0.18, 0.34)
            orm[y0:y1, x0:x1, 2] = 0.92  # gleaming antique steel hardware!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_p, strength=2.2)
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
# Single OPAQUE PBR Material (M_Zippermaw)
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
    bsdf.inputs["Emission Strength"].default_value = 1.60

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

    world = bpy.data.worlds.new("Zippermaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.10), t, 155.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.96, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.90), t, 130.0, 1.7, (1.0, 0.97, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  92.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="zippermaw_proof_"))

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

    # Matched 3/4 matching zippermaw.jpg angle (viewer looking from front-left showing zipper edge & face!)
    im_3q = render_view("matched_3q", (-0.88, -1.52, 0.56), (0.0, 0.0, 0.49), lens=50.0)
    im_front = render_view("front", (0.0, -1.78, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    # Side/Back 3/4 showcasing the gleaming metallic dorsal zipper track & pull tab!
    im_back_3q = render_view("side_back", (-1.15, 1.38, 0.58), (0.0, 0.0, 0.49), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 4,199t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "zippermaw":
            orig_obj = o
            orig_obj.name = "orig_zippermaw"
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

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.23, 0.25), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.15, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.17, 0.19), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 34, 42), outline=(228, 120, 64))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (zippermaw.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4 (Zipper)", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 26, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(26, 44, 52))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(224, 96, 54), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Zippermaw (zippermaw, Gallery #115, Vinyl) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(196, 220, 228), font=f_sub)

    row_meta = [
        ("COLOR", (46, 102, 118), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 246, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 48, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 242, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(84, 124, 138), width=1)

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
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} retro sofubi kaiju mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_zippermaw_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight shells -> {raw_tris} tris")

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

    print("[4/6] Running check-sculpt.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_json_str = pf_stdout[pf_stdout.find("{"):]
    pf_data = json.loads(pf_json_str)
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    reduction_pct = round((1.0 - tri_count / ORIG_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 115,
        "collection": "Vinyl",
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
        "comparison_vs_original": {
            "original_triangles": ORIG_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": reduction_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
