#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Pledge Link (`pledge_link`, Gallery #555, Rampart)

Heavy rusted cast-iron furnace-golem / oath-knight planted in a wide power stance, with a deep-set
dome helmet split by a blazing vertical molten-orange visor slit, broad hunched shoulders draped in
a coarse woven burlap front tabard and billowing back cape cinched by a twisted hemp rope belt with
three hanging rusted iron rings. His raised right arm (viewer's left, -X in loop.glb orientation)
wears a riveted iron bracer and grips a long diagonal forged oath-rod crowned with a large circular
eyelet ring; a glowing incandescent orange-hot chain arcs high over his helmet from the eyelet ring
down to wrap twice tightly around his outstretched left forearm (+X), which ends in a massive
three-clawed forged pincer hand!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `pledge_link`:
  - Target budget: ~1,800–2,800 tris (~65–75% reduction vs 7,570 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_PledgeLink`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "pledge_link"
  - Extras: {"model": "pledge_link", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/pledge_link"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/pledge_link.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "pledge_link"
ASSET_NAME = "pledge_link"
DISPLAY_NAME = "Pledge Link"
GALLERY_ID = 555
COLLECTION = "Rampart"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PledgeLink"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 7570
ORIG_MAX_M = 0.763
ORIG_DIMS_BLENDER = [0.8936, 0.6519, 1.0]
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
        bot_smooth = False if flatten_bottom is not None else smooth
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))
            sm_list.append(bot_smooth)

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

    def add_oval_link(
        self,
        name: str,
        role: str,
        center,
        half_straight: float,
        bend_r: float,
        wire_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        rot_mat: Matrix,
        smooth: bool = True,
    ):
        """
        Watertight forged oval (stadium/racetrack) chain link in local XY plane (elongated along X).
        Requires wire_r < 0.78 * bend_r to guarantee zero self-intersections and clean outward normals.
        """
        assert wire_r < 0.78 * bend_r, f"Oval link {name} wire_r too large relative to bend_r!"
        c = Vector(center)
        # Sample closed stadium curve uniformly in perimeter angle
        # Use 2 straight sides + 2 semicircular arcs -> clean crisp oval link!
        assert segs_u >= 8 and segs_u % 2 == 0
        half_n = segs_u // 2
        arc_pts = []
        # Right semicircle (+X end, angles -pi/2 .. +pi/2)
        for k in range(half_n):
            frac = (k + 0.5) / half_n
            ang = -0.5 * math.pi + math.pi * frac
            px = half_straight + bend_r * math.cos(ang)
            py = bend_r * math.sin(ang)
            nx = math.cos(ang)
            ny = math.sin(ang)
            arc_pts.append((Vector((px, py, 0.0)), Vector((nx, ny, 0.0))))
        # Left semicircle (-X end, angles +pi/2 .. 3*pi/2)
        for k in range(half_n):
            frac = (k + 0.5) / half_n
            ang = 0.5 * math.pi + math.pi * frac
            px = -half_straight + bend_r * math.cos(ang)
            py = bend_r * math.sin(ang)
            nx = math.cos(ang)
            ny = math.sin(ang)
            arc_pts.append((Vector((px, py, 0.0)), Vector((nx, ny, 0.0))))

        z_axis = Vector((0.0, 0.0, 1.0))
        verts, grid = [], []
        for p_center, n_out in arc_pts:
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                local_p = p_center + n_out * (wire_r * math.cos(ph)) + z_axis * (wire_r * math.sin(ph))
                row.append(len(verts))
                verts.append(c + (rot_mat @ local_p))
            grid.append(row)

        tris, uvs = [], []
        nu = len(arc_pts)
        for i in range(nu):
            inext = (i + 1) % nu
            u0 = 0.02 + 0.96 * (i / nu)
            u1 = 0.02 + 0.96 * ((i + 1) / nu)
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
        cap_len_frac: float = 0.40,
        power: float = 1.0,
        flat_start_z: float | None = None,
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
        p_start = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        if flat_start_z is not None:
            p_start.z = flat_start_z
        verts = [
            p_start,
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
                vp = pts[i] + ni * px + bi * py
                if flat_start_z is not None and i == 0:
                    vp.z = flat_start_z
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
        outward_hint: Vector,
    ):
        """
        Watertight double-sided cloth slab built from an (nv x nu) surface grid.
        Front and back faces are offset +/-0.5*thickness along smooth surface normals,
        with flat-shaded stitched perimeter rims -> crisp cloth hem & zero opposing normals!
        """
        nv = len(grid_pts)
        nu = len(grid_pts[0])
        assert nv >= 2 and nu >= 2

        # Compute smooth outward normals at each grid node
        normals = [[Vector((0.0, 0.0, 0.0)) for _ in range(nu)] for _ in range(nv)]
        for iv in range(nv):
            for iu in range(nu):
                du = grid_pts[iv][min(nu - 1, iu + 1)] - grid_pts[iv][max(0, iu - 1)]
                dv = grid_pts[min(nv - 1, iv + 1)][iu] - grid_pts[max(0, iv - 1)][iu]
                n = du.cross(dv)
                if n.length < 1e-8:
                    n = outward_hint.copy()
                else:
                    n.normalize()
                if n.dot(outward_hint) < 0.0:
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

        # Map front sheet into [0.02..0.48] U, back sheet into [0.52..0.98] U so zero UV overlaps!
        tris, uvs, sm = [], [], []
        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            for iu in range(nu - 1):
                uf0 = 0.03 + 0.44 * (iu / (nu - 1))
                uf1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
                ub0 = 0.53 + 0.44 * (iu / (nu - 1))
                ub1 = 0.53 + 0.44 * ((iu + 1) / (nu - 1))

                # Front sheet
                a, b, c, d = front_idx[iv][iu], front_idx[iv][iu + 1], front_idx[iv + 1][iu + 1], front_idx[iv + 1][iu]
                tris.append((a, b, c)); uvs.append(((uf0, v0), (uf1, v0), (uf1, v1))); sm.append(True)
                tris.append((a, c, d)); uvs.append(((uf0, v0), (uf1, v1), (uf0, v1))); sm.append(True)

                # Back sheet (reversed winding)
                a2, b2, c2, d2 = back_idx[iv][iu], back_idx[iv][iu + 1], back_idx[iv + 1][iu + 1], back_idx[iv + 1][iu]
                tris.append((a2, c2, b2)); uvs.append(((ub0, v0), (ub1, v1), (ub1, v0))); sm.append(True)
                tris.append((a2, d2, c2)); uvs.append(((ub0, v0), (ub0, v1), (ub1, v1))); sm.append(True)

        # Stitch 4 perimeter rims (flat shaded for crisp cloth edge & clean normals!)
        # Bottom edge (iv = 0, iu = 0..nu-2)
        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[0][iu], back_idx[0][iu], back_idx[0][iu + 1], front_idx[0][iu + 1]
            tris.append((a, b, c)); uvs.append(((u0, 0.04), (u0, 0.02), (u1, 0.02))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.04), (u1, 0.02), (u1, 0.04))); sm.append(False)

        # Top edge (iv = nv - 1, iu = 0..nu-2)
        for iu in range(nu - 1):
            u0 = 0.03 + 0.44 * (iu / (nu - 1))
            u1 = 0.03 + 0.44 * ((iu + 1) / (nu - 1))
            a, b, c, d = front_idx[nv - 1][iu], front_idx[nv - 1][iu + 1], back_idx[nv - 1][iu + 1], back_idx[nv - 1][iu]
            tris.append((a, b, c)); uvs.append(((u0, 0.96), (u1, 0.96), (u1, 0.98))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((u0, 0.96), (u1, 0.98), (u0, 0.98))); sm.append(False)

        # Left edge (iu = 0, iv = 0..nv-2)
        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][0], front_idx[iv + 1][0], back_idx[iv + 1][0], back_idx[iv][0]
            tris.append((a, b, c)); uvs.append(((0.03, v0), (0.03, v1), (0.015, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.03, v0), (0.015, v1), (0.015, v0))); sm.append(False)

        # Right edge (iu = nu - 1, iv = 0..nv-2)
        for iv in range(nv - 1):
            v0 = 0.04 + 0.92 * (iv / (nv - 1))
            v1 = 0.04 + 0.92 * ((iv + 1) / (nv - 1))
            a, b, c, d = front_idx[iv][nu - 1], back_idx[iv][nu - 1], back_idx[iv + 1][nu - 1], front_idx[iv + 1][nu - 1]
            tris.append((a, b, c)); uvs.append(((0.47, v0), (0.485, v0), (0.485, v1))); sm.append(False)
            tris.append((a, c, d)); uvs.append(((0.47, v0), (0.485, v1), (0.47, v1))); sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def normalize_to_contract(self):
        """Center XY, ground Z_min == 0.0, scale max_extent == 1.0."""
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
# UV Atlas Layout — Zero Overlaps, >=14.3px Gutters (pad=0.0070) for 6px Dilation
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Partition [0, 1] x [0, 1] into crisp non-overlapping semantic zones:
      - Top-Left     [0.00..0.50, 0.56..1.00]: Hero Iron Head + Torso + Burlap Tabard + Back Cape (2x2 large texel density!)
      - Top-Right    [0.50..1.00, 0.56..1.00]: Iron Limbs, Boots, Shoulders & Claws (4x3 grid = 12 cells)
      - Bottom-Left  [0.00..0.50, 0.00..0.56]: Oath-Rod, Bracer, Fist, Rope Belt, Belt Rings & Rivets (4x4 grid = 16 cells)
      - Bottom-Right [0.50..1.00, 0.00..0.56]: Molten Visor + 8 Arcing Chain Links + 2 Forearm Wraps (4x3 grid = 12 cells)
    Total capacity: 4 + 12 + 16 + 12 = 44 dedicated cells!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone 1: Hero large islands (2x2 in [0.00..0.50, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("head_dome",     "iron_head",     {"rust": 0.85, "visor_glow": True}),
        ("torso_core",    "iron_body",     {"rust": 0.90}),
        ("tabard_front",  "burlap_cloth",  {"soot_bot": 0.42, "folds": 4}),
        ("cape_back",     "burlap_cloth",  {"soot_bot": 0.38, "folds": 5}),
    ], cols=2, rows=2, u0=0.00, v0=0.56, u1=0.50, v1=1.00, pad=0.0072))

    # Zone 2: Iron limbs, shoulders, boots & 3-claw hand (4x3 in [0.50..1.00, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("shoulder_r",    "iron_body",     {"rust": 0.85}),
        ("shoulder_l",    "iron_body",     {"rust": 0.85}),
        ("arm_rod_upper", "iron_body",     {"rust": 0.80}),
        ("arm_rod_fore",  "iron_body",     {"rust": 0.80}),
        ("arm_claw_upper","iron_body",     {"rust": 0.85}),
        ("arm_claw_fore", "iron_body",     {"rust": 0.90}),
        ("thigh_r",       "iron_body",     {"rust": 0.82}),
        ("thigh_l",       "iron_body",     {"rust": 0.82}),
        ("shin_r",        "iron_body",     {"rust": 0.92}),
        ("shin_l",        "iron_body",     {"rust": 0.92}),
        ("foot_r",        "iron_body",     {"rust": 0.95}),
        ("foot_l",        "iron_body",     {"rust": 0.95}),
    ], cols=4, rows=3, u0=0.50, v0=0.56, u1=1.00, v1=1.00, pad=0.0072))

    # Zone 3: Oath-rod, collar, bracer, fist, claws, rope belt & 3 belt rings (4x4 in [0.00..0.50, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("head_collar",   "iron_weapon",   {"rust": 0.78}),
        ("bracer_cuff",   "iron_weapon",   {"rust": 0.82, "rivets": True}),
        ("fist_palm",     "iron_body",     {"rust": 0.80}),
        ("fist_knuckles", "iron_body",     {"rust": 0.75}),
        ("oath_rod_shaft","iron_weapon",   {"rust": 0.86}),
        ("oath_rod_ring", "iron_weapon",   {"rust": 0.80}),
        ("claw_palm",     "iron_body",     {"rust": 0.82}),
        ("claw_thumb",    "iron_body",     {"rust": 0.78}),
        ("claw_upper",    "iron_body",     {"rust": 0.78}),
        ("claw_lower",    "iron_body",     {"rust": 0.78}),
        ("rope_belt",     "hemp_rope",     {"twist": 14}),
        ("belt_hitch_l",  "hemp_rope",     {"twist": 6}),
        ("belt_hitch_c",  "hemp_rope",     {"twist": 6}),
        ("belt_hitch_r",  "hemp_rope",     {"twist": 6}),
        ("belt_ring_l",   "iron_weapon",   {"rust": 0.84}),
        ("belt_ring_c",   "iron_weapon",   {"rust": 0.84}),
    ], cols=4, rows=4, u0=0.00, v0=0.00, u1=0.50, v1=0.56, pad=0.0072))

    # Zone 4: Belt ring R, Visor slit, 7 glowing arcing chain links & 2 forearm wrap coils (4x3 in [0.50..1.00, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("belt_ring_r",   "iron_weapon",   {"rust": 0.84}),
        ("visor_slit",    "molten_visor",  {}),
        ("chain_link_0",  "molten_chain",  {"idx": 0}),
        ("chain_link_1",  "molten_chain",  {"idx": 1}),
        ("chain_link_2",  "molten_chain",  {"idx": 2}),
        ("chain_link_3",  "molten_chain",  {"idx": 3}),
        ("chain_link_4",  "molten_chain",  {"idx": 4}),
        ("chain_link_5",  "molten_chain",  {"idx": 5}),
        ("chain_link_6",  "molten_chain",  {"idx": 6}),
        ("chain_wrap_0",  "molten_chain",  {"idx": 7}),
        ("chain_wrap_1",  "molten_chain",  {"idx": 8}),
    ], cols=4, rows=3, u0=0.50, v0=0.00, u1=1.00, v1=0.56, pad=0.0072))

    return atlas


# ---------------------------------------------------------------------------
# Procedural Sculpt Geometry — Pledge Link (Exact loop.glb Pose + Ref Richness!)
# ---------------------------------------------------------------------------
def cubic_bezier(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    u = 1.0 - t
    return (u ** 3) * p0 + 3.0 * (u ** 2) * t * p1 + 3.0 * u * (t ** 2) * p2 + (t ** 3) * p3


def cubic_bezier_deriv(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    u = 1.0 - t
    return 3.0 * (u ** 2) * (p1 - p0) + 6.0 * u * t * (p2 - p1) + 3.0 * (t ** 2) * (p3 - p2)


def frame_from_axis(x_axis: Vector, hint_z: Vector) -> Matrix:
    """Build orthonormal 3x3 rotation matrix whose columns are (X, Y, Z) with X aligned to x_axis."""
    ex = x_axis.normalized()
    hz = hint_z - ex * hint_z.dot(ex)
    if hz.length < 1e-6:
        alt = Vector((0.0, 1.0, 0.0)) if abs(ex.y) < 0.8 else Vector((0.0, 0.0, 1.0))
        hz = alt - ex * alt.dot(ex)
    ez = hz.normalized()
    ey = ez.cross(ex).normalized()
    ez = ex.cross(ey).normalized()
    return Matrix((
        (ex.x, ey.x, ez.x),
        (ex.y, ey.y, ez.y),
        (ex.z, ey.z, ez.z),
    ))


def build_pledge_link_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. WIDE POWER-STANCE IRON LEGS & FLARED BELL BOOTS (flat soles on Z=0.0!)
    # -----------------------------------------------------------------------
    # Right Leg (viewer's left, -X, rod side)
    mb.add_sphere(
        "foot_r", "iron_body",
        center=(-0.228, -0.055, 0.044), radius=0.068,
        segs=8, rings=4, rect=atlas["foot_r"],
        scale_xyz=(1.08, 1.32, 0.88), rot_euler=(0.0, 0.0, math.radians(-22.0)),
        flatten_bottom=-0.044,
    )
    mb.add_loft_tube(
        "shin_r", "iron_body",
        points=[
            (-0.222, -0.032, 0.032),
            (-0.194, -0.025, 0.130),
            (-0.146, -0.020, 0.268),
        ],
        radii_xy=[(0.072, 0.074), (0.060, 0.062), (0.052, 0.054)],
        segs=8, rect=atlas["shin_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "thigh_r", "iron_body",
        points=[
            (-0.148, -0.020, 0.242),
            (-0.118, -0.012, 0.318),
            (-0.082, -0.005, 0.395),
        ],
        radii_xy=[(0.056, 0.058), (0.062, 0.064), (0.064, 0.066)],
        segs=8, rect=atlas["thigh_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.38,
    )

    # Left Leg (viewer's right, +X, claw side)
    mb.add_sphere(
        "foot_l", "iron_body",
        center=(+0.188, -0.018, 0.044), radius=0.066,
        segs=8, rings=4, rect=atlas["foot_l"],
        scale_xyz=(1.08, 1.30, 0.88), rot_euler=(0.0, 0.0, math.radians(+26.0)),
        flatten_bottom=-0.044,
    )
    mb.add_loft_tube(
        "shin_l", "iron_body",
        points=[
            (+0.180, -0.002, 0.032),
            (+0.160,  0.000, 0.130),
            (+0.132, -0.005, 0.268),
        ],
        radii_xy=[(0.070, 0.072), (0.059, 0.061), (0.052, 0.054)],
        segs=8, rect=atlas["shin_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "thigh_l", "iron_body",
        points=[
            (+0.135, -0.005, 0.242),
            (+0.108, -0.005, 0.318),
            (+0.076, -0.005, 0.395),
        ],
        radii_xy=[(0.055, 0.057), (0.060, 0.062), (0.062, 0.064)],
        segs=8, rect=atlas["thigh_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.38,
    )

    # -----------------------------------------------------------------------
    # 2. HUNCHED MUSCULAR IRON TORSO & HEAVY PAULDRON SHOULDERS
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "torso_core", "iron_body",
        points=[
            (-0.005, -0.002, 0.340),
            (-0.005, -0.008, 0.405),
            (-0.005, -0.018, 0.495),
            (-0.005, -0.022, 0.585),
            (-0.005, -0.028, 0.648),
        ],
        radii_xy=[
            (0.118, 0.095),
            (0.114, 0.094),
            (0.156, 0.118),
            (0.172, 0.122),
            (0.114, 0.098),
        ],
        segs=8, rect=atlas["torso_core"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30, power=0.92,
    )
    mb.add_sphere(
        "shoulder_r", "iron_body",
        center=(-0.184, -0.036, 0.580), radius=0.086,
        segs=8, rings=4, rect=atlas["shoulder_r"],
        scale_xyz=(1.08, 0.96, 0.94), rot_euler=(0.0, math.radians(10.0), 0.0),
    )
    mb.add_sphere(
        "shoulder_l", "iron_body",
        center=(+0.180, -0.030, 0.562), radius=0.086,
        segs=8, rings=4, rect=atlas["shoulder_l"],
        scale_xyz=(1.08, 0.96, 0.94), rot_euler=(0.0, math.radians(-12.0), 0.0),
    )

    # -----------------------------------------------------------------------
    # 3. FURNACE-DOME HELMET, GORGET COLLAR & BLAZING VERTICAL VISOR SLIT
    # -----------------------------------------------------------------------
    mb.add_torus(
        "head_collar", "iron_weapon",
        center=(-0.008, -0.042, 0.634), major_r=0.084, minor_r=0.022,
        segs_u=10, segs_v=4, rect=atlas["head_collar"],
        rot_euler=(math.radians(10.0), 0.0, 0.0),
    )
    mb.add_sphere(
        "head_dome", "iron_head",
        center=(-0.008, -0.046, 0.668), radius=0.092,
        segs=10, rings=5, rect=atlas["head_dome"],
        scale_xyz=(1.00, 1.00, 1.18), rot_euler=(math.radians(8.0), 0.0, 0.0),
    )
    # Blazing vertical molten-orange visor slit nestled cleanly along the front-to-crown face!
    mb.add_loft_tube(
        "visor_slit", "molten_visor",
        points=[
            (-0.008, -0.130, 0.638),
            (-0.008, -0.138, 0.684),
            (-0.008, -0.125, 0.732),
            (-0.008, -0.086, 0.764),
        ],
        radii_xy=[
            (0.0090, 0.010),
            (0.0105, 0.012),
            (0.0100, 0.012),
            (0.0085, 0.010),
        ],
        segs=6, rect=atlas["visor_slit"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35, power=0.80,
    )

    # -----------------------------------------------------------------------
    # 4. RAISED RIGHT ARM (-X), RIVETED BRACER, FIST & DIAGONAL RINGED OATH-ROD
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "arm_rod_upper", "iron_body",
        points=[
            (-0.175, -0.036, 0.570),
            (-0.232, -0.068, 0.550),
            (-0.285, -0.100, 0.538),
        ],
        radii_xy=[(0.060, 0.058), (0.056, 0.054), (0.050, 0.050)],
        segs=8, rect=atlas["arm_rod_upper"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.40,
    )
    mb.add_loft_tube(
        "arm_rod_fore", "iron_body",
        points=[
            (-0.275, -0.098, 0.536),
            (-0.298, -0.132, 0.578),
            (-0.320, -0.165, 0.626),
        ],
        radii_xy=[(0.052, 0.052), (0.048, 0.048), (0.044, 0.044)],
        segs=8, rect=atlas["arm_rod_fore"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.38,
    )
    # Chunky iron wrist bracer cuff around forearm
    mb.add_loft_tube(
        "bracer_cuff", "iron_weapon",
        points=[
            (-0.288, -0.118, 0.556),
            (-0.302, -0.138, 0.584),
            (-0.312, -0.156, 0.610),
        ],
        radii_xy=[(0.058, 0.058), (0.060, 0.060), (0.056, 0.056)],
        segs=8, rect=atlas["bracer_cuff"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.22,
    )
    # Massive clenched armored fist gripping the oath-rod
    mb.add_sphere(
        "fist_palm", "iron_body",
        center=(-0.324, -0.165, 0.638), radius=0.054,
        segs=8, rings=4, rect=atlas["fist_palm"],
        scale_xyz=(1.02, 1.08, 1.05),
    )
    mb.add_loft_tube(
        "fist_knuckles", "iron_body",
        points=[
            (-0.352, -0.195, 0.600),
            (-0.344, -0.205, 0.640),
            (-0.320, -0.195, 0.676),
        ],
        radii_xy=[(0.032, 0.028), (0.038, 0.032), (0.032, 0.028)],
        segs=6, rect=atlas["fist_knuckles"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45, power=0.82,
    )

    # Diagonal Forged Iron Oath-Rod + Iconic Top Eyelet Ring (reaches Z ≈ 1.0!)
    rod_bot = Vector((-0.440, -0.218, 0.255))
    rod_top = Vector((-0.230, -0.125, 0.892))
    rod_dir = (rod_top - rod_bot).normalized()
    mb.add_loft_tube(
        "oath_rod_shaft", "iron_weapon",
        points=[
            tuple(rod_bot),
            tuple(rod_bot.lerp(rod_top, 0.50)),
            tuple(rod_top),
        ],
        radii_xy=[(0.0175, 0.0175), (0.0175, 0.0175), (0.0185, 0.0185)],
        segs=8, rect=atlas["oath_rod_shaft"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30,
    )
    # Large forged circular eyelet ring crowning the oath-rod!
    ring_r = 0.056
    ring_wire = 0.0155
    ring_center = rod_top + rod_dir * (ring_r - 0.006)
    ring_R = frame_from_axis(rod_dir, Vector((0.18, -0.96, 0.16)))
    mb.add_torus(
        "oath_rod_ring", "iron_weapon",
        center=ring_center, major_r=ring_r, minor_r=ring_wire,
        segs_u=12, segs_v=4, rect=atlas["oath_rod_ring"],
        rot_mat=ring_R,
    )

    # -----------------------------------------------------------------------
    # 5. OUTSTRETCHED LEFT ARM (+X) & MASSIVE 3-CLAWED FORGED PINCER HAND
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "arm_claw_upper", "iron_body",
        points=[
            (+0.172, -0.030, 0.558),
            (+0.228, -0.058, 0.528),
            (+0.278, -0.088, 0.502),
        ],
        radii_xy=[(0.062, 0.060), (0.056, 0.055), (0.052, 0.052)],
        segs=8, rect=atlas["arm_claw_upper"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.40,
    )
    fore_p0 = Vector((+0.268, -0.084, 0.504))
    fore_p1 = Vector((+0.322, -0.135, 0.478))
    fore_p2 = Vector((+0.368, -0.186, 0.452))
    mb.add_loft_tube(
        "arm_claw_fore", "iron_body",
        points=[tuple(fore_p0), tuple(fore_p1), tuple(fore_p2)],
        radii_xy=[(0.052, 0.052), (0.056, 0.056), (0.058, 0.058)],
        segs=8, rect=atlas["arm_claw_fore"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.38,
    )
    mb.add_sphere(
        "claw_palm", "iron_body",
        center=(+0.376, -0.198, 0.446), radius=0.056,
        segs=8, rings=4, rect=atlas["claw_palm"],
        scale_xyz=(1.05, 1.05, 0.96),
    )
    # 3 iconic chunky forged C-clamp pincer fingers splayed forward-right!
    mb.add_loft_tube(
        "claw_thumb", "iron_body",
        points=[
            (+0.372, -0.205, 0.470),
            (+0.402, -0.256, 0.492),
            (+0.384, -0.296, 0.476),
        ],
        radii_xy=[(0.026, 0.026), (0.024, 0.024), (0.019, 0.019)],
        segs=6, rect=atlas["claw_thumb"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.45,
    )
    mb.add_loft_tube(
        "claw_upper", "iron_body",
        points=[
            (+0.398, -0.200, 0.456),
            (+0.448, -0.238, 0.460),
            (+0.452, -0.282, 0.442),
        ],
        radii_xy=[(0.026, 0.026), (0.024, 0.024), (0.019, 0.019)],
        segs=6, rect=atlas["claw_upper"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.45,
    )
    mb.add_loft_tube(
        "claw_lower", "iron_body",
        points=[
            (+0.382, -0.205, 0.418),
            (+0.418, -0.248, 0.390),
            (+0.404, -0.288, 0.396),
        ],
        radii_xy=[(0.026, 0.026), (0.024, 0.024), (0.019, 0.019)],
        segs=6, rect=atlas["claw_lower"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.45,
    )

    # -----------------------------------------------------------------------
    # 6. COARSE WOVEN BURLAP FRONT TABARD & BILLOWING BACK CAPE (Watertight Slabs!)
    # -----------------------------------------------------------------------
    # Front Tabard draped continuously up over the hunched shoulders & collar, cinching tightly at waist!
    # Grid: nv = 6 rows (bottom -> top), nu = 4 columns (left -> right)
    tab_rows = [
        # (z, half_w, y_center, y_curve, fold_amp, x_shift)
        (0.068, 0.098, -0.125, +0.016, 0.008, -0.014),
        (0.210, 0.084, -0.128, +0.018, 0.007, -0.011),
        (0.378, 0.076, -0.118, +0.032, 0.004, -0.008),  # cinched tightly under rope belt!
        (0.495, 0.124, -0.144, +0.042, 0.005, -0.006),  # broad draped chest
        (0.588, 0.168, -0.150, +0.056, 0.004, -0.004),  # wraps cleanly in front of upper chest & shoulders
        (0.644, 0.175, -0.112, +0.074, 0.002, -0.004),  # drapes over shoulders around collar!
    ]
    tab_grid: list[list[Vector]] = []
    for iv, (z, hw, yc, ycurv, famp, xs) in enumerate(tab_rows):
        row_pts = []
        for iu in range(4):
            su = -1.0 + 2.0 * (iu / 3.0)  # -1 .. +1
            x = xs + su * hw
            z_off = 0.0
            if iv == len(tab_rows) - 1:
                z_off = -0.022 * (1.0 - su * su)  # gentle collar scoop around gorget
            elif iv == len(tab_rows) - 2:
                z_off = -0.010 * (1.0 - su * su)
            elif iv == 0:
                z_off = +0.014 * su  # weathered diagonal bottom hem
            y = yc + ycurv * (su * su) + famp * math.cos(su * math.pi * 1.4)
            row_pts.append(Vector((x, y, z + z_off)))
        tab_grid.append(row_pts)
    mb.add_cloth_slab(
        "tabard_front", "burlap_cloth",
        grid_pts=tab_grid, thickness=0.016, rect=atlas["tabard_front"],
        outward_hint=Vector((0.0, -1.0, 0.0)),
    )

    # Billowing Back Cape anchored seamlessly over the top of the shoulders -> flares & sweeps behind (+Y/+X)!
    cape_rows = [
        # (z, half_w, y_center, y_curve, fold_amp, x_shift)
        (0.142, 0.172, +0.256, -0.030, 0.013, +0.056),
        (0.280, 0.152, +0.198, -0.034, 0.011, +0.036),
        (0.425, 0.145, +0.148, -0.040, 0.008, +0.016),
        (0.562, 0.170, +0.104, -0.052, 0.005, +0.000),
        (0.646, 0.170, +0.032, -0.058, 0.002, -0.004),  # meets tabard across top of shoulders!
    ]
    cape_grid: list[list[Vector]] = []
    for iv, (z, hw, yc, ycurv, famp, xs) in enumerate(cape_rows):
        row_pts = []
        for iu in range(4):
            su = -1.0 + 2.0 * (iu / 3.0)
            x = xs + su * hw
            z_off = -0.016 * su if iv == 0 else (-0.020 * (1.0 - su * su) if iv == len(cape_rows) - 1 else 0.0)
            y = yc + ycurv * (su * su) + famp * math.sin(su * math.pi * 1.4)
            row_pts.append(Vector((x, y, z + z_off)))
        cape_grid.append(row_pts)
    mb.add_cloth_slab(
        "cape_back", "burlap_cloth",
        grid_pts=cape_grid, thickness=0.016, rect=atlas["cape_back"],
        outward_hint=Vector((0.0, +1.0, 0.0)),
    )

    # -----------------------------------------------------------------------
    # 7. TWISTED HEMP ROPE BELT + 3 HANGING RUSTED IRON RINGS
    # -----------------------------------------------------------------------
    mb.add_torus(
        "rope_belt", "hemp_rope",
        center=(-0.006, -0.012, 0.378), major_r=0.120, minor_r=0.020,
        segs_u=14, segs_v=4, rect=atlas["rope_belt"],
        scale_xyz=(1.04, 1.00, 1.16),
    )
    ring_specs = [
        ("belt_hitch_l", "belt_ring_l", -0.072, -0.130, -0.076, -0.140, math.radians(-16.0)),
        ("belt_hitch_c", "belt_ring_c", -0.006, -0.138, -0.006, -0.146, math.radians(0.0)),
        ("belt_hitch_r", "belt_ring_r", +0.060, -0.130, +0.064, -0.140, math.radians(+16.0)),
    ]
    for h_nm, r_nm, hx, hy, rx, ry, yaw in ring_specs:
        # Rope loop clasp tying ring tightly to the rope belt
        mb.add_loft_tube(
            h_nm, "hemp_rope",
            points=[
                (hx, hy + 0.006, 0.394),
                (hx, hy - 0.006, 0.372),
                (hx, hy - 0.004, 0.344),
            ],
            radii_xy=[(0.011, 0.012), (0.011, 0.012), (0.010, 0.011)],
            segs=6, rect=atlas[h_nm], up_hint=(1.0, 0.0, 0.0), cap_len_frac=0.35,
        )
        # Chunky hanging forged iron ring (physically touches rope hitch -> guaranteed connected!)
        mb.add_torus(
            r_nm, "iron_weapon",
            center=(rx, ry, 0.316), major_r=0.031, minor_r=0.0095,
            segs_u=8, segs_v=4, rect=atlas[r_nm],
            rot_euler=(math.radians(82.0), 0.0, yaw),
        )

    # -----------------------------------------------------------------------
    # 8. BLAZING MOLTEN-ORANGE FORGED CHAIN (7 Arcing Links + 2 Forearm Wrap Coils!)
    # -----------------------------------------------------------------------
    fore_axis = (fore_p2 - fore_p0).normalized()
    wrap_c0 = fore_p0.lerp(fore_p2, 0.42)
    wrap_c1 = fore_p0.lerp(fore_p2, 0.68)
    wrap_R0 = frame_from_axis(Vector((0.0, 0.0, 1.0)), fore_axis + Vector((0.18, 0.0, 0.12)))
    wrap_R1 = frame_from_axis(Vector((0.0, 0.0, 1.0)), fore_axis + Vector((-0.12, 0.0, -0.14)))
    mb.add_torus(
        "chain_wrap_0", "molten_chain",
        center=wrap_c0, major_r=0.062, minor_r=0.0130,
        segs_u=10, segs_v=4, rect=atlas["chain_wrap_0"],
        rot_mat=wrap_R0,
    )
    mb.add_torus(
        "chain_wrap_1", "molten_chain",
        center=wrap_c1, major_r=0.063, minor_r=0.0130,
        segs_u=10, segs_v=4, rect=atlas["chain_wrap_1"],
        rot_mat=wrap_R1,
    )

    # High sweeping parabolic arc from inside the right edge of `oath_rod_ring` down to `chain_wrap_0`!
    p0 = ring_center + Vector((+0.048, 0.0, +0.005))
    p3 = wrap_c0 + Vector((-0.010, -0.005, +0.056))
    p1 = Vector((+0.042, -0.108, 0.985))
    p2 = Vector((+0.258, -0.118, 0.775))

    n_samples = 200
    ts = [i / (n_samples - 1) for i in range(n_samples)]
    c_pts = [cubic_bezier(p0, p1, p2, p3, t) for t in ts]
    cum_s = [0.0]
    for i in range(1, n_samples):
        cum_s.append(cum_s[-1] + (c_pts[i] - c_pts[i - 1]).length)
    total_len = cum_s[-1]

    n_links = 7
    ds = total_len / n_links
    bend_r = 0.021
    wire_r = 0.0118
    half_straight = max(0.016, 0.50 * ds - bend_r + 0.005)

    def sample_at_arc(s_target: float) -> tuple[Vector, Vector]:
        s_clamped = max(0.0, min(total_len, s_target))
        for i in range(1, n_samples):
            if cum_s[i] >= s_clamped:
                frac = (s_clamped - cum_s[i - 1]) / max(1e-8, cum_s[i] - cum_s[i - 1])
                t = ts[i - 1] + frac * (ts[i] - ts[i - 1])
                return cubic_bezier(p0, p1, p2, p3, t), cubic_bezier_deriv(p0, p1, p2, p3, t).normalized()
        return p3, cubic_bezier_deriv(p0, p1, p2, p3, 1.0).normalized()

    for idx in range(n_links):
        s_mid = (idx + 0.5) * ds
        pos, tang = sample_at_arc(s_mid)
        if idx % 2 == 0:
            hint_z = Vector((0.0, -1.0, 0.0))
        else:
            hint_z = Vector((0.0, -0.25, 0.96)).normalized()
        R_link = frame_from_axis(tang, hint_z)
        mb.add_oval_link(
            f"chain_link_{idx}", "molten_chain",
            center=pos, half_straight=half_straight, bend_r=bend_r, wire_r=wire_r,
            segs_u=8, segs_v=4, rect=atlas[f"chain_link_{idx}"],
            rot_mat=R_link,
        )

    # Normalize entire asset to exact contract: Z_min == 0.0, max_extent == 1.0, centered XY!
    mb.normalize_to_contract()

    # Build single Blender Mesh object with exact root node name "pledge_link"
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
    """Exact 8-neighbor iterative gutter bleed dilation into transparent/unpainted margin."""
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
    # Tangent-space OpenGL normal: +X right, +Y up (note image row 0 is top so +Y = -row)
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), np.array([0.24, 0.21, 0.19], dtype=np.float32))
    orm = np.full((H, W, 3), np.array([1.0, 0.65, 0.50], dtype=np.float32))
    normal = np.full((H, W, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    for idx, (nm, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * W)))
        x1 = min(W, int(math.ceil(rect.u1 * W)))
        # Image row 0 = V=1.0, row H-1 = V=0.0
        y0 = max(0, int(math.floor((1.0 - rect.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)))
        ch, cw = y1 - y0, x1 - x0
        if ch <= 0 or cw <= 0:
            continue

        lu = np.linspace(0.0, 1.0, cw, dtype=np.float32)[None, :]
        lv = np.linspace(1.0, 0.0, ch, dtype=np.float32)[:, None]  # lv=1 at top, lv=0 at bottom
        seed = 55500 + idx * 97
        role = rect.role

        if role in ("iron_body", "iron_head", "iron_weapon"):
            rust_amt = float(rect.meta.get("rust", 0.85))
            n_coarse = fbm_2d(ch, cw, 5, seed, octaves=3)
            n_fine = fbm_2d(ch, cw, 16, seed + 17, octaves=3)
            pits = np.clip((fbm_2d(ch, cw, 24, seed + 37, octaves=2) - 0.57) * 4.0, 0.0, 1.0)

            # Subtle mottled dusty ochre-rust blooms in crevices (never overwhelms cast iron!)
            rust_m = np.clip((n_coarse * 0.72 + n_fine * 0.28 - (0.62 - 0.14 * rust_amt)) * 3.0, 0.0, 1.0)
            # Authentic weathered forged cast-iron gunmetal charcoal
            c_iron = np.array([0.27, 0.25, 0.24], dtype=np.float32)
            c_steel = np.array([0.45, 0.43, 0.41], dtype=np.float32)
            c_rust_dark = np.array([0.42, 0.26, 0.16], dtype=np.float32)
            c_rust_bright = np.array([0.56, 0.34, 0.18], dtype=np.float32)

            edge_wear = np.clip((n_fine - 0.50) * 2.2, 0.0, 1.0)
            col = c_iron[None, None, :] * (1.0 - 0.45 * edge_wear[..., None]) + c_steel[None, None, :] * (0.45 * edge_wear[..., None])
            rust_col = c_rust_dark[None, None, :] * (1.0 - n_fine[..., None]) + c_rust_bright[None, None, :] * n_fine[..., None]
            col = col * (1.0 - 0.62 * rust_m[..., None]) + rust_col * (0.62 * rust_m[..., None])
            col *= (1.0 - 0.28 * pits[..., None])

            ao = np.clip(0.84 + 0.16 * lv - 0.22 * pits, 0.48, 1.0)
            rough = np.clip(0.54 + 0.28 * rust_m + 0.14 * pits - 0.08 * edge_wear, 0.44, 0.88)
            metal = np.clip(0.76 - 0.46 * rust_m - 0.10 * pits, 0.24, 0.84)
            h_map = (0.55 * n_coarse + 0.45 * n_fine) - 0.50 * pits

            if rect.meta.get("rivets"):
                rv_v = np.exp(-((lv - 0.50) / 0.12) ** 2)
                rv_u = np.maximum(0.0, np.cos((lu * 6.0) * 2.0 * math.pi)) ** 8
                stud = rv_v * rv_u
                h_map += 0.65 * stud
                col = col * (1.0 - 0.45 * stud[..., None]) + np.array([0.55, 0.50, 0.46])[None, None, :] * (0.45 * stud[..., None])
                rough = np.clip(rough - 0.16 * stud, 0.34, 0.88)

            em = np.zeros((ch, cw, 3), dtype=np.float32)
            if rect.meta.get("visor_glow"):
                du = np.abs(lu - 0.50)
                v_band = np.clip((lv - 0.28) * 6.0, 0.0, 1.0) * np.clip((0.90 - lv) * 10.0, 0.0, 1.0)
                slit_core = np.exp(-((du / 0.020) ** 2)) * v_band
                slit_halo = np.exp(-((du / 0.048) ** 2)) * v_band
                col *= (1.0 - 0.45 * slit_halo[..., None])
                col = col * (1.0 - 0.85 * slit_core[..., None]) + np.array([1.0, 0.68, 0.04])[None, None, :] * (0.85 * slit_core[..., None])
                em = np.array([1.0, 0.64, 0.02], dtype=np.float32)[None, None, :] * (0.72 * slit_core[..., None] + 0.16 * slit_halo[..., None])
                h_map -= 0.45 * slit_core

            nrm = height_to_normal(h_map, strength=2.4)

        elif role == "burlap_cloth":
            # Authentic weathered oatmeal-khaki coarse burlap (matches ref & original Luma balance!)
            n_var = fbm_2d(ch, cw, 6, seed, octaves=3)
            n_fib = fbm_2d(ch, cw, 28, seed + 51, octaves=2)
            folds_n = float(rect.meta.get("folds", 4))
            soot_bot = float(rect.meta.get("soot_bot", 0.42))

            warp = np.sin(lu * 2.0 * math.pi * 48.0)
            weft = np.sin(lv * 2.0 * math.pi * 48.0)
            weave = 0.5 + 0.25 * warp + 0.25 * weft + 0.18 * (warp * weft)
            drape = 0.5 + 0.5 * np.sin((lu * folds_n + 0.15 * n_var) * 2.0 * math.pi)
            hem_grime = np.clip((0.30 - lv) / 0.30, 0.0, 1.0) ** 1.3 * soot_bot

            c_burlap_hi = np.array([0.66, 0.58, 0.45], dtype=np.float32)
            c_burlap_lo = np.array([0.45, 0.38, 0.28], dtype=np.float32)
            c_soot = np.array([0.28, 0.23, 0.17], dtype=np.float32)

            t_col = np.clip(0.42 * weave + 0.38 * drape + 0.20 * n_var, 0.0, 1.0)
            col = c_burlap_lo[None, None, :] * (1.0 - t_col[..., None]) + c_burlap_hi[None, None, :] * t_col[..., None]
            col *= (0.91 + 0.18 * n_fib[..., None])
            col = col * (1.0 - hem_grime[..., None]) + c_soot[None, None, :] * hem_grime[..., None]

            ao = np.clip(0.76 + 0.24 * drape - 0.20 * hem_grime, 0.50, 1.0)
            rough = np.clip(0.89 + 0.07 * (1.0 - weave), 0.85, 0.97)
            metal = np.zeros((ch, cw), dtype=np.float32)
            h_map = 0.45 * weave + 0.35 * drape + 0.20 * n_fib
            nrm = height_to_normal(h_map, strength=2.6)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "hemp_rope":
            twist = float(rect.meta.get("twist", 12))
            n_fib = fbm_2d(ch, cw, 22, seed + 13, octaves=2)
            strand = 0.5 + 0.5 * np.sin((lu * twist + lv * 3.0) * 2.0 * math.pi)
            fine_fib = 0.5 + 0.5 * np.sin((lu * twist * 3.0 + lv * 9.0) * 2.0 * math.pi)
            c_hi = np.array([0.64, 0.51, 0.34], dtype=np.float32)
            c_lo = np.array([0.36, 0.27, 0.17], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - strand[..., None]) + c_hi[None, None, :] * strand[..., None]
            col *= (0.90 + 0.18 * fine_fib[..., None] * 0.5 + 0.10 * n_fib[..., None])
            ao = np.clip(0.66 + 0.34 * strand, 0.55, 1.0)
            rough = np.full((ch, cw), 0.90, dtype=np.float32)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(0.75 * strand + 0.25 * fine_fib, strength=3.0)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role in ("molten_chain", "molten_visor"):
            # sRGB-calibrated incandescent golden-orange (high sRGB green -> vivid molten orange in linear!)
            n_heat = fbm_2d(ch, cw, 10, seed + 29, octaves=2)
            if role == "molten_visor":
                core = np.clip(1.0 - np.abs(lu - 0.50) * 2.4, 0.0, 1.0) ** 1.4
            else:
                ring_prof = 0.5 + 0.5 * np.cos((lv - 0.50) * 2.0 * math.pi)
                core = np.clip(0.32 + 0.56 * ring_prof + 0.18 * (n_heat - 0.5), 0.0, 1.0)

            c_edge = np.array([1.00, 0.56, 0.02], dtype=np.float32)
            c_mid  = np.array([1.00, 0.78, 0.06], dtype=np.float32)
            c_hot  = np.array([1.00, 0.95, 0.30], dtype=np.float32)

            t1 = np.clip(core * 2.0, 0.0, 1.0)
            t2 = np.clip((core - 0.5) * 2.0, 0.0, 1.0)
            col = c_edge[None, None, :] * (1.0 - t1[..., None]) + c_mid[None, None, :] * t1[..., None]
            col = col * (1.0 - t2[..., None]) + c_hot[None, None, :] * t2[..., None]

            ao = np.ones((ch, cw), dtype=np.float32)
            rough = np.full((ch, cw), 0.30, dtype=np.float32)
            metal = np.full((ch, cw), 0.15, dtype=np.float32)
            nrm = height_to_normal(n_heat, strength=0.8)
            em = np.clip(col * 1.0, 0.0, 1.0)

        else:
            raise ValueError(f"Unknown role: {role}")

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        normal[y0:y1, x0:x1] = np.clip(nrm, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    # Apply exact 6px gutter bleed dilation across all 4 textures!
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
# Single OPAQUE PBR Material Builder (`M_PledgeLink`)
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
    bsdf.inputs["Emission Strength"].default_value = 1.55  # Vivid incandescent golden-orange glow!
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

    # glTF AO socket node group (standard glTF exporter convention)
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
    bg.inputs[0].default_value = (0.2159, 0.2159, 0.2159, 1.0)  # sRGB #808080 neutral studio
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
    add_area_light("Key_FL",  (-1.60, -2.30, 2.05), t, 175.0, 1.6, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 120.0, 1.8, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 150.0, 1.6, (1.0, 0.95, 0.90))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t, 115.0, 1.5, (0.97, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="pledge_link_proof_"))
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

        # Matched 3/4 showcasing helmet visor, glowing arcing chain, oath-rod, pincer claw, tabard & 3 belt rings!
        im_3q = render_view("matched_3q", (0.68, -1.85, 0.62), (0.0, 0.0, 0.50), lens=50.0)
        # Front (-Y) straight-on hero silhouette!
        im_front = render_view("front", (0.0, -1.98, 0.54), (0.0, 0.0, 0.50), lens=50.0)
        # Side/Back 3/4 showcasing billowing burlap cape, shoulder wrap, chain arc & riveted bracer!
        im_back_3q = render_view("side_back", (-1.18, 1.56, 0.66), (0.0, 0.0, 0.50), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 7,570t | RIGHT: New) at max_m = 0.763m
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

        SHELF_Z = 0.55
        SHELF_SCALE = ORIG_MAX_M  # exact 0.763m world scale!
        X_SEP = 0.44
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.6, 0.90, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.96), (2.6, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.52, SHELF_Z + 0.46), (2.6, 0.05, 1.00), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.38))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.38), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(34, 22, 14), outline=(252, 134, 28))
                draw.text((x0 + 7, y0 + 3), txt, fill=(254, 246, 236), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (pledge_link.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 18, 15))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(38, 26, 18))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(252, 132, 26), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 246, 236),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(232, 210, 188),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (196, 86, 18), 1),
            ("GRAYSCALE (Rec.709)", (64, 60, 56), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 248, 240, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 30, 20))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 240, 228), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(196, 98, 32), width=1)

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

    print(f"[1/6] Building {MODEL_ID} rusted-iron furnace-golem & molten-chain mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_pledge_link_mesh()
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
