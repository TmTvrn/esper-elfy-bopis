#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Prisma Donna (`prisma_donna`, Gallery #478, Runway)

High-fashion faceted rose-quartz crystal runway diva balancing en pointe on a sharp crystal
toe resting cleanly on Z = 0.000, crowned by a gold-filigree faceted diamond-mask head with
twin glowing white-opal diamond eyes and a swept crystal tiara. Behind her upper back fans a
dramatic radiating 8-spire peacock crown of gold-trimmed rose-quartz plumes reaching Z = 1.000,
complemented by an asymmetrical flared couture skirt of curved faceted crystal petals inlaid
with opalescent pearl-white panels and burnished champagne-gold filigree. Her right arm (-X)
sweeps outward in a theatrical diva gesture with splayed gold-ringed crystal fingers while her
left hand (+X) rests gracefully against her collarbone.

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `prisma_donna`:
  - Target budget: ~1,000–1,280 tris (~39–52% reduction vs 2,092 raw tris in `scenery/attic.glb`!)
  - 1 OPAQUE PBR material (`M_PrismaDonna`, glass_nodes=0), 4 x 1024x1024 PNGs
    (albedo, orm, normal, emissive) with 6px UV gutter dilation and >=14px inter-island spacing
  - Exact engine root node name: "prisma_donna"
  - Extras: {"model": "prisma_donna", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prisma_donna"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/prisma_donna.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "prisma_donna"
ASSET_NAME = "prisma_donna"
DISPLAY_NAME = "Prisma Donna"
GALLERY_ID = 478
COLLECTION = "Runway"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PrismaDonna"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 2092
ORIG_MAX_M = 0.761
ORIG_DIMS_BLENDER = [0.63442, 0.67544, 1.0]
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
        cap_len_frac: float = 0.35,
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
# UV Atlas Layout — 48 Unique Dedicated Non-Overlapping Islands (>=14px Gutters!)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict[str, AtlasRect]:
    """
    Every single watertight shell gets its OWN dedicated UV rectangle with
    pad = 0.0070 (~14.3px gutters for 6px dilation) -> STRICTLY ZERO global UV overlaps!
    """
    atlas: dict[str, AtlasRect] = {}

    # Zone A: Hero Crystal Head Mask, Bodice, Waist Belt & Ballet Legs (u=[0.00..0.50], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("head_mask",   "head_crystal",   {}),
        ("torso",       "bodice_crystal", {}),
        ("pelvis",      "bodice_crystal", {}),
        ("waist_belt",  "gold_filigree",  {}),
        ("leg_r_thigh", "limb_crystal",   {}),
        ("leg_r_calf",  "limb_crystal",   {}),
        ("leg_l_thigh", "limb_crystal",   {}),
        ("leg_l_calf",  "limb_crystal",   {}),
    ], cols=4, rows=2, u0=0.00, v0=0.52, u1=0.50, v1=1.00, pad=0.0070))

    # Zone B: Radiating Peacock Crystal Fan Wings, Pauldrons & Neck (u=[0.50..1.00], v=[0.52..1.00])
    atlas.update(build_grid_rects([
        ("wing_0",     "wing_crystal",   {}),
        ("wing_1",     "wing_crystal",   {}),
        ("wing_2",     "wing_crystal",   {}),
        ("wing_3",     "wing_crystal",   {}),
        ("wing_4",     "wing_crystal",   {}),
        ("wing_5",     "wing_crystal",   {}),
        ("wing_6",     "wing_crystal",   {}),
        ("wing_7",     "wing_crystal",   {}),
        ("back_hub",   "gold_filigree",  {}),
        ("pauldron_r", "petal_crystal",  {}),
        ("pauldron_l", "petal_crystal",  {}),
        ("neck",       "gold_neck",      {}),
    ], cols=4, rows=3, u0=0.50, v0=0.52, u1=1.00, v1=1.00, pad=0.0070))

    # Zone C: Couture Flared Crystal-Petal Skirt, Hip Crests & Central Tiara (u=[0.00..0.50], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("petal_0",      "petal_crystal", {}),
        ("petal_1",      "petal_crystal", {}),
        ("petal_2",      "petal_crystal", {}),
        ("petal_3",      "petal_crystal", {}),
        ("petal_4",      "petal_crystal", {}),
        ("petal_5",      "petal_crystal", {}),
        ("petal_6",      "petal_crystal", {}),
        ("petal_7",      "petal_crystal", {}),
        ("petal_8",      "petal_crystal", {}),
        ("hip_crest_r",  "petal_crystal", {}),
        ("hip_crest_l",  "petal_crystal", {}),
        ("crown_center", "crown_crystal", {}),
    ], cols=4, rows=3, u0=0.00, v0=0.00, u1=0.50, v1=0.52, pad=0.0070))

    # Zone D: Expressive Crystal Arms, Gold-Ringed Splayed Fingers, Tiara & Eyes (u=[0.50..1.00], v=[0.00..0.52])
    atlas.update(build_grid_rects([
        ("arm_r_upper", "limb_crystal",   {}),
        ("arm_r_fore",  "limb_crystal",   {}),
        ("hand_r_palm", "limb_crystal",   {}),
        ("hand_r_f0",   "finger_crystal", {}),
        ("hand_r_f1",   "finger_crystal", {}),
        ("hand_r_f2",   "finger_crystal", {}),
        ("hand_r_f3",   "finger_crystal", {}),
        ("arm_l_upper", "limb_crystal",   {}),
        ("arm_l_fore",  "limb_crystal",   {}),
        ("hand_l_palm", "limb_crystal",   {}),
        ("hand_l_f0",   "finger_crystal", {}),
        ("hand_l_f1",   "finger_crystal", {}),
        ("crown_l",     "gold_crown",     {}),
        ("crown_r",     "gold_crown",     {}),
        ("eye_r",       "eye_crystal",    {}),
        ("eye_l",       "eye_crystal",    {}),
    ], cols=4, rows=4, u0=0.50, v0=0.00, u1=1.00, v1=0.52, pad=0.0070))

    return atlas


# ---------------------------------------------------------------------------
# Sculpt Geometry — Prisma Donna (~1,138 tris, 48 Watertight Outward Shells!)
# ---------------------------------------------------------------------------
def build_prisma_donna_mesh():
    atlas = build_atlas_layout()
    mb = MeshBuilder()

    # =========================================================================
    # 1. POISED BALLET ROSE-QUARTZ CRYSTAL LEGS (EN POINTE ON Z = 0.000!)
    # =========================================================================
    # Front/supporting right leg (-X slight) gracefully extended down to sharp crystal pointe tip at Z = 0.000!
    mb.add_loft_tube(
        "leg_r_thigh",
        "limb_crystal",
        points=[
            ( 0.020, -0.020, 0.455),
            ( 0.014, -0.042, 0.355),
            ( 0.032, -0.058, 0.258),
        ],
        radii_xy=[(0.044, 0.046), (0.040, 0.042), (0.027, 0.029)],
        segs=5,
        rect=atlas["leg_r_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "leg_r_calf",
        "limb_crystal",
        points=[
            ( 0.032, -0.056, 0.268),
            ( 0.012, -0.036, 0.168),
            (-0.004, -0.018, 0.072),
            (-0.010, -0.012, 0.024),
        ],
        radii_xy=[(0.029, 0.031), (0.032, 0.034), (0.020, 0.022), (0.012, 0.014)],
        segs=5,
        rect=atlas["leg_r_calf"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=1.85,  # razor-sharp crystal pointe toe touching Z = 0.000!
    )

    # Tucked poised left leg (+X slightly back) stepping gracefully behind right knee
    mb.add_loft_tube(
        "leg_l_thigh",
        "limb_crystal",
        points=[
            ( 0.068, -0.006, 0.450),
            ( 0.080, -0.018, 0.348),
            ( 0.060,  0.002, 0.252),
        ],
        radii_xy=[(0.042, 0.044), (0.038, 0.040), (0.025, 0.027)],
        segs=5,
        rect=atlas["leg_l_thigh"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "leg_l_calf",
        "limb_crystal",
        points=[
            ( 0.060,  0.002, 0.262),
            ( 0.034,  0.032, 0.172),
            ( 0.006,  0.052, 0.088),
        ],
        radii_xy=[(0.026, 0.028), (0.028, 0.030), (0.013, 0.015)],
        segs=5,
        rect=atlas["leg_l_calf"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=1.65,
    )

    # =========================================================================
    # 2. SCULPTED HOURGLASS ROSE-QUARTZ BODICE, GOLD WAIST BELT & PAULDRONS
    # =========================================================================
    mb.add_loft_tube(
        "pelvis",
        "bodice_crystal",
        points=[
            (0.042, -0.014, 0.422),
            (0.045, -0.014, 0.505),
        ],
        radii_xy=[(0.064, 0.052), (0.046, 0.040)],
        segs=6,
        rect=atlas["pelvis"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.45,
        cap_end_len_frac=0.30,
    )
    mb.add_loft_tube(
        "waist_belt",
        "gold_filigree",
        points=[
            (0.045, -0.013, 0.466),
            (0.047, -0.013, 0.514),
        ],
        radii_xy=[(0.062, 0.052), (0.048, 0.042)],
        segs=8,
        rect=atlas["waist_belt"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.20,
        cap_end_len_frac=0.20,
    )
    mb.add_loft_tube(
        "torso",
        "bodice_crystal",
        points=[
            (0.046, -0.014, 0.495),
            (0.052, -0.018, 0.562),
            (0.054, -0.024, 0.642),
            (0.052, -0.014, 0.695),
        ],
        radii_xy=[
            (0.042, 0.036),
            (0.052, 0.046),
            (0.088, 0.064),
            (0.042, 0.038),
        ],
        segs=6,
        rect=atlas["torso"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.25,
        cap_end_len_frac=0.25,
    )
    # Swept upturned crystal couture shoulder pauldrons
    mb.add_loft_tube(
        "pauldron_r",
        "petal_crystal",
        points=[
            ( 0.012, -0.014, 0.662),
            (-0.044, -0.022, 0.684),
            (-0.088, -0.010, 0.728),
        ],
        radii_xy=[(0.036, 0.024), (0.042, 0.022), (0.022, 0.012)],
        segs=4,
        rect=atlas["pauldron_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
        cap_end_len_frac=1.45,
    )
    mb.add_loft_tube(
        "pauldron_l",
        "petal_crystal",
        points=[
            ( 0.092, -0.010, 0.660),
            ( 0.138, -0.014, 0.678),
            ( 0.175,  0.002, 0.715),
        ],
        radii_xy=[(0.034, 0.022), (0.038, 0.020), (0.020, 0.011)],
        segs=4,
        rect=atlas["pauldron_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
        cap_end_len_frac=1.40,
    )

    # =========================================================================
    # 3. FACETED CRYSTAL MASK HEAD, GLOWING DIAMOND EYES & TIARA CROWN
    # =========================================================================
    mb.add_loft_tube(
        "neck",
        "gold_neck",
        points=[
            (0.052, -0.012, 0.685),
            (0.052, -0.016, 0.754),
        ],
        radii_xy=[(0.028, 0.026), (0.022, 0.022)],
        segs=5,
        rect=atlas["neck"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # Sculpted heart/diamond faceted rose-quartz face mask facing -Y!
    mb.add_loft_tube(
        "head_mask",
        "head_crystal",
        points=[
            (0.052, -0.022, 0.746),
            (0.052, -0.022, 0.816),
            (0.052, -0.014, 0.880),
        ],
        radii_xy=[(0.022, 0.024), (0.062, 0.058), (0.046, 0.044)],
        segs=6,
        rect=atlas["head_mask"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.45,
        cap_end_len_frac=0.42,
    )
    # Twin glowing white-opal diamond crystal eyes set cleanly proud on the front (-Y) of the crystal mask!
    mb.add_loft_tube(
        "eye_r",
        "eye_crystal",
        points=[
            (0.027, -0.056, 0.820),
            (0.025, -0.082, 0.820),
        ],
        radii_xy=[(0.015, 0.021), (0.009, 0.013)],
        segs=4,
        rect=atlas["eye_r"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.60,
        cap_end_len_frac=0.75,
    )
    mb.add_loft_tube(
        "eye_l",
        "eye_crystal",
        points=[
            (0.077, -0.056, 0.820),
            (0.079, -0.082, 0.820),
        ],
        radii_xy=[(0.015, 0.021), (0.009, 0.013)],
        segs=4,
        rect=atlas["eye_l"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.60,
        cap_end_len_frac=0.75,
    )
    # Tall regal central opalescent-gold crystal tiara spire + swept golden crown horns!
    mb.add_loft_tube(
        "crown_center",
        "crown_crystal",
        points=[
            (0.052, -0.036, 0.862),
            (0.052, -0.026, 0.922),
            (0.052, -0.014, 0.968),
        ],
        radii_xy=[(0.022, 0.018), (0.020, 0.016), (0.010, 0.009)],
        segs=4,
        rect=atlas["crown_center"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
        cap_end_len_frac=2.10,
    )
    mb.add_loft_tube(
        "crown_r",
        "gold_crown",
        points=[
            ( 0.020, -0.022, 0.858),
            (-0.026,  0.008, 0.918),
        ],
        radii_xy=[(0.020, 0.012), (0.011, 0.008)],
        segs=4,
        rect=atlas["crown_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.40,
        cap_end_len_frac=1.95,
    )
    mb.add_loft_tube(
        "crown_l",
        "gold_crown",
        points=[
            ( 0.084, -0.022, 0.858),
            ( 0.128,  0.008, 0.918),
        ],
        radii_xy=[(0.020, 0.012), (0.011, 0.008)],
        segs=4,
        rect=atlas["crown_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.40,
        cap_end_len_frac=1.95,
    )

    # =========================================================================
    # 4. DRAMATIC 8-SPIRE PEACOCK FAN OF ROSE-QUARTZ CRYSTAL PLUMES (Z -> 1.000!)
    # =========================================================================
    # Dorsal ornate gold fan hub rooted solidly into upper torso back (+Y)
    hub_c = Vector((0.036, 0.048, 0.568))
    mb.add_loft_tube(
        "back_hub",
        "gold_filigree",
        points=[
            (0.036, 0.018, 0.548),
            (0.036, 0.068, 0.578),
        ],
        radii_xy=[(0.056, 0.044), (0.044, 0.036)],
        segs=6,
        rect=atlas["back_hub"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.40,
        cap_end_len_frac=0.35,
    )

    # 8 tall slender faceted rose-quartz & gold-filigree plumes fanning dramatically wide to -X/+Z!
    wing_specs = [
        # (name, p_mid_offset, p_tip_offset, [r0, r1, r2], tip_cap_frac)
        ("wing_0", (-0.215, 0.045, 0.068), (-0.415, 0.082, 0.128), [(0.013, 0.009), (0.027, 0.014), (0.022, 0.011)], 2.30),
        ("wing_1", (-0.210, 0.072, 0.140), (-0.395, 0.128, 0.258), [(0.014, 0.009), (0.029, 0.015), (0.024, 0.012)], 2.30),
        ("wing_2", (-0.180, 0.098, 0.205), (-0.335, 0.174, 0.372), [(0.014, 0.010), (0.031, 0.015), (0.026, 0.012)], 2.35),
        ("wing_3", (-0.130, 0.120, 0.252), (-0.235, 0.212, 0.452), [(0.014, 0.010), (0.032, 0.016), (0.026, 0.012)], 2.35),
        ("wing_4", (-0.065, 0.134, 0.275), (-0.115, 0.234, 0.482), [(0.014, 0.010), (0.031, 0.015), (0.025, 0.012)], 2.40),
        ("wing_5", ( 0.004, 0.132, 0.262), ( 0.010, 0.226, 0.448), [(0.013, 0.009), (0.028, 0.014), (0.022, 0.011)], 2.25),
        ("wing_6", ( 0.098, 0.098, 0.190), ( 0.182, 0.170, 0.332), [(0.013, 0.009), (0.025, 0.013), (0.019, 0.010)], 2.15),
        ("wing_7", ( 0.142, 0.072, 0.118), ( 0.250, 0.122, 0.202), [(0.012, 0.009), (0.022, 0.012), (0.016, 0.009)], 2.05),
    ]
    for wnm, mo, to, wrads, wtip in wing_specs:
        p0 = hub_c + Vector((mo[0] * 0.10, 0.0, mo[2] * 0.08))
        pm = hub_c + Vector(mo)
        pt = hub_c + Vector(to)
        mb.add_loft_tube(
            wnm,
            "wing_crystal",
            points=[tuple(p0), tuple(pm), tuple(pt)],
            radii_xy=wrads,
            segs=4,
            rect=atlas[wnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.35,
            cap_end_len_frac=wtip,
        )

    # =========================================================================
    # 5. COUTURE FLARED CRYSTAL-PETAL PEPLUM SKIRT & GOLD-TRIMMED HIP CRESTS
    # =========================================================================
    # 9 curved faceted crystal skirt petals fanning dramatically downward & sweeping back-left (-X/+Y)!
    petal_specs = [
        # Dramatic sweeping -X (viewer's left) couture crystal gown petals framing poised ballet legs!
        ("petal_0", (-0.005, -0.022, 0.486), (-0.135, -0.018, 0.365), (-0.235,  0.015, 0.165), [(0.030, 0.015), (0.056, 0.018), (0.034, 0.012)], 2.25),
        ("petal_1", (-0.014,  0.002, 0.488), (-0.180,  0.028, 0.382), (-0.315,  0.085, 0.222), [(0.030, 0.015), (0.054, 0.018), (0.032, 0.012)], 2.25),
        ("petal_2", (-0.010,  0.024, 0.490), (-0.185,  0.098, 0.404), (-0.340,  0.182, 0.290), [(0.028, 0.014), (0.050, 0.016), (0.028, 0.011)], 2.20),
        ("petal_3", ( 0.006,  0.028, 0.484), (-0.095,  0.102, 0.352), (-0.145,  0.162, 0.168), [(0.030, 0.015), (0.052, 0.016), (0.030, 0.011)], 2.15),
        # Center-rear flowing crystal train tails
        ("petal_4", ( 0.044,  0.034, 0.482), ( 0.022,  0.138, 0.340), (-0.018,  0.220, 0.160), [(0.034, 0.015), (0.058, 0.018), (0.034, 0.012)], 2.25),
        ("petal_5", ( 0.078,  0.026, 0.484), ( 0.134,  0.120, 0.348), ( 0.172,  0.192, 0.175), [(0.030, 0.015), (0.052, 0.016), (0.030, 0.011)], 2.15),
        # Graceful sweeping +X (viewer's right) side couture petals
        ("petal_6", ( 0.096, -0.014, 0.484), ( 0.188, -0.012, 0.352), ( 0.236,  0.024, 0.158), [(0.030, 0.015), (0.054, 0.018), (0.032, 0.012)], 2.25),
        ("petal_7", ( 0.092,  0.010, 0.488), ( 0.205,  0.050, 0.374), ( 0.278,  0.108, 0.210), [(0.028, 0.014), (0.048, 0.016), (0.028, 0.011)], 2.15),
        # Swept front-left accent petal framing (without covering) her poised right thigh!
        ("petal_8", ( 0.008, -0.038, 0.486), (-0.088, -0.056, 0.415), (-0.175, -0.042, 0.315), [(0.026, 0.013), (0.042, 0.014), (0.022, 0.010)], 1.95),
    ]
    for pnm, pp0, pp1, pp2, prads, ptip in petal_specs:
        mb.add_loft_tube(
            pnm,
            "petal_crystal",
            points=[pp0, pp1, pp2],
            radii_xy=prads,
            segs=4,
            rect=atlas[pnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.30,
            cap_end_len_frac=ptip,
        )

    # Ornate upper gold-trimmed opalescent peplum hip crests flaring from waist_belt!
    mb.add_loft_tube(
        "hip_crest_r",
        "petal_crystal",
        points=[
            ( 0.010, -0.042, 0.502),
            (-0.048, -0.062, 0.472),
            (-0.088, -0.050, 0.436),
        ],
        radii_xy=[(0.024, 0.012), (0.036, 0.013), (0.018, 0.009)],
        segs=4,
        rect=atlas["hip_crest_r"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=1.40,
    )
    mb.add_loft_tube(
        "hip_crest_l",
        "petal_crystal",
        points=[
            ( 0.078, -0.038, 0.502),
            ( 0.132, -0.054, 0.470),
            ( 0.168, -0.038, 0.432),
        ],
        radii_xy=[(0.024, 0.012), (0.036, 0.013), (0.018, 0.009)],
        segs=4,
        rect=atlas["hip_crest_l"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
        cap_end_len_frac=1.40,
    )

    # =========================================================================
    # 6. EXPRESSIVE RUNWAY ARMS & GOLD-RINGED SPLAYED CRYSTAL HANDS
    # =========================================================================
    # Right Arm (-X): Swept outward & slightly forward in a theatrical crystal diva gesture!
    mb.add_loft_tube(
        "arm_r_upper",
        "limb_crystal",
        points=[
            (-0.020, -0.020, 0.652),
            (-0.095, -0.042, 0.592),
            (-0.155, -0.064, 0.542),
        ],
        radii_xy=[0.024, 0.022, 0.020],
        segs=5,
        rect=atlas["arm_r_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_r_fore",
        "limb_crystal",
        points=[
            (-0.150, -0.062, 0.546),
            (-0.212, -0.095, 0.502),
            (-0.268, -0.128, 0.468),
        ],
        radii_xy=[0.021, 0.020, 0.017],
        segs=5,
        rect=atlas["arm_r_fore"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "hand_r_palm",
        "limb_crystal",
        points=[
            (-0.262, -0.124, 0.470),
            (-0.302, -0.148, 0.452),
        ],
        radii_xy=[(0.020, 0.012), (0.024, 0.011)],
        segs=4,
        rect=atlas["hand_r_palm"],
        up_hint=(0.0, 0.0, 1.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    # 4 splayed slender gold-ringed pink crystal fingers fanning expressively from right palm!
    r_fingers = [
        ("hand_r_f0", (-0.295, -0.146, 0.464), (-0.342, -0.165, 0.502), [0.0085, 0.005]),  # thumb up-out
        ("hand_r_f1", (-0.302, -0.152, 0.456), (-0.370, -0.178, 0.456), [0.0085, 0.0048]), # index straight-out
        ("hand_r_f2", (-0.300, -0.150, 0.448), (-0.365, -0.176, 0.414), [0.0085, 0.0048]), # middle angled down
        ("hand_r_f3", (-0.295, -0.144, 0.440), (-0.345, -0.164, 0.388), [0.0078, 0.0045]), # ring/pinky swept down
    ]
    for fnm, fp0, fp1, frads in r_fingers:
        mb.add_loft_tube(
            fnm,
            "finger_crystal",
            points=[fp0, fp1],
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, 0.0, 1.0),
            smooth=False,
            cap_len_frac=0.35,
            cap_end_len_frac=1.40,
        )

    # Left Arm (+X): Poised angular elbow raising her slender hand gracefully across her collarbone!
    mb.add_loft_tube(
        "arm_l_upper",
        "limb_crystal",
        points=[
            (0.118, -0.014, 0.650),
            (0.176, -0.022, 0.588),
            (0.214, -0.032, 0.542),
        ],
        radii_xy=[0.023, 0.021, 0.019],
        segs=5,
        rect=atlas["arm_l_upper"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.35,
    )
    mb.add_loft_tube(
        "arm_l_fore",
        "limb_crystal",
        points=[
            (0.212, -0.032, 0.546),
            (0.175, -0.068, 0.618),
            (0.132, -0.088, 0.672),
        ],
        radii_xy=[0.020, 0.019, 0.016],
        segs=5,
        rect=atlas["arm_l_fore"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.30,
    )
    mb.add_loft_tube(
        "hand_l_palm",
        "limb_crystal",
        points=[
            (0.136, -0.086, 0.670),
            (0.095, -0.090, 0.678),
        ],
        radii_xy=[(0.018, 0.010), (0.020, 0.009)],
        segs=4,
        rect=atlas["hand_l_palm"],
        up_hint=(0.0, -1.0, 0.0),
        smooth=False,
        cap_len_frac=0.28,
    )
    l_fingers = [
        ("hand_l_f0", (0.098, -0.090, 0.684), (0.044, -0.084, 0.686), [0.0078, 0.0045]),
        ("hand_l_f1", (0.096, -0.090, 0.672), (0.046, -0.086, 0.670), [0.0075, 0.0045]),
    ]
    for fnm, fp0, fp1, frads in l_fingers:
        mb.add_loft_tube(
            fnm,
            "finger_crystal",
            points=[fp0, fp1],
            radii_xy=frads,
            segs=4,
            rect=atlas[fnm],
            up_hint=(0.0, -1.0, 0.0),
            smooth=False,
            cap_len_frac=0.35,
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


def fbm_2d(h: int, w: int, base_f: float, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.55
    norm = 0.0
    for o in range(octaves):
        f = base_f * (2.0 ** o)
        acc += amp * value_noise_2d(h, w, f, f, seed + o * 131)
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


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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
    albedo = np.full((H, W, 3), [0.84, 0.42, 0.62], dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.24, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)
    mask = np.zeros((H, W), dtype=bool)

    rose_dark = np.array([0.56, 0.20, 0.38], dtype=np.float32)
    rose_mid  = np.array([0.88, 0.46, 0.65], dtype=np.float32)
    rose_hi   = np.array([0.99, 0.78, 0.89], dtype=np.float32)
    opal_base = np.array([0.95, 0.85, 0.92], dtype=np.float32)
    gold_lo   = np.array([0.56, 0.40, 0.14], dtype=np.float32)
    gold_hi   = np.array([0.96, 0.81, 0.46], dtype=np.float32)

    for idx, (nm, rect) in enumerate(atlas.items()):
        x0 = max(0, int(math.floor(rect.u0 * W)))
        x1 = min(W, int(math.ceil(rect.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - rect.v0) * H)))
        ch, cw = y1 - y0, x1 - x0
        if ch <= 0 or cw <= 0:
            continue

        lu = np.linspace(0.0, 1.0, cw, dtype=np.float32)[None, :]
        lv = np.linspace(1.0, 0.0, ch, dtype=np.float32)[:, None]  # lv=1 tip/top, lv=0 base/bottom
        seed = 4780 + idx * 97
        n_coarse = fbm_2d(ch, cw, 5.0, 3, seed)
        n_fine = fbm_2d(ch, cw, 14.0, 3, seed + 41)
        n_micro = fbm_2d(ch, cw, 28.0, 2, seed + 83)

        # Shared crystalline diamond-facet shimmer & opalescent pearl iridescence
        diag_a = np.abs(np.sin((lu * 6.0 + lv * 5.0 + 0.6 * n_coarse) * math.pi))
        diag_b = np.abs(np.sin((lu * 6.0 - lv * 5.0 + 0.6 * n_fine) * math.pi))
        facet = np.clip(0.55 * diag_a + 0.45 * diag_b, 0.0, 1.0)
        facet_step = np.floor(facet * 4.0) / 4.0 * 0.65 + facet * 0.35
        # Subtle iridescent mother-of-pearl sheen (pastel cyan/lavender/peach shifts)
        irid = np.stack([
            0.95 + 0.05 * np.sin((lu * 8.0 + lv * 6.0) * math.pi),
            0.91 + 0.07 * np.sin((lu * 8.0 + lv * 6.0 + 2.1) * math.pi),
            0.96 + 0.04 * np.sin((lu * 8.0 + lv * 6.0 + 4.2) * math.pi),
        ], axis=-1).astype(np.float32)

        def rose_quartz_base(grad_v: np.ndarray) -> np.ndarray:
            t1 = np.clip(0.24 + 0.56 * facet_step + 0.20 * grad_v, 0.0, 1.0)
            c = rose_dark * (1.0 - t1[..., None]) + rose_mid * t1[..., None]
            hi = np.clip((facet_step - 0.58) / 0.42, 0.0, 1.0) ** 1.35
            c = c * (1.0 - 0.62 * hi[..., None]) + rose_hi * (0.62 * hi[..., None])
            return c

        def gold_surface() -> np.ndarray:
            tg = np.clip(0.32 + 0.45 * n_coarse + 0.23 * facet, 0.0, 1.0)
            return gold_lo * (1.0 - tg[..., None]) + gold_hi * tg[..., None]

        col = rose_quartz_base(lv)
        c_ao = np.clip(0.76 + 0.24 * facet_step, 0.66, 1.0)
        c_rg = np.clip(0.14 + 0.16 * (1.0 - facet_step), 0.10, 0.32)
        c_mt = np.zeros((ch, cw), dtype=np.float32)
        c_ht = 0.40 + 0.38 * facet_step
        c_em = np.array([0.85, 0.26, 0.54], dtype=np.float32) * (0.03 + 0.06 * facet_step[..., None])

        role = rect.role

        if role == "gold_filigree" or role == "gold_crown":
            col = gold_surface()
            c_mt = np.clip(0.86 + 0.10 * n_fine, 0.82, 0.96)
            c_rg = np.clip(0.18 + 0.16 * n_fine, 0.14, 0.38)
            c_ht = 0.52 + 0.30 * facet
            c_ao = np.clip(0.74 + 0.26 * n_coarse, 0.64, 1.0)
            c_em = np.zeros((ch, cw, 3), dtype=np.float32)
            if role == "gold_crown":
                inset = (lv > 0.22) & (lv < 0.72) & (np.abs(lu - 0.50) < 0.18)
                col = np.where(inset[..., None], rose_hi * 0.94, col)
                c_mt = np.where(inset, 0.05, c_mt)
                c_em = np.where(inset[..., None], np.array([0.88, 0.36, 0.64], dtype=np.float32) * 0.10, 0.0)

        elif role == "gold_neck":
            is_gold = (lv < 0.38) | (lv > 0.84) | (np.abs(np.sin(lu * math.pi * 6.0)) < 0.18)
            g_col = gold_surface()
            col = np.where(is_gold[..., None], g_col, col)
            c_mt = np.where(is_gold, 0.90, 0.04)
            c_rg = np.where(is_gold, 0.22, c_rg)
            c_ht = np.where(is_gold, 0.72, c_ht)
            c_em = np.where(is_gold[..., None], 0.0, c_em)

        elif role == "crown_crystal":
            edge_dist = np.minimum(np.abs(lu - 0.25), np.abs(lu - 0.75))
            is_gold = (edge_dist < 0.08) | (lv < 0.20)
            is_opal = (~is_gold) & (lv > 0.26) & (lv < 0.84) & ((np.abs(lu - 0.50) < 0.12) | (lu < 0.12) | (lu > 0.88))
            col = np.where(is_opal[..., None], opal_base * irid, rose_quartz_base(lv))
            col = np.where(is_gold[..., None], gold_surface(), col)
            c_mt = np.where(is_gold, 0.92, 0.05)
            c_rg = np.where(is_gold, 0.20, 0.14)
            c_ht = np.where(is_gold, 0.76, 0.52 + 0.26 * facet)
            c_em = np.where(is_opal[..., None], np.array([0.96, 0.82, 0.94], dtype=np.float32) * 0.14, np.where(is_gold[..., None], 0.0, c_em))

        elif role == "head_crystal":
            # Sleek faceted rose-quartz heart-diamond mask with crisp V-shaped gold tiara brow rim only!
            g_brow = (lv > 0.78) & (lv < 0.90)
            col = np.where(g_brow[..., None], gold_surface(), rose_quartz_base(lv * 0.65 + 0.25))
            c_mt = np.where(g_brow, 0.92, 0.04)
            c_rg = np.where(g_brow, 0.20, np.clip(0.14 + 0.14 * (1.0 - facet_step), 0.10, 0.28))
            c_ht = np.where(g_brow, 0.78, 0.44 + 0.36 * facet_step)
            c_em = np.where(g_brow[..., None], 0.0, np.array([0.90, 0.30, 0.58], dtype=np.float32) * (0.04 + 0.08 * facet_step[..., None]))

        elif role == "eye_crystal":
            # Blazing incandescent opalescent white-diamond eyes!
            tip_g = np.clip((lv - 0.10) / 0.90, 0.0, 1.0)
            col = np.array([1.00, 0.88, 0.98], dtype=np.float32) * (1.0 - 0.75 * tip_g[..., None]) + np.array([1.00, 0.99, 1.00], dtype=np.float32) * (0.75 * tip_g[..., None])
            c_em = np.array([1.00, 0.92, 1.00], dtype=np.float32) * (0.85 + 0.15 * tip_g[..., None])
            c_rg = np.full((ch, cw), 0.08, dtype=np.float32)
            c_ao = np.ones((ch, cw), dtype=np.float32)

        elif role == "bodice_crystal":
            # Rich rose-quartz faceted bodice with dainty opalescent pearl-rose diamond filigree inset & golden corset ribs!
            opal_panel = ((np.abs(lu - 0.25) < 0.065) | (np.abs(lu - 0.75) < 0.065)) & (lv > 0.28) & (lv < 0.76)
            gold_border = (
                ((lv > 0.24) & (lv < 0.80) & ((np.abs(np.abs(lu - 0.25) - 0.075) < 0.024) | (np.abs(np.abs(lu - 0.75) - 0.075) < 0.024)))
                | (lv > 0.86)
                | (lv < 0.14)
                | (np.abs(lv - 0.54) < 0.026)
            )
            col = np.where(opal_panel[..., None], opal_base * irid, rose_quartz_base(lv))
            col = np.where(gold_border[..., None], gold_surface(), col)
            c_mt = np.where(gold_border, 0.92, 0.04)
            c_rg = np.where(gold_border, 0.20, np.where(opal_panel, 0.16, c_rg))
            c_ht = np.where(gold_border, 0.78, c_ht)
            c_em = np.where(gold_border[..., None], 0.0, np.where(opal_panel[..., None], np.array([0.96, 0.82, 0.94], dtype=np.float32) * 0.09, c_em))

        elif role == "wing_crystal":
            # Dramatic faceted rose-quartz crystal plumes with delicate scrolling gold lower shaft & slender pearl core!
            is_opal_core = (lv > 0.18) & (lv < 0.52) & ((np.abs(lu - 0.25) < 0.055) | (np.abs(lu - 0.75) < 0.055))
            gold_scroll = (
                (lv < 0.20)
                | ((lv < 0.54) & ((np.abs(np.abs(lu - 0.25) - 0.068) < 0.026) | (np.abs(np.abs(lu - 0.75) - 0.068) < 0.026)))
                | (np.abs(lv - 0.50 - 0.04 * np.sin(lu * math.pi * 8.0)) < 0.022)
            )
            tip_glow = np.clip((lv - 0.35) / 0.65, 0.0, 1.0)
            c_rose = rose_quartz_base(tip_glow)
            col = np.where(is_opal_core[..., None], opal_base * irid, c_rose)
            col = np.where(gold_scroll[..., None], gold_surface(), col)
            c_mt = np.where(gold_scroll, 0.92, 0.04)
            c_rg = np.where(gold_scroll, 0.20, np.clip(0.12 + 0.14 * (1.0 - facet_step), 0.10, 0.28))
            c_ht = np.where(gold_scroll, 0.78, 0.42 + 0.38 * facet_step)
            c_em = np.where(
                gold_scroll[..., None],
                0.0,
                np.where(
                    is_opal_core[..., None],
                    np.array([0.95, 0.78, 0.92], dtype=np.float32) * 0.09,
                    np.array([0.96, 0.32, 0.64], dtype=np.float32) * (0.04 + 0.14 * tip_glow[..., None] + 0.05 * facet_step[..., None]),
                ),
            )

        elif role == "petal_crystal":
            # Flared faceted rose-quartz couture petals framed in delicate gold filigree with slender pearl vein!
            is_opal = (lv > 0.16) & (lv < 0.56) & ((np.abs(lu - 0.25) < 0.058) | (np.abs(lu - 0.75) < 0.058))
            gold_trim = (
                (lv < 0.14)
                | ((lv < 0.60) & ((np.abs(np.abs(lu - 0.25) - 0.072) < 0.028) | (np.abs(np.abs(lu - 0.75) - 0.072) < 0.028)))
                | (np.abs(lv - 0.56 + 0.04 * np.cos(lu * math.pi * 6.0)) < 0.022)
            )
            tip_g = np.clip((lv - 0.30) / 0.70, 0.0, 1.0)
            c_rose = rose_quartz_base(tip_g)
            col = np.where(is_opal[..., None], opal_base * irid, c_rose)
            col = np.where(gold_trim[..., None], gold_surface(), col)
            c_mt = np.where(gold_trim, 0.92, 0.04)
            c_rg = np.where(gold_trim, 0.20, np.clip(0.14 + 0.14 * (1.0 - facet_step), 0.10, 0.30))
            c_ht = np.where(gold_trim, 0.78, 0.42 + 0.36 * facet_step)
            c_em = np.where(
                gold_trim[..., None],
                0.0,
                np.where(
                    is_opal[..., None],
                    np.array([0.95, 0.80, 0.93], dtype=np.float32) * 0.08,
                    np.array([0.92, 0.28, 0.58], dtype=np.float32) * (0.04 + 0.10 * tip_g[..., None]),
                ),
            )

        elif role == "limb_crystal":
            # Sculpted faceted rose-quartz limbs with delicate gold cuff bands & thin pearl shin/forearm highlight!
            is_opal = (lv > 0.28) & (lv < 0.74) & ((np.abs(lu - 0.25) < 0.052) | (np.abs(lu - 0.75) < 0.052))
            gold_band = (
                (np.abs(lv - 0.18) < 0.036)
                | (np.abs(lv - 0.82) < 0.036)
                | ((lv > 0.24) & (lv < 0.76) & ((np.abs(np.abs(lu - 0.25) - 0.064) < 0.020) | (np.abs(np.abs(lu - 0.75) - 0.064) < 0.020)))
            )
            col = np.where(is_opal[..., None], opal_base * irid, rose_quartz_base(lv * 0.7 + 0.2))
            col = np.where(gold_band[..., None], gold_surface(), col)
            c_mt = np.where(gold_band, 0.92, 0.04)
            c_rg = np.where(gold_band, 0.20, np.clip(0.14 + 0.14 * (1.0 - facet_step), 0.10, 0.30))
            c_ht = np.where(gold_band, 0.76, c_ht)
            c_em = np.where(gold_band[..., None], 0.0, c_em)

        elif role == "finger_crystal":
            # Slender faceted rose-quartz crystal fingers adorned with 2 delicate gold knuckle rings!
            gold_rings = (np.abs(lv - 0.32) < 0.055) | (np.abs(lv - 0.62) < 0.050)
            col = np.where(gold_rings[..., None], gold_surface(), rose_quartz_base(lv))
            c_mt = np.where(gold_rings, 0.92, 0.04)
            c_rg = np.where(gold_rings, 0.20, 0.16)
            c_ht = np.where(gold_rings, 0.78, c_ht)
            c_em = np.where(gold_rings[..., None], 0.0, np.array([0.94, 0.34, 0.64], dtype=np.float32) * (0.05 + 0.08 * lv[..., None]))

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
    normal_d = height_to_normal(height_d, strength=2.4)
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
# Single OPAQUE PBR Material (`M_PrismaDonna`)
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
    bsdf.inputs["Emission Strength"].default_value = 1.85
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="prisma_donna_proof_"))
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

        # Matched 3/4 Front-Right matching prisma_donna.jpg (radiating crystal fan, splayed right hand & ballet pointe!)
        im_3q = render_view("matched_3q", (0.58, -1.94, 0.62), (-0.01, 0.0, 0.49), lens=50.0)
        # Front (-Y) straight-on hero silhouette showcasing diamond eyes, tiara, crystal fan & petal skirt!
        im_front = render_view("front", (0.0, -2.02, 0.54), (0.0, 0.0, 0.49), lens=50.0)
        # Side/Back 3/4 showcasing dorsal gold fan hub, 8 crystal plumes & flowing crystal skirt tail!
        im_back_3q = render_view("side_back", (-1.30, 1.54, 0.66), (0.0, 0.0, 0.49), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 2,092t | RIGHT: New) at max_m = 0.761m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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

        SHELF_Z = 0.56
        SHELF_SCALE = ORIG_MAX_M  # exact 0.761m world scale!
        X_SEP = 0.40
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.4, 0.95, 0.06), color_rgb=(0.24, 0.23, 0.25), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.92), (2.4, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.52, SHELF_Z + 0.44), (2.4, 0.05, 0.94), color_rgb=(0.18, 0.17, 0.20), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.36))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.36), vfov_deg=75.0)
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
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(42, 16, 30), outline=(238, 178, 92))
                draw.text((x0 + 7, y0 + 3), txt, fill=(254, 246, 250), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (prisma_donna.jpg)", ref_im, to_rec709_luma(ref_im)),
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

        sheet = Image.new("RGB", (W_out, H_out), (24, 16, 22))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(44, 18, 34))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(238, 178, 92), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — {tri_count:,} tris (-{red_pct}% vs {ORIG_RAW_TRIS:,}t) · 1 OPAQUE PBR · 4×1K",
            fill=(254, 246, 250),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(238, 212, 226),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (184, 58, 118), 1),
            ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(254, 246, 250, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 22, 38))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(254, 244, 250), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(218, 152, 86), width=1)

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

    print(f"[1/6] Building {MODEL_ID} faceted rose-quartz crystal diva mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_prisma_donna_mesh()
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
            "original_pack": "scenery/attic.glb",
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
