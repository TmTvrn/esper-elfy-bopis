#!/usr/bin/env python3
"""
Save Sparky — Neon Vendor Replacement Sculpt: Maul Granite (`maul_granite`)
Gallery #492 · Home: relay · Original: scenery/loop.glb (3,946 tris, max_m=0.54)

Produces a crisp, single-draw-call OPAQUE PBR low-poly sculpt (~1,750 tris, ~55% reduction)
matching `casting/refs/maul_granite.jpg` & `scenery/loop.glb` with:
  - Signature half-sculpted / half-raw granite contrast:
      * Right half (-X, viewer's left): glossy polished speckled granite muscles & sculpted toes
      * Left half (+X, viewer's right): flat-shaded rough chiseled raw granite planes & chisel grooves
  - Actively self-sculpting pose: raised hardwood mallet in rope-wrapped right fist, forged-iron
    chisel in rope-wrapped left fist carving into his unfinished left collarbone
  - Single glowing white-blue eye on carved side of blocky roaring sawtooth-mouthed granite head,
    charcoal neck bandana, and warm distressed brown leather apron with twin stitched tool pockets
  - 100% watertight outward-wound manifold shells, 0 opposing normals, 0 self-intersections
  - 1 single connected contact assembly (`expected_assemblies: 1`), Z_min == 0.0, max_extent == 1.0
  - Canonical orientation facing -Y Blender (+Z glTF), exact root node `maul_granite`
  - 4×1024×1024 packed PNGs (albedo, ORM, normal, emissive) with 6px UV gutter dilation
  - Cycles proof sheet (Color & Rec.709 Grayscale + BOPIS Cart 2.0m side-by-side vs loop.glb)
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
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/maul_granite.jpg"
ORIG_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"

MODEL_NAME = "maul_granite"
DISPLAY_NAME = "Maul Granite"
GALLERY_ID = 492
CATEGORY = "Relay"
HOME_ZONE = "relay"
ORIG_TRIS = 3946
MAX_M = 0.54
TEX_RES = 1024
BLEED_PX = 6

TEX_DIR = SCRIPT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
GLB_OUT = SCRIPT_DIR / f"{MODEL_NAME}.glb"
PROOF_OUT = SCRIPT_DIR / "proof_sheet.png"
METRICS_OUT = SCRIPT_DIR / "metrics.json"
PREFLIGHT_OUT = SCRIPT_DIR / "preflight.json"


# ---------------------------------------------------------------------------
# Atlas Layout (40 Disjoint Tiles with >= 15.8px Gutters for 6px Bleed)
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    Returns {shell_name: (u0, v0, u1, v1)} in [0, 1]^2 with >= 15.8px separation between
    every pair of tiles so 6px dilation never bleeds across islands.
    """
    row_specs = [
        # Row 0 (top, hero): height 0.205
        (0.205, [
            ("head", 1.25),
            ("torso_r", 1.10),
            ("torso_l", 1.10),
            ("apron_front", 1.20),
            ("bandana", 1.00),
        ]),
        # Row 1: height 0.160
        (0.160, [
            ("pec_r", 1.05),
            ("abs_r", 0.95),
            ("pelvis", 1.00),
            ("mallet_head", 1.15),
            ("mallet_handle", 0.90),
            ("chisel", 0.95),
        ]),
        # Row 2 (arms & right rope): height 0.152
        (0.152, [
            ("delt_r", 1.05),
            ("bicep_r", 1.05),
            ("forearm_r", 1.05),
            ("fist_r", 1.00),
            ("rope_r", 1.00),
            ("arm_l_upper", 1.00),
            ("arm_l_fore", 1.00),
            ("fist_l", 0.95),
        ]),
        # Row 3 (legs, feet, jaw, left rope): height 0.152
        (0.152, [
            ("thigh_r", 1.05),
            ("shin_r", 1.00),
            ("foot_r", 1.00),
            ("thigh_l", 1.00),
            ("shin_l", 1.00),
            ("foot_l", 1.00),
            ("rope_l", 1.00),
            ("jaw", 0.95),
        ]),
        # Row 4 (apron trim & glowing eye): height 0.118
        (0.118, [
            ("apron_belt", 1.25),
            ("apron_side_r", 1.00),
            ("pocket_r", 1.00),
            ("pocket_l", 1.00),
            ("eye_r", 0.95),
        ]),
        # Row 5 (bottom, 8 sculpted toes): height 0.107
        (0.107, [
            ("toe_r0", 1.0),
            ("toe_r1", 1.0),
            ("toe_r2", 1.0),
            ("toe_r3", 1.0),
            ("toe_l0", 1.0),
            ("toe_l1", 1.0),
            ("toe_l2", 1.0),
            ("toe_l3", 1.0),
        ]),
    ]

    layout = {}
    margin_u = 0.014
    margin_v = 0.014
    gap_u = 0.0155  # ~15.9px at 1024
    gap_v = 0.0156  # ~16.0px at 1024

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
    n_seg: int = 6,
    up_hint: Vector = Vector((0.0, -1.0, 0.0)),
    flat_caps: bool = True,
    flat_all: bool = False,
    cap_uv_band: float = 0.06,
    squircle_p: float = 2.0,
    phase: float = 0.0,
    bot_tip: Vector = None,
    top_tip: Vector = None,
    jitter_amp: float = 0.0,
    jitter_seed: int = 0,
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
            jit = 1.0
            if jitter_amp > 0.0:
                h = math.sin((i * 19.3 + s * 47.7 + jitter_seed * 13.1)) * 43758.5453
                h = h - math.floor(h)
                jit = 1.0 + jitter_amp * (h * 2.0 - 1.0)
            ring.append(centers[i] + right * (rx * cx * jit) + up * (ry * cy * jit))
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
    Ovoid where u=0.5 faces -Y (front) when rot_euler=(0,0,0).
    """
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rx, ry, rz = radii
    phis = [math.radians(-70.0 + 140.0 * i / (n_rings - 1)) for i in range(n_rings)]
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
    n_seg: int = 8,
    flat_caps: bool = True,
    flat_all: bool = False,
    squircle_p: float = 2.0,
    phase: float = 0.0,
    bot_z: float = None,
    top_z: float = None,
    jitter_amp: float = 0.0,
    jitter_seed: int = 0,
):
    """
    Revolved solid around local +Z where u=0.5 faces -Y (front).
    profile_zr: list of (z, rx, ry) or (z, r).
    """
    rot = Euler(rot_euler, "XYZ").to_matrix()
    rings = []
    for ri, item in enumerate(profile_zr):
        if len(item) == 2:
            z, rx = item
            ry = rx
        else:
            z, rx, ry = item
        ring = []
        for s in range(n_seg):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / n_seg + phase
            ca, sa = math.cos(ang), math.sin(ang)
            if abs(squircle_p - 2.0) > 1e-3:
                ex = 2.0 / squircle_p
                cx = math.copysign(abs(ca) ** ex, ca)
                cy = math.copysign(abs(sa) ** ex, sa)
            else:
                cx, cy = ca, sa
            jit = 1.0
            if jitter_amp > 0.0:
                h = math.sin((ri * 23.1 + s * 51.3 + jitter_seed * 17.7)) * 43758.5453
                h = h - math.floor(h)
                jit = 1.0 + jitter_amp * (h * 2.0 - 1.0)
            p = Vector((rx * cx * jit, ry * cy * jit, z))
            ring.append(center_base + rot @ p)
        rings.append(ring)
    bot_pt = (center_base + rot @ Vector((0.0, 0.0, bot_z))) if bot_z is not None else None
    top_pt = (center_base + rot @ Vector((0.0, 0.0, top_z))) if top_z is not None else None
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=flat_caps, flat_all=flat_all, cap_uv_band=0.06,
        bot_cap_pt=bot_pt, top_cap_pt=top_pt,
    )


def build_beveled_box(
    mb: MeshBuilder,
    name: str,
    role: str,
    center: Vector,
    half_dims: tuple,
    rot_euler: tuple = (0.0, 0.0, 0.0),
    bevel: float = 0.16,
    flat_all: bool = True,
    taper_top: float = 1.0,
    taper_bot: float = 1.0,
):
    """
    Watertight beveled rectangular block (4-ring loft around local Z, u=0.5 faces -Y).
    """
    hx, hy, hz = half_dims
    rot = Euler(rot_euler, "XYZ").to_matrix()
    b = max(0.04, min(0.35, bevel))
    # 8-vertex chamfered rectangle in XY
    # Ordered CCW starting at +Y (so s=4 -> u=0.5 faces -Y!)
    ang_pts = [
        (+(1.0 - b), +1.0),
        (-0.0, +1.0),  # replaced below with clean symmetric octagon
    ]
    # Use clean symmetric chamfered rectangle starting at +Y (back seam) going CCW -> -X -> -Y (u=0.5!) -> +X
    # Wait: ang = pi/2 + 2*pi*s/8:
    # s=0: +Y, s=1: -X,+Y, s=2: -X, s=3: -X,-Y, s=4: -Y, s=5: +X,-Y, s=6: +X, s=7: +X,+Y
    # For a crisp 4-sided chamfered box with 8 corners:
    c_in = 1.0 - b
    oct_xy = [
        (-c_in * 0.5, +1.0),    # wait - keep symmetric around +Y and -Y!
    ]
    # Better: 8 corners symmetric around X=0 and Y=0, where s=0..7 goes CCW starting near +Y:
    oct_xy = [
        (+c_in, +1.0),   # s=0 (+X,+Y)
        (-c_in, +1.0),   # s=1 (-X,+Y)
        (-1.0, +c_in),   # s=2 (-X,+Y)
        (-1.0, -c_in),   # s=3 (-X,-Y)
        (-c_in, -1.0),   # s=4 (-X,-Y) -> front face lies cleanly across u in [0.45, 0.625]
        (+c_in, -1.0),   # s=5 (+X,-Y)
        (+1.0, -c_in),   # s=6 (+X,-Y)
        (+1.0, +c_in),   # s=7 (+X,+Y)
    ]
    z_levels = [
        (-hz, (1.0 - b) * taper_bot),
        (-hz * (1.0 - b), taper_bot),
        (+hz * (1.0 - b), taper_top),
        (+hz, (1.0 - b) * taper_top),
    ]
    rings = []
    for z, sc in z_levels:
        ring = []
        for ox, oy in oct_xy:
            p = Vector((ox * hx * sc, oy * hy * sc, z))
            ring.append(center + rot @ p)
        rings.append(ring)
    mb.add_lofted_tube(
        name, role, rings,
        flat_caps=True, flat_all=flat_all, cap_uv_band=0.08,
    )


# ---------------------------------------------------------------------------
# Sculpt Maul Granite Geometry (Canonical -Y facing, Half-Sculpted Self-Carver!)
# ---------------------------------------------------------------------------
def build_maul_granite_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # =========================================================================
    # 1. SPLIT TORSO: POLISHED SCULPTED RIGHT (-X) vs RAW FACETED LEFT (+X)
    # =========================================================================
    # Smooth polished muscular right torso/ribs/lats (-X side, anchored across center X=0)
    torso_r_rings = []
    torso_r_prof = [
        # (cx, cy, cz, rx, ry)
        (-0.055, +0.005, 0.365, 0.115, 0.112),  # lower waist inside belt
        (-0.070, +0.000, 0.465, 0.138, 0.132),  # sculpted obliques / mid ribs
        (-0.082, +0.005, 0.565, 0.155, 0.145),  # broad heroic right ribcage & lat!
        (-0.075, +0.012, 0.655, 0.142, 0.132),  # upper shoulder/trapezius shelf
        (-0.045, +0.015, 0.705, 0.105, 0.100),  # neck base
    ]
    for cx, cy, cz, rx, ry in torso_r_prof:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            ring.append(Vector((cx + rx * math.cos(ang), cy + ry * math.sin(ang), cz)))
        torso_r_rings.append(ring)
    mb.add_lofted_tube("torso_r", "granite_polished", torso_r_rings, flat_caps=True, flat_all=False)

    # Bulging glossy right pectoral muscle (`pec_r`) — signature shiny specular dome on -X chest!
    build_ovoid(
        mb, "pec_r", "granite_polished",
        center=Vector((-0.095, -0.092, 0.565)),
        radii=(0.102, 0.072, 0.076),
        rot_euler=(math.radians(8.0), math.radians(-12.0), math.radians(-14.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )

    # Sculpted glossy right abdominal blocks (`abs_r`) visible between pec_r and apron belt!
    build_z_lathe(
        mb, "abs_r", "granite_polished",
        center_base=Vector((-0.055, -0.095, 0.375)),
        profile_zr=[
            (0.000, 0.058, 0.048),
            (0.042, 0.070, 0.056),  # lower ab bulge
            (0.072, 0.062, 0.046),  # horizontal ab groove
            (0.112, 0.074, 0.058),  # upper ab bulge
            (0.145, 0.058, 0.045),
        ],
        rot_euler=(math.radians(6.0), math.radians(-5.0), math.radians(-10.0)),
        n_seg=6, flat_caps=True, flat_all=False, squircle_p=2.6,
    )

    # Rough unfinished raw-granite left torso block (`torso_l`, +X side, FLAT-SHADED angular stone!)
    torso_l_rings = []
    torso_l_prof = [
        (+0.062, +0.025, 0.365, 0.115, 0.118),
        (+0.082, +0.022, 0.470, 0.132, 0.130),
        (+0.105, +0.020, 0.578, 0.148, 0.140),
        (+0.108, +0.024, 0.675, 0.138, 0.128),  # high jagged uncarved shoulder block!
        (+0.065, +0.028, 0.715, 0.095, 0.095),
    ]
    for ri, (cx, cy, cz, rx, ry) in enumerate(torso_l_prof):
        ring = []
        for s in range(6):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 6 + 0.18
            h = math.sin(ri * 17.3 + s * 41.7) * 43758.5453
            jit = 1.0 + 0.11 * ((h - math.floor(h)) * 2.0 - 1.0)
            ring.append(Vector((cx + rx * math.cos(ang) * jit, cy + ry * math.sin(ang) * jit, cz)))
        torso_l_rings.append(ring)
    mb.add_lofted_tube("torso_l", "granite_raw", torso_l_rings, flat_caps=True, flat_all=True)

    # Sturdy lower pelvis/hip block bridging torso, thighs, and leather apron
    build_z_lathe(
        mb, "pelvis", "granite_polished",
        center_base=Vector((+0.005, +0.008, 0.255)),
        profile_zr=[
            (0.000, 0.150, 0.115),
            (0.065, 0.185, 0.135),
            (0.135, 0.172, 0.128),
        ],
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=2.4,
    )

    # =========================================================================
    # 2. BLOCKY ROARING GRANITE HEAD (`head`, `jaw`, `eye_r`) + BANDANA
    # =========================================================================
    # Draped dark charcoal neck bandana/kerchief with triangular front V-dip!
    band_rings = []
    band_prof = [
        # (cz, rx, ry, front_dip)
        (0.588, 0.126, 0.128, -0.056),  # hanging triangular bandana front point!
        (0.626, 0.136, 0.134, -0.024),  # full draped cloth fold
        (0.664, 0.124, 0.122, -0.005),  # collar band wrapping neck
        (0.692, 0.106, 0.105,  0.000),  # nestled cleanly under head base
    ]
    for cz, rx, ry, dip in band_prof:
        ring = []
        for s in range(8):
            ang = math.pi * 0.5 + 2.0 * math.pi * s / 8
            front_w = max(0.0, -math.sin(ang)) ** 1.6
            ring.append(Vector((
                +0.000 + rx * math.cos(ang),
                -0.014 + ry * math.sin(ang) - 0.020 * front_w,
                cz + dip * front_w,
            )))
        band_rings.append(ring)
    mb.add_lofted_tube("bandana", "cloth_bandana", band_rings, flat_caps=True, flat_all=False)

    # Iconic chunky beveled-block granite head cleanly separated below the raised wooden mallet!
    HEAD_C = Vector((+0.004, -0.030, 0.748))
    HEAD_EULER = (math.radians(-6.0), math.radians(-10.0), math.radians(-14.0))
    HEAD_ROT = Euler(HEAD_EULER, "XYZ").to_matrix()
    build_z_lathe(
        mb, "head", "granite_head",
        center_base=HEAD_C,
        profile_zr=[
            (-0.088, 0.090, 0.086),  # lower jaw/neck root
            (-0.058, 0.114, 0.108),  # lower cheek / jaw rim
            (+0.012, 0.120, 0.116),  # mid face / roaring mouth & eye level
            (+0.068, 0.114, 0.110),  # brow block
            (+0.096, 0.088, 0.086),  # chamfered flat granite crown!
        ],
        rot_euler=HEAD_EULER,
        n_seg=8, flat_caps=True, flat_all=True, squircle_p=4.0,
    )

    # Chunky jutting faceted lower chin rim sitting cleanly BELOW the jagged sawtooth mouth opening!
    jaw_c = HEAD_C + HEAD_ROT @ Vector((0.000, -0.068, -0.068))
    build_z_lathe(
        mb, "jaw", "granite_raw",
        center_base=jaw_c,
        profile_zr=[
            (-0.022, 0.064, 0.044),
            (+0.000, 0.072, 0.050),
            (+0.018, 0.062, 0.042),
        ],
        rot_euler=HEAD_EULER,
        n_seg=6, flat_caps=True, flat_all=True, squircle_p=3.5,
    )

    # Single bright glowing white-ice eye (`eye_r`) ONLY on his sculpted right (-X) face side!
    eye_pos = HEAD_C + HEAD_ROT @ Vector((-0.046, -0.104, +0.026))
    build_ovoid(
        mb, "eye_r", "glow_eye",
        center=eye_pos, radii=(0.030, 0.026, 0.029),
        rot_euler=HEAD_EULER,
        n_seg=6, n_rings=3, flat_caps=False, flat_all=False,
    )

    # =========================================================================
    # 3. HEROIC RAISED RIGHT ARM (-X, POLISHED) + HEMP ROPE + WOODEN MALLET
    # =========================================================================
    # Giant bulging glossy sculpted deltoid shoulder (`delt_r`)
    build_ovoid(
        mb, "delt_r", "granite_polished",
        center=Vector((-0.222, -0.026, 0.650)),
        radii=(0.108, 0.094, 0.098),
        rot_euler=(math.radians(5.0), math.radians(-18.0), math.radians(-10.0)),
        n_seg=8, n_rings=3, flat_caps=False, flat_all=False,
    )

    # Pumped glossy sculpted upper arm / bicep (`bicep_r`) curving out to elbow
    build_ptf_tube(
        mb, "bicep_r", "granite_polished",
        [
            Vector((-0.208, -0.022, 0.640)),  # rooted in deltoid
            Vector((-0.305, -0.030, 0.638)),  # massive flexed bicep peak!
            Vector((-0.362, -0.042, 0.696)),  # curved outer elbow
            Vector((-0.368, -0.056, 0.764)),  # lower forearm transition
        ],
        [(0.084, 0.078), (0.092, 0.084), (0.078, 0.074), (0.068, 0.064)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )

    # Muscular glossy forearm (`forearm_r`) sweeping up-inward to raised fist
    fore_r_pts = [
        Vector((-0.364, -0.052, 0.738)),  # anchored cleanly in elbow
        Vector((-0.348, -0.074, 0.818)),  # muscular forearm swell
        Vector((-0.312, -0.096, 0.880)),  # wrist inside hemp rope cuff
        Vector((-0.282, -0.108, 0.916)),  # anchored into fist_r
    ]
    build_ptf_tube(
        mb, "forearm_r", "granite_polished",
        fore_r_pts,
        [(0.074, 0.070), (0.070, 0.066), (0.056, 0.054), (0.052, 0.050)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )

    # Coiled braided tan hemp rope cuff (`rope_r`) around right wrist!
    rope_r_dir = (fore_r_pts[3] - fore_r_pts[1]).normalized()
    rope_r_c = Vector((-0.320, -0.090, 0.862))
    rope_r_pts = [
        rope_r_c - rope_r_dir * 0.044,
        rope_r_c - rope_r_dir * 0.015,
        rope_r_c + rope_r_dir * 0.015,
        rope_r_c + rope_r_dir * 0.044,
    ]
    build_ptf_tube(
        mb, "rope_r", "hemp_rope",
        rope_r_pts,
        [(0.076, 0.074), (0.080, 0.078), (0.078, 0.076), (0.070, 0.068)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )

    # Chunky blocky sculpted granite fist (`fist_r`) raised high overhead gripping the wooden mallet!
    FIST_R_C = Vector((-0.268, -0.114, 0.928))
    build_z_lathe(
        mb, "fist_r", "granite_polished",
        center_base=FIST_R_C,
        profile_zr=[
            (-0.050, 0.066, 0.060),
            (-0.018, 0.082, 0.072),
            (+0.024, 0.080, 0.070),
            (+0.054, 0.062, 0.056),
        ],
        rot_euler=(math.radians(10.0), math.radians(24.0), math.radians(-16.0)),
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=3.6,
    )

    # Turned weathered hardwood mallet handle (`mallet_handle`) gripped right through fist_r!
    MH_A = Vector((-0.332, -0.140, 0.922))  # butt sticking out outer-left of fist
    MH_B = Vector((-0.125, -0.096, 0.946))  # entering mallet head cleanly above head!
    build_ptf_tube(
        mb, "mallet_handle", "hardwood",
        [MH_A, MH_A.lerp(MH_B, 0.5), MH_B],
        [(0.026, 0.026), (0.024, 0.024), (0.025, 0.025)],
        n_seg=6, up_hint=Vector((0.0, 0.0, 1.0)),
        flat_caps=True, flat_all=False,
    )

    # Chunky beveled hardwood sculptor's mallet head (`mallet_head`) poised cleanly ABOVE head with clear gap!
    build_beveled_box(
        mb, "mallet_head", "hardwood",
        center=Vector((-0.106, -0.094, 0.954)),
        half_dims=(0.060, 0.058, 0.072),
        rot_euler=(math.radians(10.0), math.radians(-26.0), math.radians(-12.0)),
        bevel=0.16, flat_all=True, taper_top=1.08, taper_bot=0.94,
    )

    # =========================================================================
    # 4. ROUGH CHISELED LEFT ARM (+X, RAW GRANITE) + ROPE + FORGED-IRON CHISEL
    # =========================================================================
    # Angular rough-hewn raw granite upper arm/shoulder jutting right to elbow
    build_ptf_tube(
        mb, "arm_l_upper", "granite_raw",
        [
            Vector((+0.165, +0.020, 0.620)),  # rooted deeply in torso_l
            Vector((+0.272, +0.022, 0.580)),  # bulky jagged upper arm slab
            Vector((+0.354, +0.015, 0.592)),  # sharp angular raw stone elbow!
        ],
        [(0.086, 0.080), (0.084, 0.078), (0.076, 0.072)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, squircle_p=3.2, jitter_amp=0.07, jitter_seed=11,
    )

    # Angular raw granite forearm rising up-inward toward shoulder to hold chisel
    fore_l_pts = [
        Vector((+0.346, +0.012, 0.590)),  # anchored cleanly in elbow
        Vector((+0.316, -0.032, 0.652)),  # faceted raw forearm
        Vector((+0.266, -0.075, 0.702)),  # wrist inside hemp rope cuff
        Vector((+0.222, -0.102, 0.736)),  # anchored into fist_l
    ]
    build_ptf_tube(
        mb, "arm_l_fore", "granite_raw",
        fore_l_pts,
        [(0.076, 0.072), (0.070, 0.068), (0.058, 0.056), (0.052, 0.050)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, squircle_p=3.2, jitter_amp=0.06, jitter_seed=19,
    )

    # Coiled braided tan hemp rope cuff (`rope_l`) wrapped around rough left wrist!
    rope_l_dir = (fore_l_pts[3] - fore_l_pts[1]).normalized()
    rope_l_c = Vector((+0.276, -0.066, 0.692))
    build_ptf_tube(
        mb, "rope_l", "hemp_rope",
        [
            rope_l_c - rope_l_dir * 0.044,
            rope_l_c - rope_l_dir * 0.014,
            rope_l_c + rope_l_dir * 0.014,
            rope_l_c + rope_l_dir * 0.044,
        ],
        [(0.076, 0.074), (0.080, 0.078), (0.078, 0.076), (0.070, 0.068)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )

    # Chunky blocky raw-granite fist (`fist_l`) gripping the forged-iron chisel!
    FIST_L_C = Vector((+0.208, -0.112, 0.746))
    build_z_lathe(
        mb, "fist_l", "granite_raw",
        center_base=FIST_L_C,
        profile_zr=[
            (-0.048, 0.062, 0.056),
            (-0.016, 0.076, 0.066),
            (+0.022, 0.076, 0.066),
            (+0.052, 0.060, 0.052),
        ],
        rot_euler=(math.radians(10.0), math.radians(-38.0), math.radians(18.0)),
        n_seg=6, flat_caps=True, flat_all=True, squircle_p=3.8,
    )

    # Bold dark forged-iron sculptor's chisel (`chisel`) biting into his unfinished left collarbone!
    CH_TIP = Vector((+0.094, -0.112, 0.642))   # honed steel tip biting right into raw granite chest!
    CH_BUTT = Vector((+0.282, -0.124, 0.818))  # forged square striking butt protruding above fist_l!
    build_ptf_tube(
        mb, "chisel", "forged_iron",
        [
            CH_TIP,
            CH_TIP.lerp(CH_BUTT, 0.18),
            CH_TIP.lerp(CH_BUTT, 0.85),
            CH_BUTT,
        ],
        [(0.007, 0.005), (0.024, 0.020), (0.022, 0.020), (0.027, 0.024)],
        n_seg=4, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, phase=math.pi * 0.25,
    )

    # =========================================================================
    # 5. DISTRESSED BROWN LEATHER SCULPTOR'S APRON + TWIN STITCHED POCKETS
    # =========================================================================
    # Thick leather waist belt cinching cleanly around lower torso
    build_z_lathe(
        mb, "apron_belt", "leather_apron",
        center_base=Vector((+0.004, +0.008, 0.352)),
        profile_zr=[
            (0.000, 0.172, 0.140),
            (0.022, 0.184, 0.150),
            (0.044, 0.175, 0.142),
        ],
        n_seg=10, flat_caps=True, flat_all=False, squircle_p=2.4,
    )

    # Strictly convex curved trapezoidal leather front apron flap (`apron_front`, zero self-crossings!)
    # bow (0.011) < 0.40 * thk (0.028) guarantees cap centroids stay strictly inside slab!
    apron_rings = []
    apron_levels = [
        # (z, half_w, cy_front, bow, thk)
        (0.168, 0.182, -0.148, 0.011, 0.028),
        (0.236, 0.170, -0.143, 0.011, 0.028),
        (0.308, 0.158, -0.137, 0.011, 0.028),
        (0.376, 0.150, -0.130, 0.010, 0.028),
    ]
    for z, hw, cy_front, bow, thk in apron_levels:
        us = [-1.0, -0.38, +0.38, +1.0]
        outer_pts = []
        inner_pts = []
        for u in us:
            x = -0.004 + u * hw
            y_out = cy_front + bow * (u * u)
            outer_pts.append(Vector((x, y_out, z)))
            inner_pts.append(Vector((x * 0.96, y_out + thk, z)))
        ring = list(reversed(inner_pts)) + outer_pts
        apron_rings.append(ring)
    mb.add_lofted_tube("apron_front", "leather_apron", apron_rings, flat_caps=True, flat_all=False)

    # Leather side-hip wrap flap (`apron_side_r`) draping down his right (-X) outer hip
    build_ptf_tube(
        mb, "apron_side_r", "leather_apron",
        [
            Vector((-0.148, -0.025, 0.368)),
            Vector((-0.192, -0.048, 0.305)),
            Vector((-0.212, -0.055, 0.238)),
        ],
        [(0.048, 0.014), (0.044, 0.013), (0.032, 0.010)],
        n_seg=6, up_hint=Vector((-1.0, 0.0, 0.0)),
        flat_caps=True, flat_all=False, squircle_p=3.0,
    )

    # Twin sleek stitched rectangular leather tool pockets (`pocket_r`, `pocket_l`) flush on apron front!
    build_beveled_box(
        mb, "pocket_r", "leather_apron",
        center=Vector((-0.094, -0.149, 0.246)),
        half_dims=(0.046, 0.010, 0.050),
        rot_euler=(math.radians(3.0), 0.0, math.radians(-8.0)),
        bevel=0.14, flat_all=True,
    )
    build_beveled_box(
        mb, "pocket_l", "leather_apron",
        center=Vector((+0.088, -0.146, 0.248)),
        half_dims=(0.046, 0.010, 0.050),
        rot_euler=(math.radians(3.0), 0.0, math.radians(+9.0)),
        bevel=0.14, flat_all=True,
    )

    # =========================================================================
    # 6. POWERFUL WIDE-STANCE LEGS & 4-TOED BLOCKY GRANITE FEET (Z_min = 0.000)
    # =========================================================================
    # --- RIGHT LEG (-X, viewer's LEFT): POLISHED GLOSSY SCULPTED GRANITE ---
    build_ptf_tube(
        mb, "thigh_r", "granite_polished",
        [
            Vector((-0.095, -0.012, 0.330)),  # rooted solidly in pelvis
            Vector((-0.168, -0.068, 0.268)),  # bulging glossy quad sweep!
            Vector((-0.218, -0.104, 0.194)),  # muscular sculpted knee
        ],
        [(0.094, 0.088), (0.102, 0.094), (0.088, 0.082)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )
    build_ptf_tube(
        mb, "shin_r", "granite_polished",
        [
            Vector((-0.214, -0.102, 0.214)),  # thick seamless knee overlap
            Vector((-0.240, -0.108, 0.136)),  # stout muscular calf
            Vector((-0.246, -0.114, 0.055)),  # ankle planted in foot_r
        ],
        [(0.088, 0.082), (0.084, 0.080), (0.076, 0.074)],
        n_seg=8, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=False,
    )
    # Heavy sculpted right granite foot resting FLAT on Z = 0.000!
    FOOT_R_C = Vector((-0.248, -0.136, 0.000))
    FOOT_R_YAW = math.radians(-14.0)
    FOOT_R_ROT = Euler((0.0, 0.0, FOOT_R_YAW), "XYZ").to_matrix()
    build_z_lathe(
        mb, "foot_r", "granite_polished",
        center_base=FOOT_R_C,
        profile_zr=[
            (0.000, 0.092, 0.100),  # dead-flat sole on Z = 0.000!
            (0.056, 0.094, 0.102),  # chunky foot block
            (0.090, 0.076, 0.080),  # beveled instep meeting ankle
        ],
        rot_euler=(0.0, 0.0, FOOT_R_YAW),
        n_seg=8, flat_caps=True, flat_all=False, squircle_p=3.4,
    )
    # 4 individually sculpted blocky polished granite toes (`toe_r0..3`) flat on Z = 0.000!
    for ti, tx_loc in enumerate([-0.058, -0.019, +0.019, +0.058]):
        toe_sz_z = 0.046 if ti == 3 else (0.042 if ti in (1, 2) else 0.038)
        toe_pos = FOOT_R_C + FOOT_R_ROT @ Vector((tx_loc, -0.102, 0.0))
        build_z_lathe(
            mb, f"toe_r{ti}", "granite_polished",
            center_base=toe_pos,
            profile_zr=[
                (0.000, 0.017, 0.028),
                (toe_sz_z * 0.72, 0.0175, 0.029),
                (toe_sz_z, 0.014, 0.022),
            ],
            rot_euler=(0.0, 0.0, FOOT_R_YAW),
            n_seg=4, flat_caps=True, flat_all=False, phase=math.pi * 0.25,
        )

    # --- LEFT LEG (+X, viewer's RIGHT): ROUGH FACETED RAW GRANITE ---
    build_ptf_tube(
        mb, "thigh_l", "granite_raw",
        [
            Vector((+0.098, +0.022, 0.328)),  # rooted solidly in pelvis
            Vector((+0.158, +0.040, 0.255)),  # rough faceted raw thigh slab
            Vector((+0.192, +0.052, 0.188)),  # jagged angular knee
        ],
        [(0.088, 0.084), (0.092, 0.086), (0.078, 0.076)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, squircle_p=3.4, jitter_amp=0.07, jitter_seed=27,
    )
    build_ptf_tube(
        mb, "shin_l", "granite_raw",
        [
            Vector((+0.188, +0.050, 0.200)),  # anchored cleanly in knee
            Vector((+0.205, +0.058, 0.128)),  # blocky angular stone shin
            Vector((+0.214, +0.062, 0.055)),  # ankle planted in foot_l
        ],
        [(0.078, 0.074), (0.076, 0.074), (0.072, 0.070)],
        n_seg=6, up_hint=Vector((0.0, -1.0, 0.0)),
        flat_caps=True, flat_all=True, squircle_p=3.4, jitter_amp=0.06, jitter_seed=33,
    )
    # Chunky flat-shaded raw granite left foot resting FLAT on Z = 0.000!
    FOOT_L_C = Vector((+0.218, +0.044, 0.000))
    FOOT_L_YAW = math.radians(+22.0)
    FOOT_L_ROT = Euler((0.0, 0.0, FOOT_L_YAW), "XYZ").to_matrix()
    build_z_lathe(
        mb, "foot_l", "granite_raw",
        center_base=FOOT_L_C,
        profile_zr=[
            (0.000, 0.084, 0.092),  # dead-flat sole on Z = 0.000!
            (0.052, 0.086, 0.094),
            (0.084, 0.070, 0.074),
        ],
        rot_euler=(0.0, 0.0, FOOT_L_YAW),
        n_seg=6, flat_caps=True, flat_all=True, squircle_p=3.8,
    )
    # 4 chunky flat-shaded blocky raw granite toes (`toe_l0..3`) flat on Z = 0.000!
    for ti, tx_loc in enumerate([-0.052, -0.017, +0.017, +0.052]):
        toe_sz_z = 0.044 if ti == 0 else (0.040 if ti in (1, 2) else 0.036)
        toe_pos = FOOT_L_C + FOOT_L_ROT @ Vector((tx_loc, -0.094, 0.0))
        build_z_lathe(
            mb, f"toe_l{ti}", "granite_raw",
            center_base=toe_pos,
            profile_zr=[
                (0.000, 0.0155, 0.025),
                (toe_sz_z * 0.72, 0.016, 0.026),
                (toe_sz_z, 0.013, 0.020),
            ],
            rot_euler=(0.0, 0.0, FOOT_L_YAW),
            n_seg=4, flat_caps=True, flat_all=True, phase=math.pi * 0.25,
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


def _granite_speckle(lu: np.ndarray, lv: np.ndarray, seed: int, scale: float = 1.0) -> tuple:
    """
    Authentic fine salt-and-pepper speckled gray granite crystal matrix:
    returns (rgb, fine_height) with quartz (bright), warm feldspar (mid-gray), and biotite mica (dark).
    """
    n_macro = _fbm(lu, lv, 6.0 * scale, 6.0 * scale, 3, seed)
    n_med = _vnoise(lu, lv, 38.0 * scale, 38.0 * scale, seed + 13)
    n_fine = _vnoise(lu, lv, 86.0 * scale, 86.0 * scale, seed + 29)
    n_mica = _vnoise(lu, lv, 68.0 * scale, 68.0 * scale, seed + 47)
    n_qtz = _vnoise(lu, lv, 76.0 * scale, 76.0 * scale, seed + 71)

    base = np.array([0.46, 0.45, 0.43], dtype=np.float32)
    warm = np.array([0.55, 0.52, 0.48], dtype=np.float32)
    quartz = np.array([0.84, 0.83, 0.80], dtype=np.float32)
    mica = np.array([0.11, 0.12, 0.13], dtype=np.float32)

    c = base * (1.0 - n_macro[..., None] * 0.45) + warm * (n_macro[..., None] * 0.45)
    c += (n_med[..., None] - 0.5) * 0.14

    mica_mask = np.clip((n_mica - 0.62) * 5.6, 0.0, 1.0)
    qtz_mask = np.clip((n_qtz - 0.63) * 5.2, 0.0, 1.0)
    fine_dark = np.clip((0.30 - n_fine) * 4.2, 0.0, 1.0) * 0.52

    c = c * (1.0 - mica_mask[..., None] * 0.84) + mica * (mica_mask[..., None] * 0.84)
    c = c * (1.0 - qtz_mask[..., None] * 0.68) + quartz * (qtz_mask[..., None] * 0.68)
    c = c * (1.0 - fine_dark[..., None]) + mica * fine_dark[..., None]

    h = 0.50 + 0.07 * (qtz_mask - mica_mask) + 0.05 * (n_fine - 0.5)
    return np.clip(c, 0.0, 1.0), h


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
        x0 = max(0, int(math.floor(u0 * res)) - BLEED_PX)
        x1 = min(res, int(math.ceil(u1 * res)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - v1) * res)) - BLEED_PX)
        y1 = min(res, int(math.ceil((1.0 - v0) * res)) + BLEED_PX)

        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
        U, V = np.meshgrid(xs, ys)
        lu = np.clip((U - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((V - v0) / max(1e-6, v1 - v0), 0.0, 1.0)

        seed = idx * 37 + 11
        n_coarse = _fbm(lu, lv, 6.0, 6.0, 3, seed)
        n_fine = _fbm(lu, lv, 24.0, 24.0, 2, seed + 5)
        n_micro = _vnoise(lu, lv, 60.0, 60.0, seed + 13)

        c = np.zeros(lu.shape + (3,), dtype=np.float32)
        ao = np.ones_like(lu)
        ro = np.full_like(lu, 0.75)
        me = np.zeros_like(lu)
        ht = np.full_like(lu, 0.5)
        em = np.zeros(lu.shape + (3,), dtype=np.float32)

        if role == "granite_polished":
            # Gleaming, mirror-buffed sculpted speckled gray granite!
            sc = 1.35 if name in ("torso_r", "thigh_r", "bicep_r") else 0.95
            c, ht = _granite_speckle(lu, lv, seed, scale=sc)
            ao = np.clip(0.84 + 0.16 * np.sin(lv * math.pi) - 0.07 * (1.0 - n_coarse), 0.68, 1.0)
            # Glossy polished stone finish (roughness 0.09..0.18) so studio lights gleam on sculpted muscles!
            ro = np.clip(0.12 + 0.05 * (n_fine - 0.5) + 0.04 * (1.0 - ht), 0.08, 0.20)
            ht = 0.50 + 0.16 * (ht - 0.50)

            if name == "fist_r":
                kn = np.exp(-(((lv - 0.34) / 0.030) ** 2)) + np.exp(-(((lv - 0.54) / 0.030) ** 2)) + np.exp(-(((lv - 0.74) / 0.030) ** 2))
                kn = np.clip(kn, 0.0, 1.0)
                c *= (1.0 - 0.32 * kn[..., None])
                ao *= (1.0 - 0.36 * kn)
                ht -= 0.22 * kn
                ro = np.clip(ro + 0.35 * kn, 0.08, 0.75)

        elif role == "granite_raw":
            # Rough, matte, freshly chiseled raw speckled granite with natural angular chisel tooling (NO zebra stripes)!
            sc = 1.30 if name in ("torso_l", "thigh_l", "arm_l_upper") else 0.95
            c, h_sp = _granite_speckle(lu, lv, seed, scale=sc)
            # Subtle dusty chalky stone lift on raw unpolished granite
            c = c * 0.92 + np.array([0.09, 0.09, 0.085], dtype=np.float32)
            # Crisp subtle diagonal chisel-facet tooling primarily in normal relief + gentle chalky facet sheen!
            diag = lu * 16.0 + lv * 11.0 + 0.75 * (n_coarse - 0.5)
            gouge = np.sin(diag * math.pi * 2.0)
            ridge = np.power(np.clip(0.5 + 0.5 * gouge, 0.0, 1.0), 0.75)
            groove_dark = np.clip(-gouge, 0.0, 1.0) ** 2.0
            chalk_edge = np.exp(-((gouge - 0.80) / 0.22) ** 2) * 0.10

            c = c * (1.0 - 0.14 * groove_dark[..., None]) + chalk_edge[..., None] * np.array([0.88, 0.86, 0.83], dtype=np.float32)
            ao = np.clip(0.88 - 0.18 * groove_dark - 0.10 * (1.0 - n_coarse), 0.56, 1.0)
            ro = np.clip(0.88 + 0.07 * (n_fine - 0.5) + 0.04 * groove_dark, 0.80, 0.96)
            ht = 0.36 + 0.34 * ridge + 0.22 * (h_sp - 0.50)

            if name == "fist_l":
                kn = np.exp(-(((lv - 0.35) / 0.032) ** 2)) + np.exp(-(((lv - 0.56) / 0.032) ** 2)) + np.exp(-(((lv - 0.75) / 0.032) ** 2))
                kn = np.clip(kn, 0.0, 1.0)
                c *= (1.0 - 0.32 * kn[..., None])
                ao *= (1.0 - 0.36 * kn)
                ht -= 0.22 * kn

        elif role == "granite_head":
            # Iconic SPLIT HEAD: right half (u < 0.50, -X) smoother carved granite,
            # left half (u >= 0.50, +X) rough chiseled raw speckled granite!
            c, h_sp = _granite_speckle(lu, lv, seed, scale=1.30)
            split_u = 0.505 + 0.025 * (lv - 0.5) + 0.014 * np.sin(lv * 18.0)
            raw_mask = np.clip((lu - split_u) * 28.0, 0.0, 1.0)
            raw_mask = np.where(lu < 0.18, 0.0, raw_mask)

            diag = lu * 18.0 + lv * 13.0 + 0.65 * (n_coarse - 0.5)
            gouge = np.sin(diag * math.pi * 2.0)
            groove_dark = np.clip(-gouge, 0.0, 1.0) ** 2.0
            chalk_edge = np.exp(-((gouge - 0.80) / 0.22) ** 2) * 0.11
            c_raw = c * 0.92 + np.array([0.09, 0.09, 0.085], dtype=np.float32)
            c_raw = c_raw * (1.0 - 0.15 * groove_dark[..., None]) + chalk_edge[..., None] * np.array([0.88, 0.86, 0.83], dtype=np.float32)

            c = c * (1.0 - raw_mask[..., None]) + c_raw * raw_mask[..., None]
            ro = 0.52 * (1.0 - raw_mask) + 0.90 * raw_mask + 0.04 * (n_fine - 0.5)
            ao = np.clip(0.90 - 0.18 * groove_dark * raw_mask, 0.58, 1.0)
            ht = 0.50 + 0.16 * (h_sp - 0.5) + raw_mask * (0.20 * gouge)

            # Carved recessed dark eye socket around u=0.452, v=0.615 (right side of face, -X!)
            du_e = (lu - 0.452) / 0.038
            dv_e = (lv - 0.615) / 0.088
            de = np.sqrt(du_e * du_e + dv_e * dv_e)
            sock = np.clip((1.15 - de) * 3.5, 0.0, 1.0)
            c *= (1.0 - 0.72 * sock[..., None])
            ao *= (1.0 - 0.65 * sock)
            ht -= 0.30 * sock

            # WIDE ROARING SAWTOOTH-TOOTHED GRANITE MOUTH across lower front (u in [0.405, 0.605], v in [0.22, 0.48])!
            tooth_u = (lu - 0.405) / 0.20
            saw_top = 0.450 - 0.056 * (1.0 - np.abs(((tooth_u * 4.5) % 1.0) * 2.0 - 1.0))
            saw_bot = 0.250 + 0.052 * (1.0 - np.abs((((tooth_u * 4.5) + 0.5) % 1.0) * 2.0 - 1.0))
            arch = 0.028 * np.sin(np.clip(tooth_u, 0.0, 1.0) * math.pi)
            saw_top = saw_top + arch
            saw_bot = saw_bot - arch * 0.4

            dist_top = (saw_top - lv) * 44.0
            dist_bot = (lv - saw_bot) * 44.0
            dist_sides = np.minimum((lu - 0.408) * 55.0, (0.602 - lu) * 55.0)
            mouth_mask = np.clip(np.minimum(np.minimum(dist_top, dist_bot), dist_sides), 0.0, 1.0)
            teeth_rim = np.exp(-((lv - saw_top) / 0.018) ** 2) + np.exp(-((lv - saw_bot) / 0.018) ** 2)
            teeth_rim = np.clip(teeth_rim, 0.0, 1.0) * np.clip(dist_sides * 0.5, 0.0, 1.0) * (1.0 - mouth_mask)

            mouth_col = np.array([0.04, 0.04, 0.05], dtype=np.float32)
            c = c * (1.0 - mouth_mask[..., None]) + mouth_col * mouth_mask[..., None]
            c = np.clip(c + teeth_rim[..., None] * np.array([0.24, 0.23, 0.22], dtype=np.float32), 0.0, 1.0)
            ao = ao * (1.0 - 0.80 * mouth_mask)
            ro = ro * (1.0 - mouth_mask) + 0.94 * mouth_mask
            ht = ht - 0.40 * mouth_mask + 0.14 * teeth_rim

        elif role == "glow_eye":
            # Radiant glowing white-ice-blue carved stone eye!
            du = (lu - 0.50) / 0.30
            dv = (lv - 0.50) / 0.36
            r = np.sqrt(du * du + dv * dv)
            core = np.clip(1.0 - r * 0.65, 0.0, 1.0)
            halo = np.clip(1.0 - r * 0.35, 0.0, 1.0)
            c_core = np.array([0.99, 0.995, 1.00], dtype=np.float32)
            c_edge = np.array([0.62, 0.70, 0.78], dtype=np.float32)
            c = c_edge * (1.0 - core[..., None]) + c_core * core[..., None]
            em = np.array([0.96, 0.98, 1.00], dtype=np.float32) * (0.55 + 0.45 * halo)[..., None]
            ro = np.full_like(lu, 0.10)
            ao = np.ones_like(lu)

        elif role == "cloth_bandana":
            # Dark charcoal-slate draped woven neck kerchief with soft fabric folds!
            f_hi = np.array([0.36, 0.35, 0.37], dtype=np.float32)
            f_lo = np.array([0.15, 0.15, 0.17], dtype=np.float32)
            folds = 0.5 + 0.5 * np.sin(lv * math.pi * 6.0 + np.sin(lu * math.pi * 4.0) * 1.2)
            weave = (np.sin(lu * 190.0) * np.sin(lv * 190.0)) * 0.02 + (n_micro - 0.5) * 0.04
            t = np.clip(0.35 + 0.50 * folds + 0.18 * (n_coarse - 0.5), 0.0, 1.0)
            c = f_lo * (1.0 - t[..., None]) + f_hi * t[..., None] + weave[..., None]
            ao = np.clip(0.66 + 0.34 * folds, 0.52, 1.0)
            ro = np.clip(0.88 + 0.07 * (n_fine - 0.5), 0.78, 0.96)
            ht = 0.35 + 0.35 * folds + 0.08 * (n_micro - 0.5)

        elif role == "hemp_rope":
            # Natural sandy-tan braided coiled hemp wrist wraps (4 rounded stacked rope loops)!
            r_hi = np.array([0.66, 0.55, 0.38], dtype=np.float32)
            r_lo = np.array([0.36, 0.28, 0.18], dtype=np.float32)
            coils = np.sin(lv * math.pi * 8.0)
            coil_dome = np.power(np.clip(0.5 + 0.5 * coils, 0.0, 1.0), 0.55)
            coil_gap = np.clip(-coils, 0.0, 1.0) ** 2.4
            braid = 0.5 + 0.5 * np.sin((lu * 26.0 + lv * 10.0) * math.pi)
            c = r_lo * (1.0 - coil_dome[..., None]) + r_hi * coil_dome[..., None]
            c *= (0.88 + 0.18 * braid[..., None] + 0.06 * (n_fine - 0.5)[..., None])
            c *= (1.0 - 0.28 * coil_gap[..., None])
            ao = np.clip(0.90 - 0.34 * coil_gap, 0.52, 1.0)
            ro = np.clip(0.86 + 0.08 * (n_micro - 0.5), 0.76, 0.96)
            ht = 0.26 + 0.46 * coil_dome + 0.18 * braid - 0.16 * coil_gap

        elif role == "hardwood":
            # Warm seasoned walnut/oak sculptor's mallet with rich wood grain & worn chamfers!
            w_hi = np.array([0.52, 0.34, 0.18], dtype=np.float32)
            w_lo = np.array([0.24, 0.14, 0.07], dtype=np.float32)
            grain = 0.5 + 0.5 * np.sin((lu * 18.0 + n_coarse * 4.5) * math.pi)
            streaks = _fbm(lu, lv, 18.0, 4.0, 3, seed + 3)
            t = np.clip(0.35 + 0.40 * streaks + 0.25 * grain, 0.0, 1.0)
            c = w_lo * (1.0 - t[..., None]) + w_hi * t[..., None]
            edge_wear = np.exp(-(((lv - 0.14) / 0.04) ** 2)) + np.exp(-(((lv - 0.86) / 0.04) ** 2))
            c = np.clip(c + edge_wear[..., None] * np.array([0.13, 0.09, 0.05], dtype=np.float32), 0.0, 1.0)
            ao = np.clip(0.80 + 0.20 * streaks, 0.62, 1.0)
            ro = np.clip(0.62 + 0.16 * (1.0 - grain) + 0.08 * (n_fine - 0.5), 0.46, 0.82)
            ht = 0.46 + 0.18 * grain + 0.10 * (n_fine - 0.5)

        elif role == "forged_iron":
            # Hammered dark forged-iron sculptor's chisel with honed steel bevel tip!
            iron_dark = np.array([0.18, 0.18, 0.20], dtype=np.float32)
            iron_mid = np.array([0.36, 0.36, 0.39], dtype=np.float32)
            steel_tip = np.array([0.66, 0.67, 0.70], dtype=np.float32)
            tip_mask = np.clip((0.28 - lv) * 5.5, 0.0, 1.0)
            c = iron_dark * (1.0 - n_coarse[..., None] * 0.6) + iron_mid * (n_coarse[..., None] * 0.6)
            c = c * (1.0 - tip_mask[..., None]) + steel_tip * tip_mask[..., None]
            me = np.clip(0.84 + 0.10 * tip_mask, 0.78, 0.95)
            ro = np.clip(0.42 - 0.20 * tip_mask + 0.10 * (n_fine - 0.5), 0.18, 0.56)
            ao = np.clip(0.82 + 0.18 * n_coarse, 0.65, 1.0)
            ht = 0.50 + 0.12 * (n_fine - 0.5) * (1.0 - tip_mask)

        elif role == "leather_apron":
            # Rich warm distressed chestnut-saddle leather apron with soft drapery folds & border stitching!
            l_hi = np.array([0.56, 0.36, 0.18], dtype=np.float32)
            l_lo = np.array([0.28, 0.17, 0.08], dtype=np.float32)
            scuff = np.clip(0.45 + 0.35 * (n_coarse - 0.5) + 0.24 * (n_fine - 0.5), 0.0, 1.0)
            drape = 0.5 + 0.5 * np.sin((lu * 6.0 + lv * 1.4) * math.pi) if name == "apron_front" else 0.5
            t = np.clip(scuff * 0.72 + drape * 0.28, 0.0, 1.0)
            c = l_lo * (1.0 - t[..., None]) + l_hi * t[..., None]
            # Darker worn creases & subtle pale stitching along hem & pocket borders
            hem = np.exp(-(((lv - 0.12) / 0.028) ** 2)) + np.exp(-(((lv - 0.88) / 0.028) ** 2))
            stitch_dash = np.clip(np.sin(lu * math.pi * 28.0) * 2.5, 0.0, 1.0)
            st = np.clip(hem * stitch_dash, 0.0, 1.0) * 0.40
            c = c * (1.0 - st[..., None]) + np.array([0.78, 0.62, 0.42], dtype=np.float32) * st[..., None]
            ao = np.clip(0.74 + 0.26 * t, 0.54, 1.0)
            ro = np.clip(0.70 + 0.14 * (n_fine - 0.5) - 0.08 * scuff, 0.54, 0.88)
            ht = 0.46 + 0.12 * (n_micro - 0.5) + 0.16 * drape + 0.15 * st

        albedo[y0:y1, x0:x1] = np.clip(c, 0.0, 1.0)
        ao_map[y0:y1, x0:x1] = np.clip(ao, 0.0, 1.0)
        rough_map[y0:y1, x0:x1] = np.clip(ro, 0.04, 1.0)
        metal_map[y0:y1, x0:x1] = np.clip(me, 0.0, 1.0)
        height_map[y0:y1, x0:x1] = np.clip(ht, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Convert height_map -> OpenGL tangent-space Normal map (+X right, +Y up)
    strength = 3.0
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

    mat = bpy.data.materials.new("M_MaulGranite")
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
    bsdf.inputs["Emission Strength"].default_value = 2.6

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


def _setup_studio_scene(samples: int = 32, res: int = 560):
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
        ("Key",  (-1.8, -2.2, 2.3), 185.0, 1.4, (1.00, 0.99, 0.96)),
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
        ("matched_3q", Vector((-0.65, -1.82, 0.60)), Vector((0.0, 0.0, 0.49))),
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

    # 2. BOPIS Cart 2.0m Side-by-Side Comparison (LEFT: Original 3,946t loop.glb, RIGHT: New sculpt)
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

    shelf_z = 0.65
    add_box("ShelfBottom", (0.0, 0.05, shelf_z - 0.025), (2.20, 0.90, 0.05))
    add_box("ShelfTop",    (0.0, 0.05, shelf_z + 0.85),  (2.20, 0.90, 0.05))
    add_box("ShelfBack",   (0.0, 0.48, shelf_z + 0.40),  (2.20, 0.05, 0.90))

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
    oroot.location = (-0.36 - ocx * osc, -ocy * osc, shelf_z - ocz * osc)

    pre_objs2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(GLB_OUT))
    n_objs = [o for o in bpy.data.objects if o not in pre_objs2]
    for o in n_objs:
        if o.parent is None:
            o.scale = (MAX_M, MAX_M, MAX_M)
            o.location = (+0.36, 0.0, shelf_z)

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
    draw.rectangle([0, hdr_h - 4, W, hdr_h], fill=(208, 138, 68))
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
                pdraw.rectangle([10, panel_sz - 34, 228, panel_sz - 8], fill=(16, 20, 30), outline=(208, 138, 68))
                pdraw.text((18, panel_sz - 29), tag_l, fill=(235, 240, 250), font=f_lbl)
                pdraw.rectangle([panel_sz - 208, panel_sz - 34, panel_sz - 10, panel_sz - 8], fill=(16, 20, 30), outline=(208, 138, 68))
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
        "source_pack": "scenery/loop.glb",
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
        "material_names": ["M_MaulGranite"],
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
            "original_dims_blender_xyz": [0.7552, 0.4565, 1.0],
            "new_dims_blender_xyz": pf["dims_blender"],
        },
        "shells_summary": mb.shells_meta,
    }
    METRICS_OUT.write_text(json.dumps(metrics, indent=2) + "\n")


def main():
    print(f"Building {DISPLAY_NAME} ({MODEL_NAME})...")
    mb, layout = build_maul_granite_mesh()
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
