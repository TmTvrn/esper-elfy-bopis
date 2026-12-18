#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Hark Ninefold (hark_ninefold, Gallery #515, orchestraKits)
Joyful acoustic coral-peach creature crowned with nine flared fleshy acoustic ear-trumpets
(deep fluted rose-magenta interiors), wearing a stitched indigo-navy woven sleeveless tunic
with a front patch pocket, diagonal brown leather belt carrying four speckled corked stoneware
clay vials, chunky indigo wrapped ankle puttees with bare peach toes in a wide marching stride,
blowing a knotted carved ivory-bone horn emitting an expanding luminous neon-magenta sound-wave spiral.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for hark_ninefold:
  - Target budget: ~2,400–3,600 tris (vs 11,705 raw tris in station.glb = ~72% reduction!)
  - 1 OPAQUE PBR material (M_HarkNinefold), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "hark_ninefold"
  - Extras: {"model": "hark_ninefold", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hark_ninefold"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hark_ninefold.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hark_ninefold"
DISPLAY_NAME = "Hark Ninefold"
GALLERY_NUM = 515
CATEGORY = "orchestraKits"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_HarkNinefold"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_STATION_TRIS = 11705  # 8,825 (hark_ninefold) + 2,880 (hark_ninefold_shell)
ORIGINAL_MAX_M = 0.602
ORIGINAL_DIMS_BLENDER = [0.4467, 1.0000, 0.6876]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Guaranteed >= 6px Gutter)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.010 and rv1 > rv0 + 0.010, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], bleed_px: int = 6):
    """Verify every pair of UV islands has zero overlap even after bleed_px gutter dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - bleed_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + bleed_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - bleed_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + bleed_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        n1, a0, b0, a1, b1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, c0, d0, c1, d1 = boxes[j]
            if a0 < c1 and c0 < a1 and b0 < d1 and d0 < b1:
                raise AssertionError(f"6px gutter overlap between {n1} {(a0,b0,a1,b1)} and {n2} {(c0,d0,c1,d1)}")


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Zero-Crossing Mesh Builders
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
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold winding on edge {(u_e, v_e)}"
            )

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

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz):
            return c + (R @ Vector((px * radius * sx, py * radius * sy, pz * radius * sz)))

        verts = [xform(0.0, 0.0, 1.0), xform(0.0, 0.0, -1.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, cap_scale: float = 0.35):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3
        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - min(0.015, cap_scale * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, ys_t, z_top + min(0.015, cap_scale * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rm = fold_fn(theta, t) if fold_fn is not None else 1.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z))))
            ring_ids.append(row)

        total_steps = n + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(n - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = n / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.55,
                 ref_up=None):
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
        if ref_up is not None:
            ref = Vector(ref_up).normalized()
            if abs(ref.dot(t0)) > 0.95:
                ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        else:
            ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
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

        sa, sb = scale_ab
        verts, rings_idx = [], []

        def eval_ring(center_pt, ni, bi, r_base, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                rm = r_base * cap_mult
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.85))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.42), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.42), n_e, b_e, r_e, 0.72))
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.85))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(total_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus_oriented(self, name: str, role: str,
                           origin: Vector, x_axis: Vector, y_axis: Vector, z_axis: Vector,
                           major_rx: float, major_ry: float, minor_r: float,
                           segs_u: int, segs_v: int, rect: AtlasRect):
        """Watertight circular/elliptical torus in an oriented local frame (hole along z_axis)."""
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            # Unit radial outward vector in (x_axis, y_axis) ellipse
            rad_pt = x_axis * (major_rx * ct) + y_axis * (major_ry * st)
            rad_dir = (x_axis * (ct / max(1e-5, major_rx)) + y_axis * (st / max(1e-5, major_ry))).normalized()
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                p = origin + rad_pt + rad_dir * (minor_r * cp) + z_axis * (minor_r * sp)
                row.append(len(verts))
                verts.append(p)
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

    def add_curved_trumpet(self, name: str, role: str,
                           p_base, p_mid, p_rim,
                           r_base: float, r_neck: float, r_bell: float,
                           segs: int, rect: AtlasRect, bell_depth_frac: float = 0.65):
        """
        Watertight curved acoustic ear-trumpet / horn bell with rolled fleshy lip and
        deeply recessed concave interior funnel (ZERO self-intersections!).
        UV v mapping:
          v in [0.00, 0.56]: outer stem & flared outer bell
          v in [0.56, 0.72]: rolled rim lip
          v in [0.72, 1.00]: deeply recessed acoustic funnel interior
        """
        p0, p1, p2 = Vector(p_base), Vector(p_mid), Vector(p_rim)
        seg_len = (p2 - p1).length
        t0 = (p1 - p0).normalized()
        t1 = (p2 - p0).normalized()
        t2 = (p2 - p1).normalized()

        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

        def transport(t_prev, n_prev, t_cur):
            ax = t_prev.cross(t_cur)
            if ax.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                ni = (Matrix.Rotation(ang, 3, ax.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - t_cur * ni.dot(t_cur)).normalized()
            return ni, t_cur.cross(ni).normalized()

        n1, b1 = transport(t0, n0, t1)
        n2, b2 = transport(t1, n1, t2)

        d_lip = min(r_bell * 0.14, seg_len * 0.14)
        d_in1 = min(r_bell * 0.28, seg_len * 0.28)
        d_pit = min(r_bell * bell_depth_frac, seg_len * 0.52)

        p_flare = p1.lerp(p2, 0.56)
        t_fl = (t1 + t2).normalized()
        n_fl, b_fl = transport(t1, n1, t_fl)

        ring_specs = [
            (p0,                        n0,   b0,   r_base),
            (p1,                        n1,   b1,   r_neck),
            (p_flare,                   n_fl, b_fl, r_neck * 0.45 + r_bell * 0.42),
            (p2,                        n2,   b2,   r_bell * 1.00),
            (p2 + t2 * (d_lip * 0.42),  n2,   b2,   r_bell * 0.84),
            (p2 - t2 * d_in1,           n2,   b2,   r_bell * 0.44),
        ]

        verts = []
        apex_base = len(verts)
        verts.append(p0 - t0 * (r_base * 0.50))

        rings_idx = []
        for c_pt, ni, bi, rad in ring_specs:
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = c_pt + ni * (math.cos(th) * rad) + bi * (math.sin(th) * rad)
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        apex_inner = len(verts)
        verts.append(p2 - t2 * d_pit)

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_base, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(total_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_inner))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_beveled_box(self, name: str, role: str, center, half_extents,
                        rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0)):
        """Closed smooth-beveled pouch/pocket block (watertight, zero sharp-corner normal flips)."""
        hx, hy, hz = half_extents
        # Build as a rounded 8-sided lathe along Z with squarish superellipse cross-section!
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        z_levels = [(-hz * 0.96, 0.84), (-hz * 0.65, 1.00), (hz * 0.65, 1.00), (hz * 0.96, 0.84)]
        segs = 8
        verts = [c + (R @ Vector((0.0, 0.0, -hz * 1.04))), c + (R @ Vector((0.0, 0.0, hz * 1.04)))]
        ring_ids = []
        for zl, sc in z_levels:
            row = []
            for s in range(segs):
                th = math.pi * 0.125 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                # Superellipse squaring
                px = math.copysign(abs(ct) ** 0.45, ct) * hx * sc
                py = math.copysign(abs(st) ** 0.45, st) * hy * sc
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, zl))))
            ring_ids.append(row)

        n = len(ring_ids)
        total_steps = n + 1
        tris, uvs = [], []
        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))
        for r in range(n - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        v_last = n / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Hark Ninefold Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_hark_ninefold_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 15px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Coral Head, Eyes, Lips, 4 Hero Ear-Trumpets
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Indigo Tunic, Pocket, Armholes, 5 Ear-Trumpets
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Carved Bone Horn & Coil, Neon Sound Spiral, Strap & 4 Vials
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Coral Arms/Legs, Mitts, Indigo Ankle Wraps
    # =========================================================================
    # --- TOP-LEFT ---
    r_head = reg(AtlasRect("head_body", "coral_skin", 0.010, 0.728, 0.300, 0.990))
    face_bits = build_grid_rects("face", "eye", 3, cols=1, rows=3,
                                 u0=0.312, v0=0.722, u1=0.494, v1=0.994, pad=0.008)
    face_bits[0].name = "eye_l"; face_bits[0].role = "eye_bead"
    face_bits[1].name = "eye_r"; face_bits[1].role = "eye_bead"
    face_bits[2].name = "lips";  face_bits[2].role = "coral_lips"
    ear_tl = build_grid_rects("ear", "ear_trumpet", 4, cols=4, rows=1,
                              u0=0.004, v0=0.504, u1=0.496, v1=0.710, pad=0.008)
    for r in face_bits + ear_tl:
        atlas.append(r)

    # --- TOP-RIGHT ---
    r_tunic = reg(AtlasRect("tunic", "indigo_cloth", 0.510, 0.728, 0.806, 0.990))
    cloth_bits = build_grid_rects("cbit", "indigo_cloth", 3, cols=1, rows=3,
                                  u0=0.818, v0=0.722, u1=0.994, v1=0.994, pad=0.008)
    cloth_bits[0].name = "pocket";    cloth_bits[0].role = "indigo_pocket"
    cloth_bits[1].name = "armhole_r"; cloth_bits[1].role = "indigo_trim"
    cloth_bits[2].name = "armhole_l"; cloth_bits[2].role = "indigo_trim"
    ear_tr = build_grid_rects("ear_b", "ear_trumpet", 5, cols=5, rows=1,
                              u0=0.504, v0=0.504, u1=0.996, v1=0.710, pad=0.008)
    for k, r in enumerate(ear_tr):
        r.name = f"ear_{4 + k}"
        r.meta["index"] = 4 + k
    ear_rects = ear_tl + ear_tr
    for r in cloth_bits + ear_tr:
        atlas.append(r)

    # --- BOT-LEFT ---
    r_horn_bell = reg(AtlasRect("horn_bell", "bone_horn", 0.010, 0.274, 0.264, 0.490))
    r_horn_coil = reg(AtlasRect("horn_coil", "bone_coil", 0.280, 0.274, 0.490, 0.490))
    sound_rects = build_grid_rects("snd", "neon_sound", 5, cols=5, rows=1,
                                   u0=0.004, v0=0.144, u1=0.496, v1=0.258, pad=0.007)
    for r in sound_rects:
        atlas.append(r)
    r_strap = reg(AtlasRect("leather_strap", "leather", 0.010, 0.010, 0.142, 0.130))
    vial_rects = build_grid_rects("vial", "clay_vial", 4, cols=4, rows=1,
                                  u0=0.156, v0=0.004, u1=0.496, v1=0.136, pad=0.007)
    for r in vial_rects:
        atlas.append(r)

    # --- BOT-RIGHT ---
    limb_rects = build_grid_rects("limb", "coral_limb", 4, cols=2, rows=2,
                                  u0=0.504, v0=0.238, u1=0.996, v1=0.496, pad=0.008)
    foot_bits = build_grid_rects("fbit", "indigo_wrap", 4, cols=4, rows=1,
                                 u0=0.504, v0=0.004, u1=0.996, v1=0.222, pad=0.008)
    foot_bits[0].name = "wrap_r"; foot_bits[0].role = "indigo_wrap"
    foot_bits[1].name = "wrap_l"; foot_bits[1].role = "indigo_wrap"
    foot_bits[2].name = "foot_r"; foot_bits[2].role = "coral_foot"
    foot_bits[3].name = "foot_l"; foot_bits[3].role = "coral_foot"
    for r in limb_rects + foot_bits:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # COORDINATE LAYOUT (Facing -Y Blender / +Z glTF; matches station.glb!)
    #   Character body centered around (0.0, +0.16, Z)
    #   Right side (camera side in hark_ninefold.jpg) = -X
    #   Horn + 4 Circular Neon-Magenta Soundwave Rings extend forward toward -Y
    #   9 Acoustic Ear-Trumpets fan tall & wide upward/backward toward +Y & +Z
    # =========================================================================
    body_y = 0.165

    # =========================================================================
    # 1. PLUMP CORAL-PEACH HEAD/TORSO + TWO GLOSSY BEAD EYES + PUCKERED LIPS
    # =========================================================================
    head_profile = [
        (0.210, 0.125, 0.132, 0.0,  0.000),
        (0.300, 0.158, 0.166, 0.0, -0.006),
        (0.390, 0.174, 0.180, 0.0, -0.010),
        (0.475, 0.168, 0.174, 0.0, -0.006),
        (0.542, 0.134, 0.140, 0.0,  0.004),
        (0.585, 0.072, 0.076, 0.0,  0.012),
    ]
    mb.add_lathe("head_body", "coral_skin", head_profile, segs=14, rect=r_head,
                 center=(0.0, body_y, 0.0), rot_euler=(-0.06, 0.0, 0.0))

    # Cute close-set glossy jet-black bead eyes embedded SOLIDLY into the coral forehead!
    mb.add_sphere("eye_l", "eye_bead", ( 0.030, body_y - 0.140, 0.492), radius=0.016,
                  segs=6, rings=4, rect=face_bits[0])
    mb.add_sphere("eye_r", "eye_bead", (-0.030, body_y - 0.140, 0.492), radius=0.016,
                  segs=6, rings=4, rect=face_bits[1])

    # Puckered coral-pink blowing lips gripping the horn mouthpiece!
    mb.add_torus("lips", "coral_lips", (0.0, body_y - 0.156, 0.452),
                 major_r=0.020, minor_r=0.013, segs_u=8, segs_v=4,
                 rect=face_bits[2], rot_euler=(math.radians(70.0), 0.0, 0.0))

    # =========================================================================
    # 2. NINE (9) FLESHY CORAL-PINK ACOUSTIC EAR-TRUMPETS (HARK NINEFOLD!)
    # =========================================================================
    # Tall, graceful curved stems flaring into bold open rose-magenta bells!
    ear_specs = [
        # 0: Giant Tallest Hero Crown Ear-Trumpet (12 o'clock, iconic massive flared bell!)
        (( 0.000, body_y + 0.015, 0.555), ( 0.006, body_y + 0.068, 0.725), ( 0.000, body_y + 0.052, 0.885),
         0.048, 0.028, 0.116, 8),
        # 1: Giant Hero Upper-Back-Right Ear-Trumpet (viewer's 9:30 in ref, huge wide bell!)
        ((-0.055, body_y + 0.100, 0.475), (-0.118, body_y + 0.220, 0.560), (-0.165, body_y + 0.308, 0.630),
         0.046, 0.026, 0.106, 8),
        # 2: Upper-Back-Center-Left Tall Ear-Trumpet (10:30 o'clock behind crown!)
        (( 0.045, body_y + 0.088, 0.525), ( 0.078, body_y + 0.185, 0.672), ( 0.102, body_y + 0.252, 0.780),
         0.038, 0.020, 0.072, 6),
        # 3: Mid-Back-Left Big Ear-Trumpet (sweeps wide to back-left +X,+Y balancing 3D crown!)
        (( 0.088, body_y + 0.092, 0.452), ( 0.165, body_y + 0.195, 0.510), ( 0.220, body_y + 0.270, 0.552),
         0.044, 0.025, 0.090, 8),
        # 4: Mid-Back-Right Horizontal Ear-Trumpet (8:30 o'clock in ref, reaches far back +Y!)
        ((-0.048, body_y + 0.132, 0.415), (-0.086, body_y + 0.265, 0.435), (-0.108, body_y + 0.378, 0.450),
         0.038, 0.021, 0.075, 6),
        # 5: Lower-Back-Right Ear-Trumpet (7:30 o'clock in ref, angled gently down-back)
        ((-0.068, body_y + 0.125, 0.348), (-0.125, body_y + 0.238, 0.334), (-0.162, body_y + 0.326, 0.312),
         0.034, 0.018, 0.064, 6),
        # 6: Bottom-Back Small Ear-Trumpet (6:45 o'clock poking out right above the vials!)
        (( 0.018, body_y + 0.130, 0.308), ( 0.036, body_y + 0.232, 0.270), ( 0.048, body_y + 0.308, 0.232),
         0.030, 0.016, 0.050, 6),
        # 7: Upper-Front-Left Ear-Trumpet (1:30 o'clock leaning gently up-forward behind brow!)
        (( 0.056, body_y - 0.018, 0.532), ( 0.096, body_y - 0.065, 0.658), ( 0.122, body_y - 0.102, 0.752),
         0.034, 0.019, 0.064, 6),
        # 8: Front-Right Brow Small Ear-Trumpet (2:30 o'clock perky small trumpet above forehead!)
        ((-0.062, body_y - 0.045, 0.502), (-0.108, body_y - 0.095, 0.578), (-0.136, body_y - 0.132, 0.635),
         0.028, 0.015, 0.048, 6),
    ]
    for e_idx, (pb, pm, pr, rb, rn, rbl, esegs) in enumerate(ear_specs):
        mb.add_curved_trumpet(
            f"ear_{e_idx}", "ear_trumpet",
            pb, pm, pr, rb, rn, rbl, segs=esegs, rect=ear_rects[e_idx],
            bell_depth_frac=0.68,
        )

    # =========================================================================
    # 3. INDIGO-NAVY SLEEVELESS WOVEN TUNIC + PATCH POCKET + ROLLED ARMHOLES
    # =========================================================================
    tunic_profile = [
        (0.165, 0.198, 0.214, 0.0, -0.015),
        (0.195, 0.208, 0.224, 0.0, -0.012),
        (0.275, 0.188, 0.200, 0.0, -0.008),
        (0.358, 0.168, 0.178, 0.0, -0.002),
        (0.432, 0.148, 0.156, 0.0,  0.004),
        (0.468, 0.108, 0.115, 0.0,  0.008),
    ]
    mb.add_lathe("tunic", "indigo_cloth", tunic_profile, segs=14, rect=r_tunic,
                 center=(0.0, body_y, 0.0), rot_euler=(-0.05, 0.0, 0.0),
                 fold_fn=lambda th, t: 1.0 + 0.030 * math.sin(6.0 * th + 0.5) * (1.0 - t))

    mb.add_beveled_box("pocket", "indigo_pocket",
                       center=(-0.115, body_y - 0.165, 0.278),
                       half_extents=(0.065, 0.020, 0.064),
                       rect=cloth_bits[0], rot_euler=(-0.10, 0.0, -0.58))

    mb.add_torus("armhole_r", "indigo_trim", (-0.152, body_y - 0.012, 0.382),
                 major_r=0.058, minor_r=0.015, segs_u=8, segs_v=4,
                 rect=cloth_bits[1], rot_euler=(0.10, math.radians(82.0), -0.15))
    mb.add_torus("armhole_l", "indigo_trim", ( 0.152, body_y - 0.012, 0.382),
                 major_r=0.058, minor_r=0.015, segs_u=8, segs_v=4,
                 rect=cloth_bits[2], rot_euler=(0.10, math.radians(-82.0), 0.15))

    # =========================================================================
    # 4. LEATHER CROSSBODY BELT + FOUR SPECKLED CORKED CLAY VIALS
    # =========================================================================
    strap_pts = [
        ( 0.045, body_y - 0.158, 0.415),
        (-0.075, body_y - 0.162, 0.360),
        (-0.175, body_y - 0.098, 0.298),
        (-0.198, body_y + 0.018, 0.262),
        (-0.172, body_y + 0.125, 0.272),
        (-0.075, body_y + 0.184, 0.308),
        ( 0.065, body_y + 0.172, 0.352),
        ( 0.148, body_y + 0.078, 0.392),
        ( 0.128, body_y - 0.072, 0.418),
    ]
    mb.add_tube("leather_strap", "leather", strap_pts, 0.012, segs=6, rect=r_strap,
                scale_ab=(1.35, 0.72), cap_scale=0.50)

    vial_positions = [
        (-0.175, body_y + 0.098, 0.218, -0.10,  0.14),
        (-0.196, body_y + 0.038, 0.210, -0.06,  0.16),
        (-0.194, body_y - 0.024, 0.216,  0.02,  0.16),
        (-0.172, body_y - 0.082, 0.236,  0.10,  0.14),
    ]
    vial_prof = [
        (-0.036, 0.018, 0.018, 0.0, 0.0),
        (-0.022, 0.033, 0.033, 0.0, 0.0),
        ( 0.002, 0.036, 0.036, 0.0, 0.0),
        ( 0.024, 0.024, 0.024, 0.0, 0.0),
        ( 0.036, 0.016, 0.016, 0.0, 0.0),
        ( 0.044, 0.021, 0.021, 0.0, 0.0),
        ( 0.062, 0.018, 0.018, 0.0, 0.0),
    ]
    for v_idx, (vx, vy, vz, rx, ry) in enumerate(vial_positions):
        mb.add_lathe(f"vial_{v_idx}", "clay_vial", vial_prof, segs=8, rect=vial_rects[v_idx],
                     center=(vx, vy, vz), rot_euler=(rx, ry, 0.0), cap_scale=0.30)

    # =========================================================================
    # 5. KNOTTED CARVED IVORY-BONE HORN + 4 SMOOTH CIRCULAR NEON SOUND RINGS
    # =========================================================================
    horn_pitch = math.radians(21.0)
    horn_dir = Vector((0.0, -math.cos(horn_pitch), math.sin(horn_pitch))).normalized()
    horn_right = Vector((1.0, 0.0, 0.0))
    horn_up = horn_right.cross(horn_dir).normalized()
    if horn_up.z < 0.0:
        horn_up = -horn_up

    mouth_pt = Vector((0.0, body_y - 0.148, 0.452))
    horn_mid = mouth_pt + horn_dir * 0.165
    horn_rim = mouth_pt + horn_dir * 0.320

    mb.add_curved_trumpet(
        "horn_bell", "bone_horn",
        mouth_pt - horn_dir * 0.022, horn_mid, horn_rim,
        r_base=0.016, r_neck=0.024, r_bell=0.114,
        segs=10, rect=r_horn_bell, bell_depth_frac=0.76,
    )

    coil_pts = []
    coil_c = mouth_pt + horn_dir * 0.155 - horn_up * 0.010
    n_coil = 14
    for ci in range(n_coil):
        ang = math.radians(-155.0) + math.radians(335.0) * (ci / (n_coil - 1))
        r_loop = 0.068 + 0.012 * math.sin(2.0 * ang)
        p = (coil_c
             + horn_dir * (r_loop * 0.90 * math.cos(ang))
             + horn_up * (r_loop * 1.06 * math.sin(ang))
             + horn_right * (0.030 * math.sin(ang * 1.5)))
        coil_pts.append(p)
    mb.add_tube("horn_coil", "bone_coil", coil_pts, 0.020, segs=6, rect=r_horn_coil, cap_scale=0.55)

    # 4 Smooth 16-sided Parallel Circular/Oval Luminous Neon-Magenta Soundwave Rings!
    ring_specs = [
        (0.052, 0.088, 0.102, 0.0072),
        (0.128, 0.132, 0.152, 0.0078),
        (0.208, 0.178, 0.206, 0.0084),
        (0.292, 0.226, 0.262, 0.0090),
    ]
    for r_idx, (sd, rrx, rry, rmr) in enumerate(ring_specs):
        rc = horn_rim + horn_dir * sd
        mb.add_torus_oriented(
            f"sound_ring_{r_idx}", "neon_sound",
            origin=rc, x_axis=horn_right, y_axis=horn_up, z_axis=horn_dir,
            major_rx=rrx, major_ry=rry, minor_r=rmr,
            segs_u=16, segs_v=4, rect=sound_rects[r_idx],
        )

    # Single ultra-sleek lower acoustic pulse filament linking horn bell rim through all 4 rings
    # (clean open upper arc silhouette matching hark_ninefold.jpg + guaranteed contact_components == 1!)
    ray_pts = [horn_rim - horn_dir * 0.015 - horn_up * 0.090]
    for sd, _, rry, _ in ring_specs:
        ray_pts.append(horn_rim + horn_dir * sd - horn_up * rry)
    mb.add_tube("sound_ray_0", "neon_sound", ray_pts, 0.0034,
                segs=4, rect=sound_rects[4], cap_scale=0.55, ref_up=horn_right)

    # =========================================================================
    # 6. TWO CHUBBY CORAL-PINK ARMS GRIPPING THE HORN (Bent Elbows + Plump Mitts)
    # =========================================================================
    # Right arm (-X side, emerging from rolled armhole with natural bent elbow gripping mouthpiece!)
    arm_r_pts = [
        (-0.145, body_y - 0.008, 0.378),
        (-0.148, body_y - 0.102, 0.352),
        (-0.088, body_y - 0.188, 0.398),
        (-0.025, body_y - 0.242, 0.462),
    ]
    mb.add_tube("arm_r", "coral_limb", arm_r_pts, [0.038, 0.031, 0.028, 0.034],
                segs=6, rect=limb_rects[0], cap_scale=0.65)

    # Left arm (+X side, bending forward-up to cradle the chunky carved bone horn coil!)
    arm_l_pts = [
        ( 0.145, body_y - 0.008, 0.378),
        ( 0.142, body_y - 0.125, 0.362),
        ( 0.088, body_y - 0.242, 0.420),
        ( 0.026, body_y - 0.312, 0.492),
    ]
    mb.add_tube("arm_l", "coral_limb", arm_l_pts, [0.038, 0.031, 0.028, 0.035],
                segs=6, rect=limb_rects[1], cap_scale=0.65)

    # =========================================================================
    # 7. WIDE MARCHING LEGS + TALL BUNCHED INDIGO ANKLE WRAPS + BARE CORAL FEET
    # =========================================================================
    # Back Striding Leg (-X, +Y — wide proud brass-band stride!)
    leg_r_pts = [
        (-0.088, body_y + 0.042, 0.235),
        (-0.108, body_y + 0.118, 0.150),
        (-0.118, body_y + 0.182, 0.072),
        (-0.118, body_y + 0.192, 0.030),
    ]
    mb.add_tube("leg_r", "coral_limb", leg_r_pts, [0.056, 0.048, 0.042, 0.038],
                segs=6, rect=limb_rects[2])

    # Front Striding Leg (+X, -Y — striding boldly forward!)
    leg_l_pts = [
        ( 0.088, body_y - 0.042, 0.235),
        ( 0.108, body_y - 0.120, 0.152),
        ( 0.118, body_y - 0.180, 0.074),
        ( 0.118, body_y - 0.188, 0.030),
    ]
    mb.add_tube("leg_l", "coral_limb", leg_l_pts, [0.056, 0.048, 0.042, 0.038],
                segs=6, rect=limb_rects[3])

    # Taller Chunky Bunched Indigo Cloth Ankle Wraps / Puttees!
    wrap_prof = [
        (0.020, 0.054, 0.060, 0.0, -0.005),
        (0.046, 0.060, 0.066, 0.0, -0.003),
        (0.074, 0.052, 0.056, 0.0,  0.000),
        (0.102, 0.058, 0.062, 0.0,  0.002),
        (0.128, 0.050, 0.054, 0.0,  0.004),
    ]
    mb.add_lathe("wrap_r", "indigo_wrap", wrap_prof, segs=8, rect=foot_bits[0],
                 center=(-0.118, body_y + 0.178, 0.0), rot_euler=(-0.20, 0.0, 0.0),
                 fold_fn=lambda th, t: 1.0 + 0.05 * math.sin(5.0 * th + 8.0 * t))
    mb.add_lathe("wrap_l", "indigo_wrap", wrap_prof, segs=8, rect=foot_bits[1],
                 center=( 0.118, body_y - 0.176, 0.0), rot_euler=( 0.18, 0.0, 0.0),
                 fold_fn=lambda th, t: 1.0 + 0.05 * math.sin(5.0 * th + 8.0 * t))

    # Cute Rounded Bare Peach-Coral Feet peeking out of ankle wraps, planted flat on Z = 0.0!
    mb.add_sphere("foot_r", "coral_foot", (-0.118, body_y + 0.176, 0.024), radius=0.052,
                  segs=8, rings=4, rect=foot_bits[2], scale_xyz=(0.95, 1.28, 0.46))
    mb.add_sphere("foot_l", "coral_foot", ( 0.118, body_y - 0.194, 0.024), radius=0.052,
                  segs=8, rings=4, rect=foot_bits[3], scale_xyz=(0.95, 1.30, 0.46))

    # =========================================================================
    # Normalize: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    # =========================================================================
    bmin = Vector((min(v.x for v in mb.verts), min(v.y for v in mb.verts), min(v.z for v in mb.verts)))
    bmax = Vector((max(v.x for v in mb.verts), max(v.y for v in mb.verts), max(v.z for v in mb.verts)))
    ext = bmax - bmin
    scale = 1.0 / max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    norm_verts = [Vector(((v.x - cx) * scale, (v.y - cy) * scale, (v.z - bmin.z) * scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]
    mesh.update()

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
# Procedural 1024x1024 Bespoke PBR Textures with Clean 6px UV Gutter Dilation
# ---------------------------------------------------------------------------
def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / np.maximum(1e-6, edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def value_noise_2d(h, w, scale_y, scale_x, seed=0):
    rng = np.random.default_rng(seed)
    gh, gw = max(2, int(scale_y) + 2), max(2, int(scale_x) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)
    ys = np.linspace(0, gh - 2, h, dtype=np.float32)
    xs = np.linspace(0, gw - 2, w, dtype=np.float32)
    yi = ys.astype(np.int32)
    xi = xs.astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = grid[yi[:, None], xi[None, :]]
    v01 = grid[yi[:, None], xi[None, :] + 1]
    v10 = grid[yi[:, None] + 1, xi[None, :]]
    v11 = grid[yi[:, None] + 1, xi[None, :] + 1]
    top = v00 * (1.0 - fx[None, :]) + v01 * fx[None, :]
    bot = v10 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return top * (1.0 - fy[:, None]) + bot * fy[:, None]


def fbm_2d(h, w, freqs=((6, 6), (16, 16), (36, 36)), weights=(0.52, 0.30, 0.18), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.25, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.62, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    bleed = 6

    def rect_slice(r: AtlasRect):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        xs = np.linspace((x0 + 0.5) / W, (x1 - 0.5) / W, x1 - x0, dtype=np.float32)
        ys = np.linspace(1.0 - (y0 + 0.5) / H, 1.0 - (y1 - 0.5) / H, y1 - y0, dtype=np.float32)
        u = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        v = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        u = np.broadcast_to(u, (y1 - y0, x1 - x0)).copy()
        v = np.broadcast_to(v, (y1 - y0, x1 - x0)).copy()
        return y0, y1, x0, x1, u, v

    # Signature Hark Ninefold palette (matched closely to hark_ninefold.jpg!)
    coral_hi = np.array([0.94, 0.58, 0.46], dtype=np.float32)     # Warm apricot-coral highlights
    coral_mid = np.array([0.78, 0.36, 0.36], dtype=np.float32)    # Rich salmon-coral skin
    coral_deep = np.array([0.56, 0.20, 0.30], dtype=np.float32)   # Deep rose-berry crease/blush
    rim_peach = np.array([0.96, 0.72, 0.60], dtype=np.float32)    # Pale peachy rolled trumpet rim
    bell_rose = np.array([0.62, 0.22, 0.40], dtype=np.float32)    # Rose-magenta trumpet interior
    bell_dark = np.array([0.24, 0.07, 0.18], dtype=np.float32)    # Deep plum acoustic throat
    indigo_hi = np.array([0.32, 0.39, 0.62], dtype=np.float32)    # Denim-indigo woven highlights
    indigo_mid = np.array([0.19, 0.25, 0.44], dtype=np.float32)   # Rich slate-indigo cotton
    indigo_lo = np.array([0.09, 0.12, 0.25], dtype=np.float32)    # Deep fold shadow navy
    bone_hi = np.array([0.84, 0.77, 0.66], dtype=np.float32)      # Carved antique ivory-bone
    bone_lo = np.array([0.48, 0.40, 0.32], dtype=np.float32)      # Weathered bone grain/crevice
    bone_throat = np.array([0.14, 0.09, 0.08], dtype=np.float32)  # Dark horn bell interior
    clay_hi = np.array([0.64, 0.48, 0.32], dtype=np.float32)      # Warm toasted stoneware tan
    clay_lo = np.array([0.36, 0.24, 0.14], dtype=np.float32)      # Earthy stoneware shadow
    cork_hi = np.array([0.72, 0.52, 0.32], dtype=np.float32)      # Warm porous cork stopper
    cork_lo = np.array([0.42, 0.26, 0.14], dtype=np.float32)      # Cork pores
    leather_hi = np.array([0.52, 0.34, 0.20], dtype=np.float32)   # Stitched saddle leather
    leather_lo = np.array([0.26, 0.15, 0.08], dtype=np.float32)
    neon_pink = np.array([1.00, 0.34, 0.94], dtype=np.float32)    # Luminous neon-magenta soundwave
    neon_core = np.array([1.00, 0.76, 1.00], dtype=np.float32)    # Hot white-pink core sheen

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((6, 6), (18, 18), (42, 42)), (0.50, 0.32, 0.18), seed=200 + idx * 19)

        if r.role in ("coral_skin", "coral_limb", "coral_foot", "coral_lips"):
            # Warm peach-coral fleshy skin with fine organic radial wrinkles & rosy cheek blush!
            wrinkles = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 18.0 + n_org * 4.5)
            t_c = np.clip(0.35 + 0.42 * n_org + 0.20 * wrinkles, 0.0, 1.0)
            col = coral_mid * (1.0 - t_c[..., None]) + coral_hi * t_c[..., None]

            if r.role == "coral_skin":
                # Subtle rosy-peach blush on cheeks and crown warmth
                blush = np.exp(-((v - 0.65) / 0.24) ** 2) * (0.4 + 0.6 * n_org)
                col = col * (1.0 - 0.22 * blush[..., None]) + coral_deep * (0.22 * blush[..., None])
            elif r.role == "coral_lips":
                col = coral_mid * 0.65 + coral_deep * 0.35
            elif r.role == "coral_foot":
                # Soft peachy-pink cute toes with gentle toe-line crease
                toe_div = np.exp(-((u - 0.50) / 0.04) ** 2) * smoothstep(0.35, 0.75, v)
                col *= (1.0 - 0.18 * toe_div[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.48 + 0.14 * (1.0 - wrinkles) + 0.08 * (n_org - 0.5), 0.32, 0.72)
            ao[y0:y1, x0:x1] = np.clip(0.84 + 0.16 * wrinkles, 0.55, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.46 + 0.16 * wrinkles + 0.10 * n_org, 0.0, 1.0)

        elif r.role == "eye_bead":
            # Glossy jet-black bead eye with bright crisp white specular catchlight!
            d_spec = np.sqrt(((u - 0.44) / 0.10) ** 2 + ((v - 0.62) / 0.12) ** 2)
            spec = 1.0 - smoothstep(0.45, 0.95, d_spec)
            col = np.array([0.025, 0.022, 0.028], dtype=np.float32) * (1.0 - spec[..., None]) + np.array([0.99, 0.99, 0.99], dtype=np.float32) * spec[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.08
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.55

        elif r.role == "ear_trumpet":
            # Coral-apricot fleshy stem -> pale peach rolled rim -> deep fluted rose-magenta funnel interior!
            # Recall add_curved_trumpet v: 0..0.55 outer stem/flare, 0.55..0.72 rolled rim, 0.72..1.0 inner funnel!
            flutes = 0.5 + 0.5 * np.cos(u * math.pi * 2.0 * 24.0 + 0.8 * n_org)
            rim_mask = np.exp(-((v - 0.62) / 0.09) ** 2)
            in_bell = smoothstep(0.67, 0.76, v)
            deep_throat = smoothstep(0.84, 0.98, v)

            # Outer stem blends coral-rose base to warm apricot-peach upper bell
            stem_t = np.clip(0.25 + 0.65 * smoothstep(0.10, 0.58, v) + 0.18 * (n_org - 0.5), 0.0, 1.0)
            outer_col = coral_mid * (1.0 - stem_t[..., None]) + coral_hi * stem_t[..., None]
            outer_col = outer_col * (1.0 - 0.65 * rim_mask[..., None]) + rim_peach * (0.65 * rim_mask[..., None])

            # Deep fluted rose-magenta acoustic interior!
            inner_col = bell_rose * (0.55 + 0.45 * flutes[..., None]) + coral_hi * (0.14 * flutes[..., None])
            inner_col = inner_col * (1.0 - 0.80 * deep_throat[..., None]) + bell_dark * (0.80 * deep_throat[..., None])

            col = outer_col * (1.0 - in_bell[..., None]) + inner_col * in_bell[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.50 * (1.0 - in_bell) + (0.44 + 0.14 * (1.0 - flutes)) * in_bell, 0.30, 0.78)
            ao[y0:y1, x0:x1] = np.clip((0.90 - 0.10 * (1.0 - flutes)) * (1.0 - in_bell) + (0.72 - 0.52 * deep_throat - 0.14 * (1.0 - flutes)) * in_bell, 0.16, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.10 * n_org + 0.24 * flutes * in_bell + 0.08 * rim_mask, 0.0, 1.0)

        elif r.role in ("indigo_cloth", "indigo_pocket", "indigo_trim", "indigo_wrap"):
            # Woven slate-indigo cotton/denim fabric with crisp twill weave, soft folds & topstitching!
            warp = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 44.0 + v * 12.0)
            weft = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * 44.0)
            weave = 0.55 * warp + 0.45 * weft
            folds = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * (8.0 if r.role == "indigo_wrap" else 3.0) + n_org * 3.0)

            t_i = np.clip(0.24 + 0.36 * folds + 0.22 * weave + 0.22 * (n_org - 0.5), 0.0, 1.0)
            col = indigo_lo * (1.0 - t_i[..., None]) + indigo_hi * t_i[..., None]
            col = col * 0.65 + indigo_mid * 0.35

            if r.role == "indigo_cloth":
                # Subtle hem topstitching near bottom (v ~ 0.12)
                stitch = np.exp(-((v - 0.12) / 0.012) ** 2) * (0.5 + 0.5 * np.sin(u * 160.0))
                col += np.array([0.14, 0.16, 0.22], dtype=np.float32) * (0.5 * stitch[..., None])
            elif r.role == "indigo_pocket":
                # Crisp perimeter stitch border on the front patch pocket!
                border = (1.0 - smoothstep(0.06, 0.12, np.minimum(v, 1.0 - v)))
                col += np.array([0.14, 0.16, 0.24], dtype=np.float32) * (0.35 * border[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.84 + 0.10 * (1.0 - weave), 0.72, 0.96)
            ao[y0:y1, x0:x1] = np.clip(0.68 + 0.32 * folds * (0.75 + 0.25 * weave), 0.38, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.40 + 0.22 * folds + 0.16 * weave, 0.0, 1.0)

        elif r.role in ("bone_horn", "bone_coil"):
            # Weathered carved antique ivory-bone horn with fine organic grain, cracks & dark bell throat!
            grain = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 16.0 + n_org * 5.0)
            cracks = np.power(np.clip(1.0 - np.abs(2.0 * value_noise_2d(sh, sw, 14, 18, seed=610 + idx) - 1.0), 0.0, 1.0), 10.0)
            t_b = np.clip(0.32 + 0.44 * n_org + 0.20 * grain, 0.0, 1.0)
            col = bone_lo * (1.0 - t_b[..., None]) + bone_hi * t_b[..., None]
            col *= (1.0 - 0.32 * cracks[..., None])

            if r.role == "bone_horn":
                # Recessed horn bell interior (v > 0.68) darkens into deep acoustic sepia-brown!
                in_bell = smoothstep(0.66, 0.78, v)
                deep_t = smoothstep(0.76, 0.96, v)
                col = col * (1.0 - 0.45 * in_bell[..., None]) + bone_lo * (0.45 * in_bell[..., None])
                col = col * (1.0 - 0.85 * deep_t[..., None]) + bone_throat * (0.85 * deep_t[..., None])
                # Subtle magenta bounce reflection deep inside bell from the neon sound spiral!
                col += neon_pink * (0.14 * in_bell[..., None] * (1.0 - 0.5 * deep_t[..., None]))
                ao_b = np.clip(0.90 * (1.0 - deep_t) + 0.18 * deep_t - 0.18 * cracks, 0.16, 1.0)
            else:
                ao_b = np.clip(0.86 - 0.22 * cracks + 0.10 * grain, 0.45, 1.0)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.50 + 0.16 * (1.0 - n_org) + 0.12 * cracks, 0.32, 0.82)
            ao[y0:y1, x0:x1] = ao_b
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.12 * grain - 0.22 * cracks + 0.08 * n_org, 0.0, 1.0)

        elif r.role == "neon_sound":
            # Electric luminous neon-magenta / hot-pink glowing sound-wave spiral!
            pulse = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 2.0)
            col = neon_pink * (1.0 - 0.45 * pulse[..., None]) + neon_core * (0.45 * pulse[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.18
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.52 + 0.06 * pulse
            # Strong crisp neon magenta bioluminescent glow!
            emissive[y0:y1, x0:x1] = np.clip(
                neon_pink * (0.78 + 0.22 * pulse[..., None]) + neon_core * (0.35 * pulse[..., None]),
                0.0, 1.0,
            )

        elif r.role == "leather":
            # Stitched warm saddle-brown leather crossbody belt!
            stitch = (1.0 - smoothstep(0.10, 0.18, np.minimum(u, 1.0 - u))) * (0.5 + 0.5 * np.sin(v * 110.0))
            col = leather_lo * (1.0 - n_org[..., None]) + leather_hi * (0.35 + 0.65 * n_org[..., None])
            col += np.array([0.16, 0.11, 0.06], dtype=np.float32) * (0.45 * stitch[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.58 + 0.16 * n_org
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * n_org
            height[y0:y1, x0:x1] = 0.48 + 0.12 * n_org + 0.14 * stitch

        elif r.role == "clay_vial":
            # Speckled glazed stoneware clay bottle (v < 0.72) + brown leather cord collar (v ~ 0.60) + porous cork stopper (v > 0.74)!
            speckles = smoothstep(0.68, 0.86, value_noise_2d(sh, sw, 26, 26, seed=900 + idx * 13))
            is_cork = smoothstep(0.71, 0.76, v)
            cord = np.exp(-((v - 0.58) / 0.032) ** 2)

            clay_c = clay_lo * (1.0 - n_org[..., None]) + clay_hi * (0.35 + 0.65 * n_org[..., None])
            clay_c = clay_c * (1.0 - 0.55 * speckles[..., None]) + np.array([0.24, 0.16, 0.09], dtype=np.float32) * (0.55 * speckles[..., None])
            clay_c = clay_c * (1.0 - 0.75 * cord[..., None]) + leather_lo * (0.75 * cord[..., None])

            cork_pores = smoothstep(0.55, 0.82, value_noise_2d(sh, sw, 22, 22, seed=960 + idx))
            cork_c = cork_hi * (1.0 - 0.58 * cork_pores[..., None]) + cork_lo * (0.58 * cork_pores[..., None])

            col = clay_c * (1.0 - is_cork[..., None]) + cork_c * is_cork[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip((0.46 + 0.16 * speckles) * (1.0 - is_cork) + 0.88 * is_cork, 0.34, 0.94)
            ao[y0:y1, x0:x1] = np.clip(0.86 - 0.25 * cord - 0.22 * cork_pores * is_cork, 0.40, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.10 * n_org + 0.16 * cord - 0.20 * cork_pores * is_cork, 0.0, 1.0)

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        (nx * inv_len) * 0.5 + 0.5,
        (ny * inv_len) * 0.5 + 0.5,
        (nz * inv_len) * 0.5 + 0.5,
    ], axis=-1)

    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)

    def save_png(arr, path):
        img = Image.fromarray(np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
        img.save(path, format="PNG", optimize=True)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    save_png(albedo, albedo_path)
    save_png(orm_rgb, orm_path)
    save_png(normal_rgb, normal_path)
    save_png(emissive, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Build Single OPAQUE PBR Material (M_HarkNinefold)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    nt.links.new(sep_orm.outputs["Red"], grp_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Studio Rendering (Fast Cycles CPU · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(srgb * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("HarkNinefold_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.74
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


def setup_studio_lights(target=(0.0, 0.0, 0.36)):
    t = Vector(target)
    add_area_light("Key_FL",  (-2.10, -1.65, 2.05), t, 180.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.45), t, 110.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.85), t, 130.0, 1.7, (1.0, 0.95, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="hark_ninefold_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.36))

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

    # Matched 3/4 view matching hark_ninefold.jpg (viewed from character's right-front -X,-Y so horn blasts RIGHT!)
    im_3q = render_view("matched_3q", (-1.56, -0.52, 0.48), (0.0, -0.02, 0.42), lens=50.0)
    # Front (-Y) view looking straight at the horn & glowing magenta soundwave rings
    im_front = render_view("front", (-0.18, -1.82, 0.46), (0.0, 0.0, 0.41), lens=50.0)
    # Turned Side/Back 3/4 showing the full 9-trumpet acoustic crown & tunic back
    im_back_3q = render_view("side_back", (1.32, 1.28, 0.68), (0.0, 0.02, 0.41), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in (MODEL_ID, f"{MODEL_ID}_shell"):
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert len(orig_objs) >= 1, f"Could not find original {MODEL_ID} in station.glb"

    bpy.context.view_layer.update()
    all_pts = []
    for o in orig_objs:
        all_pts.extend([o.matrix_world @ v.co for v in o.data.vertices])
    bmin = Vector((min(p.x for p in all_pts), min(p.y for p in all_pts), min(p.z for p in all_pts)))
    bmax = Vector((max(p.x for p in all_pts), max(p.y for p in all_pts), max(p.z for p in all_pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for o in orig_objs:
        pts_o = [o.matrix_world @ v.co for v in o.data.vertices]
        o.parent = None
        o.matrix_world = Matrix.Identity(4)
        for v, p in zip(o.data.vertices, pts_o):
            v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
        o.data.update()
        o.name = o.name + "_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.56
    for o in orig_objs:
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
        # Slight shelf presentation yaw so shoppers see the iconic profile cleanly!
        o.rotation_euler = (0.0, 0.0, math.radians(-22.0))
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, math.radians(-22.0))

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.95, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.88), vfov_deg=75.0)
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
        for txt, cx_p in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(24, 22, 42), outline=(250, 108, 232))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 250), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_STATION_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (hark_ninefold.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 18, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 30, 56))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(250, 108, 232), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_STATION_TRIS) * 100.0
    draw.text((16, 10),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 250), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(228, 210, 240), font=f_sub)

    row_meta = [
        ("COLOR", (98, 48, 118), 1),
        ("GRAYSCALE (Rec.709)", (54, 54, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 246, 250, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 36, 62))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 244, 250), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(168, 116, 192), width=1)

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

    print(f"[1/6] Building clean low-poly {DISPLAY_NAME} ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_hark_ninefold_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print(f"[3/6] Exporting clean glTF 2.0 {MODEL_ID}.glb...")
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

    print("[4/6] Running all 3 mandatory validators (check-sculpt, check-vendor-mesh, neon_preflight)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")
    if cs_proc.stdout.strip():
        print("      " + cs_proc.stdout.strip().replace("\n", "\n      "))

    cv_proc = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cv_proc.returncode}")
    if cv_proc.stdout.strip():
        print("      " + cv_proc.stdout.strip())
    if cv_proc.stderr.strip():
        print("      STDERR:", cv_proc.stderr.strip())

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

    print("[5/6] Writing metrics.json...")
    red_pct = round((1.0 - preflight_json["triangles"] / float(ORIGINAL_STATION_TRIS)) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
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
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_proc.returncode,
            "stdout": [ln for ln in cv_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_station_triangles": ORIGINAL_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0 or cv_proc.returncode != 0:
        print("WARNING: Some validation checks failed — inspect output above!")
        sys.exit(1)


if __name__ == "__main__":
    main()
