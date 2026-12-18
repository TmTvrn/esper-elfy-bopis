#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dispensary Kiosk (dispensary_kiosk, Gallery #316, Pocket Toys / Caps)

Whimsically weathered retro-carnival toy-capsule dispenser mascot waving cheerfully:
  - 12-panel alternating dusty-rose-pink & weathered-cream conical circus canopy topped by an
    8-sided rose-pink cupola finial and fringed by 12 thick beveled pointed scalloped valance flaps
  - Sculpted hourglass-waisted dusty-pink & weathered-cream vintage kiosk cabinet with heavily
    mottled antique grime patina, beveled upper CRT bezel, and flared faceted lower apron
  - Recessed dark charcoal-green LED monitor screen displaying the iconic glowing neon-lime
    pixel-matrix face (two happy upturned arched pixel eyes + wide 2-row toothy pixel grin)
  - Recessed glowing emerald-lime vertical capsule display bay showcasing 5 stacked glossy
    two-tone glowing green prize capsules above a protruding 3D recessed cream dispensing chute
  - Expressive asymmetric waving pose: thin jointed pink robot arms anchored in blocky shoulder
    sockets (left arm raised high in an enthusiastic wave, right arm lowered outward), tipped
    with pink wrist cuffs and flat weathered-cream 5-fingered splayed blocky hands
  - Sturdy splayed pink stilt legs planted cleanly on twin flat-soled truncated-pyramid feet
    resting flush on Z = 0.000

Technical Contract:
  - Target budget: ~2,400–3,600 tris (massive >70% reduction from 9,880 raw loop.glb tris!)
  - 1 OPAQUE PBR material (M_DispensaryKiosk), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "dispensary_kiosk"
  - Extras: {"model": "dispensary_kiosk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS -> preflight.json)
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dispensary_kiosk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dispensary_kiosk.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "dispensary_kiosk"
ASSET_NAME = "dispensary_kiosk"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DispensaryKiosk"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 9880
ORIG_PACKED_TRIS = 8330
ORIG_DIMS_BLENDER = [1.0, 0.70894, 0.92367]
SHELF_MAX_M = 0.601
TEX_SIZE = 1024
UV_DILATION_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Allocation (>=14px Gutters for 6px Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0068,
                     meta_fn=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn is not None else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Manifold Mesh Primitive Builders (Consistent Edge Winding!)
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

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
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

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top_xy=(1.0, 1.0), smooth: bool = False):
        """
        Watertight 12-tri oriented box / frustum with disjoint 6-face UV layout:
          Face 0 (-Y front!): col 0, row 0 -> u in [0.03..0.33], v in [0.04..0.48]
          Face 1 (+Y back):   col 1, row 0
          Face 2 (+X left):   col 2, row 0
          Face 3 (-X right):  col 0, row 1
          Face 4 (+Z top):    col 1, row 1
          Face 5 (-Z bottom): col 2, row 1
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        tx, ty = taper_top_xy
        corners = [
            (-hx * tx, +hy * ty, +hz), (+hx * tx, +hy * ty, +hz),
            (+hx * tx, -hy * ty, +hz), (-hx * tx, -hy * ty, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (3, 7, 6, 2),  # 0: -Y front! (top-left=3, bot-left=7, bot-right=6, top-right=2)
            (1, 5, 4, 0),  # 1: +Y back
            (2, 6, 5, 1),  # 2: +X
            (0, 4, 7, 3),  # 3: -X
            (0, 3, 2, 1),  # 4: +Z top
            (7, 4, 5, 6),  # 5: -Z bottom
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_screen_slab(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                        rot_euler=(0.0, 0.0, 0.0)):
        """
        Dedicated hero CRT monitor slab giving the FRONT (-Y) screen face 86% of its UV rect
        (u in [0.02..0.98], v in [0.14..0.98]) so the glowing pixel-smile matrix is razor-sharp!
        Back & edge bevels tuck neatly into the bottom UV strip (v in [0.02..0.11]).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        corners = [
            (-hx, +hy, +hz), (+hx, +hy, +hz),
            (+hx, -hy, +hz), (-hx, -hy, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        # Front (-Y): (3, 7, 6, 2) -> top-left=(-hx,-hy,+hz), bot-left=(-hx,-hy,-hz), bot-right=(+hx,-hy,-hz), top-right=(+hx,-hy,+hz)
        tris, uvs = [], []
        # Front face occupies huge hero area [0.02..0.98] x [0.16..0.98]!
        tris.append((3, 7, 6)); uvs.append(((0.02, 0.98), (0.02, 0.16), (0.98, 0.16)))
        tris.append((3, 6, 2)); uvs.append(((0.02, 0.98), (0.98, 0.16), (0.98, 0.98)))

        other_quads = [
            (1, 5, 4, 0),  # back
            (2, 6, 5, 1),  # +X
            (0, 4, 7, 3),  # -X
            (0, 3, 2, 1),  # top
            (7, 4, 5, 6),  # bottom
        ]
        for qi, (a, b, cc, d) in enumerate(other_quads):
            u0 = 0.02 + qi * 0.192 + 0.006
            u1 = 0.02 + (qi + 1) * 0.192 - 0.006
            v0, v1 = 0.02, 0.11
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_superellipse_column(self, name: str, role: str, stations: list, rect: AtlasRect,
                                segs: int = 12, power: float = 0.24, flat_bottom: bool = False,
                                smooth: bool = False):
        """
        Watertight beveled rectangular/hourglass cabinet or frustum foot!
        stations: [(z, cx, cy, hx, hy), ...] ordered bottom -> top.
        Azimuth: s=0 -> +Y back, s=segs/2 -> -Y front!
        UV: lu = 0.02..0.98 (0.50 == dead center -Y front!), lv = 0.02..0.98 (bottom -> top).
        """
        def super_pt(th: float, hx: float, hy: float, pwr: float):
            ct, st = math.cos(th), math.sin(th)
            sx = math.copysign(abs(ct) ** pwr, ct) * hx
            sy = math.copysign(abs(st) ** pwr, st) * hy
            return sx, sy

        z0, cx0, cy0, hx0, hy0 = stations[0]
        zt, cxt, cyt, hxt, hyt = stations[-1]

        verts = [
            Vector((cx0, cy0, z0 if flat_bottom else z0 - 0.012)),  # 0: bottom center
            Vector((cxt, cyt, zt + 0.012)),                          # 1: top center
        ]
        rings_idx = []
        for z, cx, cy, hx, hy in stations:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                dx, dy = super_pt(th, hx, hy, power)
                row.append(len(verts))
                verts.append(Vector((cx + dx, cy + dy, z)))
            rings_idx.append(row)

        n_st = len(rings_idx)
        tris, uvs = [], []

        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))

        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / max(1, n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / max(1, n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_lathe_shell(self, name: str, role: str, center_xy, profile_rz: list,
                        segs: int, rect: AtlasRect, phase_rad: float = 0.0,
                        scale_xy=(1.0, 1.0), smooth: bool = False):
        """
        Watertight closed surface of revolution around vertical Z axis (used for 12-panel umbrella
        canopy roof and 8-sided top cupola finial!).
        profile_rz: list of (radius, z) ordered from TOP apex-ring down around outer rim to BOTTOM center-ring!
        """
        cx, cy = center_xy
        sx, sy = scale_xy
        z_top = profile_rz[0][1] + 0.006
        z_bot = profile_rz[-1][1] - 0.006

        verts = [
            Vector((cx, cy, z_top)),  # 0: top pole
            Vector((cx, cy, z_bot)),  # 1: bottom pole
        ]
        rings_idx = []
        for rad, z in profile_rz:
            row = []
            for s in range(segs):
                th = phase_rad + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(Vector((cx + math.cos(th) * rad * sx, cy + math.sin(th) * rad * sy, z)))
            rings_idx.append(row)

        n_r = len(rings_idx)
        total_steps = n_r + 1
        tris, uvs = [], []

        v_r0 = 0.98 - 0.96 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, rings_idx[0][s], rings_idx[0][sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, v_r0), (u1, v_r0)))

        for ri in range(n_r - 1):
            va = 0.98 - 0.96 * ((ri + 1) / total_steps)
            vb = 0.98 - 0.96 * ((ri + 2) / total_steps)
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 0.02 + 0.96 / total_steps
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((rl[s], 1, rl[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), 0.02), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_valance_tab(self, name: str, role: str, center, outward_dir, right_dir,
                        width: float, rect_h: float, point_h: float, thick: float,
                        tilt_out_deg: float, rect: AtlasRect):
        """
        Watertight thick pointed pentagonal circus-canopy valance flap!
        Pentagonal front & back faces (5 verts each + 1 center hub on front & back -> 20 tris total,
        100% outward manifold, crisp chiseled V-point at bottom!).
        """
        c = Vector(center)
        out = Vector(outward_dir).normalized()
        rgt = Vector(right_dir).normalized()
        up = Vector((0.0, 0.0, 1.0))
        # Tilt flap gently outward as it hangs down
        ang = math.radians(tilt_out_deg)
        hang_dn = (-up * math.cos(ang) + out * math.sin(ang)).normalized()
        nrm_out = rgt.cross(hang_dn).normalized()
        if nrm_out.dot(out) < 0.0:
            nrm_out = -nrm_out

        hw = width * 0.5
        ht = thick * 0.5
        # 5 perimeter points in (right, down) coordinates:
        # 0: top-left, 1: top-right, 2: lower-right shoulder, 3: bottom sharp V-tip, 4: lower-left shoulder
        pent = [
            (-hw * 0.96, -0.014),
            (+hw * 0.96, -0.014),
            (+hw * 0.98, rect_h),
            ( 0.00,      rect_h + point_h),
            (-hw * 0.98, rect_h),
        ]
        mid_d = (rect_h + point_h * 0.35) * 0.5

        verts = [
            c + hang_dn * mid_d + nrm_out * (ht * 1.15),  # 0: front center
            c + hang_dn * mid_d - nrm_out * (ht * 1.15),  # 1: back center
        ]
        f_ring, b_ring = [], []
        for px, pd in pent:
            f_ring.append(len(verts))
            verts.append(c + rgt * px + hang_dn * pd + nrm_out * ht)
        for px, pd in pent:
            b_ring.append(len(verts))
            verts.append(c + rgt * px + hang_dn * pd - nrm_out * ht)

        # Clean disjoint UV layout: front pentagon [0.04..0.48], back pentagon [0.52..0.96], rim [v=0.02..0.16]
        pent_uv = [(0.12, 0.94), (0.88, 0.94), (0.90, 0.44), (0.50, 0.06), (0.10, 0.44)]

        def map_half(uv_p, is_front: bool):
            u_lo, u_hi = (0.03, 0.48) if is_front else (0.52, 0.97)
            return (u_lo + uv_p[0] * (u_hi - u_lo), 0.18 + uv_p[1] * 0.80)

        f_ctr_uv = map_half((0.50, 0.54), True)
        b_ctr_uv = map_half((0.50, 0.54), False)

        tris, uvs = [], []
        N = 5
        for i in range(N):
            inext = (i + 1) % N
            # Front fan (outward +nrm_out): (0, f_ring[inext], f_ring[i]) -> edge on front ring is inext -> i
            tris.append((0, f_ring[inext], f_ring[i]))
            uvs.append((f_ctr_uv, map_half(pent_uv[inext], True), map_half(pent_uv[i], True)))
            # Side rim strip (edge on front ring MUST be i -> inext, edge on back ring MUST be inext -> i!)
            su0 = 0.03 + 0.94 * (i / N)
            su1 = 0.03 + 0.94 * ((i + 1) / N)
            tris.append((f_ring[i], f_ring[inext], b_ring[inext]))
            uvs.append(((su0, 0.14), (su1, 0.14), (su1, 0.03)))
            tris.append((f_ring[i], b_ring[inext], b_ring[i]))
            uvs.append(((su0, 0.14), (su1, 0.03), (su0, 0.03)))
            # Back fan (edge on back ring MUST be i -> inext!)
            tris.append((1, b_ring[i], b_ring[inext]))
            uvs.append((b_ctr_uv, map_half(pent_uv[i], False), map_half(pent_uv[inext], False)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_capsule(self, name: str, role: str, center, length_x: float, radius: float,
                    segs: int, cap_rings: int, rect: AtlasRect, smooth: bool = True):
        """
        Smooth watertight horizontal pill capsule aligned along X axis!
        UV: lu in [0.02..0.98] along X (-X left half = 0.02..0.50, +X right half = 0.50..0.98!),
        so the iconic two-tone lime/chartreuse split right down lu = 0.50 is razor sharp!
        """
        c = Vector(center)
        half_cyl = max(0.002, length_x * 0.5 - radius)

        # Build X stations from -X hemisphere -> cylinder -> +X hemisphere
        stations = []  # (x_off, rad, u_val)
        for i in range(1, cap_rings):
            ang = -math.pi * 0.5 + (math.pi * 0.5) * (i / cap_rings)
            stations.append((-half_cyl + math.sin(ang) * radius, math.cos(ang) * radius))
        stations.append((-half_cyl, radius))
        stations.append((-half_cyl * 0.08, radius))
        stations.append((+half_cyl * 0.08, radius))
        stations.append((+half_cyl, radius))
        for i in range(1, cap_rings):
            ang = (math.pi * 0.5) * (i / cap_rings)
            stations.append((+half_cyl + math.sin(ang) * radius, math.cos(ang) * radius))

        x_min_tot = -half_cyl - radius
        x_span = 2.0 * (half_cyl + radius)

        verts = [
            c + Vector((x_min_tot, 0.0, 0.0)),   # 0: -X left apex
            c + Vector((-x_min_tot, 0.0, 0.0)),  # 1: +X right apex
        ]
        rings_idx = []
        ring_us = []
        for xo, rad in stations:
            row = []
            u_norm = (xo - x_min_tot) / x_span
            ring_us.append(0.02 + 0.96 * u_norm)
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(c + Vector((xo, math.cos(th) * rad, math.sin(th) * rad)))
            rings_idx.append(row)

        tris, uvs = [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            v0 = 0.02 + 0.96 * (s / segs)
            v1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (ring_us[0], v1), (ring_us[0], v0)))

        for ri in range(len(rings_idx) - 1):
            ua, ub = ring_us[ri], ring_us[ri + 1]
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                v0 = 0.02 + 0.96 * (s / segs)
                v1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            v0 = 0.02 + 0.96 * (s / segs)
            v1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((rl[s], rl[sn], 1))
            uvs.append(((ring_us[-1], v0), (ring_us[-1], v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = False):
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

    def add_loft_tube(self, name: str, role: str, points: list, radii: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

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

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.50))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs + math.pi / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.50))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = 0.02 + 0.96 * ((r + 1) / total_steps), 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Dispensary Kiosk (dispensary_kiosk) Geometry & Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_dispensary_kiosk_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (1024x1024, 100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    # Top hero band (v: 0.560..0.988): 12-stripe canopy roof + weathered vintage hourglass cabinet body!
    r_canopy = reg(AtlasRect("canopy_roof",  "canopy_roof",   0.012, 0.560, 0.460, 0.988))
    r_body   = reg(AtlasRect("kiosk_body",   "kiosk_body",    0.476, 0.560, 0.988, 0.988))

    # Upper-mid hero band (v: 0.300..0.544): Razor-sharp glowing pixel smile screen + green bay + 5 glowing capsules!
    r_screen = reg(AtlasRect("screen_panel", "led_screen",    0.012, 0.300, 0.340, 0.544))
    r_bay    = reg(AtlasRect("capsule_bay",  "capsule_bay",   0.356, 0.300, 0.500, 0.544))
    cap_rects = build_grid_rects("capsule",  "green_capsule", 5, cols=5, rows=1,
                                 u0=0.516, v0=0.300, u1=0.988, v1=0.544, pad=0.0068)
    atlas.extend(cap_rects)

    # Lower-mid band (v: 0.148..0.284): 12 alternating pink/cream scalloped canopy valance flaps + 12 architectural trim parts!
    val_rects = build_grid_rects("valance",  "canopy_valance", 12, cols=6, rows=2,
                                 u0=0.012, v0=0.148, u1=0.520, v1=0.284, pad=0.0068,
                                 meta_fn=lambda i: {"index": i, "is_pink": (i % 2 == 0)})
    trim_roles = [
        "pink_trim", "pink_trim", "cream_trim", "cream_trim",   # screen frame (top, bot, left, right)
        "cream_trim", "cream_trim",                             # vertical capsule bay framing pillars (L, R)
        "cream_trim", "cream_trim", "cream_trim", "cream_trim", # dispensing chute tray frame (top, bot, L, R)
        "chute_dark",                                           # dark recessed dispensing chute cavity
        "pink_finial",                                          # top 8-sided cupola finial cap
    ]
    trim_rects = build_grid_rects("trim", "pink_trim", 12, cols=6, rows=2,
                                  u0=0.536, v0=0.148, u1=0.988, v1=0.284, pad=0.0068)
    for r, rl in zip(trim_rects, trim_roles):
        r.role = rl
    atlas.extend(val_rects)
    atlas.extend(trim_rects)

    # Bottom band (v: 0.012..0.132): Arms, shoulders, cuffs, palms, legs, feet (14) + 10 blocky splayed fingers!
    limb_roles = [
        "cream_pink", "cream_pink",     # 0,1: shoulders R, L
        "pink_limb",  "pink_limb",      # 2,3: upper+lower arms R, L
        "pink_limb",  "pink_limb",      # 4,5: elbows R, L
        "pink_trim",  "pink_trim",      # 6,7: wrist cuffs R, L
        "cream_hand", "cream_hand",     # 8,9: palms R, L
        "pink_limb",  "pink_limb",      # 10,11: splayed stilt legs R, L
        "cream_foot", "cream_foot",     # 12,13: flat-soled truncated-pyramid feet R, L
    ]
    limb_rects = build_grid_rects("limb", "pink_limb", 14, cols=7, rows=2,
                                  u0=0.012, v0=0.012, u1=0.640, v1=0.132, pad=0.0068)
    for r, rl in zip(limb_rects, limb_roles):
        r.role = rl
    finger_rects = build_grid_rects("finger", "cream_hand", 10, cols=5, rows=2,
                                    u0=0.656, v0=0.012, u1=0.988, v1=0.132, pad=0.0068)
    atlas.extend(limb_rects)
    atlas.extend(finger_rects)

    # =========================================================================
    # 1. HOURGLASS-WAISTED VINTAGE KIOSK CABINET BODY (Z = 0.132..0.835)
    # =========================================================================
    body_stations = [
        # (z, cx, cy, hx, hy)
        (0.132, 0.0,  0.005, 0.158, 0.128),  # beveled underside bottom lip
        (0.172, 0.0,  0.000, 0.196, 0.158),  # bold flared lower kiosk base skirt!
        (0.264, 0.0,  0.006, 0.166, 0.142),  # cinch into lower waist above hip flare
        (0.402, 0.0,  0.010, 0.162, 0.138),  # mid capsule-bay pillar waist
        (0.525, 0.0,  0.006, 0.174, 0.144),  # widening below screen shelf
        (0.566, 0.0, -0.002, 0.196, 0.158),  # crisp upper screen-housing chin bevel!
        (0.752, 0.0, -0.004, 0.220, 0.168),  # wide upper CRT monitor head
        (0.835, 0.0,  0.000, 0.202, 0.158),  # top crown anchored inside umbrella canopy!
    ]
    mb.add_superellipse_column("kiosk_body", "kiosk_body", body_stations, r_body,
                               segs=16, power=0.18, flat_bottom=False, smooth=False)

    # =========================================================================
    # 2. RECESSED GLOWING PIXEL-SMILE MONITOR SCREEN & BEVELED FRAME (Z = 0.56..0.75)
    # =========================================================================
    # Positioned cleanly BELOW the scalloped valance fringe so both happy eyes & wide grin shine unobstructed!
    scr_pitch = math.radians(-5.0)
    mb.add_screen_slab(
        "screen_panel", "led_screen",
        center=(0.0, -0.154, 0.654),
        size_xyz=(0.318, 0.042, 0.174),
        rect=r_screen, rot_euler=(scr_pitch, 0.0, 0.0),
    )
    # 4 crisp beveled framing strips creating true 3D recess around the LED pixel screen!
    mb.add_box("scr_frame_top", "pink_trim",  (0.0, -0.164, 0.746), (0.372, 0.056, 0.028), trim_rects[0], rot_euler=(scr_pitch, 0.0, 0.0))
    mb.add_box("scr_frame_bot", "pink_trim",  (0.0, -0.154, 0.564), (0.354, 0.058, 0.028), trim_rects[1], rot_euler=(scr_pitch, 0.0, 0.0))
    mb.add_box("scr_frame_l",   "cream_trim", (+0.172, -0.158, 0.655), (0.038, 0.056, 0.194), trim_rects[2], rot_euler=(scr_pitch, math.radians(5.0), 0.0))
    mb.add_box("scr_frame_r",   "cream_trim", (-0.172, -0.158, 0.655), (0.038, 0.056, 0.194), trim_rects[3], rot_euler=(scr_pitch, math.radians(-5.0), 0.0))

    # =========================================================================
    # 3. RECESSED GREEN CAPSULE DISPLAY BAY & 5 STACKED TWO-TONE GLOWING CAPSULES!
    # =========================================================================
    mb.add_box("capsule_bay", "capsule_bay", (0.0, -0.130, 0.402), (0.140, 0.048, 0.332), r_bay)
    mb.add_box("bay_trim_l", "cream_trim", (+0.088, -0.144, 0.402), (0.040, 0.050, 0.334), trim_rects[4], rot_euler=(0.0, math.radians(3.0), 0.0))
    mb.add_box("bay_trim_r", "cream_trim", (-0.088, -0.144, 0.402), (0.040, 0.050, 0.334), trim_rects[5], rot_euler=(0.0, math.radians(-3.0), 0.0))

    # 5 distinct plump smooth-shaded horizontal two-tone glowing green prize capsules with clean shadow gaps!
    cap_zs = [0.526, 0.464, 0.402, 0.340, 0.278]
    for ci, cz in enumerate(cap_zs):
        mb.add_capsule(
            f"capsule_{ci}", "green_capsule",
            center=(0.0, -0.148, cz),
            length_x=0.112, radius=0.0222,
            segs=10, cap_rings=4, rect=cap_rects[ci], smooth=True,
        )

    # =========================================================================
    # 4. PROTRUDING 3D RECESSED CREAM DISPENSING CHUTE / PICKUP SLOT (Z = 0.14..0.24)
    # =========================================================================
    chute_y = -0.174
    mb.add_box("chute_top",  "cream_trim", (0.0, chute_y, 0.238), (0.196, 0.072, 0.024), trim_rects[6])
    mb.add_box("chute_bot",  "cream_trim", (0.0, chute_y, 0.152), (0.196, 0.074, 0.024), trim_rects[7])
    mb.add_box("chute_l",    "cream_trim", (+0.086, chute_y, 0.195), (0.024, 0.072, 0.096), trim_rects[8])
    mb.add_box("chute_r",    "cream_trim", (-0.086, chute_y, 0.195), (0.024, 0.072, 0.096), trim_rects[9])
    mb.add_box("chute_back", "chute_dark", (0.0, -0.146, 0.195), (0.160, 0.036, 0.084), trim_rects[10])

    # =========================================================================
    # 5. 12-STRIPE SCALLOPED CIRCUS UMBRELLA CANOPY + CUPOLA FINIAL + 12 VALANCE TABS
    # =========================================================================
    # Elevated cleanly above CRT screen (eave at Z = 0.835, valance tips ~0.745, finial apex ~1.005)
    # matching exact [1.000, 0.709, 0.924] loop.glb silhouette & dispensary_kiosk.jpg unobstructed eyes!
    canopy_profile = [
        (0.098, 0.946),  # top apex collar under finial
        (0.252, 0.892),  # mid sloped conical canopy roof
        (0.382, 0.835),  # outer wide umbrella eave ridge!
        (0.374, 0.812),  # chiseled outer rim underside bevel
        (0.210, 0.808),  # recessed canopy soffit ceiling
        (0.112, 0.802),  # inner ceiling embedded solidly into kiosk head!
    ]
    mb.add_lathe_shell(
        "canopy_roof", "canopy_roof",
        center_xy=(0.0, 0.002), profile_rz=canopy_profile,
        segs=12, rect=r_canopy, phase_rad=math.pi / 12.0,
        scale_xy=(1.04, 0.94), smooth=False,
    )

    # Chunky 8-sided tapered rose-pink top cupola finial cap (Z = 0.93..1.006)
    finial_profile = [
        (0.072, 1.004),  # flat top bezel edge
        (0.092, 0.992),  # upper shoulder chamfer
        (0.118, 0.942),  # flared base collar meeting canopy!
        (0.090, 0.924),  # buried root inside umbrella roof
    ]
    mb.add_lathe_shell(
        "canopy_finial", "pink_finial",
        center_xy=(0.0, 0.002), profile_rz=finial_profile,
        segs=8, rect=trim_rects[11], phase_rad=math.pi / 8.0,
        scale_xy=(1.04, 0.94), smooth=False,
    )

    # 12 thick pointed pentagonal scalloped valance flaps hanging cleanly around the entire rim!
    sx_c, sy_c = 1.04, 0.94
    r_eave = 0.370
    for vi in range(12):
        ang_mid = (vi + 1.0) * (2.0 * math.pi / 12.0)
        cx_v = math.cos(ang_mid) * r_eave * sx_c
        cy_v = 0.002 + math.sin(ang_mid) * r_eave * sy_c
        tx = -math.sin(ang_mid) * sx_c
        ty =  math.cos(ang_mid) * sy_c
        rgt_v = Vector((tx, ty, 0.0)).normalized()
        out_v = Vector((ty, -tx, 0.0)).normalized()
        chord_w = 2.0 * r_eave * math.sin(math.pi / 12.0) * math.hypot(tx, ty) * 0.96
        mb.add_valance_tab(
            f"valance_{vi}", "canopy_valance",
            center=(cx_v, cy_v, 0.824),
            outward_dir=out_v, right_dir=rgt_v,
            width=chord_w, rect_h=0.050, point_h=0.044,
            thick=0.022, tilt_out_deg=12.0, rect=val_rects[vi],
        )

    # =========================================================================
    # 6. ASYMMETRIC WAVING ROBOT ARMS & 5-FINGERED BLOCKY SPLAYED HANDS
    # =========================================================================
    # --- RIGHT ARM (-X, LEFT SIDE OF FRONT VIEW): LOWERED OUTWARD GREETING ---
    r_sh = Vector((-0.188, -0.008, 0.505))
    r_el = Vector((-0.316, -0.020, 0.380))
    r_wr = Vector((-0.422, -0.036, 0.280))

    mb.add_box("shoulder_r", "cream_pink", r_sh, (0.072, 0.078, 0.088), limb_rects[0],
               rot_euler=(0.0, math.radians(24.0), 0.0), taper_top_xy=(0.82, 0.85))
    mb.add_loft_tube("arm_r", "pink_limb",
                     [r_sh + Vector((0.024, 0.0, 0.012)), r_sh + Vector((-0.022, 0.0, -0.012)), r_el, r_wr],
                     [0.024, 0.022, 0.018, 0.020], segs=6, rect=limb_rects[2], smooth=False)
    mb.add_sphere("elbow_r", "pink_limb", r_el, 0.022, segs=6, rings=4, rect=limb_rects[4], smooth=False)

    dir_rh = (r_wr - r_el).normalized()
    nrm_rh = Vector((0.0, -1.0, 0.0))
    sid_rh = dir_rh.cross(nrm_rh).normalized()
    nrm_rh = sid_rh.cross(dir_rh).normalized()
    rot_rh = Matrix((sid_rh, -nrm_rh, dir_rh)).transposed().to_euler("XYZ")

    mb.add_box("cuff_r", "pink_trim", r_wr + dir_rh * 0.012, (0.068, 0.038, 0.034), limb_rects[6], rot_euler=rot_rh)
    palm_rc = r_wr + dir_rh * 0.056
    mb.add_box("palm_r", "cream_hand", palm_rc, (0.082, 0.026, 0.074), limb_rects[8],
               rot_euler=rot_rh, taper_top_xy=(1.14, 0.90))

    r_fingers = [
        (-0.044, 0.056, 0.018, -56.0),
        (-0.032, 0.072, 0.017, -22.0),
        (-0.008, 0.080, 0.017,  -4.0),
        (+0.016, 0.074, 0.017, +14.0),
        (+0.036, 0.060, 0.016, +32.0),
    ]
    for fi, (so, fl, fw, sp_d) in enumerate(r_fingers):
        sr = math.radians(sp_d)
        f_dir = (dir_rh * math.cos(sr) + sid_rh * math.sin(sr)).normalized()
        f_sid = f_dir.cross(nrm_rh).normalized()
        f_rot = Matrix((f_sid, -nrm_rh, f_dir)).transposed().to_euler("XYZ")
        base_f = palm_rc + sid_rh * so + dir_rh * (0.018 if fi == 0 else 0.032)
        mb.add_box(f"finger_r{fi}", "cream_hand", base_f + f_dir * (fl * 0.45),
                   (fw, 0.018, fl), finger_rects[fi], rot_euler=f_rot, taper_top_xy=(0.86, 0.84))

    # --- LEFT ARM (+X, RIGHT SIDE OF FRONT VIEW): CHEERFUL WIDE HIGH WAVE (CLEAR OF CANOPY!) ---
    l_sh = Vector((+0.188, -0.008, 0.505))
    l_el = Vector((+0.352, -0.016, 0.458))
    l_wr = Vector((+0.440, -0.032, 0.608))

    mb.add_box("shoulder_l", "cream_pink", l_sh, (0.072, 0.078, 0.088), limb_rects[1],
               rot_euler=(0.0, math.radians(-20.0), 0.0), taper_top_xy=(0.82, 0.85))
    mb.add_loft_tube("arm_l", "pink_limb",
                     [l_sh + Vector((-0.024, 0.0, 0.010)), l_sh + Vector((0.022, 0.0, -0.006)), l_el, l_wr],
                     [0.024, 0.022, 0.018, 0.020], segs=6, rect=limb_rects[3], smooth=False)
    mb.add_sphere("elbow_l", "pink_limb", l_el, 0.022, segs=6, rings=4, rect=limb_rects[5], smooth=False)

    dir_lh = (l_wr - l_el).normalized()
    nrm_lh = Vector((0.0, -1.0, 0.0))
    sid_lh = dir_lh.cross(nrm_lh).normalized()
    nrm_lh = sid_lh.cross(dir_lh).normalized()
    rot_lh = Matrix((sid_lh, -nrm_lh, dir_lh)).transposed().to_euler("XYZ")

    mb.add_box("cuff_l", "pink_trim", l_wr + dir_lh * 0.012, (0.068, 0.038, 0.034), limb_rects[7], rot_euler=rot_lh)
    palm_lc = l_wr + dir_lh * 0.056
    mb.add_box("palm_l", "cream_hand", palm_lc, (0.082, 0.026, 0.074), limb_rects[9],
               rot_euler=rot_lh, taper_top_xy=(1.14, 0.90))

    l_fingers = [
        (+0.044, 0.056, 0.018, +52.0),
        (+0.032, 0.074, 0.017, +20.0),
        (+0.008, 0.082, 0.017,  +3.0),
        (-0.016, 0.076, 0.017, -15.0),
        (-0.036, 0.062, 0.016, -34.0),
    ]
    for fi, (so, fl, fw, sp_d) in enumerate(l_fingers):
        sr = math.radians(sp_d)
        f_dir = (dir_lh * math.cos(sr) + sid_lh * math.sin(sr)).normalized()
        f_sid = f_dir.cross(nrm_lh).normalized()
        f_rot = Matrix((f_sid, -nrm_lh, f_dir)).transposed().to_euler("XYZ")
        base_f = palm_lc + sid_lh * so + dir_lh * (0.018 if fi == 0 else 0.032)
        mb.add_box(f"finger_l{fi}", "cream_hand", base_f + f_dir * (fl * 0.45),
                   (fw, 0.018, fl), finger_rects[5 + fi], rot_euler=f_rot, taper_top_xy=(0.86, 0.84))

    # =========================================================================
    # 7. STURDY SPLAYED PINK STILT LEGS & FLAT-SOLED PYRAMIDAL FEET (Z = 0.000!)
    # =========================================================================
    for idx, sx in ((0, -1.0), (1, +1.0)):
        hip_p = Vector((sx * 0.114, 0.002, 0.168))
        ank_p = Vector((sx * 0.160, -0.006, 0.066))
        mb.add_loft_tube(
            f"leg_{idx}", "pink_limb",
            [hip_p + Vector((0.0, 0.0, 0.020)), hip_p, ank_p, ank_p + Vector((0.0, 0.0, -0.016))],
            [0.032, 0.030, 0.026, 0.028],
            segs=6, rect=limb_rects[10 + idx], up_hint=(0.0, -1.0, 0.0), smooth=False,
        )
        foot_st = [
            (0.000, ank_p.x, ank_p.y - 0.008, 0.066, 0.070),  # wide square sole on Z = 0.000!
            (0.014, ank_p.x, ank_p.y - 0.006, 0.064, 0.068),
            (0.074, ank_p.x, ank_p.y,         0.035, 0.037),
        ]
        mb.add_superellipse_column(
            f"foot_{idx}", "cream_foot", foot_st, limb_rects[12 + idx],
            segs=8, power=0.14, flat_bottom=True, smooth=False,
        )

    # =========================================================================
    # Normalize exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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
# Procedural 4 x 1024x1024 Weathered Carnival-Kiosk & Neon LED PBR Painter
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
        amp *= 0.54
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = UV_DILATION_PX):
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


def _mix(a, b, t):
    t3 = np.clip(t, 0.0, 1.0)[:, :, None]
    return a * (1.0 - t3) + b * t3


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Moody antique weathered carnival-dispenser palette calibrated in BOTH sRGB & Rec.709 Luma to dispensary_kiosk.jpg!
    PINK_DEEP    = np.array([0.300, 0.105, 0.165], dtype=np.float32)
    PINK_MID     = np.array([0.525, 0.205, 0.295], dtype=np.float32)
    PINK_HI      = np.array([0.655, 0.305, 0.385], dtype=np.float32)

    CREAM_DEEP   = np.array([0.355, 0.320, 0.275], dtype=np.float32)
    CREAM_MID    = np.array([0.555, 0.515, 0.450], dtype=np.float32)
    CREAM_HI     = np.array([0.675, 0.635, 0.560], dtype=np.float32)

    GRIME_OLIVE  = np.array([0.195, 0.175, 0.140], dtype=np.float32)
    GRIME_DARK   = np.array([0.105, 0.095, 0.080], dtype=np.float32)

    SCREEN_BG    = np.array([0.055, 0.062, 0.042], dtype=np.float32)
    LED_LIME     = np.array([0.640, 0.990, 0.100], dtype=np.float32)
    LED_HOT      = np.array([0.840, 1.000, 0.280], dtype=np.float32)

    BAY_DARK     = np.array([0.075, 0.185, 0.015], dtype=np.float32)
    BAY_GLOW     = np.array([0.245, 0.495, 0.038], dtype=np.float32)

    CAP_LEFT     = np.array([0.310, 0.610, 0.050], dtype=np.float32)
    CAP_RIGHT    = np.array([0.660, 0.960, 0.125], dtype=np.float32)

    alb = np.full((H, W, 3), PINK_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.88
    orm[:, :, 1] = 0.74
    orm[:, :, 2] = 0.04
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        n_big = _smooth_noise_2d(lu, lv, seed=17 + idx * 11, freq_u=4.5, freq_v=4.5, octaves=4)
        n_med = _smooth_noise_2d(lu, lv, seed=37 + idx * 13, freq_u=11.0, freq_v=11.0, octaves=3)
        n_fin = _smooth_noise_2d(lu, lv, seed=61 + idx * 19, freq_u=26.0, freq_v=26.0, octaves=3)
        patina = 0.50 * n_big + 0.30 * n_med + 0.20 * n_fin

        # Rich patchy olive-umber vintage grime blotches matching dispensary_kiosk.jpg's tactile weathered patina!
        grime_m = np.clip((patina - 0.46) / 0.28, 0.0, 1.0) * (0.58 + 0.42 * n_med)
        speck_m = np.clip((n_fin - 0.62) / 0.24, 0.0, 1.0) * 0.55

        pink_base  = _mix(PINK_DEEP[None, None, :],  PINK_HI[None, None, :],  0.24 + 0.62 * (1.0 - patina))
        cream_base = _mix(CREAM_DEEP[None, None, :], CREAM_HI[None, None, :], 0.26 + 0.62 * (1.0 - patina))
        pink_w  = _mix(pink_base,  GRIME_OLIVE[None, None, :], 0.64 * grime_m + 0.32 * speck_m)
        cream_w = _mix(cream_base, GRIME_OLIVE[None, None, :], 0.58 * grime_m + 0.28 * speck_m)

        col   = pink_w.copy()
        ao    = np.clip(0.78 + 0.20 * (1.0 - grime_m), 0.52, 0.98)
        rough = np.clip(0.72 + 0.20 * grime_m, 0.54, 0.94)
        metal = np.full_like(lu, 0.04)
        hgt   = 0.50 + 0.14 * (n_med - 0.5) - 0.12 * grime_m
        em    = np.zeros((*lu.shape, 3), dtype=np.float32)

        role = rect.role

        if role == "canopy_roof":
            # === WEATHERED DUSTY-ROSE CANOPY WITH SUBTLE GRIMY ALTERNATING STRIPES (Matching dispensary_kiosk.jpg!) ===
            t_seg = np.clip((lu - 0.02) / 0.96, 0.0, 0.9999)
            panel_idx = np.floor(t_seg * 12.0).astype(np.int32)
            local_p = (t_seg * 12.0) % 1.0
            is_cream = (panel_idx % 2 == 1).astype(np.float32)

            rib_d = np.minimum(local_p, 1.0 - local_p)
            rib_ao = 1.0 - 0.36 * np.clip((0.065 - rib_d) / 0.04, 0.0, 1.0)

            # Top conical canopy stays mostly weathered dusty-rose with subtly faded pale-rose/cream alternate ribs,
            # transitioning toward the cream valance stripe right at the eave edge (matching dispensary_kiosk.jpg!)
            cream_tint = _mix(pink_w * 1.05, cream_w, 0.32 + 0.45 * np.clip((0.72 - lv) / 0.24, 0.0, 1.0))
            col = _mix(pink_w, cream_tint, is_cream)
            underside = np.clip((0.44 - lv) / 0.06, 0.0, 1.0)
            col = col * (1.0 - 0.45 * underside[:, :, None]) * rib_ao[:, :, None]
            ao = np.clip(0.82 * rib_ao * (1.0 - 0.38 * underside), 0.42, 0.96)
            rough = np.clip(0.78 + 0.16 * grime_m, 0.62, 0.95)
            hgt = 0.50 + 0.15 * (n_med - 0.5) - 0.20 * (1.0 - rib_ao)

        elif role == "canopy_valance":
            # === POINTED SCALLOPED VALANCE TABS (ALTERNATING WEATHERED ROSE-PINK & GRIMY CREAM!) ===
            is_pink = rect.meta.get("is_pink", True)
            col = pink_w if is_pink else cream_w
            rim_edge = np.clip((0.18 - lv) / 0.04, 0.0, 1.0)
            # Subtle rose-pink lower tip hem tint on cream valance tabs & dark grime on bottom bevels
            col = _mix(col, GRIME_DARK[None, None, :], 0.38 * rim_edge + 0.28 * grime_m)
            rough = np.clip(0.78 + 0.14 * grime_m, 0.62, 0.94)

        elif role == "pink_finial":
            col = pink_w
            col = _mix(col, GRIME_DARK[None, None, :], 0.36 * np.clip((0.30 - lv) / 0.20, 0.0, 1.0))

        elif role == "kiosk_body":
            col = pink_w
            c_left = np.exp(-(((lu - 0.635) / 0.028) ** 2))
            c_rgt  = np.exp(-(((lu - 0.365) / 0.028) ** 2))
            corner_cream = np.clip(np.maximum(c_left, c_rgt) * np.clip((0.78 - lv) / 0.08, 0.0, 1.0), 0.0, 1.0)
            col = _mix(col, cream_w, 0.78 * corner_cream)
            overhang = np.clip((lv - 0.80) / 0.14, 0.0, 1.0)
            skirt_g  = np.clip((0.26 - lv) / 0.18, 0.0, 1.0) * (0.58 + 0.42 * n_big)
            col = _mix(col, GRIME_DARK[None, None, :], 0.50 * overhang + 0.42 * skirt_g)
            ao = np.clip(0.84 - 0.32 * overhang - 0.20 * grime_m, 0.44, 0.96)
            rough = np.clip(0.72 + 0.20 * grime_m, 0.52, 0.94)

        elif role == "led_screen":
            # === RAZOR-SHARP GLOWING NEON-LIME LED PIXEL-MATRIX SMILE FACE! ===
            su = np.clip((lu - 0.02) / 0.96, 0.0, 1.0)
            sv = np.clip((lv - 0.16) / 0.82, 0.0, 1.0)
            on_front = (lv >= 0.14).astype(np.float32)

            # 16 cols x 10 rows LED pixel grid (row 0 = top, row 9 = bottom)
            # Clean breathing room at top (row 0 dark) so both arched eyes & 2-row toothy grin are 100% visible!
            GRID_W, GRID_H = 16, 10
            lit_pixels = {
                # Left happy arched eye (rows 2..3)
                (4, 2), (5, 2), (3, 3), (6, 3),
                # Right happy arched eye (rows 2..3)
                (10, 2), (11, 2), (9, 3), (12, 3),
                # Wide cheerful toothy pixel grin (cheek corners stepping up + 2-row blocky teeth!)
                (1, 5), (14, 5),
                (2, 6), (13, 6),
                (3, 6), (4, 6), (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6), (11, 6), (12, 6),
                (4, 7), (5, 7), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7), (11, 7),
            }

            gx = su * GRID_W
            gy = (1.0 - sv) * GRID_H
            cx_i = np.clip(np.floor(gx).astype(np.int32), 0, GRID_W - 1)
            cy_i = np.clip(np.floor(gy).astype(np.int32), 0, GRID_H - 1)
            fx = gx - np.floor(gx)
            fy = gy - np.floor(gy)

            cell_grid = np.zeros((GRID_H, GRID_W), dtype=np.float32)
            for (px_c, py_r) in lit_pixels:
                cell_grid[py_r, px_c] = 1.0
            is_lit = cell_grid[cy_i, cx_i]

            led_box = (
                np.clip((fx - 0.14) / 0.055, 0.0, 1.0)
                * np.clip((0.86 - fx) / 0.055, 0.0, 1.0)
                * np.clip((fy - 0.15) / 0.055, 0.0, 1.0)
                * np.clip((0.85 - fy) / 0.055, 0.0, 1.0)
            )
            pixel_core = is_lit * led_box * on_front

            halo = np.zeros_like(su)
            for (px_c, py_r) in lit_pixels:
                dx_h = gx - (px_c + 0.5)
                dy_h = gy - (py_r + 0.5)
                halo = np.maximum(halo, np.exp(-0.5 * (dx_h * dx_h + dy_h * dy_h) / 0.65))
            halo = halo * on_front

            vig = np.clip(1.0 - 0.55 * (((su - 0.5) * 2.0) ** 4 + ((sv - 0.5) * 2.0) ** 4), 0.35, 1.0)
            bg = SCREEN_BG[None, None, :] * vig[:, :, None] + LED_LIME[None, None, :] * (0.14 * halo[:, :, None])
            led_col = _mix(LED_LIME[None, None, :], LED_HOT[None, None, :], 0.45 * led_box)
            col = _mix(bg, led_col, pixel_core)

            ao = np.full_like(lu, 0.96)
            rough = 0.20 * on_front + 0.60 * (1.0 - on_front)
            metal = np.full_like(lu, 0.05)
            hgt = 0.50 + 0.06 * pixel_core
            em = LED_LIME[None, None, :] * (1.25 * pixel_core[:, :, None] + 0.16 * halo[:, :, None])

        elif role == "capsule_bay":
            # === DEEP EMERALD-LIME RECESSED CAPSULE BAY (STRONG CONTRAST BEHIND 5 GLOWING CAPSULES!) ===
            dist_c = np.abs(lu - 0.17)
            in_front = ((lu >= 0.02) & (lu <= 0.34) & (lv >= 0.02) & (lv <= 0.50)).astype(np.float32)
            glow_c = np.clip(1.0 - (dist_c / 0.15) ** 2, 0.0, 1.0) * in_front
            # Horizontal dark divider shadow bands between the 5 stacked capsules!
            sv_bay = np.clip((lv - 0.04) / 0.44, 0.0, 1.0)
            slot_sh = 0.62 + 0.38 * np.abs(np.sin(sv_bay * 5.0 * math.pi))
            col = _mix(BAY_DARK[None, None, :], BAY_GLOW[None, None, :], (0.18 + 0.65 * glow_c) * slot_sh)
            ao = np.clip((0.68 + 0.26 * glow_c) * slot_sh, 0.48, 0.96)
            rough = np.full_like(lu, 0.28)
            metal = np.full_like(lu, 0.02)
            em = BAY_GLOW[None, None, :] * (0.28 * glow_c[:, :, None] * slot_sh[:, :, None] + 0.06)

        elif role == "green_capsule":
            # === GLOSSY TWO-TONE GLOWING GREEN PRIZE CAPSULE (LEFT OLIVE-LIME / RIGHT NEON-CHARTREUSE!) ===
            split_m = np.clip((lu - 0.495) / 0.018, 0.0, 1.0)
            seam_groove = np.exp(-(((lu - 0.50) / 0.018) ** 2))
            cap_col = _mix(CAP_LEFT[None, None, :], CAP_RIGHT[None, None, :], split_m)
            spec_band = np.exp(-(((lv - 0.34) / 0.10) ** 2)) * np.clip(1.0 - 2.2 * np.abs(lu - 0.50), 0.2, 1.0)
            col = cap_col * (1.0 - 0.35 * seam_groove[:, :, None]) + np.array([0.85, 1.0, 0.45], dtype=np.float32)[None, None, :] * (0.30 * spec_band[:, :, None])
            ao = np.clip(0.92 - 0.28 * seam_groove, 0.62, 1.0)
            rough = np.full_like(lu, 0.16)
            metal = np.full_like(lu, 0.04)
            hgt = 0.55 - 0.24 * seam_groove
            em = cap_col * (0.38 + 0.24 * split_m[:, :, None])

        elif role == "pink_trim":
            col = pink_w
            rough = np.clip(0.72 + 0.18 * grime_m, 0.54, 0.94)

        elif role == "cream_trim":
            col = cream_w
            rough = np.clip(0.74 + 0.18 * grime_m, 0.56, 0.94)

        elif role == "chute_dark":
            col = _mix(GRIME_DARK[None, None, :] * 0.35, GRIME_OLIVE[None, None, :] * 0.45, n_med)
            ao = np.full_like(lu, 0.40)
            rough = np.full_like(lu, 0.90)

        elif role == "cream_pink":
            top_m = np.clip((lv - 0.46) / 0.08, 0.0, 1.0)
            col = _mix(pink_w, cream_w, top_m)

        elif role == "pink_limb":
            col = pink_w
            wear = np.clip((0.18 - np.minimum(lu, 1.0 - lu)) / 0.14, 0.0, 1.0)
            col = _mix(col, GRIME_DARK[None, None, :], 0.40 * wear)
            rough = np.clip(0.68 + 0.20 * grime_m, 0.50, 0.90)
            metal = np.full_like(lu, 0.10)

        elif role == "cream_hand":
            col = cream_w
            tip_g = np.clip((lv - 0.72) / 0.20, 0.0, 1.0) * 0.45
            col = _mix(col, GRIME_OLIVE[None, None, :], tip_g)
            rough = np.clip(0.78 + 0.16 * grime_m, 0.60, 0.95)

        elif role == "cream_foot":
            pink_streak = np.clip((np.sin(lu * math.pi * 4.0 + 1.4 * n_big) - 0.20) / 0.45, 0.0, 1.0)
            col = _mix(cream_w, pink_w, 0.72 * pink_streak)
            floor_g = np.clip((0.30 - lv) / 0.22, 0.0, 1.0) * 0.50
            col = _mix(col, GRIME_DARK[None, None, :], floor_g)
            rough = np.clip(0.80 + 0.14 * grime_m, 0.62, 0.95)

        alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.40, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.14, 0.95)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 0.40)
        nrm[y0:y1, x0:x1] = _height_to_normal(hgt, strength=2.0)
        emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_DispensaryKiosk)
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
    bsdf.inputs["Emission Strength"].default_value = 1.15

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

    world = bpy.data.worlds.new("DispensaryKiosk_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.46)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.25, 2.15), t, 150.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -2.00, 1.45), t, 112.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 128.0, 1.6, (1.0, 0.97, 0.95))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  96.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.19, 0.18, 0.20), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="dispensary_kiosk_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.46))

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

    # Matched 3/4 matching dispensary_kiosk.jpg (slightly elevated front-left 3/4 showcasing smile, capsules & wave!)
    im_3q = render_view("matched_3q", (-0.64, -1.78, 0.84), (0.0, 0.0, 0.46), lens=50.0)
    # Front (-Y) straight-on view into pixel smile, 5 green capsules, chute & waving pose!
    im_front = render_view("front", (0.0, -1.90, 0.48), (0.0, 0.0, 0.46), lens=50.0)
    # Back/Side 3/4 showcasing 12-stripe scalloped circus umbrella canopy & hourglass cabinet!
    im_back_3q = render_view("side_back", (1.25, 1.48, 0.72), (0.0, 0.0, 0.46), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 9,880t | RIGHT: New Dispensary Kiosk)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "dispensary_kiosk":
            orig_obj = o
            orig_obj.name = "orig_dispensary_kiosk"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.66
    HERO_SCALE = SHELF_MAX_M  # Exact 0.601m Snap Caps shelf placement scale!
    X_SEP = 0.44
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.15), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(42, 22, 30), outline=(162, 232, 62))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 242), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (dispensary_kiosk.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Smile & Caps)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (24, 18, 22))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(56, 26, 38))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(158, 232, 56), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Dispensary Kiosk (dispensary_kiosk, Gallery #316, Caps) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 248, 242), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(228, 214, 220), font=f_sub,
    )

    row_meta = [
        ("COLOR", (134, 52, 76), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(52, 28, 38))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 244, 240), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(142, 186, 82), width=1)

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
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} low-poly retro-carnival capsule dispenser mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_dispensary_kiosk_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x 1024x1024 PBR textures ({UV_DILATION_PX}px UV gutter dilation)...")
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
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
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
    red_packed = round((1.0 - tri_count / ORIG_PACKED_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 316,
        "home": "caps",
        "collection": "Pocket Toys",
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
        "uv_gutter_dilation_px": UV_DILATION_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": SHELF_MAX_M,
        "origin_world": [0.0, 0.0, 0.0],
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
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": tri_count,
            "reduction_vs_raw_pct": red_raw,
            "reduction_vs_packed_pct": red_packed,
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
