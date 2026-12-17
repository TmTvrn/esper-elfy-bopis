#!/usr/bin/env python3
"""
Neon Vendor Low-Poly Replacement Sculpt Builder:
  plank_surveyor — Level Dawn (Gallery #58, Island-Crayons, scenery/station.glb)

Single-draw-call OPAQUE PBR glTF 2.0 replacement (~2,200-2,700 tris vs 3,587 raw tris
in station.glb), 4x1024x1024 bespoke PBR textures with strict 6px UV gutter dilation,
exact outward cap/shell winding, zero repeated edge directions, and Cycles CPU
Khronos PBR Neutral #808080 studio 2x5 proof sheet.
"""

from __future__ import annotations

import json
import math
import os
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
# Paths & Contract Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/plank_surveyor"
TEX_DIR = OUT_DIR / "textures"
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/plank_surveyor.jpg"
ORIG_SCENERY_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_JS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PYTHON_EXE = sys.executable

MODEL_ID = "plank_surveyor"
DISPLAY_NAME = "Level Dawn"
GALLERY_ID = 58
DEPARTMENT = "Island-Crayons"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PlankSurveyor"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3587
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# UV Atlas Rectangle Helper (Strict Non-Overlapping Islands + 6px Bleed)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float

    def map_uv(self, lu: float, lv: float) -> tuple[float, float]:
        return (
            self.u0 + lu * (self.u1 - self.u0),
            self.v0 + lv * (self.v1 - self.v0),
        )


def build_grid_rects(
    prefix: str,
    role: str,
    count: int,
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.007,
) -> list[AtlasRect]:
    rects: list[AtlasRect] = []
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    for idx in range(count):
        c = idx % cols
        r = idx // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv1 = v1 - r * ch - pad
        rv0 = v1 - (r + 1) * ch + pad
        assert ru1 > ru0 + 0.005 and rv1 > rv0 + 0.005, f"Tiny rect for {prefix}_{idx}"
        rects.append(AtlasRect(f"{prefix}_{idx}", role, ru0, rv0, ru1, rv1))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Wound Geometry Builder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    @staticmethod
    def _signed_volume(verts: list[Vector], tris: list[tuple[int, int, int]]) -> float:
        vol = 0.0
        for a, b, c in tris:
            vol += verts[a].dot(verts[b].cross(verts[c])) / 6.0
        return vol

    def _add_shell(
        self,
        name: str,
        role: str,
        verts: list[Vector],
        tris: list[tuple[int, int, int]],
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: bool | list[bool] = True,
    ):
        vol = self._signed_volume(verts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
            vol = -vol
        assert vol > 1e-10, f"Degenerate shell volume for {name}: {vol}"

        base = len(self.verts)
        self.verts.extend(verts)
        if isinstance(smooth_flags, bool):
            s_list = [smooth_flags] * len(tris)
        else:
            s_list = smooth_flags
        for (a, b, c), (ua, ub, uc), sm in zip(tris, uvs, s_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((rect.map_uv(*ua), rect.map_uv(*ub), rect.map_uv(*uc)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(verts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_lofted_profile(
        self,
        name: str,
        role: str,
        stations: list[tuple[Vector, Vector, Vector, Vector, list[tuple[float, float]]]],
        rect: AtlasRect,
        start_cap_offset: float = 0.008,
        end_cap_offset: float = 0.008,
        smooth: bool = False,
        flat_caps: bool = True,
    ):
        """
        Generic watertight lofted shell through arbitrary closed 2D cross-section rings.
        Each station is (center, T, U_ax, V_ax, pts_2d) where U_ax x V_ax == +T
        and pts_2d are ordered CCW in (U_ax, V_ax).
        Guarantees exact manifold 2-face opposite-direction edges and zero UV overlaps!
        """
        n_st = len(stations)
        segs = len(stations[0][4])
        assert n_st >= 2 and segs >= 3

        verts: list[Vector] = []
        rings_idx: list[list[int]] = []

        c0, t0, u0, v0, p0_2d = stations[0]
        # Compute centroid of ring 0 in 2D so apex sits cleanly centered inside cross-section!
        cu0 = sum(x for x, _ in p0_2d) / segs
        cv0 = sum(y for _, y in p0_2d) / segs
        apex_start = len(verts)
        verts.append(c0 + u0 * cu0 + v0 * cv0 - t0 * start_cap_offset)

        for ctr, ti, ui, vi, pts2d in stations:
            assert len(pts2d) == segs
            row = []
            for px, py in pts2d:
                row.append(len(verts))
                verts.append(ctr + ui * px + vi * py)
            rings_idx.append(row)

        ce, te, ue, ve, pe_2d = stations[-1]
        cue = sum(x for x, _ in pe_2d) / segs
        cve = sum(y for _, y in pe_2d) / segs
        apex_end = len(verts)
        verts.append(ce + ue * cue + ve * cve + te * end_cap_offset)

        tot_steps = n_st + 1
        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        sm_flags: list[bool] = []

        u_r0 = 1.0 / tot_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v_a, v_b, v_m = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, v_m), (u_r0, v_b), (u_r0, v_a)))
            sm_flags.append(False if flat_caps else smooth)

        for r in range(n_st - 1):
            ua = (r + 1) / tot_steps
            ub = (r + 2) / tot_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v_a, v_b = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append(((ua, v_a), (ua, v_b), (ub, v_b)))
                sm_flags.append(smooth)
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append(((ua, v_a), (ub, v_b), (ub, v_a)))
                sm_flags.append(smooth)

        u_last = n_st / tot_steps
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v_a, v_b, v_m = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], apex_end))
            uvs.append(((u_last, v_a), (u_last, v_b), (1.0, v_m)))
            sm_flags.append(False if flat_caps else smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

    @staticmethod
    def _chamfer_rect_2d(hw: float, hh: float, ch: float) -> list[tuple[float, float]]:
        """8-vertex CCW chamfered rectangle in 2D (U, V) space."""
        c = min(ch, hw * 0.45, hh * 0.45)
        return [
            ( hw - c, -hh),
            ( hw,     -hh + c),
            ( hw,      hh - c),
            ( hw - c,  hh),
            (-hw + c,  hh),
            (-hw,      hh - c),
            (-hw,     -hh + c),
            (-hw + c, -hh),
        ]

    @staticmethod
    def _flat_sole_rect_2d(hw: float, z_bot: float, z_top: float, ch_top: float) -> list[tuple[float, float]]:
        """6-vertex CCW blocky profile with crisp planar bottom on v=z_bot and beveled upper corners."""
        ct = min(ch_top, hw * 0.40, (z_top - z_bot) * 0.42)
        return [
            ( hw,       z_bot),
            ( hw,       z_top - ct),
            ( hw - ct,  z_top),
            (-hw + ct,  z_top),
            (-hw,       z_top - ct),
            (-hw,       z_bot),
        ]

    def add_beveled_beam(
        self,
        name: str,
        role: str,
        p0,
        p1,
        up_hint,
        half_u: float,
        half_v: float,
        chamfer: float,
        rect: AtlasRect,
        n_mid: int = 1,
        end_bevel: float = 0.014,
        end_scale: float = 0.84,
        smooth: bool = False,
    ):
        """Chamfered rectangular wooden/steel beam lofted cleanly from p0 to p1."""
        v0 = Vector(p0)
        v1 = Vector(p1)
        ax = v1 - v0
        L = ax.length
        T = ax / L
        up = Vector(up_hint)
        V_ax = (up - T * up.dot(T)).normalized()
        U_ax = V_ax.cross(T).normalized()  # Ensures U_ax x V_ax == +T!

        base_prof = self._chamfer_rect_2d(half_u, half_v, chamfer)
        end_prof = [(x * end_scale, y * end_scale) for x, y in base_prof]

        eb = min(end_bevel, L * 0.16)
        ts = [0.0, eb / L]
        for k in range(1, n_mid + 1):
            ts.append((eb + (L - 2 * eb) * k / (n_mid + 1)) / L)
        ts.extend([(L - eb) / L, 1.0])

        stations = []
        for idx, t_val in enumerate(ts):
            ctr = v0 + T * (t_val * L)
            prof = end_prof if (idx == 0 or idx == len(ts) - 1) else base_prof
            stations.append((ctr, T, U_ax, V_ax, prof))

        self.add_lofted_profile(
            name, role, stations, rect,
            start_cap_offset=eb * 0.35, end_cap_offset=eb * 0.35,
            smooth=smooth, flat_caps=True,
        )

    def add_flat_soled_block(
        self,
        name: str,
        role: str,
        p0_xy: tuple[float, float],
        p1_xy: tuple[float, float],
        z_bot: float,
        z_top_start: float,
        z_top_end: float,
        hw_start: float,
        hw_end: float,
        rect: AtlasRect,
        ch_top: float = 0.012,
    ):
        """
        Blocky carved foot/toe block resting strictly planar on z = z_bot (Z = 0.0!)
        with outward-wound caps and zero dip below z_bot!
        """
        v0 = Vector((p0_xy[0], p0_xy[1], 0.0))
        v1 = Vector((p1_xy[0], p1_xy[1], 0.0))
        ax = v1 - v0
        L = ax.length
        T = ax / L
        V_ax = Vector((0.0, 0.0, 1.0))  # +Z
        U_ax = V_ax.cross(T).normalized()  # U_ax x V_ax == +T!

        prof_s = self._flat_sole_rect_2d(hw_start, z_bot, z_top_start, ch_top)
        prof_e = self._flat_sole_rect_2d(hw_end, z_bot, z_top_end, ch_top)
        eb = min(0.012, L * 0.18)

        # Keep end-cap rings slightly inset horizontally & bevel-top, while bottom stays at z_bot!
        prof_s0 = [(x * 0.88, z_bot if abs(y - z_bot) < 1e-6 else max(z_bot + 0.008, y - 0.006)) for x, y in prof_s]
        prof_e1 = [(x * 0.88, z_bot if abs(y - z_bot) < 1e-6 else max(z_bot + 0.008, y - 0.006)) for x, y in prof_e]

        stations = [
            (v0,                  T, U_ax, V_ax, prof_s0),
            (v0 + T * eb,         T, U_ax, V_ax, prof_s),
            (v1 - T * eb,         T, U_ax, V_ax, prof_e),
            (v1,                  T, U_ax, V_ax, prof_e1),
        ]
        self.add_lofted_profile(
            name, role, stations, rect,
            start_cap_offset=0.004, end_cap_offset=0.004,
            smooth=False, flat_caps=True,
        )

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radii_xyz,
        segs: int,
        rings: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ):
        ctr = Vector(center)
        rx, ry, rz = radii_xyz
        R = Euler(rot_euler, "XYZ").to_matrix()

        verts: list[Vector] = []
        top_idx = len(verts)
        verts.append(ctr + (R @ Vector((0.0, 0.0, rz))))

        ring_indices: list[list[int]] = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for j in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * j / segs
                p = Vector((rx * sp * math.cos(theta), ry * sp * math.sin(theta), rz * cp))
                row.append(len(verts))
                verts.append(ctr + (R @ p))
            ring_indices.append(row)

        bot_idx = len(verts)
        verts.append(ctr + (R @ Vector((0.0, 0.0, -rz))))

        tris: list[tuple[int, int, int]] = []
        uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        v_r1 = 1.0 - 1.0 / rings
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((top_idx, ring_indices[0][j], ring_indices[0][jn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(len(ring_indices) - 1):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_indices[r], ring_indices[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                tris.append((ra[j], rb[j], rb[jn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[j], rb[jn], ra[jn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last = ring_indices[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], bot_idx, last[jn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list[float],
        segs: int,
        rect: AtlasRect,
        aspect_b: float = 1.0,
        smooth: bool = True,
        start_cap: float = 0.45,
        end_cap: float = 0.45,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        assert n_pts >= 2 and len(radii) == n_pts

        tangents: list[Vector] = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        frames: list[tuple[Vector, Vector, Vector]] = []
        t0 = tangents[0]
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()  # Wait: n0 x b0 == +t0? Check: t0 x n0 = b0 => n0 x b0 = +t0! YES!
        frames.append((t0, n0, b0))

        for i in range(1, n_pts):
            tp, np_, _ = frames[-1]
            ti = tangents[i]
            axis = tp.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (q @ np_).normalized()
            else:
                ni = np_.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        stations = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = radii[i]
            pts2d = [
                (math.cos(2.0 * math.pi * j / segs) * ri, math.sin(2.0 * math.pi * j / segs) * ri * aspect_b)
                for j in range(segs)
            ]
            stations.append((pts[i], ti, ni, bi, pts2d))

        self.add_lofted_profile(
            name, role, stations, rect,
            start_cap_offset=radii[0] * start_cap,
            end_cap_offset=radii[-1] * end_cap,
            smooth=smooth, flat_caps=(not smooth),
        )

    def add_pyramid_stud(
        self,
        name: str,
        role: str,
        base_center,
        out_normal,
        up_hint,
        half_w: float,
        height: float,
        rect: AtlasRect,
        top_ratio: float = 0.28,
    ):
        """Crisp 4-sided truncated metallic brass pyramid stud (watertight, outward-wound)."""
        c0 = Vector(base_center)
        T = Vector(out_normal).normalized()
        up = Vector(up_hint)
        V_ax = (up - T * up.dot(T)).normalized()
        U_ax = V_ax.cross(T).normalized()

        sq_base = [(half_w, -half_w), (half_w, half_w), (-half_w, half_w), (-half_w, -half_w)]
        tw = half_w * top_ratio
        sq_top = [(tw, -tw), (tw, tw), (-tw, tw), (-tw, -tw)]

        stations = [
            (c0 - T * 0.008, T, U_ax, V_ax, sq_base),
            (c0 + T * (height * 0.20), T, U_ax, V_ax, sq_base),
            (c0 + T * height, T, U_ax, V_ax, sq_top),
        ]
        self.add_lofted_profile(
            name, role, stations, rect,
            start_cap_offset=0.004, end_cap_offset=0.003,
            smooth=False, flat_caps=True,
        )

    def add_plumb_bob(
        self,
        name: str,
        role: str,
        top_pos,
        height: float,
        max_r: float,
        rect: AtlasRect,
        segs: int = 8,
    ):
        """Machined faceted metallic brass biconical plumb bob hanging straight down (-Z)."""
        p_top = Vector(top_pos)
        T = Vector((0.0, 0.0, -1.0))  # Downward axis
        U_ax = Vector((1.0, 0.0, 0.0))
        V_ax = T.cross(U_ax).normalized()  # Wait: U_ax x V_ax must == +T! Let's check:
        # If U_ax = (1,0,0), T = (0,0,-1), then V_ax = T x U_ax = (0,-1,0).
        # Check U_ax x V_ax = (1,0,0) x (0,-1,0) = (0,0,-1) == +T! Exact!

        profile = [
            (0.00, 0.24),  # Top eyelet collar (overlaps vertical rope_cord!)
            (0.14, 0.34),  # Neck flare
            (0.26, 1.00),  # Wide faceted brass shoulder
            (0.36, 0.96),  # Crisp chamfer band
            (0.72, 0.44),  # Lower tapered cone
        ]
        stations = []
        for frac, rf in profile:
            ctr = p_top + T * (frac * height)
            r = max_r * rf
            pts2d = [(math.cos(2.0 * math.pi * j / segs) * r, math.sin(2.0 * math.pi * j / segs) * r) for j in range(segs)]
            stations.append((ctr, T, U_ax, V_ax, pts2d))

        self.add_lofted_profile(
            name, role, stations, rect,
            start_cap_offset=0.006, end_cap_offset=height * 0.28,
            smooth=False, flat_caps=True,
        )


# ---------------------------------------------------------------------------
# Build Level Dawn (plank_surveyor) Mesh + Clean 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_plank_surveyor_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top Hero Strip: Horizontal Carved Sandstone/Wood Plank Head (1000 x 226 px!)
    r_head = reg(AtlasRect("head_plank", "wood_head", 0.012, 0.764, 0.988, 0.988))

    # Middle Band (v in [0.540, 0.752]):
    #   Left: 5 Navy Woven Cloth parts (tunic_chest, front_flap, back_flap, armband_r, armband_l)
    navy_rects = build_grid_rects("navy", "navy_cloth", 6, cols=3, rows=2,
                                  u0=0.010, v0=0.540, u1=0.336, v1=0.752, pad=0.007)
    atlas.extend(navy_rects)

    #   Center: 5 Glowing Level Lights + 1 Laser Beam + 1 Laser Spark + 1 Scribe Hot Tip (4x2 = 8)
    glow_rects = build_grid_rects("glow", "level_light", 8, cols=4, rows=2,
                                  u0=0.346, v0=0.540, u1=0.664, v1=0.752, pad=0.007)
    glow_rects[5].role = "laser_beam"
    glow_rects[6].role = "laser_spark"
    glow_rects[7].role = "scribe_tip"
    atlas.extend(glow_rects)

    #   Right: Metallic Brass & Brushed Steel (6 brass studs + plumb_bob + ruler_bar + scribe_body = 9, 3x3)
    metal_rects = build_grid_rects("metal", "brass_metal", 9, cols=3, rows=3,
                                   u0=0.674, v0=0.540, u1=0.990, v1=0.752, pad=0.006)
    metal_rects[7].role = "steel_metal"  # ruler_bar
    metal_rects[8].role = "steel_metal"  # scribe_body
    atlas.extend(metal_rects)

    # Bottom Band (v in [0.010, 0.528]):
    #   Far-left: 2 Braided Rope parts (rope_cuff, rope_cord)
    rope_rects = build_grid_rects("rope", "braided_rope", 2, cols=1, rows=2,
                                  u0=0.010, v0=0.010, u1=0.160, v1=0.528, pad=0.008)
    atlas.extend(rope_rects)

    #   Main bottom-right: 22 Carved Wood Body parts (neck, pelvis, 2 arms, 2 palms, 8 fingers, 2 legs, 2 feet, 4 toes)
    wood_rects = build_grid_rects("wood", "wood_body", 24, cols=6, rows=4,
                                  u0=0.170, v0=0.010, u1=0.990, v1=0.528, pad=0.007)
    atlas.extend(wood_rects)

    # =========================================================================
    # 1. CARVED SANDSTONE/WOOD PLANK HEAD + 5 GLOWING SPIRIT-LEVEL WINDOWS
    # =========================================================================
    # Matches plank_surveyor.jpg & station.glb exact tilt (-8.5 deg roll around Y, +4 deg yaw around Z)
    head_p0 = Vector((-0.475, -0.025, 0.885))  # Left end (-X, higher!)
    head_p1 = Vector(( 0.445,  0.045, 0.745))  # Right end (+X, lower!)
    head_T = (head_p1 - head_p0).normalized()
    head_V = (Vector((0.0, 0.0, 1.0)) - head_T * Vector((0.0, 0.0, 1.0)).dot(head_T)).normalized()
    head_U = head_V.cross(head_T).normalized()  # Points +Y (back of plank); front (-Y) is -head_U!
    head_front = -head_U

    mb.add_beveled_beam(
        "head_plank", "wood_head",
        p0=head_p0, p1=head_p1, up_hint=(0.0, 0.0, 1.0),
        half_u=0.068, half_v=0.072, chamfer=0.022,
        rect=r_head, n_mid=3, end_bevel=0.020, end_scale=0.82, smooth=False,
    )

    # 5 evenly spaced recessed/framed glowing amber-orange square level lights along the FRONT (-Y) face!
    head_len = (head_p1 - head_p0).length
    for i in range(5):
        frac = 0.14 + 0.72 * (i / 4.0)
        l_ctr = head_p0 + head_T * (frac * head_len)
        # Front face sits at +head_front * 0.068! Embed back inside plank, protrude crisp framed bezel slightly!
        l_back = l_ctr + head_front * 0.045
        l_front = l_ctr + head_front * 0.073
        mb.add_beveled_beam(
            f"level_light_{i}", "level_light",
            p0=l_back, p1=l_front, up_hint=head_V,
            half_u=0.020, half_v=0.020, chamfer=0.004,
            rect=glow_rects[i], n_mid=0, end_bevel=0.005, end_scale=0.84, smooth=False,
        )

    # =========================================================================
    # 2. NECK, TORSO PELVIS, NAVY-BLUE WOVEN TUNIC/APRON & 6 BRASS PYRAMID STUDS
    # =========================================================================
    # Carved wood neck connecting center-bottom of plank beam cleanly into torso
    neck_pts = [
        (-0.028,  0.008, 0.775),  # rooted deep inside head_plank
        (-0.035,  0.004, 0.715),  # slender waist of neck
        (-0.045,  0.000, 0.640),  # rooted into upper tunic chest
    ]
    mb.add_tube("neck", "wood_body", neck_pts, [0.036, 0.026, 0.042], segs=8, rect=wood_rects[0], smooth=True)

    # Carved wooden pelvis core peeking out at the tunic side slits (connects legs solidly!)
    mb.add_sphere("torso_pelvis", "wood_body", (-0.065, 0.005, 0.395), (0.078, 0.056, 0.072),
                  segs=10, rings=5, rect=wood_rects[1], smooth=True)

    # Sleeveless dark navy-blue woven cloth chest tunic / tabard bib
    tunic_pts = [
        (-0.052,  0.002, 0.670),  # collarbone / shoulders
        (-0.058,  0.000, 0.590),  # broad upper chest
        (-0.064, -0.002, 0.505),  # tapered mid torso
        (-0.070, -0.004, 0.425),  # belted waist
    ]
    mb.add_tube("tunic_chest", "navy_cloth", tunic_pts, [0.074, 0.092, 0.082, 0.078],
                segs=10, rect=navy_rects[0], aspect_b=0.72, smooth=True, start_cap=0.35, end_cap=0.35)

    # Front draped navy apron/loincloth panel hanging between the legs (matches plank_surveyor.jpg!)
    front_flap_pts = [
        (-0.072, -0.032, 0.460),  # rooted inside waist
        (-0.088, -0.044, 0.365),
        (-0.112, -0.050, 0.255),  # lower draped hem sweeping gently left
    ]
    # Build as clean thin chamfered panel lofted downward!
    f_T = (Vector(front_flap_pts[-1]) - Vector(front_flap_pts[0])).normalized()
    f_U = Vector((1.0, 0.0, 0.0))
    f_V = f_T.cross(f_U).normalized()  # Note: U x V must == +T! Let's enforce V = T x U => U x V = U x (T x U) = +T!
    f_U = (Vector((1.0, 0.0, 0.0)) - f_T * f_T.x).normalized()
    f_V = f_T.cross(f_U).normalized()
    f_stations = [
        (Vector((-0.072, -0.025, 0.455)), f_T, f_U, f_V, mb._chamfer_rect_2d(0.068, 0.024, 0.007)),
        (Vector((-0.086, -0.040, 0.360)), f_T, f_U, f_V, mb._chamfer_rect_2d(0.076, 0.022, 0.006)),
        (Vector((-0.110, -0.048, 0.252)), f_T, f_U, f_V, mb._chamfer_rect_2d(0.064, 0.016, 0.005)),
    ]
    mb.add_lofted_profile("tunic_front_flap", "navy_cloth", f_stations, navy_rects[1],
                          start_cap_offset=0.008, end_cap_offset=0.008, smooth=False, flat_caps=True)

    # Matching back draped navy apron panel (visible in back_+Y!)
    b_p0 = Vector((-0.068, 0.030, 0.455))
    b_p1 = Vector((-0.095, 0.052, 0.265))
    b_T = (b_p1 - b_p0).normalized()
    b_U = (Vector((1.0, 0.0, 0.0)) - b_T * b_T.x).normalized()
    b_V = b_T.cross(b_U).normalized()
    b_stations = [
        (b_p0,                    b_T, b_U, b_V, mb._chamfer_rect_2d(0.066, 0.022, 0.006)),
        ((b_p0 + b_p1) * 0.5,     b_T, b_U, b_V, mb._chamfer_rect_2d(0.072, 0.020, 0.006)),
        (b_p1,                    b_T, b_U, b_V, mb._chamfer_rect_2d(0.060, 0.015, 0.005)),
    ]
    mb.add_lofted_profile("tunic_back_flap", "navy_cloth", b_stations, navy_rects[2],
                          start_cap_offset=0.008, end_cap_offset=0.008, smooth=False, flat_caps=True)

    # 6 gleaming metallic brass square pyramid studs (2 rows x 3 columns!) on front of navy tunic!
    stud_idx = 0
    for rz, z_pos in enumerate([0.578, 0.514]):
        y_row = -0.056 if rz == 0 else -0.053
        for cx_off in [-0.044, -0.004, 0.036]:
            x_pos = -0.056 + cx_off
            out_n = Vector((cx_off * 1.8, -1.0, 0.05)).normalized()
            mb.add_pyramid_stud(
                f"brass_stud_{stud_idx}", "brass_metal",
                base_center=(x_pos, y_row, z_pos),
                out_normal=out_n,
                up_hint=(0.0, 0.0, 1.0),
                half_w=0.013, height=0.016,
                rect=metal_rects[stud_idx], top_ratio=0.30,
            )
            stud_idx += 1

    # =========================================================================
    # 3. RIGHT ARM (-X, BENT ELBOW HOLDING SCRIBE PEN) + NAVY ARMBAND + BLOCKY HAND
    # =========================================================================
    arm_r_pts = [
        (-0.115,  0.000, 0.628),  # right shoulder rooted deep in tunic
        (-0.225, -0.005, 0.635),  # upper arm through armband
        (-0.348, -0.008, 0.625),  # crisp 90-deg bent elbow!
        (-0.352, -0.048, 0.540),  # forearm
        (-0.322, -0.088, 0.488),  # wrist into blocky hand!
    ]
    mb.add_tube("arm_r", "wood_body", arm_r_pts, [0.032, 0.025, 0.024, 0.023, 0.024],
                segs=8, rect=wood_rects[2], smooth=True)
    # Navy fabric bicep armband on Right Arm
    mb.add_tube("armband_r", "navy_cloth",
                [(-0.185, -0.004, 0.632), (-0.215, -0.005, 0.634), (-0.245, -0.006, 0.633)],
                [0.030, 0.033, 0.030], segs=8, rect=navy_rects[3], smooth=True)

    # Blocky carved wooden Right Hand gripping the scribe stylus!
    palm_r_p0 = Vector((-0.345, -0.085, 0.510))
    palm_r_p1 = Vector((-0.285, -0.100, 0.468))
    mb.add_beveled_beam("palm_r", "wood_body", palm_r_p0, palm_r_p1, (0.0, 0.0, 1.0),
                        half_u=0.024, half_v=0.032, chamfer=0.008, rect=wood_rects[4], n_mid=0, end_bevel=0.008)
    # 3 chunky square carved fingers + thumb curling around the scribe pen!
    r_f_specs = [
        ((-0.305, -0.105, 0.492), (-0.242, -0.112, 0.468)),  # index finger pressing pen
        ((-0.312, -0.104, 0.470), (-0.256, -0.110, 0.442)),  # middle finger
        ((-0.325, -0.098, 0.452), (-0.278, -0.105, 0.428)),  # ring finger
        ((-0.282, -0.090, 0.506), (-0.245, -0.095, 0.495)),  # thumb
    ]
    for fi, (fp0, fp1) in enumerate(r_f_specs):
        mb.add_beveled_beam(f"finger_r_{fi}", "wood_body", fp0, fp1, (0.0, 0.0, 1.0),
                            half_u=0.011, half_v=0.011, chamfer=0.003,
                            rect=wood_rects[6 + fi], n_mid=0, end_bevel=0.006)

    # =========================================================================
    # 4. LEFT ARM (+X, LONG EXTENDED SUPPORTING RULER) + NAVY ARMBAND + OPEN HAND
    # =========================================================================
    arm_l_pts = [
        (0.012,  0.000, 0.610),  # left shoulder rooted deep in tunic
        (0.115, -0.018, 0.542),  # upper arm through armband
        (0.228, -0.042, 0.468),  # long straight forearm
        (0.322, -0.068, 0.402),  # wrist (wrapped by plumb-bob rope cuff!)
    ]
    mb.add_tube("arm_l", "wood_body", arm_l_pts, [0.031, 0.025, 0.023, 0.024],
                segs=8, rect=wood_rects[3], smooth=True)
    # Navy fabric bicep armband on Left Arm
    mb.add_tube("armband_l", "navy_cloth",
                [(0.072, -0.010, 0.570), (0.098, -0.015, 0.553), (0.124, -0.020, 0.536)],
                [0.030, 0.033, 0.030], segs=8, rect=navy_rects[4], smooth=True)

    # Open upturned blocky carved wooden Left Hand cradling the steel ruler!
    palm_l_p0 = Vector((0.315, -0.072, 0.390))
    palm_l_p1 = Vector((0.402, -0.092, 0.376))
    mb.add_beveled_beam("palm_l", "wood_body", palm_l_p0, palm_l_p1, (0.0, 0.0, 1.0),
                        half_u=0.028, half_v=0.018, chamfer=0.006, rect=wood_rects[5], n_mid=0, end_bevel=0.008)
    # 3 curled upturned chunky wooden fingers + thumb embracing the ruler!
    l_f_specs = [
        ((0.392, -0.105, 0.378), (0.432, -0.112, 0.422)),  # front curled finger
        ((0.400, -0.088, 0.376), (0.448, -0.092, 0.418)),  # middle curled finger
        ((0.394, -0.072, 0.378), (0.434, -0.075, 0.416)),  # back curled finger
        ((0.348, -0.104, 0.388), (0.378, -0.118, 0.412)),  # thumb
    ]
    for fi, (fp0, fp1) in enumerate(l_f_specs):
        mb.add_beveled_beam(f"finger_l_{fi}", "wood_body", fp0, fp1, (0.0, 0.0, 1.0),
                            half_u=0.011, half_v=0.011, chamfer=0.003,
                            rect=wood_rects[10 + fi], n_mid=0, end_bevel=0.006)

    # =========================================================================
    # 5. METALLIC SCRIBE STYLUS + BRUSHED-STEEL STRAIGHTEDGE + GLOWING LASER LINE
    # =========================================================================
    # Scribe stylus gripped by right hand, angled cleanly down-right to ruler contact point!
    stylus_top = Vector((-0.295, -0.102, 0.578))
    stylus_mid = Vector((-0.258, -0.098, 0.470))
    stylus_tip = Vector((-0.236, -0.096, 0.412))  # Touches top of steel ruler!
    mb.add_tube("scribe_body", "steel_metal", [stylus_top, stylus_mid], [0.013, 0.013],
                segs=8, rect=metal_rects[8], smooth=True, start_cap=0.5, end_cap=0.4)
    mb.add_tube("scribe_tip", "scribe_tip", [stylus_mid, (stylus_mid + stylus_tip) * 0.5, stylus_tip],
                [0.013, 0.009, 0.0035], segs=8, rect=glow_rects[7], smooth=True, start_cap=0.3, end_cap=0.9)

    # Horizontal brushed-steel straightedge ruler resting in left palm & under scribe tip!
    ruler_p0 = Vector((-0.325, -0.095, 0.402))
    ruler_p1 = Vector(( 0.455, -0.092, 0.402))
    mb.add_beveled_beam("ruler_bar", "steel_metal", ruler_p0, ruler_p1, (0.0, 0.0, 1.0),
                        half_u=0.015, half_v=0.011, chamfer=0.003, rect=metal_rects[7],
                        n_mid=2, end_bevel=0.006, end_scale=0.88)

    # Glowing hot red-orange laser/chalk scribe line seated flush along top of steel ruler!
    mb.add_tube("laser_beam", "laser_beam",
                [(-0.240, -0.095, 0.413), (0.120, -0.094, 0.413), (0.498, -0.092, 0.413)],
                [0.0055, 0.0050, 0.0035], segs=6, rect=glow_rects[5], smooth=True, start_cap=0.5, end_cap=0.9)

    # Glowing hot orange-gold spark bead right where scribe_tip meets ruler_bar & laser_beam!
    mb.add_sphere("laser_spark", "laser_spark", (-0.236, -0.096, 0.413),
                  (0.012, 0.012, 0.012), segs=8, rings=4, rect=glow_rects[6], smooth=True)

    # =========================================================================
    # 6. BRAIDED ROPE WRIST CUFF + TAUT VERTICAL CORD + METALLIC BRASS PLUMB BOB
    # =========================================================================
    # Coiled braided rope cuff snugly wrapping the left wrist (continuous connection!)
    cuff_p0 = Vector((0.296, -0.062, 0.420))
    cuff_p1 = Vector((0.338, -0.072, 0.390))
    mb.add_tube("rope_cuff", "braided_rope", [cuff_p0, (cuff_p0 + cuff_p1) * 0.5, cuff_p1],
                [0.032, 0.036, 0.032], segs=10, rect=rope_rects[0], smooth=True, start_cap=0.35, end_cap=0.35)

    # Taut vertical braided cord hanging straight down from rope_cuff into brass plumb bob!
    cord_x, cord_y = 0.320, -0.074
    mb.add_tube("rope_cord", "braided_rope",
                [(cord_x, cord_y, 0.388), (cord_x, cord_y, 0.322), (cord_x, cord_y, 0.252)],
                [0.0085, 0.0075, 0.0085], segs=6, rect=rope_rects[1], smooth=True)

    # Faceted metallic antique-brass biconical plumb bob hanging vertically!
    mb.add_plumb_bob("plumb_bob", "brass_metal", top_pos=(cord_x, cord_y, 0.262),
                     height=0.096, max_r=0.032, rect=metal_rects[6], segs=8)

    # =========================================================================
    # 7. DYNAMIC LUNGING LEGS + FLAT-SOLED SPLIT-TOE CARVED WOODEN FEET (Z = 0.0!)
    # =========================================================================
    # Right leg (-X, viewer's left — dynamic back-striding lunge leg!)
    leg_r_pts = [
        (-0.105,  0.010, 0.375),  # hip rooted deep in torso_pelvis
        (-0.185,  0.025, 0.285),  # upper thigh
        (-0.268,  0.042, 0.210),  # crisp bent back knee
        (-0.345,  0.048, 0.140),  # lower shin
        (-0.398,  0.052, 0.048),  # ankle rooted deep in flat-soled right foot!
    ]
    mb.add_tube("leg_r", "wood_body", leg_r_pts, [0.032, 0.028, 0.026, 0.025, 0.028],
                segs=8, rect=wood_rects[14], smooth=True)

    # Flat-soled blocky Right Foot (heel + 2 crisp split toes resting squarely on Z = 0.0!)
    mb.add_flat_soled_block(
        "foot_r_base", "wood_body",
        p0_xy=(-0.448, 0.068), p1_xy=(-0.368, 0.036),
        z_bot=0.0, z_top_start=0.054, z_top_end=0.058,
        hw_start=0.036, hw_end=0.044, rect=wood_rects[16], ch_top=0.010,
    )
    # 2 thick split toes fanning forward-right from Right Foot instep on Z = 0.0!
    mb.add_flat_soled_block(
        "toe_r_0", "wood_body",
        p0_xy=(-0.386, 0.014), p1_xy=(-0.312, -0.016),
        z_bot=0.0, z_top_start=0.042, z_top_end=0.033,
        hw_start=0.017, hw_end=0.016, rect=wood_rects[18], ch_top=0.007,
    )
    mb.add_flat_soled_block(
        "toe_r_1", "wood_body",
        p0_xy=(-0.364, 0.062), p1_xy=(-0.292, 0.038),
        z_bot=0.0, z_top_start=0.042, z_top_end=0.033,
        hw_start=0.017, hw_end=0.016, rect=wood_rects[19], ch_top=0.007,
    )

    # Left leg (+X, viewer's right — forward-planted bent hero leg!)
    leg_l_pts = [
        (-0.022,  0.002, 0.375),  # hip rooted deep in torso_pelvis
        ( 0.055, -0.022, 0.305),  # forward thigh
        ( 0.095, -0.042, 0.242),  # bent forward knee!
        ( 0.055, -0.025, 0.145),  # angled shin
        ( 0.025, -0.015, 0.048),  # ankle rooted deep in flat-soled left foot!
    ]
    mb.add_tube("leg_l", "wood_body", leg_l_pts, [0.032, 0.028, 0.026, 0.025, 0.028],
                segs=8, rect=wood_rects[15], smooth=True)

    # Flat-soled blocky Left Foot (heel + 2 crisp split toes pointing forward-right on Z = 0.0!)
    mb.add_flat_soled_block(
        "foot_l_base", "wood_body",
        p0_xy=(-0.032, 0.012), p1_xy=(0.054, -0.022),
        z_bot=0.0, z_top_start=0.054, z_top_end=0.058,
        hw_start=0.038, hw_end=0.048, rect=wood_rects[17], ch_top=0.010,
    )
    # 2 thick split toes fanning forward-right on Z = 0.0 with clean central cleft!
    mb.add_flat_soled_block(
        "toe_l_0", "wood_body",
        p0_xy=(0.032, -0.048), p1_xy=(0.122, -0.082),
        z_bot=0.0, z_top_start=0.044, z_top_end=0.034,
        hw_start=0.018, hw_end=0.017, rect=wood_rects[20], ch_top=0.008,
    )
    mb.add_flat_soled_block(
        "toe_l_1", "wood_body",
        p0_xy=(0.062, 0.004), p1_xy=(0.148, -0.022),
        z_bot=0.0, z_top_start=0.044, z_top_end=0.034,
        hw_start=0.018, hw_end=0.017, rect=wood_rects[21], ch_top=0.008,
    )

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X_center=0, Y_center=0, Z_min=0.0, max_ext=1.0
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
# Procedural 4 x 1024x1024 PBR Texture Painter with Strict 6px Gutter Dilation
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
    """6px UV gutter dilation around every island — zero material seam bleed!"""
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


def _height_to_normal(height: np.ndarray, strength: float = 1.6) -> np.ndarray:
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

    wood_lo = np.array([0.62, 0.45, 0.28], dtype=np.float32)
    wood_hi = np.array([0.87, 0.72, 0.50], dtype=np.float32)
    navy_lo = np.array([0.08, 0.11, 0.22], dtype=np.float32)
    navy_hi = np.array([0.16, 0.21, 0.36], dtype=np.float32)
    brass_lo = np.array([0.66, 0.50, 0.20], dtype=np.float32)
    brass_hi = np.array([0.92, 0.76, 0.36], dtype=np.float32)
    steel_lo = np.array([0.62, 0.65, 0.68], dtype=np.float32)
    steel_hi = np.array([0.84, 0.87, 0.90], dtype=np.float32)
    rope_lo = np.array([0.28, 0.18, 0.10], dtype=np.float32)
    rope_hi = np.array([0.54, 0.39, 0.24], dtype=np.float32)

    alb = np.tile(np.array([0.74, 0.58, 0.39], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.72
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "wood_head":
            # Natural tactile carved sandstone/wood beam grain + subtle bevel wear + warm bounce on FRONT (-Y) face!
            grain = _smooth_noise_2d(lu * 1.1, lv * 4.5, seed=101, freq_u=3.0, freq_v=8.0)
            micro = _smooth_noise_2d(lu * 3.5, lv * 3.5, seed=102, freq_u=11.0, freq_v=11.0)
            streak = _smooth_noise_2d(lu * 0.6, lv * 9.0, seed=103, freq_u=2.0, freq_v=14.0)
            t = np.clip(0.48 * grain + 0.32 * micro + 0.20 * streak, 0.0, 1.0)
            col = wood_lo[None, None, :] * (1.0 - t[:, :, None]) + wood_hi[None, None, :] * t[:, :, None]

            # Warm amber ambient bounce around the 5 glowing spirit-level windows on the FRONT (-Y, lv ~ 0.6875) face!
            bounce = np.zeros_like(lu)
            for i in range(5):
                u_l = 0.16 + 0.68 * (i / 4.0)
                d_l = np.sqrt(((lu - u_l) / 0.040) ** 2 + ((lv - 0.6875) / 0.085) ** 2)
                bounce = np.maximum(bounce, np.exp(-(d_l ** 2) * 2.2))
            col = col * (1.0 - 0.22 * bounce[:, :, None]) + np.array([1.0, 0.48, 0.10])[None, None, :] * (0.22 * bounce[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * grain, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 + 0.14 * (1.0 - micro), 0.54, 0.84)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * grain + 0.35 * micro + 0.20 * streak, strength=1.9)
            emi[y0:y1, x0:x1] = np.array([0.85, 0.32, 0.05])[None, None, :] * (0.18 * bounce[:, :, None])

        elif rect.role == "wood_body":
            # Warm hand-carved ochre/sandstone wood grain for limbs, neck, hands, and split-toe feet!
            grain = _smooth_noise_2d(lu * 1.5, lv * 2.5, seed=201 + idx, freq_u=5.0, freq_v=8.0)
            fine = _smooth_noise_2d(lu * 3.0, lv * 3.0, seed=301 + idx, freq_u=12.0, freq_v=12.0)
            t = np.clip(0.55 * grain + 0.45 * fine, 0.0, 1.0)
            col = wood_lo[None, None, :] * (1.0 - t[:, :, None]) + wood_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.10 * fine, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 + 0.14 * (1.0 - grain), 0.55, 0.85)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * grain + 0.5 * fine, strength=1.8)

        elif rect.role == "navy_cloth":
            # Deep indigo-navy matte woven twill fabric tunic & bicep armbands with subtle stitched hem!
            weave = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 34.0 + lv * 34.0)) * np.cos(2.0 * math.pi * (lu * 34.0 - lv * 34.0))
            mottle = _smooth_noise_2d(lu * 2.0, lv * 2.0, seed=401 + idx, freq_u=6.0, freq_v=6.0)
            edge_seam = ((lu < 0.08) | (lu > 0.92)).astype(np.float32) * 0.35
            t = np.clip(0.65 * mottle + 0.25 * weave + 0.12 * edge_seam, 0.0, 1.0)
            col = navy_lo[None, None, :] * (1.0 - t[:, :, None]) + navy_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.90 - 0.15 * edge_seam, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 + 0.08 * (1.0 - weave), 0.76, 0.94)  # Matte woven cloth!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * weave + 0.35 * mottle + 0.30 * edge_seam, strength=1.6)

        elif rect.role == "level_light":
            # Glowing recessed spirit-level light windows: dark warm-umber bezel around blazing amber-gold glass square!
            front_glow = np.clip((lu - 0.66) / 0.16, 0.0, 1.0)
            core = np.clip((lu - 0.80) / 0.16, 0.0, 1.0)
            bezel_col = np.array([0.24, 0.09, 0.03], dtype=np.float32)
            amber_col = np.array([1.00, 0.38, 0.03], dtype=np.float32)
            hot_col = np.array([1.00, 0.90, 0.36], dtype=np.float32)
            col = bezel_col[None, None, :] * (1.0 - front_glow[:, :, None]) + amber_col[None, None, :] * front_glow[:, :, None]
            col = col * (1.0 - core[:, :, None]) + hot_col[None, None, :] * core[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.32 * front_glow, 0.08, 0.46)  # Glossy glowing glass lens!
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col * (0.06 + 0.94 * front_glow)[:, :, None], 0.0, 1.0)

        elif rect.role == "laser_beam":
            # Blazing crimson-orange surveyor laser / chalk line filament!
            core = np.array([1.00, 0.36, 0.10], dtype=np.float32)
            hot = np.array([1.00, 0.82, 0.42], dtype=np.float32)
            pulse = 0.5 + 0.5 * np.sin(lv * 2.0 * math.pi)
            col = core[None, None, :] * (1.0 - 0.45 * pulse[:, :, None]) + hot[None, None, :] * (0.45 * pulse[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

        elif rect.role == "laser_spark":
            hot = np.array([1.00, 0.88, 0.44], dtype=np.float32)
            alb[y0:y1, x0:x1] = hot
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = hot

        elif rect.role == "scribe_tip":
            # Brass-copper cone tip heating up to bright orange glow right at tip (lu -> 1.0)!
            hot_m = np.clip((lu - 0.62) / 0.32, 0.0, 1.0)
            copper = np.array([0.78, 0.54, 0.24], dtype=np.float32)
            glow = np.array([1.00, 0.72, 0.18], dtype=np.float32)
            col = copper[None, None, :] * (1.0 - hot_m[:, :, None]) + glow[None, None, :] * hot_m[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.14 * hot_m, 0.08, 0.30)
            orm[y0:y1, x0:x1, 2] = np.clip(0.90 * (1.0 - hot_m), 0.0, 0.92)
            emi[y0:y1, x0:x1] = glow[None, None, :] * (hot_m[:, :, None] * 0.95)

        elif rect.role == "brass_metal":
            # Gleaming brushed metallic antique brass (6 tunic pyramid studs + plumb bob!)
            brush = _smooth_noise_2d(lu * 6.0, lv * 2.0, seed=501 + idx, freq_u=10.0, freq_v=6.0)
            t = np.clip(0.50 * brush + 0.50 * lu, 0.0, 1.0)
            col = brass_lo[None, None, :] * (1.0 - t[:, :, None]) + brass_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.20 + 0.10 * (1.0 - brush), 0.16, 0.34)
            orm[y0:y1, x0:x1, 2] = 0.92  # True metallic gold-brass!
            nrm[y0:y1, x0:x1] = _height_to_normal(brush, strength=0.7)

        elif rect.role == "steel_metal":
            # Brushed satin silver-steel straightedge ruler & scribe pen barrel with subtle tick marks!
            brush = _smooth_noise_2d(lu * 1.5, lv * 10.0, seed=601 + idx, freq_u=4.0, freq_v=14.0)
            ticks = (np.sin(lu * 24.0 * math.pi) > 0.92).astype(np.float32) * 0.20
            t = np.clip(0.55 * brush + 0.35 * (1.0 - ticks), 0.0, 1.0)
            col = steel_lo[None, None, :] * (1.0 - t[:, :, None]) + steel_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.96 - 0.18 * ticks, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.26 + 0.12 * (1.0 - brush), 0.20, 0.42)
            orm[y0:y1, x0:x1, 2] = 0.90  # True brushed steel!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * brush - 0.5 * ticks, strength=1.0)

        elif rect.role == "braided_rope":
            # Coarse diagonal twisted braided twine for wrist rope cuff & plumb-bob cord!
            twist = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + lv * 6.0))
            fine = _smooth_noise_2d(lu * 4.0, lv * 4.0, seed=701 + idx, freq_u=10.0, freq_v=10.0)
            t = np.clip(0.65 * twist + 0.35 * fine, 0.0, 1.0)
            col = rope_lo[None, None, :] * (1.0 - t[:, :, None]) + rope_hi[None, None, :] * t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * twist, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88  # Matte fibrous braided rope!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * twist + 0.25 * fine, strength=2.6)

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
# Single OPAQUE PBR Material (M_PlankSurveyor)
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
    gltf_ng.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (180, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -260)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-120, -260)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -540)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.6

    mat.blend_method = "OPAQUE"
    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Cycles CPU Khronos PBR Neutral #808080 Studio + 2x5 Proof Sheet
# ---------------------------------------------------------------------------
def _setup_studio(samples: int = 32, res: int = 512):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # Exact sRGB #808080!
    bg.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - lo.location
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

    add_area("Key",  (-1.8, -2.4, 2.2), (0, 0, 0.45), 115.0, 1.4, (1.00, 0.98, 0.95))
    add_area("Fill", ( 2.2, -1.8, 1.3), (0, 0, 0.45),  48.0, 2.0, (0.94, 0.97, 1.00))
    add_area("Rim",  ( 0.4,  2.5, 1.8), (0, 0, 0.50),  72.0, 1.6, (0.98, 0.99, 1.00))

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 50.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def _aim_cam(cam, loc, target, vfov_deg: float | None = None):
    cam.location = Vector(loc)
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if vfov_deg is not None:
        cam.data.sensor_fit = "VERTICAL"
        cam.data.sensor_height = 24.0
        cam.data.lens = 24.0 / (2.0 * math.tan(math.radians(vfov_deg) * 0.5))
    else:
        cam.data.sensor_fit = "AUTO"
        cam.data.lens = 50.0


def _load_font(size: int):
    for fp in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()


def render_proof_sheet(glb_path: Path, metrics: dict) -> Path:
    proof_path = OUT_DIR / "proof_sheet.png"
    with tempfile.TemporaryDirectory(prefix="ps_proof_") as td:
        tdir = Path(td)

        # 1) Render New Sculpt solo views (Matched 3/4, Front -Y, Side/Back 3/4)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam = _setup_studio(samples=32, res=512)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("matched_3q", (-0.85, -1.62, 0.62), (0.0, 0.0, 0.45)),
            ("front",      ( 0.00, -1.80, 0.48), (0.0, 0.0, 0.45)),
            ("side_back",  ( 1.25,  1.30, 0.62), (0.0, 0.0, 0.45)),
        ]
        rendered = {}
        for key, loc, tgt in solo_views:
            _aim_cam(cam, loc, tgt)
            p = tdir / f"{key}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[key] = Image.open(p).convert("RGB")

        # 2) BOPIS Cart Shelf Stop comparison (Z=0.95m, 75 deg vFOV, 2.0m distance)
        #    LEFT: Original station.glb (3,587 tris) vs RIGHT: New Sculpt
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene, cam = _setup_studio(samples=32, res=512)

        def make_shelf_box(name, loc, scale, col):
            bpy.ops.mesh.primitive_cube_add(location=loc, scale=scale)
            o = bpy.context.active_object
            o.name = name
            m = bpy.data.materials.new(name + "_mat")
            m.use_nodes = True
            bsdf = m.node_tree.nodes["Principled BSDF"]
            bsdf.inputs["Base Color"].default_value = (*col, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.72
            o.data.materials.append(m)

        shelf_z = 0.85
        make_shelf_box("ShelfDeck", (0, 0.0, shelf_z - 0.03), (1.35, 0.36, 0.03), (0.58, 0.58, 0.56))
        make_shelf_box("ShelfTop",  (0, 0.0, shelf_z + 0.72), (1.35, 0.36, 0.03), (0.54, 0.54, 0.52))
        make_shelf_box("ShelfBack", (0, 0.34, shelf_z + 0.35), (1.35, 0.02, 0.40), (0.28, 0.28, 0.30))

        # Load Original plank_surveyor from station.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(ORIG_SCENERY_GLB))
        imported = [o for o in bpy.data.objects if o not in before]
        orig_objs = [o for o in imported if o.type == "MESH" and o.name.lower() == MODEL_ID]
        for o in imported:
            if o not in orig_objs:
                bpy.data.objects.remove(o, do_unlink=True)
        for o in orig_objs:
            o.parent = None
            o.matrix_world = Matrix.Identity(4)
            arr = np.array([v.co[:] for v in o.data.vertices], dtype=np.float64)
            bmin, bmax = arr.min(axis=0), arr.max(axis=0)
            ext = float((bmax - bmin).max())
            cx, cy, zmin = 0.5 * (bmin[0] + bmax[0]), 0.5 * (bmin[1] + bmax[1]), float(bmin[2])
            for v in o.data.vertices:
                v.co = Vector(((v.co.x - cx) / ext, (v.co.y - cy) / ext, (v.co.z - zmin) / ext))
            o.data.update()
            o.scale = (0.418, 0.418, 0.418)  # Exact shelf max_m = 0.418m!
            o.location = (-0.34, 0.0, shelf_z)
            if o.data.color_attributes:
                orig_mat = bpy.data.materials.new("OrigPlankMat")
                orig_mat.use_nodes = True
                nt = orig_mat.node_tree
                nt.nodes.clear()
                out = nt.nodes.new("ShaderNodeOutputMaterial")
                bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
                bsdf.inputs["Roughness"].default_value = 0.55
                vc = nt.nodes.new("ShaderNodeVertexColor")
                vc.layer_name = o.data.color_attributes[0].name
                nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
                nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Load New Sculpt on RIGHT at matching 0.418m shelf scale!
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.parent = None
            o.scale = (0.418, 0.418, 0.418)
            o.location = (0.34, 0.0, shelf_z)

        _aim_cam(cam, (0.0, -2.00, 0.95), (0.0, 0.0, shelf_z + 0.22), vfov_deg=75.0)
        p_cart = tdir / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Load Gallery Ref
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        # Compose 2x5 proof sheet (Top: Color, Bottom: Rec.709 Grayscale)
        tile = 512
        gap = 8
        hdr_h = 66
        cap_h = 28
        left_w = 40
        cols = 5
        W_tot = left_w + cols * tile + (cols + 1) * gap
        H_tot = hdr_h + 2 * (cap_h + tile) + 3 * gap

        sheet = Image.new("RGB", (W_tot, H_tot), (22, 24, 28))
        draw = ImageDraw.Draw(sheet)
        f_title = _load_font(22)
        f_sub = _load_font(13)
        f_cap = _load_font(14)
        f_tag = _load_font(13)

        tris = metrics["triangles"]
        red_pct = metrics["comparison_vs_original"]["raw_reduction_pct"]
        draw.text(
            (16, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {DEPARTMENT}) — Neon Vendor Sculpt Proof Sheet "
            f"({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
            fill=(242, 224, 182),
            font=f_title,
        )
        draw.text(
            (16, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · "
            "BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop (0.418m shelf scale)",
            fill=(178, 186, 196),
            font=f_sub,
        )
        draw.line([(0, hdr_h - 2), (W_tot, hdr_h - 2)], fill=(214, 146, 56), width=2)

        panels = [
            ("Gallery Reference (plank_surveyor.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis_cart"]),
        ]

        def to_rec709_gray(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            g = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")

        for row_i, is_gray in enumerate([False, True]):
            y_top = hdr_h + gap + row_i * (cap_h + tile + gap)
            bar_col = (196, 132, 48) if not is_gray else (120, 126, 134)
            draw.rectangle([8, y_top, left_w - 8, y_top + cap_h + tile], fill=bar_col)
            row_lbl = "COLOR" if not is_gray else "GRAYSCALE (Rec.709)"
            lbl_im = Image.new("RGBA", (220, 22), (0, 0, 0, 0))
            ImageDraw.Draw(lbl_im).text((4, 3), row_lbl, fill=(25, 25, 25, 255), font=f_tag)
            lbl_rot = lbl_im.rotate(90, expand=True)
            sheet.paste(lbl_rot, (12, y_top + (cap_h + tile - lbl_rot.height) // 2), lbl_rot)

            for col_i, (label, im_src) in enumerate(panels):
                x0 = left_w + gap + col_i * (tile + gap)
                draw.rectangle([x0, y_top, x0 + tile, y_top + cap_h], fill=(38, 42, 48))
                cap_txt = label if not is_gray else f"{label} [Luma]"
                draw.text((x0 + 8, y_top + 6), cap_txt, fill=(230, 234, 238), font=f_cap)
                im_use = to_rec709_gray(im_src) if is_gray else im_src.copy()

                if col_i == 4:
                    dr2 = ImageDraw.Draw(im_use)
                    sfx = " (Luma)" if is_gray else ""
                    dr2.rectangle([10, tile - 32, 238, tile - 8], fill=(20, 22, 26), outline=(180, 180, 180))
                    dr2.text((16, tile - 27), f"LEFT: Original ({ORIG_RAW_TRIS:,}t){sfx}", fill=(235, 235, 235), font=f_tag)
                    dr2.rectangle([258, tile - 32, tile - 10, tile - 8], fill=(20, 22, 26), outline=(230, 168, 72))
                    dr2.text((264, tile - 27), f"RIGHT: New ({tris:,}t){sfx}", fill=(252, 226, 168), font=f_tag)

                sheet.paste(im_use, (x0, y_top + cap_h))

        sheet.save(proof_path, format="PNG")
    return proof_path


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print(f"[1/6] Building clean low-poly {DISPLAY_NAME} ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_plank_surveyor_mesh()
    tri_count = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f"      Built {len(shells_info)} shells, {tri_count} tris, {len(atlas)} non-overlapping UV slots")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (6px gutter dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    print(f"[3/6] Exporting clean glTF 2.0 {glb_path.name}...")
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
    )

    print("[4/6] Running neon_preflight.py + check-vendor-mesh.mjs...")
    pf_proc = subprocess.run(
        [PYTHON_EXE, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    raw = pf_proc.stdout
    j0, j1 = raw.find("{"), raw.rfind("}")
    assert j0 >= 0 and j1 > j0, f"Preflight produced no JSON:\nSTDOUT:\n{raw}\nSTDERR:\n{pf_proc.stderr}"
    pf = json.loads(raw[j0 : j1 + 1])
    (OUT_DIR / "preflight.json").write_text(json.dumps(pf, indent=2) + "\n")
    print(f"      Preflight all_passed = {pf['all_passed']}")
    for k, v in pf["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT_JS), str(glb_path)], capture_output=True, text=True)
    cvm_proc = subprocess.run(["node", str(CHECK_VENDOR_MESH_JS), str(glb_path)], capture_output=True, text=True)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}")
    print(f"      check-vendor-mesh.mjs exit={cvm_proc.returncode}: {cvm_proc.stdout.strip() or cvm_proc.stderr.strip()}")

    if not pf["all_passed"] or cs_proc.returncode != 0 or cvm_proc.returncode != 0:
        print("ERROR: Validation failed! Aborting before proof sheet.")
        sys.exit(1)

    print("[5/6] Writing metrics.json...")
    red_pct = round(100.0 * (1.0 - pf["triangles"] / ORIG_RAW_TRIS), 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source_id": GALLERY_ID,
        "department": DEPARTMENT,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": pf["triangles"],
        "raw_gltf_vertices": pf["raw_vertices"],
        "welded_1e5_vertices": pf["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf["welded_topology"]["welded_shells"],
        "materials": pf["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf["extras"],
        "bbox_min_blender_xyz": pf["bbox_min_blender"],
        "bbox_max_blender_xyz": pf["bbox_max_blender"],
        "dimensions_blender_xyz": pf["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf["welded_topology"],
        "normals": pf["normals"],
        "self_intersections": pf["self_intersections"],
        "assemblies": pf["assemblies"],
        "uvs": pf["uvs"],
        "preflight_all_passed": pf["all_passed"],
        "preflight_checks": pf["checks"],
        "file_size_bytes": pf["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_proc.returncode,
            "stdout": [ln for ln in cvm_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_station_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_station_glb_note": "Original station.glb plank_surveyor was 3,587 raw tris vertex-color-only with 0 UVs, missing the 5 glowing lights, 6 brass studs, and laser beam, and glass_nodes=0 (no plank_surveyor_shell).",
            "new_triangles": pf["triangles"],
            "raw_reduction_pct": red_pct,
            "original_dims_blender_xyz": [1.0, 0.37434, 0.9378],
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_p = render_proof_sheet(glb_path, metrics)
    print(f"Done! Proof sheet saved to: {proof_p}")


if __name__ == "__main__":
    main()
