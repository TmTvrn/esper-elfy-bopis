#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Plumb Deepwell (plumb_deepwell, Gallery #517, Guild, `scenery/station.glb`)

Stout cratered basalt-stone plumb-golem hoisting a heavy rusted-iron U-arch barbell with twin cast-iron
spheres high overhead, cradling a glowing deep-violet cosmic orb encircled by a tilted luminous purple
orbital ring studded with orbiting stone moons — featuring a hooded stone brow hiding 4 glowing amber-gold
beady eyes above a massive upturned underbite stone jaw, a woven rust-orange canvas cross-strap harness
with twin steel buckles, a coiled corrugated tan hose with metal couplings slung over his right shoulder
(-X), dark rusted-iron knee pads, and wide squat 3-toed stone feet grounded flat on Z = 0.0.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `plumb_deepwell`:
  - Target budget: 1,400–2,200 tris (<= 2,200 hard cap -> ~77%+ reduction from 9,028 raw tris!)
  - 1 OPAQUE PBR material (`M_PlumbDeepwell`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "plumb_deepwell"
  - Extras: {"model": "plumb_deepwell", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges)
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

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/plumb_deepwell"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/plumb_deepwell.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "plumb_deepwell"
DISPLAY_NAME = "Plumb Deepwell"
GALLERY_ID = 517
COLLECTION = "Guild"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PlumbDeepwell"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 9028
ORIG_PACKED_TRIS = 9028
ORIG_MAX_M = 0.75
ORIG_DIMS_BLENDER = [1.0, 0.44154, 0.98126]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >= 14px Gutters for 6px Dilation)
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


def build_grid_rects(
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0068,
    meta_fn=None,
) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.006 and rv1 > rv0 + 0.006, f"Grid cell too small for {prefix}_{i}"
        meta = {"index": i}
        if meta_fn is not None:
            meta.update(meta_fn(i))
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], pad_px: int = 6):
    """Mathematically assert ZERO pixel overlap between any pair of UV islands even AFTER 6px dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - pad_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - pad_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + pad_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        ni, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            nj, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and bx0 < ax1 and ay0 < by1 and by0 < ay1:
                raise AssertionError(
                    f"Dilated UV gutter overlap ({pad_px}px) between {ni} {(ax0,ay0,ax1,ay1)} and {nj} {(bx0,by0,bx1,by1)}"
                )


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Outward-Wound, Zero Repeated Edges)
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

    def _add_shell(
        self, name: str, role: str, local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect, smooth_flags: list[bool] | bool = True,
    ):
        self._verify_consistent_manifold(name, local_tris)

        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has degenerate/zero volume ({vol})!"

        # Explicit flat-sole outward cap check on z == 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            if abs(va.z) < 1e-6 and abs(vb.z) < 1e-6 and abs(vc.z) < 1e-6:
                n = (vb - va).cross(vc - va)
                assert n.z < -1e-12, f"Shell {name} has inward flat-sole cap (nz={n.z})!"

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

    def add_ring_stack(
        self, name: str, role: str, rings: list[list[Vector]],
        start_cap: Vector, end_cap: Vector, rect: AtlasRect,
        side_smooth: bool = True, cap_smooth: bool = False, uv_along_u: bool = True,
    ):
        n_rings = len(rings)
        n_seg = len(rings[0])
        verts = [Vector(start_cap)]
        ring_ids = []
        for ring in rings:
            row = []
            for p in ring:
                row.append(len(verts))
                verts.append(Vector(p))
            ring_ids.append(row)
        end_idx = len(verts)
        verts.append(Vector(end_cap))

        tris, uvs, sm = [], [], []

        def map_st(s_val, t_val):
            return (s_val, t_val) if uv_along_u else (t_val, s_val)

        r0 = ring_ids[0]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((0, r0[jn], r0[j]))
            uvs.append((map_st(0.02, 0.5 * (t0 + t1)), map_st(0.08, t1), map_st(0.08, t0)))
            sm.append(cap_smooth)

        for ri in range(n_rings - 1):
            sa = 0.08 + 0.84 * (ri / (n_rings - 1))
            sb = 0.08 + 0.84 * ((ri + 1) / (n_rings - 1))
            ra, rb = ring_ids[ri], ring_ids[ri + 1]
            for j in range(n_seg):
                jn = (j + 1) % n_seg
                t0 = 0.02 + 0.96 * (j / n_seg)
                t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append((map_st(sa, t0), map_st(sa, t1), map_st(sb, t1)))
                sm.append(side_smooth)
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append((map_st(sa, t0), map_st(sb, t1), map_st(sb, t0)))
                sm.append(side_smooth)

        rl = ring_ids[-1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((end_idx, rl[j], rl[jn]))
            uvs.append((map_st(0.98, 0.5 * (t0 + t1)), map_st(0.92, t0), map_st(0.92, t1)))
            sm.append(cap_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_sphere(
        self, name: str, role: str, center, radius: float, segs: int, rings: int,
        rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True, lump_amp: float = 0.0, seed: int = 0,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector, th: float = 0.0, ph: float = 0.0) -> Vector:
            lump = 1.0
            if lump_amp > 0.0:
                lump += lump_amp * math.sin(th * 3.0 + seed * 1.7) * math.sin(ph) * math.cos(ph * 2.0 + seed)
            return c + (R @ Vector((p.x * radius * sx * lump, p.y * radius * sy * lump, p.z * radius * sz * lump)))

        ring_list = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp)), theta, phi))
            ring_list.append(row)

        start_cap = xf(Vector((0.0, 0.0, 1.0)))
        end_cap   = xf(Vector((0.0, 0.0, -1.0)))
        self.add_ring_stack(
            name, role, ring_list, start_cap, end_cap, rect,
            side_smooth=smooth, cap_smooth=smooth, uv_along_u=False,
        )

    def add_torus(
        self, name: str, role: str, center, major_r: float, minor_r: float,
        segs_u: int, segs_v: int, rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True, minor_scale_z: float = 1.0,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * (i / segs_u)
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j / segs_v) + math.pi / segs_v
                rr = major_r + minor_r * math.cos(ph)
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * minor_scale_z * math.sin(ph) * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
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

    def add_loft_tube(
        self, name: str, role: str, points: list, radii: list,
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = True, cap_scale: float = 0.72, super_power: float = 0.92,
        flat_bottom_z: float = None,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()
                if t.length < 1e-6:
                    t = pts[i + 1] - pts[i]
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.92:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, npv, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ npv).normalized()
            else:
                ni = npv.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        def ring_at(pt, ni, bi, rx, ry, sc=1.0):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg) + math.pi / n_seg
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx * sc
                py = math.copysign(abs(st) ** super_power, st) * ry * sc
                v = pt + ni * px + bi * py
                if flat_bottom_z is not None and v.z < flat_bottom_z:
                    v = Vector((v.x, v.y, flat_bottom_z))
                row.append(v)
            return row

        rings = []
        ts, ns, bs = frames[0]
        rxs, rys = rxy[0]
        rms = 0.5 * (rxs + rys)
        rings.append(ring_at(pts[0] - ts * (rms * 0.25), ns, bs, rxs, rys, cap_scale))
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings.append(ring_at(pts[i], ni, bi, rxy[i][0], rxy[i][1], 1.0))
        te, ne, be = frames[-1]
        rxe, rye = rxy[-1]
        rme = 0.5 * (rxe + rye)
        rings.append(ring_at(pts[-1] + te * (rme * 0.25), ne, be, rxe, rye, cap_scale))

        start_cap = pts[0] - ts * (rms * 0.48)
        end_cap   = pts[-1] + te * (rme * 0.48)
        if flat_bottom_z is not None:
            if start_cap.z < flat_bottom_z:
                start_cap = Vector((start_cap.x, start_cap.y, flat_bottom_z))
            if end_cap.z < flat_bottom_z:
                end_cap = Vector((end_cap.x, end_cap.y, flat_bottom_z))

        self.add_ring_stack(
            name, role, rings, start_cap, end_cap,
            rect, side_smooth=side_smooth, cap_smooth=False, uv_along_u=True,
        )

    def add_squat_leg(self, name: str, role: str, stations: list, rect: AtlasRect, segs: int = 8):
        """
        Stout cratered stone leg with a broad 3-toed flat sole resting STRICTLY on Z = 0.000!
        stations: list of (cx, cy, z, rx, ry) ordered bottom (z=0.0) -> top (hip inside torso).
        """
        cx0, cy0, z0, rx0, ry0 = stations[0]
        cxt, cyt, zt, rxt, ryt = stations[-1]
        assert abs(z0) < 1e-9, f"Leg {name} must start flat on z=0.0!"

        rings = []
        for si, (cx, cy, z, rx, ry) in enumerate(stations):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * (j / segs)
                ct, st = math.cos(th), math.sin(th)
                # Subtle 3-toed broad front foot lobes on lower rings (si <= 1, st < 0 is -Y front!)
                toe_lobe = 1.0
                if si <= 1 and st < -0.15:
                    toe_lobe = 1.0 + 0.14 * max(0.0, math.cos(ct * 4.5))
                px = math.copysign(abs(ct) ** 0.78, ct) * rx * toe_lobe
                py = math.copysign(abs(st) ** 0.78, st) * ry * toe_lobe
                row.append(Vector((cx + px, cy + py, z)))
            rings.append(row)

        start_cap = Vector((cx0, cy0, 0.000))
        end_cap   = Vector((cxt, cyt, zt + 0.020))
        self.add_ring_stack(
            name, role, rings, start_cap, end_cap,
            rect, side_smooth=True, cap_smooth=False, uv_along_u=False,
        )


# ---------------------------------------------------------------------------
# Build Plumb Deepwell Geometry + Deterministic Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_plumb_deepwell_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >= 14px Gutters for 6px Dilation!) ===
    # Top Row (v: 0.610..0.988): Cratered stone torso, brow/jaw, arms, iron spheres & violet cosmic orb!
    r_torso   = reg(AtlasRect("stone_torso",    "stone_body",   0.012, 0.610, 0.305, 0.988))
    r_arm_r   = reg(AtlasRect("arm_r",          "stone_limb",   0.321, 0.806, 0.545, 0.988))
    r_arm_l   = reg(AtlasRect("arm_l",          "stone_limb",   0.321, 0.610, 0.545, 0.790))
    r_sph_r   = reg(AtlasRect("iron_sphere_r",  "iron_sphere",  0.561, 0.806, 0.768, 0.988, {"side": -1}))
    r_sph_l   = reg(AtlasRect("iron_sphere_l",  "iron_sphere",  0.561, 0.610, 0.768, 0.790, {"side":  1}))
    r_orb     = reg(AtlasRect("violet_orb",     "violet_orb",   0.784, 0.750, 0.988, 0.988))
    r_oring   = reg(AtlasRect("orbital_ring",   "purple_ring",  0.784, 0.610, 0.988, 0.734))

    # Mid Row (v: 0.285..0.594): Head brow/jaw/slit, iron U-bar, orange harness straps, coiled hose & legs!
    mid_rects = build_grid_rects(
        "mid", "mid", 15, cols=8, rows=2,
        u0=0.012, v0=0.285, u1=0.988, v1=0.594, pad=0.0068,
    )
    r_brow, r_jaw, r_slit, r_ubar = mid_rects[0:4]
    r_brow.name, r_brow.role = "stone_brow", "stone_head"
    r_jaw.name,  r_jaw.role  = "stone_jaw",  "stone_head"
    r_slit.name, r_slit.role = "eye_slit",   "dark_slit"
    r_ubar.name, r_ubar.role = "iron_ubar",  "iron_metal"

    r_strap_a, r_strap_b, r_belt, r_tether = mid_rects[4:8]
    r_strap_a.name, r_strap_a.role = "harness_strap_a", "orange_strap"
    r_strap_b.name, r_strap_b.role = "harness_strap_b", "orange_strap"
    r_belt.name,    r_belt.role    = "harness_belt",    "orange_strap"
    r_tether.name,  r_tether.role  = "energy_tether",   "purple_ring"

    r_leg_r, r_leg_l, r_knee_r, r_knee_l = mid_rects[8:12]
    r_leg_r.name,  r_leg_r.role  = "leg_r",      "stone_limb"
    r_leg_l.name,  r_leg_l.role  = "leg_l",      "stone_limb"
    r_knee_r.name, r_knee_r.role = "knee_pad_r", "iron_kneepad"
    r_knee_l.name, r_knee_l.role = "knee_pad_l", "iron_kneepad"

    r_hose_0, r_hose_1, r_hose_tail = mid_rects[12:15]
    r_hose_0.name,    r_hose_0.role    = "hose_loop_0", "ribbed_hose"
    r_hose_1.name,    r_hose_1.role    = "hose_loop_1", "ribbed_hose"
    r_hose_tail.name, r_hose_tail.role = "hose_tail_0", "hose_coupling"
    atlas.extend(mid_rects)

    # Bottom Row (v: 0.012..0.269): 4 eyes, 2 buckles, 2 palms, 6 fingers, 6 moons, 1 hose tail = 21 slots (11 cols x 2 rows = 22)
    bot_rects = build_grid_rects(
        "acc", "acc", 21, cols=11, rows=2,
        u0=0.012, v0=0.012, u1=0.988, v1=0.269, pad=0.0068,
    )
    eye_rects    = bot_rects[0:4]
    buckle_rects = bot_rects[4:6]
    palm_rects   = bot_rects[6:8]
    finger_rects = bot_rects[8:14]
    moon_rects   = bot_rects[14:20]
    r_hose_tail2 = bot_rects[20]
    for i, r in enumerate(eye_rects):
        r.name, r.role = f"amber_eye_{i}", "amber_eye"
    for i, r in enumerate(buckle_rects):
        r.name, r.role = f"steel_buckle_{i}", "steel_buckle"
    for i, r in enumerate(palm_rects):
        r.name, r.role = f"palm_{i}", "stone_limb"
    for i, r in enumerate(finger_rects):
        r.name, r.role = f"finger_{i}", "stone_finger"
    for i, r in enumerate(moon_rects):
        r.name, r.role = f"stone_moon_{i}", "stone_moon"
    r_hose_tail2.name, r_hose_tail2.role = "hose_tail_1", "hose_coupling"
    atlas.extend(bot_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    # -----------------------------------------------------------------------
    # 1. STOUT CRATERED STONE BARREL TORSO
    # -----------------------------------------------------------------------
    torso_stations = [
        # (z,     cy,     rx,    ry)
        (0.185,  0.010,  0.145, 0.115),
        (0.265,  0.004,  0.222, 0.168),
        (0.365, -0.002,  0.242, 0.182),
        (0.470,  0.004,  0.226, 0.172),
        (0.555,  0.014,  0.178, 0.142),
        (0.605,  0.022,  0.115, 0.098),
    ]
    n_tseg = 10
    t_rings = []
    for ri, (z, cy, rx, ry) in enumerate(torso_stations):
        row = []
        for s in range(n_tseg):
            th = 2.0 * math.pi * (s / n_tseg)
            ct, st = math.cos(th), math.sin(th)
            lump = 1.0 + 0.028 * math.sin(th * 3.0 + ri * 1.1)
            row.append(Vector((ct * rx * lump, cy + st * ry * lump, z)))
        t_rings.append(row)
    mb.add_ring_stack(
        "stone_torso", "stone_body", t_rings,
        start_cap=Vector((0.0, 0.010, 0.155)),
        end_cap=Vector((0.0, 0.022, 0.628)),
        rect=r_torso, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. HOODED STONE BROW, DARK VISOR SLIT, 4 GLOWING AMBER EYES & HERO UNDERBITE JAW!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "eye_slit", "dark_slit", (0.0, -0.125, 0.570), 1.0, segs=6, rings=3,
        rect=r_slit, scale_xyz=(0.122, 0.056, 0.036), smooth=False,
    )

    brow_pts = [
        Vector((0.0,  0.010, 0.618)),
        Vector((0.0, -0.095, 0.625)),
        Vector((0.0, -0.188, 0.602)),
    ]
    brow_rads = [(0.142, 0.036), (0.145, 0.030), (0.104, 0.018)]
    mb.add_loft_tube(
        "stone_brow", "stone_head", brow_pts, brow_rads, n_seg=6,
        rect=r_brow, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.72,
    )

    # FOUR bold glowing amber-gold beady eyes peeking clearly out of the dark visor slit!
    eye_specs = [
        (-0.062, -0.168, 0.573, 0.0175),
        (-0.021, -0.178, 0.576, 0.0190),
        ( 0.021, -0.178, 0.576, 0.0190),
        ( 0.062, -0.168, 0.573, 0.0175),
    ]
    for ei, (ex, ey, ez, er) in enumerate(eye_specs):
        mb.add_sphere(
            f"amber_eye_{ei}", "amber_eye", (ex, ey, ez), er, segs=5, rings=3,
            rect=eye_rects[ei], smooth=True,
        )

    # Massive protruding upturned shovel-like stone underbite jaw / chin!
    jaw_pts = [
        Vector((0.0, -0.065, 0.495)),
        Vector((0.0, -0.165, 0.508)),
        Vector((0.0, -0.236, 0.548)),
    ]
    jaw_rads = [(0.130, 0.056), (0.126, 0.048), (0.082, 0.026)]
    mb.add_loft_tube(
        "stone_jaw", "stone_head", jaw_pts, jaw_rads, n_seg=6,
        rect=r_jaw, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.68,
    )

    # -----------------------------------------------------------------------
    # 3. TWO MASSIVE RAISED CRATERED STONE ARMS & GIANT HANDS GRIPPING THE IRON SPHERES!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_arm, r_palm, f_offset in (
        (-1, "r", r_arm_r, palm_rects[0], 0),
        ( 1, "l", r_arm_l, palm_rects[1], 3),
    ):
        arm_pts = [
            Vector((side * 0.185,  0.005, 0.465)),
            Vector((side * 0.345,  0.000, 0.455)),
            Vector((side * 0.450, -0.005, 0.505)),
            Vector((side * 0.415, -0.012, 0.635)),
            Vector((side * 0.345, -0.015, 0.742)),
        ]
        arm_rads = [
            (0.082, 0.076), (0.074, 0.070), (0.078, 0.072),
            (0.068, 0.065), (0.062, 0.058),
        ]
        mb.add_loft_tube(
            f"arm_{s_lbl}", "stone_limb", arm_pts, arm_rads, n_seg=6,
            rect=r_arm, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.72, super_power=0.86,
        )

        palm_pts = [
            Vector((side * 0.338, -0.014, 0.742)),
            Vector((side * 0.314, -0.010, 0.828)),
        ]
        palm_rads = [(0.058, 0.052), (0.052, 0.048)]
        mb.add_loft_tube(
            f"palm_{s_lbl}", "stone_limb", palm_pts, palm_rads, n_seg=6,
            rect=r_palm, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.74, super_power=0.82,
        )

        finger_specs = [
            (0, 0.835, 0.848, -0.050, 0.025),
            (1, 0.788, 0.796, -0.080, 0.026),
            (2, 0.740, 0.746, -0.064, 0.024),
        ]
        for fi, zs, zt, yf, fr in finger_specs:
            f_pts = [
                Vector((side * 0.318, -0.015, zs)),
                Vector((side * 0.242,  yf, zt)),
            ]
            mb.add_loft_tube(
                f"finger_{s_lbl}_{fi}", "stone_finger", f_pts, [fr, fr * 0.86], n_seg=4,
                rect=finger_rects[f_offset + fi], up_hint=(0.0, 0.0, 1.0),
                side_smooth=False, cap_scale=0.76, super_power=0.76,
            )

    # -----------------------------------------------------------------------
    # 4. OVERHEAD RUSTED-IRON U-BAR ARCH & TWIN HEAVY CAST-IRON SPHERES
    # -----------------------------------------------------------------------
    sph_r_ctr = Vector((-0.232, -0.015, 0.768))
    sph_l_ctr = Vector(( 0.232, -0.015, 0.768))
    mb.add_sphere("iron_sphere_r", "iron_sphere", sph_r_ctr, 0.088, segs=10, rings=4, rect=r_sph_r, smooth=True)
    mb.add_sphere("iron_sphere_l", "iron_sphere", sph_l_ctr, 0.088, segs=10, rings=4, rect=r_sph_l, smooth=True)

    # Wide bent U-shaped rusted-iron tubular bar connecting both spheres overhead (reaches z = 0.99!)
    ubar_pts = [
        Vector((-0.232, -0.015, 0.825)),
        Vector((-0.226, -0.015, 0.922)),
        Vector((-0.178, -0.015, 0.976)),
        Vector(( 0.000, -0.015, 0.986)),
        Vector(( 0.178, -0.015, 0.976)),
        Vector(( 0.226, -0.015, 0.922)),
        Vector(( 0.232, -0.015, 0.825)),
    ]
    ubar_rads = [0.036, 0.027, 0.026, 0.026, 0.026, 0.027, 0.036]
    mb.add_loft_tube(
        "iron_ubar", "iron_metal", ubar_pts, ubar_rads, n_seg=6,
        rect=r_ubar, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.72, super_power=0.95,
    )

    # -----------------------------------------------------------------------
    # 5. GLOWING DEEP-VIOLET COSMIC ORB + SATURN-TILTED PURPLE ORBITAL RING + 6 STONE MOONS!
    # -----------------------------------------------------------------------
    orb_ctr = Vector((0.000, -0.015, 0.790))
    mb.add_sphere("violet_orb", "violet_orb", orb_ctr, 0.068, segs=10, rings=4, rect=r_orb, smooth=True)

    # Exact Saturn-like low-angle diagonal ellipse tilt matching plumb_deepwell.jpg!
    ring_euler = (math.radians(22.0), math.radians(-18.0), math.radians(6.0))
    mb.add_torus(
        "orbital_ring", "purple_ring", orb_ctr, major_r=0.162, minor_r=0.0072,
        segs_u=12, segs_v=3, rect=r_oring, rot_euler=ring_euler, smooth=True,
    )

    # Sleek glowing violet magnetic energy beam uniting Left Sphere <-> Center Violet Orb <-> Right Sphere!
    tether_pts = [
        Vector((-0.156, -0.015, 0.778)),
        Vector(( 0.000, -0.015, 0.790)),
        Vector(( 0.156, -0.015, 0.778)),
    ]
    mb.add_loft_tube(
        "energy_tether", "purple_ring", tether_pts, [0.0065, 0.0055, 0.0065], n_seg=3,
        rect=r_tether, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.95,
    )

    # 6 Tiny Weathered Stone Satellite Moons seated cleanly along the Saturn-tilted purple orbital ring!
    R_ring = Euler(ring_euler, "XYZ").to_matrix()
    for mi in range(6):
        th = 2.0 * math.pi * (mi / 6.0) + 0.30
        local_m = Vector((0.162 * math.cos(th), 0.162 * math.sin(th), 0.0))
        m_pos = orb_ctr + (R_ring @ local_m)
        m_rad = 0.0165 + 0.0025 * (mi % 2)
        mb.add_sphere(
            f"stone_moon_{mi}", "stone_moon", m_pos, m_rad, segs=4, rings=3,
            rect=moon_rects[mi], smooth=False,
        )

    # -----------------------------------------------------------------------
    # 6. WOVEN RUST-ORANGE CANVAS X-HARNESS STRAPS, WAIST BELT & 2 CRISP STEEL BUCKLES!
    # -----------------------------------------------------------------------
    def build_diag_strap(name: str, sign_x: int, rect: AtlasRect):
        pts = [
            Vector(( sign_x * 0.155,  0.095, 0.515)),
            Vector(( sign_x * 0.150, -0.105, 0.495)),
            Vector(( 0.000,          -0.188, 0.365)),
            Vector((-sign_x * 0.155, -0.125, 0.265)),
            Vector((-sign_x * 0.155,  0.105, 0.265)),
        ]
        rads = [(0.033, 0.016)] * len(pts)
        mb.add_loft_tube(
            name, "orange_strap", pts, rads, n_seg=4, rect=rect,
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.75, super_power=0.45,
        )

    build_diag_strap("harness_strap_a", -1, r_strap_a)
    build_diag_strap("harness_strap_b",  1, r_strap_b)

    mb.add_torus(
        "harness_belt", "orange_strap", (0.0, 0.002, 0.272), major_r=0.224, minor_r=0.022,
        segs_u=10, segs_v=4, rect=r_belt, scale_xyz=(1.02, 0.80, 1.45), smooth=False,
    )

    # 2 Proudly Prominent Brushed-Steel Rectangular Buckles sitting cleanly ON TOP of the front X-straps!
    for bi, sx in enumerate((-1, 1)):
        b_pts = [
            Vector((sx * 0.068, -0.180, 0.440)),
            Vector((sx * 0.108, -0.168, 0.412)),
        ]
        mb.add_loft_tube(
            f"steel_buckle_{bi}", "steel_buckle", b_pts, [(0.028, 0.016), (0.028, 0.016)], n_seg=4,
            rect=buckle_rects[bi], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.82, super_power=0.32,
        )

    # -----------------------------------------------------------------------
    # 7. COILED CORRUGATED TAN HOSE SLUNG OVER RIGHT SHOULDER (-X) + 2 METAL COUPLING TAILS!
    # -----------------------------------------------------------------------
    hose_loops = [
        ((-0.225,  0.006, 0.398), 0.132, 0.025, (0.08, math.radians(82.0), 0.18), (1.06, 0.84, 1.0), r_hose_0),
        ((-0.262,  0.014, 0.382), 0.142, 0.024, (0.14, math.radians(76.0), 0.25), (1.08, 0.86, 1.0), r_hose_1),
    ]
    for hi, (h_ctr, maj_r, min_r, h_rot, h_sc, h_rect) in enumerate(hose_loops):
        mb.add_torus(
            f"hose_loop_{hi}", "ribbed_hose", h_ctr, major_r=maj_r, minor_r=min_r,
            segs_u=12, segs_v=4, rect=h_rect, rot_euler=h_rot, scale_xyz=h_sc, smooth=True,
        )

    tail_defs = [
        ("hose_tail_0", [(-0.255, -0.096, 0.320), (-0.338, -0.115, 0.225)], [0.022, 0.024], r_hose_tail),
        ("hose_tail_1", [(-0.258,  0.032, 0.308), (-0.322,  0.002, 0.188)], [0.020, 0.023], r_hose_tail2),
    ]
    for t_name, t_pts, t_rads, t_rect in tail_defs:
        mb.add_loft_tube(
            t_name, "hose_coupling", t_pts, t_rads, n_seg=4, rect=t_rect,
            up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.76, super_power=0.92,
        )

    # -----------------------------------------------------------------------
    # 8. TWO SQUAT CRATERED STONE LEGS (FLAT ON Z = 0.000) & DARK RUSTED-IRON KNEE PADS!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_leg, r_knee in ((-1, "r", r_leg_r, r_knee_r), (1, "l", r_leg_l, r_knee_l)):
        leg_stations = [
            (side * 0.220, -0.018, 0.000, 0.092, 0.112),
            (side * 0.220, -0.014, 0.048, 0.088, 0.104),
            (side * 0.232,  0.006, 0.115, 0.084, 0.082),
            (side * 0.238, -0.012, 0.180, 0.094, 0.092),
            (side * 0.185,  0.005, 0.255, 0.098, 0.095),
        ]
        mb.add_squat_leg(f"leg_{s_lbl}", "stone_limb", leg_stations, r_leg, segs=8)

        kp_pts = [
            Vector((side * 0.246, -0.080, 0.145)),
            Vector((side * 0.252, -0.086, 0.210)),
        ]
        kp_rads = [(0.064, 0.028), (0.062, 0.026)]
        mb.add_loft_tube(
            f"knee_pad_{s_lbl}", "iron_kneepad", kp_pts, kp_rads, n_seg=6,
            rect=r_knee, up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.72, super_power=0.45,
        )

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
# Procedural 4 x 1024x1024 Cratered Basalt Stone, Rusted Iron, Orange Webbing & Violet Orb PBR Painter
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
            0.5 * np.sin(2.0 * math.pi * fu * u + p1) * np.cos(2.0 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2.0 * math.pi * (fu * u + fv * v) + p3) * np.sin(2.0 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _crater_field_2d(u, v, seed=0, n_craters=28, r_min=0.022, r_max=0.056):
    """Crisp small volcanic stone craters & raised basalt rims (NO giant dark spots!)."""
    rng = np.random.default_rng(seed)
    depth = np.zeros_like(u, dtype=np.float32)
    rim = np.zeros_like(u, dtype=np.float32)
    for _ in range(n_craters):
        cu = rng.uniform(0.05, 0.95)
        cv = rng.uniform(0.05, 0.95)
        cr = rng.uniform(r_min, r_max)
        d = np.sqrt((u - cu) ** 2 + (v - cv) ** 2) / cr
        pit = np.clip(1.0 - d * d, 0.0, 1.0) ** 1.4
        ring = np.exp(-(((d - 1.05) / 0.22) ** 2))
        depth = np.maximum(depth, pit)
        rim = np.maximum(rim, ring * 0.65)
    return depth, rim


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


def _height_to_normal(height: np.ndarray, strength: float = 2.8) -> np.ndarray:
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

    # Exact plumb_deepwell.jpg palette: brighter warm-grey pitted granite-basalt stone!
    STONE_DEEP  = np.array([0.235, 0.228, 0.222], dtype=np.float32)
    STONE_MID   = np.array([0.465, 0.450, 0.432], dtype=np.float32)
    STONE_HI    = np.array([0.655, 0.628, 0.592], dtype=np.float32)
    NAIL_PALE   = np.array([0.720, 0.680, 0.615], dtype=np.float32)

    IRON_DARK   = np.array([0.180, 0.175, 0.178], dtype=np.float32)
    IRON_MID    = np.array([0.415, 0.400, 0.392], dtype=np.float32)
    IRON_EDGE   = np.array([0.630, 0.610, 0.590], dtype=np.float32)
    RUST_WARM   = np.array([0.490, 0.235, 0.100], dtype=np.float32)
    RUST_DARK   = np.array([0.255, 0.115, 0.055], dtype=np.float32)

    STRAP_DARK  = np.array([0.360, 0.145, 0.052], dtype=np.float32)
    STRAP_MID   = np.array([0.600, 0.280, 0.105], dtype=np.float32)
    STRAP_HI    = np.array([0.720, 0.375, 0.150], dtype=np.float32)

    HOSE_DARK   = np.array([0.445, 0.420, 0.355], dtype=np.float32)
    HOSE_MID    = np.array([0.640, 0.605, 0.520], dtype=np.float32)
    HOSE_HI     = np.array([0.760, 0.725, 0.630], dtype=np.float32)

    AMBER_DEEP  = np.array([0.650, 0.280, 0.035], dtype=np.float32)
    AMBER_GLOW  = np.array([1.000, 0.680, 0.140], dtype=np.float32)
    AMBER_HOT   = np.array([1.000, 0.900, 0.500], dtype=np.float32)

    ORB_CORE    = np.array([0.055, 0.020, 0.240], dtype=np.float32)
    ORB_MID     = np.array([0.240, 0.090, 0.880], dtype=np.float32)
    ORB_RIM     = np.array([0.540, 0.340, 1.000], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.42, 0.40, 0.38], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.78
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("stone_body", "stone_limb", "stone_head", "stone_finger", "stone_moon"):
            # === PITTED VOLCANIC BASALT STONE SKIN WITH CRISP SMALL CRATERS & GRANITE GRAIN ===
            n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=27 + idx * 7, freq_u=16.0, freq_v=16.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=43 + idx * 7, freq_u=36.0, freq_v=36.0, octaves=3)

            n_crat = 34 if rect.role in ("stone_body", "stone_limb") else 16
            c_dep, c_rim = _crater_field_2d(lu, lv, seed=61 + idx * 11, n_craters=n_crat, r_min=0.020, r_max=0.052)

            h_st = np.clip(0.40 * n_big + 0.35 * n_med + 0.25 * n_fin - 0.35 * c_dep + 0.22 * c_rim, 0.0, 1.0)
            col = STONE_DEEP[None, None, :] * (1.0 - h_st[:, :, None]) + STONE_MID[None, None, :] * h_st[:, :, None]
            hi_m = np.clip((h_st - 0.55) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.65 * hi_m[:, :, None]) + STONE_HI[None, None, :] * (0.65 * hi_m[:, :, None])
            # Crisp subtle crater pit shading (realistic pitted stone, NOT leopard spots!)
            col = col * (1.0 - 0.30 * c_dep[:, :, None])

            if rect.role == "stone_finger":
                nail_m = np.clip((lu - 0.62) / 0.16, 0.0, 1.0) * np.clip((0.92 - lu) / 0.10, 0.0, 1.0)
                col = col * (1.0 - 0.65 * nail_m[:, :, None]) + NAIL_PALE[None, None, :] * (0.65 * nail_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_st - 0.28 * c_dep, 0.48, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.16 * hi_m + 0.08 * c_dep, 0.64, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.42 * n_med + 0.33 * n_fin - 0.55 * c_dep + 0.28 * c_rim, strength=3.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_slit":
            alb[y0:y1, x0:x1] = np.array([0.022, 0.020, 0.024], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 0.30
            orm[y0:y1, x0:x1, 1] = 0.92
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "amber_eye":
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 2.0
            rad = np.sqrt(dx * dx + dy * dy)
            hot = np.clip(1.0 - rad * 0.85, 0.0, 1.0) ** 1.3
            col = AMBER_DEEP[None, None, :] * (1.0 - hot[:, :, None]) + AMBER_GLOW[None, None, :] * hot[:, :, None]
            glint = np.exp(-(((dx + 0.22) / 0.24) ** 2 + ((dy - 0.22) / 0.24) ** 2))
            col = np.clip(col + AMBER_HOT[None, None, :] * (0.60 * glint[:, :, None]), 0.0, 1.0)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(AMBER_GLOW[None, None, :] * (0.55 + 0.45 * hot[:, :, None]), 0.0, 1.0)

        elif rect.role in ("iron_sphere", "iron_metal", "iron_kneepad", "steel_buckle"):
            n_big = _smooth_noise_2d(lu, lv, seed=101 + idx * 7, freq_u=5.0, freq_v=5.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=123 + idx * 7, freq_u=13.0, freq_v=13.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=145 + idx * 7, freq_u=26.0, freq_v=26.0, octaves=3)

            h_m = np.clip(0.45 * n_big + 0.35 * n_med + 0.20 * n_fin, 0.0, 1.0)
            if rect.role == "steel_buckle":
                col = (IRON_MID * 1.15)[None, None, :] * (1.0 - h_m[:, :, None]) + (IRON_EDGE * 1.32)[None, None, :] * h_m[:, :, None]
                rust_m = np.clip((n_big - 0.70) / 0.28, 0.0, 1.0) * 0.25
                met = 0.65
            elif rect.role == "iron_kneepad":
                col = (IRON_DARK * 0.85)[None, None, :] * (1.0 - h_m[:, :, None]) + (IRON_MID * 0.80)[None, None, :] * h_m[:, :, None]
                rust_m = np.clip((n_big * 0.6 + n_med * 0.4 - 0.46) / 0.32, 0.0, 1.0)
                met = 0.54
            else:
                col = IRON_DARK[None, None, :] * (1.0 - h_m[:, :, None]) + IRON_MID[None, None, :] * h_m[:, :, None]
                hi = np.clip((h_m - 0.58) / 0.40, 0.0, 1.0)
                col = col * (1.0 - 0.48 * hi[:, :, None]) + IRON_EDGE[None, None, :] * (0.48 * hi[:, :, None])
                rust_m = np.clip((n_big * 0.65 + n_med * 0.35 - 0.46) / 0.32, 0.0, 1.0)
                met = 0.58

            rust_c = RUST_DARK[None, None, :] * (1.0 - n_fin[:, :, None]) + RUST_WARM[None, None, :] * n_fin[:, :, None]
            col = col * (1.0 - 0.68 * rust_m[:, :, None]) + rust_c * (0.68 * rust_m[:, :, None])

            e_map = np.zeros_like(col)
            if rect.role == "iron_sphere":
                side = rect.meta.get("side", -1)
                target_u = 0.75 if side < 0 else 0.25
                d_u = np.minimum(np.abs(lu - target_u), 1.0 - np.abs(lu - target_u))
                bounce = np.clip((0.22 - d_u) / 0.18, 0.0, 1.0) * np.clip(1.0 - np.abs(lv - 0.50) * 1.6, 0.0, 1.0)
                col = col * (1.0 - 0.32 * bounce[:, :, None]) + ORB_MID[None, None, :] * (0.32 * bounce[:, :, None])
                e_map = ORB_MID[None, None, :] * (bounce[:, :, None] * 0.18)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_m, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 + 0.36 * rust_m, 0.28, 0.80)
            orm[y0:y1, x0:x1, 2] = np.clip(met - 0.40 * rust_m, 0.14, 0.74)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.50 * n_med + 0.50 * n_fin, strength=2.4)
            emi[y0:y1, x0:x1] = np.clip(e_map, 0.0, 1.0)

        elif rect.role == "orange_strap":
            n_w = _smooth_noise_2d(lu, lv, seed=171 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=3)
            weave_u = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 46.0)
            weave_v = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 18.0)
            weave = 0.55 * weave_u + 0.45 * weave_v
            edge_v = np.minimum(lv, 1.0 - lv)
            border = np.clip((0.12 - edge_v) / 0.10, 0.0, 1.0)

            h_s = np.clip(0.45 * weave + 0.55 * n_w, 0.0, 1.0)
            col = STRAP_DARK[None, None, :] * (1.0 - h_s[:, :, None]) + STRAP_MID[None, None, :] * h_s[:, :, None]
            col = col * (1.0 - 0.35 * (weave_u * n_w)[:, :, None]) + STRAP_HI[None, None, :] * (0.35 * (weave_u * n_w)[:, :, None])
            col = col * (1.0 - 0.38 * border[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * weave - 0.15 * border, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.08 * weave, 0.78, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.70 * weave + 0.30 * n_w, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("ribbed_hose", "hose_coupling"):
            # Warm sandy-tan corrugated hose with refined subtle annular grooves (NO harsh stripes!)
            n_h = _smooth_noise_2d(lu, lv, seed=211 + idx * 5, freq_u=6.0, freq_v=6.0, octaves=3)
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * (42.0 if rect.role == "ribbed_hose" else 18.0))
            col = HOSE_DARK[None, None, :] * (1.0 - 0.65 * rib[:, :, None]) + HOSE_MID[None, None, :] * (0.65 * rib[:, :, None])
            col = col * (1.0 - 0.40 * (rib * n_h)[:, :, None]) + HOSE_HI[None, None, :] * (0.40 * (rib * n_h)[:, :, None])
            met_arr = np.zeros_like(lu)
            rough_arr = np.clip(0.78 - 0.10 * rib, 0.64, 0.86)

            if rect.role == "hose_coupling":
                coup = np.clip((lu - 0.64) / 0.06, 0.0, 1.0)
                c_col = IRON_DARK[None, None, :] * (1.0 - rib[:, :, None]) + IRON_MID[None, None, :] * rib[:, :, None]
                col = col * (1.0 - coup[:, :, None]) + c_col * coup[:, :, None]
                met_arr = coup * 0.64
                rough_arr = rough_arr * (1.0 - coup) + 0.42 * coup

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * rib, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = rough_arr
            orm[y0:y1, x0:x1, 2] = met_arr
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * rib + 0.25 * n_h, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "violet_orb":
            n1 = _smooth_noise_2d(lu, lv, seed=251, freq_u=5.0, freq_v=5.0, octaves=4)
            n2 = _smooth_noise_2d(lu, lv, seed=269, freq_u=11.0, freq_v=11.0, octaves=3)
            swirl = np.clip(0.55 * n1 + 0.45 * n2, 0.0, 1.0)
            wisp = np.clip((swirl - 0.42) / 0.45, 0.0, 1.0)
            pole_glow = np.clip((np.abs(lv - 0.50) - 0.16) / 0.30, 0.0, 1.0)
            glow_f = np.clip(0.65 * wisp + 0.55 * pole_glow, 0.0, 1.0)

            col = ORB_CORE[None, None, :] * (1.0 - glow_f[:, :, None]) + ORB_MID[None, None, :] * glow_f[:, :, None]
            hot_w = np.clip((glow_f - 0.55) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.72 * hot_w[:, :, None]) + ORB_RIM[None, None, :] * (0.72 * hot_w[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.16
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(swirl, strength=1.4)
            emi[y0:y1, x0:x1] = np.clip(
                ORB_MID[None, None, :] * (0.35 + 0.55 * glow_f[:, :, None])
                + ORB_RIM[None, None, :] * (0.45 * hot_w[:, :, None]),
                0.0, 1.0,
            )

        elif rect.role == "purple_ring":
            n_p = _smooth_noise_2d(lu, lv, seed=293 + idx, freq_u=12.0, freq_v=6.0, octaves=3)
            pulse = 0.65 + 0.35 * np.sin(2.0 * math.pi * (lu * 6.0 + 0.8 * n_p))
            col = ORB_MID[None, None, :] * (1.0 - pulse[:, :, None]) + ORB_RIM[None, None, :] * pulse[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.20
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.95, 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_PlumbDeepwell)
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
    bsdf.inputs["Emission Strength"].default_value = 1.05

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

    world = bpy.data.worlds.new("PlumbDeepwell_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.47, 0.46, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.20, 2.05), t, 160.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 120.0, 1.8, (0.98, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (1.0, 0.97, 0.95))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t,  98.0, 1.5, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="plumb_deepwell_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.49))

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

    # Matched 3/4 matching plumb_deepwell.jpg (slight front-left 3/4 showing coiled hose, 4 eyes, underbite & cosmic orb!)
    im_3q = render_view("matched_3q", (-0.65, -2.02, 0.62), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y) straight-on view showcasing full barbell silhouette, glowing violet orb & orange X-harness!
    im_front = render_view("front", (0.0, -2.15, 0.52), (0.0, 0.0, 0.49), lens=50.0)
    # Side/Back 3/4 showcasing coiled tan hose drape, stone torso & overhead iron arch!
    im_back_3q = render_view("side_back", (-1.38, 1.62, 0.76), (0.0, 0.0, 0.49), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original station.glb 9,028t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
            orig_obj.name = f"orig_{MODEL_ID}"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    HERO_SCALE = ORIG_MAX_M * 1.15  # Prominent 0.75m Guild heavyweight comparison scale
    X_SEP = 0.56
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.90, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.78),               (3.1, 0.90, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.55, 1.12),               (3.1, 0.05, 1.45), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.88))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.85), vfov_deg=75.0)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 22, 34), outline=(154, 108, 214))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (plumb_deepwell.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y)", im_front, to_rec709_luma(im_front)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 26, 44))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(144, 98, 212), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 248, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(224, 214, 238), font=f_sub,
    )

    row_meta = [
        ("COLOR", (86, 52, 148), 1),
        ("GRAYSCALE (Rec.709)", (60, 58, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 248, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 244, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(118, 92, 156), width=1)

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
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} cratered stone plumb-golem mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_plumb_deepwell_mesh()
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
        "asset": MODEL_ID,
        "model": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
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
        "shelf_max_m": ORIG_MAX_M,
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
