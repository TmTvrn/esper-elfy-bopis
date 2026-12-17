#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Brood and Bairn (horned_hulk, Gallery #43, Heroes)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for horned_hulk:
  - Target budget: ~2,600-3,600 tris (vs 10,426 raw / 10,096 loop.glb packed tris = ~68% reduction!)
  - 1 OPAQUE PBR material (M_HornedHulk), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=14px inter-material spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "horned_hulk"
  - Extras: {"model": "horned_hulk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures horned_hulk.jpg iconic dual-figure silhouette & loop.glb footprint (~1.00 x 0.56 x 0.96):
      1. Brood — Four-Armed Shaggy Golden-Ochre Horned Titan:
         - Massive hunched shaggy golden-amber furred body with pale cream tribal war-paint
           chevron stripes on brow & shoulders, 4 glowing cyan-teal slit eyes (2 stacked pairs),
           vertical ribbed dark maw, 2 curved ivory lower tusks, and 2 colossal spiraling ribbed
           ivory ram horns framing the face
         - Crossed dark-brown leather chest harness with forged iron rings, leather waist trophy
           belt hung with 5 ivory bone fangs, and studded leather front wrist bracers
         - 2 massive front knuckle-arms planted wide on Z=0, 2 muscular upper back-arms reaching
           menacingly outward left (-X) & right (+X), and 2 grounded hind legs planted behind on Z=0
           for true quadruped 3D side-profile depth — armed with 20 curved dark-steel claws!
      2. Bairn — Glossy Iridescent Teal-Turquoise Cyclops Symbiote Rider (on Brood's +X shoulder):
         - Sleek wet-chitin teal-emerald body with dramatic swept webbed fin-crest, HUGE glowing
           acid-yellow/chartreuse single cyclops eye with sharp vertical black slit pupil, 3 sinuous
           tentacles gripping Brood's shoulder harness, and commanding slender right arm pointing
           straight out (+X)!
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/horned_hulk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/horned_hulk.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "horned_hulk"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_HornedHulk"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_RAW_TRIS = 10426
ORIG_LOOP_TRIS = 10096


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (6px Gutter Dilation Safe)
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
# Watertight Manifold Mesh Primitive Builders (Outward Cap Winding Verified!)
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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_fn=None):
        """UV sphere with seam on +Y (back) so u=0.5 faces -Y (front), sawtooth pole UVs."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                q = deform_fn(q, p)
            return c + (R @ q)

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta), sp * math.sin(theta), cp))
                row.append(len(verts))
                verts.append(xform(p))
            ring_ids.append(row)

        tris, uvs = [], []
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, center, profile_zr: list[tuple[float, float, float]],
                  segs: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth_caps: bool = True):
        """Smooth watertight surface of revolution around local Z with outward-verified dome caps."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.012, 0.30 * min(rx_t, ry_t))
        h_cap_b = min(0.012, 0.30 * min(rx_b, ry_b))

        full_prof = [
            (z_top + h_cap_t * 0.65, rx_t * 0.62, ry_t * 0.62),
            *profile_zr,
            (z_bot - h_cap_b * 0.65, rx_b * 0.62, ry_b * 0.62),
        ]
        verts = [xform(0.0, 0.0, z_top + h_cap_t), xform(0.0, 0.0, z_bot - h_cap_b)]

        ring_ids = []
        for (zp, rx, ry) in full_prof:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(rx * math.cos(theta), ry * math.sin(theta), zp))
            ring_ids.append(row)

        n_rings = len(ring_ids)
        total_steps = n_rings + 1
        tris, uvs, sm = [], [], []

        v_r1 = 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))
            sm.append(smooth_caps)

        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / total_steps
            vb = 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                sm.append(True)
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
                sm.append(True)

        v_last = 1.0 / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))
            sm.append(smooth_caps)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_fang(self, name: str, role: str, base_pos, tip_pos, base_r: float, rect: AtlasRect):
        """Crisp watertight 4-sided bone fang pyramid (6 tris, flat-shaded, zero opposing normals!)."""
        b = Vector(base_pos)
        t = Vector(tip_pos)
        axis = (t - b).normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(axis.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = (ref - axis * ref.dot(axis)).normalized()
        v_ax = axis.cross(u_ax).normalized()

        verts = [t, b + u_ax * base_r, b + v_ax * base_r, b - u_ax * base_r, b - v_ax * base_r]
        tris = [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (1, 4, 3), (1, 3, 2)]
        uvs = [
            ((0.12, 0.95), (0.04, 0.35), (0.24, 0.35)),
            ((0.36, 0.95), (0.26, 0.35), (0.46, 0.35)),
            ((0.60, 0.95), (0.50, 0.35), (0.70, 0.35)),
            ((0.84, 0.95), (0.74, 0.35), (0.94, 0.35)),
            ((0.10, 0.25), (0.10, 0.05), (0.45, 0.05)),
            ((0.10, 0.25), (0.45, 0.05), (0.45, 0.25)),
        ]
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_claw(self, name: str, role: str, p0, p1, p2, r0: float, r1: float, rect: AtlasRect):
        """Sculpted 2-segment curved 4-sided beast talon (14 tris, watertight, flat-shaded)."""
        v0, v1, v2 = Vector(p0), Vector(p1), Vector(p2)
        t0 = (v1 - v0).normalized()
        t1 = (v2 - v0).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        n1 = (n0 - t1 * n0.dot(t1)).normalized()
        b1 = t1.cross(n1).normalized()

        verts = [
            v0 + n0 * r0, v0 + b0 * r0, v0 - n0 * r0, v0 - b0 * r0,  # 0..3 base ring
            v1 + n1 * r1, v1 + b1 * r1, v1 - n1 * r1, v1 - b1 * r1,  # 4..7 mid ring
            v2,                                                       # 8 sharp tip
        ]
        tris, uvs = [], []
        # Base cap (2 tris) in v in [0.02..0.18]
        tris.append((0, 3, 2)); uvs.append(((0.04, 0.04), (0.04, 0.16), (0.18, 0.16)))
        tris.append((0, 2, 1)); uvs.append(((0.04, 0.04), (0.18, 0.16), (0.18, 0.04)))
        # 4 side quads (8 tris) + 4 tip tris in disjoint horizontal bands
        for k in range(4):
            kn = (k + 1) % 4
            u0 = 0.04 + k * 0.23
            u1 = u0 + 0.20
            um = 0.5 * (u0 + u1)
            a, b, c, d = k, kn, 4 + kn, 4 + k
            tris.append((a, b, c)); uvs.append(((u0, 0.24), (u1, 0.24), (u1, 0.62)))
            tris.append((a, c, d)); uvs.append(((u0, 0.24), (u1, 0.62), (u0, 0.62)))
            tris.append((d, c, 8)); uvs.append(((u0, 0.62), (u1, 0.62), (um, 0.96)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, closed_loop: bool = False,
                 squash_n: float = 1.0, squash_b: float = 1.0, ref_vec=None):
        """Smooth parallel-transport tube with rounded dome end-caps."""
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            elif i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        if ref_vec is not None:
            ref = Vector(ref_vec).normalized()
        else:
            ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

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

        if closed_loop:
            t_last, n_last, _ = frames[-1]
            axis = t_last.cross(t0)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_last.dot(t0))))
                n_wrap = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_last).normalized()
            else:
                n_wrap = n_last.copy()
            n_wrap = (n_wrap - t0 * n_wrap.dot(t0)).normalized()
            twist = math.atan2(n_wrap.dot(b0), n_wrap.dot(n0))
            fixed = []
            for i, (ti, ni, bi) in enumerate(frames):
                corr = -twist * (i / n_pts)
                cc, ss = math.cos(corr), math.sin(corr)
                n_new = (ni * cc + bi * ss).normalized()
                fixed.append((ti, n_new, ti.cross(n_new).normalized()))
            frames = fixed

        verts, rings_idx = [], []
        if not closed_loop:
            t_s, n_s, b_s = frames[0]
            r_s = rads[0]
            apex_start = len(verts)
            verts.append(pts[0] - t_s * (r_s * 0.85))

            mid_s = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[0] - t_s * (r_s * 0.45) + (n_s * (math.cos(th) * squash_n) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.72)
                mid_s.append(len(verts)); verts.append(p)
            rings_idx.append(mid_s)

            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    p = pts[i] + (ni * (math.cos(th) * squash_n) + bi * (math.sin(th) * squash_b)) * ri
                    row.append(len(verts)); verts.append(p)
                rings_idx.append(row)

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + t_e * (r_e * 0.45) + (n_e * (math.cos(th) * squash_n) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.72)
                mid_e.append(len(verts)); verts.append(p)
            rings_idx.append(mid_e)

            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 0.85))

            total_rings = len(rings_idx)
            total_steps = total_rings + 1
            tris, uvs = [], []

            u_r0 = 1.0 / total_steps
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
                uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

            for r in range(total_rings - 1):
                ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
                ra, rb = rings_idx[r], rings_idx[r + 1]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

            u_last = total_rings / total_steps
            last_row = rings_idx[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((last_row[j], last_row[jn], apex_end))
                uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)
        else:
            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    p = pts[i] + (ni * (math.cos(th) * squash_n) + bi * (math.sin(th) * squash_b)) * ri
                    row.append(len(verts)); verts.append(p)
                rings_idx.append(row)
            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                ua, ub = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Brood & Bairn (horned_hulk) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_horned_hulk_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=14px inter-material gutters for 6px dilation safety!) ===
    # Zone 1 [0.014..0.436, 0.545..0.986]: Brood Face, Spiral Ivory Horns, Tusks & Trophy Fangs
    r_brood_head  = reg(AtlasRect("brood_head", "brood_face", 0.014, 0.720, 0.274, 0.986))
    horn_rects    = build_grid_rects("horn",    "ivory_horn", 4, cols=2, rows=2, u0=0.288, v0=0.720, u1=0.436, v1=0.986, pad=0.004)
    fang_rects    = build_grid_rects("trophy",  "ivory_fang", 5, cols=5, rows=1, u0=0.014, v0=0.545, u1=0.436, v1=0.704, pad=0.004)
    atlas.extend(horn_rects)
    atlas.extend(fang_rects)

    # Zone 2 [0.458..0.986, 0.545..0.986]: Bairn Giant Glowing Cyclops Eye, Glossy Teal Body & Iron Rings
    r_bairn_eye   = reg(AtlasRect("bairn_eye",  "bairn_eye",  0.458, 0.764, 0.698, 0.986))
    ring_rects    = build_grid_rects("ring",    "forged_iron", 2, cols=2, rows=1, u0=0.458, v0=0.545, u1=0.698, v1=0.748, pad=0.004)
    bairn_rects   = build_grid_rects("bairn",   "bairn_teal",  8, cols=2, rows=4, u0=0.714, v0=0.545, u1=0.986, v1=0.986, pad=0.004)
    atlas.extend(ring_rects)
    atlas.extend(bairn_rects)

    # Zone 3 [0.014..0.618, 0.014..0.522]: Brood Golden-Ochre Fur Body, 4 Arms, Hind Legs & Leather Harness
    r_torso       = reg(AtlasRect("brood_torso", "brood_fur_torso", 0.014, 0.280, 0.240, 0.522))
    leather_rects = build_grid_rects("leather",  "leather_strap",   6, cols=2, rows=3, u0=0.014, v0=0.014, u1=0.240, v1=0.264, pad=0.004)
    fur_rects     = build_grid_rects("fur_part", "brood_fur",      12, cols=4, rows=3, u0=0.252, v0=0.014, u1=0.618, v1=0.522, pad=0.004)
    atlas.extend(leather_rects)
    atlas.extend(fur_rects)

    # Zone 4 [0.638..0.986, 0.014..0.522]: 20 Curved Dark-Steel Beast Claws
    claw_rects    = build_grid_rects("claw", "dark_claw", 20, cols=5, rows=4, u0=0.638, v0=0.014, u1=0.986, v1=0.522, pad=0.003)
    atlas.extend(claw_rects)

    fi = 0  # fur_rects index
    ci = 0  # claw_rects index
    li = 0  # leather_rects index

    # =========================================================================
    # 1. BROOD — HUNCHED GOLDEN-OCHRE SHAGGY TORSO, HEAD, TUSKS & SPIRAL HORNS
    # =========================================================================
    # Hunched forward muscular gorilla/yeti torso (rich 3D depth on Y axis!)
    mb.add_lathe(
        "brood_torso", "brood_fur_torso", (0.000, +0.020, 0.515),
        [
            (+0.225, 0.225, 0.175),  # massive hulking upper shoulders & back hump
            (+0.115, 0.255, 0.205),  # broad shaggy barrel chest
            (-0.025, 0.220, 0.185),  # thick waist
            (-0.155, 0.195, 0.170),  # muscular haunches
            (-0.225, 0.145, 0.130),  # underbelly base
        ],
        segs=12, rect=r_torso, rot_euler=(0.32, 0.0, 0.0),
    )

    # Fierce Broad Alien-Hulk Head nestled low & forward between the colossal shoulders!
    head_ctr = Vector((-0.020, -0.158, 0.625))
    def hulk_head_deform(q: Vector, p_unit: Vector) -> Vector:
        # Heavy menacing brow ridge & broad squared jaw
        if p_unit.y < -0.1:
            q.y *= 1.12
            if p_unit.z < -0.1:
                q.x *= 0.88  # blocky beast muzzle
        if p_unit.z > 0.25:
            q.y += 0.016 * p_unit.z
        return q

    mb.add_sphere(
        "brood_head", "brood_face", head_ctr, 0.118,
        segs=14, rings=9, rect=r_brood_head,
        scale_xyz=(1.08, 1.02, 0.96), rot_euler=(0.12, 0.0, 0.0),
        deform_fn=hulk_head_deform,
    )

    # 2 Thick Curved Ivory Lower Tusks jutting up beside the ribbed vertical maw!
    mb.add_tube(
        "tusk_left", "ivory_horn",
        [(-0.082, -0.225, 0.545), (-0.095, -0.268, 0.556), (-0.088, -0.284, 0.594)],
        [0.024, 0.019, 0.008],
        segs=6, rect=horn_rects[2],
    )
    mb.add_tube(
        "tusk_right", "ivory_horn",
        [(+0.044, -0.225, 0.545), (+0.058, -0.268, 0.556), (+0.052, -0.284, 0.594)],
        [0.024, 0.019, 0.008],
        segs=6, rect=horn_rects[3],
    )

    # 2 COLOSSAL SPIRALING RIBBED IVORY RAM HORNS framing BOTH sides of Brood's head!
    # Smooth generous spiral radius so ZERO opposing normals & ZERO shoulder clipping!
    mb.add_tube(
        "horn_left", "ivory_horn",
        [
            (-0.085, -0.165, 0.695),
            (-0.158, -0.170, 0.752),
            (-0.242, -0.175, 0.728),
            (-0.284, -0.195, 0.648),
            (-0.256, -0.228, 0.578),
            (-0.194, -0.248, 0.574),
            (-0.155, -0.252, 0.618),
        ],
        [0.046, 0.048, 0.044, 0.036, 0.028, 0.020, 0.010],
        segs=8, rect=horn_rects[0],
    )
    mb.add_tube(
        "horn_right", "ivory_horn",
        [
            (+0.045, -0.165, 0.695),
            (+0.118, -0.170, 0.748),
            (+0.194, -0.180, 0.720),
            (+0.228, -0.205, 0.646),
            (+0.198, -0.236, 0.584),
            (+0.146, -0.250, 0.584),
            (+0.114, -0.252, 0.622),
        ],
        [0.044, 0.046, 0.042, 0.034, 0.026, 0.018, 0.009],
        segs=8, rect=horn_rects[1],
    )

    # =========================================================================
    # 2. LEATHER CHEST HARNESS, FORGED IRON RINGS, WAIST BELT & 5 TROPHY FANGS
    # =========================================================================
    mb.add_tube(
        "harness_left", "leather_strap",
        [(-0.175, +0.020, 0.715), (-0.188, -0.110, 0.615), (-0.135, -0.185, 0.500), (-0.020, -0.210, 0.435)],
        [0.020, 0.020, 0.020, 0.018],
        segs=5, rect=leather_rects[li], squash_b=0.52,
    ); li += 1
    mb.add_tube(
        "harness_right", "leather_strap",
        [(+0.155, +0.020, 0.715), (+0.165, -0.110, 0.615), (+0.115, -0.185, 0.500), (+0.015, -0.210, 0.435)],
        [0.020, 0.020, 0.020, 0.018],
        segs=5, rect=leather_rects[li], squash_b=0.52,
    ); li += 1

    # Two chunky forged dark-iron rings hanging at center chest!
    mb.add_torus(
        "chest_ring_top", "forged_iron", (-0.005, -0.212, 0.425),
        major_r=0.042, minor_r=0.011, segs_u=10, segs_v=4,
        rect=ring_rects[0], rot_euler=(math.pi * 0.45, 0.0, 0.0),
    )
    mb.add_torus(
        "chest_ring_bot", "forged_iron", (-0.005, -0.214, 0.365),
        major_r=0.032, minor_r=0.009, segs_u=10, segs_v=4,
        rect=ring_rects[1], rot_euler=(math.pi * 0.45, 0.0, 0.0),
    )

    # Leather trophy waist belt wrapping cleanly around waist
    belt_pts = []
    for i in range(12):
        th = 2.0 * math.pi * i / 12
        belt_pts.append((0.205 * math.cos(th), 0.020 + 0.195 * math.sin(th), 0.345 + 0.035 * math.sin(th)))
    mb.add_tube("waist_belt", "leather_strap", belt_pts, 0.018, segs=5, rect=leather_rects[li], closed_loop=True, squash_b=0.62)
    li += 1

    # 5 Hanging Ivory Bone Trophy Fangs arrayed cleanly across front of waist belt!
    for k, ang_d in enumerate([-118.0, -104.0, -90.0, -76.0, -62.0]):
        a = math.radians(ang_d)
        bx = 0.202 * math.cos(a)
        by = 0.020 + 0.192 * math.sin(a)
        bz = 0.345 + 0.035 * math.sin(a) - 0.004
        flen = 0.072 - 0.014 * abs(k - 2)
        mb.add_fang(f"trophy_fang_{k}", "ivory_fang", (bx, by, bz), (bx * 1.04, by - 0.014, bz - flen), 0.014, fang_rects[k])

    # =========================================================================
    # 3. TWO MASSIVE PLANTED FRONT KNUCKLE-ARMS + WRIST BRACERS + 8 CLAWS (Z=0)
    # =========================================================================
    for side_s, tag in [(-1.0, "l"), (+1.0, "r")]:
        # Massive golden-furred front arm sweeping from shoulder down to planted fist!
        mb.add_tube(
            f"front_arm_{tag}", "brood_fur",
            [
                (side_s * 0.215, -0.020, 0.560),
                (side_s * 0.335, -0.075, 0.440),  # colossal bulging bicep/elbow
                (side_s * 0.355, -0.140, 0.255),  # thick shaggy forearm
                (side_s * 0.335, -0.195, 0.088),  # planted wrist!
            ],
            [0.095, 0.092, 0.084, 0.070],
            segs=7, rect=fur_rects[fi],
        ); fi += 1

        # Wide studded dark-leather wrist bracer hugging front forearm!
        mb.add_lathe(
            f"bracer_{tag}", "leather_strap", (side_s * 0.344, -0.172, 0.165),
            [
                (+0.056, 0.086, 0.084),
                (+0.000, 0.082, 0.080),
                (-0.056, 0.078, 0.076),
            ],
            segs=8, rect=leather_rects[li], rot_euler=(0.35, -side_s * 0.12, 0.0),
        ); li += 1

        # Grounded wide clawed front knuckle hand pad (flat bottom at Z = 0.00!)
        pad_c = Vector((side_s * 0.335, -0.220, 0.048))
        mb.add_lathe(
            f"front_hand_{tag}", "brood_fur", pad_c,
            [
                (+0.042, 0.078, 0.082),
                (-0.012, 0.094, 0.102),
                (-0.036, 0.090, 0.098),
            ],
            segs=7, rect=fur_rects[fi], rot_euler=(0.0, 0.0, -side_s * 0.22),
        ); fi += 1

        # 4 Massive Curved Dark-Steel Claws fanning out forward from each planted front hand!
        for ck, ang_d in enumerate([-42.0, -14.0, +14.0, +42.0]):
            a = math.radians(ang_d - side_s * 12.0)
            dx, dy = math.sin(a), -math.cos(a)
            p0 = pad_c + Vector((dx * 0.068, dy * 0.074, -0.004))
            p1 = pad_c + Vector((dx * 0.125, dy * 0.132, +0.004))
            p2 = pad_c + Vector((dx * 0.168, dy * 0.172, -0.042))
            mb.add_claw(f"front_claw_{tag}_{ck}", "dark_claw", p0, p1, p2, 0.022, 0.014, claw_rects[ci]); ci += 1

    # =========================================================================
    # 4. TWO MUSCULAR UPPER BACK-ARMS REACHING WIDE LEFT (-X) & RIGHT (+X)
    # =========================================================================
    # Viewer's left upper arm (-X) raised high & sweeping menacingly outward
    mb.add_tube(
        "upper_arm_l", "brood_fur",
        [
            (-0.155, +0.090, 0.720),
            (-0.285, +0.070, 0.790),
            (-0.405, +0.015, 0.725),
            (-0.445, -0.040, 0.605),
        ],
        [0.068, 0.062, 0.056, 0.048],
        segs=6, rect=fur_rects[fi],
    ); fi += 1
    up_hand_l = Vector((-0.452, -0.055, 0.578))
    mb.add_sphere("upper_hand_l", "brood_fur", up_hand_l, 0.052, segs=6, rings=5, rect=fur_rects[fi], scale_xyz=(1.05, 0.92, 1.15)); fi += 1
    for ck, dz in enumerate([+0.022, 0.0, -0.022]):
        p0 = up_hand_l + Vector((-0.022, -0.018, dz - 0.018))
        p1 = up_hand_l + Vector((-0.056, -0.042, dz - 0.054))
        p2 = up_hand_l + Vector((-0.024, -0.064, dz - 0.098))
        mb.add_claw(f"up_claw_l_{ck}", "dark_claw", p0, p1, p2, 0.016, 0.010, claw_rects[ci]); ci += 1

    # Viewer's right upper arm (+X) sweeping wide out under Bairn's pointing arm!
    mb.add_tube(
        "upper_arm_r", "brood_fur",
        [
            (+0.185, +0.080, 0.675),
            (+0.335, +0.060, 0.655),
            (+0.435, +0.005, 0.565),
            (+0.452, -0.045, 0.455),
        ],
        [0.068, 0.062, 0.055, 0.048],
        segs=6, rect=fur_rects[fi],
    ); fi += 1
    up_hand_r = Vector((+0.455, -0.060, 0.432))
    mb.add_sphere("upper_hand_r", "brood_fur", up_hand_r, 0.052, segs=6, rings=5, rect=fur_rects[fi], scale_xyz=(1.05, 0.92, 1.15)); fi += 1
    for ck, dz in enumerate([+0.022, 0.0, -0.022]):
        p0 = up_hand_r + Vector((+0.020, -0.018, dz - 0.018))
        p1 = up_hand_r + Vector((+0.048, -0.046, dz - 0.052))
        p2 = up_hand_r + Vector((+0.012, -0.068, dz - 0.094))
        mb.add_claw(f"up_claw_r_{ck}", "dark_claw", p0, p1, p2, 0.016, 0.010, claw_rects[ci]); ci += 1

    # =========================================================================
    # 5. TWO STURDY GROUNDED HIND LEGS & CLAWED FEET (Z=0, TRUE 3D DEPTH!)
    # =========================================================================
    for side_s, tag in [(-1.0, "l"), (+1.0, "r")]:
        mb.add_tube(
            f"hind_leg_{tag}", "brood_fur",
            [
                (side_s * 0.145, +0.095, 0.320),
                (side_s * 0.215, +0.165, 0.195),
                (side_s * 0.215, +0.155, 0.068),
            ],
            [0.082, 0.072, 0.056],
            segs=6, rect=fur_rects[fi],
        ); fi += 1
        hpad_c = Vector((side_s * 0.215, +0.135, 0.042))
        mb.add_lathe(
            f"hind_foot_{tag}", "brood_fur", hpad_c,
            [
                (+0.036, 0.062, 0.072),
                (-0.012, 0.074, 0.088),
                (-0.030, 0.070, 0.084),
            ],
            segs=7, rect=fur_rects[fi], rot_euler=(0.0, 0.0, -side_s * 0.25),
        ); fi += 1
        for ck, ang_d in enumerate([-26.0, 0.0, +26.0]):
            a = math.radians(ang_d - side_s * 15.0)
            dx, dy = math.sin(a), -math.cos(a)
            p0 = hpad_c + Vector((dx * 0.058, dy * 0.064, -0.004))
            p1 = hpad_c + Vector((dx * 0.100, dy * 0.108, +0.002))
            p2 = hpad_c + Vector((dx * 0.128, dy * 0.134, -0.034))
            mb.add_claw(f"hind_claw_{tag}_{ck}", "dark_claw", p0, p1, p2, 0.016, 0.010, claw_rects[ci]); ci += 1

    assert fi == len(fur_rects), f"Used {fi} fur rects, expected {len(fur_rects)}"
    assert ci == len(claw_rects), f"Used {ci} claw rects, expected {len(claw_rects)}"

    # =========================================================================
    # 6. BAIRN — GLOSSY IRIDESCENT TEAL CYCLOPS SYMBIOTE RIDER (+X SHOULDER!)
    # =========================================================================
    bi = 0
    bairn_ctr = Vector((+0.192, -0.018, 0.822))

    # Sleek glossy teal alien head with swept-back crest ridge!
    def bairn_head_deform(q: Vector, p_unit: Vector) -> Vector:
        if p_unit.x < -0.1 and p_unit.z > 0.0:
            t = (-p_unit.x) * p_unit.z
            q.x -= 0.055 * t
            q.z += 0.035 * t
        return q

    mb.add_sphere(
        "bairn_head", "bairn_teal", bairn_ctr, 0.082,
        segs=12, rings=8, rect=bairn_rects[bi],
        scale_xyz=(1.12, 0.96, 0.94), rot_euler=(0.05, 0.0, -0.15),
        deform_fn=bairn_head_deform,
    ); bi += 1

    # HUGE LUMINOUS ACID-YELLOW / CHARTREUSE CYCLOPS EYE w/ VERTICAL BLACK SLIT PUPIL!
    mb.add_sphere(
        "bairn_eye", "bairn_eye", bairn_ctr + Vector((+0.022, -0.062, +0.006)), 0.056,
        segs=10, rings=7, rect=r_bairn_eye,
        scale_xyz=(1.08, 0.72, 0.88), rot_euler=(0.0, 0.0, -0.18),
    )

    # Dramatic Swept Webbed Dorsal Fin-Crest curving gracefully back-left above Bairn's head!
    mb.add_tube(
        "bairn_fin_crest", "bairn_teal",
        [
            bairn_ctr + Vector((+0.015, +0.010, +0.058)),
            bairn_ctr + Vector((-0.055, +0.025, +0.105)),
            bairn_ctr + Vector((-0.145, +0.030, +0.095)),
            bairn_ctr + Vector((-0.195, +0.020, +0.055)),
        ],
        [0.036, 0.034, 0.024, 0.009],
        segs=6, rect=bairn_rects[bi], squash_b=0.38,
    ); bi += 1

    # Sleek teal symbiote torso perched solidly on Brood's right shoulder!
    mb.add_sphere(
        "bairn_body", "bairn_teal", (+0.185, +0.015, 0.725), 0.068,
        segs=8, rings=6, rect=bairn_rects[bi], scale_xyz=(1.00, 0.95, 1.15),
    ); bi += 1

    # ICONIC COMMANDING POINTING ARM extending straight out right (+X)!
    mb.add_tube(
        "bairn_point_arm", "bairn_teal",
        [
            (+0.228, -0.012, 0.768),
            (+0.318, -0.028, 0.790),
            (+0.405, -0.042, 0.810),
            (+0.468, -0.048, 0.822),
        ],
        [0.024, 0.018, 0.015, 0.009],
        segs=6, rect=bairn_rects[bi],
    ); bi += 1

    # 3 Sinuous Glossy Teal Tentacles gripping Brood's shoulder & curving forward by cheek!
    mb.add_tube(
        "bairn_tent_front", "bairn_teal",
        [
            (+0.182, -0.032, 0.735),
            (+0.215, -0.095, 0.655),
            (+0.155, -0.155, 0.585),
            (+0.088, -0.175, 0.595),  # curls around by Brood's right cheek just like ref!
        ],
        [0.024, 0.020, 0.016, 0.011],
        segs=5, rect=bairn_rects[bi],
    ); bi += 1
    mb.add_tube(
        "bairn_tent_side", "bairn_teal",
        [
            (+0.215, +0.012, 0.715),
            (+0.265, -0.015, 0.650),
            (+0.282, -0.025, 0.585),
        ],
        [0.024, 0.018, 0.011],
        segs=5, rect=bairn_rects[bi],
    ); bi += 1
    mb.add_tube(
        "bairn_tent_back", "bairn_teal",
        [
            (+0.145, +0.045, 0.745),
            (+0.075, +0.095, 0.735),
            (+0.010, +0.115, 0.685),
        ],
        [0.024, 0.018, 0.011],
        segs=5, rect=bairn_rects[bi],
    ); bi += 1

    # Extra leather strap anchoring Bairn's saddle onto Brood's shoulder
    mb.add_tube(
        "bairn_saddle_strap", "leather_strap",
        [(+0.245, -0.075, 0.675), (+0.275, +0.020, 0.685), (+0.235, +0.110, 0.670)],
        [0.016, 0.016, 0.016],
        segs=5, rect=leather_rects[li], squash_b=0.52,
    ); li += 1

    assert bi <= len(bairn_rects), f"Used {bi} bairn rects, only allocated {len(bairn_rects)}"
    assert li <= len(leather_rects), f"Used {li} leather rects, only allocated {len(leather_rects)}"

    # =========================================================================
    # Normalize to EXACT Save Sparky contract:
    #   Z_min == 0.0, max_extent == 1.0, centered in X/Y at origin (0,0,0), facing -Y
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    extent = max(max_x - min_x, max_y - min_y, max_z - min_z)
    scale = 1.0 / extent

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    me = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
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
# Procedural 4 x 1024x1024 PBR Texture Painter (6px Gutter Dilation, Zero Bleed!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp, tot = 1.0, 0.0
    for oct_i in range(4):
        fu, fv = freq_u * (2 ** oct_i), freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = UV_DILATION_PX):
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

    alb = np.full((H, W, 3), 0.20, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.72
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        if rect.role == "brood_face":
            # Shaggy golden-ochre beast face: pale cream war-paint chevrons, 4 glowing cyan eyes, vertical ribbed maw!
            fur = _smooth_noise_2d(lu * 2.2, lv * 0.8, seed=430, freq_u=16.0, freq_v=6.0)
            c_dk = np.array([0.40, 0.21, 0.06], dtype=np.float32)
            c_lt = np.array([0.78, 0.48, 0.16], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - fur[:, :, None]) + c_lt[None, None, :] * fur[:, :, None]

            sx = (lu - 0.50) * 2.0  # spherical aspect-corrected front coords (-Y at sx=0)
            sy = (lv - 0.50)

            # Pale cream war-paint chevron stripes on forehead (sy in [+0.14..+0.36])!
            chev1 = np.exp(-(((sy - (0.14 + 0.55 * np.abs(sx))) / 0.022) ** 2)) * np.clip((0.26 - np.abs(sx)) / 0.04, 0.0, 1.0)
            chev2 = np.exp(-(((sy - (0.24 + 0.50 * np.abs(sx))) / 0.020) ** 2)) * np.clip((0.18 - np.abs(sx)) / 0.04, 0.0, 1.0)
            warpaint = np.clip(chev1 + chev2, 0.0, 1.0)
            col = col * (1.0 - 0.82 * warpaint[:, :, None]) + np.array([0.92, 0.86, 0.74]) * (0.82 * warpaint[:, :, None])

            # 4 GLOWING CYAN-TEAL SLIT EYES (2 stacked pairs!)
            eye_glow = np.zeros_like(lu, dtype=np.float32)
            for side_s in (-1.0, +1.0):
                for ey_c in (+0.075, +0.008):
                    ex = sx - side_s * 0.145
                    ey = sy - ey_c
                    # Deep dark brow socket crease
                    sock = np.exp(-(((ex) / 0.088) ** 2 + ((ey) / 0.032) ** 2))
                    col = col * (1.0 - 0.72 * sock[:, :, None]) + np.array([0.10, 0.06, 0.04]) * (0.72 * sock[:, :, None])
                    # Luminous teal-cyan iris bead!
                    ed = np.sqrt((ex / 0.056) ** 2 + (ey / 0.022) ** 2)
                    iris = np.clip((1.0 - ed) / 0.20, 0.0, 1.0)
                    col = col * (1.0 - 0.96 * iris[:, :, None]) + np.array([0.08, 0.82, 0.88]) * (0.96 * iris[:, :, None])
                    eye_glow = np.maximum(eye_glow, iris)

            # Dark vertical-ribbed alien beast maw (sy in [-0.26..-0.06], |sx| < 0.18)!
            maw_d = np.sqrt((sx / 0.165) ** 2 + ((sy + 0.165) / 0.095) ** 2)
            maw = np.clip((1.0 - maw_d) / 0.14, 0.0, 1.0)
            ribs = 0.5 + 0.5 * np.cos(sx * 95.0)
            maw_col = np.array([0.12, 0.04, 0.04])[None, None, :] * (1.0 - ribs[:, :, None]) + np.array([0.46, 0.24, 0.20])[None, None, :] * ribs[:, :, None]
            col = col * (1.0 - 0.94 * maw[:, :, None]) + maw_col * (0.94 * maw[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * fur - 0.45 * maw, 0.35, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.65 * eye_glow, 0.14, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * fur - 0.65 * maw + 0.35 * ribs * maw, strength=3.8)
            emi[y0:y1, x0:x1] = np.array([0.10, 0.88, 0.96], dtype=np.float32)[None, None, :] * (0.72 * eye_glow[:, :, None])

        elif rect.role in ("brood_fur_torso", "brood_fur"):
            # Rich shaggy golden-amber ochre fur with dark undercoat & directional fur normal map!
            fur_strand = _smooth_noise_2d(lu * 2.5, lv * 0.7, seed=440 + idx * 9, freq_u=18.0, freq_v=5.0)
            clump = _smooth_noise_2d(lu, lv, seed=445 + idx * 9, freq_u=6.0, freq_v=6.0)
            c_dk = np.array([0.36, 0.18, 0.045], dtype=np.float32)
            c_md = np.array([0.66, 0.37, 0.11], dtype=np.float32)
            c_hi = np.array([0.84, 0.56, 0.20], dtype=np.float32)
            t = np.clip(0.55 * fur_strand + 0.45 * clump, 0.0, 1.0)
            col = c_dk[None, None, :] * (1.0 - t[:, :, None]) + c_md[None, None, :] * t[:, :, None]
            hi_t = np.clip((t - 0.55) * 2.2, 0.0, 1.0)
            col = col * (1.0 - 0.65 * hi_t[:, :, None]) + c_hi[None, None, :] * (0.65 * hi_t[:, :, None])

            # Tribal pale cream shoulder war-paint stripes on front arms & upper torso!
            if rect.role == "brood_fur_torso" or idx % 4 in (0, 1):
                s1 = np.exp(-(((lv - 0.72 - 0.10 * np.sin(lu * 6.28)) / 0.032) ** 2))
                s2 = np.exp(-(((lv - 0.60 - 0.10 * np.sin(lu * 6.28)) / 0.026) ** 2))
                stripe = np.clip(s1 + s2, 0.0, 1.0) * (0.55 + 0.45 * fur_strand)
                col = col * (1.0 - 0.65 * stripe[:, :, None]) + np.array([0.92, 0.85, 0.72]) * (0.65 * stripe[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * t, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.86  # Matte shaggy fur contrast vs glossy Bairn!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.70 * fur_strand + 0.30 * clump, strength=4.2)

        elif rect.role == "ivory_horn":
            # Ribbed weathered pale-ivory spiral ram horns & lower tusks!
            ribs = 0.5 + 0.5 * np.sin(lu * 2.0 * math.pi * 16.0)
            grit = _smooth_noise_2d(lu, lv, seed=460 + idx, freq_u=8.0, freq_v=8.0)
            c_groove = np.array([0.44, 0.36, 0.27], dtype=np.float32)
            c_ivory  = np.array([0.88, 0.83, 0.72], dtype=np.float32)
            t = np.clip(0.65 * ribs + 0.35 * grit, 0.0, 1.0)
            col = c_groove[None, None, :] * (1.0 - t[:, :, None]) + c_ivory[None, None, :] * t[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * ribs, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 - 0.14 * ribs, 0.38, 0.68)  # Semi-matte weathered bone!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.78 * ribs + 0.22 * grit, strength=4.5)

        elif rect.role == "ivory_fang":
            # Pale bone trophy fangs hanging from waist belt
            tip = np.clip((lv - 0.30) / 0.60, 0.0, 1.0)
            col = np.array([0.52, 0.44, 0.33])[None, None, :] * (1.0 - tip[:, :, None]) + np.array([0.92, 0.88, 0.78])[None, None, :] * tip[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "leather_strap":
            # Weathered dark-chocolate leather harness, belt & studded wrist bracers!
            grain = _smooth_noise_2d(lu, lv, seed=470 + idx, freq_u=10.0, freq_v=10.0)
            c_dk = np.array([0.14, 0.09, 0.06], dtype=np.float32)
            c_lt = np.array([0.32, 0.22, 0.15], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - grain[:, :, None]) + c_lt[None, None, :] * grain[:, :, None]

            # Add ivory fang studs & buckle stripes on the wrist bracers (indices 3, 4)!
            if rect.meta.get("index") in (3, 4):
                band = np.exp(-(((lv - 0.76) / 0.06) ** 2)) + np.exp(-(((lv - 0.26) / 0.06) ** 2))
                band = np.clip(band, 0.0, 1.0)
                col = col * (1.0 - 0.40 * band[:, :, None]) + np.array([0.09, 0.06, 0.04]) * (0.40 * band[:, :, None])
                # Painted pale ivory tooth studs along bracer!
                studs = np.exp(-((((lu * 5.0) % 1.0 - 0.5) / 0.14) ** 2 + ((lv - 0.50) / 0.22) ** 2))
                col = col * (1.0 - 0.88 * studs[:, :, None]) + np.array([0.88, 0.83, 0.72]) * (0.88 * studs[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * grain, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.62
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=2.6)

        elif rect.role == "forged_iron":
            # Heavy hammered dark forged-iron chest harness rings (metallic 0.86!)
            pat = _smooth_noise_2d(lu, lv, seed=480 + idx, freq_u=12.0, freq_v=12.0)
            col = np.array([0.28, 0.29, 0.31], dtype=np.float32)[None, None, :] * (0.76 + 0.48 * pat[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.12 * pat, 0.22, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.86
            nrm[y0:y1, x0:x1] = _height_to_normal(pat, strength=2.0)

        elif rect.role == "dark_claw":
            # Glossy dark charcoal-steel curved beast claws with weathered ivory root!
            root = np.clip((0.36 - lv) / 0.16, 0.0, 1.0)
            c_claw = np.array([0.14, 0.13, 0.12], dtype=np.float32)
            c_root = np.array([0.44, 0.36, 0.26], dtype=np.float32)
            col = c_claw[None, None, :] * (1.0 - root[:, :, None]) + c_root[None, None, :] * root[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.26  # Glossy keratin/horn talon sheen!
            orm[y0:y1, x0:x1, 2] = 0.12

        elif rect.role == "bairn_teal":
            # GLOSSY IRIDESCENT TEAL-TURQUOISE WET-CHITIN SYMBIOTE SKIN (BAIRN!)
            # Crisp material & color contrast against Brood's matte golden-ochre fur!
            vein = _smooth_noise_2d(lu, lv, seed=550 + idx * 7, freq_u=7.0, freq_v=7.0)
            c_dk = np.array([0.02, 0.22, 0.28], dtype=np.float32)
            c_md = np.array([0.06, 0.56, 0.62], dtype=np.float32)
            c_hi = np.array([0.28, 0.92, 0.86], dtype=np.float32)
            t1 = np.clip(vein * 1.35, 0.0, 1.0)
            t2 = np.clip((vein - 0.58) * 2.4, 0.0, 1.0)
            col = c_dk[None, None, :] * (1.0 - t1[:, :, None]) + c_md[None, None, :] * t1[:, :, None]
            col = col * (1.0 - 0.65 * t2[:, :, None]) + c_hi[None, None, :] * (0.65 * t2[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * vein, 0.82, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.14 - 0.04 * t2, 0.08, 0.20)  # Mirror-wet bioluminescent chitin!
            orm[y0:y1, x0:x1, 2] = 0.10
            nrm[y0:y1, x0:x1] = _height_to_normal(vein, strength=2.2)
            emi[y0:y1, x0:x1] = np.clip(col * (0.14 + 0.20 * t2[:, :, None]), 0.0, 0.42)

        elif rect.role == "bairn_eye":
            # HUGE GLOWING ACID-YELLOW / CHARTREUSE CYCLOPS EYE w/ RAZOR-SHARP VERTICAL BLACK SLIT PUPIL!
            # u=0.5 faces front (-Y); spherical aspect-corrected coords
            sx = (lu - 0.50) * 2.0
            sy = (lv - 0.50)
            rad = np.sqrt((sx / 0.44) ** 2 + (sy / 0.42) ** 2)

            # Luminous golden-chartreuse center fading through emerald-lime rim to dark teal eyelid!
            c_core = np.array([0.96, 1.00, 0.28], dtype=np.float32)
            c_mid  = np.array([0.46, 0.94, 0.18], dtype=np.float32)
            c_rim  = np.array([0.04, 0.44, 0.42], dtype=np.float32)
            t1 = np.clip(rad * 1.15, 0.0, 1.0)
            t2 = np.clip((rad - 0.55) / 0.42, 0.0, 1.0)
            col = c_core[None, None, :] * (1.0 - t1[:, :, None]) + c_mid[None, None, :] * t1[:, :, None]
            col = col * (1.0 - t2[:, :, None]) + c_rim[None, None, :] * t2[:, :, None]

            # Razor-sharp vertical cat/reptile black slit pupil right in center (sx ~ 0)!
            slit_w = 0.055 * np.clip(1.0 - (sy / 0.28) ** 2, 0.0, 1.0)
            pupil = np.clip((slit_w - np.abs(sx)) / 0.014, 0.0, 1.0) * np.clip((0.28 - np.abs(sy)) / 0.02, 0.0, 1.0)
            col = col * (1.0 - 0.98 * pupil[:, :, None]) + np.array([0.01, 0.02, 0.02]) * (0.98 * pupil[:, :, None])

            # Crisp wet white specular catchlight on upper-left of iris!
            glint = np.exp(-(((sx + 0.12) / 0.075) ** 2 + ((sy - 0.13) / 0.065) ** 2))
            col = col * (1.0 - 0.92 * glint[:, :, None]) + np.array([1.0, 1.0, 0.98]) * (0.92 * glint[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.05  # Glossy wet eyeball!
            orm[y0:y1, x0:x1, 2] = 0.02
            glow_mask = np.clip(1.0 - rad * 0.85, 0.0, 1.0) * (1.0 - 0.95 * pupil)
            emi[y0:y1, x0:x1] = np.clip(col * (0.72 * glow_mask[:, :, None]) + 0.65 * glint[:, :, None], 0.0, 0.98)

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
# Single OPAQUE PBR Material (M_HornedHulk)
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
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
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
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale · Khronos PBR Neutral)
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

    world = bpy.data.worlds.new("HornedHulk_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.45)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 155.0, 1.4, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.6, (0.96, 0.98, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (1.0, 0.97, 0.94))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="horned_hulk_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.46))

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

    # Matched Portrait 3/4 (slightly elevated front-left matching horned_hulk.jpg!)
    im_3q = render_view("portrait_3q", (-0.28, -1.78, 0.72), (0.0, 0.0, 0.44), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.46), (0.0, 0.0, 0.46), lens=50.0)
    # Turned Side / Back 3/4 (shows true 3D quadruped depth, hind legs, upper back arms & Bairn!)
    im_back_3q = render_view("side_back", (1.38, 1.28, 0.68), (0.0, 0.0, 0.44), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original loop.glb (10,426t raw) | RIGHT = New Low-Poly horned_hulk
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "horned_hulk":
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in orig_objs:
        o.name = "orig_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.68
    HERO_SCALE = 0.529  # Exact loop.glb max shelf scale!
    X_SEP = 0.38
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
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
        for txt, cx_px in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_px - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (horned_hulk.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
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

    pct = round((1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0, 1)
    draw.text((16, 10), f"Brood and Bairn (horned_hulk, Gallery #43, Heroes) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (118, 68, 22), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Brood and Bairn (horned_hulk) mesh...")
    obj, atlas, shells_info = build_horned_hulk_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 horned_hulk.glb...")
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
        "display_name": "Brood and Bairn",
        "gallery_source": 43,
        "shelf_zone": "Heroes / scenery/loop.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "uv_gutter_dilation_px": UV_DILATION_PX,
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
            "original_gallery_raw_triangles": ORIG_RAW_TRIS,
            "original_loop_glb_triangles": ORIG_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_vs_raw_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2),
            "triangle_reduction_vs_loop_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_LOOP_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [1.0, 0.5644, 0.9553],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
