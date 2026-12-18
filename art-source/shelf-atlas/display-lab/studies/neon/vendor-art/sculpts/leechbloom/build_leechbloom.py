#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Leechbloom (leechbloom, Gallery #236, Thimble)
Carnivorous botanical-horror leech-flower with 7 veined pale-flesh & bruised-plum
pointed curved petals radiating around a thick puckered mulberry-plum maw collar,
12 gleaming honey-gold inward-curving conical leech teeth ringing a deep black
throat funnel, a gnarled S-curved veined fleshy stalk, and 6 arching spider-like
veined tendril-roots grounded on the shelf.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for leechbloom:
  - Target budget: ~1,400–2,200 tris (crisp organic replacement vs 1,331 raw tris in attic.glb)
  - 1 OPAQUE PBR material (M_Leechbloom), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "leechbloom"
  - Extras: {"model": "leechbloom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/leechbloom"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/leechbloom.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "leechbloom"
DISPLAY_NAME = "Leechbloom"
GALLERY_NUM = 236
CATEGORY = "Thimble"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Leechbloom"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 1331
ORIGINAL_MAX_M = 0.446
ORIGINAL_DIMS_BLENDER = [1.0000, 0.5661, 0.9861]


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
        # Verify positive signed volume AND consistent manifold cap/wall winding
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

        # Explicit manifold directed-edge consistency check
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

    def add_lathe_oriented(self, name: str, role: str,
                           profile: list[tuple[float, float, float]],
                           segs: int, rect: AtlasRect,
                           origin: Vector, x_axis: Vector, y_axis: Vector, z_axis: Vector,
                           fold_fn=None, z_bot_cap: float | None = None, z_top_cap: float | None = None):
        """
        Watertight closed lathe along local z_axis (with basis x_axis, y_axis, z_axis).
        profile: list of (z_local, rx, ry) from bottom ring to top ring.
        Allows concave recessed top cap (e.g., funnel throat) as long as cap stays clear of bottom!
        """
        n = len(profile)
        assert n >= 3
        zb, rxb, ryb = profile[0]
        zt, rxt, ryt = profile[-1]
        z_span = max(1e-4, abs(zt - zb))

        if z_bot_cap is None:
            z_bot_cap = zb - min(0.015, 0.35 * min(rxb, ryb))
        if z_top_cap is None:
            z_top_cap = zt + min(0.015, 0.35 * min(rxt, ryt))

        def to_world(lx, ly, lz):
            return origin + x_axis * lx + y_axis * ly + z_axis * lz

        verts = [to_world(0.0, 0.0, z_bot_cap), to_world(0.0, 0.0, z_top_cap)]
        ring_ids = []
        for i, (z, rx, ry) in enumerate(profile):
            t = i / max(1, n - 1)
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * (s / segs)
                rm = fold_fn(theta, t) if fold_fn is not None else 1.0
                row.append(len(verts))
                verts.append(to_world(math.cos(theta) * rx * rm, math.sin(theta) * ry * rm, z))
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

    def add_torus_oriented(self, name: str, role: str,
                           origin: Vector, x_axis: Vector, y_axis: Vector, z_axis: Vector,
                           major_r: float, minor_r: float, segs_u: int, segs_v: int,
                           rect: AtlasRect, pucker_fn=None):
        """Watertight puckered fleshy torus in an oriented local frame (hole along z_axis)."""
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                mr = minor_r
                z_off = 0.0
                if pucker_fn is not None:
                    mr, z_off = pucker_fn(th, ph, minor_r)
                rr = major_r + mr * cp
                p = origin + x_axis * (rr * ct) + y_axis * (rr * st) + z_axis * (mr * sp + z_off)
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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.55,
                 ref_up=None, gnarl_fn=None, end_tip_sharp: bool = False):
        """Watertight parallel-transport swept tube with optional organic gnarl & sharp claw tip."""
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

        def eval_ring(center_pt, ni, bi, r_base, t_norm, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                gn = gnarl_fn(th, t_norm) if gnarl_fn is not None else 1.0
                rm = r_base * cap_mult * gn
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.85))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.42), n_s, b_s, r_s, 0.0, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            t_norm = i / max(1, n_pts - 1)
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], t_norm, 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if end_tip_sharp:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 2.2))
        else:
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.42), n_e, b_e, r_e, 1.0, 0.72))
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

    def add_petal(self, name: str, role: str,
                  origin: Vector, rad_dir: Vector, side_dir: Vector, fwd_dir: Vector,
                  length: float, max_half_w: float, base_thick: float,
                  cup_fwd: float, tip_curl_fwd: float, tip_hook_side: float,
                  rect: AtlasRect):
        """
        Watertight solid fleshy botanical petal with 8-vertex rounded-lens cross-section,
        subtle V-cupped upper face, convex lower midrib keel, broad diamond/lanceolate
        silhouette, and graceful hooked pointed tip!
        UV layout: u in [0, 0.5] = upper face (viewer-facing), u in [0.5, 1.0] = underside;
                   v in [0, 1.0] = base to pointed tip.
        """
        # 5 longitudinal stations along petal (plus base apex & sharp tip apex)
        # (s_frac, width_frac, thick_frac, fwd_offset_frac, side_hook_frac, v_cup)
        stations = [
            (0.04, 0.34, 1.00,  0.00, 0.00, 0.012),
            (0.24, 0.82, 0.92,  0.52, 0.05, 0.024),
            (0.50, 1.00, 0.72,  0.88, 0.16, 0.022),
            (0.76, 0.68, 0.48,  0.65, 0.45, 0.014),
            (0.92, 0.28, 0.28,  0.22, 0.80, 0.005),
        ]

        # 8-vertex rounded lens cross-section (in local (side_x, fwd_y) normalized coords)
        # Ordered CCW around rad_dir so upper face spans j=0..4, lower face j=4..8
        # Keeping healthy rounded shoulders prevents opposing corner normals!
        cross_pts = [
            (-1.00,  0.00),  # 0: left edge
            (-0.56,  0.76),  # 1: upper-left
            ( 0.00,  0.88),  # 2: upper midrib (slightly recessed relative to cup)
            ( 0.56,  0.76),  # 3: upper-right
            ( 1.00,  0.00),  # 4: right edge
            ( 0.56, -0.78),  # 5: lower-right
            ( 0.00, -1.05),  # 6: lower convex midrib keel
            (-0.56, -0.78),  # 7: lower-left
        ]
        segs = len(cross_pts)

        def spine_pt(s_f, fwd_f, hook_f):
            # Arch forward first (cup_fwd), then recurve slightly at tip (tip_curl_fwd)
            fwd_val = cup_fwd * fwd_f + tip_curl_fwd * (s_f ** 2.4)
            side_val = tip_hook_side * hook_f
            return origin + rad_dir * (s_f * length) + fwd_dir * fwd_val + side_dir * side_val

        verts = []
        apex_base = len(verts)
        verts.append(origin - rad_dir * (0.04 * length) - fwd_dir * (0.010))

        ring_ids = []
        for s_f, w_f, th_f, fwd_f, hook_f, v_cup in stations:
            c_pt = spine_pt(s_f, fwd_f, hook_f)
            hw = max_half_w * w_f
            ht = 0.5 * base_thick * th_f
            row = []
            for cx, cy in cross_pts:
                # Subtle V-cup: outer edges (|cx| near 1) lift slightly forward along +fwd_dir
                cup_lift = v_cup * (cx * cx)
                p = c_pt + side_dir * (cx * hw) + fwd_dir * (cy * ht + cup_lift)
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        apex_tip = len(verts)
        verts.append(spine_pt(1.02, 0.04, 1.08))

        n_rings = len(ring_ids)
        total_steps = n_rings + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_base, ring_ids[0][jn], ring_ids[0][j]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(n_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = n_rings / total_steps
        last_row = ring_ids[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_tip))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Leechbloom Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_leechbloom_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 16px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Petals 0..3 (2x2)
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Petals 4..6 + Calyx Cup (2x2)
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Puckered Maw Collar, Recessed Funnel, 12 Golden Teeth
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Gnarled Stalk + 6 Veined Spider-Tendril Roots
    # =========================================================================
    petals_tl = build_grid_rects("petal", "petal", 4, cols=2, rows=2,
                                 u0=0.004, v0=0.504, u1=0.496, v1=0.996, pad=0.009)
    tr_quad = build_grid_rects("tr", "petal", 4, cols=2, rows=2,
                               u0=0.504, v0=0.504, u1=0.996, v1=0.996, pad=0.009)
    petals_tr = tr_quad[:3]
    for k, r in enumerate(petals_tr):
        r.name = f"petal_{4 + k}"
        r.meta["index"] = 4 + k
    r_calyx = tr_quad[3]
    r_calyx.name = "calyx_cup"
    r_calyx.role = "calyx"
    petal_rects = petals_tl + petals_tr
    for r in petal_rects:
        atlas.append(r)
    atlas.append(r_calyx)

    r_maw_collar = reg(AtlasRect("maw_collar", "maw_collar", 0.010, 0.270, 0.490, 0.490))
    r_maw_funnel = reg(AtlasRect("maw_funnel", "maw_funnel", 0.010, 0.010, 0.246, 0.246))
    tooth_rects = build_grid_rects("tooth", "golden_tooth", 12, cols=4, rows=3,
                                   u0=0.262, v0=0.004, u1=0.496, v1=0.256, pad=0.007)
    for r in tooth_rects:
        atlas.append(r)

    r_stem = reg(AtlasRect("stem_stalk", "stem_flesh", 0.510, 0.270, 0.990, 0.490))
    tendril_rects = build_grid_rects("tendril", "tendril_root", 6, cols=3, rows=2,
                                     u0=0.504, v0=0.004, u1=0.996, v1=0.256, pad=0.008)
    for r in tendril_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # FLOWER HEAD ORIENTED FRAME (Facing -Y Blender, tilted +34 deg upward!)
    # =========================================================================
    pitch = math.radians(34.0)
    yaw = math.radians(-5.0)  # subtle organic turn matching leechbloom.jpg
    head_fwd = Vector((math.sin(yaw) * math.cos(pitch),
                       -math.cos(yaw) * math.cos(pitch),
                       math.sin(pitch))).normalized()
    world_up = Vector((0.0, 0.0, 1.0))
    head_right = (-head_fwd.cross(world_up)).normalized()
    head_up = head_right.cross(head_fwd).normalized()
    if head_up.z < 0.0:
        head_up = -head_up

    # Center of the iconic carnivorous bloom head
    head_center = Vector((0.032, -0.020, 0.680))

    # =========================================================================
    # 1. CALYX / RECEPTACLE CUP (Connects stalk cleanly to all 7 petals & maw)
    # =========================================================================
    calyx_profile = [
        (-0.155, 0.078, 0.078),
        (-0.110, 0.132, 0.128),
        (-0.055, 0.172, 0.168),
        (-0.004, 0.152, 0.150),
        ( 0.025, 0.102, 0.102),
    ]
    mb.add_lathe_oriented(
        "calyx_cup", "calyx", calyx_profile, segs=12, rect=r_calyx,
        origin=head_center, x_axis=head_right, y_axis=head_up, z_axis=head_fwd,
        fold_fn=lambda th, t: 1.0 + 0.06 * math.sin(7.0 * th) * t,
    )

    # =========================================================================
    # 2. SEVEN POINTED CURVED FLESHY PETALS (Exact silhouette of leechbloom.jpg!)
    # =========================================================================
    # Longer, bolder, wickedly curved carnivorous petals fanning wide to match
    # both leechbloom.jpg and attic.glb's full 1.00 x 0.56 x 0.99 shelf footprint!
    petal_specs = [
        # (angle_deg, length, max_half_w, base_thick, cup_fwd, tip_curl_fwd, tip_hook_side)
        # 0: Top Hero Petal (tallest, broad & sweeping up with sharp hooked right tip!)
        (  94.0, 0.485, 0.142, 0.048, 0.068, -0.042,  0.092),
        # 1: Upper-Right Broad Petal (sweeps dramatically up-right)
        (  46.0, 0.475, 0.142, 0.046, 0.064, -0.036,  0.058),
        # 2: Far-Right Sweeping Petal (long dramatic petal curving slightly down at tip)
        (   4.0, 0.480, 0.132, 0.046, 0.052, -0.044, -0.062),
        # 3: Lower-Right Collar Petal (sweeps down-right flanking the stalk)
        ( -42.0, 0.410, 0.120, 0.044, 0.072, -0.022, -0.045),
        # 4: Lower-Left Collar Petal (sweeps down-left framing the stalk)
        (-134.0, 0.415, 0.122, 0.044, 0.074, -0.024,  0.045),
        # 5: Far-Left Sweeping Petal (sweeps wide far-left, sharp hooked tip)
        ( 173.0, 0.485, 0.132, 0.046, 0.056, -0.045,  0.068),
        # 6: Upper-Left Cupped Petal (sweeps up-left, cupping strongly forward-up!)
        ( 134.0, 0.470, 0.138, 0.046, 0.076, -0.030, -0.055),
    ]
    for p_idx, (ang_deg, plen, phw, pth, pcup, pcurl, phook) in enumerate(petal_specs):
        ang = math.radians(ang_deg)
        rad_d = (head_right * math.cos(ang) + head_up * math.sin(ang)).normalized()
        side_d = head_fwd.cross(rad_d).normalized()
        # Anchor base solidly inside the calyx cup for guaranteed inter-shell overlap!
        p_origin = head_center - head_fwd * 0.045 + rad_d * 0.088
        mb.add_petal(
            f"petal_{p_idx}", "petal",
            origin=p_origin, rad_dir=rad_d, side_dir=side_d, fwd_dir=head_fwd,
            length=plen, max_half_w=phw, base_thick=pth,
            cup_fwd=pcup, tip_curl_fwd=pcurl, tip_hook_side=phook,
            rect=petal_rects[p_idx],
        )

    # =========================================================================
    # 3. PUCKERED FLESHY MAW COLLAR + RECESSED THROAT FUNNEL + 12 GOLDEN TEETH
    # =========================================================================
    # Thick bulbous organic mulberry-plum lip ring framing a gaping black throat!
    maw_origin = head_center + head_fwd * 0.036

    def maw_pucker(th, ph, base_mr):
        # Organic bumpy fleshy lobes (irregular multi-harmonic nodules, not uniform stripes!)
        lobe = (0.11 * math.cos(10.0 * th + 0.4)
                + 0.07 * math.sin(15.0 * th - 0.7)
                + 0.05 * math.cos(7.0 * th + 1.2 * math.sin(ph)))
        outer_bulge = 0.50 + 0.50 * max(0.0, math.sin(ph))
        mr = base_mr * (1.0 + lobe * outer_bulge)
        z_w = 0.009 * math.cos(11.0 * th + 0.3) * max(0.0, math.sin(ph))
        return mr, z_w

    mb.add_torus_oriented(
        "maw_collar", "maw_collar",
        origin=maw_origin, x_axis=head_right, y_axis=head_up, z_axis=head_fwd,
        major_r=0.132, minor_r=0.056, segs_u=16, segs_v=8,
        rect=r_maw_collar, pucker_fn=maw_pucker,
    )

    # Wide, deep recessed dark throat funnel sitting cleanly inside the maw collar!
    funnel_profile = [
        (-0.088, 0.074, 0.074),  # back base inside calyx
        (-0.056, 0.128, 0.128),  # rear widest wall
        ( 0.002, 0.136, 0.136),  # outer shoulder embedded inside maw_collar
        ( 0.030, 0.106, 0.106),  # front inner lip rim
        (-0.006, 0.072, 0.072),  # mid golden funnel wall
        (-0.044, 0.042, 0.042),  # wide deep pitch-black gullet opening!
    ]
    mb.add_lathe_oriented(
        "maw_funnel", "maw_funnel", funnel_profile, segs=12, rect=r_maw_funnel,
        origin=maw_origin, x_axis=head_right, y_axis=head_up, z_axis=head_fwd,
        z_bot_cap=-0.102, z_top_cap=-0.058,
    )

    # 12 Gleaming Honey-Amber Conical Leech Teeth lining the funnel wall & curving
    # INWARD AND BACKWARD DOWN into the dark central gullet (leaving a wide gaping pit!)
    n_teeth = 12
    for ti in range(n_teeth):
        th = 2.0 * math.pi * (ti / n_teeth) + 0.15
        rad_d = (head_right * math.cos(th) + head_up * math.sin(th)).normalized()
        alt = 1.06 if (ti % 2 == 0) else 0.94
        # Base embedded in inner maw collar, curving over the lip & plunging down into funnel!
        p0 = maw_origin + rad_d * 0.112 + head_fwd * 0.008
        p1 = maw_origin + rad_d * 0.088 + head_fwd * (0.022 * alt)
        p2 = maw_origin + rad_d * 0.062 - head_fwd * (0.012 * alt)
        mb.add_tube(
            f"tooth_{ti}", "golden_tooth",
            [p0, p1, p2], [0.022 * alt, 0.016 * alt, 0.009 * alt],
            segs=5, rect=tooth_rects[ti], cap_scale=0.55,
            ref_up=head_fwd, end_tip_sharp=True,
        )

    # =========================================================================
    # 4. GNARLED S-CURVED VEINED FLESHY STALK (Connecting calyx to root crown)
    # =========================================================================
    stem_pts = [
        (-0.072,  0.012, 0.118),  # sturdy bulbous lower root base
        (-0.102,  0.022, 0.235),  # root junction crown
        (-0.136,  0.032, 0.370),  # bowed left mid-stalk
        (-0.098,  0.028, 0.495),  # sweeping back right
        (-0.032,  0.024, 0.595),  # neck entering calyx
        ( 0.024,  0.028, 0.660),  # solidly embedded inside calyx_cup!
    ]
    stem_rads = [0.100, 0.128, 0.096, 0.088, 0.100, 0.115]
    mb.add_tube(
        "stem_stalk", "stem_flesh", stem_pts, stem_rads,
        segs=10, rect=r_stem, scale_ab=(1.05, 0.94), cap_scale=0.45,
        ref_up=(0.0, -1.0, 0.0),
        gnarl_fn=lambda th, t: 1.0 + 0.085 * math.sin(4.0 * th + 3.5 * t) + 0.045 * math.cos(7.0 * th - 2.0 * t),
    )

    # =========================================================================
    # 5. SIX ARCHING VEINED SPIDER-TENDRIL ROOTS (Grounded cleanly on Z = 0.0!)
    # =========================================================================
    tendril_specs = [
        # 0: Far-Left Dramatic Arching Tendril (sweeps wide left, arches up then hooks down)
        (
            [(-0.120,  0.008, 0.205), (-0.265, -0.035, 0.260), (-0.395, -0.068, 0.252),
             (-0.480, -0.072, 0.182), (-0.495, -0.056, 0.092)],
            [0.050, 0.037, 0.027, 0.018, 0.010],
        ),
        # 1: Front-Left Grounding Hero Tendril (curves forward-down-left to lowest claw tip on floor!)
        (
            [(-0.100, -0.032, 0.188), (-0.188, -0.125, 0.172), (-0.245, -0.188, 0.112),
             (-0.248, -0.202, 0.048), (-0.218, -0.185, 0.010)],
            [0.052, 0.039, 0.028, 0.019, 0.011],
        ),
        # 2: Back-Left High Curling Tendril (smaller tendril looping up-left behind front-left!)
        (
            [(-0.125,  0.052, 0.245), (-0.220,  0.118, 0.330), (-0.292,  0.140, 0.375),
             (-0.340,  0.122, 0.360), (-0.346,  0.100, 0.320)],
            [0.040, 0.030, 0.021, 0.014, 0.008],
        ),
        # 3: Back-Right Arching Loop Tendril (arches up-right-back and hooks down)
        (
            [(-0.025,  0.060, 0.228), ( 0.068,  0.132, 0.308), ( 0.168,  0.155, 0.318),
             ( 0.248,  0.132, 0.268), ( 0.268,  0.108, 0.205)],
            [0.042, 0.032, 0.023, 0.015, 0.009],
        ),
        # 4: Far-Right Hero S-Curve Tendril (dips low-right, sweeps up into arch, hooks down to floor!)
        (
            [(-0.020, -0.015, 0.175), ( 0.110, -0.048, 0.112), ( 0.258, -0.065, 0.188),
             ( 0.382, -0.062, 0.198), ( 0.452, -0.045, 0.088), ( 0.448, -0.030, 0.018)],
            [0.052, 0.039, 0.030, 0.022, 0.015, 0.009],
        ),
        # 5: Front-Center-Right Grounding Root (sturdy front-right claw stabilizing the stance on Z=0.0!)
        (
            [(-0.052, -0.032, 0.160), ( 0.012, -0.105, 0.102), ( 0.058, -0.168, 0.046),
             ( 0.072, -0.184, 0.012)],
            [0.046, 0.034, 0.023, 0.012],
        ),
    ]
    for tidx, (tpts, trads) in enumerate(tendril_specs):
        mb.add_tube(
            f"tendril_{tidx}", "tendril_root", tpts, trads,
            segs=6, rect=tendril_rects[tidx], scale_ab=(1.04, 0.92), cap_scale=0.52,
            end_tip_sharp=True,
        )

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
# Procedural 1024x1024 Bespoke PBR Textures with Branching Veins & 6px Gutter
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


def branching_veins(u, v, sh, sw, seed=100, main_freq=8.0, cap_scale=1.0, fan_center=None):
    """
    Generate directional botanical dark-wine veins radiating base->tip:
      - Primary sinuous vessels running lengthwise (optionally fanning from petal midrib)
      - Anisotropically stretched ridged capillary branches (NOT isotropic marble cracks!)
    Returns (vein_mask in 0..1, raised_height in 0..1).
    """
    warp_u = (fbm_2d(sh, sw, ((3, 5), (8, 12)), (0.65, 0.35), seed=seed) - 0.5) * 0.18
    warp_v = (fbm_2d(sh, sw, ((3, 5), (8, 12)), (0.65, 0.35), seed=seed + 7) - 0.5) * 0.12

    if fan_center is not None:
        # Fan vessels gently outward from petal midrib as v increases
        du = (u - fan_center) * (1.0 - 0.32 * v)
        u_flow = fan_center + du
    else:
        u_flow = u

    # Primary sinuous botanical trunk veins
    phase1 = (u_flow + warp_u) * math.pi * main_freq + 1.15 * np.sin((v + warp_v) * math.pi * 2.4)
    r1 = 1.0 - np.abs(np.sin(phase1))
    vein_main = np.power(np.clip(r1, 0.0, 1.0), 13.0)

    # Secondary forked capillaries: stretched along v (lower freq_y than freq_x!)
    n_med = value_noise_2d(sh, sw, max(3, int(6 * cap_scale)), max(5, int(15 * cap_scale)), seed=seed + 31)
    n_med2 = value_noise_2d(sh, sw, max(4, int(11 * cap_scale)), max(8, int(26 * cap_scale)), seed=seed + 53)
    n_fine = value_noise_2d(sh, sw, max(6, int(20 * cap_scale)), max(12, int(44 * cap_scale)), seed=seed + 79)

    # Modulate capillary density with organic patchy clusters so clean parchment flesh shows between veins!
    patch = smoothstep(0.28, 0.72, value_noise_2d(sh, sw, 5, 6, seed=seed + 97))

    ridge_med = np.power(np.clip(1.0 - np.abs(2.0 * n_med - 1.0), 0.0, 1.0), 10.0) * (0.45 + 0.55 * patch)
    ridge_branch = np.power(np.clip(1.0 - np.abs(2.0 * n_med2 - 1.0), 0.0, 1.0), 12.0) * (0.35 + 0.65 * patch)
    ridge_fine = np.power(np.clip(1.0 - np.abs(2.0 * n_fine - 1.0), 0.0, 1.0), 14.0) * patch

    vein_mask = np.clip(0.90 * vein_main + 0.68 * ridge_med + 0.52 * ridge_branch + 0.34 * ridge_fine, 0.0, 1.0)
    vein_h = np.clip(0.65 * vein_main + 0.42 * ridge_med + 0.28 * ridge_branch, 0.0, 1.0)
    return vein_mask, vein_h


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.16, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.66, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Strict 6px UV gutter dilation — mathematically verified zero overlap!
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

    # Moodier painterly dark-fantasy Leechbloom palette (calibrated directly to leechbloom.jpg!)
    bone_hi = np.array([0.60, 0.53, 0.48], dtype=np.float32)      # Weathered dusty bone-ivory
    bone_mid = np.array([0.38, 0.31, 0.30], dtype=np.float32)     # Earthy taupe-flesh midtone
    bruise_plum = np.array([0.28, 0.12, 0.19], dtype=np.float32)  # Deep bruised plum-burgundy margins/base
    vein_wine = np.array([0.19, 0.045, 0.10], dtype=np.float32)   # Dark crimson-wine capillary veins
    maw_plum = np.array([0.33, 0.14, 0.24], dtype=np.float32)     # Warty mulberry-plum collar
    maw_hi = np.array([0.48, 0.26, 0.35], dtype=np.float32)       # Fleshy mauve nodule peaks
    maw_deep = np.array([0.11, 0.035, 0.075], dtype=np.float32)   # Deep bruised crevices
    gold_hi = np.array([0.86, 0.62, 0.14], dtype=np.float32)      # Gleaming antique honey-gold teeth
    gold_mid = np.array([0.48, 0.30, 0.05], dtype=np.float32)     # Warm ochre-amber shaft
    gold_lo = np.array([0.18, 0.10, 0.02], dtype=np.float32)      # Deep amber shadow
    throat_blk = np.array([0.015, 0.008, 0.010], dtype=np.float32)

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((5, 5), (14, 14), (36, 36)), (0.50, 0.32, 0.18), seed=300 + idx * 23)
        n_blotch = fbm_2d(sh, sw, ((3, 3), (8, 8)), (0.65, 0.35), seed=410 + idx * 17)

        if r.role == "petal":
            # Dusty weathered bone-flesh petals with deep bruised plum base-halo,
            # dark wine-crimson directional radiating veins & bruised margins/tips!
            is_under = smoothstep(0.46, 0.54, u)
            u_local = np.where(u < 0.5, u * 2.0, (u - 0.5) * 2.0)
            edge_dist = np.abs(u_local - 0.5) * 2.0  # 0 at midrib, 1 at side edge
            fan_c = np.where(u < 0.5, 0.25, 0.75)

            veins, vein_h = branching_veins(u, v, sh, sw, seed=500 + idx * 29, main_freq=10.0, cap_scale=1.15, fan_center=fan_c)
            # Veins densest near base & radiating up the inner 75% of blade
            vein_wt = np.clip((1.22 - 0.52 * v) * (0.76 + 0.42 * (1.0 - edge_dist)), 0.30, 1.25)
            vein_m = np.clip(veins * vein_wt, 0.0, 1.0)

            # Organic weathered mottling (clean pale bone patches + earthy taupe blotches)
            mottle = smoothstep(0.24, 0.78, 0.55 * n_org + 0.45 * n_blotch)
            col = bone_mid * (1.0 - mottle[..., None]) + bone_hi * mottle[..., None]

            # Deep bruised plum gradient radiating out from maw base (v < 0.44), plus margins & tips!
            base_bruise = 1.0 - smoothstep(0.10, 0.46, v + 0.14 * (n_blotch - 0.5))
            tip_bruise = smoothstep(0.68, 0.96, v + 0.16 * (n_blotch - 0.5))
            edge_bruise = smoothstep(0.62, 0.98, edge_dist + 0.18 * (n_org - 0.5)) * (0.35 + 0.65 * v)
            bruise_m = np.clip(0.88 * base_bruise + 0.86 * tip_bruise + 0.55 * edge_bruise, 0.0, 1.0)
            col = col * (1.0 - bruise_m[..., None]) + bruise_plum * (0.80 + 0.35 * n_org[..., None]) * bruise_m[..., None]

            # Slightly darker bruised underside
            col *= (1.0 - 0.26 * is_under[..., None])

            # Overlay crisp branching wine-crimson veins!
            col = col * (1.0 - 0.84 * vein_m[..., None]) + vein_wine * (0.84 * vein_m[..., None])

            # Subtle midrib crease shading
            midrib_crease = np.exp(-((u_local - 0.5) / 0.06) ** 2) * (1.0 - is_under) * (1.0 - smoothstep(0.75, 0.96, v))
            col *= (1.0 - 0.18 * midrib_crease[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.64 + 0.14 * (1.0 - vein_m) - 0.16 * bruise_m + 0.08 * (n_org - 0.5), 0.34, 0.86)
            ao[y0:y1, x0:x1] = np.clip(0.90 - 0.30 * base_bruise - 0.18 * midrib_crease - 0.15 * vein_m, 0.32, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.10 * n_org + 0.24 * vein_h - 0.14 * midrib_crease, 0.0, 1.0)

        elif r.role == "maw_collar":
            # Organic warty/nodular fleshy mulberry-plum sphincter lips (NO uniform zebra stripes!)
            # Combine multi-scale bumpy cellular papillae + soft warped radial puckers
            warp = (n_org - 0.5) * 0.22
            nod1 = value_noise_2d(sh, sw, 18, 36, seed=711)
            nod2 = value_noise_2d(sh, sw, 32, 64, seed=733)
            # Rounded lumpy fleshy nodules (high peaks, narrow dark crevices between lumps!)
            lumps = smoothstep(0.24, 0.72, 0.62 * nod1 + 0.38 * nod2)
            soft_pucker = 0.5 + 0.5 * np.cos((u + warp * 0.35) * math.pi * 2.0 * 14.0 + 1.4 * np.sin(v * math.pi * 3.0))
            ridge = np.clip(0.68 * lumps + 0.32 * soft_pucker, 0.0, 1.0)

            col = maw_deep * (1.0 - ridge[..., None]) + maw_plum * ridge[..., None]
            hi_m = smoothstep(0.60, 0.90, lumps)
            col = col * (1.0 - 0.52 * hi_m[..., None]) + maw_hi * (0.52 * hi_m[..., None])

            # Warm dusty flesh tint on outer base blending smoothly into petals
            outer_blend = smoothstep(0.65, 0.95, np.abs(v - 0.5) * 2.0)
            col = col * (1.0 - 0.35 * outer_blend[..., None]) + bruise_plum * (0.35 * outer_blend[..., None])

            # Subtle golden-amber wet reflection along inner edge facing teeth
            inner_blush = np.exp(-((v - 0.50) / 0.10) ** 2) * smoothstep(0.48, 0.88, lumps)
            col = col * (1.0 - 0.28 * inner_blush[..., None]) + gold_mid * (0.28 * inner_blush[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.42 - 0.18 * hi_m + 0.12 * (1.0 - lumps), 0.20, 0.62)
            ao[y0:y1, x0:x1] = np.clip(0.32 + 0.68 * ridge, 0.24, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.20 + 0.56 * lumps + 0.20 * soft_pucker, 0.0, 1.0)

        elif r.role == "maw_funnel":
            # Recessed funnel: bruised plum outer lip -> dense golden-amber toothed inner wall -> deep pitch-black gullet!
            ribs = 0.5 + 0.5 * np.cos(u * math.pi * 2.0 * 24.0 + 0.6 * n_org)
            in_gold = smoothstep(0.40, 0.56, v) * (1.0 - smoothstep(0.68, 0.82, v))
            in_pit = smoothstep(0.70, 0.86, v)

            col = maw_plum * (0.55 + 0.35 * n_org[..., None])
            g_col = gold_lo * (1.0 - ribs[..., None]) + gold_hi * (0.25 + 0.75 * ribs[..., None])
            col = col * (1.0 - in_gold[..., None]) + g_col * in_gold[..., None]
            col = col * (1.0 - in_pit[..., None]) + throat_blk * in_pit[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.36 * (1.0 - in_gold) * (1.0 - in_pit) + (0.20 + 0.12 * (1.0 - ribs)) * in_gold + 0.96 * in_pit, 0.18, 0.98)
            metal[y0:y1, x0:x1] = 0.12 * in_gold
            ao[y0:y1, x0:x1] = np.clip(0.85 * (1.0 - in_pit) + 0.04 * in_pit - 0.25 * (1.0 - ribs) * in_gold, 0.04, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.40 + 0.36 * ribs * in_gold + 0.08 * n_org, 0.0, 1.0)
            emissive[y0:y1, x0:x1] = np.clip(
                gold_hi * (0.14 * in_gold[..., None] * (0.3 + 0.7 * ribs[..., None])),
                0.0, 1.0,
            )

        elif r.role == "golden_tooth":
            # Gleaming wet antique honey-gold conical leech teeth darkening toward deep throat tip!
            striations = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 6.0 + n_org * 1.5)
            mid_gleam = smoothstep(0.15, 0.52, v) * (1.0 - 0.45 * smoothstep(0.75, 1.0, v))
            gum_base = 1.0 - smoothstep(0.04, 0.26, v)

            col = gold_mid * (1.0 - mid_gleam[..., None]) + gold_hi * (0.82 + 0.22 * striations[..., None]) * mid_gleam[..., None]
            col = col * (1.0 - 0.78 * gum_base[..., None]) + maw_deep * (0.78 * gum_base[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.18 + 0.16 * (1.0 - mid_gleam) + 0.06 * n_org, 0.16, 0.48)
            metal[y0:y1, x0:x1] = 0.14 * mid_gleam
            ao[y0:y1, x0:x1] = np.clip(0.50 + 0.50 * mid_gleam, 0.35, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.14 * striations + 0.08 * n_org, 0.0, 1.0)
            # Subtle warm glistening golden highlight (reads as wet gold, not flat glowing yellow!)
            emissive[y0:y1, x0:x1] = np.clip(
                gold_hi * (0.18 * smoothstep(0.22, 0.72, v)[..., None] * (0.55 + 0.45 * striations[..., None])),
                0.0, 1.0,
            )

        elif r.role in ("stem_flesh", "calyx", "tendril_root"):
            # Gnarled weathered olive-taupe / dusty bone-flesh stalk & spider-tendril roots
            # laced with thick directional burgundy-crimson veins, darkening to bruised maroon at tips!
            freq = 10.0 if r.role == "stem_flesh" else (8.0 if r.role == "calyx" else 5.0)
            veins, vein_h = branching_veins(u, v, sh, sw, seed=800 + idx * 31, main_freq=freq, cap_scale=1.05)

            stem_hi = np.array([0.52, 0.47, 0.41], dtype=np.float32)
            stem_lo = np.array([0.30, 0.25, 0.22], dtype=np.float32)
            mottle = smoothstep(0.24, 0.76, 0.55 * n_org + 0.45 * n_blotch)
            col = stem_lo * (1.0 - mottle[..., None]) + stem_hi * mottle[..., None]

            if r.role == "tendril_root":
                tip_dark = smoothstep(0.42, 0.94, v + 0.15 * (n_blotch - 0.5))
                col = col * (1.0 - 0.84 * tip_dark[..., None]) + bruise_plum * (0.84 * tip_dark[..., None])
            elif r.role == "calyx":
                col = col * 0.48 + bruise_plum * 0.52
            else:
                ends_dark = (1.0 - smoothstep(0.04, 0.22, v)) + smoothstep(0.78, 0.98, v)
                ends_dark = np.clip(ends_dark, 0.0, 1.0)
                col = col * (1.0 - 0.58 * ends_dark[..., None]) + bruise_plum * (0.58 * ends_dark[..., None])

            col = col * (1.0 - 0.80 * veins[..., None]) + vein_wine * (0.80 * veins[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.68 - 0.16 * veins + 0.10 * (n_org - 0.5), 0.38, 0.88)
            ao[y0:y1, x0:x1] = np.clip(0.84 - 0.22 * (1.0 - mottle) - 0.14 * veins, 0.32, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.44 + 0.14 * n_org + 0.28 * vein_h, 0.0, 1.0)

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.9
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
# Build Single OPAQUE PBR Material (M_Leechbloom)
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
    bsdf.inputs["Emission Strength"].default_value = 1.0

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

    world = bpy.data.worlds.new("Leechbloom_Studio")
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
    add_area_light("Key_FL",  (-1.80, -2.20, 2.20), t, 185.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.50), t, 110.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.96, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="leechbloom_proof_"))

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

    # Matched 3/4 view (elevated & slightly left, matching leechbloom.jpg!)
    im_3q = render_view("matched_3q", (-0.48, -1.62, 1.06), (0.0, 0.0, 0.47), lens=50.0)
    im_front = render_view("front", (0.0, -1.88, 0.52), (0.0, 0.0, 0.48), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.35, 0.72), (0.0, 0.0, 0.48), lens=50.0)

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
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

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
        for txt, cx_p in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(32, 18, 28), outline=(224, 176, 56))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (leechbloom.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 16, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 20, 32))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(224, 176, 56), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 238), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(232, 210, 170), font=f_sub)

    row_meta = [
        ("COLOR", (118, 44, 78), 1),
        ("GRAYSCALE (Rec.709)", (58, 54, 58), 2),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 24, 36))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 244, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(168, 128, 72), width=1)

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
    obj, atlas, shells_info = build_leechbloom_mesh()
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
            "original_attic_triangles": ORIGINAL_ATTIC_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_delta": preflight_json["triangles"] - ORIGINAL_ATTIC_TRIS,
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
