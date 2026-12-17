#!/home/antigravity/.neon-tools/.venv/bin/python
"""
Neon Sculpt Worker 4 — Low-Poly OPAQUE PBR Replacement Sculpt for:
  dreamdoor (Dreamdoor, Gallery #123, Afterlight, scenery/attic.glb)

Key design goals:
  - Faithful Magritte-inspired surreal sky-blue & fluffy white cumulus-cloud egg
    matching casting/refs/dreamdoor.jpg!
  - Genuine 3D recessed arched wooden doorway set into the front of the egg with
    crisp extruded oak jambs/arch/sill, swung-open arched paneled oak door with
    2 brass hinges + dual brass doorknobs, and a realistic lidded cerulean-blue
    human eye peering calmly out from inside the shadowed doorway cavity!
  - Long spindly sky-and-cloud legs with subtle knee joints & tiny cloud-tipped
    feet grounded cleanly on flat Z = 0.0 soles (verified fn.z < -0.95).
  - Slender sky-and-cloud arms ending in melting glossy white-cloud dripping
    hands & elongated teardrop fingertip drips (100% connected, zero floaters!).
  - Target ~2,400-2,900 tris (>32% reduction vs 4,266 raw tris in attic.glb),
    1 OPAQUE PBR material (M_Dreamdoor), 4x1024x1024 packed PNGs with 7px UV
    gutter dilation, exact root node "dreamdoor", Z_min == 0.0, max_extent == 1.0,
    facing -Y Blender (+Z glTF).
"""

from __future__ import annotations

import json
import math
import shutil
import struct
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR   = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dreamdoor"
TEX_DIR   = OUT_DIR / "textures"
GLB_PATH  = OUT_DIR / "dreamdoor.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
METRICS_PATH = OUT_DIR / "metrics.json"

REF_IMG   = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dreamdoor.jpg"
ORIG_GLB  = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_JS = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")

MODEL_ID = "dreamdoor"
MAT_NAME = "M_Dreamdoor"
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0055) -> list[AtlasRect]:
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
def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True,
                   verify_flat_sole_z: float | None = None):
        vol6 = 0.0
        for i0, i1, i2 in local_tris:
            v0, v1, v2 = local_verts[i0], local_verts[i1], local_verts[i2]
            vol6 += v0.dot(v1.cross(v2))
        if vol6 < 0.0:
            local_tris = [(i0, i2, i1) for (i0, i1, i2) in local_tris]
            local_uvs = [(u0, u2, u1) for (u0, u1, u2) in local_uvs]
            vol6 = -vol6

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

    def add_sky_egg_with_recess(self, name: str, role: str, center: Vector,
                                rx: float, ry: float, rz: float,
                                door_cx: float, door_z_bot: float, door_z_spring: float,
                                door_half_w: float, recess_depth: float,
                                n_lon: int, n_lat: int, rect: AtlasRect):
        """
        Smooth ovoid sky-and-cloud egg with a smooth monotonic 3D recessed cavity
        directly behind the arched wooden doorway (front -Y)!
        Because the recess pushes Y strictly inward along +Y on the single-valued front
        surface of the egg, there are ZERO self-intersections and ZERO opposing normals!
        """
        local_verts = [Vector((0.0, 0.0, rz))]
        for li in range(1, n_lat):
            th = math.pi * li / n_lat
            st, ct = math.sin(th), math.cos(th)
            # Classic graceful ovoid egg taper (narrower crown on top, fuller rounded belly below!)
            egg_taper = 1.0 - 0.16 * max(0.0, ct) + 0.05 * max(0.0, -ct)
            for si in range(n_lon):
                phi = 2.0 * math.pi * si / n_lon
                # phi = pi (U=0.50) faces strictly -Y (front)!
                ux, uy = -math.sin(phi), math.cos(phi)
                x = rx * st * ux * egg_taper
                y = ry * st * uy * egg_taper
                z = rz * ct

                # Smooth recessed arched doorway cavity on front face (-Y)!
                if uy < -0.25:
                    wx = center.x + x
                    wz = center.z + z
                    dx = abs(wx - door_cx)
                    if wz >= door_z_spring:
                        # Semi-circular arch top
                        d_out = math.sqrt((dx / door_half_w) ** 2 + ((wz - door_z_spring) / door_half_w) ** 2) - 1.0
                    else:
                        # Vertical jambs + bottom threshold
                        d_x = dx / door_half_w - 1.0
                        d_b = (door_z_bot - wz) / door_half_w
                        d_out = max(d_x, d_b)
                    # Smooth monotonic transition from egg shell into recessed dark cavity
                    w_in = 1.0 - smoothstep(-0.18, 0.22, d_out)
                    y += recess_depth * w_in

                local_verts.append(Vector((x, y, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -rz)))

        verts = [center + pt for pt in local_verts]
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

    def add_arched_door_slab(self, name: str, role: str, hinge_pos: Vector,
                             width: float, rect_h: float, arch_r: float,
                             thickness: float, open_angle_deg: float, rect: AtlasRect):
        """
        Watertight arched-top wooden door panel hinged cleanly at hinge_pos (+X edge),
        swung outward by open_angle_deg! Dedicated non-overlapping front/back/edge UVs
        so rich honey-oak planks and recessed door panels read crisply from both sides!
        """
        # Build 2D convex arch perimeter in local (x_local in [-width..0], z_local in [0..rect_h+arch_r])
        # Hinge sits cleanly at x_local = 0! When open_angle_deg > 0, door swings forward (-Y)!
        n_arch = 9
        perim_2d = [(-width, 0.0), (0.0, 0.0)]  # bottom edge
        cx_l = -width * 0.5
        for k in range(n_arch):
            ang = math.pi * k / (n_arch - 1)  # 0 (right spring) -> pi (left spring)
            px = cx_l + arch_r * math.cos(ang)
            pz = rect_h + arch_r * math.sin(ang)
            perim_2d.append((px, pz))

        m = Matrix.Rotation(math.radians(open_angle_deg), 4, "Z")
        ht = thickness * 0.5
        n_p = len(perim_2d)

        # Front face (y = -ht) & Back face (y = +ht) + center fan hubs for strictly convex watertight caps!
        cx_c = -width * 0.5
        cz_c = (rect_h + arch_r) * 0.45
        local_verts = []
        for px, pz in perim_2d:
            local_verts.append(Vector((px, -ht, pz)))  # 0..n_p-1 front ring
        for px, pz in perim_2d:
            local_verts.append(Vector((px, +ht, pz)))  # n_p..2*n_p-1 back ring
        i_fc = len(local_verts)
        local_verts.append(Vector((cx_c, -ht, cz_c)))
        i_bc = len(local_verts)
        local_verts.append(Vector((cx_c, +ht, cz_c)))

        verts = [hinge_pos + (m @ pt) for pt in local_verts]
        tot_h = rect_h + arch_r

        def face_uv(px, pz, u_base, u_span):
            un = (px + width) / max(width, 1e-5)
            vn = pz / max(tot_h, 1e-5)
            return (u_base + un * u_span, 0.16 + vn * 0.80)

        tris, uvs = [], []
        # Perimeter thickness strip packed cleanly in bottom V=[0.02..0.13]
        # Note: perim_2d goes CCW in (X,Z); front cap (i_fc, i, ni) uses edge i->ni,
        # so perimeter strip uses opposite direction ni->i -> (i, n_p+ni, ni) & (i, n_p+i, n_p+ni)!
        for i in range(n_p):
            ni = (i + 1) % n_p
            u0 = 0.02 + (i / n_p) * 0.96
            u1 = 0.02 + ((i + 1) / n_p) * 0.96
            tris.append((i, n_p + ni, ni)); uvs.append(((u0, 0.02), (u1, 0.12), (u1, 0.02)))
            tris.append((i, n_p + i, n_p + ni)); uvs.append(((u0, 0.02), (u0, 0.12), (u1, 0.12)))

        # Front (-Y outward) packed in U=[0.02..0.48], V=[0.16..0.96]
        # Back  (+Y outward) packed in U=[0.52..0.98], V=[0.16..0.96]
        uv_fc = face_uv(cx_c, cz_c, 0.02, 0.46)
        uv_bc = face_uv(cx_c, cz_c, 0.52, 0.46)
        for i in range(n_p):
            ni = (i + 1) % n_p
            p0, p1 = perim_2d[i], perim_2d[ni]
            tris.append((i_fc, i, ni))
            uvs.append((uv_fc, face_uv(p0[0], p0[1], 0.02, 0.46), face_uv(p1[0], p1[1], 0.02, 0.46)))
            tris.append((i_bc, n_p + ni, n_p + i))
            uvs.append((uv_bc, face_uv(p1[0], p1[1], 0.52, 0.46), face_uv(p0[0], p0[1], 0.52, 0.46)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_box(self, name: str, role: str, center: Vector, half_extents: Vector,
                rot_euler: Euler, rect: AtlasRect):
        hx, hy, hz = half_extents.x, half_extents.y, half_extents.z
        m = rot_euler.to_matrix().to_4x4()
        pts = [
            Vector((-hx, -hy, -hz)), Vector((+hx, -hy, -hz)),
            Vector((+hx, +hy, -hz)), Vector((-hx, +hy, -hz)),
            Vector((-hx, -hy, +hz)), Vector((+hx, -hy, +hz)),
            Vector((+hx, +hy, +hz)), Vector((-hx, +hy, +hz)),
        ]
        verts = [center + (m @ p) for p in pts]
        quads = [
            (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6),
            (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0),
        ]
        uv_boxes = [
            (0.02, 0.52, 0.32, 0.98), (0.35, 0.52, 0.65, 0.98), (0.68, 0.52, 0.98, 0.98),
            (0.02, 0.02, 0.32, 0.48), (0.35, 0.02, 0.65, 0.48), (0.68, 0.02, 0.98, 0.48),
        ]
        tris, uvs = [], []
        for (a, b, c, d), (u0, v0, u1, v1) in zip(quads, uv_boxes):
            tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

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
                # phi=pi (U=0.50) faces strictly -Y (front)!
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
        sc = start_cap_len if start_cap_len > 0.0 else max(rx0, ry0) * 0.35
        p_start = pts[0] - tangents[0] * sc

        rxe, rye = radii_xy[-1]
        tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.42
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

    def add_spindly_foot(self, name: str, role: str, ankle_xy: tuple[float, float],
                         yaw_deg: float, sole_len: float, half_w: float,
                         ankle_z: float, rect: AtlasRect, z_sole: float = 0.0):
        """
        Delicate rounded cloud-tipped spindly foot resting cleanly on flat Z = z_sole
        whose outward normal is verified strictly (0, 0, -1)!
        """
        ax, ay = ankle_xy
        m = Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
        origin = Vector((ax, ay, z_sole))
        sides = 8
        levels = [
            (0.0,            -sole_len * 0.30, half_w * 0.88, sole_len * 0.65, sole_len * 0.35),
            (ankle_z * 0.36, -sole_len * 0.28, half_w * 1.02, sole_len * 0.68, sole_len * 0.36),
            (ankle_z * 0.72, -sole_len * 0.12, half_w * 0.76, sole_len * 0.42, sole_len * 0.30),
            (ankle_z,         0.0,             half_w * 0.62, sole_len * 0.24, sole_len * 0.24),
        ]
        local_verts = []
        for z, yc, rx, ryf, ryb in levels:
            for s in range(sides):
                ang = math.pi / sides + 2.0 * math.pi * s / sides
                ca, sa = math.cos(ang), math.sin(ang)
                ry = ryf if sa < 0.0 else ryb
                local_verts.append(Vector((rx * ca, yc + ry * sa, z)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, -sole_len * 0.28, 0.0)))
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
# Dreamdoor Mesh Construction (~2,700 tris, -37% vs 4,266!)
# ---------------------------------------------------------------------------
def build_dreamdoor_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.0055-0.012 gutters for 7px dilation!)
    r_egg      = AtlasRect("egg_shell_body",    "sky_egg",       0.012, 0.560, 0.560, 0.988)
    r_door     = AtlasRect("wooden_door_slab",  "oak_door",      0.575, 0.560, 0.988, 0.988)

    r_eyeball  = AtlasRect("peering_eyeball",   "human_eye",     0.012, 0.340, 0.255, 0.545)
    r_frame    = AtlasRect("door_frame_arch",   "oak_wood",      0.270, 0.340, 0.505, 0.545)
    pool_eye   = RectPool(build_grid_rects("eyelid", "eye_skin",  4, 2, 2, 0.520, 0.340, 0.745, 0.545, pad=0.006))
    pool_brass = RectPool(build_grid_rects("brass",  "brass",     6, 3, 2, 0.760, 0.340, 0.990, 0.545, pad=0.006))

    pool_legs  = RectPool(build_grid_rects("leg",    "sky_limb",  6, 6, 1, 0.010, 0.215, 0.990, 0.328, pad=0.0055))
    pool_arms  = RectPool(build_grid_rects("arm",    "sky_drip", 16, 8, 2, 0.010, 0.010, 0.990, 0.205, pad=0.0055))

    atlas: list[AtlasRect] = (
        [r_egg, r_door, r_eyeball, r_frame]
        + pool_eye.rects + pool_brass.rects + pool_legs.rects + pool_arms.rects
    )

    # -----------------------------------------------------------------------
    # 1. SKY-BLUE & CUMULUS-CLOUD EGG WITH GENUINE 3D RECESSED ARCHED DOORWAY
    # -----------------------------------------------------------------------
    egg_center = Vector((0.0, 0.0, 0.740))
    egg_rx, egg_ry, egg_rz = 0.236, 0.230, 0.260

    # Arched doorway parameters (front -Y face, matching dreamdoor.jpg proportions!)
    door_cx     = 0.030
    door_half_w = 0.092
    door_z_bot  = 0.576
    door_z_spr  = 0.752  # semi-circular arch springs from Z=0.752 up to Z=0.844!
    door_y_face = -0.216

    mb.add_sky_egg_with_recess(
        "egg_shell_body", "sky_egg", egg_center,
        rx=egg_rx, ry=egg_ry, rz=egg_rz,
        door_cx=door_cx, door_z_bot=door_z_bot, door_z_spring=door_z_spr,
        door_half_w=door_half_w, recess_depth=0.115,
        n_lon=28, n_lat=18, rect=r_egg,
    )

    # -----------------------------------------------------------------------
    # 2. EXTRUDED ARCHED OAK DOORWAY FRAME, SWUNG-OPEN DOOR & BRASS HARDWARE
    # -----------------------------------------------------------------------
    # Continuous arched oak jambs + semicircular lintel straddling the doorway rim!
    arch_pts = [
        Vector((door_cx - door_half_w, door_y_face + 0.012, door_z_bot - 0.004)),
        Vector((door_cx - door_half_w, door_y_face + 0.005, 0.5 * (door_z_bot + door_z_spr))),
    ]
    n_arc = 9
    for k in range(n_arc):
        ang = math.pi - math.pi * k / (n_arc - 1)  # pi (left spring) -> 0 (right spring)
        px = door_cx + door_half_w * math.cos(ang)
        pz = door_z_spr + door_half_w * math.sin(ang)
        # Follow gentle egg curvature along top of arch so frame hugs the egg tightly!
        py_curve = door_y_face + 0.004 + 0.032 * (math.sin(ang) ** 1.4)
        arch_pts.append(Vector((px, py_curve, pz)))
    arch_pts.extend([
        Vector((door_cx + door_half_w, door_y_face + 0.005, 0.5 * (door_z_bot + door_z_spr))),
        Vector((door_cx + door_half_w, door_y_face + 0.012, door_z_bot - 0.004)),
    ])
    mb.add_curved_tube(
        "door_frame_arch", "oak_wood", arch_pts,
        [(0.011, 0.036)] * len(arch_pts), sides=6,
        rect=r_frame, up_hint=Vector((0, -1, 0)), smooth=False,
        start_cap_len=0.006, tip_point_len=0.006,
    )
    # Bottom oak doorway threshold sill bar bridging left & right jambs cleanly!
    mb.add_box(
        "door_sill_bot", "oak_wood",
        center=Vector((door_cx, door_y_face + 0.015, door_z_bot)),
        half_extents=Vector((door_half_w + 0.012, 0.038, 0.010)),
        rot_euler=Euler((0.0, 0.0, 0.0), "XYZ"),
        rect=pool_brass.take("door_sill_bot", "oak_wood"),
    )

    # Swung-open arched paneled oak door hinged cleanly at right jamb (+X), swung ~72° outward!
    hinge_pos = Vector((door_cx + door_half_w - 0.006, door_y_face - 0.006, door_z_bot + 0.006))
    door_w    = door_half_w * 1.92
    door_rh   = door_z_spr - door_z_bot - 0.006
    door_ar   = door_w * 0.5
    door_th   = 0.016
    open_deg  = 72.0
    mb.add_arched_door_slab(
        "wooden_door_slab", "oak_door",
        hinge_pos=hinge_pos, width=door_w, rect_h=door_rh, arch_r=door_ar,
        thickness=door_th, open_angle_deg=open_deg, rect=r_door,
    )

    # Gleaming metallic brass doorknobs (outer & inner faces of open door) + 2 brass hinges!
    m_door = Matrix.Rotation(math.radians(open_deg), 4, "Z")
    knob_z = door_rh * 0.60
    knob_x = -door_w * 0.78
    for ktag, ky in (("out", -door_th * 0.5 - 0.014), ("in", +door_th * 0.5 + 0.014)):
        kpos = hinge_pos + (m_door @ Vector((knob_x, ky, knob_z)))
        mb.add_uv_sphere(
            f"door_knob_{ktag}", "brass", kpos,
            radii=(0.016, 0.016, 0.016), n_lon=8, n_lat=5,
            rect=pool_brass.take(f"door_knob_{ktag}", "brass"), smooth=True,
        )
    # Small connecting knob stem bridging cleanly through door slab
    mb.add_curved_tube(
        "door_knob_stem", "brass",
        [hinge_pos + (m_door @ Vector((knob_x, -door_th * 0.5 - 0.010, knob_z))),
         hinge_pos + (m_door @ Vector((knob_x, +door_th * 0.5 + 0.010, knob_z)))],
        [(0.006, 0.006), (0.006, 0.006)], sides=6,
        rect=pool_brass.take("door_knob_stem", "brass"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )
    for htag, hz in (("top", door_rh * 0.84), ("bot", door_rh * 0.22)):
        hpos = hinge_pos + Vector((0.002, -0.004, hz))
        mb.add_box(
            f"door_hinge_{htag}", "brass", hpos,
            half_extents=Vector((0.008, 0.011, 0.016)),
            rot_euler=Euler((0.0, 0.0, 0.0), "XYZ"),
            rect=pool_brass.take(f"door_hinge_{htag}", "brass"),
        )

    # -----------------------------------------------------------------------
    # 3. REALISTIC PEERING HUMAN EYE INSIDE THE SHADOWED ARCHED CAVITY!
    # -----------------------------------------------------------------------
    eye_c = Vector((door_cx - 0.014, door_y_face + 0.052, 0.748))
    # Glossy realistic peering eyeball (U=0.50 faces -Y -> cerulean iris & crisp catchlight!)
    mb.add_uv_sphere(
        "peering_eyeball", "human_eye", eye_c,
        radii=(0.064, 0.056, 0.058), n_lon=16, n_lat=9,
        rect=r_eyeball, rot_euler=Euler((0.0, 0.0, math.radians(-8.0)), "XYZ"),
        smooth=True,
    )
    # Curved warm skin-toned upper & lower eyelids framing the peering eye inside the doorway!
    lid_u_pts = [
        eye_c + Vector((-0.074, +0.012, +0.012)),
        eye_c + Vector((-0.042, -0.038, +0.040)),
        eye_c + Vector((+0.000, -0.050, +0.046)),
        eye_c + Vector((+0.042, -0.038, +0.040)),
        eye_c + Vector((+0.072, +0.012, +0.012)),
    ]
    mb.add_curved_tube(
        "peering_lid_upper", "eye_skin", lid_u_pts,
        [(0.016, 0.016), (0.020, 0.018), (0.022, 0.020), (0.020, 0.018), (0.016, 0.016)],
        sides=7, rect=pool_eye.take("peering_lid_upper", "eye_skin"),
        up_hint=Vector((0, 0, 1)), smooth=True,
    )
    lid_l_pts = [
        eye_c + Vector((-0.072, +0.014, -0.006)),
        eye_c + Vector((-0.040, -0.036, -0.028)),
        eye_c + Vector((+0.000, -0.048, -0.036)),
        eye_c + Vector((+0.040, -0.036, -0.028)),
        eye_c + Vector((+0.070, +0.014, -0.006)),
    ]
    mb.add_curved_tube(
        "peering_lid_lower", "eye_skin", lid_l_pts,
        [(0.014, 0.014), (0.016, 0.015), (0.018, 0.016), (0.016, 0.015), (0.014, 0.014)],
        sides=7, rect=pool_eye.take("peering_lid_lower", "eye_skin"),
        up_hint=Vector((0, 0, -1)), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 4. LONG SPINDLY SKY-AND-CLOUD LEGS + FLAT-SOLE FEET (Z = 0.00..0.52)
    # -----------------------------------------------------------------------
    # Right leg (-X, viewer's left, stepped slightly forward like dreamdoor.jpg!)
    r_hip  = Vector((-0.066, -0.010, 0.515))
    r_knee = Vector((-0.088, -0.030, 0.270))
    r_ank  = Vector((-0.104, -0.022, 0.032))
    mb.add_curved_tube(
        "r_leg_upper", "sky_limb", [r_hip, r_hip.lerp(r_knee, 0.52), r_knee],
        [(0.028, 0.026), (0.014, 0.014), (0.015, 0.015)],
        sides=8, rect=pool_legs.take("r_leg_upper", "sky_limb"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "r_leg_lower", "sky_limb", [r_knee + Vector((0.0, 0.002, 0.010)), r_knee.lerp(r_ank, 0.52), r_ank],
        [(0.015, 0.015), (0.011, 0.011), (0.011, 0.011)],
        sides=8, rect=pool_legs.take("r_leg_lower", "sky_limb"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_spindly_foot(
        "r_foot", "sky_limb", (r_ank.x, r_ank.y), yaw_deg=-8.0,
        sole_len=0.056, half_w=0.020, ankle_z=0.036,
        rect=pool_legs.take("r_foot", "sky_limb"), z_sole=0.0,
    )

    # Left leg (+X, viewer's right, gracefully poised slightly behind!)
    l_hip  = Vector((+0.064, +0.012, 0.515))
    l_knee = Vector((+0.072, +0.002, 0.278))
    l_ank  = Vector((+0.078, +0.020, 0.032))
    mb.add_curved_tube(
        "l_leg_upper", "sky_limb", [l_hip, l_hip.lerp(l_knee, 0.52), l_knee],
        [(0.028, 0.026), (0.014, 0.014), (0.015, 0.015)],
        sides=8, rect=pool_legs.take("l_leg_upper", "sky_limb"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_curved_tube(
        "l_leg_lower", "sky_limb", [l_knee + Vector((0.0, 0.002, 0.010)), l_knee.lerp(l_ank, 0.52), l_ank],
        [(0.015, 0.015), (0.011, 0.011), (0.011, 0.011)],
        sides=8, rect=pool_legs.take("l_leg_lower", "sky_limb"),
        up_hint=Vector((0, -1, 0)), smooth=True,
    )
    mb.add_spindly_foot(
        "l_foot", "sky_limb", (l_ank.x, l_ank.y), yaw_deg=+14.0,
        sole_len=0.056, half_w=0.020, ankle_z=0.036,
        rect=pool_legs.take("l_foot", "sky_limb"), z_sole=0.0,
    )

    # -----------------------------------------------------------------------
    # 5. SPINDLY SKY-AND-CLOUD ARMS + MELTING WHITE-CLOUD DRIPPING HANDS!
    # -----------------------------------------------------------------------
    # Right arm (-X, viewer's left) & Left arm (+X, viewer's right)
    arm_configs = [
        ("r", -1.0,
         Vector((-0.212, -0.018, 0.725)), Vector((-0.292, -0.036, 0.625)), Vector((-0.294, -0.044, 0.515))),
        ("l", +1.0,
         Vector((+0.212, +0.008, 0.722)), Vector((+0.286, -0.014, 0.620)), Vector((+0.304, -0.024, 0.512))),
    ]
    for atag, sx, p_sh, p_el, p_wr in arm_configs:
        mb.add_curved_tube(
            f"{atag}_arm_upper", "sky_limb", [p_sh, p_el],
            [(0.026, 0.024), (0.014, 0.014)], sides=8,
            rect=pool_arms.take(f"{atag}_arm_upper", "sky_limb"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )
        mb.add_curved_tube(
            f"{atag}_arm_lower", "sky_limb", [p_el + Vector((-sx * 0.004, 0.0, 0.006)), p_wr],
            [(0.014, 0.014), (0.019, 0.016)], sides=8,
            rect=pool_arms.take(f"{atag}_arm_lower", "sky_limb"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )
        # Drooping cloud-coated hand palm
        p_palm_end = p_wr + Vector((sx * 0.010, -0.008, -0.056))
        mb.add_curved_tube(
            f"{atag}_palm", "sky_drip", [p_wr + Vector((0.0, 0.0, 0.010)), p_palm_end],
            [(0.022, 0.015), (0.034, 0.016)], sides=8,
            rect=pool_arms.take(f"{atag}_palm", "sky_drip"),
            up_hint=Vector((0, -1, 0)), smooth=True,
        )
        # 4 Expressive melting cloud-dripping fingers with elongated glossy white teardrop drips!
        # (dx_off, dy_off, drip_len, has_long_teardrop)
        f_specs = [
            (-sx * 0.026, -0.012, 0.070, False),  # inner thumb drooping inward
            (-sx * 0.004, -0.014, 0.148, True),   # long dramatic index teardrop cloud-drip!
            (+sx * 0.018, -0.006, 0.118, True),   # middle teardrop cloud-drip!
            (+sx * 0.036, +0.004, 0.088, True),   # outer pinky drip!
        ]
        for fi, (dx_f, dy_f, dlen, long_drop) in enumerate(f_specs):
            p0 = p_palm_end + Vector((dx_f * 0.65, dy_f * 0.65, +0.014))
            p1 = p_palm_end + Vector((dx_f * 1.15, dy_f * 1.15, -dlen * 0.34))
            p2 = p_palm_end + Vector((dx_f * 1.05, dy_f * 1.05, -dlen * 0.72))
            p3 = p_palm_end + Vector((dx_f * 1.02, dy_f * 1.02, -dlen))
            if long_drop:
                # Finger smoothly melts into slender neck -> swollen glossy white teardrop droplet!
                f_rads = [(0.011, 0.010), (0.0085, 0.0085), (0.0050, 0.0050), (0.0105, 0.0105)]
                mb.add_curved_tube(
                    f"{atag}_fin_{fi}", "sky_drip", [p0, p1, p2, p3], f_rads,
                    sides=6, rect=pool_arms.take(f"{atag}_fin_{fi}", "sky_drip"),
                    up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.009,
                )
            else:
                f_rads = [(0.011, 0.010), (0.0085, 0.0080), (0.0070, 0.0070)]
                mb.add_curved_tube(
                    f"{atag}_fin_{fi}", "sky_drip", [p0, p1, p2], f_rads,
                    sides=6, rect=pool_arms.take(f"{atag}_fin_{fi}", "sky_drip"),
                    up_hint=Vector((0, -1, 0)), smooth=True, tip_point_len=0.007,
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
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 193)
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
    albedo = np.full((H, W, 3), [0.30, 0.58, 0.88], dtype=np.float32)
    ao     = np.full((H, W), 0.94, dtype=np.float32)
    rough  = np.full((H, W), 0.36, dtype=np.float32)
    metal  = np.full((H, W), 0.02, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 10, 4, seed=1231)
    n_med   = fbm_2d(H, W, 28, 3, seed=1237)
    n_fine  = fbm_2d(H, W, 96, 2, seed=1249)

    # Signature Magritte Sky & Warm Honey-Oak Door palette matched directly to dreamdoor.jpg!
    SKY_ZENITH  = np.array([0.11, 0.44, 0.86], dtype=np.float32)
    SKY_HORIZON = np.array([0.28, 0.62, 0.93], dtype=np.float32)
    CLOUD_TOP   = np.array([0.98, 0.98, 0.97], dtype=np.float32)
    CLOUD_BASE  = np.array([0.70, 0.76, 0.83], dtype=np.float32)

    OAK_HI      = np.array([0.74, 0.50, 0.24], dtype=np.float32)
    OAK_LO      = np.array([0.44, 0.26, 0.11], dtype=np.float32)
    BRASS_COL   = np.array([0.90, 0.70, 0.22], dtype=np.float32)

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

    def paint_cumulus_sky(x0, y0, x1, y1, uu, vv, cloud_bias: float = 0.0):
        """Bold, crisp, painterly Magritte sky blue with fluffy multi-lobed white cumulus clouds!"""
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        # Vibrant sky vertical gradient (richer cerulean crown -> luminous sky blue lower belly)
        sky = SKY_HORIZON[None, None, :] * (1.0 - vv[:, :, None]) + SKY_ZENITH[None, None, :] * vv[:, :, None]

        # Explicit multi-lobe cumulus cloud banks placed deliberately around the egg (front-left cheek,
        # upper crown, lower belly under doorway, right side, and back!) + fractal billowing edges!
        puffs = np.zeros_like(uu, dtype=np.float32)
        cloud_clusters = [
            # Front-left (-X, U~0.30..0.44) bold cumulus cloud bank matching dreamdoor.jpg!
            (0.37, 0.68, 0.085, 0.085), (0.41, 0.72, 0.068, 0.072), (0.33, 0.64, 0.068, 0.065),
            (0.40, 0.44, 0.082, 0.078), (0.43, 0.40, 0.066, 0.062), (0.35, 0.41, 0.062, 0.056),
            # Upper crown (V~0.84..0.93)
            (0.48, 0.88, 0.115, 0.068), (0.58, 0.82, 0.088, 0.062), (0.28, 0.85, 0.092, 0.065),
            # Lower belly right under the wooden doorway (V~0.16..0.28)
            (0.47, 0.21, 0.110, 0.068), (0.55, 0.24, 0.095, 0.062), (0.36, 0.26, 0.082, 0.058),
            # Right side (+X, U~0.64..0.78)
            (0.66, 0.60, 0.088, 0.082), (0.71, 0.56, 0.074, 0.070), (0.68, 0.34, 0.082, 0.068),
            # Back hemisphere (+Y, U~0.04..0.22 and 0.80..0.96) so back/side views are equally lush!
            (0.14, 0.72, 0.095, 0.082), (0.20, 0.68, 0.078, 0.068), (0.12, 0.42, 0.098, 0.078),
            (0.86, 0.74, 0.096, 0.082), (0.82, 0.46, 0.092, 0.076), (0.92, 0.32, 0.088, 0.068),
            (0.05, 0.56, 0.084, 0.074), (0.76, 0.84, 0.088, 0.062),
        ]
        for cu, cv, ru, rv in cloud_clusters:
            du = np.minimum(np.abs(uu - cu), 1.0 - np.abs(uu - cu))
            dv = vv - cv
            # Billowy organic edge perturbation from medium + fine fbm noise
            d = np.sqrt((du / ru) ** 2 + (dv / rv) ** 2) + (nd - 0.5) * 0.42 + (nf - 0.5) * 0.18
            puffs = np.maximum(puffs, np.clip((1.05 - d) * 2.4, 0.0, 1.0))

        # Secondary soft cloud wisps from macro fbm
        wisp = np.clip((0.62 * nm + 0.28 * nd + 0.10 * nf + cloud_bias - 0.58) * 4.2, 0.0, 1.0)
        cloud_w = np.clip(np.maximum(puffs, wisp), 0.0, 1.0)
        cloud_w = cloud_w * cloud_w * (3.0 - 2.0 * cloud_w)

        # Bright sunlit white cloud crowns & gentle cool-slate cumulus undersides!
        shade_t = np.clip(0.42 + 0.58 * (0.65 * nd + 0.35 * nf - 0.25) * 1.9, 0.0, 1.0)
        cloud_col = CLOUD_BASE[None, None, :] * (1.0 - shade_t[:, :, None]) + CLOUD_TOP[None, None, :] * shade_t[:, :, None]

        col = sky * (1.0 - cloud_w[:, :, None]) + cloud_col * cloud_w[:, :, None]
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        # Satin-glossy surreal painted ceramic/enamel sheen matching dreamdoor.jpg!
        rough[y0:y1, x0:x1]  = np.clip(0.24 + 0.10 * cloud_w + 0.05 * (1.0 - nm), 0.18, 0.42)
        metal[y0:y1, x0:x1]  = 0.02
        ao[y0:y1, x0:x1]     = np.clip(0.95 - 0.05 * (1.0 - nd), 0.80, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.03 * nf, 0.0, 1.0)

    def paint_oak_wood(x0, y0, x1, y1, uu, vv):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        grain = 0.5 + 0.5 * np.sin((uu * 42.0 + nm * 4.5 + nd * 1.8) * math.pi)
        t = np.clip(0.45 * grain + 0.35 * nm + 0.20 * nf, 0.0, 1.0)
        col = OAK_LO[None, None, :] * (1.0 - t[:, :, None]) + OAK_HI[None, None, :] * t[:, :, None]
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.60 + 0.18 * (1.0 - grain), 0.46, 0.84)
        metal[y0:y1, x0:x1]  = 0.02
        ao[y0:y1, x0:x1]     = np.clip(0.92 - 0.14 * (1.0 - grain), 0.64, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.10 * grain + 0.05 * nf, 0.0, 1.0)

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "sky_egg":
            paint_cumulus_sky(x0, y0, x1, y1, uu, vv, cloud_bias=-0.04)
            # Darken the recessed interior behind the arched doorway (front -Y is U~0.52, V~[0.24..0.72])
            # so looking inside the open door reveals a deep warm shadowy cavity around the peering eye!
            col = albedo[y0:y1, x0:x1].copy()
            rg  = rough[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            # Map UV back to approximate egg front cavity footprint (center U ~ 0.520, V ~ 0.47)
            du_d = (uu - 0.520) / 0.068
            dv_d = (vv - 0.465) / 0.205
            in_cav = (np.abs(du_d) < 1.05) & (dv_d > -0.95) & (dv_d < 1.02)
            # Smooth arch top trim
            arch_top = np.where(dv_d > 0.25, np.sqrt(du_d ** 2 + ((dv_d - 0.25) / 0.75) ** 2) < 1.02, True)
            cav_mask = in_cav & arch_top
            col[cav_mask] = np.array([0.08, 0.06, 0.06], dtype=np.float32)
            rg[cav_mask]  = 0.92
            ao_[cav_mask] = 0.22
            albedo[y0:y1, x0:x1] = col
            rough[y0:y1, x0:x1]  = rg
            ao[y0:y1, x0:x1]     = ao_

        elif r.role == "sky_limb":
            paint_cumulus_sky(x0, y0, x1, y1, uu, vv, cloud_bias=+0.02)
            # Soft creamy-white cloud glow on the toes/tips of feet (for feet rects)
            if "foot" in r.name:
                col = albedo[y0:y1, x0:x1].copy()
                tip_w = np.clip((0.55 - vv) * 2.2, 0.0, 1.0)
                col = col * (1.0 - 0.65 * tip_w[:, :, None]) + CLOUD_TOP[None, None, :] * (0.65 * tip_w[:, :, None])
                albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

        elif r.role == "sky_drip":
            # Melting glossy white cloud paint dripping smoothly off the blue-and-cloud hands & fingertips!
            paint_cumulus_sky(x0, y0, x1, y1, uu, vv, cloud_bias=+0.06)
            col = albedo[y0:y1, x0:x1].copy()
            rg  = rough[y0:y1, x0:x1].copy()
            # Transition smoothly from sky-blue wrist/knuckles (V~0) into glossy creamy-white melting cloud drips (V->1)!
            nd = n_med[y0:y1, x0:x1]
            drip_w = np.clip((vv - 0.22 + (nd - 0.5) * 0.24) * 2.2, 0.0, 1.0)
            drip_w = drip_w * drip_w * (3.0 - 2.0 * drip_w)
            CREAM_DRIP = np.array([0.96, 0.95, 0.92], dtype=np.float32)
            col = col * (1.0 - drip_w[:, :, None]) + CREAM_DRIP[None, None, :] * drip_w[:, :, None]
            # Glossy wet paint/liquid-cloud specular sheen on the melting drips!
            rg = rg * (1.0 - drip_w) + 0.14 * drip_w
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = np.clip(rg, 0.12, 0.45)

        elif r.role == "oak_door":
            paint_oak_wood(x0, y0, x1, y1, uu, vv)
            col = albedo[y0:y1, x0:x1].copy()
            ht  = height[y0:y1, x0:x1].copy()
            ao_ = ao[y0:y1, x0:x1].copy()
            # Vertical wood plank grooves + recessed classical upper & lower door panels on BOTH front & back faces!
            for u_start, u_span in ((0.02, 0.46), (0.52, 0.46)):
                lu = (uu - u_start) / u_span
                lv = (vv - 0.16) / 0.80
                in_face = (lu >= 0.0) & (lu <= 1.0) & (lv >= 0.0) & (lv <= 1.0)
                # 5 Vertical rustic oak plank seams
                plank_seam = np.zeros_like(uu, dtype=bool)
                for pu in (0.20, 0.40, 0.60, 0.80):
                    plank_seam |= (np.abs(lu - pu) < 0.012) & in_face
                # Recessed molded rectangular lower panel & arched upper panel + middle horizontal lock rail!
                rail_mid = (np.abs(lv - 0.46) < 0.055) & in_face
                frame_border = ((lu < 0.12) | (lu > 0.88) | (lv < 0.09)) & in_face
                groove_box = (
                    (((np.abs(lu - 0.13) < 0.015) | (np.abs(lu - 0.87) < 0.015)) & (lv > 0.09) & (lv < 0.78))
                    | ((np.abs(lv - 0.09) < 0.014) & (lu > 0.12) & (lu < 0.88))
                    | ((np.abs(lv - 0.40) < 0.014) & (lu > 0.12) & (lu < 0.88))
                    | ((np.abs(lv - 0.52) < 0.014) & (lu > 0.12) & (lu < 0.88))
                ) & in_face
                col[plank_seam] *= 0.52
                ao_[plank_seam] *= 0.55
                ht[plank_seam]  -= 0.22
                col[groove_box] *= 0.46
                ao_[groove_box] *= 0.50
                ht[groove_box]  -= 0.26
                col[rail_mid | frame_border] = np.clip(col[rail_mid | frame_border] * 1.08, 0.0, 1.0)
                ht[rail_mid | frame_border] += 0.10
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            ao[y0:y1, x0:x1]     = np.clip(ao_, 0.35, 1.0)
            height[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)

        elif r.role == "oak_wood":
            paint_oak_wood(x0, y0, x1, y1, uu, vv)

        elif r.role == "brass":
            nd = n_med[y0:y1, x0:x1]
            albedo[y0:y1, x0:x1] = np.clip(BRASS_COL[None, None, :] * (0.90 + 0.12 * nd[:, :, None]), 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.18
            metal[y0:y1, x0:x1]  = 0.94
            ao[y0:y1, x0:x1]     = 0.96
            height[y0:y1, x0:x1] = 0.55

        elif r.role == "eye_skin":
            # Warm shadowed realistic human eyelid skin framing the peering eye inside the doorway!
            nm = n_macro[y0:y1, x0:x1]
            nd = n_med[y0:y1, x0:x1]
            SKIN_HI = np.array([0.66, 0.46, 0.36], dtype=np.float32)
            SKIN_LO = np.array([0.36, 0.22, 0.17], dtype=np.float32)
            t = np.clip(0.55 * nm + 0.45 * nd, 0.0, 1.0)
            col = SKIN_LO[None, None, :] * (1.0 - t[:, :, None]) + SKIN_HI[None, None, :] * t[:, :, None]
            # Subtle dark eyelash shadow edge along rim
            lash = np.exp(-((vv - 0.50) / 0.12) ** 2)
            col *= (1.0 - 0.28 * lash[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.62
            metal[y0:y1, x0:x1]  = 0.02
            ao[y0:y1, x0:x1]     = 0.88
            height[y0:y1, x0:x1] = 0.50

        elif r.role == "human_eye":
            # Iconic lifelike cerulean-blue peering human eye centered strictly at (U=0.50, V=0.50) facing -Y!
            nd = n_med[y0:y1, x0:x1]
            nf = n_fine[y0:y1, x0:x1]
            # Warm ivory-white sclera with delicate pinkish outer corner tint & subtle upper lid shadow
            du = (uu - 0.50)
            dv = (vv - 0.50)
            # Account for equirectangular aspect (2:1 lon:lat) so iris is a crisp circle on the eyeball!
            rx_e = du * 2.0
            ry_e = dv
            rad = np.sqrt(rx_e * rx_e + ry_e * ry_e)
            ang = np.arctan2(ry_e, rx_e)

            col = np.full((y1 - y0, x1 - x0, 3), [0.94, 0.92, 0.90], dtype=np.float32)
            # Subtle warm pink scleral shading toward edges
            edge_pink = np.clip((rad - 0.22) * 2.8, 0.0, 1.0)
            col = col * (1.0 - 0.28 * edge_pink[:, :, None]) + np.array([0.76, 0.56, 0.52], dtype=np.float32)[None, None, :] * (0.28 * edge_pink[:, :, None])

            # Rich cerulean-blue radial-fibrous iris + dark limbal ring + deep black pupil + bright catchlight!
            in_limbal = (rad < 0.215) & (rad >= 0.180)
            in_iris   = (rad < 0.180) & (rad >= 0.088)
            in_pupil  = rad < 0.088

            fibers = 0.5 + 0.5 * np.sin(ang * 28.0 + nd * 4.0) * np.cos(rad * 42.0)
            iris_inner = np.array([0.36, 0.72, 0.92], dtype=np.float32)
            iris_outer = np.array([0.10, 0.34, 0.62], dtype=np.float32)
            ir_t = np.clip((rad - 0.088) / 0.092, 0.0, 1.0)
            iris_col = iris_inner[None, None, :] * (1.0 - ir_t[:, :, None]) + iris_outer[None, None, :] * ir_t[:, :, None]
            iris_col = np.clip(iris_col * (0.82 + 0.32 * fibers[:, :, None]), 0.0, 1.0)

            col[in_limbal] = np.array([0.06, 0.14, 0.24], dtype=np.float32)
            col[:, :, 0] = np.where(in_iris, iris_col[:, :, 0], col[:, :, 0])
            col[:, :, 1] = np.where(in_iris, iris_col[:, :, 1], col[:, :, 1])
            col[:, :, 2] = np.where(in_iris, iris_col[:, :, 2], col[:, :, 2])
            col[in_pupil] = np.array([0.02, 0.02, 0.03], dtype=np.float32)

            # Crisp bright sky-window specular catchlight on upper-left of iris/pupil!
            glint1 = np.sqrt((rx_e + 0.065) ** 2 + (ry_e - 0.065) ** 2) < 0.034
            glint2 = np.sqrt((rx_e - 0.055) ** 2 + (ry_e + 0.055) ** 2) < 0.016
            col[glint1 | glint2] = np.array([0.99, 0.99, 1.00], dtype=np.float32)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.06  # wet corneal gloss!
            metal[y0:y1, x0:x1]  = 0.02
            ao[y0:y1, x0:x1]     = 1.0
            height[y0:y1, x0:x1] = 0.50
            # Tiny subtle ambient eye readability lift inside the shadowed doorway cavity!
            em_mask = (rad < 0.32).astype(np.float32) * 0.18
            emiss[y0:y1, x0:x1] = np.clip(col * em_mask[:, :, None], 0.0, 1.0)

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
def setup_studio_scene(res: int = 512, samples: int = 24):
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
    tmp = Path(tempfile.mkdtemp(prefix="dreamdoor_proof_"))
    try:
        scene, cam = setup_studio_scene(res=512, samples=24)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("portrait_3q", Vector((-0.85, -1.95, 0.62)), Vector((0.0, 0.0, 0.50)), 48.0),
            ("front",       Vector((0.00, -2.15, 0.52)),  Vector((0.0, 0.0, 0.50)), 48.0),
            ("side_back",   Vector((+1.45, +1.50, 0.62)), Vector((0.0, 0.0, 0.50)), 48.0),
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

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop): LEFT Original vs RIGHT New!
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
        orig_obj.location = (-0.50, 0.0, 0.55)

        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_obj = [o for o in bpy.context.scene.objects if o not in before and o.type == "MESH"][0]
        new_obj.location = (+0.50, 0.0, 0.55)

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

        # Compose 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
        ref = Image.open(REF_IMG).convert("RGB")
        ref_sq = Image.new("RGB", (512, 512), (128, 128, 128))
        ref.thumbnail((512, 512), Image.Resampling.LANCZOS)
        ref_sq.paste(ref, ((512 - ref.width) // 2, (512 - ref.height) // 2))

        def to_rec709(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        tris = preflight_data.get("triangles", 0)
        red_pct = (1.0 - tris / 4266.0) * 100.0

        cols_color = [
            ("Gallery Reference (dreamdoor.jpg)", ref_sq),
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

        draw.rectangle([0, 0, sheet_w, hdr_h], fill=(20, 20, 24))
        draw.line([(0, hdr_h - 2), (sheet_w, hdr_h - 2)], fill=(64, 152, 232), width=3)
        draw.text(
            (18, 10),
            f"Dreamdoor (dreamdoor, Gallery #123, Afterlight) — {tris:,} tris ({-red_pct:+.1f}%) · 1 OPAQUE PBR · 4×1K",
            fill=(242, 244, 248), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(168, 174, 184), font=f_sub,
        )

        row_info = [
            (0, "COLOR", (46, 134, 218)),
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
                    by = ry + sub_h + tile_h - 32
                    draw.rectangle([cx + 44, by, cx + 214, by + 24], fill=(22, 22, 26), outline=(64, 152, 232), width=2)
                    draw.text((cx + 54, by + 4), "LEFT: Original (4,266t)" if row_i == 0 else "LEFT: Original (Luma)", fill=(240, 240, 240), font=f_tag)
                    draw.rectangle([cx + 288, by, cx + 464, by + 24], fill=(22, 22, 26), outline=(64, 152, 232), width=2)
                    draw.text((cx + 298, by + 4), f"RIGHT: New ({tris:,}t)" if row_i == 0 else "RIGHT: New (Luma)", fill=(240, 240, 240), font=f_tag)

        PROOF_PATH.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(PROOF_PATH, format="PNG")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print("[1/6] Building Dreamdoor surreal sky-egg, oak doorway & peering eye mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_dreamdoor_mesh()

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
    orig_tris = 4266
    new_tris = pf_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Dreamdoor",
        "gallery_source": "#123",
        "department": "Afterlight",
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
        "comparison_vs_attic_glb": {
            "original_triangles": orig_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct": round((1.0 - new_tris / orig_tris) * 100.0, 2),
            "original_dims_blender_xyz": [0.7089, 0.5602, 1.0],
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
