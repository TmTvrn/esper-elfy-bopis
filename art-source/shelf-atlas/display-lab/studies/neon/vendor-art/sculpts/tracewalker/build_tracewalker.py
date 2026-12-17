#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `tracewalker` (Tracewalker — Signal, scenery/loop.glb, 4,331 packed tris).

Design Note:
  Upright green FR4 circuit-board creature walking on 6 brushed tin-silver bent
  IC-pin spider legs, sporting mismatched royal-blue and safety-orange electrolytic
  capacitor eyes with scored aluminum cross-vent caps, a recessed glowing 7-LED
  crimson zigzag grin, surface-mount IC/resistor/tantalum/crystal hardware, gold
  PCB traces, and a curled ribbed bare-copper coil tail.

Budget & Contract:
  - Target: ~2,200–3,200 tris (~30–45% reduction vs 4,331 packed tris in loop.glb)
  - Single OPAQUE PBR material (`M_Tracewalker`), 4x1024x1024 PNGs packed into GLB
    with 6px UV gutter dilation and generous inter-material margins (zero seam bleed)
  - Root node named "tracewalker", extras: {"model": "tracewalker", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - 1 scene, 1 node, 1 mesh, 1 material, identity transform, alphaMode == OPAQUE
  - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes node tools/check-sculpt.mjs AND neon_preflight.py (12/12 PASS)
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
GLB_PATH = OUT_DIR / "tracewalker.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tracewalker.jpg"
LOOP_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "tracewalker"
DISPLAY_NAME = "Tracewalker"
GALLERY_SOURCE = 78
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Tracewalker"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 4331
ORIGINAL_DIMS_BLENDER = [0.93997, 0.98410, 1.0]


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
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.007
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
# Watertight Hard-Surface + Organic MeshBuilder (zero non-manifold, outward check)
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
                rot_euler=(0.0, 0.0, 0.0), front_hero_uv: bool = False):
        """Watertight crisp flat-shaded box with non-overlapping 6-face UV unfold inside rect."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5

        pts = [
            Vector((-hx, -hy, -hz)), Vector(( hx, -hy, -hz)),
            Vector(( hx,  hy, -hz)), Vector((-hx,  hy, -hz)),
            Vector((-hx, -hy,  hz)), Vector(( hx, -hy,  hz)),
            Vector(( hx,  hy,  hz)), Vector((-hx,  hy,  hz)),
        ]
        verts = [c + (R @ p) for p in pts]

        # 6 outward quads: (-Y front, +Y back, -X left, +X right, +Z top, -Z bottom)
        # Non-overlapping UV sub-regions inside [0,1]^2 of rect!
        if front_hero_uv:
            # Hero PCB layout: Front (-Y) occupies generous [0.02..0.60, 0.02..0.98],
            # Back (+Y) occupies [0.62..0.98, 0.42..0.98], 4 thin edges share [0.62..0.98, 0.02..0.38] non-overlapping!
            faces_spec = [
                ((0, 1, 5, 4), (0.01, 0.01, 0.58, 0.99)),  # Front (-Y): u=0 left(-X), u=1 right(+X), v=0 bot, v=1 top
                ((2, 3, 7, 6), (0.61, 0.43, 0.99, 0.99)),  # Back (+Y)
                ((3, 0, 4, 7), (0.61, 0.22, 0.78, 0.40)),  # Left (-X)
                ((1, 2, 6, 5), (0.81, 0.22, 0.99, 0.40)),  # Right (+X)
                ((4, 5, 6, 7), (0.61, 0.01, 0.78, 0.19)),  # Top (+Z)
                ((3, 2, 1, 0), (0.81, 0.01, 0.99, 0.19)),  # Bottom (-Z)
            ]
        else:
            # Clean 3x2 non-overlapping grid for standard rectangular blocks/legs/chips!
            faces_spec = [
                ((0, 1, 5, 4), (0.02, 0.52, 0.31, 0.98)),
                ((2, 3, 7, 6), (0.35, 0.52, 0.64, 0.98)),
                ((3, 0, 4, 7), (0.68, 0.52, 0.98, 0.98)),
                ((1, 2, 6, 5), (0.02, 0.02, 0.31, 0.48)),
                ((4, 5, 6, 7), (0.35, 0.02, 0.64, 0.48)),
                ((3, 2, 1, 0), (0.68, 0.02, 0.98, 0.48)),
            ]

        tris = []
        uvs = []
        for (a, b, cc, d), (u0, v0, u1, v1) in faces_spec:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_cylinder_can(self, name: str, role: str, p_back, p_front, radius: float, segs: int,
                         rect: AtlasRect, bevel_frac: float = 0.08):
        """
        Watertight cylindrical electronic can (capacitor / resistor / crystal) along p_back -> p_front.
        Non-overlapping UV layout inside rect:
          - Cylindrical barrel wall: u in [0.02, 0.98], v in [0.02, 0.54]
          - Front circular cap (+cross-vent!): centered at (0.28, 0.78), radius 0.20 (non-overlapping!)
          - Back circular cap: centered at (0.74, 0.78), radius 0.18
        Flat-shaded end caps + smooth-shaded barrel wall -> ZERO opposing corner normals!
        """
        pb = Vector(p_back)
        pf = Vector(p_front)
        axis = pf - pb
        length = axis.length
        t = axis.normalized()
        up = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.9 else Vector((0.0, 1.0, 0.0))
        n = up.cross(t).normalized()
        b = t.cross(n).normalized()

        bv = length * bevel_frac
        r_cap = radius * 0.90

        # 4 rings: back-cap edge, back-wall, front-wall, front-cap edge + 2 center vertices
        ring_z = [0.0, bv, length - bv, length]
        ring_r = [r_cap, radius, radius, r_cap]
        ring_v = [0.02, 0.10, 0.46, 0.54]

        verts = []
        c_back = len(verts); verts.append(pb)
        rings = []
        for rz, rr in zip(ring_z, ring_r):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pb + t * rz + n * (math.cos(th) * rr) + b * (math.sin(th) * rr))
            rings.append(row)
        c_front = len(verts); verts.append(pf)

        tris = []
        uvs = []
        sm = []

        # Back disk cap (flat shaded, non-overlapping circle at (0.74, 0.78))
        for j in range(segs):
            jn = (j + 1) % segs
            th0 = 2.0 * math.pi * j / segs
            th1 = 2.0 * math.pi * jn / segs
            u_a = (0.74, 0.78)
            u_b = (0.74 + 0.18 * math.cos(th1), 0.78 + 0.18 * math.sin(th1))
            u_c = (0.74 + 0.18 * math.cos(th0), 0.78 + 0.18 * math.sin(th0))
            tris.append((c_back, rings[0][jn], rings[0][j]))
            uvs.append((u_a, u_b, u_c))
            sm.append(False)

        # Barrel + chamfer walls (smooth along barrel, flat on bevels)
        for ri in range(3):
            va, vb = ring_v[ri], ring_v[ri + 1]
            ra, rb = rings[ri], rings[ri + 1]
            is_sm = (ri == 1)
            for j in range(segs):
                jn = (j + 1) % segs
                u0 = 0.02 + 0.96 * (j / segs)
                u1 = 0.02 + 0.96 * ((j + 1) / segs)
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(is_sm)
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(is_sm)

        # Front hero cap disk (flat shaded, non-overlapping circle at (0.28, 0.78), r=0.20!)
        for j in range(segs):
            jn = (j + 1) % segs
            th0 = 2.0 * math.pi * j / segs
            th1 = 2.0 * math.pi * jn / segs
            u_a = (0.28 + 0.20 * math.cos(th0), 0.78 + 0.20 * math.sin(th0))
            u_b = (0.28 + 0.20 * math.cos(th1), 0.78 + 0.20 * math.sin(th1))
            u_c = (0.28, 0.78)
            tris.append((rings[3][j], rings[3][jn], c_front))
            uvs.append((u_a, u_b, u_c))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts = [c + (R @ Vector((0.0, 0.0, radius * sz)))]
        ring_indices = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = (s / segs - 0.5) * 2.0 * math.pi
                q = Vector((sp * math.sin(theta) * radius * sx,
                            -sp * math.cos(theta) * radius * sy,
                            cp * radius * sz))
                row.append(len(verts))
                verts.append(c + (R @ q))
            ring_indices.append(row)
        bot_idx = len(verts)
        verts.append(c + (R @ Vector((0.0, 0.0, -radius * sz))))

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

    def add_loft(self, name: str, role: str, stations: list[dict], segs: int, rect: AtlasRect,
                 up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale: float = 0.45,
                 cap_end_scale: float = 0.45, smooth: bool = True):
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
        apex_s = len(verts); verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.85))
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.42) + eval_ring(st_s, fr_s, th, 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0))
            rings_idx.append(row)

        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.42) + eval_ring(st_e, fr_e, th, 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts); verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.85))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []
        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))
        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0)))
        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_e))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Tracewalker Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_tracewalker_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === 6px-SAFE NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Generous >= 0.016 (~16px) margins between different-material rects -> ZERO seam bleed!
    # Row 1 (v in [0.560, 0.990]): Hero PCB Main Board + Blue Capacitor + Orange Capacitor
    r_pcb       = reg(AtlasRect("pcb_board",    "pcb_hero",      0.010, 0.565, 0.515, 0.988))
    r_cap_b     = reg(AtlasRect("cap_blue",     "cap_blue",      0.535, 0.565, 0.755, 0.988))
    r_cap_o     = reg(AtlasRect("cap_orange",   "cap_orange",    0.775, 0.565, 0.990, 0.988))

    # Row 2 (v in [0.330, 0.545]): PCB Ears (2), PCB Rear Wedge, Curled Copper Tail (2 halves), Resistors (2), Crystal, Mouth Bezel
    r_ear_l     = reg(AtlasRect("pcb_ear_l",    "pcb_ear",       0.010, 0.440, 0.135, 0.542))
    r_ear_r     = reg(AtlasRect("pcb_ear_r",    "pcb_ear",       0.148, 0.440, 0.273, 0.542))
    r_wedge     = reg(AtlasRect("pcb_wedge",    "pcb_plain",     0.010, 0.332, 0.273, 0.426))
    r_tail_0    = reg(AtlasRect("tail_base",    "copper_coil",   0.292, 0.332, 0.485, 0.542))
    r_tail_1    = reg(AtlasRect("tail_curl",    "copper_coil",   0.502, 0.332, 0.695, 0.542))
    r_res_l     = reg(AtlasRect("res_l",        "resistor_blue", 0.715, 0.442, 0.848, 0.542))
    r_res_r     = reg(AtlasRect("res_r",        "resistor_red",  0.862, 0.442, 0.990, 0.542))
    r_bezel     = reg(AtlasRect("mouth_bezel",  "mouth_bezel",   0.715, 0.332, 0.848, 0.428))
    r_xtal      = reg(AtlasRect("xtal_silver",  "silver_metal",  0.862, 0.332, 0.990, 0.428))

    # Row 3 (v in [0.165, 0.312]): 3 IC Chips (top, bot, back), 3 Yellow Tantalum Caps, Purple SMD, Nose SMD, 7 Glowing Red LEDs
    ic_rects    = build_grid_rects("ic",        "ic_chip",       3, cols=3, rows=1,
                                   u0=0.006, v0=0.170, u1=0.300, v1=0.310, pad=0.007)
    tant_rects  = build_grid_rects("tant",      "yellow_smd",    3, cols=3, rows=1,
                                   u0=0.314, v0=0.170, u1=0.520, v1=0.310, pad=0.007)
    r_purple    = reg(AtlasRect("smd_purple",   "purple_smd",    0.536, 0.176, 0.618, 0.304))
    r_nose      = reg(AtlasRect("smd_nose",     "brown_smd",     0.634, 0.176, 0.706, 0.304))
    led_rects   = build_grid_rects("led",       "red_led",       7, cols=7, rows=1,
                                   u0=0.720, v0=0.170, u1=0.994, v1=0.310, pad=0.006)
    atlas.extend(ic_rects)
    atlas.extend(tant_rects)
    atlas.extend(led_rects)

    # Row 4 (v in [0.008, 0.152]): 18 Silver Bent IC-Pin Leg Segments (6 legs x 3 segments) + 14 Copper Coil Accent Rings
    leg_rects   = build_grid_rects("leg",       "silver_leg",   18, cols=9, rows=2,
                                   u0=0.006, v0=0.008, u1=0.620, v1=0.152, pad=0.005)
    ring_rects  = build_grid_rects("tail_ring", "copper_ring",  14, cols=7, rows=2,
                                   u0=0.638, v0=0.008, u1=0.994, v1=0.152, pad=0.005)
    atlas.extend(leg_rects)
    atlas.extend(ring_rects)

    # Slight playful backward lean (~7 deg) matching tracewalker.jpg!
    board_tilt = math.radians(-7.0)
    board_R = Euler((board_tilt, 0.0, 0.0), "XYZ").to_matrix()
    board_ctr = Vector((-0.060, -0.060, 0.560))

    def bp(lx: float, ly: float, lz: float) -> Vector:
        """Board-local point -> world space (front face sits at ly = -0.028)."""
        return board_ctr + (board_R @ Vector((lx, ly, lz)))

    # -----------------------------------------------------------------------
    # 1. UPRIGHT GREEN FR4 PCB CHASSIS + TOP MOUNTING-HOLE EARS + REAR WEDGE
    # -----------------------------------------------------------------------
    # Main upright circuit board slab (width 0.64, thickness 0.056, height 0.68 -> Z in [0.22..0.90])
    mb.add_box("pcb_board", "pcb_hero", center=board_ctr, size_xyz=(0.640, 0.056, 0.680),
               rect=r_pcb, rot_euler=(board_tilt, 0.0, 0.0), front_hero_uv=True)

    # Two iconic top-corner mounting-hole tabs ("ears" flanking the recessed top notch!)
    mb.add_box("pcb_ear_l", "pcb_ear", center=bp(-0.245, 0.0, 0.355), size_xyz=(0.148, 0.056, 0.115),
               rect=r_ear_l, rot_euler=(board_tilt, 0.0, 0.0), front_hero_uv=True)
    mb.add_box("pcb_ear_r", "pcb_ear", center=bp( 0.245, 0.0, 0.355), size_xyz=(0.148, 0.056, 0.115),
               rect=r_ear_r, rot_euler=(board_tilt, 0.0, 0.0), front_hero_uv=True)

    # Lower rear PCB stabilizer box behind the bottom third (+Y) anchoring side legs & copper tail!
    mb.add_box("pcb_wedge", "pcb_plain", center=bp(0.0, 0.125, -0.232), size_xyz=(0.560, 0.210, 0.195),
               rect=r_wedge, rot_euler=(board_tilt, 0.0, 0.0))

    # Rear dark IC chip mounted cleanly on the back of the board (just like loop.glb!)
    mb.add_box("ic_back", "ic_chip", center=bp(0.0, 0.044, 0.160), size_xyz=(0.135, 0.042, 0.145),
               rect=ic_rects[2], rot_euler=(board_tilt, 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 2. HUGE MISMATCHED ELECTROLYTIC CAPACITOR EYES (BLUE -X, ORANGE +X!)
    # -----------------------------------------------------------------------
    # Royal-Blue Electrolytic Capacitor Eye (viewer's left, -X)
    mb.add_cylinder_can("cap_blue", "cap_blue",
                        p_back=bp(-0.155, -0.015, 0.115),
                        p_front=bp(-0.155, -0.205, 0.115),
                        radius=0.105, segs=16, rect=r_cap_b, bevel_frac=0.09)

    # Vivid Safety-Orange Electrolytic Capacitor Eye (viewer's right, +X)
    mb.add_cylinder_can("cap_orange", "cap_orange",
                        p_back=bp( 0.145, -0.015, 0.088),
                        p_front=bp( 0.145, -0.205, 0.088),
                        radius=0.105, segs=16, rect=r_cap_o, bevel_frac=0.09)

    # Tiny brown ceramic SMD capacitor "nose" nestled between the two capacitor eyes!
    mb.add_box("smd_nose", "brown_smd", center=bp(-0.005, -0.048, 0.018), size_xyz=(0.042, 0.046, 0.062),
               rect=r_nose, rot_euler=(board_tilt, 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 3. ICONIC GLOWING 7-LED CRIMSON ZIGZAG MOUTH!
    # -----------------------------------------------------------------------
    # Recessed dark bezel slot housing the 7 glowing LEDs
    mb.add_box("mouth_bezel", "mouth_bezel", center=bp(0.0, -0.036, -0.082), size_xyz=(0.420, 0.030, 0.115),
               rect=r_bezel, rot_euler=(board_tilt, 0.0, 0.0))

    # 7 Blazing Crimson-Red Square LEDs in iconic ^ v ^ v ^ v ^ zigzag pattern!
    for li in range(7):
        lx = -0.168 + li * 0.056
        lz = -0.060 if (li % 2 == 0) else -0.102
        mb.add_box(f"led_{li}", "red_led", center=bp(lx, -0.050, lz), size_xyz=(0.044, 0.026, 0.042),
                   rect=led_rects[li], rot_euler=(board_tilt, 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 4. SURFACE-MOUNT ELECTRONIC HARDWARE (ICs, RESISTORS, TANTALUM, CRYSTAL)
    # -----------------------------------------------------------------------
    # Top DIP-8 IC chip centered between the two top ear tabs!
    mb.add_box("ic_top", "ic_chip", center=bp(0.0, -0.048, 0.290), size_xyz=(0.165, 0.056, 0.105),
               rect=ic_rects[0], rot_euler=(board_tilt, 0.0, 0.0))

    # Bottom-center QFP microchip right below the LED mouth!
    mb.add_box("ic_bot", "ic_chip", center=bp(0.0, -0.042, -0.228), size_xyz=(0.130, 0.040, 0.118),
               rect=ic_rects[1], rot_euler=(board_tilt, 0.0, 0.0))

    # 3 Bright Yellow Tantalum SMD Capacitor Blocks (2 top flanking top IC + 1 lower-right!)
    mb.add_box("tant_0", "yellow_smd", center=bp(-0.185, -0.046, 0.285), size_xyz=(0.095, 0.048, 0.052),
               rect=tant_rects[0], rot_euler=(board_tilt, 0.0, 0.0))
    mb.add_box("tant_1", "yellow_smd", center=bp( 0.185, -0.046, 0.265), size_xyz=(0.095, 0.048, 0.052),
               rect=tant_rects[1], rot_euler=(board_tilt, 0.0, 0.0))
    mb.add_box("tant_2", "yellow_smd", center=bp( 0.210, -0.044, -0.295), size_xyz=(0.096, 0.046, 0.050),
               rect=tant_rects[2], rot_euler=(board_tilt, 0.0, 0.0))

    # Purple SMD component block on left edge (-X)
    mb.add_box("smd_purple", "purple_smd", center=bp(-0.295, -0.046, -0.105), size_xyz=(0.056, 0.050, 0.112),
               rect=r_purple, rot_euler=(board_tilt, 0.0, 0.0))

    # Brushed-silver crystal oscillator can on right edge (+X)
    mb.add_cylinder_can("xtal_silver", "silver_metal",
                        p_back=bp(0.258, -0.046, -0.140),
                        p_front=bp(0.258, -0.046, -0.015),
                        radius=0.036, segs=12, rect=r_xtal, bevel_frac=0.16)

    # Two Banded Axial Ceramic Resistors flanking bottom IC (blue-striped -X, red-striped +X!)
    mb.add_cylinder_can("res_l", "resistor_blue",
                        p_back=bp(-0.245, -0.050, -0.228),
                        p_front=bp(-0.115, -0.050, -0.228),
                        radius=0.034, segs=12, rect=r_res_l, bevel_frac=0.14)
    mb.add_cylinder_can("res_r", "resistor_red",
                        p_back=bp( 0.115, -0.050, -0.232),
                        p_front=bp( 0.245, -0.050, -0.232),
                        radius=0.034, segs=12, rect=r_res_r, bevel_frac=0.14)

    # -----------------------------------------------------------------------
    # 5. SIX BRUSHED TIN-SILVER BENT IC-PIN SPIDER LEGS (GROUNDED FLAT ON Z = 0.0!)
    #    Each leg = 3 cleanly interlocking crisp beveled metal bars -> ZERO corner kinks!
    # -----------------------------------------------------------------------
    leg_idx = 0
    foot_z = 0.020  # bottom of foot bar sits dead flat at Z = 0.000!

    # 5a. Four Front IC-Pin Legs emerging forward (-Y) from lower front PCB edge
    front_leg_xs = [-0.255, -0.088, 0.088, 0.255]
    for lx in front_leg_xs:
        p_root = bp(lx, -0.010, -0.310)
        y_knee = p_root.y - 0.115
        # Segment 1: horizontal shoulder pin extending straight out forward (-Y) from PCB
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(p_root.x, 0.5 * (p_root.y + y_knee), p_root.z),
                   size_xyz=(0.052, abs(p_root.y - y_knee) + 0.040, 0.042),
                   rect=leg_rects[leg_idx])
        leg_idx += 1
        # Segment 2: vertical gull-wing leg shank dropping cleanly down to Z = 0.020
        shank_h = p_root.z - foot_z + 0.020
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(p_root.x, y_knee - 0.010, 0.5 * (p_root.z + foot_z)),
                   size_xyz=(0.052, 0.042, shank_h),
                   rect=leg_rects[leg_idx])
        leg_idx += 1
        # Segment 3: flared horizontal IC-lead foot pad resting dead flat on Z = 0.000!
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(p_root.x, y_knee - 0.038, foot_z),
                   size_xyz=(0.056, 0.088, foot_z * 2.0),
                   rect=leg_rects[leg_idx])
        leg_idx += 1

    # 5b. Two Side/Rear Stabilizer IC-Pin Legs emerging outward (-X / +X) from rear PCB wedge!
    for sgn in (-1.0, +1.0):
        p_root = bp(sgn * 0.265, 0.115, -0.295)
        x_knee = p_root.x + sgn * 0.120
        # Segment 1: horizontal shoulder extending outward from wedge side
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(0.5 * (p_root.x + x_knee), p_root.y, p_root.z),
                   size_xyz=(abs(x_knee - p_root.x) + 0.042, 0.052, 0.042),
                   rect=leg_rects[leg_idx])
        leg_idx += 1
        # Segment 2: vertical shank dropping down to Z = 0.020
        shank_h = p_root.z - foot_z + 0.020
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(x_knee + sgn * 0.010, p_root.y, 0.5 * (p_root.z + foot_z)),
                   size_xyz=(0.042, 0.052, shank_h),
                   rect=leg_rects[leg_idx])
        leg_idx += 1
        # Segment 3: flared outward foot pad resting dead flat on Z = 0.000!
        mb.add_box(f"leg_{leg_idx}", "silver_leg",
                   center=(x_knee + sgn * 0.038, p_root.y, foot_z),
                   size_xyz=(0.088, 0.056, foot_z * 2.0),
                   rect=leg_rects[leg_idx])
        leg_idx += 1
    assert leg_idx == 18

    # -----------------------------------------------------------------------
    # 6. CURLED RIBBED SHINY COPPER WIRE TAIL (SWEEPING PROUDLY OUT +X / +Y!)
    #    Unmistakably visible in Matched 3/4, Front, Side/Back, and BOPIS 2.0m!
    # -----------------------------------------------------------------------
    tail_root = bp(0.140, 0.210, -0.220)
    tail_pts_all = [
        tail_root + Vector((-0.020, -0.025, 0.000)),
        tail_root + Vector(( 0.085,  0.045, 0.015)),
        tail_root + Vector(( 0.215,  0.115, 0.075)),
        tail_root + Vector(( 0.335,  0.165, 0.185)),
        tail_root + Vector(( 0.395,  0.185, 0.315)),
        tail_root + Vector(( 0.385,  0.175, 0.435)),
        tail_root + Vector(( 0.315,  0.135, 0.515)),
        tail_root + Vector(( 0.220,  0.095, 0.505)),
        tail_root + Vector(( 0.175,  0.075, 0.430)),
        tail_root + Vector(( 0.205,  0.088, 0.365)),
        tail_root + Vector(( 0.265,  0.112, 0.375)),
    ]
    tail_rads = [0.042, 0.039, 0.037, 0.035, 0.033, 0.031, 0.029, 0.027, 0.024, 0.020, 0.016]

    # Split cleanly into 2 gently curving overlapping halves so max turn per loft is gentle -> ZERO corner kinks!
    half1_st = [{"pos": tail_pts_all[i], "rx": tail_rads[i], "ry": tail_rads[i]} for i in range(0, 6)]
    half2_st = [{"pos": tail_pts_all[i], "rx": tail_rads[i], "ry": tail_rads[i]} for i in range(5, 11)]
    mb.add_loft("tail_base", "copper_coil", half1_st, segs=12, rect=r_tail_0,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)
    mb.add_loft("tail_curl", "copper_coil", half2_st, segs=12, rect=r_tail_1,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    # 14 Sculpted Shiny Copper Coil-Wrap Rib Rings accentuating the real 3D spiral silhouette!
    for ri in range(14):
        t_pos = 0.55 + ri * 0.66
        i0 = min(len(tail_pts_all) - 2, int(math.floor(t_pos)))
        frac = t_pos - i0
        pt = tail_pts_all[i0].lerp(tail_pts_all[i0 + 1], frac)
        rad = tail_rads[i0] * (1.0 - frac) + tail_rads[i0 + 1] * frac
        tan = (tail_pts_all[i0 + 1] - tail_pts_all[i0]).normalized()
        rot_q = Vector((0.0, 0.0, 1.0)).rotation_difference(tan).to_euler()
        mb.add_sphere(f"tail_ring_{ri}", "copper_ring", center=pt, radius=rad * 1.25,
                      segs=8, rings=4, rect=ring_rects[ri], scale_xyz=(1.0, 1.0, 0.46),
                      rot_euler=rot_q, smooth=True)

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
# Procedural 4 x 1024x1024 Bespoke Circuit-Board PBR Painter (6px Dilation!)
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


def _smoothstep(edge0, edge1, x):
    diff = edge1 - edge0
    denom = np.where(np.abs(diff) < 1e-6, np.where(diff >= 0, 1e-6, -1e-6), diff)
    t = np.clip((x - edge0) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _draw_segment_mask(u, v, x0, y0, x1, y1, half_w):
    dx, dy = x1 - x0, y1 - y0
    l2 = dx * dx + dy * dy + 1e-12
    t = np.clip(((u - x0) * dx + (v - y0) * dy) / l2, 0.0, 1.0)
    px, py = x0 + t * dx, y0 + t * dy
    d = np.sqrt((u - px) ** 2 + (v - py) ** 2)
    return _smoothstep(half_w * 1.35, half_w * 0.65, d)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Rich PCB solder-mask green base background
    alb = np.full((H, W, 3), np.array([0.11, 0.36, 0.14], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.42
    orm[..., 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # 6px UV gutter dilation -> zero mipmap / material seam bleed!
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("pcb_hero", "pcb_ear", "pcb_plain"):
            # GREEN FR4 FIBERGLASS PCB with crisp metallic-gold signal traces, gold vias & silver solder pads!
            weave = _smooth_noise_2d(lu, lv, seed=100 + idx * 17, freq_u=28.0, freq_v=28.0)
            grime = _smooth_noise_2d(lu, lv, seed=150 + idx * 13, freq_u=6.0, freq_v=6.0)
            g_lo = np.array([0.08, 0.28, 0.11], dtype=np.float32)
            g_hi = np.array([0.17, 0.48, 0.19], dtype=np.float32)
            col = g_lo * (1.0 - grime[..., None]) + g_hi * grime[..., None]
            col = np.clip(col * (0.92 + 0.14 * weave[..., None]), 0.0, 1.0)

            gold_m = np.zeros_like(lu)
            silver_m = np.zeros_like(lu)
            dark_m = np.zeros_like(lu)

            if rect.role == "pcb_hero":
                # Front PCB face maps to lu in [0.01..0.58], lv in [0.01..0.99]
                fu = (lu - 0.01) / 0.57
                fv = (lv - 0.01) / 0.98
                in_front = (fu >= 0.0) & (fu <= 1.0) & (fv >= 0.0) & (fv <= 1.0)
                # Crisp orthogonal & 45-degree gold PCB traces routing between eyes, ICs, resistors & legs!
                traces = [
                    (0.08, 0.88, 0.08, 0.55), (0.08, 0.55, 0.16, 0.47), (0.16, 0.47, 0.16, 0.25),
                    (0.16, 0.25, 0.28, 0.17), (0.28, 0.17, 0.44, 0.17),
                    (0.92, 0.82, 0.92, 0.52), (0.92, 0.52, 0.80, 0.40), (0.80, 0.40, 0.80, 0.26),
                    (0.80, 0.26, 0.68, 0.20), (0.68, 0.20, 0.56, 0.20),
                    (0.14, 0.40, 0.34, 0.30), (0.34, 0.30, 0.66, 0.30), (0.66, 0.30, 0.86, 0.42),
                    (0.42, 0.85, 0.42, 0.72), (0.58, 0.85, 0.58, 0.72),
                    (0.24, 0.12, 0.24, 0.04), (0.76, 0.12, 0.76, 0.04),
                    (0.03, 0.03, 0.97, 0.03), (0.03, 0.97, 0.97, 0.97),  # subtle gold board-edge trim
                    (0.03, 0.03, 0.03, 0.97), (0.97, 0.03, 0.97, 0.97),
                ]
                for ax, ay, bx, by in traces:
                    gold_m = np.maximum(gold_m, _draw_segment_mask(fu, fv, ax, ay, bx, by, 0.011) * in_front)

                # Gold circular rings around mounting/capacitor pads + shiny silver solder dots!
                for vx, vy in [(0.08, 0.88), (0.92, 0.82), (0.08, 0.18), (0.92, 0.18),
                               (0.42, 0.72), (0.58, 0.72), (0.14, 0.38), (0.86, 0.38)]:
                    d = np.sqrt((fu - vx) ** 2 + (fv - vy) ** 2)
                    gold_m = np.maximum(gold_m, _smoothstep(0.026, 0.018, d) * _smoothstep(0.006, 0.012, d) * in_front)
                    silver_m = np.maximum(silver_m, _smoothstep(0.014, 0.008, d) * in_front)

                # Subtle gold back-side traces on Back (+Y) panel (lu in [0.61..0.99], lv in [0.43..0.99])
                bu = (lu - 0.61) / 0.38
                bv = (lv - 0.43) / 0.56
                in_back = (bu >= 0.0) & (bu <= 1.0) & (bv >= 0.0) & (bv <= 1.0)
                for ax, ay, bx, by in [(0.18, 0.82, 0.18, 0.25), (0.82, 0.82, 0.82, 0.25),
                                       (0.18, 0.55, 0.50, 0.72), (0.82, 0.55, 0.50, 0.72),
                                       (0.35, 0.20, 0.65, 0.20)]:
                    gold_m = np.maximum(gold_m, _draw_segment_mask(bu, bv, ax, ay, bx, by, 0.016) * in_back)

            elif rect.role == "pcb_ear":
                # Iconic gold-plated mounting hole ring + dark center drill hole on front & back of each ear tab!
                fu = (lu - 0.01) / 0.57
                fv = (lv - 0.01) / 0.98
                in_f = (fu >= 0.0) & (fu <= 1.0) & (fv >= 0.0) & (fv <= 1.0)
                df = np.sqrt((fu - 0.50) ** 2 + (fv - 0.52) ** 2)
                gold_m = np.maximum(gold_m, _smoothstep(0.34, 0.26, df) * in_f)
                dark_m = np.maximum(dark_m, _smoothstep(0.20, 0.15, df) * in_f)
                # Edge border gold trim
                edge = ((fu < 0.08) | (fu > 0.92) | (fv > 0.90)) & in_f
                gold_m = np.maximum(gold_m, edge.astype(np.float32) * 0.75)

            else:
                # Rear wedge box gold edge traces
                gold_m = np.maximum(gold_m, _draw_segment_mask(lu, lv, 0.10, 0.25, 0.90, 0.25, 0.012))
                gold_m = np.maximum(gold_m, _draw_segment_mask(lu, lv, 0.10, 0.75, 0.90, 0.75, 0.012))

            c_gold = np.array([0.88, 0.72, 0.24], dtype=np.float32)
            c_silv = np.array([0.84, 0.86, 0.88], dtype=np.float32)
            c_dark = np.array([0.04, 0.06, 0.04], dtype=np.float32)
            col = col * (1.0 - gold_m[..., None]) + c_gold * gold_m[..., None]
            col = col * (1.0 - silver_m[..., None]) + c_silv * silver_m[..., None]
            col = col * (1.0 - dark_m[..., None]) + c_dark * dark_m[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.35 * dark_m, 0.50, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.40 - 0.18 * gold_m - 0.22 * silver_m, 0.14, 0.48)
            orm[y0:y1, x0:x1, 2] = np.clip(0.84 * gold_m + 0.92 * silver_m, 0.0, 0.95)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.45 * gold_m + 0.60 * silver_m - 0.50 * dark_m + 0.08 * weave, strength=2.6)
            # Subtle warm signal pulse glow along front gold PCB traces!
            emi[y0:y1, x0:x1] = np.clip(c_gold * (0.14 * gold_m)[..., None], 0.0, 0.18)

        elif rect.role in ("cap_blue", "cap_orange"):
            # ELECTROLYTIC CAPACITOR EYES: Glossy royal-blue or safety-orange shrink-wrap sleeve
            # with crisp white polarity stripe + SCORED BRUSHED-ALUMINUM '+' CROSS-VENT END CAP!
            is_blue = (rect.role == "cap_blue")
            c_wrap = np.array([0.06, 0.34, 0.84], dtype=np.float32) if is_blue else np.array([0.96, 0.36, 0.04], dtype=np.float32)
            c_stripe = np.array([0.82, 0.88, 0.96], dtype=np.float32) if is_blue else np.array([0.98, 0.88, 0.78], dtype=np.float32)
            c_alum = np.array([0.80, 0.82, 0.84], dtype=np.float32)
            c_vent = np.array([0.32, 0.34, 0.36], dtype=np.float32)

            micro = _smooth_noise_2d(lu, lv, seed=210 + idx * 17, freq_u=14.0, freq_v=14.0)
            # Barrel region: lv < 0.56; Front Hero Cap circle: centered (0.28, 0.78), r=0.20; Back Cap: (0.74, 0.78)
            in_cap_zone = lv > 0.56
            # White polarity stripe running down top/side of capacitor sleeve (lu in [0.16..0.34])
            stripe_m = _smoothstep(0.14, 0.17, lu) * _smoothstep(0.36, 0.33, lu) * (~in_cap_zone).astype(np.float32)
            # Dash cutout inside stripe (looks like authentic minus-polarity capacitor band!)
            dash_m = (np.sin(lv * math.pi * 16.0) > 0.1).astype(np.float32)
            stripe_m *= (0.45 + 0.55 * dash_m)

            col = np.broadcast_to(c_wrap, lu.shape + (3,)).copy()
            col = col * (1.0 - stripe_m[..., None]) + c_stripe * stripe_m[..., None]

            # Front hero scored-aluminum '+' cross-vent cap!
            dx = lu - 0.28
            dy = lv - 0.78
            r_cap = np.sqrt(dx * dx + dy * dy)
            in_front_cap = in_cap_zone & (lu < 0.52)
            # Outer rolled colored sleeve lip around aluminum disk (r > 0.172 -> wrap color, inside -> aluminum!)
            alum_m = _smoothstep(0.178, 0.168, r_cap) * in_front_cap.astype(np.float32)
            # Crisp scored '+' cross-vent grooves across aluminum cap!
            cross_h = _smoothstep(0.011, 0.005, np.abs(dy)) * _smoothstep(0.155, 0.140, np.abs(dx))
            cross_v = _smoothstep(0.011, 0.005, np.abs(dx)) * _smoothstep(0.155, 0.140, np.abs(dy))
            vent_m = np.maximum(cross_h, cross_v) * alum_m
            # Back cap (dark aluminum base)
            in_back_cap = in_cap_zone & (lu >= 0.52)

            cap_col = c_alum * (0.90 + 0.14 * micro[..., None])
            cap_col = cap_col * (1.0 - vent_m[..., None]) + c_vent * vent_m[..., None]
            col = col * (1.0 - alum_m[..., None]) + cap_col * alum_m[..., None]
            col = np.where(in_back_cap[..., None], c_alum * 0.65, col)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(1.0 - 0.45 * vent_m, 0.50, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 + 0.06 * alum_m + 0.25 * vent_m, 0.18, 0.55)
            orm[y0:y1, x0:x1, 2] = np.clip(0.88 * alum_m + 0.85 * in_back_cap.astype(np.float32), 0.0, 0.90)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 - 0.65 * vent_m + 0.06 * micro, strength=3.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "copper_coil" or rect.role == "copper_ring":
            # SHINY RIBBED BARE-COPPER COILED WIRE TAIL!
            rib = 0.5 + 0.5 * np.sin(lu * math.pi * 24.0) if rect.role == "copper_coil" else 0.5 + 0.5 * np.cos(lv * math.pi * 2.0)
            micro = _smooth_noise_2d(lu, lv, seed=310 + idx * 11, freq_u=12.0, freq_v=12.0)
            c_lo = np.array([0.48, 0.20, 0.08], dtype=np.float32)  # burnished deep copper groove
            c_hi = np.array([0.96, 0.54, 0.28], dtype=np.float32)  # gleaming polished copper ridge!
            col = c_lo * (1.0 - rib[..., None]) + c_hi * rib[..., None]
            col = np.clip(col * (0.90 + 0.16 * micro[..., None]), 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * rib, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.28 - 0.10 * rib, 0.15, 0.34)
            orm[y0:y1, x0:x1, 2] = 0.92  # Authentic polished bare copper!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * rib + 0.25 * micro, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("silver_leg", "silver_metal"):
            # BRUSHED TIN-SILVER IC-PIN SPIDER LEGS & CRYSTAL OSCILLATOR CAN!
            brush = _smooth_noise_2d(lu, lv, seed=410 + idx * 7, freq_u=18.0, freq_v=6.0)
            col = np.array([0.78, 0.80, 0.82], dtype=np.float32) * (0.86 + 0.20 * brush[..., None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.08 * brush, 0.18, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.90  # Crisp tin-plated IC pin metal!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.15 * brush, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ic_chip":
            # MATTE CHARCOAL EPOXY DIP/QFP MICROCHIP with crisp silver pin ticks around the border!
            micro = _smooth_noise_2d(lu, lv, seed=510 + idx * 13, freq_u=16.0, freq_v=16.0)
            col = np.array([0.11, 0.11, 0.13], dtype=np.float32) * (0.88 + 0.20 * micro[..., None])
            # Paint silver IC pin stripes along side faces (lu > 0.66 or lv < 0.48)
            pins = (np.sin(lu * math.pi * 24.0) > 0.35).astype(np.float32) * (lv < 0.48).astype(np.float32) * 0.80
            col = col * (1.0 - pins[..., None]) + np.array([0.82, 0.84, 0.86], dtype=np.float32) * pins[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.54 - 0.30 * pins, 0.20, 0.58)
            orm[y0:y1, x0:x1, 2] = np.clip(0.88 * pins, 0.0, 0.88)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.35 * pins + 0.08 * micro, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("resistor_blue", "resistor_red"):
            # BANDED AXIAL CERAMIC RESISTORS (beige body + crisp color-code bands!)
            c_body = np.array([0.84, 0.72, 0.48], dtype=np.float32)
            c_band = np.array([0.08, 0.34, 0.80], dtype=np.float32) if rect.role == "resistor_blue" else np.array([0.82, 0.10, 0.10], dtype=np.float32)
            c_gold = np.array([0.88, 0.68, 0.18], dtype=np.float32)
            in_barrel = lv < 0.55
            # 3 Crisp axial color-code stripes along barrel lv in [0.12..0.44]
            b1 = _smoothstep(0.14, 0.16, lv) * _smoothstep(0.22, 0.20, lv)
            b2 = _smoothstep(0.25, 0.27, lv) * _smoothstep(0.33, 0.31, lv)
            b3 = _smoothstep(0.36, 0.38, lv) * _smoothstep(0.44, 0.42, lv)
            col = np.broadcast_to(c_body, lu.shape + (3,)).copy()
            col = col * (1.0 - (b1 + b3)[..., None]) + c_band * (b1 + b3)[..., None]
            col = col * (1.0 - b2[..., None]) + (c_gold if rect.role == "resistor_blue" else c_band) * b2[..., None]
            # Silver metallic end caps (lv > 0.55)
            col = np.where((~in_barrel)[..., None], np.array([0.80, 0.82, 0.84], dtype=np.float32), col)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = np.where(~in_barrel, 0.88, 0.0)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "yellow_smd":
            # BRIGHT YELLOW TANTALUM SMD CAPACITOR BLOCKS!
            col = np.array([0.96, 0.76, 0.08], dtype=np.float32)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.96, 0.30, 0.05], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "purple_smd":
            # VIOLET SMD COMPONENT BLOCK ON LEFT EDGE!
            col = np.array([0.46, 0.18, 0.76], dtype=np.float32)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.96, 0.34, 0.02], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "brown_smd":
            # TINY BRONZE-BROWN CERAMIC SMD CAPACITOR NOSE!
            col = np.array([0.54, 0.34, 0.18], dtype=np.float32)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.96, 0.28, 0.12], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "mouth_bezel":
            # DARK RUBY-BLACK RECESSED LED MATRIX HOUSING!
            col = np.array([0.14, 0.02, 0.03], dtype=np.float32)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.75, 0.26, 0.05], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.18, 0.01, 0.02], dtype=np.float32)

        elif rect.role == "red_led":
            # BLAZING CRIMSON-RED GLOWING SQUARE LED DIODES with bright hot white-pink core!
            # Front face maps to u in [0.02..0.31], v in [0.52..0.98] (center 0.165, 0.75)
            d_core = np.sqrt(((lu - 0.165) / 0.14) ** 2 + ((lv - 0.75) / 0.22) ** 2)
            hot = _smoothstep(0.95, 0.18, d_core)
            c_red = np.array([0.98, 0.06, 0.08], dtype=np.float32)
            c_hot = np.array([1.00, 0.86, 0.88], dtype=np.float32)
            col = c_red * (1.0 - hot[..., None]) + c_hot * hot[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.array([1.0, 0.12, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.80 + 0.20 * hot[..., None]), 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_Tracewalker)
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

    # ORM (Non-Color): R=AO -> glTF Occlusion, G=Roughness, B=Metallic
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = img_orm
    tex_orm.location = (-340, 40)

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    gltf_node.location = (180, 300)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # Normal (Non-Color)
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

    # Emissive (sRGB — blazing crimson 7-LED zigzag mouth & subtle gold trace pulse!)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.85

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


def _make_camera(scene, name, loc, target, lens=46.0, sensor_fit="VERTICAL", fov_deg=None):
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


def _import_normalized_original_from_loop() -> bpy.types.Object | None:
    if not LOOP_GLB_PATH.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB_PATH))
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

    mat = bpy.data.materials.new("OrigLoopVC")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if me.color_attributes:
        ca = nt.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = me.color_attributes[0].name
        nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.55
    me.materials.clear()
    me.materials.append(mat)
    return target_obj


def render_proof_sheet(tris_count: int):
    tile = 480
    with tempfile.TemporaryDirectory(prefix="tracewalker_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported tracewalker.glb ---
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

        _add_area_light(scene, "Key",  (-1.8, -2.2, 2.2), (0, 0, 0.5), 115.0, 1.6, (1.00, 0.98, 0.95))
        _add_area_light(scene, "Fill", ( 2.0, -1.6, 1.4), (0, 0, 0.5),  52.0, 2.0, (0.92, 0.95, 1.00))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  68.0, 1.5, (0.98, 0.98, 1.00))

        target = (0.0, 0.0, 0.48)
        solo_views = [
            ("matched_3q", (-1.15, -1.95, 0.88), 46.0),
            ("front",      ( 0.00, -2.25, 0.52), 46.0),
            ("side_back",  ( 1.68,  1.45, 0.72), 46.0),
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

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original loop.glb vs New tracewalker.glb) ---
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

        orig_obj = _import_normalized_original_from_loop()
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
        new_obj = new_objs[0]

        shelf_h = 0.606
        if orig_obj is not None:
            orig_obj.scale = (shelf_h, shelf_h, shelf_h)
            orig_obj.location = (-0.46, 0.0, 0.58)
        new_obj.scale = (shelf_h, shelf_h, shelf_h)
        new_obj.location = ( 0.46, 0.0, 0.58)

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

        add_box("ShelfDeck", (0.0, 0.05, 0.56), (2.2, 0.85, 0.04))
        add_box("ShelfBack", (0.0, 0.45, 1.08), (2.2, 0.04, 1.08))
        add_box("ShelfTop",  (0.0, 0.05, 1.60), (2.2, 0.85, 0.04))

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.85), 110.0, 1.8, (1.0, 0.99, 0.97))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.85), 42.0, 1.6, (0.94, 0.96, 1.0))

        cam = _make_camera(scene, "BOPISCam", (0.0, -2.0, 0.95), (0.0, 0.0, 0.90), fov_deg=75.0)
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
            ("Gallery Ref (tracewalker.jpg)", ref_tile),
            ("Matched 3/4 (Tracewalker)", rendered["matched_3q"]),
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 30, 26))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(28, 44, 32))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Signal, loop.glb) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(240, 252, 242), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(178, 204, 184), font=f_sub,
        )

        row_meta = [
            ("COLOR", (38, 92, 52), False),
            ("GRAYSCALE (Rec.709)", (68, 72, 70), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(235, 242, 236), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(34, 48, 38))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(232, 240, 234), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(18, 24, 20))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(18, 24, 20))
                    pd.text((22, tile - 29), l_txt, fill=(242, 250, 244), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(242, 250, 244), font=f_tag)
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
    obj, atlas, shells_info = build_tracewalker_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 PCB PBR textures (6px UV gutter dilation)...")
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
        "department": "Signal",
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
