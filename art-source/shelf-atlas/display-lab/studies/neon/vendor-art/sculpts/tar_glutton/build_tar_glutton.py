#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Pitch Glug (tar_glutton, Gallery Source #53, Goo)
Source pack: scenery/station.glb (max_m: 0.443, 15,700 raw tris, glass_nodes: 0)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for tar_glutton:
  - Target budget: ~2,400-3,600 tris (~79% raw reduction vs 15,700 packed tris in station.glb!)
  - 1 OPAQUE PBR material (M_TarGlutton), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with strict 6px UV gutter dilation (zero material seam bleed!)
  - Exact root node name: "tar_glutton"
  - Exact node extras: {"model": "tar_glutton", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Explicit outward cap winding verification on all flat soles, cauldron base, belts & lathed vessels!
  - Matches tar_glutton.jpg & station.glb footprint (~0.93 x 0.64 x 1.00):
      1. Hulking lumpy satin lavender-mauve ogre-brute body, bulging right arm with clenched tar-dripping fist,
         left arm with hammered iron bicep cuff gripping the cauldron rim, and sturdy grounded legs/feet
      2. Eight glowing amber-orange cat-slit eyes clustered across the brow + glossy tar tears +
         gaping fanged maw spewing a thick glossy black-amber viscous tar torrent directly into the cauldron
      3. Weathered brown leather shoulder harness, forged iron center O-ring, waist belt & leather loincloth
      4. Hammered 3-legged cast-iron cauldron overflowing with mirror-glossy pitch-black boiling tar,
         5 glowing amber-gold boiling bubbles, and thick tar spill drips (contact_components == 1!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tar_glutton"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tar_glutton.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "tar_glutton"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TarGlutton"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 15700
ORIG_DIMS_BLENDER = [0.93191, 0.64010, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Strict >= 7px Gutter + 6px Bleed Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.007,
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
        meta = meta_fn(i) if meta_fn else {"index": i}
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder with Explicit Outward Cap Winding Checks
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True,
                   verify_caps: bool = False):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        if verify_caps:
            # Explicitly verify cap winding: bottom-most pole faces must point outward (-Z or away from centroid)!
            ctr = sum(local_verts, Vector((0.0, 0.0, 0.0))) / len(local_verts)
            for a, b, c in local_tris:
                va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
                fn = (vb - va).cross(vc - va)
                assert fn.length > 1e-12, f"Degenerate cap face in {name}"
                fc = (va + vb + vc) / 3.0
                if fc.z < ctr.z - 0.5 * (max(v.z for v in local_verts) - min(v.z for v in local_verts)) * 0.65:
                    # Near bottom sole/base: face normal must align outward (dot with (fc - ctr) > 0)!
                    assert fn.normalized().dot((fc - ctr).normalized()) > 0.05, f"Inverted bottom cap in {name}!"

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

    def add_sphere(self, name: str, role: str, center, radii_xyz, segs: int, rings: int,
                   rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth: bool = True,
                   lumpy_amp: float = 0.0, lumpy_seed: int = 0,
                   flat_sole_z: float | None = None):
        """UV ellipsoid with optional organic lumpy skin modulation & verified flat-bottom sole cap."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz

        def mod_r(dx, dy, dz):
            if lumpy_amp <= 0.0:
                return 1.0
            ph = lumpy_seed * 1.73
            w = (math.sin(3.0 * dx + 2.5 * dz + ph) * math.cos(3.0 * dy - 2.0 * dz + ph * 0.7)
                 + 0.5 * math.sin(6.0 * dx - 5.0 * dy + ph * 1.3))
            return 1.0 + lumpy_amp * w

        def place(p_local):
            wp = c + (R @ p_local)
            if flat_sole_z is not None and wp.z < flat_sole_z:
                wp.z = flat_sole_z
            return wp

        verts = [place(Vector((0.0, 0.0, rz * mod_r(0, 0, 1)))),
                 place(Vector((0.0, 0.0, -rz * mod_r(0, 0, -1))))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                dx, dy, dz = sp * math.cos(theta), sp * math.sin(theta), cp
                m = mod_r(dx, dy, dz)
                p = Vector((dx * rx * m, dy * ry * m, dz * rz * m))
                row.append(len(verts))
                verts.append(place(p))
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth,
                        verify_caps=(flat_sole_z is not None))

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
                 ref_dir=(0.0, -1.0, 0.0), start_cap: float = 0.65, end_cap: float = 0.75):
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
        ref = Vector(ref_dir)
        if abs(t0.dot(ref.normalized())) > 0.90:
            ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.85 else Vector((1.0, 0.0, 0.0))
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
        t_s, _, _ = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * start_cap))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * aspect_b)) * ri)
            rings_idx.append(row)

        t_e, _, _ = frames[-1]
        r_e = rads[-1]
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * end_cap))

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

    def add_lathe_vessel(self, name: str, role: str, center, axis_dir,
                         profile_zr: list[tuple[float, float]], segs: int,
                         rect: AtlasRect, smooth: bool = True):
        """Closed revolved vessel with explicitly verified outward cap winding!"""
        c = Vector(center)
        ax = Vector(axis_dir).normalized()
        up_h = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.90 else Vector((1.0, 0.0, 0.0))
        right = up_h.cross(ax).normalized()
        fwd = ax.cross(right).normalized()

        z0, _ = profile_zr[0]
        z1, _ = profile_zr[-1]
        verts = [c + ax * z0, c + ax * z1]
        ring_ids = []
        for z, rr in profile_zr[1:-1]:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                pt = c + ax * z + (right * math.cos(th) + fwd * math.sin(th)) * rr
                row.append(len(verts))
                verts.append(pt)
            ring_ids.append(row)

        n_r = len(ring_ids)
        tot = n_r + 1
        tris = []
        uvs = []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], 1))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth, verify_caps=True)

    def add_fang(self, name: str, role: str, base_center, tip_pos,
                 half_w: float, half_t: float, rect: AtlasRect):
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        fwd = Vector((0.0, -1.0, 0.0))
        right = t_dir.cross(fwd)
        if right.length < 1e-5:
            right = t_dir.cross(Vector((1.0, 0.0, 0.0)))
        right.normalize()
        fwd = right.cross(t_dir).normalized()

        stations = [(0.0, 1.0, 1.0), (0.55, 0.52, 0.72)]
        verts = [p0 - t_dir * 0.015]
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
# Build Pitch Glug (tar_glutton) Geometry + Clean 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_tar_glutton_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top-left (u in [0.010, 0.506], v in [0.510, 0.990]):
    #   Hero Ogre Head (with gaping dark maw!) + Hulking Torso + 2 Arms + 2 Hands (3x2 grid!)
    skin_main = build_grid_rects("skin_main", "ogre_skin", 6, cols=3, rows=2,
                                 u0=0.010, v0=0.508, u1=0.506, v1=0.990, pad=0.007)
    skin_main[0].role = "ogre_head"  # paints gaping dark tar-rimmed maw + lumpy brow skin!
    atlas.extend(skin_main)

    # Top-right (u in [0.514, 0.990], v in [0.510, 0.990]):
    #   8 Glowing Amber Cat-Slit Eyes (4x2 top) + 6 Fangs + 5 Boiling Amber Bubbles (bottom)
    eye_rects = build_grid_rects("amber_eye", "amber_eye", 8, cols=4, rows=2,
                                 u0=0.514, v0=0.752, u1=0.990, v1=0.990, pad=0.007)
    atlas.extend(eye_rects)
    fang_rects = build_grid_rects("fang", "fang_flesh", 6, cols=6, rows=1,
                                  u0=0.514, v0=0.630, u1=0.990, v1=0.742, pad=0.006)
    atlas.extend(fang_rects)
    bubble_rects = build_grid_rects("bubble", "amber_bubble", 5, cols=5, rows=1,
                                    u0=0.514, v0=0.508, u1=0.990, v1=0.620, pad=0.007)
    atlas.extend(bubble_rects)

    # Mid-left (u in [0.010, 0.506], v in [0.258, 0.498]):
    #   2 Legs + 2 Feet + 3 Front Toes + 1 spare -> 4x2 grid (7 used!)
    skin_lower = build_grid_rects("skin_low", "ogre_skin", 7, cols=4, rows=2,
                                  u0=0.010, v0=0.258, u1=0.506, v1=0.498, pad=0.007)
    atlas.extend(skin_lower)

    # Mid-right (u in [0.514, 0.990], v in [0.258, 0.498]):
    #   4 Weathered Leather Pieces (2 shoulder straps + waist belt + loincloth) + 2 Iron Rings (cuff + O-ring)
    leather_rects = build_grid_rects("leather", "worn_leather", 4, cols=2, rows=2,
                                     u0=0.514, v0=0.258, u1=0.786, v1=0.498, pad=0.007)
    atlas.extend(leather_rects)
    iron_accent_rects = build_grid_rects("iron_acc", "cast_iron", 2, cols=1, rows=2,
                                         u0=0.796, v0=0.258, u1=0.990, v1=0.498, pad=0.007)
    atlas.extend(iron_accent_rects)

    # Bottom strip (v in [0.010, 0.248]):
    #   Left: Hammered Cast-Iron Cauldron (pot + rim + 3 tripod legs = 5 slots, 5x1)
    cauldron_rects = build_grid_rects("cauldron", "cast_iron", 5, cols=5, rows=1,
                                      u0=0.010, v0=0.010, u1=0.506, v1=0.248, pad=0.007)
    atlas.extend(cauldron_rects)

    #   Right: Mirror-Glossy Pitch-Black Tar (stream + cauldron pool + 3 fist drips + 3 pot drips + 2 eye tears = 10 slots, 5x2!)
    tar_rects = build_grid_rects("tar", "glossy_tar", 10, cols=5, rows=2,
                                 u0=0.514, v0=0.010, u1=0.990, v1=0.248, pad=0.006)
    atlas.extend(tar_rects)

    # =========================================================================
    # 1. HULKING LUMPY LAVENDER-MAUVE OGRE TORSO & 8-EYED FANGED HEAD
    # =========================================================================
    # Matches tar_glutton.jpg & station.glb exact hunched ogre-brute silhouette!
    torso_ctr = Vector((-0.075, 0.065, 0.560))
    mb.add_sphere(
        "torso_mass", "ogre_skin", torso_ctr,
        radii_xyz=(0.255, 0.215, 0.275), segs=16, rings=10,
        rect=skin_main[1], rot_euler=(math.radians(14), math.radians(-8), math.radians(-10)),
        smooth=True, lumpy_amp=0.055, lumpy_seed=11,
    )

    # Hunched lumpy head jutting forward-right over the boiling cauldron!
    head_ctr = Vector((0.032, -0.095, 0.725))
    head_rx, head_ry, head_rz = 0.188, 0.168, 0.168
    mb.add_sphere(
        "head_mass", "ogre_head", head_ctr,
        radii_xyz=(head_rx, head_ry, head_rz), segs=14, rings=9,
        rect=skin_main[0], rot_euler=(math.radians(10), math.radians(6), math.radians(12)),
        smooth=True, lumpy_amp=0.040, lumpy_seed=23,
    )

    def head_surf(dx, dy, dz, sc=1.0) -> Vector:
        d = Vector((dx, dy, dz)).normalized()
        R_h = Euler((math.radians(10), math.radians(6), math.radians(12)), "XYZ").to_matrix()
        return head_ctr + (R_h @ Vector((d.x * head_rx * sc, d.y * head_ry * sc, d.z * head_rz * sc)))

    # 8 GLOWING AMBER-ORANGE CAT-SLIT EYES in 3-tier brow honeycomb matching tar_glutton.jpg!
    # Row 0 (top apex): 1 center eye
    # Row 1 (upper-mid): 2 eyes flanking center
    # Row 2 (mid-brow): 2 eyes wide
    # Row 3 (lower-brow): 3 eyes right above fanged maw!
    eye_layout = [
        # (dx, dz, radius)
        ( 0.04,  0.55, 0.039),  # top center
        (-0.33,  0.46, 0.035),  # upper-left
        ( 0.39,  0.40, 0.034),  # upper-right
        (-0.14,  0.30, 0.038),  # mid-left
        ( 0.22,  0.25, 0.037),  # mid-right
        (-0.43,  0.16, 0.034),  # lower-left
        ( 0.02,  0.09, 0.041),  # lower-center hero eye!
        ( 0.43,  0.07, 0.033),  # lower-right
    ]
    for i, (ex, ez, erad) in enumerate(eye_layout):
        ey = -math.sqrt(max(0.08, 1.0 - ex * ex - ez * ez))
        ep = head_surf(ex, ey, ez, sc=0.98)
        out = (ep - head_ctr).normalized()
        q_eye = Vector((0.0, -1.0, 0.0)).rotation_difference(out).to_euler()
        mb.add_sphere(
            f"amber_eye_{i}", "amber_eye", ep,
            radii_xyz=(erad * 1.16, erad * 0.72, erad * 0.92),
            segs=8, rings=4, rect=eye_rects[i], rot_euler=q_eye, smooth=True,
        )

    # 6 crisp sculpted fleshy fangs ringing the upper gaping maw (roots deep inside head_mass!)
    fang_specs = [
        (-0.42, -0.14, 0.22, 0.017),
        (-0.22, -0.11, 0.26, 0.020),
        (-0.02, -0.10, 0.28, 0.021),
        ( 0.18, -0.11, 0.26, 0.020),
        ( 0.36, -0.15, 0.22, 0.017),
        (-0.28, -0.46, -0.20, 0.018),
    ]
    for i, (fx, fz, dfz, fw) in enumerate(fang_specs):
        fy = -math.sqrt(max(0.08, 1.0 - fx * fx - fz * fz))
        tfz = fz - dfz
        tfy = -math.sqrt(max(0.08, 1.0 - fx * fx - tfz * tfz))
        bp = head_surf(fx, fy, fz, sc=0.88)
        tp = head_surf(fx, tfy, tfz, sc=1.06)
        mb.add_fang(f"fang_{i}", "fang_flesh", bp, tp, half_w=fw, half_t=0.014, rect=fang_rects[i])

    # 2 glossy black tar tear streaks oozing down the cheeks from outer eye sockets!
    tear_l = [
        head_surf(-0.46, -0.78, 0.16, sc=0.92),
        head_surf(-0.56, -0.76, -0.05, sc=1.03),
        head_surf(-0.62, -0.72, -0.28, sc=1.04),
        head_surf(-0.64, -0.68, -0.46, sc=1.02),
    ]
    tear_r = [
        head_surf(0.45, -0.80, 0.08, sc=0.92),
        head_surf(0.54, -0.76, -0.14, sc=1.03),
        head_surf(0.58, -0.72, -0.34, sc=1.04),
        head_surf(0.60, -0.68, -0.52, sc=1.02),
    ]
    mb.add_tube("tar_tear_l", "glossy_tar", tear_l, [0.012, 0.010, 0.009, 0.013], segs=6, rect=tar_rects[8], smooth=True)
    mb.add_tube("tar_tear_r", "glossy_tar", tear_r, [0.012, 0.010, 0.009, 0.013], segs=6, rect=tar_rects[9], smooth=True)

    # =========================================================================
    # 2. BULGING RIGHT ARM + TAR-DRIPPING FIST & LEFT ARM + IRON BICEP CUFF
    # =========================================================================
    arm_r_pts = [
        (-0.215,  0.055, 0.735),  # giant hunched shoulder rooted in torso
        (-0.350,  0.025, 0.785),  # huge deltoid peak!
        (-0.410, -0.035, 0.665),  # bulging bicep
        (-0.398, -0.125, 0.545),  # thick forearm swinging forward
    ]
    mb.add_tube("arm_r", "ogre_skin", arm_r_pts, [0.122, 0.112, 0.098, 0.084], segs=8, rect=skin_main[2], smooth=True)
    fist_r_ctr = Vector((-0.375, -0.175, 0.505))
    mb.add_sphere("fist_r", "ogre_skin", fist_r_ctr, (0.094, 0.088, 0.086), 10, 6, skin_main[4],
                  smooth=True, lumpy_amp=0.06, lumpy_seed=31)

    # 3 glossy viscous black-amber tar drips hanging solidly from the clenched right fist!
    fist_drips = [
        [fist_r_ctr + Vector((-0.052, -0.020, -0.020)), fist_r_ctr + Vector((-0.062, -0.025, -0.095)), fist_r_ctr + Vector((-0.064, -0.025, -0.165))],
        [fist_r_ctr + Vector((-0.005, -0.035, -0.025)), fist_r_ctr + Vector((-0.008, -0.042, -0.090)), fist_r_ctr + Vector((-0.010, -0.042, -0.145))],
        [fist_r_ctr + Vector(( 0.042, -0.022, -0.020)), fist_r_ctr + Vector(( 0.046, -0.028, -0.075)), fist_r_ctr + Vector(( 0.048, -0.028, -0.118))],
    ]
    for i, dpts in enumerate(fist_drips):
        mb.add_tube(f"drip_fist_{i}", "glossy_tar", dpts, [0.018, 0.011, 0.016], segs=6, rect=tar_rects[2 + i], smooth=True)

    # Left arm (+X, viewer's right!) reaching down-forward to grip the hammered cauldron rim!
    arm_l_pts = [
        (0.140,  0.045, 0.680),  # shoulder root
        (0.285,  0.025, 0.645),  # broad left shoulder
        (0.355, -0.035, 0.545),  # iron-cuffed bicep!
        (0.345, -0.145, 0.435),  # forearm descending to cauldron rim
    ]
    mb.add_tube("arm_l", "ogre_skin", arm_l_pts, [0.105, 0.096, 0.088, 0.078], segs=8, rect=skin_main[3], smooth=True)
    # Hammered cast-iron bicep cuff aligned strictly perpendicular to the left arm segment!
    cuff_axis = (Vector(arm_l_pts[3]) - Vector(arm_l_pts[1])).normalized()
    q_cuff = Vector((0.0, 0.0, 1.0)).rotation_difference(cuff_axis).to_euler()
    mb.add_torus(
        "iron_cuff", "cast_iron", (0.352, -0.040, 0.542),
        major_r=0.088, minor_r=0.020, segs_u=12, segs_v=6,
        rect=iron_accent_rects[0], rot_euler=q_cuff,
        scale_xyz=(1.0, 1.0, 1.85), smooth=True,
    )
    hand_l_ctr = Vector((0.305, -0.215, 0.375))
    mb.add_sphere("hand_l", "ogre_skin", hand_l_ctr, (0.084, 0.088, 0.070), 10, 6, skin_main[5],
                  rot_euler=(math.radians(24), math.radians(-18), math.radians(14)),
                  smooth=True, lumpy_amp=0.06, lumpy_seed=41)

    # =========================================================================
    # 3. STURDY STUMPY OGRE LEGS + FLAT-SOLED GROUNDED FEET (EXACT Z = 0.000!)
    # =========================================================================
    leg_r_pts = [
        (-0.205,  0.055, 0.345),
        (-0.275, -0.010, 0.245),
        (-0.285, -0.055, 0.125),
        (-0.295, -0.075, 0.045),
    ]
    mb.add_tube("leg_r", "ogre_skin", leg_r_pts, [0.102, 0.094, 0.082, 0.072], segs=8, rect=skin_lower[0], smooth=True)
    mb.add_sphere(
        "foot_r", "ogre_skin", (-0.300, -0.105, 0.046),
        radii_xyz=(0.096, 0.118, 0.058), segs=10, rings=6,
        rect=skin_lower[2], rot_euler=(0.0, 0.0, math.radians(-18)),
        smooth=True, flat_sole_z=0.0,
    )
    for ti, tx_off in enumerate((-0.048, 0.002, 0.050)):
        mb.add_sphere(
            f"toe_r_{ti}", "ogre_skin", (-0.300 + tx_off, -0.205, 0.032),
            radii_xyz=(0.026, 0.032, 0.026), segs=8, rings=4,
            rect=skin_lower[4 + ti], smooth=True,
        )

    leg_l_pts = [
        (-0.020,  0.085, 0.340),
        (-0.055,  0.075, 0.220),
        (-0.072,  0.055, 0.115),
        (-0.082,  0.030, 0.045),
    ]
    mb.add_tube("leg_l", "ogre_skin", leg_l_pts, [0.098, 0.088, 0.076, 0.068], segs=8, rect=skin_lower[1], smooth=True)
    mb.add_sphere(
        "foot_l", "ogre_skin", (-0.082, 0.005, 0.046),
        radii_xyz=(0.088, 0.108, 0.058), segs=10, rings=6,
        rect=skin_lower[3], rot_euler=(0.0, 0.0, math.radians(8)),
        smooth=True, flat_sole_z=0.0,
    )

    # =========================================================================
    # 4. WEATHERED LEATHER HARNESS, PROUD IRON O-RING, WAIST BELT & LOINCLOTH
    # =========================================================================
    # Snug, smoothly arched leather suspender straps looping cleanly over shoulders & hugging back!
    strap_r_pts = [
        (-0.130, -0.158, 0.405),  # meets upper-left edge of iron O-ring cleanly!
        (-0.205, -0.130, 0.565),  # front chest climb
        (-0.185, -0.055, 0.725),  # smooth front-shoulder lead-in
        (-0.165,  0.055, 0.805),  # smooth shoulder crest
        (-0.155,  0.175, 0.745),  # smooth back lead-out hugging shoulder blade
        (-0.145,  0.225, 0.565),  # mid back
        (-0.135,  0.195, 0.355),  # anchored into rear waist belt!
    ]
    mb.add_tube("strap_r", "worn_leather", strap_r_pts, 0.042, segs=6, rect=leather_rects[0],
                aspect_b=0.42, smooth=False, ref_dir=(1.0, 0.0, 0.0))

    strap_l_pts = [
        (-0.068, -0.158, 0.405),  # meets upper-right edge of iron O-ring cleanly!
        ( 0.065, -0.110, 0.525),  # front chest climb
        ( 0.135, -0.015, 0.695),  # smooth front-shoulder lead-in
        ( 0.145,  0.085, 0.775),  # smooth shoulder crest
        ( 0.115,  0.185, 0.705),  # snug upper back hugging torso
        ( 0.085,  0.220, 0.525),  # mid back
        ( 0.050,  0.195, 0.355),  # anchored into rear waist belt!
    ]
    mb.add_tube("strap_l", "worn_leather", strap_l_pts, 0.040, segs=6, rect=leather_rects[1],
                aspect_b=0.42, smooth=False, ref_dir=(1.0, 0.0, 0.0))

    # Rugged leather waist belt wrapping snug around the lower belly!
    mb.add_torus(
        "waist_belt", "worn_leather", (-0.095, 0.045, 0.355),
        major_r=0.228, minor_r=0.026, segs_u=16, segs_v=6,
        rect=leather_rects[2], rot_euler=(math.radians(8), math.radians(-6), 0.0),
        scale_xyz=(1.02, 0.88, 1.45), smooth=True,
    )

    # Big forged iron O-ring buckle proudly visible at front-center of belly harness!
    mb.add_torus(
        "iron_ring", "cast_iron", (-0.102, -0.182, 0.370),
        major_r=0.064, minor_r=0.016, segs_u=12, segs_v=6,
        rect=iron_accent_rects[1], rot_euler=(math.radians(82), math.radians(-6), math.radians(14)),
        smooth=True,
    )

    # Rugged leather front loincloth flap hanging cleanly from the bottom of the iron O-ring!
    loin_pts = [
        (-0.106, -0.174, 0.322),
        (-0.116, -0.190, 0.235),
        (-0.122, -0.196, 0.145),
        (-0.125, -0.198, 0.085),
    ]
    mb.add_tube("loincloth", "worn_leather", loin_pts, [0.064, 0.086, 0.104, 0.112],
                segs=6, rect=leather_rects[3], aspect_b=0.22, smooth=False, ref_dir=(1.0, 0.0, 0.0),
                start_cap=0.35, end_cap=0.25)

    # =========================================================================
    # 5. HAMMERED 3-LEGGED CAST-IRON CAULDRON + BOILING TAR + VISCOUS POUR!
    # =========================================================================
    pot_ctr = Vector((0.235, -0.225, 0.198))
    pot_axis = Vector((-0.18, -0.06, 0.98)).normalized()
    mb.add_lathe_vessel(
        "cauldron_pot", "cast_iron", pot_ctr, pot_axis,
        profile_zr=[
            (-0.145, 0.000),  # rounded iron bottom pole
            (-0.125, 0.115),
            (-0.065, 0.175),  # fat hammered cauldron belly!
            ( 0.015, 0.182),
            ( 0.088, 0.158),  # neck constriction
            ( 0.122, 0.172),  # flared rim lip
            ( 0.130, 0.000),  # convex closed top cap (hidden under tar_pool!)
        ],
        segs=12, rect=cauldron_rects[0], smooth=True,
    )
    # Thick rolled cast-iron lip torus around cauldron mouth!
    q_pot = Vector((0.0, 0.0, 1.0)).rotation_difference(pot_axis).to_euler()
    rim_ctr = pot_ctr + pot_axis * 0.125
    mb.add_torus(
        "cauldron_rim", "cast_iron", rim_ctr,
        major_r=0.168, minor_r=0.020, segs_u=12, segs_v=5,
        rect=cauldron_rects[1], rot_euler=q_pot, smooth=True,
    )

    # 3 chunky tapered cast-iron tripod legs (front-left leg grounded cleanly at Z = 0.000!)
    tripod_specs = [
        # (top_root, bottom_foot)
        (pot_ctr + Vector((-0.095, -0.075, -0.085)), Vector((0.125, -0.325, 0.018))),  # front-left foot -> Z=0.0!
        (pot_ctr + Vector(( 0.095, -0.055, -0.095)), Vector((0.355, -0.305, 0.032))),  # front-right foot
        (pot_ctr + Vector(( 0.015,  0.105, -0.095)), Vector((0.265, -0.095, 0.036))),  # rear foot
    ]
    for i, (p_top, p_bot) in enumerate(tripod_specs):
        mb.add_tube(f"cauldron_leg_{i}", "cast_iron", [p_top, p_bot], [0.032, 0.022],
                    segs=6, rect=cauldron_rects[2 + i], smooth=True, start_cap=0.5, end_cap=0.8)

    # Mirror-glossy pitch-black boiling tar pool filling the cauldron mouth!
    pool_ctr = pot_ctr + pot_axis * 0.112
    mb.add_sphere(
        "tar_pool", "glossy_tar", pool_ctr,
        radii_xyz=(0.158, 0.158, 0.032), segs=12, rings=4,
        rect=tar_rects[1], rot_euler=q_pot, smooth=True,
    )

    # 5 GLOWING AMBER-GOLD BOILING BUBBLES popping on the cauldron tar surface!
    bubble_specs = [
        (pool_ctr + Vector((-0.045, -0.045, 0.025)), 0.032),
        (pool_ctr + Vector(( 0.048, -0.055, 0.022)), 0.026),
        (pool_ctr + Vector((-0.015,  0.035, 0.024)), 0.024),
        (pool_ctr + Vector((-0.092, -0.020, 0.020)), 0.020),
        (pool_ctr + Vector(( 0.010, -0.095, 0.018)), 0.021),
    ]
    for i, (bctr, brad) in enumerate(bubble_specs):
        mb.add_sphere(f"bubble_{i}", "amber_bubble", bctr, (brad, brad, brad * 0.92),
                      segs=8, rings=4, rect=bubble_rects[i], smooth=True)

    # 3 thick glossy pitch-black tar spill drips oozing down the front cauldron lip!
    pot_drips = [
        [rim_ctr + Vector((-0.145, -0.075,  0.005)), rim_ctr + Vector((-0.162, -0.088, -0.105)), rim_ctr + Vector((-0.165, -0.092, -0.215))],
        [rim_ctr + Vector((-0.065, -0.145,  0.002)), rim_ctr + Vector((-0.075, -0.162, -0.085)), rim_ctr + Vector((-0.078, -0.168, -0.155))],
        [rim_ctr + Vector(( 0.025, -0.158,  0.000)), rim_ctr + Vector(( 0.032, -0.175, -0.075)), rim_ctr + Vector(( 0.035, -0.180, -0.128))],
    ]
    for i, dpts in enumerate(pot_drips):
        mb.add_tube(f"drip_pot_{i}", "glossy_tar", dpts, [0.024, 0.014, 0.019], segs=6, rect=tar_rects[5 + i], smooth=True)

    # HERO CONTINUOUS VISCOUS TAR POUR STREAM: spewing straight from gaping maw into cauldron!
    # Unbroken high-gloss twisted torrent linking head_mass directly into tar_pool!
    stream_pts = [
        head_ctr + Vector(( 0.005, -0.085, -0.065)),  # rooted deep inside dark fanged maw!
        head_ctr + Vector(( 0.038, -0.155, -0.105)),  # pouring over lower lip
        (0.115, -0.258, 0.560),
        (0.162, -0.268, 0.485),
        (0.195, -0.262, 0.415),
        (0.212, -0.248, 0.345),
        pool_ctr + Vector((-0.010, -0.010, -0.005)),  # plunging deep into boiling tar pool!
    ]
    stream_rads = [0.056, 0.050, 0.044, 0.048, 0.042, 0.050, 0.064]
    mb.add_tube("tar_stream", "glossy_tar", stream_pts, stream_rads, segs=8, rect=tar_rects[0], smooth=True)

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
# Procedural 4 x 1024x1024 PBR Texture Painter with Strict 6px Gutter Dilation
#   Damp Lumpy Lavender Ogre Skin + 8 Glowing Amber Cat-Slit Eyes + Mirror-Glossy
#   Viscous Black-Amber Tar + Weathered Brown Leather + Hammered Cast Iron!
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


def _rect_to_px(rect: AtlasRect, pad_px: int = 6):
    """6px UV gutter dilation around every island — zero material seam bleed!"""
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


def _ogre_skin_fields(lu, lv, seed: int):
    """Damp, wrinkled, mottled lavender-mauve ogre flesh matching tar_glutton.jpg!"""
    n1 = _smooth_noise_2d(lu * 1.6, lv * 1.6, seed=seed, freq_u=7.0, freq_v=7.0)
    n2 = _smooth_noise_2d(lu * 2.5, lv * 2.5, seed=seed + 50, freq_u=20.0, freq_v=18.0)
    wrinkle = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 9.0 + 1.4 * n1))
    h = np.clip(0.45 * n1 + 0.35 * n2 + 0.20 * wrinkle, 0.0, 1.0)
    lo = np.array([0.36, 0.24, 0.38], dtype=np.float32)
    mid = np.array([0.58, 0.43, 0.58], dtype=np.float32)
    hi = np.array([0.78, 0.64, 0.76], dtype=np.float32)
    t1 = np.clip(h * 2.0, 0.0, 1.0)[:, :, None]
    t2 = np.clip((h - 0.5) * 2.0, 0.0, 1.0)[:, :, None]
    col = lo[None, None, :] * (1.0 - t1) + mid[None, None, :] * t1
    col = col * (1.0 - t2) + hi[None, None, :] * t2
    return col, h


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.tile(np.array([0.54, 0.40, 0.54], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.36
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "ogre_skin":
            col, h = _ogre_skin_fields(lu, lv, seed=101 + idx)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.14 * h, 0.24, 0.48)  # damp slimy satin ogre skin!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.4)

        elif rect.role == "ogre_head":
            # Lumpy lavender ogre head + gaping pitch-black tar-stained maw cavern on lower front!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            col, h = _ogre_skin_fields(lu * 1.4, lv * 1.2, seed=199)
            # Wide gaping dark pitch-black mouth cavern on lower front (sz in [-0.58, -0.06], |sx| < 0.54)
            u_m = sx / 0.54
            z_up = -0.08 - 0.08 * (u_m ** 2)
            z_lo = -0.58 + 0.26 * (u_m ** 2)
            d_up = np.clip((z_up - sz) / 0.025, 0.0, 1.0)
            d_lo = np.clip((sz - z_lo) / 0.025, 0.0, 1.0)
            d_sd = np.clip((1.0 - np.abs(u_m)) / 0.08, 0.0, 1.0)
            maw_m = d_up * d_lo * d_sd * (sy < -0.45).astype(np.float32)

            # Dark glossy tar-black cavern interior
            tar_cav = np.array([0.02, 0.015, 0.012], dtype=np.float32)
            col = col * (1.0 - maw_m[:, :, None]) + tar_cav[None, None, :] * maw_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip((0.76 + 0.24 * h) * (1.0 - 0.65 * maw_m) + 0.20 * maw_m, 0.20, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip((0.40 - 0.12 * h) * (1.0 - maw_m) + 0.08 * maw_m, 0.06, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.04 * maw_m
            nrm[y0:y1, x0:x1] = _height_to_normal(h * (1.0 - 0.8 * maw_m), strength=3.4)

        elif rect.role == "amber_eye":
            # Fiery glowing amber-orange cat-slit eye! (u=0.5, v=0.5 faces outward along eye axis!)
            dx = (lu - 0.5) * 2.0
            dz = (lv - 0.5) * 2.0
            rr = np.sqrt(dx * dx + dz * dz)
            # Razor-sharp vertical black cat-slit pupil centered at lu=0.5!
            slit_w = 0.065 * np.clip(1.0 - (dz / 0.55) ** 2, 0.0, 1.0)
            is_slit = np.clip((slit_w - np.abs(dx)) / 0.018, 0.0, 1.0) * (np.abs(dz) < 0.52).astype(np.float32)
            # Dark fleshy-crimson outer eyelid rim
            rim = np.clip((rr - 0.42) / 0.18, 0.0, 1.0)

            hot_gold = np.array([1.00, 0.86, 0.18], dtype=np.float32)
            fiery_org = np.array([0.98, 0.34, 0.03], dtype=np.float32)
            deep_lid = np.array([0.16, 0.05, 0.08], dtype=np.float32)
            iris_t = np.clip(rr / 0.45, 0.0, 1.0)
            iris = hot_gold[None, None, :] * (1.0 - iris_t[:, :, None]) + fiery_org[None, None, :] * iris_t[:, :, None]
            col = iris * (1.0 - rim[:, :, None]) + deep_lid[None, None, :] * rim[:, :, None]
            col = col * (1.0 - is_slit[:, :, None]) + np.array([0.02, 0.01, 0.01], dtype=np.float32)[None, None, :] * is_slit[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # Wet glossy reptilian eyeball!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            glow_m = (1.0 - rim) * (1.0 - is_slit)
            emi[y0:y1, x0:x1] = np.clip(iris * (0.92 * glow_m)[:, :, None], 0.0, 1.0)

        elif rect.role == "fang_flesh":
            # Damp fleshy-lilac-cream fangs lining the maw!
            n_f = _smooth_noise_2d(lu, lv, seed=250 + idx, freq_u=8.0, freq_v=8.0)
            lo = np.array([0.56, 0.40, 0.52], dtype=np.float32)
            hi = np.array([0.90, 0.80, 0.82], dtype=np.float32)
            t = np.clip(0.65 * lv + 0.35 * n_f, 0.0, 1.0)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - t[:, :, None]) + hi[None, None, :] * t[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * lv, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_f, strength=1.2)

        elif rect.role == "worn_leather":
            # Rugged distressed dark-brown leather harness straps, waist belt & ragged loincloth!
            grain = _smooth_noise_2d(lu * 2.2, lv * 1.8, seed=301 + idx, freq_u=14.0, freq_v=14.0)
            scuff = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=351 + idx, freq_u=6.0, freq_v=6.0)
            h = np.clip(0.60 * grain + 0.40 * scuff, 0.0, 1.0)
            lo = np.array([0.16, 0.09, 0.05], dtype=np.float32)
            hi = np.array([0.42, 0.24, 0.13], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - h[:, :, None]) + hi[None, None, :] * h[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.78 - 0.12 * scuff, 0.62, 0.84)  # rugged matte-worn leather!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.8)

        elif rect.role == "cast_iron":
            # Hammered weathered warm gunmetal-bronze cast-iron cauldron, tripod legs, cuff & O-ring
            # so pitch-black mirror-glossy tar drips POP dramatically against the pot!
            hammer = _smooth_noise_2d(lu * 2.4, lv * 2.4, seed=401 + idx, freq_u=16.0, freq_v=16.0)
            rust_n = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=451 + idx, freq_u=5.0, freq_v=5.0)
            rust_m = np.clip((rust_n - 0.52) / 0.32, 0.0, 1.0) * 0.62
            iron_lo = np.array([0.22, 0.20, 0.20], dtype=np.float32)
            iron_hi = np.array([0.46, 0.42, 0.40], dtype=np.float32)
            rust_c = np.array([0.46, 0.25, 0.13], dtype=np.float32)
            col = iron_lo[None, None, :] * (1.0 - hammer[:, :, None]) + iron_hi[None, None, :] * hammer[:, :, None]
            col = col * (1.0 - rust_m[:, :, None]) + rust_c[None, None, :] * rust_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * hammer, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 + 0.28 * rust_m, 0.36, 0.76)
            orm[y0:y1, x0:x1, 2] = np.clip(0.72 * (1.0 - 0.70 * rust_m), 0.18, 0.78)
            nrm[y0:y1, x0:x1] = _height_to_normal(hammer, strength=3.0)

        elif rect.role == "glossy_tar":
            # Mirror-glossy viscous pitch-black tar with golden-amber internal sheen streaks!
            flow = _smooth_noise_2d(lu * 2.5, lv * 1.6, seed=501 + idx, freq_u=10.0, freq_v=18.0)
            amber_vein = np.clip((flow - 0.64) / 0.26, 0.0, 1.0)
            pitch = np.array([0.025, 0.018, 0.016], dtype=np.float32)
            amber_sh = np.array([0.52, 0.22, 0.03], dtype=np.float32)
            col = pitch[None, None, :] * (1.0 - 0.65 * amber_vein[:, :, None]) + amber_sh[None, None, :] * (0.65 * amber_vein[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # Wet mirror-glossy sticky pitch tar!
            orm[y0:y1, x0:x1, 2] = 0.14
            nrm[y0:y1, x0:x1] = _height_to_normal(flow, strength=1.8)
            # Subtle glowing amber-honey subsurface highlights inside the sticky tar!
            emi[y0:y1, x0:x1] = np.array([0.48, 0.18, 0.02], dtype=np.float32) * (0.55 * (amber_vein ** 1.5))[:, :, None]

        elif rect.role == "amber_bubble":
            # Glowing golden-amber boiling tar bubbles popping on the cauldron surface!
            top = np.clip(lv, 0.0, 1.0)
            lo = np.array([0.55, 0.16, 0.02], dtype=np.float32)
            hi = np.array([1.00, 0.72, 0.14], dtype=np.float32)
            col = lo[None, None, :] * (1.0 - top[:, :, None]) + hi[None, None, :] * top[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06  # Mirror-glossy boiling bubble!
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.45 + 0.45 * top[:, :, None]), 0.0, 0.92)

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
# Single OPAQUE PBR Material (M_TarGlutton)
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
    bsdf.inputs["Emission Strength"].default_value = 0.95

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (tar_glutton.jpg)
#   Col 2: Matched 3/4 (front-slight-right matching tar_glutton.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original station.glb 15,700t | RIGHT: New Sculpt)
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


def setup_studio_scene(samples: int = 28, res_x: int = 560, res_y: int = 560,
                       bg_rgb=(0.216, 0.216, 0.216)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*bg_rgb, 1.0)
    bg.inputs[1].default_value = 0.80

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_area("Key", (-1.8, -2.5, 2.5), (0.0, 0.0, 0.50), 210.0, 2.0, (1.0, 0.97, 0.94))
    add_area("Fill", (2.4, -2.0, 1.6), (0.0, 0.0, 0.50), 115.0, 2.6, (0.94, 0.96, 1.0))
    add_area("Rim", (0.3, 2.6, 2.3), (0.0, 0.0, 0.52), 140.0, 2.2, (1.0, 0.95, 0.90))

    cam_d = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def aim_camera(cam, pos, target, lens_mm=50.0, vfov_deg=None):
    cam.location = Vector(pos)
    cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    if vfov_deg is not None:
        cam.data.sensor_fit = "VERTICAL"
        cam.data.sensor_height = 24.0
        cam.data.angle_y = math.radians(vfov_deg)
    else:
        cam.data.sensor_fit = "AUTO"
        cam.data.lens = lens_mm


def render_proof_sheet(glb_path: Path, preflight_data: dict, out_png: Path):
    tris = preflight_data["triangles"]
    dims = preflight_data["dims_blender"]
    h_ctr = 0.48 * dims[2]

    with tempfile.TemporaryDirectory(prefix="tar_glutton_proof_") as td:
        td = Path(td)

        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        # Matched 3/4 matching tar_glutton.jpg!
        aim_camera(cam, (0.28, -1.90, h_ctr + 0.16), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_match = td / "matched_3q.png"
        scene.render.filepath = str(p_match)
        bpy.ops.render.render(write_still=True)

        # Front (-Y)
        aim_camera(cam, (0.0, -1.95, h_ctr + 0.08), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_front = td / "front.png"
        scene.render.filepath = str(p_front)
        bpy.ops.render.render(write_still=True)

        # Side / Back 3/4
        aim_camera(cam, (1.42, 1.38, h_ctr + 0.25), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_side = td / "side_back.png"
        scene.render.filepath = str(p_side)
        bpy.ops.render.render(write_still=True)

        # --- BOPIS Cart 2.0m Comparison Bay (LEFT: Original station.glb | RIGHT: New Sculpt) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560, bg_rgb=(0.16, 0.15, 0.17))

        def make_bay_mat(name, col, rough=0.72):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col, 1.0)
            bs.inputs["Roughness"].default_value = rough
            return m

        m_shelf = make_bay_mat("ShelfDeck", (0.33, 0.29, 0.31), 0.62)
        m_wall = make_bay_mat("ShelfBack", (0.19, 0.17, 0.20), 0.78)

        def add_box(name, loc, scale, mat):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            o = bpy.context.active_object
            o.name = name
            o.scale = scale
            o.data.materials.append(mat)

        shelf_z = 0.58
        add_box("ShelfDeck", (0.0, 0.12, shelf_z - 0.03), (2.40, 0.90, 0.06), m_shelf)
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.92), (2.40, 0.90, 0.06), m_wall)
        add_box("ShelfBack", (0.0, 0.54, shelf_z + 0.44), (2.40, 0.06, 0.98), m_wall)

        # Import original tar_glutton from station.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
        imported = [o for o in bpy.data.objects if o not in before]
        orig_objs = [o for o in imported if o.type == "MESH" and o.name == MODEL_ID]
        for o in imported:
            if o not in orig_objs:
                bpy.data.objects.remove(o, do_unlink=True)

        if orig_objs:
            o = orig_objs[0]
            mw = o.matrix_world.copy()
            o.parent = None
            o.matrix_world.identity()
            pts = np.array([[*(mw @ v.co)] for v in o.data.vertices], dtype=np.float64)
            bmin, bmax = pts.min(axis=0), pts.max(axis=0)
            mext = float((bmax - bmin).max())
            ocx, ocy, ozmin = 0.5 * (bmin[0] + bmax[0]), 0.5 * (bmin[1] + bmax[1]), float(bmin[2])
            scale_shelf = 0.68
            for v in o.data.vertices:
                p = mw @ v.co
                v.co = Vector((
                    ((p.x - ocx) / mext) * scale_shelf - 0.44,
                    ((p.y - ocy) / mext) * scale_shelf,
                    ((p.z - ozmin) / mext) * scale_shelf + shelf_z,
                ))
            o.data.update()
            if o.data.color_attributes:
                orig_mat = bpy.data.materials.new("OrigVC")
                orig_mat.use_nodes = True
                nt = orig_mat.node_tree
                bs = nt.nodes.get("Principled BSDF")
                vc = nt.nodes.new("ShaderNodeVertexColor")
                vc.layer_name = o.data.color_attributes[0].name
                nt.links.new(vc.outputs["Color"], bs.inputs["Base Color"])
                bs.inputs["Roughness"].default_value = 0.35
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Import new tar_glutton.glb on RIGHT side of shelf
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.scale = (0.68, 0.68, 0.68)
            o.location = (0.44, 0.0, shelf_z)

        aim_camera(cam, (0.0, -2.0, 0.95), (0.0, 0.0, shelf_z + 0.34), vfov_deg=75.0)
        p_bopis = td / "bopis_cart.png"
        scene.render.filepath = str(p_bopis)
        bpy.ops.render.render(write_still=True)

        # --- Compose 2x5 Proof Sheet (Color top row + Rec.709 Grayscale bottom row) ---
        tile_w, tile_h = 540, 540
        ref_im = Image.open(REF_JPG).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_match = Image.open(p_match).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_front = Image.open(p_front).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_side = Image.open(p_side).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        im_bopis = Image.open(p_bopis).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)

        bopis_col = im_bopis.copy()
        bopis_luma = to_rec709_luma(im_bopis)
        f_tag = load_font(15, bold=True)
        for im_b, suffix in ((bopis_col, ""), (bopis_luma, " (Luma)")):
            drb = ImageDraw.Draw(im_b)
            drb.rectangle([16, tile_h - 36, 260, tile_h - 10], fill=(18, 15, 18), outline=(175, 128, 175))
            drb.text((24, tile_h - 32), f"LEFT: Original (15,700t){suffix}", fill=(242, 232, 242), font=f_tag)
            drb.rectangle([280, tile_h - 36, tile_w - 16, tile_h - 10], fill=(18, 15, 18), outline=(245, 138, 34))
            drb.text((288, tile_h - 32), f"RIGHT: New ({tris:,}t){suffix}", fill=(255, 236, 212), font=f_tag)

        col_imgs = [ref_im, im_match, im_front, im_side, bopis_col]
        luma_imgs = [to_rec709_luma(ref_im), to_rec709_luma(im_match), to_rec709_luma(im_front),
                     to_rec709_luma(im_side), bopis_luma]
        titles = [
            "Gallery Reference (tar_glutton.jpg)",
            "New Sculpt — Matched 3/4",
            "New Sculpt — Front (-Y)",
            "New Sculpt — Side/Back 3/4",
            "BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)",
        ]

        header_h = 84
        label_h = 30
        pad = 12
        rail_w = 34
        sheet_w = rail_w + pad + 5 * (tile_w + pad)
        sheet_h = header_h + 2 * (label_h + tile_h + pad) + pad
        sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 20, 24))
        dr = ImageDraw.Draw(sheet)

        f_title = load_font(23, bold=True)
        f_sub = load_font(15, bold=False)
        f_lbl = load_font(15, bold=True)

        red_pct = (1.0 - tris / ORIG_RAW_TRIS) * 100.0
        dr.rectangle([0, 0, sheet_w, header_h], fill=(38, 26, 36))
        dr.line([0, header_h - 1, sheet_w, header_h - 1], fill=(238, 128, 32), width=2)
        dr.text((18, 14),
                f"Pitch Glug (tar_glutton, Gallery #53, Goo) — Neon Vendor Sculpt Proof Sheet ({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
                fill=(252, 242, 246), font=f_title)
        dr.text((18, 50),
                "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
                fill=(212, 188, 204), font=f_sub)

        for row_i, (row_imgs, row_name, suffix) in enumerate([
            (col_imgs, "COLOR", ""),
            (luma_imgs, "GRAYSCALE (Rec.709)", " [Luma]"),
        ]):
            ry = header_h + pad + row_i * (label_h + tile_h + pad)
            dr.rectangle([4, ry, rail_w - 4, ry + label_h + tile_h], fill=(142, 72, 24) if row_i == 0 else (62, 58, 64))
            rail_txt = Image.new("RGBA", (label_h + tile_h, rail_w - 8), (0, 0, 0, 0))
            drr = ImageDraw.Draw(rail_txt)
            drr.text(((label_h + tile_h) // 2 - 70, 5), row_name, fill=(252, 242, 236, 255), font=f_lbl)
            rail_rot = rail_txt.rotate(90, expand=True)
            sheet.paste(rail_rot, (4, ry), rail_rot)

            for c_i, (im, ttl) in enumerate(zip(row_imgs, titles)):
                cx = rail_w + pad + c_i * (tile_w + pad)
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h], fill=(42, 30, 38))
                dr.text((cx + 10, ry + 6), f"{ttl}{suffix}", fill=(246, 234, 240), font=f_lbl)
                sheet.paste(im, (cx, ry + label_h))
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h + tile_h], outline=(112, 74, 88), width=1)

        sheet.save(out_png, format="PNG")


# ---------------------------------------------------------------------------
# Main Build + Export + Preflight + Metrics + Proof Sheet Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    bpy.ops.wm.read_factory_settings(use_empty=True)
    print(f"[1/6] Building clean low-poly Pitch Glug ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_tar_glutton_mesh()
    tri_count = len(obj.data.polygons)
    print(f"      Built {len(shells_info)} shells, {tri_count} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (6px gutter dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print(f"[3/6] Exporting clean glTF 2.0 {glb_path.name}...")
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=False,
        export_extras=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_lights=False,
        export_cameras=False,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path), "--model", MODEL_ID,
         "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    raw_out = pf_proc.stdout
    j0 = raw_out.find("{")
    j1 = raw_out.rfind("}")
    preflight_data = json.loads(raw_out[j0:j1 + 1])
    preflight_path.write_text(json.dumps(preflight_data, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_data['all_passed']}")
    for k, v in preflight_data["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )

    print("[5/6] Writing metrics.json...")
    red_pct = round((1.0 - preflight_data["triangles"] / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Pitch Glug",
        "gallery_source_id": 53,
        "department": "Goo",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_data["triangles"],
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
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": preflight_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_station_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_station_glb_note": "Original station.glb tar_glutton was 15,700 raw tris vertex-color-only with 0 UVs and glass_nodes=0 (no tar_glutton_shell).",
            "new_triangles": preflight_data["triangles"],
            "raw_reduction_pct": red_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, preflight_data, proof_path)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_data["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
