#!/usr/bin/env python3
"""
Build script for `gutterwick` (Gutterwick — Gallery #183, marionettes, scenery/attic.glb).

Replaces the 2,699-tri faceted attic.glb asset with a crisp, faithful, deeply expressive
single-draw-call OPAQUE PBR low-poly sculpt (~2,050–2,350 tris, ~15–22% lighter than raw!)
preserving Gutterwick's unmistakable eavesdropping marionette anatomy from `casting/refs/gutterwick.jpg`:
- Giant cupped parabolic listening ear on viewer-right (+X) with raised striped fingerless-gloved hand cupped behind it
- Long corrugated ringed elephantine proboscis trunk drooping from his wrinkled brow
- Big heavy-lidded pale yellow-cream eyes glancing sideways toward his giant ear & toothy little mouth
- Scrawny hunched ribby torso, single diagonal overall strap with gleaming brass buckle
- Tattered charcoal-brown Victorian knee-overalls with stitched ochre & rust-terracotta patches
- Dynamic tiptoeing/sneaking stride with planted forward boot grounded flat on Z=0.0

Exact GLB contract:
- Root node named "gutterwick"
- extras: {"model": "gutterwick", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
- 1 scene, 1 node, 1 mesh, 1 OPAQUE PBR material ("M_Gutterwick")
- 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive) with 6px UV gutter dilation
- Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
- Passes check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12 PASS)
"""

from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gutterwick"
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "gutterwick.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gutterwick.jpg"
ORIG_PACK_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
VENDOR_MESH_JS = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")

MODEL_ID = "gutterwick"
DISPLAY_NAME = "Gutterwick"
GALLERY_NUM = 183
DEPARTMENT = "Marionettes"
MAT_NAME = "M_Gutterwick"
ORIG_TRIS = 2699
ORIG_DIMS = [0.6358, 0.6546, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# UV Atlas Rectangle
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class AtlasRect:
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        uu = min(max(u, 0.0), 1.0)
        vv = min(max(v, 0.0), 1.0)
        return (
            self.u0 + uu * (self.u1 - self.u0),
            self.v0 + vv * (self.v1 - self.v0),
        )


def _signed_volume(verts: list[Vector], tris: list[tuple[int, int, int]]) -> float:
    vol = 0.0
    for i0, i1, i2 in tris:
        v0, v1, v2 = verts[i0], verts[i1], verts[i2]
        vol += v0.dot(v1.cross(v2))
    return vol / 6.0


def _ensure_outward(verts: list[Vector], tris: list[tuple[int, int, int]], uvs: list[tuple]) -> tuple[list, list, float]:
    vol = _signed_volume(verts, tris)
    if vol < 0.0:
        tris = [(a, c, b) for (a, b, c) in tris]
        uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
        vol = -vol
    return tris, uvs, vol


# ---------------------------------------------------------------------------
# Parametric Mesh Builder (Watertight Closed Shells, Consistent Outward Winding)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self) -> None:
        self.verts: list[Vector] = []
        self.tris: list[tuple[int, int, int]] = []
        self.uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.smooth_flags: list[bool] = []
        self.shells: list[dict] = []

    def _add_shell(
        self,
        name: str,
        role: str,
        verts: list[Vector],
        tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: bool | list[bool] = True,
    ) -> None:
        tris, local_uvs, vol = _ensure_outward(verts, tris, local_uvs)
        base = len(self.verts)
        self.verts.extend(verts)
        for idx, (a, b, c) in enumerate(tris):
            self.tris.append((base + a, base + b, base + c))
            ua, ub, uc = local_uvs[idx]
            self.uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            sf = smooth_flags[idx] if isinstance(smooth_flags, list) else smooth_flags
            self.smooth_flags.append(sf)
        self.shells.append({
            "name": name,
            "role": role,
            "verts": len(verts),
            "tris": len(tris),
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
    ) -> None:
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector, u_norm: float, v_norm: float) -> Vector:
            lp = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                lp = deform_fn(lp, p, u_norm, v_norm)
            return c + (R @ lp)

        verts = [
            xform(Vector((0.0, 0.0, 1.0)), 0.5, 1.0),
            xform(Vector((0.0, 0.0, -1.0)), 0.5, 0.0),
        ]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            v_norm = 1.0 - r / rings
            row = []
            for s in range(segs):
                u_norm = s / segs
                theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp)), u_norm, v_norm))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))
        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_cupped_ear(
        self,
        name: str,
        role: str,
        center,
        rx: float,
        rz: float,
        depth: float,
        segs: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
    ) -> None:
        """
        Builds Gutterwick's iconic HUGE cupped listening ear (100% watertight manifold concave dish!):
        Local axes: X/Z = broad organic ear silhouette, -Y = concave listening bowl facing forward, +Y = convex back!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        # Stacked radial profiles from back-center pole -> outer rolled rim -> concave front bowl -> front inner pole!
        # (r_frac, y_offset, uv_v)
        prof = [
            (0.45, +depth * 0.92, 0.12),  # convex back shell mid
            (0.84, +depth * 0.58, 0.26),  # convex back outer
            (1.00, +depth * 0.05, 0.42),  # thick rolled ear helix outer edge
            (0.95, -depth * 0.36, 0.56),  # raised front rolled helix lip!
            (0.72, -depth * 0.10, 0.72),  # inner antihelix slope
            (0.36, +depth * 0.30, 0.86),  # deep recessed inner concha bowl!
        ]
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        # Back center pole (+Y)
        idx_back = len(verts)
        verts.append(c + R @ Vector((0.0, +depth * 1.05, 0.0)))

        for rf, y_off, _ in prof:
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * (s / segs)
                # Slightly wider top ear lobe & slightly tapered lower ear base!
                ct, st = math.cos(theta), math.sin(theta)
                lobe = 1.0 + 0.14 * st - 0.08 * math.cos(2.0 * theta)
                x = rx * rf * ct * lobe
                z = rz * rf * st * (1.0 + 0.08 * ct)
                # Slight forward cup wrap around edges
                y = y_off - 0.14 * depth * (rf * rf) * (0.4 + 0.6 * max(0.0, ct))
                row.append(len(verts))
                verts.append(c + R @ Vector((x, y, z)))
            ring_ids.append(row)

        # Front deep concha pole (clearly separated from back pole by >= 0.45 * depth -> zero self-crossing!)
        idx_front = len(verts)
        verts.append(c + R @ Vector((-rx * 0.12, +depth * 0.46, -rz * 0.10)))

        tris, uvs = [], []
        r0 = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_back, r0[s], r0[sn]))
            uvs.append(((um, 0.02), (u0, prof[0][2]), (u1, prof[0][2])))

        for r in range(len(ring_ids) - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = prof[r][2], prof[r + 1][2]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        rlast = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((rlast[s], idx_front, rlast[sn]))
            uvs.append(((u0, prof[-1][2]), (um, 0.98), (u1, prof[-1][2])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list[float],
        segs: int,
        rect: AtlasRect,
        scale_ab=(1.0, 1.0),
        smooth: bool = True,
        pointed_end: bool = False,
        ring_mod: list[float] | None = None,
        recessed_tip: bool = False,
    ) -> None:
        pts = [Vector(p) for p in points]
        n = len(pts)
        tangents = []
        for i in range(n):
            t = (pts[1] - pts[0]) if i == 0 else ((pts[-1] - pts[-2]) if i == n - 1 else (pts[i + 1] - pts[i - 1]))
            tangents.append(t.normalized())

        ref = Vector((0.0, 1.0, 0.0)) if abs(tangents[0].y) < 0.85 else Vector((1.0, 0.0, 0.0))
        normal = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
        normals = [normal]
        for i in range(1, n):
            prev_t, cur_t = tangents[i - 1], tangents[i]
            axis = prev_t.cross(cur_t)
            if axis.length > 1e-6:
                rot = Matrix.Rotation(prev_t.angle(cur_t), 3, axis.normalized())
                normal = (rot @ normal).normalized()
            normal = (normal - cur_t * normal.dot(cur_t)).normalized()
            normals.append(normal)

        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        idx_start = len(verts)
        verts.append(pts[0] - tangents[0] * (radii[0] * 0.25))

        sa, sb = scale_ab
        for i in range(n):
            t_v = tangents[i]
            n_v = normals[i]
            b_v = t_v.cross(n_v).normalized()
            rm = ring_mod[i] if ring_mod is not None else 1.0
            row = []
            for s in range(segs):
                ang = 2.0 * math.pi * s / segs
                p = pts[i] + n_v * (radii[i] * sa * rm * math.cos(ang)) + b_v * (radii[i] * sb * rm * math.sin(ang))
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        if recessed_tip:
            # Add inner rim ring & recessed nostril cup pole (watertight, zero crossings!)
            t_end = tangents[-1]
            n_end = normals[-1]
            b_end = t_end.cross(n_end).normalized()
            in_row = []
            for s in range(segs):
                ang = 2.0 * math.pi * s / segs
                p = pts[-1] + t_end * (radii[-1] * 0.14) + n_end * (radii[-1] * sa * 0.56 * math.cos(ang)) + b_end * (radii[-1] * sb * 0.56 * math.sin(ang))
                in_row.append(len(verts))
                verts.append(p)
            ring_ids.append(in_row)
            idx_end = len(verts)
            verts.append(pts[-1] - t_end * (radii[-1] * 0.55))
        else:
            idx_end = len(verts)
            ext = radii[-1] * (1.25 if pointed_end else 0.25)
            verts.append(pts[-1] + tangents[-1] * ext)

        tris, uvs, smooths = [], [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_start, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, 0.08), (u0, 0.08)))
            smooths.append(smooth)

        n_r = len(ring_ids)
        for i in range(n_r - 1):
            ra, rb = ring_ids[i], ring_ids[i + 1]
            va = 0.08 + 0.82 * (i / max(1, n_r - 1))
            vb = 0.08 + 0.82 * ((i + 1) / max(1, n_r - 1))
            is_s = smooth and not (recessed_tip and i == n_r - 2)
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(is_s)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(is_s)

        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((ring_ids[-1][s], ring_ids[-1][sn], idx_end))
            uvs.append(((u0, 0.91), (u1, 0.91), (um, 0.98)))
            smooths.append(smooth and (not pointed_end) and (not recessed_tip))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_boot(
        self,
        name: str,
        role: str,
        center,
        length: float,
        width: float,
        height: float,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        flat_sole_z0: bool = False,
    ) -> None:
        """
        Chunky pointed-toe worn Victorian leather boot!
        When flat_sole_z0=True, clamps the bottom sole ring strictly to Z=0.0 with flat outward -Z cap winding!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        segs = 8
        # Boot 2D outline (X=width, Y=length with -Y = pointed front toe, +Y = rounded heel!)
        outline = [
            ( 0.00, +0.48),  # back heel
            (-0.42, +0.34),  # heel-left
            (-0.46, -0.05),  # mid-left
            (-0.34, -0.44),  # toe-left
            ( 0.00, -0.62),  # pointed front toe!
            (+0.34, -0.44),  # toe-right
            (+0.46, -0.05),  # mid-right
            (+0.42, +0.34),  # heel-right
        ]
        # 4 height rings from flat sole (z=0) -> mid-vamp -> ankle collar!
        # (z_frac, scale_x, scale_y, y_shift, uv_v)
        levels = [
            (0.00, 0.96, 0.98, 0.00, 0.08),  # flat sole bottom
            (0.28, 1.00, 1.00, 0.00, 0.34),  # lower leather welt
            (0.68, 0.80, 0.72, +0.12, 0.66), # instep slope
            (1.00, 0.56, 0.44, +0.22, 0.92), # ankle cuff
        ]
        verts: list[Vector] = []
        ring_ids: list[list[int]] = []

        p_bot = c + R @ Vector((0.0, -0.04 * length, 0.0))
        if flat_sole_z0:
            p_bot.z = 0.0
        idx_bot = len(verts)
        verts.append(p_bot)

        for zf, sx, sy, ysh, _ in levels:
            row = []
            for ox, oy in outline:
                lp = Vector((ox * width * sx, (oy * sy + ysh) * length, zf * height))
                wp = c + R @ lp
                if flat_sole_z0 and zf == 0.0:
                    wp.z = 0.0
                row.append(len(verts))
                verts.append(wp)
            ring_ids.append(row)

        p_top = c + R @ Vector((0.0, +0.22 * length, height * 1.06))
        idx_top = len(verts)
        verts.append(p_top)

        tris, uvs, smooths = [], [], []
        # Bottom sole cap (outward -Z normal, flat shaded!)
        r0 = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((idx_bot, r0[sn], r0[s]))
            uvs.append(((um, 0.02), (u1, levels[0][4]), (u0, levels[0][4])))
            smooths.append(False)

        for r in range(len(ring_ids) - 1):
            ra, rb = ring_ids[r], ring_ids[r + 1]
            va, vb = levels[r][4], levels[r + 1][4]
            is_s = (r >= 1)  # keep first ring above flat sole flat-shaded -> 0 opposing normals!
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                smooths.append(is_s)
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
                smooths.append(is_s)

        rlast = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((rlast[s], rlast[sn], idx_top))
            uvs.append(((u0, levels[-1][4]), (u1, levels[-1][4]), (um, 0.98)))
            smooths.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooths)

    def add_box(
        self,
        name: str,
        role: str,
        center,
        size_xyz,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
    ) -> None:
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        sq = [(+hx, +hy), (-hx, +hy), (-hx, -hy), (+hx, -hy)]
        verts = [c + R @ Vector((0, 0, -hz))]
        r0 = [len(verts) + i for i in range(4)]
        for x, y in sq:
            verts.append(c + R @ Vector((x, y, -hz)))
        r1 = [len(verts) + i for i in range(4)]
        for x, y in sq:
            verts.append(c + R @ Vector((x, y, +hz)))
        idx_top = len(verts)
        verts.append(c + R @ Vector((0, 0, +hz)))

        tris, uvs = [], []
        for s in range(4):
            sn = (s + 1) % 4
            u0, u1, um = s / 4.0, (s + 1) / 4.0, (s + 0.5) / 4.0
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((um, 0.04), (u1, 0.16), (u0, 0.16)))
            tris.append((r0[s], r0[sn], r1[sn]))
            uvs.append(((u0, 0.16), (u1, 0.16), (u1, 0.84)))
            tris.append((r0[s], r1[sn], r1[s]))
            uvs.append(((u0, 0.16), (u1, 0.84), (u0, 0.84)))
            tris.append((r1[s], r1[sn], idx_top))
            uvs.append(((u0, 0.84), (u1, 0.84), (um, 0.96)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# UV Atlas Layout (Zero Overlap, >= 14px Gutters for 6px Bleed)
# ---------------------------------------------------------------------------
def build_atlas_rects() -> dict[str, AtlasRect | list[AtlasRect]]:
    # Top row (v in [0.54, 0.99]):
    #   head (huge detailed gothic face), ear_giant (huge cupped ear), torso (ribby chest + overall bib)
    r_head = AtlasRect(0.010, 0.545, 0.345, 0.990)
    r_ear_g = AtlasRect(0.365, 0.545, 0.675, 0.990)
    r_torso = AtlasRect(0.695, 0.545, 0.990, 0.990)

    # Middle row (v in [0.27, 0.525]):
    #   trunk, 2 eyes, small ear, overall legs (leg_r_up, leg_r_cuff, leg_l_up, leg_l_lo), strap, buckle
    r_trunk = AtlasRect(0.010, 0.275, 0.175, 0.525)
    r_eye_l = AtlasRect(0.193, 0.410, 0.270, 0.525)
    r_eye_r = AtlasRect(0.193, 0.275, 0.270, 0.390)
    r_ear_s = AtlasRect(0.288, 0.410, 0.365, 0.525)
    r_strap = AtlasRect(0.288, 0.275, 0.365, 0.390)
    r_buckle = AtlasRect(0.383, 0.410, 0.460, 0.525)
    r_shin_r = AtlasRect(0.383, 0.275, 0.460, 0.390)

    r_leg_ru = AtlasRect(0.478, 0.275, 0.592, 0.525)
    r_leg_rc = AtlasRect(0.610, 0.275, 0.724, 0.525)
    r_leg_lu = AtlasRect(0.742, 0.275, 0.856, 0.525)
    r_leg_ll = AtlasRect(0.874, 0.275, 0.990, 0.525)

    # Bottom row (v in [0.01, 0.255]):
    #   2 boots, 4 arm tubes, 2 gloved palms, 8 bony fingers!
    r_boot_r = AtlasRect(0.010, 0.010, 0.140, 0.255)
    r_boot_l = AtlasRect(0.158, 0.010, 0.288, 0.255)

    r_arm_ru = AtlasRect(0.306, 0.140, 0.405, 0.255)
    r_arm_rl = AtlasRect(0.306, 0.010, 0.405, 0.122)
    r_arm_lu = AtlasRect(0.423, 0.140, 0.522, 0.255)
    r_arm_ll = AtlasRect(0.423, 0.010, 0.522, 0.122)

    r_palm_r = AtlasRect(0.540, 0.140, 0.650, 0.255)
    r_palm_l = AtlasRect(0.540, 0.010, 0.650, 0.122)

    # 8 fingers in 2x4 grid in u [0.668, 0.990], v [0.010, 0.255]
    finger_rects = []
    for row in range(2):
        fv0 = 0.010 + row * 0.130
        fv1 = fv0 + 0.112
        for col in range(4):
            fu0 = 0.668 + col * 0.082
            fu1 = fu0 + 0.066
            finger_rects.append(AtlasRect(fu0, fv0, fu1, fv1))

    return {
        "head": r_head, "ear_g": r_ear_g, "torso": r_torso,
        "trunk": r_trunk, "eye_l": r_eye_l, "eye_r": r_eye_r, "ear_s": r_ear_s,
        "strap": r_strap, "buckle": r_buckle, "shin_r": r_shin_r,
        "leg_ru": r_leg_ru, "leg_rc": r_leg_rc, "leg_lu": r_leg_lu, "leg_ll": r_leg_ll,
        "boot_r": r_boot_r, "boot_l": r_boot_l,
        "arm_ru": r_arm_ru, "arm_rl": r_arm_rl, "arm_lu": r_arm_lu, "arm_ll": r_arm_ll,
        "palm_r": r_palm_r, "palm_l": r_palm_l,
        "fingers": finger_rects,
    }


# ---------------------------------------------------------------------------
# Assemble Gutterwick Geometry (Exact Eavesdropping Marionette Anatomy!)
# ---------------------------------------------------------------------------
def build_geometry() -> MeshBuilder:
    mb = MeshBuilder()
    rects = build_atlas_rects()

    # -----------------------------------------------------------------------
    # 1. HUNCHED SCRAWNY RIBBY TORSO + PATCHED VICTORIAN OVERALLS BIB/PELVIS
    # -----------------------------------------------------------------------
    # Spine curves forward from pelvis (0.04, +0.02, 0.44) -> chest (0.00, -0.05, 0.65) -> hunched neck (-0.06, -0.10, 0.74)
    torso_pts = [
        Vector((+0.035, +0.045, 0.435)),  # pelvis bottom
        Vector((+0.025, +0.025, 0.515)),  # overall waist
        Vector((+0.005, -0.020, 0.605)),  # overall bib & ribs
        Vector((-0.020, -0.068, 0.685)),  # gaunt upper chest / shoulders
        Vector((-0.055, -0.105, 0.750)),  # hunched neck into head!
    ]
    torso_rads = [0.088, 0.082, 0.072, 0.062, 0.036]
    mb.add_tube(
        "torso", "torso_overalls", torso_pts, torso_rads,
        segs=12, rect=rects["torso"], scale_ab=(1.15, 0.90), smooth=True,
    )

    # Single diagonal overall strap over viewer-right (+X) shoulder + gleaming brass buckle on chest!
    strap_pts = [
        Vector((+0.028, -0.070, 0.575)),  # bib front-right
        Vector((+0.022, -0.092, 0.648)),  # chest front
        Vector((+0.030, -0.055, 0.722)),  # over shoulder
        Vector((+0.040, +0.018, 0.645)),  # back into torso
        Vector((+0.042, +0.048, 0.540)),  # overall back
    ]
    mb.add_tube(
        "strap", "overall_strap", strap_pts, [0.017, 0.018, 0.017, 0.016, 0.016],
        segs=6, rect=rects["strap"], scale_ab=(1.45, 0.45), smooth=False,
    )
    mb.add_box(
        "buckle", "brass_buckle",
        center=(+0.024, -0.095, 0.618), size_xyz=(0.042, 0.020, 0.044),
        rect=rects["buckle"], rot_euler=(0.30, 0.0, -0.15),
    )

    # -----------------------------------------------------------------------
    # 2. WRINKLED GOBLIN-URCHIN HEAD, BULGING EYES, RINGED TRUNK & GIANT LISTENING EAR!
    # -----------------------------------------------------------------------
    head_c = Vector((-0.078, -0.145, 0.798))
    head_rot = (0.14, 0.16, 0.22)  # eager forward-right eavesdropping tilt!

    def deform_head(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        # Gaunt narrow chin, wide brow, sunken cheeks!
        chin_taper = 0.64 + 0.44 * v_norm
        x = lp.x * chin_taper
        y = lp.y * (0.88 + 0.18 * v_norm)
        # Prominent brow ridge above eyes (-Y front)
        front = max(0.0, -p_unit.y)
        brow = math.exp(-((v_norm - 0.64) / 0.14) ** 2) * front
        y -= 0.018 * brow
        return Vector((x, y, lp.z))

    mb.add_sphere(
        "head", "urchin_head",
        center=head_c, radius=0.095, segs=14, rings=9,
        rect=rects["head"], scale_xyz=(1.08, 1.02, 1.06), rot_euler=head_rot,
        smooth=True, deform_fn=deform_head,
    )

    R_head = Euler(head_rot, "XYZ").to_matrix()

    # Big heavy-lidded pale yellow-cream eyes glancing sideways toward his giant ear!
    eye_r_c = head_c + R_head @ Vector((-0.056, -0.080, +0.015))  # viewer-left eye
    eye_l_c = head_c + R_head @ Vector((+0.036, -0.086, +0.022))  # viewer-right eye (closer to giant ear)
    mb.add_sphere("eye_r", "urchin_eye", eye_r_c, 0.030, 8, 5, rects["eye_r"], scale_xyz=(1.05, 0.78, 0.92), rot_euler=head_rot)
    mb.add_sphere("eye_l", "urchin_eye", eye_l_c, 0.034, 8, 5, rects["eye_l"], scale_xyz=(1.12, 0.80, 0.95), rot_euler=head_rot)

    # Tiny stubby right ear on viewer-left (-X) side of head!
    ear_s_c = head_c + R_head @ Vector((-0.096, +0.005, +0.010))
    mb.add_sphere("ear_small", "urchin_skin", ear_s_c, 0.026, 8, 5, rects["ear_s"], scale_xyz=(0.65, 0.75, 1.25), rot_euler=(0.0, -0.4, 0.2))

    # GIGANTIC CUPPED PARABOLIC LISTENING EAR ON VIEWER-RIGHT (+X) — anchored solidly into head!
    ear_g_c = head_c + R_head @ Vector((+0.126, +0.012, +0.072))
    mb.add_cupped_ear(
        "ear_giant", "giant_ear",
        center=ear_g_c, rx=0.118, rz=0.138, depth=0.050, segs=14,
        rect=rects["ear_g"], rot_euler=(0.10, -0.32, -0.38),
    )

    # LONG CORRUGATED RINGED ELEPHANTINE PROBOSCIS TRUNK DROOPING DOWN FROM BROW!
    trunk_pts = [
        head_c + R_head @ Vector((-0.008, -0.055, +0.008)),  # rooted deep inside head!
        head_c + R_head @ Vector((-0.012, -0.105, -0.025)),
        head_c + R_head @ Vector((-0.016, -0.132, -0.085)),
        head_c + R_head @ Vector((-0.018, -0.145, -0.148)),
        head_c + R_head @ Vector((-0.018, -0.150, -0.205)),
        head_c + R_head @ Vector((-0.018, -0.152, -0.252)),  # flared dark nostril tip!
    ]
    trunk_rads = [0.036, 0.030, 0.026, 0.025, 0.024, 0.027]
    trunk_mod = [1.00, 1.07, 0.94, 1.07, 0.94, 1.06]
    mb.add_tube(
        "trunk", "ringed_trunk", trunk_pts, trunk_rads,
        segs=8, rect=rects["trunk"], smooth=True, ring_mod=trunk_mod, recessed_tip=True,
    )

    # -----------------------------------------------------------------------
    # 3. SCRAWNY ARMS, STRIPED FINGERLESS KNIT GLOVES & 8 ARTICULATED FINGERS!
    # -----------------------------------------------------------------------
    f_idx = 0

    # --- Viewer-Left Arm (-X): Reaching stealthily downward-forward with crooked fingers ---
    sh_r = Vector((-0.058, -0.068, 0.692))   # anchored inside upper torso!
    el_r = Vector((-0.205, -0.085, 0.625))
    wr_r = Vector((-0.240, -0.168, 0.495))
    mb.add_tube("arm_r_up", "urchin_skin", [sh_r, (sh_r + el_r) * 0.5, el_r], [0.026, 0.020, 0.022], 7, rects["arm_ru"])
    mb.add_tube("arm_r_lo", "urchin_skin", [el_r + (sh_r - el_r).normalized() * 0.012, (el_r + wr_r) * 0.5, wr_r], [0.022, 0.019, 0.024], 7, rects["arm_rl"])

    # Striped fingerless knit mitt palm (viewer-left hand)
    palm_r_end = wr_r + Vector((-0.012, -0.028, -0.055))
    mb.add_tube("palm_r", "knit_glove", [wr_r + Vector((0.006, 0.012, 0.015)), (wr_r + palm_r_end) * 0.5, palm_r_end], [0.028, 0.030, 0.026], 7, rects["palm_r"], scale_ab=(1.25, 0.72))

    # 4 crooked clawing fingers on viewer-left hand!
    for f_off, f_tip in [
        (Vector((+0.024, -0.018, -0.012)), Vector((+0.058, -0.048, -0.046))),  # thumb
        (Vector((+0.008, -0.022, -0.022)), Vector((+0.022, -0.046, -0.086))),  # index
        (Vector((-0.008, -0.018, -0.022)), Vector((-0.006, -0.036, -0.092))),  # middle
        (Vector((-0.024, -0.008, -0.016)), Vector((-0.030, -0.018, -0.078))),  # ring
    ]:
        p0 = palm_r_end + Vector((0.0, 0.010, 0.016))
        p1 = palm_r_end + f_off
        p2 = palm_r_end + f_tip
        mb.add_tube(f"finger_r{f_idx}", "urchin_skin", [p0, p1, p2], [0.010, 0.0085, 0.0065], 5, rects["fingers"][f_idx], pointed_end=False)
        f_idx += 1

    # --- Viewer-Right Arm (+X): Bent sharply out & UP, cupping behind the outer rim of giant ear! ---
    sh_l = Vector((+0.042, -0.055, 0.688))   # anchored inside upper torso!
    el_l = Vector((+0.275, +0.008, 0.608))
    wr_l = Vector((+0.188, -0.032, 0.782))   # peeking visibly right behind the outer edge of giant ear!
    mb.add_tube("arm_l_up", "urchin_skin", [sh_l, (sh_l + el_l) * 0.5, el_l], [0.026, 0.020, 0.022], 7, rects["arm_lu"])
    mb.add_tube("arm_l_lo", "urchin_skin", [el_l + (sh_l - el_l).normalized() * 0.012, (el_l + wr_l) * 0.5, wr_l], [0.022, 0.019, 0.024], 7, rects["arm_ll"])

    # Striped fingerless knit mitt palm cupped cleanly right behind outer rim of giant ear!
    palm_l_end = wr_l + Vector((-0.012, +0.012, +0.068))
    mb.add_tube("palm_l", "knit_glove", [wr_l + Vector((0.010, -0.006, -0.015)), (wr_l + palm_l_end) * 0.5, palm_l_end], [0.027, 0.030, 0.026], 7, rects["palm_l"], scale_ab=(1.25, 0.70))

    # 4 splayed upright listening fingers fanning visibly behind the giant ear!
    for f_off, f_tip in [
        (Vector((-0.022, +0.005, +0.012)), Vector((-0.032, +0.010, +0.068))),
        (Vector((-0.004, +0.008, +0.022)), Vector((-0.006, +0.014, +0.092))),
        (Vector((+0.014, +0.008, +0.022)), Vector((+0.022, +0.014, +0.090))),
        (Vector((+0.030, +0.006, +0.014)), Vector((+0.048, +0.012, +0.072))),
    ]:
        p0 = palm_l_end + Vector((0.0, -0.008, -0.016))
        p1 = palm_l_end + f_off
        p2 = palm_l_end + f_tip
        mb.add_tube(f"finger_l{f_idx - 4}", "urchin_skin", [p0, p1, p2], [0.010, 0.0085, 0.0065], 5, rects["fingers"][f_idx], pointed_end=False)
        f_idx += 1

    # -----------------------------------------------------------------------
    # 4. PATCHED OVERALL LEGS & WORN LEATHER BOOTS (Planted Forward Foot Z=0.0!)
    # -----------------------------------------------------------------------
    # --- Planted Forward Leg (Viewer-Left, -X): Striding boldly forward onto Z=0.0! ---
    hip_r = Vector((-0.018, +0.020, 0.455))    # solidly inside pelvis!
    knee_r = Vector((-0.110, -0.095, 0.305))
    cuff_r = Vector((-0.128, -0.105, 0.205))
    ankle_r = Vector((-0.148, -0.120, 0.062))

    mb.add_tube("leg_r_up", "overall_pant", [hip_r, (hip_r + knee_r) * 0.5, knee_r], [0.056, 0.048, 0.046], 8, rects["leg_ru"])
    mb.add_tube("leg_r_cuff", "overall_pant_cuff", [knee_r + Vector((0.010, 0.012, 0.022)), (knee_r + cuff_r) * 0.5, cuff_r], [0.046, 0.048, 0.052], 8, rects["leg_rc"])
    mb.add_tube("shin_r", "urchin_skin", [cuff_r + Vector((0.006, 0.006, 0.035)), (cuff_r + ankle_r) * 0.5, ankle_r], [0.025, 0.021, 0.023], 7, rects["shin_r"])
    mb.add_boot(
        "boot_r", "leather_boot",
        center=(-0.155, -0.158, 0.0), length=0.145, width=0.064, height=0.072,
        rect=rects["boot_r"], rot_euler=(0.0, 0.0, math.radians(-18.0)), flat_sole_z0=True,
    )

    # --- Cocked Trailing Sneaking Leg (Viewer-Right, +X): Lifted back mid-tiptoe stride! ---
    hip_l = Vector((+0.065, +0.042, 0.455))    # solidly inside pelvis!
    knee_l = Vector((+0.132, +0.088, 0.312))
    cuff_l = Vector((+0.212, +0.165, 0.335))
    boot_l_c = Vector((+0.228, +0.195, 0.258))

    mb.add_tube("leg_l_up", "overall_pant", [hip_l, (hip_l + knee_l) * 0.5, knee_l], [0.056, 0.046, 0.042], 8, rects["leg_lu"])
    mb.add_tube("leg_l_lo", "overall_pant_cuff", [knee_l + Vector((-0.012, -0.010, 0.012)), (knee_l + cuff_l) * 0.5, cuff_l], [0.042, 0.040, 0.044], 8, rects["leg_ll"])
    mb.add_boot(
        "boot_l", "leather_boot",
        center=boot_l_c, length=0.135, width=0.060, height=0.078,
        rect=rects["boot_l"], rot_euler=(math.radians(-68.0), 0.0, math.radians(15.0)), flat_sole_z0=False,
    )

    return mb


# ---------------------------------------------------------------------------
# Procedural 4x1K PBR Texture Painter (6px UV Gutter Dilation, Dickensian Gothic Palette!)
# ---------------------------------------------------------------------------
def _smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _value_noise(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    ys = np.linspace(0.0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, grid_x, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    yf = ys - yi
    xf = xs - xi
    yf = yf * yf * (3.0 - 2.0 * yf)
    xf = xf * xf * (3.0 - 2.0 * xf)
    y1 = yi + 1
    x1 = xi + 1
    v00 = g[yi[:, None], xi[None, :]]
    v10 = g[yi[:, None], x1[None, :]]
    v01 = g[y1[:, None], xi[None, :]]
    v11 = g[y1[:, None], x1[None, :]]
    top = v00 * (1.0 - xf[None, :]) + v10 * xf[None, :]
    bot = v01 * (1.0 - xf[None, :]) + v11 * xf[None, :]
    return top * (1.0 - yf[:, None]) + bot * yf[:, None]


def paint_pbr_textures(mb: MeshBuilder) -> dict[str, Path]:
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.48, 0.38, 0.28], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 0.90
    orm[:, :, 1] = 0.84
    orm[:, :, 2] = 0.00
    height = np.full((S, S), 0.50, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    n_coarse = _value_noise(S, S, 18, 18, seed=1831)
    n_med = _value_noise(S, S, 54, 54, seed=1832)
    n_fine = _value_noise(S, S, 110, 110, seed=1833)

    for sh in mb.shells:
        u0, v0, u1, v1 = sh["rect"]
        role = sh["role"]

        x0 = max(0, int(math.floor(u0 * S)) - BLEED_PX)
        x1 = min(S, int(math.ceil(u1 * S)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - v1) * S)) - BLEED_PX)
        y1 = min(S, int(math.ceil((1.0 - v0) * S)) + BLEED_PX)

        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu = np.clip((xs[None, :] - u0) / max(1e-6, (u1 - u0)), 0.0, 1.0)
        vv = np.clip((ys[:, None] - v0) / max(1e-6, (v1 - v0)), 0.0, 1.0)

        gc = n_coarse[y0:y1, x0:x1]
        gm = n_med[y0:y1, x0:x1]
        gf = n_fine[y0:y1, x0:x1]

        H_blk, W_blk = y1 - y0, x1 - x0
        col = np.zeros((H_blk, W_blk, 3), dtype=np.float32)
        ao = np.full((H_blk, W_blk), 0.92, dtype=np.float32)
        rough = np.full((H_blk, W_blk), 0.84, dtype=np.float32)
        metal = np.zeros((H_blk, W_blk), dtype=np.float32)
        h_map = np.full((H_blk, W_blk), 0.50, dtype=np.float32)
        em = np.zeros((H_blk, W_blk, 3), dtype=np.float32)

        def fill_urchin_skin():
            # Weathered puppet-parchment-taupe marionette skin with subtle grimy patina!
            patina = 0.84 + 0.22 * (gc - 0.5) + 0.14 * (gm - 0.5) + 0.06 * (gf - 0.5)
            col[:, :, 0] = np.clip(0.62 * patina, 0.12, 0.88)
            col[:, :, 1] = np.clip(0.51 * patina, 0.10, 0.76)
            col[:, :, 2] = np.clip(0.37 * patina, 0.06, 0.58)
            rough[:, :] = 0.80 + 0.10 * (1.0 - gm)
            h_map[:, :] = 0.48 + 0.08 * gm + 0.04 * gf

        def fill_overall_cloth():
            # Grimy charcoal-sepia tattered canvas Victorian overalls!
            weave = 0.5 + 0.5 * np.sin(uu * 110.0) * np.sin(vv * 110.0)
            grime = 0.78 + 0.32 * (gc - 0.5) + 0.16 * (gm - 0.5)
            col[:, :, 0] = np.clip(0.24 * grime * (0.90 + 0.16 * weave), 0.04, 0.52)
            col[:, :, 1] = np.clip(0.20 * grime * (0.90 + 0.16 * weave), 0.03, 0.44)
            col[:, :, 2] = np.clip(0.15 * grime * (0.90 + 0.16 * weave), 0.02, 0.34)
            rough[:, :] = 0.90 + 0.06 * (1.0 - weave)
            h_map[:, :] = 0.46 + 0.10 * weave + 0.06 * gm

        if role == "urchin_skin":
            fill_urchin_skin()

        elif role == "urchin_head":
            fill_urchin_skin()
            # Subtle furrowed forehead creases (v in [0.60, 0.88])
            wrinkles = (0.5 + 0.5 * np.sin(vv * 64.0 + 1.2 * gm)) * _smoothstep(0.60, 0.72, vv) * (1.0 - _smoothstep(0.84, 0.94, vv))
            col *= (1.0 - 0.18 * (1.0 - wrinkles)[:, :, None])
            h_map += 0.12 * wrinkles
            # Dark sunken under-eye socket rings around both eye positions (u ~ 0.41 & 0.57, v ~ 0.54)
            for eu in [0.405, 0.568]:
                ring = np.exp(-((((uu - eu) / 0.072) ** 2) + (((vv - 0.54) / 0.095) ** 2)))
                col *= (1.0 - 0.48 * ring[:, :, None])
                ao *= (1.0 - 0.48 * ring)
            # Tiny open crooked dark toothy mouth tucked right below trunk (u ~ 0.515, v ~ 0.32)!
            m_mask = np.exp(-((((uu - 0.515) / 0.052) ** 2) + (((vv - 0.31) / 0.042) ** 2)))
            m_in = _smoothstep(0.32, 0.60, m_mask)
            teeth = _smoothstep(0.55, 0.85, np.cos(uu * 240.0)) * np.exp(-(((vv - 0.332) / 0.012) ** 2)) * m_in
            col[:, :, 0] = col[:, :, 0] * (1.0 - m_in) + 0.07 * m_in + 0.72 * teeth
            col[:, :, 1] = col[:, :, 1] * (1.0 - m_in) + 0.04 * m_in + 0.64 * teeth
            col[:, :, 2] = col[:, :, 2] * (1.0 - m_in) + 0.03 * m_in + 0.48 * teeth
            ao *= (1.0 - 0.80 * m_in)

        elif role == "urchin_eye":
            # Heavy-lidded weathered skin eyelid (upper/outer) + big pale yellow-cream eyeball glancing sideways!
            du = (uu - 0.50) * 2.2
            dv = (vv - 0.50) * 2.0
            lid = _smoothstep(0.16, 0.32, dv) + _smoothstep(0.54, 0.70, np.sqrt(du * du + dv * dv))
            lid = np.clip(lid, 0.0, 1.0)
            lid_rim = np.exp(-(((dv - 0.16) / 0.06) ** 2)) * (1.0 - _smoothstep(0.52, 0.68, np.abs(du)))
            r_ir = np.sqrt(((du - 0.15) / 0.18) ** 2 + ((dv + 0.02) / 0.18) ** 2)
            iris = 1.0 - _smoothstep(0.65, 1.02, r_ir)
            pupil = 1.0 - _smoothstep(0.28, 0.55, r_ir)
            glint = np.exp(-((((du - 0.08) / 0.06) ** 2) + (((dv - 0.06) / 0.06) ** 2)))

            eb_r = 0.88 * (1.0 - 0.64 * iris) * (1.0 - 0.90 * pupil) + 0.94 * glint
            eb_g = 0.80 * (1.0 - 0.70 * iris) * (1.0 - 0.92 * pupil) + 0.94 * glint
            eb_b = 0.56 * (1.0 - 0.76 * iris) * (1.0 - 0.94 * pupil) + 0.90 * glint

            col[:, :, 0] = np.clip((eb_r * (1.0 - lid) + 0.48 * lid) * (1.0 - 0.55 * lid_rim), 0.0, 1.0)
            col[:, :, 1] = np.clip((eb_g * (1.0 - lid) + 0.38 * lid) * (1.0 - 0.55 * lid_rim), 0.0, 1.0)
            col[:, :, 2] = np.clip((eb_b * (1.0 - lid) + 0.27 * lid) * (1.0 - 0.55 * lid_rim), 0.0, 1.0)
            rough[:, :] = 0.16 * (1.0 - lid) + 0.82 * lid

        elif role == "giant_ear":
            # Back convex parchment skin (vv < 0.44) -> rolled tan helix rim (0.44..0.60) ->
            # earthy dusty taupe-umber shaded inner concha bowl (vv > 0.62)!
            fill_urchin_skin()
            bowl = _smoothstep(0.58, 0.82, vv)
            deep = _smoothstep(0.76, 0.96, vv)
            # Earthy muted umber-rose inner ear shading matching gutterwick.jpg!
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.48 * bowl) + 0.36 * bowl * (1.0 - 0.58 * deep)
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.56 * bowl) + 0.24 * bowl * (1.0 - 0.62 * deep)
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.58 * bowl) + 0.18 * bowl * (1.0 - 0.64 * deep)
            ao *= (1.0 - 0.56 * deep)
            ridge = np.exp(-(((vv - 0.66) / 0.05) ** 2)) * (0.5 + 0.5 * np.sin(uu * 12.0))
            h_map += 0.14 * ridge - 0.18 * deep

        elif role == "ringed_trunk":
            rings = 0.5 + 0.5 * np.sin(vv * 2.0 * math.pi * 16.0 + 0.4 * gm)
            warm = _smoothstep(0.18, 0.85, vv)
            base_r = (0.58 + 0.12 * warm) * (0.76 + 0.28 * rings)
            base_g = (0.46 + 0.04 * warm) * (0.72 + 0.30 * rings)
            base_b = (0.31 - 0.04 * warm) * (0.68 + 0.32 * rings)
            nostril = _smoothstep(0.86, 0.94, vv)
            col[:, :, 0] = np.clip(base_r * (1.0 - nostril) + 0.05 * nostril, 0.0, 1.0)
            col[:, :, 1] = np.clip(base_g * (1.0 - nostril) + 0.03 * nostril, 0.0, 1.0)
            col[:, :, 2] = np.clip(base_b * (1.0 - nostril) + 0.02 * nostril, 0.0, 1.0)
            ao[:, :] = (0.72 + 0.28 * rings) * (1.0 - 0.85 * nostril)
            rough[:, :] = 0.78 + 0.10 * (1.0 - rings)
            h_map[:, :] = 0.38 + 0.26 * rings - 0.25 * nostril

        elif role == "torso_overalls":
            fill_urchin_skin()
            ribs = (0.5 + 0.5 * np.sin(vv * 58.0)) * _smoothstep(0.48, 0.56, vv) * (1.0 - _smoothstep(0.76, 0.86, vv))
            col *= (0.80 + 0.24 * ribs[:, :, None])
            h_map += 0.14 * ribs

            bib_v = 0.44 + 0.16 * np.exp(-(((uu - 0.50) / 0.22) ** 2))
            is_ov = 1.0 - _smoothstep(bib_v - 0.025, bib_v + 0.025, vv)
            weave = 0.5 + 0.5 * np.sin(uu * 110.0) * np.sin(vv * 110.0)
            grime = 0.78 + 0.30 * (gc - 0.5)
            ov_r = 0.24 * grime * (0.90 + 0.16 * weave)
            ov_g = 0.20 * grime * (0.90 + 0.16 * weave)
            ov_b = 0.15 * grime * (0.90 + 0.16 * weave)
            col[:, :, 0] = col[:, :, 0] * (1.0 - is_ov) + ov_r * is_ov
            col[:, :, 1] = col[:, :, 1] * (1.0 - is_ov) + ov_g * is_ov
            col[:, :, 2] = col[:, :, 2] * (1.0 - is_ov) + ov_b * is_ov
            rough = rough * (1.0 - is_ov) + 0.90 * is_ov
            h_map += 0.08 * is_ov

            # Authentic small stitched ochre patch on viewer-right overall hip!
            pu_h = (uu - 0.62) / 0.070
            pv_h = (vv - 0.28) / 0.080
            box_p = np.maximum(np.abs(pu_h * 0.96 + pv_h * 0.28), np.abs(-pu_h * 0.28 + pv_h * 0.96))
            pm = (1.0 - _smoothstep(0.88, 1.02, box_p)) * is_ov
            col[:, :, 0] = col[:, :, 0] * (1.0 - pm) + 0.46 * pm
            col[:, :, 1] = col[:, :, 1] * (1.0 - pm) + 0.36 * pm
            col[:, :, 2] = col[:, :, 2] * (1.0 - pm) + 0.19 * pm
            st = np.exp(-(((box_p - 0.95) / 0.08) ** 2)) * is_ov
            col *= (1.0 - 0.62 * st[:, :, None])

        elif role in ("overall_pant", "overall_pant_cuff"):
            fill_overall_cloth()
            # Authentic small tilted stitched square cloth patches (not wraparound stripes!)
            if sh["name"] == "leg_r_up":
                pu = (uu - 0.48) / 0.115
                pv = (vv - 0.48) / 0.155
                bp = np.maximum(np.abs(pu * 0.96 + pv * 0.28), np.abs(-pu * 0.28 + pv * 0.96))
                pm = 1.0 - _smoothstep(0.88, 1.02, bp)
                col[:, :, 0] = col[:, :, 0] * (1.0 - pm) + 0.50 * pm
                col[:, :, 1] = col[:, :, 1] * (1.0 - pm) + 0.40 * pm
                col[:, :, 2] = col[:, :, 2] * (1.0 - pm) + 0.20 * pm
                st = np.exp(-(((bp - 0.95) / 0.08) ** 2))
                col *= (1.0 - 0.65 * st[:, :, None])
            elif sh["name"] == "leg_r_cuff":
                pu = (uu - 0.50) / 0.115
                pv = (vv - 0.36) / 0.155
                bp = np.maximum(np.abs(pu * 0.78 + pv * 0.62), np.abs(-pu * 0.62 + pv * 0.78))
                pm = 1.0 - _smoothstep(0.88, 1.02, bp)
                col[:, :, 0] = col[:, :, 0] * (1.0 - pm) + 0.42 * pm
                col[:, :, 1] = col[:, :, 1] * (1.0 - pm) + 0.22 * pm
                col[:, :, 2] = col[:, :, 2] * (1.0 - pm) + 0.14 * pm
                st = np.exp(-(((bp - 0.95) / 0.08) ** 2))
                col *= (1.0 - 0.65 * st[:, :, None])
            if role == "overall_pant_cuff":
                fray = _smoothstep(0.78, 0.92, vv) * (0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 10.0))
                col *= (1.0 - 0.42 * fray[:, :, None])

        elif role == "overall_strap":
            # Dark dusty plum-charcoal heavy canvas strap!
            col[:, :, 0] = 0.22 * (0.90 + 0.18 * gm)
            col[:, :, 1] = 0.20 * (0.90 + 0.18 * gm)
            col[:, :, 2] = 0.22 * (0.90 + 0.18 * gm)
            rough[:, :] = 0.84

        elif role == "brass_buckle":
            # Antique tarnished brass buckle with dark inner cutout center!
            frame = np.maximum(np.abs((uu - 0.50) * 2.0), np.abs((vv - 0.50) * 2.0))
            hole = 1.0 - _smoothstep(0.42, 0.55, frame)
            col[:, :, 0] = 0.78 * (1.0 - 0.78 * hole)
            col[:, :, 1] = 0.62 * (1.0 - 0.80 * hole)
            col[:, :, 2] = 0.24 * (1.0 - 0.82 * hole)
            metal[:, :] = 0.86 * (1.0 - hole)
            rough[:, :] = 0.34 + 0.50 * hole

        elif role == "knit_glove":
            # Striped Victorian charcoal & ochre-tan ribbed fingerless knit mitt!
            rib = 0.5 + 0.5 * np.sin(uu * 2.0 * math.pi * 16.0)
            stripe = _smoothstep(0.45, 0.72, np.sin(vv * 2.0 * math.pi * 4.0))
            base = 0.80 + 0.26 * rib
            col[:, :, 0] = (0.19 * (1.0 - stripe) + 0.44 * stripe) * base
            col[:, :, 1] = (0.16 * (1.0 - stripe) + 0.36 * stripe) * base
            col[:, :, 2] = (0.13 * (1.0 - stripe) + 0.24 * stripe) * base
            rough[:, :] = 0.90
            h_map[:, :] = 0.42 + 0.20 * rib + 0.08 * stripe

        elif role == "leather_boot":
            # Scuffed dark espresso-brown worn leather boot with lighter toe-scuff patina!
            scuff = 0.82 + 0.28 * (gc - 0.5) + 0.14 * (gm - 0.5)
            sole = 1.0 - _smoothstep(0.10, 0.18, vv)
            col[:, :, 0] = np.clip(0.26 * scuff * (1.0 - 0.45 * sole), 0.03, 0.50)
            col[:, :, 1] = np.clip(0.18 * scuff * (1.0 - 0.45 * sole), 0.02, 0.38)
            col[:, :, 2] = np.clip(0.11 * scuff * (1.0 - 0.45 * sole), 0.01, 0.26)
            rough[:, :] = 0.56 + 0.18 * (1.0 - gm) + 0.26 * sole
            h_map[:, :] = 0.48 + 0.08 * gm

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.10, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.2
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.2
    nx = -dh_dx
    ny = dh_dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        0.5 + 0.5 * nx * inv_len,
        0.5 + 0.5 * ny * inv_len,
        0.5 + 0.5 * nz * inv_len,
    ], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    paths = {
        "albedo": TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm": TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal": TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }
    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["albedo"])
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["orm"])
    Image.fromarray((np.clip(normal_rgb, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["normal"])
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Export Normalized OPAQUE PBR GLB
# ---------------------------------------------------------------------------
def build_and_export_glb(mb: MeshBuilder, tex_paths: dict[str, Path]) -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    min_z = min(zs)
    scale = max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min_z)

    norm_verts = [Vector(((v.x - cx) / scale, (v.y - cy) / scale, (v.z - min_z) / scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_Mesh")
    bm = bmesh.new()
    bm_verts = [bm.verts.new(v) for v in norm_verts]
    bm.verts.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for idx, (i0, i1, i2) in enumerate(mb.tris):
        try:
            f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
        except ValueError:
            continue
        f.smooth = mb.smooth_flags[idx]
        u0, u1, u2 = mb.uvs[idx]
        f.loops[0][uv_layer].uv = u0
        f.loops[1][uv_layer].uv = u1
        f.loops[2][uv_layer].uv = u2

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["IOR"].default_value = 1.5
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path))
        img.colorspace_settings.name = colorspace
        img.pack()
        return img

    tex_col = nt.nodes.new("ShaderNodeTexImage")
    tex_col.image = load_img(tex_paths["albedo"], "sRGB")
    nt.links.new(tex_col.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(tex_paths["orm"], "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_group = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_group.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_group
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_norm = nt.nodes.new("ShaderNodeTexImage")
    tex_norm.image = load_img(tex_paths["normal"], "Non-Color")
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_norm.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    mesh.materials.append(mat)

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_extras=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_yup=True,
        export_apply=True,
    )


# ---------------------------------------------------------------------------
# Run ALL THREE Validators (check-sculpt.mjs, check-vendor-mesh.mjs, neon_preflight.py)
# ---------------------------------------------------------------------------
def run_validators() -> tuple[dict, dict, dict]:
    cs = subprocess.run(["node", str(CHECK_SCULPT_JS), str(GLB_PATH)], capture_output=True, text=True, check=False)
    print(cs.stdout, end="")

    vm = subprocess.run(["node", str(VENDOR_MESH_JS), str(GLB_PATH)], capture_output=True, text=True, check=False)
    print(vm.stdout, end="")
    if vm.stderr:
        print(vm.stderr, file=sys.stderr, end="")

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", "1"],
        capture_output=True, text=True, check=False,
    )
    if pf.stderr:
        print(pf.stderr, file=sys.stderr, end="")
    raw_out = pf.stdout
    idx_json = raw_out.find("\n{")
    json_str = raw_out[idx_json + 1:] if idx_json != -1 else raw_out[raw_out.index("{"):]
    preflight_data = json.loads(json_str)
    PREFLIGHT_PATH.write_text(json.dumps(preflight_data, indent=2) + "\n")
    print(f"Preflight all_passed={preflight_data.get('all_passed')} | tris={preflight_data.get('triangles')} | contact_components={preflight_data.get('assemblies', {}).get('contact_components')}")
    for k, v in preflight_data.get("checks", {}).items():
        if not v:
            print(f"  FAILED GATE: {k}")

    cs_info = {"exit_code": cs.returncode, "stdout": [l for l in cs.stdout.splitlines() if l.strip()]}
    vm_info = {"exit_code": vm.returncode, "stdout": [l for l in vm.stdout.splitlines() if l.strip()]}
    return preflight_data, cs_info, vm_info


# ---------------------------------------------------------------------------
# Render Cycles CPU Khronos PBR Neutral #808080 2x5 Proof Sheet
# ---------------------------------------------------------------------------
def render_proof_sheet(preflight_data: dict) -> None:
    tmp_dir = Path(tempfile.mkdtemp(prefix=f"{MODEL_ID}_proof_"))
    try:
        def setup_studio(res_x: int = 512, res_y: int = 512, samples: int = 32):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            scene = bpy.context.scene
            scene.render.engine = "CYCLES"
            scene.cycles.device = "CPU"
            scene.cycles.samples = samples
            scene.cycles.use_denoising = True
            scene.render.resolution_x = res_x
            scene.render.resolution_y = res_y
            scene.render.image_settings.file_format = "PNG"
            scene.view_settings.view_transform = "Khronos PBR Neutral"
            scene.view_settings.look = "None"

            world = bpy.data.worlds.new("StudioWorld")
            scene.world = world
            world.use_nodes = True
            bg = world.node_tree.nodes.get("Background")
            bg.inputs[0].default_value = (0.214, 0.214, 0.214, 1.0)
            bg.inputs[1].default_value = 1.0

            def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
                ld = bpy.data.lights.new(name, "AREA")
                ld.energy = energy
                ld.size = size
                ld.color = color
                lo = bpy.data.objects.new(name, ld)
                scene.collection.objects.link(lo)
                lo.location = loc
                lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

            add_area("Key", (2.1, -2.5, 2.4), (0, 0, 0.50), 148.0, 1.9, (1.0, 0.98, 0.94))
            add_area("Fill", (-2.2, -1.9, 1.4), (0, 0, 0.50), 75.0, 2.5, (0.94, 0.97, 1.0))
            add_area("Rim", (0.0, 2.7, 2.2), (0, 0, 0.52), 95.0, 2.0, (1.0, 0.99, 0.96))

            cam_d = bpy.data.cameras.new("Cam")
            cam_d.lens = 58.0
            cam = bpy.data.objects.new("Cam", cam_d)
            scene.collection.objects.link(cam)
            scene.camera = cam
            return scene, cam

        scene, cam = setup_studio(512, 512, samples=32)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        z_mid = preflight_data["bbox_max_blender"][2] * 0.50
        solo_views = [
            ("portrait_3q", (-0.52, -1.92, z_mid + 0.16), (0.0, 0.0, z_mid)),
            ("front", (0.0, -2.02, z_mid + 0.04), (0.0, 0.0, z_mid)),
            ("side_back", (1.55, 1.30, z_mid + 0.24), (0.0, 0.0, z_mid)),
        ]
        rendered = {}
        for vname, loc, tgt in solo_views:
            cam.location = loc
            cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            out_p = tmp_dir / f"{vname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(out_p).convert("RGB")

        # BOPIS Cart 2.0m shelf comparison (Z=0.95m, 75 deg vFOV, 2.0m) at max_m = 0.653m
        scene, cam = setup_studio(512, 512, samples=28)
        cam.data.lens_unit = "FOV"
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = (0.0, -2.0, 0.95)
        cam.rotation_euler = (Vector((0.0, 0.0, 0.92)) - Vector((0.0, -2.0, 0.95))).to_track_quat("-Z", "Y").to_euler()

        bpy.ops.import_scene.gltf(filepath=str(ORIG_PACK_PATH))
        orig_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.name == MODEL_ID]
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "EMPTY") and o not in orig_meshes:
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.68
        max_m = 0.653

        if orig_meshes:
            min_v = Vector((1e9, 1e9, 1e9))
            max_v = Vector((-1e9, -1e9, -1e9))
            for mo in orig_meshes:
                mw = mo.matrix_world
                for v in mo.data.vertices:
                    p = mw @ v.co
                    min_v.x = min(min_v.x, p.x); min_v.y = min(min_v.y, p.y); min_v.z = min(min_v.z, p.z)
                    max_v.x = max(max_v.x, p.x); max_v.y = max(max_v.y, p.y); max_v.z = max(max_v.z, p.z)
            dims = max_v - min_v
            s_orig = max_m / max(dims.x, dims.y, dims.z)
            c_xy = Vector((0.5 * (min_v.x + max_v.x), 0.5 * (min_v.y + max_v.y), min_v.z))
            for mo in orig_meshes:
                mo.parent = None
                mw = mo.matrix_world.copy()
                mo.matrix_world.identity()
                for v in mo.data.vertices:
                    p = ((mw @ v.co) - c_xy) * s_orig
                    v.co = Vector((p.x - 0.34, p.y, p.z + shelf_z))
                mo.data.update()

        before_objs = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in bpy.data.objects if o not in before_objs and o.type == "MESH"]
        for mo in new_objs:
            mo.parent = None
            mw = mo.matrix_world.copy()
            mo.matrix_world.identity()
            for v in mo.data.vertices:
                p = (mw @ v.co) * max_m
                v.co = Vector((p.x + 0.34, p.y, p.z + shelf_z))
            mo.data.update()

        shelf_mat = bpy.data.materials.new("ShelfMat")
        shelf_mat.use_nodes = True
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.36, 0.35, 0.38, 1.0)
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.72

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            ob = bpy.context.active_object
            ob.name = name
            ob.scale = scale
            ob.data.materials.append(shelf_mat)

        add_box("ShelfFloor", (0.0, 0.0, shelf_z - 0.025), (1.85, 0.78, 0.05))
        add_box("ShelfTop", (0.0, 0.0, shelf_z + 0.86), (1.85, 0.78, 0.05))
        add_box("ShelfBack", (0.0, 0.40, shelf_z + 0.42), (1.85, 0.04, 0.88))

        bopis_p = tmp_dir / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

        ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        def to_luma(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32) / 255.0
            lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
            y = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
            srgb = np.where(y <= 0.0031308, y * 12.92, 1.055 * (np.clip(y, 0, 1) ** (1.0 / 2.4)) - 0.055)
            u8 = (np.clip(srgb, 0, 1) * 255.0).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), "RGB")

        panels_color = [
            (f"Gallery Ref ({MODEL_ID}.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["portrait_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
        ]

        tile_w, tile_h = 512, 512
        pad, label_h, header_h, left_w = 12, 28, 72, 34
        W = left_w + pad + 5 * (tile_w + pad)
        H = header_h + 2 * (label_h + tile_h + pad) + pad

        sheet = Image.new("RGB", (W, H), (26, 24, 22))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        tris = preflight_data["triangles"]
        red_pct = (1.0 - tris / ORIG_TRIS) * 100.0
        draw.text(
            (20, 14),
            f"{DISPLAY_NAME} ({MODEL_ID} · Gallery #{GALLERY_NUM} · {DEPARTMENT}) — {tris:,} tris (-{red_pct:.1f}% vs {ORIG_TRIS:,} raw) · 1 OPAQUE PBR · 4×1K",
            fill=(246, 238, 224), font=f_title,
        )
        draw.text(
            (20, 46),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(188, 178, 164), font=f_sub,
        )
        draw.line([(0, header_h - 4), (W, header_h - 4)], fill=(182, 134, 62), width=2)

        for row_idx, is_luma in enumerate([False, True]):
            ry = header_h + row_idx * (label_h + tile_h + pad)
            band_col = (122, 86, 46) if not is_luma else (86, 86, 92)
            draw.rectangle([4, ry, left_w - 4, ry + label_h + tile_h], fill=band_col)

            for col_idx, (title, im) in enumerate(panels_color):
                rx = left_w + pad + col_idx * (tile_w + pad)
                draw.rectangle([rx, ry, rx + tile_w, ry + label_h], fill=(42, 36, 32))
                lbl = f"{title} [Luma]" if is_luma else title
                draw.text((rx + 8, ry + 6), lbl, fill=(238, 228, 212), font=f_lbl)
                tile_im = to_luma(im) if is_luma else im
                sheet.paste(tile_im, (rx, ry + label_h))

                if col_idx == 4:
                    by = ry + label_h + tile_h - 32
                    l_txt = f"LEFT: Orig ({ORIG_TRIS:,}t)" if not is_luma else "LEFT: Orig (Luma)"
                    r_txt = f"RIGHT: New ({tris:,}t)" if not is_luma else "RIGHT: New (Luma)"
                    draw.rectangle([rx + 46, by, rx + 210, by + 24], fill=(22, 18, 16), outline=(188, 142, 68))
                    draw.text((rx + 56, by + 4), l_txt, fill=(246, 232, 206), font=f_lbl)
                    draw.rectangle([rx + 294, by, rx + 468, by + 24], fill=(22, 18, 16), outline=(188, 142, 68))
                    draw.text((rx + 304, by + 4), r_txt, fill=(246, 232, 206), font=f_lbl)

        sheet.save(PROOF_PATH)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main Entrypoint
# ---------------------------------------------------------------------------
def main() -> None:
    mb = build_geometry()
    tex_paths = paint_pbr_textures(mb)
    build_and_export_glb(mb, tex_paths)
    preflight_data, cs_info, vm_info = run_validators()

    tris = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "department": DEPARTMENT,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": tris,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_bleed_px": BLEED_PX,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": preflight_data["file_size_bytes"],
        "check_sculpt_mjs": cs_info,
        "check_vendor_mesh_mjs": vm_info,
        "comparison_vs_original": {
            "original_pack": "attic.glb",
            "original_raw_triangles": ORIG_TRIS,
            "new_triangles": tris,
            "raw_triangle_reduction_pct": round((1.0 - tris / ORIG_TRIS) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": mb.shells,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    render_proof_sheet(preflight_data)


if __name__ == "__main__":
    main()
