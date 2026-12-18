#!/usr/bin/env python3
"""
Save Sparky — Neon Vendor Replacement Sculpt: Antennarch (`antennarch`)
Gallery #337 · Home: marionettes · Original: scenery/attic.glb (3,198 tris, max_m=0.577)

Produces a crisp, single-draw-call OPAQUE PBR low-poly sculpt (~1,440 tris, ~55% reduction)
matching `casting/refs/antennarch.jpg` & `scenery/attic.glb` with:
  - Iconic origami-faceted weathered ivory-parchment & dusty plum-burgundy marionette monarch:
      * Wide faceted parchment dome head + dark plum visor with 7 graduated glowing violet eyes
      * 9 radiating slender crown antennas tipped with glowing faceted violet-magenta crystal orbs
      * Layered angular origami shoulder pauldrons, royal violet ivory-trimmed front tabard,
        and billowing tiered plum-burgundy cloak wings with bold horizontal parchment bands
      * Huge expressive puppeteer marionette hands with 8 articulated ivory-cuffed claw fingers
      * Slender crossed pointed marionette needle-legs with bold parchment knee cuffs (Z_min == 0.0)
  - 100% watertight outward-wound manifold shells, 0 opposing normals, 0 self-intersections
  - 1 single connected contact assembly (`expected_assemblies: 1`), Z_min == 0.0, max_extent == 1.0
  - Canonical orientation facing -Y Blender (+Z glTF), exact root node `antennarch`
  - 4×1024×1024 packed PNGs (albedo, ORM, normal, emissive) with 6px UV gutter dilation
  - Cycles proof sheet (Color & Rec.709 Grayscale + BOPIS Cart 2.0m side-by-side vs attic.glb)
"""

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]  # .../esper-elfy-bopis
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/antennarch.jpg"
ORIG_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"

MODEL_NAME = "antennarch"
DISPLAY_NAME = "Antennarch"
GALLERY_ID = 337
CATEGORY = "Marionettes"
HOME_ZONE = "marionettes"
ORIG_TRIS = 3198
MAX_M = 0.577
TEX_RES = 1024
BLEED_PX = 6

TEX_DIR = SCRIPT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
GLB_OUT = SCRIPT_DIR / f"{MODEL_NAME}.glb"
PROOF_OUT = SCRIPT_DIR / "proof_sheet.png"
METRICS_OUT = SCRIPT_DIR / "metrics.json"
PREFLIGHT_OUT = SCRIPT_DIR / "preflight.json"


# ---------------------------------------------------------------------------
# Atlas Layout (46 Disjoint Tiles with >= 15.8px Gutters for 6px Bleed)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    row_specs = [
        # Row 0 (top, hero): 5 tiles
        (0.220, [
            ("head_dome", 1.25),
            ("head_face", 1.05),
            ("cloak_r", 1.15),
            ("cloak_l", 1.15),
            ("cloak_back", 1.10),
        ]),
        # Row 1 (torso, armor, tabard): 8 tiles
        (0.165, [
            ("torso", 1.15),
            ("tabard", 1.15),
            ("collar_r", 0.95),
            ("collar_l", 0.95),
            ("pauldron_r", 1.00),
            ("pauldron_l", 1.00),
            ("fauld_r", 0.95),
            ("fauld_l", 0.95),
        ]),
        # Row 2 (arms, hands, legs, cuffs): 8 tiles
        (0.158, [
            ("arm_r", 1.00),
            ("arm_l", 1.00),
            ("hand_r", 1.05),
            ("hand_l", 1.05),
            ("leg_r", 1.00),
            ("leg_l", 1.00),
            ("cuff_r", 0.90),
            ("cuff_l", 0.90),
        ]),
        # Row 3 (8 clawed fingers + neck): 9 tiles
        (0.135, [
            ("fin_r0", 1.0),
            ("fin_r1", 1.0),
            ("fin_r2", 1.0),
            ("fin_r3", 1.0),
            ("fin_l0", 1.0),
            ("fin_l1", 1.0),
            ("fin_l2", 1.0),
            ("fin_l3", 1.0),
            ("neck", 0.9),
        ]),
        # Row 4 (9 crystal-tipped crown antennas): 9 tiles
        (0.125, [
            ("ant_0", 1.0),
            ("ant_1", 1.0),
            ("ant_2", 1.0),
            ("ant_3", 1.0),
            ("ant_4", 1.0),
            ("ant_5", 1.0),
            ("ant_6", 1.0),
            ("ant_7", 1.0),
            ("ant_8", 1.0),
        ]),
        # Row 5 (7 glowing violet eyes): 7 tiles
        (0.092, [
            ("eye_0", 1.0),
            ("eye_1", 1.0),
            ("eye_2", 1.0),
            ("eye_3", 1.25),
            ("eye_4", 1.0),
            ("eye_5", 1.0),
            ("eye_6", 1.0),
        ]),
    ]

    layout = {}
    margin_u = 0.014
    margin_v = 0.014
    gap_u = 0.0155  # ~15.87px at 1024
    gap_v = 0.0156  # ~15.97px at 1024

    total_h = sum(h for h, _ in row_specs)
    avail_v = 1.0 - 2.0 * margin_v - (len(row_specs) - 1) * gap_v
    cur_v_top = 1.0 - margin_v

    for h_weight, items in row_specs:
        dv = avail_v * (h_weight / total_h)
        v1 = cur_v_top
        v0 = v1 - dv
        cur_v_top = v0 - gap_v

        n = len(items)
        total_w = sum(w for _, w in items)
        avail_u = 1.0 - 2.0 * margin_u - (n - 1) * gap_u
        cur_u = margin_u
        for name, w in items:
            du = avail_u * (w / total_w)
            layout[name] = (cur_u, v0, cur_u + du, v1)
            cur_u += du + gap_u

    return layout


def verify_atlas_gutters(layout: dict, tex_res: int, bleed_px: int) -> float:
    items = list(layout.items())
    min_gap_px = 1e9
    for i in range(len(items)):
        n1, (a0, b0, a1, b1) = items[i]
        assert 0.008 <= a0 < a1 <= 0.992 and 0.008 <= b0 < b1 <= 0.992, f"Tile OOB: {n1}"
        for j in range(i + 1, len(items)):
            n2, (c0, d0, c1, d1) = items[j]
            dx = max(0.0, max(c0 - a1, a0 - c1))
            dy = max(0.0, max(d0 - b1, b0 - d1))
            gap = max(dx, dy) * tex_res
            assert gap >= 2.0 * bleed_px + 1.0, f"Tiles {n1} & {n2} gap {gap:.1f}px < {2 * bleed_px + 1}px"
            min_gap_px = min(min_gap_px, gap)
    return min_gap_px


# ---------------------------------------------------------------------------
# Watertight Outward-Wound Mesh Builder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self, layout: dict):
        self.layout = layout
        self.verts = []
        self.faces = []
        self.face_uvs = []
        self.face_smooth = []
        self.shells_meta = []

    @staticmethod
    def _signed_volume(pts: list, tris: list) -> float:
        vol = 0.0
        for a, b, c in tris:
            vol += pts[a].dot(pts[b].cross(pts[c])) / 6.0
        return vol

    def _add_shell(self, name: str, role: str, pts: list, tris: list, uvs: list, smooth: list):
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]
            vol = -vol
        assert vol > 1e-10, f"Degenerate zero-volume shell {name}: {vol}"

        u0, v0, u1, v1 = self.layout[name]
        pad_u = 1.5 / TEX_RES
        pad_v = 1.5 / TEX_RES
        iu0, iv0 = u0 + pad_u, v0 + pad_v
        idu, idv = (u1 - u0) - 2.0 * pad_u, (v1 - v0) - 2.0 * pad_v

        base = len(self.verts)
        self.verts.extend(pts)
        for (a, b, c), (ua, ub, uc), sm in zip(tris, uvs, smooth):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                (iu0 + ua[0] * idu, iv0 + ua[1] * idv),
                (iu0 + ub[0] * idu, iv0 + ub[1] * idv),
                (iu0 + uc[0] * idu, iv0 + uc[1] * idv),
            ))
            self.face_smooth.append(sm)

        self.shells_meta.append({
            "name": name,
            "role": role,
            "verts": len(pts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(u0, 4), round(v0, 4), round(u1, 4), round(v1, 4)],
        })

    def add_lofted_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        rings_v: list = None,
        flat_caps: bool = True,
        flat_all: bool = True,
        cap_uv_band: float = 0.06,
        bot_cap_pt: Vector = None,
        top_cap_pt: Vector = None,
    ):
        n_rings = len(rings_pts)
        n_seg = len(rings_pts[0])
        assert n_rings >= 2 and n_seg >= 3
        if rings_v is None:
            rings_v = [i / (n_rings - 1) for i in range(n_rings)]

        pts = []
        for r in rings_pts:
            assert len(r) == n_seg
            pts.extend(r)

        c_bot = bot_cap_pt if bot_cap_pt is not None else (sum(rings_pts[0], Vector((0.0, 0.0, 0.0))) / n_seg)
        c_top = top_cap_pt if top_cap_pt is not None else (sum(rings_pts[-1], Vector((0.0, 0.0, 0.0))) / n_seg)
        idx_bot = len(pts)
        pts.append(c_bot)
        idx_top = len(pts)
        pts.append(c_top)

        cb = cap_uv_band
        v_body_lo = cb + 0.008
        v_body_hi = 1.0 - cb - 0.008

        tris = []
        uvs = []
        smooth = []

        sm_wall = not flat_all
        for r in range(n_rings - 1):
            v0 = v_body_lo + rings_v[r] * (v_body_hi - v_body_lo)
            v1 = v_body_lo + rings_v[r + 1] * (v_body_hi - v_body_lo)
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                u0 = s / n_seg
                u1 = (s + 1) / n_seg
                a = r * n_seg + s
                b = r * n_seg + sn
                c = (r + 1) * n_seg + sn
                d = (r + 1) * n_seg + s
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

        sm_cap = (not flat_caps) and (not flat_all)
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = s
            b = sn
            tris.append((idx_bot, b, a))
            uvs.append(((um, 0.0), (u1, cb), (u0, cb)))
            smooth.append(sm_cap)

        last_base = (n_rings - 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = last_base + s
            b = last_base + sn
            tris.append((idx_top, a, b))
            uvs.append(((um, 1.0), (u0, 1.0 - cb), (u1, 1.0 - cb)))
            smooth.append(sm_cap)

        self._add_shell(name, role, pts, tris, uvs, smooth)


# ---------------------------------------------------------------------------
# Sculpt Primitives
# ---------------------------------------------------------------------------
def build_ptf_tube(
    mb: MeshBuilder,
    name: str,
    role: str,
    centers: list,
    radii_xy: list,
    n_seg: int = 4,
    up_hint: Vector = Vector((0.0, -1.0, 0.0)),
    flat_caps: bool = True,
    flat_all: bool = True,
    cap_uv_band: float = 0.06,
    phase: float = math.pi * 0.25,
    bot_tip: Vector = None,
    top_tip: Vector = None,
    rings_v: list = None,
):
    n = len(centers)
    tangs = []
    for i in range(n):
        if i == 0:
            t = (centers[1] - centers[0]).normalized()
        elif i == n - 1:
            t = (centers[-1] - centers[-2]).normalized()
        else:
            t = (centers[i + 1] - centers[i - 1]).normalized()
        tangs.append(t)

    t0 = tangs[0]
    uh = up_hint if abs(t0.dot(up_hint)) < 0.94 else Vector((1.0, 0.0, 0.0))
    right = t0.cross(uh).normalized()
    up = right.cross(t0).normalized()

    rings = []
    for i in range(n):
        if i > 0:
            ti = tangs[i]
            right = right - ti * right.dot(ti)
            if right.length < 1e-6:
                right = ti.cross(Vector((0.0, 0.0, 1.0)))
            right.normalize()
            up = right.cross(ti).normalized()
        rx, ry = radii_xy[i]
        ring = []
        for s in range(n_seg):
            ang = 2.0 * math.pi * s / n_seg + phase
            ring.append(centers[i] + right * (rx * math.cos(ang)) + up * (ry * math.sin(ang)))
        rings.append(ring)

    mb.add_lofted_tube(
        name, role, rings, rings_v=rings_v,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=cap_uv_band,
        bot_cap_pt=bot_tip, top_cap_pt=top_tip,
    )


def build_ovoid(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    radii: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 6,
    n_rings: int = 2,
    flat_caps: bool = False,
    flat_all: bool = False,
):
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-58.0 + 116.0 * i / max(1, n_rings - 1)) for i in range(n_rings)]
    rings = []
    for phi in phis:
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
            p = Vector((rx * cp * math.cos(ang), ry * cp * math.sin(ang), rz * sp))
            ring.append(center + rot @ p)
        rings.append(ring)
    bot_pt = center + rot @ Vector((0.0, 0.0, -rz * 0.99))
    top_pt = center + rot @ Vector((0.0, 0.0, +rz * 0.99))
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


def build_z_lathe(
    mb: MeshBuilder,
    name: str,
    role: str,
    center_base: Vector,
    profile_zr: list,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    n_seg: int = 6,
    flat_caps: bool = True,
    flat_all: bool = True,
    phase: float = 0.0,
    bot_z: float = None,
    top_z: float = None,
):
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rings = []
    for item in profile_zr:
        if len(item) == 2:
            z, rx = item
            ry = rx
        else:
            z, rx, ry = item
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg + phase
            p = Vector((rx * math.cos(ang), ry * math.sin(ang), z))
            ring.append(center_base + rot @ p)
        rings.append(ring)
    bot_pt = (center_base + rot @ Vector((0.0, 0.0, bot_z))) if bot_z is not None else None
    top_pt = (center_base + rot @ Vector((0.0, 0.0, top_z))) if top_z is not None else None
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


# ---------------------------------------------------------------------------
# Sculpt Antennarch Geometry (Canonical -Y facing, Origami Monarch Marionette!)
# ---------------------------------------------------------------------------
def build_antennarch_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # =========================================================================
    # 1. ICONIC PARABOLIC SAUCER HEAD + 7 GLOWING VIOLET EYES + 9 CROWN ANTENNAS
    # =========================================================================
    HEAD_C = Vector((-0.015, -0.024, 0.742))
    HEAD_EULER = (math.radians(-4.0), math.radians(-8.0), math.radians(-8.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()

    # Upper wide faceted aged-parchment dome (`head_dome`)
    build_z_lathe(
        mb, "head_dome", "parchment_dome",
        center_base=HEAD_C,
        profile_zr=[
            (-0.008, 0.156, 0.104),  # crisp overhanging saucer brim!
            (+0.032, 0.130, 0.088),  # mid parabolic facet slope
            (+0.070, 0.072, 0.050),  # upper faceted crown
        ],
        rot_euler=HEAD_EULER,
        n_seg=10, flat_caps=True, flat_all=True,
        top_z=+0.086,
    )

    # Lower angular deep-plum visor chin (`head_face`) tapering cleanly down to slender neck
    build_z_lathe(
        mb, "head_face", "plum_burgundy",
        center_base=HEAD_C,
        profile_zr=[
            (-0.084, 0.022, 0.020),  # pointed marionette chin meeting neck!
            (-0.044, 0.088, 0.064),  # slanted lower visor face holding 7 eyes!
            (-0.002, 0.146, 0.098),  # nestled cleanly inside dome underside
        ],
        rot_euler=HEAD_EULER,
        n_seg=10, flat_caps=True, flat_all=True,
        bot_z=-0.094,
    )

    # 7 Graduated Glowing Violet-Magenta Eyes (`eye_0..6`) embedded cleanly in V-arc across lower visor!
    eye_specs = [
        # (local_x, local_y, local_z, radius)
        (-0.096, -0.042, -0.020, 0.0105),
        (-0.068, -0.054, -0.032, 0.0130),
        (-0.036, -0.060, -0.044, 0.0165),
        ( 0.000, -0.064, -0.052, 0.0215),  # BIG central glowing monarch eye!
        (+0.036, -0.060, -0.044, 0.0165),
        (+0.068, -0.054, -0.032, 0.0130),
        (+0.096, -0.042, -0.020, 0.0105),
    ]
    for ei, (ex, ey, ez, er) in enumerate(eye_specs):
        epos = HEAD_C + HEAD_ROT @ Vector((ex, ey, ez))
        build_ovoid(
            mb, f"eye_{ei}", "glow_eye",
            center=epos, radii=(er, er * 0.90, er),
            rot_euler=HEAD_EULER,
            n_seg=(6 if ei == 3 else 5),
            n_rings=(3 if ei == 3 else 2),
            flat_caps=False, flat_all=False,
        )

    # 9 Regal Radiating Crown Antennas (`ant_0..8`) with integrated glowing violet diamond crystal buds!
    ant_angles_deg = [-64.0, -48.0, -32.0, -16.0, 0.0, +16.0, +32.0, +48.0, +64.0]
    for ai, deg in enumerate(ant_angles_deg):
        rad = math.radians(deg)
        sa, ca = math.sin(rad), math.cos(rad)
        p_base = HEAD_C + HEAD_ROT @ Vector((0.092 * sa, 0.006, 0.044 * ca + 0.012))
        d_out = (HEAD_ROT @ Vector((sa, 0.04 * abs(sa), ca))).normalized()
        rod_len = 0.192 - 0.012 * (abs(deg) / 64.0) ** 1.4
        p_neck = p_base + d_out * (rod_len * 0.84)
        p_orb = p_base + d_out * (rod_len * 0.94)
        p_tip = p_base + d_out * (rod_len * 1.05)
        build_ptf_tube(
            mb, f"ant_{ai}", "antenna_crown",
            [p_base, p_neck, p_orb],
            [(0.0070, 0.0070), (0.0052, 0.0052), (0.0185, 0.0170)],
            n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
            flat_caps=True, flat_all=True,
            top_tip=p_tip,
            rings_v=[0.0, 0.64, 0.84],
        )

    # =========================================================================
    # 2. SLENDER NECK, ORIGAMI CUIRASS TORSO, LAYERED PAULDRONS & ROYAL TABARD
    # =========================================================================
    # Slender faceted marionette neck
    build_ptf_tube(
        mb, "neck", "plum_burgundy",
        [
            Vector((-0.025, -0.006, 0.605)),
            HEAD_C + HEAD_ROT @ Vector((0.0, 0.0, -0.072)),
        ],
        [(0.022, 0.020), (0.017, 0.016)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )

    # Tapered angular origami hourglass torso (`torso`)
    build_z_lathe(
        mb, "torso", "torso_cuirass",
        center_base=Vector((-0.022, -0.006, 0.435)),
        profile_zr=[
            (0.000, 0.056, 0.044),  # narrow angular waist/hips
            (0.068, 0.048, 0.042),  # cinched pinched marionette waist
            (0.145, 0.090, 0.062),  # broad angular origami chest!
            (0.190, 0.062, 0.048),  # neck collar base
        ],
        rot_euler=(math.radians(4.0), math.radians(-6.0), math.radians(-6.0)),
        n_seg=6, flat_caps=True, flat_all=True,
    )

    # Dramatic upturned winged origami neck collars (`collar_r`, `collar_l`)!
    build_ptf_tube(
        mb, "collar_r", "parchment_armor",
        [
            Vector((-0.025, -0.012, 0.568)),
            Vector((-0.075, -0.015, 0.608)),
            Vector((-0.118, +0.005, 0.652)),
        ],
        [(0.036, 0.016), (0.046, 0.015), (0.018, 0.010)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "collar_l", "parchment_armor",
        [
            Vector((-0.012, -0.012, 0.562)),
            Vector((+0.042, -0.014, 0.592)),
            Vector((+0.088, +0.002, 0.618)),
        ],
        [(0.034, 0.016), (0.044, 0.015), (0.018, 0.010)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )

    # Tiered flaring origami shoulder pauldrons (`pauldron_r`, `pauldron_l`)!
    build_ptf_tube(
        mb, "pauldron_r", "parchment_armor",
        [
            Vector((-0.055, -0.006, 0.588)),
            Vector((-0.125, -0.008, 0.568)),
            Vector((-0.172, -0.004, 0.538)),
        ],
        [(0.048, 0.022), (0.056, 0.020), (0.032, 0.014)],
        n_seg=4, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "pauldron_l", "parchment_armor",
        [
            Vector((+0.025, -0.008, 0.580)),
            Vector((+0.095, -0.010, 0.548)),
            Vector((+0.140, -0.006, 0.506)),
        ],
        [(0.048, 0.022), (0.056, 0.020), (0.032, 0.014)],
        n_seg=4, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=True,
    )

    # Royal purple-violet ivory-bordered hanging front tabard sash (`tabard`)!
    build_ptf_tube(
        mb, "tabard", "royal_tabard",
        [
            Vector((-0.026, -0.046, 0.482)),
            Vector((-0.024, -0.058, 0.395)),
            Vector((-0.020, -0.066, 0.305)),
            Vector((-0.012, -0.070, 0.222)),
        ],
        [(0.036, 0.012), (0.040, 0.012), (0.044, 0.011), (0.030, 0.009)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
        top_tip=Vector((-0.008, -0.071, 0.200)),
    )

    # Flared origami side hip faulds (`fauld_r`, `fauld_l`) framing the thighs!
    build_ptf_tube(
        mb, "fauld_r", "parchment_armor",
        [
            Vector((-0.058, -0.022, 0.455)),
            Vector((-0.098, -0.026, 0.375)),
            Vector((-0.122, -0.024, 0.295)),
        ],
        [(0.036, 0.014), (0.046, 0.013), (0.026, 0.010)],
        n_seg=4, up_hint=Vector((-1.0, 0.0, 0.0)),
        flat_caps=True, flat_all=True,
    )
    build_ptf_tube(
        mb, "fauld_l", "parchment_armor",
        [
            Vector((+0.022, -0.022, 0.448)),
            Vector((+0.068, -0.024, 0.365)),
            Vector((+0.095, -0.020, 0.285)),
        ],
        [(0.036, 0.014), (0.046, 0.013), (0.026, 0.010)],
        n_seg=4, up_hint=Vector((+1.0, 0.0, 0.0)),
        flat_caps=True, flat_all=True,
    )

    # =========================================================================
    # 3. BILLOWING ORIGAMI CLOAK WINGS (`cloak_r`, `cloak_l`, `cloak_back`)
    # =========================================================================
    # Strictly convex flat-shaded wing panels flaring dramatically to left, right & rear!
    build_ptf_tube(
        mb, "cloak_r", "cloak_panel",
        [
            Vector((-0.115, +0.022, 0.562)),  # anchored cleanly into right shoulder/back
            Vector((-0.175, +0.032, 0.442)),
            Vector((-0.242, +0.042, 0.312)),
            Vector((-0.292, +0.050, 0.195)),  # dramatic flared left wing hem!
        ],
        [(0.048, 0.016), (0.082, 0.016), (0.110, 0.015), (0.122, 0.013)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, phase=0.0,
    )
    build_ptf_tube(
        mb, "cloak_l", "cloak_panel",
        [
            Vector((+0.082, +0.022, 0.545)),  # anchored cleanly into left shoulder/back
            Vector((+0.135, +0.032, 0.415)),
            Vector((+0.188, +0.042, 0.282)),
            Vector((+0.232, +0.050, 0.148)),  # dramatic flared right wing hem!
        ],
        [(0.048, 0.016), (0.082, 0.016), (0.108, 0.015), (0.120, 0.013)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, phase=0.0,
    )
    build_ptf_tube(
        mb, "cloak_back", "cloak_panel",
        [
            Vector((-0.018, +0.042, 0.578)),  # upper back spine anchor
            Vector((-0.018, +0.068, 0.445)),
            Vector((-0.015, +0.095, 0.305)),
            Vector((-0.012, +0.116, 0.178)),  # sweeping regal rear mantle hem
        ],
        [(0.095, 0.018), (0.135, 0.018), (0.168, 0.016), (0.185, 0.014)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, phase=0.0,
    )

    # =========================================================================
    # 4. EXPRESSIVE MARIONETTE ARMS & HUGE SPLAYED CLAWED PUPPETEER HANDS
    # =========================================================================
    # --- RIGHT ARM (-X, viewer's LEFT): raised dramatic bent marionette claw! ---
    build_ptf_tube(
        mb, "arm_r", "arm_cuffed",
        [
            Vector((-0.112, -0.005, 0.558)),  # shoulder inside pauldron_r
            Vector((-0.212, -0.018, 0.528)),  # sharp angled elbow!
            Vector((-0.278, -0.032, 0.572)),  # rising slender forearm
            Vector((-0.318, -0.046, 0.655)),  # wrist meeting giant palm!
        ],
        [(0.022, 0.020), (0.020, 0.018), (0.022, 0.020), (0.024, 0.020)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )
    PALM_R = Vector((-0.328, -0.052, 0.688))
    build_z_lathe(
        mb, "hand_r", "plum_burgundy",
        center_base=PALM_R,
        profile_zr=[
            (-0.036, 0.028, 0.016),
            (+0.006, 0.052, 0.020),
            (+0.040, 0.038, 0.016),
        ],
        rot_euler=(math.radians(8.0), math.radians(-22.0), math.radians(-18.0)),
        n_seg=6, flat_caps=True, flat_all=True,
    )
    # 4 Articulated ivory-cuffed marionette claw fingers arching dramatically on right hand!
    r_fingers = [
        # Top arching claw
        [
            PALM_R + Vector((+0.016, -0.004, +0.028)),
            PALM_R + Vector((+0.052, -0.012, +0.068)),
            PALM_R + Vector((+0.095, -0.016, +0.062)),
            PALM_R + Vector((+0.118, -0.014, +0.036)),
        ],
        # Upper-mid long sweeping claw
        [
            PALM_R + Vector((+0.024, -0.008, +0.008)),
            PALM_R + Vector((+0.074, -0.020, +0.026)),
            PALM_R + Vector((+0.118, -0.026, -0.005)),
            PALM_R + Vector((+0.128, -0.024, -0.048)),
        ],
        # Lower-mid curved puppeteer claw
        [
            PALM_R + Vector((+0.018, -0.012, -0.012)),
            PALM_R + Vector((+0.058, -0.024, -0.032)),
            PALM_R + Vector((+0.082, -0.028, -0.078)),
            PALM_R + Vector((+0.078, -0.024, -0.122)),
        ],
        # Outer-left hanging thumb claw
        [
            PALM_R + Vector((-0.018, -0.008, -0.016)),
            PALM_R + Vector((-0.032, -0.016, -0.058)),
            PALM_R + Vector((-0.022, -0.020, -0.104)),
            PALM_R + Vector((-0.006, -0.018, -0.142)),
        ],
    ]
    for fi, fpts in enumerate(r_fingers):
        tip_dir = (fpts[-1] - fpts[-2]).normalized()
        build_ptf_tube(
            mb, f"fin_r{fi}", "finger_claw",
            fpts,
            [(0.014, 0.011), (0.013, 0.010), (0.0105, 0.009), (0.006, 0.005)],
            n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
            flat_caps=True, flat_all=True,
            top_tip=fpts[-1] + tip_dir * 0.018,
        )

    # --- LEFT ARM (+X, viewer's RIGHT): sweeping wide downward-outward puppeteer claw fan! ---
    build_ptf_tube(
        mb, "arm_l", "arm_cuffed",
        [
            Vector((+0.082, -0.006, 0.542)),  # shoulder inside pauldron_l
            Vector((+0.145, -0.020, 0.478)),  # angular bent elbow
            Vector((+0.228, -0.038, 0.515)),  # sweeping outward forearm
            Vector((+0.282, -0.050, 0.556)),  # wrist meeting giant splayed palm!
        ],
        [(0.022, 0.020), (0.020, 0.018), (0.022, 0.020), (0.025, 0.020)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )
    PALM_L = Vector((+0.305, -0.056, 0.562))
    build_z_lathe(
        mb, "hand_l", "plum_burgundy",
        center_base=PALM_L,
        profile_zr=[
            (-0.042, 0.038, 0.017),
            (+0.004, 0.056, 0.021),
            (+0.040, 0.034, 0.016),
        ],
        rot_euler=(math.radians(8.0), math.radians(+26.0), math.radians(+16.0)),
        n_seg=6, flat_caps=True, flat_all=True,
    )
    # 4 Huge dramatic splayed marionette claw fingers hanging outward-downward like puppet strings!
    l_fingers = [
        # Outer-right arched pinky claw
        [
            PALM_L + Vector((+0.030, -0.004, +0.018)),
            PALM_L + Vector((+0.085, -0.014, +0.012)),
            PALM_L + Vector((+0.128, -0.020, -0.026)),
            PALM_L + Vector((+0.136, -0.018, -0.075)),
        ],
        # Long upper-mid claw
        [
            PALM_L + Vector((+0.026, -0.008, -0.008)),
            PALM_L + Vector((+0.072, -0.018, -0.042)),
            PALM_L + Vector((+0.104, -0.024, -0.095)),
            PALM_L + Vector((+0.096, -0.022, -0.148)),
        ],
        # Long central hanging marionette claw
        [
            PALM_L + Vector((+0.008, -0.012, -0.022)),
            PALM_L + Vector((+0.032, -0.022, -0.078)),
            PALM_L + Vector((+0.046, -0.026, -0.140)),
            PALM_L + Vector((+0.036, -0.024, -0.194)),
        ],
        # Inner downward-hooked thumb claw
        [
            PALM_L + Vector((-0.018, -0.012, -0.022)),
            PALM_L + Vector((-0.018, -0.020, -0.082)),
            PALM_L + Vector((-0.014, -0.024, -0.142)),
            PALM_L + Vector((-0.032, -0.022, -0.184)),
        ],
    ]
    for fi, fpts in enumerate(l_fingers):
        tip_dir = (fpts[-1] - fpts[-2]).normalized()
        build_ptf_tube(
            mb, f"fin_l{fi}", "finger_claw",
            fpts,
            [(0.015, 0.012), (0.014, 0.011), (0.0115, 0.009), (0.0065, 0.005)],
            n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
            flat_caps=True, flat_all=True,
            top_tip=fpts[-1] + tip_dir * 0.020,
        )

    # =========================================================================
    # 5. SLENDER CROSSED POINTED MARIONETTE LEGS & PARCHMENT CUFFS (Z_min=0.0)
    # =========================================================================
    # Right leg (-X): slender angular thigh & knee sweeping down to pointed needle tip!
    leg_r_pts = [
        Vector((-0.048, -0.006, 0.445)),  # hip anchored inside torso
        Vector((-0.068, -0.014, 0.325)),  # angular thigh
        Vector((-0.042, -0.022, 0.215)),  # graceful inward marionette knee bend
        Vector((-0.056, -0.014, 0.105)),  # slender tapering shin
        Vector((-0.068, -0.008, 0.042)),  # pointed parchment tip
    ]
    build_ptf_tube(
        mb, "leg_r", "leg_needle",
        leg_r_pts,
        [(0.032, 0.026), (0.030, 0.024), (0.024, 0.020), (0.017, 0.015), (0.009, 0.008)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
        top_tip=Vector((-0.072, -0.006, 0.020)),
    )
    # Bold angular parchment knee/shin cuff wrapping leg_r
    build_ptf_tube(
        mb, "cuff_r", "parchment_armor",
        [
            Vector((-0.045, -0.020, 0.232)),
            Vector((-0.052, -0.016, 0.168)),
        ],
        [(0.034, 0.028), (0.028, 0.024)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )

    # Left leg (+X): crossing gracefully forward-left down to Z = 0.000!
    leg_l_pts = [
        Vector((+0.006, -0.004, 0.442)),  # hip anchored inside torso
        Vector((+0.018, -0.012, 0.320)),  # angular thigh
        Vector((-0.008, -0.026, 0.198)),  # gracefully crossing knee!
        Vector((-0.030, -0.022, 0.095)),  # slender needle shin
        Vector((-0.048, -0.018, 0.022)),  # narrow ankle tapering to Z = 0.000
    ]
    build_ptf_tube(
        mb, "leg_l", "leg_needle",
        leg_l_pts,
        [(0.032, 0.026), (0.028, 0.024), (0.024, 0.020), (0.017, 0.015), (0.009, 0.008)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
        top_tip=Vector((-0.054, -0.016, 0.000)),  # exact lowest resting point Z_min == 0.000!
    )
    # Bold angular parchment knee/shin cuff wrapping leg_l
    build_ptf_tube(
        mb, "cuff_l", "parchment_armor",
        [
            Vector((-0.006, -0.025, 0.214)),
            Vector((-0.020, -0.023, 0.148)),
        ],
        [(0.034, 0.028), (0.028, 0.024)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True,
    )

    return mb, layout


# ---------------------------------------------------------------------------
# Procedural 1K PBR Texture Painter (Albedo, ORM, Normal, Emissive + 6px Bleed)
# ---------------------------------------------------------------------------
def _hash2(x: np.ndarray, y: np.ndarray, seed: int = 0) -> np.ndarray:
    h = np.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123
    return h - np.floor(h)


def _vnoise(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int = 0) -> np.ndarray:
    x = u * freq_u
    y = v * freq_v
    ix = np.floor(x)
    iy = np.floor(y)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = _hash2(ix, iy, seed)
    n10 = _hash2(ix + 1.0, iy, seed)
    n01 = _hash2(ix, iy + 1.0, seed)
    n11 = _hash2(ix + 1.0, iy + 1.0, seed)
    return (n00 * (1.0 - sx) + n10 * sx) * (1.0 - sy) + (n01 * (1.0 - sx) + n11 * sx) * sy


def _fbm(u: np.ndarray, v: np.ndarray, fu: float, fv: float, octaves: int = 3, seed: int = 0) -> np.ndarray:
    out = np.zeros_like(u)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        out += amp * _vnoise(u, v, fu * (2 ** o), fv * (2 ** o), seed + o * 17)
        norm += amp
        amp *= 0.5
    return out / norm


def _aged_parchment(lu: np.ndarray, lv: np.ndarray, seed: int) -> tuple:
    """Weathered vintage origami parchment/ivory painted wood with scuff stains & fine paper grain."""
    n_c = _fbm(lu, lv, 6.0, 6.0, 3, seed)
    n_f = _fbm(lu, lv, 26.0, 26.0, 2, seed + 7)
    n_st = _vnoise(lu, lv, 12.0, 42.0, seed + 19)  # vertical weathered brush/pulp streaks
    hi = np.array([0.82, 0.74, 0.62], dtype=np.float32)
    lo = np.array([0.56, 0.46, 0.37], dtype=np.float32)
    grime = np.array([0.30, 0.20, 0.17], dtype=np.float32)
    t = np.clip(0.55 + 0.38 * (n_c - 0.5) + 0.18 * (n_st - 0.5), 0.0, 1.0)
    c = lo * (1.0 - t[..., None]) + hi * t[..., None]
    spots = np.clip((n_f - 0.66) * 4.5, 0.0, 1.0) * 0.42
    c = c * (1.0 - spots[..., None]) + grime * spots[..., None]
    h = 0.50 + 0.10 * (n_st - 0.5) + 0.08 * (n_f - 0.5)
    return np.clip(c, 0.0, 1.0), h


def _plum_wood(lu: np.ndarray, lv: np.ndarray, seed: int) -> tuple:
    """Weathered antique dusty burgundy-plum painted marionette wood/cardstock."""
    n_c = _fbm(lu, lv, 6.0, 6.0, 3, seed)
    n_f = _fbm(lu, lv, 24.0, 24.0, 2, seed + 11)
    n_st = _vnoise(lu, lv, 10.0, 38.0, seed + 23)
    hi = np.array([0.50, 0.25, 0.34], dtype=np.float32)
    lo = np.array([0.23, 0.10, 0.16], dtype=np.float32)
    scuff = np.array([0.66, 0.52, 0.46], dtype=np.float32)
    t = np.clip(0.52 + 0.42 * (n_c - 0.5) + 0.18 * (n_st - 0.5), 0.0, 1.0)
    c = lo * (1.0 - t[..., None]) + hi * t[..., None]
    edge_wear = np.clip((n_f - 0.72) * 4.2, 0.0, 1.0) * 0.28
    c = c * (1.0 - edge_wear[..., None]) + scuff * edge_wear[..., None]
    h = 0.50 + 0.10 * (n_st - 0.5) + 0.08 * (n_f - 0.5)
    return np.clip(c, 0.0, 1.0), h


def paint_textures(layout: dict, shells_meta: list) -> dict:
    res = TEX_RES
    albedo = np.full((res, res, 3), 0.32, dtype=np.float32)
    ao_map = np.ones((res, res), dtype=np.float32)
    rough_map = np.full((res, res), 0.78, dtype=np.float32)
    metal_map = np.zeros((res, res), dtype=np.float32)
    height_map = np.full((res, res), 0.5, dtype=np.float32)
    emissive = np.zeros((res, res, 3), dtype=np.float32)
    role_by_name = {s["name"]: s["role"] for s in shells_meta}

    for idx, (name, (u0, v0, u1, v1)) in enumerate(layout.items()):
        role = role_by_name[name]
        x0 = max(0, int(math.floor(u0 * res)) - BLEED_PX)
        x1 = min(res, int(math.ceil(u1 * res)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - v1) * res)) - BLEED_PX)
        y1 = min(res, int(math.ceil((1.0 - v0) * res)) + BLEED_PX)

        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
        U, V = np.meshgrid(xs, ys)
        lu = np.clip((U - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((V - v0) / max(1e-6, v1 - v0), 0.0, 1.0)

        seed = idx * 41 + 9
        n_coarse = _fbm(lu, lv, 6.0, 6.0, 3, seed)
        n_fine = _fbm(lu, lv, 26.0, 26.0, 2, seed + 5)

        c = np.zeros(lu.shape + (3,), dtype=np.float32)
        ao = np.ones_like(lu)
        ro = np.full_like(lu, 0.78)
        me = np.zeros_like(lu)
        ht = np.full_like(lu, 0.5)
        em = np.zeros(lu.shape + (3,), dtype=np.float32)

        if role == "parchment_dome":
            # Iconic weathered ivory-parchment saucer dome with radiating dark ink origami seam lines!
            c, ht = _aged_parchment(lu, lv, seed)
            seams = np.exp(-((((lu * 10.0) % 1.0) - 0.5) / 0.055) ** 2)
            rim_grime = np.exp(-(((lv - 0.10) / 0.04) ** 2))
            c *= (1.0 - 0.42 * seams[..., None] - 0.25 * rim_grime[..., None])
            ao = np.clip(0.92 - 0.34 * seams - 0.18 * rim_grime, 0.48, 1.0)
            ro = np.clip(0.80 + 0.10 * (n_fine - 0.5), 0.70, 0.94)
            ht = ht - 0.18 * seams

        elif role == "parchment_armor":
            # Layered origami parchment armor plates (collars, pauldrons, faulds, leg cuffs) with plum underside accent!
            c_p, ht = _aged_parchment(lu, lv, seed)
            c_w, _ = _plum_wood(lu, lv, seed + 3)
            # Subtle dark plum border stripe along inner edge
            inner_band = np.clip((0.26 - lv) * 14.0, 0.0, 1.0) if ("pauldron" in name or "fauld" in name) else np.zeros_like(lv)
            c = c_p * (1.0 - inner_band[..., None]) + c_w * inner_band[..., None]
            seam = np.exp(-(((lv - 0.26) / 0.025) ** 2)) * (1.0 if ("pauldron" in name or "fauld" in name) else 0.0)
            trim_edge = np.exp(-(((lv - 0.86) / 0.03) ** 2)) * 0.25
            c *= (1.0 - 0.38 * seam[..., None] - trim_edge[..., None])
            ao = np.clip(0.86 - 0.28 * seam - 0.10 * (1.0 - n_coarse), 0.52, 1.0)
            ro = np.clip(0.78 + 0.10 * (n_fine - 0.5), 0.68, 0.92)
            ht -= 0.16 * seam

        elif role == "plum_burgundy":
            c, ht = _plum_wood(lu, lv, seed)
            if name == "head_face":
                # Darker velvety plum visor backdrop so the 7 glowing violet eyes pop dramatically!
                c *= 0.76
            ao = np.clip(0.82 + 0.18 * np.sin(lv * math.pi), 0.60, 1.0)
            ro = np.clip(0.76 + 0.10 * (n_fine - 0.5), 0.64, 0.90)

        elif role == "torso_cuirass":
            # Deep plum cuirass with iconic aged-ivory V-chevron collar trim & royal purple chest diamond!
            c, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 5)
            # Front is centered around u = 0.50; V-chevron dips downward at u = 0.50
            du = np.abs(lu - 0.50)
            v_chev = 0.38 + 0.85 * du
            ivory_v = np.exp(-(((lv - v_chev) / 0.055) ** 2)) * np.clip((0.30 - du) * 14.0, 0.0, 1.0)
            purple_core = np.clip((0.76 - lv) * 10.0, 0.0, 1.0) * np.clip((lv - (v_chev + 0.05)) * 12.0, 0.0, 1.0) * np.clip((0.18 - du) * 16.0, 0.0, 1.0)
            royal = np.array([0.46, 0.16, 0.70], dtype=np.float32)
            c = c * (1.0 - purple_core[..., None]) + royal * purple_core[..., None]
            c = c * (1.0 - ivory_v[..., None]) + c_p * ivory_v[..., None]
            ao = np.clip(0.82 + 0.18 * (n_coarse - 0.3), 0.58, 1.0)
            ro = np.clip(0.76 + 0.10 * (n_fine - 0.5), 0.64, 0.90)
            ht += 0.16 * ivory_v

        elif role == "royal_tabard":
            # Vibrant royal amethyst-violet front banner with bold aged-parchment vertical side trim!
            c_p, h_p = _aged_parchment(lu, lv, seed + 7)
            purp_hi = np.array([0.48, 0.18, 0.72], dtype=np.float32)
            purp_lo = np.array([0.26, 0.08, 0.44], dtype=np.float32)
            t = np.clip(0.45 + 0.45 * (n_coarse - 0.5) + 0.16 * (1.0 - lv), 0.0, 1.0)
            c_v = purp_lo * (1.0 - t[..., None]) + purp_hi * t[..., None]
            # Gold-parchment dust wear flecks on royal purple cloth
            flecks = np.clip((n_fine - 0.74) * 5.0, 0.0, 1.0) * 0.35
            c_v = c_v * (1.0 - flecks[..., None]) + np.array([0.74, 0.62, 0.46], dtype=np.float32) * flecks[..., None]
            # Crisp ivory border edges on front/back faces (u near 0.0, 0.25, 0.50, 0.75 -> edges of 4-sided slab!)
            u_mod = (lu * 4.0) % 1.0
            border = np.clip((0.18 - np.minimum(u_mod, 1.0 - u_mod)) * 18.0, 0.0, 1.0)
            mid_bar = np.exp(-(((lv - 0.54) / 0.042) ** 2))
            trim = np.clip(np.maximum(border, mid_bar), 0.0, 1.0)
            c = c_v * (1.0 - trim[..., None]) + c_p * trim[..., None]
            ao = np.clip(0.84 + 0.16 * (n_coarse - 0.3), 0.60, 1.0)
            ro = np.clip(0.76 + 0.10 * (n_fine - 0.5), 0.64, 0.90)
            ht = 0.50 + 0.14 * trim + 0.08 * (h_p - 0.5)

        elif role == "cloak_panel":
            # Dramatic billowing burgundy-plum origami cloak panels with TWO bold horizontal aged-ivory trim bands!
            c_w, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 13)
            # In build_ptf_tube, lv=0 is shoulder (top), lv=1 is bottom hem!
            # Wait: verify! centers[0] is shoulder (lv~0), centers[-1] is bottom hem (lv~1)!
            band_hem = np.clip((lv - 0.80) * 18.0, 0.0, 1.0) * np.clip((0.95 - lv) * 25.0, 0.0, 1.0)
            band_mid = np.clip((lv - 0.52) * 20.0, 0.0, 1.0) * np.clip((0.65 - lv) * 20.0, 0.0, 1.0)
            bands = np.clip(band_hem + band_mid, 0.0, 1.0)
            # Vertical pleat fold shadow lines
            pleat = np.exp(-((((lu * 6.0) % 1.0) - 0.5) / 0.06) ** 2) * 0.32
            seam_l = np.exp(-(((lv - 0.52) / 0.015) ** 2)) + np.exp(-(((lv - 0.65) / 0.015) ** 2)) + np.exp(-(((lv - 0.80) / 0.015) ** 2))
            seam_l = np.clip(seam_l, 0.0, 1.0)
            c = c_w * (1.0 - bands[..., None]) + c_p * bands[..., None]
            c *= (1.0 - pleat[..., None] - 0.35 * seam_l[..., None])
            ao = np.clip(0.88 - 0.26 * pleat - 0.30 * seam_l, 0.45, 1.0)
            ro = np.clip(0.80 + 0.10 * (n_fine - 0.5), 0.70, 0.94)
            ht = ht + 0.14 * bands - 0.18 * seam_l

        elif role == "arm_cuffed":
            # Slender dusty plum arm with crisp aged-ivory parchment elbow & wrist cuff bands!
            c_w, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 17)
            cuff1 = np.clip((lv - 0.24) * 24.0, 0.0, 1.0) * np.clip((0.36 - lv) * 24.0, 0.0, 1.0)
            cuff2 = np.clip((lv - 0.74) * 24.0, 0.0, 1.0) * np.clip((0.86 - lv) * 24.0, 0.0, 1.0)
            cuffs = np.clip(cuff1 + cuff2, 0.0, 1.0)
            c = c_w * (1.0 - cuffs[..., None]) + c_p * cuffs[..., None]
            ao = np.clip(0.84 + 0.14 * (n_coarse - 0.4), 0.60, 1.0)
            ro = np.clip(0.76 + 0.10 * (n_fine - 0.5), 0.65, 0.90)
            ht += 0.18 * cuffs

        elif role == "finger_claw":
            # Articulated plum marionette claw finger ringed with TWO iconic aged-ivory knuckle bands!
            c_w, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 19)
            k1 = np.clip((lv - 0.26) * 26.0, 0.0, 1.0) * np.clip((0.38 - lv) * 26.0, 0.0, 1.0)
            k2 = np.clip((lv - 0.60) * 26.0, 0.0, 1.0) * np.clip((0.71 - lv) * 26.0, 0.0, 1.0)
            bands = np.clip(k1 + k2, 0.0, 1.0)
            c = c_w * (1.0 - bands[..., None]) + c_p * bands[..., None]
            # Slight darker sharpened claw tip
            tip_d = np.clip((lv - 0.80) * 5.0, 0.0, 1.0) * 0.22
            c *= (1.0 - tip_d[..., None])
            ao = np.clip(0.84 + 0.14 * (n_coarse - 0.4), 0.60, 1.0)
            ro = np.clip(0.74 + 0.10 * (n_fine - 0.5), 0.62, 0.88)
            ht += 0.20 * bands

        elif role == "leg_needle":
            # Tapered plum needle-leg with aged-parchment pointed boot tip at bottom (lv > 0.78)!
            c_w, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 23)
            tip_boot = np.clip((lv - 0.78) * 22.0, 0.0, 1.0)
            c = c_w * (1.0 - tip_boot[..., None]) + c_p * tip_boot[..., None]
            ao = np.clip(0.82 + 0.16 * (n_coarse - 0.4), 0.58, 1.0)
            ro = np.clip(0.76 + 0.10 * (n_fine - 0.5), 0.64, 0.90)
            ht += 0.12 * tip_boot

        elif role == "antenna_crown":
            # Slender banded plum/parchment antenna shaft (lv < 0.64) + GLOWING VIOLET CRYSTAL ORB (lv >= 0.64)!
            c_w, ht = _plum_wood(lu, lv, seed)
            c_p, _ = _aged_parchment(lu, lv, seed + 29)
            # Subtle parchment bands along shaft
            shaft_ring = np.clip(np.sin(lv * math.pi * 10.0) * 3.0, 0.0, 1.0) * 0.45
            c_shaft = c_w * (1.0 - shaft_ring[..., None]) + c_p * shaft_ring[..., None]

            # Crystal orb zone (lv >= 0.62)
            orb_mask = np.clip((lv - 0.62) * 28.0, 0.0, 1.0)
            v_edge = np.array([0.62, 0.14, 0.94], dtype=np.float32)
            v_core = np.array([0.92, 0.54, 1.00], dtype=np.float32)
            facet = 0.5 + 0.5 * np.sin(lu * math.pi * 8.0 + lv * math.pi * 6.0)
            c_orb = v_edge * (1.0 - facet[..., None] * 0.75) + v_core * (facet[..., None] * 0.75)

            c = c_shaft * (1.0 - orb_mask[..., None]) + c_orb * orb_mask[..., None]
            em = c_orb * (orb_mask * (0.68 + 0.32 * facet))[..., None]
            ro = 0.78 * (1.0 - orb_mask) + 0.12 * orb_mask
            ao = np.where(orb_mask > 0.5, 1.0, 0.85)

        elif role == "glow_eye":
            # Radiant glowing violet-orchid marionette crystal eye with bright specular core!
            du = (lu - 0.50) / 0.28
            dv = (lv - 0.50) / 0.34
            r = np.sqrt(du * du + dv * dv)
            core = np.clip(1.0 - r * 0.72, 0.0, 1.0)
            rim = np.clip((r - 0.78) * 4.0, 0.0, 1.0)
            v_deep = np.array([0.48, 0.10, 0.82], dtype=np.float32)
            v_mid  = np.array([0.74, 0.22, 0.98], dtype=np.float32)
            v_hi   = np.array([0.97, 0.74, 1.00], dtype=np.float32)
            c = v_deep * (1.0 - core[..., None]) + v_mid * core[..., None]
            c = c * (1.0 - (core ** 2.2)[..., None]) + v_hi * ((core ** 2.2)[..., None])
            c *= (1.0 - 0.55 * rim[..., None])
            em = c * (0.62 + 0.38 * core)[..., None] * (1.0 - 0.5 * rim)[..., None]
            ro = np.full_like(lu, 0.08)
            ao = np.ones_like(lu)

        albedo[y0:y1, x0:x1] = np.clip(c, 0.0, 1.0)
        ao_map[y0:y1, x0:x1] = np.clip(ao, 0.0, 1.0)
        rough_map[y0:y1, x0:x1] = np.clip(ro, 0.04, 1.0)
        metal_map[y0:y1, x0:x1] = np.clip(me, 0.0, 1.0)
        height_map[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Convert height_map -> OpenGL tangent-space Normal map (+X right, +Y up)
    strength = 2.6
    gx = np.zeros_like(height_map)
    gy = np.zeros_like(height_map)
    gx[:, 1:-1] = (height_map[:, 2:] - height_map[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height_map[:-2, :] - height_map[2:, :]) * 0.5 * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(height_map)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    normal_rgb = np.stack([0.5 * (nx / nlen) + 0.5, 0.5 * (ny / nlen) + 0.5, 0.5 * (nz / nlen) + 0.5], axis=-1)
    orm_rgb = np.stack([ao_map, rough_map, metal_map], axis=-1)

    paths = {
        "albedo": TEX_DIR / f"{MODEL_NAME}_albedo.png",
        "orm": TEX_DIR / f"{MODEL_NAME}_orm.png",
        "normal": TEX_DIR / f"{MODEL_NAME}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_NAME}_emissive.png",
    }
    Image.fromarray(np.clip(albedo * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB").save(paths["albedo"], optimize=True)
    Image.fromarray(np.clip(orm_rgb * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB").save(paths["orm"], optimize=True)
    Image.fromarray(np.clip(normal_rgb * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB").save(paths["normal"], optimize=True)
    Image.fromarray(np.clip(emissive * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB").save(paths["emissive"], optimize=True)
    return paths


# ---------------------------------------------------------------------------
# Assemble Blender Object, Normalize, Bake Single-Material OPAQUE PBR & Export GLB
# ---------------------------------------------------------------------------
def build_and_export_glb(mb: MeshBuilder, tex_paths: dict) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = 1.0 / max(max_x - min_x, max_y - min_y, max_z - min_z)

    norm_verts = [((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale) for v in mb.verts]

    mesh = bpy.data.meshes.new(MODEL_NAME)
    mesh.from_pydata(norm_verts, [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly, f_uvs, sm in zip(mesh.polygons, mb.face_uvs, mb.face_smooth):
        poly.use_smooth = sm
        for li, uv in zip(poly.loop_indices, f_uvs):
            uv_layer.data[li].uv = uv
    mesh.update()

    obj = bpy.data.objects.new(MODEL_NAME, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj["model"] = MODEL_NAME
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_Antennarch")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def add_img(path: Path, colorspace: str, loc: tuple):
        img = bpy.data.images.load(str(path))
        img.colorspace_settings.name = colorspace
        img.pack()
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.location = loc
        return node

    n_alb = add_img(tex_paths["albedo"], "sRGB", (-600, 320))
    n_orm = add_img(tex_paths["orm"], "Non-Color", (-600, 40))
    n_nrm = add_img(tex_paths["normal"], "Non-Color", (-600, -240))
    n_emi = add_img(tex_paths["emissive"], "sRGB", (-600, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-320, 40)
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])

    ao_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ao_grp.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = ao_grp
    ao_node.location = (-80, 260)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-320, -240)
    nrm_map.inputs["Strength"].default_value = 1.0
    nt.links.new(n_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(n_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.9

    mesh.materials.append(mat)

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_OUT),
        export_format="GLB",
        export_extras=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_apply=True,
    )

    return {
        "scale_applied": round(scale, 6),
        "raw_tris_built": len(mb.faces),
        "raw_verts_built": len(mb.verts),
    }


# ---------------------------------------------------------------------------
# Run All 3 Mandatory Validators
# ---------------------------------------------------------------------------
def run_validators() -> dict:
    r_sculpt = subprocess.run(
        ["node", str(CHECK_SCULPT), str(GLB_OUT)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    r_vendor = subprocess.run(
        ["node", str(CHECK_VENDOR), str(GLB_OUT)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    r_pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_OUT), "--model", MODEL_NAME, "--expected-assemblies", "1"],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    pf_out = r_pf.stdout
    pf_json = json.loads(pf_out[pf_out.find("{"):pf_out.rfind("}") + 1])
    PREFLIGHT_OUT.write_text(json.dumps(pf_json, indent=2) + "\n")
    return {
        "check_sculpt_exit": r_sculpt.returncode,
        "check_sculpt_stdout": [line for line in r_sculpt.stdout.strip().splitlines() if line.strip()],
        "check_vendor_exit": r_vendor.returncode,
        "check_vendor_stdout": r_vendor.stdout.strip(),
        "preflight": pf_json,
    }


# ---------------------------------------------------------------------------
# Proof Sheet Renderer (Color & Rec.709 Grayscale + BOPIS Cart 2.0m Comparison)
# ---------------------------------------------------------------------------
def _to_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), "RGB")


def _setup_studio_scene(samples: int = 28, res: int = 560):
    bpy.ops.wm.read_factory_settings(use_empty=True)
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
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.216, 0.216, 0.216, 1.0)
    bg.inputs[1].default_value = 0.85

    lights = [
        ("Key",  (-1.8, -2.2, 2.3), 180.0, 1.5, (1.00, 0.98, 0.96)),
        ("Fill", ( 2.2, -1.6, 1.5),  85.0, 2.2, (0.94, 0.96, 1.00)),
        ("Rim",  ( 0.6,  2.4, 2.1), 115.0, 1.5, (0.98, 0.97, 1.00)),
    ]
    for lname, loc, energy, size, col in lights:
        ld = bpy.data.lights.new(lname, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = col
        lo = bpy.data.objects.new(lname, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        d = Vector((0.0, 0.0, 0.50)) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 55.0
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_proof_sheet(val_info: dict):
    tmp = Path(tempfile.mkdtemp(prefix=f"{MODEL_NAME}_proof_"))
    panel_sz = 560

    # 1. Studio turnarounds of new sculpt
    scene, cam = _setup_studio_scene(samples=28, res=panel_sz)
    bpy.ops.import_scene.gltf(filepath=str(GLB_OUT))

    views = [
        ("matched_3q", Vector((-0.58, -1.86, 0.58)), Vector((0.0, 0.0, 0.49))),
        ("front",      Vector(( 0.00, -1.96, 0.54)), Vector((0.0, 0.0, 0.49))),
        ("side_back",  Vector(( 1.38,  1.42, 0.68)), Vector((0.0, 0.0, 0.49))),
    ]
    renders = {}
    for vname, loc, tgt in views:
        cam.location = loc
        cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
        outp = tmp / f"{vname}.png"
        scene.render.filepath = str(outp)
        bpy.ops.render.render(write_still=True)
        renders[vname] = Image.open(outp).convert("RGB")

    # 2. BOPIS Cart 2.0m Side-by-Side Comparison (LEFT: Original 3,198t attic.glb, RIGHT: New sculpt)
    scene, cam = _setup_studio_scene(samples=24, res=panel_sz)
    cam.data.lens_unit = "FOV"
    cam.data.angle = math.radians(75.0)
    cam.location = Vector((0.0, -2.00, 0.95))
    cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()

    shelf_mat = bpy.data.materials.new("ShelfWhite")
    shelf_mat.use_nodes = True
    bs = shelf_mat.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (0.82, 0.82, 0.82, 1.0)
    bs.inputs["Roughness"].default_value = 0.88

    def add_box(name, loc, dim):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        b = bpy.context.active_object
        b.name = name
        b.scale = dim
        b.data.materials.append(shelf_mat)

    shelf_z = 0.64
    add_box("ShelfBottom", (0.0, 0.05, shelf_z - 0.025), (2.20, 0.90, 0.05))
    add_box("ShelfTop",    (0.0, 0.05, shelf_z + 0.88),  (2.20, 0.90, 0.05))
    add_box("ShelfBack",   (0.0, 0.48, shelf_z + 0.42),  (2.20, 0.05, 0.92))

    pre_objs = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ORIG_PACK_GLB))
    new_objs = [o for o in bpy.data.objects if o not in pre_objs]
    keep = set()
    for o in new_objs:
        if MODEL_NAME in o.name.lower():
            stack = [o]
            while stack:
                cur = stack.pop()
                keep.add(cur)
                stack.extend(cur.children)
    for o in new_objs:
        if o not in keep:
            bpy.data.objects.remove(o, do_unlink=True)

    orig_meshes = [o for o in keep if o.type == "MESH"]
    dg = bpy.context.evaluated_depsgraph_get()
    obmin = Vector((1e9, 1e9, 1e9))
    obmax = Vector((-1e9, -1e9, -1e9))
    for o in orig_meshes:
        me = o.evaluated_get(dg).to_mesh()
        for v in me.vertices:
            p = o.matrix_world @ v.co
            for k in range(3):
                obmin[k] = min(obmin[k], p[k])
                obmax[k] = max(obmax[k], p[k])
        o.evaluated_get(dg).to_mesh_clear()
    odims = obmax - obmin
    omax = max(odims)
    ocx, ocy, ocz = 0.5 * (obmin.x + obmax.x), 0.5 * (obmin.y + obmax.y), obmin.z
    oroot = bpy.data.objects.new("ORIG_ROOT", None)
    scene.collection.objects.link(oroot)
    for o in keep:
        if o.parent is None or o.parent not in keep:
            o.parent = oroot
            o.matrix_parent_inverse = oroot.matrix_world.inverted()
    osc = MAX_M / omax
    oroot.scale = (osc, osc, osc)
    oroot.location = (-0.38 - ocx * osc, -ocy * osc, shelf_z - ocz * osc)

    pre_objs2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(GLB_OUT))
    n_objs = [o for o in bpy.data.objects if o not in pre_objs2]
    for o in n_objs:
        if o.parent is None:
            o.scale = (MAX_M, MAX_M, MAX_M)
            o.location = (+0.38, 0.0, shelf_z)

    out_cart = tmp / "bopis_cart.png"
    scene.render.filepath = str(out_cart)
    bpy.ops.render.render(write_still=True)
    renders["bopis_cart"] = Image.open(out_cart).convert("RGB")

    # 3. Compose 5×2 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
    ref = Image.open(REF_IMG).convert("RGB")
    ref.thumbnail((panel_sz, panel_sz), Image.Resampling.LANCZOS)
    ref_sq = Image.new("RGB", (panel_sz, panel_sz), (128, 128, 128))
    ref_sq.paste(ref, ((panel_sz - ref.width) // 2, (panel_sz - ref.height) // 2))

    pf = val_info["preflight"]
    tris = pf["triangles"]
    red_pct = 100.0 * (1.0 - tris / ORIG_TRIS)

    pad = 16
    hdr_h = 88
    lbl_h = 34
    cols = 5
    W = pad + cols * (panel_sz + pad)
    H = hdr_h + 2 * (lbl_h + panel_sz + pad) + pad
    sheet = Image.new("RGB", (W, H), (22, 26, 36))
    draw = ImageDraw.Draw(sheet)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
        f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
        f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        f_title = f_sub = f_lbl = ImageFont.load_default()

    draw.rectangle([0, 0, W, hdr_h], fill=(16, 20, 30))
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(168, 72, 232))
    draw.text(
        (24, 14),
        f"{DISPLAY_NAME} ({MODEL_NAME}, Gallery #{GALLERY_ID}, {CATEGORY}) — Neon Vendor Sculpt ({tris:,} tris · -{red_pct:.1f}% vs {ORIG_TRIS:,} · 1 OPAQUE PBR · 4×1K)",
        fill=(242, 245, 252), font=f_title,
    )
    draw.text(
        (24, 52),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · {BLEED_PX}px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
        fill=(166, 178, 204), font=f_sub,
    )

    panels = [
        (f"Gallery Reference ({MODEL_NAME}.jpg)", ref_sq),
        ("New Sculpt — Matched 3/4", renders["matched_3q"]),
        ("New Sculpt — Front (-Y)", renders["front"]),
        ("New Sculpt — Turned Rear/Side 3/4", renders["side_back"]),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", renders["bopis_cart"]),
    ]

    for row_i, is_luma in enumerate([False, True]):
        y_lbl = hdr_h + pad + row_i * (lbl_h + panel_sz + pad)
        y_img = y_lbl + lbl_h
        for col_i, (label, img) in enumerate(panels):
            x = pad + col_i * (panel_sz + pad)
            draw.rectangle([x, y_lbl, x + panel_sz, y_lbl + lbl_h], fill=(32, 38, 52))
            lbl_txt = f"{label} [Luma]" if is_luma else label
            draw.text((x + 12, y_lbl + 8), lbl_txt, fill=(224, 230, 242), font=f_lbl)
            p_im = _to_luma(img) if is_luma else img.copy()
            if col_i == 4:
                pdraw = ImageDraw.Draw(p_im)
                tag_l = f"LEFT: Original ({ORIG_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"
                tag_r = f"RIGHT: New ({tris:,}t)" if not is_luma else "RIGHT: New (Luma)"
                pdraw.rectangle([10, panel_sz - 34, 228, panel_sz - 8], fill=(16, 20, 30), outline=(168, 72, 232))
                pdraw.text((18, panel_sz - 29), tag_l, fill=(235, 240, 250), font=f_lbl)
                pdraw.rectangle([panel_sz - 208, panel_sz - 34, panel_sz - 10, panel_sz - 8], fill=(16, 20, 30), outline=(168, 72, 232))
                pdraw.text((panel_sz - 198, panel_sz - 29), tag_r, fill=(235, 240, 250), font=f_lbl)
            sheet.paste(p_im, (x, y_img))

    sheet.save(PROOF_OUT, optimize=True)
    print(f"Done! Proof sheet saved to: {PROOF_OUT}")


def write_metrics(mb: MeshBuilder, val_info: dict):
    pf = val_info["preflight"]
    tris = pf["triangles"]
    metrics = {
        "asset": MODEL_NAME,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_ID,
        "category": CATEGORY,
        "home": HOME_ZONE,
        "source_pack": "scenery/attic.glb",
        "max_m": MAX_M,
        "glass_nodes": 0,
        "model": MODEL_NAME,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf["root_node_name"],
        "expected_assemblies": 1,
        "triangles": tris,
        "raw_gltf_vertices": pf["raw_vertices"],
        "welded_1e5_vertices": pf["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf["welded_topology"]["welded_shells"],
        "materials": pf["scene_counts"]["materials"],
        "material_names": ["M_Antennarch"],
        "alpha_modes": pf["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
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
            "exit_code": val_info["check_sculpt_exit"],
            "stdout": val_info["check_sculpt_stdout"],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": val_info["check_vendor_exit"],
            "stdout": val_info["check_vendor_stdout"],
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_TRIS,
            "new_triangles": tris,
            "triangle_reduction_pct": round(100.0 * (1.0 - tris / ORIG_TRIS), 2),
            "original_dims_blender_xyz": [0.8408, 0.4052, 1.0],
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": mb.shells_meta,
    }
    METRICS_OUT.write_text(json.dumps(metrics, indent=2) + "\n")


def main():
    print(f"Building {DISPLAY_NAME} ({MODEL_NAME})...")
    mb, layout = build_antennarch_mesh()
    min_gap = verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    print(f"Atlas verified: {len(layout)} tiles, min gutter gap = {min_gap:.1f}px")

    tex_paths = paint_textures(layout, mb.shells_meta)
    build_info = build_and_export_glb(mb, tex_paths)
    print(f"Exported {GLB_OUT} ({GLB_OUT.stat().st_size:,} bytes, {build_info['raw_tris_built']} tris)")

    val_info = run_validators()
    pf = val_info["preflight"]
    print(f"check-sculpt exit: {val_info['check_sculpt_exit']}")
    print(f"check-vendor-mesh: {val_info['check_vendor_stdout']}")
    print(f"neon_preflight all_passed: {pf['all_passed']} ({sum(pf['checks'].values())}/{len(pf['checks'])})")
    if not pf["all_passed"]:
        for k, v in pf["checks"].items():
            if not v:
                print(f"  FAIL: {k}")

    write_metrics(mb, val_info)
    render_proof_sheet(val_info)


if __name__ == "__main__":
    main()
