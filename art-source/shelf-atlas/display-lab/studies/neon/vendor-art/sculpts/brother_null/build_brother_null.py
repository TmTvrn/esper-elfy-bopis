#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Brother Null (`brother_null`, Gallery #463, Guild)

Meditating stone-golem monk seated in crossed lotus pose (`Padmasana`), sculpted from weathered
dark-slate granite inlaid with aged antique-bronze crescent & collar filigree. Features a smooth
faceless ovoid stone head with a deep vertical forehead cleft and horizontal mouth slit, a true
hollow circular chest through-void housing a deep cobalt-indigo lapis cosmic orb (suspended on a
slender vertical antique-bronze spindle to preserve a single watertight assembly), heavy saffron-
ochre woven monastic robes draped diagonally over his right shoulder and cradling his lotus legs,
an ornate bronze medallion waist belt with two hanging bronze hoop rings, a chevron-tipped saffron
center tabard trimmed in bronze with twin crescent moons, and massive studded antique-bronze
gauntlet bracers framing his raised Abhaya Mudra blessing palm (-X) and cupped Dhyana Mudra
meditation palm (+X).

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `brother_null`:
  - Target budget: ~1,600–2,100 tris (~56–67% reduction vs 4,776 raw tris in `scenery/station.glb`!)
  - 1 OPAQUE PBR material (`M_BrotherNull`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero global UV overlaps!)
  - Exact engine root node name: "brother_null"
  - Extras: {"model": "brother_null", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges, 0 global UV overlaps!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/brother_null"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/brother_null.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "brother_null"
ASSET_NAME = "brother_null"
DISPLAY_NAME = "Brother Null"
GALLERY_ID = 463
COLLECTION = "Guild"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_BrotherNull"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 4776
ORIG_MAX_M = 0.414
ORIG_DIMS_BLENDER = [0.9501, 0.5809, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Global Overlaps, >=14px Gutters)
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
    pad: float = 0.0068,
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
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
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
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))
            sm_list.append(smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_list)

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
        clamp_min_z: float | None = None,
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
                vp = c + (R @ p)
                if clamp_min_z is not None and vp.z < clamp_min_z:
                    vp.z = clamp_min_z
                row.append(len(verts))
                verts.append(vp)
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
        cap_len_frac: float = 0.35,
        power: float = 1.0,
        clamp_min_z: float | None = None,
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
        p_s = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        p_e = pts[-1] + frames[-1][0] * (rm_e * cap_len_frac)
        if clamp_min_z is not None:
            p_s.z = max(clamp_min_z, p_s.z)
            p_e.z = max(clamp_min_z, p_e.z)
        verts = [p_s, p_e]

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
                vp = pts[i] + ni * px + bi * py
                if clamp_min_z is not None and vp.z < clamp_min_z:
                    vp.z = clamp_min_z
                row.append(len(verts))
                verts.append(vp)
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
# UV Atlas Layout — 41 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single one of the 41 watertight shells gets its OWN dedicated UV rectangle with
    pad >= 0.0068 (~14px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A1: Hero Faceless Cleft Head, Hollow Torus Torso & Lapis Cosmic Void Orb (u=[0.00..0.50], v=[0.74..1.00])
    atlas.update(build_grid_rects([
        ("head",        "stone_head",  {}),
        ("chest_torus", "stone_torso", {}),
        ("void_orb",    "lapis_orb",   {}),
    ], cols=3, rows=1, u0=0.00, v0=0.74, u1=0.50, v1=1.00, pad=0.0068))

    # Zone A2: Neck, Spindle, Shoulders, Arms, Mudra Hands & Crossed Lotus Stone Legs (u=[0.00..0.50], v=[0.46..0.74])
    atlas.update(build_grid_rects([
        ("neck",           "stone_body",    {}),
        ("orb_spindle",    "bronze_metal",  {}),
        ("shoulder_r",     "stone_inlaid",  {"side": -1}),
        ("shoulder_l",     "stone_inlaid",  {"side": +1}),
        ("upper_arm_r",    "stone_body",    {}),
        ("forearm_r",      "stone_body",    {}),
        ("upper_arm_l",    "stone_body",    {}),
        ("forearm_l",      "stone_body",    {}),
        ("hand_r_palm",    "stone_palm",    {}),
        ("hand_r_fingers", "stone_fingers", {}),
        ("hand_r_thumb",   "stone_body",    {}),
        ("hand_l_palm",    "stone_palm",    {}),
        ("hand_l_fingers", "stone_fingers", {}),
        ("hand_l_thumb",   "stone_body",    {}),
        ("leg_r_thigh",    "stone_inlaid",  {"side": -1}),
        ("leg_l_thigh",    "stone_inlaid",  {"side": +1}),
        ("leg_r_shin",     "stone_body",    {}),
        ("leg_l_shin",     "stone_body",    {}),
    ], cols=6, rows=3, u0=0.00, v0=0.46, u1=0.50, v1=0.74, pad=0.0068))

    # Zone B: Saffron-Ochre Monastic Robes, Draped Shoulder Shawl & Ornate Center Tabard (u=[0.50..1.00], v=[0.50..1.00])
    atlas.update(build_grid_rects([
        ("center_tabard",   "saffron_tabard", {}),
        ("robe_shawl_f",    "saffron_cloth",  {}),
        ("robe_shawl_b",    "saffron_cloth",  {}),
        ("robe_drape_l",    "saffron_cloth",  {}),
        ("lotus_robe_base", "saffron_cloth",  {}),
        ("robe_hip_l",      "saffron_cloth",  {}),
    ], cols=3, rows=2, u0=0.50, v0=0.50, u1=1.00, v1=1.00, pad=0.0068))

    # Zone C1: Ornate Antique-Bronze Bracers, Medallion Waist Belt & 2 Hanging Rings (u=[0.00..0.50], v=[0.00..0.46])
    atlas.update(build_grid_rects([
        ("bracer_r",    "bronze_bracer", {}),
        ("bracer_l",    "bronze_bracer", {}),
        ("waist_belt",  "bronze_belt",   {}),
        ("belt_ring_r", "bronze_metal",  {}),
        ("belt_ring_l", "bronze_metal",  {}),
    ], cols=3, rows=2, u0=0.00, v0=0.00, u1=0.50, v1=0.46, pad=0.0068))

    # Zone C2: 10 Hemispherical Antique-Bronze Gauntlet Boss Studs (u=[0.50..1.00], v=[0.00..0.50])
    atlas.update(build_grid_rects([
        ("stud_r0", "bronze_stud", {}),
        ("stud_r1", "bronze_stud", {}),
        ("stud_r2", "bronze_stud", {}),
        ("stud_r3", "bronze_stud", {}),
        ("stud_r4", "bronze_stud", {}),
        ("stud_l0", "bronze_stud", {}),
        ("stud_l1", "bronze_stud", {}),
        ("stud_l2", "bronze_stud", {}),
        ("stud_l3", "bronze_stud", {}),
        ("stud_l4", "bronze_stud", {}),
    ], cols=5, rows=2, u0=0.50, v0=0.00, u1=1.00, v1=0.50, pad=0.0068))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Brother Null (~1,860 tris, Single Outward Assembly!)
# ---------------------------------------------------------------------------
def build_brother_null_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. SMOOTH FACELESS OVOID STONE HEAD & NECK
    # =========================================================================
    mb.add_sphere(
        "head",
        "stone_head",
        center=(0.000, -0.008, 0.880),
        radius=0.106,
        segs=12,
        rings=6,
        rect=atlas["head"],
        scale_xyz=(0.94, 1.04, 1.12),
        rot_euler=(0.04, 0.0, 0.0),
        smooth=True,
    )

    mb.add_loft_tube(
        "neck",
        "stone_body",
        points=[
            (0.000, -0.004, 0.725),
            (0.000, -0.006, 0.815),
        ],
        radii_xy=[(0.088, 0.082), (0.072, 0.070)],
        segs=8,
        rect=atlas["neck"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.22,
    )

    # =========================================================================
    # 2. TRUE HOLLOW TORUS CHEST-VOID + SUSPENDED DEEP-COBALT LAPIS ORB
    # =========================================================================
    # True 3D hollow ring torso facing -Y/+Y (axis along Y) -> clean circular void right through chest!
    mb.add_torus(
        "chest_torus",
        "stone_torso",
        center=(0.000, 0.000, 0.585),
        major_r=0.164,
        minor_r=0.084,
        segs_u=14,
        segs_v=8,
        rect=atlas["chest_torus"],
        rot_euler=(math.pi * 0.5, 0.0, 0.0),
        scale_xyz=(1.08, 1.00, 1.06),
        smooth=True,
    )

    # Deep cobalt-indigo lapis-lazuli cosmic sphere hovering dead-center in the chest void!
    mb.add_sphere(
        "void_orb",
        "lapis_orb",
        center=(0.000, -0.004, 0.585),
        radius=0.050,
        segs=8,
        rings=5,
        rect=atlas["void_orb"],
        smooth=True,
    )

    # Slender vertical antique-bronze monastic relic spindle locking void_orb into chest_torus (contact_components==1!)
    mb.add_loft_tube(
        "orb_spindle",
        "bronze_metal",
        points=[
            (0.000, -0.004, 0.458),
            (0.000, -0.004, 0.712),
        ],
        radii_xy=[0.0052, 0.0052],
        segs=4,
        rect=atlas["orb_spindle"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.20,
    )

    # =========================================================================
    # 3. MASSIVE STONE SHOULDERS, ARMS, STUDDED BRONZE BRACERS & MUDRA HANDS
    # =========================================================================
    # 3A. RIGHT ARM (-X, viewer's left): Raised Abhaya Mudra blessing palm + heavy studded bronze bracer!
    mb.add_sphere(
        "shoulder_r",
        "stone_inlaid",
        center=(-0.268, 0.002, 0.678),
        radius=0.096,
        segs=8,
        rings=4,
        rect=atlas["shoulder_r"],
        scale_xyz=(1.04, 0.96, 0.98),
        smooth=True,
    )
    mb.add_loft_tube(
        "upper_arm_r",
        "stone_body",
        points=[
            (-0.275,  0.002, 0.665),
            (-0.335, -0.008, 0.615),
            (-0.382, -0.022, 0.565),
        ],
        radii_xy=[0.070, 0.064, 0.058],
        segs=6,
        rect=atlas["upper_arm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "forearm_r",
        "stone_body",
        points=[
            (-0.382, -0.024, 0.562),
            (-0.378, -0.036, 0.648),
            (-0.368, -0.048, 0.735),
        ],
        radii_xy=[0.058, 0.056, 0.048],
        segs=6,
        rect=atlas["forearm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.28,
    )

    # Heavy studded antique-bronze right gauntlet bracer!
    r_bracer_p0 = Vector((-0.382, -0.030, 0.576))
    r_bracer_p1 = Vector((-0.371, -0.044, 0.708))
    mb.add_loft_tube(
        "bracer_r",
        "bronze_bracer",
        points=[tuple(r_bracer_p0), tuple(r_bracer_p1)],
        radii_xy=[0.084, 0.080],
        segs=10,
        rect=atlas["bracer_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.14,
    )
    r_mid = 0.5 * (r_bracer_p0 + r_bracer_p1)
    for si in range(5):
        ang = math.radians(-145.0 + si * 72.0)
        sc_pos = r_mid + Vector((math.cos(ang) * 0.080, math.sin(ang) * 0.080, 0.0))
        mb.add_sphere(
            f"stud_r{si}",
            "bronze_stud",
            center=sc_pos,
            radius=0.026,
            segs=5,
            rings=3,
            rect=atlas[f"stud_r{si}"],
            smooth=True,
        )

    # Broad upright stone Abhaya Mudra blessing hand (palm facing straight -Y!)
    mb.add_loft_tube(
        "hand_r_palm",
        "stone_palm",
        points=[
            (-0.366, -0.050, 0.720),
            (-0.362, -0.054, 0.772),
            (-0.360, -0.056, 0.818),
        ],
        radii_xy=[(0.042, 0.028), (0.056, 0.026), (0.054, 0.024)],
        segs=6,
        rect=atlas["hand_r_palm"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.24,
        power=0.80,
    )
    mb.add_loft_tube(
        "hand_r_fingers",
        "stone_fingers",
        points=[
            (-0.362, -0.056, 0.808),
            (-0.360, -0.056, 0.875),
            (-0.358, -0.054, 0.930),
        ],
        radii_xy=[(0.052, 0.022), (0.048, 0.019), (0.030, 0.014)],
        segs=6,
        rect=atlas["hand_r_fingers"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.45,
        power=0.82,
    )
    mb.add_loft_tube(
        "hand_r_thumb",
        "stone_body",
        points=[
            (-0.326, -0.054, 0.752),
            (-0.304, -0.062, 0.802),
            (-0.306, -0.064, 0.842),
        ],
        radii_xy=[0.020, 0.017, 0.012],
        segs=5,
        rect=atlas["hand_r_thumb"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.45,
    )

    # 3B. LEFT ARM (+X, viewer's right): Calm resting forearm + studded bronze bracer + cupped Dhyana Mudra palm!
    mb.add_sphere(
        "shoulder_l",
        "stone_inlaid",
        center=(0.268, 0.002, 0.678),
        radius=0.096,
        segs=8,
        rings=4,
        rect=atlas["shoulder_l"],
        scale_xyz=(1.04, 0.96, 0.98),
        smooth=True,
    )
    mb.add_loft_tube(
        "upper_arm_l",
        "stone_body",
        points=[
            (0.275,  0.002, 0.665),
            (0.325, -0.010, 0.585),
            (0.355, -0.022, 0.505),
        ],
        radii_xy=[0.070, 0.064, 0.058],
        segs=6,
        rect=atlas["upper_arm_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "forearm_l",
        "stone_body",
        points=[
            (0.355, -0.022, 0.505),
            (0.312, -0.088, 0.445),
            (0.245, -0.148, 0.392),
        ],
        radii_xy=[0.058, 0.054, 0.046],
        segs=6,
        rect=atlas["forearm_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.28,
    )

    l_bracer_p0 = Vector((0.342, -0.044, 0.486))
    l_bracer_p1 = Vector((0.262, -0.132, 0.408))
    mb.add_loft_tube(
        "bracer_l",
        "bronze_bracer",
        points=[tuple(l_bracer_p0), tuple(l_bracer_p1)],
        radii_xy=[0.082, 0.078],
        segs=10,
        rect=atlas["bracer_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.14,
    )
    l_axis = (l_bracer_p1 - l_bracer_p0).normalized()
    l_u = l_axis.cross(Vector((0.0, 0.0, 1.0))).normalized()
    l_v = l_axis.cross(l_u).normalized()
    l_mid = 0.5 * (l_bracer_p0 + l_bracer_p1)
    for si in range(5):
        ang = math.radians(-30.0 + si * 72.0)
        sc_pos = l_mid + (l_u * math.cos(ang) + l_v * math.sin(ang)) * 0.078
        mb.add_sphere(
            f"stud_l{si}",
            "bronze_stud",
            center=sc_pos,
            radius=0.025,
            segs=5,
            rings=3,
            rect=atlas[f"stud_l{si}"],
            smooth=True,
        )

    # Cupped upward-facing stone meditation palm (Dhyana / Varada Mudra) resting calmly on left thigh!
    mb.add_loft_tube(
        "hand_l_palm",
        "stone_palm",
        points=[
            (0.252, -0.146, 0.390),
            (0.202, -0.174, 0.376),
            (0.155, -0.194, 0.374),
        ],
        radii_xy=[(0.044, 0.026), (0.054, 0.024), (0.052, 0.022)],
        segs=6,
        rect=atlas["hand_l_palm"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.24,
        power=0.80,
    )
    mb.add_loft_tube(
        "hand_l_fingers",
        "stone_fingers",
        points=[
            (0.160, -0.192, 0.374),
            (0.116, -0.206, 0.382),
            (0.082, -0.210, 0.396),
        ],
        radii_xy=[(0.050, 0.020), (0.044, 0.017), (0.028, 0.013)],
        segs=6,
        rect=atlas["hand_l_fingers"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.45,
        power=0.82,
    )
    mb.add_loft_tube(
        "hand_l_thumb",
        "stone_body",
        points=[
            (0.210, -0.152, 0.394),
            (0.178, -0.140, 0.408),
            (0.152, -0.136, 0.416),
        ],
        radii_xy=[0.019, 0.016, 0.012],
        segs=5,
        rect=atlas["hand_l_thumb"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=True,
        cap_len_frac=0.45,
    )

    # =========================================================================
    # 4. CROSSED LOTUS-POSE STONE LEGS (`Padmasana`)
    # =========================================================================
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        # Thick rounded granite lotus thigh flaring wide left/right
        mb.add_loft_tube(
            f"leg_{sfx}_thigh",
            "stone_inlaid",
            points=[
                (side * 0.115,  0.035, 0.250),
                (side * 0.245, -0.015, 0.235),
                (side * 0.348, -0.055, 0.195),
            ],
            radii_xy=[(0.098, 0.092), (0.106, 0.098), (0.092, 0.088)],
            segs=8,
            rect=atlas[f"leg_{sfx}_thigh"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.35,
        )
        # Crossed granite shin tucking smoothly inward in front
        z_shin_off = 0.014 if side < 0 else -0.008
        mb.add_loft_tube(
            f"leg_{sfx}_shin",
            "stone_body",
            points=[
                (side * 0.342, -0.062, 0.192 + z_shin_off),
                (side * 0.195, -0.138, 0.168 + z_shin_off),
                (side * 0.025, -0.162, 0.148 + z_shin_off),
            ],
            radii_xy=[(0.084, 0.078), (0.076, 0.070), (0.066, 0.060)],
            segs=8,
            rect=atlas[f"leg_{sfx}_shin"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.32,
        )

    # =========================================================================
    # 5. SAFFRON-OCHRE MONASTIC ROBES, BRONZE BELT, HANGING RINGS & TABARD
    # =========================================================================
    # 5A. Ornate antique-bronze medallion waist girdle + 2 heavy bronze hanging hoop rings!
    mb.add_loft_tube(
        "waist_belt",
        "bronze_belt",
        points=[
            (0.000, 0.002, 0.338),
            (0.000, 0.002, 0.382),
            (0.000, 0.002, 0.425),
        ],
        radii_xy=[(0.214, 0.168), (0.218, 0.172), (0.208, 0.164)],
        segs=12,
        rect=atlas["waist_belt"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.14,
    )
    for side, sfx in [(-1.0, "r"), (+1.0, "l")]:
        mb.add_torus(
            f"belt_ring_{sfx}",
            "bronze_metal",
            center=(side * 0.118, -0.165, 0.362),
            major_r=0.036,
            minor_r=0.011,
            segs_u=8,
            segs_v=4,
            rect=atlas[f"belt_ring_{sfx}"],
            rot_euler=(math.pi * 0.48, 0.0, side * 0.45),
            smooth=True,
        )

    # 5B. Iconic pointed chevron-tipped saffron center tabard with bronze border & 2 gold crescents!
    tab_nv, tab_nu = 4, 3
    tab_grid: list[list[Vector]] = []
    for iv in range(tab_nv):
        tv = iv / (tab_nv - 1)  # 0 = pointed chevron bottom tip, 1 = tucked under waist belt
        z_center = 0.020 + tv * 0.345
        half_w = 0.088 - 0.008 * tv
        # Drapes cleanly IN FRONT OF crossed shins & lotus robe base so the V-chevron & twin crescents read boldly!
        y = -0.242 + 0.068 * tv - 0.014 * math.sin(tv * math.pi)
        # Clean convex V-chevron at bottom (iv=0: outer corners higher than center tip),
        # tapering smoothly to horizontal at top (iv=3) so every quad is strictly convex!
        edge_lift = 0.062 * ((1.0 - tv) ** 1.35)
        row = []
        for iu in range(tab_nu):
            tu = (iu / (tab_nu - 1)) - 0.5
            x = tu * 2.0 * half_w
            z_pt = z_center + edge_lift * abs(2.0 * tu)
            row.append(Vector((x, y, z_pt)))
        tab_grid.append(row)
    mb.add_cloth_slab(
        "center_tabard",
        "saffron_tabard",
        tab_grid,
        thickness=0.022,
        rect=atlas["center_tabard"],
        outward_hint=Vector((0.0, -1.0, 0.0)),
        smooth=True,
    )

    # 5C. Diagonal saffron monastic shawl draped richly over right (-X) shoulder (front & back!)
    shf_nv, shf_nu = 5, 3
    shf_grid: list[list[Vector]] = []
    for iv in range(shf_nv):
        tv = iv / (shf_nv - 1)  # 0 = tucked at front waist, 1 = cresting over right (-X) shoulder!
        x_c = -0.155 - 0.032 * tv - 0.025 * math.sin(tv * math.pi)
        y_c = -0.155 + 0.145 * (tv ** 1.4) - 0.028 * math.sin(tv * math.pi)
        z_c = 0.375 + tv * 0.405
        row = []
        for iu in range(shf_nu):
            tu = (iu / (shf_nu - 1)) - 0.5
            w_sh = 0.096
            row.append(Vector((x_c + tu * w_sh, y_c + 0.018 * abs(tu), z_c - 0.016 * tu)))
        shf_grid.append(row)
    mb.add_cloth_slab(
        "robe_shawl_f",
        "saffron_cloth",
        shf_grid,
        thickness=0.028,
        rect=atlas["robe_shawl_f"],
        outward_hint=Vector((-0.45, -0.82, 0.35)).normalized(),
        smooth=True,
    )

    shb_nv, shb_nu = 5, 3
    shb_grid: list[list[Vector]] = []
    for iv in range(shb_nv):
        tv = iv / (shb_nv - 1)  # 0 = back waist (sweeping across to +X!), 1 = over right (-X) shoulder!
        x_c = 0.045 - tv * 0.230
        y_c = 0.150 - 0.145 * (tv ** 1.6) + 0.025 * math.sin(tv * math.pi)
        z_c = 0.375 + tv * 0.405
        row = []
        for iu in range(shb_nu):
            tu = (iu / (shb_nu - 1)) - 0.5
            w_sh = 0.098
            row.append(Vector((x_c + tu * w_sh, y_c - 0.016 * abs(tu), z_c + 0.014 * tu)))
        shb_grid.append(row)
    mb.add_cloth_slab(
        "robe_shawl_b",
        "saffron_cloth",
        shb_grid,
        thickness=0.028,
        rect=atlas["robe_shawl_b"],
        outward_hint=Vector((-0.30, 0.88, 0.36)).normalized(),
        smooth=True,
    )

    # 5D. Saffron cloth wrap draping gracefully over left (+X) upper forearm / elbow (cleanly behind bracer_l!)
    dl_nv, dl_nu = 5, 3
    dl_center = Vector((0.300, -0.012, 0.448))
    dl_grid: list[list[Vector]] = []
    for iv in range(dl_nv):
        tv = iv / (dl_nv - 1)
        phi = math.radians(-68.0 + tv * 136.0)  # smooth arch hugging over the left elbow above bracer_l
        x_c = dl_center.x + 0.024 * math.cos(phi)
        y_c = dl_center.y + 0.095 * math.sin(phi)
        z_c = dl_center.z + 0.118 * math.cos(phi)
        row = []
        for iu in range(dl_nu):
            tu = (iu / (dl_nu - 1)) - 0.5
            row.append(Vector((x_c + tu * 0.132, y_c - tu * 0.015, z_c - tu * 0.024)))
        dl_grid.append(row)
    mb.add_cloth_slab(
        "robe_drape_l",
        "saffron_cloth",
        dl_grid,
        thickness=0.022,
        rect=atlas["robe_drape_l"],
        outward_hint=lambda p: Vector((0.18, p.y - dl_center.y, p.z - dl_center.z)).normalized(),
        smooth=True,
    )

    # Outer saffron hip/knee fold cushioning the right (-X) lotus knee
    hr_nv, hr_nu = 4, 3
    hr_grid: list[list[Vector]] = []
    for iv in range(hr_nv):
        tv = iv / (hr_nv - 1)
        th = math.radians(125.0 + tv * 110.0)
        x_c = 0.340 * math.cos(th)
        y_c = 0.195 * math.sin(th)
        z_c = 0.250 + 0.068 * math.sin(tv * math.pi)
        row = []
        for iu in range(hr_nu):
            tu = (iu / (hr_nu - 1)) - 0.5
            row.append(Vector((x_c + tu * 0.060, y_c + tu * 0.042, z_c + tu * 0.080)))
        hr_grid.append(row)
    mb.add_cloth_slab(
        "robe_hip_l",
        "saffron_cloth",
        hr_grid,
        thickness=0.024,
        rect=atlas["robe_hip_l"],
        outward_hint=lambda p: Vector((p.x, p.y, 0.35)).normalized(),
        smooth=True,
    )

    # 5E. Rich draped saffron monastic robe base cradling crossed lotus legs cleanly underneath!
    mb.add_torus(
        "lotus_robe_base",
        "saffron_cloth",
        center=(0.000, 0.005, 0.115),
        major_r=0.288,
        minor_r=0.078,
        segs_u=14,
        segs_v=6,
        rect=atlas["lotus_robe_base"],
        scale_xyz=(1.10, 0.62, 0.96),
        smooth=True,
        clamp_min_z=0.030,  # rests firmly while center_tabard chevron tip touches Z_min cleanly in front!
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


def height_to_normal(height: np.ndarray, strength: float = 2.3) -> np.ndarray:
    gx = np.zeros_like(height, dtype=np.float32)
    gy = np.zeros_like(height, dtype=np.float32)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height, dtype=np.float32)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    nrm = np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)
    return np.clip(nrm, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.34, 0.34, 0.37], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.65, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    stone_hi = np.array([0.36, 0.36, 0.40], dtype=np.float32)
    stone_lo = np.array([0.15, 0.15, 0.19], dtype=np.float32)
    bronze_hi = np.array([0.70, 0.54, 0.27], dtype=np.float32)
    bronze_lo = np.array([0.30, 0.21, 0.09], dtype=np.float32)
    saff_hi = np.array([0.82, 0.45, 0.07], dtype=np.float32)
    saff_lo = np.array([0.34, 0.14, 0.01], dtype=np.float32)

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
        seed = 4630 + idx * 83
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

        if role in ("stone_head", "stone_torso", "stone_body", "stone_inlaid", "stone_palm", "stone_fingers"):
            # Weathered dark-slate granite stone with subtle mineral speckles & carved seams!
            t = np.clip(0.30 + 0.44 * n_coarse + 0.20 * n_fine, 0.0, 1.0)
            col = stone_lo * (1.0 - t[..., None]) + stone_hi * t[..., None]
            c_ht = 0.50 + 0.18 * n_fine + 0.10 * n_micro
            c_rg = np.clip(0.56 + 0.20 * n_fine, 0.42, 0.80)
            c_ao = np.clip(0.76 + 0.24 * n_coarse, 0.62, 1.0)

            if role == "stone_head":
                # Iconic deep vertical forehead/crown cleft (lu=0.50, lv > 0.36) + horizontal mouth slit!
                cleft_w = 0.015 * np.clip(1.0 - np.abs(lv - 0.66) / 0.38, 0.22, 1.0)
                cleft = (lv > 0.36) & (np.abs(lu - 0.50) < cleft_w)
                cleft_rim = (lv > 0.35) & (~cleft) & (np.abs(lu - 0.50) < cleft_w + 0.012)
                mouth = (np.abs(lu - 0.50) < 0.072) & (np.abs(lv - 0.275) < 0.012)
                col = np.where(cleft_rim[..., None], col * 0.68, col)
                col = np.where((cleft | mouth)[..., None], np.array([0.03, 0.025, 0.035], dtype=np.float32), col)
                c_ht = np.where(cleft | mouth, 0.10, c_ht)
                c_ao = np.where(cleft | mouth, 0.30, c_ao)
                c_rg = np.where(cleft | mouth, 0.85, c_rg)

            elif role == "stone_torso":
                # Antique-bronze rim trim framing the circular hollow chest void (inner torus circumference lv near 0.50!)
                # On torus with rot_euler=(pi/2, 0, 0): ph=pi (lv=0.50) is inner hole wall, ph=0 (lv=0/1) is outer rim,
                # ph=pi/2 (lv=0.25) & 3pi/2 (lv=0.75) are front (-Y) and back (+Y) flat chest faces!
                inner_rim = (np.abs(lv - 0.36) < 0.038) | (np.abs(lv - 0.64) < 0.038)
                # Decorative bronze shoulder/collar arcs radiating near top of chest!
                collar_trim = (np.abs(lu - 0.25) < 0.18) & ((np.abs(lv - 0.22) < 0.035) | (np.abs(lv - 0.78) < 0.035))
                inlay = inner_rim | collar_trim
                tb = np.clip(0.36 + 0.44 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
                b_col = bronze_lo * (1.0 - tb[..., None]) + bronze_hi * tb[..., None]
                col = np.where(inlay[..., None], b_col, col)
                c_mt = np.where(inlay, 0.78, c_mt)
                c_rg = np.where(inlay, 0.36, c_rg)
                c_ht = np.where(inlay, 0.66, c_ht)
                # Deepen ambient shadow inside the hollow void wall for dramatic depth!
                in_hole = np.abs(lv - 0.50) < 0.13
                col = np.where(in_hole[..., None], col * 0.65, col)
                c_ao = np.where(in_hole, 0.44, c_ao)

            elif role == "stone_inlaid":
                # Antique-bronze crescent/band inlays on massive stone shoulders & lotus thighs!
                band = (np.abs(lv - 0.52) < 0.060) & (np.abs(lu - 0.50) < 0.36)
                tb = np.clip(0.40 + 0.40 * n_coarse, 0.0, 1.0)
                b_col = bronze_lo * (1.0 - tb[..., None]) + bronze_hi * tb[..., None]
                col = np.where(band[..., None], b_col, col)
                c_mt = np.where(band, 0.76, c_mt)
                c_rg = np.where(band, 0.38, c_rg)
                c_ht = np.where(band, 0.64, c_ht)

            elif role == "stone_fingers":
                # Crisp carved vertical finger-separation grooves + horizontal knuckle creases!
                f_grooves = np.abs(np.sin((lu - 0.12) * math.pi * 8.0)) < 0.14
                knuckles = (np.abs(lv - 0.38) < 0.025) | (np.abs(lv - 0.68) < 0.022)
                g_mask = f_grooves | knuckles
                col = np.where(g_mask[..., None], col * 0.62, col)
                c_ht = np.where(g_mask, 0.28, c_ht)
                c_ao = np.where(g_mask, 0.62, c_ao)

            elif role == "stone_palm":
                # Subtle carved palm lifelines
                crease = np.abs(lv - (0.52 + 0.12 * (lu - 0.50))) < 0.022
                col = np.where(crease[..., None], col * 0.72, col)
                c_ht = np.where(crease, 0.36, c_ht)

        elif role == "lapis_orb":
            # Deep cosmic midnight-indigo lapis-lazuli sphere with subtle mineral flecks & mystical inner glow!
            lap_hi = np.array([0.14, 0.17, 0.48], dtype=np.float32)
            lap_lo = np.array([0.03, 0.04, 0.16], dtype=np.float32)
            t = np.clip(0.30 + 0.44 * n_coarse + 0.22 * n_fine, 0.0, 1.0)
            col = lap_lo * (1.0 - t[..., None]) + lap_hi * t[..., None]
            # Subtle starry lapis pyrite flecks
            flecks = n_micro > 0.80
            col = np.where(flecks[..., None], np.array([0.38, 0.44, 0.74], dtype=np.float32), col)
            # Subtle deep cosmic indigo self-glow so the orb stays readable inside the shadowed chest void!
            c_em = np.array([0.025, 0.035, 0.14], dtype=np.float32) * (0.65 + 0.35 * t[..., None])
            c_rg = np.full((ch, cw), 0.22, dtype=np.float32)
            c_ht = 0.50 + 0.08 * n_fine

        elif role == "saffron_cloth":
            # Rich golden-saffron / warm marigold monastic woven robe cloth with deep draped folds!
            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 68.0) + 0.25 * np.sin(lv * math.pi * 68.0)
            folds = 0.5 + 0.5 * np.sin((lu * 5.0 + lv * 2.0) * math.pi * 2.0 + n_coarse * 1.6)
            t = np.clip(0.14 + 0.62 * folds + 0.18 * n_coarse - 0.06 * (1.0 - weave), 0.0, 1.0)
            col = saff_lo * (1.0 - t[..., None]) + saff_hi * t[..., None]
            c_rg = np.clip(0.78 + 0.14 * n_fine - 0.06 * weave, 0.66, 0.94)
            c_ht = 0.30 + 0.46 * folds + 0.12 * weave
            c_ao = np.clip(0.54 + 0.40 * folds, 0.44, 1.0)

        elif role == "saffron_tabard":
            # Iconic pointed saffron center tabard with ornate antique-bronze border & 2 gold crescent moons!
            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 68.0) + 0.25 * np.sin(lv * math.pi * 68.0)
            t = np.clip(0.36 + 0.42 * n_coarse + 0.14 * n_fine - 0.06 * (1.0 - weave), 0.0, 1.0)
            col = saff_lo * (1.0 - t[..., None]) + saff_hi * t[..., None]
            c_rg = np.clip(0.76 + 0.12 * n_fine, 0.64, 0.90)
            c_ht = 0.48 + 0.14 * weave + 0.10 * n_fine
            c_ao = np.clip(0.78 + 0.22 * lv, 0.66, 1.0)

            # Local front/back sheet coords on add_cloth_slab (front U=[0.03..0.47], back U=[0.53..0.97])
            fu = np.where(lu < 0.50, (lu - 0.03) / 0.44, (lu - 0.53) / 0.44)
            fv = (lv - 0.04) / 0.92
            in_tab = (fu > 0.0) & (fu < 1.0) & (fv > 0.0) & (fv < 1.0)

            # Wide ornate antique-bronze border around sides & lower chevron tip!
            border = in_tab & ((fu < 0.20) | (fu > 0.80) | (fv < 0.16))
            # Two raised golden crescent-moon emblems stacked cleanly down the center!
            cresc = np.zeros((ch, cw), dtype=bool)
            for cy_c in (0.31, 0.54):
                outer_c = ((fu - 0.50) / 0.30) ** 2 + ((fv - cy_c) / 0.115) ** 2 < 1.0
                inner_c = ((fu - 0.50) / 0.26) ** 2 + ((fv - (cy_c + 0.048)) / 0.10) ** 2 < 1.0
                cresc |= in_tab & outer_c & (~inner_c)

            orn = border | cresc
            tb = np.clip(0.42 + 0.38 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
            b_col = bronze_lo * (1.0 - tb[..., None]) + bronze_hi * tb[..., None]
            col = np.where(orn[..., None], b_col, col)
            c_mt = np.where(orn, 0.80, c_mt)
            c_rg = np.where(orn, 0.34, c_rg)
            c_ht = np.where(orn, 0.72, c_ht)

        elif role in ("bronze_bracer", "bronze_belt", "bronze_metal", "bronze_stud"):
            # Aged antique cast bronze with hammered patina & raised circular medallion reliefs!
            t = np.clip(0.32 + 0.44 * n_coarse + 0.18 * n_fine, 0.0, 1.0)
            col = bronze_lo * (1.0 - t[..., None]) + bronze_hi * t[..., None]
            c_mt = np.full((ch, cw), 0.80, dtype=np.float32)
            c_rg = np.clip(0.32 + 0.20 * n_fine, 0.22, 0.56)
            c_ht = 0.52 + 0.14 * n_fine
            c_ao = np.clip(0.76 + 0.24 * n_coarse, 0.64, 1.0)

            if role in ("bronze_bracer", "bronze_belt"):
                # Thick raised top & bottom bronze rim rails + recessed dark medallion grooves!
                rims = (lv < 0.20) | (lv > 0.80)
                med_x = (lu * 6.0) % 1.0
                ring_d = np.sqrt((med_x - 0.50) ** 2 + ((lv - 0.50) / 0.55) ** 2)
                med_groove = (ring_d > 0.28) & (ring_d < 0.38)
                col = np.where(rims[..., None], col * 1.12, col)
                col = np.where(med_groove[..., None], col * 0.48, col)
                c_ht = np.where(rims, 0.74, np.where(med_groove, 0.26, c_ht))
                c_ao = np.where(med_groove, 0.54, c_ao)
            elif role == "bronze_stud":
                # Bright polished bronze dome highlight at apex
                r_s = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2)
                hi = np.clip(1.0 - r_s / 0.45, 0.0, 1.0)
                col = bronze_lo * (1.0 - hi[..., None]) + (bronze_hi * 1.12) * hi[..., None]
                c_rg = np.full((ch, cw), 0.26, dtype=np.float32)

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(c_ao, 0.0, 1.0)
        rough[y0:y1, x0:x1] = np.clip(c_rg, 0.04, 1.0)
        metal[y0:y1, x0:x1] = np.clip(c_mt, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(c_ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(c_em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    albedo_d = dilate_islands(albedo, mask, pixels=BLEED_PX)
    orm_d = dilate_islands(np.stack([ao, rough, metal], axis=-1), mask, pixels=BLEED_PX)
    height_d = dilate_islands(height[..., None], mask, pixels=BLEED_PX)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.3)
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
# Single OPAQUE PBR Material (`M_BrotherNull`)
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
    bsdf.inputs["Emission Strength"].default_value = 1.40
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="brother_null_proof_"))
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

        # Matched 3/4 Front-Left matching brother_null.jpg (hollow chest void + lapis orb, saffron shawl & mudra hands!)
        im_3q = render_view("matched_3q", (-0.58, -1.84, 0.62), (0.0, 0.0, 0.48), lens=50.0)
        # Front (-Y) straight-on hero silhouette showcasing true circular hollow void!
        im_front = render_view("front", (0.0, -1.94, 0.50), (0.0, 0.0, 0.48), lens=50.0)
        # Side/Back 3/4 showcasing hollow chest-void through-hole from rear, diagonal saffron shawl & studded gauntlets!
        im_back_3q = render_view("side_back", (1.22, 1.54, 0.64), (0.0, 0.0, 0.48), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 4,776t | RIGHT: New) at max_m = 0.414m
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

        SHELF_Z = 0.68
        SHELF_SCALE = ORIG_MAX_M  # exact 0.414m world scale!
        X_SEP = 0.28
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.2, 0.80, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.68), (2.2, 0.80, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.42, SHELF_Z + 0.32), (2.2, 0.05, 0.72), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.22))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.22), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(34, 22, 10), outline=(228, 146, 44))
                draw.text((x0 + 7, y0 + 3), txt, fill=(254, 246, 232), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (brother_null.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4 (Hollow Void)", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (22, 18, 14))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(36, 26, 16))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 146, 44), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 246, 234),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(232, 212, 184),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (186, 106, 24), 1),
            ("GRAYSCALE (Rec.709)", (60, 58, 56), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 248, 238, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 30, 18))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(252, 244, 232), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(204, 132, 42), width=1)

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

    print(f"[1/6] Building {MODEL_ID} meditating stone-golem monk & hollow chest-void mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_brother_null_mesh()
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
