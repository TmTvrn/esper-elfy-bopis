#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Puffpet (gem_grinner, Gallery Source #32, Prism Play)
"The floating puff repeats its pink gems on eyes and tail"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for gem_grinner:
  - Target budget: ~2,000-3,400 tris (reduction vs 2,789 packed tris in collectibles.glb!)
  - 1 OPAQUE PBR material (M_GemGrinner), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact root node name: "gem_grinner"
  - Exact node extras: {"model": "gem_grinner", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches gem_grinner.jpg iconic features & collectibles.glb footprint (~1.00 x 0.68 x 0.94):
      1. Plump matte lavender-mauve puffball body with bold jagged cream-ivory starburst face mask
      2. Two big flat-faceted glowing magenta-pink crystal gem eyes set in beveled dark-plum octagonal bezels
      3. Wide cheeky berry-magenta grin with 7 crisp sculpted 3D cream-ivory sawtooth fangs
      4. Banded plum-mauve belly collar studded 360-deg with 8 gleaming flat-faceted pink crystal gems
      5. Six splayed curved mauve legs terminating in chunky faceted cream-ivory tips, grounded cleanly on Z=0
      6. Sweeping lavender-and-cream striped tail rising up-left (-X) crowned with a giant
         faceted glowing hot-pink crystal orb cupped in a jagged cream starburst calyx!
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gem_grinner"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gem_grinner.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "gem_grinner"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GemGrinner"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 2789
ORIG_DIMS_BLENDER = [1.0, 0.68242, 0.93723]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003,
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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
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

    def add_sphere(self, name: str, role: str, center, radii_xyz, segs: int, rings: int,
                   rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth: bool = True):
        """
        UV ellipsoid with seam on +Y (back), u=0.5 facing -Y (front), v=1 top (+Z), v=0 bottom (-Z).
        smooth=False produces crisp faceted crystal-gem planes (tail gem orb!).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        verts = [c + (R @ Vector((0.0, 0.0, rz))), c + (R @ Vector((0.0, 0.0, -rz)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta) * rx, sp * math.sin(theta) * ry, cp * rz))
                row.append(len(verts))
                verts.append(c + (R @ p))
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
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last = 1.0 / rings
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], 1, last[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_cut_gem(self, name: str, role: str, center, outward_dir,
                    radius: float, depth: float, n_sides: int, rect: AtlasRect,
                    table_ratio: float = 0.54, back_depth: float = 0.018):
        """
        Flat-shaded brilliant-cut faceted gemstone (for eye gems & 8 belly-collar gems!).
        Local +Z = outward_dir. Table apex at v=1.0, crown girdle at v=0.55, back pavilion at v=0.0.
        Guaranteed positive volume, dot_corner == 1.0, zero self-intersections, zero UV overlap!
        """
        c = Vector(center)
        out = Vector(outward_dir).normalized()
        up_h = Vector((0.0, 0.0, 1.0)) if abs(out.z) < 0.90 else Vector((1.0, 0.0, 0.0))
        right = up_h.cross(out).normalized()
        up = out.cross(right).normalized()

        # 3 ordered rings: girdle-back (embedded), girdle-front (max radius), crown table edge
        stations = [
            (-back_depth * 0.5, radius * 0.88),
            (0.0, radius),
            (depth * 0.88, radius * table_ratio),
        ]
        verts = [c - out * back_depth]
        rings_idx = []
        for z_off, rr in stations:
            row = []
            for j in range(n_sides):
                th = 2.0 * math.pi * (j + 0.5) / n_sides
                pt = c + out * z_off + right * (math.cos(th) * rr) + up * (math.sin(th) * rr)
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)
        table_ctr = len(verts)
        verts.append(c + out * depth)

        tris = []
        uvs = []
        v_lv = [0.0, 0.22, 0.52, 0.80, 1.0]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, v_lv[0]), (u1, v_lv[1]), (u0, v_lv[1])))
        for r in range(len(rings_idx) - 1):
            va, vb = v_lv[r + 1], v_lv[r + 2]
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                u0, u1 = j / n_sides, (j + 1) / n_sides
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            u0, u1, um = j / n_sides, (j + 1) / n_sides, (j + 0.5) / n_sides
            tris.append((last[j], last[jn], table_ctr))
            uvs.append(((u0, v_lv[3]), (u1, v_lv[3]), (um, v_lv[4])))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
                  smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts = []
        grid = []
        for i in range(segs_u):
            th = 2.0 * math.pi * (i + 0.5) / segs_u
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii, segs: int,
                 rect: AtlasRect, aspect_b: float = 1.0, smooth: bool = True,
                 end_cap_scale: float = 0.85):
        """Smooth or faceted parallel-transport dome-capped tube (for striped tail & 6 splayed legs!)."""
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
        ref = Vector((0.0, -1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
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
        verts.append(pts[0] - t_s * (r_s * end_cap_scale))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.45) + (n_s * math.cos(th) + b_s * (math.sin(th) * aspect_b)) * (r_s * 0.72))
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
            verts.append(pts[-1] + t_e * (r_e * 0.48) + (n_e * math.cos(th) + b_e * (math.sin(th) * aspect_b)) * (r_e * 0.72))
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * end_cap_scale))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_fang(self, name: str, role: str, base_center, tip_pos,
                 half_w: float, half_t: float, rect: AtlasRect):
        """Crisp sharp 3D cream-ivory triangular grin fang (flat-shaded)."""
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        fwd = Vector((0.0, -1.0, 0.0))
        right = t_dir.cross(fwd).normalized()
        fwd = right.cross(t_dir).normalized()

        stations = [(0.0, 1.0, 1.0), (0.55, 0.52, 0.78)]
        verts = [p0 - t_dir * 0.016]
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


# ---------------------------------------------------------------------------
# Build Puffpet (gem_grinner) Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_gem_grinner_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, strictly disjoint rectangles in [0.01,0.99])
    # =========================================================================
    # HERO PUFFBALL BODY gets a huge 620 x 520 px canvas for crisp starburst face mask & berry grin!
    r_body = reg(AtlasRect("puff_body", "puff_body", 0.010, 0.470, 0.630, 0.990))

    # Right top (u in [0.642, 0.990], v in [0.470, 0.990]): Giant Tail Gem Orb + Striped Tail + Collar Belt
    r_tail_orb = reg(AtlasRect("tail_gem_orb", "tail_gem_orb", 0.642, 0.735, 0.990, 0.990))
    r_tail = reg(AtlasRect("striped_tail", "striped_tail", 0.642, 0.595, 0.990, 0.725))
    r_collar = reg(AtlasRect("collar_belt", "plum_trim", 0.642, 0.470, 0.990, 0.585))

    # Bottom half (v in [0.010, 0.455]):
    # 2 Eye Bezels + 2 Eye Gems (u in [0.010, 0.340], v in [0.240, 0.455])
    r_bez_l = reg(AtlasRect("eye_bezel_l", "plum_trim", 0.010, 0.352, 0.165, 0.455))
    r_bez_r = reg(AtlasRect("eye_bezel_r", "plum_trim", 0.175, 0.352, 0.335, 0.455))
    r_eye_l = reg(AtlasRect("eye_gem_l", "pink_gem", 0.010, 0.240, 0.165, 0.342))
    r_eye_r = reg(AtlasRect("eye_gem_r", "pink_gem", 0.175, 0.240, 0.335, 0.342))

    # 8 Belly-Collar Faceted Pink Gems (u in [0.348, 0.720], v in [0.240, 0.455], 4x2)
    belt_gem_rects = build_grid_rects("belt_gem", "pink_gem", 8, cols=4, rows=2,
                                      u0=0.348, v0=0.240, u1=0.720, v1=0.455, pad=0.003)
    atlas.extend(belt_gem_rects)

    # 7 Sharp Cream Grin Fangs (u in [0.732, 0.990], v in [0.240, 0.455], 4x2)
    fang_rects = build_grid_rects("fang", "cream_tip", 7, cols=4, rows=2,
                                  u0=0.732, v0=0.240, u1=0.990, v1=0.455, pad=0.003)
    atlas.extend(fang_rects)

    # 6 Splayed Dangling Legs (u in [0.010, 0.990], v in [0.010, 0.228], 6x1)
    leg_rects = build_grid_rects("leg", "puff_leg", 6, cols=6, rows=1,
                                 u0=0.010, v0=0.010, u1=0.990, v1=0.228, pad=0.004)
    atlas.extend(leg_rects)

    # =========================================================================
    # 1. PLUMP MATTE PUFFBALL BODY (Z = 0.25 to 0.84, centered slightly right!)
    # =========================================================================
    body_ctr = Vector((0.062, -0.015, 0.545))
    body_rx, body_ry, body_rz = 0.328, 0.312, 0.290
    mb.add_sphere(
        "puff_body", "puff_body",
        center=body_ctr, radii_xyz=(body_rx, body_ry, body_rz),
        segs=26, rings=14, rect=r_body, smooth=True,
    )

    def surf_pt(dx: float, dy: float, dz: float, scale: float = 1.0) -> Vector:
        d = Vector((dx, dy, dz)).normalized()
        return body_ctr + Vector((d.x * body_rx * scale, d.y * body_ry * scale, d.z * body_rz * scale))

    # =========================================================================
    # 2. TWO BIG FACETED GLOWING PINK GEM EYES IN BEVELED PLUM OCTAGONAL BEZELS
    # =========================================================================
    # Matching gem_grinner.jpg: expressive wide-set octagonal pink crystal gems in sleek dark-plum rims!
    eye_dirs = [
        ("l", Vector((-0.36, -0.91, 0.22)).normalized()),
        ("r", Vector(( 0.36, -0.91, 0.22)).normalized()),
    ]
    for (side, ed), r_bez, r_gem in zip(eye_dirs, (r_bez_l, r_bez_r), (r_eye_l, r_eye_r)):
        ep = surf_pt(ed.x, ed.y, ed.z, scale=0.980)
        q_rot = Vector((0.0, 0.0, 1.0)).rotation_difference(ed).to_euler()
        # Sleek beveled octagonal dark-plum bezel setting framing the crystal gem!
        mb.add_torus(
            f"eye_bezel_{side}", "plum_trim", ep,
            major_r=0.070, minor_r=0.017, segs_u=8, segs_v=6,
            rect=r_bez, rot_euler=q_rot, scale_xyz=(1.0, 1.0, 0.90), smooth=False,
        )
        # Gleaming flat-shaded brilliant-cut pink crystal eye gem!
        mb.add_cut_gem(
            f"eye_gem_{side}", "pink_gem",
            center=ep - ed * 0.002, outward_dir=ed,
            radius=0.066, depth=0.028, n_sides=8, rect=r_gem,
            table_ratio=0.52, back_depth=0.032,
        )

    # =========================================================================
    # 3. SEVEN CRISP SCULPTED 3D CREAM SAWTOOTH FANGS ALONG THE WIDE CHEEKY GRIN!
    # =========================================================================
    # Wide upturned crescent grin spanning front lower face (fx in [-0.52, +0.52])!
    # Every fang root sits cleanly inside puff_body (scale=0.92) while its tip projects outside
    # the curved face surface at the tip's elevation (scale=1.045) -> guaranteed BVH contact!
    upper_f = [
        (-0.35, -0.04, 0.19, 0.024),
        (-0.12, -0.09, 0.22, 0.028),
        ( 0.12, -0.09, 0.22, 0.028),
        ( 0.35, -0.04, 0.19, 0.024),
    ]
    for i, (fx, fz, dfz, fw) in enumerate(upper_f):
        fy = -math.sqrt(max(0.05, 1.0 - fx * fx - fz * fz))
        tfz = fz - dfz
        tfy = -math.sqrt(max(0.05, 1.0 - fx * fx - tfz * tfz))
        bp = surf_pt(fx, fy, fz, scale=0.92)
        tp = surf_pt(fx, tfy, tfz, scale=1.045)
        mb.add_fang(f"fang_up_{i}", "cream_tip", bp, tp, half_w=fw, half_t=0.016, rect=fang_rects[i])

    lower_f = [
        (-0.24, -0.36, 0.18, 0.024),
        ( 0.00, -0.43, 0.21, 0.027),
        ( 0.24, -0.36, 0.18, 0.024),
    ]
    for i, (fx, fz, dfz, fw) in enumerate(lower_f):
        fy = -math.sqrt(max(0.05, 1.0 - fx * fx - fz * fz))
        tfz = fz + dfz
        tfy = -math.sqrt(max(0.05, 1.0 - fx * fx - tfz * tfz))
        bp = surf_pt(fx, fy, fz, scale=0.92)
        tp = surf_pt(fx, tfy, tfz, scale=1.045)
        mb.add_fang(f"fang_lo_{i}", "cream_tip", bp, tp, half_w=fw, half_t=0.016, rect=fang_rects[4 + i])

    # =========================================================================
    # 4. JEWELED PLUM COLLAR BELT + 8 FACETED PINK CRYSTAL BELT GEMS (360 DEG!)
    # =========================================================================
    collar_z = 0.336
    collar_ctr = Vector((body_ctr.x, body_ctr.y, collar_z))
    collar_r = 0.258
    mb.add_torus(
        "collar_belt", "plum_trim", collar_ctr,
        major_r=collar_r, minor_r=0.032, segs_u=22, segs_v=6,
        rect=r_collar, scale_xyz=(1.02, 0.98, 1.32), smooth=True,
    )

    n_bgems = 8
    for i in range(n_bgems):
        # Symmetrical around front (-Y) so 4-5 faceted pink gems gleam from 3/4 & Front!
        ang = -math.pi * 0.5 + 2.0 * math.pi * ((i + 0.5) / n_bgems)
        gx = collar_ctr.x + (collar_r + 0.020) * 1.02 * math.cos(ang)
        gy = collar_ctr.y + (collar_r + 0.020) * 0.98 * math.sin(ang)
        out_dir = Vector((math.cos(ang), math.sin(ang), -0.14)).normalized()
        mb.add_cut_gem(
            f"belt_gem_{i}", "pink_gem",
            center=(gx, gy, collar_z - 0.002), outward_dir=out_dir,
            radius=0.046, depth=0.026, n_sides=8, rect=belt_gem_rects[i],
            table_ratio=0.54, back_depth=0.032,
        )

    # =========================================================================
    # 5. SIX SPLAYED MAUVE LEGS WITH CHUNKY FACETED CREAM DIAMOND-BUD TIPS (Z=0!)
    # =========================================================================
    # Shorter, wider-splayed radially outward, flaring into bold faceted cream diamond claws
    # matching gem_grinner.jpg & collectibles.glb (~1.00 x 0.68 x 0.94 footprint)!
    leg_specs = [
        # (angle_deg_from_+X, reach_r, z_tip, mid_arch_r)
        (-152.0, 0.380, 0.135, 0.285),  # far-left rear-splayed leg
        (-120.0, 0.345, 0.045, 0.265),  # mid-left splayed leg
        ( -86.0, 0.295, 0.000, 0.235),  # front-left grounded hero leg (Z=0!)
        ( -42.0, 0.340, 0.000, 0.255),  # front-right grounded hero leg (Z=0!)
        (  -4.0, 0.415, 0.115, 0.310),  # far-right splayed leg (gives crisp W=1.00!)
        (  96.0, 0.275, 0.020, 0.220),  # rear-center stabilizing leg
    ]
    for i, (deg, r_end, z_end, r_mid) in enumerate(leg_specs):
        rad_a = math.radians(deg)
        ca, sa = math.cos(rad_a), math.sin(rad_a)
        p0 = Vector((collar_ctr.x + ca * 0.175, collar_ctr.y + sa * 0.175, collar_z + 0.015))
        p1 = Vector((collar_ctr.x + ca * r_mid, collar_ctr.y + sa * r_mid, 0.245))
        p2 = Vector((collar_ctr.x + ca * (r_mid + 0.45 * (r_end - r_mid)), collar_ctr.y + sa * (r_mid + 0.45 * (r_end - r_mid)), 0.56 * 0.245 + 0.44 * (z_end + 0.030)))
        p3 = Vector((collar_ctr.x + ca * (r_mid + 0.78 * (r_end - r_mid)), collar_ctr.y + sa * (r_mid + 0.78 * (r_end - r_mid)), 0.26 * 0.245 + 0.74 * (z_end + 0.030)))
        p4 = Vector((collar_ctr.x + ca * r_end, collar_ctr.y + sa * r_end, z_end + 0.024))
        # Tapered mauve stem flaring sharply into a bold faceted cream diamond-bud tip!
        mb.add_tube(
            f"leg_{i}", "puff_leg",
            [p0, p1, p2, p3, p4],
            radii=[0.036, 0.028, 0.034, 0.056, 0.022],
            segs=6, rect=leg_rects[i], smooth=False, end_cap_scale=1.10,
        )

    # =========================================================================
    # 6. SWEEPING STRIPED TAIL + GIANT FACETED GLOWING PINK GEM-POMPOM (-X!)
    # =========================================================================
    # Sweeps gracefully out-left (-X) and UP to Z ~ 0.93 matching gem_grinner.jpg & collectibles.glb!
    tail_pts = [
        (body_ctr.x - 0.240, body_ctr.y + 0.055, 0.485),  # rooted deep inside puffball flank
        (body_ctr.x - 0.355, body_ctr.y + 0.085, 0.515),
        (body_ctr.x - 0.450, body_ctr.y + 0.095, 0.595),
        (body_ctr.x - 0.485, body_ctr.y + 0.090, 0.705),
        (body_ctr.x - 0.460, body_ctr.y + 0.080, 0.790),
    ]
    tail_rads = [0.048, 0.037, 0.032, 0.030, 0.038]
    mb.add_tube("striped_tail", "striped_tail", tail_pts, tail_rads, segs=8, rect=r_tail, smooth=True)

    # Giant gleaming flat-shaded faceted hot-pink crystal gem orb at the tip of the tail!
    orb_ctr = Vector((body_ctr.x - 0.448, body_ctr.y + 0.078, 0.850))
    mb.add_sphere(
        "tail_gem_orb", "tail_gem_orb",
        center=orb_ctr, radii_xyz=(0.122, 0.118, 0.122),
        segs=12, rings=7, rect=r_tail_orb,
        rot_euler=(math.radians(-12), math.radians(-18), 0.0),
        smooth=False,  # crisp faceted crystal orb matching gem_grinner.jpg!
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
#   Matte Fluffy Lavender Puffball + Cream Starburst Face Mask + Berry Grin,
#   Striped Tail, Cream-Tipped Legs, Satin Plum Trim, Glowing Faceted Pink Gems!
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.tile(np.array([0.62, 0.44, 0.68], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.86
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "puff_body":
            # Authentic warm dusty lavender-mauve fluffy puffball + BIG bold jagged warm-cream starburst
            # face mask + wide upturned dark-berry / rosy-magenta cheeky grin (matching gem_grinner.jpg!)
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)  # -1 left, +1 right
            sy = np.sin(phi) * np.sin(theta)  # -1 front, +1 back
            sz = np.cos(phi)                  # +1 top, -1 bottom

            # Soft organic mottled plush fleece (no regular knit grid!)
            mottle = _smooth_noise_2d(lu * 1.4, lv * 1.2, seed=101, freq_u=5.0, freq_v=5.0)
            fuzz = _smooth_noise_2d(lu * 2.2, lv * 1.6, seed=102, freq_u=22.0, freq_v=22.0)
            h_puff = np.clip(0.60 * mottle + 0.40 * fuzz, 0.0, 1.0)

            # Warm dusty lavender-mauve / lilac-taupe body palette matching gem_grinner.jpg!
            zenith_lift = np.clip(0.5 + 0.5 * sz, 0.0, 1.0)
            lav_lo = np.array([0.36, 0.22, 0.39], dtype=np.float32)
            lav_hi = np.array([0.65, 0.48, 0.67], dtype=np.float32)
            cream_lo = np.array([0.76, 0.65, 0.52], dtype=np.float32)
            cream_hi = np.array([0.96, 0.90, 0.78], dtype=np.float32)

            puff_t = np.clip(0.55 * h_puff + 0.45 * zenith_lift, 0.0, 1.0)
            c_lav = lav_lo[None, None, :] * (1.0 - puff_t[:, :, None]) + lav_hi[None, None, :] * puff_t[:, :, None]
            c_cream = cream_lo[None, None, :] * (1.0 - puff_t[:, :, None]) + cream_hi[None, None, :] * puff_t[:, :, None]

            # HUGE dramatic jagged spiky starburst face mask radiating up to forehead & out to cheeks!
            ang_f = np.arctan2(sz - 0.02, sx)
            r_f = np.sqrt((sx * 0.90) ** 2 + ((sz - 0.02) * 0.96) ** 2)
            # Subtle radial brushed fur streaks inside the starburst
            fur_ray = 0.5 + 0.5 * np.sin(24.0 * ang_f + 3.0 * mottle)
            c_cream = c_cream * (0.93 + 0.07 * fur_ray[:, :, None])
            # 11 long bold irregular triangular star spikes radiating outward (matching gem_grinner.jpg!)
            star_wave = 0.21 * (np.abs(np.cos(5.5 * ang_f + 0.16)) ** 1.35) + 0.06 * np.sin(11.0 * ang_f - 0.3)
            r_thresh = 0.64 + star_wave
            front_hemi = np.clip((-sy - 0.02) / 0.14, 0.0, 1.0)
            face_blend = np.clip((r_thresh - r_f) / 0.022, 0.0, 1.0) * front_hemi

            col = c_lav * (1.0 - face_blend[:, :, None]) + c_cream * face_blend[:, :, None]
            ao_p = np.clip(0.84 + 0.16 * puff_t, 0.74, 1.0)
            rough_p = np.clip(0.92 - 0.06 * h_puff, 0.84, 0.95)
            emi_p = np.zeros_like(col)

            # Wide Cheeky Upturned Crescent Grin (dark berry upper cavern + vivid rosy-pink tongue glow!)
            u_m = sx / 0.52
            z_top_lip = -0.10 + 0.12 * (u_m * u_m)
            z_bot_lip = -0.44 + 0.44 * (u_m * u_m)
            d_top = np.clip((z_top_lip - sz) / 0.014, 0.0, 1.0)
            d_bot = np.clip((sz - z_bot_lip) / 0.014, 0.0, 1.0)
            d_side = np.clip((1.0 - np.abs(u_m)) / 0.05, 0.0, 1.0)
            mouth_m = d_top * d_bot * d_side * (sy < -0.48).astype(np.float32)

            # Crisp dark berry-plum lip outline + warm rosy-magenta lower tongue crescent!
            t_tongue = np.clip((z_top_lip - sz) / np.maximum(0.05, z_top_lip - z_bot_lip), 0.0, 1.0)
            dark_berry = np.array([0.16, 0.04, 0.12], dtype=np.float32)
            glow_rose = np.array([0.84, 0.16, 0.52], dtype=np.float32)
            tongue_w = np.clip((t_tongue - 0.35) / 0.55, 0.0, 1.0) ** 1.2
            mouth_col = dark_berry[None, None, :] * (1.0 - tongue_w[:, :, None]) + glow_rose[None, None, :] * tongue_w[:, :, None]

            col = col * (1.0 - mouth_m[:, :, None]) + mouth_col * mouth_m[:, :, None]
            ao_p = ao_p * (1.0 - 0.45 * mouth_m) + 0.45 * mouth_m * tongue_w
            rough_p = rough_p * (1.0 - 0.38 * mouth_m) + 0.40 * mouth_m
            emi_p = mouth_col * (0.18 * mouth_m * tongue_w)[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(ao_p, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = rough_p  # crisp matte velvety cloud-puff!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_puff * (1.0 - 0.7 * mouth_m), strength=1.6)
            emi[y0:y1, x0:x1] = np.clip(emi_p, 0.0, 0.25)

        elif rect.role == "pink_gem":
            # Gleaming brilliant-cut faceted hot-pink / magenta crystal gem (eyes & 8 belt gems!)
            facet_shimmer = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 8.0)
            table_glow = np.clip((lv - 0.65) / 0.35, 0.0, 1.0)
            crown_band = np.exp(-((lv - 0.66) / 0.16) ** 2)

            deep_mag = np.array([0.62, 0.03, 0.42], dtype=np.float32)
            vivid_pink = np.array([0.99, 0.14, 0.68], dtype=np.float32)
            hot_table = np.array([1.00, 0.88, 0.98], dtype=np.float32)

            col = deep_mag[None, None, :] * (1.0 - 0.72 * np.clip(lv * 1.25, 0.0, 1.0)[:, :, None]) + \
                  vivid_pink[None, None, :] * (0.72 * np.clip(lv * 1.25, 0.0, 1.0)[:, :, None])
            col = col * (1.0 - 0.38 * (crown_band * facet_shimmer)[:, :, None]) + hot_table[None, None, :] * (0.38 * (crown_band * facet_shimmer)[:, :, None])
            col = col * (1.0 - 0.84 * (table_glow ** 1.35)[:, :, None]) + hot_table[None, None, :] * (0.84 * (table_glow ** 1.35)[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # Mirror-glossy cut crystal gem!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi_fac = np.clip(0.32 + 0.58 * table_glow + 0.24 * crown_band * facet_shimmer, 0.0, 0.96)
            emi[y0:y1, x0:x1] = np.clip(col * emi_fac[:, :, None], 0.0, 0.96)

        elif rect.role == "tail_gem_orb":
            # Giant flat-shaded faceted hot-pink crystal tail orb cupped in a bold jagged cream calyx!
            fuzz = _smooth_noise_2d(lu * 1.8, lv * 1.8, seed=210, freq_u=10.0, freq_v=10.0)
            calyx_edge = 0.34 + 0.13 * np.abs(np.cos(math.pi * lu * 5.0))
            is_calyx = np.clip((calyx_edge - lv) / 0.022, 0.0, 1.0)

            cream_c = np.array([0.92, 0.84, 0.71], dtype=np.float32) * (0.88 + 0.12 * fuzz[:, :, None])
            facet_v = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 12.0 + lv * 3.5))
            mag_lo = np.array([0.82, 0.04, 0.55], dtype=np.float32)
            mag_hi = np.array([1.00, 0.26, 0.82], dtype=np.float32)
            sparkle = np.array([1.00, 0.86, 0.98], dtype=np.float32)

            gem_c = mag_lo[None, None, :] * (1.0 - (0.55 * lv + 0.30 * facet_v)[:, :, None]) + \
                    mag_hi[None, None, :] * (0.55 * lv + 0.30 * facet_v)[:, :, None]
            top_glint = np.clip((lv - 0.65) / 0.35, 0.0, 1.0) * (0.45 + 0.55 * facet_v)
            gem_c = gem_c * (1.0 - 0.60 * top_glint[:, :, None]) + sparkle[None, None, :] * (0.60 * top_glint[:, :, None])

            col = gem_c * (1.0 - is_calyx[:, :, None]) + cream_c * is_calyx[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.10 * is_calyx, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.07 * (1.0 - is_calyx) + 0.86 * is_calyx
            orm[y0:y1, x0:x1, 2] = 0.08 * (1.0 - is_calyx)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(gem_c * (0.46 + 0.36 * top_glint[:, :, None]) * (1.0 - is_calyx[:, :, None]), 0.0, 0.92)

        elif rect.role == "striped_tail":
            # Alternating dusty mauve-lavender and warm-cream rings along the sweeping tail!
            fuzz = _smooth_noise_2d(lu * 1.6, lv, seed=310, freq_u=12.0, freq_v=10.0)
            stripe_w = np.sin(2.0 * math.pi * lu * 3.5)
            is_cream = np.clip((stripe_w + 0.08) / 0.16, 0.0, 1.0)
            lav = np.array([0.52, 0.36, 0.54], dtype=np.float32) * (0.86 + 0.14 * fuzz[:, :, None])
            crm = np.array([0.92, 0.85, 0.72], dtype=np.float32) * (0.88 + 0.12 * fuzz[:, :, None])
            alb[y0:y1, x0:x1] = lav * (1.0 - is_cream[:, :, None]) + crm * is_cream[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * fuzz, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(fuzz, strength=1.5)

        elif rect.role == "puff_leg":
            # Dusty mauve-lavender leg stem with bold zig-zag cuff into large faceted warm-cream diamond tip!
            fuzz = _smooth_noise_2d(lu * 1.6, lv * 1.4, seed=410 + idx, freq_u=10.0, freq_v=10.0)
            zig = 0.50 + 0.07 * np.abs(np.cos(math.pi * lv * 5.0))
            is_tip = np.clip((lu - zig) / 0.025, 0.0, 1.0)
            lav = np.array([0.52, 0.36, 0.54], dtype=np.float32) * (0.84 + 0.16 * fuzz[:, :, None])
            crm = np.array([0.93, 0.86, 0.72], dtype=np.float32) * (0.86 + 0.14 * fuzz[:, :, None])
            alb[y0:y1, x0:x1] = lav * (1.0 - is_tip[:, :, None]) + crm * is_tip[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * fuzz, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88 * (1.0 - 0.16 * is_tip)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(fuzz, strength=1.4)

        elif rect.role == "plum_trim":
            # Deep satin dusty-plum beveled eye bezels & belly jewel collar!
            n_t = _smooth_noise_2d(lu, lv, seed=510 + idx, freq_u=8.0, freq_v=8.0)
            lo = np.array([0.30, 0.15, 0.27], dtype=np.float32)
            hi = np.array([0.48, 0.26, 0.42], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - n_t[:, :, None]) + hi[None, None, :] * n_t[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * n_t, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.16
            nrm[y0:y1, x0:x1] = _height_to_normal(n_t, strength=1.1)

        elif rect.role == "cream_tip":
            # Crisp bright cream-ivory grinning sawtooth fangs!
            n_f = _smooth_noise_2d(lu, lv, seed=610 + idx, freq_u=8.0, freq_v=8.0)
            lo = np.array([0.85, 0.78, 0.65], dtype=np.float32)
            hi = np.array([0.98, 0.95, 0.88], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - (0.5 * lv + 0.5 * n_f)[:, :, None]) + hi[None, None, :] * (0.5 * lv + 0.5 * n_f)[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * lv, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.36
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_f, strength=0.9)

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
# Single OPAQUE PBR Material (M_GemGrinner)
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
    bsdf.inputs["Emission Strength"].default_value = 0.85

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (gem_grinner.jpg)
#   Col 2: Matched 3/4 (front-left 3/4 matching gem_grinner.jpg!)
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

    world = bpy.data.worlds.new("GemGrinner_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.43, 0.48, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.15), t, 150.0, 1.5, (1.0, 0.98, 0.99))
    add_area_light("Fill_FR", ( 1.95, -1.75, 1.45), t,  94.0, 1.9, (0.96, 0.95, 1.0))
    add_area_light("Rim_BL",  (-1.45,  2.25, 1.90), t, 125.0, 1.6, (1.0, 0.94, 0.99))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.35), t,  92.0, 1.6, (0.97, 0.95, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="gem_grinner_proof_"))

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

    # Matched 3/4 (front-left 3/4 matching gem_grinner.jpg!)
    im_3q = render_view("matched_3q", (-1.05, -1.62, 0.72), (0.0, 0.0, 0.46), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.48), (0.0, 0.0, 0.46), lens=50.0)
    # Side / Back 3/4 Profile (showing striped tail, giant pink crystal orb, 360-deg jeweled collar & legs!)
    im_side_back = render_view("side_back", (1.28, 1.48, 0.62), (0.0, 0.0, 0.46), lens=48.0)

    # BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original collectibles.glb | RIGHT = New Sculpt
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    for o in list(bpy.data.objects):
        if o.name != "gem_grinner":
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects["gem_grinner"]
    orig_obj.name = "gem_grinner_orig"
    orig_mat = bpy.data.materials.new("Orig_GG_VCol")
    orig_mat.use_nodes = True
    ont = orig_mat.node_tree
    obsdf = ont.nodes.get("Principled BSDF")
    if orig_obj.data.color_attributes:
        ca = ont.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = orig_obj.data.color_attributes[0].name
        ont.links.new(ca.outputs["Color"], obsdf.inputs["Base Color"])
    obsdf.inputs["Roughness"].default_value = 0.62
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
    orig_obj.rotation_euler = (0.0, 0.0, 0.22)

    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.22)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.90, 0.06), color_rgb=(0.20, 0.16, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.90, 0.06), color_rgb=(0.13, 0.10, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.56, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.15, 0.12, 0.20), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(30, 16, 34), outline=(218, 96, 178))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 240, 250), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (gem_grinner.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (26, 16, 32))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(40, 22, 48))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 86, 172), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Puffpet (gem_grinner, Gallery #32, Prism Play) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 242, 252), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(220, 186, 218), font=f_sub)

    row_meta = [
        ("COLOR", (126, 38, 104), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 240, 250, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(48, 28, 56))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 236, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(140, 82, 134), width=1)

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

    print("[1/6] Building clean low-poly Puffpet (gem_grinner) mesh...")
    obj, atlas, shells_info = build_gem_grinner_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 gem_grinner.glb...")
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
        "display_name": "Puffpet",
        "gallery_source_id": 32,
        "department": "Prism Play",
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
            "original_collectibles_glb_note": "Original collectibles.glb gem_grinner was vertex-color-only with 0 UVs, 907 welded non-manifold/boundary edges, 23.7% inward normals, 23 fragmented components, and 1 floating fragment.",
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
