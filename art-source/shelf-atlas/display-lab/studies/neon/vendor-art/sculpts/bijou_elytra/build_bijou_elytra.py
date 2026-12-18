#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Bijou Elytra (`bijou_elytra`, Gallery #665, Charms)

Playful, sassy 4-armed iridescent beetle-fairy fashionista standing on one chunky white
platform lug-sole combat boot with her opposite magenta-tights leg kicked playfully back,
wearing glossy black leather shorts, a chunky off-the-shoulder cream cable-knit cropped sweater
with 4 puffy knit sleeves (upper-right hand on cheek, upper-left hand blowing a diagonal
stream of 5 graduated glowing hot-pink hearts, and both lower hands on hips), iridescent
emerald-gold beetle-elytra bob hair, twin curving amber-orb antennae, a glowing amber-orb tail,
4 pearlescent veined fairy wings, and a black ribbon choker with an amber gem!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `bijou_elytra`:
  - Target budget: ~1,800–3,200 tris (~65–70% reduction vs 8,579 raw tris in `scenery/attic.glb`!)
  - 1 OPAQUE PBR material (`M_BijouElytra`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "bijou_elytra"
  - Extras: {"model": "bijou_elytra", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/bijou_elytra"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/bijou_elytra.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "bijou_elytra"
ASSET_NAME = "bijou_elytra"
DISPLAY_NAME = "Bijou Elytra"
GALLERY_ID = 665
COLLECTION = "Charms"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_BijouElytra"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 8579
ORIG_MAX_M = 0.688
ORIG_DIMS_BLENDER = [0.6663, 0.3402, 1.0]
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
        cap_len_frac: float = 0.45,
        power: float = 1.0,
    ):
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

    def add_heart_3d(
        self,
        name: str,
        role: str,
        center,
        size: float,
        thickness: float,
        segs: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ):
        """
        Plump, watertight, smooth 3D parametric Valentine heart facing -Y (front pole -> 3 rings -> back pole).
        Star-shaped around (0,0) -> guaranteed zero self-intersections & consistent outward manifold!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        contour = []
        for s in range(segs):
            # Negate t so contour winds CCW in (X, Z)!
            t = -2.0 * math.pi * (s / segs)
            hx = (math.sin(t) ** 3)
            hz = (13.0 * math.cos(t) - 5.0 * math.cos(2.0 * t) - 2.0 * math.cos(3.0 * t) - math.cos(4.0 * t)) / 16.0
            # Shift slightly upward so (0, 0) sits safely in the open convex kernel below the cleft!
            contour.append((hx * size, (hz + 0.14) * size))

        # Front pole (-Y) and Back pole (+Y)
        verts = [
            c + (R @ Vector((0.0, -thickness, 0.0))),  # front center (idx 0)
            c + (R @ Vector((0.0, +thickness, 0.0))),  # back center (idx 1)
        ]
        ring_specs = [
            (0.64, -0.74 * thickness, 0.28),
            (1.00,  0.00,             0.50),
            (0.64, +0.74 * thickness, 0.72),
        ]
        rings_idx = []
        for sc, y_off, _ in ring_specs:
            row = []
            for hx, hz in contour:
                row.append(len(verts))
                verts.append(c + (R @ Vector((hx * sc, y_off, hz * sc))))
            rings_idx.append(row)

        tris, uvs = [], []
        # Front cap (outward -Y)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[s], r0[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.04), (u0, 0.28), (u1, 0.28)))

        for ri in range(len(ring_specs) - 1):
            va, vb = ring_specs[ri][2], ring_specs[ri + 1][2]
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[sn], rl[s]))
            uvs.append(((0.5 * (u0 + u1), 0.96), (u1, 0.72), (u0, 0.72)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_platform_boot(
        self,
        name: str,
        role: str,
        center_heel,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        flat_on_zero: bool = False,
    ):
        """
        Chunky white platform lug-sole combat boot foot (built cleanly in local space heel +Y -> toe -Y,
        with flat sole z = 0.000 when flat_on_zero=True!).
        """
        c = Vector(center_heel)
        R = Euler(rot_euler, "XYZ").to_matrix()

        # Local stations (y, z_bot, z_top, hx) from heel (+Y) -> rounded chunky platform toe (-Y)
        stations = [
            (+0.036, 0.004, 0.056, 0.030),  # heel back
            (+0.022, 0.000, 0.068, 0.036),  # heel sole
            (-0.024, 0.000, 0.062, 0.037),  # arch / lace vamp
            (-0.064, 0.000, 0.054, 0.038),  # ball platform sole
            (-0.088, 0.006, 0.044, 0.030),  # chunky rounded toe cap
        ]

        def xf(p: Vector) -> Vector:
            w = c + (R @ p)
            if flat_on_zero and abs(p.z) < 1e-6:
                w.z = 0.000
            return w

        verts = [
            xf(Vector((0.0, +0.046, 0.028))),  # heel back pole (idx 0)
            xf(Vector((0.0, -0.098, 0.024))),  # toe front pole (idx 1)
        ]
        rings_idx = []
        for y, zb, zt, hx in stations:
            zm = 0.42 * zb + 0.58 * zt
            sec = [
                Vector((-hx * 0.86, y, zb)),
                Vector((+hx * 0.86, y, zb)),
                Vector((+hx * 1.00, y, zm)),
                Vector((+hx * 0.72, y, zt)),
                Vector((-hx * 0.72, y, zt)),
                Vector((-hx * 1.00, y, zm)),
            ]
            row = []
            for p in sec:
                row.append(len(verts))
                verts.append(xf(p))
            rings_idx.append(row)

        segs = 6
        n_st = len(rings_idx)
        tris, uvs, sm = [], [], []

        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(False)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(False)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Bijou Elytra Geometry + Deterministic Disjoint UV Atlas (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_bijou_elytra_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (42 Disjoint Islands, >=14.3px Gutters for 6px Dilation!) ===
    # Top Row (v: 0.720..0.988): Expressive purple fairy head, iridescent beetle elytra bob hair, knit sweater!
    r_head      = reg(AtlasRect("head",           "fairy_head",   0.012, 0.720, 0.290, 0.988))
    r_hair_l    = reg(AtlasRect("hair_l",         "elytra_hair",  0.306, 0.720, 0.436, 0.988, {"side": -1}))
    r_hair_r    = reg(AtlasRect("hair_r",         "elytra_hair",  0.452, 0.720, 0.582, 0.988, {"side":  1}))
    r_hair_b    = reg(AtlasRect("hair_back",      "elytra_hair",  0.598, 0.720, 0.716, 0.988, {"side":  0}))
    r_sw_col    = reg(AtlasRect("sweater_collar", "cream_knit",   0.732, 0.720, 0.854, 0.988))
    r_sw_body   = reg(AtlasRect("sweater_body",   "cream_knit",   0.870, 0.720, 0.988, 0.988))

    # Row 2 (v: 0.490..0.704): 7 cols (purple torso, black leather shorts, standing leg, kicked thigh+calf, chunky white boots)
    r_row2 = build_grid_rects(
        [
            ("torso",        "purple_skin",    {}),
            ("shorts",       "black_leather",  {}),
            ("leg_stand",    "magenta_tights", {}),
            ("thigh_kick",   "magenta_tights", {}),
            ("calf_kick",    "magenta_tights", {}),
            ("boot_foot_s",  "white_boot",     {"laced": True}),
            ("boot_foot_k",  "white_boot",     {"laced": True}),
        ],
        cols=7,
        rows=1,
        u0=0.012,
        v0=0.490,
        u1=0.988,
        v1=0.704,
        pad=0.0070,
    )
    for r in r_row2.values():
        atlas.append(r)

    # Row 3 (v: 0.280..0.474): 10 cols (4 chunky knit sleeves, 4 pearlescent fairy wings, 2 white boot shafts)
    r_row3 = build_grid_rects(
        [
            ("sleeve_ul",    "cream_knit",  {}),
            ("sleeve_ur",    "cream_knit",  {}),
            ("sleeve_ll",    "cream_knit",  {}),
            ("sleeve_lr",    "cream_knit",  {}),
            ("wing_ul",      "fairy_wing",  {"idx": 0}),
            ("wing_ur",      "fairy_wing",  {"idx": 1}),
            ("wing_ll",      "fairy_wing",  {"idx": 2}),
            ("wing_lr",      "fairy_wing",  {"idx": 3}),
            ("boot_shaft_s", "white_boot",  {"shaft": True}),
            ("boot_shaft_k", "white_boot",  {"shaft": True}),
        ],
        cols=10,
        rows=1,
        u0=0.012,
        v0=0.280,
        u1=0.988,
        v1=0.474,
        pad=0.0070,
    )
    for r in r_row3.values():
        atlas.append(r)

    # Row 4 (v: 0.012..0.264): 10 cols x 2 rows (20 slots for 18 accessory/hand/heart shells!)
    r_row4 = build_grid_rects(
        [
            ("ant_l",       "purple_skin",   {}),
            ("ant_r",       "purple_skin",   {}),
            ("ant_orb_l",   "amber_orb",     {}),
            ("ant_orb_r",   "amber_orb",     {}),
            ("choker",      "black_leather", {}),
            ("choker_gem",  "amber_orb",     {}),
            ("hand_cheek",  "purple_skin",   {}),
            ("hand_kiss",   "purple_skin",   {}),
            ("hand_hip_l",  "purple_skin",   {}),
            ("hand_hip_r",  "purple_skin",   {}),
            ("tail",        "purple_skin",   {}),
            ("tail_orb",    "amber_orb",     {}),
            ("heart_0",     "pink_heart",    {"idx": 0}),
            ("heart_1",     "pink_heart",    {"idx": 1}),
            ("heart_2",     "pink_heart",    {"idx": 2}),
            ("heart_3",     "pink_heart",    {"idx": 3}),
            ("heart_4",     "pink_heart",    {"idx": 4}),
            ("heart_trail", "pink_ribbon",   {}),
        ],
        cols=10,
        rows=2,
        u0=0.012,
        v0=0.012,
        u1=0.988,
        v1=0.264,
        pad=0.0070,
    )
    for r in r_row4.values():
        atlas.append(r)

    # -----------------------------------------------------------------------
    # 1. SASSY ORCHID-PURPLE HEAD, IRIDESCENT BEETLE-ELYTRA BOB HAIR & AMBER ANTENNAE!
    # -----------------------------------------------------------------------
    head_ctr = Vector((-0.016, -0.026, 0.802))
    head_rot = Euler((math.radians(4.0), math.radians(-6.0), math.radians(6.0)), "XYZ")
    head_R = head_rot.to_matrix()

    mb.add_sphere(
        "head",
        "fairy_head",
        head_ctr,
        radius=1.0,
        segs=14,
        rings=8,
        rect=r_head,
        scale_xyz=(0.078, 0.080, 0.084),
        rot_euler=tuple(head_rot),
        smooth=True,
    )

    # Wide sweeping iridescent emerald-gold beetle-elytra bob framing the unobstructed purple face!
    for side, hnm, hrect in ((-1, "hair_l", r_hair_l), (1, "hair_r", r_hair_r)):
        lobe_pos = head_ctr + (head_R @ Vector((side * 0.074, 0.022, 0.016)))
        lobe_rot = Euler((math.radians(8.0), math.radians(-side * 18.0 - 6.0), math.radians(6.0 - side * 14.0)), "XYZ")
        mb.add_sphere(
            hnm,
            "elytra_hair",
            lobe_pos,
            radius=1.0,
            segs=10,
            rings=6,
            rect=hrect,
            scale_xyz=(0.068, 0.086, 0.094),
            rot_euler=tuple(lobe_rot),
            smooth=True,
        )
    # Rear crown beetle-shell dome uniting left & right elytra hair lobes smoothly
    back_pos = head_ctr + (head_R @ Vector((0.0, 0.046, 0.020)))
    mb.add_sphere(
        "hair_back",
        "elytra_hair",
        back_pos,
        radius=1.0,
        segs=10,
        rings=6,
        rect=r_hair_b,
        scale_xyz=(0.098, 0.076, 0.092),
        rot_euler=tuple(head_rot),
        smooth=True,
    )

    # Twin graceful curving purple antennae + glowing golden-amber orbs!
    for side, anm, onm in ((-1, "ant_l", "ant_orb_l"), (1, "ant_r", "ant_orb_r")):
        a_pts_local = [
            Vector((side * 0.018, -0.008, 0.072)),
            Vector((side * 0.042, -0.014, 0.122)),
            Vector((side * 0.086, -0.018, 0.150)),
            Vector((side * 0.118, -0.020, 0.132)),
            Vector((side * 0.116, -0.020, 0.106)),
        ]
        a_pts = [tuple(head_ctr + (head_R @ p)) for p in a_pts_local]
        mb.add_loft_tube(anm, "purple_skin", a_pts, [0.0068, 0.0058, 0.0052, 0.0048, 0.0052], segs=5, rect=r_row4[anm], smooth=True)
        orb_p = head_ctr + (head_R @ Vector((side * 0.112, -0.020, 0.100)))
        mb.add_sphere(onm, "amber_orb", orb_p, 0.018, segs=6, rings=4, rect=r_row4[onm], smooth=True)

    # Black ribbon choker + glowing golden-amber throat brooch!
    choker_pos = Vector((-0.018, -0.018, 0.716))
    mb.add_torus("choker", "black_leather", choker_pos, major_r=0.030, minor_r=0.0085, segs_u=8, segs_v=4, rect=r_row4["choker"], smooth=False)
    mb.add_sphere("choker_gem", "amber_orb", choker_pos + Vector((0.004, -0.035, -0.002)), 0.012, segs=6, rings=4, rect=r_row4["choker_gem"], smooth=True)

    # -----------------------------------------------------------------------
    # 2. CURVY ORCHID-PURPLE TORSO, CHUNKY CREAM KNIT SWEATER & BLACK LEATHER SHORTS!
    # -----------------------------------------------------------------------
    torso_pts = [
        (-0.045,  0.004, 0.445),  # pelvis base embedded in shorts
        (-0.042, -0.006, 0.505),  # curvy hips
        (-0.028, -0.006, 0.562),  # cinched narrow waist
        (-0.018, -0.018, 0.638),  # sculpted purple chest/bust
        (-0.018, -0.016, 0.692),  # exposed purple off-shoulder neckline
        (-0.016, -0.020, 0.750),  # neck anchored inside head!
    ]
    torso_rad = [
        (0.082, 0.068),
        (0.090, 0.072),
        (0.052, 0.046),
        (0.084, 0.078),
        (0.068, 0.050),
        (0.026, 0.026),
    ]
    mb.add_loft_tube("torso", "purple_skin", torso_pts, torso_rad, segs=10, rect=r_row2["torso"], smooth=True)

    # Chunky cream cable-knit cropped sweater body + dramatic folded off-shoulder collar roll!
    sw_pts = [
        (-0.028, -0.008, 0.546),
        (-0.022, -0.014, 0.592),
        (-0.018, -0.018, 0.638),
    ]
    sw_rad = [(0.066, 0.056), (0.088, 0.078), (0.104, 0.088)]
    mb.add_loft_tube("sweater_body", "cream_knit", sw_pts, sw_rad, segs=10, rect=r_sw_body, smooth=True)

    mb.add_torus(
        "sweater_collar",
        "cream_knit",
        center=(-0.018, -0.018, 0.642),
        major_r=0.108,
        minor_r=0.032,
        segs_u=14,
        segs_v=5,
        rect=r_sw_col,
        rot_euler=(math.radians(18.0), math.radians(-6.0), 0.0),
        scale_xyz=(1.20, 0.86, 0.90),
        smooth=True,
    )

    # Fitted glossy black leather high-waisted shorts!
    sh_pts = [
        (-0.052,  0.004, 0.432),
        (-0.046, -0.004, 0.478),
        (-0.036, -0.006, 0.532),
        (-0.030, -0.006, 0.556),
    ]
    sh_rad = [(0.098, 0.082), (0.106, 0.086), (0.082, 0.070), (0.064, 0.054)]
    mb.add_loft_tube("shorts", "black_leather", sh_pts, sh_rad, segs=10, rect=r_row2["shorts"], smooth=True)

    # -----------------------------------------------------------------------
    # 3. FOUR PUFFY CREAM KNIT SLEEVES (NON-CROSSING BALLOON SHELLS!) & 4 PURPLE HANDS!
    # -----------------------------------------------------------------------
    # 3A. Upper-Right Arm (viewer's left, -X): Plump shoulder puff -> purple hand resting playfully on right cheek!
    mb.add_sphere(
        "sleeve_ul",
        "cream_knit",
        center=(-0.132, -0.018, 0.638),
        radius=1.0,
        segs=10,
        rings=6,
        rect=r_row3["sleeve_ul"],
        scale_xyz=(0.056, 0.044, 0.042),
        rot_euler=(0.0, math.radians(-18.0), 0.0),
        smooth=True,
    )
    hc_pts = [
        (-0.134, -0.028, 0.654),
        (-0.108, -0.044, 0.708),
        (-0.076, -0.054, 0.764),
    ]
    mb.add_loft_tube("hand_cheek", "purple_skin", hc_pts, [0.016, 0.014, 0.017], segs=6, rect=r_row4["hand_cheek"], smooth=True)

    # 3B. Upper-Left Arm (viewer's right, +X): Plump upturned knit balloon sleeve -> purple hand BLOWING KISS!
    mb.add_sphere(
        "sleeve_ur",
        "cream_knit",
        center=(0.126, -0.030, 0.668),
        radius=1.0,
        segs=10,
        rings=6,
        rect=r_row3["sleeve_ur"],
        scale_xyz=(0.068, 0.050, 0.054),
        rot_euler=(math.radians(12.0), math.radians(-42.0), 0.0),
        smooth=True,
    )
    hk_pts = [
        (0.118, -0.046, 0.708),
        (0.120, -0.056, 0.754),
        (0.152, -0.064, 0.776),  # flattened upturned palm blowing the 5 pink hearts!
    ]
    mb.add_loft_tube("hand_kiss", "purple_skin", hk_pts, [(0.015, 0.015), (0.016, 0.012), (0.025, 0.010)], segs=6, rect=r_row4["hand_kiss"], smooth=True)

    # 3C. Lower-Right Arm (viewer's left, -X): Chunky balloon sleeve sweeping down-out -> hand on hip!
    mb.add_sphere(
        "sleeve_ll",
        "cream_knit",
        center=(-0.158, -0.010, 0.580),
        radius=1.0,
        segs=10,
        rings=6,
        rect=r_row3["sleeve_ll"],
        scale_xyz=(0.068, 0.050, 0.046),
        rot_euler=(0.0, math.radians(32.0), 0.0),
        smooth=True,
    )
    hhl_pts = [
        (-0.158, -0.014, 0.546),
        (-0.126, -0.014, 0.516),
        (-0.088, -0.012, 0.510),  # anchored cleanly into left hip of shorts!
    ]
    mb.add_loft_tube("hand_hip_l", "purple_skin", hhl_pts, [0.015, 0.014, 0.016], segs=6, rect=r_row4["hand_hip_l"], smooth=True)

    # 3D. Lower-Left Arm (viewer's right, +X): Chunky balloon sleeve sweeping down-out -> hand on hip!
    mb.add_sphere(
        "sleeve_lr",
        "cream_knit",
        center=(0.104, -0.008, 0.566),
        radius=1.0,
        segs=10,
        rings=6,
        rect=r_row3["sleeve_lr"],
        scale_xyz=(0.062, 0.048, 0.044),
        rot_euler=(0.0, math.radians(-28.0), 0.0),
        smooth=True,
    )
    hhr_pts = [
        (0.098, -0.010, 0.532),
        (0.068, -0.010, 0.510),
        (0.032, -0.008, 0.504),  # anchored cleanly into right hip of shorts!
    ]
    mb.add_loft_tube("hand_hip_r", "purple_skin", hhr_pts, [0.015, 0.014, 0.016], segs=6, rect=r_row4["hand_hip_r"], smooth=True)

    # -----------------------------------------------------------------------
    # 4. FOUR PEARLESCENT VEINED FAIRY WINGS & AMBER-ORB BEETLE TAIL!
    # -----------------------------------------------------------------------
    wing_specs = [
        ("wing_ul", (-0.048, 0.054, 0.678), (-0.155, 0.095, 0.728), (-0.258, 0.125, 0.772), 0.044, 0.018),
        ("wing_ll", (-0.048, 0.056, 0.654), (-0.140, 0.105, 0.675), (-0.218, 0.138, 0.690), 0.034, 0.014),
        ("wing_ur", ( 0.018, 0.054, 0.678), ( 0.118, 0.100, 0.722), ( 0.208, 0.134, 0.758), 0.042, 0.018),
        ("wing_lr", ( 0.018, 0.056, 0.654), ( 0.105, 0.110, 0.672), ( 0.174, 0.142, 0.686), 0.032, 0.014),
    ]
    for wnm, p0, p1, p2, wm, wt in wing_specs:
        mb.add_loft_tube(
            wnm,
            "fairy_wing",
            [p0, p1, p2],
            [(0.018, 0.008), (wm, 0.007), (wt, 0.005)],
            segs=6,
            rect=r_row3[wnm],
            up_hint=(0.0, 1.0, 0.0),
            smooth=True,
            cap_len_frac=0.35,
            power=0.65,
        )

    # Curving purple beetle-fairy tail + glowing golden-amber orb on viewer's left!
    tail_pts = [
        (-0.072, 0.042, 0.468),
        (-0.142, 0.048, 0.448),
        (-0.208, 0.036, 0.462),
        (-0.254, 0.022, 0.496),
    ]
    mb.add_loft_tube("tail", "purple_skin", tail_pts, [0.014, 0.012, 0.011, 0.012], segs=5, rect=r_row4["tail"], smooth=True)
    mb.add_sphere("tail_orb", "amber_orb", (-0.266, 0.018, 0.508), 0.031, segs=8, rings=5, rect=r_row4["tail_orb"], smooth=True)

    # -----------------------------------------------------------------------
    # 5. MAGENTA-TIGHTS LEGS & CHUNKY WHITE PLATFORM LUG-SOLE COMBAT BOOTS!
    # -----------------------------------------------------------------------
    # 5A. Standing Leg (straight down to chunky white combat boot flat on Z = 0.000!)
    leg_s_pts = [
        (-0.014, -0.004, 0.465),
        (-0.012, -0.012, 0.365),
        (-0.036, -0.016, 0.270),
        (-0.062, -0.010, 0.175),
        (-0.078, -0.008, 0.095),
    ]
    leg_s_rad = [(0.056, 0.056), (0.052, 0.052), (0.036, 0.036), (0.032, 0.034), (0.024, 0.026)]
    mb.add_loft_tube("leg_stand", "magenta_tights", leg_s_pts, leg_s_rad, segs=8, rect=r_row2["leg_stand"], smooth=True)

    mb.add_loft_tube(
        "boot_shaft_s",
        "white_boot",
        [(-0.080, -0.008, 0.042), (-0.078, -0.008, 0.095), (-0.070, -0.010, 0.155)],
        [0.036, 0.034, 0.038],
        segs=8,
        rect=r_row3["boot_shaft_s"],
        smooth=False,
    )
    mb.add_platform_boot(
        "boot_foot_s",
        "white_boot",
        center_heel=(-0.082, -0.004, 0.000),
        rect=r_row2["boot_foot_s"],
        rot_euler=(0.0, 0.0, math.radians(-12.0)),
        flat_on_zero=True,
    )

    # 5B. Playfully Kicked-Back Leg (split cleanly into plump thigh + tucked calf -> ZERO sharp-bend opposing normals!)
    thigh_k_pts = [
        (-0.088, -0.002, 0.465),  # hip embedded in shorts
        (-0.098, -0.020, 0.390),  # plump sculpted thigh
        (-0.074, -0.036, 0.312),  # rounded bent knee!
    ]
    mb.add_loft_tube("thigh_kick", "magenta_tights", thigh_k_pts, [0.060, 0.058, 0.038], segs=8, rect=r_row2["thigh_kick"], smooth=True)

    calf_k_pts = [
        (-0.074, -0.034, 0.312),  # anchored deeply inside rounded knee!
        (-0.132, -0.008, 0.318),  # calf kicking backward-left
        (-0.188,  0.020, 0.342),  # ankle entering kicked-up white boot!
    ]
    mb.add_loft_tube("calf_kick", "magenta_tights", calf_k_pts, [0.036, 0.034, 0.025], segs=8, rect=r_row2["calf_kick"], smooth=True)

    mb.add_loft_tube(
        "boot_shaft_k",
        "white_boot",
        [(-0.155, 0.004, 0.328), (-0.188, 0.020, 0.342), (-0.218, 0.034, 0.354)],
        [0.036, 0.034, 0.036],
        segs=8,
        rect=r_row3["boot_shaft_k"],
        smooth=False,
    )
    mb.add_platform_boot(
        "boot_foot_k",
        "white_boot",
        center_heel=(-0.222, 0.036, 0.354),
        rect=r_row2["boot_foot_k"],
        rot_euler=(math.radians(-62.0), math.radians(18.0), math.radians(-68.0)),
        flat_on_zero=False,
    )

    # -----------------------------------------------------------------------
    # 6. DIAGONAL STREAM OF 5 GRADUATED GLOSSY HOT-PINK HEARTS & SLEEK KISS RIBBON!
    # -----------------------------------------------------------------------
    heart_specs = [
        (0, Vector((0.150, -0.064, 0.795)), 0.016, 0.009,  -6.0),
        (1, Vector((0.178, -0.062, 0.830)), 0.024, 0.012,  -8.0),
        (2, Vector((0.212, -0.058, 0.870)), 0.032, 0.015,  -9.0),
        (3, Vector((0.252, -0.054, 0.914)), 0.041, 0.018, -10.0),
        (4, Vector((0.300, -0.048, 0.964)), 0.052, 0.022, -11.0),
    ]
    for hi, hpos, hsz, hth, hrz in heart_specs:
        mb.add_heart_3d(
            f"heart_{hi}",
            "pink_heart",
            center=hpos,
            size=hsz,
            thickness=hth,
            segs=12,
            rect=r_row4[f"heart_{hi}"],
            rot_euler=(math.radians(4.0), math.radians(-8.0), math.radians(hrz)),
            smooth=True,
        )

    # Delicate shimmering pink magic kiss-thread uniting upturned palm & all 5 hearts -> 1 single connected assembly!
    trail_pts = [
        (0.140, -0.062, 0.774),
        (0.150, -0.060, 0.795),
        (0.178, -0.057, 0.830),
        (0.212, -0.053, 0.870),
        (0.252, -0.048, 0.914),
        (0.300, -0.041, 0.964),
    ]
    mb.add_loft_tube(
        "heart_trail",
        "pink_ribbon",
        trail_pts,
        [0.0032, 0.0030, 0.0032, 0.0035, 0.0038, 0.0040],
        segs=4,
        rect=r_row4["heart_trail"],
        smooth=False,
    )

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
# Procedural 4 x 1024x1024 Iridescent Beetle-Fairy, Cable-Knit & Glossy Heart PBR Painter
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

    SKIN_HI    = np.array([0.74, 0.42, 0.86], dtype=np.float32)  # vibrant orchid-lavender skin highlight
    SKIN_LO    = np.array([0.44, 0.18, 0.56], dtype=np.float32)  # deep plum-purple skin shadow
    BLUSH_PNK  = np.array([0.84, 0.24, 0.62], dtype=np.float32)  # sassy rosy-magenta blush
    CYAN_EYE   = np.array([0.14, 0.90, 0.88], dtype=np.float32)  # bright aqua-cyan iris!
    ELY_GOLD   = np.array([0.82, 0.78, 0.12], dtype=np.float32)  # iridescent beetle gold crown
    ELY_GREEN  = np.array([0.08, 0.68, 0.28], dtype=np.float32)  # vivid emerald beetle shell
    ELY_DARK   = np.array([0.04, 0.16, 0.14], dtype=np.float32)  # deep teal-black under-bob
    KNIT_HI    = np.array([0.88, 0.84, 0.76], dtype=np.float32)  # chunky warm-cream yarn highlight
    KNIT_LO    = np.array([0.62, 0.57, 0.50], dtype=np.float32)  # knitted rib groove shadow
    LEATH_DK   = np.array([0.05, 0.048, 0.055], dtype=np.float32)# glossy black leather shorts
    LEATH_HI   = np.array([0.16, 0.15, 0.17], dtype=np.float32)
    TIGHT_HI   = np.array([0.78, 0.06, 0.48], dtype=np.float32)  # vivid magenta-fuchsia satin tights
    TIGHT_LO   = np.array([0.40, 0.02, 0.24], dtype=np.float32)
    BOOT_HI    = np.array([0.92, 0.90, 0.87], dtype=np.float32)  # crisp white leather combat boot
    BOOT_LO    = np.array([0.72, 0.69, 0.65], dtype=np.float32)
    AMBER_HI   = np.array([1.00, 0.80, 0.14], dtype=np.float32)  # glowing honey-amber orb highlight
    AMBER_LO   = np.array([0.82, 0.32, 0.02], dtype=np.float32)  # deep burnt-amber rim
    HEART_HI   = np.array([1.00, 0.42, 0.76], dtype=np.float32)  # glossy hot-pink heart highlight
    HEART_LO   = np.array([0.92, 0.06, 0.46], dtype=np.float32)  # deep candy-magenta heart edge

    alb = np.full((H, W, 3), SKIN_HI, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.45
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=BLEED_PX)

        if rect.role == "fairy_head":
            # === EXPRESSIVE PURPLE ANIME BEETLE-FAIRY FACE (lu=0.50 -> STRAIGHT -Y!) ===
            n_s = _smooth_noise_2d(lu, lv, seed=11, freq_u=6.0, freq_v=6.0, octaves=3)
            col = SKIN_LO[None, None, :] * (0.28 + 0.20 * (1.0 - n_s[:, :, None])) + SKIN_HI[None, None, :] * (0.72 - 0.20 * (1.0 - n_s[:, :, None]))

            # Subtle rosy cheek blush & magenta eyeshadow!
            for cx in (0.415, 0.585):
                d_bl = np.sqrt(((lu - cx) * 2.2) ** 2 + ((lv - 0.44) * 1.6) ** 2)
                bl_m = np.clip((0.12 - d_bl) / 0.08, 0.0, 1.0) * 0.42
                col = col * (1.0 - bl_m[:, :, None]) + BLUSH_PNK[None, None, :] * bl_m[:, :, None]

                d_sh = np.sqrt(((lu - cx) * 2.0) ** 2 + ((lv - 0.565) * 1.8) ** 2)
                sh_m = np.clip((0.13 - d_sh) / 0.06, 0.0, 1.0) * 0.55
                col = col * (1.0 - sh_m[:, :, None]) + BLUSH_PNK[None, None, :] * sh_m[:, :, None]

            # === BIG EXPRESSIVE CYAN ANIME EYES WITH THICK WINGED BLACK LASHES! ===
            eye_gloss = np.zeros_like(lu)
            eye_emi = np.zeros_like(col)
            for side_e, ex in ((-1, 0.436), (1, 0.564)):
                dx = (lu - ex) * 2.05
                dy = (lv - 0.530) * 1.15
                r_eye = np.sqrt((dx / 0.098) ** 2 + (dy / 0.074) ** 2)
                sclera = np.clip((1.0 - r_eye) / 0.12, 0.0, 1.0)
                col = col * (1.0 - sclera[:, :, None]) + np.array([0.96, 0.96, 0.98], dtype=np.float32)[None, None, :] * sclera[:, :, None]

                d_ir = np.sqrt((dx - side_e * 0.008) ** 2 + (dy + 0.004) ** 2)
                iris_m = np.clip((0.064 - d_ir) / 0.008, 0.0, 1.0) * sclera
                pupil_m = np.clip((0.032 - d_ir) / 0.006, 0.0, 1.0) * sclera
                glint = np.exp(-(((dx + 0.024) / 0.017) ** 2 + ((dy - 0.024) / 0.017) ** 2)) * sclera

                col = col * (1.0 - iris_m[:, :, None]) + CYAN_EYE[None, None, :] * iris_m[:, :, None]
                col = col * (1.0 - pupil_m[:, :, None]) + np.array([0.02, 0.02, 0.04], dtype=np.float32)[None, None, :] * pupil_m[:, :, None]
                col = np.clip(col + glint[:, :, None] * 0.95, 0.0, 1.0)

                lash_y = 0.062 - 0.78 * (dx ** 2) + side_e * 0.24 * dx
                lash_m = np.clip((0.026 - np.abs(dy - lash_y)) / 0.008, 0.0, 1.0) * np.clip((0.140 - np.abs(dx - side_e * 0.018)) / 0.02, 0.0, 1.0)
                col = col * (1.0 - lash_m[:, :, None]) + np.array([0.015, 0.012, 0.025], dtype=np.float32)[None, None, :] * lash_m[:, :, None]

                eye_gloss = np.maximum(eye_gloss, sclera)
                eye_emi = np.maximum(eye_emi, CYAN_EYE[None, None, :] * (0.34 * iris_m[:, :, None]) + glint[:, :, None] * 0.35)

            # === SASSY OPEN SMILE WITH CUTE FANGS & PINK TONGUE STICKING OUT! ===
            mdx = (lu - 0.502) * 2.2
            mdy = (lv - 0.358) * 1.2
            mouth_open = np.clip((1.0 - np.sqrt((mdx / 0.088) ** 2 + (mdy / 0.046) ** 2)) / 0.14, 0.0, 1.0)
            col = col * (1.0 - mouth_open[:, :, None]) + np.array([0.14, 0.02, 0.08], dtype=np.float32)[None, None, :] * mouth_open[:, :, None]
            # Upper white teeth + cute fangs
            teeth = mouth_open * np.clip((mdy - 0.012) / 0.008, 0.0, 1.0)
            col = col * (1.0 - teeth[:, :, None]) + np.array([0.96, 0.94, 0.96], dtype=np.float32)[None, None, :] * teeth[:, :, None]
            # Cheeky pink tongue poking out bottom-right!
            t_d = np.sqrt(((mdx - 0.022) / 0.046) ** 2 + ((mdy + 0.026) / 0.036) ** 2)
            tongue = np.clip((1.0 - t_d) / 0.18, 0.0, 1.0)
            col = col * (1.0 - tongue[:, :, None]) + np.array([0.96, 0.30, 0.58], dtype=np.float32)[None, None, :] * tongue[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.34 * eye_gloss - 0.14 * tongue, 0.06, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=0.45)
            emi[y0:y1, x0:x1] = np.clip(eye_emi, 0.0, 0.5)

        elif rect.role == "elytra_hair":
            # === IRIDESCENT METALLIC EMERALD-GOLD-TEAL BEETLE-ELYTRA BOB HAIR! ===
            n_e = _smooth_noise_2d(lu, lv, seed=21 + idx, freq_u=6.0, freq_v=8.0, octaves=3)
            # Longitudinal segmented elytra shell grooves running crown -> bob hem!
            ribs = 0.5 + 0.5 * np.cos(2.0 * math.pi * 6.0 * lu)
            # Iridescent vertical shift: golden-chartreuse crown (lv>0.65) -> emerald mid -> deep teal-black under-bob!
            gold_w = np.clip((lv - 0.52) / 0.36, 0.0, 1.0) ** 1.15
            dark_w = np.clip((0.36 - lv) / 0.32, 0.0, 1.0) ** 1.2
            col = ELY_GREEN[None, None, :] * (1.0 - gold_w[:, :, None]) + ELY_GOLD[None, None, :] * gold_w[:, :, None]
            col = col * (1.0 - 0.85 * dark_w[:, :, None]) + ELY_DARK[None, None, :] * (0.85 * dark_w[:, :, None])
            # Dark glossy groove accent between beetle-shell ribs
            groove = np.clip((0.35 - ribs) / 0.35, 0.0, 1.0) * 0.48
            col = col * (1.0 - groove[:, :, None]) + ELY_DARK[None, None, :] * groove[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * ribs, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.18 + 0.08 * groove, 0.12, 0.28)  # jewel-beetle lacquer gloss!
            orm[y0:y1, x0:x1, 2] = 0.80  # metallic iridescent chitin!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * ribs + 0.25 * n_e, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cream_knit":
            # === CHUNKY OFF-SHOULDER CREAM CABLE-KNIT SWEATER & 4 PUFFY SLEEVES! ===
            n_k = _smooth_noise_2d(lu, lv, seed=41 + idx, freq_u=10.0, freq_v=10.0, octaves=3)
            # Chunky vertical knit ribs + herringbone yarn stitch loops!
            rib = 0.5 + 0.5 * np.cos(2.0 * math.pi * 16.0 * lu)
            yarn = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 26.0 + 0.45 * np.sign(np.sin(2.0 * math.pi * 16.0 * lu))))
            h_k = np.clip(0.55 * rib + 0.30 * yarn + 0.15 * n_k, 0.0, 1.0)
            col = KNIT_LO[None, None, :] * (1.0 - h_k[:, :, None]) + KNIT_HI[None, None, :] * h_k[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h_k, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88  # cozy soft matte wool yarn!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_k, strength=3.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "purple_skin":
            # === SMOOTH VIBRANT ORCHID-PURPLE FAIRY SKIN (TORSO, HANDS, ANTENNAE, TAIL) ===
            n_p = _smooth_noise_2d(lu, lv, seed=61 + idx, freq_u=6.0, freq_v=6.0, octaves=3)
            col = SKIN_LO[None, None, :] * (0.28 + 0.22 * (1.0 - n_p[:, :, None])) + SKIN_HI[None, None, :] * (0.72 - 0.22 * (1.0 - n_p[:, :, None]))
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.38
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_p, strength=0.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "black_leather":
            # === GLOSSY BLACK LEATHER SHORTS & RIBBON CHOKER ===
            n_l = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=12.0, freq_v=12.0, octaves=3)
            col = LEATH_DK[None, None, :] * (1.0 - n_l[:, :, None]) + LEATH_HI[None, None, :] * n_l[:, :, None]
            # Subtle silver waist button on front center of shorts!
            if rect.name == "shorts":
                d_btn = np.sqrt(((lu - 0.50) * 2.0) ** 2 + ((lv - 0.80) * 1.4) ** 2)
                btn_m = np.clip((0.055 - d_btn) / 0.012, 0.0, 1.0)
                col = col * (1.0 - btn_m[:, :, None]) + np.array([0.78, 0.78, 0.82], dtype=np.float32)[None, None, :] * btn_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.24  # sleek glossy leather!
            orm[y0:y1, x0:x1, 2] = 0.14
            nrm[y0:y1, x0:x1] = _height_to_normal(n_l, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "magenta_tights":
            # === VIBRANT GLOSSY SATIN MAGENTA-FUCHSIA TIGHTS ===
            n_m = _smooth_noise_2d(lu, lv, seed=81 + idx, freq_u=8.0, freq_v=10.0, octaves=3)
            col = TIGHT_LO[None, None, :] * (1.0 - n_m[:, :, None]) + TIGHT_HI[None, None, :] * n_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.30  # silky glossy nylon tights!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m, strength=0.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "white_boot":
            # === CHUNKY WHITE PLATFORM LUG-SOLE COMBAT BOOTS WITH CRISP BLACK LACES! ===
            n_w = _smooth_noise_2d(lu, lv, seed=91 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            col = BOOT_LO[None, None, :] * (0.25 + 0.20 * (1.0 - n_w[:, :, None])) + BOOT_HI[None, None, :] * (0.75 - 0.20 * (1.0 - n_w[:, :, None]))
            # Bold black criss-cross boot laces down the front tongue!
            is_shaft = rect.meta.get("shaft", False)
            if is_shaft:
                # Front of boot shaft sits around lu = 0.25 or 0.75 depending on up_hint -> paint crisp black lace strip along front (-Y)!
                # In add_loft_tube with default up_hint=(0,-1,0), b0=(0,-1,0) -> s/segs = 0.25 is -Y FRONT!
                d_fr = np.abs(lu - 0.25)
                in_strip = np.clip((0.085 - d_fr) / 0.015, 0.0, 1.0) * np.clip((lv - 0.12) / 0.04, 0.0, 1.0) * np.clip((0.88 - lv) / 0.04, 0.0, 1.0)
                lace_bars = (np.sin(lv * 38.0) > 0.15).astype(np.float32) * in_strip
                col = col * (1.0 - 0.92 * lace_bars[:, :, None]) + LEATH_DK[None, None, :] * (0.92 * lace_bars[:, :, None])
            else:
                # Platform lug-sole tread grooves near bottom of boot foot (lu near 0.0..0.22)!
                lug_band = np.clip((0.20 - lu) / 0.05, 0.0, 1.0)
                tread = (np.sin(lv * 48.0) > 0.2).astype(np.float32) * lug_band * 0.45
                col = col * (1.0 - tread[:, :, None]) + np.array([0.45, 0.43, 0.40], dtype=np.float32)[None, None, :] * tread[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_w, strength=1.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "fairy_wing":
            # === PEARLESCENT VEINED IRIDESCENT FAIRY/BEETLE WINGS (OPAQUE) ===
            n_f = _smooth_noise_2d(lu, lv, seed=111 + idx, freq_u=8.0, freq_v=10.0, octaves=3)
            # Delicate golden-brown insect wing venation mesh!
            v1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.5 + lv * 2.5 + 0.5 * n_f)))
            v2 = np.abs(np.sin(2.0 * math.pi * (lu * 2.2 - lv * 4.0 + 0.4 * n_f)))
            veins = np.clip(1.0 - np.minimum(v1, v2) * 6.0, 0.0, 1.0)
            # Pearlescent lavender-cream-gold iridescence!
            base_w = np.array([0.84, 0.78, 0.88], dtype=np.float32)[None, None, :] * (1.0 - lv[:, :, None]) + np.array([0.92, 0.88, 0.76], dtype=np.float32)[None, None, :] * lv[:, :, None]
            vein_c = np.array([0.52, 0.40, 0.34], dtype=np.float32)
            col = base_w * (1.0 - 0.65 * veins[:, :, None]) + vein_c[None, None, :] * (0.65 * veins[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.14  # shimmering iridescent sheen!
            orm[y0:y1, x0:x1, 2] = 0.38
            nrm[y0:y1, x0:x1] = _height_to_normal(veins, strength=1.8)
            emi[y0:y1, x0:x1] = np.clip(base_w * 0.12, 0.0, 0.16)

        elif rect.role == "amber_orb":
            # === GLOWING HONEY-AMBER ANTENNA, CHOKER & TAIL ORBS! ===
            n_a = _smooth_noise_2d(lu, lv, seed=131 + idx, freq_u=5.0, freq_v=5.0, octaves=3)
            dx = (lu - 0.50) * 1.4
            dy = (lv - 0.52) * 1.1
            core = np.clip(1.0 - np.sqrt(dx * dx + dy * dy) / 0.55, 0.0, 1.0)
            col = AMBER_LO[None, None, :] * (1.0 - core[:, :, None]) + AMBER_HI[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08  # jewel-like amber glass!
            orm[y0:y1, x0:x1, 2] = 0.15
            nrm[y0:y1, x0:x1] = _height_to_normal(n_a, strength=0.35)
            emi[y0:y1, x0:x1] = np.clip(col * (0.48 + 0.42 * core[:, :, None]), 0.0, 0.95)

        elif rect.role in ("pink_heart", "pink_ribbon"):
            # === GLOSSY CANDY HOT-PINK BLOWN-KISS HEARTS & MAGIC TRAIL ===
            n_h = _smooth_noise_2d(lu, lv, seed=151 + idx, freq_u=5.0, freq_v=5.0, octaves=3)
            center_glow = np.clip(1.0 - np.abs(lv - 0.28) * 1.5, 0.0, 1.0) if rect.role == "pink_heart" else np.full_like(lu, 0.7)
            col = HEART_LO[None, None, :] * (1.0 - center_glow[:, :, None]) + HEART_HI[None, None, :] * center_glow[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.10  # glossy candy vinyl heart sheen!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(n_h, strength=0.3)
            emi[y0:y1, x0:x1] = np.clip(col * (0.45 + 0.35 * center_glow[:, :, None]), 0.0, 0.85)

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
# Single OPAQUE PBR Material (M_BijouElytra)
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
    bsdf.inputs["Emission Strength"].default_value = 0.95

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

    world = bpy.data.worlds.new("BijouElytra_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.47, 0.49, 1.0)
    bg_env.inputs["Strength"].default_value = 0.70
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
    add_area_light("Key_FL",  (-1.60, -2.30, 2.05), t, 170.0, 1.6, (1.0, 0.99, 0.98))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 125.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 145.0, 1.6, (1.0, 0.96, 1.0))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t, 110.0, 1.5, (0.97, 1.0, 0.98))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.24, 0.23, 0.25), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="bijou_elytra_proof_"))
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

        # Matched 3/4 matching bijou_elytra.jpg!
        im_3q = render_view("matched_3q", (-0.52, -1.78, 0.56), (0.0, 0.0, 0.50), lens=50.0)
        # Front (-Y) straight-on view into iridescent bob, cyan eyes, 4 knit sleeves & blown hearts!
        im_front = render_view("front", (0.0, -1.86, 0.52), (0.0, 0.0, 0.50), lens=50.0)
        # Side/Back 3/4 showcasing 4 fairy wings, iridescent elytra bob, amber tail & kicked-up white boot!
        im_back_3q = render_view("side_back", (1.12, 1.48, 0.64), (0.0, 0.0, 0.50), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 8,579t | RIGHT: New) at max_m = 0.688m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
        orig_obj = None
        for o in list(bpy.data.objects):
            if o.name == MODEL_ID:
                orig_obj = o
                orig_obj.name = f"orig_{MODEL_ID}"
            else:
                bpy.data.objects.remove(o, do_unlink=True)
        assert orig_obj is not None

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        assert len(new_objs) == 1
        new_obj = new_objs[0]

        SHELF_Z = 0.58
        SHELF_SCALE = ORIG_MAX_M  # exact 0.688m world scale!
        X_SEP = 0.38
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.5, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.90), (2.5, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.48, SHELF_Z + 0.44), (2.5, 0.05, 0.94), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.34))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.34), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 16, 30), outline=(244, 72, 168))
                draw.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 250), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (bijou_elytra.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Blown Kiss)", im_front, to_rec709_luma(im_front)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 14, 24))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(38, 18, 38))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(242, 68, 162), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(252, 246, 252),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(228, 202, 224),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (176, 36, 114), 1),
            ("GRAYSCALE (Rec.709)", (64, 58, 66), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 252, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 24, 42))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 248), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(176, 68, 134), width=1)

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

    print(f"[1/6] Building {MODEL_ID} 4-armed iridescent beetle-fairy mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_bijou_elytra_mesh()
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
            "original_pack": "scenery/attic.glb",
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
