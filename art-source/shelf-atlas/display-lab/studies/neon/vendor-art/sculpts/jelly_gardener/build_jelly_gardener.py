#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Quiver Glop (jelly_gardener, Gallery #63, Gloop Lab Island)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for jelly_gardener + jelly_gardener_shell:
  - Target budget: ~2,400-3,800 tris (vs 6,657 combined station.glb packed tris = ~50% reduction!)
  - 1 OPAQUE PBR material (M_JellyGardener), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "jelly_gardener"
  - Extras: {"model": "jelly_gardener", "study": "neon-vendor-sculpts", "expected_assemblies": 1,
             "replaces_transparent_shell": True, "replaces_shell_id": "jelly_gardener_shell"}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures jelly_gardener.jpg iconic silhouette & station.glb footprint (~0.60 x 0.24 x 1.00):
      1. Lanky knobbly butter-yellow stick/puppet gardener leaning warily back in a braced stance
      2. Flat elongated horizontal butter-yellow pill head with 2 glossy dark-brown bead eyes
         along the upper-front edge, straight deadpan horizontal mouth line, and a knotted
         forest-green bandana with 2 fluttering tails trailing left (-X)
      3. Glossy dark-moss rubber gardening waders/overalls with slim shoulder suspenders, tiny
         brass waist rivets, baggy puffed knees, and wide-planted glossy rubber boots on Z=0
      4. Flared glossy dark-moss rubber gloves: viewer's left hand (-X) raised high gripping a
         forked Y-shaped wooden dowsing branch; right hand (+X) cradling the wooden tub
      5. Warm oak/cedar vertical wood-stave circular garden tub with two slim cooper hoops
         filled with a glossy cranberry-raspberry jelly pool
      6. Towering Question-Mark (?)-shaped glossy cranberry-raspberry jelly creature rising
         from the tub and arching back to peer down at the gardener — achieved with OPAQUE PBR
         translucent-style subsurface shading, mirror-wet specular gloss, internal micro-bubbles,
         and two glistening bubble-eyes nestled in its bulbous head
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_gardener"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/jelly_gardener.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "jelly_gardener"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_JellyGardener"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_COMBINED_TRIS = 6657
ORIG_BASE_TRIS = 5985
ORIG_SHELL_TRIS = 672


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
        Automatically adds smooth rounded top/bottom dome caps so there are zero 90 deg opposing normals.
        """
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.012, 0.32 * min(rx_t, ry_t))
        h_cap_b = min(0.012, 0.32 * min(rx_b, ry_b))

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
# Build Quiver Glop (jelly_gardener) Sculpted Geometry & Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_jelly_gardener_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, strictly disjoint rects) ===
    # Top-Left [0.01..0.56, 0.50..0.99]: Giant ? Jelly Arch, Head Bulb, Pool & 2 Bubble-Eyes
    r_jelly_arch  = reg(AtlasRect("jelly_arch",    "jelly_arch",   0.010, 0.650, 0.360, 0.990))
    r_jelly_head  = reg(AtlasRect("jelly_head",    "jelly_head",   0.370, 0.720, 0.560, 0.990))
    r_jelly_pool  = reg(AtlasRect("jelly_pool",    "jelly_pool",   0.370, 0.505, 0.560, 0.710))
    r_bubble_big  = reg(AtlasRect("jelly_bub_big", "jelly_bubble", 0.010, 0.505, 0.180, 0.640))
    r_bubble_sml  = reg(AtlasRect("jelly_bub_sml", "jelly_bubble", 0.190, 0.505, 0.360, 0.640))

    # Top-Right [0.57..0.99, 0.68..0.99]: Wooden Stave Tub + 2 Cooper Hoops
    r_tub_body    = reg(AtlasRect("tub_body",     "wood_tub",  0.570, 0.785, 0.990, 0.990))
    r_tub_hoop_t  = reg(AtlasRect("tub_hoop_top", "wood_hoop", 0.570, 0.735, 0.990, 0.777))
    r_tub_hoop_b  = reg(AtlasRect("tub_hoop_bot", "wood_hoop", 0.570, 0.685, 0.990, 0.727))

    # Mid-Right [0.57..0.99, 0.50..0.675]: Flat Butter-Yellow Head, 2 Bead Eyes, Knotted Bandana
    r_head_pill   = reg(AtlasRect("head_pill", "head_skin", 0.570, 0.588, 0.790, 0.675))
    eye_rects     = build_grid_rects("eye_bead", "eye_bead", 2, cols=2, rows=1, u0=0.570, v0=0.505, u1=0.790, v1=0.580, pad=0.003)
    bandana_rects = build_grid_rects("bandana",  "bandana",  4, cols=2, rows=2, u0=0.798, v0=0.505, u1=0.990, v1=0.675, pad=0.003)
    atlas.extend(eye_rects)
    atlas.extend(bandana_rects)

    # Bottom-Left [0.01..0.615, 0.01..0.49]: Glossy Dark-Moss Rubber Waders, Boots, Suspenders, Gloves (16 slots)
    wader_rects   = build_grid_rects("wader", "rubber_green", 16, cols=4, rows=4, u0=0.010, v0=0.010, u1=0.615, v1=0.490, pad=0.003)
    atlas.extend(wader_rects)

    # Bottom-Mid [0.625..0.840, 0.01..0.49]: Cream-Yellow Knobbly Twig Body (6 slots) + 2 Brass Rivets
    body_rects    = build_grid_rects("twig_body", "twig_skin", 6, cols=2, rows=3, u0=0.625, v0=0.160, u1=0.840, v1=0.490, pad=0.003)
    rivet_rects   = build_grid_rects("rivet",     "brass",     2, cols=2, rows=1, u0=0.625, v0=0.010, u1=0.840, v1=0.150, pad=0.003)
    atlas.extend(body_rects)
    atlas.extend(rivet_rects)

    # Bottom-Right [0.850..0.990, 0.01..0.49]: Forked Y-Shaped Wooden Dowsing Branch (3 slots)
    stick_rects   = build_grid_rects("stick", "wood_stick", 3, cols=1, rows=3, u0=0.850, v0=0.010, u1=0.990, v1=0.490, pad=0.003)
    atlas.extend(stick_rects)

    # =========================================================================
    # 1. GLOSSY DARK-MOSS RUBBER BOOTS & BAGGY KNEE-PUFFED WADERS (Z ~ 0.00..0.52)
    # =========================================================================
    # Wide braced stance matching jelly_gardener.jpg & station.glb:
    # Viewer's left boot planted at X~-0.22, right boot planted at X~+0.035
    wi = 0

    # Left rubber boot foot (grounded on Z=0, pointing slightly forward-left)
    mb.add_tube(
        "boot_left_foot", "rubber_green",
        [(-0.190, 0.025, 0.028), (-0.215, -0.012, 0.027), (-0.236, -0.048, 0.026)],
        [0.028, 0.030, 0.026],
        segs=7, rect=wader_rects[wi], squash_b=0.82,
    ); wi += 1
    # Left rubber boot shaft rising from ankle to below knee puff
    mb.add_tube(
        "boot_left_shaft", "rubber_green",
        [(-0.200, 0.005, 0.042), (-0.172, -0.008, 0.132), (-0.145, -0.018, 0.222)],
        [0.023, 0.024, 0.030],
        segs=7, rect=wader_rects[wi],
    ); wi += 1

    # Right rubber boot foot (planted at X~+0.04, toe pointing forward-right)
    mb.add_tube(
        "boot_right_foot", "rubber_green",
        [(+0.005, 0.020, 0.028), (+0.040, -0.006, 0.027), (+0.072, -0.032, 0.026)],
        [0.027, 0.029, 0.025],
        segs=7, rect=wader_rects[wi], squash_b=0.82,
    ); wi += 1
    # Right rubber boot shaft
    mb.add_tube(
        "boot_right_shaft", "rubber_green",
        [(+0.014, 0.012, 0.042), (+0.026, 0.002, 0.135), (+0.042, -0.012, 0.232)],
        [0.022, 0.023, 0.029],
        segs=7, rect=wader_rects[wi],
    ); wi += 1

    # Wader pelvis & thick waistband (Z = 0.39..0.52)
    mb.add_lathe(
        "wader_pelvis", "rubber_green", (-0.048, 0.002, 0.456),
        [
            (+0.062, 0.056, 0.048),
            (+0.034, 0.058, 0.050),
            (-0.008, 0.062, 0.052),
            (-0.055, 0.054, 0.046),
        ],
        segs=9, rect=wader_rects[wi], rot_euler=(0.0, -0.08, 0.0),
    ); wi += 1

    # Baggy knee-puffed left thigh/trouser (plump glossy knee bulge!)
    mb.add_tube(
        "trouser_left", "rubber_green",
        [(-0.066, 0.002, 0.432), (-0.098, -0.008, 0.348), (-0.132, -0.018, 0.276), (-0.146, -0.018, 0.222)],
        [0.044, 0.052, 0.060, 0.038],
        segs=8, rect=wader_rects[wi],
    ); wi += 1

    # Baggy knee-puffed right thigh/trouser (angled cleanly right to bent knee)
    mb.add_tube(
        "trouser_right", "rubber_green",
        [(-0.024, 0.002, 0.432), (+0.022, -0.008, 0.362), (+0.058, -0.016, 0.292), (+0.046, -0.012, 0.230)],
        [0.044, 0.050, 0.056, 0.036],
        segs=8, rect=wader_rects[wi],
    ); wi += 1

    # Two slim rubber suspender straps curving cleanly over shoulders (front + back)
    mb.add_tube(
        "suspender_left", "rubber_green",
        [
            (-0.068, -0.042, 0.498),
            (-0.088, -0.034, 0.578),
            (-0.102, -0.004, 0.644),
            (-0.088, +0.034, 0.580),
            (-0.068, +0.042, 0.498),
        ],
        [0.010, 0.010, 0.010, 0.010, 0.010],
        segs=5, rect=wader_rects[wi], squash_b=0.58,
    ); wi += 1
    mb.add_tube(
        "suspender_right", "rubber_green",
        [
            (-0.024, -0.042, 0.498),
            (-0.044, -0.034, 0.578),
            (-0.058, -0.004, 0.642),
            (-0.044, +0.034, 0.580),
            (-0.024, +0.042, 0.498),
        ],
        [0.010, 0.010, 0.010, 0.010, 0.010],
        segs=5, rect=wader_rects[wi], squash_b=0.58,
    ); wi += 1

    # Two gleaming tiny brass suspender rivets on front waistband
    mb.add_sphere("rivet_left",  "brass", (-0.066, -0.049, 0.504), 0.0085, segs=5, rings=4, rect=rivet_rects[0])
    mb.add_sphere("rivet_right", "brass", (-0.026, -0.049, 0.504), 0.0085, segs=5, rings=4, rect=rivet_rects[1])

    # =========================================================================
    # 2. SKINNY KNOBBLY BUTTER-YELLOW TWIG TORSO, NECK & ARMS (Z ~ 0.49..0.75)
    # =========================================================================
    bi = 0
    # Slender knobbly torso leaning slightly back-left (-X)
    mb.add_lathe(
        "torso", "twig_skin", (-0.072, 0.000, 0.576),
        [
            (+0.070, 0.040, 0.030),
            (+0.036, 0.034, 0.028),
            (-0.010, 0.030, 0.026),
            (-0.066, 0.038, 0.032),
        ],
        segs=8, rect=body_rects[bi], rot_euler=(0.0, -0.18, 0.0),
    ); bi += 1

    # Skinny knobbly neck with Adam's apple bump midway up!
    mb.add_lathe(
        "neck", "twig_skin", (-0.080, -0.002, 0.696),
        [
            (+0.058, 0.015, 0.015),
            (+0.028, 0.012, 0.012),
            (+0.002, 0.020, 0.019),  # signature knobbly Adam's apple!
            (-0.026, 0.013, 0.013),
            (-0.058, 0.019, 0.018),
        ],
        segs=7, rect=body_rects[bi], rot_euler=(0.0, +0.08, 0.0),
    ); bi += 1

    # Viewer's left arm (-X): bony upper arm + knobbly elbow + bony forearm up into raised glove
    mb.add_tube(
        "arm_left_upper", "twig_skin",
        [(-0.100, 0.000, 0.630), (-0.165, -0.002, 0.654), (-0.230, -0.004, 0.678)],
        [0.018, 0.0105, 0.019],
        segs=6, rect=body_rects[bi],
    ); bi += 1
    mb.add_tube(
        "arm_left_fore", "twig_skin",
        [(-0.230, -0.004, 0.678), (-0.236, -0.006, 0.720), (-0.240, -0.008, 0.758)],
        [0.015, 0.011, 0.014],
        segs=6, rect=body_rects[bi],
    ); bi += 1

    # Viewer's right arm (+X): slender bony arm reaching right to cradle the wooden tub
    mb.add_tube(
        "arm_right", "twig_skin",
        [(-0.044, 0.004, 0.628), (+0.068, 0.014, 0.602), (+0.184, 0.020, 0.578)],
        [0.019, 0.011, 0.015],
        segs=6, rect=body_rects[bi],
    ); bi += 1

    # =========================================================================
    # 3. FLAT BUTTER-YELLOW PILL HEAD, 2 GLOSSY BEAD EYES & KNOTTED BANDANA
    # =========================================================================
    # Elongated flat pill/duckbill snout pointing +X toward the towering jelly!
    # ref_vec=(0,0,1) keeps n_vec vertical (+Z) and b_vec front-back (-Y/+Y),
    # so squash_n=0.56 flattens it vertically while keeping full front-to-back cheek width!
    mb.add_tube(
        "head_pill", "head_skin",
        [(-0.118, -0.004, 0.748), (-0.060, -0.006, 0.761), (-0.002, -0.008, 0.776)],
        [0.040, 0.042, 0.038],
        segs=10, rect=r_head_pill, squash_n=0.62, squash_b=0.92, ref_vec=(0.0, 0.0, 1.0),
    )

    # Two tiny glossy dark-brown bead eyes perched along the upper-front ridge looking at the jelly!
    mb.add_sphere("eye_left",  "eye_bead", (-0.068, -0.031, 0.782), 0.0102, segs=6, rings=5, rect=eye_rects[0])
    mb.add_sphere("eye_right", "eye_bead", (+0.002, -0.029, 0.796), 0.0098, segs=6, rings=5, rect=eye_rects[1])

    # Knotted forest-green bandana hugging back-left of head + bun knot + 2 fluttering tails!
    mb.add_sphere(
        "bandana_cap", "bandana", (-0.114, 0.002, 0.774), 0.044,
        segs=9, rings=6, rect=bandana_rects[0],
        scale_xyz=(1.02, 0.88, 0.92), rot_euler=(0.0, -0.25, 0.0),
    )
    mb.add_sphere(
        "bandana_knot", "bandana", (-0.150, 0.006, 0.768), 0.022,
        segs=6, rings=5, rect=bandana_rects[1],
        scale_xyz=(1.10, 0.85, 0.95),
    )
    mb.add_tube(
        "bandana_tail_top", "bandana",
        [(-0.150, 0.006, 0.774), (-0.178, 0.002, 0.786), (-0.200, -0.002, 0.772)],
        [0.015, 0.018, 0.008],
        segs=6, rect=bandana_rects[2], squash_b=0.45,
    )
    mb.add_tube(
        "bandana_tail_bot", "bandana",
        [(-0.150, 0.006, 0.760), (-0.176, 0.004, 0.736), (-0.194, 0.000, 0.706)],
        [0.014, 0.017, 0.008],
        segs=6, rect=bandana_rects[3], squash_b=0.45,
    )

    # =========================================================================
    # 4. FLARED GLOSSY RUBBER GLOVES & FORKED Y-SHAPED WOODEN BRANCH
    # =========================================================================
    # Viewer's left flared rubber gauntlet cuff + raised fist gripping stick
    mb.add_lathe(
        "glove_left_cuff", "rubber_green", (-0.236, -0.008, 0.784),
        [
            (+0.058, 0.022, 0.022),
            (+0.010, 0.025, 0.024),
            (-0.046, 0.036, 0.034),  # signature flared rubber glove bell!
        ],
        segs=8, rect=wader_rects[wi], rot_euler=(0.0, +0.08, 0.0),
    ); wi += 1
    mb.add_sphere(
        "glove_left_fist", "rubber_green", (-0.208, -0.012, 0.854), 0.034,
        segs=8, rings=6, rect=wader_rects[wi],
        scale_xyz=(1.15, 0.88, 0.92), rot_euler=(0.0, -0.40, 0.0),
    ); wi += 1
    mb.add_tube(
        "glove_left_thumb", "rubber_green",
        [(-0.228, -0.012, 0.832), (-0.206, -0.028, 0.850), (-0.184, -0.026, 0.864)],
        [0.015, 0.013, 0.010],
        segs=5, rect=wader_rects[wi],
    ); wi += 1

    # Forked Y-shaped wooden branch / dowsing stick held warily toward the jelly!
    mb.add_tube(
        "stick_shaft", "wood_stick",
        [
            (-0.234, -0.012, 0.834),
            (-0.185, -0.013, 0.874),
            (-0.130, -0.014, 0.910),
            (-0.080, -0.014, 0.935),
        ],
        [0.0115, 0.011, 0.011, 0.0125],
        segs=6, rect=stick_rects[0],
    )
    mb.add_tube(
        "stick_prong_upper", "wood_stick",
        [(-0.084, -0.014, 0.934), (-0.062, -0.015, 0.960), (-0.042, -0.016, 0.986)],
        [0.010, 0.009, 0.008],
        segs=6, rect=stick_rects[1],
    )
    mb.add_tube(
        "stick_prong_lower", "wood_stick",
        [(-0.084, -0.014, 0.934), (-0.048, -0.014, 0.934), (-0.014, -0.014, 0.946)],
        [0.010, 0.009, 0.008],
        segs=6, rect=stick_rects[2],
    )

    # Viewer's right flared rubber gauntlet cuff + curved palm/fingers cradling the wooden tub!
    mb.add_lathe(
        "glove_right_cuff", "rubber_green", (+0.208, 0.012, 0.562),
        [
            (+0.046, 0.032, 0.030),  # flared gauntlet cuff around forearm
            (+0.002, 0.025, 0.024),
            (-0.048, 0.024, 0.024),
        ],
        segs=8, rect=wader_rects[wi], rot_euler=(0.12, -0.78, 0.0),
    ); wi += 1
    mb.add_tube(
        "glove_right_palm", "rubber_green",
        [(+0.236, 0.002, 0.530), (+0.254, -0.014, 0.490), (+0.236, -0.034, 0.452), (+0.194, -0.056, 0.428)],
        [0.025, 0.027, 0.024, 0.018],
        segs=7, rect=wader_rects[wi], squash_b=0.78,
    ); wi += 1
    mb.add_tube(
        "glove_right_fingers", "rubber_green",
        [(+0.246, -0.018, 0.484), (+0.224, -0.054, 0.464), (+0.188, -0.072, 0.450)],
        [0.017, 0.016, 0.012],
        segs=6, rect=wader_rects[wi], squash_b=0.72,
    ); wi += 1
    assert wi <= len(wader_rects), f"Used {wi} wader rects, only allocated {len(wader_rects)}"

    # =========================================================================
    # 5. WOODEN STAVE GARDEN TUB + 2 COOPER HOOPS + GLOSSY JELLY POOL
    # =========================================================================
    tub_ctr = Vector((+0.126, -0.008, 0.468))
    tub_rot = (0.06, 0.04, 0.0)

    # Tapered vertical-stave oak/cedar wooden tub (crisp rim lip + solid bottom)
    mb.add_lathe(
        "tub_body", "wood_tub", tub_ctr,
        [
            (+0.062, 0.114, 0.098),
            (+0.054, 0.116, 0.100),
            (+0.010, 0.108, 0.093),
            (-0.042, 0.098, 0.085),
            (-0.062, 0.094, 0.082),
        ],
        segs=14, rect=r_tub_body, rot_euler=tub_rot, smooth_caps=True,
    )

    # Two slim cooper hoop bands hugging upper & lower barrel exterior
    mb.add_torus(
        "tub_hoop_top", "wood_hoop", tub_ctr + Vector((0.001, -0.002, +0.032)),
        major_r=0.112, minor_r=0.0075, segs_u=14, segs_v=4,
        rect=r_tub_hoop_t, rot_euler=tub_rot, scale_xyz=(1.0, 0.865, 1.0),
    )
    mb.add_torus(
        "tub_hoop_bot", "wood_hoop", tub_ctr + Vector((-0.001, +0.001, -0.036)),
        major_r=0.099, minor_r=0.0075, segs_u=14, segs_v=4,
        rect=r_tub_hoop_b, rot_euler=tub_rot, scale_xyz=(1.0, 0.865, 1.0),
    )

    # Shimmering glossy cranberry-raspberry jelly puddle filling the top of the tub
    mb.add_lathe(
        "jelly_pool", "jelly_pool", tub_ctr + Vector((0.0, -0.004, +0.056)),
        [
            (+0.016, 0.092, 0.078),
            (+0.004, 0.104, 0.088),
            (-0.012, 0.096, 0.082),
        ],
        segs=12, rect=r_jelly_pool, rot_euler=tub_rot, smooth_caps=True,
    )

    # =========================================================================
    # 6. TOWERING QUESTION-MARK (?) CRANBERRY-RASPBERRY JELLY CREATURE (HERO!)
    # =========================================================================
    # Smooth generous curvature radius (R_arch ~ 0.112 > max r_tube 0.068) so ZERO
    # opposing normals and ZERO self-intersections, while matching jelly_gardener.jpg's
    # luscious sweeping ? silhouette and station.glb's exact bounding box!
    jelly_pts = [
        (+0.126, -0.008, 0.514),  # wide flare rising out of tub pool
        (+0.106, -0.010, 0.564),
        (+0.094, -0.012, 0.620),  # graceful narrow S-waist
        (+0.108, -0.012, 0.678),
        (+0.150, -0.010, 0.732),  # sweeping up-right into ? arch
        (+0.208, -0.008, 0.784),
        (+0.246, -0.006, 0.848),  # outer right crest (+X)
        (+0.240, -0.006, 0.916),
        (+0.190, -0.008, 0.962),  # lush high crown dome
        (+0.122, -0.010, 0.966),
        (+0.072, -0.012, 0.934),  # hovering bulbous head tip peering at gardener!
    ]
    jelly_rads = [
        0.066,
        0.042,
        0.036,
        0.041,
        0.050,
        0.058,
        0.065,
        0.070,
        0.074,
        0.074,
        0.068,
    ]
    mb.add_tube(
        "jelly_arch", "jelly_arch",
        jelly_pts, jelly_rads,
        segs=12, rect=r_jelly_arch, squash_n=1.00, squash_b=0.92,
    )

    # Plump bulbous glass-smooth jelly head lobe seamlessly blending with the hovering ? tip!
    mb.add_sphere(
        "jelly_head", "jelly_head", (+0.078, -0.012, 0.930), 0.076,
        segs=12, rings=8, rect=r_jelly_head,
        scale_xyz=(1.14, 0.92, 0.96), rot_euler=(0.0, 0.22, 0.0),
    )

    # Two glistening internal-style glossy bubble-eyes nestled FLUSH inside the front dome!
    # Matching jelly_gardener.jpg: larger upper-right bubble + smaller lower-left bubble!
    mb.add_sphere(
        "jelly_bubble_big", "jelly_bubble", (+0.092, -0.070, 0.946), 0.021,
        segs=8, rings=6, rect=r_bubble_big, scale_xyz=(1.0, 0.44, 1.0),
    )
    mb.add_sphere(
        "jelly_bubble_sml", "jelly_bubble", (+0.050, -0.068, 0.916), 0.014,
        segs=8, rings=6, rect=r_bubble_sml, scale_xyz=(1.0, 0.44, 1.0),
    )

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
    obj["replaces_shell_id"] = "jelly_gardener_shell"

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (OPAQUE Translucent-Feel Jelly,
# Wood-Stave Tub, Glossy Green Rubber Waders/Gloves, Butter-Yellow Puppet Skin)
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
    orm[:, :, 1] = 0.50
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "jelly_arch":
            # HERO OPAQUE TRANSLUCENT-STYLE JEWEL CRANBERRY-RUBY JELLY ARCH!
            # lu: 0 (base in tub) -> 1 (hovering ? head tip)
            # lv: circumferential angle around tube cross-section (0..1)
            th = lv * 2.0 * math.pi
            wob = _smooth_noise_2d(lu, lv, seed=101, freq_u=6.0, freq_v=4.0)
            micro = _smooth_noise_2d(lu, lv, seed=102, freq_u=14.0, freq_v=10.0)

            # Deep ruby-cranberry translucent core vs luminous hot-cherry edges!
            edge_glow = (0.5 + 0.5 * np.cos(th - 0.55)) ** 1.35
            thin_waist = np.exp(-(((lu - 0.28) / 0.20) ** 2))
            crown_glow = np.exp(-(((lu - 0.80) / 0.24) ** 2))
            sss = np.clip(0.18 + 0.42 * edge_glow + 0.28 * thin_waist + 0.16 * crown_glow + 0.12 * (wob - 0.5), 0.0, 1.0)

            c_deep   = np.array([0.20, 0.008, 0.045], dtype=np.float32)
            c_mid    = np.array([0.58, 0.025, 0.135], dtype=np.float32)
            c_bright = np.array([0.92, 0.14, 0.32], dtype=np.float32)

            t1 = np.clip(sss * 2.0, 0.0, 1.0)
            t2 = np.clip((sss - 0.5) * 2.0, 0.0, 1.0)
            col = c_deep[None, None, :] * (1.0 - t1[:, :, None]) + c_mid[None, None, :] * t1[:, :, None]
            col = col * (1.0 - t2[:, :, None]) + c_bright[None, None, :] * t2[:, :, None]

            # Razor-crisp curved wet studio-window specular streak along outer ? arch!
            streak1 = np.exp(-(((np.sin(th - 0.20)) / 0.10) ** 2)) * np.clip(np.cos(th - 0.20), 0.0, 1.0)
            streak2 = np.exp(-(((np.sin(th + 2.30)) / 0.14) ** 2)) * np.clip(np.cos(th + 2.30), 0.0, 1.0)
            streak = np.clip(0.92 * streak1 + 0.35 * streak2, 0.0, 1.0)

            # Subtle suspended internal micro-bubbles inside the translucent cranberry jelly
            rng_b = np.random.default_rng(6301)
            bub_mask = np.zeros_like(lu, dtype=np.float32)
            for _ in range(18):
                bu = float(rng_b.uniform(0.10, 0.94))
                bv = float(rng_b.uniform(0.08, 0.92))
                br = float(rng_b.uniform(0.011, 0.024))
                d = np.sqrt(((lu - bu) / br) ** 2 + ((lv - bv) / (br * 1.4)) ** 2)
                ring = np.exp(-(((d - 0.72) / 0.24) ** 2))
                dot  = np.exp(-((np.sqrt(((lu - bu + br * 0.25) / (br * 0.32)) ** 2 + ((lv - bv - br * 0.25) / (br * 0.42)) ** 2)) ** 2))
                bub_mask = np.maximum(bub_mask, np.clip(0.45 * ring + 0.85 * dot, 0.0, 1.0))

            col = col * (1.0 - 0.62 * streak[:, :, None]) + np.array([1.0, 0.90, 0.94]) * (0.62 * streak[:, :, None])
            col = col * (1.0 - 0.35 * bub_mask[:, :, None]) + np.array([1.0, 0.72, 0.84]) * (0.35 * bub_mask[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * sss, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.06 - 0.02 * streak, 0.035, 0.09)  # Mirror-wet jelly glass!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * wob + 0.35 * micro, strength=0.95)
            # Restrained jewel subsurface glow — keeps rich dark cranberry depth & bright specular rim!
            emi[y0:y1, x0:x1] = np.clip(
                col * (0.08 + 0.16 * (sss[:, :, None] ** 1.4)) + np.array([1.0, 0.78, 0.86]) * (0.34 * streak[:, :, None] + 0.18 * bub_mask[:, :, None]),
                0.0, 0.72,
            )

        elif rect.role == "jelly_head":
            # Bulbous hovering jelly head — rich jewel-ruby dome with luminous Fresnel rim & crisp white crown glint!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            fresnel = np.clip(1.0 - np.abs(sy), 0.0, 1.0) ** 1.45
            wob = _smooth_noise_2d(lu, lv, seed=115, freq_u=5.0, freq_v=5.0)
            c_core = np.array([0.24, 0.010, 0.055], dtype=np.float32)
            c_mid  = np.array([0.62, 0.030, 0.155], dtype=np.float32)
            c_rim  = np.array([0.96, 0.22, 0.42], dtype=np.float32)

            t1 = np.clip(fresnel * 1.2 + 0.18 * (sz + 0.4), 0.0, 1.0)
            col = c_core[None, None, :] * (1.0 - t1[:, :, None]) + c_mid[None, None, :] * t1[:, :, None]
            col = col * (1.0 - 0.58 * fresnel[:, :, None]) + c_rim[None, None, :] * (0.58 * fresnel[:, :, None])

            # Crisp curved white studio window reflection along upper-front crown matching jelly_gardener.jpg!
            glint = np.exp(-(((sx - 0.05) / 0.58) ** 2 + ((sz - 0.66) / 0.15) ** 2 + ((sy + 0.52) / 0.54) ** 2))
            glint_sharp = np.clip((glint - 0.22) / 0.36, 0.0, 1.0)
            col = col * (1.0 - 0.86 * glint_sharp[:, :, None]) + np.array([1.0, 0.96, 0.98]) * (0.86 * glint_sharp[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.055 - 0.02 * glint_sharp, 0.035, 0.08)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(wob, strength=0.65)
            emi[y0:y1, x0:x1] = np.clip(
                col * (0.09 + 0.22 * fresnel[:, :, None]) + np.array([1.0, 0.86, 0.92]) * (0.44 * glint_sharp[:, :, None]),
                0.0, 0.78,
            )

        elif rect.role == "jelly_pool":
            # Glossy swirling deep cranberry jelly pool inside the wooden tub rim
            wob = _smooth_noise_2d(lu, lv, seed=120, freq_u=6.0, freq_v=6.0)
            rim_shine = np.exp(-(((lv - 0.82) / 0.12) ** 2))
            c_deep = np.array([0.24, 0.012, 0.06], dtype=np.float32)
            c_hi   = np.array([0.78, 0.09, 0.25], dtype=np.float32)
            col = c_deep[None, None, :] * (1.0 - 0.62 * wob[:, :, None]) + c_hi[None, None, :] * (0.62 * wob[:, :, None])
            col = col * (1.0 - 0.58 * rim_shine[:, :, None]) + np.array([1.0, 0.78, 0.88]) * (0.58 * rim_shine[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.05
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(wob, strength=1.1)
            emi[y0:y1, x0:x1] = np.clip(col * 0.14 + np.array([1.0, 0.72, 0.84]) * (0.28 * rim_shine[:, :, None]), 0.0, 0.65)

        elif rect.role == "jelly_bubble":
            # Glistening translucent-feel pink/white internal bubble suspended inside the jelly dome!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            rim = np.clip(1.0 - np.abs(sy), 0.0, 1.0) ** 1.10
            c_center = np.array([0.44, 0.03, 0.14], dtype=np.float32)
            c_ring   = np.array([1.00, 0.74, 0.86], dtype=np.float32)
            col = c_center[None, None, :] * (1.0 - rim[:, :, None]) + c_ring[None, None, :] * rim[:, :, None]

            # Bright jewel catchlight crescent on upper-left of each bubble
            glint = np.exp(-(((sx + 0.34) / 0.24) ** 2 + ((sz - 0.32) / 0.24) ** 2 + ((sy + 0.78) / 0.45) ** 2))
            glint_sharp = np.clip((glint - 0.18) / 0.36, 0.0, 1.0)
            col = col * (1.0 - 0.94 * glint_sharp[:, :, None]) + np.array([1.0, 1.0, 1.0]) * (0.94 * glint_sharp[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.04
            orm[y0:y1, x0:x1, 2] = 0.06
            emi[y0:y1, x0:x1] = np.clip(col * (0.22 + 0.38 * rim[:, :, None]) + 0.58 * glint_sharp[:, :, None], 0.0, 0.88)

        elif rect.role == "wood_tub":
            # Warm oak/cedar vertical stave planks with crisp vertical plank seams & woodgrain!
            n_staves = 16.0
            stave_pos = (lu * n_staves) % 1.0
            stave_id = np.floor(lu * n_staves)
            seam = np.exp(-(((np.minimum(stave_pos, 1.0 - stave_pos)) / 0.055) ** 2))

            grain = _smooth_noise_2d(lu * 3.0, lv * 0.6, seed=210, freq_u=18.0, freq_v=3.0)
            plank_var = 0.5 + 0.5 * np.sin(stave_id * 2.13 + 0.7)
            rim_band = np.clip((lv - 0.78) / 0.14, 0.0, 1.0)

            c_oak_lt = np.array([0.66, 0.46, 0.25], dtype=np.float32)
            c_oak_dk = np.array([0.44, 0.28, 0.14], dtype=np.float32)
            c_seam   = np.array([0.16, 0.09, 0.04], dtype=np.float32)

            mix_w = np.clip(0.35 + 0.35 * grain + 0.22 * plank_var + 0.14 * rim_band, 0.0, 1.0)
            col = c_oak_dk[None, None, :] * (1.0 - mix_w[:, :, None]) + c_oak_lt[None, None, :] * mix_w[:, :, None]
            col = col * (1.0 - 0.78 * seam[:, :, None]) + c_seam[None, None, :] * (0.78 * seam[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.42 * seam, 0.50, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.76 + 0.10 * seam - 0.08 * grain, 0.62, 0.90)  # Matte natural wood!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * grain - 0.75 * seam, strength=4.2)

        elif rect.role == "wood_hoop":
            # Slightly lighter weathered oak/amber cooper barrel hoop bands
            grain = _smooth_noise_2d(lu, lv, seed=220 + idx, freq_u=4.0, freq_v=14.0)
            c_hoop = np.array([0.62, 0.44, 0.24], dtype=np.float32) * (0.86 + 0.24 * grain[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(c_hoop, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.68
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=2.2)

        elif rect.role == "wood_stick":
            # Natural gnarly brown forked garden branch / dowsing twig
            bark = _smooth_noise_2d(lu, lv, seed=240 + idx, freq_u=5.0, freq_v=14.0)
            c_bark_dk = np.array([0.28, 0.16, 0.08], dtype=np.float32)
            c_bark_lt = np.array([0.52, 0.34, 0.18], dtype=np.float32)
            col = c_bark_dk[None, None, :] * (1.0 - bark[:, :, None]) + c_bark_lt[None, None, :] * bark[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * bark, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(bark, strength=3.4)

        elif rect.role == "head_skin":
            # Butter-yellow flat pill head with CRISP deadpan straight horizontal mouth line on -Y front!
            # On head_pill tube: u runs along +X (0=back-left under bandana .. 1=right snout tip)
            # v=0 is +Z (top), v=0.25 is -Y (front face!), v=0.50 is -Z (chin), v=0.75 is +Y (back)
            n_skin = _smooth_noise_2d(lu, lv, seed=301, freq_u=6.0, freq_v=6.0)
            top_hi = 0.5 + 0.5 * np.cos(lv * 2.0 * math.pi)
            c_top = np.array([0.92, 0.80, 0.44], dtype=np.float32)
            c_bot = np.array([0.66, 0.52, 0.24], dtype=np.float32)
            col = c_bot[None, None, :] * (1.0 - top_hi[:, :, None]) + c_top[None, None, :] * top_hi[:, :, None]
            col *= (0.94 + 0.10 * n_skin[:, :, None])

            # Bold unmistakable dark-brown deadpan straight horizontal mouth slit on -Y front!
            mouth_u = np.clip((lu - 0.36) / 0.03, 0.0, 1.0) * np.clip((0.94 - lu) / 0.03, 0.0, 1.0)
            mouth_v = np.exp(-(((lv - 0.25) / 0.044) ** 2))
            mouth = np.clip(mouth_u * mouth_v * 1.4, 0.0, 1.0)
            col = col * (1.0 - 0.96 * mouth[:, :, None]) + np.array([0.05, 0.03, 0.02]) * (0.96 * mouth[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.55 * mouth, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 + 0.20 * mouth, 0.48, 0.82)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_skin - 0.95 * mouth, strength=3.6)

        elif rect.role == "eye_bead":
            # Glossy dark espresso-brown puppet bead eye with tiny specular catchlight!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)
            glint = np.exp(-(((sx + 0.30) / 0.26) ** 2 + ((sz - 0.34) / 0.26) ** 2 + ((sy + 0.78) / 0.48) ** 2))
            glint_s = np.clip((glint - 0.20) / 0.35, 0.0, 1.0)
            col = np.array([0.09, 0.05, 0.03], dtype=np.float32)[None, None, :] * (1.0 - 0.88 * glint_s[:, :, None]) + np.array([0.96, 0.92, 0.86]) * (0.88 * glint_s[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.02

        elif rect.role == "twig_skin":
            # Warm cream/butter-yellow knobbly puppet wood-skin torso, neck & stick arms
            grain = _smooth_noise_2d(lu, lv, seed=320 + idx, freq_u=6.0, freq_v=8.0)
            c_lt = np.array([0.90, 0.77, 0.42], dtype=np.float32)
            c_dk = np.array([0.68, 0.55, 0.26], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - grain[:, :, None]) + c_lt[None, None, :] * grain[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * grain, 0.82, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.58
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=1.8)

        elif rect.role == "bandana":
            # Smoky olive-moss woven cloth bandana matching jelly_gardener.jpg!
            fold = _smooth_noise_2d(lu, lv, seed=400 + idx, freq_u=8.0, freq_v=5.0)
            weave = 0.5 + 0.5 * np.sin(lu * 85.0) * np.cos(lv * 85.0)
            c_dk = np.array([0.10, 0.16, 0.09], dtype=np.float32)
            c_lt = np.array([0.22, 0.30, 0.18], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - fold[:, :, None]) + c_lt[None, None, :] * fold[:, :, None]
            col *= (0.94 + 0.10 * weave[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * fold, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.68  # Matte woven fabric contrast vs glossy rubber waders!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * fold + 0.25 * weave, strength=3.0)

        elif rect.role == "rubber_green":
            # GLOSSY SMOKY OLIVE-MOSS RUBBER GARDENING WADERS, BOOTS & GLOVES!
            # Distinct wet-rubber sheen (low roughness 0.18-0.28) matching jelly_gardener.jpg's muted olive-sage!
            crease = _smooth_noise_2d(lu, lv, seed=500 + idx * 11, freq_u=5.0, freq_v=7.0)
            c_dk = np.array([0.10, 0.14, 0.09], dtype=np.float32)
            c_lt = np.array([0.23, 0.28, 0.19], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - crease[:, :, None]) + c_lt[None, None, :] * crease[:, :, None]

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * crease, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.06 * crease, 0.16, 0.30)  # Glossy rubber sheen!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(crease, strength=2.2)

        elif rect.role == "brass":
            # Gleaming tiny brass suspender buttons/rivets
            alb[y0:y1, x0:x1] = np.array([0.82, 0.66, 0.30], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.90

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
# Single OPAQUE PBR Material (M_JellyGardener)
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
    bsdf.inputs["Emission Strength"].default_value = 0.38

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

    world = bpy.data.worlds.new("JellyGardener_Studio")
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="jelly_gardener_proof_"))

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

    # Matched Portrait 3/4 (gentle right-front angle matching jelly_gardener.jpg!)
    im_3q = render_view("portrait_3q", (-0.28, -1.78, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.82, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Back/Side 3/4 (shows suspenders back, bandana tails, wooden tub & curved ? jelly!)
    im_back_3q = render_view("side_back", (1.28, 1.32, 0.58), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original station.glb (6,657t) | RIGHT = New Low-Poly jelly_gardener
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in ("jelly_gardener", "jelly_gardener_shell"):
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

    CART_DECK_Z = 0.52
    HERO_SCALE = 0.836  # Exact station.glb max shelf scale!
    X_SEP = 0.42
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
        ("Gallery Reference (jelly_gardener.jpg)", ref_im, to_rec709_luma(ref_im)),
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
    draw.text((16, 10), f"Quiver Glop (jelly_gardener, Gallery #63, Gloop Lab Island) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (110, 26, 62), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Quiver Glop (jelly_gardener) mesh...")
    obj, atlas, shells_info = build_jelly_gardener_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 jelly_gardener.glb...")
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
        "display_name": "Quiver Glop",
        "gallery_source": 63,
        "shelf_zone": "Gloop Lab Island / scenery/station.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "jelly_gardener_shell",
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
            "original_jelly_gardener_triangles": ORIG_BASE_TRIS,
            "original_jelly_gardener_shell_triangles": ORIG_SHELL_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_COMBINED_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [0.5989, 0.2427, 1.0],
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
