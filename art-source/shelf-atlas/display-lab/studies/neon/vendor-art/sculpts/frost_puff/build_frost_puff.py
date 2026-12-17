#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Isolde Coldfire (frost_puff, Gallery Source #77, Frost / Frostbound)
"Mittens dangle beside an ice flame and a quilted white coat"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for frost_puff:
  - Target budget: ~2,200-3,600 tris (vs 5,475 raw tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_FrostPuff), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "frost_puff"
  - Extras: {"model": "frost_puff", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching frost_puff.jpg & collectibles.glb footprint (~0.66 x 0.36 x 1.00):
      1. Luminous frost-blue face with rosy violet blush cheeks, starry ice eyes, pursed 'ooh' lips,
         and surging sapphire-to-white crystalline flame hair crown
      2. Raised left palm (-X) holding a blazing sinuous crystalline blue ice flame (1 connected assembly!)
      3. Playful right arm (+X) with frosty index finger touching cheek/chin
      4. Pearlescent diamond-quilted white puffer capelet with plush white fur collar & 3 copper toggles
      5. Two plump cream cable-knit mittens dangling on wrist cords from both sides
      6. Curvy lavender braided cable-knit leggings in a crossed-ankle stance
      7. Chunky glossy white platform snow boots grounded flat on Z=0 with icy crystal tread spikes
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frost_puff"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/frost_puff.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "frost_puff"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_FrostPuff"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 5475
ORIG_DIMS = [0.658944, 0.357360, 1.0]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0035) -> list[AtlasRect]:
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
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, flat_bottom_z: float | None = None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))
            if flat_bottom_z is not None and q.z < flat_bottom_z:
                q.z = flat_bottom_z
            return q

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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), wave_amp: float = 0.0, wave_freq: int = 0,
                  scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            w_mod = 1.0 + wave_amp * math.sin(wave_freq * th) if wave_freq > 0 else 1.0
            mr = minor_r * w_mod
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + mr * cp
                p = Vector((rr * ct * sx, rr * st * sy, mr * sp * sz))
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
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0),
                 smooth: bool = True, pointed_end: bool = False):
        """
        Parallel-transport tube with rounded dome caps (or crisp crystal flame tip if pointed_end=True!).
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts
        sa, sb = scale_ab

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

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.72))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.36) + (n_s * math.cos(th) * sa + b_s * math.sin(th) * sb) * (r_s * 0.74))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            _, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) * sa + bi * math.sin(th) * sb) * ri)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if not pointed_end:
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                mid_e.append(len(verts))
                verts.append(pts[-1] + t_e * (r_e * 0.40) + (n_e * math.cos(th) * sa + b_e * math.sin(th) * sb) * (r_e * 0.72))
            rings_idx.append(mid_e)
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 0.80))
        else:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 2.4))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_capelet(self, name: str, role: str, center_xy: tuple[float, float],
                    z_levels: list[float], rx_levels: list[float], ry_levels: list[float],
                    segs: int, rect: AtlasRect):
        """
        Watertight puffy flared winter capelet shell (closed top & curved bottom puff hem!)
        Seam on +Y (back) so u=0.5 faces dead front (-Y) for crisp center split + diamond quilting!
        """
        cx, cy = center_xy
        n_lev = len(z_levels)
        verts = []
        rings = []

        # Top cap center + rings + bottom center
        top_c = len(verts); verts.append(Vector((cx, cy, z_levels[0] + 0.012)))
        for li in range(n_lev):
            z = z_levels[li]
            rx, ry = rx_levels[li], ry_levels[li]
            row = []
            for s in range(segs):
                # s=0 -> +Y back, s=segs/2 -> -Y front
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                # Gentle front-hem scallop dip & slight sleeve flare on sides
                front_fac = max(0.0, -math.sin(th))
                dip = -0.024 * front_fac if li == n_lev - 1 else (-0.010 * front_fac if li == n_lev - 2 else 0.0)
                p = Vector((cx + math.cos(th) * rx, cy + math.sin(th) * ry, z + dip))
                row.append(len(verts))
                verts.append(p)
            rings.append(row)
        bot_c = len(verts); verts.append(Vector((cx, cy, z_levels[-1] + 0.035)))

        # Disjoint UV layout:
        # Outer quilted capelet surface -> u in [0.02..0.98], v in [0.28..0.98] (v=0.98 top -> v=0.28 hem!)
        # Top cap disc -> (0.25, 0.13), r=0.11; Bottom inner closure -> (0.75, 0.13), r=0.11
        tris, uvs, sm = [], [], []
        for li in range(n_lev - 1):
            va = 0.98 - 0.70 * (li / (n_lev - 1))
            vb = 0.98 - 0.70 * ((li + 1) / (n_lev - 1))
            ra, rb = rings[li], rings[li + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb))); sm.append(True)
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va))); sm.append(True)

        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            tris.append((top_c, rings[0][s], rings[0][sn]))
            uvs.append(((0.25, 0.13), (0.25 + 0.11 * math.cos(th0), 0.13 + 0.11 * math.sin(th0)), (0.25 + 0.11 * math.cos(th1), 0.13 + 0.11 * math.sin(th1))))
            sm.append(False)

            tris.append((bot_c, rings[-1][sn], rings[-1][s]))
            uvs.append(((0.75, 0.13), (0.75 + 0.11 * math.cos(th1), 0.13 + 0.11 * math.sin(th1)), (0.75 + 0.11 * math.cos(th0), 0.13 + 0.11 * math.sin(th0))))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_crystal_spike(self, name: str, role: str, base_ctr: Vector, tip: Vector,
                          radius: float, segs: int, rect: AtlasRect):
        """Flat-shaded faceted icy crystal crampon spike under platform snow boots."""
        axis = (tip - base_ctr).normalized()
        ref = Vector((1.0, 0.0, 0.0)) if abs(axis.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        t1 = (ref - axis * ref.dot(axis)).normalized()
        t2 = axis.cross(t1).normalized()

        verts = [tip, base_ctr - axis * 0.004]
        ring = []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            ring.append(len(verts))
            verts.append(base_ctr + (t1 * math.cos(th) + t2 * math.sin(th)) * radius)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            # Outer cone in left disc (0.35, 0.50), r=0.30; base cap in right disc (0.82, 0.50), r=0.14
            tris.append((0, ring[s], ring[sn]))
            uvs.append(((0.35, 0.50), (0.35 + 0.30 * math.cos(th0), 0.50 + 0.30 * math.sin(th0)), (0.35 + 0.30 * math.cos(th1), 0.50 + 0.30 * math.sin(th1))))
            tris.append((1, ring[sn], ring[s]))
            uvs.append(((0.82, 0.50), (0.82 + 0.14 * math.cos(th1), 0.50 + 0.14 * math.sin(th1)), (0.82 + 0.14 * math.cos(th0), 0.50 + 0.14 * math.sin(th0))))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Isolde Coldfire (frost_puff) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_frost_puff_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # UV ATLAS LAYOUT (1024x1024, strictly disjoint rects)
    #   Zone A [0.00..0.48, 0.56..0.99]: Hero Quilted White Capelet (large!) + Fur Collar + Face Head
    #   Zone B [0.50..0.99, 0.56..0.99]: Curvy Lavender Cable-Knit Leggings (pelvis + 2 legs) + 2 White Boots
    #   Zone C [0.00..0.48, 0.25..0.55]: Flaming Ice-Crystal Hair (8 locks) + Hero Blue Ice Flame (5 tongues)
    #   Zone D [0.50..0.99, 0.25..0.55]: Frost-Blue Arms/Hands + 2 Dangling Cream Knit Mittens + Cords
    #   Zone E [0.00..0.99, 0.01..0.24]: Eyes, Pouty Lips, 3 Copper Toggle Clasps, 10 Ice Boot Tread Spikes
    # -----------------------------------------------------------------------
    r_cape   = reg(AtlasRect("capelet",    "cape",      0.008, 0.745, 0.484, 0.992))
    r_head   = reg(AtlasRect("head",       "skin_face", 0.008, 0.565, 0.255, 0.735))
    r_fur    = reg(AtlasRect("fur_collar", "fur",       0.265, 0.565, 0.484, 0.735))

    r_pelvis = reg(AtlasRect("pelvis",     "knit_lav",  0.504, 0.785, 0.740, 0.992))
    r_leg_l  = reg(AtlasRect("leg_l",      "knit_lav",  0.750, 0.785, 0.992, 0.992))
    r_leg_r  = reg(AtlasRect("leg_r",      "knit_lav",  0.504, 0.565, 0.740, 0.775))
    boot_rects = build_grid_rects("boot", "boot_white", 6, cols=3, rows=2,
                                  u0=0.748, v0=0.565, u1=0.994, v1=0.775, pad=0.0035)
    for r in boot_rects:
        atlas.append(r)

    # 8 flaming ice-hair locks + 5 hero ice-flame spires = 13 icy crystal rects (5x3 grid)
    ice_rects = build_grid_rects("ice_cry", "ice_hair", 13, cols=5, rows=3,
                                 u0=0.008, v0=0.255, u1=0.486, v1=0.555, pad=0.0035)
    for r in ice_rects:
        atlas.append(r)

    # Arms, hands, mittens & cords = 16 rects (4x4 grid)
    limb_rects = build_grid_rects("limb", "skin_arm", 16, cols=4, rows=4,
                                  u0=0.504, v0=0.255, u1=0.992, v1=0.555, pad=0.003)
    for r in limb_rects:
        atlas.append(r)

    # Bottom detail strip: 2 eyes, lips, 3 copper toggles, 10 ice boot tread spikes
    r_eye_l = reg(AtlasRect("eye_l", "eye", 0.008, 0.130, 0.130, 0.242))
    r_eye_r = reg(AtlasRect("eye_r", "eye", 0.008, 0.012, 0.130, 0.122))
    r_lips  = reg(AtlasRect("lips",  "lips", 0.140, 0.012, 0.220, 0.242))
    tog_rects = build_grid_rects("toggle", "copper", 3, cols=1, rows=3,
                                 u0=0.230, v0=0.012, u1=0.350, v1=0.242, pad=0.004)
    for r in tog_rects:
        atlas.append(r)
    spike_rects = build_grid_rects("spike", "ice_spike", 10, cols=5, rows=2,
                                   u0=0.362, v0=0.012, u1=0.992, v1=0.242, pad=0.004)
    for r in spike_rects:
        atlas.append(r)

    # =======================================================================
    # 1. FROST-BLUE HEAD, BIG STARRY ICE EYES, POUTY LIPS & SWEEPING ICE-FLAME HAIR
    # =======================================================================
    head_ctr = Vector((0.022, -0.012, 0.818))
    head_r = 0.102
    mb.add_sphere("head", "skin_face", head_ctr, head_r, segs=16, rings=10, rect=r_head,
                  scale_xyz=(1.05, 0.96, 0.94), rot_euler=(math.radians(4), math.radians(-8), math.radians(-10)),
                  smooth=True)

    R_head = Euler((math.radians(4), math.radians(-8), math.radians(-10)), "XYZ").to_matrix()
    def head_pt(lx, ly, lz):
        return head_ctr + (R_head @ Vector((lx, ly, lz)))

    # Larger, sweeter, wider-set glossy pale-ice starry eyes!
    mb.add_sphere("eye_left", "eye", head_pt(-0.044, -0.082, 0.012), 0.031, segs=8, rings=5,
                  rect=r_eye_l, scale_xyz=(1.15, 0.62, 0.92), rot_euler=(0.0, 0.0, math.radians(-20)), smooth=True)
    mb.add_sphere("eye_right", "eye", head_pt(0.044, -0.082, 0.014), 0.031, segs=8, rings=5,
                  rect=r_eye_r, scale_xyz=(1.15, 0.62, 0.92), rot_euler=(0.0, 0.0, math.radians(16)), smooth=True)
    # Cute tiny pursed 'ooh' sapphire lips!
    mb.add_sphere("lips", "lips", head_pt(0.002, -0.094, -0.028), 0.015, segs=8, rings=4,
                  rect=r_lips, scale_xyz=(1.12, 0.72, 0.86), smooth=True)

    # 8 Lush sweeping, curved crystalline ice-flame hair ribbons framing forehead & sweeping up-left!
    hair_curves = [
        # Sweeping center-front flame crest curling up-left
        ([head_pt(-0.01, -0.04, 0.070), head_pt(-0.04, -0.03, 0.128), head_pt(-0.07, 0.00, 0.178)], [0.042, 0.028, 0.009]),
        # Hero left-crown flame wave sweeping gracefully left
        ([head_pt(-0.06, -0.02, 0.056), head_pt(-0.11, -0.01, 0.112), head_pt(-0.15, 0.01, 0.165)], [0.042, 0.028, 0.009]),
        # Right-crown leaping flame lock curving left at tip
        ([head_pt( 0.04, -0.03, 0.066), head_pt( 0.06, -0.01, 0.125), head_pt( 0.02, 0.01, 0.178)], [0.040, 0.026, 0.009]),
        # Left cheek-framing sweeping temple flame
        ([head_pt(-0.082, -0.01, 0.016), head_pt(-0.138, 0.00, 0.056), head_pt(-0.168, 0.02, 0.112)], [0.038, 0.025, 0.008]),
        # Right cheek-framing sweeping temple flame
        ([head_pt( 0.082, -0.01, 0.024), head_pt( 0.122, 0.01, 0.072), head_pt( 0.112, 0.02, 0.132)], [0.036, 0.024, 0.008]),
        # Lush upper-back sweeping ice flame mane
        ([head_pt(-0.02,  0.05, 0.055), head_pt(-0.05,  0.09, 0.116), head_pt(-0.08, 0.10, 0.168)], [0.044, 0.028, 0.010]),
        ([head_pt( 0.05,  0.05, 0.048), head_pt( 0.07,  0.09, 0.104), head_pt( 0.05, 0.10, 0.156)], [0.042, 0.026, 0.009]),
        ([head_pt(-0.07,  0.04, 0.012), head_pt(-0.11,  0.08, 0.056), head_pt(-0.13, 0.09, 0.108)], [0.038, 0.024, 0.008]),
    ]
    for hi, (h_pts, h_rads) in enumerate(hair_curves):
        ice_rects[hi].role = "ice_hair"
        mb.add_tube(f"hair_lock_{hi}", "ice_hair", h_pts, h_rads, segs=5,
                    rect=ice_rects[hi], scale_ab=(1.32, 0.72), smooth=False, pointed_end=True)

    # =======================================================================
    # 2. FLARED A-LINE QUILTED WHITE CAPELET, LUSH FUR COLLAR & 3 COPPER TOGGLES
    # =======================================================================
    mb.add_tube("neck", "skin_arm",
                [Vector((0.015, 0.000, 0.680)), head_ctr + Vector((0.0, 0.0, -0.068))],
                [0.052, 0.044], segs=8, rect=limb_rects[0], smooth=True)

    # Lush thick fluffy white faux-fur collar framing her frosty chin & shoulders!
    mb.add_torus("fur_collar", "fur", Vector((0.012, -0.005, 0.732)),
                 major_r=0.102, minor_r=0.048, segs_u=14, segs_v=6, rect=r_fur,
                 rot_euler=(math.radians(8), math.radians(-5), 0.0),
                 wave_amp=0.15, wave_freq=7, scale_xyz=(1.18, 0.96, 1.05), smooth=True)

    # Flared graceful A-line bell capelet (widest at the draped hem, matching frost_puff.jpg!)
    mb.add_capelet(
        "capelet", "cape",
        center_xy=(0.005, 0.002),
        z_levels=[0.725, 0.675, 0.615, 0.555, 0.525],
        rx_levels=[0.118, 0.178, 0.222, 0.244, 0.232],
        ry_levels=[0.098, 0.132, 0.156, 0.168, 0.156],
        segs=16, rect=r_cape,
    )

    # 3 Warm burnished rose-copper toggle clasps seated proudly along the front split!
    for ti, (tz, ty) in enumerate([(0.662, -0.138), (0.612, -0.158), (0.562, -0.170)]):
        mb.add_tube(
            f"toggle_{ti}", "copper",
            [Vector((-0.022, ty, tz)), Vector((0.018, ty - 0.005, tz)), Vector((0.058, ty + 0.002, tz))],
            [0.011, 0.012, 0.011], segs=6, rect=tog_rects[ti], smooth=True,
        )

    # =======================================================================
    # 3. FROST-BLUE ARMS, HERO BLUE ICE FLAME (-X), CHEEK-TOUCH HAND (+X) & 2 MITTENS
    # =======================================================================
    # Viewer's LEFT arm (-X): split cleanly into upper + forearm for guaranteed 0 kinks!
    sh_l   = Vector((-0.125, -0.005, 0.660))
    elb_l  = Vector((-0.215, -0.010, 0.608))
    palm_l = Vector((-0.285, -0.026, 0.695))
    mb.add_tube("arm_up_l", "skin_arm", [sh_l, elb_l], [0.044, 0.040], segs=8, rect=limb_rects[1], smooth=True)
    mb.add_tube("arm_fore_l", "skin_arm", [elb_l, Vector((-0.252, -0.018, 0.648)), palm_l],
                [0.040, 0.035, 0.028], segs=8, rect=limb_rects[12], smooth=True)
    mb.add_sphere("hand_l", "skin_arm", palm_l + Vector((-0.015, -0.004, 0.006)), 0.038, segs=8, rings=4,
                  rect=limb_rects[2], scale_xyz=(1.34, 1.05, 0.50), rot_euler=(0.0, math.radians(14), 0.0), smooth=True)

    # HERO CRYSTALLINE BLUE ICE FLAME (5 sinuous faceted sapphire-to-white flame tongues on upturned left palm!)
    fl_base = palm_l + Vector((-0.012, -0.005, 0.020))
    flame_spires = [
        # Tallest hero sinuous central flame spire reaching up to Z ~ 0.99!
        ([fl_base, fl_base + Vector((0.014, -0.005, 0.082)), fl_base + Vector((-0.016, 0.002, 0.168)),
          fl_base + Vector((0.020, -0.002, 0.248))], [0.038, 0.032, 0.022, 0.008]),
        # Left curling crystal flame wing
        ([fl_base + Vector((-0.010, 0.0, 0.008)), fl_base + Vector((-0.052, -0.008, 0.072)),
          fl_base + Vector((-0.046, 0.002, 0.152))], [0.030, 0.022, 0.008]),
        # Right curling crystal flame wing
        ([fl_base + Vector((0.012, 0.0, 0.008)), fl_base + Vector((0.050, -0.010, 0.068)),
          fl_base + Vector((0.054, 0.000, 0.138))], [0.028, 0.020, 0.007]),
        # Front licking crystal flame crest
        ([fl_base + Vector((0.000, -0.012, 0.008)), fl_base + Vector((-0.020, -0.030, 0.068)),
          fl_base + Vector((-0.006, -0.022, 0.128))], [0.025, 0.018, 0.007]),
        # Back crystal flame crest
        ([fl_base + Vector((0.004,  0.012, 0.008)), fl_base + Vector((0.024,  0.028, 0.078)),
          fl_base + Vector((0.014,  0.020, 0.148))], [0.026, 0.018, 0.007]),
    ]
    for fi, (f_pts, f_rads) in enumerate(flame_spires):
        r_fl = ice_rects[8 + fi]
        r_fl.role = "ice_flame"
        mb.add_tube(f"ice_flame_{fi}", "ice_flame", f_pts, f_rads, segs=5,
                    rect=r_fl, scale_ab=(1.18, 0.78), smooth=False, pointed_end=True)

    # Viewer's RIGHT arm (+X): split cleanly into arm_up_r + arm_fore_r -> ZERO hairpin self-intersections!
    sh_r   = Vector((0.140, -0.005, 0.668))
    elb_r  = Vector((0.232, -0.016, 0.618))
    hand_r = Vector((0.128, -0.095, 0.735))
    mb.add_tube("arm_up_r", "skin_arm", [sh_r, elb_r], [0.044, 0.040], segs=8, rect=limb_rects[3], smooth=True)
    mb.add_tube("arm_fore_r", "skin_arm", [elb_r, Vector((0.195, -0.062, 0.680)), hand_r],
                [0.039, 0.034, 0.026], segs=8, rect=limb_rects[13], smooth=True)
    mb.add_sphere("hand_r", "skin_arm", hand_r, 0.030, segs=7, rings=4,
                  rect=limb_rects[4], scale_xyz=(1.10, 0.85, 0.95), smooth=True)
    mb.add_tube("finger_r", "skin_arm", [hand_r, Vector((0.068, -0.102, 0.778))],
                [0.013, 0.009], segs=5, rect=limb_rects[5], smooth=True)

    # TWO DANGLING CREAM KNIT MITTENS ON WRIST CORDS (100% connected -> ZERO floating!)
    cord_l_top = Vector((-0.246, -0.018, 0.648))
    mit_l_top  = Vector((-0.275, -0.012, 0.510))
    mit_l_bot  = Vector((-0.290, -0.010, 0.422))
    for k_i in (6, 7, 8, 9, 10, 11):
        limb_rects[k_i].role = "mitten"
    mb.add_tube("cord_l", "mitten", [cord_l_top, Vector((-0.262, -0.015, 0.580)), mit_l_top],
                [0.007, 0.006, 0.007], segs=5, rect=limb_rects[6], smooth=True)
    mb.add_tube("mitten_l", "mitten", [mit_l_top, mit_l_top.lerp(mit_l_bot, 0.45), mit_l_bot],
                [0.032, 0.036, 0.034], segs=8, rect=limb_rects[7], scale_ab=(1.15, 0.72), smooth=True)
    mb.add_sphere("mitten_l_thumb", "mitten", mit_l_top.lerp(mit_l_bot, 0.55) + Vector((0.034, -0.004, -0.006)),
                  0.018, segs=6, rings=3, rect=limb_rects[8], scale_xyz=(1.15, 0.78, 0.90), smooth=True)

    cord_r_top = Vector((0.232, -0.018, 0.618))
    mit_r_top  = Vector((0.258, -0.015, 0.488))
    mit_r_bot  = Vector((0.270, -0.012, 0.402))
    mb.add_tube("cord_r", "mitten", [cord_r_top, Vector((0.246, -0.016, 0.554)), mit_r_top],
                [0.007, 0.006, 0.007], segs=5, rect=limb_rects[9], smooth=True)
    mb.add_tube("mitten_r", "mitten", [mit_r_top, mit_r_top.lerp(mit_r_bot, 0.45), mit_r_bot],
                [0.032, 0.036, 0.034], segs=8, rect=limb_rects[10], scale_ab=(1.15, 0.72), smooth=True)
    mb.add_sphere("mitten_r_thumb", "mitten", mit_r_top.lerp(mit_r_bot, 0.55) + Vector((-0.034, -0.004, -0.006)),
                  0.018, segs=6, rings=3, rect=limb_rects[11], scale_xyz=(1.15, 0.78, 0.90), smooth=True)

    # =======================================================================
    # 4. VOLUPTUOUS CURVY LAVENDER CABLE-KNIT LEGGINGS & CROSSED-ANKLE STANCE
    # =======================================================================
    # Lush hourglass curvy hips emerging right below the flared capelet hem!
    mb.add_sphere("pelvis_knit", "knit_lav", Vector((-0.005, 0.012, 0.452)), 0.158, segs=12, rings=7,
                  rect=r_pelvis, scale_xyz=(1.26, 0.96, 0.90), smooth=True)

    # Viewer's-left leg (crosses gracefully behind-left to left boot!)
    mb.add_tube("leg_knit_l", "knit_lav",
                [Vector((0.062, 0.018, 0.448)), Vector((0.015, 0.022, 0.358)),
                 Vector((-0.042, 0.026, 0.275)), Vector((-0.088, 0.026, 0.190))],
                [0.114, 0.102, 0.068, 0.048], segs=10, rect=r_leg_l, smooth=True)

    # Viewer's-right leg (curvy front thigh sweeping across to front-right boot!)
    mb.add_tube("leg_knit_r", "knit_lav",
                [Vector((-0.068, -0.015, 0.448)), Vector((-0.038, -0.024, 0.358)),
                 Vector(( 0.016, -0.028, 0.272)), Vector(( 0.052, -0.030, 0.188))],
                [0.128, 0.112, 0.072, 0.050], segs=10, rect=r_leg_r, smooth=True)

    # =======================================================================
    # 5. CHUNKY GLOSSY WHITE PLATFORM SNOW BOOTS (GROUNDED Z=0) + ICE SPIKES
    # =======================================================================
    boots_spec = [
        ("boot_l", Vector((-0.088, 0.026, 0.212)), Vector((-0.102, 0.010, 0.036)), Vector((-0.34, -0.94, 0.0)).normalized(), 0, 0),
        ("boot_r", Vector(( 0.052, -0.030, 0.208)), Vector(( 0.078, -0.038, 0.036)), Vector(( 0.28, -0.96, 0.0)).normalized(), 3, 5),
    ]

    for bpref, ank_p, sole_c, tdir, roff, soff in boots_spec:
        mb.add_tube(f"{bpref}_shaft", "boot_white",
                    [ank_p, ank_p.lerp(sole_c, 0.55), Vector((sole_c.x, sole_c.y, 0.065))],
                    [0.064, 0.056, 0.054], segs=10, rect=boot_rects[roff], smooth=True)

        toe_c = Vector((sole_c.x, sole_c.y, 0.064)) + tdir * 0.042
        yaw = math.atan2(tdir.x, -tdir.y)
        mb.add_sphere(f"{bpref}_toe", "boot_white", toe_c, 0.056, segs=10, rings=5,
                      rect=boot_rects[roff + 1], scale_xyz=(1.02, 1.38, 0.78),
                      rot_euler=(0.0, 0.0, yaw), smooth=True)

        plat_c = Vector((sole_c.x, sole_c.y, 0.028)) + tdir * 0.028
        mb.add_sphere(f"{bpref}_sole", "boot_white", plat_c, 0.064, segs=10, rings=5,
                      rect=boot_rects[roff + 2], scale_xyz=(1.05, 1.48, 0.62),
                      rot_euler=(0.0, 0.0, yaw), smooth=False, flat_bottom_z=0.0)

        side_v = Vector((-tdir.y, tdir.x, 0.0))
        spike_offsets = [
            tdir * 0.090 + side_v * 0.000,
            tdir * 0.064 + side_v * 0.048,
            tdir * 0.064 - side_v * 0.048,
            tdir * 0.002 + side_v * 0.058,
            tdir * 0.002 - side_v * 0.058,
        ]
        for si_k, off_v in enumerate(spike_offsets):
            s_base = Vector((plat_c.x + off_v.x, plat_c.y + off_v.y, 0.026))
            s_tip  = Vector((plat_c.x + off_v.x * 1.08, plat_c.y + off_v.y * 1.08, 0.001))
            mb.add_crystal_spike(f"{bpref}_spike_{si_k}", "ice_spike", s_base, s_tip,
                                 radius=0.017, segs=4, rect=spike_rects[soff + si_k])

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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.85, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.94
    orm[:, :, 1] = 0.50
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "cape":
            # Pearlescent diamond-quilted white puffer capelet + plush white hem trim + front center split!
            # Outer capelet is lv in [0.28..0.98], u=0.5 is dead center front (-Y)!
            d1 = np.abs(np.sin(math.pi * (lu * 9.0 + lv * 5.0)))
            d2 = np.abs(np.sin(math.pi * (lu * 9.0 - lv * 5.0)))
            # Plump quilted diamond pillow dome height!
            pillow = np.clip(d1 * d2, 0.0, 1.0) ** 0.52
            stitch_groove = np.clip(1.0 - np.minimum(d1, d2) / 0.14, 0.0, 1.0)

            # Front center vertical split seam right at lu=0.50!
            split_seam = np.exp(-(((lu - 0.50) / 0.008) ** 2)) * (lv >= 0.28)
            # Soft plush trim border right along the bottom hem (lv in [0.28..0.35])!
            hem_trim = np.clip((0.35 - lv) / 0.05, 0.0, 1.0) * (lv >= 0.26)
            fur_n = _smooth_noise_2d(lu, lv, seed=210, freq_u=32.0, freq_v=14.0, octaves=3)

            h_cape = np.clip(pillow * (1.0 - 0.55 * stitch_groove) * (1.0 - 0.85 * split_seam), 0.0, 1.0)
            h_cape = h_cape * (1.0 - hem_trim) + fur_n * hem_trim

            c_seam = np.array([0.68, 0.71, 0.78], dtype=np.float32)
            c_pearl = np.array([0.96, 0.97, 0.99], dtype=np.float32)
            c_hem = np.array([0.84, 0.85, 0.89], dtype=np.float32)

            col = c_seam[None, None, :] * (1.0 - h_cape[:, :, None]) + c_pearl[None, None, :] * h_cape[:, :, None]
            col = col * (1.0 - 0.42 * split_seam[:, :, None])
            col = col * (1.0 - hem_trim[:, :, None]) + (c_hem[None, None, :] * (0.85 + 0.15 * fur_n[:, :, None])) * hem_trim[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_cape - 0.28 * split_seam, 0.45, 1.0)
            # Pearlescent satin puffer sheen (0.30) vs matte hem trim (0.84)!
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 + 0.14 * stitch_groove + 0.50 * hem_trim, 0.26, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.06 * (1.0 - hem_trim)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_cape, strength=4.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "fur":
            # Plush fluffy white faux-fur collar around Isolde's neck!
            f1 = _smooth_noise_2d(lu, lv, seed=310, freq_u=28.0, freq_v=10.0, octaves=4)
            f2 = _smooth_noise_2d(lu, lv, seed=311, freq_u=14.0, freq_v=24.0, octaves=3)
            h_f = np.clip(0.60 * f1 + 0.40 * f2, 0.0, 1.0)
            c_lo = np.array([0.74, 0.76, 0.82], dtype=np.float32)
            c_hi = np.array([0.98, 0.985, 1.00], dtype=np.float32)
            alb[y0:y1, x0:x1] = c_lo[None, None, :] * (1.0 - h_f[:, :, None]) + c_hi[None, None, :] * h_f[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_f, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_f, strength=4.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("skin_face", "skin_arm"):
            # Luminous frosty periwinkle-ice-blue skin with delicate sparkling frost flecks!
            frost_n = _smooth_noise_2d(lu, lv, seed=410 + idx * 17, freq_u=8.0, freq_v=8.0, octaves=3)
            spark = _smooth_noise_2d(lu, lv, seed=490 + idx * 13, freq_u=26.0, freq_v=26.0, octaves=2)
            flecks = np.clip((spark - 0.72) / 0.28, 0.0, 1.0) ** 2.0

            c_ice_lo = np.array([0.40, 0.60, 0.92], dtype=np.float32)
            c_ice_hi = np.array([0.68, 0.84, 0.99], dtype=np.float32)
            col = c_ice_lo[None, None, :] * (1.0 - frost_n[:, :, None]) + c_ice_hi[None, None, :] * frost_n[:, :, None]
            col = np.clip(col + flecks[:, :, None] * 0.26, 0.0, 1.0)

            if rect.role == "skin_face":
                # Front face centered at lu = 0.50, lv = 0.50!
                # Vivid rosy violet-magenta flushed cheeks matching frost_puff.jpg!
                ch_l = np.exp(-(((lu - 0.422) / 0.048) ** 2 + ((lv - 0.435) / 0.068) ** 2))
                ch_r = np.exp(-(((lu - 0.578) / 0.048) ** 2 + ((lv - 0.435) / 0.068) ** 2))
                blush = np.clip(ch_l + ch_r, 0.0, 1.0)
                c_blush = np.array([0.74, 0.24, 0.92], dtype=np.float32)
                col = col * (1.0 - 0.78 * blush[:, :, None]) + c_blush[None, None, :] * (0.78 * blush[:, :, None])

                # Delicate arched icy-white eyebrows above eyes
                br_l = np.exp(-(((lu - 0.425) / 0.040) ** 2 + ((lv - 0.642 + 0.016 * ((lu - 0.425) / 0.040) ** 2) / 0.015) ** 2))
                br_r = np.exp(-(((lu - 0.575) / 0.040) ** 2 + ((lv - 0.642 + 0.016 * ((lu - 0.575) / 0.040) ** 2) / 0.015) ** 2))
                brows = np.clip(br_l + br_r, 0.0, 1.0)
                col = col * (1.0 - 0.78 * brows[:, :, None]) + np.array([0.96, 0.99, 1.00]) * (0.78 * brows[:, :, None])

                # Crisp dark winged lash framing around eye sockets
                el_ring = np.exp(-(((lu - 0.425) / 0.044) ** 2 + ((lv - 0.565) / 0.040) ** 2))
                er_ring = np.exp(-(((lu - 0.575) / 0.044) ** 2 + ((lv - 0.565) / 0.040) ** 2))
                lash_shadow = np.clip((el_ring + er_ring - 0.30) / 0.70, 0.0, 1.0)
                col = col * (1.0 - 0.65 * lash_shadow[:, :, None]) + np.array([0.07, 0.10, 0.24]) * (0.65 * lash_shadow[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.10 * flecks, 0.18, 0.36)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(frost_n * 0.3 + flecks * 0.4, strength=0.9)
            emi[y0:y1, x0:x1] = np.clip(col * (0.12 + 0.18 * flecks[:, :, None]), 0.0, 0.35)

        elif rect.role == "eye":
            # Glossy pale-ice starry eyes with dark lash rim & crisp crystalline star pupil!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            r_iris = np.sqrt(sx * sx + sz * sz)
            c_sclera = np.array([0.94, 0.98, 1.00], dtype=np.float32)
            c_iris   = np.array([0.38, 0.68, 0.98], dtype=np.float32)
            c_rim    = np.array([0.08, 0.14, 0.32], dtype=np.float32)

            iris_m = np.clip((0.58 - r_iris) / 0.08, 0.0, 1.0) * (front > 0.3)
            iris_ring = np.exp(-(((r_iris - 0.56) / 0.065) ** 2)) * (front > 0.3)
            ang = np.arctan2(sz, sx)
            star_r = 0.26 + 0.09 * np.cos(5.0 * ang)
            star_pupil = np.clip((star_r - r_iris) / 0.05, 0.0, 1.0) * (front > 0.3)
            upper_lash = np.clip((sz - 0.38) / 0.14, 0.0, 1.0) * (front > 0.1)

            col = c_sclera[None, None, :] * (1.0 - iris_m[:, :, None]) + c_iris[None, None, :] * iris_m[:, :, None]
            col = col * (1.0 - 0.72 * iris_ring[:, :, None]) + c_rim[None, None, :] * (0.72 * iris_ring[:, :, None])
            col = col * (1.0 - 0.88 * star_pupil[:, :, None]) + np.array([0.92, 0.98, 1.00]) * (0.88 * star_pupil[:, :, None])
            col = col * (1.0 - 0.90 * upper_lash[:, :, None]) + np.array([0.05, 0.07, 0.18]) * (0.90 * upper_lash[:, :, None])

            glint = np.exp(-(((sx + 0.22) / 0.12) ** 2 + ((sz - 0.22) / 0.12) ** 2)) * (front > 0.5)
            col = np.clip(col + glint[:, :, None] * 0.70, 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.20 + 0.35 * star_pupil[:, :, None]), 0.0, 0.65)

        elif rect.role == "lips":
            alb[y0:y1, x0:x1] = np.array([0.20, 0.34, 0.72], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.20
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.04, 0.08, 0.18], dtype=np.float32)

        elif rect.role in ("ice_flame", "ice_hair", "ice_spike"):
            # Rich crystalline electric-sapphire -> glacial-cyan -> diamond-white coldfire!
            is_hero_flame = (rect.role == "ice_flame")
            facet = _smooth_noise_2d(lu, lv, seed=600 + idx * 29, freq_u=5.0, freq_v=8.0, octaves=3)
            c_sapphire = np.array([0.08, 0.28, 0.96], dtype=np.float32)
            c_cyan     = np.array([0.22, 0.72, 1.00], dtype=np.float32)
            c_diamond  = np.array([0.92, 0.98, 1.00], dtype=np.float32)

            if rect.role == "ice_spike":
                col = c_cyan[None, None, :] * (1.0 - 0.52 * facet[:, :, None]) + c_diamond[None, None, :] * (0.52 * facet[:, :, None])
                emi_f = 0.42
            else:
                edge_glint = np.clip(np.abs(np.sin(lv * math.pi * 3.0 + facet * 1.4)), 0.0, 1.0) ** 2.4
                base_hot = np.exp(-((lu / 0.28) ** 2))
                tip_hot  = np.clip((lu - 0.62) / 0.38, 0.0, 1.0) ** 1.35
                col = c_sapphire[None, None, :] * (1.0 - facet[:, :, None]) + c_cyan[None, None, :] * facet[:, :, None]
                white_mix = np.clip(0.45 * base_hot + 0.58 * tip_hot + 0.52 * edge_glint, 0.0, 0.92)
                col = col * (1.0 - white_mix[:, :, None]) + c_diamond[None, None, :] * white_mix[:, :, None]
                emi_f = 0.88 if is_hero_flame else 0.46

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(facet, strength=2.4)
            emi[y0:y1, x0:x1] = np.clip(col * emi_f, 0.0, 0.96)

        elif rect.role == "knit_lav":
            # Cozy chunky heather-lavender braided cable-knit leggings matching frost_puff.jpg!
            if rect.name == "pelvis":
                a_par, a_perp = lv, lu
            else:
                a_par, a_perp = lu, lv
            braid_col = (a_perp * 6.0) % 1.0
            strand1 = np.exp(-(((braid_col - (0.5 + 0.22 * np.sin(2.0 * math.pi * a_par * 8.0))) / 0.16) ** 2))
            strand2 = np.exp(-(((braid_col - (0.5 - 0.22 * np.sin(2.0 * math.pi * a_par * 8.0))) / 0.16) ** 2))
            cable = np.clip(np.maximum(strand1, strand2), 0.0, 1.0)
            purl = 0.5 + 0.5 * np.sin(2.0 * math.pi * a_par * 28.0) * np.cos(2.0 * math.pi * a_perp * 18.0)
            fuzz = _smooth_noise_2d(lu, lv, seed=820 + idx * 11, freq_u=14.0, freq_v=14.0, octaves=3)

            h_knit = np.clip(0.64 * cable + 0.20 * purl + 0.16 * fuzz, 0.0, 1.0)

            c_deep = np.array([0.42, 0.35, 0.55], dtype=np.float32)
            c_lav  = np.array([0.82, 0.76, 0.92], dtype=np.float32)
            col = c_deep[None, None, :] * (1.0 - h_knit[:, :, None]) + c_lav[None, None, :] * h_knit[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.38 * h_knit, 0.54, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.92 - 0.08 * h_knit, 0.80, 0.96)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_knit, strength=4.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "mitten":
            # Warm winter-cream diamond/ribbed knit mittens & dangling cords!
            d1 = np.abs(np.sin(math.pi * (lu * 7.0 + lv * 7.0)))
            d2 = np.abs(np.sin(math.pi * (lu * 7.0 - lv * 7.0)))
            knit = np.clip(d1 * d2, 0.0, 1.0) ** 0.5
            # Ribbed wrist cuff at top of mitten (lu < 0.25)
            cuff = (lu < 0.26).astype(np.float32)
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 14.0)
            h_m = np.clip(knit * (1.0 - cuff) + rib * cuff, 0.0, 1.0)

            c_lo = np.array([0.72, 0.69, 0.65], dtype=np.float32)
            c_hi = np.array([0.95, 0.93, 0.90], dtype=np.float32)
            alb[y0:y1, x0:x1] = c_lo[None, None, :] * (1.0 - h_m[:, :, None]) + c_hi[None, None, :] * h_m[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_m, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "copper":
            # Warm burnished rose-copper metallic toggle clasps!
            n_c = _smooth_noise_2d(lu, lv, seed=910 + idx, freq_u=6.0, freq_v=6.0, octaves=3)
            c_lo = np.array([0.66, 0.36, 0.24], dtype=np.float32)
            c_hi = np.array([0.92, 0.64, 0.48], dtype=np.float32)
            alb[y0:y1, x0:x1] = c_lo[None, None, :] * (1.0 - n_c[:, :, None]) + c_hi[None, None, :] * n_c[:, :, None]
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = 0.26
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(n_c, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "boot_white":
            # Glossy sleek white winter platform snow boots with subtle leather crease & sole welt!
            n_b = _smooth_noise_2d(lu, lv, seed=1050 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=3)
            seam = np.exp(-(((lv - 0.50) / 0.025) ** 2)) * 0.35
            c_lo = np.array([0.78, 0.80, 0.86], dtype=np.float32)
            c_hi = np.array([0.96, 0.97, 0.99], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_b[:, :, None]) + c_hi[None, None, :] * n_b[:, :, None]
            col = col * (1.0 - seam[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.25 * seam, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = _height_to_normal(n_b * 0.4 - seam, strength=1.8)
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
# Single OPAQUE PBR Material (M_FrostPuff)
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
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — luminous icy blue coldfire & crystal hair!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.35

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
    scene.cycles.adaptive_threshold = 0.03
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

    world = bpy.data.worlds.new("Coldfire_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.49, 1.0)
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
    add_area_light("Key_FL",  (-1.80, -2.20, 2.15), t, 155.0, 1.5, (0.98, 0.99, 1.0))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  92.0, 1.9, (0.94, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 125.0, 1.6, (0.95, 0.98, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  90.0, 1.5, (0.96, 0.95, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="frost_puff_proof_"))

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

    # Matched 3/4 (slight front-left matching frost_puff.jpg!)
    im_3q = render_view("portrait_3q", (-0.52, -1.86, 0.55), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.94, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.25, 1.48, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_frost_puff"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 1.00
    X_SEP = 0.50
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.20, 0.20, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.20), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.14),               (2.9, 0.05, 1.48), color_rgb=(0.15, 0.16, 0.22), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(20, 24, 34), outline=(120, 186, 250))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 250, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (frost_puff.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 22, 32))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(24, 32, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(110, 182, 246), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Isolde Coldfire (frost_puff · Gallery #77 · Frost) — {tri_count:,} tris (-{red_pct:.1f}% vs 5,475 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(248, 252, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(186, 206, 232), font=f_sub,
    )

    row_meta = [
        ("COLOR", (46, 86, 146), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 248, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(30, 38, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 246, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(82, 108, 144), width=1)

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

    print("[1/5] Building clean low-poly Isolde Coldfire (frost_puff) mesh...")
    obj, atlas, shells_info = build_frost_puff_mesh()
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
        "display_name": "Isolde Coldfire",
        "gallery_source": 77,
        "department": "Frost",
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
            "original_pack": "collectibles.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_connected_components": 84,
            "original_welded_non_manifold_edges": 763,
            "original_detached_fragments": 66,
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
