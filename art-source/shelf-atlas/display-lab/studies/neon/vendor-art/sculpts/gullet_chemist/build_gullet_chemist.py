#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Vintner Sour (gullet_chemist, Gallery #50, Gloop Lab Island)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for gullet_chemist + gullet_chemist_shell:
  - Target budget: ~2,600-3,800 tris (vs 14,831 combined station.glb packed tris = ~76% reduction!)
  - Consolidates paired transparent glass shell ("gullet_chemist_shell", 664 tris) into
    1 single OPAQUE PBR material (M_GulletChemist), 4 x 1024x1024 PNGs with 6px UV gutter dilation
    and >=14px inter-material spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "gullet_chemist"
  - Extras: {"model": "gullet_chemist", "study": "neon-vendor-sculpts", "expected_assemblies": 1,
             "replaces_transparent_shell": True, "replaces_shell_id": "gullet_chemist_shell"}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures gullet_chemist.jpg iconic silhouette & station.glb footprint (~0.87 x 0.52 x 1.00):
      1. Plump glossy wet-burgundy amphibian-alchemist belly, short sturdy webbed legs/feet
         grounded flat on Z=0, and thick curled tail sweeping behind-left (-X)
      2. Long sinuous arching burgundy gooseneck curving forward-left into an elongated gaping
         toothy snout with twin pale pin-eyes, 16 sculpted ivory needle fangs, and a glowing
         neon acid-lime ooze stream pouring straight from its gullet into the decanter below
      3. Draped cream-linen sommelier bib tied at the throat bow, splattered with 3 vibrant
         acid-lime chemistry stains (matte linen contrast vs glossy wet burgundy skin)
      4. Braided rope belt slung across the plump belly carrying 5 speckled tan ceramic/gourd
         corked potion flasks
      5. Left arm (-X) cradling a twin-spouted bulbous glass alchemical decanter (OPAQUE PBR
         smoked-glass upper dome + glowing bubbling neon acid-lime lower liquid + twin dripping
         acid-lime spout streams) held by pink suction-cup fingertips
      6. Right arm (+X) carrying a folded cream-linen sommelier towel over the forearm and
         raising 3 long splayed fingers tipped with wide circular glossy pink suction-cup pads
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gullet_chemist"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gullet_chemist.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "gullet_chemist"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GulletChemist"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_COMBINED_TRIS = 14831
ORIG_BASE_TRIS = 14167
ORIG_SHELL_TRIS = 664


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
# Watertight Manifold Mesh Primitive Builders (0 Opposing Normals, 0 UV Overlaps)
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
        """
        Smooth watertight surface of revolution around local Z.
        profile_zr: list of (z, rx, ry) from TOP to BOTTOM (strictly decreasing z, positive radii).
        Automatically adds smooth rounded top/bottom dome caps so there are zero 90 deg opposing normals.
        """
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

    def add_fang(self, name: str, role: str, base_pos, tip_pos, base_r: float, rect: AtlasRect):
        """Crisp watertight 4-sided needle fang pyramid (6 tris, flat-shaded, zero opposing normals!)."""
        b = Vector(base_pos)
        t = Vector(tip_pos)
        axis = (t - b).normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(axis.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = (ref - axis * ref.dot(axis)).normalized()
        v_ax = axis.cross(u_ax).normalized()

        verts = [
            t,
            b + u_ax * base_r,
            b + v_ax * base_r,
            b - u_ax * base_r,
            b - v_ax * base_r,
        ]
        # 4 side faces + 2 base cap tris with strictly disjoint UVs
        tris = [
            (0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1),
            (1, 4, 3), (1, 3, 2),
        ]
        uvs = [
            ((0.12, 0.95), (0.04, 0.35), (0.24, 0.35)),
            ((0.36, 0.95), (0.26, 0.35), (0.46, 0.35)),
            ((0.60, 0.95), (0.50, 0.35), (0.70, 0.35)),
            ((0.84, 0.95), (0.74, 0.35), (0.94, 0.35)),
            ((0.10, 0.25), (0.10, 0.05), (0.45, 0.05)),
            ((0.10, 0.25), (0.45, 0.05), (0.45, 0.25)),
        ]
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

    def add_thick_sheet(self, name: str, role: str, grid_mid: list[list[Vector]],
                        grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect):
        """Watertight closed thick curved cloth panel (bib & sommelier towel) with flat rim strips."""
        nz = len(grid_mid) - 1
        nx = len(grid_mid[0]) - 1
        verts = []
        front_grid, back_grid = [], []
        ht = thickness * 0.5

        for iz in range(nz + 1):
            rf, rb = [], []
            for ix in range(nx + 1):
                m = grid_mid[iz][ix]
                n = grid_norm[iz][ix].normalized()
                rf.append(len(verts)); verts.append(m + n * ht)
                rb.append(len(verts)); verts.append(m - n * ht)
            front_grid.append(rf)
            back_grid.append(rb)

        tris, uvs, smooth = [], [], []
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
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
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Vintner Sour (gullet_chemist) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_gullet_chemist_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=14px inter-material gutters for 6px dilation safety!) ===
    # Zone 1 [0.014..0.436, 0.545..0.986]: Glass Decanter Bulb, Neck, Spouts & Glowing Acid-Lime Streams
    r_flask_bulb  = reg(AtlasRect("flask_bulb",    "glass_flask", 0.014, 0.720, 0.300, 0.986))
    r_flask_neck  = reg(AtlasRect("flask_neck",    "glass_clear", 0.314, 0.855, 0.436, 0.986))
    spout_rects   = build_grid_rects("flask_spout", "glass_clear", 2, cols=1, rows=2, u0=0.314, v0=0.720, u1=0.436, v1=0.841, pad=0.004)
    acid_rects    = build_grid_rects("acid_stream", "acid_lime",   3, cols=3, rows=1, u0=0.014, v0=0.545, u1=0.436, v1=0.706, pad=0.004)
    atlas.extend(spout_rects)
    atlas.extend(acid_rects)

    # Zone 2 [0.458..0.986, 0.545..0.986]: Stained Cream Bib, Folded Towel, Ties, Rope Belt & 5 Gourd Flasks
    r_bib_cloth   = reg(AtlasRect("bib_cloth",   "bib_linen",   0.458, 0.735, 0.730, 0.986))
    r_towel_cloth = reg(AtlasRect("towel_cloth", "towel_linen", 0.744, 0.735, 0.986, 0.986))
    tie_rects     = build_grid_rects("bib_tie",  "towel_linen", 3, cols=3, rows=1, u0=0.458, v0=0.655, u1=0.730, v1=0.721, pad=0.004)
    r_belt_rope   = reg(AtlasRect("belt_rope",   "rope_belt",   0.744, 0.655, 0.986, 0.721))
    gourd_rects   = build_grid_rects("gourd",    "gourd_flask", 5, cols=5, rows=1, u0=0.458, v0=0.545, u1=0.986, v1=0.641, pad=0.004)
    atlas.extend(tie_rects)
    atlas.extend(gourd_rects)

    # Zone 3 [0.014..0.638, 0.014..0.522]: Glossy Wet-Burgundy Amphibian Body, Limbs, Tail, Neck, Jaws & Fingers
    r_belly       = reg(AtlasRect("body_belly", "burgundy_skin", 0.014, 0.290, 0.240, 0.522))
    burg_rects_a  = build_grid_rects("burg_a",  "burgundy_skin", 4,  cols=2, rows=2, u0=0.014, v0=0.014, u1=0.240, v1=0.278, pad=0.004)
    burg_rects_b  = build_grid_rects("burg_b",  "burgundy_skin", 20, cols=5, rows=4, u0=0.250, v0=0.014, u1=0.638, v1=0.522, pad=0.004)
    burg_rects    = burg_rects_a + burg_rects_b  # 24 slots total
    atlas.extend(burg_rects)

    # Zone 4 [0.658..0.986, 0.014..0.522]: 6 Pink Suction-Cup Pads, 2 Pale Pin-Eyes & 16 Ivory Fangs
    suction_rects = build_grid_rects("suction", "suction_pink", 6,  cols=3, rows=2, u0=0.658, v0=0.275, u1=0.986, v1=0.522, pad=0.004)
    eye_rects     = build_grid_rects("pin_eye", "pin_eye",      2,  cols=2, rows=1, u0=0.658, v0=0.178, u1=0.986, v1=0.261, pad=0.004)
    fang_rects    = build_grid_rects("fang",    "ivory_fang",   16, cols=8, rows=2, u0=0.658, v0=0.014, u1=0.986, v1=0.164, pad=0.003)
    atlas.extend(suction_rects)
    atlas.extend(eye_rects)
    atlas.extend(fang_rects)

    bi = 0  # index into burg_rects

    # =========================================================================
    # 1. PLUMP GLOSSY BURGUNDY PEAR BELLY, LEGS, WEBBED FEET & CURLED TAIL
    # =========================================================================
    mb.add_lathe(
        "body_belly", "burgundy_skin", (+0.025, +0.012, 0.435),
        [
            (+0.245, 0.070, 0.068),  # upper shoulder collar
            (+0.160, 0.112, 0.106),  # chest swell behind bib
            (+0.045, 0.156, 0.146),  # upper belly below bib
            (-0.075, 0.172, 0.158),  # plump round lower belly!
            (-0.175, 0.142, 0.132),  # hip / rump base
            (-0.228, 0.088, 0.084),  # bottom underbelly
        ],
        segs=12, rect=r_belly, rot_euler=(0.06, -0.05, 0.0),
    )

    # Sturdy short webbed legs grounded cleanly on Z = 0
    mb.add_tube(
        "leg_left", "burgundy_skin",
        [(-0.055, +0.005, 0.270), (-0.072, -0.025, 0.165), (-0.068, -0.028, 0.055)],
        [0.066, 0.048, 0.036],
        segs=6, rect=burg_rects[bi],
    ); bi += 1
    mb.add_tube(
        "leg_right", "burgundy_skin",
        [(+0.098, +0.018, 0.270), (+0.112, +0.008, 0.165), (+0.095, -0.010, 0.055)],
        [0.062, 0.045, 0.034],
        segs=6, rect=burg_rects[bi],
    ); bi += 1

    # Grounded wide webbed amphibian feet (flat sole Z=0) + 3 toes each
    mb.add_lathe(
        "foot_left_pad", "burgundy_skin", (-0.068, -0.052, 0.028),
        [
            (+0.022, 0.042, 0.052),
            (-0.006, 0.060, 0.074),
            (-0.024, 0.056, 0.070),
        ],
        segs=7, rect=burg_rects[bi], rot_euler=(0.0, 0.0, +0.18),
    ); bi += 1
    for ti, ang_d in enumerate([-32.0, 0.0, +32.0]):
        a = math.radians(ang_d + 10.0)
        p0 = (-0.068 + 0.030 * math.sin(a), -0.058 - 0.036 * math.cos(a), 0.024)
        p1 = (-0.068 + 0.068 * math.sin(a), -0.058 - 0.088 * math.cos(a), 0.020)
        mb.add_tube(f"toe_l_{ti}", "burgundy_skin", [p0, p1], [0.015, 0.012], segs=4, rect=burg_rects[bi]); bi += 1

    mb.add_lathe(
        "foot_right_pad", "burgundy_skin", (+0.104, -0.028, 0.028),
        [
            (+0.022, 0.040, 0.050),
            (-0.006, 0.056, 0.070),
            (-0.024, 0.052, 0.066),
        ],
        segs=7, rect=burg_rects[bi], rot_euler=(0.0, 0.0, -0.35),
    ); bi += 1
    for ti, ang_d in enumerate([-32.0, 0.0, +32.0]):
        a = math.radians(ang_d - 22.0)
        p0 = (+0.104 + 0.028 * math.sin(a), -0.034 - 0.034 * math.cos(a), 0.024)
        p1 = (+0.104 + 0.064 * math.sin(a), -0.034 - 0.084 * math.cos(a), 0.020)
        mb.add_tube(f"toe_r_{ti}", "burgundy_skin", [p0, p1], [0.014, 0.011], segs=4, rect=burg_rects[bi]); bi += 1

    # Thick curled glossy burgundy tail sweeping behind-left (-X) matching gullet_chemist.jpg!
    mb.add_tube(
        "tail", "burgundy_skin",
        [
            (+0.005, +0.125, 0.250),
            (-0.085, +0.140, 0.145),
            (-0.195, +0.110, 0.092),
            (-0.305, +0.065, 0.115),
            (-0.355, +0.025, 0.188),
            (-0.315, +0.005, 0.258),
            (-0.245, -0.005, 0.268),
        ],
        [0.088, 0.072, 0.056, 0.044, 0.034, 0.024, 0.012],
        segs=7, rect=burg_rects[bi],
    ); bi += 1

    # =========================================================================
    # 2. SINUOUS GOOSENECK, ELONGATED GAPING TOOTHY SNOUT, PIN-EYES & 16 FANGS
    # =========================================================================
    mb.add_tube(
        "neck", "burgundy_skin",
        [
            (+0.032, +0.012, 0.655),
            (+0.075, +0.018, 0.748),
            (+0.098, +0.016, 0.842),
            (+0.072, +0.008, 0.922),
            (-0.005, -0.006, 0.962),
        ],
        [0.062, 0.050, 0.045, 0.044, 0.046],
        segs=8, rect=burg_rects[bi],
    ); bi += 1

    # Upper snout/jaw curving forward-left (-X) with flattened reptilian crest
    mb.add_tube(
        "upper_jaw", "burgundy_skin",
        [
            (-0.002, -0.006, 0.962),
            (-0.098, -0.014, 0.946),
            (-0.205, -0.020, 0.905),
            (-0.302, -0.022, 0.866),
        ],
        [0.050, 0.046, 0.034, 0.018],
        segs=8, rect=burg_rects[bi], squash_n=0.56, squash_b=0.92, ref_vec=(0.0, 0.0, 1.0),
    ); bi += 1

    # Lower gaping jaw opening downward toward the alchemical decanter
    mb.add_tube(
        "lower_jaw", "burgundy_skin",
        [
            (-0.002, -0.006, 0.930),
            (-0.072, -0.014, 0.874),
            (-0.145, -0.018, 0.818),
            (-0.215, -0.020, 0.774),
        ],
        [0.038, 0.032, 0.024, 0.014],
        segs=7, rect=burg_rects[bi], squash_n=0.48, squash_b=0.88, ref_vec=(0.0, 0.0, 1.0),
    ); bi += 1

    # Twin close-set pale glistening pin-eyes on the upper snout ridge!
    mb.add_sphere("pin_eye_front", "pin_eye", (-0.128, -0.046, 0.950), 0.011, segs=6, rings=4, rect=eye_rects[0])
    mb.add_sphere("pin_eye_back",  "pin_eye", (-0.096, -0.045, 0.958), 0.010, segs=6, rings=4, rect=eye_rects[1])

    # 16 Sculpted Ivory Needle Fangs (9 upper front + 7 lower front) seated solidly into jaw gumlines!
    fi = 0
    for k in range(9):
        t = 0.14 + 0.80 * (k / 8.0)
        bx = -0.025 + (-0.295 - (-0.025)) * t
        # Follow exact upper_jaw centerline arc so every fang base embeds cleanly inside jaw!
        bz = 0.960 + (0.868 - 0.960) * t + 0.010 * math.sin(t * math.pi) - 0.006
        by = -0.034 + 0.012 * t
        flen = 0.042 - 0.010 * abs(t - 0.50)
        mb.add_fang(f"fang_up_{k}", "ivory_fang", (bx, by, bz), (bx - 0.006, by - 0.006, bz - flen), 0.0065, fang_rects[fi])
        fi += 1
    for k in range(7):
        t = 0.16 + 0.78 * (k / 6.0)
        bx = -0.020 + (-0.210 - (-0.020)) * t
        bz = 0.918 + (0.776 - 0.918) * t + 0.006
        by = -0.032 + 0.010 * t
        flen = 0.036 - 0.008 * abs(t - 0.50)
        mb.add_fang(f"fang_lo_{k}", "ivory_fang", (bx, by, bz), (bx - 0.010, by - 0.005, bz + flen), 0.0060, fang_rects[fi])
        fi += 1

    # Glowing Acid-Lime Ooze Stream pouring out of gaping gullet directly into decanter neck!
    mb.add_tube(
        "acid_gullet_stream", "acid_lime",
        [
            (-0.085, -0.015, 0.888),
            (-0.155, -0.018, 0.848),
            (-0.228, -0.020, 0.808),
            (-0.268, -0.020, 0.754),
            (-0.276, -0.020, 0.692),
        ],
        [0.026, 0.022, 0.019, 0.016, 0.015],
        segs=7, rect=acid_rects[0],
    )

    # =========================================================================
    # 3. DRAPED CREAM-LINEN SOMMELIER BIB (3 ACID-LIME STAINS!) + NECK BOW
    # =========================================================================
    # Curved thick cloth sheet hovering cleanly OUTSIDE the burgundy chest/belly (ZERO clipping!)
    bib_m, bib_n = [], []
    nz, nx = 3, 3
    for iz in range(nz + 1):
        tz = iz / nz  # 0 neck collar .. 1 flaring lower hem
        z = 0.718 - 0.275 * tz
        half_w = 0.048 + 0.095 * (tz ** 1.05)
        x_shift = +0.028 + 0.042 * tz  # drapes diagonally across chest like gullet_chemist.jpg!
        # Match belly curve with safe 0.016 outward clearance!
        y_base = -0.068 - 0.118 * math.sin(tz * math.pi * 0.72)
        row_m, row_n = [], []
        for ix in range(nx + 1):
            tx = ix / nx
            u = tx * 2.0 - 1.0  # -1..+1
            px = x_shift + u * half_w
            py = y_base + 0.038 * (u * u) - 0.008 * tz * math.cos(tx * math.pi * 2.0)
            pz = z - 0.026 * (tx) * tz  # subtle asymmetric lower corner drape!
            nrm = Vector((0.35 * u, -1.0, 0.18 * (1.0 - tz))).normalized()
            row_m.append(Vector((px, py, pz)))
            row_n.append(nrm)
        bib_m.append(row_m)
        bib_n.append(row_n)
    mb.add_thick_sheet("bib_cloth", "bib_linen", bib_m, bib_n, thickness=0.011, rect=r_bib_cloth)

    # Tied cream-linen neck knot & floppy bow tails at viewer's left of throat!
    mb.add_sphere("bib_knot", "towel_linen", (-0.012, -0.056, 0.718), 0.022, segs=6, rings=5, rect=tie_rects[0])
    mb.add_tube(
        "bib_bow_top", "towel_linen",
        [(-0.012, -0.056, 0.724), (-0.048, -0.054, 0.762), (-0.072, -0.048, 0.742)],
        [0.013, 0.017, 0.010],
        segs=5, rect=tie_rects[1], squash_b=0.45,
    )
    mb.add_tube(
        "bib_bow_bot", "towel_linen",
        [(-0.012, -0.056, 0.712), (-0.054, -0.054, 0.692), (-0.092, -0.048, 0.662)],
        [0.012, 0.016, 0.009],
        segs=5, rect=tie_rects[2], squash_b=0.45,
    )

    # =========================================================================
    # 4. ROPE BELT + 5 CORKED TAN CERAMIC/GOURD POTION FLASKS ACROSS BELLY
    # =========================================================================
    belt_pts = []
    n_belt = 12
    for i in range(n_belt):
        th = 2.0 * math.pi * i / n_belt
        bx = 0.025 + 0.168 * math.cos(th)
        by = 0.012 + 0.156 * math.sin(th)
        bz = 0.415 - 0.032 * math.cos(th)  # slants slightly higher on left (-X) like ref!
        belt_pts.append((bx, by, bz))
    mb.add_tube("belt_rope", "rope_belt", belt_pts, 0.0095, segs=5, rect=r_belt_rope, closed_loop=True)

    # 5 plump speckled tan corked gourd flasks hanging around the front arc of the belt!
    flask_angles_deg = [-140.0, -112.0, -84.0, -56.0, -28.0]
    for gi, ang_d in enumerate(flask_angles_deg):
        ang = math.radians(ang_d)
        fx = 0.025 + 0.178 * math.cos(ang)
        fy = 0.012 + 0.168 * math.sin(ang)
        fz = 0.415 - 0.032 * math.cos(ang) - 0.048
        # Slight outward tilt following belly curvature
        tilt_x = -0.18 * math.sin(ang)
        tilt_y = +0.18 * math.cos(ang)
        mb.add_lathe(
            f"gourd_flask_{gi}", "gourd_flask", (fx, fy, fz),
            [
                (+0.052, 0.016, 0.016),  # cork stopper top
                (+0.034, 0.013, 0.013),  # narrow ceramic bottleneck
                (-0.002, 0.042, 0.040),  # plump round gourd belly!
                (-0.042, 0.036, 0.034),  # rounded clay base
            ],
            segs=7, rect=gourd_rects[gi], rot_euler=(tilt_x, tilt_y, 0.0),
        )

    # =========================================================================
    # 5. LEFT ARM (-X), PINK SUCTION FINGERS & TWIN-SPOUTED GLASS DECANTER
    #    (CONSOLIDATES gullet_chemist_shell INTO 1 OPAQUE PBR MESH!)
    # =========================================================================
    mb.add_tube(
        "arm_left", "burgundy_skin",
        [
            (-0.055, +0.000, 0.640),
            (-0.115, -0.008, 0.558),
            (-0.162, -0.014, 0.488),  # angular bony elbow
            (-0.228, -0.018, 0.514),
            (-0.275, -0.020, 0.518),  # wrist cradling decanter base
        ],
        [0.028, 0.018, 0.022, 0.017, 0.019],
        segs=6, rect=burg_rects[bi],
    ); bi += 1

    # 3 cradling fingers + 3 pink suction-cup pads hugging the lower glass bulb!
    si = 0
    cradle_tips = [
        (-0.348, -0.038, 0.562),
        (-0.285, -0.078, 0.558),
        (-0.205, -0.038, 0.562),
    ]
    for ci, tip in enumerate(cradle_tips):
        mb.add_tube(
            f"finger_l_{ci}", "burgundy_skin",
            [(-0.275, -0.020, 0.516), (0.5 * (-0.275 + tip[0]), 0.5 * (-0.020 + tip[1]) - 0.012, 0.526), tip],
            [0.012, 0.009, 0.008],
            segs=5, rect=burg_rects[bi],
        ); bi += 1
        # Wide glossy pink suction-cup disc facing forward-inward on the glass!
        mb.add_lathe(
            f"suction_l_{ci}", "suction_pink", tip,
            [
                (+0.010, 0.022, 0.022),
                (-0.002, 0.020, 0.020),
                (-0.012, 0.010, 0.010),
            ],
            segs=7, rect=suction_rects[si], rot_euler=(math.pi * 0.45, 0.0, 0.0),
        ); si += 1

    # HERO TWIN-SPOUTED ALCHEMICAL GLASS DECANTER (OPAQUE Smoked-Glass + Glowing Acid-Lime Potion!)
    flask_ctr = Vector((-0.276, -0.020, 0.602))
    mb.add_sphere(
        "flask_bulb", "glass_flask", flask_ctr, 0.084,
        segs=12, rings=8, rect=r_flask_bulb, scale_xyz=(1.04, 0.94, 0.92),
    )
    # Central flared decanter neck & pouring lip
    mb.add_lathe(
        "flask_neck", "glass_clear", flask_ctr + Vector((0.0, 0.0, +0.086)),
        [
            (+0.024, 0.030, 0.028),  # rolled glass lip
            (+0.010, 0.022, 0.021),  # slender glass neck
            (-0.024, 0.028, 0.026),  # shoulder junction
        ],
        segs=8, rect=r_flask_neck,
    )
    # Left & Right curved glass overflow spouts
    mb.add_tube(
        "flask_spout_l", "glass_clear",
        [
            (-0.326, -0.020, 0.650),
            (-0.362, -0.020, 0.688),
            (-0.398, -0.020, 0.676),
        ],
        [0.018, 0.016, 0.014],
        segs=6, rect=spout_rects[0],
    )
    mb.add_tube(
        "flask_spout_r", "glass_clear",
        [
            (-0.226, -0.020, 0.650),
            (-0.190, -0.020, 0.688),
            (-0.158, -0.020, 0.676),
        ],
        [0.018, 0.016, 0.014],
        segs=6, rect=spout_rects[1],
    )
    # Glowing neon acid-lime overflow drips streaming from both spouts (connected -> 1 assembly!)
    mb.add_tube(
        "acid_drip_l", "acid_lime",
        [
            (-0.396, -0.020, 0.678),
            (-0.422, -0.020, 0.642),
            (-0.426, -0.020, 0.578),
            (-0.426, -0.020, 0.526),
        ],
        [0.011, 0.0085, 0.007, 0.013],  # plump glowing hanging lime drop at tip!
        segs=5, rect=acid_rects[1],
    )
    mb.add_tube(
        "acid_drip_r", "acid_lime",
        [
            (-0.160, -0.020, 0.678),
            (-0.144, -0.020, 0.642),
            (-0.142, -0.020, 0.588),
            (-0.142, -0.020, 0.542),
        ],
        [0.011, 0.0085, 0.007, 0.013],
        segs=5, rect=acid_rects[2],
    )

    # =========================================================================
    # 6. RIGHT ARM (+X), DRAPED SOMMELIER TOWEL & 3 SPLAYED SUCTION-CUP FINGERS
    # =========================================================================
    mb.add_tube(
        "arm_right", "burgundy_skin",
        [
            (+0.088, +0.006, 0.642),
            (+0.188, +0.010, 0.608),
            (+0.285, +0.012, 0.578),  # elbow supporting folded towel
            (+0.352, +0.006, 0.652),
            (+0.405, -0.002, 0.728),  # raised expressive sommelier wrist!
        ],
        [0.028, 0.018, 0.022, 0.017, 0.018],
        segs=6, rect=burg_rects[bi],
    ); bi += 1

    # Draped folded cream-linen sommelier towel hanging gracefully over the right forearm!
    tw_m, tw_n = [], []
    tnz, tnx = 3, 3
    for iz in range(tnz + 1):
        tz = iz / tnz  # 0 top fold over forearm .. 1 hanging rippled hem
        z = 0.618 - 0.175 * tz
        row_m, row_n = [], []
        for ix in range(tnx + 1):
            tx = ix / tnx
            u = tx * 2.0 - 1.0
            px = 0.268 + u * (0.048 + 0.014 * tz)
            # Soft pleated vertical folds!
            pleat = 0.010 * (tz ** 0.8) * math.cos(tx * math.pi * 3.0)
            py = -0.018 + pleat + 0.010 * abs(u)
            pz = z - 0.014 * math.sin(tx * math.pi) * tz
            nrm = Vector((0.18 * u, -1.0, 0.0)).normalized()
            row_m.append(Vector((px, py, pz)))
            row_n.append(nrm)
        tw_m.append(row_m)
        tw_n.append(row_n)
    mb.add_thick_sheet("towel_cloth", "towel_linen", tw_m, tw_n, thickness=0.016, rect=r_towel_cloth)

    # 3 Expressive Splayed Long Fingers + 3 Wide Glossy Pink Suction-Cup Pads!
    splay_specs = [
        # (mid_pt, tip_pt, pad_radius)
        ((+0.368, -0.008, 0.806), (+0.308, -0.016, 0.866), 0.024),  # top finger
        ((+0.335, -0.010, 0.772), (+0.258, -0.018, 0.794), 0.025),  # middle finger
        ((+0.358, -0.008, 0.722), (+0.312, -0.016, 0.714), 0.022),  # lower finger
    ]
    for fi_r, (mid_p, tip_p, pad_r) in enumerate(splay_specs):
        mb.add_tube(
            f"finger_r_{fi_r}", "burgundy_skin",
            [(+0.405, -0.002, 0.728), mid_p, tip_p],
            [0.012, 0.009, 0.0085],
            segs=5, rect=burg_rects[bi],
        ); bi += 1
        # Wide circular rosy-pink suction-cup disc facing forward (-Y) so it reads boldly!
        mb.add_lathe(
            f"suction_r_{fi_r}", "suction_pink", tip_p,
            [
                (+0.010, pad_r, pad_r),
                (-0.002, pad_r * 0.92, pad_r * 0.92),
                (-0.014, pad_r * 0.45, pad_r * 0.45),
            ],
            segs=7, rect=suction_rects[si], rot_euler=(math.pi * 0.48, 0.0, 0.0),
        ); si += 1

    assert bi <= len(burg_rects), f"Used {bi} burgundy rects, only allocated {len(burg_rects)}"
    assert si == len(suction_rects), f"Used {si} suction rects, expected {len(suction_rects)}"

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
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = "gullet_chemist_shell"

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

    alb = np.full((H, W, 3), 0.22, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.50
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # Use 6px gutter dilation on every UV island (safe within >=14px inter-material spacing!)
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        if rect.role == "glass_flask":
            # HERO OPAQUE ALCHEMICAL GLASS DECANTER BULB (CONSOLIDATES gullet_chemist_shell!):
            # Lower hemisphere (lv < 0.52): bubbling glowing neon acid-lime emerald potion!
            # Upper hemisphere (lv > 0.52): glossy smoked crystal glass dome + bright white Fresnel rim!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            fresnel = np.clip(1.0 - np.abs(sy), 0.0, 1.0) ** 1.35
            wob = _smooth_noise_2d(lu, lv, seed=501, freq_u=7.0, freq_v=7.0)

            # Liquid meniscus around lv = 0.52 (with gentle slosh ripple)
            men_level = 0.52 + 0.014 * np.sin(lu * 4.0 * math.pi)
            is_liquid = np.clip((men_level - lv) / 0.025, 0.0, 1.0)
            men_ring = np.exp(-(((lv - men_level) / 0.022) ** 2))

            # Glowing bubbling acid-lime liquid bottom half
            c_liq_bot = np.array([0.08, 0.22, 0.02], dtype=np.float32)
            c_liq_mid = np.array([0.42, 0.78, 0.04], dtype=np.float32)
            c_liq_top = np.array([0.84, 0.98, 0.14], dtype=np.float32)
            liq_t = np.clip((lv / 0.52) ** 1.35, 0.0, 1.0)
            col_liq = c_liq_bot[None, None, :] * (1.0 - liq_t[:, :, None]) + c_liq_mid[None, None, :] * liq_t[:, :, None]
            col_liq = col_liq * (1.0 - 0.65 * (liq_t ** 2)[:, :, None]) + c_liq_top[None, None, :] * (0.65 * (liq_t ** 2)[:, :, None])

            # Fizzy glowing rising bubbles inside the lower potion!
            rng_b = np.random.default_rng(5050)
            bub = np.zeros_like(lu, dtype=np.float32)
            for _ in range(36):
                bu = float(rng_b.uniform(0.05, 0.95))
                bv = float(rng_b.uniform(0.08, 0.51))
                br = float(rng_b.uniform(0.010, 0.024))
                d = np.sqrt(((lu - bu) / (br * 1.4)) ** 2 + ((lv - bv) / br) ** 2)
                bub = np.maximum(bub, np.exp(-(d ** 2.2)))
            col_liq = col_liq * (1.0 - 0.78 * bub[:, :, None]) + np.array([0.96, 1.00, 0.45]) * (0.78 * bub[:, :, None])

            # Upper smoked-crystal glass dome (rich dark olive-glass core + luminous specular rim!)
            c_gl_core = np.array([0.08, 0.11, 0.07], dtype=np.float32)
            c_gl_rim  = np.array([0.74, 0.84, 0.66], dtype=np.float32)
            col_gl = c_gl_core[None, None, :] * (1.0 - 0.78 * fresnel[:, :, None]) + c_gl_rim[None, None, :] * (0.78 * fresnel[:, :, None])

            col = col_gl * (1.0 - is_liquid[:, :, None]) + col_liq * is_liquid[:, :, None]
            # Bright luminous acid-yellow meniscus ring across the equator!
            col = col * (1.0 - 0.85 * men_ring[:, :, None]) + np.array([0.92, 1.00, 0.24]) * (0.85 * men_ring[:, :, None])

            # Crisp curved white glass window catchlights across the entire glass sphere!
            glint1 = np.exp(-(((sx + 0.36) / 0.22) ** 2 + ((sz - 0.36) / 0.30) ** 2 + ((sy + 0.76) / 0.45) ** 2))
            glint2 = np.exp(-(((sx - 0.44) / 0.16) ** 2 + ((sz - 0.18) / 0.28) ** 2 + ((sy + 0.76) / 0.45) ** 2))
            glint = np.clip((np.maximum(glint1, 0.75 * glint2) - 0.18) / 0.36, 0.0, 1.0)
            col = col * (1.0 - 0.90 * glint[:, :, None]) + np.array([1.0, 1.0, 0.98]) * (0.90 * glint[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.98
            orm[y0:y1, x0:x1, 1] = 0.045  # Mirror-smooth laboratory glass!
            orm[y0:y1, x0:x1, 2] = 0.10
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * wob * is_liquid + 0.4 * bub * is_liquid, strength=1.0)
            # Glowing neon potion emission + crisp glass highlight sheen
            emi[y0:y1, x0:x1] = np.clip(
                col_liq * (0.52 * is_liquid[:, :, None] + 0.45 * (bub * is_liquid)[:, :, None])
                + np.array([0.88, 1.00, 0.22]) * (0.65 * men_ring[:, :, None])
                + np.array([0.95, 1.00, 0.95]) * (0.45 * glint[:, :, None] + 0.18 * fresnel[:, :, None]),
                0.0, 0.95,
            )

        elif rect.role == "glass_clear":
            # Glossy smoked-crystal glass neck & twin overflow spouts with subtle lime tint inside!
            wob = _smooth_noise_2d(lu, lv, seed=510 + idx, freq_u=5.0, freq_v=5.0)
            rim = np.clip(np.abs(np.cos(lv * 2.0 * math.pi)), 0.0, 1.0) ** 1.4
            c_dk = np.array([0.14, 0.19, 0.11], dtype=np.float32)
            c_lt = np.array([0.74, 0.86, 0.62], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - 0.72 * rim[:, :, None]) + c_lt[None, None, :] * (0.72 * rim[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.05
            orm[y0:y1, x0:x1, 2] = 0.14
            emi[y0:y1, x0:x1] = np.clip(col * (0.16 + 0.28 * rim[:, :, None]), 0.0, 0.55)

        elif rect.role == "acid_lime":
            # LUMINOUS RADIOACTIVE ACID-LIME OOZE POURING FROM GULLET & SPOUTS!
            flow = _smooth_noise_2d(lu * 0.8, lv * 2.2, seed=520 + idx, freq_u=12.0, freq_v=5.0)
            streak = 0.5 + 0.5 * np.sin(lv * 2.0 * math.pi * 2.0 + flow * 3.0)
            c_dk = np.array([0.36, 0.68, 0.02], dtype=np.float32)
            c_lt = np.array([0.88, 1.00, 0.12], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - streak[:, :, None]) + c_lt[None, None, :] * streak[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08  # Wet glossy slime!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(flow, strength=1.8)
            emi[y0:y1, x0:x1] = np.clip(col * 0.72, 0.0, 0.95)

        elif rect.role == "bib_linen":
            # Cream-parchment sommelier linen bib with 3 ICONIC VIBRANT ACID-LIME SPLATTER STAINS!
            # Front face maps to lu in [0.02, 0.46], lv in [0.06, 0.94]
            weave = _smooth_noise_2d(lu, lv, seed=601, freq_u=28.0, freq_v=28.0)
            wrinkle = _smooth_noise_2d(lu, lv, seed=602, freq_u=5.0, freq_v=7.0)
            c_linen = np.array([0.84, 0.78, 0.65], dtype=np.float32)
            c_shade = np.array([0.62, 0.54, 0.42], dtype=np.float32)
            col = c_shade[None, None, :] * (1.0 - (0.45 + 0.55 * wrinkle)[:, :, None]) + c_linen[None, None, :] * (0.45 + 0.55 * wrinkle)[:, :, None]
            col *= (0.94 + 0.10 * weave[:, :, None])

            # 3 organic jagged acid-lime splatter stains on front panel (lu in [0.04..0.44])!
            splat = np.zeros_like(lu, dtype=np.float32)
            stains = [
                (0.21, 0.46, 0.062, 0.095, 7.0),  # large hero center-left stain
                (0.32, 0.63, 0.036, 0.056, 5.0),  # upper-right stain
                (0.30, 0.30, 0.038, 0.060, 6.0),  # lower-right stain
            ]
            for su, sv, ru, rv, spikes in stains:
                dx = (lu - su) / ru
                dy = (lv - sv) / rv
                ang = np.arctan2(dy, dx)
                rad = np.sqrt(dx * dx + dy * dy)
                edge = 0.85 + 0.35 * np.sin(ang * spikes + 1.2) + 0.18 * np.cos(ang * (spikes * 2.0 - 1.0))
                splat = np.maximum(splat, np.clip((edge - rad) / 0.16, 0.0, 1.0))

            c_stain_dk = np.array([0.28, 0.56, 0.03], dtype=np.float32)
            c_stain_lt = np.array([0.56, 0.82, 0.06], dtype=np.float32)
            c_stain = c_stain_dk[None, None, :] * (1.0 - wrinkle[:, :, None]) + c_stain_lt[None, None, :] * wrinkle[:, :, None]
            col = col * (1.0 - 0.90 * splat[:, :, None]) + c_stain * (0.90 * splat[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * wrinkle, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.28 * splat, 0.55, 0.92)  # Matte cloth, damper lime stains!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * wrinkle + 0.35 * weave, strength=3.0)
            emi[y0:y1, x0:x1] = np.clip(c_stain * (0.14 * splat[:, :, None]), 0.0, 0.25)

        elif rect.role == "towel_linen":
            # Cream-parchment woven sommelier towel & tied bib bow (matte cloth!)
            weave = _smooth_noise_2d(lu, lv, seed=610 + idx, freq_u=26.0, freq_v=26.0)
            fold = _smooth_noise_2d(lu, lv, seed=615 + idx, freq_u=6.0, freq_v=4.0)
            c_lt = np.array([0.85, 0.79, 0.67], dtype=np.float32)
            c_dk = np.array([0.58, 0.50, 0.39], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - fold[:, :, None]) + c_lt[None, None, :] * fold[:, :, None]
            col *= (0.94 + 0.10 * weave[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * fold, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.70 * fold + 0.30 * weave, strength=3.2)

        elif rect.role == "rope_belt":
            # Twisted warm hemp/leather cord holding the 5 potion gourds
            twist = 0.5 + 0.5 * np.sin((lu * 32.0 + lv * 4.0) * 2.0 * math.pi)
            c_dk = np.array([0.28, 0.18, 0.09], dtype=np.float32)
            c_lt = np.array([0.58, 0.42, 0.24], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - twist[:, :, None]) + c_lt[None, None, :] * twist[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * twist, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.84
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(twist, strength=3.8)

        elif rect.role == "gourd_flask":
            # Speckled warm tan earthenware/gourd potion flasks with darker cork stopper tops!
            speck = _smooth_noise_2d(lu, lv, seed=640 + idx * 7, freq_u=14.0, freq_v=14.0)
            mottle = _smooth_noise_2d(lu, lv, seed=645 + idx * 7, freq_u=5.0, freq_v=5.0)
            is_cork = np.clip((lv - 0.74) / 0.06, 0.0, 1.0)
            c_clay_dk = np.array([0.36, 0.22, 0.10], dtype=np.float32)
            c_clay_lt = np.array([0.74, 0.56, 0.34], dtype=np.float32)
            c_cork    = np.array([0.46, 0.32, 0.18], dtype=np.float32)
            col = c_clay_dk[None, None, :] * (1.0 - (0.35 + 0.65 * mottle)[:, :, None]) + c_clay_lt[None, None, :] * (0.35 + 0.65 * mottle)[:, :, None]
            # Earthy kiln speckles on the gourd body
            dots = np.clip((speck - 0.68) / 0.14, 0.0, 1.0)
            col = col * (1.0 - 0.55 * dots[:, :, None]) + np.array([0.16, 0.09, 0.04]) * (0.55 * dots[:, :, None])
            col = col * (1.0 - is_cork[:, :, None]) + c_cork[None, None, :] * is_cork[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * mottle, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 + 0.20 * is_cork, 0.62, 0.92)  # Matte stoneware contrast!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * mottle + 0.45 * speck, strength=2.8)

        elif rect.role == "burgundy_skin":
            # GLOSSY WET OXBLOOD-BURGUNDY AMPHIBIAN-ALCHEMIST SKIN!
            # Rich moist berry-crimson hide with subtle organic fleshy ridges & wet specular sheen!
            ridge = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=8.0, freq_v=10.0)
            fine  = _smooth_noise_2d(lu, lv, seed=705 + idx * 13, freq_u=18.0, freq_v=18.0)
            c_dk = np.array([0.18, 0.025, 0.045], dtype=np.float32)
            c_md = np.array([0.46, 0.075, 0.125], dtype=np.float32)
            c_hi = np.array([0.62, 0.155, 0.215], dtype=np.float32)

            t1 = np.clip(ridge * 1.4, 0.0, 1.0)
            t2 = np.clip((ridge - 0.55) * 2.2, 0.0, 1.0)
            col = c_dk[None, None, :] * (1.0 - t1[:, :, None]) + c_md[None, None, :] * t1[:, :, None]
            col = col * (1.0 - 0.55 * t2[:, :, None]) + c_hi[None, None, :] * (0.55 * t2[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * ridge, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.08 * ridge, 0.14, 0.32)  # Glossy moist amphibian skin!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * ridge + 0.35 * fine, strength=3.4)

        elif rect.role == "suction_pink":
            # ICONIC GLOSSY ROSY-PINK CONCAVE SUCTION-CUP FINGERTIP PADS!
            # lv=1 is concave suction face center, lv~0.7 is bright pink flared suction rim!
            rim_band = np.exp(-(((lv - 0.72) / 0.18) ** 2))
            center_dip = np.clip((lv - 0.82) / 0.18, 0.0, 1.0)
            c_base = np.array([0.74, 0.26, 0.38], dtype=np.float32)
            c_rim  = np.array([0.96, 0.54, 0.64], dtype=np.float32)
            c_cup  = np.array([0.52, 0.14, 0.24], dtype=np.float32)
            col = c_base[None, None, :] * (1.0 - rim_band[:, :, None]) + c_rim[None, None, :] * rim_band[:, :, None]
            col = col * (1.0 - 0.55 * center_dip[:, :, None]) + c_cup[None, None, :] * (0.55 * center_dip[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.30 * center_dip, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.14  # Wet glossy suction-cup sheen!
            orm[y0:y1, x0:x1, 2] = 0.02
            emi[y0:y1, x0:x1] = np.clip(col * 0.12, 0.0, 0.25)

        elif rect.role == "pin_eye":
            # Eerie pale pearly-pink glossy pin-eyes on the snout ridge!
            alb[y0:y1, x0:x1] = np.array([0.94, 0.80, 0.84], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.05
            emi[y0:y1, x0:x1] = np.array([0.28, 0.20, 0.22], dtype=np.float32)

        elif rect.role == "ivory_fang":
            # Sharp ivory/pale-chartreuse stained needle fangs!
            tip_hi = np.clip((lv - 0.35) / 0.55, 0.0, 1.0)
            c_gum = np.array([0.58, 0.56, 0.30], dtype=np.float32)
            c_tip = np.array([0.94, 0.92, 0.78], dtype=np.float32)
            col = c_gum[None, None, :] * (1.0 - tip_hi[:, :, None]) + c_tip[None, None, :] * tip_hi[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.02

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
# Single OPAQUE PBR Material (M_GulletChemist)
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
    bsdf.inputs["Emission Strength"].default_value = 0.72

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

    world = bpy.data.worlds.new("GulletChemist_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="gullet_chemist_proof_"))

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

    # Matched Portrait 3/4 (slight front-left angle matching gullet_chemist.jpg!)
    im_3q = render_view("portrait_3q", (-0.34, -1.86, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Back/Side 3/4 (shows curled tail, neck arch, folded towel & glowing flask!)
    im_back_3q = render_view("side_back", (-1.34, 1.42, 0.58), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original station.glb (14,831t) | RIGHT = New Low-Poly gullet_chemist
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in ("gullet_chemist", "gullet_chemist_shell"):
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

    CART_DECK_Z = 0.55
    HERO_SCALE = 0.779  # Exact station.glb max shelf scale!
    X_SEP = 0.44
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

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_COMBINED_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (gullet_chemist.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    pct = round((1.0 - tri_count / float(ORIG_COMBINED_TRIS)) * 100.0, 1)
    draw.text((16, 10), f"Vintner Sour (gullet_chemist, Gallery #50, Gloop Lab Island) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (102, 24, 42), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Vintner Sour (gullet_chemist) mesh...")
    obj, atlas, shells_info = build_gullet_chemist_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 gullet_chemist.glb...")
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
        "display_name": "Vintner Sour",
        "gallery_source": 50,
        "shelf_zone": "Gloop Lab Island / scenery/station.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "gullet_chemist_shell",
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
            "original_combined_triangles": ORIG_COMBINED_TRIS,
            "original_gullet_chemist_triangles": ORIG_BASE_TRIS,
            "original_gullet_chemist_shell_triangles": ORIG_SHELL_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_COMBINED_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [0.8731, 0.5176, 1.0],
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
