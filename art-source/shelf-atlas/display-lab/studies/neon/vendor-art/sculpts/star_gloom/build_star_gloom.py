#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Star Gloom (Smudgehex, Gallery #26, Witching)

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for star_gloom:
  - Target budget: ~2,400-3,600 tris (~85% reduction vs 19,374 packed loop.glb tris!)
  - 1 OPAQUE PBR material (M_StarGloom), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with generous UV padding & 7px gutter dilation for zero material seam bleed
  - Exact engine root node name: "star_gloom"
  - Exact extras: {"model": "star_gloom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to star_gloom.jpg & loop.glb canonical footprint (~0.876 x 0.573 x 1.000):
      1. Huge tilted round ink-charcoal head swirled with arcane purple-magenta spirals,
         ringed by 6 curling spiral ink-tendrils, with two huge round glowing golden-yellow
         eyes (emissive) and iconic glowing golden zig-zag jack-o'-lantern grin
      2. True watertight manifold genus-1 torso featuring a crisp see-through 5-pointed star
         cutout right through the chest, lined with a glowing crimson-red beveled inner rim
         (emissive) and dripping purple-black ink globules along the hem & armpit
      3. Raised left arm (+X) in a spooky 3-clawed crimson-tipped gesture and lowered right
         arm (-X) with a splayed 3-clawed crimson-tipped hand
      4. Wide bow-legged squatting stance with purple knee spirals and huge chunky flat-soled
         3-clawed crimson-tipped feet grounded rock-solid on Z=0.0 (verified outward sole normals)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/star_gloom"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/star_gloom.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "star_gloom"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_StarGloom"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_LOOP_TRIS = 19374
ORIG_LOOP_DIMS = [0.8762, 0.573, 1.0]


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
# Watertight Manifold Mesh Builder (Explicit Positive Signed Volume & Winding)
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

        # Explicit cap-winding assertion for flat-soled grounded parts (Astra's check #1!)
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

    def add_round_head(self, name: str, role: str, center: Vector, rot_euler: Euler,
                       rx: float, ry: float, rz: float, n_lon: int, n_lat: int, rect: AtlasRect):
        """
        Plump mischievous tilted Smudgehex head with subtle faceted low-poly charm.
        Front (-Y) centered cleanly at U = 0.50 so glowing eyes, zig-zag grin, and purple
        swirls paint distortion-free with zero seam across the face!
        """
        m = rot_euler.to_matrix().to_4x4()
        local_verts = [Vector((0.0, 0.0, rz))]
        for li in range(1, n_lat):
            theta = math.pi * li / n_lat
            st, ct = math.sin(theta), math.cos(theta)
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                ux, uy, uz = -math.sin(phi), math.cos(phi), ct
                # Subtle cute plump-cheek & slightly flattened front-face curve like star_gloom.jpg
                cheek = 1.0 + 0.06 * math.exp(-((uz + 0.14) / 0.35) ** 2) * (ux * ux)
                front_flat = 1.0 - 0.06 * max(0.0, -uy)
                x = rx * st * ux * cheek
                y = ry * st * uy * front_flat
                z = rz * uz
                local_verts.append(Vector((x, y, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -rz * 0.96)))

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs = [], []

        def uv_pt(li_idx: int, si_idx: int):
            return (0.02 + (si_idx / n_lon) * 0.96, 0.98 - (li_idx / n_lat) * 0.96)

        for si in range(n_lon):
            sn = (si + 1) % n_lon
            um = 0.02 + ((si + 0.5) / n_lon) * 0.96
            tris.append((0, 1 + sn, 1 + si))
            uvs.append(((um, 0.98), uv_pt(1, si + 1), uv_pt(1, si)))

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
            tris.append((i_bot, last_r + si, last_r + sn))
            uvs.append(((um, 0.02), uv_pt(n_lat - 1, si), uv_pt(n_lat - 1, si + 1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_star_hole_torso(self, name: str, role: str, center: Vector, rot_euler: Euler,
                            r_star_tip: float, r_star_val: float,
                            r_out_x: float, r_out_z: float, half_thick: float,
                            rect: AtlasRect):
        """
        True watertight manifold Genus-1 torso featuring a crisp SEE-THROUGH 5-pointed star
        cutout right through the chest, framed by a glowing crimson-red beveled inner rim!
        Topological torus of 8 cross-section rings x 20 perimeter segments = 320 tris,
        100% watertight, zero opposing normals, zero self-intersections, zero UV overlap!
        """
        m = rot_euler.to_matrix().to_4x4()

        # 10 primary star vertices (tips & valleys alternating, starting top +Z at pi/2)
        star10 = []
        for k in range(10):
            ang = math.pi * 0.5 + 2.0 * math.pi * k / 10.0
            r = r_star_tip if (k % 2 == 0) else r_star_val
            star10.append(Vector((r * math.cos(ang), 0.0, r * math.sin(ang))))

        # Subdivide each star edge into 2 -> 20 perimeter points (exact sharp 5-pointed star!)
        star20 = []
        for k in range(10):
            p0 = star10[k]
            p1 = star10[(k + 1) % 10]
            star20.append(p0)
            star20.append(0.5 * (p0 + p1))

        # 20 matching outer plump pear-shaped torso points at exact same polar angles
        out20 = []
        for p in star20:
            ang = math.atan2(p.z, p.x)
            ca, sa = math.cos(ang), math.sin(ang)
            # Slightly fuller hips/belly below center (sa < 0), slightly narrower shoulders above
            pear = 1.0 + 0.14 * max(0.0, -sa) - 0.05 * max(0.0, sa)
            ox = r_out_x * ca * pear
            oz = r_out_z * sa * (1.0 + 0.06 * max(0.0, -sa))
            out20.append(Vector((ox, 0.0, oz)))

        # 8 cross-section rings around the genus-1 torus loop:
        #   0: Front star inner lip         (glowing crimson inner rim)
        #   1: Front star outer bevel       (glowing crimson front bevel edge)
        #   2: Front outer chest shoulder   (charcoal-purple ink torso front)
        #   3: Outer torso mid equator      (plump outer side walls)
        #   4: Back outer chest shoulder    (charcoal-purple ink torso back)
        #   5: Back star outer bevel        (glowing crimson back bevel edge)
        #   6: Back star inner lip          (glowing crimson inner rim)
        #   7: Inner star tunnel mid        (blazing crimson inside tunnel)
        def ring_pt(i: int, r_idx: int) -> Vector:
            sp, op = star20[i], out20[i]
            # Interpolate radially between star inner edge and outer torso silhouette
            if r_idx == 0:
                p = sp * 1.00
                y = -half_thick * 0.86
            elif r_idx == 1:
                p = sp.lerp(op, 0.16)
                y = -half_thick * 1.00
            elif r_idx == 2:
                p = sp.lerp(op, 0.82)
                y = -half_thick * 0.90
            elif r_idx == 3:
                p = op * 1.00
                y = 0.0
            elif r_idx == 4:
                p = sp.lerp(op, 0.82)
                y = +half_thick * 0.90
            elif r_idx == 5:
                p = sp.lerp(op, 0.16)
                y = +half_thick * 1.00
            elif r_idx == 6:
                p = sp * 1.00
                y = +half_thick * 0.86
            else:  # r_idx == 7 (tunnel mid)
                p = sp * 0.97
                y = 0.0
            return Vector((p.x, y, p.z))

        N = 20
        R = 8
        local_verts = []
        for r_idx in range(R):
            for i in range(N):
                local_verts.append(ring_pt(i, r_idx))
        verts = [center + (m @ pt) for pt in local_verts]

        # UV unwrap torus cleanly to [0.02..0.98]^2 with ZERO overlap:
        #   V bands: r=0..1 (front star bevel), r=1..5 (outer dark torso), r=5..7..0 (back bevel + tunnel!)
        #   Reorder V seam cleanly so outer torso is V in [0.03..0.52] and crimson star tunnel/bevel is V in [0.55..0.97]!
        #   Map ring strip order starting from r=1 (outer front bevel -> outer torso -> back bevel -> tunnel -> back to r=1):
        strip_order = [1, 2, 3, 4, 5, 6, 7, 0]
        # Note: strip_idx 0..3 -> dark purple torso (1->2->3->4->5); strip_idx 4..7 -> glowing crimson star bevel & tunnel (5->6->7->0->1)!
        tris, uvs, sm_flags = [], [], []
        for si_r in range(R):
            ra = strip_order[si_r]
            rb = strip_order[(si_r + 1) % R]
            v0 = 0.03 + (si_r / R) * 0.94
            v1 = 0.03 + ((si_r + 1) / R) * 0.94
            # Keep crisp flat normals on star bevel & inner tunnel (si_r >= 4), smooth on plump outer chest!
            is_smooth = (si_r in (1, 2))
            for i in range(N):
                jn = (i + 1) % N
                u0 = 0.02 + (i / N) * 0.96
                u1 = 0.02 + ((i + 1) / N) * 0.96
                a = ra * N + i
                b = ra * N + jn
                c = rb * N + jn
                d = rb * N + i
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_flags.append(is_smooth)
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_flags.append(is_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_curved_tube(self, name: str, role: str, pts: list[Vector],
                        radii_xy: list[tuple[float, float]], sides: int, rect: AtlasRect,
                        up_hint: Vector = Vector((0, 0, 1)), smooth: bool = True,
                        tip_point_len: float = 0.0, start_cap_len: float = 0.0):
        """Watertight open curved tapered tube with clean parallel-transport frames and flat end caps."""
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
        tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.50
        p_end = pts[-1] + tangents[-1] * tc

        ring_verts, ring_vs = [], []
        for i in range(n):
            fx, fy, _ = frames[i]
            rx, ry = radii_xy[i]
            ring = [
                pts[i] + fx * (rx * math.cos(2.0 * math.pi * s / sides))
                       + fy * (ry * math.sin(2.0 * math.pi * s / sides))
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
            tris.append((0, 1 + sn, 1 + s))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, ring_vs[0]), (u0, ring_vs[0])))
            sm_flags.append(False)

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

        last_b = 1 + (n - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            tris.append((i_end, last_b + s, last_b + sn))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, ring_vs[-1]), (u1, ring_vs[-1])))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_flat_sole_foot(self, name: str, role: str, center_xy: tuple[float, float],
                           yaw_deg: float, half_w: float, half_l: float, height: float,
                           rect: AtlasRect, z_sole: float = 0.0):
        """
        Chunky faceted low-poly monster foot block with an explicit flat bottom sole at Z=z_sole
        whose outward normal is verified strictly (0, 0, -1)!
        """
        cx, cy = center_xy
        m = Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
        sides = 8
        # Bottom sole ring at Z = z_sole, mid-foot flare at Z = z_sole + 0.45*h, top ankle pad at Z = z_sole + h
        local_verts = []
        for s in range(sides):
            ang = math.pi / sides + 2.0 * math.pi * s / sides
            ca, sa = math.cos(ang), math.sin(ang)
            # Wider toward front (-Y) where the 3 big crimson claws attach
            front_w = 1.0 + 0.16 * max(0.0, -sa)
            local_verts.append(Vector((half_w * ca * front_w, half_l * sa, 0.0)))
        for s in range(sides):
            ang = math.pi / sides + 2.0 * math.pi * s / sides
            ca, sa = math.cos(ang), math.sin(ang)
            front_w = 1.0 + 0.12 * max(0.0, -sa)
            local_verts.append(Vector((half_w * 0.96 * ca * front_w, half_l * 0.96 * sa, height * 0.52)))
        for s in range(sides):
            ang = math.pi / sides + 2.0 * math.pi * s / sides
            ca, sa = math.cos(ang), math.sin(ang)
            local_verts.append(Vector((half_w * 0.62 * ca, half_l * 0.62 * sa, height)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, 0.0)))
        i_top = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, height)))

        origin = Vector((cx, cy, z_sole))
        verts = [origin + (m @ pt) for pt in local_verts]
        # Force exact Z = z_sole on bottom sole ring & center!
        for vi in list(range(sides)) + [i_bot]:
            verts[vi].z = z_sole

        tris, uvs = [], []
        # Side walls packed in V: [0.04..0.54]
        for r_idx, (v0, v1) in enumerate([(0.04, 0.29), (0.29, 0.54)]):
            b0 = r_idx * sides
            b1 = (r_idx + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.03 + (s / sides) * 0.94
                u1 = 0.03 + ((s + 1) / sides) * 0.94
                tris.append((b0 + s, b0 + sn, b1 + sn)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((b0 + s, b1 + sn, b1 + s)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        # Bottom sole cap (downward outward normal -Z!): CW from +Z => (i_bot, sn, s)
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            tris.append((i_bot, sn, s))
            uvs.append(((0.26, 0.77), (0.26 + 0.18 * math.cos(a1), 0.77 + 0.18 * math.sin(a1)),
                        (0.26 + 0.18 * math.cos(a0), 0.77 + 0.18 * math.sin(a0))))
            # Top ankle cap (upward outward normal +Z!): CCW from +Z => (i_top, 2*sides+s, 2*sides+sn)
            tris.append((i_top, 2 * sides + s, 2 * sides + sn))
            uvs.append(((0.74, 0.77), (0.74 + 0.18 * math.cos(a0), 0.77 + 0.18 * math.sin(a0)),
                        (0.74 + 0.18 * math.cos(a1), 0.77 + 0.18 * math.sin(a1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False, verify_flat_sole_z=z_sole)

    def add_flat_sole_claw(self, name: str, role: str, root_xy: tuple[float, float],
                           tip_xy: tuple[float, float], base_w: float, base_h: float,
                           rect: AtlasRect, z_sole: float = 0.0):
        """
        Chunky faceted crimson-tipped foot claw wedge resting flat on Z=z_sole
        (strictly downward outward sole normal (0, 0, -1), verified!).
        """
        p0 = Vector((root_xy[0], root_xy[1], z_sole))
        p1 = Vector((tip_xy[0], tip_xy[1], z_sole))
        fwd = (p1 - p0)
        length = fwd.length
        fd = fwd.normalized()
        rt = Vector((fd.y, -fd.x, 0.0)).normalized()
        up = Vector((0.0, 0.0, 1.0))

        # 5-vert faceted claw wedge: flat rectangular/trapezoidal bottom sole at Z=z_sole + raised dorsal ridge!
        # Bottom sole: 0(root-left), 1(root-right), 2(mid-right), 3(tip), 4(mid-left) — strictly planar at Z=z_sole!
        # Dorsal ridge: 5(root-top-left), 6(root-top-right), 7(mid-ridge-top)
        hw = base_w * 0.5
        verts = [
            p0 - rt * hw,                                       # 0 RL sole
            p0 + rt * hw,                                       # 1 RR sole
            p0 + fd * (length * 0.52) + rt * (hw * 0.62),       # 2 MR sole
            p1,                                                 # 3 TIP sole
            p0 + fd * (length * 0.52) - rt * (hw * 0.62),       # 4 ML sole
            p0 - rt * (hw * 0.65) + up * base_h,                # 5 RL top
            p0 + rt * (hw * 0.65) + up * base_h,                # 6 RR top
            p0 + fd * (length * 0.48) + up * (base_h * 0.72),   # 7 MID top ridge
        ]
        for vi in (0, 1, 2, 3, 4):
            verts[vi].z = z_sole

        # Note: in XY, rt points RIGHT of fd (since fd x up = (fd.y, -fd.x, 0) = rt!).
        # Looking from +Z down: 0(left) -> 1(right) -> 2(mid-right) -> 3(tip) -> 4(mid-left) is CCW around +Z!
        # So for downward normal (-Z) on bottom sole, wind CW from +Z: (0, 4, 3), (0, 3, 2), (0, 2, 1)!
        tris = [
            # Flat bottom sole (strictly -Z normal!)
            (0, 4, 3), (0, 3, 2), (0, 2, 1),
            # Back heel cap (embedded inside foot)
            (0, 1, 6), (0, 6, 5),
            # Left side facets
            (0, 5, 7), (0, 7, 4), (4, 7, 3),
            # Right side facets
            (1, 2, 7), (1, 7, 6), (2, 3, 7),
            # Dorsal top facet
            (5, 6, 7),
        ]
        # Pack all 12 triangles cleanly with non-overlapping UVs where V = 0 at root (dark ink) -> V = 1 at tip (vivid crimson!)
        # Project each face cleanly into non-overlapping strips along U!
        uvs = []
        # Map top/sides cleanly into V=0.05 (root) -> V=0.95 (tip) across 4 non-overlapping U columns:
        # Col 0 (U: 0.03..0.24): left facets; Col 1 (U: 0.27..0.48): top+back; Col 2 (U: 0.51..0.72): right facets; Col 3 (U: 0.75..0.97): sole
        uv_map = [
            # Sole (Col 3)
            ((0.76, 0.06), (0.76, 0.52), (0.86, 0.94)),
            ((0.76, 0.06), (0.86, 0.94), (0.96, 0.52)),
            ((0.76, 0.06), (0.96, 0.52), (0.96, 0.06)),
            # Back (Col 1 bottom)
            ((0.28, 0.04), (0.47, 0.04), (0.44, 0.22)),
            ((0.28, 0.04), (0.44, 0.22), (0.31, 0.22)),
            # Left side (Col 0)
            ((0.04, 0.06), (0.23, 0.06), (0.21, 0.54)),
            ((0.04, 0.06), (0.21, 0.54), (0.04, 0.54)),
            ((0.04, 0.54), (0.21, 0.54), (0.12, 0.95)),
            # Right side (Col 2)
            ((0.71, 0.06), (0.71, 0.54), (0.54, 0.54)),
            ((0.71, 0.06), (0.54, 0.54), (0.52, 0.06)),
            ((0.71, 0.54), (0.62, 0.95), (0.54, 0.54)),
            # Dorsal top (Col 1 upper)
            ((0.29, 0.28), (0.46, 0.28), (0.375, 0.78)),
        ]
        uvs = uv_map
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False, verify_flat_sole_z=z_sole)


# ---------------------------------------------------------------------------
# Star Gloom (Smudgehex) Mesh Construction (~2,850 tris, -85% vs 19,374!)
# ---------------------------------------------------------------------------
def build_star_gloom_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.006-0.012 gutters for 7px dilation!)
    r_head     = AtlasRect("head_body",   "smudge_face",  0.012, 0.620, 0.455, 0.988)
    r_torso    = AtlasRect("torso_star",  "star_torso",   0.470, 0.620, 0.988, 0.988)

    pool_curls = RectPool(build_grid_rects("curl", "ink_curl",   6, 6, 1, 0.010, 0.455, 0.990, 0.605, pad=0.006))
    pool_limbs = RectPool(build_grid_rects("limb", "ink_swirl",  12, 6, 2, 0.010, 0.240, 0.990, 0.442, pad=0.006))
    pool_claws = RectPool(build_grid_rects("claw", "crimson_claw", 14, 7, 2, 0.010, 0.010, 0.680, 0.228, pad=0.006))
    pool_drips = RectPool(build_grid_rects("drip", "ink_drip",    8, 4, 2, 0.692, 0.010, 0.990, 0.228, pad=0.006))

    atlas: list[AtlasRect] = (
        [r_head, r_torso] + pool_curls.rects + pool_limbs.rects + pool_claws.rects + pool_drips.rects
    )

    # -----------------------------------------------------------------------
    # 1. HUGE TILTED ROUND HEAD + 6 FULLER CURLING SPIRAL INK TENDRILS
    # -----------------------------------------------------------------------
    head_center = Vector((-0.056, -0.028, 0.678))
    head_rot = Euler((math.radians(-6.0), math.radians(-22.0), math.radians(-10.0)), "XYZ")
    head_mat = head_rot.to_matrix().to_4x4()
    mb.add_round_head(
        "head_body", "smudge_face", head_center, head_rot,
        rx=0.218, ry=0.204, rz=0.202, n_lon=20, n_lat=12, rect=r_head,
    )

    # 6 Iconic Chunky Spiral Ink Curls radiating playfully around the head perimeter!
    curl_specs = [
        ("curl_top", [
            Vector((+0.005, +0.010, +0.160)),
            Vector((+0.020, +0.024, +0.272)),
            Vector((+0.092, +0.036, +0.324)),
            Vector((+0.144, +0.040, +0.292)),
            Vector((+0.124, +0.040, +0.246)),
        ], 0.044, 0.010),
        ("curl_ul", [
            Vector((-0.098, +0.016, +0.138)),
            Vector((-0.180, +0.032, +0.222)),
            Vector((-0.256, +0.046, +0.205)),
            Vector((-0.268, +0.050, +0.148)),
            Vector((-0.230, +0.050, +0.122)),
        ], 0.042, 0.010),
        ("curl_fl", [
            Vector((-0.172, +0.014, +0.036)),
            Vector((-0.292, +0.032, +0.044)),
            Vector((-0.360, +0.046, -0.026)),
            Vector((-0.342, +0.052, -0.098)),
            Vector((-0.288, +0.052, -0.105)),
        ], 0.042, 0.010),
        ("curl_ll", [
            Vector((-0.155, +0.022, -0.076)),
            Vector((-0.235, +0.038, -0.114)),
            Vector((-0.256, +0.048, -0.170)),
            Vector((-0.215, +0.050, -0.194)),
        ], 0.028, 0.008),
        ("curl_ur", [
            Vector((+0.110, +0.016, +0.134)),
            Vector((+0.198, +0.032, +0.198)),
            Vector((+0.262, +0.044, +0.164)),
            Vector((+0.260, +0.048, +0.110)),
            Vector((+0.222, +0.048, +0.096)),
        ], 0.036, 0.009),
        ("curl_fr", [
            Vector((+0.170, +0.020, +0.020)),
            Vector((+0.250, +0.038, +0.016)),
            Vector((+0.282, +0.048, -0.030)),
            Vector((+0.258, +0.050, -0.066)),
        ], 0.028, 0.008),
    ]
    for cname, cpts_local, rr, rt in curl_specs:
        n_samp = 9 if len(cpts_local) >= 5 else 6
        eval_pts = [head_center + (head_mat @ pt) for pt in eval_catmull_rom(cpts_local, n_samp)]
        rads = [
            (rr * ((1.0 - t) ** 0.80) + rt * (t ** 0.80),
             (rr * 0.78) * ((1.0 - t) ** 0.80) + (rt * 0.85) * (t ** 0.80))
            for t in np.linspace(0.0, 1.0, n_samp)
        ]
        mb.add_curved_tube(
            cname, "ink_curl", eval_pts, rads, sides=7,
            rect=pool_curls.take(cname, "ink_curl"),
            up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.014,
        )

    # -----------------------------------------------------------------------
    # 2. TRUE WATERTIGHT GENUS-1 STAR-HOLE TORSO + DRIPPING INK GLOBULES
    # -----------------------------------------------------------------------
    torso_center = Vector((+0.012, +0.016, 0.368))
    torso_rot = Euler((math.radians(4.0), math.radians(-5.0), math.radians(-4.0)), "XYZ")
    mb.add_star_hole_torso(
        "torso_star", "star_torso", torso_center, torso_rot,
        r_star_tip=0.112, r_star_val=0.050,
        r_out_x=0.168, r_out_z=0.160, half_thick=0.094,
        rect=r_torso,
    )

    mb.add_curved_tube(
        "neck_bridge", "ink_drip",
        [Vector((-0.005, +0.006, 0.502)), Vector((-0.028, -0.008, 0.558))],
        [(0.072, 0.062), (0.076, 0.066)],
        sides=7, rect=pool_drips.take("neck_bridge", "ink_drip"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )

    drip_specs = [
        ("drip_hem_0", Vector((-0.058, -0.026, 0.256)), Vector((-0.064, -0.030, 0.198)), 0.022, 0.016),
        ("drip_hem_1", Vector((-0.005, -0.034, 0.236)), Vector((-0.006, -0.038, 0.160)), 0.024, 0.020),
        ("drip_hem_2", Vector((+0.050, -0.026, 0.240)), Vector((+0.054, -0.028, 0.184)), 0.022, 0.016),
        ("drip_hem_3", Vector((+0.098, -0.008, 0.254)), Vector((+0.106, -0.008, 0.208)), 0.018, 0.013),
        ("drip_arm_0", Vector((-0.148, -0.005, 0.416)), Vector((-0.156, -0.008, 0.358)), 0.018, 0.013),
        ("drip_arm_1", Vector((-0.122, -0.008, 0.406)), Vector((-0.126, -0.010, 0.370)), 0.015, 0.011),
    ]
    for dname, p0, p1, r0, r_bulb in drip_specs:
        pm = p0.lerp(p1, 0.58)
        mb.add_curved_tube(
            dname, "ink_drip", [p0, pm, p1],
            [(r0, r0), (r0 * 0.65, r0 * 0.65), (r_bulb, r_bulb)],
            sides=6, rect=pool_drips.take(dname, "ink_drip"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )

    # -----------------------------------------------------------------------
    # 3. RAISED LEFT ARM (+X) & LOWERED RIGHT ARM (-X) WITH CRIMSON CLAW HANDS
    # -----------------------------------------------------------------------
    l_sh = Vector((+0.122, +0.010, 0.445))
    l_el = Vector((+0.238, -0.042, 0.468))
    l_wr = Vector((+0.292, -0.142, 0.558))

    mb.add_curved_tube(
        "l_upper_arm", "ink_swirl", [l_sh, l_el],
        [(0.050, 0.048), (0.050, 0.048)],
        sides=7, rect=pool_limbs.take("l_upper_arm", "ink_swirl"),
        up_hint=Vector((0, 0, 1)), smooth=False,
    )
    mb.add_curved_tube(
        "l_forearm", "ink_swirl", [l_el + Vector((-0.018, 0.008, -0.006)), l_wr],
        [(0.052, 0.050), (0.074, 0.062)],
        sides=7, rect=pool_limbs.take("l_forearm", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )
    l_palm_c = Vector((+0.320, -0.175, 0.596))
    mb.add_curved_tube(
        "l_palm", "ink_swirl", [l_wr - Vector((0.01, -0.01, 0.01)), l_palm_c, Vector((+0.360, -0.192, 0.625))],
        [(0.070, 0.056), (0.084, 0.058), (0.068, 0.048)],
        sides=7, rect=pool_limbs.take("l_palm", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )

    # 3 HUGE Chunky Hooked Crimson-Tipped Claws on Raised Left Hand (hero foreground reach!)
    l_claws = [
        ("l_claw_thumb", [
            Vector((+0.285, -0.175, 0.582)),
            Vector((+0.222, -0.222, 0.562)),
            Vector((+0.258, -0.246, 0.506)),
        ], [(0.044, 0.038), (0.035, 0.030), (0.012, 0.011)]),
        ("l_claw_upper", [
            Vector((+0.326, -0.184, 0.632)),
            Vector((+0.336, -0.198, 0.742)),
            Vector((+0.415, -0.186, 0.764)),
        ], [(0.046, 0.040), (0.038, 0.033), (0.013, 0.012)]),
        ("l_claw_outer", [
            Vector((+0.364, -0.182, 0.598)),
            Vector((+0.448, -0.178, 0.652)),
            Vector((+0.492, -0.162, 0.592)),
        ], [(0.044, 0.038), (0.036, 0.031), (0.012, 0.011)]),
    ]
    for cname, cpts, crads in l_claws:
        mb.add_curved_tube(
            cname, "crimson_claw", eval_catmull_rom(cpts, 5),
            [crads[0],
             (0.72 * crads[0][0] + 0.28 * crads[1][0], 0.72 * crads[0][1] + 0.28 * crads[1][1]),
             crads[1],
             (0.55 * crads[1][0] + 0.45 * crads[2][0], 0.55 * crads[1][1] + 0.45 * crads[2][1]),
             crads[2]],
            sides=7, rect=pool_claws.take(cname, "crimson_claw"),
            up_hint=Vector((0, -1, 0)), smooth=False, tip_point_len=0.030,
        )

    # RIGHT ARM (-X, viewer's LEFT — reaching down-out to the side with 3 crimson claws!)
    r_sh = Vector((-0.114, +0.010, 0.438))
    r_el = Vector((-0.252, -0.022, 0.388))
    r_wr = Vector((-0.312, -0.082, 0.305))

    mb.add_curved_tube(
        "r_upper_arm", "ink_swirl", [r_sh, r_el],
        [(0.046, 0.044), (0.044, 0.042)],
        sides=7, rect=pool_limbs.take("r_upper_arm", "ink_swirl"),
        up_hint=Vector((0, 0, 1)), smooth=False,
    )
    mb.add_curved_tube(
        "r_forearm", "ink_swirl", [r_el + Vector((0.014, 0.005, 0.008)), r_wr],
        [(0.046, 0.044), (0.060, 0.050)],
        sides=7, rect=pool_limbs.take("r_forearm", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )
    r_palm_c = Vector((-0.345, -0.106, 0.274))
    mb.add_curved_tube(
        "r_palm", "ink_swirl", [r_wr + Vector((0.01, 0.01, 0.01)), r_palm_c],
        [(0.058, 0.048), (0.070, 0.048)],
        sides=7, rect=pool_limbs.take("r_palm", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )

    r_claws = [
        ("r_claw_0", [
            Vector((-0.372, -0.104, 0.278)),
            Vector((-0.430, -0.118, 0.236)),
            Vector((-0.438, -0.120, 0.164)),
        ]),
        ("r_claw_1", [
            Vector((-0.348, -0.116, 0.264)),
            Vector((-0.370, -0.132, 0.200)),
            Vector((-0.354, -0.138, 0.136)),
        ]),
        ("r_claw_2", [
            Vector((-0.306, -0.110, 0.272)),
            Vector((-0.278, -0.128, 0.236)),
            Vector((-0.272, -0.128, 0.184)),
        ]),
    ]
    for cname, cpts in r_claws:
        mb.add_curved_tube(
            cname, "crimson_claw", eval_catmull_rom(cpts, 4),
            [(0.032, 0.028), (0.027, 0.024), (0.021, 0.018), (0.009, 0.008)],
            sides=6, rect=pool_claws.take(cname, "crimson_claw"),
            up_hint=Vector((0, -1, 0)), smooth=False, tip_point_len=0.024,
        )

    # -----------------------------------------------------------------------
    # 4. WIDE BOW-LEGGED SQUAT + HUGE FLAT-SOLED 3-CLAWED CRIMSON FEET (Z=0!)
    # -----------------------------------------------------------------------
    r_hip  = Vector((-0.080, +0.026, 0.275))
    r_knee = Vector((-0.198, -0.010, 0.242))
    r_ank  = Vector((-0.176, +0.024, 0.085))
    mb.add_curved_tube(
        "r_thigh", "knee_spiral", [r_hip, r_knee],
        [(0.060, 0.056), (0.060, 0.058)],
        sides=7, rect=pool_limbs.take("r_thigh", "knee_spiral"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )
    mb.add_curved_tube(
        "r_shin", "ink_swirl", [r_knee + Vector((0.008, 0.004, 0.012)), r_ank],
        [(0.056, 0.054), (0.060, 0.058)],
        sides=7, rect=pool_limbs.take("r_shin", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )

    r_foot_xy = (-0.218, -0.036)
    mb.add_flat_sole_foot(
        "r_foot", "ink_swirl", r_foot_xy, yaw_deg=+22.0,
        half_w=0.126, half_l=0.140, height=0.100,
        rect=pool_limbs.take("r_foot", "ink_swirl"), z_sole=0.0,
    )
    r_toe_specs = [
        ("r_foot_claw_0", (-0.278, -0.088), (-0.372, -0.184), 0.080, 0.082),
        ("r_foot_claw_1", (-0.228, -0.114), (-0.278, -0.246), 0.084, 0.088),
        ("r_foot_claw_2", (-0.170, -0.106), (-0.180, -0.224), 0.078, 0.078),
    ]
    for tname, rxy, txy, bw, bh in r_toe_specs:
        mb.add_flat_sole_claw(
            tname, "crimson_claw", rxy, txy, bw, bh,
            rect=pool_claws.take(tname, "crimson_claw"), z_sole=0.0,
        )

    l_hip  = Vector((+0.104, +0.026, 0.278))
    l_knee = Vector((+0.238, -0.006, 0.222))
    l_ank  = Vector((+0.202, +0.028, 0.085))
    mb.add_curved_tube(
        "l_thigh", "knee_spiral", [l_hip, l_knee],
        [(0.060, 0.056), (0.060, 0.058)],
        sides=7, rect=pool_limbs.take("l_thigh", "knee_spiral"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )
    mb.add_curved_tube(
        "l_shin", "ink_swirl", [l_knee + Vector((-0.008, 0.004, 0.012)), l_ank],
        [(0.056, 0.054), (0.060, 0.058)],
        sides=7, rect=pool_limbs.take("l_shin", "ink_swirl"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )

    l_foot_xy = (+0.238, -0.026)
    mb.add_flat_sole_foot(
        "l_foot", "ink_swirl", l_foot_xy, yaw_deg=-24.0,
        half_w=0.122, half_l=0.136, height=0.098,
        rect=pool_limbs.take("l_foot", "ink_swirl"), z_sole=0.0,
    )
    l_toe_specs = [
        ("l_foot_claw_0", (+0.194, -0.098), (+0.212, -0.214), 0.076, 0.076),
        ("l_foot_claw_1", (+0.250, -0.106), (+0.308, -0.228), 0.082, 0.084),
        ("l_foot_claw_2", (+0.300, -0.078), (+0.398, -0.168), 0.078, 0.078),
    ]
    for tname, rxy, txy, bw, bh in l_toe_specs:
        mb.add_flat_sole_claw(
            tname, "crimson_claw", rxy, txy, bw, bh,
            rect=pool_claws.take(tname, "crimson_claw"), z_sole=0.0,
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
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 149)
        norm += amp
        amp *= 0.5
    return acc / norm


def spiral_mask(uu: np.ndarray, vv: np.ndarray, cu: float, cv: float,
                radius: float, turns: float = 2.0, width: float = 0.42) -> np.ndarray:
    """Clean procedural Archimedean purple spiral mark for Smudgehex forehead, cheeks, and knees!"""
    du = (uu - cu) / radius
    dv = (vv - cv) / radius
    r = np.sqrt(du * du + dv * dv)
    ang = np.arctan2(dv, du)
    # Spiral phase along radius
    phase = r * turns * 2.0 * math.pi - ang
    wave = 0.5 + 0.5 * np.cos(phase)
    band = np.clip((wave - (1.0 - width)) / width, 0.0, 1.0)
    falloff = np.clip(1.0 - (r / 1.05) ** 2.2, 0.0, 1.0)
    return band * falloff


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
    # Deep velvety ink-charcoal gutter fill so mipmaps never bleed bright fringes!
    albedo = np.full((H, W, 3), [0.10, 0.07, 0.13], dtype=np.float32)
    ao     = np.full((H, W), 0.90, dtype=np.float32)
    rough  = np.full((H, W), 0.78, dtype=np.float32)
    metal  = np.full((H, W), 0.04, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 14, 4, seed=261)
    n_med   = fbm_2d(H, W, 38, 3, seed=271)
    n_fine  = fbm_2d(H, W, 120, 2, seed=283)

    # Deep velvety ink-charcoal palette matched directly to star_gloom.jpg
    INK_HI   = np.array([0.13, 0.09, 0.16], dtype=np.float32)
    INK_LO   = np.array([0.05, 0.03, 0.07], dtype=np.float32)
    PURP_HI  = np.array([0.46, 0.13, 0.48], dtype=np.float32)
    PURP_LO  = np.array([0.22, 0.06, 0.27], dtype=np.float32)
    CRIM_HI  = np.array([0.95, 0.08, 0.12], dtype=np.float32)
    CRIM_LO  = np.array([0.46, 0.02, 0.07], dtype=np.float32)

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

    def paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.22):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = INK_LO[None, None, :] * (1.0 - t[:, :, None]) + INK_HI[None, None, :] * t[:, :, None]

        # Localized smudgy arcane purple mottling without washing out the deep ink-black!
        sw = np.clip((nm - (1.0 - swirl_amt * 1.40)) * 3.8, 0.0, 1.0) * 0.72
        purp = PURP_LO[None, None, :] * (1.0 - nd[:, :, None]) + PURP_HI[None, None, :] * nd[:, :, None]
        col = col * (1.0 - sw[:, :, None]) + purp * sw[:, :, None]

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.78 - 0.10 * sw + 0.08 * nf, 0.60, 0.94)
        metal[y0:y1, x0:x1]  = 0.04
        ao[y0:y1, x0:x1]     = np.clip(0.92 - 0.14 * (1.0 - nd), 0.62, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.10 * nm + 0.06 * nf, 0.0, 1.0)

    def paint_smudge_face(x0, y0, x1, y1, uu, vv):
        paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.16)
        col = albedo[y0:y1, x0:x1].copy()
        em  = np.zeros_like(col)
        rg  = rough[y0:y1, x0:x1].copy()
        ht  = height[y0:y1, x0:x1].copy()
        nd  = n_med[y0:y1, x0:x1]

        # Crisp vibrant arcane purple spirals on forehead & both cheeks!
        sp_fore = spiral_mask(uu, vv, 0.50, 0.77, radius=0.120, turns=2.0, width=0.52)
        sp_ch_l = spiral_mask(uu, vv, 0.30, 0.50, radius=0.078, turns=1.8, width=0.52)
        sp_ch_r = spiral_mask(uu, vv, 0.70, 0.50, radius=0.078, turns=1.8, width=0.52)
        sp_all  = np.clip(sp_fore + sp_ch_l + sp_ch_r, 0.0, 1.0)
        purp_hi = PURP_HI[None, None, :] * (0.90 + 0.28 * nd[:, :, None])
        col = col * (1.0 - 0.88 * sp_all[:, :, None]) + purp_hi * (0.88 * sp_all[:, :, None])

        # --- TWO HUGE ROUND SUNNY GOLDEN-YELLOW EYES (crisp tight orange halo!) ---
        for eu_c, ev_c in [(0.405, 0.525), (0.595, 0.525)]:
            du = (uu - eu_c) * 1.85
            dv = (vv - ev_c) * 1.00
            r = np.sqrt(du * du + dv * dv)
            in_eye  = r < 0.098
            in_halo = (r >= 0.098) & (r < 0.124)

            halo_t = np.clip(1.0 - (r - 0.098) / 0.026, 0.0, 1.0) ** 1.5
            col[:, :, 0] = np.where(in_halo, col[:, :, 0] * (1.0 - halo_t) + 0.86 * halo_t, col[:, :, 0])
            col[:, :, 1] = np.where(in_halo, col[:, :, 1] * (1.0 - halo_t) + 0.38 * halo_t, col[:, :, 1])
            col[:, :, 2] = np.where(in_halo, col[:, :, 2] * (1.0 - halo_t) + 0.01 * halo_t, col[:, :, 2])
            em[:, :, 0]  = np.where(in_halo, np.maximum(em[:, :, 0], 0.42 * halo_t), em[:, :, 0])
            em[:, :, 1]  = np.where(in_halo, np.maximum(em[:, :, 1], 0.16 * halo_t), em[:, :, 1])

            core = np.clip(1.0 - (r / 0.098) ** 1.8, 0.0, 1.0)
            col[:, :, 0] = np.where(in_eye, 1.00, col[:, :, 0])
            col[:, :, 1] = np.where(in_eye, np.clip(0.80 + 0.19 * core, 0.0, 1.0), col[:, :, 1])
            col[:, :, 2] = np.where(in_eye, np.clip(0.02 + 0.14 * (core ** 2.0), 0.0, 1.0), col[:, :, 2])
            em[:, :, 0]  = np.where(in_eye, 0.96, em[:, :, 0])
            em[:, :, 1]  = np.where(in_eye, np.clip(0.76 + 0.22 * core, 0.0, 1.0), em[:, :, 1])
            em[:, :, 2]  = np.where(in_eye, np.clip(0.01 + 0.10 * (core ** 2.0), 0.0, 1.0), em[:, :, 2])
            rg[in_eye]   = 0.18
            ht[in_eye]   = 0.62

        # --- ICONIC BLAZING SUNNY-GOLD ZIG-ZAG JACK-O'-LANTERN GRIN! ---
        du_m = uu - 0.50
        adu_m = np.abs(du_m)
        smile_arc = 0.295 + 0.092 * ((adu_m / 0.188) ** 1.55)
        tri_phase = (du_m / 0.072) + 0.25
        tri_wave = 2.0 * np.abs(2.0 * (tri_phase - np.floor(tri_phase + 0.5))) - 1.0
        grin_v = smile_arc + 0.038 * tri_wave * np.clip(1.0 - (adu_m / 0.205) ** 2.4, 0.0, 1.0)
        dist_grin = np.abs(vv - grin_v)
        grin_half_w = 0.020 * np.clip(1.0 - (adu_m / 0.195) ** 2.2, 0.0, 1.0) ** 0.52
        in_grin = (adu_m < 0.193) & (dist_grin < grin_half_w)
        in_grin_halo = (adu_m < 0.202) & (dist_grin >= grin_half_w) & (dist_grin < (grin_half_w + 0.011))

        gh_t = np.clip(1.0 - (dist_grin - grin_half_w) / 0.011, 0.0, 1.0)
        col[:, :, 0] = np.where(in_grin_halo, col[:, :, 0] * (1.0 - gh_t) + 0.80 * gh_t, col[:, :, 0])
        col[:, :, 1] = np.where(in_grin_halo, col[:, :, 1] * (1.0 - gh_t) + 0.34 * gh_t, col[:, :, 1])
        em[:, :, 0]  = np.where(in_grin_halo, np.maximum(em[:, :, 0], 0.34 * gh_t), em[:, :, 0])
        em[:, :, 1]  = np.where(in_grin_halo, np.maximum(em[:, :, 1], 0.14 * gh_t), em[:, :, 1])

        g_core = np.clip(1.0 - dist_grin / (grin_half_w + 1e-4), 0.0, 1.0) ** 0.7
        col[:, :, 0] = np.where(in_grin, 1.00, col[:, :, 0])
        col[:, :, 1] = np.where(in_grin, np.clip(0.78 + 0.20 * g_core, 0.0, 1.0), col[:, :, 1])
        col[:, :, 2] = np.where(in_grin, np.clip(0.02 + 0.12 * (g_core ** 1.8), 0.0, 1.0), col[:, :, 2])
        em[:, :, 0]  = np.where(in_grin, 0.96, em[:, :, 0])
        em[:, :, 1]  = np.where(in_grin, np.clip(0.74 + 0.24 * g_core, 0.0, 1.0), em[:, :, 1])
        em[:, :, 2]  = np.where(in_grin, np.clip(0.01 + 0.10 * (g_core ** 1.8), 0.0, 1.0), em[:, :, 2])
        rg[in_grin]  = 0.20
        ht[in_grin]  = 0.42

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = rg
        height[y0:y1, x0:x1] = ht

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "smudge_face":
            paint_smudge_face(x0, y0, x1, y1, uu, vv)

        elif r.role == "star_torso":
            paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.26)
            col = albedo[y0:y1, x0:x1].copy()
            em  = np.zeros_like(col)
            nd  = n_med[y0:y1, x0:x1]

            in_star_rim = np.clip((vv - 0.46) / 0.07, 0.0, 1.0)
            front_lip_glow = np.clip((0.08 - vv) / 0.08, 0.0, 1.0)
            crimson_mask = np.clip(np.maximum(in_star_rim, front_lip_glow), 0.0, 1.0)

            crim_c = CRIM_LO[None, None, :] * (1.0 - nd[:, :, None]) + CRIM_HI[None, None, :] * nd[:, :, None]
            edge_hot = np.exp(-((vv - 0.56) / 0.08) ** 2) + np.exp(-((vv - 0.92) / 0.08) ** 2)
            crim_c[:, :, 0] = np.clip(crim_c[:, :, 0] + 0.16 * edge_hot, 0.0, 1.0)
            crim_c[:, :, 1] = np.clip(crim_c[:, :, 1] + 0.12 * edge_hot, 0.0, 1.0)

            col = col * (1.0 - crimson_mask[:, :, None]) + crim_c * crimson_mask[:, :, None]
            em[:, :, 0] = np.clip(crimson_mask * (0.76 + 0.24 * edge_hot), 0.0, 1.0)
            em[:, :, 1] = np.clip(crimson_mask * (0.06 + 0.14 * edge_hot), 0.0, 1.0)
            em[:, :, 2] = np.clip(crimson_mask * 0.03, 0.0, 1.0)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.where(crimson_mask > 0.5, 0.36, rough[y0:y1, x0:x1])

        elif r.role == "ink_curl":
            paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.24)
            col = albedo[y0:y1, x0:x1].copy()
            ridge = np.exp(-((uu - 0.50) / 0.26) ** 2) * (1.0 - 0.40 * vv)
            col = col * (1.0 - 0.35 * ridge[:, :, None]) + PURP_HI[None, None, :] * (0.35 * ridge[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

        elif r.role == "knee_spiral":
            paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.18)
            col = albedo[y0:y1, x0:x1].copy()
            sp = spiral_mask(uu, vv, 0.50, 0.55, radius=0.35, turns=2.0, width=0.52)
            col = col * (1.0 - 0.88 * sp[:, :, None]) + PURP_HI[None, None, :] * (0.88 * sp[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

        elif r.role in ("ink_swirl", "ink_drip"):
            paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.22)

        elif r.role == "crimson_claw":
            paint_ink_base(x0, y0, x1, y1, uu, vv, swirl_amt=0.20)
            col = albedo[y0:y1, x0:x1].copy()
            nd  = n_med[y0:y1, x0:x1]
            tip_t = np.clip((vv - 0.24) / 0.46, 0.0, 1.0) ** 1.10
            crim_c = CRIM_LO[None, None, :] * (1.0 - tip_t[:, :, None]) + CRIM_HI[None, None, :] * tip_t[:, :, None]
            crim_c *= (0.90 + 0.18 * nd[:, :, None])
            col = col * (1.0 - tip_t[:, :, None]) + crim_c * tip_t[:, :, None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            em_t = np.clip((vv - 0.48) / 0.52, 0.0, 1.0) ** 1.35
            emiss[y0:y1, x0:x1, 0] = np.clip(0.36 * em_t, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 1] = np.clip(0.03 * em_t, 0.0, 1.0)
            emiss[y0:y1, x0:x1, 2] = np.clip(0.03 * em_t, 0.0, 1.0)
            rough[y0:y1, x0:x1] = np.clip(0.72 - 0.40 * tip_t, 0.26, 0.85)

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

    world = bpy.data.worlds.new("StarGloom_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.44, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.65, -2.10, 2.25), t, 175.0, 1.5, (1.00, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.50), t, 115.0, 1.8, (0.94, 0.95, 1.00))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.95), t, 145.0, 1.6, (0.98, 0.92, 1.00))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.40), t, 105.0, 1.6, (0.96, 0.94, 1.00))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="star_gloom_proof_"))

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

    # Matched portrait 3/4 slightly from viewer's left-front so the star hole & raised claw read cleanly!
    im_3q = render_view("portrait_3q", (-0.36, -1.48, 0.62), (0.0, 0.0, 0.48), lens=44.0)
    im_front = render_view("front", (0.0, -1.62, 0.50), (0.0, 0.0, 0.48), lens=46.0)
    im_back_3q = render_view("side_back", (1.22, 1.24, 0.70), (0.0, 0.0, 0.48), lens=46.0)

    # BOPIS Cart 2.0m Comparison (LEFT: Original 19,374t from loop.glb vs RIGHT: New OPAQUE PBR)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "star_gloom":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find star_gloom in loop.glb"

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
    orig_obj.name = "orig_star_gloom"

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

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.20, 0.25), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.18, 0.17, 0.22), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 14, 34), outline=(210, 62, 130))
            draw.text((x0 + 7, y0 + 3), txt, fill=(255, 244, 252), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (star_gloom.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 14, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 18, 44))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 58, 118), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_LOOP_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Star Gloom / Smudgehex (star_gloom, Gallery #26, Witching) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(255, 244, 250), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(218, 184, 224), font=f_sub,
    )

    row_meta = [
        ("COLOR", (128, 32, 92), 1),
        ("GRAYSCALE (Rec.709)", (54, 52, 60), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(255, 246, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 22, 50))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(252, 240, 250), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(126, 62, 118), width=1)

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

    print("[1/6] Building clean low-poly Star Gloom (Smudgehex) mesh...")
    obj, atlas, shells_info = build_star_gloom_mesh()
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
        "display_name": "Smudgehex (Star Gloom)",
        "gallery_source": "#26",
        "department": "Witching",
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
        "comparison_vs_loop_glb": {
            "original_triangles": ORIG_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_LOOP_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_LOOP_DIMS,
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
