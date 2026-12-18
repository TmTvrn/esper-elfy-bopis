#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Tendril Plait (`tendril_plait`, Gallery #548, Thimble)

Whimsical carved-wood seed-pod sprite skipping playfully forward (-Y) with a bulbous teardrop
wooden head curving backward into a pointed crest, glossy dark-chestnut almond eyes and a sweet
smile, wearing a cornflower-blue scalloped 8-petal dress and carrying a cracked terracotta clay
pot strapped to her back with leather harness straps. Vibrant spring-green thorny rose-vines
sprout from the terracotta pot: two rear bud stems rise behind her while three long thorny green
vines arch forward over her head and weave together into a lush 3-strand braided plait supported
by her outstretched left arm (+X, wearing 4 stacked cobalt-blue bangles), while her bent right arm
(-X, wearing 4 stacked cobalt-blue bangles) holds a tiny ivory crescent pruning-hook near the braid!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `tendril_plait`:
  - Target budget: ~1,800–2,800 tris (~65–75% reduction vs 7,001 raw tris in `scenery/attic.glb`!)
  - 1 OPAQUE PBR material (`M_TendrilPlait`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "tendril_plait"
  - Extras: {"model": "tendril_plait", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 `proof_sheet.png` (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 (Left-Front) | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tendril_plait"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tendril_plait.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tendril_plait"
ASSET_NAME = "tendril_plait"
DISPLAY_NAME = "Tendril Plait"
GALLERY_ID = 548
COLLECTION = "Thimble"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TendrilPlait"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 7001
ORIG_MAX_M = 0.399
ORIG_DIMS_BLENDER = [0.3933, 1.0, 0.8313]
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
    pad: float = 0.0072,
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
        cap_len_frac: float = 0.40,
        power: float = 1.0,
        ring_angle_offset: float = 0.0,
        petal_mod: tuple[int, float, float] | None = None,
    ):
        """
        Watertight lofted tube along a 3D spine with optional scalloped petal modulation on the bottom ring!
        petal_mod = (n_petals, r_amp, z_amp) applied smoothly on ring 0 (start ring) with flat-shaded caps.
        """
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
        # Start pole & end pole
        start_pole = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        if petal_mod is not None:
            # Tuck underside center slightly upward into skirt so scalloped petals form crisp flower bell!
            start_pole = pts[0] + frames[0][0] * (petal_mod[2] * 1.45)
        end_pole = pts[-1] + frames[-1][0] * (rm_e * cap_len_frac)
        verts = [start_pole, end_pole]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                # Angle so s=segs/2 (lu=0.5) aligns with +bi (up_hint, e.g. -Y front face!)
                th = ring_angle_offset + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                r_mult = 1.0
                t_off = 0.0
                if petal_mod is not None and i <= 1:
                    n_pet, r_amp, z_amp = petal_mod
                    w_ring = 1.0 if i == 0 else 0.30
                    # Rounded scallop petal: sharp tucked crease at valley, wide rounded lobe across petal tip!
                    if segs == n_pet * 3:
                        wave = -1.0 if (s % 3 == 0) else +0.72
                    else:
                        c_val = math.cos(n_pet * th)
                        wave = (1.0 - 2.0 * ((0.5 * (1.0 - c_val)) ** 1.8))
                    r_mult += w_ring * r_amp * wave
                    t_off -= w_ring * z_amp * wave
                px = math.copysign(abs(ct) ** power, ct) * rxi * r_mult
                py = math.copysign(abs(st) ** power, st) * ryi * r_mult
                row.append(len(verts))
                verts.append(pts[i] + ni * px + bi * py + ti * t_off)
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
        rot_mat: Matrix | None = None,
        scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True,
    ):
        c = Vector(center)
        R = rot_mat if rot_mat is not None else Euler(rot_euler, "XYZ").to_matrix()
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

    def add_leaf_bud(
        self,
        name: str,
        role: str,
        base_pt,
        tip_dir,
        length: float,
        radius: float,
        segs: int,
        rect: AtlasRect,
    ):
        """Plump pointed botanical rose-bud / tulip-bud shell aligned along tip_dir."""
        p0 = Vector(base_pt)
        d = Vector(tip_dir).normalized()
        pts = [
            tuple(p0),
            tuple(p0 + d * (0.28 * length)),
            tuple(p0 + d * (0.62 * length)),
            tuple(p0 + d * (0.90 * length)),
        ]
        rads = [
            (0.45 * radius, 0.45 * radius),
            (1.00 * radius, 1.00 * radius),
            (0.88 * radius, 0.88 * radius),
            (0.32 * radius, 0.32 * radius),
        ]
        self.add_loft_tube(
            name, role, points=pts, radii_xy=rads, segs=segs, rect=rect,
            up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45,
        )

    def normalize_to_contract(self):
        xs = [v.x for v in self.verts]
        ys = [v.y for v in self.verts]
        zs = [v.z for v in self.verts]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        min_z, max_z = min(zs), max(zs)
        cx = 0.5 * (min_x + max_x)
        cy = 0.5 * (min_y + max_y)
        ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
        assert ext > 1e-6
        s = 1.0 / ext
        self.verts = [Vector(((v.x - cx) * s, (v.y - cy) * s, (v.z - min_z) * s)) for v in self.verts]


# ---------------------------------------------------------------------------
# UV Atlas Layout — Zero Overlaps, >=14.7px Gutters (pad=0.0072) for 6px Dilation
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Partition [0, 1] x [0, 1] into 4 clean non-overlapping semantic zones:
      - Top-Left     [0.00..0.50, 0.56..1.00]: Hero Wooden Teardrop Head, Blue Scalloped Dress, Terracotta Pot, Pot Soil/Rim (2x2)
      - Top-Right    [0.50..1.00, 0.56..1.00]: 3 Braided Vine Strands, 2 Rear Bud Stems, 4 Leaf-Buds & 3 Arch Thorns (4x3 = 12)
      - Bottom-Left  [0.00..0.50, 0.00..0.56]: Wooden Limbs, Legs, Hands, Fingers & Ivory Pruning Hook (4x4 = 16)
      - Bottom-Right [0.50..1.00, 0.00..0.56]: Almond Eyes, Stacked Cobalt Bangles, Leather Straps & Extra Buds/Thorns (3x3 = 9)
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone 1: Hero large islands (2x2 in [0.00..0.50, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("head_teardrop", "wood_head",      {"face": True}),
        ("dress_body",    "blue_dress",     {"petals": 8}),
        ("clay_pot",      "terracotta_pot", {"cracks": True}),
        ("pot_rim",       "terracotta_pot", {"cracks": False, "rim": True}),
    ], cols=2, rows=2, u0=0.00, v0=0.56, u1=0.50, v1=1.00, pad=0.0072))

    # Zone 2: Botanical vines, 3-strand braid, 4 plump leaf-buds & 3 thorns (4x3 in [0.50..1.00, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("braid_strand_0", "green_vine", {"bright": 1.05}),
        ("braid_strand_1", "green_vine", {"bright": 0.96}),
        ("braid_strand_2", "green_vine", {"bright": 1.00}),
        ("bud_stem_1",     "green_vine", {"bright": 0.92}),
        ("bud_stem_2",     "green_vine", {"bright": 0.98}),
        ("bud_back_1",     "green_bud",  {}),
        ("bud_back_2",     "green_bud",  {}),
        ("bud_tip_1",      "green_bud",  {}),
        ("bud_tip_2",      "green_bud",  {}),
        ("thorn_0",        "green_thorn",{}),
        ("thorn_1",        "green_thorn",{}),
        ("thorn_2",        "green_thorn",{}),
    ], cols=4, rows=3, u0=0.50, v0=0.56, u1=1.00, v1=1.00, pad=0.0072))

    # Zone 3: Carved wooden limbs, skipping legs, hands, fingers & ivory pruning hook (4x4 in [0.00..0.50, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("arm_braid_upper", "wood_limb", {}),
        ("arm_braid_fore",  "wood_limb", {}),
        ("hand_l",          "wood_limb", {}),
        ("finger_l_0",      "wood_limb", {}),
        ("finger_l_1",      "wood_limb", {}),
        ("finger_l_2",      "wood_limb", {}),
        ("arm_hook_upper",  "wood_limb", {}),
        ("arm_hook_fore",   "wood_limb", {}),
        ("hand_r",          "wood_limb", {}),
        ("leg_back",        "wood_limb", {}),
        ("foot_back",       "wood_limb", {}),
        ("leg_front",       "wood_limb", {}),
        ("foot_front",      "wood_limb", {}),
        ("hook_stem",       "green_vine",{"bright": 1.05}),
        ("hook_crescent",   "ivory_hook",{}),
        ("thorn_3",         "green_thorn",{}),
    ], cols=4, rows=4, u0=0.00, v0=0.00, u1=0.50, v1=0.56, pad=0.0072))

    # Zone 4: Almond eyes, stacked cobalt bangles & leather harness straps (3x3 in [0.50..1.00, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("eye_l",          "chestnut_eye",  {}),
        ("eye_r",          "chestnut_eye",  {}),
        ("bangles_l",      "blue_bangle",   {"rings": 4}),
        ("bangles_r",      "blue_bangle",   {"rings": 4}),
        ("strap_shoulder_r","leather_strap",{}),
        ("strap_shoulder_l","leather_strap",{}),
        ("strap_waist",    "leather_strap", {}),
        ("torso_neck",     "wood_limb",     {}),
        ("thorn_4",        "green_thorn",   {}),
    ], cols=3, rows=3, u0=0.50, v0=0.00, u1=1.00, v1=0.56, pad=0.0072))

    return atlas


# ---------------------------------------------------------------------------
# Procedural Sculpt Geometry — Tendril Plait (Exact attic.glb Orientation + Ref Charm!)
# ---------------------------------------------------------------------------
def eval_catmull_rom(ctrl: list[Vector], t: float) -> Vector:
    """Smooth Catmull-Rom interpolation over control points for t in [0, 1]."""
    n = len(ctrl) - 1
    u = max(0.0, min(1.0, t)) * n
    i = min(n - 1, int(math.floor(u)))
    f = u - i
    p0 = ctrl[max(0, i - 1)]
    p1 = ctrl[i]
    p2 = ctrl[min(n, i + 1)]
    p3 = ctrl[min(n, i + 2)]
    f2 = f * f
    f3 = f2 * f
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * f
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f3
    )


def build_tendril_plait_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # Working directly in normalized attic.glb coordinates:
    # Character faces -Y (front), pot on +Y (back), height Z ∈ [0.00..0.83], Y ∈ [-0.50..+0.50]

    # -----------------------------------------------------------------------
    # 1. SKIPPING CARVED-WOOD LEGS & FEET (Rear foot grounded cleanly on Z=0.0!)
    # -----------------------------------------------------------------------
    # Rear grounded leg (-X side, stepping back-down matching tendril_plait.jpg & attic.glb!)
    mb.add_loft_tube(
        "leg_back", "wood_limb",
        points=[
            (-0.048, +0.205, 0.042),
            (-0.056, +0.188, 0.118),
            (-0.046, +0.148, 0.210),
        ],
        radii_xy=[(0.020, 0.022), (0.024, 0.028), (0.032, 0.035)],
        segs=7, rect=atlas["leg_back"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_sphere(
        "foot_back", "wood_limb",
        center=(-0.048, +0.192, 0.024), radius=0.028,
        segs=8, rings=4, rect=atlas["foot_back"],
        scale_xyz=(0.88, 1.38, 0.85), rot_euler=(math.radians(18.0), 0.0, 0.0),
    )

    # Forward kicked-up skipping leg (+X side, joyfully lifted forward!)
    mb.add_loft_tube(
        "leg_front", "wood_limb",
        points=[
            (+0.042, +0.058, 0.105),
            (+0.050, +0.095, 0.160),
            (+0.044, +0.135, 0.215),
        ],
        radii_xy=[(0.020, 0.022), (0.026, 0.028), (0.032, 0.035)],
        segs=7, rect=atlas["leg_front"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_sphere(
        "foot_front", "wood_limb",
        center=(+0.042, +0.034, 0.096), radius=0.028,
        segs=8, rings=4, rect=atlas["foot_front"],
        scale_xyz=(0.90, 1.40, 0.80), rot_euler=(math.radians(-38.0), 0.0, 0.0),
    )

    # -----------------------------------------------------------------------
    # 2. CORNFLOWER-BLUE SCALLOPED 8-PETAL FLOWER-HEM DRESS & WOOD NECK
    # -----------------------------------------------------------------------
    # Bottom ring modulates with 8 flower petals!
    mb.add_loft_tube(
        "dress_body", "blue_dress",
        points=[
            (0.0, +0.145, 0.192),  # scalloped 8-petal flower hem!
            (0.0, +0.142, 0.258),
            (0.0, +0.138, 0.340),
            (0.0, +0.136, 0.422),
            (0.0, +0.138, 0.478),  # shoulder/collar top
        ],
        radii_xy=[
            (0.148, 0.148),
            (0.120, 0.118),
            (0.088, 0.084),
            (0.076, 0.072),
            (0.062, 0.058),
        ],
        segs=24, rect=atlas["dress_body"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.22, ring_angle_offset=-math.pi * 0.5,
        petal_mod=(8, 0.13, 0.025),
    )
    mb.add_sphere(
        "torso_neck", "wood_limb",
        center=(0.0, +0.135, 0.475), radius=0.048,
        segs=8, rings=4, rect=atlas["torso_neck"],
        scale_xyz=(0.96, 0.92, 0.95),
    )

    # -----------------------------------------------------------------------
    # 3. CARVED-WOOD TEARDROP / ONION HEAD WITH CURVED CREST & GLOSSY ALMOND EYES
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "head_teardrop", "wood_head",
        points=[
            (0.0, +0.125, 0.480),  # chin/jaw base
            (0.0, +0.115, 0.530),  # plump bulbous cheeks!
            (0.0, +0.120, 0.580),  # eye line (widest onion bulb)
            (0.0, +0.138, 0.638),  # smooth forehead taper
            (0.0, +0.172, 0.706),  # tall graceful stem sweep
            (0.0, +0.232, 0.778),  # curving dramatically backward (+Y)
            (0.0, +0.312, 0.828),  # soaring arched wooden horn
            (0.0, +0.398, 0.816),  # curling down slightly at sharp wooden tip!
        ],
        radii_xy=[
            (0.068, 0.068),
            (0.112, 0.108),
            (0.108, 0.104),
            (0.074, 0.072),
            (0.048, 0.046),
            (0.032, 0.030),
            (0.018, 0.017),
            (0.007, 0.006),
        ],
        segs=12, rect=atlas["head_teardrop"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.45, ring_angle_offset=-math.pi * 0.5,
    )

    # Bold glossy dark-chestnut almond eyes angled expressively inward on the front face (-Y)!
    mb.add_sphere(
        "eye_r", "chestnut_eye",
        center=(-0.044, +0.022, 0.568), radius=0.038,
        segs=8, rings=4, rect=atlas["eye_r"],
        scale_xyz=(1.10, 0.46, 0.52),
        rot_euler=(math.radians(-8.0), math.radians(-26.0), math.radians(-24.0)),
    )
    mb.add_sphere(
        "eye_l", "chestnut_eye",
        center=(+0.044, +0.022, 0.568), radius=0.038,
        segs=8, rings=4, rect=atlas["eye_l"],
        scale_xyz=(1.10, 0.46, 0.52),
        rot_euler=(math.radians(-8.0), math.radians(+26.0), math.radians(+24.0)),
    )

    # -----------------------------------------------------------------------
    # 4. CRACKED TERRACOTTA CLAY POT BACKPACK & LEATHER HARNESS STRAPS
    # -----------------------------------------------------------------------
    pot_bot = Vector((0.0, +0.345, 0.258))
    pot_dir = Vector((0.0, -0.34, 0.94)).normalized()
    mb.add_loft_tube(
        "clay_pot", "terracotta_pot",
        points=[
            tuple(pot_bot),
            tuple(pot_bot + pot_dir * 0.048),
            tuple(pot_bot + pot_dir * 0.110),
            tuple(pot_bot + pot_dir * 0.168),
            tuple(pot_bot + pot_dir * 0.198),
        ],
        radii_xy=[
            (0.056, 0.056),
            (0.104, 0.104),
            (0.108, 0.108),
            (0.072, 0.072),
            (0.058, 0.058),
        ],
        segs=10, rect=atlas["clay_pot"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.32,
    )
    pot_mouth = pot_bot + pot_dir * 0.202
    mb.add_torus(
        "pot_rim", "terracotta_pot",
        center=pot_mouth, major_r=0.056, minor_r=0.015,
        segs_u=10, segs_v=4, rect=atlas["pot_rim"],
        rot_euler=(math.radians(20.0), 0.0, 0.0),
    )

    mb.add_loft_tube(
        "strap_shoulder_r", "leather_strap",
        points=[
            (-0.078, +0.265, 0.305),
            (-0.088, +0.165, 0.445),
            (-0.068, +0.105, 0.470),
            (-0.058, +0.062, 0.370),
            (-0.042, +0.068, 0.275),
        ],
        radii_xy=[(0.012, 0.008)] * 5,
        segs=5, rect=atlas["strap_shoulder_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "strap_shoulder_l", "leather_strap",
        points=[
            (+0.078, +0.265, 0.305),
            (+0.088, +0.165, 0.445),
            (+0.068, +0.105, 0.470),
            (+0.058, +0.062, 0.370),
            (+0.042, +0.068, 0.275),
        ],
        radii_xy=[(0.012, 0.008)] * 5,
        segs=5, rect=atlas["strap_shoulder_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_torus(
        "strap_waist", "leather_strap",
        center=(0.0, +0.255, 0.312), major_r=0.118, minor_r=0.013,
        segs_u=12, segs_v=4, rect=atlas["strap_waist"],
        scale_xyz=(0.94, 1.25, 0.90), rot_euler=(math.radians(22.0), 0.0, 0.0),
    )

    # -----------------------------------------------------------------------
    # 5. SLENDER WOODEN ARMS, STACKED COBALT BANGLES, FINGERS & IVORY HOOK
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "arm_braid_upper", "wood_limb",
        points=[
            (+0.068, +0.142, 0.440),
            (+0.086, +0.045, 0.422),
            (+0.082, -0.080, 0.415),
        ],
        radii_xy=[(0.020, 0.020), (0.017, 0.017), (0.016, 0.016)],
        segs=6, rect=atlas["arm_braid_upper"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "arm_braid_fore", "wood_limb",
        points=[
            (+0.082, -0.070, 0.415),
            (+0.076, -0.205, 0.422),
            (+0.072, -0.342, 0.436),
        ],
        radii_xy=[(0.016, 0.016), (0.016, 0.016), (0.015, 0.015)],
        segs=6, rect=atlas["arm_braid_fore"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.40,
    )
    # 4 stacked cobalt-blue wrist bangles on outstretched left wrist
    mb.add_loft_tube(
        "bangles_l", "blue_bangle",
        points=[
            (+0.074, -0.275, 0.430),
            (+0.073, -0.304, 0.433),
            (+0.072, -0.333, 0.435),
        ],
        radii_xy=[(0.029, 0.029), (0.030, 0.030), (0.029, 0.029)],
        segs=8, rect=atlas["bangles_l"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.25,
    )
    mb.add_sphere(
        "hand_l", "wood_limb",
        center=(+0.070, -0.362, 0.440), radius=0.020,
        segs=7, rings=4, rect=atlas["hand_l"],
        scale_xyz=(0.95, 1.35, 0.72),
    )
    mb.add_loft_tube(
        "finger_l_0", "wood_limb",
        points=[(+0.068, -0.372, 0.442), (+0.056, -0.418, 0.474)],
        radii_xy=[(0.0085, 0.0085), (0.0055, 0.0055)],
        segs=5, rect=atlas["finger_l_0"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.50,
    )
    mb.add_loft_tube(
        "finger_l_1", "wood_limb",
        points=[(+0.072, -0.376, 0.438), (+0.074, -0.432, 0.456)],
        radii_xy=[(0.0085, 0.0085), (0.0055, 0.0055)],
        segs=5, rect=atlas["finger_l_1"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.50,
    )
    mb.add_loft_tube(
        "finger_l_2", "wood_limb",
        points=[(+0.076, -0.372, 0.432), (+0.088, -0.425, 0.425)],
        radii_xy=[(0.0085, 0.0085), (0.0055, 0.0055)],
        segs=5, rect=atlas["finger_l_2"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.50,
    )

    mb.add_loft_tube(
        "arm_hook_upper", "wood_limb",
        points=[
            (-0.068, +0.145, 0.440),
            (-0.098, +0.150, 0.362),
            (-0.102, +0.132, 0.288),
        ],
        radii_xy=[(0.020, 0.020), (0.017, 0.017), (0.016, 0.016)],
        segs=6, rect=atlas["arm_hook_upper"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "arm_hook_fore", "wood_limb",
        points=[
            (-0.100, +0.130, 0.292),
            (-0.074, +0.050, 0.360),
            (-0.032, -0.025, 0.430),
        ],
        radii_xy=[(0.016, 0.016), (0.016, 0.016), (0.015, 0.015)],
        segs=6, rect=atlas["arm_hook_fore"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "bangles_r", "blue_bangle",
        points=[
            (-0.064, +0.028, 0.379),
            (-0.050, +0.005, 0.400),
            (-0.038, -0.015, 0.419),
        ],
        radii_xy=[(0.029, 0.029), (0.030, 0.030), (0.029, 0.029)],
        segs=8, rect=atlas["bangles_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.25,
    )
    mb.add_sphere(
        "hand_r", "wood_limb",
        center=(-0.024, -0.038, 0.440), radius=0.022,
        segs=7, rings=4, rect=atlas["hand_r"],
        scale_xyz=(0.95, 1.15, 1.05),
    )
    # Tiny green handle stem extending solidly INTO the middle arch of the ivory crescent hook (contact_components == 1!)
    mb.add_loft_tube(
        "hook_stem", "green_vine",
        points=[
            (-0.024, -0.034, 0.436),
            (-0.014, -0.078, 0.496),
        ],
        radii_xy=[(0.0080, 0.0080), (0.0075, 0.0075)],
        segs=5, rect=atlas["hook_stem"], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.45,
    )
    mb.add_loft_tube(
        "hook_crescent", "ivory_hook",
        points=[
            (-0.015, -0.048, 0.486),
            (-0.014, -0.078, 0.498),
            (-0.012, -0.104, 0.482),
            (-0.010, -0.106, 0.460),
        ],
        radii_xy=[(0.0075, 0.0075), (0.0135, 0.0120), (0.0125, 0.0110), (0.0065, 0.0065)],
        segs=6, rect=atlas["hook_crescent"], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.45,
    )

    # -----------------------------------------------------------------------
    # 6. VIBRANT SPRING-GREEN THORNY VINES, 3-STRAND BRAIDED PLAIT & 4 PLUMP BUDS!
    # -----------------------------------------------------------------------
    stem1_pts = [
        (-0.016, +0.305, 0.440),
        (-0.028, +0.395, 0.540),
        (-0.022, +0.438, 0.655),
        (-0.012, +0.402, 0.745),
    ]
    mb.add_loft_tube(
        "bud_stem_1", "green_vine",
        points=stem1_pts,
        radii_xy=[(0.014, 0.014), (0.013, 0.013), (0.011, 0.011), (0.009, 0.009)],
        segs=5, rect=atlas["bud_stem_1"], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_leaf_bud(
        "bud_back_1", "green_bud",
        base_pt=stem1_pts[-1], tip_dir=(Vector(stem1_pts[-1]) - Vector(stem1_pts[-2])).normalized(),
        length=0.060, radius=0.026, segs=7, rect=atlas["bud_back_1"],
    )

    stem2_pts = [
        (+0.020, +0.300, 0.440),
        (+0.044, +0.420, 0.525),
        (+0.052, +0.478, 0.635),
        (+0.042, +0.452, 0.715),
    ]
    mb.add_loft_tube(
        "bud_stem_2", "green_vine",
        points=stem2_pts,
        radii_xy=[(0.014, 0.014), (0.013, 0.013), (0.011, 0.011), (0.009, 0.009)],
        segs=5, rect=atlas["bud_stem_2"], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_leaf_bud(
        "bud_back_2", "green_bud",
        base_pt=stem2_pts[-1], tip_dir=(Vector(stem2_pts[-1]) - Vector(stem2_pts[-2])).normalized(),
        length=0.058, radius=0.025, segs=7, rect=atlas["bud_back_2"],
    )

    spine_ctrl = [
        Vector((+0.010, +0.285, 0.440)),  # t=0.00 inside terracotta pot
        Vector((+0.042, +0.345, 0.625)),  # t=0.17 soaring arch behind head
        Vector((+0.072, +0.220, 0.720)),  # t=0.33 high arch crest over shoulder/head
        Vector((+0.078, +0.045, 0.608)),  # t=0.50 entering braid zone beside cheek!
        Vector((+0.076, -0.105, 0.515)),  # t=0.67 mid-braid sweeping down
        Vector((+0.072, -0.265, 0.472)),  # t=0.83 heavy plait resting over forearm/wrist
        Vector((+0.068, -0.395, 0.490)),  # t=1.00 lifted gently over cradling left fingers!
    ]

    n_st = 18
    spine_pts = [eval_catmull_rom(spine_ctrl, i / (n_st - 1)) for i in range(n_st)]
    s_frames = []
    for i in range(n_st):
        if i == 0:
            ti = (spine_pts[1] - spine_pts[0]).normalized()
        elif i == n_st - 1:
            ti = (spine_pts[-1] - spine_pts[-2]).normalized()
        else:
            ti = (spine_pts[i + 1] - spine_pts[i - 1]).normalized()
        side = Vector((1.0, 0.0, 0.0))
        side = (side - ti * side.dot(ti)).normalized()
        up = ti.cross(side).normalized()
        s_frames.append((ti, side, up))

    strand_tips = []
    arch_offsets = [
        (-0.022, +0.036),
        (+0.008, +0.000),
        (+0.026, -0.042),
    ]
    for k in range(3):
        pts_k = []
        rads_k = []
        phase_k = k * (2.0 * math.pi / 3.0)
        for i in range(n_st):
            t = i / (n_st - 1)
            base_p = spine_pts[i]
            ti, side, up = s_frames[i]

            w_arch = math.sin(math.pi * min(1.0, t / 0.44)) ** 1.1 if t < 0.44 else 0.0
            if t <= 0.35:
                w_braid = 0.0
            elif t <= 0.46:
                w_braid = (t - 0.35) / 0.11
            elif t <= 0.92:
                w_braid = 1.0
            else:
                w_braid = max(0.25, 1.0 - (t - 0.92) / 0.10)

            ao_s, ao_u = arch_offsets[k]
            omega = 2.0 * math.pi * 3.1 * max(0.0, (t - 0.36) / 0.64) + phase_k
            # Lush chunky 3-strand figure-8 braid weave!
            braid_s = 0.0220 * math.sin(omega)
            braid_u = 0.0155 * math.sin(2.0 * omega)

            off_s = w_arch * ao_s + w_braid * braid_s
            off_u = w_arch * ao_u + w_braid * braid_u
            p_final = base_p + side * off_s + up * off_u
            pts_k.append(p_final)

            # Plump thick lush braided vine strands matching tendril_plait.jpg!
            r_val = 0.0135 + 0.0062 * w_braid - 0.0040 * max(0.0, (t - 0.85) / 0.15)
            rads_k.append((r_val, r_val))

        if k == 0:
            p_ext = pts_k[-1] + Vector((-0.022, -0.068, +0.054))
            pts_k.append(p_ext)
            rads_k.append((0.0095, 0.0095))
            strand_tips.append(("bud_tip_1", p_ext, (p_ext - pts_k[-2]).normalized()))
        elif k == 2:
            p_ext = pts_k[-1] + Vector((+0.026, -0.088, +0.042))
            pts_k.append(p_ext)
            rads_k.append((0.0095, 0.0095))
            strand_tips.append(("bud_tip_2", p_ext, (p_ext - pts_k[-2]).normalized()))

        mb.add_loft_tube(
            f"braid_strand_{k}", "green_vine",
            points=[tuple(p) for p in pts_k],
            radii_xy=rads_k,
            segs=5, rect=atlas[f"braid_strand_{k}"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.40,
        )

        # Add 5 crisp physical silhouette thorns along the upper sweeping vine arch!
        if k == 0:
            thorn_sites = [(3, "thorn_0", Vector((0.0, 0.4, 0.9))), (5, "thorn_1", Vector((0.1, -0.2, 1.0)))]
        elif k == 1:
            thorn_sites = [(4, "thorn_2", Vector((0.2, 0.3, 0.9))), (11, "thorn_3", Vector((0.1, 0.0, 1.0)))]
        else:
            thorn_sites = [(3, "thorn_4", Vector((0.2, 0.5, -0.8)))]
        for st_idx, th_nm, th_dir in thorn_sites:
            bp = pts_k[st_idx]
            td = th_dir.normalized()
            mb.add_loft_tube(
                th_nm, "green_thorn",
                points=[tuple(bp - td * 0.004), tuple(bp + td * 0.024)],
                radii_xy=[(0.0075, 0.0075), (0.0022, 0.0022)],
                segs=4, rect=atlas[th_nm], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.50,
            )

    # Crown the two extended braid tips with plump fresh green leaf-buds!
    for b_nm, b_pt, b_dir in strand_tips:
        mb.add_leaf_bud(
            b_nm, "green_bud",
            base_pt=b_pt, tip_dir=b_dir,
            length=0.056, radius=0.024, segs=7, rect=atlas[b_nm],
        )

    # Normalize to exact contract: Z_min == 0.0, max_extent == 1.0, centered XY!
    mb.normalize_to_contract()

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in mb.verts], [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painting + 6px Gutter Dilation
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, grid_h: int, grid_w: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_h + 1, grid_w + 1), dtype=np.float32)
    g[-1, :] = g[0, :]
    g[:, -1] = g[:, 0]
    ys = np.linspace(0.0, grid_h, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, grid_w, w, endpoint=False, dtype=np.float32)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    fy = ys - y0
    fx = xs - x0
    sy = fy * fy * (3.0 - 2.0 * fy)
    sx = fx * fx * (3.0 - 2.0 * fx)
    v00 = g[y0[:, None], x0[None, :]]
    v10 = g[y0[:, None], x0[None, :] + 1]
    v01 = g[y0[:, None] + 1, x0[None, :]]
    v11 = g[y0[:, None] + 1, x0[None, :] + 1]
    top = v00 * (1.0 - sx[None, :]) + v10 * sx[None, :]
    bot = v01 * (1.0 - sx[None, :]) + v11 * sx[None, :]
    return top * (1.0 - sy[:, None]) + bot * sy[:, None]


def fbm_2d(h: int, w: int, base_freq: int, seed: int, octaves: int = 3) -> np.ndarray:
    out = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    norm = 0.0
    freq = base_freq
    for oc in range(octaves):
        out += amp * value_noise_2d(h, w, max(2, freq), max(2, freq), seed + oc * 131)
        norm += amp
        amp *= 0.5
        freq *= 2
    return out / norm


def dilate_islands(img_arr: np.ndarray, mask: np.ndarray, radius: int) -> np.ndarray:
    out = img_arr.copy()
    filled = mask.copy()
    H, W = mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(radius):
        cur = out.copy()
        cur_f = filled.copy()
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((H, W), dtype=np.float32)
        for dy, dx in shifts:
            src_y0 = max(0, -dy); src_y1 = min(H, H - dy)
            src_x0 = max(0, -dx); src_x1 = min(W, W - dx)
            dst_y0 = max(0, dy);  dst_y1 = min(H, H + dy)
            dst_x0 = max(0, dx);  dst_x1 = min(W, W + dx)
            f_slice = cur_f[src_y0:src_y1, src_x0:src_x1]
            acc[dst_y0:dst_y1, dst_x0:dst_x1] += cur[src_y0:src_y1, src_x0:src_x1] * f_slice[..., None]
            cnt[dst_y0:dst_y1, dst_x0:dst_x1] += f_slice
        newly = (~filled) & (cnt > 0.0)
        if not np.any(newly):
            break
        out[newly] = acc[newly] / cnt[newly, None]
        filled[newly] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), np.array([0.76, 0.58, 0.38], dtype=np.float32))
    orm = np.full((H, W, 3), np.array([1.0, 0.65, 0.0], dtype=np.float32))
    normal = np.full((H, W, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    for idx, (nm, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * W)))
        x1 = min(W, int(math.ceil(rect.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)))
        ch, cw = y1 - y0, x1 - x0
        if ch <= 0 or cw <= 0:
            continue

        lu = np.linspace(0.0, 1.0, cw, dtype=np.float32)[None, :]
        lv = np.linspace(1.0, 0.0, ch, dtype=np.float32)[:, None]  # lv=1 top, lv=0 bottom
        seed = 54800 + idx * 89
        role = rect.role

        if role in ("wood_head", "wood_limb"):
            # Warm honey-tan carved birch/walnut wood grain!
            n_flow = fbm_2d(ch, cw, 5, seed, octaves=3)
            grain_wave = 0.5 + 0.5 * np.sin((lu * 24.0 + 3.2 * n_flow) * 2.0 * math.pi)
            fine_pore = fbm_2d(ch, cw, 28, seed + 19, octaves=2)

            c_hi = np.array([0.85, 0.66, 0.45], dtype=np.float32)
            c_lo = np.array([0.66, 0.47, 0.30], dtype=np.float32)
            t_w = np.clip(0.55 * grain_wave + 0.25 * n_flow + 0.20 * fine_pore, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_w[..., None]) + c_hi[None, None, :] * t_w[..., None]

            ao = np.clip(0.86 + 0.14 * lv, 0.72, 1.0)
            rough = np.clip(0.50 + 0.16 * (1.0 - grain_wave), 0.42, 0.72)
            metal = np.zeros((ch, cw), dtype=np.float32)
            h_map = 0.65 * grain_wave + 0.35 * fine_pore

            if rect.meta.get("face"):
                # Warm caramel tip shading on curved crest (lv > 0.72) + sweet tiny carved smile on front face (lu=0.50)!
                tip_t = np.clip((lv - 0.65) / 0.35, 0.0, 1.0)
                col = col * (1.0 - 0.22 * tip_t[..., None]) + np.array([0.60, 0.40, 0.24])[None, None, :] * (0.22 * tip_t[..., None])
                # Cute curved U-smile right below the almond eyes (lu around 0.50, lv around 0.24)!
                # Note: head_teardrop has 8 stations (0..7), eye line is at station 2 (lv ~ 0.08 + 0.84*(2/7) = 0.32),
                # smile sits just below eyes at lv ~ 0.245!
                dx = (lu - 0.50) / 0.045
                smile_y = 0.232 + 0.022 * (dx * dx)
                dist_sm = np.abs(lv - smile_y) / 0.0085
                smile_m = np.exp(-(dist_sm ** 2)) * (np.abs(dx) <= 1.05).astype(np.float32)
                col = col * (1.0 - 0.86 * smile_m[..., None]) + np.array([0.16, 0.09, 0.05])[None, None, :] * (0.86 * smile_m[..., None])
                h_map -= 0.65 * smile_m
                # Soft rosy-peach cheek blush just beside the smile
                for cx_b in (0.42, 0.58):
                    blush = np.exp(-(((lu - cx_b) / 0.055) ** 2 + ((lv - 0.265) / 0.038) ** 2))
                    col = col * (1.0 - 0.20 * blush[..., None]) + np.array([0.92, 0.56, 0.40])[None, None, :] * (0.20 * blush[..., None])

            nrm = height_to_normal(h_map, strength=1.8)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "chestnut_eye":
            # Glossy dark espresso-chestnut almond eye with warm caramel highlight & crisp specularity!
            n_e = fbm_2d(ch, cw, 6, seed, octaves=2)
            grad = np.clip(1.0 - lv, 0.0, 1.0)
            c_top = np.array([0.14, 0.07, 0.04], dtype=np.float32)
            c_bot = np.array([0.42, 0.22, 0.11], dtype=np.float32)
            col = c_top[None, None, :] * (1.0 - grad[..., None]) + c_bot[None, None, :] * grad[..., None]
            # Crisp warm-white specular catchlight
            catch = np.exp(-(((lu - 0.44) / 0.10) ** 2 + ((lv - 0.62) / 0.10) ** 2))
            col = col * (1.0 - 0.85 * catch[..., None]) + np.array([0.98, 0.94, 0.88])[None, None, :] * (0.85 * catch[..., None])
            ao = np.ones((ch, cw), dtype=np.float32)
            rough = np.full((ch, cw), 0.12, dtype=np.float32)
            metal = np.full((ch, cw), 0.06, dtype=np.float32)
            nrm = height_to_normal(n_e, strength=0.3)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "blue_dress":
            # Soft cornflower-periwinkle felt tunic with 8 vertical petal pleat shadows & crisp V-neck!
            n_felt = fbm_2d(ch, cw, 26, seed, octaves=3)
            n_var = fbm_2d(ch, cw, 6, seed + 13, octaves=2)
            petals = float(rect.meta.get("petals", 8))
            pleat = 0.5 + 0.5 * np.cos(lu * petals * 2.0 * math.pi)

            c_hi = np.array([0.38, 0.56, 0.90], dtype=np.float32)
            c_lo = np.array([0.24, 0.39, 0.72], dtype=np.float32)
            t_d = np.clip(0.45 * pleat + 0.30 * lv + 0.25 * n_var, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_d[..., None]) + c_hi[None, None, :] * t_d[..., None]
            col *= (0.94 + 0.12 * n_felt[..., None])

            # Subtle V-neck cutout painted on front upper chest (lu=0.50, lv=0.72..0.96)
            v_width = np.clip((lv - 0.74) / 0.22, 0.0, 1.0) * 0.075
            in_v = (lv > 0.74) & (np.abs(lu - 0.50) < v_width)
            v_edge = (lv > 0.72) & (np.abs(np.abs(lu - 0.50) - v_width) < 0.014)
            col = np.where(in_v[..., None], np.array([0.78, 0.59, 0.39], dtype=np.float32)[None, None, :], col)
            col = np.where(v_edge[..., None], col * 0.76, col)

            ao = np.clip(0.78 + 0.22 * pleat, 0.60, 1.0)
            rough = np.clip(0.84 + 0.08 * n_felt, 0.78, 0.95)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(0.55 * n_felt + 0.45 * pleat, strength=1.8)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "blue_bangle":
            # 4 stacked glossy cobalt-blue bangles separated by crisp dark grooves!
            rings = float(rect.meta.get("rings", 4))
            ridge = 0.5 + 0.5 * np.sin((lv * rings) * 2.0 * math.pi)
            groove = np.clip((0.28 - ridge) / 0.28, 0.0, 1.0)
            c_hi = np.array([0.30, 0.48, 0.88], dtype=np.float32)
            c_lo = np.array([0.13, 0.24, 0.52], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - ridge[..., None]) + c_hi[None, None, :] * ridge[..., None]
            col *= (1.0 - 0.55 * groove[..., None])
            ao = np.clip(0.60 + 0.40 * ridge, 0.45, 1.0)
            rough = np.clip(0.32 + 0.25 * groove, 0.24, 0.70)
            metal = np.full((ch, cw), 0.12, dtype=np.float32)
            nrm = height_to_normal(ridge, strength=3.4)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "terracotta_pot":
            # Authentic kiln-fired cracked terracotta clay pot (with dark potting soil on top cap!)
            n_clay = fbm_2d(ch, cw, 8, seed, octaves=3)
            n_grit = fbm_2d(ch, cw, 30, seed + 23, octaves=2)
            c_hi = np.array([0.66, 0.37, 0.23], dtype=np.float32)
            c_lo = np.array([0.46, 0.24, 0.15], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_clay[..., None]) + c_hi[None, None, :] * n_clay[..., None]
            col *= (0.93 + 0.14 * n_grit[..., None])

            h_map = 0.55 * n_clay + 0.45 * n_grit
            if rect.meta.get("cracks"):
                # Crisp terracotta hairline clay cracks!
                n_cr1 = fbm_2d(ch, cw, 7, seed + 71, octaves=3)
                n_cr2 = fbm_2d(ch, cw, 9, seed + 113, octaves=3)
                crack1 = np.exp(-(((n_cr1 - 0.50) / 0.016) ** 2))
                crack2 = np.exp(-(((n_cr2 - 0.52) / 0.014) ** 2))
                cracks = np.clip(crack1 + crack2, 0.0, 1.0)
                col *= (1.0 - 0.52 * cracks[..., None])
                h_map -= 0.75 * cracks
                # Dark potting soil inside the very top cap (lv > 0.90)
                soil_m = np.clip((lv - 0.90) / 0.04, 0.0, 1.0)
                col = col * (1.0 - soil_m[..., None]) + np.array([0.18, 0.12, 0.08])[None, None, :] * soil_m[..., None]

            ao = np.clip(0.80 + 0.20 * lv, 0.62, 1.0)
            rough = np.clip(0.82 + 0.10 * n_grit, 0.74, 0.95)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(h_map, strength=2.6)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "leather_strap":
            n_l = fbm_2d(ch, cw, 16, seed, octaves=3)
            c_hi = np.array([0.42, 0.26, 0.16], dtype=np.float32)
            c_lo = np.array([0.26, 0.15, 0.09], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_l[..., None]) + c_hi[None, None, :] * n_l[..., None]
            # Subtle lighter stitched edge line
            edge = np.exp(-(((lu - 0.14) / 0.04) ** 2)) + np.exp(-(((lu - 0.86) / 0.04) ** 2))
            col = col * (1.0 - 0.25 * edge[..., None]) + np.array([0.58, 0.40, 0.26])[None, None, :] * (0.25 * edge[..., None])
            ao = np.full((ch, cw), 0.90, dtype=np.float32)
            rough = np.clip(0.60 + 0.16 * n_l, 0.48, 0.80)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(n_l, strength=1.8)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role in ("green_vine", "green_bud", "green_thorn"):
            # Vibrant luminous spring-green botanical stems, braided vines & layered rose-buds!
            bright = float(rect.meta.get("bright", 1.0))
            n_v = fbm_2d(ch, cw, 10, seed, octaves=3)
            fib = 0.5 + 0.5 * np.sin((lu * 18.0 + 1.5 * n_v) * 2.0 * math.pi)

            if role == "green_bud":
                # Layered tulip/rose leaf-bud petals brightening to sunny lime-chartreuse at the pointed tip!
                pet_sep = 0.5 + 0.5 * np.cos(lu * 5.0 * 2.0 * math.pi)
                c_base = np.array([0.28, 0.54, 0.09], dtype=np.float32)
                c_mid  = np.array([0.52, 0.78, 0.16], dtype=np.float32)
                c_tip  = np.array([0.78, 0.92, 0.28], dtype=np.float32)
                col = c_base[None, None, :] * (1.0 - lv[..., None]) + c_mid[None, None, :] * lv[..., None]
                tip_m = np.clip((lv - 0.50) * 2.0, 0.0, 1.0)
                col = col * (1.0 - 0.65 * tip_m[..., None]) + c_tip[None, None, :] * (0.65 * tip_m[..., None])
                col = col * (0.86 + 0.22 * pet_sep[..., None])
                h_map = 0.65 * pet_sep + 0.35 * n_v
            elif role == "green_thorn":
                c_base = np.array([0.42, 0.68, 0.12], dtype=np.float32)
                c_tip  = np.array([0.84, 0.92, 0.36], dtype=np.float32)
                col = c_base[None, None, :] * (1.0 - lv[..., None]) + c_tip[None, None, :] * lv[..., None]
                h_map = n_v
            else:
                c_lo = np.array([0.24, 0.48, 0.08], dtype=np.float32) * bright
                c_hi = np.array([0.54, 0.80, 0.16], dtype=np.float32) * bright
                t_g = np.clip(0.55 * fib + 0.45 * n_v, 0.0, 1.0)
                col = c_lo[None, None, :] * (1.0 - t_g[..., None]) + c_hi[None, None, :] * t_g[..., None]
                # Bright sunny lime edge highlight along upper vine ridge
                col *= (0.90 + 0.20 * lv[..., None])
                h_map = 0.70 * fib + 0.30 * n_v

            ao = np.clip(0.84 + 0.16 * lv, 0.68, 1.0)
            rough = np.clip(0.44 + 0.14 * (1.0 - n_v), 0.36, 0.66)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(h_map, strength=2.2)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "ivory_hook":
            n_iv = fbm_2d(ch, cw, 10, seed, octaves=2)
            c_hi = np.array([0.94, 0.90, 0.78], dtype=np.float32)
            c_lo = np.array([0.80, 0.74, 0.60], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_iv[..., None]) + c_hi[None, None, :] * n_iv[..., None]
            ao = np.full((ch, cw), 0.95, dtype=np.float32)
            rough = np.full((ch, cw), 0.36, dtype=np.float32)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(n_iv, strength=0.8)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        else:
            raise ValueError(f"Unknown role: {role}")

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        normal[y0:y1, x0:x1] = np.clip(nrm, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    albedo = dilate_islands(albedo, mask, BLEED_PX)
    orm = dilate_islands(orm, mask, BLEED_PX)
    normal = dilate_islands(normal, mask, BLEED_PX)
    emissive = dilate_islands(emissive, mask, BLEED_PX)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_u8(arr: np.ndarray, path: Path):
        u8 = np.clip(np.rint(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_u8(albedo, albedo_path)
    save_u8(orm, orm_path)
    save_u8(normal, normal_path)
    save_u8(emissive, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material Builder (`M_TendrilPlait`)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    bsdf.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(path: Path, colorspace: str, loc: tuple[int, int]):
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.location = loc
        return node

    t_alb = load_tex(albedo_path, "sRGB", (-420, 320))
    t_orm = load_tex(orm_path, "Non-Color", (-420, 40))
    t_nrm = load_tex(normal_path, "Non-Color", (-420, -240))
    t_emi = load_tex(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-140, 40)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    ao_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = ao_grp
    ao_node.location = (180, -380)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -240)
    nrm_map.inputs["Strength"].default_value = 1.0
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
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


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    y = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    u8 = np.clip(np.rint(y), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles(w: int, h: int, samples: int = 24):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.2159, 0.2159, 0.2159, 1.0)
    bg.inputs[1].default_value = 0.90


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(name: str, loc, target, energy: float, size: float, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.42)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -1.75, 2.00), t, 175.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.85, 1.35), t, 125.0, 1.8, (0.96, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.10, 1.85), t, 145.0, 1.6, (0.98, 1.0, 0.95))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.35), t, 110.0, 1.5, (0.98, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="tendril_plait_proof_"))
    try:
        ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, 0.42))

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

        # Matched 3/4 Left-Front matching tendril_plait.jpg!
        im_3q = render_view("matched_3q", (-1.45, -0.45, 0.48), (0.0, 0.0, 0.42), lens=50.0)
        # Front (-Y) straight-on view into almond eyes, smile, V-neck blue dress & braided vine!
        im_front = render_view("front", (0.0, -1.55, 0.46), (0.0, 0.0, 0.42), lens=50.0)
        # Side/Back 3/4 (+X / +Y) showcasing cracked terracotta pot, leather straps, rear buds & braid arch!
        im_back_3q = render_view("side_back", (1.20, 0.98, 0.56), (0.0, 0.0, 0.42), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 7,001t | RIGHT: New) at max_m = 0.399m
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

        SHELF_Z = 0.72
        SHELF_SCALE = ORIG_MAX_M  # exact 0.399m world scale!
        X_SEP = 0.30
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        orig_obj.rotation_euler = (0.0, 0.0, math.radians(-58.0))
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)
        new_obj.rotation_euler = (0.0, 0.0, math.radians(-58.0))

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.4, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.64), (2.4, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.48, SHELF_Z + 0.30), (2.4, 0.05, 0.68), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.18))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.18), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 30, 18), outline=(124, 210, 56))
                draw.text((x0 + 7, y0 + 3), txt, fill=(244, 252, 240), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (tendril_plait.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4 (Left-Front)", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Face & Braid)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4 (Pot & Arch)", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (16, 22, 16))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(22, 36, 22))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(124, 212, 54), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(246, 254, 242),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(206, 232, 196),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (76, 154, 34), 1),
            ("GRAYSCALE (Rec.709)", (58, 64, 58), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 254, 244, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(26, 40, 26))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(240, 250, 236), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(104, 178, 52), width=1)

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

    print(f"[1/6] Building {MODEL_ID} carved-wood botanical sprite & 3-strand braided vine mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_tendril_plait_mesh()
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
        "shells": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU, Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"      Saved: {proof_path} ({proof_path.stat().st_size:,} bytes)")
    print("DONE!")


if __name__ == "__main__":
    main()
