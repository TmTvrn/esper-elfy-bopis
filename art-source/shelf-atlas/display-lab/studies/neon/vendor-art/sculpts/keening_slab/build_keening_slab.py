#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Keening Slab (`keening_slab`, Gallery #216, Glitch)

Tall, chiseled low-poly faceted organic flesh-stone monolith perched on 4 angular spider-like
legs (2 splayed forward legs + 2 trailing Z-bent hopper legs with flared dark-wine hooves),
housing a vertical spinal column of 6 stacked taut veined acoustic membrane domes framed by
vivid glowing hot-magenta fleshy socket collars along its `-Y` front face!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `keening_slab`:
  - Target budget: ~1,400–2,200 tris (currently 1,584 raw tris in `scenery/loop.glb`)
  - 1 OPAQUE PBR material (`M_KeeningSlab`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=16px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "keening_slab"
  - Extras: {"model": "keening_slab", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges / consistent cap winding!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/keening_slab"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/keening_slab.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "keening_slab"
ASSET_NAME = "keening_slab"
DISPLAY_NAME = "Keening Slab"
GALLERY_ID = 216
COLLECTION = "Glitch"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KeeningSlab"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1584
ORIG_MAX_M = 0.465
# Un-rotated-to-front dimensions of original loop.glb node (raw world bbox was [0.5842, 0.6084, 1.0])
ORIG_DIMS_BLENDER = [0.3979, 0.5912, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Overlaps, >=16px Gutters for 6px Dilation)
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

    def add_faceted_monolith(
        self,
        name: str,
        role: str,
        stations: list[tuple[float, float, float, float, float, float, float]],
        rect: AtlasRect,
        segs: int = 12,
        power: float = 0.34,
        smooth: bool = False,
    ):
        """
        Builds the chiseled organic flesh-stone monolith from stacked faceted rings.
        Each station: (z, cx, cy, hx, hy, front_flat, crag_amp)
        Angle convention:
          th = pi/2 + 2*pi*(s/segs) ->
            s/segs = 0.00 -> +Y (back center)
            s/segs = 0.25 -> -X (left flank)
            s/segs = 0.50 -> -Y (FRONT CENTER -> lu = 0.50!)
            s/segs = 0.75 -> +X (right flank)
        """
        z0, cx0, cy0, hx0, hy0, ff0, _ = stations[0]
        zt, cxt, cyt, hxt, hyt, fft, _ = stations[-1]

        verts = [
            Vector((cx0, cy0, z0 - 0.012)),  # bottom center (idx 0)
            Vector((cxt, cyt, zt + 0.012)),  # top crown apex (idx 1)
        ]

        rings_idx = []
        n_st = len(stations)
        for ri, (z, cx, cy, hx, hy, front_flat, crag) in enumerate(stations):
            t_h = ri / max(1, n_st - 1)
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                dx = math.copysign(abs(ct) ** power, ct) * hx
                dy = math.copysign(abs(st) ** power, st) * hy

                # Flatten the front (-Y) channel slightly so the 6 magenta collars seat crisply!
                if dy < 0.0 and front_flat > 0.0:
                    front_w = max(0.0, -st) ** 2.0
                    dy *= (1.0 - front_flat * front_w)

                # Deliberate chiseled monolith asymmetry & side/back crags (muted on the front dome spine!)
                side_back_mask = 1.0 - 0.85 * max(0.0, -st) ** 3.0
                org = 1.0 + crag * side_back_mask * (
                    0.58 * math.sin(th * 2.0 + t_h * 7.2 + 0.6)
                    + 0.42 * math.cos(th * 3.0 - t_h * 5.4 + 1.3)
                )
                # Slight organic Z warp on outer flank vertices for hand-chiseled low-poly stone-flesh planes
                dz = 0.0
                if 1 <= ri <= n_st - 2:
                    dz = 0.008 * crag * side_back_mask * math.sin(th * 3.0 + ri * 1.9)

                row.append(len(verts))
                verts.append(Vector((cx + dx * org, cy + dy * org, z + dz)))
            rings_idx.append(row)

        tris, uvs, sm = [], [], []

        # Bottom cap (outward -Z: side uses r0[s] -> r0[sn], so cap MUST use (0, r0[sn], r0[s])!)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side quads (outward CCW from +Z)
        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        # Top cap (outward +Z: side uses rl[sn] -> rl[s], so cap MUST use (1, rl[s], rl[sn])!)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
        nt = (verts[rl[0]] - verts[1]).cross(verts[rl[1]] - verts[1])
        assert nb.z < 0.0, f"{name} bottom cap normal must point -Z (got {nb.z})"
        assert nt.z > 0.0, f"{name} top cap normal must point +Z (got {nt.z})"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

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
        """
        Watertight UV sphere with equator (lu=0.50, lv=0.50) pointing straight -Y (front center)!
        """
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
                # theta = +pi/2 at s=0 (+Y back), +3pi/2 at s=segs/2 (-Y front!)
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
        """
        Watertight smooth torus for the 6 glowing hot-magenta fleshy acoustic socket collars.
        """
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

    def add_spider_leg(
        self,
        name: str,
        role: str,
        points: list[tuple[float, float, float]],
        radii: list[float],
        segs: int,
        rect: AtlasRect,
        smooth: bool = False,
    ):
        """
        Angular articulated insectoid/arachnid leg supporting BOTH standard forward bends AND
        dramatic Z-bent double-kinked hopper legs!
        - Starts with an exact FLAT horizontal hoof sole cap on Z = 0.000 (`points[0][2] == 0.0`).
        - Uses parallel-transport Bishop frames along the 3D limb polyline so Z can dip and rise
          freely without self-intersection or flipped winding!
        - Explicit outward normal assertion on both the flat sole cap (-Z) and hip cap.
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        assert len(radii) == n_pts
        assert abs(pts[0].z) < 1e-9, f"Leg {name} sole must rest flat on Z=0.0!"

        # Compute tangents along polyline (angle-bisector at interior joints for clean non-crossing miters!)
        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = Vector((0.0, 0.0, 1.0))  # exact vertical normal for flat Z=0.000 hoof sole!
            elif i == n_pts - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-5:
                    t = t2
                else:
                    t = t.normalized()
            tangents.append(t)

        # Initial orthonormal frame at flat hoof sole: t0 = +Z, n0 = +X, b0 = +Y (right-handed: n0 x b0 = +Z!)
        t0 = Vector((0.0, 0.0, 1.0))
        n0 = Vector((1.0, 0.0, 0.0))
        b0 = Vector((0.0, 1.0, 0.0))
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

        t_end = frames[-1][0]
        verts = [
            Vector((pts[0].x, pts[0].y, 0.000)),        # flat hoof sole center (idx 0)
            pts[-1] + t_end * (radii[-1] * 0.55),       # hip end cap center buried in slab (idx 1)
        ]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            r = radii[i]
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs) + math.pi / segs
                ct, st = math.cos(th), math.sin(th)
                # Slightly chiseled angular limb cross-section
                p = pts[i] + ni * (ct * r) + bi * (st * r)
                if i == 0:
                    p.z = 0.000  # enforce exact flat sole on Z=0.000
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        tris, uvs, sm = [], [], []

        # Flat bottom sole cap on Z = 0.000 (outward normal = -Z!)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side walls climbing from hoof (v=0.08) -> hip (v=0.92)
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

        # Hip end cap (outward along +t_end!)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
        nt = (verts[rl[0]] - verts[1]).cross(verts[rl[1]] - verts[1])
        assert nb.z < 0.0, f"Leg {name} sole normal must point -Z (got {nb.z})"
        assert nt.dot(t_end) > 0.0, f"Leg {name} hip cap normal must point outward along hip tangent!"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Keening Slab Geometry + Deterministic Disjoint UV Atlas (>=16px Gutters!)
# ---------------------------------------------------------------------------
def build_keening_slab_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (17 Disjoint Islands, >=16px Gutters for 6px Dilation!) ===
    # Top row (v: 0.440..0.988): Massive hero slab body + 4 leg tiles (2x2 on right)
    r_slab = reg(AtlasRect("slab_body", "slab_flesh", 0.012, 0.440, 0.650, 0.988))

    r_legs = [
        reg(AtlasRect("leg_fl", "spider_leg", 0.666, 0.722, 0.819, 0.988, {"leg": "fl"})),
        reg(AtlasRect("leg_fr", "spider_leg", 0.835, 0.722, 0.988, 0.988, {"leg": "fr"})),
        reg(AtlasRect("leg_bl", "spider_leg", 0.666, 0.440, 0.819, 0.706, {"leg": "bl"})),
        reg(AtlasRect("leg_br", "spider_leg", 0.835, 0.440, 0.988, 0.706, {"leg": "br"})),
    ]

    # Middle row (v: 0.228..0.424): 6 veined acoustic membrane domes (16px horizontal gutters!)
    r_domes = []
    # Bottom row (v: 0.012..0.212): 6 vivid neon-magenta fleshy socket collars (16px gutters!)
    r_collars = []
    col_u0 = 0.012
    col_gap = 0.016
    col_w = (0.988 - 0.012 - 5 * col_gap) / 6.0  # 0.14933 (~153px each!)
    for i in range(6):
        u0 = col_u0 + i * (col_w + col_gap)
        u1 = u0 + col_w
        r_domes.append(reg(AtlasRect(f"dome_{i}", "acoustic_dome", u0, 0.228, u1, 0.424, {"idx": i})))
        r_collars.append(reg(AtlasRect(f"collar_{i}", "magenta_collar", u0, 0.012, u1, 0.212, {"idx": i})))

    # -----------------------------------------------------------------------
    # 1. CHISELED FACETED ORGANIC MONOLITH / SLAB BODY (z = 0.178 .. 0.996)
    # -----------------------------------------------------------------------
    # Matches exact iconic jagged low-poly monolith silhouette from keening_slab.jpg:
    #   - Crisp angular superellipse planes (segs=10, power=0.26 -> chiseled stone-flesh facets!)
    #   - Broad lower haunch tapering to beveled underside belly above the 4 hips
    #   - Pinched mid-waist + bold angular mid-upper ridge jut (z=0.62..0.72)
    #   - Steep chiseled angular crown wedge (NOT a rounded thumb!) sloping back-to-front!
    slab_stations = [
        # (z,     cx,     cy,      hx,     hy,    front_flat, crag_amp)
        (0.178,  0.000, -0.056,  0.084,  0.112,  0.08,       0.035),  # chiseled underside belly
        (0.228,  0.000, -0.040,  0.128,  0.176,  0.11,       0.070),  # hip anchor skirt
        (0.320, -0.004, -0.026,  0.134,  0.194,  0.12,       0.095),  # broad lower haunch
        (0.420,  0.004, -0.044,  0.118,  0.172,  0.12,       0.090),  # lower waist indent
        (0.515, -0.005, -0.056,  0.112,  0.160,  0.12,       0.105),  # pinched mid-waist!
        (0.625,  0.006, -0.032,  0.138,  0.188,  0.11,       0.115),  # bold chiseled shoulder/back jut!
        (0.735, -0.004, -0.042,  0.128,  0.172,  0.11,       0.100),  # upper angular torso
        (0.840,  0.003, -0.056,  0.118,  0.152,  0.11,       0.085),  # upper forehead facet
        (0.922,  0.000, -0.068,  0.104,  0.130,  0.08,       0.070),  # crisp angular crown brow!
        (0.988,  0.002, -0.064,  0.062,  0.078,  0.04,       0.040),  # bold chiseled flat-wedge crown peak!
    ]
    mb.add_faceted_monolith("slab_body", "slab_flesh", slab_stations, r_slab, segs=10, power=0.26, smooth=False)

    # -----------------------------------------------------------------------
    # 2. SIX STACKED PULSING ACOUSTIC MEMBRANE DOMES & MAGENTA SOCKET COLLARS
    # -----------------------------------------------------------------------
    # Large, bold circular domes filling almost the full front face width (matching keening_slab.jpg!),
    # framed by sleek, taut hot-magenta fleshy collars stacked ring-to-ring from z = 0.258 to z = 0.858!
    dome_zs = [0.258, 0.378, 0.498, 0.618, 0.738, 0.858]

    st_z = np.array([s[0] for s in slab_stations], dtype=np.float64)
    st_y_front = np.array([s[2] - s[4] * (1.0 - s[5]) for s in slab_stations], dtype=np.float64)

    for i, zc in enumerate(dome_zs):
        y_surf = float(np.interp(zc, st_z, st_y_front))
        # Subtle organic size rhythm: bottom & top very slightly snugger, mid domes fullest!
        env = 1.0 - 0.045 * abs((i - 2.5) / 2.5)
        # Sleek, glossy hot-magenta fleshy collar hugging each large acoustic dome!
        collar_ctr = Vector((0.0, y_surf + 0.006, zc))
        mb.add_torus(
            f"collar_{i}",
            "magenta_collar",
            collar_ctr,
            major_r=0.0565 * env,
            minor_r=0.0104 * env,
            segs_u=14,
            segs_v=5,
            rect=r_collars[i],
            rot_euler=(math.radians(92.5), 0.0, 0.0),
            scale_xyz=(1.02, 1.03, 1.35),  # embeds deeply into front slab face with zero gap!
            smooth=True,
        )

        # Large taut convex veined acoustic membrane dome bulging proudly from each collar!
        dome_ctr = Vector((0.0, y_surf + 0.012, zc))
        mb.add_sphere(
            f"dome_{i}",
            "acoustic_dome",
            dome_ctr,
            radius=1.0,
            segs=12,
            rings=5,
            rect=r_domes[i],
            scale_xyz=(0.056 * env, 0.039 * env, 0.057 * env),
            rot_euler=(math.radians(2.5), 0.0, 0.0),
            smooth=True,
        )

    # -----------------------------------------------------------------------
    # 3. FOUR ARTICULATED SPIDER/HOPPER LEGS (FLAT HOOVES ON Z = 0.000!)
    # -----------------------------------------------------------------------
    # Front-Left & Front-Right: Splayed outward-forward thigh -> sharp knee -> tapered shin -> flared dark-wine hoof!
    for side, idx_leg, lname in ((-1, 0, "leg_fl"), (1, 1, "leg_fr")):
        front_pts = [
            (side * 0.146, -0.264, 0.000),  # flat flared dark-wine hoof sole on Z = 0.000!
            (side * 0.148, -0.258, 0.028),  # hoof collar taper
            (side * 0.156, -0.246, 0.092),  # mid shin
            (side * 0.168, -0.232, 0.154),  # sharp angular front knee joint!
            (side * 0.130, -0.188, 0.190),  # upper thigh
            (side * 0.088, -0.136, 0.228),  # hip deeply embedded in lower front slab haunch!
        ]
        front_rad = [0.024, 0.0135, 0.0125, 0.017, 0.020, 0.028]
        mb.add_spider_leg(lname, "spider_leg", front_pts, front_rad, segs=6, rect=r_legs[idx_leg], smooth=False)

    # Rear-Left & Rear-Right: Iconic trailing Z-bent / double-kinked hopper legs (matching keening_slab.jpg!)
    for side, idx_leg, lname in ((-1, 2, "leg_bl"), (1, 3, "leg_br")):
        ext = 1.05 if side > 0 else 0.94
        rear_pts = [
            (side * 0.178 * ext, 0.270 * ext, 0.000),  # flat flared hoof sole on Z = 0.000!
            (side * 0.175 * ext, 0.263 * ext, 0.028),  # hoof collar taper
            (side * 0.168 * ext, 0.240 * ext, 0.098),  # lower trailing shin
            (side * 0.162 * ext, 0.218 * ext, 0.162),  # sharp raised rear hock / knee peak!
            (side * 0.128 * ext, 0.156 * ext, 0.122),  # distinctive lower valley elbow joint!
            (side * 0.104 * ext, 0.114 * ext, 0.180),  # upper rear thigh
            (side * 0.078,       0.068,       0.234),  # hip deeply embedded inside lower rear slab haunch!
        ]
        rear_rad = [0.024, 0.0135, 0.0125, 0.0165, 0.0165, 0.020, 0.028]
        mb.add_spider_leg(lname, "spider_leg", rear_pts, rear_rad, segs=6, rect=r_legs[idx_leg], smooth=False)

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
# Procedural 4 x 1024x1024 Veined Flesh-Monolith & Neon-Magenta Collar PBR Painter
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


def _branching_veins(lu, lv, seed=0, scale_u=2.6, scale_v=3.0):
    """
    Generates bold, brooding organic branching wine-plum / dried-blood veins with soft bruised
    halos around dark vessel cores — faithfully matching keening_slab.jpg!
    Returns (vein_core, vein_halo, fine_capillaries, mottle) all in [0, 1].
    """
    warp_u = _smooth_noise_2d(lu, lv, seed=seed + 1, freq_u=scale_u * 0.85, freq_v=scale_v * 0.85, octaves=4)
    warp_v = _smooth_noise_2d(lu, lv, seed=seed + 13, freq_u=scale_u * 0.90, freq_v=scale_v * 0.90, octaves=4)
    n_med  = _smooth_noise_2d(lu, lv, seed=seed + 29, freq_u=scale_u * 2.1, freq_v=scale_v * 2.1, octaves=4)
    n_fin  = _smooth_noise_2d(lu, lv, seed=seed + 47, freq_u=scale_u * 4.5, freq_v=scale_v * 4.5, octaves=3)

    wu = lu + 0.28 * (warp_u - 0.5) + 0.09 * (n_med - 0.5)
    wv = lv + 0.28 * (warp_v - 0.5) + 0.09 * (n_med - 0.5)

    # Bold branching primary trunks + soft bruised vascular halo!
    r1 = np.abs(np.sin(2.0 * math.pi * (wu * scale_u + wv * (scale_v * 0.38))))
    r2 = np.abs(np.sin(2.0 * math.pi * (wu * (scale_u * 0.62) - wv * (scale_v * 0.82))))
    d_prim = np.minimum(r1, r2)
    vein_core = np.clip(1.0 - d_prim * 4.4, 0.0, 1.0) ** 1.45
    vein_halo = np.clip(1.0 - d_prim * 2.1, 0.0, 1.0) ** 1.25

    # Secondary branching capillaries
    s1 = np.abs(np.sin(2.0 * math.pi * (wu * (scale_u * 1.85) + wv * (scale_v * 1.30) + 0.35 * n_med)))
    s2 = np.abs(np.sin(2.0 * math.pi * (wu * (scale_u * 1.40) - wv * (scale_v * 1.95) - 0.35 * n_med)))
    secondary = np.clip(1.0 - np.minimum(s1, s2) * 5.0, 0.0, 1.0) ** 1.45 * (0.45 + 0.55 * n_med)

    mottle = np.clip(0.48 * warp_u + 0.32 * n_med + 0.20 * n_fin, 0.0, 1.0)
    return vein_core, vein_halo, secondary, mottle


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

    # Calibrated moody brooding palette matching keening_slab.jpg in BOTH Color & Rec.709 Grayscale!
    BONE_HI     = np.array([0.46, 0.37, 0.34], dtype=np.float32)  # weathered parchment-bone flesh highlight
    BONE_MID    = np.array([0.25, 0.17, 0.18], dtype=np.float32)  # smoky bruised mauve-brown flesh midtone
    BRUISE_PLUM = np.array([0.14, 0.048, 0.082], dtype=np.float32)# deep necrotic wine-plum shadow mottling
    VEIN_DARK   = np.array([0.055, 0.010, 0.026], dtype=np.float32)# intense dried-blood / black-wine vein core!
    HOOF_WINE   = np.array([0.12, 0.022, 0.060], dtype=np.float32) # dark bruised burgundy hooves

    DOME_APEX   = np.array([0.56, 0.48, 0.43], dtype=np.float32)  # taut stretched bone-parchment dome center
    DOME_MID    = np.array([0.24, 0.16, 0.18], dtype=np.float32)  # recessed outer membrane shadow

    MAG_BRIGHT  = np.array([0.84, 0.025, 0.44], dtype=np.float32) # deep saturated hot-magenta fleshy rim!
    MAG_MID     = np.array([0.54, 0.014, 0.28], dtype=np.float32) # rich crimson-fuchsia flesh
    MAG_CREASE  = np.array([0.18, 0.008, 0.10], dtype=np.float32) # deep wet plum-magenta fold

    alb = np.full((H, W, 3), BONE_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.66
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=BLEED_PX)

        if rect.role == "slab_flesh":
            # === CHISELED VEINED FLESH-STONE MONOLITH (MOODY MARBLED CONTRAST!) ===
            v_core, v_halo, sec_v, mot = _branching_veins(lu, lv, seed=101, scale_u=2.8, scale_v=3.2)
            vein_total = np.clip(v_core * 0.96 + sec_v * 0.68, 0.0, 1.0)

            col = BONE_MID[None, None, :] * (1.0 - mot[:, :, None]) + BONE_HI[None, None, :] * mot[:, :, None]
            # Rich smoky plum vascular bruising around major vein trunks & mottled troughs
            bruise = np.clip(0.58 * v_halo + 0.52 * np.clip((0.52 - mot) / 0.42, 0.0, 1.0), 0.0, 0.85)
            col = col * (1.0 - bruise[:, :, None]) + BRUISE_PLUM[None, None, :] * bruise[:, :, None]

            # Intense dark wine-black branching veins!
            col = col * (1.0 - 0.90 * vein_total[:, :, None]) + VEIN_DARK[None, None, :] * (0.90 * vein_total[:, :, None])

            # Deep plum-maroon shading at crown apex (lv > 0.86) & underside belly (lv < 0.16)
            end_bruise = (
                0.76 * np.clip((0.18 - lv) / 0.15, 0.0, 1.0)
                + 0.68 * np.clip((lv - 0.86) / 0.12, 0.0, 1.0)
            ) * (0.55 + 0.45 * mot)
            col = col * (1.0 - end_bruise[:, :, None]) + BRUISE_PLUM[None, None, :] * end_bruise[:, :, None]

            # Front face (lu = 0.50) dark bruised crimson-magenta channel cradling the 6 collars!
            d_front = np.abs(lu - 0.50)
            in_spine_v = np.clip((lv - 0.08) / 0.05, 0.0, 1.0) * np.clip((0.90 - lv) / 0.05, 0.0, 1.0)
            halo = np.clip((0.145 - d_front) / 0.075, 0.0, 1.0) * in_spine_v
            col = col * (1.0 - 0.80 * halo[:, :, None]) + MAG_CREASE[None, None, :] * (0.80 * halo[:, :, None])

            rough = np.clip(0.76 - 0.16 * mot - 0.22 * vein_total - 0.20 * halo, 0.36, 0.84)
            ao = np.clip(0.56 + 0.44 * mot - 0.24 * v_core - 0.18 * end_bruise, 0.36, 1.0)
            h_map = np.clip(0.45 * mot + 0.40 * v_core + 0.15 * sec_v, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_map, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "acoustic_dome":
            # === TAUT BULGING VEINED ACOUSTIC MEMBRANE DOME (lu=0.50, lv=0.50 -> STRAIGHT -Y!) ===
            d_idx = rect.meta.get("idx", idx)
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            rad = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)

            v_core, v_halo, sec_v, mot = _branching_veins(lu, lv, seed=220 + d_idx * 17, scale_u=4.4, scale_v=3.6)
            # Bold dark radial capillary branches creeping across the stretched eardrum!
            n_rad = _smooth_noise_2d(lu, lv, seed=310 + d_idx * 11, freq_u=8.0, freq_v=8.0, octaves=3)
            rad_v1 = np.clip(1.0 - np.abs(np.sin(ang * 4.5 + rad * 5.0 + 1.8 * n_rad + d_idx * 1.1)) * 4.8, 0.0, 1.0)
            rad_v2 = np.clip(1.0 - np.abs(np.sin(ang * 7.5 - rad * 3.8 + 2.1 * n_rad - d_idx * 0.8)) * 5.4, 0.0, 1.0)
            radial_veins = np.maximum(rad_v1, 0.78 * rad_v2) * np.clip(rad / 0.14, 0.22, 1.0)

            vein_dome = np.clip(0.75 * v_core + 0.50 * sec_v + 0.85 * radial_veins, 0.0, 1.0)

            # Taut bone-parchment apex highlight -> shadowed bruised perimeter
            apex_glow = np.clip(1.0 - (rad / 0.44) ** 1.35, 0.0, 1.0)
            col = DOME_MID[None, None, :] * (1.0 - apex_glow[:, :, None]) + DOME_APEX[None, None, :] * apex_glow[:, :, None]
            col = col * (0.84 + 0.22 * mot[:, :, None])
            col = col * (1.0 - 0.42 * v_halo[:, :, None]) + BRUISE_PLUM[None, None, :] * (0.42 * v_halo[:, :, None])

            # High-contrast dark wine-crimson capillaries crisscrossing each dome!
            col = col * (1.0 - 0.88 * vein_dome[:, :, None]) + VEIN_DARK[None, None, :] * (0.88 * vein_dome[:, :, None])

            # Deep bruised wine-magenta recess crease hugging the inner edge of the magenta socket collar!
            rim_tuck = np.clip((rad - 0.30) / 0.16, 0.0, 1.0)
            col = col * (1.0 - 0.82 * rim_tuck[:, :, None]) + MAG_CREASE[None, None, :] * (0.82 * rim_tuck[:, :, None])

            rough = np.clip(0.50 - 0.14 * apex_glow - 0.08 * vein_dome, 0.30, 0.58)
            ao = np.clip(0.54 + 0.46 * apex_glow - 0.22 * rim_tuck, 0.40, 1.0)
            h_dome = np.clip(0.38 * mot + 0.46 * vein_dome + 0.16 * n_rad, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_dome, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0  # ZERO emissive on domes so they preserve crisp parchment value & veining!

        elif rect.role == "magenta_collar":
            # === VIVID DEEP HOT-MAGENTA FLESHY SOCKET COLLAR RING (SIGNATURE GLITCH POP!) ===
            c_idx = rect.meta.get("idx", idx)
            n_c = _smooth_noise_2d(lu, lv, seed=410 + c_idx * 13, freq_u=10.0, freq_v=8.0, octaves=4)
            folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 18.0 + 0.9 * n_c + c_idx * 0.4))
            crest = 0.5 + 0.5 * np.cos(2.0 * math.pi * (lv - 0.25))
            h_c = np.clip(0.45 * n_c + 0.35 * folds + 0.20 * crest, 0.0, 1.0)

            col = MAG_MID[None, None, :] * (1.0 - h_c[:, :, None]) + MAG_BRIGHT[None, None, :] * h_c[:, :, None]
            crease_m = np.clip((0.44 - h_c) / 0.34, 0.0, 1.0) * 0.80
            col = col * (1.0 - crease_m[:, :, None]) + MAG_CREASE[None, None, :] * crease_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.58 + 0.42 * h_c, 0.48, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.10 * h_c, 0.20, 0.38)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * folds + 0.45 * n_c, strength=2.8)
            # Controlled deep hot-magenta fleshy glow ONLY on collar highlights (preserves sculptural volume!)
            glow_w = np.clip((h_c - 0.35) / 0.65, 0.0, 1.0) ** 1.3
            emi[y0:y1, x0:x1] = np.clip(MAG_BRIGHT[None, None, :] * (0.26 * glow_w[:, :, None]), 0.0, 0.35)

        elif rect.role == "spider_leg":
            # === VEINED BONE-FLESH ARTICULATED LEGS WITH DARK WINE-BURGUNDY HOOVES ===
            v_core, v_halo, sec_v, mot = _branching_veins(lu, lv, seed=520 + idx * 19, scale_u=2.2, scale_v=3.4)
            vein_l = np.clip(v_core * 0.88 + sec_v * 0.58, 0.0, 1.0)

            col = BONE_MID[None, None, :] * (1.0 - mot[:, :, None]) + BONE_HI[None, None, :] * mot[:, :, None]
            col = col * (1.0 - 0.45 * v_halo[:, :, None]) + BRUISE_PLUM[None, None, :] * (0.45 * v_halo[:, :, None])
            col = col * (1.0 - 0.86 * vein_l[:, :, None]) + VEIN_DARK[None, None, :] * (0.86 * vein_l[:, :, None])

            # Deep dark wine-burgundy hooves at the ground tips (lv < 0.26) + bruised joints!
            hoof_dip = np.clip((0.28 - lv) / 0.16, 0.0, 1.0) * (0.78 + 0.22 * mot)
            joint_band = (
                0.45 * np.exp(-(((lv - 0.55) / 0.07) ** 2))
                + 0.40 * np.exp(-(((lv - 0.72) / 0.07) ** 2))
            )
            col = col * (1.0 - 0.90 * hoof_dip[:, :, None]) + HOOF_WINE[None, None, :] * (0.90 * hoof_dip[:, :, None])
            col = col * (1.0 - joint_band[:, :, None]) + BRUISE_PLUM[None, None, :] * joint_band[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.58 + 0.42 * mot - 0.18 * hoof_dip, 0.42, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.26 * hoof_dip - 0.12 * vein_l, 0.38, 0.78)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.52 * mot + 0.48 * vein_l, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_KeeningSlab)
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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.72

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

    world = bpy.data.worlds.new("KeeningSlab_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.44, 1.0)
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
    add_area_light("Key_FL",  (-1.60, -2.30, 2.05), t, 160.0, 1.5, (1.0, 0.99, 0.98))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 120.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t,  98.0, 1.5, (0.98, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.22, 0.22, 0.24), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="keening_slab_proof_"))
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

        # Matched 3/4 matching keening_slab.jpg (elevated front-right 3/4 showcasing 6 domes + trailing rear Z-leg!)
        im_3q = render_view("matched_3q", (0.86, -1.55, 0.94), (0.0, 0.0, 0.47), lens=50.0)
        # Front (-Y) straight-on view into the 6 glowing magenta acoustic domes!
        im_front = render_view("front", (0.0, -1.78, 0.52), (0.0, 0.0, 0.49), lens=50.0)
        # Side/Back 3/4 showcasing chiseled monolith facets, wine veining & Z-bent trailing hopper legs!
        im_back_3q = render_view("side_back", (-1.18, 1.38, 0.68), (0.0, 0.0, 0.48), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,584t | RIGHT: New) at max_m = 0.465m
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

        # Place both on BOPIS shelf deck at exact shelf placement height (max_m = 0.465m, slightly boosted for clear 2.0m readout)
        SHELF_Z = 0.68
        SHELF_SCALE = ORIG_MAX_M  # exact 0.465m world scale from spec!
        X_SEP = 0.28
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.2, 0.75, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.72), (2.2, 0.75, 0.06), color_rgb=(0.15, 0.14, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.44, SHELF_Z + 0.35), (2.2, 0.05, 0.78), color_rgb=(0.18, 0.17, 0.19), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.24))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.23), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 18, 28), outline=(228, 36, 138))
                draw.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 248), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (keening_slab.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y 6 Domes)", im_front, to_rec709_luma(im_front)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 16, 22))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(38, 20, 34))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 30, 136), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(252, 246, 250),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(226, 204, 218),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (156, 22, 92), 1),
            ("GRAYSCALE (Rec.709)", (64, 58, 64), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 250, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 26, 38))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 246), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(156, 56, 112), width=1)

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

    print(f"[1/6] Building {MODEL_ID} chiseled veined monolith & 6 acoustic domes...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_keening_slab_mesh()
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
            "delta_vs_raw_pct": round(((tri_count - ORIG_RAW_TRIS) / ORIG_RAW_TRIS) * 100.0, 2),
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
