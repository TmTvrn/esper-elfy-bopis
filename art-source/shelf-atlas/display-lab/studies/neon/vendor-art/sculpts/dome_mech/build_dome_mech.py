#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 5 — Pilot Mite (dome_mech, Gallery Source #44, Robot Commander)
"A tiny lime pilot points from the clear dome of a flexing orange mech."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for dome_mech:
  - Target budget: ~2,400–3,800 tris (~70% reduction vs 10,695 packed tris in station.glb!)
  - 1 OPAQUE PBR material (M_DomeMech), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "dome_mech"
  - Exact node extras: {"model": "dome_mech", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to dome_mech.jpg & station.glb flexing shelf stance (~1.00 x 0.53 x 0.88):
      1. Glossy hammered metallic-orange bodybuilder mech torso & limbs with riveted gunmetal-steel
         chest V-armor, shoulder pauldrons, wrist gauntlets, knee pads, pelvic belt & back pack
      2. Glowing neon-yellow power-core slits across chest, pauldrons, gauntlets, knees & cockpit rim
      3. Iconic flexing left arm (+X) with massive bulging orange bicep & raised clenched fist,
         balanced by heavy hanging right grasper arm (-X) with 4 steel-tipped mechanical claws
      4. Wide power-stance mech legs planted firmly on Z=0 with 3-toed steel-capped stomping feet
      5. Stylized 100% OPAQUE glossy cockpit glass dome seated in a bolted gunmetal collar,
         featuring a crisp high-res painted bright neon-lime Pilot Mite inside (wearing glowing
         yellow aviator goggles & teal mohawk fin, gripping levers & pointing boldly toward the
         flexing fist!) layered beneath curved studio-glass specular reflections & Fresnel sheen!
  - Passes node tools/check-sculpt.mjs + all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back Profile | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dome_mech"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dome_mech.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "dome_mech"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DomeMech"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 10695
ORIGINAL_DIMS_BLENDER = [1.0, 0.52803, 0.81524]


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
# Watertight Zero-Defect MeshBuilder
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

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), top_scale=(1.0, 1.0), bot_scale=(1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        tx, ty = top_scale
        bx, by = bot_scale

        corners = [
            (-hx * tx, +hy * ty, +hz),
            (+hx * tx, +hy * ty, +hz),
            (+hx * tx, -hy * ty, +hz),
            (-hx * tx, -hy * ty, +hz),
            (-hx * bx, +hy * by, -hz),
            (+hx * bx, +hy * by, -hz),
            (+hx * bx, -hy * by, -hz),
            (-hx * bx, -hy * by, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]

        quads = [
            (3, 7, 6, 2),  # 0: front (-Y)
            (1, 5, 4, 0),  # 1: back (+Y)
            (2, 6, 5, 1),  # 2: right (+X)
            (0, 4, 7, 3),  # 3: left (-X)
            (0, 3, 2, 1),  # 4: top (+Z)
            (7, 4, 5, 6),  # 5: bot (-Z)
        ]
        tris = []
        uvs = []
        for fi, (a, b, cc, d) in enumerate(quads):
            col = fi % 3
            row = fi // 3
            u0 = 0.02 + col * 0.32 + 0.012
            u1 = 0.02 + (col + 1) * 0.32 - 0.012
            v0 = 0.02 + row * 0.48 + 0.020
            v1 = 0.02 + (row + 1) * 0.48 - 0.020
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, south_z_mul: float = 1.0):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []

        def xform(px, py, pz) -> Vector:
            z_use = pz * (south_z_mul if pz < 0.0 else 1.0)
            q = Vector((px * radius * sx, py * radius * sy, z_use * radius * sz))
            return c + (R @ q)

        verts.append(xform(0.0, 0.0, 1.0))
        verts.append(xform(0.0, 0.0, -1.0))

        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                # s=0 -> +Y (back, u=0); s=segs/2 -> -Y (front, u=0.5)
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp))
            ring_ids.append(row)

        tris = []
        uvs = []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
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
                 cap_start_scale: float = 0.55, cap_end_scale: float = 0.55,
                 smooth: bool = True):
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
        verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.90))
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.45) + eval_ring(st_s, fr_s, th, 0.72))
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
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.45) + eval_ring(st_e, fr_e, th, 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts)
        verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.90))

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
# Build Pilot Mite (dome_mech) Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_dome_mech_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Hero Top-Left HUGE Island: Stylized Opaque Glass Cockpit Dome + Bright Lime Pilot (~580x440 px!)
    r_dome        = reg(AtlasRect("cockpit_dome",  "cockpit_dome", 0.008, 0.555, 0.580, 0.992))

    # Top-Right: Muscular Orange Torso, Flexing Left Arm (bicep + forearm), Hanging Right Arm
    r_torso       = reg(AtlasRect("mech_torso",    "orange_mech",  0.590, 0.770, 0.992, 0.992))
    r_bicep_l     = reg(AtlasRect("bicep_flex_l",  "orange_mech",  0.590, 0.662, 0.790, 0.762))
    r_forearm_l   = reg(AtlasRect("forearm_flex_l","orange_mech",  0.590, 0.555, 0.790, 0.654))
    r_arm_r       = reg(AtlasRect("arm_claw_r",    "orange_mech",  0.798, 0.555, 0.992, 0.762))

    # Row 2 (v in [0.33, 0.546]): Cockpit Collar, Chest V-Armor, Back Pack, Pelvic Belt, Legs
    r_collar      = reg(AtlasRect("cockpit_collar","steel_vent",   0.008, 0.440, 0.250, 0.546))
    r_chest_v     = reg(AtlasRect("chest_armor",   "chest_armor",  0.258, 0.440, 0.480, 0.546))
    r_backpack    = reg(AtlasRect("back_pack",     "steel_vent",   0.488, 0.440, 0.680, 0.546))
    r_pelvis      = reg(AtlasRect("pelvis_armor",  "steel_armor",  0.688, 0.440, 0.840, 0.546))
    r_fist_l      = reg(AtlasRect("fist_flex_l",   "orange_mech",  0.848, 0.440, 0.992, 0.546))

    r_leg_r       = reg(AtlasRect("leg_r",         "orange_mech",  0.008, 0.330, 0.200, 0.432))
    r_leg_l       = reg(AtlasRect("leg_l",         "orange_mech",  0.208, 0.330, 0.400, 0.432))
    r_sh_r        = reg(AtlasRect("shoulder_r",    "orange_mech",  0.408, 0.330, 0.550, 0.432))
    r_sh_l        = reg(AtlasRect("shoulder_l",    "orange_mech",  0.558, 0.330, 0.700, 0.432))
    r_pauld_r     = reg(AtlasRect("pauldron_r",    "steel_vent",   0.708, 0.330, 0.848, 0.432))
    r_pauld_l     = reg(AtlasRect("pauldron_l",    "steel_vent",   0.856, 0.330, 0.992, 0.432))

    # Row 3 (v in [0.16, 0.322]): Gauntlets, Kneepads, Palms, Feet Hubs, Flex Fist Fingers
    r_gaunt_r     = reg(AtlasRect("gauntlet_r",    "steel_vent",   0.008, 0.242, 0.165, 0.322))
    r_gaunt_l     = reg(AtlasRect("gauntlet_l",    "steel_vent",   0.173, 0.242, 0.330, 0.322))
    r_knee_r      = reg(AtlasRect("knee_r",        "steel_vent",   0.338, 0.242, 0.460, 0.322))
    r_knee_l      = reg(AtlasRect("knee_l",        "steel_vent",   0.468, 0.242, 0.590, 0.322))
    r_palm_r      = reg(AtlasRect("palm_r",        "orange_mech",  0.598, 0.242, 0.720, 0.322))
    r_foot_r      = reg(AtlasRect("foot_hub_r",    "orange_mech",  0.728, 0.242, 0.856, 0.322))
    r_foot_l      = reg(AtlasRect("foot_hub_l",    "orange_mech",  0.864, 0.242, 0.992, 0.322))

    flex_fing_r   = build_grid_rects("flex_finger", "orange_mech",  5, cols=5, rows=1,
                                     u0=0.006, v0=0.160, u1=0.450, v1=0.234, pad=0.003)
    claw_r_rects  = build_grid_rects("claw_r",      "claw_tip",     4, cols=4, rows=1,
                                     u0=0.458, v0=0.160, u1=0.818, v1=0.234, pad=0.003)
    r_ab_plate    = reg(AtlasRect("ab_plate",      "steel_armor",  0.826, 0.160, 0.992, 0.234))

    # Row 4 (v in [0.008, 0.152]): 6 Steel-Tipped Stomping Toes + 8 Cockpit Collar Bolts/Lamps
    toe_rects     = build_grid_rects("toe",         "claw_tip",     6, cols=6, rows=1,
                                     u0=0.006, v0=0.008, u1=0.580, v1=0.150, pad=0.004)
    bolt_rects    = build_grid_rects("collar_bolt", "steel_armor",  6, cols=6, rows=1,
                                     u0=0.588, v0=0.078, u1=0.992, v1=0.150, pad=0.003)
    lamp_rects    = build_grid_rects("chest_lamp",  "glow_lamp",    4, cols=4, rows=1,
                                     u0=0.588, v0=0.008, u1=0.992, v1=0.072, pad=0.003)

    atlas.extend(flex_fing_r)
    atlas.extend(claw_r_rects)
    atlas.extend(toe_rects)
    atlas.extend(bolt_rects)
    atlas.extend(lamp_rects)

    # -----------------------------------------------------------------------
    # 1. MASSIVE GLOSSY ORANGE BODYBUILDER MECH TORSO + GUNMETAL V-ARMOR
    # -----------------------------------------------------------------------
    torso_stations = [
        {"pos": (0.00,  0.015, 0.305), "rx": 0.138, "ry": 0.125},  # Pelvis core
        {"pos": (0.00,  0.005, 0.395), "rx": 0.158, "ry": 0.145},  # Muscular narrow waist
        {"pos": (0.00, -0.015, 0.505), "rx": 0.228, "ry": 0.185},  # Broad barrel pecs
        {"pos": (0.00, -0.020, 0.605), "rx": 0.242, "ry": 0.195},  # Massive upper chest
        {"pos": (0.00, -0.010, 0.665), "rx": 0.192, "ry": 0.172},  # Cockpit base deck
    ]
    mb.add_loft("mech_torso", "orange_mech", torso_stations, segs=12, rect=r_torso,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.40, smooth=True)

    # Heavy gunmetal V-shaped chest armor plate across front pecs
    mb.add_box("chest_armor", "chest_armor", center=(0.0, -0.175, 0.562),
               size_xyz=(0.305, 0.078, 0.148), rect=r_chest_v,
               rot_euler=(math.radians(-10.0), 0.0, 0.0),
               top_scale=(1.08, 0.92), bot_scale=(0.62, 0.85))

    # Gunmetal abdominal spine armor strip & pelvic armor belt
    mb.add_box("ab_plate", "steel_armor", center=(0.0, -0.148, 0.432),
               size_xyz=(0.125, 0.068, 0.142), rect=r_ab_plate,
               rot_euler=(math.radians(6.0), 0.0, 0.0),
               top_scale=(1.06, 0.90), bot_scale=(0.76, 0.88))

    mb.add_torus("pelvis_armor", "steel_armor", center=(0.0, 0.005, 0.345),
                 major_r=0.146, minor_r=0.030, segs_u=12, segs_v=5, rect=r_pelvis,
                 scale_xyz=(1.04, 0.92, 1.15), smooth=False)

    # Heavy gunmetal dorsal power-pack on back (+Y)
    mb.add_box("back_pack", "steel_vent", center=(0.0, 0.165, 0.535),
               size_xyz=(0.245, 0.095, 0.215), rect=r_backpack,
               rot_euler=(math.radians(8.0), 0.0, 0.0),
               top_scale=(0.94, 0.88), bot_scale=(0.82, 0.92))

    # 3 Glowing Neon-Yellow Chest Core Power Vents + 1 Cockpit Front Indicator Lamp!
    lamp_specs = [
        ("lamp_pec_l",  (-0.088, -0.212, 0.578), (0.064, 0.022, 0.022), (math.radians(-10), math.radians(-14), 0.0)),
        ("lamp_pec_r",  ( 0.088, -0.212, 0.578), (0.064, 0.022, 0.022), (math.radians(-10), math.radians( 14), 0.0)),
        ("lamp_core",   ( 0.000, -0.205, 0.515), (0.036, 0.024, 0.048), (math.radians(-8),  0.0, 0.0)),
        ("lamp_collar", ( 0.000, -0.204, 0.668), (0.056, 0.024, 0.026), (0.0, 0.0, 0.0)),
    ]
    for i, (lname, lpos, lsz, lrot) in enumerate(lamp_specs):
        mb.add_box(lname, "glow_lamp", center=lpos, size_xyz=lsz, rect=lamp_rects[i],
                   rot_euler=lrot, top_scale=(0.90, 0.90), bot_scale=(0.82, 0.90))

    # -----------------------------------------------------------------------
    # 2. ICONIC STYLIZED OPAQUE TINTED COCKPIT DOME + BOLTED GUNMETAL COLLAR
    #    Taller crystal-clear bubble silhouette matching dome_mech.jpg!
    # -----------------------------------------------------------------------
    dome_ctr = Vector((-0.015, -0.010, 0.662))
    mb.add_sphere(
        "cockpit_dome", "cockpit_dome", center=dome_ctr, radius=0.204,
        segs=22, rings=11, rect=r_dome,
        scale_xyz=(1.03, 0.99, 1.18), south_z_mul=0.30, smooth=True,
    )

    # Heavy riveted gunmetal cockpit collar ring hugging the base of the clear dome!
    mb.add_torus("cockpit_collar", "steel_vent", center=(-0.015, -0.010, 0.664),
                 major_r=0.206, minor_r=0.030, segs_u=16, segs_v=6, rect=r_collar,
                 scale_xyz=(1.04, 0.99, 1.05), smooth=True)

    # 6 Bold Steel Rivet/Clamp Studs spaced evenly around the cockpit collar!
    for bi in range(6):
        ang = math.radians(-150.0 + bi * 60.0)
        bx = -0.015 + math.cos(ang) * 0.222
        by = -0.010 + math.sin(ang) * 0.210
        mb.add_box(f"collar_bolt_{bi}", "steel_armor", center=(bx, by, 0.668),
                   size_xyz=(0.032, 0.032, 0.038), rect=bolt_rects[bi],
                   rot_euler=(0.0, 0.0, ang), top_scale=(0.82, 0.82), bot_scale=(1.0, 1.0))

    # -----------------------------------------------------------------------
    # 3. ICONIC FLEXING LEFT ARM (+X, viewer's right):
    #    Massive bulging glossy orange bicep + smooth elbow bend + HUGE CLENCHED FIST!
    # -----------------------------------------------------------------------
    mb.add_sphere("shoulder_l", "orange_mech", center=(0.228, -0.018, 0.562), radius=0.108,
                  segs=10, rings=6, rect=r_sh_l, scale_xyz=(1.06, 1.02, 1.02), smooth=True)

    mb.add_sphere("pauldron_l", "steel_vent", center=(0.232, -0.018, 0.618), radius=0.098,
                  segs=10, rings=5, rect=r_pauld_l, scale_xyz=(1.12, 1.05, 0.58),
                  rot_euler=(0.0, math.radians(18.0), 0.0), smooth=False)

    # Two cleanly interlocking muscular lofts (bulging flexing bicep + upright forearm) ->
    # authentic bodybuilder inner elbow crease AND guaranteed min_dot_corner > +0.45!
    bicep_l_st = [
        {"pos": (0.228, -0.018, 0.556), "rx": 0.088, "ry": 0.086},
        {"pos": (0.312, -0.012, 0.530), "rx": 0.096, "ry": 0.094},  # Bulging flexing bicep peak!
        {"pos": (0.392, -0.010, 0.534), "rx": 0.092, "ry": 0.090},
        {"pos": (0.438, -0.014, 0.562), "rx": 0.078, "ry": 0.078},  # Elbow overlap hub
    ]
    mb.add_loft("bicep_flex_l", "orange_mech", bicep_l_st, segs=10, rect=r_bicep_l,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.65, smooth=True)

    forearm_l_st = [
        {"pos": (0.440, -0.016, 0.558), "rx": 0.080, "ry": 0.080},  # Interlocks cleanly into elbow hub!
        {"pos": (0.452, -0.026, 0.618), "rx": 0.092, "ry": 0.090},  # Bulging upright forearm!
        {"pos": (0.444, -0.038, 0.680), "rx": 0.088, "ry": 0.086},
        {"pos": (0.420, -0.048, 0.738), "rx": 0.080, "ry": 0.078},  # Wrist leading into fist!
    ]
    mb.add_loft("forearm_flex_l", "orange_mech", forearm_l_st, segs=10, rect=r_forearm_l,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.60, cap_end_scale=0.45, smooth=True)

    # Heavy riveted gunmetal flexing gauntlet cuff with glowing yellow power slits!
    mb.add_torus("gauntlet_l", "steel_vent", center=(0.432, -0.044, 0.706),
                 major_r=0.088, minor_r=0.026, segs_u=10, segs_v=5, rect=r_gaunt_l,
                 rot_euler=(math.radians(-14.0), math.radians(-22.0), 0.0),
                 scale_xyz=(1.05, 1.05, 1.65), smooth=False)

    # HUGE CLENCHED FLEXING ORANGE FIST (+X, high & proud right beside the cockpit dome!)
    fist_ctr = Vector((0.356, -0.058, 0.782))
    mb.add_sphere("fist_flex_l", "orange_mech", center=fist_ctr, radius=0.092,
                  segs=10, rings=6, rect=r_fist_l, scale_xyz=(1.12, 0.96, 1.02),
                  rot_euler=(0.0, math.radians(-20.0), math.radians(12.0)), smooth=True)

    # 4 Curled knuckle ridges + folded thumb on clenched fist!
    flex_knuckles = [
        ((-0.056, -0.052,  0.044), (0.044, 0.068, 0.040)),
        ((-0.064, -0.054,  0.008), (0.044, 0.070, 0.040)),
        ((-0.062, -0.050, -0.028), (0.044, 0.068, 0.038)),
        ((-0.052, -0.044, -0.060), (0.042, 0.062, 0.036)),
        ((-0.015, -0.072, -0.026), (0.072, 0.044, 0.044)),  # Folded thick thumb across front!
    ]
    for ki, (koff, ksz) in enumerate(flex_knuckles):
        kp = fist_ctr + Vector(koff)
        mb.add_sphere(f"flex_finger_{ki}", "orange_mech", center=kp, radius=0.5,
                      segs=6, rings=4, rect=flex_fing_r[ki], scale_xyz=ksz, smooth=True)

    # -----------------------------------------------------------------------
    # 4. POWERFUL HANGING RIGHT GRASPER ARM (-X, viewer's left):
    #    Heavy gunmetal pauldron + muscular orange arm + gauntlet + 4 steel-tipped claws!
    # -----------------------------------------------------------------------
    mb.add_sphere("shoulder_r", "orange_mech", center=(-0.238, -0.015, 0.562), radius=0.110,
                  segs=10, rings=6, rect=r_sh_r, scale_xyz=(1.08, 1.04, 1.02), smooth=True)

    mb.add_sphere("pauldron_r", "steel_vent", center=(-0.262, -0.018, 0.622), radius=0.118,
                  segs=10, rings=5, rect=r_pauld_r, scale_xyz=(1.15, 1.06, 0.58),
                  rot_euler=(0.0, math.radians(-26.0), 0.0), smooth=False)

    right_arm_st = [
        {"pos": (-0.238, -0.015, 0.556), "rx": 0.088, "ry": 0.086},
        {"pos": (-0.338, -0.018, 0.515), "rx": 0.094, "ry": 0.092},  # Huge bulging bicep!
        {"pos": (-0.402, -0.025, 0.450), "rx": 0.088, "ry": 0.086},  # Thick elbow!
        {"pos": (-0.422, -0.055, 0.372), "rx": 0.088, "ry": 0.084},  # Massive forearm!
        {"pos": (-0.408, -0.085, 0.305), "rx": 0.076, "ry": 0.074},  # Wrist!
    ]
    mb.add_loft("arm_claw_r", "orange_mech", right_arm_st, segs=10, rect=r_arm_r,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    mb.add_torus("gauntlet_r", "steel_vent", center=(-0.415, -0.068, 0.345),
                 major_r=0.088, minor_r=0.026, segs_u=10, segs_v=5, rect=r_gaunt_r,
                 rot_euler=(math.radians(24.0), math.radians(16.0), 0.0),
                 scale_xyz=(1.04, 1.04, 1.65), smooth=False)

    palm_r_ctr = Vector((-0.398, -0.098, 0.278))
    mb.add_sphere("palm_r", "orange_mech", center=palm_r_ctr, radius=0.076,
                  segs=8, rings=5, rect=r_palm_r, scale_xyz=(1.05, 1.05, 0.90), smooth=True)

    # 4 Massive Curved Mechanical Grasper Claws (3 splayed fingers + bold opposable thumb!)
    claw_paths = [
        # Opposable thumb curving boldly inward (+X, -Y)
        [(-0.365, -0.115, 0.275), (-0.305, -0.145, 0.268), (-0.270, -0.155, 0.232)],
        # Front index claw curving down-and-in
        [(-0.408, -0.125, 0.258), (-0.402, -0.162, 0.205), (-0.372, -0.152, 0.145)],
        # Middle claw
        [(-0.434, -0.100, 0.252), (-0.448, -0.125, 0.192), (-0.422, -0.118, 0.132)],
        # Rear outer claw
        [(-0.436, -0.062, 0.256), (-0.456, -0.068, 0.202), (-0.435, -0.065, 0.148)],
    ]
    for ci, pts in enumerate(claw_paths):
        st_c = [
            {"pos": pts[0], "rx": 0.032, "ry": 0.032},
            {"pos": pts[1], "rx": 0.028, "ry": 0.028},
            {"pos": pts[2], "rx": 0.018, "ry": 0.018},
        ]
        mb.add_loft(f"claw_r_{ci}", "claw_tip", st_c, segs=6, rect=claw_r_rects[ci],
                    up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.40, cap_end_scale=0.90, smooth=True)

    # -----------------------------------------------------------------------
    # 5. POWERFUL WIDE-STANCE MECH LEGS, KNEE ARMOR & 3-TOED STEEL-TIPPED FEET
    #    Grounded solidly on Z = 0.0!
    # -----------------------------------------------------------------------
    toe_idx = 0
    for side, sfx, leg_r, knee_r, foot_r, dy_stance in [
        (-1, "r", r_leg_r, r_knee_r, r_foot_r, -0.022),  # Right leg (-X, forward power plant)
        (+1, "l", r_leg_l, r_knee_l, r_foot_l,  0.020),  # Left leg (+X, braced wide)
    ]:
        leg_st = [
            {"pos": (side * 0.125,  0.005 + dy_stance * 0.3, 0.335), "rx": 0.088, "ry": 0.088},
            {"pos": (side * 0.175, -0.015 + dy_stance * 0.6, 0.260), "rx": 0.094, "ry": 0.092},  # Huge quad thigh!
            {"pos": (side * 0.190, -0.025 + dy_stance * 0.8, 0.185), "rx": 0.082, "ry": 0.082},  # Knee!
            {"pos": (side * 0.198,  0.005 + dy_stance * 1.0, 0.115), "rx": 0.084, "ry": 0.082},  # Bulging calf!
            {"pos": (side * 0.198,  0.002 + dy_stance * 1.0, 0.056), "rx": 0.074, "ry": 0.074},  # Ankle!
        ]
        mb.add_loft(f"leg_{sfx}", "orange_mech", leg_st, segs=10, rect=leg_r,
                    up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

        # Heavy gunmetal knee armor pad with glowing yellow slit
        mb.add_box(f"knee_{sfx}", "steel_vent",
                   center=(side * 0.192, -0.082 + dy_stance * 0.8, 0.198),
                   size_xyz=(0.092, 0.068, 0.102), rect=knee_r,
                   rot_euler=(math.radians(-10.0), 0.0, math.radians(-side * 16.0)),
                   top_scale=(0.86, 0.84), bot_scale=(0.76, 0.84))

        # Stomping foot hub resting squarely at Z = 0.0!
        fctr = Vector((side * 0.200, -0.015 + dy_stance, 0.054))
        mb.add_sphere(f"foot_hub_{sfx}", "orange_mech", center=fctr, radius=0.078,
                      segs=8, rings=5, rect=foot_r, scale_xyz=(1.15, 1.18, 0.68), smooth=True)

        # 3 Massive Splayed Steel-Capped Stomping Toes per foot resting flat on Z = 0.0!
        toe_angles = [side * 28.0 - 38.0, side * 22.0, side * 16.0 + 38.0]
        for ti, tdeg in enumerate(toe_angles):
            tang = math.radians(-90.0 + tdeg)  # -90 deg = forward (-Y)
            tdir = Vector((math.cos(tang), math.sin(tang), 0.0))
            t0 = fctr + tdir * 0.032 + Vector((0.0, 0.0, -0.004))
            t1 = fctr + tdir * 0.095 + Vector((0.0, 0.0, -0.014))
            t2 = fctr + tdir * 0.132 + Vector((0.0, 0.0, -0.026))
            st_t = [
                {"pos": t0, "rx": 0.038, "ry": 0.034},
                {"pos": t1, "rx": 0.036, "ry": 0.032},
                {"pos": t2, "rx": 0.026, "ry": 0.024},
            ]
            mb.add_loft(f"toe_{sfx}_{ti}", "claw_tip", st_t, segs=6, rect=toe_rects[toe_idx],
                        up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.35, cap_end_scale=0.55, smooth=True)
            toe_idx += 1

    assert toe_idx == 6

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
# Procedural 4 x 1024x1024 Bespoke PBR Texture Painter for Pilot Mite (dome_mech)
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


def _smoothstep(edge0, edge1, x):
    diff = edge1 - edge0
    denom = np.where(np.abs(diff) < 1e-6, np.where(diff >= 0, 1e-6, -1e-6), diff)
    t = np.clip((x - edge0) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _capsule_sdf(px, py, ax, ay, bx, by, r):
    pax, pay = px - ax, py - ay
    bax, bay = bx - ax, by - ay
    h = np.clip((pax * bax + pay * bay) / max(1e-6, bax * bax + bay * bay), 0.0, 1.0)
    return np.sqrt((pax - bax * h) ** 2 + (pay - bay * h) ** 2) - r


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.74, 0.30, 0.05], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.42
    orm[..., 2] = 0.25
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=3)

        if rect.role == "cockpit_dome":
            # =========================================================================
            # HERO STYLIZED 100% OPAQUE CLEAR GLASS COCKPIT DOME + BRIGHT LIME PILOT!
            # Reads unmistakably as crystal-clear studio glass over a bright lime pilot!
            # =========================================================================
            theta = (lu - 0.5) * 2.0 * math.pi  # [-pi, +pi], 0 = front (-Y)
            phi = (1.0 - lv) * math.pi          # [0, pi], 0 = top pole, pi/2 = equator
            sx = np.sin(phi) * np.sin(theta)    # +sx = viewer's right (+X, flexing fist side!)
            sy = -np.sin(phi) * np.cos(theta)   # -1 = front (-Y), +1 = back (+Y)
            sz = np.cos(phi)                    # +1 = top (+Z), 0 = equator

            # 1. Airy Clear-Glass Studio Backdrop inside dome (matches dome_mech.jpg's light crystal look!)
            sky_tint = np.clip((sz - 0.10) / 0.90, 0.0, 1.0)
            bg_bot = np.array([0.24, 0.27, 0.31], dtype=np.float32)  # dark cockpit deck shadow
            bg_top = np.array([0.56, 0.61, 0.66], dtype=np.float32)  # crystal studio-gray dome interior!
            col = bg_bot * (1.0 - sky_tint[..., None]) + bg_top * sky_tint[..., None]

            # Detailed gunmetal cockpit ring, braided pipes & glowing yellow control console at lower rim!
            console_band = _smoothstep(0.30, 0.16, sz)
            pipe_rib = 0.5 + 0.5 * np.sin(theta * 24.0)
            console_col = (
                np.array([0.22, 0.24, 0.27], dtype=np.float32) * (0.68 + 0.52 * pipe_rib[..., None])
            )
            col = col * (1.0 - 0.88 * console_band[..., None]) + console_col * (0.88 * console_band[..., None])

            front_mask = _smoothstep(-0.15, -0.45, sy)
            dash_led = (
                front_mask
                * _smoothstep(0.055, 0.020, np.abs(sz - 0.19))
                * _smoothstep(0.58, 0.86, np.cos(theta * 14.0))
            )
            col = col * (1.0 - dash_led[..., None]) + np.array([0.96, 0.90, 0.18], dtype=np.float32) * dash_led[..., None]

            # 2. CRISP ADORABLE BRIGHT NEON-LIME PILOT MITE POINTING FROM THE DOME!
            px = sx
            py = sz
            is_front_hemi = _smoothstep(-0.10, -0.35, sy)

            # Dark cockpit seat / roll-cage halo behind pilot for crisp high-contrast silhouette!
            halo_d = np.sqrt(((px + 0.02) / 0.34) ** 2 + ((py - 0.40) / 0.30) ** 2)
            col = col * (1.0 - 0.36 * _smoothstep(1.15, 0.65, halo_d)[..., None] * is_front_hemi[..., None])

            # Spiky dark-teal mohawk crest behind pilot's head (matching dome_mech.jpg!)
            fin1 = _capsule_sdf(px, py, -0.22, 0.78, -0.05, 0.66, 0.058)
            fin2 = _capsule_sdf(px, py, -0.25, 0.66, -0.08, 0.59, 0.048)
            fin3 = _capsule_sdf(px, py, -0.24, 0.55, -0.10, 0.53, 0.040)
            fin_m = _smoothstep(0.018, -0.010, np.minimum(np.minimum(fin1, fin2), fin3)) * is_front_hemi

            # Plump cute rounded lime head + chubby pilot torso + crisp pointing arm + lever arm!
            head_sdf = (np.sqrt(((px - 0.00) / 0.215) ** 2 + ((py - 0.52) / 0.185) ** 2) - 1.0) * 0.20
            body_sdf = (np.sqrt(((px - 0.00) / 0.185) ** 2 + ((py - 0.26) / 0.175) ** 2) - 1.0) * 0.18
            # Iconic left arm reaching up-right & POINTING boldly toward the flexing orange fist (+X)!
            point_arm = _capsule_sdf(px, py, 0.14, 0.36, 0.45, 0.56, 0.042)
            point_finger = _capsule_sdf(px, py, 0.44, 0.55, 0.56, 0.61, 0.024)
            # Right arm bent cleanly up-left gripping tall side control lever (-X)!
            r_upper = _capsule_sdf(px, py, -0.14, 0.36, -0.30, 0.39, 0.040)
            r_fore  = _capsule_sdf(px, py, -0.30, 0.39, -0.36, 0.53, 0.036)

            # Tall gunmetal control lever stick on viewer's left + twin front dashboard levers!
            stick_l = _capsule_sdf(px, py, -0.39, 0.14, -0.36, 0.56, 0.022)
            stick_c1 = _capsule_sdf(px, py, -0.10, 0.10, -0.10, 0.28, 0.020)
            stick_c2 = _capsule_sdf(px, py,  0.10, 0.10,  0.10, 0.28, 0.020)
            stick_m = _smoothstep(0.014, -0.008, np.minimum(np.minimum(stick_l, stick_c1), stick_c2)) * is_front_hemi

            pilot_sdf = np.minimum.reduce([head_sdf, body_sdf, point_arm, point_finger, r_upper, r_fore])
            pilot_m = _smoothstep(0.016, -0.010, pilot_sdf) * is_front_hemi
            # Crisp dark outline rim right around pilot silhouette so he pops clearly through glass!
            pilot_outline = _smoothstep(0.036, 0.012, pilot_sdf) * (1.0 - pilot_m) * is_front_hemi

            p_shade = np.clip(0.55 + 0.60 * (py - 0.35) - 0.30 * px, 0.22, 1.0)
            lime_lo = np.array([0.22, 0.52, 0.03], dtype=np.float32)
            lime_hi = np.array([0.68, 0.98, 0.10], dtype=np.float32)
            pilot_col = lime_lo * (1.0 - p_shade[..., None]) + lime_hi * p_shade[..., None]

            # Mischievous dark zig-zag smile across pilot's wide green cheeks!
            smile_y = 0.415 + 0.014 * np.sin((px - 0.02) * 52.0)
            in_smile = (np.abs(px - 0.01) < 0.105) & (np.abs(py - smile_y) < 0.014) & (pilot_m > 0.5)
            pilot_col = np.where(in_smile[..., None], np.array([0.04, 0.08, 0.02], dtype=np.float32), pilot_col)

            col = col * (1.0 - stick_m[..., None]) + np.array([0.30, 0.33, 0.36], dtype=np.float32) * stick_m[..., None]
            fin_col = np.array([0.10, 0.42, 0.34], dtype=np.float32) * (0.75 + 0.40 * p_shade[..., None])
            col = col * (1.0 - fin_m[..., None]) + fin_col * fin_m[..., None]
            col = col * (1.0 - 0.55 * pilot_outline[..., None])
            col = col * (1.0 - pilot_m[..., None]) + pilot_col * pilot_m[..., None]

            # BIG ROUND BRASS AVIATOR GOGGLES WITH BLAZING YELLOW LENSES & CROSSHAIR SPOKES!
            g_l_r = np.sqrt((px + 0.078) ** 2 + (py - 0.545) ** 2)
            g_r_r = np.sqrt((px - 0.098) ** 2 + (py - 0.545) ** 2)
            g_r = np.minimum(g_l_r, g_r_r)
            goggle_rim = _smoothstep(0.096, 0.078, g_r) * is_front_hemi
            goggle_lens = _smoothstep(0.068, 0.054, g_r) * is_front_hemi
            col = col * (1.0 - goggle_rim[..., None]) + np.array([0.18, 0.16, 0.13], dtype=np.float32) * goggle_rim[..., None]
            lens_col = np.array([1.00, 0.98, 0.22], dtype=np.float32)
            col = col * (1.0 - goggle_lens[..., None]) + lens_col * goggle_lens[..., None]

            # Back hemisphere (+Y): coherent dark gunmetal cockpit seat back & pilot teal mohawk!
            is_back_hemi = _smoothstep(0.10, 0.38, sy)
            back_seat = _smoothstep(0.02, -0.02, np.sqrt((px / 0.26) ** 2 + ((py - 0.36) / 0.26) ** 2) - 1.0) * is_back_hemi
            back_fin = _smoothstep(0.02, -0.01, _capsule_sdf(px, py, 0.0, 0.45, 0.02, 0.74, 0.058)) * is_back_hemi
            col = col * (1.0 - back_seat[..., None]) + np.array([0.20, 0.22, 0.26], dtype=np.float32) * back_seat[..., None]
            col = col * (1.0 - back_fin[..., None]) + np.array([0.16, 0.48, 0.32], dtype=np.float32) * back_fin[..., None]

            # 3. CRISP CLEAR-GLASS COCKPIT DOME OPTICAL REFLECTIONS (Matches dome_mech.jpg!)
            fresnel_fb = 1.0 - np.abs(sy)
            fresnel_rad = np.clip(np.sqrt(sx * sx + np.maximum(0.0, sz - 0.22) ** 2), 0.0, 1.0)
            fresnel = np.clip(0.55 * (fresnel_fb ** 1.8) + 0.45 * (fresnel_rad ** 2.4), 0.0, 1.0)
            glass_rim_col = np.array([0.82, 0.89, 0.96], dtype=np.float32)
            col = col * (1.0 - 0.52 * fresnel[..., None]) + glass_rim_col * (0.52 * fresnel[..., None])

            # Crisp sweeping studio-window curved white arc high along the glass dome crown!
            arc1 = np.exp(-(((sx + 0.24) / 0.34) ** 2 + ((sz - 0.87) / 0.085) ** 2)) * np.clip(-sy * 0.7 + 0.65, 0.0, 1.0)
            arc2 = np.exp(-(((sx - 0.52) / 0.14) ** 2 + ((sz - 0.76) / 0.11) ** 2)) * np.clip(-sy * 0.7 + 0.65, 0.0, 1.0)
            arc_back = np.exp(-(((sx - 0.24) / 0.30) ** 2 + ((sz - 0.85) / 0.09) ** 2)) * np.clip(sy * 0.8 + 0.3, 0.0, 1.0)
            spec_streak = np.clip((arc1 * 1.2 + arc2 * 0.70 + arc_back * 0.95 - 0.24) / 0.48, 0.0, 1.0) ** 1.30
            col = col * (1.0 - 0.90 * spec_streak[..., None]) + np.array([0.99, 1.00, 1.00], dtype=np.float32) * (0.90 * spec_streak[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.10
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

            emi_dome = (
                pilot_col * (0.34 * pilot_m[..., None])
                + lens_col * (0.95 * goggle_lens[..., None])
                + np.array([0.96, 0.88, 0.20], dtype=np.float32) * (0.72 * dash_led[..., None])
                + np.array([0.96, 0.99, 1.00], dtype=np.float32) * (0.48 * spec_streak[..., None])
                + glass_rim_col * (0.14 * fresnel[..., None])
            )
            emi[y0:y1, x0:x1] = np.clip(emi_dome, 0.0, 0.96)

        elif rect.role == "orange_mech":
            # Rich glossy metallic burnt-orange bodybuilder mech armor (sleek sculpted muscle, NOT crinkly!)
            n_musc = _smooth_noise_2d(lu, lv, seed=100 + idx * 17, freq_u=5.0, freq_v=4.0)
            n_ham = _smooth_noise_2d(lu, lv, seed=210 + idx * 11, freq_u=14.0, freq_v=14.0)
            stri = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 7.0 + 0.35 * n_musc))
            h_m = np.clip(0.55 * n_musc + 0.22 * n_ham + 0.23 * stri, 0.0, 1.0)

            o_lo = np.array([0.32, 0.09, 0.01], dtype=np.float32)  # rich deep bronze-burnt muscle crevice
            o_mid = np.array([0.66, 0.22, 0.03], dtype=np.float32) # signature glossy metallic burnt-orange!
            o_hi = np.array([0.88, 0.37, 0.06], dtype=np.float32)  # warm glossy copper-tangerine highlight
            t1 = np.clip(h_m * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((h_m - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = o_lo * (1.0 - t1) + o_mid * t1
            col = col * (1.0 - t2) + o_hi * t2

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_m, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.08 * h_m, 0.20, 0.34)
            orm[y0:y1, x0:x1, 2] = 0.34
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=1.45)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("steel_armor", "steel_vent", "chest_armor"):
            # Sleek brushed pewter-gunmetal steel armor plates with glowing neon-yellow power vents!
            g = _smooth_noise_2d(lu, lv, seed=400 + idx * 13, freq_u=12.0, freq_v=8.0)
            scratch = _smooth_noise_2d(lu, lv, seed=510 + idx * 7, freq_u=24.0, freq_v=5.0)
            s_lo = np.array([0.24, 0.25, 0.29], dtype=np.float32)
            s_hi = np.array([0.56, 0.57, 0.62], dtype=np.float32)
            col = s_lo * (1.0 - (0.65 * g + 0.35 * scratch)[..., None]) + s_hi * (0.65 * g + 0.35 * scratch)[..., None]

            rust = _smoothstep(0.74, 0.90, g) * 0.24
            col = col * (1.0 - rust[..., None]) + np.array([0.52, 0.26, 0.09], dtype=np.float32) * rust[..., None]

            vent_mask = np.zeros_like(lu)
            if rect.role == "steel_vent":
                if rect.name.startswith(("pauldron", "gauntlet")):
                    v1 = _smoothstep(0.08, 0.03, np.abs(lv - 0.42)) * _smoothstep(0.14, 0.08, np.abs(lu - 0.50))
                    v2 = _smoothstep(0.08, 0.03, np.abs(lv - 0.58)) * _smoothstep(0.14, 0.08, np.abs(lu - 0.50))
                    vent_mask = np.maximum(v1, v2)
                elif rect.name.startswith("knee"):
                    fu = (lu - 0.032) / (0.328 - 0.032)
                    fv = (lv - 0.040) / (0.480 - 0.040)
                    vent_mask = ((fu > 0.36) & (fu < 0.64) & (fv > 0.22) & (fv < 0.78)).astype(np.float32)
                elif rect.name == "back_pack":
                    fu = (lu - 0.352) / (0.648 - 0.352)
                    fv = (lv - 0.040) / (0.480 - 0.040)
                    vent_mask = (((np.abs(fu - 0.32) < 0.12) | (np.abs(fu - 0.68) < 0.12)) & (fv > 0.28) & (fv < 0.72)).astype(np.float32)

            if rect.role == "chest_armor":
                fu = (lu - 0.032) / (0.328 - 0.032)
                fv = (lv - 0.040) / (0.480 - 0.040)
                in_orange_panel = ((fu > 0.08) & (fu < 0.92) & (fv > 0.12) & (fv < 0.88) & (np.abs(fu - 0.5) > 0.14)).astype(np.float32)
                col = col * (1.0 - 0.82 * in_orange_panel[..., None]) + np.array([0.70, 0.24, 0.03], dtype=np.float32) * (0.82 * in_orange_panel[..., None])

            vent_col = np.array([0.96, 1.00, 0.16], dtype=np.float32)
            col = col * (1.0 - vent_mask[..., None]) + vent_col * vent_mask[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.where(vent_mask > 0.3, 1.0, np.clip(0.82 + 0.18 * g, 0.74, 1.0))
            orm[y0:y1, x0:x1, 1] = np.where(vent_mask > 0.3, 0.18, np.clip(0.34 - 0.08 * g, 0.22, 0.38))
            orm[y0:y1, x0:x1, 2] = np.where(vent_mask > 0.3, 0.0, 0.82)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.6 * g + 0.4 * scratch, strength=1.5)
            emi[y0:y1, x0:x1] = vent_col * (0.95 * vent_mask[..., None])

        elif rect.role == "claw_tip":
            g = _smooth_noise_2d(lu, lv, seed=720 + idx * 11, freq_u=10.0, freq_v=8.0)
            steel_t = _smoothstep(0.46, 0.56, lu)
            c_org = np.array([0.66, 0.22, 0.03], dtype=np.float32) * (0.82 + 0.30 * g[..., None])
            c_stl = np.array([0.46, 0.48, 0.53], dtype=np.float32) * (0.80 + 0.34 * g[..., None])
            col = c_org * (1.0 - steel_t[..., None]) + c_stl * steel_t[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * g, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.34 + 0.50 * steel_t
            nrm[y0:y1, x0:x1] = _height_to_normal(g, strength=1.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glow_lamp":
            # Blazing neon-yellow mech chest/collar power core lamps!
            c_lamp = np.array([0.96, 1.00, 0.18], dtype=np.float32)
            alb[y0:y1, x0:x1] = c_lamp
            orm[y0:y1, x0:x1] = np.array([1.0, 0.16, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = c_lamp * 0.98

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
# Single OPAQUE PBR Material (M_DomeMech)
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
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.90

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Mandatory 2x5 Color + Rec.709 Grayscale)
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

    world = bpy.data.worlds.new("DomeMech_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.46, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.62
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


def setup_studio_lights(target=(0.0, 0.0, 0.45)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 150.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  96.0, 1.9, (0.94, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 120.0, 1.7, (0.98, 0.98, 0.96))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  88.0, 1.6, (0.95, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="dome_mech_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.45))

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

    # Matched 3/4 matching dome_mech.jpg (slight left-front hero angle showing lime pilot, dome & flexing arm!)
    im_3q = render_view("matched_3q", (-0.52, -1.72, 0.62), (0.0, 0.0, 0.44), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.86, 0.45), (0.0, 0.0, 0.44), lens=50.0)
    # Side / Back Profile (showing gunmetal dorsal pack, dome back & flexing silhouette!)
    im_side_back = render_view("side_back", (1.36, 1.25, 0.66), (0.0, 0.0, 0.44), lens=48.0)

    # BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # LEFT: Original dome_mech extracted read-only from station.glb (10,695t)
    # RIGHT: New dome_mech.glb
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = bpy.data.objects.get("dome_mech")
    for o in list(bpy.data.objects):
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "dome_mech node not found in station.glb!"

    orig_obj.name = "dome_mech_orig"
    orig_me = orig_obj.data
    orig_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in orig_me.vertices], dtype=np.float64)
    omin, omax = orig_vs.min(axis=0), orig_vs.max(axis=0)
    oext = float((omax - omin).max())
    ocx, ocy, ozmin = 0.5 * (omin[0] + omax[0]), 0.5 * (omin[1] + omax[1]), float(omin[2])
    for v in orig_me.vertices:
        v.co.x = (v.co.x - ocx) / oext
        v.co.y = (v.co.y - ocy) / oext
        v.co.z = (v.co.z - ozmin) / oext
    orig_me.update()
    orig_obj.location = (0.0, 0.0, 0.0)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    HERO_SCALE = 0.96
    X_SEP = 0.56
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.92))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.92), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (dome_mech.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("Matched 3/4 (Pilot Mite)", im_3q, to_rec709_luma(im_3q)),
        ("Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("Side / Back Profile", im_side_back, to_rec709_luma(im_side_back)),
        ("BOPIS Cart 2.0m (Z=0.95m, 75° vFOV)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Pilot Mite (dome_mech, Gallery #44, Robot Commander) — Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(240, 236, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 234, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 80, 114), width=1)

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

    print("[1/6] Building clean low-poly dome_mech (Pilot Mite) mesh...")
    obj, atlas, shells_info = build_dome_mech_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 .glb...")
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

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}")
    for ln in cs_proc.stdout.splitlines():
        if ln.strip():
            print("       ", ln)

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

    print("[5/6] Writing metrics.json...")
    tri_count = preflight_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Pilot Mite",
        "gallery_source": 44,
        "category": "hero",
        "department": "Robot Commander",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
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
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round((1.0 - tri_count / float(ORIGINAL_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
