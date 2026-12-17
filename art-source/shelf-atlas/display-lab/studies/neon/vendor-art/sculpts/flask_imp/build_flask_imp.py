#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Flask Imp (flask_imp / Vesselwraith, Gallery #15, mini, Gloop Lab)
"A crooked cork tops a round bottle belly full of green liquid"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for flask_imp:
  - Target budget: ~1,800-3,400 tris (aiming ~2,950 tris vs 6,530 raw station.glb tris = ~55% reduction)
  - 1 OPAQUE PBR material (M_FlaskImp), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "flask_imp"
  - Exact extras: {"model": "flask_imp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to flask_imp.jpg & station.glb footprint (~0.69 x 0.53 x 1.00):
      1. Round glossy alchemical glass flask belly filled past halfway with luminous emerald-lime
         bubbling liquid, crisp wavy meniscus, varied rising bubbles, internal hunched-torso shadow,
         & curved studio-window glass reflections
      2. Crooked porous matte-brown flanged cork stopper seated snugly in a riveted antique brass top lip
      3. Wrinkled amber-ochre imp head with asymmetric bug eyes (huge bulging right eye + squinting left eye
         with sage-green irises & bright catchlights), snub nostril snout, and fleshy drooping pink tongue
      4. Prominent diagonal riveted antique brass neck collar + horizontal brass waist band + glossy deep
         burgundy ceramic bowl base with brass bottom drain finial
      5. Wiry articulated imp arms with pointy elbows and clasped/steepled multi-fingered hands in front
      6. Brass hip sockets, splayed knobby imp legs, and grounded 4-toed webbed clawed feet
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/flask_imp"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/flask_imp.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "flask_imp"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_FlaskImp"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_STATION_TRIS = 6530
ORIG_STATION_DIMS = [0.6934, 0.5303, 1.0]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocator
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
# Watertight Manifold Mesh Primitives (Zero Opposing Normals, Zero UV Overlap)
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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                q = deform_fn(p, q)
            return c + (R @ q)

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                px = sp * math.cos(theta)
                py = sp * math.sin(theta)
                pz = cp
                row.append(len(verts))
                verts.append(xform(Vector((px, py, pz))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            row_a, row_b = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = row_a[s], row_a[sn], row_b[s], row_b[sn]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, center, profile_rz: list[tuple[float, float]],
                  segs: int, rect: AtlasRect, scale_xy=(1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        assert len(profile_rz) >= 4
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy = scale_xy

        def xform(x, y, z) -> Vector:
            return c + (R @ Vector((x * sx, y * sy, z)))

        verts = [xform(0.0, 0.0, profile_rz[0][1]), xform(0.0, 0.0, profile_rz[-1][1])]
        mid_pts = profile_rz[1:-1]
        n_rings = len(mid_pts)
        ring_ids = []
        for rad, zl in mid_pts:
            assert rad > 1e-5
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(rad * math.cos(theta), rad * math.sin(theta), zl))
            ring_ids.append(row)

        total_steps = n_rings + 1
        tris, uvs = [], []

        v_top, v_r1 = 1.0, 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / total_steps
            vb = 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / total_steps, 0.0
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
        R = Euler(rot_euler, 'XYZ').to_matrix()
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
                tris.append((a, b, cc))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, cross_scale=(1.0, 1.0)):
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
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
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

        cs_n, cs_b = cross_scale
        verts = []
        rings_idx = []

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.92))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.52) + (n_s * (math.cos(th) * cs_n) + b_s * (math.sin(th) * cs_b)) * (r_s * 0.72)
            mid_s.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * (math.cos(th) * cs_n) + bi * (math.sin(th) * cs_b)) * ri
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.52) + (n_e * (math.cos(th) * cs_n) + b_e * (math.sin(th) * cs_b)) * (r_e * 0.72)
            mid_e.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.92))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1))
                uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0))
                uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Flask Imp (Vesselwraith) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_flask_imp_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Strictly Non-Overlapping Zones inside [0.008, 0.992]^2)
    # =========================================================================
    r_belly = reg(AtlasRect("flask_belly", "flask_glass", 0.010, 0.510, 0.495, 0.990))

    r_face = reg(AtlasRect("imp_face", "skin_face", 0.510, 0.690, 0.835, 0.990))
    r_eye_l = reg(AtlasRect("eye_left", "eye", 0.848, 0.845, 0.990, 0.990, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_right", "eye", 0.848, 0.690, 0.990, 0.835, {"side": "R"}))
    r_cork = reg(AtlasRect("cork_stopper", "cork", 0.510, 0.510, 0.740, 0.678))
    r_neck_dome = reg(AtlasRect("head_neck_glass", "neck_glass", 0.752, 0.510, 0.990, 0.678))

    r_bowl = reg(AtlasRect("base_bowl", "ceramic_bowl", 0.010, 0.280, 0.275, 0.495))
    brass_rects = build_grid_rects("brass", "brass", 17, cols=6, rows=3,
                                   u0=0.285, v0=0.280, u1=0.680, v1=0.495, pad=0.003)
    atlas.extend(brass_rects)
    b_idx = 0

    def next_brass():
        nonlocal b_idx
        r = brass_rects[b_idx]
        b_idx += 1
        return r

    r_tongue = reg(AtlasRect("imp_tongue", "tongue", 0.690, 0.280, 0.835, 0.495))
    face_acc_rects = build_grid_rects("face_acc", "skin_limb", 5, cols=2, rows=3,
                                      u0=0.845, v0=0.280, u1=0.990, v1=0.495, pad=0.003)
    atlas.extend(face_acc_rects)

    limb_rects = build_grid_rects("limb", "skin_limb", 16, cols=4, rows=4,
                                  u0=0.010, v0=0.010, u1=0.495, v1=0.268, pad=0.003)
    atlas.extend(limb_rects)
    l_idx = 0

    def next_limb():
        nonlocal l_idx
        r = limb_rects[l_idx]
        l_idx += 1
        return r

    finger_rects = build_grid_rects("finger", "skin_limb", 8, cols=4, rows=2,
                                    u0=0.505, v0=0.145, u1=0.990, v1=0.268, pad=0.003)
    atlas.extend(finger_rects)

    toe_rects = build_grid_rects("toe", "toe_claw", 8, cols=4, rows=2,
                                 u0=0.505, v0=0.010, u1=0.990, v1=0.135, pad=0.003)
    atlas.extend(toe_rects)

    # =========================================================================
    # 1. HERO ROUND GLASS FLASK BELLY (Bulbous Back-Swelled Apothecary Orb!)
    # =========================================================================
    belly_ctr = Vector((0.0, 0.045, 0.456))
    belly_r = 0.232
    mb.add_sphere("flask_belly", "flask_glass", belly_ctr, belly_r,
                  segs=18, rings=10, rect=r_belly, scale_xyz=(1.00, 1.04, 0.96))

    # =========================================================================
    # 2. LOWER BRASS WAIST RING + RIVETS + BURGUNDY BASE BOWL + DRAIN FINIAL
    # =========================================================================
    waist_z = 0.286
    waist_ctr = Vector((0.0, 0.045, waist_z))
    mb.add_torus("brass_waist_ring", "brass", waist_ctr, major_r=0.194, minor_r=0.0175,
                 segs_u=16, segs_v=4, rect=next_brass(), scale_xyz=(1.00, 1.04, 1.25))

    # 6 Brass Rivets around waist band (lean 16-tri domes)
    for i in range(6):
        ang = -math.pi * 0.5 + (i - 0.5) * (2.0 * math.pi / 6.0)
        rx = math.cos(ang) * 0.210
        ry = 0.045 + math.sin(ang) * (0.210 * 1.04)
        mb.add_sphere(f"waist_rivet_{i}", "brass", (rx, ry, waist_z), 0.012,
                      segs=4, rings=3, rect=next_brass())

    # Glossy Deep Burgundy Ceramic Bowl Base
    bowl_profile = [
        (0.000, +0.042),
        (0.172, +0.034),
        (0.194, +0.012),
        (0.184, -0.020),
        (0.132, -0.052),
        (0.068, -0.068),
        (0.000, -0.072),
    ]
    mb.add_lathe("base_bowl", "ceramic_bowl", (0.0, 0.045, 0.262), bowl_profile,
                 segs=14, rect=r_bowl, scale_xy=(1.00, 1.04))

    # Brass Bottom Drain Finial / Plug underneath ceramic bowl
    finial_profile = [
        (0.000, +0.024),
        (0.054, +0.018),
        (0.060, +0.003),
        (0.046, -0.012),
        (0.034, -0.022),
        (0.000, -0.026),
    ]
    mb.add_lathe("bottom_finial", "brass", (0.0, 0.045, 0.190), finial_profile,
                 segs=10, rect=next_brass())

    # =========================================================================
    # 3. PROMINENT DIAGONAL RIVETED BRASS NECK COLLAR (High at back, low under chin!)
    # =========================================================================
    # Right-hand rule around +X: +34 deg tilts +Y (back) UP and -Y (front) DOWN!
    neck_ctr = Vector((0.0, -0.025, 0.628))
    neck_rot = (math.radians(+34.0), 0.0, 0.0)
    mb.add_torus("brass_neck_collar", "brass", neck_ctr, major_r=0.124, minor_r=0.019,
                 segs_u=14, segs_v=4, rect=next_brass(), rot_euler=neck_rot, scale_xyz=(1.02, 1.00, 1.32))

    R_neck = Euler(neck_rot, 'XYZ').to_matrix()
    for i in range(5):
        ang = math.radians(-162.0 + i * 70.0)
        local_p = Vector((math.cos(ang) * 0.141 * 1.02, math.sin(ang) * 0.141, 0.0))
        world_p = neck_ctr + (R_neck @ local_p)
        mb.add_sphere(f"neck_rivet_{i}", "brass", world_p, 0.011,
                      segs=4, rings=3, rect=next_brass())

    # =========================================================================
    # 4. BOTTLE-NECK HEAD DOME + TOP BRASS LIP + CROOKED FLANGED CORK STOPPER
    # =========================================================================
    # Right-hand rule: -20 deg around X tilts +Z BACKWARD (+Y); -12 deg around Y tilts crooked (-X)!
    cork_rot = (math.radians(-20.0), math.radians(-12.0), 0.0)
    R_cork = Euler(cork_rot, 'XYZ').to_matrix()
    cork_axis = R_cork @ Vector((0.0, 0.0, 1.0))

    head_dome_ctr = Vector((-0.004, -0.056, 0.728))
    dome_profile = [
        (0.000, +0.160),
        (0.062, +0.148),
        (0.078, +0.114),
        (0.118, +0.050),
        (0.136, -0.024),
        (0.118, -0.096),
        (0.068, -0.136),
        (0.000, -0.146),
    ]
    mb.add_lathe("head_neck_glass", "neck_glass", head_dome_ctr, dome_profile,
                 segs=12, rect=r_neck_dome, scale_xy=(0.98, 1.04), rot_euler=cork_rot)

    # Top Brass Bottle-Mouth Lip seated snugly on sloped-back crown
    top_ring_ctr = head_dome_ctr + cork_axis * 0.145
    mb.add_torus("brass_top_ring", "brass", top_ring_ctr, major_r=0.070, minor_r=0.0135,
                 segs_u=12, segs_v=4, rect=next_brass(), rot_euler=cork_rot, scale_xyz=(1.0, 1.0, 1.28))

    # Compact Flanged Crooked Porous Cork Stopper (matches flask_imp.jpg silhouette + matte cork!)
    cork_base = top_ring_ctr + cork_axis * 0.004
    cork_profile = [
        (0.000, +0.066),   # low rounded cork crown
        (0.044, +0.062),
        (0.066, +0.046),   # wide rounded bottle-stopper flange
        (0.062, +0.028),   # flange underside
        (0.052, +0.015),   # snug tapered cork neck into brass ring
        (0.042, -0.022),   # embedded plug inside bottle mouth
        (0.000, -0.028),
    ]
    mb.add_lathe("cork_stopper", "cork", cork_base, cork_profile,
                 segs=12, rect=r_cork, rot_euler=cork_rot)

    # =========================================================================
    # 5. EXPRESSIVE IMP FACE, HUGE ASYMMETRIC BUG EYES, SNOUT & FLESHY TONGUE
    # =========================================================================
    face_ctr = Vector((0.0, -0.104, 0.742))

    def deform_face(p_unit: Vector, q: Vector) -> Vector:
        out = q.copy()
        if p_unit.y < 0.0:
            frontness = -p_unit.y
            lip_band = math.exp(-((p_unit.z + 0.34) / 0.28) ** 2)
            out.y -= 0.044 * (frontness ** 1.3) * lip_band
            brow_band = math.exp(-((p_unit.z - 0.38) / 0.24) ** 2)
            out.y -= 0.020 * (frontness ** 1.4) * brow_band
            out.x *= (1.0 + 0.07 * frontness)
        return out

    mb.add_sphere("imp_face", "skin_face", face_ctr, 0.128, segs=14, rings=8,
                  rect=r_face, scale_xyz=(1.04, 1.06, 0.88), deform_fn=deform_face)

    mb.add_sphere("imp_jaw", "skin_limb", (0.0, -0.168, 0.674), 0.060,
                  segs=8, rings=4, rect=face_acc_rects[0], scale_xyz=(1.34, 0.92, 0.44))

    mb.add_sphere("imp_nose", "skin_limb", (0.012, -0.228, 0.742), 0.030,
                  segs=6, rings=3, rect=face_acc_rects[1], scale_xyz=(1.10, 0.95, 0.84))

    # HUGE Bulging Viewer's-Left Eye (-X side, character's right eye — iconic bug-eye!)
    eye_l_pos = Vector((-0.066, -0.180, 0.768))
    eye_l_rot = (math.radians(-4.0), 0.0, math.radians(-16.0))
    mb.add_sphere("eye_left", "eye", eye_l_pos, 0.062, segs=12, rings=7,
                  rect=r_eye_l, rot_euler=eye_l_rot)
    lid_l_rot = (math.radians(86.0), 0.0, math.radians(-16.0))
    mb.add_torus("eyelid_l", "skin_limb", eye_l_pos + Vector((0.008, 0.020, 0.002)),
                 major_r=0.059, minor_r=0.017, segs_u=10, segs_v=4,
                 rect=face_acc_rects[2], rot_euler=lid_l_rot)

    # Smaller Mischievous Squinting Viewer's-Right Eye (+X side)
    eye_r_pos = Vector((0.078, -0.176, 0.762))
    eye_r_rot = (math.radians(-4.0), 0.0, math.radians(15.0))
    mb.add_sphere("eye_right", "eye", eye_r_pos, 0.044, segs=10, rings=6,
                  rect=r_eye_r, rot_euler=eye_r_rot)
    lid_r_rot = (math.radians(86.0), 0.0, math.radians(15.0))
    mb.add_torus("eyelid_r", "skin_limb", eye_r_pos + Vector((-0.006, 0.015, 0.000)),
                 major_r=0.043, minor_r=0.0145, segs_u=8, segs_v=4,
                 rect=face_acc_rects[3], rot_euler=lid_r_rot)

    # Furrowed brow hood over the squinting right eye
    brow_pts = [
        (0.024, -0.198, 0.806),
        (0.062, -0.208, 0.812),
        (0.098, -0.196, 0.800),
        (0.120, -0.166, 0.780),
    ]
    mb.add_tube("brow_r", "skin_limb", brow_pts, [0.014, 0.019, 0.018, 0.012],
                segs=5, rect=face_acc_rects[4])

    # Iconic Fleshy Drooping Pink Tongue (wider top curving naturally downward!)
    tongue_pts = [
        (0.002, -0.174, 0.692),
        (0.004, -0.228, 0.678),
        (0.008, -0.252, 0.636),
        (0.010, -0.254, 0.588),
        (0.011, -0.246, 0.548),
    ]
    mb.add_tube("imp_tongue", "tongue", tongue_pts, [0.028, 0.030, 0.025, 0.019, 0.012],
                segs=6, rect=r_tongue, cross_scale=(1.35, 0.68))

    # =========================================================================
    # 6. SCHEMING WIRY IMP ARMS + POINTY ELBOWS + STEEPLED BONY HANDS
    # =========================================================================
    for side, sgn in (("l", -1.0), ("r", +1.0)):
        sh = Vector((sgn * 0.162, -0.045, 0.556))
        el = Vector((sgn * 0.192, -0.145, 0.402))
        wr = Vector((sgn * 0.058, -0.236, 0.492))

        ua_pts = [
            sh + Vector((-sgn * 0.028, 0.040, 0.016)),
            sh,
            sh.lerp(el, 0.52) + Vector((sgn * 0.010, -0.010, 0.0)),
            el,
        ]
        mb.add_tube(f"upper_arm_{side}", "skin_limb", ua_pts, [0.030, 0.028, 0.022, 0.021],
                    segs=5, rect=next_limb())

        mb.add_sphere(f"elbow_{side}", "skin_limb", el, 0.025, segs=5, rings=3, rect=next_limb())

        fa_pts = [
            el,
            el.lerp(wr, 0.50) + Vector((sgn * 0.005, -0.014, -0.004)),
            wr,
        ]
        mb.add_tube(f"forearm_{side}", "skin_limb", fa_pts, [0.020, 0.018, 0.016],
                    segs=5, rect=next_limb())

        palm_ctr = wr + Vector((-sgn * 0.016, -0.016, 0.014))
        mb.add_sphere(f"palm_{side}", "skin_limb", palm_ctr, 0.024, segs=5, rings=3,
                      rect=next_limb(), scale_xyz=(0.82, 0.72, 1.18))

    # 8 Long Bony Steepled Fingers meeting cleanly at X = 0
    finger_specs = [
        ("l", -1.0, (-0.038, -0.250, 0.520), (-0.002, -0.268, 0.566), 0.0088, 0.0055),
        ("l", -1.0, (-0.038, -0.254, 0.506), (-0.001, -0.272, 0.538), 0.0088, 0.0055),
        ("l", -1.0, (-0.040, -0.252, 0.492), (-0.001, -0.268, 0.512), 0.0082, 0.0052),
        ("l", -1.0, (-0.046, -0.246, 0.478), (-0.002, -0.260, 0.488), 0.0078, 0.0050),
        ("r", +1.0, (+0.038, -0.250, 0.520), (+0.002, -0.268, 0.566), 0.0088, 0.0055),
        ("r", +1.0, (+0.038, -0.254, 0.506), (+0.001, -0.272, 0.538), 0.0088, 0.0055),
        ("r", +1.0, (+0.040, -0.252, 0.492), (+0.001, -0.268, 0.512), 0.0082, 0.0052),
        ("r", +1.0, (+0.046, -0.246, 0.478), (+0.002, -0.260, 0.488), 0.0078, 0.0050),
    ]
    for fi, (side, sgn, p0, p1, r0, r1) in enumerate(finger_specs):
        v0, v1 = Vector(p0), Vector(p1)
        v0_in = v0 + Vector((sgn * 0.012, 0.008, -0.004))
        v1_in = v1 + Vector((-sgn * 0.006, 0.0, 0.0))
        mb.add_tube(f"finger_{side}_{fi % 4}", "skin_limb", [v0_in, v1_in], [r0, r1],
                    segs=4, rect=finger_rects[fi])

    # =========================================================================
    # 7. BRASS HIP SOCKETS + SPLAYED KNOBBY LEGS + 4-TOED WEBBED CLAWED FEET
    # =========================================================================
    leg_configs = [
        ("l", -1.0, Vector((-0.138, 0.032, 0.226)), Vector((-0.222, -0.012, 0.145)), Vector((-0.232, 0.016, 0.025)), -22.0),
        ("r", +1.0, Vector((+0.138, 0.036, 0.226)), Vector((+0.222,  0.000, 0.148)), Vector((+0.232, 0.030, 0.025)), +24.0),
    ]
    toe_idx = 0
    for side, sgn, hip, knee, ankle, yaw_deg in leg_configs:
        hip_dir = (knee - hip).normalized()
        hip_q = Vector((0, 0, 1)).rotation_difference(hip_dir)
        mb.add_torus(f"hip_socket_{side}", "brass", hip + hip_dir * 0.010,
                     major_r=0.030, minor_r=0.0105, segs_u=8, segs_v=4,
                     rect=next_brass(), rot_euler=hip_q.to_euler())

        thigh_pts = [
            hip - hip_dir * 0.036,
            hip.lerp(knee, 0.50),
            knee,
        ]
        mb.add_tube(f"thigh_{side}", "skin_limb", thigh_pts, [0.028, 0.023, 0.022],
                    segs=5, rect=next_limb())

        mb.add_sphere(f"knee_{side}", "skin_limb", knee, 0.029, segs=5, rings=3, rect=next_limb())

        shin_pts = [
            knee,
            knee.lerp(ankle, 0.52) + Vector((sgn * 0.006, 0.006, 0.0)),
            ankle,
        ]
        mb.add_tube(f"shin_{side}", "skin_limb", shin_pts, [0.022, 0.019, 0.022],
                    segs=5, rect=next_limb())

        yaw = math.radians(yaw_deg)
        fwd = Vector((math.sin(yaw), -math.cos(yaw), 0.0)).normalized()
        rgt = Vector((math.cos(yaw), math.sin(yaw), 0.0)).normalized()
        pad_ctr = ankle + fwd * 0.028 + Vector((0.0, 0.0, -0.005))
        mb.add_sphere(f"foot_pad_{side}", "skin_limb", pad_ctr, 0.044,
                      segs=6, rings=3, rect=next_limb(),
                      scale_xyz=(1.18, 1.35, 0.46), rot_euler=(0.0, 0.0, -yaw))

        toe_angles = [-46.0, -15.0, +16.0, +48.0]
        toe_lens = [0.102, 0.124, 0.118, 0.096]
        for ti, (ta_deg, tlen) in enumerate(zip(toe_angles, toe_lens)):
            ta = math.radians(ta_deg)
            tdir = (fwd * math.cos(ta) + rgt * math.sin(ta)).normalized()
            p_start = ankle + tdir * 0.018 + Vector((0.0, 0.0, -0.005))
            p_tip = ankle + tdir * tlen + Vector((0.0, 0.0, -0.015))
            mb.add_tube(f"toe_{side}_{ti}", "toe_claw", [p_start, p_tip], [0.0155, 0.0072],
                        segs=4, rect=toe_rects[toe_idx])
            toe_idx += 1

    assert b_idx == 17, f"Expected 17 brass rects, used {b_idx}"
    assert l_idx == 16, f"Expected 16 limb rects, used {l_idx}"
    assert toe_idx == 8, f"Expected 8 toes, built {toe_idx}"

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X/Y centered, Z_min == 0.0, max_extent == 1.0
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


def _sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20.0, 20.0)))


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.32, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.55
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "flask_glass":
            # =================================================================
            # HERO ROUND ALCHEMICAL GLASS BELLY — Rich Emerald-Lime Liquid + Depth!
            # =================================================================
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            swirl = _smooth_noise_2d(lu, lv, seed=101, freq_u=4.0, freq_v=3.0)
            fine = _smooth_noise_2d(lu, lv, seed=202, freq_u=11.0, freq_v=9.0)

            # Wavy liquid fill meniscus (~54% full)
            meniscus_z = (
                0.08
                + 0.034 * np.sin(3.0 * theta + 0.5)
                + 0.018 * np.cos(5.0 * theta - 0.9)
                + 0.020 * (swirl - 0.5)
            )
            in_liquid = _sigmoid((meniscus_z - sz) * 36.0)
            meniscus_band = np.exp(-(((sz - meniscus_z) / 0.048) ** 2))
            meniscus_foam = np.exp(-(((sz - meniscus_z - 0.014) / 0.018) ** 2))

            # --- A. UPPER EMPTY TRANSLUCENT-LOOK GLASS WALL ---
            fresnel_fb = 1.0 - np.abs(sy)
            glass_core = np.array([0.13, 0.12, 0.09], dtype=np.float32)
            glass_rim = np.array([0.38, 0.40, 0.30], dtype=np.float32)
            # Ghostly warm-brown hunched imp torso visible inside upper glass!
            imp_torso_mask = np.exp(-(((sx) / 0.34) ** 2 + ((sz - 0.35) / 0.44) ** 2)) * (0.35 + 0.65 * np.abs(sy))
            imp_inner_col = np.array([0.36, 0.22, 0.11], dtype=np.float32)
            upper_col = (
                glass_core[None, None, :] * (1.0 - 0.60 * (fresnel_fb[:, :, None] ** 1.6))
                + glass_rim[None, None, :] * (0.60 * (fresnel_fb[:, :, None] ** 1.6))
            )
            upper_col = upper_col * (1.0 - 0.56 * imp_torso_mask[:, :, None]) + imp_inner_col[None, None, :] * (0.56 * imp_torso_mask[:, :, None])
            green_bounce = np.exp(-((np.maximum(0.0, sz - meniscus_z)) / 0.22) ** 2)
            upper_col = np.clip(upper_col + green_bounce[:, :, None] * np.array([0.07, 0.15, 0.02], dtype=np.float32), 0.0, 1.0)

            # --- B. LOWER RICH ALCHEMICAL EMERALD-LIME LIQUID (High Value Contrast!) ---
            liq_bright = np.array([0.52, 0.78, 0.10], dtype=np.float32)
            liq_mid = np.array([0.22, 0.48, 0.05], dtype=np.float32)
            liq_deep = np.array([0.08, 0.22, 0.03], dtype=np.float32)
            caustic = np.clip(0.55 * swirl + 0.45 * fine, 0.0, 1.0)
            # Warm glowing bottom-left & front caustic glow pools matching flask_imp.jpg!
            bot_glow = np.exp(-(((sz + 0.48) / 0.28) ** 2)) * (0.55 + 0.45 * caustic)
            liq_col = (
                liq_mid[None, None, :] * (1.0 - 0.56 * (fresnel_fb[:, :, None] ** 1.35))
                + liq_deep[None, None, :] * (0.56 * (fresnel_fb[:, :, None] ** 1.35))
            )
            liq_col = liq_col * (1.0 - 0.54 * caustic[:, :, None]) + liq_bright[None, None, :] * (0.54 * caustic[:, :, None])
            liq_col = np.clip(liq_col + bot_glow[:, :, None] * np.array([0.24, 0.30, 0.03], dtype=np.float32), 0.0, 1.0)
            # Subtle submerged dark torso shadow inside green liquid
            sub_shadow = np.exp(-(((sx) / 0.32) ** 2 + ((sz + 0.06) / 0.32) ** 2)) * (0.45 + 0.55 * np.abs(sy))
            liq_col = liq_col * (1.0 - 0.38 * sub_shadow[:, :, None])

            col = upper_col * (1.0 - in_liquid[:, :, None]) + liq_col * in_liquid[:, :, None]

            # Vivid luminous chartreuse-lime meniscus band!
            men_col = np.array([0.66, 0.88, 0.16], dtype=np.float32)
            foam_col = np.array([0.88, 0.98, 0.48], dtype=np.float32)
            col = col * (1.0 - 0.68 * meniscus_band[:, :, None]) + men_col[None, None, :] * (0.68 * meniscus_band[:, :, None])
            col = col * (1.0 - 0.50 * meniscus_foam[:, :, None]) + foam_col[None, None, :] * (0.50 * meniscus_foam[:, :, None])

            # --- C. CRISP DELICATE RISING ALCHEMICAL BUBBLES (68 varied micro & medium bubbles!) ---
            rng = np.random.default_rng(15019)
            bub_rim = np.zeros_like(lu)
            bub_hi = np.zeros_like(lu)
            bub_dark = np.zeros_like(lu)
            bub_h = np.zeros_like(lu)

            for bi in range(68):
                bu = rng.uniform(0.02, 0.98)
                bv = rng.uniform(0.11, 0.53) if bi < 58 else rng.uniform(0.53, 0.63)
                br = rng.uniform(0.011, 0.022) if bi < 14 else rng.uniform(0.0045, 0.0115)
                du = np.abs(lu - bu)
                du = np.minimum(du, 1.0 - du)
                dv = (lv - bv) * 0.52
                dist = np.sqrt(du * du + dv * dv) / br
                inside_b = np.clip(1.0 - dist * dist, 0.0, 1.0)
                ring_b = np.exp(-(((dist - 0.88) / 0.14) ** 2))
                du_s = (lu - bu + br * 0.28)
                du_s = np.where(du_s > 0.5, du_s - 1.0, np.where(du_s < -0.5, du_s + 1.0, du_s))
                dv_s = (lv - bv - br * 0.34) * 0.52
                d_spec = np.sqrt(du_s * du_s + dv_s * dv_s) / (br * 0.30)
                spec_b = np.clip(1.0 - d_spec * d_spec, 0.0, 1.0)

                np.maximum(bub_rim, ring_b * 0.72 + inside_b * 0.16, out=bub_rim)
                np.maximum(bub_hi, spec_b * 0.95, out=bub_hi)
                np.maximum(bub_dark, np.clip(1.0 - (dist / 0.72) ** 2, 0.0, 1.0) * 0.42, out=bub_dark)
                np.maximum(bub_h, inside_b * 0.40, out=bub_h)

            col = col * (1.0 - bub_dark[:, :, None] * 0.45)
            col = np.clip(
                col
                + bub_rim[:, :, None] * np.array([0.34, 0.48, 0.08], dtype=np.float32)
                + bub_hi[:, :, None] * np.array([0.62, 0.72, 0.42], dtype=np.float32),
                0.0, 1.0,
            )

            # --- D. CRISP CURVED STUDIO-WINDOW GLASS REFLECTIONS ---
            win_l = np.exp(-(((sx + 0.58) / 0.12) ** 2 + ((sz - 0.38) / 0.25) ** 2 + ((sy + 0.52) / 0.40) ** 2))
            win_r = np.exp(-(((sx - 0.54) / 0.10) ** 2 + ((sz - 0.34) / 0.20) ** 2 + ((sy + 0.58) / 0.38) ** 2))
            win_bot = np.exp(-(((sx + 0.24) / 0.24) ** 2 + ((sz + 0.50) / 0.08) ** 2 + ((sy + 0.70) / 0.36) ** 2))
            win_bk = np.exp(-(((sx - 0.46) / 0.13) ** 2 + ((sz - 0.38) / 0.24) ** 2 + ((sy - 0.64) / 0.38) ** 2))
            mullion = 1.0 - 0.52 * np.exp(-(((sz - 0.38) / 0.022) ** 2))
            spec_raw = np.clip(win_l * mullion * 1.15 + win_r * 0.80 + win_bot * 0.52 + win_bk * 0.92, 0.0, 1.0)
            spec_sharp = np.clip((spec_raw - 0.26) / 0.42, 0.0, 1.0) ** 1.40

            col = col * (1.0 - spec_sharp[:, :, None] * 0.88) + np.array([0.97, 0.99, 0.96], dtype=np.float32) * (spec_sharp[:, :, None] * 0.88)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

            # ORM: Ultra-glossy glass (0.08 - 0.14)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * in_liquid, 0.84, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.135 - 0.045 * spec_sharp - 0.02 * meniscus_band, 0.08, 0.15)
            orm[y0:y1, x0:x1, 2] = np.clip(0.03 + 0.04 * (fresnel_fb ** 2), 0.0, 0.08)

            h_glass = 0.5 + 0.09 * meniscus_band * np.sin(14.0 * theta) + 0.05 * bub_h
            nrm[y0:y1, x0:x1] = _height_to_normal(h_glass, strength=0.60)

            # Emissive: Controlled luminous lime glow (preserves rich 3D spherical shading & grayscale depth!)
            potion_emi = (
                in_liquid[:, :, None] * np.array([0.11, 0.25, 0.015], dtype=np.float32) * (0.45 + 0.65 * caustic[:, :, None] + 0.45 * bot_glow[:, :, None])
                + meniscus_band[:, :, None] * np.array([0.24, 0.42, 0.05], dtype=np.float32)
                + bub_rim[:, :, None] * np.array([0.16, 0.28, 0.03], dtype=np.float32)
                + bub_hi[:, :, None] * np.array([0.24, 0.34, 0.14], dtype=np.float32)
                + spec_sharp[:, :, None] * np.array([0.14, 0.16, 0.14], dtype=np.float32)
            )
            emi[y0:y1, x0:x1] = np.clip(potion_emi, 0.0, 0.72)

        elif rect.role == "cork":
            # =================================================================
            # DRY POROUS MATTE BROWN CORK STOPPER (Roughness 0.86-0.96!)
            # =================================================================
            base_n = _smooth_noise_2d(lu, lv, seed=303, freq_u=6.0, freq_v=6.0)
            fine_n = _smooth_noise_2d(lu, lv, seed=304, freq_u=18.0, freq_v=14.0)

            rng = np.random.default_rng(7701)
            pits = np.zeros_like(lu)
            for _ in range(95):
                pu, pv = rng.uniform(0.0, 1.0), rng.uniform(0.0, 1.0)
                ru, rv = rng.uniform(0.011, 0.038), rng.uniform(0.008, 0.022)
                du = np.minimum(np.abs(lu - pu), 1.0 - np.abs(lu - pu))
                dv = np.abs(lv - pv)
                d = np.sqrt((du / ru) ** 2 + (dv / rv) ** 2)
                np.maximum(pits, np.clip(1.0 - d * d, 0.0, 1.0), out=pits)

            h_cork = np.clip(0.55 * base_n + 0.45 * fine_n - 0.55 * pits, 0.0, 1.0)

            cork_hi = np.array([0.58, 0.32, 0.18], dtype=np.float32)
            cork_mid = np.array([0.42, 0.19, 0.11], dtype=np.float32)
            cork_pit = np.array([0.18, 0.08, 0.04], dtype=np.float32)
            col = cork_mid[None, None, :] * (1.0 - 0.55 * base_n[:, :, None]) + cork_hi[None, None, :] * (0.55 * base_n[:, :, None])
            cap_stain = np.exp(-(((lv - 0.75) / 0.18) ** 2))
            col = col * (1.0 - 0.32 * cap_stain[:, :, None]) + np.array([0.40, 0.12, 0.08]) * (0.32 * cap_stain[:, :, None])
            col = col * (1.0 - 0.72 * pits[:, :, None]) + cork_pit[None, None, :] * (0.72 * pits[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.64 + 0.36 * h_cork, 0.56, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.94 - 0.06 * base_n + 0.04 * pits, 0.86, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_cork, strength=4.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "neck_glass":
            n1 = _smooth_noise_2d(lu, lv, seed=404, freq_u=5.0, freq_v=5.0)
            c_top = np.array([0.46, 0.15, 0.09], dtype=np.float32)
            c_mid = np.array([0.30, 0.10, 0.06], dtype=np.float32)
            c_bot = np.array([0.22, 0.28, 0.07], dtype=np.float32)
            col = c_mid[None, None, :] * (1.0 - 0.55 * n1[:, :, None]) + c_top[None, None, :] * (0.55 * n1[:, :, None])
            bot_mix = np.clip((0.26 - lv) / 0.24, 0.0, 1.0)
            col = col * (1.0 - 0.52 * bot_mix[:, :, None]) + c_bot[None, None, :] * (0.52 * bot_mix[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(n1, strength=1.2)
            emi[y0:y1, x0:x1] = bot_mix[:, :, None] * np.array([0.04, 0.10, 0.015], dtype=np.float32)

        elif rect.role == "ceramic_bowl":
            n1 = _smooth_noise_2d(lu, lv, seed=505, freq_u=5.0, freq_v=4.0)
            hi = np.array([0.48, 0.12, 0.08], dtype=np.float32)
            mid = np.array([0.32, 0.07, 0.05], dtype=np.float32)
            lo = np.array([0.14, 0.03, 0.02], dtype=np.float32)
            band = np.exp(-(((lv - 0.55) / 0.24) ** 2))
            col = lo[None, None, :] * (1.0 - 0.65 * lv[:, :, None]) + mid[None, None, :] * (0.65 * lv[:, :, None])
            col = col * (1.0 - 0.60 * band[:, :, None]) + hi[None, None, :] * (0.60 * band[:, :, None])
            col = np.clip(col * (0.90 + 0.20 * n1[:, :, None]), 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * lv, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(n1, strength=0.7)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "brass":
            n1 = _smooth_noise_2d(lu, lv, seed=600 + idx * 11, freq_u=7.0, freq_v=5.0)
            scratch = _smooth_noise_2d(lu, lv, seed=650 + idx * 7, freq_u=18.0, freq_v=4.0)
            h_m = np.clip(0.65 * n1 + 0.35 * scratch, 0.0, 1.0)
            patina = np.exp(-(((lv - 0.08) / 0.14) ** 2)) + np.exp(-(((lv - 0.92) / 0.14) ** 2))
            patina = np.clip(patina, 0.0, 1.0)

            gold_hi = np.array([0.88, 0.72, 0.30], dtype=np.float32)
            gold_lo = np.array([0.58, 0.43, 0.15], dtype=np.float32)
            dark_pat = np.array([0.28, 0.22, 0.09], dtype=np.float32)
            col = gold_lo[None, None, :] * (1.0 - h_m[:, :, None]) + gold_hi[None, None, :] * h_m[:, :, None]
            col = col * (1.0 - 0.42 * patina[:, :, None]) + dark_pat[None, None, :] * (0.42 * patina[:, :, None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * (1.0 - patina), 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.08 * h_m + 0.14 * patina, 0.22, 0.46)
            orm[y0:y1, x0:x1, 2] = np.clip(0.88 - 0.18 * patina, 0.68, 0.92)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=1.5)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "skin_face":
            # =================================================================
            # NATURAL WRINKLED WARM OCHRE-AMBER GOBLIN FACE (No harsh stripes!)
            # =================================================================
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            n_base = _smooth_noise_2d(lu, lv, seed=801, freq_u=6.0, freq_v=6.0)
            n_fine = _smooth_noise_2d(lu, lv, seed=802, freq_u=16.0, freq_v=16.0)
            # Subtle organic skin folds concentrated in normal map + gentle tonal shading
            wrinkle = 0.5 + 0.5 * np.sin(14.0 * sz + 5.0 * n_base + 2.5 * np.cos(4.0 * sx))
            h_skin = np.clip(0.30 * wrinkle + 0.42 * n_base + 0.28 * n_fine, 0.0, 1.0)

            skin_hi = np.array([0.74, 0.47, 0.26], dtype=np.float32)
            skin_mid = np.array([0.52, 0.27, 0.15], dtype=np.float32)
            skin_crevice = np.array([0.28, 0.12, 0.07], dtype=np.float32)

            col = skin_mid[None, None, :] * (1.0 - 0.56 * h_skin[:, :, None]) + skin_hi[None, None, :] * (0.56 * h_skin[:, :, None])
            # Soft crevice shading (not stripes!)
            groove = np.clip(1.0 - h_skin, 0.0, 1.0) ** 2.0
            col = col * (1.0 - 0.34 * groove[:, :, None]) + skin_crevice[None, None, :] * (0.34 * groove[:, :, None])

            # Warm coral-salmon upper lip margin around front lower mouth
            front = np.clip(-sy, 0.0, 1.0)
            lip_m = np.exp(-(((sz + 0.34) / 0.14) ** 2 + ((sx) / 0.56) ** 2)) * (front ** 1.5)
            lip_col = np.array([0.78, 0.36, 0.29], dtype=np.float32)
            col = col * (1.0 - 0.68 * lip_m[:, :, None]) + lip_col[None, None, :] * (0.68 * lip_m[:, :, None])

            mouth_dark = np.exp(-(((sz + 0.48) / 0.09) ** 2 + ((sx) / 0.50) ** 2)) * (front ** 1.5)
            col = col * (1.0 - 0.78 * mouth_dark[:, :, None])

            nos_l = np.exp(-(((sx + 0.08) / 0.05) ** 2 + ((sz + 0.04) / 0.045) ** 2)) * (front ** 2)
            nos_r = np.exp(-(((sx - 0.14) / 0.05) ** 2 + ((sz + 0.04) / 0.045) ** 2)) * (front ** 2)
            col = col * (1.0 - 0.75 * np.clip(nos_l + nos_r, 0.0, 1.0)[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_skin, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.64 - 0.14 * h_skin - 0.14 * lip_m, 0.40, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_skin, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "eye":
            # =================================================================
            # HUGE EXPRESSIVE BUG EYE: Large Sage-Green Iris + Deep Pupil + Glint!
            # =================================================================
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            r_gaze = np.sqrt(sx * sx + sz * sz)
            ang = np.arctan2(sz, sx)

            sclera = np.array([0.88, 0.85, 0.77], dtype=np.float32)
            sclera_edge = np.array([0.56, 0.36, 0.26], dtype=np.float32)
            edge_t = np.clip((r_gaze - 0.58) / 0.40, 0.0, 1.0)
            col = sclera[None, None, :] * (1.0 - 0.74 * edge_t[:, :, None]) + sclera_edge[None, None, :] * (0.74 * edge_t[:, :, None])

            # Larger bold sage-green radial iris (radius = 0.60, matches flask_imp.jpg!)
            iris_mask = _sigmoid((0.60 - r_gaze) * 28.0) * (front > 0.1).astype(np.float32)
            limbal = np.exp(-(((r_gaze - 0.57) / 0.055) ** 2)) * iris_mask
            fibers = 0.5 + 0.5 * np.sin(ang * 24.0 + 3.0 * np.sin(ang * 7.0))
            iris_lo = np.array([0.30, 0.42, 0.32], dtype=np.float32)
            iris_hi = np.array([0.62, 0.72, 0.56], dtype=np.float32)
            iris_col = iris_lo[None, None, :] * (1.0 - fibers[:, :, None]) + iris_hi[None, None, :] * fibers[:, :, None]
            iris_col = iris_col * (1.0 - 0.72 * limbal[:, :, None]) + np.array([0.08, 0.11, 0.08]) * (0.72 * limbal[:, :, None])
            col = col * (1.0 - iris_mask[:, :, None]) + iris_col * iris_mask[:, :, None]

            # Bold deep glossy black pupil (radius = 0.30)
            pupil_mask = _sigmoid((0.30 - r_gaze) * 38.0) * (front > 0.1).astype(np.float32)
            col = col * (1.0 - pupil_mask[:, :, None]) + np.array([0.015, 0.015, 0.02]) * pupil_mask[:, :, None]

            # Sharp bright white specular catchlights!
            glint1 = np.exp(-(((sx + 0.18) / 0.12) ** 2 + ((sz - 0.22) / 0.11) ** 2)) * (front > 0.3)
            glint2 = np.exp(-(((sx - 0.15) / 0.06) ** 2 + ((sz + 0.16) / 0.06) ** 2)) * (front > 0.3)
            glint = np.clip((glint1 * 1.25 + glint2 * 0.7 - 0.25) / 0.42, 0.0, 1.0)
            col = col * (1.0 - glint[:, :, None]) + np.array([1.0, 1.0, 1.0]) * glint[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(glint[:, :, None] * 0.62, 0.0, 0.72)

        elif rect.role == "tongue":
            n1 = _smooth_noise_2d(lu, lv, seed=909, freq_u=10.0, freq_v=14.0)
            groove = np.exp(-(((lv - 0.50) / 0.10) ** 2))
            pink_hi = np.array([0.88, 0.46, 0.40], dtype=np.float32)
            pink_mid = np.array([0.72, 0.29, 0.25], dtype=np.float32)
            pink_lo = np.array([0.46, 0.16, 0.14], dtype=np.float32)
            col = pink_mid[None, None, :] * (1.0 - 0.55 * n1[:, :, None]) + pink_hi[None, None, :] * (0.55 * n1[:, :, None])
            col = col * (1.0 - 0.42 * groove[:, :, None]) + pink_lo[None, None, :] * (0.42 * groove[:, :, None])
            tip_hi = np.clip((lu - 0.65) / 0.35, 0.0, 1.0)
            col = np.clip(col + tip_hi[:, :, None] * 0.06, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 - 0.18 * groove + 0.16 * n1, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.08 * tip_hi, 0.20, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(np.clip(n1 - 0.45 * groove, 0.0, 1.0), strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("skin_limb", "toe_claw"):
            n1 = _smooth_noise_2d(lu, lv, seed=1000 + idx * 13, freq_u=8.0, freq_v=10.0)
            sinew = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 6.0 + 0.4 * n1))
            h_l = np.clip(0.52 * sinew + 0.48 * n1, 0.0, 1.0)

            s_hi = np.array([0.74, 0.48, 0.25], dtype=np.float32)
            s_mid = np.array([0.50, 0.28, 0.14], dtype=np.float32)
            s_lo = np.array([0.28, 0.13, 0.06], dtype=np.float32)
            col = s_lo[None, None, :] * (1.0 - h_l[:, :, None]) + s_mid[None, None, :] * h_l[:, :, None]
            col = col * (1.0 - 0.42 * (h_l[:, :, None] ** 2)) + s_hi[None, None, :] * (0.42 * (h_l[:, :, None] ** 2))

            rough = np.clip(0.66 - 0.14 * h_l, 0.50, 0.72)
            if rect.role == "toe_claw":
                claw_m = _sigmoid((lu - 0.68) * 18.0)
                claw_col = np.array([0.84, 0.66, 0.32], dtype=np.float32)
                col = col * (1.0 - claw_m[:, :, None]) + claw_col[None, None, :] * claw_m[:, :, None]
                rough = rough * (1.0 - claw_m) + 0.28 * claw_m

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_l, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_l, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_FlaskImp)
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
    bsdf.inputs["Emission Strength"].default_value = 0.65

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale 2x5)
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

    world = bpy.data.worlds.new("FlaskImp_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.46, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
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
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 155.0, 1.4, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  92.0, 1.8, (0.94, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.30, 1.90), t, 125.0, 1.6, (0.98, 1.00, 0.95))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="flask_imp_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=52.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("portrait_3q", (-1.18, -1.42, 0.56), (0.0, 0.0, 0.49), lens=50.0)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    im_back_3q = render_view("side_back", (1.25, 1.38, 0.62), (0.0, 0.0, 0.49), lens=50.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "flask_imp":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find flask_imp in station.glb"

    verts = [Vector(v.co) for v in orig_obj.data.vertices]
    bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
    bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for v in orig_obj.data.vertices:
        v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
    orig_obj.data.update()
    orig_obj.name = "orig_flask_imp"

    existing = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.data.objects if o not in existing and o.type == "MESH"]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.52
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.0)
    new_obj.scale = (1.0, 1.0, 1.0)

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
        for txt, cx_i in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_i - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 24, 20), outline=(120, 168, 92))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 252, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Station ({ORIG_STATION_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Station (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (flask_imp.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 24, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 36, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(116, 168, 86), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_STATION_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Flask Imp / Vesselwraith (flask_imp, Gallery #15, Gloop Lab) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(244, 252, 238), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(186, 206, 174), font=f_sub,
    )

    row_meta = [
        ("COLOR", (52, 82, 42), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 250, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 42, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(236, 246, 230), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(84, 108, 72), width=1)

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

    print("[1/6] Building clean low-poly Flask Imp (Vesselwraith) mesh...")
    obj, atlas, shells_info = build_flask_imp_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 GLB...")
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
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Vesselwraith (Flask Imp)",
        "gallery_source": "#15",
        "scale_tier": "mini",
        "department": "Gloop Lab",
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
        "comparison_vs_station_glb": {
            "original_triangles": ORIG_STATION_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_STATION_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_STATION_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
