#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Tithe Magnate (`tithe_magnate`, Gallery #588, Guild)

Rotund, gleeful, pear-shaped deep forest-green reptilian/amphibian magnate with thick squat
3-toed clawed feet grounded flat at Z=0, a huge round belly wrapped in a heavy rust-brown
cummerbund sash with a hanging central loincloth drape and 4 suspended worn pewter-silver metal
tithe-tags on dark cord loops, and a dramatic cream-parchment high-collared billowing cloak with
flared wing collar, layered draped shoulder mantles, and wide pleated cape skirts. His slender
green arms wear dark-brown stitched leather wrist bracers: his left hand (+X) strokes his wide
toothy grinning chin beneath manic yellow eyes and a lolling pink tongue, while his raised right
clawed hand (-X) pinches a blazing electric-cyan orb along a luminous arcane energy arc linking
5 glowing rainbow magic orbs (Red, Cyan, Golden-Yellow, Neon-Green, Violet-Purple).

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `tithe_magnate`:
  - Target budget: ~1,600–2,300 tris (~57–70% reduction vs 5,332 raw tris in `scenery/station.glb`!)
  - 1 OPAQUE PBR material (`M_TitheMagnate`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "tithe_magnate"
  - Extras: {"model": "tithe_magnate", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tithe_magnate"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tithe_magnate.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tithe_magnate"
ASSET_NAME = "tithe_magnate"
DISPLAY_NAME = "Tithe Magnate"
GALLERY_ID = 588
COLLECTION = "Guild"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TitheMagnate"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5332
ORIG_MAX_M = 0.997
ORIG_DIMS_BLENDER = [1.0, 0.5320, 0.9615]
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
        assert ru1 > ru0 + 0.009 and rv1 > rv0 + 0.009, f"Cell too small for {nm}"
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

    def add_box(
        self,
        name: str,
        role: str,
        center,
        size_xyz,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = False,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = 0.5 * size_xyz[0], 0.5 * size_xyz[1], 0.5 * size_xyz[2]
        raw = [
            Vector((-hx, -hy, -hz)), Vector((+hx, -hy, -hz)),
            Vector((+hx, +hy, -hz)), Vector((-hx, +hy, -hz)),
            Vector((-hx, -hy, +hz)), Vector((+hx, -hy, +hz)),
            Vector((+hx, +hy, +hz)), Vector((-hx, +hy, +hz)),
        ]
        verts = [c + (R @ p) for p in raw]
        # Front (-Y) face mapped to generous [0.04..0.48, 0.14..0.96] for crisp tithe-tag artwork!
        face_quads = [
            ((0, 1, 5, 4), (0.04, 0.14, 0.48, 0.96)),
            ((2, 3, 7, 6), (0.52, 0.14, 0.96, 0.96)),
            ((3, 0, 4, 7), (0.04, 0.04, 0.30, 0.11)),
            ((1, 2, 6, 5), (0.34, 0.04, 0.60, 0.11)),
            ((4, 5, 6, 7), (0.64, 0.04, 0.80, 0.11)),
            ((3, 2, 1, 0), (0.82, 0.04, 0.96, 0.11)),
        ]
        tris, uvs = [], []
        for (a, b, cc, d), (u0, v0, u1, v1) in face_quads:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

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
        flatten_bottom: float | None = None,
    ):
        """Watertight UV sphere with equator (lu=0.50, lv=0.50) facing straight -Y!"""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if flatten_bottom is not None and q.z < flatten_bottom:
                q.z = flatten_bottom
            return c + (R @ q)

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

        tris, uvs, sm_list = [], [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))
            sm_list.append(smooth)

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb))); sm_list.append(smooth)
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va))); sm_list.append(smooth)

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        bot_sm = False if flatten_bottom is not None else smooth
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))
            sm_list.append(bot_sm)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_list)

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
        cap_len_frac: float = 0.35,
        power: float = 1.0,
        ring_angle_offset: float = 0.0,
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
                th = ring_angle_offset + 2.0 * math.pi * (s / segs)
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

    def add_cloth_slab(
        self,
        name: str,
        role: str,
        grid_pts: list[list[Vector]],
        thickness: float,
        rect: AtlasRect,
        outward_hint,
        smooth: bool = True,
    ):
        """
        Watertight double-sided cloth slab built from an (nv x nu) surface grid.
        outward_hint may be a Vector OR a callable fn(p: Vector) -> Vector so wrapped capes
        and flared collars compute smooth radial outward normals with zero flips!
        Outer sheet maps into U=[0.03..0.47], inner lining sheet maps into U=[0.53..0.97].
        """
        nv = len(grid_pts)
        nu = len(grid_pts[0])
        assert nv >= 2 and nu >= 2

        normals = [[Vector((0.0, 0.0, 0.0)) for _ in range(nu)] for _ in range(nv)]
        for iv in range(nv):
            for iu in range(nu):
                p = grid_pts[iv][iu]
                hint = outward_hint(p) if callable(outward_hint) else outward_hint
                du = grid_pts[iv][min(nu - 1, iu + 1)] - grid_pts[iv][max(0, iu - 1)]
                dv = grid_pts[min(nv - 1, iv + 1)][iu] - grid_pts[max(0, iv - 1)][iu]
                n = du.cross(dv)
                if n.length < 1e-8:
                    n = hint.normalized()
                else:
                    n.normalize()
                if n.dot(hint) < 0.0:
                    n = -n
                normals[iv][iu] = n

        verts = []
        front_idx = [[0] * nu for _ in range(nv)]
        back_idx = [[0] * nu for _ in range(nv)]
        half_t = 0.5 * thickness
        for iv in range(nv):
            for iu in range(nu):
                p = grid_pts[iv][iu]
                n = normals[iv][iu]
                front_idx[iv][iu] = len(verts)
                verts.append(p + n * half_t)
                back_idx[iv][iu] = len(verts)
                verts.append(p - n * half_t)

        tris, uvs, sm = [], [], []
        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            for iu in range(nu - 1):
                uf0 = 0.03 + 0.44 * (iu / (nu - 1))
                uf1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
                ub0 = 0.53 + 0.44 * (iu / (nu - 1))
                ub1 = 0.53 + 0.44 * ((iu + 1) / (nu - 1))

                a, b, c, d = front_idx[iv][iu], front_idx[iv][iu + 1], front_idx[iv + 1][iu + 1], front_idx[iv + 1][iu]
                tris.append((a, b, c)); uvs.append(((uf0, v0), (uf1, v0), (uf1, v1))); sm.append(smooth)
                tris.append((a, c, d)); uvs.append(((uf0, v0), (uf1, v1), (uf0, v1))); sm.append(smooth)

                a2, b2, c2, d2 = back_idx[iv][iu], back_idx[iv][iu + 1], back_idx[iv + 1][iu + 1], back_idx[iv + 1][iu]
                tris.append((a2, c2, b2)); uvs.append(((ub0, v0), (ub1, v1), (ub1, v0))); sm.append(smooth)
                tris.append((a2, d2, c2)); uvs.append(((ub0, v0), (ub0, v1), (ub1, v1))); sm.append(smooth)

        # Stitch 4 perimeter rims (flat-shaded crisp cloth hems)
        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[0][iu], back_idx[0][iu], back_idx[0][iu + 1], front_idx[0][iu + 1]
            tris.append((a, b, c)); uvs.append(((u0, 0.04), (u0, 0.02), (u1, 0.02))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.04), (u1, 0.02), (u1, 0.04))); sm.append(False)

        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[nv - 1][iu], front_idx[nv - 1][iu + 1], back_idx[nv - 1][iu + 1], back_idx[nv - 1][iu]
            tris.append((a, b, c)); uvs.append(((u0, 0.96), (u1, 0.96), (u1, 0.98))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.96), (u1, 0.98), (u0, 0.98))); sm.append(False)

        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][0], front_idx[iv + 1][0], back_idx[iv + 1][0], back_idx[iv][0]
            tris.append((a, b, c)); uvs.append(((0.03, v0), (0.03, v1), (0.015, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.03, v0), (0.015, v1), (0.015, v0))); sm.append(False)

        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][nu - 1], back_idx[iv][nu - 1], back_idx[iv + 1][nu - 1], front_idx[iv + 1][nu - 1]
            tris.append((a, b, c)); uvs.append(((0.47, v0), (0.485, v0), (0.485, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.47, v0), (0.485, v1), (0.47, v1))); sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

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
    Partition [0, 1] x [0, 1] into 5 clean non-overlapping semantic zones giving ALL 51 shells
    their own dedicated UV island with >=13.9px gutters (pad=0.0068) for 6px dilation -> ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A1: Hero Torso, Neck, Face, Eyes, Tongue & Thighs (4x2 = 8 large slots)
    atlas.update(build_grid_rects([
        ("belly_torso", "skin_belly",  {}),
        ("neck",        "skin_neck",   {}),
        ("head_skull",  "face_grin",   {}),
        ("eye_r",       "yellow_eye",  {"side": -1}),
        ("eye_l",       "yellow_eye",  {"side": +1}),
        ("tongue",      "pink_tongue", {}),
        ("thigh_r",     "skin_legs",   {}),
        ("thigh_l",     "skin_legs",   {}),
    ], cols=4, rows=2, u0=0.00, v0=0.68, u1=0.50, v1=1.00, pad=0.0068))

    # Zone A2: Brow, Feet, 6 Claws, 4 Arm Segments, 2 Palms & 6 Fingers (6x4 = 24 slots, 21 used)
    atlas.update(build_grid_rects([
        ("brow_l",         "skin_neck", {}),
        ("foot_r",         "skin_legs", {}),
        ("foot_l",         "skin_legs", {}),
        ("claw_r0",        "claws",     {}),
        ("claw_r1",        "claws",     {}),
        ("claw_r2",        "claws",     {}),
        ("claw_l0",        "claws",     {}),
        ("claw_l1",        "claws",     {}),
        ("claw_l2",        "claws",     {}),
        ("upper_arm_r",    "skin_arms", {}),
        ("forearm_r",      "skin_arms", {}),
        ("hand_r_palm",    "skin_arms", {}),
        ("finger_r_thumb", "skin_arms", {}),
        ("finger_r_index", "skin_arms", {}),
        ("finger_r_mid",   "skin_arms", {}),
        ("upper_arm_l",    "skin_arms", {}),
        ("forearm_l",      "skin_arms", {}),
        ("hand_l_palm",    "skin_arms", {}),
        ("finger_l0",      "skin_arms", {}),
        ("finger_l1",      "skin_arms", {}),
        ("finger_l2",      "skin_arms", {}),
    ], cols=6, rows=4, u0=0.00, v0=0.36, u1=0.50, v1=0.68, pad=0.0068))

    # Zone B: Cream-Parchment Cloak, Wing Collar & Shoulder Mantles (2x2 huge slots)
    atlas.update(build_grid_rects([
        ("cloak_cape",   "cloak_cape",   {}),
        ("cloak_collar", "cloak_collar", {}),
        ("mantle_r",     "cloak_mantle", {"side": -1}),
        ("mantle_l",     "cloak_mantle", {"side": +1}),
    ], cols=2, rows=2, u0=0.50, v0=0.50, u1=1.00, v1=1.00, pad=0.0072))

    # Zone C: Rust-Brown Sash, Drape, 2 Leather Bracers, 4 Pewter Tags & 4 Cords (4x3 = 12 slots)
    atlas.update(build_grid_rects([
        ("waist_sash",  "rust_sash",    {}),
        ("sash_drape",  "rust_drape",   {}),
        ("bracer_r",    "leather_cuff", {"side": -1}),
        ("bracer_l",    "leather_cuff", {"side": +1}),
        ("tithe_tag_0", "pewter_tag",   {}),
        ("tithe_tag_1", "pewter_tag",   {}),
        ("tithe_tag_2", "pewter_tag",   {}),
        ("tithe_tag_3", "pewter_tag",   {}),
        ("tag_cord_0",  "dark_cord",    {}),
        ("tag_cord_1",  "dark_cord",    {}),
        ("tag_cord_2",  "dark_cord",    {}),
        ("tag_cord_3",  "dark_cord",    {}),
    ], cols=4, rows=3, u0=0.00, v0=0.00, u1=0.50, v1=0.36, pad=0.0068))

    # Zone D: 5 Glowing Rainbow Magic Orbs + Connecting Arcane Arc (3x2 generous slots)
    atlas.update(build_grid_rects([
        ("orb_red",    "magic_orb", {"color": "red"}),
        ("orb_cyan",   "magic_orb", {"color": "cyan"}),
        ("orb_yellow", "magic_orb", {"color": "yellow"}),
        ("orb_green",  "magic_orb", {"color": "green"}),
        ("orb_violet", "magic_orb", {"color": "violet"}),
        ("magic_arc",  "magic_arc", {}),
    ], cols=3, rows=2, u0=0.50, v0=0.00, u1=1.00, v1=0.50, pad=0.0072))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Tithe Magnate (~2,150 tris, Single Outward Assembly!)
# ---------------------------------------------------------------------------
def build_tithe_magnate_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. ROTUND PEAR-SHAPED FOREST-GREEN TORSO & FURROWED NECK
    # =========================================================================
    mb.add_loft_tube(
        "belly_torso",
        "skin_belly",
        points=[
            (0.000,  0.015, 0.215),
            (0.000, -0.020, 0.300),
            (0.000, -0.042, 0.395),
            (0.000, -0.032, 0.485),
            (0.002, -0.008, 0.565),
            (0.012,  0.006, 0.635),
        ],
        radii_xy=[
            (0.165, 0.145),
            (0.242, 0.195),
            (0.252, 0.205),
            (0.210, 0.175),
            (0.148, 0.125),
            (0.088, 0.080),
        ],
        segs=12,
        rect=atlas["belly_torso"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )

    mb.add_loft_tube(
        "neck",
        "skin_neck",
        points=[
            (0.010,  0.005, 0.605),
            (0.025, -0.008, 0.672),
            (0.042, -0.020, 0.738),
            (0.052, -0.028, 0.785),
        ],
        radii_xy=[
            (0.095, 0.085),
            (0.072, 0.068),
            (0.058, 0.056),
            (0.050, 0.050),
        ],
        segs=8,
        rect=atlas["neck"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )

    # =========================================================================
    # 2. EXPRESSIVE AMPHIBIAN HEAD, MANIC YELLOW EYES, BROW & PINK TONGUE
    # =========================================================================
    head_c = (0.056, -0.042, 0.802)
    mb.add_sphere(
        "head_skull",
        "face_grin",
        center=head_c,
        radius=0.082,
        segs=10,
        rings=6,
        rect=atlas["head_skull"],
        scale_xyz=(1.16, 0.98, 0.78),
        rot_euler=(0.14, -0.10, -0.06),
        smooth=True,
    )

    # Two bulging manic yellow eyes perched boldly atop the snout!
    mb.add_sphere(
        "eye_r",
        "yellow_eye",
        center=(0.030, -0.095, 0.846),
        radius=0.025,
        segs=8,
        rings=3,
        rect=atlas["eye_r"],
        scale_xyz=(0.98, 0.90, 1.04),
        rot_euler=(0.05, 0.0, 0.10),
        smooth=True,
    )
    mb.add_sphere(
        "eye_l",
        "yellow_eye",
        center=(0.084, -0.092, 0.850),
        radius=0.028,
        segs=8,
        rings=3,
        rect=atlas["eye_l"],
        scale_xyz=(1.02, 0.92, 1.06),
        rot_euler=(0.05, 0.0, -0.10),
        smooth=True,
    )

    # Cheeky raised green brow ridge curving over his left (+X) eye
    mb.add_loft_tube(
        "brow_l",
        "skin_neck",
        points=[
            (0.058, -0.088, 0.868),
            (0.084, -0.094, 0.880),
            (0.110, -0.080, 0.865),
        ],
        radii_xy=[0.011, 0.014, 0.011],
        segs=4,
        rect=atlas["brow_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.35,
    )

    # Iconic bright pink curled tongue lolling playfully out of the +X corner of his grin!
    mb.add_loft_tube(
        "tongue",
        "pink_tongue",
        points=[
            (0.050, -0.088, 0.784),
            (0.078, -0.114, 0.788),
            (0.104, -0.112, 0.802),
            (0.116, -0.104, 0.814),
        ],
        radii_xy=[
            (0.016, 0.010),
            (0.017, 0.010),
            (0.013, 0.008),
            (0.007, 0.005),
        ],
        segs=5,
        rect=atlas["tongue"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.40,
    )

    # =========================================================================
    # 3. CHUNKY SQUAT REPTILIAN LEGS, GROUNDED FEET & 6 SPLAYED TOE CLAWS
    # =========================================================================
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        mb.add_loft_tube(
            f"thigh_{sfx}",
            "skin_legs",
            points=[
                (side * 0.135,  0.002, 0.305),
                (side * 0.210, -0.032, 0.235),
                (side * 0.218, -0.022, 0.145),
                (side * 0.195, -0.005, 0.055),
            ],
            radii_xy=[
                (0.112, 0.105),
                (0.110, 0.102),
                (0.078, 0.075),
                (0.052, 0.054),
            ],
            segs=8,
            rect=atlas[f"thigh_{sfx}"],
            up_hint=(0.0, -1.0, 0.0),
            smooth=True,
            cap_len_frac=0.25,
        )

        mb.add_sphere(
            f"foot_{sfx}",
            "skin_legs",
            center=(side * 0.200, -0.032, 0.034),
            radius=0.068,
            segs=8,
            rings=3,
            rect=atlas[f"foot_{sfx}"],
            scale_xyz=(1.08, 1.24, 0.62),
            rot_euler=(0.0, 0.0, side * -0.22),
            smooth=True,
            flatten_bottom=-0.034,  # flat bottom right at Z == 0.000!
        )

        for ci, (ang_off, c_len) in enumerate([(-0.42, 0.064), (0.00, 0.074), (+0.42, 0.060)]):
            ang = side * 0.24 + ang_off
            dx = math.sin(ang)
            dy = -math.cos(ang)
            base_pt = (side * 0.200 + dx * 0.048, -0.032 + dy * 0.056, 0.022)
            tip_pt = (base_pt[0] + dx * (c_len * 0.72), base_pt[1] + dy * (c_len * 0.72), 0.014)
            mb.add_loft_tube(
                f"claw_{sfx}{ci}",
                "claws",
                points=[base_pt, tip_pt],
                radii_xy=[(0.020, 0.017), (0.010, 0.008)],
                segs=5,
                rect=atlas[f"claw_{sfx}{ci}"],
                up_hint=(0.0, 0.0, 1.0),
                smooth=True,
                cap_len_frac=0.95,
            )

    # =========================================================================
    # 4. RUST-BROWN WRAPPED WAIST SASH, HANGING DRAPE & 4 PEWTER TITHE-TAGS
    # =========================================================================
    mb.add_loft_tube(
        "waist_sash",
        "rust_sash",
        points=[
            (0.008, -0.034, 0.305),
            (0.002, -0.052, 0.375),
            (-0.004, -0.046, 0.445),
            (-0.008, -0.034, 0.495),
        ],
        radii_xy=[
            (0.244, 0.194),
            (0.268, 0.214),
            (0.258, 0.204),
            (0.226, 0.178),
        ],
        segs=12,
        rect=atlas["waist_sash"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.14,
    )

    # Thick pleated rust-brown central hanging cloth loincloth/drape (asymmetric folded hem!)
    drape_grid: list[list[Vector]] = []
    nv_d, nu_d = 3, 5
    for iv in range(nv_d):
        tv = iv / (nv_d - 1)  # 0 = bottom hem, 1 = top tuck inside sash
        z = 0.072 + tv * 0.268
        half_w = 0.102 - tv * 0.032
        y_base = -0.185 - tv * 0.038
        row = []
        for iu in range(nu_d):
            tu = iu / (nu_d - 1)
            x = 0.022 + (tu - 0.5) * 2.0 * half_w
            pleat = 0.022 * math.cos(tu * 2.0 * math.pi * 2.0) * (1.0 - 0.35 * tv)
            # Iconic diagonal layered lower hem matching tithe_magnate.jpg
            z_hem = z - 0.032 * (1.0 - tv) * (1.0 - abs(2.0 * tu - 1.10))
            row.append(Vector((x, y_base + pleat, z_hem)))
        drape_grid.append(row)

    mb.add_cloth_slab(
        "sash_drape",
        "rust_drape",
        drape_grid,
        thickness=0.022,
        rect=atlas["sash_drape"],
        outward_hint=Vector((0.0, -1.0, 0.0)),
        smooth=True,
    )

    # 4 iconic rectangular worn pewter/silver metal tithe-tags hung by dark cord loops!
    tag_specs = [
        (-0.178, 0.415, -0.58, -0.12, -0.10),
        (-0.062, 0.402, -0.20, -0.10, -0.05),
        (+0.062, 0.382, +0.20, -0.10, +0.04),
        (+0.175, 0.358, +0.58, -0.12, +0.08),
    ]
    for ti, (tx, tz, tyaw, ttx, tty) in enumerate(tag_specs):
        frac = min(0.95, abs(tx) / 0.266)
        surf_y = -0.050 - 0.214 * math.sqrt(max(0.05, 1.0 - frac * frac))
        tag_center = Vector((tx, surf_y - 0.006, tz))
        mb.add_box(
            f"tithe_tag_{ti}",
            "pewter_tag",
            center=tag_center,
            size_xyz=(0.052, 0.015, 0.082),
            rect=atlas[f"tithe_tag_{ti}"],
            rot_euler=(ttx, tty, tyaw),
            smooth=False,
        )
        R_tag = Euler((ttx, tty, tyaw), "XYZ").to_matrix()
        p_in_top = tag_center + R_tag @ Vector((0.0, 0.028, 0.066))
        p_out_mid = tag_center + R_tag @ Vector((0.0, -0.014, 0.052))
        p_pin = tag_center + R_tag @ Vector((0.0, 0.002, 0.030))
        mb.add_loft_tube(
            f"tag_cord_{ti}",
            "dark_cord",
            points=[tuple(p_in_top), tuple(p_out_mid), tuple(p_pin)],
            radii_xy=[0.0075, 0.0070, 0.0075],
            segs=4,
            rect=atlas[f"tag_cord_{ti}"],
            up_hint=(1.0, 0.0, 0.0),
            smooth=True,
            cap_len_frac=0.30,
        )

    # =========================================================================
    # 5. DRAMATIC WARM-PARCHMENT HIGH-COLLARED BILLOWING CLOAK & MANTLES
    # =========================================================================
    # 5A. Wide billowing deeply-pleated back & side cape!
    cape_nv, cape_nu = 4, 11
    cape_grid: list[list[Vector]] = []
    for iv in range(cape_nv):
        tv = iv / (cape_nv - 1)  # 0 = wide bottom hem, 1 = shoulder/neck attachment
        z_base = 0.080 + tv * 0.535
        rx = 0.475 - tv * 0.295
        ry = 0.245 - tv * 0.130
        row = []
        for iu in range(cape_nu):
            tu = iu / (cape_nu - 1)
            th = -0.15 * math.pi + tu * (1.30 * math.pi)
            # Bold dramatic billowing radial pleats across the back and side wings!
            pleat_amp = 0.052 * (1.0 - 0.74 * tv)
            pleat = pleat_amp * math.cos(tu * math.pi * 6.0)
            x = (rx + pleat) * math.cos(th)
            y = 0.038 + (ry + pleat * 0.90) * math.sin(th)
            z = z_base + (1.0 - tv) * (0.025 * math.cos(tu * math.pi * 2.0) + 0.016 * math.cos(tu * math.pi * 6.0))
            row.append(Vector((x, y, z)))
        cape_grid.append(row)

    mb.add_cloth_slab(
        "cloak_cape",
        "cloak_cape",
        cape_grid,
        thickness=0.022,
        rect=atlas["cloak_cape"],
        outward_hint=lambda p: Vector((p.x, p.y - 0.01, 0.08)).normalized(),
        smooth=True,
    )

    # 5B. Tall sculpted Gothic flared Dracula wing collar curving gracefully outward!
    col_nv, col_nu = 3, 8
    collar_grid: list[list[Vector]] = []
    for iv in range(col_nv):
        tv = iv / (col_nv - 1)
        z_base = 0.595 + tv * 0.155
        # Exponential trumpet flare so the collar curves organically instead of stiff straight planes!
        flare = tv ** 1.35
        rx = 0.105 + flare * 0.105
        ry = 0.088 + flare * 0.080
        row = []
        for iu in range(col_nu):
            tu = iu / (col_nu - 1)
            th = -0.12 * math.pi + tu * (1.24 * math.pi)
            wing_peak = tv * 0.044 * (abs(2.0 * tu - 1.0) ** 1.45)
            x = 0.015 + rx * math.cos(th)
            y = 0.012 + ry * math.sin(th)
            z = z_base + wing_peak
            row.append(Vector((x, y, z)))
        collar_grid.append(row)

    mb.add_cloth_slab(
        "cloak_collar",
        "cloak_collar",
        collar_grid,
        thickness=0.016,
        rect=atlas["cloak_collar"],
        outward_hint=lambda p: Vector((p.x - 0.015, p.y - 0.012, -0.18)).normalized(),
        smooth=True,
    )

    # 5C. Seamless Draped Shoulder Mantles curving cleanly over shoulders into the back cape!
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        m_nv, m_nu = 3, 5
        m_grid: list[list[Vector]] = []
        for iv in range(m_nv):
            tv = iv / (m_nv - 1)  # 0 = draped front hem over chest/arm, 1 = tucked cleanly into back cape!
            row = []
            for iu in range(m_nu):
                tu = iu / (m_nu - 1)  # 0 = inner collar tuck, 1 = outer draped shoulder overhang
                x = side * (0.068 + tu * 0.245 * (1.0 - 0.18 * tv))
                # Sweeps seamlessly from front chest (-0.11) over shoulder crown to back cape (+0.11)!
                y = -0.115 + tv * 0.220 + 0.065 * (tu ** 1.3) * (1.0 - 1.4 * tv)
                # Smoothly arches over shoulder peak (tv=0.5) and drops down at both front & back hems!
                arch = math.sin(tv * math.pi)
                z = 0.555 + 0.088 * arch + 0.025 * math.sin(tu * math.pi) - 0.060 * (tu ** 1.5)
                row.append(Vector((x, y, z)))
            m_grid.append(row)
        mb.add_cloth_slab(
            f"mantle_{sfx}",
            "cloak_mantle",
            m_grid,
            thickness=0.022,
            rect=atlas[f"mantle_{sfx}"],
            outward_hint=Vector((side * 0.32, -0.25, 0.90)).normalized(),
            smooth=True,
        )

    # =========================================================================
    # 6. SLENDER ARMS, DARK LEATHER WRIST BRACERS & EXPRESSIVE CLAWED HANDS
    # =========================================================================
    # 6A. RIGHT ARM (-X, viewer's left): Split cleanly at elbow into upper_arm_r + forearm_r
    mb.add_loft_tube(
        "upper_arm_r",
        "skin_arms",
        points=[
            (-0.130,  0.000, 0.565),
            (-0.265, -0.014, 0.558),
            (-0.388, -0.026, 0.562),
        ],
        radii_xy=[0.034, 0.029, 0.026],
        segs=6,
        rect=atlas["upper_arm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "forearm_r",
        "skin_arms",
        points=[
            (-0.386, -0.026, 0.565),
            (-0.358, -0.039, 0.668),
            (-0.312, -0.052, 0.762),
            (-0.268, -0.058, 0.818),
        ],
        radii_xy=[0.026, 0.025, 0.024, 0.023],
        segs=6,
        rect=atlas["forearm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )

    mb.add_loft_tube(
        "bracer_r",
        "leather_cuff",
        points=[
            (-0.336, -0.046, 0.718),
            (-0.298, -0.055, 0.786),
        ],
        radii_xy=[0.036, 0.035],
        segs=6,
        rect=atlas["bracer_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.18,
    )

    mb.add_sphere(
        "hand_r_palm",
        "skin_arms",
        center=(-0.260, -0.060, 0.828),
        radius=0.028,
        segs=6,
        rings=3,
        rect=atlas["hand_r_palm"],
        scale_xyz=(1.15, 0.85, 1.05),
        smooth=True,
    )
    mb.add_loft_tube(
        "finger_r_thumb",
        "skin_arms",
        points=[
            (-0.262, -0.060, 0.818),
            (-0.215, -0.062, 0.806),
            (-0.175, -0.060, 0.826),
        ],
        radii_xy=[0.014, 0.012, 0.008],
        segs=4,
        rect=atlas["finger_r_thumb"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "finger_r_index",
        "skin_arms",
        points=[
            (-0.264, -0.060, 0.840),
            (-0.252, -0.062, 0.905),
            (-0.205, -0.062, 0.916),
            (-0.168, -0.060, 0.882),
        ],
        radii_xy=[0.013, 0.011, 0.009, 0.007],
        segs=4,
        rect=atlas["finger_r_index"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "finger_r_mid",
        "skin_arms",
        points=[
            (-0.258, -0.056, 0.842),
            (-0.232, -0.054, 0.928),
            (-0.186, -0.054, 0.922),
            (-0.165, -0.056, 0.888),
        ],
        radii_xy=[0.012, 0.010, 0.008, 0.006],
        segs=4,
        rect=atlas["finger_r_mid"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.40,
    )

    # 6B. LEFT ARM (+X, viewer's right): Split cleanly at elbow into upper_arm_l + forearm_l -> chin!
    mb.add_loft_tube(
        "upper_arm_l",
        "skin_arms",
        points=[
            (0.135,  0.000, 0.560),
            (0.230, -0.026, 0.512),
            (0.305, -0.058, 0.462),
        ],
        radii_xy=[0.034, 0.029, 0.026],
        segs=6,
        rect=atlas["upper_arm_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "forearm_l",
        "skin_arms",
        points=[
            (0.302, -0.060, 0.464),
            (0.240, -0.090, 0.540),
            (0.165, -0.108, 0.625),
            (0.118, -0.112, 0.682),
        ],
        radii_xy=[0.026, 0.026, 0.024, 0.022],
        segs=6,
        rect=atlas["forearm_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )

    mb.add_loft_tube(
        "bracer_l",
        "leather_cuff",
        points=[
            (0.226, -0.095, 0.558),
            (0.175, -0.108, 0.618),
        ],
        radii_xy=[0.036, 0.034],
        segs=6,
        rect=atlas["bracer_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.18,
    )

    mb.add_sphere(
        "hand_l_palm",
        "skin_arms",
        center=(0.112, -0.110, 0.692),
        radius=0.025,
        segs=6,
        rings=3,
        rect=atlas["hand_l_palm"],
        scale_xyz=(1.05, 0.85, 1.10),
        smooth=True,
    )
    chin_fingers = [
        ("finger_l0", [(0.110, -0.110, 0.700), (0.090, -0.115, 0.735), (0.068, -0.100, 0.764)]),
        ("finger_l1", [(0.106, -0.110, 0.695), (0.072, -0.112, 0.718), (0.044, -0.095, 0.732)]),
        ("finger_l2", [(0.104, -0.108, 0.688), (0.068, -0.106, 0.696), (0.042, -0.088, 0.698)]),
    ]
    for fnm, fpts in chin_fingers:
        mb.add_loft_tube(
            fnm,
            "skin_arms",
            points=fpts,
            radii_xy=[0.011, 0.009, 0.006],
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=True,
            cap_len_frac=0.40,
        )

    # =========================================================================
    # 7. FIVE GLOWING RAINBOW MAGIC ORBS + DELICATE LUMINOUS ARCANE ARC
    # =========================================================================
    orb_specs = [
        ("orb_red",    (-0.205, -0.056, 0.742), 0.032),
        ("orb_cyan",   (-0.165, -0.060, 0.855), 0.039),
        ("orb_yellow", ( 0.042, -0.042, 0.922), 0.037),
        ("orb_green",  ( 0.225, -0.032, 0.878), 0.036),
        ("orb_violet", ( 0.362, -0.018, 0.782), 0.035),
    ]
    for onm, opos, orad in orb_specs:
        mb.add_sphere(
            onm,
            "magic_orb",
            center=opos,
            radius=orad,
            segs=8,
            rings=4,
            rect=atlas[onm],
            smooth=True,
        )

    # Slender glowing arcane energy filament linking all 5 orbs cleanly!
    arc_pts = [
        (-0.205, -0.056, 0.742),
        (-0.188, -0.059, 0.802),
        (-0.165, -0.060, 0.855),
        (-0.068, -0.052, 0.902),
        ( 0.042, -0.042, 0.922),
        ( 0.138, -0.037, 0.908),
        ( 0.225, -0.032, 0.878),
        ( 0.300, -0.025, 0.836),
        ( 0.362, -0.018, 0.782),
    ]
    mb.add_loft_tube(
        "magic_arc",
        "magic_arc",
        points=arc_pts,
        radii_xy=[0.0038] * len(arc_pts),
        segs=4,
        rect=atlas["magic_arc"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.20,
    )

    # Normalize cleanly to contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    mb.normalize_to_contract()

    mesh = bpy.data.meshes.new(ASSET_NAME)
    mesh.from_pydata([tuple(v) for v in mb.verts], [], mb.faces)
    mesh.update()

    for p, sm in zip(mesh.polygons, mb.face_smooth):
        p.use_smooth = sm

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        f_uvs = mb.face_uvs[fi]
        for li_off, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = f_uvs[li_off]

    obj = bpy.data.objects.new(ASSET_NAME, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Texture Painting (4 x 1024x1024 PNGs + 6px Gutter Dilation)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, freq_y: float, freq_x: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gh = max(2, int(round(freq_y)) + 2)
    gw = max(2, int(round(freq_x)) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)

    ys = np.linspace(0.0, freq_y, h, dtype=np.float32)
    xs = np.linspace(0.0, freq_x, w, dtype=np.float32)
    iy = np.floor(ys).astype(np.int32)
    ix = np.floor(xs).astype(np.int32)
    fy = ys - iy
    fx = xs - ix
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)

    v00 = grid[iy[:, None], ix[None, :]]
    v10 = grid[iy[:, None], ix[None, :] + 1]
    v01 = grid[iy[:, None] + 1, ix[None, :]]
    v11 = grid[iy[:, None] + 1, ix[None, :] + 1]
    a = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    b = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return a * (1.0 - fy[:, None]) + b * fy[:, None]


def fbm_2d(h: int, w: int, base_f: float, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.55
    norm = 0.0
    for o in range(octaves):
        f = base_f * (2.0 ** o)
        acc += amp * value_noise_2d(h, w, f, f, seed + o * 131)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def dilate_islands(img: np.ndarray, mask: np.ndarray, pixels: int = 6) -> np.ndarray:
    out = img.copy()
    filled = mask.copy()
    for _ in range(pixels):
        h, w = filled.shape
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((h, w), dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            sy0 = max(0, -dy); sy1 = min(h, h - dy)
            sx0 = max(0, -dx); sx1 = min(w, w - dx)
            dy0 = max(0, dy);  dy1 = min(h, h + dy)
            dx0 = max(0, dx);  dx1 = min(w, w + dx)
            m = filled[sy0:sy1, sx0:sx1]
            wgt = 1.0 if (dy == 0 or dx == 0) else 0.707
            acc[dy0:dy1, dx0:dx1] += out[sy0:sy1, sx0:sx1] * (m[..., None] * wgt)
            cnt[dy0:dy1, dx0:dx1] += m * wgt
        grow = (~filled) & (cnt > 0.0)
        if not np.any(grow):
            break
        out[grow] = acc[grow] / cnt[grow, None]
        filled[grow] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = np.zeros_like(height, dtype=np.float32)
    gy = np.zeros_like(height, dtype=np.float32)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength  # OpenGL +Y up normal map convention for glTF!
    nz = np.ones_like(height, dtype=np.float32)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    nrm = np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)
    return np.clip(nrm, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.18, 0.24, 0.19], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.65, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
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
        seed = 5880 + idx * 97
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed)
        n_fine = fbm_2d(ch, cw, 16.0, 3, seed + 41)
        n_micro = fbm_2d(ch, cw, 34.0, 2, seed + 83)

        col = np.zeros((ch, cw, 3), dtype=np.float32)
        c_ao = np.ones((ch, cw), dtype=np.float32)
        c_rg = np.full((ch, cw), 0.62, dtype=np.float32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = np.full((ch, cw), 0.50, dtype=np.float32)
        c_em = np.zeros((ch, cw, 3), dtype=np.float32)

        role = rect.role

        if role in ("skin_belly", "skin_neck", "skin_legs", "skin_arms"):
            # Rich forest-green amphibian/reptilian skin with organic pebble scales & warm highlights!
            dark_g = np.array([0.13, 0.24, 0.19], dtype=np.float32)
            mid_g  = np.array([0.23, 0.39, 0.30], dtype=np.float32)
            pale_g = np.array([0.38, 0.55, 0.43], dtype=np.float32)
            t = np.clip(0.32 + 0.42 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
            col = dark_g * (1.0 - t[..., None]) + mid_g * t[..., None]

            if role == "skin_belly":
                # Lighter sage-green upper belly sheen facing front (-Y, around lu=0.5) + horizontal chest creases
                front_w = np.exp(-((lu - 0.50) / 0.28) ** 2) * np.exp(-((lv - 0.62) / 0.25) ** 2)
                col = col * (1.0 - 0.55 * front_w[..., None]) + pale_g * (0.55 * front_w[..., None])
                # Horizontal chest/belly fold ridges near upper chest
                chest_folds = 0.5 + 0.5 * np.sin(lv * math.pi * 16.0)
                fold_mask = np.clip((lv - 0.58) / 0.28, 0.0, 1.0) * front_w
                col = col * (0.90 + 0.14 * chest_folds[..., None] * fold_mask[..., None])
                c_ht = 0.48 + 0.18 * n_micro + 0.16 * chest_folds * fold_mask
                c_ao = np.clip(0.84 + 0.16 * lv - 0.14 * (1.0 - chest_folds) * fold_mask, 0.62, 1.0)
            elif role == "skin_neck":
                # Subtle vertical throat tendons + smile creases
                neck_folds = 0.5 + 0.5 * np.sin(lv * math.pi * 14.0 + n_coarse * 1.5)
                col = col * (0.86 + 0.20 * neck_folds[..., None])
                c_ht = 0.48 + 0.20 * n_micro + 0.14 * neck_folds
                c_ao = np.clip(0.80 + 0.20 * lv, 0.68, 1.0)
            elif role == "skin_legs":
                # Paler kneecap highlights + darker squat crease shadows
                knee_hi = np.exp(-((lv - 0.52) / 0.22) ** 2) * np.exp(-((lu - 0.50) / 0.26) ** 2)
                col = col * (1.0 - 0.38 * knee_hi[..., None]) + pale_g * (0.38 * knee_hi[..., None])
                c_ht = 0.48 + 0.24 * n_micro + 0.10 * n_fine
                c_ao = np.clip(0.76 + 0.24 * lv, 0.64, 1.0)
            else:  # skin_arms
                col = col * (0.92 + 0.16 * n_fine[..., None])
                c_ht = 0.48 + 0.22 * n_micro
                c_ao = np.clip(0.82 + 0.18 * n_coarse, 0.70, 1.0)

            c_rg = np.clip(0.46 + 0.18 * n_fine - 0.08 * n_micro, 0.34, 0.68)

        elif role == "face_grin":
            # Iconic manic grinning amphibian face! (lu=0.50, lv=0.50 faces straight -Y!)
            dark_g = np.array([0.14, 0.26, 0.20], dtype=np.float32)
            mid_g  = np.array([0.26, 0.44, 0.34], dtype=np.float32)
            pale_g = np.array([0.42, 0.59, 0.46], dtype=np.float32)
            t = np.clip(0.42 + 0.38 * n_coarse + 0.15 * n_fine, 0.0, 1.0)
            col = dark_g * (1.0 - t[..., None]) + mid_g * t[..., None]
            # Brighter green snout bridge & cheeks
            snout_hi = np.exp(-((lu - 0.50) / 0.22) ** 2) * np.exp(-((lv - 0.68) / 0.18) ** 2)
            col = col * (1.0 - 0.42 * snout_hi[..., None]) + pale_g * (0.42 * snout_hi[..., None])
            c_ht = 0.52 + 0.18 * n_micro
            c_rg = np.clip(0.46 + 0.14 * n_fine, 0.36, 0.64)
            c_ao = np.clip(0.86 + 0.14 * lv, 0.72, 1.0)

            # Two tiny dark flared frog nostrils on snout bridge
            for nx_c in (0.455, 0.545):
                nd = ((lu - nx_c) / 0.020) ** 2 + ((lv - 0.685) / 0.022) ** 2
                nm_m = nd < 1.0
                col = np.where(nm_m[..., None], np.array([0.05, 0.09, 0.07], dtype=np.float32), col)
                c_ht = np.where(nm_m, 0.30, c_ht)

            # HUGE gleeful crescent-shaped wide toothy grin across front face!
            # Smile centerline curves UP gracefully at both corners (lu in [0.22..0.78])
            dx = (lu - 0.50) / 0.27
            smile_mid = 0.415 + 0.125 * (dx * dx)
            half_open = 0.135 * np.sqrt(np.clip(1.0 - dx * dx, 0.0, 1.0))
            in_mouth = (np.abs(dx) < 0.99) & (lv > smile_mid - half_open) & (lv < smile_mid + half_open)

            # Dark burgundy-mahogany inner mouth cavity
            mouth_dark = np.array([0.16, 0.05, 0.07], dtype=np.float32)
            mouth_warm = np.array([0.34, 0.12, 0.14], dtype=np.float32)
            m_grad = np.clip((lv - (smile_mid - half_open)) / np.maximum(2.0 * half_open, 1e-4), 0.0, 1.0)
            m_col = mouth_warm * (1.0 - m_grad[..., None]) + mouth_dark * m_grad[..., None]
            col = np.where(in_mouth[..., None], m_col, col)
            c_ht = np.where(in_mouth, 0.22, c_ht)
            c_ao = np.where(in_mouth, 0.55, c_ao)
            c_rg = np.where(in_mouth, 0.26, c_rg)

            # Crisp upper & lower rows of bright ivory-white rectangular teeth!
            upper_tooth_band = in_mouth & (lv > smile_mid + half_open - 0.056) & (np.abs(dx) < 0.90)
            lower_tooth_band = in_mouth & (lv < smile_mid - half_open + 0.044) & (np.abs(dx) < 0.84)
            tooth_sep = np.abs(np.sin((lu - 0.50) * math.pi * 24.0)) > 0.18
            tooth_ivory = np.array([0.94, 0.91, 0.82], dtype=np.float32)
            tooth_gap   = np.array([0.24, 0.14, 0.12], dtype=np.float32)
            teeth_mask = upper_tooth_band | lower_tooth_band
            t_col = np.where(tooth_sep[..., None], tooth_ivory, tooth_gap)
            col = np.where(teeth_mask[..., None], t_col, col)
            c_ht = np.where(teeth_mask & tooth_sep, 0.68, c_ht)
            c_ao = np.where(teeth_mask & tooth_sep, 0.96, c_ao)
            c_rg = np.where(teeth_mask, 0.24, c_rg)

            # Dark crisp grin lip outline right around the open mouth
            lip_ring = (np.abs(dx) < 1.02) & (~in_mouth) & (lv > smile_mid - half_open - 0.018) & (lv < smile_mid + half_open + 0.018)
            col = np.where(lip_ring[..., None], col * 0.62, col)

        elif role == "yellow_eye":
            # Bulging manic bright yellow-gold eyeball with jet-black pupil + white catchlight!
            r_center = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2)
            yel_bright = np.array([0.98, 0.88, 0.12], dtype=np.float32)
            yel_rim    = np.array([0.78, 0.56, 0.06], dtype=np.float32)
            rim_t = np.clip(r_center / 0.38, 0.0, 1.0)
            col = yel_bright * (1.0 - 0.55 * rim_t[..., None]) + yel_rim * (0.55 * rim_t[..., None])

            # Tiny intense manic black pupil (slightly cross-focused inward for comedic mischief!)
            px = 0.50 + (0.015 * rect.meta.get("side", 1))
            pupil = ((lu - px) ** 2 + (lv - 0.51) ** 2) < (0.095 ** 2)
            catch = ((lu - (px - 0.032)) ** 2 + (lv - 0.555) ** 2) < (0.034 ** 2)
            col = np.where(pupil[..., None], np.array([0.02, 0.02, 0.03], dtype=np.float32), col)
            col = np.where(catch[..., None], np.array([1.00, 1.00, 1.00], dtype=np.float32), col)
            # Subtle warm yellow self-illumination so his eyes gleam playfully on shelf!
            c_em = np.where(pupil[..., None], 0.0, np.array([0.16, 0.13, 0.01], dtype=np.float32))
            c_rg = np.full((ch, cw), 0.14, dtype=np.float32)
            c_ht = np.full((ch, cw), 0.54, dtype=np.float32)

        elif role == "pink_tongue":
            # Glossy bubblegum-coral pink tongue with central groove
            p_hi = np.array([0.92, 0.45, 0.58], dtype=np.float32)
            p_lo = np.array([0.66, 0.24, 0.36], dtype=np.float32)
            groove = np.exp(-((lu - 0.50) / 0.12) ** 2)
            t = np.clip(0.55 + 0.30 * n_coarse - 0.40 * groove, 0.0, 1.0)
            col = p_lo * (1.0 - t[..., None]) + p_hi * t[..., None]
            c_rg = np.full((ch, cw), 0.24, dtype=np.float32)
            c_ht = 0.54 - 0.18 * groove + 0.08 * n_fine
            c_ao = np.clip(0.82 - 0.16 * groove + 0.18 * lv, 0.66, 1.0)

        elif role == "claws":
            # Olive-cream keratin toe claws (darker green base -> pale olive-bone tip)
            c_base = np.array([0.22, 0.34, 0.24], dtype=np.float32)
            c_tip  = np.array([0.64, 0.69, 0.52], dtype=np.float32)
            t = np.clip(lv * 1.15 - 0.05 + 0.12 * n_fine, 0.0, 1.0)
            col = c_base * (1.0 - t[..., None]) + c_tip * t[..., None]
            c_rg = np.clip(0.38 + 0.16 * n_fine, 0.28, 0.58)
            c_ht = 0.50 + 0.14 * n_fine

        elif role in ("cloak_cape", "cloak_collar", "cloak_mantle"):
            # Rich warm antiqued oatmeal-parchment outer cloth (U < 0.5) + deep camel-tan lining (U >= 0.5)
            # Calibrated for Rec.709 Luma parity with tithe_magnate.jpg & station.glb!
            outer_hi = np.array([0.70, 0.58, 0.40], dtype=np.float32)
            outer_lo = np.array([0.33, 0.23, 0.13], dtype=np.float32)
            inner_hi = np.array([0.52, 0.37, 0.21], dtype=np.float32)
            inner_lo = np.array([0.26, 0.16, 0.08], dtype=np.float32)

            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 64.0) + 0.25 * np.sin(lv * math.pi * 64.0)
            is_inner = lu >= 0.50

            if role == "cloak_cape":
                # Bold vertical pleat shading matching deep billowing cape folds & darker earthy lower hem!
                u_half = np.where(is_inner, (lu - 0.53) / 0.44, (lu - 0.03) / 0.44)
                pleat_shade = 0.5 + 0.5 * np.cos(np.clip(u_half, 0.0, 1.0) * math.pi * 6.0)
                t_out = np.clip(0.12 + 0.24 * lv + 0.52 * pleat_shade + 0.12 * n_coarse - 0.08 * (1.0 - weave), 0.0, 1.0)
                t_in  = np.clip(0.14 + 0.24 * lv + 0.42 * pleat_shade + 0.12 * n_coarse, 0.0, 1.0)
                c_out = outer_lo * (1.0 - t_out[..., None]) + outer_hi * t_out[..., None]
                c_in  = inner_lo * (1.0 - t_in[..., None]) + inner_hi * t_in[..., None]
                col = np.where(is_inner[..., None], c_in, c_out)
                c_ht = 0.36 + 0.40 * pleat_shade + 0.12 * weave + 0.10 * n_fine
                c_ao = np.clip(0.56 + 0.34 * pleat_shade + 0.12 * lv, 0.46, 1.0)
            elif role == "cloak_collar":
                # Warm parchment outer collar + rich dark toasted-camel inner lining framing his neck!
                t_out = np.clip(0.32 + 0.38 * lv + 0.16 * n_coarse, 0.0, 1.0)
                t_in  = np.clip(0.22 + 0.36 * lv + 0.16 * n_coarse, 0.0, 1.0)
                c_out = outer_lo * (1.0 - t_out[..., None]) + outer_hi * t_out[..., None]
                c_in  = inner_lo * (1.0 - t_in[..., None]) + inner_hi * t_in[..., None]
                col = np.where(is_inner[..., None], c_in, c_out)
                c_ht = 0.46 + 0.16 * weave + 0.14 * n_fine
                c_ao = np.clip(0.68 + 0.30 * lv, 0.58, 1.0)
            else:  # cloak_mantle
                # Layered draped shoulder shawl folds!
                folds = 0.5 + 0.5 * np.sin((lv * 3.5 + lu * 1.4) * math.pi * 2.0)
                t_out = np.clip(0.30 + 0.44 * folds + 0.16 * n_coarse, 0.0, 1.0)
                t_in  = np.clip(0.22 + 0.36 * folds + 0.16 * n_coarse, 0.0, 1.0)
                c_out = outer_lo * (1.0 - t_out[..., None]) + outer_hi * t_out[..., None]
                c_in  = inner_lo * (1.0 - t_in[..., None]) + inner_hi * t_in[..., None]
                col = np.where(is_inner[..., None], c_in, c_out)
                c_ht = 0.40 + 0.32 * folds + 0.12 * weave
                c_ao = np.clip(0.68 + 0.30 * folds, 0.58, 1.0)

            c_rg = np.clip(0.80 + 0.12 * n_fine - 0.06 * weave, 0.68, 0.94)

        elif role in ("rust_sash", "rust_drape"):
            # Rich deep rust-sienna / burnt-mahogany heavy wrapped cloth sash & pleated drape
            r_hi = np.array([0.45, 0.21, 0.09], dtype=np.float32)
            r_lo = np.array([0.19, 0.08, 0.03], dtype=np.float32)
            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 56.0) + 0.25 * np.sin(lv * math.pi * 56.0)

            if role == "rust_sash":
                diag_folds = 0.5 + 0.5 * np.sin((lv * 4.5 + lu * 1.2) * math.pi * 2.0 + n_coarse * 0.8)
                t = np.clip(0.20 + 0.56 * diag_folds + 0.16 * n_coarse, 0.0, 1.0)
                col = r_lo * (1.0 - t[..., None]) + r_hi * t[..., None]
                c_ht = 0.36 + 0.40 * diag_folds + 0.10 * weave
                c_ao = np.clip(0.64 + 0.32 * diag_folds, 0.52, 1.0)
            else:  # rust_drape
                u_half = np.where(lu >= 0.50, (lu - 0.53) / 0.44, (lu - 0.03) / 0.44)
                v_pleats = 0.5 + 0.5 * np.cos(np.clip(u_half, 0.0, 1.0) * math.pi * 4.0)
                t = np.clip(0.20 + 0.52 * v_pleats + 0.16 * n_coarse + 0.10 * (1.0 - lv), 0.0, 1.0)
                col = r_lo * (1.0 - t[..., None]) + r_hi * t[..., None]
                c_ht = 0.38 + 0.36 * v_pleats + 0.10 * weave
                c_ao = np.clip(0.62 + 0.30 * v_pleats + 0.08 * (1.0 - lv), 0.52, 1.0)

            c_rg = np.clip(0.78 + 0.12 * n_fine - 0.06 * weave, 0.66, 0.92)

        elif role == "pewter_tag":
            # Aged antique brushed pewter-silver rectangular tithe-plaques with punched eyelet & border!
            m_hi = np.array([0.58, 0.55, 0.51], dtype=np.float32)
            m_lo = np.array([0.34, 0.31, 0.28], dtype=np.float32)
            t = np.clip(0.32 + 0.42 * n_coarse + 0.22 * n_fine, 0.0, 1.0)
            col = m_lo * (1.0 - t[..., None]) + m_hi * t[..., None]

            fu = np.where(lu < 0.50, (lu - 0.04) / 0.44, (lu - 0.52) / 0.44)
            fv = (lv - 0.14) / 0.82
            in_face = (fv > 0.0) & (fv < 1.0) & (fu > 0.0) & (fu < 1.0)

            border = in_face & (
                ((np.abs(fu - 0.10) < 0.03) | (np.abs(fu - 0.90) < 0.03)) & (fv > 0.08) & (fv < 0.92)
                | ((np.abs(fv - 0.08) < 0.025) | (np.abs(fv - 0.92) < 0.025)) & (fu > 0.10) & (fu < 0.90)
            )
            col = np.where(border[..., None], col * 0.62, col)
            c_ht = 0.52 + 0.14 * n_fine - 0.24 * border

            hole = in_face & (((fu - 0.50) / 0.11) ** 2 + ((fv - 0.84) / 0.075) ** 2 < 1.0)
            col = np.where(hole[..., None], np.array([0.07, 0.06, 0.06], dtype=np.float32), col)
            c_ht = np.where(hole, 0.14, c_ht)
            c_ao = np.where(hole, 0.42, np.clip(0.80 + 0.18 * n_coarse, 0.68, 1.0))

            c_mt = np.where(hole, 0.0, np.full((ch, cw), 0.78, dtype=np.float32))
            c_rg = np.where(hole, 0.85, np.clip(0.38 + 0.18 * n_fine, 0.28, 0.58))

        elif role == "dark_cord":
            c_dark = np.array([0.10, 0.08, 0.07], dtype=np.float32)
            c_mid  = np.array([0.18, 0.15, 0.13], dtype=np.float32)
            t = np.clip(0.4 + 0.45 * n_fine, 0.0, 1.0)
            col = c_dark * (1.0 - t[..., None]) + c_mid * t[..., None]
            c_rg = np.full((ch, cw), 0.72, dtype=np.float32)
            c_ht = 0.50 + 0.16 * n_micro

        elif role == "leather_cuff":
            l_hi = np.array([0.32, 0.20, 0.14], dtype=np.float32)
            l_lo = np.array([0.16, 0.09, 0.06], dtype=np.float32)
            t = np.clip(0.35 + 0.42 * n_coarse + 0.18 * n_fine, 0.0, 1.0)
            col = l_lo * (1.0 - t[..., None]) + l_hi * t[..., None]
            stitch_band = (np.abs(lv - 0.16) < 0.025) | (np.abs(lv - 0.84) < 0.025)
            stitch_dash = np.sin(lu * math.pi * 24.0) > 0.25
            st_mask = stitch_band & stitch_dash
            col = np.where(st_mask[..., None], np.array([0.52, 0.39, 0.27], dtype=np.float32), col)
            c_ht = 0.50 + 0.14 * n_micro + 0.16 * st_mask
            c_rg = np.clip(0.52 + 0.18 * n_fine, 0.40, 0.72)
            c_ao = np.clip(0.76 + 0.24 * np.sin(lv * math.pi), 0.64, 1.0)

        elif role == "magic_orb":
            # Deeply saturated jewel-rainbow magic orbs with crisp focused star-plasma cores!
            palette = {
                "red":    (np.array([0.94, 0.07, 0.05]), np.array([0.98, 0.06, 0.04]), np.array([1.00, 0.55, 0.42])),
                "cyan":   (np.array([0.04, 0.72, 1.00]), np.array([0.04, 0.68, 1.00]), np.array([0.65, 0.94, 1.00])),
                "yellow": (np.array([1.00, 0.74, 0.02]), np.array([1.00, 0.70, 0.02]), np.array([1.00, 0.96, 0.55])),
                "green":  (np.array([0.08, 0.94, 0.06]), np.array([0.08, 0.90, 0.04]), np.array([0.68, 1.00, 0.55])),
                "violet": (np.array([0.62, 0.08, 0.98]), np.array([0.58, 0.06, 0.96]), np.array([0.90, 0.62, 1.00])),
            }
            base_c, emi_c, core_c = [v.astype(np.float32) for v in palette[rect.meta["color"]]]
            swirl = 0.5 + 0.5 * np.sin((lu * 3.0 + lv * 2.0 + n_coarse * 1.6) * math.pi * 2.0)
            core = np.exp(-((lu - 0.50) / 0.11) ** 2 - ((lv - 0.50) / 0.11) ** 2)
            col = base_c * (1.0 - 0.30 * core[..., None]) + core_c * (0.30 * core[..., None])
            c_em = emi_c * (0.72 + 0.24 * swirl[..., None]) + core_c * (0.30 * core[..., None])
            c_em = np.clip(c_em, 0.0, 1.0)
            c_rg = np.full((ch, cw), 0.12, dtype=np.float32)
            c_ht = 0.50 + 0.10 * swirl

        elif role == "magic_arc":
            # Subtle ethereal ice-blue arcane energy thread linking all 5 orbs!
            col = np.full((ch, cw, 3), [0.30, 0.68, 0.98], dtype=np.float32)
            pulse = 0.72 + 0.28 * np.sin(lv * math.pi * 12.0)
            c_em = np.clip(np.array([0.18, 0.52, 0.94], dtype=np.float32) * pulse[..., None], 0.0, 1.0)
            c_rg = np.full((ch, cw), 0.16, dtype=np.float32)
            c_ht = np.full((ch, cw), 0.50, dtype=np.float32)

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(c_ao, 0.0, 1.0)
        rough[y0:y1, x0:x1] = np.clip(c_rg, 0.04, 1.0)
        metal[y0:y1, x0:x1] = np.clip(c_mt, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(c_ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(c_em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    # 6px UV gutter dilation across ALL 4 maps (zero dark seams at mip levels!)
    albedo_d = dilate_islands(albedo, mask, pixels=BLEED_PX)
    orm_d = dilate_islands(np.stack([ao, rough, metal], axis=-1), mask, pixels=BLEED_PX)
    height_d = dilate_islands(height[..., None], mask, pixels=BLEED_PX)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.4)
    emissive_d = dilate_islands(emissive, mask, pixels=BLEED_PX)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(np.rint(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_path)
    save_rgb(orm_d, orm_path)
    save_rgb(normal_d, normal_path)
    save_rgb(emissive_d, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (`M_TitheMagnate`)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    # Calibrated 2.20 emission strength makes all 5 jewel-rainbow orbs gleam vividly!
    bsdf.inputs["Emission Strength"].default_value = 2.20
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.25, 2.05), t, 175.0, 1.6, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 125.0, 1.8, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 155.0, 1.6, (0.98, 0.94, 1.0))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.35), t, 115.0, 1.5, (0.97, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="tithe_magnate_proof_"))
    try:
        ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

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

        # Matched slight 3/4 Front matching tithe_magnate.jpg (grin, tongue, 5 rainbow orbs & pewter tags!)
        im_3q = render_view("matched_3q", (-0.34, -1.92, 0.54), (0.0, 0.0, 0.48), lens=50.0)
        # Front (-Y) straight-on hero silhouette!
        im_front = render_view("front", (0.0, -1.98, 0.52), (0.0, 0.0, 0.48), lens=50.0)
        # Side/Back 3/4 showcasing dramatic pleated cream cloak, tall Dracula wing collar & orb arc!
        im_back_3q = render_view("side_back", (1.28, 1.56, 0.66), (0.0, 0.0, 0.48), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 5,332t | RIGHT: New) at max_m = 0.997m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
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

        SHELF_Z = 0.52
        SHELF_SCALE = ORIG_MAX_M  # exact 0.997m world scale!
        X_SEP = 0.56
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.08, SHELF_Z - 0.03), (3.0, 1.05, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.08, SHELF_Z + 1.15), (3.0, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.58, SHELF_Z + 0.56), (3.0, 0.05, 1.24), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.45))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.45), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 30, 22), outline=(88, 212, 146))
                draw.text((x0 + 7, y0 + 3), txt, fill=(242, 252, 246), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (tithe_magnate.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4 (Cloak & Collar)", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (14, 22, 18))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(20, 34, 26))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(88, 212, 146), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(244, 252, 246),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(200, 232, 212),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (38, 128, 82), 1),
            ("GRAYSCALE (Rec.709)", (56, 62, 58), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 254, 248, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(24, 40, 30))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 252, 246), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(76, 178, 124), width=1)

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

    print(f"[1/6] Building {MODEL_ID} reptilian magnate, high-collared cloak & 5 rainbow orbs mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_tithe_magnate_mesh()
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
            "original_pack": "scenery/station.glb",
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
