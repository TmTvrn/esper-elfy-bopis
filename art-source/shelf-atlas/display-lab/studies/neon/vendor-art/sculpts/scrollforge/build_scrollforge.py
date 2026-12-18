#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `scrollforge` (Scrollforge — Gallery Source #117, home: forge, scenery/station.glb, 11,590 raw tris).

Design Note:
  Animated wrought-iron blacksmith brazier golem with a blazing yellow-orange
  molten coal core caged inside 8 twisted helical iron bars between riveted
  shoulder/waist rings, topped by a sideways riveted horseshoe-jaw head with
  fierce glowing slit eyes and 3 curling iron scrollwork plumes, flexing
  twisted-cable arms ending in spiral-embossed blacksmith hammer fists, and
  4 curling wrought-iron scrollwork legs grounded cleanly on Z = 0.0.

Budget & Contract:
  - Target: ~2,400–3,600 tris (>70% reduction vs 11,590 raw tris in station.glb)
  - Single OPAQUE PBR material (`M_Scrollforge`), 4x1024x1024 PNGs packed into GLB
    with 6px UV gutter dilation and generous inter-material margins (zero seam bleed)
  - Root node named "scrollforge", extras: {"model": "scrollforge", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
GLB_PATH = OUT_DIR / "scrollforge.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/scrollforge.jpg"
STATION_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "scrollforge"
DISPLAY_NAME = "Scrollforge"
GALLERY_SOURCE = 117
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Scrollforge"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 11590
ORIGINAL_DIMS_BLENDER = [0.98733, 0.40632, 1.0]
SHELF_MAX_M = 0.504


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
# Watertight Analytic MeshBuilder (positive signed volume + outward cap winding)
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
        # Enforce positive signed volume so ALL faces (including flat bases/caps/belts) wind outward!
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
                rot_euler=(0.0, 0.0, 0.0)):
        """Watertight flat-shaded box with clean 3x2 non-overlapping per-face UVs & outward winding."""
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
        faces_spec = [
            ((0, 1, 5, 4), (0.02, 0.52, 0.31, 0.98)),  # -Y front hero cheek
            ((2, 3, 7, 6), (0.35, 0.52, 0.64, 0.98)),  # +Y back hero cheek
            ((3, 0, 4, 7), (0.68, 0.52, 0.98, 0.98)),  # -X striking face
            ((1, 2, 6, 5), (0.02, 0.02, 0.31, 0.48)),  # +X striking face
            ((4, 5, 6, 7), (0.35, 0.02, 0.64, 0.48)),  # +Z top
            ((3, 2, 1, 0), (0.68, 0.02, 0.98, 0.48)),  # -Z bottom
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
                 cap_end_scale: float = 0.45, smooth: bool = True, flat_caps: bool = False):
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
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * mid_s_off + eval_ring(st_s, fr_s, th, 0.80 if flat_caps else 0.72))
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
        cap_e_off = (re * 0.12) if flat_caps else (re * cap_end_scale * 0.85)
        mid_e_off = (re * 0.06) if flat_caps else (re * cap_end_scale * 0.42)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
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


# ---------------------------------------------------------------------------
# Build Scrollforge Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_scrollforge_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === 6px-SAFE NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Generous >= 0.015 (~15px) margins between different material groups -> ZERO seam bleed!
    # Row 1 (v in [0.640, 0.990]): Glowing Molten Coal Core, Left/Right Hammer Heads, Horseshoe Jaws (2)
    r_coal      = reg(AtlasRect("coal_core",    "molten_coal",   0.010, 0.645, 0.300, 0.988))
    r_ham_r     = reg(AtlasRect("hammer_r",     "hammer_head",   0.318, 0.645, 0.530, 0.988))
    r_ham_l     = reg(AtlasRect("hammer_l",     "hammer_head",   0.546, 0.645, 0.758, 0.988))
    r_jaw_u     = reg(AtlasRect("jaw_upper",    "riveted_iron",  0.776, 0.822, 0.990, 0.988))
    r_jaw_d     = reg(AtlasRect("jaw_lower",    "riveted_iron",  0.776, 0.645, 0.990, 0.808))

    # Row 2 (v in [0.400, 0.624]): Brazier Bowl, Top/Bottom Riveted Rings, 8 Twisted Iron Cage Bars
    r_bowl      = reg(AtlasRect("brazier_bowl", "forged_iron",   0.010, 0.516, 0.165, 0.622))
    r_neck      = reg(AtlasRect("neck_post",    "forged_iron",   0.010, 0.400, 0.100, 0.502))
    r_hood      = reg(AtlasRect("brow_hood",    "dark_recess",   0.114, 0.400, 0.175, 0.502))
    r_ring_t    = reg(AtlasRect("ring_top",     "riveted_iron",  0.192, 0.516, 0.365, 0.622))
    r_ring_b    = reg(AtlasRect("ring_bot",     "riveted_iron",  0.192, 0.400, 0.365, 0.502))
    cage_rects  = build_grid_rects("cage_bar",  "twisted_iron",  8, cols=4, rows=2,
                                   u0=0.382, v0=0.400, u1=0.840, v1=0.624, pad=0.006)
    eye_rects   = build_grid_rects("eye",       "glow_eye",      2, cols=1, rows=2,
                                   u0=0.858, v0=0.400, u1=0.990, v1=0.624, pad=0.008)
    atlas.extend(cage_rects)
    atlas.extend(eye_rects)

    # Row 3 (v in [0.195, 0.382]): Arms (4 cable lofts + 2 shoulders + 2 cuffs + 2 elbow scrolls) + 6 Plume Halves
    arm_rects   = build_grid_rects("arm_part",  "twisted_iron",  6, cols=3, rows=2,
                                   u0=0.008, v0=0.198, u1=0.330, v1=0.380, pad=0.006)
    cuff_rects  = build_grid_rects("cuff_part", "riveted_iron",  4, cols=2, rows=2,
                                   u0=0.346, v0=0.198, u1=0.560, v1=0.380, pad=0.006)
    plume_rects = build_grid_rects("plume",     "scroll_iron",   6, cols=3, rows=2,
                                   u0=0.576, v0=0.198, u1=0.992, v1=0.380, pad=0.006)
    atlas.extend(arm_rects)
    atlas.extend(cuff_rects)
    atlas.extend(plume_rects)

    # Row 4 (v in [0.008, 0.180]): 4 Curled Scrollwork Legs (8 strap halves) + 2 Waist Scroll Volutes
    leg_rects   = build_grid_rects("leg_scroll","scroll_iron",   8, cols=4, rows=2,
                                   u0=0.008, v0=0.008, u1=0.780, v1=0.180, pad=0.006)
    hip_rects   = build_grid_rects("hip_scroll","scroll_iron",   2, cols=1, rows=2,
                                   u0=0.798, v0=0.008, u1=0.992, v1=0.180, pad=0.006)
    atlas.extend(leg_rects)
    atlas.extend(hip_rects)

    # -----------------------------------------------------------------------
    # 1. GLOWING MOLTEN COAL BRAZIER CORE + BASIN BOWL + RIVETED IRON RINGS
    # -----------------------------------------------------------------------
    def lumpy_coal_deform(u, q):
        # Organic lumpy molten charcoal briquette bumps!
        bump = 1.0 + 0.08 * math.sin(u.x * 9.0) * math.cos(u.y * 9.0) + 0.06 * math.sin(u.z * 11.0 + u.x * 5.0)
        return q * bump

    mb.add_sphere("coal_core", "molten_coal", center=(0.0, 0.0, 0.425), radius=0.148,
                  segs=12, rings=7, rect=r_coal, scale_xyz=(1.04, 0.96, 1.05),
                  smooth=True, deform_fn=lumpy_coal_deform)

    # Dark wrought-iron brazier basin bowl cradling the bottom of the glowing coals!
    mb.add_loft("brazier_bowl", "forged_iron", [
        {"pos": (0.0, 0.0, 0.215), "rx": 0.068, "ry": 0.068},
        {"pos": (0.0, 0.0, 0.255), "rx": 0.138, "ry": 0.132},
        {"pos": (0.0, 0.0, 0.305), "rx": 0.178, "ry": 0.170},
    ], segs=10, rect=r_bowl, up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=True)

    # Heavy riveted wrought-iron upper shoulder collar ring & lower waist belt ring!
    mb.add_torus("ring_top", "riveted_iron", center=(0.0, 0.0, 0.568),
                 major_r=0.148, minor_r=0.025, segs_u=12, segs_v=4, rect=r_ring_t,
                 scale_xyz=(1.02, 0.96, 1.40), smooth=True)
    mb.add_torus("ring_bot", "riveted_iron", center=(0.0, 0.0, 0.305),
                 major_r=0.178, minor_r=0.026, segs_u=12, segs_v=4, rect=r_ring_b,
                 scale_xyz=(1.02, 0.96, 1.42), smooth=True)

    # 8 TWISTED HELICAL WROUGHT-IRON BRAZIER CAGE BARS spanning ring_bot -> ring_top!
    for ci in range(8):
        ang0 = (ci / 8.0) * 2.0 * math.pi + math.radians(12.0)
        twist = math.radians(24.0)
        pts_c = []
        for zf, rf, tf in [
            (0.295, 0.178, 0.00),
            (0.380, 0.216, 0.35),
            (0.480, 0.204, 0.70),
            (0.576, 0.148, 1.00),
        ]:
            a = ang0 + twist * tf
            pts_c.append({"pos": (math.cos(a) * rf, math.sin(a) * rf * 0.94, zf), "rx": 0.022, "ry": 0.018})
        mb.add_loft(f"cage_bar_{ci}", "twisted_iron", pts_c, segs=6, rect=cage_rects[ci],
                    up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Sturdy forged iron neck post joining brazier crown cleanly to the horseshoe jaw head!
    mb.add_loft("neck_post", "forged_iron", [
        {"pos": (0.0, 0.0, 0.548), "rx": 0.056, "ry": 0.052},
        {"pos": (0.0, 0.0, 0.618), "rx": 0.044, "ry": 0.042},
        {"pos": (0.0, 0.0, 0.672), "rx": 0.048, "ry": 0.044},
    ], segs=8, rect=r_neck, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # -----------------------------------------------------------------------
    # 2. ICONIC SMOOTH CURVED RIVETED HORSESHOE-JAW HEAD + GLOWING EYES + 3 SCROLL PLUMES!
    #    Opens cleanly toward +X (matching BOTH scrollforge.jpg AND station.glb!)
    # -----------------------------------------------------------------------
    # Smooth 5-station upper & lower horseshoe C-arch halves meeting cleanly at (-0.088, 0, 0.745)!
    jaw_u_st = [
        {"pos": (-0.088, 0.0, 0.736), "rx": 0.036, "ry": 0.036},
        {"pos": (-0.080, 0.0, 0.785), "rx": 0.036, "ry": 0.036},
        {"pos": (-0.042, 0.0, 0.822), "rx": 0.036, "ry": 0.036},
        {"pos": ( 0.036, 0.0, 0.826), "rx": 0.035, "ry": 0.034},
        {"pos": ( 0.145, 0.0, 0.812), "rx": 0.032, "ry": 0.032},
    ]
    mb.add_loft("jaw_upper", "riveted_iron", jaw_u_st, segs=6, rect=r_jaw_u,
                up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=True)

    jaw_d_st = [
        {"pos": (-0.088, 0.0, 0.752), "rx": 0.036, "ry": 0.036},
        {"pos": (-0.080, 0.0, 0.702), "rx": 0.036, "ry": 0.036},
        {"pos": (-0.042, 0.0, 0.666), "rx": 0.036, "ry": 0.036},
        {"pos": ( 0.036, 0.0, 0.662), "rx": 0.035, "ry": 0.034},
        {"pos": ( 0.140, 0.0, 0.674), "rx": 0.032, "ry": 0.032},
    ]
    mb.add_loft("jaw_lower", "riveted_iron", jaw_d_st, segs=6, rect=r_jaw_d,
                up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=True)

    # Dark hooded recessed brow block nestled cleanly under the upper horseshoe arch!
    mb.add_box("brow_hood", "dark_recess", center=(0.025, 0.0, 0.778), size_xyz=(0.148, 0.056, 0.052),
               rect=r_hood)

    # TWO FIERCE BLAZING YELLOW-ORANGE GLOWING SLIT EYES peering out from under the horseshoe brow!
    mb.add_sphere("eye_r", "glow_eye", center=(-0.008, -0.026, 0.772), radius=0.022,
                  segs=6, rings=4, rect=eye_rects[0], scale_xyz=(1.32, 0.65, 0.56),
                  rot_euler=(0.0, math.radians(-14.0), 0.0), smooth=True)
    mb.add_sphere("eye_l", "glow_eye", center=( 0.068, -0.026, 0.772), radius=0.022,
                  segs=6, rings=4, rect=eye_rects[1], scale_xyz=(1.32, 0.65, 0.56),
                  rot_euler=(0.0, math.radians( 14.0), 0.0), smooth=True)

    # THREE GRACEFUL SMOOTH CURLING WROUGHT-IRON SCROLLWORK PLUMES crowning the horseshoe head (Z -> 1.00!)
    def sample_spiral_2d(origin_xz, r0, r1, a0_deg, a1_deg, n_pts):
        out = []
        for k in range(n_pts):
            t = k / max(1, n_pts - 1)
            ang = math.radians(a0_deg + (a1_deg - a0_deg) * t)
            rr = r0 + (r1 - r0) * t
            out.append((origin_xz[0] + math.cos(ang) * rr, 0.0, origin_xz[1] + math.sin(ang) * rr))
        return out

    # Each plume built from smooth stem + tight smooth spiral volute -> lush wrought-iron curves & high min_dot_corner!
    plume_specs = [
        # Plume 0: Tall central crest sweeping up to Z = 1.00 and curling cleanly left!
        ([(-0.042, 0.0, 0.818), (-0.045, 0.0, 0.895), (-0.072, 0.0, 0.962), (-0.118, 0.0, 0.985)],
         sample_spiral_2d((-0.118, 0.932), 0.053, 0.020, 90.0, 315.0, 6)),
        # Plume 1: Rear-left scroll curl arcing out behind the horseshoe!
        ([(-0.080, 0.0, 0.785), (-0.118, 0.0, 0.842), (-0.165, 0.0, 0.865)],
         sample_spiral_2d((-0.165, 0.822), 0.043, 0.018, 90.0, 310.0, 6)),
        # Plume 2: Graceful upper-right curl arcing up-right (+X)!
        ([(-0.018, 0.0, 0.818), (-0.008, 0.0, 0.895), ( 0.025, 0.0, 0.950)],
         sample_spiral_2d(( 0.025, 0.910), 0.040, 0.017, 90.0, -135.0, 6)),
    ]
    p_idx = 0
    for pts_a, pts_b in plume_specs:
        st_a = [{"pos": p, "rx": 0.018, "ry": 0.026} for p in pts_a]
        st_b = [{"pos": p, "rx": 0.016 - 0.003 * (k / 5.0), "ry": 0.024 - 0.004 * (k / 5.0)} for k, p in enumerate(pts_b)]
        mb.add_loft(f"plume_{p_idx}", "scroll_iron", st_a, segs=5, rect=plume_rects[p_idx],
                    up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.40, smooth=True)
        p_idx += 1
        mb.add_loft(f"plume_{p_idx}", "scroll_iron", st_b, segs=5, rect=plume_rects[p_idx],
                    up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.40, cap_end_scale=0.50, smooth=True)
        p_idx += 1
    assert p_idx == 6

    # -----------------------------------------------------------------------
    # 3. TWO FLEXING TWISTED-IRON ARMS + ELBOW SCROLLS + CHUNKY HAMMER-HEAD FISTS!
    #    Span tuned cleanly so H_Z == 1.000 & W_X ~ 0.96 matching station.glb 1:1!
    # -----------------------------------------------------------------------
    arm_idx = 0
    cuff_idx = 0
    for sgn, sfx, h_rect in [(-1.0, "r", r_ham_r), (+1.0, "l", r_ham_l)]:
        # Riveted iron shoulder socket seated cleanly onto ring_top!
        mb.add_torus(f"shoulder_{sfx}", "riveted_iron", center=(sgn * 0.165, 0.0, 0.552),
                     major_r=0.044, minor_r=0.023, segs_u=8, segs_v=4, rect=cuff_rects[cuff_idx],
                     rot_euler=(0.0, math.radians(sgn * 76.0), 0.0), smooth=True)
        cuff_idx += 1

        # Upper twisted-iron cable arm sweeping outward & down to elbow!
        mb.add_loft(f"arm_upper_{sfx}", "twisted_iron", [
            {"pos": (sgn * 0.158, 0.0, 0.552), "rx": 0.027, "ry": 0.027},
            {"pos": (sgn * 0.238, 0.0, 0.495), "rx": 0.026, "ry": 0.026},
            {"pos": (sgn * 0.308, 0.0, 0.448), "rx": 0.027, "ry": 0.027},  # Compact muscular elbow!
        ], segs=6, rect=arm_rects[arm_idx], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.40, cap_end_scale=0.50, smooth=True)
        arm_idx += 1

        # Coiled wrought-iron elbow scroll volute curling cleanly underneath each elbow!
        mb.add_torus(f"elbow_scroll_{sfx}", "twisted_iron", center=(sgn * 0.314, 0.0, 0.422),
                     major_r=0.036, minor_r=0.018, segs_u=8, segs_v=4, rect=arm_rects[arm_idx],
                     rot_euler=(math.radians(90.0), 0.0, 0.0), smooth=True)
        arm_idx += 1

        # Rising twisted-iron forearm sweeping proudly UP to hammer fist!
        mb.add_loft(f"arm_fore_{sfx}", "twisted_iron", [
            {"pos": (sgn * 0.314, 0.0, 0.435), "rx": 0.028, "ry": 0.028},
            {"pos": (sgn * 0.358, 0.0, 0.525), "rx": 0.031, "ry": 0.031},
            {"pos": (sgn * 0.372, 0.0, 0.602), "rx": 0.034, "ry": 0.034},
        ], segs=6, rect=arm_rects[arm_idx], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.50, cap_end_scale=0.45, smooth=True)
        arm_idx += 1

        # Riveted iron wrist collar cuff right below the massive blacksmith hammer head!
        mb.add_torus(f"cuff_{sfx}", "riveted_iron", center=(sgn * 0.372, 0.0, 0.598),
                     major_r=0.046, minor_r=0.021, segs_u=8, segs_v=4, rect=cuff_rects[cuff_idx],
                     rot_euler=(0.0, math.radians(-sgn * 20.0), 0.0), smooth=True)
        cuff_idx += 1

        # MASSIVE BLOCKY BLACKSMITH HAMMER-HEAD FIST (embossed with glowing spiral scrollwork!)
        mb.add_box(f"hammer_{sfx}", "hammer_head", center=(sgn * 0.394, 0.0, 0.668),
                   size_xyz=(0.172, 0.126, 0.122), rect=h_rect,
                   rot_euler=(0.0, math.radians(-sgn * 22.0), 0.0))

    assert arm_idx == 6 and cuff_idx == 4

    # -----------------------------------------------------------------------
    # 4. FOUR GRACEFUL CURLED WROUGHT-IRON SCROLLWORK LEGS (GROUNDED ON Z = 0.0!)
    #    + 2 Decorative Waist-Hip Scroll Volutes
    # -----------------------------------------------------------------------
    leg_angles_deg = [180.0, 0.0, 270.0, 90.0]
    leg_spreads    = [0.245, 0.245, 0.165, 0.165]
    l_idx = 0
    for ang_deg, sp_r in zip(leg_angles_deg, leg_spreads):
        ang = math.radians(ang_deg)
        rad_dir = Vector((math.cos(ang), math.sin(ang), 0.0))
        tan_dir = Vector((-math.sin(ang), math.cos(ang), 0.0))

        # Upper S-arch sweeping smoothly down from brazier_bowl (Z=0.26) outward to ankle curve
        pts_a = [
            rad_dir * 0.078 + Vector((0.0, 0.0, 0.265)),
            rad_dir * (sp_r * 0.52) + Vector((0.0, 0.0, 0.212)),
            rad_dir * (sp_r * 0.88) + Vector((0.0, 0.0, 0.152)),
            rad_dir * (sp_r * 1.00) + Vector((0.0, 0.0, 0.088)),
        ]
        # Smooth 6-station parametric bottom scrollwork foot resting solidly at Z_min = 0.000!
        curl_ctr = rad_dir * (sp_r * 0.82) + Vector((0.0, 0.0, 0.068))
        pts_b = []
        for k in range(6):
            t = k / 5.0
            ca = math.radians(10.0 - 255.0 * t)  # sweeps smoothly down through -90° (Z_min!) and curls inward!
            cr = 0.052 - 0.024 * t
            pts_b.append(curl_ctr + rad_dir * (math.cos(ca) * cr) + Vector((0.0, 0.0, math.sin(ca) * cr)))

        st_a = [{"pos": p, "rx": 0.020, "ry": 0.028} for p in pts_a]
        st_b = [{"pos": p, "rx": 0.019 - 0.004 * (k / 5.0), "ry": 0.027 - 0.005 * (k / 5.0)} for k, p in enumerate(pts_b)]
        mb.add_loft(f"leg_upper_{l_idx}", "scroll_iron", st_a, segs=5, rect=leg_rects[l_idx],
                    up_hint=tan_dir, cap_start_scale=0.35, cap_end_scale=0.45, smooth=True)
        l_idx += 1
        mb.add_loft(f"leg_curl_{l_idx}", "scroll_iron", st_b, segs=5, rect=leg_rects[l_idx],
                    up_hint=tan_dir, cap_start_scale=0.45, cap_end_scale=0.50, smooth=True)
        l_idx += 1
    assert l_idx == 8

    # 2 Cute Decorative Hip Scroll Volutes flanking the lower riveted waist ring (-X / +X)!
    for hi, sgn in enumerate((-1.0, +1.0)):
        mb.add_torus(f"hip_scroll_{hi}", "scroll_iron", center=(sgn * 0.212, 0.0, 0.285),
                     major_r=0.032, minor_r=0.013, segs_u=8, segs_v=4, rect=hip_rects[hi],
                     rot_euler=(math.radians(90.0), 0.0, 0.0), smooth=True)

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
# Procedural 4 x 1024x1024 Bespoke Wrought-Iron & Molten Forge PBR Painter (6px Dilation!)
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Dark hammered charcoal wrought-iron neutral base
    alb = np.full((H, W, 3), np.array([0.16, 0.14, 0.14], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.46
    orm[..., 2] = 0.78
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    c_iron_lo = np.array([0.16, 0.14, 0.14], dtype=np.float32)  # weathered hammered wrought iron
    c_iron_hi = np.array([0.44, 0.39, 0.36], dtype=np.float32)  # burnished pewter-iron sheen!
    c_ember   = np.array([0.98, 0.36, 0.04], dtype=np.float32)  # red-hot forge edge glow!
    c_hot     = np.array([1.00, 0.88, 0.22], dtype=np.float32)  # incandescent golden-yellow heat!

    for idx, rect in enumerate(atlas):
        # 6px UV gutter dilation -> zero mipmap / cross-material seam bleed!
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "molten_coal":
            # BLAZING MOLTEN COAL BRAZIER HEART:
            # Organic chunky charcoal briquettes separated by incandescent golden-yellow magma cracks!
            n_cell1 = _smooth_noise_2d(lu, lv, seed=101, freq_u=4.5, freq_v=4.5)
            n_cell2 = _smooth_noise_2d(lu * 0.72 + lv * 0.68, lv * 0.72 - lu * 0.68, seed=117, freq_u=6.5, freq_v=6.5)
            coal_h = 0.56 * n_cell1 + 0.44 * n_cell2
            # Cracks (low coal_h) blaze incandescent yellow-white; tops of coal lumps are dark glowing embers!
            crack_m = _smoothstep(0.60, 0.28, coal_h)
            belly_heat = np.exp(-(((lv - 0.44) / 0.34) ** 2))
            heat = np.clip(crack_m * (0.48 + 0.72 * belly_heat) + 0.25 * belly_heat, 0.0, 1.0)

            c_char = np.array([0.16, 0.04, 0.02], dtype=np.float32)
            c_red  = np.array([0.94, 0.22, 0.02], dtype=np.float32)
            c_yel  = np.array([1.00, 0.92, 0.30], dtype=np.float32)
            t1 = np.clip(heat * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((heat - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = c_char * (1.0 - t1) + c_red * t1
            col = col * (1.0 - t2) + c_yel * t2

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * heat, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.35 * heat, 0.42, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(coal_h, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(col * (0.35 + 0.85 * heat[..., None]), 0.0, 1.0)

        elif rect.role == "hammer_head":
            # MASSIVE WEATHERED BLACKSMITH HAMMER HEAD with EMBOSSED SPIRAL SCROLLWORK on front/back cheeks
            # + forged red-hot bevel edge glow!
            hammer_n = _smooth_noise_2d(lu, lv, seed=210 + idx * 17, freq_u=14.0, freq_v=14.0)
            col = c_iron_lo * (1.0 - hammer_n[..., None]) + c_iron_hi * hammer_n[..., None]

            # Embossed spiral scroll on front cheek ([0.02..0.31, 0.52..0.98]) & back cheek ([0.35..0.64, 0.52..0.98])
            spiral_h = np.zeros_like(lu)
            edge_glow = np.zeros_like(lu)
            for (u0f, v0f, u1f, v1f, has_spiral) in [
                (0.02, 0.52, 0.31, 0.98, True),
                (0.35, 0.52, 0.64, 0.98, True),
                (0.68, 0.52, 0.98, 0.98, False),
                (0.02, 0.02, 0.31, 0.48, False),
                (0.35, 0.02, 0.64, 0.48, False),
                (0.68, 0.02, 0.98, 0.48, False),
            ]:
                fu = (lu - u0f) / (u1f - u0f)
                fv = (lv - v0f) / (v1f - v0f)
                in_f = (fu >= 0.0) & (fu <= 1.0) & (fv >= 0.0) & (fv <= 1.0)
                # Glowing red-hot forged bevel rim around every face of the hammer head!
                d_edge = np.minimum(np.minimum(fu, 1.0 - fu), np.minimum(fv, 1.0 - fv))
                eg = _smoothstep(0.11, 0.015, d_edge) * in_f.astype(np.float32)
                edge_glow = np.maximum(edge_glow, eg)

                if has_spiral:
                    # Crisp Archimedean spiral scroll embossed right on the hammer cheeks!
                    cx, cy = fu - 0.50, fv - 0.50
                    r = np.sqrt(cx * cx + cy * cy)
                    ang = np.arctan2(cy, cx)  # [-pi, pi]
                    phase = (r * 13.5 - ang / (2.0 * math.pi)) % 1.0
                    band = _smoothstep(0.30, 0.10, np.abs(phase - 0.5)) * _smoothstep(0.38, 0.32, r) * _smoothstep(0.03, 0.08, r)
                    spiral_h = np.maximum(spiral_h, band * in_f.astype(np.float32))

            col = col * (1.0 - 0.35 * spiral_h[..., None]) + np.array([0.46, 0.32, 0.24], dtype=np.float32) * (0.35 * spiral_h[..., None])
            col = col * (1.0 - 0.72 * edge_glow[..., None]) + c_ember * (0.72 * edge_glow[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * spiral_h, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.14 * spiral_h, 0.28, 0.54)
            orm[y0:y1, x0:x1, 2] = 0.80
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * spiral_h + 0.45 * hammer_n, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(c_ember * (0.58 * edge_glow + 0.22 * spiral_h)[..., None], 0.0, 0.75)

        elif rect.role == "riveted_iron":
            # HAMMERED RIVETED WROUGHT-IRON JAWS, COLLARS, RINGS & CUFFS with warm forge-edge glow!
            hammer_n = _smooth_noise_2d(lu, lv, seed=310 + idx * 13, freq_u=14.0, freq_v=14.0)
            rx = (lu * 9.0) % 1.0 - 0.5
            ry = (lv - 0.5) * 2.2
            rivet = _smoothstep(0.28, 0.10, np.sqrt(rx * rx + ry * ry))
            edge_g = _smoothstep(0.18, 0.02, np.minimum(lv, 1.0 - lv)) * 0.65

            col = c_iron_lo * (1.0 - hammer_n[..., None]) + c_iron_hi * hammer_n[..., None]
            col = col * (1.0 - 0.45 * rivet[..., None]) + np.array([0.48, 0.40, 0.34], dtype=np.float32) * (0.45 * rivet[..., None])
            col = col * (1.0 - edge_g[..., None]) + c_ember * edge_g[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * rivet, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.14 * rivet, 0.28, 0.54)
            orm[y0:y1, x0:x1, 2] = 0.82
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * rivet + 0.35 * hammer_n, strength=3.4)
            emi[y0:y1, x0:x1] = np.clip(c_ember * (0.52 * edge_g)[..., None], 0.0, 0.55)

        elif rect.role == "twisted_iron":
            # TWISTED ROPE-FORGED WROUGHT-IRON CAGE BARS & FLEXING ARMS with spiral fluting & inner coal bounce!
            twist_p = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 5.0 + lv * 2.0))
            hammer_n = _smooth_noise_2d(lu, lv, seed=410 + idx * 11, freq_u=14.0, freq_v=14.0)
            # Subtle fiery orange glow reflection along the ridges facing the molten brazier!
            glow_r = _smoothstep(0.68, 0.96, twist_p) * 0.52

            col = c_iron_lo * (1.0 - twist_p[..., None]) + c_iron_hi * twist_p[..., None]
            col = np.clip(col * (0.86 + 0.22 * hammer_n[..., None]), 0.0, 1.0)
            col = col * (1.0 - glow_r[..., None]) + c_ember * glow_r[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * twist_p, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.14 * twist_p, 0.30, 0.54)
            orm[y0:y1, x0:x1, 2] = 0.80
            nrm[y0:y1, x0:x1] = _height_to_normal(0.72 * twist_p + 0.28 * hammer_n, strength=3.4)
            emi[y0:y1, x0:x1] = np.clip(c_ember * (0.44 * glow_r)[..., None], 0.0, 0.45)

        elif rect.role in ("scroll_iron", "forged_iron"):
            # CURLING WROUGHT-IRON SCROLLWORK STRAPS, PLUMES & LEGS with glowing hot-forged edges!
            hammer_n = _smooth_noise_2d(lu, lv, seed=510 + idx * 17, freq_u=12.0, freq_v=12.0)
            # Glowing forged orange edge highlight along strap rims (lv near 0.25 or 0.75) & scroll tips!
            edge_rim = np.maximum(
                _smoothstep(0.14, 0.02, np.abs(lv - 0.25)),
                _smoothstep(0.14, 0.02, np.abs(lv - 0.75)),
            ) * (0.62 if rect.role == "scroll_iron" else 0.28)
            col = c_iron_lo * (1.0 - hammer_n[..., None]) + c_iron_hi * hammer_n[..., None]
            col = col * (1.0 - edge_rim[..., None]) + c_ember * edge_rim[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.82
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * hammer_n + 0.45 * edge_rim, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(c_ember * (0.58 * edge_rim)[..., None], 0.0, 0.58)

        elif rect.role == "dark_recess":
            # DEEP SOOT-BLACK HOODED BROW SHADOW CAVITY framing the blazing eyes!
            col = np.array([0.05, 0.04, 0.04], dtype=np.float32)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.65, 0.78, 0.20], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glow_eye":
            # FIERCE BLAZING INCANDESCENT YELLOW-ORANGE FORGE SLIT EYES!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sy = -np.sin(phi) * np.cos(theta)
            core = _smoothstep(-0.25, -0.78, sy)
            col = c_ember * (1.0 - core[..., None]) + c_hot * core[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.array([1.0, 0.12, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 1.0, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_Scrollforge)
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

    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = img_alb
    tex_alb.location = (-340, 320)
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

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

    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = img_nrm
    tex_nrm.location = (-340, -240)
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-60, -240)
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.95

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


def _import_normalized_original_from_station() -> bpy.types.Object | None:
    if not STATION_GLB_PATH.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB_PATH))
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

    mat = bpy.data.materials.new("OrigStationVC")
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
    with tempfile.TemporaryDirectory(prefix="scrollforge_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported scrollforge.glb ---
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

        _add_area_light(scene, "Key",  (-1.8, -2.2, 2.2), (0, 0, 0.5), 115.0, 1.6, (1.00, 0.96, 0.92))
        _add_area_light(scene, "Fill", ( 2.0, -1.6, 1.4), (0, 0, 0.5),  52.0, 2.0, (0.94, 0.96, 1.00))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  72.0, 1.5, (1.00, 0.94, 0.88))

        target = (0.0, 0.0, 0.49)
        solo_views = [
            ("matched_3q", (-0.75, -2.20, 0.68), 44.0),
            ("front",      ( 0.00, -2.35, 0.52), 44.0),
            ("side_back",  ( 1.75,  1.45, 0.68), 44.0),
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

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original station.glb vs New scrollforge.glb) ---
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

        orig_obj = _import_normalized_original_from_station()
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
        new_obj = new_objs[0]

        shelf_h = SHELF_MAX_M
        if orig_obj is not None:
            orig_obj.scale = (shelf_h, shelf_h, shelf_h)
            orig_obj.location = (-0.42, 0.0, 0.62)
        new_obj.scale = (shelf_h, shelf_h, shelf_h)
        new_obj.location = ( 0.42, 0.0, 0.62)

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

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.88), 110.0, 1.8, (1.0, 0.99, 0.97))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.88), 42.0, 1.6, (0.94, 0.96, 1.0))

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
            ("Gallery Ref (scrollforge.jpg)", ref_tile),
            ("Matched 3/4 (Scrollforge)", rendered["matched_3q"]),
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (32, 24, 22))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(48, 30, 22))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Forge) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(255, 244, 232), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(218, 188, 168), font=f_sub,
        )

        row_meta = [
            ("COLOR", (128, 52, 20), False),
            ("GRAYSCALE (Rec.709)", (72, 68, 66), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(246, 238, 232), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(54, 38, 32))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(244, 234, 228), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 214, tile - 10], fill=(24, 18, 16))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(24, 18, 16))
                    pd.text((22, tile - 29), l_txt, fill=(252, 244, 238), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(252, 244, 238), font=f_tag)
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
    obj, atlas, shells_info = build_scrollforge_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 wrought-iron & molten forge PBR textures (6px dilation)...")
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
        "department": "Forge",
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
