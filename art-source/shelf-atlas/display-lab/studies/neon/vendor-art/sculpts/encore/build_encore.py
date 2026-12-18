#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Encore (encore, Gallery #464, choir)
Cyber-pop acoustic siren figurine with a glossy rose-pink heart-shaped speaker-grille head
featuring glowing cyan 5-point LED star eyes, a sweeping aqua-cyan & rose-pink dorsal fin
crest, two massive scalloped betta-fish acoustic fan ears with radial rose-pink fin rays and
luminous cyan ribbed membranes, a sleek glossy jet-black bodysuit accented with glowing cyan
midriff/thigh/shin stripes, sculpted glossy rose-pink shoulder pauldrons, bust bodice, flared
hip peplum with cyan side panels, flared wrist cuffs, iconic stage-diva pose (right hand on
hip, left arm raised high pointing skyward), four dramatic sweeping dual-tone rose-pink &
aqua-cyan ribbon streamers, gracefully crossed legs, and sharp rose-pink & cyan stiletto boots.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for encore:
  - Target budget: ~1,600–2,300 tris (vs 5,197 raw tris in station.glb = ~59% reduction!)
  - 1 OPAQUE PBR material (M_Encore), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "encore"
  - Extras: {"model": "encore", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/encore"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/encore.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "encore"
DISPLAY_NAME = "Encore"
GALLERY_NUM = 464
CATEGORY = "choir"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Encore"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_STATION_TRIS = 5197
ORIGINAL_MAX_M = 0.771
ORIGINAL_DIMS_BLENDER = [0.7133, 0.5546, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Guaranteed >= 6px Gutter)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], bleed_px: int = 6):
    """Verify every pair of UV islands has zero overlap even after bleed_px gutter dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - bleed_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + bleed_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - bleed_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + bleed_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        n1, a0, b0, a1, b1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, c0, d0, c1, d1 = boxes[j]
            if a0 < c1 and c0 < a1 and b0 < d1 and d0 < b1:
                raise AssertionError(f"6px gutter overlap between {n1} {(a0,b0,a1,b1)} and {n2} {(c0,d0,c1,d1)}")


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

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold winding on edge {(u_e, v_e)}"
            )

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

    def add_wing(self, name: str, role: str, contour_xz: list[tuple[float, float]],
                 center_xz: tuple[float, float], y_base: float, half_thick: float,
                 sweep_y_fn, rect: AtlasRect, mirror_x: bool = False,
                 alpha: float = 0.72, shoulder_ratio: float = 0.78,
                 rot_euler=(0.0, 0.0, 0.0), pivot=None):
        """
        Sculpted pillowed star-convex slab with clean planar non-overlapping front/back UVs.
        Front side maps to u in [0.02, 0.47], back side maps to u in [0.53, 0.98], v in [0.03, 0.97].
        """
        pts = list(contour_xz)
        n = len(pts)
        cx, cz = center_xz
        xs = [p[0] for p in pts]
        zs = [p[1] for p in pts]
        x_min, x_max = min(xs), max(xs)
        z_min, z_max = min(zs), max(zs)
        x_span = max(1e-4, x_max - x_min)
        z_span = max(1e-4, z_max - z_min)

        R = Euler(rot_euler, "XYZ").to_matrix()
        piv = Vector(pivot) if pivot is not None else Vector(((-cx if mirror_x else cx), y_base, cz))

        def to_world(px, pz, dy_local):
            wy = y_base + sweep_y_fn(px, pz) + dy_local
            wx = -px if mirror_x else px
            p = Vector((wx, wy, pz))
            if rot_euler != (0.0, 0.0, 0.0):
                p = piv + (R @ (p - piv))
            return p

        def uv_front(px, pz):
            nu = (px - x_min) / x_span
            nv = (pz - z_min) / z_span
            return (0.02 + 0.45 * nu, 0.03 + 0.94 * nv)

        def uv_back(px, pz):
            nu = (px - x_min) / x_span
            nv = (pz - z_min) / z_span
            return (0.53 + 0.45 * nu, 0.03 + 0.94 * nv)

        verts = [
            to_world(cx, cz, -half_thick),
            to_world(cx, cz, +half_thick),
        ]
        f_mid, rim, b_mid = [], [], []
        f_mid_uv, rim_uv_f, rim_uv_b, b_mid_uv = [], [], [], []
        for px, pz in pts:
            mx = cx + alpha * (px - cx)
            mz = cz + alpha * (pz - cz)
            f_mid.append(len(verts)); verts.append(to_world(mx, mz, -half_thick * shoulder_ratio))
            rim.append(len(verts));   verts.append(to_world(px, pz, 0.0))
            b_mid.append(len(verts)); verts.append(to_world(mx, mz, +half_thick * shoulder_ratio))
            f_mid_uv.append(uv_front(mx, mz))
            rim_uv_f.append(uv_front(px, pz))
            rim_uv_b.append(uv_back(px, pz))
            b_mid_uv.append(uv_back(mx, mz))

        c_uv_f = uv_front(cx, cz)
        c_uv_b = uv_back(cx, cz)

        tris, uvs = [], []
        for i in range(n):
            inext = (i + 1) % n
            tris.append((0, f_mid[i], f_mid[inext]))
            uvs.append((c_uv_f, f_mid_uv[i], f_mid_uv[inext]))
            tris.append((f_mid[i], rim[i], rim[inext]))
            uvs.append((f_mid_uv[i], rim_uv_f[i], rim_uv_f[inext]))
            tris.append((f_mid[i], rim[inext], f_mid[inext]))
            uvs.append((f_mid_uv[i], rim_uv_f[inext], f_mid_uv[inext]))
            tris.append((rim[i], b_mid[i], b_mid[inext]))
            uvs.append((rim_uv_b[i], b_mid_uv[i], b_mid_uv[inext]))
            tris.append((rim[i], b_mid[inext], rim[inext]))
            uvs.append((rim_uv_b[i], b_mid_uv[inext], rim_uv_b[inext]))
            tris.append((1, b_mid[inext], b_mid[i]))
            uvs.append((c_uv_b, b_mid_uv[inext], b_mid_uv[i]))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   bump_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz, th=0.0, ph=0.0):
            rm = bump_fn(th, ph) if bump_fn is not None else 1.0
            return c + (R @ Vector((px * radius * sx * rm, py * radius * sy * rm, pz * radius * sz * rm)))

        verts = [xform(0.0, 0.0, 1.0, 0.0, 0.0), xform(0.0, 0.0, -1.0, 0.0, math.pi)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * s / segs
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp, theta, phi))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(r_idx):
            return 0.98 - 0.96 * (r_idx / rings)

        tris, uvs = [], []
        top_row = ring_ids[0]
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, top_row[s], top_row[s2]))
            uvs.append(((um, 0.98), (u0, v_of(1)), (u1, v_of(1))))

        for r in range(len(ring_ids) - 1):
            row0, row1 = ring_ids[r], ring_ids[r + 1]
            v0, v1 = v_of(r + 1), v_of(r + 2)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((row0[s], row1[s], row1[s2]))
                uvs.append(((u0, v0), (u0, v1), (u1, v1)))
                tris.append((row0[s], row1[s2], row0[s2]))
                uvs.append(((u0, v0), (u1, v1), (u1, v0)))

        bot_row = ring_ids[-1]
        v_bot = v_of(rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((bot_row[s], 1, bot_row[s2]))
            uvs.append(((u0, v_bot), (um, 0.02), (u1, v_bot)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, profile_rz: list[tuple[float, float]], segs: int,
                  rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  scale_xy=(1.0, 1.0), deform_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy = scale_xy

        def xform(x, y, z):
            return c + (R @ Vector((x * sx, y * sy, z)))

        z_bot = profile_rz[0][1]
        z_top = profile_rz[-1][1]
        verts = [xform(0.0, 0.0, z_bot), xform(0.0, 0.0, z_top)]
        ring_ids = []
        n_rings = len(profile_rz)
        for ri, (rad, z) in enumerate(profile_rz):
            v_norm = ri / max(1, n_rings - 1)
            row = []
            for s in range(segs):
                theta = 2.0 * math.pi * s / segs
                rr = rad
                dx = dy = dz = 0.0
                if deform_fn is not None:
                    rr, dx, dy, dz = deform_fn(theta, v_norm, rad, z)
                row.append(len(verts))
                verts.append(xform(rr * math.cos(theta) + dx, rr * math.sin(theta) + dy, z + dz))
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(ri):
            return 0.06 + 0.88 * (ri / max(1, n_rings - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for ri in range(n_rings - 1):
            r0, r1 = ring_ids[ri], ring_ids[ri + 1]
            v0, v1 = v_of(ri), v_of(ri + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n_rings - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list[tuple[float, float, float]],
                 radii: list[float], segs: int, rect: AtlasRect,
                 scale_ab=(1.0, 1.0), twist_rad: float = 0.0, end_tip_sharp: bool = False):
        """
        Closed parallel-transport tube along a 3D polyline with flat/rounded pole caps.
        """
        pts = [Vector(p) for p in points]
        n = len(pts)
        assert n >= 2 and len(radii) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
            tangents.append(t.normalized())

        ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.85 else Vector((1.0, 0.0, 0.0))
        norm = tangents[0].cross(ref).normalized()
        binorm = tangents[0].cross(norm).normalized()
        frames = [(norm, binorm)]
        for i in range(1, n):
            t_prev, t_cur = tangents[i - 1], tangents[i]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                norm = (q @ norm).normalized()
            norm = (norm - tangents[i] * norm.dot(tangents[i])).normalized()
            binorm = tangents[i].cross(norm).normalized()
            frames.append((norm, binorm))

        cap0 = pts[0] - tangents[0] * (radii[0] * 0.45)
        cap1 = pts[-1] + tangents[-1] * (radii[-1] * (1.35 if end_tip_sharp else 0.45))
        verts = [cap0, cap1]
        sa, sb = scale_ab
        ring_ids = []
        for i in range(n):
            frac = i / max(1, n - 1)
            tw = twist_rad * frac
            nn, bb = frames[i]
            n_rot = nn * math.cos(tw) + bb * math.sin(tw)
            b_rot = -nn * math.sin(tw) + bb * math.cos(tw)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                off = n_rot * (radii[i] * sa * math.cos(th)) + b_rot * (radii[i] * sb * math.sin(th))
                row.append(len(verts))
                verts.append(pts[i] + off)
            ring_ids.append(row)

        def u_of(s):
            return 0.02 + 0.96 * (s / segs)

        def v_of(i):
            return 0.06 + 0.88 * (i / max(1, n - 1))

        tris, uvs = [], []
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring_ids[0][s2], ring_ids[0][s]))
            uvs.append(((um, 0.02), (u1, v_of(0)), (u0, v_of(0))))

        for i in range(n - 1):
            r0, r1 = ring_ids[i], ring_ids[i + 1]
            v0, v1 = v_of(i), v_of(i + 1)
            for s in range(segs):
                s2 = (s + 1) % segs
                u0, u1 = u_of(s), u_of(s + 1)
                tris.append((r0[s], r0[s2], r1[s2]))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((r0[s], r1[s2], r1[s]))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        top_r = ring_ids[-1]
        v_top = v_of(n - 1)
        for s in range(segs):
            s2 = (s + 1) % segs
            u0, u1 = u_of(s), u_of(s + 1)
            um = 0.5 * (u0 + u1)
            tris.append((top_r[s], top_r[s2], 1))
            uvs.append(((u0, v_top), (u1, v_top), (um, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Encore Geometry Assembly
# ---------------------------------------------------------------------------
def build_encore_mesh():
    mb = MeshBuilder()

    # Non-overlapping UV Atlas with guaranteed >= 6px gutter (verified below)
    # Top band (v in [0.65, 0.99]): Heart Head + 2 Giant Scalloped Betta Ear Fans
    r_head      = AtlasRect("head_heart",  "head_heart",  0.010, 0.650, 0.350, 0.990)
    r_ear_r     = AtlasRect("ear_fan_r",   "ear_fan",     0.370, 0.650, 0.670, 0.990, {"side": "R"})
    r_ear_l     = AtlasRect("ear_fan_l",   "ear_fan",     0.690, 0.650, 0.990, 0.990, {"side": "L"})

    # Upper-Mid band (v in [0.37, 0.62]): Torso, Crest, Belt, Pauldrons, Cheek Fins, Peplum
    r_torso     = AtlasRect("torso",       "torso",       0.010, 0.370, 0.310, 0.620)
    r_crest     = AtlasRect("head_crest",  "crest",       0.330, 0.495, 0.490, 0.620)
    r_belt      = AtlasRect("waist_belt",  "pink_armor",  0.330, 0.370, 0.490, 0.475)
    r_pauld_r   = AtlasRect("pauldron_r",  "pauldron",    0.510, 0.495, 0.660, 0.620)
    r_pauld_l   = AtlasRect("pauldron_l",  "pauldron",    0.680, 0.495, 0.830, 0.620)
    r_cheek_r   = AtlasRect("cheek_fin_r", "pink_armor",  0.850, 0.560, 0.990, 0.620)
    r_cheek_l   = AtlasRect("cheek_fin_l", "pink_armor",  0.850, 0.485, 0.990, 0.542)
    r_peplum_r  = AtlasRect("peplum_r",    "peplum",      0.510, 0.370, 0.660, 0.475)
    r_peplum_l  = AtlasRect("peplum_l",    "peplum",      0.680, 0.370, 0.830, 0.475)
    r_peplum_b  = AtlasRect("peplum_back", "pink_armor",  0.850, 0.370, 0.990, 0.465)

    # Lower-Mid band (v in [0.18, 0.35]): 4 Dual-Tone Ribbons, Legs, Arms, Cuffs
    r_ribbons   = build_grid_rects("ribbon", "ribbon", 4, 4, 1, 0.005, 0.270, 0.655, 0.355, pad=0.008)
    r_legs      = build_grid_rects("leg",    "leg",    2, 2, 1, 0.670, 0.185, 0.995, 0.355, pad=0.008)
    r_arms      = build_grid_rects("arm",    "bodysuit", 2, 2, 1, 0.005, 0.180, 0.335, 0.255, pad=0.008)
    r_cuffs     = build_grid_rects("cuff",   "cuff",   2, 2, 1, 0.350, 0.180, 0.655, 0.255, pad=0.008)

    # Bottom band (v in [0.005, 0.165]): Stiletto Boots, Busts, Hands, Neck, Pointing Finger
    r_boots     = build_grid_rects("boot",   "boot",   6, 6, 1, 0.005, 0.085, 0.995, 0.165, pad=0.008)
    r_bits      = build_grid_rects("bit",    "bit",    6, 6, 1, 0.005, 0.005, 0.995, 0.070, pad=0.008)
    r_bits[0].role = "pink_armor"   # bust_r
    r_bits[1].role = "pink_armor"   # bust_l
    r_bits[2].role = "bodysuit"     # hand_r
    r_bits[3].role = "bodysuit"     # hand_l
    r_bits[4].role = "bodysuit"     # neck
    r_bits[5].role = "bodysuit"     # finger_point

    r_boots[0].role = "boot_cuff"
    r_boots[1].role = "boot_cuff"
    r_boots[2].role = "boot_toe"
    r_boots[3].role = "boot_toe"
    r_boots[4].role = "pink_armor"  # boot_heel_r
    r_boots[5].role = "pink_armor"  # boot_heel_l

    atlas = [
        r_head, r_ear_r, r_ear_l,
        r_torso, r_crest, r_belt, r_pauld_r, r_pauld_l,
        r_cheek_r, r_cheek_l, r_peplum_r, r_peplum_l, r_peplum_b,
        *r_ribbons, *r_legs, *r_arms, *r_cuffs, *r_boots, *r_bits,
    ]
    verify_atlas_gutters(atlas, bleed_px=6)

    # ------------------------------------------------------------------
    # 1. HEART-SHAPED GLOSSY ROSE-PINK SPEAKER-GRILLE HEAD (96 tris)
    #    Sharp iconic heart contour with deep top cleft & crisp pointed chin!
    # ------------------------------------------------------------------
    heart_pts = [
        ( 0.000, 0.816),  # deep sharp top heart cleft!
        ( 0.028, 0.854),  # left lobe inner rise
        ( 0.068, 0.868),  # left lobe high peak
        ( 0.106, 0.844),  # left lobe outer shoulder
        ( 0.120, 0.802),  # left cheek widest
        ( 0.100, 0.758),  # left jaw upper
        ( 0.068, 0.724),  # left jaw lower
        ( 0.034, 0.700),  # left chin taper
        ( 0.000, 0.682),  # sharp pointed heart chin!
        (-0.034, 0.700),  # right chin taper
        (-0.068, 0.724),  # right jaw lower
        (-0.100, 0.758),  # right jaw upper
        (-0.120, 0.802),  # right cheek widest
        (-0.106, 0.844),  # right lobe outer shoulder
        (-0.068, 0.868),  # right lobe high peak
        (-0.028, 0.854),  # right lobe inner rise
    ]  # 16 pts -> 96 tris

    def heart_sweep(px, pz):
        return 0.015 * (px / 0.120) ** 2 + 0.008 * ((pz - 0.775) / 0.09) ** 2

    mb.add_wing(
        "head_heart", "head_heart", heart_pts,
        center_xz=(0.000, 0.774), y_base=-0.016, half_thick=0.056,
        sweep_y_fn=heart_sweep, rect=r_head, mirror_x=False,
        alpha=0.72, shoulder_ratio=0.80,
    )

    # ------------------------------------------------------------------
    # 2. SWEEPING DORSAL FIN CREST (60 tris)
    # ------------------------------------------------------------------
    crest_pts = [
        (-0.032, 0.828),
        (-0.042, 0.874),
        (-0.034, 0.918),
        (-0.056, 0.968),  # dramatic sweeping upper fin tip!
        (-0.006, 0.948),
        ( 0.024, 0.916),
        ( 0.042, 0.876),
        ( 0.034, 0.828),
        ( 0.012, 0.812),
        (-0.012, 0.812),
    ]
    mb.add_wing(
        "head_crest", "crest", crest_pts,
        center_xz=(0.000, 0.878), y_base=0.008, half_thick=0.015,
        sweep_y_fn=lambda px, pz: 0.028 * max(0.0, (pz - 0.83) / 0.13),
        rect=r_crest, mirror_x=False, alpha=0.68, shoulder_ratio=0.76,
    )

    # ------------------------------------------------------------------
    # 3. TWO HUGE SCALLOPED BETTA-FISH ACOUSTIC FAN EARS (84 tris x 2 = 168 tris)
    #    Deeply scalloped betta-fin silhouette sweeping wide & high!
    # ------------------------------------------------------------------
    ear_contour = [
        (0.062, 0.826),  # upper head temple join
        (0.114, 0.896),  # inner upper arch
        (0.184, 0.976),  # tall sweeping top lobe
        (0.252, 0.986),  # outer upper scallop tip 1
        (0.268, 0.922),  # DEEP concave notch 1
        (0.344, 0.896),  # bold wide scallop tip 2!
        (0.296, 0.832),  # DEEP concave notch 2
        (0.336, 0.772),  # lower-mid scallop tip 3!
        (0.262, 0.736),  # DEEP concave notch 3
        (0.254, 0.680),  # bottom trailing scallop tip 4!
        (0.194, 0.706),  # lower edge dip
        (0.136, 0.714),  # inner lower edge
        (0.084, 0.742),  # lower temple join
        (0.060, 0.784),  # core socket overlap
    ]  # 14 pts -> 84 tris each!

    def ear_sweep(px, pz):
        d = max(0.0, px - 0.060)
        return 0.016 + 0.185 * (d ** 1.25) - 0.025 * ((pz - 0.82) / 0.16) ** 2

    # Right ear (-X, larger sweeping arch matching encore.jpg)
    ear_contour_r = [(x * 1.08, z + 0.008) for (x, z) in ear_contour]
    mb.add_wing(
        "ear_fan_r", "ear_fan", ear_contour_r,
        center_xz=(0.184, 0.824), y_base=0.004, half_thick=0.014,
        sweep_y_fn=ear_sweep, rect=r_ear_r, mirror_x=True,
        alpha=0.72, shoulder_ratio=0.72,
    )
    # Left ear (+X, graceful upward tilt matching encore.jpg)
    ear_contour_l = [(x * 0.96, z + 0.018) for (x, z) in ear_contour]
    mb.add_wing(
        "ear_fan_l", "ear_fan", ear_contour_l,
        center_xz=(0.174, 0.834), y_base=0.004, half_thick=0.014,
        sweep_y_fn=ear_sweep, rect=r_ear_l, mirror_x=False,
        alpha=0.72, shoulder_ratio=0.72,
    )

    # Small pointed rose-pink cheek-spike fins anchoring ear bases (36 tris x 2 = 72 tris)
    cheek_pts = [
        (0.086, 0.802),
        (0.132, 0.788),
        (0.158, 0.764),
        (0.118, 0.748),
        (0.084, 0.758),
        (0.076, 0.782),
    ]
    mb.add_wing(
        "cheek_fin_r", "pink_armor", cheek_pts,
        center_xz=(0.110, 0.774), y_base=-0.010, half_thick=0.013,
        sweep_y_fn=lambda px, pz: 0.02 * (px - 0.08), rect=r_cheek_r, mirror_x=True,
    )
    mb.add_wing(
        "cheek_fin_l", "pink_armor", cheek_pts,
        center_xz=(0.110, 0.774), y_base=-0.010, half_thick=0.013,
        sweep_y_fn=lambda px, pz: 0.02 * (px - 0.08), rect=r_cheek_l, mirror_x=False,
    )

    # ------------------------------------------------------------------
    # 4. SLEEK NECK & HOURGLASS CYBER-POP TORSO + SCULPTED BUSTS
    # ------------------------------------------------------------------
    mb.add_tube(
        "neck", "bodysuit",
        points=[(0.0, -0.005, 0.710), (0.0, -0.002, 0.676), (0.0, 0.002, 0.638)],
        radii=[0.021, 0.018, 0.027],
        segs=6, rect=r_bits[4],
    )

    torso_profile = [
        (0.034, 0.436),  # pelvis base
        (0.062, 0.468),  # sleek hips
        (0.050, 0.502),  # lower waist flare
        (0.035, 0.538),  # slender wasp waist!
        (0.044, 0.576),  # ribcage
        (0.064, 0.614),  # chest/bust band
        (0.062, 0.642),  # upper shoulder line
        (0.030, 0.660),  # collarbone neck socket
    ]  # 8 rings x 10 segs -> 160 tris

    def torso_deform(theta, vn, rad, z):
        dy = -0.008 * math.sin(vn * math.pi)
        dx = -0.007 * math.sin((vn - 0.3) * math.pi)
        return rad, dx, dy, 0.0

    mb.add_lathe(
        "torso", "torso", torso_profile, segs=10, rect=r_torso,
        center=(0.0, 0.0, 0.0), scale_xy=(1.02, 0.76), deform_fn=torso_deform,
    )

    # Sculpted glossy rose-pink bust bodice cups (36 tris x 2 = 72 tris)
    mb.add_sphere(
        "bust_r", "pink_armor", (-0.028, -0.043, 0.606), 0.030, 6, 4,
        rect=r_bits[0], scale_xyz=(1.08, 0.90, 0.92), rot_euler=(0.15, 0.0, -0.25),
    )
    mb.add_sphere(
        "bust_l", "pink_armor", (+0.028, -0.043, 0.606), 0.030, 6, 4,
        rect=r_bits[1], scale_xyz=(1.08, 0.90, 0.92), rot_euler=(0.15, 0.0, +0.25),
    )

    # ------------------------------------------------------------------
    # 5. FLARED POINTED ROSE-PINK SHOULDER PAULDRONS (48 tris x 2 = 96 tris)
    # ------------------------------------------------------------------
    pauld_pts = [
        (0.034, 0.640),
        (0.072, 0.666),
        (0.124, 0.676),  # sharper flared shoulder wing!
        (0.136, 0.644),
        (0.106, 0.612),
        (0.068, 0.606),
        (0.040, 0.618),
        (0.030, 0.630),
    ]
    mb.add_wing(
        "pauldron_r", "pauldron", pauld_pts,
        center_xz=(0.082, 0.638), y_base=-0.008, half_thick=0.018,
        sweep_y_fn=lambda px, pz: 0.015 * ((px - 0.04) / 0.09),
        rect=r_pauld_r, mirror_x=True, rot_euler=(0.20, 0.0, 0.12),
    )
    mb.add_wing(
        "pauldron_l", "pauldron", pauld_pts,
        center_xz=(0.082, 0.638), y_base=-0.008, half_thick=0.018,
        sweep_y_fn=lambda px, pz: 0.015 * ((px - 0.04) / 0.09),
        rect=r_pauld_l, mirror_x=False, rot_euler=(0.20, 0.0, -0.18),
    )

    # ------------------------------------------------------------------
    # 6. SLEEK V-HIP BELT + DRAMATIC FLARED ROSE-PINK & CYAN PEPLUM PETALS
    # ------------------------------------------------------------------
    belt_profile = [
        (0.052, 0.448),
        (0.063, 0.474),
        (0.054, 0.498),
        (0.042, 0.514),
    ]
    mb.add_lathe(
        "waist_belt", "pink_armor", belt_profile, segs=10, rect=r_belt,
        center=(0.0, -0.002, 0.0), scale_xy=(1.04, 0.80),
        deform_fn=lambda th, vn, r, z: (r, 0.0, 0.0, -0.022 * max(0.0, -math.sin(th)) * (1.0 - vn)),
    )

    peplum_side = [
        (0.036, 0.506),
        (0.106, 0.494),
        (0.168, 0.448),  # dramatic flared pointed hip petal!
        (0.144, 0.402),
        (0.092, 0.376),  # sharp lower thigh cyan point!
        (0.054, 0.412),
        (0.034, 0.454),
        (0.030, 0.484),
    ]
    mb.add_wing(
        "peplum_r", "peplum", peplum_side,
        center_xz=(0.088, 0.448), y_base=-0.016, half_thick=0.012,
        sweep_y_fn=lambda px, pz: 0.038 * max(0.0, (px - 0.036) / 0.12),
        rect=r_peplum_r, mirror_x=True, rot_euler=(0.0, 0.0, 0.24),
    )
    mb.add_wing(
        "peplum_l", "peplum", peplum_side,
        center_xz=(0.088, 0.448), y_base=-0.016, half_thick=0.012,
        sweep_y_fn=lambda px, pz: 0.038 * max(0.0, (px - 0.036) / 0.12),
        rect=r_peplum_l, mirror_x=False, rot_euler=(0.0, 0.0, -0.24),
    )

    peplum_back_pts = [
        (-0.068, 0.492),
        ( 0.000, 0.504),
        ( 0.068, 0.492),
        ( 0.088, 0.446),
        ( 0.050, 0.400),
        ( 0.000, 0.386),
        (-0.050, 0.400),
        (-0.088, 0.446),
    ]
    mb.add_wing(
        "peplum_back", "pink_armor", peplum_back_pts,
        center_xz=(0.0, 0.448), y_base=0.048, half_thick=0.012,
        sweep_y_fn=lambda px, pz: 0.025 * max(0.0, (0.49 - pz) / 0.10),
        rect=r_peplum_b, mirror_x=False,
    )

    # ------------------------------------------------------------------
    # 7. ICONIC STAGE-DIVA ARMS + BOLD FLARED WRIST CUFFS + POINTING HAND
    # ------------------------------------------------------------------
    arm_r_pts = [
        (-0.066,  0.000, 0.622),  # shoulder
        (-0.132, -0.008, 0.596),  # upper arm
        (-0.184, -0.014, 0.562),  # elbow outer
        (-0.172, -0.026, 0.526),  # forearm bend
        (-0.126, -0.036, 0.504),  # wrist
        (-0.080, -0.034, 0.498),  # hip contact
    ]
    arm_r_rads = [0.020, 0.016, 0.015, 0.014, 0.013, 0.013]
    mb.add_tube("arm_r", "bodysuit", arm_r_pts, arm_r_rads, segs=7, rect=r_arms[0])

    # Bold flared trumpet wrist cuffs matching encore.jpg!
    cuff_prof = [
        (0.017, -0.038),
        (0.030, -0.010),
        (0.054,  0.026),  # bold flared rose-pink cuff flare!
        (0.038,  0.038),
    ]
    mb.add_lathe(
        "cuff_r", "cuff", cuff_prof, segs=8, rect=r_cuffs[0],
        center=(-0.146, -0.032, 0.514), rot_euler=(0.22, -1.15, -0.25),
        scale_xy=(1.18, 0.92),
    )
    mb.add_sphere(
        "hand_r", "bodysuit", (-0.078, -0.034, 0.498), 0.019, 6, 4,
        rect=r_bits[2], scale_xyz=(1.25, 0.72, 0.85), rot_euler=(0.0, 0.15, 0.25),
    )

    arm_l_pts = [
        ( 0.066,  0.000, 0.622),  # shoulder
        ( 0.132, -0.016, 0.664),  # upper arm
        ( 0.188, -0.032, 0.714),  # elbow
        ( 0.236, -0.048, 0.774),  # forearm
        ( 0.278, -0.064, 0.832),  # wrist
        ( 0.302, -0.074, 0.866),  # hand base
    ]
    arm_l_rads = [0.020, 0.016, 0.015, 0.014, 0.013, 0.014]
    mb.add_tube("arm_l", "bodysuit", arm_l_pts, arm_l_rads, segs=7, rect=r_arms[1])

    mb.add_lathe(
        "cuff_l", "cuff", cuff_prof, segs=8, rect=r_cuffs[1],
        center=(0.248, -0.053, 0.790), rot_euler=(0.24, -0.62, 0.28),
        scale_xy=(1.18, 0.92),
    )
    mb.add_sphere(
        "hand_l", "bodysuit", (0.306, -0.076, 0.874), 0.021, 6, 4,
        rect=r_bits[3], scale_xyz=(1.05, 0.82, 1.12), rot_euler=(0.2, -0.45, 0.2),
    )
    mb.add_tube(
        "finger_point", "bodysuit",
        points=[
            (0.312, -0.078, 0.886),
            (0.336, -0.090, 0.924),
            (0.358, -0.100, 0.960),
        ],
        radii=[0.0095, 0.0080, 0.0052],
        segs=6, rect=r_bits[5], end_tip_sharp=False,
    )

    # ------------------------------------------------------------------
    # 8. FOUR DRAMATIC SWEEPING DUAL-TONE SILK RIBBON STREAMERS (flat wide tape!)
    #    Rose-pink on one face, luminous aqua-cyan on the opposite face!
    # ------------------------------------------------------------------
    # Ribbon L1 (Upper-Left sweeping grand wide S-curve billowing to -X!)
    rib_0_pts = [
        (-0.042,  0.044, 0.476),
        (-0.118,  0.068, 0.452),
        (-0.208,  0.078, 0.422),
        (-0.296,  0.062, 0.378),
        (-0.354,  0.020, 0.316),
        (-0.354, -0.028, 0.248),
        (-0.304, -0.056, 0.194),
        (-0.236, -0.062, 0.168),
    ]
    rib_0_rads = [0.015, 0.022, 0.028, 0.032, 0.030, 0.025, 0.018, 0.009]
    mb.add_tube(
        "ribbon_0", "ribbon", rib_0_pts, rib_0_rads, segs=6, rect=r_ribbons[0],
        scale_ab=(0.18, 1.78), twist_rad=1.05, end_tip_sharp=False,
    )

    # Ribbon L2 (Lower-Left deeper flowing silk ribbon)
    rib_1_pts = [
        (-0.028,  0.050, 0.454),
        (-0.094,  0.082, 0.408),
        (-0.174,  0.094, 0.348),
        (-0.254,  0.078, 0.282),
        (-0.312,  0.040, 0.214),
        (-0.324, -0.002, 0.148),
        (-0.286, -0.028, 0.104),
        (-0.228, -0.034, 0.086),
    ]
    rib_1_rads = [0.014, 0.020, 0.026, 0.030, 0.029, 0.024, 0.017, 0.008]
    mb.add_tube(
        "ribbon_1", "ribbon", rib_1_pts, rib_1_rads, segs=6, rect=r_ribbons[1],
        scale_ab=(0.18, 1.75), twist_rad=-0.90, end_tip_sharp=False,
    )

    # Ribbon R1 (Outer-Right wide sweeping S-ribbon billowing to +X)
    rib_2_pts = [
        ( 0.042,  0.044, 0.482),
        ( 0.120,  0.068, 0.450),
        ( 0.206,  0.078, 0.412),
        ( 0.288,  0.062, 0.366),
        ( 0.342,  0.026, 0.308),
        ( 0.344, -0.018, 0.244),
        ( 0.298, -0.046, 0.194),
        ( 0.240, -0.052, 0.168),
    ]
    rib_2_rads = [0.015, 0.022, 0.028, 0.031, 0.029, 0.024, 0.017, 0.008]
    mb.add_tube(
        "ribbon_2", "ribbon", rib_2_pts, rib_2_rads, segs=6, rect=r_ribbons[2],
        scale_ab=(0.18, 1.78), twist_rad=-1.05, end_tip_sharp=False,
    )

    # Ribbon R2 (Inner-Right flowing silk ribbon draping gracefully downward)
    rib_3_pts = [
        ( 0.030,  0.052, 0.458),
        ( 0.086,  0.088, 0.404),
        ( 0.148,  0.098, 0.340),
        ( 0.196,  0.086, 0.274),
        ( 0.212,  0.054, 0.212),
        ( 0.190,  0.022, 0.162),
        ( 0.152,  0.008, 0.132),
    ]
    rib_3_rads = [0.014, 0.020, 0.025, 0.027, 0.024, 0.017, 0.008]
    mb.add_tube(
        "ribbon_3", "ribbon", rib_3_pts, rib_3_rads, segs=6, rect=r_ribbons[3],
        scale_ab=(0.18, 1.72), twist_rad=0.80, end_tip_sharp=False,
    )

    # ------------------------------------------------------------------
    # 9. GRACEFULLY CROSSED GLOSSY BLACK LEGS WITH GLOWING CYAN STRIPES
    # ------------------------------------------------------------------
    # Right Leg (-X hip -> crosses gracefully forward -> steps down-left to ground)
    leg_r_pts = [
        (-0.036, -0.002, 0.456),  # right hip
        (-0.004, -0.024, 0.378),  # upper thigh crossing forward
        ( 0.018, -0.042, 0.300),  # lower thigh
        ( 0.020, -0.044, 0.250),  # graceful knee
        (-0.014, -0.034, 0.184),  # upper calf
        (-0.052, -0.022, 0.126),  # lower shin
        (-0.078, -0.012, 0.084),  # right ankle
    ]
    leg_r_rads = [0.040, 0.034, 0.027, 0.024, 0.025, 0.019, 0.016]
    mb.add_tube("leg_r", "leg", leg_r_pts, leg_r_rads, segs=7, rect=r_legs[0])

    # Left Leg (+X hip -> crosses gracefully behind -> steps down-right to ground)
    leg_l_pts = [
        ( 0.036,  0.006, 0.456),  # left hip
        ( 0.024,  0.018, 0.378),  # upper thigh behind
        (-0.006,  0.022, 0.304),  # lower thigh behind right knee
        (-0.016,  0.014, 0.252),  # left knee
        ( 0.012,  0.008, 0.184),  # upper calf
        ( 0.042,  0.004, 0.126),  # lower shin
        ( 0.062,  0.000, 0.084),  # left ankle
    ]
    leg_l_rads = [0.040, 0.034, 0.027, 0.024, 0.025, 0.019, 0.016]
    mb.add_tube("leg_l", "leg", leg_l_pts, leg_l_rads, segs=7, rect=r_legs[1])

    # ------------------------------------------------------------------
    # 10. DRAMATIC ROSE-PINK & CYAN POINTED STILETTO ANKLE BOOTS (GROUNDED Z=0)
    # ------------------------------------------------------------------
    boot_cuff_prof = [
        (0.020, 0.044),
        (0.024, 0.072),
        (0.032, 0.104),
        (0.038, 0.122),  # flared sculpted boot collar!
    ]
    # Right Boot (-X side, grounded at Z = 0.0)
    mb.add_lathe(
        "boot_cuff_r", "boot_cuff", boot_cuff_prof, segs=8, rect=r_boots[0],
        center=(-0.078, -0.012, 0.0), rot_euler=(0.08, -0.22, -0.25),
        scale_xy=(0.95, 1.15),
    )
    mb.add_tube(
        "boot_toe_r", "boot_toe",
        points=[
            (-0.078, -0.006, 0.072),
            (-0.094, -0.042, 0.046),
            (-0.106, -0.082, 0.022),
            (-0.114, -0.108, 0.008),  # razor-sharp stiletto toe touching floor!
        ],
        radii=[0.022, 0.021, 0.014, 0.007],
        segs=6, rect=r_boots[2], scale_ab=(0.88, 1.05), end_tip_sharp=True,
    )
    mb.add_tube(
        "boot_heel_r", "pink_armor",
        points=[
            (-0.080, -0.004, 0.074),
            (-0.074,  0.016, 0.042),
            (-0.070,  0.022, 0.008),  # spike stiletto heel grounded!
        ],
        radii=[0.013, 0.0085, 0.0055],
        segs=6, rect=r_boots[4], end_tip_sharp=False,
    )

    # Left Boot (+X side, grounded at Z = 0.0)
    mb.add_lathe(
        "boot_cuff_l", "boot_cuff", boot_cuff_prof, segs=8, rect=r_boots[1],
        center=(0.062, 0.000, 0.0), rot_euler=(0.08, 0.22, 0.22),
        scale_xy=(0.95, 1.15),
    )
    mb.add_tube(
        "boot_toe_l", "boot_toe",
        points=[
            (0.062,  0.006, 0.072),
            (0.076, -0.032, 0.046),
            (0.088, -0.074, 0.022),
            (0.096, -0.102, 0.008),  # razor-sharp stiletto toe touching floor!
        ],
        radii=[0.022, 0.021, 0.014, 0.007],
        segs=6, rect=r_boots[3], scale_ab=(0.88, 1.05), end_tip_sharp=True,
    )
    mb.add_tube(
        "boot_heel_l", "pink_armor",
        points=[
            (0.064,  0.008, 0.074),
            (0.058,  0.026, 0.042),
            (0.054,  0.032, 0.008),  # spike stiletto heel grounded!
        ],
        radii=[0.013, 0.0085, 0.0055],
        segs=6, rect=r_boots[5], end_tip_sharp=False,
    )

    # ------------------------------------------------------------------
    # Normalize: Z_min == 0.0, X/Y centered at 0.0, max_extent == 1.0
    # ------------------------------------------------------------------
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = 1.0 / max(max_x - min_x, max_y - min_y, max_z - min_z)

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4x1K PBR Texture Painter + 6px Gutter Dilation
# ---------------------------------------------------------------------------
def dilate_islands(img_arr: np.ndarray, mask: np.ndarray, iters: int = 6) -> np.ndarray:
    """Nearest-neighbor 8-way gutter dilation for crisp mipmaps with zero UV seam bleeding."""
    out = img_arr.copy()
    cur_mask = mask.copy()
    h, w = cur_mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(iters):
        grown = cur_mask.copy()
        new_vals = np.zeros_like(out, dtype=np.float32)
        counts = np.zeros((h, w), dtype=np.float32)
        for dy, dx in shifts:
            src_y0 = max(0, -dy); src_y1 = min(h, h - dy)
            src_x0 = max(0, -dx); src_x1 = min(w, w - dx)
            dst_y0 = max(0,  dy); dst_y1 = min(h, h + dy)
            dst_x0 = max(0,  dx); dst_x1 = min(w, w + dx)
            sm = cur_mask[src_y0:src_y1, src_x0:src_x1]
            fill_here = sm & (~cur_mask[dst_y0:dst_y1, dst_x0:dst_x1])
            if np.any(fill_here):
                sub_src = out[src_y0:src_y1, src_x0:src_x1]
                new_vals[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += sub_src[fill_here]
                counts[dst_y0:dst_y1, dst_x0:dst_x1][fill_here] += 1.0
                grown[dst_y0:dst_y1, dst_x0:dst_x1] |= fill_here
        upd = counts > 0.0
        if not np.any(upd):
            break
        out[upd] = new_vals[upd] / counts[upd, None]
        cur_mask = grown
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    # OpenGL/glTF tangent-space normal (+X right, +Y up, +Z out)
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def star5_mask(dx: np.ndarray, dy: np.ndarray, r_outer: float, r_inner_ratio: float = 0.40, rot_rad: float = 0.0) -> np.ndarray:
    """Exact straight-edged 5-pointed star polygon mask centered at (0,0)."""
    ang = np.arctan2(dy, dx) - rot_rad - math.pi * 0.5
    rad = np.sqrt(dx * dx + dy * dy)
    half_sec = math.pi / 5.0
    sector = 2.0 * half_sec
    a = np.abs(((ang + half_sec) % sector) - half_sec)
    r_in = r_outer * r_inner_ratio
    sin_hs = math.sin(half_sec)
    r_exact = (r_outer * r_in * sin_hs) / (r_in * np.sin(half_sec - a) + r_outer * np.sin(a) + 1e-6)
    return np.clip((r_exact - rad) / (r_outer * 0.055), 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.16, 0.12, 0.15], dtype=np.float32)
    ao     = np.full((H, W), 1.0, dtype=np.float32)
    rough  = np.full((H, W), 0.35, dtype=np.float32)
    metal  = np.full((H, W), 0.15, dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)
    mask   = np.zeros((H, W), dtype=bool)

    # Signature Encore Cyber-Pop Palette (sRGB float)
    PINK_BASE  = np.array([0.94, 0.40, 0.65], dtype=np.float32)   # vibrant metallic rose-pink
    PINK_HI    = np.array([0.99, 0.64, 0.80], dtype=np.float32)   # specular bubble-pink highlight
    PINK_DEEP  = np.array([0.66, 0.18, 0.42], dtype=np.float32)   # rich magenta-rose crease shadow
    CYAN_BASE  = np.array([0.14, 0.88, 0.82], dtype=np.float32)   # luminous aqua-cyan fin membrane
    CYAN_HI    = np.array([0.46, 0.99, 0.94], dtype=np.float32)   # glowing star-eye / trim aqua
    CYAN_DEEP  = np.array([0.05, 0.50, 0.52], dtype=np.float32)   # deep teal rib shading
    BLACK_SUIT = np.array([0.075, 0.078, 0.095], dtype=np.float32) # glossy jet-black cyber-latex
    BLACK_SPEC = np.array([0.14, 0.15, 0.18], dtype=np.float32)   # sheen highlight on bodysuit
    GRILLE_BG  = np.array([0.075, 0.080, 0.098], dtype=np.float32) # dark acoustic speaker plate
    GRILLE_HOL = np.array([0.018, 0.020, 0.028], dtype=np.float32) # dark speaker perforations

    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * W)))
        x1 = min(W, int(math.ceil(r.u1 * W)))
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)))
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)))
        if x1 <= x0 or y1 <= y0:
            continue

        yy, xx = np.mgrid[y0:y1, x0:x1]
        u = np.clip(((xx + 0.5) / W - r.u0) / max(1e-6, (r.u1 - r.u0)), 0.0, 1.0)
        v = np.clip((1.0 - (yy + 0.5) / H - r.v0) / max(1e-6, (r.v1 - r.v0)), 0.0, 1.0)
        mask[y0:y1, x0:x1] = True

        sub_c = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        sub_ao = np.ones((y1 - y0, x1 - x0), dtype=np.float32)
        sub_r = np.full((y1 - y0, x1 - x0), 0.28, dtype=np.float32)
        sub_m = np.full((y1 - y0, x1 - x0), 0.25, dtype=np.float32)
        sub_h = np.full((y1 - y0, x1 - x0), 0.50, dtype=np.float32)
        sub_e = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        # Deterministic micro-grain for metallic satin sheen
        grain = 0.015 * np.sin(u * 90.0 + v * 65.0) * np.cos(u * 45.0 - v * 80.0)

        if r.role == "head_heart":
            # Front half: u in [0.02, 0.47], Back half: u in [0.53, 0.98]
            is_front = u < 0.50
            hx = np.where(is_front, (u - 0.245) / 0.225, (u - 0.755) / 0.225)
            hz = (v - 0.50) / 0.47

            # True iconic pointed-chin heart distance field (grille_d < 1.0 inside heart!)
            ax = np.abs(hx)
            zz = hz + 0.04
            # Upper twin rounded heart lobes
            d_lobe = np.sqrt(((ax - 0.28) / 0.40) ** 2 + ((zz - 0.24) / 0.39) ** 2)
            # Lower crisp pointed V-chin tapering cleanly to (0, -0.74)
            d_chin = (ax / 0.68) + np.maximum(0.0, 0.24 - zz) / 0.96
            # Blend lobes (top) and V-chin (bottom) smoothly at zz = 0.24
            d_v_top = np.where(zz > 0.24, d_lobe, np.minimum(d_lobe, d_chin))
            # Keep crisp top cleft notch along centerline above zz = 0.14
            grille_d = np.where((zz > 0.14) & (ax < 0.28), d_lobe, d_v_top)

            # Base glossy rose-pink shell on both front bezel and back dome
            dome_grad = np.clip(1.0 - 0.32 * (hx * hx + hz * hz), 0.42, 1.0)
            sub_c[:] = PINK_DEEP * (1.0 - dome_grad[..., None]) + PINK_BASE * dome_grad[..., None]
            sub_c += PINK_HI * (0.22 * np.exp(-((hx + 0.28) ** 2 + (hz - 0.34) ** 2) * 3.5))[..., None]
            sub_r[:] = 0.21
            sub_m[:] = 0.44
            sub_h[:] = 0.70 - 0.12 * np.clip(grille_d, 0.0, 1.4)

            # Front acoustic speaker grille recessed inside the glossy rose-pink heart frame!
            in_grille = is_front & (grille_d < 0.96)
            bezel_ring = is_front & (grille_d >= 0.92) & (grille_d < 1.12)

            # Dark acoustic speaker plate + crisp circular honeycomb perforations!
            gx_p = np.sin(hx * 58.0)
            gz_p = np.sin(hz * 58.0 + 0.5 * math.pi * (np.floor(hx * 18.5) % 2))
            hole = np.clip((gx_p * gx_p + gz_p * gz_p - 0.50) / 0.40, 0.0, 1.0)
            grille_col = GRILLE_BG * (1.0 - 0.76 * hole[..., None]) + GRILLE_HOL * (0.76 * hole[..., None])
            rim_ao = np.clip((0.98 - grille_d) / 0.18, 0.36, 1.0)
            sub_c = np.where(in_grille[..., None], grille_col * rim_ao[..., None], sub_c)
            sub_r = np.where(in_grille, 0.34 + 0.36 * hole, sub_r)
            sub_m = np.where(in_grille, 0.34 * (1.0 - hole), sub_m)
            sub_ao = np.where(in_grille, 0.52 + 0.48 * rim_ao * (1.0 - 0.42 * hole), sub_ao)
            sub_h = np.where(in_grille, 0.32 - 0.16 * hole, sub_h)
            sub_h = np.where(bezel_ring, 0.80, sub_h)
            sub_c = np.where(bezel_ring[..., None], np.clip(sub_c * 1.14, 0.0, 1.0), sub_c)

            # TWO RAZOR-SHARP GLOWING AQUA-CYAN 5-POINTED LED STAR EYES!
            star_r = star5_mask(hx + 0.27, hz - 0.14, r_outer=0.22, r_inner_ratio=0.39, rot_rad=-0.10)
            star_l = star5_mask(hx - 0.27, hz - 0.14, r_outer=0.22, r_inner_ratio=0.39, rot_rad=+0.10)
            stars = np.where(in_grille, np.maximum(star_r, star_l), 0.0)
            halo_r = np.exp(-(((hx + 0.27) ** 2 + (hz - 0.14) ** 2) / 0.045))
            halo_l = np.exp(-(((hx - 0.27) ** 2 + (hz - 0.14) ** 2) / 0.045))
            halo = np.where(in_grille, np.clip(np.maximum(halo_r, halo_l) * 0.36, 0.0, 0.45), 0.0)

            sub_c = sub_c * (1.0 - stars[..., None]) + CYAN_HI * stars[..., None]
            sub_c = np.clip(sub_c + CYAN_BASE * halo[..., None] * 0.40, 0.0, 1.0)
            sub_e = CYAN_HI * (stars[..., None] * 1.12 + halo[..., None] * 0.22)
            sub_r = np.where(stars > 0.3, 0.14, sub_r)

            # Back heart shell panel seams + glowing cyan acoustic heart ring
            back_ring = (~is_front) & (np.abs(grille_d - 0.62) < 0.07)
            sub_c = np.where(back_ring[..., None], CYAN_BASE, sub_c)
            sub_e = np.where(back_ring[..., None], CYAN_BASE * 0.45, sub_e)
            sub_h = np.where(back_ring, 0.44, sub_h)

        elif r.role == "ear_fan":
            # Front half: u in [0.02, 0.47], Back half: u in [0.53, 0.98]
            is_front = u < 0.50
            ex = np.where(is_front, (u - 0.02) / 0.45, (u - 0.53) / 0.45)
            ez = (v - 0.03) / 0.94
            ex = np.clip(ex, 0.0, 1.0)
            ez = np.clip(ez, 0.0, 1.0)

            # Polar coords from ear anchor socket at (0.02, 0.38)
            dx = ex - 0.02
            dz = ez - 0.38
            dist = np.sqrt(dx * dx + dz * dz)
            ang = np.arctan2(dz, np.maximum(0.01, dx))

            # Luminous translucent-look aqua-cyan acoustic membrane with fine concentric ripple grooves!
            ripples = 0.5 + 0.5 * np.sin(dist * 74.0)
            mem_grad = np.clip(0.32 + 0.68 * ex, 0.0, 1.0)
            sub_c[:] = CYAN_DEEP * (1.0 - mem_grad[..., None]) + CYAN_BASE * mem_grad[..., None]
            sub_c += CYAN_HI * (0.24 * ripples * mem_grad)[..., None]
            sub_r[:] = 0.23 + 0.10 * ripples
            sub_m[:] = 0.16
            sub_h[:] = 0.48 + 0.05 * ripples
            sub_e[:] = CYAN_BASE * (0.22 * mem_grad[..., None])

            # Bold sculpted glossy rose-pink radial fin rays aligning cleanly with the 4 scalloped lobes!
            ray_angles = [-0.46, -0.10, 0.26, 0.62, 0.92]
            ray_mask = np.zeros_like(ex)
            for ra in ray_angles:
                ang_d = np.abs(ang - ra) * (0.34 + 0.66 * dist)
                w_ray = 0.048 * (1.18 - 0.42 * dist)
                ray_mask = np.maximum(ray_mask, np.clip(1.0 - ang_d / w_ray, 0.0, 1.0))

            # Glossy rose-pink outer scalloped rim border + inner root arch!
            outer_rim = np.clip((dist - 0.82) / 0.075, 0.0, 1.0)
            top_bot_rim = np.clip((0.11 - ez) / 0.08, 0.0, 1.0) + np.clip((ez - 0.88) / 0.08, 0.0, 1.0)
            root_cap = np.clip((0.18 - ex) / 0.085, 0.0, 1.0)
            pink_f = np.clip(np.maximum.reduce([ray_mask, outer_rim, top_bot_rim, root_cap]), 0.0, 1.0)

            pink_col = PINK_BASE * (0.85 + 0.22 * (1.0 - ex[..., None])) + PINK_HI * 0.14 * pink_f[..., None]
            sub_c = sub_c * (1.0 - pink_f[..., None]) + np.clip(pink_col, 0.0, 1.0) * pink_f[..., None]
            sub_e = sub_e * (1.0 - pink_f[..., None])
            sub_r = sub_r * (1.0 - pink_f) + 0.19 * pink_f
            sub_m = sub_m * (1.0 - pink_f) + 0.45 * pink_f
            sub_h = sub_h * (1.0 - pink_f) + (0.78 + 0.08 * pink_f) * pink_f
            crease = np.clip(pink_f * (1.0 - pink_f) * 4.0, 0.0, 0.55)
            sub_ao = 1.0 - 0.36 * crease

        elif r.role == "crest":
            is_front = u < 0.50
            cx_l = np.where(is_front, (u - 0.02) / 0.45, (u - 0.53) / 0.45)
            cz_l = (v - 0.03) / 0.94
            edge_dist = np.minimum(cx_l, 1.0 - cx_l)
            rim_f = np.clip((0.24 - edge_dist) / 0.08, 0.0, 1.0)
            rim_f = np.maximum(rim_f, np.clip((0.16 - cz_l) / 0.08, 0.0, 1.0))
            rib = 0.5 + 0.5 * np.sin(cz_l * 34.0)
            cyan_c = CYAN_BASE * (0.82 + 0.25 * rib[..., None])
            sub_c = cyan_c * (1.0 - rim_f[..., None]) + PINK_BASE * rim_f[..., None]
            sub_e = CYAN_BASE * (0.28 * (1.0 - rim_f[..., None]))
            sub_r = 0.22 * rim_f + 0.26 * (1.0 - rim_f)
            sub_m = 0.42 * rim_f + 0.16 * (1.0 - rim_f)
            sub_h = 0.72 * rim_f + (0.48 + 0.05 * rib) * (1.0 - rim_f)

        elif r.role == "torso":
            d_front = np.abs(((u - 0.75 + 0.5) % 1.0) - 0.5)
            d_back  = np.abs(((u - 0.25 + 0.5) % 1.0) - 0.5)

            sheen = 0.5 + 0.5 * np.cos((u - 0.75) * 4.0 * math.pi)
            sub_c[:] = BLACK_SUIT + (BLACK_SPEC - BLACK_SUIT) * (0.35 * sheen[..., None])
            sub_r[:] = 0.22 + 0.06 * (1.0 - sheen)
            sub_m[:] = 0.22
            sub_h[:] = 0.50

            bodice_v = np.clip((v - 0.56) / 0.06, 0.0, 1.0) * np.clip((0.88 - v) / 0.06, 0.0, 1.0)
            collar_cut = np.clip((d_front - 0.06 * np.clip((v - 0.72) / 0.14, 0.0, 1.0)) / 0.04, 0.0, 1.0)
            bodice_f = bodice_v * np.where(v > 0.74, collar_cut, 1.0)

            pelvis_f = np.clip((0.26 - v - 0.14 * d_front) / 0.05, 0.0, 1.0)
            pink_f = np.maximum(bodice_f, pelvis_f)

            pink_col = PINK_BASE * (0.90 + 0.16 * sheen[..., None])
            sub_c = sub_c * (1.0 - pink_f[..., None]) + np.clip(pink_col, 0.0, 1.0) * pink_f[..., None]
            sub_r = sub_r * (1.0 - pink_f) + 0.20 * pink_f
            sub_m = sub_m * (1.0 - pink_f) + 0.44 * pink_f
            sub_h = sub_h + 0.18 * pink_f

            mid_v = np.clip((v - 0.24) / 0.05, 0.0, 1.0) * np.clip((0.56 - v) / 0.05, 0.0, 1.0)
            stripe_center = np.exp(-((d_front / 0.024) ** 2)) * mid_v
            stripe_flank = np.exp(-(((d_front - 0.075) / 0.020) ** 2)) * mid_v * np.clip((v - 0.32) / 0.12, 0.0, 1.0)
            stripe_back = np.exp(-((d_back / 0.024) ** 2)) * mid_v * 0.75
            cyan_s = np.clip(np.maximum.reduce([stripe_center, stripe_flank, stripe_back]), 0.0, 1.0)

            sub_c = sub_c * (1.0 - cyan_s[..., None]) + CYAN_HI * cyan_s[..., None]
            sub_e = CYAN_HI * (cyan_s[..., None] * 0.85)
            sub_r = sub_r * (1.0 - cyan_s) + 0.16 * cyan_s

        elif r.role == "pauldron":
            is_front = u < 0.50
            px_l = np.where(is_front, (u - 0.02) / 0.45, (u - 0.53) / 0.45)
            pz_l = (v - 0.03) / 0.94
            layer_seam = np.exp(-(((pz_l - 0.42) / 0.04) ** 2))
            cyan_trim = np.clip((0.18 - pz_l) / 0.08, 0.0, 1.0) * 0.75
            sub_c[:] = PINK_BASE * (0.86 + 0.20 * pz_l[..., None]) + PINK_HI * (0.14 * (1.0 - px_l[..., None]))
            sub_c = sub_c * (1.0 - 0.28 * layer_seam[..., None])
            sub_c = sub_c * (1.0 - cyan_trim[..., None]) + CYAN_BASE * cyan_trim[..., None]
            sub_e = CYAN_BASE * (cyan_trim[..., None] * 0.30)
            sub_r[:] = 0.20
            sub_m[:] = 0.46
            sub_h[:] = 0.64 - 0.18 * layer_seam

        elif r.role == "peplum":
            is_front = u < 0.50
            px_l = np.where(is_front, (u - 0.02) / 0.45, (u - 0.53) / 0.45)
            pz_l = (v - 0.03) / 0.94
            in_cyan = (px_l > 0.14) & (px_l < 0.72) & (pz_l > 0.08) & (pz_l < 0.58) & ((px_l + pz_l) < 1.02)
            cyan_f = in_cyan.astype(np.float32)
            sub_c[:] = PINK_BASE * (0.88 + 0.18 * pz_l[..., None])
            sub_c = sub_c * (1.0 - cyan_f[..., None]) + CYAN_BASE * cyan_f[..., None]
            sub_e = CYAN_BASE * (cyan_f[..., None] * 0.40)
            sub_r[:] = 0.20 + 0.06 * cyan_f
            sub_m[:] = 0.45 * (1.0 - cyan_f) + 0.18 * cyan_f
            sub_h[:] = 0.66 - 0.10 * cyan_f

        elif r.role == "ribbon":
            is_cyan_face = (u > 0.48) & (u < 0.96)
            edge_dist = np.minimum(np.abs(u - 0.48), np.abs(u - 0.96))
            pink_border = np.clip((0.055 - edge_dist) / 0.025, 0.0, 1.0)
            silk_rib = 0.5 + 0.5 * np.sin(v * 58.0)

            pink_c = PINK_BASE * (0.86 + 0.20 * silk_rib[..., None]) + PINK_HI * (0.14 * (1.0 - v[..., None]))
            cyan_c = CYAN_BASE * (0.84 + 0.22 * silk_rib[..., None]) + CYAN_HI * (0.12 * v[..., None])

            use_cyan = (is_cyan_face.astype(np.float32)) * (1.0 - pink_border)
            sub_c = np.clip(pink_c, 0.0, 1.0) * (1.0 - use_cyan[..., None]) + np.clip(cyan_c, 0.0, 1.0) * use_cyan[..., None]
            sub_e = CYAN_BASE * (use_cyan[..., None] * 0.24)
            sub_r[:] = 0.22 + 0.08 * silk_rib
            sub_m[:] = 0.42 * (1.0 - use_cyan) + 0.18 * use_cyan
            sub_h[:] = 0.56 + 0.05 * silk_rib + 0.10 * pink_border

        elif r.role == "leg":
            # Sleek glossy jet-black cyber-latex leggings with crisp glowing cyan lightning flashes!
            sheen = 0.5 + 0.5 * np.cos(u * 4.0 * math.pi)
            sub_c[:] = BLACK_SUIT + (BLACK_SPEC - BLACK_SUIT) * (0.38 * sheen[..., None])
            sub_r[:] = 0.20 + 0.06 * (1.0 - sheen)
            sub_m[:] = 0.24
            sub_h[:] = 0.50

            # Crisp glowing cyan diamond/lightning stripes visible on front, outer thigh & shin!
            s1 = np.exp(-(((u - 0.72 + 0.07 * np.sin(v * 6.0)) / 0.055) ** 2)) * np.clip(np.sin(v * math.pi * 2.2), 0.0, 1.0)
            s2 = np.exp(-(((u - 0.25 - 0.06 * np.sin(v * 5.5)) / 0.050) ** 2)) * np.clip(np.sin((v - 0.10) * math.pi * 2.2), 0.0, 1.0)
            s3 = np.exp(-(((u - 0.50 + 0.05 * np.cos(v * 6.0)) / 0.048) ** 2)) * np.clip(np.sin((v - 0.22) * math.pi * 2.4), 0.0, 1.0)
            stripe = np.clip(np.maximum.reduce([s1, s2, s3]), 0.0, 1.0)
            sub_c = sub_c * (1.0 - stripe[..., None]) + CYAN_HI * stripe[..., None]
            sub_e = CYAN_HI * (stripe[..., None] * 0.92)
            sub_r = sub_r * (1.0 - stripe) + 0.14 * stripe

        elif r.role == "cuff":
            # Flared glossy rose-pink wrist cuff with glowing aqua-cyan fin accent & collar rim
            cyan_band = np.clip((0.36 - v) / 0.08, 0.0, 1.0) * 0.85
            outer_fin = np.exp(-(((u - 0.50) / 0.14) ** 2)) * np.clip((v - 0.25) / 0.20, 0.0, 1.0) * np.clip((0.82 - v) / 0.18, 0.0, 1.0)
            cyan_f = np.clip(np.maximum(cyan_band, outer_fin), 0.0, 1.0)
            sub_c[:] = PINK_BASE * (0.90 + 0.16 * v[..., None])
            sub_c = sub_c * (1.0 - cyan_f[..., None]) + CYAN_BASE * cyan_f[..., None]
            sub_e = CYAN_BASE * (cyan_f[..., None] * 0.35)
            sub_r[:] = 0.20
            sub_m[:] = 0.45 * (1.0 - cyan_f) + 0.20 * cyan_f
            sub_h[:] = 0.62 - 0.10 * cyan_f

        elif r.role == "boot_cuff":
            # Glossy rose-pink sculpted ankle boot collar with bright aqua-cyan side panel & black tongue
            d_front = np.abs(((u - 0.75 + 0.5) % 1.0) - 0.5)
            d_side  = np.minimum(np.abs(((u - 0.00 + 0.5) % 1.0) - 0.5), np.abs(((u - 0.50 + 0.5) % 1.0) - 0.5))
            tongue = np.clip((0.10 - d_front) / 0.03, 0.0, 1.0) * np.clip((0.78 - v) / 0.12, 0.0, 1.0)
            cyan_inlay = np.clip((0.12 - d_side) / 0.04, 0.0, 1.0) * np.clip((v - 0.15) / 0.10, 0.0, 1.0) * np.clip((0.72 - v) / 0.10, 0.0, 1.0)
            sub_c[:] = PINK_BASE * (0.88 + 0.18 * v[..., None])
            sub_c = sub_c * (1.0 - cyan_inlay[..., None]) + CYAN_BASE * cyan_inlay[..., None]
            sub_c = sub_c * (1.0 - tongue[..., None]) + BLACK_SUIT * tongue[..., None]
            sub_e = CYAN_BASE * (cyan_inlay[..., None] * 0.42)
            sub_r[:] = 0.20
            sub_m[:] = 0.44 * (1.0 - tongue) + 0.20 * tongue
            sub_h[:] = 0.64 - 0.14 * tongue - 0.06 * cyan_inlay

        elif r.role == "boot_toe":
            # Razor-sharp glossy rose-pink stiletto toe with sleek glossy black instep cutout
            instep = np.exp(-(((u - 0.25) / 0.14) ** 2)) * np.clip((0.68 - v) / 0.15, 0.0, 1.0)
            sub_c[:] = PINK_BASE * (0.88 + 0.20 * v[..., None]) + PINK_HI * 0.08 * v[..., None]
            sub_c = sub_c * (1.0 - instep[..., None]) + BLACK_SUIT * instep[..., None]
            sub_r[:] = 0.19
            sub_m[:] = 0.46 * (1.0 - instep) + 0.20 * instep
            sub_h[:] = 0.64 - 0.12 * instep

        elif r.role == "pink_armor":
            # Glossy metallic rose-pink armor (busts, belt, cheek fins, back peplum, boot heels)
            grad = 0.85 + 0.22 * v
            sub_c[:] = np.clip(PINK_BASE * grad[..., None] + PINK_HI * 0.10 * (1.0 - np.abs(u - 0.5))[..., None], 0.0, 1.0)
            sub_r[:] = 0.20
            sub_m[:] = 0.46
            sub_h[:] = 0.62

        else:  # "bodysuit" (arms, hands, neck, pointing finger)
            sheen = 0.5 + 0.5 * np.cos(u * 4.0 * math.pi)
            sub_c[:] = BLACK_SUIT + (BLACK_SPEC - BLACK_SUIT) * (0.35 * sheen[..., None])
            sub_r[:] = 0.22 + 0.06 * (1.0 - sheen)
            sub_m[:] = 0.22
            sub_h[:] = 0.50

        sub_c = np.clip(sub_c + grain[..., None], 0.0, 1.0)
        albedo[y0:y1, x0:x1] = sub_c
        ao[y0:y1, x0:x1]     = np.clip(sub_ao, 0.25, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(sub_r, 0.12, 0.92)
        metal[y0:y1, x0:x1]  = np.clip(sub_m, 0.0, 0.88)
        height[y0:y1, x0:x1] = np.clip(sub_h, 0.0, 1.0)
        emiss[y0:y1, x0:x1]  = np.clip(sub_e, 0.0, 1.0)

    # 6px Gutter Dilation across all PBR channels
    albedo_d = dilate_islands(albedo, mask, iters=6)
    orm_raw  = np.stack([ao, rough, metal], axis=-1)
    orm_d    = dilate_islands(orm_raw, mask, iters=6)
    height_d = dilate_islands(height[..., None], mask, iters=6)[..., 0]
    normal_d = height_to_normal(height_d, strength=2.6)
    emiss_d  = dilate_islands(emiss, mask, iters=6)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_p   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_p      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_p   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_p = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    save_rgb(albedo_d, albedo_p)
    save_rgb(orm_d, orm_p)
    save_rgb(normal_d, normal_p)
    save_rgb(emiss_d, emissive_p)
    return albedo_p, orm_p, normal_p, emissive_p


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (4 x 1K packed PNGs, shared ORM for AO + MR)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Alpha"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(p: Path, colorspace: str):
        im = bpy.data.images.load(str(p), check_existing=False)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    # glTF Material Output node so Red channel of ORM exports cleanly as occlusionTexture
    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_in = gltf_grp.nodes.new("NodeGroupInput")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.45

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Studio Rendering (Fast Cycles CPU · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(srgb * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Encore_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.50, 0.52, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 185.0, 1.5, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 120.0, 1.9, (0.94, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 135.0, 1.7, (1.0, 0.94, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 100.0, 1.6, (0.92, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="encore_proof_"))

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

    im_3q      = render_view("matched_3q", (-0.42, -1.86, 0.56), (0.0, 0.0, 0.49), lens=50.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    im_back_3q = render_view("side_back",  ( 1.38,  1.38, 0.62), (0.0, 0.0, 0.49), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original station.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, f"Could not find original {MODEL_ID} in station.glb"

    bpy.context.view_layer.update()
    pts = [orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    orig_obj.parent = None
    orig_obj.matrix_world = Matrix.Identity(4)
    for v, p in zip(orig_obj.data.vertices, pts):
        v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
    orig_obj.data.update()
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location  = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    add_area_light("Shelf_Key",  (-0.5, -1.7, 1.65), (0.0, 0.0, 0.95), 145.0, 1.4, (1.0, 0.98, 0.96))
    add_area_light("Shelf_Fill", ( 1.4, -1.5, 1.35), (0.0, 0.0, 0.95),  90.0, 1.5, (0.94, 0.97, 1.0))
    add_area_light("Shelf_Top",  ( 0.0, -0.3, 1.72), (0.0, 0.0, 0.90),  75.0, 1.6, (1.0, 0.97, 0.94))

    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # 3. Compose 2x5 Proof Sheet (Color Top Row, Rec.709 Luma Bottom Row)
    PAD = 12
    HEADER_H = 74
    LABEL_H = 30
    SIDE_W = 36
    cols = 5
    W_ALL = SIDE_W + cols * PANEL + (cols + 1) * PAD
    H_ALL = HEADER_H + 2 * (LABEL_H + PANEL + PAD) + PAD

    sheet = Image.new("RGB", (W_ALL, H_ALL), (24, 20, 28))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_STATION_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(34, 24, 38))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(42, 232, 214), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(250, 240, 248), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(206, 198, 214), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (218, 72, 138) if not is_luma else (92, 92, 102)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(252, 248, 250, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(46, 32, 50))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(248, 236, 244), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(108, 74, 102), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_STATION_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(22, 16, 24), outline=(42, 232, 214), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(250, 244, 248), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_encore_mesh()
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=False,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_lights=False,
        export_cameras=False,
    )
    print(f"Exported GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    # Run all 3 mandatory validators
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    print("=== check-sculpt.mjs ===")
    print(cs.stdout.strip())
    if cs.returncode != 0:
        print(cs.stderr, file=sys.stderr)
        sys.exit(cs.returncode)

    cv = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True)
    print("=== check-vendor-mesh.mjs ===")
    print(cv.stdout.strip())
    if cv.returncode != 0:
        print(cv.stderr, file=sys.stderr)
        sys.exit(cv.returncode)

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True,
    )
    print("=== neon_preflight.py ===")
    print(pf.stdout.strip())
    if pf.stderr.strip():
        print(pf.stderr.strip(), file=sys.stderr)
    raw_json = pf.stdout[pf.stdout.index("{"):]
    preflight_data = json.loads(raw_json)
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Write metrics.json from re-imported GLB metrics
    tri_count = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": glb_path.stat().st_size,
        "check_sculpt_mjs": {
            "exit_code": cs.returncode,
            "stdout": [line for line in cs.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv.returncode,
            "stdout": [line for line in cv.stdout.strip().splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_station_triangles": ORIGINAL_STATION_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round(100.0 * (1.0 - tri_count / ORIGINAL_STATION_TRIS), 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_data.get("all_passed", False):
        print("ERROR: neon_preflight.py failed one or more checks!", file=sys.stderr)
        sys.exit(2)

    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
