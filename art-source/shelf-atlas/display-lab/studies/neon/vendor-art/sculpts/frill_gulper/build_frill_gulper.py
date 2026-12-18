#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Mirebelly (frill_gulper, Gallery #13, Cabinet)
Amphibious hexapod swamp-gulper beast with mottled mossy-ochre & bruised-plum wrinkled hide,
undulating fleshy pink-rose ruffled dorsal frill with pale-ochre wavy edges, 4 glossy pearly-
white bulbous eyes nestled in wrinkled brow hoods, huge vertical teardrop fanged gulper maw
lined with 12 curved ivory fangs & wet crimson gullet, and 6 sturdy horizontally-wrinkled
columnar legs planted flat on Z=0.0 with 3 blunt bone-ochre toenails each!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for frill_gulper:
  - Target budget: ~2,400-3,600 tris (vs 14,240 raw / 11,784 packed tris -> ~80% reduction!)
  - 1 OPAQUE PBR material (M_FrillGulper), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "frill_gulper"
  - Extras: {"model": "frill_gulper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0
  - Matches exact loop.glb shelf orientation (+62 deg 3/4 gallery pose -> ~1.00 W x 0.67 D x 0.85 H)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frill_gulper"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/frill_gulper.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "frill_gulper"
ASSET_NAME = "frill_gulper"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_FrillGulper"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 14240
ORIG_PACKED_TRIS = 11784
ORIG_DIMS_BLENDER = [1.0, 0.6666, 0.8542]
TEX_SIZE = 1024
# Matches gallery ref & loop.glb shelf-aisle orientation (~52 deg right of -Y so gaping vertical maw + full arched frill + 3 right legs all read!)
SHELF_YAW_DEG = 52.0


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >=13px Gutters for 6px Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0065) -> list[AtlasRect]:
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
# Mesh Primitive Builders (Watertight, Manifold, Verified Outward Cap Winding)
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

    def add_gulper_body(self, name: str, role: str, rect: AtlasRect, segs: int = 18):
        """
        Heavy hunched swamp-tardigrade barrel body with deep low-hanging sagged bog belly!
        Runs along Y (-Y front maw -> +Y rounded rump).
        UV layout: lu = 0..1 lengthwise (0=front maw -> 1=rump), lv = 0..1 around circumference (0.5=dorsal ridge)!
        """
        # Profile stations along Y: (y, z_ctr, rx, rz_top, rz_bot)
        # Front apex/station pulled cleanly behind maw_cavity so body NEVER pokes through the open vertical maw!
        stations = [
            (-0.372, 0.365, 0.205, 0.220, 0.215),  # broad puffy front cheek rim behind maw_cavity
            (-0.285, 0.392, 0.312, 0.282, 0.270),  # broad cheeks & heavy lower jowls
            (-0.165, 0.415, 0.362, 0.308, 0.290),  # massive front shoulder hump & sagged belly!
            ( 0.000, 0.415, 0.365, 0.310, 0.295),  # fullest heavy bog belly (z_bot ~ 0.120!)
            ( 0.165, 0.390, 0.330, 0.282, 0.262),  # mid-back taper
            ( 0.315, 0.352, 0.268, 0.236, 0.212),  # rear haunch
            ( 0.450, 0.306, 0.190, 0.170, 0.152),  # rounded bog rump
            ( 0.528, 0.278, 0.108, 0.098, 0.090),  # rump taper
        ]
        verts = [
            Vector((0.0, -0.392, 0.355)),  # front apex (cleanly sealed behind dark crimson maw_cavity!)
            Vector((0.0,  0.562, 0.274)),  # rear rump apex
        ]
        ring_ids = []
        for y, zc, rx, rzt, rzb in stations:
            row = []
            for s in range(segs):
                th = -math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                rz = rzt if st >= 0.0 else rzb
                px = rx * ct
                pz = zc + rz * st
                row.append(len(verts))
                verts.append(Vector((px, y, pz)))
            ring_ids.append(row)

        n_r = len(ring_ids)
        total_steps = n_r + 1
        tris, uvs = [], []
        u_r0 = 0.02 + 0.96 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            v0, v1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(n_r - 1):
            ua = 0.02 + 0.96 * ((r + 1) / total_steps)
            ub = 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                v0, v1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (n_r / total_steps)
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            v0, v1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last[s], last[sn], 1))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_wavy_dorsal_frill(self, name: str, rect: AtlasRect, ny: int = 20, nz: int = 3):
        """
        Signature fleshy undulating lettuce-like pink dorsal frill running along the arched spine!
        Smooth sinusoidal lobes with guaranteed curvature radius >> half_t -> ZERO self-crossings!
        """
        def spine_z(ty):
            y = -0.28 + 0.80 * ty
            z_base = 0.648 + 0.075 * math.sin(ty * math.pi * 0.92) - 0.258 * (ty ** 1.65)
            return y, z_base

        verts = []
        left_grid, right_grid = [], []

        for iz in range(nz + 1):
            tz = iz / nz  # 0 embedded in spine, 1 ruffled top edge!
            row_l, row_r = [], []
            for iy in range(ny + 1):
                ty = iy / ny
                y, zb = spine_z(ty)
                # Arching frill height: lush tall kelp-like crest over front/mid dorsal hump, sweeping to rump!
                h_env = math.sin(ty * math.pi) ** 0.48
                h_frill = 0.048 + 0.165 * h_env
                # Smooth fleshy mushroom/kelp ruffle waves (3.75 full waves -> gentle curvature, zero crossings!)
                wave_ph = ty * math.pi * 7.5
                z_scallop = 0.030 * tz * h_env * (0.5 + 0.5 * math.cos(wave_ph))
                z = zb - 0.042 * (1.0 - tz) + h_frill * tz + z_scallop

                amp = 0.048 * (tz ** 1.25) * (0.35 + 0.65 * h_env)
                x_mid = amp * math.sin(wave_ph)
                dxdty = amp * math.pi * 7.5 * math.cos(wave_ph)
                dydty = 0.80
                t_len = math.hypot(dxdty, dydty)
                nx_n = dydty / t_len
                ny_n = -dxdty / t_len
                half_t = 0.0115 * (1.0 - 0.22 * tz)

                p_mid = Vector((x_mid, y, z))
                off = Vector((nx_n * half_t, ny_n * half_t, 0.0))
                row_l.append(len(verts)); verts.append(p_mid - off)
                row_r.append(len(verts)); verts.append(p_mid + off)
            left_grid.append(row_l)
            right_grid.append(row_r)

        tris, uvs, sm = [], [], []
        for iz in range(nz):
            va, vb = 0.08 + (iz / nz) * 0.84, 0.08 + ((iz + 1) / nz) * 0.84
            for iy in range(ny):
                ua, ub = 0.02 + (iy / ny) * 0.44, 0.02 + ((iy + 1) / ny) * 0.44
                a, b, cc, d = left_grid[iz][iy], left_grid[iz][iy + 1], left_grid[iz + 1][iy + 1], left_grid[iz + 1][iy]
                tris.append((a, cc, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sm.append(True)
                tris.append((a, d, cc)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sm.append(True)

        for iz in range(nz):
            va, vb = 0.08 + (iz / nz) * 0.84, 0.08 + ((iz + 1) / nz) * 0.84
            for iy in range(ny):
                ua, ub = 0.52 + (iy / ny) * 0.44, 0.52 + ((iy + 1) / ny) * 0.44
                a, b, cc, d = right_grid[iz][iy], right_grid[iz][iy + 1], right_grid[iz + 1][iy + 1], right_grid[iz + 1][iy]
                tris.append((a, b, cc)); uvs.append(((ua, va), (ub, va), (ub, vb))); sm.append(True)
                tris.append((a, cc, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sm.append(True)

        for iy in range(ny):
            ua, ub = 0.02 + (iy / ny) * 0.44, 0.02 + ((iy + 1) / ny) * 0.44
            l0, l1, r0, r1 = left_grid[nz][iy], left_grid[nz][iy + 1], right_grid[nz][iy], right_grid[nz][iy + 1]
            tris.append((l0, r1, l1)); uvs.append(((ua, 0.95), (ub, 0.99), (ub, 0.95))); sm.append(False)
            tris.append((l0, r0, r1)); uvs.append(((ua, 0.95), (ua, 0.99), (ub, 0.99))); sm.append(False)

        for iy in range(ny):
            ua, ub = 0.02 + (iy / ny) * 0.44, 0.02 + ((iy + 1) / ny) * 0.44
            l0, l1, r0, r1 = left_grid[0][iy], left_grid[0][iy + 1], right_grid[0][iy], right_grid[0][iy + 1]
            tris.append((l0, l1, r1)); uvs.append(((ua, 0.05), (ub, 0.05), (ub, 0.01))); sm.append(False)
            tris.append((l0, r1, r0)); uvs.append(((ua, 0.05), (ub, 0.01), (ua, 0.01))); sm.append(False)

        for iz in range(nz):
            va, vb = 0.08 + (iz / nz) * 0.84, 0.08 + ((iz + 1) / nz) * 0.84
            l0, l1, r0, r1 = left_grid[iz][0], left_grid[iz + 1][0], right_grid[iz][0], right_grid[iz + 1][0]
            tris.append((l0, r0, r1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); sm.append(False)
            tris.append((l0, r1, l1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); sm.append(False)

            l0, l1, r0, r1 = left_grid[iz][ny], left_grid[iz + 1][ny], right_grid[iz][ny], right_grid[iz + 1][ny]
            tris.append((l0, l1, r1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); sm.append(False)
            tris.append((l0, r1, r0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); sm.append(False)

        self._add_shell(name, "pink_frill", verts, tris, uvs, rect, smooth_flags=sm)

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

    def add_swamp_foot(self, name: str, role: str, center_xy, radius_x: float, radius_y: float,
                       height: float, rect: AtlasRect, segs: int = 8):
        """
        Chunky cushioned elephantine swamp-gulper foot resting FLAT on Z = 0.000!
        Explicitly verifies outward-wound flat bottom cap normal = (0, 0, -1)!
        """
        cx, cy = center_xy
        verts = [
            Vector((cx, cy, 0.000)),   # bottom flat sole center (idx 0)
            Vector((cx, cy, height)),  # top ankle dome center (idx 1)
        ]
        r_bot, r_mid, r_top = [], [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            ct, st = math.cos(th), math.sin(th)
            r_bot.append(len(verts)); verts.append(Vector((cx + radius_x * 0.96 * ct, cy + radius_y * 0.96 * st, 0.000)))
            r_mid.append(len(verts)); verts.append(Vector((cx + radius_x * 1.04 * ct, cy + radius_y * 1.04 * st, height * 0.48)))
            r_top.append(len(verts)); verts.append(Vector((cx + radius_x * 0.78 * ct, cy + radius_y * 0.78 * st, height * 0.92)))

        tris, uvs, sm = [], [], []
        loops = [r_bot, r_mid, r_top]
        v_lv = [0.04, 0.34, 0.62]
        for k in range(2):
            ra, rb = loops[k], loops[k + 1]
            va, vb = v_lv[k], v_lv[k + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(True)

        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * sn / segs
            tris.append((1, r_top[s], r_top[sn]))
            uvs.append(((0.28, 0.82), (0.28 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0)),
                        (0.28 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1))))
            sm.append(True)
            tris.append((0, r_bot[sn], r_bot[s]))
            uvs.append(((0.74, 0.82), (0.74 + 0.14 * math.cos(th1), 0.82 + 0.14 * math.sin(th1)),
                        (0.74 + 0.14 * math.cos(th0), 0.82 + 0.14 * math.sin(th0))))
            sm.append(False)

        v0, v1, v2 = verts[0], verts[r_bot[1]], verts[r_bot[0]]
        n_bot = (v1 - v0).cross(v2 - v0)
        assert n_bot.z < 0.0, f"Foot {name} bottom cap normal not pointing -Z!"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Mirebelly (frill_gulper) Geometry + Deterministic UV Atlas (>=13px Gutters!)
# ---------------------------------------------------------------------------
def build_frill_gulper_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    r_body   = reg(AtlasRect("body",         "bog_body",    0.012, 0.652, 0.562, 0.986))
    r_frill  = reg(AtlasRect("dorsal_frill", "pink_frill",  0.580, 0.652, 0.988, 0.986))

    r_maw    = reg(AtlasRect("maw_rim",      "maw_flesh",   0.012, 0.450, 0.158, 0.634))
    r_gullet = reg(AtlasRect("maw_cavity",   "gullet_wet",  0.174, 0.548, 0.304, 0.634))
    r_tongue = reg(AtlasRect("maw_tongue",   "gullet_wet",  0.174, 0.450, 0.304, 0.534))
    r_legs = [
        reg(AtlasRect(f"leg_{i}", "bog_leg",
                      0.320 + (i % 3) * 0.224,
                      0.548 if i < 3 else 0.450,
                      0.320 + (i % 3) * 0.224 + 0.208,
                      0.634 if i < 3 else 0.534))
        for i in range(6)
    ]

    sub_rects = build_grid_rects("sub", "ivory_fang", 48, cols=8, rows=6,
                                 u0=0.010, v0=0.010, u1=0.990, v1=0.432, pad=0.0065)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="ivory_fang", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. HEAVY HUNCHED SWAMP-GULPER BARREL BODY (local -Y front -> +Y rump)
    # -----------------------------------------------------------------------
    mb.add_gulper_body("body", "bog_body", r_body, segs=18)

    # -----------------------------------------------------------------------
    # 2. SIGNATURE UNDULATING PINK-ROSE RUFFLED DORSAL FRILL!
    # -----------------------------------------------------------------------
    mb.add_wavy_dorsal_frill("dorsal_frill", r_frill, ny=20, nz=3)

    # -----------------------------------------------------------------------
    # 3. HUGE VERTICAL TEARDROP GULPER MAW, DEEP DARK GULLET & 12 CURVED FANGS!
    # -----------------------------------------------------------------------
    maw_ctr = Vector((0.0, -0.435, 0.332))
    # CRITICAL: rot_euler=(82 deg X) maps local Y -> world +Z! So scale_xyz=(0.68, 1.44, 0.86) creates
    # the HUGE TALL VERTICAL TEARDROP GULPER SLIT spanning from chin (z=0.07) to right beneath eyes (z=0.59)!
    mb.add_torus("maw_rim", "maw_flesh", maw_ctr, major_r=0.142, minor_r=0.042,
                 segs_u=16, segs_v=5, rect=r_maw,
                 rot_euler=(math.radians(82.0), 0.0, 0.0), scale_xyz=(0.68, 1.44, 0.86), smooth=True)
    # Deep glistening dark crimson-black inner throat cavity strictly IN FRONT of body's apex (-0.392)
    # and recessed cleanly behind maw_rim's front lip edge (-0.471) -> ZERO green body poking into mouth!
    mb.add_sphere("maw_cavity", "gullet_wet", Vector((0.0, -0.388, 0.334)), 0.142,
                  segs=10, rings=5, rect=r_gullet,
                  scale_xyz=(0.68, 0.36, 1.42), smooth=True)
    # Subtle wet fleshy dark-crimson inner gullet ridge/tongue recessed inside lower throat!
    mb.add_sphere("maw_tongue", "gullet_wet", Vector((0.0, -0.422, 0.278)), 0.052,
                  segs=8, rings=5, rect=r_tongue,
                  scale_xyz=(0.56, 0.45, 0.96), smooth=True)

    # 12 Razor-Sharp Curved Ivory Fangs (6 left lip, 6 right lip — solidly anchored in maw_rim & jutting across dark maw!)
    fang_z_vals = [0.495, 0.432, 0.366, 0.300, 0.236, 0.174]
    for side, s_lbl in ((-1, "l"), (1, "r")):
        for fi, fz in enumerate(fang_z_vals):
            t_v = (fz - maw_ctr.z) / 0.205
            w_lip = 0.096 * math.sqrt(max(0.22, 1.0 - t_v * t_v * 0.78))
            flen = 0.086 * (0.74 + 0.40 * (1.0 - t_v * t_v))
            fr = 0.0155 * (0.76 + 0.30 * (1.0 - t_v * t_v))
            # Anchor base solidly inside maw_rim lip wall (+0.014 outward into lip flesh) -> guaranteed contact!
            p_base = Vector((side * (w_lip + 0.014), -0.444 + abs(t_v) * 0.016, fz))
            p_tip = Vector((side * (w_lip - flen * 0.92), -0.484 + abs(t_v) * 0.014, fz - 0.010))
            mb.add_loft_tube(f"fang_{s_lbl}{fi}", "ivory_fang", [p_base, p_tip],
                             [fr, 0.0028], segs=4, rect=next_sub("ivory_fang"), smooth=True)

    # -----------------------------------------------------------------------
    # 4. FOUR GLOSSY PEARLY-WHITE BULBOUS EYES IN WRINKLED FLESHY EYE HOODS!
    # -----------------------------------------------------------------------
    for side, s_lbl in ((-1, "l"), (1, "r")):
        mb.add_sphere(f"eye_hood_{s_lbl}", "bog_hood", (side * 0.074, -0.352, 0.578), 0.068,
                      segs=8, rings=4, rect=next_sub("bog_hood"),
                      scale_xyz=(1.30, 0.96, 0.86), rot_euler=(0.0, side * math.radians(18.0), 0.0), smooth=True)
        mb.add_sphere(f"eye_in_{s_lbl}", "pearl_eye", (side * 0.044, -0.406, 0.592), 0.029,
                      segs=8, rings=4, rect=next_sub("pearl_eye"), smooth=True)
        mb.add_sphere(f"eye_out_{s_lbl}", "pearl_eye", (side * 0.102, -0.386, 0.564), 0.025,
                      segs=8, rings=4, rect=next_sub("pearl_eye"), smooth=True)

    # -----------------------------------------------------------------------
    # 5. SIX STOUT WRINKLED ELEPHANTINE LEGS & FLAT 3-CLAWED FEET (Z_min == 0.0!)
    # -----------------------------------------------------------------------
    # Shorter, stockier legs supporting the heavy low-hanging bog belly (matching frill_gulper.jpg!)
    leg_specs = [
        # (idx, side, y_hip, y_foot, x_hip, x_foot, z_hip, r_hip, r_ankle, f_rx, f_ry)
        (0, -1, -0.220, -0.268, -0.245, -0.295, 0.280, 0.112, 0.078, 0.095, 0.104),  # Front-Right (bold!)
        (1, -1,  0.055,  0.038, -0.255, -0.292, 0.275, 0.100, 0.072, 0.088, 0.096),  # Mid-Right
        (2, -1,  0.320,  0.345, -0.210, -0.245, 0.255, 0.090, 0.064, 0.080, 0.088),  # Back-Right
        (3,  1, -0.220, -0.268,  0.245,  0.295, 0.280, 0.112, 0.078, 0.095, 0.104),  # Front-Left
        (4,  1,  0.055,  0.038,  0.255,  0.292, 0.275, 0.100, 0.072, 0.088, 0.096),  # Mid-Left
        (5,  1,  0.320,  0.345,  0.210,  0.245, 0.255, 0.090, 0.064, 0.080, 0.088),  # Back-Left
    ]

    for idx, side, yh, yf, xh, xf, zh, rh, ra, frx, fry in leg_specs:
        pts = [
            (xh, yh, zh),
            (0.5 * (xh + xf) + side * 0.016, 0.5 * (yh + yf) - 0.012, zh * 0.52),
            (xf, yf, 0.058),
        ]
        mb.add_loft_tube(f"leg_{idx}", "bog_leg", pts, [rh, 0.5 * (rh + ra), ra],
                         segs=8, rect=r_legs[idx], smooth=True)
        mb.add_swamp_foot(f"foot_{idx}", "bog_foot", (xf, yf - 0.012), frx, fry, 0.072,
                          rect=next_sub("bog_foot"), segs=8)
        for ti, ang_deg in enumerate((-38.0, 0.0, 38.0)):
            rad = math.radians(ang_deg + side * 14.0)
            tx = xf + math.sin(rad) * (frx * 0.90)
            ty = (yf - 0.012) - math.cos(rad) * (fry * 0.90)
            mb.add_sphere(f"toe_{idx}_{ti}", "bone_nail", (tx, ty, 0.024), 0.022,
                          segs=5, rings=3, rect=next_sub("bone_nail"),
                          scale_xyz=(0.95, 1.15, 0.88), smooth=True)

    assert sub_idx <= 48, f"Exceeded sub_rects grid: {sub_idx}"

    # -----------------------------------------------------------------------
    # Apply EXACT loop.glb shelf orientation (+62 deg yaw around Z) & normalize!
    # -----------------------------------------------------------------------
    R_shelf = Matrix.Rotation(math.radians(SHELF_YAW_DEG), 3, "Z")
    rot_verts = [R_shelf @ v for v in mb.verts]

    arr = np.array([[v.x, v.y, v.z] for v in rot_verts], dtype=np.float64)
    bmin = arr.min(axis=0)
    bmax = arr.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - zmin) / max_ext))
        for v in rot_verts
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
# Procedural 4 x 1024x1024 Amphibious Swamp-Gulper PBR Painter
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

    BOG_LO   = np.array([0.185, 0.175, 0.105], dtype=np.float32)
    BOG_HI   = np.array([0.445, 0.415, 0.255], dtype=np.float32)
    BRUISE   = np.array([0.235, 0.135, 0.175], dtype=np.float32)
    PINK_LO  = np.array([0.380, 0.135, 0.185], dtype=np.float32)
    PINK_HI  = np.array([0.640, 0.295, 0.345], dtype=np.float32)
    FRILL_RIM = np.array([0.765, 0.645, 0.540], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.28, 0.26, 0.16], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.46
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "bog_body":
            # === ORGANIC MOTTLED MOSSY-OCHRE & BRUISED-PLUM WRINKLED BOG HIDE (ZERO BARCODE STRIPES!) ===
            n_big = _smooth_noise_2d(lu, lv, seed=10, freq_u=5.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=23, freq_u=11.0, freq_v=11.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=37, freq_u=24.0, freq_v=24.0, octaves=3)
            # Subtle irregular organic skin folds warped strongly by multi-octave noise
            folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 7.0 + 1.65 * n_big + 0.85 * n_med))
            h_hide = np.clip(0.42 * n_big + 0.30 * n_med + 0.18 * n_fin + 0.10 * folds, 0.0, 1.0)

            col = BOG_LO[None, None, :] * (1.0 - h_hide[:, :, None]) + BOG_HI[None, None, :] * h_hide[:, :, None]

            # Rich bruised plum-mauve flank & underbelly mottling (matching frill_gulper.jpg!)
            bruise_m = np.clip((n_med - 0.48) / 0.30, 0.0, 1.0) * (0.48 + 0.52 * n_big)
            col = col * (1.0 - 0.58 * bruise_m[:, :, None]) + BRUISE[None, None, :] * (0.58 * bruise_m[:, :, None])

            # Warm fleshy rose-mauve blush framing the vertical gulper maw jowls (lu < 0.24) + dark crimson nose recess!
            jowl_pink = np.clip((0.26 - lu) / 0.18, 0.0, 1.0) * (0.55 + 0.45 * n_med)
            col = col * (1.0 - 0.58 * jowl_pink[:, :, None]) + PINK_LO[None, None, :] * (0.58 * jowl_pink[:, :, None])
            nose_dark = np.clip((0.14 - lu) / 0.10, 0.0, 1.0)
            col = col * (1.0 - 0.85 * nose_dark[:, :, None]) + np.array([0.07, 0.015, 0.02], dtype=np.float32)[None, None, :] * (0.85 * nose_dark[:, :, None])

            # Subtle moist dark crimson gill-scar crease on mid-flanks (like frill_gulper.jpg!)
            gill = (np.exp(-(((lu - 0.34) / 0.075) ** 2 + ((lv - 0.34) / 0.011) ** 2))
                    + np.exp(-(((lu - 0.34) / 0.075) ** 2 + ((lv - 0.66) / 0.011) ** 2)))
            col = col * (1.0 - 0.72 * gill[:, :, None]) + np.array([0.26, 0.06, 0.07], dtype=np.float32)[None, None, :] * (0.72 * gill[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_hide, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.52 - 0.16 * h_hide, 0.30, 0.60)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * n_med + 0.35 * n_fin + 0.15 * folds - 0.3 * gill, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "pink_frill":
            # === FLESHY DUSTY-ROSE DORSAL FRILL FADING TO CREAMY-OCHRE WAVY RUFFLED RIM! ===
            n_f = _smooth_noise_2d(lu, lv, seed=31, freq_u=10.0, freq_v=8.0, octaves=4)
            n_v = _smooth_noise_2d(lu, lv, seed=41, freq_u=20.0, freq_v=14.0, octaves=3)
            veins = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + 0.85 * n_f))
            h_f = np.clip(0.45 * n_f + 0.30 * n_v + 0.25 * veins, 0.0, 1.0)
            base_c = PINK_LO[None, None, :] * (1.0 - h_f[:, :, None]) + PINK_HI[None, None, :] * h_f[:, :, None]
            rim_t = np.clip((lv - 0.70) / 0.22, 0.0, 1.0)
            col = base_c * (1.0 - rim_t[:, :, None]) + FRILL_RIM[None, None, :] * rim_t[:, :, None]
            root_t = np.clip((0.18 - lv) / 0.14, 0.0, 1.0)
            col = col * (1.0 - 0.58 * root_t[:, :, None]) + BOG_LO[None, None, :] * (0.58 * root_t[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_f, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.10 * h_f, 0.24, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_f, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("bog_leg", "bog_foot", "bog_hood"):
            # === ORGANIC WRINKLED MOSSY-OCHRE & BRUISED-PURPLE LEGS, FEET & EYE HOODS ===
            n_l = _smooth_noise_2d(lu, lv, seed=50 + idx, freq_u=8.0, freq_v=8.0, octaves=4)
            n_f = _smooth_noise_2d(lu, lv, seed=65 + idx, freq_u=18.0, freq_v=18.0, octaves=3)
            # Soft noise-warped horizontal elephant-leg wrinkles (not stark regular stripes!)
            ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 9.0 + 0.95 * n_l))
            h_l = np.clip(0.45 * n_l + 0.30 * n_f + 0.25 * ribs, 0.0, 1.0)
            col = BOG_LO[None, None, :] * (1.0 - h_l[:, :, None]) + BOG_HI[None, None, :] * h_l[:, :, None]
            ankle_bruise = np.clip((lu - 0.48) / 0.44, 0.0, 1.0) if rect.role == "bog_leg" else 0.62 * np.ones_like(lu)
            col = col * (1.0 - 0.58 * ankle_bruise[:, :, None]) + BRUISE[None, None, :] * (0.58 * ankle_bruise[:, :, None])
            if rect.role == "bog_hood":
                # Darker bruised mossy-umber brow sockets so glossy milky-pearl eyes pop cleanly!
                col = col * 0.68

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_l, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 - 0.14 * h_l, 0.36, 0.64)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * ribs + 0.55 * n_f, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "maw_flesh":
            # === BRUISED FLESHY DUSTY-ROSE & PLUM WRINKLED GULPER LIPS (NATURAL ORGANIC FLESH!) ===
            n_m = _smooth_noise_2d(lu, lv, seed=80, freq_u=12.0, freq_v=10.0, octaves=4)
            creases = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + 1.1 * n_m))
            h_m = np.clip(0.45 * creases + 0.55 * n_m, 0.0, 1.0)
            lip_lo = np.array([0.28, 0.11, 0.14], dtype=np.float32)
            lip_hi = np.array([0.52, 0.24, 0.27], dtype=np.float32)
            col = lip_lo[None, None, :] * (1.0 - h_m[:, :, None]) + lip_hi[None, None, :] * h_m[:, :, None]
            col = col * 0.78 + BRUISE[None, None, :] * 0.22
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_m, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.10 * h_m, 0.18, 0.40)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "gullet_wet":
            # === DEEP DARK WET CRIMSON-BLACK INNER GULLET CAVITY (HIGH-CONTRAST BACKDROP FOR IVORY FANGS!) ===
            n_g = _smooth_noise_2d(lu, lv, seed=90 + idx, freq_u=12.0, freq_v=12.0, octaves=4)
            if rect.name == "maw_tongue":
                col = np.array([0.14, 0.025, 0.032], dtype=np.float32)[None, None, :] * (1.0 - n_g[:, :, None]) + np.array([0.34, 0.075, 0.085], dtype=np.float32)[None, None, :] * n_g[:, :, None]
            else:
                col = np.array([0.040, 0.006, 0.010], dtype=np.float32)[None, None, :] * (1.0 - n_g[:, :, None]) + np.array([0.150, 0.022, 0.030], dtype=np.float32)[None, None, :] * n_g[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.55 + 0.35 * n_g, 0.50, 0.90)
            orm[y0:y1, x0:x1, 1] = 0.20  # glistening wet dark throat!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_g, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "pearl_eye":
            # === EERIE GLOSSY MILKY-PEARL BULBOUS SWAMP EYES ===
            n_p = _smooth_noise_2d(lu, lv, seed=110 + idx, freq_u=6.0, freq_v=6.0, octaves=2)
            # Milky translucent pearl gradient: subtle warm-grey rim -> luminous milky-white center!
            d_c = np.sqrt(((lu - 0.50) * 2.2) ** 2 + ((lv - 0.50) * 1.8) ** 2)
            core = np.clip(1.0 - d_c * 0.9, 0.0, 1.0)
            col = np.array([0.62, 0.58, 0.54], dtype=np.float32)[None, None, :] * (1.0 - core[:, :, None]) + np.array([0.96, 0.95, 0.92], dtype=np.float32)[None, None, :] * core[:, :, None]
            gl = np.exp(-(((lu - 0.45) / 0.05) ** 2 + ((lv - 0.56) / 0.05) ** 2))
            col = np.clip(col + gl[:, :, None] * 0.55, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08  # glassy wet milky-pearl eye!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.06 + 0.14 * core[:, :, None]), 0.0, 0.22)

        elif rect.role in ("ivory_fang", "bone_nail"):
            # === CURVED TRANSLUCENT-LOOK IVORY FANGS & BLUNT BONE-OCHRE TOENAILS ===
            n_t = _smooth_noise_2d(lu, lv, seed=130 + idx, freq_u=6.0, freq_v=6.0, octaves=2)
            if rect.role == "ivory_fang":
                # Bloody gum base -> warm ivory bone -> translucent pale-ivory razor tip!
                gum = np.clip((0.36 - lu) / 0.14, 0.0, 1.0)
                col = np.array([0.86, 0.78, 0.60], dtype=np.float32)[None, None, :] * (0.88 + 0.16 * lu[:, :, None])
                col = col * (1.0 - 0.55 * gum[:, :, None]) + PINK_LO[None, None, :] * (0.55 * gum[:, :, None])
                rough = 0.22
            else:
                col = np.array([0.66, 0.58, 0.42], dtype=np.float32)[None, None, :] * (0.85 + 0.24 * n_t[:, :, None])
                rough = 0.42
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(n_t, strength=0.9)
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
# Single OPAQUE PBR Material (M_FrillGulper)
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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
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

    world = bpy.data.worlds.new("FrillGulper_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.43, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.42)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.20, 2.10), t, 165.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 110.0, 1.9, (0.98, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.90), t, 135.0, 1.7, (1.0, 0.96, 0.94))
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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="frill_gulper_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.42))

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

    # Matched 3/4 matching frill_gulper.jpg (angled slightly front-right of shelf pose -> maw + full arched dorsal frill + 3 right legs!)
    im_3q = render_view("matched_3q", (0.36, -1.68, 0.48), (0.0, 0.0, 0.40), lens=50.0)
    # Front (-Y) shelf-aisle view (exact shelf pose!)
    im_front = render_view("front", (0.0, -1.72, 0.45), (0.0, 0.0, 0.40), lens=50.0)
    # Side/Back 3/4 showcasing undulating pink dorsal frill, rear legs & flat feet!
    im_back_3q = render_view("side_back", (-1.30, 1.15, 0.54), (0.0, 0.0, 0.40), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 14,240 raw / 11,784 packed | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "frill_gulper":
            orig_obj = o
            orig_obj.name = "orig_frill_gulper"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.92
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.90))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.90), vfov_deg=75.0)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(34, 30, 22), outline=(210, 124, 134))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (frill_gulper.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4 (Maw)", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Shelf)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4 (Frill)", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (24, 22, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 36, 26))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(208, 118, 132), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Mirebelly (frill_gulper, Gallery #13, Cabinet) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(224, 212, 200), font=f_sub)

    row_meta = [
        ("COLOR", (112, 58, 68), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 56), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 246, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 38, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 242, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(134, 96, 102), width=1)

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

    print(f"[1/6] Building {MODEL_ID} hexapod swamp-gulper mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_frill_gulper_mesh()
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
    red_raw = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 2)
    red_packed = round((1.0 - tri_count / ORIG_PACKED_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 13,
        "collection": "Cabinet",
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
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": tri_count,
            "reduction_vs_raw_pct": red_raw,
            "reduction_vs_packed_pct": red_packed,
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
