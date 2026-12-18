#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Cindermaw (magma_boulder, Gallery Source #8, mini, Sky Forge)
"A glowing orange grin cuts across a round lump of basalt"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for magma_boulder:
  - Target budget: ~1,600-3,200 tris (mini scale; vs 4,606 raw tris in station.glb)
  - 1 OPAQUE PBR material (M_MagmaBoulder), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "magma_boulder"
  - Extras: {"model": "magma_boulder", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching magma_boulder.jpg & station.glb shelf footprint (~0.92 x 0.86 x 1.00):
      1. Deeply recessed faceted molten-furnace core & wide blazing orange-gold grin (-Y)
      2. 21 chiseled Voronoi-faceted dark basalt armor plates with crisp glowing lava fissures
      3. Broad interlocking jagged upper (5) & lower (5) basalt fangs cutting across the furnace maw
      4. Dark crusted viscous molten-lava brow apron & glowing orange bulbous dripping tendrils
      5. Two fierce glowing slanted amber-gold furnace eyes tucked cleanly beneath the angry brow
      6. Three stocky flat-grounded faceted basalt tripod legs with razor-sharp glowing Y-cracks
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/magma_boulder"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/magma_boulder.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "magma_boulder"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_MagmaBoulder"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 4606
ORIG_UNIQUE_TRIS = 2303
ORIG_DIMS = [0.922452, 0.863491, 1.0]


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
# Spherical Voronoi Helper (Clean Convex Polygonal Basalt Rock Plates)
# ---------------------------------------------------------------------------
def build_tangent_frame(normal: Vector) -> tuple[Vector, Vector]:
    n = normal.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    t1 = (ref - n * ref.dot(n)).normalized()
    t2 = n.cross(t1).normalized()
    return t1, t2


def clip_poly_halfplane(poly: list[tuple[float, float]], a: float, b: float, c: float) -> list[tuple[float, float]]:
    if not poly:
        return []
    out = []
    n = len(poly)
    for i in range(n):
        p = poly[i]
        q = poly[(i + 1) % n]
        dp = a * p[0] + b * p[1] - c
        dq = a * q[0] + b * q[1] - c
        if dp <= 1e-10:
            out.append(p)
            if dq > 1e-10:
                t = dp / (dp - dq)
                out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        elif dq <= 1e-10:
            t = dp / (dp - dq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def compute_spherical_voronoi_cell(seed_idx: int, seeds: list[Vector],
                                   inset_frac: float = 0.072,
                                   min_edge_len: float = 0.13) -> list[Vector]:
    s = seeds[seed_idx].normalized()
    t1, t2 = build_tangent_frame(s)

    R = 1.4
    poly = [(-R, -R), (R, -R), (R, R), (-R, R)]
    for j, sj in enumerate(seeds):
        if j == seed_idx:
            continue
        sj_n = sj.normalized()
        d = sj_n - s
        a = t1.dot(d)
        b = t2.dot(d)
        c = 1.0 - s.dot(sj_n)
        if abs(a) + abs(b) < 1e-9:
            continue
        poly = clip_poly_halfplane(poly, a, b, c)
        if len(poly) < 3:
            return []

    pts_3d = [(s + t1 * x + t2 * y).normalized() for (x, y) in poly]

    cleaned = list(pts_3d)
    for _ in range(4):
        if len(cleaned) <= 4:
            break
        merged = []
        i = 0
        while i < len(cleaned):
            p = cleaned[i]
            q = cleaned[(i + 1) % len(cleaned)]
            if (p - q).length < min_edge_len and len(cleaned) > 4:
                merged.append((p + q).normalized())
                i += 2
            else:
                merged.append(p)
                i += 1
        if len(merged) == len(cleaned):
            break
        cleaned = merged

    if len(cleaned) < 3:
        return []

    cent = Vector((0.0, 0.0, 0.0))
    for p in cleaned:
        cent += p
    cent.normalize()

    inset_pts = [p.lerp(cent, inset_frac).normalized() for p in cleaned]

    if len(inset_pts) >= 3:
        e1 = inset_pts[1] - inset_pts[0]
        e2 = inset_pts[2] - inset_pts[0]
        if e1.cross(e2).dot(cent) < 0.0:
            inset_pts.reverse()

    return inset_pts


# ---------------------------------------------------------------------------
# Ellipsoid & Mouth Cavity Shape Field (Low-Slung Stocky Boulder Proportions)
# ---------------------------------------------------------------------------
BODY_CENTER = Vector((0.0, 0.02, 0.535))
BODY_RADII = Vector((0.398, 0.372, 0.382))


def ellipsoid_radius_in_dir(u: Vector) -> float:
    d = u.normalized()
    inv_r2 = (d.x / BODY_RADII.x) ** 2 + (d.y / BODY_RADII.y) ** 2 + (d.z / BODY_RADII.z) ** 2
    return 1.0 / math.sqrt(max(1e-8, inv_r2))


def mouth_cavern_factor(u: Vector) -> float:
    """
    Returns [0, 1] depth factor for the wide blazing furnace mouth opening on -Y.
    Matches magma_boulder.jpg: wide fierce grin cutting across the lower-front face.
    """
    d = u.normalized()
    if d.y >= 0.05:
        return 0.0
    az = math.atan2(d.x, -d.y)
    el = math.asin(max(-1.0, min(1.0, d.z)))

    el_center = -0.19 + 0.09 * math.cos(az * 1.45)
    half_w = 0.83
    half_h = 0.45

    nx = az / half_w
    ny = (el - el_center) / half_h
    q = (abs(nx) ** 2.5 + abs(ny) ** 2.1) ** (1.0 / 2.3)
    if q >= 1.0:
        return 0.0
    t = 1.0 - q
    return float((t ** 0.70) * (1.0 - 0.10 * q))


def core_surface_radius(u: Vector) -> float:
    """Exact star-shaped radial surface radius of magma_core along unit vector u."""
    d = u.normalized()
    r = ellipsoid_radius_in_dir(d)
    lump = (
        0.011 * math.sin(3.2 * d.x + 2.4 * d.z)
        + 0.009 * math.cos(3.8 * d.y - 2.6 * d.x)
    )
    r += lump
    mf = mouth_cavern_factor(d)
    # Add subtle faceted crystalline texture inside the recessed furnace cavern!
    if mf > 0.08:
        crystal = 0.015 * math.sin(11.0 * d.x + 7.5 * d.z) * math.cos(9.5 * d.z - 6.0 * d.x)
        r += crystal * mf
    r -= 0.245 * mf
    return max(0.115, r)


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero/degenerate volume ({vol})"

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

    def add_star_sphere(self, name: str, role: str, center: Vector, radius_fn,
                        segs: int, rings: int, rect: AtlasRect, smooth: bool = False):
        verts = []
        north_dir = Vector((0.0, 0.0, 1.0))
        south_dir = Vector((0.0, 0.0, -1.0))
        verts.append(center + north_dir * radius_fn(north_dir))
        verts.append(center + south_dir * radius_fn(south_dir))

        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                d = Vector((sp * math.cos(theta), sp * math.sin(theta), cp)).normalized()
                row.append(len(verts))
                verts.append(center + d * radius_fn(d))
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
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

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
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_basalt_plate(self, name: str, role: str, poly_dirs: list[Vector],
                         rect: AtlasRect, thickness: float = 0.068,
                         crown_inset: float = 0.34, seed_id: int = 0,
                         apex_lift: float = 0.022, root_embed: float = 0.048):
        k = len(poly_dirs)
        assert k >= 3

        cent = Vector((0.0, 0.0, 0.0))
        for d in poly_dirs:
            cent += d
        cent.normalize()
        t1, t2 = build_tangent_frame(cent)

        rng = np.random.default_rng(1000 + seed_id * 37)
        ang_off = rng.uniform(0.0, 2.0 * math.pi)
        mag_off = rng.uniform(0.025, 0.065)
        apex_dir = (cent + (t1 * math.cos(ang_off) + t2 * math.sin(ang_off)) * mag_off).normalized()

        def base_r(u_dir: Vector) -> float:
            r_ell = ellipsoid_radius_in_dir(u_dir)
            mf = mouth_cavern_factor(u_dir)
            return max(0.15, r_ell - 0.075 * mf)

        verts = []
        r_apex = base_r(apex_dir) + thickness + apex_lift
        verts.append(BODY_CENTER + apex_dir * r_apex)

        crown_idx = []
        for d in poly_dirs:
            cd = d.lerp(cent, crown_inset).normalized()
            jitter = float(rng.uniform(-0.008, 0.010))
            crown_idx.append(len(verts))
            verts.append(BODY_CENTER + cd * (base_r(cd) + thickness + jitter))

        shoulder_idx = []
        for d in poly_dirs:
            jitter = float(rng.uniform(-0.004, 0.005))
            shoulder_idx.append(len(verts))
            verts.append(BODY_CENTER + d * (base_r(d) + thickness * 0.42 + jitter))

        root_idx = []
        for d in poly_dirs:
            rd = d.lerp(cent, 0.14).normalized()
            root_idx.append(len(verts))
            verts.append(BODY_CENTER + rd * max(0.11, base_r(rd) - root_embed))

        root_ctr_idx = len(verts)
        verts.append(BODY_CENTER + cent * max(0.10, base_r(cent) - root_embed - 0.012))

        uv_angles = [2.0 * math.pi * i / k for i in range(k)]

        def outer_uv(rad: float, ang: float) -> tuple[float, float]:
            return (0.37 + rad * math.cos(ang), 0.50 + rad * math.sin(ang))

        def inner_uv(rad: float, ang: float) -> tuple[float, float]:
            return (0.87 + rad * math.cos(ang), 0.50 + rad * math.sin(ang))

        uv_apex = (0.37, 0.50)
        uv_crown = [outer_uv(0.17, a) for a in uv_angles]
        uv_shoulder = [outer_uv(0.275, a) for a in uv_angles]
        uv_root_out = [outer_uv(0.34, a) for a in uv_angles]
        uv_root_in = [inner_uv(0.095, a) for a in uv_angles]
        uv_root_ctr = (0.87, 0.50)

        tris, uvs = [], []
        for i in range(k):
            inext = (i + 1) % k
            tris.append((0, crown_idx[i], crown_idx[inext]))
            uvs.append((uv_apex, uv_crown[i], uv_crown[inext]))

            c0, c1 = crown_idx[i], crown_idx[inext]
            s0, s1 = shoulder_idx[i], shoulder_idx[inext]
            tris.append((c0, s0, s1))
            uvs.append((uv_crown[i], uv_shoulder[i], uv_shoulder[inext]))
            tris.append((c0, s1, c1))
            uvs.append((uv_crown[i], uv_shoulder[inext], uv_crown[inext]))

            r0, r1 = root_idx[i], root_idx[inext]
            tris.append((s0, r0, r1))
            uvs.append((uv_shoulder[i], uv_root_out[i], uv_root_out[inext]))
            tris.append((s0, r1, s1))
            uvs.append((uv_shoulder[i], uv_root_out[inext], uv_shoulder[inext]))

            tris.append((root_ctr_idx, r1, r0))
            uvs.append((uv_root_ctr, uv_root_in[inext], uv_root_in[i]))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_fang_tooth(self, name: str, role: str, base_center: Vector,
                       tip_point: Vector, out_dir: Vector,
                       half_w: float, half_d: float, rect: AtlasRect):
        """
        Broad, chunky 5-sided chiseled basalt rock fang framing the blazing furnace grin.
        """
        axis = (tip_point - base_center).normalized()
        out = (out_dir - axis * out_dir.dot(axis)).normalized()
        right = axis.cross(out).normalized()
        out = right.cross(axis).normalized()

        # Broad flat-front chiseled basalt triangle profile (looks carved from the boulder itself!)
        profile = [
            (0.0, +0.96),
            (+1.00, +0.42),
            (+0.78, -0.88),
            (-0.78, -0.88),
            (-1.00, +0.42),
        ]
        k = len(profile)
        base_back = base_center - axis * 0.055
        mid_ring_c = base_center + axis * 0.022

        verts = [tip_point]
        mid_idx = []
        for px, py in profile:
            mid_idx.append(len(verts))
            verts.append(mid_ring_c + right * (px * half_w) + out * (py * half_d))
        bot_idx = []
        for px, py in profile:
            bot_idx.append(len(verts))
            verts.append(base_back + right * (px * half_w * 0.92) + out * (py * half_d * 0.92))
        bot_ctr = len(verts)
        verts.append(base_back - axis * 0.012)

        angs = [2.0 * math.pi * i / k for i in range(k)]
        uv_tip = (0.37, 0.50)
        uv_mid = [(0.37 + 0.22 * math.cos(a), 0.50 + 0.22 * math.sin(a)) for a in angs]
        uv_bot = [(0.37 + 0.34 * math.cos(a), 0.50 + 0.34 * math.sin(a)) for a in angs]
        uv_cap = [(0.87 + 0.095 * math.cos(a), 0.50 + 0.095 * math.sin(a)) for a in angs]
        uv_cap_c = (0.87, 0.50)

        tris, uvs = [], []
        for i in range(k):
            inext = (i + 1) % k
            tris.append((0, mid_idx[i], mid_idx[inext]))
            uvs.append((uv_tip, uv_mid[i], uv_mid[inext]))

            m0, m1 = mid_idx[i], mid_idx[inext]
            b0, b1 = bot_idx[i], bot_idx[inext]
            tris.append((m0, b0, b1))
            uvs.append((uv_mid[i], uv_bot[i], uv_bot[inext]))
            tris.append((m0, b1, m1))
            uvs.append((uv_mid[i], uv_bot[inext], uv_mid[inext]))

            tris.append((bot_ctr, b1, b0))
            uvs.append((uv_cap_c, uv_cap[inext], uv_cap[i]))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_faceted_basalt_leg(self, name: str, role: str, bot_ctr: Vector, top_ctr: Vector,
                               r_bot: float, r_top: float, segs: int, rect: AtlasRect,
                               face_ang_rad: float = 0.0, seed_id: int = 0):
        """
        Stocky, chunky, flat-grounded 3-ring chiseled basalt rock pillar leg.
        Guaranteed strictly star-shaped/convex (ZERO self-intersections!), flat grounded at Z=0.0,
        embedded deeply at top_ctr into magma_core.
        UV side strip wraps around face_ang_rad (so u=0.5 faces outward along the leg's visible front!)
        for razor-sharp painted glowing Y-shaped lava fissures!
        """
        rng = np.random.default_rng(2000 + seed_id * 53)
        # 4 height levels: 0=ground(Z=0), 1=lower-bevel, 2=knee-shoulder, 3=top(embedded in core)
        z_fracs = [0.00, 0.34, 0.68, 1.00]
        r_mults = [1.02, 1.05, 0.94, 0.80]
        # Subtle chiseled angular rock facet perturbation per sector
        sec_jit = rng.uniform(0.92, 1.08, size=segs)

        verts = []
        ring_ids = []
        for ri, (zf, rm) in enumerate(zip(z_fracs, r_mults)):
            c = bot_ctr.lerp(top_ctr, zf)
            r_base = (r_bot + (r_top - r_bot) * zf) * rm
            row = []
            for s in range(segs):
                # s=0 -> back of leg (face_ang + pi); s=segs/2 -> front outward face (u=0.5)!
                th = face_ang_rad + math.pi + 2.0 * math.pi * (s / segs)
                r_s = r_base * float(sec_jit[s]) * (1.0 + (0.04 * math.sin(s * 2.1 + ri) if ri in (1, 2) else 0.0))
                p = Vector((c.x + math.cos(th) * r_s, c.y + math.sin(th) * r_s, c.z))
                if ri == 0:
                    p.z = 0.0  # Flat grounded rock sole!
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        top_c = len(verts); verts.append(top_ctr.copy())
        bot_c = len(verts); verts.append(Vector((bot_ctr.x, bot_ctr.y, 0.0)))

        # Disjoint UV layout:
        # Side strip: u in [0.02..0.98], v in [0.34..0.98] (v=0.34 ground -> v=0.98 top!)
        # Top cap disc: center (0.25, 0.16), r=0.13
        # Bot cap disc: center (0.75, 0.16), r=0.13
        tris, uvs = [], []
        v_levels = [0.34, 0.56, 0.78, 0.98]
        for ri in range(len(ring_ids) - 1):
            ra, rb = ring_ids[ri], ring_ids[ri + 1]
            va, vb = v_levels[ri], v_levels[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                # Outward winding: ra (lower) -> rb (upper)
                a0, a1 = ra[s], ra[sn]
                b0, b1 = rb[s], rb[sn]
                tris.append((a0, a1, b1))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Top cap
        top_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            th0 = 2.0 * math.pi * s / segs
            th1 = 2.0 * math.pi * (s + 1) / segs
            tris.append((top_c, top_row[s], top_row[sn]))
            uvs.append((
                (0.25, 0.16),
                (0.25 + 0.13 * math.cos(th0), 0.16 + 0.13 * math.sin(th0)),
                (0.25 + 0.13 * math.cos(th1), 0.16 + 0.13 * math.sin(th1)),
            ))

        # Bottom flat sole cap
        bot_row = ring_ids[0]
        for s in range(segs):
            sn = (s + 1) % segs
            th0 = 2.0 * math.pi * s / segs
            th1 = 2.0 * math.pi * (s + 1) / segs
            tris.append((bot_c, bot_row[sn], bot_row[s]))
            uvs.append((
                (0.75, 0.16),
                (0.75 + 0.13 * math.cos(th1), 0.16 + 0.13 * math.sin(th1)),
                (0.75 + 0.13 * math.cos(th0), 0.16 + 0.13 * math.sin(th0)),
            ))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect):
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
            tp, np_, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ np_).normalized()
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
        verts.append(pts[0] - t_s * (r_s * 0.92))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.50) + (n_s * math.cos(th) + b_s * math.sin(th)) * (r_s * 0.74))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            _, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + t_e * (r_e * 0.55) + (n_e * math.cos(th) + b_e * math.sin(th)) * (r_e * 0.72))
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 1.02))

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
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j]))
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
# Build Cindermaw (magma_boulder) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_magma_boulder_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # UV ATLAS LAYOUT (1024x1024, strictly disjoint rects with >=0.004 pad)
    #   Zone A [0.00..0.48, 0.52..1.00]: Hero Molten Furnace Core + Mouth Cavern
    #   Zone B [0.50..1.00, 0.50..1.00]: 21 Basalt Armor Plates (5x5 grid)
    #   Zone C [0.00..0.48, 0.25..0.50]: 10 Broad Basalt Fangs (5x2 grid)
    #   Zone D [0.50..1.00, 0.25..0.49]: 3 Stocky Cracked Basalt Tripod Legs (3x1 generous rects!)
    #   Zone E [0.00..0.72, 0.00..0.24]: Glossy Molten Lava Brow Crust & Drips (5x2 grid)
    #   Zone F [0.74..1.00, 0.00..0.24]: 2 Fierce Glowing Slanted Eyes
    # -----------------------------------------------------------------------
    r_core = reg(AtlasRect("magma_core", "magma_core", 0.010, 0.525, 0.480, 0.990))

    # 1. INNER MOLTEN FURNACE CORE + DEEP SCULPTED MOUTH CAVERN (-Y)
    # segs=24, rings=12 => 528 tris (crisp faceted crystalline glowing furnace cavern!)
    mb.add_star_sphere(
        "magma_core", "magma_core",
        center=BODY_CENTER,
        radius_fn=core_surface_radius,
        segs=24, rings=12,
        rect=r_core,
        smooth=False,
    )

    # 2. CURATED SPHERICAL VORONOI BASALT ARMOR PLATES (21 chunky plates, tight dramatic fissures!)
    void_mouth_seeds = [
        Vector((-0.34, -0.92, -0.18)),
        Vector(( 0.34, -0.92, -0.18)),
        Vector(( 0.00, -0.98, -0.06)),
        Vector(( 0.00, -0.93, -0.38)),
    ]

    plate_specs = [
        # (direction, thickness, apex_lift, inset_frac, label)
        (Vector(( 0.00,  0.10,  0.99)), 0.068, 0.036, 0.092, "crown_peak"),
        (Vector((-0.56, -0.22,  0.80)), 0.062, 0.022, 0.090, "upper_fl"),
        (Vector(( 0.56, -0.22,  0.80)), 0.062, 0.022, 0.090, "upper_fr"),
        (Vector((-0.54,  0.54,  0.65)), 0.064, 0.024, 0.088, "upper_bl"),
        (Vector(( 0.54,  0.54,  0.65)), 0.064, 0.024, 0.088, "upper_br"),
        (Vector(( 0.00,  0.76,  0.65)), 0.064, 0.022, 0.086, "upper_back"),

        # Forehead / Brow ridge plates (recessed slightly around eyes so eyes blaze clearly!)
        (Vector((-0.24, -0.84,  0.48)), 0.052, 0.014, 0.064, "brow_l"),
        (Vector(( 0.24, -0.84,  0.48)), 0.052, 0.014, 0.064, "brow_r"),

        # Bold chunky side cheeks & shoulders
        (Vector((-0.82, -0.48,  0.22)), 0.070, 0.026, 0.086, "cheek_upper_l"),
        (Vector(( 0.82, -0.48,  0.22)), 0.070, 0.026, 0.086, "cheek_upper_r"),
        (Vector((-0.94,  0.14,  0.24)), 0.072, 0.028, 0.086, "side_mid_l"),
        (Vector(( 0.94,  0.14,  0.24)), 0.072, 0.028, 0.086, "side_mid_r"),

        # Lower cheek & chunky underbite jaw plates framing the blazing orange grin!
        (Vector((-0.78, -0.50, -0.36)), 0.070, 0.024, 0.084, "jaw_corner_l"),
        (Vector(( 0.78, -0.50, -0.36)), 0.070, 0.024, 0.084, "jaw_corner_r"),
        (Vector((-0.34, -0.70, -0.64)), 0.072, 0.024, 0.068, "chin_l"),
        (Vector(( 0.34, -0.70, -0.64)), 0.072, 0.024, 0.068, "chin_r"),

        # Back & lower-side armor plates
        (Vector((-0.76,  0.56, -0.24)), 0.068, 0.024, 0.082, "back_lo_l"),
        (Vector(( 0.76,  0.56, -0.24)), 0.068, 0.024, 0.082, "back_lo_r"),
        (Vector(( 0.00,  0.96,  0.04)), 0.070, 0.024, 0.082, "back_mid"),
        (Vector(( 0.00,  0.70, -0.70)), 0.062, 0.018, 0.080, "back_under"),
        (Vector(( 0.00, -0.05, -0.99)), 0.050, 0.012, 0.080, "belly_under"),
    ]

    all_seeds = [s.normalized() for s in void_mouth_seeds] + [spec[0].normalized() for spec in plate_specs]
    n_void = len(void_mouth_seeds)
    n_plates = len(plate_specs)

    plate_rects = build_grid_rects("basalt_plate", "basalt", n_plates, cols=5, rows=5,
                                   u0=0.502, v0=0.505, u1=0.996, v1=0.994, pad=0.004)
    for r in plate_rects:
        atlas.append(r)

    for idx, (s_dir, thick, lift, inset_f, lbl) in enumerate(plate_specs):
        poly_dirs = compute_spherical_voronoi_cell(n_void + idx, all_seeds, inset_frac=inset_f, min_edge_len=0.14)
        if len(poly_dirs) >= 3:
            plate_rects[idx].meta["label"] = lbl
            mb.add_basalt_plate(
                f"basalt_{lbl}", "basalt",
                poly_dirs=poly_dirs,
                rect=plate_rects[idx],
                thickness=thick,
                crown_inset=0.34,
                seed_id=idx,
                apex_lift=lift,
                root_embed=0.050,
            )

    # 3. BROAD CHUNKY INTERLOCKING BASALT FANGS (5 Upper + 5 Lower — carved rock grin!)
    tooth_rects = build_grid_rects("tooth", "tooth", 10, cols=5, rows=2,
                                   u0=0.008, v0=0.255, u1=0.482, v1=0.508, pad=0.004)
    for r in tooth_rects:
        atlas.append(r)

    def rim_point(az: float, el: float, r_add: float = 0.056) -> tuple[Vector, Vector]:
        d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))).normalized()
        r = ellipsoid_radius_in_dir(d) + r_add
        return BODY_CENTER + d * r, d

    # 5 Broad chunky upper basalt fangs forming a high arching menacing grin right below the eyes
    upper_teeth_spec = [
        # (az, el_base, fang_len, half_w, half_d)
        (-0.56, 0.16, 0.088, 0.062, 0.044),
        (-0.28, 0.23, 0.106, 0.072, 0.048),
        ( 0.00, 0.25, 0.096, 0.068, 0.046),
        ( 0.28, 0.23, 0.108, 0.072, 0.048),
        ( 0.56, 0.16, 0.088, 0.062, 0.044),
    ]
    for i, (az, el_b, flen, hw, hd) in enumerate(upper_teeth_spec):
        base_p, out_d = rim_point(az, el_b, r_add=0.052)
        tip_dir = Vector((math.sin(az) * 0.06, 0.16, -1.0)).normalized()
        tip_p = base_p + tip_dir * flen
        tooth_rects[i].meta["jaw"] = "upper"
        mb.add_fang_tooth(f"tooth_upper_{i}", "tooth", base_p, tip_p, out_d, hw, hd, tooth_rects[i])

    # 5 Bold chunky upward-jutting lower jaw basalt fangs (signature Cindermaw underbite!)
    lower_teeth_spec = [
        (-0.54, -0.54, 0.096, 0.060, 0.044),
        (-0.25, -0.60, 0.126, 0.074, 0.050),
        ( 0.02, -0.62, 0.106, 0.066, 0.046),
        ( 0.27, -0.60, 0.124, 0.074, 0.050),
        ( 0.54, -0.54, 0.096, 0.060, 0.044),
    ]
    for j, (az, el_b, flen, hw, hd) in enumerate(lower_teeth_spec):
        base_p, out_d = rim_point(az, el_b, r_add=0.060)
        tip_dir = Vector((math.sin(az) * 0.04, 0.08, 1.0)).normalized()
        tip_p = base_p + tip_dir * flen
        tooth_rects[5 + j].meta["jaw"] = "lower"
        mb.add_fang_tooth(f"tooth_lower_{j}", "tooth", base_p, tip_p, out_d, hw, hd, tooth_rects[5 + j])

    # 4. THREE STOCKY FLAT-GROUNDED FACETED BASALT TRIPOD LEGS WITH RAZOR-SHARP GLOWING Y-CRACKS
    # Generous 3x1 UV rects give super crisp 1024px resolution for the thin glowing lava veins!
    leg_rects = build_grid_rects("leg_basalt", "leg_basalt", 3, cols=3, rows=1,
                                 u0=0.502, v0=0.255, u1=0.996, v1=0.492, pad=0.005)
    for r in leg_rects:
        atlas.append(r)

    tripod_legs = [
        # (name, top_anchor_inside_core, bot_grounded_center, face_angle_deg)
        ("leg_fl", Vector((-0.180, -0.150, 0.285)), Vector((-0.235, -0.205, 0.00)), -125.0),
        ("leg_fr", Vector(( 0.200, -0.120, 0.285)), Vector(( 0.265, -0.165, 0.00)),  -45.0),
        ("leg_bk", Vector((-0.075,  0.205, 0.285)), Vector((-0.115,  0.280, 0.00)),  120.0),
    ]

    for li, (lname, top_a, bot_c, face_deg) in enumerate(tripod_legs):
        leg_rects[li].meta["leg_idx"] = li
        mb.add_faceted_basalt_leg(
            lname, "leg_basalt",
            bot_ctr=bot_c, top_ctr=top_a,
            r_bot=0.126, r_top=0.096,
            segs=7, rect=leg_rects[li],
            face_ang_rad=math.radians(face_deg),
            seed_id=li,
        )

    # 5. DARK CRUSTED VISCOUS MOLTEN LAVA BROW APRON & GLOWING BULBOUS DRIPPING TENDRILS
    # Hugs the upper basalt brow tightly, overhanging the glowing eyes with an angry scowl!
    drip_rects = build_grid_rects("lava_drip", "lava_drip", 9, cols=5, rows=2,
                                  u0=0.008, v0=0.010, u1=0.725, v1=0.242, pad=0.004)
    for r in drip_rects:
        atlas.append(r)

    def surface_pt(az_deg: float, el_deg: float, lift: float = 0.052) -> Vector:
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))).normalized()
        return BODY_CENTER + d * (ellipsoid_radius_in_dir(d) + lift)

    # 1) Thick scalloped cooling-lava brow apron across forehead above eyes
    brow_apron_pts = [
        surface_pt(-54, 43, 0.050),
        surface_pt(-36, 48, 0.054),
        surface_pt(-18, 44, 0.055),
        surface_pt(  0, 40, 0.058),
        surface_pt( 18, 44, 0.055),
        surface_pt( 36, 48, 0.054),
        surface_pt( 52, 43, 0.048),
    ]
    brow_apron_rads = [0.026, 0.036, 0.042, 0.040, 0.042, 0.036, 0.026]
    mb.add_tube("lava_brow_apron", "lava_drip", brow_apron_pts, brow_apron_rads, segs=6, rect=drip_rects[0])

    # 2) Upper crown lava seam feeding down from top fissure into brow apron
    crown_feed_pts = [
        surface_pt( -5, 74, 0.046),
        surface_pt( -3, 64, 0.052),
        surface_pt(  0, 54, 0.056),
        surface_pt(  1, 44, 0.056),
    ]
    mb.add_tube("lava_crown_feed", "lava_drip", crown_feed_pts, [0.022, 0.030, 0.036, 0.036], segs=6, rect=drip_rects[1])

    # 3) HERO LONG LEFT-CHEEK DRIP (signature long dripping tendril on viewer's left!)
    drip_hero_l_pts = [
        surface_pt(-33, 46, 0.054),
        surface_pt(-36, 36, 0.060),
        surface_pt(-38, 25, 0.064),
        surface_pt(-39, 14, 0.066),
        surface_pt(-40,  4, 0.066),
    ]
    drip_hero_l_rads = [0.032, 0.025, 0.019, 0.020, 0.026]
    mb.add_tube("lava_drip_hero_l", "lava_drip", drip_hero_l_pts, drip_hero_l_rads, segs=6, rect=drip_rects[2])

    # 4) Far-left temple drip
    drip_far_l_pts = [
        surface_pt(-48, 45, 0.052),
        surface_pt(-54, 36, 0.058),
        surface_pt(-59, 27, 0.060),
        surface_pt(-62, 19, 0.060),
    ]
    mb.add_tube("lava_drip_far_l", "lava_drip", drip_far_l_pts, [0.028, 0.023, 0.019, 0.025], segs=5, rect=drip_rects[3])

    # 5) Center angry-V brow drip dipping cleanly between the two glowing eyes!
    drip_mid_pts = [
        surface_pt(  0, 44, 0.056),
        surface_pt(  0, 35, 0.064),
        surface_pt(  0, 27, 0.066),
        surface_pt(  0, 21, 0.064),
    ]
    mb.add_tube("lava_drip_brow_mid", "lava_drip", drip_mid_pts, [0.032, 0.025, 0.020, 0.024], segs=5, rect=drip_rects[4])

    # 6) Left-eye angry overhanging lava eyelid ridge (sits just ABOVE left eye!)
    drip_lid_l_pts = [
        surface_pt(-28, 42, 0.056),
        surface_pt(-18, 37, 0.064),
        surface_pt( -7, 32, 0.064),
    ]
    mb.add_tube("lava_lid_l", "lava_drip", drip_lid_l_pts, [0.024, 0.026, 0.021], segs=5, rect=drip_rects[5])

    # 7) Right-eye angry overhanging lava eyelid ridge (sits just ABOVE right eye!)
    drip_lid_r_pts = [
        surface_pt( 28, 42, 0.056),
        surface_pt( 18, 37, 0.064),
        surface_pt(  7, 32, 0.064),
    ]
    mb.add_tube("lava_lid_r", "lava_drip", drip_lid_r_pts, [0.024, 0.026, 0.021], segs=5, rect=drip_rects[6])

    # 8) Right-cheek hero drip curving down past right eye
    drip_hero_r_pts = [
        surface_pt( 34, 46, 0.054),
        surface_pt( 38, 36, 0.060),
        surface_pt( 41, 26, 0.064),
        surface_pt( 43, 16, 0.064),
    ]
    mb.add_tube("lava_drip_hero_r", "lava_drip", drip_hero_r_pts, [0.030, 0.023, 0.019, 0.025], segs=5, rect=drip_rects[7])

    # 9) Far-right temple drip
    drip_far_r_pts = [
        surface_pt( 48, 43, 0.050),
        surface_pt( 54, 34, 0.056),
        surface_pt( 58, 25, 0.058),
    ]
    mb.add_tube("lava_drip_far_r", "lava_drip", drip_far_r_pts, [0.025, 0.020, 0.024], segs=5, rect=drip_rects[8])

    # 6. TWO FIERCE GLOWING SLANTED FURNACE EYES (cleanly visible right under the angry lava brow!)
    r_eye_l = reg(AtlasRect("eye_left", "eye", 0.742, 0.130, 0.990, 0.242, {"side": "L"}))
    r_eye_r = reg(AtlasRect("eye_right", "eye", 0.742, 0.010, 0.990, 0.120, {"side": "R"}))

    eye_l_pos = surface_pt(-17.5, 29.0, 0.060)
    eye_r_pos = surface_pt( 17.5, 29.0, 0.060)
    mb.add_sphere("eye_left", "eye", eye_l_pos, radius=0.048, segs=8, rings=5, rect=r_eye_l,
                  scale_xyz=(1.26, 0.74, 0.68), rot_euler=(math.radians(10), math.radians(-24), math.radians(-16)),
                  smooth=True)
    mb.add_sphere("eye_right", "eye", eye_r_pos, radius=0.048, segs=8, rings=5, rect=r_eye_r,
                  scale_xyz=(1.26, 0.74, 0.68), rot_euler=(math.radians(10), math.radians(24), math.radians(16)),
                  smooth=True)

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
# Procedural 4 x 1024x1024 PBR Texture Painter
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=4):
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


def _seg_dist_2d(px, py, ax, ay, bx, by):
    """Vectorized Euclidean distance from grid (px, py) to segment (ax,ay)-(bx,by)."""
    abx, aby = bx - ax, by - ay
    ab2 = max(1e-8, abx * abx + aby * aby)
    t = np.clip(((px - ax) * abx + (py - ay) * aby) / ab2, 0.0, 1.0)
    cx = ax + t * abx
    cy = ay + t * aby
    return np.sqrt((px - cx) ** 2 + (py - cy) ** 2)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.zeros((H, W, 3), dtype=np.float32)
    alb[:, :] = np.array([0.14, 0.12, 0.13], dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.90
    orm[:, :, 1] = 0.88
    orm[:, :, 2] = 0.02
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "magma_core":
            # Rich saturated fiery volcanic furnace orange -> molten gold (ZERO pastel whiteout!)
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            dx = np.sin(phi) * np.cos(theta)
            dy = np.sin(phi) * np.sin(theta)
            dz = np.cos(phi)

            az = np.arctan2(dx, -dy)
            el = np.arcsin(np.clip(dz, -1.0, 1.0))
            el_c = -0.19 + 0.09 * np.cos(az * 1.45)
            nx = az / 0.83
            ny = (el - el_c) / 0.45
            q = (np.abs(nx) ** 2.5 + np.abs(ny) ** 2.1) ** (1.0 / 2.3)
            in_front = (dy < 0.05).astype(np.float32)
            t_mouth = np.clip(1.0 - q, 0.0, 1.0) * in_front
            mouth_heat = (t_mouth ** 0.70)

            turb = _smooth_noise_2d(lu, lv, seed=101, freq_u=6.0, freq_v=6.0, octaves=4)
            fine = _smooth_noise_2d(lu, lv, seed=202, freq_u=16.0, freq_v=14.0, octaves=3)
            vein = np.clip(0.55 * turb + 0.45 * fine, 0.0, 1.0)

            # Deep saturated lava palette (blue near 0 so Khronos PBR Neutral keeps fiery orange-gold!)
            c_crimson = np.array([0.78, 0.12, 0.00], dtype=np.float32)
            c_orange = np.array([1.00, 0.36, 0.00], dtype=np.float32)
            c_amber = np.array([1.00, 0.68, 0.01], dtype=np.float32)
            c_gold = np.array([1.00, 0.88, 0.06], dtype=np.float32)

            # Fissures peeking between basalt plates
            fissure_col = (
                c_crimson[None, None, :] * (1.0 - vein[:, :, None])
                + c_orange[None, None, :] * vein[:, :, None]
            )
            hot_v = np.clip((vein - 0.46) / 0.54, 0.0, 1.0) ** 1.20
            fissure_col = fissure_col * (1.0 - 0.78 * hot_v[:, :, None]) + c_amber[None, None, :] * (0.78 * hot_v[:, :, None])

            # Inside furnace mouth: rich fiery red-orange upper roof -> blazing molten gold lower-center hearth!
            lower_bias = np.clip((-dz - 0.06) / 0.48, 0.0, 1.0) * (mouth_heat > 0.05)
            throat = np.clip(mouth_heat * 0.68 + 0.46 * lower_bias + 0.14 * (vein - 0.5), 0.0, 1.0)
            mouth_col = (
                c_crimson[None, None, :] * np.clip(1.0 - throat * 1.9, 0.0, 1.0)[:, :, None]
                + c_orange[None, None, :] * np.clip(1.0 - np.abs(throat - 0.38) * 2.2, 0.0, 1.0)[:, :, None]
                + c_amber[None, None, :] * np.clip(1.0 - np.abs(throat - 0.72) * 2.3, 0.0, 1.0)[:, :, None]
                + c_gold[None, None, :] * np.clip((throat - 0.74) / 0.26, 0.0, 1.0)[:, :, None]
            )
            mouth_col = np.clip(mouth_col, 0.0, 1.0)

            in_mouth_mask = np.clip(mouth_heat * 4.5, 0.0, 1.0)
            col = fissure_col * (1.0 - in_mouth_mask[:, :, None]) + mouth_col * in_mouth_mask[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.clip(0.54 - 0.20 * vein - 0.12 * mouth_heat, 0.26, 0.60)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(vein, strength=1.8)

            # Deep crimson-orange upper roof (0.38) -> blazing molten gold hearth (1.00) for dramatic 3D depth!
            emi_gain = (0.82 + 0.18 * hot_v) * (1.0 - in_mouth_mask) + (0.36 + 0.64 * (throat ** 1.15)) * in_mouth_mask
            emi[y0:y1, x0:x1] = np.clip(col * emi_gain[:, :, None], 0.0, 1.0)

        elif rect.role == "leg_basalt":
            # Solid dark pitted volcanic basalt tripod leg with razor-sharp glowing Y-shaped lava fissures!
            n_macro = _smooth_noise_2d(lu, lv, seed=550 + idx * 31, freq_u=5.0, freq_v=4.0, octaves=3)
            n_grain = _smooth_noise_2d(lu, lv, seed=850 + idx * 19, freq_u=16.0, freq_v=12.0, octaves=4)
            n_pits = _smooth_noise_2d(lu, lv, seed=990 + idx * 13, freq_u=28.0, freq_v=22.0, octaves=2)
            pits = np.clip((0.36 - n_pits) / 0.36, 0.0, 1.0) ** 1.6
            h_rock = np.clip(0.46 * n_macro + 0.54 * n_grain - 0.30 * pits, 0.0, 1.0)

            c_dark = np.array([0.135, 0.115, 0.122], dtype=np.float32)
            c_mid = np.array([0.245, 0.212, 0.220], dtype=np.float32)
            c_dust = np.array([0.360, 0.325, 0.332], dtype=np.float32)
            col = c_dark[None, None, :] * (1.0 - h_rock[:, :, None]) + c_mid[None, None, :] * h_rock[:, :, None]

            # Subtle knee-ridge edge wear around lv ≈ 0.56 & 0.78 on side strip (lv >= 0.34)
            is_side = (lv >= 0.32).astype(np.float32)
            ridge = (np.exp(-(((lv - 0.56) / 0.03) ** 2)) + 0.6 * np.exp(-(((lv - 0.78) / 0.03) ** 2))) * is_side
            col = col * (1.0 - 0.25 * ridge[:, :, None]) + c_dust[None, None, :] * (0.25 * ridge[:, :, None])

            # Razor-sharp jagged Y-shaped glowing lava fissures across front/sides of leg!
            # Perturb coordinates slightly with smooth noise for authentic jagged volcanic crack paths
            jw = 0.016 * (n_macro - 0.5)
            pu = lu + jw
            pv = lv + jw * 0.7

            # Main front Y-crack (centered around u=0.50 which faces outward on each leg!):
            #   Trunk down from mid-leg to sole + left upper branch + right upper branch + side crack!
            crack_segs = [
                (0.50, 0.34, 0.47, 0.60),   # front lower trunk down to grounded foot!
                (0.47, 0.60, 0.36, 0.76),   # front-left upper Y branch
                (0.47, 0.60, 0.61, 0.78),   # front-right upper Y branch
                (0.36, 0.76, 0.24, 0.64),   # side wrap-left crack
                (0.61, 0.78, 0.76, 0.66),   # side wrap-right crack
                (0.24, 0.64, 0.22, 0.34),   # side-left down to sole
                (0.76, 0.66, 0.79, 0.34),   # side-right down to sole
            ]
            d_min = np.full_like(lu, 1.0)
            for ax, ay, bx, by in crack_segs:
                d_min = np.minimum(d_min, _seg_dist_2d(pu, pv, ax, ay, bx, by))

            # Crisp thin molten crack core (width ~0.013) + narrow scorched halo (~0.030)
            crack_core = np.clip(1.0 - d_min / 0.013, 0.0, 1.0) ** 1.35 * is_side
            crack_halo = np.clip(1.0 - d_min / 0.034, 0.0, 1.0) ** 1.80 * is_side

            c_scorch = np.array([0.48, 0.14, 0.03], dtype=np.float32)
            c_lava_edge = np.array([1.00, 0.38, 0.00], dtype=np.float32)
            c_lava_hot = np.array([1.00, 0.78, 0.04], dtype=np.float32)

            col = col * (1.0 - 0.55 * crack_halo[:, :, None]) + c_scorch[None, None, :] * (0.55 * crack_halo[:, :, None])
            lava_col = c_lava_edge[None, None, :] * (1.0 - crack_core[:, :, None]) + c_lava_hot[None, None, :] * crack_core[:, :, None]
            col = col * (1.0 - crack_core[:, :, None]) + lava_col * crack_core[:, :, None]

            # Carve deep crevice into height map for crisp normal-mapped crack bevel!
            h_final = np.clip(h_rock - 0.65 * crack_core - 0.20 * crack_halo, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_rock - 0.16 * pits, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.48 * crack_core + 0.05 * pits, 0.34, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_final, strength=3.8)
            emi[y0:y1, x0:x1] = np.clip(
                lava_col * (0.95 * crack_core[:, :, None]) + c_lava_edge[None, None, :] * (0.14 * crack_halo[:, :, None]),
                0.0, 1.0,
            )

        elif rect.role in ("basalt", "tooth"):
            # Tactile pitted dark volcanic basalt matching magma_boulder.jpg!
            dist = np.sqrt((lu - 0.37) ** 2 + (lv - 0.50) ** 2)

            n_macro = _smooth_noise_2d(lu, lv, seed=400 + idx * 29, freq_u=4.5, freq_v=4.5, octaves=3)
            n_grain = _smooth_noise_2d(lu, lv, seed=700 + idx * 19, freq_u=14.0, freq_v=14.0, octaves=4)
            n_pits = _smooth_noise_2d(lu, lv, seed=900 + idx * 11, freq_u=26.0, freq_v=26.0, octaves=2)
            pits = np.clip((0.36 - n_pits) / 0.36, 0.0, 1.0) ** 1.6
            h_rock = np.clip(0.48 * n_macro + 0.52 * n_grain - 0.32 * pits, 0.0, 1.0)

            # Rich charcoal-volcanic basalt with subtle dusty-grey chiseled ridge highlights!
            c_dark = np.array([0.138, 0.118, 0.125], dtype=np.float32)
            c_mid = np.array([0.248, 0.216, 0.224], dtype=np.float32)
            c_dust = np.array([0.385, 0.348, 0.356], dtype=np.float32)

            col = c_dark[None, None, :] * (1.0 - h_rock[:, :, None]) + c_mid[None, None, :] * h_rock[:, :, None]

            ridge = np.exp(-(((dist - 0.165) / 0.032) ** 2)) * (lu < 0.73)
            ember_edge = np.clip((dist - 0.260) / 0.080, 0.0, 1.0) * (lu < 0.73)

            col = col * (1.0 - 0.44 * ridge[:, :, None]) + c_dust[None, None, :] * (0.44 * ridge[:, :, None])
            c_scorch = np.array([0.56, 0.18, 0.03], dtype=np.float32)
            col = col * (1.0 - 0.55 * ember_edge[:, :, None]) + c_scorch[None, None, :] * (0.55 * ember_edge[:, :, None])

            if rect.role == "tooth":
                tip_hi = np.exp(-((dist / 0.095) ** 2)) * (lu < 0.73)
                col = col * (1.0 - 0.30 * tip_hi[:, :, None]) + c_dust[None, None, :] * (0.30 * tip_hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_rock - 0.16 * pits, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 + 0.12 * (1.0 - h_rock) + 0.04 * pits, 0.78, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_rock, strength=3.6)

            # Subtle ember bounce ONLY in the deepest crack skirt
            deep_rim = np.clip((ember_edge - 0.58) / 0.42, 0.0, 1.0) ** 1.7
            emi[y0:y1, x0:x1] = np.clip(
                np.array([0.96, 0.30, 0.01], dtype=np.float32)[None, None, :] * (0.24 * deep_rim[:, :, None]),
                0.0, 0.30,
            )

        elif rect.role == "lava_drip":
            # Dark crusted volcanic mahogany-brown lava brow -> vivid glossy incandescent tangerine droplet tips!
            flow = _smooth_noise_2d(lu, lv, seed=1200 + idx * 23, freq_u=3.0, freq_v=8.0, octaves=4)
            striation = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 4.5 + 0.70 * flow))
            h_lava = np.clip(0.60 * flow + 0.40 * striation, 0.0, 1.0)

            tip_glow = np.clip((lu - 0.36) / 0.64, 0.0, 1.0) ** 1.25
            if rect.name == "lava_drip_0":
                tip_glow = np.clip(0.18 + 0.42 * np.clip(1.0 - h_lava * 1.4, 0.0, 1.0), 0.0, 1.0)

            c_crust = np.array([0.22, 0.075, 0.065], dtype=np.float32)
            c_crimson = np.array([0.66, 0.16, 0.02], dtype=np.float32)
            c_molten = np.array([1.00, 0.46, 0.01], dtype=np.float32)

            heat = np.clip(0.14 + 0.70 * tip_glow + 0.22 * (1.0 - h_lava), 0.0, 1.0)
            col = (
                c_crust[None, None, :] * np.clip(1.0 - heat * 1.7, 0.0, 1.0)[:, :, None]
                + c_crimson[None, None, :] * np.clip(1.0 - np.abs(heat - 0.45) * 2.0, 0.0, 1.0)[:, :, None]
                + c_molten[None, None, :] * np.clip((heat - 0.48) / 0.52, 0.0, 1.0)[:, :, None]
            )
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_lava, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.14 * tip_glow, 0.16, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(h_lava, strength=2.6)

            hot_tip = np.clip((heat - 0.38) / 0.62, 0.0, 1.0) ** 1.30
            emi[y0:y1, x0:x1] = np.clip(
                c_crimson[None, None, :] * 0.08 + c_molten[None, None, :] * (0.86 * hot_tip[:, :, None]),
                0.0, 0.92,
            )

        elif rect.role == "eye":
            # Fierce blazing incandescent amber-gold furnace eyes!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sy = -np.sin(phi) * np.cos(theta)

            front = np.clip(-sy, 0.0, 1.0)
            core = np.clip((front - 0.38) / 0.62, 0.0, 1.0) ** 1.25
            rim = np.clip(1.0 - front, 0.0, 1.0)

            c_rim = np.array([0.24, 0.05, 0.01], dtype=np.float32)
            c_iris = np.array([1.00, 0.38, 0.00], dtype=np.float32)
            c_core = np.array([1.00, 0.88, 0.08], dtype=np.float32)

            col = c_rim[None, None, :] * rim[:, :, None] + c_iris[None, None, :] * front[:, :, None]
            col = col * (1.0 - 0.88 * core[:, :, None]) + c_core[None, None, :] * (0.88 * core[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.16
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.14 + 0.86 * front[:, :, None]), 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_MagmaBoulder)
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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — saturated blazing furnace orange-gold without whiteout!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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


def configure_cycles(res_x: int, res_y: int, samples: int = 28):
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

    world = bpy.data.worlds.new("Cindermaw_Studio")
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
    bg_env.inputs["Color"].default_value = (0.40, 0.40, 0.44, 1.0)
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
    add_area_light("Key_FL",  (-1.80, -2.15, 2.25), t, 175.0, 1.4, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.90, -1.75, 1.40), t,  92.0, 1.8, (0.92, 0.95, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.95), t, 130.0, 1.6, (1.0, 0.95, 0.92))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.45), t,  95.0, 1.5, (0.92, 0.96, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="magma_boulder_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=28)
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

    # Matched 3/4 (front-left -X,-Y slightly elevated matching magma_boulder.jpg!)
    im_3q = render_view("portrait_3q", (-1.18, -1.52, 0.72), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.52), (0.0, 0.0, 0.49), lens=50.0)
    # Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.28, 1.42, 0.66), (0.0, 0.0, 0.49), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_magma_boulder"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.68
    MINI_SCALE = 0.55
    X_SEP = 0.42
    orig_obj.scale = (MINI_SCALE, MINI_SCALE, MINI_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (MINI_SCALE, MINI_SCALE, MINI_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.20, 0.19, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.72),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.18),               (2.9, 0.05, 1.20), color_rgb=(0.15, 0.14, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=28)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 18, 20), outline=(224, 118, 42))
            draw.text((x0 + 7, y0 + 3), txt, fill=(255, 244, 230), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t raw)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (magma_boulder.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 20))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 24, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 108, 36), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Cindermaw (magma_boulder · Gallery #8 · Sky Forge Mini) — {tri_count:,} tris (-{red_pct:.1f}% vs 4,606 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(255, 246, 236), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(212, 186, 172), font=f_sub,
    )

    row_meta = [
        ("COLOR", (128, 52, 22), 1),
        ("GRAYSCALE (Rec.709)", (58, 58, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 244, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 32, 32))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 238, 228), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 76, 56), width=1)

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

    print("[1/5] Building clean low-poly Cindermaw (magma_boulder) mesh...")
    obj, atlas, shells_info = build_magma_boulder_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/5] Exporting clean glTF 2.0 .glb...")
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

    print("[4/5] Running check-sculpt.mjs & neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(cs_proc.stdout.strip())
    if cs_proc.stderr.strip():
        print("check-sculpt STDERR:", cs_proc.stderr.strip())

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("preflight STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    metrics = {
        "asset": MODEL_ID,
        "display_name": "Cindermaw",
        "gallery_source": 8,
        "scale_tier": "mini",
        "department": "Sky Forge",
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
            "original_pack": "station.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_unique_triangles": ORIG_UNIQUE_TRIS,
            "original_connected_components": 73,
            "original_welded_non_manifold_edges": 631,
            "original_detached_fragments": 41,
            "new_triangles": preflight_json["triangles"],
            "raw_triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[5/5] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("ERROR: Preflight or check-sculpt failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
