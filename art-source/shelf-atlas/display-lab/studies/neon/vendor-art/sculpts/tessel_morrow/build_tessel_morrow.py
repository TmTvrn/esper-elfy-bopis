#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Tessel Morrow (`tessel_morrow`, Gallery #610, Heroes)

Sleek dark-fantasy martial warrior with an iconic split-aspect diamond/mantis head: smooth cracked
pale ash-gray stone/chitin on his right half (-X) with a calm ice-blue narrow alien eye, and a
jagged crimson-scarlet oni flame-mask on his left half (+X) erupting upward into 3 swept crimson
flame-horns with a blazing incandescent red eye and snarling white-fanged half-grin. Wears a thick
ash-gray coiled neck scarf with two dramatic wind-swept trailing ribbons streaming to -X, a fitted
midnight-indigo asymmetric kimono tunic trimmed with pale silver-white double borders and a round
pale-silver waist disc clasp, voluminous deeply-pleated navy hakama trousers cinched with pale
silver ankle cuffs, and matte charcoal-black split-toe (cloven tabi) high-heeled ninja boots with
pale instep straps. Slender ash-gray veined arms emerge from flaring 3/4 kimono sleeves — his right
clawed hand hangs loosely at his side (-X) while his raised left clawed hand (+X) touches his
crimson demon mask.

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `tessel_morrow`:
  - Target budget: ~1,600–2,200 tris (~55–68% reduction vs 4,912 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_TesselMorrow`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero global UV overlaps!)
  - Exact engine root node name: "tessel_morrow"
  - Extras: {"model": "tessel_morrow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tessel_morrow"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tessel_morrow.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tessel_morrow"
ASSET_NAME = "tessel_morrow"
DISPLAY_NAME = "Tessel Morrow"
GALLERY_ID = 610
COLLECTION = "Heroes"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TesselMorrow"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 4912
ORIG_MAX_M = 0.547
ORIG_DIMS_BLENDER = [0.6032, 0.3133, 1.0]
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
        deform_fn=None,
    ):
        """Watertight UV sphere with equator (lu=0.50, lv=0.50) facing straight -Y!"""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                q = deform_fn(q, p)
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
        pleat_amp: float = 0.0,
        pleat_freq: int = 6,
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
            # Fade pleats cleanly to 0 at start & end rings so caps stay flat & smooth
            t_ring = math.sin(math.pi * i / max(1, n_pts - 1)) if n_pts > 2 else 0.0
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                pm = 1.0 + pleat_amp * t_ring * math.cos(th * pleat_freq)
                px = math.cos(th) * rxi * pm
                py = math.sin(th) * ryi * pm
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
# UV Atlas Layout — 44 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single one of the 44 watertight shells gets its OWN dedicated UV rectangle with
    pad >= 0.0068 (~14px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A: Hero Split-Face Head & Crimson Oni Flame-Mask (u=[0.00..0.50], v=[0.62..1.00])
    # Huge hero head island on left + 5 dedicated slots for neck, brow crest, and 3 flame horns!
    atlas["head_base"] = AtlasRect("head_base", "split_head", 0.0072, 0.6272, 0.2728, 0.9928)
    atlas.update(build_grid_rects([
        ("mask_brow",    "crimson_mask", {}),
        ("flame_horn_0", "crimson_mask", {}),
        ("flame_horn_1", "crimson_mask", {}),
        ("flame_horn_2", "crimson_mask", {}),
        ("neck",         "ash_skin",     {}),
        ("waist_clasp",  "silver_clasp", {}),
    ], cols=2, rows=3, u0=0.28, v0=0.62, u1=0.50, v1=1.00, pad=0.0068))

    # Zone B: Midnight-Indigo Kimono Tunic, Peplum, Sleeves & Pleated Hakama (u=[0.50..1.00], v=[0.50..1.00])
    atlas.update(build_grid_rects([
        ("tunic_torso",  "kimono_torso",  {}),
        ("tunic_peplum", "kimono_peplum", {}),
        ("hakama_r",     "hakama_leg",    {}),
        ("hakama_l",     "hakama_leg",    {}),
        ("sleeve_r",     "kimono_sleeve", {}),
        ("sleeve_l",     "kimono_sleeve", {}),
        ("pelvis_hub",   "navy_cloth",    {}),
        ("scarf_collar", "ash_scarf",     {}),
        ("scarf_tail_0", "ash_scarf",     {}),
    ], cols=3, rows=3, u0=0.50, v0=0.50, u1=1.00, v1=1.00, pad=0.0068))

    # Zone C: Slender Ash-Gray Veined Arms, Hands, Clawed Fingers & 2nd Scarf Tail (u=[0.00..0.50], v=[0.00..0.62])
    atlas["scarf_tail_1"] = AtlasRect("scarf_tail_1", "ash_scarf", 0.0072, 0.4872, 0.4928, 0.6128)
    atlas.update(build_grid_rects([
        ("upper_arm_r", "ash_skin", {}),
        ("forearm_r",   "ash_skin", {}),
        ("hand_r_palm", "ash_skin", {}),
        ("finger_r0",   "ash_skin", {}),
        ("finger_r1",   "ash_skin", {}),
        ("finger_r2",   "ash_skin", {}),
        ("upper_arm_l", "ash_skin", {}),
        ("forearm_l",   "ash_skin", {}),
        ("hand_l_palm", "ash_skin", {}),
        ("finger_l0",   "ash_skin", {}),
        ("finger_l1",   "ash_skin", {}),
        ("finger_l2",   "ash_skin", {}),
    ], cols=4, rows=3, u0=0.00, v0=0.00, u1=0.50, v1=0.48, pad=0.0068))

    # Zone D: Split-Toe Black Tabi High-Heeled Boots, Ankle Cuffs & Instep Straps (u=[0.50..1.00], v=[0.00..0.50])
    atlas.update(build_grid_rects([
        ("cuff_r",       "silver_cuff", {}),
        ("cuff_l",       "silver_cuff", {}),
        ("boot_strap_r", "silver_cuff", {}),
        ("boot_strap_l", "silver_cuff", {}),
        ("boot_ankle_r", "black_boot",  {}),
        ("boot_ankle_l", "black_boot",  {}),
        ("boot_vamp_r",  "black_boot",  {}),
        ("boot_vamp_l",  "black_boot",  {}),
        ("boot_toe_r0",  "black_toe",   {}),
        ("boot_toe_r1",  "black_toe",   {}),
        ("boot_toe_l0",  "black_toe",   {}),
        ("boot_toe_l1",  "black_toe",   {}),
        ("boot_heel_r",  "black_boot",  {}),
        ("boot_heel_l",  "black_boot",  {}),
    ], cols=4, rows=4, u0=0.50, v0=0.00, u1=1.00, v1=0.50, pad=0.0068))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Tessel Morrow (~1,800 tris, Single Outward Assembly!)
# ---------------------------------------------------------------------------
def build_tessel_morrow_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. SPLIT-ASPECT DIAMOND/MANTIS HEAD, CRIMSON ONI MASK & 3 FLAME-HORNS
    # =========================================================================
    def mantis_deform(q: Vector, unit_p: Vector) -> Vector:
        # Wide angular alien cheekbones at upper equator, crisp tapered pointed chin below!
        z_norm = unit_p.z  # -1 (chin) .. +1 (crown)
        x_scale = 1.0 + 0.34 * math.exp(-((z_norm - 0.18) / 0.42) ** 2) - 0.56 * max(0.0, -z_norm) ** 1.25
        y_scale = 1.0 - 0.32 * max(0.0, -z_norm) ** 1.20
        # Slight forward snout projection around brow/cheekbones
        y_shift = -0.014 * max(0.0, -unit_p.y) * math.exp(-((z_norm + 0.05) / 0.55) ** 2)
        return Vector((q.x * x_scale, q.y * y_scale + y_shift, q.z))

    head_c = (0.010, -0.016, 0.858)
    mb.add_sphere(
        "head_base",
        "split_head",
        center=head_c,
        radius=0.068,
        segs=12,
        rings=6,
        rect=atlas["head_base"],
        scale_xyz=(1.02, 0.96, 1.14),
        rot_euler=(-0.05, 0.0, 0.05),
        smooth=True,
        deform_fn=mantis_deform,
    )

    # Slender pale ash-gray neck entering head cleanly
    mb.add_loft_tube(
        "neck",
        "ash_skin",
        points=[
            (0.008, -0.002, 0.728),
            (0.009, -0.010, 0.768),
            (0.010, -0.016, 0.808),
        ],
        radii_xy=[0.029, 0.025, 0.024],
        segs=6,
        rect=atlas["neck"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )

    # Sculpted 3D crimson oni mask brow/cheek crest hugging the +X half of the forehead!
    mb.add_loft_tube(
        "mask_brow",
        "crimson_mask",
        points=[
            (0.012, -0.066, 0.908),
            (0.048, -0.070, 0.898),
            (0.076, -0.046, 0.882),
        ],
        radii_xy=[(0.014, 0.016), (0.018, 0.020), (0.014, 0.016)],
        segs=5,
        rect=atlas["mask_brow"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.45,
    )

    # 3 dramatic S-curved swept crimson oni flame-horns erupting from the +X demon mask!
    horn_specs = [
        ("flame_horn_0", [
            (0.020, -0.048, 0.905),
            (0.032, -0.034, 0.946),
            (0.048, -0.010, 0.982),
            (0.060,  0.010, 1.002),
        ], [0.016, 0.012, 0.007, 0.0025]),
        ("flame_horn_1", [
            (0.046, -0.046, 0.896),
            (0.070, -0.028, 0.940),
            (0.096, -0.004, 0.976),
            (0.114,  0.014, 0.996),
        ], [0.017, 0.012, 0.007, 0.0025]),
        ("flame_horn_2", [
            (0.064, -0.032, 0.880),
            (0.092, -0.016, 0.906),
            (0.118,  0.004, 0.936),
            (0.132,  0.018, 0.952),
        ], [0.014, 0.010, 0.006, 0.0025]),
    ]
    for hnm, hpts, hrads in horn_specs:
        mb.add_loft_tube(
            hnm,
            "crimson_mask",
            points=hpts,
            radii_xy=hrads,
            segs=5,
            rect=atlas[hnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.65,
        )

    # =========================================================================
    # 2. ASH-GRAY WRAPPED NECK SCARF + 2 WIND-SWEPT TRAILING RIBBONS (-X)
    # =========================================================================
    mb.add_loft_tube(
        "scarf_collar",
        "ash_scarf",
        points=[
            (0.008,  0.002, 0.728),
            (0.008, -0.002, 0.756),
            (0.008, -0.006, 0.782),
        ],
        radii_xy=[(0.056, 0.050), (0.060, 0.052), (0.052, 0.046)],
        segs=10,
        rect=atlas["scarf_collar"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.22,
    )

    # Two dramatic tattered ash-gray scarf ribbons anchored solidly inside scarf_collar!
    tail_defs = [
        ("scarf_tail_0", 0.758, 0.625, 0.022, -0.355, 0.024, 0.036, 0.0),
        ("scarf_tail_1", 0.742, 0.545, 0.028, -0.315, 0.022, 0.038, 1.3),
    ]
    for tnm, zs, ze, yb, xe, wb, wt, ph in tail_defs:
        nv_t, nu_t = 2, 5
        t_grid: list[list[Vector]] = []
        for iv in range(nv_t):
            tv = iv / (nv_t - 1) - 0.5
            row = []
            for iu in range(nu_t):
                tu = iu / (nu_t - 1)
                x = 0.002 + tu * (xe - 0.002)
                y = yb + 0.058 * tu + 0.016 * math.sin(tu * math.pi * 2.0 + ph)
                z_mid = zs + (ze - zs) * (tu ** 1.15) + 0.018 * math.sin(tu * math.pi * 1.5 + ph)
                w_local = wb + (wt - wb) * tu
                row.append(Vector((x, y, z_mid + tv * w_local)))
            t_grid.append(row)
        mb.add_cloth_slab(
            tnm,
            "ash_scarf",
            t_grid,
            thickness=0.011,
            rect=atlas[tnm],
            outward_hint=Vector((0.0, -1.0, 0.25)).normalized(),
            smooth=True,
        )

    # =========================================================================
    # 3. FITTED MIDNIGHT-INDIGO ASYMMETRIC KIMONO TUNIC, PEPLUM & SILVER CLASP
    # =========================================================================
    mb.add_loft_tube(
        "tunic_torso",
        "kimono_torso",
        points=[
            (0.004,  0.004, 0.545),
            (0.004,  0.000, 0.585),
            (0.006, -0.004, 0.642),
            (0.008, -0.004, 0.700),
            (0.008,  0.000, 0.742),
        ],
        radii_xy=[
            (0.068, 0.056),
            (0.058, 0.049),
            (0.072, 0.056),
            (0.094, 0.064),
            (0.078, 0.054),
        ],
        segs=10,
        rect=atlas["tunic_torso"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.22,
    )

    # Flared asymmetric kimono lower peplum/skirt overlapping upper hakama trousers!
    mb.add_loft_tube(
        "tunic_peplum",
        "kimono_peplum",
        points=[
            (-0.006, -0.004, 0.464),
            ( 0.000, -0.002, 0.514),
            ( 0.004,  0.002, 0.564),
        ],
        radii_xy=[
            (0.106, 0.084),
            (0.088, 0.072),
            (0.068, 0.058),
        ],
        segs=10,
        rect=atlas["tunic_peplum"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.14,
    )

    # Iconic round pale-silver / bone disc clasp button at front waist crossover!
    mb.add_loft_tube(
        "waist_clasp",
        "silver_clasp",
        points=[
            (-0.006, -0.046, 0.568),
            (-0.006, -0.062, 0.568),
        ],
        radii_xy=[0.021, 0.020],
        segs=8,
        rect=atlas["waist_clasp"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.14,
    )

    # =========================================================================
    # 4. FLARING 3/4 KIMONO SLEEVES, ASH-GRAY VEINED ARMS & CLAWED HANDS
    # =========================================================================
    # 4A. RIGHT ARM (-X, viewer's left): Hanging relaxed down-outward with flaring kimono sleeve!
    mb.add_loft_tube(
        "sleeve_r",
        "kimono_sleeve",
        points=[
            (-0.068,  0.000, 0.715),
            (-0.116, -0.008, 0.640),
            (-0.158, -0.016, 0.556),
        ],
        radii_xy=[0.040, 0.044, 0.052],
        segs=8,
        rect=atlas["sleeve_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.16,
    )
    mb.add_loft_tube(
        "upper_arm_r",
        "ash_skin",
        points=[
            (-0.075,  0.000, 0.705),
            (-0.125, -0.008, 0.625),
            (-0.168, -0.018, 0.538),
        ],
        radii_xy=[0.023, 0.021, 0.019],
        segs=6,
        rect=atlas["upper_arm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "forearm_r",
        "ash_skin",
        points=[
            (-0.168, -0.018, 0.542),
            (-0.194, -0.028, 0.468),
            (-0.214, -0.036, 0.398),
            (-0.222, -0.038, 0.355),
        ],
        radii_xy=[0.019, 0.018, 0.015, 0.014],
        segs=6,
        rect=atlas["forearm_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_sphere(
        "hand_r_palm",
        "ash_skin",
        center=(-0.224, -0.038, 0.342),
        radius=0.019,
        segs=6,
        rings=3,
        rect=atlas["hand_r_palm"],
        scale_xyz=(0.95, 0.75, 1.20),
        smooth=True,
    )
    r_fingers = [
        ("finger_r0", [(-0.218, -0.044, 0.338), (-0.194, -0.050, 0.312), (-0.184, -0.044, 0.292)]),
        ("finger_r1", [(-0.224, -0.042, 0.330), (-0.228, -0.046, 0.294), (-0.212, -0.038, 0.264)]),
        ("finger_r2", [(-0.232, -0.032, 0.332), (-0.244, -0.030, 0.298), (-0.234, -0.024, 0.270)]),
    ]
    for fnm, fpts in r_fingers:
        mb.add_loft_tube(
            fnm,
            "ash_skin",
            points=fpts,
            radii_xy=[0.008, 0.006, 0.003],
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=True,
            cap_len_frac=0.45,
        )

    # 4B. LEFT ARM (+X, viewer's right): Dramatic elbow out -> forearm rising to touch crimson demon mask!
    mb.add_loft_tube(
        "sleeve_l",
        "kimono_sleeve",
        points=[
            (0.082,  0.000, 0.714),
            (0.146, -0.014, 0.666),
            (0.205, -0.028, 0.625),
        ],
        radii_xy=[0.040, 0.044, 0.052],
        segs=8,
        rect=atlas["sleeve_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.16,
    )
    mb.add_loft_tube(
        "upper_arm_l",
        "ash_skin",
        points=[
            (0.086,  0.000, 0.706),
            (0.148, -0.015, 0.662),
            (0.210, -0.030, 0.622),
        ],
        radii_xy=[0.023, 0.021, 0.019],
        segs=6,
        rect=atlas["upper_arm_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "forearm_l",
        "ash_skin",
        points=[
            (0.210, -0.030, 0.625),
            (0.204, -0.042, 0.705),
            (0.190, -0.052, 0.785),
            (0.172, -0.056, 0.835),
        ],
        radii_xy=[0.019, 0.018, 0.016, 0.014],
        segs=6,
        rect=atlas["forearm_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.35,
    )
    mb.add_sphere(
        "hand_l_palm",
        "ash_skin",
        center=(0.162, -0.056, 0.846),
        radius=0.019,
        segs=6,
        rings=3,
        rect=atlas["hand_l_palm"],
        scale_xyz=(1.05, 0.78, 1.10),
        smooth=True,
    )
    # 3 dramatic spindly clawed fingers curling gracefully toward the crimson demon mask!
    l_fingers = [
        ("finger_l0", [(0.156, -0.056, 0.854), (0.122, -0.064, 0.888), (0.084, -0.058, 0.886)]),
        ("finger_l1", [(0.154, -0.058, 0.848), (0.118, -0.068, 0.864), (0.082, -0.062, 0.858)]),
        ("finger_l2", [(0.152, -0.054, 0.838), (0.118, -0.062, 0.842), (0.086, -0.056, 0.832)]),
    ]
    for fnm, fpts in l_fingers:
        mb.add_loft_tube(
            fnm,
            "ash_skin",
            points=fpts,
            radii_xy=[0.008, 0.006, 0.003],
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=True,
            cap_len_frac=0.45,
        )

    # =========================================================================
    # 5. VOLUMINOUS PLEATED MIDNIGHT-INDIGO HAKAMA TROUSERS & ANKLE CUFFS
    # =========================================================================
    mb.add_sphere(
        "pelvis_hub",
        "navy_cloth",
        center=(0.000, 0.000, 0.485),
        radius=0.080,
        segs=8,
        rings=3,
        rect=atlas["pelvis_hub"],
        scale_xyz=(1.12, 0.88, 0.75),
        smooth=True,
    )

    # Sleeker, agile martial-arts pleated hakama trousers (tighter inner stance, crisper vertical pleats!)
    mb.add_loft_tube(
        "hakama_r",
        "hakama_leg",
        points=[
            (-0.042, -0.006, 0.492),
            (-0.068, -0.022, 0.405),
            (-0.084, -0.036, 0.310),
            (-0.086, -0.044, 0.225),
            (-0.084, -0.044, 0.162),
        ],
        radii_xy=[
            (0.064, 0.064),
            (0.070, 0.074),
            (0.066, 0.070),
            (0.050, 0.054),
            (0.031, 0.031),
        ],
        segs=12,
        rect=atlas["hakama_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.18,
        pleat_amp=0.095,
        pleat_freq=6,
    )
    mb.add_loft_tube(
        "hakama_l",
        "hakama_leg",
        points=[
            (0.046,  0.006, 0.492),
            (0.070,  0.018, 0.405),
            (0.082,  0.028, 0.310),
            (0.078,  0.038, 0.225),
            (0.074,  0.044, 0.162),
        ],
        radii_xy=[
            (0.064, 0.064),
            (0.070, 0.074),
            (0.066, 0.070),
            (0.048, 0.052),
            (0.031, 0.031),
        ],
        segs=12,
        rect=atlas["hakama_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.18,
        pleat_amp=0.095,
        pleat_freq=6,
    )

    # =========================================================================
    # 6. SILVER ANKLE CUFFS & SLEEK BLACK SPLIT-TOE (CLOVEN TABI) HEELED BOOTS
    # =========================================================================
    boot_specs = [
        # (sfx, ax, ay, yaw_deg) — Right foot forward-left, Left foot slightly back-right
        ("r", -0.084, -0.044, -18.0),
        ("l",  0.074,  0.044, +24.0),
    ]
    for sfx, ax, ay, yaw_deg in boot_specs:
        yaw = math.radians(yaw_deg)
        # Forward vector in XY (facing -Y rotated by yaw)
        fx, fy = math.sin(yaw), -math.cos(yaw)
        rx, ry = math.cos(yaw), math.sin(yaw)

        # Pale silver-gray ankle gaiter cuff cinching the bottom of the hakama leg!
        mb.add_loft_tube(
            f"cuff_{sfx}",
            "silver_cuff",
            points=[
                (ax, ay, 0.132),
                (ax, ay, 0.172),
            ],
            radii_xy=[0.026, 0.034],
            segs=8,
            rect=atlas[f"cuff_{sfx}"],
            up_hint=(fx, fy, 0.0),
            smooth=True,
            cap_len_frac=0.16,
        )

        # Slender matte-black boot ankle shaft
        mb.add_loft_tube(
            f"boot_ankle_{sfx}",
            "black_boot",
            points=[
                (ax, ay, 0.140),
                (ax + fx * 0.004, ay + fy * 0.004, 0.100),
                (ax + fx * 0.008, ay + fy * 0.008, 0.068),
            ],
            radii_xy=[0.022, 0.020, 0.024],
            segs=6,
            rect=atlas[f"boot_ankle_{sfx}"],
            up_hint=(fx, fy, 0.0),
            smooth=True,
            cap_len_frac=0.25,
        )

        # Sleek arched black vamp sloping forward toward the split tabi toes
        mb.add_loft_tube(
            f"boot_vamp_{sfx}",
            "black_boot",
            points=[
                (ax - fx * 0.004, ay - fy * 0.004, 0.072),
                (ax + fx * 0.034, ay + fy * 0.034, 0.044),
                (ax + fx * 0.070, ay + fy * 0.070, 0.024),
            ],
            radii_xy=[(0.024, 0.026), (0.026, 0.024), (0.028, 0.018)],
            segs=6,
            rect=atlas[f"boot_vamp_{sfx}"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.28,
            clamp_min_z=0.0,
        )

        # Pale silver-gray instep strap wrapping cleanly across the black vamp!
        mb.add_loft_tube(
            f"boot_strap_{sfx}",
            "silver_cuff",
            points=[
                (ax + fx * 0.030, ay + fy * 0.030, 0.048),
                (ax + fx * 0.048, ay + fy * 0.048, 0.036),
            ],
            radii_xy=[(0.029, 0.025), (0.029, 0.023)],
            segs=6,
            rect=atlas[f"boot_strap_{sfx}"],
            up_hint=(0.0, 0.0, 1.0),
            smooth=True,
            cap_len_frac=0.14,
            clamp_min_z=0.003,
        )

        # Two distinct cloven/split-toe black tabi boot toes grounded solidly at Z = 0.000!
        for ti, lat in enumerate((-0.014, +0.014)):
            p0 = (ax + fx * 0.062 + rx * lat, ay + fy * 0.062 + ry * lat, 0.020)
            p1 = (ax + fx * 0.114 + rx * (lat * 1.12), ay + fy * 0.114 + ry * (lat * 1.12), 0.010)
            mb.add_loft_tube(
                f"boot_toe_{sfx}{ti}",
                "black_toe",
                points=[p0, p1],
                radii_xy=[(0.014, 0.014), (0.008, 0.009)],
                segs=5,
                rect=atlas[f"boot_toe_{sfx}{ti}"],
                up_hint=(0.0, 0.0, 1.0),
                smooth=True,
                cap_len_frac=0.85,
                clamp_min_z=0.0,
            )

        # Sleek pointed high-heel stiletto dropping straight down from the heel to Z = 0.000!
        mb.add_loft_tube(
            f"boot_heel_{sfx}",
            "black_boot",
            points=[
                (ax - fx * 0.014, ay - fy * 0.014, 0.068),
                (ax - fx * 0.016, ay - fy * 0.016, 0.006),
            ],
            radii_xy=[0.013, 0.006],
            segs=5,
            rect=atlas[f"boot_heel_{sfx}"],
            up_hint=(fx, fy, 0.0),
            smooth=True,
            cap_len_frac=0.80,
            clamp_min_z=0.0,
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


def height_to_normal(height: np.ndarray, strength: float = 2.2) -> np.ndarray:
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
    albedo = np.full((H, W, 3), [0.16, 0.19, 0.28], dtype=np.float32)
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
        seed = 6100 + idx * 89
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed)
        n_fine = fbm_2d(ch, cw, 16.0, 3, seed + 41)
        n_micro = fbm_2d(ch, cw, 34.0, 2, seed + 83)

        col = np.zeros((ch, cw, 3), dtype=np.float32)
        c_ao = np.ones((ch, cw), dtype=np.float32)
        c_rg = np.full((ch, cw), 0.64, dtype=np.float32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = np.full((ch, cw), 0.50, dtype=np.float32)
        c_em = np.zeros((ch, cw, 3), dtype=np.float32)

        role = rect.role

        if role == "split_head":
            # ICONIC SPLIT-FACE DUAL-ASPECT HEAD!
            # Weathered cool stone ash-gray on -X half + deep crimson oni demon mask on +X half!
            ash_hi = np.array([0.58, 0.58, 0.61], dtype=np.float32)
            ash_lo = np.array([0.32, 0.32, 0.35], dtype=np.float32)
            t_ash = np.clip(0.36 + 0.44 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
            ash_col = ash_lo * (1.0 - t_ash[..., None]) + ash_hi * t_ash[..., None]
            cracks = np.abs(n_fine - 0.50) < 0.024
            ash_col = np.where(cracks[..., None], ash_col * 0.72, ash_col)

            jagged_l = 0.496 + 0.012 * np.sin(lv * math.pi * 10.0 + n_coarse * 2.0)
            jagged_r = 0.725 + 0.028 * np.sin(lv * math.pi * 6.0) + 0.020 * (lv - 0.5)
            is_mask = (lu >= jagged_l) & (lu <= jagged_r) & (lv > 0.14) & (lv < 0.94)

            crim_hi = np.array([0.76, 0.06, 0.09], dtype=np.float32)
            crim_lo = np.array([0.16, 0.01, 0.02], dtype=np.float32)
            vein_f = 0.5 + 0.5 * np.sin((lv * 8.0 + lu * 14.0 + n_coarse * 2.5) * math.pi)
            t_cr = np.clip(0.24 + 0.48 * vein_f + 0.22 * n_fine, 0.0, 1.0)
            crim_col = crim_lo * (1.0 - t_cr[..., None]) + crim_hi * t_cr[..., None]

            col = np.where(is_mask[..., None], crim_col, ash_col)
            c_ht = np.where(is_mask, 0.58 + 0.26 * vein_f + 0.10 * n_fine, 0.48 - 0.16 * cracks + 0.10 * n_micro)
            c_rg = np.where(is_mask, 0.32 + 0.16 * n_fine, 0.62 + 0.14 * n_fine)
            c_ao = np.where(is_mask, np.clip(0.70 + 0.28 * vein_f, 0.58, 1.0), np.clip(0.80 + 0.18 * lv, 0.68, 1.0))

            # Calm narrow ice-blue alien eye on the weathered ash-gray (-X) half!
            ex_l, ey_l = 0.405, 0.515
            el_d = ((lu - ex_l) / 0.050) ** 2 + ((lv - ey_l) / 0.021) ** 2
            eye_l_socket = el_d < 1.45
            eye_l_white  = el_d < 0.86
            eye_l_iris   = ((lu - (ex_l + 0.008)) / 0.021) ** 2 + ((lv - ey_l) / 0.019) ** 2 < 1.0
            eye_l_pupil  = ((lu - (ex_l + 0.008)) / 0.009) ** 2 + ((lv - ey_l) / 0.009) ** 2 < 1.0
            col = np.where(eye_l_socket[..., None], np.array([0.14, 0.16, 0.20], dtype=np.float32), col)
            col = np.where(eye_l_white[..., None],  np.array([0.82, 0.88, 0.94], dtype=np.float32), col)
            col = np.where(eye_l_iris[..., None],   np.array([0.32, 0.70, 0.94], dtype=np.float32), col)
            col = np.where(eye_l_pupil[..., None],  np.array([0.03, 0.05, 0.08], dtype=np.float32), col)
            c_rg = np.where(eye_l_white, 0.14, c_rg)

            # Stoic dark half-lip line on ash-gray side
            stoic_lip = (lu > 0.435) & (lu < jagged_l) & (np.abs(lv - (0.345 + 0.25 * (lu - 0.435))) < 0.009)
            col = np.where(stoic_lip[..., None], np.array([0.12, 0.10, 0.12], dtype=np.float32), col)

            # BLAZING incandescent crimson-white demon eye on the +X crimson mask half!
            ex_r, ey_r = 0.592, 0.532
            dx_r = lu - ex_r
            dy_r = (lv - ey_r) - 0.42 * dx_r
            er_d = (dx_r / 0.050) ** 2 + (dy_r / 0.022) ** 2
            eye_r_rim  = er_d < 1.50
            eye_r_glow = er_d < 0.94
            eye_r_core = er_d < 0.36
            col = np.where(eye_r_rim[..., None],  np.array([0.10, 0.005, 0.01], dtype=np.float32), col)
            col = np.where(eye_r_glow[..., None], np.array([1.00, 0.18, 0.10], dtype=np.float32), col)
            col = np.where(eye_r_core[..., None], np.array([1.00, 0.94, 0.86], dtype=np.float32), col)
            c_em = np.where(eye_r_glow[..., None], np.array([1.00, 0.14, 0.06], dtype=np.float32), c_em)
            c_em = np.where(eye_r_core[..., None], np.array([1.00, 0.86, 0.72], dtype=np.float32), c_em)
            c_rg = np.where(eye_r_glow, 0.10, c_rg)

            # Vicious snarling white-fanged half-grin curving sharply upward on crimson side!
            gx = (lu - 0.500) / 0.125
            grin_mid = 0.335 + 0.125 * np.clip(gx, 0.0, 1.0) ** 1.35
            grin_h = 0.044 * np.sqrt(np.clip(1.0 - (gx - 0.35) ** 2 / 0.55, 0.0, 1.0))
            in_grin = (lu >= jagged_l) & (lu <= 0.635) & (np.abs(lv - grin_mid) < grin_h)
            col = np.where(in_grin[..., None], np.array([0.08, 0.01, 0.02], dtype=np.float32), col)
            fang_pat = np.abs(np.sin((lu - 0.50) * math.pi * 64.0)) > 0.28
            in_fangs = in_grin & fang_pat & (np.abs(lv - grin_mid) > grin_h * 0.22)
            col = np.where(in_fangs[..., None], np.array([0.90, 0.86, 0.82], dtype=np.float32), col)
            c_ht = np.where(in_grin, 0.26, c_ht)
            c_ht = np.where(in_fangs, 0.72, c_ht)

        elif role == "crimson_mask":
            # Deep sculpted glossy crimson-scarlet oni flame-horns & brow ridges!
            crim_hi = np.array([0.78, 0.07, 0.10], dtype=np.float32)
            crim_lo = np.array([0.16, 0.01, 0.02], dtype=np.float32)
            rib = 0.5 + 0.5 * np.sin(lu * math.pi * 10.0 + n_coarse * 1.4)
            t = np.clip(0.18 + 0.46 * lv + 0.28 * rib + 0.14 * n_fine, 0.0, 1.0)
            col = crim_lo * (1.0 - t[..., None]) + crim_hi * t[..., None]
            tip_glow = np.clip((lv - 0.62) / 0.38, 0.0, 1.0) * 0.20
            c_em = np.stack([tip_glow * 0.95, tip_glow * 0.06, tip_glow * 0.03], axis=-1)
            c_rg = np.clip(0.30 + 0.18 * n_fine, 0.20, 0.52)
            c_ht = 0.42 + 0.30 * rib + 0.14 * n_fine
            c_ao = np.clip(0.62 + 0.30 * lv + 0.08 * rib, 0.52, 1.0)

        elif role == "ash_skin":
            # Weathered cool stone ash-gray veined alien skin (arms, neck, spindly clawed hands)
            ash_hi = np.array([0.58, 0.58, 0.60], dtype=np.float32)
            ash_lo = np.array([0.32, 0.32, 0.35], dtype=np.float32)
            t = np.clip(0.36 + 0.44 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
            col = ash_lo * (1.0 - t[..., None]) + ash_hi * t[..., None]
            vein = np.abs(n_fine - 0.48) < 0.020
            col = np.where(vein[..., None], col * np.array([0.70, 0.60, 0.62], dtype=np.float32), col)
            c_rg = np.clip(0.58 + 0.18 * n_fine, 0.46, 0.78)
            c_ht = 0.50 - 0.14 * vein + 0.14 * n_micro
            c_ao = np.clip(0.76 + 0.22 * n_coarse, 0.64, 1.0)

        elif role == "ash_scarf":
            # Flowing tattered mid-ash cloth neck scarf & wind-swept ribbons
            sc_hi = np.array([0.54, 0.53, 0.55], dtype=np.float32)
            sc_lo = np.array([0.26, 0.25, 0.27], dtype=np.float32)
            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 64.0) + 0.25 * np.sin(lv * math.pi * 64.0)
            folds = 0.5 + 0.5 * np.sin(lv * math.pi * 6.0 + n_coarse * 1.2)
            t = np.clip(0.24 + 0.46 * folds + 0.18 * n_coarse + 0.10 * weave, 0.0, 1.0)
            col = sc_lo * (1.0 - t[..., None]) + sc_hi * t[..., None]
            c_rg = np.clip(0.82 + 0.12 * n_fine - 0.06 * weave, 0.70, 0.95)
            c_ht = 0.42 + 0.28 * folds + 0.14 * weave
            c_ao = np.clip(0.68 + 0.28 * folds, 0.56, 1.0)

        elif role in ("kimono_torso", "kimono_peplum", "kimono_sleeve", "hakama_leg", "navy_cloth"):
            # Deep moody midnight-indigo / slate-navy woven martial cloth + crisp silver double trim!
            nv_hi = np.array([0.17, 0.20, 0.33], dtype=np.float32)
            nv_lo = np.array([0.06, 0.08, 0.14], dtype=np.float32)
            trim_c = np.array([0.70, 0.71, 0.75], dtype=np.float32)
            weave = 0.5 + 0.25 * np.sin(lu * math.pi * 72.0) + 0.25 * np.sin(lv * math.pi * 72.0)
            t = np.clip(0.28 + 0.46 * n_coarse + 0.16 * n_fine - 0.06 * (1.0 - weave), 0.0, 1.0)
            col = nv_lo * (1.0 - t[..., None]) + nv_hi * t[..., None]
            c_ht = 0.48 + 0.14 * weave + 0.12 * n_fine
            c_ao = np.clip(0.72 + 0.26 * n_coarse, 0.60, 1.0)
            c_rg = np.clip(0.76 + 0.14 * n_fine - 0.06 * weave, 0.64, 0.92)

            if role == "kimono_torso":
                # Sleek thin crossed diagonal silver-white double-striped kimono V-lapel on front!
                front_u = lu - 0.25
                d1 = np.abs(front_u - (-0.015 + 0.11 * (lv - 0.22)))
                d2 = np.abs(front_u - (-0.010 - 0.14 * (lv - 0.48)))
                lapel_1 = (lv > 0.14) & ((d1 < 0.009) | ((d1 > 0.015) & (d1 < 0.021)))
                lapel_2 = (lv > 0.48) & (front_u < 0.015) & ((d2 < 0.008) | ((d2 > 0.014) & (d2 < 0.019)))
                tr = lapel_1 | lapel_2
                col = np.where(tr[..., None], trim_c, col)
                c_ht = np.where(tr, 0.64, c_ht)
                c_ao = np.where(tr, 0.92, c_ao)
            elif role == "kimono_peplum":
                # Continuous crisp silver double-striped diagonal border all around lower peplum hem!
                hem_v = 0.18 + 0.04 * np.sin((lu - 0.25) * math.pi * 2.0)
                tr = (np.abs(lv - hem_v) < 0.024) | (np.abs(lv - (hem_v + 0.044)) < 0.015)
                col = np.where(tr[..., None], trim_c, col)
                c_ht = np.where(tr, 0.64, c_ht)
                c_ao = np.where(tr, 0.92, c_ao)
            elif role == "kimono_sleeve":
                # Crisp thin pale silver double-striped cuff trim at bottom end of 3/4 sleeve!
                tr = (np.abs(lv - 0.86) < 0.024) | (np.abs(lv - 0.80) < 0.015)
                col = np.where(tr[..., None], trim_c, col)
                c_ht = np.where(tr, 0.64, c_ht)
                c_ao = np.where(tr, 0.92, c_ao)
            elif role == "hakama_leg":
                # Deep tailored vertical hakama pleats with rich dark trough contrast!
                pleats = 0.5 + 0.5 * np.cos(lu * math.pi * 12.0)
                t_p = np.clip(0.12 + 0.66 * pleats + 0.16 * n_coarse, 0.0, 1.0)
                col = nv_lo * (1.0 - t_p[..., None]) + nv_hi * t_p[..., None]
                c_ht = 0.32 + 0.48 * pleats + 0.10 * weave
                c_ao = np.clip(0.50 + 0.44 * pleats, 0.42, 1.0)

        elif role == "silver_clasp":
            r_c = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2)
            cl_hi = np.array([0.74, 0.73, 0.70], dtype=np.float32)
            cl_lo = np.array([0.42, 0.41, 0.39], dtype=np.float32)
            t = np.clip(0.50 + 0.30 * n_coarse - 0.35 * (r_c / 0.45), 0.0, 1.0)
            col = cl_lo * (1.0 - t[..., None]) + cl_hi * t[..., None]
            dimple = r_c < 0.12
            col = np.where(dimple[..., None], np.array([0.18, 0.17, 0.16], dtype=np.float32), col)
            c_mt = np.full((ch, cw), 0.55, dtype=np.float32)
            c_rg = np.full((ch, cw), 0.38, dtype=np.float32)
            c_ht = np.where(dimple, 0.22, 0.62)

        elif role == "silver_cuff":
            cf_hi = np.array([0.62, 0.61, 0.60], dtype=np.float32)
            cf_lo = np.array([0.36, 0.35, 0.34], dtype=np.float32)
            t = np.clip(0.40 + 0.38 * n_coarse + 0.16 * n_fine, 0.0, 1.0)
            col = cf_lo * (1.0 - t[..., None]) + cf_hi * t[..., None]
            c_rg = np.clip(0.58 + 0.16 * n_fine, 0.46, 0.76)
            c_mt = np.full((ch, cw), 0.24, dtype=np.float32)
            c_ht = 0.52 + 0.14 * n_fine

        elif role in ("black_boot", "black_toe"):
            # Sleek matte charcoal-black tabi leather boots with crisp pale sole rim along bottom!
            bk_hi = np.array([0.22, 0.22, 0.24], dtype=np.float32)
            bk_lo = np.array([0.08, 0.08, 0.10], dtype=np.float32)
            t = np.clip(0.35 + 0.42 * n_coarse + 0.18 * n_fine, 0.0, 1.0)
            col = bk_lo * (1.0 - t[..., None]) + bk_hi * t[..., None]
            if role == "black_toe":
                # Subtle pale silver-gray sole welt along underside/tip edge!
                sole = np.abs(lu - 0.75) < 0.09
                col = np.where(sole[..., None], np.array([0.66, 0.65, 0.62], dtype=np.float32), col)
            c_rg = np.clip(0.40 + 0.18 * n_fine, 0.30, 0.62)
            c_ht = 0.50 + 0.12 * n_micro
            c_ao = np.clip(0.76 + 0.24 * n_coarse, 0.64, 1.0)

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
# Single OPAQUE PBR Material (`M_TesselMorrow`)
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
    bsdf.inputs["Emission Strength"].default_value = 2.60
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="tessel_morrow_proof_"))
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

        # Matched 3/4 Front-Left matching tessel_morrow.jpg (split mask, crimson flame-horns, wind-swept scarf & cloven heels!)
        im_3q = render_view("matched_3q", (-0.58, -1.78, 0.56), (0.0, 0.0, 0.50), lens=50.0)
        # Front (-Y) straight-on hero silhouette!
        im_front = render_view("front", (0.0, -1.88, 0.52), (0.0, 0.0, 0.50), lens=50.0)
        # Side/Back 3/4 showcasing smooth ash cranium, swept crimson flame-horns, trailing scarf ribbons & kimono back!
        im_back_3q = render_view("side_back", (1.20, 1.48, 0.62), (0.0, 0.0, 0.50), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 4,912t | RIGHT: New) at max_m = 0.547m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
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

        SHELF_Z = 0.64
        SHELF_SCALE = ORIG_MAX_M  # exact 0.547m world scale!
        X_SEP = 0.30
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.4, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.78), (2.4, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.45, SHELF_Z + 0.38), (2.4, 0.05, 0.84), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.28))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.28), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 14, 22), outline=(228, 56, 72))
                draw.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 246), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (tessel_morrow.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4 (Horns & Scarf)", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (18, 16, 26))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(28, 22, 38))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 56, 72), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(252, 244, 246),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(226, 206, 220),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (184, 34, 52), 1),
            ("GRAYSCALE (Rec.709)", (58, 56, 66), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 246, 248, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 26, 44))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 242, 246), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(188, 52, 68), width=1)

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

    print(f"[1/6] Building {MODEL_ID} split-aspect oni warrior, kimono & cloven heels mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_tessel_morrow_mesh()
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
            "original_pack": "scenery/loop.glb",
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
