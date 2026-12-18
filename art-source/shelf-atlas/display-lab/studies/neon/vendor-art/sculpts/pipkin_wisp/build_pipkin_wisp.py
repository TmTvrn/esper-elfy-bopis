#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Pipkin Wisp (pipkin_wisp, Gallery #42, Theater)

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for pipkin_wisp:
  - Target budget: ~1,800-3,200 tris (aiming ~1,970 tris vs 2,086 packed collectibles.glb tris)
  - 1 OPAQUE PBR material (M_PipkinWisp), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "pipkin_wisp"
  - Exact extras: {"model": "pipkin_wisp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to pipkin_wisp.jpg & collectibles.glb footprint (~0.74 x 0.57 x 1.00):
      1. Stylized faceted crystal-flame teardrop body widest at mid-belly, tapering cleanly
         to a grounded pointed crystal tail tip at Z_min == 0.0
      2. Bold curling top flame-wisp hook tendril sweeping upward and hooking inward to +X
      3. Two chunky faceted crystal diamond-nubbin arms emerging from left & right flanks
      4. Luminous frosty ice-cyan crystal surface wrapped in crisp helical cobalt-blue
         energy ribbons with crystal-facet shading & glowing wisp emissive accents
      5. Expressive slanted impish midnight-indigo eyes with glowing violet lower irises,
         big crisp white catchlights, mischievous smirk, & grounded white snaggletooth fang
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/pipkin_wisp"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/pipkin_wisp.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "pipkin_wisp"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PipkinWisp"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_COLLECTIBLES_TRIS = 2086
ORIG_COLLECTIBLES_DIMS = [0.7397, 0.5721, 1.0]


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

    def add_crystal_lathe(self, name: str, role: str, center, profile_rz: list[tuple[float, float]],
                          segs: int, rect: AtlasRect, scale_xy=(1.0, 1.0),
                          rot_euler=(0.0, 0.0, 0.0), facet_sides: int = 0, facet_blend: float = 0.0,
                          smooth: bool = False):
        assert len(profile_rz) >= 4
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy = scale_xy

        def poly_radius(theta: float) -> float:
            if facet_sides <= 0 or facet_blend <= 0.0:
                return 1.0
            step = 2.0 * math.pi / facet_sides
            rel = ((theta + math.pi * 0.5 + step * 0.5) % step) - step * 0.5
            r_poly = math.cos(step * 0.5) / max(0.35, math.cos(rel))
            return (1.0 - facet_blend) + facet_blend * r_poly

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
                pr = rad * poly_radius(theta)
                row.append(len(verts))
                verts.append(xform(pr * math.cos(theta), pr * math.sin(theta), zl))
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_fn=None, smooth: bool = True):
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
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, smooth: bool = False):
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

        verts, rings_idx = [], []

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.85))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.45) + (n_s * math.cos(th) + b_s * math.sin(th)) * (r_s * 0.72)
            mid_s.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.45) + (n_e * math.cos(th) + b_e * math.sin(th)) * (r_e * 0.72)
            mid_e.append(len(verts))
            verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 1.15))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Pipkin Wisp Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_pipkin_wisp_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Huge Texel Density on Hero Crystal Body, Curl, Arms & Eyes!)
    # =========================================================================
    r_body = reg(AtlasRect("wisp_body", "wisp_body", 0.010, 0.360, 0.630, 0.990))
    r_curl = reg(AtlasRect("wisp_curl", "wisp_curl", 0.648, 0.520, 0.990, 0.990))
    r_arm_l = reg(AtlasRect("arm_left", "wisp_arm", 0.648, 0.270, 0.990, 0.505))
    r_arm_r = reg(AtlasRect("arm_right", "wisp_arm", 0.648, 0.015, 0.990, 0.255))
    r_eye_l = reg(AtlasRect("eye_left", "wisp_eye", 0.010, 0.015, 0.260, 0.340, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_right", "wisp_eye", 0.275, 0.015, 0.525, 0.340, {"side": "R"}))
    r_fang = reg(AtlasRect("wisp_fang", "wisp_fang", 0.540, 0.015, 0.635, 0.340))

    # =========================================================================
    # 1. HERO PLUMP FACETED CRYSTAL-FLAME TEARDROP BODY (Z = 0.00 to 0.78)
    # =========================================================================
    # 24 segments -> 12 beveled crystal prism planes with crisp diamond-teardrop volume!
    # 18 vertical steps (19 profile points): 24*2 + 24*16*2 = 816 tris!
    body_profile = [
        (0.000, 0.780),   # 0 top crown apex (nested into curl)
        (0.068, 0.745),   # 1
        (0.102, 0.695),   # 2
        (0.138, 0.640),   # 3
        (0.176, 0.580),   # 4
        (0.214, 0.520),   # 5
        (0.252, 0.460),   # 6
        (0.282, 0.400),   # 7 widest crystal girdle!
        (0.292, 0.348),   # 8 plump lower-mid crystal belly!
        (0.280, 0.295),   # 9
        (0.252, 0.242),   # 10
        (0.214, 0.190),   # 11
        (0.172, 0.142),   # 12
        (0.130, 0.100),   # 13
        (0.090, 0.064),   # 14
        (0.054, 0.034),   # 15
        (0.024, 0.012),   # 16
        (0.000, 0.000),   # 17 grounded pointed crystal flame tail tip!
    ]
    mb.add_crystal_lathe(
        "wisp_body", "wisp_body", center=(0.0, 0.0, 0.0),
        profile_rz=body_profile, segs=24, rect=r_body,
        scale_xy=(1.02, 0.96), facet_sides=12, facet_blend=0.72, smooth=False,
    )

    # =========================================================================
    # 2. BOLD CHUNKY CURLING TOP FLAME-WISP HOOK TENDRIL (Matches pipkin_wisp.jpg!)
    # =========================================================================
    # 12 segs x 13 spine pts -> 384 tris
    curl_pts = [
        (0.000,  0.000, 0.670),
        (0.006,  0.002, 0.720),
        (0.018,  0.005, 0.772),
        (0.036,  0.009, 0.824),
        (0.062,  0.011, 0.876),
        (0.096,  0.010, 0.922),
        (0.136,  0.006, 0.952),
        (0.178,  0.000, 0.958),
        (0.214, -0.007, 0.938),
        (0.232, -0.014, 0.902),
        (0.224, -0.019, 0.866),
        (0.196, -0.022, 0.848),
        (0.176, -0.022, 0.852),
    ]
    curl_rads = [0.104, 0.088, 0.072, 0.060, 0.051, 0.044, 0.038, 0.033, 0.027, 0.022, 0.017, 0.013, 0.010]
    mb.add_tube("wisp_curl", "wisp_curl", curl_pts, curl_rads, segs=12, rect=r_curl, smooth=False)

    # =========================================================================
    # 3. TWO CHUNKY FACETED CRYSTAL DIAMOND-NUBBIN ARMS (-X and +X flanks!)
    # =========================================================================
    arm_profile = [
        (0.000, +0.168),
        (0.044, +0.136),
        (0.072, +0.086),
        (0.066, +0.038),
        (0.054, -0.008),
        (0.040, -0.048),
        (0.000, -0.066),
    ]
    l_dir = Vector((-0.90, -0.22, -0.34)).normalized()
    l_q = Vector((0, 0, 1)).rotation_difference(l_dir)
    mb.add_crystal_lathe(
        "arm_left", "wisp_arm", center=(-0.242, -0.032, 0.286),
        profile_rz=arm_profile, segs=12, rect=r_arm_l,
        scale_xy=(1.05, 0.88), rot_euler=l_q.to_euler(),
        facet_sides=6, facet_blend=0.82, smooth=False,
    )

    r_dir = Vector((+0.90, -0.22, -0.34)).normalized()
    r_q = Vector((0, 0, 1)).rotation_difference(r_dir)
    mb.add_crystal_lathe(
        "arm_right", "wisp_arm", center=(+0.242, -0.032, 0.286),
        profile_rz=arm_profile, segs=12, rect=r_arm_r,
        scale_xy=(1.05, 0.88), rot_euler=r_q.to_euler(),
        facet_sides=6, facet_blend=0.82, smooth=False,
    )

    # =========================================================================
    # 4. CHEEKY SLANTED IMPISH EYES + GROUNDED WHITE SNAGGLETOOTH FANG!
    # =========================================================================
    # Iconic sharp mischievous angled wedge-eyes matching pipkin_wisp.jpg!
    def make_imp_eye_deform(sgn_x: float):
        def deform(p: Vector, q: Vector) -> Vector:
            out = q.copy()
            # outer_t = +1 on outer edge of eye, -1 on inner (nose-bridge) edge
            outer_t = p.x * sgn_x
            # Strong impish brow slant: outer top corner sweeps sharply UP-OUTWARD,
            # inner top brow cuts DOWN toward the center bridge!
            if p.z > -0.1:
                top_f = max(0.0, (p.z + 0.1) / 1.1)
                out.z += 0.034 * outer_t * (top_f ** 1.15)
                out.x += sgn_x * 0.012 * max(0.0, outer_t) * top_f
            # Sleek slightly curved cheek base
            if p.z < -0.2:
                out.z *= 0.86
                out.z += 0.008 * outer_t * (-p.z)
            return out
        return deform

    # Embedded cleanly into front-left & front-right facets (r_body at z=0.38 is ~0.280 -> surface y ~ -0.248!)
    mb.add_sphere(
        "eye_left", "wisp_eye", center=(-0.114, -0.236, 0.392),
        radius=0.078, segs=16, rings=8, rect=r_eye_l,
        scale_xyz=(0.98, 0.32, 0.86),
        rot_euler=(math.radians(-6.0), math.radians(-6.0), math.radians(-22.0)),
        deform_fn=make_imp_eye_deform(-1.0), smooth=True,
    )

    mb.add_sphere(
        "eye_right", "wisp_eye", center=(+0.114, -0.236, 0.392),
        radius=0.078, segs=16, rings=8, rect=r_eye_r,
        scale_xyz=(0.98, 0.32, 0.86),
        rot_euler=(math.radians(-6.0), math.radians(+6.0), math.radians(+22.0)),
        deform_fn=make_imp_eye_deform(+1.0), smooth=True,
    )

    # Adorable tiny white crystal snaggletooth fang firmly anchored INSIDE front mouth wall!
    # At z=0.256, body surface front y is ~ -0.242 -> place fang center at y=-0.238 extending back to -0.218!
    fang_profile = [
        (0.000, +0.026),
        (0.020, +0.016),
        (0.016, -0.006),
        (0.007, -0.024),
        (0.000, -0.034),
    ]
    mb.add_crystal_lathe(
        "wisp_fang", "wisp_fang", center=(+0.036, -0.240, 0.256),
        profile_rz=fang_profile, segs=6, rect=r_fang,
        scale_xy=(0.95, 1.35), rot_euler=(math.radians(16.0), 0.0, math.radians(-6.0)),
        smooth=False,
    )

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

    alb = np.full((H, W, 3), 0.72, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.24
    orm[:, :, 2] = 0.04
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    # Luminous bright frosted ice-cyan & electric periwinkle-cobalt palette (matching pipkin_wisp.jpg!)
    ice_hi   = np.array([0.82, 0.99, 1.00], dtype=np.float32)
    ice_mid  = np.array([0.56, 0.94, 1.00], dtype=np.float32)
    ice_lo   = np.array([0.34, 0.78, 0.92], dtype=np.float32)
    cobalt_h = np.array([0.32, 0.50, 0.98], dtype=np.float32)
    cobalt_d = np.array([0.20, 0.34, 0.90], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "wisp_body":
            n1 = _smooth_noise_2d(lu, lv, seed=4201, freq_u=6.0, freq_v=5.0)
            n2 = _smooth_noise_2d(lu, lv, seed=4202, freq_u=14.0, freq_v=12.0)
            frost = np.clip(0.62 * n1 + 0.38 * n2, 0.0, 1.0)

            col = (
                ice_lo[None, None, :] * (1.0 - np.clip(lv * 1.15, 0.0, 1.0)[:, :, None])
                + ice_mid[None, None, :] * np.clip(lv * 1.15, 0.0, 1.0)[:, :, None]
            )
            crown_hi = np.clip((lv - 0.36) / 0.64, 0.0, 1.0) * (0.55 + 0.45 * frost)
            col = col * (1.0 - 0.52 * crown_hi[:, :, None]) + ice_hi[None, None, :] * (0.52 * crown_hi[:, :, None])

            # Crisp helical diagonal cobalt-blue energy ribbons wrapping cleanly 360 deg!
            theta = (lu - 0.5) * 2.0 * math.pi
            helix_phase = 3.4 * (lv * 2.0 * math.pi) - 1.5 * theta + 0.48 * np.sin(2.0 * theta + 3.0 * lv) + 0.28 * (n1 - 0.5)
            wave = np.sin(helix_phase)
            stripe = _sigmoid((wave - 0.56) * 18.0)

            # Clear face window so eyes & cheeky grin pop with 100% clarity!
            face_clear = np.exp(-(((lu - 0.50) / 0.14) ** 2 + ((lv - 0.45) / 0.15) ** 2))
            stripe = stripe * (1.0 - 0.90 * face_clear)

            stripe_col = cobalt_d[None, None, :] * (1.0 - 0.55 * frost[:, :, None]) + cobalt_h[None, None, :] * (0.55 * frost[:, :, None])
            col = col * (1.0 - stripe[:, :, None]) + stripe_col * stripe[:, :, None]

            facet_edge = np.exp(-((np.abs(((lu * 12.0) % 1.0) - 0.5) - 0.46) / 0.05) ** 2)
            col = np.clip(col + facet_edge[:, :, None] * np.array([0.10, 0.14, 0.14], dtype=np.float32), 0.0, 1.0)

            # Painted cheeky mischievous grin right around z=0.270!
            # Exact ring lv check for 17-step body_profile:
            # idx 9 (z=0.295) -> lv = 1 - 9/17 = 0.471
            # idx 10 (z=0.242) -> lv = 1 - 10/17 = 0.412 -> z=0.268 sits at lv = 0.440!
            du_m = (lu - 0.500) / 0.042
            smile_v = 0.440 + 0.009 * (du_m ** 2) + 0.004 * du_m
            mouth_line = np.exp(-(((lv - smile_v) / 0.0072) ** 2)) * _sigmoid((1.05 - np.abs(du_m)) * 18.0)
            corner_l = np.exp(-(((lu - 0.458) / 0.0075) ** 2 + ((lv - 0.448) / 0.0085) ** 2))
            # Crisp dark outline backdrop right behind the white fang on viewer's right (lu ~ 0.522)
            fang_bg = np.exp(-(((lu - 0.522) / 0.011) ** 2 + ((lv - 0.432) / 0.012) ** 2))
            mouth_mask = np.clip(mouth_line + corner_l * 0.90 + fang_bg * 0.85, 0.0, 1.0)
            mouth_col = np.array([0.07, 0.04, 0.16], dtype=np.float32)
            col = col * (1.0 - mouth_mask[:, :, None]) + mouth_col[None, None, :] * mouth_mask[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 + 0.08 * frost, 0.88, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.06 * facet_edge + 0.05 * stripe, 0.16, 0.34)
            orm[y0:y1, x0:x1, 2] = np.clip(0.04 + 0.04 * facet_edge, 0.02, 0.10)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.18 * frost + 0.14 * stripe, strength=0.85)

            # Luminous frosted ice-wisp emissive glow (bright & airy like pipkin_wisp.jpg!)
            emi_base = (
                col * (0.34 + 0.14 * stripe[:, :, None] + 0.14 * crown_hi[:, :, None])
                * (1.0 - mouth_mask[:, :, None])
            )
            emi[y0:y1, x0:x1] = np.clip(emi_base, 0.0, 0.65)

        elif rect.role == "wisp_curl":
            n1 = _smooth_noise_2d(lu, lv, seed=4301, freq_u=6.0, freq_v=6.0)
            helix = np.sin(2.0 * math.pi * (lu * 3.0 + lv * 1.0) + 0.35 * n1)
            stripe = _sigmoid((helix - 0.32) * 16.0)

            base_col = ice_mid[None, None, :] * (1.0 - 0.55 * lu[:, :, None]) + ice_hi[None, None, :] * (0.55 * lu[:, :, None])
            s_col = cobalt_d[None, None, :] * (1.0 - 0.5 * n1[:, :, None]) + cobalt_h[None, None, :] * (0.5 * n1[:, :, None])
            col = base_col * (1.0 - stripe[:, :, None]) + s_col * stripe[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.16 * n1 + 0.14 * stripe, strength=0.8)
            emi[y0:y1, x0:x1] = np.clip(col * (0.36 + 0.14 * stripe[:, :, None]), 0.0, 0.64)

        elif rect.role == "wisp_arm":
            n1 = _smooth_noise_2d(lu, lv, seed=4400 + idx, freq_u=6.0, freq_v=6.0)
            tip_t = np.clip(lv, 0.0, 1.0)
            col = ice_lo[None, None, :] * (1.0 - tip_t[:, :, None]) + ice_hi[None, None, :] * tip_t[:, :, None]
            base_band = np.exp(-(((lv - 0.24) / 0.12) ** 2))
            col = col * (1.0 - 0.42 * base_band[:, :, None]) + cobalt_h[None, None, :] * (0.42 * base_band[:, :, None])
            col = np.clip(col * (0.94 + 0.10 * n1[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.20
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.16 * n1, strength=0.7)
            emi[y0:y1, x0:x1] = np.clip(col * (0.32 + 0.12 * tip_t[:, :, None]), 0.0, 0.56)

        elif rect.role == "wisp_eye":
            # =================================================================
            # IMPISH MIDNIGHT-INDIGO & GLOWING VIOLET EYE + BIG CRISP WHITE SPARKLE!
            # =================================================================
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            side_sgn = -1.0 if rect.meta.get("side") == "L" else +1.0

            deep_ink = np.array([0.07, 0.04, 0.15], dtype=np.float32)
            mid_vio  = np.array([0.28, 0.12, 0.48], dtype=np.float32)
            glow_vio = np.array([0.50, 0.20, 0.80], dtype=np.float32)

            iris_crescent = np.exp(-(((sx) / 0.58) ** 2 + ((sz + 0.36) / 0.34) ** 2)) * (front ** 0.8)
            col = deep_ink[None, None, :] * (1.0 - 0.80 * iris_crescent[:, :, None]) + mid_vio[None, None, :] * (0.80 * iris_crescent[:, :, None])
            lower_glow = np.exp(-(((sx) / 0.40) ** 2 + ((sz + 0.42) / 0.20) ** 2)) * (front ** 1.0)
            col = col * (1.0 - 0.65 * lower_glow[:, :, None]) + glow_vio[None, None, :] * (0.65 * lower_glow[:, :, None])

            # Bold big crisp white sparkle catchlight (matches pipkin_wisp.jpg!)
            gx_off = -0.06 * side_sgn
            glint_main = np.exp(-(((sx - gx_off) / 0.28) ** 2 + ((sz - 0.12) / 0.30) ** 2)) * (front > 0.22)
            glint_sharp = _sigmoid((glint_main - 0.46) * 20.0)
            col = col * (1.0 - glint_sharp[:, :, None]) + np.array([0.99, 1.00, 1.00], dtype=np.float32) * glint_sharp[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.07
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                glow_vio[None, None, :] * (0.52 * lower_glow[:, :, None])
                + np.array([0.98, 0.99, 1.00], dtype=np.float32)[None, None, :] * (0.94 * glint_sharp[:, :, None]),
                0.0, 0.98,
            )

        elif rect.role == "wisp_fang":
            gum = np.clip((lv - 0.76) / 0.24, 0.0, 1.0)
            col = np.array([0.99, 0.99, 1.00], dtype=np.float32)[None, None, :] * (1.0 - 0.65 * gum[:, :, None]) \
                + np.array([0.10, 0.06, 0.20], dtype=np.float32)[None, None, :] * (0.65 * gum[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.18
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = col * 0.45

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
# Single OPAQUE PBR Material (M_PipkinWisp)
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
    nrm_node.inputs["Strength"].default_value = 0.72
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

    world = bpy.data.worlds.new("PipkinWisp_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.46, 0.52, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 150.0, 1.4, (0.98, 0.99, 1.0))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  90.0, 1.8, (0.92, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.30, 1.90), t, 125.0, 1.6, (0.94, 0.98, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (0.95, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="pipkin_wisp_proof_"))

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

    im_3q = render_view("portrait_3q", (0.68, -1.72, 0.56), (0.0, 0.0, 0.48), lens=50.0)
    im_front = render_view("front", (0.0, -1.85, 0.50), (0.0, 0.0, 0.48), lens=50.0)
    im_back_3q = render_view("side_back", (-1.30, 1.35, 0.62), (0.0, 0.0, 0.48), lens=50.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name == "pipkin_wisp":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find pipkin_wisp in collectibles.glb"

    verts = [Vector(v.co) for v in orig_obj.data.vertices]
    bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
    bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for v in orig_obj.data.vertices:
        v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
    orig_obj.data.update()
    orig_obj.name = "orig_pipkin_wisp"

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

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.20, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.13, 0.14, 0.19), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.15, 0.16, 0.22), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(16, 26, 38), outline=(92, 198, 232))
            draw.text((x0 + 7, y0 + 3), txt, fill=(238, 250, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_COLLECTIBLES_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (pipkin_wisp.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (14, 22, 32))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(18, 34, 52))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(86, 196, 236), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_COLLECTIBLES_TRIS) * 100.0
    sign = "-" if red_pct >= 0 else "+"
    draw.text(
        (16, 10),
        f"Pipkin Wisp (pipkin_wisp, Gallery #42, Theater) — {tri_count:,} tris ({sign}{abs(red_pct):.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(238, 250, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(176, 214, 234), font=f_sub,
    )

    row_meta = [
        ("COLOR", (32, 92, 134), 1),
        ("GRAYSCALE (Rec.709)", (54, 60, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(238, 250, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(22, 38, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(232, 246, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(72, 126, 158), width=1)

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

    print("[1/6] Building clean low-poly Pipkin Wisp mesh...")
    obj, atlas, shells_info = build_pipkin_wisp_mesh()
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
        "display_name": "Pipkin Wisp",
        "gallery_source": "#42",
        "department": "Theater",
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
        "comparison_vs_collectibles_glb": {
            "original_triangles": ORIG_COLLECTIBLES_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_COLLECTIBLES_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_COLLECTIBLES_DIMS,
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
