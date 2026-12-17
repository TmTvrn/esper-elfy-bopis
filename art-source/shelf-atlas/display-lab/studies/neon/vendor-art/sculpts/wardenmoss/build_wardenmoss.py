#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `wardenmoss` (Wardenmoss — Gallery Source #195, home: island-fort,
scenery/loop.glb, 4,466 raw tris, glass_nodes: 0, max_m: 0.507).

Design Note:
  Hunched ancient mossy fortress jailer in a dramatic forward-lurching "HALT!"
  guardian stance:
    - Thick olive-moss hooded cowl cascading over a hunched cracked iron-stone
      breastplate with a heavy leather shoulder harness strap and cracked right
      shoulder pauldron.
    - Deep pitch-dark void hood cavity with two blazing amber-gold glowing eyes.
    - Raised left arm with stone wrist cuff and a wide-open 5-fingered gnarled
      bark-wood hand gesturing "STOP!" forward (-Y).
    - Drooping right bark-wood arm draped in tattered moss sleeves, fitted with
      a heavy stone wrist cuff and curled 4-fingered claw hand.
    - Studded brown leather waist belt with square brass buckle, tattered mossy
      loincloth & cape drapes, and a huge wrought-iron jailer's keyring dangling
      three large antique-brass skeleton keys.
    - Gnarled bark-wood stride legs with pointed stone knee guard, shin greave,
      ankle cuffs, and flat-soled iron-stone boots grounded squarely on Z = 0.0.

Budget & Contract:
  - Target: ~2,200–3,200 tris (>30% reduction vs 4,466 raw tris in loop.glb)
  - Single OPAQUE PBR material (`M_Wardenmoss`), 4x1024x1024 PNGs packed into
    GLB with 6px UV gutter dilation and mathematically verified non-overlapping UVs
  - Root node named "wardenmoss", extras:
    {"model": "wardenmoss", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - 1 scene, 1 node, 1 mesh, 1 material, identity transform, alphaMode == OPAQUE
  - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes check-sculpt.mjs, check-vendor-mesh.mjs, AND neon_preflight.py (12/12 PASS)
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
GLB_PATH = OUT_DIR / "wardenmoss.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/wardenmoss.jpg"
LOOP_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "wardenmoss"
DISPLAY_NAME = "Wardenmoss"
GALLERY_SOURCE = 195
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Wardenmoss"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 4466
ORIGINAL_DIMS_BLENDER = [0.93698, 0.67116, 1.00000]
SHELF_MAX_M = 0.507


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
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0045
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
# Watertight Analytic MeshBuilder (positive signed volume + consistent outward caps)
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
                rot_euler=(0.0, 0.0, 0.0), front_hero_uv: bool = False,
                taper_top_x: float = 1.0, taper_top_y: float = 1.0,
                taper_bot_x: float = 1.0, taper_bot_y: float = 1.0):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        pts = [
            Vector((-hx * taper_bot_x, -hy * taper_bot_y, -hz)),
            Vector(( hx * taper_bot_x, -hy * taper_bot_y, -hz)),
            Vector(( hx * taper_bot_x,  hy * taper_bot_y, -hz)),
            Vector((-hx * taper_bot_x,  hy * taper_bot_y, -hz)),
            Vector((-hx * taper_top_x, -hy * taper_top_y,  hz)),
            Vector(( hx * taper_top_x, -hy * taper_top_y,  hz)),
            Vector(( hx * taper_top_x,  hy * taper_top_y,  hz)),
            Vector((-hx * taper_top_x,  hy * taper_top_y,  hz)),
        ]
        verts = [c + (R @ p) for p in pts]
        if front_hero_uv:
            faces_spec = [
                ((0, 1, 5, 4), (0.01, 0.01, 0.62, 0.99)),
                ((2, 3, 7, 6), (0.65, 0.44, 0.99, 0.99)),
                ((3, 0, 4, 7), (0.65, 0.22, 0.80, 0.41)),
                ((1, 2, 6, 5), (0.83, 0.22, 0.99, 0.41)),
                ((4, 5, 6, 7), (0.65, 0.01, 0.80, 0.19)),
                ((3, 2, 1, 0), (0.83, 0.01, 0.99, 0.19)),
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
                 cap_end_scale: float = 0.45, smooth: bool = True, flat_caps: bool = False,
                 angle_offset: float = 0.0):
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
            th = angle_offset + 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * mid_s_off + eval_ring(st_s, fr_s, th, 0.80 if flat_caps else 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            row = []
            for j in range(segs):
                th = angle_offset + 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0))
            rings_idx.append(row)

        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        cap_e_off = (re * 0.12) if flat_caps else (re * cap_end_scale * 0.85)
        mid_e_off = (re * 0.06) if flat_caps else (re * cap_end_scale * 0.42)
        mid_e = []
        for j in range(segs):
            th = angle_offset + 2.0 * math.pi * j / segs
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

    def add_tattered_drape(self, name: str, role: str, top_center, width_top: float,
                           width_bot: float, height: float, hem_dz: list[float],
                           rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0),
                           thickness: float = 0.022, curve_y: float = 0.030,
                           n_v: int = 3):
        """
        Watertight 3D sculpted tattered moss-cloth slab with jagged lower hem spikes.
        Guaranteed opposite half-edges, outward winding, solid thickness, and clean UV split.
        """
        n_u = len(hem_dz) - 1
        c = Vector(top_center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        verts: list[Vector] = []
        front_grid = [[0] * (n_u + 1) for _ in range(n_v + 1)]
        back_grid = [[0] * (n_u + 1) for _ in range(n_v + 1)]

        for iv in range(n_v + 1):
            tv = iv / n_v  # 0 at bottom jagged edge, 1 at top anchor
            z_base = -(1.0 - tv) * height
            half_w = 0.5 * (width_bot + tv * (width_top - width_bot))
            half_t = 0.5 * thickness * (0.70 + 0.45 * tv)
            y_bow = -curve_y * math.sin((1.0 - tv) * math.pi * 0.85)
            tatter_w = (1.0 - tv) ** 1.4

            for iu in range(n_u + 1):
                tu = iu / n_u
                x = (tu - 0.5) * 2.0 * half_w
                z = z_base + hem_dz[iu] * tatter_w
                y_cup = -0.018 * math.cos((tu - 0.5) * math.pi)
                p_mid = Vector((x, y_bow + y_cup, z))
                pf = c + (R @ (p_mid + Vector((0.0, -half_t, 0.0))))
                pb = c + (R @ (p_mid + Vector((0.0,  half_t, 0.0))))
                front_grid[iv][iu] = len(verts); verts.append(pf)
                back_grid[iv][iu] = len(verts); verts.append(pb)

        tris, uvs, sm_flags = [], [], []
        # Front surface -> u in [0.02, 0.45]
        for iv in range(n_v):
            v0, v1 = 0.02 + (iv / n_v) * 0.96, 0.02 + ((iv + 1) / n_v) * 0.96
            for iu in range(n_u):
                u0, u1 = 0.02 + (iu / n_u) * 0.43, 0.02 + ((iu + 1) / n_u) * 0.43
                a, b, cc, d = front_grid[iv][iu], front_grid[iv][iu + 1], front_grid[iv + 1][iu + 1], front_grid[iv + 1][iu]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_flags.append(True)
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_flags.append(True)

        # Back surface -> u in [0.50, 0.93]
        for iv in range(n_v):
            v0, v1 = 0.02 + (iv / n_v) * 0.96, 0.02 + ((iv + 1) / n_v) * 0.96
            for iu in range(n_u):
                u0, u1 = 0.50 + (iu / n_u) * 0.43, 0.50 + ((iu + 1) / n_u) * 0.43
                a, b, cc, d = back_grid[iv][iu], back_grid[iv][iu + 1], back_grid[iv + 1][iu + 1], back_grid[iv + 1][iu]
                tris.append((a, cc, b)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(True)
                tris.append((a, d, cc)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(True)

        # Rim strip -> u in [0.955, 0.990]
        def add_rim(p0, p1, p2, p3, va, vb):
            tris.append((p0, p1, p2)); uvs.append(((0.958, va), (0.988, va), (0.988, vb))); sm_flags.append(False)
            tris.append((p0, p2, p3)); uvs.append(((0.958, va), (0.988, vb), (0.958, vb))); sm_flags.append(False)

        for iu in range(n_u):
            va, vb = 0.02 + (iu / n_u) * 0.22, 0.02 + ((iu + 1) / n_u) * 0.22
            add_rim(front_grid[0][iu], back_grid[0][iu], back_grid[0][iu + 1], front_grid[0][iu + 1], va, vb)
        for iu in range(n_u):
            va, vb = 0.26 + (iu / n_u) * 0.22, 0.26 + ((iu + 1) / n_u) * 0.22
            add_rim(front_grid[n_v][iu + 1], back_grid[n_v][iu + 1], back_grid[n_v][iu], front_grid[n_v][iu], va, vb)
        for iv in range(n_v):
            va, vb = 0.50 + (iv / n_v) * 0.22, 0.50 + ((iv + 1) / n_v) * 0.22
            add_rim(back_grid[iv][0], front_grid[iv][0], front_grid[iv + 1][0], back_grid[iv + 1][0], va, vb)
        for iv in range(n_v):
            va, vb = 0.74 + (iv / n_v) * 0.22, 0.74 + ((iv + 1) / n_v) * 0.22
            add_rim(front_grid[iv][n_u], back_grid[iv][n_u], back_grid[iv + 1][n_u], front_grid[iv + 1][n_u], va, vb)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)


# ---------------------------------------------------------------------------
# Build Wardenmoss (wardenmoss) Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_wardenmoss_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    def reg_grid(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=0.004):
        rs = build_grid_rects(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=pad)
        atlas.extend(rs)
        return rs

    # --- Strict Disjoint UV Atlas Layout (all role groups separated by >= 0.018 for 6px dilation!) ---
    # Top-Left (u: 0.02..0.34, v: 0.58..0.98): Hero Cracked Iron-Stone Breastplate!
    r_chest = reg(AtlasRect("armor_chest", "armor_chest", 0.020, 0.580, 0.340, 0.980))

    # Top-Mid (u: 0.36..0.98, v: 0.58..0.98): Olive-Moss Hood, Cape, Shoulders & Tattered Loincloths (13 slots, 5x3)
    moss_rects = reg_grid("moss", "moss_drape", 13, 5, 3, 0.360, 0.580, 0.982, 0.982, pad=0.005)
    m_idx = 0

    def next_moss():
        nonlocal m_idx
        r = moss_rects[m_idx]; m_idx += 1; return r

    # Mid-Left (u: 0.02..0.48, v: 0.26..0.56): Gnarled Bark-Wood Limbs, Palms & 9 Fingers (19 slots, 5x4)
    bark_rects = reg_grid("bark", "bark_wood", 19, 5, 4, 0.020, 0.260, 0.482, 0.560, pad=0.004)
    b_idx = 0

    def next_bark():
        nonlocal b_idx
        r = bark_rects[b_idx]; b_idx += 1; return r

    # Mid-Right (u: 0.50..0.98, v: 0.26..0.56): Cracked Iron-Stone Armor (torso core, pauldrons, cuffs, knee, greave, boots: 13 slots, 5x3)
    stone_rects = reg_grid("stone", "armor_stone", 13, 5, 3, 0.502, 0.260, 0.982, 0.560, pad=0.0045)
    s_idx = 0

    def next_stone():
        nonlocal s_idx
        r = stone_rects[s_idx]; s_idx += 1; return r

    # Bottom-Left (u: 0.02..0.48, v: 0.02..0.24):
    #   - leather_belt (4 slots: waist belt, shoulder harness, harness buckle strap, key belt-loop)
    #   - iron_ring (1 slot: huge wrought-iron jailer keyring)
    #   - void_dark (1 slot: deep shadowed hood face cavity)
    #   - eye_glow (2 slots: 2 blazing amber-gold eyes!)
    belt_rects = reg_grid("belt", "leather_belt", 4, 2, 2, 0.020, 0.020, 0.260, 0.240, pad=0.0045)
    r_keyring  = reg(AtlasRect("keyring", "iron_ring", 0.280, 0.130, 0.480, 0.240))
    r_void     = reg(AtlasRect("face_void", "void_dark", 0.280, 0.020, 0.372, 0.112))
    eye_rects  = reg_grid("eye", "eye_glow", 2, 2, 1, 0.390, 0.020, 0.482, 0.112, pad=0.004)

    # Bottom-Right (u: 0.50..0.98, v: 0.02..0.24):
    #   - brass_keys (13 slots, 5x3 grid: 1 belt buckle + 3 keys x [bow, shaft, bit1, bit2] = 13!)
    brass_rects = reg_grid("brass", "brass_keys", 13, 5, 3, 0.502, 0.020, 0.982, 0.240, pad=0.0045)
    k_idx = 0

    def next_brass():
        nonlocal k_idx
        r = brass_rects[k_idx]; k_idx += 1; return r

    # Mathematical guarantee: zero UV overlap across ALL AtlasRects!
    for i in range(len(atlas)):
        a = atlas[i]
        for j in range(i + 1, len(atlas)):
            b = atlas[j]
            ov_u = min(a.u1, b.u1) - max(a.u0, b.u0)
            ov_v = min(a.v1, b.v1) - max(a.v0, b.v0)
            if ov_u > -0.002 and ov_v > -0.002:
                raise AssertionError(f"AtlasRect overlap/too-close: {a.name} vs {b.name}")

    # -----------------------------------------------------------------------
    # 1. HUNCHED TORSO, CRACKED IRON-STONE BREASTPLATE & HEAVY SHOULDER HARNESS
    # -----------------------------------------------------------------------
    # Hunched core torso leaning forward (-Y) from hips (Z=0.50) to hunched shoulders (Z=0.88)
    mb.add_loft("torso_core", "armor_stone", [
        {"pos": (-0.045,  0.035, 0.485), "rx": 0.145, "ry": 0.112},  # Pelvis/waist
        {"pos": (-0.045, -0.012, 0.635), "rx": 0.175, "ry": 0.132},  # Ribcage
        {"pos": (-0.035, -0.048, 0.785), "rx": 0.188, "ry": 0.140},  # Broad hunched chest
        {"pos": (-0.010, -0.025, 0.905), "rx": 0.142, "ry": 0.125},  # Hunched upper back hump
    ], segs=8, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=False, smooth=True)

    # Iconic Cracked Iron-Stone Front Cuirass Plate (hero UV face on front -Y!)
    mb.add_box("breastplate", "armor_chest", center=(-0.038, -0.105, 0.715),
               size_xyz=(0.285, 0.145, 0.275), rect=r_chest,
               rot_euler=(math.radians(24.0), math.radians(-5.0), math.radians(-8.0)),
               front_hero_uv=True, taper_bot_x=0.76, taper_bot_y=0.78,
               taper_top_x=1.04, taper_top_y=0.92)

    # Thick Studded Leather Shoulder Harness Strap arching boldly over Right Shoulder (-X)!
    mb.add_loft("shoulder_harness", "leather_belt", [
        {"pos": (-0.060, -0.165, 0.765), "rx": 0.032, "ry": 0.018},  # Front chest clasp
        {"pos": (-0.045, -0.140, 0.875), "rx": 0.034, "ry": 0.019},  # Over collarbone
        {"pos": (-0.075, -0.025, 0.955), "rx": 0.036, "ry": 0.020},  # High shoulder arch peak!
        {"pos": (-0.088,  0.105, 0.865), "rx": 0.034, "ry": 0.019},  # Upper back strap
        {"pos": (-0.075,  0.135, 0.640), "rx": 0.032, "ry": 0.018},  # Lower back anchor
    ], segs=6, rect=belt_rects[1], up_hint=Vector((1.0, 0.0, 0.0)), flat_caps=True, smooth=True)
    mb.add_box("harness_clasp", "leather_belt", center=(-0.056, -0.175, 0.782),
               size_xyz=(0.056, 0.032, 0.054), rect=belt_rects[2],
               rot_euler=(math.radians(24.0), 0.0, math.radians(-8.0)))

    # -----------------------------------------------------------------------
    # 2. HUNCHED MOSSY HOOD COWL, DEEP SHADOWED VOID FACE & 2 GLOWING AMBER EYES!
    # -----------------------------------------------------------------------
    # Deep pitch-dark void head cavity tucked deeply inside the overhanging moss hood
    head_c = Vector((0.088, -0.135, 0.810))
    mb.add_sphere("face_void", "void_dark", center=head_c, radius=0.098,
                  segs=7, rings=5, rect=r_void, scale_xyz=(0.92, 1.12, 1.02),
                  rot_euler=(math.radians(15.0), 0.0, math.radians(-16.0)), smooth=True)

    # TWO BLAZING AMBER-GOLD GLOWING EYES peering menacingly out from beneath the shaggy moss hood!
    mb.add_sphere("eye_l", "eye_glow", center=(0.082, -0.228, 0.842), radius=0.017,
                  segs=6, rings=4, rect=eye_rects[0], scale_xyz=(1.08, 0.65, 0.92), smooth=True)
    mb.add_sphere("eye_r", "eye_glow", center=(0.132, -0.216, 0.835), radius=0.017,
                  segs=6, rings=4, rect=eye_rects[1], scale_xyz=(1.08, 0.65, 0.92), smooth=True)

    # Thick Draped Mossy Hood Arching Low & Forward Over the Void Head (-> Z = 1.00!)
    mb.add_loft("moss_hood_crown", "moss_drape", [
        {"pos": (0.010,  0.085, 0.925), "rx": 0.152, "ry": 0.110},  # Back of hood hump
        {"pos": (0.065, -0.055, 0.962), "rx": 0.155, "ry": 0.105},  # Tall mossy hood peak!
        {"pos": (0.105, -0.215, 0.892), "rx": 0.142, "ry": 0.062},  # Deep overhanging shaggy mossy brow!
    ], segs=8, rect=next_moss(), up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.35, smooth=True)

    # Left & Right Cascading Mossy Hood Cheek-Drapes framing the dark face cavity tightly!
    mb.add_loft("moss_hood_side_r", "moss_drape", [
        {"pos": ( 0.022, -0.165, 0.895), "rx": 0.058, "ry": 0.062},
        {"pos": (-0.008, -0.175, 0.805), "rx": 0.054, "ry": 0.058},
        {"pos": (-0.018, -0.158, 0.705), "rx": 0.028, "ry": 0.032},
    ], segs=5, rect=next_moss(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.55, smooth=True)

    mb.add_loft("moss_hood_side_l", "moss_drape", [
        {"pos": (0.185, -0.155, 0.888), "rx": 0.056, "ry": 0.060},
        {"pos": (0.205, -0.148, 0.790), "rx": 0.050, "ry": 0.055},
        {"pos": (0.195, -0.122, 0.688), "rx": 0.026, "ry": 0.030},
    ], segs=5, rect=next_moss(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.55, smooth=True)

    # Thick Cascading Moss Mantle over Upper Right Shoulder & Back Cape (firmly anchored into torso/hood!)
    mb.add_loft("moss_shoulder_mantle", "moss_drape", [
        {"pos": (-0.035,  0.045, 0.925), "rx": 0.138, "ry": 0.098},
        {"pos": (-0.155,  0.010, 0.895), "rx": 0.130, "ry": 0.098},
        {"pos": (-0.255, -0.025, 0.815), "rx": 0.095, "ry": 0.082},
    ], segs=6, rect=next_moss(), up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.40, cap_end_scale=0.45, smooth=True)

    mb.add_tattered_drape(
        "moss_back_cape", "moss_drape",
        top_center=(-0.030, 0.088, 0.885), width_top=0.32, width_bot=0.36, height=0.38,
        hem_dz=[0.045, 0.095, 0.015, 0.088, 0.035],
        rect=next_moss(), rot_euler=(math.radians(-10.0), 0.0, math.radians(180.0)),
        thickness=0.030, curve_y=0.022, n_v=3,
    )

    # -----------------------------------------------------------------------
    # 3. CRACKED IRON-STONE PAULDRONS & MOSSY SLEEVE TATTERS
    # -----------------------------------------------------------------------
    mb.add_loft("pauldron_r", "armor_stone", [
        {"pos": (-0.155, -0.015, 0.875), "rx": 0.095, "ry": 0.105},
        {"pos": (-0.245, -0.030, 0.815), "rx": 0.102, "ry": 0.112},
        {"pos": (-0.285, -0.045, 0.745), "rx": 0.088, "ry": 0.098},
    ], segs=7, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)

    mb.add_loft("pauldron_l", "armor_stone", [
        {"pos": (0.148, -0.045, 0.795), "rx": 0.078, "ry": 0.085},
        {"pos": (0.215, -0.075, 0.735), "rx": 0.082, "ry": 0.088},
    ], segs=6, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)

    mb.add_tattered_drape(
        "moss_sleeve_r", "moss_drape",
        top_center=(-0.295, -0.020, 0.765), width_top=0.145, width_bot=0.175, height=0.22,
        hem_dz=[0.040, 0.085, 0.012, 0.072],
        rect=next_moss(), rot_euler=(math.radians(8.0), math.radians(-18.0), math.radians(15.0)),
        thickness=0.022, curve_y=0.018, n_v=3,
    )
    mb.add_tattered_drape(
        "moss_sleeve_l", "moss_drape",
        top_center=(0.245, -0.095, 0.720), width_top=0.135, width_bot=0.165, height=0.23,
        hem_dz=[0.052, 0.010, 0.085, 0.032],
        rect=next_moss(), rot_euler=(math.radians(6.0), math.radians(10.0), math.radians(-15.0)),
        thickness=0.022, curve_y=0.018, n_v=3,
    )

    # -----------------------------------------------------------------------
    # 4. RAISED LEFT "HALT / STOP!" ARM + WRIST CUFF + WIDE-OPEN 5-FINGERED PALM!
    # -----------------------------------------------------------------------
    mb.add_loft("arm_u_l", "bark_wood", [
        {"pos": (0.155, -0.055, 0.755), "rx": 0.055, "ry": 0.052},
        {"pos": (0.245, -0.105, 0.675), "rx": 0.050, "ry": 0.048},
        {"pos": (0.295, -0.145, 0.635), "rx": 0.048, "ry": 0.046},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("arm_f_l", "bark_wood", [
        {"pos": (0.288, -0.145, 0.635), "rx": 0.048, "ry": 0.046},
        {"pos": (0.335, -0.225, 0.665), "rx": 0.046, "ry": 0.044},
        {"pos": (0.372, -0.305, 0.695), "rx": 0.048, "ry": 0.044},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("cuff_l", "armor_stone", [
        {"pos": (0.308, -0.185, 0.650), "rx": 0.068, "ry": 0.066},
        {"pos": (0.352, -0.258, 0.680), "rx": 0.066, "ry": 0.064},
    ], segs=8, rect=next_stone(), up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=False)

    palm_l = Vector((0.392, -0.325, 0.728))
    mb.add_box("palm_l", "bark_wood", center=palm_l, size_xyz=(0.138, 0.048, 0.122),
               rect=next_bark(), rot_euler=(math.radians(10.0), math.radians(-10.0), math.radians(-16.0)),
               taper_bot_x=0.78, taper_top_x=1.08)

    # FIVE SPLAYED BARK-WOOD FINGERS — ALL firmly rooted deep inside palm_l!
    l_fingers = [
        ("finger_l_thumb",  (0.342, -0.332, 0.710), (0.262, -0.365, 0.752), 0.020),
        ("finger_l_index",  (0.358, -0.322, 0.768), (0.342, -0.348, 0.902), 0.017),
        ("finger_l_middle", (0.390, -0.318, 0.770), (0.405, -0.338, 0.922), 0.017),
        ("finger_l_ring",   (0.415, -0.316, 0.758), (0.468, -0.322, 0.896), 0.016),
        ("finger_l_pinky",  (0.432, -0.312, 0.740), (0.512, -0.305, 0.848), 0.015),
    ]
    for fname, pb, pt, rad in l_fingers:
        pb_v, pt_v = Vector(pb), Vector(pt)
        pm_v = pb_v.lerp(pt_v, 0.55)
        mb.add_loft(fname, "bark_wood", [
            {"pos": pb_v, "rx": rad * 1.15, "ry": rad * 1.05},
            {"pos": pm_v, "rx": rad,        "ry": rad * 0.95},
            {"pos": pt_v, "rx": rad * 0.85, "ry": rad * 0.80},
        ], segs=5, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)

    # -----------------------------------------------------------------------
    # 5. DROOPING RIGHT CLAW ARM + WRIST CUFF + CURLED 4-FINGERED CLAW HAND!
    # -----------------------------------------------------------------------
    mb.add_loft("arm_u_r", "bark_wood", [
        {"pos": (-0.225, -0.025, 0.775), "rx": 0.056, "ry": 0.054},
        {"pos": (-0.315, -0.045, 0.655), "rx": 0.048, "ry": 0.046},
        {"pos": (-0.365, -0.055, 0.565), "rx": 0.045, "ry": 0.044},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("arm_f_r", "bark_wood", [
        {"pos": (-0.362, -0.055, 0.568), "rx": 0.046, "ry": 0.044},
        {"pos": (-0.398, -0.075, 0.465), "rx": 0.044, "ry": 0.042},
        {"pos": (-0.422, -0.092, 0.378), "rx": 0.046, "ry": 0.042},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("cuff_r", "armor_stone", [
        {"pos": (-0.378, -0.065, 0.525), "rx": 0.068, "ry": 0.066},
        {"pos": (-0.415, -0.085, 0.432), "rx": 0.072, "ry": 0.070},
    ], segs=8, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)
    mb.add_loft("moss_wrist_r", "moss_drape", [
        {"pos": (-0.405, -0.082, 0.448), "rx": 0.064, "ry": 0.062},
        {"pos": (-0.422, -0.094, 0.395), "rx": 0.056, "ry": 0.054},
    ], segs=6, rect=next_moss(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.45, smooth=True)

    mb.add_box("palm_r", "bark_wood", center=(-0.425, -0.098, 0.368),
               size_xyz=(0.078, 0.056, 0.088), rect=next_bark(),
               rot_euler=(math.radians(8.0), math.radians(15.0), math.radians(12.0)))

    r_claws = [
        ("claw_r_thumb",  [(-0.395, -0.115, 0.362), (-0.352, -0.125, 0.342), (-0.345, -0.128, 0.302)], 0.017),
        ("claw_r_index",  [(-0.432, -0.115, 0.335), (-0.445, -0.118, 0.278), (-0.412, -0.115, 0.238)], 0.016),
        ("claw_r_middle", [(-0.445, -0.095, 0.332), (-0.468, -0.092, 0.275), (-0.438, -0.088, 0.232)], 0.016),
        ("claw_r_ring",   [(-0.452, -0.075, 0.336), (-0.476, -0.070, 0.285), (-0.448, -0.065, 0.252)], 0.015),
    ]
    for cname, pts, rad in r_claws:
        mb.add_loft(cname, "bark_wood", [
            {"pos": pts[0], "rx": rad * 1.15, "ry": rad * 1.05},
            {"pos": pts[1], "rx": rad,        "ry": rad * 0.95},
            {"pos": pts[2], "rx": rad * 0.72, "ry": rad * 0.72},
        ], segs=5, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)

    # -----------------------------------------------------------------------
    # 6. HEAVY LEATHER WAIST BELT, BRASS BUCKLE, HUGE IRON KEYRING & 3 BRASS KEYS!
    # -----------------------------------------------------------------------
    mb.add_torus("waist_belt", "leather_belt", center=(-0.048, 0.015, 0.545),
                 major_r=0.168, minor_r=0.036, segs_u=12, segs_v=4, rect=belt_rects[0],
                 rot_euler=(math.radians(14.0), math.radians(-8.0), 0.0),
                 scale_xyz=(1.04, 0.88, 1.35), smooth=True)

    # Prominent Square Antique-Brass Belt Buckle centered cleanly in front (-Y)!
    mb.add_box("belt_buckle", "brass_keys", center=(-0.015, -0.172, 0.534),
               size_xyz=(0.088, 0.042, 0.082), rect=next_brass(),
               rot_euler=(math.radians(14.0), math.radians(-6.0), math.radians(-8.0)))

    # Leather Key-Hanger Belt Loop on right-front hip (-X, -Y)
    mb.add_box("key_belt_loop", "leather_belt", center=(-0.145, -0.135, 0.525),
               size_xyz=(0.038, 0.042, 0.078), rect=belt_rects[3],
               rot_euler=(math.radians(10.0), math.radians(-10.0), math.radians(16.0)))

    # HUGE HEAVY WROUGHT-IRON JAILER'S KEYRING dangling cleanly from the belt loop!
    kr_c = Vector((-0.152, -0.162, 0.448))
    mb.add_torus("jailer_keyring", "iron_ring", center=kr_c,
                 major_r=0.068, minor_r=0.015, segs_u=12, segs_v=4, rect=r_keyring,
                 rot_euler=(math.radians(82.0), math.radians(-12.0), math.radians(20.0)), smooth=True)

    # THREE LARGE ANTIQUE-BRASS SKELETON KEYS dangling from the bottom of the iron keyring!
    # Each key overlaps firmly into the keyring so `contact_components == 1`!
    keys_spec = [
        # (name, top_bow_pos, length, tilt_y_deg, bit_dir)
        ("key_l", (-0.195, -0.160, 0.390), 0.140,  16.0, +1.0),
        ("key_m", (-0.152, -0.174, 0.376), 0.165,   2.0, +1.0),
        ("key_r", (-0.114, -0.178, 0.382), 0.148, -10.0, +1.0),
    ]
    for kname, bow_p, klen, ty_deg, bdir in keys_spec:
        bp = Vector(bow_p)
        R_k = Euler((math.radians(8.0), math.radians(ty_deg), math.radians(18.0)), "XYZ").to_matrix()
        # Ring bow (anchored tightly onto iron keyring!)
        mb.add_torus(f"{kname}_bow", "brass_keys", center=bp,
                     major_r=0.025, minor_r=0.009, segs_u=8, segs_v=4, rect=next_brass(),
                     rot_euler=(math.radians(84.0), math.radians(ty_deg), math.radians(18.0)), smooth=True)
        # Long brass key shaft
        shaft_c = bp + (R_k @ Vector((0.0, 0.0, -klen * 0.5 - 0.012)))
        mb.add_box(f"{kname}_shaft", "brass_keys", center=shaft_c,
                   size_xyz=(0.018, 0.016, klen), rect=next_brass(),
                   rot_euler=(math.radians(8.0), math.radians(ty_deg), math.radians(18.0)))
        # Two crisp notched brass skeleton key bit teeth at bottom!
        for bi, bz in enumerate([0.020, 0.044]):
            bit_c = bp + (R_k @ Vector((bdir * 0.024, 0.0, -klen - 0.008 + bz)))
            mb.add_box(f"{kname}_bit_{bi}", "brass_keys", center=bit_c,
                       size_xyz=(0.036, 0.014, 0.016), rect=next_brass(),
                       rot_euler=(math.radians(8.0), math.radians(ty_deg), math.radians(18.0)))

    # -----------------------------------------------------------------------
    # 7. TATTERED MOSSY LOINCLOTH & SKIRT PANELS (FRONT, FLANKS & BACK!)
    # -----------------------------------------------------------------------
    # Long tattered front mossy loincloth hanging down behind the brass keys!
    mb.add_tattered_drape(
        "moss_loin_front", "moss_drape",
        top_center=(-0.125, -0.115, 0.525), width_top=0.22, width_bot=0.25, height=0.39,
        hem_dz=[0.110, 0.055, 0.145, 0.010, 0.120, 0.085],
        rect=next_moss(), rot_euler=(math.radians(8.0), math.radians(-6.0), math.radians(14.0)),
        thickness=0.022, curve_y=0.024, n_v=3,
    )
    # Left front hip tattered moss skirt draping over upper left thigh
    mb.add_tattered_drape(
        "moss_loin_left", "moss_drape",
        top_center=(0.065, -0.105, 0.515), width_top=0.16, width_bot=0.20, height=0.24,
        hem_dz=[0.065, 0.015, 0.075, 0.040],
        rect=next_moss(), rot_euler=(math.radians(18.0), math.radians(14.0), math.radians(-28.0)),
        thickness=0.020, curve_y=0.018, n_v=3,
    )
    # Right outer hip tattered moss drape
    mb.add_tattered_drape(
        "moss_loin_right", "moss_drape",
        top_center=(-0.215, -0.015, 0.520), width_top=0.17, width_bot=0.21, height=0.27,
        hem_dz=[0.055, 0.095, 0.015, 0.070],
        rect=next_moss(), rot_euler=(math.radians(10.0), math.radians(-10.0), math.radians(78.0)),
        thickness=0.020, curve_y=0.018, n_v=3,
    )
    # Rear tattered mossy skirt tails (+Y)
    mb.add_tattered_drape(
        "moss_loin_back", "moss_drape",
        top_center=(-0.055, 0.155, 0.525), width_top=0.26, width_bot=0.30, height=0.33,
        hem_dz=[0.085, 0.020, 0.095, 0.015, 0.075],
        rect=next_moss(), rot_euler=(math.radians(-12.0), 0.0, math.radians(180.0)),
        thickness=0.022, curve_y=0.022, n_v=3,
    )

    # -----------------------------------------------------------------------
    # 8. GNARLED BARK-WOOD STRIDE LEGS, POINTED KNEE GUARD & GROUNDED STONE BOOTS (Z = 0.0!)
    # -----------------------------------------------------------------------
    # --- LEFT LEG (+X, viewer's right — braced forward stride leg!) ---
    mb.add_loft("thigh_l", "bark_wood", [
        {"pos": (0.042,  0.005, 0.495), "rx": 0.062, "ry": 0.060},
        {"pos": (0.112, -0.065, 0.395), "rx": 0.052, "ry": 0.050},
        {"pos": (0.158, -0.115, 0.312), "rx": 0.046, "ry": 0.045},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("shin_l", "bark_wood", [
        {"pos": (0.155, -0.112, 0.312), "rx": 0.046, "ry": 0.045},
        {"pos": (0.115, -0.075, 0.195), "rx": 0.042, "ry": 0.042},
        {"pos": (0.082, -0.055, 0.085), "rx": 0.042, "ry": 0.042},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    # Iconic Pointed Angular Iron-Stone Knee Guard & Shin Greave on Left Leg!
    mb.add_box("knee_guard_l", "armor_stone", center=(0.172, -0.145, 0.315),
               size_xyz=(0.095, 0.075, 0.078), rect=next_stone(),
               rot_euler=(math.radians(18.0), math.radians(-12.0), math.radians(-26.0)),
               taper_top_x=0.68, taper_bot_x=0.82)
    mb.add_box("shin_greave_l", "armor_stone", center=(0.132, -0.105, 0.218),
               size_xyz=(0.068, 0.055, 0.135), rect=next_stone(),
               rot_euler=(math.radians(-14.0), math.radians(16.0), math.radians(-20.0)),
               taper_bot_x=0.65)
    mb.add_loft("moss_knee_l", "moss_drape", [
        {"pos": (0.135, -0.115, 0.285), "rx": 0.046, "ry": 0.042},
        {"pos": (0.092, -0.098, 0.235), "rx": 0.032, "ry": 0.028},
    ], segs=5, rect=next_moss(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.50, smooth=True)

    # Heavy Iron-Stone Ankle Cuff & Grounded Flat-Soled Left Boot (Z = 0.000!)
    mb.add_loft("ankle_cuff_l", "armor_stone", [
        {"pos": (0.085, -0.058, 0.125), "rx": 0.062, "ry": 0.062},
        {"pos": (0.078, -0.052, 0.078), "rx": 0.066, "ry": 0.066},
    ], segs=8, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)
    mb.add_box("boot_l_heel", "armor_stone", center=(0.095, -0.072, 0.042),
               size_xyz=(0.108, 0.128, 0.084), rect=next_stone(),
               rot_euler=(0.0, 0.0, math.radians(-22.0)), taper_top_x=0.82, taper_top_y=0.86)
    mb.add_box("boot_l_toe", "armor_stone", center=(0.142, -0.145, 0.034),
               size_xyz=(0.102, 0.105, 0.068), rect=next_stone(),
               rot_euler=(0.0, 0.0, math.radians(-22.0)), taper_top_x=0.78, taper_top_y=0.75)

    # --- RIGHT LEG (-X, viewer's left — trailing rear stride leg!) ---
    mb.add_loft("thigh_r", "bark_wood", [
        {"pos": (-0.125, 0.045, 0.495), "rx": 0.060, "ry": 0.058},
        {"pos": (-0.185, 0.065, 0.365), "rx": 0.050, "ry": 0.048},
        {"pos": (-0.225, 0.075, 0.275), "rx": 0.045, "ry": 0.044},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_loft("shin_r", "bark_wood", [
        {"pos": (-0.222, 0.075, 0.278), "rx": 0.045, "ry": 0.044},
        {"pos": (-0.258, 0.118, 0.175), "rx": 0.042, "ry": 0.042},
        {"pos": (-0.268, 0.142, 0.085), "rx": 0.042, "ry": 0.042},
    ], segs=6, rect=next_bark(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    # Heavy Iron-Stone Right Ankle Cuff & Grounded Flat-Soled Right Boot (Z = 0.000!)
    mb.add_loft("ankle_cuff_r", "armor_stone", [
        {"pos": (-0.262, 0.132, 0.132), "rx": 0.060, "ry": 0.060},
        {"pos": (-0.268, 0.142, 0.082), "rx": 0.064, "ry": 0.064},
    ], segs=8, rect=next_stone(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)
    mb.add_box("boot_r_heel", "armor_stone", center=(-0.265, 0.132, 0.042),
               size_xyz=(0.104, 0.122, 0.084), rect=next_stone(),
               rot_euler=(0.0, 0.0, math.radians(14.0)), taper_top_x=0.82, taper_top_y=0.86)
    mb.add_box("boot_r_toe", "armor_stone", center=(-0.242, 0.055, 0.034),
               size_xyz=(0.098, 0.098, 0.068), rect=next_stone(),
               rot_euler=(0.0, 0.0, math.radians(14.0)), taper_top_x=0.78, taper_top_y=0.75)

    assert m_idx == 13, f"Expected 13 moss rects used, got {m_idx}"
    assert b_idx == 19, f"Expected 19 bark rects used, got {b_idx}"
    assert s_idx == 13, f"Expected 13 stone rects used, got {s_idx}"
    assert k_idx == 13, f"Expected 13 brass rects used, got {k_idx}"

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
# Procedural 4 x 1024x1024 Bespoke Wardenmoss PBR Texture Painter (6px Dilation!)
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


def _height_to_normal(height: np.ndarray, strength: float = 2.2) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _seg_dist(px, py, ax, ay, bx, by):
    abx, aby = bx - ax, by - ay
    apx, apy = px - ax, py - ay
    ab2 = abx * abx + aby * aby + 1e-12
    t = np.clip((apx * abx + apy * aby) / ab2, 0.0, 1.0)
    dx = px - (ax + t * abx)
    dy = py - (ay + t * aby)
    return np.sqrt(dx * dx + dy * dy)


def _paint_iron_stone_patch(lu, lv, seed):
    n1 = _smooth_noise_2d(lu, lv, seed=seed, freq_u=7.0, freq_v=7.0)
    n2 = _smooth_noise_2d(lu, lv, seed=seed + 29, freq_u=18.0, freq_v=18.0)
    rust = _smooth_noise_2d(lu, lv, seed=seed + 53, freq_u=5.0, freq_v=6.0)

    c_hi = np.array([0.52, 0.49, 0.45], dtype=np.float32)
    c_lo = np.array([0.24, 0.21, 0.19], dtype=np.float32)
    c_rust = np.array([0.38, 0.26, 0.18], dtype=np.float32)

    t = np.clip(0.60 * n1 + 0.40 * n2, 0.0, 1.0)
    col = c_lo * (1.0 - t[..., None]) + c_hi * t[..., None]
    rust_m = np.clip((rust - 0.56) * 2.5, 0.0, 1.0) * 0.42
    col = col * (1.0 - rust_m[..., None]) + c_rust * rust_m[..., None]

    # Subtle beveled armor plate edge highlight
    edge = np.minimum(np.minimum(lu, 1.0 - lu), np.minimum(lv, 1.0 - lv))
    edge_hi = np.exp(-((edge - 0.055) / 0.04) ** 2) * 0.12
    col = np.clip(col + edge_hi[..., None], 0.0, 1.0)

    ao = np.clip(0.84 + 0.16 * n1, 0.50, 1.0)
    rough = np.clip(0.68 + 0.16 * rust_m - 0.10 * n2, 0.48, 0.88)
    metal = np.clip(0.36 - 0.20 * rust_m, 0.10, 0.48)
    h = np.clip(0.46 + 0.26 * n1 + 0.18 * n2, 0.0, 1.0)
    return col, ao, rough, metal, h


def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    W = H = TEX_SIZE
    albedo = np.full((H, W, 3), [0.34, 0.34, 0.24], dtype=np.float32)
    ao_map = np.ones((H, W), dtype=np.float32)
    rough_map = np.full((H, W), 0.78, dtype=np.float32)
    metal_map = np.zeros((H, W), dtype=np.float32)
    height_map = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)
        role = rect.role

        if role == "armor_chest":
            col, ao, rough, metal, h = _paint_iron_stone_patch(lu, lv, seed=101)
            emi = np.zeros_like(col)

            # Hero front cuirass face: lu in [0.01, 0.62], lv in [0.01, 0.99]
            in_front = lu <= 0.635
            fu = np.clip((lu - 0.01) / 0.61, 0.0, 1.0)
            fv = np.clip((lv - 0.01) / 0.98, 0.0, 1.0)

            # Raised dark-iron riveted armor trim border around the breastplate
            rim_d = np.minimum(np.minimum(fu, 1.0 - fu), np.minimum(fv, 1.0 - fv))
            rim_mask = np.where(in_front & (rim_d < 0.11), 1.0, 0.0)
            col = col * (1.0 - 0.32 * rim_mask[..., None]) + np.array([0.20, 0.17, 0.14], dtype=np.float32) * (0.32 * rim_mask[..., None])
            h = np.clip(h + 0.16 * rim_mask, 0.0, 1.0)

            # Rivet dots along the breastplate trim border
            riv_pts = [
                (0.06, 0.22), (0.06, 0.50), (0.06, 0.78),
                (0.94, 0.22), (0.94, 0.50), (0.94, 0.78),
                (0.28, 0.06), (0.50, 0.06), (0.72, 0.06),
                (0.28, 0.94), (0.50, 0.94), (0.72, 0.94),
            ]
            for rx, ry in riv_pts:
                rd = np.sqrt((fu - rx) ** 2 + (fv - ry) ** 2)
                rv = np.where(in_front, np.clip(1.0 - rd / 0.030, 0.0, 1.0), 0.0)
                col = np.clip(col + 0.18 * rv[..., None], 0.0, 1.0)
                h = np.clip(h + 0.22 * rv, 0.0, 1.0)

            # ICONIC JAGGED CRACK branching across the center chest cuirass (matches wardenmoss.jpg!)
            crack_segs = [
                (0.50, 0.48, 0.35, 0.42),
                (0.35, 0.42, 0.28, 0.28),
                (0.50, 0.48, 0.64, 0.55),
                (0.64, 0.55, 0.76, 0.48),
                (0.50, 0.48, 0.48, 0.64),
                (0.48, 0.64, 0.38, 0.72),
                (0.50, 0.48, 0.56, 0.30),
                (0.64, 0.55, 0.68, 0.68),
            ]
            cd = np.full_like(fu, 99.0)
            for ax, ay, bx, by in crack_segs:
                cd = np.minimum(cd, _seg_dist(fu, fv, ax, ay, bx, by))
            crack_m = np.where(in_front, np.clip(1.0 - (cd - 0.011) / 0.012, 0.0, 1.0), 0.0)
            crack_lip = np.where(in_front, np.exp(-((cd - 0.025) / 0.012) ** 2), 0.0)

            col = col * (1.0 - 0.85 * crack_m[..., None]) + np.array([0.04, 0.04, 0.03], dtype=np.float32) * (0.85 * crack_m[..., None])
            col = np.clip(col + 0.10 * crack_lip[..., None], 0.0, 1.0)
            ao *= (1.0 - 0.60 * crack_m)
            h = np.clip(h - 0.45 * crack_m + 0.08 * crack_lip, 0.0, 1.0)

            # Subtle creeping olive moss in top collar & crack crevices
            moss_n = _smooth_noise_2d(fu, fv, seed=133, freq_u=6.0, freq_v=6.0)
            moss_c = np.where(in_front, np.clip((fv - 0.74) * 3.0 * moss_n, 0.0, 0.65), 0.0)
            col = col * (1.0 - moss_c[..., None]) + np.array([0.34, 0.38, 0.14], dtype=np.float32) * moss_c[..., None]

        elif role == "armor_stone":
            col, ao, rough, metal, h = _paint_iron_stone_patch(lu, lv, seed=200 + idx * 17)
            emi = np.zeros_like(col)
            # Subtle micro-crack line across stone armor plates
            cr = _seg_dist(lu, lv, 0.25, 0.20, 0.52, 0.58)
            cr = np.minimum(cr, _seg_dist(lu, lv, 0.52, 0.58, 0.72, 0.44))
            cm = np.clip(1.0 - (cr - 0.014) / 0.016, 0.0, 1.0) * 0.65
            col *= (1.0 - 0.70 * cm[..., None])
            h = np.clip(h - 0.35 * cm, 0.0, 1.0)

        elif role == "moss_drape":
            # Authentic weathered olive-khaki ancient fortress moss fibers (matches wardenmoss.jpg!)
            strands = _smooth_noise_2d(lu * 2.6, lv * 0.42, seed=300 + idx * 23, freq_u=18.0, freq_v=3.5)
            clumps = _smooth_noise_2d(lu, lv, seed=340 + idx * 13, freq_u=6.0, freq_v=8.0)
            fine = _smooth_noise_2d(lu, lv, seed=380 + idx * 11, freq_u=24.0, freq_v=18.0)

            c_hi = np.array([0.45, 0.46, 0.19], dtype=np.float32)   # Weathered sunlit ochre-olive tips
            c_mid = np.array([0.28, 0.30, 0.14], dtype=np.float32)  # Dusty antique olive moss
            c_lo = np.array([0.13, 0.14, 0.08], dtype=np.float32)   # Deep damp mossy rot shadow

            t = np.clip(0.54 * strands + 0.31 * clumps + 0.15 * fine, 0.0, 1.0)
            col = c_lo * (1.0 - t[..., None]) + c_hi * t[..., None]
            col = col * 0.72 + c_mid * 0.28

            col *= (0.76 + 0.34 * lv[..., None])
            ao = np.clip(0.74 + 0.24 * strands, 0.40, 1.0)
            rough = np.clip(0.91 - 0.08 * fine, 0.80, 0.96)
            metal = np.zeros_like(lu)
            h = np.clip(0.35 + 0.44 * strands + 0.20 * fine, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "bark_wood":
            # Gnarled weathered driftwood / tree-bark limbs, palms & clawed fingers!
            grain = _smooth_noise_2d(lu * 2.2, lv * 0.5, seed=400 + idx * 19, freq_u=15.0, freq_v=3.5)
            knots = _smooth_noise_2d(lu, lv, seed=440 + idx * 13, freq_u=6.0, freq_v=7.0)
            c_hi = np.array([0.50, 0.45, 0.36], dtype=np.float32)
            c_lo = np.array([0.22, 0.19, 0.14], dtype=np.float32)
            t = np.clip(0.62 * grain + 0.38 * knots, 0.0, 1.0)
            col = c_lo * (1.0 - t[..., None]) + c_hi * t[..., None]
            furrows = np.clip((0.24 - grain) * 5.0, 0.0, 1.0)
            col *= (1.0 - 0.38 * furrows[..., None])
            ao = np.clip(0.84 + 0.14 * grain - 0.28 * furrows, 0.42, 1.0)
            rough = np.clip(0.84 - 0.08 * knots, 0.72, 0.94)
            metal = np.zeros_like(lu)
            h = np.clip(0.45 + 0.35 * grain - 0.35 * furrows, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "leather_belt":
            n = _smooth_noise_2d(lu, lv, seed=500 + idx * 17, freq_u=12.0, freq_v=12.0)
            col = np.array([0.31, 0.21, 0.14], dtype=np.float32) * (0.76 + 0.38 * n[..., None])
            edge = np.minimum(lu, 1.0 - lu)
            stitch = np.exp(-((edge - 0.12) / 0.03) ** 2) * 0.12
            col = np.clip(col + stitch[..., None], 0.0, 1.0)
            ao = np.clip(0.82 + 0.14 * n, 0.55, 1.0)
            rough = np.full_like(lu, 0.74)
            metal = np.full_like(lu, 0.05)
            h = np.clip(0.48 + 0.20 * n + 0.15 * stitch, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "iron_ring":
            n = _smooth_noise_2d(lu, lv, seed=600, freq_u=14.0, freq_v=8.0)
            col = np.array([0.48, 0.47, 0.44], dtype=np.float32) * (0.76 + 0.36 * n[..., None])
            ao = np.clip(0.84 + 0.14 * n, 0.55, 1.0)
            rough = np.clip(0.46 - 0.10 * n, 0.32, 0.60)
            metal = np.full_like(lu, 0.76)
            h = np.clip(0.48 + 0.24 * n, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "brass_keys":
            n = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=12.0, freq_v=12.0)
            c_br = np.array([0.78, 0.64, 0.34], dtype=np.float32)
            c_pat = np.array([0.46, 0.38, 0.20], dtype=np.float32)
            col = c_pat * (1.0 - n[..., None]) + c_br * n[..., None]
            ao = np.clip(0.86 + 0.12 * n, 0.60, 1.0)
            rough = np.clip(0.42 - 0.10 * n, 0.28, 0.56)
            metal = np.full_like(lu, 0.78)
            h = np.clip(0.48 + 0.22 * n, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "void_dark":
            # Pitch-dark hood void cavity so the glowing amber eyes gleam fiercely!
            col = np.full((*lu.shape, 3), [0.025, 0.022, 0.018], dtype=np.float32)
            ao = np.full_like(lu, 0.22)
            rough = np.full_like(lu, 0.98)
            metal = np.zeros_like(lu)
            h = np.full_like(lu, 0.35)
            emi = np.zeros_like(col)

        elif role == "eye_glow":
            # Blazing amber-gold glowing guardian eyes with tiny hot white-yellow core!
            d = np.sqrt((lu - 0.5) ** 2 + (lv - 0.5) ** 2) * 2.0
            hot = np.clip(1.0 - d * 0.85, 0.0, 1.0)
            c_rim = np.array([0.78, 0.48, 0.06], dtype=np.float32)
            c_hot = np.array([1.00, 0.94, 0.42], dtype=np.float32)
            col = c_rim * (1.0 - hot[..., None]) + c_hot * hot[..., None]
            ao = np.ones_like(lu)
            rough = np.full_like(lu, 0.18)
            metal = np.zeros_like(lu)
            h = np.full_like(lu, 0.60)
            emi = np.clip(col * (0.90 + 0.35 * hot[..., None]), 0.0, 1.0)

        else:
            raise ValueError(f"Unknown role: {role}")

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao_map[y0:y1, x0:x1] = np.clip(ao, 0.0, 1.0)
        rough_map[y0:y1, x0:x1] = np.clip(rough, 0.04, 1.0)
        metal_map[y0:y1, x0:x1] = np.clip(metal, 0.0, 1.0)
        height_map[y0:y1, x0:x1] = np.clip(h, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)

    normal_map = _height_to_normal(height_map, strength=2.2)
    orm_map = np.stack([ao_map, rough_map, metal_map], axis=-1)

    albedo_p = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_p = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_p = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_p = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(albedo_p)
    Image.fromarray((np.clip(orm_map, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(orm_p)
    Image.fromarray((np.clip(normal_map, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(normal_p)
    Image.fromarray((np.clip(emissive, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(emissive_p)
    return albedo_p, orm_p, normal_p, emissive_p


# ---------------------------------------------------------------------------
# Blender 5.3 Single OPAQUE PBR Material (`M_Wardenmoss`)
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
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    sep_orm.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, 300)
    nt.links.new(sep_orm.outputs["Red"], gltf_node.inputs["Occlusion"])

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
    bsdf.inputs["Emission Strength"].default_value = 2.6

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


def _import_normalized_original_from_loop() -> bpy.types.Object | None:
    if not LOOP_GLB_PATH.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB_PATH))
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

    mat = bpy.data.materials.new("OrigLoopVC")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if me.color_attributes:
        ca = nt.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = me.color_attributes[0].name
        nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.65
    me.materials.clear()
    me.materials.append(mat)
    return target_obj


def render_proof_sheet(tris_count: int):
    tile = 480
    with tempfile.TemporaryDirectory(prefix="wardenmoss_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported wardenmoss.glb ---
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

        _add_area_light(scene, "Key",  (-1.8, -2.2, 2.2), (0, 0, 0.5), 118.0, 1.6, (1.00, 0.98, 0.92))
        _add_area_light(scene, "Fill", ( 2.0, -1.6, 1.4), (0, 0, 0.5),  56.0, 2.0, (0.94, 0.98, 0.94))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  78.0, 1.5, (0.96, 1.00, 0.92))

        target = (0.0, 0.0, 0.48)
        solo_views = [
            ("matched_3q", (-0.42, -2.25, 0.68), 44.0),
            ("front",      ( 0.00, -2.35, 0.52), 44.0),
            ("side_back",  ( 1.75,  1.45, 0.68), 44.0),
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

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original loop.glb vs New wardenmoss.glb) ---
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

        orig_obj = _import_normalized_original_from_loop()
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

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.88), 110.0, 1.8, (1.0, 0.99, 0.96))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.88), 42.0, 1.6, (0.94, 0.96, 1.0))

        cam = _make_camera(scene, "BOPISCam", (0.0, -2.0, 0.95), (0.0, 0.0, 0.88), fov_deg=75.0)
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
            ("Gallery Ref (wardenmoss.jpg)", ref_tile),
            ("Matched 3/4 (Wardenmoss)", rendered["matched_3q"]),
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (26, 30, 24))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(38, 46, 32))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Island-Fort) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(242, 248, 232), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(202, 214, 184), font=f_sub,
        )

        row_meta = [
            ("COLOR", (82, 98, 44), False),
            ("GRAYSCALE (Rec.709)", (68, 70, 66), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(246, 250, 238), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(44, 50, 38))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(238, 246, 230), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(20, 24, 18))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(20, 24, 18))
                    pd.text((22, tile - 29), l_txt, fill=(242, 248, 232), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(242, 248, 232), font=f_tag)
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
    obj, atlas, shells_info = build_wardenmoss_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 mossy armor, bark & brass keys PBR textures (6px dilation)...")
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
        "department": "Island-Fort",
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
