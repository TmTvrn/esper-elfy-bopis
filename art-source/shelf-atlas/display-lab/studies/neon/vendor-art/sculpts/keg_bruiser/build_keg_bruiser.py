#!/usr/bin/env python3
"""
Deterministic Blender 5.3 (bpy) low-poly OPAQUE PBR replacement sculpt builder
for `keg_bruiser` (Stave Rumble — Gallery Source #62, Orchestra Kits, station.glb).

Design Note:
  Chunky mottled-indigo ogre bruiser balancing playfully on one stomping foot while
  lifting the riveted lid off a crackling oak stave lightning keg hugged against his
  iron-belted belly, draped in a weathered tan leather vest and cloth wrist wraps.

Budget & Contract:
  - Target: ~2,800–3,600 tris (~70% reduction vs 11,673 packed tris in station.glb)
  - Single OPAQUE PBR material (`M_KegBruiser`), 4x1024x1024 PNGs packed into GLB
    with 6px UV gutter dilation and generous inter-material margins (zero seam bleed)
  - Root node named "keg_bruiser", extras: {"model": "keg_bruiser", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
GLB_PATH = OUT_DIR / "keg_bruiser.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"

REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/keg_bruiser.jpg"
STATION_GLB_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_SCRIPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "keg_bruiser"
DISPLAY_NAME = "Stave Rumble"
GALLERY_SOURCE = 62
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KegBruiser"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 11673
ORIGINAL_DIMS_BLENDER = [0.84811, 0.59871, 1.0]


# ---------------------------------------------------------------------------
# Atlas Rectangle Registry (strict non-overlapping + generous 6px-safe gutters)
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
# Watertight Analytic MeshBuilder (zero non-manifold, outward volume check)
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
        # Verify positive signed volume -> guarantee outward normals!
        vol = 0.0
        for a, b, c in local_tris:
            vol += local_verts[a].dot(local_verts[b].cross(local_verts[c])) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for a, b, c in local_tris]
            local_uvs = [(ua, uc, ub) for ua, ub, uc in local_uvs]
            vol = -vol

        base = len(self.verts)
        self.verts.extend(local_verts)
        if isinstance(smooth_flags, bool):
            sm_list = [smooth_flags] * len(local_tris)
        else:
            sm_list = smooth_flags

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

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, deform_fn=None):
        """UV sphere with sawtooth pole UVs (zero-area UV tris = 0) and lu=0.5 facing -Y."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        top_idx = 0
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
                ux = sp * math.sin(theta)
                uy = -sp * math.cos(theta)
                uz = cp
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

        tris = []
        uvs = []
        v_top = 1.0 - 1.0 / rings
        first_row = ring_indices[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((top_idx, first_row[s], first_row[sn]))
            uvs.append(((um, 1.0), (u0, v_top), (u1, v_top)))

        for r in range(len(ring_indices) - 1):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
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
        verts = []
        grid = []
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

        tris = []
        uvs = []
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
                 up_hint=Vector((0.0, 0.0, 1.0)),
                 cap_start_scale: float = 0.45, cap_end_scale: float = 0.45,
                 smooth: bool = True, flat_caps: bool = False):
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
            rx = st["rx"] * rad_mul
            ry = st.get("ry", st["rx"]) * rad_mul
            return ni * (math.cos(th) * rx) + bi * (math.sin(th) * ry)

        verts = []
        rings_idx = []

        st_s, fr_s = stations[0], frames[0]
        rs = 0.5 * (st_s["rx"] + st_s.get("ry", st_s["rx"]))
        apex_s = len(verts)
        cap_s_off = (rs * 0.14) if flat_caps else (rs * cap_start_scale * 0.85)
        mid_s_off = (rs * 0.08) if flat_caps else (rs * cap_start_scale * 0.42)
        verts.append(pts[0] - fr_s[0] * cap_s_off)
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * mid_s_off + eval_ring(st_s, fr_s, th, 0.78 if flat_caps else 0.72))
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
        cap_e_off = (re * 0.14) if flat_caps else (re * cap_end_scale * 0.85)
        mid_e_off = (re * 0.08) if flat_caps else (re * cap_end_scale * 0.42)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * mid_e_off + eval_ring(st_e, fr_e, th, 0.78 if flat_caps else 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts)
        verts.append(pts[-1] + fr_e[0] * cap_e_off)

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris = []
        uvs = []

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
# Build Stave Rumble (keg_bruiser) Geometry + 6px-Safe Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_keg_bruiser_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === 6px-SAFE NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Generous >= 0.015 (~15px) margins between different-material groups so 6px dilation never bleeds!
    # Row 1 (v in [0.640, 0.990]): Hero Body, Oak Keg, Leather Vest (back + 2 flaps)
    r_body      = reg(AtlasRect("ogre_body",    "purple_skin",   0.010, 0.645, 0.290, 0.988))
    r_keg       = reg(AtlasRect("keg_body",     "oak_keg",       0.308, 0.645, 0.568, 0.988))
    r_vest_b    = reg(AtlasRect("vest_back",    "leather_vest",  0.586, 0.645, 0.780, 0.988))
    r_vest_r    = reg(AtlasRect("vest_flap_r",  "leather_vest",  0.794, 0.822, 0.990, 0.988))
    r_vest_l    = reg(AtlasRect("vest_flap_l",  "leather_vest",  0.794, 0.645, 0.990, 0.808))

    # Row 2 (v in [0.390, 0.624]): Head, Jaw, Mouth Cavity, Unibrow, Lid, Cloth Wraps (R/L), Core
    r_head      = reg(AtlasRect("head_upper",   "purple_skin",   0.010, 0.400, 0.195, 0.622))
    r_jaw       = reg(AtlasRect("jaw_lower",    "purple_skin",   0.208, 0.400, 0.350, 0.622))
    r_mouth     = reg(AtlasRect("mouth_cav",    "mouth_interior",0.368, 0.400, 0.490, 0.622))
    r_brow      = reg(AtlasRect("unibrow",      "bone_brow",     0.508, 0.516, 0.650, 0.622))
    r_lid       = reg(AtlasRect("keg_lid",      "oak_lid",       0.508, 0.400, 0.650, 0.502))
    r_wrap_r    = reg(AtlasRect("arm_r_wrap",   "cloth_wrap",    0.668, 0.516, 0.822, 0.622))
    r_wrap_l    = reg(AtlasRect("arm_l_wrap",   "cloth_wrap",    0.668, 0.400, 0.822, 0.502))
    r_core      = reg(AtlasRect("keg_core",     "lightning_core",0.840, 0.400, 0.990, 0.622))

    # Row 3 (v in [0.185, 0.376]): Arms (upper R/L), Hands (R/L), Legs & Feet (R/L), 6 Iron Hoops/Rim/Handle
    r_arm_ur    = reg(AtlasRect("arm_r_upper",  "purple_skin",   0.010, 0.195, 0.105, 0.372))
    r_arm_ul    = reg(AtlasRect("arm_l_upper",  "purple_skin",   0.115, 0.195, 0.210, 0.372))
    r_hand_r    = reg(AtlasRect("hand_r",       "purple_skin",   0.220, 0.288, 0.305, 0.372))
    r_hand_l    = reg(AtlasRect("hand_l",       "purple_skin",   0.220, 0.195, 0.305, 0.278))
    r_leg_l     = reg(AtlasRect("leg_l",        "purple_skin",   0.315, 0.288, 0.400, 0.372))
    r_foot_l    = reg(AtlasRect("foot_l",       "purple_skin",   0.315, 0.195, 0.400, 0.278))
    r_leg_r     = reg(AtlasRect("leg_r",        "purple_skin",   0.410, 0.288, 0.495, 0.372))
    r_foot_r    = reg(AtlasRect("foot_r",       "purple_skin",   0.410, 0.195, 0.495, 0.278))

    # 7 Iron pieces: 2 belly hoops, 3 keg hoops, 1 lid rim, 1 lid handle
    iron_rects  = build_grid_rects("iron",      "iron_metal",    7, cols=4, rows=2,
                                   u0=0.514, v0=0.190, u1=0.992, v1=0.376, pad=0.007)
    atlas.extend(iron_rects)

    # Row 4 (v in [0.008, 0.172]): 12 Toes/Fingers (purple_skin w/ claw), 9 Ivory Teeth, 2 Glowing Eyes, 8 Lightning Bolts
    digit_rects = build_grid_rects("digit",     "purple_digit",  12, cols=6, rows=2,
                                   u0=0.008, v0=0.010, u1=0.350, v1=0.172, pad=0.006)
    tooth_rects = build_grid_rects("tooth",     "ivory_tooth",   9, cols=5, rows=2,
                                   u0=0.368, v0=0.010, u1=0.618, v1=0.172, pad=0.006)
    eye_rects   = build_grid_rects("eye",       "glow_eye",      2, cols=1, rows=2,
                                   u0=0.636, v0=0.010, u1=0.710, v1=0.172, pad=0.007)
    bolt_rects  = build_grid_rects("bolt",      "lightning_bolt",8, cols=4, rows=2,
                                   u0=0.728, v0=0.010, u1=0.992, v1=0.172, pad=0.006)
    atlas.extend(digit_rects)
    atlas.extend(tooth_rects)
    atlas.extend(eye_rects)
    atlas.extend(bolt_rects)

    # -----------------------------------------------------------------------
    # 1. CHUNKY MOTTLED-INDIGO OGRE TORSO & ROUND IRON-BELTED BELLY
    # -----------------------------------------------------------------------
    body_st = [
        {"pos": (-0.055,  0.005, 0.220), "rx": 0.155, "ry": 0.145},  # Lower belly/pelvis
        {"pos": (-0.065, -0.015, 0.340), "rx": 0.205, "ry": 0.195},  # Big round pot belly!
        {"pos": (-0.062, -0.010, 0.485), "rx": 0.208, "ry": 0.192},  # Mid ribcage
        {"pos": (-0.052,  0.015, 0.625), "rx": 0.190, "ry": 0.178},  # Broad hunched shoulders
        {"pos": (-0.048,  0.030, 0.725), "rx": 0.125, "ry": 0.120},  # Upper hunched nape
    ]
    mb.add_loft("ogre_body", "purple_skin", body_st, segs=12, rect=r_body,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.40, smooth=True)

    # TWO HEAVY BRUSHED-IRON BARREL HOOPS STRAPPED AROUND HIS BELLY!
    iron_idx = 0
    mb.add_torus("belly_hoop_0", "iron_metal", center=(-0.064, -0.014, 0.345),
                 major_r=0.206, minor_r=0.017, segs_u=10, segs_v=4, rect=iron_rects[iron_idx],
                 rot_euler=(math.radians(5.0), math.radians(-10.0), 0.0),
                 scale_xyz=(1.03, 0.96, 1.35), smooth=True)
    iron_idx += 1
    mb.add_torus("belly_hoop_1", "iron_metal", center=(-0.062, -0.012, 0.450),
                 major_r=0.210, minor_r=0.017, segs_u=10, segs_v=4, rect=iron_rects[iron_idx],
                 rot_euler=(math.radians(4.0), math.radians(-8.0), 0.0),
                 scale_xyz=(1.03, 0.96, 1.35), smooth=True)
    iron_idx += 1

    # -----------------------------------------------------------------------
    # 2. OPEN WEATHERED TAN-OCHRE LEATHER VEST (DRAPED PROUD OF TORSO — ZERO Z-FIGHT!)
    # -----------------------------------------------------------------------
    # Thick back cape/vest panel wrapping cleanly over hunched back & shoulders
    vest_b_st = [
        {"pos": (-0.050,  0.145, 0.310), "rx": 0.215, "ry": 0.072},  # Hem flaring slightly behind
        {"pos": (-0.055,  0.155, 0.470), "rx": 0.228, "ry": 0.078},  # Mid back
        {"pos": (-0.052,  0.140, 0.635), "rx": 0.210, "ry": 0.078},  # Broad leather shoulders
        {"pos": (-0.048,  0.105, 0.728), "rx": 0.148, "ry": 0.062},  # Collar yoke behind neck
    ]
    mb.add_loft("vest_back", "leather_vest", vest_b_st, segs=10, rect=r_vest_b,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Dramatic flaring right leather vest lapel (-X, viewer's left — iconic triangular flutter!)
    vest_r_st = [
        {"pos": (-0.185,  0.030, 0.680), "rx": 0.058, "ry": 0.072},  # Right shoulder strap
        {"pos": (-0.235, -0.040, 0.560), "rx": 0.062, "ry": 0.095},  # Broad front-right lapel
        {"pos": (-0.295, -0.085, 0.425), "rx": 0.048, "ry": 0.115},  # Dramatic flaring bottom hem!
    ]
    mb.add_loft("vest_flap_r", "leather_vest", vest_r_st, segs=8, rect=r_vest_r,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # Left leather vest lapel (+X — framing his belly right beside the hugged oak keg!)
    vest_l_st = [
        {"pos": ( 0.085,  0.010, 0.660), "rx": 0.052, "ry": 0.066},  # Left shoulder collar
        {"pos": ( 0.088, -0.095, 0.500), "rx": 0.048, "ry": 0.082},  # Mid front lapel
        {"pos": ( 0.095, -0.105, 0.305), "rx": 0.042, "ry": 0.096},  # Lower hem hanging beside keg
    ]
    mb.add_loft("vest_flap_l", "leather_vest", vest_l_st, segs=8, rect=r_vest_l,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.35, smooth=True)

    # -----------------------------------------------------------------------
    # 3. STOMPING GROUNDED LEFT FOOT (Z=0.0!) & KICKED-UP PLAYFUL RIGHT LEG
    # -----------------------------------------------------------------------
    digit_idx = 0

    # Grounded Left Leg & Foot (+X, center-right — flat bottom on Z = 0.0!)
    mb.add_loft("leg_l", "purple_skin", [
        {"pos": (0.025,  0.015, 0.250), "rx": 0.092, "ry": 0.088},
        {"pos": (0.032,  0.005, 0.145), "rx": 0.072, "ry": 0.072},
        {"pos": (0.035, -0.005, 0.068), "rx": 0.066, "ry": 0.068},
    ], segs=8, rect=r_leg_l, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.40, cap_end_scale=0.40, smooth=True)

    # Chunky grounded left foot pad (bottom sits dead flat at Z = 0.000!)
    def flat_sole_deform(u, q):
        if q.z < -0.048:
            q.z = -0.048
        return q

    mb.add_sphere("foot_l", "purple_skin", center=(0.038, -0.045, 0.048), radius=0.075,
                  segs=8, rings=5, rect=r_foot_l, scale_xyz=(1.12, 1.38, 0.68),
                  rot_euler=(0.0, 0.0, math.radians(-12.0)), smooth=True, deform_fn=flat_sole_deform)

    # 3 Stubby Clawed Left Toes grounded along front of left foot!
    for ti, (tx, ty, tscl) in enumerate([(-0.046, -0.118, 0.92), (0.005, -0.132, 1.05), (0.056, -0.115, 0.92)]):
        mb.add_sphere(f"toe_l_{ti}", "purple_digit", center=(0.038 + tx, ty, 0.028), radius=0.028 * tscl,
                      segs=6, rings=4, rect=digit_rects[digit_idx], scale_xyz=(0.95, 1.25, 0.85),
                      rot_euler=(0.0, 0.0, math.radians(-12.0)), smooth=True)
        digit_idx += 1

    # Playfully Kicked-Up Right Leg (-X, viewer's left — joyful marching kick!)
    mb.add_loft("leg_r", "purple_skin", [
        {"pos": (-0.175, -0.010, 0.290), "rx": 0.088, "ry": 0.084},
        {"pos": (-0.265, -0.045, 0.260), "rx": 0.072, "ry": 0.070},
        {"pos": (-0.335, -0.075, 0.275), "rx": 0.062, "ry": 0.062},
    ], segs=8, rect=r_leg_r, up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.40, cap_end_scale=0.40, smooth=True)

    mb.add_sphere("foot_r", "purple_skin", center=(-0.365, -0.098, 0.278), radius=0.068,
                  segs=8, rings=5, rect=r_foot_r, scale_xyz=(0.82, 0.92, 1.32),
                  rot_euler=(math.radians(-18.0), math.radians(32.0), math.radians(24.0)), smooth=True)

    # 3 Stubby Clawed Right Toes seated solidly along the upper edge of kicked-up foot_r!
    for ti, (dx, dy, dz, tscl) in enumerate([
        (-0.024, -0.024,  0.058, 1.02),
        ( 0.008, -0.036,  0.068, 0.96),
        ( 0.034, -0.028,  0.052, 0.88),
    ]):
        mb.add_sphere(f"toe_r_{ti}", "purple_digit", center=(-0.365 + dx, -0.098 + dy, 0.278 + dz),
                      radius=0.026 * tscl, segs=6, rings=4, rect=digit_rects[digit_idx],
                      scale_xyz=(0.95, 1.15, 1.18), smooth=True)
        digit_idx += 1

    # -----------------------------------------------------------------------
    # 4. ROARING OGRE HEAD, WIDE OPEN JAW, BONE UNIBROW, GLOWING EYES & PEG TEETH!
    # -----------------------------------------------------------------------
    # Upper cranium & snarling upper lip
    mb.add_sphere("head_upper", "purple_skin", center=(-0.032, -0.088, 0.684), radius=0.122,
                  segs=10, rings=6, rect=r_head, scale_xyz=(1.12, 1.08, 0.70),
                  rot_euler=(math.radians(8.0), math.radians(-5.0), math.radians(-6.0)), smooth=True)

    # Big wide-open laughing lower jaw & chin!
    mb.add_sphere("jaw_lower", "purple_skin", center=(-0.024, -0.122, 0.532), radius=0.114,
                  segs=10, rings=5, rect=r_jaw, scale_xyz=(1.14, 1.12, 0.58),
                  rot_euler=(math.radians(-16.0), math.radians(-5.0), math.radians(-6.0)), smooth=True)

    # Deep dark roaring mouth interior + plump purple-pink tongue nestled cleanly between jaws!
    mb.add_sphere("mouth_cav", "mouth_interior", center=(-0.026, -0.100, 0.608), radius=0.106,
                  segs=8, rings=5, rect=r_mouth, scale_xyz=(1.10, 1.04, 0.82), smooth=True)

    # ICONIC SCULPTED THICK CURVED BONE-TAN UNIBROW RIDGE with signature central V-dip!
    brow_st = [
        {"pos": (-0.160, -0.155, 0.712), "rx": 0.020, "ry": 0.022},
        {"pos": (-0.095, -0.195, 0.740), "rx": 0.024, "ry": 0.026},
        {"pos": (-0.028, -0.205, 0.720), "rx": 0.023, "ry": 0.025},  # Fierce comic V-dip!
        {"pos": ( 0.038, -0.190, 0.746), "rx": 0.024, "ry": 0.026},
        {"pos": ( 0.096, -0.148, 0.724), "rx": 0.020, "ry": 0.022},
    ]
    mb.add_loft("unibrow", "bone_brow", brow_st, segs=6, rect=r_brow,
                up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.55, cap_end_scale=0.55, smooth=True)

    # TWO BLAZING GLOWING PURPLE-WHITE EYES right underneath the unibrow!
    mb.add_sphere("eye_r", "glow_eye", center=(-0.072, -0.196, 0.704), radius=0.021,
                  segs=6, rings=4, rect=eye_rects[0], scale_xyz=(1.15, 0.72, 0.90), smooth=True)
    mb.add_sphere("eye_l", "glow_eye", center=( 0.012, -0.193, 0.710), radius=0.021,
                  segs=6, rings=4, rect=eye_rects[1], scale_xyz=(1.15, 0.72, 0.90), smooth=True)

    # 9 CHUNKY BLOCKY IVORY PEG TEETH (4 upper + 5 lower) rooted solidly into upper/lower jaws!
    tooth_idx = 0
    upper_teeth_x = [-0.092, -0.048, -0.002, 0.042]
    for tx in upper_teeth_x:
        ty = -0.194 + 0.35 * ((tx + 0.028) ** 2) * 3.6
        mb.add_loft(f"tooth_u_{tooth_idx}", "ivory_tooth", [
            {"pos": (tx, ty, 0.686), "rx": 0.015, "ry": 0.013},
            {"pos": (tx, ty - 0.004, 0.648), "rx": 0.012, "ry": 0.010},
        ], segs=5, rect=tooth_rects[tooth_idx], up_hint=Vector((0.0, -1.0, 0.0)),
                    cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)
        tooth_idx += 1

    lower_teeth_x = [-0.094, -0.058, -0.022, 0.014, 0.048]
    for tx in lower_teeth_x:
        ty = -0.222 + 0.35 * ((tx + 0.024) ** 2) * 3.8
        mb.add_loft(f"tooth_d_{tooth_idx}", "ivory_tooth", [
            {"pos": (tx, ty + 0.008, 0.526), "rx": 0.015, "ry": 0.013},
            {"pos": (tx, ty - 0.004, 0.578), "rx": 0.011, "ry": 0.010},
        ], segs=5, rect=tooth_rects[tooth_idx], up_hint=Vector((0.0, -1.0, 0.0)),
                    cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)
        tooth_idx += 1
    assert tooth_idx == 9

    # -----------------------------------------------------------------------
    # 5. MASSIVE OVERHEAD RIGHT ARM (SPLIT AT ELBOW -> ZERO CORNER KINKS!)
    #    & LIFTED RIVETED WOOD-AND-IRON KEG LID!
    # -----------------------------------------------------------------------
    # Beefy mottled-purple upper arm sweeping UP on viewer's left (-X)
    mb.add_loft("arm_r_upper", "purple_skin", [
        {"pos": (-0.185,  0.010, 0.645), "rx": 0.092, "ry": 0.088},
        {"pos": (-0.315,  0.005, 0.745), "rx": 0.095, "ry": 0.090},
        {"pos": (-0.335, -0.010, 0.875), "rx": 0.086, "ry": 0.084},  # Huge overhead shoulder/elbow!
    ], segs=8, rect=r_arm_ur, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    # Thick tan-ochre cloth-wrapped forearm arching cleanly across the top of his head!
    mb.add_loft("arm_r_wrap", "cloth_wrap", [
        {"pos": (-0.320, -0.012, 0.885), "rx": 0.082, "ry": 0.080},
        {"pos": (-0.175, -0.032, 0.922), "rx": 0.078, "ry": 0.076},
        {"pos": (-0.035, -0.055, 0.918), "rx": 0.068, "ry": 0.066},  # Wrapped wrist!
    ], segs=8, rect=r_wrap_r, up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    # Big purple lid-lifting fist + 3 curled gripping fingers!
    mb.add_sphere("hand_r", "purple_skin", center=(0.068, -0.075, 0.905), radius=0.074,
                  segs=8, rings=5, rect=r_hand_r, scale_xyz=(1.22, 0.95, 0.90),
                  rot_euler=(0.0, math.radians(15.0), math.radians(-10.0)), smooth=True)
    for fi, (fx, fy, fz) in enumerate([
        (0.088, -0.122, 0.878),
        (0.118, -0.112, 0.888),
        (0.135, -0.090, 0.902),
    ]):
        mb.add_sphere(f"finger_r_{fi}", "purple_digit", center=(fx, fy, fz), radius=0.025,
                      segs=6, rings=4, rect=digit_rects[digit_idx], scale_xyz=(1.15, 0.95, 1.22), smooth=True)
        digit_idx += 1

    # LIFTED CIRCULAR WOOD-AND-IRON KEG LID (tilted ~42° toward the exploding lightning keg!)
    lid_ctr = Vector((0.185, -0.095, 0.818))
    lid_rot = Euler((math.radians(16.0), math.radians(44.0), math.radians(-14.0)), "XYZ")
    lid_R = lid_rot.to_matrix()
    lid_n = lid_R @ Vector((0.0, 0.0, 1.0))

    # Oak plank disk of lid
    mb.add_loft("keg_lid", "oak_lid", [
        {"pos": lid_ctr - lid_n * 0.022, "rx": 0.132, "ry": 0.132},
        {"pos": lid_ctr + lid_n * 0.022, "rx": 0.132, "ry": 0.132},
    ], segs=10, rect=r_lid, up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=True)

    # Riveted dark-iron outer rim encircling the lid!
    mb.add_torus("lid_rim", "iron_metal", center=lid_ctr, major_r=0.134, minor_r=0.019,
                 segs_u=10, segs_v=4, rect=iron_rects[iron_idx], rot_euler=lid_rot,
                 scale_xyz=(1.0, 1.0, 1.25), smooth=True)
    iron_idx += 1

    # Heavy iron D-handle on top of the lid, gripped cleanly inside hand_r!
    mb.add_torus("lid_handle", "iron_metal", center=lid_ctr + lid_n * 0.056,
                 major_r=0.052, minor_r=0.014, segs_u=8, segs_v=4, rect=iron_rects[iron_idx],
                 rot_euler=(lid_rot.x + math.radians(90.0), lid_rot.y, lid_rot.z),
                 scale_xyz=(1.05, 0.85, 1.0), smooth=True)
    iron_idx += 1

    # -----------------------------------------------------------------------
    # 6. WEATHERED OAK STAVE LIGHTNING KEG + 3 RIVETED IRON HOOPS + PLASMA CORE!
    # -----------------------------------------------------------------------
    keg_ctr = Vector((0.215, -0.145, 0.465))
    keg_rot = Euler((math.radians(8.0), math.radians(15.0), math.radians(-10.0)), "XYZ")
    keg_R = keg_rot.to_matrix()
    keg_axis = (keg_R @ Vector((0.0, 0.0, 1.0))).normalized()

    def kp(z_off: float) -> Vector:
        return keg_ctr + keg_axis * z_off

    # Classic bulging weathered oak stave barrel!
    keg_st = [
        {"pos": kp(-0.150), "rx": 0.118, "ry": 0.118},  # Bottom base
        {"pos": kp(-0.075), "rx": 0.148, "ry": 0.148},  # Lower bulge
        {"pos": kp( 0.005), "rx": 0.156, "ry": 0.156},  # Fattest barrel belly!
        {"pos": kp( 0.085), "rx": 0.144, "ry": 0.144},  # Upper bulge
        {"pos": kp( 0.150), "rx": 0.126, "ry": 0.126},  # Open top rim!
    ]
    mb.add_loft("keg_body", "oak_keg", keg_st, segs=12, rect=r_keg,
                up_hint=Vector((0.0, 1.0, 0.0)), flat_caps=True, smooth=True)

    # 3 Heavy Riveted Brushed-Iron Barrel Hoops ringing the oak staves!
    for hz, hr in [(-0.118, 0.132), (-0.015, 0.156), (0.128, 0.131)]:
        mb.add_torus(f"keg_hoop_{iron_idx}", "iron_metal", center=kp(hz),
                     major_r=hr, minor_r=0.016, segs_u=10, segs_v=4, rect=iron_rects[iron_idx],
                     rot_euler=keg_rot, scale_xyz=(1.0, 1.0, 1.32), smooth=True)
        iron_idx += 1
    assert iron_idx == 7

    # Bright glowing electric purple-white plasma core bubbling at the open mouth of the keg!
    core_pos = kp(0.158)
    mb.add_sphere("keg_core", "lightning_core", center=core_pos, radius=0.112,
                  segs=10, rings=4, rect=r_core, scale_xyz=(1.0, 1.0, 0.34),
                  rot_euler=keg_rot, smooth=True)

    # -----------------------------------------------------------------------
    # 7. LEFT KEG-HUGGING ARM (SPLIT AT ELBOW -> ZERO CORNER KINKS!) + 3 BIG FINGERS
    # -----------------------------------------------------------------------
    mb.add_loft("arm_l_upper", "purple_skin", [
        {"pos": (0.115,  0.035, 0.610), "rx": 0.084, "ry": 0.080},  # Left shoulder
        {"pos": (0.295, -0.010, 0.560), "rx": 0.078, "ry": 0.074},  # Outer muscular shoulder
        {"pos": (0.390, -0.065, 0.455), "rx": 0.076, "ry": 0.074},  # Wide keg-hugging elbow!
    ], segs=8, rect=r_arm_ul, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    mb.add_loft("arm_l_wrap", "cloth_wrap", [
        {"pos": (0.382, -0.072, 0.452), "rx": 0.074, "ry": 0.072},
        {"pos": (0.348, -0.172, 0.412), "rx": 0.070, "ry": 0.068},
        {"pos": (0.282, -0.242, 0.398), "rx": 0.062, "ry": 0.060},  # Tan cloth wrist wrap!
    ], segs=8, rect=r_wrap_l, up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    # Big beefy purple palm + 3 curled fingers clutching the front of the oak barrel!
    mb.add_sphere("hand_l", "purple_skin", center=(0.215, -0.268, 0.402), radius=0.066,
                  segs=8, rings=5, rect=r_hand_l, scale_xyz=(1.22, 0.78, 1.02),
                  rot_euler=(0.0, 0.0, math.radians(-18.0)), smooth=True)
    for fi, (fx, fy, fz) in enumerate([
        (0.145, -0.270, 0.445),
        (0.138, -0.278, 0.402),
        (0.148, -0.268, 0.358),
    ]):
        mb.add_sphere(f"finger_l_{fi}", "purple_digit", center=(fx, fy, fz), radius=0.026,
                      segs=6, rings=4, rect=digit_rects[digit_idx], scale_xyz=(1.32, 0.85, 0.92), smooth=True)
        digit_idx += 1
    assert digit_idx == 12

    # -----------------------------------------------------------------------
    # 8. EXPLODING ELECTRIC VIOLET-WHITE ZIGZAG LIGHTNING BOLTS (4 BOLTS = 8 SEGMENTS!)
    #    Sharp lateral zigzag kink split into 2 cleanly overlapping straight segments ->
    #    ZERO opposing corner normals AND guaranteed contact_components == 1!
    # -----------------------------------------------------------------------
    bolt_specs = [
        # (start_in_core, sharp_zigzag_elbow, razor_tip)
        (core_pos + Vector((-0.045, -0.010, -0.012)),
         core_pos + Vector((-0.095, -0.016,  0.072)),
         core_pos + Vector((-0.018, -0.012,  0.168))),  # Bolt 0: sharp zigzag crackling under lifted lid!
        (core_pos + Vector((-0.005, -0.015, -0.012)),
         core_pos + Vector(( 0.055, -0.024,  0.105)),
         core_pos + Vector((-0.012, -0.020,  0.228))),  # Bolt 1: tall sharp central lightning bolt!
        (core_pos + Vector(( 0.032, -0.010, -0.012)),
         core_pos + Vector(( 0.092, -0.020,  0.132)),
         core_pos + Vector(( 0.185, -0.018,  0.238))),  # Bolt 2: dramatic sweeping upper-right bolt!
        (core_pos + Vector(( 0.058, -0.012, -0.010)),
         core_pos + Vector(( 0.145, -0.022,  0.038)),
         core_pos + Vector(( 0.215, -0.020,  0.128))),  # Bolt 3: crackling lower-right zigzag spark!
    ]
    b_idx = 0
    for p0, p1, p2 in bolt_specs:
        # Lower segment (rooted solidly in glowing keg_core -> mid bend)
        mb.add_loft(f"bolt_{b_idx}", "lightning_bolt", [
            {"pos": p0, "rx": 0.016, "ry": 0.013},
            {"pos": p1, "rx": 0.012, "ry": 0.010},
        ], segs=4, rect=bolt_rects[b_idx], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.35, cap_end_scale=0.55, smooth=False)
        b_idx += 1
        # Upper segment (overlapping cleanly at p1 -> razor-sharp crackling lightning tip!)
        p1_overlap = p1 + (p0 - p1).normalized() * 0.010
        mb.add_loft(f"bolt_{b_idx}", "lightning_bolt", [
            {"pos": p1_overlap, "rx": 0.012, "ry": 0.010},
            {"pos": p2,         "rx": 0.0035,"ry": 0.0035},
        ], segs=4, rect=bolt_rects[b_idx], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.55, cap_end_scale=1.10, smooth=False)
        b_idx += 1
    assert b_idx == 8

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
# Procedural 4 x 1024x1024 Bespoke PBR Texture Painter (6px UV Gutter Dilation!)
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

    # Neutral deep indigo background matching dominant skin tone
    alb = np.full((H, W, 3), np.array([0.24, 0.19, 0.42], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.55
    orm[..., 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # 6px UV gutter dilation (zero mipmap / seam bleed!)
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("purple_skin", "purple_digit"):
            # MOTTLED DUSTY-INDIGO BUMPY OGRE SKIN with organic irregular lavender-tan blotches!
            n_big = _smooth_noise_2d(lu, lv, seed=100 + idx * 19, freq_u=4.0, freq_v=4.0)
            n_sp1 = _smooth_noise_2d(lu * 0.8 + lv * 0.6, lv * 0.8 - lu * 0.6, seed=200 + idx * 23, freq_u=7.0, freq_v=9.0)
            n_sp2 = _smooth_noise_2d(lu, lv, seed=250 + idx * 29, freq_u=13.0, freq_v=11.0)
            n_spot = 0.55 * n_sp1 + 0.45 * n_sp2
            n_bump = _smooth_noise_2d(lu, lv, seed=300 + idx * 17, freq_u=22.0, freq_v=22.0)

            c_dark = np.array([0.19, 0.16, 0.34], dtype=np.float32)  # deep slate-indigo crease
            c_mid  = np.array([0.36, 0.30, 0.56], dtype=np.float32)  # signature dusty indigo-violet hide!
            c_spek = np.array([0.66, 0.58, 0.68], dtype=np.float32)  # pale dusty lavender-tan speckles!
            col = c_dark * (1.0 - n_big[..., None]) + c_mid * n_big[..., None]
            spot_m = _smoothstep(0.60, 0.76, n_spot) * 0.55
            col = col * (1.0 - spot_m[..., None]) + c_spek * spot_m[..., None]
            col = np.clip(col * (0.88 + 0.22 * n_bump[..., None]), 0.0, 1.0)

            # For chunky toes/fingers, paint a weathered tan-ivory claw nail on the tip!
            if rect.role == "purple_digit":
                phi = (1.0 - lv) * math.pi
                theta = (lu - 0.5) * 2.0 * math.pi
                sy = -np.sin(phi) * np.cos(theta)
                sz = np.cos(phi)
                nail_m = _smoothstep(-0.35, -0.62, sy) * _smoothstep(-0.15, 0.22, sz)
                c_nail = np.array([0.60, 0.50, 0.36], dtype=np.float32)
                col = col * (1.0 - nail_m[..., None]) + c_nail * nail_m[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * n_big, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.56 - 0.14 * n_bump, 0.38, 0.68)  # waxy organic monster hide!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_bump + 0.45 * n_big, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "leather_vest":
            # WEATHERED WARM OCHRE-TAN LEATHER VEST with stitched seam edge & supple grain!
            grain = _smooth_noise_2d(lu, lv, seed=410 + idx * 13, freq_u=14.0, freq_v=14.0)
            wear = _smooth_noise_2d(lu, lv, seed=440 + idx * 11, freq_u=4.0, freq_v=4.0)
            # Stitched hem border near ends (lu close to 0.12 or 0.88)
            edge_d = np.minimum(np.abs(lu - 0.14), np.abs(lu - 0.86))
            stitch = _smoothstep(0.025, 0.008, edge_d) * (0.5 + 0.5 * np.sin(lv * math.pi * 44.0))

            l_lo = np.array([0.46, 0.27, 0.10], dtype=np.float32)  # aged saddle-brown fold
            l_hi = np.array([0.82, 0.56, 0.24], dtype=np.float32)  # sunlit warm ochre leather!
            col = l_lo * (1.0 - wear[..., None]) + l_hi * wear[..., None]
            col = np.clip(col * (0.88 + 0.22 * grain[..., None]), 0.0, 1.0)
            col = col * (1.0 - 0.40 * stitch[..., None]) + np.array([0.28, 0.16, 0.06], dtype=np.float32) * (0.40 * stitch[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * wear, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.72 - 0.12 * wear, 0.56, 0.80)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * grain + 0.35 * wear - 0.4 * stitch, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cloth_wrap":
            # WRAPPED TAN-BEIGE BRAWLER FOREARM BANDAGES (overlapping angled cloth wraps!)
            band_phase = (lu * 9.5 + lv * 1.4) % 1.0
            band_ridge = _smoothstep(0.0, 0.16, band_phase) * _smoothstep(1.0, 0.82, band_phase)
            weave = _smooth_noise_2d(lu, lv, seed=510 + idx * 17, freq_u=22.0, freq_v=14.0)

            w_lo = np.array([0.44, 0.30, 0.15], dtype=np.float32)  # deep wrap overlap shadow
            w_hi = np.array([0.84, 0.64, 0.36], dtype=np.float32)  # warm sandy linen bandage
            col = w_lo * (1.0 - band_ridge[..., None]) + w_hi * band_ridge[..., None]
            col = np.clip(col * (0.88 + 0.20 * weave[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * band_ridge, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * band_ridge + 0.25 * weave, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("oak_keg", "oak_lid"):
            # WEATHERED DARK-OAK BARREL STAVES with crisp dark stave seams & woodgrain!
            n_staves = 12.0 if rect.role == "oak_keg" else 7.0
            stave_p = (lv * n_staves) % 1.0
            seam = _smoothstep(0.0, 0.09, stave_p) * _smoothstep(1.0, 0.91, stave_p)
            grain = _smooth_noise_2d(lu, lv, seed=610 + idx * 19, freq_u=3.0, freq_v=26.0)
            plank_var = 0.88 + 0.22 * (np.sin(np.floor(lv * n_staves) * 2.7 + 0.5) * 0.5 + 0.5)

            o_lo = np.array([0.16, 0.09, 0.05], dtype=np.float32)  # dark toasted oak stave seam
            o_mid = np.array([0.38, 0.23, 0.13], dtype=np.float32) # warm aged barrel oak
            o_hi = np.array([0.52, 0.34, 0.20], dtype=np.float32)  # sunlit weathered oak grain
            wood = o_mid * (1.0 - grain[..., None]) + o_hi * grain[..., None]
            wood *= plank_var[..., None]
            col = o_lo * (1.0 - seam[..., None]) + wood * seam[..., None]

            # Warm violet glow reflection near top rim of keg_body (lu near 1.0)
            if rect.role == "oak_keg":
                rim_glow = _smoothstep(0.84, 0.98, lu)
                col = col * (1.0 - 0.35 * rim_glow[..., None]) + np.array([0.74, 0.45, 0.98], dtype=np.float32) * (0.35 * rim_glow[..., None])
                emi[y0:y1, x0:x1] = np.array([0.55, 0.24, 0.95], dtype=np.float32) * (0.35 * rim_glow[..., None])
            else:
                emi[y0:y1, x0:x1] = 0.0

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.65 + 0.35 * seam, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.14 * grain, 0.52, 0.78)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * seam + 0.35 * grain, strength=3.0)

        elif rect.role == "iron_metal":
            # HAMMERED BRUSHED DARK-IRON BARREL HOOPS & BELLY BANDS with raised steel rivets!
            brush = _smooth_noise_2d(lu, lv, seed=710 + idx * 13, freq_u=16.0, freq_v=6.0)
            # Rivet dots spaced along the hoop circumference (lu) centered on outer band (lv ≈ 0.5)
            rx = (lu * 12.0) % 1.0 - 0.5
            ry = (lv - 0.5) * 2.2
            rivet = _smoothstep(0.28, 0.10, np.sqrt(rx * rx + ry * ry))

            i_lo = np.array([0.24, 0.24, 0.26], dtype=np.float32)
            i_hi = np.array([0.58, 0.58, 0.62], dtype=np.float32)
            col = i_lo * (1.0 - brush[..., None]) + i_hi * brush[..., None]
            col = col * (1.0 - 0.45 * rivet[..., None]) + np.array([0.78, 0.78, 0.82], dtype=np.float32) * (0.45 * rivet[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * rivet, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.14 * rivet - 0.08 * brush, 0.22, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.84  # Authentic hammered forged iron!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * rivet + 0.35 * brush, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "bone_brow":
            # SCULPTED PALE TAN-BONE UNIBROW RIDGE with subtle carved striations!
            n_b = _smooth_noise_2d(lu, lv, seed=810, freq_u=8.0, freq_v=12.0)
            c_lo = np.array([0.56, 0.45, 0.34], dtype=np.float32)
            c_hi = np.array([0.86, 0.76, 0.62], dtype=np.float32)
            col = c_lo * (1.0 - n_b[..., None]) + c_hi * n_b[..., None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.56
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_b, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "mouth_interior":
            # DEEP DARK ROARING MAW with plump mauve-violet tongue along the lower half!
            tongue_m = _smoothstep(0.42, 0.18, lv)
            c_maw = np.array([0.04, 0.02, 0.06], dtype=np.float32)
            c_tng = np.array([0.38, 0.20, 0.42], dtype=np.float32)
            col = c_maw * (1.0 - tongue_m[..., None]) + c_tng * tongue_m[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.60
            orm[y0:y1, x0:x1, 1] = 0.36
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ivory_tooth":
            # CHUNKY YELLOWED-IVORY OGRE PEG TEETH (darker roots, bright enameled crowns!)
            grad = _smoothstep(0.15, 0.85, lu)
            c_root = np.array([0.54, 0.44, 0.30], dtype=np.float32)
            c_tip  = np.array([0.92, 0.86, 0.68], dtype=np.float32)
            col = c_root * (1.0 - grad[..., None]) + c_tip * grad[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([0.96, 0.28, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glow_eye":
            # BLAZING ELECTRIC WHITE-VIOLET OGRE EYES!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sy = -np.sin(phi) * np.cos(theta)
            core = _smoothstep(-0.35, -0.82, sy)
            c_rim = np.array([0.62, 0.26, 0.98], dtype=np.float32)
            c_hi  = np.array([0.99, 0.96, 1.00], dtype=np.float32)
            col = c_rim * (1.0 - core[..., None]) + c_hi * core[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([1.0, 0.10, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.95, 0.0, 1.0)

        elif rect.role == "lightning_core":
            # EXPLODING BRIGHT WHITE-TO-ELECTRIC-VIOLET KEG PLASMA MOUTH!
            r_rad = np.sqrt((lu - 0.5) ** 2 + (lv - 0.5) ** 2) * 2.0
            core_m = _smoothstep(0.95, 0.15, r_rad)
            c_edge = np.array([0.58, 0.18, 0.98], dtype=np.float32)
            c_ctr  = np.array([1.00, 0.98, 1.00], dtype=np.float32)
            col = c_edge * (1.0 - core_m[..., None]) + c_ctr * core_m[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([1.0, 0.12, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.72 + 0.28 * core_m[..., None]), 0.0, 1.0)

        elif rect.role == "lightning_bolt":
            # CRACKLING WHITE-CORE / ELECTRIC-VIOLET EDGE LIGHTNING BOLTS!
            ridge = 0.5 + 0.5 * np.cos(lv * math.pi * 4.0)
            c_edge = np.array([0.64, 0.24, 1.00], dtype=np.float32)
            c_core = np.array([1.00, 0.97, 1.00], dtype=np.float32)
            col = c_edge * (1.0 - ridge[..., None]) + c_core * ridge[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([1.0, 0.10, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.96, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_KegBruiser)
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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # Emissive (sRGB — crackling violet-white lightning & glowing ogre eyes!)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.image = img_emi
    tex_emi.location = (-340, -520)
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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


def _make_camera(scene, name, loc, target, lens=50.0, sensor_fit="VERTICAL", fov_deg=None):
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
    bsdf.inputs["Roughness"].default_value = 0.60
    me.materials.clear()
    me.materials.append(mat)
    return target_obj


def render_proof_sheet(tris_count: int):
    tile = 480
    with tempfile.TemporaryDirectory(prefix="keg_bruiser_proof_") as tmpdir:
        tmp = Path(tmpdir)

        # --- Pass 1: Solo 3 views of reimported keg_bruiser.glb ---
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

        target = (0.0, 0.0, 0.49)
        solo_views = [
            ("matched_3q", ( 0.48, -2.28, 0.62), 45.0),
            ("front",      ( 0.00, -2.35, 0.52), 45.0),
            ("side_back",  (-1.82,  1.48, 0.64), 45.0),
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

        # --- Pass 2: BOPIS Cart 2.0m Shelf Bay (Original station.glb vs New keg_bruiser.glb) ---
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

        shelf_h = 0.79
        if orig_obj is not None:
            orig_obj.scale = (shelf_h, shelf_h, shelf_h)
            orig_obj.location = (-0.52, 0.0, 0.55)
        new_obj.scale = (shelf_h, shelf_h, shelf_h)
        new_obj.location = ( 0.52, 0.0, 0.55)

        # Clean retail shelf bay geometry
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

        add_box("ShelfDeck", (0.0, 0.05, 0.53), (2.4, 0.85, 0.04))
        add_box("ShelfBack", (0.0, 0.45, 1.08), (2.4, 0.04, 1.15))
        add_box("ShelfTop",  (0.0, 0.05, 1.62), (2.4, 0.85, 0.04))

        _add_area_light(scene, "BayKey",  (0.0, -1.6, 1.48), (0.0, 0.0, 0.85), 110.0, 1.8, (1.0, 0.99, 0.97))
        _add_area_light(scene, "BayFill", (-1.5, -1.8, 1.15), (0.0, 0.0, 0.85), 42.0, 1.6, (0.94, 0.96, 1.0))

        cam = _make_camera(scene, "BOPISCam", (0.0, -2.0, 0.95), (0.0, 0.0, 0.95), fov_deg=75.0)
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
            ("Gallery Ref (keg_bruiser.jpg)", ref_tile),
            ("Matched 3/4 (Stave Rumble)", rendered["matched_3q"]),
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 25, 36))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(38, 32, 52))
        draw.text(
            (18, 12),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_SOURCE}, Orchestra Kits) — Proof Sheet ({tris_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(245, 240, 255), font=f_title,
        )
        draw.text(
            (18, 40),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · 6px UV gutter dilation · BOPIS Cart 2.0m",
            fill=(185, 178, 205), font=f_sub,
        )

        row_meta = [
            ("COLOR", (72, 48, 118), False),
            ("GRAYSCALE (Rec.709)", (68, 68, 76), True),
        ]
        for r_idx, (r_label, r_col, is_gray) in enumerate(row_meta):
            ry = header_h + pad + r_idx * (label_h + tile + pad)
            draw.rectangle([0, ry, rail_w - 4, ry + label_h + tile], fill=r_col)
            # Vertical rail tag
            r_img = Image.new("RGBA", (label_h + tile, rail_w - 4), (0, 0, 0, 0))
            rd = ImageDraw.Draw(r_img)
            rd.text((16, 8), r_label, fill=(235, 232, 242), font=f_tag)
            r_rot = r_img.rotate(90, expand=True)
            sheet.paste(r_rot, (0, ry), r_rot)

            for c_idx, (col_title, im) in enumerate(cols_color):
                cx_p = rail_w + pad + c_idx * (tile + pad)
                draw.rectangle([cx_p, ry, cx_p + tile, ry + label_h], fill=(44, 40, 56))
                lbl = f"{col_title} [Luma]" if is_gray else col_title
                draw.text((cx_p + 10, ry + 6), lbl, fill=(232, 228, 240), font=f_lbl)
                panel = to_rec709_gray(im) if is_gray else im.copy()
                if c_idx == 4:
                    pd = ImageDraw.Draw(panel)
                    l_txt = "LEFT: Original (Luma)" if is_gray else f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)"
                    r_txt = "RIGHT: New (Luma)" if is_gray else f"RIGHT: New ({tris_count:,}t)"
                    pd.rectangle([14, tile - 34, 210, tile - 10], fill=(20, 18, 26))
                    pd.rectangle([tile - 196, tile - 34, tile - 14, tile - 10], fill=(20, 18, 26))
                    pd.text((22, tile - 29), l_txt, fill=(245, 242, 250), font=f_tag)
                    pd.text((tile - 188, tile - 29), r_txt, fill=(245, 242, 250), font=f_tag)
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
    obj, atlas, shells_info = build_keg_bruiser_mesh()

    print("[2/6] Painting bespoke 4x1024x1024 PBR textures (6px UV gutter dilation)...")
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
        "department": "Orchestra Kits",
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
