#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Snorkmaw (hazard_ogre, Gallery #18, Build & Rescue)
"Twin curved vents and yellow caution bands echo a work crew"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for hazard_ogre:
  - Target budget: ~2,400-3,900 tris (vs 13,281 raw tris in station.glb = ~74%+ reduction)
  - 1 OPAQUE PBR material (M_HazardOgre), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "hazard_ogre"
  - Extras: {"model": "hazard_ogre", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to hazard_ogre.jpg & station.glb shelf pose/aspect (~0.87 x 0.61 x 1.00):
      1. Twin chunky curved corrugated exhaust/snorkel vents on hunched upper back with conical
         yellow/black caution-block riveted base mounts, bold safety-yellow nozzle collars,
         and recessed dark charcoal louvered intake grilles
      2. Broad forward-draping industrial shoulder pauldrons with razor-crisp diagonal
         yellow/black caution bands & riveted gunmetal steel borders + heavy riveted harness straps
      3. Broad muscular hunched mottled olive-chartreuse ogre torso, overhanging rocky dark brow
         ridge, fierce glowing amber-yellow eyes, deep dark crimson open maw, huge jutting
         khaki-tan underbite chin/jaw, and four sharp chunky ivory conical tusks/fangs
      4. Sturdy asymmetric work-crew brute stance: heavy raised curled beckoning left claw (-X),
         beefy grounded gorilla-knuckle right arm (+X), and wide crouched 4-toe feet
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hazard_ogre"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hazard_ogre.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "hazard_ogre"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_HazardOgre"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_STATION_TRIS = 13281
ORIGINAL_DIMS_BLENDER = [0.8681, 0.6099, 1.0]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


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
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_fn=None):
        """UV sphere with seam on +Y (back), u=0.5 facing -Y (front), sawtooth pole UVs."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz):
            if deform_fn is not None:
                px, py, pz = deform_fn(px, py, pz)
            q = Vector((px * radius * sx, py * radius * sy, pz * radius * sz))
            return c + (R @ q)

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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, closed_loop: bool = False,
                 scale_ab=(1.0, 1.0), rib_amp: float = 0.0, rib_cycles: float = 0.0,
                 profile_fn=None, cap_scale: float = 0.65, ref_up=None):
        """
        Smooth parallel-transport lofted tube along 3D curve `points`.
        Supports elliptical cross-section (scale_ab), bellows corrugation ribs (rib_amp, rib_cycles),
        and custom angular profile_fn(theta, t_along) -> radial_mult.
        Dome-capped ends eliminate sharp 90-degree normal kinks!
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            elif i == 0:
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
        verts = []
        rings_idx = []

        def eval_ring(center_pt, ti, ni, bi, r_base, t_along, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                pm = profile_fn(th, t_along) if profile_fn is not None else 1.0
                rm = r_base * cap_mult * pm
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        if not closed_loop:
            t_s, n_s, b_s = frames[0]
            r_s = rads[0]
            apex_start = len(verts)
            verts.append(pts[0] - t_s * (r_s * cap_scale * 0.92))
            rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.48), t_s, n_s, b_s, r_s, 0.0, 0.72))

            for i in range(n_pts):
                t_along = i / max(1, n_pts - 1)
                rib = 1.0 + rib_amp * math.sin(2.0 * math.pi * rib_cycles * t_along) if rib_cycles > 0 else 1.0
                ti, ni, bi = frames[i]
                rings_idx.append(eval_ring(pts[i], ti, ni, bi, rads[i] * rib, t_along, 1.0))

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.48), t_e, n_e, b_e, r_e, 1.0, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.92))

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
        else:
            for i in range(n_pts):
                t_along = i / n_pts
                ti, ni, bi = frames[i]
                rings_idx.append(eval_ring(pts[i], ti, ni, bi, rads[i], t_along, 1.0))
            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                va, vb = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    u0, u1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                    tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
        """Closed smooth torus (ideal for bold safety-yellow nozzle collars!)."""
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

    def add_curved_plate(self, name: str, role: str, grid_mid: list[list[Vector]],
                         grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect):
        """
        Closed thick curved armor plate / harness strap built from an (nz+1) x (nx+1) grid
        of surface midpoints and outward normals.
        Front & back surfaces are smooth-shaded; 4 rim strips are flat-shaded (zero opposing normals!).
        """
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

        # Front face -> u in [0.02, 0.46], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b = front_g[iz][ix], front_g[iz][ix + 1]
                c, d = front_g[iz + 1][ix + 1], front_g[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(True)

        # Back face -> u in [0.52, 0.96], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b = back_g[iz][ix], back_g[iz][ix + 1]
                c, d = back_g[iz + 1][ix + 1], back_g[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(True)

        # Top rim -> u in [0.02, 0.46], v in [0.96, 0.99]
        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[0][ix], front_g[0][ix + 1]
            b0, b1 = back_g[0][ix], back_g[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        # Bottom rim -> u in [0.02, 0.46], v in [0.01, 0.04]
        for ix in range(nx):
            ua = 0.02 + (ix / nx) * 0.44
            ub = 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_g[nz][ix], front_g[nz][ix + 1]
            b0, b1 = back_g[nz][ix], back_g[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        # Left rim -> u in [0.475, 0.505], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][0], front_g[iz + 1][0]
            b0, b1 = back_g[iz][0], back_g[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        # Right rim -> u in [0.97, 0.995], v in [0.06, 0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_g[iz][nx], front_g[iz + 1][nx]
            b0, b1 = back_g[iz][nx], back_g[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Snorkmaw (hazard_ogre) Sculpt + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_hazard_ogre_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (4 Clean Quadrants, Zero Overlaps, Generous Bleed Margin)
    # =========================================================================
    # --- TOP-LEFT: Hero Organic Body & Face ---
    r_torso = reg(AtlasRect("torso_main", "ogre_skin", 0.010, 0.680, 0.320, 0.990, {"part": "torso"}))
    r_jaw = reg(AtlasRect("lower_jaw", "jaw_tan", 0.330, 0.720, 0.492, 0.990, {"part": "jaw"}))
    r_brow = reg(AtlasRect("head_brow", "brow_rock", 0.010, 0.510, 0.175, 0.670, {"part": "brow"}))
    r_snout = reg(AtlasRect("snout_bridge", "ogre_skin", 0.185, 0.510, 0.320, 0.670, {"part": "snout"}))
    r_mouth = reg(AtlasRect("mouth_cavity", "mouth_maw", 0.330, 0.510, 0.492, 0.710, {"part": "maw"}))

    # --- TOP-RIGHT: Hero Industrial Caution Gear & Twin Vents ---
    r_pauldron_l = reg(AtlasRect("pauldron_l", "caution_pauldron", 0.508, 0.760, 0.745, 0.990, {"side": "L"}))
    r_pauldron_r = reg(AtlasRect("pauldron_r", "caution_pauldron", 0.755, 0.760, 0.990, 0.990, {"side": "R"}))
    r_vbase_l = reg(AtlasRect("vent_base_l", "vent_base", 0.508, 0.635, 0.660, 0.750, {"side": "L"}))
    r_vbase_r = reg(AtlasRect("vent_base_r", "vent_base", 0.670, 0.635, 0.822, 0.750, {"side": "R"}))
    r_vpipe_l = reg(AtlasRect("vent_pipe_l", "vent_pipe", 0.508, 0.510, 0.660, 0.625, {"side": "L"}))
    r_vpipe_r = reg(AtlasRect("vent_pipe_r", "vent_pipe", 0.670, 0.510, 0.822, 0.625, {"side": "R"}))
    r_vnoz_l = reg(AtlasRect("vent_nozzle_l", "vent_nozzle", 0.832, 0.635, 0.910, 0.750, {"side": "L"}))
    r_vnoz_r = reg(AtlasRect("vent_nozzle_r", "vent_nozzle", 0.918, 0.635, 0.990, 0.750, {"side": "R"}))
    r_vgril_l = reg(AtlasRect("vent_grille_l", "vent_grille", 0.832, 0.510, 0.910, 0.625, {"side": "L"}))
    r_vgril_r = reg(AtlasRect("vent_grille_r", "vent_grille", 0.918, 0.510, 0.990, 0.625, {"side": "R"}))

    # --- BOT-LEFT: Limbs, Palms, Feet, Fingers & Toes ---
    r_arm_l = reg(AtlasRect("arm_l", "limb_grad", 0.010, 0.340, 0.165, 0.492, {"grad": "arm"}))
    r_arm_r = reg(AtlasRect("arm_r", "limb_grad", 0.175, 0.340, 0.330, 0.492, {"grad": "arm"}))
    r_leg_l = reg(AtlasRect("leg_l", "limb_grad", 0.340, 0.340, 0.492, 0.492, {"grad": "leg"}))
    r_leg_r = reg(AtlasRect("leg_r", "limb_grad", 0.010, 0.180, 0.165, 0.330, {"grad": "leg"}))
    r_hand_l = reg(AtlasRect("palm_l", "claw_skin", 0.175, 0.255, 0.275, 0.330))
    r_hand_r = reg(AtlasRect("palm_r", "claw_skin", 0.285, 0.255, 0.385, 0.330))
    r_foot_l = reg(AtlasRect("foot_l", "claw_skin", 0.395, 0.255, 0.492, 0.330))
    r_foot_r = reg(AtlasRect("foot_r", "claw_skin", 0.175, 0.180, 0.275, 0.248))

    digit_rects = build_grid_rects("digit", "claw_skin", 16, cols=8, rows=2,
                                   u0=0.010, v0=0.010, u1=0.492, v1=0.172, pad=0.003)
    for r in digit_rects:
        atlas.append(r)
    d_idx = 0

    def next_digit_rect():
        nonlocal d_idx
        r = digit_rects[d_idx]
        d_idx += 1
        return r

    # --- BOT-RIGHT: Gunmetal Harness Straps, Back Plate, Fangs, Eyes, Lip ---
    r_strap_l = reg(AtlasRect("strap_l", "gunmetal_strap", 0.508, 0.300, 0.665, 0.492, {"side": "L"}))
    r_strap_r = reg(AtlasRect("strap_r", "gunmetal_strap", 0.675, 0.300, 0.832, 0.492, {"side": "R"}))
    r_back_pl = reg(AtlasRect("back_plate", "gunmetal_plate", 0.842, 0.300, 0.990, 0.492))
    r_eye_l = reg(AtlasRect("eye_l", "ogre_eye", 0.508, 0.155, 0.620, 0.290, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_r", "ogre_eye", 0.630, 0.155, 0.742, 0.290, {"side": "R"}))
    fang_rects = build_grid_rects("fang", "ivory_fang", 4, cols=4, rows=1,
                                  u0=0.508, v0=0.010, u1=0.990, v1=0.145, pad=0.004)
    for r in fang_rects:
        atlas.append(r)
    r_belly_lip = reg(AtlasRect("chin_ridge", "jaw_tan", 0.752, 0.155, 0.990, 0.290, {"part": "lip"}))

    # =========================================================================
    # 1. BROAD MUSCULAR HUNCHED OGRE TORSO (Gorilla-Shouldered Trapezoid, Not Round Egg!)
    # =========================================================================
    torso_pts = [
        (0.000,  0.110, 0.225),
        (0.000,  0.068, 0.315),
        (0.000,  0.024, 0.425),
        (0.000,  0.015, 0.530),
        (0.010,  0.046, 0.618),
    ]
    torso_rads = [0.118, 0.172, 0.212, 0.210, 0.138]

    def torso_profile(th, t_along):
        cx, cy = math.cos(th), math.sin(th)
        # Broad across shoulders (cy^2 -> X), strong upper back hump (+Y), compact front chest
        w_boost = 1.0 + 0.20 * (cy * cy) * (0.35 + 0.65 * math.sin(math.pi * t_along))
        hump = 1.0 + 0.14 * max(0.0, cx) * math.sin(math.pi * t_along)
        return w_boost * hump

    mb.add_tube(
        "torso_main", "ogre_skin", torso_pts, torso_rads, segs=10, rect=r_torso,
        scale_ab=(0.90, 1.08), profile_fn=torso_profile, cap_scale=0.50, ref_up=(0.0, 1.0, 0.0)
    )

    # =========================================================================
    # 2. ICONIC SNORKMAW FACE: HEAVY ROCKY BROW, GLOWING YELLOW EYES,
    #    WIDE DARK CRIMSON MAW, MASSIVE BULLDOZER UNDERBITE CHIN & 4 BIG FANGS
    # =========================================================================
    # Heavy overhanging rocky-brown brow ridge with fierce overhanging V-scowl directly over eyes!
    brow_pts = [
        (-0.102, -0.174, 0.568),
        (-0.052, -0.220, 0.556),
        ( 0.000, -0.242, 0.538),
        ( 0.052, -0.220, 0.556),
        ( 0.102, -0.172, 0.568),
    ]
    brow_rads = [0.026, 0.036, 0.042, 0.036, 0.026]
    mb.add_tube("head_brow", "brow_rock", brow_pts, brow_rads, segs=7, rect=r_brow,
                scale_ab=(1.15, 0.80), cap_scale=0.52, ref_up=(0.0, 0.0, 1.0))

    # Upper snout/cheek bridge right beneath brow & framing top of maw
    mb.add_sphere("snout_bridge", "ogre_skin", (0.000, -0.155, 0.518), 0.114, segs=8, rings=5,
                  rect=r_snout, scale_xyz=(1.16, 0.88, 0.62))

    # Fierce glowing amber-yellow slit eyes tucked directly beneath the scowling rocky brow!
    mb.add_sphere("eye_l", "ogre_eye", (-0.048, -0.222, 0.524), 0.027, segs=7, rings=4,
                  rect=r_eye_l, scale_xyz=(1.28, 0.78, 0.56), rot_euler=(0.0, math.radians(-22), math.radians(-14)))
    mb.add_sphere("eye_r", "ogre_eye", ( 0.048, -0.222, 0.524), 0.027, segs=7, rings=4,
                  rect=r_eye_r, scale_xyz=(1.28, 0.78, 0.56), rot_euler=(0.0, math.radians( 22), math.radians( 14)))

    # Deep dark crimson open mouth cavity / tongue behind the big tusks
    mb.add_sphere("mouth_cavity", "mouth_maw", (0.000, -0.172, 0.448), 0.108, segs=8, rings=5,
                  rect=r_mouth, scale_xyz=(1.22, 0.88, 0.72))

    # MASSIVE JUTTING KHAKI-TAN UNDERBITE JAW / CHIN (Hero Feature — bold bulldozer chin!)
    def jaw_deform(px, py, pz):
        if pz > 0.12:
            pz = 0.12 + (pz - 0.12) * 0.60
        chin_bulge = 1.0 + 0.22 * max(0.0, -py) * (1.0 - 0.45 * abs(pz))
        jaw_square = 1.0 + 0.14 * (px * px) * (py * py)
        return (px * jaw_square, py * chin_bulge, pz)

    mb.add_sphere("lower_jaw", "jaw_tan", (0.000, -0.212, 0.352), 0.148, segs=10, rings=7,
                  rect=r_jaw, scale_xyz=(1.22, 0.94, 0.82), rot_euler=(math.radians(-16), 0.0, 0.0),
                  deform_fn=jaw_deform)

    # Prominent U-shaped underbite lower-lip rim curving boldly around the front of the maw
    lip_pts = [
        (-0.142, -0.172, 0.458),
        (-0.120, -0.252, 0.432),
        (-0.058, -0.298, 0.412),
        ( 0.000, -0.310, 0.408),
        ( 0.058, -0.298, 0.412),
        ( 0.120, -0.252, 0.432),
        ( 0.142, -0.172, 0.458),
    ]
    lip_rads = [0.026, 0.033, 0.035, 0.036, 0.035, 0.033, 0.026]
    mb.add_tube("chin_ridge", "jaw_tan", lip_pts, lip_rads, segs=6, rect=r_belly_lip,
                scale_ab=(0.90, 1.15), cap_scale=0.52, ref_up=(0.0, 0.0, 1.0))

    # 4 Big Chunky Ivory Conical Tusks/Fangs rising proudly along the lower lip!
    fang_specs = [
        ((-0.114, -0.246, 0.428), (-0.116, -0.256, 0.474), (-0.104, -0.244, 0.520), 0.026, 0.017, 0.005),
        ((-0.050, -0.288, 0.416), (-0.050, -0.294, 0.452), (-0.044, -0.282, 0.486), 0.021, 0.013, 0.004),
        (( 0.050, -0.286, 0.416), ( 0.050, -0.292, 0.452), ( 0.044, -0.280, 0.486), 0.021, 0.013, 0.004),
        (( 0.114, -0.244, 0.428), ( 0.116, -0.254, 0.474), ( 0.104, -0.242, 0.520), 0.027, 0.017, 0.005),
    ]
    for i, (p0, p1, p2, r0, r1, r2) in enumerate(fang_specs):
        mb.add_tube(f"fang_{i}", "ivory_fang", [p0, p1, p2], [r0, r1, r2],
                    segs=5, rect=fang_rects[i], cap_scale=0.48, ref_up=(0.0, 1.0, 0.0))

    # =========================================================================
    # 3. CHUNKY ASYMMETRIC WORK-CREW BRUTE LIMBS (Exact hazard_ogre.jpg Pose!)
    # =========================================================================
    # --- LEFT ARM (-X, Viewer's Left): Heavy raised beckoning brute claw (smooth wide elbow!) ---
    arm_l_pts = [
        (-0.180,  0.005, 0.520),
        (-0.268, -0.022, 0.452),
        (-0.326, -0.058, 0.398),
        (-0.365, -0.108, 0.436),
        (-0.388, -0.155, 0.486),
    ]
    arm_l_rads = [0.094, 0.084, 0.072, 0.072, 0.064]
    mb.add_tube("arm_l", "limb_grad", arm_l_pts, arm_l_rads, segs=7, rect=r_arm_l,
                scale_ab=(1.02, 0.94), cap_scale=0.52)

    mb.add_sphere("palm_l", "claw_skin", (-0.398, -0.168, 0.502), 0.074, segs=7, rings=4,
                  rect=r_hand_l, scale_xyz=(0.95, 1.06, 0.94))

    # Chunky muscular curled ogre fingers (smooth curvature with segment_len > 1.5*radius -> zero pinch!)
    left_fingers = [
        # High chunky hooked thumb/index curving up-inward
        ([(-0.422, -0.162, 0.532), (-0.452, -0.175, 0.588), (-0.432, -0.182, 0.638), (-0.382, -0.176, 0.652)],
         [0.030, 0.028, 0.025, 0.020]),
        # Upper curled beefy finger (clean gentle 3-point arc)
        ([(-0.378, -0.184, 0.514), (-0.352, -0.214, 0.544), (-0.314, -0.216, 0.546)],
         [0.025, 0.023, 0.019]),
        # Middle curled beefy finger (clean gentle 3-point arc)
        ([(-0.366, -0.186, 0.482), (-0.340, -0.214, 0.506), (-0.304, -0.212, 0.504)],
         [0.025, 0.022, 0.018]),
        # Lower curled pinky finger
        ([(-0.356, -0.176, 0.450), (-0.334, -0.202, 0.474), (-0.308, -0.196, 0.468)],
         [0.023, 0.021, 0.017]),
    ]
    for i, (fpts, frads) in enumerate(left_fingers):
        mb.add_tube(f"finger_l_{i}", "claw_skin", fpts, frads, segs=5, rect=next_digit_rect(), cap_scale=0.52)

    # --- RIGHT ARM (+X, Viewer's Right): Massive Grounded Gorilla-Knuckle Support Arm ---
    arm_r_pts = [
        (0.185,  0.005, 0.495),
        (0.295, -0.012, 0.432),
        (0.368, -0.044, 0.345),
        (0.352, -0.112, 0.232),
        (0.298, -0.176, 0.125),
    ]
    arm_r_rads = [0.098, 0.092, 0.086, 0.084, 0.078]
    mb.add_tube("arm_r", "limb_grad", arm_r_pts, arm_r_rads, segs=7, rect=r_arm_r,
                scale_ab=(1.04, 0.96), cap_scale=0.52)

    mb.add_sphere("palm_r", "claw_skin", (0.284, -0.192, 0.092), 0.086, segs=7, rings=4,
                  rect=r_hand_r, scale_xyz=(1.16, 1.06, 0.78))

    right_fingers = [
        ([(0.238, -0.204, 0.084), (0.190, -0.254, 0.054), (0.158, -0.292, 0.026)], [0.034, 0.030, 0.026]),
        ([(0.270, -0.224, 0.084), (0.248, -0.280, 0.050), (0.236, -0.320, 0.026)], [0.035, 0.031, 0.026]),
        ([(0.308, -0.214, 0.082), (0.318, -0.270, 0.048), (0.328, -0.308, 0.026)], [0.034, 0.030, 0.026]),
        ([(0.340, -0.184, 0.080), (0.372, -0.228, 0.048), (0.394, -0.264, 0.025)], [0.031, 0.027, 0.024]),
    ]
    for i, (fpts, frads) in enumerate(right_fingers):
        mb.add_tube(f"finger_r_{i}", "claw_skin", fpts, frads, segs=5, rect=next_digit_rect(), cap_scale=0.55)

    # --- LEFT LEG (-X): Sturdy Forward-Left Planted Ogre Foot ---
    leg_l_pts = [
        (-0.112,  0.055, 0.255),
        (-0.210,  0.015, 0.196),
        (-0.242,  0.002, 0.125),
        (-0.236,  0.012, 0.064),
    ]
    leg_l_rads = [0.094, 0.084, 0.076, 0.068]
    mb.add_tube("leg_l", "limb_grad", leg_l_pts, leg_l_rads, segs=7, rect=r_leg_l, cap_scale=0.52)

    mb.add_sphere("foot_l", "claw_skin", (-0.240, -0.006, 0.046), 0.084, segs=7, rings=4,
                  rect=r_foot_l, scale_xyz=(1.14, 1.12, 0.56))

    left_toes = [
        ([(-0.298, -0.022, 0.034), (-0.334, -0.052, 0.025)], [0.027, 0.023]),
        ([(-0.264, -0.052, 0.034), (-0.288, -0.096, 0.025)], [0.028, 0.024]),
        ([(-0.220, -0.056, 0.034), (-0.232, -0.102, 0.025)], [0.028, 0.024]),
        ([(-0.180, -0.042, 0.034), (-0.182, -0.084, 0.024)], [0.026, 0.022]),
    ]
    for i, (tpts, trads) in enumerate(left_toes):
        mb.add_tube(f"toe_l_{i}", "claw_skin", tpts, trads, segs=5, rect=next_digit_rect(), cap_scale=0.55)

    # --- RIGHT LEG (+X): Rear-Center-Right Planted Ogre Foot ---
    leg_r_pts = [
        (0.088, 0.098, 0.245),
        (0.150, 0.148, 0.185),
        (0.132, 0.188, 0.118),
        (0.098, 0.198, 0.060),
    ]
    leg_r_rads = [0.088, 0.078, 0.070, 0.064]
    mb.add_tube("leg_r", "limb_grad", leg_r_pts, leg_r_rads, segs=7, rect=r_leg_r, cap_scale=0.52)

    mb.add_sphere("foot_r", "claw_skin", (0.094, 0.182, 0.044), 0.076, segs=7, rings=4,
                  rect=r_foot_r, scale_xyz=(1.12, 1.10, 0.56))

    right_toes = [
        ([(0.046, 0.145, 0.032), (0.024, 0.104, 0.024)], [0.024, 0.020]),
        ([(0.082, 0.135, 0.032), (0.070, 0.092, 0.024)], [0.025, 0.021]),
        ([(0.118, 0.138, 0.032), (0.120, 0.096, 0.024)], [0.025, 0.021]),
        ([(0.152, 0.155, 0.032), (0.162, 0.118, 0.023)], [0.023, 0.020]),
    ]
    for i, (tpts, trads) in enumerate(right_toes):
        mb.add_tube(f"toe_r_{i}", "claw_skin", tpts, trads, segs=5, rect=next_digit_rect(), cap_scale=0.55)

    assert d_idx == 16, f"Expected 16 digits, used {d_idx}"

    # =========================================================================
    # 4. HERO INDUSTRIAL CAUTION-STRIPED PAULDRONS (Snugly Seated & Forward-Visible!)
    #    + HEAVY RIVETED GUNMETAL HARNESS STRAPS & BACK PLATE
    # =========================================================================
    def build_pauldron(name: str, side: int, rect: AtlasRect):
        """
        Broad forward-draping industrial caution-striped shoulder armor!
        Seated snugly over the upper shoulder & harness strap so there is zero air gap
        while the crisp diagonal yellow/black stripes gleam brightly in Front, 3/4, Back & BOPIS!
        """
        nx, nz = 3, 3
        sh_ctr = Vector((side * 0.165, -0.012, 0.502 if side < 0 else 0.488))
        grid_m, grid_n = [], []
        for iz in range(nz + 1):
            tz = iz / nz
            elev = math.radians(74.0 - 68.0 * tz)
            yaw_min = math.radians(-58.0 - 10.0 * tz)
            yaw_max = math.radians(38.0 + 10.0 * tz)
            # Snug shoulder-hugging radius (clean contact with deltoid + harness strap!)
            rad = 0.156 + 0.022 * math.sin(math.pi * tz)
            row_m, row_n = [], []
            for ix in range(nx + 1):
                tx = ix / nx
                yaw = yaw_min + (yaw_max - yaw_min) * tx
                nx_v = side * math.cos(elev) * math.cos(yaw)
                ny_v = math.sin(yaw) * 0.92
                nz_v = math.sin(elev) * (0.95 - 0.15 * abs(math.sin(yaw)))
                nrm = Vector((nx_v, ny_v, nz_v)).normalized()
                pt = sh_ctr + Vector((nrm.x * rad, nrm.y * (rad * 0.92), nrm.z * (rad * 0.96)))
                row_m.append(pt)
                row_n.append(nrm)
            grid_m.append(row_m)
            grid_n.append(row_n)
        mb.add_curved_plate(name, "caution_pauldron", grid_m, grid_n, thickness=0.028, rect=rect)

    build_pauldron("pauldron_l", -1, r_pauldron_l)
    build_pauldron("pauldron_r", +1, r_pauldron_r)

    # Twin Heavy Riveted Gunmetal Harness Straps looping proudly over shoulders & chest/back!
    def build_harness_strap(name: str, side: int, rect: AtlasRect):
        strap_spine = [
            (side * 0.148, -0.142, 0.340),
            (side * 0.165, -0.152, 0.435),
            (side * 0.156, -0.128, 0.535),
            (side * 0.132, -0.058, 0.630),
            (side * 0.118,  0.032, 0.675),
            (side * 0.132,  0.138, 0.642),
            (side * 0.152,  0.205, 0.535),
            (side * 0.142,  0.195, 0.375),
        ]
        pts = [Vector(p) for p in strap_spine]
        torso_ref = Vector((0.0, 0.030, 0.460))
        half_w = 0.028
        grid_m, grid_n = [], []
        for i, p in enumerate(pts):
            t = (pts[min(len(pts) - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            out = (p - torso_ref).normalized()
            out = (out - t * out.dot(t)).normalized()
            lat = t.cross(out).normalized()
            row_m = [p - lat * half_w, p + lat * half_w]
            row_n = [out, out]
            grid_m.append(row_m)
            grid_n.append(row_n)
        mb.add_curved_plate(name, "gunmetal_strap", grid_m, grid_n, thickness=0.022, rect=rect)

    build_harness_strap("strap_l", -1, r_strap_l)
    build_harness_strap("strap_r", +1, r_strap_r)

    # Upper Back Industrial Mounting Plate tying both straps & twin vent bases together!
    bp_ctr = Vector((0.035, 0.058, 0.555))
    bp_m, bp_n = [], []
    for iz in range(3):
        tz = iz / 2.0
        elev = math.radians(78.0 - 46.0 * tz)
        row_m, row_n = [], []
        for ix in range(3):
            tx = ix / 2.0
            yaw = math.radians(-38.0 + 76.0 * tx)
            nrm = Vector((math.sin(yaw) * math.cos(elev * 0.6), math.cos(elev) * math.cos(yaw), math.sin(elev))).normalized()
            pt = bp_ctr + Vector((nrm.x * 0.185, nrm.y * 0.172, nrm.z * 0.148))
            row_m.append(pt)
            row_n.append(nrm)
        bp_m.append(row_m)
        bp_n.append(row_n)
    mb.add_curved_plate("back_plate", "gunmetal_plate", bp_m, bp_n, thickness=0.024, rect=r_back_pl)

    # =========================================================================
    # 5. ICONIC TWIN CURVED EXHAUST / SNORKEL VENTS (Chunky & Unmistakable!)
    # =========================================================================
    def build_exhaust_vent(suffix: str, base_pts: list, base_rads: list,
                           pipe_pts: list, pipe_rads: list,
                           r_base: AtlasRect, r_pipe: AtlasRect, r_noz: AtlasRect, r_gril: AtlasRect):
        # 1. Conical caution-block riveted base mount (prominently visible above shoulders!)
        mb.add_tube(f"vent_base_{suffix}", "vent_base", base_pts, base_rads, segs=10,
                    rect=r_base, cap_scale=0.32, ref_up=(0.0, 1.0, 0.0))

        # 2. Chunky curved corrugated metal snorkel pipe!
        mb.add_tube(f"vent_pipe_{suffix}", "vent_pipe", pipe_pts, pipe_rads, segs=8,
                    rect=r_pipe, rib_amp=0.085, rib_cycles=6.0, cap_scale=0.42, ref_up=(0.0, 1.0, 0.0))

        # 3. Bold chunky safety-yellow nozzle collar around the circular mouth!
        p_end = Vector(pipe_pts[-1])
        p_prev = Vector(pipe_pts[-2])
        mouth_dir = (p_end - p_prev).normalized()
        mouth_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(mouth_dir)
        noz_ctr = p_end + mouth_dir * 0.012
        r_mouth = pipe_rads[-1]

        mb.add_torus(f"vent_nozzle_{suffix}", "vent_nozzle", noz_ctr,
                     major_r=r_mouth * 1.10, minor_r=r_mouth * 0.44,
                     segs_u=10, segs_v=5, rect=r_noz,
                     rot_euler=mouth_quat.to_euler(), scale_xyz=(1.0, 1.0, 1.55))

        # 4. Crisp recessed dark louvered intake grille seated right inside the yellow nozzle!
        gril_ctr = noz_ctr + mouth_dir * 0.002
        mb.add_sphere(f"vent_grille_{suffix}", "vent_grille", gril_ctr, r_mouth * 1.00,
                      segs=8, rings=4, rect=r_gril,
                      scale_xyz=(1.0, 1.0, 0.34), rot_euler=mouth_quat.to_euler())

    # LEFT VENT (viewer's left -X, taller, curving boldly up & forward-left — matches hazard_ogre.jpg!)
    build_exhaust_vent(
        "l",
        base_pts=[
            (-0.022, 0.048, 0.620),
            (-0.025, 0.046, 0.680),
            (-0.028, 0.042, 0.742),
            (-0.032, 0.038, 0.785),
        ],
        base_rads=[0.112, 0.106, 0.084, 0.064],
        pipe_pts=[
            (-0.030,  0.038, 0.762),
            (-0.034,  0.032, 0.822),
            (-0.042,  0.014, 0.878),
            (-0.062, -0.018, 0.922),
            (-0.095, -0.056, 0.946),
            (-0.136, -0.094, 0.954),
        ],
        pipe_rads=[0.052, 0.050, 0.049, 0.049, 0.051, 0.054],
        r_base=r_vbase_l, r_pipe=r_vpipe_l, r_noz=r_vnoz_l, r_gril=r_vgril_l,
    )

    # RIGHT VENT (viewer's right +X, slightly lower & wider, curving boldly forward-right!)
    build_exhaust_vent(
        "r",
        base_pts=[
            (0.132, 0.042, 0.585),
            (0.142, 0.040, 0.642),
            (0.152, 0.036, 0.700),
            (0.160, 0.032, 0.740),
        ],
        base_rads=[0.112, 0.106, 0.084, 0.064],
        pipe_pts=[
            (0.158,  0.032, 0.718),
            (0.172,  0.022, 0.775),
            (0.194,  0.000, 0.824),
            (0.224, -0.030, 0.856),
            (0.262, -0.064, 0.870),
            (0.300, -0.096, 0.868),
        ],
        pipe_rads=[0.052, 0.050, 0.049, 0.049, 0.051, 0.054],
        r_base=r_vbase_r, r_pipe=r_vpipe_r, r_noz=r_vnoz_r, r_gril=r_vgril_r,
    )

    # =========================================================================
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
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


def _mottled_ogre_skin(lu, lv, seed=10):
    """Painterly mottled olive-chartreuse & earthy mossy-brown ogre hide matching hazard_ogre.jpg!"""
    n_macro = _smooth_noise_2d(lu, lv, seed=seed, freq_u=2.6, freq_v=2.6, octaves=3)
    n_spot = _smooth_noise_2d(lu, lv, seed=seed + 77, freq_u=4.8, freq_v=4.2, octaves=4)
    n_grain = _smooth_noise_2d(lu, lv, seed=seed + 199, freq_u=16.0, freq_v=16.0, octaves=2)

    # Rich painterly olive-chartreuse (less neon, richer organic depth matching hazard_ogre.jpg!)
    lime = np.array([0.44, 0.58, 0.08], dtype=np.float32)
    olive = np.array([0.24, 0.34, 0.07], dtype=np.float32)
    spot_brown = np.array([0.22, 0.20, 0.12], dtype=np.float32)

    col = olive[None, None, :] * (1.0 - n_macro[:, :, None]) + lime[None, None, :] * n_macro[:, :, None]
    # Organic streaky mossy-brown camo patches (broad, natural, not tiny polka dots!)
    spot_mask = np.clip((n_spot - 0.52) / 0.16, 0.0, 1.0)
    col = col * (1.0 - 0.80 * spot_mask[:, :, None]) + spot_brown[None, None, :] * (0.80 * spot_mask[:, :, None])
    col = np.clip(col * (0.90 + 0.20 * n_grain[:, :, None]), 0.0, 1.0)
    h = np.clip(0.55 * n_grain + 0.45 * (1.0 - spot_mask * 0.4), 0.0, 1.0)
    return col, h


def _draw_rivets(lu, lv, centers: list[tuple[float, float]], rad_u: float, rad_v: float):
    riv = np.zeros_like(lu, dtype=np.float32)
    for cu, cv in centers:
        d2 = ((lu - cu) / rad_u) ** 2 + ((lv - cv) / rad_v) ** 2
        dome = np.clip(1.0 - d2, 0.0, 1.0)
        np.maximum(riv, dome, out=riv)
    return riv


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.30, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.72
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    SAFE_YELLOW = np.array([0.96, 0.75, 0.06], dtype=np.float32)
    DARK_BLACK = np.array([0.07, 0.07, 0.08], dtype=np.float32)
    GUNMETAL_DARK = np.array([0.18, 0.19, 0.21], dtype=np.float32)
    GUNMETAL_MID = np.array([0.36, 0.38, 0.41], dtype=np.float32)
    RIVET_STEEL = np.array([0.66, 0.68, 0.72], dtype=np.float32)
    CLAW_GREY = np.array([0.30, 0.26, 0.22], dtype=np.float32)
    CLAW_LIGHT = np.array([0.46, 0.41, 0.36], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "ogre_skin":
            col, h = _mottled_ogre_skin(lu, lv, seed=100 + idx * 29)
            shade = np.clip(0.76 + 0.28 * lv, 0.72, 1.05)
            col = np.clip(col * shade[:, :, None], 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * h, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 - 0.14 * h, 0.64, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.6)

        elif rect.role == "limb_grad":
            skin_col, h_s = _mottled_ogre_skin(lu, lv, seed=210 + idx * 17)
            n_g = _smooth_noise_2d(lu, lv, seed=310 + idx, freq_u=9.0, freq_v=9.0, octaves=3)
            claw_col = CLAW_GREY[None, None, :] * (1.0 - n_g[:, :, None]) + CLAW_LIGHT[None, None, :] * n_g[:, :, None]
            # Transitions into dusty dark grey-brown starting mid-forearm / shin (matching hazard_ogre.jpg!)
            grad = np.clip((lv - 0.48 + 0.08 * (n_g - 0.5)) / 0.26, 0.0, 1.0)
            col = skin_col * (1.0 - grad[:, :, None]) + claw_col * grad[:, :, None]
            h = 0.65 * h_s + 0.35 * n_g
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.82 - 0.12 * h, 0.66, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.4)

        elif rect.role == "claw_skin":
            n_c = _smooth_noise_2d(lu, lv, seed=400 + idx * 13, freq_u=8.0, freq_v=8.0, octaves=3)
            col = CLAW_GREY[None, None, :] * (1.0 - n_c[:, :, None]) + CLAW_LIGHT[None, None, :] * n_c[:, :, None]
            knuckle = 0.84 + 0.24 * lv
            col = np.clip(col * knuckle[:, :, None], 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * n_c, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.86 - 0.14 * n_c, 0.70, 0.92)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_c, strength=2.5)

        elif rect.role == "brow_rock":
            n_r = _smooth_noise_2d(lu, lv, seed=510, freq_u=7.0, freq_v=5.0, octaves=4)
            furrows = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 4.5 + 0.35 * n_r))
            h = np.clip(0.55 * n_r + 0.45 * furrows, 0.0, 1.0)
            dark_r = np.array([0.16, 0.15, 0.10], dtype=np.float32)
            light_r = np.array([0.36, 0.33, 0.23], dtype=np.float32)
            col = dark_r[None, None, :] * (1.0 - h[:, :, None]) + light_r[None, None, :] * h[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.14 * h, 0.72, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=4.0)

        elif rect.role == "jaw_tan":
            n_j = _smooth_noise_2d(lu, lv, seed=610 + idx, freq_u=9.0, freq_v=4.0, octaves=3)
            stripes = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + 0.22 * n_j))
            grime = np.clip((stripes - 0.52) / 0.48, 0.0, 1.0) * np.clip(1.0 - np.abs(lv - 0.60) * 2.1, 0.0, 1.0)
            tan_hi = np.array([0.70, 0.65, 0.42], dtype=np.float32)
            tan_lo = np.array([0.46, 0.41, 0.26], dtype=np.float32)
            lip_tint = np.array([0.44, 0.34, 0.29], dtype=np.float32)
            col = tan_lo[None, None, :] * (1.0 - n_j[:, :, None]) + tan_hi[None, None, :] * n_j[:, :, None]
            col = col * (1.0 - 0.40 * grime[:, :, None]) + lip_tint[None, None, :] * (0.40 * grime[:, :, None])
            if rect.meta.get("part") == "lip":
                col = col * 0.68 + lip_tint[None, None, :] * 0.32
            h = np.clip(0.65 * n_j + 0.35 * stripes, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.82 - 0.12 * h, 0.68, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.4)

        elif rect.role == "mouth_maw":
            n_m = _smooth_noise_2d(lu, lv, seed=710, freq_u=6.0, freq_v=6.0, octaves=3)
            deep_maw = np.array([0.12, 0.03, 0.03], dtype=np.float32)
            tongue_red = np.array([0.36, 0.12, 0.10], dtype=np.float32)
            t_mask = np.clip(0.32 + 0.48 * (1.0 - lv) + 0.25 * (n_m - 0.5), 0.0, 1.0)
            col = deep_maw[None, None, :] * (1.0 - t_mask[:, :, None]) + tongue_red[None, None, :] * t_mask[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.50
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m, strength=1.2)

        elif rect.role == "ivory_fang":
            n_f = _smooth_noise_2d(lu, lv, seed=810 + idx, freq_u=12.0, freq_v=3.0, octaves=2)
            root_col = np.array([0.46, 0.39, 0.24], dtype=np.float32)
            tip_col = np.array([0.93, 0.87, 0.70], dtype=np.float32)
            t = np.clip(lv ** 0.70, 0.0, 1.0)
            col = root_col[None, None, :] * (1.0 - t[:, :, None]) + tip_col[None, None, :] * t[:, :, None]
            col = np.clip(col * (0.93 + 0.14 * n_f[:, :, None]), 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * t, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.36
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_f, strength=1.4)

        elif rect.role == "ogre_eye":
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            iris_col = np.array([1.00, 0.85, 0.05], dtype=np.float32)
            rim_col = np.array([0.12, 0.08, 0.03], dtype=np.float32)
            pupil = np.exp(-(((sx) / 0.16) ** 2 + ((sz) / 0.38) ** 2)) * (front > 0.55).astype(np.float32)
            rim_mask = np.clip((0.72 - front) / 0.30, 0.0, 1.0)
            col = iris_col[None, None, :] * (1.0 - rim_mask[:, :, None]) + rim_col[None, None, :] * rim_mask[:, :, None]
            col = col * (1.0 - 0.85 * pupil[:, :, None])
            glint = np.exp(-(((sx + 0.22) / 0.16) ** 2 + ((sz - 0.26) / 0.16) ** 2 + ((sy + 0.90) / 0.25) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.75, 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.0
            glow = np.clip(front - 0.35, 0.0, 1.0) * (1.0 - pupil)
            emi[y0:y1, x0:x1] = np.clip(iris_col[None, None, :] * (0.85 * glow[:, :, None]), 0.0, 0.98)

        elif rect.role == "caution_pauldron":
            # HERO DIAGONAL YELLOW/BLACK CAUTION BANDS framed by riveted gunmetal steel borders!
            is_front = lu < 0.49
            pu = np.where(is_front, np.clip((lu - 0.02) / 0.44, 0.0, 1.0), np.clip((lu - 0.52) / 0.44, 0.0, 1.0))
            pv = np.clip((lv - 0.06) / 0.88, 0.0, 1.0)
            is_rim = (lu >= 0.465) & (lu <= 0.515) | (lu >= 0.965) | (lv <= 0.055) | (lv >= 0.945)

            n_wear = _smooth_noise_2d(lu, lv, seed=900 + idx * 23, freq_u=14.0, freq_v=14.0, octaves=3)
            # Crisp bold diagonal stripes angled cleanly across both shoulder pauldrons!
            diag_phase = (pu * 2.2 + pv * 2.6) if rect.meta.get("side") == "L" else (pu * 2.2 - pv * 2.6 + 4.0)
            stripe_val = np.sin(2.0 * math.pi * diag_phase)
            is_yellow = np.clip(stripe_val * 14.0 + 0.5, 0.0, 1.0)

            paint_col = DARK_BLACK[None, None, :] * (1.0 - is_yellow[:, :, None]) + SAFE_YELLOW[None, None, :] * is_yellow[:, :, None]
            scuff = np.clip((n_wear - 0.72) / 0.28, 0.0, 1.0) * 0.22
            paint_col = paint_col * (1.0 - scuff[:, :, None]) + GUNMETAL_DARK[None, None, :] * scuff[:, :, None]

            # Sleek riveted gunmetal steel trim frame (slim enough that caution stripes dominate!)
            border_mask = (pu < 0.11) | (pu > 0.89) | (pv < 0.10) | (pv > 0.90) | is_rim
            metal_col = GUNMETAL_DARK[None, None, :] * (0.7 + 0.6 * n_wear[:, :, None]) + GUNMETAL_MID[None, None, :] * 0.35

            riv_pts = [
                (0.055, 0.20), (0.055, 0.50), (0.055, 0.80),
                (0.945, 0.20), (0.945, 0.50), (0.945, 0.80),
                (0.50, 0.050), (0.50, 0.950),
            ]
            riv = _draw_rivets(pu, pv, riv_pts, rad_u=0.036, rad_v=0.034) * (~is_rim).astype(np.float32)

            b_f = border_mask.astype(np.float32)
            col = paint_col * (1.0 - b_f[:, :, None]) + metal_col * b_f[:, :, None]
            col = col * (1.0 - 0.78 * riv[:, :, None]) + RIVET_STEEL[None, None, :] * (0.78 * riv[:, :, None])

            h = np.clip(0.35 + 0.14 * n_wear + 0.25 * b_f + 0.45 * riv, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 * (1.0 - b_f) + 0.34 * b_f - 0.10 * riv, 0.22, 0.60)
            orm[y0:y1, x0:x1, 2] = np.clip(0.08 * (1.0 - b_f) + 0.82 * b_f + 0.12 * riv, 0.0, 0.96)
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.4)

        elif rect.role == "vent_base":
            # Flared conical exhaust mount:
            #   Lower 62% (lv in [0.0, 0.62]): bold vertical yellow-and-black caution blocks!
            #   Upper 38% (lv in [0.62, 1.0]): heavy riveted gunmetal steel collar!
            n_m = _smooth_noise_2d(lu, lv, seed=1010 + idx * 19, freq_u=12.0, freq_v=10.0, octaves=3)
            blk = np.sin(2.0 * math.pi * lu * 6.0)
            is_yel = np.clip(blk * 14.0 + 0.5, 0.0, 1.0)
            caution_col = DARK_BLACK[None, None, :] * (1.0 - is_yel[:, :, None]) + SAFE_YELLOW[None, None, :] * is_yel[:, :, None]
            metal_col = GUNMETAL_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + GUNMETAL_MID[None, None, :] * n_m[:, :, None]

            is_metal = np.clip((lv - 0.60) * 32.0, 0.0, 1.0)
            seam = np.exp(-(((lv - 0.61) / 0.025) ** 2))
            riv_pts = [((k + 0.5) / 8.0, 0.76) for k in range(8)]
            riv = _draw_rivets(lu, lv, riv_pts, rad_u=0.032, rad_v=0.052)

            col = caution_col * (1.0 - is_metal[:, :, None]) + metal_col * is_metal[:, :, None]
            col = col * (1.0 - 0.55 * seam[:, :, None])
            col = col * (1.0 - 0.82 * riv[:, :, None]) + RIVET_STEEL[None, None, :] * (0.82 * riv[:, :, None])

            h = np.clip(0.45 + 0.15 * is_metal - 0.25 * seam + 0.45 * riv + 0.10 * n_m, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 - 0.30 * seam + 0.14 * riv, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.44 * (1.0 - is_metal) + 0.34 * is_metal - 0.08 * riv, 0.22, 0.56)
            orm[y0:y1, x0:x1, 2] = np.clip(0.10 * (1.0 - is_metal) + 0.82 * is_metal + 0.10 * riv, 0.0, 0.96)
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.6)

        elif rect.role == "vent_pipe":
            n_p = _smooth_noise_2d(lu, lv, seed=1110 + idx * 17, freq_u=10.0, freq_v=14.0, octaves=3)
            ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 7.5)
            h = np.clip(0.75 * ribs + 0.25 * n_p, 0.0, 1.0)
            pipe_lo = np.array([0.16, 0.17, 0.14], dtype=np.float32)
            pipe_hi = np.array([0.42, 0.43, 0.34], dtype=np.float32)
            col = pipe_lo[None, None, :] * (1.0 - h[:, :, None]) + pipe_hi[None, None, :] * h[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.65 + 0.35 * ribs, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 - 0.18 * ribs, 0.34, 0.62)
            orm[y0:y1, x0:x1, 2] = 0.68
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=4.2)

        elif rect.role == "vent_nozzle":
            n_y = _smooth_noise_2d(lu, lv, seed=1210 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            yel_lo = np.array([0.80, 0.58, 0.04], dtype=np.float32)
            yel_hi = np.array([1.00, 0.82, 0.08], dtype=np.float32)
            col = yel_lo[None, None, :] * (1.0 - n_y[:, :, None]) + yel_hi[None, None, :] * n_y[:, :, None]
            inner_lip = np.exp(-(((lv - 0.50) / 0.12) ** 2))
            col = col * (1.0 - 0.22 * inner_lip[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.14 * inner_lip, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.38
            orm[y0:y1, x0:x1, 2] = 0.15
            nrm[y0:y1, x0:x1] = _height_to_normal(n_y, strength=1.2)

        elif rect.role == "vent_grille":
            # Crisp dark louvered intake slats inside the bright yellow nozzle mouth!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sy = np.sin(phi) * np.sin(theta)
            # 5 crisp parallel horizontal louver bars across the circular mouth
            slat = 0.5 + 0.5 * np.sin(2.0 * math.pi * (sy * 4.5))
            bar = np.clip((slat - 0.35) / 0.25, 0.0, 1.0)
            slot_col = np.array([0.03, 0.03, 0.04], dtype=np.float32)
            bar_col = np.array([0.38, 0.39, 0.42], dtype=np.float32)
            col = slot_col[None, None, :] * (1.0 - bar[:, :, None]) + bar_col[None, None, :] * bar[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.32 + 0.62 * bar, 0.28, 0.96)
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.76 * bar
            nrm[y0:y1, x0:x1] = _height_to_normal(bar, strength=4.2)

        elif rect.role in ("gunmetal_strap", "gunmetal_plate"):
            is_front = lu < 0.49
            pu = np.where(is_front, np.clip((lu - 0.02) / 0.44, 0.0, 1.0), np.clip((lu - 0.52) / 0.44, 0.0, 1.0))
            pv = np.clip((lv - 0.06) / 0.88, 0.0, 1.0)
            n_g = _smooth_noise_2d(lu, lv, seed=1310 + idx * 11, freq_u=12.0, freq_v=18.0, octaves=3)

            col = GUNMETAL_DARK[None, None, :] * (1.0 - n_g[:, :, None]) + GUNMETAL_MID[None, None, :] * n_g[:, :, None]
            if rect.role == "gunmetal_strap":
                rail = ((pu < 0.16) | (pu > 0.84)).astype(np.float32)
                ribs = np.exp(-(((np.mod(pv * 9.0, 1.0) - 0.5) / 0.14) ** 2)) * (1.0 - rail)
                riv_pts = [(0.50, (k + 0.5) / 9.0) for k in range(9)]
                riv = _draw_rivets(pu, pv, riv_pts, rad_u=0.14, rad_v=0.024)
                col = col * (0.85 + 0.25 * rail[:, :, None] + 0.18 * ribs[:, :, None])
                col = col * (1.0 - 0.78 * riv[:, :, None]) + RIVET_STEEL[None, None, :] * (0.78 * riv[:, :, None])
                h = np.clip(0.40 + 0.20 * rail + 0.15 * ribs + 0.40 * riv, 0.0, 1.0)
            else:
                border = ((pu < 0.10) | (pu > 0.90) | (pv < 0.10) | (pv > 0.90)).astype(np.float32)
                riv_pts = [(0.15, 0.15), (0.85, 0.15), (0.15, 0.85), (0.85, 0.85), (0.50, 0.50)]
                riv = _draw_rivets(pu, pv, riv_pts, rad_u=0.06, rad_v=0.06)
                col = col * (0.88 + 0.22 * border[:, :, None])
                col = col * (1.0 - 0.78 * riv[:, :, None]) + RIVET_STEEL[None, None, :] * (0.78 * riv[:, :, None])
                h = np.clip(0.42 + 0.18 * border + 0.42 * riv, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.12 * riv, 0.22, 0.46)
            orm[y0:y1, x0:x1, 2] = np.clip(0.84 + 0.10 * riv, 0.78, 0.96)
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.4)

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
# Single OPAQUE PBR Material (M_HazardOgre)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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

    # 3. Normal Map (Non-Color)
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

    # 4. Emissive Map (sRGB — fierce glowing amber-yellow eyes!)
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

    world = bpy.data.worlds.new("HazardOgre_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.47, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 155.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 125.0, 1.7, (1.0, 0.97, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (0.95, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="hazard_ogre_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    im_3q = render_view("matched_3q", (-0.52, -1.78, 0.72), (0.0, 0.0, 0.48), lens=48.0)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.48), lens=48.0)
    im_back_3q = render_view("side_back", (1.35, 1.30, 0.65), (0.0, 0.0, 0.48), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original hazard_ogre in station.glb"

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
    orig_obj.name = "hazard_ogre_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.54
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(22, 18, 30), outline=(165, 145, 70))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_STATION_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (hazard_ogre.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 31, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(212, 168, 34), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_STATION_TRIS) * 100.0
    draw.text((16, 10),
              f"Snorkmaw (hazard_ogre, Gallery #18, Build & Rescue) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 232), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(206, 198, 174), font=f_sub)

    row_meta = [
        ("COLOR", (110, 84, 22), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 242, 230, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 39, 34))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 240, 228), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(108, 96, 62), width=1)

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

    print("[1/6] Building clean low-poly Snorkmaw (hazard_ogre) mesh...")
    obj, atlas, shells_info = build_hazard_ogre_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 hazard_ogre.glb...")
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
        "display_name": "Snorkmaw",
        "gallery_source": 18,
        "category": "Build & Rescue",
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
            "original_station_triangles": ORIGINAL_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_STATION_TRIS)) * 100.0, 2),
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
