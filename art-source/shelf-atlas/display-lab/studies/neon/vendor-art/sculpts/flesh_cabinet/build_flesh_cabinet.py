#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dreadhinge (flesh_cabinet, Gallery #1, Cabinet 13)
Tall, organically warped flesh-wrapped upright cabinet perched on 4 slender bent blood-stained
legs, split full-height down its front face into a vertical gaping tooth-lined maw revealing a
deep wet dark-crimson gullet and a single glossy bloodshot eyeball peering out from a fleshy
socket!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for flesh_cabinet:
  - Target budget: ~2,200-3,000 tris (vs 3,801 raw/packed tris -> ~35%+ reduction!)
  - 1 OPAQUE PBR material (M_FleshCabinet), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=13px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "flesh_cabinet"
  - Extras: {"model": "flesh_cabinet", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/flesh_cabinet"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/flesh_cabinet.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "flesh_cabinet"
ASSET_NAME = "flesh_cabinet"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_FleshCabinet"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3801
ORIG_PACKED_TRIS = 3801
ORIG_DIMS_BLENDER = [0.3904, 0.3818, 1.0]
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
        # Verify consistent manifold edge directions BEFORE volume check!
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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                rr = major_r + minor_r * math.cos(ph)
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * math.sin(ph) * sz))
                row.append(len(verts)); verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0 = 0.02 + 0.96 * (i / segs_u)
            u1 = 0.02 + 0.96 * ((i + 1) / segs_u)
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0 = 0.02 + 0.96 * (j / segs_v)
                v1 = 0.02 + 0.96 * ((j + 1) / segs_v)
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = True, cap_scale: float = 0.72):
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
        verts.append(pts[0] - t_s * (rm_s * 0.70))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.36) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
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
            p = pts[-1] + t_e * (rm_e * 0.36) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.70))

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
                                segs: int = 12, power: float = 0.36, cap_bevel: float = 0.018,
                                organic_seed: int = 0):
        """
        Organic beveled rectangular cabinet slab / hinged door flap built as a watertight closed
        stacked superellipse column with smooth beveled top/bottom caps and guaranteed consistent
        outward manifold winding (ZERO repeated edge directions, ZERO opposing corner normals!).

        Each station tuple: (z, cx, cy, hx, hy)
        UV layout:
          lu = 0..1 around perimeter (s=0 -> +X, s=0.25 -> +Y back, s=0.50 -> -X, s=0.75 -> -Y front!)
          lv = 0..1 bottom -> top (caps mapped cleanly inside top/bot margins!)
        """
        def super_pt(th: float, hx: float, hy: float, pwr: float):
            ct, st = math.cos(th), math.sin(th)
            sx = math.copysign(abs(ct) ** pwr, ct) * hx
            sy = math.copysign(abs(st) ** pwr, st) * hy
            return sx, sy

        # Add gentle beveled sub-rings near bottom & top for clean cabinet silhouette + zero opposing normals
        z0, cx0, cy0, hx0, hy0 = stations[0]
        zt, cxt, cyt, hxt, hyt = stations[-1]
        full_st = [
            (z0, cx0, cy0, hx0 * 0.80, hy0 * 0.80),
            (z0 + cap_bevel, cx0, cy0, hx0 * 0.96, hy0 * 0.96),
            *stations[1:-1],
            (zt - cap_bevel, cxt, cyt, hxt * 0.96, hyt * 0.96),
            (zt, cxt, cyt, hxt * 0.78, hyt * 0.78),
        ]

        verts = [
            Vector((cx0, cy0, z0 - cap_bevel * 0.35)),  # bottom center (idx 0)
            Vector((cxt, cyt, zt + cap_bevel * 0.42)),  # top center (idx 1)
        ]
        rings_idx = []
        n_st = len(full_st)
        for ri, (z, cx, cy, hx, hy) in enumerate(full_st):
            t_h = ri / max(1, n_st - 1)
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                dx, dy = super_pt(th, hx, hy, power)
                # Subtle organic stretched-flesh lumps (fading to 0 at cap rings so caps stay crisp!)
                w_org = math.sin(t_h * math.pi)
                bump = 1.0 + 0.042 * w_org * (
                    math.sin(th * 2.0 + t_h * 5.2 + organic_seed * 1.7) * 0.65
                    + math.cos(th * 3.0 - t_h * 3.8 + organic_seed * 2.9) * 0.35
                )
                row.append(len(verts))
                verts.append(Vector((cx + dx * bump, cy + dy * bump, z)))
            rings_idx.append(row)

        tris, uvs, sm = [], [], []

        # Bottom cap (outward normal = -Z): side uses r0[s] -> r0[sn], so cap MUST use r0[sn] -> r0[s]!
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side walls (CCW looking from +Z -> outward normal!):
        # Edge on bottom ring is ra[s] -> ra[sn]; edge on top ring is rb[sn] -> rb[s].
        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(True)

        # Top cap (outward normal = +Z): side uses r_last[sn] -> r_last[s], so cap MUST use r_last[s] -> r_last[sn]!
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        # Explicitly verify bottom & top cap normals point outward!
        nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
        nt = (verts[rl[0]] - verts[1]).cross(verts[rl[1]] - verts[1])
        assert nb.z < 0.0, f"{name} bottom cap normal must point -Z (got {nb.z})"
        assert nt.z > 0.0, f"{name} top cap normal must point +Z (got {nt.z})"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_bent_cabinet_leg(self, name: str, role: str, stations: list, rect: AtlasRect, segs: int = 8):
        """
        Slender angular bent flesh-wrapped cabinet leg with a FLAT horizontal sole cap on Z = 0.000!
        Explicitly verifies outward bottom cap normal = (0, 0, -1), outward top hip cap normal = +Z,
        and consistent manifold edge directions on every ring!
        stations: list of (cx, cy, z, rx, ry) ordered bottom (z=0.0) -> top (hip inside cabinet)
        """
        cx0, cy0, z0, rx0, ry0 = stations[0]
        cxt, cyt, zt, rxt, ryt = stations[-1]
        assert abs(z0) < 1e-9, f"Leg {name} must start flat on z=0.0!"

        verts = [
            Vector((cx0, cy0, 0.000)),        # flat bottom hoof sole center (idx 0)
            Vector((cxt, cyt, zt + 0.014)),   # hip top dome center inside cabinet (idx 1)
        ]
        rings_idx = []
        for cx, cy, z, rx, ry in stations:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                # Slightly angular organic bone-leg cross section
                ct, st = math.cos(th), math.sin(th)
                sx = math.copysign(abs(ct) ** 0.72, ct) * rx
                sy = math.copysign(abs(st) ** 0.72, st) * ry
                row.append(len(verts))
                verts.append(Vector((cx + sx, cy + sy, z)))
            rings_idx.append(row)

        n_st = len(rings_idx)
        tris, uvs, sm = [], [], []

        # Flat bottom sole cap on Z = 0.000 (normal = -Z, opposite to side edge r0[s]->r0[sn]!)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side rings rising bottom -> top (normal = outward!)
        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(True)

        # Top hip cap (normal = +Z, opposite to side edge rl[sn]->rl[s]!)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = 0.02 + 0.96 * (s / segs), 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        nb = (verts[r0[1]] - verts[0]).cross(verts[r0[0]] - verts[0])
        nt = (verts[rl[0]] - verts[1]).cross(verts[rl[1]] - verts[1])
        assert nb.z < 0.0, f"Leg {name} flat sole normal must point -Z!"
        assert nt.z > 0.0, f"Leg {name} hip cap normal must point +Z!"

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Dreadhinge (flesh_cabinet) Geometry + Deterministic UV Atlas (>=13px Gutters!)
# ---------------------------------------------------------------------------
def build_flesh_cabinet_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    # Top row (v: 0.620..0.988): 3 main parchment-flesh cabinet enclosure slabs
    r_back   = reg(AtlasRect("cabinet_back",   "flesh_back",   0.012, 0.620, 0.342, 0.988))
    r_door_l = reg(AtlasRect("cabinet_door_l", "flesh_door",   0.358, 0.620, 0.665, 0.988, {"side": -1}))
    r_door_r = reg(AtlasRect("cabinet_door_r", "flesh_door",   0.681, 0.620, 0.988, 0.988, {"side":  1}))

    # Mid row (v: 0.388..0.604): hero bloodshot eyeball, fleshy eyelid socket, gullet, gums & 4 bent legs
    r_eye    = reg(AtlasRect("eyeball",        "bloodshot_eye", 0.012, 0.388, 0.214, 0.604))
    r_socket = reg(AtlasRect("eye_socket",     "raw_gum",       0.230, 0.498, 0.376, 0.604))
    r_gullet = reg(AtlasRect("gullet_meat",    "gullet_wet",    0.230, 0.388, 0.376, 0.482))
    r_gum_l  = reg(AtlasRect("gum_ridge_l",    "raw_gum",       0.392, 0.498, 0.514, 0.604))
    r_gum_r  = reg(AtlasRect("gum_ridge_r",    "raw_gum",       0.392, 0.388, 0.514, 0.482))
    r_legs = [
        reg(AtlasRect(f"leg_{i}", "flesh_leg",
                      0.530 + (i % 2) * 0.234,
                      0.498 if i < 2 else 0.388,
                      0.530 + (i % 2) * 0.234 + 0.218,
                      0.604 if i < 2 else 0.482))
        for i in range(4)
    ]

    # Bottom grid (v: 0.012..0.372): 24 generous slots (6 cols x 4 rows) for 20 chunky yellow-ivory teeth!
    tooth_rects = build_grid_rects("tooth", "molar_tooth", 24, cols=6, rows=4,
                                   u0=0.012, v0=0.012, u1=0.988, v1=0.372, pad=0.0070)
    for r in tooth_rects:
        atlas.append(r)

    # -----------------------------------------------------------------------
    # 1. ORGANICALLY WARPED FLESH-WRAPPED UPRIGHT CABINET (CRISP ANGULAR MONOLITH!)
    # -----------------------------------------------------------------------
    # Rear cabinet spine/enclosure (front face sits deep inside maw at y = -0.022 -> dark raw-meat gullet!)
    back_stations = [
        # (z, cx, cy, hx, hy)
        (0.236,  0.000, 0.072, 0.168, 0.098),  # bottom base resting on 4 legs
        (0.330, -0.004, 0.074, 0.175, 0.102),  # lower organic bulge
        (0.475,  0.003, 0.076, 0.170, 0.100),  # mid-cabinet slight sway
        (0.635, -0.003, 0.074, 0.176, 0.103),  # upper shoulder swell
        (0.795,  0.002, 0.070, 0.174, 0.102),  # top cheek swell
        (0.935,  0.000, 0.068, 0.168, 0.100),  # upper crown edge
        (0.994,  0.000, 0.068, 0.156, 0.094),  # crisp warped cabinet roof
    ]
    mb.add_superellipse_column("cabinet_back", "flesh_back", back_stations, r_back,
                               segs=12, power=0.22, cap_bevel=0.011, organic_seed=1)

    # Left & Right Hinged Fleshy Front Door Flaps framing the FULL-HEIGHT VERTICAL TEARDROP MAW!
    # Slit half-width pinches tightly at top (z=0.99 -> 0.009) & bottom (z=0.236 -> 0.018),
    # widens around the staring eye (z=0.74 -> 0.066) and chunky teeth channel (z=0.50 -> 0.056)!
    door_profile = [
        # (z, slit_half, outer_x, front_y, back_y)
        (0.236, 0.018, 0.172, -0.156, 0.024),
        (0.330, 0.046, 0.178, -0.166, 0.028),
        (0.475, 0.056, 0.174, -0.170, 0.028),
        (0.635, 0.060, 0.180, -0.174, 0.028),
        (0.745, 0.066, 0.178, -0.172, 0.028),  # widest opening right around the staring bloodshot eye!
        (0.880, 0.046, 0.174, -0.166, 0.026),
        (0.955, 0.022, 0.168, -0.158, 0.024),
        (0.994, 0.009, 0.158, -0.146, 0.022),  # crisp pinched flesh top seam (matching flesh_cabinet.jpg!)
    ]
    for side, s_lbl, rect_d, seed in ((-1, "l", r_door_l, 3), (1, "r", r_door_r, 7)):
        st_list = []
        for z, sh, ox, fy, by in door_profile:
            cx = side * 0.5 * (sh + ox)
            hx = 0.5 * (ox - sh)
            cy = 0.5 * (fy + by)
            hy = 0.5 * (by - fy)
            st_list.append((z, cx, cy, hx, hy))
        mb.add_superellipse_column(f"cabinet_door_{s_lbl}", "flesh_door", st_list, rect_d,
                                   segs=12, power=0.24, cap_bevel=0.011, organic_seed=seed)

    # -----------------------------------------------------------------------
    # 2. RAW CRIMSON INNER LIP GUMS & DEEP WET LUMPY GULLET BACKING
    # -----------------------------------------------------------------------
    # Deep lumpy wet crimson-black throat column sealed inside the back wall of the maw!
    gullet_stations = [
        (0.268, 0.0, -0.026, 0.060, 0.038),
        (0.415, 0.0, -0.032, 0.066, 0.044),
        (0.565, 0.0, -0.036, 0.068, 0.046),
        (0.740, 0.0, -0.040, 0.072, 0.048),  # meaty cushion directly anchoring the peeking eye socket!
        (0.880, 0.0, -0.030, 0.058, 0.040),
        (0.950, 0.0, -0.022, 0.038, 0.030),
    ]
    mb.add_superellipse_column("gullet_meat", "gullet_wet", gullet_stations, r_gullet,
                               segs=10, power=0.88, cap_bevel=0.014, organic_seed=11)

    # Twin raw fleshy bruised-maroon gum-ridges lining the inner torn vertical door edges!
    for side, s_lbl, rect_g in ((-1, "l", r_gum_l), (1, "r", r_gum_r)):
        gum_pts = [
            (side * 0.028, -0.136, 0.264),
            (side * 0.052, -0.146, 0.368),
            (side * 0.062, -0.150, 0.515),
            (side * 0.068, -0.152, 0.675),
            (side * 0.070, -0.150, 0.770),
            (side * 0.050, -0.144, 0.888),
            (side * 0.024, -0.134, 0.956),
        ]
        gum_rad = [0.015, 0.019, 0.020, 0.021, 0.020, 0.018, 0.013]
        mb.add_loft_tube(f"gum_ridge_{s_lbl}", "raw_gum", gum_pts, gum_rad,
                         segs=6, rect=rect_g, up_hint=(0.0, -1.0, 0.0), smooth=True)

    # -----------------------------------------------------------------------
    # 3. HERO PEEKING BLOODSHOT EYEBALL & FLESHY CRIMSON SOCKET (z = 0.742!)
    # -----------------------------------------------------------------------
    eye_ctr = Vector((0.0, -0.088, 0.742))
    # Thick glistening fleshy bruised-crimson eyelid ring framing the staring eyeball!
    mb.add_torus("eye_socket", "raw_gum", eye_ctr + Vector((0.0, 0.014, 0.0)),
                 major_r=0.049, minor_r=0.022, segs_u=14, segs_v=6, rect=r_socket,
                 rot_euler=(math.radians(90.0), 0.0, 0.0), scale_xyz=(1.04, 1.08, 1.15), smooth=True)
    # Glossy bloodshot off-white eyeball staring straight -Y right between the upper teeth!
    mb.add_sphere("eyeball", "bloodshot_eye", eye_ctr, 0.049,
                  segs=14, rings=8, rect=r_eye, scale_xyz=(1.0, 1.0, 1.0), smooth=True)

    # -----------------------------------------------------------------------
    # 4. TWENTY CHUNKY BLUNT YELLOW-IVORY MOLAR TEETH (10 LEFT, 10 RIGHT!)
    # -----------------------------------------------------------------------
    # Span cleanly along both torn vertical gums from bottom (z=0.274) to top (z=0.922)!
    tooth_z_vals = [0.276, 0.348, 0.420, 0.492, 0.564, 0.636, 0.708, 0.782, 0.854, 0.920]

    def lip_x_at_z(z: float) -> float:
        pts_z = [p[0] for p in door_profile]
        pts_s = [p[1] for p in door_profile]
        return float(np.interp(z, pts_z, pts_s))

    t_idx = 0
    for side, s_lbl in ((-1, "l"), (1, "r")):
        for ti, tz in enumerate(tooth_z_vals):
            z_off = 0.011 if side > 0 else -0.011
            z_cur = max(0.268, min(0.935, tz + z_off))
            sh = lip_x_at_z(z_cur)
            env = 0.80 + 0.30 * math.sin(((z_cur - 0.24) / 0.72) * math.pi)
            rx = 0.0265 * env
            ry = 0.0220 * env
            rz = 0.0235 * env
            # Center chunky molar right on inner torn lip edge -> embeds solidly in gum & door while jutting boldly into slit!
            tx = side * (sh - 0.003)
            ty = -0.160 + 0.012 * abs((z_cur - 0.60) / 0.38)
            yaw = side * math.radians(15.0 + 5.0 * math.sin(ti * 1.9 + side))
            pitch = math.radians(6.0 * math.cos(ti * 2.3))
            mb.add_sphere(f"tooth_{s_lbl}{ti}", "molar_tooth", (tx, ty, z_cur), 1.0,
                          segs=6, rings=4, rect=tooth_rects[t_idx],
                          scale_xyz=(rx, ry, rz), rot_euler=(pitch, 0.0, yaw), smooth=True)
            t_idx += 1

    # -----------------------------------------------------------------------
    # 5. FOUR SKINNY ANGULAR BENT FLESH-WRAPPED LEGS (FLAT ON Z = 0.000!)
    # -----------------------------------------------------------------------
    # Match exact spider-like/goat-like splayed posture from flesh_cabinet.jpg & orig_flesh_cabinet!
    leg_configs = [
        # (idx, sx, sy, knee_x, knee_y, foot_x, foot_y)
        (0, -1, -1, -0.172, -0.152, -0.180, -0.166),  # Front-Left
        (1,  1, -1,  0.172, -0.152,  0.180, -0.166),  # Front-Right
        (2, -1,  1, -0.164,  0.148, -0.172,  0.164),  # Back-Left
        (3,  1,  1,  0.164,  0.148,  0.172,  0.164),  # Back-Right
    ]
    for idx, sx, sy, kx, ky, fx, fy in leg_configs:
        hx = sx * 0.124
        hy = sy * 0.104
        # Ordered strictly bottom (z=0.000 flat sole) -> sharp bent knee -> hip anchored deep inside cabinet bottom!
        leg_stations = [
            (fx,                     fy,                     0.000, 0.014, 0.014),  # narrow flat blood-stained hoof tip on Z=0
            (fx * 0.98 + kx * 0.02,  fy * 0.98 + ky * 0.02,  0.034, 0.018, 0.018),  # lower ankle
            (fx * 0.44 + kx * 0.56,  fy * 0.44 + ky * 0.56,  0.102, 0.023, 0.023),  # shin
            (kx,                     ky,                     0.156, 0.029, 0.029),  # angular bent knee joint!
            (kx * 0.45 + hx * 0.55,  ky * 0.45 + hy * 0.55,  0.212, 0.036, 0.036),  # upper haunch
            (hx,                     hy,                     0.276, 0.044, 0.044),  # hip embedded inside cabinet!
        ]
        mb.add_bent_cabinet_leg(f"leg_{idx}", "flesh_leg", leg_stations, r_legs[idx], segs=8)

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
# Procedural 4 x 1024x1024 Stretched Parchment-Flesh & Bloodshot-Eye PBR Painter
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

    # Faithful flesh_cabinet.jpg palette: moody weathered necrotic parchment-olive hide + bold dried-blood crimson veins!
    SKIN_LO  = np.array([0.215, 0.210, 0.145], dtype=np.float32)
    SKIN_HI  = np.array([0.465, 0.450, 0.345], dtype=np.float32)
    VEIN_RED = np.array([0.290, 0.068, 0.072], dtype=np.float32)
    DARK_BLOOD = np.array([0.120, 0.022, 0.026], dtype=np.float32)
    GUM_HI   = np.array([0.340, 0.088, 0.092], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.30, 0.28, 0.20], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.65
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("flesh_back", "flesh_door"):
            # === MOTTLED PARCHMENT-OLIVE STRETCHED SKIN WITH BOLD CRIMSON VEINING & BLOODY MAW SEAMS ===
            n_big = _smooth_noise_2d(lu, lv, seed=10 + idx * 7, freq_u=4.5, freq_v=5.5, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=25 + idx * 7, freq_u=10.0, freq_v=11.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=41 + idx * 7, freq_u=22.0, freq_v=22.0, octaves=3)

            # Bold organic sinew / branching vein web (dramatic crimson-maroon veins like flesh_cabinet.jpg!)
            v_wave1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.2 + lv * 1.3 + 1.45 * n_big)))
            v_wave2 = np.abs(np.sin(2.0 * math.pi * (lu * 2.1 - lv * 2.8 + 1.25 * n_med)))
            vein_mask = np.clip(1.0 - np.minimum(v_wave1, v_wave2) * 3.8, 0.0, 1.0) * (0.50 + 0.50 * n_med)
            bruise_m = np.clip((n_big - 0.44) / 0.34, 0.0, 1.0) * 0.65

            h_skin = np.clip(0.45 * n_big + 0.35 * n_med + 0.20 * n_fin, 0.0, 1.0)
            col = SKIN_LO[None, None, :] * (1.0 - h_skin[:, :, None]) + SKIN_HI[None, None, :] * h_skin[:, :, None]
            col = col * (1.0 - 0.48 * bruise_m[:, :, None]) + VEIN_RED[None, None, :] * (0.48 * bruise_m[:, :, None])
            col = col * (1.0 - 0.85 * vein_mask[:, :, None]) + VEIN_RED[None, None, :] * (0.85 * vein_mask[:, :, None])

            # Dark dried-blood staining near cabinet base (lv < 0.20) and warped roof seams (lv > 0.85)
            edge_stain = (np.clip((0.20 - lv) / 0.16, 0.0, 1.0) + 0.72 * np.clip((lv - 0.85) / 0.13, 0.0, 1.0)) * (0.50 + 0.50 * n_med)
            col = col * (1.0 - 0.62 * edge_stain[:, :, None]) + DARK_BLOOD[None, None, :] * (0.62 * edge_stain[:, :, None])

            rough = np.clip(0.72 - 0.18 * h_skin - 0.16 * vein_mask, 0.40, 0.82)

            if rect.role == "flesh_back":
                # Front face of cabinet_back is around lu = 0.75 (-Y)! Paint deep dark crimson-black inner gullet!
                d_front = np.abs(lu - 0.75)
                inner_maw = np.clip((0.17 - d_front) / 0.05, 0.0, 1.0) * np.clip((lv - 0.08) / 0.04, 0.0, 1.0) * np.clip((0.92 - lv) / 0.04, 0.0, 1.0)
                gullet_c = np.array([0.040, 0.006, 0.010], dtype=np.float32)[None, None, :] * (1.0 - n_med[:, :, None]) + np.array([0.14, 0.022, 0.028], dtype=np.float32)[None, None, :] * n_med[:, :, None]
                col = col * (1.0 - inner_maw[:, :, None]) + gullet_c * inner_maw[:, :, None]
                rough = rough * (1.0 - inner_maw) + 0.24 * inner_maw
            else:
                side = rect.meta.get("side", -1)
                if side < 0:
                    d_inner = np.minimum(np.minimum(lu, 1.0 - lu), np.abs(lu - 0.90) * 1.15)
                else:
                    d_inner = np.minimum(np.abs(lu - 0.50), np.abs(lu - 0.60) * 1.15)
                torn_lip = np.clip((0.20 - d_inner) / 0.16, 0.0, 1.0) * (0.68 + 0.32 * n_med)
                col = col * (1.0 - 0.86 * torn_lip[:, :, None]) + DARK_BLOOD[None, None, :] * (0.86 * torn_lip[:, :, None])
                rough = rough * (1.0 - 0.55 * torn_lip) + 0.30 * (0.55 * torn_lip)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * h_skin, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.24, 0.84)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_med + 0.35 * n_fin + 0.20 * vein_mask, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "flesh_leg":
            # === SKINNY PARCHMENT-FLESH LEGS WITH DRIED-BLOOD CRIMSON HOOF/FOOT TIPS! ===
            n_l = _smooth_noise_2d(lu, lv, seed=55 + idx, freq_u=8.0, freq_v=10.0, octaves=4)
            n_f = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=18.0, freq_v=18.0, octaves=3)
            vein = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lu * 3.0 + 1.2 * n_l))) * 3.8, 0.0, 1.0)
            h_l = np.clip(0.55 * n_l + 0.45 * n_f, 0.0, 1.0)
            col = SKIN_LO[None, None, :] * (1.0 - h_l[:, :, None]) + SKIN_HI[None, None, :] * h_l[:, :, None]
            col = col * (1.0 - 0.70 * vein[:, :, None]) + VEIN_RED[None, None, :] * (0.70 * vein[:, :, None])
            # Heavy dried-blood crimson staining dipping up from the ground hoof tips (lv < 0.44)!
            dip = np.clip((0.46 - lv) / 0.34, 0.0, 1.0) * (0.68 + 0.32 * n_l)
            col = col * (1.0 - 0.86 * dip[:, :, None]) + DARK_BLOOD[None, None, :] * (0.86 * dip[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * h_l, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.68 - 0.24 * dip, 0.38, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_f + 0.45 * vein, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "raw_gum":
            # === WET BRUISED MAROON-CRIMSON GUMS & EYE SOCKET RING ===
            n_g = _smooth_noise_2d(lu, lv, seed=85 + idx, freq_u=12.0, freq_v=12.0, octaves=4)
            creases = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + 1.1 * n_g))
            h_g = np.clip(0.55 * n_g + 0.45 * creases, 0.0, 1.0)
            col = DARK_BLOOD[None, None, :] * (1.0 - h_g[:, :, None]) + GUM_HI[None, None, :] * h_g[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.34 * h_g, 0.56, 0.96)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.08 * h_g, 0.22, 0.38)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_g, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "gullet_wet":
            # === DEEP DARK WET CRIMSON-BLACK LUMPY INNER THROAT ===
            n_t = _smooth_noise_2d(lu, lv, seed=101, freq_u=10.0, freq_v=14.0, octaves=4)
            col = np.array([0.045, 0.007, 0.010], dtype=np.float32)[None, None, :] * (1.0 - n_t[:, :, None]) + np.array([0.20, 0.032, 0.038], dtype=np.float32)[None, None, :] * n_t[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.55 + 0.35 * n_t, 0.50, 0.90)
            orm[y0:y1, x0:x1, 1] = 0.18  # glistening wet deep throat!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_t, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "bloodshot_eye":
            # === HERO GLOSSY BLOODSHOT STARING EYEBALL (lu=0.50, lv=0.50 -> STRAIGHT -Y!) ===
            # Compensate spherical equirectangular longitude squeeze (lu spans 2*pi, lv spans pi!)
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            rad = np.sqrt(dx * dx + dy * dy)
            ang = np.arctan2(dy, dx)
            n_e = _smooth_noise_2d(lu, lv, seed=120, freq_u=12.0, freq_v=12.0, octaves=3)

            # Warm creamy bloodshot sclera base
            sclera = np.array([0.90, 0.86, 0.76], dtype=np.float32)[None, None, :] * (0.92 + 0.08 * n_e[:, :, None])
            # Vivid radial bloodshot capillaries creeping in from outer socket toward iris!
            v1 = np.clip(1.0 - np.abs(np.sin(ang * 5.0 + rad * 7.5 + 1.8 * n_e)) * 6.5, 0.0, 1.0)
            v2 = np.clip(1.0 - np.abs(np.sin(ang * 9.0 - rad * 5.0 + 2.2 * n_e)) * 7.5, 0.0, 1.0)
            vein_e = np.maximum(v1, 0.75 * v2) * np.clip((rad - 0.105) / 0.075, 0.0, 1.0)
            red_rim = np.clip((rad - 0.24) / 0.16, 0.0, 1.0)
            blood_c = np.array([0.62, 0.055, 0.055], dtype=np.float32)
            col = sclera * (1.0 - 0.85 * vein_e[:, :, None]) + blood_c[None, None, :] * (0.85 * vein_e[:, :, None])
            col = col * (1.0 - 0.75 * red_rim[:, :, None]) + np.array([0.38, 0.04, 0.045], dtype=np.float32)[None, None, :] * (0.75 * red_rim[:, :, None])

            # Dark grey-hazel iris with subtle radial striations & dark limbal ring!
            iris_m = np.clip((0.125 - rad) / 0.012, 0.0, 1.0)
            limbal = np.exp(-(((rad - 0.118) / 0.014) ** 2))
            fibers = 0.5 + 0.5 * np.sin(ang * 24.0 + 3.0 * n_e)
            iris_c = np.array([0.30, 0.28, 0.24], dtype=np.float32)[None, None, :] * (0.75 + 0.45 * fibers[:, :, None])
            col = col * (1.0 - iris_m[:, :, None]) + iris_c * iris_m[:, :, None]
            col = col * (1.0 - 0.65 * limbal[:, :, None]) + np.array([0.10, 0.05, 0.05], dtype=np.float32)[None, None, :] * (0.65 * limbal[:, :, None])

            # Sharp jet-black pupil!
            pupil_m = np.clip((0.064 - rad) / 0.008, 0.0, 1.0)
            col = col * (1.0 - pupil_m[:, :, None]) + np.array([0.015, 0.015, 0.018], dtype=np.float32)[None, None, :] * pupil_m[:, :, None]

            # Bright wet specular catchlight dot!
            glint = np.exp(-(((dx + 0.036) / 0.018) ** 2 + ((dy - 0.032) / 0.018) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.95, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # glassy wet cornea!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Subtle eerie inner-cavity readability boost so staring bloodshot eye gleams out of the dark slit!
            eye_front = np.clip((0.26 - rad) / 0.14, 0.0, 1.0)
            emi[y0:y1, x0:x1] = np.clip(col * (0.20 * eye_front[:, :, None]) + glint[:, :, None] * 0.45, 0.0, 0.65)

        elif rect.role == "molar_tooth":
            # === CHUNKY AGED YELLOW-IVORY PREMOLAR/MOLAR TEETH WITH BLOODY GUM ROOT ===
            n_t = _smooth_noise_2d(lu, lv, seed=140 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            enamel_lo = np.array([0.56, 0.46, 0.28], dtype=np.float32)
            enamel_hi = np.array([0.84, 0.74, 0.50], dtype=np.float32)
            col = enamel_lo[None, None, :] * (1.0 - n_t[:, :, None]) + enamel_hi[None, None, :] * n_t[:, :, None]
            # Slight warm reddish-brown gum stain near top/bottom poles
            stain = np.clip((np.abs(lv - 0.50) - 0.32) / 0.18, 0.0, 1.0)
            col = col * (1.0 - 0.45 * stain[:, :, None]) + VEIN_RED[None, None, :] * (0.45 * stain[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.26  # glossy damp enamel!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(n_t, strength=1.1)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_FleshCabinet)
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
    bsdf.inputs["Emission Strength"].default_value = 0.90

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

    world = bpy.data.worlds.new("FleshCabinet_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.30, 2.00), t, 155.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 118.0, 1.8, (0.98, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t,  95.0, 1.5, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="flesh_cabinet_proof_"))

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

    # Matched 3/4 matching flesh_cabinet.jpg (slightly elevated front-right 3/4 view!)
    im_3q = render_view("matched_3q", (0.72, -1.60, 0.88), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y) straight-on view into vertical tooth-lined maw & staring bloodshot eye!
    im_front = render_view("front", (0.0, -1.78, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Side/Back 3/4 showcasing organic flesh monolith silhouette, crimson veining & 4 bent legs!
    im_back_3q = render_view("side_back", (-1.15, 1.38, 0.66), (0.0, 0.0, 0.49), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 3,801t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "flesh_cabinet":
            orig_obj = o
            orig_obj.name = "orig_flesh_cabinet"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.94
    X_SEP = 0.46
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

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
        for txt, cx in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(34, 24, 22), outline=(196, 98, 98))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 238), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (flesh_cabinet.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (24, 20, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 30, 26))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(192, 86, 86), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Dreadhinge (flesh_cabinet, Gallery #1, Cabinet) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(224, 212, 200), font=f_sub)

    row_meta = [
        ("COLOR", (118, 48, 52), 1),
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
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 36, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 242, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(134, 86, 86), width=1)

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

    print(f"[1/6] Building {MODEL_ID} hinged flesh-cabinet mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_flesh_cabinet_mesh()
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
    red_raw = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 2)
    red_packed = round((1.0 - tri_count / ORIG_PACKED_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 1,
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
            "reduction_vs_raw_pct": red_raw,
            "reduction_vs_packed_pct": red_packed,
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
