#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Rain Belle (Pluvia Grey, rain_belle, Gallery #81, Choir)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for rain_belle + rain_belle_shell:
  - Target budget: ~2,400-3,800 tris (vs 19,683 combined attic.glb packed tris = -82%+)
  - 1 OPAQUE PBR material (M_RainBelle), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "rain_belle"
  - Extras: {"model": "rain_belle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures rain_belle.jpg iconic features & attic.glb footprint (~0.68 x 0.39 x 1.00):
      1. Glossy bright-yellow open vinyl raincoat with dramatic flaring skirts, wide hood/collar,
         pocket flap, silver snap buttons, and glossy wet-vinyl specular highlights
      2. Fitted charcoal cable-knit mini sweater dress with ribbed neckline & hem
      3. Dark charcoal opaque tights on gracefully crossed legs + chunky black lug-sole
         combat boots with bright yellow crisscrossed laces
      4. Lavender-slate doll face with playful smirk, single luminous icy-cyan visible eye,
         swept storm-sprite webbed fin-ears, black choker & gleaming silver raindrop pendant
      5. Voluminous billowing dark storm-slate cloud hair sweeping dramatically to viewer's left (-X),
         swept forelock covering her right eye, topped by a dark fluffy storm-cloud crown halo
      6. Right hand (-X) tucked into coat pocket; raised left hand (+X) pointing up into a
         connected shimmering silver-water halo ring of 7 sculpted crystal raindrops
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rain_belle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rain_belle.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "rain_belle"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_RainBelle"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0035) -> list[AtlasRect]:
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
        Automatically adds smooth rounded top/bottom dome caps so there are zero 90° opposing normals!
        """
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.014, 0.35 * min(rx_t, ry_t))
        h_cap_b = min(0.014, 0.35 * min(rx_b, ry_b))

        # Insert smooth bevel cap rings so vertex normals stay well aligned with face normals!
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

        # Top cap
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

    def add_teardrop(self, name: str, role: str, center, radius: float, height: float,
                     segs: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0)):
        """Sculpted glossy crystal teardrop (rounded bottom bulb, slender tapered top tip)."""
        prof = [
            (+0.34 * height, 0.22 * radius, 0.22 * radius),
            (-0.04 * height, 0.84 * radius, 0.84 * radius),
            (-0.34 * height, 0.96 * radius, 0.96 * radius),
        ]
        self.add_lathe(name, role, center, prof, segs=segs, rect=rect, rot_euler=rot_euler, smooth_caps=True)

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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, closed_loop: bool = False, squash_b: float = 1.0):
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
            verts.append(pts[0] - t_s * (r_s * 0.90))

            mid_s = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[0] - t_s * (r_s * 0.50) + (n_s * math.cos(th) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.72)
                mid_s.append(len(verts)); verts.append(p)
            rings_idx.append(mid_s)

            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    p = pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * squash_b)) * ri
                    row.append(len(verts)); verts.append(p)
                rings_idx.append(row)

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + t_e * (r_e * 0.50) + (n_e * math.cos(th) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.72)
                mid_e.append(len(verts)); verts.append(p)
            rings_idx.append(mid_e)

            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 0.90))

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
                    p = pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * squash_b)) * ri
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
        """
        Watertight closed thick curved panel (for glossy vinyl raincoat skirts, collar lapels, fin-ears!).
        Front & back faces are smooth-shaded; 4 perimeter rim strips are flat-shaded (ZERO opposing normals!).
        UVs split cleanly into front, back, and 4 dedicated border strips (ZERO UV overlaps!).
        """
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
        # Front face -> u in [0.02, 0.46], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        # Back face -> u in [0.52, 0.96], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        # 4 flat-shaded edge rims in dedicated border bands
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

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top: float = 1.0):
        """Crisp flat-shaded box/prism with 6-face non-overlapping 3x2 UV net."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        t = taper_top
        corners = [
            (-hx * t, +hy * t, +hz), (+hx * t, +hy * t, +hz),
            (+hx * t, -hy * t, +hz), (-hx * t, -hy * t, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (3, 7, 6, 2), (1, 5, 4, 0), (2, 6, 5, 1),
            (0, 4, 7, 3), (0, 3, 2, 1), (7, 4, 5, 6),
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Rain Belle (Pluvia Grey) Sculpted Geometry & Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_rain_belle_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, strictly disjoint rects) ===
    # Top Half (v in [0.50, 0.99]):
    #   [0.01..0.38, 0.58..0.99]: Head / Face (high-res canvas for crisp cyan eye, lashes, smirk!)
    #   [0.39..0.72, 0.58..0.99]: Glossy Yellow Raincoat (Left flare, Right flare, Back cape, Hood, Sleeves, Pocket)
    #   [0.73..0.99, 0.58..0.99]: Charcoal Cable-Knit Sweater Dress + Tights Legs
    #   [0.01..0.99, 0.50..0.57]: Boots (shafts, toe boxes, lug soles w/ bright yellow laces!)
    # Bottom Half (v in [0.01, 0.49]):
    #   [0.01..0.56, 0.01..0.49]: Billowing Storm-Cloud Hair Curls + Storm-Cloud Crown Halo
    #   [0.57..0.78, 0.25..0.49]: Lavender-Slate Skin (Neck/Chest, Arms/Hands/Fingers, Webbed Fin-Ears)
    #   [0.57..0.78, 0.01..0.24]: Choker, Silver Pendant, Boots Accents
    #   [0.79..0.99, 0.01..0.49]: Orbiting Silver Water Halo Ring + 7 Crystal Teardrop Raindrops

    r_head = reg(AtlasRect("head", "face", 0.010, 0.585, 0.380, 0.990))

    # Yellow Vinyl Raincoat panels (6 dedicated rects in [0.39..0.72, 0.585..0.990])
    r_coat_l = reg(AtlasRect("coat_left_skirt", "coat", 0.390, 0.790, 0.550, 0.990, {"side": "L"}))
    r_coat_r = reg(AtlasRect("coat_right_skirt", "coat", 0.560, 0.790, 0.720, 0.990, {"side": "R"}))
    r_coat_b = reg(AtlasRect("coat_back_cape", "coat", 0.390, 0.585, 0.550, 0.780, {"side": "B"}))
    r_coat_hood = reg(AtlasRect("coat_hood", "coat", 0.560, 0.690, 0.720, 0.780, {"side": "H"}))
    r_sleeve_l = reg(AtlasRect("sleeve_left", "coat", 0.560, 0.585, 0.635, 0.680, {"side": "SL"}))
    r_sleeve_r = reg(AtlasRect("sleeve_right", "coat", 0.642, 0.585, 0.720, 0.680, {"side": "SR"}))

    # Sweater Dress + Tights (in [0.73..0.99, 0.585..0.990])
    r_dress = reg(AtlasRect("sweater_dress", "knit", 0.730, 0.730, 0.990, 0.990))
    r_leg_l = reg(AtlasRect("leg_left", "tights", 0.730, 0.585, 0.855, 0.720))
    r_leg_r = reg(AtlasRect("leg_right", "tights", 0.865, 0.585, 0.990, 0.720))

    # Boots + Pocket (in [0.01..0.99, 0.495..0.575])
    r_boot_f_shaft = reg(AtlasRect("boot_front_shaft", "boot_lace", 0.010, 0.498, 0.200, 0.575))
    r_boot_f_foot  = reg(AtlasRect("boot_front_foot", "boot_sole", 0.210, 0.498, 0.400, 0.575))
    r_boot_b_shaft = reg(AtlasRect("boot_back_shaft", "boot_lace", 0.410, 0.498, 0.600, 0.575))
    r_boot_b_foot  = reg(AtlasRect("boot_back_foot", "boot_sole", 0.610, 0.498, 0.800, 0.575))
    r_coat_pocket  = reg(AtlasRect("coat_pocket", "coat_pocket", 0.810, 0.498, 0.990, 0.575))

    # Storm-Cloud Hair Curls (7 curls) + Storm-Cloud Crown Halo (10 puffs) in [0.01..0.56, 0.01..0.488]
    hair_rects = build_grid_rects("hair_curl", "hair", 9, cols=3, rows=3, u0=0.010, v0=0.215, u1=0.555, v1=0.488, pad=0.003)
    for r in hair_rects:
        atlas.append(r)
    cloud_rects = build_grid_rects("cloud_puff", "cloud", 10, cols=5, rows=2, u0=0.010, v0=0.010, u1=0.555, v1=0.205, pad=0.003)
    for r in cloud_rects:
        atlas.append(r)

    # Lavender-Slate Skin + Fin-Ears + Choker/Pendant in [0.565..0.785, 0.01..0.488]
    r_neck_chest = reg(AtlasRect("neck_chest", "skin", 0.568, 0.365, 0.675, 0.485))
    r_ear_l      = reg(AtlasRect("fin_ear_left", "fin_ear", 0.682, 0.365, 0.785, 0.485, {"side": "L"}))
    r_ear_r      = reg(AtlasRect("fin_ear_right", "fin_ear", 0.568, 0.240, 0.675, 0.355, {"side": "R"}))
    skin_parts   = build_grid_rects("hand_part", "skin", 6, cols=3, rows=2, u0=0.682, v0=0.240, u1=0.785, v1=0.355, pad=0.0025)
    for r in skin_parts:
        atlas.append(r)
    r_choker     = reg(AtlasRect("choker", "choker", 0.568, 0.125, 0.675, 0.230))
    r_pendant    = reg(AtlasRect("pendant", "crystal", 0.682, 0.125, 0.785, 0.230))
    r_cuff_l     = reg(AtlasRect("cuff_left", "coat", 0.568, 0.010, 0.675, 0.115))
    r_cuff_r     = reg(AtlasRect("cuff_right", "coat", 0.682, 0.010, 0.785, 0.115))

    # Crystal Raindrops Halo Ring + 7 Orbiting Teardrops in [0.795..0.990, 0.01..0.488]
    r_water_ring = reg(AtlasRect("water_halo_ring", "water_ring", 0.798, 0.360, 0.990, 0.485))
    drop_rects = build_grid_rects("raindrop", "crystal", 7, cols=2, rows=4, u0=0.798, v0=0.010, u1=0.990, v1=0.350, pad=0.003)
    for r in drop_rects:
        atlas.append(r)

    # =========================================================================
    # 1. HEAD, EXPRESSIVE FACE & WEBBED FIN-EARS (Z ~ 0.73..0.88)
    # =========================================================================
    head_ctr = Vector((-0.015, -0.024, 0.806))
    head_rot = (0.04, -0.10, 0.06)  # playful slight tilt matching rain_belle.jpg!

    def head_chin_deform(q: Vector, p_unit: Vector) -> Vector:
        # Gently taper lower half into a cute sculpted anime chin & soft cheeks
        if p_unit.z < 0.0:
            t = -p_unit.z
            q.x *= (1.0 - 0.22 * (t ** 1.35))
            q.y *= (1.0 - 0.14 * (t ** 1.25))
            if p_unit.y < 0.0:
                q.y -= 0.006 * t * (1.0 - t)  # delicate nose/chin forward poise
        return q

    mb.add_sphere("head", "face", head_ctr, 0.072, segs=16, rings=10, rect=r_head,
                  scale_xyz=(1.04, 0.98, 1.02), rot_euler=head_rot, deform_fn=head_chin_deform)

    # Webbed Storm-Sprite Fin-Ears (thick closed curved fins sticking cleanly out -X and +X!)
    def build_fin_ear(side_sign: float, name: str, rect: AtlasRect):
        # side_sign = -1 (viewer left, -X), +1 (viewer right, +X)
        base_pos = head_ctr + Vector((side_sign * 0.056, -0.004, -0.002))
        grid_m, grid_n = [], []
        nz, nx = 3, 3
        for iz in range(nz + 1):
            tz = iz / nz  # 0 top spine .. 1 lower scalloped edge
            row_m, row_n = [], []
            for ix in range(nx + 1):
                tx = ix / nx  # 0 inner root (inside head) .. 1 outer fin tip
                # Outer span flares widest along top spine, scallops inward toward bottom!
                span = (0.095 - 0.036 * tz) * (0.92 + 0.08 * math.cos(tz * math.pi * 2.0))
                z_drop = (0.026 * tx - 0.068 * tz * (0.45 + 0.55 * tx))
                y_sweep = 0.024 * (tx ** 1.2) - 0.006 * math.sin(tz * math.pi)
                pos = base_pos + Vector((side_sign * tx * span, y_sweep, z_drop))
                # Outward normal faces forward-outward (-Y)
                nrm = Vector((0.0, -1.0, 0.12)).normalized()
                row_m.append(pos)
                row_n.append(nrm)
            grid_m.append(row_m)
            grid_n.append(row_n)
        mb.add_thick_sheet(name, "fin_ear", grid_m, grid_n, thickness=0.007, rect=rect)

    build_fin_ear(-1.0, "fin_ear_left", r_ear_l)
    build_fin_ear(+1.0, "fin_ear_right", r_ear_r)

    # =========================================================================
    # 2. NECK, UPPER CHEST, BLACK CHOKER & SILVER RAINDROP PENDANT
    # =========================================================================
    mb.add_lathe(
        "neck_chest", "skin", (0.002, -0.018, 0.695),
        [
            (+0.056, 0.028, 0.027),
            (+0.022, 0.026, 0.025),
            (-0.040, 0.062, 0.046),
        ],
        segs=8, rect=r_neck_chest,
    )
    mb.add_torus("choker", "choker", (-0.002, -0.020, 0.728), major_r=0.029, minor_r=0.0065,
                 segs_u=10, segs_v=4, rect=r_choker, rot_euler=(0.10, -0.08, 0.0))
    mb.add_teardrop("pendant", "crystal", (0.004, -0.054, 0.710), radius=0.009, height=0.024,
                    segs=6, rect=r_pendant)

    # =========================================================================
    # 3. FITTED CHARCOAL CABLE-KNIT MINI SWEATER DRESS (Z ~ 0.37..0.68)
    # =========================================================================
    mb.add_lathe(
        "sweater_dress", "knit", (0.010, -0.016, 0.525),
        [
            (+0.148, 0.068, 0.052),
            (+0.108, 0.082, 0.068),
            (+0.045, 0.062, 0.050),
            (-0.018, 0.072, 0.058),
            (-0.082, 0.088, 0.066),
            (-0.142, 0.085, 0.064),
        ],
        segs=12, rect=r_dress, rot_euler=(0.04, -0.04, 0.0),
    )

    # =========================================================================
    # 4. CROSSED LEGS IN CHARCOAL TIGHTS & CHUNKY BLACK/YELLOW-LACE BOOTS
    # =========================================================================
    leg_front_pts = [
        ( 0.046, -0.016, 0.420),
        ( 0.078, -0.042, 0.335),
        ( 0.092, -0.060, 0.275),
        ( 0.046, -0.052, 0.200),
        ( 0.006, -0.044, 0.125),
    ]
    mb.add_tube("leg_right", "tights", leg_front_pts, [0.044, 0.042, 0.036, 0.033, 0.028], segs=7, rect=r_leg_r)

    leg_back_pts = [
        (-0.024, -0.006, 0.420),
        ( 0.026, -0.018, 0.335),
        ( 0.054, -0.018, 0.280),
        ( 0.006,  0.002, 0.228),
        (-0.044,  0.018, 0.175),
    ]
    mb.add_tube("leg_left", "tights", leg_back_pts, [0.043, 0.040, 0.034, 0.031, 0.027], segs=7, rect=r_leg_l)

    mb.add_lathe(
        "boot_front_shaft", "boot_lace", (-0.006, -0.042, 0.095),
        [
            (+0.052, 0.036, 0.038),
            (+0.010, 0.034, 0.038),
            (-0.038, 0.035, 0.040),
        ],
        segs=8, rect=r_boot_f_shaft, rot_euler=(0.14, 0.26, 0.08),
    )
    mb.add_box(
        "boot_front_foot", "boot_sole", (-0.022, -0.068, 0.036),
        (0.064, 0.118, 0.062), rect=r_boot_f_foot, rot_euler=(0.24, 0.24, 0.14), taper_top=0.92,
    )

    mb.add_lathe(
        "boot_back_shaft", "boot_lace", (-0.058, 0.020, 0.168),
        [
            (+0.046, 0.034, 0.036),
            (+0.006, 0.033, 0.036),
            (-0.036, 0.034, 0.038),
        ],
        segs=8, rect=r_boot_b_shaft, rot_euler=(0.18, 0.42, 0.22),
    )
    mb.add_box(
        "boot_back_foot", "boot_sole", (-0.088, -0.006, 0.118),
        (0.060, 0.112, 0.058), rect=r_boot_b_foot, rot_euler=(0.28, 0.36, 0.28), taper_top=0.92,
    )

    # =========================================================================
    # 5. GLOSSY BRIGHT-YELLOW VINYL RAINCOAT (DRAMATIC FLARING SKIRTS, HOOD, SLEEVES)
    # =========================================================================
    def build_coat_skirt_sheet(name: str, rect: AtlasRect, ang_start_deg: float, ang_end_deg: float,
                               z_top: float, z_bot: float, r_top: float, r_bot: float,
                               x_bias_bot: float = 0.0, y_bias_bot: float = 0.0,
                               ripple_amp: float = 0.012, nx: int = 4, nz: int = 4):
        grid_m, grid_n = [], []
        for iz in range(nz + 1):
            tz = iz / nz
            z = z_top + (z_bot - z_top) * tz
            rad = r_top + (r_bot - r_top) * (tz ** 1.18)
            row_m, row_n = [], []
            for ix in range(nx + 1):
                tx = ix / nx
                ang = math.radians(ang_start_deg + (ang_end_deg - ang_start_deg) * tx)
                fold = ripple_amp * (tz ** 1.2) * math.sin(tx * math.pi * 2.5)
                rr = rad + fold
                px = 0.008 + rr * math.sin(ang) + x_bias_bot * (tz ** 1.3)
                py = -0.012 - rr * math.cos(ang) + y_bias_bot * (tz ** 1.3)
                pz = z + 0.016 * (tz ** 1.4) * math.sin(tx * math.pi)
                out_n = Vector((math.sin(ang), -math.cos(ang), 0.16 * tz)).normalized()
                row_m.append(Vector((px, py, pz)))
                row_n.append(out_n)
            grid_m.append(row_m)
            grid_n.append(row_n)
        mb.add_thick_sheet(name, "coat", grid_m, grid_n, thickness=0.014, rect=rect)

    build_coat_skirt_sheet(
        "coat_left_skirt", r_coat_l,
        ang_start_deg=-152.0, ang_end_deg=-30.0,
        z_top=0.688, z_bot=0.205, r_top=0.088, r_bot=0.222,
        x_bias_bot=-0.068, y_bias_bot=-0.016, ripple_amp=0.018, nx=4, nz=4,
    )
    build_coat_skirt_sheet(
        "coat_right_skirt", r_coat_r,
        ang_start_deg=30.0, ang_end_deg=152.0,
        z_top=0.688, z_bot=0.255, r_top=0.088, r_bot=0.212,
        x_bias_bot=+0.062, y_bias_bot=-0.010, ripple_amp=0.018, nx=4, nz=4,
    )
    build_coat_skirt_sheet(
        "coat_back_cape", r_coat_b,
        ang_start_deg=124.0, ang_end_deg=236.0,
        z_top=0.692, z_bot=0.245, r_top=0.088, r_bot=0.185,
        x_bias_bot=0.0, y_bias_bot=+0.036, ripple_amp=0.014, nx=4, nz=3,
    )

    hood_pts = [
        (-0.072, -0.052, 0.678),
        (-0.098, -0.014, 0.708),
        (-0.070,  0.044, 0.728),
        ( 0.002,  0.064, 0.730),
        ( 0.074,  0.042, 0.722),
        ( 0.094, -0.014, 0.704),
        ( 0.068, -0.054, 0.678),
    ]
    mb.add_tube("coat_hood", "coat", hood_pts, [0.022, 0.030, 0.034, 0.036, 0.034, 0.029, 0.022], segs=6, rect=r_coat_hood)

    mb.add_box(
        "coat_pocket", "coat_pocket", (-0.168, -0.076, 0.370),
        (0.092, 0.024, 0.112), rect=r_coat_pocket, rot_euler=(0.14, 0.28, -0.42), taper_top=0.92,
    )

    # Left Vinyl Sleeve (-X, bending out at elbow and tucking down into the coat pocket!)
    sl_pts = [
        (-0.074, -0.008, 0.654),
        (-0.146, -0.018, 0.606),
        (-0.184, -0.034, 0.542),
        (-0.164, -0.052, 0.478),
    ]
    mb.add_tube("sleeve_left", "coat", sl_pts, [0.042, 0.042, 0.040, 0.038], segs=7, rect=r_sleeve_l)
    mb.add_torus("cuff_left", "coat", (-0.158, -0.054, 0.468), major_r=0.034, minor_r=0.012,
                 segs_u=8, segs_v=4, rect=r_cuff_l, rot_euler=(0.35, -0.45, 0.0))

    # Right Vinyl Sleeve (+X, smooth wide-radius bend sweeping out & up toward raised pointing hand — 0 self-crossings!)
    sr_pts = [
        ( 0.074, -0.008, 0.652),
        ( 0.130, -0.016, 0.608),
        ( 0.172, -0.030, 0.598),
        ( 0.198, -0.044, 0.626),
    ]
    mb.add_tube("sleeve_right", "coat", sr_pts, [0.036, 0.035, 0.034, 0.037], segs=7, rect=r_sleeve_r)
    mb.add_torus("cuff_right", "coat", (0.200, -0.046, 0.630), major_r=0.036, minor_r=0.012,
                 segs_u=8, segs_v=4, rect=r_cuff_r, rot_euler=(0.25, 0.35, 0.0))

    # =========================================================================
    # 6. HANDS & RAISED POINTING FINGER + CONNECTED 7-RAINDROP HALO RING!
    # =========================================================================
    mb.add_sphere("hand_left_tucked", "skin", (-0.146, -0.062, 0.442), 0.028, segs=6, rings=4,
                  rect=skin_parts[0], scale_xyz=(0.95, 0.78, 1.15))

    mb.add_tube("forearm_right", "skin", [(0.196, -0.045, 0.624), (0.208, -0.050, 0.672), (0.214, -0.054, 0.710)],
                [0.023, 0.020, 0.019], segs=6, rect=skin_parts[1])
    mb.add_sphere("hand_right_palm", "skin", (0.218, -0.055, 0.722), 0.024, segs=6, rings=4,
                  rect=skin_parts[2], scale_xyz=(1.05, 0.76, 1.10))
    mb.add_sphere("hand_right_thumb", "skin", (0.198, -0.064, 0.724), 0.013, segs=6, rings=3,
                  rect=skin_parts[3], scale_xyz=(1.2, 0.9, 0.9))
    mb.add_sphere("hand_right_curled", "skin", (0.236, -0.062, 0.722), 0.015, segs=6, rings=3,
                  rect=skin_parts[4], scale_xyz=(0.9, 1.0, 1.1))
    mb.add_tube("finger_right_index", "skin", [(0.218, -0.055, 0.726), (0.218, -0.055, 0.758), (0.218, -0.055, 0.790)],
                [0.0095, 0.0080, 0.0065], segs=5, rect=skin_parts[5])

    # Ultra-delicate Luminous Silver-Water Halo Ring anchored directly through fingertip (0.218, -0.055, 0.788)!
    ring_ctr = Vector((0.220, -0.055, 0.854))
    ring_r = 0.068
    mb.add_torus("water_halo_ring", "water_ring", ring_ctr, major_r=ring_r, minor_r=0.0028,
                 segs_u=16, segs_v=4, rect=r_water_ring, rot_euler=(math.pi * 0.5, 0.0, 0.0))

    # 7 Plump Sculpted Crystal Teardrop Raindrops orbiting the delicate halo ring (matching rain_belle.jpg!)
    for i in range(7):
        ang = math.radians(90.0 + i * (360.0 / 7.0))
        dx = ring_r * math.cos(ang)
        dz = ring_r * math.sin(ang)
        drop_pos = ring_ctr + Vector((dx, 0.0, dz))
        mb.add_teardrop(f"raindrop_{i}", "crystal", drop_pos, radius=0.0195, height=0.045,
                        segs=6, rect=drop_rects[i])

    # =========================================================================
    # 7. VOLUMINOUS STORM-CLOUD HAIR SWEEPING LEFT (-X) & STORM-CLOUD HALO CROWN
    # =========================================================================
    bang_pts = [
        (-0.022, -0.052, 0.878),
        (-0.046, -0.080, 0.848),
        (-0.062, -0.086, 0.806),
        (-0.058, -0.076, 0.764),
        (-0.044, -0.062, 0.734),
    ]
    mb.add_tube("hair_bang_front", "hair", bang_pts, [0.032, 0.032, 0.030, 0.024, 0.015], segs=6, rect=hair_rects[0], squash_b=0.72)

    curl_r_pts = [
        ( 0.010, -0.042, 0.878),
        ( 0.056, -0.028, 0.858),
        ( 0.078,  0.012, 0.812),
        ( 0.072,  0.038, 0.758),
        ( 0.048,  0.042, 0.720),
    ]
    mb.add_tube("hair_curl_right", "hair", curl_r_pts, [0.032, 0.036, 0.034, 0.028, 0.018], segs=5, rect=hair_rects[1])

    hair_waves = [
        ([(-0.010, 0.010, 0.872), (-0.075, 0.018, 0.866), (-0.155, 0.026, 0.836), (-0.222, 0.032, 0.790), (-0.258, 0.034, 0.754)],
         [0.052, 0.058, 0.056, 0.044, 0.024]),
        ([(-0.110, 0.020, 0.808), (-0.185, 0.024, 0.792), (-0.254, 0.026, 0.760), (-0.292, 0.024, 0.788)],
         [0.054, 0.056, 0.044, 0.022]),
        ([(-0.048, 0.038, 0.798), (-0.128, 0.046, 0.754), (-0.214, 0.048, 0.708), (-0.288, 0.042, 0.678), (-0.326, 0.036, 0.708)],
         [0.062, 0.068, 0.064, 0.048, 0.022]),
        ([(-0.078, 0.052, 0.735), (-0.154, 0.058, 0.680), (-0.228, 0.052, 0.625), (-0.284, 0.042, 0.592), (-0.312, 0.034, 0.620)],
         [0.060, 0.064, 0.058, 0.042, 0.020]),
        ([(-0.044, 0.066, 0.688), (-0.118, 0.072, 0.624), (-0.186, 0.066, 0.566), (-0.236, 0.054, 0.542)],
         [0.058, 0.060, 0.050, 0.028]),
        ([( 0.022, 0.044, 0.848), (-0.018, 0.068, 0.785), (-0.062, 0.076, 0.710), (-0.095, 0.072, 0.635)],
         [0.056, 0.066, 0.064, 0.048]),
    ]
    for i, (pts, rads) in enumerate(hair_waves):
        mb.add_tube(f"hair_wave_{i}", "hair", pts, rads, segs=5, rect=hair_rects[2 + i])

    mb.add_sphere("hair_crown_bridge", "hair", (-0.030, -0.008, 0.892), 0.046, segs=7, rings=4,
                  rect=hair_rects[8], scale_xyz=(1.25, 0.95, 0.85))

    cloud_lobes = [
        ((-0.026, -0.006, 0.956), 0.046, (1.18, 0.92, 0.95)),
        ((-0.064, -0.004, 0.950), 0.042, (1.15, 0.92, 0.92)),
        (( 0.014, -0.006, 0.946), 0.040, (1.14, 0.90, 0.90)),
        ((-0.106, -0.004, 0.938), 0.038, (1.22, 0.88, 0.78)),
        ((-0.140, -0.002, 0.930), 0.032, (1.20, 0.85, 0.70)),
        (( 0.052, -0.006, 0.936), 0.036, (1.20, 0.88, 0.76)),
        (( 0.082, -0.004, 0.928), 0.028, (1.18, 0.84, 0.68)),
        ((-0.040, -0.034, 0.936), 0.036, (1.22, 0.82, 0.78)),
        ((-0.036,  0.026, 0.938), 0.038, (1.22, 0.85, 0.80)),
        ((-0.088,  0.018, 0.932), 0.034, (1.15, 0.85, 0.75)),
    ]
    for i, (pos, rad, sc) in enumerate(cloud_lobes):
        mb.add_sphere(f"cloud_puff_{i}", "cloud", pos, rad, segs=6, rings=3, rect=cloud_rects[i], scale_xyz=sc)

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
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = "rain_belle_shell"

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (Vinyl Coat, Cable Knit, Face,
# Storm Hair, Cumulus Cloud, Tights, Boots w/ Yellow Laces, Crystal Raindrops)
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

    alb = np.full((H, W, 3), 0.25, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.55
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "face":
            # Dusky cool lavender-slate skin base matching rain_belle.jpg (rich contrast vs cyan eye & sclera!)
            skin_base = np.array([0.50, 0.47, 0.58], dtype=np.float32)
            skin_blush = np.array([0.58, 0.44, 0.62], dtype=np.float32)
            skin_shadow = np.array([0.32, 0.30, 0.42], dtype=np.float32)

            # True spherical aspect-corrected front coords (1.0 = 180 deg in both X and Y!)
            # u=0.5 faces front (-Y), u>0.5 is viewer's right (+X), v=0.5 is equator
            du = lu - 0.50
            dv = lv - 0.50
            sx_f = du * 2.0   # 1.0 = 180 deg horizontally
            sy_f = dv         # 1.0 = 180 deg vertically

            shade = np.clip((lv - 0.22) / 0.56, 0.0, 1.0)
            col = skin_shadow[None, None, :] * (1.0 - shade[:, :, None] * 0.55) + skin_base[None, None, :] * (shade[:, :, None] * 0.55 + 0.45)

            # Soft lavender cheek blush below visible right eye
            cheek = np.exp(-(((sx_f - 0.14) / 0.10) ** 2 + ((sy_f + 0.10) / 0.065) ** 2))
            col = col * (1.0 - 0.40 * cheek[:, :, None]) + skin_blush[None, None, :] * (0.40 * cheek[:, :, None])

            # LARGE EXPRESSIVE LUMINOUS ICY-CYAN EYE on viewer's right (+X: sx_f=+0.115, sy_f=+0.005)!
            # (Viewer's left eye is stylishly draped under her sweeping dark cloud-hair forelock!)
            ex, ey = sx_f - 0.115, sy_f - 0.005
            # Slight playful upward outer tilt
            er_x = ex * math.cos(0.16) + ey * math.sin(0.16)
            er_y = -ex * math.sin(0.16) + ey * math.cos(0.16)

            # Smoky plum-slate eyeshadow crease above eye
            eyeshadow = np.exp(-(((er_x) / 0.135) ** 2 + ((er_y - 0.065) / 0.055) ** 2))
            col = col * (1.0 - 0.58 * eyeshadow[:, :, None]) + np.array([0.22, 0.19, 0.34]) * (0.58 * eyeshadow[:, :, None])

            # Almond eye sclera (true spherical aspect — bold & readable even at 2.0m BOPIS cart!)
            eye_r = np.sqrt((er_x / 0.118) ** 2 + (er_y / 0.076) ** 2)
            sclera_m = np.clip((1.0 - eye_r) / 0.12, 0.0, 1.0)
            col = col * (1.0 - sclera_m[:, :, None]) + np.array([0.94, 0.97, 1.00]) * sclera_m[:, :, None]

            # Vivid icy-cyan glowing iris (circular on 3D sphere!)
            ix, iy = er_x + 0.008, er_y - 0.004
            iris_d = np.sqrt((ix / 0.066) ** 2 + (iy / 0.066) ** 2)
            iris_m = np.clip((1.0 - iris_d) / 0.12, 0.0, 1.0) * sclera_m
            iris_ring = np.clip((1.0 - np.abs(iris_d - 0.92) / 0.14), 0.0, 1.0) * iris_m
            iris_top = np.array([0.08, 0.38, 0.72], dtype=np.float32)
            iris_bot = np.array([0.42, 0.95, 1.00], dtype=np.float32)
            ig = np.clip((-iy / 0.062) * 0.5 + 0.5, 0.0, 1.0)
            iris_col = iris_top[None, None, :] * (1.0 - ig[:, :, None]) + iris_bot[None, None, :] * ig[:, :, None]
            iris_col = iris_col * (1.0 - 0.65 * iris_ring[:, :, None]) + np.array([0.04, 0.14, 0.30]) * (0.65 * iris_ring[:, :, None])
            col = col * (1.0 - iris_m[:, :, None]) + iris_col * iris_m[:, :, None]

            # Deep navy-black pupil
            pupil_d = np.sqrt((ix / 0.028) ** 2 + (iy / 0.032) ** 2)
            pupil_m = np.clip((1.0 - pupil_d) / 0.18, 0.0, 1.0) * iris_m
            col = col * (1.0 - pupil_m[:, :, None]) + np.array([0.03, 0.05, 0.10]) * pupil_m[:, :, None]

            # Crisp bright white specular catchlights!
            gl1 = np.exp(-(((ix + 0.026) / 0.017) ** 2 + ((iy - 0.022) / 0.017) ** 2))
            gl2 = np.exp(-(((ix - 0.024) / 0.010) ** 2 + ((iy + 0.020) / 0.010) ** 2))
            glint = np.clip((gl1 * 1.4 + gl2 * 0.9 - 0.20) / 0.35, 0.0, 1.0) * sclera_m
            col = col * (1.0 - glint[:, :, None]) + np.array([1.0, 1.0, 1.0]) * glint[:, :, None]

            # Bold glossy black upper winged eyeliner & lashes!
            arch_y = 0.068 * np.cos(np.clip(er_x / 0.132, -1.0, 1.0) * math.pi * 0.5)
            liner_dist = np.abs(er_y - arch_y)
            liner_xmask = (er_x > -0.122) & (er_x < 0.142)
            upper_liner = np.where(liner_xmask, np.clip((0.026 - liner_dist) / 0.008, 0.0, 1.0), 0.0)
            wing_y = 0.010 + 0.50 * (er_x - 0.105)
            wing_m = np.where((er_x >= 0.100) & (er_x <= 0.165), np.clip((0.020 - np.abs(er_y - wing_y)) / 0.006, 0.0, 1.0), 0.0)
            low_y = -0.066 * np.cos(np.clip(er_x / 0.118, -1.0, 1.0) * math.pi * 0.5)
            low_liner = np.where((er_x > -0.100) & (er_x < 0.112), np.clip((0.011 - np.abs(er_y - low_y)) / 0.004, 0.0, 1.0), 0.0)
            lash_m = np.clip(upper_liner + wing_m + low_liner * 0.85, 0.0, 1.0)
            col = col * (1.0 - lash_m[:, :, None]) + np.array([0.03, 0.02, 0.05]) * lash_m[:, :, None]

            # Arched slate-charcoal eyebrow above visible eye
            brow_y = 0.145 - 0.030 * ((er_x - 0.005) / 0.110) ** 2
            brow_m = np.where((er_x > -0.090) & (er_x < 0.115), np.clip((0.016 - np.abs(er_y - brow_y)) / 0.005, 0.0, 1.0), 0.0)
            col = col * (1.0 - brow_m[:, :, None]) + np.array([0.12, 0.12, 0.18]) * brow_m[:, :, None]

            # Subtle cute nose shadow & confident playful smirk!
            nose_m = np.exp(-(((sx_f - 0.012) / 0.018) ** 2 + ((sy_f + 0.068) / 0.012) ** 2))
            col = col * (1.0 - 0.30 * nose_m[:, :, None]) + skin_shadow[None, None, :] * (0.30 * nose_m[:, :, None])

            mx = sx_f - 0.020
            mouth_y = -0.158 + 0.028 * (mx / 0.095) ** 2 + 0.015 * (mx / 0.095)
            mouth_m = np.where((mx > -0.082) & (mx < 0.096), np.clip((0.012 - np.abs(sy_f - mouth_y)) / 0.004, 0.0, 1.0), 0.0)
            # Subtle soft mauve lower-lip cushion under smirk
            lip_m = np.exp(-(((mx) / 0.058) ** 2 + ((sy_f + 0.174) / 0.018) ** 2))
            col = col * (1.0 - 0.30 * lip_m[:, :, None]) + np.array([0.42, 0.34, 0.50]) * (0.30 * lip_m[:, :, None])
            col = col * (1.0 - mouth_m[:, :, None]) + np.array([0.14, 0.10, 0.20]) * mouth_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.58 - 0.48 * sclera_m, 0.08, 0.62)
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(iris_col * (0.55 * iris_m[:, :, None]) + glint[:, :, None] * 0.60, 0.0, 0.85)

        elif rect.role in ("coat", "coat_pocket"):
            # Iconic glossy bright-yellow vinyl raincoat matching rain_belle.jpg!
            n_wrinkle = _smooth_noise_2d(lu, lv, seed=200 + idx * 11, freq_u=5.0, freq_v=4.0)
            drape = 0.5 + 0.35 * np.sin(2.0 * math.pi * (lu * 3.0 + 0.35 * n_wrinkle)) + 0.15 * n_wrinkle

            # Vivid rain-slicker golden-yellow with warm amber folds & bright sunlit creases!
            y_deep = np.array([0.76, 0.52, 0.01], dtype=np.float32)
            y_mid  = np.array([0.97, 0.77, 0.03], dtype=np.float32)
            y_hi   = np.array([1.00, 0.90, 0.24], dtype=np.float32)

            col = y_deep[None, None, :] * (1.0 - drape[:, :, None]) + y_mid[None, None, :] * drape[:, :, None]
            spec_band = np.clip((drape - 0.72) / 0.28, 0.0, 1.0) ** 1.4
            col = col * (1.0 - 0.45 * spec_band[:, :, None]) + y_hi[None, None, :] * (0.45 * spec_band[:, :, None])

            # Add crisp stitched hem seam & metallic silver snap buttons along front coat edges!
            metal_mask = np.zeros_like(lu)
            if rect.meta.get("side") in ("L", "R"):
                # Front placket edge inside front-face chart (u in [0.02, 0.46])
                edge_u = 0.43 if rect.meta.get("side") == "L" else 0.05
                seam = np.exp(-(((lu - edge_u) / 0.008) ** 2)) * (lv > 0.08) * (lv < 0.92)
                col = col * (1.0 - 0.28 * seam[:, :, None]) + np.array([0.55, 0.38, 0.02]) * (0.28 * seam[:, :, None])
                # 4 gleaming silver snap studs along placket!
                for sv in [0.22, 0.42, 0.62, 0.80]:
                    stud_d = np.sqrt(((lu - (edge_u + (-0.022 if rect.meta.get("side") == "L" else 0.022))) / 0.015) ** 2 + ((lv - sv) / 0.020) ** 2)
                    sm_m = np.clip((1.0 - stud_d) / 0.20, 0.0, 1.0)
                    col = col * (1.0 - sm_m[:, :, None]) + np.array([0.84, 0.86, 0.90]) * sm_m[:, :, None]
                    metal_mask = np.maximum(metal_mask, sm_m)
            elif rect.role == "coat_pocket":
                # Pocket top flap shadow seam
                flap = np.exp(-(((lv - 0.78) / 0.025) ** 2))
                col = col * (1.0 - 0.45 * flap[:, :, None]) + np.array([0.50, 0.32, 0.01]) * (0.45 * flap[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * drape, 0.78, 1.0)
            # Signature wet glossy vinyl sheen (roughness 0.14 - 0.24!)
            orm[y0:y1, x0:x1, 1] = np.clip(0.22 - 0.08 * spec_band - 0.06 * metal_mask, 0.10, 0.26)
            orm[y0:y1, x0:x1, 2] = np.clip(0.02 + 0.88 * metal_mask, 0.0, 0.92)
            nrm[y0:y1, x0:x1] = _height_to_normal(drape, strength=1.8)
            emi[y0:y1, x0:x1] = np.clip(col * 0.03, 0.0, 0.05)

        elif rect.role == "knit":
            # Rich charcoal-black cable-knit mini sweater dress w/ ribbed neckline & hem!
            # Vertical cable braids + cozy chunky knit texture
            rib_u = np.sin(2.0 * math.pi * lu * 22.0)
            cable_wave = np.sin(2.0 * math.pi * (lu * 7.0 + 0.18 * np.sin(2.0 * math.pi * lv * 10.0)))
            stitch = np.sin(2.0 * math.pi * lv * 34.0) * np.cos(2.0 * math.pi * lu * 28.0)
            # Top neckline (lv > 0.84) & bottom hem (lv < 0.16) are vertical ribbing!
            is_rib = np.clip((lv - 0.82) / 0.05, 0.0, 1.0) + np.clip((0.18 - lv) / 0.05, 0.0, 1.0)
            is_rib = np.clip(is_rib, 0.0, 1.0)
            h_knit = np.clip(0.5 + 0.28 * (cable_wave * (1.0 - is_rib) + rib_u * is_rib) + 0.16 * stitch, 0.0, 1.0)

            k_lo = np.array([0.075, 0.075, 0.090], dtype=np.float32)
            k_hi = np.array([0.235, 0.235, 0.265], dtype=np.float32)
            col = k_lo[None, None, :] * (1.0 - h_knit[:, :, None]) + k_hi[None, None, :] * h_knit[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_knit, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.92 - 0.08 * h_knit, 0.80, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_knit, strength=3.4)

        elif rect.role == "tights":
            # Soft semi-sheer matte charcoal-black tights with subtle thigh sheen!
            sheen = _smooth_noise_2d(lu, lv, seed=310 + idx, freq_u=4.0, freq_v=4.0)
            t_lo = np.array([0.085, 0.082, 0.100], dtype=np.float32)
            t_hi = np.array([0.175, 0.170, 0.205], dtype=np.float32)
            col = t_lo[None, None, :] * (1.0 - sheen[:, :, None]) + t_hi[None, None, :] * sheen[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.72
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role in ("boot_lace", "boot_sole"):
            # Chunky glossy-satin black leather combat boots with BRIGHT YELLOW CRISSCROSSED LACES!
            leather_n = _smooth_noise_2d(lu, lv, seed=420 + idx, freq_u=8.0, freq_v=8.0)
            b_lo = np.array([0.045, 0.045, 0.055], dtype=np.float32)
            b_hi = np.array([0.135, 0.135, 0.155], dtype=np.float32)
            col = b_lo[None, None, :] * (1.0 - leather_n[:, :, None]) + b_hi[None, None, :] * leather_n[:, :, None]
            h_b = leather_n * 0.4 + 0.3

            lace_m = np.zeros_like(lu)
            if rect.role == "boot_lace":
                # Front of boot shaft (u ~ 0.5): bright yellow crisscrossed shoelaces!
                du = lu - 0.50
                in_tongue = (np.abs(du) < 0.14) & (lv > 0.14) & (lv < 0.88)
                x1_l = np.abs(np.sin(math.pi * (lv * 5.0 + du * 4.2)))
                x2_l = np.abs(np.sin(math.pi * (lv * 5.0 - du * 4.2)))
                criss = np.where(in_tongue, np.clip((0.26 - np.minimum(x1_l, x2_l)) / 0.10, 0.0, 1.0), 0.0)
                # Yellow bow loops near top collar (lv ~ 0.78)
                bow = np.exp(-(((np.abs(du) - 0.085) / 0.045) ** 2 + ((lv - 0.78) / 0.065) ** 2))
                lace_m = np.clip(criss + bow * 0.95, 0.0, 1.0)
                col = col * (1.0 - lace_m[:, :, None]) + np.array([0.99, 0.80, 0.05]) * lace_m[:, :, None]
                h_b = np.clip(h_b + 0.45 * lace_m, 0.0, 1.0)
            else:
                # Chunky lug-sole tread grooves on lower sole band
                lug = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 14.0)
                sole_band = (lv < 0.32).astype(np.float32)
                h_b = np.clip(h_b * (1.0 - 0.5 * sole_band) + lug * 0.5 * sole_band, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_b, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 + 0.42 * lace_m, 0.24, 0.78)
            orm[y0:y1, x0:x1, 2] = 0.04 * (1.0 - lace_m)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_b, strength=2.6)

        elif rect.role == "hair":
            # Silky dark storm-slate swirling cloud-hair strands (rich tonal depth so curls pop in Color & Luma!)
            strand = 0.5 + 0.34 * np.sin(2.0 * math.pi * (lv * 16.0 + 0.45 * np.sin(2.0 * math.pi * lu * 2.5)))
            wisp = _smooth_noise_2d(lu, lv, seed=600 + idx * 19, freq_u=4.0, freq_v=14.0)
            h_hair = np.clip(0.68 * strand + 0.32 * wisp, 0.0, 1.0)

            h_dark = np.array([0.115, 0.125, 0.155], dtype=np.float32)
            h_mid  = np.array([0.235, 0.252, 0.295], dtype=np.float32)
            h_spec = np.array([0.420, 0.445, 0.510], dtype=np.float32)
            col = h_dark[None, None, :] * (1.0 - h_hair[:, :, None]) + h_mid[None, None, :] * h_hair[:, :, None]
            silky = np.clip((h_hair - 0.72) / 0.28, 0.0, 1.0)
            col = col * (1.0 - 0.55 * silky[:, :, None]) + h_spec[None, None, :] * (0.55 * silky[:, :, None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_hair, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 - 0.22 * silky, 0.40, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_hair, strength=2.8)

        elif rect.role == "cloud":
            # Fluffy billowing dark cumulus storm-cloud halo (silver-lit billow tops, deep thunderhead underside!)
            puff_n = _smooth_noise_2d(lu, lv, seed=750 + idx * 17, freq_u=7.0, freq_v=7.0)
            top_light = np.clip((lv - 0.22) / 0.65, 0.0, 1.0)
            h_cl = np.clip(0.55 * puff_n + 0.45 * top_light, 0.0, 1.0)

            c_bot = np.array([0.135, 0.145, 0.175], dtype=np.float32)
            c_top = np.array([0.420, 0.440, 0.495], dtype=np.float32)
            col = c_bot[None, None, :] * (1.0 - h_cl[:, :, None]) + c_top[None, None, :] * h_cl[:, :, None]

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h_cl, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(puff_n, strength=3.6)

        elif rect.role == "skin":
            col = np.broadcast_to(np.array([0.49, 0.46, 0.57], dtype=np.float32), (y1 - y0, x1 - x0, 3)).copy()
            rough = np.full((y1 - y0, x1 - x0), 0.58, dtype=np.float32)
            if rect.name == "hand_part_5":
                nail = np.clip((lu - 0.80) / 0.08, 0.0, 1.0)
                col = col * (1.0 - nail[:, :, None]) + np.array([0.04, 0.03, 0.06]) * nail[:, :, None]
                rough = rough * (1.0 - nail) + 0.14 * nail
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "fin_ear":
            rib = np.exp(-(((lv - 0.82) / 0.06) ** 2)) + np.exp(-(((lv - 0.52) / 0.055) ** 2)) + np.exp(-(((lv - 0.24) / 0.055) ** 2))
            rib = np.clip(rib, 0.0, 1.0)
            e_mem = np.array([0.36, 0.34, 0.47], dtype=np.float32)
            e_rib = np.array([0.66, 0.63, 0.76], dtype=np.float32)
            col = e_mem[None, None, :] * (1.0 - 0.68 * rib[:, :, None]) + e_rib[None, None, :] * (0.68 * rib[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * rib, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.55 - 0.15 * rib, 0.35, 0.60)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(rib, strength=2.4)

        elif rect.role == "choker":
            alb[y0:y1, x0:x1] = np.array([0.05, 0.04, 0.07], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.45
            orm[y0:y1, x0:x1, 2] = 0.08

        elif rect.role == "crystal":
            # Gleaming liquid-glass teardrops matching rain_belle.jpg: smoky cool core + crisp bright rim + sharp catchlight!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            fresnel = np.clip(1.0 - np.abs(sy), 0.0, 1.0) ** 1.15
            core = np.array([0.24, 0.30, 0.38], dtype=np.float32)
            rim  = np.array([0.92, 0.96, 1.00], dtype=np.float32)
            col  = core[None, None, :] * (1.0 - fresnel[:, :, None]) + rim[None, None, :] * fresnel[:, :, None]

            glint = np.exp(-(((sx + 0.36) / 0.24) ** 2 + ((sz - 0.18) / 0.28) ** 2 + ((sy + 0.80) / 0.42) ** 2))
            glint_sharp = np.clip((glint - 0.22) / 0.40, 0.0, 1.0)
            col = col * (1.0 - 0.92 * glint_sharp[:, :, None]) + np.array([1.0, 1.0, 1.0]) * (0.92 * glint_sharp[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.07
            orm[y0:y1, x0:x1, 2] = 0.35
            emi[y0:y1, x0:x1] = np.clip(col * (0.20 + 0.42 * fresnel[:, :, None] + 0.55 * glint_sharp[:, :, None]), 0.0, 0.88)

        elif rect.role == "water_ring":
            # Subtle gossamer silver-mist connecting halo thread so the 7 teardrops dominate silhouette!
            alb[y0:y1, x0:x1] = np.array([0.56, 0.62, 0.70], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = 0.16
            orm[y0:y1, x0:x1, 2] = 0.22
            emi[y0:y1, x0:x1] = np.array([0.14, 0.18, 0.22], dtype=np.float32)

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
# Single OPAQUE PBR Material (M_RainBelle)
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
    bsdf.inputs["Emission Strength"].default_value = 0.65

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

    world = bpy.data.worlds.new("RainBelle_Studio")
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="rain_belle_proof_"))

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

    # Matched Portrait 3/4 (gentle right-to-front angle matching rain_belle.jpg!)
    im_3q = render_view("portrait_3q", (0.42, -1.76, 0.55), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.82, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile (shows billowing storm-cloud hair mane, yellow cape & raindrops!)
    im_back_3q = render_view("side_back", (-1.32, 1.32, 0.60), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original attic.glb (19,683t) | RIGHT = New Low-Poly rain_belle
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in ("rain_belle", "rain_belle_shell"):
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

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.48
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

    im_cart_col = annotate_cart(im_cart, "LEFT: Original (19,683t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (rain_belle.jpg)", ref_im, to_rec709_luma(ref_im)),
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
    f_title = load_font(21, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / 19683.0) * 100.0, 1)
    draw.text((16, 10), f"Pluvia Grey (rain_belle, Gallery #81, Choir) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (64, 46, 102), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Pluvia Grey (rain_belle) mesh...")
    obj, atlas, shells_info = build_rain_belle_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 rain_belle.glb...")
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
        "display_name": "Pluvia Grey",
        "gallery_source": 81,
        "choir_shelf": "Choir / scenery/attic.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "rain_belle_shell",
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
            "original_combined_triangles": 19683,
            "original_rain_belle_triangles": 18535,
            "original_rain_belle_shell_triangles": 1148,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / 19683.0) * 100.0, 2),
            "original_dims_blender_xyz": [0.6790, 0.3890, 1.0],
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
