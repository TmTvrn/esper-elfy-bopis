#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Deepvein Kol (`deepvein_kol`, Gallery #498, Minerals)

Stout muscular slate-blue rock-golem cyclops miner wearing weathered teal-denim overalls with
brass buckles and a stitched tan burlap right-knee patch, heavy black leather steel-toed work
boots, and a knotted crimson-red miner's bandana. His pale-granite rocky faceplate sports a wide
jagged zigzag stone grin beneath one blazing incandescent golden-amber cyclops headlamp-eye,
while a vibrant faceted amethyst-purple crystal ridge erupts all down his hunched spine from crown
to lower back. A heavy hickory-handled forged-steel pickaxe rests across his shoulders (gripped by
his raised left fist on +X, double-curved steel blades jutting behind his right shoulder on -X),
while his burly right arm flexes across his chest with his thumb hooked proudly on his strap!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `deepvein_kol`:
  - Target budget: ~1,600–2,400 tris (~57–70% reduction vs 5,562 raw tris in `scenery/station.glb`!)
  - 1 OPAQUE PBR material (`M_DeepveinKol`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "deepvein_kol"
  - Extras: {"model": "deepvein_kol", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/deepvein_kol"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/deepvein_kol.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "deepvein_kol"
ASSET_NAME = "deepvein_kol"
DISPLAY_NAME = "Deepvein Kol"
GALLERY_ID = 498
COLLECTION = "Minerals"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DeepveinKol"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5562
ORIG_MAX_M = 0.604
ORIG_DIMS_BLENDER = [0.8308, 0.7307, 1.0]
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
        face_quads = [
            ((0, 1, 5, 4), (0.04, 0.52, 0.48, 0.96)),
            ((2, 3, 7, 6), (0.52, 0.52, 0.96, 0.96)),
            ((3, 0, 4, 7), (0.04, 0.28, 0.34, 0.48)),
            ((1, 2, 6, 5), (0.36, 0.28, 0.66, 0.48)),
            ((4, 5, 6, 7), (0.68, 0.28, 0.96, 0.48)),
            ((3, 2, 1, 0), (0.04, 0.04, 0.96, 0.24)),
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

    def add_crystal_spire(
        self,
        name: str,
        role: str,
        base_pt,
        tip_dir,
        length: float,
        radius: float,
        sides: int,
        rect: AtlasRect,
        aspect_y: float = 0.85,
    ):
        """Crisp flat-shaded faceted hexagonal/pentagonal pointed amethyst crystal prism!"""
        p0 = Vector(base_pt)
        d = Vector(tip_dir).normalized()
        pts = [
            tuple(p0),
            tuple(p0 + d * (0.62 * length)),
        ]
        rads = [
            (radius, radius * aspect_y),
            (radius * 0.94, radius * 0.94 * aspect_y),
        ]
        self.add_loft_tube(
            name, role, points=pts, radii_xy=rads, segs=sides, rect=rect,
            up_hint=(1.0, 0.0, 0.0), smooth=False, cap_len_frac=0.95,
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
      - Top-Left     [0.00..0.50, 0.56..1.00]: Hero Overalls Torso, Granite Faceplate, Right Patch Leg, Left Denim Leg (2x2!)
      - Top-Right    [0.50..1.00, 0.56..1.00]: Slate-Blue Skull & Muscular Arms/Hands, Boots & Steel Toe Caps (4x4 = 16)
      - Bottom-Left  [0.00..0.50, 0.00..0.56]: Red Bandana, Straps, Buckles, Cyclops Eye, Pickaxe Handle & Steel Blades (4x4 = 16)
      - Bottom-Right [0.50..1.00, 0.00..0.56]: 9 Faceted Glowing Amethyst Crystal Spires (3x3 = 9)
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone 1: Hero large islands (2x2 in [0.00..0.50, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("torso_body", "overalls_torso", {}),
        ("face_plate", "granite_face",   {"smile": True}),
        ("leg_r",      "denim_leg",      {"patch": True}),
        ("leg_l",      "denim_leg",      {"patch": False}),
    ], cols=2, rows=2, u0=0.00, v0=0.56, u1=0.50, v1=1.00, pad=0.0072))

    # Zone 2: Slate-blue rock limbs, head skull, boots & brushed steel toe caps (4x4 in [0.50..1.00, 0.56..1.00])
    atlas.update(build_grid_rects([
        ("head_skull",     "slate_rock",  {}),
        ("shoulder_r",     "slate_rock",  {}),
        ("shoulder_l",     "slate_rock",  {}),
        ("arm_r_upper",    "slate_rock",  {}),
        ("arm_r_fore",     "slate_rock",  {}),
        ("hand_r",         "slate_rock",  {}),
        ("thumb_r",        "slate_rock",  {}),
        ("arm_l_upper",    "slate_rock",  {}),
        ("arm_l_fore",     "slate_rock",  {}),
        ("hand_l_fist",    "slate_rock",  {}),
        ("hand_l_fingers", "slate_rock",  {}),
        ("boot_r",         "leather_boot",{}),
        ("boot_l",         "leather_boot",{}),
        ("toecap_r",       "steel_metal", {}),
        ("toecap_l",       "steel_metal", {}),
        ("eye_bezel",      "slate_rock",  {"dark": True}),
    ], cols=4, rows=4, u0=0.50, v0=0.56, u1=1.00, v1=1.00, pad=0.0072))

    # Zone 3: Red bandana, denim straps, brass buckles, glowing cyclops eye & pickaxe (4x4 in [0.00..0.50, 0.00..0.56])
    atlas.update(build_grid_rects([
        ("bandana_ring",   "red_bandana",  {}),
        ("bandana_knot",   "red_bandana",  {}),
        ("bandana_tail_l", "red_bandana",  {}),
        ("bandana_tail_r", "red_bandana",  {}),
        ("strap_r",        "denim_strap",  {}),
        ("strap_l",        "denim_strap",  {}),
        ("buckle_r",       "brass_buckle", {}),
        ("buckle_l",       "brass_buckle", {}),
        ("cyclops_eye",    "golden_eye",   {}),
        ("pick_handle",    "hickory_wood", {}),
        ("pick_collar",    "steel_metal",  {"dark": True}),
        ("pick_blade_up",  "steel_metal",  {}),
        ("pick_blade_dn",  "steel_metal",  {}),
        ("boot_cuff_r",    "leather_boot", {}),
        ("boot_cuff_l",    "leather_boot", {}),
        ("back_spine_pad", "slate_rock",   {"dark": True}),
    ], cols=4, rows=4, u0=0.00, v0=0.00, u1=0.50, v1=0.56, pad=0.0072))

    # Zone 4: 9 Faceted Glowing Amethyst Crystal Spires (3x3 in [0.50..1.00, 0.00..0.56])
    atlas.update(build_grid_rects([
        (f"crystal_{i}", "amethyst_gem", {"idx": i}) for i in range(9)
    ], cols=3, rows=3, u0=0.50, v0=0.00, u1=1.00, v1=0.56, pad=0.0072))

    return atlas


# ---------------------------------------------------------------------------
# Procedural Sculpt Geometry — Deepvein Kol (Exact station.glb Pose + Ref Charm!)
# ---------------------------------------------------------------------------
def build_deepvein_kol_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. HEAVY STEEL-TOED MINER'S WORK BOOTS & BAGGY TEAL-DENIM LEGS (Z=0.00..0.34)
    # -----------------------------------------------------------------------
    # Right boot (-X, slightly forward) & Left boot (+X) — flat lugged soles on Z = 0.0!
    mb.add_sphere(
        "boot_r", "leather_boot",
        center=(-0.145, -0.055, 0.056), radius=0.088,
        segs=8, rings=4, rect=atlas["boot_r"],
        scale_xyz=(0.94, 1.38, 0.80), rot_euler=(0.0, 0.0, math.radians(-16.0)),
        flatten_bottom=-0.056,
    )
    mb.add_sphere(
        "toecap_r", "steel_metal",
        center=(-0.168, -0.132, 0.052), radius=0.064,
        segs=8, rings=4, rect=atlas["toecap_r"],
        scale_xyz=(0.95, 1.05, 0.78), rot_euler=(0.0, 0.0, math.radians(-16.0)),
        flatten_bottom=-0.042,
    )
    mb.add_loft_tube(
        "boot_cuff_r", "leather_boot",
        points=[(-0.138, -0.025, 0.068), (-0.132, -0.020, 0.148)],
        radii_xy=[(0.064, 0.068), (0.060, 0.062)],
        segs=8, rect=atlas["boot_cuff_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30,
    )

    mb.add_sphere(
        "boot_l", "leather_boot",
        center=(+0.155, -0.022, 0.056), radius=0.088,
        segs=8, rings=4, rect=atlas["boot_l"],
        scale_xyz=(0.94, 1.38, 0.80), rot_euler=(0.0, 0.0, math.radians(+24.0)),
        flatten_bottom=-0.056,
    )
    mb.add_sphere(
        "toecap_l", "steel_metal",
        center=(+0.192, -0.092, 0.052), radius=0.064,
        segs=8, rings=4, rect=atlas["toecap_l"],
        scale_xyz=(0.95, 1.05, 0.78), rot_euler=(0.0, 0.0, math.radians(+24.0)),
        flatten_bottom=-0.042,
    )
    mb.add_loft_tube(
        "boot_cuff_l", "leather_boot",
        points=[(+0.142, +0.005, 0.068), (+0.132, +0.005, 0.148)],
        radii_xy=[(0.064, 0.068), (0.060, 0.062)],
        segs=8, rect=atlas["boot_cuff_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30,
    )

    # Baggy weathered teal-denim overall legs (ring_angle_offset=-pi/2 so lu=0.50 faces -Y front knee!)
    mb.add_loft_tube(
        "leg_r", "denim_leg",
        points=[
            (-0.134, -0.022, 0.128),
            (-0.142, -0.028, 0.215),  # baggy knee with stitched tan burlap patch!
            (-0.105, -0.008, 0.345),
        ],
        radii_xy=[(0.080, 0.082), (0.096, 0.098), (0.105, 0.108)],
        segs=8, rect=atlas["leg_r"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.30, ring_angle_offset=-math.pi * 0.5,
    )
    mb.add_loft_tube(
        "leg_l", "denim_leg",
        points=[
            (+0.134, +0.004, 0.128),
            (+0.136, -0.004, 0.215),
            (+0.100, -0.005, 0.345),
        ],
        radii_xy=[(0.078, 0.080), (0.094, 0.096), (0.102, 0.105)],
        segs=8, rect=atlas["leg_l"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.30, ring_angle_offset=-math.pi * 0.5,
    )

    # -----------------------------------------------------------------------
    # 2. STOUT BARREL TORSO, TEAL-DENIM OVERALLS, STRAPS & BRASS BUCKLES
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "torso_body", "overalls_torso",
        points=[
            (0.0, +0.005, 0.265),  # chunky pelvis/crotch
            (0.0, -0.012, 0.365),  # stout overalls belly
            (0.0, -0.015, 0.485),  # broad overalls bib chest
            (0.0, -0.008, 0.600),  # burly slate-blue upper chest
            (0.0, +0.012, 0.700),  # broad hunched shoulders/neck
        ],
        radii_xy=[
            (0.185, 0.165),
            (0.218, 0.195),
            (0.222, 0.198),
            (0.210, 0.185),
            (0.155, 0.145),
        ],
        segs=12, rect=atlas["torso_body"], up_hint=(0.0, -1.0, 0.0),
        cap_len_frac=0.25, ring_angle_offset=-math.pi * 0.5,
    )
    # Muscular rocky shoulder caps bridging torso into arms
    mb.add_sphere(
        "shoulder_r", "slate_rock",
        center=(-0.215, -0.010, 0.618), radius=0.108,
        segs=8, rings=4, rect=atlas["shoulder_r"], scale_xyz=(1.05, 0.96, 0.98),
    )
    mb.add_sphere(
        "shoulder_l", "slate_rock",
        center=(+0.215, +0.002, 0.618), radius=0.105,
        segs=8, rings=4, rect=atlas["shoulder_l"], scale_xyz=(1.05, 0.96, 0.98),
    )

    # Twin teal-denim suspender straps curving cleanly over the shoulders from front bib to back!
    mb.add_loft_tube(
        "strap_r", "denim_strap",
        points=[
            (-0.105, -0.198, 0.525),
            (-0.128, -0.172, 0.618),
            (-0.135, -0.045, 0.710),
            (-0.115, +0.135, 0.650),
            (-0.088, +0.185, 0.485),
        ],
        radii_xy=[(0.026, 0.012)] * 5,
        segs=6, rect=atlas["strap_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "strap_l", "denim_strap",
        points=[
            (+0.105, -0.198, 0.525),
            (+0.128, -0.172, 0.618),
            (+0.135, -0.045, 0.710),
            (+0.115, +0.135, 0.650),
            (+0.088, +0.185, 0.485),
        ],
        radii_xy=[(0.026, 0.012)] * 5,
        segs=6, rect=atlas["strap_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.30,
    )
    # Chunky brass suspender buckles on front chest!
    mb.add_box("buckle_r", "brass_buckle", (-0.114, -0.196, 0.578), (0.056, 0.028, 0.042), atlas["buckle_r"], rot_euler=(math.radians(16.0), 0.0, math.radians(-14.0)))
    mb.add_box("buckle_l", "brass_buckle", (+0.114, -0.196, 0.578), (0.056, 0.028, 0.042), atlas["buckle_l"], rot_euler=(math.radians(16.0), 0.0, math.radians(+14.0)))

    # -----------------------------------------------------------------------
    # 3. BRIGHT RED MINER'S BANDANA NECKERCHIEF (Collar + Knot + 2 Drooping Tails!)
    # -----------------------------------------------------------------------
    mb.add_torus(
        "bandana_ring", "red_bandana",
        center=(0.0, -0.042, 0.654), major_r=0.148, minor_r=0.036,
        segs_u=12, segs_v=4, rect=atlas["bandana_ring"],
        scale_xyz=(1.06, 1.05, 1.04), rot_euler=(math.radians(22.0), 0.0, 0.0),
    )
    mb.add_sphere(
        "bandana_knot", "red_bandana",
        center=(+0.008, -0.192, 0.606), radius=0.040,
        segs=7, rings=4, rect=atlas["bandana_knot"], scale_xyz=(1.08, 0.85, 1.05),
    )
    mb.add_loft_tube(
        "bandana_tail_l", "red_bandana",
        points=[
            (+0.012, -0.196, 0.600),
            (+0.038, -0.214, 0.542),
            (+0.056, -0.220, 0.486),
        ],
        radii_xy=[(0.025, 0.012), (0.032, 0.011), (0.008, 0.005)],
        segs=5, rect=atlas["bandana_tail_l"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "bandana_tail_r", "red_bandana",
        points=[
            (-0.002, -0.196, 0.600),
            (-0.026, -0.214, 0.538),
            (-0.034, -0.218, 0.480),
        ],
        radii_xy=[(0.025, 0.012), (0.030, 0.011), (0.008, 0.005)],
        segs=5, rect=atlas["bandana_tail_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.35,
    )

    # -----------------------------------------------------------------------
    # 4. CYCLOPS ROCK-GOLEM HEAD, PALE-GRANITE FACEPLATE & BLAZING GOLDEN EYE!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "head_skull", "slate_rock",
        center=(0.0, -0.020, 0.768), radius=0.132,
        segs=10, rings=5, rect=atlas["head_skull"],
        scale_xyz=(1.08, 1.12, 1.02),
    )
    mb.add_sphere(
        "face_plate", "granite_face",
        center=(0.0, -0.068, 0.752), radius=0.118,
        segs=12, rings=5, rect=atlas["face_plate"],
        scale_xyz=(1.10, 0.96, 0.96), rot_euler=(math.radians(-6.0), 0.0, 0.0),
    )
    mb.add_torus(
        "eye_bezel", "slate_rock",
        center=(0.0, -0.165, 0.800), major_r=0.044, minor_r=0.012,
        segs_u=10, segs_v=4, rect=atlas["eye_bezel"],
        rot_euler=(math.radians(74.0), 0.0, 0.0),
    )
    mb.add_sphere(
        "cyclops_eye", "golden_eye",
        center=(0.0, -0.172, 0.802), radius=0.040,
        segs=10, rings=5, rect=atlas["cyclops_eye"],
        scale_xyz=(1.00, 0.65, 1.00), rot_euler=(math.radians(-16.0), 0.0, 0.0),
    )

    # -----------------------------------------------------------------------
    # 5. BURLY MUSCULAR SLATE-BLUE ARMS & EXPRESSIVE HANDS
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "arm_r_upper", "slate_rock",
        points=[
            (-0.220, -0.015, 0.605),
            (-0.278, -0.055, 0.515),
            (-0.285, -0.108, 0.455),
        ],
        radii_xy=[(0.088, 0.086), (0.086, 0.082), (0.072, 0.070)],
        segs=8, rect=atlas["arm_r_upper"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.38,
    )
    mb.add_loft_tube(
        "arm_r_fore", "slate_rock",
        points=[
            (-0.276, -0.105, 0.455),
            (-0.215, -0.185, 0.470),
            (-0.135, -0.222, 0.512),
        ],
        radii_xy=[(0.074, 0.070), (0.072, 0.068), (0.058, 0.056)],
        segs=8, rect=atlas["arm_r_fore"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.38,
    )
    mb.add_sphere(
        "hand_r", "slate_rock",
        center=(-0.115, -0.230, 0.525), radius=0.062,
        segs=8, rings=4, rect=atlas["hand_r"], scale_xyz=(1.05, 0.90, 1.05),
    )
    mb.add_loft_tube(
        "thumb_r", "slate_rock",
        points=[(-0.108, -0.232, 0.548), (-0.075, -0.222, 0.592)],
        radii_xy=[(0.025, 0.024), (0.020, 0.020)],
        segs=6, rect=atlas["thumb_r"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45,
    )

    mb.add_loft_tube(
        "arm_l_upper", "slate_rock",
        points=[
            (+0.218, +0.002, 0.605),
            (+0.295, -0.028, 0.558),
            (+0.338, -0.048, 0.578),
        ],
        radii_xy=[(0.086, 0.084), (0.080, 0.078), (0.068, 0.068)],
        segs=8, rect=atlas["arm_l_upper"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.38,
    )
    mb.add_loft_tube(
        "arm_l_fore", "slate_rock",
        points=[
            (+0.332, -0.046, 0.578),
            (+0.328, -0.042, 0.648),
            (+0.305, -0.032, 0.718),
        ],
        radii_xy=[(0.070, 0.068), (0.068, 0.066), (0.056, 0.056)],
        segs=8, rect=atlas["arm_l_fore"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.38,
    )
    mb.add_sphere(
        "hand_l_fist", "slate_rock",
        center=(+0.295, -0.028, 0.745), radius=0.062,
        segs=8, rings=4, rect=atlas["hand_l_fist"], scale_xyz=(1.08, 1.05, 1.02),
    )
    mb.add_loft_tube(
        "hand_l_fingers", "slate_rock",
        points=[(+0.256, -0.068, 0.752), (+0.296, -0.075, 0.768), (+0.335, -0.066, 0.750)],
        radii_xy=[(0.028, 0.028), (0.034, 0.032), (0.028, 0.028)],
        segs=6, rect=atlas["hand_l_fingers"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45,
    )

    # -----------------------------------------------------------------------
    # 6. HEAVY FORGED-STEEL PICKAXE SLUNG ACROSS SHOULDERS!
    # -----------------------------------------------------------------------
    pick_l = Vector((+0.422, -0.026, 0.742))
    pick_r = Vector((-0.348, +0.012, 0.718))
    mb.add_loft_tube(
        "pick_handle", "hickory_wood",
        points=[
            tuple(pick_r),
            tuple(pick_r.lerp(pick_l, 0.50)),
            tuple(pick_l),
        ],
        radii_xy=[(0.028, 0.028), (0.025, 0.025), (0.028, 0.028)],
        segs=8, rect=atlas["pick_handle"], up_hint=(0.0, 0.0, 1.0), cap_len_frac=0.28,
    )
    mb.add_box(
        "pick_collar", "steel_metal",
        center=(-0.332, +0.012, 0.718), size_xyz=(0.072, 0.078, 0.094),
        rect=atlas["pick_collar"], rot_euler=(0.0, math.radians(-8.0), math.radians(-6.0)),
    )
    mb.add_loft_tube(
        "pick_blade_up", "steel_metal",
        points=[
            (-0.332, +0.010, 0.748),
            (-0.355, -0.005, 0.845),
            (-0.402, -0.032, 0.945),
            (-0.432, -0.048, 0.985),
        ],
        radii_xy=[(0.038, 0.030), (0.030, 0.023), (0.018, 0.014), (0.005, 0.005)],
        segs=4, rect=atlas["pick_blade_up"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45, smooth=False,
    )
    mb.add_loft_tube(
        "pick_blade_dn", "steel_metal",
        points=[
            (-0.332, +0.012, 0.688),
            (-0.352, -0.002, 0.585),
            (-0.388, -0.024, 0.488),
            (-0.408, -0.036, 0.445),
        ],
        radii_xy=[(0.038, 0.030), (0.030, 0.023), (0.019, 0.014), (0.005, 0.005)],
        segs=4, rect=atlas["pick_blade_dn"], up_hint=(0.0, -1.0, 0.0), cap_len_frac=0.45, smooth=False,
    )

    # -----------------------------------------------------------------------
    # 7. VIBRANT FACETED AMETHYST-PURPLE CRYSTAL RIDGE ERUPTING DOWN HIS SPINE!
    # -----------------------------------------------------------------------
    # Rocky slate-blue spine base pad anchoring all 9 crystal spires cleanly to the hunched back
    mb.add_loft_tube(
        "back_spine_pad", "slate_rock",
        points=[
            (0.0, +0.165, 0.365),
            (0.0, +0.195, 0.560),
            (0.0, +0.125, 0.765),
        ],
        radii_xy=[(0.075, 0.068), (0.095, 0.080), (0.088, 0.078)],
        segs=7, rect=atlas["back_spine_pad"], up_hint=(0.0, +1.0, 0.0), cap_len_frac=0.30,
    )

    # 9 bold, faceted hexagonal/pentagonal glowing amethyst spires crowning his head & back!
    # Top spire reaches Z ≈ 1.00!
    crystal_specs = [
        # (idx, base_pt, tip_dir, length, radius, sides)
        (0, (-0.012, +0.048, 0.845), (-0.18, +0.42, +0.89), 0.165, 0.056, 6),  # Tall hero crown amethyst!
        (1, (+0.032, +0.095, 0.800), (+0.26, +0.58, +0.77), 0.145, 0.050, 6),  # Secondary upper right spire
        (2, (-0.048, +0.125, 0.755), (-0.32, +0.68, +0.66), 0.155, 0.054, 6),  # Big left upper-back cluster
        (3, (+0.018, +0.165, 0.690), (+0.14, +0.80, +0.58), 0.148, 0.050, 5),  # Mid-upper spine crystal
        (4, (-0.042, +0.185, 0.615), (-0.28, +0.88, +0.38), 0.142, 0.048, 6),  # Mid-back left spire
        (5, (+0.036, +0.192, 0.555), (+0.24, +0.92, +0.30), 0.138, 0.046, 5),  # Mid-back right spire
        (6, (-0.025, +0.192, 0.485), (-0.18, +0.96, +0.18), 0.132, 0.044, 6),  # Lower-mid spine crystal
        (7, (+0.028, +0.182, 0.415), (+0.20, +0.96, +0.05), 0.120, 0.040, 5),  # Lower right spire
        (8, (-0.012, +0.168, 0.355), (-0.10, +0.95, -0.18), 0.105, 0.036, 5),  # Bottom tail crystal!
    ]
    for ci, bpt, tdir, clen, crad, csides in crystal_specs:
        mb.add_crystal_spire(
            f"crystal_{ci}", "amethyst_gem",
            base_pt=bpt, tip_dir=tdir, length=clen, radius=crad,
            sides=csides, rect=atlas[f"crystal_{ci}"], aspect_y=0.86,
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
    albedo = np.full((H, W, 3), np.array([0.28, 0.34, 0.44], dtype=np.float32))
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
        seed = 49800 + idx * 83
        role = rect.role

        if role == "slate_rock":
            # Deep weathered slate-blue mineral skin matching deepvein_kol.jpg!
            n_c = fbm_2d(ch, cw, 6, seed, octaves=3)
            n_f = fbm_2d(ch, cw, 22, seed + 19, octaves=3)
            dm = 0.72 if rect.meta.get("dark") else 1.0
            c_hi = np.array([0.39, 0.44, 0.56], dtype=np.float32) * dm
            c_lo = np.array([0.20, 0.23, 0.32], dtype=np.float32) * dm
            t_r = np.clip(0.55 * n_c + 0.45 * n_f, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_r[..., None]) + c_hi[None, None, :] * t_r[..., None]
            crack = np.exp(-(((n_c - 0.48) / 0.025) ** 2))
            col *= (1.0 - 0.36 * crack[..., None])
            ao = np.clip(0.84 + 0.16 * lv - 0.25 * crack, 0.48, 1.0)
            rough = np.clip(0.74 + 0.16 * (1.0 - n_f), 0.62, 0.92)
            metal = np.full((ch, cw), 0.06, dtype=np.float32)
            nrm = height_to_normal(0.55 * n_c + 0.45 * n_f - 0.55 * crack, strength=2.6)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "granite_face":
            n_c = fbm_2d(ch, cw, 6, seed, octaves=3)
            n_f = fbm_2d(ch, cw, 24, seed + 31, octaves=2)
            c_hi = np.array([0.74, 0.70, 0.64], dtype=np.float32)
            c_lo = np.array([0.48, 0.44, 0.40], dtype=np.float32)
            t_g = np.clip(0.55 * n_c + 0.45 * n_f, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_g[..., None]) + c_hi[None, None, :] * t_g[..., None]
            h_map = 0.55 * n_c + 0.45 * n_f

            if rect.meta.get("smile"):
                dx = (lu - 0.50) / 0.185
                zig = 0.040 * np.abs(np.mod(dx * 2.2 + 1.0, 2.0) - 1.0) - 0.020
                smile_c = 0.455 + 0.035 * (dx * dx) + zig
                in_jaw = (np.abs(dx) < 1.02) & (np.abs(lv - smile_c) < 0.019)
                jaw_bevel = (np.abs(dx) < 1.08) & (np.abs(lv - smile_c) < 0.032)
                col = np.where(jaw_bevel[..., None], col * 0.65, col)
                col = np.where(in_jaw[..., None], np.array([0.07, 0.06, 0.07], dtype=np.float32)[None, None, :], col)
                h_map = np.where(in_jaw, h_map - 1.4, h_map)

            ao = np.clip(0.84 + 0.16 * lv, 0.65, 1.0)
            rough = np.clip(0.78 + 0.14 * (1.0 - n_f), 0.66, 0.94)
            metal = np.full((ch, cw), 0.04, dtype=np.float32)
            nrm = height_to_normal(h_map, strength=2.6)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role in ("overalls_torso", "denim_leg", "denim_strap"):
            n_d = fbm_2d(ch, cw, 7, seed, octaves=3)
            twill = 0.5 + 0.5 * np.sin((lu * 54.0 + lv * 54.0) * 2.0 * math.pi)
            c_den_hi = np.array([0.28, 0.48, 0.52], dtype=np.float32)
            c_den_lo = np.array([0.14, 0.28, 0.33], dtype=np.float32)
            t_d = np.clip(0.55 * n_d + 0.45 * twill, 0.0, 1.0)
            col = c_den_lo[None, None, :] * (1.0 - t_d[..., None]) + c_den_hi[None, None, :] * t_d[..., None]
            h_map = 0.45 * twill + 0.55 * n_d
            dust = np.clip((0.36 - lv) / 0.36, 0.0, 1.0) * 0.30 * n_d
            col = col * (1.0 - dust[..., None]) + np.array([0.52, 0.46, 0.36])[None, None, :] * dust[..., None]

            if role == "overalls_torso":
                in_bib = (np.abs(lu - 0.50) < 0.18) & (lv <= 0.77)
                is_bare = (lv > 0.61) & (~in_bib)
                n_sk = fbm_2d(ch, cw, 12, seed + 55, octaves=3)
                skin_c = np.array([0.21, 0.24, 0.34])[None, None, :] * (1.0 - n_sk[..., None]) + np.array([0.38, 0.43, 0.55])[None, None, :] * n_sk[..., None]
                col = np.where(is_bare[..., None], skin_c, col)

                # Front overalls bib pocket + golden stitched outline
                p_edge = (
                    ((np.abs(lu - 0.39) < 0.008) | (np.abs(lu - 0.61) < 0.008)) & (lv >= 0.42) & (lv <= 0.58)
                ) | (
                    ((np.abs(lv - 0.42) < 0.008) | (np.abs(lv - 0.58) < 0.008)) & (lu >= 0.39) & (lu <= 0.61)
                )
                col = np.where(p_edge[..., None], np.array([0.74, 0.62, 0.34], dtype=np.float32)[None, None, :], col)
                h_map = np.where(p_edge, h_map + 0.45, h_map)

            if rect.meta.get("patch"):
                in_patch = (np.abs(lu - 0.50) < 0.145) & (np.abs(lv - 0.42) < 0.165)
                patch_border = (
                    (np.abs(lu - 0.50) < 0.160) & (np.abs(lv - 0.42) < 0.180) & (~in_patch)
                )
                n_b = fbm_2d(ch, cw, 16, seed + 91, octaves=2)
                burlap_c = np.array([0.68, 0.56, 0.38])[None, None, :] * (0.86 + 0.24 * n_b[..., None])
                stitch = patch_border & ((np.sin(lu * 72.0) > 0.2) | (np.sin(lv * 72.0) > 0.2))
                col = np.where(in_patch[..., None], burlap_c, col)
                col = np.where(stitch[..., None], np.array([0.24, 0.18, 0.12], dtype=np.float32)[None, None, :], col)
                h_map = np.where(in_patch, h_map + 0.40, h_map)

            ao = np.clip(0.80 + 0.20 * lv, 0.62, 1.0)
            rough = np.clip(0.86 + 0.08 * (1.0 - twill), 0.78, 0.96)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(h_map, strength=2.2)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "red_bandana":
            n_f = fbm_2d(ch, cw, 14, seed, octaves=3)
            fold = 0.5 + 0.5 * np.sin((lu * 8.0 + lv * 4.0 + n_f) * 2.0 * math.pi)
            c_hi = np.array([0.84, 0.16, 0.13], dtype=np.float32)
            c_lo = np.array([0.52, 0.07, 0.06], dtype=np.float32)
            t_b = np.clip(0.55 * fold + 0.45 * n_f, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_b[..., None]) + c_hi[None, None, :] * t_b[..., None]
            ao = np.clip(0.76 + 0.24 * fold, 0.55, 1.0)
            rough = np.full((ch, cw), 0.85, dtype=np.float32)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(0.65 * fold + 0.35 * n_f, strength=2.4)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "brass_buckle":
            n_b = fbm_2d(ch, cw, 10, seed, octaves=2)
            col = np.array([0.78, 0.65, 0.32])[None, None, :] * (0.85 + 0.25 * n_b[..., None])
            ao = np.full((ch, cw), 0.92, dtype=np.float32)
            rough = np.full((ch, cw), 0.36, dtype=np.float32)
            metal = np.full((ch, cw), 0.86, dtype=np.float32)
            nrm = height_to_normal(n_b, strength=1.2)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "leather_boot":
            n_l = fbm_2d(ch, cw, 14, seed, octaves=3)
            c_hi = np.array([0.22, 0.19, 0.17], dtype=np.float32)
            c_lo = np.array([0.09, 0.08, 0.07], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_l[..., None]) + c_hi[None, None, :] * n_l[..., None]
            lug = (lv < 0.24).astype(np.float32) * (0.5 + 0.5 * np.sin(lu * 18.0 * 2.0 * math.pi))
            col *= (1.0 - 0.25 * lug[..., None])
            ao = np.clip(0.75 + 0.25 * lv, 0.55, 1.0)
            rough = np.clip(0.55 + 0.25 * (1.0 - n_l), 0.42, 0.86)
            metal = np.full((ch, cw), 0.08, dtype=np.float32)
            nrm = height_to_normal(0.60 * n_l + 0.40 * lug, strength=2.4)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "steel_metal":
            n_s = fbm_2d(ch, cw, 14, seed, octaves=3)
            scratch = 0.5 + 0.5 * np.sin((lu * 24.0 + 3.0 * n_s) * 2.0 * math.pi)
            dm = 0.65 if rect.meta.get("dark") else 1.0
            c_hi = np.array([0.74, 0.72, 0.70], dtype=np.float32) * dm
            c_lo = np.array([0.40, 0.38, 0.37], dtype=np.float32) * dm
            t_s = np.clip(0.60 * n_s + 0.40 * scratch, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_s[..., None]) + c_hi[None, None, :] * t_s[..., None]
            ao = np.clip(0.84 + 0.16 * lv, 0.62, 1.0)
            rough = np.clip(0.30 + 0.24 * (1.0 - n_s), 0.22, 0.62)
            metal = np.full((ch, cw), 0.88, dtype=np.float32)
            nrm = height_to_normal(0.55 * n_s + 0.45 * scratch, strength=2.0)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "hickory_wood":
            n_w = fbm_2d(ch, cw, 8, seed, octaves=3)
            grain = 0.5 + 0.5 * np.sin((lv * 26.0 + 2.5 * n_w) * 2.0 * math.pi)
            c_hi = np.array([0.70, 0.55, 0.36], dtype=np.float32)
            c_lo = np.array([0.44, 0.32, 0.19], dtype=np.float32)
            t_w = np.clip(0.55 * grain + 0.45 * n_w, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - t_w[..., None]) + c_hi[None, None, :] * t_w[..., None]
            ao = np.full((ch, cw), 0.90, dtype=np.float32)
            rough = np.clip(0.68 + 0.14 * (1.0 - grain), 0.58, 0.86)
            metal = np.zeros((ch, cw), dtype=np.float32)
            nrm = height_to_normal(0.65 * grain + 0.35 * n_w, strength=2.2)
            em = np.zeros((ch, cw, 3), dtype=np.float32)

        elif role == "golden_eye":
            # Rich fiery golden-amber cyclops headlamp-eye with warm amber iris rim & incandescent core!
            d = np.sqrt((lu - 0.50) ** 2 + (lv - 0.50) ** 2) * 2.0
            core = np.clip(1.0 - d * 1.05, 0.0, 1.0) ** 1.4
            c_rim = np.array([0.92, 0.38, 0.00], dtype=np.float32)
            c_mid = np.array([1.00, 0.72, 0.04], dtype=np.float32)
            c_hot = np.array([1.00, 0.98, 0.58], dtype=np.float32)
            t1 = np.clip(core * 2.0, 0.0, 1.0)
            t2 = np.clip((core - 0.5) * 2.0, 0.0, 1.0)
            col = c_rim[None, None, :] * (1.0 - t1[..., None]) + c_mid[None, None, :] * t1[..., None]
            col = col * (1.0 - t2[..., None]) + c_hot[None, None, :] * t2[..., None]
            ao = np.ones((ch, cw), dtype=np.float32)
            rough = np.full((ch, cw), 0.14, dtype=np.float32)
            metal = np.full((ch, cw), 0.10, dtype=np.float32)
            nrm = np.full((ch, cw, 3), np.array([0.5, 0.5, 1.0], dtype=np.float32))
            em = np.clip(col * 1.0, 0.0, 1.0)

        elif role == "amethyst_gem":
            # Rich royal amethyst-purple crystal facets with bright magenta-violet tips & subtle inner crystalline glow!
            n_g = fbm_2d(ch, cw, 8, seed, octaves=3)
            facet = 0.5 + 0.5 * np.cos(lu * 6.0 * 2.0 * math.pi)
            c_base = np.array([0.34, 0.06, 0.48], dtype=np.float32)
            c_mid  = np.array([0.62, 0.14, 0.84], dtype=np.float32)
            c_tip  = np.array([0.88, 0.44, 1.00], dtype=np.float32)
            t_v = np.clip(lv * 0.72 + 0.28 * facet, 0.0, 1.0)
            col = c_base[None, None, :] * (1.0 - t_v[..., None]) + c_mid[None, None, :] * t_v[..., None]
            tip_m = np.clip((lv - 0.62) / 0.38, 0.0, 1.0)
            col = col * (1.0 - 0.65 * tip_m[..., None]) + c_tip[None, None, :] * (0.65 * tip_m[..., None])
            # Internal crystal fracture sparkle lines
            spark = np.exp(-(((n_g - 0.50) / 0.03) ** 2))
            col = col * (1.0 - 0.35 * spark[..., None]) + np.array([0.96, 0.74, 1.0])[None, None, :] * (0.35 * spark[..., None])

            ao = np.clip(0.84 + 0.16 * lv, 0.68, 1.0)
            rough = np.clip(0.14 + 0.10 * (1.0 - facet), 0.10, 0.30)
            metal = np.full((ch, cw), 0.14, dtype=np.float32)
            nrm = height_to_normal(0.50 * n_g + 0.50 * spark, strength=1.6)
            # Subtle jewel-like inner amethyst glow (much softer than golden headlamp eye!)
            em = np.array([0.46, 0.08, 0.68], dtype=np.float32)[None, None, :] * (0.28 + 0.24 * tip_m[..., None])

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
# Single OPAQUE PBR Material Builder (`M_DeepveinKol`)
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
    bsdf.inputs["Emission Strength"].default_value = 1.65  # Blazing golden headlamp eye + subtle amethyst luster!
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="deepvein_kol_proof_"))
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

        # Matched 3/4 Front-Left matching deepvein_kol.jpg (showing pickaxe, amethyst ridge, eye, red bandana & knee patch!)
        im_3q = render_view("matched_3q", (-0.65, -1.68, 0.56), (0.0, 0.0, 0.48), lens=50.0)
        # Front (-Y) straight-on hero silhouette!
        im_front = render_view("front", (0.0, -1.82, 0.54), (0.0, 0.0, 0.48), lens=50.0)
        # Side/Back 3/4 showcasing blazing faceted amethyst crystal spine, crossed overall straps & pickaxe!
        im_back_3q = render_view("side_back", (-1.18, 1.42, 0.64), (0.0, 0.0, 0.48), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 5,562t | RIGHT: New) at max_m = 0.604m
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

        SHELF_Z = 0.62
        SHELF_SCALE = ORIG_MAX_M  # exact 0.604m world scale!
        X_SEP = 0.36
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.5, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.82), (2.5, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.48, SHELF_Z + 0.39), (2.5, 0.05, 0.86), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.30))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.30), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 16, 36), outline=(186, 78, 242))
                draw.text((x0 + 7, y0 + 3), txt, fill=(250, 242, 254), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (deepvein_kol.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4 (Amethyst)", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (20, 14, 26))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(32, 18, 42))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(186, 78, 242), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(252, 244, 254),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(224, 200, 238),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (134, 42, 186), 1),
            ("GRAYSCALE (Rec.709)", (60, 56, 66), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 254, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 22, 48))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 252), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(154, 68, 204), width=1)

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

    print(f"[1/6] Building {MODEL_ID} rock-golem cyclops miner & amethyst ridge mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_deepvein_kol_mesh()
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
