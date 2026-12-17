#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Cube Savant (Vessa Quell, Gallery #69, Decoder)

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for cube_savant:
  - Target budget: ~2,200-3,200 tris (~50% reduction vs 5,268 packed attic.glb tris!)
  - 1 OPAQUE PBR material (M_CubeSavant), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with generous UV padding & 7px gutter dilation for zero material seam bleed
  - Exact engine root node name: "cube_savant"
  - Exact extras: {"model": "cube_savant", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to cube_savant.jpg & attic.glb canonical footprint (~0.429 x 0.301 x 1.000):
      1. Sleek elongated swept-back lavender-grey alien cranium with calm almond silver eyes,
         serene expression, long 4-ringed slender neck, and metallic silver neck band
      2. Tailored off-white woven-linen high-collar sci-fi tunic with crisp asymmetric crimson
         piping, high-slit angular coat-tail panels, flared right cuff, and left arm tucked
         elegantly behind her waist
      3. Slender lavender-grey right hand held palm-up cradling the iconic 3D crimson-red
         wireframe cube (12 crisp struts + delicate axial containment filament so the gleaming
         glossy jet-black singularity orb forms 1 connected contact assembly with zero floaters!)
      4. Dark charcoal vertically-ribbed leggings accented with vertical rows of metallic
         silver oval eyelets, tucked into sleek glossy pearl-white wedge-heel boots with
         verified flat bottom soles grounded rock-solid at Z=0.0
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cube_savant"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cube_savant.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "cube_savant"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_CubeSavant"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_ATTIC_TRIS = 5268
ORIG_ATTIC_DIMS = [0.4287, 0.3008, 1.0]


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


def _sub_rect_uvs(col: int, row: int, cols: int, rows: int, pad: float = 0.05) -> tuple[float, float, float, float]:
    cw = 1.0 / cols
    ch = 1.0 / rows
    u0 = col * cw + pad * cw
    u1 = (col + 1) * cw - pad * cw
    v0 = 1.0 - (row + 1) * ch + pad * ch
    v1 = 1.0 - row * ch - pad * ch
    return u0, v0, u1, v1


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
# Watertight Manifold Mesh Builder (Explicit Cap-Winding & Positive Volume)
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True,
                   verify_flat_sole_z: float | None = None):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has near-zero volume ({vol})"

        if verify_flat_sole_z is not None:
            sole_tris = 0
            for a, b, c in local_tris:
                va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
                if max(abs(va.z - verify_flat_sole_z), abs(vb.z - verify_flat_sole_z), abs(vc.z - verify_flat_sole_z)) < 1e-4:
                    fn = (vb - va).cross(vc - va).normalized()
                    assert fn.z < -0.95, f"Shell {name} flat sole triangle has wrong winding normal {fn}!"
                    sole_tris += 1
            assert sole_tris >= 2, f"Shell {name} expected flat sole triangles at Z={verify_flat_sole_z}, got {sole_tris}"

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

    def add_box(self, name: str, role: str, corners8: list[Vector], rect: AtlasRect):
        verts = [Vector(c) for c in corners8]
        quads = [
            (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6),
            (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0),
        ]
        tris, uvs = [], []
        for qi, (a, b, c, d) in enumerate(quads):
            u0, v0, u1, v1 = _sub_rect_uvs(qi % 3, qi // 3, 3, 2, pad=0.05)
            tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_strut(self, name: str, role: str, p0: Vector, p1: Vector,
                  radius: float, rect: AtlasRect, up_hint: Vector = Vector((0, 0, 1))):
        """Crisp watertight square-section cube strut from p0 to p1."""
        axis = p1 - p0
        length = axis.length
        m = make_basis(axis, up_hint)
        h = radius
        local_pts = [
            Vector((-h, -h, 0.0)), Vector((+h, -h, 0.0)), Vector((+h, +h, 0.0)), Vector((-h, +h, 0.0)),
            Vector((-h, -h, length)), Vector((+h, -h, length)), Vector((+h, +h, length)), Vector((-h, +h, length)),
        ]
        world_pts = [p0 + (m @ pt) for pt in local_pts]
        self.add_box(name, role, world_pts, rect)

    def add_uv_sphere(self, name: str, role: str, center: Vector, radius: float,
                      n_lon: int, n_lat: int, rect: AtlasRect):
        """Smooth watertight UV sphere (for the glossy jet-black singularity orb)."""
        local_verts = [Vector((0.0, 0.0, radius))]
        for li in range(1, n_lat):
            th = math.pi * li / n_lat
            st, ct = math.sin(th), math.cos(th)
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                local_verts.append(Vector((-radius * st * math.sin(phi), radius * st * math.cos(phi), radius * ct)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -radius)))
        verts = [center + pt for pt in local_verts]

        tris, uvs = [], []

        def uv_pt(li_i, si_i):
            return (0.03 + (si_i / n_lon) * 0.94, 0.97 - (li_i / n_lat) * 0.94)

        for si in range(n_lon):
            sn = (si + 1) % n_lon
            um = 0.03 + ((si + 0.5) / n_lon) * 0.94
            tris.append((0, 1 + sn, 1 + si)); uvs.append(((um, 0.97), uv_pt(1, si + 1), uv_pt(1, si)))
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
            um = 0.03 + ((si + 0.5) / n_lon) * 0.94
            tris.append((i_bot, last_r + si, last_r + sn)); uvs.append(((um, 0.03), uv_pt(n_lat - 1, si), uv_pt(n_lat - 1, si + 1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_alien_head(self, name: str, role: str, center: Vector, rot_euler: Euler,
                       rx: float, ry: float, rz: float, n_lon: int, n_lat: int, rect: AtlasRect):
        """
        Sleek elongated swept-back lavender-grey alien cranium matching cube_savant.jpg!
        Broad graceful temples/cheekbones, narrow tapered chin, and smooth streamlined
        up-and-back occipital crest (+Y/+Z) — strictly monotonic in Z with zero crossings!
        Front (-Y) sits cleanly at U = 0.50 for large sweeping calm almond eyes.
        """
        m = rot_euler.to_matrix().to_4x4()

        def eval_head_pt(th: float, phi: float) -> Vector:
            st, ct = math.sin(th), math.cos(th)
            ux, uy, uz = -math.sin(phi), math.cos(phi), ct

            # Smooth monotonic polar deformation -> guaranteed zero ring crossings & outward normals!
            back_w = max(0.0, uy)
            front_w = max(0.0, -uy)

            # 1) Upper-rear sweeping occipital crest (+Y and gently +Z) — broad & graceful, never a pinched spike!
            crest_env = math.exp(-((uz - 0.18) / 0.56) ** 2)
            back_ext = 1.0 + 1.08 * (back_w ** 1.15) * crest_env
            rear_taper_x = 1.0 - 0.42 * (back_w ** 1.4)

            # 2) Front face: broad sleek temples/cheekbones (uz ~ 0.14), graceful V-taper down to delicate chin!
            chin_w = max(0.0, -uz - 0.05)
            chin_taper_x = 1.0 - 0.52 * (chin_w ** 1.15)
            chin_taper_y = 1.0 - 0.34 * (chin_w ** 1.25)
            brow_flare = 1.0 + 0.14 * math.exp(-((uz - 0.15) / 0.32) ** 2) * front_w

            # Slight forward-shift of lower jaw/chin smoothly proportional to sin(th) & -uz so poles NEVER cross!
            jaw_y_shift = -0.14 * ry * (chin_w ** 1.2) * (1.0 - back_w)

            x = rx * st * ux * chin_taper_x * rear_taper_x * brow_flare
            y = ry * st * uy * back_ext * chin_taper_y + jaw_y_shift
            # Keep z strictly monotonic from +rz down to -rz while lifting rear crest gently!
            z = rz * (uz + 0.18 * (back_w ** 1.25) * (st ** 1.35) * crest_env)
            return Vector((x, y, z))

        # Top pole cleanly above ring 1, bottom chin apex cleanly below ring n_lat-1 (zero overlap!)
        p_top = Vector((0.0, ry * 0.12, rz * 1.02))
        p_bot = Vector((0.0, -ry * 0.12, -rz * 1.04))

        local_verts = [p_top]
        for li in range(1, n_lat):
            th = math.pi * li / n_lat
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                local_verts.append(eval_head_pt(th, phi))
        i_bot = len(local_verts)
        local_verts.append(p_bot)

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs = [], []

        def uv_pt(li_i, si_i):
            return (0.02 + (si_i / n_lon) * 0.96, 0.98 - (li_i / n_lat) * 0.96)

        for si in range(n_lon):
            sn = (si + 1) % n_lon
            um = 0.02 + ((si + 0.5) / n_lon) * 0.96
            tris.append((0, 1 + sn, 1 + si)); uvs.append(((um, 0.98), uv_pt(1, si + 1), uv_pt(1, si)))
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
            um = 0.02 + ((si + 0.5) / n_lon) * 0.96
            tris.append((i_bot, last_r + si, last_r + sn)); uvs.append(((um, 0.02), uv_pt(n_lat - 1, si), uv_pt(n_lat - 1, si + 1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_curved_tube(self, name: str, role: str, pts: list[Vector],
                        radii_xy: list[tuple[float, float]], sides: int, rect: AtlasRect,
                        up_hint: Vector = Vector((0, 0, 1)), smooth: bool = True,
                        tip_point_len: float = 0.0, start_cap_len: float = 0.0,
                        roll_degs: list[float] | None = None):
        """Watertight open curved tapered tube with parallel-transport frames and flat end caps."""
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
        sc = start_cap_len if start_cap_len > 0.0 else max(rx0, ry0) * 0.35
        p_start = pts[0] - tangents[0] * sc

        rxe, rye = radii_xy[-1]
        tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.42
        p_end = pts[-1] + tangents[-1] * tc

        ring_verts, ring_vs = [], []
        for i in range(n):
            fx, fy, _ = frames[i]
            rx, ry = radii_xy[i]
            roll = math.radians(roll_degs[i]) if roll_degs is not None else 0.0
            cr, sr = math.cos(roll), math.sin(roll)
            bx = fx * cr + fy * sr
            by = -fx * sr + fy * cr
            # Start angle so s=0 is at back (+Y/local +by) and s=sides/2 is at front (-Y)
            ring = [
                pts[i] + bx * (-rx * math.sin(2.0 * math.pi * s / sides))
                       + by * (ry * math.cos(2.0 * math.pi * s / sides))
                for s in range(sides)
            ]
            ring_verts.append(ring)
            ring_vs.append(0.08 + (i / (n - 1)) * 0.84)

        verts = [p_start]
        for r in ring_verts:
            verts.extend(r)
        i_end = len(verts)
        verts.append(p_end)

        tris, uvs, sm_flags = [], [], []
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            tris.append((0, 1 + s, 1 + sn))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u0, ring_vs[0]), (u1, ring_vs[0])))
            sm_flags.append(False)

        for ri in range(n - 1):
            b0 = 1 + ri * sides
            b1 = 1 + (ri + 1) * sides
            v0, v1 = ring_vs[ri], ring_vs[ri + 1]
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.03 + (s / sides) * 0.94
                u1 = 0.03 + ((s + 1) / sides) * 0.94
                tris.append((b0 + s, b1 + sn, b0 + sn)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(smooth)
                tris.append((b0 + s, b1 + s, b1 + sn)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(smooth)

        last_b = 1 + (n - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            tris.append((i_end, last_b + sn, last_b + s))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u1, ring_vs[-1]), (u0, ring_vs[-1])))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_wedge_boot_foot(self, name: str, role: str, ankle_xy: tuple[float, float],
                            yaw_deg: float, sole_len: float, half_w: float,
                            ankle_z: float, rect: AtlasRect, z_sole: float = 0.0):
        """
        Sleek sculpted glossy cool-ivory high-wedge boot matching cube_savant.jpg!
        Pointed futuristic almond toe (-Y), dramatic vertical sculpted wedge heel (+Y),
        slender contoured ankle collar, and an explicit flat bottom sole resting strictly
        on Z = z_sole whose outward normal is verified (0, 0, -1)!
        """
        ax, ay = ankle_xy
        m = Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
        origin = Vector((ax, ay, z_sole))

        # 10-sided sculpted wedge profile across 5 height levels (Z=0 -> ankle_z)
        sides = 10
        # (z, y_center, rx, ry_front, ry_back)
        levels = [
            (0.0,             -sole_len * 0.30, half_w * 0.86, sole_len * 0.66, sole_len * 0.36),  # 0 flat sole Z=0!
            (ankle_z * 0.18,  -sole_len * 0.28, half_w * 0.96, sole_len * 0.68, sole_len * 0.36),  # 1 crisp toe box + wedge base
            (ankle_z * 0.44,  -sole_len * 0.14, half_w * 0.84, sole_len * 0.44, sole_len * 0.34),  # 2 dramatic wedge arch
            (ankle_z * 0.74,  -sole_len * 0.03, half_w * 0.76, sole_len * 0.26, sole_len * 0.26),  # 3 slender ankle waist
            (ankle_z,          0.0,             half_w * 0.78, sole_len * 0.24, sole_len * 0.24),  # 4 upper ankle cuff
        ]
        local_verts = []
        for z, yc, rx, ryf, ryb in levels:
            for s in range(sides):
                ang = math.pi / sides + 2.0 * math.pi * s / sides
                ca, sa = math.cos(ang), math.sin(ang)
                ry = ryf if sa < 0.0 else ryb
                # Sleek tapered almond toe (-Y) and refined narrow sculptural wedge heel (+Y)
                toe_taper = 1.0 - 0.34 * max(0.0, -sa) - 0.16 * max(0.0, sa)
                local_verts.append(Vector((rx * ca * toe_taper, yc + ry * sa, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, -sole_len * 0.26, 0.0)))
        i_top = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, ankle_z)))

        verts = [origin + (m @ pt) for pt in local_verts]
        for vi in list(range(sides)) + [i_bot]:
            verts[vi].z = z_sole

        tris, uvs, sm_flags = [], [], []
        nl = len(levels)
        for li in range(nl - 1):
            v0 = 0.04 + (li / (nl - 1)) * 0.60
            v1 = 0.04 + ((li + 1) / (nl - 1)) * 0.60
            b0, b1 = li * sides, (li + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.03 + (s / sides) * 0.94
                u1 = 0.03 + ((s + 1) / sides) * 0.94
                tris.append((b0 + s, b0 + sn, b1 + sn)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_flags.append(True)
                tris.append((b0 + s, b1 + sn, b1 + s)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_flags.append(True)

        # Bottom sole cap (strictly -Z normal! CW from +Z => (i_bot, sn, s))
        top_b = (nl - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            tris.append((i_bot, sn, s))
            uvs.append(((0.26, 0.82), (0.26 + 0.14 * math.cos(a1), 0.82 + 0.14 * math.sin(a1)),
                        (0.26 + 0.14 * math.cos(a0), 0.82 + 0.14 * math.sin(a0))))
            sm_flags.append(False)
            tris.append((i_top, top_b + s, top_b + sn))
            uvs.append(((0.74, 0.82), (0.74 + 0.14 * math.cos(a0), 0.82 + 0.14 * math.sin(a0)),
                        (0.74 + 0.14 * math.cos(a1), 0.82 + 0.14 * math.sin(a1))))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags, verify_flat_sole_z=z_sole)



# ---------------------------------------------------------------------------
# Cube Savant (Vessa Quell) Mesh Construction (~2,600 tris, -50% vs 5,268!)
# ---------------------------------------------------------------------------
def build_cube_savant_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.006-0.012 gutters for 7px dilation!)
    r_head      = AtlasRect("head_cranium",   "alien_face",     0.012, 0.640, 0.445, 0.988)
    r_bodice    = AtlasRect("bodice_torso",   "tunic_bodice",   0.460, 0.640, 0.780, 0.988)
    r_orb       = AtlasRect("singularity_orb","obsidian_orb",   0.795, 0.815, 0.988, 0.988)
    r_neck      = AtlasRect("neck_ringed",    "alien_neck",     0.795, 0.640, 0.988, 0.800)

    pool_coat   = RectPool(build_grid_rects("coat",   "tunic_panel",    8, 4, 2, 0.010, 0.415, 0.560, 0.625, pad=0.006))
    pool_legs   = RectPool(build_grid_rects("leg",    "ribbed_legging", 4, 4, 1, 0.575, 0.525, 0.990, 0.625, pad=0.006))
    pool_boots  = RectPool(build_grid_rects("boot",   "ivory_boot",     4, 4, 1, 0.575, 0.415, 0.990, 0.512, pad=0.006))

    pool_sleeve = RectPool(build_grid_rects("sleeve", "linen_cloth",    8, 4, 2, 0.010, 0.215, 0.480, 0.402, pad=0.006))
    pool_hand   = RectPool(build_grid_rects("hand",   "alien_skin",     8, 4, 2, 0.495, 0.215, 0.990, 0.402, pad=0.006))

    pool_struts = RectPool(build_grid_rects("strut",  "cube_red",      16, 8, 2, 0.010, 0.010, 0.990, 0.202, pad=0.006))

    atlas: list[AtlasRect] = (
        [r_head, r_bodice, r_orb, r_neck]
        + pool_coat.rects + pool_legs.rects + pool_boots.rects
        + pool_sleeve.rects + pool_hand.rects + pool_struts.rects
    )

    # -----------------------------------------------------------------------
    # 1. ELONGATED SWEPT-BACK ALIEN HEAD + 4-RINGED NECK & 3D SILVER COLLAR RING
    # -----------------------------------------------------------------------
    # Graceful tall proportions (Z=0.0..1.0), subtle poised gaze toward her red puzzle cube!
    head_center = Vector((+0.024, -0.014, 0.930))
    head_rot = Euler((math.radians(-5.0), math.radians(-2.0), math.radians(+14.0)), "XYZ")
    mb.add_alien_head(
        "head_cranium", "alien_face", head_center, head_rot,
        rx=0.068, ry=0.078, rz=0.064, n_lon=22, n_lat=12, rect=r_head,
    )

    # Long slender alien neck with 4 sculpted cartilage rings + distinct 3D metallic silver collar band!
    neck_pts = eval_catmull_rom([
        Vector((+0.020, +0.002, 0.770)),
        Vector((+0.022, -0.004, 0.826)),
        Vector((+0.024, -0.010, 0.884)),
    ], 8)
    neck_rads = [
        (0.028, 0.026), (0.021, 0.020), (0.023, 0.021), (0.020, 0.019),
        (0.023, 0.021), (0.020, 0.019), (0.022, 0.021), (0.028, 0.026),
    ]
    mb.add_curved_tube(
        "neck_ringed", "alien_neck", neck_pts, neck_rads, sides=12,
        rect=r_neck, up_hint=Vector((0, -1, 0)), smooth=True,
    )
    # 3D sculpted bright metallic silver collar ring seated cleanly right above the mandarin collar!
    mb.add_curved_tube(
        "neck_silver_ring", "silver_metal",
        [Vector((+0.020, +0.000, 0.793)), Vector((+0.021, -0.002, 0.806))],
        [(0.028, 0.026), (0.026, 0.024)],
        sides=12, rect=pool_coat.take("neck_silver_ring", "silver_metal"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. TAILORED COOL-LINEN HIGH-COLLAR TUNIC COAT WITH RAZOR-THIN CRIMSON PIPING
    # -----------------------------------------------------------------------
    # Crisp sculpted standing mandarin collar
    mb.add_curved_tube(
        "collar_mandarin", "tunic_panel",
        [Vector((+0.018, +0.004, 0.744)), Vector((+0.020, +0.001, 0.795))],
        [(0.044, 0.039), (0.036, 0.033)],
        sides=12, rect=pool_coat.take("collar_mandarin", "tunic_panel"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Sleek hourglass tailored tunic bodice (structured shoulders -> narrow cinched waist -> smooth hip flare!)
    bodice_pts = eval_catmull_rom([
        Vector((+0.014, +0.006, 0.512)),
        Vector((+0.015, +0.004, 0.592)),
        Vector((+0.018, +0.002, 0.678)),
        Vector((+0.019, +0.004, 0.755)),
    ], 7)
    bodice_rads = [
        (0.068, 0.050),  # hip flare
        (0.054, 0.041),  # upper hip
        (0.044, 0.035),  # cinched hourglass waist!
        (0.052, 0.043),  # lower ribcage
        (0.068, 0.050),  # chest/bust
        (0.082, 0.044),  # tailored structured shoulders
        (0.046, 0.036),  # collar base
    ]
    mb.add_curved_tube(
        "bodice_torso", "tunic_bodice", bodice_pts, bodice_rads, sides=14,
        rect=r_bodice, up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # 4 Sleek High-Slit Draped Coat-Tail Panels (flowing seamlessly from waist/hip down past knees!)
    # Front tapered apron flap showing high diagonal front slits to reveal charcoal leggings & silver eyelets
    mb.add_curved_tube(
        "coat_front_flap", "tunic_panel",
        [Vector((+0.014, -0.038, 0.562)), Vector((+0.018, -0.050, 0.478)), Vector((+0.023, -0.056, 0.410))],
        [(0.042, 0.011), (0.036, 0.009), (0.022, 0.006)],
        sides=6, rect=pool_coat.take("coat_front_flap", "tunic_panel"),
        up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.018,
    )
    # Right sweeping flared coat tail (-X, viewer's left, curving gracefully outward past knee!)
    mb.add_curved_tube(
        "coat_side_r", "tunic_panel",
        eval_catmull_rom([
            Vector((-0.028, +0.005, 0.566)),
            Vector((-0.064, +0.012, 0.456)),
            Vector((-0.106, +0.022, 0.336)),
        ], 5),
        [(0.010, 0.044), (0.010, 0.050), (0.009, 0.052), (0.008, 0.044), (0.006, 0.024)],
        sides=6, rect=pool_coat.take("coat_side_r", "tunic_panel"),
        up_hint=Vector((0, -1, 0)), smooth=True, roll_degs=[-10, -14, -18, -22, -25],
        tip_point_len=0.020,
    )
    # Left sweeping flared coat tail (+X, viewer's right)
    mb.add_curved_tube(
        "coat_side_l", "tunic_panel",
        eval_catmull_rom([
            Vector((+0.056, +0.008, 0.564)),
            Vector((+0.082, +0.016, 0.454)),
            Vector((+0.098, +0.026, 0.342)),
        ], 5),
        [(0.010, 0.042), (0.010, 0.046), (0.009, 0.048), (0.008, 0.040), (0.006, 0.022)],
        sides=6, rect=pool_coat.take("coat_side_l", "tunic_panel"),
        up_hint=Vector((0, -1, 0)), smooth=True, roll_degs=[10, 14, 18, 22, 24],
        tip_point_len=0.018,
    )
    # Back sweeping coat tail completing the 360-degree draped silhouette cleanly
    mb.add_curved_tube(
        "coat_back_tail", "tunic_panel",
        [Vector((+0.014, +0.044, 0.562)), Vector((+0.012, +0.066, 0.448)), Vector((+0.010, +0.086, 0.338))],
        [(0.060, 0.012), (0.068, 0.011), (0.054, 0.008)],
        sides=6, rect=pool_coat.take("coat_back_tail", "tunic_panel"),
        up_hint=Vector((0, 1, 0)), smooth=True, tip_point_len=0.018,
    )

    # -----------------------------------------------------------------------
    # 3. RIGHT ARM (-X, CRADLING RED CUBE) & LEFT ARM (+X, BEHIND BACK)
    # -----------------------------------------------------------------------
    # Right arm (viewer's left): sleek shoulder -> bent elbow -> tailored flared cuff raised gracefully!
    r_sh = Vector((-0.054, +0.000, 0.728))
    r_el = Vector((-0.114, -0.020, 0.628))
    r_wr = Vector((-0.156, -0.064, 0.734))
    mb.add_curved_tube(
        "r_sleeve_upper", "linen_cloth", [r_sh, r_el],
        [(0.030, 0.028), (0.022, 0.021)],
        sides=10, rect=pool_sleeve.take("r_sleeve_upper", "linen_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "r_sleeve_fore", "linen_cloth", [r_el + Vector((0.006, 0.002, 0.008)), r_wr],
        [(0.021, 0.020), (0.032, 0.030)],
        sides=10, rect=pool_sleeve.take("r_sleeve_fore", "linen_cloth"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Slender lavender-grey right wrist & graceful upturned palm presenting the red wireframe cube!
    r_palm_p0 = Vector((-0.153, -0.062, 0.726))
    r_palm_p1 = Vector((-0.172, -0.076, 0.778))
    mb.add_curved_tube(
        "r_palm", "alien_skin", [r_palm_p0, r_palm_p1],
        [(0.016, 0.014), (0.022, 0.012)],
        sides=8, rect=pool_hand.take("r_palm", "alien_skin"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    # Iconic Red Wireframe Cube geometry (hovering right above her slender upturned fingertips!)
    cube_center = Vector((-0.194, -0.088, 0.880))
    cube_half   = 0.056
    cube_rot    = Euler((math.radians(11.0), math.radians(-8.0), math.radians(-24.0)), "XYZ")
    cube_mat    = cube_rot.to_matrix().to_4x4()

    def cube_pt(sx, sy, sz):
        return cube_center + (cube_mat @ Vector((sx * cube_half, sy * cube_half, sz * cube_half)))

    # 4 Long, slender, gracefully curved alien fingers reaching upward to cradle the bottom red struts!
    c_br_front = cube_pt(+1, -1, -1)
    c_bl_front = cube_pt(-1, -1, -1)
    c_bl_back  = cube_pt(-1, +1, -1)
    c_bot_mid  = 0.5 * (c_bl_front + c_br_front)

    finger_specs = [
        ("r_thumb",   [Vector((-0.159, -0.074, 0.772)), Vector((-0.144, -0.080, 0.804)), c_br_front + Vector((-0.002, 0.000, 0.006))]),
        ("r_fin_idx", [Vector((-0.176, -0.080, 0.776)), Vector((-0.202, -0.092, 0.804)), c_bot_mid  + Vector((-0.006, -0.001, 0.005))]),
        ("r_fin_mid", [Vector((-0.182, -0.076, 0.774)), Vector((-0.232, -0.084, 0.800)), c_bl_front + Vector((+0.006, +0.003, 0.004))]),
        ("r_fin_rng", [Vector((-0.180, -0.068, 0.770)), Vector((-0.228, -0.064, 0.796)), c_bl_back  + Vector((+0.005, -0.006, 0.004))]),
    ]
    for fname, fpts in finger_specs:
        mb.add_curved_tube(
            fname, "alien_skin", fpts,
            [(0.0080, 0.0072), (0.0058, 0.0052), (0.0036, 0.0034)],
            sides=6, rect=pool_hand.take(fname, "alien_skin"),
            up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.007,
        )

    # Left arm (viewer's right): sleekly bent with left hand tucked behind waist!
    l_sh = Vector((+0.074, +0.008, 0.726))
    l_el = Vector((+0.110, +0.038, 0.624))
    l_wr = Vector((+0.046, +0.054, 0.592))
    mb.add_curved_tube(
        "l_sleeve_upper", "linen_cloth", [l_sh, l_el],
        [(0.028, 0.026), (0.021, 0.020)],
        sides=10, rect=pool_sleeve.take("l_sleeve_upper", "linen_cloth"),
        up_hint=Vector((0, 1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "l_sleeve_fore", "linen_cloth", [l_el + Vector((-0.006, -0.004, 0.006)), l_wr],
        [(0.020, 0.019), (0.024, 0.022)],
        sides=10, rect=pool_sleeve.take("l_sleeve_fore", "linen_cloth"),
        up_hint=Vector((0, 1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "l_hand_back", "alien_skin", [l_wr, Vector((+0.016, +0.050, 0.582))],
        [(0.015, 0.012), (0.013, 0.010)],
        sides=6, rect=pool_hand.take("l_hand_back", "alien_skin"),
        up_hint=Vector((0, 1, 0)), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 4. DELICATE RED WIREFRAME CUBE + FLOATING-LOOK GLOSSY BLACK ORB (CONNECTED!)
    # -----------------------------------------------------------------------
    corners = [
        cube_pt(-1, -1, -1), cube_pt(+1, -1, -1), cube_pt(+1, +1, -1), cube_pt(-1, +1, -1),
        cube_pt(-1, -1, +1), cube_pt(+1, -1, +1), cube_pt(+1, +1, +1), cube_pt(-1, +1, +1),
    ]
    edges = [
        (0, 1), (1, 2), (2, 3), (3, 0),  # bottom square
        (4, 5), (5, 6), (6, 7), (7, 4),  # top square
        (0, 4), (1, 5), (2, 6), (3, 7),  # 4 vertical pillars
    ]
    # Crisp architectural razor-slender red rods matching cube_savant.jpg!
    strut_r = 0.0029
    for ei, (ia, ib) in enumerate(edges):
        pa, pb = corners[ia], corners[ib]
        d = (pb - pa).normalized()
        mb.add_strut(
            f"cube_strut_{ei}", "cube_red",
            pa - d * (strut_r * 0.95), pb + d * (strut_r * 0.95),
            radius=strut_r, rect=pool_struts.take(f"cube_strut_{ei}", "cube_red"),
            up_hint=cube_mat @ Vector((0, 0, 1)),
        )

    # Single hair-thin dark obsidian rear containment anchor connecting the back of the orb
    # straight backward (+Y cube local) to the rear bottom-edge midpoint (hidden behind the orb
    # from Front -Y and Portrait 3/4, while keeping contact_components == 1 with ZERO floaters!)
    p_rear_anchor = 0.5 * (corners[2] + corners[3])
    mb.add_strut(
        "orb_rear_anchor", "obsidian_orb", cube_center, p_rear_anchor,
        radius=0.0014, rect=pool_struts.take("orb_rear_anchor", "obsidian_orb"),
        up_hint=cube_mat @ Vector((1, 0, 0)),
    )

    # Gleaming mirror-glossy jet-black metallic singularity sphere dead-center inside the crimson cube!
    mb.add_uv_sphere(
        "singularity_orb", "obsidian_orb", cube_center, radius=0.0225,
        n_lon=18, n_lat=10, rect=r_orb,
    )

    # -----------------------------------------------------------------------
    # 5. RIBBED CHARCOAL LEGGINGS (BRIGHT SILVER EYELETS) + SCULPTURAL WEDGE BOOTS
    # -----------------------------------------------------------------------
    # Right leg (viewer's left, graceful poised contrapposto knee bend matching cube_savant.jpg!)
    r_hip  = Vector((-0.025, +0.000, 0.525))
    r_knee = Vector((-0.032, -0.028, 0.350))
    r_calf = Vector((-0.050, +0.002, 0.252))
    r_ank  = Vector((-0.032, -0.004, 0.122))

    mb.add_curved_tube(
        "r_leg_thigh", "ribbed_legging", [r_hip, r_hip.lerp(r_knee, 0.5), r_knee],
        [(0.043, 0.041), (0.036, 0.035), (0.028, 0.028)],
        sides=12, rect=pool_legs.take("r_leg_thigh", "ribbed_legging", {"side": "right"}),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "r_leg_knee", "ribbed_legging", [r_knee + Vector((0.0, 0.004, 0.012)), r_calf],
        [(0.028, 0.028), (0.026, 0.026)],
        sides=12, rect=pool_legs.take("r_leg_knee", "ribbed_legging", {"side": "right"}),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    # Sleek tapered glossy cool-ivory right boot shaft + sculptural high-wedge foot on Z = 0.0!
    mb.add_curved_tube(
        "r_boot_shaft", "ivory_boot", [r_calf + Vector((-0.003, 0.002, 0.020)), r_calf.lerp(r_ank, 0.55), r_ank],
        [(0.033, 0.034), (0.026, 0.027), (0.020, 0.022)],
        sides=12, rect=pool_boots.take("r_boot_shaft", "ivory_boot"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_wedge_boot_foot(
        "r_boot_wedge", "ivory_boot", (r_ank.x, r_ank.y), yaw_deg=-10.0,
        sole_len=0.104, half_w=0.025, ankle_z=0.130,
        rect=pool_boots.take("r_boot_wedge", "ivory_boot"), z_sole=0.0,
    )

    # Left leg (viewer's right, slender poised supporting leg slightly behind!)
    l_hip  = Vector((+0.044, +0.012, 0.525))
    l_knee = Vector((+0.046, -0.004, 0.356))
    l_calf = Vector((+0.028, +0.024, 0.258))
    l_ank  = Vector((+0.038, +0.020, 0.122))

    mb.add_curved_tube(
        "l_leg_thigh", "ribbed_legging", [l_hip, l_hip.lerp(l_knee, 0.5), l_knee],
        [(0.041, 0.039), (0.034, 0.033), (0.026, 0.026)],
        sides=12, rect=pool_legs.take("l_leg_thigh", "ribbed_legging", {"side": "left"}),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "l_leg_knee", "ribbed_legging", [l_knee + Vector((0.0, 0.004, 0.012)), l_calf],
        [(0.026, 0.026), (0.025, 0.025)],
        sides=12, rect=pool_legs.take("l_leg_knee", "ribbed_legging", {"side": "left"}),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "l_boot_shaft", "ivory_boot", [l_calf + Vector((0.002, 0.002, 0.020)), l_calf.lerp(l_ank, 0.55), l_ank],
        [(0.031, 0.032), (0.025, 0.026), (0.019, 0.021)],
        sides=12, rect=pool_boots.take("l_boot_shaft", "ivory_boot"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_wedge_boot_foot(
        "l_boot_wedge", "ivory_boot", (l_ank.x, l_ank.y), yaw_deg=-14.0,
        sole_len=0.102, half_w=0.024, ankle_z=0.130,
        rect=pool_boots.take("l_boot_wedge", "ivory_boot"), z_sole=0.0,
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
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 157)
        norm += amp
        amp *= 0.5
    return acc / norm


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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
    albedo = np.full((H, W, 3), [0.55, 0.52, 0.50], dtype=np.float32)
    ao     = np.full((H, W), 0.92, dtype=np.float32)
    rough  = np.full((H, W), 0.72, dtype=np.float32)
    metal  = np.full((H, W), 0.04, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 14, 4, seed=691)
    n_med   = fbm_2d(H, W, 44, 3, seed=701)
    n_fine  = fbm_2d(H, W, 136, 2, seed=709)

    # Signature cool sci-fi palette matched directly to cube_savant.jpg!
    SKIN_HI  = np.array([0.74, 0.69, 0.75], dtype=np.float32)
    SKIN_LO  = np.array([0.46, 0.41, 0.48], dtype=np.float32)

    LINEN_HI = np.array([0.81, 0.81, 0.80], dtype=np.float32)
    LINEN_LO = np.array([0.54, 0.54, 0.55], dtype=np.float32)

    BOOT_HI  = np.array([0.87, 0.87, 0.86], dtype=np.float32)
    BOOT_LO  = np.array([0.64, 0.64, 0.65], dtype=np.float32)

    PIPE_RED = np.array([0.76, 0.08, 0.09], dtype=np.float32)
    CUBE_RED = np.array([0.86, 0.07, 0.08], dtype=np.float32)

    CHAR_HI  = np.array([0.20, 0.20, 0.23], dtype=np.float32)
    CHAR_LO  = np.array([0.09, 0.09, 0.11], dtype=np.float32)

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

    def paint_alien_skin(x0, y0, x1, y1, uu, vv):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = SKIN_LO[None, None, :] * (1.0 - t[:, :, None]) + SKIN_HI[None, None, :] * t[:, :, None]
        # Subtle organic lavender-slate mottling on alien scalp/skin
        mottle = np.clip((nd - 0.62) * 3.5, 0.0, 1.0)
        col = col * (1.0 - 0.16 * mottle[:, :, None]) + np.array([0.52, 0.38, 0.44], dtype=np.float32)[None, None, :] * (0.16 * mottle[:, :, None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.54 + 0.16 * (1.0 - nm), 0.40, 0.76)
        metal[y0:y1, x0:x1]  = 0.03
        ao[y0:y1, x0:x1]     = np.clip(0.94 - 0.10 * (1.0 - nd), 0.72, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.08 * nd + 0.06 * nf, 0.0, 1.0)

    def paint_linen(x0, y0, x1, y1, uu, vv):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        # Tactile woven cool-linen herringbone/crosshatch cloth matching cube_savant.jpg!
        weave = 0.5 + 0.25 * np.sin(uu * 320.0) * np.sin(vv * 320.0)
        t = np.clip(0.46 * nm + 0.32 * nd + 0.22 * weave, 0.0, 1.0)
        col = LINEN_LO[None, None, :] * (1.0 - t[:, :, None]) + LINEN_HI[None, None, :] * t[:, :, None]
        # Subtle woven slub texture & soft tailoring crease darkening
        specks = np.clip((0.28 - nf) * 4.0, 0.0, 1.0)
        col *= (1.0 - 0.15 * specks[:, :, None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.76 + 0.12 * (1.0 - weave), 0.64, 0.92)
        metal[y0:y1, x0:x1]  = 0.02
        ao[y0:y1, x0:x1]     = np.clip(0.94 - 0.12 * specks, 0.68, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.15 * weave + 0.07 * nd, 0.0, 1.0)

    def paint_alien_face(x0, y0, x1, y1, uu, vv):
        """
        Calm, enigmatic Vessa Quell face centered on U = 0.50 (-Y front!):
          - Sleek lavender-grey skin with sculpted brow shadow & delicate cheek highlights
          - Two LARGE, wide-set, angled silver-grey alien almond eyes with velvety dark lids & calm dark irises!
          - Subtle serene nose bridge & delicate understated lips
        """
        paint_alien_skin(x0, y0, x1, y1, uu, vv)
        col = albedo[y0:y1, x0:x1].copy()
        rg  = rough[y0:y1, x0:x1].copy()
        ht  = height[y0:y1, x0:x1].copy()
        ao_ = ao[y0:y1, x0:x1].copy()

        du = uu - 0.50
        adu = np.abs(du)

        # Sculpted deep brow-socket shadow + subtle cheekbone luminous highlight
        brow = np.exp(-((vv - 0.58) / 0.065) ** 2) * np.exp(-((adu - 0.112) / 0.105) ** 2)
        col *= (1.0 - 0.30 * brow[:, :, None])
        ao_ *= (1.0 - 0.28 * brow)

        cheek = np.exp(-((vv - 0.41) / 0.055) ** 2) * np.exp(-((adu - 0.125) / 0.075) ** 2)
        col = np.clip(col + 0.07 * cheek[:, :, None], 0.0, 1.0)

        # Subtle sculpted nose bridge shadow
        nose = np.exp(-(adu / 0.012) ** 2) * np.exp(-((vv - 0.40) / 0.07) ** 2)
        col *= (1.0 - 0.10 * nose[:, :, None])
        ht += 0.06 * nose

        # --- TWO LARGE SWEEPING WIDE-SET ALMOND SILVER-GREY EYES ---
        # Tilted gracefully upward toward temples (~14 deg), matching cube_savant.jpg!
        for sign in (-1.0, +1.0):
            eu_c = 0.50 + sign * 0.112
            ev_c = 0.515
            ang = math.radians(sign * 14.0)
            ca, sa = math.cos(ang), math.sin(ang)
            ex = (uu - eu_c) * ca + (vv - ev_c) * sa
            ey = -(uu - eu_c) * sa + (vv - ev_c) * ca

            hw, hh = 0.092, 0.036
            taper = np.clip(1.0 - (ex / hw) ** 2, 0.0, 1.0)
            ed = np.abs(ey) / (hh * np.sqrt(taper + 1e-4) + 1e-4)
            in_eye = (np.abs(ex) < hw - 0.002) & (ed < 1.0)

            hw_l = hw + 0.008
            hh_l = hh + 0.008
            taper_l = np.clip(1.0 - (ex / hw_l) ** 2, 0.0, 1.0)
            in_lid = (np.abs(ex) < hw_l) & (np.abs(ey) < (hh_l * np.sqrt(taper_l) + 0.003)) & (~in_eye)

            # Rich velvety dark-plum/charcoal eyeliner rim (heavier along upper lid!)
            col[in_lid] = np.array([0.13, 0.10, 0.14], dtype=np.float32)
            rg[in_lid]  = 0.58
            ht[in_lid]  = 0.36

            # Luminous icy silver-lavender sclera with soft top-lid shading
            sclera_shade = 0.72 + 0.26 * np.clip(1.0 - (ey + hh) / (2.0 * hh), 0.0, 1.0)
            col[:, :, 0] = np.where(in_eye, 0.78 * sclera_shade, col[:, :, 0])
            col[:, :, 1] = np.where(in_eye, 0.80 * sclera_shade, col[:, :, 1])
            col[:, :, 2] = np.where(in_eye, 0.86 * sclera_shade, col[:, :, 2])
            rg[in_eye]   = 0.10
            ht[in_eye]   = 0.64

            # Calm dark-slate vertical-almond iris/pupil glancing serenely slightly left (-ex) toward cube!
            ix = (ex + 0.016) / 0.025
            iy = (ey - 0.001) / 0.028
            ir = np.sqrt(ix * ix + iy * iy)
            in_iris = in_eye & (ir < 1.0)
            in_pupil = in_eye & (ir < 0.56)
            in_glint = in_eye & (np.sqrt((ex + 0.025) ** 2 + (ey - 0.010) ** 2) < 0.0065)
            iris_c = 0.18 + 0.22 * np.clip(ir, 0.0, 1.0)
            col[:, :, 0] = np.where(in_iris, iris_c * 0.84, col[:, :, 0])
            col[:, :, 1] = np.where(in_iris, iris_c * 0.88, col[:, :, 1])
            col[:, :, 2] = np.where(in_iris, iris_c * 0.98, col[:, :, 2])
            col[in_pupil] = np.array([0.07, 0.07, 0.09], dtype=np.float32)
            col[in_glint] = np.array([0.96, 0.96, 0.99], dtype=np.float32)

        # Serene understated alien mouth line
        in_mouth = (adu < 0.044) & (np.abs(vv - 0.255) < (0.0045 * np.clip(1.0 - (adu / 0.046) ** 2, 0.0, 1.0)))
        col[in_mouth] = np.array([0.24, 0.19, 0.23], dtype=np.float32)
        ht[in_mouth]  = 0.36

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = rg
        height[y0:y1, x0:x1] = ht
        ao[y0:y1, x0:x1]     = ao_

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "alien_face":
            paint_alien_face(x0, y0, x1, y1, uu, vv)

        elif r.role == "alien_neck":
            paint_alien_skin(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            # 4 crisp sculpted horizontal cartilage ring grooves
            ring_grooves = (
                np.exp(-((vv - 0.34) / 0.022) ** 2)
                + np.exp(-((vv - 0.50) / 0.022) ** 2)
                + np.exp(-((vv - 0.66) / 0.022) ** 2)
                + np.exp(-((vv - 0.80) / 0.022) ** 2)
            )
            col *= (1.0 - 0.24 * ring_grooves[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            height[y0:y1, x0:x1] = np.clip(height[y0:y1, x0:x1] - 0.16 * ring_grooves, 0.0, 1.0)

        elif r.role == "silver_metal":
            # Brushed bright chrome-silver collar ring right above mandarin collar!
            nd = n_med[y0:y1, x0:x1]
            col = np.full((y1 - y0, x1 - x0, 3), [0.84, 0.86, 0.90], dtype=np.float32) * (0.92 + 0.08 * nd[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            metal[y0:y1, x0:x1]  = 0.92
            rough[y0:y1, x0:x1]  = 0.20
            ao[y0:y1, x0:x1]     = 0.96
            height[y0:y1, x0:x1] = 0.56

        elif r.role == "alien_skin":
            paint_alien_skin(x0, y0, x1, y1, uu, vv)

        elif r.role == "tunic_bodice":
            paint_linen(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            # Razor-thin iconic asymmetric crimson-red seam piping down the front chest (U=0.50 is front -Y)!
            seam_u = np.where(vv > 0.70, 0.475 + (vv - 0.70) * 0.20, 0.475 + 0.03 * np.clip((0.36 - vv) / 0.28, 0.0, 1.0))
            in_pipe = (np.abs(uu - seam_u) < 0.0075) & (vv > 0.10) & (vv < 0.94)
            # Subtle diagonal slit-top red piping at lower hip (V < 0.26)
            slit_l = (vv < 0.26) & (np.abs(uu - (0.475 - (0.26 - vv) * 0.42)) < 0.0070)
            slit_r = (vv < 0.26) & (np.abs(uu - (0.505 + (0.26 - vv) * 0.42)) < 0.0070)
            # Subtle waist tailoring contour crease
            waist_ao = np.exp(-((vv - 0.38) / 0.06) ** 2)
            col *= (1.0 - 0.08 * waist_ao[:, :, None])
            pipe_all = in_pipe | slit_l | slit_r
            col[pipe_all] = PIPE_RED
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.where(pipe_all, 0.44, rough[y0:y1, x0:x1])
            height[y0:y1, x0:x1] = np.where(pipe_all, 0.64, height[y0:y1, x0:x1])

        elif r.role == "tunic_panel":
            paint_linen(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            # Razor-thin crisp crimson tailoring seam piping ONLY along narrow side edges (NO bottom cap flood!)
            if "collar" in r.name:
                pipe = ((np.abs(uu - 0.515) < 0.012) & (vv > 0.08) & (vv < 0.92)) | ((vv > 0.88) & (vv < 0.92))
            else:
                # Ribbon side edges sit cleanly near U=0.25 and U=0.75 (or U=0.0/1.0 depending on roll);
                # keep piping crisp & razor-slender along the front-facing slit borders!
                pipe = ((np.abs(uu - 0.25) < 0.016) | (np.abs(uu - 0.75) < 0.016)) & (vv > 0.10) & (vv < 0.90)
            col[pipe] = PIPE_RED
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1]  = np.where(pipe, 0.44, rough[y0:y1, x0:x1])
            height[y0:y1, x0:x1] = np.where(pipe, 0.62, height[y0:y1, x0:x1])

        elif r.role == "linen_cloth":
            paint_linen(x0, y0, x1, y1, uu, vv)
            # Razor-thin crimson tailoring trim around flared right sleeve cuff!
            if "r_sleeve_fore" in r.name:
                col = albedo[y0:y1, x0:x1].copy()
                cuff_pipe = (vv > 0.86) & (vv < 0.90)
                col[cuff_pipe] = PIPE_RED
                albedo[y0:y1, x0:x1] = col
                rough[y0:y1, x0:x1]  = np.where(cuff_pipe, 0.44, rough[y0:y1, x0:x1])

        elif r.role == "ribbed_legging":
            # Dark charcoal vertically-ribbed leggings with prominent metallic silver oval eyelets!
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            rib = 0.5 + 0.5 * np.sin(uu * math.pi * 52.0)
            t = np.clip(0.55 * rib + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
            col = CHAR_LO[None, None, :] * (1.0 - t[:, :, None]) + CHAR_HI[None, None, :] * t[:, :, None]

            # Iconic vertical column of bright metallic silver oval eyelets clearly visible from Front & 3/4!
            # U=0.50 is front (-Y); U=0.36 (right leg front-outer) & U=0.64 (left leg front-outer)!
            eu_target = 0.36 if r.meta.get("side") == "right" else 0.64
            eyelet_mask = np.zeros_like(vv, dtype=bool)
            eyelet_rim  = np.zeros_like(vv, dtype=bool)
            for vc in np.linspace(0.16, 0.86, 6):
                de = np.sqrt(((uu - eu_target) / 0.056) ** 2 + ((vv - vc) / 0.032) ** 2)
                eyelet_mask |= (de < 1.0) & (de > 0.42)
                eyelet_rim  |= (de <= 0.42)
            col[eyelet_mask] = np.array([0.88, 0.90, 0.95], dtype=np.float32)
            col[eyelet_rim]  = np.array([0.05, 0.05, 0.07], dtype=np.float32)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.where(eyelet_mask, 0.16, np.clip(0.68 + 0.14 * (1.0 - rib), 0.54, 0.86))
            metal[y0:y1, x0:x1]  = np.where(eyelet_mask, 0.92, 0.06)
            ao[y0:y1, x0:x1]     = np.clip(0.84 + 0.14 * rib, 0.65, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.14 * rib + 0.24 * eyelet_mask - 0.18 * eyelet_rim, 0.0, 1.0)

        elif r.role == "ivory_boot":
            # Glossy cool pearl-ivory patent leather sculptural high-wedge boots!
            nm = n_macro[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
            col = BOOT_LO[None, None, :] * (1.0 - t[:, :, None]) + BOOT_HI[None, None, :] * t[:, :, None]
            # Crisp subtle sole line near bottom + sleek sculpted shin shading
            scuff = np.clip((0.12 - vv) / 0.12, 0.0, 1.0) * (0.35 + 0.65 * nd)
            col *= (1.0 - 0.16 * scuff[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(0.16 + 0.10 * scuff + 0.05 * (1.0 - nm), 0.12, 0.34)
            metal[y0:y1, x0:x1]  = 0.08
            ao[y0:y1, x0:x1]     = np.clip(0.95 - 0.10 * scuff, 0.74, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.52 + 0.04 * nd, 0.0, 1.0)

        elif r.role == "cube_red":
            # Crisp architectural crimson-red wireframe puzzle cube struts with subtle ruby sheen!
            albedo[y0:y1, x0:x1] = CUBE_RED
            emiss[y0:y1, x0:x1]  = np.array([0.36, 0.02, 0.02], dtype=np.float32)
            rough[y0:y1, x0:x1]  = 0.22
            metal[y0:y1, x0:x1]  = 0.28
            ao[y0:y1, x0:x1]     = 1.0
            height[y0:y1, x0:x1] = 0.55

        elif r.role == "obsidian_orb":
            # Gleaming mirror-glossy jet-black metallic singularity sphere!
            albedo[y0:y1, x0:x1] = np.array([0.04, 0.04, 0.05], dtype=np.float32)
            rough[y0:y1, x0:x1]  = 0.05
            metal[y0:y1, x0:x1]  = 0.88
            ao[y0:y1, x0:x1]     = 1.0
            height[y0:y1, x0:x1] = 0.50

    normal = height_to_normal(height, strength=2.4)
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
    nrm_node.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.85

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

    world = bpy.data.worlds.new("CubeSavant_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.45, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.68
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
    add_area_light("Key_FL",  (-1.65, -2.10, 2.25), t, 155.0, 1.5, (1.00, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t,  98.0, 1.8, (0.95, 0.96, 1.00))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.95), t, 130.0, 1.6, (0.98, 0.97, 1.00))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.40), t,  92.0, 1.6, (0.96, 0.98, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.18, 0.20), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="cube_savant_proof_"))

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

    # Matched graceful 3/4 portrait angle showing elongated cranium + red wireframe cube + wedge boots!
    im_3q = render_view("portrait_3q", (-0.52, -1.42, 0.62), (-0.01, 0.0, 0.51), lens=48.0)
    im_front = render_view("front", (0.0, -1.56, 0.54), (0.0, 0.0, 0.50), lens=48.0)
    im_back_3q = render_view("side_back", (1.16, 1.12, 0.66), (0.0, 0.0, 0.50), lens=48.0)

    # BOPIS Cart 2.0m Comparison (LEFT: Original 5,268t from attic.glb vs RIGHT: New OPAQUE PBR)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "cube_savant":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find cube_savant in attic.glb"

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
    orig_obj.name = "orig_cube_savant"

    existing = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.data.objects if o not in existing and o.type == "MESH"]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.48
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.0)
    new_obj.scale = (1.0, 1.0, 1.0)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.14, 0.14, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.17, 0.17, 0.19), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 22, 26), outline=(214, 58, 62))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 246), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_ATTIC_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (cube_savant.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (26, 24, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 34, 40))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 58, 62), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_ATTIC_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Cube Savant / Vessa Quell (cube_savant, Gallery #69, Decoder) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 246, 246), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(208, 200, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (158, 36, 42), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 248, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 38, 46))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 246), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(128, 88, 96), width=1)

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

    print("[1/6] Building clean low-poly Cube Savant (Vessa Quell) mesh...")
    obj, atlas, shells_info = build_cube_savant_mesh()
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
        "display_name": "Vessa Quell (Cube Savant)",
        "gallery_source": "#69",
        "department": "Decoder",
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
        "comparison_vs_attic_glb": {
            "original_triangles": ORIG_ATTIC_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_ATTIC_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_ATTIC_DIMS,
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
