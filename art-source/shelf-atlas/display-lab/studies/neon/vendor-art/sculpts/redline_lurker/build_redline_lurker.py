#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Redline Lurker (redline_lurker, Gallery Source #102, Glitch)
Source pack: scenery/loop.glb (2 placements up to 0.804 m, 8,711 packed tris)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for redline_lurker:
  - Target budget: ~2,200-3,600 tris (~68%+ raw reduction vs 8,711 packed tris in loop.glb!)
  - 1 OPAQUE PBR material (M_RedlineLurker), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact root node name: "redline_lurker"
  - Exact node extras: {"model": "redline_lurker", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches redline_lurker.jpg iconic glitch hologram & loop.glb footprint (~1.00 x 0.52 x 0.86):
      1. Faceted dark obsidian-crimson bipyramid diamond head with recessed grinning mouth slot,
         razor-crisp 3D blazing neon-red wireframe ribs & rings, and 360-deg CRT red scanlines
      2. Four blazing glowing hexagonal neon-red LED eyes in beveled dark-crimson bezels across the front band
      3. Wide menacing glitch-pixelated grin with 16 sculpted 3D blocky glowing neon-red teeth (8 upper, 8 lower)
      4. Two menacing faceted 3-clawed glitch hands flanking the lower diamond, grounded cleanly on Z=0
      5. Sleek angular neon-red glitch-waveform energy tethers linking the lower diamond flanks cleanly
         into both wrists for rock-solid 1 connected contact assembly (expected_assemblies == 1)!
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/redline_lurker"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/redline_lurker.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "redline_lurker"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_RedlineLurker"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 8711
ORIG_DIMS_BLENDER = [1.0, 0.51515, 0.85684]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0025,
                     meta_fn=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.002 and rv1 > rv0 + 0.002, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Outward Normals, Clean UVs, Zero Self-X)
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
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

    def add_lathe_diamond(self, name: str, role: str, center_xy,
                          z_bot: float, z_top: float,
                          rings_spec: list[tuple[float, float, float]],
                          segs: int, rect: AtlasRect,
                          mouth_recess_fn=None, smooth: bool = False):
        """
        Closed faceted bipyramid loft around vertical axis (center_xy).
        rings_spec: list of (z, rx, ry) ordered strictly from bottom to top.
        mouth_recess_fn(ring_idx, angle_rad) -> radial_scale (optional local recess for front grin!).
        UVs map u = s / segs, v = (r+1) / (n_rings+1) so wireframe lines align 1:1 with polygon edges!
        """
        cx, cy = center_xy
        verts = [Vector((cx, cy, z_bot)), Vector((cx, cy, z_top))]
        ring_ids = []
        for r_idx, (z, rx, ry) in enumerate(rings_spec):
            row = []
            for s in range(segs):
                # Start seam at +Y (back) so u=0.5 faces -Y (front)!
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                sc = mouth_recess_fn(r_idx, th) if mouth_recess_fn else 1.0
                row.append(len(verts))
                verts.append(Vector((cx + math.cos(th) * rx * sc, cy + math.sin(th) * ry * sc, z)))
            ring_ids.append(row)

        n_r = len(rings_spec)
        tot = n_r + 1
        tris = []
        uvs = []

        # Bottom pyramid fan (vertex 0 -> ring 0)
        v_r0 = 1.0 / tot
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        # Side faceted quad bands
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Top pyramid fan (ring -1 -> vertex 1)
        v_last = n_r / tot
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_faceted_ring(self, name: str, role: str, center, rx: float, ry: float,
                         minor_r: float, segs_u: int, segs_v: int, rect: AtlasRect,
                         rot_euler=(0.0, 0.0, 0.0), z_scale: float = 1.0,
                         phase_u: float = 0.0, smooth: bool = False):
        """Crisp faceted closed wireframe ring/bezel with exact angular alignment."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts = []
        grid = []
        for i in range(segs_u):
            th = math.pi * 0.5 + 2.0 * math.pi * ((i + phase_u) / segs_u)
            ct, st = math.cos(th), math.sin(th)
            # Outward radial unit vector in XY plane
            out_r = Vector((ct, st, 0.0))
            spine = Vector((rx * ct, ry * st, 0.0))
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j + 0.5) / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                p = spine + out_r * (minor_r * cp) + Vector((0.0, 0.0, minor_r * sp * z_scale))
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
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_cut_pod(self, name: str, role: str, center, outward_dir,
                    radius: float, depth: float, n_sides: int, rect: AtlasRect,
                    table_ratio: float = 0.68, back_depth: float = 0.032):
        """Flat-shaded hexagonal/octagonal glowing LED eye pod or glitch node."""
        c = Vector(center)
        out = Vector(outward_dir).normalized()
        up_h = Vector((0.0, 0.0, 1.0)) if abs(out.z) < 0.90 else Vector((1.0, 0.0, 0.0))
        right = up_h.cross(out).normalized()
        up = out.cross(right).normalized()

        stations = [
            (-back_depth * 0.45, radius * 0.92),
            (0.0, radius),
            (depth * 0.85, radius * table_ratio),
        ]
        verts = [c - out * back_depth]
        rings_idx = []
        for z_off, rr in stations:
            row = []
            for j in range(n_sides):
                th = 2.0 * math.pi * (j + 0.5) / n_sides
                pt = c + out * z_off + right * (math.cos(th) * rr) + up * (math.sin(th) * rr)
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)
        table_ctr = len(verts)
        verts.append(c + out * depth)

        tris = []
        uvs = []
        v_lv = [0.0, 0.22, 0.52, 0.80, 1.0]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, v_lv[0]), (u1, v_lv[1]), (u0, v_lv[1])))
        for r in range(len(rings_idx) - 1):
            va, vb = v_lv[r + 1], v_lv[r + 2]
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                u0, u1 = j / n_sides, (j + 1) / n_sides
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((last[j], last[jn], table_ctr))
            uvs.append(((u0, v_lv[3]), (u1, v_lv[3]), (um, v_lv[4])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_beveled_block(self, name: str, role: str, center, outward_dir, up_dir,
                          half_w: float, half_h: float, depth_back: float, depth_front: float,
                          rect: AtlasRect, bevel_front: float = 0.78):
        """Crisp watertight beveled rectangular glitch-tooth block (24 tris, flat-shaded)."""
        c = Vector(center)
        out = Vector(outward_dir).normalized()
        up = Vector(up_dir)
        up = (up - out * up.dot(out)).normalized()
        right = up.cross(out).normalized()

        stations = [
            (-depth_back * 0.5, 0.96),
            (0.0, 1.0),
            (depth_front * 0.78, 1.0),
            (depth_front, bevel_front),
        ]
        verts = [c - out * depth_back]
        rings_idx = []
        corners = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
        for z_off, sc in stations:
            row = []
            for sx, sy in corners:
                pt = c + out * z_off + right * (sx * half_w * sc) + up * (sy * half_h * sc)
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)
        front_ctr = len(verts)
        verts.append(c + out * (depth_front + 0.002))

        tris = []
        uvs = []
        v_lv = [0.0, 0.18, 0.42, 0.72, 0.90, 1.0]
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, v_lv[0]), (u1, v_lv[1]), (u0, v_lv[1])))
        for r in range(len(rings_idx) - 1):
            va, vb = v_lv[r + 1], v_lv[r + 2]
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(4):
                jn = (j + 1) % 4
                u0, u1 = j / 4, (j + 1) / 4
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((last[j], last[jn], front_ctr))
            uvs.append(((u0, v_lv[4]), (u1, v_lv[4]), (um, v_lv[5])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_faceted_tube(self, name: str, role: str, points: list, radii, segs: int,
                         rect: AtlasRect, aspect_b: float = 1.0, smooth: bool = False,
                         start_cap: float = 0.65, end_cap: float = 1.20):
        """
        Crisp watertight parallel-transport faceted tube (for articulated claws, wireframe ribs,
        and angular glitch-waveform arm tethers!).
        UVs align strictly u = station / tot_steps, v = j / segs so wireframe edges map 1:1!
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        ref = Vector((0.0, -1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, np_, _ = frames[-1]
            ax = tp.cross(ti)
            if ax.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, ax.normalized()) @ np_).normalized()
            else:
                ni = np_.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts = []
        rings_idx = []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * start_cap))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * (j + 0.5) / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * aspect_b)) * ri)
            rings_idx.append(row)

        t_e, _, _ = frames[-1]
        r_e = rads[-1]
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * end_cap))

        tot_r = len(rings_idx)
        tot_steps = tot_r + 1
        tris = []
        uvs = []
        u_r0 = 1.0 / tot_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(tot_r - 1):
            ua = (r + 1) / tot_steps
            ub = (r + 2) / tot_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = tot_r / tot_steps
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_hand_carapace(self, name: str, role: str, center, side: int, rect: AtlasRect):
        """
        Faceted angular polygonal hand carapace matching redline_lurker.jpg!
        Flat-shaded chamfered hexagonal dome sloping cleanly down toward the 3 knuckles.
        """
        c = Vector(center)
        # Rotate slightly outward & pitch forward to face -Y menacingly
        R = Euler((math.radians(16), math.radians(-14 * side), math.radians(14 * side)), "XYZ").to_matrix()
        # 3 vertical rings (bottom palm base, wide faceted knuckle rim, top faceted crown)
        segs = 6
        z_bot = -0.048
        z_top = 0.072
        rings_spec = [
            (-0.028, 0.088, 0.078),
            ( 0.015, 0.106, 0.094),
            ( 0.056, 0.068, 0.062),
        ]
        verts = [c + (R @ Vector((0.0, 0.0, z_bot))), c + (R @ Vector((0.0, 0.0, z_top)))]
        ring_ids = []
        for z, rx, ry in rings_spec:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * ((s + 0.5) / segs)
                p = Vector((math.cos(th) * rx, math.sin(th) * ry, z))
                row.append(len(verts))
                verts.append(c + (R @ p))
            ring_ids.append(row)

        n_r = len(rings_spec)
        tot = n_r + 1
        tris = []
        uvs = []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], 1))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Redline Lurker Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_redline_lurker_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, strictly disjoint rectangles in [0.01,0.99])
    # =========================================================================
    # HERO 8-SIDED DIAMOND BODY gets a huge 620 x 510 px canvas for crisp CRT scanlines & thin red wireframe!
    r_head = reg(AtlasRect("head_diamond", "diamond_wire", 0.010, 0.480, 0.630, 0.990,
                           meta={"segs": 8, "n_rings": 9}))

    # Top-right (u in [0.642, 0.990], v in [0.480, 0.990]):
    # 2 Chunky Faceted Hand Carapaces + 6 Bold Articulated Claws
    r_palm_l = reg(AtlasRect("hand_palm_l", "claw_wire", 0.642, 0.855, 0.812, 0.990, meta={"segs": 6, "n_rings": 3}))
    r_palm_r = reg(AtlasRect("hand_palm_r", "claw_wire", 0.820, 0.855, 0.990, 0.990, meta={"segs": 6, "n_rings": 3}))
    claw_rects = build_grid_rects("claw", "claw_finger", 6, cols=2, rows=3,
                                  u0=0.642, v0=0.480, u1=0.990, v1=0.846, pad=0.003,
                                  meta_fn=lambda i: {"index": i, "segs": 6, "steps": 6})
    atlas.extend(claw_rects)

    # Bottom-left (u in [0.010, 0.430], v in [0.245, 0.468]):
    # 4 Blazing Neon-Red LED Eye Pods + 4 Sleek Dark-Crimson Bezel Frames
    eye_pod_rects = build_grid_rects("eye_pod", "neon_eye", 4, cols=4, rows=1,
                                     u0=0.010, v0=0.358, u1=0.430, v1=0.468, pad=0.003)
    atlas.extend(eye_pod_rects)
    eye_bez_rects = build_grid_rects("eye_bez", "dark_bezel", 4, cols=4, rows=1,
                                     u0=0.010, v0=0.245, u1=0.430, v1=0.352, pad=0.003)
    atlas.extend(eye_bez_rects)

    # Bottom-center (u in [0.440, 0.860], v in [0.245, 0.468]):
    # 16 Blocky Glowing Glitch Teeth (8 upper + 8 lower, 8x2 grid!)
    tooth_rects = build_grid_rects("tooth", "neon_tooth", 16, cols=8, rows=2,
                                   u0=0.440, v0=0.245, u1=0.860, v1=0.468, pad=0.0025)
    atlas.extend(tooth_rects)

    # Bottom-right (u in [0.870, 0.990], v in [0.245, 0.468]):
    # 2 Glitch Waveform Node Crystals (1x2 grid!)
    node_rects = build_grid_rects("gnode", "redline_glow", 2, cols=1, rows=2,
                                  u0=0.870, v0=0.245, u1=0.990, v1=0.468, pad=0.003)
    atlas.extend(node_rects)

    # Bottom strip (u in [0.010, 0.990], v in [0.010, 0.235]):
    # 3 Horizontal Diamond Trim Rings + 8 Upper Meridian Ribs + 8 Lower Meridian Ribs + 2 Arm Tethers = 21 slots (7x3)!
    rib_rects = build_grid_rects("rib", "redline_glow", 21, cols=7, rows=3,
                                 u0=0.010, v0=0.010, u1=0.990, v1=0.235, pad=0.0025)
    atlas.extend(rib_rects)

    # =========================================================================
    # 1. TALL SHARP 8-SIDED OBSIDIAN-CRIMSON BIPYRAMID DIAMOND HEAD
    # =========================================================================
    # Matches redline_lurker.jpg iconic tall razor-sharp octagon diamond & loop.glb (~1.00 x 0.52 x 0.86)!
    head_segs = 8
    z_bot = 0.140
    z_top = 0.910
    head_rings = [
        (0.265, 0.148, 0.120),  # 0: lower-mid pyramid tier
        (0.365, 0.266, 0.212),  # 1: lower jaw outer rim
        (0.382, 0.258, 0.205),  # 2: lower lip edge (recessed on front!)
        (0.410, 0.254, 0.202),  # 3: mouth inner cavern bottom
        (0.452, 0.262, 0.208),  # 4: mouth inner cavern top
        (0.474, 0.286, 0.224),  # 5: upper lip edge (recessed on front!)
        (0.494, 0.320, 0.248),  # 6: eye-band lower rim
        (0.588, 0.322, 0.250),  # 7: eye-band upper rim (widest octagon belt!)
        (0.735, 0.194, 0.152),  # 8: upper-mid crown tier
    ]

    def mouth_recess(r_idx: int, th: float) -> float:
        front = max(0.0, (-math.sin(th) - 0.15) / 0.85)
        if r_idx in (3, 4):
            return 1.0 - 0.24 * (front ** 0.72)
        if r_idx in (2, 5):
            return 1.0 - 0.08 * (front ** 0.85)
        return 1.0

    mb.add_lathe_diamond(
        "head_diamond", "diamond_wire", (0.0, 0.0),
        z_bot=z_bot, z_top=z_top, rings_spec=head_rings,
        segs=head_segs, rect=r_head, mouth_recess_fn=mouth_recess, smooth=False,
    )

    # =========================================================================
    # 2. RAZOR-SLEEK 3D NEON-RED WIREFRAME RINGS & SPLIT UPPER/LOWER RIBS!
    # =========================================================================
    # 3 crisp razor-thin horizontal laser rails (eye-band top, upper lip, lower jaw lip)
    trim_specs = [
        ("wire_ring_top", 0.588, 0.322, 0.250, 0.0055),
        ("wire_ring_mid", 0.494, 0.320, 0.248, 0.0055),
        ("wire_ring_bot", 0.365, 0.266, 0.212, 0.0055),
    ]
    for idx_t, (tname, tz, trx, try_, tr) in enumerate(trim_specs):
        mb.add_faceted_ring(
            tname, "redline_glow", (0.0, 0.0, tz),
            rx=trx, ry=try_, minor_r=tr, segs_u=head_segs, segs_v=6,
            rect=rib_rects[idx_t], phase_u=0.0, smooth=False,
        )

    # 8 sleek upper pyramid meridian ribs (eye-band bottom -> eye-band top -> crown -> top apex!)
    # + 8 sleek lower pyramid meridian ribs (bottom apex -> lower-mid -> jaw lip!)
    # ZERO vertical bars crossing the dark grinning mouth cavern!
    for s_idx in range(head_segs):
        th = math.pi * 0.5 + 2.0 * math.pi * (s_idx / head_segs)
        ct, st = math.cos(th), math.sin(th)
        pts_up = [
            (ct * 0.319, st * 0.247, 0.494),
            (ct * 0.321, st * 0.249, 0.588),
            (ct * 0.193, st * 0.151, 0.735),
            (ct * 0.014, st * 0.011, z_top - 0.012),
        ]
        mb.add_faceted_tube(
            f"wire_rib_up_{s_idx}", "redline_glow", pts_up,
            radii=[0.0055, 0.0058, 0.0055, 0.0040],
            segs=6, rect=rib_rects[3 + s_idx], smooth=False, start_cap=0.5, end_cap=0.5,
        )
        pts_lo = [
            (ct * 0.014, st * 0.011, z_bot + 0.012),
            (ct * 0.147, st * 0.119, 0.265),
            (ct * 0.265, st * 0.211, 0.365),
        ]
        mb.add_faceted_tube(
            f"wire_rib_lo_{s_idx}", "redline_glow", pts_lo,
            radii=[0.0040, 0.0055, 0.0058],
            segs=6, rect=rib_rects[11 + s_idx], smooth=False, start_cap=0.5, end_cap=0.5,
        )

    # =========================================================================
    # 3. FOUR BLAZING HEXAGONAL/OCTAGONAL NEON-RED EYES IN SLEEK DARK BEZELS!
    # =========================================================================
    # Bold wide glowing red eyes across the front octagon facets (matching redline_lurker.jpg!)
    eye_angles_deg = [-142.0, -108.0, -72.0, -38.0]
    eye_z = 0.541
    eye_rx, eye_ry = 0.314, 0.242
    for i, deg in enumerate(eye_angles_deg):
        rad = math.radians(deg)
        ct, st = math.cos(rad), math.sin(rad)
        ep = Vector((ct * eye_rx, st * eye_ry, eye_z))
        out = Vector((ct / eye_rx, st / eye_ry, 0.03)).normalized()
        q_rot = Vector((0.0, 0.0, 1.0)).rotation_difference(out).to_euler()
        r_scale = 1.0 if i in (1, 2) else 0.88
        mb.add_faceted_ring(
            f"eye_bez_{i}", "dark_bezel", ep - out * 0.004,
            rx=0.045 * r_scale, ry=0.040 * r_scale, minor_r=0.008 * r_scale,
            segs_u=8, segs_v=6, rect=eye_bez_rects[i],
            rot_euler=q_rot, phase_u=0.5, smooth=False,
        )
        mb.add_cut_pod(
            f"eye_pod_{i}", "neon_eye", ep - out * 0.002, out,
            radius=0.043 * r_scale, depth=0.018 * r_scale, n_sides=8,
            rect=eye_pod_rects[i], table_ratio=0.76, back_depth=0.038,
        )

    # =========================================================================
    # 4. WIDE GLITCH GRIN: 16 BLOCKY SCULPTED 3D GLOWING NEON-RED TEETH!
    # =========================================================================
    # 8 upper blocky teeth + 8 lower blocky teeth gleaming cleanly inside the pitch-black grin!
    n_teeth_row = 8
    for row_idx, (tz, t_rx, t_ry, hh, tilt_z) in enumerate([
        (0.460, 0.282, 0.220, 0.020, -0.06),  # upper teeth row hanging down
        (0.398, 0.258, 0.204, 0.019,  0.06),  # lower teeth row rising up
    ]):
        for j in range(n_teeth_row):
            deg = -144.0 + (108.0 * j / (n_teeth_row - 1))
            rad = math.radians(deg)
            ct, st = math.cos(rad), math.sin(rad)
            tp = Vector((ct * t_rx * 0.96, st * t_ry * 0.96, tz))
            out = Vector((ct / t_rx, st / t_ry, tilt_z)).normalized()
            mb.add_beveled_block(
                f"tooth_{row_idx}_{j}", "neon_tooth", tp, out, Vector((0.0, 0.0, 1.0)),
                half_w=0.018, half_h=hh, depth_back=0.044, depth_front=0.022,
                rect=tooth_rects[row_idx * n_teeth_row + j], bevel_front=0.82,
            )

    # =========================================================================
    # 5. TWO CHUNKY MENACING FACETED 3-CLAWED GLITCH HANDS (GROUNDED ON Z=0!)
    # =========================================================================
    # Bold angular obsidian-crimson claw hands matching redline_lurker.jpg silhouette & weight!
    for s_idx, side in enumerate((-1, +1)):
        sname = "l" if side < 0 else "r"
        palm_ctr = Vector((side * 0.395, -0.058, 0.256))
        mb.add_hand_carapace(
            f"hand_palm_{sname}", "claw_wire", palm_ctr, side=side,
            rect=r_palm_l if side < 0 else r_palm_r,
        )

        # 3 bold chunky articulated razor-claw fingers per hand (6-sided faceted wedges!)
        finger_paths = [
            # Inner thumb-claw curving inward toward lower diamond apex & hooking sharply down
            (
                [
                    (palm_ctr.x - side * 0.044, palm_ctr.y - 0.024, palm_ctr.z + 0.002),
                    (palm_ctr.x - side * 0.106, palm_ctr.y - 0.072, palm_ctr.z - 0.032),
                    (palm_ctr.x - side * 0.132, palm_ctr.y - 0.100, palm_ctr.z - 0.098),
                    (palm_ctr.x - side * 0.100, palm_ctr.y - 0.112, palm_ctr.z - 0.162),
                    (palm_ctr.x - side * 0.068, palm_ctr.y - 0.102, palm_ctr.z - 0.198),
                ],
                [0.044, 0.041, 0.035, 0.024, 0.009],
            ),
            # Middle longest hero claw — bold arch reaching EXACT Z = 0.000!
            (
                [
                    (palm_ctr.x + side * 0.006, palm_ctr.y - 0.046, palm_ctr.z + 0.008),
                    (palm_ctr.x + side * 0.034, palm_ctr.y - 0.118, palm_ctr.z - 0.026),
                    (palm_ctr.x + side * 0.042, palm_ctr.y - 0.150, palm_ctr.z - 0.112),
                    (palm_ctr.x + side * 0.012, palm_ctr.y - 0.136, palm_ctr.z - 0.192),
                    (palm_ctr.x - side * 0.024, palm_ctr.y - 0.106, 0.014),
                ],
                [0.048, 0.044, 0.038, 0.026, 0.010],
            ),
            # Outer flank claw (gives crisp W = 1.000 silhouette!)
            (
                [
                    (palm_ctr.x + side * 0.056, palm_ctr.y - 0.016, palm_ctr.z + 0.002),
                    (palm_ctr.x + side * 0.118, palm_ctr.y - 0.056, palm_ctr.z - 0.036),
                    (palm_ctr.x + side * 0.136, palm_ctr.y - 0.078, palm_ctr.z - 0.116),
                    (palm_ctr.x + side * 0.108, palm_ctr.y - 0.072, palm_ctr.z - 0.180),
                    (palm_ctr.x + side * 0.074, palm_ctr.y - 0.058, 0.048),
                ],
                [0.044, 0.040, 0.034, 0.022, 0.009],
            ),
        ]
        for f_i, (fpts, frads) in enumerate(finger_paths):
            c_idx = s_idx * 3 + f_i
            mb.add_faceted_tube(
                f"claw_{sname}_{f_i}", "claw_finger", fpts, frads,
                segs=6, rect=claw_rects[c_idx], smooth=False,
                start_cap=0.72, end_cap=1.55,
            )

        # =====================================================================
        # 6. SLEEK ANGULAR NEON-RED GLITCH-WAVEFORM ARM TETHER (1 ASSEMBLY!)
        # =====================================================================
        # Ultra-sleek stepped redline glitch laser trace connecting lower-back diamond flank
        # cleanly into the rear wrist of each hand -> guaranteed contact_components == 1!
        tether_pts = [
            (side * 0.135,  0.018, 0.330),  # rooted deep inside lower diamond body
            (side * 0.220,  0.030, 0.308),  # angular glitch step 1
            (side * 0.268,  0.034, 0.336),  # crisp glitch waveform spike!
            (side * 0.324,  0.014, 0.276),  # diagonal laser drop
            (side * 0.390, -0.035, 0.260),  # rooted deep inside hand carapace!
        ]
        mb.add_faceted_tube(
            f"glitch_tether_{sname}", "redline_glow", tether_pts,
            radii=[0.009, 0.008, 0.009, 0.008, 0.010],
            segs=4, rect=rib_rects[19 + s_idx], smooth=False,
            start_cap=0.8, end_cap=0.8,
        )
        # Small faceted glowing red glitch-data diamond node at the waveform peak!
        node_ctr = Vector(tether_pts[2])
        mb.add_cut_pod(
            f"glitch_node_{sname}", "redline_glow", node_ctr, Vector((side * 0.2, -0.95, 0.25)).normalized(),
            radius=0.016, depth=0.013, n_sides=4,
            rect=node_rects[s_idx], table_ratio=0.45, back_depth=0.020,
        )

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X_center=0, Y_center=0, Z_min=0.0, max_ext=1.0
    # =========================================================================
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
# Procedural 4 x 1024x1024 PBR Texture Painter
#   Dark Obsidian-Crimson Hologram Facets + Fine Horizontal CRT Red Scanlines,
#   Razor-Sharp Blazing Neon-Red Wireframe Edges, Glowing Eyes & Glitch Teeth!
# ---------------------------------------------------------------------------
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

    alb = np.tile(np.array([0.08, 0.01, 0.015], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.34
    orm[:, :, 2] = 0.45
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    obs_lo = np.array([0.024, 0.002, 0.004], dtype=np.float32)
    obs_hi = np.array([0.20, 0.008, 0.012], dtype=np.float32)
    red_edge = np.array([1.00, 0.05, 0.03], dtype=np.float32)
    hot_core = np.array([1.00, 0.28, 0.10], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "diamond_wire":
            # Clean 8-sided diamond facets: deep obsidian-crimson CRT scanline interiors + razor-thin redline edges!
            segs = float(rect.meta.get("segs", 8))
            tot_v = float(rect.meta.get("n_rings", 9) + 1)

            # Fine horizontal CRT hologram scanlines matching redline_lurker.jpg!
            scan = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 130.0)
            scan_v = np.clip((scan - 0.30) / 0.70, 0.0, 1.0)

            u_cell = (lu * segs) % 1.0
            v_cell = (lv * tot_v) % 1.0
            du_edge = np.minimum(u_cell, 1.0 - u_cell)
            dv_edge = np.minimum(v_cell, 1.0 - v_cell)

            # Mouth cavern region (rings 2..5 -> lv in [0.27, 0.57]) stays pitch-black obsidian inside!
            in_mouth_band = ((lv > 0.27) & (lv < 0.57)).astype(np.float32)
            front_u = np.clip(1.0 - np.abs(lu - 0.5) / 0.36, 0.0, 1.0)
            mouth_dark = in_mouth_band * front_u

            # Razor-thin clean glowing red wireframe edges (no busy diagonal X-clutter!)
            line_u = np.exp(-((du_edge / 0.019) ** 2))
            line_v = np.exp(-((dv_edge / 0.022) ** 2))
            apex_glow = np.exp(-(((1.0 - lv) / 0.030) ** 2)) + np.exp(-((lv / 0.030) ** 2))
            wire = np.clip(np.maximum.reduce([line_u, line_v, apex_glow]), 0.0, 1.0)
            wire = wire * (1.0 - 0.94 * mouth_dark)

            # Subtle inner crimson bleed hugging each polygon seam
            halo = np.clip(np.maximum(np.exp(-((du_edge / 0.095) ** 2)), np.exp(-((dv_edge / 0.105) ** 2))), 0.0, 1.0)
            halo = halo * (1.0 - 0.94 * mouth_dark)

            base_t = np.clip(0.30 * scan_v + 0.42 * halo, 0.0, 1.0) * (1.0 - 0.92 * mouth_dark)
            col = obs_lo[None, None, :] * (1.0 - base_t[:, :, None]) + obs_hi[None, None, :] * base_t[:, :, None]
            col = col * (1.0 - wire[:, :, None]) + red_edge[None, None, :] * wire[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * wire - 0.42 * mouth_dark, 0.26, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.34 - 0.22 * wire + 0.48 * mouth_dark, 0.10, 0.88)
            orm[y0:y1, x0:x1, 2] = np.clip(0.45 * (1.0 - wire) * (1.0 - mouth_dark), 0.0, 0.55)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.20 * scan_v + 0.80 * wire, strength=1.8)

            emi_scan = np.array([0.16, 0.005, 0.005], dtype=np.float32) * (scan_v * (0.28 + 0.72 * halo) * (1.0 - 0.96 * mouth_dark))[:, :, None]
            emi_wire = (red_edge[None, None, :] * 0.90 + hot_core[None, None, :] * 0.10) * (wire ** 1.2)[:, :, None]
            emi[y0:y1, x0:x1] = np.clip(emi_scan + emi_wire, 0.0, 1.0)

        elif rect.role == "claw_wire":
            # Dark faceted hand carapace with razor-thin blazing red wireframe edges!
            segs = float(rect.meta.get("segs", 6))
            tot_v = float(rect.meta.get("n_rings", 3) + 1)
            scan = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 48.0)
            u_cell = (lu * segs) % 1.0
            v_cell = (lv * tot_v) % 1.0
            du_e = np.minimum(u_cell, 1.0 - u_cell)
            dv_e = np.minimum(v_cell, 1.0 - v_cell)
            wire = np.clip(np.maximum(np.exp(-((du_e / 0.034) ** 2)), np.exp(-((dv_e / 0.040) ** 2))), 0.0, 1.0)
            halo = np.clip(np.maximum(np.exp(-((du_e / 0.14) ** 2)), np.exp(-((dv_e / 0.15) ** 2))), 0.0, 1.0)

            base_t = np.clip(0.28 * scan + 0.40 * halo, 0.0, 1.0)
            col = obs_lo[None, None, :] * (1.0 - base_t[:, :, None]) + obs_hi[None, None, :] * base_t[:, :, None]
            col = col * (1.0 - wire[:, :, None]) + red_edge[None, None, :] * wire[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * wire, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.20 * wire, 0.10, 0.45)
            orm[y0:y1, x0:x1, 2] = 0.42 * (1.0 - wire)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.20 * scan + 0.80 * wire, strength=1.6)
            emi[y0:y1, x0:x1] = np.clip(
                np.array([0.16, 0.006, 0.006], dtype=np.float32) * (scan * halo)[:, :, None] +
                red_edge[None, None, :] * (0.95 * (wire ** 1.2))[:, :, None],
                0.0, 1.0,
            )

        elif rect.role == "claw_finger":
            # Chunky dark faceted claws with razor-thin red polygon seams & blazing red razor tips!
            steps = float(rect.meta.get("steps", 6))
            segs = float(rect.meta.get("segs", 6))
            scan = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 52.0)
            u_cell = (lu * steps) % 1.0
            v_cell = (lv * segs) % 1.0
            du_e = np.minimum(u_cell, 1.0 - u_cell)
            dv_e = np.minimum(v_cell, 1.0 - v_cell)
            tip_glow = np.clip((lu - 0.68) / 0.32, 0.0, 1.0) ** 1.35
            wire = np.clip(np.maximum.reduce([
                np.exp(-((du_e / 0.036) ** 2)),
                np.exp(-((dv_e / 0.042) ** 2)),
                tip_glow,
            ]), 0.0, 1.0)
            halo = np.clip(np.maximum(np.exp(-((du_e / 0.14) ** 2)), np.exp(-((dv_e / 0.15) ** 2))), 0.0, 1.0)

            base_t = np.clip(0.28 * scan + 0.40 * halo, 0.0, 1.0)
            col = obs_lo[None, None, :] * (1.0 - base_t[:, :, None]) + obs_hi[None, None, :] * base_t[:, :, None]
            col = col * (1.0 - wire[:, :, None]) + red_edge[None, None, :] * wire[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * wire, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.20 * wire, 0.10, 0.44)
            orm[y0:y1, x0:x1, 2] = 0.42 * (1.0 - wire)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.20 * scan + 0.80 * wire, strength=1.6)
            emi[y0:y1, x0:x1] = np.clip(
                np.array([0.16, 0.005, 0.005], dtype=np.float32) * (scan * halo)[:, :, None] +
                red_edge[None, None, :] * (0.95 * (wire ** 1.15))[:, :, None] +
                hot_core[None, None, :] * (0.28 * tip_glow)[:, :, None],
                0.0, 1.0,
            )

        elif rect.role == "neon_eye":
            # Solid blazing glowing hexagonal/octagonal neon-red LED eye pod matching redline_lurker.jpg!
            core = np.clip((lv - 0.42) / 0.58, 0.0, 1.0)
            col = (red_edge[None, None, :] * (1.0 - 0.32 * (core ** 1.8)[:, :, None]) +
                   hot_core[None, None, :] * (0.32 * (core ** 1.8)[:, :, None]))
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.88 + 0.12 * core[:, :, None]), 0.0, 1.0)

        elif rect.role == "dark_bezel":
            # Sleek dark satin obsidian-gunmetal eye bezel with faint crimson rim glint!
            rim = np.clip(np.sin(math.pi * lv), 0.0, 1.0)
            col = obs_lo[None, None, :] * (1.0 - 0.45 * rim[:, :, None]) + obs_hi[None, None, :] * (0.45 * rim[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.82
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.65
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.14, 0.005, 0.005], dtype=np.float32) * rim[:, :, None]

        elif rect.role == "neon_tooth":
            # Clean solid blocky glowing glitch-red teeth with bright beveled front face!
            front_f = np.clip((lv - 0.48) / 0.52, 0.0, 1.0)
            col = (np.array([0.55, 0.015, 0.012], dtype=np.float32)[None, None, :] * (1.0 - front_f[:, :, None]) +
                   red_edge[None, None, :] * front_f[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.72 + 0.28 * front_f[:, :, None]), 0.0, 0.98)

        elif rect.role == "redline_glow":
            # Blazing 3D wireframe laser ribs, horizontal rings, knuckle ridges, and angular arm tethers!
            pulse = 0.85 + 0.15 * np.sin(2.0 * math.pi * lu * 10.0)
            ridge = 0.5 + 0.5 * np.cos(2.0 * math.pi * lv * 4.0)
            col = (red_edge[None, None, :] * (1.0 - 0.22 * ridge[:, :, None]) +
                   hot_core[None, None, :] * (0.22 * ridge[:, :, None])) * pulse[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.15
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.96, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_RedlineLurker)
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
    # Strong blazing neon-redline emission for iconic Glitch department hologram glow!
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (redline_lurker.jpg)
#   Col 2: Matched 3/4 (slight front-left 3/4 matching redline_lurker.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original loop.glb 8,711t | RIGHT: New Sculpt)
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


def setup_studio_scene(samples: int = 28, res_x: int = 560, res_y: int = 560,
                       bg_rgb=(0.216, 0.216, 0.216)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*bg_rgb, 1.0)
    bg.inputs[1].default_value = 0.75

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_area("Key", (2.0, -2.5, 2.4), (0.0, 0.0, 0.42), 185.0, 2.2, (1.0, 0.97, 0.95))
    add_area("Fill", (-2.4, -1.8, 1.5), (0.0, 0.0, 0.42), 85.0, 2.8, (0.94, 0.96, 1.0))
    add_area("Rim", (0.2, 2.6, 2.1), (0.0, 0.0, 0.44), 115.0, 2.2, (1.0, 0.92, 0.92))

    cam_d = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def aim_camera(cam, pos, target, lens_mm=50.0, vfov_deg=None):
    cam.location = Vector(pos)
    cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    if vfov_deg is not None:
        cam.data.sensor_fit = "VERTICAL"
        cam.data.sensor_height = 24.0
        cam.data.angle_y = math.radians(vfov_deg)
    else:
        cam.data.sensor_fit = "AUTO"
        cam.data.lens = lens_mm


def render_proof_sheet(glb_path: Path, preflight_data: dict, out_png: Path):
    tris = preflight_data["triangles"]
    dims = preflight_data["dims_blender"]
    h_ctr = 0.46 * dims[2]

    with tempfile.TemporaryDirectory(prefix="redline_lurker_proof_") as td:
        td = Path(td)

        # --- Studio Turntable Views (Matched 3/4, Front -Y, Side/Back 3/4) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        # Matched 3/4: slight front-left 3/4 matching redline_lurker.jpg!
        aim_camera(cam, (-0.42, -1.78, h_ctr + 0.16), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_match = td / "matched_3q.png"
        scene.render.filepath = str(p_match)
        bpy.ops.render.render(write_still=True)

        # Front (-Y)
        aim_camera(cam, (0.0, -1.85, h_ctr + 0.08), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_front = td / "front.png"
        scene.render.filepath = str(p_front)
        bpy.ops.render.render(write_still=True)

        # Side / Back 3/4
        aim_camera(cam, (1.42, 1.25, h_ctr + 0.28), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_side = td / "side_back.png"
        scene.render.filepath = str(p_side)
        bpy.ops.render.render(write_still=True)

        # --- BOPIS Cart 2.0m Comparison Bay (LEFT: Original loop.glb | RIGHT: New Sculpt) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560, bg_rgb=(0.14, 0.13, 0.15))

        def make_bay_mat(name, col, rough=0.72):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col, 1.0)
            bs.inputs["Roughness"].default_value = rough
            return m

        m_shelf = make_bay_mat("ShelfDeck", (0.28, 0.24, 0.27), 0.62)
        m_wall = make_bay_mat("ShelfBack", (0.17, 0.14, 0.17), 0.78)

        def add_box(name, loc, scale, mat):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            o = bpy.context.active_object
            o.name = name
            o.scale = scale
            o.data.materials.append(mat)

        shelf_z = 0.62
        add_box("ShelfDeck", (0.0, 0.12, shelf_z - 0.03), (2.40, 0.90, 0.06), m_shelf)
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.88), (2.40, 0.90, 0.06), m_wall)
        add_box("ShelfBack", (0.0, 0.54, shelf_z + 0.42), (2.40, 0.06, 0.96), m_wall)

        # Import original redline_lurker from loop.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
        imported = [o for o in bpy.data.objects if o not in before]
        orig_objs = [o for o in imported if o.type == "MESH" and o.name == MODEL_ID]
        for o in imported:
            if o not in orig_objs:
                bpy.data.objects.remove(o, do_unlink=True)

        if orig_objs:
            o = orig_objs[0]
            mw = o.matrix_world.copy()
            o.parent = None
            o.matrix_world.identity()
            pts = np.array([[*(mw @ v.co)] for v in o.data.vertices], dtype=np.float64)
            bmin, bmax = pts.min(axis=0), pts.max(axis=0)
            mext = float((bmax - bmin).max())
            ocx, ocy, ozmin = 0.5 * (bmin[0] + bmax[0]), 0.5 * (bmin[1] + bmax[1]), float(bmin[2])
            scale_shelf = 0.66
            for v in o.data.vertices:
                p = mw @ v.co
                v.co = Vector((
                    ((p.x - ocx) / mext) * scale_shelf - 0.44,
                    ((p.y - ocy) / mext) * scale_shelf,
                    ((p.z - ozmin) / mext) * scale_shelf + shelf_z,
                ))
            o.data.update()
            if o.data.color_attributes:
                orig_mat = bpy.data.materials.new("OrigVC")
                orig_mat.use_nodes = True
                nt = orig_mat.node_tree
                bs = nt.nodes.get("Principled BSDF")
                vc = nt.nodes.new("ShaderNodeVertexColor")
                vc.layer_name = o.data.color_attributes[0].name
                nt.links.new(vc.outputs["Color"], bs.inputs["Base Color"])
                nt.links.new(vc.outputs["Color"], bs.inputs["Emission Color"])
                bs.inputs["Emission Strength"].default_value = 0.65
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Import new redline_lurker.glb on RIGHT side of shelf
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.scale = (0.66, 0.66, 0.66)
            o.location = (0.44, 0.0, shelf_z)

        # BOPIS Cart Camera: Z=0.95m, 75 deg vFOV, 2.0m stop distance
        aim_camera(cam, (0.0, -2.0, 0.95), (0.0, 0.0, shelf_z + 0.30), vfov_deg=75.0)
        p_bopis = td / "bopis_cart.png"
        scene.render.filepath = str(p_bopis)
        bpy.ops.render.render(write_still=True)

        # --- Compose 2x5 Proof Sheet (Color top row + Rec.709 Grayscale bottom row) ---
        tile_w, tile_h = 540, 540
        ref_im = Image.open(REF_JPG).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_match = Image.open(p_match).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_front = Image.open(p_front).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_side = Image.open(p_side).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_bopis = Image.open(p_bopis).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)

        bopis_col = im_bopis.copy()
        bopis_luma = to_rec709_luma(im_bopis)
        f_tag = load_font(15, bold=True)
        for im_b, suffix in ((bopis_col, ""), (bopis_luma, " (Luma)")):
            drb = ImageDraw.Draw(im_b)
            drb.rectangle([16, tile_h - 36, 252, tile_h - 10], fill=(16, 12, 16), outline=(220, 48, 48))
            drb.text((24, tile_h - 32), f"LEFT: Original (8,711t){suffix}", fill=(245, 225, 225), font=f_tag)
            drb.rectangle([282, tile_h - 36, tile_w - 16, tile_h - 10], fill=(16, 12, 16), outline=(255, 72, 56))
            drb.text((290, tile_h - 32), f"RIGHT: New ({tris:,}t){suffix}", fill=(255, 220, 215), font=f_tag)

        col_imgs = [ref_im, im_match, im_front, im_side, bopis_col]
        luma_imgs = [to_rec709_luma(ref_im), to_rec709_luma(im_match), to_rec709_luma(im_front),
                     to_rec709_luma(im_side), bopis_luma]
        titles = [
            "Gallery Reference (redline_lurker.jpg)",
            "New Sculpt — Matched 3/4",
            "New Sculpt — Front (-Y)",
            "New Sculpt — Side/Back 3/4",
            "BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)",
        ]

        header_h = 84
        label_h = 30
        pad = 12
        rail_w = 34
        sheet_w = rail_w + pad + 5 * (tile_w + pad)
        sheet_h = header_h + 2 * (label_h + tile_h + pad) + pad
        sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 18, 22))
        dr = ImageDraw.Draw(sheet)

        f_title = load_font(24, bold=True)
        f_sub = load_font(15, bold=False)
        f_lbl = load_font(15, bold=True)

        red_pct = (1.0 - tris / ORIG_RAW_TRIS) * 100.0
        dr.rectangle([0, 0, sheet_w, header_h], fill=(38, 16, 22))
        dr.line([0, header_h - 1, sheet_w, header_h - 1], fill=(225, 42, 42), width=2)
        dr.text((18, 14),
                f"Redline Lurker (redline_lurker, Gallery #102, Glitch) — Neon Vendor Sculpt Proof Sheet ({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
                fill=(255, 238, 238), font=f_title)
        dr.text((18, 50),
                "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
                fill=(215, 168, 172), font=f_sub)

        for row_i, (row_imgs, row_name, suffix) in enumerate([
            (col_imgs, "COLOR", ""),
            (luma_imgs, "GRAYSCALE (Rec.709)", " [Luma]"),
        ]):
            ry = header_h + pad + row_i * (label_h + tile_h + pad)
            dr.rectangle([4, ry, rail_w - 4, ry + label_h + tile_h], fill=(120, 22, 30) if row_i == 0 else (58, 54, 58))
            rail_txt = Image.new("RGBA", (label_h + tile_h, rail_w - 8), (0, 0, 0, 0))
            drr = ImageDraw.Draw(rail_txt)
            drr.text(((label_h + tile_h) // 2 - 70, 5), row_name, fill=(255, 235, 235, 255), font=f_lbl)
            rail_rot = rail_txt.rotate(90, expand=True)
            sheet.paste(rail_rot, (4, ry), rail_rot)

            for c_i, (im, ttl) in enumerate(zip(row_imgs, titles)):
                cx = rail_w + pad + c_i * (tile_w + pad)
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h], fill=(44, 24, 30))
                dr.text((cx + 10, ry + 6), f"{ttl}{suffix}", fill=(246, 226, 226), font=f_lbl)
                sheet.paste(im, (cx, ry + label_h))
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h + tile_h], outline=(110, 48, 56), width=1)

        sheet.save(out_png, format="PNG")


# ---------------------------------------------------------------------------
# Main Build + Export + Preflight + Metrics + Proof Sheet Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    bpy.ops.wm.read_factory_settings(use_empty=True)
    print(f"[1/6] Building clean low-poly Redline Lurker ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_redline_lurker_mesh()
    tri_count = len(obj.data.polygons)
    print(f"      Built {len(shells_info)} shells, {tri_count} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print(f"[3/6] Exporting clean glTF 2.0 {glb_path.name}...")
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=False,
        export_extras=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_lights=False,
        export_cameras=False,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path), "--model", MODEL_ID,
         "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    raw_out = pf_proc.stdout
    j0 = raw_out.find("{")
    j1 = raw_out.rfind("}")
    preflight_data = json.loads(raw_out[j0:j1 + 1])
    preflight_path.write_text(json.dumps(preflight_data, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_data['all_passed']}")
    for k, v in preflight_data["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )

    print("[5/6] Writing metrics.json...")
    red_pct = round((1.0 - preflight_data["triangles"] / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Redline Lurker",
        "gallery_source_id": 102,
        "department": "Glitch",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_data["triangles"],
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": preflight_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_loop_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_loop_glb_note": "Original loop.glb redline_lurker was 8,711 tris vertex-color-only with 0 UVs, flat-black unlit back half, and disconnected floating hands.",
            "new_triangles": preflight_data["triangles"],
            "raw_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, preflight_data, proof_path)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_data["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
