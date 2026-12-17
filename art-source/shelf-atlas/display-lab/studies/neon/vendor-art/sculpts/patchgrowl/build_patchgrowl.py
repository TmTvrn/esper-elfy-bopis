#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Patchgrowl (patchgrowl, Gallery Source #48, Soft Studio)
"A button eye and zippered grin join plaid and polka dots"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for patchgrowl:
  - Target budget: ~2,200-3,800 tris (reduction vs 3,807 raw tris in collectibles.glb!)
  - 1 OPAQUE PBR material (M_Patchgrowl), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact root node name: "patchgrowl"
  - Exact node extras: {"model": "patchgrowl", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches patchgrowl.jpg iconic features & collectibles.glb footprint (~0.956 x 0.620 x 1.000):
      1. Plump huggable rectangular-pillow plush monster body with 360-deg patchwork:
         mustard-gold felt, crimson/black/gold tartan plaid, teal cream-polka-dot belly,
         plum-purple felt with embroidered gold starburst, burnt-orange ribbed corduroy,
         and chunky hand-sewn cream blanket stitches along every seam!
      2. Two perky bi-color (purple + mustard) cat-ears with cream whip-stitch borders
      3. Four stubby grounded patchwork plush legs (mustard/teal-dot FL, plaid FR,
         corduroy/purple BR, purple/mustard BL) with stitched ankle cuffs
      4. Sculpted 3D glossy red 4-hole Bakelite button eye (-X) with crossed cream yarn X-thread
      5. Sculpted 3D dark espresso-brown embroidered X-stitch eye (+X) on the plaid patch
      6. Wide cheeky zippered grin: antique-brass metallic upper/lower zipper tracks,
         deep burgundy felt mouth cavern, 7 chunky cream-felt sawtooth teeth, and a 3D
         metallic brass zipper slider + dangling keyhole pull-tab on the right corner!
      7. Fluffy white cotton batting stuffing puff bursting adorably out of the right-side seam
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/patchgrowl"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/patchgrowl.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "patchgrowl"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Patchgrowl"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 3807
ORIG_DIMS_BLENDER = [0.95578, 0.62012, 1.0]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0035,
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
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

    def add_super_pillow(self, name: str, role: str, center, radii_xyz,
                         segs: int, rings: int, rect: AtlasRect,
                         exp_xy: float = 0.80, exp_z: float = 0.78,
                         rot_euler=(0.0, 0.0, 0.0), bump_amp: float = 0.0,
                         seed: int = 0, smooth: bool = True,
                         belly_sag: float = 0.0, top_dip: float = 0.0):
        """
        Plump super-ellipsoid plush cushion body / paw / puff!
        exp < 1.0 squares off the silhouette into an irresistibly stuffed rectangular pillow!
        u=0.5 faces front (-Y), u=0/1 faces back (+Y), v=1 top (+Z), v=0 bottom (-Z).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        rng = np.random.default_rng(seed)
        phases = rng.uniform(0.0, 2.0 * math.pi, 6)

        def sgn_pow(val: float, e: float) -> float:
            return math.copysign(abs(val) ** e, val)

        def eval_pt(sp: float, cp: float, ct: float, st: float) -> Vector:
            # Super-ellipsoid radial shape
            qx = sgn_pow(sp * ct, exp_xy)
            qy = sgn_pow(sp * st, exp_xy)
            qz = sgn_pow(cp, exp_z)
            # Subtle organic plush stuffing lumpiness
            mod = 1.0
            if bump_amp > 0.0:
                dx, dy, dz = sp * ct, sp * st, cp
                w1 = math.sin(3.2 * dx + phases[0]) * math.cos(3.0 * dy + phases[1])
                w2 = math.sin(3.5 * dz + phases[2]) * math.cos(2.8 * (dx - dy) + phases[3])
                mod = max(0.84, min(1.16, 1.0 + bump_amp * (0.55 * w1 + 0.45 * w2)))
            px = qx * rx * mod
            py = qy * ry * mod
            pz = qz * rz * mod
            # Gentle cat-pillow top dip between ears & plump lower belly sag
            if top_dip != 0.0 and cp > 0.2:
                center_mask = math.exp(-((qx / 0.52) ** 2))
                pz -= top_dip * center_mask * (cp ** 1.6)
            if belly_sag != 0.0 and cp < 0.0:
                pz -= belly_sag * (abs(cp) ** 1.4) * (1.0 - 0.35 * qx * qx)
            return c + (R @ Vector((px, py, pz)))

        verts = [eval_pt(0.0, 1.0, 1.0, 0.0), eval_pt(0.0, -1.0, 1.0, 0.0)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(eval_pt(sp, cp, math.cos(theta), math.sin(theta)))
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
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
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

    def add_plush_ear(self, name: str, role: str, base_center, tip_pos,
                      base_rx: float, base_ry: float, segs: int, rect: AtlasRect):
        """
        Plump stuffed triangular plush cat-ear with soft rounded tip and pillowy profile!
        u=0.5 faces front (-Y), u=0/1 faces back (+Y); v=0 at base, v=1 at tip.
        """
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        # Local frame: forward_dir ~ -Y, right_dir ~ +X
        fwd_hint = Vector((0.0, -1.0, 0.0))
        right = fwd_hint.cross(t_dir).normalized()
        fwd = t_dir.cross(right).normalized()  # points roughly -Y (front)

        # Stations: (t, sx, sy) with softly rounded stuffed cat-ear tip
        stations = [
            (0.00, 0.92, 0.88),
            (0.24, 1.00, 0.95),
            (0.56, 0.70, 0.72),
            (0.84, 0.34, 0.42),
            (0.96, 0.14, 0.22),
        ]
        verts = [p0 - t_dir * 0.025]
        rings_idx = []
        for st_t, sx, sy in stations:
            ctr = p0 + t_dir * (st_t * L)
            row = []
            for j in range(segs):
                # j=0 -> back (-fwd), j=segs/2 -> front (+fwd)
                th = 2.0 * math.pi * (j / segs)
                cf = -math.cos(th)  # -1 back, +1 front
                sr = math.sin(th)   # -1 left, +1 right
                pt = ctr + right * (sr * base_rx * sx) + fwd * (cf * base_ry * sy)
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)
        tip_idx = len(verts)
        verts.append(p1)

        tris = []
        uvs = []
        n_r = len(rings_idx)
        tot = n_r + 1
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))

        for r in range(n_r - 1):
            va = (r + 1) / tot
            vb = (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], tip_idx))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_plush_leg(self, name: str, role: str, top_center, foot_center,
                      top_r: float, foot_r: float, segs: int, rect: AtlasRect):
        """
        Plump stubby cylindrical-rounded plush leg sitting flat-grounded at foot_center.z = 0.0!
        Soft beveled plush paw rim guarantees smooth outward normals (min_dot_corner > 0.70)!
        v=0 at bottom sole, v=1 at top hip; u=0.5 faces front (-Y).
        """
        p_top = Vector(top_center)
        p_bot = Vector(foot_center)
        z_bot = p_bot.z
        h = p_top.z - z_bot
        assert h > 0.02

        # Stations from bottom sole up to embedded hip top: (z_frac, r_scale, xy_lerp)
        stations = [
            (0.000, 0.64, 0.00),  # flat grounded sole rim
            (0.065, 0.94, 0.05),  # plush lower paw curve
            (0.220, 1.04, 0.22),  # plump ankle cuff
            (0.560, 1.00, 0.56),  # mid stubby leg
            (0.880, 0.96, 0.88),  # upper thigh joining body
            (1.000, 0.72, 1.00),  # embedded hip crown
        ]
        verts = [Vector((p_bot.x, p_bot.y, z_bot))]  # 0 = bottom sole center (exact Z_min!)
        rings_idx = []
        for zf, rs, lf in stations:
            c_xy = p_bot.lerp(p_top, lf)
            r_cur = (foot_r * (1.0 - lf) + top_r * lf) * rs
            zc = z_bot + zf * h
            row = []
            for j in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (j / segs)
                pt = Vector((c_xy.x + math.cos(theta) * r_cur, c_xy.y + math.sin(theta) * r_cur, zc))
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)
        top_idx = len(verts)
        verts.append(Vector((p_top.x, p_top.y, p_top.z + 0.015)))

        tris = []
        uvs = []
        n_r = len(rings_idx)
        tot = n_r + 1

        # Bottom sole fan
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))

        # Leg wall bands
        for r in range(n_r - 1):
            va = (r + 1) / tot
            vb = (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Top hip cap
        last = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last[j], last[jn], top_idx))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
                  trapezoid_taper: float = 0.0):
        """Smooth closed torus (for glossy button rim & metallic keyhole zipper pull-tab!)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts = []
        grid = []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            # Optional trapezoid flare for classic zipper pull-tab (wider at bottom st < 0!)
            w_mod = 1.0 - trapezoid_taper * st if trapezoid_taper != 0.0 else 1.0
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx * w_mod, rr * st * sy, minor_r * sp * sz))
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

    def add_tube(self, name: str, role: str, points: list, radii, segs: int,
                 rect: AtlasRect, aspect_b: float = 1.0):
        """
        Smooth parallel-transport dome-capped tube (for yarn X-stitches, button thread,
        and curved metallic zipper tooth tracks!).
        u runs along length [0,1], v wraps around cross-section [0,1].
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]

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
        ref = Vector((0.0, -1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((0.0, 0.0, 1.0))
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
        verts.append(pts[0] - t_s * (r_s * 0.90))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.50) + (n_s * math.cos(th) + b_s * (math.sin(th) * aspect_b)) * (r_s * 0.72))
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
            verts.append(pts[-1] + t_e * (r_e * 0.50) + (n_e * math.cos(th) + b_e * (math.sin(th) * aspect_b)) * (r_e * 0.72))
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.90))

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

    def add_felt_tooth(self, name: str, role: str, base_center, tip_pos,
                       half_w: float, half_t: float, rect: AtlasRect):
        """
        Chunky plush cream-felt triangular sawtooth tooth (flat-shaded crisp soft wedge!).
        Guaranteed positive volume, zero opposing normals, zero self-intersections.
        """
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        fwd = Vector((0.0, -1.0, 0.0))
        right = t_dir.cross(fwd).normalized()
        fwd = right.cross(t_dir).normalized()

        # 4-sided diamond-rectangular cross-section tapering from base -> mid -> crisp felt tip
        stations = [
            (0.00, 1.00, 1.00),
            (0.52, 0.58, 0.85),
            (0.88, 0.16, 0.50),
        ]
        verts = [p0 - t_dir * 0.015]
        rings_idx = []
        for st_t, sw, st in stations:
            ctr = p0 + t_dir * (st_t * L)
            pts_r = [
                ctr + right * (half_w * sw),
                ctr + fwd * (half_t * st),
                ctr - right * (half_w * sw),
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

    def add_beveled_box(self, name: str, role: str, center, half_dims,
                        rot_euler, rect: AtlasRect):
        """Crisp flat-shaded beveled metallic zipper slider block (clean 6-face UV net)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = half_dims
        # Slight chamfered taper toward bottom like a real metal zipper slider!
        corners = [
            (-hx * 1.05, -hy * 0.95, +hz),
            (+hx * 1.05, -hy * 0.95, +hz),
            (+hx * 1.05, +hy * 0.95, +hz),
            (-hx * 1.05, +hy * 0.95, +hz),
            (-hx * 0.88, -hy * 0.95, -hz),
            (+hx * 0.88, -hy * 0.95, -hz),
            (+hx * 0.88, +hy * 0.95, -hz),
            (-hx * 0.88, +hy * 0.95, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (0, 4, 5, 1),  # front (-Y)
            (2, 6, 7, 3),  # back (+Y)
            (1, 5, 6, 2),  # right (+X)
            (3, 7, 4, 0),  # left (-X)
            (3, 0, 1, 2),  # top (+Z)
            (4, 7, 6, 5),  # bot (-Z)
        ]
        tris = []
        uvs = []
        for fi, (a, b, cc, d) in enumerate(quads):
            col = fi % 3
            row = fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Patchgrowl Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_patchgrowl_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, strictly disjoint rectangles in [0.01,0.99])
    # =========================================================================
    # HERO PATCHWORK BODY gets a massive 670 x 520 px canvas for ultra-crisp plaid, polka dots, corduroy & stitches!
    r_body = reg(AtlasRect("plush_body", "patchwork_body", 0.010, 0.460, 0.680, 0.990))

    # Right column top (u in [0.695, 0.990], v in [0.460, 0.990]): 2 Ears + 4 Legs (2x3)
    r_ear_l = reg(AtlasRect("ear_l", "ear", 0.695, 0.820, 0.838, 0.990, {"side": "L"}))
    r_ear_r = reg(AtlasRect("ear_r", "ear", 0.848, 0.820, 0.990, 0.990, {"side": "R"}))
    r_leg_fl = reg(AtlasRect("leg_fl", "leg_fl", 0.695, 0.640, 0.838, 0.808))
    r_leg_fr = reg(AtlasRect("leg_fr", "leg_fr", 0.848, 0.640, 0.990, 0.808))
    r_leg_bl = reg(AtlasRect("leg_bl", "leg_bl", 0.695, 0.460, 0.838, 0.628))
    r_leg_br = reg(AtlasRect("leg_br", "leg_br", 0.848, 0.460, 0.990, 0.628))

    # Bottom half (v in [0.010, 0.445]):
    # Glossy Red Button Eye (rim + dish + 2 cream yarn threads)
    r_btn_rim = reg(AtlasRect("button_rim", "button_red", 0.010, 0.240, 0.200, 0.445))
    r_btn_dish = reg(AtlasRect("button_dish", "button_dish", 0.210, 0.240, 0.390, 0.445))
    r_btn_th1 = reg(AtlasRect("button_thread_1", "yarn_cream", 0.010, 0.130, 0.120, 0.228))
    r_btn_th2 = reg(AtlasRect("button_thread_2", "yarn_cream", 0.130, 0.130, 0.240, 0.228))

    # Embroidered Dark Brown X-Eye (2 yarn bars)
    r_xeye_1 = reg(AtlasRect("xeye_1", "yarn_dark", 0.010, 0.010, 0.120, 0.118))
    r_xeye_2 = reg(AtlasRect("xeye_2", "yarn_dark", 0.130, 0.010, 0.240, 0.118))

    # Metallic Brass Zipper Assembly (upper rail, lower rail, slider box, collar, dangling pull tab)
    r_zip_top = reg(AtlasRect("zip_rail_top", "zipper_teeth", 0.402, 0.345, 0.720, 0.445))
    r_zip_bot = reg(AtlasRect("zip_rail_bot", "zipper_teeth", 0.402, 0.235, 0.720, 0.335))
    r_zip_sld = reg(AtlasRect("zip_slider", "zipper_brass", 0.252, 0.125, 0.390, 0.228))
    r_zip_col = reg(AtlasRect("zip_collar", "zipper_brass", 0.252, 0.010, 0.390, 0.115))
    r_zip_tab = reg(AtlasRect("zip_pull_tab", "zipper_brass", 0.402, 0.120, 0.560, 0.225))

    # Deep Burgundy Mouth Cavern + 7 Chunky Cream-Felt Sawtooth Teeth
    r_maw_bg = reg(AtlasRect("mouth_cavern", "mouth_felt", 0.402, 0.010, 0.560, 0.110))
    tooth_rects = build_grid_rects("felt_tooth", "felt_tooth", 7, cols=4, rows=2,
                                   u0=0.570, v0=0.010, u1=0.785, v1=0.225, pad=0.003)
    atlas.extend(tooth_rects)

    # Fluffy White Cotton Batting Stuffing Puffs (6 puffs bursting out of right seam!)
    puff_rects = build_grid_rects("cotton_puff", "cotton", 6, cols=2, rows=3,
                                  u0=0.795, v0=0.010, u1=0.990, v1=0.445, pad=0.004)
    atlas.extend(puff_rects)

    # =========================================================================
    # 1. PLUMP HUGGABLE PILLOW PLUSH BODY (W ~ 0.86, D ~ 0.58, Z in [0.19, 0.82])
    # =========================================================================
    body_ctr = Vector((0.0, 0.0, 0.515))
    body_rad = (0.425, 0.295, 0.305)
    mb.add_super_pillow(
        "plush_body", "patchwork_body",
        center=body_ctr, radii_xyz=body_rad,
        segs=26, rings=14, rect=r_body,
        exp_xy=0.78, exp_z=0.76,
        bump_amp=0.018, seed=48, smooth=True,
        belly_sag=0.025, top_dip=0.032,
    )

    # Helper to project a front-face point cleanly onto the plump super-pillow surface
    def body_front_y(x: float, z: float) -> float:
        nx = max(-0.98, min(0.98, (x - body_ctr.x) / body_rad[0]))
        nz = max(-0.98, min(0.98, (z - body_ctr.z) / body_rad[2]))
        rem_z = max(0.02, 1.0 - abs(nz) ** (2.0 / 0.76))
        rem_xy = max(0.02, rem_z - abs(nx) ** (2.0 / 0.78))
        ny = -(rem_xy ** (0.78 / 2.0))
        return body_ctr.y + ny * body_rad[1]

    # =========================================================================
    # 2. TWO PERKY BI-COLOR CAT-EARS (peaking at Z = 1.00!)
    # =========================================================================
    mb.add_plush_ear(
        "ear_l", "ear",
        base_center=(-0.275, 0.010, 0.695),
        tip_pos=(-0.365, 0.010, 1.000),
        base_rx=0.156, base_ry=0.114, segs=10, rect=r_ear_l,
    )
    mb.add_plush_ear(
        "ear_r", "ear",
        base_center=(0.275, 0.010, 0.695),
        tip_pos=(0.382, 0.010, 0.992),
        base_rx=0.156, base_ry=0.114, segs=10, rect=r_ear_r,
    )

    # =========================================================================
    # 3. FOUR PLUMP STUBBY GROUNDED PATCHWORK LEGS (Z_min = 0.00!)
    # =========================================================================
    mb.add_plush_leg("leg_fl", "leg_fl", (-0.275, -0.130, 0.300), (-0.310, -0.155, 0.000), 0.112, 0.104, segs=10, rect=r_leg_fl)
    mb.add_plush_leg("leg_fr", "leg_fr", ( 0.195, -0.145, 0.300), ( 0.215, -0.170, 0.000), 0.114, 0.106, segs=10, rect=r_leg_fr)
    mb.add_plush_leg("leg_bl", "leg_bl", (-0.235,  0.145, 0.300), (-0.255,  0.165, 0.000), 0.108, 0.100, segs=10, rect=r_leg_bl)
    mb.add_plush_leg("leg_br", "leg_br", ( 0.275,  0.130, 0.300), ( 0.315,  0.150, 0.000), 0.110, 0.102, segs=10, rect=r_leg_br)

    # =========================================================================
    # 4. GLOSSY RED 4-HOLE BUTTON EYE (-X) + CROSSED CREAM YARN X-THREAD
    # =========================================================================
    btn_x, btn_z = -0.175, 0.618
    btn_y = body_front_y(btn_x, btn_z) - 0.014
    btn_ctr = Vector((btn_x, btn_y, btn_z))
    btn_rot = (math.radians(84), math.radians(-5), math.radians(-8))
    btn_R = Euler(btn_rot, "XYZ").to_matrix()

    mb.add_torus(
        "button_rim", "button_red", btn_ctr,
        major_r=0.092, minor_r=0.025, segs_u=16, segs_v=7,
        rect=r_btn_rim, rot_euler=btn_rot, scale_xyz=(1.0, 1.0, 0.85),
    )
    mb.add_super_pillow(
        "button_dish", "button_dish",
        center=btn_ctr + (btn_R @ Vector((0.0, 0.0, -0.004))),
        radii_xyz=(0.090, 0.090, 0.019), segs=14, rings=6, rect=r_btn_dish,
        exp_xy=1.0, exp_z=0.70, rot_euler=btn_rot, smooth=True,
    )
    th_d = 0.038
    th_z = 0.018
    p_tl = btn_ctr + (btn_R @ Vector((-th_d,  th_d, th_z)))
    p_br = btn_ctr + (btn_R @ Vector(( th_d, -th_d, th_z)))
    p_tr = btn_ctr + (btn_R @ Vector(( th_d,  th_d, th_z)))
    p_bl = btn_ctr + (btn_R @ Vector((-th_d, -th_d, th_z)))
    p_mid1 = btn_ctr + (btn_R @ Vector((0.0, 0.0, th_z + 0.008)))
    p_mid2 = btn_ctr + (btn_R @ Vector((0.0, 0.0, th_z + 0.016)))
    mb.add_tube("button_thread_1", "yarn_cream", [p_tl, p_mid1, p_br], 0.012, segs=6, rect=r_btn_th1)
    mb.add_tube("button_thread_2", "yarn_cream", [p_tr, p_mid2, p_bl], 0.012, segs=6, rect=r_btn_th2)

    # =========================================================================
    # 5. EMBROIDERED DARK ESPRESSO X-STITCH EYE (+X, SEATED SOLIDLY INTO PLAID!)
    # =========================================================================
    xe_x, xe_z = 0.125, 0.605
    xe_y = body_front_y(xe_x, xe_z) + 0.008  # anchored solidly inside plaid body so yarn plunges into fabric!
    xe_ctr = Vector((xe_x, xe_y, xe_z))
    xe_rot = (math.radians(84), math.radians(5), math.radians(10))
    xe_R = Euler(xe_rot, "XYZ").to_matrix()
    xd = 0.052
    mb.add_tube(
        "xeye_bar_1", "yarn_dark",
        [xe_ctr + (xe_R @ Vector((-xd,  xd * 0.85, -0.012))),
         xe_ctr + (xe_R @ Vector((0.0,  0.0,        0.018))),
         xe_ctr + (xe_R @ Vector(( xd, -xd * 0.85, -0.012)))],
        0.0155, segs=6, rect=r_xeye_1,
    )
    mb.add_tube(
        "xeye_bar_2", "yarn_dark",
        [xe_ctr + (xe_R @ Vector(( xd,  xd * 0.85, -0.012))),
         xe_ctr + (xe_R @ Vector((0.0,  0.0,        0.026))),
         xe_ctr + (xe_R @ Vector((-xd, -xd * 0.85, -0.012)))],
        0.0155, segs=6, rect=r_xeye_2,
    )

    # =========================================================================
    # 6. WIDE CHEEKY METALLIC ZIPPERED GRIN + BURGUNDY CAVERN + 7 FELT TEETH!
    # =========================================================================
    # Mouth spans X from -0.355 (left corner) to +0.205 (right zipper-slider corner!)
    x_ml, x_mr = -0.355, 0.205
    z_mouth_mid = 0.448

    def mouth_top_pt(t: float, y_out: float = 0.024) -> Vector:
        x = x_ml + (x_mr - x_ml) * t
        arch = math.sin(math.pi * t)
        z = z_mouth_mid + 0.010 * (t - 0.5) + 0.052 * (arch ** 0.80)
        y = body_front_y(x, z) - y_out
        return Vector((x, y, z))

    def mouth_bot_pt(t: float, y_out: float = 0.024) -> Vector:
        x = x_ml + (x_mr - x_ml) * t
        arch = math.sin(math.pi * t)
        z = z_mouth_mid + 0.010 * (t - 0.5) - 0.104 * (arch ** 0.82)
        y = body_front_y(x, z) - y_out
        return Vector((x, y, z))

    # Deep burgundy felt mouth interior pad cleanly recessed BEHIND the cream felt teeth!
    # Center at body_front_y + 0.068 with ry = 0.075 -> front face sits gently at body_front_y - 0.007!
    maw_x = 0.5 * (x_ml + x_mr)
    maw_z = z_mouth_mid - 0.026
    maw_y = body_front_y(maw_x, maw_z) + 0.068
    mb.add_super_pillow(
        "mouth_cavern", "mouth_felt",
        center=(maw_x, maw_y, maw_z),
        radii_xyz=(0.275, 0.075, 0.080),
        segs=14, rings=7, rect=r_maw_bg,
        exp_xy=0.86, exp_z=0.90,
        rot_euler=(0.0, 0.0, math.radians(-5)),
        smooth=True,
    )

    # 7 Chunky Cream-Felt Sawtooth Teeth gleaming cleanly IN FRONT of the burgundy mouth cavern!
    upper_ts = [0.18, 0.39, 0.61, 0.82]
    for i, t in enumerate(upper_ts):
        pt_top = mouth_top_pt(t, y_out=0.017)
        tooth_len = 0.074 + 0.014 * math.sin(math.pi * t)
        pt_tip = Vector((pt_top.x, pt_top.y - 0.003, pt_top.z - tooth_len))
        mb.add_felt_tooth(
            f"tooth_up_{i}", "felt_tooth",
            base_center=pt_top + Vector((0.0, 0.008, 0.012)),
            tip_pos=pt_tip,
            half_w=0.048, half_t=0.014, rect=tooth_rects[i],
        )

    lower_ts = [0.28, 0.50, 0.72]
    for i, t in enumerate(lower_ts):
        pt_bot = mouth_bot_pt(t, y_out=0.017)
        tooth_len = 0.074 + 0.014 * math.sin(math.pi * t)
        pt_tip = Vector((pt_bot.x, pt_bot.y - 0.003, pt_bot.z + tooth_len))
        mb.add_felt_tooth(
            f"tooth_lo_{i}", "felt_tooth",
            base_center=pt_bot + Vector((0.0, 0.008, -0.012)),
            tip_pos=pt_tip,
            half_w=0.048, half_t=0.014, rect=tooth_rects[4 + i],
        )

    # Curved Metallic Antique-Brass Zipper Teeth Rails framing the mouth opening!
    n_rail = 13
    top_rail_pts = [mouth_top_pt(i / (n_rail - 1), y_out=0.025) for i in range(n_rail)]
    bot_rail_pts = [mouth_bot_pt(i / (n_rail - 1), y_out=0.025) for i in range(n_rail)]
    mb.add_tube("zip_rail_top", "zipper_teeth", top_rail_pts, 0.019, segs=6, rect=r_zip_top, aspect_b=0.82)
    mb.add_tube("zip_rail_bot", "zipper_teeth", bot_rail_pts, 0.019, segs=6, rect=r_zip_bot, aspect_b=0.82)

    # 3D Metallic Antique-Brass Zipper Slider Box + Collar + Dangling Keyhole Pull-Tab!
    sld_pos = mouth_top_pt(1.0, y_out=0.032) + Vector((0.010, -0.006, -0.004))
    sld_rot = (math.radians(6), math.radians(-10), math.radians(24))
    sld_R = Euler(sld_rot, "XYZ").to_matrix()
    mb.add_beveled_box(
        "zip_slider", "zipper_brass",
        center=sld_pos, half_dims=(0.038, 0.025, 0.044),
        rot_euler=sld_rot, rect=r_zip_sld,
    )
    col_pos = sld_pos + (sld_R @ Vector((0.0, -0.022, -0.028)))
    mb.add_torus(
        "zip_collar", "zipper_brass", col_pos,
        major_r=0.018, minor_r=0.009, segs_u=10, segs_v=5,
        rect=r_zip_col, rot_euler=(math.radians(82), math.radians(0), math.radians(24)),
    )
    tab_pos = sld_pos + (sld_R @ Vector((0.006, -0.024, -0.088)))
    mb.add_torus(
        "zip_pull_tab", "zipper_brass", tab_pos,
        major_r=0.040, minor_r=0.0145, segs_u=14, segs_v=6,
        rect=r_zip_tab,
        rot_euler=(math.radians(84), math.radians(-8), math.radians(22)),
        scale_xyz=(0.94, 1.38, 0.65),
        trapezoid_taper=0.22,
    )

    # =========================================================================
    # 7. FLUFFY WHITE COTTON BATTING STUFFING PUFF BURSTING OUT RIGHT SEAM (+X)
    # =========================================================================
    # Placed at right-flank seam between orange corduroy & plum felt (matches patchgrowl.jpg!)
    puff_specs = [
        ((0.405,  0.005, 0.565), (0.068, 0.064, 0.064), 701),
        ((0.455,  0.010, 0.592), (0.056, 0.052, 0.052), 702),
        ((0.468, -0.028, 0.540), (0.052, 0.048, 0.050), 703),
        ((0.448,  0.042, 0.532), (0.052, 0.050, 0.048), 704),
        ((0.422, -0.022, 0.505), (0.050, 0.048, 0.048), 705),
        ((0.432,  0.022, 0.618), (0.046, 0.044, 0.044), 706),
    ]
    for i, (ctr, rads, sd) in enumerate(puff_specs):
        mb.add_super_pillow(
            f"cotton_puff_{i}", "cotton", center=ctr, radii_xyz=rads,
            segs=8, rings=5, rect=puff_rects[i],
            exp_xy=0.96, exp_z=0.96, bump_amp=0.11, seed=sd, smooth=True,
        )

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
#   Plaid, Polka Dots, Mustard Felt, Purple Felt, Ribbed Orange Corduroy,
#   Hand-Sewn Cream Blanket Stitches, Glossy Red Button, Metallic Brass Zipper!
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


# Reusable tactile fabric shaders (returning RGB [0..1] and height [0..1])
def _tex_felt(u, v, base_rgb, dark_rgb, seed=10):
    fuzz1 = _smooth_noise_2d(u, v, seed=seed, freq_u=22.0, freq_v=22.0)
    fuzz2 = _smooth_noise_2d(u, v, seed=seed + 7, freq_u=54.0, freq_v=54.0)
    h = np.clip(0.55 * fuzz1 + 0.45 * fuzz2, 0.0, 1.0)
    b = np.array(base_rgb, dtype=np.float32)
    d = np.array(dark_rgb, dtype=np.float32)
    col = d[None, None, :] * (1.0 - h[:, :, None]) + b[None, None, :] * h[:, :, None]
    return col, h


def _tex_plaid(pu, pv, seed=30):
    """Rich crimson-red, charcoal-black, and warm-gold tartan plaid matching patchgrowl.jpg!"""
    # Rotate slightly (~14 deg) for cozy handmade bias-cut tartan plaid look
    ca, sa = math.cos(0.22), math.sin(0.22)
    x = (pu * ca - pv * sa) * 5.2
    y = (pu * sa + pv * ca) * 5.2
    fx = x - np.floor(x)
    fy = y - np.floor(y)

    # Diagonal twill weave micro-texture
    twill = 0.5 + 0.5 * np.sin(2.0 * math.pi * (x * 14.0 + y * 14.0))
    fuzz = _smooth_noise_2d(pu, pv, seed=seed, freq_u=28.0, freq_v=28.0)

    # Classic tartan band structure along both warp (fx) and weft (fy)
    dark_x = ((fx > 0.10) & (fx < 0.34)).astype(np.float32)
    dark_y = ((fy > 0.10) & (fy < 0.34)).astype(np.float32)
    thin_dark_x = ((fx > 0.62) & (fx < 0.70)).astype(np.float32)
    thin_dark_y = ((fy > 0.62) & (fy < 0.70)).astype(np.float32)
    gold_x = ((fx > 0.20) & (fx < 0.24)).astype(np.float32)
    gold_y = ((fy > 0.20) & (fy < 0.24)).astype(np.float32)
    bright_x = ((fx > 0.44) & (fx < 0.54)).astype(np.float32)
    bright_y = ((fy > 0.44) & (fy < 0.54)).astype(np.float32)

    crimson = np.array([0.74, 0.11, 0.15], dtype=np.float32)
    bright_red = np.array([0.92, 0.22, 0.22], dtype=np.float32)
    charcoal = np.array([0.11, 0.08, 0.11], dtype=np.float32)
    gold = np.array([0.90, 0.72, 0.30], dtype=np.float32)

    col = np.broadcast_to(crimson, (*pu.shape, 3)).copy()
    # Bright red tartan stripe
    br_m = np.clip(0.55 * bright_x + 0.55 * bright_y, 0.0, 1.0)
    col = col * (1.0 - br_m[:, :, None]) + bright_red[None, None, :] * br_m[:, :, None]
    # Dark charcoal tartan intersecting bands (darker where warp & weft cross!)
    dk_m = np.clip(0.55 * (dark_x + dark_y) + 0.38 * (thin_dark_x + thin_dark_y), 0.0, 0.94)
    col = col * (1.0 - dk_m[:, :, None]) + charcoal[None, None, :] * dk_m[:, :, None]
    # Crisp gold accent overcheck pinstripe
    gd_m = np.clip(0.75 * gold_x + 0.75 * gold_y, 0.0, 0.90)
    col = col * (1.0 - gd_m[:, :, None]) + gold[None, None, :] * gd_m[:, :, None]

    # Tactile woven wool feel
    col = np.clip(col * (0.86 + 0.18 * fuzz[:, :, None] + 0.06 * twill[:, :, None]), 0.0, 1.0)
    h = np.clip(0.45 * twill + 0.55 * fuzz, 0.0, 1.0)
    return col, h


def _tex_polka_teal(pu, pv, freq=4.6, dot_r=0.22, seed=50):
    """Deep turquoise-teal felt with crisp warm-cream polka dots matching patchgrowl.jpg!"""
    col, h = _tex_felt(pu, pv, (0.20, 0.53, 0.52), (0.11, 0.34, 0.35), seed=seed)
    # Staggered hexagonal polka dot lattice
    gx = pu * freq
    gy = pv * freq
    row_i = np.floor(gy)
    gx_s = gx + 0.5 * (row_i % 2.0)
    fx = gx_s - np.floor(gx_s) - 0.5
    fy = gy - np.floor(gy) - 0.5
    dist = np.sqrt(fx * fx + fy * fy)
    dot_m = np.clip((dot_r - dist) / 0.045, 0.0, 1.0)
    cream_dot = np.array([0.92, 0.85, 0.66], dtype=np.float32)
    col = col * (1.0 - dot_m[:, :, None]) + cream_dot[None, None, :] * (0.90 + 0.10 * h[:, :, None]) * dot_m[:, :, None]
    return np.clip(col, 0.0, 1.0), h


def _tex_corduroy(pu, pv, freq=38.0, seed=70):
    """Warm burnt-orange ribbed vertical corduroy with tactile raised wales!"""
    wale = 0.5 + 0.5 * np.cos(2.0 * math.pi * pu * freq)
    wale_ridge = wale ** 0.75
    fuzz = _smooth_noise_2d(pu, pv, seed=seed, freq_u=26.0, freq_v=36.0)
    c_val = np.array([0.46, 0.18, 0.04], dtype=np.float32)
    c_top = np.array([0.88, 0.45, 0.11], dtype=np.float32)
    col = c_val[None, None, :] * (1.0 - wale_ridge[:, :, None]) + c_top[None, None, :] * wale_ridge[:, :, None]
    col = np.clip(col * (0.88 + 0.18 * fuzz[:, :, None]), 0.0, 1.0)
    h = np.clip(0.75 * wale_ridge + 0.25 * fuzz, 0.0, 1.0)
    return col, h


def _apply_blanket_stitches(col, h, ao, signed_dist, arc_coord, stitch_freq=18.0,
                            stitch_half_len=0.030, stitch_half_w=0.22):
    """
    Paint chunky hand-sewn cream yarn whip-stitches crossing perpendicularly over a seam
    (signed_dist == 0), plus a recessed dark fabric seam groove right along the boundary!
    """
    # Recessed fabric seam groove
    seam_groove = np.exp(-((signed_dist / 0.012) ** 2))
    col = col * (1.0 - 0.34 * seam_groove[:, :, None])
    ao = np.clip(ao - 0.24 * seam_groove, 0.45, 1.0)
    h = np.clip(h - 0.30 * seam_groove, 0.0, 1.0)

    # Periodic stitch bars crossing perpendicular to seam
    phase = (arc_coord * stitch_freq) % 1.0 - 0.5  # [-0.5, 0.5]
    # Rounded pill shape: |signed_dist| <= stitch_half_len, |phase| <= stitch_half_w
    dx = np.maximum(0.0, np.abs(signed_dist) - stitch_half_len * 0.65) / (stitch_half_len * 0.35 + 1e-6)
    dy = np.maximum(0.0, np.abs(phase) - stitch_half_w * 0.45) / (stitch_half_w * 0.55 + 1e-6)
    r = np.sqrt(dx * dx + dy * dy)
    stitch_m = np.clip((1.0 - r) / 0.25, 0.0, 1.0)
    # Soft drop shadow halo right around each yarn stitch
    shadow_m = np.clip((1.35 - r) / 0.45, 0.0, 1.0) * (1.0 - stitch_m)

    cream_yarn = np.array([0.95, 0.89, 0.72], dtype=np.float32)
    yarn_shade = 0.86 + 0.14 * np.clip(1.0 - r, 0.0, 1.0)
    col = col * (1.0 - 0.35 * shadow_m[:, :, None])
    col = col * (1.0 - stitch_m[:, :, None]) + (cream_yarn[None, None, :] * yarn_shade[:, :, None]) * stitch_m[:, :, None]
    h = np.clip(h * (1.0 - stitch_m) + (0.95 * yarn_shade) * stitch_m, 0.0, 1.0)
    ao = np.clip(ao * (1.0 - 0.22 * shadow_m) + 0.10 * stitch_m, 0.45, 1.0)
    return col, h, ao


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Warm felt base canvas
    alb = np.tile(np.array([0.55, 0.32, 0.36], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0   # AO
    orm[:, :, 1] = 0.88  # Matte plush roughness
    orm[:, :, 2] = 0.0   # Dielectric
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "patchwork_body":
            # Compute 3D unit sphere direction for every pixel on the plump pillow body!
            # u=0.5 -> -Y (front), u=0.25 -> -X (viewer left), u=0.75 -> +X (viewer right)
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)  # -1 left, +1 right
            sy = np.sin(phi) * np.sin(theta)  # -1 front, +1 back
            sz = np.cos(phi)                  # +1 top, -1 bottom

            # Generate all 5 bespoke fabrics across the body canvas!
            c_mustard, h_mustard = _tex_felt(lu * 2.2, lv * 1.6, (0.94, 0.65, 0.11), (0.76, 0.46, 0.06), seed=101)
            c_purple, h_purple = _tex_felt(lu * 2.2, lv * 1.6, (0.44, 0.17, 0.46), (0.28, 0.09, 0.31), seed=102)
            c_plaid, h_plaid = _tex_plaid(lu * 2.4, lv * 1.5, seed=103)
            c_polka, h_polka = _tex_polka_teal(lu * 2.4, lv * 1.5, freq=4.8, dot_r=0.22, seed=104)
            c_cord, h_cord = _tex_corduroy(lu * 2.8, lv * 1.4, freq=34.0, seed=105)

            # Define clean organic patchwork boundaries matching patchgrowl.jpg 100%!
            d_mustard_plaid = sx - (-0.06 + 0.16 * sz)   # <0 mustard, >0 plaid
            # Horizontal-curved waist/mouth seam raised slightly to showcase the teal polka-dot belly!
            d_upper_lower = sz - (-0.10 + 0.06 * sx)     # >0 upper, <0 lower
            d_polka_purple = sx - (-0.01 - 0.04 * sz)    # <0 polka, >0 purple
            d_plaid_cord = (sx - 0.55) + 0.35 * sy       # >0 corduroy on +X flank!
            d_back_split = sz - (-0.08 + 0.10 * np.sin(sx * 2.5))

            is_front = sy < 0.22
            col = c_purple.copy()
            h = h_purple.copy()

            m_mustard = is_front & (d_upper_lower >= 0.0) & (d_mustard_plaid < 0.0)
            m_plaid_f = is_front & (d_upper_lower >= 0.0) & (d_mustard_plaid >= 0.0) & (d_plaid_cord < 0.0)
            m_cord_r = (d_upper_lower >= 0.0) & (d_plaid_cord >= 0.0) & (sx > 0.35)
            m_polka_f = is_front & (d_upper_lower < 0.0) & (d_polka_purple < 0.0)
            m_purple_f = is_front & (d_upper_lower < 0.0) & (d_polka_purple >= 0.0)

            is_back = ~is_front
            m_plaid_b = is_back & (d_back_split >= 0.0) & (sx > -0.22) & (~m_cord_r)
            m_purple_bl = is_back & (d_back_split >= 0.0) & (sx <= -0.22)
            m_cord_b = is_back & (d_back_split < 0.0) & (sx > 0.05)
            m_polka_b = is_back & (d_back_split < 0.0) & (sx <= 0.05) & (sx > -0.55)
            m_mustard_bl = is_back & (d_back_split < 0.0) & (sx <= -0.55)

            for mask, mc, mh in [
                (m_mustard, c_mustard, h_mustard),
                (m_mustard_bl, c_mustard, h_mustard),
                (m_plaid_f, c_plaid, h_plaid),
                (m_plaid_b, c_plaid, h_plaid),
                (m_polka_f, c_polka, h_polka),
                (m_polka_b, c_polka, h_polka),
                (m_purple_f, c_purple, h_purple),
                (m_purple_bl, c_purple, h_purple),
                (m_cord_r, c_cord, h_cord),
                (m_cord_b, c_cord, h_cord),
            ]:
                col = np.where(mask[:, :, None], mc, col)
                h = np.where(mask, mh, h)

            ao = np.full(lu.shape, 0.94, dtype=np.float32)

            # Hand-sewn chunky cream blanket stitches along ALL key patchwork seams!
            m1 = is_front & (d_upper_lower >= -0.02)
            c1, h1, a1 = _apply_blanket_stitches(col, h, ao, d_mustard_plaid, sz, stitch_freq=9.5, stitch_half_len=0.042)
            col = np.where(m1[:, :, None], c1, col); h = np.where(m1, h1, h); ao = np.where(m1, a1, ao)

            m2 = (d_upper_lower >= -0.02) & (sx > 0.25)
            c2, h2, a2 = _apply_blanket_stitches(col, h, ao, d_plaid_cord, sz, stitch_freq=9.0, stitch_half_len=0.044)
            col = np.where(m2[:, :, None], c2, col); h = np.where(m2, h2, h); ao = np.where(m2, a2, ao)

            m3 = is_front & (d_upper_lower < 0.02)
            c3, h3, a3 = _apply_blanket_stitches(col, h, ao, d_polka_purple, sz, stitch_freq=9.5, stitch_half_len=0.042)
            col = np.where(m3[:, :, None], c3, col); h = np.where(m3, h3, h); ao = np.where(m3, a3, ao)

            m4 = (sx > 0.30) | is_back
            c4, h4, a4 = _apply_blanket_stitches(col, h, ao, np.where(is_back, d_back_split, d_upper_lower), lu * 4.0, stitch_freq=4.5, stitch_half_len=0.036)
            col = np.where(m4[:, :, None], c4, col); h = np.where(m4, h4, h); ao = np.where(m4, a4, ao)

            # Back vertical seam stitches between upper back plaid & purple!
            m5 = is_back & (d_back_split >= -0.02)
            c5, h5, a5 = _apply_blanket_stitches(col, h, ao, sx - (-0.22), sz, stitch_freq=9.0, stitch_half_len=0.042)
            col = np.where(m5[:, :, None], c5, col); h = np.where(m5, h5, h); ao = np.where(m5, a5, ao)

            # 5. Cute 3-dash cream eyebrow accent stitches right next to the red button eye (patchgrowl.jpg!)
            for (ax, az, ang_r) in [(-0.22, 0.58, 0.55), (-0.16, 0.53, 0.25), (-0.15, 0.45, -0.10)]:
                dx_a = sx - ax
                dz_a = sz - az
                ca, sa = math.cos(ang_r), math.sin(ang_r)
                rx_a = dx_a * ca + dz_a * sa
                rz_a = -dx_a * sa + dz_a * ca
                dash = np.clip((1.0 - np.sqrt((rx_a / 0.045) ** 2 + (rz_a / 0.017) ** 2)) / 0.25, 0.0, 1.0) * (sy < -0.45)
                col = col * (1.0 - dash[:, :, None]) + np.array([0.96, 0.90, 0.74]) * dash[:, :, None]
                h = np.clip(h + 0.38 * dash, 0.0, 1.0)

            # 6. Bold chunky 6-petal Mustard-Gold Embroidered Starburst on Right-Lower Purple Flank (patchgrowl.jpg!)
            st_mask = (sx > 0.52)
            du_st = (sy - (-0.12))
            dv_st = (sz - (-0.34))
            r_st = np.sqrt(du_st * du_st + dv_st * dv_st)
            ang_st = np.arctan2(dv_st, du_st)
            # Chunky plump embroidered yarn petals with crisp outline shadow!
            petal_ang = np.abs(np.sin(3.0 * ang_st))
            petal_w = 0.44 * np.clip(1.0 - 0.35 * (r_st / 0.22), 0.35, 1.0)
            petal_m = np.clip((0.21 - r_st) / 0.025, 0.0, 1.0) * np.clip((r_st - 0.018) / 0.016, 0.0, 1.0) * np.clip((petal_w - petal_ang) / 0.12, 0.0, 1.0) * st_mask
            star_center = np.clip((0.036 - r_st) / 0.012, 0.0, 1.0) * st_mask
            star_m = np.maximum(petal_m, star_center)
            star_col = np.array([0.97, 0.68, 0.10], dtype=np.float32)
            col = col * (1.0 - star_m[:, :, None]) + star_col[None, None, :] * star_m[:, :, None]
            h = np.clip(h + 0.55 * star_m, 0.0, 1.0)

            # 7. Dark stitched seam split behind the cotton batting stuffing puff (+X side)
            split_d = np.sqrt(((sy - 0.02) / 0.18) ** 2 + ((sz - 0.08) / 0.18) ** 2)
            split_m = np.clip((1.0 - split_d) / 0.35, 0.0, 1.0) * (sx > 0.85)
            col = col * (1.0 - 0.55 * split_m[:, :, None])
            ao = np.clip(ao - 0.35 * split_m, 0.40, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(ao * (0.86 + 0.14 * h), 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.94 - 0.08 * h, 0.82, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.6)

        elif rect.role == "ear":
            # Bi-color patchwork cat-ears matching patchgrowl.jpg:
            # Outer/back half = deep plum-purple felt; inner/front half = warm mustard-gold felt;
            # chunky cream blanket whip-stitches marching right along the front seam!
            c_purp, h_purp = _tex_felt(lu * 1.5, lv * 1.5, (0.45, 0.18, 0.47), (0.28, 0.09, 0.32), seed=210 + idx)
            c_must, h_must = _tex_felt(lu * 1.5, lv * 1.5, (0.94, 0.65, 0.11), (0.75, 0.45, 0.05), seed=220 + idx)

            # Left ear (-X): outer edge is u ~ 0.75, inner/front is u ~ 0.35; split nicely across front!
            side = rect.meta.get("side", "L")
            if side == "L":
                d_split = (lu - 0.48) - 0.06 * lv  # <0 purple outer, >0 mustard inner/front
            else:
                d_split = (0.52 - lu) - 0.06 * lv  # <0 purple top/outer, >0 mustard lower-front
            is_must = d_split > 0.0
            col = np.where(is_must[:, :, None], c_must, c_purp)
            h = np.where(is_must, h_must, h_purp)
            ao = np.full(lu.shape, 0.92, dtype=np.float32)

            col, h, ao = _apply_blanket_stitches(col, h, ao, d_split, lv, stitch_freq=7.5, stitch_half_len=0.055)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = np.clip(0.93 - 0.07 * h, 0.84, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.4)

        elif rect.role in ("leg_fl", "leg_fr", "leg_bl", "leg_br"):
            # Each stubby plush leg matches patchgrowl.jpg's exact patchwork & ankle whip-stitches!
            ao = np.full(lu.shape, 0.92, dtype=np.float32)
            if rect.role == "leg_fl":
                # Front-Left leg: Mustard-gold felt upper thigh + Teal Polka-Dot paw cuff!
                c_up, h_up = _tex_felt(lu * 1.4, lv * 1.4, (0.94, 0.65, 0.11), (0.75, 0.45, 0.05), seed=301)
                c_lo, h_lo = _tex_polka_teal(lu * 1.6, lv * 1.4, freq=3.6, dot_r=0.23, seed=302)
                d_cuff = lv - 0.56
            elif rect.role == "leg_fr":
                # Front-Right leg: Full Crimson Tartan Plaid leg with stitched paw rim!
                c_up, h_up = _tex_plaid(lu * 1.4, lv * 1.3, seed=303)
                c_lo, h_lo = _tex_plaid(lu * 1.4 + 0.15, lv * 1.3, seed=304)
                d_cuff = lv - 0.28
            elif rect.role == "leg_br":
                # Back-Right leg: Burnt-Orange Corduroy upper + Plum-Purple felt paw cuff!
                c_up, h_up = _tex_corduroy(lu * 1.8, lv * 1.4, freq=20.0, seed=305)
                c_lo, h_lo = _tex_felt(lu * 1.4, lv * 1.4, (0.44, 0.17, 0.46), (0.28, 0.09, 0.31), seed=306)
                d_cuff = lv - 0.46
            else:
                # Back-Left leg: Plum-Purple felt upper + Mustard felt paw cuff!
                c_up, h_up = _tex_felt(lu * 1.4, lv * 1.4, (0.44, 0.17, 0.46), (0.28, 0.09, 0.31), seed=307)
                c_lo, h_lo = _tex_felt(lu * 1.4, lv * 1.4, (0.90, 0.62, 0.12), (0.72, 0.44, 0.06), seed=308)
                d_cuff = lv - 0.44

            is_up = d_cuff >= 0.0
            col = np.where(is_up[:, :, None], c_up, c_lo)
            h = np.where(is_up, h_up, h_lo)
            # Chunky cream whip-stitches encircling the ankle cuff seam AND top hip attachment!
            col, h, ao = _apply_blanket_stitches(col, h, ao, d_cuff, lu, stitch_freq=9.0, stitch_half_len=0.052)
            col, h, ao = _apply_blanket_stitches(col, h, ao, lv - 0.86, lu, stitch_freq=8.5, stitch_half_len=0.045)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = np.clip(0.93 - 0.08 * h, 0.82, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.4)

        elif rect.role in ("button_red", "button_dish"):
            # Glossy crimson-red Bakelite/resin button eye (dramatic specular contrast vs matte felt!)
            n_b = _smooth_noise_2d(lu, lv, seed=410 + idx, freq_u=5.0, freq_v=5.0)
            red_hi = np.array([0.84, 0.14, 0.16], dtype=np.float32)
            red_lo = np.array([0.56, 0.06, 0.08], dtype=np.float32)
            col = red_lo[None, None, :] * (0.28 + 0.18 * (1.0 - n_b[:, :, None])) + red_hi[None, None, :] * (0.72 - 0.18 * (1.0 - n_b[:, :, None]))
            ao_b = np.ones_like(lu)
            rough_b = np.full_like(lu, 0.16)

            if rect.role == "button_dish":
                # Paint 4 dark recessed circular buttonholes around center so the cream X-thread exits cleanly!
                # On button_dish sphere UV, top (+Z local = front of button) is near lv=1.0!
                # Actually let's paint the 4 dark holes symmetrically around polar cap (lv in [0.68, 0.88])
                phi_b = (1.0 - lv) * math.pi
                th_b = 2.0 * math.pi * lu
                bx = np.sin(phi_b) * np.cos(th_b)
                by = np.sin(phi_b) * np.sin(th_b)
                holes = np.zeros_like(lu)
                for hx, hy in [(-0.34, -0.34), (0.34, -0.34), (-0.34, 0.34), (0.34, 0.34)]:
                    d_h = np.sqrt((bx - hx) ** 2 + (by - hy) ** 2)
                    holes = np.maximum(holes, np.clip((0.14 - d_h) / 0.04, 0.0, 1.0) * (lv > 0.5))
                col = col * (1.0 - 0.88 * holes[:, :, None]) + np.array([0.10, 0.02, 0.03]) * (0.88 * holes[:, :, None])
                ao_b = np.clip(1.0 - 0.65 * holes, 0.30, 1.0)
                rough_b = np.clip(0.16 + 0.55 * holes, 0.14, 0.72)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao_b
            orm[y0:y1, x0:x1, 1] = rough_b  # Ultra-glossy resin button!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * n_b, strength=0.4)

        elif rect.role in ("yarn_cream", "yarn_dark"):
            # Twisted chunky plush embroidery yarn (button X-thread & dark espresso X-eye!)
            twist = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 12.0 + lv * 2.0))
            fib = _smooth_noise_2d(lu, lv, seed=510 + idx, freq_u=16.0, freq_v=10.0)
            h_y = np.clip(0.70 * twist + 0.30 * fib, 0.0, 1.0)
            if rect.role == "yarn_cream":
                lo = np.array([0.76, 0.68, 0.50], dtype=np.float32)
                hi = np.array([0.97, 0.92, 0.76], dtype=np.float32)
            else:
                lo = np.array([0.09, 0.04, 0.04], dtype=np.float32)
                hi = np.array([0.24, 0.13, 0.11], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - h_y[:, :, None]) + hi[None, None, :] * h_y[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_y, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_y, strength=3.4)

        elif rect.role in ("zipper_teeth", "zipper_brass"):
            # True metallic antique-brass zipper tracks, teeth, slider, and pull tab!
            brush = _smooth_noise_2d(lu, lv, seed=610 + idx, freq_u=14.0, freq_v=8.0)
            brass_dark = np.array([0.36, 0.25, 0.07], dtype=np.float32)
            brass_mid = np.array([0.74, 0.56, 0.19], dtype=np.float32)
            brass_hi = np.array([0.96, 0.82, 0.42], dtype=np.float32)

            if rect.role == "zipper_teeth":
                # Crisp alternating interlocking square antique-brass zipper teeth along lu!
                tooth_phase = (lu * 24.0) % 1.0
                is_tooth = ((tooth_phase > 0.16) & (tooth_phase < 0.76)).astype(np.float32)
                bevel = np.clip(np.sin(np.clip((tooth_phase - 0.16) / 0.60, 0.0, 1.0) * math.pi), 0.0, 1.0) ** 0.45
                h_z = np.clip(0.18 + 0.72 * is_tooth * bevel + 0.10 * brush, 0.0, 1.0)
                col = brass_dark[None, None, :] * (1.0 - h_z[:, :, None]) + brass_mid[None, None, :] * h_z[:, :, None]
                col = col * (1.0 - 0.45 * (is_tooth * bevel)[:, :, None]) + brass_hi[None, None, :] * (0.45 * (is_tooth * bevel)[:, :, None])
                ao_z = np.clip(0.50 + 0.50 * is_tooth, 0.48, 1.0)
                rough_z = np.clip(0.42 - 0.20 * is_tooth + 0.08 * brush, 0.20, 0.48)
                metal_z = np.clip(0.35 + 0.58 * is_tooth, 0.35, 0.93)
                nrm_str = 4.5
            else:
                # Brushed solid antique-brass slider & dangling keyhole pull-tab!
                h_z = np.clip(0.45 + 0.35 * brush + 0.20 * np.sin(math.pi * lv), 0.0, 1.0)
                col = brass_mid[None, None, :] * (1.0 - 0.52 * h_z[:, :, None]) + brass_hi[None, None, :] * (0.52 * h_z[:, :, None])
                ao_z = np.full_like(lu, 0.95)
                rough_z = np.clip(0.24 + 0.12 * (1.0 - brush), 0.20, 0.38)
                metal_z = np.full_like(lu, 0.90)
                nrm_str = 1.6

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao_z
            orm[y0:y1, x0:x1, 1] = rough_z
            orm[y0:y1, x0:x1, 2] = metal_z  # True shiny metallic brass!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_z, strength=nrm_str)

        elif rect.role == "mouth_felt":
            # Deep rich burgundy-wine wool felt inside the gaping zippered grin!
            col, h_m = _tex_felt(lu * 1.8, lv * 1.8, (0.38, 0.08, 0.14), (0.18, 0.03, 0.06), seed=710)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.62
            orm[y0:y1, x0:x1, 1] = 0.94
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=2.6)

        elif rect.role == "felt_tooth":
            # Warm cream-ivory thick cut felt sawtooth teeth popping against the burgundy cavern!
            col, h_t = _tex_felt(lu * 1.4, lv * 1.4, (0.95, 0.90, 0.75), (0.80, 0.73, 0.56), seed=720 + idx)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * lv, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.92
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_t, strength=2.8)

        elif rect.role == "cotton":
            # Fluffy cloud-soft white cotton batting stuffing puff bursting out of the side seam!
            fluff1 = _smooth_noise_2d(lu, lv, seed=810 + idx * 13, freq_u=6.0, freq_v=6.0)
            fluff2 = _smooth_noise_2d(lu, lv, seed=860 + idx * 7, freq_u=18.0, freq_v=18.0)
            h_c = np.clip(0.60 * fluff1 + 0.40 * fluff2, 0.0, 1.0)
            lo = np.array([0.74, 0.73, 0.72], dtype=np.float32)
            hi = np.array([0.97, 0.96, 0.94], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - h_c[:, :, None]) + hi[None, None, :] * h_c[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_c, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.96
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_c, strength=4.2)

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
# Single OPAQUE PBR Material (M_Patchgrowl)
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
    bsdf.inputs["Emission Strength"].default_value = 0.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (patchgrowl.jpg)
#   Col 2: Matched 3/4 (front-right 3/4 matching patchgrowl.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original collectibles.glb | RIGHT: New Sculpt)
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

    world = bpy.data.worlds.new("Patchgrowl_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.44, 0.42, 1.0)
    bg_env.inputs["Strength"].default_value = 0.58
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
    add_area_light("Key_FL",  (-1.85, -2.15, 2.15), t, 155.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.45), t,  96.0, 1.9, (0.96, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.90), t, 120.0, 1.6, (1.0, 0.96, 0.92))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  92.0, 1.6, (0.96, 0.97, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="patchgrowl_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    # Matched 3/4 (slight front-right 3/4 matching patchgrowl.jpg — showing red button, X-eye, zipper pull & cotton puff!)
    im_3q = render_view("matched_3q", (0.98, -1.68, 0.56), (0.0, 0.0, 0.48), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.48), (0.0, 0.0, 0.48), lens=50.0)
    # Side / Back 3/4 Profile (showing full 360-deg patchwork, orange corduroy, starburst & cotton stuffing!)
    im_side_back = render_view("side_back", (-1.35, 1.42, 0.60), (0.0, 0.0, 0.48), lens=48.0)

    # BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original collectibles.glb | RIGHT = New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    for o in list(bpy.data.objects):
        if o.name != "patchgrowl":
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects["patchgrowl"]
    orig_obj.name = "patchgrowl_orig"
    orig_mat = bpy.data.materials.new("Orig_PG_VCol")
    orig_mat.use_nodes = True
    ont = orig_mat.node_tree
    obsdf = ont.nodes.get("Principled BSDF")
    if orig_obj.data.color_attributes:
        ca = ont.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = orig_obj.data.color_attributes[0].name
        ont.links.new(ca.outputs["Color"], obsdf.inputs["Base Color"])
    obsdf.inputs["Roughness"].default_value = 0.78
    orig_obj.data.materials.clear()
    orig_obj.data.materials.append(orig_mat)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.96
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, 0.14)

    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, -0.22)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.90, 0.06), color_rgb=(0.24, 0.21, 0.20), roughness=0.80)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.90, 0.06), color_rgb=(0.15, 0.13, 0.14), roughness=0.82)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.18, 0.16, 0.17), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 20, 26), outline=(192, 138, 92))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 245, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (patchgrowl.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (28, 20, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(44, 26, 36))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(198, 136, 72), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Patchgrowl (patchgrowl, Gallery #48, Soft Studio) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 245, 236), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(224, 198, 178), font=f_sub)

    row_meta = [
        ("COLOR", (112, 42, 62), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 242, 234, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(50, 34, 42))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 232), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(126, 90, 96), width=1)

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

    print("[1/6] Building clean low-poly Patchgrowl (patchgrowl) mesh...")
    obj, atlas, shells_info = build_patchgrowl_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 patchgrowl.glb...")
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
        "display_name": "Patchgrowl",
        "gallery_source_id": 48,
        "department": "Soft Studio",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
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
            "original_collectibles_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_collectibles_glb_note": "Original collectibles.glb patchgrowl was vertex-color-only with 0 UVs, 1,371 welded non-manifold/boundary edges, 10.2% inward normals, and 15 disconnected components.",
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
