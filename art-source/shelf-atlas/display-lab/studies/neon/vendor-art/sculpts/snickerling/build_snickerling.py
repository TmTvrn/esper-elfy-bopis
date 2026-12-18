#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Snickerling (snickerling, Gallery #165, Circus / Collectibles)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for snickerling:
  - Target budget: ~2,200-3,200 tris (>35% reduction vs 4,306 raw collectibles.glb tris!)
  - 1 OPAQUE PBR material (M_Snickerling), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=18px inter-material zone spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "snickerling"
  - Extras: {"model": "snickerling", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures snickerling.jpg & collectibles.glb mischievous jester-imp orb (~0.888 x 0.522 x 1.000):
      1. Retro low-poly faceted vibrant lime-green spherical imp body orb with bold royal-purple
         zigzag crown & belly bands, forehead angular square-spiral emblem, slanted purple-framed
         mischievous eyes with violet irises & white catchlights, hot-pink spiral blush cheeks,
         and wide sharp-toothed snickering grin
      2. Two huge angular flared purple-bordered ears with crisp white/purple geometric square-spiral
         front interiors, lime inner edge accents, and solid faceted royal-purple backs
      3. Two thin lime-green articulated arms with oversized crisp white/lavender-shaded 4-fingered
         cartoon hands: right hand held mischievously over the grinning mouth ("snickering!"),
         left hand curled outward-right in a playful open C-claw
      4. Arched alternating lime-and-purple striped imp tail sweeping outward-left and down to a
         large diamond spade tip (crisp white-on-purple square-spiral front, solid purple back)
         anchoring Z_min == 0.0 cleanly
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/snickerling"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/snickerling.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "snickerling"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Snickerling"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_TRIS = 4306


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (6px Gutter Dilation Safe)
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
# Watertight Manifold Mesh Primitive Builders (Outward Winding Verified!)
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
                   smooth: bool = False):
        """UV sphere with seam on +Y (back) so u=0.5 faces -Y (front), sawtooth pole UVs."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            return c + (R @ q)

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta), sp * math.sin(theta), cp))
                row.append(len(verts))
                verts.append(xform(p))
            ring_ids.append(row)

        tris, uvs = [], []
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top: float = 0.88, smooth: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        t = taper_top
        corners = [
            (-hx * t, +hy * t, +hz), (+hx * t, +hy * t, +hz),
            (+hx * t, -hy * t, +hz), (-hx * t, -hy * t, +hz),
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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, squash_n: float = 1.0, squash_b: float = 1.0,
                 smooth: bool = False):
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
        verts.append(pts[0] - t_s * (r_s * 0.72))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.38) + (n_s * (math.cos(th) * squash_n) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.70)
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * (math.cos(th) * squash_n) + bi * (math.sin(th) * squash_b)) * ri
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.38) + (n_e * (math.cos(th) * squash_n) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.70)
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.72))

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
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_thick_sheet(self, name: str, role: str, grid_mid: list[list[Vector]],
                        grid_norm: list[list[Vector]], grid_thick: list[list[float]] | float,
                        rect: AtlasRect, smooth_faces: bool = False):
        """
        Watertight closed thick curved sculpted fin/ear/spade sheet with opposite half-edges!
        Front faces map to UV u in [0.02..0.46]; Back faces map to UV u in [0.52..0.96].
        """
        nz = len(grid_mid) - 1
        nx = len(grid_mid[0]) - 1
        verts = []
        front_grid, back_grid = [], []

        for iz in range(nz + 1):
            rf, rb = [], []
            for ix in range(nx + 1):
                m = grid_mid[iz][ix]
                n = grid_norm[iz][ix].normalized()
                ht = (grid_thick[iz][ix] if isinstance(grid_thick, list) else float(grid_thick)) * 0.5
                rf.append(len(verts)); verts.append(m + n * ht)
                rb.append(len(verts)); verts.append(m - n * ht)
            front_grid.append(rf)
            back_grid.append(rb)

        tris, uvs, smooth = [], [], []
        # Front face (+n): u in [0.02..0.46], v in [0.06..0.94] (v=0.94 top iz=0, v=0.06 bottom iz=nz)
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(smooth_faces)

        # Back face (-n): u in [0.52..0.96], v in [0.06..0.94]
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(smooth_faces)

        # Top rim strip (iz=0)
        for ix in range(nx):
            ua, ub = 0.52 + (ix / nx) * 0.44, 0.52 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[0][ix], front_grid[0][ix + 1], back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        # Bottom rim strip (iz=nz)
        for ix in range(nx):
            ua, ub = 0.52 + (ix / nx) * 0.44, 0.52 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[nz][ix], front_grid[nz][ix + 1], back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        # Left rim strip (ix=0)
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        # Right rim strip (ix=nx)
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Snickerling (snickerling) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_snickerling_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=18px inter-material zone gaps for 6px dilation safety!) ===
    # Zone 1 [0.014..0.986, 0.515..0.986]: Main Lime Imp Orb Body (HIGH-RES 2:1 full-width banner for ultra-crisp face!)
    r_orb        = reg(AtlasRect("orb_body",   "imp_orb",       0.014, 0.515, 0.986, 0.986))

    # Zone 2 [0.014..0.545, 0.255..0.495]: Two Huge Angular Spiral Ears (Front Spiral + Back Solid Purple)
    r_ear_r      = reg(AtlasRect("ear_r",      "spiral_ear",    0.014, 0.255, 0.270, 0.495, {"side": "R"}))
    r_ear_l      = reg(AtlasRect("ear_l",      "spiral_ear",    0.288, 0.255, 0.545, 0.495, {"side": "L"}))

    # Zone 3 [0.565..0.986, 0.255..0.495]: Striped Imp Tail Stalk + Diamond Spiral Tail Spade
    r_tail_stalk = reg(AtlasRect("tail_stalk", "tail_striped",  0.565, 0.255, 0.765, 0.495))
    r_tail_spade = reg(AtlasRect("tail_spade", "tail_spade",    0.783, 0.255, 0.986, 0.495))

    # Zone 4 [0.014..0.385, 0.014..0.235]: 4 Lime-Green Articulated Arm Segments
    arm_rects    = build_grid_rects("arm",     "lime_arm",      4, cols=2, rows=2, u0=0.014, v0=0.014, u1=0.385, v1=0.235, pad=0.005)
    atlas.extend(arm_rects)

    # Zone 5 [0.405..0.986, 0.014..0.235]: Crisp White/Lavender-Shaded Cartoon Hands (2 Palms + 10 Finger/Thumb Shells)
    hand_rects   = build_grid_rects("hand",    "white_glove",  12, cols=4, rows=3, u0=0.405, v0=0.014, u1=0.986, v1=0.235, pad=0.004)
    atlas.extend(hand_rects)

    # =========================================================================
    # 1. FACETED RETRO LOW-POLY LIME IMP ORB BODY (Center Z ~ 0.485, Radius ~ 0.238)
    # =========================================================================
    orb_c = Vector((0.020, -0.005, 0.485))
    orb_r = 0.238
    mb.add_sphere(
        "orb_body", "imp_orb", orb_c, orb_r,
        segs=24, rings=14, rect=r_orb,
        scale_xyz=(1.02, 0.97, 0.99), smooth=False,
    )

    # =========================================================================
    # 2. TWO HUGE ANGULAR FLARED SPIRAL EARS (Matching snickerling.jpg & orig_views!)
    # =========================================================================
    def build_ear(name: str, sign_x: float, rect: AtlasRect):
        nz_e, nx_e = 5, 5
        root_center = orb_c + Vector((sign_x * 0.145, 0.012, 0.125))
        axis_len = Vector((sign_x * 0.292, 0.018, 0.352))
        axis_w = Vector((-sign_x * 0.145, -0.025, 0.125)).normalized()
        front_n = Vector((sign_x * 0.16, -0.98, 0.08)).normalized()

        edge_profile = [
            (0.012, 0.012),  # iz=0: sharp ear apex
            (0.072, 0.078),  # iz=1: tapered upper wing
            (0.118, 0.135),  # iz=2: angular mid crest
            (0.136, 0.160),  # iz=3: broad iconic diamond flare (stepped outer contour!)
            (0.120, 0.138),  # iz=4: notched lower-outer cheek contour
            (0.088, 0.106),  # iz=5: sturdy ear root embedded deep into the orb!
        ]
        notch_shift = [0.0, 0.018, 0.040, 0.030, -0.018, 0.0]

        grid_mid, grid_nrm, grid_th = [], [], []
        for iz in range(nz_e + 1):
            tz = iz / nz_e
            wu, wl = edge_profile[iz]
            row_p, row_n, row_t = [], [], []
            for ix in range(nx_e + 1):
                tx = ix / nx_e
                w_off = wu * (1.0 - tx) - wl * tx
                t_eff = max(0.0, min(1.05, tz + notch_shift[iz] * (tx - 0.5) * 0.8))
                scoop = -0.018 * math.sin(tx * math.pi) * math.sin(tz * math.pi)
                p = root_center + axis_len * (1.0 - t_eff) + axis_w * w_off + front_n * scoop
                th = 0.026 + 0.028 * math.sin(tx * math.pi) * (0.45 + 0.55 * tz)
                row_p.append(p)
                row_n.append(front_n)
                row_t.append(th)
            grid_mid.append(row_p)
            grid_nrm.append(row_n)
            grid_th.append(row_t)

        mb.add_thick_sheet(name, "spiral_ear", grid_mid, grid_nrm, grid_th, rect=rect, smooth_faces=False)

    build_ear("ear_r", -1.0, r_ear_r)
    build_ear("ear_l", +1.0, r_ear_l)

    # =========================================================================
    # 3. STRIPED ARCHED IMP TAIL & DIAMOND SPIRAL SPADE TIP (Touching Z = 0.0!)
    # =========================================================================
    tail_pts = [
        orb_c + Vector((-0.145, +0.105, -0.030)),
        orb_c + Vector((-0.205, +0.116, -0.015)),
        orb_c + Vector((-0.275, +0.108, -0.032)),
        orb_c + Vector((-0.335, +0.086, -0.082)),
        orb_c + Vector((-0.366, +0.056, -0.155)),
        orb_c + Vector((-0.366, +0.028, -0.238)),
        orb_c + Vector((-0.330, +0.006, -0.315)),
    ]
    tail_rads = [0.027, 0.026, 0.025, 0.024, 0.023, 0.022, 0.021]
    mb.add_tube("tail_stalk", "tail_striped", tail_pts, tail_rads, segs=10, rect=r_tail_stalk, smooth=False)

    spade_base = tail_pts[-1] + Vector((-0.008, 0.0, 0.018))
    spade_dir = Vector((+0.135, -0.022, -0.175))
    spade_side = Vector((-0.105, -0.012, -0.085)).normalized()
    spade_nrm = Vector((-0.16, -0.98, 0.06)).normalized()

    sp_grid, sp_nrm, sp_th = [], [], []
    sp_widths = [0.018, 0.108, 0.122, 0.095, 0.054, 0.012]
    sp_ts     = [0.00,  0.20,  0.40,  0.62,  0.82,  1.00]
    for iz in range(6):
        tz = sp_ts[iz]
        hw = sp_widths[iz]
        row_p, row_n, row_t = [], [], []
        for ix in range(5):
            tx = (ix / 4.0) * 2.0 - 1.0
            p = spade_base + spade_dir * tz + spade_side * (tx * hw)
            th = 0.018 + 0.018 * (1.0 - abs(tx)) * math.sin(max(0.08, tz) * math.pi)
            row_p.append(p)
            row_n.append(spade_nrm)
            row_t.append(th)
        sp_grid.append(row_p)
        sp_nrm.append(row_n)
        sp_th.append(row_t)

    mb.add_thick_sheet("tail_spade", "tail_spade", sp_grid, sp_nrm, sp_th, rect=r_tail_spade, smooth_faces=False)

    # =========================================================================
    # 4. RIGHT ARM & BIG WHITE GIGGLING HAND OVER MOUTH (Viewer's Front-Center!)
    # =========================================================================
    r_shldr = orb_c + Vector((-0.052, -0.175, -0.150))
    r_elbow = orb_c + Vector((-0.025, -0.242, -0.245))
    r_wrist = orb_c + Vector((+0.048, -0.268, -0.168))

    mb.add_tube("arm_r_up", "lime_arm", [r_shldr + Vector((0.02, 0.05, 0.04)), r_shldr, r_shldr.lerp(r_elbow, 0.5), r_elbow],
                [0.032, 0.029, 0.027, 0.025], segs=8, rect=arm_rects[0], smooth=False)
    mb.add_tube("arm_r_lo", "lime_arm", [r_elbow + Vector((-0.01, 0.01, -0.01)), r_elbow.lerp(r_wrist, 0.35), r_elbow.lerp(r_wrist, 0.70), r_wrist],
                [0.025, 0.026, 0.027, 0.028], segs=8, rect=arm_rects[1], smooth=False)

    # Tucked neatly over the center-right of the grin, keeping BOTH sly eyes 100% unobstructed!
    rh_palm = r_wrist + Vector((+0.018, -0.012, +0.022))
    mb.add_sphere("palm_r", "white_glove", rh_palm, 0.054, segs=10, rings=6,
                  rect=hand_rects[0], scale_xyz=(0.94, 0.50, 0.84), rot_euler=(0.20, -0.44, -0.22), smooth=False)

    R_rh = Euler((0.20, -0.44, -0.22), "XYZ").to_matrix()
    rh_fingers = [
        [Vector((-0.042, -0.004, +0.010)), Vector((-0.066, -0.006, +0.044)), Vector((-0.070, +0.004, +0.074))],
        [Vector((-0.028, -0.006, +0.032)), Vector((-0.032, -0.002, +0.074)), Vector((-0.028, +0.014, +0.106))],
        [Vector((-0.005, -0.008, +0.036)), Vector((-0.005, -0.004, +0.080)), Vector((-0.003, +0.014, +0.112))],
        [Vector((+0.018, -0.006, +0.032)), Vector((+0.021, -0.002, +0.072)), Vector((+0.021, +0.014, +0.102))],
        [Vector((+0.038, -0.002, +0.024)), Vector((+0.044, +0.004, +0.058)), Vector((+0.044, +0.018, +0.084))],
    ]
    for fi, pts_loc in enumerate(rh_fingers):
        pts_w = [rh_palm + (R_rh @ p) for p in pts_loc]
        rad_f = 0.016 if fi == 0 else (0.014 if fi < 4 else 0.012)
        mb.add_tube(f"rh_finger_{fi}", "white_glove", pts_w, [rad_f, rad_f * 0.92, rad_f * 0.80],
                    segs=7, rect=hand_rects[2 + fi], smooth=False)

    # =========================================================================
    # 5. LEFT ARM & CURLED MISCHIEVOUS WHITE CLAW HAND (Viewer's Right +X!)
    # =========================================================================
    l_shldr = orb_c + Vector((+0.192, -0.048, -0.095))
    l_elbow = orb_c + Vector((+0.242, -0.080, -0.145))
    l_wrist = orb_c + Vector((+0.268, -0.112, -0.162))

    mb.add_tube("arm_l_up", "lime_arm", [l_shldr + Vector((-0.05, 0.03, 0.03)), l_shldr, l_shldr.lerp(l_elbow, 0.5), l_elbow],
                [0.030, 0.028, 0.026, 0.024], segs=8, rect=arm_rects[2], smooth=False)
    mb.add_tube("arm_l_lo", "lime_arm", [l_elbow + Vector((-0.015, 0.01, 0.01)), l_elbow.lerp(l_wrist, 0.35), l_elbow.lerp(l_wrist, 0.70), l_wrist],
                [0.024, 0.025, 0.026, 0.027], segs=8, rect=arm_rects[3], smooth=False)

    lh_palm = l_wrist + Vector((+0.024, -0.012, -0.002))
    mb.add_sphere("palm_l", "white_glove", lh_palm, 0.048, segs=10, rings=6,
                  rect=hand_rects[1], scale_xyz=(0.86, 0.70, 0.92), rot_euler=(0.10, +0.25, -0.35), smooth=False)

    R_lh = Euler((0.10, +0.25, -0.35), "XYZ").to_matrix()
    lh_fingers = [
        [Vector((+0.012, -0.006, -0.032)), Vector((+0.028, -0.012, -0.074)), Vector((+0.072, -0.010, -0.080))],
        [Vector((+0.020, -0.018, +0.024)), Vector((+0.074, -0.026, +0.046)), Vector((+0.112, -0.024, +0.014)), Vector((+0.110, -0.020, -0.028))],
        [Vector((+0.024,  0.000, +0.016)), Vector((+0.080,  0.000, +0.026)), Vector((+0.116,  0.002, -0.008)), Vector((+0.110,  0.004, -0.048))],
        [Vector((+0.020, +0.018, +0.006)), Vector((+0.070, +0.024, +0.006)), Vector((+0.098, +0.024, -0.026)), Vector((+0.088, +0.022, -0.058))],
    ]
    for fi, pts_loc in enumerate(lh_fingers):
        pts_w = [lh_palm + (R_lh @ p) for p in pts_loc]
        rads = [0.016, 0.015, 0.013] if len(pts_w) == 3 else [0.015, 0.014, 0.013, 0.011]
        mb.add_tube(f"lh_finger_{fi}", "white_glove", pts_w, rads, segs=7, rect=hand_rects[7 + fi], smooth=False)

    # =========================================================================
    # Normalize exact bounding box: Z_min == 0.0, X/Y centered, max_extent == 1.0
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    max_ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
    scale = 1.0 / max_ext

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[poly_idx]
        uv3 = mb.face_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uv3[k]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Crisp Procedural & Vector-Rasterized Texture Helpers (6px Gutter Dilation)
# ---------------------------------------------------------------------------
def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gu = max(2, int(round(freq_u)))
    gv = max(2, int(round(freq_v)))
    grid = rng.random((gv + 1, gu + 1), dtype=np.float32)
    grid[:, -1] = grid[:, 0]
    x = (u * gu) % gu
    y = (v * gv) % gv
    ix = np.floor(x).astype(np.int32)
    iy = np.floor(y).astype(np.int32)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = grid[iy, ix]
    n10 = grid[iy, (ix + 1) % gu]
    n01 = grid[(iy + 1) % gv, ix]
    n11 = grid[(iy + 1) % gv, (ix + 1) % gu]
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def dilate_atlas_maps(mask: np.ndarray, maps: list[np.ndarray], iterations: int = 6):
    cur_mask = mask.copy()
    for _ in range(iterations):
        unfilled = ~cur_mask
        if not np.any(unfilled):
            break
        H, W = cur_mask.shape
        acc_count = np.zeros((H, W), dtype=np.float32)
        accs = [np.zeros_like(m, dtype=np.float32) for m in maps]
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            w = 1.0 if (dy == 0 or dx == 0) else 0.7071
            sy_src = slice(max(0, -dy), H - max(0, dy))
            sx_src = slice(max(0, -dx), W - max(0, dx))
            sy_dst = slice(max(0, dy), H - max(0, -dy))
            sx_dst = slice(max(0, dx), W - max(0, -dx))
            nbr = cur_mask[sy_src, sx_src] & unfilled[sy_dst, sx_dst]
            if not np.any(nbr):
                continue
            wf = nbr.astype(np.float32) * w
            acc_count[sy_dst, sx_dst] += wf
            for k, m in enumerate(maps):
                if m.ndim == 3:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf[:, :, None]
                else:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf
        newly = unfilled & (acc_count > 0.0)
        if not np.any(newly):
            break
        inv = 1.0 / np.maximum(acc_count[newly], 1e-6)
        for k, m in enumerate(maps):
            if m.ndim == 3:
                m[newly] = accs[k][newly] * inv[:, None]
            else:
                m[newly] = accs[k][newly] * inv
        cur_mask |= newly


def height_to_normal(h_map: np.ndarray, strength: float = 1.6) -> np.ndarray:
    gy, gx = np.gradient(h_map.astype(np.float32))
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(h_map, dtype=np.float32)
    inv_l = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_l, ny * inv_l, nz * inv_l], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def draw_square_spiral_pillow(draw: ImageDraw.ImageDraw, cx: float, cy: float, size: float,
                              color, width: int, flip_x: bool = False):
    """Draw a crisp iconic angular geometric square-spiral matching snickerling.jpg!"""
    sx = -1.0 if flip_x else 1.0
    pts_norm = [
        (-0.92, -0.82),
        (+0.92, -0.82),
        (+0.92, +0.86),
        (-0.78, +0.86),
        (-0.78, -0.42),
        (+0.48, -0.42),
        (+0.48, +0.44),
        (-0.32, +0.44),
        (-0.32, -0.04),
        (+0.10, -0.04),
    ]
    pts = [(cx + sx * px * size * 0.5, cy + py * size * 0.5) for px, py in pts_norm]
    draw.line(pts, fill=color, width=width, joint="curve")


def draw_round_spiral_pillow(draw: ImageDraw.ImageDraw, cx: float, cy: float, max_r: float,
                             color, width: int, turns: float = 2.35):
    pts = []
    steps = 48
    for i in range(steps + 1):
        t = i / steps
        ang = t * turns * 2.0 * math.pi
        r = max_r * (0.12 + 0.88 * t)
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    draw.line(pts, fill=color, width=width, joint="curve")


# ---------------------------------------------------------------------------
# Bespoke 4 x 1024x1024 PBR Painting (Rich Punchy snickerling.jpg Contrast!)
# ---------------------------------------------------------------------------
def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    S = TEX_SIZE
    albedo   = np.full((S, S, 3), [0.46, 0.74, 0.08], dtype=np.float32)
    orm      = np.full((S, S, 3), [0.92, 0.62, 0.02], dtype=np.float32)
    height   = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)
    painted  = np.zeros((S, S), dtype=bool)

    # Deeper, richer Snickerling palette matching snickerling.jpg in BOTH Color & Rec.709 Luma!
    RGB_LIME       = (128, 194, 22)
    RGB_LIME_DEEP  = (98, 158, 14)
    RGB_PURPLE     = (104, 22, 156)
    RGB_PURPLE_DK  = (48, 10, 82)
    RGB_PURPLE_HI  = (136, 36, 188)
    RGB_WHITE      = (238, 234, 246)
    RGB_GLOVE_SHD  = (196, 190, 214)
    RGB_PINK_SPIR  = (194, 30, 118)
    RGB_PINK_BASE  = (232, 92, 162)

    C_LIME      = np.array(RGB_LIME, dtype=np.float32) / 255.0
    C_LIME_DEEP = np.array(RGB_LIME_DEEP, dtype=np.float32) / 255.0
    C_PURPLE    = np.array(RGB_PURPLE, dtype=np.float32) / 255.0
    C_PURPLE_HI = np.array(RGB_PURPLE_HI, dtype=np.float32) / 255.0
    C_WHITE     = np.array(RGB_WHITE, dtype=np.float32) / 255.0
    C_GLOVE_SHD = np.array(RGB_GLOVE_SHD, dtype=np.float32) / 255.0

    for idx, rect in enumerate(atlas):
        x0 = max(0, int(math.floor(rect.u0 * S)))
        x1 = min(S, int(math.ceil(rect.u1 * S)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)))
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)))
        w = max(1, x1 - x0)
        h = max(1, y1 - y0)

        uu = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h, w))
        V = np.broadcast_to(vv, (h, w))

        n_subtle = value_noise_2d(U, V, 18, 18, 400 + idx * 13)
        role = rect.role

        alb = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.full((h, w), 0.92, dtype=np.float32)
        rgh = np.full((h, w), 0.62, dtype=np.float32)
        met = np.full((h, w), 0.02, dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "imp_orb":
            im = Image.new("RGB", (w, h), RGB_LIME)
            dr = ImageDraw.Draw(im)

            def uv_px(u_val, v_val):
                return (u_val * (w - 1), (1.0 - v_val) * (h - 1))

            # 1. Bolder lower royal-purple zigzag belly band & solid purple bottom cap!
            zz_bot = []
            n_teeth = 10
            for k in range(n_teeth * 2 + 1):
                uk = k / (n_teeth * 2)
                vk = 0.325 if (k % 2 == 0) else 0.215
                zz_bot.append(uv_px(uk, vk))
            zz_bot.extend([uv_px(1.0, 0.0), uv_px(0.0, 0.0)])
            dr.polygon(zz_bot, fill=RGB_PURPLE)

            # 2. Bolder upper royal-purple zigzag brow/crown band (clearly visible above eyes!)
            zz_top = []
            for k in range(n_teeth * 2 + 1):
                uk = k / (n_teeth * 2)
                vk = 0.655 if (k % 2 == 0) else 0.740
                zz_top.append(uv_px(uk, vk))
            for k in range(n_teeth * 2, -1, -1):
                uk = k / (n_teeth * 2)
                vk = 0.755 if (k % 2 == 0) else 0.830
                zz_top.append(uv_px(uk, vk))
            dr.polygon(zz_top, fill=RGB_PURPLE)

            # 3. Bold Royal-Purple Angular Forehead Square-Spiral Emblem visible right on the upper forehead!
            fx, fy = uv_px(0.50, 0.825)
            draw_square_spiral_pillow(dr, fx, fy, size=h * 0.27, color=RGB_PURPLE, width=max(5, int(h * 0.042)))

            # 4. Wide Curved Mischievous Snickering Mouth with Sharp White Triangular Teeth!
            mouth_outer = [
                uv_px(0.398, 0.448), uv_px(0.450, 0.410), uv_px(0.500, 0.398),
                uv_px(0.550, 0.410), uv_px(0.602, 0.448),
                uv_px(0.572, 0.358), uv_px(0.500, 0.322), uv_px(0.428, 0.358),
            ]
            dr.polygon(mouth_outer, fill=RGB_PURPLE_DK)
            mouth_inner = [
                uv_px(0.412, 0.432), uv_px(0.456, 0.400), uv_px(0.500, 0.390),
                uv_px(0.544, 0.400), uv_px(0.588, 0.432),
                uv_px(0.562, 0.368), uv_px(0.500, 0.336), uv_px(0.438, 0.368),
            ]
            dr.polygon(mouth_inner, fill=RGB_WHITE)
            for tu in [0.434, 0.466, 0.500, 0.534, 0.566]:
                dr.line([uv_px(tu, 0.422), uv_px(tu, 0.338)], fill=RGB_PURPLE_DK, width=max(3, int(w * 0.004)))
            dr.line([uv_px(0.424, 0.388), uv_px(0.500, 0.368), uv_px(0.576, 0.388)], fill=RGB_PURPLE_DK, width=max(2, int(w * 0.003)))

            # 5. Bigger, Bolder Mischievous Slanted Purple-Framed Eyes!
            im_emi = Image.new("RGB", (w, h), (0, 0, 0))
            dr_emi = ImageDraw.Draw(im_emi)
            for side_s in (-1.0, +1.0):
                p_out_top = uv_px(0.50 + side_s * 0.114, 0.618)
                p_in_top  = uv_px(0.50 + side_s * 0.014, 0.548)
                p_in_bot  = uv_px(0.50 + side_s * 0.018, 0.466)
                p_out_bot = uv_px(0.50 + side_s * 0.105, 0.496)
                dr.polygon([p_out_top, p_in_top, p_in_bot, p_out_bot], fill=RGB_PURPLE)

                s_out_top = uv_px(0.50 + side_s * 0.098, 0.594)
                s_in_top  = uv_px(0.50 + side_s * 0.025, 0.538)
                s_in_bot  = uv_px(0.50 + side_s * 0.028, 0.482)
                s_out_bot = uv_px(0.50 + side_s * 0.092, 0.510)
                dr.polygon([s_out_top, s_in_top, s_in_bot, s_out_bot], fill=RGB_WHITE)

                # Bold violet iris looking slightly slyly to the viewer's left/center!
                ix_c, iy_c = uv_px(0.50 + side_s * 0.068 - 0.006, 0.538)
                ir_x, ir_y = w * 0.022, h * 0.048
                dr.ellipse([ix_c - ir_x, iy_c - ir_y, ix_c + ir_x, iy_c + ir_y], fill=RGB_PURPLE_HI)
                dr.ellipse([ix_c - ir_x * 0.60, iy_c - ir_y * 0.60, ix_c + ir_x * 0.60, iy_c + ir_y * 0.60], fill=RGB_PURPLE_DK)
                hl_x, hl_y = ix_c - ir_x * 0.32, iy_c - ir_y * 0.26
                dr.ellipse([hl_x - ir_x * 0.28, hl_y - ir_y * 0.26, hl_x + ir_x * 0.28, hl_y + ir_y * 0.26], fill=RGB_WHITE)
                dr_emi.ellipse([hl_x - ir_x * 0.28, hl_y - ir_y * 0.26, hl_x + ir_x * 0.28, hl_y + ir_y * 0.26], fill=(220, 210, 255))

            # 6. Bold Hot-Pink Circular Spiral Blush Cheeks!
            for side_s in (-1.0, +1.0):
                cx_p, cy_p = uv_px(0.50 + side_s * 0.130, 0.448)
                r_p = h * 0.072
                dr.ellipse([cx_p - r_p, cy_p - r_p, cx_p + r_p, cy_p + r_p], fill=RGB_PINK_BASE)
                draw_round_spiral_pillow(dr, cx_p, cy_p, max_r=r_p * 0.90, color=RGB_PINK_SPIR, width=max(4, int(h * 0.015)))

            alb = np.asarray(im, dtype=np.float32) / 255.0
            alb = np.clip(alb * (0.93 + 0.11 * n_subtle)[:, :, None], 0.0, 1.0)
            emi = np.asarray(im_emi, dtype=np.float32) / 255.0
            rgh = np.full((h, w), 0.62, dtype=np.float32)
            eye_mask = (np.abs(U - 0.50) < 0.115) & (V > 0.46) & (V < 0.62)
            rgh = np.where(eye_mask, 0.22, rgh)
            ao  = 0.86 + 0.12 * V
            hgt = 0.50 + 0.06 * n_subtle

        elif role == "spiral_ear":
            # Bold thick royal-purple ear borders + crisp white inner field + chunky purple square spiral + lime edge!
            im = Image.new("RGB", (w, h), RGB_PURPLE)
            dr = ImageDraw.Draw(im)

            fw = int(w * 0.46)
            is_left = (rect.meta.get("side") == "L")
            m_x = int(fw * 0.19)
            m_y_top = int(h * 0.22)
            m_y_bot = int(h * 0.12)
            dr.rectangle([m_x, m_y_top, fw - m_x, h - m_y_bot], fill=RGB_WHITE)

            if not is_left:
                dr.polygon([(fw - m_x, int(h * 0.48)), (fw - 2, int(h * 0.66)), (fw - 2, h - 4), (fw - m_x, h - 4)], fill=RGB_LIME)
            else:
                dr.polygon([(m_x, int(h * 0.48)), (2, int(h * 0.66)), (2, h - 4), (m_x, h - 4)], fill=RGB_LIME)

            draw_square_spiral_pillow(
                dr,
                cx=fw * 0.50, cy=h * 0.60,
                size=min(fw * 0.60, h * 0.48),
                color=RGB_PURPLE,
                width=max(7, int(fw * 0.13)),
                flip_x=is_left,
            )

            alb = np.asarray(im, dtype=np.float32) / 255.0
            alb = np.clip(alb * (0.93 + 0.11 * n_subtle)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.62, dtype=np.float32)
            ao  = 0.84 + 0.14 * (1.0 - V)
            hgt = 0.50 + 0.08 * n_subtle

        elif role == "tail_striped":
            stripe = (np.floor(U * 8.0).astype(np.int32) % 2) == 0
            alb = np.where(stripe[:, :, None], C_LIME[None, None, :], C_PURPLE[None, None, :])
            alb = np.clip(alb * (0.93 + 0.11 * n_subtle)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.60, dtype=np.float32)
            ao  = np.full((h, w), 0.88, dtype=np.float32)
            hgt = 0.50 + 0.06 * n_subtle

        elif role == "tail_spade":
            im = Image.new("RGB", (w, h), RGB_PURPLE)
            dr = ImageDraw.Draw(im)
            fw = int(w * 0.46)
            m_x = int(fw * 0.20)
            m_y = int(h * 0.22)
            dr.rectangle([m_x, m_y, fw - m_x, h - m_y], fill=RGB_WHITE)
            draw_square_spiral_pillow(
                dr,
                cx=fw * 0.50, cy=h * 0.50,
                size=min(fw * 0.58, h * 0.52),
                color=RGB_PURPLE,
                width=max(6, int(fw * 0.13)),
                flip_x=False,
            )
            alb = np.asarray(im, dtype=np.float32) / 255.0
            alb = np.clip(alb * (0.93 + 0.11 * n_subtle)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.60, dtype=np.float32)
            ao  = np.full((h, w), 0.88, dtype=np.float32)
            hgt = 0.50 + 0.06 * n_subtle

        elif role == "lime_arm":
            alb = C_LIME * (0.90 + 0.14 * n_subtle)[:, :, None]
            alb = alb * (0.88 + 0.14 * U)[:, :, None]
            rgh = np.full((h, w), 0.54, dtype=np.float32)
            ao  = np.full((h, w), 0.90, dtype=np.float32)
            hgt = 0.50 + 0.05 * n_subtle

        elif role == "white_glove":
            # Crisp white cartoon imp hands with soft cool-lavender shading!
            grad = 0.35 + 0.65 * V
            alb = C_GLOVE_SHD * (1.0 - grad)[:, :, None] + C_WHITE * grad[:, :, None]
            alb = np.clip(alb * (0.96 + 0.06 * n_subtle)[:, :, None], 0.0, 1.0)
            rgh = np.full((h, w), 0.48, dtype=np.float32)
            ao  = 0.88 + 0.10 * V
            hgt = 0.50 + 0.04 * n_subtle

        albedo[y0:y1, x0:x1] = np.clip(alb, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rgh, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(met, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(hgt, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)
        painted[y0:y1, x0:x1] = True

    dilate_atlas_maps(painted, [albedo, orm, height, emissive], iterations=UV_DILATION_PX)
    normal = height_to_normal(height, strength=1.4)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    p_alb = TEX_DIR / f"{MODEL_ID}_albedo.png"
    p_orm = TEX_DIR / f"{MODEL_ID}_orm.png"
    p_nrm = TEX_DIR / f"{MODEL_ID}_normal.png"
    p_emi = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(p_alb)
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(p_orm)
    Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8), "RGB").save(p_nrm)
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(p_emi)
    return p_alb, p_orm, p_nrm, p_emi


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material + glTF ORM Occlusion Node Group
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Emission Strength"].default_value = 0.35
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def add_img(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

    n_alb = add_img(albedo_path, "sRGB", (-420, 260))
    n_orm = add_img(orm_path, "Non-Color", (-420, 0))
    n_nrm = add_img(normal_path, "Non-Color", (-420, -260))
    n_emi = add_img(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 0)
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-80, -260)
    nrm_map.inputs["Strength"].default_value = 0.65
    nt.links.new(n_nrm.outputs["Color"], nrm_map.inputs["Color"])

    gltf_grp_name = "glTF Material Output"
    gltf_grp = bpy.data.node_groups.get(gltf_grp_name)
    if gltf_grp is None:
        gltf_grp = bpy.data.node_groups.new(gltf_grp_name, "ShaderNodeTree")
        gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    grp_node.location = (220, -240)
    nt.links.new(sep.outputs["Red"], grp_node.inputs["Occlusion"])

    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(n_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Cycles CPU · Khronos PBR Neutral · #808080 Studio)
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

    world = bpy.data.worlds.new("Snickerling_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.50, 0.50, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.78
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 145.0, 1.6, (0.98, 0.94, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 100.0, 1.6, (0.96, 1.0, 0.96))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="snickerling_proof_"))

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

    # Matched Portrait 3/4 (gentle right-front angle matching snickerling.jpg!)
    im_3q = render_view("portrait_3q", (0.34, -1.84, 0.62), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.90, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Back / Side 3/4 (shows full 3D depth of purple ear backs, zigzag body bands & striped tail!)
    im_back_3q = render_view("side_back", (-1.15, 1.52, 0.68), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original collectibles.glb (4,306t) | RIGHT = New Low-Poly snickerling
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "snickerling":
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in orig_objs:
        o.name = "orig_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    HERO_SCALE = 1.101  # Exact collectibles.glb max shelf scale!
    X_SEP = 0.56
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.90, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.85),               (3.2, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.55, 1.12),               (3.2, 0.05, 1.65), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        for txt, cx_px in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_px - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 18, 34), outline=(146, 118, 182))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 240), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (snickerling.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 30))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, W_out, title_h], fill=(34, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(142, 92, 188), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / float(ORIG_TRIS)) * 100.0, 1)
    draw.text((16, 10), f"Snickerling (snickerling, Gallery #165, Circus) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 252, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(198, 192, 218), font=f_sub)

    row_meta = [("COLOR", (102, 34, 142), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 244, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(40, 28, 54))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 238, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(104, 78, 134), width=1)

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

    print("[1/6] Building clean low-poly Snickerling (snickerling) mesh...")
    obj, atlas, shells_info = build_snickerling_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 snickerling.glb...")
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

    print("[4/6] Running all 3 zero-defect validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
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

    cv_proc = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cv_proc.returncode} | {cv_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Snickerling",
        "gallery_source": 165,
        "shelf_zone": "Circus / scenery/collectibles.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "uv_gutter_dilation_px": UV_DILATION_PX,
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_proc.returncode,
            "stdout": cv_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [0.888, 0.5215, 1.0],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0 or cv_proc.returncode != 0:
        print("WARNING: One or more validators failed — inspect output & preflight.json!")
        sys.exit(1)

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
