#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Lumi Velvet (lumi_velvet, Gallery #677, patchwork)
Cozy silk-moth fairy figurine with expansive plush rust-mahogany & cream velvet moth wings
featuring glowing emerald-teal eyespots and luminous mint-teal concentric target rings,
sweeping feathery cream-tan moth antennae, wavy cream bob hair, plush moth-fur collar ruff,
huge glossy obsidian-black starry eyes with rosy cheeks, hands tucked shyly under her chin
in an oversized oatmeal cable-knit sweater, a burnt-rust knit scarf with fringed tails draped
down her right side, a pleated dark-espresso velvet skirt, cream ribbed knit tights, and tall
laced chocolate-brown leather boots.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for lumi_velvet:
  - Target budget: ~1,800–2,500 tris (vs 6,248 raw tris in attic.glb = ~65% reduction!)
  - 1 OPAQUE PBR material (M_LumiVelvet), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "lumi_velvet"
  - Extras: {"model": "lumi_velvet", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lumi_velvet"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lumi_velvet.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "lumi_velvet"
DISPLAY_NAME = "Lumi Velvet"
GALLERY_NUM = 677
CATEGORY = "patchwork"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_LumiVelvet"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 6248
ORIGINAL_MAX_M = 0.816
ORIGINAL_DIMS_BLENDER = [1.0000, 0.2834, 0.9308]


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

    def add_wing(self, name: str, role: str, contour_xz: list[tuple[float, float]],
                 center_xz: tuple[float, float], y_base: float, half_thick: float,
                 sweep_y_fn, rect: AtlasRect, mirror_x: bool = False):
        """
        Plush pillowed convex moth-wing slab with clean planar non-overlapping front/back UVs.
        contour_xz: CCW loop in local +X wing plane (mirrored to -X if mirror_x=True).
        Front side maps to u in [0.02, 0.47], back side maps to u in [0.53, 0.98], v in [0.03, 0.97].
        """
        pts = list(contour_xz)
        n = len(pts)
        cx, cz = center_xz
        xs = [p[0] for p in pts]
        zs = [p[1] for p in pts]
        x_min, x_max = min(xs), max(xs)
        z_min, z_max = min(zs), max(zs)
        x_span = max(1e-4, x_max - x_min)
        z_span = max(1e-4, z_max - z_min)

        def to_world(px, pz, dy_local):
            wy = y_base + sweep_y_fn(px, pz) + dy_local
            wx = -px if mirror_x else px
            return Vector((wx, wy, pz))

        def uv_front(px, pz):
            nu = (px - x_min) / x_span
            nv = (pz - z_min) / z_span
            return (0.02 + 0.45 * nu, 0.03 + 0.94 * nv)

        def uv_back(px, pz):
            nu = (px - x_min) / x_span
            nv = (pz - z_min) / z_span
            return (0.53 + 0.45 * nu, 0.03 + 0.94 * nv)

        # Build vertices: 0=front center, 1=back center, front_mid[N], rim[N], back_mid[N]
        verts = [
            to_world(cx, cz, -half_thick),
            to_world(cx, cz, +half_thick),
        ]
        f_mid, rim, b_mid = [], [], []
        f_mid_uv, rim_uv_f, rim_uv_b, b_mid_uv = [], [], [], []
        alpha = 0.72  # shoulder ring for plush rounded rim & clean smooth normals!
        for px, pz in pts:
            mx = cx + alpha * (px - cx)
            mz = cz + alpha * (pz - cz)
            f_mid.append(len(verts)); verts.append(to_world(mx, mz, -half_thick * 0.78))
            rim.append(len(verts));   verts.append(to_world(px, pz, 0.0))
            b_mid.append(len(verts)); verts.append(to_world(mx, mz, +half_thick * 0.78))
            f_mid_uv.append(uv_front(mx, mz))
            rim_uv_f.append(uv_front(px, pz))
            rim_uv_b.append(uv_back(px, pz))
            b_mid_uv.append(uv_back(mx, mz))

        c_uv_f = uv_front(cx, cz)
        c_uv_b = uv_back(cx, cz)

        tris, uvs = [], []
        for i in range(n):
            inext = (i + 1) % n
            # Front cap fan
            tris.append((0, f_mid[i], f_mid[inext]))
            uvs.append((c_uv_f, f_mid_uv[i], f_mid_uv[inext]))
            # Front shoulder quad -> 2 tris
            tris.append((f_mid[i], rim[i], rim[inext]))
            uvs.append((f_mid_uv[i], rim_uv_f[i], rim_uv_f[inext]))
            tris.append((f_mid[i], rim[inext], f_mid[inext]))
            uvs.append((f_mid_uv[i], rim_uv_f[inext], f_mid_uv[inext]))
            # Back shoulder quad -> 2 tris
            tris.append((rim[i], b_mid[i], b_mid[inext]))
            uvs.append((rim_uv_b[i], b_mid_uv[i], b_mid_uv[inext]))
            tris.append((rim[i], b_mid[inext], rim[inext]))
            uvs.append((rim_uv_b[i], b_mid_uv[inext], rim_uv_b[inext]))
            # Back cap fan
            tris.append((1, b_mid[inext], b_mid[i]))
            uvs.append((c_uv_b, b_mid_uv[inext], b_mid_uv[i]))

        # Use smooth shading across plush domes; _add_shell auto-orients outward volume!
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   bump_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz, th=0.0, ph=0.0):
            rm = bump_fn(th, ph) if bump_fn is not None else 1.0
            return c + (R @ Vector((px * radius * sx * rm, py * radius * sy * rm, pz * radius * sz * rm)))

        verts = [xform(0.0, 0.0, 1.0, 0.0, 0.0), xform(0.0, 0.0, -1.0, 0.0, math.pi)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp, theta, phi))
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
                  fold_fn=None, z_wave_fn=None, cap_scale: float = 0.28):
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
                dz = z_wave_fn(theta, t) if z_wave_fn is not None else 0.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z + dz))))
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
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), bump_fn=None):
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
                rm = minor_r * (bump_fn(th, ph) if bump_fn is not None else 1.0)
                rr = major_r + rm * cp
                p = Vector((rr * ct * sx, rr * st * sy, rm * sp * sz))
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
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.50,
                 ref_up=None, end_tip_sharp: bool = False):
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
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.82))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.40), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if end_tip_sharp:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 1.40))
        else:
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.40), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.82))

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


# ---------------------------------------------------------------------------
# Build Lumi Velvet Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_lumi_velvet_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 14px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Upper Forewings (L & R) + Lower Hindwings (L & R) [high-res wing art!]
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Head/Face, Starry Eyes, Cream Bob Hair Crown & Locks, Fur Ruff, Antennae
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Cable-Knit Sweater, 2 Raised Sleeves, 2 Hands, Rust Scarf & Fringed Tails
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Pleated Espresso Velvet Skirt, Cream Knit Legs, Tall Laced Leather Boots
    # =========================================================================
    # --- TOP-LEFT: High-resolution plush velvet moth wings! ---
    r_wing_ul = reg(AtlasRect("wing_ul", "wing_upper", 0.010, 0.760, 0.244, 0.990))
    r_wing_ur = reg(AtlasRect("wing_ur", "wing_upper", 0.258, 0.760, 0.490, 0.990))
    r_wing_ll = reg(AtlasRect("wing_ll", "wing_lower", 0.010, 0.510, 0.244, 0.742))
    r_wing_lr = reg(AtlasRect("wing_lr", "wing_lower", 0.258, 0.510, 0.490, 0.742))

    # --- TOP-RIGHT: Head, Eyes, Fluffy Bob Hair, Moth-Fur Ruff & Feathery Antennae ---
    r_head = reg(AtlasRect("head", "moth_face", 0.510, 0.760, 0.742, 0.990))
    tr_grid = build_grid_rects("tr", "cream_hair", 9, cols=3, rows=3,
                               u0=0.754, v0=0.504, u1=0.996, v1=0.996, pad=0.007)
    tr_grid[0].name = "eye_l";      tr_grid[0].role = "star_eye"
    tr_grid[1].name = "eye_r";      tr_grid[1].role = "star_eye"
    tr_grid[2].name = "hair_crown"; tr_grid[2].role = "cream_hair"
    tr_grid[3].name = "hair_l0";    tr_grid[3].role = "cream_hair"
    tr_grid[4].name = "hair_r0";    tr_grid[4].role = "cream_hair"
    tr_grid[5].name = "hair_l1";    tr_grid[5].role = "cream_hair"
    tr_grid[6].name = "hair_r1";    tr_grid[6].role = "cream_hair"
    tr_grid[7].name = "ant_l";      tr_grid[7].role = "feather_ant"
    tr_grid[8].name = "ant_r";      tr_grid[8].role = "feather_ant"
    for r in tr_grid:
        atlas.append(r)
    r_ruff = reg(AtlasRect("fur_ruff", "moth_fur", 0.510, 0.510, 0.742, 0.742))

    # --- BOT-LEFT: Cable-Knit Sweater, Sleeves, Peeking Hands & Rust Knit Scarf ---
    r_sweater = reg(AtlasRect("sweater", "cable_sweater", 0.010, 0.258, 0.244, 0.490))
    bl_grid = build_grid_rects("bl", "cable_sweater", 7, cols=4, rows=2,
                               u0=0.004, v0=0.004, u1=0.496, v1=0.246, pad=0.007)
    bl_grid[0].name = "arm_l";        bl_grid[0].role = "cable_sleeve"
    bl_grid[1].name = "arm_r";        bl_grid[1].role = "cable_sleeve"
    bl_grid[2].name = "hand_l";       bl_grid[2].role = "warm_skin"
    bl_grid[3].name = "hand_r";       bl_grid[3].role = "warm_skin"
    bl_grid[4].name = "scarf_wrap";   bl_grid[4].role = "rust_scarf"
    bl_grid[5].name = "scarf_tail_0"; bl_grid[5].role = "rust_scarf_tail"
    bl_grid[6].name = "scarf_tail_1"; bl_grid[6].role = "rust_scarf_tail"
    for r in bl_grid:
        atlas.append(r)
    r_skirt = reg(AtlasRect("skirt", "velvet_skirt", 0.258, 0.258, 0.490, 0.490))

    # --- BOT-RIGHT: Cream Ribbed Legs & Tall Laced Chocolate Leather Boots ---
    br_grid = build_grid_rects("br", "cream_tights", 6, cols=3, rows=2,
                               u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.007)
    br_grid[0].name = "leg_l";  br_grid[0].role = "cream_tights"
    br_grid[1].name = "leg_r";  br_grid[1].role = "cream_tights"
    br_grid[2].name = "boot_l"; br_grid[2].role = "laced_boot"
    br_grid[3].name = "boot_r"; br_grid[3].role = "laced_boot"
    br_grid[4].name = "foot_l"; br_grid[4].role = "leather_foot"
    br_grid[5].name = "foot_r"; br_grid[5].role = "leather_foot"
    for r in br_grid:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. FOUR EXPANSIVE PLUSH VELVET MOTH WINGS (EYESPOTS & MINT TARGET RINGS!)
    # =========================================================================
    # Broad plush upper forewing contour in +X half-plane (generously frames eyespot + 3 fine mint rings!)
    upper_wing_xz = [
        (0.036, 0.620),  # anchored deeply into back/shoulder blade!
        (0.115, 0.688),
        (0.228, 0.785),
        (0.358, 0.868),
        (0.464, 0.902),  # grand sweeping upper forewing apex!
        (0.506, 0.872),
        (0.494, 0.795),  # plush broad outer wing curve
        (0.462, 0.708),
        (0.415, 0.625),
        (0.332, 0.576),
        (0.205, 0.568),
        (0.088, 0.580),
    ]
    def upper_sweep(px, pz):
        return 0.068 * ((px / 0.50) ** 1.35) - 0.015 * ((pz - 0.72) / 0.18)

    mb.add_wing("wing_ur", "wing_upper", upper_wing_xz, (0.285, 0.728),
                y_base=0.048, half_thick=0.016, sweep_y_fn=upper_sweep, rect=r_wing_ur, mirror_x=False)
    mb.add_wing("wing_ul", "wing_upper", upper_wing_xz, (0.285, 0.728),
                y_base=0.048, half_thick=0.016, sweep_y_fn=upper_sweep, rect=r_wing_ul, mirror_x=True)

    # Lower Hindwing contour in +X half-plane (sweeping downward with graceful swallowtail tip!)
    lower_wing_xz = [
        (0.045, 0.595),  # anchored cleanly into mid-back!
        (0.185, 0.598),
        (0.312, 0.565),
        (0.398, 0.492),
        (0.422, 0.410),
        (0.382, 0.345),
        (0.340, 0.288),  # delicate tapered lower hindwing point!
        (0.285, 0.338),
        (0.195, 0.415),
        (0.105, 0.502),
    ]
    def lower_sweep(px, pz):
        return 0.075 * ((px / 0.42) ** 1.25) + 0.012

    mb.add_wing("wing_lr", "wing_lower", lower_wing_xz, (0.245, 0.465),
                y_base=0.056, half_thick=0.015, sweep_y_fn=lower_sweep, rect=r_wing_lr, mirror_x=False)
    mb.add_wing("wing_ll", "wing_lower", lower_wing_xz, (0.245, 0.465),
                y_base=0.056, half_thick=0.015, sweep_y_fn=lower_sweep, rect=r_wing_ll, mirror_x=True)

    # =========================================================================
    # 2. ADORABLE MOTH-GIRL HEAD, GLOSSY STARRY EYES, BOB HAIR, RUFF & ANTENNAE
    # =========================================================================
    head_prof = [
        (-0.072, 0.044, 0.046, 0.000, -0.006),  # soft chin tucked toward hands
        (-0.042, 0.072, 0.072, 0.000, -0.004),  # rosy plump cheeks!
        (-0.004, 0.088, 0.086, 0.000,  0.000),  # wide adorable face
        ( 0.036, 0.086, 0.085, 0.000,  0.002),  # temples
        ( 0.072, 0.068, 0.068, 0.000,  0.004),  # crown
    ]
    mb.add_lathe("head", "moth_face", head_prof, segs=14, rect=r_head,
                 center=(0.014, -0.010, 0.772), rot_euler=(0.04, -0.10, -0.10), cap_scale=0.32)

    # Huge glossy obsidian-black starry moth eyes nestled flush into front face (-Y)!
    mb.add_sphere("eye_l", "star_eye", (-0.022, -0.086, 0.772), radius=0.031,
                  segs=8, rings=4, rect=tr_grid[0], scale_xyz=(1.16, 0.46, 0.84), rot_euler=(0.04, -0.14, -0.22))
    mb.add_sphere("eye_r", "star_eye", ( 0.052, -0.080, 0.778), radius=0.030,
                  segs=8, rings=4, rect=tr_grid[1], scale_xyz=(1.14, 0.46, 0.84), rot_euler=(0.04, -0.04,  0.14))

    # Fluffy wavy cream-blonde bob hair crown + sweeping bangs & cheek curls!
    mb.add_sphere("hair_crown", "cream_hair", (0.014, 0.008, 0.795), radius=0.102,
                  segs=10, rings=5, rect=tr_grid[2], scale_xyz=(1.08, 1.00, 0.92),
                  rot_euler=(0.04, -0.08, -0.08),
                  bump_fn=lambda th, ph: 1.0 + 0.055 * math.sin(6.0 * th + 2.0 * ph) * math.sin(ph))

    # Left & Right wavy parted forehead bangs + flicked wavy bob cheek curls!
    mb.add_tube("hair_l0", "cream_hair",
                [(0.012, -0.032, 0.862), (-0.048, -0.036, 0.825), (-0.094, -0.022, 0.776), (-0.122, -0.010, 0.752)],
                [0.032, 0.033, 0.026, 0.014], segs=5, rect=tr_grid[3], scale_ab=(1.12, 0.80), end_tip_sharp=False)
    mb.add_tube("hair_r0", "cream_hair",
                [(0.024, -0.028, 0.864), ( 0.080, -0.026, 0.826), ( 0.114, -0.008, 0.778), ( 0.132,  0.006, 0.756)],
                [0.030, 0.031, 0.024, 0.013], segs=5, rect=tr_grid[4], scale_ab=(1.12, 0.80), end_tip_sharp=False)
    mb.add_tube("hair_l1", "cream_hair",
                [(-0.048, 0.018, 0.835), (-0.096, 0.016, 0.780), (-0.118, 0.014, 0.728)],
                [0.034, 0.032, 0.019], segs=5, rect=tr_grid[5], scale_ab=(1.12, 0.82), end_tip_sharp=False)
    mb.add_tube("hair_r1", "cream_hair",
                [( 0.072, 0.022, 0.832), ( 0.108, 0.022, 0.778), ( 0.122, 0.020, 0.728)],
                [0.032, 0.030, 0.018], segs=5, rect=tr_grid[6], scale_ab=(1.12, 0.82), end_tip_sharp=False)

    # Fluffy plush cream moth-fur neck collar ruff framing her cheeks & scarf!
    mb.add_torus("fur_ruff", "moth_fur", (0.008, 0.002, 0.692),
                 major_r=0.096, minor_r=0.036, segs_u=12, segs_v=5, rect=r_ruff,
                 rot_euler=(0.06, -0.06, 0.0), scale_xyz=(1.12, 0.92, 0.95),
                 bump_fn=lambda th, ph: 1.0 + 0.14 * math.sin(9.0 * th + 2.0 * ph))

    # Two lush, broad sweeping feathery cream-tan pectinate moth antennae plumes!
    mb.add_tube("ant_l", "feather_ant",
                [(-0.016, -0.024, 0.848), (-0.064, -0.022, 0.910), (-0.142, -0.012, 0.942), (-0.222, 0.002, 0.924), (-0.268, 0.012, 0.884)],
                [0.012, 0.030, 0.042, 0.034, 0.013], segs=5, rect=tr_grid[7],
                scale_ab=(0.45, 1.55), ref_up=(0.0, 1.0, 0.0), end_tip_sharp=True)
    mb.add_tube("ant_r", "feather_ant",
                [( 0.044, -0.022, 0.854), ( 0.090, -0.018, 0.914), ( 0.158, -0.008, 0.942), ( 0.214, 0.004, 0.920), ( 0.242, 0.012, 0.882)],
                [0.012, 0.030, 0.040, 0.032, 0.012], segs=5, rect=tr_grid[8],
                scale_ab=(0.45, 1.55), ref_up=(0.0, 1.0, 0.0), end_tip_sharp=True)

    # =========================================================================
    # 3. COZY CABLE-KNIT SWEATER, SHY TUCKED ARMS/HANDS & BURNT-RUST SCARF
    # =========================================================================
    sweater_prof = [
        (0.432, 0.114, 0.086, -0.006,  0.002),  # ribbed sweater bottom band
        (0.478, 0.118, 0.092, -0.004,  0.000),  # cozy slouchy oversized torso fullness!
        (0.555, 0.112, 0.088,  0.000,  0.002),  # mid chest
        (0.638, 0.106, 0.082,  0.004,  0.004),  # cozy knit shoulders
        (0.695, 0.072, 0.062,  0.006,  0.004),  # neck join inside scarf/ruff
    ]
    mb.add_lathe("sweater", "cable_sweater", sweater_prof, segs=12, rect=r_sweater,
                 fold_fn=lambda th, t: 1.0 + 0.028 * math.sin(6.0 * th), cap_scale=0.22)

    # Two chunky cable-knit sweater sleeves raised shyly in front of chest toward chin!
    mb.add_tube("arm_l", "cable_sleeve",
                [(-0.088, 0.006, 0.648), (-0.096, -0.046, 0.560), (-0.040, -0.092, 0.578), (0.002, -0.092, 0.656)],
                [0.035, 0.031, 0.031, 0.035], segs=6, rect=bl_grid[0])
    mb.add_tube("arm_r", "cable_sleeve",
                [( 0.096, 0.010, 0.652), ( 0.120, -0.036, 0.566), ( 0.094, -0.088, 0.584), (0.060, -0.084, 0.666)],
                [0.034, 0.030, 0.030, 0.034], segs=6, rect=bl_grid[1])

    # Tiny cute peeking hands tucked shyly right under her chin!
    mb.add_sphere("hand_l", "warm_skin", (0.010, -0.092, 0.694), radius=0.024,
                  segs=6, rings=4, rect=bl_grid[2], scale_xyz=(1.15, 0.85, 0.90))
    mb.add_sphere("hand_r", "warm_skin", (0.056, -0.084, 0.700), radius=0.023,
                  segs=6, rings=4, rect=bl_grid[3], scale_xyz=(1.15, 0.85, 0.90))

    # Burnt-Rust Knit Scarf wrapped snugly around neck + two fuller fringed hanging tails on viewer's right (+X)!
    mb.add_torus("scarf_wrap", "rust_scarf", (0.006, -0.006, 0.668),
                 major_r=0.095, minor_r=0.029, segs_u=12, segs_v=5, rect=bl_grid[4],
                 rot_euler=(0.08, -0.06, 0.0), scale_xyz=(1.08, 0.92, 1.05))
    mb.add_tube("scarf_tail_0", "rust_scarf_tail",
                [(0.088, -0.012, 0.658), (0.130, -0.030, 0.580), (0.150, -0.040, 0.500), (0.160, -0.038, 0.422)],
                [0.030, 0.033, 0.036, 0.039], segs=5, rect=bl_grid[5], scale_ab=(0.48, 1.48))
    mb.add_tube("scarf_tail_1", "rust_scarf_tail",
                [(0.095,  0.010, 0.652), (0.148,  0.000, 0.566), (0.184, -0.010, 0.490), (0.202, -0.010, 0.428)],
                [0.026, 0.029, 0.032, 0.035], segs=5, rect=bl_grid[6], scale_ab=(0.48, 1.42))

    # =========================================================================
    # 4. PLEATED DARK-ESPRESSO VELVET SKIRT, CREAM TIGHTS & TALL LACED BOOTS
    # =========================================================================
    skirt_prof = [
        (0.288, 0.162, 0.128, -0.022,  0.004),  # wide flared pleated velvet hem!
        (0.352, 0.140, 0.110, -0.016,  0.004),  # mid skirt drapery
        (0.422, 0.116, 0.090, -0.010,  0.002),  # tucked cleanly under ribbed sweater hem!
        (0.468, 0.096, 0.076, -0.006,  0.002),
    ]
    mb.add_lathe("skirt", "velvet_skirt", skirt_prof, segs=16, rect=r_skirt,
                 fold_fn=lambda th, t: 1.0 + 0.088 * math.sin(8.0 * th + 0.3) * (1.0 - 0.65 * t),
                 z_wave_fn=lambda th, t: 0.010 * math.sin(8.0 * th) * (1.0 - t),
                 cap_scale=0.18)

    # Cream ribbed knit legs in a sweet shy stance!
    mb.add_tube("leg_l", "cream_tights",
                [(-0.052, 0.002, 0.345), (-0.068, -0.014, 0.278), (-0.088, -0.008, 0.215)],
                [0.038, 0.034, 0.030], segs=7, rect=br_grid[0])
    mb.add_tube("leg_r", "cream_tights",
                [( 0.005, 0.006, 0.342), (-0.006, -0.010, 0.275), (-0.004, -0.004, 0.215)],
                [0.037, 0.033, 0.029], segs=7, rect=br_grid[1])

    # Tall laced chocolate-brown leather boots + rounded stitched boot toes grounded at Z = 0.0!
    mb.add_tube("boot_l", "laced_boot",
                [(-0.088, -0.008, 0.232), (-0.082, -0.004, 0.168), (-0.072, 0.002, 0.105), (-0.065, 0.004, 0.042)],
                [0.036, 0.030, 0.027, 0.028], segs=7, rect=br_grid[2])
    mb.add_tube("foot_l", "leather_foot",
                [(-0.068,  0.014, 0.034), (-0.054, -0.024, 0.028), (-0.036, -0.056, 0.026)],
                [0.028, 0.029, 0.022], segs=6, rect=br_grid[4], scale_ab=(1.0, 0.85))

    mb.add_tube("boot_r", "laced_boot",
                [(-0.004, -0.004, 0.230), ( 0.008,  0.002, 0.168), ( 0.014, 0.006, 0.106), ( 0.008, 0.008, 0.044)],
                [0.035, 0.029, 0.026, 0.027], segs=7, rect=br_grid[3])
    mb.add_tube("foot_r", "leather_foot",
                [( 0.008,  0.016, 0.036), ( 0.002, -0.020, 0.030), (-0.006, -0.052, 0.028)],
                [0.027, 0.028, 0.021], segs=6, rect=br_grid[5], scale_ab=(1.0, 0.85))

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
# Procedural 1024x1024 Bespoke PBR Textures (Velvet Wings, Cable Knit, Leather)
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


def fbm_2d(h, w, freqs=((5, 5), (14, 14), (28, 28)), weights=(0.54, 0.30, 0.16), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.38, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.78, dtype=np.float32)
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

    # Signature Lumi Velvet palette (matched closely to lumi_velvet.jpg!)
    wing_rust_hi = np.array([0.56, 0.21, 0.10], dtype=np.float32)   # Plush rust-sienna velvet wing fur
    wing_rust_lo = np.array([0.22, 0.07, 0.04], dtype=np.float32)   # Deep mahogany wing shadow
    wing_cream = np.array([0.86, 0.74, 0.59], dtype=np.float32)     # Soft cream scalloped velvet rim & halo
    teal_glow = np.array([0.04, 0.72, 0.58], dtype=np.float32)      # Luminous emerald-teal velvet eyespot
    mint_ring = np.array([0.08, 0.92, 0.66], dtype=np.float32)      # Crisp glowing mint-teal target rings!
    spot_dark = np.array([0.05, 0.08, 0.07], dtype=np.float32)      # Dark charcoal-velvet eyespot ring
    cream_hair_hi = np.array([0.86, 0.75, 0.62], dtype=np.float32)  # Warm cream-champagne bob hair
    cream_hair_lo = np.array([0.52, 0.40, 0.30], dtype=np.float32)
    skin_hi = np.array([0.92, 0.80, 0.71], dtype=np.float32)        # Soft ivory-peach moth complexion
    skin_lo = np.array([0.74, 0.56, 0.48], dtype=np.float32)
    oat_hi = np.array([0.76, 0.61, 0.44], dtype=np.float32)         # Cozy oatmeal cable-knit sweater
    oat_lo = np.array([0.42, 0.30, 0.19], dtype=np.float32)
    scarf_hi = np.array([0.56, 0.19, 0.09], dtype=np.float32)       # Burnt-rust knit scarf
    scarf_lo = np.array([0.26, 0.07, 0.03], dtype=np.float32)
    skirt_hi = np.array([0.32, 0.14, 0.08], dtype=np.float32)       # Deep espresso-velvet pleated skirt
    skirt_lo = np.array([0.12, 0.04, 0.025], dtype=np.float32)
    boot_hi = np.array([0.34, 0.19, 0.12], dtype=np.float32)        # Burnished chocolate leather boots
    boot_lo = np.array([0.13, 0.07, 0.04], dtype=np.float32)
    tights_hi = np.array([0.82, 0.72, 0.58], dtype=np.float32)      # Warm cream ribbed knit tights
    tights_lo = np.array([0.60, 0.49, 0.38], dtype=np.float32)

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((5, 5), (14, 14), (28, 28)), (0.54, 0.30, 0.16), seed=710 + idx * 17)

        if r.role in ("wing_upper", "wing_lower"):
            # Both front (u in [0.02,0.47]) and back (u in [0.53,0.98]) map cleanly to local planar wing coords (wu, wv)!
            is_back = (u >= 0.50)
            wu = np.where(is_back, (u - 0.53) / 0.45, (u - 0.02) / 0.45)
            wu = np.clip(wu, 0.0, 1.0)
            wv = np.clip((v - 0.03) / 0.94, 0.0, 1.0)

            # Radial plush moth fur grain radiating outward from wing root (wu=0, wv=0.35)!
            ang = np.arctan2(wv - 0.35, wu + 0.08)
            fur = 0.5 + 0.5 * np.sin(ang * 44.0 + n_org * 5.0)
            base_rust = wing_rust_lo * (1.0 - (0.30 + 0.70 * fur * (0.65 + 0.35 * n_org))[..., None]) + wing_rust_hi * (0.30 + 0.70 * fur * (0.65 + 0.35 * n_org))[..., None]
            # Darken wing base near body slightly for natural depth
            root_sh = smoothstep(0.0, 0.25, wu)
            col = base_rust * (0.72 + 0.28 * root_sh[..., None])

            # Soft scalloped cream-beige velvet outer wing border!
            if r.role == "wing_upper":
                edge_d = np.maximum(smoothstep(0.80, 0.96, wu + 0.03 * np.sin(wv * 22.0)),
                                    (1.0 - smoothstep(0.05, 0.17, wv)) * smoothstep(0.35, 0.65, wu))
                # Upper wing eyespot centered cleanly inside the plush rust field!
                eu, ev = 0.54, 0.54
                rad_spot = np.sqrt(((wu - eu) / 0.17) ** 2 + ((wv - ev) / 0.21) ** 2)
                rad_ring = np.sqrt(((wu - eu) / 0.29) ** 2 + ((wv - ev) / 0.34) ** 2)
            else:
                edge_d = np.maximum(smoothstep(0.72, 0.92, wu + 0.03 * np.sin(wv * 18.0)),
                                    (1.0 - smoothstep(0.08, 0.25, wv)))
                eu, ev = 0.54, 0.50
                rad_spot = np.sqrt(((wu - eu) / 0.17) ** 2 + ((wv - ev) / 0.20) ** 2)
                rad_ring = np.full_like(rad_spot, 9.0)

            col = col * (1.0 - edge_d[..., None]) + wing_cream * (0.86 + 0.14 * fur[..., None]) * edge_d[..., None]

            # Iconic Eyespot: Outer Cream Halo -> Dark Charcoal Ring -> Glowing Emerald-Teal Velvet Core!
            cream_halo = (1.0 - smoothstep(0.68, 0.92, rad_spot))
            dark_ring = (1.0 - smoothstep(0.46, 0.66, rad_spot))
            teal_core = (1.0 - smoothstep(0.16, 0.44, rad_spot))
            col = col * (1.0 - cream_halo[..., None]) + wing_cream * cream_halo[..., None]
            col = col * (1.0 - dark_ring[..., None]) + spot_dark * dark_ring[..., None]
            col = col * (1.0 - teal_core[..., None]) + teal_glow * (0.85 + 0.25 * fur[..., None]) * teal_core[..., None]

            em_wing = teal_glow * (0.55 * teal_core[..., None])

            # Iconic Delicate Luminous Mint-Teal Concentric Target Rings on Upper Forewings (3 razor-crisp fine rings!)
            if r.role == "wing_upper":
                r1 = np.exp(-((rad_ring - 0.55) / 0.013) ** 2)
                r2 = np.exp(-((rad_ring - 0.74) / 0.013) ** 2)
                r3 = np.exp(-((rad_ring - 0.93) / 0.014) ** 2)
                rings_m = np.clip(r1 + r2 + r3, 0.0, 1.0)
                col = col * (1.0 - rings_m[..., None]) + mint_ring * rings_m[..., None]
                em_wing = np.clip(em_wing + mint_ring * (0.85 * rings_m[..., None]), 0.0, 1.0)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.88 - 0.14 * teal_core
            ao[y0:y1, x0:x1] = 0.76 + 0.24 * fur
            height[y0:y1, x0:x1] = 0.42 + 0.24 * fur + 0.08 * cream_halo
            emissive[y0:y1, x0:x1] = np.clip(em_wing, 0.0, 1.0)

        elif r.role == "moth_face":
            # Soft warm ivory-peach complexion + rosy cheek blush + dark winged lashes + cute cat/moth smile!
            col = skin_lo * (0.18 * (1.0 - n_org[..., None])) + skin_hi * (0.84 + 0.16 * n_org[..., None])
            # Rosy pink cheek blush
            bl_l = np.exp(-(((u - 0.41) / 0.062) ** 2 + ((v - 0.39) / 0.052) ** 2))
            bl_r = np.exp(-(((u - 0.59) / 0.062) ** 2 + ((v - 0.39) / 0.052) ** 2))
            blush = np.clip(bl_l + bl_r, 0.0, 1.0)
            col = col * (1.0 - 0.44 * blush[..., None]) + np.array([0.88, 0.40, 0.44], dtype=np.float32) * (0.44 * blush[..., None])

            # Bold dark eyelashes & soft arched brows framing huge starry eyes
            lash_l = np.exp(-(((u - 0.425) / 0.064) ** 2 + ((v - 0.555) / 0.028) ** 2))
            lash_r = np.exp(-(((u - 0.575) / 0.064) ** 2 + ((v - 0.555) / 0.028) ** 2))
            brow_l = np.exp(-(((u - 0.435) / 0.042) ** 2 + ((v - 0.675) / 0.012) ** 2))
            brow_r = np.exp(-(((u - 0.565) / 0.042) ** 2 + ((v - 0.675) / 0.012) ** 2))
            dark_f = np.clip(lash_l + lash_r + 0.55 * (brow_l + brow_r), 0.0, 1.0)
            col = col * (1.0 - 0.90 * dark_f[..., None]) + np.array([0.06, 0.04, 0.04], dtype=np.float32) * (0.90 * dark_f[..., None])

            # Cute dainty moth/cat smile & soft peach nose dot
            nose = np.exp(-(((u - 0.50) / 0.015) ** 2 + ((v - 0.445) / 0.012) ** 2))
            smile = np.exp(-(((u - 0.50) / 0.036) ** 2 + ((v - 0.375) / 0.008) ** 2))
            col = col * (1.0 - 0.45 * nose[..., None]) + np.array([0.74, 0.44, 0.40], dtype=np.float32) * (0.45 * nose[..., None])
            col = col * (1.0 - 0.68 * smile[..., None]) + np.array([0.48, 0.22, 0.22], dtype=np.float32) * (0.68 * smile[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.54
            ao[y0:y1, x0:x1] = 0.92 + 0.08 * n_org
            height[y0:y1, x0:x1] = 0.50 + 0.03 * n_org

        elif r.role == "star_eye":
            # Glossy obsidian-black moth eye with a crisp delicate glowing white 4-point star sparkle!
            du = (u - 0.50) / 0.14
            dv = (v - 0.50) / 0.24
            star4 = np.exp(-((np.abs(du) / 0.10) ** 2 + (np.abs(dv) / 0.34) ** 2)) + np.exp(-((np.abs(du) / 0.34) ** 2 + (np.abs(dv) / 0.10) ** 2))
            star4 = np.clip(star4, 0.0, 1.0)
            glint = np.exp(-(((du + 0.42) / 0.12) ** 2 + ((dv - 0.34) / 0.14) ** 2))
            bright = np.clip(star4 + 0.55 * glint, 0.0, 1.0)

            col = np.array([0.025, 0.025, 0.035], dtype=np.float32) * (1.0 - bright[..., None]) + np.array([0.99, 0.99, 1.0], dtype=np.float32) * bright[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.06
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.55
            emissive[y0:y1, x0:x1] = np.clip(np.array([0.95, 0.98, 1.0], dtype=np.float32) * (0.72 * star4[..., None]), 0.0, 1.0)

        elif r.role in ("cream_hair", "moth_fur"):
            # Soft silky cream-champagne wavy bob hair & fluffy velvet moth collar fur!
            freq_u = 28.0 if r.role == "cream_hair" else 42.0
            strands = 0.5 + 0.5 * np.sin((u * freq_u + v * 6.0) * math.pi + n_org * 3.2)
            t_h = np.clip(0.28 + 0.52 * strands + 0.24 * (n_org - 0.5), 0.0, 1.0)
            col = cream_hair_lo * (1.0 - t_h[..., None]) + cream_hair_hi * t_h[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.62 if r.role == "cream_hair" else 0.90
            ao[y0:y1, x0:x1] = 0.72 + 0.28 * strands
            height[y0:y1, x0:x1] = 0.36 + 0.34 * strands

        elif r.role == "feather_ant":
            # Lush bright creamy-ivory pectinate moth antennae with warm cinnamon-brown central rachis & fine feather barbs!
            spine = np.exp(-(((u - 0.25) / 0.055) ** 2)) + np.exp(-(((u - 0.75) / 0.055) ** 2))
            spine = np.clip(spine, 0.0, 1.0)
            barbs = 0.5 + 0.5 * np.sin((v * 58.0 - np.abs(u - 0.50) * 16.0) * math.pi)
            col = cream_hair_lo * (0.20 * (1.0 - barbs[..., None])) + np.array([0.93, 0.85, 0.72], dtype=np.float32) * (0.82 + 0.18 * barbs[..., None])
            col = col * (1.0 - 0.72 * spine[..., None]) + wing_rust_hi * (0.72 * spine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84
            ao[y0:y1, x0:x1] = 0.72 + 0.28 * barbs
            height[y0:y1, x0:x1] = 0.36 + 0.36 * barbs + 0.14 * spine

        elif r.role in ("cable_sweater", "cable_sleeve"):
            # Authentic vertical braided oatmeal cable-knit wool sweater with ribbed bottom/cuff band!
            # Vertical cable-knit braid columns separated by recessed purl channels!
            col_w = 0.5 + 0.5 * np.cos(u * 12.0 * math.pi)
            braid_phase = np.sin(v * 20.0 * math.pi)
            braid = 0.5 + 0.5 * np.sin(u * 24.0 * math.pi + 1.15 * braid_phase)
            rib = 0.5 + 0.5 * np.sin(u * 32.0 * math.pi)
            cable = np.clip(0.30 * rib + 0.70 * col_w * braid, 0.0, 1.0)
            is_rib_band = (1.0 - smoothstep(0.14, 0.20, v)) if r.role == "cable_sweater" else smoothstep(0.76, 0.84, v)
            knit = cable * (1.0 - is_rib_band) + rib * is_rib_band
            stitch = 0.5 + 0.5 * np.sin(v * 64.0 * math.pi)
            t_k = np.clip(0.24 + 0.56 * knit + 0.12 * stitch + 0.12 * (n_org - 0.5), 0.0, 1.0)
            col = oat_lo * (1.0 - t_k[..., None]) + oat_hi * t_k[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.90
            ao[y0:y1, x0:x1] = 0.54 + 0.46 * knit
            height[y0:y1, x0:x1] = 0.24 + 0.54 * knit + 0.12 * stitch

        elif r.role == "warm_skin":
            col = skin_lo * (0.22 * (1.0 - n_org[..., None])) + skin_hi * (0.82 + 0.18 * n_org[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.56
            ao[y0:y1, x0:x1] = 0.90 + 0.10 * n_org
            height[y0:y1, x0:x1] = 0.50

        elif r.role in ("rust_scarf", "rust_scarf_tail"):
            # Cozy burnt-rust knit wool scarf + vertical ribbed fringe tassels at bottom of tails (v > 0.76)!
            rib = 0.5 + 0.5 * np.sin(u * 28.0 * math.pi + n_org * 1.6)
            knit = 0.5 + 0.5 * np.sin(v * 38.0 * math.pi)
            t_s = np.clip(0.26 + 0.48 * rib + 0.18 * knit + 0.14 * (n_org - 0.5), 0.0, 1.0)
            col = scarf_lo * (1.0 - t_s[..., None]) + scarf_hi * t_s[..., None]
            if r.role == "rust_scarf_tail":
                fringe = smoothstep(0.76, 0.82, v) * (0.5 + 0.5 * np.sin(u * 42.0 * math.pi))
                col *= (1.0 - 0.42 * fringe[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.90
            ao[y0:y1, x0:x1] = 0.62 + 0.38 * rib
            height[y0:y1, x0:x1] = 0.32 + 0.42 * rib + 0.14 * knit

        elif r.role == "velvet_skirt":
            # Deep cocoa-espresso pleated velvet skirt aligned with 8 sculpted pleats!
            pleats = 0.5 + 0.5 * np.sin(u * 16.0 * math.pi + 0.3)
            velvet = 0.5 + 0.5 * np.sin(v * 64.0 * math.pi + n_org * 2.0)
            t_v = np.clip(0.16 + 0.66 * pleats + 0.12 * velvet + 0.12 * (n_org - 0.5), 0.0, 1.0)
            col = skirt_lo * (1.0 - t_v[..., None]) + skirt_hi * (1.12 * t_v[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.86 - 0.12 * pleats
            ao[y0:y1, x0:x1] = 0.44 + 0.56 * pleats
            height[y0:y1, x0:x1] = 0.28 + 0.48 * pleats + 0.08 * velvet

        elif r.role == "cream_tights":
            rib = 0.5 + 0.5 * np.sin(u * 32.0 * math.pi)
            col = tights_lo * (0.28 * (1.0 - rib[..., None])) + tights_hi * (0.76 + 0.24 * rib[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.86
            ao[y0:y1, x0:x1] = 0.80 + 0.20 * rib
            height[y0:y1, x0:x1] = 0.44 + 0.16 * rib

        elif r.role in ("laced_boot", "leather_foot"):
            # Vintage burnished chocolate-brown leather boots with crisp front criss-cross laces & brass eyelets!
            col = boot_lo * (0.35 * (1.0 - n_org[..., None])) + boot_hi * (0.70 + 0.30 * n_org[..., None])
            lace_m = np.zeros_like(u)
            if r.role == "laced_boot":
                # Front of boot tube: crisp criss-cross leather laces along center strip!
                in_strip = np.exp(-((u - 0.50) / 0.12) ** 2) * smoothstep(0.08, 0.14, v) * (1.0 - smoothstep(0.86, 0.94, v))
                criss = np.maximum(
                    np.exp(-((np.sin((u * 14.0 + v * 22.0) * math.pi)) / 0.22) ** 2),
                    np.exp(-((np.sin((u * 14.0 - v * 22.0) * math.pi)) / 0.22) ** 2),
                )
                lace_m = in_strip * criss
                # Darker tongue recess behind laces
                col *= (1.0 - 0.45 * in_strip[..., None])
                col = col * (1.0 - 0.85 * lace_m[..., None]) + np.array([0.54, 0.32, 0.17], dtype=np.float32) * (0.85 * lace_m[..., None])
            else:
                # Stitched leather toe cap & dark boot sole line
                sole = 1.0 - smoothstep(0.18, 0.28, v)
                col *= (1.0 - 0.45 * sole[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.42 + 0.14 * n_org + 0.22 * lace_m
            ao[y0:y1, x0:x1] = 0.80 + 0.20 * n_org
            height[y0:y1, x0:x1] = 0.48 + 0.10 * n_org + 0.22 * lace_m

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.8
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
# Build Single OPAQUE PBR Material (M_LumiVelvet)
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
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25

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

    world = bpy.data.worlds.new("Lumi_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.47, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 180.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (1.0, 0.96, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.98, 0.96, 0.90))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="lumi_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.47))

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

    im_3q = render_view("matched_3q", (-0.28, -1.84, 0.56), (0.0, 0.0, 0.47), lens=50.0)
    im_front = render_view("front", (0.0, -1.90, 0.47), (0.0, 0.0, 0.47), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.60), (0.0, 0.0, 0.47), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, f"Could not find original {MODEL_ID} in attic.glb"

    bpy.context.view_layer.update()
    pts = [orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    orig_obj.parent = None
    orig_obj.matrix_world = Matrix.Identity(4)
    for v, p in zip(orig_obj.data.vertices, pts):
        v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
    orig_obj.data.update()
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    add_area_light("Shelf_Key",  (-0.5, -1.7, 1.65), (0.0, 0.0, 0.95), 145.0, 1.4, (1.0, 0.98, 0.95))
    add_area_light("Shelf_Fill", ( 1.4, -1.5, 1.35), (0.0, 0.0, 0.95),  90.0, 1.5, (0.94, 0.96, 1.0))
    add_area_light("Shelf_Top",  ( 0.0, -0.3, 1.72), (0.0, 0.0, 0.90),  75.0, 1.6, (1.0, 0.97, 0.92))

    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # 3. Compose 2x5 Proof Sheet (Color Top Row, Rec.709 Luma Bottom Row)
    PAD = 12
    HEADER_H = 74
    LABEL_H = 30
    SIDE_W = 36
    cols = 5
    W_ALL = SIDE_W + cols * PANEL + (cols + 1) * PAD
    H_ALL = HEADER_H + 2 * (LABEL_H + PANEL + PAD) + PAD

    sheet = Image.new("RGB", (W_ALL, H_ALL), (28, 22, 20))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_ATTIC_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(38, 28, 24))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(38, 212, 162), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 242, 232), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(206, 198, 186), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (26, 146, 114) if not is_luma else (92, 92, 100)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(250, 246, 240, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(50, 38, 32))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(246, 236, 224), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(102, 82, 70), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(24, 18, 16), outline=(38, 212, 162), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(250, 244, 236), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_lumi_velvet_mesh()
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=False,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_lights=False,
        export_cameras=False,
    )
    print(f"Exported GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    # Run all 3 mandatory validators
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    print("=== check-sculpt.mjs ===")
    print(cs.stdout.strip())
    if cs.returncode != 0:
        print(cs.stderr, file=sys.stderr)
        sys.exit(cs.returncode)

    cv = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True)
    print("=== check-vendor-mesh.mjs ===")
    print(cv.stdout.strip())
    if cv.returncode != 0:
        print(cv.stderr, file=sys.stderr)
        sys.exit(cv.returncode)

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True,
    )
    print("=== neon_preflight.py ===")
    print(pf.stdout.strip())
    if pf.stderr.strip():
        print(pf.stderr.strip(), file=sys.stderr)
    raw_json = pf.stdout[pf.stdout.index("{"):]
    preflight_data = json.loads(raw_json)
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Write metrics.json from re-imported GLB metrics
    tri_count = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": glb_path.stat().st_size,
        "check_sculpt_mjs": {
            "exit_code": cs.returncode,
            "stdout": [line for line in cs.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv.returncode,
            "stdout": [line for line in cv.stdout.strip().splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_attic_triangles": ORIGINAL_ATTIC_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round(100.0 * (1.0 - tri_count / ORIGINAL_ATTIC_TRIS), 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_data.get("all_passed", False):
        print("ERROR: neon_preflight.py failed one or more checks!", file=sys.stderr)
        sys.exit(2)

    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
