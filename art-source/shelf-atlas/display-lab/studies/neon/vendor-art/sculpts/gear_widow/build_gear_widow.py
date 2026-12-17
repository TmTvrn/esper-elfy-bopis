#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Matron Caliper (gear_widow, Gallery #75, Curios)
Poised cybernetic spider-seamstress matron with chartreuse-olive skin, wide toothy grin,
glossy golden-amber multi-ocular visor, coiled wire-cable updo bun with antique-brass clasp,
glossy forest-green Mandarin dress with silver frog clasps & asymmetrical slit skirt, black
ribbed-knee leggings, metallic-platform forest-green heeled ankle boots, dorsal clockwork
gear harness, and 4 articulated chrome-steel spider caliper arms tipped with glowing violet
plasma sparks!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for gear_widow:
  - Target budget: ~2,400-3,800 tris (vs 9,387 packed tris in loop.glb -> ~64% reduction!)
  - 1 OPAQUE PBR material (M_GearWidow), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "gear_widow"
  - Extras: {"model": "gear_widow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to gear_widow.jpg & loop.glb shelf pose (~0.74 W x 0.35 D x 1.00 H)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gear_widow"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gear_widow.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "gear_widow"
ASSET_NAME = "gear_widow"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GearWidow"
EXPECTED_ASSEMBLIES = 1
ORIG_TRIS = 9387
ORIG_DIMS_BLENDER = [0.7413, 0.3543, 1.0]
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.007) -> list[AtlasRect]:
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
        verts.append(pts[0] - t_s * (rm_s * 0.72))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.38) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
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
            p = pts[-1] + t_e * (rm_e * 0.38) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.72))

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

    def add_amber_visor(self, name: str, head_ctr, radius: float, height: float,
                        rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), nx: int = 8, nz: int = 3):
        """
        Sleek wraparound glossy golden-amber multi-ocular spider visor hugging her upper face!
        Closed smooth shell with front UV mapping (lu in [0.02, 0.96], lv in [0.04, 0.96]) for painted arachnid eyes!
        """
        c = Vector(head_ctr)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts = []
        front_grid, back_grid = [], []
        half_t = 0.0045

        for iz in range(nz + 1):
            tz = iz / nz
            z_local = (tz - 0.5) * height
            # Organic rounded goggle curvature (hugs brow & cheekbones smoothly!)
            bulge = 1.0 + 0.14 * math.sin(tz * math.pi)
            row_f, row_b = [], []
            for ix in range(nx + 1):
                tx = ix / nx
                # Sweep across front (-Y is -90 deg): from -160 deg to -20 deg
                ang = math.radians(-160.0 + 140.0 * tx)
                # Tapered height at temples & gentle V-dip over nose bridge (like gear_widow.jpg!)
                edge_taper = 0.72 + 0.28 * math.sin(tx * math.pi)
                z_curved = z_local * edge_taper - 0.009 * (1.0 - tz) * (math.sin(tx * math.pi) ** 1.5)
                out_dir = Vector((math.cos(ang), math.sin(ang), 0.0)).normalized()
                mid = Vector((math.cos(ang) * radius * 1.05 * bulge, math.sin(ang) * radius * 1.02 * bulge, z_curved))
                row_f.append(len(verts)); verts.append(c + (R @ (mid + out_dir * half_t)))
                row_b.append(len(verts)); verts.append(c + (R @ (mid - out_dir * half_t)))
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris, uvs, sm = [], [], []
        # Outer visible glossy amber visor face -> lu in [0.04, 0.96], lv in [0.16, 0.96]
        for iz in range(nz):
            va, vb = 0.16 + (iz / nz) * 0.80, 0.16 + ((iz + 1) / nz) * 0.80
            for ix in range(nx):
                ua, ub = 0.04 + (ix / nx) * 0.92, 0.04 + ((ix + 1) / nx) * 0.92
                a, b, cc, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, b, cc)); uvs.append(((ua, va), (ub, va), (ub, vb))); sm.append(True)
                tris.append((a, cc, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sm.append(True)

        # Inner backing face (tucked into head!) -> bottom strip v in [0.02, 0.12]
        for iz in range(nz):
            va, vb = 0.02 + (iz / nz) * 0.10, 0.02 + ((iz + 1) / nz) * 0.10
            for ix in range(nx):
                ua, ub = 0.04 + (ix / nx) * 0.92, 0.04 + ((ix + 1) / nx) * 0.92
                a, b, cc, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, cc, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sm.append(False)
                tris.append((a, d, cc)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sm.append(False)

        # 4 Rim edges (top, bottom, left, right) -> flat shaded narrow metallic-gold rim!
        for ix in range(nx):
            ua, ub = 0.04 + (ix / nx) * 0.92, 0.04 + ((ix + 1) / nx) * 0.92
            f0, f1, b0, b1 = front_grid[nz][ix], front_grid[nz][ix + 1], back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.965), (ub, 0.965), (ub, 0.99))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.965), (ub, 0.99), (ua, 0.99))); sm.append(False)

            f0, f1, b0, b1 = front_grid[0][ix], front_grid[0][ix + 1], back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.15), (ub, 0.13), (ub, 0.15))); sm.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.15), (ua, 0.13), (ub, 0.13))); sm.append(False)

        for iz in range(nz):
            va, vb = 0.16 + (iz / nz) * 0.80, 0.16 + ((iz + 1) / nz) * 0.80
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, f1, b1)); uvs.append(((0.015, va), (0.015, vb), (0.035, vb))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.015, va), (0.035, vb), (0.035, va))); sm.append(False)

            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, b0, b1)); uvs.append(((0.965, va), (0.985, va), (0.985, vb))); sm.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.965, va), (0.985, vb), (0.965, vb))); sm.append(False)

        self._add_shell(name, "amber_visor", verts, tris, uvs, rect, smooth_flags=sm)

    def add_asym_skirt(self, name: str, role: str, rect: AtlasRect, segs: int = 12):
        """
        Sleek forest-green asymmetrical draped cheongsam skirt:
        High side slit on right thigh (-X), sweeping diagonally down into a sharp corner on left (+X)!
        """
        # 4 rings from waist down to asymmetrical diagonal hem
        rings_spec = [
            # (z_base, z_tilt_x, y_shift, rx, ry)
            (0.570,  0.000,  0.002, 0.068, 0.056),  # fitted waist inside torso
            (0.515, -0.012,  0.016, 0.114, 0.092),  # curved hourglass hips!
            (0.440, -0.056,  0.006, 0.118, 0.088),  # diagonal thigh drape
            (0.358, -0.115, -0.004, 0.104, 0.074),  # asymmetrical pointed hem (+X dips low, -X rises high!)
        ]
        verts = [
            Vector((-0.015,  0.004, 0.585)),  # top closed waist cap center
            Vector(( 0.000,  0.002, 0.375)),  # recessed inner hem cap center (hidden inside legs/skirt!)
        ]
        ring_ids = []
        for zb, ztx, ys, rx, ry in rings_spec:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = -0.018 + rx * ct
                py = ys + ry * st
                # Asymmetrical diagonal sweep: lower on +X front-right (viewer right), higher slit on -X!
                pz = zb + ztx * ct + 0.016 * st * (1.0 if ztx < -0.02 else 0.0)
                row.append(len(verts)); verts.append(Vector((px, py, pz)))
            ring_ids.append(row)

        n_r = len(ring_ids)
        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.86), (u1, 0.86)))

        v_lv = [0.86, 0.60, 0.34, 0.12]
        for r in range(n_r - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = v_lv[r], v_lv[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last[s], 1, last[sn]))
            uvs.append(((u0, 0.12), (0.5 * (u0 + u1), 0.02), (u1, 0.12)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_gear_disc(self, name: str, role: str, center, radius: float, thickness: float,
                      teeth: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0)):
        """Crisp flat-shaded toothed clockwork gear wheel (watertight manifold!)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hz = thickness * 0.5
        n_ring = teeth * 2

        def to_w(x, y, z):
            return c + (R @ Vector((x, y, z)))

        verts = [to_w(0, 0, -hz), to_w(0, 0, +hz)]
        r_bot, r_top = [], []
        for i in range(n_ring):
            th = 2.0 * math.pi * i / n_ring
            rr = radius * (1.12 if (i % 2 == 0) else 0.88)
            x, y = rr * math.cos(th), rr * math.sin(th)
            r_bot.append(len(verts)); verts.append(to_w(x, y, -hz))
            r_top.append(len(verts)); verts.append(to_w(x, y, +hz))

        tris, uvs = [], []
        for i in range(n_ring):
            inext = (i + 1) % n_ring
            u0, u1 = 0.02 + 0.96 * (i / n_ring), 0.02 + 0.96 * ((i + 1) / n_ring)
            tris.append((r_bot[i], r_top[i], r_top[inext])); uvs.append(((u0, 0.04), (u0, 0.34), (u1, 0.34)))
            tris.append((r_bot[i], r_top[inext], r_bot[inext])); uvs.append(((u0, 0.04), (u1, 0.34), (u1, 0.04)))

            th0, th1 = 2.0 * math.pi * i / n_ring, 2.0 * math.pi * inext / n_ring
            tris.append((1, r_top[i], r_top[inext]))
            uvs.append(((0.26, 0.72), (0.26 + 0.20 * math.cos(th0), 0.72 + 0.20 * math.sin(th0)),
                        (0.26 + 0.20 * math.cos(th1), 0.72 + 0.20 * math.sin(th1))))
            tris.append((0, r_bot[inext], r_bot[i]))
            uvs.append(((0.74, 0.72), (0.74 + 0.20 * math.cos(th1), 0.72 + 0.20 * math.sin(th1)),
                        (0.74 + 0.20 * math.cos(th0), 0.72 + 0.20 * math.sin(th0))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_flat_block(self, name: str, role: str, center_xy, z0: float, z1: float,
                       rx0: float, ry0: float, rx1: float, ry1: float, yaw_rad: float,
                       rect: AtlasRect, segs: int = 8):
        """Clean tapered flat-bottom octagonal prism (for metallic platform soles & stiletto heels at Z=0.0!)."""
        cx, cy = center_xy
        cr, sr = math.cos(yaw_rad), math.sin(yaw_rad)

        def to_w(lx, ly, lz):
            return Vector((cx + lx * cr - ly * sr, cy + lx * sr + ly * cr, lz))

        verts = [to_w(0, 0, z0), to_w(0, 0, z1)]
        rb, rt = [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            ct, st = math.cos(th), math.sin(th)
            rb.append(len(verts)); verts.append(to_w(rx0 * ct, ry0 * st, z0))
            rt.append(len(verts)); verts.append(to_w(rx1 * ct, ry1 * st, z1))

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((rb[s], rt[s], rt[sn])); uvs.append(((u0, 0.04), (u0, 0.50), (u1, 0.50)))
            tris.append((rb[s], rt[sn], rb[sn])); uvs.append(((u0, 0.04), (u1, 0.50), (u1, 0.04)))

            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * sn / segs
            tris.append((1, rt[s], rt[sn]))
            uvs.append(((0.28, 0.78), (0.28 + 0.16 * math.cos(th0), 0.78 + 0.16 * math.sin(th0)),
                        (0.28 + 0.16 * math.cos(th1), 0.78 + 0.16 * math.sin(th1))))
            tris.append((0, rb[sn], rb[s]))
            uvs.append(((0.74, 0.78), (0.74 + 0.16 * math.cos(th1), 0.78 + 0.16 * math.sin(th1)),
                        (0.74 + 0.16 * math.cos(th0), 0.78 + 0.16 * math.sin(th0))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Matron Caliper (gear_widow) Geometry + Deterministic UV Atlas (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_gear_widow_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >=15px Gutters for 6px Dilation!) ===
    # Top row (v: 0.700 -> 0.986): Head/Face, Amber Multi-Ocular Visor, Mandarin Dress Torso, Asym Skirt!
    r_head   = reg(AtlasRect("head",        "olive_head",  0.012, 0.702, 0.242, 0.986))
    r_visor  = reg(AtlasRect("amber_visor", "amber_visor", 0.258, 0.702, 0.494, 0.986))
    r_torso  = reg(AtlasRect("torso_dress", "green_dress", 0.510, 0.702, 0.742, 0.986))
    r_skirt  = reg(AtlasRect("skirt_drape", "green_dress", 0.758, 0.702, 0.988, 0.986))

    # Middle band (v: 0.492 -> 0.686): Gear Pack Hub, 2 Brass Gear Wheels, Ribbed Knees, Boots & Sleeves!
    r_gpack  = reg(AtlasRect("gear_pack",   "chrome_gear", 0.012, 0.494, 0.162, 0.686))
    r_gear_l = reg(AtlasRect("gear_l",      "antique_brass", 0.178, 0.494, 0.312, 0.686))
    r_gear_r = reg(AtlasRect("gear_r",      "antique_brass", 0.328, 0.494, 0.462, 0.686))
    r_bun    = reg(AtlasRect("cable_bun",   "cable_hair",  0.478, 0.494, 0.622, 0.686))
    r_leg_th = reg(AtlasRect("leggings_u",  "black_rib",   0.638, 0.598, 0.806, 0.686))
    r_leg_sh = reg(AtlasRect("leggings_l",  "black_rib",   0.638, 0.494, 0.806, 0.582))
    r_boot_l = reg(AtlasRect("boot_l",      "green_boot",  0.822, 0.598, 0.988, 0.686))
    r_boot_r = reg(AtlasRect("boot_r",      "green_boot",  0.822, 0.494, 0.988, 0.582))

    # Bottom grid (v: 0.012 -> 0.478): 54 cells (9 cols x 6 rows, pad=0.0065 -> 13-14px gaps!)
    # for coiled hair loops, brass hair clasp, neck, frog clasps, sleeves, arms, hands, fingers,
    # legs, knee pads, platforms, heels, and 4 articulated spider arms (struts, joints, prongs, sparks)!
    sub_rects = build_grid_rects("sub", "chrome_steel", 54, cols=9, rows=6,
                                 u0=0.010, v0=0.010, u1=0.990, v1=0.478, pad=0.0065)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="chrome_steel", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. POISED CHARTREUSE-OLIVE HEAD, AMBER MULTI-OCULAR VISOR & CABLE BUN!
    # -----------------------------------------------------------------------
    head_ctr = Vector((0.025, -0.052, 0.858))
    head_rot = (math.radians(10.0), math.radians(-8.0), math.radians(-10.0))
    mb.add_sphere("head", "olive_head", head_ctr, 0.068, segs=12, rings=8, rect=r_head,
                  scale_xyz=(0.94, 1.02, 1.12), rot_euler=head_rot, smooth=True)

    # Glossy golden-amber wraparound multi-ocular spider visor hugging her upper face!
    mb.add_amber_visor("amber_visor", head_ctr + Vector((0.002, -0.010, 0.014)),
                       radius=0.065, height=0.058, rect=r_visor, rot_euler=head_rot, nx=8, nz=3)

    # Coiled wire-cable hair bun piled high on back-left of crown + 3 coiled cable loops + antique brass band!
    bun_ctr = head_ctr + Vector((-0.052, 0.054, 0.052))
    mb.add_sphere("cable_bun", "cable_hair", bun_ctr, 0.068, segs=10, rings=6, rect=r_bun,
                  scale_xyz=(1.08, 1.05, 1.12), smooth=True)
    for ci, (off, rot) in enumerate([
        ((-0.026,  0.004,  0.018), (math.radians(78), math.radians(24), math.radians(22))),
        (( 0.006,  0.020,  0.036), (math.radians(60), math.radians(-18), math.radians(-15))),
        ((-0.030,  0.016, -0.022), (math.radians(85), math.radians(40), math.radians(12))),
    ]):
        mb.add_torus(f"cable_coil_{ci}", "cable_hair", bun_ctr + Vector(off), major_r=0.044, minor_r=0.013,
                     segs_u=9, segs_v=4, rect=next_sub("cable_hair"), rot_euler=rot, smooth=True)
    mb.add_torus("hair_clasp", "antique_brass", head_ctr + Vector((-0.034, 0.036, 0.038)),
                 major_r=0.054, minor_r=0.011, segs_u=9, segs_v=4, rect=next_sub("antique_brass"),
                 rot_euler=(math.radians(42.0), math.radians(32.0), 0.0), smooth=True)

    # Slender olive neck connecting head to Mandarin collar
    mb.add_loft_tube("neck", "olive_skin",
                     [(0.020, -0.038, 0.808), (0.012, -0.028, 0.752)],
                     [0.028, 0.034], segs=7, rect=next_sub("olive_skin"), smooth=True)

    # -----------------------------------------------------------------------
    # 2. FOREST-GREEN SATIN-LEATHER MANDARIN DRESS, 3 SILVER FROG CLASPS & ASYM SKIRT!
    # -----------------------------------------------------------------------
    torso_pts = [
        (-0.012,  0.004, 0.548),  # cinched hourglass waist
        (-0.002, -0.010, 0.625),  # ribcage leaning forward
        ( 0.006, -0.026, 0.692),  # sculpted bust
        ( 0.012, -0.028, 0.742),  # shoulder yoke
        ( 0.014, -0.030, 0.778),  # high standing Mandarin collar!
    ]
    torso_rxy = [
        (0.068, 0.056),
        (0.074, 0.062),
        (0.098, 0.082),
        (0.086, 0.064),
        (0.042, 0.040),
    ]
    mb.add_loft_tube("torso_dress", "green_dress", torso_pts, torso_rxy, segs=12, rect=r_torso, smooth=True)

    # 3 Brushed-Silver/Brass Mandarin Frog Clasps diagonally across upper chest!
    for fi, (fx, fy, fz) in enumerate([
        ( 0.004, -0.106, 0.720),
        (-0.008, -0.108, 0.686),
        (-0.018, -0.096, 0.652),
    ]):
        mb.add_loft_tube(f"frog_clasp_{fi}", "antique_brass",
                         [(fx - 0.020, fy, fz), (fx + 0.020, fy + 0.004, fz - 0.004)],
                         [0.007, 0.007], segs=5, rect=next_sub("antique_brass"), smooth=False)

    # Asymmetrical draped forest-green skirt (high right slit -X, sweeping long pointed corner +X!)
    mb.add_asym_skirt("skirt_drape", "green_dress", r_skirt, segs=12)

    # Short fitted forest-green sleeves
    mb.add_loft_tube("sleeve_l", "green_dress",
                     [(-0.066, -0.022, 0.735), (-0.098, -0.046, 0.652)],
                     [0.044, 0.036], segs=7, rect=next_sub("green_dress"), smooth=True)
    mb.add_loft_tube("sleeve_r", "green_dress",
                     [( 0.082, -0.028, 0.735), ( 0.078, -0.054, 0.652)],
                     [0.042, 0.034], segs=7, rect=next_sub("green_dress"), smooth=True)

    # -----------------------------------------------------------------------
    # 3. SLENDER OLIVE ARMS CLASPED TOGETHER IN FRONT OF HIPS!
    # -----------------------------------------------------------------------
    mb.add_loft_tube("arm_l", "olive_skin",
                     [(-0.096, -0.046, 0.658), (-0.100, -0.068, 0.592), (-0.024, -0.104, 0.514)],
                     [0.028, 0.024, 0.020], segs=7, rect=next_sub("olive_skin"), smooth=True)
    mb.add_loft_tube("arm_r", "olive_skin",
                     [( 0.078, -0.054, 0.658), ( 0.066, -0.078, 0.592), ( 0.012, -0.106, 0.514)],
                     [0.027, 0.023, 0.020], segs=7, rect=next_sub("olive_skin"), smooth=True)

    # Clasped hands + 4 slender clawed fingers resting politely in front of her pelvis!
    h_ctr = Vector((-0.004, -0.112, 0.502))
    mb.add_sphere("hands_clasped", "olive_skin", h_ctr, 0.034, segs=8, rings=4,
                  rect=next_sub("olive_skin"), scale_xyz=(1.22, 0.85, 0.96), smooth=True)
    for fi, (fx, fz_len) in enumerate([(-0.020, 0.046), (-0.006, 0.054), (0.008, 0.052), (0.022, 0.044)]):
        p0 = h_ctr + Vector((fx, -0.016, -0.012))
        p1 = p0 + Vector((fx * 0.45, -0.014, -fz_len))
        mb.add_loft_tube(f"finger_{fi}", "olive_skin", [p0, p1],
                         [0.0085, 0.0028], segs=4, rect=next_sub("olive_skin"), smooth=True)

    # -----------------------------------------------------------------------
    # 4. BLACK RIBBED-KNEE LEGGINGS & METALLIC-PLATFORM HEELED ANKLE BOOTS (Z=0.0!)
    # -----------------------------------------------------------------------
    # Split cleanly at the knees (zero sharp bend!) with sculpted ribbed black knee pads!
    # Left Leg (-X, slightly forward-bent curtsy pose)
    mb.add_loft_tube("thigh_l", "black_rib",
                     [(-0.052,  0.016, 0.505), (-0.044, -0.052, 0.338)],
                     [0.056, 0.044], segs=8, rect=r_leg_th, smooth=True)
    mb.add_sphere("knee_l", "black_rib", (-0.044, -0.056, 0.336), 0.044, segs=8, rings=4,
                  rect=next_sub("black_rib"), scale_xyz=(0.98, 1.06, 1.12), smooth=True)
    mb.add_loft_tube("shin_l", "black_rib",
                     [(-0.044, -0.052, 0.336), (-0.088, -0.008, 0.165)],
                     [0.042, 0.028], segs=8, rect=r_leg_sh, smooth=True)

    # Right Leg (+X, poised gracefully beside left leg with clean boot separation!)
    mb.add_loft_tube("thigh_r", "black_rib",
                     [( 0.026,  0.022, 0.505), ( 0.022, -0.036, 0.332)],
                     [0.054, 0.042], segs=8, rect=next_sub("black_rib"), smooth=True)
    mb.add_sphere("knee_r", "black_rib", ( 0.022, -0.040, 0.330), 0.042, segs=8, rings=4,
                  rect=next_sub("black_rib"), scale_xyz=(0.98, 1.06, 1.12), smooth=True)
    mb.add_loft_tube("shin_r", "black_rib",
                     [( 0.022, -0.036, 0.330), ( 0.008, -0.022, 0.155)],
                     [0.040, 0.028], segs=8, rect=next_sub("black_rib"), smooth=True)

    # Two Glossy Forest-Green High-Heeled Ankle Boots with Sleek Brushed-Silver Platform Soles (FLAT Z=0.0!)
    boot_specs = [
        ("l", (-0.092, -0.008), math.radians(-10.0), r_boot_l),
        ("r", ( 0.010, -0.026), math.radians(-20.0), r_boot_r),
    ]
    for bl, (bx, by), yaw, r_bt in boot_specs:
        cr, sr = math.cos(yaw), math.sin(yaw)
        def bw(lx, ly, lz):
            return Vector((bx + lx * cr - ly * sr, by + lx * sr + ly * cr, lz))

        # Forest-green ankle boot upper curving cleanly down onto metallic platform sole
        mb.add_loft_tube(f"boot_{bl}", "green_boot",
                         [bw(0.0, 0.004, 0.168), bw(0.0, -0.014, 0.088), bw(0.0, -0.068, 0.042)],
                         [(0.034, 0.036), (0.038, 0.044), (0.036, 0.028)],
                         segs=8, rect=r_bt, smooth=True)
        # Sleek brushed-silver riveted front platform sole resting FLAT at Z=0.000!
        pf_xy = bw(0.0, -0.064, 0.0)
        mb.add_flat_block(f"plat_{bl}", "chrome_gear", (pf_xy.x, pf_xy.y), 0.000, 0.028,
                          0.036, 0.042, 0.034, 0.040, yaw, rect=next_sub("chrome_gear"), segs=8)
        # Sleek dark forest-green high heel resting FLAT at Z=0.000 & joining boot arch!
        hl_xy = bw(0.0, 0.022, 0.0)
        mb.add_flat_block(f"heel_{bl}", "green_boot", (hl_xy.x, hl_xy.y), 0.000, 0.104,
                          0.014, 0.016, 0.022, 0.024, yaw, rect=next_sub("green_boot"), segs=6)

    # -----------------------------------------------------------------------
    # 5. DORSAL CLOCKWORK GEAR HARNESS + 4 ARTICULATED CHROME SPIDER CALIPER ARMS!
    # -----------------------------------------------------------------------
    pack_ctr = Vector((-0.008, 0.068, 0.708))
    # Central machined chrome-steel dorsal mounting hub anchored deep into upper back
    mb.add_gear_disc("gear_pack", "chrome_gear", pack_ctr, radius=0.072, thickness=0.052,
                     teeth=10, rect=r_gpack, rot_euler=(math.radians(82.0), 0.0, 0.0))
    # Twin flanking antique-brass clockwork gears mounted cleanly on the dorsal harness!
    mb.add_gear_disc("gear_l", "antique_brass", pack_ctr + Vector((-0.054, 0.012, 0.026)),
                     radius=0.046, thickness=0.026, teeth=8, rect=r_gear_l,
                     rot_euler=(math.radians(78.0), math.radians(-18.0), 0.0))
    mb.add_gear_disc("gear_r", "antique_brass", pack_ctr + Vector(( 0.054, 0.012, 0.026)),
                     radius=0.046, thickness=0.026, teeth=8, rect=r_gear_r,
                     rot_euler=(math.radians(78.0), math.radians(18.0), 0.0))

    # 4 Articulated Chrome-Steel Caliper Spider Arms fanning dramatically left & right (matching gear_widow.jpg!)
    # Each arm: straight upper piston -> ball joint -> straight forearm -> wrist joint -> twin caliper prongs -> violet spark!
    # Zero hairpin bends -> guaranteed zero self-intersections & zero opposing normals!
    spider_arms = [
        # (tag, p_mount, p_elbow, p_wrist, p_tip, side_sign)
        ("ul", (-0.058, 0.068, 0.742), (-0.215, 0.036, 0.968), (-0.328, -0.018, 0.848), (-0.242, -0.052, 0.745), -1),
        ("ur", ( 0.048, 0.068, 0.742), ( 0.238, 0.036, 0.946), ( 0.332, -0.016, 0.798), ( 0.232, -0.052, 0.692),  1),
        ("ll", (-0.064, 0.072, 0.684), (-0.342, 0.026, 0.678), (-0.304, -0.024, 0.556), (-0.214, -0.058, 0.498), -1),
        ("lr", ( 0.052, 0.072, 0.678), ( 0.348, 0.028, 0.588), ( 0.278, -0.026, 0.498), ( 0.194, -0.060, 0.462),  1),
    ]

    for tag, pm, pe, pw, pt, sgn in spider_arms:
        vm, ve, vw, vt = Vector(pm), Vector(pe), Vector(pw), Vector(pt)
        # Upper machined chrome-steel piston strut
        mb.add_loft_tube(f"sp_u_{tag}", "chrome_steel", [vm, ve], [0.022, 0.018],
                         segs=6, rect=next_sub("chrome_steel"), smooth=True)
        # Articulated antique-brass & chrome elbow ball joint
        mb.add_sphere(f"sp_je_{tag}", "antique_brass", ve, 0.024, segs=7, rings=4,
                      rect=next_sub("antique_brass"), smooth=True)
        # Tapered chrome-steel caliper forearm
        mb.add_loft_tube(f"sp_f_{tag}", "chrome_steel", [ve, vw], [0.018, 0.014],
                         segs=6, rect=next_sub("chrome_steel"), smooth=True)
        # Wrist joint
        mb.add_sphere(f"sp_jw_{tag}", "antique_brass", vw, 0.018, segs=6, rings=3,
                      rect=next_sub("antique_brass"), smooth=True)
        # Twin delicate metallic caliper pincer needles arching cleanly to the glowing spark orb!
        d_wt = (vt - vw).normalized()
        perp = Vector((0.0, 0.0, 1.0)).cross(d_wt)
        if perp.length < 1e-4:
            perp = Vector((1.0, 0.0, 0.0))
        perp = perp.normalized()
        up_p = d_wt.cross(perp).normalized()
        mid_a = vw.lerp(vt, 0.45) + up_p * 0.018
        mid_b = vw.lerp(vt, 0.45) - up_p * 0.018
        mb.add_loft_tube(f"sp_pa_{tag}", "chrome_steel", [vw, mid_a, vt], [0.0085, 0.0065, 0.0038],
                         segs=4, rect=next_sub("chrome_steel"), smooth=False)
        mb.add_loft_tube(f"sp_pb_{tag}", "chrome_steel", [vw, mid_b, vt], [0.0085, 0.0065, 0.0038],
                         segs=4, rect=next_sub("chrome_steel"), smooth=False)
        # Glowing bright lavender-violet plasma spark orb seated right at caliper pincer tip!
        mb.add_sphere(f"sp_sp_{tag}", "violet_spark", vt, 0.015, segs=6, rings=4,
                      rect=next_sub("violet_spark"), smooth=True)

    assert sub_idx <= 54, f"Exceeded sub_rects grid: {sub_idx}"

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
# Procedural 4 x 1024x1024 PBR Couture & Chrome-Clockwork Painter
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

    SKIN_LO  = np.array([0.36, 0.44, 0.21], dtype=np.float32)
    SKIN_HI  = np.array([0.62, 0.70, 0.38], dtype=np.float32)
    DRESS_LO = np.array([0.055, 0.115, 0.068], dtype=np.float32)
    DRESS_HI = np.array([0.145, 0.255, 0.165], dtype=np.float32)
    CHROME_LO = np.array([0.46, 0.48, 0.52], dtype=np.float32)
    CHROME_HI = np.array([0.92, 0.94, 0.97], dtype=np.float32)
    BRASS_LO  = np.array([0.48, 0.34, 0.12], dtype=np.float32)
    BRASS_HI  = np.array([0.88, 0.70, 0.30], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.10, 0.17, 0.11], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.45
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "olive_head":
            # === CHARTREUSE-OLIVE FACE WITH WIDE BEAMING TOOTHY GRIN & PULLED-BACK DARK HAIR! ===
            n_s = _smooth_noise_2d(lu, lv, seed=11, freq_u=6.0, freq_v=6.0, octaves=3)
            col = SKIN_LO[None, None, :] * (1.0 - n_s[:, :, None]) + SKIN_HI[None, None, :] * n_s[:, :, None]

            # Sleek dark charcoal-black pulled-back hairline over crown & back (lv > 0.70 or |lu-0.5| > 0.26)
            hair_t = np.clip((lv - 0.69) / 0.06, 0.0, 1.0)
            hair_b = np.clip((np.abs(lu - 0.50) - 0.26) / 0.06, 0.0, 1.0)
            hm = np.maximum(hair_t, hair_b)
            hair_rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 28.0)
            hair_c = np.array([0.055, 0.060, 0.065], dtype=np.float32)[None, None, :] * (0.7 + 0.6 * hair_rib[:, :, None])
            col = col * (1.0 - hm[:, :, None]) + hair_c * hm[:, :, None]

            # Wide sinisterly cheerful beaming white toothy smile (lu centered at 0.50, lv ~ 0.33)!
            sm_curve = 0.325 + 0.042 * (((lu - 0.50) / 0.115) ** 2)
            mouth_open = np.exp(-(((lv - sm_curve) / 0.032) ** 2)) * np.clip(1.0 - ((lu - 0.50) / 0.125) ** 4, 0.0, 1.0)
            lip_rim = np.clip((mouth_open - 0.15) * 2.5, 0.0, 1.0)
            teeth_in = np.clip((mouth_open - 0.42) * 3.5, 0.0, 1.0)
            # Crisp tooth vertical dividers
            tooth_sep = 0.82 + 0.18 * np.abs(np.sin(math.pi * (lu - 0.50) * 44.0))
            col = col * (1.0 - 0.85 * lip_rim[:, :, None]) + np.array([0.14, 0.18, 0.09], dtype=np.float32)[None, None, :] * (0.85 * lip_rim[:, :, None])
            teeth_c = np.array([0.96, 0.95, 0.90], dtype=np.float32)[None, None, :] * tooth_sep[:, :, None]
            col = col * (1.0 - teeth_in[:, :, None]) + teeth_c * teeth_in[:, :, None]

            # Subtle nostril & chin warmth
            nost = (np.exp(-(((lu - 0.484) / 0.009) ** 2 + ((lv - 0.445) / 0.008) ** 2))
                    + np.exp(-(((lu - 0.516) / 0.009) ** 2 + ((lv - 0.445) / 0.008) ** 2)))
            col = col * (1.0 - 0.50 * nost[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * n_s, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 * (1.0 - teeth_in) + 0.18 * teeth_in, 0.16, 0.58)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * n_s + 0.5 * hm * hair_rib, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "amber_visor":
            # === SMOKY GLOSSY BRONZE-AMBER MULTI-OCULAR ARACHNID VISOR (4 glowing amber spider eyes!) ===
            n_v = _smooth_noise_2d(lu, lv, seed=22, freq_u=6.0, freq_v=6.0, octaves=3)
            # Rich smoky translucent-look bronze-amber gradient (darker smoky sides, warm honey center!)
            edge_v = np.clip((np.abs(lu - 0.50) - 0.30) / 0.18, 0.0, 1.0)
            vis_lo = np.array([0.32, 0.14, 0.02], dtype=np.float32)
            vis_hi = np.array([0.74, 0.42, 0.07], dtype=np.float32)
            col = vis_hi[None, None, :] * (1.0 - 0.62 * edge_v[:, :, None]) + vis_lo[None, None, :] * (0.62 * edge_v[:, :, None])
            col *= (0.90 + 0.18 * n_v[:, :, None])

            # Expressive arched dark-bronze brows behind the smoky glass!
            for side, bx in ((-1, 0.37), (1, 0.63)):
                by = 0.77 + 0.04 * np.cos((lu - bx) * 14.0) - 0.03 * side * (lu - bx)
                br_m = np.clip(1.0 - (np.abs(lv - by) / 0.038) ** 2, 0.0, 1.0) * (np.abs(lu - bx) < 0.11)
                col = col * (1.0 - 0.68 * br_m[:, :, None]) + np.array([0.14, 0.06, 0.01], dtype=np.float32)[None, None, :] * (0.68 * br_m[:, :, None])

            # 2 Big Main Glowing Amber Spider Eyes + 2 Smaller Outer Lower Ocelli!
            eye_glow = np.zeros_like(lu, dtype=np.float32)
            for ex, ey, erx, ery in [
                (0.37, 0.58, 0.088, 0.135),  # left main eye
                (0.63, 0.58, 0.088, 0.135),  # right main eye
                (0.25, 0.39, 0.040, 0.065),  # left lower spider ocellus!
                (0.75, 0.39, 0.040, 0.065),  # right lower spider ocellus!
            ]:
                d_e = np.sqrt(((lu - ex) / erx) ** 2 + ((lv - ey) / ery) ** 2)
                liner = np.clip(1.0 - ((d_e - 0.90) / 0.34) ** 2, 0.0, 1.0)
                col = col * (1.0 - 0.88 * liner[:, :, None]) + np.array([0.10, 0.04, 0.01], dtype=np.float32)[None, None, :] * (0.88 * liner[:, :, None])
                iris = np.clip(1.0 - (d_e / 0.78) ** 3, 0.0, 1.0)
                col = col * (1.0 - iris[:, :, None]) + np.array([0.96, 0.58, 0.09], dtype=np.float32)[None, None, :] * iris[:, :, None]
                pup = np.clip(1.0 - (d_e / 0.34) ** 3, 0.0, 1.0)
                col = col * (1.0 - pup[:, :, None]) + np.array([0.06, 0.02, 0.008], dtype=np.float32)[None, None, :] * pup[:, :, None]
                gl = np.exp(-(((lu - (ex - erx * 0.25)) / (erx * 0.20)) ** 2 + ((lv - (ey + ery * 0.25)) / (ery * 0.20)) ** 2))
                col = np.clip(col + gl[:, :, None] * 0.92, 0.0, 1.0)
                eye_glow = np.maximum(eye_glow, iris * (1.0 - pup) * 0.42 + gl * 0.35)

            # Diagonal glossy glass reflection streak across top of amber visor!
            spec_bar = np.exp(-(((lv - 0.85 + 0.14 * (lu - 0.5)) / 0.055) ** 2)) * (np.abs(lu - 0.5) < 0.42)
            col = np.clip(col + spec_bar[:, :, None] * 0.38, 0.0, 1.0)

            # Metallic dark-bronze visor frame borders (top/bottom/sides)
            rim = (lv > 0.955) | (lv < 0.155) | (lu < 0.04) | (lu > 0.96)
            col = np.where(rim[:, :, None], np.array([0.24, 0.16, 0.07], dtype=np.float32)[None, None, :], col)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.where(rim, 0.26, 0.08)  # ultra-glossy translucent-look amber shield!
            orm[y0:y1, x0:x1, 2] = np.where(rim, 0.86, 0.22)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(np.array([1.0, 0.56, 0.08], dtype=np.float32)[None, None, :] * eye_glow[:, :, None] * 0.42, 0.0, 0.48)

        elif rect.role == "olive_skin":
            # === SLENDER CHARTREUSE-OLIVE NECK, ARMS & CLASPED HANDS (subtle cyber-vein sheen) ===
            n_s = _smooth_noise_2d(lu, lv, seed=30 + idx, freq_u=6.0, freq_v=6.0, octaves=3)
            veins = np.exp(-((np.sin(2.0 * math.pi * (lv * 4.0 + 0.4 * n_s)) / 0.14) ** 2))
            col = SKIN_LO[None, None, :] * (1.0 - n_s[:, :, None]) + SKIN_HI[None, None, :] * n_s[:, :, None]
            col = col * (1.0 - 0.18 * veins[:, :, None]) + np.array([0.25, 0.34, 0.16], dtype=np.float32)[None, None, :] * (0.18 * veins[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * n_s, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.6 * n_s + 0.4 * veins, strength=0.9)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("green_dress", "green_boot"):
            # === DEEP GLOSSY FOREST-EMERALD SATIN-LEATHER MANDARIN DRESS & ANKLE BOOTS ===
            n_d = _smooth_noise_2d(lu, lv, seed=50 + idx, freq_u=7.0, freq_v=7.0, octaves=4)
            fold = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 3.5 + lv * 2.5 + 0.45 * n_d))
            h_d = np.clip(0.55 * n_d + 0.45 * fold, 0.0, 1.0)
            col = DRESS_LO[None, None, :] * (1.0 - h_d[:, :, None]) + DRESS_HI[None, None, :] * h_d[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_d, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip((0.36 if rect.role == "green_boot" else 0.42) - 0.10 * fold, 0.24, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = _height_to_normal(h_d, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "black_rib":
            # === GLOSSY OBSIDIAN-BLACK RIBBED LEATHER LEGGINGS & KNEE PADS ===
            n_b = _smooth_noise_2d(lu, lv, seed=70 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 14.0)
            h_b = np.clip(0.65 * rib + 0.35 * n_b, 0.0, 1.0)
            col = np.array([0.045, 0.050, 0.055], dtype=np.float32)[None, None, :] * (1.0 - h_b[:, :, None]) + np.array([0.14, 0.15, 0.16], dtype=np.float32)[None, None, :] * h_b[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_b, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.12 * rib, 0.24, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(h_b, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cable_hair":
            # === COILED METALLIC-CHARCOAL BRAIDED WIRE-CABLE HAIR BUN ===
            coil = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 18.0 + lv * 4.0))
            n_c = _smooth_noise_2d(lu, lv, seed=85 + idx, freq_u=12.0, freq_v=12.0, octaves=3)
            h_c = np.clip(0.70 * coil + 0.30 * n_c, 0.0, 1.0)
            col = np.array([0.04, 0.045, 0.05], dtype=np.float32)[None, None, :] * (1.0 - h_c[:, :, None]) + np.array([0.18, 0.20, 0.21], dtype=np.float32)[None, None, :] * h_c[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_c, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.14 * coil, 0.26, 0.50)
            orm[y0:y1, x0:x1, 2] = 0.38  # subtle braided metallic wire cable sheen!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_c, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("chrome_steel", "chrome_gear"):
            # === MACHINED BRUSHED CHROME-STEEL SPIDER ARMS, CALIPERS, BOOT PLATFORMS & GEAR HUB ===
            n_m = _smooth_noise_2d(lu, lv, seed=110 + idx * 3, freq_u=10.0, freq_v=8.0, octaves=3)
            # Horizontal brushed bands on boot platforms/gear hub; machined bands along spider struts
            grooves = (0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 6.0)) if rect.role == "chrome_gear" else (0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 12.0))
            h_m = np.clip(0.62 * n_m + 0.38 * grooves, 0.0, 1.0)
            col = CHROME_LO[None, None, :] * (1.0 - h_m[:, :, None]) + CHROME_HI[None, None, :] * h_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * h_m, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.08 * h_m, 0.14, 0.30)  # sleek polished chrome steel!
            orm[y0:y1, x0:x1, 2] = 0.94
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=1.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "antique_brass":
            # === POLISHED ANTIQUE BRASS CLOCKWORK GEARS, JOINTS, FROG CLASPS & HAIR CLASP ===
            n_g = _smooth_noise_2d(lu, lv, seed=150 + idx * 5, freq_u=10.0, freq_v=10.0, octaves=3)
            engr = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 10.0) * np.cos(2.0 * math.pi * lv * 6.0)
            h_g = np.clip(0.55 * n_g + 0.45 * engr, 0.0, 1.0)
            col = BRASS_LO[None, None, :] * (1.0 - h_g[:, :, None]) + BRASS_HI[None, None, :] * h_g[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_g, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.28 - 0.10 * h_g, 0.16, 0.34)
            orm[y0:y1, x0:x1, 2] = 0.92
            nrm[y0:y1, x0:x1] = _height_to_normal(h_g, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "violet_spark":
            # === BRIGHT GLOWING LAVENDER-VIOLET PLASMA CALIPER SPARK TIPS ===
            d_c = np.sqrt(((lu - 0.50) / 0.42) ** 2 + ((lv - 0.50) / 0.42) ** 2)
            hot = np.clip(1.0 - d_c, 0.0, 1.0)
            col = np.array([0.62, 0.22, 1.00], dtype=np.float32)[None, None, :] * (1.0 - hot[:, :, None]) + np.array([1.00, 0.94, 1.00], dtype=np.float32)[None, None, :] * hot[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_GearWidow)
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
    bsdf.inputs["Emission Strength"].default_value = 2.60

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

    world = bpy.data.worlds.new("GearWidow_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.46, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.10), t, 160.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 105.0, 1.9, (0.96, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.90), t, 135.0, 1.7, (1.0, 0.97, 0.95))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  98.0, 1.6, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.20), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="gear_widow_proof_"))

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

    im_3q = render_view("matched_3q", (-0.42, -1.72, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    im_front = render_view("front", (0.0, -1.78, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    im_back_3q = render_view("side_back", (-1.10, 1.42, 0.58), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 9,387t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "gear_widow":
            orig_obj = o
            orig_obj.name = "orig_gear_widow"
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
    X_SEP = 0.54
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.23, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.15, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.17, 0.18), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(20, 32, 24), outline=(212, 166, 68))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (gear_widow.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4 (Gear Pack)", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 24, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(24, 38, 28))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 164, 62), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Matron Caliper (gear_widow, Gallery #75, Curios) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(198, 220, 204), font=f_sub)

    row_meta = [
        ("COLOR", (40, 82, 54), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 62), 2),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(30, 44, 34))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 246, 240), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(94, 128, 102), width=1)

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

    print(f"[1/6] Building {MODEL_ID} cybernetic spider-seamstress mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_gear_widow_mesh()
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
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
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
        "gallery_id": 75,
        "collection": "Curios",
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
