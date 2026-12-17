#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Orbitot (orbitot, Gallery #116, Moon Buddies)
"Orange eyes flank a clear dome on a white pedestal robot"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for orbitot (+ orbitot_shell):
  - Target budget: ~2,200-3,800 tris (vs 5,796 combined packed tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_Orbitot), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "orbitot"
  - Extras: {"model": "orbitot", "study": "neon-vendor-sculpts", "expected_assemblies": 1,
             "replaces_transparent_shell": true, "replaces_shell_id": "orbitot_shell"}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to orbitot.jpg & collectibles.glb shelf pose/aspect (~0.75 x 0.73 x 1.00):
      1. Glossy cream-white mid-century egg/goblet enamel body with crisp alternating
         tangerine-orange & avocado-olive scalloped teardrop petals, sweeping orange brow yoke,
         and razor-sharp green 8-ray atomic starburst cheek decals
      2. Stylized 100% OPAQUE smoked-glass space dome framed by a gleaming chrome bezel ring,
         painted with a luminous glowing golden-amber helical coil, chrome interior cap/base,
         Fresnel glass edge depth, and crisp curved white studio-window specular reflections
      3. Twin chrome-stalked glossy bright orange eyeball spheres mounted in chrome sockets,
         rimmed with metallic bezels and crisp 4-pointed black atomic-star pupils
      4. Mischievous chrome-rimmed crescent grin with 6 gleaming metallic fang teeth
      5. Articulated bent chrome pincer-claw arms emerging from bright orange shoulder sockets
      6. Sleek chrome hourglass pedestal stem on a concentric cream/orange/olive retro base
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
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

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/orbitot"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/orbitot.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "orbitot"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Orbitot"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_BODY_TRIS = 5236
ORIGINAL_SHELL_TRIS = 560
ORIGINAL_COMBINED_TRIS = ORIGINAL_BODY_TRIS + ORIGINAL_SHELL_TRIS  # 5,796
ORIGINAL_DIMS_BLENDER = [0.7455, 0.7300, 1.0]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation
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
        u = min(1.0, max(0.0, u))
        v = min(1.0, max(0.0, v))
        return (self.u0 + u * (self.u1 - self.u0), self.v0 + v * (self.v1 - self.v0))


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    rects = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv0 = v1 - (r + 1) * ch + pad
        rv1 = v1 - r * ch - pad
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Zero-Crossing Mesh Builders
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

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

    def add_lathe(self, name: str, role: str, center_xy, profile_zr: list[tuple[float, float]],
                  segs: int, rect: AtlasRect):
        """
        Smooth watertight surface of revolution around vertical Z axis at (cx, cy).
        profile_zr: list of (z, radius) from bottom-most pole (r=0) -> intermediate rings (r>0) -> top-most pole (r=0).
        UV convention: seam at +Y (back), u=0.5 faces -Y (front!), v goes 0 (bottom) -> 1 (top).
        Sawtooth pole UVs guarantee strictly positive UV area & 0 overlap!
        """
        assert profile_zr[0][1] == 0.0 and profile_zr[-1][1] == 0.0, "Lathe must start and end with r=0 poles"
        cx, cy = center_xy
        verts = []
        bot_pole = len(verts); verts.append(Vector((cx, cy, profile_zr[0][0])))
        top_pole = len(verts); verts.append(Vector((cx, cy, profile_zr[-1][0])))

        rings_pts = profile_zr[1:-1]
        n_rings = len(rings_pts)
        ring_ids = []
        for z, r in rings_pts:
            row = []
            for s in range(segs):
                # s=0 -> +Y (back), s=segs/4 -> -X (viewer left), s=segs/2 -> -Y (front!), s=3*segs/4 -> +X (viewer right)
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(Vector((cx + r * math.cos(theta), cy + r * math.sin(theta), z)))
            ring_ids.append(row)

        total_steps = n_rings + 1
        tris, uvs = [], []

        # Bottom cap (bot_pole -> ring_ids[0])
        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((bot_pole, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        # Side quads
        for r in range(n_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Top cap (ring_ids[-1] -> top_pole)
        v_last = n_rings / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], top_pole))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        """UV sphere with seam on +Y (back), u=0.5 facing -Y (front), sawtooth pole UVs."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz):
            return c + (R @ Vector((px * radius * sx, py * radius * sy, pz * radius * sz)))

        verts = [xform(0.0, 0.0, 1.0), xform(0.0, 0.0, -1.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.65, ref_up=None):
        """Smooth parallel-transport dome-capped tube along 3D curve `points`."""
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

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
        if ref_up is not None:
            ref = Vector(ref_up).normalized()
            if abs(ref.dot(t0)) > 0.95:
                ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        else:
            ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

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

        sa, sb = scale_ab
        verts, rings_idx = [], []

        def eval_ring(center_pt, ni, bi, r_base, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                rm = r_base * cap_mult
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.92))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.48), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.48), n_e, b_e, r_e, 0.72))
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.92))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(total_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Orbitot Sculpt + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_orbitot_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (High-texel density on Hero Body, Glass Dome, Orange Eyes & Base!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Hero Enamel Body (massive crisp 512x512!)
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Hero Tinted Glass Dome w/ Glowing Coil (512x512!)
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Orange Star Eyes (2x large), Pedestal Base, Orange Arm Sockets
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — Gleaming Chrome Parts (Bezel, Stem, Stalks, Arms, Claws, Teeth, Smile)
    # =========================================================================
    r_body = reg(AtlasRect("body_egg", "retro_body", 0.010, 0.510, 0.490, 0.990))
    r_dome = reg(AtlasRect("space_dome", "glass_dome", 0.510, 0.510, 0.990, 0.990))

    r_eye_l = reg(AtlasRect("eye_ball_l", "orange_eye", 0.010, 0.260, 0.245, 0.490, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_ball_r", "orange_eye", 0.255, 0.260, 0.490, 0.490, {"side": "R"}))
    r_pbase = reg(AtlasRect("pedestal_base", "retro_base", 0.010, 0.010, 0.280, 0.248))
    r_sh_l = reg(AtlasRect("sh_ring_l", "orange_enamel", 0.290, 0.130, 0.388, 0.248))
    r_sh_r = reg(AtlasRect("sh_ring_r", "orange_enamel", 0.396, 0.130, 0.490, 0.248))
    r_mouth_in = reg(AtlasRect("mouth_interior", "mouth_dark", 0.290, 0.010, 0.490, 0.120))

    # 21 Chrome hardware pieces cleanly packed into a 5x5 grid in BOT-RIGHT quadrant
    chrome_rects = build_grid_rects("chrome", "chrome", 25, cols=5, rows=5,
                                    u0=0.508, v0=0.010, u1=0.992, v1=0.492, pad=0.004)
    for r in chrome_rects:
        atlas.append(r)
    c_idx = 0

    def next_chrome():
        nonlocal c_idx
        r = chrome_rects[c_idx]
        c_idx += 1
        return r

    # =========================================================================
    # 1. GLOSSY CREAM-WHITE RETRO EGG/GOBLET BODY (Silky Smooth Lathe!)
    # =========================================================================
    body_profile = [
        (0.188, 0.000),  # bottom pole tucked inside chrome stem top
        (0.194, 0.058),
        (0.214, 0.130),
        (0.252, 0.196),
        (0.312, 0.250),
        (0.385, 0.280),
        (0.465, 0.286),  # widest plump retro equator
        (0.545, 0.278),
        (0.618, 0.260),
        (0.672, 0.240),
        (0.688, 0.165),
        (0.694, 0.000),
    ]
    mb.add_lathe("body_egg", "retro_body", (0.0, 0.0), body_profile, segs=18, rect=r_body)

    # =========================================================================
    # 2. SLEEK CHROME HOURGLASS PEDESTAL STEM & RETRO TIERED BASE
    # =========================================================================
    base_profile = [
        (0.000, 0.000),
        (0.004, 0.128),
        (0.014, 0.160),
        (0.030, 0.164),
        (0.050, 0.142),
        (0.070, 0.102),
        (0.082, 0.052),
        (0.088, 0.000),
    ]
    mb.add_lathe("pedestal_base", "retro_base", (0.0, 0.0), base_profile, segs=16, rect=r_pbase)

    stem_profile = [
        (0.068, 0.000),
        (0.072, 0.064),
        (0.085, 0.052),
        (0.112, 0.037),
        (0.142, 0.032),
        (0.172, 0.039),
        (0.196, 0.056),
        (0.208, 0.064),
        (0.214, 0.000),
    ]
    mb.add_lathe("pedestal_stem", "chrome", (0.0, 0.0), stem_profile, segs=12, rect=next_chrome())

    # =========================================================================
    # 3. STYLIZED OPAQUE SMOKED-GLASS SPACE DOME + CHROME BEZEL RING
    #    Graceful rounded bubble-parabola matching orbitot.jpg!
    # =========================================================================
    dome_cy = 0.010
    dome_profile = [
        (0.658, 0.000),
        (0.668, 0.236),
        (0.692, 0.242),
        (0.748, 0.238),
        (0.812, 0.224),
        (0.876, 0.196),
        (0.930, 0.156),
        (0.968, 0.106),
        (0.990, 0.054),
        (1.000, 0.000),
    ]
    mb.add_lathe("space_dome", "glass_dome", (0.0, dome_cy), dome_profile, segs=18, rect=r_dome)

    mb.add_torus("dome_bezel", "chrome", (0.0, dome_cy * 0.6, 0.674),
                 major_r=0.242, minor_r=0.015, segs_u=16, segs_v=5, rect=next_chrome())

    # =========================================================================
    # 4. TWIN CHROME-STALKED GLOSSY ORANGE EYES WITH 4-POINTED BLACK STAR PUPILS
    # =========================================================================
    for side, sfx, r_eye in [(-1, "l", r_eye_l), (+1, "r", r_eye_r)]:
        sock_pos = Vector((side * 0.102, -0.216, 0.625))
        sock_dir = Vector((side * 0.26, -0.62, 0.74)).normalized()
        sock_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(sock_dir)
        mb.add_torus(f"eye_socket_{sfx}", "chrome", sock_pos,
                     major_r=0.028, minor_r=0.013, segs_u=10, segs_v=5,
                     rect=next_chrome(), rot_euler=sock_quat.to_euler(), scale_xyz=(1.0, 1.0, 1.3))

        p_base = sock_pos - sock_dir * 0.018
        p_mid = sock_pos + sock_dir * 0.072
        p_top = sock_pos + sock_dir * 0.155
        mb.add_tube(f"eye_stalk_{sfx}", "chrome", [p_base, p_mid, p_top],
                    [0.017, 0.014, 0.016], segs=7, rect=next_chrome(), cap_scale=0.55)

        eye_ctr = p_top + sock_dir * 0.036 + Vector((0.0, -0.010, 0.010))
        mb.add_sphere(f"eye_ball_{sfx}", "orange_eye", eye_ctr, 0.072, segs=12, rings=7,
                      rect=r_eye, rot_euler=(math.radians(-6), 0.0, math.radians(side * 12)))

        ring_dir = Vector((side * 0.18, -0.96, 0.16)).normalized()
        ring_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(ring_dir)
        mb.add_torus(f"eye_ring_{sfx}", "chrome", eye_ctr - ring_dir * 0.014,
                     major_r=0.070, minor_r=0.010, segs_u=10, segs_v=5,
                     rect=next_chrome(), rot_euler=ring_quat.to_euler())

    # =========================================================================
    # 5. MISCHIEVOUS CHROME-RIMMED TOOTHY CRESCENT GRIN
    # =========================================================================
    # Recessed dark mouth cavity positioned cleanly BEHIND the gleaming chrome fangs!
    mb.add_sphere("mouth_interior", "mouth_dark", (0.0, -0.214, 0.492), 0.158, segs=10, rings=5,
                  rect=r_mouth_in, scale_xyz=(1.08, 0.40, 0.45))

    lip_top_pts = [
        (-0.174, -0.214, 0.558),
        (-0.120, -0.264, 0.540),
        (-0.056, -0.288, 0.530),
        ( 0.000, -0.295, 0.527),
        ( 0.056, -0.288, 0.530),
        ( 0.120, -0.264, 0.540),
        ( 0.174, -0.214, 0.558),
    ]
    mb.add_tube("mouth_rim_top", "chrome", lip_top_pts,
                [0.011, 0.013, 0.014, 0.014, 0.014, 0.013, 0.011],
                segs=6, rect=next_chrome(), cap_scale=0.55, ref_up=(0.0, 0.0, 1.0))

    lip_bot_pts = [
        (-0.174, -0.214, 0.554),
        (-0.130, -0.260, 0.484),
        (-0.064, -0.290, 0.440),
        ( 0.000, -0.298, 0.428),
        ( 0.064, -0.290, 0.440),
        ( 0.130, -0.260, 0.484),
        ( 0.174, -0.214, 0.554),
    ]
    mb.add_tube("mouth_rim_bot", "chrome", lip_bot_pts,
                [0.011, 0.014, 0.015, 0.015, 0.015, 0.014, 0.011],
                segs=6, rect=next_chrome(), cap_scale=0.55, ref_up=(0.0, 0.0, 1.0))

    # 6 Bold Gleaming Chrome Fang Teeth sitting proudly in front of the dark mouth cavity!
    tooth_specs = [
        (-0.120, -0.262, 0.538, 0.052, 0.020),
        (-0.074, -0.282, 0.532, 0.072, 0.023),
        (-0.026, -0.292, 0.528, 0.086, 0.025),
        ( 0.026, -0.292, 0.528, 0.086, 0.025),
        ( 0.074, -0.282, 0.532, 0.072, 0.023),
        ( 0.120, -0.262, 0.538, 0.052, 0.020),
    ]
    for i, (tx, ty, tz, tlen, trad) in enumerate(tooth_specs):
        p0 = (tx, ty, tz + 0.005)
        p1 = (tx, ty - 0.005, tz - tlen * 0.52)
        p2 = (tx, ty + 0.003, tz - tlen)
        mb.add_tube(f"tooth_{i}", "chrome", [p0, p1, p2], [trad, trad * 0.75, 0.005],
                    segs=5, rect=next_chrome(), scale_ab=(0.62, 1.12), cap_scale=0.45, ref_up=(0.0, 1.0, 0.0))

    # =========================================================================
    # 6. ARTICULATED BENT CHROME PINCHER CLAW ARMS + ORANGE SHOULDER SOCKETS
    # =========================================================================
    for side, sfx, r_sh in [(-1, "l", r_sh_l), (+1, "r", r_sh_r)]:
        sh_pos = Vector((side * 0.274, -0.025, 0.428))
        sh_dir = Vector((side * 0.96, -0.22, -0.10)).normalized()
        sh_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(sh_dir)
        mb.add_torus(f"sh_ring_{sfx}", "orange_enamel", sh_pos,
                     major_r=0.045, minor_r=0.017, segs_u=10, segs_v=5,
                     rect=r_sh, rot_euler=sh_quat.to_euler(), scale_xyz=(1.0, 1.0, 1.25))

        arm_pts = [
            (side * 0.245, -0.022, 0.428),
            (side * 0.312, -0.046, 0.414),
            (side * 0.344, -0.102, 0.398),
            (side * 0.348, -0.172, 0.404),
        ]
        mb.add_tube(f"arm_{sfx}", "chrome", arm_pts, [0.029, 0.027, 0.026, 0.025],
                    segs=7, rect=next_chrome(), cap_scale=0.55)

        wrist_pos = Vector((side * 0.348, -0.184, 0.406))
        wrist_dir = Vector((side * 0.10, -0.99, 0.08)).normalized()
        wrist_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(wrist_dir)
        mb.add_torus(f"wrist_{sfx}", "chrome", wrist_pos,
                     major_r=0.026, minor_r=0.012, segs_u=8, segs_v=5,
                     rect=next_chrome(), rot_euler=wrist_quat.to_euler(), scale_xyz=(1.0, 1.0, 1.2))

        # Bold wide C-Shaped Chrome Pincer Claws flaring outward-forward for unmistakable retro silhouette!
        claw_top_pts = [
            (side * 0.348, -0.182, 0.418),
            (side * 0.362, -0.222, 0.460),
            (side * 0.358, -0.272, 0.472),
            (side * 0.338, -0.306, 0.444),
        ]
        mb.add_tube(f"claw_top_{sfx}", "chrome", claw_top_pts, [0.020, 0.018, 0.015, 0.007],
                    segs=5, rect=next_chrome(), cap_scale=0.52)

        claw_bot_pts = [
            (side * 0.348, -0.182, 0.394),
            (side * 0.362, -0.222, 0.352),
            (side * 0.358, -0.272, 0.340),
            (side * 0.338, -0.306, 0.368),
        ]
        mb.add_tube(f"claw_bot_{sfx}", "chrome", claw_bot_pts, [0.020, 0.018, 0.015, 0.007],
                    segs=5, rect=next_chrome(), cap_scale=0.52)

    assert c_idx <= 25, f"Exceeded chrome grid rects: {c_idx}"

    # =========================================================================
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = "orbitot_shell"

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter (Atomic Mid-Century Glossy Enamel,
# Stylized Opaque Clear-Dome + Glowing Orange Helical Coil, Chrome, Star Eyes)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=3):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(octaves):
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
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


def _draw_atomic_starburst(lu, lv, cu: float, cv: float, rx: float, ry: float):
    """Crisp bold mid-century 8-ray atomic starburst (alternating long/short spokes + round dots at tips!)."""
    du = (lu - cu) / rx
    dv = (lv - cv) / ry
    r = np.sqrt(du * du + dv * dv)
    mask = np.zeros_like(lu, dtype=np.float32)

    np.maximum(mask, np.clip((0.22 - r) * 20.0, 0.0, 1.0), out=mask)

    for k in range(8):
        th = k * (math.pi / 4.0) + math.pi / 12.0
        sp_len = 0.96 if (k % 2 == 0) else 0.72
        ca, sa = math.cos(th), math.sin(th)
        along = du * ca + dv * sa
        perp = np.abs(-du * sa + dv * ca)
        in_seg = (along >= 0.0) & (along <= sp_len)
        spoke = np.clip((0.082 - perp) * 32.0, 0.0, 1.0) * in_seg.astype(np.float32)
        np.maximum(mask, spoke, out=mask)
        tip_d = np.sqrt((du - sp_len * ca) ** 2 + (dv - sp_len * sa) ** 2)
        ball_r = 0.185 if (k % 2 == 0) else 0.145
        ball = np.clip((ball_r - tip_d) * 28.0, 0.0, 1.0)
        np.maximum(mask, ball, out=mask)
    return mask


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.85, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.20
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    CREAM_WHITE = np.array([0.96, 0.91, 0.76], dtype=np.float32)
    TANGERINE = np.array([0.94, 0.39, 0.04], dtype=np.float32)
    AVOCADO = np.array([0.45, 0.53, 0.09], dtype=np.float32)
    CHROME_ALB = np.array([0.91, 0.92, 0.94], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "retro_body":
            col = np.broadcast_to(CREAM_WHITE, lu.shape + (3,)).copy()

            # 1. SIX TALL ALTERNATING TANGERINE-ORANGE & AVOCADO-OLIVE SCALLOPED TEARDROP PETALS
            #    Sweeping generously up the lower half of the egg body (lv up to 0.52 matching orbitot.jpg!)
            n_petals = 6
            for k in range(n_petals):
                uc = (0.50 + k / n_petals) % 1.0
                du = np.abs(lu - uc)
                du = np.minimum(du, 1.0 - du)
                ellipse = (du / 0.074) ** 2 + ((lv - 0.16) / 0.35) ** 2
                in_petal = np.clip((1.0 - ellipse) * 24.0, 0.0, 1.0) * (lv < 0.53).astype(np.float32)
                p_col = TANGERINE if (k % 2 == 0) else AVOCADO
                col = col * (1.0 - in_petal[:, :, None]) + p_col[None, None, :] * in_petal[:, :, None]

            # 2. BOLD SWEEPING TANGERINE-ORANGE UPPER BROW YOKE (lv > 0.64..0.76 matching orbitot.jpg!)
            #    Bold vibrant orange cap arching gracefully around the eye stalks & forehead!
            yoke_edge = 0.68 + 0.055 * np.cos(2.0 * math.pi * (lu - 0.50) * 3.0) - 0.045 * np.exp(-(((lu - 0.50) / 0.15) ** 2))
            in_yoke = np.clip((lv - yoke_edge) * 42.0, 0.0, 1.0)
            col = col * (1.0 - in_yoke[:, :, None]) + TANGERINE[None, None, :] * in_yoke[:, :, None]

            # 3. TWO BOLD AVOCADO-OLIVE MID-CENTURY 8-RAY ATOMIC STARBURST CHEEK DECALS!
            star_l = _draw_atomic_starburst(lu, lv, cu=0.285, cv=0.615, rx=0.068, ry=0.088)
            star_r = _draw_atomic_starburst(lu, lv, cu=0.715, cv=0.615, rx=0.068, ry=0.088)
            star_m = np.maximum(star_l, star_r)
            col = col * (1.0 - star_m[:, :, None]) + AVOCADO[None, None, :] * star_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 + 0.08 * lv, 0.88, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.15
            orm[y0:y1, x0:x1, 2] = 0.03
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

        elif rect.role == "glass_dome":
            # =========================================================================
            # HERO STYLIZED 100% OPAQUE CLEAR SMOKED-GLASS SPACE DOME WITH INNER GLOWING COIL!
            # Key secret for unmistakable "clear smoked glass with narrow glowing coil INSIDE":
            #   - Outer dome stays sleek dark warm-smoked translucent-illusion glass with crisp
            #     curved white studio-window specular reflections on the glass surface!
            #   - The glowing golden-orange helical spring, central rod, chrome base cylinder, and
            #     chrome bell cap finial sit INSIDE a centered inner column window (front u=0.50
            #     and back u=0.00) with dark smoked glass clearly framing BOTH sides!
            # =========================================================================
            def wrap_d(a, b):
                d = np.abs(a - b)
                return np.minimum(d, 1.0 - d)

            # Warm translucent smoked-brown/amber glass tint matching orbitot.jpg!
            glass_dark = np.array([0.20, 0.13, 0.09], dtype=np.float32)
            glass_edge = np.array([0.42, 0.34, 0.30], dtype=np.float32)
            # Subtle bright Fresnel glass shell feel along top crown and sides
            side_fresnel = np.exp(-((wrap_d(lu, 0.25) / 0.12) ** 2)) + np.exp(-((wrap_d(lu, 0.75) / 0.12) ** 2))
            crown_fresnel = np.clip((lv - 0.78) / 0.22, 0.0, 1.0) ** 1.4
            glass_mix = np.clip(0.32 * side_fresnel + 0.45 * crown_fresnel, 0.0, 0.72)
            col = glass_dark[None, None, :] * (1.0 - glass_mix[:, :, None]) + glass_edge[None, None, :] * glass_mix[:, :, None]

            # Inner window coordinate (front u=0.50 & back u=0.00) so the narrow inner mechanism
            # is framed cleanly by dark smoked glass on left & right (never wraps edge-to-edge!)
            df = lu - 0.50
            db = np.where(lu < 0.5, lu, lu - 1.0)
            in_front = np.abs(df) < np.abs(db)
            du_c = np.where(in_front, df, db)  # signed offset from center of front/back view
            ad_c = np.abs(du_c)

            # 1. Chrome Interior Pedestal Base Cylinder inside bottom of dome (lv in [0.02, 0.22], |du| < 0.105)
            base_mask = np.clip((0.105 - ad_c) * 45.0, 0.0, 1.0) * np.clip((0.21 - lv) * 35.0, 0.0, 1.0) * np.clip((lv - 0.01) * 35.0, 0.0, 1.0)
            base_sh = 0.45 + 0.55 * np.cos(du_c / 0.105 * math.pi * 0.85)
            base_col = np.array([0.74, 0.64, 0.52], dtype=np.float32)[None, None, :] * base_sh[:, :, None]
            col = col * (1.0 - 0.82 * base_mask[:, :, None]) + base_col * (0.82 * base_mask[:, :, None])

            # 2. Central Glowing Vertical Rod inside the spring (|du| < 0.022, lv in [0.18, 0.72])
            rod_mask = np.exp(-((ad_c / 0.018) ** 2)) * np.clip((lv - 0.17) * 28.0, 0.0, 1.0) * np.clip((0.72 - lv) * 28.0, 0.0, 1.0)

            # 3. NARROW GLOWING GOLDEN-ORANGE HELICAL SPRING COIL (4 crisp slanted turns, |du| < 0.090, lv in [0.21, 0.70])!
            coil_width_env = np.clip((0.088 - ad_c) * 36.0, 0.0, 1.0)
            coil_v_env = np.clip((lv - 0.20) * 26.0, 0.0, 1.0) * np.clip((0.71 - lv) * 26.0, 0.0, 1.0)
            # Crisp diagonal slant across du_c creates an unmistakable 3D helical spring silhouette!
            helix_p = (lv - 0.21) * 7.8 + du_c * 2.4
            d_turn = np.abs((helix_p - np.floor(helix_p)) - 0.5)
            coil_core = np.exp(-((d_turn / 0.125) ** 2)) * coil_width_env * coil_v_env
            coil_halo = np.exp(-((d_turn / 0.34) ** 2)) * np.exp(-((ad_c / 0.115) ** 2)) * coil_v_env
            # Soft warm amber scatter glowing through the smoked glass around the coil
            amber_scatter = np.exp(-((ad_c / 0.18) ** 2 + ((lv - 0.45) / 0.26) ** 2)) * 0.42

            coil_hot = np.array([1.00, 0.88, 0.26], dtype=np.float32)
            coil_org = np.array([0.99, 0.48, 0.04], dtype=np.float32)
            col = np.clip(
                col
                + amber_scatter[:, :, None] * np.array([0.42, 0.18, 0.03], dtype=np.float32)
                + rod_mask[:, :, None] * coil_org[None, None, :] * 0.75
                + coil_halo[:, :, None] * coil_org[None, None, :] * 0.70
                + coil_core[:, :, None] * coil_hot[None, None, :] * 1.05,
                0.0, 1.0,
            )

            # 4. Sleek Chrome Interior Bell Cap & Finial Knob atop the coil (lv in [0.70, 0.88], |du| < 0.082)!
            cap_w = np.clip(0.082 * (1.0 - 0.70 * np.clip((lv - 0.71) / 0.16, 0.0, 1.0)), 0.018, 0.085)
            cap_mask = np.clip((cap_w - ad_c) * 45.0, 0.0, 1.0) * np.clip((lv - 0.70) * 32.0, 0.0, 1.0) * np.clip((0.88 - lv) * 32.0, 0.0, 1.0)
            cap_sh = 0.55 + 0.45 * np.cos((du_c + 0.018) / np.maximum(cap_w, 0.02) * math.pi * 0.85)
            cap_col = np.array([0.84, 0.84, 0.86], dtype=np.float32)[None, None, :] * cap_sh[:, :, None]
            col = col * (1.0 - 0.88 * cap_mask[:, :, None]) + cap_col * (0.88 * cap_mask[:, :, None])

            # 5. CRISP CURVED WHITE STUDIO-WINDOW GLASS REFLECTIONS ON OUTER DOME SURFACE!
            #    Signature glossy glass streak arching down the left flank (u=0.355) & right flank (u=0.655)
            #    and corresponding rear flanks (u=0.855, u=0.145) — unmistakably clear glass!
            win_fl = np.exp(-((wrap_d(lu, 0.355) / 0.016) ** 2 + ((lv - 0.56) / 0.25) ** 2)) * 1.05
            win_fr = np.exp(-((wrap_d(lu, 0.655) / 0.012) ** 2 + ((lv - 0.58) / 0.20) ** 2)) * 0.55
            win_bl = np.exp(-((wrap_d(lu, 0.855) / 0.016) ** 2 + ((lv - 0.56) / 0.25) ** 2)) * 0.95
            win_br = np.exp(-((wrap_d(lu, 0.145) / 0.012) ** 2 + ((lv - 0.58) / 0.20) ** 2)) * 0.55
            crown_hi = np.exp(-(((lv - 0.93) / 0.05) ** 2)) * 0.32
            glass_spec = np.clip(win_fl + win_fr + win_bl + win_br + crown_hi, 0.0, 1.0)
            spec_sharp = np.clip((glass_spec - 0.26) / 0.46, 0.0, 1.0) ** 1.35

            col = col * (1.0 - spec_sharp[:, :, None] * 0.90) + np.array([0.99, 0.99, 1.00]) * (spec_sharp[:, :, None] * 0.90)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.05  # Crystal-clear glossy glass dome!
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

            emi_coil = (
                coil_core[:, :, None] * coil_hot[None, None, :] * 1.00
                + coil_halo[:, :, None] * coil_org[None, None, :] * 0.48
                + rod_mask[:, :, None] * coil_org[None, None, :] * 0.45
            )
            emi_spec = spec_sharp[:, :, None] * np.array([0.42, 0.42, 0.44], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(emi_coil + emi_spec, 0.0, 1.0)

        elif rect.role == "orange_eye":
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            org_hi = np.array([1.00, 0.56, 0.06], dtype=np.float32)
            org_lo = np.array([0.85, 0.30, 0.02], dtype=np.float32)
            t_sh = np.clip(0.55 + 0.45 * sz, 0.0, 1.0)
            col = org_lo[None, None, :] * (1.0 - t_sh[:, :, None]) + org_hi[None, None, :] * t_sh[:, :, None]

            # Bigger, razor-sharp 4-pointed black atomic star pupil (unmistakable at 2.0m!)
            front_hemi = (sy < -0.25).astype(np.float32)
            ast = (np.abs(sx) / 0.64) ** 0.56 + (np.abs(sz) / 0.66) ** 0.56
            star_mask = np.clip((1.0 - ast) * 26.0, 0.0, 1.0) * front_hemi
            col = col * (1.0 - star_mask[:, :, None]) + np.array([0.03, 0.02, 0.03], dtype=np.float32) * star_mask[:, :, None]

            # Clean upper-left glossy catchlight tucked away from the center of the black star!
            glint = np.exp(-(((sx + 0.42) / 0.14) ** 2 + ((sz - 0.42) / 0.14) ** 2 + ((sy + 0.78) / 0.30) ** 2))
            glint_s = np.clip((glint - 0.28) / 0.42, 0.0, 1.0)
            col = col * (1.0 - glint_s[:, :, None] * 0.85) + np.array([1.0, 0.99, 0.97]) * (glint_s[:, :, None] * 0.85)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09
            orm[y0:y1, x0:x1, 2] = 0.04
            emi_mask = (1.0 - star_mask) * np.clip(-sy * 0.7 + 0.3, 0.0, 1.0)
            emi[y0:y1, x0:x1] = np.clip(org_hi[None, None, :] * (0.28 * emi_mask[:, :, None]) + glint_s[:, :, None] * 0.28, 0.0, 0.75)

        elif rect.role == "retro_base":
            is_white_pin = np.clip((lv - 0.43) * 45.0, 0.0, 1.0)
            is_orange = np.clip((lv - 0.49) * 45.0, 0.0, 1.0)
            is_top_cream = np.clip((lv - 0.66) * 45.0, 0.0, 1.0)

            col = np.broadcast_to(AVOCADO, lu.shape + (3,)).copy()
            col = col * (1.0 - is_white_pin[:, :, None]) + CREAM_WHITE[None, None, :] * is_white_pin[:, :, None]
            col = col * (1.0 - is_orange[:, :, None]) + TANGERINE[None, None, :] * is_orange[:, :, None]
            col = col * (1.0 - is_top_cream[:, :, None]) + CREAM_WHITE[None, None, :] * is_top_cream[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * lv, 0.85, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.15
            orm[y0:y1, x0:x1, 2] = 0.03

        elif rect.role == "orange_enamel":
            alb[y0:y1, x0:x1] = TANGERINE[None, None, :]
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.15
            orm[y0:y1, x0:x1, 2] = 0.04

        elif rect.role == "mouth_dark":
            alb[y0:y1, x0:x1] = np.array([0.04, 0.03, 0.03], dtype=np.float32)[None, None, :]
            orm[y0:y1, x0:x1, 0] = 0.40
            orm[y0:y1, x0:x1, 1] = 0.82
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "chrome":
            n_ch = _smooth_noise_2d(lu, lv, seed=1400 + idx, freq_u=6.0, freq_v=14.0, octaves=2)
            col = CHROME_ALB[None, None, :] * (0.95 + 0.07 * n_ch[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.98
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.94
            nrm[y0:y1, x0:x1] = _height_to_normal(n_ch, strength=0.30)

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
# Single OPAQUE PBR Material (M_Orbitot)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.75
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — luminous golden-orange space coil & glowing orange eyes!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Orbitot_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.50, 0.51, 0.54, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 165.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 105.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (1.0, 0.97, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.95, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="orbitot_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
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

    # Matched 3/4 (gentle left-3/4 matching orbitot.jpg!)
    im_3q = render_view("matched_3q", (-0.82, -1.68, 0.62), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.35, 1.32, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original collectibles.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in ("orbitot", "orbitot_shell"):
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert len(orig_objs) >= 1, "Could not find original orbitot in collectibles.glb"

    # Compute combined bounds of original orbitot + orbitot_shell & normalize in memory
    bpy.context.view_layer.update()
    all_pts = []
    per_obj_pts = {}
    for o in orig_objs:
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        per_obj_pts[o.name] = pts
        all_pts.extend(pts)
    bmin = Vector((min(p.x for p in all_pts), min(p.y for p in all_pts), min(p.z for p in all_pts)))
    bmax = Vector((max(p.x for p in all_pts), max(p.y for p in all_pts), max(p.z for p in all_pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for o in orig_objs:
        o.parent = None
        o.matrix_world = Matrix.Identity(4)
        for v, p in zip(o.data.vertices, per_obj_pts[o.name]):
            v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
        o.data.update()
        o.name = o.name + "_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.52
    for o in orig_objs:
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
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
        for txt, cx_p in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(22, 18, 30), outline=(228, 128, 36))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_COMBINED_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (orbitot.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 20, 19))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 28, 22))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(238, 118, 26), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_COMBINED_TRIS) * 100.0
    draw.text((16, 10),
              f"Orbitot (orbitot, Gallery #116, Moon Buddies) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(254, 248, 236), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(216, 198, 178), font=f_sub)

    row_meta = [
        ("COLOR", (152, 72, 18), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 244, 234, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 38, 34))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 240, 230), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(128, 86, 48), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Orbitot (orbitot) mesh...")
    obj, atlas, shells_info = build_orbitot_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 orbitot.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect gates)...")
    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Orbitot",
        "gallery_source": 116,
        "category": "Moon Buddies",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "orbitot_shell",
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_combined_triangles": ORIGINAL_COMBINED_TRIS,
            "original_orbitot_triangles": ORIGINAL_BODY_TRIS,
            "original_orbitot_shell_triangles": ORIGINAL_SHELL_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_COMBINED_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
