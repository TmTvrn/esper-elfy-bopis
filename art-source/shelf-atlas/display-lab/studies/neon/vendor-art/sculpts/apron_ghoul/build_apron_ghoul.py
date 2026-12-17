#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Tallowgob (apron_ghoul, Gallery Source #20, Cabinet 13 / Midnight Cabinet)
Split Grins family — "A gaunt tallow ghoul with a vertical toothed split-grin head,
heavy blood-stained butcher's apron, and glossy mustard-yellow rubber gloves."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for apron_ghoul:
  - Target budget: ~2,400-3,800 tris (~45-52% reduction vs 5,816 raw tris in loop.glb!)
  - 1 OPAQUE PBR material (M_ApronGhoul), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "apron_ghoul"
  - Extras: {"model": "apron_ghoul", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Exact Cabinet 13 shelf pose & footprint matching loop.glb (~0.76 x 0.53 x 1.00):
      1. Large tilted pale-tallow eyeless head split vertically from crown to chin into a deep
         fleshy crimson vertical maw lined with 16 opposing sculpted yellowed conical teeth
      2. Gaunt, hunched, emaciated ribby ghoul torso and spindly angular stalking legs grounded
         flush on Z=0 via elongated stained feet
      3. Heavy matte stained canvas butcher's apron with shoulder straps, 2 tarnished iron bib
         rivet buttons, back waist bow & dangling tie strings, deep crimson butcher stains, and
         sculpted jagged tattered hem
      4. High-contrast glossy mustard-yellow rubber butcher gauntlets: raised waving hand (+X)
         with 5 splayed fingers & dropped reaching hand (-X) with 5 curved clawing fingers
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/apron_ghoul"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/apron_ghoul.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "apron_ghoul"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ApronGhoul"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 5816
ORIG_DIMS = [0.7561, 0.5310, 1.0000]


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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder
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
        assert vol > 1e-12, f"Shell {name} has zero/degenerate volume ({vol})"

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
                   smooth: bool = True, flat_bottom_z: float | None = None,
                   deform_fn=None):
        """
        UV sphere: u=0.0 (+Y back), u=0.25 (-X viewer-left), u=0.50 (-Y front), u=0.75 (+X viewer-right).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector, u_norm: float, v_norm: float) -> Vector:
            lp = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                lp = deform_fn(lp, p, u_norm, v_norm)
            q = c + (R @ lp)
            if flat_bottom_z is not None and q.z < flat_bottom_z:
                q.z = flat_bottom_z
            return q

        verts = [
            xform(Vector((0.0, 0.0, 1.0)), 0.5, 1.0),
            xform(Vector((0.0, 0.0, -1.0)), 0.5, 0.0),
        ]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            v_norm = 1.0 - r / rings
            row = []
            for s in range(segs):
                u_norm = s / segs
                theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp)), u_norm, v_norm))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))
        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0),
                 smooth: bool = True, pointed_end: bool = False, flat_start: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts
        sa, sb = scale_ab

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
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.88 else Vector((1.0, 0.0, 0.0))
        n0 = (up_ref - t0 * up_ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        normals, binormals = [n0], [b0]
        for i in range(1, n_pts):
            t_prev, t_cur = tangents[i - 1], tangents[i]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (rot @ normals[-1]).normalized()
            else:
                ni = normals[-1].copy()
            ni = (ni - t_cur * ni.dot(t_cur)).normalized()
            bi = t_cur.cross(ni).normalized()
            normals.append(ni)
            binormals.append(bi)

        start_cap = pts[0] - tangents[0] * (rads[0] * (0.12 if flat_start else 0.45))
        if pointed_end:
            end_cap = pts[-1] + tangents[-1] * max(rads[-1] * 1.9, 0.015)
        else:
            end_cap = pts[-1] + tangents[-1] * (rads[-1] * 0.45)

        verts = [start_cap, end_cap]
        ring_ids = []
        for i in range(n_pts):
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                off = (normals[i] * (math.cos(th) * sa) + binormals[i] * (math.sin(th) * sb)) * rads[i]
                row.append(len(verts))
                verts.append(pts[i] + off)
            ring_ids.append(row)

        tris, uvs = [], []
        v_s0, v_r0 = 0.0, 0.08
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, v_s0), (u1, v_r0), (u0, v_r0)))
        for i in range(n_pts - 1):
            va = 0.08 + 0.84 * (i / max(1, n_pts - 1))
            vb = 0.08 + 0.84 * ((i + 1) / max(1, n_pts - 1))
            ra, rb = ring_ids[i], ring_ids[i + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
        v_rl, v_e = 0.92, 1.0
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], 1))
            uvs.append(((u0, v_rl), (u1, v_rl), (um, v_e)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_spike(self, name: str, role: str, base_pt, tip_pt, r_x: float, r_y: float,
                  segs: int, rect: AtlasRect, smooth: bool = False):
        bp = Vector(base_pt)
        tp = Vector(tip_pt)
        axis = (tp - bp)
        length = axis.length
        t = axis.normalized()
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.85 else Vector((1.0, 0.0, 0.0))
        u_ax = t.cross(up_ref).normalized()
        v_ax = t.cross(u_ax).normalized()

        base_cap = bp - t * (min(r_x, r_y) * 0.25)
        verts = [base_cap, tp]
        ring0, ring1 = [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs + math.pi / segs
            off = u_ax * (math.cos(th) * r_x) + v_ax * (math.sin(th) * r_y)
            ring0.append(len(verts))
            verts.append(bp + off)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs + math.pi / segs
            off = u_ax * (math.cos(th) * r_x * 0.54) + v_ax * (math.sin(th) * r_y * 0.54)
            ring1.append(len(verts))
            verts.append(bp + t * (length * 0.48) + off)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring0[sn], ring0[s]))
            uvs.append(((um, 0.0), (u1, 0.12), (u0, 0.12)))
            tris.append((ring0[s], ring0[sn], ring1[sn]))
            uvs.append(((u0, 0.12), (u1, 0.12), (u1, 0.58)))
            tris.append((ring0[s], ring1[sn], ring1[s]))
            uvs.append(((u0, 0.12), (u1, 0.58), (u0, 0.58)))
            tris.append((ring1[s], ring1[sn], 1))
            uvs.append(((u0, 0.58), (u1, 0.58), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_cloth_panel(self, name: str, role: str, top_center, width_ang_deg: float,
                        ang_center_deg: float, r_top: float, r_bot: float,
                        z_top: float, z_bot_profile: list[float], thickness: float,
                        rect: AtlasRect, smooth: bool = False, y_lean_bot: float = 0.0):
        """
        Watertight curved heavy canvas butcher-apron panel with sculpted ragged bottom hem.
        Front -> u in [0.04, 0.46], Back -> u in [0.54, 0.96], strictly zero UV overlap!
        """
        cx, cy = top_center[0], top_center[1]
        n_cols = len(z_bot_profile)
        assert n_cols >= 3
        a0 = math.radians(ang_center_deg - width_ang_deg * 0.5)
        a1 = math.radians(ang_center_deg + width_ang_deg * 0.5)

        front_grid, back_grid = [], []
        verts = []
        ht = thickness * 0.5
        for c in range(n_cols):
            fu = c / (n_cols - 1)
            ang = a0 + (a1 - a0) * fu
            ca, sa = math.cos(ang), math.sin(ang)
            zb = z_bot_profile[c]
            zm = 0.5 * (z_top + zb)
            rm = 0.5 * (r_top + r_bot) + 0.008 * math.sin(fu * math.pi)
            f_row, b_row = [], []
            for r_cur, z_cur, t_cur, yl in [
                (r_top, z_top, ht, 0.0),
                (rm, zm, ht * 0.92, y_lean_bot * 0.45),
                (r_bot + 0.008 * (1.0 - abs(2.0 * fu - 1.0)), zb, ht * 0.65, y_lean_bot),
            ]:
                f_row.append(len(verts))
                verts.append(Vector((cx + (r_cur + t_cur) * ca, cy + (r_cur + t_cur) * sa + yl, z_cur)))
                b_row.append(len(verts))
                verts.append(Vector((cx + (r_cur - t_cur) * ca, cy + (r_cur - t_cur) * sa + yl, z_cur)))
            front_grid.append(f_row)
            back_grid.append(b_row)

        tris, uvs = [], []
        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            for r in range(2):
                v0 = 0.92 - 0.42 * r
                v1 = 0.92 - 0.42 * (r + 1)
                a, b = front_grid[c][r], front_grid[c + 1][r]
                cc, d = front_grid[c + 1][r + 1], front_grid[c][r + 1]
                tris.append((a, d, cc)); uvs.append(((u0, v0), (u0, v1), (u1, v1)))
                tris.append((a, cc, b)); uvs.append(((u0, v0), (u1, v1), (u1, v0)))

        for c in range(n_cols - 1):
            u0 = 0.54 + 0.42 * (c / (n_cols - 1))
            u1 = 0.54 + 0.42 * ((c + 1) / (n_cols - 1))
            for r in range(2):
                v0 = 0.92 - 0.42 * r
                v1 = 0.92 - 0.42 * (r + 1)
                a, b = back_grid[c][r], back_grid[c + 1][r]
                cc, d = back_grid[c + 1][r + 1], back_grid[c][r + 1]
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))

        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            fa, fb = front_grid[c][0], front_grid[c + 1][0]
            ba, bb = back_grid[c][0], back_grid[c + 1][0]
            tris.append((fa, fb, bb)); uvs.append(((u0, 0.94), (u1, 0.94), (u1, 0.99)))
            tris.append((fa, bb, ba)); uvs.append(((u0, 0.94), (u1, 0.99), (u0, 0.99)))

        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            fa, fb = front_grid[c][2], front_grid[c + 1][2]
            ba, bb = back_grid[c][2], back_grid[c + 1][2]
            tris.append((fa, bb, fb)); uvs.append(((u0, 0.06), (u1, 0.01), (u1, 0.06)))
            tris.append((fa, ba, bb)); uvs.append(((u0, 0.06), (u0, 0.01), (u1, 0.01)))

        for r in range(2):
            v0 = 0.92 - 0.42 * r
            v1 = 0.92 - 0.42 * (r + 1)
            fa, fd = front_grid[0][r], front_grid[0][r + 1]
            ba, bd = back_grid[0][r], back_grid[0][r + 1]
            tris.append((fa, ba, bd)); uvs.append(((0.03, v0), (0.01, v0), (0.01, v1)))
            tris.append((fa, bd, fd)); uvs.append(((0.03, v0), (0.01, v1), (0.03, v1)))

            fa2, fd2 = front_grid[-1][r], front_grid[-1][r + 1]
            ba2, bd2 = back_grid[-1][r], back_grid[-1][r + 1]
            tris.append((fa2, bd2, ba2)); uvs.append(((0.48, v0), (0.52, v1), (0.52, v0)))
            tris.append((fa2, fd2, bd2)); uvs.append(((0.48, v0), (0.48, v1), (0.52, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Tallowgob (apron_ghoul) Mesh — Exact Cabinet 13 / loop.glb Shelf Pose!
# ---------------------------------------------------------------------------
def build_apron_ghoul_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(rect: AtlasRect) -> AtlasRect:
        atlas.append(rect)
        return rect

    # --- Strict Non-Overlapping UV Atlas Allocation ---
    # Row 1 (v in [0.60, 1.00]): Split-Grin Head (HUGE detail!), Apron Front Skirt, Apron Bib
    r_head      = reg(AtlasRect("head_skull",       "split_head",  0.004, 0.604, 0.396, 0.996))
    r_apron_fr  = reg(AtlasRect("apron_skirt_fr",   "apron_blood", 0.404, 0.604, 0.720, 0.996))
    r_apron_bib = reg(AtlasRect("apron_bib",        "apron_bib",   0.728, 0.604, 0.996, 0.996))

    # Row 2 (v in [0.34, 0.596]): Torso, Glove Cuffs(2) + Palms(2), Apron Side Skirts(2) + Straps/Tie(7)
    r_torso = reg(AtlasRect("torso_core", "ghoul_torso", 0.004, 0.344, 0.246, 0.592))
    glove_main_rects = [reg(r) for r in build_grid_rects("glove_m", "yellow_glove", 4, 4, 1, 0.254, 0.344, 0.654, 0.592, pad=0.004)]
    apron_acc_rects  = [reg(r) for r in build_grid_rects("apron_a", "apron_clean",  9, 3, 3, 0.662, 0.344, 0.996, 0.592, pad=0.0035)]
    # Make side apron panels bloodstained too!
    apron_acc_rects[0].role = "apron_blood"
    apron_acc_rects[1].role = "apron_blood"

    # Row 3 (v in [0.14, 0.336]): Gaunt Limbs + Pelvis + Neck + Knees/Elbows + Feet (14 shells -> 7x2)
    body_rects = [reg(r) for r in build_grid_rects("body", "ghoul_skin", 14, 7, 2, 0.004, 0.144, 0.720, 0.332, pad=0.0035)]
    # Feet get darker grime/blood staining!
    body_rects[12].role = "ghoul_foot"
    body_rects[13].role = "ghoul_foot"
    # 10 Yellow Rubber Fingers (5x2 grid!)
    finger_rects = [reg(r) for r in build_grid_rects("finger", "yellow_finger", 10, 5, 2, 0.728, 0.144, 0.996, 0.332, pad=0.003)]

    # Row 4 (v in [0.004, 0.136]): 16 Split-Grin Teeth (8x2) + 2 Iron Bib Rivet Buttons (2x1)
    tooth_rects  = [reg(r) for r in build_grid_rects("tooth",  "ghoul_tooth", 16, 8, 2, 0.004, 0.006, 0.840, 0.132, pad=0.003)]
    button_rects = [reg(r) for r in build_grid_rects("button", "iron_button",  2, 2, 1, 0.848, 0.006, 0.996, 0.132, pad=0.004)]

    # =========================================================================
    # 1. ICONIC SPLIT-GRIN VERTICAL-MAW HEAD + 16 SCULPTED CONICAL TEETH
    #    Matched to loop.glb Cabinet 13 pose: leaning forward-right (+X, -Y)
    # =========================================================================
    HEAD_C = Vector((+0.095, -0.115, 0.855))
    HEAD_ROT = Euler((0.18, +0.28, -0.20), "XYZ")  # eerie curious head tilt matching loop.glb!
    HEAD_M = HEAD_ROT.to_matrix()

    def head_world(local_p) -> Vector:
        return HEAD_C + (HEAD_M @ Vector(local_p))

    def deform_split_head(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        x, y, z = lp.x, lp.y, lp.z
        # Slight tapered jaw/chin narrowing at bottom (v < 0.35), broader bulbous crown (v > 0.65)
        bulb = 0.78 + 0.30 * (v_norm ** 0.75)
        x *= bulb
        y *= (0.86 + 0.18 * v_norm)
        # DEEP VERTICAL SPLIT-GRIN MAW down the entire front face (u=0.50, -Y front)!
        front = max(0.0, -p_unit.y)
        du = u_norm - 0.50
        v_maw = math.exp(-((v_norm - 0.50) / 0.42) ** 2)
        # Recessed dark vertical cleft along centerline
        cleft = math.exp(-(du / 0.052) ** 2) * v_maw * front
        y += 0.044 * cleft
        # Swollen fleshy lip ridges flanking left & right of the vertical split!
        lips = (math.exp(-((abs(du) - 0.072) / 0.026) ** 2)) * v_maw * front
        y -= 0.016 * lips
        # Subtle gaunt sunken eyeless cheek hollows (left & right of vertical maw)
        hollow = math.exp(-((abs(du) - 0.145) / 0.045) ** 2) * math.exp(-((v_norm - 0.44) / 0.16) ** 2) * front
        y += 0.012 * hollow
        return Vector((x, y, z))

    mb.add_sphere(
        "head_skull", "split_head",
        center=HEAD_C, radius=0.122, segs=18, rings=11,
        rect=r_head, scale_xyz=(0.94, 1.02, 1.24), rot_euler=tuple(HEAD_ROT),
        smooth=True, deform_fn=deform_split_head,
    )

    # 16 Opposing Yellowed Conical Teeth lining BOTH sides of the vertical split maw!
    # Tightly packed double-zipper rows nestled cleanly inside the vertical crimson cleft!
    n_pairs = 8
    for i in range(n_pairs):
        frac = i / (n_pairs - 1)  # 0 (bottom chin) -> 1 (top forehead)
        z_loc = -0.104 + 0.208 * frac
        arch = math.sqrt(max(0.18, 1.0 - ((z_loc / 0.145) ** 2)))
        y_lip = -0.116 * arch
        x_lip = 0.044 * (0.62 + 0.38 * arch)
        t_rad = 0.0098 + 0.0042 * math.sin(frac * math.pi)

        # Left side tooth anchored solidly in left lip wall, biting inward across the vertical cleft!
        bp_l = head_world((-x_lip, y_lip + 0.024, z_loc))
        tp_l = head_world((-0.003, y_lip + 0.002, z_loc + 0.002))
        mb.add_spike(f"tooth_l{i}", "ghoul_tooth", bp_l, tp_l, t_rad, t_rad * 0.90,
                     segs=4, rect=tooth_rects[i], smooth=False)

        # Right side tooth anchored solidly in right lip wall, interlocking slightly in Z!
        z_r = z_loc + (0.007 if i < n_pairs - 1 else -0.004)
        bp_r = head_world((+x_lip, y_lip + 0.024, z_r))
        tp_r = head_world((+0.003, y_lip + 0.002, z_r - 0.002))
        mb.add_spike(f"tooth_r{i}", "ghoul_tooth", bp_r, tp_r, t_rad, t_rad * 0.90,
                     segs=4, rect=tooth_rects[8 + i], smooth=False)

    # =========================================================================
    # 2. GAUNT, EMACIATED RIBBY GHOUL TORSO, NECK & PELVIS
    # =========================================================================
    neck_pts = [
        (+0.015, +0.020, 0.720),
        (+0.050, -0.035, 0.765),
        (+0.080, -0.088, 0.805),
    ]
    mb.add_tube("neck", "ghoul_skin", neck_pts, [0.042, 0.035, 0.038],
                segs=7, rect=body_rects[0], smooth=True)

    def deform_ghoul_torso(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        # Broad hunched gaunt ribcage at top (v > 0.55), severely pinched emaciated waist (v < 0.35)!
        taper = 0.56 + 0.64 * (v_norm ** 0.85)
        x = lp.x * taper
        y = lp.y * (0.68 + 0.40 * v_norm)
        y -= 0.035 * (v_norm ** 1.4)
        rib = math.sin(v_norm * 28.0) * max(0.0, abs(p_unit.x) - 0.35) * (1.0 if 0.35 < v_norm < 0.82 else 0.0)
        x += (0.008 if p_unit.x >= 0 else -0.008) * rib
        return Vector((x, y, lp.z))

    mb.add_sphere(
        "torso_core", "ghoul_torso",
        center=(-0.015, +0.025, 0.605), radius=0.142, segs=14, rings=9,
        rect=r_torso, scale_xyz=(0.96, 0.76, 1.24), rot_euler=(0.24, 0.06, -0.08),
        smooth=True, deform_fn=deform_ghoul_torso,
    )

    mb.add_sphere(
        "pelvis", "ghoul_skin",
        center=(-0.020, +0.020, 0.435), radius=0.095, segs=10, rings=6,
        rect=body_rects[1], scale_xyz=(1.02, 0.80, 0.86), rot_euler=(0.12, 0.0, 0.0),
        smooth=True,
    )

    # =========================================================================
    # 3. HEAVY STAINED CANVAS BUTCHER'S APRON (BIB, SKIRT, STRAPS, BUTTONS, BACK BOW!)
    # =========================================================================
    APRON_C = (-0.015, +0.010)
    # Front Chest Bib (-Y front, hugging hunched ribcage snugly!)
    mb.add_cloth_panel(
        "apron_bib", "apron_bib",
        top_center=APRON_C, width_ang_deg=68.0, ang_center_deg=-90.0,
        r_top=0.096, r_bot=0.112, z_top=0.712,
        z_bot_profile=[0.505, 0.500, 0.498, 0.500, 0.505],
        thickness=0.017, rect=r_apron_bib, smooth=False, y_lean_bot=-0.012,
    )
    # Heavy Stained Butcher Apron Skirt — 3 Overlapping Panels with Sculpted Jagged Tattered Hem!
    mb.add_cloth_panel(
        "apron_skirt_fr", "apron_blood",
        top_center=APRON_C, width_ang_deg=88.0, ang_center_deg=-88.0,
        r_top=0.112, r_bot=0.168, z_top=0.518,
        z_bot_profile=[0.275, 0.224, 0.268, 0.208, 0.258, 0.218, 0.270],
        thickness=0.018, rect=r_apron_fr, smooth=False, y_lean_bot=-0.032,
    )
    mb.add_cloth_panel(
        "apron_skirt_l", "apron_blood",
        top_center=APRON_C, width_ang_deg=56.0, ang_center_deg=-148.0,
        r_top=0.110, r_bot=0.155, z_top=0.515,
        z_bot_profile=[0.310, 0.265, 0.305, 0.255, 0.315],
        thickness=0.016, rect=apron_acc_rects[0], smooth=False, y_lean_bot=-0.010,
    )
    mb.add_cloth_panel(
        "apron_skirt_r", "apron_blood",
        top_center=APRON_C, width_ang_deg=56.0, ang_center_deg=-30.0,
        r_top=0.110, r_bot=0.155, z_top=0.515,
        z_bot_profile=[0.315, 0.258, 0.300, 0.265, 0.310],
        thickness=0.016, rect=apron_acc_rects[1], smooth=False, y_lean_bot=-0.010,
    )

    # Shoulder Straps looping over shoulders from bib corners to back waist tie!
    strap_l_pts = [
        (-0.072, -0.088, 0.698),
        (-0.090, -0.030, 0.768),
        (-0.084, +0.065, 0.752),
        (-0.045, +0.112, 0.640),
        (-0.025, +0.105, 0.515),
    ]
    mb.add_tube("strap_l", "apron_clean", strap_l_pts, [0.014, 0.015, 0.015, 0.014, 0.014],
                segs=6, rect=apron_acc_rects[2], scale_ab=(1.55, 0.50), smooth=False)

    strap_r_pts = [
        (+0.044, -0.090, 0.698),
        (+0.064, -0.030, 0.765),
        (+0.062, +0.065, 0.748),
        (+0.025, +0.112, 0.635),
        (-0.005, +0.105, 0.515),
    ]
    mb.add_tube("strap_r", "apron_clean", strap_r_pts, [0.014, 0.015, 0.015, 0.014, 0.014],
                segs=6, rect=apron_acc_rects[3], scale_ab=(1.55, 0.50), smooth=False)

    # 2 Dark Tarnished Iron Rivet Buttons on Bib Corners (signature detail!)
    mb.add_sphere(
        "button_l", "iron_button",
        center=(-0.070, -0.098, 0.690), radius=0.015, segs=8, rings=4,
        rect=button_rects[0], scale_xyz=(1.0, 0.55, 1.0), smooth=False,
    )
    mb.add_sphere(
        "button_r", "iron_button",
        center=(+0.042, -0.100, 0.690), radius=0.015, segs=8, rings=4,
        rect=button_rects[1], scale_xyz=(1.0, 0.55, 1.0), smooth=False,
    )

    # Waist Tie Belt + Back Bow Knot & Dangling Tie Tails (+Y back!)
    mb.add_torus(
        "waist_tie", "apron_clean",
        center=(-0.015, +0.012, 0.515), major_r=0.110, minor_r=0.016,
        segs_u=14, segs_v=5, rect=apron_acc_rects[4],
        rot_euler=(0.08, 0.0, 0.0), scale_xyz=(1.04, 0.90, 1.15), smooth=True,
    )
    mb.add_sphere(
        "bow_l", "apron_clean",
        center=(-0.058, +0.125, 0.518), radius=0.036, segs=8, rings=4,
        rect=apron_acc_rects[5], scale_xyz=(1.30, 0.65, 0.72), rot_euler=(0.0, 0.25, -0.22),
        smooth=False,
    )
    mb.add_sphere(
        "bow_r", "apron_clean",
        center=(+0.028, +0.125, 0.518), radius=0.036, segs=8, rings=4,
        rect=apron_acc_rects[6], scale_xyz=(1.30, 0.65, 0.72), rot_euler=(0.0, -0.25, 0.22),
        smooth=False,
    )
    mb.add_tube("tie_tail_l", "apron_clean",
                [(-0.025, +0.118, 0.510), (-0.048, +0.136, 0.445), (-0.062, +0.142, 0.375)],
                [0.015, 0.014, 0.011], segs=5, rect=apron_acc_rects[7], scale_ab=(1.4, 0.45), smooth=False)
    mb.add_tube("tie_tail_r", "apron_clean",
                [(-0.005, +0.118, 0.510), (+0.020, +0.136, 0.440), (+0.036, +0.144, 0.370)],
                [0.015, 0.014, 0.011], segs=5, rect=apron_acc_rects[8], scale_ab=(1.4, 0.45), smooth=False)

    # =========================================================================
    # 4. GAUNT ARMS + GLOSSY MUSTARD-YELLOW RUBBER BUTCHER GLOVES (Exact loop.glb Pose!)
    # =========================================================================
    # --- Viewer's-Right (+X) Raised Waving Arm (anchored solidly INSIDE torso_core shoulder!) ---
    arm_r_up_pts = [
        (+0.065, +0.018, 0.715),
        (+0.155, -0.025, 0.635),
        (+0.218, -0.068, 0.545),
    ]
    mb.add_tube("arm_r_upper", "ghoul_skin", arm_r_up_pts, [0.038, 0.026, 0.024],
                segs=7, rect=body_rects[2], smooth=True)
    mb.add_sphere("elbow_r", "ghoul_skin", (+0.222, -0.072, 0.540), 0.028, 6, 4, body_rects[3], smooth=True)

    # Flared Glossy Mustard-Yellow Rubber Gauntlet sweeping UP from +X elbow!
    glove_r_cuff_pts = [
        (+0.226, -0.072, 0.542),
        (+0.248, -0.088, 0.618),
        (+0.272, -0.102, 0.695),
        (+0.285, -0.112, 0.755),
    ]
    mb.add_tube("glove_r_cuff", "yellow_glove", glove_r_cuff_pts, [0.046, 0.040, 0.033, 0.028],
                segs=10, rect=glove_main_rects[0], smooth=True, flat_start=True)

    mb.add_sphere(
        "glove_r_palm", "yellow_glove",
        center=(+0.292, -0.116, 0.785), radius=0.038, segs=8, rings=5,
        rect=glove_main_rects[1], scale_xyz=(1.08, 0.60, 1.15), rot_euler=(0.12, -0.22, -0.15),
        smooth=True,
    )
    finger_r_specs = [
        [(+0.264, -0.114, 0.790), (+0.238, -0.124, 0.818), (+0.228, -0.130, 0.848)],
        [(+0.276, -0.116, 0.816), (+0.268, -0.128, 0.862), (+0.264, -0.138, 0.902)],
        [(+0.294, -0.118, 0.822), (+0.298, -0.132, 0.872), (+0.305, -0.142, 0.916)],
        [(+0.312, -0.118, 0.812), (+0.326, -0.130, 0.858), (+0.340, -0.138, 0.896)],
        [(+0.324, -0.116, 0.795), (+0.348, -0.124, 0.830), (+0.368, -0.130, 0.858)],
    ]
    for fi, fpts in enumerate(finger_r_specs):
        mb.add_tube(f"finger_r_{fi}", "yellow_finger", fpts, [0.0115, 0.0095, 0.0065],
                    segs=5, rect=finger_rects[fi], smooth=True, pointed_end=True)

    # --- Viewer's-Left (-X) Dropped Reaching Claw Arm ---
    arm_l_up_pts = [
        (-0.100, +0.025, 0.730),
        (-0.228, +0.005, 0.706),
        (-0.340, -0.025, 0.672),
    ]
    mb.add_tube("arm_l_upper", "ghoul_skin", arm_l_up_pts, [0.038, 0.027, 0.025],
                segs=7, rect=body_rects[4], smooth=True)
    mb.add_sphere("elbow_l", "ghoul_skin", (-0.345, -0.028, 0.670), 0.029, 6, 4, body_rects[5], smooth=True)

    glove_l_cuff_pts = [
        (-0.346, -0.028, 0.668),
        (-0.326, -0.062, 0.585),
        (-0.302, -0.095, 0.502),
        (-0.285, -0.118, 0.435),
    ]
    mb.add_tube("glove_l_cuff", "yellow_glove", glove_l_cuff_pts, [0.048, 0.042, 0.035, 0.029],
                segs=10, rect=glove_main_rects[2], smooth=True, flat_start=True)

    mb.add_sphere(
        "glove_l_palm", "yellow_glove",
        center=(-0.280, -0.125, 0.405), radius=0.040, segs=8, rings=5,
        rect=glove_main_rects[3], scale_xyz=(1.12, 0.72, 1.05), rot_euler=(0.35, 0.15, 0.15),
        smooth=True,
    )
    finger_l_specs = [
        [(-0.248, -0.128, 0.402), (-0.218, -0.152, 0.370), (-0.214, -0.150, 0.326)],
        [(-0.262, -0.136, 0.382), (-0.252, -0.170, 0.335), (-0.255, -0.158, 0.288)],
        [(-0.282, -0.138, 0.376), (-0.288, -0.172, 0.322), (-0.292, -0.156, 0.274)],
        [(-0.304, -0.132, 0.382), (-0.326, -0.160, 0.332), (-0.330, -0.145, 0.288)],
        [(-0.316, -0.122, 0.395), (-0.352, -0.140, 0.355), (-0.356, -0.128, 0.316)],
    ]
    for fi, fpts in enumerate(finger_l_specs):
        mb.add_tube(f"finger_l_{fi}", "yellow_finger", fpts, [0.012, 0.010, 0.0068],
                    segs=5, rect=finger_rects[5 + fi], smooth=True, pointed_end=True)

    # =========================================================================
    # 5. SPINDLY STALKING GAUNT LEGS & ANGULAR POINTED GHOUL FEET (Z_min == 0.0)
    # =========================================================================
    def deform_pointed_foot(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        # Taper front toe (-Y) into sharp angular bony ghoul wedge-point, keeping heel (+Y) broad!
        toe_t = max(0.0, -p_unit.y)
        x = lp.x * (1.0 - 0.58 * toe_t)
        z = lp.z * (1.0 - 0.52 * toe_t)
        return Vector((x, lp.y, z))

    # Forward-bent high-knee leg (+X, viewer's-right!)
    leg_r_thigh_pts = [
        (+0.032, +0.015, 0.425),
        (+0.110, -0.055, 0.378),
        (+0.172, -0.118, 0.328),
    ]
    mb.add_tube("leg_r_thigh", "ghoul_skin", leg_r_thigh_pts, [0.044, 0.034, 0.028],
                segs=7, rect=body_rects[6], smooth=True)
    mb.add_sphere("knee_r", "ghoul_skin", (+0.174, -0.120, 0.326), 0.032, 6, 4, body_rects[7], smooth=True)

    leg_r_shin_pts = [
        (+0.172, -0.116, 0.322),
        (+0.145, -0.042, 0.195),
        (+0.124, +0.016, 0.042),  # anchored solidly INSIDE foot_r heel!
    ]
    mb.add_tube("leg_r_shin", "ghoul_skin", leg_r_shin_pts, [0.028, 0.024, 0.022],
                segs=7, rect=body_rects[8], smooth=True)

    # Forward-planted angular pointed ghoul foot (+X, dead-flush on Z=0.0!)
    mb.add_sphere(
        "foot_r", "ghoul_foot",
        center=(+0.145, -0.038, 0.036), radius=0.052, segs=8, rings=5,
        rect=body_rects[12], scale_xyz=(0.82, 2.30, 0.96), rot_euler=(0.0, 0.0, -0.35),
        smooth=False, flat_bottom_z=0.0, deform_fn=deform_pointed_foot,
    )

    # Trailing stalking leg (-X, viewer's-left!)
    leg_l_thigh_pts = [
        (-0.072, +0.025, 0.422),
        (-0.135, +0.065, 0.355),
        (-0.195, +0.105, 0.285),
    ]
    mb.add_tube("leg_l_thigh", "ghoul_skin", leg_l_thigh_pts, [0.044, 0.034, 0.028],
                segs=7, rect=body_rects[9], smooth=True)
    mb.add_sphere("knee_l", "ghoul_skin", (-0.198, +0.108, 0.282), 0.032, 6, 4, body_rects[10], smooth=True)

    leg_l_shin_pts = [
        (-0.198, +0.108, 0.278),
        (-0.238, +0.142, 0.172),
        (-0.270, +0.165, 0.042),  # anchored solidly INSIDE foot_l heel!
    ]
    mb.add_tube("leg_l_shin", "ghoul_skin", leg_l_shin_pts, [0.028, 0.024, 0.022],
                segs=7, rect=body_rects[11], smooth=True)

    # Trailing angular pointed ghoul foot (-X, dead-flush on Z=0.0!)
    mb.add_sphere(
        "foot_l", "ghoul_foot",
        center=(-0.274, +0.118, 0.036), radius=0.052, segs=8, rings=5,
        rect=body_rects[13], scale_xyz=(0.80, 2.22, 0.96), rot_euler=(0.0, 0.0, +0.25),
        smooth=False, flat_bottom_z=0.0, deform_fn=deform_pointed_foot,
    )

    # =========================================================================
    # Normalize to EXACT engine contract: origin (0,0,0), Z_min=0.0, max_extent=1.0
    # =========================================================================
    pts = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    mn = pts.min(axis=0)
    mx = pts.max(axis=0)
    dims = mx - mn
    scale = 1.0 / float(dims.max())
    cx = 0.5 * (mn[0] + mx[0])
    cy = 0.5 * (mn[1] + mx[1])
    z0 = mn[2]
    pts[:, 0] = (pts[:, 0] - cx) * scale
    pts[:, 1] = (pts[:, 1] - cy) * scale
    pts[:, 2] = (pts[:, 2] - z0) * scale
    pts[pts[:, 2] < 1e-6, 2] = 0.0

    mesh = bpy.data.meshes.new(MODEL_ID + "_Mesh")
    mesh.from_pydata([tuple(p) for p in pts], [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        uvs = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uvs[li]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (M_ApronGhoul)
# ---------------------------------------------------------------------------
def _smoothstep(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(1e-8, (e1 - e0)), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _splatter_field(uu: np.ndarray, vv: np.ndarray, seed: int = 20, count: int = 18) -> np.ndarray:
    """Organic dried-crimson butcher splatter & drip mask in UV space."""
    rng = np.random.default_rng(seed)
    mask = np.zeros_like(uu)
    for _ in range(count):
        cu = rng.uniform(0.06, 0.94)
        cv = rng.uniform(0.08, 0.85)
        ru = rng.uniform(0.035, 0.13)
        rv = rng.uniform(0.06, 0.24)  # stretched vertically like dripping stains!
        blob = np.exp(-(((uu - cu) / ru) ** 2 + ((vv - cv) / rv) ** 2))
        mask = np.maximum(mask, blob)
    # Modulate with organic noise breakup
    n_break = 0.55 + 0.45 * np.sin(uu * 38.0 + np.cos(vv * 29.0) * 2.1) * np.cos(vv * 41.0)
    return _smoothstep(0.28, 0.68, mask * (0.72 + 0.48 * n_break))


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.46, 0.39, 0.33], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.78
    orm[:, :, 2] = 0.0
    height = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)  # zero glow: grounded horror-craft PBR!

    yy_all, xx_all = np.mgrid[0:S, 0:S].astype(np.float32)
    nx_all = xx_all / S
    ny_all = yy_all / S
    grain_fine = (
        0.5 * np.sin(nx_all * 210.0 + np.cos(ny_all * 187.0) * 1.3)
        + 0.3 * np.cos(ny_all * 263.0 - np.sin(nx_all * 229.0) * 1.2)
        + 0.2 * np.sin((nx_all + ny_all) * 347.0)
    ) * 0.5 + 0.5
    grain_med = (
        0.55 * np.sin(nx_all * 46.0 + np.sin(ny_all * 41.0) * 1.9)
        + 0.45 * np.cos(ny_all * 51.0 + np.cos(nx_all * 37.0) * 1.6)
    ) * 0.5 + 0.5

    for rect in atlas:
        x0 = max(0, int(math.floor(rect.u0 * S)) - 2)
        x1 = min(S, int(math.ceil(rect.u1 * S)) + 2)
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)) - 2)
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)) + 2)
        if x1 <= x0 or y1 <= y0:
            continue

        px = np.arange(x0, x1, dtype=np.float32) + 0.5
        py = np.arange(y0, y1, dtype=np.float32) + 0.5
        u_grid = np.clip((px[None, :] / S - rect.u0) / max(1e-6, rect.u1 - rect.u0), 0.0, 1.0)
        v_grid = np.clip(((1.0 - py[:, None] / S) - rect.v0) / max(1e-6, rect.v1 - rect.v0), 0.0, 1.0)
        uu = np.broadcast_to(u_grid, (y1 - y0, x1 - x0))
        vv = np.broadcast_to(v_grid, (y1 - y0, x1 - x0))

        gf = grain_fine[y0:y1, x0:x1]
        gm = grain_med[y0:y1, x0:x1]

        role = rect.role
        col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        ao = np.full((y1 - y0, x1 - x0), 0.94, dtype=np.float32)
        rough = np.full((y1 - y0, x1 - x0), 0.76, dtype=np.float32)
        metal = np.zeros((y1 - y0, x1 - x0), dtype=np.float32)
        h_map = np.full((y1 - y0, x1 - x0), 0.5, dtype=np.float32)

        def fill_ghoul_skin():
            # Gaunt necrotic tallow-taupe mottled skin with grime creases
            mottle = 0.76 + 0.34 * gm + 0.12 * (gf - 0.5)
            col[:, :, 0] = np.clip(0.50 * mottle, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.42 * mottle, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.35 * mottle, 0.0, 1.0)
            rough[:, :] = 0.72 + 0.12 * (1.0 - gm)
            h_map[:, :] = 0.48 + 0.10 * gm + 0.06 * gf

        if role == "split_head":
            # Weathered waxy tallow-parchment head split straight down front centerline (u = 0.50)!
            mottle = 0.72 + 0.34 * gm + 0.14 * (gf - 0.5)
            col[:, :, 0] = np.clip(0.68 * mottle, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.58 * mottle, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.44 * mottle, 0.0, 1.0)
            rough[:, :] = 0.66 + 0.14 * (1.0 - gm)
            h_map[:, :] = 0.52 + 0.12 * gm + 0.06 * gf

            # Subtle dark sunken eyeless cheek hollows flanking the vertical split!
            du = np.abs(uu - 0.50)
            v_maw = np.exp(-((vv - 0.50) / 0.44) ** 2)
            cheek_h = np.exp(-(((du - 0.145) / 0.045) ** 2 + ((vv - 0.44) / 0.15) ** 2))
            col *= (1.0 - 0.34 * cheek_h[:, :, None])
            ao *= (1.0 - 0.26 * cheek_h)

            # Bruised aged dried-crimson vertical lip margins (du ~ 0.055..0.10)
            lip_bruise = np.exp(-((du - 0.070) / 0.030) ** 2) * v_maw * (0.72 + 0.38 * gm)
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.68 * lip_bruise) + 0.34 * lip_bruise
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.80 * lip_bruise) + 0.10 * lip_bruise
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.78 * lip_bruise) + 0.09 * lip_bruise
            wrinkle = (0.5 + 0.5 * np.sin(vv * 110.0)) * lip_bruise
            h_map += 0.14 * wrinkle

            # Deep wet dark-maroon fleshy gum canyon right down the vertical split (du < 0.052)!
            maw_in = (1.0 - _smoothstep(0.032, 0.058, du)) * _smoothstep(0.06, 0.14, vv) * (1.0 - _smoothstep(0.86, 0.94, vv))
            col[:, :, 0] = col[:, :, 0] * (1.0 - maw_in) + 0.16 * maw_in
            col[:, :, 1] = col[:, :, 1] * (1.0 - maw_in) + 0.03 * maw_in
            col[:, :, 2] = col[:, :, 2] * (1.0 - maw_in) + 0.03 * maw_in
            ao *= (1.0 - 0.78 * maw_in)
            rough = rough * (1.0 - maw_in) + 0.28 * maw_in
            h_map -= 0.28 * maw_in

            throat = (1.0 - _smoothstep(0.012, 0.026, du)) * maw_in
            col *= (1.0 - 0.76 * throat[:, :, None])

        elif role == "ghoul_torso":
            fill_ghoul_skin()
            ribs = (0.5 + 0.5 * np.sin(vv * 36.0)) * _smoothstep(0.32, 0.52, vv) * (1.0 - _smoothstep(0.78, 0.92, vv))
            col *= (0.74 + 0.30 * ribs[:, :, None])
            ao *= (0.72 + 0.28 * ribs)
            h_map += 0.16 * (ribs - 0.5)

        elif role == "ghoul_skin":
            fill_ghoul_skin()
            joint_grime = np.maximum(1.0 - _smoothstep(0.08, 0.28, vv), _smoothstep(0.72, 0.92, vv))
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.24 * joint_grime) + 0.24 * 0.24 * joint_grime
            col[:, :, 1] *= (1.0 - 0.32 * joint_grime)
            col[:, :, 2] *= (1.0 - 0.32 * joint_grime)

        elif role == "ghoul_foot":
            fill_ghoul_skin()
            stain = (1.0 - _smoothstep(0.12, 0.78, vv)) * (0.75 + 0.35 * gm)
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.70 * stain) + 0.20 * stain
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.82 * stain) + 0.05 * stain
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.82 * stain) + 0.04 * stain
            rough = rough * (1.0 - 0.30 * stain) + 0.50 * stain

        elif role in ("apron_blood", "apron_bib", "apron_clean"):
            # Heavy weathered grime-soaked dirty parchment butcher's apron with coarse burlap weave!
            weave = (
                0.5 * np.sin(uu * 155.0) * np.cos(vv * 155.0)
                + 0.5 * np.sin((uu + vv) * 78.0)
            ) * 0.5 + 0.5
            folds = 0.5 + 0.5 * np.sin(uu * 26.0 + 0.9 * np.sin(vv * 9.0))
            grime = 0.68 + 0.32 * gm
            shade = (0.74 + 0.28 * folds + 0.10 * (weave - 0.5)) * grime
            col[:, :, 0] = np.clip(0.68 * shade, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.58 * shade, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.44 * shade, 0.0, 1.0)
            ao[:, :] = 0.76 + 0.24 * folds
            rough[:, :] = 0.88 + 0.07 * (1.0 - weave)
            h_map[:, :] = 0.44 + 0.16 * folds + 0.10 * weave

            # Deep aged dark maroon-rust dried butcher stains (gritty, NOT bright cherry red!)
            if role in ("apron_blood", "apron_bib"):
                seed_id = 31 if role == "apron_bib" else (47 + rect.meta.get("index", 0) * 13)
                splat = _splatter_field(uu, vv, seed=seed_id, count=24 if role == "apron_blood" else 14)
                lower_bias = 1.0 - _smoothstep(0.08, 0.74, vv) if role == "apron_blood" else _smoothstep(0.15, 0.65, vv) * 0.75
                blood = np.clip(splat * (0.65 + 0.55 * lower_bias), 0.0, 1.0)
                col[:, :, 0] = col[:, :, 0] * (1.0 - blood) + (0.24 + 0.08 * gm) * blood
                col[:, :, 1] = col[:, :, 1] * (1.0 - blood) + (0.04 + 0.02 * gm) * blood
                col[:, :, 2] = col[:, :, 2] * (1.0 - blood) + 0.03 * blood
                rough = rough * (1.0 - 0.38 * blood) + 0.50 * blood

            # Dark frayed grime along bottom tattered hem
            hem_g = 1.0 - _smoothstep(0.04, 0.26, vv)
            col *= (1.0 - 0.42 * hem_g[:, :, None])

        elif role in ("yellow_glove", "yellow_finger"):
            # SIGNATURE CONTRAST: Weathered Glossy Mustard-Yellow Rubber Dishwashing/Butcher Gloves!
            idx = rect.meta.get("index", 0)
            rubber_folds = 0.5 + 0.5 * np.sin(vv * 22.0 + 0.7 * np.cos(uu * 14.0))
            mottle = 0.84 + 0.22 * gm
            col[:, :, 0] = np.clip((0.68 + 0.14 * rubber_folds) * mottle, 0.0, 1.0)
            col[:, :, 1] = np.clip((0.52 + 0.11 * rubber_folds) * mottle, 0.0, 1.0)
            col[:, :, 2] = np.clip((0.11 + 0.05 * rubber_folds) * mottle, 0.0, 1.0)
            rough[:, :] = 0.24 + 0.10 * (1.0 - rubber_folds)  # GLOSSY latex rubber sheen!
            metal[:, :] = 0.03
            h_map[:, :] = 0.48 + 0.12 * rubber_folds

            # Aged dark maroon-brown butcher grime smears on glove cuffs & stained fingertips!
            if role == "yellow_finger":
                tip_stain = _smoothstep(0.55, 0.94, vv)
                col[:, :, 0] = col[:, :, 0] * (1.0 - 0.72 * tip_stain) + 0.24 * tip_stain
                col[:, :, 1] = col[:, :, 1] * (1.0 - 0.82 * tip_stain) + 0.07 * tip_stain
                col[:, :, 2] = col[:, :, 2] * (1.0 - 0.82 * tip_stain) + 0.05 * tip_stain
                rough = rough * (1.0 - 0.3 * tip_stain) + 0.34 * tip_stain
            else:
                splat = _splatter_field(uu, vv, seed=77 + idx * 19, count=9)
                blood = np.clip(splat * 0.72, 0.0, 1.0)
                col[:, :, 0] = col[:, :, 0] * (1.0 - blood) + 0.26 * blood
                col[:, :, 1] = col[:, :, 1] * (1.0 - blood) + 0.06 * blood
                col[:, :, 2] = col[:, :, 2] * (1.0 - blood) + 0.04 * blood

        elif role == "ghoul_tooth":
            # Dirty yellowed ivory-ochre conical teeth stained dark brown-maroon at gum roots!
            grad = _smoothstep(0.05, 0.58, vv)
            col[:, :, 0] = 0.28 + 0.58 * grad
            col[:, :, 1] = 0.14 + 0.62 * grad
            col[:, :, 2] = 0.08 + 0.34 * grad
            rough[:, :] = 0.38 - 0.12 * grad
            h_map[:, :] = 0.50 + 0.08 * gf

        elif role == "iron_button":
            # Dark tarnished cast-iron rivet buttons on butcher apron bib corners
            rad = np.sqrt((uu - 0.5) ** 2 + (vv - 0.5) ** 2)
            rim = _smoothstep(0.28, 0.45, rad)
            col[:, :, 0] = 0.22 + 0.14 * rim
            col[:, :, 1] = 0.20 + 0.12 * rim
            col[:, :, 2] = 0.18 + 0.10 * rim
            metal[:, :] = 0.84
            rough[:, :] = 0.38 - 0.08 * rim
            h_map[:, :] = 0.50 + 0.14 * rim

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.08, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.2
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.2
    nx = -dh_dx
    ny = dh_dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        0.5 + 0.5 * nx * inv_len,
        0.5 + 0.5 * ny * inv_len,
        0.5 + 0.5 * nz * inv_len,
    ], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(albedo_path)
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0, 1) * 255).astype(np.uint8), "RGB").save(normal_path)
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["IOR"].default_value = 1.46
    bsdf.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        return tex

    tex_alb = load_img(albedo_path, "sRGB")
    tex_orm = load_img(orm_path, "Non-Color")
    tex_nrm = load_img(normal_path, "Non-Color")
    tex_emi = load_img(emissive_path, "sRGB")

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_n = nt.nodes.new("ShaderNodeGroup")
    gltf_n.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_n.inputs["Occlusion"])

    nrm_n = nt.nodes.new("ShaderNodeNormalMap")
    nrm_n.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_n.inputs["Color"])
    nt.links.new(nrm_n.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Renderer (2x5 Color + Rec.709 Grayscale · Cycles CPU)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    y_srgb = np.where(y_lin <= 0.0031308, y_lin * 12.92, 1.055 * (np.maximum(y_lin, 0.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(y_srgb * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), "RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("ApronGhoul_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.40, 0.38, 1.0)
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
    add_area_light("Key_FR",  ( 1.85, -2.15, 2.20), t, 175.0, 1.4, (1.00, 0.98, 0.94))
    add_area_light("Fill_FL", (-1.95, -1.80, 1.40), t,  98.0, 1.8, (0.94, 0.95, 1.00))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 130.0, 1.6, (0.96, 0.97, 1.00))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  95.0, 1.5, (1.00, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="apron_ghoul_proof_"))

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

    # Matched 3/4 (+X front-right 3/4 looking squarely into the split-grin vertical maw!)
    im_3q = render_view("portrait_3q", (+0.62, -1.85, 0.58), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.96, 0.53), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile (showing apron back bow, straps, and gaunt hunched silhouette!)
    im_back_3q = render_view("side_back", (-1.18, 1.58, 0.64), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 0.807m Cabinet 13 scale!)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_apron_ghoul"

    deps = bpy.context.evaluated_depsgraph_get()
    ev = orig_obj.evaluated_get(deps)
    emesh = ev.to_mesh()
    M = orig_obj.matrix_world
    opts = np.array([M @ v.co for v in emesh.vertices])
    ev.to_mesh_clear()
    omn, omx = opts.min(0), opts.max(0)
    oscl = 1.0 / float((omx - omn).max())
    ocx, ocy = 0.5 * (omn[0] + omx[0]), 0.5 * (omn[1] + omx[1])

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.50
    HERO_SCALE = 0.807  # exact Cabinet 13 max placement size (0.807 m)!
    X_SEP = 0.48
    orig_obj.scale = (orig_obj.scale.x * oscl * HERO_SCALE,
                      orig_obj.scale.y * oscl * HERO_SCALE,
                      orig_obj.scale.z * oscl * HERO_SCALE)
    orig_obj.location = (-X_SEP - ocx * oscl * HERO_SCALE,
                         -ocy * oscl * HERO_SCALE,
                         CART_DECK_Z - omn[2] * oscl * HERO_SCALE)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.20, 0.19, 0.22), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.80),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.14),               (2.9, 0.05, 1.48), color_rgb=(0.15, 0.15, 0.19), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(26, 22, 20), outline=(218, 174, 62))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 240), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (apron_ghoul.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 22))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 168, 52), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Tallowgob (apron_ghoul · Gallery #20 · Cabinet 13) — {tri_count:,} tris (-{red_pct:.1f}% vs 5,816 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 248, 242), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: 0.807m Cabinet 13 scale, 2.0m stop",
        fill=(218, 200, 174), font=f_sub,
    )

    row_meta = [
        ("COLOR", (152, 114, 34), 1),
        ("GRAYSCALE (Rec.709)", (60, 56, 54), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 32, 28))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 234), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 92, 68), width=1)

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

    print("[1/5] Building clean low-poly Tallowgob (apron_ghoul) mesh...")
    obj, atlas, shells_info = build_apron_ghoul_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/5] Exporting clean glTF 2.0 .glb...")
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

    print("[4/5] Running check-sculpt.mjs & neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(cs_proc.stdout.strip())
    if cs_proc.stderr.strip():
        print("check-sculpt STDERR:", cs_proc.stderr.strip())

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("preflight STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    metrics = {
        "asset": MODEL_ID,
        "display_name": "Tallowgob",
        "gallery_source": 20,
        "department": "Cabinet 13",
        "model": MODEL_ID,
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
            "original_pack": "loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": preflight_json["triangles"],
            "raw_triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[5/5] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("ERROR: Preflight or check-sculpt failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
