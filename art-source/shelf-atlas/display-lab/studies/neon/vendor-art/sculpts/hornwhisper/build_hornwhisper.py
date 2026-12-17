#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `hornwhisper` (Hornwhisper — Gallery Source #247, home: choir,
scenery/attic.glb, 2,028 raw tris, glass_nodes: 0, max_m: 0.56).

Design Note:
  Surreal gothic-circus choir gramophone-beast prancing on three striped legs:
    - Giant hollow 12-faceted stitched cream-parchment gramophone horn bell
      with a jagged ring of 16 sharp bone-ivory fangs around the inner mouth
      rim and hypnotic concentric hot-magenta & wine-crimson rings inside the
      deep trumpet throat.
    - Eerie little stitched screaming choir-doll face orb nestled inside the
      bell throat with wide jaundiced-yellow glowing eyes and an open O-shaped
      singing/screaming mouth.
    - Graceful S-curved parchment-and-burgundy striped swan neck with cross-
      stitch seam descending into a plump faceted circus-tent body painted with
      bold burgundy spiral flank motifs and stitched belly stripes.
    - Ornate royal-magenta saddle mantle trimmed with gold borders, circular
      gold studs, and pointed ragged crimson-magenta collar/skirt fringe tabs.
    - Three (3) expressive striped tripod prancing legs ending in sharp faceted
      dark-crimson hooves grounded cleanly on Z = 0.0.

Budget & Contract:
  - Target: ~1,600–2,000 tris (cleaner & lighter than 2,028 raw tris in attic.glb)
  - Single OPAQUE PBR material (`M_Hornwhisper`), 4x1024x1024 PNGs packed into
    GLB with 6px UV gutter dilation and mathematically verified non-overlapping UVs
  - Root node named "hornwhisper", extras:
    {"model": "hornwhisper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
GLB_PATH = OUT_DIR / "hornwhisper.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hornwhisper.jpg"
ATTIC_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "hornwhisper"
DISPLAY_NAME = "Hornwhisper"
GALLERY_SOURCE = 247
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Hornwhisper"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 2028
ORIGINAL_DIMS_BLENDER = [0.74062, 0.61013, 1.00000]
SHELF_MAX_M = 0.56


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
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0045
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

    def add_pyramid_fang(self, name: str, role: str, base_center, tip_pos, radius: float,
                         rect: AtlasRect, up_hint=Vector((0.0, 0.0, 1.0))):
        """Ultra-clean 4-sided watertight fang (6 tris: 4 side faces + 2 base cap tris)."""
        bc = Vector(base_center)
        tp = Vector(tip_pos)
        t = (tp - bc).normalized()
        uh = up_hint.normalized()
        if abs(t.dot(uh)) > 0.90:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t.x) < 0.9 else Vector((0.0, 1.0, 0.0))
        b = (uh - t * uh.dot(t)).normalized()
        n = b.cross(t).normalized()

        verts = [
            bc + n * radius,
            bc + b * radius,
            bc - n * radius,
            bc - b * radius,
            tp,
        ]
        # 4 side tris (0,1,4), (1,2,4), (2,3,4), (3,0,4) + 2 base tris (0,3,2), (0,2,1)
        # Disjoint non-overlapping UV layout inside [0.02..0.98]^2!
        tris = [
            (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4),
            (0, 3, 2), (0, 2, 1),
        ]
        uvs = [
            ((0.02, 0.02), (0.24, 0.02), (0.13, 0.98)),
            ((0.26, 0.02), (0.48, 0.02), (0.37, 0.98)),
            ((0.50, 0.02), (0.72, 0.02), (0.61, 0.98)),
            ((0.74, 0.02), (0.96, 0.02), (0.85, 0.98)),
            ((0.05, 0.55), (0.18, 0.55), (0.18, 0.85)),
            ((0.05, 0.55), (0.18, 0.85), (0.05, 0.85)),
        ]
        # Wait: ensure base UVs do NOT overlap side UVs! Place side tris in v=[0.35..0.98] and base in v=[0.02..0.30]!
        uvs = [
            ((0.02, 0.36), (0.24, 0.36), (0.13, 0.98)),
            ((0.26, 0.36), (0.48, 0.36), (0.37, 0.98)),
            ((0.50, 0.36), (0.72, 0.36), (0.61, 0.98)),
            ((0.74, 0.36), (0.96, 0.36), (0.85, 0.98)),
            ((0.10, 0.02), (0.45, 0.02), (0.45, 0.30)),
            ((0.10, 0.02), (0.45, 0.30), (0.10, 0.30)),
        ]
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

    def add_hollow_horn_bell(self, name: str, role: str, origin, aim_dir, segs: int,
                             rect: AtlasRect) -> tuple[list[Vector], list[Vector]]:
        """
        Watertight double-walled faceted scalloped gramophone horn bell!
        Topologically a closed genus-0 sphere (outer back -> outer flare ->
        beveled polygonal rim -> deep concave inner magenta funnel -> inner floor).
        Returns (rim_anchor_pts, rim_inward_dirs) for placing the ring of ivory fangs!
        """
        orig = Vector(origin)
        axis = Vector(aim_dir).normalized()
        up = Vector((0.0, 0.0, 1.0))
        right = axis.cross(up).normalized()
        up_o = right.cross(axis).normalized()

        # Meridian profile: (radius, axial_dist_along_aim, organic_jag_amp, uv_v)
        # Note: outer wall (v: 0.04..0.44), rim bevel (v: 0.44..0.56), inner magenta funnel (v: 0.56..0.96)
        profile = [
            (0.042, 0.000, 0.00, 0.05),  # 0: outer throat base
            (0.074, 0.076, 0.02, 0.17),  # 1: outer lower flare
            (0.144, 0.162, 0.05, 0.30),  # 2: outer mid flare
            (0.246, 0.248, 0.09, 0.43),  # 3: outer wide polygonal rim
            (0.260, 0.266, 0.10, 0.50),  # 4: rim outer lip peak
            (0.224, 0.264, 0.08, 0.57),  # 5: rim inner mouth lip
            (0.148, 0.198, 0.04, 0.70),  # 6: inner upper funnel
            (0.086, 0.122, 0.02, 0.83),  # 7: inner mid funnel
            (0.040, 0.060, 0.00, 0.94),  # 8: inner deep throat
        ]
        jag_pattern = [1.07, 0.94, 1.05, 0.95, 1.08, 0.93, 1.05, 0.95, 1.07, 0.94, 1.04, 0.96]

        verts: list[Vector] = []
        apex_back = len(verts)
        verts.append(orig - axis * 0.012)

        rings_idx = []
        for pi, (rad, dist, jag_amp, _v) in enumerate(profile):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                jmul = 1.0 + (jag_pattern[j % len(jag_pattern)] - 1.0) * (jag_amp / 0.09 if jag_amp > 0 else 0.0)
                rr = rad * jmul
                p = orig + axis * dist + (right * math.cos(th) + up_o * math.sin(th)) * rr
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        apex_inner = len(verts)
        verts.append(orig + axis * 0.050)

        tris, uvs = [], []
        v0_ring = profile[0][3]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_back, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, v0_ring), (u0, v0_ring)))

        for r in range(len(profile) - 1):
            va, vb = profile[r][3], profile[r + 1][3]
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = profile[-1][3]
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_inner))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

        # Compute 20 sharp fang anchors seated firmly inside the wide rim wall!
        fang_bases, fang_dirs = [], []
        n_fangs = 20
        for k in range(n_fangs):
            th = 2.0 * math.pi * (k + 0.25) / n_fangs
            rad_dir = (right * math.cos(th) + up_o * math.sin(th)).normalized()
            base_p = orig + axis * 0.252 + rad_dir * 0.228
            in_dir = (-rad_dir * 0.88 + axis * 0.46).normalized()
            fang_bases.append(base_p)
            fang_dirs.append(in_dir)
        return fang_bases, fang_dirs

    def add_saddle_mantle(self, name: str, role: str, body_center, body_rx: float,
                          body_ry: float, body_rz: float, segs: int, rect: AtlasRect):
        """
        Watertight 3D scalloped royal-magenta saddle blanket with pointed tattered
        hem tips draped snugly over the upper circus-tent body, leaving the bold
        burgundy flank spirals exposed clearly below!
        """
        bc = Vector(body_center)
        verts: list[Vector] = []
        top_outer = len(verts)
        verts.append(bc + Vector((0.0, 0.0, body_rz * 1.12)))

        outer_spec = [
            (math.radians(28.0), 1.09, 0.00, 0.16),
            (math.radians(52.0), 1.09, 0.03, 0.34),
            (math.radians(70.0), 1.11, 0.16, 0.52),  # Higher scalloped skirt exposing flank spirals!
        ]
        rings = []
        for phi, rm, jamp, _v in outer_spec:
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                z_jag = (-0.044 if (j % 2 == 0) else 0.012) * (jamp / 0.16 if jamp > 0 else 0.0)
                p = bc + Vector((
                    math.sin(th) * sp * body_rx * rm,
                    -math.cos(th) * sp * body_ry * rm,
                    cp * body_rz * rm + z_jag,
                ))
                row.append(len(verts)); verts.append(p)
            rings.append(row)

        inner_row = []
        sp_in, cp_in = math.sin(math.radians(66.0)), math.cos(math.radians(66.0))
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = bc + Vector((
                math.sin(th) * sp_in * body_rx * 0.85,
                -math.cos(th) * sp_in * body_ry * 0.85,
                cp_in * body_rz * 0.85,
            ))
            inner_row.append(len(verts)); verts.append(p)
        rings.append(inner_row)

        bot_inner = len(verts)
        verts.append(bc + Vector((0.0, 0.0, body_rz * 0.55)))

        vs = [0.16, 0.34, 0.52, 0.78]
        tris, uvs = [], []
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((top_outer, rings[0][j], rings[0][jn]))
            uvs.append(((um, 0.0), (u0, vs[0]), (u1, vs[0])))
        for r in range(len(rings) - 1):
            va, vb = vs[r], vs[r + 1]
            ra, rb = rings[r], rings[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))
        last_row = rings[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], bot_inner, last_row[jn]))
            uvs.append(((u0, vs[-1]), (um, 1.0), (u1, vs[-1])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Hornwhisper (hornwhisper) Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_hornwhisper_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    def reg_grid(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=0.0045):
        rs = build_grid_rects(prefix, role, count, cols, rows, u0, v0, u1, v1, pad=pad)
        atlas.extend(rs)
        return rs

    # --- Strict Disjoint UV Atlas Layout (>= 0.018 inter-group margins for 6px dilation!) ---
    r_bell = reg(AtlasRect("horn_bell", "horn_bell", 0.020, 0.540, 0.520, 0.980))
    r_face   = reg(AtlasRect("face_orb", "face_orb",     0.545, 0.740, 0.980, 0.980))
    r_saddle = reg(AtlasRect("saddle",   "saddle_cloth", 0.545, 0.540, 0.980, 0.720))
    r_body = reg(AtlasRect("circus_body", "circus_body", 0.020, 0.240, 0.480, 0.520))

    stripe_rects = reg_grid("stripe", "striped_limb", 8, 4, 2, 0.502, 0.240, 0.982, 0.520, pad=0.005)
    st_idx = 0

    def next_stripe():
        nonlocal st_idx
        r = stripe_rects[st_idx]; st_idx += 1; return r

    # 20 sharp bone-ivory fangs (10x2 grid) + 3 crimson hooves + 2 glowing doll eyes!
    fang_rects = reg_grid("fang", "ivory_fang",   20, 10, 2, 0.020, 0.020, 0.600, 0.220, pad=0.0035)
    hoof_rects = reg_grid("hoof", "crimson_hoof",  3,  3, 1, 0.620, 0.020, 0.840, 0.220, pad=0.005)
    eye_rects  = reg_grid("eye",  "doll_eye",      2,  2, 1, 0.860, 0.020, 0.982, 0.220, pad=0.0045)

    for i in range(len(atlas)):
        a = atlas[i]
        for j in range(i + 1, len(atlas)):
            b = atlas[j]
            ov_u = min(a.u1, b.u1) - max(a.u0, b.u0)
            ov_v = min(a.v1, b.v1) - max(a.v0, b.v0)
            if ov_u > -0.002 and ov_v > -0.002:
                raise AssertionError(f"AtlasRect overlap/too-close: {a.name} vs {b.name}")

    # -----------------------------------------------------------------------
    # 1. PLUMP FACETED CIRCUS-TENT BODY + ORNATE MAGENTA-GOLD SADDLE MANTLE!
    # -----------------------------------------------------------------------
    body_c = Vector((-0.075, 0.035, 0.305))
    body_rx, body_ry, body_rz = 0.168, 0.150, 0.122
    mb.add_sphere("circus_body", "circus_body", center=body_c, radius=1.0,
                  segs=14, rings=8, rect=r_body,
                  scale_xyz=(body_rx, body_ry, body_rz), smooth=False)

    mb.add_saddle_mantle("saddle_mantle", "saddle_cloth", body_c,
                         body_rx, body_ry, body_rz, segs=14, rect=r_saddle)

    # -----------------------------------------------------------------------
    # 2. GRACEFUL S-CURVED PARCHMENT & BURGUNDY STRIPED NECK (2 SMOOTH SEGMENTS!)
    # -----------------------------------------------------------------------
    mb.add_loft("neck_lower", "striped_limb", [
        {"pos": (-0.015, -0.025, 0.385), "rx": 0.068, "ry": 0.064},
        {"pos": (-0.038,  0.008, 0.485), "rx": 0.044, "ry": 0.042},
        {"pos": (-0.055,  0.032, 0.585), "rx": 0.036, "ry": 0.035},
    ], segs=8, rect=next_stripe(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.45, smooth=False)

    mb.add_loft("neck_upper", "striped_limb", [
        {"pos": (-0.052,  0.028, 0.578), "rx": 0.036, "ry": 0.035},
        {"pos": (-0.010,  0.012, 0.658), "rx": 0.040, "ry": 0.038},
        {"pos": ( 0.052, -0.018, 0.708), "rx": 0.050, "ry": 0.048},
    ], segs=8, rect=next_stripe(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.35, smooth=False)

    # -----------------------------------------------------------------------
    # 3. GIANT HOLLOW 12-FACETED GRAMOPHONE HORN BELL + 20 IVORY FANGS + SCREAMING DOLL FACE!
    # -----------------------------------------------------------------------
    bell_orig = Vector((0.045, -0.015, 0.705))
    bell_aim = Vector((0.36, -0.88, 0.30)).normalized()
    fang_bases, fang_dirs = mb.add_hollow_horn_bell(
        "horn_bell", "horn_bell", origin=bell_orig, aim_dir=bell_aim, segs=12, rect=r_bell
    )

    for fi, (fb, fd) in enumerate(zip(fang_bases, fang_dirs)):
        flen = 0.066 if (fi % 2 == 0) else 0.050
        frad = 0.018 if (fi % 2 == 0) else 0.014
        mb.add_pyramid_fang(f"fang_{fi}", "ivory_fang",
                            base_center=fb - fd * 0.015,
                            tip_pos=fb + fd * flen,
                            radius=frad, rect=fang_rects[fi])

    face_c = bell_orig + bell_aim * 0.122
    face_quat = Vector((0.0, -1.0, 0.0)).rotation_difference(bell_aim)
    face_rot = face_quat.to_euler()
    face_R = face_quat.to_matrix()
    mb.add_sphere("face_orb", "face_orb", center=face_c, radius=0.072,
                  segs=12, rings=8, rect=r_face, scale_xyz=(1.00, 0.96, 1.04),
                  rot_euler=face_rot, smooth=True)

    for ei, ex in enumerate([-0.026, 0.026]):
        ep = face_c + (face_R @ Vector((ex, -0.061, 0.017)))
        mb.add_sphere(f"doll_eye_{ei}", "doll_eye", center=ep, radius=0.020,
                      segs=8, rings=5, rect=eye_rects[ei], scale_xyz=(1.0, 0.72, 1.0),
                      rot_euler=face_rot, smooth=True)

    # -----------------------------------------------------------------------
    # 4. THREE (3) STRIPED TRIPOD PRANCING LEGS + SHARP POINTED CRIMSON HOOVES!
    #    Faithful to BOTH hornwhisper.jpg AND attic.glb tripod gait!
    # -----------------------------------------------------------------------
    tripod_legs = [
        # Leg 0: Front-Right (+X, -Y) — bold forward prancing stride planted on Z = 0.0!
        ("leg_fr",
         [( 0.035, -0.045, 0.275), ( 0.125, -0.105, 0.235), ( 0.185, -0.145, 0.185)],
         [( 0.182, -0.142, 0.188), ( 0.218, -0.165, 0.105), ( 0.245, -0.182, 0.042)],
         ( 0.248, -0.185, 0.052), ( 0.268, -0.205, 0.002)),
        # Leg 1: Center/Front-Left (-X, -Y) — stepping support leg planted on Z = 0.0!
        ("leg_fl",
         [(-0.075, -0.045, 0.245), (-0.055, -0.085, 0.175), (-0.045, -0.105, 0.125)],
         [(-0.046, -0.102, 0.128), (-0.068, -0.115, 0.078), (-0.085, -0.125, 0.036)],
         (-0.082, -0.122, 0.044), (-0.058, -0.148, 0.002)),
        # Leg 2: Rear-Left (-X, +Y) — spirited trailing prancing leg kicking back!
        ("leg_rl",
         [(-0.185,  0.075, 0.275), (-0.255,  0.115, 0.258), (-0.295,  0.142, 0.212)],
         [(-0.292,  0.140, 0.215), (-0.312,  0.155, 0.148), (-0.328,  0.168, 0.095)],
         (-0.326,  0.166, 0.104), (-0.358,  0.185, 0.052)),
    ]
    for li, (lname, thigh_pts, shin_pts, hoof_top, hoof_tip) in enumerate(tripod_legs):
        mb.add_loft(f"{lname}_thigh", "striped_limb", [
            {"pos": thigh_pts[0], "rx": 0.042, "ry": 0.038},
            {"pos": thigh_pts[1], "rx": 0.032, "ry": 0.030},
            {"pos": thigh_pts[2], "rx": 0.024, "ry": 0.023},
        ], segs=6, rect=next_stripe(), up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

        mb.add_loft(f"{lname}_shin", "striped_limb", [
            {"pos": shin_pts[0], "rx": 0.024, "ry": 0.023},
            {"pos": shin_pts[1], "rx": 0.021, "ry": 0.020},
            {"pos": shin_pts[2], "rx": 0.018, "ry": 0.018},
        ], segs=6, rect=next_stripe(), up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

        # Sharp faceted dark-crimson circus hoof!
        ht = Vector(hoof_top)
        hb = Vector(hoof_tip)
        hm = ht.lerp(hb, 0.55)
        mb.add_loft(f"{lname}_hoof", "crimson_hoof", [
            {"pos": ht, "rx": 0.020, "ry": 0.020},
            {"pos": hm, "rx": 0.028, "ry": 0.024},
            {"pos": hb, "rx": 0.012, "ry": 0.012},
        ], segs=4, rect=hoof_rects[li], up_hint=Vector((0.0, 1.0, 0.0)),
                    flat_caps=True, smooth=False, angle_offset=math.pi * 0.25)

    assert st_idx == 8, f"Expected 8 striped rects used, got {st_idx}"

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
# Procedural 4 x 1024x1024 Gothic-Circus Choir PBR Texture Painter (6px Dilation!)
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


def _archimedean_spiral_mask(x, y, max_r=0.14, turns=2.3, width=0.016):
    """Crisp Archimedean circus-swirl spiral mask in local (x, y) coords!"""
    r = np.sqrt(x * x + y * y)
    ang = np.arctan2(y, x)
    ang = np.where(ang < 0.0, ang + 2.0 * math.pi, ang)
    spacing = max_r / turns
    # Distance to nearest spiral turn
    r_expected = (ang / (2.0 * math.pi)) * spacing
    k = np.round((r - r_expected) / spacing)
    r_near = np.clip(r_expected + k * spacing, 0.0, max_r)
    d = np.abs(r - r_near)
    # Softly terminate outside max_r
    d = np.where(r > max_r + width, r - max_r, d)
    return np.clip(1.0 - (d - width * 0.45) / (width * 0.45), 0.0, 1.0)


def _stitch_line_mask(dist, along, period=0.075, line_w=0.008, tick_len=0.026):
    """Hand-sewn gothic cross-stitch seam mask!"""
    seam = np.clip(1.0 - dist / line_w, 0.0, 1.0)
    phase = np.abs(((along / period) % 1.0) - 0.5) * period
    tick = np.clip(1.0 - phase / (line_w * 0.9), 0.0, 1.0) * np.clip(1.0 - dist / tick_len, 0.0, 1.0)
    return np.clip(seam + tick, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    W = H = TEX_SIZE
    albedo = np.full((H, W, 3), [0.68, 0.58, 0.46], dtype=np.float32)
    ao_map = np.ones((H, W), dtype=np.float32)
    rough_map = np.full((H, W), 0.80, dtype=np.float32)
    metal_map = np.zeros((H, W), dtype=np.float32)
    height_map = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    c_parch_hi = np.array([0.84, 0.75, 0.62], dtype=np.float32)
    c_parch_lo = np.array([0.52, 0.41, 0.31], dtype=np.float32)
    c_burg     = np.array([0.34, 0.08, 0.13], dtype=np.float32)
    c_magenta  = np.array([0.78, 0.07, 0.36], dtype=np.float32)
    c_darkmag  = np.array([0.24, 0.02, 0.11], dtype=np.float32)
    c_gold     = np.array([0.82, 0.66, 0.24], dtype=np.float32)
    c_thread   = np.array([0.14, 0.06, 0.06], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)
        role = rect.role

        if role == "horn_bell":
            # Outer bell (lv < 0.46): weathered stitched cream-parchment with burgundy bands
            # Rim bevel (0.46 <= lv <= 0.56): pale weathered stitched parchment rim lip
            # Inner funnel (lv > 0.56): HYPNOTIC CONCENTRIC HOT-MAGENTA & WINE-CRIMSON RINGS!
            grunge = _smooth_noise_2d(lu, lv, seed=101, freq_u=10.0, freq_v=10.0)
            fine = _smooth_noise_2d(lu, lv, seed=137, freq_u=24.0, freq_v=24.0)

            # Base parchment for outer + rim
            parch = c_parch_lo * (1.0 - grunge[..., None]) + c_parch_hi * grunge[..., None]
            # Subtle burgundy bands near outer throat base (lv < 0.24)
            band = np.clip(np.sin(lv * math.pi * 16.0) * 3.0, 0.0, 1.0) * np.clip((0.26 - lv) / 0.12, 0.0, 1.0)
            outer_col = parch * (1.0 - 0.72 * band[..., None]) + c_burg * (0.72 * band[..., None])

            # Cross-stitches at 4 corners of the scalloped parchment rim (lv ~ 0.44..0.55)
            rim_zone = np.exp(-((lv - 0.49) / 0.06) ** 2)
            st_u = np.minimum(np.abs(((lu * 4.0) % 1.0) - 0.5), 0.5)
            rim_stitch = _stitch_line_mask(st_u * 0.25, lv, period=0.035, line_w=0.005, tick_len=0.018) * rim_zone
            outer_col = outer_col * (1.0 - 0.80 * rim_stitch[..., None]) + c_thread * (0.80 * rim_stitch[..., None])

            # Inner vivid concentric hot-magenta & deep wine-crimson rings (lv in [0.56..1.0])!
            t_in = np.clip((lv - 0.55) / 0.45, 0.0, 1.0)
            # 3 bold bright hot-magenta concentric bands alternating with deep dark velvet-crimson!
            ring_wave = 0.5 + 0.5 * np.sin((t_in * 3.2 - 0.15) * 2.0 * math.pi)
            ring_sharp = np.clip((ring_wave - 0.30) * 2.6, 0.0, 1.0)
            # Radial acoustic rib streaks
            ribs = 0.85 + 0.15 * np.sin(lu * 2.0 * math.pi * 24.0)
            inner_col = (c_darkmag * (1.0 - ring_sharp[..., None]) + c_magenta * ring_sharp[..., None]) * ribs[..., None]
            # Darken deep throat center slightly for haunting depth around the doll-face orb
            inner_col *= (1.0 - 0.45 * (t_in ** 1.8)[..., None])

            in_mask = np.clip((lv - 0.53) / 0.04, 0.0, 1.0)
            col = outer_col * (1.0 - in_mask[..., None]) + inner_col * in_mask[..., None]

            # Subtle warm-magenta emissive sheen inside the glowing hypnotic horn rings!
            emi = (in_mask * ring_sharp * 0.24)[..., None] * np.array([0.85, 0.06, 0.38], dtype=np.float32)

            ao = np.clip(0.86 + 0.12 * grunge - 0.25 * (in_mask * (t_in ** 2)), 0.45, 1.0)
            rough = np.clip(0.82 - 0.14 * in_mask + 0.08 * fine, 0.58, 0.92)
            metal = np.zeros_like(lu)
            h = np.clip(0.48 + 0.22 * grunge + 0.14 * fine - 0.25 * rim_stitch + 0.12 * in_mask * ring_sharp, 0.0, 1.0)

        elif role == "face_orb":
            # Creepy stitched parchment/flesh screaming choir-doll face!
            # Sphere UV: u=0.5 is front (-Y), v=0.5 is equator (middle of face!)
            grunge = _smooth_noise_2d(lu, lv, seed=201, freq_u=10.0, freq_v=10.0)
            c_flesh_hi = np.array([0.82, 0.68, 0.62], dtype=np.float32)
            c_flesh_lo = np.array([0.48, 0.32, 0.30], dtype=np.float32)
            col = c_flesh_lo * (1.0 - grunge[..., None]) + c_flesh_hi * grunge[..., None]

            # Dark sunken eye-socket shading around the two eyes (u = 0.40 & 0.60, v = 0.56)
            sock_l = np.exp(-(((lu - 0.405) / 0.055) ** 2 + ((lv - 0.565) / 0.065) ** 2))
            sock_r = np.exp(-(((lu - 0.595) / 0.055) ** 2 + ((lv - 0.565) / 0.065) ** 2))
            socks = np.clip(sock_l + sock_r, 0.0, 1.0)
            col *= (1.0 - 0.65 * socks[..., None])

            # Angry/anguished furrowed V-brows & stitched forehead rune
            brow_l = np.exp(-(((lu - 0.43) / 0.06) ** 2 + ((lv - (0.64 + (0.43 - lu) * 0.45)) / 0.015) ** 2))
            brow_r = np.exp(-(((lu - 0.57) / 0.06) ** 2 + ((lv - (0.64 + (lu - 0.57) * 0.45)) / 0.015) ** 2))
            brows = np.clip(brow_l + brow_r, 0.0, 1.0)
            col = col * (1.0 - 0.72 * brows[..., None]) + c_thread * (0.72 * brows[..., None])

            # Tiny dark pinched nostrils at (u=0.485, 0.515, v=0.495)
            nos = np.exp(-(((lu - 0.485) / 0.010) ** 2 + ((lv - 0.495) / 0.012) ** 2)) + \
                  np.exp(-(((lu - 0.515) / 0.010) ** 2 + ((lv - 0.495) / 0.012) ** 2))
            col *= (1.0 - 0.75 * np.clip(nos, 0.0, 1.0)[..., None])

            # HUGE WIDE-OPEN O-SHAPED SCREAMING / SINGING MOUTH at (u=0.50, v=0.35)!
            m_d = np.sqrt(((lu - 0.50) / 0.062) ** 2 + ((lv - 0.355) / 0.095) ** 2)
            mouth_in = np.clip(1.0 - (m_d - 0.85) / 0.18, 0.0, 1.0)
            mouth_lip = np.exp(-((m_d - 1.08) / 0.16) ** 2)
            col = col * (1.0 - 0.90 * mouth_in[..., None]) + np.array([0.12, 0.02, 0.04], dtype=np.float32) * (0.90 * mouth_in[..., None])
            col = col * (1.0 - 0.35 * mouth_lip[..., None]) + np.array([0.46, 0.16, 0.20], dtype=np.float32) * (0.35 * mouth_lip[..., None])

            # Stitched gothic doll scar on forehead (u=0.50, v=0.66..0.78)
            f_st = _stitch_line_mask(np.abs(lu - 0.50), lv, period=0.032, line_w=0.005, tick_len=0.020) * np.where((lv > 0.64) & (lv < 0.79), 1.0, 0.0)
            col = col * (1.0 - 0.75 * f_st[..., None]) + c_thread * (0.75 * f_st[..., None])

            ao = np.clip(0.86 - 0.45 * mouth_in - 0.25 * socks, 0.30, 1.0)
            rough = np.full_like(lu, 0.74)
            metal = np.zeros_like(lu)
            h = np.clip(0.50 + 0.18 * grunge - 0.40 * mouth_in + 0.15 * mouth_lip - 0.20 * f_st, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "doll_eye":
            # Wide staring jaundiced-yellow doll eyes with tiny black pinprick pupil!
            # Sphere front (-Y) is at u=0.5, v=0.5!
            d = np.sqrt(((lu - 0.50) * 2.2) ** 2 + ((lv - 0.50) * 2.0) ** 2)
            pupil = np.clip(1.0 - (d - 0.11) / 0.06, 0.0, 1.0)
            rim_sh = np.clip((d - 0.38) / 0.25, 0.0, 1.0)
            c_iris = np.array([0.92, 0.80, 0.32], dtype=np.float32)
            c_edge = np.array([0.52, 0.38, 0.14], dtype=np.float32)
            col = c_iris * (1.0 - rim_sh[..., None]) + c_edge * rim_sh[..., None]
            col *= (1.0 - 0.94 * pupil[..., None])
            # Subtle eerie haunted yellow glow on iris (dark pupil stays black!)
            emi = ((1.0 - pupil) * (1.0 - 0.75 * rim_sh) * 0.55)[..., None] * np.array([0.95, 0.82, 0.28], dtype=np.float32)
            ao = np.ones_like(lu)
            rough = np.full_like(lu, 0.24)
            metal = np.zeros_like(lu)
            h = np.full_like(lu, 0.55)

        elif role == "saddle_cloth":
            # Ornate royal magenta-crimson saddle mantle with antique gold border trim & circular gold studs!
            weave = _smooth_noise_2d(lu, lv, seed=301, freq_u=22.0, freq_v=22.0)
            grunge = _smooth_noise_2d(lu, lv, seed=337, freq_u=8.0, freq_v=8.0)

            col = c_darkmag * (1.0 - grunge[..., None]) + c_magenta * (0.72 * grunge[..., None] + 0.28)
            col *= (0.86 + 0.22 * weave[..., None])

            # Gold border band ringing the saddle blanket around lv = 0.22 and lv = 0.37!
            b1 = np.exp(-((lv - 0.20) / 0.022) ** 2)
            b2 = np.exp(-((lv - 0.36) / 0.024) ** 2)
            # Row of bright circular antique-gold studs between the gold bands (lv = 0.28, 12 studs around!)
            su = ((lu * 12.0) % 1.0) - 0.5
            sv = (lv - 0.28) / 0.065
            stud = np.clip(1.0 - (np.sqrt(su * su * 1.4 + sv * sv) - 0.24) / 0.10, 0.0, 1.0)

            gold_m = np.clip(b1 + b2 + stud, 0.0, 1.0)
            col = col * (1.0 - gold_m[..., None]) + c_gold * gold_m[..., None]
            # Slight dark shadow at ragged fringe bottom tips (lv > 0.46)
            tip_sh = np.clip((lv - 0.44) / 0.10, 0.0, 1.0) * np.where(lv < 0.60, 1.0, 0.0)
            col *= (1.0 - 0.35 * tip_sh[..., None])

            ao = np.clip(0.84 + 0.14 * weave, 0.50, 1.0)
            rough = np.clip(0.78 - 0.36 * gold_m, 0.36, 0.88)
            metal = np.clip(gold_m * 0.72, 0.0, 0.75)
            h = np.clip(0.45 + 0.18 * weave + 0.28 * gold_m, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "circus_body":
            # Plump weathered cream-parchment circus-tent torso with BOLD BURGUNDY FLANK SPIRALS,
            # circus belly stripes, and vertical hand-sewn cross-stitch seams!
            grunge = _smooth_noise_2d(lu, lv, seed=401, freq_u=9.0, freq_v=9.0)
            col = c_parch_lo * (1.0 - grunge[..., None]) + c_parch_hi * grunge[..., None]

            # Circus belly stripes on the lower third (lv < 0.32)
            belly_m = np.clip((0.33 - lv) / 0.07, 0.0, 1.0)
            stripes = np.clip(np.sin(lu * 2.0 * math.pi * 9.0) * 4.0, 0.0, 1.0) * belly_m
            col = col * (1.0 - 0.82 * stripes[..., None]) + c_burg * (0.82 * stripes[..., None])

            # BOLD BURGUNDY ARCHIMEDEAN SPIRALS centered prominently below the saddle rim!
            sp_l = _archimedean_spiral_mask((lu - 0.24) * 1.45, lv - 0.44, max_r=0.145, turns=2.3, width=0.022)
            sp_r = _archimedean_spiral_mask((lu - 0.76) * 1.45, lv - 0.44, max_r=0.145, turns=2.3, width=0.022)
            sp_f = _archimedean_spiral_mask((lu - 0.50) * 1.45, lv - 0.44, max_r=0.125, turns=2.1, width=0.020)
            spirals = np.clip(sp_l + sp_r + sp_f, 0.0, 1.0)
            col = col * (1.0 - 0.88 * spirals[..., None]) + c_burg * (0.88 * spirals[..., None])

            # Vertical gothic cross-stitch seams at u = 0.37, 0.63
            st1 = _stitch_line_mask(np.abs(lu - 0.37), lv, period=0.065, line_w=0.006, tick_len=0.022)
            st2 = _stitch_line_mask(np.abs(lu - 0.63), lv, period=0.065, line_w=0.006, tick_len=0.022)
            stitches = np.clip(st1 + st2, 0.0, 1.0)
            col = col * (1.0 - 0.82 * stitches[..., None]) + c_thread * (0.82 * stitches[..., None])

            ao = np.clip(0.84 + 0.14 * grunge, 0.50, 1.0)
            rough = np.full_like(lu, 0.82)
            metal = np.zeros_like(lu)
            h = np.clip(0.48 + 0.20 * grunge - 0.22 * stitches, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "striped_limb":
            # Iconic weathered cream-parchment & deep wine-burgundy circus-striped neck & legs!
            grunge = _smooth_noise_2d(lu, lv, seed=500 + idx * 17, freq_u=10.0, freq_v=8.0)
            col = c_parch_lo * (1.0 - grunge[..., None]) + c_parch_hi * grunge[..., None]
            # Crisp alternating rings along loft length (lu is along loft axis!)
            n_stripes = 4.5 if idx < 2 else 3.5
            band = np.clip(np.sin(lu * 2.0 * math.pi * n_stripes) * 5.0, 0.0, 1.0)
            col = col * (1.0 - 0.85 * band[..., None]) + c_burg * (0.85 * band[..., None])
            # Cross-stitch seam running along the neck/limb
            st = _stitch_line_mask(np.abs(lv - 0.50), lu, period=0.10, line_w=0.012, tick_len=0.042)
            col = col * (1.0 - 0.72 * st[..., None]) + c_thread * (0.72 * st[..., None])

            ao = np.clip(0.84 + 0.14 * grunge, 0.52, 1.0)
            rough = np.full_like(lu, 0.82)
            metal = np.zeros_like(lu)
            h = np.clip(0.48 + 0.18 * grunge - 0.22 * st, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "ivory_fang":
            # Sharp aged bone-ivory horn fangs (darker gum base -> bright pointed ivory tip!)
            n = _smooth_noise_2d(lu, lv, seed=600 + idx * 11, freq_u=8.0, freq_v=8.0)
            tip_t = np.clip((lv - 0.35) / 0.65, 0.0, 1.0)
            c_base = np.array([0.48, 0.34, 0.22], dtype=np.float32)
            c_tip  = np.array([0.92, 0.87, 0.72], dtype=np.float32)
            col = (c_base * (1.0 - tip_t[..., None]) + c_tip * tip_t[..., None]) * (0.90 + 0.16 * n[..., None])
            ao = np.clip(0.75 + 0.25 * tip_t, 0.55, 1.0)
            rough = np.full_like(lu, 0.42)
            metal = np.zeros_like(lu)
            h = np.clip(0.50 + 0.16 * n, 0.0, 1.0)
            emi = np.zeros_like(col)

        elif role == "crimson_hoof":
            # Dark glossy-satin wine-crimson pointed circus hooves!
            n = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=10.0, freq_v=10.0)
            col = np.array([0.38, 0.08, 0.14], dtype=np.float32) * (0.76 + 0.38 * n[..., None])
            ao = np.clip(0.82 + 0.16 * n, 0.52, 1.0)
            rough = np.full_like(lu, 0.56)
            metal = np.full_like(lu, 0.08)
            h = np.clip(0.48 + 0.20 * n, 0.0, 1.0)
            emi = np.zeros_like(col)

        else:
            raise ValueError(f"Unknown role: {role}")

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao_map[y0:y1, x0:x1] = np.clip(ao, 0.0, 1.0)
        rough_map[y0:y1, x0:x1] = np.clip(rough, 0.04, 1.0)
        metal_map[y0:y1, x0:x1] = np.clip(metal, 0.0, 1.0)
        height_map[y0:y1, x0:x1] = np.clip(h, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)

    normal_map = _height_to_normal(height_map, strength=2.0)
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
# Blender 5.3 Single OPAQUE PBR Material (`M_Hornwhisper`)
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
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    sep_orm.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, 300)
    nt.links.new(sep_orm.outputs["Red"], gltf_node.inputs["Occlusion"])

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

    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.6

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
    with tempfile.TemporaryDirectory(prefix="hornwhisper_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported hornwhisper.glb ---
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

        _add_area_light(scene, "Key",  (-1.6, -2.3, 2.1), (0, 0, 0.5), 118.0, 1.6, (1.00, 0.96, 0.94))
        _add_area_light(scene, "Fill", ( 2.0, -1.8, 1.4), (0, 0, 0.5),  58.0, 2.0, (0.98, 0.94, 0.98))
        _add_area_light(scene, "Rim",  ( 0.2,  2.4, 2.0), (0, 0, 0.5),  75.0, 1.5, (1.00, 0.92, 0.96))

        target = (0.0, 0.0, 0.48)
        solo_views = [
            ("matched_3q", ( 0.45, -2.25, 0.66), 44.0),
            ("front",      ( 0.00, -2.35, 0.52), 44.0),
            ("side_back",  (-1.75,  1.45, 0.68), 44.0),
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

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original attic.glb vs New hornwhisper.glb) ---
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
            ("Gallery Ref (hornwhisper.jpg)", ref_tile),
            ("Matched 3/4 (Hornwhisper)", rendered["matched_3q"]),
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (32, 22, 28))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(56, 24, 40))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Choir) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(255, 240, 248), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(228, 192, 212), font=f_sub,
        )

        row_meta = [
            ("COLOR", (134, 34, 72), False),
            ("GRAYSCALE (Rec.709)", (72, 66, 70), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(255, 242, 248), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(52, 30, 42))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(248, 234, 242), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(26, 16, 22))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(26, 16, 22))
                    pd.text((22, tile - 29), l_txt, fill=(255, 240, 248), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(255, 240, 248), font=f_tag)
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
    obj, atlas, shells_info = build_hornwhisper_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 gothic-circus choir PBR textures (6px dilation)...")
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
        "department": "Choir",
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
