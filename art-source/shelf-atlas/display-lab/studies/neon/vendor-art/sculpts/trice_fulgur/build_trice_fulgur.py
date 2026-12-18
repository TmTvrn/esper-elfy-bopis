#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Trice Fulgur (`trice_fulgur`, Gallery #560, Island Clawbox)

Sleek glossy obsidian-black 4-armed lightning acrobat balancing gracefully on one open ring-loop
foot with its other leg cocked high, adorned with stacked obsidian ankle bangles, a vivid
tangerine-orange popped-collar open vest, 4 orange wrist cuffs, a twisted golden hemp waist rope
with two frosted-glass alchemical flasks, three glowing vertical green eyes on a tilted obsidian
head, two lower hands cradling hollow speckled stoneware cups, two upper 3-fingered ring-tipped
hands channeling crackling electric-green lightning arcs into three radiant plasma orbs overhead!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `trice_fulgur`:
  - Target budget: ~2,400–3,600 tris (~70% reduction vs 11,046 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_TriceFulgur`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "trice_fulgur"
  - Extras: {"model": "trice_fulgur", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 `proof_sheet.png` (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/trice_fulgur"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/trice_fulgur.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "trice_fulgur"
ASSET_NAME = "trice_fulgur"
DISPLAY_NAME = "Trice Fulgur"
GALLERY_ID = 560
COLLECTION = "Island Clawbox"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TriceFulgur"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 11046  # 10,766 main + 280 trice_fulgur_shell in loop.glb
ORIG_MAX_M = 0.724
ORIG_DIMS_BLENDER = [0.6991, 0.3207, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Overlaps, >=14px Gutters for 6px Dilation)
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
        uu = min(1.0, max(0.0, u))
        vv = min(1.0, max(0.0, v))
        return (self.u0 + uu * (self.u1 - self.u0), self.v0 + vv * (self.v1 - self.v0))


def build_grid_rects(
    specs: list[tuple[str, str, dict]],
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.0070,
) -> dict[str, AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = {}
    for i, (nm, role, meta) in enumerate(specs):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.010 and rv1 > rv0 + 0.010, f"Cell too small for {nm}"
        out[nm] = AtlasRect(nm, role, ru0, rv0, ru1, rv1, meta)
    return out


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Verified Outward Winding & Zero Inconsistent Edges)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        """Assert EVERY undirected edge has exactly 2 incident faces with OPPOSITE edge directions!"""
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(
        self,
        name: str,
        role: str,
        local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: list[bool] | bool = True,
    ):
        self._verify_consistent_manifold(name, local_tris)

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

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radius: float,
        segs: int,
        rings: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ):
        """Watertight UV sphere with equator (lu=0.50, lv=0.50) facing straight -Y!"""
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

    def add_torus(
        self,
        name: str,
        role: str,
        center,
        major_r: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True,
    ):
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
                row.append(len(verts))
                verts.append(c + (R @ p))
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

    def add_loft_tube(
        self,
        name: str,
        role: str,
        points: list[tuple[float, float, float]],
        radii_xy: list[tuple[float, float] | float],
        segs: int,
        rect: AtlasRect,
        up_hint=(0.0, -1.0, 0.0),
        smooth: bool = True,
        cap_len_frac: float = 0.48,
        power: float = 1.0,
    ):
        """Parallel-transport Bishop loft tube for arms, legs, torso, cuffs, fingers & lightning arcs!"""
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = (pts[1] - pts[0]).normalized()
            elif i == n_pts - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                t = t2 if t.length < 1e-5 else t.normalized()
            tangents.append(t)

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        if n0.cross(b0).dot(t0) < 0.0:
            n0 = -n0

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

        rm_s = 0.5 * (rxy[0][0] + rxy[0][1])
        rm_e = 0.5 * (rxy[-1][0] + rxy[-1][1])
        verts = [
            pts[0] - frames[0][0] * (rm_s * cap_len_frac),
            pts[-1] + frames[-1][0] * (rm_e * cap_len_frac),
        ]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** power, ct) * rxi
                py = math.copysign(abs(st) ** power, st) * ryi
                row.append(len(verts))
                verts.append(pts[i] + ni * px + bi * py)
            rings_idx.append(row)

        tris, uvs, sm = [], [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_pts - 1):
            va = 0.08 + 0.84 * (ri / (n_pts - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_pts - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_hollow_cup(
        self,
        name: str,
        role: str,
        center_base,
        r_bot: float,
        r_top: float,
        height: float,
        wall: float,
        segs: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
    ):
        """
        True watertight thick-walled conical stoneware cup with a genuine recessed hollow interior bowl!
        UV lv layout:
          0.02..0.46 -> exterior wall (bottom to flared rim)
          0.46..0.62 -> thick rounded lip rim
          0.62..0.98 -> recessed shadowed interior cavity!
        """
        c = Vector(center_base)
        R = Euler(rot_euler, "XYZ").to_matrix()

        # Profile rings (r, z) climbing outside -> over thick rounded lip -> down hollow interior!
        profile = [
            (r_bot,                 0.002),
            (0.45 * r_bot + 0.55 * r_top, height * 0.52),
            (r_top,                 height - 0.007),
            (r_top - wall * 0.45,   height),
            (r_top - wall,          height - 0.009),
            (max(0.008, r_bot * 0.65), height * 0.22),
        ]
        verts = [
            c + (R @ Vector((0.0, 0.0, 0.0))),           # outer base center (idx 0)
            c + (R @ Vector((0.0, 0.0, height * 0.19))), # inner bowl floor center (idx 1)
        ]
        rings_idx = []
        for rad, z in profile:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(c + (R @ Vector((rad * math.cos(th), rad * math.sin(th), z))))
            rings_idx.append(row)

        tris, uvs, sm = [], [], []
        # Outer bottom cap (outward -Z)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        v_prof = [0.08, 0.28, 0.46, 0.56, 0.68, 0.90]
        for ri in range(len(profile) - 1):
            va, vb = v_prof[ri], v_prof[ri + 1]
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            # Keep sharp lip transitions crisp (flat) or smooth on curved walls
            is_sm = ri in (0, 1, 4)
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(is_sm)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(is_sm)

        # Inner bowl floor cap (outward +Z into hollow bowl!)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.90), (u1, 0.90)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_vest_shell(
        self,
        name: str,
        role: str,
        stations: list[tuple[float, float, float, float, float, float]],
        rect: AtlasRect,
        arc_segs: int = 8,
        thickness: float = 0.015,
    ):
        """
        True open-front high-collared popped orange vest built as a watertight thick-walled
        curved C-shell (wraps cleanly around back, shoulders & flared high collar while leaving
        an open vertical V-split down the -Y front chest!).
        stations: list of (z, cy, rx, ry, gap_half_deg, z_tilt_front)
        """
        # Build closed 2D cross-section loop at each Z station:
        # Outer arc from (-gap_half .. +2pi - gap_half) going around +X -> +Y (back) -> -X,
        # then stepping inward by `thickness` along the inner arc back from -X -> +Y -> +X!
        # Starting angle at -Y front-right edge: th_start = -pi/2 + gap_rad -> going CCW around +X, +Y, -X to 3pi/2 - gap_rad!
        n_st = len(stations)
        verts = []
        rings_idx = []
        for z, cy, rx, ry, gap_deg, z_front_drop in stations:
            gap = math.radians(gap_deg)
            th0 = -math.pi * 0.5 + gap
            th1 =  math.pi * 1.5 - gap
            pts_ring = []
            # Outer arc (arc_segs + 1 points)
            for k in range(arc_segs + 1):
                th = th0 + (th1 - th0) * (k / arc_segs)
                ct, st = math.cos(th), math.sin(th)
                dz = z_front_drop * max(0.0, -st)
                pts_ring.append(Vector((rx * ct, cy + ry * st, z + dz)))
            # Inner arc returning (arc_segs + 1 points, offset inward by thickness)
            irx = max(0.012, rx - thickness)
            iry = max(0.012, ry - thickness)
            for k in range(arc_segs, -1, -1):
                th = th0 + (th1 - th0) * (k / arc_segs)
                ct, st = math.cos(th), math.sin(th)
                dz = z_front_drop * max(0.0, -st)
                pts_ring.append(Vector((irx * ct, cy + iry * st, z + dz)))
            row = []
            for p in pts_ring:
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        M = 2 * (arc_segs + 1)
        tris, uvs, sm = [], [], []

        # Side walls rising from bottom station to top collar station (CCW from +Z -> outward!)
        for ri in range(n_st - 1):
            va = 0.06 + 0.88 * (ri / (n_st - 1))
            vb = 0.06 + 0.88 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(M):
                sn = (s + 1) % M
                u0 = 0.02 + 0.96 * (s / M)
                u1 = 0.02 + 0.96 * ((s + 1) / M)
                # Keep lapel vertical seams crisp, curved back/sides smooth!
                is_sm = (s < arc_segs) or (s > arc_segs and s < M - 1)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(is_sm)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(is_sm)

        # Bottom hem cap (outward -Z): bridges outer arc k..k+1 to matching inner arc (M-1-k)..(M-2-k)!
        # Side wall bottom uses r0[k] -> r0[k+1] (outer) and r0[M-2-k] -> r0[M-1-k] (inner)
        # So bottom cap MUST use outer reversed: r0[k+1] -> r0[k] -> r0[M-1-k] -> r0[M-2-k]!
        r0 = rings_idx[0]
        for k in range(arc_segs):
            o0, o1 = r0[k], r0[k + 1]
            i0, i1 = r0[M - 1 - k], r0[M - 2 - k]
            u0 = 0.02 + 0.46 * (k / arc_segs)
            u1 = 0.02 + 0.46 * ((k + 1) / arc_segs)
            tris.append((o1, o0, i0)); uvs.append(((u1, 0.06), (u0, 0.06), (u0, 0.02))); sm.append(False)
            tris.append((o1, i0, i1)); uvs.append(((u1, 0.06), (u0, 0.02), (u1, 0.02))); sm.append(False)

        # Top popped collar rim cap (outward +Z): side wall top uses rl[k+1] -> rl[k], so cap MUST use rl[k] -> rl[k+1]!
        rl = rings_idx[-1]
        for k in range(arc_segs):
            o0, o1 = rl[k], rl[k + 1]
            i0, i1 = rl[M - 1 - k], rl[M - 2 - k]
            u0 = 0.02 + 0.46 * (k / arc_segs)
            u1 = 0.02 + 0.46 * ((k + 1) / arc_segs)
            tris.append((o0, o1, i1)); uvs.append(((u0, 0.94), (u1, 0.94), (u1, 0.98))); sm.append(False)
            tris.append((o0, i1, i0)); uvs.append(((u0, 0.94), (u1, 0.98), (u0, 0.98))); sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Trice Fulgur Geometry + Deterministic Disjoint UV Atlas (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_trice_fulgur_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (55 Disjoint Islands, >=14.3px Gutters for 6px Dilation!) ===
    # Top Row (v: 0.720..0.988): 3-eye obsidian head, 3 crackling green plasma orbs, 2 stoneware cups!
    r_head  = reg(AtlasRect("head",  "obsidian_head", 0.012, 0.720, 0.246, 0.988))
    r_orb_l = reg(AtlasRect("orb_l", "plasma_orb",    0.262, 0.720, 0.396, 0.988, {"idx": 0}))
    r_orb_c = reg(AtlasRect("orb_c", "plasma_orb",    0.412, 0.720, 0.546, 0.988, {"idx": 1}))
    r_orb_r = reg(AtlasRect("orb_r", "plasma_orb",    0.562, 0.720, 0.696, 0.988, {"idx": 2}))
    r_cup_l = reg(AtlasRect("cup_l", "stoneware_cup", 0.712, 0.720, 0.842, 0.988, {"side": -1}))
    r_cup_r = reg(AtlasRect("cup_r", "stoneware_cup", 0.858, 0.720, 0.988, 0.988, {"side":  1}))

    # Row 2 (v: 0.490..0.704): Popped-collar tangerine orange vest, glossy torso, hemp rope, 2 glass flasks!
    r_vest    = reg(AtlasRect("vest",       "orange_vest",   0.012, 0.490, 0.340, 0.704))
    r_torso   = reg(AtlasRect("torso",      "obsidian_body", 0.356, 0.490, 0.506, 0.704))
    r_rope    = reg(AtlasRect("waist_rope", "hemp_rope",     0.522, 0.490, 0.668, 0.704))
    r_flask_1 = reg(AtlasRect("flask_1",    "glass_flask",   0.684, 0.490, 0.828, 0.704, {"idx": 0}))
    r_flask_2 = reg(AtlasRect("flask_2",    "glass_flask",   0.844, 0.490, 0.988, 0.704, {"idx": 1}))

    # Row 3 (v: 0.320..0.474): 10-column grid (legs, ring feet, 4 arms, 2 upper cuffs)
    r_row3 = build_grid_rects(
        [
            ("leg_stand",  "obsidian_body", {}),
            ("leg_bent",   "obsidian_body", {}),
            ("foot_stand", "obsidian_ring", {}),
            ("foot_bent",  "obsidian_ring", {}),
            ("arm_ul",     "obsidian_body", {}),
            ("arm_ur",     "obsidian_body", {}),
            ("arm_ll",     "obsidian_body", {}),
            ("arm_lr",     "obsidian_body", {}),
            ("cuff_ul",    "orange_cuff",   {}),
            ("cuff_ur",    "orange_cuff",   {}),
        ],
        cols=10,
        rows=1,
        u0=0.012,
        v0=0.320,
        u1=0.988,
        v1=0.474,
        pad=0.0070,
    )
    for r in r_row3.values():
        atlas.append(r)

    # Row 4 (v: 0.012..0.304): 12 cols x 3 rows = 36 generous slots for all remaining 34 small shells!
    row4_specs = [
        ("cuff_ll",    "orange_cuff",   {}),
        ("cuff_lr",    "orange_cuff",   {}),
        ("rope_knot",  "hemp_rope",     {}),
        ("flask_n1",   "hemp_rope",     {}),
        ("flask_n2",   "hemp_rope",     {}),
        ("bolt_hl",    "lightning_arc", {"idx": 0}),
        ("bolt_lc",    "lightning_arc", {"idx": 1}),
        ("bolt_cr",    "lightning_arc", {"idx": 2}),
        ("bolt_hr",    "lightning_arc", {"idx": 3}),
    ]
    for i in range(3):
        row4_specs.append((f"aring_s{i}", "obsidian_ring", {}))
    for i in range(3):
        row4_specs.append((f"aring_b{i}", "obsidian_ring", {}))
    for s_lbl in ("l", "r"):
        row4_specs.append((f"upalm_{s_lbl}", "obsidian_body", {}))
        for fi in range(3):
            row4_specs.append((f"ufing_{s_lbl}{fi}", "obsidian_body", {}))
            row4_specs.append((f"uring_{s_lbl}{fi}", "obsidian_ring", {}))
        row4_specs.append((f"lpalm_{s_lbl}", "obsidian_body", {}))
        row4_specs.append((f"lfing_{s_lbl}0", "obsidian_body", {}))
        row4_specs.append((f"lfing_{s_lbl}1", "obsidian_body", {}))

    r_row4 = build_grid_rects(row4_specs, cols=12, rows=3, u0=0.012, v0=0.012, u1=0.988, v1=0.304, pad=0.0070)
    for r in r_row4.values():
        atlas.append(r)

    # -----------------------------------------------------------------------
    # 1. TILTED GLOSSY OBSIDIAN 3-EYE HEAD (z = 0.62 .. 0.77)
    # -----------------------------------------------------------------------
    head_ctr = Vector((-0.012, -0.016, 0.692))
    # Tilted gracefully slightly left & upward toward the overhead plasma orbs (matching trice_fulgur.jpg!)
    head_rot = Euler((math.radians(8.0), math.radians(-16.0), math.radians(-8.0)), "XYZ")
    mb.add_sphere(
        "head",
        "obsidian_head",
        head_ctr,
        radius=1.0,
        segs=12,
        rings=7,
        rect=r_head,
        scale_xyz=(0.056, 0.064, 0.088),
        rot_euler=tuple(head_rot),
        smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. SLEEK HOURGLASS GLOSSY OBSIDIAN TORSO & PELVIS (z = 0.34 .. 0.64)
    # -----------------------------------------------------------------------
    torso_pts = [
        ( 0.000,  0.004, 0.345),  # pelvis base
        ( 0.000,  0.002, 0.388),  # rounded hips
        ( 0.002,  0.000, 0.435),  # ultra-slender acrobat waist (rope belt wraps here!)
        ( 0.000,  0.000, 0.505),  # mid chest
        (-0.002, -0.002, 0.568),  # upper chest / shoulders
        (-0.006, -0.008, 0.635),  # neck embedded inside head!
    ]
    torso_rad = [
        (0.056, 0.044),
        (0.060, 0.048),
        (0.028, 0.025),
        (0.046, 0.036),
        (0.056, 0.040),
        (0.024, 0.024),
    ]
    mb.add_loft_tube("torso", "obsidian_body", torso_pts, torso_rad, segs=8, rect=r_torso, smooth=True)

    # -----------------------------------------------------------------------
    # 3. ICONIC POPPED-COLLAR OPEN-FRONT TANGERINE-ORANGE VEST (z = 0.47 .. 0.67)
    # -----------------------------------------------------------------------
    vest_stations = [
        # (z,     cy,      rx,     ry,    gap_deg, z_front_drop)
        (0.472,  0.000,  0.066,  0.052,  24.0,    0.005),  # bottom orange vest hem
        (0.525,  0.000,  0.072,  0.056,  18.0,    0.002),  # snug chest lapel
        (0.578, -0.002,  0.078,  0.058,  20.0,    0.000),  # shoulder yoke
        (0.618, -0.004,  0.096,  0.068,  32.0,   -0.012),  # flaring high popped collar mid!
        (0.664, -0.006,  0.118,  0.080,  44.0,   -0.022),  # dramatic wide popped collar rim!
    ]
    mb.add_vest_shell("vest", "orange_vest", vest_stations, r_vest, arc_segs=8, thickness=0.015)

    # -----------------------------------------------------------------------
    # 4. TWISTED GOLDEN HEMP WAIST ROPE & TWO FROSTED GLASS ALCHEMICAL FLASKS!
    # -----------------------------------------------------------------------
    mb.add_torus(
        "waist_rope",
        "hemp_rope",
        center=(0.002, 0.000, 0.415),
        major_r=0.046,
        minor_r=0.016,
        segs_u=12,
        segs_v=5,
        rect=r_rope,
        rot_euler=(math.radians(5.0), math.radians(-8.0), 0.0),
        scale_xyz=(1.08, 0.96, 1.30),
        smooth=True,
    )
    # Rope tie knot on viewer's left (-X, character's right hip) anchoring both flasks!
    knot_pos = Vector((-0.054, -0.018, 0.402))
    mb.add_sphere("rope_knot", "hemp_rope", knot_pos, 0.019, segs=6, rings=4, rect=r_row4["rope_knot"], smooth=True)

    # Two round frosted-glass alchemical potion flasks hanging from the waist knot!
    flask_specs = [
        ("flask_1", "flask_n1", r_flask_1, Vector((-0.094, -0.010, 0.352)), 0.035),
        ("flask_2", "flask_n2", r_flask_2, Vector((-0.062, -0.038, 0.332)), 0.036),
    ]
    for fnm, nnm, frect, fpos, frad in flask_specs:
        mb.add_sphere(fnm, "glass_flask", fpos, frad, segs=8, rings=5, rect=frect, smooth=True)
        neck_dir = (knot_pos - fpos).normalized()
        n_start = fpos + neck_dir * (frad * 0.72)
        n_end = knot_pos - neck_dir * 0.004
        mb.add_loft_tube(nnm, "hemp_rope", [tuple(n_start), tuple(n_end)], [0.009, 0.010], segs=5, rect=r_row4[nnm], smooth=False)

    # -----------------------------------------------------------------------
    # 5. ACROBAT ONE-LEGGED STANCE + 6 STACKED ANKLE BANGLES + 2 RING-LOOP FEET!
    # -----------------------------------------------------------------------
    # Standing leg (viewer's left, -X): descends from left hip to FLAT HORIZONTAL RING-LOOP FOOT on Z = 0.000!
    leg_s_pts = [
        (-0.036,  0.004, 0.375),  # left hip deeply embedded in pelvis
        (-0.044, -0.004, 0.295),  # upper thigh
        (-0.040, -0.012, 0.222),  # sleek knee
        (-0.056, -0.004, 0.145),  # mid shin (3 stacked ankle bangles wrap here!)
        (-0.062,  0.006, 0.068),  # slender lower ankle
        (-0.062,  0.010, 0.016),  # anchored into back rim of horizontal foot ring!
    ]
    leg_s_rad = [0.034, 0.030, 0.022, 0.018, 0.012, 0.011]
    mb.add_loft_tube("leg_stand", "obsidian_body", leg_s_pts, leg_s_rad, segs=8, rect=r_row3["leg_stand"], smooth=True)

    # Standing OPEN RING-LOOP FOOT resting 100% FLAT on Z = 0.000! (minor_r = 0.012, center z = 0.012 -> Z_min == 0.0!)
    mb.add_torus(
        "foot_stand",
        "obsidian_ring",
        center=(-0.062, -0.016, 0.012),
        major_r=0.028,
        minor_r=0.012,
        segs_u=10,
        segs_v=5,
        rect=r_row3["foot_stand"],
        rot_euler=(0.0, 0.0, 0.0),
        smooth=True,
    )

    # 3 stacked glossy obsidian ankle bangles around standing lower shin!
    for i, (bz, bmr) in enumerate([(0.106, 0.024), (0.136, 0.028), (0.166, 0.030)]):
        mb.add_torus(
            f"aring_s{i}",
            "obsidian_ring",
            center=(-0.056 + i * 0.003, -0.002, bz),
            major_r=bmr,
            minor_r=0.0125,
            segs_u=8,
            segs_v=5,
            rect=r_row4[f"aring_s{i}"],
            rot_euler=(math.radians(4.0), math.radians(-8.0), 0.0),
            smooth=True,
        )

    # Raised cocked leg (viewer's right, +X): high acrobatic bent knee + tucked shin + tilted RING-LOOP FOOT!
    leg_b_pts = [
        (0.036,  0.004, 0.375),  # right hip deeply embedded in pelvis
        (0.095, -0.008, 0.365),  # raised horizontal thigh
        (0.146, -0.020, 0.345),  # high bent acrobat knee!
        (0.108, -0.014, 0.296),  # upper tucked shin (3 ankle bangles wrap here!)
        (0.072, -0.010, 0.250),  # lower tucked ankle
        (0.056, -0.014, 0.228),  # anchored into raised ring-loop foot!
    ]
    leg_b_rad = [0.034, 0.030, 0.024, 0.018, 0.013, 0.011]
    mb.add_loft_tube("leg_bent", "obsidian_body", leg_b_pts, leg_b_rad, segs=8, rect=r_row3["leg_bent"], smooth=True)

    # Raised tilted OPEN RING-LOOP FOOT!
    mb.add_torus(
        "foot_bent",
        "obsidian_ring",
        center=(0.048, -0.022, 0.202),
        major_r=0.026,
        minor_r=0.011,
        segs_u=10,
        segs_v=5,
        rect=r_row3["foot_bent"],
        rot_euler=(math.radians(70.0), math.radians(-22.0), math.radians(28.0)),
        smooth=True,
    )

    # 3 stacked glossy obsidian ankle bangles around raised bent shin!
    shin_p0 = Vector((0.124, -0.016, 0.318))
    shin_p1 = Vector((0.078, -0.011, 0.262))
    for i, t in enumerate([0.16, 0.50, 0.84]):
        bp = shin_p0.lerp(shin_p1, t)
        mb.add_torus(
            f"aring_b{i}",
            "obsidian_ring",
            center=bp,
            major_r=0.028 - i * 0.0025,
            minor_r=0.012,
            segs_u=8,
            segs_v=5,
            rect=r_row4[f"aring_b{i}"],
            rot_euler=(math.radians(8.0), math.radians(-40.0), 0.0),
            smooth=True,
        )

    # -----------------------------------------------------------------------
    # 6. FOUR SLEEK GLOSSY OBSIDIAN ARMS + 4 ORANGE CUFFS + RING HANDS & STONEWARE CUPS!
    # -----------------------------------------------------------------------
    upper_hand_anchors = {}

    for side, s_lbl in ((-1, "l"), (1, "r")):
        # === UPPER ARM (Shoulder -> horizontal elbow -> angled up through orange cuff -> 3-ring hand!) ===
        ua_pts = [
            (side * 0.042,  0.000, 0.560),  # shoulder deeply embedded in torso & vest!
            (side * 0.118, -0.004, 0.556),  # upper arm
            (side * 0.194, -0.010, 0.558),  # crisp bent elbow!
            (side * 0.232, -0.016, 0.606),  # forearm rising
            (side * 0.266, -0.020, 0.654),  # wrist entering orange cuff & upper hand!
        ]
        ua_rad = [0.022, 0.016, 0.016, 0.015, 0.014]
        mb.add_loft_tube(f"arm_u{s_lbl}", "obsidian_body", ua_pts, ua_rad, segs=6, rect=r_row3[f"arm_u{s_lbl}"], smooth=True)

        # Vivid orange cloth wrist cuff around upper wrist!
        u_dir = (Vector(ua_pts[-1]) - Vector(ua_pts[-2])).normalized()
        c_ctr = Vector(ua_pts[-1]) - u_dir * 0.012
        mb.add_loft_tube(
            f"cuff_u{s_lbl}",
            "orange_cuff",
            [tuple(c_ctr - u_dir * 0.016), tuple(c_ctr), tuple(c_ctr + u_dir * 0.016)],
            [0.021, 0.022, 0.023],
            segs=8,
            rect=r_row3[f"cuff_u{s_lbl}"],
            smooth=False,
        )

        # Upper cupped palm + THREE (3) curved glossy fingers EACH ending in an OPEN RING EYELET!
        palm_u = Vector(ua_pts[-1]) + u_dir * 0.018
        mb.add_sphere(
            f"upalm_{s_lbl}",
            "obsidian_body",
            palm_u,
            radius=0.020,
            segs=6,
            rings=4,
            rect=r_row4[f"upalm_{s_lbl}"],
            scale_xyz=(1.25, 0.90, 0.85),
            smooth=True,
        )

        # 3 splaying upward fingers + 3 circular fingertip ring loops!
        fing_offsets = [
            # (fi, mid_delta, tip_delta)
            (0, Vector((side * 0.042, -0.008, 0.016)), Vector((side * 0.068, -0.010, 0.036))),  # outer ring finger
            (1, Vector((side * 0.024,  0.006, 0.034)), Vector((side * 0.040,  0.008, 0.064))),  # tall middle ring finger
            (2, Vector((-side * 0.016, -0.006, 0.028)), Vector((-side * 0.024, -0.008, 0.056))), # inner thumb ring finger
        ]
        for fi, d_mid, d_tip in fing_offsets:
            p_mid = palm_u + d_mid
            p_tip = palm_u + d_tip
            mb.add_loft_tube(
                f"ufing_{s_lbl}{fi}",
                "obsidian_body",
                [tuple(palm_u), tuple(p_mid), tuple(p_tip)],
                [0.0085, 0.0075, 0.0068],
                segs=5,
                rect=r_row4[f"ufing_{s_lbl}{fi}"],
                smooth=True,
            )
            # Open circular fingertip ring eyelet (iconic trice_fulgur signature detail!)
            f_dir = (p_tip - p_mid).normalized()
            ring_ctr = p_tip + f_dir * 0.012
            mb.add_torus(
                f"uring_{s_lbl}{fi}",
                "obsidian_ring",
                center=ring_ctr,
                major_r=0.0135,
                minor_r=0.0052,
                segs_u=6,
                segs_v=4,
                rect=r_row4[f"uring_{s_lbl}{fi}"],
                rot_euler=(math.radians(90.0), 0.0, math.radians(-side * 12.0)),
                smooth=False,
            )
            if fi == 1:
                upper_hand_anchors[s_lbl] = ring_ctr  # anchor point for crackling lightning discharge!

        # === LOWER ARM (Lower vest armhole -> elbow -> horizontal forearm -> orange cuff -> cup hand!) ===
        la_pts = [
            (side * 0.040,  0.000, 0.515),  # lower shoulder embedded in torso & vest
            (side * 0.095, -0.006, 0.478),  # upper arm dropping
            (side * 0.145, -0.012, 0.436),  # sharp lower elbow!
            (side * 0.212, -0.018, 0.434),  # horizontal forearm
            (side * 0.268, -0.022, 0.436),  # wrist entering orange cuff & cup hand!
        ]
        la_rad = [0.020, 0.015, 0.015, 0.014, 0.014]
        mb.add_loft_tube(f"arm_l{s_lbl}", "obsidian_body", la_pts, la_rad, segs=6, rect=r_row3[f"arm_l{s_lbl}"], smooth=True)

        # Vivid orange cloth wrist cuff around lower wrist!
        l_dir = (Vector(la_pts[-1]) - Vector(la_pts[-2])).normalized()
        lc_ctr = Vector(la_pts[-1]) - l_dir * 0.016
        mb.add_loft_tube(
            f"cuff_l{s_lbl}",
            "orange_cuff",
            [tuple(lc_ctr - l_dir * 0.015), tuple(lc_ctr), tuple(lc_ctr + l_dir * 0.015)],
            [0.020, 0.022, 0.022],
            segs=8,
            rect=r_row4[f"cuff_l{s_lbl}"],
            smooth=False,
        )

        # Lower hand palm cradling the hollow speckled cream ceramic cup!
        cup_base = Vector((side * 0.296, -0.022, 0.435))
        mb.add_sphere(
            f"lpalm_{s_lbl}",
            "obsidian_body",
            cup_base + Vector((-side * 0.010, 0.0, -0.004)),
            radius=0.024,
            segs=6,
            rings=4,
            rect=r_row4[f"lpalm_{s_lbl}"],
            scale_xyz=(1.45, 1.05, 0.72),
            smooth=True,
        )
        # Two curved gripping obsidian fingers wrapping upward around the outer cup base!
        for fi, dy_f in enumerate((-0.016, +0.014)):
            f_pts = [
                (cup_base.x + side * 0.008, cup_base.y + dy_f * 0.7, cup_base.z - 0.006),
                (cup_base.x + side * 0.036, cup_base.y + dy_f * 1.1, cup_base.z + 0.006),
                (cup_base.x + side * 0.044, cup_base.y + dy_f * 1.0, cup_base.z + 0.036),
            ]
            mb.add_loft_tube(f"lfing_{s_lbl}{fi}", "obsidian_body", f_pts, [0.0085, 0.008, 0.0065], segs=5, rect=r_row4[f"lfing_{s_lbl}{fi}"], smooth=True)

        # Hollow tapered cream stoneware cup/bowl resting solidly inside the lower hand!
        cup_rect = r_cup_l if side < 0 else r_cup_r
        mb.add_hollow_cup(
            f"cup_{s_lbl}",
            "stoneware_cup",
            center_base=cup_base,
            r_bot=0.024,
            r_top=0.068,
            height=0.098,
            wall=0.011,
            segs=10,
            rect=cup_rect,
            rot_euler=(math.radians(4.0), math.radians(-side * 4.0), 0.0),
        )

    # -----------------------------------------------------------------------
    # 7. THREE RADIANT ELECTRIC-GREEN PLASMA ORBS & 4 CRACKLING LIGHTNING ARCS!
    # -----------------------------------------------------------------------
    # Anchored seamlessly into a SINGLE connected contact assembly via the iconic green lightning arcs
    # leaping from the upper ring-tipped hands -> left/right orbs -> high center orb (matching trice_fulgur.jpg!)
    orb_l_pos = Vector((-0.262, -0.018, 0.806))
    orb_c_pos = Vector(( 0.000, -0.010, 0.942))
    orb_r_pos = Vector(( 0.262, -0.018, 0.806))

    mb.add_sphere("orb_l", "plasma_orb", orb_l_pos, 0.056, segs=10, rings=6, rect=r_orb_l, smooth=True)
    mb.add_sphere("orb_c", "plasma_orb", orb_c_pos, 0.058, segs=10, rings=6, rect=r_orb_c, smooth=True)
    mb.add_sphere("orb_r", "plasma_orb", orb_r_pos, 0.056, segs=10, rings=6, rect=r_orb_r, smooth=True)

    def make_jagged_bolt(p_start: Vector, p_end: Vector, n_segs: int, arch_z: float, jitter: float, seed: int):
        rng = np.random.default_rng(seed)
        pts = []
        for k in range(n_segs + 1):
            t = k / n_segs
            p = p_start.lerp(p_end, t)
            arch = math.sin(t * math.pi)
            p.z += arch_z * arch
            if 0 < k < n_segs:
                # Crisp zigzag lightning kinks!
                sgn = 1.0 if (k % 2 == 0) else -1.0
                p.x += float(rng.uniform(-0.6, 0.6)) * jitter
                p.y += float(rng.uniform(-0.8, 0.8)) * jitter
                p.z += sgn * jitter * float(rng.uniform(0.65, 1.15))
            pts.append(tuple(p))
        return pts

    # 1. Left upper ring-finger -> Left Plasma Orb
    b_hl = make_jagged_bolt(upper_hand_anchors["l"], orb_l_pos, n_segs=4, arch_z=0.005, jitter=0.009, seed=11)
    mb.add_loft_tube("bolt_hl", "lightning_arc", b_hl, [0.0055, 0.0048, 0.0052, 0.0048, 0.0060], segs=4, rect=r_row4["bolt_hl"], smooth=False)

    # 2. Left Plasma Orb -> High Center Plasma Orb (iconic overarching lightning arc!)
    b_lc = make_jagged_bolt(orb_l_pos, orb_c_pos, n_segs=6, arch_z=0.036, jitter=0.013, seed=23)
    mb.add_loft_tube("bolt_lc", "lightning_arc", b_lc, [0.0065, 0.0055, 0.0060, 0.0052, 0.0060, 0.0055, 0.0065], segs=4, rect=r_row4["bolt_lc"], smooth=False)

    # 3. High Center Plasma Orb -> Right Plasma Orb (iconic overarching lightning arc!)
    b_cr = make_jagged_bolt(orb_c_pos, orb_r_pos, n_segs=6, arch_z=0.036, jitter=0.013, seed=37)
    mb.add_loft_tube("bolt_cr", "lightning_arc", b_cr, [0.0065, 0.0055, 0.0060, 0.0052, 0.0060, 0.0055, 0.0065], segs=4, rect=r_row4["bolt_cr"], smooth=False)

    # 4. Right Plasma Orb -> Right upper ring-finger
    b_hr = make_jagged_bolt(orb_r_pos, upper_hand_anchors["r"], n_segs=4, arch_z=0.005, jitter=0.009, seed=49)
    mb.add_loft_tube("bolt_hr", "lightning_arc", b_hr, [0.0060, 0.0048, 0.0052, 0.0048, 0.0055], segs=4, rect=r_row4["bolt_hr"], smooth=False)

    # -----------------------------------------------------------------------
    # Normalize to exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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
# Procedural 4 x 1024x1024 Obsidian, Tangerine Vest & Electric-Green Plasma PBR Painter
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


def _rect_to_px(rect: AtlasRect, pad_px: int = BLEED_PX):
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

    OBS_DK     = np.array([0.032, 0.028, 0.036], dtype=np.float32) # deep glossy obsidian-lacquer black
    OBS_HI     = np.array([0.085, 0.078, 0.092], dtype=np.float32) # warm gunmetal-obsidian sheen
    ORANGE_HI  = np.array([0.96, 0.36, 0.04], dtype=np.float32)    # vivid tangerine canvas highlight
    ORANGE_LO  = np.array([0.52, 0.14, 0.015], dtype=np.float32)   # rich burnt-orange fold shadow
    ROPE_HI    = np.array([0.76, 0.58, 0.32], dtype=np.float32)    # golden hemp rope highlight
    ROPE_LO    = np.array([0.38, 0.25, 0.12], dtype=np.float32)    # deep braided rope groove
    CUP_HI     = np.array([0.80, 0.74, 0.64], dtype=np.float32)    # warm speckled cream stoneware
    CUP_LO     = np.array([0.46, 0.40, 0.33], dtype=np.float32)    # interior stoneware cup shadow
    PLASMA_WHT = np.array([0.96, 1.00, 0.90], dtype=np.float32)    # hot white-lime plasma core
    PLASMA_GRN = np.array([0.28, 0.98, 0.24], dtype=np.float32)    # electric neon fulgur green
    PLASMA_DK  = np.array([0.06, 0.36, 0.09], dtype=np.float32)    # crackling emerald plasma shell

    alb = np.full((H, W, 3), OBS_DK, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.20
    orm[:, :, 2] = 0.12
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=BLEED_PX)

        if rect.role == "obsidian_head":
            # === SLEEK GLOSSY OBSIDIAN HEAD WITH 3 PERFECTLY CIRCULAR VERTICAL GLOWING EYES! ===
            n_o = _smooth_noise_2d(lu, lv, seed=11, freq_u=6.0, freq_v=6.0, octaves=3)
            col = OBS_DK[None, None, :] * (1.0 - n_o[:, :, None]) + OBS_HI[None, None, :] * n_o[:, :, None]
            em_acc = np.zeros_like(col)
            eye_any = np.zeros_like(lu)

            # Compensate both equirectangular 2:1 squeeze AND head's 0.056:0.088 vertical elongation -> round glowing circles!
            for ev in (0.31, 0.51, 0.71):
                dx = (lu - 0.50) * 1.42
                dy = (lv - ev) * 1.48
                d = np.sqrt(dx * dx + dy * dy)
                core = np.clip((0.068 - d) / 0.018, 0.0, 1.0)
                halo = np.clip((0.125 - d) / 0.062, 0.0, 1.0) ** 1.7
                col = col * (1.0 - 0.72 * halo[:, :, None]) + PLASMA_GRN[None, None, :] * (0.72 * halo[:, :, None])
                col = col * (1.0 - core[:, :, None]) + PLASMA_WHT[None, None, :] * core[:, :, None]
                em_acc = np.maximum(
                    em_acc,
                    PLASMA_GRN[None, None, :] * (0.85 * halo[:, :, None]) + PLASMA_WHT[None, None, :] * (1.00 * core[:, :, None]),
                )
                eye_any = np.maximum(eye_any, core)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 - 0.08 * eye_any, 0.06, 0.22)
            orm[y0:y1, x0:x1, 2] = np.clip(0.22 * (1.0 - eye_any), 0.0, 0.25)
            nrm[y0:y1, x0:x1] = _height_to_normal(n_o, strength=0.45)
            emi[y0:y1, x0:x1] = np.clip(em_acc, 0.0, 1.0)

        elif rect.role in ("obsidian_body", "obsidian_ring"):
            # === SLEEK GLOSSY LACQUERED OBSIDIAN LIMBS, TORSO, ANKLE BANGLES & RING FEET ===
            n_b = _smooth_noise_2d(lu, lv, seed=21 + idx, freq_u=6.0, freq_v=8.0, octaves=3)
            col = OBS_DK[None, None, :] * (1.0 - n_b[:, :, None]) + OBS_HI[None, None, :] * n_b[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.16 if rect.role == "obsidian_ring" else 0.19
            orm[y0:y1, x0:x1, 2] = 0.28 if rect.role == "obsidian_ring" else 0.18
            nrm[y0:y1, x0:x1] = _height_to_normal(n_b, strength=0.55)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("orange_vest", "orange_cuff"):
            # === VIVID WOVEN TANGERINE-ORANGE CANVAS VEST & WRIST CUFFS ===
            n_v = _smooth_noise_2d(lu, lv, seed=41 + idx, freq_u=8.0, freq_v=8.0, octaves=4)
            weave = 0.5 + 0.25 * np.sin(lu * 190.0) + 0.25 * np.sin(lv * 170.0)
            h_v = np.clip(0.55 * n_v + 0.45 * weave, 0.0, 1.0)
            col = ORANGE_LO[None, None, :] * (1.0 - h_v[:, :, None]) + ORANGE_HI[None, None, :] * h_v[:, :, None]

            if rect.role == "orange_vest":
                inner_m = np.clip((lu - 0.49) / 0.03, 0.0, 1.0)
                col = col * (1.0 - 0.36 * inner_m[:, :, None]) + ORANGE_LO[None, None, :] * (0.36 * inner_m[:, :, None])
                rim_m = np.maximum(np.clip((lv - 0.90) / 0.05, 0.0, 1.0), np.clip((0.08 - lv) / 0.05, 0.0, 1.0))
                col = np.clip(col * (1.0 + 0.16 * rim_m[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_v, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.74 - 0.14 * h_v, 0.56, 0.80)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_v, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "hemp_rope":
            # === TWISTED GOLDEN-TAN HEMP WAIST ROPE & FLASK CORKS ===
            n_r = _smooth_noise_2d(lu, lv, seed=61 + idx, freq_u=12.0, freq_v=8.0, octaves=3)
            braid = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 18.0 + lv * 3.0 + 0.3 * n_r))
            h_r = np.clip(0.65 * braid + 0.35 * n_r, 0.0, 1.0)
            col = ROPE_LO[None, None, :] * (1.0 - h_r[:, :, None]) + ROPE_HI[None, None, :] * h_r[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.38 * braid, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.82
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_r, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glass_flask":
            # === OPAQUE GLOSSY FROSTED-GLASS / PEARL-CRYSTAL ALCHEMICAL FLASKS ===
            n_g = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=6.0, freq_v=6.0, octaves=3)
            sheen = np.exp(-(((lv - 0.62) / 0.24) ** 2))
            base_g = np.array([0.40, 0.39, 0.38], dtype=np.float32)
            hi_g   = np.array([0.82, 0.80, 0.77], dtype=np.float32)
            col = base_g[None, None, :] * (1.0 - sheen[:, :, None]) + hi_g[None, None, :] * sheen[:, :, None]
            col = col * (0.90 + 0.14 * n_g[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.32
            nrm[y0:y1, x0:x1] = _height_to_normal(n_g, strength=0.30)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "stoneware_cup":
            # === SMOOTH SPECKLED MATTE-SATIN CREAM STONEWARE CONICAL CUPS ===
            n_c = _smooth_noise_2d(lu, lv, seed=81 + idx, freq_u=10.0, freq_v=12.0, octaves=4)
            speck = _smooth_noise_2d(lu, lv, seed=93 + idx, freq_u=36.0, freq_v=36.0, octaves=2)
            rings = 0.5 + 0.5 * np.sin(lv * 48.0)
            h_c = np.clip(0.65 * n_c + 0.15 * rings + 0.20 * speck, 0.0, 1.0)
            col = CUP_LO[None, None, :] * (1.0 - h_c[:, :, None]) + CUP_HI[None, None, :] * h_c[:, :, None]

            inside_m = np.clip((lv - 0.58) / 0.18, 0.0, 1.0)
            col = col * (1.0 - 0.42 * inside_m[:, :, None]) + (CUP_LO * 0.65)[None, None, :] * (0.42 * inside_m[:, :, None])
            flecks = np.clip((0.26 - speck) / 0.12, 0.0, 1.0) * 0.42
            col = col * (1.0 - flecks[:, :, None]) + np.array([0.28, 0.22, 0.18], dtype=np.float32)[None, None, :] * flecks[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_c - 0.30 * inside_m, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 - 0.12 * h_c, 0.48, 0.74)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * rings + 0.70 * n_c, strength=0.85)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "plasma_orb":
            # === RADIANT ELECTRIC-GREEN FULGUR PLASMA ORBS WITH CRISP CRACKLING FILIGREE! ===
            o_idx = rect.meta.get("idx", idx)
            w1 = _smooth_noise_2d(lu, lv, seed=111 + o_idx * 17, freq_u=5.0, freq_v=5.0, octaves=4)
            w2 = _smooth_noise_2d(lu, lv, seed=131 + o_idx * 17, freq_u=9.0, freq_v=9.0, octaves=3)
            # Crisp high-contrast electric lightning tendrils crackling across darker emerald plasma!
            a1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.2 + lv * 2.1 + 1.5 * w1)))
            a2 = np.abs(np.sin(2.0 * math.pi * (lu * 2.6 - lv * 3.4 + 1.4 * w2)))
            bolt_web = np.clip(1.0 - np.minimum(a1, a2) * 5.6, 0.0, 1.0) ** 1.35

            dx = (lu - 0.50) * 1.45
            dy = (lv - 0.50) * 1.15
            rad = np.sqrt(dx * dx + dy * dy)
            core = np.clip(1.0 - (rad / 0.38) ** 1.8, 0.0, 1.0)

            col = PLASMA_DK[None, None, :] * (1.0 - 0.78 * w1[:, :, None]) + PLASMA_GRN[None, None, :] * (0.78 * w1[:, :, None])
            col = col * (1.0 - 0.85 * core[:, :, None]) + PLASMA_WHT[None, None, :] * (0.85 * core[:, :, None])
            col = col * (1.0 - 0.92 * bolt_web[:, :, None]) + PLASMA_WHT[None, None, :] * (0.92 * bolt_web[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * bolt_web + 0.35 * w2, strength=2.2)
            # High-contrast emissive: hot white-green core + bright electric filigree over rich emerald plasma!
            emi[y0:y1, x0:x1] = np.clip(
                PLASMA_GRN[None, None, :] * (0.28 + 0.36 * w1[:, :, None])
                + PLASMA_WHT[None, None, :] * (0.82 * bolt_web[:, :, None] + 0.78 * core[:, :, None]),
                0.0,
                1.0,
            )

        elif rect.role == "lightning_arc":
            # === CRACKLING ELECTRIC-GREEN 3D LIGHTNING DISCHARGE BOLTS ===
            n_l = _smooth_noise_2d(lu, lv, seed=161 + idx, freq_u=6.0, freq_v=14.0, octaves=3)
            col = PLASMA_GRN[None, None, :] * (1.0 - 0.65 * n_l[:, :, None]) + PLASMA_WHT[None, None, :] * (0.65 * n_l[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.15
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                PLASMA_GRN[None, None, :] * 0.68 + PLASMA_WHT[None, None, :] * (0.48 * n_l[:, :, None] + 0.22),
                0.0,
                1.0,
            )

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
# Single OPAQUE PBR Material (M_TriceFulgur)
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
    bsdf.inputs["Emission Strength"].default_value = 1.25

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
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    srgb = np.where(y <= 0.0031308, y * 12.92, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    u8 = np.clip(np.round(srgb * 255.0), 0, 255).astype(np.uint8)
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

    world = bpy.data.worlds.new("TriceFulgur_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.48, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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
    add_area_light("Key_FL",  (-1.60, -2.30, 2.05), t, 175.0, 1.6, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 130.0, 1.8, (0.97, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 155.0, 1.6, (0.98, 1.0, 0.96))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t, 115.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.24, 0.24, 0.26), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="trice_fulgur_proof_"))
    try:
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

        # Matched 3/4 matching trice_fulgur.jpg (slight front-left 3/4 showing all 4 arms, 3 orbs, flasks & leg pose!)
        im_3q = render_view("matched_3q", (-0.42, -1.80, 0.62), (0.0, 0.0, 0.50), lens=50.0)
        # Front (-Y) straight-on view into 3 glowing green eyes, popped orange vest, cups & lightning arc!
        im_front = render_view("front", (0.0, -1.86, 0.52), (0.0, 0.0, 0.50), lens=50.0)
        # Side/Back 3/4 showcasing popped collar, 4 arms, stacked bangles, ring feet & flasks!
        im_back_3q = render_view("side_back", (1.15, 1.48, 0.66), (0.0, 0.0, 0.50), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 11,046t | RIGHT: New) at max_m = 0.724m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
        orig_objs = []
        for o in list(bpy.data.objects):
            if o.name in (MODEL_ID, f"{MODEL_ID}_shell"):
                orig_objs.append(o)
                o.name = f"orig_{o.name}"
            else:
                bpy.data.objects.remove(o, do_unlink=True)
        assert orig_objs

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        assert len(new_objs) == 1
        new_obj = new_objs[0]

        SHELF_Z = 0.56
        SHELF_SCALE = ORIG_MAX_M  # exact 0.724m world scale!
        X_SEP = 0.42
        for oo in orig_objs:
            oo.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
            oo.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.6, 0.85, 0.06), color_rgb=(0.24, 0.24, 0.26), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.94), (2.6, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.48, SHELF_Z + 0.46), (2.6, 0.05, 0.98), color_rgb=(0.18, 0.18, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.36))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.36), vfov_deg=75.0)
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
            for txt, cx in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
                bb = draw.textbbox((0, 0), txt, font=f)
                tw, th = bb[2] - bb[0], bb[3] - bb[1]
                x0, y0 = cx - tw // 2 - 7, h - th - 18
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 28, 22), outline=(88, 232, 72))
                draw.text((x0 + 7, y0 + 3), txt, fill=(244, 252, 244), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (trice_fulgur.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Triad)", im_front, to_rec709_luma(im_front)),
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

        sheet = Image.new("RGB", (W_out, H_out), (16, 20, 18))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(24, 30, 26))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(88, 232, 72), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(246, 252, 246),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(198, 224, 204),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (36, 124, 48), 1),
            ("GRAYSCALE (Rec.709)", (58, 62, 60), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 252, 246, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(28, 36, 30))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(240, 248, 242), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(76, 152, 82), width=1)

        sheet.save(out_path, format="PNG")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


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

    print(f"[1/6] Building {MODEL_ID} 4-armed lightning acrobat & 3 plasma orbs mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_trice_fulgur_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x {TEX_SIZE}x{TEX_SIZE} PBR textures ({BLEED_PX}px UV gutter dilation)...")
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

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run(
        [
            sys.executable,
            str(PREFLIGHT_SCRIPT),
            str(glb_path),
            "--model",
            MODEL_ID,
            "--expected-assemblies",
            str(EXPECTED_ASSEMBLIES),
        ],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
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
    metrics = {
        "asset": ASSET_NAME,
        "display_name": DISPLAY_NAME,
        "model": MODEL_ID,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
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
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "max_m_shelf": ORIG_MAX_M,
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
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_pack": "scenery/loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_delta": tri_count - ORIG_RAW_TRIS,
            "reduction_vs_raw_pct": red_raw,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0 or vm_res.returncode != 0:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
