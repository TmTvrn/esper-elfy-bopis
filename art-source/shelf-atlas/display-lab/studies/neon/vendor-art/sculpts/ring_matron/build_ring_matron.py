#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Contessa Ballast (ring_matron, Gallery #74, Runway)
Couture royal-purple quilted-corset & high-collar orc runway matron with gold-ringed cascading
braids, billowing plum-violet harem trousers, ornate gold wedge platform sandals, and 4 chunky
engraved gold rings orbiting a luminous violet arcane energy halo above her raised palm.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for ring_matron:
  - Target budget: ~2,400-3,800 tris (vs 11,834 packed tris in attic.glb -> ~70% reduction!)
  - 1 OPAQUE PBR material (M_RingMatron), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "ring_matron"
  - Extras: {"model": "ring_matron", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to ring_matron.jpg & attic.glb shelf pose (~0.86 W x 0.45 D x 1.00 H):
      1. Confident olive-emerald orc matron head with golden eyes, smug smile, upturned twin
         ivory tusks, piled dark-teal crown bun + 3 cascading braided locs with 4 gold hair rings
      2. Couture diamond-quilted royal-purple velvet corset with gold piping trim, dramatic high
         standing gold-edged collar, flared quilted peplum, and puffed sleeves with gold bracers
      3. Raised right palm (-X) cradling a glowing violet arcane ring halo threading cleanly
         through 4 chunky engraved metallic gold rings (100% connected single assembly!)
      4. Billowing luminous plum-violet harem trousers gathered into ornate gold ankle cuffs
      5. Grounded flat-soled (Z_min == 0.0) carved metallic gold platform wedge sandals with
         amethyst cabochon toe-strap gems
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ring_matron"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ring_matron.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "ring_matron"
ASSET_NAME = "ring_matron"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_RingMatron"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 11834
ORIG_DIMS_BLENDER = [0.8604, 0.5277, 1.0]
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
        verts.append(pts[0] - t_s * (rm_s * 0.82))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.44) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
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
            p = pts[-1] + t_e * (rm_e * 0.44) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.82))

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

    def add_high_collar(self, name: str, center_xy, z_bot: float, z_top: float,
                        r_bot: float, r_top: float, rect: AtlasRect, nx: int = 8, nz: int = 3):
        """
        Dramatic couture sweeping open-front standing collar wrapping behind neck & shoulders!
        Thick closed panel: smooth inner/outer quilted velvet faces + flat-shaded gold-piped outer rim!
        """
        cx, cy = center_xy
        verts = []
        front_grid, back_grid = [], []

        for iz in range(nz + 1):
            tz = iz / nz  # 0 at shoulder base, 1 at flared high gold-trimmed crown
            z = z_bot + (z_top - z_bot) * tz
            r_cur = r_bot + (r_top - r_bot) * (tz ** 1.25)
            half_t = 0.0085 * (1.0 - 0.18 * tz)
            row_f, row_b = [], []
            for ix in range(nx + 1):
                tx = ix / nx
                # Sweep gracefully around back (+Y) from front-right (-14 deg) around back (+90 deg) to front-left (+194 deg)
                ang = math.radians(-14.0 + 208.0 * tx)
                # Sweeping flared couture wings: slightly lower behind bun, flaring wide & proud at the shoulders/sides!
                side_flare = math.sin(tx * math.pi)
                z_wing = z + 0.018 * tz * (0.45 + 0.55 * side_flare)
                # Subtle graceful backward arch so collar frames her face & updo instead of looking like a straight tube!
                rx = math.cos(ang) * r_cur * 1.22
                ry = math.sin(ang) * r_cur * 0.88 + 0.024 * (tz ** 1.3)
                out_dir = Vector((math.cos(ang), math.sin(ang), 0.0)).normalized()
                mid = Vector((cx + rx, cy + ry, z_wing))
                row_f.append(len(verts)); verts.append(mid - out_dir * half_t)  # inner visible face
                row_b.append(len(verts)); verts.append(mid + out_dir * half_t)  # outer back face
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris, uvs, smooth = [], [], []
        # Inner face (visible behind head!) -> u in [0.02, 0.46], v in [0.06, 0.94]
        for iz in range(nz):
            va, vb = 0.06 + (iz / nz) * 0.88, 0.06 + ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        # Outer face -> u in [0.52, 0.96], v in [0.06, 0.94]
        for iz in range(nz):
            va, vb = 0.06 + (iz / nz) * 0.88, 0.06 + ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.52 + (ix / nx) * 0.44, 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)

        # 4 Flat-shaded edge strips (gold piping painted along top, left & right rims!)
        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[nz][ix], front_grid[nz][ix + 1], back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[0][ix], front_grid[0][ix + 1], back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        for iz in range(nz):
            va, vb = 0.06 + (iz / nz) * 0.88, 0.06 + ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, f1, b1)); uvs.append(((0.475, va), (0.475, vb), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.475, va), (0.505, vb), (0.505, va))); smooth.append(False)

        for iz in range(nz):
            va, vb = 0.06 + (iz / nz) * 0.88, 0.06 + ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, b0, b1)); uvs.append(((0.97, va), (0.995, va), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.97, va), (0.995, vb), (0.97, vb))); smooth.append(False)

        self._add_shell(name, "quilted_collar", verts, tris, uvs, rect, smooth_flags=smooth)

    def add_wedge_sandal(self, name: str, center_xy, yaw_rad: float, width: float,
                         len_back: float, len_front: float, h_heel: float, h_toe: float,
                         rect: AtlasRect):
        """
        Chunky carved metallic gold wedge platform sandal resting FLAT on Z = 0.000!
        """
        cx, cy = center_xy
        cz_r, sz_r = math.cos(yaw_rad), math.sin(yaw_rad)

        def to_w(lx, ly, lz):
            return Vector((cx + lx * cz_r - ly * sz_r, cy + lx * sz_r + ly * cz_r, lz))

        def ring_pts(hw, yb, yf, z_b, z_f, ch=0.22):
            y0, y1 = -yf, +yb
            dy = y1 - y0
            return [
                ( hw * (1 - ch), y0,           z_f),
                ( hw,            y0 + dy * ch, z_f + (z_b - z_f) * 0.25),
                ( hw,            y1 - dy * ch, z_b - (z_b - z_f) * 0.12),
                ( hw * (1 - ch), y1,           z_b),
                (-hw * (1 - ch), y1,           z_b),
                (-hw,            y1 - dy * ch, z_b - (z_b - z_f) * 0.12),
                (-hw,            y0 + dy * ch, z_f + (z_b - z_f) * 0.25),
                (-hw * (1 - ch), y0,           z_f),
            ]

        hw = width * 0.5
        p_bot = ring_pts(hw * 0.94, len_back * 0.94, len_front * 0.96, 0.000, 0.000)
        p_mid = ring_pts(hw * 1.00, len_back * 0.98, len_front * 1.00, h_heel * 0.62, h_toe * 0.65)
        p_top = ring_pts(hw * 0.92, len_back * 0.92, len_front * 0.94, h_heel, h_toe)

        verts = []
        v_bot_c = len(verts); verts.append(to_w(0.0, 0.5 * (len_back - len_front), 0.000))
        v_top_c = len(verts); verts.append(to_w(0.0, 0.5 * (len_back - len_front) * 0.5, 0.5 * (h_heel + h_toe)))

        r_bot = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_bot])
        r_mid = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_mid])
        r_top = [len(verts) + i for i in range(8)]; verts.extend([to_w(*p) for p in p_top])

        tris, uvs = [], []
        loops = [r_bot, r_mid, r_top]
        v_lv = [0.04, 0.36, 0.64]
        for k in range(2):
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
            tris.append((v_top_c, r_top[s], r_top[sn]))
            uvs.append(((0.28, 0.82), (0.28 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0)),
                        (0.28 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1))))
        for s in range(8):
            sn = (s + 1) % 8
            th0, th1 = 2.0 * math.pi * s / 8.0, 2.0 * math.pi * sn / 8.0
            tris.append((v_bot_c, r_bot[sn], r_bot[s]))
            uvs.append(((0.74, 0.82), (0.74 + 0.12 * math.cos(th1), 0.82 + 0.12 * math.sin(th1)),
                        (0.74 + 0.12 * math.cos(th0), 0.82 + 0.12 * math.sin(th0))))

        self._add_shell(name, "carved_gold", verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Contessa Ballast (ring_matron) Geometry + Deterministic Atlas Rects
# ---------------------------------------------------------------------------
def build_ring_matron_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, 0 Overlaps) ===
    # Top row: Head/Face (hero!), Quilted Corset Bodice, High Standing Collar, Peplum!
    r_head     = reg(AtlasRect("head",         "orc_head",       0.012, 0.720, 0.255, 0.988))
    r_corset   = reg(AtlasRect("corset",       "quilted_corset", 0.268, 0.720, 0.515, 0.988))
    r_collar   = reg(AtlasRect("high_collar",  "quilted_collar", 0.528, 0.720, 0.765, 0.988))
    r_peplum   = reg(AtlasRect("peplum",       "quilted_peplum", 0.778, 0.720, 0.988, 0.988))

    # Middle row: Billowing Rose-Plum Harem Trousers, Quilted Sleeves, Arcane Halo, Neck/Chest!
    r_trous_l  = reg(AtlasRect("trouser_l",    "harem_silk",     0.012, 0.440, 0.255, 0.705))
    r_trous_r  = reg(AtlasRect("trouser_r",    "harem_silk",     0.268, 0.440, 0.510, 0.705))
    r_sleeve_l = reg(AtlasRect("sleeve_l",     "quilted_sleeve", 0.522, 0.575, 0.710, 0.705))
    r_sleeve_r = reg(AtlasRect("upper_sleeve_r", "quilted_sleeve", 0.522, 0.440, 0.710, 0.565))
    r_neck     = reg(AtlasRect("neck_chest",   "orc_skin",       0.722, 0.575, 0.858, 0.705))
    r_halo     = reg(AtlasRect("arcane_halo",  "arcane_violet",  0.722, 0.440, 0.858, 0.565))
    r_wedge_l  = reg(AtlasRect("wedge_l",      "carved_gold",    0.870, 0.575, 0.988, 0.705))
    r_wedge_r  = reg(AtlasRect("wedge_r",      "carved_gold",    0.870, 0.440, 0.988, 0.565))

    # Bottom grid: 40 cells (8 cols x 5 rows) for braids, gold rings, bracers, forearm sleeve,
    # ears, hands, fingers, tusks, anklets, green feet, and amethyst gems!
    sub_rects = build_grid_rects("sub", "carved_gold", 40, cols=8, rows=5,
                                 u0=0.012, v0=0.012, u1=0.988, v1=0.425, pad=0.003)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="carved_gold", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. REGAL ORC MATRON HEAD, POINTED EARS, CONFIDENT SMIRK, TUSKS & BRAIDS!
    # -----------------------------------------------------------------------
    head_ctr = Vector((0.052, -0.022, 0.842))
    mb.add_sphere("head", "orc_head", head_ctr, 0.088, segs=12, rings=8, rect=r_head,
                  scale_xyz=(1.08, 0.96, 0.94), rot_euler=(math.radians(6.0), 0.0, math.radians(-8.0)), smooth=True)

    # Pointed orc ears tucked cleanly on both sides of head!
    mb.add_loft_tube("ear_l", "orc_skin",
                     [head_ctr + Vector((-0.072, -0.004, -0.004)), head_ctr + Vector((-0.114, 0.008, 0.018))],
                     [0.020, 0.005], segs=5, rect=next_sub("orc_skin"), smooth=True)
    mb.add_loft_tube("ear_r", "orc_skin",
                     [head_ctr + Vector(( 0.074, -0.008, -0.004)), head_ctr + Vector(( 0.116, 0.004, 0.018))],
                     [0.020, 0.005], segs=5, rect=next_sub("orc_skin"), smooth=True)

    # Sculpted confident upturned twin ivory tusks!
    mb.add_loft_tube("tusk_l", "ivory_tusk",
                     [head_ctr + Vector((-0.032, -0.070, -0.024)), head_ctr + Vector((-0.048, -0.090, -0.004))],
                     [0.0125, 0.0038], segs=5, rect=next_sub("ivory_tusk"), smooth=True)
    mb.add_loft_tube("tusk_r", "ivory_tusk",
                     [head_ctr + Vector(( 0.036, -0.068, -0.020)), head_ctr + Vector(( 0.052, -0.088,  0.000))],
                     [0.0125, 0.0038], segs=5, rect=next_sub("ivory_tusk"), smooth=True)

    # Lush olive-green neck & sculpted décolletage peeking cleanly above sweetheart corset!
    mb.add_loft_tube("neck_chest", "orc_skin",
                     [(0.052, -0.016, 0.780), (0.056, -0.024, 0.726), (0.058, -0.032, 0.658)],
                     [(0.052, 0.046), (0.106, 0.076), (0.132, 0.096)],
                     segs=10, rect=r_neck, smooth=True)

    # Lush rounder dark-teal crown hair updo bun + ornate gold crown hair-cuff ring!
    bun_ctr = head_ctr + Vector((-0.028, 0.046, 0.080))
    mb.add_sphere("hair_bun", "dark_braid", bun_ctr, 0.092, segs=10, rings=6, rect=next_sub("dark_braid"),
                  scale_xyz=(1.14, 1.06, 0.86), smooth=True)
    mb.add_torus("hair_ring_crown", "carved_gold", head_ctr + Vector((-0.018, 0.034, 0.062)),
                 major_r=0.068, minor_r=0.016, segs_u=9, segs_v=4, rect=next_sub("carved_gold"),
                 rot_euler=(math.radians(34.0), math.radians(16.0), 0.0), smooth=True)

    # 3 Thick Cascading Dark-Teal Braided Locs sweeping down her right back (-X side) + 3 Gold Braid Rings!
    braid_specs = [
        [bun_ctr + Vector((-0.01, 0.01, -0.01)), (-0.068, 0.078, 0.79), (-0.155, 0.112, 0.67), (-0.220, 0.122, 0.55), (-0.232, 0.098, 0.45)],
        [bun_ctr + Vector((-0.03, 0.02, -0.02)), (-0.098, 0.088, 0.76), (-0.188, 0.124, 0.64), (-0.255, 0.132, 0.53), (-0.266, 0.106, 0.43)],
        [bun_ctr + Vector(( 0.01, 0.03, -0.02)), (-0.044, 0.098, 0.77), (-0.122, 0.134, 0.65), (-0.194, 0.140, 0.54), (-0.214, 0.118, 0.44)],
    ]
    for bi, bpts in enumerate(braid_specs):
        mb.add_loft_tube(f"braid_{bi}", "dark_braid", bpts,
                         [0.034, 0.036, 0.036, 0.034, 0.023], segs=6, rect=next_sub("dark_braid"), smooth=True)

    # 3 Chunky Engraved Gold Hair-Clasp Rings wrapping the cascading braids!
    for ri, (pos, rot) in enumerate([
        ((-0.124, 0.106, 0.725), (math.radians(55), math.radians(-30), 0)),
        ((-0.214, 0.126, 0.588), (math.radians(65), math.radians(-22), 0)),
        ((-0.238, 0.110, 0.486), (math.radians(78), math.radians(-12), 0)),
    ]):
        mb.add_torus(f"hair_ring_{ri}", "carved_gold", pos, major_r=0.050, minor_r=0.015,
                     segs_u=8, segs_v=4, rect=next_sub("carved_gold"), rot_euler=rot, smooth=True)

    # -----------------------------------------------------------------------
    # 2. COUTURE QUILTED DARK-AUBERGINE CORSET, SWEEPING COLLAR & PEPLUM!
    # -----------------------------------------------------------------------
    # Hourglass quilted sweetheart corset bodice (leaves green décolletage visible above bust!)
    corset_pts = [
        (0.054,  0.004, 0.460),  # hip anchor inside peplum
        (0.055,  0.002, 0.532),  # cinched couture waist
        (0.058, -0.014, 0.602),  # opulent sculpted bust
        (0.058, -0.010, 0.652),  # sweetheart corset upper bust rim
        (0.056,  0.014, 0.684),  # tucked back behind shoulders/décolletage!
    ]
    corset_rxy = [
        (0.146, 0.118),
        (0.114, 0.096),
        (0.160, 0.138),
        (0.152, 0.122),
        (0.116, 0.078),
    ]
    mb.add_loft_tube("corset", "quilted_corset", corset_pts, corset_rxy, segs=12, rect=r_corset, smooth=True)

    # Dramatic High Sweeping Flared Gold-Piped Standing Collar behind head & shoulders!
    mb.add_high_collar("high_collar", center_xy=(0.054, 0.016), z_bot=0.665, z_top=0.832,
                       r_bot=0.120, r_top=0.192, rect=r_collar, nx=8, nz=3)

    # Dramatic Flared Quilted Peplum Hip Jacket with gleaming gold-piped hem!
    peplum_pts = [
        (0.050,  0.006, 0.432),  # dramatic flared peplum lower hem
        (0.053,  0.004, 0.492),  # mid hip flare
        (0.055,  0.002, 0.548),  # tucked cleanly into waist!
    ]
    peplum_rxy = [(0.232, 0.168), (0.184, 0.138), (0.120, 0.102)]
    mb.add_loft_tube("peplum", "quilted_peplum", peplum_pts, peplum_rxy, segs=12, rect=r_peplum, smooth=True)

    # -----------------------------------------------------------------------
    # 3. PUFFED QUILTED SLEEVES, GOLD WRIST BRACERS, HANDS & ORBITING GOLD RINGS!
    # -----------------------------------------------------------------------
    # Left Side Arm (-X, viewer's left): puffed velvet sleeve sweeping grandly out to gold bracer & raised palm!
    sl_l_pts = [
        (-0.048,  0.004, 0.666),  # shoulder inside corset
        (-0.132, -0.012, 0.635),  # billowing upper sleeve
        (-0.200, -0.034, 0.642),  # puffed elbow
        (-0.246, -0.054, 0.678),  # gathered wrist
    ]
    mb.add_loft_tube("sleeve_l", "quilted_sleeve", sl_l_pts,
                     [(0.074, 0.070), (0.092, 0.086), (0.084, 0.078), (0.048, 0.046)],
                     segs=9, rect=r_sleeve_l, smooth=True)

    # Wide hammered metallic gold wrist bracer (-X)
    cuff_l_dir = (Vector(sl_l_pts[-1]) - Vector(sl_l_pts[-2])).normalized()
    mb.add_loft_tube("cuff_l", "carved_gold",
                     [Vector(sl_l_pts[-1]) - cuff_l_dir * 0.015, Vector(sl_l_pts[-1]) + cuff_l_dir * 0.040],
                     [(0.058, 0.056), (0.047, 0.045)], segs=8, rect=next_sub("carved_gold"), smooth=False)

    # Upturned expressive green orc hand (-X) with 3 gracefully splayed fingers reaching into arcane halo!
    hl_base = Vector(sl_l_pts[-1]) + cuff_l_dir * 0.032
    hl_palm = hl_base + Vector((-0.044, -0.022, 0.044))
    mb.add_sphere("palm_l", "orc_skin", hl_base.lerp(hl_palm, 0.55), 0.036, segs=8, rings=4,
                  rect=next_sub("orc_skin"), scale_xyz=(1.15, 0.82, 0.92), smooth=True)

    # 3 expressive upturned fingers — outer & middle fingers physically touch arcane_halo for 1/1 assembly!
    f_l_tips = [
        hl_palm + Vector((-0.062, -0.012, 0.054)),  # outer splayed finger reaching halo!
        hl_palm + Vector((-0.016, -0.016, 0.080)),  # middle finger reaching up into halo!
        hl_palm + Vector(( 0.030, -0.024, 0.048)),  # poised thumb
    ]
    for fi, ftip in enumerate(f_l_tips):
        mb.add_loft_tube(f"finger_l_{fi}", "orc_skin",
                         [hl_palm - Vector((0, 0, 0.012)), hl_palm.lerp(ftip, 0.55), ftip],
                         [0.014, 0.011, 0.008], segs=5, rect=next_sub("orc_skin"), smooth=True)

    # === HERO SIGNATURE: SLEEK GLOWING VIOLET ARCANE HALO + 4 BOLD CHUNKY ENGRAVED GOLD RINGS! ===
    # Slimmer luminous ribbon halo passes cleanly through fingertips AND through the solid core
    # of all 4 bold chunky metallic gold rings -> 100% solid single assembly!
    halo_ctr = hl_palm + Vector((-0.024, -0.012, 0.104))
    halo_r = 0.128
    halo_rot = (math.radians(82.0), math.radians(-14.0), math.radians(-12.0))
    halo_R = Euler(halo_rot, "XYZ").to_matrix()
    mb.add_torus("arcane_halo", "arcane_violet", halo_ctr, major_r=halo_r, minor_r=0.0072,
                 segs_u=18, segs_v=4, rect=r_halo, rot_euler=halo_rot, smooth=True)

    # 4 Chunky Engraved Metallic Gold Rings threaded directly onto the luminous violet halo!
    # Ring center at halo_r - 0.028 = 0.100 -> gold wall spans [0.1205, 0.1515], enclosing halo_r=0.128!
    ring_angles_deg = [18.0, 96.0, 165.0, 224.0]
    for ri, deg in enumerate(ring_angles_deg):
        rad = math.radians(deg)
        p_local = Vector((math.cos(rad) * (halo_r - 0.028), math.sin(rad) * (halo_r - 0.028), 0.0))
        r_pos = halo_ctr + (halo_R @ p_local)
        r_euler = (math.radians(22.0 + 18.0 * math.sin(rad)), math.radians(52.0 * math.cos(rad)), rad)
        mb.add_torus(f"orbit_ring_{ri}", "carved_gold", r_pos, major_r=0.036, minor_r=0.0155,
                     segs_u=10, segs_v=4, rect=next_sub("carved_gold"),
                     rot_euler=r_euler, scale_xyz=(1.0, 1.0, 1.48), smooth=True)

    # Right Side Arm (+X, viewer's right): split cleanly into overlapping puffed upper + forearm sleeves!
    # (Eliminates hairpin self-intersection at elbow AND creates crisp couture puff silhouette!)
    usl_r_pts = [
        (0.148,  0.004, 0.668),
        (0.228, -0.004, 0.635),  # bold puffed upper sleeve!
        (0.272, -0.016, 0.648),  # poised elbow
    ]
    mb.add_loft_tube("upper_sleeve_r", "quilted_sleeve", usl_r_pts,
                     [(0.072, 0.068), (0.088, 0.082), (0.076, 0.070)],
                     segs=8, rect=r_sleeve_r, smooth=True)

    fsl_r_pts = [
        (0.264, -0.016, 0.654),  # cleanly anchored inside upper sleeve elbow!
        (0.224, -0.038, 0.720),  # gathered wrist curving gracefully to collar!
    ]
    mb.add_loft_tube("forearm_sleeve_r", "quilted_sleeve", fsl_r_pts,
                     [(0.070, 0.064), (0.046, 0.044)],
                     segs=8, rect=next_sub("quilted_sleeve"), smooth=True)

    cuff_r_dir = (Vector(fsl_r_pts[-1]) - Vector(fsl_r_pts[-2])).normalized()
    mb.add_loft_tube("cuff_r", "carved_gold",
                     [Vector(fsl_r_pts[-1]) - cuff_r_dir * 0.015, Vector(fsl_r_pts[-1]) + cuff_r_dir * 0.040],
                     [(0.056, 0.054), (0.046, 0.044)], segs=8, rect=next_sub("carved_gold"), smooth=False)

    # Poised collar-resting green hand (+X) adorned with sparkling gold & amethyst jeweled rings!
    hr_pos = Vector(fsl_r_pts[-1]) + cuff_r_dir * 0.052 + Vector((-0.020, -0.010, 0.016))
    mb.add_sphere("hand_r", "orc_skin", hr_pos, 0.040, segs=8, rings=4, rect=next_sub("orc_skin"),
                  scale_xyz=(1.22, 0.78, 0.85), rot_euler=(0.0, math.radians(-22.0), 0.0), smooth=True)
    for ji in range(3):
        mb.add_sphere(f"hand_gem_{ji}", "amethyst_gem", hr_pos + Vector((-0.014, -0.026, -0.014 + ji * 0.015)),
                      0.011, segs=5, rings=3, rect=next_sub("amethyst_gem"), smooth=True)

    # -----------------------------------------------------------------------
    # 4. WIDER BILLOWING ROSE-PLUM HAREM TROUSERS, GOLD ANKLETS & WEDGE SANDALS!
    # -----------------------------------------------------------------------
    # Left Harem Trouser Leg (-X, dramatic billowing volume stepping boldly forward-left!)
    tr_l_pts = [
        (-0.032,  0.008, 0.455),  # hip inside peplum
        (-0.104, -0.026, 0.362),  # lush billowing thigh!
        (-0.180, -0.052, 0.254),  # grand harem trouser sweep!
        (-0.236, -0.062, 0.165),  # gathered lower shin billow
        (-0.246, -0.054, 0.118),  # tightly gathered at gold ankle cuff!
    ]
    tr_l_rxy = [(0.125, 0.114), (0.148, 0.132), (0.136, 0.120), (0.098, 0.090), (0.042, 0.040)]
    mb.add_loft_tube("trouser_l", "harem_silk", tr_l_pts, tr_l_rxy, segs=10, rect=r_trous_l, smooth=True)

    # Right Harem Trouser Leg (+X, poised confidently back-right!)
    tr_r_pts = [
        (0.122,  0.012, 0.455),
        (0.162,  0.008, 0.358),
        (0.150,  0.018, 0.258),
        (0.118,  0.028, 0.175),
        (0.098,  0.032, 0.122),
    ]
    tr_r_rxy = [(0.125, 0.114), (0.144, 0.128), (0.126, 0.112), (0.092, 0.084), (0.040, 0.038)]
    mb.add_loft_tube("trouser_r", "harem_silk", tr_r_pts, tr_r_rxy, segs=10, rect=r_trous_r, smooth=True)

    # Ornate Carved Metallic Gold Ankle Cuffs + Green Feet + Grounded Gold Platform Wedge Sandals (Z=0.0!)
    # Left Foot (-X, stepping boldly forward!)
    mb.add_torus("anklet_l", "carved_gold", (-0.246, -0.054, 0.116), major_r=0.041, minor_r=0.014,
                 segs_u=8, segs_v=4, rect=next_sub("carved_gold"), scale_xyz=(1.0, 1.0, 1.35), smooth=True)
    mb.add_loft_tube("foot_l_skin", "orc_skin",
                     [(-0.246, -0.054, 0.118), (-0.250, -0.080, 0.072), (-0.254, -0.130, 0.048)],
                     [(0.034, 0.034), (0.040, 0.032), (0.044, 0.022)], segs=7, rect=next_sub("orc_skin"), smooth=True)
    mb.add_wedge_sandal("wedge_l", center_xy=(-0.252, -0.094), yaw_rad=math.radians(6.0),
                        width=0.104, len_back=0.068, len_front=0.098, h_heel=0.072, h_toe=0.036, rect=r_wedge_l)
    for gi, gx in enumerate((-0.026, 0.0, 0.026)):
        mb.add_sphere(f"gem_fl_{gi}", "amethyst_gem", (-0.254 + gx, -0.136, 0.064),
                      0.011, segs=5, rings=3, rect=next_sub("amethyst_gem"), smooth=True)

    # Right Foot (+X, planted flat at Z=0.000, angled gracefully outward-right!)
    mb.add_torus("anklet_r", "carved_gold", (0.098, 0.032, 0.120), major_r=0.039, minor_r=0.014,
                 segs_u=8, segs_v=4, rect=next_sub("carved_gold"), scale_xyz=(1.0, 1.0, 1.35), smooth=True)
    mb.add_loft_tube("foot_r_skin", "orc_skin",
                     [(0.098, 0.032, 0.122), (0.120,  0.002, 0.072), (0.156, -0.034, 0.048)],
                     [(0.033, 0.033), (0.038, 0.030), (0.042, 0.022)], segs=7, rect=next_sub("orc_skin"), smooth=True)
    mb.add_wedge_sandal("wedge_r", center_xy=(0.130, -0.004), yaw_rad=math.radians(-42.0),
                        width=0.100, len_back=0.066, len_front=0.096, h_heel=0.074, h_toe=0.036, rect=r_wedge_r)
    for gi, g_off in enumerate(((-0.018, -0.018), (0.0, 0.0), (0.018, 0.018))):
        mb.add_sphere(f"gem_fr_{gi}", "amethyst_gem", (0.162 + g_off[0], -0.038 + g_off[1], 0.064),
                      0.011, segs=5, rings=3, rect=next_sub("amethyst_gem"), smooth=True)

    assert sub_idx <= 40, f"Exceeded sub_rects grid: {sub_idx}"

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
# Procedural 4 x 1024x1024 PBR Couture Texture Painter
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


def _quilted_velvet(lu, lv, seed=10, freq_u=10.0, freq_v=10.0):
    """Deep rich royal-aubergine diamond-quilted couture velvet with crisp stitched channels!"""
    d1 = np.abs(np.sin(math.pi * (lu * freq_u + lv * freq_v)))
    d2 = np.abs(np.sin(math.pi * (lu * freq_u - lv * freq_v)))
    puff = np.minimum(d1, d2) ** 0.52  # crisp stitched dimple valleys & plump puffed diamonds!
    n_f = _smooth_noise_2d(lu, lv, seed=seed, freq_u=6.0, freq_v=6.0, octaves=3)
    deep_p = np.array([0.060, 0.016, 0.098], dtype=np.float32)
    rich_p = np.array([0.215, 0.070, 0.295], dtype=np.float32)
    col = deep_p[None, None, :] * (1.0 - puff[:, :, None]) + rich_p[None, None, :] * puff[:, :, None]
    col *= (0.86 + 0.24 * n_f[:, :, None])
    return col, puff, n_f


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.16, 0.06, 0.22], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.65
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    GOLD_LO = np.array([0.66, 0.48, 0.14], dtype=np.float32)
    GOLD_HI = np.array([0.98, 0.84, 0.36], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "orc_head":
            # === CONFIDENT OLIVE-EMERALD ORC MATRON FACE (golden eyes, dark eyeliner, smug grin!) ===
            n_s = _smooth_noise_2d(lu, lv, seed=11, freq_u=5.0, freq_v=5.0, octaves=3)
            sk_lo = np.array([0.185, 0.285, 0.175], dtype=np.float32)
            sk_hi = np.array([0.365, 0.495, 0.320], dtype=np.float32)
            col = sk_lo[None, None, :] * (1.0 - n_s[:, :, None]) + sk_hi[None, None, :] * n_s[:, :, None]

            # Subtle cheek warmth + nose bridge highlight
            cheek = (np.exp(-(((lu - 0.385) / 0.060) ** 2 + ((lv - 0.435) / 0.050) ** 2))
                     + np.exp(-(((lu - 0.615) / 0.060) ** 2 + ((lv - 0.435) / 0.050) ** 2)))
            col = col * (1.0 - 0.24 * cheek[:, :, None]) + np.array([0.50, 0.44, 0.32], dtype=np.float32)[None, None, :] * (0.24 * cheek[:, :, None])

            # Sculpted nose tip shadow & bridge highlight
            nose_hi = np.exp(-(((lu - 0.50) / 0.022) ** 2 + ((lv - 0.475) / 0.036) ** 2))
            col = np.clip(col + nose_hi[:, :, None] * 0.09, 0.0, 1.0)
            nostril = (np.exp(-(((lu - 0.484) / 0.010) ** 2 + ((lv - 0.442) / 0.008) ** 2))
                       + np.exp(-(((lu - 0.516) / 0.010) ** 2 + ((lv - 0.442) / 0.008) ** 2)))
            col = col * (1.0 - 0.55 * nostril[:, :, None])

            # Lush dark-teal hairline framing forehead, temples & back of head
            hair_top = np.clip((lv - 0.665 + 0.035 * np.cos((lu - 0.50) * 16.0)) / 0.055, 0.0, 1.0)
            hair_back = np.clip((np.abs(lu - 0.50) - 0.245) / 0.065, 0.0, 1.0)
            hm = np.maximum(hair_top, hair_back)
            col = col * (1.0 - hm[:, :, None]) + np.array([0.055, 0.115, 0.108], dtype=np.float32)[None, None, :] * hm[:, :, None]

            # Expressive Golden-Amber Catlike Eyes with crisp winged eyeliner, specular glint & arched brows!
            for side, ex in ((-1, 0.432), (1, 0.568)):
                d_eye = np.sqrt(((lu - ex) / 0.042) ** 2 + ((lv - 0.545) / 0.025) ** 2)
                liner = np.clip(1.0 - ((d_eye - 0.85) / 0.45) ** 2, 0.0, 1.0)
                col = col * (1.0 - 0.92 * liner[:, :, None]) + np.array([0.04, 0.05, 0.05], dtype=np.float32)[None, None, :] * (0.92 * liner[:, :, None])
                iris = np.clip(1.0 - (d_eye / 0.76) ** 3, 0.0, 1.0)
                col = col * (1.0 - iris[:, :, None]) + np.array([0.96, 0.78, 0.18], dtype=np.float32)[None, None, :] * iris[:, :, None]
                d_pup = np.sqrt(((lu - ex) / 0.015) ** 2 + ((lv - 0.545) / 0.016) ** 2)
                pup = np.clip(1.0 - d_pup ** 3, 0.0, 1.0)
                col = col * (1.0 - pup[:, :, None]) + np.array([0.04, 0.03, 0.03], dtype=np.float32)[None, None, :] * pup[:, :, None]
                # Crisp eye catchlight glint
                gl = np.exp(-(((lu - (ex - 0.009)) / 0.007) ** 2 + ((lv - 0.553) / 0.007) ** 2))
                col = np.clip(col + gl[:, :, None] * 0.92, 0.0, 1.0)
                # Expressive arched confident brow
                brow_y = 0.602 + 0.014 * np.cos((lu - ex) * 32.0) + 0.008 * side * (lu - ex)
                d_br = np.abs(lv - brow_y) / 0.013
                br_m = np.clip(1.0 - d_br ** 2, 0.0, 1.0) * (np.abs(lu - ex) < 0.050)
                col = col * (1.0 - 0.90 * br_m[:, :, None]) + np.array([0.04, 0.08, 0.07], dtype=np.float32)[None, None, :] * (0.90 * br_m[:, :, None])

            # Confident smug regal smile curve with subtle fuller lower lip shadow
            sm_y = 0.372 + 0.034 * (((lu - 0.50) / 0.095) ** 2)
            d_sm = np.abs(lv - sm_y) / 0.012
            sm_m = np.clip(1.0 - d_sm ** 2, 0.0, 1.0) * (np.abs(lu - 0.50) < 0.095)
            col = col * (1.0 - 0.85 * sm_m[:, :, None]) + np.array([0.10, 0.14, 0.10], dtype=np.float32)[None, None, :] * (0.85 * sm_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * n_s, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 + 0.12 * n_s, 0.38, 0.64)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=0.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "orc_skin":
            n_s = _smooth_noise_2d(lu, lv, seed=20 + idx, freq_u=4.0, freq_v=4.0, octaves=3)
            sk_lo = np.array([0.185, 0.285, 0.175], dtype=np.float32)
            sk_hi = np.array([0.365, 0.495, 0.320], dtype=np.float32)
            col = sk_lo[None, None, :] * (1.0 - n_s[:, :, None]) + sk_hi[None, None, :] * n_s[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * n_s, 0.82, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.50
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=0.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ivory_tusk":
            n_t = _smooth_noise_2d(lu, lv, seed=30 + idx, freq_u=4.0, freq_v=8.0, octaves=2)
            col = np.array([0.95, 0.92, 0.82], dtype=np.float32)[None, None, :] * (0.90 + 0.12 * n_t[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.26
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_braid":
            # === DEEP PINE-TEAL TWISTED BRAIDED LOCS ===
            twist = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + lv * 3.0))
            n_h = _smooth_noise_2d(lu, lv, seed=40 + idx, freq_u=16.0, freq_v=6.0, octaves=3)
            h_br = np.clip(0.65 * twist + 0.35 * n_h, 0.0, 1.0)
            h_lo = np.array([0.038, 0.082, 0.078], dtype=np.float32)
            h_hi = np.array([0.115, 0.210, 0.195], dtype=np.float32)
            col = h_lo[None, None, :] * (1.0 - h_br[:, :, None]) + h_hi[None, None, :] * h_br[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_br, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.64 - 0.18 * h_br, 0.42, 0.70)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(h_br, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("quilted_corset", "quilted_peplum", "quilted_sleeve", "quilted_collar"):
            # === COUTURE DIAMOND-QUILTED DARK-AUBERGINE VELVET WITH GLEAMING GOLD PIPING! ===
            freq = 12.0 if rect.role == "quilted_corset" else 9.0
            col, puff, n_f = _quilted_velvet(lu, lv, seed=60 + idx, freq_u=freq, freq_v=freq)
            gold_mask = np.zeros_like(lu, dtype=np.float32)

            if rect.role == "quilted_corset":
                # Sleek vertical metallic gold corset boning stays + sweetheart upper rim + waist piping!
                stays = (np.exp(-(((lv - 0.25) / 0.013) ** 2))
                         + np.exp(-(((lv - 0.38) / 0.011) ** 2))
                         + np.exp(-(((lv - 0.12) / 0.011) ** 2)))
                top_pip = np.exp(-(((lu - 0.70) / 0.020) ** 2))
                waist_pip = np.exp(-(((lu - 0.34) / 0.020) ** 2))
                gold_mask = np.clip(stays + top_pip + waist_pip, 0.0, 1.0)
            elif rect.role == "quilted_peplum":
                # Crisp gleaming metallic gold piping ONLY along the flared outer hem rim (not the bottom cap!)
                gold_mask = np.clip(np.exp(-(((lu - 0.29) / 0.022) ** 2)), 0.0, 1.0)
            elif rect.role == "quilted_collar":
                # Gleaming gold piping along the dramatic standing collar rim & edges!
                rim_top = np.exp(-(((lv - 0.94) / 0.032) ** 2))
                rim_edge = (lv >= 0.95) | (lu >= 0.96) | ((lu >= 0.46) & (lu <= 0.52))
                gold_mask = np.clip(rim_top + rim_edge.astype(np.float32), 0.0, 1.0)

            gold_c = GOLD_LO[None, None, :] * (1.0 - n_f[:, :, None]) + GOLD_HI[None, None, :] * n_f[:, :, None]
            col = col * (1.0 - gold_mask[:, :, None]) + gold_c * gold_mask[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * np.maximum(puff, gold_mask), 0.64, 1.0)
            # Plush matte dark velvet (roughness ~0.68-0.80) contrasting sharply with polished metallic gold (0.22)!
            orm[y0:y1, x0:x1, 1] = np.clip((0.78 - 0.12 * puff) * (1.0 - gold_mask) + 0.22 * gold_mask, 0.20, 0.84)
            orm[y0:y1, x0:x1, 2] = np.clip(0.04 * (1.0 - gold_mask) + 0.90 * gold_mask, 0.04, 0.92)
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(0.75 * puff + 0.25 * gold_mask, 0.0, 1.0), strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "harem_silk":
            # === SMOKY ROSE-PLUM / DUSTY ORCHID BILLOWING SILK CHIFFON HAREM TROUSERS (OPAQUE!) ===
            # Distinctly lighter & warmer smoky mauve than the dark aubergine velvet bodice!
            n_s = _smooth_noise_2d(lu, lv, seed=110 + idx, freq_u=3.0, freq_v=7.0, octaves=4)
            drape = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 7.0 + 0.55 * n_s + 0.35 * lu))
            silk_lo = np.array([0.285, 0.128, 0.335], dtype=np.float32)
            silk_hi = np.array([0.605, 0.345, 0.625], dtype=np.float32)
            col = silk_lo[None, None, :] * (1.0 - drape[:, :, None]) + silk_hi[None, None, :] * drape[:, :, None]
            # Subtle warm rose-peach sheen proxy for chiffon translucency over skin in mid-thigh!
            warm_band = np.exp(-(((lu - 0.45) / 0.28) ** 2))
            col = col * (1.0 - 0.14 * warm_band[:, :, None]) + np.array([0.66, 0.42, 0.56], dtype=np.float32)[None, None, :] * (0.14 * warm_band[:, :, None])
            col = col * (0.90 + 0.16 * n_s[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * drape, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.12 * drape, 0.32, 0.56)  # luminous silky sheen!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.7 * drape + 0.3 * n_s, strength=2.0)
            emi[y0:y1, x0:x1] = np.clip(col * 0.035, 0.0, 0.05)

        elif rect.role == "carved_gold":
            # === CHUNKY ENGRAVED & HAMMERED ANTIQUE METALLIC GOLD (rings, bracers, anklets, wedges!) ===
            filigree = 0.5 + 0.32 * np.sin(2.0 * math.pi * lu * 12.0) * np.cos(2.0 * math.pi * lv * 6.0) + 0.18 * np.cos(2.0 * math.pi * (lu * 6.0 + lv * 6.0))
            n_g = _smooth_noise_2d(lu, lv, seed=150 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=3)
            h_g = np.clip(0.60 * filigree + 0.40 * n_g, 0.0, 1.0)
            col = GOLD_LO[None, None, :] * (1.0 - h_g[:, :, None]) + GOLD_HI[None, None, :] * h_g[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h_g, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.12 * h_g, 0.16, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.90  # rich gleaming metallic brass/gold!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_g, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "arcane_violet":
            # === LUMINOUS VIOLET ARCANE RING HALO (glowing lavender-white core!) ===
            core = np.exp(-(((lv - 0.50) / 0.24) ** 2))
            base = np.array([0.58, 0.16, 1.00], dtype=np.float32)
            hot  = np.array([0.98, 0.90, 1.00], dtype=np.float32)
            col = base[None, None, :] * (1.0 - core[:, :, None]) + hot[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.10
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.98, 0.0, 1.0)

        elif rect.role == "amethyst_gem":
            # === SPARKLING AMETHYST CABOCHON JEWEL GEMS (sandals & finger rings!) ===
            d_c = np.sqrt(((lu - 0.50) / 0.38) ** 2 + ((lv - 0.50) / 0.38) ** 2)
            core = np.clip(1.0 - d_c, 0.0, 1.0)
            col = np.array([0.36, 0.06, 0.58], dtype=np.float32)[None, None, :] * (1.0 - core[:, :, None]) + np.array([0.84, 0.42, 1.00], dtype=np.float32)[None, None, :] * core[:, :, None]
            glint = np.exp(-(((lu - 0.42) / 0.08) ** 2 + ((lv - 0.58) / 0.08) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.90, 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.12
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.25, 0.0, 0.35)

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
# Single OPAQUE PBR Material (M_RingMatron)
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
    bsdf.inputs["Emission Strength"].default_value = 2.15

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

    world = bpy.data.worlds.new("RingMatron_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.42, 0.48, 1.0)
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
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.96, 0.95, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.90), t, 130.0, 1.7, (1.0, 0.96, 0.98))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="ring_matron_proof_"))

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

    im_3q = render_view("matched_3q", (-0.42, -1.74, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    im_front = render_view("front", (0.0, -1.80, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    im_back_3q = render_view("side_back", (-1.18, 1.40, 0.58), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 11,834t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "ring_matron":
            orig_obj = o
            orig_obj.name = "orig_ring_matron"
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
    X_SEP = 0.56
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 16, 38), outline=(212, 170, 74))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (ring_matron.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 16, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 22, 54))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 172, 76), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Contessa Ballast (ring_matron, Gallery #74, Runway) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(210, 198, 224), font=f_sub)

    row_meta = [
        ("COLOR", (94, 42, 134), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 244, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 28, 58))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 238, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(124, 92, 148), width=1)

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

    print("[1/6] Building clean low-poly Contessa Ballast (ring_matron) mesh...")
    obj, atlas, shells_info = build_ring_matron_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 PBR couture purple-velvet, gold & arcane textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 ring_matron.glb...")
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
        "gallery_id": 74,
        "collection": "Runway",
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
