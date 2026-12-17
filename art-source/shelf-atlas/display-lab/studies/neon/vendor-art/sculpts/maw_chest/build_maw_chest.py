#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Maw Chest (maw_chest / Trunkle, Gallery #31, Puzzle Palace)
"A glowing purple interior makes the brass latches look like teeth"

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for maw_chest:
  - Target budget: ~2,200-3,800 tris (aiming ~2,550-2,750 tris vs 4,079 packed collectibles.glb tris)
  - 1 OPAQUE PBR material (M_MawChest), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "maw_chest"
  - Exact extras: {"model": "maw_chest", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to maw_chest.jpg & collectibles.glb footprint (~1.00 x 0.74 x 0.84):
      1. Thick-walled hollow tapered crimson-burgundy timber chest base + thick-walled hollow
         barrel-vault domed lid hinged open ~28 deg along back (+Y) edge
      2. Vivid luminous violet-purple glowing maw interior (recessed inner walls, floor, & domed
         ceiling with deep royal-indigo throat depth + glowing magenta-violet rim emissive)
      3. Weathered riveted antique metallic brass rim bands, vertical corner straps, 5 arching
         barrel-vault straps, heavy rear brass hinges, and 4 chunky grounded brass-shod wooden feet
      4. 15 bold faceted tooth-like pointed brass latch-clasps (7 lower jaw + 8 upper jaw fangs)
         framing the glowing purple mouth
      5. 2 huge iconic riveted circular brass porthole eyes mounted prominently on the steep front
         brow of the lid, staring straight forward with blazing magenta -> orange -> hot gold-white cores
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/maw_chest"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/maw_chest.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "maw_chest"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_MawChest"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_COLLECTIBLES_TRIS = 4079
ORIG_COLLECTIBLES_DIMS = [1.0, 0.7445, 0.8449]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocator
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


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def _sub_rect_uvs(rect: AtlasRect, col: int, row: int, cols: int, rows: int,
                  pad: float = 0.015) -> tuple[float, float, float, float]:
    cw = 1.0 / cols
    ch = 1.0 / rows
    u0 = col * cw + pad * cw
    u1 = (col + 1) * cw - pad * cw
    v0 = 1.0 - (row + 1) * ch + pad * ch
    v1 = 1.0 - row * ch - pad * ch
    return u0, v0, u1, v1


# ---------------------------------------------------------------------------
# Barrel-Vault Arch Profile Helper (Steeper front brow so eyes face forward!)
# ---------------------------------------------------------------------------
def barrel_arch_yz(frac: float, ry: float, rz: float) -> tuple[float, float]:
    """
    frac in [0.0 (back hinge +ry, 0), 1.0 (front lip -ry, 0)].
    Shouldered chest vault: fuller front & back shoulders matching maw_chest.jpg!
    """
    ang = math.pi * frac
    cy = math.cos(ang)
    sz = math.sin(ang)
    # Fuller squared-shoulder barrel chest profile so front brow stands tall for the porthole eyes!
    y = ry * (cy * (1.0 + 0.16 * (sz ** 2)))
    z = rz * (sz ** 0.64)
    return y, z


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Primitives (Zero Opposing Normals, Zero UV Overlap)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell_global_uv(self, name: str, role: str, local_verts: list[Vector],
                             local_tris: list[tuple[int, int, int]],
                             global_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                             smooth_flags: list[bool] | bool = True, rect_meta=None):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            global_uvs = [(ua, uc, ub) for (ua, ub, uc) in global_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, global_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((ua, ub, uc))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": rect_meta or [],
        })

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        guvs = [
            (rect.map_uv(ua[0], ua[1]), rect.map_uv(ub[0], ub[1]), rect.map_uv(uc[0], uc[1]))
            for (ua, ub, uc) in local_uvs
        ]
        self._add_shell_global_uv(
            name, role, local_verts, local_tris, guvs, smooth_flags=smooth_flags,
            rect_meta=[round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        )

    def add_box(self, name: str, role: str, corners8: list[Vector], rect: AtlasRect):
        verts = [Vector(c) for c in corners8]
        quads = [
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
            (4, 5, 6, 7),
            (3, 2, 1, 0),
        ]
        tris, uvs = [], []
        for qi, (a, b, c, d) in enumerate(quads):
            col, row = qi % 3, qi // 3
            u0, v0, u1, v1 = _sub_rect_uvs(rect, col, row, 3, 2, pad=0.05)
            tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_rect_bar(self, name: str, role: str, center, size_xyz, rect: AtlasRect, xform_fn=None):
        cx, cy, cz = center
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        pts = [
            Vector((cx - hx, cy - hy, cz - hz)),
            Vector((cx + hx, cy - hy, cz - hz)),
            Vector((cx + hx, cy + hy, cz - hz)),
            Vector((cx - hx, cy + hy, cz - hz)),
            Vector((cx - hx, cy - hy, cz + hz)),
            Vector((cx + hx, cy - hy, cz + hz)),
            Vector((cx + hx, cy + hy, cz + hz)),
            Vector((cx - hx, cy + hy, cz + hz)),
        ]
        if xform_fn is not None:
            pts = [xform_fn(p) for p in pts]
        self.add_box(name, role, pts, rect)

    def add_hollow_box(self, name: str, outer_bot_xy, outer_top_xy, z_bot: float, z_top: float,
                       wall_t: float, floor_t: float, rect_outer: AtlasRect, rect_inner: AtlasRect):
        bx, by = outer_bot_xy
        tx, ty = outer_top_xy
        ix_t, iy_t = tx - wall_t, ty - wall_t
        ix_b, iy_b = bx - wall_t, by - wall_t
        z_fl = z_bot + floor_t

        verts = [
            Vector((-bx, -by, z_bot)), Vector((+bx, -by, z_bot)),
            Vector((+bx, +by, z_bot)), Vector((-bx, +by, z_bot)),
            Vector((-tx, -ty, z_top)), Vector((+tx, -ty, z_top)),
            Vector((+tx, +ty, z_top)), Vector((-tx, +ty, z_top)),
            Vector((-ix_t, -iy_t, z_top)), Vector((+ix_t, -iy_t, z_top)),
            Vector((+ix_t, +iy_t, z_top)), Vector((-ix_t, +iy_t, z_top)),
            Vector((-ix_b, -iy_b, z_fl)), Vector((+ix_b, -iy_b, z_fl)),
            Vector((+ix_b, +iy_b, z_fl)), Vector((-ix_b, +iy_b, z_fl)),
        ]

        outer_quads = [
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
            (3, 2, 1, 0),
            (4, 5, 9, 8),
            (5, 6, 10, 9),
            (6, 7, 11, 10),
            (7, 4, 8, 11),
        ]
        inner_quads = [
            (9, 8, 12, 13),
            (10, 9, 13, 14),
            (11, 10, 14, 15),
            (8, 11, 15, 12),
            (12, 13, 14, 15),
        ]

        tris, guvs = [], []
        for qi, (a, b, c, d) in enumerate(outer_quads):
            col, row = qi % 3, qi // 3
            u0, v0, u1, v1 = _sub_rect_uvs(rect_outer, col, row, 3, 3, pad=0.04)
            p00 = rect_outer.map_uv(u0, v0); p10 = rect_outer.map_uv(u1, v0)
            p11 = rect_outer.map_uv(u1, v1); p01 = rect_outer.map_uv(u0, v1)
            tris.append((a, b, c)); guvs.append((p00, p10, p11))
            tris.append((a, c, d)); guvs.append((p00, p11, p01))

        for qi, (a, b, c, d) in enumerate(inner_quads):
            col, row = qi % 3, qi // 3
            u0, v0, u1, v1 = _sub_rect_uvs(rect_inner, col, row, 3, 2, pad=0.04)
            p00 = rect_inner.map_uv(u0, v0); p10 = rect_inner.map_uv(u1, v0)
            p11 = rect_inner.map_uv(u1, v1); p01 = rect_inner.map_uv(u0, v1)
            tris.append((a, b, c)); guvs.append((p00, p10, p11))
            tris.append((a, c, d)); guvs.append((p00, p11, p01))

        self._add_shell_global_uv(
            name, "chest_base", verts, tris, guvs, smooth_flags=False,
            rect_meta=[round(rect_outer.u0, 4), round(rect_outer.v0, 4), round(rect_outer.u1, 4), round(rect_outer.v1, 4)],
        )

    def add_hollow_barrel_lid(self, name: str, hx: float, hy: float, arch_h: float, wall_t: float,
                              n_arc: int, xform_fn, rect_outer: AtlasRect, rect_inner: AtlasRect):
        N = n_arc + 1
        ol_idx, or_idx, il_idx, ir_idx = [], [], [], []
        verts = []

        for i in range(N):
            frac = i / n_arc
            yo, zo = barrel_arch_yz(frac, hy, arch_h)
            yi, zi = barrel_arch_yz(frac, hy - wall_t, arch_h - wall_t)
            ol_idx.append(len(verts)); verts.append(xform_fn(Vector((-hx, yo, zo))))
            or_idx.append(len(verts)); verts.append(xform_fn(Vector((+hx, yo, zo))))
            il_idx.append(len(verts)); verts.append(xform_fn(Vector((-(hx - wall_t), yi, zi))))
            ir_idx.append(len(verts)); verts.append(xform_fn(Vector((+(hx - wall_t), yi, zi))))

        m_ol = len(verts); verts.append(xform_fn(Vector((-hx, 0.0, 0.0))))
        m_or = len(verts); verts.append(xform_fn(Vector((+hx, 0.0, 0.0))))
        m_il = len(verts); verts.append(xform_fn(Vector((-(hx - wall_t), 0.0, 0.0))))
        m_ir = len(verts); verts.append(xform_fn(Vector((+(hx - wall_t), 0.0, 0.0))))

        tris, guvs = [], []

        def emit_tri(a, b, c, rect, u0, v0, u1, v1, u2, v2):
            tris.append((a, b, c))
            guvs.append((rect.map_uv(u0, v0), rect.map_uv(u1, v1), rect.map_uv(u2, v2)))

        def emit_quad(a, b, c, d, rect, u0, v0, u1, v1):
            emit_tri(a, b, c, rect, u0, v0, u1, v0, u1, v1)
            emit_tri(a, c, d, rect, u0, v0, u1, v1, u0, v1)

        for i in range(n_arc):
            va = 0.48 + 0.50 * (i / n_arc)
            vb = 0.48 + 0.50 * ((i + 1) / n_arc)
            emit_quad(ol_idx[i], ol_idx[i + 1], or_idx[i + 1], or_idx[i], rect_outer, 0.02, va, 0.98, vb)

        for i in range(n_arc):
            ang0 = math.pi * (i / n_arc)
            ang1 = math.pi * ((i + 1) / n_arc)
            cx_l, cy_l, rx_l, ry_l = 0.24, 0.16, 0.19, 0.25
            lu0, lv0 = cx_l + rx_l * math.cos(ang0), cy_l + ry_l * math.sin(ang0)
            lu1, lv1 = cx_l + rx_l * math.cos(ang1), cy_l + ry_l * math.sin(ang1)
            emit_tri(m_ol, ol_idx[i + 1], ol_idx[i], rect_outer, cx_l, cy_l, lu1, lv1, lu0, lv0)

            cx_r, cy_r, rx_r, ry_r = 0.74, 0.16, 0.19, 0.25
            ru0, rv0 = cx_r + rx_r * math.cos(ang0), cy_r + ry_r * math.sin(ang0)
            ru1, rv1 = cx_r + rx_r * math.cos(ang1), cy_r + ry_r * math.sin(ang1)
            emit_tri(m_or, or_idx[i], or_idx[i + 1], rect_outer, cx_r, cy_r, ru0, rv0, ru1, rv1)

        rim_quads = [
            (ol_idx[n_arc], il_idx[n_arc], ir_idx[n_arc], or_idx[n_arc]),
            (or_idx[0], ir_idx[0], il_idx[0], ol_idx[0]),
            (ol_idx[0], il_idx[0], m_il, m_ol),
            (m_ol, m_il, il_idx[n_arc], ol_idx[n_arc]),
            (or_idx[n_arc], ir_idx[n_arc], m_ir, m_or),
            (m_or, m_ir, ir_idx[0], or_idx[0]),
        ]
        for qi, (a, b, c, d) in enumerate(rim_quads):
            u0 = 0.02 + qi * 0.16 + 0.006
            u1 = 0.02 + (qi + 1) * 0.16 - 0.006
            emit_quad(a, b, c, d, rect_outer, u0, 0.02, u1, 0.11)

        for i in range(n_arc):
            va = 0.44 + 0.54 * (i / n_arc)
            vb = 0.44 + 0.54 * ((i + 1) / n_arc)
            emit_quad(il_idx[i], ir_idx[i], ir_idx[i + 1], il_idx[i + 1], rect_inner, 0.02, va, 0.98, vb)

        for i in range(n_arc):
            ang0 = math.pi * (i / n_arc)
            ang1 = math.pi * ((i + 1) / n_arc)
            cx_l, cy_l, rx_l, ry_l = 0.24, 0.04, 0.20, 0.34
            lu0, lv0 = cx_l + rx_l * math.cos(ang0), cy_l + ry_l * math.sin(ang0)
            lu1, lv1 = cx_l + rx_l * math.cos(ang1), cy_l + ry_l * math.sin(ang1)
            emit_tri(m_il, il_idx[i], il_idx[i + 1], rect_inner, cx_l, cy_l, lu0, lv0, lu1, lv1)

            cx_r, cy_r, rx_r, ry_r = 0.74, 0.04, 0.20, 0.34
            ru0, rv0 = cx_r + rx_r * math.cos(ang0), cy_r + ry_r * math.sin(ang0)
            ru1, rv1 = cx_r + rx_r * math.cos(ang1), cy_r + ry_r * math.sin(ang1)
            emit_tri(m_ir, ir_idx[i + 1], ir_idx[i], rect_inner, cx_r, cy_r, ru1, rv1, ru0, rv0)

        self._add_shell_global_uv(
            name, "chest_lid", verts, tris, guvs, smooth_flags=False,
            rect_meta=[round(rect_outer.u0, 4), round(rect_outer.v0, 4), round(rect_outer.u1, 4), round(rect_outer.v1, 4)],
        )

    def add_arch_strap(self, name: str, role: str, x_ctr: float, half_w: float,
                       hy_in: float, arch_h_in: float, thick: float, n_arc: int,
                       xform_fn, rect: AtlasRect):
        N = n_arc + 1
        verts, rings = [], []
        for i in range(N):
            frac = i / n_arc
            y0, z0 = barrel_arch_yz(frac, hy_in, arch_h_in)
            y1, z1 = barrel_arch_yz(frac, hy_in + thick, arch_h_in + thick)
            r = [len(verts), len(verts) + 1, len(verts) + 2, len(verts) + 3]
            verts.extend([
                xform_fn(Vector((x_ctr - half_w, y0, z0))),
                xform_fn(Vector((x_ctr - half_w, y1, z1))),
                xform_fn(Vector((x_ctr + half_w, y1, z1))),
                xform_fn(Vector((x_ctr + half_w, y0, z0))),
            ])
            rings.append(r)

        tris, uvs = [], []
        for i in range(n_arc):
            va = 0.02 + 0.96 * (i / n_arc)
            vb = 0.02 + 0.96 * ((i + 1) / n_arc)
            ra, rb = rings[i], rings[i + 1]
            for s in range(4):
                sn = (s + 1) % 4
                ua = 0.02 + s * 0.21 + 0.005
                ub = 0.02 + (s + 1) * 0.21 - 0.005
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((ua, va), (ua, vb), (ub, vb)))
                tris.append((a0, b1, a1)); uvs.append(((ua, va), (ub, vb), (ub, va)))

        r0, r1 = rings[0], rings[-1]
        tris.append((r0[0], r0[1], r0[2])); uvs.append(((0.89, 0.04), (0.98, 0.04), (0.98, 0.46)))
        tris.append((r0[0], r0[2], r0[3])); uvs.append(((0.89, 0.04), (0.98, 0.46), (0.89, 0.46)))
        tris.append((r1[0], r1[2], r1[1])); uvs.append(((0.89, 0.54), (0.98, 0.96), (0.98, 0.54)))
        tris.append((r1[0], r1[3], r1[2])); uvs.append(((0.89, 0.54), (0.89, 0.96), (0.98, 0.96)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_brass_tooth(self, name: str, role: str, base_center: Vector, right_dir: Vector,
                        out_dir: Vector, tip_dir: Vector, width: float, depth: float,
                        plate_h: float, fang_h: float, rect: AtlasRect):
        r = right_dir.normalized()
        o = out_dir.normalized()
        t = tip_dir.normalized()
        hw, hd = width * 0.5, depth * 0.5

        v0 = base_center - r * hw - o * hd
        v1 = base_center + r * hw - o * hd
        v2 = base_center + r * hw + o * hd
        v3 = base_center - r * hw + o * hd

        sh_c = base_center + t * plate_h
        v4 = sh_c - r * (hw * 0.92) - o * (hd * 0.85)
        v5 = sh_c + r * (hw * 0.92) - o * (hd * 0.85)
        v6 = sh_c + r * (hw * 0.92) + o * (hd * 0.85)
        v7 = sh_c - r * (hw * 0.92) + o * (hd * 0.85)

        apex = base_center + t * (plate_h + fang_h) + o * (hd * 0.16)

        verts = [v0, v1, v2, v3, v4, v5, v6, v7, apex]
        quads = [
            (3, 2, 6, 7),
            (0, 3, 7, 4),
            (2, 1, 5, 6),
            (1, 0, 4, 5),
            (0, 1, 2, 3),
        ]
        tip_tris = [
            (7, 6, 8),
            (4, 7, 8),
            (6, 5, 8),
            (5, 4, 8),
        ]

        tris, uvs = [], []
        for qi, (a, b, c, d) in enumerate(quads):
            u0 = 0.02 + qi * 0.192 + 0.008
            u1 = 0.02 + (qi + 1) * 0.192 - 0.008
            tris.append((a, b, c)); uvs.append(((u0, 0.03), (u1, 0.03), (u1, 0.47)))
            tris.append((a, c, d)); uvs.append(((u0, 0.03), (u1, 0.47), (u0, 0.47)))

        for ti, (a, b, c) in enumerate(tip_tris):
            u0 = 0.02 + ti * 0.24 + 0.01
            u1 = 0.02 + (ti + 1) * 0.24 - 0.01
            um = 0.5 * (u0 + u1)
            tris.append((a, b, c)); uvs.append(((u0, 0.53), (u1, 0.53), (um, 0.97)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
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
            row_a, row_b = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = row_a[s], row_a[sn], row_b[s], row_b[sn]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_cylinder_capped(self, name: str, role: str, p0: Vector, p1: Vector,
                            radius: float, segs: int, rect: AtlasRect):
        d = p1 - p0
        axis = d.normalized()
        ref = Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((1, 0, 0))
        u_ax = (ref - axis * ref.dot(axis)).normalized()
        v_ax = axis.cross(u_ax).normalized()

        verts = [p0 - axis * (radius * 0.45), p1 + axis * (radius * 0.45)]
        r0, r1 = [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            rad_v = (u_ax * math.cos(th) + v_ax * math.sin(th)) * radius
            r0.append(len(verts)); verts.append(p0 + rad_v)
            r1.append(len(verts)); verts.append(p1 + rad_v)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, r0[sn], r0[s])); uvs.append(((um, 0.02), (u1, 0.22), (u0, 0.22)))
            tris.append((r0[s], r0[sn], r1[sn])); uvs.append(((u0, 0.22), (u1, 0.22), (u1, 0.78)))
            tris.append((r0[s], r1[sn], r1[s])); uvs.append(((u0, 0.22), (u1, 0.78), (u0, 0.78)))
            tris.append((r1[s], r1[sn], 1)); uvs.append(((u0, 0.78), (u1, 0.78), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Maw Chest (Trunkle) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_maw_chest_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Strictly Non-Overlapping Zones inside [0.008, 0.992]^2)
    # =========================================================================
    r_base_wood = reg(AtlasRect("base_wood", "wood_crimson", 0.010, 0.715, 0.495, 0.990))
    r_lid_wood = reg(AtlasRect("lid_wood", "wood_crimson", 0.010, 0.440, 0.495, 0.705))
    leg_wood_rects = build_grid_rects("leg_wood", "wood_crimson", 4, cols=4, rows=1,
                                      u0=0.010, v0=0.330, u1=0.495, v1=0.430, pad=0.004)
    atlas.extend(leg_wood_rects)

    r_maw_base = reg(AtlasRect("maw_base", "maw_purple", 0.510, 0.725, 0.990, 0.990))
    r_maw_lid = reg(AtlasRect("maw_lid", "maw_purple", 0.510, 0.460, 0.990, 0.715))
    r_eye_l = reg(AtlasRect("eye_left", "fiery_eye", 0.510, 0.255, 0.742, 0.450))
    r_eye_r = reg(AtlasRect("eye_right", "fiery_eye", 0.755, 0.255, 0.990, 0.450))

    tooth_rects = build_grid_rects("brass_tooth", "brass_tooth", 15, cols=5, rows=3,
                                   u0=0.010, v0=0.010, u1=0.495, v1=0.318, pad=0.003)
    atlas.extend(tooth_rects)

    # 49 brass hardware shells -> 7 x 7 grid
    brass_rects = build_grid_rects("brass_hw", "brass", 49, cols=7, rows=7,
                                   u0=0.510, v0=0.010, u1=0.990, v1=0.245, pad=0.0025)
    atlas.extend(brass_rects)
    b_idx = 0

    def next_brass():
        nonlocal b_idx
        r = brass_rects[b_idx]
        b_idx += 1
        return r

    # =========================================================================
    # DIMENSIONS (Matching maw_chest.jpg & collectibles.glb ~1.00 x 0.74 x 0.84!)
    # =========================================================================
    Z_BOT = 0.115
    Z_TOP = 0.395
    BX, BY = 0.388, 0.245   # tapered lower base
    TX, TY = 0.440, 0.290   # wide chest lip
    WALL_T = 0.052
    FLOOR_T = 0.052

    # =========================================================================
    # 1. THICK-WALLED HOLLOW LOWER CHEST BOX
    # =========================================================================
    mb.add_hollow_box(
        "chest_base",
        outer_bot_xy=(BX, BY), outer_top_xy=(TX, TY),
        z_bot=Z_BOT, z_top=Z_TOP, wall_t=WALL_T, floor_t=FLOOR_T,
        rect_outer=r_base_wood, rect_inner=r_maw_base,
    )

    # =========================================================================
    # 2. LOWER BRASS RIM BANDS + 4 CORNER STRAPS + 4 STUBBY CHUNKY BRASS-SHOD FEET
    # =========================================================================
    rim_h = 0.052
    rim_z = Z_TOP - rim_h * 0.45
    rim_t = 0.026
    mb.add_rect_bar("base_rim_front", "brass", (0.0, -TY - 0.004, rim_z), (TX * 2.0 + 0.036, rim_t, rim_h), next_brass())
    mb.add_rect_bar("base_rim_back",  "brass", (0.0, +TY + 0.004, rim_z), (TX * 2.0 + 0.036, rim_t, rim_h), next_brass())
    mb.add_rect_bar("base_rim_left",  "brass", (-TX - 0.004, 0.0, rim_z), (rim_t, TY * 2.0 + 0.036, rim_h), next_brass())
    mb.add_rect_bar("base_rim_right", "brass", (+TX + 0.004, 0.0, rim_z), (rim_t, TY * 2.0 + 0.036, rim_h), next_brass())

    cw = 0.048
    for ci, (sx, sy) in enumerate(((-1, -1), (+1, -1), (+1, +1), (-1, +1))):
        b_out = Vector((sx * (BX + 0.013), sy * (BY + 0.013), Z_BOT - 0.004))
        t_out = Vector((sx * (TX + 0.013), sy * (TY + 0.013), Z_TOP + 0.002))
        b_in = Vector((sx * (BX - cw), sy * (BY - cw), Z_BOT - 0.004))
        t_in = Vector((sx * (TX - cw), sy * (TY - cw), Z_TOP + 0.002))
        bx0, bx1 = sorted([b_in.x, b_out.x])
        by0, by1 = sorted([b_in.y, b_out.y])
        tx0, tx1 = sorted([t_in.x, t_out.x])
        ty0, ty1 = sorted([t_in.y, t_out.y])
        corners = [
            Vector((bx0, by0, b_out.z)), Vector((bx1, by0, b_out.z)),
            Vector((bx1, by1, b_out.z)), Vector((bx0, by1, b_out.z)),
            Vector((tx0, ty0, t_out.z)), Vector((tx1, ty0, t_out.z)),
            Vector((tx1, ty1, t_out.z)), Vector((tx0, ty1, t_out.z)),
        ]
        mb.add_box(f"corner_strap_{ci}", "brass", corners, next_brass())

    # 4 Stout Stubby Chunky Legs + Riveted Brass Boots (compact & weighted like maw_chest.jpg!)
    for fi, (sx, sy) in enumerate(((-1, -1), (+1, -1), (+1, +1), (-1, +1))):
        top_c = Vector((sx * (BX - 0.022), sy * (BY - 0.018), Z_BOT + 0.045))
        bot_c = Vector((sx * (BX + 0.034), sy * (BY + 0.028), 0.046))
        hw_t, hd_t = 0.056, 0.052
        hw_b, hd_b = 0.052, 0.048
        leg_corners = [
            Vector((bot_c.x - hw_b, bot_c.y - hd_b, bot_c.z)),
            Vector((bot_c.x + hw_b, bot_c.y - hd_b, bot_c.z)),
            Vector((bot_c.x + hw_b, bot_c.y + hd_b, bot_c.z)),
            Vector((bot_c.x - hw_b, bot_c.y + hd_b, bot_c.z)),
            Vector((top_c.x - hw_t, top_c.y - hd_t, top_c.z)),
            Vector((top_c.x + hw_t, top_c.y - hd_t, top_c.z)),
            Vector((top_c.x + hw_t, top_c.y + hd_t, top_c.z)),
            Vector((top_c.x - hw_t, top_c.y + hd_t, top_c.z)),
        ]
        mb.add_box(f"leg_wood_{fi}", "wood_crimson", leg_corners, leg_wood_rects[fi])

        boot_c = Vector((bot_c.x + sx * 0.004, bot_c.y + sy * 0.004, 0.028))
        mb.add_rect_bar(f"leg_boot_{fi}", "brass", boot_c, (0.120, 0.114, 0.056), next_brass())

    # =========================================================================
    # 3. HINGED BARREL-VAULT HOLLOW LID (Open ~28 deg — Steeper Brow for Forward Eyes!)
    # =========================================================================
    HINGE_Y = TY + 0.004
    HINGE_Z = Z_TOP + 0.008
    LID_OPEN_RAD = math.radians(-28.0)
    R_lid = Euler((LID_OPEN_RAD, 0.0, 0.0), 'XYZ').to_matrix()
    hinge_pivot = Vector((0.0, HINGE_Y, HINGE_Z))

    def lid_xform(p_local: Vector) -> Vector:
        p_rel = p_local - Vector((0.0, TY, 0.0))
        return hinge_pivot + (R_lid @ p_rel)

    ARCH_H = 0.315
    N_ARC = 12
    mb.add_hollow_barrel_lid(
        "chest_lid",
        hx=TX, hy=TY, arch_h=ARCH_H, wall_t=WALL_T, n_arc=N_ARC,
        xform_fn=lid_xform, rect_outer=r_lid_wood, rect_inner=r_maw_lid,
    )

    lrim_h = 0.048
    lrim_z = lrim_h * 0.44
    mb.add_rect_bar("lid_rim_front", "brass", (0.0, -TY - 0.004, lrim_z), (TX * 2.0 + 0.036, rim_t, lrim_h), next_brass(), xform_fn=lid_xform)
    mb.add_rect_bar("lid_rim_back",  "brass", (0.0, +TY + 0.004, lrim_z), (TX * 2.0 + 0.036, rim_t, lrim_h), next_brass(), xform_fn=lid_xform)
    mb.add_rect_bar("lid_rim_left",  "brass", (-TX - 0.004, 0.0, lrim_z), (rim_t, TY * 2.0 + 0.036, lrim_h), next_brass(), xform_fn=lid_xform)
    mb.add_rect_bar("lid_rim_right", "brass", (+TX + 0.004, 0.0, lrim_z), (rim_t, TY * 2.0 + 0.036, lrim_h), next_brass(), xform_fn=lid_xform)

    strap_specs = [
        ("lid_strap_end_l", -TX + 0.015, 0.024),
        ("lid_strap_mid_l", -0.292,      0.027),
        ("lid_strap_ctr",    0.000,      0.028),
        ("lid_strap_mid_r", +0.292,      0.027),
        ("lid_strap_end_r", +TX - 0.015, 0.024),
    ]
    for s_name, sx_pos, shw in strap_specs:
        mb.add_arch_strap(
            s_name, "brass", x_ctr=sx_pos, half_w=shw,
            hy_in=TY - 0.008, arch_h_in=ARCH_H - 0.008, thick=0.026,
            n_arc=N_ARC, xform_fn=lid_xform, rect=next_brass(),
        )

    # =========================================================================
    # 4. HEAVY REAR BRASS HINGES (1 Connected Contact Assembly!)
    # =========================================================================
    for hi, hx_pos in enumerate((-0.292, +0.292)):
        p0 = Vector((hx_pos - 0.050, HINGE_Y + 0.006, HINGE_Z))
        p1 = Vector((hx_pos + 0.050, HINGE_Y + 0.006, HINGE_Z))
        mb.add_cylinder_capped(f"hinge_barrel_{hi}", "brass", p0, p1, radius=0.024, segs=10, rect=next_brass())
        mb.add_rect_bar(f"hinge_plate_lo_{hi}", "brass", (hx_pos, TY + 0.008, Z_TOP - 0.050), (0.072, 0.028, 0.102), next_brass())
        mb.add_rect_bar(f"hinge_plate_hi_{hi}", "brass", (hx_pos, TY + 0.006, 0.050), (0.072, 0.028, 0.102), next_brass(), xform_fn=lid_xform)

    # =========================================================================
    # 5. 15 BOLD CHUNKY TOOTH-LIKE BRASS LATCH-CLASPS (7 Lower + 8 Upper Fangs!)
    # =========================================================================
    t_idx = 0
    lower_front_xs = [-0.320, -0.160, 0.000, +0.160, +0.320]
    for xi, x_pos in enumerate(lower_front_xs):
        fang_h = 0.088 if xi in (1, 3) else 0.078
        mb.add_brass_tooth(
            f"tooth_lo_f_{xi}", "brass_tooth",
            base_center=Vector((x_pos, -TY - 0.004, Z_TOP - 0.050)),
            right_dir=Vector((1, 0, 0)), out_dir=Vector((0, -1, 0)), tip_dir=Vector((0, 0, 1)),
            width=0.068, depth=0.038, plate_h=0.052, fang_h=fang_h, rect=tooth_rects[t_idx],
        )
        t_idx += 1

    for si, sgn in enumerate((-1.0, +1.0)):
        mb.add_brass_tooth(
            f"tooth_lo_s_{si}", "brass_tooth",
            base_center=Vector((sgn * (TX + 0.004), -0.145, Z_TOP - 0.050)),
            right_dir=Vector((0, sgn, 0)), out_dir=Vector((sgn, 0, 0)), tip_dir=Vector((0, 0, 1)),
            width=0.064, depth=0.034, plate_h=0.050, fang_h=0.074, rect=tooth_rects[t_idx],
        )
        t_idx += 1

    upper_front_xs = [-0.375, -0.232, -0.078, +0.078, +0.232, +0.375]
    lid_right = R_lid @ Vector((1, 0, 0))
    lid_out = R_lid @ Vector((0, -1, 0))
    lid_down = R_lid @ Vector((0, 0, -1))
    for xi, x_pos in enumerate(upper_front_xs):
        fang_h = 0.090 if xi in (1, 4) else 0.078
        base_w = lid_xform(Vector((x_pos, -TY - 0.004, 0.044)))
        mb.add_brass_tooth(
            f"tooth_hi_f_{xi}", "brass_tooth",
            base_center=base_w,
            right_dir=lid_right, out_dir=lid_out, tip_dir=lid_down,
            width=0.066, depth=0.038, plate_h=0.046, fang_h=fang_h, rect=tooth_rects[t_idx],
        )
        t_idx += 1

    for si, sgn in enumerate((-1.0, +1.0)):
        base_w = lid_xform(Vector((sgn * (TX + 0.004), -0.170, 0.044)))
        mb.add_brass_tooth(
            f"tooth_hi_s_{si}", "brass_tooth",
            base_center=base_w,
            right_dir=R_lid @ Vector((0, sgn, 0)),
            out_dir=R_lid @ Vector((sgn, 0, 0)),
            tip_dir=lid_down,
            width=0.062, depth=0.034, plate_h=0.044, fang_h=0.072, rect=tooth_rects[t_idx],
        )
        t_idx += 1

    assert t_idx == 15, f"Expected 15 brass teeth, built {t_idx}"

    # =========================================================================
    # 6. 2 HUGE FORWARD-GAZING RIVETED BRASS PORTHOLE EYES ON FRONT BROW OF LID!
    # =========================================================================
    # Placed lower on the steep front shoulder of the barrel arch (frac = 0.895 -> steep front brow!)
    # so even with the lid hinged open 28 deg, the eyes stare directly forward (-Y, slightly +Z) at the viewer!
    eye_frac = 0.895
    ey_loc, ez_loc = barrel_arch_yz(eye_frac, TY, ARCH_H)
    ey_p, ez_p = barrel_arch_yz(eye_frac + 0.015, TY, ARCH_H)
    tang_loc = Vector((0.0, ey_p - ey_loc, ez_p - ez_loc)).normalized()
    nrm_loc = Vector((0.0, tang_loc.z, -tang_loc.y)).normalized()
    if nrm_loc.y > 0:
        nrm_loc = -nrm_loc

    # Blend normal slightly forward (-Y) so the porthole eyes lock right onto the shopper's eye-line!
    nrm_world_raw = (R_lid @ nrm_loc).normalized()
    nrm_world = (nrm_world_raw * 0.65 + Vector((0.0, -0.96, 0.28)) * 0.35).normalized()

    q_eye_sphere = Vector((0, -1, 0)).rotation_difference(nrm_world)
    q_eye_torus = Vector((0, 0, 1)).rotation_difference(nrm_world)

    for side, x_eye, r_eye in (("l", -0.146, r_eye_l), ("r", +0.146, r_eye_r)):
        # Slightly raised onto brow slope so bezel seats cleanly into the wood vault without clipping the front lip
        eye_ctr_w = lid_xform(Vector((x_eye, ey_loc, ez_loc + 0.022))) + nrm_world * 0.008

        mb.add_torus(
            f"eye_bezel_{side}", "brass", eye_ctr_w,
            major_r=0.104, minor_r=0.021, segs_u=16, segs_v=6,
            rect=next_brass(), rot_euler=q_eye_torus.to_euler(), scale_xyz=(1.0, 1.0, 1.15),
        )

        # 4 Cardinal Brass Bolt Rivets on each eye bezel (smooth 5x3 studs)
        R_bez = q_eye_torus.to_matrix()
        for ri, deg in enumerate((0.0, 90.0, 180.0, 270.0)):
            rad = math.radians(deg)
            bolt_off = R_bez @ Vector((math.cos(rad) * 0.106, math.sin(rad) * 0.106, 0.018))
            mb.add_sphere(f"eye_rivet_{side}_{ri}", "brass", eye_ctr_w + bolt_off,
                          0.0135, segs=5, rings=3, rect=next_brass())

        # Slightly domed fiery glowing porthole eye lens
        mb.add_sphere(
            f"eye_lens_{side}", "fiery_eye", eye_ctr_w - nrm_world * 0.008,
            radius=0.095, segs=16, rings=8, rect=r_eye,
            scale_xyz=(1.0, 0.42, 1.0), rot_euler=q_eye_sphere.to_euler(),
        )

    # =========================================================================
    # 7. 12 PHYSICAL BRASS RIVET STUDS ON RIMS, BOOTS & LID STRAPS
    # =========================================================================
    rivet_positions = [
        Vector((-TX + 0.018, -TY - 0.014, rim_z)),
        Vector((+TX - 0.018, -TY - 0.014, rim_z)),
        Vector((-(BX + 0.038), -(BY + 0.086), 0.028)),
        Vector((+(BX + 0.038), -(BY + 0.086), 0.028)),
        lid_xform(Vector((-0.292, -TY - 0.015, lrim_z))),
        lid_xform(Vector(( 0.000, -TY - 0.015, lrim_z))),
        lid_xform(Vector((+0.292, -TY - 0.015, lrim_z))),
        lid_xform(Vector((-TX - 0.015, -0.020, lrim_z))),
        lid_xform(Vector((-0.292, 0.0, ARCH_H + 0.020))),
        lid_xform(Vector(( 0.000, 0.0, ARCH_H + 0.020))),
        lid_xform(Vector((+0.292, 0.0, ARCH_H + 0.020))),
        lid_xform(Vector((+TX + 0.015, -0.020, lrim_z))),
    ]
    for ri, rp in enumerate(rivet_positions):
        mb.add_sphere(f"rivet_{ri}", "brass", rp, 0.0135, segs=5, rings=3, rect=next_brass())

    assert b_idx == 49, f"Expected 49 brass hardware shells, built {b_idx}"

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X/Y centered, Z_min == 0.0, max_extent == 1.0
    # =========================================================================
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
# Procedural 4 x 1024x1024 PBR Texture Painter
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(4):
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 2):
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

    alb = np.full((H, W, 3), 0.28, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.60
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "wood_crimson":
            # Crisp straight vertical stained crimson-burgundy timber planks (matches maw_chest.jpg!)
            n_planks = 18.0 if rect.name == "base_wood" else (14.0 if rect.name == "lid_wood" else 4.0)
            plank_pos = (lu * n_planks) % 1.0
            plank_id = np.floor(lu * n_planks)
            # Crisp narrow dark plank seam grooves
            seam = np.exp(-((np.minimum(plank_pos, 1.0 - plank_pos) / 0.055) ** 2))
            plank_var = 0.5 + 0.5 * np.sin(plank_id * 2.9 + idx * 1.7)

            grain_w = _smooth_noise_2d(lu, lv, seed=210 + idx * 7, freq_u=22.0, freq_v=3.0)
            grain_f = _smooth_noise_2d(lu, lv, seed=250 + idx * 5, freq_u=42.0, freq_v=5.0)
            # Subtle straight longitudinal fiber streaks (no wavy zebra stripes!)
            fiber = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * n_planks * 3.0 + 0.25 * grain_w))
            h_wood = np.clip((0.40 * fiber + 0.35 * grain_w + 0.25 * grain_f) * (1.0 - 0.85 * seam), 0.0, 1.0)

            wood_hi = np.array([0.52, 0.10, 0.16], dtype=np.float32)
            wood_mid = np.array([0.34, 0.05, 0.09], dtype=np.float32)
            wood_lo = np.array([0.11, 0.018, 0.035], dtype=np.float32)

            col = wood_mid[None, None, :] * (1.0 - 0.50 * h_wood[:, :, None]) + wood_hi[None, None, :] * (0.50 * h_wood[:, :, None])
            col = col * (0.86 + 0.24 * plank_var[:, :, None])
            col = col * (1.0 - 0.86 * seam[:, :, None]) + wood_lo[None, None, :] * (0.86 * seam[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.48 * seam + 0.05 * grain_w, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.72 - 0.12 * h_wood + 0.14 * seam, 0.56, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_wood, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "maw_purple":
            # Deep velvety royal-violet throat + vivid glowing electric-amethyst rim!
            swirl1 = _smooth_noise_2d(lu, lv, seed=410 + idx, freq_u=4.5, freq_v=4.5)
            swirl2 = _smooth_noise_2d(lu, lv, seed=430 + idx, freq_u=10.0, freq_v=8.0)
            energy = np.clip(0.60 * swirl1 + 0.40 * swirl2, 0.0, 1.0)

            if rect.name == "maw_base":
                cell_v = (lv * 2.0) % 1.0
                lip_glow = np.clip(cell_v, 0.0, 1.0) ** 1.4
            else:
                lip_glow = np.clip((lv - 0.42) / 0.58, 0.0, 1.0) ** 1.3

            deep_violet = np.array([0.14, 0.015, 0.30], dtype=np.float32)
            royal_purple = np.array([0.46, 0.05, 0.84], dtype=np.float32)
            neon_magenta = np.array([0.82, 0.18, 1.00], dtype=np.float32)

            col = deep_violet[None, None, :] * (1.0 - 0.64 * energy[:, :, None]) + royal_purple[None, None, :] * (0.64 * energy[:, :, None])
            col = col * (1.0 - 0.58 * lip_glow[:, :, None]) + neon_magenta[None, None, :] * (0.58 * lip_glow[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * energy, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.10 * energy, 0.34, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(energy, strength=1.1)

            emi_col = (
                np.array([0.30, 0.03, 0.68], dtype=np.float32)[None, None, :] * (0.38 + 0.46 * energy[:, :, None])
                + np.array([0.42, 0.10, 0.52], dtype=np.float32)[None, None, :] * (lip_glow[:, :, None] ** 1.3)
            )
            emi[y0:y1, x0:x1] = np.clip(emi_col, 0.0, 0.96)

        elif rect.role == "fiery_eye":
            # Blazing fiery magenta -> orange -> hot golden-white glowing eye lens!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            r_eye = np.clip(np.sqrt(sx * sx + sz * sz), 0.0, 1.0)
            ang = np.arctan2(sz, sx)
            facet = 0.5 + 0.5 * np.sin(ang * 12.0 + r_eye * 8.0) * np.cos(r_eye * 14.0)

            c_outer = np.array([0.24, 0.05, 0.34], dtype=np.float32)
            c_mag   = np.array([0.76, 0.14, 0.64], dtype=np.float32)
            c_org   = np.array([0.98, 0.42, 0.08], dtype=np.float32)
            c_gold  = np.array([1.00, 0.84, 0.20], dtype=np.float32)
            c_core  = np.array([1.00, 0.99, 0.92], dtype=np.float32)

            t1 = np.clip((0.94 - r_eye) / 0.22, 0.0, 1.0)
            t2 = np.clip((0.74 - r_eye) / 0.24, 0.0, 1.0)
            t3 = np.clip((0.50 - r_eye) / 0.22, 0.0, 1.0)
            t4 = np.clip((0.28 - r_eye) / 0.18, 0.0, 1.0)

            col = c_outer[None, None, :] * (1.0 - t1[:, :, None]) + c_mag[None, None, :] * t1[:, :, None]
            col = col * (1.0 - t2[:, :, None]) + c_org[None, None, :] * t2[:, :, None]
            col = col * (1.0 - t3[:, :, None]) + c_gold[None, None, :] * t3[:, :, None]
            col = col * (1.0 - t4[:, :, None]) + c_core[None, None, :] * t4[:, :, None]
            col = np.clip(col * (0.94 + 0.10 * facet[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.12 * facet, strength=0.8)

            emi_str = np.clip(0.38 + 0.62 * (1.0 - r_eye * 0.82), 0.28, 1.0)
            emi[y0:y1, x0:x1] = np.clip(col * emi_str[:, :, None], 0.0, 1.0)

        elif rect.role in ("brass", "brass_tooth"):
            # Weathered antique aged bronze-brass (matches maw_chest.jpg's rich dark-gold metalwork!)
            n1 = _smooth_noise_2d(lu, lv, seed=610 + idx * 11, freq_u=7.0, freq_v=6.0)
            scratch = _smooth_noise_2d(lu, lv, seed=670 + idx * 7, freq_u=18.0, freq_v=5.0)
            h_m = np.clip(0.62 * n1 + 0.38 * scratch, 0.0, 1.0)

            edge_pat = np.exp(-(((lu - 0.05) / 0.09) ** 2)) + np.exp(-(((lu - 0.95) / 0.09) ** 2))
            edge_pat = np.clip(edge_pat, 0.0, 1.0)

            gold_hi = np.array([0.82, 0.67, 0.30], dtype=np.float32)
            gold_mid = np.array([0.62, 0.48, 0.19], dtype=np.float32)
            bronze_lo = np.array([0.28, 0.21, 0.08], dtype=np.float32)

            col = gold_mid[None, None, :] * (1.0 - 0.52 * h_m[:, :, None]) + gold_hi[None, None, :] * (0.52 * h_m[:, :, None])
            col = col * (1.0 - 0.42 * edge_pat[:, :, None]) + bronze_lo[None, None, :] * (0.42 * edge_pat[:, :, None])

            if rect.role == "brass_tooth":
                tip_bright = np.clip((lv - 0.48) / 0.48, 0.0, 1.0)
                col = np.clip(col + tip_bright[:, :, None] * np.array([0.16, 0.15, 0.09], dtype=np.float32), 0.0, 1.0)
                clasp_riv = np.exp(-(((lv - 0.25) / 0.07) ** 2)) * np.exp(-((((lu * 5.0) % 1.0 - 0.5) / 0.14) ** 2))
                col = col * (1.0 - 0.38 * clasp_riv[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * (1.0 - edge_pat), 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.09 * h_m + 0.14 * edge_pat, 0.26, 0.52)
            orm[y0:y1, x0:x1, 2] = np.clip(0.84 - 0.16 * edge_pat, 0.66, 0.88)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_MawChest)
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
    nrm_node.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.95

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

    world = bpy.data.worlds.new("MawChest_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.42, 0.46, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.42)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 155.0, 1.4, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  92.0, 1.8, (0.95, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.30, 1.90), t, 125.0, 1.6, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  88.0, 1.6, (0.96, 0.97, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="maw_chest_proof_"))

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

    im_3q = render_view("portrait_3q", (-1.18, -1.48, 0.88), (0.0, 0.0, 0.40), lens=48.0)
    im_front = render_view("front", (0.0, -1.92, 0.50), (0.0, 0.0, 0.40), lens=48.0)
    im_back_3q = render_view("side_back", (1.35, 1.32, 0.72), (0.0, 0.0, 0.40), lens=48.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "maw_chest":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find maw_chest in collectibles.glb"

    verts = [Vector(v.co) for v in orig_obj.data.vertices]
    bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
    bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for v in orig_obj.data.vertices:
        v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
    orig_obj.data.update()
    orig_obj.name = "orig_maw_chest"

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

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.90))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.88), vfov_deg=75.0)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 16, 36), outline=(176, 112, 220))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_COLLECTIBLES_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (maw_chest.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (24, 16, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(172, 108, 214), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_COLLECTIBLES_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Maw Chest / Trunkle (maw_chest, Gallery #31, Puzzle Palace) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 244, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(210, 184, 228), font=f_sub,
    )

    row_meta = [
        ("COLOR", (92, 42, 118), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 240, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 28, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 236, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 74, 138), width=1)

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

    print("[1/6] Building clean low-poly Maw Chest (Trunkle) mesh...")
    obj, atlas, shells_info = build_maw_chest_mesh()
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
        "display_name": "Trunkle (Maw Chest)",
        "gallery_source": "#31",
        "department": "Puzzle Palace",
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
        "comparison_vs_collectibles_glb": {
            "original_triangles": ORIG_COLLECTIBLES_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_COLLECTIBLES_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_COLLECTIBLES_DIMS,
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
