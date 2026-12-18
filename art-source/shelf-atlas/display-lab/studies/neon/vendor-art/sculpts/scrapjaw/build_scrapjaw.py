#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Scrapjaw (scrapjaw, Gallery #72, Pit)
Battle-worn salvaged scrap-metal barrel rover with a riveted crimson-and-yellow oil-drum
chassis, bolted steel repair patches, beveled steel underbite jaw bumper with five square
metal teeth, V-angled riveted eyebrows over asymmetric glowing cracked & fluted amber
headlights, twin angled gunmetal exhaust horn stacks, a scalloped chipped-yellow rear
spoiler banner, and a 5-wheel junkyard undercarriage (twin knobby rear tractor tires,
twin yellow-hub mid wheels, and a front chin swivel caster).

Builds a clean, faithful, low-poly OPAQUE GLB replacement for scrapjaw:
  - Target budget: ~2,200-2,850 tris (vs 4,020 raw tris in station.glb = ~33-42% reduction!)
  - 1 OPAQUE PBR material (M_Scrapjaw), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "scrapjaw"
  - Extras: {"model": "scrapjaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, matched +45 deg shelf yaw
    matching station.glb's exact 0.9154 x 0.9154 x 1.0000 shelf footprint
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/scrapjaw"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/scrapjaw.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "scrapjaw"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Scrapjaw"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 4020
ORIGINAL_STATION_TRIS = 4018
ORIGINAL_DIMS_BLENDER = [0.9154, 0.9154, 1.0000]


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

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold cap or wall winding on edge {(u_e, v_e)}"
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

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, cap_scale: float = 0.16, flat_caps: bool = False, flat_all: bool = False):
        """Watertight closed lathe along local Z with outward-verified cap winding."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3

        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        dz_b = min(0.015, cap_scale * min(rx_b, ry_b)) if not (flat_caps or flat_all) else 0.002
        dz_t = min(0.015, cap_scale * min(rx_t, ry_t)) if not (flat_caps or flat_all) else 0.002

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - dz_b))),
            c + (R @ Vector((xs_t, ys_t, z_top + dz_t))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rm = fold_fn(theta, t, i) if fold_fn is not None else 1.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z))))
            ring_ids.append(row)

        total_steps = n + 1
        tris, uvs, smooth = [], [], []

        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))
            smooth.append(not (flat_caps or flat_all))

        for r in range(n - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            sm_ring = (not flat_all) and ((not flat_caps) or (0 < r < n - 2))
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb))); smooth.append(sm_ring)
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb))); smooth.append(sm_ring)

        v_last = n / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))
            smooth.append(not (flat_caps or flat_all))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.45,
                 ref_up=None, smooth_wall: bool = True):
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
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.90))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.46), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.46), n_e, b_e, r_e, 0.72))
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.90))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth_wall)

    def add_curved_plate(self, name: str, role: str, grid_mid: list[list[Vector]],
                         grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect,
                         smooth_faces: bool = True):
        """Closed thick curved steel plate with smooth/flat faces & crisp flat rim strips."""
        nz = len(grid_mid) - 1
        nx = len(grid_mid[0]) - 1
        half_t = 0.5 * thickness
        verts = []
        front_g, back_g = [], []
        for iz in range(nz + 1):
            rf, rb = [], []
            for ix in range(nx + 1):
                m = grid_mid[iz][ix]
                n = grid_norm[iz][ix].normalized()
                rf.append(len(verts)); verts.append(m + n * half_t)
                rb.append(len(verts)); verts.append(m - n * half_t)
            front_g.append(rf)
            back_g.append(rb)

        tris, uvs, smooth = [], [], []
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b = front_g[iz][ix], front_g[iz][ix + 1]
                c, d = front_g[iz + 1][ix + 1], front_g[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(smooth_faces)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b = back_g[iz][ix], back_g[iz][ix + 1]
                c, d = back_g[iz + 1][ix + 1], back_g[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(smooth_faces)

        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[0][ix], front_g[0][ix + 1]
            b0, b1 = back_g[0][ix], back_g[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[nz][ix], front_g[nz][ix + 1]
            b0, b1 = back_g[nz][ix], back_g[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][0], front_g[iz + 1][0]
            b0, b1 = back_g[iz][0], back_g[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][nx], front_g[iz + 1][nx]
            b0, b1 = back_g[iz][nx], back_g[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


def compute_grid_normals(grid: list[list[Vector]], flip: bool = False) -> list[list[Vector]]:
    nz = len(grid)
    nx = len(grid[0])
    norms = []
    for iz in range(nz):
        row = []
        for ix in range(nx):
            i0, i1 = max(0, iz - 1), min(nz - 1, iz + 1)
            j0, j1 = max(0, ix - 1), min(nx - 1, ix + 1)
            dz = grid[i1][ix] - grid[i0][ix]
            dx = grid[iz][j1] - grid[iz][j0]
            n = dx.cross(dz)
            if n.length < 1e-8:
                n = Vector((0.0, -1.0, 0.0))
            else:
                n.normalize()
            if flip:
                n = -n
            row.append(n)
        norms.append(row)
    return norms


# ---------------------------------------------------------------------------
# Build Scrapjaw (scrapjaw) Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_scrapjaw_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 16px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Riveted Red/Yellow Barrel, Scrap-Jaw Bumper & Rear Spoiler
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Asymmetric Glowing Headlights, Exhaust Stacks/Collars, Brows & Patches
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — 5 Wheels (2 Huge Knobby Rear Tractor, 2 Yellow-Hub Mid, 1 Caster)
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 5 Steel Teeth, 2 Spoiler Struts, 2 Axles & Caster Fork Bracket
    # =========================================================================

    # --- TOP-LEFT ---
    r_barrel = reg(AtlasRect("barrel_body", "red_barrel", 0.012, 0.685, 0.488, 0.988))
    r_jaw = reg(AtlasRect("jaw_bumper", "scrap_jaw", 0.012, 0.512, 0.285, 0.668))
    r_spoiler = reg(AtlasRect("rear_spoiler", "yellow_spoiler", 0.302, 0.512, 0.488, 0.668))

    # --- TOP-RIGHT ---
    r_eye_crk = reg(AtlasRect("headlight_cracked", "eye_cracked", 0.512, 0.760, 0.742, 0.988))
    r_eye_flt = reg(AtlasRect("headlight_fluted", "eye_fluted", 0.758, 0.760, 0.988, 0.988))
    exh_rects = build_grid_rects("exhaust", "exhaust_pipe", 4, cols=4, rows=1,
                                 u0=0.504, v0=0.630, u1=0.996, v1=0.746, pad=0.008)
    exh_rects[2].role = "dark_steel"  # collar_l
    exh_rects[3].role = "dark_steel"  # collar_r
    brow_patch = build_grid_rects("plate_acc", "red_brow", 4, cols=4, rows=1,
                                  u0=0.504, v0=0.504, u1=0.996, v1=0.616, pad=0.008)
    brow_patch[2].role = "steel_patch"
    brow_patch[3].role = "steel_patch"
    for r in exh_rects + brow_patch:
        atlas.append(r)

    # --- BOT-LEFT: 5 Junkyard Wheels ---
    r_w_rl = reg(AtlasRect("wheel_rear_l", "tractor_wheel", 0.012, 0.264, 0.242, 0.488))
    r_w_rr = reg(AtlasRect("wheel_rear_r", "tractor_wheel", 0.258, 0.264, 0.488, 0.488))
    r_w_ml = reg(AtlasRect("wheel_mid_l", "mid_wheel", 0.012, 0.012, 0.168, 0.246))
    r_w_mr = reg(AtlasRect("wheel_mid_r", "mid_wheel", 0.184, 0.012, 0.340, 0.246))
    r_w_ca = reg(AtlasRect("wheel_caster", "caster_wheel", 0.356, 0.012, 0.488, 0.246))

    # --- BOT-RIGHT: 11 Hardware Parts (5 Teeth, 2 Struts, 2 Axles, 2 Caster Fork Pieces) ---
    hw_rects = build_grid_rects("hw", "steel_tooth", 11, cols=4, rows=3,
                                u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.008)
    for k in range(5, 11):
        hw_rects[k].role = "dark_steel"
    for r in hw_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # Build in clean canonical rover coords: Nose = -Y, Width = X, Up = +Z
    # (Then rotate +45 deg around Z before normalization to match station.glb!)
    # =========================================================================

    # 1. HORIZONTAL RIVETED RED/YELLOW OIL-DRUM BARREL CHASSIS
    # Rotated +90 deg around X -> local +Z points along -Y (front face at z_top = +0.345 -> Y = -0.345!)
    barrel_profile = [
        (-0.340, 0.185, 0.185, 0.0, 0.0),   # rear bevel face
        (-0.315, 0.242, 0.242, 0.0, 0.0),   # rear chime rim
        (-0.275, 0.252, 0.252, 0.0, 0.0),   # rear raised hoop
        (-0.140, 0.248, 0.248, 0.0, 0.0),   # mid-rear drum
        (-0.080, 0.258, 0.258, 0.0, 0.0),   # center raised steel strap hoop
        ( 0.080, 0.248, 0.248, 0.0, 0.0),   # mid-front drum
        ( 0.145, 0.258, 0.258, 0.0, 0.0),   # front raised steel strap hoop
        ( 0.305, 0.246, 0.246, 0.0, 0.0),   # front barrel collar
        ( 0.342, 0.254, 0.254, 0.0, 0.0),   # front chime lip
        ( 0.352, 0.215, 0.215, 0.0, 0.0),   # front recessed face edge
    ]
    mb.add_lathe("barrel_body", "red_barrel", barrel_profile, segs=16, rect=r_barrel,
                 center=(0.0, 0.0, 0.375), rot_euler=(math.pi * 0.5, 0.0, 0.0),
                 cap_scale=0.14, flat_caps=True)

    # Bolted Steel Side Repair Patch Plates on left & right flanks of the barrel
    for side_s, p_name, p_rect in [(-1.0, "patch_l", brow_patch[2]), (1.0, "patch_r", brow_patch[3])]:
        p_grid = []
        for iz in range(3):
            tz = iz / 2.0
            ang = math.radians(15.0 + tz * 36.0)
            row = []
            for ix in range(3):
                tx = ix / 2.0
                y = 0.14 + tx * 0.14
                r_p = 0.252
                x = side_s * math.cos(ang) * r_p
                z = 0.375 + math.sin(ang) * r_p
                row.append(Vector((x, y, z)))
            p_grid.append(row)
        p_norms = compute_grid_normals(p_grid, flip=False)
        if p_norms[1][1].x * side_s < 0.0:
            p_norms = [[-n for n in r] for r in p_norms]
        mb.add_curved_plate(p_name, "steel_patch", p_grid, p_norms, 0.014, p_rect, smooth_faces=False)

    # 2. FIERCE BEVELED STEEL SCRAP-JAW BUMPER + 5 TALL SQUARE STEEL UNDERBITE TEETH
    nu_j, nv_j = 6, 2
    jaw_grid = []
    for iz in range(nv_j + 1):
        tz = iz / nv_j  # 0 = upper tooth lip, 1 = lower jaw chin bevel
        row = []
        for ix in range(nu_j + 1):
            tx = ix / nu_j  # 0 = left (-X), 1 = right (+X)
            s = (tx - 0.5) * 2.0  # -1..+1
            ang = s * math.radians(66.0)
            r_j = 0.274 + 0.024 * (1.0 - abs(tz - 0.5) * 2.0)
            x = math.sin(ang) * r_j
            y = -0.188 - math.cos(ang) * (r_j * 0.90)
            # Sweeps up at outer bulldog jaw corners, sits cleanly BELOW headlights so teeth shine!
            z_top = 0.246 + 0.068 * (s * s)
            z_bot = 0.140 + 0.045 * (s * s)
            z = z_top * (1.0 - tz) + z_bot * tz
            row.append(Vector((x, y, z)))
        jaw_grid.append(row)
    jaw_norms = compute_grid_normals(jaw_grid, flip=False)
    if jaw_norms[1][3].y > 0.0:
        jaw_norms = [[-n for n in r] for r in jaw_norms]
    mb.add_curved_plate("jaw_bumper", "scrap_jaw", jaw_grid, jaw_norms, 0.032, r_jaw, smooth_faces=False)

    # 5 Prominent Chunky Square Steel Underbite Teeth silhouetted cleanly in front of dark furnace maw!
    for ti, s in enumerate([-0.70, -0.35, 0.0, 0.35, 0.70]):
        ang = s * math.radians(66.0)
        tx = math.sin(ang) * 0.268
        ty = -0.186 - math.cos(ang) * (0.268 * 0.90)
        tz_base = 0.238 + 0.066 * (s * s)
        t_h = 0.072 + (0.016 if abs(s) > 0.5 else 0.0)
        tooth_prof = [
            (0.000, 0.028, 0.024, 0.0, 0.0),
            (t_h * 0.78, 0.025, 0.021, 0.0, 0.0),
            (t_h, 0.019, 0.016, 0.0, 0.0),
        ]
        mb.add_lathe(f"tooth_{ti}", "steel_tooth", tooth_prof, segs=4, rect=hw_rects[ti],
                     center=(tx, ty, tz_base), rot_euler=(-0.14, 0.0, -ang + math.pi * 0.25),
                     flat_all=True)

    # 3. ASYMMETRIC GLOWING HEADLIGHT EYES (Raised cleanly above jaw & teeth!) + V-EYEBROWS
    hl_crk_prof = [
        (-0.042, 0.074, 0.074, 0.0, 0.0),
        ( 0.000, 0.082, 0.082, 0.0, 0.0),
        ( 0.046, 0.080, 0.080, 0.0, 0.0),
        ( 0.054, 0.064, 0.064, 0.0, 0.0),
        ( 0.068, 0.038, 0.038, 0.0, 0.0),
    ]
    mb.add_lathe("headlight_cracked", "eye_cracked", hl_crk_prof, segs=10, rect=r_eye_crk,
                 center=(-0.100, -0.345, 0.422), rot_euler=(math.pi * 0.5, 0.0, 0.14), cap_scale=0.22)

    hl_flt_prof = [
        (-0.040, 0.066, 0.066, 0.0, 0.0),
        ( 0.000, 0.072, 0.072, 0.0, 0.0),
        ( 0.042, 0.070, 0.070, 0.0, 0.0),
        ( 0.050, 0.056, 0.056, 0.0, 0.0),
        ( 0.064, 0.034, 0.034, 0.0, 0.0),
    ]
    mb.add_lathe("headlight_fluted", "eye_fluted", hl_flt_prof, segs=10, rect=r_eye_flt,
                 center=( 0.098, -0.345, 0.425), rot_euler=(math.pi * 0.5, 0.0, -0.14), cap_scale=0.22)

    # Fierce V-Angled Riveted Red Steel Eyebrow Plates bolted cleanly above the headlights!
    for side_s, b_name, b_rect in [(-1.0, "brow_l", brow_patch[0]), (1.0, "brow_r", brow_patch[1])]:
        b_grid = []
        for iz in range(2):
            tz = iz
            row = []
            for ix in range(3):
                tx = ix / 2.0
                x = side_s * (0.012 + tx * 0.172)
                y = -0.398 + 0.036 * tx
                z_base = 0.452 + 0.088 * tx
                z = z_base + (1.0 - tz) * 0.044
                row.append(Vector((x, y, z)))
            b_grid.append(row)
        b_norms = compute_grid_normals(b_grid, flip=False)
        if b_norms[0][1].y > 0.0:
            b_norms = [[-n for n in r] for r in b_norms]
        mb.add_curved_plate(b_name, "red_brow", b_grid, b_norms, 0.022, b_rect, smooth_faces=False)

    # 4. TWIN KINKED BULL-HORN EXHAUST STACKS + BOLTED COLLARS
    for side_s, idx_e in [(-1.0, 0), (1.0, 1)]:
        col_prof = [
            (-0.040, 0.060, 0.060, 0.0, 0.0),
            ( 0.005, 0.062, 0.062, 0.0, 0.0),
            ( 0.035, 0.050, 0.050, 0.0, 0.0),
        ]
        mb.add_lathe(f"exhaust_collar_{idx_e}", "dark_steel", col_prof, segs=8, rect=exh_rects[2 + idx_e],
                     center=(side_s * 0.138, -0.155, 0.585), rot_euler=(0.0, side_s * 0.36, 0.0), flat_all=True)
        exh_pts = [
            (side_s * 0.132, -0.155, 0.580),
            (side_s * 0.168, -0.145, 0.695),
            (side_s * 0.195, -0.195, 0.815),
            (side_s * 0.228, -0.275, 0.905),
        ]
        mb.add_tube(f"exhaust_pipe_{idx_e}", "exhaust_pipe", exh_pts, [0.040, 0.040, 0.042, 0.044],
                    segs=7, rect=exh_rects[idx_e], cap_scale=0.16, smooth_wall=False)

    # 5. REAR SCALLOPED CHIPPED-YELLOW SPOILER BANNER + 2 BOLTED STEEL STRUTS (Reaches Z = 0.995!)
    for side_s, idx_s in [(-1.0, 0), (1.0, 1)]:
        mb.add_tube(f"spoiler_strut_{idx_s}", "dark_steel",
                    [(side_s * 0.105, 0.210, 0.560), (side_s * 0.105, 0.222, 0.810)],
                    [0.022, 0.020], segs=4, rect=hw_rects[5 + idx_s], cap_scale=0.25, smooth_wall=False)

    nu_sp, nv_sp = 6, 2
    sp_grid = []
    for iz in range(nv_sp + 1):
        tz = iz / nv_sp
        row = []
        for ix in range(nu_sp + 1):
            tx = ix / nu_sp
            s = (tx - 0.5) * 2.0
            x = s * 0.225
            y = 0.210 + 0.052 * (s * s) - 0.025 * (1.0 - tz)
            scallop = 0.032 * math.cos(math.pi * s * 2.0)
            z_top = 0.975 - 0.028 * (1.0 - s * s) + 0.018 * scallop
            z_bot = 0.765 + 0.038 * (1.0 - s * s)
            z = z_top * (1.0 - tz) + z_bot * tz
            row.append(Vector((x, y, z)))
        sp_grid.append(row)
    sp_norms = compute_grid_normals(sp_grid, flip=False)
    if sp_norms[1][3].y > 0.0:
        sp_norms = [[-n for n in r] for r in sp_norms]
    mb.add_curved_plate("rear_spoiler", "yellow_spoiler", sp_grid, sp_norms, 0.020, r_spoiler, smooth_faces=False)

    # 6. FIVE-WHEEL JUNKYARD UNDERCARRIAGE (All 5 wheels grounded at Z == 0.00!)
    mb.add_tube("axle_rear", "dark_steel", [(-0.295, 0.205, 0.210), (0.295, 0.205, 0.210)],
                [0.034, 0.034], segs=6, rect=hw_rects[7], cap_scale=0.25, smooth_wall=False)
    mb.add_tube("axle_mid", "dark_steel", [(-0.275, -0.115, 0.135), (0.275, -0.115, 0.135)],
                [0.026, 0.026], segs=6, rect=hw_rects[8], cap_scale=0.25, smooth_wall=False)

    # A. Two HUGE Knobby Rear Tractor Wheels (14 sharp flat-shaded chunky tread lugs, Z_min == 0!)
    rear_w_prof = [
        (-0.072, 0.128, 0.128, 0.0, 0.0),
        (-0.068, 0.194, 0.194, 0.0, 0.0),
        ( 0.000, 0.200, 0.200, 0.0, 0.0),
        ( 0.068, 0.194, 0.194, 0.0, 0.0),
        ( 0.072, 0.128, 0.128, 0.0, 0.0),
        ( 0.086, 0.048, 0.048, 0.0, 0.0),
    ]

    def tractor_lug_fn(theta, t, ring_i):
        if ring_i in (1, 2, 3):
            lug = 1.0 if math.sin(14.0 * theta) > 0.0 else 0.0
            return 0.91 + 0.145 * lug
        return 1.0

    mb.add_lathe("wheel_rear_l", "tractor_wheel", rear_w_prof, segs=28, rect=r_w_rl,
                 center=(-0.275, 0.205, 0.212), rot_euler=(0.0, -math.pi * 0.5, 0.0),
                 fold_fn=tractor_lug_fn, flat_all=True)
    mb.add_lathe("wheel_rear_r", "tractor_wheel", rear_w_prof, segs=28, rect=r_w_rr,
                 center=( 0.275, 0.205, 0.212), rot_euler=(0.0,  math.pi * 0.5, 0.0),
                 fold_fn=tractor_lug_fn, flat_all=True)

    # B. Two Medium Smooth Mid-Front Wheels (yellow bolted hubs, grounded at Z = 0.00!)
    mid_w_prof = [
        (-0.044, 0.088, 0.088, 0.0, 0.0),
        (-0.040, 0.132, 0.132, 0.0, 0.0),
        ( 0.000, 0.135, 0.135, 0.0, 0.0),
        ( 0.040, 0.132, 0.132, 0.0, 0.0),
        ( 0.044, 0.088, 0.088, 0.0, 0.0),
        ( 0.054, 0.036, 0.036, 0.0, 0.0),
    ]
    mb.add_lathe("wheel_mid_l", "mid_wheel", mid_w_prof, segs=14, rect=r_w_ml,
                 center=(-0.258, -0.115, 0.135), rot_euler=(0.0, -math.pi * 0.5, 0.0), flat_caps=True)
    mb.add_lathe("wheel_mid_r", "mid_wheel", mid_w_prof, segs=14, rect=r_w_mr,
                 center=( 0.258, -0.115, 0.135), rot_euler=(0.0,  math.pi * 0.5, 0.0), flat_caps=True)

    # C. Front Chin Swivel Caster Wheel + Bolted Steel Fork Bracket (grounded at Z = 0.00!)
    mb.add_tube("caster_stem", "dark_steel", [(0.0, -0.320, 0.210), (0.0, -0.345, 0.125)],
                [0.030, 0.028], segs=4, rect=hw_rects[9], cap_scale=0.25, smooth_wall=False)
    mb.add_tube("caster_fork", "dark_steel",
                [(-0.048, -0.348, 0.068), (-0.048, -0.348, 0.135), (0.048, -0.348, 0.135), (0.048, -0.348, 0.068)],
                [0.014, 0.015, 0.015, 0.014], segs=4, rect=hw_rects[10], cap_scale=0.25, smooth_wall=False)
    caster_prof = [
        (-0.032, 0.046, 0.046, 0.0, 0.0),
        (-0.028, 0.068, 0.068, 0.0, 0.0),
        ( 0.000, 0.072, 0.072, 0.0, 0.0),
        ( 0.028, 0.068, 0.068, 0.0, 0.0),
        ( 0.032, 0.046, 0.046, 0.0, 0.0),
    ]
    mb.add_lathe("wheel_caster", "caster_wheel", caster_prof, segs=12, rect=r_w_ca,
                 center=(0.0, -0.348, 0.072), rot_euler=(0.0, math.pi * 0.5, 0.0), flat_caps=True)

    # =========================================================================
    # Apply exact +45 deg shelf yaw matching station.glb's baked 0.9154x0.9154x1.0 footprint!
    # Normalize: origin (0,0,0), Z_min == 0.0, max_extent == 1.0
    # =========================================================================
    R_shelf = Matrix.Rotation(math.radians(45.0), 3, "Z")
    rot_verts = [R_shelf @ v for v in mb.verts]

    bmin = Vector((min(v.x for v in rot_verts), min(v.y for v in rot_verts), min(v.z for v in rot_verts)))
    bmax = Vector((max(v.x for v in rot_verts), max(v.y for v in rot_verts), max(v.z for v in rot_verts)))
    ext = bmax - bmin
    scale = 1.0 / max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    norm_verts = [Vector(((v.x - cx) * scale, (v.y - cy) * scale, (v.z - bmin.z) * scale)) for v in rot_verts]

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
# Procedural 1024x1024 Bespoke Industrial Scrap PBR Textures (6px Gutter!)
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


def fbm_2d(h, w, freqs=((6, 6), (18, 18), (44, 44)), weights=(0.50, 0.32, 0.18), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.22, dtype=np.float32)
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

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_fine = fbm_2d(sh, sw, ((8, 8), (22, 22), (52, 52)), (0.48, 0.32, 0.20), seed=600 + idx * 17)
        rust_n = fbm_2d(sh, sw, ((5, 5), (14, 14), (32, 32)), (0.55, 0.30, 0.15), seed=900 + idx * 23)

        rust_col = np.array([0.36, 0.17, 0.08], dtype=np.float32)
        steel_col = np.array([0.56, 0.56, 0.58], dtype=np.float32)
        dark_iron = np.array([0.22, 0.21, 0.23], dtype=np.float32)

        if r.role == "red_barrel":
            # Battle-worn weathered crimson-rust oil-drum barrel with yellow hazard splashes, riveted steel hoops & rear bolts!
            red_hi = np.array([0.52, 0.14, 0.12], dtype=np.float32)
            red_lo = np.array([0.24, 0.06, 0.06], dtype=np.float32)
            yel_paint = np.array([0.74, 0.55, 0.13], dtype=np.float32)

            col = red_lo * (1.0 - n_fine[..., None]) + red_hi * (0.28 + 0.72 * n_fine[..., None])

            # Chipped weathered yellow hazard stripe patches across mid-barrel (v in 0.42..0.78)
            yel_zone = smoothstep(0.40, 0.48, v) * (1.0 - smoothstep(0.76, 0.84, v))
            yel_chip = smoothstep(0.44, 0.62, rust_n + 0.18 * np.sin(u * math.pi * 4.0)) * yel_zone
            col = col * (1.0 - 0.86 * yel_chip[..., None]) + yel_paint * (0.82 + 0.26 * n_fine[..., None]) * (0.86 * yel_chip[..., None])

            # Riveted dark rusted steel barrel straps/hoops at v = 0.25, 0.45, 0.64, 0.84 & weathered rear cap rim
            hoops = np.zeros_like(u)
            for vh in [0.25, 0.45, 0.64, 0.84]:
                hoops = np.maximum(hoops, 1.0 - smoothstep(0.018, 0.032, np.abs(v - vh)))
            rear_cap = 1.0 - smoothstep(0.09, 0.14, v)
            riv_u = (u * 18.0) % 1.0
            rivets = hoops * (1.0 - smoothstep(0.18, 0.30, np.abs(riv_u - 0.50)))
            rear_bolts = rear_cap * smoothstep(0.04, 0.08, v) * (1.0 - smoothstep(0.18, 0.30, np.abs((u * 8.0) % 1.0 - 0.50)))
            rivets = np.maximum(rivets, rear_bolts)

            # Heavy industrial rust patina across seams, rear cap & crevices
            rust_m = smoothstep(0.48, 0.72, rust_n + 0.25 * hoops + 0.25 * rear_cap)
            col = col * (1.0 - 0.82 * hoops[..., None]) + dark_iron * (0.82 * hoops[..., None])
            col = col * (1.0 - 0.72 * rust_m[..., None]) + rust_col * (0.72 * rust_m[..., None])
            col = col * (1.0 - 0.65 * rivets[..., None]) + steel_col * (0.65 * rivets[..., None])

            # Deep dark recessed furnace-maw on lower front face (v > 0.88, u around 0.22..0.78)
            front_maw = smoothstep(0.87, 0.93, v) * (1.0 - smoothstep(0.26, 0.36, np.abs(u - 0.50)))
            col = col * (1.0 - 0.92 * front_maw[..., None]) + np.array([0.04, 0.018, 0.018], dtype=np.float32) * (0.92 * front_maw[..., None])

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = np.clip((0.38 + 0.48 * hoops + 0.32 * rivets) * (1.0 - rust_m * 0.65) * (1.0 - front_maw), 0.0, 0.90)
            rough[y0:y1, x0:x1] = np.clip(0.56 + 0.32 * rust_m + 0.14 * n_fine - 0.20 * rivets, 0.26, 0.92)
            ao[y0:y1, x0:x1] = np.clip(0.86 - 0.32 * hoops - 0.55 * front_maw, 0.22, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.18 * hoops + 0.24 * rivets + 0.12 * n_fine - 0.14 * rust_m, 0.0, 1.0)

        elif r.role == "scrap_jaw":
            # Heavy riveted raw steel scrap-jaw bumper with chipped red/white warning stripes & rusted edges!
            u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            red_stripe = np.array([0.58, 0.14, 0.12], dtype=np.float32)
            stripe = smoothstep(-0.15, 0.15, np.sin((u_s * 5.0 + v_s * 1.4) * math.pi)) * smoothstep(0.32, 0.58, n_fine)
            rust_m = smoothstep(0.48, 0.72, rust_n)
            col = steel_col * (0.72 + 0.34 * n_fine[..., None])
            col = col * (1.0 - 0.60 * stripe[..., None]) + red_stripe * (0.60 * stripe[..., None])
            col = col * (1.0 - 0.74 * rust_m[..., None]) + rust_col * (0.74 * rust_m[..., None])
            bolts = np.zeros_like(u)
            for bu, bv in [(0.14, 0.65), (0.36, 0.38), (0.64, 0.38), (0.86, 0.65)]:
                db = np.sqrt(((u_s - bu) / 0.042) ** 2 + ((v_s - bv) / 0.11) ** 2)
                bolts = np.maximum(bolts, 1.0 - smoothstep(0.65, 1.0, db))
            col = col * (1.0 - bolts[..., None]) + np.array([0.74, 0.66, 0.54], dtype=np.float32) * bolts[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = np.clip(0.84 * (1.0 - 0.65 * rust_m - 0.50 * stripe) + 0.85 * bolts, 0.10, 0.92)
            rough[y0:y1, x0:x1] = np.clip(0.36 + 0.42 * rust_m + 0.16 * n_fine, 0.24, 0.90)
            ao[y0:y1, x0:x1] = 0.86 - 0.20 * rust_m
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.28 * bolts + 0.12 * n_fine - 0.12 * rust_m, 0.0, 1.0)

        elif r.role == "yellow_spoiler":
            # Broad chipped mustard-yellow painted banner with rusted iron perimeter border & 4 corner bolts!
            u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            yel_hi = np.array([0.78, 0.60, 0.14], dtype=np.float32)
            yel_lo = np.array([0.48, 0.34, 0.08], dtype=np.float32)
            d_edge = np.minimum(np.minimum(u_s, 1.0 - u_s), np.minimum(v_s, 1.0 - v_s))
            edge_rust = smoothstep(0.52, 0.78, rust_n * 0.75 + 0.85 * (1.0 - smoothstep(0.0, 0.18, d_edge)))
            col = yel_lo * (1.0 - n_fine[..., None]) + yel_hi * (0.35 + 0.65 * n_fine[..., None])
            col = col * (1.0 - 0.88 * edge_rust[..., None]) + rust_col * (0.88 * edge_rust[..., None])
            bolts = np.zeros_like(u)
            for bu, bv in [(0.10, 0.84), (0.90, 0.84), (0.12, 0.18), (0.88, 0.18)]:
                db = np.sqrt(((u_s - bu) / 0.045) ** 2 + ((v_s - bv) / 0.085) ** 2)
                bolts = np.maximum(bolts, 1.0 - smoothstep(0.65, 1.0, db))
            col = col * (1.0 - bolts[..., None]) + steel_col * bolts[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = np.clip(0.22 + 0.50 * edge_rust + 0.65 * bolts, 0.0, 0.88)
            rough[y0:y1, x0:x1] = np.clip(0.58 + 0.28 * edge_rust + 0.10 * n_fine, 0.28, 0.92)
            ao[y0:y1, x0:x1] = 0.88
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.26 * bolts + 0.10 * n_fine - 0.10 * edge_rust, 0.0, 1.0)

        elif r.role == "eye_cracked":
            # Chunky gunmetal steel headlight housing + glowing warm-ivory CRACKED spiderweb glass!
            is_lens = smoothstep(0.54, 0.60, v)
            glass_glow = np.array([0.92, 0.84, 0.62], dtype=np.float32)
            r_lens = np.clip((1.0 - v) / 0.42, 0.0, 1.0)
            ang = u * math.pi * 2.0
            # Bold dark radial spiderweb fracture spokes + 2 fracture rings!
            spoke = 1.0 - smoothstep(0.045, 0.095, np.abs(np.sin(ang * 4.5 + 0.35 * r_lens)))
            ring_cr = (1.0 - smoothstep(0.025, 0.055, np.abs(r_lens - 0.45))) + (1.0 - smoothstep(0.025, 0.055, np.abs(r_lens - 0.78)))
            cracks = np.clip((spoke + 0.80 * ring_cr) * is_lens, 0.0, 1.0)
            lens_col = glass_glow * (0.78 + 0.22 * (1.0 - r_lens[..., None])) * (1.0 - 0.92 * cracks[..., None])

            bez_col = steel_col * (0.64 + 0.34 * n_fine[..., None]) * (1.0 - 0.45 * smoothstep(0.52, 0.74, rust_n)[..., None]) + rust_col * (0.45 * smoothstep(0.52, 0.74, rust_n)[..., None])
            col = bez_col * (1.0 - is_lens[..., None]) + lens_col * is_lens[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.82 * (1.0 - is_lens)
            rough[y0:y1, x0:x1] = 0.44 * (1.0 - is_lens) + (0.14 + 0.55 * cracks) * is_lens
            ao[y0:y1, x0:x1] = 0.90 - 0.55 * cracks
            height[y0:y1, x0:x1] = 0.50 - 0.28 * cracks + 0.08 * n_fine * (1.0 - is_lens)
            emissive[y0:y1, x0:x1] = glass_glow * (is_lens[..., None] * (1.0 - 0.96 * cracks[..., None]) * 0.62)

        elif r.role == "eye_fluted":
            # Gunmetal bezel + glowing golden-amber fluted fresnel glass headlight!
            is_lens = smoothstep(0.54, 0.60, v)
            amber_hot = np.array([0.98, 0.78, 0.20], dtype=np.float32)
            amber_edge = np.array([0.66, 0.34, 0.05], dtype=np.float32)
            r_lens = np.clip((1.0 - v) / 0.42, 0.0, 1.0)
            flute = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 14.0)
            lens_col = amber_hot * (1.0 - 0.62 * r_lens[..., None]) + amber_edge * (0.62 * r_lens[..., None])
            lens_col *= (0.72 + 0.34 * flute[..., None])

            bez_col = steel_col * (0.62 + 0.34 * n_fine[..., None])
            col = bez_col * (1.0 - is_lens[..., None]) + lens_col * is_lens[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.82 * (1.0 - is_lens)
            rough[y0:y1, x0:x1] = 0.44 * (1.0 - is_lens) + 0.16 * is_lens
            ao[y0:y1, x0:x1] = 0.90
            height[y0:y1, x0:x1] = 0.50 + 0.22 * flute * is_lens + 0.08 * n_fine * (1.0 - is_lens)
            emissive[y0:y1, x0:x1] = amber_hot * (is_lens[..., None] * (0.42 + 0.50 * (1.0 - r_lens[..., None])) * (0.68 + 0.36 * flute[..., None]))

        elif r.role == "exhaust_pipe":
            # Rusted gunmetal exhaust horn stacks with dark soot-black exhaust bore at top tip (v > 0.82)!
            soot = smoothstep(0.78, 0.90, v)
            rust_m = smoothstep(0.48, 0.74, rust_n)
            col = steel_col * (0.68 + 0.34 * n_fine[..., None])
            col = col * (1.0 - 0.72 * rust_m[..., None]) + rust_col * (0.72 * rust_m[..., None])
            col = col * (1.0 - 0.92 * soot[..., None]) + np.array([0.04, 0.035, 0.035], dtype=np.float32) * (0.92 * soot[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.84 * (1.0 - 0.65 * rust_m) * (1.0 - soot)
            rough[y0:y1, x0:x1] = np.clip(0.36 + 0.44 * rust_m + 0.50 * soot, 0.25, 0.95)
            ao[y0:y1, x0:x1] = 0.90 - 0.65 * soot
            height[y0:y1, x0:x1] = 0.50 + 0.10 * n_fine - 0.20 * soot

        elif r.role == "red_brow":
            # Riveted chipped crimson-red steel angry eyebrow bars with bright steel bolts at ends!
            u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
            v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
            red_b = np.array([0.68, 0.17, 0.14], dtype=np.float32)
            rust_m = smoothstep(0.55, 0.78, rust_n)
            col = red_b * (0.76 + 0.34 * n_fine[..., None])
            col = col * (1.0 - 0.68 * rust_m[..., None]) + rust_col * (0.68 * rust_m[..., None])
            bolts = np.maximum(
                1.0 - smoothstep(0.55, 0.95, np.sqrt(((u_s - 0.16) / 0.08) ** 2 + ((v_s - 0.50) / 0.22) ** 2)),
                1.0 - smoothstep(0.55, 0.95, np.sqrt(((u_s - 0.84) / 0.08) ** 2 + ((v_s - 0.50) / 0.22) ** 2)),
            )
            col = col * (1.0 - bolts[..., None]) + steel_col * bolts[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = np.clip(0.35 + 0.55 * bolts, 0.0, 0.90)
            rough[y0:y1, x0:x1] = np.clip(0.50 + 0.30 * rust_m - 0.22 * bolts, 0.24, 0.88)
            ao[y0:y1, x0:x1] = 0.88
            height[y0:y1, x0:x1] = 0.50 + 0.24 * bolts + 0.08 * n_fine

        elif r.role in ("steel_patch", "steel_tooth", "dark_steel"):
            # Salvaged steel plates, bolted patches, square jaw teeth, struts & axles!
            rust_m = smoothstep(0.52, 0.76, rust_n)
            base_m = steel_col if r.role != "dark_steel" else np.array([0.32, 0.31, 0.33], dtype=np.float32)
            col = base_m * (0.74 + 0.34 * n_fine[..., None])
            col = col * (1.0 - 0.62 * rust_m[..., None]) + rust_col * (0.62 * rust_m[..., None])
            if r.role == "steel_patch":
                u_s = np.where(u < 0.48, np.clip((u - 0.02) / 0.44, 0.0, 1.0), np.clip((u - 0.52) / 0.44, 0.0, 1.0))
                v_s = np.clip((v - 0.06) / 0.88, 0.0, 1.0)
                bolts = np.zeros_like(u)
                for bu, bv in [(0.16, 0.82), (0.84, 0.82), (0.16, 0.18), (0.84, 0.18)]:
                    bolts = np.maximum(bolts, 1.0 - smoothstep(0.60, 1.0, np.sqrt(((u_s - bu) / 0.06) ** 2 + ((v_s - bv) / 0.08) ** 2)))
                col = col * (1.0 - bolts[..., None]) + np.array([0.74, 0.72, 0.70], dtype=np.float32) * bolts[..., None]
                ht = 0.50 + 0.24 * bolts + 0.08 * n_fine
            else:
                ht = 0.50 + 0.10 * n_fine
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = 0.85 * (1.0 - 0.60 * rust_m)
            rough[y0:y1, x0:x1] = np.clip(0.32 + 0.42 * rust_m + 0.14 * n_fine, 0.22, 0.88)
            ao[y0:y1, x0:x1] = 0.88 - 0.16 * rust_m
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)

        elif r.role in ("tractor_wheel", "mid_wheel", "caster_wheel"):
            # Dark vulcanized rubber tire tread (v in 0.20..0.72) + rusted bronze/yellow bolted wheel hubs (v < 0.20 or v > 0.72)!
            is_tire = smoothstep(0.18, 0.24, v) * (1.0 - smoothstep(0.68, 0.74, v))
            rubber = np.array([0.13, 0.125, 0.135], dtype=np.float32) * (0.78 + 0.36 * n_fine[..., None])
            if r.role == "tractor_wheel":
                hub_col = np.array([0.58, 0.34, 0.12], dtype=np.float32)  # rusty bronze-ochre rear tractor hub!
            elif r.role == "mid_wheel":
                hub_col = np.array([0.76, 0.56, 0.14], dtype=np.float32)  # yellow-painted mid-wheel hub!
            else:
                hub_col = np.array([0.46, 0.28, 0.14], dtype=np.float32)  # rusty steel caster hub!

            # 6 lug bolts around hub face (v ~ 0.80)
            bolt_u = (u * 6.0) % 1.0
            hub_bolts = (1.0 - is_tire) * smoothstep(0.74, 0.86, v) * (1.0 - smoothstep(0.14, 0.26, np.abs(bolt_u - 0.50)))
            rust_m = smoothstep(0.54, 0.78, rust_n) * (1.0 - is_tire)
            h_col = hub_col * (0.74 + 0.36 * n_fine[..., None])
            h_col = h_col * (1.0 - 0.55 * rust_m[..., None]) + rust_col * (0.55 * rust_m[..., None])
            h_col = h_col * (1.0 - 0.65 * hub_bolts[..., None]) + steel_col * (0.65 * hub_bolts[..., None])

            col = h_col * (1.0 - is_tire[..., None]) + rubber * is_tire[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1] = (0.68 * (1.0 - 0.5 * rust_m) + 0.20 * hub_bolts) * (1.0 - is_tire)
            rough[y0:y1, x0:x1] = 0.86 * is_tire + (0.44 + 0.28 * rust_m) * (1.0 - is_tire)
            ao[y0:y1, x0:x1] = 0.86 - 0.15 * is_tire
            height[y0:y1, x0:x1] = 0.50 + 0.20 * hub_bolts + 0.10 * n_fine

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.6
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
# Build Single OPAQUE PBR Material (M_Scrapjaw)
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
    nrm_map.inputs["Strength"].default_value = 0.88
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

    world = bpy.data.worlds.new("Scrapjaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.96, 0.90))


def make_camera(loc, target, lens=48.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="scrapjaw_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (matches scrapjaw.jpg camera!) | Front (-Y shelf view) | Rear/Side 3/4
    im_3q = render_view("matched_3q", (-0.18, -1.88, 0.64), (0.0, 0.0, 0.46), lens=48.0)
    im_front = render_view("front", (1.25, -1.42, 0.50), (0.0, 0.0, 0.46), lens=48.0)
    im_back_3q = render_view("side_back", (-1.35, 1.35, 0.62), (0.0, 0.0, 0.46), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original scrapjaw in station.glb"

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
    orig_obj.name = "scrapjaw_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.54
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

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
        for txt, cx_p in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(32, 20, 18), outline=(228, 174, 52))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (scrapjaw.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4 (-Y Shelf)", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Face Head-On View", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Rear/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(40, 22, 20))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 174, 52), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    draw.text((16, 10),
              f"Scrapjaw (scrapjaw, Gallery #72, Pit) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% vs 4.0K · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 236), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(226, 198, 172), font=f_sub)

    row_meta = [
        ("COLOR", (142, 46, 36), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 58), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 244, 238, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 28, 26))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(148, 108, 92), width=1)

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

    print("[1/6] Building clean low-poly Scrapjaw (scrapjaw) mesh...")
    obj, atlas, shells_info = build_scrapjaw_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 scrapjaw.glb...")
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

    print("[4/6] Running neon_preflight.py (all 12 zero-defect gates)...")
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

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Scrapjaw",
        "gallery_source": 72,
        "category": "Pit",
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
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "original_station_triangles": ORIGINAL_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_RAW_TRIS)) * 100.0, 2),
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

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
