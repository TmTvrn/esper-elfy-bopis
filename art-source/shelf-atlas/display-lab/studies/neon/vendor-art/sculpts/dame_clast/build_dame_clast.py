#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dame Clast (`dame_clast`, Gallery #538, Geode)

Regal faceted alabaster-limestone geode sorceress tapering to a sharp crystal-spindle point
on Z = 0.000, crowned by a cleaved hollow split-geode head lined with glittering rose-magenta
druzy quartz and twin glowing incandescent pink crystal eyes. Draped in a dramatic high-collared
flowing ruby-crimson velvet cloak lined in pale stone-grey and fastened with a faceted stone
brooch, wearing plush velvet wrist cuffs with stone studs. Her raised right hand (-X) cradles a
rugged stone clump sprouting a radiant bouquet of six glowing magenta-pink quartz crystal spires,
while her slender left hand (+X) rests gracefully across her faceted chest.

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `dame_clast`:
  - Target budget: ~1,350–1,650 tris (~47–57% reduction vs 3,126 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_DameClast`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero global UV overlaps!)
  - Exact engine root node name: "dame_clast"
  - Extras: {"model": "dame_clast", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dame_clast"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dame_clast.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "dame_clast"
ASSET_NAME = "dame_clast"
DISPLAY_NAME = "Dame Clast"
GALLERY_ID = 538
COLLECTION = "Geode"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DameClast"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3126
ORIG_MAX_M = 0.509
ORIG_DIMS_BLENDER = [0.99185, 0.62368, 1.0]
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

    def add_geode_torus(
        self,
        name: str,
        role: str,
        center,
        major_r: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = False,
    ):
        """Jagged V-cleft / heart-split faceted geode rim facing straight -Y!"""
        c = Vector(center)
        sx, sy, sz = scale_xyz

        # Build closed jagged V-cleft heart spine in XZ plane (facing -Y)
        spine: list[tuple[float, float]] = []
        chins: list[float] = []
        for i in range(segs_u):
            # th = pi/2 -> +Z (deep top V-cleft), th = -pi/2 -> -Z (sharp V-chin into neck)
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            crown_dip = max(0.0, st) ** 9.0
            chin_pull = max(0.0, -st) ** 1.8
            brow_flare = (abs(ct) ** 0.7) * max(0.0, st)
            jag = 1.0 + 0.045 * (1.0 if (i % 2 == 0) else -1.0)
            rx = major_r * sx * (1.0 + 0.14 * brow_flare) * (1.0 - 0.30 * chin_pull) * jag
            rz = major_r * sy * (1.0 - 0.48 * crown_dip + 0.22 * brow_flare + 0.32 * chin_pull) * jag
            spine.append((rx * ct, rz * st))
            chins.append(chin_pull)

        # Compute clean outward 2D normals in XZ plane around the spine
        out_n: list[tuple[float, float]] = []
        for i in range(segs_u):
            px, pz = spine[(i - 1) % segs_u]
            nx, nz = spine[(i + 1) % segs_u]
            tx, tz = nx - px, nz - pz
            # Counter-clockwise spine in XZ -> outward normal is (tz, -tx)
            ox, oz = tz, -tx
            ln = math.hypot(ox, oz) + 1e-8
            ox, oz = ox / ln, oz / ln
            # Ensure outward points away from origin
            if ox * spine[i][0] + oz * spine[i][1] < 0.0:
                ox, oz = -ox, -oz
            out_n.append((ox, oz))

        verts, grid = [], []
        for i in range(segs_u):
            sp_x, sp_z = spine[i]
            ox, oz = out_n[i]
            chin_pull = chins[i]
            # Taper cross-section smoothly into narrow V-chin so inner walls stay well clear
            r_xy = minor_r * (1.0 - 0.38 * chin_pull) * (1.0 + 0.08 * (1.0 if (i % 2 == 0) else -1.0))
            r_y = minor_r * sz * (1.0 - 0.20 * chin_pull)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cph, sph = math.cos(ph), math.sin(ph)
                # Slightly jagged inner-front crystal fracture lip (ph around pi/2..pi)
                inner_jag = 1.0 + (0.14 if (i % 2 == 0 and sph > 0.2) else 0.0)
                vp = Vector((
                    c.x + sp_x + ox * (r_xy * cph * inner_jag),
                    c.y - r_y * sph,
                    c.z + sp_z + oz * (r_xy * cph * inner_jag),
                ))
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

    def add_geode_back_dome(
        self,
        name: str,
        role: str,
        center,
        radius: float,
        segs: int,
        rings: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = False,
    ):
        """V-cleft faceted rear geode boulder dome sealing the back while preserving the top V-notch silhouette!"""
        c = Vector(center)
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            # Dip top-center (+Z, near X=0) deeply downward to preserve the cracked V-notch silhouette!
            top_cleft = max(0.0, p.z) ** 2.4 * math.exp(-((p.x / 0.34) ** 2))
            chin_taper = max(0.0, -p.z) ** 1.8
            qx = p.x * radius * sx * (1.0 - 0.34 * chin_taper)
            qy = p.y * radius * sy
            qz = p.z * radius * sz * (1.0 - 0.48 * top_cleft + 0.14 * chin_taper)
            return c + Vector((qx, qy, qz))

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
        cap_end_len_frac: float | None = None,
        power: float = 1.0,
        twist_phase: float = 0.0,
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
        efrac = cap_len_frac if cap_end_len_frac is None else cap_end_len_frac
        p_s = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        p_e = pts[-1] + frames[-1][0] * (rm_e * efrac)
        verts = [p_s, p_e]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = twist_phase + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** power, ct) * rxi
                py = math.copysign(abs(st) ** power, st) * ryi
                vp = pts[i] + ni * px + bi * py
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
# UV Atlas Layout — 35 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single watertight shell gets its OWN dedicated UV rectangle with
    pad >= 0.0068 (~14px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A: Flowing Ruby-Crimson Velvet Cape, Standing Collar & Billowing Fold (u=[0.00..0.50], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("cape_main",     "velvet_cape",   {}),
        ("cape_collar",   "velvet_collar", {}),
        ("cape_billow_r", "velvet_cape",   {}),
        ("cape_brooch",   "stone_brooch",  {}),
    ], cols=2, rows=2, u0=0.00, v0=0.52, u1=0.50, v1=1.00, pad=0.0068))

    # Zone B: Split Geode Head, Crystalline Cavern Teeth, Blazing Eyes & Faceted Stone Body (u=[0.50..1.00], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("head_geode_ring", "geode_head", {}),
        ("head_geode_back", "geode_back", {}),
        ("body_torso",      "stone_body", {}),
        ("body_spindle",    "stone_body", {}),
    ], cols=4, rows=1, u0=0.50, v0=0.76, u1=1.00, v1=1.00, pad=0.0070))

    atlas.update(build_grid_rects([
        ("eye_crystal_r", "eye_crystal", {}),
        ("eye_crystal_l", "eye_crystal", {}),
        ("geode_tooth_0", "geode_tooth", {}),
        ("geode_tooth_1", "geode_tooth", {}),
        ("geode_tooth_2", "geode_tooth", {}),
        ("geode_tooth_3", "geode_tooth", {}),
        ("geode_tooth_4", "geode_tooth", {}),
        ("geode_tooth_5", "geode_tooth", {}),
        ("geode_tooth_6", "geode_tooth", {}),
        ("geode_tooth_7", "geode_tooth", {}),
        ("geode_tooth_8", "geode_tooth", {}),
        ("geode_tooth_9", "geode_tooth", {}),
    ], cols=6, rows=2, u0=0.50, v0=0.52, u1=1.00, v1=0.76, pad=0.0070))

    # Zone C: Glowing Magenta Quartz Crystal Bouquet & Volcanic Rock Base (u=[0.00..0.50], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("crystal_rock_base", "rock_base",    {}),
        ("crystal_0",         "pink_crystal", {}),
        ("crystal_1",         "pink_crystal", {}),
        ("crystal_2",         "pink_crystal", {}),
        ("crystal_3",         "pink_crystal", {}),
        ("crystal_4",         "pink_crystal", {}),
        ("crystal_5",         "pink_crystal", {}),
        ("cuff_r",            "velvet_cuff",  {}),
        ("cuff_l",            "velvet_cuff",  {}),
        ("cuff_btn_r",        "stone_brooch", {}),
        ("cuff_btn_l",        "stone_brooch", {}),
        ("neck_stalk",        "stone_body",   {}),
    ], cols=4, rows=3, u0=0.00, v0=0.00, u1=0.50, v1=0.52, pad=0.0068))

    # Zone D: Faceted Alabaster Arms & Delicate Sculpted Hands (u=[0.50..1.00], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("arm_r_upper",  "stone_body", {}),
        ("arm_r_fore",   "stone_body", {}),
        ("hand_r_palm",  "stone_body", {}),
        ("hand_r_f0",    "stone_body", {}),
        ("hand_r_f1",    "stone_body", {}),
        ("hand_r_f2",    "stone_body", {}),
        ("arm_l_upper",  "stone_body", {}),
        ("arm_l_fore",   "stone_body", {}),
        ("hand_l_palm",  "stone_body", {}),
        ("hand_l_f0",    "stone_body", {}),
        ("hand_l_f1",    "stone_body", {}),
        ("hand_l_f2",    "stone_body", {}),
    ], cols=4, rows=3, u0=0.50, v0=0.00, u1=1.00, v1=0.52, pad=0.0068))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Dame Clast (~1,600 tris, Single Outward Assembly!)
# ---------------------------------------------------------------------------
def build_dame_clast_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. FACETED ALABASTER-LIMESTONE HOURGLASS BODY & POINTED CRYSTAL SPINDLE
    # =========================================================================
    # Lower inverted hexagonal limestone diamond/spindle tapering to crisp point on Z = 0.000!
    mb.add_loft_tube(
        "body_spindle",
        "stone_body",
        points=[
            (0.055, -0.025, 0.032),
            (0.055, -0.025, 0.165),
            (0.055, -0.025, 0.345),
            (0.055, -0.025, 0.455),
        ],
        radii_xy=[
            (0.014, 0.012),
            (0.064, 0.052),
            (0.118, 0.088),
            (0.044, 0.038),
        ],
        segs=6,
        rect=atlas["body_spindle"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=2.45,  # razor-sharp limestone obelisk point touching Z = 0.000!
        cap_end_len_frac=0.35,
    )

    # Angular faceted upper chest flaring into bold pointed stone shoulders!
    mb.add_loft_tube(
        "body_torso",
        "stone_body",
        points=[
            (0.055, -0.025, 0.435),
            (0.055, -0.028, 0.545),
            (0.055, -0.028, 0.650),
            (0.055, -0.022, 0.692),
        ],
        radii_xy=[
            (0.044, 0.038),
            (0.102, 0.072),
            (0.162, 0.070),
            (0.046, 0.042),
        ],
        segs=6,
        rect=atlas["body_torso"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )

    # Slender faceted limestone neck rising cleanly out of the high velvet collar!
    mb.add_loft_tube(
        "neck_stalk",
        "stone_body",
        points=[
            (0.055, -0.020, 0.665),
            (0.055, -0.022, 0.775),
        ],
        radii_xy=[(0.036, 0.034), (0.028, 0.028)],
        segs=6,
        rect=atlas["neck_stalk"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )

    # =========================================================================
    # 2. CLEAVED HOLLOW SPLIT-GEODE HEAD, JAGGED CRYSTAL TEETH & TWIN EYES
    # =========================================================================
    # Jagged V-cleft / heart-split faceted geode rim facing straight -Y!
    mb.add_geode_torus(
        "head_geode_ring",
        "geode_head",
        center=(0.055, -0.042, 0.858),
        major_r=0.098,
        minor_r=0.027,
        segs_u=16,
        segs_v=6,
        rect=atlas["head_geode_ring"],
        scale_xyz=(1.08, 1.06, 1.48),
        smooth=False,
    )

    # Matching V-notched faceted limestone rear geode boulder sealing the back (+Y) & deep dark-magenta cavern!
    mb.add_geode_back_dome(
        "head_geode_back",
        "geode_back",
        center=(0.055, 0.028, 0.858),
        radius=0.118,
        segs=8,
        rings=4,
        rect=atlas["head_geode_back"],
        scale_xyz=(1.04, 0.66, 1.02),
        smooth=False,
    )

    # 10 jagged 3D faceted dark-magenta quartz crystal teeth lining the inner geode cavity!
    # Bases root cleanly into head_geode_ring / head_geode_back for 1 connected contact assembly.
    geode_teeth = [
        ("geode_tooth_0", ( 0.055, -0.044, 0.930), ( 0.055, -0.068, 0.878), [0.018, 0.010], 1.15),  # top V-notch stalactite
        ("geode_tooth_1", (-0.010, -0.046, 0.924), ( 0.014, -0.072, 0.892), [0.017, 0.009], 1.10),  # upper-left brow
        ("geode_tooth_2", ( 0.120, -0.046, 0.922), ( 0.096, -0.072, 0.890), [0.017, 0.009], 1.10),  # upper-right brow
        ("geode_tooth_3", (-0.032, -0.048, 0.862), (-0.002, -0.072, 0.858), [0.016, 0.009], 1.10),  # mid-left cheek
        ("geode_tooth_4", ( 0.142, -0.048, 0.860), ( 0.112, -0.072, 0.856), [0.016, 0.009], 1.10),  # mid-right cheek
        ("geode_tooth_5", (-0.018, -0.048, 0.808), ( 0.014, -0.070, 0.828), [0.016, 0.009], 1.10),  # lower-left jaw
        ("geode_tooth_6", ( 0.128, -0.048, 0.806), ( 0.096, -0.070, 0.826), [0.016, 0.009], 1.10),  # lower-right jaw
        ("geode_tooth_7", ( 0.055, -0.044, 0.768), ( 0.055, -0.068, 0.824), [0.017, 0.009], 1.15),  # bottom V-chin stalagmite
        ("geode_tooth_8", (-0.024, -0.042, 0.892), ( 0.002, -0.066, 0.876), [0.015, 0.008], 1.05),  # inner left-upper cluster
        ("geode_tooth_9", ( 0.134, -0.042, 0.890), ( 0.108, -0.066, 0.874), [0.015, 0.008], 1.05),  # inner right-upper cluster
    ]
    for tnm, tp0, tp1, trads, ttip in geode_teeth:
        mb.add_loft_tube(
            tnm,
            "geode_tooth",
            points=[tp0, tp1],
            radii_xy=trads,
            segs=4,
            rect=atlas[tnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.35,
            cap_end_len_frac=ttip,
        )

    # Twin blazing vertical diamond-faceted incandescent pink crystal eyes inside the jagged magenta cavern!
    # Rear bases extend cleanly back into head_geode_back (y = -0.024) to guarantee 1 connected contact assembly!
    mb.add_loft_tube(
        "eye_crystal_r",
        "eye_crystal",
        points=[
            (0.026, -0.024, 0.862),
            (0.026, -0.052, 0.862),
            (0.026, -0.068, 0.862),
        ],
        radii_xy=[(0.010, 0.019), (0.015, 0.029), (0.008, 0.016)],
        segs=4,
        rect=atlas["eye_crystal_r"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.55,
        cap_end_len_frac=0.95,
    )
    mb.add_loft_tube(
        "eye_crystal_l",
        "eye_crystal",
        points=[
            (0.084, -0.024, 0.856),
            (0.084, -0.052, 0.856),
            (0.084, -0.068, 0.856),
        ],
        radii_xy=[(0.009, 0.018), (0.014, 0.027), (0.007, 0.015)],
        segs=4,
        rect=atlas["eye_crystal_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.55,
        cap_end_len_frac=0.95,
    )

    # =========================================================================
    # 3. HIGH-COLLARED RUBY-CRIMSON VELVET CAPE, STONE BROOCH & WRIST CUFFS
    # =========================================================================
    # Regal high standing flared crimson velvet sorceress collar framing the neck & lower geode!
    col_nv, col_nu = 7, 3
    col_c = Vector((0.055, -0.018, 0.662))
    col_grid: list[list[Vector]] = []
    for iv in range(col_nv):
        tv = iv / (col_nv - 1)
        # Wrap around the back (+Y) from +115° (+X front) through 0° (+Y back) to -115° (-X front)
        ang = math.radians(115.0 - tv * 230.0)
        sa, ca = math.sin(ang), math.cos(ang)
        wing_lift = 0.036 * (abs(sa) ** 1.5)
        row = []
        for iu in range(col_nu):
            tu = iu / (col_nu - 1)  # 0 = snug neck base, 1 = wide dramatic flared collar rim!
            r_x = 0.048 + 0.125 * (tu ** 1.25)
            r_y = 0.045 + 0.088 * (tu ** 1.25)
            x = col_c.x + r_x * sa
            y = col_c.y + r_y * ca
            z = col_c.z + (0.118 + wing_lift) * tu
            row.append(Vector((x, y, z)))
        col_grid.append(row)
    mb.add_cloth_slab(
        "cape_collar",
        "velvet_collar",
        col_grid,
        thickness=0.015,
        rect=atlas["cape_collar"],
        outward_hint=lambda p: Vector((p.x - col_c.x, p.y - col_c.y, -0.25)).normalized(),
        smooth=True,
    )

    # Round faceted limestone cape clasp brooch right below the velvet collar!
    mb.add_sphere(
        "cape_brooch",
        "stone_brooch",
        center=(0.055, -0.098, 0.656),
        radius=0.029,
        segs=8,
        rings=3,
        rect=atlas["cape_brooch"],
        scale_xyz=(1.0, 0.55, 1.0),
        smooth=False,
    )

    # Dramatic sweeping ruby-crimson velvet cloak hugging shoulders (tv=1 -> intersects body_torso & cape_collar!)
    # and flaring wide behind her with pale stone-grey inner lining!
    cm_nv, cm_nu = 5, 9
    cm_grid: list[list[Vector]] = []
    for iv in range(cm_nv):
        tv = iv / (cm_nv - 1)  # 0 = bottom hem, 1 = upper shoulders hugging body_torso & cape_collar!
        row = []
        for iu in range(cm_nu):
            tu = iu / (cm_nu - 1)  # 0 = wide right-swept wing (-X), 1 = draped left hem (+X)
            # Clean monotonic wraparound around torso (zero shoulder pinch / zero self-crossing!)
            span_lo = -102.0 - 12.0 * tv
            span_hi =  100.0 + 10.0 * tv
            ang = math.radians(span_lo + tu * (span_hi - span_lo))
            sa, ca = math.sin(ang), math.cos(ang)
            asym = 1.0 + 0.28 * max(0.0, -sa) * (1.0 - 0.55 * tv)
            wave = (1.0 - tv) * 0.030 * math.sin(tu * math.pi * 4.0)
            r_x = (0.118 + 0.282 * ((1.0 - tv) ** 0.85)) * asym + wave
            r_y = (0.058 + 0.212 * ((1.0 - tv) ** 0.88)) + wave * 0.50
            x = 0.045 + r_x * sa
            y = -0.022 + r_y * (0.38 + 0.62 * ca) + 0.070 * (1.0 - tv)
            z = 0.195 + 0.470 * tv + 0.030 * (1.0 - tv) * math.cos(tu * math.pi * 3.0)
            row.append(Vector((x, y, z)))
        cm_grid.append(row)
    mb.add_cloth_slab(
        "cape_main",
        "velvet_cape",
        cm_grid,
        thickness=0.015,
        rect=atlas["cape_main"],
        outward_hint=lambda p: Vector((p.x - 0.055, p.y - (-0.025), 0.14)).normalized(),
        smooth=True,
    )

    # Lush front-sweeping ruby-crimson velvet billow curling outward on -X (viewer's left) just like dame_clast.jpg!
    # Clean monotonic parameterization with zero pinches or self-crossings!
    cb_nv, cb_nu = 4, 5
    cb_grid: list[list[Vector]] = []
    for iv in range(cb_nv):
        tv = iv / (cb_nv - 1)  # 0 = lower swirling velvet hem, 1 = high drape joining cape_main behind shoulder
        row = []
        for iu in range(cb_nu):
            tu = iu / (cb_nu - 1)  # 0 = outer billowing -X edge, 1 = inner fold joining cape_main
            # Smooth convex billow facing front-left (-X, -Y, +Z) so rich ruby velvet shows prominently from front!
            x = (-0.465 + 0.285 * tv) + tu * (0.280 - 0.100 * tv)
            y = (-0.095 + 0.115 * tv) + tu * 0.140 - 0.048 * math.sin(tu * math.pi) * (1.0 - 0.5 * tv)
            z = (0.255 + 0.345 * tv) + 0.042 * math.sin(tu * math.pi) * (1.0 - 0.4 * tv)
            row.append(Vector((x, y, z)))
        cb_grid.append(row)
    mb.add_cloth_slab(
        "cape_billow_r",
        "velvet_cape",
        cb_grid,
        thickness=0.014,
        rect=atlas["cape_billow_r"],
        outward_hint=Vector((-0.45, -0.78, 0.44)).normalized(),
        smooth=True,
    )

    # =========================================================================
    # 4. RAISED RIGHT ARM (-X), VELVET CUFF, HAND & GLOWING PINK CRYSTAL BOUQUET
    # =========================================================================
    mb.add_loft_tube(
        "arm_r_upper",
        "stone_body",
        points=[
            (-0.085, -0.028, 0.635),
            (-0.195, -0.042, 0.608),
            (-0.260, -0.055, 0.600),
        ],
        radii_xy=[0.032, 0.026, 0.024],
        segs=5,
        rect=atlas["arm_r_upper"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_r_fore",
        "stone_body",
        points=[
            (-0.260, -0.055, 0.600),
            (-0.308, -0.068, 0.688),
            (-0.352, -0.082, 0.775),
        ],
        radii_xy=[0.024, 0.023, 0.021],
        segs=5,
        rect=atlas["arm_r_fore"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # Plush flared crimson velvet right wrist cuff + round pale-stone stud button!
    mb.add_loft_tube(
        "cuff_r",
        "velvet_cuff",
        points=[
            (-0.282, -0.062, 0.650),
            (-0.310, -0.070, 0.700),
            (-0.332, -0.076, 0.742),
        ],
        radii_xy=[0.054, 0.048, 0.042],
        segs=8,
        rect=atlas["cuff_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.16,
    )
    mb.add_sphere(
        "cuff_btn_r",
        "stone_brooch",
        center=(-0.310, -0.118, 0.695),
        radius=0.018,
        segs=6,
        rings=3,
        rect=atlas["cuff_btn_r"],
        scale_xyz=(1.0, 0.55, 1.0),
        smooth=False,
    )
    # Graceful upturned alabaster palm & cradling fingers supporting the pink quartz cluster!
    mb.add_loft_tube(
        "hand_r_palm",
        "stone_body",
        points=[
            (-0.345, -0.080, 0.772),
            (-0.382, -0.085, 0.780),
            (-0.420, -0.088, 0.785),
        ],
        radii_xy=[(0.024, 0.015), (0.032, 0.014), (0.028, 0.012)],
        segs=5,
        rect=atlas["hand_r_palm"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    r_hand_fingers = [
        ("hand_r_f0", [(-0.415, -0.074, 0.785), (-0.452, -0.072, 0.832)], [0.011, 0.006]),
        ("hand_r_f1", [(-0.420, -0.092, 0.784), (-0.460, -0.098, 0.840)], [0.011, 0.006]),
        ("hand_r_f2", [(-0.382, -0.106, 0.784), (-0.405, -0.125, 0.835)], [0.011, 0.006]),
    ]
    for fnm, fpts, frads in r_hand_fingers:
        mb.add_loft_tube(
            fnm,
            "stone_body",
            points=fpts,
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.45,
        )

    # Rugged dark-grey volcanic stone matrix base sitting right in her raised palm!
    rock_c = Vector((-0.394, -0.084, 0.818))
    mb.add_sphere(
        "crystal_rock_base",
        "rock_base",
        center=rock_c,
        radius=0.052,
        segs=8,
        rings=4,
        rect=atlas["crystal_rock_base"],
        scale_xyz=(1.08, 0.96, 0.82),
        smooth=False,
    )

    # Radiant bouquet of SIX crisp faceted hexagonal glowing magenta-pink quartz crystal spires!
    # Center-tallest spire reaches straight to Z_max = 1.000!
    crystals = [
        ("crystal_0", rock_c + Vector(( 0.012,  0.000, 0.010)), rock_c + Vector(( 0.048, -0.006, 0.165)), [0.022, 0.024, 0.019], 1.80),
        ("crystal_1", rock_c + Vector((-0.014,  0.004, 0.010)), rock_c + Vector((-0.032,  0.008, 0.145)), [0.019, 0.020, 0.016], 1.75),
        ("crystal_2", rock_c + Vector((-0.028, -0.006, 0.006)), rock_c + Vector((-0.088, -0.016, 0.105)), [0.016, 0.017, 0.013], 1.70),
        ("crystal_3", rock_c + Vector(( 0.028, -0.006, 0.006)), rock_c + Vector(( 0.090, -0.018, 0.100)), [0.016, 0.017, 0.013], 1.70),
        ("crystal_4", rock_c + Vector(( 0.004, -0.016, 0.004)), rock_c + Vector(( 0.018, -0.056, 0.090)), [0.015, 0.015, 0.011], 1.65),
        ("crystal_5", rock_c + Vector(( 0.032,  0.014, 0.004)), rock_c + Vector(( 0.078,  0.040, 0.084)), [0.014, 0.015, 0.011], 1.65),
    ]
    for cnm, p0, p1, crads, tip_frac in crystals:
        pm = p0.lerp(p1, 0.55)
        mb.add_loft_tube(
            cnm,
            "pink_crystal",
            points=[tuple(p0), tuple(pm), tuple(p1)],
            radii_xy=crads,
            segs=6,
            rect=atlas[cnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.25,
            cap_end_len_frac=tip_frac,
        )

    # =========================================================================
    # 5. GRACEFUL LEFT ARM (+X), VELVET CUFF & DELICATE HAND ON CHEST
    # =========================================================================
    mb.add_loft_tube(
        "arm_l_upper",
        "stone_body",
        points=[
            (0.165, -0.020, 0.625),
            (0.225, -0.035, 0.525),
            (0.258, -0.052, 0.425),
        ],
        radii_xy=[0.032, 0.026, 0.024],
        segs=5,
        rect=atlas["arm_l_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_l_fore",
        "stone_body",
        points=[
            (0.252, -0.052, 0.428),
            (0.188, -0.085, 0.495),
            (0.125, -0.105, 0.565),
        ],
        radii_xy=[0.024, 0.022, 0.020],
        segs=5,
        rect=atlas["arm_l_fore"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # Plush crimson velvet left wrist cuff + round pale-stone stud button!
    mb.add_loft_tube(
        "cuff_l",
        "velvet_cuff",
        points=[
            (0.228, -0.068, 0.452),
            (0.192, -0.084, 0.492),
            (0.160, -0.096, 0.526),
        ],
        radii_xy=[0.050, 0.046, 0.040],
        segs=8,
        rect=atlas["cuff_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=True,
        cap_len_frac=0.16,
    )
    mb.add_sphere(
        "cuff_btn_l",
        "stone_brooch",
        center=(0.192, -0.128, 0.486),
        radius=0.017,
        segs=6,
        rings=3,
        rect=atlas["cuff_btn_l"],
        scale_xyz=(1.0, 0.55, 1.0),
        smooth=False,
    )
    # Delicate alabaster left hand resting gracefully over her faceted chest!
    mb.add_loft_tube(
        "hand_l_palm",
        "stone_body",
        points=[
            (0.132, -0.104, 0.562),
            (0.100, -0.112, 0.580),
            (0.072, -0.114, 0.592),
        ],
        radii_xy=[(0.022, 0.013), (0.028, 0.012), (0.025, 0.010)],
        segs=5,
        rect=atlas["hand_l_palm"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.28,
    )
    l_hand_fingers = [
        ("hand_l_f0", [(0.082, -0.112, 0.602), (0.022, -0.114, 0.614)], [0.009, 0.005]),
        ("hand_l_f1", [(0.074, -0.114, 0.588), (0.010, -0.116, 0.590)], [0.009, 0.005]),
        ("hand_l_f2", [(0.076, -0.114, 0.574), (0.020, -0.114, 0.568)], [0.008, 0.005]),
    ]
    for fnm, fpts, frads in l_hand_fingers:
        mb.add_loft_tube(
            fnm,
            "stone_body",
            points=fpts,
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.45,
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


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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
    albedo = np.full((H, W, 3), [0.55, 0.52, 0.50], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.72, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    stone_hi = np.array([0.74, 0.70, 0.67], dtype=np.float32)
    stone_lo = np.array([0.38, 0.35, 0.33], dtype=np.float32)
    velvet_hi = np.array([0.56, 0.07, 0.17], dtype=np.float32)
    velvet_lo = np.array([0.16, 0.015, 0.045], dtype=np.float32)
    lining_hi = np.array([0.66, 0.62, 0.59], dtype=np.float32)
    lining_lo = np.array([0.34, 0.31, 0.29], dtype=np.float32)
    pink_hi = np.array([1.00, 0.58, 0.84], dtype=np.float32)
    pink_lo = np.array([0.68, 0.06, 0.34], dtype=np.float32)
    rock_hi = np.array([0.42, 0.39, 0.40], dtype=np.float32)
    rock_lo = np.array([0.14, 0.13, 0.14], dtype=np.float32)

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
        seed = 5380 + idx * 89
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed)
        n_fine = fbm_2d(ch, cw, 15.0, 3, seed + 41)
        n_micro = fbm_2d(ch, cw, 32.0, 2, seed + 83)

        col = np.zeros((ch, cw, 3), dtype=np.float32)
        c_ao = np.ones((ch, cw), dtype=np.float32)
        c_rg = np.full((ch, cw), 0.72, dtype=np.float32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = np.full((ch, cw), 0.50, dtype=np.float32)
        c_em = np.zeros((ch, cw, 3), dtype=np.float32)

        role = rect.role

        if role in ("stone_body", "stone_brooch"):
            # Warm pale alabaster-limestone with subtle weathered mineral fracture cracks!
            t = np.clip(0.32 + 0.44 * n_coarse + 0.18 * n_fine, 0.0, 1.0)
            col = stone_lo * (1.0 - t[..., None]) + stone_hi * t[..., None]
            # Crisp thin hairline geological fractures
            crack = np.abs(n_fine - 0.50 + 0.12 * (n_coarse - 0.5)) < 0.016
            col = np.where(crack[..., None], col * 0.62, col)
            c_rg = np.clip(0.58 + 0.18 * n_fine, 0.46, 0.80)
            c_ht = np.where(crack, 0.24, 0.50 + 0.18 * n_fine)
            c_ao = np.where(crack, 0.60, np.clip(0.80 + 0.20 * n_coarse, 0.68, 1.0))

            if role == "stone_brooch":
                # Subtle faceted rosette rim on the stone clasp & cuff buttons
                r_b = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2)
                rim = (r_b > 0.34) & (r_b < 0.44)
                col = np.where(rim[..., None], col * 0.76, col * 1.08)
                c_ht = np.where(rim, 0.68, c_ht)

        elif role == "geode_head":
            # Split geode rim: outer & rear = rugged fractured limestone; thin jagged front fracture edge = bright rose-magenta;
            # beveled inner cavity wall (lv ~ 0.30..0.58) = deep glittering ruby-magenta druzy quartz!
            # ph=0 (lv=0/1) outer rim, ph=pi/2 (lv=0.25) front-most ridge, ph=pi (lv=0.50) inner hole wall, ph=3pi/2 (lv=0.75) back.
            t_st = np.clip(0.28 + 0.44 * n_coarse + 0.22 * n_fine, 0.0, 1.0)
            st_col = stone_lo * (1.0 - t_st[..., None]) + stone_hi * t_st[..., None]
            crack = np.abs(n_fine - 0.48) < 0.022
            st_col = np.where(crack[..., None], st_col * 0.54, st_col)

            # Deep jewel-like faceted druzy quartz lining the beveled inner cavity slope
            druzy_sparkle = np.abs(np.sin((lu * 28.0 + n_fine * 3.5) * math.pi) * np.sin((lv * 24.0 + n_micro * 3.5) * math.pi))
            druzy_dark = np.array([0.24, 0.018, 0.12], dtype=np.float32)
            druzy_bright = np.array([0.92, 0.18, 0.56], dtype=np.float32)
            druzy_col = druzy_dark * (1.0 - druzy_sparkle[..., None]) + druzy_bright * druzy_sparkle[..., None]
            # Crisp thin jagged bright-pink broken crystal fracture lip right along lv ~ 0.27..0.34
            jag = 0.032 * (n_fine - 0.5) + 0.018 * np.sin(lu * math.pi * 16.0)
            is_druzy = (lv > (0.27 + jag)) & (lv < (0.52 + jag * 0.4))
            is_lip = (lv > (0.27 + jag)) & (lv < (0.34 + jag))
            lip_col = np.array([0.98, 0.34, 0.68], dtype=np.float32) * (0.75 + 0.25 * druzy_sparkle[..., None])

            inner_col = np.where(is_lip[..., None], lip_col, druzy_col)
            col = np.where(is_druzy[..., None], inner_col, st_col)
            c_rg = np.where(is_druzy, np.clip(0.18 + 0.22 * (1.0 - druzy_sparkle), 0.14, 0.44), 0.72)
            c_ht = np.where(is_druzy, 0.32 + 0.56 * druzy_sparkle, np.where(crack, 0.22, 0.52 + 0.22 * n_fine))
            c_ao = np.where(is_druzy, np.clip(0.45 + 0.55 * druzy_sparkle, 0.38, 1.0), 0.80)
            c_em = np.where(
                is_lip[..., None],
                np.array([0.90, 0.14, 0.50], dtype=np.float32) * (0.20 + 0.20 * druzy_sparkle[..., None]),
                np.where(is_druzy[..., None], np.array([0.52, 0.04, 0.26], dtype=np.float32) * (0.08 + 0.16 * druzy_sparkle[..., None]), 0.0),
            )

        elif role == "geode_back":
            # Front hemisphere (lu ~ 0.50, facing -Y inside cavity) = deep sparkling dark-magenta druzy quartz cavern!
            # Rear/sides = rugged cracked limestone geode boulder exterior seamlessly matching head_geode_ring!
            t_st = np.clip(0.28 + 0.44 * n_coarse + 0.22 * n_fine, 0.0, 1.0)
            st_col = stone_lo * (1.0 - t_st[..., None]) + stone_hi * t_st[..., None]
            crack = np.abs(n_fine - 0.50) < 0.022
            st_col = np.where(crack[..., None], st_col * 0.54, st_col)

            in_front_cave = (np.abs(lu - 0.50) < 0.26) & (lv > 0.16) & (lv < 0.84)
            facets = np.abs(np.sin((lu * 32.0 + n_fine * 3.0) * math.pi) * np.sin((lv * 26.0 + n_micro * 3.0) * math.pi))
            glow_r = np.exp(-(((lu - 0.50) / 0.14) ** 2 + ((lv - 0.52) / 0.20) ** 2))
            cave_lo = np.array([0.11, 0.008, 0.055], dtype=np.float32)
            cave_hi = np.array([0.46, 0.038, 0.24], dtype=np.float32)
            cave_col = cave_lo * (1.0 - (0.55 * facets + 0.45 * glow_r)[..., None]) + cave_hi * (0.55 * facets + 0.45 * glow_r)[..., None]

            col = np.where(in_front_cave[..., None], cave_col, st_col)
            c_rg = np.where(in_front_cave, np.clip(0.22 + 0.26 * (1.0 - facets), 0.16, 0.52), 0.74)
            c_ao = np.where(in_front_cave, np.clip(0.36 + 0.50 * facets, 0.30, 1.0), 0.78)
            c_ht = np.where(in_front_cave, 0.30 + 0.55 * facets, 0.50 + 0.20 * n_fine)
            c_em = np.where(
                in_front_cave[..., None],
                np.array([0.54, 0.04, 0.28], dtype=np.float32) * (0.06 + 0.18 * glow_r[..., None] + 0.12 * facets[..., None]),
                0.0,
            )

        elif role == "geode_tooth":
            # Chunky jewel-like dark-magenta / ruby-quartz geode crystal tooth lining the inner cavity!
            tip_grad = np.clip((lv - 0.12) / 0.88, 0.0, 1.0)
            facet_stripes = 0.5 + 0.5 * np.sin(lu * math.pi * 8.0)
            t_dark = np.array([0.20, 0.012, 0.10], dtype=np.float32)
            t_mid = np.array([0.78, 0.09, 0.42], dtype=np.float32)
            t_tip = np.array([1.00, 0.42, 0.76], dtype=np.float32)
            t = np.clip(0.16 + 0.52 * tip_grad + 0.24 * facet_stripes, 0.0, 1.0)
            col = t_dark * (1.0 - t[..., None]) + t_mid * t[..., None]
            apex = tip_grad ** 2.0
            col = col * (1.0 - 0.38 * apex[..., None]) + t_tip * (0.38 * apex[..., None])
            c_em = np.array([0.82, 0.10, 0.44], dtype=np.float32) * (0.08 + 0.22 * tip_grad[..., None] + 0.10 * facet_stripes[..., None])
            c_rg = np.clip(0.14 + 0.16 * (1.0 - facet_stripes), 0.10, 0.34)
            c_ht = 0.40 + 0.36 * facet_stripes
            c_ao = np.clip(0.58 + 0.42 * tip_grad, 0.48, 1.0)

        elif role == "eye_crystal":
            # Blazing incandescent diamond-faceted hot-pink crystal eyes with bright white-rose core!
            tip_grad = np.clip((lv - 0.10) / 0.90, 0.0, 1.0)
            facet_stripes = 0.5 + 0.5 * np.sin(lu * math.pi * 8.0)
            col = np.array([1.00, 0.38, 0.76], dtype=np.float32) * (1.0 - 0.75 * tip_grad[..., None]) + np.array([1.00, 0.95, 0.99], dtype=np.float32) * (0.75 * tip_grad[..., None])
            c_em = np.array([1.00, 0.30, 0.74], dtype=np.float32) * (0.65 + 0.35 * facet_stripes[..., None])
            c_em = c_em + np.array([0.90, 0.88, 0.94], dtype=np.float32) * ((tip_grad ** 1.4)[..., None] * 0.95)
            c_rg = np.full((ch, cw), 0.10, dtype=np.float32)
            c_ht = 0.50 + 0.26 * facet_stripes
            c_ao = np.ones((ch, cw), dtype=np.float32)

        elif role == "pink_crystal":
            # Radiant glowing rose-magenta quartz crystal spire with bright white-pink apex & faceted sheen!
            tip_grad = np.clip((lv - 0.15) / 0.85, 0.0, 1.0)
            facet_stripes = 0.5 + 0.5 * np.sin(lu * math.pi * 12.0)
            t = np.clip(0.25 + 0.50 * tip_grad + 0.18 * facet_stripes + 0.10 * n_fine, 0.0, 1.0)
            col = pink_lo * (1.0 - t[..., None]) + pink_hi * t[..., None]
            # Luminous white-rose core & crystalline edge highlights
            apex = tip_grad ** 2.2
            col = col * (1.0 - 0.45 * apex[..., None]) + np.array([1.0, 0.88, 0.96], dtype=np.float32) * (0.45 * apex[..., None])
            c_em = np.array([1.00, 0.22, 0.66], dtype=np.float32) * (0.45 + 0.55 * tip_grad[..., None])
            c_em = c_em + np.array([0.45, 0.42, 0.48], dtype=np.float32) * (apex[..., None] * 0.75)
            c_rg = np.clip(0.14 + 0.12 * (1.0 - facet_stripes), 0.10, 0.30)
            c_ht = 0.48 + 0.24 * facet_stripes
            c_ao = np.ones((ch, cw), dtype=np.float32)

        elif role == "rock_base":
            # Rugged dark volcanic/limestone clump cradling the pink quartz crystals with pink bounce glow at top!
            t = np.clip(0.24 + 0.48 * n_coarse + 0.24 * n_fine, 0.0, 1.0)
            col = rock_lo * (1.0 - t[..., None]) + rock_hi * t[..., None]
            pink_bounce = np.clip((lv - 0.62) / 0.38, 0.0, 1.0)
            col = col * (1.0 - 0.35 * pink_bounce[..., None]) + pink_hi * (0.35 * pink_bounce[..., None])
            c_em = np.array([0.35, 0.06, 0.22], dtype=np.float32) * (pink_bounce[..., None] ** 1.6)
            c_rg = np.clip(0.76 + 0.16 * n_fine, 0.66, 0.94)
            c_ht = 0.30 + 0.48 * n_fine + 0.16 * n_micro
            c_ao = np.clip(0.55 + 0.40 * n_coarse, 0.44, 1.0)

        elif role in ("velvet_cape", "velvet_collar", "velvet_cuff"):
            # Plush ruby-crimson velvet outer surface; pale stone-grey silk lining on inner face of cape/collar!
            folds = 0.5 + 0.5 * np.sin((lu * 7.0 + n_coarse * 1.4) * math.pi * 2.0)
            nap = 0.5 + 0.5 * n_micro
            tv = np.clip(0.20 + 0.52 * folds + 0.20 * n_coarse + 0.08 * nap, 0.0, 1.0)
            v_col = velvet_lo * (1.0 - tv[..., None]) + velvet_hi * tv[..., None]

            if role in ("velvet_cape", "velvet_collar"):
                # On add_cloth_slab: front (outer) = U[0.03..0.47], back (inner lining) = U[0.53..0.97]!
                # For cape_main/cape_billow_r: outer is ruby velvet, inner lining is pale stone-grey!
                # For cape_collar: BOTH inner and outer are lush ruby-crimson velvet (slightly darker deep wine inside)!
                is_back = lu > 0.50
                if role == "velvet_cape":
                    tl = np.clip(0.28 + 0.44 * folds + 0.20 * n_coarse, 0.0, 1.0)
                    l_col = lining_lo * (1.0 - tl[..., None]) + lining_hi * tl[..., None]
                    col = np.where(is_back[..., None], l_col, v_col)
                    c_rg = np.where(is_back, 0.72 + 0.12 * n_fine, 0.82 + 0.10 * n_fine)
                else:
                    col = np.where(is_back[..., None], v_col * 0.78, v_col)
                    c_rg = np.clip(0.80 + 0.12 * n_fine, 0.70, 0.94)
            else:
                col = v_col
                c_rg = np.clip(0.78 + 0.12 * n_fine, 0.68, 0.92)

            c_ht = 0.36 + 0.34 * folds + 0.10 * nap
            c_ao = np.clip(0.58 + 0.38 * folds, 0.46, 1.0)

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
# Single OPAQUE PBR Material (`M_DameClast`)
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
    add_area_light("Key_FL",  (-1.60, -2.25, 2.05), t, 180.0, 1.6, (1.0, 0.98, 0.96))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="dame_clast_proof_"))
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

        # Matched 3/4 Front-Left matching dame_clast.jpg (glowing crystal bouquet, split geode & ruby cape!)
        im_3q = render_view("matched_3q", (-0.42, -1.96, 0.58), (-0.02, 0.0, 0.49), lens=50.0)
        # Front (-Y) straight-on hero silhouette showcasing split geode eyes, crystal bouquet & spindle tip!
        im_front = render_view("front", (0.0, -2.02, 0.52), (0.0, 0.0, 0.49), lens=50.0)
        # Side/Back 3/4 showcasing flowing crimson velvet cape, standing collar & geode rear crust!
        im_back_3q = render_view("side_back", (1.28, 1.56, 0.64), (0.0, 0.0, 0.49), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 3,126t | RIGHT: New) at max_m = 0.509m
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

        SHELF_Z = 0.62
        SHELF_SCALE = ORIG_MAX_M  # exact 0.509m world scale!
        X_SEP = 0.34
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.2, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.76), (2.2, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.44, SHELF_Z + 0.36), (2.2, 0.05, 0.78), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.26))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.26), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(38, 12, 24), outline=(228, 72, 148))
                draw.text((x0 + 7, y0 + 3), txt, fill=(254, 244, 248), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (dame_clast.jpg)", ref_im, to_rec709_luma(ref_im)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 14, 18))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(38, 16, 28))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 72, 148), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 244, 248),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(232, 198, 214),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (166, 36, 92), 1),
            ("GRAYSCALE (Rec.709)", (58, 56, 60), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 246, 250, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 20, 32))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(252, 242, 248), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(198, 66, 130), width=1)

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

    print(f"[1/6] Building {MODEL_ID} split-geode sorceress & glowing quartz bouquet mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_dame_clast_mesh()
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
