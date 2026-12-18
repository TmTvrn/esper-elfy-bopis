#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Tollmaster (`tollmaster`, Gallery #306, Island-Rail)

Chunky bell-shaped wooden-shingle railway/bridge toll automaton standing solidly on two short
squared wooden shoes, draped in overlapping pointed cedar-oak roof-shingle armor with a heavy
beveled antique-brass collar framing a small domed wooden head with two glowing warm-cream
button eyes and a wide carved wedge grin. Mounted prominently on his upper chest is a real 3D
beveled antique-brass coin slot above a riveted trapezoidal dark-bronze panel housing five glowing
ruby-red circular indicator lights; an antique-brass utility belt with twin rectangular buckles
carries twelve hanging ribbed brass coin-tubes around his waist. His left shingled arm (+X)
extends wide and palm-up in the iconic "pay the toll" gesture with a flared brass cuff and chunky
block-carved wooden fingers, while his right shingled arm (-X) hangs relaxed at his side!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `tollmaster`:
  - Target budget: ~1,800–2,600 tris (~60–75% reduction vs 6,484 raw tris in `scenery/station.glb`!)
  - 1 OPAQUE PBR material (`M_Tollmaster`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "tollmaster"
  - Extras: {"model": "tollmaster", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tollmaster"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tollmaster.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "tollmaster"
ASSET_NAME = "tollmaster"
DISPLAY_NAME = "Tollmaster"
GALLERY_ID = 306
COLLECTION = "Island-Rail"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Tollmaster"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6484
ORIG_MAX_M = 0.487
ORIG_DIMS_BLENDER = [1.0, 0.5744, 0.8466]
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
        taper_bottom_x: float = 1.0,
        taper_front_z: float = 1.0,
        smooth: bool = False,
    ):
        """
        Watertight flat-shaded box / trapezoid with non-overlapping 3x2 net UV mapping!
        taper_bottom_x scales bottom (-Z) X width (for trapezoidal indicator panel!).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = 0.5 * size_xyz[0], 0.5 * size_xyz[1], 0.5 * size_xyz[2]
        tx = taper_bottom_x
        fz = taper_front_z
        # 8 corners: bottom (-Z) 0..3, top (+Z) 4..7
        raw = [
            Vector((-hx * tx, -hy, -hz * fz)),  # 0: front-left-bot
            Vector((+hx * tx, -hy, -hz * fz)),  # 1: front-right-bot
            Vector((+hx * tx, +hy, -hz)),       # 2: back-right-bot
            Vector((-hx * tx, +hy, -hz)),       # 3: back-left-bot
            Vector((-hx,      -hy, +hz * fz)),  # 4: front-left-top
            Vector((+hx,      -hy, +hz * fz)),  # 5: front-right-top
            Vector((+hx,      +hy, +hz)),       # 6: back-right-top
            Vector((-hx,      +hy, +hz)),       # 7: back-left-top
        ]
        verts = [c + (R @ p) for p in raw]
        # 6 faces in outward CCW order, each mapped to a disjoint sub-tile inside [0.02..0.98]^2
        face_quads = [
            ((0, 1, 5, 4), (0.04, 0.52, 0.48, 0.96)),  # Front (-Y) — hero face (big upper-left tile!)
            ((2, 3, 7, 6), (0.52, 0.52, 0.96, 0.96)),  # Back (+Y)
            ((3, 0, 4, 7), (0.04, 0.28, 0.34, 0.48)),  # Left (-X)
            ((1, 2, 6, 5), (0.36, 0.28, 0.66, 0.48)),  # Right (+X)
            ((4, 5, 6, 7), (0.68, 0.28, 0.96, 0.48)),  # Top (+Z)
            ((3, 2, 1, 0), (0.04, 0.04, 0.96, 0.24)),  # Bottom (-Z)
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
        cap_len_frac: float = 0.35,
        power: float = 1.0,
        ring_angle_offset: float = 0.0,
        shingle_hem: tuple[int, float, float] | None = None,
    ):
        """
        Watertight lofted tube with optional pointed cedar-shingle sawtooth bottom hem!
        shingle_hem = (n_shingles, r_amp, z_amp) modulates ring 0 into crisp pointed roof shingles.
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
        start_pole = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        if shingle_hem is not None:
            start_pole = pts[0] + frames[0][0] * (shingle_hem[2] * 1.4)
        end_pole = pts[-1] + frames[-1][0] * (rm_e * cap_len_frac)
        verts = [start_pole, end_pole]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = ring_angle_offset + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                r_mult = 1.0
                t_off = 0.0
                if shingle_hem is not None and i == 0:
                    n_sh, r_amp, z_amp = shingle_hem
                    wave = math.cos(n_sh * th)
                    r_mult += r_amp * wave
                    t_off -= z_amp * wave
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
      - Top-Left     [0.00..0.50, 0.56..1.00]: Hero Shingled Bell Cloak, Shoulder Mantle, Head Dome, Sleeves (2x2 large texels!)
      - Top-Right    [0.50..1.00, 0.56..1.00]: Brass Collar, Belt, Buckles, Coin-Slot Bars, Light Panel, Cuffs, Sleeves (4x4 = 16)
      - Bottom-Left  [0.00..0.50, 0.00..0.56]: 12 Hanging Ribbed Brass Coin-Tubes + 4 Wooden Legs/Shoes (4x4 = 16)
      - Bottom-Right [0.50..1.00, 0.00..0.56]: 2 Glowing Cream Eyes, 5 Glowing Ruby LEDs, Palms & Blocky Fingers (4x4 = 16)
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone 1: Hero large islands (2x2 in [0.00..0.50, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("cloak_body",      "wood_shingles", {"cols": 12, "rows": 7}),
        ("shoulder_mantle", "wood_shingles", {"cols": 10, "rows": 3}),
        ("head_dome",       "wood_head",     {"smile": True}),
        ("light_panel",     "bronze_panel",  {}),
    ], cols=2, rows=2, u0=0.00, v0=0.56, u1=0.50, v1=1.00, pad=0.0072))

    # Zone 2: Shingled sleeves, antique-brass hardware, coin-slot frame & cuffs (4x4 in [0.50..1.00, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("sleeve_l",        "wood_shingles", {"cols": 6, "rows": 4}),
        ("sleeve_r",        "wood_shingles", {"cols": 6, "rows": 4}),
        ("collar_brass",    "antique_brass", {"bevel": True}),
        ("belt_brass",      "antique_brass", {"bevel": True}),
        ("buckle_l",        "antique_brass", {"bevel": True}),
        ("buckle_r",        "antique_brass", {"bevel": True}),
        ("cuff_l",          "antique_brass", {"bevel": True}),
        ("cuff_r",          "antique_brass", {"bevel": True}),
        ("slot_top",        "antique_brass", {"bevel": True}),
        ("slot_bot",        "antique_brass", {"bevel": True}),
        ("slot_left",       "antique_brass", {"bevel": True}),
        ("slot_right",      "antique_brass", {"bevel": True}),
        ("slot_back",       "slot_dark",     {}),
        ("leg_l",           "wood_carved",   {}),
        ("leg_r",           "wood_carved",   {}),
        ("shoe_l",          "wood_carved",   {"dark": True}),
    ], cols=4, rows=4, u0=0.50, v0=0.56, u1=1.00, v1=1.00, pad=0.0072))

    # Zone 3: 12 Hanging ribbed brass coin-tubes + right shoe + right hand (4x4 in [0.00..0.50, 0.00..0.56])
    tube_specs = [(f"tube_{i}", "brass_tube", {"ribs": 7}) for i in range(12)]
    tube_specs.extend([
        ("shoe_r",          "wood_carved",   {"dark": True}),
        ("hand_r_palm",     "wood_carved",   {}),
        ("hand_r_fingers",  "wood_carved",   {}),
        ("hand_r_thumb",    "wood_carved",   {}),
    ])
    atlas.update(build_grid_rects(tube_specs, cols=4, rows=4, u0=0.00, v0=0.00, u1=0.50, v1=0.56, pad=0.0072))

    # Zone 4: Glowing cream eyes, 5 glowing ruby-red LEDs, upturned left palm & 5 blocky fingers (4x4 in [0.50..1.00, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("eye_l",           "cream_eye",     {}),
        ("eye_r",           "cream_eye",     {}),
        ("ruby_led_0",      "ruby_led",      {}),
        ("ruby_led_1",      "ruby_led",      {}),
        ("ruby_led_2",      "ruby_led",      {}),
        ("ruby_led_3",      "ruby_led",      {}),
        ("ruby_led_4",      "ruby_led",      {}),
        ("palm_l",          "wood_carved",   {}),
        ("thumb_l",         "wood_carved",   {}),
        ("finger_l_0",      "wood_carved",   {}),
        ("finger_l_1",      "wood_carved",   {}),
        ("finger_l_2",      "wood_carved",   {}),
        ("finger_l_3",      "wood_carved",   {}),
        ("wrist_l_wood",    "wood_carved",   {}),
        ("eye_rim_l",       "antique_brass", {}),
        ("eye_rim_r",       "antique_brass", {}),
    ], cols=4, rows=4, u0=0.50, v0=0.00, u1=1.00, v1=0.56, pad=0.0072))

    return atlas


# ---------------------------------------------------------------------------
# Procedural Sculpt Geometry — Tollmaster (Exact station.glb Pose + Ref Crispness!)
# ---------------------------------------------------------------------------
def build_tollmaster_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # Center body slightly left (-X = -0.10) so when left arm (+X) reaches out to +0.44,
    # normalized X spans [-0.50, +0.50] matching station.glb's exact silhouette & dims [1.0, 0.57, 0.85]!
    BX = -0.095  # body center X

    # -----------------------------------------------------------------------
    # 1. SHORT STURDY WOODEN BLOCK LEGS & SQUARED WOODEN SHOES (Flat on Z=0.0!)
    # -----------------------------------------------------------------------
    # Right leg (-X) & Left leg (+X)
    mb.add_box(
        "shoe_r", "wood_carved",
        center=(BX - 0.145, -0.025, 0.036), size_xyz=(0.115, 0.165, 0.072),
        rect=atlas["shoe_r"], rot_euler=(0.0, 0.0, math.radians(-10.0)), taper_front_z=0.78,
    )
    mb.add_box(
        "leg_r", "wood_carved",
        center=(BX - 0.140, +0.005, 0.115), size_xyz=(0.105, 0.115, 0.125),
        rect=atlas["leg_r"], rot_euler=(0.0, 0.0, math.radians(-6.0)),
    )
    mb.add_box(
        "shoe_l", "wood_carved",
        center=(BX + 0.145, -0.025, 0.036), size_xyz=(0.115, 0.165, 0.072),
        rect=atlas["shoe_l"], rot_euler=(0.0, 0.0, math.radians(+10.0)), taper_front_z=0.78,
    )
    mb.add_box(
        "leg_l", "wood_carved",
        center=(BX + 0.140, +0.005, 0.115), size_xyz=(0.105, 0.115, 0.125),
        rect=atlas["leg_l"], rot_euler=(0.0, 0.0, math.radians(+6.0)),
    )

    # -----------------------------------------------------------------------
    # 2. CHUNKY BELL-SHAPED WOODEN-SHINGLE CLOAK & LAYERED SHOULDER MANTLE
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "cloak_body", "wood_shingles",
        points=[
            (BX, 0.0, 0.145),  # jagged pointed shingle hem!
            (BX, 0.0, 0.245),  # widest lower bell flare
            (BX, 0.0, 0.355),  # belt waist
            (BX, 0.0, 0.470),  # broad barrel belly/chest
            (BX, 0.0, 0.585),  # chest taper under coin slot
            (BX, 0.0, 0.675),  # broad hunched shoulders
            (BX, 0.0, 0.722),  # collar base
        ],
        radii_xy=[
            (0.295, 0.275),
            (0.282, 0.264),
            (0.268, 0.250),
            (0.262, 0.244),
            (0.244, 0.228),
            (0.195, 0.185),
            (0.120, 0.116),
        ],
        segs=20, rect=atlas["cloak_body"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.18, ring_angle_offset=-math.pi * 0.5,
        shingle_hem=(10, 0.065, 0.028),
    )

    # Overlapping upper shoulder shingle mantle capelet for crisp 3D layered silhouette!
    mb.add_loft_tube(
        "shoulder_mantle", "wood_shingles",
        points=[
            (BX, 0.0, 0.618),  # pointed shingle drape over upper chest!
            (BX, 0.0, 0.678),
            (BX, 0.0, 0.728),
        ],
        radii_xy=[
            (0.252, 0.236),
            (0.205, 0.194),
            (0.126, 0.122),
        ],
        segs=20, rect=atlas["shoulder_mantle"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.15, ring_angle_offset=-math.pi * 0.5 + math.pi / 10.0,
        shingle_hem=(10, 0.075, 0.026),
    )

    # -----------------------------------------------------------------------
    # 3. HEAVY ANTIQUE-BRASS COLLAR, DOMED WOODEN HEAD & GLOWING CREAM BUTTON EYES
    # -----------------------------------------------------------------------
    mb.add_torus(
        "collar_brass", "antique_brass",
        center=(BX, -0.002, 0.728), major_r=0.118, minor_r=0.025,
        segs_u=12, segs_v=5, rect=atlas["collar_brass"],
        scale_xyz=(1.04, 1.00, 1.02), smooth=False,
    )
    mb.add_sphere(
        "head_dome", "wood_head",
        center=(BX, -0.004, 0.758), radius=0.106,
        segs=10, rings=5, rect=atlas["head_dome"],
        scale_xyz=(1.02, 0.98, 1.08), smooth=False,
    )
    # Two glowing warm-cream circular button eyes with chunky brass bezels!
    for side_s, e_nm, r_nm in [(-1.0, "eye_r", "eye_rim_r"), (+1.0, "eye_l", "eye_rim_l")]:
        ex = BX + side_s * 0.044
        ey = -0.088
        ez = 0.808
        mb.add_torus(
            r_nm, "antique_brass",
            center=(ex, ey + 0.005, ez), major_r=0.019, minor_r=0.0055,
            segs_u=8, segs_v=4, rect=atlas[r_nm],
            rot_euler=(math.radians(78.0), 0.0, math.radians(-side_s * 24.0)),
        )
        mb.add_sphere(
            e_nm, "cream_eye",
            center=(ex, ey - 0.002, ez), radius=0.016,
            segs=8, rings=4, rect=atlas[e_nm],
            scale_xyz=(1.0, 0.65, 1.0),
        )

    # -----------------------------------------------------------------------
    # 4. CHUNKY 3D ANTIQUE-BRASS COIN SLOT FRAME (Upper Chest, Z = 0.51..0.59!)
    # -----------------------------------------------------------------------
    # Real physical recessed pitch-black slot framed by 4 solid beveled brass bars!
    slot_y = -0.252
    slot_z = 0.550
    slot_w = 0.278
    slot_h = 0.072
    bar_t = 0.019
    bar_d = 0.070
    mb.add_box("slot_top",   "antique_brass", (BX, slot_y, slot_z + 0.5 * slot_h - 0.5 * bar_t), (slot_w, bar_d, bar_t), atlas["slot_top"],   rot_euler=(math.radians(8.0), 0.0, 0.0))
    mb.add_box("slot_bot",   "antique_brass", (BX, slot_y, slot_z - 0.5 * slot_h + 0.5 * bar_t), (slot_w, bar_d, bar_t), atlas["slot_bot"],   rot_euler=(math.radians(8.0), 0.0, 0.0))
    mb.add_box("slot_left",  "antique_brass", (BX - 0.5 * slot_w + 0.5 * bar_t, slot_y, slot_z), (bar_t, bar_d, slot_h), atlas["slot_left"],  rot_euler=(math.radians(8.0), 0.0, 0.0))
    mb.add_box("slot_right", "antique_brass", (BX + 0.5 * slot_w - 0.5 * bar_t, slot_y, slot_z), (bar_t, bar_d, slot_h), atlas["slot_right"], rot_euler=(math.radians(8.0), 0.0, 0.0))
    mb.add_box("slot_back",  "slot_dark",     (BX, slot_y + 0.002, slot_z),                      (slot_w - 0.020, 0.028, slot_h - 0.018), atlas["slot_back"], rot_euler=(math.radians(8.0), 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 5. TRAPEZOIDAL RIVETED BRONZE PANEL + 5 GLOWING RUBY-RED INDICATOR LIGHTS!
    # -----------------------------------------------------------------------
    panel_y = -0.258
    panel_z = 0.456
    mb.add_box(
        "light_panel", "bronze_panel",
        center=(BX, panel_y, panel_z), size_xyz=(0.208, 0.056, 0.082),
        rect=atlas["light_panel"], rot_euler=(math.radians(4.0), 0.0, 0.0),
        taper_bottom_x=0.76,
    )
    for li in range(5):
        lx = BX + (li - 2.0) * 0.032
        mb.add_sphere(
            f"ruby_led_{li}", "ruby_led",
            center=(lx, panel_y - 0.026, panel_z + 0.002), radius=0.0125,
            segs=8, rings=4, rect=atlas[f"ruby_led_{li}"],
            scale_xyz=(1.0, 0.55, 1.0),
        )

    # -----------------------------------------------------------------------
    # 6. ANTIQUE-BRASS UTILITY BELT, TWIN BUCKLES & 12 HANGING RIBBED COIN-TUBES
    # -----------------------------------------------------------------------
    mb.add_torus(
        "belt_brass", "antique_brass",
        center=(BX, 0.0, 0.352), major_r=0.270, minor_r=0.018,
        segs_u=16, segs_v=4, rect=atlas["belt_brass"],
        scale_xyz=(1.01, 0.94, 1.15), smooth=False,
    )
    mb.add_box("buckle_l", "antique_brass", (BX - 0.115, -0.246, 0.352), (0.042, 0.040, 0.050), atlas["buckle_l"], rot_euler=(0.0, 0.0, math.radians(-24.0)))
    mb.add_box("buckle_r", "antique_brass", (BX + 0.115, -0.246, 0.352), (0.042, 0.040, 0.050), atlas["buckle_r"], rot_euler=(0.0, 0.0, math.radians(+24.0)))

    tube_angles_deg = [
        -15.0, +15.0, -48.0, +48.0, -78.0, +78.0,
        -108.0, +108.0, -138.0, +138.0, -166.0, +166.0,
    ]
    for ti, ang_d in enumerate(tube_angles_deg):
        ang = math.radians(ang_d)
        nx = math.sin(ang)
        ny = -math.cos(ang)
        rx_b = 0.275 * nx
        ry_b = 0.258 * ny
        p_top = Vector((BX + rx_b, ry_b, 0.352))
        p_bot = Vector((BX + rx_b * 1.10, ry_b * 1.10, 0.232))
        mb.add_loft_tube(
            f"tube_{ti}", "brass_tube",
            points=[tuple(p_bot), tuple(p_bot.lerp(p_top, 0.5)), tuple(p_top)],
            radii_xy=[(0.020, 0.020), (0.021, 0.021), (0.017, 0.017)],
            segs=6, rect=atlas[f"tube_{ti}"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.28, smooth=False,
        )

    # -----------------------------------------------------------------------
    # 7. OUTSTRETCHED LEFT SHINGLED ARM (+X), FLARED BRASS CUFF & "PAY THE TOLL" PALM!
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "sleeve_l", "wood_shingles",
        points=[
            (BX + 0.165, -0.015, 0.618),
            (BX + 0.265, -0.065, 0.598),
            (BX + 0.350, -0.115, 0.576),
        ],
        radii_xy=[(0.112, 0.106), (0.098, 0.095), (0.092, 0.090)],
        segs=10, rect=atlas["sleeve_l"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.25,
    )
    mb.add_loft_tube(
        "cuff_l", "antique_brass",
        points=[
            (BX + 0.338, -0.108, 0.580),
            (BX + 0.382, -0.132, 0.568),
        ],
        radii_xy=[(0.096, 0.094), (0.102, 0.100)],
        segs=10, rect=atlas["cuff_l"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.20, smooth=False,
    )
    mb.add_loft_tube(
        "wrist_l_wood", "wood_carved",
        points=[
            (BX + 0.352, -0.115, 0.576),
            (BX + 0.422, -0.155, 0.562),
        ],
        radii_xy=[(0.062, 0.060), (0.052, 0.044)],
        segs=8, rect=atlas["wrist_l_wood"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.35,
    )
    palm_c = Vector((BX + 0.464, -0.178, 0.558))
    mb.add_box(
        "palm_l", "wood_carved",
        center=palm_c, size_xyz=(0.115, 0.118, 0.042),
        rect=atlas["palm_l"], rot_euler=(math.radians(-6.0), math.radians(-10.0), math.radians(-26.0)),
    )
    # 4 blocky splayed upturned wooden fingers + chunky thumb aligned with palm yaw (-26 deg)!
    yaw_p = math.radians(-26.0)
    ex_p = Vector((math.cos(yaw_p), math.sin(yaw_p), 0.0))
    ey_p = Vector((-math.sin(yaw_p), math.cos(yaw_p), 0.0))
    f_ys = [-0.042, -0.014, +0.014, +0.042]
    f_lens = [0.068, 0.078, 0.074, 0.062]
    for fi in range(4):
        fc = palm_c + ex_p * (0.072 + 0.5 * (f_lens[fi] - 0.068)) + ey_p * f_ys[fi] + Vector((0.0, 0.0, 0.016))
        mb.add_box(
            f"finger_l_{fi}", "wood_carved",
            center=fc, size_xyz=(f_lens[fi], 0.022, 0.024),
            rect=atlas[f"finger_l_{fi}"],
            rot_euler=(0.0, math.radians(-22.0), yaw_p + math.radians((fi - 1.5) * 4.0)),
        )
    tc = palm_c + ex_p * 0.014 - ey_p * 0.076 + Vector((0.0, 0.0, 0.020))
    mb.add_box(
        "thumb_l", "wood_carved",
        center=tc,
        size_xyz=(0.065, 0.028, 0.026),
        rect=atlas["thumb_l"],
        rot_euler=(math.radians(14.0), math.radians(-16.0), yaw_p - math.radians(56.0)),
    )

    # -----------------------------------------------------------------------
    # 8. RELAXED HANGING RIGHT SHINGLED ARM (-X), BRASS CUFF & WOODEN FIST
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "sleeve_r", "wood_shingles",
        points=[
            (BX - 0.175, -0.005, 0.615),
            (BX - 0.285, -0.018, 0.515),
            (BX - 0.340, -0.028, 0.405),
        ],
        radii_xy=[(0.106, 0.102), (0.090, 0.088), (0.084, 0.082)],
        segs=10, rect=atlas["sleeve_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.25,
    )
    mb.add_loft_tube(
        "cuff_r", "antique_brass",
        points=[
            (BX - 0.332, -0.026, 0.418),
            (BX - 0.352, -0.032, 0.376),
        ],
        radii_xy=[(0.088, 0.086), (0.092, 0.090)],
        segs=10, rect=atlas["cuff_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.20, smooth=False,
    )
    mb.add_box(
        "hand_r_palm", "wood_carved",
        center=(BX - 0.358, -0.034, 0.338), size_xyz=(0.072, 0.088, 0.085),
        rect=atlas["hand_r_palm"], rot_euler=(0.0, math.radians(16.0), 0.0),
    )
    mb.add_box(
        "hand_r_fingers", "wood_carved",
        center=(BX - 0.342, -0.038, 0.282), size_xyz=(0.056, 0.080, 0.052),
        rect=atlas["hand_r_fingers"], rot_euler=(0.0, math.radians(-18.0), 0.0),
    )
    mb.add_box(
        "hand_r_thumb", "wood_carved",
        center=(BX - 0.326, -0.078, 0.322), size_xyz=(0.034, 0.042, 0.048),
        rect=atlas["hand_r_thumb"], rot_euler=(math.radians(15.0), math.radians(-10.0), 0.0),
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
    albedo = np.full((H, W, 3), np.array([0.42, 0.30, 0.19], dtype=np.float32))
    orm = np.full((H, W, 3), np.array([1.0, 0.72, 0.05], dtype=np.float32))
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
        seed = 30600 + idx * 91
        role = rect.role

        if role == "wood_shingles":
            # Crisp overlapping pointed cedar/oak roof-shingle scales with wood grain & deep cast shadows!
            n_cols = float(rect.meta.get("cols", 10))
            n_rows = float(rect.meta.get("rows", 6))
            row_id = np.floor(lv * n_rows)
            # Stagger odd rows by 0.5 shingle width!
            u_scaled = lu * n_cols + 0.5 * (row_id % 2.0)
            col_id = np.floor(u_scaled)
            fu = u_scaled - col_id       # 0..1 across single shingle
            fv = (lv * n_rows) - row_id  # 0..1 bottom..top of single shingle

            # Pointed diamond-tip shingle profile at bottom of each tile (fv near 0)
            tip_cut = 0.34 * np.abs(fu - 0.5) * 2.0  # 0 at center point, 0.34 at left/right sides
            # Distance above pointed shingle bottom edge
            d_edge = fv - tip_cut
            in_upper = (d_edge >= 0.0).astype(np.float32)
            # Subtle per-shingle tonal variation (deterministic hash of row_id & col_id)
            tile_hash = np.sin(row_id * 12.9898 + col_id * 78.233 + seed * 0.1) * 43758.5453
            tile_rnd = tile_hash - np.floor(tile_hash)

            # Vertical cedar wood grain running down each shingle!
            n_grain = fbm_2d(ch, cw, 12, seed, octaves=3)
            grain = 0.5 + 0.5 * np.sin((lu * n_cols * 7.0 + 1.8 * n_grain) * 2.0 * math.pi)

            # Deep dark shadow right beneath each pointed shingle edge + side seam crevices!
            edge_shadow = np.exp(-((np.minimum(np.abs(d_edge), np.abs(d_edge + 1.0)) / 0.085) ** 2))
            side_seam = np.exp(-((np.minimum(fu, 1.0 - fu) / 0.065) ** 2))
            crevice = np.clip(0.82 * edge_shadow + 0.45 * side_seam, 0.0, 1.0)

            # Deep aged dark-walnut & weathered cedar shingle palette matching tollmaster.jpg!
            c_light = np.array([0.40, 0.29, 0.19], dtype=np.float32)
            c_mid   = np.array([0.26, 0.18, 0.12], dtype=np.float32)
            c_dark  = np.array([0.13, 0.09, 0.06], dtype=np.float32)

            # Brighter toward pointed bottom tip of each shingle, darker tucked under row above
            tile_shade = np.clip(0.28 + 0.48 * (1.0 - np.clip(d_edge, 0.0, 1.0)) + 0.24 * tile_rnd, 0.0, 1.0)
            col = c_mid[None, None, :] * (1.0 - tile_shade[..., None]) + c_light[None, None, :] * tile_shade[..., None]
            col *= (0.86 + 0.26 * grain[..., None])
            col = col * (1.0 - 0.78 * crevice[..., None]) + c_dark[None, None, :] * (0.78 * crevice[..., None])

            ao = np.clip(0.95 - 0.52 * crevice, 0.34, 1.0)
            rough = np.clip(0.76 + 0.14 * (1.0 - grain) + 0.08 * crevice, 0.66, 0.94)
            metal = np.zeros((ch, cw), dtype=np.float32)
            h_map = 0.62 * (1.0 - np.clip(d_edge, 0.0, 1.0)) * in_upper + 0.25 * grain - 0.48 * crevice
            nrm = height_to_normal(h_map, strength=3.6)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role in ("wood_head", "wood_carved"):
            # Weathered dark-cedar carved wood (for head dome, upturned palm, fingers, legs & shoes!)
            n_g = fbm_2d(ch, cw, 8, seed, octaves=3)
            grain = 0.5 + 0.5 * np.sin((lu * 20.0 + 2.4 * n_g) * 2.0 * math.pi)
            dark_m = 0.78 if rect.meta.get("dark") else 1.0

            c_hi = np.array([0.46, 0.36, 0.26], dtype=np.float32) * dark_m
            c_lo = np.array([0.26, 0.19, 0.13], dtype=np.float32) * dark_m
            t_w = np.clip(0.55 * grain + 0.45 * n_g, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_w[..., None]) + c_hi[None, None, :] * t_w[..., None]
            h_map = 0.60 * grain + 0.40 * n_g

            if rect.meta.get("smile"):
                # Iconic wide happy carved wedge/slot grin clearly visible between eyes and brass collar!
                dx = (lu - 0.50) / 0.155
                y_bot = 0.522 + 0.014 * (dx * dx)
                y_top = 0.576 + 0.016 * (dx * dx) - 0.036 * np.maximum(0.0, np.abs(dx) - 0.18)
                in_grin = (np.abs(dx) < 1.0) & (lv >= y_bot) & (lv <= np.maximum(y_bot, y_top))
                grin_bevel = (np.abs(dx) < 1.08) & (lv >= y_bot - 0.014) & (lv <= np.maximum(y_bot, y_top) + 0.014)
                col = np.where(grin_bevel[..., None], col * 0.50, col)
                col = np.where(in_grin[..., None], np.array([0.025, 0.018, 0.012], dtype=np.float32)[None, None, :], col)
                h_map = np.where(in_grin, h_map - 1.3, h_map)

            ao = np.clip(0.84 + 0.16 * lv, 0.68, 1.0)
            rough = np.clip(0.72 + 0.14 * (1.0 - grain), 0.60, 0.90)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(h_map, strength=2.4)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role in ("antique_brass", "brass_tube"):
            # Weathered antique golden-bronze brass hardware & ribbed coin canisters!
            n_b = fbm_2d(ch, cw, 10, seed, octaves=3)
            n_pat = fbm_2d(ch, cw, 20, seed + 17, octaves=2)
            c_hi = np.array([0.78, 0.63, 0.30], dtype=np.float32)
            c_lo = np.array([0.46, 0.35, 0.16], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_b[..., None]) + c_hi[None, None, :] * n_b[..., None]
            h_map = 0.55 * n_b + 0.45 * n_pat
            ao = np.clip(0.82 + 0.18 * n_b, 0.62, 1.0)
            rough = np.clip(0.42 + 0.24 * (1.0 - n_b), 0.32, 0.72)
            metal = np.clip(0.82 - 0.22 * n_pat, 0.56, 0.90)

            if role == "brass_tube":
                # Crisp horizontal stacked-coin ribbing along every hanging brass canister!
                ribs = float(rect.meta.get("ribs", 7))
                rib_w = 0.5 + 0.5 * np.sin((lv * ribs) * 2.0 * math.pi)
                groove = np.clip((0.32 - rib_w) / 0.32, 0.0, 1.0)
                col *= (0.64 + 0.42 * rib_w[..., None])
                col *= (1.0 - 0.35 * groove[..., None])
                ao = np.clip(0.55 + 0.45 * rib_w, 0.42, 1.0)
                h_map = 0.78 * rib_w + 0.22 * n_b
                nrm = height_to_normal(h_map, strength=3.4)
            else:
                nrm = height_to_normal(h_map, strength=2.0)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "bronze_panel":
            # Dark riveted gunmetal-bronze trapezoidal housing with warm antique-brass bevel border!
            n_p = fbm_2d(ch, cw, 12, seed, octaves=3)
            # Hero front face sits in [0.04..0.48] x [0.52..0.96] inside add_box UV net!
            fu = (lu - 0.04) / 0.44
            fv = (lv - 0.52) / 0.44
            in_front = (fu >= 0.0) & (fu <= 1.0) & (fv >= 0.0) & (fv <= 1.0)
            border_d = np.minimum(np.minimum(fu, 1.0 - fu), np.minimum(fv, 1.0 - fv))
            is_frame = in_front & (border_d < 0.11)

            c_dark = np.array([0.19, 0.15, 0.12], dtype=np.float32)
            c_frame = np.array([0.62, 0.48, 0.24], dtype=np.float32)
            col = c_dark[None, None, :] * (0.85 + 0.30 * n_p[..., None])
            col = np.where(is_frame[..., None], c_frame[None, None, :] * (0.85 + 0.30 * n_p[..., None]), col)
            # Soft glowing crimson bounce behind the 5 ruby-red orbs across fv=0.50!
            glow_b = np.zeros((ch, cw), dtype=np.float32)
            for li in range(5):
                cx_l = 0.16 + li * 0.17
                glow_b += np.exp(-(((fu - cx_l) / 0.095) ** 2 + ((fv - 0.50) / 0.24) ** 2))
            glow_b = np.clip(glow_b, 0.0, 1.0) * in_front.astype(np.float32)
            col = col * (1.0 - 0.55 * glow_b[..., None]) + np.array([0.75, 0.06, 0.04])[None, None, :] * (0.55 * glow_b[..., None])

            ao = np.full((ch, cw), 0.88, dtype=np.float32)
            rough = np.where(is_frame, 0.46, 0.58).astype(np.float32)
            metal = np.where(is_frame, 0.80, 0.55).astype(np.float32)
            h_map = np.where(is_frame, 0.85, 0.25) + 0.15 * n_p
            nrm = height_to_normal(h_map, strength=2.6)
            em = np.array([0.78, 0.03, 0.01], dtype=np.float32)[None, None, :] * (0.35 * glow_b[..., None])

        elif role == "slot_dark":
            # Pitch-dark recessed coin slot interior!
            col = np.full((ch, cw, 3), np.array([0.025, 0.020, 0.018], dtype=np.float32))
            ao = np.full((ch, cw), 0.25, dtype=np.float32)
            rough = np.full((ch, cw), 0.92, dtype=np.float32)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = np.full((ch, cw, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "cream_eye":
            # Warm glowing incandescent butter-cream circular button eyes!
            d = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2) * 2.0
            core = np.clip(1.0 - d * 0.75, 0.0, 1.0)
            c_out = np.array([0.92, 0.74, 0.34], dtype=np.float32)
            c_in  = np.array([1.00, 0.96, 0.76], dtype=np.float32)
            col = c_out[None, None, :] * (1.0 - core[..., None]) + c_in[None, None, :] * core[..., None]
            ao = np.ones((ch, cw), dtype=np.float32)
            rough = np.full((ch, cw), 0.24, dtype=np.float32)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = np.full((ch, cw, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
            em = col * 0.85

        elif role == "ruby_led":
            # Deep saturated glowing ruby-red indicator bulbs (sRGB-calibrated so Khronos PBR Neutral stays vibrant crimson-red!)
            d = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2) * 2.0
            core = np.clip(1.0 - d * 0.85, 0.0, 1.0) ** 1.3
            c_rim = np.array([0.68, 0.02, 0.01], dtype=np.float32)
            c_hot = np.array([1.00, 0.16, 0.06], dtype=np.float32)
            col = c_rim[None, None, :] * (1.0 - core[..., None]) + c_hot[None, None, :] * core[..., None]
            ao = np.ones((ch, cw), dtype=np.float32)
            rough = np.full((ch, cw), 0.18, dtype=np.float32)
            metal = np.full((ch, cw), 0.05, dtype=np.float32)
            nrm = np.full((ch, cw, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
            em = col * 1.0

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
# Single OPAQUE PBR Material Builder (`M_Tollmaster`)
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
    bsdf.inputs["Emission Strength"].default_value = 1.65  # Vivid ruby LEDs & warm cream button eyes!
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
    add_area_light("Key_FL",  (-1.60, -2.25, 2.00), t, 175.0, 1.6, (1.0, 0.97, 0.92))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 125.0, 1.8, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.85), t, 150.0, 1.6, (1.0, 0.96, 0.88))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.35), t, 115.0, 1.5, (0.98, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="tollmaster_proof_"))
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

        # Matched 3/4 Front-Right matching tollmaster.jpg (showing upturned palm, coin slot, 5 ruby LEDs & head)!
        im_3q = render_view("matched_3q", (0.72, -1.48, 0.66), (0.0, 0.0, 0.42), lens=50.0)
        # Front (-Y) straight-on hero silhouette!
        im_front = render_view("front", (0.0, -1.68, 0.48), (0.0, 0.0, 0.42), lens=50.0)
        # Side/Back 3/4 showcasing shingled bell cloak, brass belt & hanging coin-tubes!
        im_back_3q = render_view("side_back", (-1.08, 1.38, 0.62), (0.0, 0.0, 0.42), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 6,484t | RIGHT: New) at max_m = 0.487m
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

        SHELF_Z = 0.70
        SHELF_SCALE = ORIG_MAX_M  # exact 0.487m world scale!
        X_SEP = 0.34
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.5, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.72), (2.5, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.48, SHELF_Z + 0.34), (2.5, 0.05, 0.76), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 24, 16), outline=(218, 174, 72))
                draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (tollmaster.jpg)", ref_im, to_rec709_luma(ref_im)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 18, 14))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(38, 28, 18))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(218, 174, 72), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 248, 236),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(232, 214, 184),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (174, 126, 36), 1),
            ("GRAYSCALE (Rec.709)", (64, 60, 56), 2),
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
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 34, 22))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(250, 242, 228), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(186, 144, 58), width=1)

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

    print(f"[1/6] Building {MODEL_ID} shingled wooden automaton & brass toll-slot mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_tollmaster_mesh()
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
