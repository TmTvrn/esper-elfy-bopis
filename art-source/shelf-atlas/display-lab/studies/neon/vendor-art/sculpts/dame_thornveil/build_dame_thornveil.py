#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Dame Thornveil (dame_thornveil, Gallery #666, Dress Circle / Runway)

Gothic-botanical haute-couture floral enchantress from `scenery/attic.glb` (`max_m = 0.772`):
  - Giant blooming 8-petal crimson-magenta-to-blush-ivory flower hood framing her poised face
    from behind (backed by a sculpted dark-moss calyx cup)
  - Alluring pale pistachio-sage botanical face with glowing golden-amber eyes, dark plum
    eyeshadow/liner, deep crimson-plum velvet smirk, subtle forehead vine veins, high moss
    turtleneck collar, and glittering silver-and-pearl dewdrop necklace
  - Sculpted hourglass forest-moss leaf-corset bodice with sweetheart decolletage and
    criss-cross bronze corset lacing down the center front
  - Dramatic theatrical outstretched vine-wrapped sage-green arms ending in open splayed
    4-clawed obsidian-tipped botanical hands
  - Iconic twin heart-looping dark-olive thorny vine tendrils arching high around her torso,
    crossing in an "X" in front of her waist, bristling with 12 sharp dark thorns, and
    terminating in two 3D recessed tooth-lined snapping crimson rose-bud maws!
  - Flowing layered gossamer-veined pearl-ivory-to-dusty-rose pleated petal ballgown skirt
    over 8 articulated gnarled mossy-bark spider-like root legs grounded cleanly on Z = 0.000

Technical Contract:
  - Target budget: ~1,800–3,200 tris (massive >66% reduction from 8,573 raw attic.glb tris!)
  - 1 OPAQUE PBR material (M_DameThornveil), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-island bleed!)
  - Exact engine root node name: "dame_thornveil"
  - Extras: {"model": "dame_thornveil", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS -> preflight.json)
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dame_thornveil"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/dame_thornveil.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "dame_thornveil"
ASSET_NAME = "dame_thornveil"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DameThornveil"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 8573
ORIG_DIMS_BLENDER = [0.96646, 0.61684, 1.0]
SHELF_MAX_M = 0.772
TEX_SIZE = 1024
UV_DILATION_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Allocation (>=14px Gutters for 6px Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0068,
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn is not None else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Manifold Mesh Primitive Builders (Consistent Edge Winding!)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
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
                   smooth: bool = True, chin_taper: float = 0.0):
        """
        UV sphere where u=0.50 faces straight -Y (front!), v=1.0 is top pole, v=0.0 is bottom pole.
        Optional chin_taper gracefully narrows lower jaw for sculpted feminine botanical face!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            t_chin = max(0.0, -p.z)
            jaw = 1.0 - chin_taper * (t_chin ** 1.35)
            # Subtle cheekbone fullness near upper-front (-Y)
            cheek = 1.0 + 0.05 * chin_taper * max(0.0, -p.y) * max(0.0, 1.0 - abs(p.z) * 2.2)
            q = Vector((p.x * radius * sx * jaw * cheek, p.y * radius * sy * jaw, p.z * radius * sz))
            return c + (R @ q)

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

    def add_sculpted_column(self, name: str, role: str, stations: list, rect: AtlasRect,
                            segs: int = 12, pleat_amp: float = 0.0, pleat_freq: int = 8,
                            bust_ring_idx: int = -1, smooth: bool = True):
        """
        Watertight sculpted hourglass bodice or pleated flared ballgown bell!
        stations: [(z, cx, cy, rx, ry_front, ry_back), ...] ordered bottom -> top.
        Azimuth: s=0 -> +Y back, s=segs/2 -> -Y front (lu=0.50!).
        """
        z0, cx0, cy0, _, _, _ = stations[0]
        zt, cxt, cyt, _, _, _ = stations[-1]
        verts = [
            Vector((cx0, cy0, z0 - 0.014)),  # 0: bottom center
            Vector((cxt, cyt, zt + 0.014)),  # 1: top center
        ]
        rings_idx = []
        n_st = len(stations)
        for ri, (z, cx, cy, rx, ry_f, ry_b) in enumerate(stations):
            t_h = ri / max(1, n_st - 1)
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                ry = ry_f if st < 0.0 else ry_b
                # Optional pleated skirt ruffles (strongest at lower hem t_h -> 0!)
                pleat = 1.0 + pleat_amp * (1.0 - t_h) * math.cos(pleat_freq * th)
                # Subtle hourglass sculpted bust fullness on front (-Y) at bust_ring_idx!
                bust = 1.0
                if bust_ring_idx >= 0 and abs(ri - bust_ring_idx) <= 1 and st < 0.0:
                    w_b = 1.0 if ri == bust_ring_idx else 0.45
                    bust = 1.0 + 0.16 * w_b * (max(0.0, -st) ** 1.6) * (0.65 + 0.35 * math.cos(2.0 * th - math.pi))
                row.append(len(verts))
                verts.append(Vector((cx + ct * rx * pleat, cy + st * ry * pleat * bust, z)))
            rings_idx.append(row)

        tris, uvs = [], []
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))

        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / max(1, n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / max(1, n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_bud_maw(self, name: str, role: str, origin, aim_dir,
                    outer_r: float, inner_r: float, length: float, segs: int, rect: AtlasRect):
        """
        Watertight 3D concave carnivorous crimson rose-bud maw!
        Closed surface of revolution along aim_dir:
          lv ~ 1.00..0.58 -> deep recessed dark-crimson gullet throat & razor-sharp ivory tooth ring!
          lv ~ 0.58..0.44 -> fleshy toothed magenta jaw lip bevel
          lv ~ 0.44..0.00 -> layered lush crimson-to-blush rose-bud outer petals tapering to vine stem!
        """
        o = Vector(origin)
        axis = Vector(aim_dir).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.92 else Vector((1.0, 0.0, 0.0))
        u_vec = (ref - axis * ref.dot(axis)).normalized()
        v_vec = axis.cross(u_vec).normalized()

        # Strictly non-self-intersecting concave rose-bud profile: (z_along_axis, radius)
        prof = [
            (length * 0.25, inner_r * 0.48),  # 0: recessed gullet throat floor
            (length * 0.34, inner_r * 0.88),  # 1: inner dark gullet wall
            (length * 0.94, inner_r * 1.00),  # 2: inner toothed jaw ring!
            (length * 1.00, outer_r * 0.86),  # 3: outer rose-bud lip rim
            (length * 0.52, outer_r * 1.06),  # 4: plump rose-bud belly
            (length * 0.10, outer_r * 0.72),  # 5: green-base sepal taper
            (-length * 0.14, outer_r * 0.34), # 6: stem join embedded cleanly in vine!
        ]
        apex_inner = o + axis * (length * 0.20)
        apex_rear  = o - axis * (length * 0.22)

        verts = [apex_inner, apex_rear]
        ring_ids = []
        for zp, rad in prof:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                # Subtle petal scalloping on outer bud belly
                sc = 1.0 + 0.05 * math.cos(5.0 * th) if rad > inner_r * 1.02 else 1.0
                p = o + axis * zp + (u_vec * math.cos(th) + v_vec * math.sin(th)) * (rad * sc)
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        n_r = len(ring_ids)
        total_steps = n_r + 1
        tris, uvs = [], []

        v_r0 = 0.98 - 0.96 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, v_r0), (u1, v_r0)))

        for r in range(n_r - 1):
            va = 0.98 - 0.96 * ((r + 1) / total_steps)
            vb = 0.98 - 0.96 * ((r + 2) / total_steps)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 0.02 + 0.96 / total_steps
        rl = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((rl[s], 1, rl[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), 0.02), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = True, sharp_end: bool = False,
                      cap_start: float = 0.55, z_floor_tip: float | None = None):
        """
        Watertight parallel-transport lofted vine / root leg / draped petal / clawed finger!
        UV: lu in [0.02..0.98] along length (root -> tip!), lv in [0.02..0.98] around perimeter.
        """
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
        verts.append(pts[0] - t_s * (rm_s * cap_start))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                if z_floor_tip is not None and p.z < z_floor_tip + 0.004:
                    p = Vector((p.x, p.y, z_floor_tip + 0.004))
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        tip_p = pts[-1] + t_e * (rm_e * (1.85 if sharp_end else 0.55))
        if z_floor_tip is not None:
            tip_p = Vector((tip_p.x, tip_p.y, z_floor_tip))
        apex_end = len(verts)
        verts.append(tip_p)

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

    def add_thorn(self, name: str, role: str, base_pos, out_dir, base_r: float, length: float, rect: AtlasRect):
        """Crisp 4-sided watertight pyramidal dark rose thorn (8 tris!) anchored inside a vine."""
        b = Vector(base_pos)
        d = Vector(out_dir).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_v = (ref - d * ref.dot(d)).normalized()
        v_v = d.cross(u_v).normalized()

        verts = [
            b - d * (base_r * 0.90),  # 0: buried root apex
            b + d * length,           # 1: sharp thorn tip
        ]
        ring = []
        for s in range(4):
            th = math.pi * 0.25 + 2.0 * math.pi * (s / 4.0)
            ring.append(len(verts))
            verts.append(b + (u_v * math.cos(th) + v_v * math.sin(th)) * base_r)

        tris, uvs = [], []
        for s in range(4):
            sn = (s + 1) % 4
            u0, u1 = 0.04 + 0.92 * (s / 4.0), 0.04 + 0.92 * ((s + 1) / 4.0)
            um = 0.5 * (u0 + u1)
            tris.append((0, ring[sn], ring[s])); uvs.append(((um, 0.04), (u1, 0.42), (u0, 0.42)))
            tris.append((ring[s], ring[sn], 1)); uvs.append(((u0, 0.42), (u1, 0.42), (um, 0.96)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top_xy=(1.0, 1.0), smooth: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        tx, ty = taper_top_xy
        corners = [
            (-hx * tx, +hy * ty, +hz), (+hx * tx, +hy * ty, +hz),
            (+hx * tx, -hy * ty, +hz), (-hx * tx, -hy * ty, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (3, 7, 6, 2), (1, 5, 4, 0), (2, 6, 5, 1),
            (0, 4, 7, 3), (0, 3, 2, 1), (7, 4, 5, 6),
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Dame Thornveil (dame_thornveil) Sculpted Geometry & Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_dame_thornveil_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (1024x1024, 100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    # Top hero band (v: 0.620..0.988): Poised glowing-eyed face, laced corset torso, pleated gown bell!
    r_head   = reg(AtlasRect("head",       "botanical_face", 0.012, 0.620, 0.280, 0.988))
    r_torso  = reg(AtlasRect("torso",      "corset_torso",   0.296, 0.620, 0.640, 0.988))
    r_skirt  = reg(AtlasRect("skirt_core", "gown_bell",      0.656, 0.620, 0.988, 0.988))

    # Upper-mid hero band (v: 0.360..0.604): 8 crimson-magenta flower hood petals + 2 snapping tooth-buds + neck & calyx!
    hood_rects = build_grid_rects("hood_petal", "hood_petal", 8, cols=4, rows=2,
                                  u0=0.012, v0=0.360, u1=0.520, v1=0.604, pad=0.0068)
    bud_rects  = build_grid_rects("bud_maw",    "bud_maw",    2, cols=2, rows=1,
                                  u0=0.536, v0=0.360, u1=0.820, v1=0.604, pad=0.0070)
    r_neck     = reg(AtlasRect("neck",       "collar_neck",  0.836, 0.490, 0.988, 0.604))
    r_calyx    = reg(AtlasRect("hood_calyx", "moss_calyx",   0.836, 0.360, 0.988, 0.474))
    atlas.extend(hood_rects)
    atlas.extend(bud_rects)

    # Lower-mid band (v: 0.160..0.344): 10 draped veined ivory-to-rose gown petals + 8 gnarled mossy root legs!
    spetal_rects = build_grid_rects("skirt_petal", "gown_petal", 10, cols=5, rows=2,
                                    u0=0.012, v0=0.160, u1=0.560, v1=0.344, pad=0.0068)
    root_rects   = build_grid_rects("root_leg",    "root_leg",    8, cols=4, rows=2,
                                    u0=0.576, v0=0.160, u1=0.988, v1=0.344, pad=0.0068)
    atlas.extend(spetal_rects)
    atlas.extend(root_rects)

    # Bottom band (v: 0.012..0.144): Vines (2), arms (2), palms (2) + 8 clawed fingers + 12 sharp dark thorns!
    va_roles = ["thorny_vine", "thorny_vine", "vine_arm", "vine_arm", "sage_hand", "sage_hand"]
    va_rects = build_grid_rects("limb", "thorny_vine", 6, cols=6, rows=1,
                                u0=0.012, v0=0.012, u1=0.440, v1=0.144, pad=0.0068)
    for r, rl in zip(va_rects, va_roles):
        r.role = rl
    finger_rects = build_grid_rects("finger", "claw_finger", 8, cols=4, rows=2,
                                    u0=0.456, v0=0.012, u1=0.720, v1=0.144, pad=0.0068)
    thorn_rects  = build_grid_rects("thorn",  "dark_thorn", 12, cols=6, rows=2,
                                    u0=0.736, v0=0.012, u1=0.988, v1=0.144, pad=0.0065)
    atlas.extend(va_rects)
    atlas.extend(finger_rects)
    atlas.extend(thorn_rects)

    # =========================================================================
    # 1. POISED BOTANICAL HEAD, LEAF-COLLAR NECK & HOURGLASS CORSET TORSO
    # =========================================================================
    head_c = Vector((0.0, -0.022, 0.858))
    mb.add_sphere(
        "head", "botanical_face", head_c, 0.055,
        segs=12, rings=8, rect=r_head,
        scale_xyz=(0.86, 1.02, 1.18), rot_euler=(math.radians(8.0), math.radians(4.0), 0.0),
        smooth=True, chin_taper=0.26,
    )

    # Slender neck with high dark-moss turtleneck collar!
    mb.add_loft_tube(
        "neck", "collar_neck",
        [(0.0, -0.014, 0.726), (0.0, -0.016, 0.768), (0.0, -0.018, 0.816)],
        [(0.036, 0.034), (0.024, 0.024), (0.028, 0.028)],
        segs=8, rect=r_neck, up_hint=(0.0, -1.0, 0.0), smooth=True,
    )

    # Sculpted hourglass haute-couture forest-moss leaf-corset bodice!
    torso_st = [
        (0.495, 0.0,  0.002, 0.090, 0.078, 0.082),
        (0.545, 0.0,  0.000, 0.068, 0.056, 0.058),
        (0.588, 0.0, -0.004, 0.054, 0.048, 0.048),
        (0.642, 0.0, -0.008, 0.072, 0.068, 0.058),
        (0.692, 0.0, -0.010, 0.086, 0.078, 0.064),
        (0.732, 0.0, -0.008, 0.082, 0.058, 0.056),
        (0.752, 0.0, -0.010, 0.046, 0.040, 0.040),
    ]
    mb.add_sculpted_column("torso", "corset_torso", torso_st, r_torso,
                           segs=12, bust_ring_idx=4, smooth=True)

    # =========================================================================
    # 2. GIANT BLOOMING 8-PETAL CRIMSON-MAGENTA FLOWER HOOD & GREEN CALYX BACK
    # =========================================================================
    hood_hub = Vector((0.0, +0.046, 0.866))
    mb.add_sphere(
        "hood_calyx", "moss_calyx", hood_hub + Vector((0.0, +0.024, 0.0)), 0.074,
        segs=8, rings=4, rect=r_calyx, scale_xyz=(1.08, 0.72, 1.08), smooth=False,
    )
    hood_angles_deg = [0.0, 44.0, 90.0, 134.0, 180.0, 226.0, 270.0, 316.0]
    for hi, ang_d in enumerate(hood_angles_deg):
        ar = math.radians(ang_d)
        is_bot = (hi == 4)
        p_len = 0.155 if is_bot else (0.214 if hi in (0, 1, 7) else 0.198)
        p_w   = 0.052 if is_bot else 0.078
        rad_xz = Vector((math.sin(ar), 0.0, math.cos(ar)))
        y_layer = -0.015 if (hi % 2 == 0) else +0.016
        p0 = hood_hub + Vector((0.0, y_layer * 0.4, 0.0)) - rad_xz * 0.016
        p1 = hood_hub + rad_xz * (p_len * 0.36) + Vector((0.0, -0.032 + y_layer * 0.6, 0.0))
        p2 = hood_hub + rad_xz * (p_len * 0.72) + Vector((0.0, -0.040 + y_layer, 0.0))
        p3 = hood_hub + rad_xz * (p_len * 0.92) + Vector((0.0, -0.008 + y_layer, 0.0))
        mb.add_loft_tube(
            f"hood_petal_{hi}", "hood_petal",
            [p0, p1, p2, p3],
            [(p_w * 0.44, 0.015), (p_w * 1.02, 0.016), (p_w * 0.90, 0.013), (p_w * 0.32, 0.007)],
            segs=6, rect=hood_rects[hi], up_hint=(0.0, -1.0, 0.0),
            smooth=False, sharp_end=True,
        )

    # =========================================================================
    # 3. OUTSTRETCHED VINE-WRAPPED ARMS & SPLAYED 4-CLAWED OBSIDIAN HANDS
    # =========================================================================
    for idx, side in ((0, -1.0), (1, +1.0)):
        sh = Vector((side * 0.072, -0.004, 0.722))
        el = Vector((side * 0.215, -0.018, 0.684))
        wr = Vector((side * 0.365, -0.038, 0.706))
        mb.add_loft_tube(
            f"arm_{idx}", "vine_arm",
            [sh + Vector((-side * 0.022, 0.0, 0.0)), sh, (sh + el) * 0.5, el, (el + wr) * 0.5, wr],
            [0.027, 0.024, 0.020, 0.018, 0.016, 0.015],
            segs=6, rect=va_rects[2 + idx], up_hint=(0.0, -1.0, 0.0), smooth=True,
        )
        h_dir = (wr - el).normalized()
        h_nrm = Vector((0.0, -1.0, 0.0))
        h_sid = h_dir.cross(h_nrm).normalized()
        h_nrm = h_sid.cross(h_dir).normalized()
        h_rot = Matrix((h_sid, -h_nrm, h_dir)).transposed().to_euler("XYZ")

        palm_c = wr + h_dir * 0.030
        mb.add_box(f"palm_{idx}", "sage_hand", palm_c, (0.044, 0.016, 0.048),
                   va_rects[4 + idx], rot_euler=h_rot, taper_top_xy=(1.15, 0.88))

        up_sign = -side
        f_specs = [
            (up_sign * 0.020, 0.062, 0.0085, up_sign * 52.0),
            (up_sign * 0.014, 0.082, 0.0080, up_sign * 16.0),
            (-up_sign * 0.004, 0.086, 0.0080, -up_sign * 12.0),
            (-up_sign * 0.020, 0.068, 0.0075, -up_sign * 38.0),
        ]
        for fi, (so, fl, fr, sp_d) in enumerate(f_specs):
            sr = math.radians(sp_d)
            fd = (h_dir * math.cos(sr) + h_sid * math.sin(sr)).normalized()
            fb = palm_c + h_sid * so + h_dir * (0.006 if fi == 0 else 0.018)
            mb.add_loft_tube(
                f"finger_{idx}_{fi}", "claw_finger",
                [fb - fd * 0.008, fb + fd * (fl * 0.45), fb + fd * (fl * 0.76)],
                [fr, fr * 0.78, fr * 0.45],
                segs=5, rect=finger_rects[idx * 4 + fi], up_hint=(0.0, -1.0, 0.0),
                smooth=False, sharp_end=True,
            )

    # =========================================================================
    # 4. TWIN HEART-LOOPING THORNY VINES CROSSING IN FRONT + 2 BITING ROSE-BUD MAWS!
    # =========================================================================
    thorn_idx = 0
    for idx, side in ((0, -1.0), (1, +1.0)):
        y_cross = -0.082 if idx == 0 else -0.108
        v_pts = [
            Vector((side * 0.036, +0.034, 0.722)),
            Vector((side * 0.130, +0.022, 0.818)),
            Vector((side * 0.245, -0.004, 0.808)),
            Vector((side * 0.285, -0.034, 0.728)),
            Vector((side * 0.238, -0.058, 0.625)),
            Vector((side * 0.132, -0.076, 0.556)),
            Vector((0.0,          y_cross, 0.506)),
            Vector((-side * 0.125, -0.114, 0.478)),
            Vector((-side * 0.228, -0.118, 0.492)),
            Vector((-side * 0.278, -0.116, 0.508)),
        ]
        v_rads = [0.015, 0.014, 0.0135, 0.0135, 0.013, 0.013, 0.013, 0.013, 0.0135, 0.015]
        mb.add_loft_tube(
            f"vine_{idx}", "thorny_vine", v_pts, v_rads,
            segs=6, rect=va_rects[idx], up_hint=(0.0, -1.0, 0.0), smooth=False,
        )

        thorn_stations = [
            (1, Vector((side * 0.2, 0.0, +1.0))),
            (2, Vector((side * 0.9, 0.0, +0.6))),
            (3, Vector((side * 1.0, -0.1, 0.0))),
            (4, Vector((side * 0.8, -0.2, -0.6))),
            (5, Vector((side * 0.3, -0.3, -1.0))),
            (7, Vector((-side * 0.2, -0.2, -1.0))),
        ]
        for pt_i, t_dir in thorn_stations:
            mb.add_thorn(
                f"thorn_{thorn_idx}", "dark_thorn",
                base_pos=v_pts[pt_i], out_dir=t_dir,
                base_r=0.0085, length=0.034, rect=thorn_rects[thorn_idx],
            )
            thorn_idx += 1

        bud_origin = v_pts[-1]
        bud_aim = Vector((-side * 0.84, -0.52, +0.16)).normalized()
        mb.add_bud_maw(
            f"bud_maw_{idx}", "bud_maw",
            origin=bud_origin, aim_dir=bud_aim,
            outer_r=0.058, inner_r=0.036, length=0.108,
            segs=10, rect=bud_rects[idx],
        )

    # =========================================================================
    # 5. FLOWING VEINED PEARL-IVORY-TO-ROSE PETAL BALLGOWN SKIRT (Z = 0.20..0.56)
    # =========================================================================
    skirt_st = [
        (0.285, 0.0,  0.006, 0.235, 0.205, 0.215),
        (0.355, 0.0,  0.005, 0.192, 0.168, 0.175),
        (0.425, 0.0,  0.004, 0.148, 0.128, 0.134),
        (0.488, 0.0,  0.002, 0.104, 0.090, 0.094),
        (0.548, 0.0,  0.000, 0.068, 0.058, 0.060),
    ]
    mb.add_sculpted_column("skirt_core", "gown_bell", skirt_st, r_skirt,
                           segs=16, pleat_amp=0.11, pleat_freq=8, smooth=False)

    for pi in range(10):
        ang = math.pi * 0.5 + 2.0 * math.pi * (pi / 10.0) + math.pi / 10.0
        dx, dy = math.cos(ang), math.sin(ang)
        tip_z = 0.175 + 0.038 * (pi % 2)
        flare_r = 0.295 if (pi % 2 == 0) else 0.268
        p0 = Vector((dx * 0.058, dy * 0.052, 0.538))
        p1 = Vector((dx * 0.128, dy * 0.114, 0.435))
        p2 = Vector((dx * (flare_r * 0.72), dy * (flare_r * 0.64), 0.315))
        p3 = Vector((dx * flare_r, dy * (flare_r * 0.88), tip_z))
        mb.add_loft_tube(
            f"skirt_petal_{pi}", "gown_petal",
            [p0, p1, p2, p3],
            [(0.036, 0.012), (0.064, 0.013), (0.054, 0.011), (0.022, 0.007)],
            segs=5, rect=spetal_rects[pi], up_hint=(dx, dy, 0.25),
            smooth=False, sharp_end=True,
        )

    # =========================================================================
    # 6. EIGHT ARTICULATED GNARLED MOSSY ROOT LEGS GROUNDED CLEANLY ON Z = 0.000!
    # =========================================================================
    root_specs = [
        (-1, (-0.058, -0.055), (-0.095, -0.115, 0.215), (-0.090, -0.130, 0.105), (-0.088, -0.138), 0.000),
        (+1, (+0.058, -0.055), (+0.095, -0.115, 0.215), (+0.090, -0.130, 0.105), (+0.088, -0.138), 0.000),
        (-1, (-0.085, -0.022), (-0.195, -0.075, 0.228), (-0.232, -0.095, 0.112), (-0.255, -0.108), 0.000),
        (+1, (+0.085, -0.022), (+0.195, -0.075, 0.228), (+0.232, -0.095, 0.112), (+0.255, -0.108), 0.000),
        (-1, (-0.092, +0.036), (-0.268, +0.045, 0.262), (-0.348, +0.052, 0.165), (-0.402, +0.058), 0.068),
        (+1, (+0.092, +0.036), (+0.268, +0.045, 0.262), (+0.348, +0.052, 0.165), (+0.402, +0.058), 0.068),
        (-1, (-0.072, +0.078), (-0.178, +0.168, 0.238), (-0.218, +0.205, 0.118), (-0.242, +0.228), 0.000),
        (+1, (+0.072, +0.078), (+0.178, +0.168, 0.238), (+0.218, +0.205, 0.118), (+0.242, +0.228), 0.000),
    ]
    for ri, (side, (hx, hy), knee, mid, (fx, fy), fz) in enumerate(root_specs):
        pts_r = [
            Vector((hx * 0.65, hy * 0.65, 0.435)),
            Vector((hx, hy, 0.355)),
            Vector(knee),
            Vector(mid),
            Vector((fx, fy, fz + 0.024)),
        ]
        rads_r = [0.028, 0.025, 0.021, 0.015, 0.009]
        mb.add_loft_tube(
            f"root_leg_{ri}", "root_leg", pts_r, rads_r,
            segs=5, rect=root_rects[ri], up_hint=(0.0, 0.0, 1.0),
            smooth=False, sharp_end=True, z_floor_tip=fz,
        )

    # =========================================================================
    # Normalize exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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
# Procedural 4 x 1024x1024 Gothic-Botanical Couture PBR Painter (6px Dilation!)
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
        amp *= 0.53
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = UV_DILATION_PX):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.2) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _mix(a, b, t):
    t3 = np.clip(t, 0.0, 1.0)[:, :, None]
    return a * (1.0 - t3) + b * t3


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Deep moody gothic-botanical palette calibrated in BOTH sRGB & Rec.709 Luma to dame_thornveil.jpg!
    SAGE_LO      = np.array([0.335, 0.455, 0.265], dtype=np.float32)
    SAGE_HI      = np.array([0.625, 0.745, 0.515], dtype=np.float32)

    MOSS_DEEP    = np.array([0.052, 0.092, 0.032], dtype=np.float32)
    MOSS_MID     = np.array([0.135, 0.215, 0.068], dtype=np.float32)
    MOSS_HI      = np.array([0.245, 0.345, 0.115], dtype=np.float32)

    BARK_DARK    = np.array([0.105, 0.080, 0.065], dtype=np.float32)
    BARK_MID     = np.array([0.220, 0.195, 0.125], dtype=np.float32)

    CRIMSON_DEEP = np.array([0.195, 0.015, 0.085], dtype=np.float32)
    MAGENTA_MID  = np.array([0.485, 0.060, 0.245], dtype=np.float32)
    ROSE_LIGHT   = np.array([0.745, 0.345, 0.515], dtype=np.float32)
    BLUSH_IVORY  = np.array([0.815, 0.745, 0.765], dtype=np.float32)
    PEARL_SILK   = np.array([0.675, 0.615, 0.625], dtype=np.float32)
    VEIN_PLUM    = np.array([0.385, 0.225, 0.285], dtype=np.float32)

    GOLD_EYE     = np.array([1.000, 0.775, 0.140], dtype=np.float32)
    PLUM_LIP     = np.array([0.420, 0.035, 0.165], dtype=np.float32)
    OBSIDIAN     = np.array([0.045, 0.040, 0.055], dtype=np.float32)
    BRONZE_LACE  = np.array([0.640, 0.485, 0.220], dtype=np.float32)
    PEARL_JEWEL  = np.array([0.920, 0.945, 0.960], dtype=np.float32)
    TOOTH_IVORY  = np.array([0.920, 0.865, 0.720], dtype=np.float32)
    GULLET_DARK  = np.array([0.095, 0.012, 0.030], dtype=np.float32)

    alb = np.full((H, W, 3), MOSS_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.90
    orm[:, :, 1] = 0.62
    orm[:, :, 2] = 0.02
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        n_big = _smooth_noise_2d(lu, lv, seed=13 + idx * 11, freq_u=5.0, freq_v=5.0, octaves=4)
        n_med = _smooth_noise_2d(lu, lv, seed=31 + idx * 17, freq_u=14.0, freq_v=14.0, octaves=3)
        n_fin = _smooth_noise_2d(lu, lv, seed=53 + idx * 23, freq_u=30.0, freq_v=30.0, octaves=2)
        grain = 0.55 * n_med + 0.45 * n_fin

        sage = _mix(SAGE_LO[None, None, :], SAGE_HI[None, None, :], 0.35 + 0.55 * grain)
        moss = _mix(MOSS_DEEP[None, None, :], MOSS_HI[None, None, :], 0.25 + 0.55 * grain)

        col   = moss.copy()
        ao    = np.full_like(lu, 0.90)
        rough = np.full_like(lu, 0.62)
        metal = np.full_like(lu, 0.02)
        hgt   = 0.50 + 0.10 * (n_fin - 0.5)
        em    = np.zeros((*lu.shape, 3), dtype=np.float32)

        role = rect.role

        if role == "botanical_face":
            # === ALLURING PALE-SAGE BOTANICAL FACE WITH SULTRY SLANTED GOLDEN CAT-EYES & PLUM SMIRK ===
            dx = (lu - 0.50) * 2.0
            col = sage.copy()
            # Sculpted cheekbone & nose-bridge botanical shading
            cheek_sh = np.exp(-(((np.abs(dx) - 0.22) / 0.12) ** 2 + ((lv - 0.45) / 0.10) ** 2))
            col = _mix(col, SAGE_LO[None, None, :], 0.32 * cheek_sh)

            hair_m = np.clip((np.abs(dx) - 0.38) / 0.14, 0.0, 1.0)
            crown_m = np.clip((lv - 0.72 + 0.06 * np.cos(dx * 8.0)) / 0.06, 0.0, 1.0)
            hair_all = np.clip(np.maximum(hair_m, crown_m), 0.0, 1.0)
            col = _mix(col, _mix(CRIMSON_DEEP[None, None, :], MAGENTA_MID[None, None, :], n_med), hair_all)

            fore_veins = np.clip(1.0 - np.abs(np.sin(dx * 22.0 + 1.5 * n_med)) * 5.0, 0.0, 1.0) * np.clip((lv - 0.62) / 0.12, 0.0, 1.0) * (1.0 - hair_all)
            col = _mix(col, MOSS_MID[None, None, :], 0.38 * fore_veins)

            # Sleek, sultry upturned almond cat-eyes with glowing golden-amber irises!
            eye_glow = np.zeros_like(lu)
            eye_liner = np.zeros_like(lu)
            for sx in (-1.0, +1.0):
                rx = dx - sx * 0.155
                # Slant outer eye corner gracefully upward!
                ry = (lv - 0.555) - (0.048 * sx * rx)
                ex = rx / 0.100
                ey = ry / 0.029
                d_eye = np.sqrt(ex * ex + ey * ey)
                shadow = np.exp(-0.5 * ((ex * 0.68) ** 2 + (ey * 0.60) ** 2))
                liner  = np.clip((1.22 - d_eye) / 0.18, 0.0, 1.0)
                iris   = np.clip((0.76 - d_eye) / 0.18, 0.0, 1.0)
                eye_liner = np.maximum(eye_liner, np.clip(liner * 0.90 + shadow * 0.50, 0.0, 1.0))
                eye_glow  = np.maximum(eye_glow, iris)

            brow_m = np.zeros_like(lu)
            for sx in (-1.0, +1.0):
                bx = (dx - sx * 0.165) / 0.105
                by = (lv - 0.628 + 0.022 * (bx ** 2) - 0.015 * sx * bx) / 0.012
                brow_m = np.maximum(brow_m, np.clip((1.0 - np.sqrt(bx * bx * 0.8 + by * by)) / 0.25, 0.0, 1.0))

            lx = dx / 0.120
            ly = (lv - 0.370 - 0.022 * (lx * lx)) / 0.028
            lip_m = np.clip((1.0 - np.sqrt(lx * lx + ly * ly)) / 0.22, 0.0, 1.0) * (1.0 - hair_all)

            col = _mix(col, OBSIDIAN[None, None, :] * 1.3, np.clip(eye_liner + 0.72 * brow_m, 0.0, 1.0))
            col = _mix(col, GOLD_EYE[None, None, :], eye_glow)
            col = _mix(col, PLUM_LIP[None, None, :], lip_m)

            ao = np.clip(0.92 - 0.20 * eye_liner, 0.70, 1.0)
            rough = np.clip(0.48 * (1.0 - lip_m) + 0.20 * lip_m - 0.30 * eye_glow, 0.12, 0.72)
            em = GOLD_EYE[None, None, :] * (1.35 * eye_glow[:, :, None])

        elif role == "collar_neck":
            collar_m = np.clip((0.70 - lu) / 0.08, 0.0, 1.0)
            vein = np.clip(1.0 - np.abs(np.sin(lv * math.pi * 10.0 + 1.2 * n_med)) * 3.8, 0.0, 1.0)
            col = _mix(sage, moss * (0.85 + 0.30 * vein[:, :, None]), collar_m)
            rough = 0.50 * (1.0 - collar_m) + 0.66 * collar_m

        elif role == "corset_torso":
            dx_f = np.abs(lu - 0.50)
            sweet_line = 0.705 - 0.095 * np.exp(-((dx_f / 0.105) ** 2)) + 0.035 * np.exp(-(((dx_f - 0.11) / 0.05) ** 2))
            skin_m = np.clip((lv - sweet_line) / 0.024, 0.0, 1.0) * np.clip((0.26 - dx_f) / 0.035, 0.0, 1.0)

            leaf_rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * (dx_f * 14.0 + lv * 3.5 + 0.4 * n_med))
            corset_col = _mix(MOSS_DEEP[None, None, :], MOSS_HI[None, None, :], 0.20 + 0.45 * leaf_rib + 0.25 * n_med)
            col = _mix(corset_col, sage, skin_m)

            in_lace = np.clip((0.045 - dx_f) / 0.008, 0.0, 1.0) * np.clip((lv - 0.16) / 0.03, 0.0, 1.0) * np.clip((0.63 - lv) / 0.03, 0.0, 1.0)
            seam_dark = np.clip((0.014 - dx_f) / 0.006, 0.0, 1.0) * in_lace
            x_lace = np.clip(1.0 - np.abs(np.sin(lv * 34.0 + dx_f * 36.0)) * 3.6, 0.0, 1.0)
            x_lace2 = np.clip(1.0 - np.abs(np.sin(lv * 34.0 - dx_f * 36.0)) * 3.6, 0.0, 1.0)
            lace_m = np.maximum(x_lace, x_lace2) * in_lace
            col = _mix(col, MOSS_DEEP[None, None, :] * 0.5, 0.70 * seam_dark)
            col = _mix(col, BRONZE_LACE[None, None, :], 0.92 * lace_m)

            chain_y = 0.825 - 0.065 * np.cos(np.clip(dx_f / 0.22, 0.0, 1.0) * math.pi * 0.5)
            chain_m = np.clip((0.012 - np.abs(lv - chain_y)) / 0.005, 0.0, 1.0) * np.clip((0.20 - dx_f) / 0.02, 0.0, 1.0)
            drops = np.zeros_like(lu)
            for d_off in (-0.11, -0.055, 0.0, 0.055, 0.11):
                dy_d = chain_y - 0.034
                dd = np.sqrt(((lu - 0.50 - d_off) / 0.015) ** 2 + ((lv - dy_d) / 0.026) ** 2)
                drops = np.maximum(drops, np.clip((1.0 - dd) / 0.25, 0.0, 1.0))
            jewel_m = np.clip(np.maximum(chain_m, drops), 0.0, 1.0)
            col = _mix(col, PEARL_JEWEL[None, None, :], jewel_m)

            rough = np.clip(0.60 * (1.0 - skin_m) + 0.46 * skin_m - 0.35 * jewel_m, 0.16, 0.74)
            metal = 0.04 + 0.55 * lace_m + 0.45 * jewel_m
            hgt = 0.50 + 0.18 * leaf_rib * (1.0 - skin_m) + 0.24 * lace_m + 0.26 * drops
            em = PEARL_JEWEL[None, None, :] * (0.14 * drops[:, :, None])

        elif role == "hood_petal":
            # === VELVETY DEEP WINE-CRIMSON THROAT -> RICH MAGENTA -> BLUSH-IVORY RUFFLED TIPS! ===
            veins = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 14.0 + 0.35 * n_med))
            t_mid = np.clip((lu - 0.10) / 0.44, 0.0, 1.0)
            t_tip = np.clip((lu - 0.58) / 0.34, 0.0, 1.0)
            p_col = _mix(CRIMSON_DEEP[None, None, :], MAGENTA_MID[None, None, :], t_mid)
            p_col = _mix(p_col, ROSE_LIGHT[None, None, :], np.clip((lu - 0.48) / 0.28, 0.0, 1.0))
            p_col = _mix(p_col, BLUSH_IVORY[None, None, :], t_tip ** 1.35)
            p_col = p_col * (0.82 + 0.24 * veins[:, :, None])
            col = p_col
            ao = np.clip(0.62 + 0.36 * lu, 0.56, 0.98)
            rough = np.clip(0.60 - 0.12 * t_tip, 0.42, 0.70)
            hgt = 0.50 + 0.18 * veins

        elif role == "moss_calyx":
            col = moss
            rough = np.full_like(lu, 0.70)

        elif role == "bud_maw":
            in_gullet = np.clip((lv - 0.58) / 0.06, 0.0, 1.0)
            tooth_wave = 1.0 - 2.0 * np.abs(((lu - 0.02) / 0.96 * 10.0) % 1.0 - 0.5)
            tooth_tip_v = 0.60 + 0.19 * (tooth_wave ** 0.85)
            teeth_m = (
                np.clip((lv - 0.57) / 0.025, 0.0, 1.0)
                * np.clip((tooth_tip_v - lv) / 0.022, 0.0, 1.0)
            )
            sepal_m = np.clip((0.18 - lv) / 0.06, 0.0, 1.0)
            petal_ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 10.0 + 0.25 * n_med))
            lip_blush = np.clip((lv - 0.44) / 0.12, 0.0, 1.0) * (1.0 - in_gullet)
            bud_ext = _mix(CRIMSON_DEEP[None, None, :], MAGENTA_MID[None, None, :], 0.32 + 0.58 * petal_ribs)
            bud_ext = _mix(bud_ext, ROSE_LIGHT[None, None, :], 0.65 * lip_blush)
            bud_ext = _mix(bud_ext, moss, sepal_m)

            gullet_c = _mix(GULLET_DARK[None, None, :], CRIMSON_DEEP[None, None, :], 0.30 * n_med)
            col = _mix(bud_ext, gullet_c, in_gullet)
            col = _mix(col, TOOTH_IVORY[None, None, :], teeth_m)

            ao = np.clip(0.88 - 0.44 * in_gullet * (1.0 - teeth_m), 0.40, 0.96)
            rough = 0.54 * (1.0 - in_gullet) + 0.24 * in_gullet
            hgt = 0.50 + 0.16 * petal_ribs * (1.0 - in_gullet) + 0.28 * teeth_m
            em = TOOTH_IVORY[None, None, :] * (0.14 * teeth_m[:, :, None])

        elif role in ("gown_bell", "gown_petal"):
            # === MOODY VEINED ANTIQUE BLUSH-PARCHMENT PETAL BALLGOWN WITH BOLD ROSE-PLUM VEINS! ===
            t_tip = np.clip((0.48 - lv) / 0.38, 0.0, 1.0) if role == "gown_bell" else np.clip((lu - 0.46) / 0.44, 0.0, 1.0)
            t_waist = np.clip((lv - 0.78) / 0.16, 0.0, 1.0) if role == "gown_bell" else np.clip((0.16 - lu) / 0.14, 0.0, 1.0)

            v_coord = lu * 20.0 if role == "gown_bell" else lv * 10.0
            l_coord = lv * 10.0 if role == "gown_bell" else lu * 9.0
            vein1 = np.clip(1.0 - np.abs(np.sin(v_coord * math.pi + 1.5 * n_big)) * 4.0, 0.0, 1.0)
            vein2 = np.clip(1.0 - np.abs(np.sin((v_coord * 0.75 + l_coord * 0.85) * math.pi + 1.3 * n_med)) * 4.8, 0.0, 1.0)
            veins = np.maximum(vein1, 0.70 * vein2)

            base_silk = _mix(PEARL_SILK[None, None, :], BLUSH_IVORY[None, None, :], 0.28 + 0.52 * n_med)
            pink_hem  = _mix(ROSE_LIGHT[None, None, :], MAGENTA_MID[None, None, :], 0.52 * (t_tip ** 1.3))
            col = _mix(base_silk, pink_hem, t_tip ** 1.15)
            # Bold antique rose-plum organic leaf-vein filigree (matching dame_thornveil.jpg's smoky veined skirt!)
            col = _mix(col, VEIN_PLUM[None, None, :], 0.56 * veins)
            col = _mix(col, moss, 0.82 * t_waist)

            ao = np.clip(0.80 + 0.16 * (1.0 - t_waist) - 0.16 * veins, 0.56, 0.96)
            rough = np.clip(0.58 - 0.10 * (1.0 - veins), 0.42, 0.70)
            hgt = 0.50 + 0.20 * veins

        elif role == "root_leg":
            bark_ribs = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 6.0 + lu * 2.5 + 0.65 * n_med))
            wood_col = _mix(MOSS_DEEP[None, None, :], MOSS_HI[None, None, :], 0.22 + 0.58 * bark_ribs)
            tip_bark = np.clip((lu - 0.48) / 0.38, 0.0, 1.0)
            col = _mix(wood_col, _mix(BARK_DARK[None, None, :], BARK_MID[None, None, :], bark_ribs), tip_bark)
            ao = np.clip(0.68 + 0.26 * bark_ribs, 0.54, 0.94)
            rough = np.clip(0.78 + 0.14 * tip_bark, 0.68, 0.94)
            hgt = 0.50 + 0.26 * bark_ribs

        elif role == "thorny_vine":
            # === SINUOUS DARK-OLIVE WOODY THORNY HEART-LOOP VINES ===
            twist = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 4.0 + lu * 8.0 + 0.4 * n_med))
            col = _mix(MOSS_DEEP[None, None, :], MOSS_HI[None, None, :], 0.22 + 0.55 * twist)
            rough = np.full_like(lu, 0.66)
            hgt = 0.50 + 0.20 * twist

        elif role == "dark_thorn":
            col = _mix(MOSS_DEEP[None, None, :], OBSIDIAN[None, None, :], np.clip((lv - 0.30) / 0.45, 0.0, 1.0))
            rough = np.full_like(lu, 0.34)

        elif role == "vine_arm":
            # Pale sage-green slender arms wrapped in dark-moss spiral climbing vines!
            wrap = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lu * 3.5 + lv * 1.0 + 0.2 * n_med))) * 2.4, 0.0, 1.0)
            wrap *= np.clip((0.76 - lu) / 0.22, 0.0, 1.0)  # dense on upper arm, clean sage wrist!
            col = _mix(sage, moss, 0.88 * wrap)
            rough = 0.48 * (1.0 - wrap) + 0.66 * wrap
            hgt = 0.50 + 0.18 * wrap

        elif role == "sage_hand":
            col = sage
            rough = np.full_like(lu, 0.46)

        elif role == "claw_finger":
            # Pale sage botanical fingers terminating in razor-sharp glossy obsidian-black claws!
            claw_m = np.clip((lu - 0.62) / 0.08, 0.0, 1.0)
            col = _mix(sage, OBSIDIAN[None, None, :], claw_m)
            rough = 0.46 * (1.0 - claw_m) + 0.22 * claw_m
            metal = 0.02 + 0.18 * claw_m

        alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.40, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.12, 0.94)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 0.70)
        nrm[y0:y1, x0:x1] = _height_to_normal(hgt, strength=2.2)
        emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_DameThornveil)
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
    nrm_node.inputs["Strength"].default_value = 0.82
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25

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

    world = bpy.data.worlds.new("DameThornveil_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.45, 1.0)
    bg_env.inputs["Strength"].default_value = 0.68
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
    add_area_light("Key_FL",  (-1.60, -2.25, 2.05), t, 155.0, 1.6, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.85, -2.00, 1.45), t, 118.0, 1.8, (0.98, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t,  98.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.19, 0.17, 0.21), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="dame_thornveil_proof_"))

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

    # Matched 3/4 matching dame_thornveil.jpg (slight front-right 3/4 showcasing hood, heart vines, biting buds & 8 roots!)
    im_3q = render_view("matched_3q", (0.48, -1.82, 0.64), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y) straight-on theatrical runway embrace view!
    im_front = render_view("front", (0.0, -1.90, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Back/Side 3/4 showcasing crimson flower hood back calyx, heart vines, draped petal gown & 8 roots!
    im_back_3q = render_view("side_back", (-1.18, 1.48, 0.66), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original attic.glb 8,573t | RIGHT: New Dame Thornveil)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "dame_thornveil":
            orig_obj = o
            orig_obj.name = "orig_dame_thornveil"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.56
    HERO_SCALE = SHELF_MAX_M  # Exact 0.772m Jewel Runway shelf placement scale!
    X_SEP = 0.50
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.85, 0.06), color_rgb=(0.21, 0.19, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.2, 0.85, 0.06), color_rgb=(0.14, 0.12, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.2, 0.05, 1.50), color_rgb=(0.17, 0.15, 0.19), roughness=0.88)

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
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(38, 16, 30), outline=(212, 92, 148))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 248), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (dame_thornveil.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Runway)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 16, 22))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(54, 18, 38))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 96, 152), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 1)
    draw.text(
        (16, 10),
        f"Dame Thornveil (dame_thornveil, Gallery #666, Runway) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · -{red_pct}% vs {ORIG_RAW_TRIS:,}t · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 246, 248), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(232, 212, 224), font=f_sub,
    )

    row_meta = [
        ("COLOR", (134, 34, 82), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 248, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 22, 36))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 246), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(186, 86, 134), width=1)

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

    print(f"[1/6] Building {MODEL_ID} low-poly gothic-botanical couture mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_dame_thornveil_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x 1024x1024 PBR textures ({UV_DILATION_PX}px UV gutter dilation)...")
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
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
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
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 666,
        "home": "runway",
        "collection": "Dress Circle",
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
        "uv_gutter_dilation_px": UV_DILATION_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": SHELF_MAX_M,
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
            "new_triangles": tri_count,
            "reduction_vs_raw_pct": red_raw,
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
