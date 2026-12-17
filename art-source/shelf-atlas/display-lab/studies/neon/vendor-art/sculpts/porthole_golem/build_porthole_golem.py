#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 5 — Groundkeep (porthole_golem, Gallery Source #30, Abyss Club)
"Two eyestalks and round green windows echo the little submarine."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for porthole_golem:
  - Target budget: ~2,200–3,600 tris (vs 3,685 packed tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_PortholeGolem), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "porthole_golem"
  - Exact node extras: {"model": "porthole_golem", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to porthole_golem.jpg & collectibles.glb shelf footprint (~0.82 x 0.89 x 1.00):
      1. Heavy weathered limestone/submarine-hull barrel torso + arched mossy armored back carapace
      2. Three riveted antique-brass chest portholes (large hero center + 2 flanking) with glossy
         painted aquatic emerald-olive submarine lenses glowing softly from within via emissive
      3. Beveled diving-helmet snout with recessed vertical-slat grille
      4. Two asymmetric stalked hooded eye-pods (taller left eyestalk reaching Z=1.00) with
         expressive half-lidded glowing chartreuse eyes and sideways-glancing pupils
      5. Mossy-olive shoulder pauldrons, heavy utility belt with 4 hip/front pouches,
         compact right hand (-X), and massive left dredge-rake arm (+X) with 5 blazing
         neon chartreuse-lime glowing rake prongs
      6. Heavy dynamic striding legs firmly connected into blocky beveled mossy boots on Z=0
         (completely eliminating collectibles.glb's detached floating rear boot & 3,801 NM edges!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/porthole_golem"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/porthole_golem.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "porthole_golem"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PortholeGolem"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 3685
ORIGINAL_DIMS_BLENDER = [0.82354, 0.88583, 1.0]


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
# Watertight Zero-Defect MeshBuilder (Faceted Stone + Smooth Brass & Lenses)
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
        """
        Crisp flat-shaded tapered box (stone blocks, pauldrons, pouches, boots, rake prongs)
        with clean 3x2 non-overlapping 6-face UV net and guaranteed dot == 1.0 normals!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        tx, ty = top_scale
        bx, by = bot_scale

        corners = [
            (-hx * tx, +hy * ty, +hz),  # 0 top-back-left
            (+hx * tx, +hy * ty, +hz),  # 1 top-back-right
            (+hx * tx, -hy * ty, +hz),  # 2 top-front-right
            (-hx * tx, -hy * ty, +hz),  # 3 top-front-left
            (-hx * bx, +hy * by, -hz),  # 4 bot-back-left
            (+hx * bx, +hy * by, -hz),  # 5 bot-back-right
            (+hx * bx, -hy * by, -hz),  # 6 bot-front-right
            (-hx * bx, -hy * by, -hz),  # 7 bot-front-left
        ]
        verts = [c + (R @ Vector(p)) for p in corners]

        # Outward CCW quads (front = -Y, back = +Y, right = +X, left = -X, top = +Z, bot = -Z)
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
                   smooth: bool = True, rot_quat=None):
        c = Vector(center)
        R = rot_quat.to_matrix() if rot_quat is not None else Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []

        def xform(px, py, pz) -> Vector:
            q = Vector((px * radius * sx, py * radius * sy, pz * radius * sz))
            return c + (R @ q)

        verts.append(xform(0.0, 0.0, 1.0))
        verts.append(xform(0.0, 0.0, -1.0))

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
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
                  smooth: bool = True, rot_quat=None):
        c = Vector(center)
        R = rot_quat.to_matrix() if rot_quat is not None else Euler(rot_euler, "XYZ").to_matrix()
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
                 smooth: bool = False, phase_offset: float = 0.0):
        """
        Watertight loft along 3D stations (supports flat-shaded faceted stone limbs & smooth organic curves).
        Each station: {"pos": (x,y,z), "rx": float, "ry": float (optional)}.
        """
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
            return ni * (math.cos(th + phase_offset) * rx) + bi * (math.sin(th + phase_offset) * ry)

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
# Build Groundkeep (porthole_golem) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_porthole_golem_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Row 1 (v in [0.64, 0.992]): Hero Hull Torso, Arched Back Shell, Diving-Helmet Snout, Grille
    r_torso      = reg(AtlasRect("hull_torso",   "hull_stone",  0.008, 0.645, 0.420, 0.992))
    r_shell      = reg(AtlasRect("back_shell",   "moss_shell",  0.430, 0.645, 0.720, 0.992))
    r_snout      = reg(AtlasRect("helmet_snout", "hull_stone",  0.730, 0.790, 0.992, 0.992))
    r_grille     = reg(AtlasRect("helmet_grille","grille",      0.730, 0.645, 0.992, 0.782))

    # Row 2 (v in [0.36, 0.635]): 3 Porthole Lenses, 3 Riveted Brass Bezels, 2 Eye Pods + 2 Eye Lenses, Neck Collar
    lens_rects   = build_grid_rects("porthole_lens",  "porthole_lens",  3, cols=3, rows=1,
                                    u0=0.006, v0=0.495, u1=0.480, v1=0.635, pad=0.005)
    bezel_rects  = build_grid_rects("porthole_bezel", "brass_bezel",    3, cols=3, rows=1,
                                    u0=0.006, v0=0.362, u1=0.480, v1=0.488, pad=0.005)
    atlas.extend(lens_rects)
    atlas.extend(bezel_rects)

    r_eye_pod_l  = reg(AtlasRect("eye_pod_l",    "eye_hood",    0.490, 0.495, 0.630, 0.635))
    r_eye_pod_r  = reg(AtlasRect("eye_pod_r",    "eye_hood",    0.640, 0.495, 0.780, 0.635))
    r_eye_l      = reg(AtlasRect("eye_lens_l",   "eye_lens",    0.790, 0.495, 0.888, 0.635, {"side": "L"}))
    r_eye_r      = reg(AtlasRect("eye_lens_r",   "eye_lens",    0.896, 0.495, 0.992, 0.635, {"side": "R"}))

    r_collar     = reg(AtlasRect("neck_collar",  "moss_armor",  0.490, 0.362, 0.680, 0.488))
    r_stalk_l    = reg(AtlasRect("eyestalk_l",   "moss_armor",  0.690, 0.362, 0.835, 0.488))
    r_stalk_r    = reg(AtlasRect("eyestalk_r",   "moss_armor",  0.845, 0.362, 0.992, 0.488))

    # Row 3 (v in [0.16, 0.354]): Arms, Legs, Boots, Pauldrons, Belt
    r_arm_r      = reg(AtlasRect("arm_right",    "hull_stone",  0.008, 0.165, 0.165, 0.352))
    r_arm_l      = reg(AtlasRect("arm_left",     "rake_arm",    0.175, 0.165, 0.350, 0.352))
    r_leg_f      = reg(AtlasRect("leg_front",    "hull_stone",  0.360, 0.165, 0.495, 0.352))
    r_leg_b      = reg(AtlasRect("leg_back",     "hull_stone",  0.505, 0.165, 0.640, 0.352))
    r_boot_f     = reg(AtlasRect("boot_front",   "moss_armor",  0.650, 0.258, 0.818, 0.352))
    r_boot_b     = reg(AtlasRect("boot_back",    "moss_armor",  0.826, 0.258, 0.992, 0.352))
    r_belt       = reg(AtlasRect("utility_belt", "moss_armor",  0.650, 0.165, 0.818, 0.250))
    r_pauld_r    = reg(AtlasRect("pauldron_r",   "moss_armor",  0.826, 0.165, 0.906, 0.250))
    r_pauld_l    = reg(AtlasRect("pauldron_l",   "moss_armor",  0.914, 0.165, 0.992, 0.250))

    # Row 4 (v in [0.008, 0.156]): 5 Glowing Rake Prongs, 4 Pouches, Right Hand + Fingers, Wrist Cuff, 18 Brass Rivets
    prong_rects  = build_grid_rects("rake_prong", "rake_prong", 5, cols=5, rows=1,
                                    u0=0.006, v0=0.008, u1=0.356, v1=0.154, pad=0.004)
    pouch_rects  = build_grid_rects("pouch",      "moss_armor", 4, cols=4, rows=1,
                                    u0=0.364, v0=0.082, u1=0.644, v1=0.154, pad=0.004)
    r_cuff_r     = reg(AtlasRect("wrist_cuff_r", "moss_armor",  0.366, 0.008, 0.448, 0.076))
    r_hand_r     = reg(AtlasRect("hand_right",   "moss_armor",  0.456, 0.008, 0.532, 0.076))
    r_rake_palm  = reg(AtlasRect("rake_palm",    "rake_palm",   0.540, 0.008, 0.642, 0.076))
    fing_rects   = build_grid_rects("finger_r",  "moss_armor",  3, cols=3, rows=1,
                                    u0=0.650, v0=0.082, u1=0.790, v1=0.154, pad=0.003)
    rivet_rects  = build_grid_rects("rivet",     "brass_rivet", 18, cols=9, rows=2,
                                    u0=0.650, v0=0.008, u1=0.994, v1=0.076, pad=0.002)
    # Extra 2 rects for eye-lid hoods (top of pods) in [0.798..0.994, 0.082..0.154]
    r_lid_l      = reg(AtlasRect("eye_lid_l",    "moss_armor",  0.798, 0.082, 0.892, 0.154))
    r_lid_r      = reg(AtlasRect("eye_lid_r",    "moss_armor",  0.900, 0.082, 0.994, 0.154))

    atlas.extend(prong_rects)
    atlas.extend(pouch_rects)
    atlas.extend(fing_rects)
    atlas.extend(rivet_rects)

    # -----------------------------------------------------------------------
    # 1. HEAVY BARREL SUBMARINE-STONE HULL TORSO + ARCHED MOSSY BACK CARAPACE
    # -----------------------------------------------------------------------
    # Slightly hunched forward barrel torso (matching porthole_golem.jpg & collectibles.glb)
    torso_stations = [
        {"pos": (0.00,  0.03, 0.305), "rx": 0.175, "ry": 0.165},
        {"pos": (0.00,  0.01, 0.375), "rx": 0.228, "ry": 0.212},
        {"pos": (0.00, -0.02, 0.485), "rx": 0.244, "ry": 0.232},
        {"pos": (0.00, -0.05, 0.595), "rx": 0.226, "ry": 0.214},
        {"pos": (0.00, -0.08, 0.680), "rx": 0.172, "ry": 0.160},
    ]
    mb.add_loft("hull_torso", "hull_stone", torso_stations, segs=12, rect=r_torso,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

    # Heavy arched submarine turtle-shell carapace on upper back!
    mb.add_sphere("back_shell", "moss_shell", center=(-0.01, 0.068, 0.615), radius=0.228,
                  segs=10, rings=6, rect=r_shell, scale_xyz=(0.98, 1.02, 1.04),
                  rot_euler=(math.radians(16.0), 0.0, 0.0), smooth=False)

    # Thick mossy-olive collar framing the diving-helmet snout
    mb.add_torus("neck_collar", "moss_armor", center=(0.015, -0.155, 0.648),
                 major_r=0.145, minor_r=0.036, segs_u=12, segs_v=5, rect=r_collar,
                 rot_euler=(math.radians(76.0), 0.0, math.radians(-8.0)), smooth=False)

    # -----------------------------------------------------------------------
    # 2. DIVING-HELMET VENTILATION GRILLE SNOUT + TWO STALKED EXPRESSIVE EYES
    # -----------------------------------------------------------------------
    # Chunky beveled diving-helmet snout protruding forward-upward
    snout_stations = [
        {"pos": (0.015, -0.165, 0.642), "rx": 0.146, "ry": 0.112},
        {"pos": (0.024, -0.255, 0.648), "rx": 0.138, "ry": 0.100},
        {"pos": (0.032, -0.328, 0.640), "rx": 0.118, "ry": 0.080},
    ]
    mb.add_loft("helmet_snout", "hull_stone", snout_stations, segs=8, rect=r_snout,
                up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.42, cap_end_scale=0.42,
                smooth=False, phase_offset=math.pi / 8.0)

    # Bold recessed vertical-slat diving-helmet grille mounted cleanly on front of snout!
    mb.add_box("helmet_grille", "grille", center=(0.034, -0.358, 0.636),
               size_xyz=(0.198, 0.042, 0.106), rect=r_grille,
               rot_euler=(math.radians(8.0), 0.0, math.radians(-8.0)),
               top_scale=(0.90, 0.90), bot_scale=(0.90, 0.90))

    # TWO ICONIC EXPRESSIVE EYESTALKS rising from top of snout!
    eyestalk_specs = [
        ("l", (0.008, -0.255, 0.720), (0.000, -0.285, 0.896), 0.096, (math.radians(8.0), 0.0, math.radians(-10.0)), r_stalk_l, r_eye_pod_l, r_eye_l, r_lid_l),
        ("r", (0.106, -0.242, 0.705), (0.174, -0.258, 0.822), 0.082, (math.radians(8.0), 0.0, math.radians(-14.0)), r_stalk_r, r_eye_pod_r, r_eye_r, r_lid_r),
    ]
    for sfx, bpos, ppos, pr, prot, st_r, pd_r, ln_r, ld_r in eyestalk_specs:
        bp, pp = Vector(bpos), Vector(ppos)
        mid_p = bp.lerp(pp, 0.5)
        mb.add_loft(
            f"eyestalk_{sfx}", "moss_armor",
            [
                {"pos": bp, "rx": 0.028, "ry": 0.028},
                {"pos": mid_p, "rx": 0.024, "ry": 0.024},
                {"pos": pp, "rx": 0.028, "ry": 0.028},
            ],
            segs=6, rect=st_r, up_hint=Vector((0.0, -1.0, 0.0)),
            cap_start_scale=0.45, cap_end_scale=0.45, smooth=False,
        )
        # Chunky faceted octagonal hooded eye-pod housing
        mb.add_sphere(
            f"eye_pod_{sfx}", "eye_hood", center=pp, radius=pr,
            segs=8, rings=4, rect=pd_r, scale_xyz=(1.10, 0.92, 0.96),
            rot_euler=prot, smooth=False,
        )
        # Glowing half-lidded chartreuse eye lens nestled cleanly into front face of pod!
        fwd = Euler(prot, "XYZ").to_matrix() @ Vector((0.0, -1.0, 0.0))
        lens_ctr = pp + fwd * (pr * 0.52) + Vector((0.0, 0.0, -pr * 0.08))
        mb.add_sphere(
            f"eye_lens_{sfx}", "eye_lens", center=lens_ctr, radius=pr * 0.64,
            segs=8, rings=4, rect=ln_r, scale_xyz=(1.12, 0.56, 0.68),
            rot_euler=prot, smooth=True,
        )
        # Heavy mossy-olive skeptical brow / upper eyelid overhang!
        lid_ctr = pp + fwd * (pr * 0.60) + Vector((0.0, 0.0, pr * 0.34))
        mb.add_box(
            f"eye_lid_{sfx}", "moss_armor", center=lid_ctr,
            size_xyz=(pr * 1.48, pr * 0.66, pr * 0.44), rect=ld_r,
            rot_euler=(prot[0] + math.radians(10.0), prot[1], prot[2]),
            top_scale=(0.86, 0.85), bot_scale=(1.02, 0.95),
        )

    # -----------------------------------------------------------------------
    # 3. THREE RIVETED BRASS SUBMARINE PORTHOLES ACROSS BARREL CHEST!
    #    1 Large HERO Center Porthole (8 rivets) + 2 Flanking Side Portholes (5 rivets each)
    # -----------------------------------------------------------------------
    porthole_specs = [
        # (name, center, normal_dir, major_r, minor_r, n_rivets)
        ("center", ( 0.022, -0.238, 0.478), Vector(( 0.08, -0.99,  0.04)), 0.086, 0.022, 8),
        ("left",   (-0.158, -0.184, 0.512), Vector((-0.62, -0.78,  0.06)), 0.064, 0.018, 5),
        ("right",  ( 0.174, -0.170, 0.456), Vector(( 0.66, -0.74, -0.02)), 0.056, 0.016, 5),
    ]
    rivet_idx = 0
    for pi, (pname, pctr, pnorm, maj_r, min_r, n_riv) in enumerate(porthole_specs):
        pc = Vector(pctr)
        pn = pnorm.normalized()
        quat = Vector((0.0, 0.0, 1.0)).rotation_difference(pn)

        # Riveted antique-brass porthole bezel torus (smooth metallic collar!)
        mb.add_torus(
            f"porthole_bezel_{pname}", "brass_bezel", center=pc,
            major_r=maj_r, minor_r=min_r, segs_u=12, segs_v=5,
            rect=bezel_rects[pi], scale_xyz=(1.0, 1.0, 1.05),
            smooth=True, rot_quat=quat,
        )
        # Glossy painted aquatic emerald-olive dome glass lens (100% OPAQUE with glowing depth!)
        mb.add_sphere(
            f"porthole_lens_{pname}", "porthole_lens", center=pc - pn * (min_r * 0.25),
            radius=maj_r * 0.94, segs=10, rings=4, rect=lens_rects[pi],
            scale_xyz=(1.0, 1.0, 0.34), smooth=True, rot_quat=quat,
        )
        # Real 3D brass rivet studs embedded cleanly around the bezel face!
        R_mat = quat.to_matrix()
        u_ax = R_mat @ Vector((1.0, 0.0, 0.0))
        v_ax = R_mat @ Vector((0.0, 1.0, 0.0))
        for ri in range(n_riv):
            ang = 2.0 * math.pi * ri / n_riv + math.pi / n_riv
            rp = pc + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * (maj_r * 0.99) + pn * (min_r * 0.85)
            mb.add_box(
                f"rivet_{pname}_{ri}", "brass_rivet", center=rp,
                size_xyz=(min_r * 0.62, min_r * 0.62, min_r * 0.56),
                rect=rivet_rects[rivet_idx], rot_euler=quat.to_euler(),
                top_scale=(0.76, 0.76), bot_scale=(1.0, 1.0),
            )
            rivet_idx += 1

    assert rivet_idx == 18

    # -----------------------------------------------------------------------
    # 4. HEAVY MOSSY UTILITY BELT + 4 CHUNKY HIP/FRONT/BACK POUCHES
    # -----------------------------------------------------------------------
    mb.add_torus("utility_belt", "moss_armor", center=(0.0, 0.005, 0.342),
                 major_r=0.205, minor_r=0.032, segs_u=14, segs_v=5, rect=r_belt,
                 scale_xyz=(1.02, 0.96, 1.25), smooth=False)

    pouch_specs = [
        # (name, pos, size, rot_z)
        ("front", ( 0.005, -0.206, 0.312), (0.118, 0.072, 0.132), math.radians(-4.0)),   # Prominent front apron pouch!
        ("left",  (-0.214, -0.032, 0.338), (0.074, 0.116, 0.114), math.radians(12.0)),   # Left hip ammo pouch
        ("right", ( 0.188, -0.095, 0.326), (0.068, 0.096, 0.098), math.radians(-26.0)),  # Right hip utility pouch
        ("back",  (-0.020,  0.198, 0.342), (0.145, 0.072, 0.108), 0.0),                  # Back battery pack pouch
    ]
    for i, (pname, ppos, psize, rz) in enumerate(pouch_specs):
        mb.add_box(f"pouch_{pname}", "moss_armor", center=ppos, size_xyz=psize,
                   rect=pouch_rects[i], rot_euler=(0.0, 0.0, rz),
                   top_scale=(0.94, 0.92), bot_scale=(1.02, 0.98))

    # -----------------------------------------------------------------------
    # 5. ASYMMETRIC ARMS:
    #    - RIGHT ARM (-X, viewer's left): Mossy pauldron + bent stone arm + cuff + compact hand
    #    - LEFT ARM (+X, viewer's right): MASSIVE DREDGE-RAKE ARM + 5 GLOWING NEON-LIME PRONGS!
    # -----------------------------------------------------------------------
    # 5a. Right Arm (-X)
    mb.add_box("pauldron_r", "moss_armor", center=(-0.228, -0.048, 0.606),
               size_xyz=(0.136, 0.148, 0.136), rect=r_pauld_r,
               rot_euler=(math.radians(10.0), math.radians(-22.0), math.radians(14.0)),
               top_scale=(0.82, 0.86), bot_scale=(1.05, 1.02))

    right_arm_st = [
        {"pos": (-0.215, -0.045, 0.592), "rx": 0.056, "ry": 0.056},
        {"pos": (-0.312, -0.025, 0.562), "rx": 0.052, "ry": 0.052},
        {"pos": (-0.352, -0.008, 0.515), "rx": 0.048, "ry": 0.048},
        {"pos": (-0.362,  0.006, 0.448), "rx": 0.044, "ry": 0.044},
    ]
    mb.add_loft("arm_right", "hull_stone", right_arm_st, segs=6, rect=r_arm_r,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

    mb.add_torus("wrist_cuff_r", "moss_armor", center=(-0.364, 0.008, 0.436),
                 major_r=0.044, minor_r=0.017, segs_u=8, segs_v=4, rect=r_cuff_r,
                 rot_euler=(math.radians(12.0), math.radians(8.0), 0.0), smooth=False)

    mb.add_box("hand_right", "moss_armor", center=(-0.368, 0.012, 0.390),
               size_xyz=(0.064, 0.056, 0.072), rect=r_hand_r,
               rot_euler=(math.radians(8.0), math.radians(10.0), 0.0),
               top_scale=(0.95, 0.90), bot_scale=(0.88, 0.84))

    for fi, (fx, fy, fz, rx_f) in enumerate([
        (-0.388, -0.006, 0.352, 12.0),
        (-0.366,  0.008, 0.344,  6.0),
        (-0.348,  0.022, 0.354, -8.0),
    ]):
        mb.add_box(f"finger_r_{fi}", "moss_armor", center=(fx, fy, fz),
                   size_xyz=(0.022, 0.022, 0.048), rect=fing_rects[fi],
                   rot_euler=(math.radians(rx_f), math.radians(12.0), 0.0),
                   top_scale=(1.0, 1.0), bot_scale=(0.72, 0.72))

    # 5b. Left Massive Glowing Rake-Claw Arm (+X, viewer's right!)
    mb.add_box("pauldron_l", "moss_armor", center=(0.228, -0.105, 0.562),
               size_xyz=(0.138, 0.146, 0.132), rect=r_pauld_l,
               rot_euler=(math.radians(12.0), math.radians(20.0), math.radians(-16.0)),
               top_scale=(0.82, 0.86), bot_scale=(1.04, 1.02))

    left_arm_st = [
        {"pos": (0.215, -0.102, 0.550), "rx": 0.062, "ry": 0.062},
        {"pos": (0.258, -0.145, 0.458), "rx": 0.066, "ry": 0.066},
        {"pos": (0.284, -0.195, 0.360), "rx": 0.074, "ry": 0.070},
        {"pos": (0.298, -0.238, 0.278), "rx": 0.088, "ry": 0.068},
    ]
    mb.add_loft("arm_left", "rake_arm", left_arm_st, segs=6, rect=r_arm_l,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.42, smooth=False)

    # Broad flared mossy-stone rake knuckle block holding the 5 glowing prongs!
    rake_rot = (math.radians(-18.0), math.radians(-8.0), math.radians(-22.0))
    rake_R = Euler(rake_rot, "XYZ").to_matrix()
    palm_ctr = Vector((0.304, -0.256, 0.252))
    mb.add_box("rake_palm", "rake_palm", center=palm_ctr,
               size_xyz=(0.196, 0.086, 0.096), rect=r_rake_palm,
               rot_euler=rake_rot, top_scale=(0.84, 0.88), bot_scale=(1.04, 0.96))

    # FIVE LONG BLAZING NEON CHARTREUSE-LIME GLOWING RAKE PRONGS!
    for pi in range(5):
        u_slot = (pi - 2.0) * 0.0385
        # Anchor cleanly inside palm_ctr and extend downward-forward along local -Z
        local_off = Vector((u_slot, 0.0, -0.118))
        prong_ctr = palm_ctr + (rake_R @ local_off)
        mb.add_box(
            f"rake_prong_{pi}", "rake_prong", center=prong_ctr,
            size_xyz=(0.025, 0.032, 0.195), rect=prong_rects[pi],
            rot_euler=rake_rot, top_scale=(1.06, 1.04), bot_scale=(0.76, 0.78),
        )

    # -----------------------------------------------------------------------
    # 6. HEAVY STRIDING LEGS & BLOCKY BEVELED MOSSY BOOTS (GROUNDED SOLIDLY ON Z=0!)
    #    Completely fixes original collectibles.glb's detached floating rear boot!
    # -----------------------------------------------------------------------
    # Front planted leg (+X / front -Y)
    leg_f_st = [
        {"pos": (0.082, -0.075, 0.335), "rx": 0.072, "ry": 0.072},
        {"pos": (0.088, -0.125, 0.225), "rx": 0.068, "ry": 0.068},
        {"pos": (0.085, -0.145, 0.105), "rx": 0.062, "ry": 0.064},
    ]
    mb.add_loft("leg_front", "hull_stone", leg_f_st, segs=6, rect=r_leg_f,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

    mb.add_box("boot_front", "moss_armor", center=(0.086, -0.168, 0.060),
               size_xyz=(0.148, 0.210, 0.120), rect=r_boot_f,
               rot_euler=(0.0, 0.0, math.radians(-8.0)),
               top_scale=(0.82, 0.80), bot_scale=(1.02, 1.02))

    # Rear striding leg (-X / back +Y — solidly connected all the way into the grounded rear boot!)
    leg_b_st = [
        {"pos": (-0.092, 0.045, 0.335), "rx": 0.070, "ry": 0.070},
        {"pos": (-0.118, 0.145, 0.228), "rx": 0.064, "ry": 0.066},
        {"pos": (-0.128, 0.238, 0.108), "rx": 0.058, "ry": 0.060},
    ]
    mb.add_loft("leg_back", "hull_stone", leg_b_st, segs=6, rect=r_leg_b,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=False)

    mb.add_box("boot_back", "moss_armor", center=(-0.130, 0.252, 0.060),
               size_xyz=(0.142, 0.200, 0.120), rect=r_boot_b,
               rot_euler=(0.0, 0.0, math.radians(10.0)),
               top_scale=(0.82, 0.80), bot_scale=(1.02, 1.02))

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
# Procedural 4 x 1024x1024 Bespoke PBR Texture Painter for Groundkeep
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


def _blocky_weathered_noise(u, v, seed=0, cells=24):
    """Crisp tactile low-poly mottled stone/lichen grain matching porthole_golem.jpg!"""
    uq = np.floor(u * cells) / cells
    vq = np.floor(v * cells) / cells
    n_blk = _smooth_noise_2d(uq, vq, seed=seed, freq_u=4.5, freq_v=4.5)
    n_sm = _smooth_noise_2d(u, v, seed=seed + 77, freq_u=9.0, freq_v=9.0)
    return 0.62 * n_blk + 0.38 * n_sm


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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.46, 0.42, 0.28], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.78
    orm[..., 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=3)

        if rect.role in ("hull_stone", "eye_hood"):
            # Rich moody weathered sandy-limestone hull stone with dark barnacle speckles & mossy streaks!
            g_big = _blocky_weathered_noise(lu, lv, seed=100 + idx * 17, cells=22)
            g_speck = _blocky_weathered_noise(lu, lv, seed=210 + idx * 19, cells=40)
            moss_n = _smooth_noise_2d(lu, lv, seed=310 + idx * 7, freq_u=5.0, freq_v=5.0)

            s_lo = np.array([0.24, 0.19, 0.11], dtype=np.float32)  # dark weathered stone pits
            s_mid = np.array([0.50, 0.41, 0.26], dtype=np.float32) # warm weathered submarine limestone
            s_hi = np.array([0.68, 0.59, 0.40], dtype=np.float32)  # dry limestone highlights
            t1 = np.clip(g_big * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((g_big - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = s_lo * (1.0 - t1) + s_mid * t1
            col = col * (1.0 - t2) + s_hi * t2

            rust = _smoothstep(0.64, 0.82, g_speck)
            col = col * (1.0 - 0.58 * rust[..., None]) + np.array([0.20, 0.14, 0.07], dtype=np.float32) * (0.58 * rust[..., None])

            moss = _smoothstep(0.62, 0.80, moss_n) * 0.48
            col = col * (1.0 - moss[..., None]) + np.array([0.24, 0.29, 0.07], dtype=np.float32) * moss[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * g_big - 0.14 * rust, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.86 - 0.12 * g_big, 0.70, 0.92)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * g_big + 0.45 * g_speck, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "moss_shell":
            # Arched turtle-submarine back carapace: weathered limestone armor plates framed by mossy-olive ribs!
            g = _blocky_weathered_noise(lu, lv, seed=400, cells=24)
            # Ribbed submarine carapace bands along shell
            rib_band = _smoothstep(0.28, 0.62, np.abs(np.sin(lu * math.pi * 4.0)) * 0.65 + 0.45 * g)
            c_stone = np.array([0.52, 0.43, 0.27], dtype=np.float32) * (0.72 + 0.44 * g[..., None])
            c_moss = np.array([0.25, 0.30, 0.07], dtype=np.float32) * (0.68 + 0.50 * g[..., None])
            col = c_stone * (1.0 - rib_band[..., None]) + c_moss * rib_band[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * g, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.12 * g, 0.68, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * g + 0.35 * rib_band, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "moss_armor":
            # Rich deep mossy-olive weathered marine armor (pauldrons, collar, belt, pouches, boots, stalks!)
            g = _blocky_weathered_noise(lu, lv, seed=500 + idx * 13, cells=18)
            m_lo = np.array([0.13, 0.16, 0.04], dtype=np.float32)
            m_mid = np.array([0.25, 0.30, 0.07], dtype=np.float32)
            m_hi = np.array([0.40, 0.46, 0.12], dtype=np.float32)
            t1 = np.clip(g * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((g - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = m_lo * (1.0 - t1) + m_mid * t1
            col = col * (1.0 - t2) + m_hi * t2

            if rect.name.startswith("pouch"):
                flap = np.exp(-(((lv - 0.62) / 0.03) ** 2))
                col = col * (1.0 - 0.55 * flap[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * g, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.82 - 0.12 * g, 0.66, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(g, strength=2.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "grille":
            g = _blocky_weathered_noise(lu, lv, seed=610, cells=20)
            bezel = np.array([0.46, 0.39, 0.24], dtype=np.float32) * (0.78 + 0.38 * g[..., None])
            fu = (lu - 0.032) / (0.328 - 0.032)
            fv = (lv - 0.040) / (0.480 - 0.040)
            in_front = (fu >= 0.07) & (fu <= 0.93) & (fv >= 0.13) & (fv <= 0.87)
            slat_wave = np.sin(fu * math.pi * 15.0)
            is_slot = in_front & (slat_wave > -0.15)
            bar_col = np.array([0.38, 0.33, 0.18], dtype=np.float32)
            slot_col = np.array([0.04, 0.04, 0.03], dtype=np.float32)
            col = np.where(in_front[..., None], np.where(is_slot[..., None], slot_col, bar_col), bezel)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.where(is_slot, 0.30, 0.88)
            orm[y0:y1, x0:x1, 1] = np.where(is_slot, 0.92, 0.62)
            orm[y0:y1, x0:x1, 2] = np.where(in_front & ~is_slot, 0.28, 0.0)
            h_gr = np.where(is_slot, 0.08, 0.72 + 0.18 * g)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_gr, strength=3.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("brass_bezel", "brass_rivet"):
            g = _blocky_weathered_noise(lu, lv, seed=700 + idx * 11, cells=20)
            b_lo = np.array([0.36, 0.30, 0.14], dtype=np.float32)
            b_hi = np.array([0.66, 0.56, 0.30], dtype=np.float32)
            col = b_lo * (1.0 - g[..., None]) + b_hi * g[..., None]
            if rect.role == "brass_rivet":
                col *= 0.65

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * g, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.12 * g, 0.30, 0.54)
            orm[y0:y1, x0:x1, 2] = 0.58
            nrm[y0:y1, x0:x1] = _height_to_normal(g, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "porthole_lens":
            # DEEP ABYSSAL GLOSSY SUBMARINE PORTHOLE GLASS (100% OPAQUE with subtle glowing water depth!)
            r_rad = np.clip((1.0 - lv) * 2.0, 0.0, 1.0)
            th = lu * 2.0 * math.pi
            sx = r_rad * np.cos(th)
            sy = r_rad * np.sin(th)
            caust = _smooth_noise_2d(lu, lv, seed=820 + idx * 17, freq_u=5.0, freq_v=5.0)

            c_rim = np.array([0.05, 0.10, 0.03], dtype=np.float32)
            c_mid = np.array([0.16, 0.27, 0.07], dtype=np.float32)
            c_core = np.array([0.30, 0.45, 0.11], dtype=np.float32)
            depth = np.clip(1.0 - (r_rad ** 1.40), 0.0, 1.0)
            col = c_rim * (1.0 - depth[..., None]) + c_mid * depth[..., None]
            glow_core = np.exp(-(((sx - 0.08) / 0.56) ** 2 + ((sy + 0.14) / 0.52) ** 2))
            col = col * (1.0 - 0.62 * glow_core[..., None]) + c_core * (0.62 * glow_core[..., None])
            col = np.clip(col + np.array([0.05, 0.08, 0.02], dtype=np.float32) * (caust * depth)[..., None], 0.0, 1.0)

            glint1 = np.exp(-(((sx + 0.34) / 0.17) ** 2 + ((sy - 0.36) / 0.13) ** 2))
            glint2 = np.exp(-(((sx - 0.30) / 0.09) ** 2 + ((sy + 0.32) / 0.09) ** 2))
            glint = np.clip((glint1 * 1.1 + glint2 * 0.50 - 0.26) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.72 * glint[..., None]) + np.array([0.84, 0.94, 0.68], dtype=np.float32) * (0.72 * glint[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09
            orm[y0:y1, x0:x1, 2] = 0.12
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                col * (0.14 + 0.32 * glow_core[..., None] + 0.22 * glint[..., None]),
                0.0, 0.62,
            )

        elif rect.role == "eye_lens":
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            iris_lo = np.array([0.52, 0.62, 0.08], dtype=np.float32)
            iris_hi = np.array([0.88, 0.95, 0.22], dtype=np.float32)
            front_f = np.clip(-sy, 0.0, 1.0)
            col = iris_lo * (1.0 - front_f[..., None]) + iris_hi * front_f[..., None]

            # Bold deadpan sideways-glancing rectangular pupil matching porthole_golem.jpg!
            in_pupil = (sy < -0.30) & (sx > 0.06) & (sx < 0.48) & (sz > -0.38) & (sz < 0.28)
            col = np.where(in_pupil[..., None], np.array([0.03, 0.04, 0.02], dtype=np.float32), col)

            in_lid = sz > 0.32
            col = np.where(in_lid[..., None], np.array([0.18, 0.22, 0.05], dtype=np.float32), col)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.18
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            eye_glow = front_f * (~in_pupil).astype(np.float32) * (~in_lid).astype(np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.58 * eye_glow[..., None]), 0.0, 0.88)

        elif rect.role in ("rake_arm", "rake_palm"):
            g = _blocky_weathered_noise(lu, lv, seed=910 + idx * 17, cells=20)
            moss_t = _smoothstep(0.58, 0.96, lu) if rect.role == "rake_arm" else _smoothstep(0.65, 0.15, lv)
            c_stone = np.array([0.50, 0.41, 0.26], dtype=np.float32) * (0.74 + 0.42 * g[..., None])
            c_moss = np.array([0.32, 0.42, 0.08], dtype=np.float32) * (0.76 + 0.40 * g[..., None])
            col = c_stone * (1.0 - moss_t[..., None]) + c_moss * moss_t[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * g, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.82
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(g, strength=2.8)
            emi[y0:y1, x0:x1] = np.clip(np.array([0.35, 0.55, 0.04], dtype=np.float32) * (0.14 * moss_t[..., None]), 0.0, 0.25)

        elif rect.role == "rake_prong":
            # ICONIC BLAZING NEON CHARTREUSE-LIME GLOWING RAKE CLAW PRONGS matching porthole_golem.jpg!
            g = _blocky_weathered_noise(lu, lv, seed=960 + idx * 13, cells=16)
            # In add_box, each side face spans v in [0.04, 0.48] (row 0) or [0.52, 0.96] (row 1)
            # Compute normalized height along prong (0 = bottom glowing tip, 1 = top mossy knuckle root!)
            fv = np.where(lv < 0.50, (lv - 0.04) / 0.44, (lv - 0.52) / 0.44)
            fv = np.clip(fv, 0.0, 1.0)
            glow_t = _smoothstep(0.95, 0.18, fv)
            c_root = np.array([0.44, 0.58, 0.08], dtype=np.float32)
            c_neon = np.array([0.74, 1.00, 0.08], dtype=np.float32)
            c_tip  = np.array([0.88, 1.00, 0.34], dtype=np.float32)
            col = c_root * (1.0 - glow_t[..., None]) + c_neon * glow_t[..., None]
            tip_boost = _smoothstep(0.42, 0.04, fv)
            col = col * (1.0 - 0.45 * tip_boost[..., None]) + c_tip * (0.45 * tip_boost[..., None])
            col = np.clip(col * (0.90 + 0.16 * g[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.26
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(g, strength=1.2)
            emi[y0:y1, x0:x1] = np.clip(col * (0.28 + 0.62 * glow_t[..., None]), 0.0, 0.96)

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
# Single OPAQUE PBR Material (M_PortholeGolem)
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

    world = bpy.data.worlds.new("PortholeGolem_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.56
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


def setup_studio_lights(target=(0.0, 0.0, 0.49)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 145.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  92.0, 1.9, (0.94, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 115.0, 1.7, (0.98, 0.98, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  85.0, 1.6, (0.95, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="porthole_golem_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.49))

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

    # Matched 3/4 matching porthole_golem.jpg (slightly left-front & elevated showing eyestalks, 3 portholes & glowing rake!)
    im_3q = render_view("matched_3q", (-0.68, -1.72, 0.92), (0.0, -0.02, 0.47), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.96, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    # Turned Side / Back Profile (showing arched mossy carapace, connected rear boot & pouches!)
    im_side_back = render_view("side_back", (1.42, 1.25, 0.72), (0.0, 0.0, 0.48), lens=48.0)

    # BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = bpy.data.objects.get("porthole_golem")
    for o in list(bpy.data.objects):
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "porthole_golem node not found in collectibles.glb!"

    orig_obj.name = "porthole_golem_orig"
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

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.96
    X_SEP = 0.54
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        ("Gallery Ref (porthole_golem.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("Matched 3/4 (Groundkeep)", im_3q, to_rec709_luma(im_3q)),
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
        f"Groundkeep (porthole_golem, Gallery #30, Abyss Club) — Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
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

    print("[1/6] Building clean low-poly porthole_golem (Groundkeep) mesh...")
    obj, atlas, shells_info = build_porthole_golem_mesh()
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
        "display_name": "Groundkeep",
        "gallery_source": 30,
        "category": "existing",
        "department": "Abyss Club",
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
