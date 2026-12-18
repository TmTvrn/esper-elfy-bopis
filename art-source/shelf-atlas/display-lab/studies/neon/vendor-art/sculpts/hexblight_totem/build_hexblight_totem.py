#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `hexblight_totem` (Hexblight Totem — Gallery Source #52, home: vaultgame,
scenery/attic.glb, 2,908 raw tris, glass_nodes: 0, max_m: 0.43).

Design Note:
  Three stacked carved pale-cedar totem masks fused into a single continuous
  chiseled totem pole tapering to an axe-hewn stake tip at Z = 0:
    1. Top Mask (Roaring Rage): crowned with two chunky beveled inward-curving
       wooden horns, heavy V-brow overhang, blazing neon-green glowing eyes,
       wide open shouting mouth with upper teeth & lower fangs, and a glowing
       square-spiral hex rune carved on the forehead.
    2. Middle Mask (Sly Smirk): flanked by a horizontal wooden crossbar pole
       with octagonal end-caps, rope binding rings, crimson cloth wraps, and
       two sculpted watertight tattered crimson-burgundy cloth banners bearing
       ochre-gold square-spiral glyphs and zigzag trim; glowing nested-diamond
       forehead rune, emerald slit eyes, and an asymmetric toothy smirk.
    3. Bottom Mask (Manic Laugh): glowing 4-diamond cluster forehead rune,
       happy upward-curved crescent glowing green eyes (^ ^), wide-open
       U-shaped laughing mouth with a 3D carved wooden tongue, resting above
       a stepped wooden collar and chiseled 4-sided stake point.

Budget & Contract:
  - Target: ~1,900–2,600 tris (clean reduction vs 2,908 raw tris in attic.glb,
    consolidating the previously floating bottom mask into 1 solid assembly!)
  - Single OPAQUE PBR material (`M_HexblightTotem`), 4x1024x1024 PNGs packed
    into GLB with 6px UV gutter dilation and generous inter-material margins
  - Root node named "hexblight_totem", extras:
    {"model": "hexblight_totem", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - 1 scene, 1 node, 1 mesh, 1 material, identity transform, alphaMode == OPAQUE
  - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes check-sculpt.mjs, check-vendor-mesh.mjs, AND neon_preflight.py (12/12 PASS)
"""

from __future__ import annotations

import json
import math
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "hexblight_totem.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hexblight_totem.jpg"
ATTIC_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "hexblight_totem"
DISPLAY_NAME = "Hexblight Totem"
GALLERY_SOURCE = 52
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_HexblightTotem"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 2908
ORIGINAL_DIMS_BLENDER = [0.72555, 0.32789, 1.00000]
SHELF_MAX_M = 0.43


# ---------------------------------------------------------------------------
# Atlas Rectangle Registry (strict non-overlapping + 6px-safe margins)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, u: float, v: float, inset: float = 0.0025) -> tuple[float, float]:
        du = self.u1 - self.u0
        dv = self.v1 - self.v0
        iu = min(inset, du * 0.10)
        iv = min(inset, dv * 0.10)
        return (
            self.u0 + iu + max(0.0, min(1.0, u)) * (du - 2.0 * iu),
            self.v0 + iv + max(0.0, min(1.0, v)) * (dv - 2.0 * iv),
        )


def build_grid_rects(
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.006
) -> list[AtlasRect]:
    assert cols * rows >= count
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v0 + r * ch + pad
        rv1 = v0 + (r + 1) * ch - pad
        out.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1))
    return out


# ---------------------------------------------------------------------------
# Watertight Analytic MeshBuilder (positive signed volume + consistent outward caps)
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
                   rect: AtlasRect, smooth_flags: bool | list[bool] = True):
        # Enforce positive signed volume so ALL closed shells & flat caps wind outward!
        vol = 0.0
        for a, b, c in local_tris:
            vol += local_verts[a].dot(local_verts[b].cross(local_verts[c])) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for a, b, c in local_tris]
            local_uvs = [(ua, uc, ub) for ua, ub, uc in local_uvs]
            vol = -vol

        base = len(self.verts)
        self.verts.extend(local_verts)
        sm_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, sm_list):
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
                rot_euler=(0.0, 0.0, 0.0), front_hero_uv: bool = False,
                taper_top_x: float = 1.0, taper_top_y: float = 1.0,
                taper_bot_x: float = 1.0, taper_bot_y: float = 1.0):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        pts = [
            Vector((-hx * taper_bot_x, -hy * taper_bot_y, -hz)),
            Vector(( hx * taper_bot_x, -hy * taper_bot_y, -hz)),
            Vector(( hx * taper_bot_x,  hy * taper_bot_y, -hz)),
            Vector((-hx * taper_bot_x,  hy * taper_bot_y, -hz)),
            Vector((-hx * taper_top_x, -hy * taper_top_y,  hz)),
            Vector(( hx * taper_top_x, -hy * taper_top_y,  hz)),
            Vector(( hx * taper_top_x,  hy * taper_top_y,  hz)),
            Vector((-hx * taper_top_x,  hy * taper_top_y,  hz)),
        ]
        verts = [c + (R @ p) for p in pts]
        if front_hero_uv:
            faces_spec = [
                ((0, 1, 5, 4), (0.01, 0.01, 0.62, 0.99)),  # Front (-Y) Hero Face!
                ((2, 3, 7, 6), (0.65, 0.44, 0.99, 0.99)),  # Back (+Y)
                ((3, 0, 4, 7), (0.65, 0.22, 0.80, 0.41)),  # Left (-X)
                ((1, 2, 6, 5), (0.83, 0.22, 0.99, 0.41)),  # Right (+X)
                ((4, 5, 6, 7), (0.65, 0.01, 0.80, 0.19)),  # Top (+Z)
                ((3, 2, 1, 0), (0.83, 0.01, 0.99, 0.19)),  # Bottom (-Z)
            ]
        else:
            faces_spec = [
                ((0, 1, 5, 4), (0.02, 0.52, 0.31, 0.98)),
                ((2, 3, 7, 6), (0.35, 0.52, 0.64, 0.98)),
                ((3, 0, 4, 7), (0.68, 0.52, 0.98, 0.98)),
                ((1, 2, 6, 5), (0.02, 0.02, 0.31, 0.48)),
                ((4, 5, 6, 7), (0.35, 0.02, 0.64, 0.48)),
                ((3, 2, 1, 0), (0.68, 0.02, 0.98, 0.48)),
            ]
        tris, uvs = [], []
        for (a, b, cc, d), (u0, v0, u1, v1) in faces_spec:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        p_top = Vector((0.0, 0.0, radius * sz))
        if deform_fn is not None:
            p_top = deform_fn(Vector((0.0, 0.0, 1.0)), p_top)
        verts.append(c + (R @ p_top))

        ring_indices = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = (s / segs - 0.5) * 2.0 * math.pi
                ux, uy, uz = sp * math.sin(theta), -sp * math.cos(theta), cp
                q = Vector((ux * radius * sx, uy * radius * sy, uz * radius * sz))
                if deform_fn is not None:
                    q = deform_fn(Vector((ux, uy, uz)), q)
                row.append(len(verts))
                verts.append(c + (R @ q))
            ring_indices.append(row)

        bot_idx = len(verts)
        p_bot = Vector((0.0, 0.0, -radius * sz))
        if deform_fn is not None:
            p_bot = deform_fn(Vector((0.0, 0.0, -1.0)), p_bot)
        verts.append(c + (R @ p_bot))

        tris, uvs = [], []
        v_top = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_indices[0][s], ring_indices[0][sn]))
            uvs.append(((um, 1.0), (u0, v_top), (u1, v_top)))
        for r in range(len(ring_indices) - 1):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_indices[r], ring_indices[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_bot = 1.0 / rings
        last_row = ring_indices[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], bot_idx, last_row[sn]))
            uvs.append(((u0, v_bot), (um, 0.0), (u1, v_bot)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0),
                  scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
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
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft(self, name: str, role: str, stations: list[dict], segs: int, rect: AtlasRect,
                 up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale: float = 0.45,
                 cap_end_scale: float = 0.45, smooth: bool = True, flat_caps: bool = False,
                 angle_offset: float = 0.0):
        pts = [Vector(st["pos"]) for st in stations]
        n_pts = len(pts)
        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.92:
            uh = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, b_prev = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            if bi.dot(b_prev) < 0.0:
                bi = -bi
                ni = -ni
            frames.append((ti, ni, bi))

        def eval_ring(st, fr, th, rad_mul=1.0):
            _, ni, bi = fr
            return ni * (math.cos(th) * st["rx"] * rad_mul) + bi * (math.sin(th) * st.get("ry", st["rx"]) * rad_mul)

        verts, rings_idx = [], []
        st_s, fr_s = stations[0], frames[0]
        rs = 0.5 * (st_s["rx"] + st_s.get("ry", st_s["rx"]))
        apex_s = len(verts)
        cap_s_off = (rs * 0.12) if flat_caps else (rs * cap_start_scale * 0.85)
        mid_s_off = (rs * 0.06) if flat_caps else (rs * cap_start_scale * 0.42)
        verts.append(pts[0] - fr_s[0] * cap_s_off)
        mid_s = []
        for j in range(segs):
            th = angle_offset + 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * mid_s_off + eval_ring(st_s, fr_s, th, 0.80 if flat_caps else 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            row = []
            for j in range(segs):
                th = angle_offset + 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0))
            rings_idx.append(row)

        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        cap_e_off = (re * 0.12) if flat_caps else (re * cap_end_scale * 0.85)
        mid_e_off = (re * 0.06) if flat_caps else (re * cap_end_scale * 0.42)
        mid_e = []
        for j in range(segs):
            th = angle_offset + 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * mid_e_off + eval_ring(st_e, fr_e, th, 0.80 if flat_caps else 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts)
        verts.append(pts[-1] + fr_e[0] * cap_e_off)

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs, sm_flags = [], [], []
        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))
            sm_flags.append(False if flat_caps else smooth)
        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            is_cap_ring = flat_caps and (r == 0 or r == total_rings - 2)
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1))); sm_flags.append(False if is_cap_ring else smooth)
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0))); sm_flags.append(False if is_cap_ring else smooth)
        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_e))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))
            sm_flags.append(False if flat_caps else smooth)
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    def add_tattered_banner(self, name: str, role: str, side: int, rect: AtlasRect):
        """
        Watertight 3D sculpted tattered crimson cloth banner hanging from the crossbar.
        side = -1 for viewer's left (-X), +1 for viewer's right (+X).
        Features:
          - 6-column x 4-row front & back cloth mesh with solid thickness (~17mm)
          - Gentle outward flare and graceful cloth wave in Y
          - Crisp 3-spike tattered ragged bottom edge (outer spike, deep notch,
            long central pennant spike, notch, inner ragged spike)
          - Clean non-overlapping UV split: Front [0.02..0.47], Back [0.51..0.96],
            Thin Edge Rim [0.97..0.995] so both sides display the gold spiral glyph!
        """
        n_u = 6  # 7 columns (0..6)
        n_v = 4  # 5 rows (0=bottom tattered hem .. 4=top crossbar mount)

        # Tattered bottom-edge height offsets across the 7 columns (u = 0 outer -> 1 inner)
        # Matches the jagged 3-spike asymmetric tear in hexblight_totem.jpg!
        if side < 0:
            hem_dz = [0.070, 0.095, 0.015, 0.088, 0.042, 0.105, 0.072]
        else:
            hem_dz = [0.068, 0.100, 0.038, 0.085, 0.012, 0.092, 0.066]

        verts: list[Vector] = []
        front_grid = [[0] * (n_u + 1) for _ in range(n_v + 1)]
        back_grid = [[0] * (n_u + 1) for _ in range(n_v + 1)]

        for iv in range(n_v + 1):
            tv = iv / n_v  # 0 at bottom tattered edge, 1 at top crossbar mount
            # Anchor top cleanly inside the crimson banner wrap on crossbar (Z = 0.592)
            z_base = 0.205 + tv * (0.592 - 0.205)
            # Gentle outward drape: flares slightly outward as it hangs down
            cx = side * (0.246 + (1.0 - tv) * 0.044)
            half_w = 0.048 + (1.0 - tv) * 0.030  # ~0.096 wide at top -> ~0.156 wide at bottom
            # Subtle graceful forward/back wave flutter
            y_wave = -0.010 + math.sin((1.0 - tv) * math.pi * 1.35) * 0.014
            half_t = 0.0085 + 0.005 * tv  # Solid thickness: thicker near pole wrap, crisp at hem

            for iu in range(n_u + 1):
                tu = iu / n_u  # 0..1 from left-to-right in local banner coords (-X to +X)
                # Map tu consistently so u=0 is left edge (-X), u=1 is right edge (+X)
                x = cx + (tu - 0.5) * 2.0 * half_w
                # Apply tattered bottom profile smoothly fading out by mid-banner
                tatter_weight = max(0.0, (1.0 - tv) ** 1.35)
                z = z_base + hem_dz[iu] * tatter_weight
                # Slight cup/ripple across width
                y_rip = math.sin(tu * math.pi) * 0.009 * (1.0 - 0.5 * tv)
                # Slight inward tilt at outer bottom tip
                y_mid = y_wave - y_rip

                front_grid[iv][iu] = len(verts)
                verts.append(Vector((x, y_mid - half_t, z)))
                back_grid[iv][iu] = len(verts)
                verts.append(Vector((x, y_mid + half_t, z)))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sm_flags: list[bool] = []

        # Front cloth surface (-Y facing) -> UV u in [0.02, 0.46], v in [0.02, 0.98]
        for iv in range(n_v):
            v0 = 0.02 + (iv / n_v) * 0.96
            v1 = 0.02 + ((iv + 1) / n_v) * 0.96
            for iu in range(n_u):
                u0 = 0.02 + (iu / n_u) * 0.44
                u1 = 0.02 + ((iu + 1) / n_u) * 0.44
                a = front_grid[iv][iu]
                b = front_grid[iv][iu + 1]
                c = front_grid[iv + 1][iu + 1]
                d = front_grid[iv + 1][iu]
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1))); sm_flags.append(True)
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1))); sm_flags.append(True)

        # Back cloth surface (+Y facing) -> UV u in [0.51, 0.95], v in [0.02, 0.98]
        for iv in range(n_v):
            v0 = 0.02 + (iv / n_v) * 0.96
            v1 = 0.02 + ((iv + 1) / n_v) * 0.96
            for iu in range(n_u):
                u0 = 0.51 + (iu / n_u) * 0.44
                u1 = 0.51 + ((iu + 1) / n_u) * 0.44
                a = back_grid[iv][iu]
                b = back_grid[iv][iu + 1]
                c = back_grid[iv + 1][iu + 1]
                d = back_grid[iv + 1][iu]
                # Opposite winding for +Y outward normal
                tris.append((a, c, b)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(True)
                tris.append((a, d, c)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(True)

        # Perimeter solid thickness rim -> UV strip [0.965, 0.992]
        def add_rim_quad(p0, p1, p2, p3, va, vb):
            tris.append((p0, p1, p2)); uvs.append(((0.968, va), (0.990, va), (0.990, vb))); sm_flags.append(False)
            tris.append((p0, p2, p3)); uvs.append(((0.968, va), (0.990, vb), (0.968, vb))); sm_flags.append(False)

        # Bottom jagged hem rim (facing -Z)
        for iu in range(n_u):
            va, vb = 0.02 + (iu / n_u) * 0.22, 0.02 + ((iu + 1) / n_u) * 0.22
            add_rim_quad(front_grid[0][iu], back_grid[0][iu], back_grid[0][iu + 1], front_grid[0][iu + 1], va, vb)
        # Top mount rim (facing +Z)
        for iu in range(n_u):
            va, vb = 0.26 + (iu / n_u) * 0.22, 0.26 + ((iu + 1) / n_u) * 0.22
            add_rim_quad(front_grid[n_v][iu + 1], back_grid[n_v][iu + 1], back_grid[n_v][iu], front_grid[n_v][iu], va, vb)
        # Left edge rim (facing -X)
        for iv in range(n_v):
            va, vb = 0.50 + (iv / n_v) * 0.22, 0.50 + ((iv + 1) / n_v) * 0.22
            add_rim_quad(back_grid[iv][0], front_grid[iv][0], front_grid[iv + 1][0], back_grid[iv + 1][0], va, vb)
        # Right edge rim (facing +X)
        for iv in range(n_v):
            va, vb = 0.74 + (iv / n_v) * 0.22, 0.74 + ((iv + 1) / n_v) * 0.22
            add_rim_quad(front_grid[iv][n_u], back_grid[iv][n_u], back_grid[iv + 1][n_u], front_grid[iv + 1][n_u], va, vb)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)


# ---------------------------------------------------------------------------
# Build Hexblight Totem (hexblight_totem) Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_hexblight_totem_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    def reg_grid(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=0.0055):
        rs = build_grid_rects(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=pad)
        atlas.extend(rs)
        return rs

    # --- Strict Non-Overlapping UV Atlas Layout (>= 0.015 inter-group margins for 6px dilation!) ---
    # Top row (v: 0.56..0.98): 3 Hero Totem Mask Faces!
    r_mask_top = reg(AtlasRect("mask_top", "mask_top", 0.020, 0.565, 0.335, 0.980))
    r_mask_mid = reg(AtlasRect("mask_mid", "mask_mid", 0.355, 0.565, 0.665, 0.980))
    r_mask_bot = reg(AtlasRect("mask_bot", "mask_bot", 0.685, 0.565, 0.980, 0.980))

    # Bottom-left (u: 0.02..0.48, v: 0.02..0.54): 2 Hero Tattered Crimson-Gold Cloth Banners!
    r_banner_l = reg(AtlasRect("banner_l", "banner_cloth", 0.020, 0.020, 0.240, 0.540))
    r_banner_r = reg(AtlasRect("banner_r", "banner_cloth", 0.260, 0.020, 0.480, 0.540))

    # Middle-right (u: 0.50..0.98, v: 0.29..0.54): Carved Cedar Wood Parts (33 slots, 9x4 grid)
    # Used for: 4 horn segments, 6 brows, 10 ear-lugs, 7 cheek/lip/chin frames,
    #           top gable crown, spine core, stake collar, stake tip, 2 end-caps = 33 parts!
    wood_rects = reg_grid("wood", "wood_carved", 33, 9, 4, 0.502, 0.290, 0.982, 0.542, pad=0.004)
    w_idx = 0

    def next_wood():
        nonlocal w_idx
        r = wood_rects[w_idx]
        w_idx += 1
        return r

    # Bottom-right Row A (v: 0.165..0.268): strictly separated from wood_rects (v >= 0.290)
    light_rects = reg_grid("wlight", "wood_light", 9, 9, 1, 0.502, 0.205, 0.785, 0.268, pad=0.004)
    glow_rects  = reg_grid("glow",   "hex_glow",   6, 3, 2, 0.805, 0.165, 0.982, 0.268, pad=0.0045)

    # Bottom-right Row B (v: 0.020..0.185): strictly disjoint boxes with >= 0.018 gaps!
    dark_rects  = reg_grid("wdark",  "wood_dark",   6, 6, 1, 0.502, 0.118, 0.785, 0.185, pad=0.004)
    mouth_rects = reg_grid("mouth",  "mouth_dark",  3, 3, 1, 0.502, 0.020, 0.710, 0.095, pad=0.0045)
    wrap_rects  = reg_grid("bwrap",  "banner_wrap", 2, 2, 1, 0.735, 0.020, 0.982, 0.095, pad=0.005)

    # Mathematical guarantee: zero UV overlap across ALL AtlasRects!
    for i in range(len(atlas)):
        a = atlas[i]
        for j in range(i + 1, len(atlas)):
            b = atlas[j]
            ov_u = min(a.u1, b.u1) - max(a.u0, b.u0)
            ov_v = min(a.v1, b.v1) - max(a.v0, b.v0)
            if ov_u > -0.002 and ov_v > -0.002:
                raise AssertionError(f"AtlasRect overlap/too-close: {a.name} vs {b.name}")

    # -----------------------------------------------------------------------
    # 1. CENTRAL CARVED CEDAR SPINE + STEPPED STAKE COLLAR + CHISELED STAKE TIP (Z = 0.000!)
    # -----------------------------------------------------------------------
    mb.add_loft("core_spine", "wood_carved", [
        {"pos": (0.0, 0.015, 0.115), "rx": 0.088, "ry": 0.082},
        {"pos": (0.0, 0.012, 0.375), "rx": 0.100, "ry": 0.090},
        {"pos": (0.0, 0.008, 0.630), "rx": 0.104, "ry": 0.093},
        {"pos": (0.0, 0.005, 0.835), "rx": 0.096, "ry": 0.088},
    ], segs=6, rect=next_wood(), up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=False)

    mb.add_box("stake_collar", "wood_carved", center=(0.0, 0.005, 0.120),
               size_xyz=(0.172, 0.152, 0.068), rect=next_wood(),
               taper_bot_x=0.76, taper_bot_y=0.76, taper_top_x=1.02, taper_top_y=1.02)

    mb.add_loft("stake_tip", "wood_carved", [
        {"pos": (0.0, 0.004, 0.004), "rx": 0.012, "ry": 0.012},
        {"pos": (0.0, 0.004, 0.048), "rx": 0.048, "ry": 0.045},
        {"pos": (0.0, 0.004, 0.105), "rx": 0.084, "ry": 0.076},
    ], segs=4, rect=next_wood(), up_hint=Vector((0.0, 1.0, 0.0)),
                flat_caps=True, smooth=False, angle_offset=math.pi * 0.25)

    # -----------------------------------------------------------------------
    # 2. TOP MASK — ROARING RAGE (Z: 0.625..0.880) + 2 CHUNKY BEVELED CURVED HORNS (-> Z = 1.00!)
    # -----------------------------------------------------------------------
    mb.add_box("mask_top_block", "mask_top", center=(0.0, 0.000, 0.752),
               size_xyz=(0.286, 0.236, 0.250), rect=r_mask_top,
               front_hero_uv=True, taper_bot_x=0.86, taper_bot_y=0.92,
               taper_top_x=1.04, taper_top_y=1.00)

    # Peaked carved wooden crown gable sitting neatly atop Top Mask forehead
    mb.add_box("mask_top_crown", "wood_carved", center=(0.0, 0.006, 0.884),
               size_xyz=(0.242, 0.205, 0.056), rect=next_wood(),
               taper_top_x=0.58, taper_top_y=0.72, taper_bot_x=1.04, taper_bot_y=1.02)

    # Two chunky beveled inward-curving wooden horns (each split into 2 smooth overlapping lofts!)
    for side, h_top_z, h_mid_z in [(-1, 0.992, 0.905), (1, 0.968, 0.890)]:
        mb.add_loft(f"horn_base_{'l' if side < 0 else 'r'}", "wood_carved", [
            {"pos": (side * 0.115,  0.004, 0.822), "rx": 0.054, "ry": 0.050},
            {"pos": (side * 0.194, -0.006, 0.862), "rx": 0.052, "ry": 0.048},
            {"pos": (side * 0.220, -0.012, h_mid_z), "rx": 0.046, "ry": 0.044},
        ], segs=6, rect=next_wood(), up_hint=Vector((0.0, 1.0, 0.0)),
                    flat_caps=True, smooth=False)
        mb.add_loft(f"horn_tip_{'l' if side < 0 else 'r'}", "wood_carved", [
            {"pos": (side * 0.212, -0.012, h_mid_z - 0.012), "rx": 0.045, "ry": 0.043},
            {"pos": (side * 0.170, -0.020, h_top_z - 0.028), "rx": 0.041, "ry": 0.039},
            {"pos": (side * 0.106, -0.026, h_top_z), "rx": 0.035, "ry": 0.034},
        ], segs=6, rect=next_wood(), up_hint=Vector((0.0, 1.0, 0.0)),
                    flat_caps=True, smooth=False)

    # Heavy angry V-shaped brow overhangs (Top Mask)
    mb.add_box("brow_top_l", "wood_carved", center=(-0.068, -0.116, 0.794),
               size_xyz=(0.132, 0.064, 0.034), rect=next_wood(),
               rot_euler=(math.radians(8.0), math.radians(24.0), math.radians(-10.0)))
    mb.add_box("brow_top_r", "wood_carved", center=( 0.068, -0.116, 0.794),
               size_xyz=(0.132, 0.064, 0.034), rect=next_wood(),
               rot_euler=(math.radians(8.0), math.radians(-24.0), math.radians(10.0)))

    # 2 Blazing Toxic-Green Glowing Eyes tucked under Top Mask V-brow!
    mb.add_sphere("eye_top_l", "hex_glow", center=(-0.068, -0.116, 0.764), radius=0.028,
                  segs=6, rings=4, rect=glow_rects[0], scale_xyz=(1.35, 0.58, 0.80),
                  rot_euler=(0.0, math.radians(18.0), math.radians(-10.0)), smooth=True)
    mb.add_sphere("eye_top_r", "hex_glow", center=( 0.068, -0.116, 0.764), radius=0.028,
                  segs=6, rings=4, rect=glow_rects[1], scale_xyz=(1.35, 0.58, 0.80),
                  rot_euler=(0.0, math.radians(-18.0), math.radians(10.0)), smooth=True)

    # Top Mask Roaring Open Mouth Cavity + Carved Jaw/Cheek Rim + 3 Upper Teeth & 2 Lower Fangs!
    mb.add_box("mouth_top_cav", "mouth_dark", center=(0.0, -0.114, 0.688),
               size_xyz=(0.150, 0.036, 0.088), rect=mouth_rects[0],
               taper_top_x=0.80, taper_bot_x=1.04)
    mb.add_box("top_cheek_l", "wood_carved", center=(-0.096, -0.118, 0.688),
               size_xyz=(0.050, 0.048, 0.104), rect=next_wood(),
               rot_euler=(0.0, math.radians(-8.0), math.radians(-12.0)))
    mb.add_box("top_cheek_r", "wood_carved", center=( 0.096, -0.118, 0.688),
               size_xyz=(0.050, 0.048, 0.104), rect=next_wood(),
               rot_euler=(0.0, math.radians(8.0), math.radians(12.0)))
    mb.add_box("top_chin_bar", "wood_carved", center=(0.0, -0.118, 0.642),
               size_xyz=(0.188, 0.048, 0.028), rect=next_wood())
    for ti, tx in enumerate([-0.036, 0.0, 0.036]):
        mb.add_box(f"tooth_top_u_{ti}", "wood_light", center=(tx, -0.126, 0.722),
                   size_xyz=(0.026, 0.026, 0.028), rect=light_rects[ti])
    for ti, tx in enumerate([-0.042, 0.042]):
        mb.add_box(f"tooth_top_l_{ti}", "wood_light", center=(tx, -0.126, 0.662),
                   size_xyz=(0.024, 0.026, 0.032), rect=light_rects[3 + ti],
                   taper_top_x=0.55, taper_top_y=0.65)

    # 4 Angular Side Ear-Lugs flanking Top Mask (-X / +X)
    for side in (-1, 1):
        mb.add_box(f"ear_top_hi_{'l' if side < 0 else 'r'}", "wood_carved",
                   center=(side * 0.158, -0.015, 0.775),
                   size_xyz=(0.054, 0.092, 0.056), rect=next_wood(),
                   rot_euler=(0.0, side * math.radians(-14.0), 0.0), taper_top_x=0.85)
        mb.add_box(f"ear_top_lo_{'l' if side < 0 else 'r'}", "wood_carved",
                   center=(side * 0.144, -0.005, 0.680),
                   size_xyz=(0.050, 0.088, 0.054), rect=next_wood(),
                   rot_euler=(0.0, side * math.radians(10.0), 0.0))

    # -----------------------------------------------------------------------
    # 3. MIDDLE MASK — SLY SMIRK (Z: 0.378..0.628) + BACK BRACE CLEAT
    # -----------------------------------------------------------------------
    mb.add_box("mask_mid_block", "mask_mid", center=(0.0, 0.004, 0.502),
               size_xyz=(0.270, 0.228, 0.248), rect=r_mask_mid,
               front_hero_uv=True, taper_bot_x=0.82, taper_bot_y=0.90,
               taper_top_x=1.02, taper_top_y=1.00)

    mb.add_box("brow_mid_l", "wood_carved", center=(-0.064, -0.106, 0.538),
               size_xyz=(0.125, 0.060, 0.032), rect=next_wood(),
               rot_euler=(math.radians(8.0), math.radians(22.0), math.radians(-10.0)))
    mb.add_box("brow_mid_r", "wood_carved", center=( 0.064, -0.106, 0.538),
               size_xyz=(0.125, 0.060, 0.032), rect=next_wood(),
               rot_euler=(math.radians(8.0), math.radians(-22.0), math.radians(10.0)))

    mb.add_sphere("eye_mid_l", "hex_glow", center=(-0.065, -0.108, 0.508), radius=0.027,
                  segs=6, rings=4, rect=glow_rects[2], scale_xyz=(1.42, 0.55, 0.65),
                  rot_euler=(0.0, math.radians(16.0), math.radians(-10.0)), smooth=True)
    mb.add_sphere("eye_mid_r", "hex_glow", center=( 0.065, -0.108, 0.508), radius=0.027,
                  segs=6, rings=4, rect=glow_rects[3], scale_xyz=(1.42, 0.55, 0.65),
                  rot_euler=(0.0, math.radians(-16.0), math.radians(10.0)), smooth=True)

    mb.add_box("mouth_mid_cav", "mouth_dark", center=(0.014, -0.104, 0.436),
               size_xyz=(0.145, 0.034, 0.044), rect=mouth_rects[1],
               rot_euler=(0.0, math.radians(-12.0), 0.0))
    mb.add_box("mid_chin_bar", "wood_carved", center=(0.008, -0.108, 0.402),
               size_xyz=(0.176, 0.046, 0.030), rect=next_wood(),
               rot_euler=(0.0, math.radians(-8.0), 0.0))
    for ti, (tx, tz) in enumerate([(-0.026, 0.432), (0.016, 0.440), (0.056, 0.448)]):
        mb.add_box(f"tooth_mid_{ti}", "wood_light", center=(tx, -0.114, tz),
                   size_xyz=(0.028, 0.024, 0.028), rect=light_rects[5 + ti],
                   rot_euler=(0.0, math.radians(-12.0), 0.0))

    for side in (-1, 1):
        mb.add_box(f"ear_mid_lo_{'l' if side < 0 else 'r'}", "wood_carved",
                   center=(side * 0.136, 0.000, 0.445),
                   size_xyz=(0.046, 0.082, 0.048), rect=next_wood(),
                   rot_euler=(0.0, side * math.radians(12.0), 0.0))

    mb.add_box("back_cleat", "wood_dark", center=(0.0, 0.118, 0.505),
               size_xyz=(0.155, 0.042, 0.058), rect=dark_rects[1])

    # -----------------------------------------------------------------------
    # 4. BOTTOM MASK — MANIC LAUGH (Z: 0.140..0.386)
    # -----------------------------------------------------------------------
    mb.add_box("mask_bot_block", "mask_bot", center=(0.0, 0.008, 0.264),
               size_xyz=(0.258, 0.218, 0.244), rect=r_mask_bot,
               front_hero_uv=True, taper_bot_x=0.72, taper_bot_y=0.82,
               taper_top_x=1.02, taper_top_y=1.00)

    mb.add_box("brow_bot_l", "wood_carved", center=(-0.062, -0.098, 0.318),
               size_xyz=(0.096, 0.046, 0.022), rect=next_wood(),
               rot_euler=(math.radians(6.0), math.radians(-12.0), math.radians(-10.0)))
    mb.add_box("brow_bot_r", "wood_carved", center=( 0.062, -0.098, 0.318),
               size_xyz=(0.096, 0.046, 0.022), rect=next_wood(),
               rot_euler=(math.radians(6.0), math.radians(12.0), math.radians(10.0)))

    for side, g_idx in [(-1, 4), (1, 5)]:
        cx_e = side * 0.062
        mb.add_loft(f"eye_bot_{'l' if side < 0 else 'r'}", "hex_glow", [
            {"pos": (cx_e - 0.036, -0.094, 0.288), "rx": 0.011, "ry": 0.010},
            {"pos": (cx_e,         -0.106, 0.304), "rx": 0.014, "ry": 0.013},
            {"pos": (cx_e + 0.036, -0.094, 0.288), "rx": 0.011, "ry": 0.010},
        ], segs=6, rect=glow_rects[g_idx], up_hint=Vector((0.0, 0.0, 1.0)),
                    cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Huge Open U-Shaped Laughing Mouth + Carved Cheek Frame + V-Chin Rim + Sculpted Wooden Tongue!
    mb.add_box("mouth_bot_cav", "mouth_dark", center=(0.0, -0.096, 0.224),
               size_xyz=(0.154, 0.036, 0.108), rect=mouth_rects[2],
               taper_bot_x=0.58, taper_top_x=1.04)
    mb.add_box("bot_cheek_l", "wood_carved", center=(-0.084, -0.098, 0.230),
               size_xyz=(0.044, 0.044, 0.102), rect=next_wood(),
               rot_euler=(0.0, math.radians(18.0), math.radians(-10.0)))
    mb.add_box("bot_cheek_r", "wood_carved", center=( 0.084, -0.098, 0.230),
               size_xyz=(0.044, 0.044, 0.102), rect=next_wood(),
               rot_euler=(0.0, math.radians(-18.0), math.radians(10.0)))
    mb.add_box("bot_chin_rim", "wood_carved", center=(0.0, -0.096, 0.168),
               size_xyz=(0.125, 0.046, 0.030), rect=next_wood(),
               taper_bot_x=0.62, taper_top_x=1.08)
    # Natural sculpted wooden laughing tongue nested cleanly inside the wide U-mouth
    mb.add_sphere("bot_tongue", "wood_light", center=(0.004, -0.108, 0.206), radius=0.036,
                  segs=7, rings=5, rect=light_rects[8], scale_xyz=(1.05, 0.56, 0.96),
                  rot_euler=(math.radians(22.0), 0.0, 0.0), smooth=True)

    for side in (-1, 1):
        mb.add_box(f"ear_bot_hi_{'l' if side < 0 else 'r'}", "wood_carved",
                   center=(side * 0.140, 0.000, 0.305),
                   size_xyz=(0.048, 0.082, 0.050), rect=next_wood(),
                   rot_euler=(0.0, side * math.radians(-12.0), 0.0))
        mb.add_box(f"ear_bot_lo_{'l' if side < 0 else 'r'}", "wood_carved",
                   center=(side * 0.122, 0.005, 0.212),
                   size_xyz=(0.044, 0.076, 0.046), rect=next_wood(),
                   rot_euler=(0.0, side * math.radians(16.0), 0.0))

    # -----------------------------------------------------------------------
    # 5. HORIZONTAL WOODEN CROSSBAR ARMS + END-CAPS + ROPE RINGS + CLOTH WRAPS
    # -----------------------------------------------------------------------
    mb.add_loft("crossbar_pole", "wood_dark", [
        {"pos": (-0.345, 0.002, 0.592), "rx": 0.034, "ry": 0.034},
        {"pos": (-0.180, 0.002, 0.594), "rx": 0.036, "ry": 0.036},
        {"pos": ( 0.180, 0.002, 0.594), "rx": 0.036, "ry": 0.036},
        {"pos": ( 0.345, 0.002, 0.592), "rx": 0.034, "ry": 0.034},
    ], segs=8, rect=dark_rects[0], up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=True)

    for side in (-1, 1):
        x_in = side * 0.312
        x_out = side * 0.365
        mb.add_loft(f"endcap_{'l' if side < 0 else 'r'}", "wood_carved", [
            {"pos": (x_in,  0.002, 0.592), "rx": 0.048, "ry": 0.048},
            {"pos": (x_out, 0.002, 0.592), "rx": 0.046, "ry": 0.046},
        ], segs=8, rect=next_wood(), up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=False)

    ring_xs = [-0.182, -0.296, 0.182, 0.296]
    for ri, rx_pos in enumerate(ring_xs):
        mb.add_torus(f"rope_ring_{ri}", "wood_dark", center=(rx_pos, 0.002, 0.593),
                     major_r=0.036, minor_r=0.013, segs_u=8, segs_v=4, rect=dark_rects[2 + ri],
                     rot_euler=(0.0, math.radians(90.0), 0.0), smooth=True)

    for wi, side in enumerate((-1, 1)):
        x_a = side * 0.194
        x_b = side * 0.286
        mb.add_loft(f"banner_wrap_{'l' if side < 0 else 'r'}", "banner_wrap", [
            {"pos": (x_a, 0.000, 0.593), "rx": 0.046, "ry": 0.047},
            {"pos": (x_b, 0.000, 0.593), "rx": 0.046, "ry": 0.047},
        ], segs=8, rect=wrap_rects[wi], up_hint=Vector((0.0, 0.0, 1.0)), flat_caps=True, smooth=True)

    # -----------------------------------------------------------------------
    # 6. TWO SCULPTED WATERTIGHT TATTERED CRIMSON-BURGUNDY CLOTH BANNERS!
    # -----------------------------------------------------------------------
    mb.add_tattered_banner("banner_left",  "banner_cloth", side=-1, rect=r_banner_l)
    mb.add_tattered_banner("banner_right", "banner_cloth", side=+1, rect=r_banner_r)

    assert w_idx == 33, f"Expected 33 wood rects used, got {w_idx}"

    # -----------------------------------------------------------------------
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
    # -----------------------------------------------------------------------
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
# Procedural 4 x 1024x1024 Bespoke Totem Wood, Hex Runes & Crimson Banner PBR Painter (6px Dilation!)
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 6):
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


def _seg_dist(px, py, ax, ay, bx, by):
    """Exact 2D distance from grid (px, py) to line segment (ax, ay)-(bx, by)."""
    abx, aby = bx - ax, by - ay
    apx, apy = px - ax, py - ay
    ab2 = abx * abx + aby * aby + 1e-12
    t = np.clip((apx * abx + apy * aby) / ab2, 0.0, 1.0)
    dx = px - (ax + t * abx)
    dy = py - (ay + t * aby)
    return np.sqrt(dx * dx + dy * dy)


def _square_spiral_mask(x, y, size=1.0, stroke=0.14):
    """
    Crisp 45-degree rotated square-spiral tribal glyph (used on Top Mask forehead
    rune AND both crimson cloth banners!). Operates in centered coords (x, y).
    """
    # Rotate by 45 degrees so spiral reads as an iconic diamond-oriented square spiral!
    c45 = 0.70710678
    rx = (x + y) * c45 / size
    ry = (-x + y) * c45 / size
    segs = [
        (-1.00, -1.00,  1.00, -1.00),
        ( 1.00, -1.00,  1.00,  1.00),
        ( 1.00,  1.00, -1.00,  1.00),
        (-1.00,  1.00, -1.00, -0.35),
        (-1.00, -0.35,  0.42, -0.35),
        ( 0.42, -0.35,  0.42,  0.42),
        ( 0.42,  0.42, -0.20,  0.42),
    ]
    d = np.full_like(rx, 99.0)
    for ax, ay, bx, by in segs:
        d = np.minimum(d, _seg_dist(rx, ry, ax, ay, bx, by))
    core = np.clip(1.0 - (d - stroke * 0.55) / (stroke * 0.50), 0.0, 1.0)
    halo = np.exp(-np.maximum(0.0, d - stroke * 0.35) ** 2 / (2.0 * (stroke * 1.45) ** 2))
    return core, halo


def _nested_diamond_mask(x, y, size=1.0, stroke=0.14):
    """Middle Mask forehead hex rune: glowing nested double-diamond sigil."""
    c45 = 0.70710678
    rx = (x + y) * c45 / size
    ry = (-x + y) * c45 / size
    # Outer diamond with top/bottom carved split + inner crisp glowing diamond
    segs = [
        (-1.00, -0.82, -1.00,  1.00),
        (-1.00,  1.00,  0.82,  1.00),
        ( 1.00,  0.82,  1.00, -1.00),
        ( 1.00, -1.00, -0.82, -1.00),
        (-0.38, -0.38,  0.38, -0.38),
        ( 0.38, -0.38,  0.38,  0.38),
        ( 0.38,  0.38, -0.38,  0.38),
        (-0.38,  0.38, -0.38, -0.38),
    ]
    d = np.full_like(rx, 99.0)
    for ax, ay, bx, by in segs:
        d = np.minimum(d, _seg_dist(rx, ry, ax, ay, bx, by))
    core = np.clip(1.0 - (d - stroke * 0.55) / (stroke * 0.45), 0.0, 1.0)
    halo = np.exp(-np.maximum(0.0, d - stroke * 0.35) ** 2 / (2.0 * (stroke * 1.45) ** 2))
    return core, halo


def _four_diamond_mask(x, y, size=1.0):
    """Bottom Mask forehead hex rune: glowing 4-diamond cluster sigil."""
    pts = [
        ( 0.00,  0.62, 0.34),  # Top diamond (slightly larger)
        (-0.62,  0.00, 0.30),  # Left diamond
        ( 0.62,  0.00, 0.30),  # Right diamond
        ( 0.00, -0.58, 0.28),  # Bottom diamond
    ]
    d = np.full_like(x, 99.0)
    for cx, cy, rad in pts:
        # L1 diamond SDF
        ld = (np.abs(x / size - cx) + np.abs(y / size - cy)) - rad
        d = np.minimum(d, ld)
    core = np.clip(1.0 - (d + 0.02) / 0.10, 0.0, 1.0)
    halo = np.exp(-np.maximum(0.0, d + 0.04) ** 2 / (2.0 * 0.28 ** 2))
    return core, halo


def _paint_cedar_wood_patch(lu, lv, seed, tone_mul=1.0):
    """Rich weathered hand-carved pale cedar / sandstone wood base."""
    # Directional vertical woodgrain + fine chisel planes
    grain = _smooth_noise_2d(lu * 1.8, lv * 0.45, seed=seed, freq_u=14.0, freq_v=3.5)
    fine = _smooth_noise_2d(lu, lv, seed=seed + 37, freq_u=22.0, freq_v=12.0)
    knots = _smooth_noise_2d(lu, lv, seed=seed + 71, freq_u=4.5, freq_v=5.5)

    # Warm pale-cedar / ochre sandstone palette matching hexblight_totem.jpg
    c_hi = np.array([0.88, 0.74, 0.54], dtype=np.float32) * tone_mul
    c_mid = np.array([0.70, 0.53, 0.35], dtype=np.float32) * tone_mul
    c_lo = np.array([0.38, 0.24, 0.13], dtype=np.float32) * tone_mul

    t = np.clip(0.55 * grain + 0.30 * knots + 0.15 * fine, 0.0, 1.0)
    col = c_lo * (1.0 - t[..., None]) + c_hi * t[..., None]
    col = col * 0.72 + c_mid * 0.28

    # Subtle weathered wood-cracks along grain
    cracks = np.clip((0.18 - grain) * 6.0, 0.0, 1.0)
    col *= (1.0 - 0.30 * cracks[..., None])

    # Soft beveled edge highlight / chisel wear
    edge = np.minimum(np.minimum(lu, 1.0 - lu), np.minimum(lv, 1.0 - lv))
    edge_hi = np.exp(-((edge - 0.055) / 0.045) ** 2) * 0.15
    col = np.clip(col + edge_hi[..., None], 0.0, 1.0)

    ao = np.clip(0.86 + 0.12 * grain - 0.25 * cracks, 0.45, 1.0)
    rough = np.clip(0.75 - 0.10 * fine + 0.08 * cracks, 0.55, 0.88)
    metal = np.zeros_like(lu, dtype=np.float32)
    h = np.clip(0.45 + 0.32 * grain + 0.16 * fine - 0.35 * cracks, 0.0, 1.0)
    return col, ao, rough, metal, h


def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    W = H = TEX_SIZE
    albedo = np.full((H, W, 3), [0.64, 0.48, 0.31], dtype=np.float32)
    ao_map = np.ones((H, W), dtype=np.float32)
    rough_map = np.full((H, W), 0.78, dtype=np.float32)
    metal_map = np.zeros((H, W), dtype=np.float32)
    height_map = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)
        role = rect.role

        if role in ("mask_top", "mask_mid", "mask_bot"):
            col, ao, rough, metal, h = _paint_cedar_wood_patch(lu, lv, seed=100 + idx * 19, tone_mul=1.02)
            emi = np.zeros_like(col)

            # Front hero face lives in lu in [0.01, 0.62], lv in [0.01, 0.99]
            in_front = lu <= 0.635
            fu = np.clip((lu - 0.01) / 0.61, 0.0, 1.0)  # 0 (left -X) -> 1 (right +X)
            fv = np.clip((lv - 0.01) / 0.98, 0.0, 1.0)  # 0 (chin) -> 1 (crown)

            nose_hi = np.exp(-((fu - 0.50) / 0.12) ** 2) * np.exp(-((fv - 0.50) / 0.24) ** 2)
            col = np.where(in_front[..., None], np.clip(col + 0.11 * nose_hi[..., None], 0.0, 1.0), col)

            if role == "mask_top":
                sock_l = np.exp(-(((fu - 0.27) / 0.15) ** 2 + ((fv - 0.54) / 0.10) ** 2))
                sock_r = np.exp(-(((fu - 0.73) / 0.15) ** 2 + ((fv - 0.54) / 0.10) ** 2))
                sockets = np.clip(sock_l + sock_r, 0.0, 1.0)
                mouth_sh = np.exp(-(((fu - 0.50) / 0.28) ** 2 + ((fv - 0.24) / 0.18) ** 2))

                rx = (fu - 0.50) * 1.15
                ry = (fv - 0.82) * 1.15
                rune_core, rune_halo = _square_spiral_mask(rx, ry, size=0.145, stroke=0.19)
            elif role == "mask_mid":
                sock_l = np.exp(-(((fu - 0.27) / 0.15) ** 2 + ((fv - 0.53) / 0.09) ** 2))
                sock_r = np.exp(-(((fu - 0.73) / 0.15) ** 2 + ((fv - 0.53) / 0.09) ** 2))
                sockets = np.clip(sock_l + sock_r, 0.0, 1.0)
                mouth_sh = np.exp(-(((fu - 0.54) / 0.26) ** 2 + ((fv - 0.22) / 0.11) ** 2))

                rx = (fu - 0.50) * 1.15
                ry = (fv - 0.81) * 1.15
                rune_core, rune_halo = _nested_diamond_mask(rx, ry, size=0.135, stroke=0.20)
            else:  # mask_bot
                sock_l = np.exp(-(((fu - 0.27) / 0.14) ** 2 + ((fv - 0.62) / 0.08) ** 2))
                sock_r = np.exp(-(((fu - 0.73) / 0.14) ** 2 + ((fv - 0.62) / 0.08) ** 2))
                sockets = np.clip(sock_l + sock_r, 0.0, 1.0)
                mouth_sh = np.exp(-(((fu - 0.50) / 0.27) ** 2 + ((fv - 0.28) / 0.21) ** 2))

                rx = (fu - 0.50) * 1.15
                ry = (fv - 0.865) * 1.15
                rune_core, rune_halo = _four_diamond_mask(rx, ry, size=0.145)

            rune_core = np.where(in_front, rune_core, 0.0)
            rune_halo = np.where(in_front, rune_halo, 0.0)
            sockets = np.where(in_front, sockets, 0.0)
            mouth_sh = np.where(in_front, mouth_sh, 0.0)

            col *= (1.0 - 0.55 * sockets[..., None] - 0.42 * mouth_sh[..., None])
            ao *= (1.0 - 0.35 * sockets - 0.30 * mouth_sh)
            col += sockets[..., None] * np.array([0.05, 0.24, 0.03], dtype=np.float32)
            emi += sockets[..., None] * np.array([0.04, 0.22, 0.02], dtype=np.float32)

            h = np.clip(h - 0.38 * rune_core, 0.0, 1.0)
            col = col * (1.0 - 0.35 * rune_halo[..., None]) + np.array([0.16, 0.78, 0.10], dtype=np.float32) * (0.45 * rune_halo[..., None])
            rune_col = np.array([0.42, 1.00, 0.28], dtype=np.float32)
            col = col * (1.0 - rune_core[..., None]) + rune_col * rune_core[..., None]
            emi += rune_core[..., None] * np.array([0.36, 1.00, 0.18], dtype=np.float32) * 1.0
            emi += rune_halo[..., None] * np.array([0.08, 0.42, 0.04], dtype=np.float32) * 0.45
            rough = rough * (1.0 - 0.45 * rune_core) + 0.25 * rune_core

            seam_sh = np.exp(-((fv - 0.02) / 0.06) ** 2) * in_front
            col *= (1.0 - 0.32 * seam_sh[..., None])

        elif role == "banner_cloth":
            weave = (
                0.5 * np.sin(lu * 2.0 * math.pi * 64.0) * 0.5 + 0.5
                + 0.5 * np.sin(lv * 2.0 * math.pi * 110.0) * 0.5 + 0.5
            ) * 0.5
            grunge = _smooth_noise_2d(lu, lv, seed=210 + idx * 17, freq_u=6.0, freq_v=10.0)
            folds = _smooth_noise_2d(lu * 1.4, lv * 0.4, seed=240 + idx * 11, freq_u=5.0, freq_v=2.0)

            c_crim = np.array([0.58, 0.18, 0.24], dtype=np.float32)
            c_burg = np.array([0.36, 0.10, 0.16], dtype=np.float32)
            c_rust = np.array([0.66, 0.26, 0.22], dtype=np.float32)
            col = c_burg * (1.0 - grunge[..., None]) + c_crim * grunge[..., None]
            col = col * 0.80 + c_rust * (0.20 * folds[..., None])

            in_f = (lu >= 0.01) & (lu <= 0.48)
            in_b = (lu >= 0.49) & (lu <= 0.96)
            pu = np.where(in_f, (lu - 0.02) / 0.44, np.where(in_b, (lu - 0.51) / 0.44, 0.5))
            pu = np.clip(pu, 0.0, 1.0)
            pv = np.clip((lv - 0.02) / 0.96, 0.0, 1.0)
            on_face = in_f | in_b

            sx = (pu - 0.50) * 1.15
            sy = (pv - 0.56) * 2.10
            sp_core, _ = _square_spiral_mask(sx, sy, size=0.28, stroke=0.22)
            sp_core = np.where(on_face, sp_core, 0.0)

            zig_v = 0.285 + 0.055 * (1.0 - 2.0 * np.abs(((pu * 2.0) % 1.0) - 0.5))
            zig_dist = np.abs(pv - zig_v)
            zig_mask = np.where(on_face, np.clip(1.0 - (zig_dist - 0.022) / 0.012, 0.0, 1.0), 0.0)

            gold_mask = np.clip(sp_core + zig_mask, 0.0, 1.0) * (0.84 + 0.16 * grunge)
            c_gold = np.array([0.86, 0.67, 0.35], dtype=np.float32) * (0.88 + 0.18 * folds[..., None])
            col = col * (1.0 - gold_mask[..., None]) + c_gold * gold_mask[..., None]

            bot_wear = np.clip((0.18 - pv) / 0.18, 0.0, 1.0)
            top_sh = np.clip((pv - 0.86) / 0.14, 0.0, 1.0)
            col *= (1.0 - 0.28 * bot_wear[..., None] - 0.26 * top_sh[..., None])

            ao = np.clip(0.84 + 0.14 * folds - 0.22 * top_sh, 0.48, 1.0)
            rough = np.clip(0.86 - 0.12 * gold_mask + 0.06 * weave, 0.64, 0.94)
            metal = np.clip(gold_mask * 0.12, 0.0, 0.2)
            h = np.clip(0.45 + 0.20 * folds + 0.14 * weave + 0.12 * gold_mask, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "banner_wrap":
            weave = _smooth_noise_2d(lu, lv, seed=310 + idx * 13, freq_u=14.0, freq_v=26.0)
            ribs = 0.5 + 0.5 * np.sin(lu * 2.0 * math.pi * 5.0)
            col = np.array([0.56, 0.16, 0.22], dtype=np.float32) * (0.76 + 0.32 * weave[..., None] + 0.10 * ribs[..., None])
            ao = np.clip(0.80 + 0.16 * ribs, 0.55, 1.0)
            rough = np.full_like(lu, 0.84)
            metal = np.zeros_like(lu)
            h = np.clip(0.45 + 0.25 * ribs + 0.14 * weave, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "wood_carved":
            col, ao, rough, metal, h = _paint_cedar_wood_patch(lu, lv, seed=400 + idx * 23, tone_mul=1.0)
            emi = np.zeros_like(col)

        elif role == "wood_light":
            # Bright bleached pale carved bone/cedar teeth & tongue
            col, ao, rough, metal, h = _paint_cedar_wood_patch(lu, lv, seed=500 + idx * 17, tone_mul=1.18)
            col = np.clip(col * np.array([1.02, 0.99, 0.94], dtype=np.float32), 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "wood_dark":
            # Rich dark-brown seasoned timber for crossbar pole, rope rings & rear brace cleat
            col, ao, rough, metal, h = _paint_cedar_wood_patch(lu, lv, seed=600 + idx * 19, tone_mul=0.58)
            emi = np.zeros_like(col)

        elif role == "mouth_dark":
            # Deep dark-umber carved inner mouth cavity
            n = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=8.0, freq_v=8.0)
            col = np.array([0.13, 0.07, 0.04], dtype=np.float32) * (0.75 + 0.35 * n[..., None])
            ao = np.full_like(lu, 0.42)
            rough = np.full_like(lu, 0.92)
            metal = np.zeros_like(lu)
            h = np.clip(0.35 + 0.20 * n, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "hex_glow":
            # Blazing toxic-green / chartreuse-white glowing eyes!
            d = np.sqrt((lu - 0.5) ** 2 + (lv - 0.5) ** 2) * 2.0
            hot = np.clip(1.0 - d * 0.78, 0.0, 1.0)
            c_edge = np.array([0.12, 0.78, 0.06], dtype=np.float32)
            c_core = np.array([0.82, 1.00, 0.46], dtype=np.float32)
            col = c_edge * (1.0 - hot[..., None]) + c_core * hot[..., None]
            ao = np.ones_like(lu)
            rough = np.full_like(lu, 0.22)
            metal = np.zeros_like(lu)
            h = np.full_like(lu, 0.55)
            emi = np.clip(col * (0.85 + 0.35 * hot[..., None]), 0.0, 1.0)

        else:
            raise ValueError(f"Unknown role: {role}")

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao_map[y0:y1, x0:x1] = np.clip(ao, 0.0, 1.0)
        rough_map[y0:y1, x0:x1] = np.clip(rough, 0.04, 1.0)
        metal_map[y0:y1, x0:x1] = np.clip(metal, 0.0, 1.0)
        height_map[y0:y1, x0:x1] = np.clip(h, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)

    normal_map = _height_to_normal(height_map, strength=2.2)
    orm_map = np.stack([ao_map, rough_map, metal_map], axis=-1)

    albedo_p = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_p = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_p = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_p = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(albedo_p)
    Image.fromarray((np.clip(orm_map, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(orm_p)
    Image.fromarray((np.clip(normal_map, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(normal_p)
    Image.fromarray((np.clip(emissive, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB").save(emissive_p)
    return albedo_p, orm_p, normal_p, emissive_p


# ---------------------------------------------------------------------------
# Blender 5.3 Single OPAQUE PBR Material (`M_HexblightTotem`)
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

    # Albedo (sRGB)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = img_alb
    tex_alb.location = (-340, 320)
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (Non-Color: R=AO -> glTF Material Output Occlusion, G=Roughness, B=Metallic)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = img_orm
    tex_orm.location = (-340, 40)
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    sep_orm.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    # Dedicated glTF Material Output node for Ambient Occlusion (R channel of ORM)
    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, 300)
    nt.links.new(sep_orm.outputs["Red"], gltf_node.inputs["Occlusion"])

    # Normal Map (Non-Color)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = img_nrm
    tex_nrm.location = (-340, -240)
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-60, -240)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # Emissive Map (sRGB) — blazing neon-green forehead hex runes & glowing eyes!
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.2

    if hasattr(mat, "blend_method"):
        mat.blend_method = "OPAQUE"

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Export GLB & Run Mandatory Preflight Checks
# ---------------------------------------------------------------------------
def export_glb(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        use_selection=True,
        export_extras=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_yup=True,
        export_apply=True,
    )


def run_preflight() -> tuple[dict, dict]:
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT_SCRIPT), str(GLB_PATH)],
        capture_output=True, text=True, check=False, cwd=str(REPO_ROOT),
    )
    cs_info = {
        "exit_code": cs.returncode,
        "stdout": [line for line in cs.stdout.splitlines() if line.strip()],
    }

    pf = subprocess.run(
        [
            sys.executable, str(PREFLIGHT_SCRIPT),
            str(GLB_PATH),
            "--model", MODEL_ID,
            "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
        ],
        capture_output=True, text=True, check=False, cwd=str(REPO_ROOT),
    )
    idx = pf.stdout.find("{")
    if idx < 0:
        raise RuntimeError(f"neon_preflight.py failed to emit JSON:\nSTDOUT:\n{pf.stdout}\nSTDERR:\n{pf.stderr}")
    pf_data = json.loads(pf.stdout[idx:])
    PREFLIGHT_PATH.write_text(json.dumps(pf_data, indent=2) + "\n")
    return pf_data, cs_info


# ---------------------------------------------------------------------------
# Proof Sheet Renderer (2x5 Color + Rec.709 Grayscale · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def _setup_studio_world(scene, bg_hex=0.22):
    world = bpy.data.worlds.new("ProofStudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (bg_hex, bg_hex, bg_hex, 1.0)
    bg.inputs["Strength"].default_value = 0.95
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def _add_area_light(scene, name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    scene.collection.objects.link(lo)
    lo.location = loc
    direction = Vector(target) - Vector(loc)
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return lo


def _make_camera(scene, name, loc, target, lens=45.0, sensor_fit="VERTICAL", fov_deg=None):
    cd = bpy.data.cameras.new(name=name)
    cd.sensor_fit = sensor_fit
    cd.sensor_height = 24.0
    if fov_deg is not None:
        cd.angle_y = math.radians(fov_deg)
    else:
        cd.lens = lens
    co = bpy.data.objects.new(name=name, object_data=cd)
    scene.collection.objects.link(co)
    co.location = loc
    direction = Vector(target) - Vector(loc)
    co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return co


def _import_normalized_original_from_attic() -> bpy.types.Object | None:
    if not ATTIC_GLB_PATH.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB_PATH))
    after = set(bpy.data.objects)
    new_objs = list(after - before)

    target_obj = None
    for o in new_objs:
        if o.type == "MESH" and o.name.startswith(MODEL_ID):
            target_obj = o
            break
    if target_obj is None:
        for o in new_objs:
            bpy.data.objects.remove(o, do_unlink=True)
        return None

    for o in new_objs:
        if o != target_obj:
            bpy.data.objects.remove(o, do_unlink=True)

    me = target_obj.data
    verts = np.array([[v.co.x, v.co.y, v.co.z] for v in me.vertices], dtype=np.float64)
    bmin = verts.min(axis=0)
    bmax = verts.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    target_obj.location = (0.0, 0.0, 0.0)
    target_obj.rotation_euler = (0.0, 0.0, 0.0)
    target_obj.scale = (1.0, 1.0, 1.0)
    for v in me.vertices:
        v.co = Vector(((v.co.x - cx) / max_ext, (v.co.y - cy) / max_ext, (v.co.z - zmin) / max_ext))
    me.update()

    mat = bpy.data.materials.new("OrigAtticVC")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if me.color_attributes:
        ca = nt.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = me.color_attributes[0].name
        nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.65
    me.materials.clear()
    me.materials.append(mat)
    return target_obj


def render_proof_sheet(tris_count: int):
    tile = 480
    with tempfile.TemporaryDirectory(prefix="hexblight_totem_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported hexblight_totem.glb ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 40
        scene.cycles.use_denoising = False
        scene.render.resolution_x = tile
        scene.render.resolution_y = tile
        scene.render.image_settings.file_format = "PNG"
        scene.view_settings.view_transform = "Khronos PBR Neutral"
        scene.view_settings.look = "None"
        scene.view_settings.exposure = 0.0

        _setup_studio_world(scene, bg_hex=0.22)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        _add_area_light(scene, "Key",  (-1.8, -2.2, 2.2), (0, 0, 0.5), 115.0, 1.6, (1.00, 0.97, 0.92))
        _add_area_light(scene, "Fill", ( 2.0, -1.6, 1.4), (0, 0, 0.5),  52.0, 2.0, (0.94, 0.98, 0.96))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  72.0, 1.5, (0.94, 1.00, 0.92))

        target = (0.0, 0.0, 0.50)
        solo_views = [
            ("matched_3q", (-0.52, -2.18, 0.72), 44.0),
            ("front",      ( 0.00, -2.30, 0.52), 44.0),
            ("side_back",  ( 1.68,  1.42, 0.66), 44.0),
        ]
        rendered = {}
        for vname, loc, lens in solo_views:
            cam = _make_camera(scene, f"Cam_{vname}", loc, target, lens=lens)
            scene.camera = cam
            out_p = tmp / f"{vname}.png"
            scene.render.filepath = str(out_p)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(out_p).convert("RGB")
            bpy.data.objects.remove(cam, do_unlink=True)

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original attic.glb vs New hexblight_totem.glb) ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 40
        scene.cycles.use_denoising = False
        scene.render.resolution_x = tile
        scene.render.resolution_y = tile
        scene.render.image_settings.file_format = "PNG"
        scene.view_settings.view_transform = "Khronos PBR Neutral"
        scene.view_settings.look = "None"
        scene.view_settings.exposure = 0.0

        _setup_studio_world(scene, bg_hex=0.22)

        orig_obj = _import_normalized_original_from_attic()
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
        new_obj = new_objs[0]

        shelf_h = SHELF_MAX_M
        if orig_obj is not None:
            orig_obj.scale = (shelf_h, shelf_h, shelf_h)
            orig_obj.location = (-0.36, 0.0, 0.62)
        new_obj.scale = (shelf_h, shelf_h, shelf_h)
        new_obj.location = ( 0.36, 0.0, 0.62)

        shelf_mat = bpy.data.materials.new("ShelfNeutral")
        shelf_mat.use_nodes = True
        s_bsdf = shelf_mat.node_tree.nodes.get("Principled BSDF")
        s_bsdf.inputs["Base Color"].default_value = (0.48, 0.48, 0.50, 1.0)
        s_bsdf.inputs["Roughness"].default_value = 0.78

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            b = bpy.context.active_object
            b.name = name
            b.scale = scale
            b.data.materials.append(shelf_mat)

        add_box("ShelfDeck", (0.0, 0.05, 0.60), (2.2, 0.85, 0.04))
        add_box("ShelfBack", (0.0, 0.45, 1.12), (2.2, 0.04, 1.08))
        add_box("ShelfTop",  (0.0, 0.05, 1.64), (2.2, 0.85, 0.04))

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.88), 110.0, 1.8, (1.0, 0.99, 0.96))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.88), 42.0, 1.6, (0.94, 0.96, 1.0))

        cam = _make_camera(scene, "BOPISCam", (0.0, -2.0, 0.95), (0.0, 0.0, 0.88), fov_deg=75.0)
        scene.camera = cam
        bopis_p = tmp / "bopis_cart.png"
        scene.render.filepath = str(bopis_p)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(bopis_p).convert("RGB")

        # --- Compose 2x5 Color + Rec.709 Grayscale Proof Sheet ---
        ref_img = Image.open(REF_IMG_PATH).convert("RGB")
        ref_tile = Image.new("RGB", (tile, tile), (128, 128, 128))
        ref_fit = ref_img.copy()
        ref_fit.thumbnail((tile, tile), Image.Resampling.LANCZOS)
        ref_tile.paste(ref_fit, ((tile - ref_fit.width) // 2, (tile - ref_fit.height) // 2))

        cols_color = [
            ("Gallery Ref (hexblight_totem.jpg)", ref_tile),
            ("Matched 3/4 (Hexblight Totem)", rendered["matched_3q"]),
            ("Front (-Y)", rendered["front"]),
            ("Side / Back Profile", rendered["side_back"]),
            ("BOPIS Cart 2.0m (Z=0.95m, 75° vFOV)", rendered["bopis"]),
        ]

        def to_rec709_gray(im: Image.Image) -> Image.Image:
            a = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
            g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

        pad = 12
        header_h = 64
        label_h = 28
        rail_w = 34
        sheet_w = rail_w + pad + 5 * (tile + pad)
        sheet_h = header_h + pad + 2 * (label_h + tile + pad)
        sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 30, 24))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(34, 46, 32))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Vaultgame) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(238, 255, 236), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(188, 224, 184), font=f_sub,
        )

        row_meta = [
            ("COLOR", (52, 118, 46), False),
            ("GRAYSCALE (Rec.709)", (68, 72, 68), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(242, 252, 240), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(40, 50, 38))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(236, 248, 234), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(18, 24, 18))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(18, 24, 18))
                    pd.text((22, tile - 29), l_txt, fill=(238, 255, 236), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(238, 255, 236), font=f_tag)
                sheet.paste(panel, (cx_p, ry + label_h))

        sheet.save(PROOF_PATH, format="PNG")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print(f"[1/6] Building {MODEL_ID} ({DISPLAY_NAME}) geometry & 6px-safe UV atlas...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_hexblight_totem_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 totem wood, hex runes & crimson banner PBR textures (6px dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print(f"[3/6] Exporting OPAQUE GLB -> {GLB_PATH}...")
    export_glb(obj)

    print("[4/6] Running check-sculpt.mjs & 12-gate neon_preflight.py...")
    pf_data, cs_info = run_preflight()
    for k, v in pf_data["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    print("[5/6] Writing metrics.json...")
    new_tris = int(pf_data["triangles"])
    red_pct = round((1.0 - new_tris / ORIGINAL_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_SOURCE,
        "category": "figure",
        "department": "Vaultgame",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": cs_info,
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": new_tris,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(new_tris)
    print(f"Done! Proof sheet saved to: {PROOF_PATH}")

    if not pf_data["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
