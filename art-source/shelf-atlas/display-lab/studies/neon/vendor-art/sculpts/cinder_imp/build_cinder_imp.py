#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Cinder Imp (Rook Emberfang, Gallery #65, Forge)

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for cinder_imp:
  - Target budget: ~2,200-3,600 tris (~60% reduction vs 7,934 packed station.glb tris!)
  - 1 OPAQUE PBR material (M_CinderImp), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with generous UV padding & 7px gutter dilation for zero material seam bleed
  - Exact engine root node name: "cinder_imp"
  - Exact extras: {"model": "cinder_imp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to cinder_imp.jpg & station.glb canonical footprint (~0.895 x 0.649 x 1.000):
      1. Pale ash-bone angular imp head with sculpted brow/cheeks, pointed swept ears,
         3 dramatic upward-sweeping charcoal-tipped crest horns, blazing slanted amber-gold
         eyes (emissive), and wicked wide serrated fang grin
      2. Lean athletic ash-bone torso dressed in a tall flared high-collar sleeveless crimson
         vest fastened by a gleaming faceted emerald-jade clasp, wrapped crimson waist obi,
         martial loincloth, and twin billowing crimson sash tails sweeping left (-X)
      3. Matte charred volcanic-soot forearms & clawed hands laced with delicate glowing molten
         ember cracks (emissive): outstretched right claw hand (-X) erupting into 3 sweeping
         crescent blades of blazing yellow-orange fire, and raised left martial hand (+X)
         holding a sleek two-finger upright gesture
      4. Dynamic wide martial-arts digitigrade lunge stance with 4 iconic black bands around
         the bent left thigh and both chunky 3-toed clawed feet grounded cleanly on Z=0.0
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cinder_imp"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cinder_imp.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "cinder_imp"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_CinderImp"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_STATION_TRIS = 7934
ORIG_STATION_DIMS = [0.8945, 0.6488, 1.0]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocator (Generous Gutter Padding)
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
        u = min(1.0, max(0.0, u))
        v = min(1.0, max(0.0, v))
        return (self.u0 + u * (self.u1 - self.u0), self.v0 + v * (self.v1 - self.v0))


class RectPool:
    def __init__(self, rects: list[AtlasRect]):
        self.rects = rects
        self.idx = 0

    def take(self, name: str | None = None, role: str | None = None, meta: dict | None = None) -> AtlasRect:
        assert self.idx < len(self.rects), f"RectPool exhausted at {self.idx} (name={name})"
        r = self.rects[self.idx]
        self.idx += 1
        if name is not None:
            r.name = name
        if role is not None:
            r.role = role
        if meta is not None:
            r.meta.update(meta)
        return r


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.006) -> list[AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    rects = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.005 and rv1 > rv0 + 0.005, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def make_basis(z_dir: Vector, up_hint: Vector = Vector((0, 0, 1))) -> Matrix:
    z = z_dir.normalized()
    if abs(z.dot(up_hint.normalized())) > 0.96:
        up_hint = Vector((1, 0, 0))
    x = up_hint.cross(z).normalized()
    y = z.cross(x).normalized()
    return Matrix((
        (x.x, y.x, z.x, 0.0),
        (x.y, y.y, z.y, 0.0),
        (x.z, y.z, z.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))


def eval_catmull_rom(pts: list[Vector], n_samples: int) -> list[Vector]:
    """Evaluate smooth open Catmull-Rom polyline through control points."""
    p = [pts[0] + (pts[0] - pts[1])] + list(pts) + [pts[-1] + (pts[-1] - pts[-2])]
    n_seg = len(pts) - 1
    out = []
    for k in range(n_samples):
        u_all = (k / (n_samples - 1)) * n_seg
        si = min(n_seg - 1, int(math.floor(u_all)))
        t = u_all - si
        t2, t3 = t * t, t * t * t
        p0, p1, p2, p3 = p[si], p[si + 1], p[si + 2], p[si + 3]
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return out


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Zero Opposing Normals, Zero UV Overlap)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has near-zero volume ({vol})"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_sculpted_head(self, name: str, role: str, center: Vector, rot_euler: Euler,
                          rx: float, ry: float, rz: float, n_lon: int, n_lat: int, rect: AtlasRect):
        """
        Sculpted angular imp skull with cheekbones, furrowed brow ridge, pointed chin, and
        clean front-centered equirectangular UV projection (U=0.50 faces -Y front!).
        """
        m = rot_euler.to_matrix().to_4x4()
        local_verts = [Vector((0.0, 0.0, rz * 0.94))]
        for li in range(1, n_lat):
            theta = math.pi * li / n_lat
            st, ct = math.sin(theta), math.cos(theta)
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                ux, uy, uz = -math.sin(phi), math.cos(phi), ct

                chin_taper = 1.0 - 0.58 * max(0.0, -uz - 0.10) ** 1.22
                cheek_flare = 1.0 + 0.18 * math.exp(-((uz + 0.04) / 0.26) ** 2) * (ux * ux)
                front_w = max(0.0, -uy)
                snout_push = 1.0 + 0.15 * front_w * math.exp(-((uz + 0.22) / 0.34) ** 2)
                brow_ridge = 0.08 * front_w * math.exp(-((uz - 0.28) / 0.14) ** 2) * (0.4 + 0.6 * abs(ux))
                eye_recess = -0.05 * front_w * math.exp(-((uz - 0.08) / 0.13) ** 2) * math.exp(-((abs(ux) - 0.48) / 0.24) ** 2)

                x = rx * st * ux * chin_taper * cheek_flare
                y = ry * (st * uy * snout_push - brow_ridge - eye_recess)
                z = rz * (uz - 0.07 * front_w * max(0.0, -uz))
                local_verts.append(Vector((x, y, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, -ry * 0.20, -rz * 1.04)))

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs = [], []

        def uv_pt(li_idx: int, si_idx: int):
            u = 0.02 + (si_idx / n_lon) * 0.96
            v = 0.98 - (li_idx / n_lat) * 0.96
            return (u, v)

        for si in range(n_lon):
            sn = (si + 1) % n_lon
            u_mid = 0.02 + ((si + 0.5) / n_lon) * 0.96
            tris.append((0, 1 + sn, 1 + si))
            uvs.append(((u_mid, 0.98), uv_pt(1, si + 1), uv_pt(1, si)))

        for li in range(1, n_lat - 1):
            r0 = 1 + (li - 1) * n_lon
            r1 = 1 + li * n_lon
            for si in range(n_lon):
                sn = (si + 1) % n_lon
                u00, u01 = uv_pt(li, si), uv_pt(li, si + 1)
                u10, u11 = uv_pt(li + 1, si), uv_pt(li + 1, si + 1)
                tris.append((r0 + si, r0 + sn, r1 + sn)); uvs.append((u00, u01, u11))
                tris.append((r0 + si, r1 + sn, r1 + si)); uvs.append((u00, u11, u10))

        last_r = 1 + (n_lat - 2) * n_lon
        for si in range(n_lon):
            sn = (si + 1) % n_lon
            u_mid = 0.02 + ((si + 0.5) / n_lon) * 0.96
            tris.append((i_bot, last_r + si, last_r + sn))
            uvs.append(((u_mid, 0.02), uv_pt(n_lat - 1, si), uv_pt(n_lat - 1, si + 1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_curved_tube(self, name: str, role: str, pts: list[Vector],
                        radii_xy: list[tuple[float, float]], sides: int, rect: AtlasRect,
                        up_hint: Vector = Vector((0, 0, 1)), smooth: bool = True,
                        tip_point_len: float = 0.0, start_cap_len: float = 0.0,
                        roll_degs: list[float] | None = None):
        """
        Lean watertight open curved tapered tube with clean parallel-transport frames and
        compact single-apex conical/domed end caps (low tri count, zero opposing normals,
        zero same-shell ring crossings!).
        """
        n = len(pts)
        assert n >= 2 and len(radii_xy) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        frames = []
        t0 = tangents[0]
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.95:
            uh = Vector((1, 0, 0)) if abs(t0.x) < 0.9 else Vector((0, 1, 0))
        x0 = uh.cross(t0).normalized()
        y0 = t0.cross(x0).normalized()
        frames.append((x0, y0, t0))

        for i in range(1, n):
            px, py, pt = frames[-1]
            ti = tangents[i]
            axis = pt.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, pt.dot(ti))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                nx = (q @ px).normalized()
                ny = ti.cross(nx).normalized()
            else:
                nx, ny = px, py
            frames.append((nx, ny, ti))

        rx0, ry0 = radii_xy[0]
        sc = start_cap_len if start_cap_len > 0.0 else max(rx0, ry0) * 0.42
        p_start = pts[0] - tangents[0] * sc

        rxe, rye = radii_xy[-1]
        tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.48
        p_end = pts[-1] + tangents[-1] * tc

        ring_verts = []
        ring_vs = []
        for i in range(n):
            fx, fy, _ = frames[i]
            rx, ry = radii_xy[i]
            roll = math.radians(roll_degs[i]) if roll_degs is not None else 0.0
            cr, sr = math.cos(roll), math.sin(roll)
            bx = fx * cr + fy * sr
            by = -fx * sr + fy * cr
            ring = []
            for s in range(sides):
                ang = 2.0 * math.pi * s / sides
                ring.append(pts[i] + bx * (rx * math.cos(ang)) + by * (ry * math.sin(ang)))
            ring_verts.append(ring)
            ring_vs.append(0.08 + (i / (n - 1)) * 0.84)

        verts = [p_start]
        for r in ring_verts:
            verts.extend(r)
        i_end = len(verts)
        verts.append(p_end)

        tris, uvs, sm_flags = [], [], []

        # Start cap (flat-shaded or smooth: flat cap avoids corner-normal inversion on wide blunt roots!)
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            um = 0.5 * (u0 + u1)
            tris.append((0, 1 + sn, 1 + s))
            uvs.append(((um, 0.02), (u1, ring_vs[0]), (u0, ring_vs[0])))
            sm_flags.append(False)

        # Tube side quads
        for ri in range(n - 1):
            b0 = 1 + ri * sides
            b1 = 1 + (ri + 1) * sides
            v0, v1 = ring_vs[ri], ring_vs[ri + 1]
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.03 + (s / sides) * 0.94
                u1 = 0.03 + ((s + 1) / sides) * 0.94
                tris.append((b0 + s, b0 + sn, b1 + sn)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_flags.append(smooth)
                tris.append((b0 + s, b1 + sn, b1 + s)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_flags.append(smooth)

        # End cap
        last_b = 1 + (n - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            um = 0.5 * (u0 + u1)
            tris.append((i_end, last_b + s, last_b + sn))
            uvs.append(((um, 0.98), (u0, ring_vs[-1]), (u1, ring_vs[-1])))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_bevel_gem(self, name: str, role: str, center: Vector, normal: Vector,
                      up_hint: Vector, half_w: float, half_h: float, depth: float, rect: AtlasRect):
        """Watertight faceted square emerald-jade clasp gemstone."""
        m = make_basis(normal, up_hint)
        bw, bh = half_w * 1.05, half_h * 1.05
        tw, th = half_w * 0.62, half_h * 0.62
        local_pts = [
            Vector((-bw, -bh, -depth * 0.45)), Vector((+bw, -bh, -depth * 0.45)),
            Vector((+bw, +bh, -depth * 0.45)), Vector((-bw, +bh, -depth * 0.45)),
            Vector((-half_w, -half_h, depth * 0.35)), Vector((+half_w, -half_h, depth * 0.35)),
            Vector((+half_w, +half_h, depth * 0.35)), Vector((-half_w, +half_h, depth * 0.35)),
            Vector((-tw, -th, depth)), Vector((+tw, -th, depth)),
            Vector((+tw, +th, depth)), Vector((-tw, +th, depth)),
        ]
        verts = [center + (m @ pt) for pt in local_pts]
        tris, uvs = [], []
        tris.append((8, 9, 10)); uvs.append(((0.34, 0.34), (0.66, 0.34), (0.66, 0.66)))
        tris.append((8, 10, 11)); uvs.append(((0.34, 0.34), (0.66, 0.66), (0.34, 0.66)))
        crown_uv = [
            ((0.18, 0.18), (0.82, 0.18), (0.66, 0.34), (0.34, 0.34)),
            ((0.82, 0.18), (0.82, 0.82), (0.66, 0.66), (0.66, 0.34)),
            ((0.82, 0.82), (0.18, 0.82), (0.34, 0.66), (0.66, 0.66)),
            ((0.18, 0.82), (0.18, 0.18), (0.34, 0.34), (0.34, 0.66)),
        ]
        for i in range(4):
            j = (i + 1) % 4
            ua, ub, uc, ud = crown_uv[i]
            tris.append((4 + i, 4 + j, 8 + j)); uvs.append((ua, ub, uc))
            tris.append((4 + i, 8 + j, 8 + i)); uvs.append((ua, uc, ud))
        rim_uv = [
            ((0.05, 0.05), (0.95, 0.05), (0.82, 0.18), (0.18, 0.18)),
            ((0.95, 0.05), (0.95, 0.95), (0.82, 0.82), (0.82, 0.18)),
            ((0.95, 0.95), (0.05, 0.95), (0.18, 0.82), (0.82, 0.82)),
            ((0.05, 0.95), (0.05, 0.05), (0.18, 0.18), (0.18, 0.82)),
        ]
        for i in range(4):
            j = (i + 1) % 4
            ua, ub, uc, ud = rim_uv[i]
            tris.append((i, j, 4 + j)); uvs.append((ua, ub, uc))
            tris.append((i, 4 + j, 4 + i)); uvs.append((ua, uc, ud))
        remapped_uvs = [
            ((0.04 + ua[0] * 0.92, 0.22 + ua[1] * 0.74),
             (0.04 + ub[0] * 0.92, 0.22 + ub[1] * 0.74),
             (0.04 + uc[0] * 0.92, 0.22 + uc[1] * 0.74))
            for (ua, ub, uc) in uvs
        ]
        tris.append((3, 2, 1)); remapped_uvs.append(((0.10, 0.04), (0.90, 0.04), (0.90, 0.17)))
        tris.append((3, 1, 0)); remapped_uvs.append(((0.10, 0.04), (0.90, 0.17), (0.10, 0.17)))
        self._add_shell(name, role, verts, tris, remapped_uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Cinder Imp (Rook Emberfang) Mesh Construction (~3,000 tris, -62% vs 7,934!)
# ---------------------------------------------------------------------------
def build_cinder_imp_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.006-0.012 gutters for 7px dilation!)
    r_head     = AtlasRect("head_skull",    "imp_face",       0.012, 0.680, 0.430, 0.988)
    r_r_fore   = AtlasRect("r_forearm",     "charred_lava",   0.446, 0.800, 0.720, 0.988)
    r_l_fore   = AtlasRect("l_forearm",     "charred_lava",   0.736, 0.800, 0.988, 0.988)
    r_l_thigh  = AtlasRect("l_thigh",       "thigh_banded",   0.446, 0.680, 0.720, 0.786)
    r_gem      = AtlasRect("emerald_clasp", "emerald_gem",    0.736, 0.680, 0.855, 0.786)
    r_torso    = AtlasRect("torso_skin",    "ash_skin",       0.870, 0.680, 0.988, 0.786)

    pool_flames = RectPool(build_grid_rects("flame", "flame_blade", 3, 3, 1, 0.010, 0.500, 0.510, 0.665, pad=0.006))
    pool_horns  = RectPool(build_grid_rects("horn",  "horn_grad",   5, 5, 1, 0.522, 0.500, 0.990, 0.665, pad=0.006))

    pool_cloth  = RectPool(build_grid_rects("cloth", "crimson_cloth", 12, 6, 2, 0.010, 0.305, 0.990, 0.488, pad=0.006))
    pool_char   = RectPool(build_grid_rects("char",  "charred_hand",  18, 9, 2, 0.010, 0.155, 0.990, 0.295, pad=0.006))
    pool_skin   = RectPool(build_grid_rects("skin",  "ash_skin",      10, 5, 2, 0.010, 0.010, 0.485, 0.145, pad=0.006))
    pool_claws  = RectPool(build_grid_rects("claw",  "bone_claw",     14, 7, 2, 0.498, 0.010, 0.990, 0.145, pad=0.006))

    atlas: list[AtlasRect] = (
        [r_head, r_r_fore, r_l_fore, r_l_thigh, r_gem, r_torso]
        + pool_flames.rects + pool_horns.rects + pool_cloth.rects
        + pool_char.rects + pool_skin.rects + pool_claws.rects
    )

    # -----------------------------------------------------------------------
    # 1. ATHLETIC IMP TORSO, NECK & SCULPTED HEAD + 3 UPWARD-SWEPT HORNS + EARS
    # -----------------------------------------------------------------------
    torso_pts = eval_catmull_rom([
        Vector((+0.025, +0.020, 0.390)),
        Vector((+0.052, +0.008, 0.510)),
        Vector((+0.090, -0.012, 0.640)),
        Vector((+0.128, -0.026, 0.728)),
    ], 5)
    torso_radii = [
        (0.068, 0.056), (0.058, 0.048), (0.080, 0.064), (0.078, 0.062), (0.042, 0.038),
    ]
    mb.add_curved_tube(
        "torso_skin", "ash_skin", torso_pts, torso_radii, sides=8,
        rect=r_torso, up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Sculpted mischievous grinning imp head (slightly bolder +10% scale matching cinder_imp.jpg!)
    head_center = Vector((+0.168, -0.068, 0.794))
    head_rot = Euler((math.radians(-11.0), math.radians(+15.0), math.radians(-14.0)), "XYZ")
    head_mat = head_rot.to_matrix().to_4x4()
    mb.add_sculpted_head(
        "head_skull", "imp_face", head_center, head_rot,
        rx=0.126, ry=0.124, rz=0.118, n_lon=16, n_lat=9, rect=r_head,
    )

    # 3 HUGE Upward-then-Back-Sweeping Charcoal-Tipped Ash-Bone Horns (matching cinder_imp.jpg silhouette!)
    horn_specs = [
        ("horn_top", [
            Vector((+0.000, -0.012, +0.068)),
            Vector((+0.018, +0.012, +0.165)),
            Vector((+0.072, +0.042, +0.236)),
            Vector((+0.145, +0.078, +0.258)),
        ], (0.058, 0.052), 0.032),
        ("horn_mid", [
            Vector((+0.032, +0.030, +0.048)),
            Vector((+0.095, +0.062, +0.132)),
            Vector((+0.172, +0.102, +0.172)),
            Vector((+0.242, +0.136, +0.166)),
        ], (0.050, 0.044), 0.028),
        ("horn_bot", [
            Vector((+0.042, +0.052, +0.002)),
            Vector((+0.112, +0.088, +0.062)),
            Vector((+0.184, +0.124, +0.084)),
            Vector((+0.242, +0.150, +0.064)),
        ], (0.040, 0.036), 0.024),
    ]
    for hname, hpts_local, r_root, tip_l in horn_specs:
        hpts_world = [head_center + (head_mat @ pt) for pt in eval_catmull_rom(hpts_local, 5)]
        r_curved = [
            (r_root[0] * ((1.0 - t * 0.80) ** 0.85), r_root[1] * ((1.0 - t * 0.80) ** 0.85))
            for t in np.linspace(0.0, 1.0, 5)
        ]
        mb.add_curved_tube(
            hname, "horn_grad", hpts_world, r_curved, sides=6,
            rect=pool_horns.take(hname, "horn_grad"),
            up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=tip_l,
        )

    # 2 Sharp Pointed Swept-Back Imp Ears!
    for side_sign, ename in [(-1.0, "ear_right"), (+1.0, "ear_left")]:
        e_pts = [
            head_center + (head_mat @ Vector((side_sign * 0.082, +0.002, +0.018))),
            head_center + (head_mat @ Vector((side_sign * 0.145, +0.035, +0.055))),
            head_center + (head_mat @ Vector((side_sign * 0.195, +0.068, +0.082))),
        ]
        mb.add_curved_tube(
            ename, "horn_grad", e_pts, [(0.028, 0.016), (0.018, 0.011), (0.006, 0.005)],
            sides=5, rect=pool_horns.take(ename, "horn_grad"),
            up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.018,
        )

    # -----------------------------------------------------------------------
    # 2. CRIMSON HIGH-COLLAR SLEEVELESS VEST + EMERALD CLASP + OBI + 2 SASH TAILS
    # -----------------------------------------------------------------------
    # Tall dramatic flared crimson collar framing head & neck
    collar_r_pts = eval_catmull_rom([
        Vector((+0.095, -0.068, 0.652)),
        Vector((+0.032, -0.028, 0.728)),
        Vector((-0.022, +0.020, 0.812)),
    ], 4)
    mb.add_curved_tube(
        "collar_right", "crimson_cloth", collar_r_pts,
        [(0.016, 0.034), (0.014, 0.052), (0.013, 0.058), (0.009, 0.034)],
        sides=6, rect=pool_cloth.take("collar_right", "crimson_cloth"),
        up_hint=Vector((-1, -0.5, 0)), smooth=True,
    )

    collar_l_pts = eval_catmull_rom([
        Vector((+0.125, -0.072, 0.648)),
        Vector((+0.205, -0.052, 0.684)),
        Vector((+0.258, -0.006, 0.706)),
    ], 4)
    mb.add_curved_tube(
        "collar_left", "crimson_cloth", collar_l_pts,
        [(0.016, 0.032), (0.014, 0.048), (0.013, 0.050), (0.009, 0.028)],
        sides=6, rect=pool_cloth.take("collar_left", "crimson_cloth"),
        up_hint=Vector((1, -0.5, 0)), smooth=True,
    )

    collar_b_pts = eval_catmull_rom([
        Vector((+0.002, +0.042, 0.788)),
        Vector((+0.098, +0.066, 0.772)),
        Vector((+0.206, +0.042, 0.722)),
    ], 4)
    mb.add_curved_tube(
        "collar_back", "crimson_cloth", collar_b_pts,
        [(0.013, 0.038), (0.014, 0.052), (0.014, 0.048), (0.012, 0.032)],
        sides=6, rect=pool_cloth.take("collar_back", "crimson_cloth"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )

    # Sleek sculpted sleeveless crimson vest panels hugging the torso
    vest_r_pts = eval_catmull_rom([
        Vector((+0.075, -0.056, 0.676)),
        Vector((+0.025, -0.062, 0.595)),
        Vector((-0.018, -0.040, 0.512)),
    ], 4)
    mb.add_curved_tube(
        "vest_front_r", "crimson_cloth", vest_r_pts,
        [(0.038, 0.020), (0.054, 0.022), (0.056, 0.020), (0.044, 0.016)],
        sides=6, rect=pool_cloth.take("vest_front_r", "crimson_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    vest_l_pts = eval_catmull_rom([
        Vector((+0.132, -0.058, 0.668)),
        Vector((+0.158, -0.056, 0.590)),
        Vector((+0.146, -0.038, 0.508)),
    ], 4)
    mb.add_curved_tube(
        "vest_front_l", "crimson_cloth", vest_l_pts,
        [(0.036, 0.018), (0.050, 0.020), (0.048, 0.019), (0.036, 0.015)],
        sides=6, rect=pool_cloth.take("vest_front_l", "crimson_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    vest_back_pts = eval_catmull_rom([
        Vector((+0.088, +0.036, 0.690)),
        Vector((+0.072, +0.054, 0.600)),
        Vector((+0.052, +0.044, 0.512)),
    ], 4)
    mb.add_curved_tube(
        "vest_back", "crimson_cloth", vest_back_pts,
        [(0.092, 0.032), (0.098, 0.034), (0.092, 0.032), (0.076, 0.026)],
        sides=6, rect=pool_cloth.take("vest_back", "crimson_cloth"),
        up_hint=Vector((0, 1, 0)), smooth=True,
    )

    # Faceted gleaming Emerald-Jade square gemstone clasp right at the sternum!
    clasp_center = Vector((+0.104, -0.074, 0.642))
    clasp_norm   = Vector((+0.25, -0.95, +0.18)).normalized()
    mb.add_bevel_gem(
        "emerald_clasp", "emerald_gem", clasp_center, clasp_norm,
        Vector((0, 0, 1)), half_w=0.026, half_h=0.026, depth=0.018, rect=r_gem,
    )

    # Thick wrapped crimson waist obi / sash band
    obi_pts = [
        Vector((+0.046, +0.016, 0.482)),
        Vector((+0.042, +0.014, 0.435)),
        Vector((+0.038, +0.012, 0.388)),
    ]
    mb.add_curved_tube(
        "waist_obi", "crimson_cloth", obi_pts,
        [(0.086, 0.072), (0.098, 0.080), (0.088, 0.072)],
        sides=8, rect=pool_cloth.take("waist_obi", "crimson_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Front & back martial skirt/loincloth flaps draping down over upper thighs
    mb.add_curved_tube(
        "loincloth_front", "crimson_cloth",
        [Vector((+0.038, -0.032, 0.422)), Vector((-0.012, -0.044, 0.365)), Vector((-0.068, -0.035, 0.308))],
        [(0.078, 0.028), (0.074, 0.022), (0.050, 0.015)],
        sides=6, rect=pool_cloth.take("loincloth_front", "crimson_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "loincloth_back", "crimson_cloth",
        [Vector((+0.038, +0.046, 0.422)), Vector((-0.010, +0.056, 0.362)), Vector((-0.058, +0.050, 0.306))],
        [(0.074, 0.026), (0.070, 0.020), (0.046, 0.014)],
        sides=6, rect=pool_cloth.take("loincloth_back", "crimson_cloth"),
        up_hint=Vector((0, 1, 0)), smooth=True,
    )

    # TWO LONG DRAMATIC BILLOWING CRIMSON SASH TAILS sweeping gracefully left (-X)!
    sash_u_pts = eval_catmull_rom([
        Vector((-0.018, +0.018, 0.432)),
        Vector((-0.130, +0.058, 0.460)),
        Vector((-0.265, +0.098, 0.492)),
        Vector((-0.375, +0.122, 0.458)),
        Vector((-0.432, +0.135, 0.398)),
    ], 6)
    sash_u_r = [(0.012, 0.034), (0.011, 0.046), (0.010, 0.054), (0.009, 0.050), (0.008, 0.034), (0.006, 0.012)]
    mb.add_curved_tube(
        "sash_tail_upper", "crimson_cloth", sash_u_pts, sash_u_r, sides=6,
        rect=pool_cloth.take("sash_tail_upper", "crimson_cloth"),
        up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.032,
        roll_degs=[10, 18, 16, 4, -10, -18],
    )

    sash_l_pts = eval_catmull_rom([
        Vector((-0.022, +0.022, 0.412)),
        Vector((-0.140, +0.068, 0.396)),
        Vector((-0.278, +0.112, 0.378)),
        Vector((-0.388, +0.138, 0.330)),
        Vector((-0.448, +0.150, 0.246)),
    ], 6)
    sash_l_r = [(0.012, 0.034), (0.011, 0.048), (0.010, 0.056), (0.009, 0.048), (0.008, 0.032), (0.006, 0.011)]
    mb.add_curved_tube(
        "sash_tail_lower", "crimson_cloth", sash_l_pts, sash_l_r, sides=6,
        rect=pool_cloth.take("sash_tail_lower", "crimson_cloth"),
        up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.034,
        roll_degs=[-8, -14, -12, 2, 12, 18],
    )

    # -----------------------------------------------------------------------
    # 3. RIGHT ARM (-X, VIEWER'S LEFT) + CHARRED LAVA FOREARM + 3 BLAZING FLAMES!
    # -----------------------------------------------------------------------
    r_ua_pts = [
        Vector((+0.028, -0.012, 0.655)),
        Vector((-0.055, -0.040, 0.640)),
        Vector((-0.138, -0.075, 0.625)),
    ]
    mb.add_curved_tube(
        "r_upper_arm", "ash_skin", r_ua_pts,
        [(0.042, 0.038), (0.034, 0.032), (0.040, 0.038)],
        sides=7, rect=pool_skin.take("r_upper_arm", "ash_skin"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )

    # Muscular charred volcanic-soot forearm laced with delicate glowing molten ember cracks!
    r_fa_pts = eval_catmull_rom([
        Vector((-0.105, -0.062, 0.628)),
        Vector((-0.195, -0.118, 0.630)),
        Vector((-0.280, -0.175, 0.648)),
    ], 5)
    mb.add_curved_tube(
        "r_forearm", "charred_lava", r_fa_pts,
        [(0.044, 0.042), (0.060, 0.054), (0.062, 0.056), (0.054, 0.050), (0.048, 0.044)],
        sides=8, rect=r_r_fore, up_hint=Vector((0, 0, 1)), smooth=True,
    )

    r_palm_c = Vector((-0.312, -0.205, 0.665))
    mb.add_curved_tube(
        "r_palm", "charred_hand",
        [Vector((-0.268, -0.172, 0.645)), r_palm_c, Vector((-0.352, -0.228, 0.692))],
        [(0.052, 0.044), (0.066, 0.046), (0.054, 0.036)],
        sides=7, rect=pool_char.take("r_palm", "charred_hand"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    mb.add_curved_tube(
        "r_thumb", "charred_hand",
        [Vector((-0.335, -0.210, 0.655)), Vector((-0.382, -0.232, 0.668)), Vector((-0.415, -0.225, 0.648))],
        [(0.025, 0.023), (0.020, 0.018), (0.015, 0.014)],
        sides=5, rect=pool_char.take("r_thumb", "charred_hand"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )
    mb.add_curved_tube(
        "r_thumb_claw", "bone_claw",
        [Vector((-0.408, -0.226, 0.652)), Vector((-0.432, -0.212, 0.625)), Vector((-0.438, -0.195, 0.592))],
        [(0.016, 0.014), (0.011, 0.010), (0.004, 0.004)],
        sides=5, rect=pool_claws.take("r_thumb_claw", "bone_claw"),
        up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.014,
    )

    # 3 ICONIC SPLAYED CHARRED CLAW FINGERS + CURVED IVORY CLAWS + 3 BLAZING CRESCENT FLAMES!
    r_claw_flame_specs = [
        (0, [
            Vector((-0.342, -0.220, 0.688)),
            Vector((-0.402, -0.242, 0.742)),
            Vector((-0.412, -0.232, 0.802)),
        ], [
            Vector((-0.410, -0.234, 0.792)),
            Vector((-0.398, -0.215, 0.838)),
            Vector((-0.372, -0.192, 0.865)),
        ], [
            Vector((-0.408, -0.226, 0.812)),
            Vector((-0.368, -0.205, 0.902)),
            Vector((-0.282, -0.172, 0.972)),
            Vector((-0.178, -0.138, 1.002)),
            Vector((-0.088, -0.112, 0.985)),
        ], [(0.013, 0.032), (0.014, 0.048), (0.012, 0.048), (0.009, 0.032), (0.005, 0.012)]),

        (1, [
            Vector((-0.312, -0.225, 0.692)),
            Vector((-0.345, -0.250, 0.752)),
            Vector((-0.332, -0.238, 0.810)),
        ], [
            Vector((-0.334, -0.240, 0.798)),
            Vector((-0.312, -0.218, 0.840)),
            Vector((-0.280, -0.195, 0.862)),
        ], [
            Vector((-0.324, -0.228, 0.814)),
            Vector((-0.272, -0.200, 0.892)),
            Vector((-0.188, -0.165, 0.945)),
            Vector((-0.092, -0.132, 0.960)),
            Vector((-0.012, -0.108, 0.940)),
        ], [(0.013, 0.030), (0.013, 0.044), (0.011, 0.044), (0.008, 0.028), (0.005, 0.011)]),

        (2, [
            Vector((-0.280, -0.220, 0.684)),
            Vector((-0.286, -0.245, 0.738)),
            Vector((-0.258, -0.232, 0.782)),
        ], [
            Vector((-0.262, -0.234, 0.772)),
            Vector((-0.238, -0.212, 0.808)),
            Vector((-0.205, -0.190, 0.824)),
        ], [
            Vector((-0.252, -0.220, 0.784)),
            Vector((-0.198, -0.192, 0.848)),
            Vector((-0.122, -0.160, 0.886)),
            Vector((-0.040, -0.132, 0.892)),
            Vector((+0.030, -0.112, 0.870)),
        ], [(0.012, 0.026), (0.012, 0.038), (0.010, 0.038), (0.007, 0.024), (0.005, 0.010)]),
    ]
    for fi, fpts, cpts, flpts, flw in r_claw_flame_specs:
        mb.add_curved_tube(
            f"r_fin_{fi}", "charred_hand", eval_catmull_rom(fpts, 4),
            [(0.025, 0.023), (0.022, 0.020), (0.020, 0.018), (0.017, 0.016)],
            sides=5, rect=pool_char.take(f"r_fin_{fi}", "charred_hand"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )
        mb.add_curved_tube(
            f"r_claw_{fi}", "bone_claw", cpts,
            [(0.018, 0.016), (0.013, 0.011), (0.005, 0.005)],
            sides=5, rect=pool_claws.take(f"r_claw_{fi}", "bone_claw"),
            up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.014,
        )
        mb.add_curved_tube(
            f"flame_blade_{fi}", "flame_blade", eval_catmull_rom(flpts, 5), flw, sides=6,
            rect=pool_flames.take(f"flame_blade_{fi}", "flame_blade"),
            up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.028,
        )

    # -----------------------------------------------------------------------
    # 4. LEFT ARM (+X, VIEWER'S RIGHT) + CHARRED LAVA FOREARM + 2-FINGER SIGN!
    # -----------------------------------------------------------------------
    # Clean separate upper arm + elbow bulb + straight-gently-curved forearm -> ZERO elbow fold crossings!
    l_elbow = Vector((+0.285, -0.078, 0.494))
    mb.add_curved_tube(
        "l_upper_arm", "ash_skin",
        [Vector((+0.135, -0.018, 0.615)), Vector((+0.212, -0.048, 0.548)), l_elbow],
        [(0.038, 0.036), (0.033, 0.031), (0.040, 0.038)],
        sides=7, rect=pool_skin.take("l_upper_arm", "ash_skin"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )

    # Charred volcanic elbow/forearm extending cleanly forward-up into wrist (gentle arc, ZERO U-turn pinch!)
    l_fa_pts = [
        Vector((+0.308, -0.082, 0.492)),
        Vector((+0.296, -0.118, 0.520)),
        Vector((+0.272, -0.156, 0.556)),
    ]
    mb.add_curved_tube(
        "l_forearm", "charred_lava", l_fa_pts,
        [(0.052, 0.048), (0.054, 0.050), (0.042, 0.038)],
        sides=8, rect=r_l_fore, up_hint=Vector((0, 0, 1)), smooth=True,
    )

    l_palm_c = Vector((+0.258, -0.172, 0.584))
    mb.add_curved_tube(
        "l_palm", "charred_hand",
        [Vector((+0.272, -0.152, 0.548)), l_palm_c, Vector((+0.252, -0.180, 0.612))],
        [(0.040, 0.036), (0.045, 0.035), (0.037, 0.029)],
        sides=7, rect=pool_char.take("l_palm", "charred_hand"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Two straight upright parallel fingers (martial sword-finger sign!) with bone claws!
    for fi, x_off in [(0, -0.013), (1, +0.013)]:
        p0 = Vector((+0.252 + x_off, -0.180, 0.602))
        p1 = Vector((+0.250 + x_off, -0.186, 0.662))
        p2 = Vector((+0.249 + x_off, -0.188, 0.712))
        mb.add_curved_tube(
            f"l_fin_up_{fi}", "charred_hand", [p0, p1],
            [(0.015, 0.015), (0.013, 0.013)],
            sides=5, rect=pool_char.take(f"l_fin_up_{fi}", "charred_hand"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )
        mb.add_curved_tube(
            f"l_claw_up_{fi}", "bone_claw", [p1 - Vector((0, 0, 0.008)), p2],
            [(0.013, 0.013), (0.004, 0.004)],
            sides=5, rect=pool_claws.take(f"l_claw_up_{fi}", "bone_claw"),
            up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.014,
        )

    mb.add_curved_tube(
        "l_thumb_curl", "charred_hand",
        [Vector((+0.238, -0.174, 0.572)), Vector((+0.214, -0.190, 0.592))],
        [(0.017, 0.016), (0.013, 0.012)],
        sides=5, rect=pool_char.take("l_thumb_curl", "charred_hand"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )
    mb.add_curved_tube(
        "l_thumb_claw", "bone_claw",
        [Vector((+0.216, -0.190, 0.592)), Vector((+0.196, -0.200, 0.598))],
        [(0.012, 0.011), (0.004, 0.004)],
        sides=5, rect=pool_claws.take("l_thumb_claw", "bone_claw"),
        up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.010,
    )
    mb.add_curved_tube(
        "l_curled_lower", "charred_hand",
        [Vector((+0.268, -0.178, 0.578)), Vector((+0.232, -0.194, 0.572))],
        [(0.022, 0.018), (0.017, 0.015)],
        sides=5, rect=pool_char.take("l_curled_lower", "charred_hand"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 5. DYNAMIC DIGITIGRADE LUNGE LEGS, 4 BLACK THIGH BANDS & CLAWED FEET!
    # -----------------------------------------------------------------------
    # RIGHT LEG (-X, viewer's LEFT — long extended diagonal lunge leg planted flat at Z=0!)
    r_hip  = Vector((-0.005, +0.008, 0.395))
    r_knee = Vector((-0.145, -0.025, 0.278))
    r_hock = Vector((-0.268, -0.016, 0.212))
    r_ank  = Vector((-0.324, -0.048, 0.080))
    r_foot = Vector((-0.334, -0.078, 0.034))

    mb.add_curved_tube(
        "r_thigh", "ash_skin", [r_hip, r_knee, r_hock],
        [(0.064, 0.058), (0.048, 0.044), (0.036, 0.034)],
        sides=7, rect=pool_skin.take("r_thigh", "ash_skin"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "r_shin", "ash_skin", [r_hock + Vector((0.018, 0.002, 0.012)), r_ank, r_foot],
        [(0.034, 0.032), (0.032, 0.030), (0.052, 0.034)],
        sides=7, rect=pool_skin.take("r_shin", "ash_skin"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Right chunky 3-toed clawed foot grounded cleanly on Z = 0.0!
    r_foot_specs = [
        (0, Vector((-0.382, -0.105, 0.030)), Vector((-0.410, -0.128, 0.010))),
        (1, Vector((-0.338, -0.125, 0.030)), Vector((-0.344, -0.158, 0.010))),
        (2, Vector((-0.292, -0.112, 0.030)), Vector((-0.274, -0.138, 0.010))),
    ]
    for ti, toe_mid, claw_tip in r_foot_specs:
        t_root = r_foot + Vector((0.0, 0.0, 0.002))
        mb.add_curved_tube(
            f"r_toe_{ti}", "charred_hand", [t_root, toe_mid],
            [(0.026, 0.024), (0.022, 0.020)],
            sides=5, rect=pool_char.take(f"r_toe_{ti}", "charred_hand"),
            up_hint=Vector((0, 0, 1)), smooth=True,
        )
        mb.add_curved_tube(
            f"r_foot_claw_{ti}", "bone_claw", [toe_mid, claw_tip],
            [(0.022, 0.020), (0.006, 0.006)],
            sides=5, rect=pool_claws.take(f"r_foot_claw_{ti}", "bone_claw"),
            up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.015,
        )

    # LEFT LEG (+X, viewer's RIGHT — sharply bent martial knee with 4 ICONIC BLACK THIGH BANDS!)
    # Split cleanly at the sharp hock bend (`l_calf_upper` + `l_calf_lower`) -> ZERO bend pinching!
    l_hip  = Vector((+0.072, +0.012, 0.390))
    l_knee = Vector((+0.312, -0.028, 0.315))
    l_hock = Vector((+0.158, +0.042, 0.168))
    l_foot = Vector((+0.238, +0.018, 0.036))

    mb.add_curved_tube(
        "l_thigh", "thigh_banded",
        [l_hip, l_hip.lerp(l_knee, 0.50) + Vector((0, -0.010, 0.014)), l_knee],
        [(0.068, 0.062), (0.056, 0.052), (0.044, 0.042)],
        sides=8, rect=r_l_thigh, up_hint=Vector((0, 0, 1)), smooth=True,
    )
    mb.add_curved_tube(
        "l_calf_upper", "ash_skin",
        [l_knee + Vector((-0.016, 0.005, -0.004)), l_hock],
        [(0.042, 0.040), (0.032, 0.030)],
        sides=7, rect=pool_skin.take("l_calf_upper", "ash_skin"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )
    mb.add_curved_tube(
        "l_calf_lower", "ash_skin",
        [l_hock + Vector((-0.006, 0.004, 0.006)), l_foot],
        [(0.031, 0.029), (0.052, 0.034)],
        sides=7, rect=pool_skin.take("l_calf_lower", "ash_skin"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )

    l_foot_specs = [
        (0, Vector((+0.290, -0.016, 0.030)), Vector((+0.328, -0.036, 0.012))),
        (1, Vector((+0.308, +0.022, 0.030)), Vector((+0.348, +0.020, 0.012))),
        (2, Vector((+0.286, +0.056, 0.030)), Vector((+0.320, +0.072, 0.012))),
    ]
    for ti, toe_mid, claw_tip in l_foot_specs:
        t_root = l_foot + Vector((0.0, 0.0, 0.002))
        mb.add_curved_tube(
            f"l_toe_{ti}", "charred_hand", [t_root, toe_mid],
            [(0.026, 0.024), (0.022, 0.020)],
            sides=5, rect=pool_char.take(f"l_toe_{ti}", "charred_hand"),
            up_hint=Vector((0, 0, 1)), smooth=True,
        )
        mb.add_curved_tube(
            f"l_foot_claw_{ti}", "bone_claw", [toe_mid, claw_tip],
            [(0.022, 0.020), (0.006, 0.006)],
            sides=5, rect=pool_claws.take(f"l_foot_claw_{ti}", "bone_claw"),
            up_hint=Vector((0, 0, 1)), smooth=True, tip_point_len=0.015,
        )

    # -----------------------------------------------------------------------
    # Normalize strictly to Z_min == 0.0, center XY at (0,0), max_extent == 1.0
    # -----------------------------------------------------------------------
    pts = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    bmin = pts.min(axis=0)
    bmax = pts.max(axis=0)
    dims = bmax - bmin
    sc = 1.0 / float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    z0 = bmin[2]

    norm_verts = [
        Vector(((v.x - cx) * sc, (v.y - cy) * sc, (v.z - z0) * sc))
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        tri_uvs = mb.face_uvs[fi]
        for li, uv in zip(poly.loop_indices, tri_uvs):
            uv_layer.data[li].uv = uv

    mesh.validate(verbose=False)
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    ndims = (dims * sc).round(4).tolist()
    print(f"      Normalized dims (W x D x H): {ndims[0]:.4f} x {ndims[1]:.4f} x {ndims[2]:.4f}")
    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural High-Craft 4 x 1024x1024 PBR Textures (7px UV Gutter Dilation!)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    ys = np.linspace(0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0, grid_x, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = g[yi[:, None], xi[None, :]]
    v10 = g[yi[:, None], xi[None, :] + 1]
    v01 = g[yi[:, None] + 1, xi[None, :]]
    v11 = g[yi[:, None] + 1, xi[None, :] + 1]
    v0 = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    v1 = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return v0 * (1.0 - fy[:, None]) + v1 * fy[:, None]


def fbm_2d(h: int, w: int, base_grid: int, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    norm = 0.0
    for o in range(octaves):
        g = max(2, base_grid * (2 ** o))
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 137)
        norm += amp
        amp *= 0.5
    return acc / norm


def ridged_cracks_2d(h: int, w: int, base_grid: int, seed: int) -> np.ndarray:
    """Delicate razor-sharp branching molten volcanic fissure network [0..1]."""
    n1 = fbm_2d(h, w, base_grid, 3, seed)
    n2 = fbm_2d(h, w, base_grid * 2, 3, seed + 77)
    r1 = 1.0 - np.abs(n1 * 2.0 - 1.0)
    r2 = 1.0 - np.abs(n2 * 2.0 - 1.0)
    c1 = np.clip((r1 - 0.920) / 0.080, 0.0, 1.0) ** 1.7
    c2 = np.clip((r2 - 0.935) / 0.065, 0.0, 1.0) ** 1.9
    return np.clip(np.maximum(c1, c2 * 0.78), 0.0, 1.0)


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    n = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(n * 0.5 + 0.5, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.35, 0.30, 0.28], dtype=np.float32)
    ao     = np.full((H, W), 0.90, dtype=np.float32)
    rough  = np.full((H, W), 0.72, dtype=np.float32)
    metal  = np.full((H, W), 0.05, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 14, 4, seed=651)
    n_med   = fbm_2d(H, W, 42, 3, seed=661)
    n_fine  = fbm_2d(H, W, 128, 2, seed=673)
    cracks  = ridged_cracks_2d(H, W, 18, seed=683)

    ASH_HI   = np.array([0.82, 0.77, 0.72], dtype=np.float32)
    ASH_MID  = np.array([0.66, 0.61, 0.56], dtype=np.float32)
    ASH_LO   = np.array([0.44, 0.39, 0.35], dtype=np.float32)

    SOOT_HI  = np.array([0.21, 0.17, 0.16], dtype=np.float32)
    SOOT_LO  = np.array([0.08, 0.07, 0.07], dtype=np.float32)

    CRIM_HI  = np.array([0.74, 0.12, 0.13], dtype=np.float32)
    CRIM_LO  = np.array([0.26, 0.03, 0.04], dtype=np.float32)

    BONE_HI  = np.array([0.92, 0.85, 0.72], dtype=np.float32)
    BONE_LO  = np.array([0.55, 0.45, 0.34], dtype=np.float32)

    # 7px bleed guarantees clean 6px+ UV gutter dilation with zero material seam bleed!
    def rect_px(r: AtlasRect, bleed: int = 7):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        return x0, y0, x1, y1

    def local_uv_grid(r: AtlasRect, x0: int, y0: int, x1: int, y1: int):
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        uu = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        vv = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        return np.broadcast_to(uu, (y1 - y0, x1 - x0)), np.broadcast_to(vv, (y1 - y0, x1 - x0))

    def paint_ash_skin(x0, y0, x1, y1, uu, vv):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = ASH_LO[None, None, :] * (1.0 - t[:, :, None]) + ASH_HI[None, None, :] * t[:, :, None]
        col *= (0.94 + 0.10 * nf[:, :, None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.68 + 0.14 * (1.0 - nm), 0.52, 0.88)
        metal[y0:y1, x0:x1]  = 0.03
        ao[y0:y1, x0:x1]     = np.clip(0.94 - 0.10 * (1.0 - nd), 0.72, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.08 * nd + 0.05 * nf, 0.0, 1.0)

    def paint_charred(x0, y0, x1, y1, uu, vv, lava_strength=0.0):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        cr = cracks[y0:y1, x0:x1]

        t = np.clip(0.50 * nm + 0.35 * nd + 0.15 * nf, 0.0, 1.0)
        col = SOOT_LO[None, None, :] * (1.0 - t[:, :, None]) + SOOT_HI[None, None, :] * t[:, :, None]
        h_val = 0.54 + 0.14 * nm + 0.10 * nd - 0.22 * cr
        r_val = 0.84 + 0.12 * (1.0 - nm)
        a_val = 0.90 - 0.18 * (1.0 - nd)

        if lava_strength > 0.0:
            # Organic ash-to-charred transition near elbow root (V < 0.20)
            soot_mask = np.clip((vv - 0.05) / 0.18, 0.0, 1.0)
            ash_c = ASH_MID[None, None, :] * (0.85 + 0.25 * nd[:, :, None])
            col = ash_c * (1.0 - soot_mask[:, :, None]) + col * soot_mask[:, :, None]

            # Delicate molten orange-ember fissures inside charred volcanic crust!
            v_band = np.clip((vv - 0.12) / 0.12, 0.0, 1.0) * np.clip((0.96 - vv) / 0.12, 0.0, 1.0)
            lava = cr * v_band * lava_strength
            lava_col = np.zeros_like(col)
            lava_col[:, :, 0] = 0.98
            lava_col[:, :, 1] = 0.32 + 0.42 * lava
            lava_col[:, :, 2] = 0.02 + 0.08 * (lava ** 2)
            col = col * (1.0 - lava[:, :, None]) + lava_col * lava[:, :, None]
            emiss[y0:y1, x0:x1, 0] = np.clip(lava * 1.15, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 1] = np.clip((lava ** 1.15) * 0.48, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 2] = np.clip((lava ** 1.8) * 0.06, 0.0, 1.0)
            r_val = r_val * (1.0 - 0.65 * lava) + 0.22 * lava
            h_val -= 0.26 * lava

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(r_val, 0.20, 0.96)
        metal[y0:y1, x0:x1]  = 0.08
        ao[y0:y1, x0:x1]     = np.clip(a_val, 0.45, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_val, 0.0, 1.0)

    def paint_imp_face(x0, y0, x1, y1, uu, vv):
        paint_ash_skin(x0, y0, x1, y1, uu, vv)
        col = albedo[y0:y1, x0:x1].copy()
        em  = np.zeros_like(col)
        rg  = rough[y0:y1, x0:x1].copy()
        ht  = height[y0:y1, x0:x1].copy()
        ao_ = ao[y0:y1, x0:x1].copy()

        du = uu - 0.50
        adu = np.abs(du)

        # Shadowed furrowed brow & cheek hollows for expressive dramatic contrast
        brow_shade = np.exp(-((vv - 0.59) / 0.075) ** 2) * np.exp(-((adu - 0.095) / 0.12) ** 2)
        col *= (1.0 - 0.36 * brow_shade[:, :, None])
        ao_ *= (1.0 - 0.30 * brow_shade)

        # --- FIERCE SLANTED BLAZING AMBER-GOLD EYES ---
        ec_u, ec_v = 0.095, 0.530
        ang = math.radians(31.0)
        ca, sa = math.cos(ang), math.sin(ang)
        ex = (adu - ec_u) * ca + (vv - ec_v) * sa
        ey = -(adu - ec_u) * sa + (vv - ec_v) * ca
        taper = np.clip(1.0 - (ex / 0.078) ** 2, 0.0, 1.0)
        eye_dist = np.abs(ey) / (0.036 * np.sqrt(taper + 1e-4) + 1e-4)
        in_eye = (np.abs(ex) < 0.076) & (eye_dist < 1.0)
        in_rim = (np.abs(ex) < 0.088) & (np.abs(ey) < (0.048 * np.sqrt(np.clip(1.0 - (ex / 0.090) ** 2, 0.0, 1.0)) + 0.006)) & (~in_eye)

        col[in_rim] = np.array([0.05, 0.04, 0.04], dtype=np.float32)
        rg[in_rim]  = 0.72
        ht[in_rim]  = 0.36

        ed_clamped = np.clip(eye_dist, 0.0, 1.0)
        e_core = (1.0 - ed_clamped) ** 0.72
        pupil = (np.abs(ex + 0.005) < 0.009) & (np.abs(ey) < 0.023) & in_eye

        col[:, :, 0] = np.where(in_eye, np.clip(0.98 + 0.02 * e_core, 0.0, 1.0), col[:, :, 0])
        col[:, :, 1] = np.where(in_eye, np.clip(0.32 + 0.68 * e_core, 0.0, 1.0), col[:, :, 1])
        col[:, :, 2] = np.where(in_eye, np.clip(0.02 + 0.28 * (e_core ** 2.0), 0.0, 1.0), col[:, :, 2])
        em[:, :, 0]  = np.where(in_eye, np.clip(0.92 + 0.08 * e_core, 0.0, 1.0), em[:, :, 0])
        em[:, :, 1]  = np.where(in_eye, np.clip(0.30 + 0.68 * e_core, 0.0, 1.0), em[:, :, 1])
        em[:, :, 2]  = np.where(in_eye, np.clip(0.01 + 0.24 * (e_core ** 1.9), 0.0, 1.0), em[:, :, 2])
        rg[in_eye]   = 0.10
        ht[in_eye]   = 0.64

        col[pupil] = np.array([0.05, 0.02, 0.01], dtype=np.float32)
        em[pupil]  = 0.0

        # --- WICKED WIDE SERRATED FANG GRIN (clean bold triangular teeth!) ---
        mouth_center_v = 0.305 + 0.155 * ((adu / 0.172) ** 1.45)
        mouth_half_h   = 0.052 * np.clip(1.0 - (adu / 0.175) ** 2, 0.0, 1.0) ** 0.72
        dm_v = vv - mouth_center_v
        in_mouth_outer = (adu < 0.178) & (np.abs(dm_v) < (mouth_half_h + 0.0085))
        in_mouth_inner = (adu < 0.170) & (np.abs(dm_v) < mouth_half_h)

        col[in_mouth_outer] = np.array([0.07, 0.05, 0.05], dtype=np.float32)
        ao_[in_mouth_outer] = 0.42
        ht[in_mouth_outer]  = 0.30

        # Bold crisp V-serrated fang dividers (8 sharp fangs across grin!)
        tooth_wave = np.abs(np.sin(du * math.pi * 22.0))
        is_tooth_line = in_mouth_inner & (tooth_wave < 0.14)
        is_tooth_white = in_mouth_inner & (~is_tooth_line)

        tooth_shade = 0.88 + 0.12 * (1.0 - np.abs(dm_v) / (mouth_half_h + 1e-4))
        col[:, :, 0] = np.where(is_tooth_white, np.clip(0.93 * tooth_shade, 0.0, 1.0), col[:, :, 0])
        col[:, :, 1] = np.where(is_tooth_white, np.clip(0.88 * tooth_shade, 0.0, 1.0), col[:, :, 1])
        col[:, :, 2] = np.where(is_tooth_white, np.clip(0.80 * tooth_shade, 0.0, 1.0), col[:, :, 2])
        rg[is_tooth_white] = 0.32
        ht[is_tooth_white] = 0.56

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = rg
        height[y0:y1, x0:x1] = ht
        ao[y0:y1, x0:x1]     = ao_

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "imp_face":
            paint_imp_face(x0, y0, x1, y1, uu, vv)

        elif r.role == "ash_skin":
            paint_ash_skin(x0, y0, x1, y1, uu, vv)

        elif r.role == "thigh_banded":
            paint_ash_skin(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            rg  = rough[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            band_mask = np.zeros_like(vv, dtype=bool)
            for vc in [0.28, 0.43, 0.58, 0.73]:
                band_mask |= (np.abs(vv - vc) < 0.042)
            col[band_mask] = np.array([0.07, 0.07, 0.08], dtype=np.float32)
            rg[band_mask]  = 0.52
            ht[band_mask]  = 0.64
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1]  = rg
            height[y0:y1, x0:x1] = ht

        elif r.role == "horn_grad":
            nm = n_macro[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            tip_t = np.clip((vv - 0.34) / 0.60, 0.0, 1.0) ** 1.25
            base_c = ASH_LO[None, None, :] * (1.0 - nm[:, :, None]) + ASH_HI[None, None, :] * nm[:, :, None]
            tip_c  = np.array([0.22, 0.14, 0.10], dtype=np.float32)[None, None, :] * (0.78 + 0.40 * nd[:, :, None])
            flute = 0.5 + 0.5 * np.sin(uu * math.pi * 14.0 + nd * 2.0)
            col = base_c * (1.0 - tip_t[:, :, None]) + tip_c * tip_t[:, :, None]
            col *= (0.92 + 0.12 * flute[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(0.56 + 0.18 * (1.0 - tip_t) + 0.08 * nf, 0.38, 0.85)
            metal[y0:y1, x0:x1]  = 0.04
            ao[y0:y1, x0:x1]     = np.clip(0.92 - 0.14 * (1.0 - flute), 0.60, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.12 * flute + 0.06 * nf, 0.0, 1.0)

        elif r.role == "charred_lava":
            paint_charred(x0, y0, x1, y1, uu, vv, lava_strength=1.0)

        elif r.role == "charred_hand":
            paint_charred(x0, y0, x1, y1, uu, vv, lava_strength=0.14)

        elif r.role == "bone_claw":
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            t = np.clip(vv * 0.78 + 0.22 * nd, 0.0, 1.0)
            col = BONE_LO[None, None, :] * (1.0 - t[:, :, None]) + BONE_HI[None, None, :] * t[:, :, None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(0.32 + 0.18 * (1.0 - vv) + 0.08 * nf, 0.22, 0.65)
            metal[y0:y1, x0:x1]  = 0.04
            ao[y0:y1, x0:x1]     = np.clip(0.84 + 0.16 * vv, 0.72, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.52 + 0.08 * nf, 0.0, 1.0)

        elif r.role == "crimson_cloth":
            nm = n_macro[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            weave = 0.5 + 0.25 * np.sin(uu * 240.0) * np.sin(vv * 240.0)
            t = np.clip(0.45 * nm + 0.35 * nd + 0.20 * weave, 0.0, 1.0)
            col = CRIM_LO[None, None, :] * (1.0 - t[:, :, None]) + CRIM_HI[None, None, :] * t[:, :, None]
            edge_d = np.minimum(uu, 1.0 - uu)
            hem = np.clip((0.08 - edge_d) / 0.08, 0.0, 1.0)
            col *= (1.0 - 0.28 * hem[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(0.84 + 0.10 * nf, 0.72, 0.96)
            metal[y0:y1, x0:x1]  = 0.02
            ao[y0:y1, x0:x1]     = np.clip(0.92 - 0.20 * hem - 0.10 * (1.0 - nm), 0.55, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.10 * weave + 0.08 * nd, 0.0, 1.0)

        elif r.role == "emerald_gem":
            du = (uu - 0.50) * 2.0
            dv = (vv - 0.59) / 0.37
            d_box = np.maximum(np.abs(du), np.abs(dv))
            is_table = d_box < 0.38
            is_rim   = (d_box > 0.76) | (vv < 0.20)
            col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
            col[:, :, 0] = np.where(is_table, 0.28, 0.10)
            col[:, :, 1] = np.where(is_table, 0.90, 0.58)
            col[:, :, 2] = np.where(is_table, 0.64, 0.38)
            col[is_rim]  = np.array([0.48, 0.42, 0.24], dtype=np.float32)
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1]  = np.where(is_rim, 0.34, 0.10)
            metal[y0:y1, x0:x1]  = np.where(is_rim, 0.72, 0.08)
            ao[y0:y1, x0:x1]     = 0.98
            height[y0:y1, x0:x1] = np.where(is_table, 0.75, 0.45)

        elif r.role == "flame_blade":
            # Blazing incandescent golden-yellow -> fiery tangerine -> vivid orange-red streaks!
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            streak = 0.5 + 0.5 * np.sin((uu * 4.5 + nd * 1.5) * math.pi * 2.0)
            core = np.clip(1.0 - vv * 0.92, 0.0, 1.0) ** 0.72 * (0.65 + 0.35 * streak)
            tip_red = np.clip((vv - 0.58) / 0.42, 0.0, 1.0) ** 1.15

            c_hot = np.array([1.00, 0.96, 0.42], dtype=np.float32)
            c_mid = np.array([1.00, 0.58, 0.04], dtype=np.float32)
            c_tip = np.array([0.92, 0.24, 0.02], dtype=np.float32)

            col = c_mid[None, None, :] * (1.0 - core[:, :, None]) + c_hot[None, None, :] * core[:, :, None]
            col = col * (1.0 - tip_red[:, :, None]) + c_tip[None, None, :] * tip_red[:, :, None]

            em = np.zeros_like(col)
            em[:, :, 0] = np.clip(0.70 + 0.30 * core + 0.18 * streak, 0.0, 1.0)
            em[:, :, 1] = np.clip(0.24 + 0.68 * core + 0.18 * streak * (1.0 - tip_red * 0.8), 0.0, 1.0)
            em[:, :, 2] = np.clip(0.02 + 0.26 * (core ** 1.7), 0.0, 1.0)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.32
            metal[y0:y1, x0:x1]  = 0.0
            ao[y0:y1, x0:x1]     = 1.0
            height[y0:y1, x0:x1] = np.clip(0.50 + 0.18 * streak + 0.06 * nf, 0.0, 1.0)

    normal = height_to_normal(height, strength=2.6)
    orm = np.stack([ao, rough, metal], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(albedo, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(normal, normal_path)
    save_rgb(emiss, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Blender 5.3 OPAQUE PBR Material Graph (Packed into GLB)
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
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.05

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale 2x5)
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
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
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

    world = bpy.data.worlds.new("CinderImp_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.44, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.65, -2.10, 2.25), t, 155.0, 1.5, (1.00, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t,  95.0, 1.8, (0.94, 0.97, 1.00))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.95), t, 125.0, 1.6, (1.00, 0.95, 0.92))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.40), t,  90.0, 1.6, (0.96, 0.98, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.19), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="cinder_imp_proof_"))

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

    im_3q = render_view("portrait_3q", (-0.34, -1.42, 0.62), (0.0, 0.0, 0.50), lens=44.0)
    im_front = render_view("front", (0.0, -1.60, 0.54), (0.0, 0.0, 0.50), lens=46.0)
    im_back_3q = render_view("side_back", (1.20, 1.24, 0.72), (0.0, 0.0, 0.50), lens=46.0)

    # BOPIS Cart 2.0m Comparison (LEFT: Original from station.glb vs RIGHT: New OPAQUE PBR)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "cinder_imp":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find cinder_imp in station.glb"

    orig_obj.parent = None
    orig_obj.location = (0, 0, 0)
    orig_obj.rotation_euler = (0, 0, 0)
    orig_obj.scale = (1, 1, 1)
    verts = [Vector(v.co) for v in orig_obj.data.vertices]
    bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
    bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for v in orig_obj.data.vertices:
        v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
    orig_obj.data.update()
    orig_obj.name = "orig_cinder_imp"

    existing = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.data.objects if o not in existing and o.type == "MESH"]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.0)
    new_obj.scale = (1.0, 1.0, 1.0)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.20, 0.20), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.15, 0.13, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.17, 0.15, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.92), vfov_deg=75.0)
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
        for txt, cx_i in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_i - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(38, 18, 16), outline=(232, 118, 42))
            draw.text((x0 + 7, y0 + 3), txt, fill=(255, 244, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_STATION_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (cinder_imp.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (28, 18, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(46, 20, 20))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(235, 118, 40), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_STATION_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Cinder Imp / Rook Emberfang (cinder_imp, Gallery #65, Forge) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(255, 244, 232), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(224, 192, 178), font=f_sub,
    )

    row_meta = [
        ("COLOR", (168, 42, 28), 1),
        ("GRAYSCALE (Rec.709)", (58, 54, 56), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(255, 246, 238, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(52, 26, 24))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(252, 240, 232), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(138, 76, 62), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Cinder Imp (Rook Emberfang) mesh...")
    obj, atlas, shells_info = build_cinder_imp_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 GLB...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Rook Emberfang (Cinder Imp)",
        "gallery_source": "#65",
        "department": "Forge",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_station_glb": {
            "original_triangles": ORIG_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_STATION_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_STATION_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
