#!/usr/bin/env python3
"""
Save Sparky — Neon Vendor Replacement Sculpt: Nod Corker (`nod_corker`)
Gallery #523 · Home: oddle · Original: scenery/attic.glb (4,822 tris, max_m=0.699)

Produces a crisp, single-draw-call OPAQUE PBR low-poly sculpt (~1,900 tris, >60% reduction)
matching `casting/refs/nod_corker.jpg` & `scenery/attic.glb` with:
  - 100% watertight outward-wound manifold shells, 0 opposing normals, 0 self-intersections
  - 1 single connected contact assembly (`expected_assemblies: 1`), Z_min == 0.0, max_extent == 1.0
  - Canonical orientation facing -Y Blender (+Z glTF), exact root node `nod_corker`
  - 4×1024×1024 packed PNGs (albedo, ORM, normal, emissive) with 6px UV gutter dilation
  - Cycles proof sheet (Color & Rec.709 Grayscale + BOPIS Cart 2.0m side-by-side vs attic.glb)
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

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[7]  # .../esper-elfy-bopis
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/nod_corker.jpg"
ORIG_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"

MODEL_NAME = "nod_corker"
DISPLAY_NAME = "Nod Corker"
GALLERY_ID = 523
CATEGORY = "Oddle"
HOME_ZONE = "oddle"
ORIG_TRIS = 4822
MAX_M = 0.699
TEX_RES = 1024
BLEED_PX = 6

TEX_DIR = SCRIPT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
GLB_OUT = SCRIPT_DIR / f"{MODEL_NAME}.glb"
PROOF_OUT = SCRIPT_DIR / "proof_sheet.png"
METRICS_OUT = SCRIPT_DIR / "metrics.json"
PREFLIGHT_OUT = SCRIPT_DIR / "preflight.json"


# ---------------------------------------------------------------------------
# Atlas Layout (31 Shells, Non-Overlapping Tiles with >= 14px Gutters for 6px Bleed)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    Returns {shell_name: (u0, v0, u1, v1)} in [0, 1]^2 with >= 15px separation between
    every pair of tiles so 6px dilation never bleeds across islands.
    """
    rows = [
        # Row 0 (top, tall hero tiles): v in [0.748, 0.986]
        (0.748, 0.986, [
            ("body", 1.35),
            ("vest", 1.15),
            ("cap_cone", 1.15),
            ("cap_brim", 1.00),
            ("flask", 1.00),
        ]),
        # Row 1: v in [0.542, 0.732]
        (0.542, 0.732, [
            ("eye", 1.15),
            ("tail", 1.10),
            ("brow_fold", 1.00),
            ("cap_bell", 0.90),
            ("vapor_main", 1.05),
            ("vapor_curl", 0.85),
        ]),
        # Row 2: v in [0.352, 0.526]
        (0.352, 0.526, [
            ("arm_r", 1.00),
            ("arm_l", 1.00),
            ("hand_r", 0.95),
            ("hand_l", 0.95),
            ("pack_base", 1.05),
            ("pack_band", 1.05),
            ("strap_r", 0.90),
            ("strap_l", 0.90),
        ]),
        # Row 3: v in [0.180, 0.336]
        (0.180, 0.336, [
            ("vial_0", 1.00),
            ("vial_1", 1.00),
            ("vial_2", 1.00),
            ("vial_3", 1.00),
            ("toggle_0", 0.90),
            ("toggle_1", 0.90),
            ("toggle_2", 0.90),
        ]),
        # Row 4 (bottom): v in [0.014, 0.164]
        (0.014, 0.164, [
            ("cork_0", 1.00),
            ("cork_1", 1.00),
            ("cork_2", 1.00),
            ("cork_3", 1.00),
            ("rfin_0", 0.95),
            ("rfin_1", 0.95),
        ]),
    ]

    layout = {}
    margin_u = 0.014
    gap_u = 0.0155  # ~15.9 px at 1024
    for v0, v1, items in rows:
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
            assert gap >= 2.0 * bleed_px + 1.0, f"Tiles {n1} & {n2} gap {gap:.1f}px < {2*bleed_px+1}px"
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
        flat_all: bool = False,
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
                sm_wall = not flat_all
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

    def add_closed_loop_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        flat_all: bool = False,
    ):
        n_rings = len(rings_pts)
        n_seg = len(rings_pts[0])
        assert n_rings >= 3 and n_seg >= 3
        pts = []
        for r in rings_pts:
            assert len(r) == n_seg
            pts.extend(r)

        tris = []
        uvs = []
        smooth = []
        sm_wall = not flat_all
        for r in range(n_rings):
            rn = (r + 1) % n_rings
            u0 = r / n_rings
            u1 = (r + 1) / n_rings
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                v0 = s / n_seg
                v1 = (s + 1) / n_seg
                a = r * n_seg + s
                b = rn * n_seg + s
                c = rn * n_seg + sn
                d = r * n_seg + sn
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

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
    n_seg: int = 6,
    up_hint: Vector = Vector((0.0, -1.0, 0.0)),
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    squircle_p: float = 2.0,
    phase: float = 0.0,
    bot_tip: Vector = None,
    top_tip: Vector = None,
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
            ca, sa = math.cos(ang), math.sin(ang)
            if abs(squircle_p - 2.0) > 1e-3:
                ex = 2.0 / squircle_p
                cx = math.copysign(abs(ca) ** ex, ca)
                cy = math.copysign(abs(sa) ** ex, sa)
            else:
                cx, cy = ca, sa
            ring.append(centers[i] + right * (rx * cx) + up * (ry * cy))
        rings.append(ring)

    mb.add_lofted_tube(
        name, role, rings,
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
    n_seg: int = 8,
    n_rings: int = 4,
    flat_caps: bool = False,
    flat_all: bool = False,
):
    """
    Ovoid where u=0.5 faces -Y (front) when rot_euler=(0,0,0)!
    ang = pi/2 + 2*pi*s/n_seg -> s=0: +Y (back seam), s=n_seg/2 (u=0.5): -Y (front center!).
    """
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-74.0 + 148.0 * i / (n_rings - 1)) for i in range(n_rings)]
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
    n_seg: int = 10,
    flat_caps: bool = True,
    flat_all: bool = False,
    bot_z: float = None,
    top_z: float = None,
):
    """
    Revolved solid around local +Z where u=0.5 faces -Y (front!).
    profile_zr: list of (z, rx, ry) or (z, r).
    """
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
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg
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
# Sculpt Nod Corker Geometry (Canonical -Y facing, sleepy cyclops dream-bottler!)
# ---------------------------------------------------------------------------
def build_nod_corker_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. SLEEPY VELVETY LILAC-GRAY CYCLOPS GHOST BODY (`body`) + CURLED GENIE TAIL (`tail`)!
    # Vertical plump egg/ghost silhouette tilting slightly left-forward like nod_corker.jpg!
    body_rings = []
    body_prof = [
        # (cx, cy, cz, rx, ry)
        (+0.030, +0.022, 0.195, 0.105, 0.095),  # lower hip tapering into genie tail
        (+0.015, +0.010, 0.305, 0.155, 0.140),  # plump belly inside vest
        (+0.000, +0.000, 0.435, 0.168, 0.152),  # upper chest
        (-0.014, -0.008, 0.560, 0.162, 0.148),  # face / cyclops eye level!
        (-0.022, -0.004, 0.675, 0.146, 0.136),  # forehead under nightcap
        (-0.012, +0.012, 0.758, 0.105, 0.098),  # upper skull nestled inside nightcap!
    ]
    n_seg_body = 10
    for cx, cy, cz, rx, ry in body_prof:
        ring = []
        for s in range(n_seg_body):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_body  # u=0.5 -> -Y (front center!)
            ring.append(Vector((cx + rx * math.cos(ang), cy + ry * math.sin(ang), cz)))
        body_rings.append(ring)
    mb.add_lofted_tube(
        "body", "ghost_skin", body_rings,
        flat_caps=False, flat_all=False,
        bot_cap_pt=Vector((+0.032, +0.025, 0.160)),
        top_cap_pt=Vector((-0.005, +0.018, 0.790)),
    )

    # Curled Genie Wisp Tail (`tail`) sweeping down from lower belly & curling gracefully forward-left!
    # Grounded cleanly on its lowest curve (`Z ~ 0.000`, normalized later to exact Z_min == 0.000).
    tail_pts = [
        Vector((+0.025, +0.018, 0.255)),  # rooted deeply inside body belly
        Vector((+0.038, +0.020, 0.155)),  # tapering lower curve
        Vector((+0.018, +0.006, 0.075)),  # curving toward -X
        Vector((-0.042, -0.018, 0.038)),  # bottom ground-touching loop!
        Vector((-0.096, -0.032, 0.058)),  # curling forward-up!
        Vector((-0.095, -0.030, 0.102)),  # cute upward curl tip
    ]
    tail_rad = [
        (0.092, 0.084),
        (0.068, 0.062),
        (0.044, 0.040),
        (0.028, 0.026),
        (0.017, 0.016),
        (0.008, 0.008),
    ]
    build_ptf_tube(
        mb, "tail", "ghost_skin",
        tail_pts, tail_rad,
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=False, flat_all=False,
        top_tip=Vector((-0.080, -0.026, 0.118)),
    )

    # 2. GIANT SLEEPY CYCLOPS EYE (`eye`) + DIAGONAL DROOPING VELVETY BROW-LID FOLD (`brow_fold`)!
    EYE_C = Vector((-0.028, -0.104, 0.596))
    build_ovoid(
        mb, "eye", "cyclops_eye",
        center=EYE_C, radii=(0.094, 0.070, 0.064),
        rot_euler=(math.radians(4.0), math.radians(-10.0), math.radians(-10.0)),
        n_seg=10, n_rings=4, flat_caps=False, flat_all=False,
    )

    # Diagonal heavy drooping brow-fold sloping down toward viewer's LEFT (-X), half-hooding the eye!
    brow_pts = [
        Vector((-0.182, -0.092, 0.542)),  # heavy outer-left overhang lip!
        Vector((-0.122, -0.145, 0.602)),  # diagonal lid shading left side of eye
        Vector((-0.050, -0.162, 0.646)),  # mid-eye sleepy crease
        Vector((+0.030, -0.152, 0.660)),  # right upper brow arch
        Vector((+0.102, -0.112, 0.632)),  # blending cleanly back into right temple
        Vector((+0.122, -0.045, 0.602)),  # anchored into side of head
    ]
    brow_rad = [
        (0.024, 0.020),
        (0.032, 0.025),
        (0.034, 0.025),
        (0.030, 0.023),
        (0.025, 0.019),
        (0.018, 0.016),
    ]
    build_ptf_tube(
        mb, "brow_fold", "ghost_skin",
        brow_pts, brow_rad,
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=False, flat_all=False,
        bot_tip=Vector((-0.198, -0.072, 0.522)),
    )

    # 3. QUILTED CREAM-IVORY SLEEVELESS VEST (`vest`) + 3 HORIZONTAL FROG-LOOP TOGGLES (`toggle_0..2`)!
    vest_rings = []
    vest_prof = [
        # (cx, cy, cz, rx, ry) — wraps plump belly cleanly with cute flared lower hem
        (+0.018, +0.012, 0.228, 0.172, 0.152),  # bottom quilted hem
        (+0.010, +0.008, 0.305, 0.182, 0.162),  # plush lower belly
        (+0.002, +0.004, 0.388, 0.184, 0.164),  # mid chest
        (-0.004, +0.000, 0.455, 0.175, 0.156),  # upper vest edge
        (-0.008, +0.002, 0.488, 0.156, 0.142),  # collar lip hugging body
    ]
    n_seg_vest = 10
    for cx, cy, cz, rx, ry in vest_prof:
        ring = []
        for s in range(n_seg_vest):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg_vest
            # Slight downward dip in front-left matching quilted jacket drape
            z_dip = -0.012 * max(0.0, -math.sin(ang))
            ring.append(Vector((cx + rx * math.cos(ang), cy + ry * math.sin(ang), cz + z_dip)))
        vest_rings.append(ring)
    mb.add_lofted_tube(
        "vest", "quilted_cream", vest_rings,
        flat_caps=True, flat_all=False,
    )

    # 3 Chunky Horizontal Cream Frog-Loop Toggle Clasps (`toggle_0..2`) down front center of vest!
    for ti, tz in enumerate([0.422, 0.352, 0.282]):
        ty = -0.154 - 0.006 * (1 - abs(ti - 1))
        tx = -0.022 + 0.006 * ti
        build_ptf_tube(
            mb, f"toggle_{ti}", "cream_toggle",
            [
                Vector((tx - 0.052, ty + 0.016, tz)),
                Vector((tx,         ty - 0.010, tz)),
                Vector((tx + 0.052, ty + 0.012, tz)),
            ],
            [(0.014, 0.011), (0.017, 0.013), (0.014, 0.011)],
            n_seg=5, up_hint=Vector((0.0, 0.0, 1.0)),
            flat_caps=False, flat_all=False,
        )

    # 4. QUILTED CREAM-IVORY NIGHTCAP (`cap_brim`, `cap_cone`) + ANTIQUE BRASS BELL FINIAL (`cap_bell`)!
    # Puffy rolled diamond-quilted cap cuff sitting slightly angled back-right atop forehead!
    brim_center = Vector((+0.016, +0.018, 0.722))
    brim_rot = Euler((math.radians(22.0), math.radians(24.0), math.radians(-8.0)), "XYZ").to_matrix()
    brim_rings = []
    n_brim_r = 10
    n_brim_s = 6
    for i in range(n_brim_r):
        ang = 2.0 * math.pi * i / n_brim_r
        ca, sa = math.cos(ang), math.sin(ang)
        rc = Vector((0.150 * ca, 0.142 * sa, 0.0))
        r_out = Vector((ca, sa, 0.0)).normalized()
        r_up = Vector((0.0, 0.0, 1.0))
        ring = []
        for s in range(n_brim_s):
            phi = 2.0 * math.pi * s / n_brim_s
            p_loc = rc + r_out * (0.032 * math.cos(phi)) + r_up * (0.036 * math.sin(phi))
            ring.append(brim_center + brim_rot @ p_loc)
        brim_rings.append(ring)
    mb.add_closed_loop_tube("cap_brim", "quilted_cream", brim_rings, flat_all=False)

    # Long drooping diamond-quilted sleeping cap cone sweeping up & gracefully down to +X!
    cap_pts = [
        Vector((+0.025, +0.022, 0.715)),  # base rooted inside skull/brim
        Vector((+0.095, +0.038, 0.798)),  # plump upper cone rising right
        Vector((+0.205, +0.052, 0.858)),  # crest of nightcap arch!
        Vector((+0.312, +0.062, 0.855)),  # bending over toward +X
        Vector((+0.392, +0.066, 0.785)),  # drooping downward
        Vector((+0.428, +0.068, 0.682)),  # tapering tail
        Vector((+0.456, +0.068, 0.592)),  # narrow tip entering brass finial!
    ]
    cap_rad = [
        (0.148, 0.142),
        (0.132, 0.126),
        (0.106, 0.102),
        (0.082, 0.078),
        (0.056, 0.054),
        (0.032, 0.031),
        (0.015, 0.015),
    ]
    build_ptf_tube(
        mb, "cap_cone", "quilted_cream",
        cap_pts, cap_rad,
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=False, flat_all=False,
    )

    # Polished Antique Brass Pear-Drop Bell Finial (`cap_bell`) hanging straight down from nightcap tip!
    bell_top = Vector((+0.456, +0.068, 0.598))
    build_z_lathe(
        mb, "cap_bell", "antique_brass",
        center_base=bell_top,
        profile_zr=[
            (-0.102, 0.024),  # rounded brass drop bottom
            (-0.076, 0.040),  # widest pear-bell belly!
            (-0.042, 0.024),  # slender bell waist
            (-0.016, 0.016),  # collar neck
            (+0.006, 0.021),  # flared brass ferrule clasping cap tip!
        ],
        rot_euler=(0.0, math.radians(-8.0), 0.0),
        n_seg=8, flat_caps=False, flat_all=False,
        bot_z=-0.114, top_z=+0.014,
    )

    # 5. CHUBBY VELVETY ARMS (`arm_r`, `hand_r`, `rfin_0..1`, `arm_l`, `hand_l`)!
    # RIGHT ARM (-X, viewer's LEFT): extended outward gripping the glowing dream-flask neck!
    FLASK_BASE = Vector((-0.348, -0.078, 0.215))
    arm_r_pts = [
        Vector((-0.125, -0.010, 0.448)),  # shoulder rooted in body/vest
        Vector((-0.188, -0.035, 0.442)),  # chubby upper arm
        Vector((-0.248, -0.060, 0.452)),  # curving slightly up to flask neck
        Vector((-0.302, -0.078, 0.472)),  # wrist meeting hand_r
    ]
    build_ptf_tube(
        mb, "arm_r", "ghost_skin",
        arm_r_pts,
        [(0.056, 0.052), (0.048, 0.045), (0.044, 0.041), (0.038, 0.035)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=False, flat_all=False,
    )
    # Plump right paw gripping flask neck + 2 cute wrapping fingers (`rfin_0`, `rfin_1`)!
    palm_r = Vector((-0.312, -0.095, 0.478))
    build_ovoid(
        mb, "hand_r", "ghost_skin",
        center=palm_r, radii=(0.044, 0.034, 0.040),
        rot_euler=(0.0, math.radians(10.0), math.radians(-18.0)),
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )
    # Two curled chubby fingers wrapping around the outer (-X) side of the flask neck!
    for fi, fz in enumerate([0.495, 0.460]):
        build_ptf_tube(
            mb, f"rfin_{fi}", "ghost_skin",
            [
                Vector((-0.312, -0.092, fz)),
                Vector((-0.348, -0.098, fz + 0.004)),
                Vector((-0.376, -0.082, fz - 0.008)),
            ],
            [(0.017, 0.015), (0.016, 0.014), (0.012, 0.011)],
            n_seg=4, up_hint=Vector((0.0, 0.0, 1.0)),
            flat_caps=False, flat_all=False,
        )

    # LEFT ARM (+X, viewer's RIGHT): bent upward with cute sleepy paw resting right beside his cheek!
    arm_l_pts = [
        Vector((+0.132, -0.010, 0.452)),  # left shoulder rooted in body/vest
        Vector((+0.185, -0.042, 0.485)),  # bent elbow sticking slightly out
        Vector((+0.168, -0.088, 0.548)),  # curving inward toward cheek
        Vector((+0.118, -0.125, 0.578)),  # wrist tucked right by face!
    ]
    build_ptf_tube(
        mb, "arm_l", "ghost_skin",
        arm_l_pts,
        [(0.052, 0.048), (0.046, 0.042), (0.042, 0.038), (0.036, 0.034)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=False, flat_all=False,
    )
    build_ovoid(
        mb, "hand_l", "ghost_skin",
        center=Vector((+0.092, -0.135, 0.585)),
        radii=(0.046, 0.034, 0.042),
        rot_euler=(math.radians(-10.0), math.radians(-18.0), math.radians(22.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )

    # 6. BROWN LEATHER BACKPACK HARNESS (`pack_base`, `pack_band`, `strap_r/l`) + 4 CORKED VIALS!
    # Angled proudly on his back-right (+X, +Y) so all 4 corked vials fan out crisply in Front & 3/4 views!
    VIAL_ROT = Euler((math.radians(-12.0), math.radians(28.0), math.radians(24.0)), "XYZ").to_matrix()
    PACK_C = Vector((+0.212, +0.095, 0.468))

    # Curved stitched leather cradle base (`pack_base`) holding the bottoms of all 4 vials
    base_pts = [
        PACK_C + VIAL_ROT @ Vector((-0.095, -0.032, -0.095)),
        PACK_C + VIAL_ROT @ Vector((-0.032, +0.010, -0.095)),
        PACK_C + VIAL_ROT @ Vector((+0.032, +0.012, -0.095)),
        PACK_C + VIAL_ROT @ Vector((+0.098, -0.020, -0.095)),
    ]
    build_ptf_tube(
        mb, "pack_base", "saddle_leather",
        base_pts,
        [(0.028, 0.034), (0.032, 0.038), (0.032, 0.038), (0.028, 0.034)],
        n_seg=6, up_hint=VIAL_ROT @ Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False, squircle_p=3.0,
    )

    # Upper leather retaining strap (`pack_band`) cinching across the middle of all 4 vials
    band_pts = [
        PACK_C + VIAL_ROT @ Vector((-0.100, -0.028, +0.032)),
        PACK_C + VIAL_ROT @ Vector((-0.032, +0.020, +0.032)),
        PACK_C + VIAL_ROT @ Vector((+0.032, +0.022, +0.032)),
        PACK_C + VIAL_ROT @ Vector((+0.102, -0.014, +0.032)),
    ]
    build_ptf_tube(
        mb, "pack_band", "saddle_leather",
        band_pts,
        [(0.024, 0.022), (0.026, 0.024), (0.026, 0.024), (0.024, 0.022)],
        n_seg=6, up_hint=VIAL_ROT @ Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False, squircle_p=3.0,
    )

    # Twin smooth stitched saddle-brown leather shoulder straps (`strap_l`, `strap_r`) with generous curvature!
    build_ptf_tube(
        mb, "strap_l", "saddle_leather",
        [
            PACK_C + VIAL_ROT @ Vector((-0.028, +0.008, -0.090)),  # lower front pack anchor (embedded in pack_base)
            Vector((+0.174, +0.000, 0.432)),                       # sweeping smoothly forward under left arm
            Vector((+0.154, -0.068, 0.458)),                       # front-left vest shoulder edge
            Vector((+0.102, -0.118, 0.470)),                       # anchored smoothly into vest collar
        ],
        [(0.015, 0.012), (0.016, 0.012), (0.016, 0.012), (0.014, 0.011)],
        n_seg=5, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "strap_r", "saddle_leather",
        [
            PACK_C + VIAL_ROT @ Vector((+0.055, -0.018, -0.085)),  # rear pack anchor
            Vector((+0.025, +0.165, 0.448)),                       # hugging upper vest back cleanly
            Vector((-0.132, +0.095, 0.468)),                       # curving around right shoulder
            Vector((-0.140, -0.058, 0.468)),                       # anchored into front-right vest edge
        ],
        [(0.015, 0.012), (0.016, 0.012), (0.016, 0.012), (0.014, 0.011)],
        n_seg=5, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False,
    )

    # 4 Slender Glossy Glass Vials (`vial_0..3`) + 4 Warm Tan Cork Stoppers (`cork_0..3`)!
    vial_offsets = [
        Vector((-0.072, -0.020, 0.0)),
        Vector((-0.024, +0.006, 0.0)),
        Vector((+0.024, +0.008, 0.0)),
        Vector((+0.072, -0.010, 0.0)),
    ]
    for vi, voff in enumerate(vial_offsets):
        vc = PACK_C + VIAL_ROT @ voff
        v_euler = (math.radians(-12.0), math.radians(28.0), math.radians(24.0))
        build_z_lathe(
            mb, f"vial_{vi}", "clear_vial",
            center_base=vc,
            profile_zr=[
                (-0.095, 0.022),  # seated inside pack_base
                (+0.058, 0.023),  # main glass cylinder passing through pack_band
                (+0.095, 0.015),  # tapered glass shoulder & neck
                (+0.128, 0.018),  # flared vial lip!
            ],
            rot_euler=v_euler,
            n_seg=6, flat_caps=True, flat_all=False,
        )
        # Warm porous tan cork stopper plugged cleanly into vial mouth!
        build_z_lathe(
            mb, f"cork_{vi}", "tan_cork",
            center_base=vc,
            profile_zr=[
                (+0.115, 0.013),  # rooted inside vial lip
                (+0.160, 0.018),  # slightly wider flared cork top
            ],
            rot_euler=v_euler,
            n_seg=6, flat_caps=True, flat_all=False,
        )

    # 7. PEAR-SHAPED GLOWING DREAM-MIST FLASK (`flask`) + SILKY SWIRLING LAVENDER VAPOR RIBBONS!
    # Tilted slightly outward (-X) in his right hand just like nod_corker.jpg!
    FLASK_EULER = (math.radians(-4.0), math.radians(-7.0), math.radians(0.0))
    FLASK_ROT = Euler(FLASK_EULER, "XYZ").to_matrix()
    build_z_lathe(
        mb, "flask", "dream_flask",
        center_base=FLASK_BASE,
        profile_zr=[
            (0.014, 0.068),   # rounded bottom base
            (0.062, 0.112),   # plump glowing lower bulb!
            (0.118, 0.104),   # mid pear belly
            (0.178, 0.064),   # tapering pear shoulder
            (0.242, 0.026),   # slender flask neck gripped by hand_r
            (0.320, 0.020),   # upper neck
            (0.352, 0.028),   # flared glass pouring lip!
        ],
        rot_euler=FLASK_EULER,
        n_seg=10, flat_caps=False, flat_all=False,
        bot_z=0.000, top_z=0.345,
    )

    # Silky Smooth Glowing Lavender-Violet Dream Vapor (`vapor_main`, `vapor_curl`) via cubic Catmull-Rom!
    def _catmull_rom(ctrl: list, samples: int) -> list:
        pts_ext = [ctrl[0] + (ctrl[0] - ctrl[1])] + list(ctrl) + [ctrl[-1] + (ctrl[-1] - ctrl[-2])]
        n_segs = len(ctrl) - 1
        out = []
        for k in range(samples):
            u = (k / (samples - 1)) * n_segs
            si = min(n_segs - 1, int(math.floor(u)))
            t = u - si
            p0, p1, p2, p3 = pts_ext[si], pts_ext[si + 1], pts_ext[si + 2], pts_ext[si + 3]
            t2, t3 = t * t, t * t * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(pt)
        return out

    flask_lip = FLASK_BASE + FLASK_ROT @ Vector((0.0, 0.0, 0.340))
    vm_ctrl = [
        flask_lip + Vector((0.000, 0.000, -0.015)),  # rooted inside flask lip!
        flask_lip + Vector((+0.015, -0.008, +0.058)),
        flask_lip + Vector((-0.022, -0.015, +0.132)),  # silky gentle leftward S-curve
        flask_lip + Vector((+0.045, -0.014, +0.205)),  # sweeping smoothly right
        flask_lip + Vector((+0.198, -0.002, +0.266)),  # soaring above forehead & brim
        flask_lip + Vector((+0.390, +0.018, +0.258)),  # arcing over nightcap!
        flask_lip + Vector((+0.550, +0.038, +0.186)),  # trailing gracefully behind cap!
    ]
    vapor_main_pts = _catmull_rom(vm_ctrl, 15)
    vapor_main_rad = []
    for k in range(len(vapor_main_pts)):
        f = k / (len(vapor_main_pts) - 1)
        w = 0.012 + 0.013 * math.sin(f * math.pi)
        t = 0.007 + 0.005 * math.sin(f * math.pi)
        if f > 0.75:
            w *= max(0.32, 1.0 - (f - 0.75) * 2.5)
            t *= max(0.35, 1.0 - (f - 0.75) * 2.4)
        vapor_main_rad.append((w, t))
    build_ptf_tube(
        mb, "vapor_main", "dream_vapor",
        vapor_main_pts, vapor_main_rad,
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
        top_tip=vapor_main_pts[-1] + (vapor_main_pts[-1] - vapor_main_pts[-2]).normalized() * 0.012,
    )

    # Secondary Upper Dream-Vapor Loop (`vapor_curl`) branching smoothly off mid-plume & curling gracefully!
    v_branch = vapor_main_pts[6]
    vc_ctrl = [
        v_branch,
        v_branch + Vector((-0.024, -0.010, +0.072)),
        v_branch + Vector((+0.048, -0.010, +0.145)),
        v_branch + Vector((+0.175, +0.000, +0.178)),
        v_branch + Vector((+0.292, +0.014, +0.136)),
    ]
    vapor_curl_pts = _catmull_rom(vc_ctrl, 10)
    vapor_curl_rad = []
    for k in range(len(vapor_curl_pts)):
        f = k / (len(vapor_curl_pts) - 1)
        w = 0.015 * (1.0 - 0.65 * f) + 0.005 * math.sin(f * math.pi)
        t = 0.009 * (1.0 - 0.60 * f)
        vapor_curl_rad.append((w, t))
    build_ptf_tube(
        mb, "vapor_curl", "dream_vapor",
        vapor_curl_pts, vapor_curl_rad,
        n_seg=5, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
        top_tip=vapor_curl_pts[-1] + (vapor_curl_pts[-1] - vapor_curl_pts[-2]).normalized() * 0.010,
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


def paint_textures(layout: dict, shells_meta: list) -> dict:
    res = TEX_RES
    albedo = np.full((res, res, 3), 0.35, dtype=np.float32)
    ao_map = np.ones((res, res), dtype=np.float32)
    rough_map = np.full((res, res), 0.75, dtype=np.float32)
    metal_map = np.zeros((res, res), dtype=np.float32)
    height_map = np.full((res, res), 0.5, dtype=np.float32)
    emissive = np.zeros((res, res, 3), dtype=np.float32)
    role_by_name = {s["name"]: s["role"] for s in shells_meta}

    for idx, (name, (u0, v0, u1, v1)) in enumerate(layout.items()):
        role = role_by_name[name]
        # Pixel coordinates (PIL Y=0 is top = V=1, so V=1 - (py+0.5)/res)
        x0 = max(0, int(math.floor(u0 * res)) - BLEED_PX)
        x1 = min(res, int(math.ceil(u1 * res)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - v1) * res)) - BLEED_PX)
        y1 = min(res, int(math.ceil((1.0 - v0) * res)) + BLEED_PX)

        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
        U, V = np.meshgrid(xs, ys)
        # Local clamped UV in [0, 1] inside tile -> automatic exact 6px edge bleed!
        lu = np.clip((U - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((V - v0) / max(1e-6, v1 - v0), 0.0, 1.0)

        seed = idx * 31 + 7
        n_coarse = _fbm(lu, lv, 6.0, 6.0, 3, seed)
        n_fine = _fbm(lu, lv, 26.0, 26.0, 2, seed + 5)
        n_micro = _vnoise(lu, lv, 64.0, 64.0, seed + 11)

        c = np.zeros(lu.shape + (3,), dtype=np.float32)
        ao = np.ones_like(lu)
        ro = np.full_like(lu, 0.80)
        me = np.zeros_like(lu)
        ht = np.full_like(lu, 0.5)
        em = np.zeros(lu.shape + (3,), dtype=np.float32)

        if role == "ghost_skin":
            # Soft velvety cool lilac-gray skin with fine fuzzy nap & warm-lavender top highlights!
            base = np.array([0.52, 0.50, 0.57], dtype=np.float32)
            hi   = np.array([0.68, 0.66, 0.74], dtype=np.float32)
            sh   = np.array([0.34, 0.32, 0.40], dtype=np.float32)
            grad = np.clip(0.32 + 0.52 * lv + 0.14 * (n_coarse - 0.5), 0.0, 1.0)
            fuzz = (n_micro - 0.5) * 0.06 + (n_fine - 0.5) * 0.05
            c = sh * (1.0 - grad[..., None]) + hi * grad[..., None]
            c = 0.55 * c + 0.45 * base + fuzz[..., None]
            ao = np.clip(0.78 + 0.22 * lv - 0.08 * (1.0 - n_coarse), 0.62, 1.0)
            ro = np.clip(0.84 + 0.09 * (n_micro - 0.5), 0.74, 0.94)
            ht = 0.50 + 0.14 * (n_fine - 0.5) + 0.10 * (n_micro - 0.5)

            if name == "body":
                # Paint cute dark rosy-plum oval yawning mouth ('o') below & slightly right (+X -> u > 0.5) of eye!
                # On body: u=0.5 is -Y front center; +X is u > 0.5 (since ang=pi/2+2pi*u -> cos(ang)<0 for u<0.5, >0 for u>0.5? Wait:
                # Let's check: ang = pi/2 + 2*pi*u. At u=0.5: ang=3*pi/2 -> cos=0, sin=-1 (-Y front!).
                # At u=0.55: ang=3*pi/2 + 0.1*pi -> cos = +sin(0.1*pi) > 0 (+X, viewer's RIGHT!). YES!!
                du_m = (lu - 0.528) / 0.023
                dv_m = (lv - 0.542) / 0.036
                dm = np.sqrt(du_m * du_m + dv_m * dv_m)
                mouth_mask = np.clip((1.0 - dm) * 4.2, 0.0, 1.0)
                mouth_inner = np.clip((0.78 - dm) * 4.5, 0.0, 1.0)
                lip_rim = np.exp(-((dm - 1.08) / 0.25) ** 2) * 0.09
                # Dark rosy-plum mouth cavity + soft tongue warmth at bottom
                m_col = np.array([0.16, 0.05, 0.09], dtype=np.float32) * (1.0 - 0.30 * np.clip(1.0 - (lv - 0.51) / 0.05, 0.0, 1.0))[..., None]
                m_col += np.array([0.24, 0.06, 0.10], dtype=np.float32) * np.clip(1.0 - (lv - 0.50) / 0.04, 0.0, 1.0)[..., None] * mouth_inner[..., None]
                c = c * (1.0 - mouth_mask[..., None]) + m_col * mouth_mask[..., None] + lip_rim[..., None] * np.array([0.12, 0.10, 0.14], dtype=np.float32)
                ao = ao * (1.0 - 0.50 * mouth_mask)
                ro = ro * (1.0 - 0.35 * mouth_mask) + 0.40 * mouth_mask
                ht = ht - 0.28 * mouth_mask
                # Soft shadow crescent beneath brow_fold
                brow_sh = np.exp(-(((lv - (0.68 + 0.14 * (lu - 0.5))) / 0.06) ** 2)) * np.exp(-(((lu - 0.50) / 0.22) ** 2))
                c *= (1.0 - 0.22 * brow_sh[..., None])
                ao *= (1.0 - 0.24 * brow_sh)

            elif name == "brow_fold":
                # Soft horizontal brow crease lines just like nod_corker.jpg!
                crease = np.sin(lv * math.pi * 5.0) * 0.5 + 0.5
                c *= (0.90 + 0.14 * crease[..., None])
                ht += 0.18 * (crease - 0.5)

            elif name == "hand_l":
                # Subtle painted finger separation dimples on sleepy cheek paw!
                f1 = np.exp(-(((lv - 0.38) / 0.05) ** 2)) * np.clip((0.68 - lu) * 3.0, 0.0, 1.0)
                f2 = np.exp(-(((lv - 0.62) / 0.05) ** 2)) * np.clip((0.68 - lu) * 3.0, 0.0, 1.0)
                dimp = np.clip(f1 + f2, 0.0, 1.0) * 0.22
                c *= (1.0 - dimp[..., None])
                ao *= (1.0 - dimp)
                ht -= 0.20 * dimp

            elif name == "tail":
                # Soft darker plum-gray shadow inside the curled underside
                c *= (0.86 + 0.16 * (1.0 - lv)[..., None])

        elif role == "cyclops_eye":
            # Giant expressive single sleepy cyclops eye facing -Y (u=0.5, v=0.52)!
            # Pale lavender-white sclera -> amethyst-violet iris -> dark plum-black pupil + catchlight!
            sclera = np.array([0.86, 0.80, 0.90], dtype=np.float32)
            sclera_edge = np.array([0.58, 0.46, 0.66], dtype=np.float32)
            # Distance from eye center (u=0.50, v=0.52)
            du = (lu - 0.50) / 0.165
            dv = (lv - 0.52) / 0.245
            r = np.sqrt(du * du + dv * dv)
            ang = np.arctan2(dv, du)

            # Sclera radial shading + upper eyelid shadow!
            sc_grad = np.clip(r * 0.42, 0.0, 1.0)
            c = sclera * (1.0 - sc_grad[..., None]) + sclera_edge * sc_grad[..., None]
            lid_sh = np.clip((lv - 0.58) / 0.25, 0.0, 1.0) * 0.32
            c *= (1.0 - lid_sh[..., None])

            # Vibrant amethyst-purple iris (r < 0.74) with subtle radial fibers!
            iris_mask = np.clip((0.76 - r) * 14.0, 0.0, 1.0)
            iris_ring = np.exp(-((r - 0.68) / 0.08) ** 2)
            fibers = 0.5 + 0.5 * np.sin(ang * 22.0 + n_fine * 3.0)
            iris_inner = np.array([0.68, 0.30, 0.80], dtype=np.float32)
            iris_outer = np.array([0.36, 0.12, 0.48], dtype=np.float32)
            ir_t = np.clip(r / 0.74, 0.0, 1.0)
            iris_col = iris_inner * (1.0 - ir_t[..., None]) + iris_outer * ir_t[..., None]
            iris_col *= (0.88 + 0.22 * fibers[..., None])
            iris_col *= (1.0 - 0.36 * iris_ring[..., None])
            c = c * (1.0 - iris_mask[..., None]) + iris_col * iris_mask[..., None]

            # Deep dark velvet pupil (r < 0.35)
            pup_mask = np.clip((0.35 - r) * 18.0, 0.0, 1.0)
            pup_col = np.array([0.07, 0.02, 0.10], dtype=np.float32)
            c = c * (1.0 - pup_mask[..., None]) + pup_col * pup_mask[..., None]

            # Crisp soft white specular catchlight upper-left of pupil
            dc1 = np.sqrt(((lu - 0.462) / 0.022) ** 2 + ((lv - 0.595) / 0.032) ** 2)
            dc2 = np.sqrt(((lu - 0.535) / 0.012) ** 2 + ((lv - 0.455) / 0.018) ** 2)
            catch = np.clip((1.0 - dc1) * 3.0, 0.0, 1.0) * 0.92 + np.clip((1.0 - dc2) * 3.0, 0.0, 1.0) * 0.45
            c = np.clip(c + catch[..., None] * np.array([0.96, 0.92, 1.0], dtype=np.float32), 0.0, 1.0)

            ro = np.full_like(lu, 0.14)
            ao = np.clip(1.0 - 0.20 * lid_sh, 0.74, 1.0)
            ht = 0.50 + 0.06 * iris_mask - 0.04 * pup_mask
            # Subtle mystical violet iris glint
            em = iris_col * (iris_mask * (1.0 - pup_mask) * 0.10)[..., None]

        elif role == "quilted_cream":
            # Iconic plush diamond-quilted cream-ivory padded fabric (nightcap & vest)!
            fu = 7.0 if name == "vest" else (6.0 if name == "cap_cone" else 8.0)
            fv = 4.5 if name == "vest" else (5.5 if name == "cap_cone" else 2.5)
            d1 = np.abs(((lu * fu + lv * fv) % 1.0) - 0.5) * 2.0  # 0 on stitch line, 1 at center
            d2 = np.abs(((lu * fu - lv * fv) % 1.0) - 0.5) * 2.0
            stitch_dist = np.minimum(d1, d2)
            # Puffy pillow dome inside each diamond!
            pillow = np.power(np.clip(stitch_dist, 0.0, 1.0), 0.42)
            stitch_groove = np.exp(-((stitch_dist / 0.070) ** 2))
            dash = 0.5 + 0.5 * np.sin((lu * fu + lv * fv) * math.pi * 12.0) * np.sin((lu * fu - lv * fv) * math.pi * 12.0)

            cream_hi = np.array([0.85, 0.78, 0.67], dtype=np.float32)
            cream_lo = np.array([0.69, 0.61, 0.50], dtype=np.float32)
            seam_col = np.array([0.52, 0.44, 0.34], dtype=np.float32)

            weave = (np.sin(lu * 180.0) * np.sin(lv * 180.0)) * 0.016 + (n_fine - 0.5) * 0.045
            stain = (n_coarse - 0.5) * 0.10  # cozy vintage tea-stained warmth
            c = cream_lo * (1.0 - pillow[..., None]) + cream_hi * pillow[..., None]
            c = c * (1.0 - 0.34 * stitch_groove[..., None]) + seam_col * (0.34 * stitch_groove[..., None])
            c = np.clip(c + weave[..., None] + stain[..., None] * np.array([0.9, 0.85, 0.72], dtype=np.float32), 0.0, 1.0)
            if name == "vest":
                hem = np.exp(-(((lv - 0.10) / 0.03) ** 2))
                c *= (1.0 - 0.15 * hem[..., None])
                ao *= (1.0 - 0.12 * hem)
            ao = np.clip(0.80 + 0.20 * pillow - 0.16 * stitch_groove, 0.56, 1.0)
            ro = np.clip(0.84 + 0.08 * (n_fine - 0.5) + 0.05 * stitch_groove, 0.74, 0.96)
            ht = 0.32 + 0.50 * pillow - 0.18 * stitch_groove * (0.7 + 0.3 * dash) + 0.06 * (n_micro - 0.5)

        elif role == "cream_toggle":
            # Warm ivory braided-cord frog toggles with subtle woven twist ridges
            base = np.array([0.82, 0.75, 0.63], dtype=np.float32)
            twist = 0.5 + 0.5 * np.sin((lu * 14.0 + lv * 6.0) * math.pi)
            c = base * (0.86 + 0.16 * twist[..., None] + 0.06 * (n_fine - 0.5)[..., None])
            ao = np.clip(0.78 + 0.22 * np.sin(lv * math.pi), 0.65, 1.0)
            ro = np.full_like(lu, 0.82)
            ht = 0.42 + 0.28 * twist

        elif role == "antique_brass":
            # Burnished antique brass bell weight at nightcap tip!
            brass_hi = np.array([0.78, 0.62, 0.31], dtype=np.float32)
            brass_lo = np.array([0.44, 0.33, 0.15], dtype=np.float32)
            # Turned rings near top ferrule (lv > 0.72)
            ring_grv = np.exp(-(((lv - 0.78) / 0.03) ** 2)) + np.exp(-(((lv - 0.88) / 0.03) ** 2))
            ring_grv = np.clip(ring_grv, 0.0, 1.0)
            patina = np.clip(0.35 + 0.55 * (1.0 - np.abs(lv - 0.36) * 1.4) + 0.16 * (n_coarse - 0.5), 0.0, 1.0)
            c = brass_lo * (1.0 - patina[..., None]) + brass_hi * patina[..., None]
            c *= (1.0 - 0.42 * ring_grv[..., None])
            me = np.clip(0.88 - 0.25 * ring_grv, 0.55, 0.94)
            ro = np.clip(0.28 + 0.18 * (n_fine - 0.5) + 0.22 * ring_grv, 0.18, 0.55)
            ao = np.clip(0.85 - 0.28 * ring_grv, 0.55, 1.0)
            ht = 0.52 - 0.28 * ring_grv + 0.06 * (n_fine - 0.5)

        elif role == "saddle_leather":
            # Rich warm stitched saddle-brown leather harness & vial rack!
            l_hi = np.array([0.52, 0.31, 0.16], dtype=np.float32)
            l_lo = np.array([0.30, 0.17, 0.08], dtype=np.float32)
            t = np.clip(0.45 + 0.35 * (n_coarse - 0.5) + 0.20 * (n_fine - 0.5), 0.0, 1.0)
            c = l_lo * (1.0 - t[..., None]) + l_hi * t[..., None]
            # Pale tan edge stitching dashes along strap edges!
            edge_band = np.exp(-(((lu - 0.15) / 0.035) ** 2)) + np.exp(-(((lu - 0.85) / 0.035) ** 2))
            dash = np.clip(np.sin(lv * math.pi * 24.0) * 2.5, 0.0, 1.0)
            st = np.clip(edge_band * dash, 0.0, 1.0) * 0.55
            c = c * (1.0 - st[..., None]) + np.array([0.76, 0.60, 0.40], dtype=np.float32) * st[..., None]
            ao = np.clip(0.78 + 0.22 * np.sin(lu * math.pi), 0.62, 1.0)
            ro = np.clip(0.58 + 0.12 * (n_fine - 0.5), 0.44, 0.74)
            ht = 0.50 + 0.12 * (n_micro - 0.5) + 0.18 * st

        elif role == "clear_vial":
            # OPAQUE PBR glossy frosted/clear glass vials with crisp vertical specular glass bands!
            g_dark = np.array([0.42, 0.41, 0.48], dtype=np.float32)
            g_mid  = np.array([0.70, 0.70, 0.77], dtype=np.float32)
            g_spec = np.array([0.96, 0.96, 1.00], dtype=np.float32)
            # Twin glossy vertical glass reflection streaks + rim highlight
            s1 = np.exp(-(((lu - 0.32) / 0.065) ** 2))
            s2 = np.exp(-(((lu - 0.72) / 0.055) ** 2)) * 0.72
            rim = np.exp(-(((lv - 0.88) / 0.04) ** 2)) * 0.55
            # Subtle wispy pale lavender residue swirling inside lower third of vial
            mist = np.clip((0.45 - lv) * 2.2, 0.0, 1.0) * (0.4 + 0.6 * n_coarse) * 0.25
            c = g_dark * 0.35 + g_mid * 0.65
            c = c * (1.0 - np.clip(s1 + s2, 0.0, 1.0)[..., None] * 0.75) + g_spec * (np.clip(s1 + s2, 0.0, 1.0)[..., None] * 0.75)
            c = np.clip(c + rim[..., None] * 0.25 + mist[..., None] * np.array([0.35, 0.16, 0.45], dtype=np.float32), 0.0, 1.0)
            me = np.full_like(lu, 0.18)
            ro = np.clip(0.11 + 0.06 * (n_fine - 0.5), 0.07, 0.18)
            ao = np.clip(0.84 + 0.16 * lv, 0.78, 1.0)
            ht = 0.50 + 0.14 * rim

        elif role == "tan_cork":
            # Warm porous natural tan cork stopper!
            c_hi = np.array([0.68, 0.49, 0.31], dtype=np.float32)
            c_lo = np.array([0.46, 0.31, 0.18], dtype=np.float32)
            pores = np.clip((n_micro - 0.68) * 5.0, 0.0, 1.0)
            t = np.clip(0.55 + 0.35 * (n_coarse - 0.5), 0.0, 1.0)
            c = c_lo * (1.0 - t[..., None]) + c_hi * t[..., None]
            c *= (1.0 - 0.48 * pores[..., None])
            ro = np.clip(0.88 + 0.07 * pores, 0.82, 0.96)
            ao = np.clip(0.88 - 0.30 * pores, 0.55, 1.0)
            ht = 0.54 - 0.34 * pores + 0.08 * (n_fine - 0.5)

        elif role == "dream_flask":
            # Iconic pear-shaped glass alchemist flask filled with glowing violet-magenta dream mist!
            # Upper neck (lv > 0.60): clear lavender-silver glass with crisp white reflection stripes.
            # Lower bulb (lv <= 0.60): luminous swirling violet-magenta dream potion!
            pot_mask = np.clip((0.64 - lv) * 7.5, 0.0, 1.0)
            # Swirling energy ribbons inside the bulb!
            swirl_phase = lu * math.pi * 4.0 + lv * math.pi * 7.0 + n_coarse * 4.2
            swirl = np.power(0.5 + 0.5 * np.sin(swirl_phase), 2.2)
            swirl2 = np.power(0.5 + 0.5 * np.sin(lu * math.pi * 2.0 - lv * math.pi * 5.5 + n_fine * 3.0), 2.5)
            ribbon = np.clip(swirl * 0.75 + swirl2 * 0.55, 0.0, 1.0)

            glass_base = np.array([0.64, 0.61, 0.72], dtype=np.float32)
            pot_deep   = np.array([0.38, 0.11, 0.66], dtype=np.float32)
            pot_mid    = np.array([0.68, 0.24, 0.92], dtype=np.float32)
            pot_core   = np.array([0.95, 0.68, 1.00], dtype=np.float32)

            pot_col = pot_deep * (1.0 - ribbon[..., None]) + pot_mid * ribbon[..., None]
            pot_col = pot_col * (1.0 - (ribbon ** 3)[..., None] * 0.65) + pot_core * ((ribbon ** 3)[..., None] * 0.65)

            c = glass_base * (1.0 - pot_mask[..., None]) + pot_col * pot_mask[..., None]

            # Glossy vertical glass specular reflection bands running full length of flask!
            s1 = np.exp(-(((lu - 0.36) / 0.048) ** 2)) * 0.65
            s2 = np.exp(-(((lu - 0.68) / 0.040) ** 2)) * 0.40
            lip = np.exp(-(((lv - 0.90) / 0.032) ** 2)) * 0.55
            c = np.clip(c + (s1 + s2 + lip)[..., None] * np.array([0.85, 0.82, 0.95], dtype=np.float32), 0.0, 1.0)

            # Controlled vivid violet-magenta emissive inside bulb & slight glow up the neck!
            neck_glow = np.exp(-(((lu - 0.50) / 0.22) ** 2)) * (1.0 - pot_mask) * 0.22
            em_str = pot_mask * (0.28 + 0.58 * ribbon) + neck_glow
            em_col = pot_mid * (1.0 - (ribbon ** 2)[..., None]) + pot_core * (ribbon ** 2)[..., None]
            em = em_col * em_str[..., None]

            me = np.full_like(lu, 0.14) * (1.0 - 0.6 * pot_mask)
            ro = np.full_like(lu, 0.11)
            ao = np.ones_like(lu)
            ht = 0.50 + 0.10 * lip

        elif role == "dream_vapor":
            # Luminous ethereal lavender-orchid swirling dream-vapor ribbons!
            # Bright silky white-lilac center wisps transitioning to soft violet edges
            wisp = 0.5 + 0.5 * np.sin(lu * math.pi * 4.0 + lv * math.pi * 6.0 + n_coarse * 3.5)
            core = np.power(wisp, 1.6)
            v_edge = np.array([0.56, 0.22, 0.82], dtype=np.float32)
            v_core = np.array([0.92, 0.68, 1.00], dtype=np.float32)
            fade = np.clip(1.0 - 0.25 * lv, 0.65, 1.0)
            c = (v_edge * (1.0 - core[..., None]) + v_core * core[..., None]) * fade[..., None]
            em = c * (0.42 + 0.34 * core)[..., None]
            ro = np.full_like(lu, 0.42)
            ao = np.ones_like(lu)
            ht = 0.50 + 0.08 * (wisp - 0.5)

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
    gy[1:-1, :] = (height_map[:-2, :] - height_map[2:, :]) * 0.5 * strength  # Y-up in OpenGL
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

    # Normalize vertices: centered XY, Z_min == 0.0, max_extent == 1.0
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

    # Single OPAQUE PBR Material (`M_NodCorker`) with 4×1K packed PNGs
    mat = bpy.data.materials.new("M_NodCorker")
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

    # glTF ORM occlusion node group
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
    bsdf.inputs["Emission Strength"].default_value = 1.0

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


def _setup_studio_scene(samples: int = 32, res: int = 600):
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
    # Neutral #808080 mid-gray linear (~0.2158)
    bg.inputs[0].default_value = (0.216, 0.216, 0.216, 1.0)
    bg.inputs[1].default_value = 0.85

    lights = [
        ("Key",  (-1.8, -2.2, 2.3), 175.0, 1.6, (1.00, 0.98, 0.95)),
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
        ("matched_3q", Vector((-0.62, -1.85, 0.60)), Vector((0.0, 0.0, 0.49))),
        ("front",      Vector(( 0.00, -1.98, 0.54)), Vector((0.0, 0.0, 0.49))),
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

    # 2. BOPIS Cart 2.0m Side-by-Side Comparison (LEFT: Original 4,822t attic.glb, RIGHT: New sculpt)
    scene, cam = _setup_studio_scene(samples=24, res=panel_sz)
    cam.data.lens_unit = "FOV"
    cam.data.angle = math.radians(75.0)
    cam.location = Vector((0.0, -2.00, 0.95))
    cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()

    # White shelf alcove at Z = 0.65..1.45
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

    shelf_z = 0.60
    add_box("ShelfBottom", (0.0, 0.05, shelf_z - 0.025), (2.20, 0.90, 0.05))
    add_box("ShelfTop",    (0.0, 0.05, shelf_z + 0.95),  (2.20, 0.90, 0.05))
    add_box("ShelfBack",   (0.0, 0.48, shelf_z + 0.45),  (2.20, 0.05, 1.00))

    # Import original `nod_corker` from attic.glb and place on LEFT (X = -0.42, height = MAX_M)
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
    oroot.location = (-0.42 - ocx * osc, -ocy * osc, shelf_z - ocz * osc)

    # Import new sculpt and place on RIGHT (X = +0.42, height = MAX_M)
    pre_objs2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(GLB_OUT))
    n_objs = [o for o in bpy.data.objects if o not in pre_objs2]
    for o in n_objs:
        if o.parent is None:
            o.scale = (MAX_M, MAX_M, MAX_M)
            o.location = (+0.42, 0.0, shelf_z)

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

    # Header bar
    draw.rectangle([0, 0, W, hdr_h], fill=(16, 20, 30))
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(142, 86, 232))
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
                pdraw.rectangle([10, panel_sz - 34, 228, panel_sz - 8], fill=(16, 20, 30), outline=(142, 86, 232))
                pdraw.text((18, panel_sz - 29), tag_l, fill=(235, 240, 250), font=f_lbl)
                pdraw.rectangle([panel_sz - 208, panel_sz - 34, panel_sz - 10, panel_sz - 8], fill=(16, 20, 30), outline=(142, 86, 232))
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
        "material_names": ["M_NodCorker"],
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
            "original_dims_blender_xyz": [0.8977, 0.7466, 1.0],
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": mb.shells_meta,
    }
    METRICS_OUT.write_text(json.dumps(metrics, indent=2) + "\n")


def main():
    print(f"Building {DISPLAY_NAME} ({MODEL_NAME})...")
    mb, layout = build_nod_corker_mesh()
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
