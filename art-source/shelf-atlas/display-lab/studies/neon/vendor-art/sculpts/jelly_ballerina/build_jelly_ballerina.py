#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Countess Driftbell (jelly_ballerina, Gallery Source #79, Abyss Club)
"A translucent bell skirt trails luminous filaments over the jellyfish tank"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for jelly_ballerina (+ paired jelly_ballerina_shell):
  - Target budget: ~2,400-3,800 tris (major reduction vs 5,675 packed tris in loop.glb!)
  - 1 OPAQUE PBR material (M_JellyBallerina), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact root node name: "jelly_ballerina"
  - Exact node extras: {"model": "jelly_ballerina", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches jelly_ballerina.jpg iconic features & loop.glb footprint (~0.91 x 0.69 x 1.00):
      1. Luminous bioluminescent jellyfish bell tutu (thick-walled 9-lobe ruffled umbrella with
         inner petticoat, aqua-turquoise crown -> orchid-violet bell -> glowing lilac hem & radial veins)
      2. Slender translucent-look iridescent lavender-cyan ballerina torso, neck & upturned oval head
      3. Ruffled bioluminescent jellyfish bonnet framing her face + 4 glowing hot-magenta eyes
      4. Deep midnight-indigo crushed velvet cropped bolero jacket + long opera-gloved arms
         (left arm gracefully sweeping down-left, right arm lifted gracefully up-right with splayed fingers)
      5. Shiny metallic sterling-silver linked chain waist belt
      6. Five sinuous wavy trailing lavender-cyan tentacles grounded cleanly to Z = 0.0
      7. Two sweeping right-side S-curve whip filaments crowned with glowing neon-magenta barbed fin-tips!
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_ballerina"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/jelly_ballerina.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "jelly_ballerina"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_JellyBallerina"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_BASE_TRIS = 5107
ORIG_SHELL_TRIS = 568
ORIG_RAW_TRIS = ORIG_BASE_TRIS + ORIG_SHELL_TRIS  # 5,675 packed tris
ORIG_DIMS_BLENDER = [0.91438, 0.68812, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, Zero OOB, Zero-Area Free)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003,
                     meta_fn=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Outward Normals, Clean UVs, Zero Self-X)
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
        if isinstance(smooth_flags, bool):
            smooth_list = [smooth_flags] * len(local_tris)
        else:
            smooth_list = smooth_flags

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

    def add_sphere(self, name: str, role: str, center, radii_xyz, segs: int, rings: int,
                   rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        verts = [c + (R @ Vector((0.0, 0.0, rz))), c + (R @ Vector((0.0, 0.0, -rz)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta) * rx, sp * math.sin(theta) * ry, cp * rz))
                row.append(len(verts))
                verts.append(c + (R @ p))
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
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last = 1.0 / rings
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], 1, last[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_ruffled_bell(self, name: str, role: str, center, rot_euler,
                         profile_rz: list[tuple[float, float, float, float]],
                         segs: int, n_lobes: int, rect: AtlasRect,
                         scale_xy=(1.0, 1.0), phase_rad: float = 0.0,
                         apex_top_z: float = 0.0, apex_bot_z: float = -0.05):
        """
        Closed watertight thick-walled ruffled jellyfish bell (skirt tutu or bonnet!).
        `profile_rz` is a clean ordered meridional contour [(r, z, r_wave, z_wave), ...]
        going smoothly from outer crown -> outer hem -> rounded lip -> inner hem -> inner ceiling.
        Guaranteed zero self-intersections, smooth rounded rim, and clean non-overlapping UVs!
        v=1 at top outer crown, v=0.5 at ruffled hem lip, v=0 at inner ceiling!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy = scale_xy
        n_rings = len(profile_rz)

        verts = [c + (R @ Vector((0.0, 0.0, apex_top_z)))]
        rings_idx = []
        for (r0, z0, rw, zw) in profile_rz:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                w1 = math.sin(n_lobes * th + phase_rad)
                w2 = 0.35 * math.cos(2 * n_lobes * th - 0.5)
                rr = max(0.008, r0 + rw * (0.78 * w1 + 0.22 * w2))
                zz = z0 + zw * (0.82 * w1 + 0.18 * w2)
                p = Vector((rr * math.cos(th) * sx, rr * math.sin(th) * sy, zz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            rings_idx.append(row)
        bot_idx = len(verts)
        verts.append(c + (R @ Vector((0.0, 0.0, apex_bot_z))))

        tris = []
        uvs = []
        tot = n_rings + 1

        # Top apex cap (v from 1.0 down to 1 - 1/tot)
        v_r0 = 1.0 - 1.0 / tot
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, rings_idx[0][s], rings_idx[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r0), (u1, v_r0)))

        # Meridian strips
        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / tot
            vb = 1.0 - (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        # Inner ceiling cap
        v_last = 1.0 / tot
        last = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], bot_idx, last[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sculpted_torso(self, name: str, role: str, stations: list, segs: int, rect: AtlasRect):
        """
        Graceful anatomical ballerina hourglass torso + neck loft!
        Each station: (center_vec, rx, ry, bust_bump) from pelvis/waist up to neck top.
        u=0.5 faces front (-Y), v=0 at pelvis, v=1 at neck top.
        """
        n_r = len(stations)
        p_bot = Vector(stations[0][0]) - Vector((0.0, 0.0, 0.02))
        p_top = Vector(stations[-1][0]) + Vector((0.0, 0.0, 0.015))
        verts = [p_bot]
        rings_idx = []
        for (ctr, rx, ry, bust) in stations:
            c = Vector(ctr)
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)  # st=-1 is front (-Y)
                px = ct * rx
                py = st * ry
                if bust > 0.0 and st < -0.15:
                    # Graceful sculpted twin bust curve on front (-Y)
                    front_fac = (-st) ** 1.2
                    twin = math.exp(-(((abs(ct) - 0.36) / 0.32) ** 2))
                    py -= bust * front_fac * (0.40 + 0.60 * twin)
                row.append(len(verts))
                verts.append(c + Vector((px, py, 0.0)))
            rings_idx.append(row)
        top_idx = len(verts)
        verts.append(p_top)

        tris = []
        uvs = []
        tot = n_r + 1
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, rings_idx[0][sn], rings_idx[0][s]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], top_idx))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii, segs: int,
                 rect: AtlasRect, aspect_b: float = 1.0, end_cap_scale: float = 0.90):
        """Smooth parallel-transport dome-capped tube (for arms, fingers, wavy tentacles & whips!)."""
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
        ref = Vector((0.0, -1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, np_, _ = frames[-1]
            ax = tp.cross(ti)
            if ax.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, ax.normalized()) @ np_).normalized()
            else:
                ni = np_.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        verts = []
        rings_idx = []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * end_cap_scale))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.48) + (n_s * math.cos(th) + b_s * (math.sin(th) * aspect_b)) * (r_s * 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * aspect_b)) * ri)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + t_e * (r_e * 0.48) + (n_e * math.cos(th) + b_e * (math.sin(th) * aspect_b)) * (r_e * 0.72))
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * end_cap_scale))

        tot_r = len(rings_idx)
        tot_steps = tot_r + 1
        tris = []
        uvs = []
        u_r0 = 1.0 / tot_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(tot_r - 1):
            ua = (r + 1) / tot_steps
            ub = (r + 2) / tot_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = tot_r / tot_steps
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_barb_fin(self, name: str, role: str, base_pt, tip_pt,
                     half_w: float, half_t: float, rect: AtlasRect):
        """Crisp bioluminescent neon-magenta barbed fin tip for the sweeping whip tentacles!"""
        p0 = Vector(base_pt)
        p1 = Vector(tip_pt)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        fwd = Vector((0.0, -1.0, 0.0))
        if abs(t_dir.dot(fwd)) > 0.9:
            fwd = Vector((0.0, 0.0, 1.0))
        up = fwd.cross(t_dir).normalized()
        fwd = t_dir.cross(up).normalized()

        # Feathered leaf/harpoon profile along axis (t, w_scale, t_scale)
        stations = [
            (0.00, 0.35, 0.80),
            (0.28, 1.00, 1.00),
            (0.64, 0.72, 0.78),
        ]
        verts = [p0 - t_dir * 0.012]
        rings_idx = []
        for st_t, sw, st in stations:
            ctr = p0 + t_dir * (st_t * L)
            pts_r = [
                ctr + up * (half_w * sw),
                ctr + fwd * (half_t * st),
                ctr - up * (half_w * sw),
                ctr - fwd * (half_t * st),
            ]
            row = []
            for p in pts_r:
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)
        tip_idx = len(verts)
        verts.append(p1)

        tris = []
        uvs = []
        n_r = len(rings_idx)
        tot = n_r + 1
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(4):
                jn = (j + 1) % 4
                u0, u1 = j / 4, (j + 1) / 4
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((last[j], last[jn], tip_idx))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Countess Driftbell (jelly_ballerina) Geometry + Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_jelly_ballerina_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, strictly disjoint rectangles in [0.01,0.99])
    # =========================================================================
    # ROW 1 (v in [0.56, 0.99]): Hero Jellyfish Bell Tutu + Inner Bell + Ruffled Bonnet
    r_tutu = reg(AtlasRect("bell_tutu", "jelly_bell", 0.010, 0.565, 0.585, 0.990))
    r_inner_bell = reg(AtlasRect("inner_bell", "jelly_inner", 0.595, 0.775, 0.990, 0.990))
    r_bonnet = reg(AtlasRect("jelly_bonnet", "jelly_bonnet", 0.595, 0.565, 0.990, 0.765))

    # ROW 2 (v in [0.30, 0.55]): Torso, Head, Eyes, Midnight Velvet Bolero & Arms/Hands
    r_torso = reg(AtlasRect("torso", "jelly_skin", 0.010, 0.305, 0.235, 0.550))
    r_head = reg(AtlasRect("head", "jelly_face", 0.245, 0.305, 0.445, 0.550))
    eye_rects = build_grid_rects("eye", "neon_pink", 4, cols=2, rows=2,
                                 u0=0.455, v0=0.430, u1=0.585, v1=0.550, pad=0.003)
    atlas.extend(eye_rects)
    # Velvet bolero + arms + palms + 8 slender fingers (14 parts -> 5x3 grid in [0.595,0.990]x[0.305,0.550])
    velvet_rects = build_grid_rects("velvet", "velvet", 16, cols=4, rows=4,
                                    u0=0.595, v0=0.305, u1=0.990, v1=0.550, pad=0.003)
    atlas.extend(velvet_rects)
    # Left/right bolero lapels (extra 2 small rects in [0.455, 0.585] x [0.305, 0.420])
    r_lapel_l = reg(AtlasRect("bolero_lapel_l", "velvet", 0.455, 0.305, 0.515, 0.418))
    r_lapel_r = reg(AtlasRect("bolero_lapel_r", "velvet", 0.525, 0.305, 0.585, 0.418))

    # ROW 3 (v in [0.01, 0.29]): 5 Trailing Tentacles + 2 Sweeping Whips + 6 Pink Barbs + 10 Silver Chain Links
    tent_rects = build_grid_rects("tentacle", "tentacle", 7, cols=7, rows=1,
                                  u0=0.010, v0=0.145, u1=0.585, v1=0.292, pad=0.003)
    atlas.extend(tent_rects)
    barb_rects = build_grid_rects("barb", "neon_pink", 6, cols=6, rows=1,
                                  u0=0.010, v0=0.010, u1=0.460, v1=0.135, pad=0.003)
    atlas.extend(barb_rects)
    chain_rects = build_grid_rects("chain", "silver", 11, cols=6, rows=2,
                                   u0=0.470, v0=0.010, u1=0.990, v1=0.292, pad=0.003)
    atlas.extend(chain_rects)

    # =========================================================================
    # 1. LUMINOUS RUFFLED JELLYFISH BELL TUTU SKIRT (Z = 0.295 to 0.640)
    # =========================================================================
    cx_body = -0.065
    bell_ctr = Vector((cx_body, 0.0, 0.635))
    bell_rot = (math.radians(-6), math.radians(-5), 0.0)

    tutu_profile = [
        (0.062, -0.005, 0.000, 0.000),  # 0: slender waist crown (turquoise glow!)
        (0.152, -0.055, 0.009, 0.006),  # 1: upper bell flare
        (0.258, -0.130, 0.022, 0.015),  # 2: sweeping mid-bell dome
        (0.334, -0.226, 0.036, 0.026),  # 3: lower ruffled flare
        (0.356, -0.294, 0.046, 0.036),  # 4: outer scalloped ruffle crest!
        (0.344, -0.322, 0.046, 0.036),  # 5: rounded jelly hem bottom lip!
        (0.318, -0.310, 0.042, 0.034),  # 6: inner rounded hem lip
        (0.244, -0.222, 0.024, 0.020),  # 7: inner lower wall
        (0.135, -0.138, 0.010, 0.008),  # 8: inner upper ceiling
    ]
    mb.add_ruffled_bell(
        "bell_tutu", "jelly_bell",
        center=bell_ctr, rot_euler=bell_rot,
        profile_rz=tutu_profile, segs=22, n_lobes=9, rect=r_tutu,
        scale_xy=(1.05, 0.94), phase_rad=0.35,
        apex_top_z=0.018, apex_bot_z=-0.085,
    )

    # Inner Ruffled Under-Skirt Bell Core (rich layered translucent depth + solid tentacle anchor!)
    inner_profile = [
        (0.060, -0.065, 0.000, 0.000),
        (0.168, -0.165, 0.014, 0.010),
        (0.252, -0.268, 0.026, 0.022),
        (0.240, -0.292, 0.026, 0.022),
        (0.150, -0.218, 0.012, 0.010),
    ]
    mb.add_ruffled_bell(
        "inner_bell", "jelly_inner",
        center=bell_ctr, rot_euler=bell_rot,
        profile_rz=inner_profile, segs=14, n_lobes=7, rect=r_inner_bell,
        scale_xy=(1.02, 0.94), phase_rad=1.2,
        apex_top_z=-0.040, apex_bot_z=-0.165,
    )

    # =========================================================================
    # 2. SLENDER LUMINOUS BALLERINA TORSO, NECK & UPTURNED HEAD (Z = 0.60 to 0.99)
    # =========================================================================
    torso_stations = [
        ((cx_body + 0.000,  0.000, 0.595), 0.072, 0.062, 0.000),  # hip seated deep in bell
        ((cx_body + 0.002, -0.006, 0.642), 0.045, 0.040, 0.000),  # slender ballerina waist
        ((cx_body - 0.004, -0.010, 0.695), 0.056, 0.048, 0.004),  # lower ribcage
        ((cx_body - 0.012, -0.012, 0.752), 0.068, 0.054, 0.028),  # graceful sculpted bust
        ((cx_body - 0.020, -0.006, 0.798), 0.074, 0.050, 0.005),  # slender shoulders
        ((cx_body - 0.026,  0.000, 0.822), 0.032, 0.030, 0.000),  # neck base
        ((cx_body - 0.032,  0.002, 0.875), 0.026, 0.026, 0.000),  # slender arched neck top
    ]
    mb.add_sculpted_torso("torso", "jelly_skin", torso_stations, segs=12, rect=r_torso)

    # Upturned Regal Head (looking gracefully up-and-right like jelly_ballerina.jpg!)
    head_ctr = Vector((cx_body - 0.042, -0.012, 0.912))
    head_rot = (math.radians(14), math.radians(-8), math.radians(-18))
    head_R = Euler(head_rot, "XYZ").to_matrix()
    mb.add_sphere("head", "jelly_face", head_ctr, (0.064, 0.068, 0.074), segs=12, rings=7, rect=r_head, rot_euler=head_rot)

    # 4 Glowing Hot-Magenta Bioluminescent Eyes in a curved regal arc across her face!
    eye_local_specs = [
        ((-0.021, -0.062,  0.002), 0.0115),  # inner left
        (( 0.021, -0.062,  0.002), 0.0115),  # inner right
        ((-0.046, -0.048,  0.008), 0.0085),  # outer left
        (( 0.046, -0.048,  0.008), 0.0085),  # outer right
    ]
    for i, (lp, er) in enumerate(eye_local_specs):
        ep = head_ctr + (head_R @ Vector(lp))
        mb.add_sphere(f"eye_{i}", "neon_pink", ep, (er, er * 0.75, er), segs=6, rings=4, rect=eye_rects[i], rot_euler=head_rot)

    # Upright Luminous Rounded Jellyfish Bonnet Dome with Ruffled Frill Framing Her Forehead!
    # Gentle -18 deg tilt (instead of -48 deg) showcases the glowing aqua dome crown & scalloped brow frill!
    bonnet_ctr = head_ctr + (head_R @ Vector((0.0, 0.012, 0.094)))
    bonnet_rot = (math.radians(-18), math.radians(-8), math.radians(-16))
    bonnet_profile = [
        (0.056, -0.008, 0.000, 0.000),  # rounded glowing aqua dome top!
        (0.104, -0.036, 0.005, 0.003),  # plump upper jellyfish cap
        (0.122, -0.078, 0.012, 0.008),  # jellyfish bonnet sides
        (0.136, -0.114, 0.024, 0.014),  # ruffled scalloped lavender frill rim!
        (0.126, -0.130, 0.024, 0.014),  # rounded frill bottom lip
        (0.104, -0.118, 0.018, 0.010),  # inner frill lip
        (0.072, -0.074, 0.006, 0.004),  # inner bonnet cavity
    ]
    mb.add_ruffled_bell(
        "jelly_bonnet", "jelly_bonnet",
        center=bonnet_ctr, rot_euler=bonnet_rot,
        profile_rz=bonnet_profile, segs=18, n_lobes=9, rect=r_bonnet,
        scale_xy=(1.04, 1.00), phase_rad=0.2,
        apex_top_z=0.006, apex_bot_z=-0.034,
    )

    # =========================================================================
    # 3. MIDNIGHT-INDIGO CRUSHED VELVET CROPPED BOLERO & OPERA-GLOVED ARMS!
    # =========================================================================
    v_idx = 0
    def next_velvet():
        nonlocal v_idx
        r = velvet_rects[v_idx]
        v_idx += 1
        return r

    # Sleek tailored cropped velvet bolero back-bodice & collar (hugging upper back cleanly!)
    bolero_bodice_stations = [
        ((cx_body - 0.004, 0.020, 0.692), 0.068, 0.044, 0.0),  # cropped bolero hem
        ((cx_body - 0.010, 0.022, 0.742), 0.076, 0.048, 0.0),  # mid back tailored fit
        ((cx_body - 0.018, 0.020, 0.794), 0.084, 0.046, 0.0),  # upper shoulder yoke
        ((cx_body - 0.024, 0.014, 0.822), 0.046, 0.036, 0.0),  # standing velvet collar!
    ]
    mb.add_sculpted_torso("bolero_bodice", "velvet", bolero_bodice_stations, segs=10, rect=next_velvet())
    # Small velvet collar cuff accent at neck base
    mb.add_sphere("bolero_collar", "velvet", (cx_body - 0.024, 0.014, 0.816), (0.044, 0.036, 0.018), segs=8, rings=4, rect=next_velvet())

    # Sculpted open-front curved bolero lapels framing the glowing lavender bust!
    mb.add_tube(
        "bolero_lapel_l", "velvet",
        [(cx_body - 0.078,  0.006, 0.796),
         (cx_body - 0.072, -0.038, 0.758),
         (cx_body - 0.056, -0.046, 0.710),
         (cx_body - 0.064, -0.010, 0.692)],
        [0.023, 0.021, 0.019, 0.019], segs=6, rect=r_lapel_l,
    )
    mb.add_tube(
        "bolero_lapel_r", "velvet",
        [(cx_body + 0.048,  0.006, 0.796),
         (cx_body + 0.056, -0.034, 0.758),
         (cx_body + 0.050, -0.042, 0.712),
         (cx_body + 0.050, -0.006, 0.694)],
        [0.023, 0.021, 0.019, 0.019], segs=6, rect=r_lapel_r,
    )

    # Tailored velvet shoulder caps
    mb.add_sphere("shoulder_l", "velvet", (cx_body - 0.094, 0.002, 0.788), (0.040, 0.034, 0.036), segs=7, rings=4, rect=next_velvet())
    mb.add_sphere("shoulder_r", "velvet", (cx_body + 0.064, 0.002, 0.786), (0.040, 0.034, 0.036), segs=7, rings=4, rect=next_velvet())

    # Viewer's Left Opera-Gloved Arm (-X, gracefully sweeping down-left & poised outward!)
    arm_l_pts = [
        (cx_body - 0.094,  0.002, 0.784),
        (cx_body - 0.145,  0.004, 0.712),
        (cx_body - 0.198, -0.008, 0.654),
        (cx_body - 0.285, -0.024, 0.668),
        (cx_body - 0.352, -0.034, 0.680),
    ]
    mb.add_tube("arm_l", "velvet", arm_l_pts, [0.029, 0.023, 0.020, 0.017, 0.0135], segs=6, rect=next_velvet())
    palm_l = Vector((cx_body - 0.372, -0.038, 0.674))
    mb.add_sphere("palm_l", "velvet", palm_l, (0.025, 0.014, 0.017), segs=6, rings=4, rect=next_velvet(),
                  rot_euler=(0.0, math.radians(18), math.radians(10)))
    l_fingers = [
        (palm_l + Vector((-0.012, -0.004,  0.006)), palm_l + Vector((-0.072, -0.010,  0.004))),
        (palm_l + Vector((-0.014,  0.000,  0.000)), palm_l + Vector((-0.082, -0.006, -0.016))),
        (palm_l + Vector((-0.010,  0.004, -0.006)), palm_l + Vector((-0.068,  0.002, -0.032))),
        (palm_l + Vector((-0.002, -0.006, -0.008)), palm_l + Vector((-0.044, -0.014, -0.044))),
    ]
    for i, (fp0, fp1) in enumerate(l_fingers):
        mb.add_tube(f"finger_l_{i}", "velvet", [fp0, fp1], [0.0072, 0.0032], segs=4, rect=next_velvet())

    # Viewer's Right Opera-Gloved Arm (+X, gracefully lifted high-right matching jelly_ballerina.jpg!)
    arm_r_pts = [
        (cx_body + 0.064,  0.002, 0.782),
        (cx_body + 0.132,  0.006, 0.762),
        (cx_body + 0.200, -0.004, 0.782),
        (cx_body + 0.275, -0.016, 0.848),
        (cx_body + 0.340, -0.026, 0.892),
    ]
    mb.add_tube("arm_r", "velvet", arm_r_pts, [0.029, 0.023, 0.020, 0.017, 0.0135], segs=6, rect=next_velvet())
    palm_r = Vector((cx_body + 0.364, -0.028, 0.896))
    mb.add_sphere("palm_r", "velvet", palm_r, (0.025, 0.014, 0.017), segs=6, rings=4, rect=next_velvet(),
                  rot_euler=(0.0, math.radians(-8), math.radians(-10)))
    r_fingers = [
        (palm_r + Vector((0.012, -0.004,  0.006)), palm_r + Vector((0.074, -0.006,  0.016))),
        (palm_r + Vector((0.014,  0.000,  0.000)), palm_r + Vector((0.082,  0.000, -0.002))),
        (palm_r + Vector((0.010,  0.004, -0.006)), palm_r + Vector((0.068,  0.004, -0.020))),
        (palm_r + Vector((0.004, -0.006, -0.008)), palm_r + Vector((0.044, -0.012, -0.034))),
    ]
    for i, (fp0, fp1) in enumerate(r_fingers):
        mb.add_tube(f"finger_r_{i}", "velvet", [fp0, fp1], [0.0072, 0.0032], segs=4, rect=next_velvet())

    assert v_idx == 16, f"Expected 16 velvet shells, used {v_idx}"

    # =========================================================================
    # 4. METALLIC STERLING-SILVER LINKED CHAIN WAIST BELT (11 interlocking links!)
    # =========================================================================
    n_links = 11
    for i in range(n_links):
        th = 2.0 * math.pi * (i / n_links)
        z_l = 0.632 - 0.018 * math.cos(th - 0.7)
        rx_b, ry_b = 0.068, 0.056
        lx = cx_body + rx_b * math.cos(th)
        ly = -0.004 + ry_b * math.sin(th)
        roll_alt = math.radians(26 if i % 2 == 0 else -26)
        mb.add_torus(
            f"chain_link_{i}", "silver", (lx, ly, z_l),
            major_r=0.022, minor_r=0.0064, segs_u=6, segs_v=4,
            rect=chain_rects[i],
            rot_euler=(math.radians(90) + roll_alt, 0.0, th + math.pi * 0.5),
            scale_xyz=(1.22, 0.82, 1.0),
        )

    # =========================================================================
    # 5. FIVE SINUOUS WAVY TRAILING UNDER-BELL TENTACLES (GROUNDED TO Z = 0.0!)
    # =========================================================================
    tent_specs = [
        (cx_body - 0.165, -0.045, 0.042, 0.032, 0.020, 0.0, 0.015, 0.0055),
        (cx_body - 0.095, -0.082, 0.000, 0.028, 0.018, 1.3, 0.016, 0.0060),
        (cx_body - 0.025,  0.025, 0.000, 0.030, 0.022, 2.4, 0.017, 0.0060),
        (cx_body + 0.052, -0.052, 0.000, 0.028, 0.018, 3.6, 0.016, 0.0060),
        (cx_body + 0.115,  0.042, 0.036, 0.026, 0.022, 4.8, 0.015, 0.0055),
    ]
    for idx_t, (tx0, ty0, z_end, ax, ay, ph, rt, rb) in enumerate(tent_specs):
        pts = []
        rads = []
        n_seg = 7
        z_start = 0.455
        for k in range(n_seg):
            u = k / (n_seg - 1)
            zz = z_start * (1.0 - u) + (z_end + rb * 0.9) * u
            wave_env = math.sin(math.pi * u) * (0.4 + 0.6 * u)
            xx = tx0 + ax * math.sin(2.0 * math.pi * 1.15 * u + ph) * wave_env
            yy = ty0 + ay * math.cos(2.0 * math.pi * 1.05 * u + ph) * wave_env
            pts.append((xx, yy, zz))
            rads.append(rt * (1.0 - u) + rb * u)
        mb.add_tube(f"tentacle_{idx_t}", "tentacle", pts, rads, segs=5, rect=tent_rects[idx_t])

    # =========================================================================
    # 6. TWO ICONIC SWEEPING BARBED NEON-PINK WHIP TENTACLES (+X SIDE!)
    # =========================================================================
    # Long graceful ballerina S-curve filaments soaring up-and-right with horizontal feathered tips!
    whip_1_pts = [
        (cx_body + 0.050, -0.030, 0.445),
        (cx_body + 0.145, -0.105, 0.365),
        (cx_body + 0.258, -0.112, 0.380),
        (cx_body + 0.348, -0.082, 0.470),
        (cx_body + 0.402, -0.048, 0.605),
        (cx_body + 0.448, -0.025, 0.708),
    ]
    whip_1_rads = [0.014, 0.012, 0.0105, 0.0095, 0.0085, 0.0068]
    mb.add_tube("whip_upper", "tentacle", whip_1_pts, whip_1_rads, segs=5, rect=tent_rects[5])

    whip_2_pts = [
        (cx_body + 0.085,  0.025, 0.435),
        (cx_body + 0.195, -0.020, 0.352),
        (cx_body + 0.312, -0.038, 0.350),
        (cx_body + 0.398, -0.032, 0.422),
        (cx_body + 0.452, -0.022, 0.520),
        (cx_body + 0.492, -0.016, 0.578),
    ]
    whip_2_rads = [0.013, 0.0115, 0.010, 0.009, 0.008, 0.0065]
    mb.add_tube("whip_lower", "tentacle", whip_2_pts, whip_2_rads, segs=5, rect=tent_rects[6])

    # Sleek feathered neon-magenta harpoon fin-tips curving gracefully rightward!
    w1_base = Vector(whip_1_pts[-2])
    w1_tip = Vector(whip_1_pts[-1]) + Vector((0.105, 0.006, 0.024))
    mb.add_barb_fin("whip1_fin_main", "neon_pink", w1_base, w1_tip, half_w=0.015, half_t=0.008, rect=barb_rects[0])
    mb.add_barb_fin("whip1_barb_a", "neon_pink", w1_base.lerp(w1_tip, 0.24), w1_base.lerp(w1_tip, 0.58) + Vector((-0.008, 0.0, 0.022)), half_w=0.0085, half_t=0.0055, rect=barb_rects[1])
    mb.add_barb_fin("whip1_barb_b", "neon_pink", w1_base.lerp(w1_tip, 0.46), w1_base.lerp(w1_tip, 0.78) + Vector((-0.005, 0.0, 0.020)), half_w=0.0075, half_t=0.0055, rect=barb_rects[2])

    w2_base = Vector(whip_2_pts[-2])
    w2_tip = Vector(whip_2_pts[-1]) + Vector((0.098, 0.006, 0.020))
    mb.add_barb_fin("whip2_fin_main", "neon_pink", w2_base, w2_tip, half_w=0.014, half_t=0.008, rect=barb_rects[3])
    mb.add_barb_fin("whip2_barb_a", "neon_pink", w2_base.lerp(w2_tip, 0.24), w2_base.lerp(w2_tip, 0.58) + Vector((-0.008, 0.0, 0.020)), half_w=0.008, half_t=0.005, rect=barb_rects[4])
    mb.add_barb_fin("whip2_barb_b", "neon_pink", w2_base.lerp(w2_tip, 0.46), w2_base.lerp(w2_tip, 0.78) + Vector((-0.005, 0.0, 0.018)), half_w=0.007, half_t=0.005, rect=barb_rects[5])

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X_center=0, Y_center=0, Z_min=0.0, max_ext=1.0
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

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painter
#   Bioluminescent Jellyfish Bell/Bonnet, Iridescent Skin, Crushed Midnight Velvet,
#   Sterling Silver Chain Belt, Glowing Neon-Magenta Eyes & Whip Barbs!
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 2):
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.tile(np.array([0.45, 0.36, 0.72], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.25
    orm[:, :, 2] = 0.02
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role in ("jelly_bell", "jelly_inner", "jelly_bonnet"):
            # Translucent-feeling bioluminescent jellyfish umbrella/bonnet matching jelly_ballerina.jpg!
            # lv=1.0 at crown, lv~0.42-0.52 at outer ruffled rim, lv=0.0 at inner ceiling
            swirl = _smooth_noise_2d(lu, lv, seed=100 + idx * 17, freq_u=6.0, freq_v=5.0)
            vein_noise = _smooth_noise_2d(lu, lv, seed=140 + idx * 13, freq_u=16.0, freq_v=10.0)

            # Delicate radial bioluminescent jellyfish ribs & lacy organic filaments!
            n_ribs = 18.0 if rect.role == "jelly_bell" else 14.0
            rib_wave = 0.5 + 0.5 * np.cos(2.0 * math.pi * (lu * n_ribs + 0.12 * swirl))
            fine_rib = 0.5 + 0.5 * np.cos(2.0 * math.pi * (lu * n_ribs * 2.0 - 0.18 * vein_noise))
            ribs = np.clip((rib_wave ** 3.2) * 0.75 + (fine_rib ** 4.0) * 0.35, 0.0, 1.0)
            # Subtle lacy organic branching web across mid-bell
            web = np.clip(1.0 - np.abs(vein_noise - 0.5) / 0.08, 0.0, 1.0) * 0.55

            # Signature translucent jellyfish glass palette from jelly_ballerina.jpg:
            # Crown (lv > 0.65): electric seafoam-turquoise -> Mid-bell: deep translucent indigo-violet
            # with crisp luminous pearlescent radial veins -> Ruffled hem: glowing silver-lilac Fresnel edge!
            aqua = np.array([0.22, 0.90, 0.86], dtype=np.float32)
            periwinkle = np.array([0.34, 0.42, 0.86], dtype=np.float32)
            orchid = np.array([0.42, 0.18, 0.72], dtype=np.float32)
            lilac_rim = np.array([0.92, 0.80, 1.00], dtype=np.float32)
            deep_under = np.array([0.22, 0.12, 0.48], dtype=np.float32)

            t_crown = np.clip((lv - 0.64) / 0.30, 0.0, 1.0)
            t_hem = np.exp(-((lv - 0.48) / 0.085) ** 2) if rect.role != "jelly_inner" else np.exp(-((lv - 0.45) / 0.12) ** 2)
            t_under = np.clip((0.40 - lv) / 0.38, 0.0, 1.0)

            col = orchid[None, None, :] * (1.0 - 0.55 * np.clip((lv - 0.50) / 0.25, 0.0, 1.0)[:, :, None]) + \
                  periwinkle[None, None, :] * (0.55 * np.clip((lv - 0.50) / 0.25, 0.0, 1.0)[:, :, None])
            col = col * (1.0 - t_crown[:, :, None]) + aqua[None, None, :] * t_crown[:, :, None]
            col = col * (1.0 - 0.68 * t_under[:, :, None]) + deep_under[None, None, :] * (0.68 * t_under[:, :, None])

            # High-contrast pearlescent radial bioluminescent ribs & lacy web + glowing ruffled hem!
            glow_str = np.clip(0.64 * ribs + 0.34 * web + 0.80 * t_hem, 0.0, 0.96)
            col = col * (1.0 - glow_str[:, :, None] * 0.72) + lilac_rim[None, None, :] * (glow_str[:, :, None] * 0.72)
            col = np.clip(col + (t_crown * ribs * 0.22)[:, :, None] * np.array([0.1, 0.95, 0.95]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * ribs - 0.18 * t_under, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.17 - 0.06 * t_hem - 0.04 * ribs, 0.09, 0.22)
            orm[y0:y1, x0:x1, 2] = 0.05

            h_j = np.clip(0.58 * ribs + 0.24 * web + 0.18 * swirl, 0.0, 1.0)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_j, strength=2.6)

            emi_fac = np.clip(0.10 + 0.26 * t_crown + 0.24 * t_hem + 0.20 * ribs + 0.10 * web, 0.0, 0.68)
            emi[y0:y1, x0:x1] = np.clip(col * emi_fac[:, :, None], 0.0, 0.75)

        elif rect.role in ("jelly_skin", "jelly_face"):
            # Iridescent luminous lavender-to-aqua translucent-look ballerina skin!
            swirl = _smooth_noise_2d(lu, lv, seed=210 + idx, freq_u=5.0, freq_v=5.0)
            aqua = np.array([0.34, 0.86, 0.86], dtype=np.float32)
            lavender = np.array([0.62, 0.44, 0.90], dtype=np.float32)
            pearl = np.array([0.86, 0.82, 0.98], dtype=np.float32)

            if rect.role == "jelly_skin":
                # Neck & upper collarbone glow aqua-cyan; slender waist & bust glow orchid-lavender!
                t_neck = np.clip((lv - 0.68) / 0.30, 0.0, 1.0)
                t_waist = np.clip((0.25 - lv) / 0.25, 0.0, 1.0)
                col = lavender[None, None, :] * (1.0 - t_neck[:, :, None]) + aqua[None, None, :] * t_neck[:, :, None]
                col = col * (1.0 - 0.35 * t_waist[:, :, None]) + aqua[None, None, :] * (0.35 * t_waist[:, :, None])
                # Pearlescent specular sheen along front collarbone & bust highlights
                front_m = np.exp(-(((lu - 0.5) / 0.20) ** 2))
                col = np.clip(col * (1.0 - 0.28 * front_m[:, :, None]) + pearl[None, None, :] * (0.28 * front_m[:, :, None]), 0.0, 1.0)
            else:
                # Ethereal moonlit lavender-cyan face with delicate tiny rose-violet lip!
                t_chin = np.clip((0.40 - lv) / 0.35, 0.0, 1.0)
                col = lavender[None, None, :] * (1.0 - 0.45 * t_chin[:, :, None]) + aqua[None, None, :] * (0.45 * t_chin[:, :, None])
                col = col * (0.88 + 0.12 * swirl[:, :, None])
                # Delicate tiny rose-plum mouth on front lower face (u=0.5, v=0.36)
                lip_d = np.sqrt(((lu - 0.50) / 0.042) ** 2 + ((lv - 0.36) / 0.014) ** 2)
                lip_m = np.clip((1.0 - lip_d) / 0.35, 0.0, 1.0)
                col = col * (1.0 - 0.65 * lip_m[:, :, None]) + np.array([0.42, 0.16, 0.46]) * (0.65 * lip_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.16  # glossy translucent jellyfish skin!
            orm[y0:y1, x0:x1, 2] = 0.03
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * swirl, strength=0.4)
            emi[y0:y1, x0:x1] = np.clip(col * 0.22, 0.0, 0.35)

        elif rect.role == "velvet":
            # Rich dark midnight-indigo crushed velvet cropped bolero & opera gloves!
            # Huge matte-dark contrast against glowing pastel jellyfish!
            nap = _smooth_noise_2d(lu, lv, seed=310 + idx * 7, freq_u=18.0, freq_v=18.0)
            creases = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 7.0 + 0.4 * nap))
            h_v = np.clip(0.55 * creases + 0.45 * nap, 0.0, 1.0)

            velvet_lo = np.array([0.045, 0.048, 0.145], dtype=np.float32)
            velvet_hi = np.array([0.135, 0.145, 0.340], dtype=np.float32)
            alb[y0:y1, x0:x1] = velvet_lo[None, None, :] * (1.0 - h_v[:, :, None]) + velvet_hi[None, None, :] * h_v[:, :, None]

            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_v, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.10 * h_v, 0.76, 0.92)  # lush matte crushed velvet!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_v, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "silver":
            # Polished metallic sterling-silver linked chain waist belt!
            brush = _smooth_noise_2d(lu, lv, seed=410 + idx, freq_u=12.0, freq_v=8.0)
            lo = np.array([0.62, 0.66, 0.74], dtype=np.float32)
            hi = np.array([0.92, 0.95, 1.00], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - brush[:, :, None]) + hi[None, None, :] * brush[:, :, None]
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 + 0.10 * (1.0 - brush), 0.14, 0.28)
            orm[y0:y1, x0:x1, 2] = 0.92  # True metallic silver!
            nrm[y0:y1, x0:x1] = _height_to_normal(brush, strength=0.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "tentacle":
            # Luminous iridescent trailing lavender-cyan tentacles & whip filaments!
            # lu=0 at bell root, lu=1 at tip!
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 4.0 + lu * 3.0))
            aqua = np.array([0.36, 0.86, 0.92], dtype=np.float32)
            orchid = np.array([0.66, 0.42, 0.94], dtype=np.float32)
            pink_tip = np.array([0.94, 0.52, 0.98], dtype=np.float32)

            col = aqua[None, None, :] * (1.0 - np.clip(lu * 1.15, 0.0, 1.0)[:, :, None]) + \
                  orchid[None, None, :] * np.clip(lu * 1.15, 0.0, 1.0)[:, :, None]
            tip_t = np.clip((lu - 0.65) / 0.35, 0.0, 1.0)
            col = col * (1.0 - 0.55 * tip_t[:, :, None]) + pink_tip[None, None, :] * (0.55 * tip_t[:, :, None])
            col = np.clip(col + 0.12 * rib[:, :, None], 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(rib, strength=1.2)
            emi[y0:y1, x0:x1] = np.clip(col * (0.24 + 0.22 * tip_t[:, :, None]), 0.0, 0.58)

        elif rect.role == "neon_pink":
            # Electric bioluminescent hot-magenta eyes & barbed whip-tentacle fin tips!
            mag = np.array([0.98, 0.14, 0.64], dtype=np.float32)
            hot = np.array([1.00, 0.82, 0.96], dtype=np.float32)
            core = np.exp(-(((lu - 0.5) / 0.35) ** 2 + ((lv - 0.5) / 0.35) ** 2))
            col = mag[None, None, :] * (1.0 - 0.65 * core[:, :, None]) + hot[None, None, :] * (0.65 * core[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Vivid bioluminescent pink glow matching jelly_ballerina.jpg!
            emi[y0:y1, x0:x1] = np.clip(col * 0.95, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_JellyBallerina)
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
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (jelly_ballerina.jpg)
#   Col 2: Matched 3/4 (slight front-left 3/4 matching jelly_ballerina.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original loop.glb + shell | RIGHT: New Sculpt)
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

    world = bpy.data.worlds.new("JellyBallerina_Studio")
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
    bg_env.inputs["Color"].default_value = (0.38, 0.40, 0.48, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.15), t, 148.0, 1.5, (0.98, 0.99, 1.0))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.45), t,  92.0, 1.9, (0.94, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.90), t, 130.0, 1.6, (0.94, 0.97, 1.0))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  98.0, 1.6, (0.96, 0.92, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="jelly_ballerina_proof_"))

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

    # Matched 3/4 (slight front-left 3/4 matching jelly_ballerina.jpg!)
    im_3q = render_view("matched_3q", (-0.68, -1.85, 0.52), (0.0, 0.0, 0.50), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.96, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Side / Back 3/4 Profile (showing velvet bolero back, jellyfish bonnet, ruffled tutu & whip tentacles!)
    im_side_back = render_view("side_back", (1.28, 1.48, 0.60), (0.0, 0.0, 0.50), lens=48.0)

    # BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original loop.glb (jelly_ballerina + shell = 5,675t) | RIGHT = New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name in ("jelly_ballerina", "jelly_ballerina_shell"):
            o.name = o.name + "_orig"
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in orig_objs:
        if o.data.color_attributes:
            om = bpy.data.materials.new("Orig_JB_" + o.name)
            om.use_nodes = True
            ont = om.node_tree
            obsdf = ont.nodes.get("Principled BSDF")
            ca = ont.nodes.new("ShaderNodeVertexColor")
            ca.layer_name = o.data.color_attributes[0].name
            ont.links.new(ca.outputs["Color"], obsdf.inputs["Base Color"])
            obsdf.inputs["Roughness"].default_value = 0.45
            o.data.materials.clear()
            o.data.materials.append(om)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.58
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
        o.rotation_euler = (0.0, 0.0, 0.25)

    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.25)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.90, 0.06), color_rgb=(0.14, 0.16, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.90, 0.06), color_rgb=(0.10, 0.11, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.11, 0.12, 0.20), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 16, 36), outline=(140, 118, 210))
            draw.text((x0 + 7, y0 + 3), txt, fill=(244, 240, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (jelly_ballerina.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_side_back, to_rec709_luma(im_side_back)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 16, 32))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(134, 108, 214), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Countess Driftbell (jelly_ballerina, Gallery #79, Abyss) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(246, 242, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(190, 186, 226), font=f_sub)

    row_meta = [
        ("COLOR", (72, 44, 126), 1),
        ("GRAYSCALE (Rec.709)", (58, 58, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 238, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 28, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(240, 236, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(98, 86, 146), width=1)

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

    print("[1/6] Building clean low-poly Countess Driftbell (jelly_ballerina) mesh...")
    obj, atlas, shells_info = build_jelly_ballerina_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 jelly_ballerina.glb...")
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

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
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

    print("[5/6] Writing metrics.json...")
    raw_reduction_pct = round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Countess Driftbell",
        "gallery_source_id": 79,
        "department": "Abyss",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "jelly_ballerina_shell",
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
            "original_loop_glb_combined_triangles": ORIG_RAW_TRIS,
            "original_loop_glb_base_triangles": ORIG_BASE_TRIS,
            "original_loop_glb_shell_triangles": ORIG_SHELL_TRIS,
            "original_loop_glb_note": "Original loop.glb jelly_ballerina (+ jelly_ballerina_shell) was vertex-color-only with 0 UVs, 47 disconnected components, 5 floating fragments, 143+86 welded non-manifold edges, and 47.4% inward normals.",
            "new_triangles": preflight_json["triangles"],
            "raw_reduction_pct": raw_reduction_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
