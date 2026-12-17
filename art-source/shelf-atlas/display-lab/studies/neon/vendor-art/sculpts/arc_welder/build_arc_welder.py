#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `arc_welder` (Arc Welter — Gallery Source #54, home: forge, scenery/station.glb, 5,602 raw tris).

Design Note:
  Powerhouse hammered-steel forge golem in a wide braced power stance wearing a
  chiseled bronze-iron welding shield mask with a blazing electric violet-white
  cyclops eye dot, a flared burnt-orange leather duster coat with high popped
  collar and heavy welding wrist gauntlets, a diagonal brown leather bandolier
  carrying a 4-loop coil of dark welding cable over his left shoulder, gripping
  double-rod industrial welding tongs crackling with a bright purple-white plasma arc.

Budget & Contract:
  - Target: ~2,200–3,400 tris (>40% reduction vs 5,602 raw tris in station.glb)
  - Single OPAQUE PBR material (`M_ArcWelder`), 4x1024x1024 PNGs packed into GLB
    with 6px UV gutter dilation and generous inter-material margins (zero seam bleed)
  - Root node named "arc_welder", extras: {"model": "arc_welder", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - 1 scene, 1 node, 1 mesh, 1 material, identity transform, alphaMode == OPAQUE
  - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes node tools/check-sculpt.mjs AND neon_preflight.py (12/12 PASS)
"""

from __future__ import annotations

import json
import math
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "arc_welder.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/arc_welder.jpg"
STATION_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "arc_welder"
DISPLAY_NAME = "Arc Welter"
GALLERY_SOURCE = 54
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ArcWelder"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 5602
ORIGINAL_DIMS_BLENDER = [1.0, 0.77706, 0.93692]
SHELF_MAX_M = 0.504


# ---------------------------------------------------------------------------
# Atlas Rectangle Registry (strict non-overlapping + 6px-safe margins)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, u: float, v: float, inset: float = 0.0025) -> tuple[float, float]:
        du = self.u1 - self.u0
        dv = self.v1 - self.v0
        iu = min(inset, du * 0.10)
        iv = min(inset, dv * 0.10)
        return (
            self.u0 + iu + max(0.0, min(1.0, u)) * (du - 2.0 * iu),
            self.v0 + iv + max(0.0, min(1.0, v)) * (dv - 2.0 * iv),
        )


def build_grid_rects(
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.006
) -> list[AtlasRect]:
    assert cols * rows >= count
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v0 + r * ch + pad
        rv1 = v0 + (r + 1) * ch - pad
        out.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1))
    return out


# ---------------------------------------------------------------------------
# Watertight Analytic MeshBuilder (positive signed volume + outward cap winding)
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
                   rect: AtlasRect, smooth_flags: bool | list[bool] = True):
        # Enforce positive signed volume so ALL faces (including flat soles, boots, disks, cuffs) wind outward!
        vol = 0.0
        for a, b, c in local_tris:
            vol += local_verts[a].dot(local_verts[b].cross(local_verts[c])) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for a, b, c in local_tris]
            local_uvs = [(ua, uc, ub) for ua, ub, uc in local_uvs]
            vol = -vol

        base = len(self.verts)
        self.verts.extend(local_verts)
        sm_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, sm_list):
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

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), front_hero_uv: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        pts = [
            Vector((-hx, -hy, -hz)), Vector(( hx, -hy, -hz)),
            Vector(( hx,  hy, -hz)), Vector((-hx,  hy, -hz)),
            Vector((-hx, -hy,  hz)), Vector(( hx, -hy,  hz)),
            Vector(( hx,  hy,  hz)), Vector((-hx,  hy,  hz)),
        ]
        verts = [c + (R @ p) for p in pts]
        if front_hero_uv:
            faces_spec = [
                ((0, 1, 5, 4), (0.01, 0.01, 0.58, 0.99)),  # Front (-Y) hero face!
                ((2, 3, 7, 6), (0.61, 0.43, 0.99, 0.99)),
                ((3, 0, 4, 7), (0.61, 0.22, 0.78, 0.40)),
                ((1, 2, 6, 5), (0.81, 0.22, 0.99, 0.40)),
                ((4, 5, 6, 7), (0.61, 0.01, 0.78, 0.19)),
                ((3, 2, 1, 0), (0.81, 0.01, 0.99, 0.19)),
            ]
        else:
            faces_spec = [
                ((0, 1, 5, 4), (0.02, 0.52, 0.31, 0.98)),
                ((2, 3, 7, 6), (0.35, 0.52, 0.64, 0.98)),
                ((3, 0, 4, 7), (0.68, 0.52, 0.98, 0.98)),
                ((1, 2, 6, 5), (0.02, 0.02, 0.31, 0.48)),
                ((4, 5, 6, 7), (0.35, 0.02, 0.64, 0.48)),
                ((3, 2, 1, 0), (0.68, 0.02, 0.98, 0.48)),
            ]
        tris, uvs = [], []
        for (a, b, cc, d), (u0, v0, u1, v1) in faces_spec:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        p_top = Vector((0.0, 0.0, radius * sz))
        if deform_fn is not None:
            p_top = deform_fn(Vector((0.0, 0.0, 1.0)), p_top)
        verts.append(c + (R @ p_top))

        ring_indices = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = (s / segs - 0.5) * 2.0 * math.pi
                ux, uy, uz = sp * math.sin(theta), -sp * math.cos(theta), cp
                q = Vector((ux * radius * sx, uy * radius * sy, uz * radius * sz))
                if deform_fn is not None:
                    q = deform_fn(Vector((ux, uy, uz)), q)
                row.append(len(verts))
                verts.append(c + (R @ q))
            ring_indices.append(row)

        bot_idx = len(verts)
        p_bot = Vector((0.0, 0.0, -radius * sz))
        if deform_fn is not None:
            p_bot = deform_fn(Vector((0.0, 0.0, -1.0)), p_bot)
        verts.append(c + (R @ p_bot))

        tris, uvs = [], []
        v_top = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_indices[0][s], ring_indices[0][sn]))
            uvs.append(((um, 1.0), (u0, v_top), (u1, v_top)))
        for r in range(len(ring_indices) - 1):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_indices[r], ring_indices[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_bot = 1.0 / rings
        last_row = ring_indices[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], bot_idx, last_row[sn]))
            uvs.append(((u0, v_bot), (um, 0.0), (u1, v_bot)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0),
                  scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft(self, name: str, role: str, stations: list[dict], segs: int, rect: AtlasRect,
                 up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale: float = 0.45,
                 cap_end_scale: float = 0.45, smooth: bool = True, flat_caps: bool = False):
        pts = [Vector(st["pos"]) for st in stations]
        n_pts = len(pts)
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
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.92:
            uh = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, b_prev = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            if bi.dot(b_prev) < 0.0:
                bi = -bi
                ni = -ni
            frames.append((ti, ni, bi))

        def eval_ring(st, fr, th, rad_mul=1.0):
            _, ni, bi = fr
            return ni * (math.cos(th) * st["rx"] * rad_mul) + bi * (math.sin(th) * st.get("ry", st["rx"]) * rad_mul)

        verts, rings_idx = [], []
        st_s, fr_s = stations[0], frames[0]
        rs = 0.5 * (st_s["rx"] + st_s.get("ry", st_s["rx"]))
        apex_s = len(verts)
        cap_s_off = (rs * 0.12) if flat_caps else (rs * cap_start_scale * 0.85)
        mid_s_off = (rs * 0.06) if flat_caps else (rs * cap_start_scale * 0.42)
        verts.append(pts[0] - fr_s[0] * cap_s_off)
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * mid_s_off + eval_ring(st_s, fr_s, th, 0.80 if flat_caps else 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0))
            rings_idx.append(row)

        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        cap_e_off = (re * 0.12) if flat_caps else (re * cap_end_scale * 0.85)
        mid_e_off = (re * 0.06) if flat_caps else (re * cap_end_scale * 0.42)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * mid_e_off + eval_ring(st_e, fr_e, th, 0.80 if flat_caps else 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts)
        verts.append(pts[-1] + fr_e[0] * cap_e_off)

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs, sm_flags = [], [], []
        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))
            sm_flags.append(False if flat_caps else smooth)
        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            is_cap_ring = flat_caps and (r == 0 or r == total_rings - 2)
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1))); sm_flags.append(False if is_cap_ring else smooth)
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0))); sm_flags.append(False if is_cap_ring else smooth)
        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_e))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))
            sm_flags.append(False if flat_caps else smooth)
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)


# ---------------------------------------------------------------------------
# Build Arc Welter (arc_welder) Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_arc_welder_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === 6px-SAFE NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Generous >= 0.015 (~15px) margins between different-material rects -> ZERO seam bleed!
    # Row 1 (v in [0.640, 0.990]): Hero Welding Shield Mask, Burnt-Orange Leather Coat Back & Flared Tails, Steel Torso
    r_mask      = reg(AtlasRect("mask_shield",  "welding_mask",  0.010, 0.645, 0.255, 0.988))
    r_coat_b    = reg(AtlasRect("coat_back",    "orange_leather",0.273, 0.645, 0.515, 0.988))
    r_tail_r    = reg(AtlasRect("coat_tail_r",  "orange_leather",0.530, 0.820, 0.755, 0.988))
    r_tail_l    = reg(AtlasRect("coat_tail_l",  "orange_leather",0.530, 0.645, 0.755, 0.806))
    r_torso     = reg(AtlasRect("steel_torso",  "steel_golem",   0.773, 0.645, 0.990, 0.988))

    # Row 2 (v in [0.390, 0.624]): Collar, 2 Lapels, 2 Leather Wrist Cuffs, Head Dome, 2 Legs, 2 Boots, Bandolier Straps (2)
    r_collar    = reg(AtlasRect("coat_collar",  "orange_leather",0.010, 0.512, 0.165, 0.622))
    r_lapel_r   = reg(AtlasRect("coat_lapel_r", "orange_leather",0.010, 0.396, 0.082, 0.498))
    r_lapel_l   = reg(AtlasRect("coat_lapel_l", "orange_leather",0.094, 0.396, 0.165, 0.498))
    r_cuff_r    = reg(AtlasRect("cuff_r",       "orange_leather",0.178, 0.512, 0.295, 0.622))
    r_cuff_l    = reg(AtlasRect("cuff_l",       "orange_leather",0.178, 0.396, 0.295, 0.498))
    r_strap_f   = reg(AtlasRect("strap_front",  "brown_strap",   0.312, 0.512, 0.428, 0.622))
    r_strap_b   = reg(AtlasRect("strap_back",   "brown_strap",   0.312, 0.396, 0.428, 0.498))
    r_hdome     = reg(AtlasRect("head_dome",    "steel_golem",   0.446, 0.512, 0.562, 0.622))
    r_leg_r     = reg(AtlasRect("leg_r",        "steel_golem",   0.576, 0.512, 0.692, 0.622))
    r_leg_l     = reg(AtlasRect("leg_l",        "steel_golem",   0.706, 0.512, 0.822, 0.622))
    r_boot_r    = reg(AtlasRect("boot_r",       "steel_golem",   0.446, 0.396, 0.625, 0.498))
    r_boot_l    = reg(AtlasRect("boot_l",       "steel_golem",   0.640, 0.396, 0.822, 0.498))
    r_eye       = reg(AtlasRect("visor_eye",    "electric_arc",  0.840, 0.512, 0.990, 0.622))
    r_arc_core  = reg(AtlasRect("arc_core",     "electric_arc",  0.840, 0.396, 0.990, 0.498))

    # Row 3 (v in [0.195, 0.376]): 4 Arm Halves + 2 Fists + 4 Fingers (steel_golem), 4 Welding Cable Loops (dark_cable)
    arm_rects   = build_grid_rects("arm_steel", "steel_golem",   6, cols=3, rows=2,
                                   u0=0.008, v0=0.198, u1=0.390, v1=0.374, pad=0.006)
    cable_rects = build_grid_rects("cable",     "dark_cable",    4, cols=2, rows=2,
                                   u0=0.408, v0=0.198, u1=0.690, v1=0.374, pad=0.006)
    arc_rects   = build_grid_rects("arc_bolt",  "electric_arc",  4, cols=2, rows=2,
                                   u0=0.708, v0=0.198, u1=0.992, v1=0.374, pad=0.006)
    atlas.extend(arm_rects)
    atlas.extend(cable_rects)
    atlas.extend(arc_rects)

    # Row 4 (v in [0.008, 0.180]): 6 Boot Toes + 4 Fist Knuckles (steel_golem), 2 Welding Rods + 3 Electrode Disks (dark_iron)
    toe_rects   = build_grid_rects("toe_steel", "steel_golem",  10, cols=5, rows=2,
                                   u0=0.008, v0=0.008, u1=0.580, v1=0.180, pad=0.006)
    tong_rects  = build_grid_rects("tong_iron", "dark_iron",     5, cols=5, rows=1,
                                   u0=0.598, v0=0.012, u1=0.992, v1=0.176, pad=0.006)
    atlas.extend(toe_rects)
    atlas.extend(tong_rects)

    # -----------------------------------------------------------------------
    # 1. HEAVY HAMMERED-STEEL GOLEM TORSO & WIDE BRACED STOMPING LEGS/BOOTS (Z=0.0!)
    # -----------------------------------------------------------------------
    torso_st = [
        {"pos": (-0.045,  0.005, 0.285), "rx": 0.145, "ry": 0.125},  # Heavy steel pelvis
        {"pos": (-0.045, -0.010, 0.430), "rx": 0.162, "ry": 0.138},  # Armored abs
        {"pos": (-0.045, -0.018, 0.585), "rx": 0.185, "ry": 0.155},  # Broad armored steel chest
        {"pos": (-0.045,  0.000, 0.720), "rx": 0.135, "ry": 0.120},  # Neck base
    ]
    mb.add_loft("steel_torso", "steel_golem", torso_st, segs=10, rect=r_torso,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.40, cap_end_scale=0.40, smooth=True)

    # Wide braced muscular steel legs + flat-soled 3-toed steel stomping boots grounded at Z = 0.0!
    def flat_boot_deform(u, q):
        if q.z < -0.052:
            q.z = -0.052
        return q

    toe_idx = 0
    for sfx, sgn, hip_x, foot_x, foot_y, yaw_deg, l_rect, b_rect in [
        ("r", -1.0, -0.135, -0.245, -0.025,  18.0, r_leg_r, r_boot_r),
        ("l", +1.0,  0.055,  0.145, -0.015, -22.0, r_leg_l, r_boot_l),
    ]:
        mb.add_loft(f"leg_{sfx}", "steel_golem", [
            {"pos": (hip_x,  0.005, 0.340), "rx": 0.088, "ry": 0.086},
            {"pos": (0.5 * (hip_x + foot_x), -0.032, 0.215), "rx": 0.082, "ry": 0.084},  # Armored knee!
            {"pos": (foot_x, foot_y, 0.082), "rx": 0.072, "ry": 0.074},
        ], segs=8, rect=l_rect, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.40, cap_end_scale=0.40, smooth=True)

        # Heavy flat-soled steel boot (bottom sits dead flat at Z = 0.000!)
        mb.add_sphere(f"boot_{sfx}", "steel_golem", center=(foot_x, foot_y - 0.038, 0.052), radius=0.088,
                      segs=8, rings=5, rect=b_rect, scale_xyz=(1.08, 1.38, 0.65),
                      rot_euler=(0.0, 0.0, math.radians(yaw_deg)), smooth=True, deform_fn=flat_boot_deform)

        # 3 Chunky Armored Steel Boot Toes grounded along front of boot!
        R_b = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()
        for tx, ty, tscl in [(-0.052, -0.105, 0.92), (0.0, -0.122, 1.05), (0.052, -0.105, 0.92)]:
            tp = Vector((foot_x, foot_y - 0.038, 0.030)) + (R_b @ Vector((tx, ty, 0.0)))
            mb.add_sphere(f"toe_{sfx}_{toe_idx}", "steel_golem", center=tp, radius=0.032 * tscl,
                          segs=6, rings=4, rect=toe_rects[toe_idx], scale_xyz=(1.0, 1.22, 0.85),
                          rot_euler=(0.0, 0.0, math.radians(yaw_deg)), smooth=True)
            toe_idx += 1

    # -----------------------------------------------------------------------
    # 2. CHISELED IRON WELDING SHIELD MASK + BLAZING CYCLOPS EYE DOT!
    # -----------------------------------------------------------------------
    # Armored ribbed neck/cranium dome behind the front welding shield
    mb.add_sphere("head_dome", "steel_golem", center=(-0.050, 0.005, 0.790), radius=0.115,
                  segs=8, rings=5, rect=r_hdome, scale_xyz=(0.95, 1.08, 1.28),
                  rot_euler=(math.radians(8.0), 0.0, math.radians(-8.0)), smooth=True)

    # Iconic tall chiseled bronze-iron welding shield mask with peaked brow & tapered bevel chin!
    mask_rot = (math.radians(10.0), math.radians(-3.0), math.radians(-10.0))
    mask_R = Euler(mask_rot, "XYZ").to_matrix()
    mask_ctr = Vector((-0.056, -0.074, 0.808))
    # Build chiseled tapered mask prism directly with exact front hero UV!
    def add_chiseled_mask():
        R = mask_R
        # 8 corners: tapered chin bottom (hx=0.076), wide brow top (hx=0.094 -> peaked roof at top!)
        hx_b, hx_t, hy, hz = 0.076, 0.092, 0.062, 0.132
        pts = [
            Vector((-hx_b, -hy, -hz)), Vector(( hx_b, -hy, -hz)),
            Vector(( hx_b,  hy, -hz)), Vector((-hx_b,  hy, -hz)),
            Vector((-hx_t * 0.84, -hy * 0.72,  hz)), Vector(( hx_t * 0.84, -hy * 0.72,  hz)),
            Vector(( hx_t * 0.90,  hy,  hz * 0.92)), Vector((-hx_t * 0.90,  hy,  hz * 0.92)),
        ]
        verts = [mask_ctr + (R @ p) for p in pts]
        faces_spec = [
            ((0, 1, 5, 4), (0.01, 0.01, 0.58, 0.99)),
            ((2, 3, 7, 6), (0.61, 0.43, 0.99, 0.99)),
            ((3, 0, 4, 7), (0.61, 0.22, 0.78, 0.40)),
            ((1, 2, 6, 5), (0.81, 0.22, 0.99, 0.40)),
            ((4, 5, 6, 7), (0.61, 0.01, 0.78, 0.19)),
            ((3, 2, 1, 0), (0.81, 0.01, 0.99, 0.19)),
        ]
        tris, uvs = [], []
        for (a, b, cc, d), (u0, v0, u1, v1) in faces_spec:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        mb._add_shell("mask_shield", "welding_mask", verts, tris, uvs, r_mask, smooth_flags=False)
    add_chiseled_mask()

    # Blazing piercing electric violet-white cyclops eye dot peeking inside the visor slot!
    eye_pos = mask_ctr + (mask_R @ Vector((0.020, -0.056, 0.036)))
    mb.add_sphere("visor_eye", "electric_arc", center=eye_pos, radius=0.017,
                  segs=6, rings=4, rect=r_eye, scale_xyz=(1.05, 0.65, 1.05), smooth=True)

    # -----------------------------------------------------------------------
    # 3. FLARED BURNT-ORANGE LEATHER WELDER'S DUSTER COAT + HIGH POPPED COLLAR!
    # -----------------------------------------------------------------------
    # Solid sculpted back cape sweeping down cleanly behind torso & legs (ZERO z-fighting!)
    coat_b_st = [
        {"pos": (-0.045,  0.195, 0.215), "rx": 0.245, "ry": 0.072},  # Wide billowing back hem
        {"pos": (-0.045,  0.165, 0.420), "rx": 0.218, "ry": 0.078},  # Mid back
        {"pos": (-0.045,  0.135, 0.635), "rx": 0.205, "ry": 0.082},  # Broad leather shoulders
        {"pos": (-0.045,  0.115, 0.745), "rx": 0.185, "ry": 0.068},  # Collar base
    ]
    mb.add_loft("coat_back", "orange_leather", coat_b_st, segs=10, rect=r_coat_b,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Iconic HIGH POPPED WELDER'S LEATHER COLLAR flaring proudly behind & around the helmet!
    collar_st = [
        {"pos": (-0.238, -0.038, 0.805), "rx": 0.026, "ry": 0.088},
        {"pos": (-0.192,  0.105, 0.835), "rx": 0.028, "ry": 0.095},
        {"pos": (-0.045,  0.165, 0.848), "rx": 0.030, "ry": 0.098},
        {"pos": ( 0.105,  0.105, 0.835), "rx": 0.028, "ry": 0.095},
        {"pos": ( 0.152, -0.032, 0.805), "rx": 0.026, "ry": 0.088},
    ]
    mb.add_loft("coat_collar", "orange_leather", collar_st, segs=8, rect=r_collar,
                up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Two open front leather lapels flanking his armored steel chest!
    mb.add_loft("coat_lapel_r", "orange_leather", [
        {"pos": (-0.192, -0.032, 0.715), "rx": 0.038, "ry": 0.068},
        {"pos": (-0.195, -0.095, 0.565), "rx": 0.038, "ry": 0.072},
        {"pos": (-0.205, -0.085, 0.395), "rx": 0.042, "ry": 0.075},
    ], segs=7, rect=r_lapel_r, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    mb.add_loft("coat_lapel_l", "orange_leather", [
        {"pos": ( 0.105, -0.030, 0.705), "rx": 0.038, "ry": 0.065},
        {"pos": ( 0.112, -0.088, 0.555), "rx": 0.038, "ry": 0.070},
        {"pos": ( 0.118, -0.078, 0.385), "rx": 0.042, "ry": 0.074},
    ], segs=7, rect=r_lapel_l, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # DRAMATICALLY FLARED LOWER COAT TAILS sweeping outward beside both legs (-X / +X)!
    mb.add_loft("coat_tail_r", "orange_leather", [
        {"pos": (-0.195,  0.035, 0.415), "rx": 0.042, "ry": 0.115},
        {"pos": (-0.295,  0.045, 0.285), "rx": 0.036, "ry": 0.125},
        {"pos": (-0.415,  0.055, 0.145), "rx": 0.022, "ry": 0.095},  # Dramatic billowing duster tip!
    ], segs=7, rect=r_tail_r, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.55, smooth=True)

    mb.add_loft("coat_tail_l", "orange_leather", [
        {"pos": ( 0.115,  0.045, 0.405), "rx": 0.042, "ry": 0.112},
        {"pos": ( 0.225,  0.060, 0.275), "rx": 0.036, "ry": 0.122},
        {"pos": ( 0.325,  0.080, 0.155), "rx": 0.024, "ry": 0.092},
    ], segs=7, rect=r_tail_l, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.55, smooth=True)

    # -----------------------------------------------------------------------
    # 4. DIAGONAL LEATHER BANDOLIER STRAP + 4-LOOP HEAVY WELDING CABLE COIL!
    # -----------------------------------------------------------------------
    mb.add_loft("strap_front", "brown_strap", [
        {"pos": ( 0.118, -0.055, 0.725), "rx": 0.032, "ry": 0.018},
        {"pos": (-0.015, -0.158, 0.565), "rx": 0.034, "ry": 0.018},
        {"pos": (-0.155, -0.122, 0.385), "rx": 0.032, "ry": 0.018},
    ], segs=6, rect=r_strap_f, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    mb.add_loft("strap_back", "brown_strap", [
        {"pos": ( 0.120,  0.175, 0.715), "rx": 0.034, "ry": 0.020},
        {"pos": (-0.020,  0.252, 0.535), "rx": 0.034, "ry": 0.020},
        {"pos": (-0.158,  0.242, 0.355), "rx": 0.034, "ry": 0.020},
    ], segs=6, rect=r_strap_b, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # 4 Heavy Coiled Dark Welding Cable Loops slung over his left shoulder (+X)!
    for ci in range(4):
        cx = 0.165 + ci * 0.036
        cz = 0.718 - ci * 0.012
        mb.add_torus(f"cable_{ci}", "dark_cable", center=(cx, 0.068, cz),
                     major_r=0.112, minor_r=0.022, segs_u=10, segs_v=4, rect=cable_rects[ci],
                     rot_euler=(math.radians(12.0), math.radians(78.0), math.radians(-18.0)), smooth=True)

    # -----------------------------------------------------------------------
    # 5. MUSCULAR STEEL ARMS (SPLIT AT ELBOWS -> ZERO KINKS!), ORANGE WRIST CUFFS & FISTS!
    # -----------------------------------------------------------------------
    # Right Arm (-X, viewer's left — gripping rear handle of double-rod welding tongs!)
    mb.add_loft("arm_u_r", "steel_golem", [
        {"pos": (-0.195, -0.015, 0.665), "rx": 0.095, "ry": 0.092},  # Huge armored shoulder!
        {"pos": (-0.325, -0.045, 0.595), "rx": 0.088, "ry": 0.086},
        {"pos": (-0.365, -0.075, 0.515), "rx": 0.082, "ry": 0.080},  # Power elbow!
    ], segs=8, rect=arm_rects[0], up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    mb.add_loft("arm_f_r", "steel_golem", [
        {"pos": (-0.355, -0.082, 0.508), "rx": 0.078, "ry": 0.076},
        {"pos": (-0.295, -0.175, 0.455), "rx": 0.074, "ry": 0.074},
        {"pos": (-0.235, -0.245, 0.422), "rx": 0.066, "ry": 0.066},
    ], segs=8, rect=arm_rects[1], up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    # Thick burnt-orange leather welding wrist gauntlet ringing right forearm!
    r_adir = (Vector((-0.235, -0.245, 0.422)) - Vector((-0.355, -0.082, 0.508))).normalized()
    r_arot = Vector((0.0, 0.0, 1.0)).rotation_difference(r_adir).to_euler()
    mb.add_torus("cuff_r", "orange_leather", center=(-0.292, -0.172, 0.458),
                 major_r=0.076, minor_r=0.032, segs_u=10, segs_v=4, rect=r_cuff_r,
                 rot_euler=r_arot, scale_xyz=(1.0, 1.0, 1.55), smooth=True)

    # Right gripping steel fist + 2 chunky steel fingers wrapping the welding rods!
    mb.add_sphere("fist_r", "steel_golem", center=(-0.215, -0.268, 0.415), radius=0.072,
                  segs=8, rings=5, rect=arm_rects[2], scale_xyz=(1.08, 0.96, 1.05), smooth=True)
    for fi, dz in enumerate([0.028, -0.028]):
        mb.add_sphere(f"knuckle_r_{fi}", "steel_golem", center=(-0.185, -0.320, 0.415 + dz), radius=0.030,
                      segs=6, rings=4, rect=toe_rects[toe_idx], scale_xyz=(1.15, 0.92, 0.95), smooth=True)
        toe_idx += 1

    # Left Arm (+X, viewer's right — bracing front grip of double-rod welding tongs!)
    mb.add_loft("arm_u_l", "steel_golem", [
        {"pos": (0.115, -0.015, 0.640), "rx": 0.088, "ry": 0.085},
        {"pos": (0.215, -0.055, 0.575), "rx": 0.082, "ry": 0.080},
        {"pos": (0.245, -0.105, 0.495), "rx": 0.078, "ry": 0.076},
    ], segs=8, rect=arm_rects[3], up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    mb.add_loft("arm_f_l", "steel_golem", [
        {"pos": (0.238, -0.112, 0.488), "rx": 0.074, "ry": 0.072},
        {"pos": (0.155, -0.215, 0.425), "rx": 0.070, "ry": 0.068},
        {"pos": (0.072, -0.275, 0.388), "rx": 0.064, "ry": 0.062},
    ], segs=8, rect=arm_rects[4], up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    l_adir = (Vector((0.072, -0.275, 0.388)) - Vector((0.238, -0.112, 0.488))).normalized()
    l_arot = Vector((0.0, 0.0, 1.0)).rotation_difference(l_adir).to_euler()
    mb.add_torus("cuff_l", "orange_leather", center=(0.152, -0.212, 0.428),
                 major_r=0.074, minor_r=0.032, segs_u=10, segs_v=4, rect=r_cuff_l,
                 rot_euler=l_arot, scale_xyz=(1.0, 1.0, 1.55), smooth=True)

    mb.add_sphere("fist_l", "steel_golem", center=(0.048, -0.292, 0.382), radius=0.070,
                  segs=8, rings=5, rect=arm_rects[5], scale_xyz=(1.08, 0.96, 1.05), smooth=True)
    for fi, dz in enumerate([0.026, -0.026]):
        mb.add_sphere(f"knuckle_l_{fi}", "steel_golem", center=(0.048, -0.342, 0.382 + dz), radius=0.029,
                      segs=6, rings=4, rect=toe_rects[toe_idx], scale_xyz=(1.15, 0.92, 0.95), smooth=True)
        toe_idx += 1
    assert toe_idx == 10

    # -----------------------------------------------------------------------
    # 6. DOUBLE-ROD INDUSTRIAL WELDING TONGS + 3 ELECTRODE DISKS + CRACKLING PLASMA ARC!
    #    100% connected single contact assembly (`contact_components == 1`)!
    # -----------------------------------------------------------------------
    # Upper dark-iron welding tong rod sweeping across both fists out to upper electrode disk!
    mb.add_loft("rod_top", "dark_iron", [
        {"pos": (-0.235, -0.285, 0.432), "rx": 0.017, "ry": 0.015},
        {"pos": ( 0.050, -0.305, 0.402), "rx": 0.017, "ry": 0.015},
        {"pos": ( 0.215, -0.312, 0.398), "rx": 0.016, "ry": 0.015},
        {"pos": ( 0.305, -0.315, 0.425), "rx": 0.016, "ry": 0.015},
    ], segs=6, rect=tong_rects[0], up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=True)

    # Lower dark-iron welding tong rod sweeping across both fists out to lower electrode disk!
    mb.add_loft("rod_bot", "dark_iron", [
        {"pos": (-0.235, -0.285, 0.392), "rx": 0.017, "ry": 0.015},
        {"pos": ( 0.050, -0.305, 0.362), "rx": 0.017, "ry": 0.015},
        {"pos": ( 0.215, -0.312, 0.348), "rx": 0.016, "ry": 0.015},
        {"pos": ( 0.305, -0.315, 0.305), "rx": 0.016, "ry": 0.015},
    ], segs=6, rect=tong_rects[1], up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=True)

    # Circular Steel Electrode Disks on upper & lower tong tips + outer arc-target disk!
    disk_top_c = Vector((0.318, -0.315, 0.430))
    disk_bot_c = Vector((0.318, -0.315, 0.298))
    disk_tip_c = Vector((0.525, -0.312, 0.322))
    for di, (dname, dpos) in enumerate([
        ("disk_top", disk_top_c),
        ("disk_bot", disk_bot_c),
        ("disk_tip", disk_tip_c),
    ]):
        mb.add_loft(dname, "dark_iron", [
            {"pos": dpos - Vector((0.022, 0.0, 0.0)), "rx": 0.044, "ry": 0.044},
            {"pos": dpos + Vector((0.022, 0.0, 0.0)), "rx": 0.044, "ry": 0.044},
        ], segs=10, rect=tong_rects[2 + di], up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=True)

    # CRACKLING BLAZING ELECTRIC VIOLET-WHITE PLASMA WELDING ARC bridging all 3 electrode disks!
    arc_hub = Vector((0.425, -0.314, 0.368))
    mb.add_sphere("arc_core", "electric_arc", center=arc_hub, radius=0.036,
                  segs=8, rings=5, rect=r_arc_core, scale_xyz=(1.15, 0.95, 1.15), smooth=True)

    # 4 Sharp Faceted Electric Arc Bolts cleanly anchoring disk_top, disk_bot & disk_tip into arc_hub!
    arc_segs = [
        (disk_top_c + Vector((0.010, 0.0, 0.0)), arc_hub + Vector((-0.025, -0.010,  0.032))),
        (arc_hub + Vector((-0.030, -0.010, 0.035)), arc_hub),
        (disk_bot_c + Vector((0.010, 0.0, 0.0)), arc_hub),
        (arc_hub, disk_tip_c - Vector((0.010, 0.0, 0.0))),
    ]
    for ai, (pa, pb) in enumerate(arc_segs):
        mb.add_loft(f"arc_bolt_{ai}", "electric_arc", [
            {"pos": pa, "rx": 0.013, "ry": 0.011},
            {"pos": pb, "rx": 0.013, "ry": 0.011},
        ], segs=4, rect=arc_rects[ai], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.35, cap_end_scale=0.35, smooth=False)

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
# Procedural 4 x 1024x1024 Bespoke Forge Welder PBR Texture Painter (6px Dilation!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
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


def _smoothstep(edge0, edge1, x):
    diff = edge1 - edge0
    denom = np.where(np.abs(diff) < 1e-6, np.where(diff >= 0, 1e-6, -1e-6), diff)
    t = np.clip((x - edge0) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.28, 0.30, 0.35], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.42
    orm[..., 2] = 0.75
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # 6px UV gutter dilation -> zero mipmap / cross-material seam bleed!
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "welding_mask":
            # CHISELED BRONZE-PATINATED IRON WELDING SHIELD MASK with PITCH-BLACK RECTANGULAR VISOR SLOT!
            # Front hero face maps to lu in [0.01..0.58], lv in [0.01..0.99]
            fu = (lu - 0.01) / 0.57
            fv = (lv - 0.01) / 0.98
            in_front = (fu >= 0.0) & (fu <= 1.0) & (fv >= 0.0) & (fv <= 1.0)

            hammer = _smooth_noise_2d(lu, lv, seed=101, freq_u=14.0, freq_v=14.0)
            patina = _smooth_noise_2d(lu, lv, seed=119, freq_u=5.0, freq_v=5.0)
            c_dark = np.array([0.24, 0.22, 0.25], dtype=np.float32)
            c_brz  = np.array([0.56, 0.44, 0.38], dtype=np.float32)  # cool burnished gunmetal-bronze patina!
            col = c_dark * (1.0 - patina[..., None]) + c_brz * patina[..., None]
            col = np.clip(col * (0.88 + 0.22 * hammer[..., None]), 0.0, 1.0)

            # Recessed pitch-black rectangular visor window (fu in [0.16..0.84], fv in [0.52..0.72])
            vx = _smoothstep(0.14, 0.18, fu) * _smoothstep(0.86, 0.82, fu)
            vy = _smoothstep(0.50, 0.54, fv) * _smoothstep(0.74, 0.70, fv)
            visor_m = vx * vy * in_front.astype(np.float32)

            # Subtle weld-edge glint & center ridge crease below visor
            ridge_m = _smoothstep(0.05, 0.01, np.abs(fu - 0.50)) * _smoothstep(0.52, 0.44, fv) * in_front.astype(np.float32)
            col = col * (1.0 - visor_m[..., None]) + np.array([0.02, 0.02, 0.03], dtype=np.float32) * visor_m[..., None]
            col = np.clip(col + 0.08 * ridge_m[..., None], 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.55 * visor_m, 0.35, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.26 * visor_m, 0.10, 0.44)  # glossy dark welding glass visor!
            orm[y0:y1, x0:x1, 2] = np.clip(0.84 * (1.0 - visor_m), 0.0, 0.86)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.25 * hammer - 0.65 * visor_m + 0.20 * ridge_m, strength=3.0)
            # Subtle violet bounce glow inside visor around cyclops eye!
            d_eye = np.sqrt((fu - 0.60) ** 2 + (fv - 0.62) ** 2)
            glow_v = _smoothstep(0.24, 0.04, d_eye) * visor_m
            emi[y0:y1, x0:x1] = np.array([0.52, 0.28, 1.00], dtype=np.float32) * (0.45 * glow_v[..., None])

        elif rect.role == "steel_golem":
            # HAMMERED PEWTER-STEEL GOLEM MUSCULATURE with crisp forged facet sheen!
            facet = _smooth_noise_2d(lu, lv, seed=200 + idx * 17, freq_u=7.0, freq_v=7.0)
            hammer = _smooth_noise_2d(lu, lv, seed=250 + idx * 13, freq_u=18.0, freq_v=18.0)
            s_lo = np.array([0.24, 0.26, 0.32], dtype=np.float32)  # cool forged steel mid-shadow
            s_hi = np.array([0.66, 0.68, 0.76], dtype=np.float32)  # bright hammered pewter-steel highlight!
            col = s_lo * (1.0 - facet[..., None]) + s_hi * facet[..., None]
            col = np.clip(col * (0.88 + 0.24 * hammer[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * facet, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.36 - 0.12 * facet, 0.20, 0.42)
            orm[y0:y1, x0:x1, 2] = 0.84  # Authentic forged pewter-steel golem body!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * facet + 0.45 * hammer, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "orange_leather":
            # ICONIC WEATHERED BURNT-ORANGE WELDER'S LEATHER DUSTER COAT & HEAVY GAUNTLET CUFFS!
            grain = _smooth_noise_2d(lu, lv, seed=310 + idx * 19, freq_u=16.0, freq_v=16.0)
            wear = _smooth_noise_2d(lu, lv, seed=340 + idx * 11, freq_u=5.0, freq_v=5.0)
            # Crisp dark stitched leather seam border
            edge_d = np.minimum(np.abs(lu - 0.12), np.abs(lu - 0.88))
            stitch = _smoothstep(0.025, 0.008, edge_d) * (0.5 + 0.5 * np.sin(lv * math.pi * 40.0))

            o_lo = np.array([0.46, 0.14, 0.03], dtype=np.float32)  # rich scorched rust-orange shadow
            o_hi = np.array([0.92, 0.36, 0.06], dtype=np.float32)  # vivid burnt-orange welder leather!
            col = o_lo * (1.0 - wear[..., None]) + o_hi * wear[..., None]
            col = np.clip(col * (0.86 + 0.24 * grain[..., None]), 0.0, 1.0)
            col = col * (1.0 - 0.40 * stitch[..., None]) + np.array([0.22, 0.07, 0.02], dtype=np.float32) * (0.40 * stitch[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * wear, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.54 - 0.14 * wear, 0.36, 0.62)  # oiled heat-resistant leather!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * grain + 0.35 * wear - 0.35 * stitch, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "brown_strap":
            # HEAVY AGED DARK-BROWN LEATHER BANDOLIER STRAP with metallic buckle glint!
            grain = _smooth_noise_2d(lu, lv, seed=410 + idx * 7, freq_u=14.0, freq_v=10.0)
            b_lo = np.array([0.16, 0.10, 0.07], dtype=np.float32)
            b_hi = np.array([0.34, 0.22, 0.14], dtype=np.float32)
            col = b_lo * (1.0 - grain[..., None]) + b_hi * grain[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.array([0.88, 0.64, 0.06], dtype=np.float32)
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_cable":
            # RIBBED INSULATED HEAVY DARK RUBBER/CHARCOAL WELDING CABLE COIL!
            rib = 0.5 + 0.5 * np.sin(lu * math.pi * 22.0)
            micro = _smooth_noise_2d(lu, lv, seed=510 + idx * 11, freq_u=14.0, freq_v=14.0)
            col = np.array([0.12, 0.12, 0.15], dtype=np.float32) + np.array([0.14, 0.14, 0.18], dtype=np.float32) * (0.65 * rib + 0.35 * micro)[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * rib, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.22
            nrm[y0:y1, x0:x1] = _height_to_normal(0.70 * rib + 0.30 * micro, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_iron":
            # SCORCHED INDUSTRIAL IRON WELDING TONGS & ELECTRODE DISKS with violet plasma bounce!
            brush = _smooth_noise_2d(lu, lv, seed=610 + idx * 13, freq_u=14.0, freq_v=8.0)
            col = np.array([0.22, 0.21, 0.25], dtype=np.float32) * (0.82 + 0.32 * brush[..., None])
            # Electrode disks get subtle glowing violet arc bounce at the rim
            if idx >= 2:
                arc_b = _smoothstep(0.55, 0.92, lu)
                col = col * (1.0 - 0.35 * arc_b[..., None]) + np.array([0.74, 0.52, 1.00], dtype=np.float32) * (0.35 * arc_b[..., None])
                emi[y0:y1, x0:x1] = np.array([0.52, 0.24, 0.98], dtype=np.float32) * (0.30 * arc_b[..., None])
            else:
                emi[y0:y1, x0:x1] = 0.0
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.34
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(brush, strength=2.0)

        elif rect.role == "electric_arc":
            # BLAZING ELECTRIC WHITE-CORE / NEON-VIOLET WELDING PLASMA ARC & CYCLOPS EYE!
            ridge = 0.5 + 0.5 * np.cos(lv * math.pi * 4.0)
            c_vio = np.array([0.58, 0.22, 1.00], dtype=np.float32)
            c_wht = np.array([1.00, 0.98, 1.00], dtype=np.float32)
            col = c_vio * (1.0 - ridge[..., None]) + c_wht * ridge[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([1.0, 0.08, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 1.0, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_ArcWelder)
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

    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = img_alb
    tex_alb.location = (-340, 320)
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = img_orm
    tex_orm.location = (-340, 40)

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    gltf_node.location = (180, 300)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = img_nrm
    tex_nrm.location = (-340, -240)
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-60, -240)
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.0

    if hasattr(mat, "blend_method"):
        mat.blend_method = "OPAQUE"

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Export GLB & Run Mandatory Preflight Checks
# ---------------------------------------------------------------------------
def export_glb(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        use_selection=True,
        export_extras=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_yup=True,
        export_apply=True,
    )


def run_preflight() -> tuple[dict, dict]:
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT_SCRIPT), str(GLB_PATH)],
        capture_output=True, text=True, check=False, cwd=str(REPO_ROOT),
    )
    cs_info = {
        "exit_code": cs.returncode,
        "stdout": [line for line in cs.stdout.splitlines() if line.strip()],
    }

    pf = subprocess.run(
        [
            sys.executable, str(PREFLIGHT_SCRIPT),
            str(GLB_PATH),
            "--model", MODEL_ID,
            "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
        ],
        capture_output=True, text=True, check=False, cwd=str(REPO_ROOT),
    )
    idx = pf.stdout.find("{")
    if idx < 0:
        raise RuntimeError(f"neon_preflight.py failed to emit JSON:\nSTDOUT:\n{pf.stdout}\nSTDERR:\n{pf.stderr}")
    pf_data = json.loads(pf.stdout[idx:])
    PREFLIGHT_PATH.write_text(json.dumps(pf_data, indent=2) + "\n")
    return pf_data, cs_info


# ---------------------------------------------------------------------------
# Proof Sheet Renderer (2x5 Color + Rec.709 Grayscale · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def _setup_studio_world(scene, bg_hex=0.22):
    world = bpy.data.worlds.new("ProofStudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (bg_hex, bg_hex, bg_hex, 1.0)
    bg.inputs["Strength"].default_value = 0.95
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def _add_area_light(scene, name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    scene.collection.objects.link(lo)
    lo.location = loc
    direction = Vector(target) - Vector(loc)
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return lo


def _make_camera(scene, name, loc, target, lens=45.0, sensor_fit="VERTICAL", fov_deg=None):
    cd = bpy.data.cameras.new(name=name)
    cd.sensor_fit = sensor_fit
    cd.sensor_height = 24.0
    if fov_deg is not None:
        cd.angle_y = math.radians(fov_deg)
    else:
        cd.lens = lens
    co = bpy.data.objects.new(name=name, object_data=cd)
    scene.collection.objects.link(co)
    co.location = loc
    direction = Vector(target) - Vector(loc)
    co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return co


def _import_normalized_original_from_station() -> bpy.types.Object | None:
    if not STATION_GLB_PATH.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB_PATH))
    after = set(bpy.data.objects)
    new_objs = list(after - before)

    target_obj = None
    for o in new_objs:
        if o.type == "MESH" and o.name.startswith(MODEL_ID):
            target_obj = o
            break
    if target_obj is None:
        for o in new_objs:
            bpy.data.objects.remove(o, do_unlink=True)
        return None

    for o in new_objs:
        if o != target_obj:
            bpy.data.objects.remove(o, do_unlink=True)

    me = target_obj.data
    verts = np.array([[v.co.x, v.co.y, v.co.z] for v in me.vertices], dtype=np.float64)
    bmin = verts.min(axis=0)
    bmax = verts.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    target_obj.location = (0.0, 0.0, 0.0)
    target_obj.rotation_euler = (0.0, 0.0, 0.0)
    target_obj.scale = (1.0, 1.0, 1.0)
    for v in me.vertices:
        v.co = Vector(((v.co.x - cx) / max_ext, (v.co.y - cy) / max_ext, (v.co.z - zmin) / max_ext))
    me.update()

    mat = bpy.data.materials.new("OrigStationVC")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if me.color_attributes:
        ca = nt.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = me.color_attributes[0].name
        nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.55
    me.materials.clear()
    me.materials.append(mat)
    return target_obj


def render_proof_sheet(tris_count: int):
    tile = 480
    with tempfile.TemporaryDirectory(prefix="arc_welder_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported arc_welder.glb ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 40
        scene.cycles.use_denoising = False
        scene.render.resolution_x = tile
        scene.render.resolution_y = tile
        scene.render.image_settings.file_format = "PNG"
        scene.view_settings.view_transform = "Khronos PBR Neutral"
        scene.view_settings.look = "None"
        scene.view_settings.exposure = 0.0

        _setup_studio_world(scene, bg_hex=0.22)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        _add_area_light(scene, "Key",  (-1.8, -2.2, 2.2), (0, 0, 0.5), 115.0, 1.6, (1.00, 0.97, 0.94))
        _add_area_light(scene, "Fill", ( 2.0, -1.6, 1.4), (0, 0, 0.5),  52.0, 2.0, (0.94, 0.94, 1.00))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  72.0, 1.5, (0.96, 0.92, 1.00))

        target = (0.0, 0.0, 0.46)
        solo_views = [
            ("matched_3q", (-0.65, -2.22, 0.65), 44.0),
            ("front",      ( 0.00, -2.35, 0.50), 44.0),
            ("side_back",  ( 1.72,  1.45, 0.66), 44.0),
        ]
        rendered = {}
        for vname, loc, lens in solo_views:
            cam = _make_camera(scene, f"Cam_{vname}", loc, target, lens=lens)
            scene.camera = cam
            out_p = tmp / f"{vname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(out_p).convert("RGB")
            bpy.data.objects.remove(cam, do_unlink=True)

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original station.glb vs New arc_welder.glb) ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 40
        scene.cycles.use_denoising = False
        scene.render.resolution_x = tile
        scene.render.resolution_y = tile
        scene.render.image_settings.file_format = "PNG"
        scene.view_settings.view_transform = "Khronos PBR Neutral"
        scene.view_settings.look = "None"
        scene.view_settings.exposure = 0.0

        _setup_studio_world(scene, bg_hex=0.22)

        orig_obj = _import_normalized_original_from_station()
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
        new_obj = new_objs[0]

        shelf_h = SHELF_MAX_M
        if orig_obj is not None:
            orig_obj.scale = (shelf_h, shelf_h, shelf_h)
            orig_obj.location = (-0.42, 0.0, 0.62)
        new_obj.scale = (shelf_h, shelf_h, shelf_h)
        new_obj.location = ( 0.42, 0.0, 0.62)

        shelf_mat = bpy.data.materials.new("ShelfNeutral")
        shelf_mat.use_nodes = True
        s_bsdf = shelf_mat.node_tree.nodes.get("Principled BSDF")
        s_bsdf.inputs["Base Color"].default_value = (0.48, 0.48, 0.50, 1.0)
        s_bsdf.inputs["Roughness"].default_value = 0.78

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            b = bpy.context.active_object
            b.name = name
            b.scale = scale
            b.data.materials.append(shelf_mat)

        add_box("ShelfDeck", (0.0, 0.05, 0.60), (2.2, 0.85, 0.04))
        add_box("ShelfBack", (0.0, 0.45, 1.12), (2.2, 0.04, 1.08))
        add_box("ShelfTop",  (0.0, 0.05, 1.64), (2.2, 0.85, 0.04))

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.88), 110.0, 1.8, (1.0, 0.99, 0.97))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.88), 42.0, 1.6, (0.94, 0.96, 1.0))

        cam = _make_camera(scene, "BOPISCam", (0.0, -2.0, 0.95), (0.0, 0.0, 0.90), fov_deg=75.0)
        scene.camera = cam
        bopis_p = tmp / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

        # --- Compose 2x5 Color + Rec.709 Grayscale Proof Sheet ---
        ref_img = Image.open(REF_IMG_PATH).convert("RGB")
        ref_tile = Image.new("RGB", (tile, tile), (128, 128, 128))
        ref_fit = ref_img.copy()
        ref_fit.thumbnail((tile, tile), Image.Resampling.LANCZOS)
        ref_tile.paste(ref_fit, ((tile - ref_fit.width) // 2, (tile - ref_fit.height) // 2))

        cols_color = [
            ("Gallery Ref (arc_welder.jpg)", ref_tile),
            ("Matched 3/4 (Arc Welter)", rendered["matched_3q"]),
            ("Front (-Y)", rendered["front"]),
            ("Side / Back Profile", rendered["side_back"]),
            ("BOPIS Cart 2.0m (Z=0.95m, 75° vFOV)", rendered["bopis"]),
        ]

        def to_rec709_gray(im: Image.Image) -> Image.Image:
            a = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
            g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

        pad = 12
        header_h = 64
        label_h = 28
        rail_w = 34
        sheet_w = rail_w + pad + 5 * (tile + pad)
        sheet_h = header_h + pad + 2 * (label_h + tile + pad)
        sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 26, 34))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(42, 34, 48))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Forge) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(248, 242, 255), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(204, 192, 218), font=f_sub,
        )

        row_meta = [
            ("COLOR", (132, 62, 26), False),
            ("GRAYSCALE (Rec.709)", (70, 68, 74), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(246, 240, 248), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(48, 40, 54))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(240, 234, 246), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(22, 18, 26))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(22, 18, 26))
                    pd.text((22, tile - 29), l_txt, fill=(248, 242, 255), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(248, 242, 255), font=f_tag)
                sheet.paste(panel, (cx_p, ry + label_h))

        sheet.save(PROOF_PATH, format="PNG")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print(f"[1/6] Building {MODEL_ID} ({DISPLAY_NAME}) geometry & 6px-safe UV atlas...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_arc_welder_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 forge welder PBR textures (6px dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print(f"[3/6] Exporting OPAQUE GLB -> {GLB_PATH}...")
    export_glb(obj)

    print("[4/6] Running check-sculpt.mjs & 12-gate neon_preflight.py...")
    pf_data, cs_info = run_preflight()
    for k, v in pf_data["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    print("[5/6] Writing metrics.json...")
    new_tris = int(pf_data["triangles"])
    red_pct = round((1.0 - new_tris / ORIGINAL_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_SOURCE,
        "category": "figure",
        "department": "Forge",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": new_tris,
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
        "check_sculpt_mjs": cs_info,
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": new_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(new_tris)
    print(f"Done! Proof sheet saved to: {PROOF_PATH}")

    if not pf_data["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
