#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Argent Drover (mercury_juggler, Gallery Source #61, Island-Clawbox)
Source pack: scenery/loop.glb (up to 0.786 m, 9,460 packed tris)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for mercury_juggler:
  - Target budget: ~2,400-3,800 tris (~65%+ raw reduction vs 9,460 packed tris in loop.glb!)
  - 1 OPAQUE PBR material (M_MercuryJuggler), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation (zero material seam bleed across mip levels!)
  - Exact root node name: "mercury_juggler"
  - Exact node extras: {"model": "mercury_juggler", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches mercury_juggler.jpg & loop.glb footprint (~0.81 x 0.41 x 1.00):
      1. Sinuous dark charcoal-pewter S-curved rubber-hose body & grinning head with gleaming chrome bead eyes
      2. Two dynamic bent legs grounded cleanly on Z=0 via flat rounded pewter feet
      3. Chunky coiled woven rust-red linen scarf + 3 dynamic wind-swept fluttering scarf tails + matching wrist wraps
      4. Saddle-brown leather hip belt holding a glossy blackened-steel globular hip flask with flipped-open hinged lid
      5. Raised arm gripping a sleek dark-pewter ladle cup overhead + lower balancing arm with 3 splayed fingers
      6. Continuous mirror-chrome pinched-droplet liquid-mercury stream arching unbroken from the ladle cup
         straight into the open hip flask via sleek liquid-mercury cohesion filaments (expected_assemblies == 1!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/mercury_juggler"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/mercury_juggler.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "mercury_juggler"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_MercuryJuggler"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 9460
ORIG_DIMS_BLENDER = [0.80685, 0.40608, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Strict >= 8px Gutter + 6px Bleed Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008,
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
        assert ru1 > ru0 + 0.005 and rv1 > rv0 + 0.005, f"Grid cell too small for {prefix}_{i}"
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
                   flat_bottom_z: float | None = None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        verts = []
        raw_pts = [Vector((0.0, 0.0, rz)), Vector((0.0, 0.0, -rz))]
        for p in raw_pts:
            wp = c + (R @ p)
            if flat_bottom_z is not None and wp.z < flat_bottom_z:
                wp.z = flat_bottom_z
            verts.append(wp)

        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta) * rx, sp * math.sin(theta) * ry, cp * rz))
                wp = c + (R @ p)
                if flat_bottom_z is not None and wp.z < flat_bottom_z:
                    wp.z = flat_bottom_z
                row.append(len(verts))
                verts.append(wp)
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
                 ref_dir=(0.0, -1.0, 0.0), twist_deg: float = 0.0,
                 start_cap: float = 0.72, end_cap: float = 0.72):
        """
        Smooth dome-capped parallel-transport tube (for sinuous body, bent limbs, fingers,
        billowing cloth scarf ribbons with aspect_b < 0.25, and pinched liquid-mercury stream!).
        """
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
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * start_cap))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            tw = math.radians(twist_deg * (i / max(1, n_pts - 1)))
            ctw, stw = math.cos(tw), math.sin(tw)
            n_rot = ni * ctw + bi * stw
            b_rot = -ni * stw + bi * ctw
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (n_rot * math.cos(th) + b_rot * (math.sin(th) * aspect_b)) * ri)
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
        """Closed smooth revolved vessel/cup/lid along axis_dir (e.g. flask neck, hinged lid, ladle cup)."""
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Argent Drover (mercury_juggler) Geometry + Clean Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_mercury_juggler_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 8px GUTTER BETWEEN EVERY ISLAND!)
    # =========================================================================
    # Top-left (u in [0.014, 0.500], v in [0.510, 0.986]):
    #   Sinuous Pewter Body + Head + 2 Bent Legs + 2 Feet (3x2 grid)
    body_rects = build_grid_rects("pewter_body", "pewter_skin", 6, cols=3, rows=2,
                                  u0=0.010, v0=0.506, u1=0.502, v1=0.990, pad=0.008)
    atlas.extend(body_rects)

    # Top-right (u in [0.510, 0.990], v in [0.510, 0.986]):
    #   Woven Rust-Red Linen Scarf (3 neck coils + 3 fluttering tails + 2 wrist wraps = 8 slots, 4x2)
    scarf_rects = build_grid_rects("scarf", "rust_cloth", 8, cols=4, rows=2,
                                   u0=0.510, v0=0.506, u1=0.990, v1=0.990, pad=0.008)
    atlas.extend(scarf_rects)

    # Bottom-left (u in [0.010, 0.502], v in [0.256, 0.494]):
    #   2 Arms + 6 Fingers (4x2 grid, dark pewter skin!)
    limb_rects = build_grid_rects("limb", "pewter_skin", 8, cols=4, rows=2,
                                  u0=0.010, v0=0.256, u1=0.502, v1=0.494, pad=0.007)
    atlas.extend(limb_rects)

    # Bottom-right mid (u in [0.510, 0.990], v in [0.256, 0.494]):
    #   Hero Liquid-Mercury Stream + 2 Chrome Bead Eyes + Chrome Grin Arc (4x1 grid, mirror chrome!)
    merc_rects = build_grid_rects("mercury", "liquid_mercury", 4, cols=4, rows=1,
                                  u0=0.510, v0=0.256, u1=0.990, v1=0.494, pad=0.008)
    atlas.extend(merc_rects)

    # Bottom strip (u in [0.010, 0.990], v in [0.010, 0.244]):
    #   Leather Hip Belt (1) + Glossy Blackened-Steel Flask Body/Neck/Lid + Ladle Shaft/Cup (5) = 6 slots!
    r_belt = reg(AtlasRect("hip_belt", "leather_belt", 0.018, 0.018, 0.168, 0.236))
    steel_rects = build_grid_rects("steel", "dark_steel", 5, cols=5, rows=1,
                                   u0=0.180, v0=0.010, u1=0.990, v1=0.244, pad=0.008)
    atlas.extend(steel_rects)

    # =========================================================================
    # 1. SINUOUS DARK CHARCOAL-PEWTER S-CURVED BODY & EXPRESSIVE GRINNING HEAD
    # =========================================================================
    # Matches mercury_juggler.jpg & loop.glb exact theatrical S-curve silhouette!
    spine_pts = [
        (-0.225,  0.000, 0.268),  # hip / pelvis hub
        (-0.145, -0.004, 0.342),  # lower back sweep
        (-0.025, -0.008, 0.368),  # graceful waist bridge
        ( 0.095, -0.008, 0.398),  # lower chest curve
        ( 0.175, -0.005, 0.478),  # mid chest rise
        ( 0.205, -0.004, 0.585),  # upper chest / shoulder
        ( 0.195, -0.006, 0.680),  # neck inside scarf
        ( 0.165, -0.010, 0.748),  # head base
    ]
    spine_rads = [0.044, 0.040, 0.038, 0.042, 0.045, 0.046, 0.042, 0.040]
    mb.add_tube("body_spine", "pewter_skin", spine_pts, spine_rads, segs=10, rect=body_rects[0], smooth=True)

    # Sleek grinning elongated head looking LEFT (-X) at the pouring liquid-mercury stream!
    head_ctr = Vector((0.100, -0.018, 0.768))
    head_rot = (math.radians(6), math.radians(-20), math.radians(-10))
    mb.add_sphere(
        "head_sculpt", "pewter_skin", head_ctr,
        radii_xyz=(0.106, 0.062, 0.056), segs=14, rings=9,
        rect=body_rects[1], rot_euler=head_rot, smooth=True,
    )

    # Two gleaming mirror-chrome spherical bead eyes on the snout/brow facing -X/-Y!
    mb.add_sphere("eye_l", "liquid_mercury", (0.048, -0.058, 0.766), (0.015, 0.015, 0.015), 8, 5, merc_rects[1], smooth=True)
    mb.add_sphere("eye_r", "liquid_mercury", (0.118, -0.066, 0.794), (0.016, 0.016, 0.016), 8, 5, merc_rects[2], smooth=True)

    # Cheeky curved gleaming chrome smile tucked along the lower left jaw line!
    grin_pts = [
        (0.030, -0.052, 0.735),
        (0.072, -0.064, 0.730),
        (0.118, -0.062, 0.742),
        (0.155, -0.050, 0.768),
    ]
    mb.add_tube("grin_arc", "liquid_mercury", grin_pts, [0.005, 0.007, 0.007, 0.005], segs=6, rect=merc_rects[3], smooth=True)

    # =========================================================================
    # 2. TWO DYNAMIC BENT LEGS + GROUNDED FLAT ROUNDED FEET (EXACT Z = 0.000!)
    # =========================================================================
    # Both feet grounded cleanly on Z = 0.000 (front-left at y=-0.06, rear-right at y=+0.08)!
    leg_l_pts = [
        (-0.220, -0.010, 0.270),  # hip root
        (-0.185, -0.032, 0.205),  # thigh
        (-0.132, -0.048, 0.148),  # bent forward knee!
        (-0.215, -0.058, 0.082),  # shin sweeping back-left
        (-0.268, -0.062, 0.018),  # ankle rooted deep in left foot
    ]
    mb.add_tube("leg_left", "pewter_skin", leg_l_pts, [0.034, 0.028, 0.026, 0.024, 0.026], segs=8, rect=body_rects[2], smooth=True)
    mb.add_sphere(
        "foot_left", "pewter_skin", (-0.258, -0.062, 0.020),
        radii_xyz=(0.064, 0.042, 0.024), segs=10, rings=6,
        rect=body_rects[4], rot_euler=(0.0, 0.0, math.radians(-12)),
        smooth=True, flat_bottom_z=0.0,
    )

    leg_r_pts = [
        (-0.205,  0.012, 0.268),  # hip root
        (-0.088,  0.042, 0.225),  # striding right thigh
        ( 0.005,  0.068, 0.172),  # right knee
        ( 0.015,  0.082, 0.092),  # lower shin
        ( 0.038,  0.085, 0.018),  # ankle rooted deep in right foot
    ]
    mb.add_tube("leg_right", "pewter_skin", leg_r_pts, [0.032, 0.026, 0.024, 0.023, 0.025], segs=8, rect=body_rects[3], smooth=True)
    mb.add_sphere(
        "foot_right", "pewter_skin", (0.062, 0.085, 0.020),
        radii_xyz=(0.064, 0.042, 0.024), segs=10, rings=6,
        rect=body_rects[5], rot_euler=(0.0, 0.0, math.radians(10)),
        smooth=True, flat_bottom_z=0.0,
    )

    # =========================================================================
    # 3. TWO EXPRESSIVE ARMS + RUST-RED WRIST WRAPS + 6 SPLAYED/GRIPPING FINGERS
    # =========================================================================
    # Raised right arm arcing gracefully overhead to hold the mercury ladle!
    arm_up_pts = [
        (0.195,  0.000, 0.618),  # shoulder root inside chest
        (0.295, -0.004, 0.678),  # upper arm out-right
        (0.358, -0.008, 0.775),  # high sweeping elbow!
        (0.342, -0.010, 0.875),  # forearm curving up-left
        (0.282, -0.012, 0.922),  # wrist / hand palm gripping ladle!
    ]
    mb.add_tube("arm_up", "pewter_skin", arm_up_pts, [0.028, 0.025, 0.024, 0.023, 0.024], segs=8, rect=limb_rects[0], smooth=True)

    # Chunky woven rust-red bandage wrap around upper wrist!
    mb.add_torus(
        "wrap_up", "rust_cloth", (0.312, -0.011, 0.902),
        major_r=0.024, minor_r=0.016, segs_u=10, segs_v=6,
        rect=scarf_rects[6], rot_euler=(math.radians(8), math.radians(52), math.radians(10)),
        scale_xyz=(1.0, 1.0, 1.85), smooth=True,
    )

    # 3 expressive pewter fingers curling tightly around the ladle handle!
    up_fingers = [
        [(0.285, -0.012, 0.922), (0.252, -0.034, 0.946), (0.228, -0.030, 0.926)],
        [(0.280, -0.012, 0.920), (0.246, -0.038, 0.926), (0.232, -0.028, 0.896)],
        [(0.278, -0.010, 0.912), (0.258, -0.032, 0.892), (0.256, -0.016, 0.870)],
    ]
    for i, fpts in enumerate(up_fingers):
        mb.add_tube(f"finger_up_{i}", "pewter_skin", fpts, [0.014, 0.012, 0.010], segs=6, rect=limb_rects[2 + i], smooth=True)

    # Lower balancing arm sweeping down-right with 3 joyfully splayed fingers!
    arm_lo_pts = [
        (0.115, -0.015, 0.415),  # root inside mid-torso
        (0.168, -0.032, 0.348),  # elbow
        (0.228, -0.044, 0.302),  # wrist
        (0.272, -0.050, 0.282),  # splayed palm hub
    ]
    mb.add_tube("arm_lo", "pewter_skin", arm_lo_pts, [0.026, 0.022, 0.021, 0.024], segs=8, rect=limb_rects[1], smooth=True)

    # Matching woven rust-red bandage wrap around lower wrist!
    mb.add_torus(
        "wrap_lo", "rust_cloth", (0.232, -0.045, 0.298),
        major_r=0.023, minor_r=0.016, segs_u=10, segs_v=6,
        rect=scarf_rects[7], rot_euler=(math.radians(15), math.radians(-58), math.radians(-12)),
        scale_xyz=(1.0, 1.0, 1.85), smooth=True,
    )

    # 3 joyfully splayed expressive fingers on lower right hand!
    lo_fingers = [
        [(0.268, -0.048, 0.288), (0.312, -0.055, 0.318), (0.352, -0.058, 0.306)],
        [(0.272, -0.050, 0.282), (0.318, -0.060, 0.268), (0.342, -0.062, 0.232)],
        [(0.266, -0.050, 0.276), (0.282, -0.058, 0.236), (0.272, -0.058, 0.206)],
    ]
    for i, fpts in enumerate(lo_fingers):
        mb.add_tube(f"finger_lo_{i}", "pewter_skin", fpts, [0.014, 0.012, 0.010], segs=6, rect=limb_rects[5 + i], smooth=True)

    # =========================================================================
    # 4. CHUNKY COILED RUST-RED LINEN SCARF + 3 DYNAMIC FLUTTERING TAILS!
    # =========================================================================
    # 3 stacked cozy wrapped cloth coils around the neck (Z = 0.59, 0.635, 0.68)
    coil_specs = [
        ((0.198, -0.006, 0.592), 0.056, 0.026, (math.radians(10), math.radians(22), 0.0)),
        ((0.196, -0.006, 0.638), 0.058, 0.027, (math.radians(-6), math.radians(12), 0.0)),
        ((0.188, -0.008, 0.682), 0.054, 0.025, (math.radians(8),  math.radians(-10), 0.0)),
    ]
    for i, (ctr, maj, minr, rot) in enumerate(coil_specs):
        mb.add_torus(
            f"scarf_coil_{i}", "rust_cloth", ctr,
            major_r=maj, minor_r=minr, segs_u=12, segs_v=6,
            rect=scarf_rects[i], rot_euler=rot, scale_xyz=(1.05, 1.0, 0.92), smooth=True,
        )

    # 3 gracefully undulating, wind-swept woven rust-red scarf tails streaming LEFT!
    tail_specs = [
        # Upper long fluttering tail streaming high-left with lively wind S-wave!
        (
            [
                ( 0.162, -0.015, 0.656),
                ( 0.055, -0.026, 0.618),
                (-0.048, -0.036, 0.658),
                (-0.148, -0.028, 0.630),
                (-0.255, -0.018, 0.596),
            ],
            [0.028, 0.038, 0.048, 0.042, 0.024],
            (0.0, 0.0, 1.0), 22.0,
        ),
        # Mid undulating scarf tail sweeping gracefully left-down
        (
            [
                ( 0.158, -0.024, 0.614),
                ( 0.068, -0.040, 0.542),
                (-0.036, -0.046, 0.548),
                (-0.128, -0.038, 0.514),
                (-0.212, -0.030, 0.458),
            ],
            [0.026, 0.034, 0.044, 0.038, 0.022],
            (0.0, 0.0, 1.0), -18.0,
        ),
        # Lower chest-draping scarf tail sweeping down across torso
        (
            [
                ( 0.154, -0.026, 0.580),
                ( 0.088, -0.046, 0.495),
                ( 0.032, -0.050, 0.408),
                (-0.008, -0.046, 0.334),
                (-0.042, -0.038, 0.278),
            ],
            [0.025, 0.034, 0.042, 0.040, 0.026],
            (1.0, 0.0, 0.0), 16.0,
        ),
    ]
    for i, (tpts, trads, rdir, tw) in enumerate(tail_specs):
        mb.add_tube(
            f"scarf_tail_{i}", "rust_cloth", tpts, trads,
            segs=8, rect=scarf_rects[3 + i], aspect_b=0.18,
            smooth=True, ref_dir=rdir, twist_deg=tw, start_cap=0.45, end_cap=0.22,
        )

    # =========================================================================
    # 5. LEATHER HIP BELT + GLOSSY BLACKENED-STEEL HIP FLASK + HINGED LID
    # =========================================================================
    # Warm saddle-brown leather belt strapped snugly around the hip/rump!
    mb.add_torus(
        "hip_belt", "leather_belt", (-0.215, 0.0, 0.285),
        major_r=0.052, minor_r=0.015, segs_u=10, segs_v=6,
        rect=r_belt, rot_euler=(math.radians(4), math.radians(-52), 0.0),
        scale_xyz=(1.0, 1.0, 1.55), smooth=True,
    )

    # Glossy globular dark blackened-steel hip flask mounted cleanly on the back-left of the belt!
    flask_ctr = Vector((-0.296, 0.0, 0.282))
    mb.add_sphere(
        "flask_body", "dark_steel", flask_ctr,
        radii_xyz=(0.062, 0.058, 0.062), segs=12, rings=8,
        rect=steel_rects[0], smooth=True,
    )
    # Flared metallic flask neck & lip opening upward toward the falling mercury stream!
    mb.add_lathe_vessel(
        "flask_neck", "dark_steel",
        center=flask_ctr + Vector((0.008, 0.0, 0.052)),
        axis_dir=(0.08, 0.0, 1.0),
        profile_zr=[
            (-0.016, 0.000),
            (-0.012, 0.022),
            ( 0.012, 0.018),
            ( 0.022, 0.028),
            ( 0.028, 0.024),
            ( 0.024, 0.000),
        ],
        segs=10, rect=steel_rects[1], smooth=True,
    )
    # Flipped-open hinged metal flask lid tilted playfully back-right!
    mb.add_lathe_vessel(
        "flask_lid", "dark_steel",
        center=flask_ctr + Vector((0.036, 0.0, 0.095)),
        axis_dir=(0.94, 0.0, -0.34),
        profile_zr=[
            (-0.008, 0.000),
            (-0.006, 0.024),
            ( 0.006, 0.028),
            ( 0.010, 0.022),
            ( 0.012, 0.000),
        ],
        segs=10, rect=steel_rects[2], smooth=True,
    )

    # =========================================================================
    # 6. OVERHEAD METALLIC LADLE WAND + SAUCER CUP
    # =========================================================================
    ladle_pts = [
        (0.285, -0.012, 0.916),  # butt gripped inside raised hand
        (0.185, -0.011, 0.935),  # tapered wand shaft
        (0.085, -0.010, 0.952),  # collar
        (0.035, -0.010, 0.960),  # anchored deep in saucer cup
    ]
    mb.add_tube("ladle_shaft", "dark_steel", ladle_pts, [0.010, 0.010, 0.013, 0.015], segs=8, rect=steel_rects[3], smooth=True)
    mb.add_lathe_vessel(
        "ladle_cup", "dark_steel",
        center=(0.032, -0.010, 0.960),
        axis_dir=(-0.98, 0.0, 0.18),
        profile_zr=[
            (-0.014, 0.000),
            (-0.010, 0.016),
            ( 0.000, 0.046),
            ( 0.012, 0.050),
            ( 0.016, 0.040),
            ( 0.008, 0.000),
        ],
        segs=10, rect=steel_rects[4], smooth=True,
    )

    # =========================================================================
    # 7. CONTINUOUS MIRROR-CHROME LIQUID-MERCURY STREAM (ZERO FLOATING ORBS!)
    # =========================================================================
    # Bold, voluptuous pinched-droplet mirror-chrome stream pouring out of the ladle cup and
    # curving unbroken straight into the open hip flask via sleek surface-tension filaments!
    arc_ctrl = [
        Vector((-0.286,  0.000, 0.345)),  # anchored inside open flask neck!
        Vector((-0.348, -0.004, 0.505)),  # outer-left bow
        Vector((-0.258, -0.008, 0.785)),  # upper-left crest
        Vector(( 0.025, -0.010, 0.958)),  # anchored deep inside ladle cup!
    ]

    def cubic_bezier(p0, p1, p2, p3, t: float) -> Vector:
        u = 1.0 - t
        return p0 * (u ** 3) + p1 * (3 * u * u * t) + p2 * (3 * u * t * t) + p3 * (t ** 3)

    # 27 smooth stations along the arc: 6 bold, juicy graduated mirror-chrome droplets!
    n_st = 27
    beads = [
        (0.11, 0.020, 0.040),  # gleaming droplet 1 emerging from flask
        (0.24, 0.025, 0.042),  # droplet 2
        (0.38, 0.031, 0.044),  # droplet 3
        (0.53, 0.038, 0.046),  # fat teardrop 4
        (0.71, 0.048, 0.054),  # big mirror-chrome teardrop 5
        (0.88, 0.058, 0.068),  # voluptuous double-lobe blob pouring out of ladle cup!
    ]
    merc_pts = []
    merc_rads = []
    for k in range(n_st):
        t = k / (n_st - 1)
        pt = cubic_bezier(arc_ctrl[0], arc_ctrl[1], arc_ctrl[2], arc_ctrl[3], t)
        # Sleek pinched liquid-mercury surface-tension waists contrasting against fat beads!
        r_base = 0.0062 + 0.0038 * t
        r_add = 0.0
        for tc, rpk, sig in beads:
            r_add = max(r_add, (rpk - r_base) * math.exp(-((t - tc) / sig) ** 2))
        if t > 0.93:
            r_add = max(r_add, 0.034)
        merc_pts.append(pt)
        merc_rads.append(r_base + r_add)

    mb.add_tube(
        "mercury_stream", "liquid_mercury", merc_pts, merc_rads,
        segs=10, rect=merc_rects[0], smooth=True, start_cap=0.65, end_cap=0.65,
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
# Procedural 4 x 1024x1024 PBR Texture Painter with Strict 6px Gutter Dilation
#   Mirror-Chrome Liquid Mercury vs Matte Woven Rust-Red Linen vs Satin Pewter
#   vs Saddle-Brown Leather vs Glossy Blackened Steel!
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
    """6px UV gutter dilation around every island — zero material seam bleed across mip levels!"""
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

    alb = np.tile(np.array([0.18, 0.16, 0.18], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.42
    orm[:, :, 2] = 0.20
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # 6px gutter dilation cleanly prevents any cross-island material bleed!
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "pewter_skin":
            # Tactile warm satin charcoal-pewter clay/rubber-hose surface matching mercury_juggler.jpg!
            n1 = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=101 + idx, freq_u=7.0, freq_v=7.0)
            n2 = _smooth_noise_2d(lu * 2.4, lv * 2.4, seed=151 + idx, freq_u=22.0, freq_v=22.0)
            h = np.clip(0.65 * n1 + 0.35 * n2, 0.0, 1.0)
            lo = np.array([0.20, 0.18, 0.20], dtype=np.float32)
            hi = np.array([0.37, 0.34, 0.36], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - h[:, :, None]) + hi[None, None, :] * h[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.08 * h, 0.28, 0.44)  # tactile satin pewter sheen
            orm[y0:y1, x0:x1, 2] = 0.28
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=1.5)

        elif rect.role == "rust_cloth":
            # Rich matte woven burnt terracotta / rust-crimson linen scarf & wrist wraps (roughness ~0.90!)
            warp = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 46.0)
            weft = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 46.0)
            weave = 0.5 * warp + 0.5 * weft
            fold = _smooth_noise_2d(lu * 1.4, lv * 1.4, seed=201 + idx, freq_u=6.0, freq_v=6.0)
            h = np.clip(0.55 * weave + 0.45 * fold, 0.0, 1.0)
            lo = np.array([0.32, 0.08, 0.05], dtype=np.float32)
            hi = np.array([0.62, 0.17, 0.10], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - h[:, :, None]) + hi[None, None, :] * h[:, :, None]
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h, 0.66, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.92 - 0.06 * weave, 0.84, 0.95)  # rich matte woven linen!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=3.0)

        elif rect.role == "liquid_mercury":
            # Gleaming mirror-chrome liquid quicksilver stream, bead eyes & grin!
            # Ultra-smooth high-metallic chrome (metallic=0.98, roughness=0.04) with subtle cool silver shimmer!
            ripple = _smooth_noise_2d(lu * 1.2, lv * 1.2, seed=301 + idx, freq_u=4.0, freq_v=4.0)
            lo = np.array([0.84, 0.87, 0.91], dtype=np.float32)
            hi = np.array([0.99, 0.99, 1.00], dtype=np.float32)
            alb[y0:y1, x0:x1] = lo[None, None, :] * (1.0 - ripple[:, :, None]) + hi[None, None, :] * ripple[:, :, None]
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.04  # True mirror-liquid mercury!
            orm[y0:y1, x0:x1, 2] = 0.98  # Pure liquid metal!
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Faint subtle cool quicksilver specular pop so beads gleam vividly even in soft ambient bays!
            emi[y0:y1, x0:x1] = np.array([0.07, 0.08, 0.09], dtype=np.float32) * (0.4 + 0.6 * ripple[:, :, None])

        elif rect.role == "leather_belt":
            # Warm saddle-brown stitched leather hip belt!
            grain = _smooth_noise_2d(lu * 2.0, lv * 1.5, seed=401, freq_u=14.0, freq_v=10.0)
            stitch = np.exp(-(((lv - 0.18) / 0.04) ** 2)) + np.exp(-(((lv - 0.82) / 0.04) ** 2))
            stitch *= (0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 24.0))
            lo = np.array([0.28, 0.16, 0.08], dtype=np.float32)
            hi = np.array([0.52, 0.32, 0.18], dtype=np.float32)
            col = lo[None, None, :] * (1.0 - grain[:, :, None]) + hi[None, None, :] * grain[:, :, None]
            col = col * (1.0 - 0.35 * stitch[:, :, None]) + np.array([0.74, 0.56, 0.34], dtype=np.float32)[None, None, :] * (0.35 * stitch[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * grain, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.60
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.7 * grain + 0.3 * stitch, strength=2.2)

        elif rect.role == "dark_steel":
            # Glossy dark obsidian-enamel / blackened steel hip flask, hinged lid, and ladle wand!
            n_m = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=501 + idx, freq_u=8.0, freq_v=8.0)
            # Gleaming pewter/silver highlight along rim & collar bands (lv near 0.72)
            rim_hi = np.exp(-(((lv - 0.72) / 0.10) ** 2)) if idx in (1, 2, 4) else np.zeros_like(lv)
            lo = np.array([0.07, 0.07, 0.09], dtype=np.float32)
            hi = np.array([0.22, 0.22, 0.26], dtype=np.float32)
            col = lo[None, None, :] * (1.0 - n_m[:, :, None]) + hi[None, None, :] * n_m[:, :, None]
            col = col * (1.0 - 0.65 * rim_hi[:, :, None]) + np.array([0.62, 0.64, 0.68], dtype=np.float32)[None, None, :] * (0.65 * rim_hi[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * n_m, 0.76, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 - 0.06 * rim_hi, 0.08, 0.22)  # glossy blackened steel!
            orm[y0:y1, x0:x1, 2] = 0.80
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m, strength=1.0)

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
# Single OPAQUE PBR Material (M_MercuryJuggler)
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
    nrm_node.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.35

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (mercury_juggler.jpg)
#   Col 2: Matched 3/4 (front-left slight elevation matching mercury_juggler.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original loop.glb 9,460t | RIGHT: New Sculpt)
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
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 5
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
    bg.inputs[1].default_value = 0.85

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    # Crisp studio softboxes so mirror-chrome mercury catches gleaming reflections!
    add_area("Key", (-1.8, -2.4, 2.5), (0.0, 0.0, 0.50), 220.0, 1.8, (1.0, 0.98, 0.96))
    add_area("Fill", (2.4, -2.0, 1.6), (0.0, 0.0, 0.50), 130.0, 2.4, (0.94, 0.97, 1.0))
    add_area("TopSpec", (0.0, -0.8, 3.0), (0.0, 0.0, 0.55), 160.0, 1.4, (1.0, 1.0, 1.0))
    add_area("Rim", (0.4, 2.6, 2.2), (0.0, 0.0, 0.52), 140.0, 2.0, (1.0, 0.96, 0.94))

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
    h_ctr = 0.50 * dims[2]

    with tempfile.TemporaryDirectory(prefix="mercury_juggler_proof_") as td:
        td = Path(td)

        # --- Studio Turntable Views ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        # Matched 3/4: slight front-left view matching mercury_juggler.jpg!
        aim_camera(cam, (-0.36, -1.92, h_ctr + 0.16), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_match = td / "matched_3q.png"
        scene.render.filepath = str(p_match)
        bpy.ops.render.render(write_still=True)

        # Front (-Y)
        aim_camera(cam, (0.0, -1.96, h_ctr + 0.06), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_front = td / "front.png"
        scene.render.filepath = str(p_front)
        bpy.ops.render.render(write_still=True)

        # Side / Back 3/4
        aim_camera(cam, (1.42, 1.38, h_ctr + 0.25), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_side = td / "side_back.png"
        scene.render.filepath = str(p_side)
        bpy.ops.render.render(write_still=True)

        # --- BOPIS Cart 2.0m Comparison Bay (LEFT: Original loop.glb | RIGHT: New Sculpt) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560, bg_rgb=(0.16, 0.16, 0.18))

        def make_bay_mat(name, col, rough=0.72):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col, 1.0)
            bs.inputs["Roughness"].default_value = rough
            return m

        m_shelf = make_bay_mat("ShelfDeck", (0.34, 0.31, 0.30), 0.60)
        m_wall = make_bay_mat("ShelfBack", (0.20, 0.19, 0.21), 0.78)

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

        # Import original mercury_juggler from loop.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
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
            scale_shelf = 0.72
            for v in o.data.vertices:
                p = mw @ v.co
                v.co = Vector((
                    ((p.x - ocx) / mext) * scale_shelf - 0.42,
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
                bs.inputs["Metallic"].default_value = 0.45
                bs.inputs["Roughness"].default_value = 0.35
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Import new mercury_juggler.glb on RIGHT side of shelf
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.scale = (0.72, 0.72, 0.72)
            o.location = (0.42, 0.0, shelf_z)

        aim_camera(cam, (0.0, -2.0, 0.95), (0.0, 0.0, shelf_z + 0.36), vfov_deg=75.0)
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
            drb.rectangle([16, tile_h - 36, 252, tile_h - 10], fill=(18, 16, 18), outline=(185, 86, 62))
            drb.text((24, tile_h - 32), f"LEFT: Original (9,460t){suffix}", fill=(240, 232, 228), font=f_tag)
            drb.rectangle([282, tile_h - 36, tile_w - 16, tile_h - 10], fill=(18, 16, 18), outline=(195, 205, 220))
            drb.text((290, tile_h - 32), f"RIGHT: New ({tris:,}t){suffix}", fill=(235, 240, 248), font=f_tag)

        col_imgs = [ref_im, im_match, im_front, im_side, bopis_col]
        luma_imgs = [to_rec709_luma(ref_im), to_rec709_luma(im_match), to_rec709_luma(im_front),
                     to_rec709_luma(im_side), bopis_luma]
        titles = [
            "Gallery Reference (mercury_juggler.jpg)",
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 22, 24))
        dr = ImageDraw.Draw(sheet)

        f_title = load_font(23, bold=True)
        f_sub = load_font(15, bold=False)
        f_lbl = load_font(15, bold=True)

        red_pct = (1.0 - tris / ORIG_RAW_TRIS) * 100.0
        dr.rectangle([0, 0, sheet_w, header_h], fill=(38, 28, 28))
        dr.line([0, header_h - 1, sheet_w, header_h - 1], fill=(195, 84, 58), width=2)
        dr.text((18, 14),
                f"Argent Drover (mercury_juggler, Gallery #61, Island-Clawbox) — Neon Vendor Sculpt Proof Sheet ({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
                fill=(248, 244, 242), font=f_title)
        dr.text((18, 50),
                "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
                fill=(206, 188, 184), font=f_sub)

        for row_i, (row_imgs, row_name, suffix) in enumerate([
            (col_imgs, "COLOR", ""),
            (luma_imgs, "GRAYSCALE (Rec.709)", " [Luma]"),
        ]):
            ry = header_h + pad + row_i * (label_h + tile_h + pad)
            dr.rectangle([4, ry, rail_w - 4, ry + label_h + tile_h], fill=(138, 52, 36) if row_i == 0 else (62, 62, 66))
            rail_txt = Image.new("RGBA", (label_h + tile_h, rail_w - 8), (0, 0, 0, 0))
            drr = ImageDraw.Draw(rail_txt)
            drr.text(((label_h + tile_h) // 2 - 70, 5), row_name, fill=(248, 242, 240, 255), font=f_lbl)
            rail_rot = rail_txt.rotate(90, expand=True)
            sheet.paste(rail_rot, (4, ry), rail_rot)

            for c_i, (im, ttl) in enumerate(zip(row_imgs, titles)):
                cx = rail_w + pad + c_i * (tile_w + pad)
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h], fill=(42, 34, 34))
                dr.text((cx + 10, ry + 6), f"{ttl}{suffix}", fill=(242, 236, 234), font=f_lbl)
                sheet.paste(im, (cx, ry + label_h))
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h + tile_h], outline=(102, 74, 70), width=1)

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
    print(f"[1/6] Building clean low-poly Argent Drover ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_mercury_juggler_mesh()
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
        "display_name": "Argent Drover",
        "gallery_source_id": 61,
        "department": "Island-Clawbox",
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
            "original_loop_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_loop_glb_note": "Original loop.glb mercury_juggler was 9,460 tris vertex-color-only with 0 UVs and disconnected floating mercury droplets.",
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
