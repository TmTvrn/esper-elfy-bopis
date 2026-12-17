#!/home/antigravity/.neon-tools/.venv/bin/python
"""
Neon Sculpt Worker 4 — Low-Poly OPAQUE PBR Replacement Sculpt for:
  kintsuga (Kintsuga, Gallery #81, Island Fort, scenery/loop.glb)

Key design goals:
  - Faithful architectural Ionic Carrara marble column-capital golem mended with
    luminous 24k metallic Kintsugi gold seams matching casting/refs/kintsuga.jpg!
  - Top Ionic Capital Head: chamfered marble abacus crown, twin deep-rolled 3D
    Ionic spiral volutes (sculpted front & back spirals + central bosses), carved
    laurel-wreath frieze + 5 sculpted egg-and-dart beads, fierce V-angled brow,
    deep-set marble eyes, chiseled blocky nose, stern frowning mouth & fractured jaw.
  - Broken Fluted Column Torso: 10 real 3D concave vertical flutes, slanted broken
    top shelf, diagonal kintsugi gold crack, waist torus collar, carved acanthus-leaf
    relief band, and fractured pointed marble tip resting cleanly on Z = 0.0.
  - Twin Chunky Faceted Marble Fists with curled knuckles/thumbs & gold cracks.
  - Delicate jagged molten-gold Kintsugi energy filaments binding the floating head
    and both marble fists directly into the torso's gold cracks -> strictly
    contact_components == 1 (ZERO floaters) while preserving the floating-golem read!
  - Target ~2,100-2,550 tris (clean reduction vs 2,886 raw tris in loop.glb),
    1 OPAQUE PBR material (M_Kintsuga), 4x1024x1024 packed PNGs with 7px UV gutter
    dilation, exact root node "kintsuga", Z_min == 0.0, max_extent == 1.0, facing -Y.
"""

from __future__ import annotations

import json
import math
import os
import shutil
import struct
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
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
OUT_DIR   = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kintsuga"
TEX_DIR   = OUT_DIR / "textures"
GLB_PATH  = OUT_DIR / "kintsuga.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
METRICS_PATH = OUT_DIR / "metrics.json"

REF_IMG   = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kintsuga.jpg"
ORIG_GLB  = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_JS = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")

MODEL_ID = "kintsuga"
MAT_NAME = "M_Kintsuga"
STUDY_ID = "neon-vendor-sculpts"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Atlas Packing Helpers (Guaranteed Non-Overlapping with 7px Gutter Dilation)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float
    meta: dict = field(default_factory=dict)

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        return (
            self.u0 + u * (self.u1 - self.u0),
            self.v0 + v * (self.v1 - self.v0),
        )


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.006) -> list[AtlasRect]:
    assert count <= cols * rows
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv1 = v1 - r * ch - pad
        rv0 = v1 - (r + 1) * ch + pad
        assert ru1 > ru0 and rv1 > rv0
        out.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1))
    return out


class RectPool:
    def __init__(self, rects: list[AtlasRect]):
        self.rects = rects
        self.idx = 0

    def take(self, name: str, role: str | None = None, meta: dict | None = None) -> AtlasRect:
        assert self.idx < len(self.rects), f"RectPool exhausted at {name}"
        r = self.rects[self.idx]
        self.idx += 1
        r.name = name
        if role is not None:
            r.role = role
        if meta:
            r.meta.update(meta)
        return r


# ---------------------------------------------------------------------------
# Clean Watertight Procedural Mesh Builder (Outward Winding & Cap Verification)
# ---------------------------------------------------------------------------
def eval_catmull_rom(ctrl: list[Vector], n_samples: int) -> list[Vector]:
    if len(ctrl) == 2:
        return [ctrl[0].lerp(ctrl[1], i / (n_samples - 1)) for i in range(n_samples)]
    pts = [ctrl[0] + (ctrl[0] - ctrl[1])] + list(ctrl) + [ctrl[-1] + (ctrl[-1] - ctrl[-2])]
    n_seg = len(ctrl) - 1
    out = []
    for k in range(n_samples):
        u = (k / (n_samples - 1)) * n_seg
        si = min(int(math.floor(u)), n_seg - 1)
        t = u - si
        p0, p1, p2, p3 = pts[si], pts[si + 1], pts[si + 2], pts[si + 3]
        t2, t3 = t * t, t * t * t
        q = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(q)
    return out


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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False,
                   verify_flat_sole_z: float | None = None):
        # Compute signed volume to guarantee strictly positive outward winding!
        vol6 = 0.0
        for i0, i1, i2 in local_tris:
            v0, v1, v2 = local_verts[i0], local_verts[i1], local_verts[i2]
            vol6 += v0.dot(v1.cross(v2))
        if vol6 < 0.0:
            local_tris = [(i0, i2, i1) for (i0, i1, i2) in local_tris]
            local_uvs = [(u0, u2, u1) for (u0, u1, u2) in local_uvs]
            vol6 = -vol6

        # Explicitly verify flat ground-contact cap normals point strictly downward (-Z)!
        if verify_flat_sole_z is not None:
            sole_checked = 0
            for i0, i1, i2 in local_tris:
                v0, v1, v2 = local_verts[i0], local_verts[i1], local_verts[i2]
                if (abs(v0.z - verify_flat_sole_z) < 1e-5
                        and abs(v1.z - verify_flat_sole_z) < 1e-5
                        and abs(v2.z - verify_flat_sole_z) < 1e-5):
                    fn = (v1 - v0).cross(v2 - v0).normalized()
                    assert fn.z < -0.95, f"{name}: flat sole cap normal inverted! fn={fn}"
                    sole_checked += 1
            assert sole_checked > 0, f"{name}: no flat sole cap triangles found at z={verify_flat_sole_z}!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        if isinstance(smooth_flags, bool):
            sm_list = [smooth_flags] * len(local_tris)
        else:
            sm_list = list(smooth_flags)
            assert len(sm_list) == len(local_tris)

        for (i0, i1, i2), (u0, u1, u2), sm in zip(local_tris, local_uvs, sm_list):
            self.faces.append((base + i0, base + i1, base + i2))
            self.face_uvs.append((rect.map_uv(*u0), rect.map_uv(*u1), rect.map_uv(*u2)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name, "role": role,
            "verts": len(local_verts), "tris": len(local_tris),
            "vol": round(vol6 / 6.0, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_box(self, name: str, role: str, center: Vector, half_extents: Vector,
                rot_euler: Euler, rect: AtlasRect, bevel: float = 0.0,
                taper_top_xy: tuple[float, float] = (1.0, 1.0),
                taper_bot_xy: tuple[float, float] = (1.0, 1.0),
                smooth: bool = False):
        """Crisp watertight architectural chamfered/tapered marble block with 6-face packed box UV."""
        hx, hy, hz = half_extents.x, half_extents.y, half_extents.z
        m = rot_euler.to_matrix().to_4x4()
        tx_t, ty_t = taper_top_xy
        tx_b, ty_b = taper_bot_xy

        if bevel <= 0.0:
            pts = [
                Vector((-hx * tx_b, -hy * ty_b, -hz)), Vector((+hx * tx_b, -hy * ty_b, -hz)),
                Vector((+hx * tx_b, +hy * ty_b, -hz)), Vector((-hx * tx_b, +hy * ty_b, -hz)),
                Vector((-hx * tx_t, -hy * ty_t, +hz)), Vector((+hx * tx_t, -hy * ty_t, +hz)),
                Vector((+hx * tx_t, +hy * ty_t, +hz)), Vector((-hx * tx_t, +hy * ty_t, +hz)),
            ]
            verts = [center + (m @ p) for p in pts]
            quads = [
                (0, 1, 5, 4),  # front -Y
                (1, 2, 6, 5),  # right +X
                (2, 3, 7, 6),  # back  +Y
                (3, 0, 4, 7),  # left  -X
                (4, 5, 6, 7),  # top   +Z
                (3, 2, 1, 0),  # bot   -Z
            ]
            # 3x2 non-overlapping UV layout inside [0.02..0.98]
            uv_boxes = [
                (0.02, 0.52, 0.32, 0.98),  # front
                (0.35, 0.52, 0.65, 0.98),  # right
                (0.68, 0.52, 0.98, 0.98),  # back
                (0.02, 0.02, 0.32, 0.48),  # left
                (0.35, 0.02, 0.65, 0.48),  # top
                (0.68, 0.02, 0.98, 0.48),  # bot
            ]
            tris, uvs = [], []
            for (a, b, c, d), (u0, v0, u1, v1) in zip(quads, uv_boxes):
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)
            return

        # Chamfered 8-sided architectural marble block (3 vertical tiers: bot chamfer -> mid -> top chamfer!)
        b = min(bevel, min(hx, hy, hz) * 0.42)
        tiers = [
            (-hz,     tx_b, ty_b, max(0.2, 1.0 - b / max(hx, 1e-4)), max(0.2, 1.0 - b / max(hy, 1e-4))),
            (-hz + b, tx_b, ty_b, 1.0, 1.0),
            (+hz - b, tx_t, ty_t, 1.0, 1.0),
            (+hz,     tx_t, ty_t, max(0.2, 1.0 - b / max(hx, 1e-4)), max(0.2, 1.0 - b / max(hy, 1e-4))),
        ]
        # 8-point chamfered rectangle ring (CCW in XY from +Z)
        c_frac = 0.78
        base_ring = [
            (-1.0, -c_frac), (-c_frac, -1.0), (+c_frac, -1.0), (+1.0, -c_frac),
            (+1.0, +c_frac), (+c_frac, +1.0), (-c_frac, +1.0), (-1.0, +c_frac),
        ]
        sides = len(base_ring)
        local_verts = []
        for z, tx, ty, sx, sy in tiers:
            for rx_u, ry_u in base_ring:
                local_verts.append(Vector((rx_u * hx * tx * sx, ry_u * hy * ty * sy, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -hz)))
        i_top = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, +hz)))

        verts = [center + (m @ pt) for pt in local_verts]
        tris, uvs = [], []
        nt = len(tiers)
        for ti in range(nt - 1):
            v0 = 0.04 + (ti / (nt - 1)) * 0.62
            v1 = 0.04 + ((ti + 1) / (nt - 1)) * 0.62
            b0, b1 = ti * sides, (ti + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.02 + (s / sides) * 0.96
                u1 = 0.02 + ((s + 1) / sides) * 0.96
                tris.append((b0 + s, b0 + sn, b1 + sn)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((b0 + s, b1 + sn, b1 + s)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        top_b = (nt - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            tris.append((i_bot, sn, s))
            uvs.append(((0.25, 0.83), (0.25 + 0.14 * math.cos(a1), 0.83 + 0.12 * math.sin(a1)),
                        (0.25 + 0.14 * math.cos(a0), 0.83 + 0.12 * math.sin(a0))))
            tris.append((i_top, top_b + s, top_b + sn))
            uvs.append(((0.75, 0.83), (0.75 + 0.14 * math.cos(a0), 0.83 + 0.12 * math.sin(a0)),
                        (0.75 + 0.14 * math.cos(a1), 0.83 + 0.12 * math.sin(a1))))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_uv_sphere(self, name: str, role: str, center: Vector, radii: tuple[float, float, float],
                      n_lon: int, n_lat: int, rect: AtlasRect,
                      rot_euler: Euler | None = None, smooth: bool = True):
        rx, ry, rz = radii
        m = rot_euler.to_matrix().to_4x4() if rot_euler is not None else Matrix.Identity(4)
        local_verts = [Vector((0.0, 0.0, rz))]
        for li in range(1, n_lat):
            th = math.pi * li / n_lat
            st, ct = math.sin(th), math.cos(th)
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                local_verts.append(Vector((-rx * st * math.sin(phi), ry * st * math.cos(phi), rz * ct)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -rz)))
        verts = [center + (m @ pt) for pt in local_verts]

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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_curved_tube(self, name: str, role: str, pts: list[Vector],
                        radii_xy: list[tuple[float, float]], sides: int, rect: AtlasRect,
                        up_hint: Vector = Vector((0, 0, 1)), smooth: bool = True,
                        tip_point_len: float = 0.0, start_cap_len: float = 0.0):
        """Watertight curved tapered tube with parallel-transport frames and flat end caps."""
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
        sc = start_cap_len if start_cap_len > 0.0 else max(rx0, ry0) * 0.28
        p_start = pts[0] - tangents[0] * sc

        rxe, rye = radii_xy[-1]
        tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.28
        p_end = pts[-1] + tangents[-1] * tc

        ring_verts, ring_vs = [], []
        for i in range(n):
            fx, fy, _ = frames[i]
            rx, ry = radii_xy[i]
            ring = [
                pts[i] + fx * (-rx * math.sin(2.0 * math.pi * s / sides))
                       + fy * (ry * math.cos(2.0 * math.pi * s / sides))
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

    def add_volute_drum(self, name: str, role: str, center: Vector,
                        r_outer: float, depth_y: float, sides: int, rect: AtlasRect):
        """
        Ionic marble volute drum oriented along Y (front face at -Y, back face at +Y)!
        Crisp chamfered marble barrel with dedicated non-overlapping circular front/back
        scroll UV discs for crisp painted spiral recess + Kintsugi gold seams!
        """
        hy = depth_y * 0.5
        bevel = r_outer * 0.14
        tiers = [
            (-hy,          r_outer * 0.86),
            (-hy + bevel,  r_outer),
            (+hy - bevel,  r_outer),
            (+hy,          r_outer * 0.86),
        ]
        local_verts = []
        for y, r in tiers:
            for s in range(sides):
                ang = 2.0 * math.pi * s / sides
                local_verts.append(Vector((r * math.cos(ang), y, r * math.sin(ang))))
        i_front = len(local_verts)
        local_verts.append(Vector((0.0, -hy, 0.0)))
        i_back = len(local_verts)
        local_verts.append(Vector((0.0, +hy, 0.0)))

        verts = [center + p for p in local_verts]
        tris, uvs, sm_flags = [], [], []
        nt = len(tiers)
        # Side barrel in V: [0.04..0.46]
        for ti in range(nt - 1):
            v0 = 0.04 + (ti / (nt - 1)) * 0.42
            v1 = 0.04 + ((ti + 1) / (nt - 1)) * 0.42
            b0, b1 = ti * sides, (ti + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.02 + (s / sides) * 0.96
                u1 = 0.02 + ((s + 1) / sides) * 0.96
                tris.append((b0 + s, b1 + sn, b0 + sn)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(False)
                tris.append((b0 + s, b1 + s, b1 + sn)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(False)
        # Front (-Y) spiral face in U=[0.04..0.48], V=[0.52..0.96]
        # Back  (+Y) spiral face in U=[0.52..0.96], V=[0.52..0.96]
        back_b = (nt - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            # Front cap (-Y outward)
            tris.append((i_front, s, sn))
            uvs.append((
                (0.26, 0.74),
                (0.26 + 0.21 * math.cos(a0), 0.74 + 0.21 * math.sin(a0)),
                (0.26 + 0.21 * math.cos(a1), 0.74 + 0.21 * math.sin(a1)),
            ))
            sm_flags.append(False)
            # Back cap (+Y outward)
            tris.append((i_back, back_b + sn, back_b + s))
            uvs.append((
                (0.74, 0.74),
                (0.74 + 0.21 * math.cos(a1), 0.74 + 0.21 * math.sin(a1)),
                (0.74 + 0.21 * math.cos(a0), 0.74 + 0.21 * math.sin(a0)),
            ))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_fluted_column_torso(self, name: str, role: str, center_xy: tuple[float, float],
                                z_bot: float, z_top_base: float, r_bot: float, r_top: float,
                                n_flutes: int, rect: AtlasRect):
        """
        Authentic shattered fluted Ionic/Doric marble column torso matching kintsuga.jpg!
        Features n_flutes crisp alternating concave grooves & sharp ridges, plus a dramatic
        diagonally slanted fractured top shelf with golden Kintsugi rim!
        """
        cx, cy = center_xy
        sides = n_flutes * 2  # alternating outer arris ridge & inner concave flute trough!
        n_rings = 5
        local_verts = []
        for ri in range(n_rings):
            t = ri / (n_rings - 1)
            r_mid = r_bot + (r_top - r_bot) * t
            for s in range(sides):
                ang = 2.0 * math.pi * s / sides
                ca, sa = math.cos(ang), math.sin(ang)
                # Real 3D fluted marble cross-section (11% groove depth on odd vertices!)
                flute_mul = 1.04 if (s % 2 == 0) else 0.91
                # Slanted broken fracture top shelf (higher on +X/back, lower on -X/front just like kintsuga.jpg!)
                slant = (0.042 * ca + 0.022 * sa + 0.014 * math.sin(3.0 * ang)) * (t ** 1.6)
                z = z_bot + (z_top_base - z_bot) * t + slant
                r = r_mid * flute_mul
                # Front (-Y) centered at s = sides//2: use (-sin, cos) so U=0.50 is -Y!
                x = cx - r * math.sin(ang)
                y = cy + r * math.cos(ang)
                local_verts.append(Vector((x, y, z)))

        i_bot = len(local_verts)
        local_verts.append(Vector((cx, cy, z_bot)))
        i_top = len(local_verts)
        local_verts.append(Vector((cx, cy, z_top_base - 0.004)))

        tris, uvs, sm_flags = [], [], []
        # Fluted vertical walls in V: [0.04..0.68]
        for ri in range(n_rings - 1):
            v0 = 0.04 + (ri / (n_rings - 1)) * 0.64
            v1 = 0.04 + ((ri + 1) / (n_rings - 1)) * 0.64
            b0, b1 = ri * sides, (ri + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.02 + (s / sides) * 0.96
                u1 = 0.02 + ((s + 1) / sides) * 0.96
                tris.append((b0 + s, b1 + sn, b0 + sn)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(False)
                tris.append((b0 + s, b1 + s, b1 + sn)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(False)

        # Bottom cap (-Z) and fractured slanted top shelf (+Z) packed in V: [0.72..0.98]
        top_b = (n_rings - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            tris.append((i_bot, s, sn))
            uvs.append(((0.25, 0.85), (0.25 + 0.14 * math.cos(a0), 0.85 + 0.11 * math.sin(a0)),
                        (0.25 + 0.14 * math.cos(a1), 0.85 + 0.11 * math.sin(a1))))
            sm_flags.append(False)
            tris.append((i_top, top_b + sn, top_b + s))
            uvs.append(((0.75, 0.85), (0.75 + 0.14 * math.cos(a1), 0.85 + 0.11 * math.sin(a1)),
                        (0.75 + 0.14 * math.cos(a0), 0.85 + 0.11 * math.sin(a0))))
            sm_flags.append(False)

        self._add_shell(name, role, local_verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_tapered_acanthus_base(self, name: str, role: str, center_xy: tuple[float, float],
                                  z_sole: float, z_top: float, rect: AtlasRect):
        """
        Lower carved acanthus-leaf relief drum tapering cleanly into Kintsuga's jagged
        fractured pointed marble tip, grounded on a crisp flat contact facet at Z = z_sole
        whose outward normal is verified strictly (0, 0, -1)!
        """
        cx, cy = center_xy
        sides = 12
        # (z, r, slight_x_shift, slight_y_shift)
        levels = [
            (z_sole,         0.022,  0.004, -0.002),  # 0 small crisp flat contact base strictly Z=0!
            (z_sole + 0.055, 0.062,  0.006, -0.004),  # 1 jagged fractured lower cone
            (z_sole + 0.115, 0.112,  0.002,  0.000),  # 2 lower carved acanthus collar
            (z_top - 0.035,  0.144,  0.000,  0.000),  # 3 wide carved acanthus relief band
            (z_top,          0.148,  0.000,  0.000),  # 4 joins torus collar ring!
        ]
        local_verts = []
        for li, (z, r, sx, sy) in enumerate(levels):
            for s in range(sides):
                ang = 2.0 * math.pi * s / sides
                # Subtle chiseled fracture irregularity on the lower fractured cone (li == 1)
                jag = (1.0 + 0.14 * math.sin(3.0 * ang + 0.5)) if li == 1 else 1.0
                x = cx + sx - r * jag * math.sin(ang)
                y = cy + sy + r * jag * math.cos(ang)
                local_verts.append(Vector((x, y, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((cx + 0.004, cy - 0.002, z_sole)))
        i_top = len(local_verts)
        local_verts.append(Vector((cx, cy, z_top)))

        for vi in list(range(sides)) + [i_bot]:
            local_verts[vi].z = z_sole

        tris, uvs, sm_flags = [], [], []
        nl = len(levels)
        for li in range(nl - 1):
            v0 = 0.04 + (li / (nl - 1)) * 0.64
            v1 = 0.04 + ((li + 1) / (nl - 1)) * 0.64
            b0, b1 = li * sides, (li + 1) * sides
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.02 + (s / sides) * 0.96
                u1 = 0.02 + ((s + 1) / sides) * 0.96
                tris.append((b0 + s, b1 + sn, b0 + sn)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(False)
                tris.append((b0 + s, b1 + s, b1 + sn)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(False)

        top_b = (nl - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            # Note: perimeter (-sin(a), cos(a)) goes CW in XY from +Z -> (i_bot, s, sn) points -Z!
            tris.append((i_bot, s, sn))
            uvs.append(((0.25, 0.85), (0.25 + 0.14 * math.cos(a0), 0.85 + 0.11 * math.sin(a0)),
                        (0.25 + 0.14 * math.cos(a1), 0.85 + 0.11 * math.sin(a1))))
            sm_flags.append(False)
            tris.append((i_top, top_b + sn, top_b + s))
            uvs.append(((0.75, 0.85), (0.75 + 0.14 * math.cos(a1), 0.85 + 0.11 * math.sin(a1)),
                        (0.75 + 0.14 * math.cos(a0), 0.85 + 0.11 * math.sin(a0))))
            sm_flags.append(False)

        self._add_shell(name, role, local_verts, tris, uvs, rect, smooth_flags=sm_flags, verify_flat_sole_z=z_sole)


# ---------------------------------------------------------------------------
# Kintsuga Ionic Marble Column-Capital Golem Construction (~2,200 tris!)
# ---------------------------------------------------------------------------
def build_kintsuga_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.006-0.012 gutters for 7px dilation!)
    r_torso     = AtlasRect("column_torso",         "marble_fluted",   0.012, 0.640, 0.360, 0.988)
    r_abacus    = AtlasRect("capital_abacus",       "marble_crown",    0.375, 0.785, 0.680, 0.988)
    r_echinus   = AtlasRect("echinus_bar",          "marble_laurel",   0.375, 0.640, 0.680, 0.770)
    r_face      = AtlasRect("face_cranium",         "marble_face",     0.695, 0.640, 0.988, 0.988)

    r_vol_l     = AtlasRect("volute_drum_l",        "marble_volute",   0.012, 0.340, 0.320, 0.625, {"side": "left"})
    r_vol_r     = AtlasRect("volute_drum_r",        "marble_volute",   0.335, 0.340, 0.645, 0.625, {"side": "right"})
    r_acanthus  = AtlasRect("column_acanthus_base", "marble_acanthus", 0.660, 0.340, 0.988, 0.625)

    pool_scroll = RectPool(build_grid_rects("scroll", "marble_plain",  12, 4, 3, 0.010, 0.175, 0.490, 0.328, pad=0.005))
    pool_face_d = RectPool(build_grid_rects("fdet",   "marble_plain",  12, 4, 3, 0.505, 0.175, 0.990, 0.328, pad=0.005))
    pool_fists  = RectPool(build_grid_rects("fist",   "marble_fist",   12, 6, 2, 0.010, 0.010, 0.650, 0.165, pad=0.005))
    pool_gold   = RectPool(build_grid_rects("gold",   "kintsugi_gold",  6, 3, 2, 0.665, 0.010, 0.990, 0.165, pad=0.005))

    atlas: list[AtlasRect] = (
        [r_torso, r_abacus, r_echinus, r_face, r_vol_l, r_vol_r, r_acanthus]
        + pool_scroll.rects + pool_face_d.rects + pool_fists.rects + pool_gold.rects
    )

    # -----------------------------------------------------------------------
    # 1. TOP IONIC MARBLE CAPITAL HEAD (Z ~ 0.54..1.00, W ~ 0.96, D ~ 0.50)
    # -----------------------------------------------------------------------
    # Monumental chamfered Ionic top abacus/bolster slab blended seamlessly into both volutes!
    mb.add_box(
        "capital_abacus", "marble_crown",
        center=Vector((0.0, 0.020, 0.908)),
        half_extents=Vector((0.375, 0.215, 0.072)),
        rot_euler=Euler((math.radians(-4.0), 0.0, 0.0), "XYZ"),
        rect=r_abacus, bevel=0.028, taper_top_xy=(0.94, 0.94), taper_bot_xy=(0.98, 0.96),
        smooth=False,
    )

    # Twin Massive Sculpted Ionic Volute Drums + Smooth 6-Sided 3D Front/Back Spiral Coils!
    for side_tag, sx, r_vol in (("l", -1.0, r_vol_l), ("r", +1.0, r_vol_r)):
        v_cx = sx * 0.332
        v_cy = 0.015
        v_cz = 0.785
        v_rad = 0.160
        v_dep = 0.420
        mb.add_volute_drum(
            f"volute_drum_{side_tag}", "marble_volute",
            center=Vector((v_cx, v_cy, v_cz)),
            r_outer=v_rad, depth_y=v_dep, sides=14, rect=r_vol,
        )
        # Crisp 6-sided 3D Archimedean spiral scroll coil raised cleanly on FRONT (-Y) & BACK (+Y)!
        for face_tag, sy_face, n_pts in (("front", -1.0, 15), ("back", +1.0, 11)):
            y_plane = v_cy + sy_face * (v_dep * 0.50 + 0.003)
            s_pts, s_rads = [], []
            for k in range(n_pts):
                t = k / (n_pts - 1)
                theta = math.radians(102.0) - sx * (t * 1.72 * 2.0 * math.pi)
                rr = 0.128 * (1.0 - 0.80 * t)
                px = v_cx + rr * math.cos(theta)
                pz = v_cz + rr * math.sin(theta)
                s_pts.append(Vector((px, y_plane, pz)))
                tube_r = 0.021 * (1.0 - 0.48 * t)
                s_rads.append((tube_r, tube_r * 0.75))
            mb.add_curved_tube(
                f"volute_coil_{side_tag}_{face_tag}", "marble_plain",
                s_pts, s_rads, sides=6,
                rect=pool_scroll.take(f"volute_coil_{side_tag}_{face_tag}", "marble_plain"),
                up_hint=Vector((0, sy_face, 0)), smooth=True,
                start_cap_len=0.006, tip_point_len=0.006,
            )
        # Sculpted central volute eye boss button (front -Y)
        mb.add_uv_sphere(
            f"volute_eye_{side_tag}", "marble_plain",
            center=Vector((v_cx, v_cy - v_dep * 0.50 - 0.005, v_cz)),
            radii=(0.032, 0.020, 0.032), n_lon=8, n_lat=5,
            rect=pool_scroll.take(f"volute_eye_{side_tag}", "marble_plain"),
            smooth=True,
        )

    # Classical carved laurel-wreath & egg-and-dart echinus frieze tucked cleanly between the volutes!
    mb.add_box(
        "echinus_bar", "marble_laurel",
        center=Vector((0.0, -0.020, 0.808)),
        half_extents=Vector((0.215, 0.168, 0.068)),
        rot_euler=Euler((0.0, 0.0, 0.0), "XYZ"),
        rect=r_echinus, bevel=0.014, taper_top_xy=(1.04, 1.02), taper_bot_xy=(0.90, 0.94),
        smooth=False,
    )
    # 5 Sculpted 3D Egg-and-Dart marble oval beads right under the laurel frieze!
    for bi in range(5):
        bx = -0.104 + bi * 0.052
        mb.add_uv_sphere(
            f"egg_bead_{bi}", "marble_plain",
            center=Vector((bx, -0.184, 0.742)),
            radii=(0.022, 0.024, 0.029), n_lon=7, n_lat=4,
            rect=pool_face_d.take(f"egg_bead_{bi}", "marble_plain"),
            smooth=True,
        )

    # Fierce Chiseled Marble Golem Face Block (beneath echinus, deep eye sockets + gold crack!)
    mb.add_box(
        "face_cranium", "marble_face",
        center=Vector((0.0, -0.022, 0.652)),
        half_extents=Vector((0.165, 0.152, 0.092)),
        rot_euler=Euler((0.0, 0.0, 0.0), "XYZ"),
        rect=r_face, bevel=0.018, taper_top_xy=(1.05, 1.00), taper_bot_xy=(0.88, 0.92),
        smooth=False,
    )
    # Heavy angry V-angled furrowed marble brow ridges (-X and +X)
    for tag, sx in (("l", -1.0), ("r", +1.0)):
        mb.add_box(
            f"brow_ridge_{tag}", "marble_plain",
            center=Vector((sx * 0.078, -0.168, 0.696)),
            half_extents=Vector((0.088, 0.042, 0.024)),
            rot_euler=Euler((math.radians(8.0), math.radians(sx * 16.0), math.radians(-sx * 8.0)), "XYZ"),
            rect=pool_face_d.take(f"brow_ridge_{tag}", "marble_plain"),
            bevel=0.0, smooth=False,
        )
        # Bold stern carved marble eyeball tucked tightly beneath the angry furrowed brow!
        mb.add_uv_sphere(
            f"eye_{tag}", "marble_plain",
            center=Vector((sx * 0.072, -0.164, 0.660)),
            radii=(0.037, 0.030, 0.029), n_lon=8, n_lat=5,
            rect=pool_face_d.take(f"eye_{tag}", "marble_plain"),
            smooth=True,
        )
    # Strong chiseled architectural marble nose wedge
    mb.add_box(
        "nose_wedge", "marble_plain",
        center=Vector((0.0, -0.184, 0.648)),
        half_extents=Vector((0.028, 0.032, 0.044)),
        rot_euler=Euler((math.radians(-10.0), 0.0, 0.0), "XYZ"),
        rect=pool_face_d.take("nose_wedge", "marble_plain"),
        bevel=0.0, taper_top_xy=(0.74, 0.72), taper_bot_xy=(1.12, 1.05),
        smooth=False,
    )
    # Chiseled frowning lower jaw/chin block with iconic dark scowl frown painted boldly on front!
    mb.add_box(
        "jaw_chin", "marble_jaw",
        center=Vector((0.0, -0.052, 0.576)),
        half_extents=Vector((0.136, 0.134, 0.042)),
        rot_euler=Euler((0.0, 0.0, 0.0), "XYZ"),
        rect=pool_face_d.take("jaw_chin", "marble_jaw"),
        bevel=0.012, taper_top_xy=(1.04, 1.02), taper_bot_xy=(0.90, 0.90),
        smooth=False,
    )

    # -----------------------------------------------------------------------
    # 2. SHATTERED FLUTED MARBLE COLUMN TORSO + ACANTHUS BASE (Z = 0.00..0.48)
    # -----------------------------------------------------------------------
    mb.add_fluted_column_torso(
        "column_torso", "marble_fluted",
        center_xy=(0.0, 0.006), z_bot=0.220, z_top_base=0.474,
        r_bot=0.156, r_top=0.188, n_flutes=10, rect=r_torso,
    )
    # Sculpted classical marble waist torus molding ring (at Z = 0.224)
    mb.add_curved_tube(
        "column_collar", "marble_plain",
        [Vector((0.0, 0.006, 0.204)), Vector((0.0, 0.006, 0.224)), Vector((0.0, 0.006, 0.244))],
        [(0.158, 0.158), (0.176, 0.176), (0.160, 0.160)],
        sides=12, rect=pool_scroll.take("column_collar", "marble_plain"),
        up_hint=Vector((0, -1, 0)), smooth=False,
    )
    # Lower carved acanthus-leaf relief drum tapering to jagged fractured tip flat on Z = 0.0!
    mb.add_tapered_acanthus_base(
        "column_acanthus_base", "marble_acanthus",
        center_xy=(0.0, 0.006), z_sole=0.0, z_top=0.218, rect=r_acanthus,
    )

    # -----------------------------------------------------------------------
    # 3. TWIN COMPACT SCULPTED FACETED MARBLE GOLEM FISTS (KINTSUGI CRACKED!)
    # -----------------------------------------------------------------------
    # Compact rounded-faceted marble boulder fists matching kintsuga.jpg!
    fist_specs = [
        ("r", -1.0, Vector((-0.342, -0.068, 0.278)), Euler((math.radians(12.0), math.radians(-16.0), math.radians(22.0)), "XYZ")),
        ("l", +1.0, Vector((+0.342, -0.036, 0.368)), Euler((math.radians(-8.0), math.radians(+14.0), math.radians(-24.0)), "XYZ")),
    ]
    for ftag, sx, fcenter, frot in fist_specs:
        fm = frot.to_matrix().to_4x4()
        # Main compact chiseled polygonal marble fist boulder
        mb.add_box(
            f"fist_core_{ftag}", "marble_fist",
            center=fcenter,
            half_extents=Vector((0.082, 0.078, 0.090)),
            rot_euler=frot,
            rect=pool_fists.take(f"fist_core_{ftag}", "marble_fist"),
            bevel=0.030, taper_top_xy=(0.84, 0.88), taper_bot_xy=(0.90, 0.88),
            smooth=False,
        )
        # 3 Compact tucked curled marble finger ridges hugging the front/inner face
        for fi, dz_f in enumerate((-0.038, 0.004, +0.044)):
            f_off = Vector((-sx * 0.038, -0.042, dz_f))
            mb.add_box(
                f"fist_knuckle_{ftag}_{fi}", "marble_fist",
                center=fcenter + (fm @ f_off),
                half_extents=Vector((0.042, 0.038, 0.023)),
                rot_euler=Euler((frot.x, frot.y, frot.z + sx * 0.18), "XYZ"),
                rect=pool_fists.take(f"fist_knuckle_{ftag}_{fi}", "marble_fist"),
                bevel=0.0, smooth=False,
            )
        # Compact curled polygonal marble thumb locking cleanly across top-inner knuckle!
        t_off = Vector((-sx * 0.040, -0.028, +0.056))
        mb.add_box(
            f"fist_thumb_{ftag}", "marble_fist",
            center=fcenter + (fm @ t_off),
            half_extents=Vector((0.042, 0.038, 0.032)),
            rot_euler=Euler((frot.x, frot.y + sx * 0.32, frot.z), "XYZ"),
            rect=pool_fists.take(f"fist_thumb_{ftag}", "marble_fist"),
            bevel=0.0, smooth=False,
        )

    # -----------------------------------------------------------------------
    # 4. DELICATE LUMINOUS 24K KINTSUGI ENERGY THREADS (contact_components == 1!)
    # -----------------------------------------------------------------------
    # Sleek, delicate jagged molten-gold Kintsugi energy filaments binding the levitating
    # Ionic capital head & both marble fists directly into the fluted column's gold cracks!
    gold_arcs = [
        ("gold_neck_l", [
            Vector((-0.056, -0.020, 0.562)),
            Vector((-0.046, -0.010, 0.522)),
            Vector((-0.062, +0.002, 0.486)),
            Vector((-0.048, +0.006, 0.442)),
        ], 0.0055),
        ("gold_neck_r", [
            Vector((+0.060, +0.014, 0.562)),
            Vector((+0.070, +0.008, 0.526)),
            Vector((+0.054, +0.016, 0.494)),
            Vector((+0.068, +0.012, 0.456)),
        ], 0.0052),
        ("gold_arm_r", [
            Vector((-0.140, -0.010, 0.305)),
            Vector((-0.200, -0.026, 0.318)),
            Vector((-0.244, -0.046, 0.284)),
            Vector((-0.308, -0.058, 0.284)),
        ], 0.0050),
        ("gold_arm_l", [
            Vector((+0.148, +0.002, 0.392)),
            Vector((+0.208, -0.012, 0.376)),
            Vector((+0.254, -0.026, 0.396)),
            Vector((+0.308, -0.032, 0.372)),
        ], 0.0050),
    ]
    for gname, gpts, gr in gold_arcs:
        rads = [(gr, gr)] * len(gpts)
        mb.add_curved_tube(
            gname, "kintsugi_gold", gpts, rads, sides=5,
            rect=pool_gold.take(gname, "kintsugi_gold"),
            up_hint=Vector((0, -1, 0)), smooth=False,
            start_cap_len=0.005, tip_point_len=0.005,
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
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 173)
        norm += amp
        amp *= 0.5
    return acc / norm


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


def dist_to_polyline(uu: np.ndarray, vv: np.ndarray, pts: list[tuple[float, float]]) -> np.ndarray:
    dmin = np.full_like(uu, 10.0)
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        dx, dy = x1 - x0, y1 - y0
        l2 = dx * dx + dy * dy + 1e-12
        t = np.clip(((uu - x0) * dx + (vv - y0) * dy) / l2, 0.0, 1.0)
        px = x0 + t * dx
        py = y0 + t * dy
        d = np.sqrt((uu - px) ** 2 + (vv - py) ** 2)
        dmin = np.minimum(dmin, d)
    return dmin


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.76, 0.74, 0.71], dtype=np.float32)
    ao     = np.full((H, W), 0.92, dtype=np.float32)
    rough  = np.full((H, W), 0.62, dtype=np.float32)
    metal  = np.full((H, W), 0.02, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 12, 4, seed=811)
    n_med   = fbm_2d(H, W, 36, 3, seed=821)
    n_fine  = fbm_2d(H, W, 112, 2, seed=829)

    # Signature Carrara Marble + Luminous 24k Kintsugi Gold palette matched to kintsuga.jpg!
    MARBLE_HI   = np.array([0.88, 0.86, 0.83], dtype=np.float32)
    MARBLE_LO   = np.array([0.62, 0.59, 0.56], dtype=np.float32)
    MARBLE_VEIN = np.array([0.44, 0.41, 0.39], dtype=np.float32)
    GOLD_ALBEDO = np.array([0.98, 0.78, 0.24], dtype=np.float32)
    GOLD_EMISS  = np.array([0.52, 0.32, 0.04], dtype=np.float32)

    # 7px bleed guarantees 6px+ UV gutter dilation with zero material seam bleed!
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

    def paint_carrara_marble(x0, y0, x1, y1, uu, vv):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        # Organic Carrara marble clouds + delicate diagonal mineral veins!
        base_t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = MARBLE_LO[None, None, :] * (1.0 - base_t[:, :, None]) + MARBLE_HI[None, None, :] * base_t[:, :, None]
        v_wave = np.sin((uu * 4.5 + vv * 3.2) * math.pi + nm * 6.0 + nd * 2.2)
        vein = np.clip(1.0 - np.abs(v_wave) * 7.5, 0.0, 1.0) ** 1.6
        col = col * (1.0 - 0.42 * vein[:, :, None]) + MARBLE_VEIN[None, None, :] * (0.42 * vein[:, :, None])
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.52 + 0.18 * (1.0 - nm) + 0.08 * vein, 0.40, 0.78)
        metal[y0:y1, x0:x1]  = 0.02
        ao[y0:y1, x0:x1]     = np.clip(0.94 - 0.12 * vein - 0.08 * (1.0 - nd), 0.68, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.52 + 0.06 * nd + 0.04 * nf - 0.05 * vein, 0.0, 1.0)

    def apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, polylines: list[list[tuple[float, float]]], width: float = 0.018):
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        # Subtle organic jitter along fracture crack edge!
        uj = uu + (nd - 0.5) * 0.022 + (nf - 0.5) * 0.008
        vj = vv + (nd - 0.5) * 0.022 + (nf - 0.5) * 0.008
        dmin = np.full_like(uu, 10.0)
        for pl in polylines:
            dmin = np.minimum(dmin, dist_to_polyline(uj, vj, pl))
        in_gold = dmin < width
        in_lip  = (dmin >= width) & (dmin < width * 1.95)

        col = albedo[y0:y1, x0:x1].copy()
        rg  = rough[y0:y1, x0:x1].copy()
        mt  = metal[y0:y1, x0:x1].copy()
        ao_ = ao[y0:y1, x0:x1].copy()
        ht  = height[y0:y1, x0:x1].copy()
        em  = emiss[y0:y1, x0:x1].copy()

        # Subtle dark chipped marble fracture edge right beside the molten gold seam!
        col[in_lip] *= 0.62
        ao_[in_lip] *= 0.68
        ht[in_lip]  -= 0.14

        # Gleaming 24k metallic gold Kintsugi vein!
        col[in_gold] = GOLD_ALBEDO
        rg[in_gold]  = 0.16
        mt[in_gold]  = 0.94
        ao_[in_gold] = 1.0
        ht[in_gold]  = 0.78
        em[in_gold]  = GOLD_EMISS

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = rg
        metal[y0:y1, x0:x1]  = mt
        ao[y0:y1, x0:x1]     = ao_
        height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = em

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "kintsugi_gold":
            # Pure gleaming molten 24k Kintsugi gold energy filaments!
            nd = n_med[y0:y1, x0:x1]
            albedo[y0:y1, x0:x1] = np.clip(GOLD_ALBEDO[None, None, :] * (0.90 + 0.12 * nd[:, :, None]), 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.14
            metal[y0:y1, x0:x1]  = 0.95
            ao[y0:y1, x0:x1]     = 1.0
            height[y0:y1, x0:x1] = 0.65
            emiss[y0:y1, x0:x1]  = np.clip(GOLD_EMISS[None, None, :] * 1.45, 0.0, 1.0)

        elif r.role == "marble_crown":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            # Crisp razor-sharp jagged Kintsugi gold cracks splitting across the top Ionic abacus crown!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.18, 0.04), (0.27, 0.34), (0.22, 0.62), (0.33, 0.95)],
                [(0.52, 0.96), (0.60, 0.66), (0.74, 0.42), (0.86, 0.06)],
                [(0.55, 0.72), (0.82, 0.78), (0.94, 0.88)],
            ], width=0.0105)

        elif r.role == "marble_laurel":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            # Symmetrical classical carved marble laurel-wreath relief across the front face (U~[0.05..0.36], V~[0.18..0.60])!
            fu = (uu - 0.205) / 0.145  # [-1..+1] across front face
            fv = (vv - 0.38) / 0.19    # [-1..+1] vertically
            in_front = (np.abs(fu) < 1.05) & (np.abs(fv) < 1.05)
            # Dark carved recessed background panel behind the raised marble laurel leaves!
            panel_bg = (np.abs(fu) < 0.96) & (np.abs(fv) < 0.88)
            col[panel_bg] *= 0.66
            ao_[panel_bg] *= 0.68
            ht[panel_bg]  -= 0.16
            # Symmetrical raised carved marble laurel leaves (central bud + 4 pairs sweeping outward!)
            leaf_mask = np.zeros_like(uu, dtype=np.float32)
            # Central upright bud
            d0 = np.sqrt((fu / 0.11) ** 2 + ((fv - 0.05) / 0.56) ** 2)
            leaf_mask = np.maximum(leaf_mask, np.clip(1.0 - d0, 0.0, 1.0))
            for sgn in (-1.0, +1.0):
                for li, (lu, lv, lang) in enumerate([
                    (0.24,  0.14, 34.0), (0.48,  0.22, 42.0), (0.72,  0.28, 48.0),
                    (0.32, -0.32, -26.0), (0.60, -0.24, -32.0),
                ]):
                    ang = math.radians(sgn * lang)
                    ca, sa = math.cos(ang), math.sin(ang)
                    dx = fu - sgn * lu
                    dy = fv - lv
                    lx = dx * ca + dy * sa
                    ly = -dx * sa + dy * ca
                    dl = np.sqrt((lx / 0.15) ** 2 + (ly / 0.34) ** 2)
                    leaf_mask = np.maximum(leaf_mask, np.clip(1.0 - dl, 0.0, 1.0))
            leaf_on = (leaf_mask > 0.12) & in_front
            col[:, :, 0] = np.where(leaf_on, np.clip(col[:, :, 0] * 1.48 + 0.06 * leaf_mask, 0.0, 0.94), col[:, :, 0])
            col[:, :, 1] = np.where(leaf_on, np.clip(col[:, :, 1] * 1.48 + 0.06 * leaf_mask, 0.0, 0.92), col[:, :, 1])
            col[:, :, 2] = np.where(leaf_on, np.clip(col[:, :, 2] * 1.48 + 0.06 * leaf_mask, 0.0, 0.89), col[:, :, 2])
            ao_[leaf_on] = np.clip(0.88 + 0.12 * leaf_mask[leaf_on], 0.0, 1.0)
            ht[leaf_on]  = np.clip(0.56 + 0.32 * leaf_mask[leaf_on], 0.0, 1.0)
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.32, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.09, 0.64), (0.14, 0.42), (0.12, 0.18)],
                [(0.31, 0.64), (0.35, 0.36)],
            ], width=0.0095)

        elif r.role == "marble_face":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            # Front face of chamfered box spans U in [0.06..0.34]
            fu = (uu - 0.20) / 0.14
            fv = (vv - 0.35) / 0.30
            # Deep chiseled eye-socket recess shadows under the angry furrowed brows!
            sock = np.exp(-((np.abs(fu) - 0.44) / 0.34) ** 2) * np.exp(-((fv - 0.24) / 0.32) ** 2)
            col *= (1.0 - 0.46 * sock[:, :, None])
            ao_ *= (1.0 - 0.48 * sock)
            ht  -= 0.20 * sock
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.25, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            # Signature diagonal Kintsugi gold hairline crack running across cheek!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.23, 0.42), (0.17, 0.26), (0.12, 0.08)],
            ], width=0.010)

        elif r.role == "marble_jaw":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            # Bold chiseled stern downward-frowning recessed stone mouth right on front of jaw (U in [0.06..0.34])!
            fu = (uu - 0.20) / 0.135
            fv = (vv - 0.38) / 0.26
            mouth_arc = 0.22 - 0.56 * (fu ** 2)
            in_mouth = (np.abs(fu) < 0.68) & (np.abs(fv - mouth_arc) < 0.18)
            in_lip   = (np.abs(fu) < 0.74) & (np.abs(fv - (mouth_arc + 0.18)) < 0.10) & (~in_mouth)
            col[in_mouth] *= 0.24
            ao_[in_mouth] *= 0.25
            ht[in_mouth]  -= 0.36
            col[in_lip]   = np.clip(col[in_lip] * 1.12, 0.0, 0.94)
            ht[in_lip]    += 0.14
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.20, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            # Razor-sharp diagonal Kintsugi gold chin crack continuing cleanly from the cheek!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.15, 0.66), (0.12, 0.34), (0.09, 0.05)],
            ], width=0.011)

        elif r.role == "marble_volute":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            # Deep high-contrast Archimedean spiral channel recess on front disc (0.26, 0.74) & back disc (0.74, 0.74)!
            side_sign = -1.0 if r.meta.get("side") == "left" else +1.0
            for cu, cv in ((0.26, 0.74), (0.74, 0.74)):
                dx = (uu - cu) / 0.21
                dy = (vv - cv) / 0.21
                rr = np.sqrt(dx * dx + dy * dy)
                ang = np.arctan2(dy, dx * side_sign)
                in_disc = rr < 1.02
                sp = np.sin(rr * 14.0 + ang)
                groove = np.clip(-sp, 0.0, 1.0) * in_disc.astype(np.float32) * np.clip(rr * 2.4, 0.0, 1.0)
                col *= (1.0 - 0.44 * groove[:, :, None])
                ao_ *= (1.0 - 0.48 * groove)
                ht  -= 0.28 * groove
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.30, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            # Crisp razor-sharp Kintsugi gold fractures radiating cleanly across volutes!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.06, 0.78), (0.18, 0.70), (0.24, 0.56)],
                [(0.32, 0.88), (0.42, 0.76), (0.46, 0.62)],
                [(0.18, 0.06), (0.28, 0.24), (0.44, 0.42)],
                [(0.68, 0.42), (0.76, 0.22), (0.86, 0.08)],
            ], width=0.0095)

        elif r.role == "marble_fluted":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            # Extra crisp dark AO inside each of the 10 concave flutes (V in [0.04..0.68])!
            in_wall = (vv >= 0.03) & (vv <= 0.70)
            flute_ao = (0.5 - 0.5 * np.cos(uu * 20.0 * math.pi)) * in_wall.astype(np.float32)
            col *= (1.0 - 0.26 * flute_ao[:, :, None])
            ao_ *= (1.0 - 0.32 * flute_ao)
            ht  -= 0.14 * flute_ao
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.42, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            # Razor-sharp diagonal Kintsugi gold hairline crack sweeping across fluted column & broken top rim!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.28, 0.05), (0.42, 0.24), (0.54, 0.44), (0.64, 0.66)],
                [(0.74, 0.14), (0.84, 0.36), (0.90, 0.58)],
                [(0.64, 0.76), (0.76, 0.86), (0.86, 0.90)],
            ], width=0.010)

        elif r.role == "marble_acanthus":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            # Crisp carved classical marble acanthus-leaf / fleur-de-lis relief around upper band (V in [0.36..0.66])!
            in_band = (vv >= 0.36) & (vv <= 0.66)
            ac_v = (vv - 0.51) / 0.14
            ac_wave = np.sin(uu * 14.0 * math.pi) * np.cos(ac_v * math.pi) + 0.55 * np.cos(uu * 28.0 * math.pi)
            ridge = np.clip(ac_wave, 0.0, 1.0) * in_band.astype(np.float32)
            trough = np.clip(-ac_wave, 0.0, 1.0) * in_band.astype(np.float32)
            col *= (1.0 - 0.34 * trough[:, :, None] + 0.10 * ridge[:, :, None])
            ao_ *= (1.0 - 0.38 * trough)
            ht  += 0.26 * ridge - 0.22 * trough
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.36, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
            # Crisp Kintsugi gold hairline crack continuing down from fluted torso to fractured tip!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.34, 0.66), (0.44, 0.46), (0.48, 0.24), (0.56, 0.08)],
                [(0.44, 0.46), (0.30, 0.38)],
            ], width=0.0105)

        elif r.role == "marble_fist":
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)
            # Crisp Kintsugi gold fracture lines splitting each compact sculpted marble boulder fist!
            apply_kintsugi_crack(x0, y0, x1, y1, uu, vv, [
                [(0.12, 0.12), (0.38, 0.44), (0.64, 0.58), (0.86, 0.88)],
                [(0.42, 0.46), (0.68, 0.18)],
            ], width=0.013)

        else:  # marble_plain (scroll coils, brow ridges, eyes, nose, collar, beads)
            paint_carrara_marble(x0, y0, x1, y1, uu, vv)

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

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    out_node.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        return img

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-360, 320)
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-360, 40)
    tex_orm.image = load_img(orm_path, "Non-Color")

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_out = nt.nodes.new("ShaderNodeGroup")
    gltf_out.location = (220, -280)
    ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_out.node_tree = ng
    nt.links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-360, -240)
    tex_nrm.image = load_img(normal_path, "Non-Color")

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-40, -240)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.location = (-360, -520)
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def export_glb(obj, glb_path: Path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    glb_path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_skins=False,
        export_image_format="AUTO",
    )
    # Guarantee exact clean glTF extras & root node name!
    raw = glb_path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20:20 + jlen].decode("utf-8"))
    gltf["nodes"][0]["name"] = MODEL_ID
    gltf["nodes"][0]["extras"] = {
        "model": MODEL_ID,
        "study": STUDY_ID,
        "expected_assemblies": EXPECTED_ASSEMBLIES,
    }
    if "meshes" in gltf and gltf["meshes"]:
        gltf["meshes"][0]["name"] = MODEL_ID
    new_json = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    pad = (4 - (len(new_json) % 4)) % 4
    new_json += b" " * pad
    rest = raw[20 + jlen:]
    total_len = 12 + 8 + len(new_json) + len(rest)
    out_bytes = (
        raw[:8]
        + struct.pack("<I", total_len)
        + struct.pack("<I", len(new_json))
        + b"JSON"
        + new_json
        + rest
    )
    glb_path.write_bytes(out_bytes)


# ---------------------------------------------------------------------------
# Cycles CPU Studio Proof-Sheet Renderer (Khronos PBR Neutral #808080)
# ---------------------------------------------------------------------------
def setup_studio_scene(res: int = 512, samples: int = 32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.215, 0.215, 0.215, 1.0)
    bg.inputs[1].default_value = 0.95

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - lo.location).to_track_quat("-Z", "Y").to_euler()

    add_area("Key",  (-1.8, -2.4, 2.3), (0.0, 0.0, 0.50), 190.0, 1.6, (1.00, 0.99, 0.97))
    add_area("Fill", (+2.1, -1.5, 1.4), (0.0, 0.0, 0.50),  72.0, 2.2, (0.94, 0.97, 1.00))
    add_area("Rim",  (+0.4, +2.3, 1.8), (0.0, 0.0, 0.55), 115.0, 1.4, (1.00, 0.98, 0.95))

    cd = bpy.data.cameras.new("Cam")
    cd.lens = 50.0
    co = bpy.data.objects.new("Cam", cd)
    scene.collection.objects.link(co)
    scene.camera = co
    return scene, co


def render_proof_sheet(glb_path: Path, preflight_data: dict):
    tmp = Path(tempfile.mkdtemp(prefix="kintsuga_proof_"))
    try:
        # 1. Solo renders of our re-imported GLB
        scene, cam = setup_studio_scene(res=512, samples=24)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("portrait_3q", Vector((-1.15, -1.95, 0.72)), Vector((0.0, 0.0, 0.50)), 48.0),
            ("front",       Vector((0.00, -2.18, 0.54)),  Vector((0.0, 0.0, 0.50)), 48.0),
            ("side_back",   Vector((+1.45, +1.55, 0.66)), Vector((0.0, 0.0, 0.50)), 48.0),
        ]
        rendered = {}
        for vname, loc, tgt, lens in solo_views:
            cam.data.lens = lens
            cam.location = loc
            cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
            fp = tmp / f"{vname}.png"
            scene.render.filepath = str(fp)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(fp).convert("RGB")

        # 2. BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop): LEFT Original vs RIGHT New!
        scene, cam = setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(ORIG_GLB))
        orig_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name == MODEL_ID]
        orig_obj = orig_objs[0]
        for o in list(bpy.context.scene.objects):
            if o.type == "MESH" and o != orig_obj:
                bpy.data.objects.remove(o, do_unlink=True)
            elif o.type == "EMPTY":
                bpy.data.objects.remove(o, do_unlink=True)
        orig_obj.parent = None
        orig_obj.location = (0, 0, 0)
        orig_obj.rotation_euler = (0, 0, 0)
        orig_obj.scale = (1, 1, 1)
        me_o = orig_obj.data
        xs = [v.co.x for v in me_o.vertices]
        ys = [v.co.y for v in me_o.vertices]
        zs = [v.co.z for v in me_o.vertices]
        sc_o = 1.0 / max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))
        cx_o, cy_o, z0_o = 0.5 * (min(xs) + max(xs)), 0.5 * (min(ys) + max(ys)), min(zs)
        for v in me_o.vertices:
            v.co = Vector(((v.co.x - cx_o) * sc_o, (v.co.y - cy_o) * sc_o, (v.co.z - z0_o) * sc_o))
        me_o.update()
        orig_obj.location = (-0.54, 0.0, 0.55)

        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_obj = [o for o in bpy.context.scene.objects if o not in before and o.type == "MESH"][0]
        new_obj.location = (+0.54, 0.0, 0.55)

        # Simple shelf backdrop box for BOPIS cart shelf context
        def add_shelf_part(name, loc, scale, col_rgb):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            ob = bpy.context.active_object
            ob.name = name
            ob.scale = scale
            mat = bpy.data.materials.new(name + "_M")
            mat.use_nodes = True
            bs = mat.node_tree.nodes["Principled BSDF"]
            bs.inputs["Base Color"].default_value = (*col_rgb, 1.0)
            bs.inputs["Roughness"].default_value = 0.72
            ob.data.materials.append(mat)

        add_shelf_part("ShelfFloor", (0.0, 0.0, 0.52), (2.5, 0.90, 0.06), (0.36, 0.36, 0.38))
        add_shelf_part("ShelfBack",  (0.0, 0.45, 1.15), (2.5, 0.06, 1.35), (0.30, 0.30, 0.32))
        add_shelf_part("ShelfTop",   (0.0, 0.0, 1.78), (2.5, 0.90, 0.06), (0.34, 0.34, 0.36))

        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = Vector((0.0, -2.0, 0.95))
        cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()
        fp_bopis = tmp / "bopis_cart.png"
        scene.render.filepath = str(fp_bopis)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(fp_bopis).convert("RGB")

        # 3. Compose 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
        ref = Image.open(REF_IMG).convert("RGB")
        # Letterbox/fit ref cleanly into 512x512 on neutral studio #808080 background
        ref_sq = Image.new("RGB", (512, 512), (128, 128, 128))
        ref.thumbnail((512, 512), Image.Resampling.LANCZOS)
        ref_sq.paste(ref, ((512 - ref.width) // 2, (512 - ref.height) // 2))

        def to_rec709(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        tris = preflight_data.get("triangles", 0)
        red_pct = (1.0 - tris / 2886.0) * 100.0

        cols_color = [
            ("Gallery Reference (kintsuga.jpg)", ref_sq),
            ("New Sculpt — Matched Portrait 3/4", rendered["portrait_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Turned Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
        ]

        tile_w, tile_h = 512, 512
        hdr_h, sub_h, gap, rail_w = 64, 28, 10, 36
        sheet_w = rail_w + 5 * tile_w + 6 * gap
        sheet_h = hdr_h + 2 * (sub_h + tile_h) + 3 * gap
        canvas = Image.new("RGB", (sheet_w, sheet_h), (26, 26, 30))
        draw = ImageDraw.Draw(canvas)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        # Header banner
        draw.rectangle([0, 0, sheet_w, hdr_h], fill=(20, 20, 24))
        draw.line([(0, hdr_h - 2), (sheet_w, hdr_h - 2)], fill=(214, 162, 46), width=3)
        draw.text(
            (18, 10),
            f"Kintsuga (kintsuga, Gallery #81, Island Fort) — {tris:,} tris ({-red_pct:+.1f}%) · 1 OPAQUE PBR · 4×1K",
            fill=(242, 240, 236), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(168, 168, 176), font=f_sub,
        )

        # Left row strips
        row_info = [
            (0, "COLOR", (184, 134, 34)),
            (1, "GRAYSCALE (Rec.709)", (90, 92, 98)),
        ]
        for row_i, rlabel, rcol in row_info:
            ry = hdr_h + gap + row_i * (sub_h + tile_h + gap)
            draw.rectangle([0, ry, rail_w - 4, ry + sub_h + tile_h], fill=rcol)
            txt_img = Image.new("RGBA", (sub_h + tile_h, rail_w), (0, 0, 0, 0))
            td = ImageDraw.Draw(txt_img)
            td.text((20, 8), rlabel, fill=(245, 245, 245, 255), font=f_lbl)
            txt_rot = txt_img.rotate(90, expand=True)
            canvas.paste(txt_rot, (0, ry), txt_rot)

            for ci, (clabel, cim) in enumerate(cols_color):
                cx = rail_w + gap + ci * (tile_w + gap)
                im_use = cim if row_i == 0 else to_rec709(cim)
                bar_lbl = clabel if row_i == 0 else f"{clabel} [Luma]"
                draw.rectangle([cx, ry, cx + tile_w, ry + sub_h], fill=(42, 42, 48))
                draw.text((cx + 8, ry + 5), bar_lbl, fill=(235, 235, 238), font=f_lbl)
                canvas.paste(im_use, (cx, ry + sub_h))
                if ci == 4:
                    # Overlay Original vs New pill badges cleanly inside BOPIS panel bottom
                    by = ry + sub_h + tile_h - 32
                    draw.rectangle([cx + 44, by, cx + 214, by + 24], fill=(22, 22, 26), outline=(214, 162, 46), width=2)
                    draw.text((cx + 54, by + 4), "LEFT: Original (2,886t)" if row_i == 0 else "LEFT: Original (Luma)", fill=(240, 240, 240), font=f_tag)
                    draw.rectangle([cx + 288, by, cx + 464, by + 24], fill=(22, 22, 26), outline=(214, 162, 46), width=2)
                    draw.text((cx + 298, by + 4), f"RIGHT: New ({tris:,}t)" if row_i == 0 else "RIGHT: New (Luma)", fill=(240, 240, 240), font=f_tag)

        PROOF_PATH.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(PROOF_PATH, format="PNG")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print("[1/6] Building Kintsuga Ionic marble & Kintsugi gold mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_kintsuga_mesh()

    print("[2/6] Painting 4 x 1024x1024 PBR textures (7px UV gutter dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print("[3/6] Exporting single-node OPAQUE GLB...")
    export_glb(obj, GLB_PATH)

    print("[4/6] Running neon_preflight.py + check-sculpt.mjs + check-vendor-mesh.mjs...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    pf_out = pf_proc.stdout
    pf_json = json.loads(pf_out[pf_out.index("{"):])
    PREFLIGHT_PATH.write_text(json.dumps(pf_json, indent=2) + "\n")
    for k, v in pf_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(GLB_PATH)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    vm_proc = subprocess.run(
        ["node", str(CHECK_VENDOR_JS), str(GLB_PATH)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-vendor-mesh.mjs exit = {vm_proc.returncode} | {vm_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    orig_tris = 2886
    new_tris = pf_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Kintsuga",
        "gallery_source": "#81",
        "department": "Island Fort",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_json["raw_vertices"],
        "welded_1e5_vertices": pf_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_json["welded_topology"]["welded_shells"],
        "materials": pf_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": pf_json["extras"],
        "bbox_min_blender_xyz": pf_json["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_json["bbox_max_blender"],
        "dimensions_blender_xyz": pf_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_json["welded_topology"],
        "normals": pf_json["normals"],
        "self_intersections": pf_json["self_intersections"],
        "assemblies": pf_json["assemblies"],
        "uvs": pf_json["uvs"],
        "preflight_all_passed": pf_json["all_passed"],
        "preflight_checks": pf_json["checks"],
        "file_size_bytes": pf_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_proc.returncode,
            "stdout": vm_proc.stdout.strip(),
        },
        "comparison_vs_loop_glb": {
            "original_triangles": orig_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct": round((1.0 - new_tris / orig_tris) * 100.0, 2),
            "original_dims_blender_xyz": [0.9569, 0.7090, 1.0],
            "new_dims_blender_xyz": pf_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(GLB_PATH, pf_json)
    print(f"Done! Proof sheet saved to: {PROOF_PATH}")

    if not pf_json["all_passed"] or cs_proc.returncode != 0 or vm_proc.returncode != 0:
        print("WARNING: One or more validation checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
