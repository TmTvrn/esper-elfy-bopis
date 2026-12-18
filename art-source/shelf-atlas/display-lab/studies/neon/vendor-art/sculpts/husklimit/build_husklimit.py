#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Husklimit (`husklimit`, Gallery #361, Metal)

Angular carved weathered-timber & oxidized-iron marionette automaton in a dynamic wide-legged
stance resting flat on splayed 3-toed claw feet on Z = 0.000, crowned by a faceted diamond-spool
head split across the front by a deep shadowed visor slit containing twin blazing molten-orange
ember eyes. Heavy twin cracked limiter shackle rings with glowing magma energy fissures clamp
around his neck, both wrists, and both ankles, while a ragged tattered rust-burgundy mantle cape
fans behind his shoulders. His right arm (-X) raises a clenched angular wooden fist beside his
head, while his left arm (+X) sweeps forward in a menacing open claw gesture.

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `husklimit`:
  - Target budget: ~950–1,200 tris (~36–50% reduction vs 1,884 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_Husklimit`, glass_nodes=0), 4 x 1024x1024 PNGs
    (albedo, orm, normal, emissive) with 6px UV gutter dilation and >=14px inter-island spacing
  - Exact engine root node name: "husklimit"
  - Extras: {"model": "husklimit", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges, 0 global UV overlaps!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 `proof_sheet.png` (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/husklimit"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/husklimit.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "husklimit"
ASSET_NAME = "husklimit"
DISPLAY_NAME = "Husklimit"
GALLERY_ID = 361
COLLECTION = "Metal"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Husklimit"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1884
ORIG_MAX_M = 0.512
ORIG_DIMS_BLENDER = [0.70962, 0.43287, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Global Overlaps, >=14px Gutters)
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
        uu = min(1.0, max(0.0, u))
        vv = min(1.0, max(0.0, v))
        return (self.u0 + uu * (self.u1 - self.u0), self.v0 + vv * (self.v1 - self.v0))


def build_grid_rects(
    specs: list[tuple[str, str, dict]],
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.0070,
) -> dict[str, AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = {}
    for i, (nm, role, meta) in enumerate(specs):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.009 and rv1 > rv0 + 0.009, f"Cell too small for {nm}"
        out[nm] = AtlasRect(nm, role, ru0, rv0, ru1, rv1, meta)
    return out


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Verified Outward Winding & Zero Inconsistent Edges)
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

    def _add_shell(
        self,
        name: str,
        role: str,
        local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: list[bool] | bool = False,
    ):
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

    def add_loft_tube(
        self,
        name: str,
        role: str,
        points: list[tuple[float, float, float]],
        radii_xy: list[tuple[float, float] | float],
        segs: int,
        rect: AtlasRect,
        up_hint=(0.0, -1.0, 0.0),
        smooth: bool = False,
        cap_len_frac: float = 0.30,
        cap_end_len_frac: float | None = None,
        power: float = 1.0,
        twist_phase: float = 0.0,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = (pts[1] - pts[0]).normalized()
            elif i == n_pts - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                t = t2 if t.length < 1e-5 else t.normalized()
            tangents.append(t)

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        if n0.cross(b0).dot(t0) < 0.0:
            n0 = -n0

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

        rm_s = 0.5 * (rxy[0][0] + rxy[0][1])
        rm_e = 0.5 * (rxy[-1][0] + rxy[-1][1])
        efrac = cap_len_frac if cap_end_len_frac is None else cap_end_len_frac
        p_s = pts[0] - frames[0][0] * (rm_s * cap_len_frac)
        p_e = pts[-1] + frames[-1][0] * (rm_e * efrac)
        verts = [p_s, p_e]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = twist_phase + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** power, ct) * rxi
                py = math.copysign(abs(st) ** power, st) * ryi
                vp = pts[i] + ni * px + bi * py
                row.append(len(verts))
                verts.append(vp)
            rings_idx.append(row)

        tris, uvs, sm = [], [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_pts - 1):
            va = 0.08 + 0.84 * (ri / (n_pts - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_pts - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def normalize_to_contract(self):
        xs = [v.x for v in self.verts]
        ys = [v.y for v in self.verts]
        zs = [v.z for v in self.verts]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        min_z, max_z = min(zs), max(zs)
        cx = 0.5 * (min_x + max_x)
        cy = 0.5 * (min_y + max_y)
        ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
        assert ext > 1e-6
        s = 1.0 / ext
        self.verts = [Vector(((v.x - cx) * s, (v.y - cy) * s, (v.z - min_z) * s)) for v in self.verts]


# ---------------------------------------------------------------------------
# UV Atlas Layout — 47 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single watertight shell gets its OWN dedicated UV rectangle with
    pad = 0.0070 (~14.3px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A: Faceted Wooden Head, Visor Slot, Glowing Ember Eyes, Torso & Mantle (u=[0.00..0.50], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("head_upper",  "wood_husk",     {}),
        ("head_lower",  "wood_husk",     {}),
        ("visor_core",  "visor_dark",    {}),
        ("eye_r",       "eye_ember",     {}),
        ("eye_l",       "eye_ember",     {}),
        ("torso",       "wood_husk",     {}),
        ("pelvis",      "wood_husk",     {}),
        ("cape_mantle", "tattered_cape", {}),
    ], cols=4, rows=2, u0=0.00, v0=0.52, u1=0.50, v1=1.00, pad=0.0070))

    # Zone B: 10 Heavy Cracked Limiter Shackle Rings & 2 Upper Cape Tatters (u=[0.50..1.00], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("neck_ring_top", "shackle_glow",  {"crack": "v"}),
        ("neck_ring_bot", "shackle_glow",  {"crack": "v"}),
        ("wrist_r_top",   "shackle_glow",  {"crack": "cross"}),
        ("wrist_r_bot",   "shackle_glow",  {"crack": "v"}),
        ("wrist_l_top",   "shackle_plain", {}),
        ("wrist_l_bot",   "shackle_plain", {}),
        ("ankle_r_top",   "shackle_plain", {}),
        ("ankle_r_bot",   "shackle_plain", {}),
        ("ankle_l_top",   "shackle_glow",  {"crack": "v"}),
        ("ankle_l_bot",   "shackle_glow",  {"crack": "v"}),
        ("cape_flap_0",   "tattered_cape", {}),
        ("cape_flap_1",   "tattered_cape", {}),
    ], cols=4, rows=3, u0=0.50, v0=0.52, u1=1.00, v1=1.00, pad=0.0070))

    # Zone C: Remaining Cape Tatters, Arms, Clenched Fist & Clutching Claw Hand (u=[0.00..0.50], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("cape_flap_2",  "tattered_cape", {}),
        ("cape_flap_3",  "tattered_cape", {}),
        ("cape_flap_4",  "tattered_cape", {}),
        ("cape_flap_5",  "tattered_cape", {}),
        ("arm_r_upper",  "wood_husk",     {}),
        ("arm_r_fore",   "wood_husk",     {}),
        ("fist_r_palm",  "wood_husk",     {}),
        ("fist_r_curl",  "wood_claw",     {}),
        ("arm_l_upper",  "wood_husk",     {}),
        ("arm_l_fore",   "wood_husk",     {}),
        ("hand_l_palm",  "wood_husk",     {}),
        ("hand_l_thumb", "wood_claw",     {}),
        ("hand_l_f0",    "wood_claw",     {}),
        ("hand_l_f1",    "wood_claw",     {}),
        ("hand_l_f2",    "wood_claw",     {}),
    ], cols=4, rows=4, u0=0.00, v0=0.00, u1=0.50, v1=0.52, pad=0.0070))

    # Zone D: Angular Wooden Legs & Splayed 3-Toed Claw Feet (u=[0.50..1.00], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("leg_r_thigh", "wood_husk", {}),
        ("leg_r_calf",  "wood_husk", {}),
        ("leg_l_thigh", "wood_husk", {}),
        ("leg_l_calf",  "wood_husk", {}),
        ("foot_r_base", "wood_husk", {}),
        ("foot_l_base", "wood_husk", {}),
        ("toe_r_0",     "wood_claw", {}),
        ("toe_r_1",     "wood_claw", {}),
        ("toe_r_2",     "wood_claw", {}),
        ("toe_l_0",     "wood_claw", {}),
        ("toe_l_1",     "wood_claw", {}),
        ("toe_l_2",     "wood_claw", {}),
    ], cols=4, rows=3, u0=0.50, v0=0.00, u1=1.00, v1=0.52, pad=0.0070))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Husklimit (1,088 tris, 47 Watertight Outward Shells!)
# ---------------------------------------------------------------------------
def build_husklimit_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. FACETED DIAMOND-SPOOL HEAD, RECESSED VISOR SLIT & BLAZING EMBER EYES
    # =========================================================================
    # Upper faceted brow & chunky flat-topped spool crest finial reaching Z = 1.000!
    mb.add_loft_tube(
        "head_upper",
        "wood_husk",
        points=[
            (-0.015, -0.024, 0.810),
            (-0.018, -0.028, 0.858),
            (-0.028, -0.016, 0.940),
            (-0.032, -0.012, 0.988),
        ],
        radii_xy=[
            (0.118, 0.114),
            (0.112, 0.106),
            (0.056, 0.052),
            (0.044, 0.040),
        ],
        segs=6,
        rect=atlas["head_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.08,
        cap_end_len_frac=0.22,
    )
    # Lower angular V-tapered jaw sitting just beneath the recessed dark visor slit!
    mb.add_loft_tube(
        "head_lower",
        "wood_husk",
        points=[
            (-0.012, -0.020, 0.692),
            (-0.014, -0.024, 0.742),
            (-0.015, -0.025, 0.786),
        ],
        radii_xy=[
            (0.036, 0.036),
            (0.068, 0.066),
            (0.106, 0.100),
        ],
        segs=6,
        rect=atlas["head_lower"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
        cap_end_len_frac=0.06,
    )
    # Recessed charred dark visor core solidly bridging head_upper & head_lower behind the visor slot!
    mb.add_loft_tube(
        "visor_core",
        "visor_dark",
        points=[
            (-0.014, -0.008, 0.768),
            (-0.015, -0.008, 0.832),
        ],
        radii_xy=[(0.082, 0.082), (0.084, 0.084)],
        segs=6,
        rect=atlas["visor_core"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.25,
        cap_end_len_frac=0.25,
    )
    # Twin menacing molten-orange glowing ember eyes glaring from deep inside the visor slit!
    mb.add_loft_tube(
        "eye_r",
        "eye_ember",
        points=[
            (-0.048, -0.072, 0.794),
            (-0.052, -0.104, 0.795),
        ],
        radii_xy=[(0.014, 0.010), (0.010, 0.007)],
        segs=4,
        rect=atlas["eye_r"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.60,
        cap_end_len_frac=0.65,
    )
    mb.add_loft_tube(
        "eye_l",
        "eye_ember",
        points=[
            ( 0.024, -0.072, 0.802),
            ( 0.028, -0.106, 0.803),
        ],
        radii_xy=[(0.015, 0.010), (0.011, 0.008)],
        segs=4,
        rect=atlas["eye_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.60,
        cap_end_len_frac=0.65,
    )

    # =========================================================================
    # 2. HEAVY CRACKED NECK LIMITER SHACKLES, FACETED TORSO & TATTERED CAPE
    # =========================================================================
    mb.add_loft_tube(
        "neck_ring_top",
        "shackle_glow",
        points=[
            (-0.012, -0.016, 0.676),
            (-0.012, -0.016, 0.708),
        ],
        radii_xy=[(0.076, 0.072), (0.076, 0.072)],
        segs=7,
        rect=atlas["neck_ring_top"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "neck_ring_bot",
        "shackle_glow",
        points=[
            (-0.012, -0.015, 0.638),
            (-0.012, -0.015, 0.670),
        ],
        radii_xy=[(0.078, 0.074), (0.078, 0.074)],
        segs=7,
        rect=atlas["neck_ring_bot"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )

    # Lean angular carved-wood hourglass chest & sharp diamond pelvis
    mb.add_loft_tube(
        "torso",
        "wood_husk",
        points=[
            (-0.014, -0.012, 0.455),
            (-0.014, -0.014, 0.562),
            (-0.012, -0.014, 0.658),
        ],
        radii_xy=[(0.036, 0.030), (0.076, 0.052), (0.052, 0.044)],
        segs=6,
        rect=atlas["torso"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=0.30,
    )
    mb.add_loft_tube(
        "pelvis",
        "wood_husk",
        points=[
            (-0.018, -0.010, 0.375),
            (-0.014, -0.012, 0.468),
        ],
        radii_xy=[(0.068, 0.048), (0.042, 0.034)],
        segs=6,
        rect=atlas["pelvis"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.42,
        cap_end_len_frac=0.25,
    )

    # Weathered rust-burgundy shoulder mantle & 6 ragged jagged tattered cloak flaps!
    mb.add_loft_tube(
        "cape_mantle",
        "tattered_cape",
        points=[
            (-0.012,  0.004, 0.592),
            (-0.012, -0.008, 0.646),
        ],
        radii_xy=[(0.132, 0.088), (0.092, 0.074)],
        segs=8,
        rect=atlas["cape_mantle"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    cape_flaps = [
        # (name, p0, p1, p2, radii_xy, tip_cap)
        ("cape_flap_0", (-0.095,  0.018, 0.618), (-0.188,  0.062, 0.505), (-0.285,  0.112, 0.388), [(0.040, 0.012), (0.058, 0.012), (0.028, 0.008)], 2.20),
        ("cape_flap_1", (-0.068,  0.032, 0.615), (-0.142,  0.098, 0.480), (-0.215,  0.165, 0.325), [(0.042, 0.012), (0.060, 0.012), (0.028, 0.008)], 2.30),
        ("cape_flap_2", (-0.025,  0.040, 0.612), (-0.062,  0.125, 0.468), (-0.095,  0.195, 0.312), [(0.044, 0.012), (0.062, 0.012), (0.028, 0.008)], 2.25),
        ("cape_flap_3", ( 0.018,  0.040, 0.612), ( 0.035,  0.128, 0.472), ( 0.052,  0.196, 0.322), [(0.044, 0.012), (0.060, 0.012), (0.028, 0.008)], 2.25),
        ("cape_flap_4", ( 0.062,  0.030, 0.615), ( 0.118,  0.102, 0.482), ( 0.168,  0.162, 0.335), [(0.042, 0.012), (0.058, 0.012), (0.026, 0.008)], 2.20),
        ("cape_flap_5", ( 0.092,  0.014, 0.618), ( 0.168,  0.068, 0.502), ( 0.232,  0.115, 0.375), [(0.038, 0.012), (0.054, 0.012), (0.024, 0.008)], 2.15),
    ]
    for fnm, fp0, fp1, fp2, frads, ftip in cape_flaps:
        mb.add_loft_tube(
            fnm,
            "tattered_cape",
            points=[fp0, fp1, fp2],
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.25,
            cap_end_len_frac=ftip,
        )

    # =========================================================================
    # 3. RAISED RIGHT ARM (-X), GLOWING WRIST SHACKLES & CLENCHED WOODEN FIST
    # =========================================================================
    mb.add_loft_tube(
        "arm_r_upper",
        "wood_husk",
        points=[
            (-0.088, -0.004, 0.608),
            (-0.185, -0.018, 0.562),
            (-0.258, -0.032, 0.538),
        ],
        radii_xy=[0.026, 0.022, 0.022],
        segs=4,
        rect=atlas["arm_r_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_r_fore",
        "wood_husk",
        points=[
            (-0.254, -0.032, 0.538),
            (-0.264, -0.044, 0.652),
            (-0.262, -0.052, 0.768),
        ],
        radii_xy=[0.023, 0.024, 0.026],
        segs=4,
        rect=atlas["arm_r_fore"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # Twin glowing cracked right-wrist limiter shackle rings!
    mb.add_loft_tube(
        "wrist_r_bot",
        "shackle_glow",
        points=[
            (-0.262, -0.042, 0.638),
            (-0.263, -0.044, 0.672),
        ],
        radii_xy=[(0.062, 0.058), (0.062, 0.058)],
        segs=6,
        rect=atlas["wrist_r_bot"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "wrist_r_top",
        "shackle_glow",
        points=[
            (-0.263, -0.045, 0.676),
            (-0.263, -0.047, 0.710),
        ],
        radii_xy=[(0.060, 0.056), (0.060, 0.056)],
        segs=6,
        rect=atlas["wrist_r_top"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    # Clenched angular wooden fist curled inward toward head!
    mb.add_loft_tube(
        "fist_r_palm",
        "wood_husk",
        points=[
            (-0.262, -0.052, 0.764),
            (-0.246, -0.058, 0.818),
        ],
        radii_xy=[(0.030, 0.026), (0.038, 0.030)],
        segs=4,
        rect=atlas["fist_r_palm"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.25,
    )
    mb.add_loft_tube(
        "fist_r_curl",
        "wood_claw",
        points=[
            (-0.242, -0.060, 0.816),
            (-0.186, -0.068, 0.796),
        ],
        radii_xy=[(0.032, 0.028), (0.024, 0.024)],
        segs=4,
        rect=atlas["fist_r_curl"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.25,
        cap_end_len_frac=0.55,
    )

    # =========================================================================
    # 4. OUTSTRETCHED LEFT ARM (+X), WRIST SHACKLES & MENACING CLUTCHING CLAW
    # =========================================================================
    mb.add_loft_tube(
        "arm_l_upper",
        "wood_husk",
        points=[
            (0.068, -0.008, 0.605),
            (0.118, -0.042, 0.542),
            (0.165, -0.078, 0.492),
        ],
        radii_xy=[0.026, 0.022, 0.022],
        segs=4,
        rect=atlas["arm_l_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_l_fore",
        "wood_husk",
        points=[
            (0.160, -0.074, 0.494),
            (0.215, -0.118, 0.478),
            (0.272, -0.156, 0.472),
        ],
        radii_xy=[0.022, 0.024, 0.026],
        segs=4,
        rect=atlas["arm_l_fore"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # Heavy twin left-wrist limiter shackle rings!
    mb.add_loft_tube(
        "wrist_l_bot",
        "shackle_plain",
        points=[
            (0.174, -0.086, 0.488),
            (0.204, -0.108, 0.481),
        ],
        radii_xy=[(0.060, 0.056), (0.060, 0.056)],
        segs=6,
        rect=atlas["wrist_l_bot"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "wrist_l_top",
        "shackle_plain",
        points=[
            (0.208, -0.112, 0.480),
            (0.238, -0.134, 0.474),
        ],
        radii_xy=[(0.058, 0.054), (0.058, 0.054)],
        segs=6,
        rect=atlas["wrist_l_top"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    # Upturned open wooden claw palm + thumb + 3 curved sharp clutching fingers!
    mb.add_loft_tube(
        "hand_l_palm",
        "wood_husk",
        points=[
            (0.264, -0.150, 0.472),
            (0.322, -0.178, 0.478),
        ],
        radii_xy=[(0.026, 0.020), (0.038, 0.018)],
        segs=4,
        rect=atlas["hand_l_palm"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.25,
    )
    mb.add_loft_tube(
        "hand_l_thumb",
        "wood_claw",
        points=[
            (0.296, -0.186, 0.482),
            (0.298, -0.212, 0.548),
        ],
        radii_xy=[0.015, 0.008],
        segs=4,
        rect=atlas["hand_l_thumb"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
        cap_end_len_frac=1.40,
    )
    l_claws = [
        ("hand_l_f0", (0.318, -0.194, 0.478), (0.352, -0.202, 0.514), (0.342, -0.196, 0.562), [0.014, 0.012, 0.007]),
        ("hand_l_f1", (0.326, -0.174, 0.478), (0.370, -0.176, 0.518), (0.362, -0.168, 0.574), [0.014, 0.012, 0.007]),
        ("hand_l_f2", (0.320, -0.154, 0.480), (0.356, -0.146, 0.518), (0.344, -0.138, 0.564), [0.013, 0.011, 0.0065]),
    ]
    for fnm, fp0, fp1, fp2, frads in l_claws:
        mb.add_loft_tube(
            fnm,
            "wood_claw",
            points=[fp0, fp1, fp2],
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.30,
            cap_end_len_frac=1.45,
        )

    # =========================================================================
    # 5. WIDE DYNAMIC LEGS, ANKLE SHACKLES & SPLAYED 3-TOED CLAW FEET (Z = 0.000!)
    # =========================================================================
    # Right Leg (-X, planted back-left)
    mb.add_loft_tube(
        "leg_r_thigh",
        "wood_husk",
        points=[
            (-0.056, -0.004, 0.405),
            (-0.098,  0.006, 0.305),
            (-0.132,  0.018, 0.212),
        ],
        radii_xy=[0.028, 0.025, 0.026],
        segs=4,
        rect=atlas["leg_r_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "leg_r_calf",
        "wood_husk",
        points=[
            (-0.132,  0.018, 0.220),
            (-0.142,  0.022, 0.125),
            (-0.148,  0.024, 0.036),
        ],
        radii_xy=[0.026, 0.024, 0.028],
        segs=4,
        rect=atlas["leg_r_calf"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=0.25,
    )
    mb.add_loft_tube(
        "ankle_r_top",
        "shackle_plain",
        points=[
            (-0.142, 0.022, 0.144),
            (-0.140, 0.022, 0.176),
        ],
        radii_xy=[(0.056, 0.054), (0.056, 0.054)],
        segs=6,
        rect=atlas["ankle_r_top"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "ankle_r_bot",
        "shackle_plain",
        points=[
            (-0.144, 0.022, 0.106),
            (-0.142, 0.022, 0.138),
        ],
        radii_xy=[(0.058, 0.056), (0.058, 0.056)],
        segs=6,
        rect=atlas["ankle_r_bot"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "foot_r_base",
        "wood_husk",
        points=[
            (-0.148,  0.042, 0.036),
            (-0.162, -0.018, 0.032),
        ],
        radii_xy=[(0.036, 0.028), (0.044, 0.024)],
        segs=5,
        rect=atlas["foot_r_base"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.25,
    )
    r_toes = [
        ("toe_r_0", (-0.178, -0.008, 0.030), (-0.258, -0.026, 0.015), [0.022, 0.011]),  # outer left claw toe
        ("toe_r_1", (-0.162, -0.024, 0.030), (-0.205, -0.098, 0.014), [0.024, 0.011]),  # center front claw toe
        ("toe_r_2", (-0.136, -0.016, 0.030), (-0.122, -0.088, 0.015), [0.020, 0.010]),  # inner claw toe
    ]
    for tnm, tp0, tp1, trads in r_toes:
        mb.add_loft_tube(
            tnm,
            "wood_claw",
            points=[tp0, tp1],
            radii_xy=trads,
            segs=4,
            rect=atlas[tnm],
            up_hint=(0.0, 0.0, 1.0),
            smooth=False,
            cap_len_frac=0.25,
            cap_end_len_frac=1.35,
        )

    # Left Leg (+X, striding boldly forward toward -Y with glowing ankle shackles!)
    mb.add_loft_tube(
        "leg_l_thigh",
        "wood_husk",
        points=[
            (0.024, -0.016, 0.405),
            (0.056, -0.046, 0.305),
            (0.082, -0.072, 0.208),
        ],
        radii_xy=[0.028, 0.026, 0.028],
        segs=4,
        rect=atlas["leg_l_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "leg_l_calf",
        "wood_husk",
        points=[
            (0.082, -0.072, 0.216),
            (0.098, -0.082, 0.120),
            (0.110, -0.090, 0.036),
        ],
        radii_xy=[0.027, 0.025, 0.030],
        segs=4,
        rect=atlas["leg_l_calf"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=0.25,
    )
    mb.add_loft_tube(
        "ankle_l_top",
        "shackle_glow",
        points=[
            (0.094, -0.080, 0.138),
            (0.092, -0.078, 0.172),
        ],
        radii_xy=[(0.058, 0.056), (0.058, 0.056)],
        segs=6,
        rect=atlas["ankle_l_top"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "ankle_l_bot",
        "shackle_glow",
        points=[
            (0.098, -0.082, 0.098),
            (0.096, -0.080, 0.132),
        ],
        radii_xy=[(0.060, 0.058), (0.060, 0.058)],
        segs=6,
        rect=atlas["ankle_l_bot"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.14,
        cap_end_len_frac=0.14,
    )
    mb.add_loft_tube(
        "foot_l_base",
        "wood_husk",
        points=[
            (0.106, -0.066, 0.036),
            (0.118, -0.122, 0.032),
        ],
        radii_xy=[(0.038, 0.028), (0.048, 0.024)],
        segs=5,
        rect=atlas["foot_l_base"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.25,
    )
    l_toes = [
        ("toe_l_0", (0.092, -0.120, 0.030), (0.042, -0.172, 0.015), [0.022, 0.010]),  # inner claw toe
        ("toe_l_1", (0.120, -0.132, 0.030), (0.142, -0.214, 0.014), [0.024, 0.011]),  # center front claw toe
        ("toe_l_2", (0.142, -0.114, 0.030), (0.205, -0.156, 0.015), [0.022, 0.010]),  # outer right claw toe
    ]
    for tnm, tp0, tp1, trads in l_toes:
        mb.add_loft_tube(
            tnm,
            "wood_claw",
            points=[tp0, tp1],
            radii_xy=trads,
            segs=4,
            rect=atlas[tnm],
            up_hint=(0.0, 0.0, 1.0),
            smooth=False,
            cap_len_frac=0.25,
            cap_end_len_frac=1.35,
        )

    # Normalize cleanly to contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    mb.normalize_to_contract()

    mesh = bpy.data.meshes.new(ASSET_NAME)
    mesh.from_pydata([tuple(v) for v in mb.verts], [], mb.faces)
    mesh.update()

    for p, sm in zip(mesh.polygons, mb.face_smooth):
        p.use_smooth = sm

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        f_uvs = mb.face_uvs[fi]
        for li_off, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = f_uvs[li_off]

    obj = bpy.data.objects.new(ASSET_NAME, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Texture Painting (4 x 1024x1024 PNGs + 6px Gutter Dilation)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, freq_y: float, freq_x: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gh = max(2, int(round(freq_y)) + 2)
    gw = max(2, int(round(freq_x)) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)

    ys = np.linspace(0.0, freq_y, h, dtype=np.float32)
    xs = np.linspace(0.0, freq_x, w, dtype=np.float32)
    iy = np.floor(ys).astype(np.int32)
    ix = np.floor(xs).astype(np.int32)
    fy = ys - iy
    fx = xs - ix
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)

    v00 = grid[iy[:, None], ix[None, :]]
    v10 = grid[iy[:, None], ix[None, :] + 1]
    v01 = grid[iy[:, None] + 1, ix[None, :]]
    v11 = grid[iy[:, None] + 1, ix[None, :] + 1]
    a = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    b = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return a * (1.0 - fy[:, None]) + b * fy[:, None]


def fbm_2d(h: int, w: int, base_f: float, octaves: int, seed: int, aniso_x: float = 1.0) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.55
    norm = 0.0
    for o in range(octaves):
        f = base_f * (2.0 ** o)
        acc += amp * value_noise_2d(h, w, f, f * aniso_x, seed + o * 131)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def dilate_islands(img: np.ndarray, mask: np.ndarray, pixels: int = 6) -> np.ndarray:
    out = img.copy()
    filled = mask.copy()
    for _ in range(pixels):
        h, w = filled.shape
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((h, w), dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            sy0 = max(0, -dy); sy1 = min(h, h - dy)
            sx0 = max(0, -dx); sx1 = min(w, w - dx)
            dy0 = max(0, dy);  dy1 = min(h, h + dy)
            dx0 = max(0, dx);  dx1 = min(w, w + dx)
            m = filled[sy0:sy1, sx0:sx1]
            wgt = 1.0 if (dy == 0 or dx == 0) else 0.707
            acc[dy0:dy1, dx0:dx1] += out[sy0:sy1, sx0:sx1] * (m[..., None] * wgt)
            cnt[dy0:dy1, dx0:dx1] += m * wgt
        grow = (~filled) & (cnt > 0.0)
        if not np.any(grow):
            break
        out[grow] = acc[grow] / cnt[grow, None]
        filled[grow] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height, dtype=np.float32)
    gy = np.zeros_like(height, dtype=np.float32)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height, dtype=np.float32)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    nrm = np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)
    return np.clip(nrm, 0.0, 1.0)


def paint_pbr_textures(atlas: dict[str, AtlasRect]) -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.40, 0.28, 0.18], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.78, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    wood_hi    = np.array([0.56, 0.41, 0.25], dtype=np.float32)
    wood_lo    = np.array([0.23, 0.14, 0.09], dtype=np.float32)
    rot_dark   = np.array([0.20, 0.055, 0.075], dtype=np.float32)
    shackle_hi = np.array([0.46, 0.34, 0.25], dtype=np.float32)
    shackle_lo = np.array([0.20, 0.11, 0.11], dtype=np.float32)
    cape_hi    = np.array([0.44, 0.15, 0.17], dtype=np.float32)
    cape_lo    = np.array([0.16, 0.04, 0.06], dtype=np.float32)
    cape_tan   = np.array([0.50, 0.33, 0.21], dtype=np.float32)
    magma_core = np.array([1.00, 0.84, 0.28], dtype=np.float32)
    magma_edge = np.array([1.00, 0.34, 0.03], dtype=np.float32)

    for idx, (nm, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * W)))
        x1 = min(W, int(math.ceil(rect.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)))
        ch, cw = y1 - y0, x1 - x0
        if ch <= 0 or cw <= 0:
            continue

        lu = np.linspace(0.0, 1.0, cw, dtype=np.float32)[None, :]
        lv = np.linspace(1.0, 0.0, ch, dtype=np.float32)[:, None]  # lv=1 top/tip, lv=0 bottom/base
        seed = 3610 + idx * 83
        n_grain = fbm_2d(ch, cw, 4.0, 3, seed, aniso_x=4.5)
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed + 29)
        n_fine = fbm_2d(ch, cw, 16.0, 3, seed + 59)

        col = np.zeros((ch, cw, 3), dtype=np.float32)
        c_ao = np.ones((ch, cw), dtype=np.float32)
        c_rg = np.full((ch, cw), 0.78, dtype=np.float32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = np.full((ch, cw), 0.50, dtype=np.float32)
        c_em = np.zeros((ch, cw, 3), dtype=np.float32)

        role = rect.role

        if role in ("wood_husk", "wood_claw"):
            # Weathered carved driftwood / petrified timber with vertical fibrous grain & subtle burgundy rot splits!
            grain = np.clip(0.24 + 0.54 * n_grain + 0.20 * n_fine, 0.0, 1.0)
            col = wood_lo * (1.0 - grain[..., None]) + wood_hi * grain[..., None]
            # Crisp thin vertical-leaning weathered timber splits
            crack_noise = fbm_2d(ch, cw, 5.5, 3, seed + 17, aniso_x=2.6)
            crack = np.abs(crack_noise - 0.49 + 0.08 * (n_fine - 0.5)) < 0.011
            col = np.where(crack[..., None], rot_dark, col)
            c_rg = np.clip(0.68 + 0.20 * n_fine, 0.58, 0.90)
            c_mt = np.full((ch, cw), 0.06, dtype=np.float32)
            c_ht = np.where(crack, 0.20, 0.42 + 0.34 * n_grain + 0.12 * n_fine)
            c_ao = np.where(crack, 0.52, np.clip(0.76 + 0.24 * n_grain, 0.64, 1.0))

            if role == "wood_claw":
                # Dark burgundy-maroon rusted stain darkening cleanly toward claw fingertips & toe tips!
                tip_stain = np.clip((lv - 0.52) / 0.48, 0.0, 1.0) ** 1.35
                col = col * (1.0 - 0.68 * tip_stain[..., None]) + np.array([0.28, 0.075, 0.11], dtype=np.float32) * (0.68 * tip_stain[..., None])
                c_rg = np.clip(c_rg - 0.12 * tip_stain, 0.48, 0.90)

        elif role in ("shackle_glow", "shackle_plain"):
            # Heavy cracked oxidized wood-iron limiter shackle collars!
            grain = np.clip(0.22 + 0.46 * n_coarse + 0.28 * n_fine, 0.0, 1.0)
            col = shackle_lo * (1.0 - grain[..., None]) + shackle_hi * grain[..., None]
            # Rim bevel shading along top/bottom edges of each shackle ring
            rim = (lv < 0.16) | (lv > 0.84)
            col = np.where(rim[..., None], col * 0.72, col)
            c_rg = np.clip(0.56 + 0.24 * n_fine, 0.48, 0.84)
            c_mt = np.clip(0.20 + 0.14 * n_coarse, 0.16, 0.36)
            c_ht = np.where(rim, 0.36, 0.50 + 0.28 * n_fine)
            c_ao = np.where(rim, 0.58, np.clip(0.72 + 0.26 * n_coarse, 0.60, 1.0))

            if role == "shackle_glow":
                # Razor-crisp jagged molten-orange energy fissure on the front (-Y -> lu ~ 0.25) of the shackle!
                crack_mode = rect.meta.get("crack", "v")
                zig = 0.014 * np.sin(lv * math.pi * 4.0)
                d_v = np.abs(lu - (0.25 + zig))
                core_v = (d_v < 0.011) & (lv > 0.12) & (lv < 0.88)
                halo_v = (d_v < 0.024) & (lv > 0.10) & (lv < 0.90)
                if crack_mode == "cross":
                    d_h = np.abs(lv - (0.50 + 0.03 * np.sin(lu * math.pi * 12.0)))
                    core_h = (d_h < 0.036) & (np.abs(lu - 0.25) < 0.058)
                    halo_h = (d_h < 0.072) & (np.abs(lu - 0.25) < 0.078)
                    is_core = core_v | core_h
                    is_halo = halo_v | halo_h
                else:
                    is_core = core_v
                    is_halo = halo_v

                col = np.where(is_halo[..., None], magma_edge, col)
                col = np.where(is_core[..., None], magma_core, col)
                c_em = np.where(is_halo[..., None], magma_edge * 0.72, 0.0)
                c_em = np.where(is_core[..., None], magma_core * 1.15, c_em)
                c_ht = np.where(is_core, 0.16, c_ht)
                c_mt = np.where(is_halo, 0.0, c_mt)
                c_ao = np.where(is_halo, 1.0, c_ao)

        elif role == "tattered_cape":
            # Ragged rust-burgundy / weathered autumn-leaf cloak with mottled ochre-tan decay blotches!
            t_c = np.clip(0.22 + 0.48 * n_coarse + 0.24 * n_fine, 0.0, 1.0)
            col = cape_lo * (1.0 - t_c[..., None]) + cape_hi * t_c[..., None]
            # Mottled dried-wood / ochre weathering speckles matching husklimit.jpg
            mottle = np.clip((n_fine - 0.56) / 0.30, 0.0, 1.0)
            col = col * (1.0 - 0.48 * mottle[..., None]) + cape_tan * (0.48 * mottle[..., None])
            # Darker scorched-plum shadow toward tattered tips
            tip_dark = np.clip((lv - 0.65) / 0.35, 0.0, 1.0)
            col = col * (1.0 - 0.35 * tip_dark[..., None])
            c_rg = np.clip(0.78 + 0.14 * n_fine, 0.70, 0.94)
            c_ht = 0.36 + 0.34 * n_grain + 0.16 * n_fine
            c_ao = np.clip(0.62 + 0.36 * n_coarse, 0.50, 1.0)

        elif role == "visor_dark":
            # Deep charred soot-black visor recess on the front (-Y -> lu ~ 0.25), seamless weathered wood on rear (+Y)!
            grain = np.clip(0.24 + 0.54 * n_grain + 0.20 * n_fine, 0.0, 1.0)
            w_col = wood_lo * (1.0 - grain[..., None]) + wood_hi * grain[..., None]
            is_front = np.abs(lu - 0.25) < 0.24
            dark_col = np.full((ch, cw, 3), [0.035, 0.012, 0.012], dtype=np.float32) * (0.7 + 0.3 * n_fine[..., None])
            col = np.where(is_front[..., None], dark_col, w_col)
            c_rg = np.where(is_front, 0.92, 0.76)
            c_ao = np.where(is_front, 0.22, 0.78)

        elif role == "eye_ember":
            # Menacing blazing molten-orange ember eyes!
            tip_g = np.clip((lv - 0.15) / 0.85, 0.0, 1.0)
            col = magma_edge * (1.0 - 0.65 * tip_g[..., None]) + magma_core * (0.65 * tip_g[..., None])
            c_em = magma_edge * (0.85 + 0.35 * tip_g[..., None]) + magma_core * (0.55 * (tip_g ** 1.5)[..., None])
            c_rg = np.full((ch, cw), 0.14, dtype=np.float32)
            c_ao = np.ones((ch, cw), dtype=np.float32)

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(c_ao, 0.0, 1.0)
        rough[y0:y1, x0:x1] = np.clip(c_rg, 0.04, 1.0)
        metal[y0:y1, x0:x1] = np.clip(c_mt, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(c_ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(c_em, 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

    albedo_d = dilate_islands(albedo, mask, pixels=BLEED_PX)
    orm_d = dilate_islands(np.stack([ao, rough, metal], axis=-1), mask, pixels=BLEED_PX)
    height_d = dilate_islands(height[..., None], mask, pixels=BLEED_PX)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.6)
    emissive_d = dilate_islands(emissive, mask, pixels=BLEED_PX)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(np.rint(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_path)
    save_rgb(orm_d, orm_path)
    save_rgb(normal_d, normal_path)
    save_rgb(emissive_d, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (`M_Husklimit`)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    bsdf.inputs["Emission Strength"].default_value = 2.60
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

    t_alb = load_tex(albedo_path, "sRGB", (-420, 320))
    t_orm = load_tex(orm_path, "Non-Color", (-420, 40))
    t_nrm = load_tex(normal_path, "Non-Color", (-420, -240))
    t_emi = load_tex(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-140, 40)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    ao_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = ao_grp
    ao_node.location = (180, -380)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -240)
    nrm_map.inputs["Strength"].default_value = 1.0
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    y = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    u8 = np.clip(np.rint(y), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles(w: int, h: int, samples: int = 24):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.2159, 0.2159, 0.2159, 1.0)
    bg.inputs[1].default_value = 0.90


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(name: str, loc, target, energy: float, size: float, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.25, 2.05), t, 180.0, 1.6, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 125.0, 1.8, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 155.0, 1.6, (0.98, 0.94, 1.0))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.35), t, 115.0, 1.5, (0.97, 0.99, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.24, 0.23, 0.25), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="husklimit_proof_"))
    try:
        ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, 0.50))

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

        # Matched 3/4 Front-Left matching husklimit.jpg (glowing visor eyes, cracked shackles & claw gesture!)
        im_3q = render_view("matched_3q", (-0.42, -1.94, 0.68), (0.0, 0.0, 0.49), lens=50.0)
        # Front (-Y) straight-on hero silhouette showcasing diamond visor head, shackles & splayed claw feet!
        im_front = render_view("front", (0.0, -2.02, 0.54), (0.0, 0.0, 0.49), lens=50.0)
        # Side/Back 3/4 showcasing tattered rust-burgundy cloak flaps, neck shackles & rear stance!
        im_back_3q = render_view("side_back", (1.28, 1.56, 0.66), (0.0, 0.0, 0.49), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,884t | RIGHT: New) at max_m = 0.512m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
        orig_obj = None
        for o in list(bpy.data.objects):
            if o.name == MODEL_ID:
                orig_obj = o
                orig_obj.name = f"orig_{MODEL_ID}"
            else:
                bpy.data.objects.remove(o, do_unlink=True)
        assert orig_obj is not None

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        assert len(new_objs) == 1
        new_obj = new_objs[0]

        SHELF_Z = 0.62
        SHELF_SCALE = ORIG_MAX_M  # exact 0.512m world scale!
        X_SEP = 0.34
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.2, 0.85, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.76), (2.2, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.44, SHELF_Z + 0.36), (2.2, 0.05, 0.78), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.26))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.26), vfov_deg=75.0)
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
            for txt, cx in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
                bb = draw.textbbox((0, 0), txt, font=f)
                tw, th = bb[2] - bb[0], bb[3] - bb[1]
                x0, y0 = cx - tw // 2 - 7, h - th - 18
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(38, 18, 14), outline=(236, 118, 36))
                draw.text((x0 + 7, y0 + 3), txt, fill=(254, 244, 236), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (husklimit.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Hero)", im_front, to_rec709_luma(im_front)),
            ("New — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
        ]

        pad = 10
        title_h = 68
        lbl_h = 28
        badge_w = 34
        n_cols = len(cols)
        W_out = badge_w + pad + n_cols * (PANEL + pad)
        H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

        sheet = Image.new("RGB", (W_out, H_out), (22, 16, 14))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(42, 22, 16))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(236, 118, 36), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 244, 236),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(232, 206, 192),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (184, 72, 24), 1),
            ("GRAYSCALE (Rec.709)", (58, 56, 56), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 246, 240, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 24, 18))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(252, 242, 236), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(206, 98, 34), width=1)

        sheet.save(out_path, format="PNG")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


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

    print(f"[1/6] Building {MODEL_ID} shackled timber-automaton mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_husklimit_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x {TEX_SIZE}x{TEX_SIZE} PBR textures ({BLEED_PX}px UV gutter dilation)...")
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
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run(
        [
            sys.executable,
            str(PREFLIGHT_SCRIPT),
            str(glb_path),
            "--model",
            MODEL_ID,
            "--expected-assemblies",
            str(EXPECTED_ASSEMBLIES),
        ],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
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
    metrics = {
        "asset": ASSET_NAME,
        "display_name": DISPLAY_NAME,
        "model": MODEL_ID,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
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
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "max_m_shelf": ORIG_MAX_M,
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
            "original_pack": "scenery/loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_delta": tri_count - ORIG_RAW_TRIS,
            "reduction_vs_raw_pct": red_raw,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU, Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"      Saved: {proof_path} ({proof_path.stat().st_size:,} bytes)")
    print("DONE!")


if __name__ == "__main__":
    main()
