#!/usr/bin/env python3
"""
Neon Batch 5 Production Modeler — Lather (lather, Gallery 727, Bubbleworks/Bubbleform)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for Lather:
  - Target budget: ~3,400-3,900 tris (vs 20,424 combined raw tris = -81%+)
  - 1 OPAQUE PBR material (M_Lather_B5), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "lather", extras: {model: "lather", study: "neon-batch-5", expected_assemblies: 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender
  - Matches lather.jpg iconic features & /tmp/lather_original.blend footprint (~0.75 x 0.42 x 1.00):
      1. Five iridescent rainbow soap bubbles (head, upper chest, big belly, left & right hips)
         plus iridescent bubble-bead arms/clover-hands & bubble-bead legs
      2. Sweeping chunky white frothy soap-foam pompadour crest curving to viewer's right (+X)
      3. Royal-blue braided-cord X-harness + warm natural wooden chest ring + waist belt
      4. Five cream woven terry-lace washcloths clipped with wooden clothespins
      5. Dangling wooden bubble-wand ring on viewer's left hip (-X)
      6. Expressive glossy deep-violet sphere eyes, cute bead-bubble curved smile + nose bead,
         and fluffy white lacy soap-foam wrist cuffs
  - Passes all 12 neon_preflight.py zero-defect gates
  - Renders mandatory Astra proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched Portrait 3/4 | Front (-Y) | Turned Side/Back Profile | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-5/lather"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lather.jpg"
ORIG_BLEND = Path("/tmp/lather_original.blend")
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "lather"
ASSET_NAME = "lather_b5"
STUDY_ID = "neon-batch-5"
MAT_NAME = "M_Lather_B5"
EXPECTED_ASSEMBLIES = 1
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
        # Clamp strictly into [0,1] then inset by 0.0025 inside the rect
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
        assert ru1 > ru0 + 0.005 and rv1 > rv0 + 0.005, f"Grid cell too small for {prefix}_{i}"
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
        # Verify signed volume is strictly positive (outward normals)
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            # Flip winding cleanly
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
                   front_offset_rad: float = 0.0):
        """
        UV sphere with seam on +Y (back) so u=0.5 faces -Y (front),
        and sawtooth pole UVs so every triangle has strictly positive UV area & 0 overlap.
        """
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        # 0 = north pole (+Z), 1 = south pole (-Z)
        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            return c + (R @ q)

        verts.append(xform(Vector((0.0, 0.0, 1.0))))
        verts.append(xform(Vector((0.0, 0.0, -1.0))))

        # Intermediate rings r = 1..rings-1
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings  # 0 at north pole, pi at south pole
            sp = math.sin(phi)
            cp = math.cos(phi)
            row = []
            for s in range(segs):
                # s=0 -> u=0 -> back (+Y); s=segs/2 -> u=0.5 -> front (-Y)
                # Going around +Z CCW from +Y: theta = pi/2 + 2*pi*s/segs
                # At s=0: (0, +1) [+Y]; s=segs/4: (-1, 0) [-X]; s=segs/2: (0, -1) [-Y]; s=3*segs/4: (+1, 0) [+X]
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs) + front_offset_rad
                px = sp * math.cos(theta)
                py = sp * math.sin(theta)
                pz = cp
                row.append(len(verts))
                verts.append(xform(Vector((px, py, pz))))
            ring_ids.append(row)

        tris = []
        uvs = []

        # North pole cap (r = 0 -> ring_ids[0])
        v_top = 1.0
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            s_next = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = (s + 0.5) / segs
            # Outward winding: (north, ring[s], ring[s_next]) -> check cross product:
            # At +Y (s=0), ring[s] is +Y, ring[s_next] moves toward -X.
            # (ring[s] - north) = (0, +sp, cp-1); (ring[s_next] - north) = (-eps, +sp, cp-1)
            # cross ~ (+sp*(cp-1) - sp*(cp-1), ..., +eps*sp) -> +Z outward!
            tris.append((0, ring_ids[0][s], ring_ids[0][s_next]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        # Middle bands
        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            row_a = ring_ids[r]
            row_b = ring_ids[r + 1]
            for s in range(segs):
                s_next = (s + 1) % segs
                u0 = s / segs
                u1 = (s + 1) / segs
                a0, a1 = row_a[s], row_a[s_next]
                b0, b1 = row_b[s], row_b[s_next]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        # South pole cap
        v_last = 1.0 / rings
        v_bot = 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            s_next = (s + 1) % segs
            u0 = s / segs
            u1 = (s + 1) / segs
            um = (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[s_next]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), wave_amp: float = 0.0, wave_freq: int = 0,
                  scale_xyz=(1.0, 1.0, 1.0)):
        """Closed smooth torus (optionally ruffled with wave_amp for lacy foam wrist cuffs)."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        grid = []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            w_mod = 1.0 + wave_amp * math.sin(wave_freq * th) if wave_freq > 0 else 1.0
            mr = minor_r * w_mod
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + mr * cp
                # Optional ruffled edge modulation in Z for wrist cuffs
                z_w = mr * sp * (1.0 + 0.18 * wave_amp * math.cos(wave_freq * th + ph)) if wave_freq > 0 else mr * sp
                p = Vector((rr * ct * sx, rr * st * sy, z_w * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)

        tris = []
        uvs = []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a = grid[i][j]
                b = grid[inext][j]
                cc = grid[inext][jnext]
                d = grid[i][jnext]
                tris.append((a, b, cc))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, closed_loop: bool = False):
        """
        Smooth parallel-transport tube along 3D curve `points`.
        If closed_loop=False, adds smooth rounded dome end-caps (zero 90-degree normal kinks!).
        If closed_loop=True, seamlessly connects last ring back to first ring (like a waist cord).
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        if isinstance(radii, (int, float)):
            rads = [float(radii)] * n_pts
        else:
            rads = [float(r) for r in radii]
            assert len(rads) == n_pts

        # Tangents
        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            else:
                if i == 0:
                    t = pts[1] - pts[0]
                elif i == n_pts - 1:
                    t = pts[-1] - pts[-2]
                else:
                    t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        # Parallel transport frame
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
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (rot @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        # If closed_loop, distribute holonomy twist evenly so last frame matches first frame!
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
            fixed_frames = []
            for i, (ti, ni, bi) in enumerate(frames):
                corr = -twist * (i / n_pts)
                cc, ss = math.cos(corr), math.sin(corr)
                n_new = (ni * cc + bi * ss).normalized()
                b_new = ti.cross(n_new).normalized()
                fixed_frames.append((ti, n_new, b_new))
            frames = fixed_frames

        verts = []
        rings_idx = []

        if not closed_loop:
            # Build dome-capped rings: [apex_start, mid_start, ring0, ..., ring_{n-1}, mid_end, apex_end]
            t_s, n_s, b_s = frames[0]
            r_s = rads[0]
            apex_start = len(verts)
            verts.append(pts[0] - t_s * (r_s * 0.95))

            # Intermediate dome ring at start
            mid_s_row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[0] - t_s * (r_s * 0.55) + (n_s * math.cos(th) + b_s * math.sin(th)) * (r_s * 0.72)
                mid_s_row.append(len(verts))
                verts.append(p)
            rings_idx.append(mid_s_row)

            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    p = pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri
                    row.append(len(verts))
                    verts.append(p)
                rings_idx.append(row)

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            mid_e_row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + t_e * (r_e * 0.55) + (n_e * math.cos(th) + b_e * math.sin(th)) * (r_e * 0.72)
                mid_e_row.append(len(verts))
                verts.append(p)
            rings_idx.append(mid_e_row)

            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 0.95))

            total_rings = len(rings_idx)  # n_pts + 2
            total_steps = total_rings + 1  # including apex caps
            tris = []
            uvs = []

            # Start cap triangles
            u_r0 = 1.0 / total_steps
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                vm = (j + 0.5) / segs
                tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
                uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

            # Body quads
            for r in range(total_rings - 1):
                ua = (r + 1) / total_steps
                ub = (r + 2) / total_steps
                ra, rb = rings_idx[r], rings_idx[r + 1]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    a0, a1 = ra[j], ra[jn]
                    b0, b1 = rb[j], rb[jn]
                    tris.append((a0, a1, b1))
                    uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((a0, b1, b0))
                    uvs.append(((ua, v0), (ub, v1), (ub, v0)))

            # End cap triangles
            u_last = total_rings / total_steps
            last_row = rings_idx[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                vm = (j + 0.5) / segs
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
                    p = pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri
                    row.append(len(verts))
                    verts.append(p)
                rings_idx.append(row)

            tris = []
            uvs = []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                ua = i / n_pts
                ub = (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    a0, a1 = ra[j], ra[jn]
                    b0, b1 = rb[j], rb[jn]
                    tris.append((a0, a1, b1))
                    uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((a0, b1, b0))
                    uvs.append(((ua, v0), (ub, v1), (ub, v0)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_washcloth(self, name: str, role: str, top_center: Vector, outward_dir: Vector,
                      top_w: float, bot_w: float, length: float, thickness: float,
                      drape_out: float, ripple_amp: float, rect: AtlasRect,
                      nx: int = 4, nz: int = 4):
        """
        Sculpted closed thick cream woven washcloth hanging from the waist cord:
        - Smoothly flared from top clothespin pinch to ruffled draped hem
        - Flat-shaded edge rim and smooth-shaded front/back surfaces (zero opposing normals!)
        - Clean non-overlapping UVs (front half, back half, 4 slim edge bands)
        """
        out = outward_dir.normalized()
        up = Vector((0.0, 0.0, 1.0))
        right = up.cross(out).normalized()
        out = right.cross(up).normalized()

        front_grid = []
        back_grid = []
        verts = []

        for iz in range(nz + 1):
            tz = iz / nz  # 0 at top, 1 at bottom hem
            w = top_w + (bot_w - top_w) * (tz ** 0.85)
            z_off = -length * tz
            # Gentle belly drape curve + outward flare at bottom
            arch = drape_out * (tz ** 1.25)
            row_f = []
            row_b = []
            for ix in range(nx + 1):
                tx = ix / nx  # 0..1 left to right
                s = (tx - 0.5) * 2.0  # -1..1
                # Ruffle wave grows toward bottom hem
                ruffle = ripple_amp * (tz ** 1.3) * math.cos(tx * math.pi * 2.5)
                # Slight curve wrapping around belly
                wrap = -0.008 * (s * s) * (1.0 - 0.4 * tz)
                mid = top_center + right * (s * w * 0.5) + up * z_off + out * (arch + ruffle + wrap)
                half_t = 0.5 * thickness * (0.85 + 0.25 * tz)
                row_f.append(len(verts))
                verts.append(mid + out * half_t)
                row_b.append(len(verts))
                verts.append(mid - out * half_t)
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris = []
        uvs = []
        smooth = []

        # Front face -> u in [0.02, 0.46], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a = front_grid[iz][ix]
                b = front_grid[iz][ix + 1]
                c = front_grid[iz + 1][ix + 1]
                d = front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        # Back face -> u in [0.52, 0.96], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a = back_grid[iz][ix]
                b = back_grid[iz][ix + 1]
                c = back_grid[iz + 1][ix + 1]
                d = back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        # 4 flat-shaded edge strips in dedicated non-overlapping border margins:
        # Top edge -> u in [0.02, 0.46], v in [0.96, 0.99]
        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_grid[0][ix], front_grid[0][ix + 1]
            b0, b1 = back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        # Bottom edge -> u in [0.02, 0.46], v in [0.01, 0.04]
        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_grid[nz][ix], front_grid[nz][ix + 1]
            b0, b1 = back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        # Left edge -> u in [0.475, 0.505], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_grid[iz][0], front_grid[iz + 1][0]
            b0, b1 = back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        # Right edge -> u in [0.97, 0.995], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_grid[iz][nx], front_grid[iz + 1][nx]
            b0, b1 = back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_clothespin(self, name: str, role: str, center: Vector, outward_dir: Vector,
                       width: float, depth: float, height: float, rect: AtlasRect):
        """
        Crisp flat-shaded wooden clothespin peg (tapered rectangular prism)
        with clean 6-face non-overlapping box UV net.
        """
        out = outward_dir.normalized()
        up = Vector((0.0, 0.0, 1.0))
        right = up.cross(out).normalized()
        out = right.cross(up).normalized()

        hw, hd, hh = width * 0.5, depth * 0.5, height * 0.5
        # Slight taper toward top & slightly thicker pinch at bottom
        corners_local = [
            (-hw * 0.92, -hd * 0.90, +hh),  # 0 top-back-left
            (+hw * 0.92, -hd * 0.90, +hh),  # 1 top-back-right
            (+hw * 0.92, +hd * 0.90, +hh),  # 2 top-front-right
            (-hw * 0.92, +hd * 0.90, +hh),  # 3 top-front-left
            (-hw * 1.05, -hd * 1.05, -hh),  # 4 bot-back-left
            (+hw * 1.05, -hd * 1.05, -hh),  # 5 bot-back-right
            (+hw * 1.05, +hd * 1.05, -hh),  # 6 bot-front-right
            (-hw * 1.05, +hd * 1.05, -hh),  # 7 bot-front-left
        ]
        verts = [center + right * x + out * y + up * z for (x, y, z) in corners_local]

        # 6 faces mapped to a clean 3x2 grid inside [0.02, 0.98] x [0.02, 0.98]
        quads = [
            (3, 7, 6, 2),  # front (+out)
            (1, 5, 4, 0),  # back (-out)
            (2, 6, 5, 1),  # right (+right)
            (0, 4, 7, 3),  # left (-right)
            (0, 3, 2, 1),  # top (+up)
            (7, 4, 5, 6),  # bot (-up)
        ]
        tris = []
        uvs = []
        for fi, (a, b, c, d) in enumerate(quads):
            col = fi % 3
            row = fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, c))
            uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, c, d))
            uvs.append(((u0, v1), (u1, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Lather Geometry + Deterministic Atlas Rects
# ---------------------------------------------------------------------------
def build_lather_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === ZONE A: HERO SOAP BUBBLES + LIMB/HAND/LEG/SMILE BUBBLES (v in [0.51, 0.99]) ===
    r_head = reg(AtlasRect("head_bubble", "hero_bubble", 0.010, 0.755, 0.330, 0.990, {"tint": "head"}))
    r_chest = reg(AtlasRect("chest_bubble", "hero_bubble", 0.340, 0.755, 0.660, 0.990, {"tint": "chest"}))
    r_belly = reg(AtlasRect("belly_bubble", "hero_bubble", 0.670, 0.755, 0.990, 0.990, {"tint": "belly"}))
    r_hip_l = reg(AtlasRect("hip_left_bubble", "hero_bubble", 0.010, 0.515, 0.245, 0.740, {"tint": "hip_l"}))
    r_hip_r = reg(AtlasRect("hip_right_bubble", "hero_bubble", 0.255, 0.515, 0.490, 0.740, {"tint": "hip_r"}))

    # 26 smaller bubbles (6 arm beads + 6 hand bubbles + 6 leg beads + 8 smile/nose beads)
    small_rects = build_grid_rects("small_bubble", "small_bubble", 26, cols=6, rows=5,
                                   u0=0.505, v0=0.510, u1=0.995, v1=0.745, pad=0.003)
    for r in small_rects:
        atlas.append(r)
    sb_idx = 0

    def next_small_rect():
        nonlocal sb_idx
        r = small_rects[sb_idx]
        sb_idx += 1
        return r

    # 1. FIVE ICONIC COLORED HERO SOAP BUBBLES
    # Proportions closely matched to lather.jpg AND /tmp/lather_original.blend (~0.75 x 0.42 x 1.00)
    head_ctr = Vector((0.035, -0.005, 0.715))
    head_r = 0.146
    mb.add_sphere("head_bubble", "hero_bubble", head_ctr, head_r, segs=14, rings=9, rect=r_head,
                  scale_xyz=(1.02, 0.96, 0.98))

    chest_ctr = Vector((-0.004, 0.000, 0.512))
    chest_r = 0.142
    mb.add_sphere("chest_bubble", "hero_bubble", chest_ctr, chest_r, segs=12, rings=8, rect=r_chest,
                  scale_xyz=(1.04, 0.97, 0.96))

    belly_ctr = Vector((-0.012, 0.004, 0.340))
    belly_r = 0.168
    mb.add_sphere("belly_bubble", "hero_bubble", belly_ctr, belly_r, segs=14, rings=9, rect=r_belly,
                  scale_xyz=(1.03, 0.98, 0.97))

    hip_l_ctr = Vector((-0.172, 0.014, 0.352))
    hip_l_r = 0.125
    mb.add_sphere("hip_left_bubble", "hero_bubble", hip_l_ctr, hip_l_r, segs=10, rings=7, rect=r_hip_l,
                  scale_xyz=(1.02, 0.96, 1.00))

    hip_r_ctr = Vector((0.156, 0.016, 0.334))
    hip_r_r = 0.115
    mb.add_sphere("hip_right_bubble", "hero_bubble", hip_r_ctr, hip_r_r, segs=10, rings=7, rect=r_hip_r,
                  scale_xyz=(1.02, 0.96, 1.00))

    # 2. ARMS & 3-BUBBLE CLOVER HANDS (facing -Y: viewer's left = -X, viewer's right = +X)
    # Left arm (-X, raised cheerfully up-left — generous bead overlap for guaranteed solid contact!)
    left_arm_beads = [
        ((-0.132, -0.010, 0.556), 0.038),
        ((-0.178, -0.014, 0.585), 0.036),
        ((-0.224, -0.018, 0.615), 0.035),
    ]
    for i, (pos, rad) in enumerate(left_arm_beads):
        mb.add_sphere(f"arm_l_{i}", "small_bubble", pos, rad, segs=6, rings=3, rect=next_small_rect())

    # Left clover hand (3 plump overlapping bubbles nestled right into the left wrist cuff!)
    left_hand_bubbles = [
        ((-0.294, -0.020, 0.666), 0.038),
        ((-0.334, -0.018, 0.676), 0.034),
        ((-0.302, -0.018, 0.714), 0.035),
    ]
    for i, (pos, rad) in enumerate(left_hand_bubbles):
        mb.add_sphere(f"hand_l_{i}", "small_bubble", pos, rad, segs=6, rings=4, rect=next_small_rect())

    # Right arm (+X, extending playfully out-right — generous overlap!)
    right_arm_beads = [
        ((0.124, -0.010, 0.514), 0.037),
        ((0.170, -0.014, 0.528), 0.035),
        ((0.214, -0.016, 0.546), 0.034),
    ]
    for i, (pos, rad) in enumerate(right_arm_beads):
        mb.add_sphere(f"arm_r_{i}", "small_bubble", pos, rad, segs=6, rings=3, rect=next_small_rect())

    # Right clover hand (3 plump overlapping bubbles nestled into right wrist cuff!)
    right_hand_bubbles = [
        ((0.286, -0.018, 0.580), 0.039),
        ((0.328, -0.016, 0.606), 0.035),
        ((0.286, -0.016, 0.620), 0.030),
    ]
    for i, (pos, rad) in enumerate(right_hand_bubbles):
        mb.add_sphere(f"hand_r_{i}", "small_bubble", pos, rad, segs=6, rings=4, rect=next_small_rect())

    # 3. LEGS (Left leg grounded at bottom Z, Right leg cheerfully kicked outward-up)
    left_leg_beads = [
        ((-0.104, -0.008, 0.184), 0.043),
        ((-0.114, -0.008, 0.126), 0.036),
        ((-0.116, -0.008, 0.058), 0.058),  # Hero foot bubble at bottom!
    ]
    for i, (pos, rad) in enumerate(left_leg_beads):
        segs, rings = (10, 5) if i == 2 else (6, 3)
        mb.add_sphere(f"leg_l_{i}", "small_bubble", pos, rad, segs=segs, rings=rings, rect=next_small_rect())

    right_leg_beads = [
        ((0.088, -0.006, 0.204), 0.041),
        ((0.122, -0.006, 0.168), 0.036),
        ((0.160, -0.006, 0.122), 0.050),  # Cheerful lifted foot bubble
    ]
    for i, (pos, rad) in enumerate(right_leg_beads):
        segs, rings = (8, 4) if i == 2 else (6, 3)
        mb.add_sphere(f"leg_r_{i}", "small_bubble", pos, rad, segs=segs, rings=rings, rect=next_small_rect())

    # 4. EXPRESSIVE FACE — 2 GLOSSY DEEP-VIOLET EYES + 7 SMILE BEADS + 1 TINY NOSE BEAD
    r_eye_l = reg(AtlasRect("eye_left", "eye", 0.850, 0.125, 0.990, 0.225, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_right", "eye", 0.850, 0.015, 0.990, 0.115, {"side": "R"}))

    eye_l_dir = Vector((-0.26, -0.95, -0.04)).normalized()
    eye_r_dir = Vector((0.50, -0.82, 0.24)).normalized()
    eye_l_pos = head_ctr + Vector((eye_l_dir.x * 1.02, eye_l_dir.y * 0.96, eye_l_dir.z * 0.98)) * (head_r * 0.94)
    eye_r_pos = head_ctr + Vector((eye_r_dir.x * 1.02, eye_r_dir.y * 0.96, eye_r_dir.z * 0.98)) * (head_r * 0.94)

    mb.add_sphere("eye_left", "eye", eye_l_pos, 0.034, segs=8, rings=5, rect=r_eye_l)
    mb.add_sphere("eye_right", "eye", eye_r_pos, 0.032, segs=8, rings=5, rect=r_eye_r)

    # 7 cute curved iridescent pearly-pink smile beads + 1 tiny nose bead nestled onto head surface
    smile_angles = [
        (-0.08, -0.22, 0.0105),
        (0.02, -0.26, 0.0110),
        (0.12, -0.27, 0.0115),
        (0.22, -0.25, 0.0115),
        (0.32, -0.20, 0.0110),
        (0.41, -0.13, 0.0105),
        (0.49, -0.04, 0.0100),
        (0.16, 0.04, 0.0085),
    ]
    for i, (ax, az, br) in enumerate(smile_angles):
        d = Vector((math.sin(ax) * math.cos(az), -math.cos(ax) * math.cos(az), math.sin(az))).normalized()
        p = head_ctr + Vector((d.x * 1.02, d.y * 0.96, d.z * 0.98)) * (head_r * 0.975)
        r_bead = next_small_rect()
        r_bead.meta["face_bead"] = True
        mb.add_sphere(f"face_bead_{i}", "small_bubble", p, br, segs=5, rings=3, rect=r_bead)

    assert sb_idx == 26, f"Expected 26 small bubbles, used {sb_idx}"

    # === ZONE B: SWEEPING WHITE FROTHY FOAM CREST (u in [0.01, 0.49], v in [0.25, 0.49]) ===
    r_foam_core = reg(AtlasRect("foam_core", "foam", 0.010, 0.255, 0.245, 0.490))
    foam_puff_rects = build_grid_rects("foam_puff", "foam", 15, cols=4, rows=4,
                                       u0=0.255, v0=0.255, u1=0.490, v1=0.490, pad=0.003)
    for r in foam_puff_rects:
        atlas.append(r)

    # Graceful sweeping pompadour core hugging upper-left of head, peaking high, curling into jaunty hooked tip (+X)!
    crest_pts = [
        (-0.120, -0.028, 0.690),
        (-0.128, -0.012, 0.748),
        (-0.104,  0.004, 0.814),
        (-0.056,  0.008, 0.872),
        ( 0.010,  0.004, 0.918),
        ( 0.082, -0.002, 0.948),
        ( 0.152, -0.004, 0.954),
        ( 0.208, -0.004, 0.934),
        ( 0.244, -0.004, 0.896),
        ( 0.238, -0.004, 0.866),
    ]
    crest_rads = [0.036, 0.056, 0.072, 0.078, 0.080, 0.070, 0.048, 0.028, 0.016, 0.010]
    mb.add_tube("foam_core", "foam", crest_pts, crest_rads, segs=6, rect=r_foam_core, closed_loop=False)

    # 15 chunky varied frothy soap-suds puffs creating a lively bubbly silhouette!
    foam_puffs = [
        # Scalloped front hairline bubbles framing brow & left temple
        ((-0.114, -0.064, 0.724), 0.045, (1.0, 0.92, 1.0)),
        ((-0.092, -0.086, 0.782), 0.054, (1.05, 0.95, 0.96)),
        ((-0.038, -0.088, 0.832), 0.054, (1.08, 0.92, 0.96)),
        (( 0.034, -0.074, 0.864), 0.052, (1.06, 0.92, 0.95)),
        (( 0.098, -0.048, 0.884), 0.044, (1.04, 0.95, 0.94)),
        # Varied frothy pompadour crown ridge bubbles (distinct scalloped suds silhouette!)
        ((-0.098,  0.008, 0.862), 0.060, (1.0, 1.04, 1.0)),
        ((-0.028,  0.012, 0.926), 0.066, (1.06, 1.02, 0.98)),
        (( 0.054,  0.008, 0.962), 0.062, (1.08, 1.00, 0.96)),
        (( 0.128,  0.002, 0.966), 0.048, (1.06, 0.96, 0.94)),
        (( 0.188, -0.002, 0.948), 0.034, (1.04, 0.94, 0.94)),
        (( 0.228, -0.004, 0.916), 0.022, (1.0, 0.94, 0.94)),
        # Back-of-head lush foam volume
        ((-0.098,  0.064, 0.768), 0.056, (1.0, 1.05, 1.0)),
        ((-0.036,  0.084, 0.836), 0.062, (1.06, 1.02, 0.98)),
        (( 0.042,  0.072, 0.888), 0.056, (1.05, 1.0, 0.96)),
        ((-0.136,  0.010, 0.744), 0.048, (0.96, 1.04, 1.04)),
    ]
    for i, (pos, rad, scl) in enumerate(foam_puffs):
        mb.add_sphere(f"foam_puff_{i}", "foam", pos, rad, segs=6, rings=4,
                      rect=foam_puff_rects[i], scale_xyz=scl)

    # === ZONE C: 5 CREAM WOVEN WASHCLOTHS & 2 FLUFFY WHITE LACY WRIST CUFFS ===
    cloth_rects = build_grid_rects("washcloth", "cloth", 5, cols=5, rows=1,
                                   u0=0.505, v0=0.365, u1=0.995, v1=0.495, pad=0.004)
    for r in cloth_rects:
        atlas.append(r)

    cuff_rects = build_grid_rects("wrist_cuff", "cuff", 2, cols=2, rows=1,
                                  u0=0.505, v0=0.250, u1=0.995, v1=0.355, pad=0.005)
    for r in cuff_rects:
        atlas.append(r)

    # 2 Fluffy White Lacy Foam Wrist Cuffs (bridging wrist bead & clover hand cleanly!)
    l_wrist_pos = Vector((-0.258, -0.019, 0.640))
    l_wrist_dir = Vector((-0.070, -0.002, 0.051)).normalized()
    l_quat = Vector((0, 0, 1)).rotation_difference(l_wrist_dir)
    mb.add_torus("wrist_cuff_l", "cuff", l_wrist_pos, major_r=0.032, minor_r=0.024,
                 segs_u=10, segs_v=4, rect=cuff_rects[0], rot_euler=l_quat.to_euler(),
                 wave_amp=0.14, wave_freq=5, scale_xyz=(1.0, 1.0, 1.45))

    r_wrist_pos = Vector((0.250, -0.017, 0.562))
    r_wrist_dir = Vector((0.072, -0.002, 0.034)).normalized()
    r_quat = Vector((0, 0, 1)).rotation_difference(r_wrist_dir)
    mb.add_torus("wrist_cuff_r", "cuff", r_wrist_pos, major_r=0.031, minor_r=0.023,
                 segs_u=10, segs_v=4, rect=cuff_rects[1], rot_euler=r_quat.to_euler(),
                 wave_amp=0.14, wave_freq=5, scale_xyz=(1.0, 1.0, 1.45))

    # === ZONE D: ROYAL-BLUE BRAIDED CORD X-HARNESS (u in [0.01, 0.49], v in [0.01, 0.23]) ===
    cord_rects = build_grid_rects("cord", "cord", 11, cols=3, rows=4,
                                  u0=0.010, v0=0.010, u1=0.490, v1=0.235, pad=0.004)
    for r in cord_rects:
        atlas.append(r)

    def surface_hug(pt: Vector, offset: float = 0.005) -> Vector:
        bubbles = [
            (head_ctr, Vector((head_r * 1.02, head_r * 0.96, head_r * 0.98))),
            (chest_ctr, Vector((chest_r * 1.04, chest_r * 0.97, chest_r * 0.96))),
            (belly_ctr, Vector((belly_r * 1.03, belly_r * 0.98, belly_r * 0.97))),
            (hip_l_ctr, Vector((hip_l_r * 1.02, hip_l_r * 0.96, hip_l_r * 1.00))),
            (hip_r_ctr, Vector((hip_r_r * 1.02, hip_r_r * 0.96, hip_r_r * 1.00))),
        ]
        p = pt.copy()
        for _ in range(3):
            for bc, br in bubbles:
                d = p - bc
                nx, ny, nz = d.x / br.x, d.y / br.y, d.z / br.z
                norm = math.sqrt(nx * nx + ny * ny + nz * nz)
                if norm < 1.0 + offset / br.x and norm > 1e-6:
                    target = 1.0 + offset / (sum(br) / 3.0)
                    p = bc + Vector((nx / norm * br.x * target,
                                     ny / norm * br.y * target,
                                     nz / norm * br.z * target))
        return p

    cord_r = 0.0088
    ring_ctr = Vector((-0.002, -0.144, 0.515))
    ring_major = 0.036
    ring_minor = 0.0095

    # 1. Waist belt closed loop wrapping all the way around belly + both hips!
    waist_pts = []
    n_waist = 20
    for i in range(n_waist):
        ang = -math.pi * 0.5 + 2.0 * math.pi * (i / n_waist)
        z_w = 0.345 - 0.028 * max(0.0, -math.sin(ang)) + 0.015 * abs(math.cos(ang))
        rx, ry = math.cos(ang), math.sin(ang)
        r_max = 0.165
        for bc, br in [
            (belly_ctr, Vector((belly_r * 1.03, belly_r * 0.98, belly_r * 0.97))),
            (hip_l_ctr, Vector((hip_l_r * 1.02, hip_l_r * 0.96, hip_l_r * 1.00))),
            (hip_r_ctr, Vector((hip_r_r * 1.02, hip_r_r * 0.96, hip_r_r * 1.00))),
        ]:
            dz = (z_w - bc.z) / br.z
            if abs(dz) < 0.99:
                A = (rx / br.x) ** 2 + (ry / br.y) ** 2
                B = -2.0 * (rx * bc.x / (br.x ** 2) + ry * bc.y / (br.y ** 2))
                C = (bc.x / br.x) ** 2 + (bc.y / br.y) ** 2 + dz * dz - 1.0
                disc = B * B - 4.0 * A * C
                if disc >= 0:
                    t_hit = (-B + math.sqrt(disc)) / (2.0 * A)
                    if t_hit > r_max:
                        r_max = t_hit
        r_use = r_max + cord_r * 0.30
        waist_pts.append(Vector((r_use * rx, r_use * ry, z_w)))

    mb.add_tube("cord_waist", "cord", waist_pts, cord_r, segs=5, rect=cord_rects[0], closed_loop=True)

    def make_strap(name, raw_pts, rect, rad=cord_r):
        pts = [surface_hug(Vector(p), offset=rad * 0.25) for p in raw_pts]
        mb.add_tube(name, "cord", pts, rad, segs=5, rect=rect, closed_loop=False)

    make_strap("cord_shoulder_l", [
        (-0.022, -0.145, 0.545),
        (-0.062, -0.128, 0.594),
        (-0.100, -0.055, 0.624),
        (-0.098,  0.058, 0.605),
        (-0.052,  0.128, 0.546),
        ( 0.000,  0.146, 0.495),
    ], cord_rects[1])

    make_strap("cord_shoulder_r", [
        ( 0.020, -0.145, 0.542),
        ( 0.068, -0.122, 0.584),
        ( 0.108, -0.045, 0.604),
        ( 0.102,  0.064, 0.584),
        ( 0.054,  0.128, 0.538),
        ( 0.000,  0.146, 0.495),
    ], cord_rects[2])

    make_strap("cord_front_lo_l", [
        (-0.028, -0.148, 0.494),
        (-0.088, -0.156, 0.456),
        (-0.148, -0.144, 0.412),
        (-0.192, -0.114, 0.365),
    ], cord_rects[3])

    make_strap("cord_front_lo_r", [
        ( 0.024, -0.148, 0.494),
        ( 0.068, -0.162, 0.448),
        ( 0.106, -0.155, 0.396),
        ( 0.132, -0.136, 0.348),
    ], cord_rects[4])

    make_strap("cord_hip_l", [
        (-0.186, -0.114, 0.365),
        (-0.194, -0.088, 0.436),
        (-0.178, -0.020, 0.472),
        (-0.160,  0.065, 0.456),
        (-0.188,  0.118, 0.362),
    ], cord_rects[5])

    make_strap("cord_hip_r", [
        ( 0.136, -0.132, 0.348),
        ( 0.156, -0.088, 0.412),
        ( 0.162, -0.005, 0.448),
        ( 0.154,  0.075, 0.428),
        ( 0.160,  0.118, 0.354),
    ], cord_rects[6])

    make_strap("cord_back_lo_l", [
        ( 0.000,  0.146, 0.495),
        (-0.072,  0.160, 0.446),
        (-0.138,  0.148, 0.398),
        (-0.185,  0.120, 0.362),
    ], cord_rects[7])

    make_strap("cord_back_lo_r", [
        ( 0.000,  0.146, 0.495),
        ( 0.066,  0.162, 0.446),
        ( 0.124,  0.148, 0.396),
        ( 0.160,  0.120, 0.354),
    ], cord_rects[8])

    wand_top = Vector((-0.214, -0.112, 0.350))
    wand_bot = Vector((-0.282, -0.140, 0.258))
    wand_dir = (wand_bot - wand_top).normalized()
    wand_quat = Vector((0, 0, 1)).rotation_difference(wand_dir)
    mb.add_torus("cord_wand_wrap", "cord", wand_top + wand_dir * 0.012, major_r=0.014, minor_r=0.0078,
                 segs_u=8, segs_v=4, rect=cord_rects[9], rot_euler=wand_quat.to_euler())
    mb.add_torus("cord_wand_wrap_bot", "cord", wand_bot - wand_dir * 0.004, major_r=0.012, minor_r=0.0072,
                 segs_u=8, segs_v=4, rect=cord_rects[10], rot_euler=wand_quat.to_euler())

    # === ZONE E: NATURAL WOOD (CHEST RING, 5 CLOTHESPINS, WAND RING & HANDLE & BEAD) ===
    r_chest_ring = reg(AtlasRect("chest_ring", "wood", 0.505, 0.125, 0.655, 0.235))
    r_wand_ring = reg(AtlasRect("wand_ring", "wood", 0.665, 0.125, 0.835, 0.235))
    r_wand_handle = reg(AtlasRect("wand_handle", "wood", 0.505, 0.015, 0.595, 0.115))
    r_wand_bead = reg(AtlasRect("wand_bead", "wood", 0.605, 0.015, 0.660, 0.115))
    pin_rects = build_grid_rects("clothespin", "wood", 5, cols=5, rows=1,
                                 u0=0.665, v0=0.015, u1=0.835, v1=0.115, pad=0.003)
    for r in pin_rects:
        atlas.append(r)

    # Warm Wooden Chest Ring
    mb.add_torus("chest_ring", "wood", ring_ctr, major_r=ring_major, minor_r=ring_minor,
                 segs_u=10, segs_v=5, rect=r_chest_ring, rot_euler=(math.radians(82), 0.0, 0.0))

    # Wooden Bubble-Wand: bead + slender handle + open wooden ring dangling on left hip (-X)!
    mb.add_sphere("wand_bead", "wood", wand_top - wand_dir * 0.006, 0.014, segs=6, rings=3, rect=r_wand_bead)
    mb.add_tube("wand_handle", "wood", [wand_top, wand_bot], radii=[0.0085, 0.0075],
                segs=5, rect=r_wand_handle, closed_loop=False)
    wand_ring_ctr = wand_bot + wand_dir * 0.036
    mb.add_torus("wand_ring", "wood", wand_ring_ctr, major_r=0.036, minor_r=0.0085,
                 segs_u=10, segs_v=5, rect=r_wand_ring,
                 rot_euler=(math.radians(86), math.radians(-12), math.radians(-22)))

    # 5 CREAM WOVEN WASHCLOTHS + 5 WOODEN CLOTHESPINS (fuller, softly flared lacy skirt matching lather.jpg!)
    cloth_specs = [
        (-136.0, 0.136, 0.088, 0.030),
        (-114.0, 0.156, 0.094, 0.026),
        ( -90.0, 0.164, 0.096, 0.024),
        ( -66.0, 0.154, 0.092, 0.026),
        ( -45.0, 0.134, 0.086, 0.030),
    ]
    for i, (deg, clen, bw, drp) in enumerate(cloth_specs):
        ang = math.radians(deg)
        frac = ((deg - (-90.0)) % 360.0) / 360.0 * n_waist
        i0 = int(math.floor(frac)) % n_waist
        i1 = (i0 + 1) % n_waist
        t_f = frac - math.floor(frac)
        wp = waist_pts[i0].lerp(waist_pts[i1], t_f)
        out_dir = Vector((math.cos(ang), math.sin(ang), 0.0)).normalized()

        cloth_top = wp + out_dir * 0.003 + Vector((0.0, 0.0, 0.004))
        mb.add_washcloth(
            f"washcloth_{i}", "cloth",
            top_center=cloth_top, outward_dir=out_dir,
            top_w=0.030, bot_w=bw, length=clen, thickness=0.008,
            drape_out=drp, ripple_amp=0.009, rect=cloth_rects[i],
            nx=2, nz=3,
        )
        pin_ctr = wp + out_dir * 0.006 + Vector((0.0, 0.0, 0.008))
        mb.add_clothespin(
            f"clothespin_{i}", "wood",
            center=pin_ctr, outward_dir=out_dir,
            width=0.017, depth=0.018, height=0.048,
            rect=pin_rects[i],
        )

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

    # Mandatory custom properties for engine extras (including Astra 14:26Z transparent-shell replacement!)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = "lather_shell"

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (Iridescent Bubbles, Foam, Cord, Wood, Cloth, Eyes)
# ---------------------------------------------------------------------------
def _hsv_to_rgb_np(h, s, v):
    h6 = (h % 1.0) * 6.0
    i = np.floor(h6).astype(np.int32)
    f = h6 - i
    p = v * (1.0 - s)
    q = v * (1.0 - s * f)
    t = v * (1.0 - s * (1.0 - f))
    r = np.choose(i % 6, [v, q, p, p, t, v])
    g = np.choose(i % 6, [t, v, v, q, p, p])
    b = np.choose(i % 6, [p, p, t, v, v, q])
    return np.stack([r, g, b], axis=-1)


def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    """Smooth tileable pseudo-Perlin value noise via trigonometric harmonics."""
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
    """Return pixel slice (x0, y0, x1, y1) and inner UV-mapped coordinates."""
    # Note: image y=0 is TOP -> v=1.0, y=H-1 is BOTTOM -> v=0.0
    W = H = TEX_SIZE
    x0 = max(0, int(math.floor(rect.u0 * W)) - pad_px)
    x1 = min(W, int(math.ceil(rect.u1 * W)) + pad_px)
    y0 = max(0, int(math.floor((1.0 - rect.v1) * H)) - pad_px)
    y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)) + pad_px)
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
    U, V = np.meshgrid(xs, ys)
    # Local [0, 1] inside the exact rect (clipped cleanly so bleed edges replicate border colors)
    lu = np.clip((U - rect.u0) / max(1e-6, rect.u1 - rect.u0), 0.0, 1.0)
    lv = np.clip((V - rect.v0) / max(1e-6, rect.v1 - rect.v0), 0.0, 1.0)
    return x0, y0, x1, y1, lu, lv


def _height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    """Convert 2D height field [0, 1] to tangent-space normal RGB [0, 1]."""
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    # Image y increases downward -> tangent +V points UP, so dH/dv = -gy
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Base neutral canvases
    alb = np.full((H, W, 3), 0.72, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0   # AO = 1.0
    orm[:, :, 1] = 0.50  # Roughness
    orm[:, :, 2] = 0.0   # Metallic
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role in ("hero_bubble", "small_bubble"):
            # Dreamy translucent-feeling soap-bubble thin-film interference matching lather.jpg!
            # Calm luminous lavender-periwinkle / silvery-blue core + vivid prismatic rainbow Fresnel rim bands
            # + crisp curved studio-window reflections!
            phi = (1.0 - lv) * math.pi  # 0 north, pi south
            theta = (lu - 0.5) * 2.0 * math.pi  # 0 at front (-Y)
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)  # -1 at front, +1 at back
            sz = np.cos(phi)

            # View-fresnel proxy for both front and back views
            rim_fb = 1.0 - np.abs(sy)
            rim_side = np.clip(np.sqrt(sx * sx + sz * sz), 0.0, 1.0)
            fresnel = np.clip(0.65 * (rim_fb ** 1.35) + 0.35 * (rim_side ** 1.55), 0.0, 1.0)

            # Smooth organic thin-film phase waves
            seed = 100 + idx * 17
            swirl = _smooth_noise_2d(lu, lv, seed=seed, freq_u=1.8, freq_v=1.8)
            phase = (
                0.45 * sx * 1.15
                + 0.42 * sz * 1.10
                + 0.18 * sy
                + 0.55 * swirl
                + 0.18 * np.sin(3.4 * sx + 3.0 * sz + idx * 0.7)
            )

            # Curated soap-bubble thin-film palette (magenta -> pastel-gold -> aqua-cyan -> violet-rose)
            # Avoids muddy/neon-green blotches in the center of the face!
            hue_shift_map = {
                "head": 0.62,   # periwinkle-lavender center, rose-gold-cyan rim
                "chest": 0.78,  # rose-violet-cyan-gold
                "belly": 0.55,  # airy cyan-lavender-magenta-gold
                "hip_l": 0.46,  # mint-aqua-gold-magenta
                "hip_r": 0.72,  # violet-rose-cyan
            }
            h_off = hue_shift_map.get(rect.meta.get("tint"), (idx * 0.17 + 0.55) % 1.0)
            # Smooth cosine-spectrum thin-film interference (physically inspired soap-film iridescence!)
            t_film = (h_off + phase * 0.62 + fresnel * 0.52) * 2.0 * math.pi
            film_r = 0.68 + 0.32 * np.cos(t_film + 0.0)
            film_g = 0.64 + 0.30 * np.cos(t_film - 2.15)
            film_b = 0.76 + 0.24 * np.cos(t_film - 4.15)
            rainbow = np.stack([film_r, film_g, film_b], axis=-1)

            if rect.meta.get("face_bead"):
                # Cute pearly-rose iridescent smile beads so smile pops clearly on the face!
                col = np.clip(0.55 * np.array([0.96, 0.86, 0.96], dtype=np.float32) + 0.45 * rainbow, 0.0, 1.0)
            else:
                # Calm airy lavender-periwinkle soap core (matches lather.jpg!)
                core_tint = np.array([0.66, 0.68, 0.86], dtype=np.float32)
                # Subtle diagonal thin-film shimmer across interior + strong prismatic rainbow on Fresnel rim!
                diag_arc = np.exp(-(((sx * 0.75 + sz * 0.65 - 0.12 + 0.18 * swirl) / 0.26) ** 2))
                band_mix = np.clip(0.18 + 0.82 * (fresnel ** 1.05) + 0.34 * diag_arc, 0.0, 1.0)
                col = core_tint[None, None, :] * (1.0 - band_mix[:, :, None]) + rainbow * band_mix[:, :, None]

                # Signature lather.jpg vibrant magenta-pink + electric-cyan + warm-gold Fresnel rim bands!
                rim_outer = np.exp(-((fresnel - 0.86) / 0.11) ** 2)
                rim_mid = np.exp(-((fresnel - 0.66) / 0.12) ** 2)
                rim_inner = np.exp(-((fresnel - 0.46) / 0.11) ** 2)
                col = np.clip(
                    col
                    + rim_outer[:, :, None] * np.array([0.28, 0.05, 0.24], dtype=np.float32)
                    + rim_mid[:, :, None] * np.array([0.04, 0.22, 0.28], dtype=np.float32)
                    + rim_inner[:, :, None] * np.array([0.16, 0.14, 0.02], dtype=np.float32) * (0.5 + 0.5 * sz[:, :, None]),
                    0.0, 1.0,
                )

            # Crisp curved studio-window reflection highlights (signature of lather.jpg!)
            win_fl = np.exp(-(((sx + 0.42) / 0.16) ** 2 + ((sz - 0.44) / 0.14) ** 2 + ((sy + 0.74) / 0.34) ** 2))
            win_fr = np.exp(-(((sx - 0.48) / 0.12) ** 2 + ((sz - 0.36) / 0.13) ** 2 + ((sy + 0.76) / 0.34) ** 2))
            win_bot = np.exp(-(((sx - 0.10) / 0.25) ** 2 + ((sz + 0.56) / 0.10) ** 2 + ((sy + 0.76) / 0.36) ** 2))
            win_bk = np.exp(-(((sx - 0.42) / 0.17) ** 2 + ((sz - 0.42) / 0.15) ** 2 + ((sy - 0.75) / 0.36) ** 2))
            mullion = 1.0 - 0.38 * np.exp(-(((sx + 0.42) / 0.028) ** 2))
            spec_mask = np.clip(win_fl * mullion * 0.96 + win_fr * 0.78 + win_bot * 0.46 + win_bk * 0.78, 0.0, 1.0)
            spec_sharp = np.clip((spec_mask - 0.20) / 0.52, 0.0, 1.0) ** 1.35
            col = col * (1.0 - spec_sharp[:, :, None] * 0.88) + np.array([0.99, 1.00, 1.00]) * (spec_sharp[:, :, None] * 0.88)

            alb[y0:y1, x0:x1] = col

            # ORM: High AO, glossy bubble roughness (0.10 - 0.17), very low dielectric metallic (0.02 - 0.07)
            # stays bright & colorful in ordinary flat shop lighting without studio HDRI!
            ao = np.clip(0.90 + 0.10 * (1.0 - 0.28 * (sz < -0.55).astype(np.float32)), 0.85, 1.0)
            rough = np.clip(0.16 - 0.06 * spec_sharp - 0.03 * fresnel, 0.10, 0.17)
            metal = np.clip(0.02 + 0.05 * fresnel - 0.03 * spec_sharp, 0.0, 0.07)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = metal

            # Glass-smooth film with ultra-subtle thin-film ripple
            h_b = 0.5 + 0.04 * swirl
            nrm[y0:y1, x0:x1] = _height_to_normal(h_b, strength=0.30)

            # Airy luminous soap-film internal sheen + bright rainbow Fresnel rim glow!
            emi_fac = (0.16 + 0.34 * (fresnel ** 1.20) + 0.38 * spec_sharp)
            emi[y0:y1, x0:x1] = np.clip(col * emi_fac[:, :, None], 0.0, 0.88)

        elif rect.role == "foam":
            # Crisp snowy-white soap-suds froth with clearly readable packed micro-bubble domes & crevices!
            cells_big = np.zeros_like(lu)
            cells_sml = np.zeros_like(lu)
            rng = np.random.default_rng(500 + idx * 31)
            for n_pts, r_scale, target_arr in [(22, 0.16, cells_big), (42, 0.088, cells_sml)]:
                pts_u = rng.uniform(0.0, 1.0, n_pts)
                pts_v = rng.uniform(0.0, 1.0, n_pts)
                for pu, pv in zip(pts_u, pts_v):
                    du = np.abs(lu - pu)
                    du = np.minimum(du, 1.0 - du)
                    dv = np.abs(lv - pv)
                    dv = np.minimum(dv, 1.0 - dv)
                    d = np.sqrt(du * du + dv * dv) / r_scale
                    dome = np.clip(1.0 - d * d, 0.0, 1.0)
                    np.maximum(target_arr, dome, out=target_arr)

            foam_h = np.clip(0.56 * cells_big + 0.44 * cells_sml, 0.0, 1.0)
            # Crisp bubbly contrast: snowy white domes, cool pearl-lavender pits so suds read in Color & Luma!
            crevice = np.clip(1.0 - foam_h, 0.0, 1.0) ** 1.15
            white = np.array([0.985, 0.990, 1.000], dtype=np.float32)
            shadow = np.array([0.700, 0.735, 0.820], dtype=np.float32)
            col = white[None, None, :] * (1.0 - 0.72 * crevice[:, :, None]) + shadow[None, None, :] * (0.72 * crevice[:, :, None])
            glint = np.clip((cells_big - 0.70) / 0.30, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col + glint[:, :, None] * 0.04, 0.0, 1.0)

            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * foam_h, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.72 - 0.30 * foam_h, 0.34, 0.74)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(foam_h, strength=4.6)
            # Gentle low emissive so Cycles 3D shading carves crisp suds volume across the pompadour!
            emi[y0:y1, x0:x1] = np.clip(col * 0.025, 0.0, 0.04)

        elif rect.role == "cord":
            # Vivid royal-sapphire braided rope!
            braid1 = np.sin(2.0 * math.pi * (lu * 18.0 + lv * 3.0))
            braid2 = np.sin(2.0 * math.pi * (lu * 18.0 - lv * 3.0))
            strand = 0.5 + 0.30 * braid1 + 0.20 * braid2
            fiber = _smooth_noise_2d(lu, lv, seed=700 + idx, freq_u=12.0, freq_v=6.0)
            h_cord = np.clip(0.75 * strand + 0.25 * fiber, 0.0, 1.0)

            dark_blue = np.array([0.065, 0.215, 0.560], dtype=np.float32)
            bright_blue = np.array([0.185, 0.495, 0.920], dtype=np.float32)
            col = dark_blue[None, None, :] * (1.0 - h_cord[:, :, None]) + bright_blue[None, None, :] * h_cord[:, :, None]
            alb[y0:y1, x0:x1] = col

            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_cord, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.12 * h_cord, 0.68, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_cord, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "wood":
            # Warm golden birch/beech natural wood (chest ring, clothespins, bubble-wand!)
            grain_n = _smooth_noise_2d(lu, lv, seed=900 + idx * 13, freq_u=3.0, freq_v=14.0)
            rings = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 7.5 + 0.65 * grain_n))
            h_w = np.clip(0.65 * rings + 0.35 * grain_n, 0.0, 1.0)

            wood_lo = np.array([0.62, 0.42, 0.22], dtype=np.float32)
            wood_hi = np.array([0.88, 0.70, 0.46], dtype=np.float32)
            col = wood_lo[None, None, :] * (1.0 - h_w[:, :, None]) + wood_hi[None, None, :] * h_w[:, :, None]

            if rect.name.startswith("clothespin"):
                # Crisp mid-height spring band & vertical pinch-groove detail on clothespin faces!
                band = np.exp(-(((lv - 0.46) / 0.05) ** 2))
                col = col * (1.0 - 0.52 * band[:, :, None]) + np.array([0.36, 0.28, 0.22]) * (0.52 * band[:, :, None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * h_w, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.58 - 0.12 * h_w, 0.42, 0.64)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_w, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("cloth", "cuff"):
            # Rich warm cream knitted waffle/eyelet terry washcloths & fluffy white lacy wrist cuffs!
            freq = 14.0 if rect.role == "cloth" else 13.0
            wx = np.sin(2.0 * math.pi * lu * freq)
            wy = np.sin(2.0 * math.pi * lv * freq)
            knit = 0.5 + 0.32 * (wx * wy) + 0.18 * np.cos(2.0 * math.pi * (lu + lv) * freq * 0.5)
            fuzz = _smooth_noise_2d(lu, lv, seed=1100 + idx * 7, freq_u=16.0, freq_v=16.0)
            h_c = np.clip(0.76 * knit + 0.24 * fuzz, 0.0, 1.0)

            if rect.role == "cloth":
                # Higher-contrast warm creamy-oatmeal lacy eyelet weave matching lather.jpg!
                c_lo = np.array([0.62, 0.55, 0.46], dtype=np.float32)
                c_hi = np.array([0.97, 0.94, 0.87], dtype=np.float32)
            else:
                # Fluffy lacy creamy-white wrist cuffs!
                c_lo = np.array([0.70, 0.66, 0.62], dtype=np.float32)
                c_hi = np.array([0.99, 0.98, 0.95], dtype=np.float32)

            col = c_lo[None, None, :] * (1.0 - h_c[:, :, None]) + c_hi[None, None, :] * h_c[:, :, None]
            alb[y0:y1, x0:x1] = col

            orm[y0:y1, x0:x1, 0] = np.clip(0.66 + 0.34 * h_c, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.92 - 0.10 * h_c, 0.78, 0.95)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_c, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(col * (0.02 if rect.role == "cuff" else 0.005), 0.0, 0.04)

        elif rect.role == "eye":
            # Glossy deep-violet marble sphere eye with crisp white catchlight + lower violet glow!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)  # -1 at front
            sz = np.cos(phi)

            front_facing = np.clip(-sy, 0.0, 1.0)
            deep = np.array([0.11, 0.03, 0.32], dtype=np.float32)
            mid_v = np.array([0.30, 0.11, 0.68], dtype=np.float32)
            bot_glow = np.array([0.58, 0.28, 0.96], dtype=np.float32)

            # Deep indigo top/pupil, glowing violet-magenta crescent at bottom like glass marble in lather.jpg!
            crescent = np.exp(-(((sx) / 0.45) ** 2 + ((sz + 0.42) / 0.26) ** 2)) * front_facing
            col = deep[None, None, :] * (1.0 - 0.55 * front_facing[:, :, None]) + mid_v[None, None, :] * (0.55 * front_facing[:, :, None])
            col = col * (1.0 - 0.65 * crescent[:, :, None]) + bot_glow[None, None, :] * (0.65 * crescent[:, :, None])

            # Crisp bright specular catchlights (upper-left hero glint + tiny lower-right sparkle!)
            glint1 = np.exp(-(((sx + 0.28) / 0.15) ** 2 + ((sz - 0.36) / 0.14) ** 2 + ((sy + 0.85) / 0.28) ** 2))
            glint2 = np.exp(-(((sx - 0.26) / 0.09) ** 2 + ((sz + 0.22) / 0.09) ** 2 + ((sy + 0.88) / 0.25) ** 2))
            glint = np.clip((glint1 * 1.15 + glint2 * 0.65 - 0.25) / 0.45, 0.0, 1.0)
            col = col * (1.0 - glint[:, :, None]) + np.array([0.99, 0.99, 1.00]) * glint[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # ultra glossy glass-marble eye!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(bot_glow[None, None, :] * (0.28 * crescent[:, :, None]) + glint[:, :, None] * 0.65, 0.0, 0.85)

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
# Single OPAQUE PBR Material (M_Lather_B5)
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

    # 4. Emissive Map (sRGB — airy iridescent rainbow soap-film glow!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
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
# Proof Sheet Rendering (Mandatory Astra 2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (lather.jpg)
#   Col 2: Matched Portrait 3/4
#   Col 3: Front (-Y)
#   Col 4: Turned Side/Back Profile
#   Col 5: Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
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

    world = bpy.data.worlds.new("Lather_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.60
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 145.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  92.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 120.0, 1.7, (1.0, 0.96, 0.98))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="lather_proof_"))

    # 1. Load reference image (square cropped/fitted cleanly to 512x512)
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 2. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=52.0):
        # Remove old cam
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched Portrait 3/4 (gentle slight left-3/4 matching lather.jpg!)
    im_3q = render_view("portrait_3q", (-0.52, -1.78, 0.56), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile (showing full 3D back X-harness, foam sweep & hip bubbles!)
    im_back_3q = render_view("side_back", (1.28, 1.38, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # 3. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original (/tmp/lather_original.blend 20,424t) | RIGHT = New B5
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Append original lather + lather_shell from /tmp/lather_original.blend
    with bpy.data.libraries.load(str(ORIG_BLEND), link=False) as (data_from, data_to):
        data_to.objects = [n for n in data_from.objects if n in ("lather", "lather_shell")]
    orig_objs = []
    for o in data_to.objects:
        if o is not None:
            bpy.context.collection.objects.link(o)
            orig_objs.append(o)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    b5_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.52
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    b5_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    b5_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    # Shelf bay framing
    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    # Exact BOPIS cart-height eye-line: Z=0.95m, 75 deg vFOV, 2.0m stop!
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # Label left vs right inside cart panel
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

    im_cart_col = annotate_cart(im_cart, "LEFT: Original (20,424t)", f"RIGHT: New B5 ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", f"RIGHT: New B5 (Luma)")

    # Compose 2x5 Proof Sheet
    cols = [
        ("Gallery Reference (lather.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New B5 — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New B5 — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New B5 — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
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

    # Header bar
    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Lather (lather, Gallery 727, Bubbleworks) — Neon Batch 5 Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        # Left vertical row badge
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        # Rotate badge text vertically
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
    # Clean up temp renders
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

    print("[1/6] Building clean low-poly Lather (lather_b5) mesh...")
    obj, atlas, shells_info = build_lather_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Saving packed .blend and exporting clean glTF 2.0 .glb...")
    blend_path = OUT_DIR / f"{ASSET_NAME}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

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

    # Also capture check-sculpt.mjs stdout for metrics.json
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "lather_shell",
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
            "original_combined_triangles": 20424,
            "original_lather_triangles": 16020,
            "original_lather_shell_triangles": 4404,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / 20424.0) * 100.0, 2),
            "original_dims_blender_xyz": [0.7476, 0.4204, 1.0],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory Astra proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
