#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Gorehusk (ribcage_brute, Gallery #3, Cabinet 13)
Headless quadruped gorilla-stance ribcage horror with massive riveted rusted-iron shoulder
pauldrons housing menacing glowing ruby-red eyes, a severed spinal neck-stump collar, a huge
gaping vertical ribcage chest-maw lined with 12 iron-tipped rib spikes, flayed sinew-and-bone
forelimbs planted in heavy riveted rusted-iron block fists, and stout braced hind legs flat on Z=0.0!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for ribcage_brute:
  - Target budget: ~1,600-2,600 tris (lean & dramatically sharper than the coarse 1,108-tri raw mesh!)
  - 1 OPAQUE PBR material (M_RibcageBrute), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=13px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "ribcage_brute"
  - Extras: {"model": "ribcage_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — zero repeated edge directions / consistent cap winding!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ribcage_brute"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ribcage_brute.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "ribcage_brute"
ASSET_NAME = "ribcage_brute"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_RibcageBrute"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1108
ORIG_PACKED_TRIS = 1108
ORIG_DIMS_BLENDER = [1.0, 0.7453, 0.5872]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >=13px Gutters for 6px Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0068) -> list[AtlasRect]:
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


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Verified Outward Winding & Zero Repeated Edge Directions!)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        """Assert EVERY undirected edge has exactly 2 incident faces with OPPOSITE edge directions!"""
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        self._verify_consistent_manifold(name, local_tris)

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
                   smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xf(Vector((0.0, 0.0, 1.0))), xf(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = True, cap_scale: float = 0.70):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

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
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.68))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.34) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (rm_e * 0.34) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.68))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = 0.02 + 0.96 * ((r + 1) / total_steps), 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_superellipse_column(self, name: str, role: str, stations: list, rect: AtlasRect,
                                segs: int = 12, power: float = 0.35, cap_bevel: float = 0.012,
                                flat_bottom: bool = False, rot_center=None, rot_euler=(0.0, 0.0, 0.0),
                                smooth_sides: bool = True):
        """
        Watertight stacked superellipse column with guaranteed outward manifold winding and
        ZERO repeated edge directions! Supports flat_bottom=True for grounded fists/feet on Z=0.000
        as well as optional rigid 3D rotation around rot_center for tilted armor pauldrons!
        stations: list of (z, cx, cy, hx, hy) ordered bottom -> top.
        """
        def super_pt(th: float, hx: float, hy: float, pwr: float):
            ct, st = math.cos(th), math.sin(th)
            return math.copysign(abs(ct) ** pwr, ct) * hx, math.copysign(abs(st) ** pwr, st) * hy

        z0, cx0, cy0, hx0, hy0 = stations[0]
        zt, cxt, cyt, hxt, hyt = stations[-1]

        if flat_bottom:
            full_st = [
                (z0, cx0, cy0, hx0 * 0.96, hy0 * 0.96),
                (z0 + cap_bevel, cx0, cy0, hx0, hy0),
                *stations[1:-1],
                (zt - cap_bevel, cxt, cyt, hxt, hyt),
                (zt, cxt, cyt, hxt * 0.86, hyt * 0.86),
            ]
            bot_z = z0
        else:
            full_st = [
                (z0, cx0, cy0, hx0 * 0.82, hy0 * 0.82),
                (z0 + cap_bevel, cx0, cy0, hx0 * 0.98, hy0 * 0.98),
                *stations[1:-1],
                (zt - cap_bevel, cxt, cyt, hxt * 0.98, hyt * 0.98),
                (zt, cxt, cyt, hxt * 0.82, hyt * 0.82),
            ]
            bot_z = z0 - cap_bevel * 0.30

        top_z = zt if flat_bottom else zt + cap_bevel * 0.30
        raw_verts = [
            Vector((cx0, cy0, bot_z)),  # bottom center (idx 0)
            Vector((cxt, cyt, top_z)),  # top center (idx 1)
        ]
        rings_idx = []
        for z, cx, cy, hx, hy in full_st:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                dx, dy = super_pt(th, hx, hy, power)
                row.append(len(raw_verts))
                raw_verts.append(Vector((cx + dx, cy + dy, z)))
            rings_idx.append(row)

        if rot_center is not None and any(abs(a) > 1e-7 for a in rot_euler):
            rc = Vector(rot_center)
            R = Euler(rot_euler, "XYZ").to_matrix()
            verts = [rc + (R @ (v - rc)) for v in raw_verts]
        else:
            verts = raw_verts

        n_st = len(rings_idx)
        tris, uvs, sm = [], [], []

        # Bottom cap (outward normal = -Z before rotation)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side rings
        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth_sides)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth_sides)

        # Top cap (outward normal = +Z before rotation)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        if flat_bottom and rot_center is None:
            nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
            assert nb.z < 0.0, f"{name} flat bottom cap normal must point -Z!"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_grounded_limb(self, name: str, role: str, stations: list, rect: AtlasRect,
                          segs: int = 8, power: float = 0.55):
        """
        Muscular angular hind leg planted FLAT on Z = 0.000!
        stations: list of (cx, cy, z, rx, ry) bottom (z=0.0) -> hip inside torso.
        Explicitly verifies outward bottom cap normal = (0, 0, -1) and consistent manifold winding!
        """
        cx0, cy0, z0, rx0, ry0 = stations[0]
        cxt, cyt, zt, rxt, ryt = stations[-1]
        assert abs(z0) < 1e-9, f"{name} must rest flat on z=0.0!"

        verts = [
            Vector((cx0, cy0, 0.000)),
            Vector((cxt, cyt, zt + 0.014)),
        ]
        rings_idx = []
        for cx, cy, z, rx, ry in stations:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                sx = math.copysign(abs(ct) ** power, ct) * rx
                sy = math.copysign(abs(st) ** power, st) * ry
                row.append(len(verts))
                verts.append(Vector((cx + sx, cy + sy, z)))
            rings_idx.append(row)

        n_st = len(rings_idx)
        tris, uvs, sm = [], [], []

        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(True)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
        assert nb.z < 0.0, f"{name} flat foot bottom cap normal must point -Z!"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Gorehusk (ribcage_brute) Geometry + Deterministic UV Atlas (>=13px Gutters!)
# ---------------------------------------------------------------------------
def build_ribcage_brute_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    # Top band (v: 0.650..0.988): ribcage torso back + left/right ribbed chest walls!
    r_torso  = reg(AtlasRect("torso_back",  "flayed_back", 0.012, 0.650, 0.340, 0.988))
    r_rib_l  = reg(AtlasRect("rib_wall_l",  "rib_wall",    0.356, 0.650, 0.664, 0.988, {"side": -1}))
    r_rib_r  = reg(AtlasRect("rib_wall_r",  "rib_wall",    0.680, 0.650, 0.988, 0.988, {"side":  1}))

    # Mid band (v: 0.392..0.634): rusted iron pauldrons, heavy block fists, flayed arms/legs & neck collar!
    r_paul_l = reg(AtlasRect("pauldron_l",  "rust_iron",   0.012, 0.520, 0.218, 0.634))
    r_paul_r = reg(AtlasRect("pauldron_r",  "rust_iron",   0.012, 0.392, 0.218, 0.504))
    r_fist_l = reg(AtlasRect("fist_l",      "rust_iron",   0.234, 0.520, 0.418, 0.634))
    r_fist_r = reg(AtlasRect("fist_r",      "rust_iron",   0.234, 0.392, 0.418, 0.504))
    r_arm_l  = reg(AtlasRect("arm_l",       "flayed_limb", 0.434, 0.520, 0.618, 0.634))
    r_arm_r  = reg(AtlasRect("arm_r",       "flayed_limb", 0.434, 0.392, 0.618, 0.504))
    r_hind_l = reg(AtlasRect("hind_l",      "flayed_limb", 0.634, 0.520, 0.806, 0.634))
    r_hind_r = reg(AtlasRect("hind_r",      "flayed_limb", 0.634, 0.392, 0.806, 0.504))
    r_neck   = reg(AtlasRect("neck_stump",  "neck_collar", 0.822, 0.520, 0.988, 0.634))
    r_eye_l  = reg(AtlasRect("red_eye_l",   "glow_eye",    0.822, 0.392, 0.898, 0.504))
    r_eye_r  = reg(AtlasRect("red_eye_r",   "glow_eye",    0.912, 0.392, 0.988, 0.504))

    # Bottom grid (v: 0.012..0.376): 40 slots (8 cols x 5 rows) for 12 rib spikes, 2 eye hoods, 18 rivets!
    sub_rects = build_grid_rects("sub", "iron_spike", 40, cols=8, rows=5,
                                 u0=0.012, v0=0.012, u1=0.988, v1=0.376, pad=0.0068)
    for r in sub_rects:
        atlas.append(r)
    sub_idx = 0

    def next_sub(role="iron_spike", meta=None):
        nonlocal sub_idx
        r = sub_rects[sub_idx]
        r.role = role
        if meta:
            r.meta.update(meta)
        sub_idx += 1
        return r

    # -----------------------------------------------------------------------
    # 1. HULKING SPLIT-CHEST RIBCAGE TORSO & DECAPITATED NECK-STUMP COLLAR
    # -----------------------------------------------------------------------
    # Back spine & inner dark-blood chest backing (y in [-0.04, +0.29], tapering down to pelvis!)
    torso_stations = [
        # (z, cx, cy, hx, hy)
        (0.155, 0.0, 0.095, 0.165, 0.120),  # lower belly/pelvis keel
        (0.245, 0.0, 0.115, 0.225, 0.160),  # rear haunch attachment
        (0.355, 0.0, 0.120, 0.255, 0.172),  # broad mid-back spine
        (0.465, 0.0, 0.095, 0.245, 0.162),  # hunched upper back
        (0.555, 0.0, 0.055, 0.185, 0.130),  # hunched shoulder crown
    ]
    mb.add_superellipse_column("torso_back", "flayed_back", torso_stations, r_torso,
                               segs=12, power=0.58, cap_bevel=0.016)

    # Left & Right Curved Ribcage Chest Walls framing the HUGE VERTICAL ALMOND CHEST-MAW!
    rib_profile = [
        # (z, slit_half, outer_x, front_y, back_y)
        (0.155, 0.018, 0.118, -0.195, 0.025),  # fierce tapered V-keel jaw bottom
        (0.235, 0.062, 0.220, -0.245, 0.045),  # lower rib flare
        (0.330, 0.090, 0.268, -0.268, 0.055),  # widest gaping chest-maw!
        (0.425, 0.086, 0.266, -0.258, 0.050),  # upper rib flare
        (0.505, 0.052, 0.228, -0.218, 0.040),  # clavicular pinch
        (0.558, 0.016, 0.162, -0.158, 0.025),  # pinched upper sternum apex!
    ]
    for side, s_lbl, rect_w in ((-1, "l", r_rib_l), (1, "r", r_rib_r)):
        st_list = []
        for z, sh, ox, fy, by in rib_profile:
            cx = side * 0.5 * (sh + ox)
            hx = 0.5 * (ox - sh)
            cy = 0.5 * (fy + by)
            hy = 0.5 * (by - fy)
            st_list.append((z, cx, cy, hx, hy))
        mb.add_superellipse_column(f"rib_wall_{s_lbl}", "rib_wall", st_list, rect_w,
                                   segs=12, power=0.52, cap_bevel=0.015)

    # Iconic Decapitated Bloody Neck-Stump / Spinal Socket Collar on top of hunched back!
    neck_stations = [
        (0.525, 0.0, -0.015, 0.068, 0.072),
        (0.578, 0.0, -0.020, 0.062, 0.066),
        (0.612, 0.0, -0.022, 0.056, 0.060),
    ]
    mb.add_superellipse_column("neck_stump", "neck_collar", neck_stations, r_neck,
                               segs=10, power=0.26, cap_bevel=0.008, smooth_sides=False)

    # -----------------------------------------------------------------------
    # 2. TWELVE SHARP IRON-TIPPED RIB-SPIKES ACROSS THE GAPING CHEST-MAW!
    # -----------------------------------------------------------------------
    spike_z_vals = [0.515, 0.455, 0.392, 0.328, 0.265, 0.206]
    pts_z = [p[0] for p in rib_profile]
    pts_s = [p[1] for p in rib_profile]
    pts_y = [p[3] for p in rib_profile]

    for side, s_lbl in ((-1, "l"), (1, "r")):
        for si, sz in enumerate(spike_z_vals):
            z_cur = sz + (0.008 if side > 0 else -0.008)
            sh = float(np.interp(z_cur, pts_z, pts_s))
            fy = float(np.interp(z_cur, pts_z, pts_y))
            env = 0.68 + 0.45 * math.sin(((z_cur - 0.16) / 0.40) * math.pi)
            slen = 0.088 * env
            r_base = 0.020 * env
            # Anchor solidly deep inside rib_wall (+0.028 outward) -> guaranteed 100% contact!
            p_base = Vector((side * (sh + 0.028), fy + 0.030, z_cur))
            p_tip = Vector((side * (sh - slen * 0.78), fy - 0.022, z_cur - 0.006))
            mb.add_loft_tube(f"spike_{s_lbl}{si}", "iron_spike", [p_base, p_tip],
                             [r_base, 0.0032], segs=5, rect=next_sub("iron_spike"), smooth=True)

    # -----------------------------------------------------------------------
    # 3. MASSIVE RIVETED RUSTY-IRON SHOULDER PAULDRONS & GLOWING RUBY-RED EYES!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_paul, r_eye in ((-1, "l", r_paul_l, r_eye_l), (1, "r", r_paul_r, r_eye_r)):
        p_ctr = Vector((side * 0.325, -0.058, 0.445))
        # Huge brooding angular armored shoulder hood tilted fiercely outward!
        p_stations = [
            (p_ctr.z - 0.105, p_ctr.x, p_ctr.y, 0.128, 0.155),
            (p_ctr.z + 0.000, p_ctr.x, p_ctr.y, 0.146, 0.168),
            (p_ctr.z + 0.086, p_ctr.x, p_ctr.y, 0.122, 0.142),
            (p_ctr.z + 0.142, p_ctr.x, p_ctr.y, 0.076, 0.102),
        ]
        rot_p = (math.radians(8.0), side * math.radians(24.0), side * math.radians(-10.0))
        R_p = Euler(rot_p, "XYZ").to_matrix()
        mb.add_superellipse_column(f"pauldron_{s_lbl}", "rust_iron", p_stations, r_paul,
                                   segs=10, power=0.16, cap_bevel=0.012,
                                   rot_center=p_ctr, rot_euler=rot_p, smooth_sides=False)

        # Place angry eye-hood, glowing red eye & 3 rivets in EXACT pauldron local frame -> 100% solid contact!
        def p_world(lx, ly, lz):
            return p_ctr + (R_p @ Vector((lx, ly, lz)))

        # Angry dark recessed iron eye-hood slit on front face of pauldron (y = -0.152 embedded inside -0.168 face!)
        hood_pos = p_world(side * 0.015, -0.152, -0.006)
        mb.add_sphere(f"eye_hood_{s_lbl}", "dark_iron", hood_pos, 1.0, segs=8, rings=4,
                      rect=next_sub("dark_iron"),
                      scale_xyz=(0.072, 0.036, 0.030),
                      rot_euler=(math.radians(8.0), side * math.radians(-16.0), side * math.radians(-14.0)),
                      smooth=True)

        # Menacing glowing ruby-red eye peering out of the dark pauldron brow slit!
        eye_pos = p_world(side * 0.018, -0.172, -0.010)
        mb.add_sphere(f"red_eye_{s_lbl}", "glow_eye", eye_pos, 1.0, segs=10, rings=6,
                      rect=r_eye,
                      scale_xyz=(0.039, 0.026, 0.021),
                      rot_euler=(math.radians(6.0), side * math.radians(-14.0), side * math.radians(-14.0)),
                      smooth=True)

        # 3 chunky forged iron rivets seated flush inside pauldron front bevel (ZERO floating!)
        rivet_locals = [
            (side * -0.068, -0.144,  0.064),  # upper inner brow rivet
            (side * -0.072, -0.156, -0.058),  # lower inner cheek rivet
            (side *  0.095, -0.148, -0.062),  # lower outer cheek rivet
        ]
        for ri, (lx, ly, lz) in enumerate(rivet_locals):
            mb.add_sphere(f"p_rivet_{s_lbl}{ri}", "iron_rivet", p_world(lx, ly, lz), 0.0165,
                          segs=6, rings=3, rect=next_sub("iron_rivet"), smooth=True)

    # -----------------------------------------------------------------------
    # 4. MUSCULAR GORILLA FORE-ARMS & HEAVY RIVETED RUSTY-IRON BLOCK FISTS (Z_min == 0.0!)
    # -----------------------------------------------------------------------
    for side, s_lbl, r_arm, r_fist in ((-1, "l", r_arm_l, r_fist_l), (1, "r", r_arm_r, r_fist_r)):
        # Powerful bent flayed-sinew gorilla forearm from beneath pauldron -> bent elbow -> iron block fist!
        arm_pts = [
            (side * 0.320, -0.055, 0.395),  # shoulder socket embedded deep inside pauldron & torso!
            (side * 0.405, -0.105, 0.275),  # bulging angular muscular elbow!
            (side * 0.355, -0.195, 0.110),  # wrist planted solidly deep inside square iron fist!
        ]
        mb.add_loft_tube(f"arm_{s_lbl}", "flayed_limb", arm_pts,
                         [(0.072, 0.078), (0.068, 0.074), (0.056, 0.058)],
                         segs=8, rect=r_arm, up_hint=(0.0, -1.0, 0.0), smooth=True)

        # Heavy square riveted rusted-iron shackle-block fist resting 100% FLAT on Z = 0.000!
        fx, fy = side * 0.355, -0.205
        f_hx, f_hy, f_h = 0.088, 0.088, 0.168
        fist_stations = [
            (0.000, fx, fy, f_hx, f_hy),
            (0.084, fx, fy, f_hx * 1.01, f_hy * 1.01),
            (f_h,   fx, fy, f_hx * 0.98, f_hy * 0.98),
        ]
        mb.add_superellipse_column(f"fist_{s_lbl}", "rust_iron", fist_stations, r_fist,
                                   segs=8, power=0.10, cap_bevel=0.008, flat_bottom=True, smooth_sides=False)

        # 6 chunky corner iron rivets per fist (4 on front -Y face + 2 rear corners on outer ±X face!)
        fist_rivets = [
            (fx - side * 0.052, fy - f_hy + 0.004, 0.128),  # front inner-top
            (fx + side * 0.052, fy - f_hy + 0.004, 0.128),  # front outer-top
            (fx - side * 0.052, fy - f_hy + 0.004, 0.044),  # front inner-bot
            (fx + side * 0.052, fy - f_hy + 0.004, 0.044),  # front outer-bot
            (fx + side * (f_hx - 0.004), fy + 0.046, 0.128),  # outer rear-top
            (fx + side * (f_hx - 0.004), fy + 0.046, 0.044),  # outer rear-bot
        ]
        for ri, rpos in enumerate(fist_rivets):
            mb.add_sphere(f"f_rivet_{s_lbl}{ri}", "iron_rivet", rpos, 0.0145,
                          segs=6, rings=3, rect=next_sub("iron_rivet"), smooth=True)

    # -----------------------------------------------------------------------
    # 5. STOUT MUSCULAR FLAYED HIND LEGS PLANTED FLAT ON Z = 0.000!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_hind in ((-1, "l", r_hind_l), (1, "r", r_hind_r)):
        hind_stations = [
            (side * 0.290, 0.275, 0.000, 0.056, 0.064),  # wide flat bloody hoof foot on Z=0.000!
            (side * 0.288, 0.272, 0.058, 0.048, 0.054),  # flared ankle
            (side * 0.315, 0.258, 0.175, 0.058, 0.062),  # muscular angular hock/knee
            (side * 0.245, 0.215, 0.265, 0.066, 0.072),  # upper thigh
            (side * 0.175, 0.165, 0.325, 0.074, 0.080),  # hip embedded solidly inside torso_back!
        ]
        mb.add_grounded_limb(f"hind_{s_lbl}", "flayed_limb", hind_stations, r_hind, segs=8, power=0.45)

    assert sub_idx <= 40, f"Exceeded sub_rects grid: {sub_idx}"

    # -----------------------------------------------------------------------
    # Normalize to exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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
# Procedural 4 x 1024x1024 Flayed-Ribs, Pitted Rust-Iron & Glowing-Red-Eye PBR Painter
# (Clean 6px UV gutter dilation — ZERO seam bleed!)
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Faithful ribcage_brute.jpg palette: exposed pale ivory bone + raw flayed blood-red meat + pitted oxidized iron!
    BONE_LO   = np.array([0.48, 0.36, 0.25], dtype=np.float32)
    BONE_HI   = np.array([0.80, 0.68, 0.52], dtype=np.float32)
    MEAT_LO   = np.array([0.14, 0.022, 0.022], dtype=np.float32)
    MEAT_HI   = np.array([0.46, 0.075, 0.068], dtype=np.float32)
    DARK_CHASM = np.array([0.040, 0.006, 0.008], dtype=np.float32)
    IRON_DARK = np.array([0.15, 0.14, 0.14], dtype=np.float32)
    IRON_RUST = np.array([0.46, 0.19, 0.08], dtype=np.float32)
    IRON_BR   = np.array([0.36, 0.33, 0.30], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.22, 0.12, 0.09], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.55
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("rib_wall", "flayed_back"):
            # === EXPOSED ORGANIC BONE RIBS OVER RAW FLAYED CRIMSON INTERCOSTAL MEAT (ZERO ZEBRA STRIPES!) ===
            n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 7, freq_u=5.5, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=29 + idx * 7, freq_u=13.0, freq_v=14.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=47 + idx * 7, freq_u=26.0, freq_v=26.0, octaves=3)

            bone_c = BONE_LO[None, None, :] * (1.0 - n_fin[:, :, None]) + BONE_HI[None, None, :] * n_fin[:, :, None]
            meat_c = MEAT_LO[None, None, :] * (1.0 - n_med[:, :, None]) + MEAT_HI[None, None, :] * n_med[:, :, None]

            if rect.role == "rib_wall":
                # 6 curved exposed bone ribs fading naturally into bloody gore at upper shoulders (lv > 0.78) & keel (lv < 0.14)!
                rib_env = np.clip((lv - 0.12) / 0.10, 0.0, 1.0) * np.clip((0.86 - lv) / 0.14, 0.0, 1.0)
                rib_wave = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 6.0 - 0.15 + 0.22 * n_big + 0.08 * n_med))
                rib_mask = np.clip((rib_wave - 0.36) / 0.28, 0.0, 1.0) * rib_env
                # Heavy organic gore splatter & sinew webbing breaking up the bone bands
                gore_splat = np.clip((n_med - 0.48) / 0.28, 0.0, 1.0) * (0.45 + 0.55 * n_big)
                col = meat_c * (1.0 - rib_mask[:, :, None]) + bone_c * rib_mask[:, :, None]
                col = col * (1.0 - 0.62 * gore_splat[:, :, None]) + MEAT_HI[None, None, :] * (0.62 * gore_splat[:, :, None])
                # Inner torn maw edge of rib_wall_l (lu ~ 0/1 = +X) & rib_wall_r (lu ~ 0.50 = -X) soaked in dark raw blood!
                side = rect.meta.get("side", -1)
                if side < 0:
                    d_inner = np.minimum(np.minimum(lu, 1.0 - lu), np.abs(lu - 0.90) * 1.15)
                else:
                    d_inner = np.minimum(np.abs(lu - 0.50), np.abs(lu - 0.60) * 1.15)
                blood_rim = np.clip((0.18 - d_inner) / 0.14, 0.0, 1.0)
                col = col * (1.0 - 0.88 * blood_rim[:, :, None]) + MEAT_LO[None, None, :] * (0.88 * blood_rim[:, :, None])
                rough = 0.26 * (1.0 - rib_mask) + 0.50 * rib_mask
                rough = rough * (1.0 - 0.60 * blood_rim) + 0.22 * (0.60 * blood_rim)
                h_nrm = 0.50 * rib_mask + 0.30 * n_med + 0.20 * n_fin
            else:
                # Hunched flayed bloody back with pale vertebral ridge along lu~0.25 (+Y) & faint gore-soaked rear ribs!
                spine_m = np.exp(-(((lu - 0.25) / 0.055) ** 2)) * (0.55 + 0.45 * n_med)
                faint_rib = (0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 5.5 + 0.35 * n_big))) * 0.42 * np.clip((0.78 - lv) / 0.18, 0.0, 1.0)
                bone_back = np.clip(0.58 * spine_m + faint_rib * (0.45 + 0.55 * n_big) + 0.22 * n_big, 0.0, 0.78)
                col = meat_c * (1.0 - bone_back[:, :, None]) + bone_c * bone_back[:, :, None]
                # Heavy dried crimson blood pooling across hunched upper back shoulders!
                top_gore = np.clip((lv - 0.62) / 0.26, 0.0, 1.0) * (0.55 + 0.45 * n_med)
                col = col * (1.0 - 0.68 * top_gore[:, :, None]) + MEAT_LO[None, None, :] * (0.68 * top_gore[:, :, None])
                rough = 0.28 * (1.0 - bone_back) + 0.48 * bone_back
                # Front face of torso_back (lu ~ 0.75 = -Y) forms the DEEP DARK BLOOD CHEST CAVITY!
                d_front = np.abs(lu - 0.75)
                inner_cav = np.clip((0.20 - d_front) / 0.06, 0.0, 1.0) * np.clip((lv - 0.06) / 0.05, 0.0, 1.0) * np.clip((0.94 - lv) / 0.05, 0.0, 1.0)
                cav_c = DARK_CHASM[None, None, :] * (1.0 - n_med[:, :, None]) + MEAT_LO[None, None, :] * n_med[:, :, None]
                col = col * (1.0 - inner_cav[:, :, None]) + cav_c * inner_cav[:, :, None]
                rough = rough * (1.0 - inner_cav) + 0.22 * inner_cav
                h_nrm = 0.45 * bone_back + 0.35 * n_med + 0.20 * n_fin

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.66 + 0.34 * h_nrm, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.20, 0.62)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_nrm, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "neck_collar":
            # === SEVERED BLOODY NECK-STUMP COLLAR WITH DARK HOLLOW MARROW TOP! ===
            n_n = _smooth_noise_2d(lu, lv, seed=61, freq_u=10.0, freq_v=10.0, octaves=4)
            col = BONE_LO[None, None, :] * (1.0 - n_n[:, :, None]) + BONE_HI[None, None, :] * n_n[:, :, None]
            blood = np.clip((n_n - 0.42) / 0.30, 0.0, 1.0) * 0.72
            col = col * (1.0 - blood[:, :, None]) + MEAT_HI[None, None, :] * blood[:, :, None]
            top_hole = np.clip((lv - 0.91) / 0.04, 0.0, 1.0)
            col = col * (1.0 - top_hole[:, :, None]) + DARK_CHASM[None, None, :] * top_hole[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.85 - 0.35 * top_hole, 0.45, 0.95)
            orm[y0:y1, x0:x1, 1] = np.clip(0.45 - 0.22 * top_hole, 0.20, 0.55)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_n, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "flayed_limb":
            # === MOTTLED PALE-BONE & BLOODY FLAYED SINEW GORILLA LIMBS (ZERO ZEBRA STRIPES!) ===
            n_b = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=4.5, freq_v=7.0, octaves=4)
            n_l = _smooth_noise_2d(lu, lv, seed=75 + idx, freq_u=9.0, freq_v=12.0, octaves=4)
            n_f = _smooth_noise_2d(lu, lv, seed=89 + idx, freq_u=20.0, freq_v=20.0, octaves=3)
            # Organic warm bone-ochre tendon base streaked irregularly with raw crimson gore!
            bone_c = BONE_LO[None, None, :] * (1.0 - n_f[:, :, None]) + BONE_HI[None, None, :] * n_f[:, :, None]
            meat_c = MEAT_LO[None, None, :] * (1.0 - n_l[:, :, None]) + MEAT_HI[None, None, :] * n_l[:, :, None]
            gore_streaks = np.clip((0.55 * n_b + 0.45 * n_l - 0.42) / 0.34, 0.0, 1.0)
            col = bone_c * (1.0 - 0.78 * gore_streaks[:, :, None]) + meat_c * (0.78 * gore_streaks[:, :, None])
            # Darker dried-blood staining near hind hoof/ankle (lv < 0.28)
            dip = np.clip((0.30 - lv) / 0.24, 0.0, 1.0) * 0.76
            col = col * (1.0 - dip[:, :, None]) + MEAT_LO[None, None, :] * dip[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.26 * (1.0 - gore_streaks), 0.64, 0.98)
            orm[y0:y1, x0:x1, 1] = np.clip(0.50 - 0.22 * gore_streaks, 0.24, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_l + 0.45 * n_f, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("rust_iron", "dark_iron", "iron_rivet"):
            # === HEAVY PITTED BURNT-ORANGE RUSTED-IRON PAULDRONS, SHACKLE-BLOCK FISTS & CHUNKY RIVETS ===
            n_r = _smooth_noise_2d(lu, lv, seed=105 + idx, freq_u=6.5, freq_v=6.5, octaves=4)
            n_p = _smooth_noise_2d(lu, lv, seed=121 + idx, freq_u=20.0, freq_v=20.0, octaves=3)
            rust_m = np.clip((n_r - 0.26) / 0.44, 0.0, 1.0)
            if rect.role == "dark_iron":
                col = np.array([0.05, 0.045, 0.045], dtype=np.float32)[None, None, :] * (0.7 + 0.6 * n_p[:, :, None])
                met = 0.65 * np.ones_like(n_r)
                rgh = 0.58 * np.ones_like(n_r)
            elif rect.role == "iron_rivet":
                col = IRON_RUST[None, None, :] * 0.42 + IRON_BR[None, None, :] * (0.52 + 0.22 * n_p[:, :, None])
                met = 0.85 * np.ones_like(n_r)
                rgh = 0.34 * np.ones_like(n_r)
            else:
                steel_c = IRON_DARK[None, None, :] * (1.0 - n_p[:, :, None]) + IRON_BR[None, None, :] * n_p[:, :, None]
                rust_hi = np.array([0.56, 0.23, 0.08], dtype=np.float32)
                col = steel_c * (1.0 - 0.82 * rust_m[:, :, None]) + rust_hi[None, None, :] * (0.82 * rust_m[:, :, None])
                edge_wear = np.clip((np.abs(lv - 0.5) - 0.38) / 0.12, 0.0, 1.0) * 0.45
                col = col * (1.0 - edge_wear[:, :, None]) + IRON_BR[None, None, :] * edge_wear[:, :, None]
                met = np.clip(0.84 - 0.42 * rust_m, 0.38, 0.88)
                rgh = np.clip(0.42 + 0.34 * rust_m - 0.12 * edge_wear, 0.30, 0.78)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * n_p, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rgh, 0.26, 0.80)
            orm[y0:y1, x0:x1, 2] = np.clip(met, 0.30, 0.90)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_r + 0.45 * n_p, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "iron_spike":
            # === BLOODY BONE-ROOTED RIB-SPIKES TAPERING TO RAZOR METALLIC STEEL TIPS! ===
            n_s = _smooth_noise_2d(lu, lv, seed=150 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            # lu=0..1 from root (inside rib wall) -> sharp tip!
            tip_t = np.clip((lu - 0.34) / 0.30, 0.0, 1.0)
            root_c = BONE_HI[None, None, :] * 0.75 + MEAT_HI[None, None, :] * 0.25
            steel_tip = np.array([0.52, 0.50, 0.48], dtype=np.float32)[None, None, :] * (0.85 + 0.25 * n_s[:, :, None])
            col = root_c * (1.0 - tip_t[:, :, None]) + steel_tip * tip_t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.20 * tip_t, 0.24, 0.50)
            orm[y0:y1, x0:x1, 2] = np.clip(0.85 * tip_t, 0.0, 0.88)
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glow_eye":
            # === MENACING GLOWING RUBY-RED PAULDRON EYE (lu=0.50, lv=0.50 -> FRONT!) ===
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            rad = np.sqrt(dx * dx + dy * dy)
            core = np.clip(1.0 - rad / 0.42, 0.0, 1.0)
            # Deep crimson outer iris -> blazing hot ruby-red inner ring!
            col = np.array([0.32, 0.01, 0.01], dtype=np.float32)[None, None, :] * (1.0 - core[:, :, None]) + np.array([1.00, 0.09, 0.05], dtype=np.float32)[None, None, :] * core[:, :, None]
            # Sharp menacing black pupil slit/dot!
            pupil = np.clip((0.088 - np.sqrt((dx * 1.25) ** 2 + (dy * 0.90) ** 2)) / 0.016, 0.0, 1.0)
            col = col * (1.0 - pupil[:, :, None]) + np.array([0.02, 0.005, 0.005], dtype=np.float32)[None, None, :] * pupil[:, :, None]
            # Crisp glossy white catchlight!
            glint = np.exp(-(((dx + 0.048) / 0.026) ** 2 + ((dy - 0.036) / 0.024) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.95, 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # glassy wet glowing demon eye!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Vivid crimson glow radiating from pauldron slit!
            emi[y0:y1, x0:x1] = np.clip(col * (0.95 * (1.0 - 0.85 * pupil[:, :, None])) + glint[:, :, None] * 0.55, 0.0, 1.0)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_RibcageBrute)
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
    nrm_node.inputs["Strength"].default_value = 0.88
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.60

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

    world = bpy.data.worlds.new("RibcageBrute_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.43, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.30)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.75, -2.20, 2.05), t, 165.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.95, 1.45), t, 120.0, 1.8, (0.98, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.85,  1.65, 1.35), t,  98.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="ribcage_brute_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.30))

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

    # Matched 3/4 matching ribcage_brute.jpg (slightly elevated front-left/right 3/4 view!)
    im_3q = render_view("matched_3q", (-0.72, -1.55, 0.85), (0.0, 0.0, 0.30), lens=50.0)
    # Front (-Y) straight-on view into gaping iron-spiked ribcage & dual glowing red pauldron eyes!
    im_front = render_view("front", (0.0, -1.78, 0.36), (0.0, 0.0, 0.30), lens=50.0)
    # Side/Back 3/4 showcasing hunched flayed spine, neck stump, riveted pauldrons & braced hind legs!
    im_back_3q = render_view("side_back", (1.20, 1.30, 0.62), (0.0, 0.0, 0.30), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,108t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "ribcage_brute":
            orig_obj = o
            orig_obj.name = "orig_ribcage_brute"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.92
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.82))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.82), vfov_deg=75.0)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(34, 22, 18), outline=(210, 96, 62))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (ribcage_brute.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Maw)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (24, 18, 16))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(44, 26, 20))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 92, 58), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Gorehusk (ribcage_brute, Gallery #3, Cabinet) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(224, 212, 200), font=f_sub)

    row_meta = [
        ("COLOR", (128, 46, 36), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 56), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 246, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 32, 26))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 242, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(144, 78, 62), width=1)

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
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} ribcage-brute mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_ribcage_brute_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print("[2/6] Painting 4 x 1024x1024 PBR textures (6px UV gutter dilation)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)

    print(f"[3/6] Assigning single OPAQUE PBR material ({MAT_NAME}) & exporting GLB...")
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    print(f"      Exported: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    delta_raw = round((tri_count / ORIG_RAW_TRIS - 1.0) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 3,
        "collection": "Cabinet",
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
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
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": tri_count,
            "delta_vs_raw_pct": delta_raw,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0 or vm_res.returncode != 0:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
