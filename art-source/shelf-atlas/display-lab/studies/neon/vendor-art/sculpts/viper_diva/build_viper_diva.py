#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 5 — Miss Venin (viper_diva, Gallery Source #78, Dress Circle / Runway)
"A chartreuse frill and wide magenta trousers give a doll two bold shapes."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for viper_diva:
  - Target budget: ~2,400–3,800 tris (~65% reduction vs 9,126 packed tris in attic.glb!)
  - 1 OPAQUE PBR material (M_ViperDiva), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "viper_diva"
  - Exact node extras: {"model": "viper_diva", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to viper_diva.jpg & attic.glb haute-couture runway pose (~0.72 x 0.32 x 1.00):
      1. Dramatic billowing glossy deep-magenta satin palazzo/harem trousers with runway strut
      2. Strappy metallic-gold stiletto heels & arched emerald-scaled feet grounded firmly on Z=0
      3. Hourglass shimmering metallic-gold chainmail halter top & high collar
      4. Sleek glossy emerald-to-chartreuse viper head with golden crown studs, heavy-lidded
         glowing golden cat-eyes, sultry berry-magenta lips, and 2 long curved ivory fangs
      5. Iconic radiant pleated chartreuse-lime cobra neck frill framing head & collar
      6. Sassy hip-popped right arm (-X) & raised kiss-blowing left arm (+X) adorned with
         stacked metallic-gold bangles, launching a continuous glossy magenta venom-kiss stream
         studded with 3 glowing ruby-magenta teardrop pearls (1 single connected contact assembly!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/viper_diva"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/viper_diva.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "viper_diva"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ViperDiva"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 9126
ORIGINAL_DIMS_BLENDER = [0.71682, 0.31837, 1.0]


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
            (3, 7, 6, 2), (1, 5, 4, 0), (2, 6, 5, 1),
            (0, 4, 7, 3), (0, 3, 2, 1), (7, 4, 5, 6),
        ]
        tris = []
        uvs = []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.012
            u1 = 0.02 + (col + 1) * 0.32 - 0.012
            v0 = 0.02 + row * 0.48 + 0.020
            v1 = 0.02 + (row + 1) * 0.48 - 0.020
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []

        def xform(px, py, pz) -> Vector:
            q = Vector((px * radius * sx, py * radius * sy, pz * radius * sz))
            if deform_fn is not None:
                q = deform_fn(Vector((px, py, pz)), q)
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
                 smooth: bool = True, pleat_amp: float = 0.0, pleat_freq: int = 0):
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

        def eval_ring(st, fr, th, rad_mul=1.0, t_al=0.5):
            _, ni, bi = fr
            rx = st["rx"] * rad_mul
            ry = st.get("ry", st["rx"]) * rad_mul
            if pleat_freq > 0 and pleat_amp > 0.0:
                env = math.sin(t_al * math.pi)
                pm = 1.0 + pleat_amp * env * math.cos(pleat_freq * th + t_al * 1.4)
                rx *= pm
                ry *= pm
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
            verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.45) + eval_ring(st_s, fr_s, th, 0.72, 0.0))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            t_al = i / max(1, n_pts - 1)
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0, t_al))
            rings_idx.append(row)

        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.45) + eval_ring(st_e, fr_e, th, 0.72, 1.0))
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
# Build Miss Venin (viper_diva) Geometry + Deterministic Non-Overlapping Atlas
# ---------------------------------------------------------------------------
def build_viper_diva_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Row 1 (v in [0.62, 0.992]): Hero Wide Magenta Satin Trousers + Viper Head + Gold Chainmail Top
    r_trous_r     = reg(AtlasRect("trouser_r",    "satin_magenta", 0.008, 0.625, 0.280, 0.992))
    r_trous_l     = reg(AtlasRect("trouser_l",    "satin_magenta", 0.288, 0.625, 0.560, 0.992))
    r_head        = reg(AtlasRect("viper_head",   "viper_head",    0.568, 0.625, 0.805, 0.992))
    r_top         = reg(AtlasRect("halter_top",   "gold_chainmail",0.813, 0.625, 0.992, 0.992))

    # Row 2 (v in [0.36, 0.616]): Pelvis/Waistband, 8 Chartreuse Frill Pleats, Neck, Kiss Stream + 3 Pearls
    r_pelvis      = reg(AtlasRect("trouser_waist","satin_magenta", 0.008, 0.365, 0.165, 0.616))
    frill_rects   = build_grid_rects("frill",     "cobra_frill",   8, cols=8, rows=1,
                                     u0=0.172, v0=0.365, u1=0.730, v1=0.616, pad=0.004)
    atlas.extend(frill_rects)
    r_neck        = reg(AtlasRect("viper_neck",   "emerald_skin",  0.738, 0.490, 0.860, 0.616))
    r_kiss_str    = reg(AtlasRect("kiss_stream",  "venom_kiss",    0.868, 0.490, 0.992, 0.616))
    pearl_rects   = build_grid_rects("kiss_pearl","venom_kiss",    3, cols=3, rows=1,
                                     u0=0.738, v0=0.365, u1=0.992, v1=0.482, pad=0.004)
    atlas.extend(pearl_rects)

    # Row 3 (v in [0.16, 0.356]): Arms (4 lofts), Hands (2), Eyes (2), Fangs (2), Feet (2)
    r_arm_ur      = reg(AtlasRect("arm_upper_r",  "emerald_skin",  0.008, 0.165, 0.118, 0.356))
    r_arm_fr      = reg(AtlasRect("arm_fore_r",   "emerald_skin",  0.125, 0.165, 0.235, 0.356))
    r_arm_ul      = reg(AtlasRect("arm_upper_l",  "emerald_skin",  0.242, 0.165, 0.352, 0.356))
    r_arm_fl      = reg(AtlasRect("arm_fore_l",   "emerald_skin",  0.359, 0.165, 0.469, 0.356))
    r_hand_r      = reg(AtlasRect("hand_r",       "emerald_skin",  0.476, 0.262, 0.562, 0.356))
    r_hand_l      = reg(AtlasRect("hand_l",       "emerald_skin",  0.569, 0.262, 0.655, 0.356))
    r_foot_r      = reg(AtlasRect("foot_r",       "emerald_skin",  0.476, 0.165, 0.562, 0.254))
    r_foot_l      = reg(AtlasRect("foot_l",       "emerald_skin",  0.569, 0.165, 0.655, 0.254))
    r_eye_r       = reg(AtlasRect("eye_r",        "cat_eye",       0.662, 0.262, 0.770, 0.356))
    r_eye_l       = reg(AtlasRect("eye_l",        "cat_eye",       0.778, 0.262, 0.886, 0.356))
    r_fang_r      = reg(AtlasRect("fang_r",       "ivory_fang",    0.662, 0.165, 0.770, 0.254))
    r_fang_l      = reg(AtlasRect("fang_l",       "ivory_fang",    0.778, 0.165, 0.886, 0.254))
    r_heel_r      = reg(AtlasRect("heel_r",       "gold_metal",    0.894, 0.262, 0.992, 0.356))
    r_heel_l      = reg(AtlasRect("heel_l",       "gold_metal",    0.894, 0.165, 0.992, 0.254))

    # Row 4 (v in [0.008, 0.156]): 8 Stacked Gold Bangles, 2 Gold Soles, 4 Gold Heel Straps, 5 Crown Studs
    bangle_rects  = build_grid_rects("bangle",    "gold_metal",    8, cols=8, rows=1,
                                     u0=0.006, v0=0.082, u1=0.560, v1=0.154, pad=0.003)
    strap_rects   = build_grid_rects("strap",     "gold_metal",    6, cols=6, rows=1,
                                     u0=0.006, v0=0.008, u1=0.560, v1=0.076, pad=0.003)
    stud_rects    = build_grid_rects("crown_stud","gold_metal",    5, cols=5, rows=1,
                                     u0=0.568, v0=0.008, u1=0.992, v1=0.154, pad=0.004)
    atlas.extend(bangle_rects)
    atlas.extend(strap_rects)
    atlas.extend(stud_rects)

    # -----------------------------------------------------------------------
    # 1. WIDE BILLOWING MAGENTA SATIN PALAZZO TROUSERS (BOLD SHAPE #1!)
    #    Sassy hip pop toward viewer's left (-X), dramatic wide palazzo drape!
    # -----------------------------------------------------------------------
    # Sculpted high-waisted satin pelvis & waistband
    pelvis_st = [
        {"pos": (-0.078,  0.002, 0.540), "rx": 0.096, "ry": 0.076},
        {"pos": (-0.074,  0.000, 0.592), "rx": 0.084, "ry": 0.068},
        {"pos": (-0.060, -0.002, 0.638), "rx": 0.048, "ry": 0.042},
    ]
    mb.add_loft("trouser_waist", "satin_magenta", pelvis_st, segs=12, rect=r_pelvis,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.40, smooth=True)

    # Right billowing palazzo trouser leg (-X, viewer's left — straight grounded runway leg!)
    trous_r_st = [
        {"pos": (-0.114,  0.004, 0.580), "rx": 0.062, "ry": 0.062},
        {"pos": (-0.128,  0.002, 0.482), "rx": 0.070, "ry": 0.072},
        {"pos": (-0.136,  0.000, 0.355), "rx": 0.084, "ry": 0.084},
        {"pos": (-0.144, -0.004, 0.230), "rx": 0.098, "ry": 0.094},
        {"pos": (-0.140, -0.006, 0.148), "rx": 0.090, "ry": 0.086},  # Wide palazzo drape!
        {"pos": (-0.132, -0.002, 0.112), "rx": 0.040, "ry": 0.040},  # Gathered ankle cuff
    ]
    mb.add_loft("trouser_r", "satin_magenta", trous_r_st, segs=12, rect=r_trous_r,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45,
                smooth=True, pleat_amp=0.085, pleat_freq=5)

    # Left billowing palazzo trouser leg (+X, viewer's right — sassy diagonal runway stride!)
    trous_l_st = [
        {"pos": (-0.036,  0.002, 0.578), "rx": 0.060, "ry": 0.060},
        {"pos": ( 0.006, -0.018, 0.480), "rx": 0.068, "ry": 0.070},
        {"pos": ( 0.058, -0.038, 0.365), "rx": 0.084, "ry": 0.084},  # Forward bent runway knee!
        {"pos": ( 0.102, -0.018, 0.242), "rx": 0.098, "ry": 0.092},
        {"pos": ( 0.134,  0.002, 0.148), "rx": 0.090, "ry": 0.084},  # Wide palazzo drape!
        {"pos": ( 0.142,  0.006, 0.116), "rx": 0.038, "ry": 0.038},  # Gathered ankle cuff
    ]
    mb.add_loft("trouser_l", "satin_magenta", trous_l_st, segs=12, rect=r_trous_l,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45,
                smooth=True, pleat_amp=0.085, pleat_freq=5)

    # -----------------------------------------------------------------------
    # 2. EMERALD FEET & STRAPPY METALLIC-GOLD STILETTO HIGH HEELS (GROUNDED ON Z=0!)
    # -----------------------------------------------------------------------
    strap_idx = 0
    for sfx, fx, fy, yaw_deg, foot_r, heel_r in [
        ("r", -0.132, -0.002,  14.0, r_foot_r, r_heel_r),
        ("l",  0.142,  0.006, -24.0, r_foot_l, r_heel_l),
    ]:
        R_f = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()
        base_f = Vector((fx, fy, 0.0))

        def fp(lx, ly, lz):
            return base_f + (R_f @ Vector((lx, ly, lz)))

        # Arched emerald ankle & stiletto foot (resting on gold sole at Z=0.012!)
        foot_st = [
            {"pos": fp(0.0,  0.018, 0.130), "rx": 0.024, "ry": 0.024},  # Ankle inside cuff
            {"pos": fp(0.0,  0.014, 0.076), "rx": 0.023, "ry": 0.027},  # High heel arch
            {"pos": fp(0.0, -0.026, 0.028), "rx": 0.025, "ry": 0.020},  # Ball of foot
            {"pos": fp(0.0, -0.068, 0.016), "rx": 0.024, "ry": 0.014},  # Slender emerald toes!
        ]
        mb.add_loft(f"foot_{sfx}", "emerald_skin", foot_st, segs=8, rect=foot_r,
                    up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.50, smooth=True)

        # Gleaming metallic-gold stiletto heel spike grounded flat on Z = 0.0!
        heel_st = [
            {"pos": fp(0.0, 0.032, 0.088), "rx": 0.015, "ry": 0.017},
            {"pos": fp(0.0, 0.036, 0.044), "rx": 0.0085,"ry": 0.0095},
            {"pos": fp(0.0, 0.038, 0.006), "rx": 0.0060,"ry": 0.0065},
        ]
        mb.add_loft(f"heel_{sfx}", "gold_metal", heel_st, segs=6, rect=heel_r,
                    up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.65, smooth=True)

        # Gold arched sole plate resting cleanly on Z = 0.0 under ball/toes & connecting to heel spike!
        sole_st = [
            {"pos": fp(0.0,  0.030, 0.082), "rx": 0.019, "ry": 0.007},
            {"pos": fp(0.0,  0.004, 0.046), "rx": 0.021, "ry": 0.007},
            {"pos": fp(0.0, -0.030, 0.010), "rx": 0.027, "ry": 0.008},
            {"pos": fp(0.0, -0.072, 0.008), "rx": 0.025, "ry": 0.007},
        ]
        mb.add_loft(f"sole_{sfx}", "gold_metal", sole_st, segs=6, rect=strap_rects[strap_idx],
                    up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.35, cap_end_scale=0.50, smooth=True)
        strap_idx += 1

        # 2 Gleaming Metallic-Gold Sandal Straps (ankle strap + toe strap!)
        mb.add_torus(f"strap_ankle_{sfx}", "gold_metal", center=fp(0.0, 0.012, 0.064),
                     major_r=0.026, minor_r=0.0055, segs_u=8, segs_v=4, rect=strap_rects[strap_idx],
                     rot_euler=(math.radians(16.0), 0.0, math.radians(yaw_deg)), smooth=True)
        strap_idx += 1
        mb.add_torus(f"strap_toe_{sfx}", "gold_metal", center=fp(0.0, -0.046, 0.020),
                     major_r=0.023, minor_r=0.0052, segs_u=8, segs_v=4, rect=strap_rects[strap_idx],
                     rot_euler=(math.radians(82.0), 0.0, math.radians(yaw_deg)),
                     scale_xyz=(1.12, 0.72, 1.0), smooth=True)
        strap_idx += 1

    assert strap_idx == 6

    # -----------------------------------------------------------------------
    # 3. SHIMMERING METALLIC-GOLD CHAINMAIL HOURGLASS HALTER TOP & COLLAR
    # -----------------------------------------------------------------------
    top_st = [
        {"pos": (-0.060, -0.002, 0.624), "rx": 0.044, "ry": 0.039},  # Snatched hourglass waist!
        {"pos": (-0.054, -0.008, 0.678), "rx": 0.052, "ry": 0.047},  # Ribcage
        {"pos": (-0.048, -0.020, 0.736), "rx": 0.068, "ry": 0.064},  # Sculpted couture bust!
        {"pos": (-0.048, -0.008, 0.786), "rx": 0.048, "ry": 0.044},  # Upper halter yoke
        {"pos": (-0.046, -0.004, 0.822), "rx": 0.033, "ry": 0.033},  # High metallic-gold turtleneck collar!
    ]
    mb.add_loft("halter_top", "gold_chainmail", top_st, segs=12, rect=r_top,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    # Slender glossy emerald viper neck emerging gracefully from gold collar
    neck_st = [
        {"pos": (-0.046, -0.004, 0.812), "rx": 0.030, "ry": 0.030},
        {"pos": (-0.040, -0.010, 0.858), "rx": 0.027, "ry": 0.027},
        {"pos": (-0.032, -0.020, 0.902), "rx": 0.031, "ry": 0.031},
    ]
    mb.add_loft("viper_neck", "emerald_skin", neck_st, segs=8, rect=r_neck,
                up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.45, smooth=True)

    # -----------------------------------------------------------------------
    # 4. SLEEK VIPER HEAD, CHARTREUSE COBRA FRILL (BOLD SHAPE #2!),
    #    CAT-EYES, DELICATE CURVED IVORY FANGS & GOLD CROWN STUDS!
    # -----------------------------------------------------------------------
    head_ctr = Vector((-0.022, -0.028, 0.924))
    head_rot = (math.radians(-6.0), math.radians(6.0), math.radians(-16.0))
    head_R = Euler(head_rot, "XYZ").to_matrix()

    def head_deform(unit_p, q):
        # Iconic diamond-viper triangular cobra head: sleek tapered snout & glam sculpted cheekbones!
        if unit_p.y < 0.0:
            q.x *= 1.0 - 0.30 * (-unit_p.y)
            q.z *= 1.0 - 0.20 * (-unit_p.y)
        # Dramatic cobra brow & high cheekbone flare
        brow = max(0.0, 1.0 - abs(unit_p.z - 0.18) * 2.2)
        q.x *= 1.0 + 0.16 * brow * max(0.0, 1.0 - abs(unit_p.y))
        return q

    mb.add_sphere("viper_head", "viper_head", center=head_ctr, radius=0.064,
                  segs=12, rings=7, rect=r_head, scale_xyz=(1.12, 1.24, 0.86),
                  rot_euler=head_rot, smooth=True, deform_fn=head_deform)

    # Expressive sultry glowing amber-gold cat-eyes nestled cleanly under sculpted brow!
    for s_e, ename, erect in [(-1, "eye_r", r_eye_r), (+1, "eye_l", r_eye_l)]:
        ep = head_ctr + (head_R @ Vector((s_e * 0.035, -0.054, 0.011)))
        mb.add_sphere(ename, "cat_eye", center=ep, radius=0.021, segs=7, rings=4, rect=erect,
                      scale_xyz=(1.22, 0.70, 0.72),
                      rot_euler=(head_rot[0], head_rot[1] - math.radians(s_e * 14.0), head_rot[2] + math.radians(s_e * 26.0)),
                      smooth=True)

    # TWO SLEEK CURVED IVORY VIPER FANGS with tiny glossy ruby venom drop tips!
    for s_f, fname, frect in [(-1, "fang_r", r_fang_r), (+1, "fang_l", r_fang_l)]:
        f0 = head_ctr + (head_R @ Vector((s_f * 0.023, -0.062, -0.018)))
        f1 = head_ctr + (head_R @ Vector((s_f * 0.024, -0.068, -0.038)))
        f2 = head_ctr + (head_R @ Vector((s_f * 0.021, -0.064, -0.056)))
        mb.add_loft(fname, "ivory_fang", [
            {"pos": f0, "rx": 0.0056, "ry": 0.0056},
            {"pos": f1, "rx": 0.0040, "ry": 0.0040},
            {"pos": f2, "rx": 0.0016, "ry": 0.0016},
        ], segs=5, rect=frect, up_hint=Vector((0.0, -1.0, 0.0)),
                    cap_start_scale=0.45, cap_end_scale=1.10, smooth=True)

    # Five delicate gleaming metallic-gold crown studs seated solidly along the emerald head crest!
    for si in range(5):
        t_s = (si - 2.0) / 2.0
        y_loc = -0.030 + t_s * 0.034
        # Match viper_head ellipsoid (ry=0.079, rz=0.055) + forward taper so every stud embeds ~45% into skull
        frac_y = min(0.85, abs(y_loc) / 0.079)
        z_surf = 0.055 * math.sqrt(max(0.15, 1.0 - frac_y * frac_y)) * (1.0 - 0.20 * max(0.0, -y_loc / 0.079))
        sp = head_ctr + (head_R @ Vector((0.0, y_loc, z_surf - 0.0015)))
        mb.add_sphere(f"crown_stud_{si}", "gold_metal", center=sp, radius=0.0072,
                      segs=5, rings=3, rect=stud_rects[si], smooth=True)

    # ICONIC RADIANT PLEATED CHARTREUSE-LIME COBRA FRILL (8 dramatic ruffled radial pleats!)
    # Every pleat anchors directly inside the neck/head center -> guaranteed 1 single contact assembly!
    # Sweeps gracefully from upper-right crown (62°) across the crest (Z=1.00) and flares boldly left (-X)!
    frill_origin = Vector((-0.038, -0.008, 0.886))
    frill_angles = [64.0, 88.0, 112.0, 136.0, 160.0, 184.0, 208.0, 232.0]
    frill_lens   = [0.102, 0.120, 0.132, 0.140, 0.142, 0.134, 0.120, 0.104]
    for fi, (ang_deg, len_f) in enumerate(zip(frill_angles, frill_lens)):
        ang_rad = math.radians(ang_deg)
        dir_v = Vector((math.cos(ang_rad) * 1.08, 0.26, math.sin(ang_rad) * 0.96)).normalized()
        # Start embedded squarely inside viper_neck / viper_head so every pleat overlaps the core body!
        p0 = frill_origin
        p1 = frill_origin + dir_v * (len_f * 0.54) + Vector((0.0, 0.010 * ((fi % 2) * 2 - 1), 0.0))
        p2 = frill_origin + dir_v * len_f + Vector((0.0, 0.014 * ((fi % 2) * 2 - 1), 0.0))
        mb.add_loft(f"frill_{fi}", "cobra_frill", [
            {"pos": p0, "rx": 0.024, "ry": 0.015},
            {"pos": p1, "rx": 0.036, "ry": 0.012},
            {"pos": p2, "rx": 0.026, "ry": 0.008},
        ], segs=6, rect=frill_rects[fi], up_hint=Vector((0.0, 1.0, 0.0)),
                    cap_start_scale=0.35, cap_end_scale=0.80, smooth=True)

    # -----------------------------------------------------------------------
    # 5. SASSY RUNWAY ARMS, STACKED GOLD BANGLES & CONTINUOUS BLOWN-KISS STREAM
    #    Cleanly split at elbows into overlapping upper/lower arm lofts -> ZERO corner kinks!
    # -----------------------------------------------------------------------
    bangle_idx = 0

    # 5a. Right Arm (-X, viewer's left — sassy hand on popped hip!)
    mb.add_loft("arm_upper_r", "emerald_skin", [
        {"pos": (-0.088, -0.002, 0.778), "rx": 0.026, "ry": 0.026},
        {"pos": (-0.184,  0.004, 0.742), "rx": 0.022, "ry": 0.022},
        {"pos": (-0.268,  0.008, 0.696), "rx": 0.020, "ry": 0.020},  # Sharp sassy elbow!
    ], segs=6, rect=r_arm_ur, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    mb.add_loft("arm_fore_r", "emerald_skin", [
        {"pos": (-0.266,  0.008, 0.694), "rx": 0.020, "ry": 0.020},
        {"pos": (-0.205, -0.012, 0.648), "rx": 0.018, "ry": 0.018},
        {"pos": (-0.142, -0.034, 0.608), "rx": 0.016, "ry": 0.016},  # Wrist resting on hip!
    ], segs=6, rect=r_arm_fr, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    # Slender emerald hand resting stylishly on magenta hip
    mb.add_sphere("hand_r", "emerald_skin", center=(-0.125, -0.048, 0.600), radius=0.025,
                  segs=7, rings=4, rect=r_hand_r, scale_xyz=(1.32, 0.65, 0.92),
                  rot_euler=(math.radians(18.0), math.radians(-22.0), math.radians(-16.0)), smooth=True)

    # 4 Stacked gleaming gold bangles ringing her right wrist!
    r_wdir = (Vector((-0.142, -0.034, 0.608)) - Vector((-0.266, 0.008, 0.694))).normalized()
    r_wrot = Vector((0.0, 0.0, 1.0)).rotation_difference(r_wdir).to_euler()
    for bi in range(4):
        bp = Vector((-0.205, -0.012, 0.648)).lerp(Vector((-0.158, -0.028, 0.618)), bi / 3.0)
        mb.add_torus(f"bangle_r_{bi}", "gold_metal", center=bp, major_r=0.022, minor_r=0.0056,
                     segs_u=8, segs_v=4, rect=bangle_rects[bangle_idx], rot_euler=r_wrot, smooth=True)
        bangle_idx += 1

    # 5b. Left Arm (+X, viewer's right — raised gracefully blowing a venom kiss!)
    mb.add_loft("arm_upper_l", "emerald_skin", [
        {"pos": (-0.004, -0.006, 0.774), "rx": 0.025, "ry": 0.025},
        {"pos": ( 0.042, -0.012, 0.715), "rx": 0.020, "ry": 0.020},
        {"pos": ( 0.068, -0.018, 0.652), "rx": 0.019, "ry": 0.019},  # Raised elbow pivot!
    ], segs=6, rect=r_arm_ul, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    mb.add_loft("arm_fore_l", "emerald_skin", [
        {"pos": ( 0.068, -0.018, 0.654), "rx": 0.019, "ry": 0.019},
        {"pos": ( 0.090, -0.026, 0.742), "rx": 0.017, "ry": 0.017},
        {"pos": ( 0.114, -0.032, 0.822), "rx": 0.015, "ry": 0.015},  # Raised wrist!
    ], segs=6, rect=r_arm_fl, up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.55, cap_end_scale=0.45, smooth=True)

    # 4 Stacked gleaming gold bangles ringing her raised left forearm!
    l_wdir = (Vector((0.114, -0.032, 0.822)) - Vector((0.068, -0.018, 0.654))).normalized()
    l_wrot = Vector((0.0, 0.0, 1.0)).rotation_difference(l_wdir).to_euler()
    for bi in range(4):
        bp = Vector((0.084, -0.024, 0.722)).lerp(Vector((0.104, -0.030, 0.790)), bi / 3.0)
        mb.add_torus(f"bangle_l_{bi}", "gold_metal", center=bp, major_r=0.021, minor_r=0.0056,
                     segs_u=8, segs_v=4, rect=bangle_rects[bangle_idx], rot_euler=l_wrot, smooth=True)
        bangle_idx += 1

    assert bangle_idx == 8

    # Open upturned kiss-blowing emerald palm extending cleanly toward +X!
    mb.add_loft("hand_l", "emerald_skin", [
        {"pos": (0.112, -0.032, 0.824), "rx": 0.015, "ry": 0.013},
        {"pos": (0.156, -0.034, 0.834), "rx": 0.021, "ry": 0.010},
        {"pos": (0.208, -0.034, 0.836), "rx": 0.011, "ry": 0.007},
    ], segs=6, rect=r_hand_l, up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.75, smooth=True)

    # 5c. CONTINUOUS GLOSSY RUBY-MAGENTA BLOWN-KISS VENOM STREAM + 3 TEARDROP PEARLS!
    #     Connected cleanly into fingertips -> 1 single contact assembly (contact_components == 1)
    #     AND faithfully matches viper_diva.jpg & attic.glb's iconic blown-kiss silhouette!
    kiss_st = [
        {"pos": (0.196, -0.034, 0.838), "rx": 0.0044, "ry": 0.0044},  # Anchored into fingertips!
        {"pos": (0.240, -0.034, 0.858), "rx": 0.0048, "ry": 0.0048},
        {"pos": (0.296, -0.032, 0.874), "rx": 0.0052, "ry": 0.0052},
        {"pos": (0.354, -0.030, 0.888), "rx": 0.0054, "ry": 0.0054},
    ]
    mb.add_loft("kiss_stream", "venom_kiss", kiss_st, segs=6, rect=r_kiss_str,
                up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.45, cap_end_scale=0.55, smooth=True)

    # 3 Plump Glossy Glowing Ruby-Magenta Teardrop Kiss Pearls growing outward along the stream!
    pearl_specs = [
        ((0.240, -0.034, 0.858), 0.011, (1.42, 0.90, 0.90)),
        ((0.296, -0.032, 0.874), 0.016, (1.42, 0.92, 0.92)),
        ((0.360, -0.030, 0.889), 0.021, (1.40, 0.94, 0.94)),
    ]
    for pi, (ppos, prad, pscl) in enumerate(pearl_specs):
        mb.add_sphere(f"kiss_pearl_{pi}", "venom_kiss", center=ppos, radius=prad,
                      segs=7, rings=4, rect=pearl_rects[pi], scale_xyz=pscl,
                      rot_euler=(0.0, math.radians(-14.0), 0.0), smooth=True)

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
# Procedural 4 x 1024x1024 Bespoke Haute-Couture PBR Texture Painter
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.64, 0.04, 0.34], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.38
    orm[..., 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=3)

        if rect.role == "satin_magenta":
            # LUSH HAUTE-COUTURE DEEP BURGUNDY-MAGENTA SILK SATIN TROUSERS!
            # Rich wine-plum fold shadows + vivid jewel-magenta silk highlights matching viper_diva.jpg luma!
            fold1 = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 7.0 + 0.35 * np.sin(lu * math.pi * 2.0)))
            fold2 = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 13.0 - 0.25 * lu))
            silk_n = _smooth_noise_2d(lu, lv, seed=100 + idx * 17, freq_u=4.0, freq_v=10.0)
            drape = np.clip(0.55 * fold1 + 0.25 * fold2 + 0.20 * silk_n, 0.0, 1.0)

            m_lo = np.array([0.14, 0.004, 0.08], dtype=np.float32)  # deep velvet plum-burgundy crease
            m_mid = np.array([0.52, 0.015, 0.26], dtype=np.float32) # rich jewel couture magenta silk
            m_hi = np.array([0.92, 0.14, 0.48], dtype=np.float32)   # crisp glossy satin ridge sheen!
            t1 = np.clip(drape * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((drape - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = m_lo * (1.0 - t1) + m_mid * t1
            col = col * (1.0 - t2) + m_hi * t2

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * drape, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.15 * drape, 0.14, 0.38)  # lush glossy silk satin!
            orm[y0:y1, x0:x1, 2] = 0.20  # satin sheen specular highlight!
            nrm[y0:y1, x0:x1] = _height_to_normal(drape, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(col * 0.025, 0.0, 0.04)

        elif rect.role == "gold_chainmail":
            # SHIMMERING ANTIQUE METALLIC-GOLD COUTURE SEQUIN / CHAINMAIL HALTER TOP!
            # Fine staggered diamond sequin/chainmail weave catching bright specular runway glint!
            stagger = 0.5 * (np.floor(lu * 46.0) % 2.0)
            cx = (lv * 36.0 + stagger) % 1.0 - 0.5
            cy = (lu * 46.0) % 1.0 - 0.5
            r_cell = np.sqrt(cx * cx + cy * cy)
            link = _smoothstep(0.46, 0.20, r_cell)
            shimmer = _smooth_noise_2d(lu, lv, seed=210, freq_u=20.0, freq_v=20.0)

            g_lo = np.array([0.28, 0.18, 0.03], dtype=np.float32)
            g_hi = np.array([0.94, 0.78, 0.26], dtype=np.float32)
            col = g_lo * (1.0 - link[..., None]) + g_hi * link[..., None]
            col = np.clip(col * (0.82 + 0.30 * shimmer[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.64 + 0.36 * link, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.14 * link, 0.15, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.90  # Gleaming runway chainmail gold!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * link + 0.25 * shimmer, strength=3.4)
            emi[y0:y1, x0:x1] = np.clip(g_hi * (0.05 * link * shimmer)[..., None], 0.0, 0.10)

        elif rect.role == "gold_metal":
            # Sleek mirror-polished metallic-gold bangles, stiletto heels, straps & crown studs!
            micro = _smooth_noise_2d(lu, lv, seed=310 + idx * 11, freq_u=10.0, freq_v=10.0)
            col = np.array([0.94, 0.76, 0.24], dtype=np.float32) * (0.88 + 0.18 * micro[..., None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.17
            orm[y0:y1, x0:x1, 2] = 0.93
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * micro, strength=0.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cobra_frill":
            # RADIANT SUNLIT CHARTREUSE-LIME PLEATED COBRA NECK FRILL (BOLD SHAPE #2!)
            # Crisp radiating rib veins along lu + vibrant lemon-chartreuse ruffled edge!
            vein = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 10.0)
            rib_n = _smooth_noise_2d(lu, lv, seed=410 + idx * 13, freq_u=6.0, freq_v=12.0)
            tip_t = np.clip(lu, 0.0, 1.0)

            f_base = np.array([0.24, 0.54, 0.05], dtype=np.float32)  # deep lime-emerald root
            f_mid  = np.array([0.74, 0.94, 0.10], dtype=np.float32)  # electric chartreuse-lime!
            f_tip  = np.array([0.90, 0.99, 0.24], dtype=np.float32)  # sunlit yellow-chartreuse edge!
            t1 = np.clip(tip_t * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((tip_t - 0.5) * 2.0, 0.0, 1.0)[..., None]
            col = f_base * (1.0 - t1) + f_mid * t1
            col = col * (1.0 - t2) + f_tip * t2
            col = np.clip(col * (0.84 + 0.24 * (0.68 * vein + 0.32 * rib_n)[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * vein, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.40
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.72 * vein + 0.28 * rib_n, strength=2.4)
            # Subtle sunlit translucent membrane glow on outer chartreuse frill!
            emi[y0:y1, x0:x1] = np.clip(col * (0.10 + 0.20 * tip_t[..., None]), 0.0, 0.34)

        elif rect.role == "viper_head":
            # GLOSSY DARK EMERALD VIPER HEAD -> CHARTREUSE CHIN + WINGED BROW + BERRY-PLUM LIPS!
            # add_sphere: lu = 0.5 faces -Y (front), lv = 1.0 top, lv = 0.0 chin!
            theta = (lu - 0.5) * 2.0 * math.pi
            phi = (1.0 - lv) * math.pi
            # Fine diamond reptile scale shimmer
            st = 0.5 * (np.floor(lv * 34.0) % 2.0)
            sc = np.sqrt(((lu * 34.0 + st) % 1.0 - 0.5) ** 2 + ((lv * 34.0) % 1.0 - 0.5) ** 2)
            scale_h = _smoothstep(0.48, 0.18, sc)

            # Deep glossy obsidian-emerald crown -> jewel emerald cheeks -> bright chartreuse chin!
            chin_t = _smoothstep(0.56 * math.pi, 0.80 * math.pi, phi)
            c_top = np.array([0.04, 0.18, 0.06], dtype=np.float32)
            c_mid = np.array([0.12, 0.36, 0.09], dtype=np.float32)
            c_chin = np.array([0.66, 0.86, 0.16], dtype=np.float32)
            crown_t = _smoothstep(0.20 * math.pi, 0.52 * math.pi, phi)
            col = c_top * (1.0 - crown_t[..., None]) + c_mid * crown_t[..., None]
            col = col * (1.0 - chin_t[..., None]) + c_chin * chin_t[..., None]
            col = np.clip(col * (0.86 + 0.22 * scale_h[..., None]), 0.0, 1.0)

            # Dramatic dark-emerald winged brow shadow framing the cat-eyes!
            brow_y = 0.42 * math.pi - 0.05 * math.pi * np.abs(theta)
            brow_m = _smoothstep(0.055 * math.pi, 0.020 * math.pi, np.abs(phi - brow_y)) * _smoothstep(1.05, 0.65, np.abs(theta)) * _smoothstep(0.14, 0.28, np.abs(theta))
            col = col * (1.0 - 0.72 * brow_m[..., None]) + np.array([0.02, 0.06, 0.03], dtype=np.float32) * (0.72 * brow_m[..., None])

            # Sultry glossy burgundy-berry diva lips across front lower snout!
            lip_y = 0.65 * math.pi - 0.045 * math.pi * ((theta / 0.64) ** 2)
            in_lips = (np.abs(theta) < 0.68) & (np.abs(phi - lip_y) < 0.044 * math.pi)
            lip_m = _smoothstep(0.048 * math.pi, 0.020 * math.pi, np.abs(phi - lip_y)) * _smoothstep(0.72, 0.50, np.abs(theta))
            lip_col = np.array([0.48, 0.02, 0.20], dtype=np.float32)
            col = col * (1.0 - lip_m[..., None]) + lip_col * lip_m[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * scale_h, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.where(in_lips, 0.12, 0.26)  # Glossy emerald scales & high-gloss lips!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(scale_h, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "emerald_skin":
            # Glossy deep jewel-emerald scaled limbs, neck, hands & arched feet!
            st = 0.5 * (np.floor(lu * 28.0) % 2.0)
            sc = np.sqrt(((lv * 20.0 + st) % 1.0 - 0.5) ** 2 + ((lu * 28.0) % 1.0 - 0.5) ** 2)
            scale_h = _smoothstep(0.48, 0.18, sc)
            # Subtle chartreuse underside sheen along inner limbs (leaves clear contrast vs bright frill!)
            chart_t = np.exp(-(((lv - 0.50) / 0.24) ** 2)) * 0.40
            c_em = np.array([0.08, 0.28, 0.07], dtype=np.float32)
            c_ch = np.array([0.48, 0.74, 0.12], dtype=np.float32)
            col = c_em * (1.0 - chart_t[..., None]) + c_ch * chart_t[..., None]
            col = np.clip(col * (0.84 + 0.26 * scale_h[..., None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * scale_h, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = _height_to_normal(scale_h, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cat_eye":
            # Sultry heavy-lidded glowing amber-gold viper cat-eye with vertical black slit & dark liner!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            iris = np.array([0.98, 0.90, 0.10], dtype=np.float32)
            in_slit = (sy < -0.35) & (np.abs(sx) < 0.14) & (np.abs(sz) < 0.44)
            in_lid = sz > 0.26
            in_liner = (sz > 0.14) & (sz <= 0.28)
            col = np.broadcast_to(iris, lu.shape + (3,)).copy()
            col = np.where(in_slit[..., None], np.array([0.02, 0.02, 0.02], dtype=np.float32), col)
            col = np.where(in_liner[..., None], np.array([0.02, 0.03, 0.02], dtype=np.float32), col)
            col = np.where(in_lid[..., None], np.array([0.08, 0.24, 0.07], dtype=np.float32), col)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            glow_m = ((sy < -0.25) & (~in_slit) & (~in_lid) & (~in_liner)).astype(np.float32)
            emi[y0:y1, x0:x1] = iris * (0.64 * glow_m[..., None])

        elif rect.role == "ivory_fang":
            # Glossy pearly ivory viper fang with a tiny glistening ruby-magenta venom drop at the tip!
            tip_drop = _smoothstep(0.84, 0.94, lu)
            c_iv = np.array([0.96, 0.94, 0.86], dtype=np.float32)
            c_ven = np.array([0.88, 0.05, 0.42], dtype=np.float32)
            col = c_iv * (1.0 - tip_drop[..., None]) + c_ven * tip_drop[..., None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1] = np.array([1.0, 0.14, 0.02], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = c_ven * (0.40 * tip_drop[..., None])

        elif rect.role == "venom_kiss":
            # Glossy jeweled ruby-magenta blown-kiss venom stream & teardrop pearls!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)
            glint = np.exp(-(((sx + 0.25) / 0.22) ** 2 + ((sz - 0.42) / 0.20) ** 2 + ((sy + 0.72) / 0.42) ** 2))
            c_base = np.array([0.78, 0.03, 0.38], dtype=np.float32)
            c_hi = np.array([1.00, 0.74, 0.90], dtype=np.float32)
            col = c_base * (1.0 - 0.88 * glint[..., None]) + c_hi * (0.88 * glint[..., None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.array([1.0, 0.06, 0.10], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.30 + 0.48 * glint[..., None]), 0.0, 0.88)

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
# Single OPAQUE PBR Material (M_ViperDiva)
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
    bsdf.inputs["Emission Strength"].default_value = 0.85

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

    world = bpy.data.worlds.new("ViperDiva_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.48, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 150.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  96.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 120.0, 1.7, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  88.0, 1.6, (0.96, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="viper_diva_proof_"))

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

    # Matched 3/4 matching viper_diva.jpg (gentle slight left-3/4 runway angle!)
    im_3q = render_view("matched_3q", (-0.42, -1.78, 0.56), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.86, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back Profile (showing sunlit chartreuse cobra frill back, chainmail back & satin drape!)
    im_side_back = render_view("side_back", (1.28, 1.38, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # LEFT: Original viper_diva extracted read-only from attic.glb (9,126t)
    # RIGHT: New viper_diva.glb
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = bpy.data.objects.get("viper_diva")
    for o in list(bpy.data.objects):
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "viper_diva node not found in attic.glb!"

    orig_obj.name = "viper_diva_orig"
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
    HERO_SCALE = 1.00
    X_SEP = 0.52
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
        ("Gallery Ref (viper_diva.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("Matched 3/4 (Miss Venin)", im_3q, to_rec709_luma(im_3q)),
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
        f"Miss Venin (viper_diva, Gallery #78, Dress Circle) — Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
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

    print("[1/6] Building clean low-poly viper_diva (Miss Venin) mesh...")
    obj, atlas, shells_info = build_viper_diva_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke haute-couture PBR textures (albedo, ORM, normal, emissive)...")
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
        "display_name": "Miss Venin",
        "gallery_source": 78,
        "category": "figure",
        "department": "Dress Circle",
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
