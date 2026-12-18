#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Lord Gullet (lord_gullet, Gallery #592, Ring, `scenery/loop.glb`)

Corpulent wrinkled plum-purple glutton-ogre framed inside a gigantic pair of luminous electric-magenta
spectral energy jaws bristling with 18 razor-sharp plasma fangs (9 upper, 9 lower) — featuring a huge
hammered antique-brass belly plate suspended by weathered dark-leather shoulder straps with twin brass
buckles, a pinched toad-like head with blazing pinpoint white eyes, a cavernous gaping crimson gullet,
a massive slimy grey-purple lolling tongue with glossy saliva droplets, massive raised grasping purple
hands wearing triple-banded brass wrist bracers (plus an iron finger ring on his left index finger),
and two squat 3-toed legs tucked right behind the grounded lower energy jaw.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `lord_gullet`:
  - Target budget: 1,800–2,800 tris (~65–75% reduction from 7,254 raw tris!)
  - 1 OPAQUE PBR material (`M_LordGullet`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "lord_gullet"
  - Extras: {"model": "lord_gullet", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lord_gullet"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lord_gullet.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "lord_gullet"
DISPLAY_NAME = "Lord Gullet"
GALLERY_ID = 592
COLLECTION = "Ring"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_LordGullet"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 7254
ORIG_PACKED_TRIS = 7254
ORIG_MAX_M = 0.883
ORIG_DIMS_BLENDER = [1.0, 0.60262, 0.94339]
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
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0072,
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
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
        smooth: bool = True,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        ring_list = []
        for r in range(1, rings):
            phi = math.pi * (1.0 - r / rings)
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_list.append(row)

        start_cap = xf(Vector((0.0, 0.0, -1.0)))
        end_cap   = xf(Vector((0.0, 0.0,  1.0)))
        self.add_ring_stack(
            name, role, ring_list, start_cap, end_cap, rect,
            side_smooth=smooth, cap_smooth=smooth, uv_along_u=False,
        )

    def add_loft_tube(
        self, name: str, role: str, points: list, radii: list,
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = True, cap_scale: float = 0.72, super_power: float = 0.92,
        flat_bottom_z: float = None, uv_along_u: bool = True,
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
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rx, ry = rxy[i]
            rings.append(ring_at(pts[i], ni, bi, rx, ry, 1.0))

        t_s, _, _ = frames[0]
        t_e, _, _ = frames[-1]
        start_cap = pts[0] - t_s * (min(rxy[0]) * cap_scale)
        end_cap   = pts[-1] + t_e * (min(rxy[-1]) * cap_scale)
        if flat_bottom_z is not None:
            start_cap = Vector((start_cap.x, start_cap.y, max(flat_bottom_z, start_cap.z)))
            end_cap   = Vector((end_cap.x, end_cap.y, max(flat_bottom_z, end_cap.z)))

        self.add_ring_stack(
            name, role, rings, start_cap, end_cap, rect,
            side_smooth=side_smooth, cap_smooth=False, uv_along_u=uv_along_u,
        )


# ---------------------------------------------------------------------------
# Build Lord Gullet Geometry (~2,200 tris, 100% Watertight, 1 Connected Assembly)
# ---------------------------------------------------------------------------
def build_lord_gullet_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.72 -> 0.99): Brass Belly Plate, Corpulent Purple Body, Upper & Lower Spectral Jaws
    r_belly = AtlasRect("belly_plate", "brass_belly", 0.012, 0.730, 0.318, 0.985)
    r_body  = AtlasRect("body_belly",  "purple_skin", 0.338, 0.730, 0.650, 0.985)
    r_ujaw  = AtlasRect("upper_jaw",   "plasma_jaw",  0.670, 0.865, 0.985, 0.985)
    r_ljaw  = AtlasRect("lower_jaw",   "plasma_jaw",  0.670, 0.730, 0.985, 0.845)
    atlas.extend([r_belly, r_body, r_ujaw, r_ljaw])

    # Row 2 (v: 0.45 -> 0.71): Head, Maw, Tongue, Eyes, Drool, Arms, Legs, Bracers, Palms
    r_head   = AtlasRect("head_snout", "purple_skin", 0.012, 0.592, 0.165, 0.708)
    r_tongue = AtlasRect("tongue",     "slimy_tongue", 0.185, 0.592, 0.335, 0.708)
    r_maw    = AtlasRect("maw_cavity", "dark_maw",    0.355, 0.592, 0.458, 0.708)
    eye_drool_rects = build_grid_rects(
        "ed", "white_eye", 4, 4, 1, 0.005, 0.460, 0.465, 0.578, pad=0.0072,
    )
    eye_drool_rects[2].role = "drool_bead"
    eye_drool_rects[3].role = "drool_bead"

    limb_rects = build_grid_rects("limb", "purple_skin", 4, 2, 2, 0.478, 0.455, 0.785, 0.715, pad=0.0072)
    bracer_palm_rects = build_grid_rects("bp", "brass_bracer", 4, 2, 2, 0.798, 0.455, 0.992, 0.715, pad=0.0072)
    bracer_palm_rects[2].role = "purple_skin"
    bracer_palm_rects[3].role = "purple_skin"
    atlas.extend([r_head, r_tongue, r_maw] + eye_drool_rects + limb_rects + bracer_palm_rects)

    # Row 3 (v: 0.22 -> 0.44): Leather Straps, Back Belt, Buckles & 8 Grasping Fingers
    strap_rects = build_grid_rects("strap", "leather_strap", 5, 5, 1, 0.005, 0.230, 0.465, 0.440, pad=0.0072)
    strap_rects[3].role = "brass_buckle"
    strap_rects[4].role = "brass_buckle"
    finger_rects = build_grid_rects("finger", "purple_skin", 8, 4, 2, 0.478, 0.225, 0.992, 0.442, pad=0.0072)
    finger_rects[5].meta["has_ring"] = True  # Iconic dark iron ring on left index finger!
    atlas.extend(strap_rects + finger_rects)

    # Row 4 (v: 0.005 -> 0.215): 18 Luminous Crystalline Magenta Plasma Fangs (9 Upper + 9 Lower)
    fang_rects = build_grid_rects("fang", "plasma_fang", 18, 9, 2, 0.005, 0.005, 0.995, 0.215, pad=0.0072)
    atlas.extend(fang_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. CORPULENT WRINKLED PLUM-PURPLE GLUTTON BODY (`body_belly`)
    # -----------------------------------------------------------------------
    body_stations = [
        (0.0,  0.025, 0.215, 0.165, 0.135),  # heavy lower underbelly
        (0.0,  0.005, 0.295, 0.258, 0.212),  # wide bloated gut lower
        (0.0, -0.005, 0.395, 0.292, 0.235),  # massive belly equator
        (0.0,  0.008, 0.505, 0.285, 0.218),  # thick hunched chest
        (0.0,  0.022, 0.602, 0.242, 0.182),  # massive rounded hunched shoulders
        (0.0,  0.028, 0.678, 0.145, 0.118),  # fleshy neck mound
    ]
    b_rings = []
    for ri, (cx, cy, cz, rx, ry) in enumerate(body_stations):
        row = []
        for s in range(12):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 12)
            lump = 1.0 + 0.024 * math.sin(th * 3.0 + ri * 1.2)
            row.append(Vector((cx + math.cos(th) * rx * lump, cy + math.sin(th) * ry * lump, cz)))
        b_rings.append(row)
    mb.add_ring_stack(
        "body_belly", "purple_skin", b_rings,
        start_cap=Vector((0.0, 0.025, 0.195)),
        end_cap=Vector((0.0, 0.028, 0.708)),
        rect=r_body, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. HUGE HAMMERED ANTIQUE-BRASS BELLY CAULDRON PLATE + LEATHER SUSPENDERS & BUCKLES!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "belly_plate", "brass_belly", (0.0, -0.072, 0.375), 1.0, segs=12, rings=6,
        rect=r_belly, scale_xyz=(0.262, 0.202, 0.192), rot_euler=(math.radians(-10.0), 0.0, 0.0), smooth=True,
    )

    # Wide dark-leather suspender straps over both shoulders connecting brass plate front <-> back belt!
    for si, sx in enumerate((-1, 1)):
        s_pts = [
            Vector((sx * 0.118, -0.215, 0.505)),  # front rivet on brass plate
            Vector((sx * 0.155, -0.130, 0.595)),  # over front chest roll
            Vector((sx * 0.158,  0.015, 0.672)),  # crest of thick hunched shoulder
            Vector((sx * 0.155,  0.178, 0.580)),  # upper back
            Vector((sx * 0.145,  0.220, 0.425)),  # mid back
            Vector((sx * 0.135,  0.200, 0.305)),  # anchoring into back belt
        ]
        mb.add_loft_tube(
            f"strap_{'r' if sx < 0 else 'l'}", "leather_strap", s_pts,
            [(0.026, 0.012)] * len(s_pts), n_seg=4, rect=strap_rects[si],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.72, super_power=0.40,
        )

        # Chunky rectangular antique-brass suspender buckle on upper rim of brass belly plate!
        bk_pts = [
            Vector((sx * 0.114, -0.224, 0.492)),
            Vector((sx * 0.126, -0.214, 0.535)),
        ]
        mb.add_loft_tube(
            f"buckle_{'r' if sx < 0 else 'l'}", "brass_buckle", bk_pts,
            [(0.033, 0.016), (0.033, 0.016)], n_seg=4, rect=strap_rects[3 + si],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.78, super_power=0.32,
        )

    # Matching dark-leather back belt wrapping cleanly around the rear waist into the brass plate sides!
    belt_pts = [
        Vector((-0.235, -0.055, 0.325)),
        Vector((-0.265,  0.075, 0.320)),
        Vector((-0.175,  0.198, 0.312)),
        Vector(( 0.000,  0.238, 0.308)),
        Vector(( 0.175,  0.198, 0.312)),
        Vector(( 0.265,  0.075, 0.320)),
        Vector(( 0.235, -0.055, 0.325)),
    ]
    mb.add_loft_tube(
        "belt_back", "leather_strap", belt_pts, [(0.026, 0.014)] * len(belt_pts), n_seg=4,
        rect=strap_rects[2], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.72, super_power=0.42,
    )

    # -----------------------------------------------------------------------
    # 3. PINCHED TOAD-OGRE HEAD, BLAZING PINPOINT WHITE EYES, GAPING MAW & SLIMY LOLLING TONGUE!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "head_snout", "purple_skin", (0.000, -0.048, 0.704), 1.0, segs=8, rings=5,
        rect=r_head, scale_xyz=(0.098, 0.094, 0.075), rot_euler=(math.radians(-12.0), 0.0, 0.0), smooth=True,
    )
    # Dark cavernous gaping gullet mouth opening recessed right at front of head!
    mb.add_sphere(
        "maw_cavity", "dark_maw", (0.000, -0.112, 0.684), 1.0, segs=8, rings=4,
        rect=r_maw, scale_xyz=(0.072, 0.052, 0.060), rot_euler=(math.radians(-15.0), 0.0, 0.0), smooth=True,
    )
    # Two tiny blazing-white pinpoint eyes peeking out of fleshy brow bumps!
    mb.add_sphere("eye_r", "white_eye", (-0.034, -0.112, 0.748), 0.0145, segs=5, rings=3, rect=eye_drool_rects[0], smooth=True)
    mb.add_sphere("eye_l", "white_eye", ( 0.034, -0.112, 0.748), 0.0145, segs=5, rings=3, rect=eye_drool_rects[1], smooth=True)

    # Massive thick slimy grey-purple lolling tongue drooping boldly forward and right-down!
    tongue_pts = [
        Vector((0.000, -0.098, 0.668)),
        Vector((0.014, -0.160, 0.660)),
        Vector((0.034, -0.216, 0.625)),
        Vector((0.050, -0.246, 0.578)),
    ]
    tongue_rads = [(0.044, 0.022), (0.048, 0.024), (0.044, 0.022), (0.032, 0.018)]
    mb.add_loft_tube(
        "tongue", "slimy_tongue", tongue_pts, tongue_rads, n_seg=6,
        rect=r_tongue, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.80, super_power=0.88,
    )

    # Two glossy glistening opaque saliva drool strands hanging right from the tongue tip!
    mb.add_loft_tube(
        "drool_0", "drool_bead",
        [Vector((0.018, -0.205, 0.615)), Vector((0.018, -0.212, 0.548))],
        [0.0055, 0.0085], n_seg=4, rect=eye_drool_rects[2],
        up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.85, super_power=0.92,
    )
    mb.add_loft_tube(
        "drool_1", "drool_bead",
        [Vector((0.056, -0.236, 0.578)), Vector((0.060, -0.240, 0.522))],
        [0.0050, 0.0080], n_seg=4, rect=eye_drool_rects[3],
        up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.85, super_power=0.92,
    )

    # -----------------------------------------------------------------------
    # 4. THICK WRINKLED PURPLE ARMS, TRIPLE-BANDED BRASS WRIST BRACERS & CLAWED GRASPING HANDS!
    # -----------------------------------------------------------------------
    # Right arm (-X, viewer-left): reaching forward & outward with big grasping hand!
    arm_r_pts = [
        Vector((-0.210,  0.015, 0.545)),
        Vector((-0.305, -0.032, 0.495)),
        Vector((-0.382, -0.095, 0.468)),
    ]
    mb.add_loft_tube(
        "arm_r", "purple_skin", arm_r_pts, [0.092, 0.078, 0.066], n_seg=6,
        rect=limb_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.92,
    )
    bracer_r_pts = [
        Vector((-0.312, -0.038, 0.492)),
        Vector((-0.348, -0.068, 0.478)),
        Vector((-0.382, -0.096, 0.468)),
    ]
    mb.add_loft_tube(
        "bracer_r", "brass_bracer", bracer_r_pts, [0.082, 0.078, 0.074], n_seg=8,
        rect=bracer_palm_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.62, super_power=0.94,
    )
    mb.add_sphere(
        "palm_r", "purple_skin", (-0.422, -0.132, 0.465), 0.068, segs=6, rings=3,
        rect=bracer_palm_rects[2], scale_xyz=(0.95, 0.90, 1.08), smooth=True,
    )

    # 4 Chunky Curled Grasping Fingers on Right Hand (-X)!
    rf_specs = [
        # thumb up-inward
        ([(-0.415, -0.145, 0.515), (-0.405, -0.185, 0.562), (-0.365, -0.200, 0.580)], [0.022, 0.019, 0.014]),
        # upper finger
        ([(-0.448, -0.145, 0.505), (-0.472, -0.195, 0.522), (-0.445, -0.235, 0.515)], [0.021, 0.018, 0.013]),
        # mid finger
        ([(-0.458, -0.140, 0.462), (-0.482, -0.195, 0.462), (-0.448, -0.238, 0.455)], [0.022, 0.019, 0.014]),
        # lower pinky
        ([(-0.445, -0.135, 0.418), (-0.465, -0.185, 0.410), (-0.432, -0.222, 0.415)], [0.020, 0.017, 0.012]),
    ]
    for fi, (fpts, frads) in enumerate(rf_specs):
        mb.add_loft_tube(
            f"finger_r_{fi}", "purple_skin", fpts, frads, n_seg=4, rect=finger_rects[fi],
            up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.88,
        )

    # Left arm (+X, viewer-right): raised boldly higher in a greedy clutching gesture!
    arm_l_pts = [
        Vector(( 0.215,  0.015, 0.545)),
        Vector(( 0.312, -0.018, 0.565)),
        Vector(( 0.388, -0.055, 0.618)),
    ]
    mb.add_loft_tube(
        "arm_l", "purple_skin", arm_l_pts, [0.088, 0.072, 0.060], n_seg=6,
        rect=limb_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.92,
    )
    bracer_l_pts = [
        Vector(( 0.318, -0.020, 0.568)),
        Vector(( 0.352, -0.038, 0.592)),
        Vector(( 0.385, -0.054, 0.616)),
    ]
    mb.add_loft_tube(
        "bracer_l", "brass_bracer", bracer_l_pts, [0.076, 0.072, 0.068], n_seg=8,
        rect=bracer_palm_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.62, super_power=0.94,
    )
    mb.add_sphere(
        "palm_l", "purple_skin", (0.422, -0.078, 0.652), 0.058, segs=6, rings=3,
        rect=bracer_palm_rects[3], scale_xyz=(0.98, 0.88, 1.02), smooth=True,
    )

    # 4 Curled Clutching Fingers on Left Hand (+X), index finger wearing dark iron ring!
    lf_specs = [
        # thumb
        ([( 0.392, -0.095, 0.672), ( 0.368, -0.130, 0.708), ( 0.388, -0.148, 0.728)], [0.019, 0.016, 0.012]),
        # index finger (wearing iron ring!)
        ([( 0.425, -0.085, 0.695), ( 0.435, -0.118, 0.742), ( 0.402, -0.142, 0.752)], [0.019, 0.017, 0.012]),
        # middle finger
        ([( 0.455, -0.080, 0.678), ( 0.478, -0.115, 0.715), ( 0.448, -0.145, 0.728)], [0.019, 0.016, 0.012]),
        # lower finger
        ([( 0.462, -0.078, 0.635), ( 0.482, -0.112, 0.655), ( 0.452, -0.142, 0.668)], [0.018, 0.015, 0.011]),
    ]
    for fi, (fpts, frads) in enumerate(lf_specs):
        mb.add_loft_tube(
            f"finger_l_{fi}", "purple_skin", fpts, frads, n_seg=4, rect=finger_rects[4 + fi],
            up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.88,
        )

    # -----------------------------------------------------------------------
    # 5. TWO SQUAT 3-TOED PURPLE LEGS TUCKED RIGHT BEHIND THE LOWER SPECTRAL JAW!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_leg in ((-1, "r", limb_rects[2]), (1, "l", limb_rects[3])):
        leg_st = [
            (side * 0.258, -0.018, 0.165, 0.068, 0.088),  # wide stubby 3-toed foot
            (side * 0.255,  0.005, 0.220, 0.066, 0.072),  # squat ankle
            (side * 0.242,  0.020, 0.285, 0.082, 0.084),  # thick thigh
            (side * 0.195,  0.022, 0.345, 0.095, 0.092),  # hip root inside belly
        ]
        l_rings = []
        for ri, (lx, ly, lz, lrx, lry) in enumerate(leg_st):
            row = []
            for s in range(8):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / 8)
                ct, st = math.cos(th), math.sin(th)
                toe_f = 1.0 + (0.16 * abs(math.cos(th * 3.0)) if (ri == 0 and st < -0.2) else 0.0)
                row.append(Vector((lx + ct * lrx * toe_f, ly + st * lry * toe_f, lz)))
            l_rings.append(row)
        mb.add_ring_stack(
            f"leg_{s_lbl}", "purple_skin", l_rings,
            start_cap=Vector((side * 0.258, -0.018, 0.155)),
            end_cap=Vector((side * 0.195, 0.022, 0.360)),
            rect=r_leg, side_smooth=True, cap_smooth=False, uv_along_u=False,
        )

    # -----------------------------------------------------------------------
    # 6. GIANT LUMINOUS ELECTRIC-MAGENTA SPECTRAL ENERGY JAWS + 18 CRYSTALLINE FANGS!
    # -----------------------------------------------------------------------
    # Upper Spectral Jaw Horseshoe: sweeps high overhead (z ≈ 0.945) & curves down behind shoulders
    # cleanly embedding its two rear tips into the backs of arm_r/arm_l & shoulders (1 assembly!)
    n_jaw = 15
    ujaw_pts = []
    ujaw_rads = []
    for i in range(n_jaw):
        t = -1.0 + 2.0 * (i / (n_jaw - 1))
        ang = t * math.radians(108.0)
        x = math.sin(ang) * 0.455
        y = -0.145 * math.cos(ang) + 0.045
        z = 0.545 + 0.375 * (math.cos(t * math.pi * 0.5) ** 0.78)
        # Rear horns sweep cleanly inward into the backs of arm_r & arm_l (`y ≈ +0.015, x ≈ ±0.26`)!
        if abs(t) > 0.74:
            pull = (abs(t) - 0.74) / 0.26
            x = x * (1.0 - 0.38 * pull)
            y = y - 0.075 * pull
        ujaw_pts.append(Vector((x, y, z)))
        thick = 0.022 + 0.032 * (math.cos(t * math.pi * 0.5) ** 0.65)
        ujaw_rads.append((thick * 1.05, thick * 0.78))

    mb.add_loft_tube(
        "upper_jaw", "plasma_jaw", ujaw_pts, ujaw_rads, n_seg=6,
        rect=r_ujaw, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.86,
    )

    # Lower Spectral Jaw Horseshoe: cradles belly & feet from below (grounded cleanly on Z = 0.000!),
    # rear tips curve cleanly inward to anchor solidly into the backs of leg_r/leg_l (1 assembly!)
    ljaw_pts = []
    ljaw_rads = []
    for i in range(n_jaw):
        t = -1.0 + 2.0 * (i / (n_jaw - 1))
        ang = t * math.radians(110.0)
        x = math.sin(ang) * 0.448
        if abs(t) > 0.78:
            pull = (abs(t) - 0.78) / 0.22
            x = x * (1.0 - 0.32 * pull)
        y = -0.175 * math.cos(ang) + 0.055
        z = 0.340 - 0.305 * (math.cos(t * math.pi * 0.5) ** 0.80)
        ljaw_pts.append(Vector((x, y, z)))
        thick = 0.020 + 0.032 * (math.cos(t * math.pi * 0.5) ** 0.65)
        ljaw_rads.append((thick * 1.05, thick * 0.78))

    mb.add_loft_tube(
        "lower_jaw", "plasma_jaw", ljaw_pts, ljaw_rads, n_seg=6,
        rect=r_ljaw, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.86,
        flat_bottom_z=0.000,
    )

    # NINE Bold Menacing Upper Plasma Fangs pointing fiercely downward from the upper jaw!
    upper_fang_idx = [2, 3, 4, 5, 7, 9, 10, 11, 12]
    for fi, jidx in enumerate(upper_fang_idx):
        p_base = ujaw_pts[jidx]
        t_norm = abs(-1.0 + 2.0 * (jidx / (n_jaw - 1)))
        flen = 0.168 - 0.036 * (t_norm ** 1.3)
        frad = 0.038 - 0.008 * (t_norm ** 1.2)
        inw = Vector((-p_base.x * 0.18, -0.025, -1.0)).normalized()
        p_mid = p_base + inw * (flen * 0.50) + Vector((0.0, -0.012, 0.0))
        p_tip = p_base + inw * flen
        mb.add_loft_tube(
            f"upper_fang_{fi}", "plasma_fang",
            [p_base + Vector((0.0, 0.0, 0.014)), p_mid, p_tip],
            [frad, frad * 0.58, frad * 0.10], n_seg=4, rect=fang_rects[fi],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.42, super_power=0.82,
        )

    # NINE Bold Menacing Lower Plasma Fangs pointing fiercely upward from the lower jaw!
    lower_fang_idx = [2, 3, 4, 5, 7, 9, 10, 11, 12]
    for fi, jidx in enumerate(lower_fang_idx):
        p_base = ljaw_pts[jidx]
        t_norm = abs(-1.0 + 2.0 * (jidx / (n_jaw - 1)))
        flen = 0.170 - 0.034 * (t_norm ** 1.3)
        frad = 0.038 - 0.008 * (t_norm ** 1.2)
        inw = Vector((-p_base.x * 0.18, -0.020, 1.0)).normalized()
        p_mid = p_base + inw * (flen * 0.50) + Vector((0.0, -0.010, 0.0))
        p_tip = p_base + inw * flen
        mb.add_loft_tube(
            f"lower_fang_{fi}", "plasma_fang",
            [p_base - Vector((0.0, 0.0, 0.012)), p_mid, p_tip],
            [frad, frad * 0.58, frad * 0.10], n_seg=4, rect=fang_rects[9 + fi],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.42, super_power=0.82,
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
# Procedural 4 x 1024x1024 Glutton-Ogre, Hammered Brass & Electric Magenta Plasma PBR Painter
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

    # Exact lord_gullet.jpg Color Palette!
    PLUM_DEEP   = np.array([0.165, 0.088, 0.210], dtype=np.float32)
    PLUM_MID    = np.array([0.365, 0.205, 0.395], dtype=np.float32)
    PLUM_HI     = np.array([0.555, 0.365, 0.565], dtype=np.float32)
    PLUM_WARM   = np.array([0.460, 0.195, 0.315], dtype=np.float32)

    BRASS_DARK  = np.array([0.235, 0.145, 0.068], dtype=np.float32)
    BRASS_MID   = np.array([0.555, 0.385, 0.175], dtype=np.float32)
    BRASS_HI    = np.array([0.845, 0.675, 0.385], dtype=np.float32)

    LEATH_DARK  = np.array([0.135, 0.095, 0.068], dtype=np.float32)
    LEATH_MID   = np.array([0.275, 0.205, 0.145], dtype=np.float32)
    LEATH_HI    = np.array([0.405, 0.315, 0.220], dtype=np.float32)

    TONGUE_DARK = np.array([0.265, 0.185, 0.215], dtype=np.float32)
    TONGUE_MID  = np.array([0.465, 0.375, 0.400], dtype=np.float32)
    TONGUE_HI   = np.array([0.655, 0.565, 0.575], dtype=np.float32)

    MAW_DARK    = np.array([0.105, 0.025, 0.045], dtype=np.float32)
    MAW_RED     = np.array([0.320, 0.075, 0.115], dtype=np.float32)

    PLASMA_DEEP = np.array([0.240, 0.008, 0.220], dtype=np.float32)
    PLASMA_MID  = np.array([0.780, 0.025, 0.540], dtype=np.float32)
    PLASMA_HOT  = np.array([1.000, 0.720, 0.955], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.30, 0.18, 0.32], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.70
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "purple_skin":
            # === MOTTLED WRINKLED BRUISED PLUM-PURPLE OGRE SKIN WITH FAT FOLDS & PORES ===
            n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=29 + idx * 7, freq_u=16.0, freq_v=16.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=47 + idx * 7, freq_u=38.0, freq_v=38.0, octaves=3)
            folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 7.5 + 2.2 * n_big)

            h_s = np.clip(0.35 * n_big + 0.30 * n_med + 0.15 * n_fin + 0.20 * folds, 0.0, 1.0)
            col = PLUM_DEEP[None, None, :] * (1.0 - h_s[:, :, None]) + PLUM_MID[None, None, :] * h_s[:, :, None]
            warm_m = np.clip((n_big - 0.52) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.38 * warm_m[:, :, None]) + PLUM_WARM[None, None, :] * (0.38 * warm_m[:, :, None])
            hi_m = np.clip((h_s - 0.58) / 0.42, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi_m[:, :, None]) + PLUM_HI[None, None, :] * (0.55 * hi_m[:, :, None])

            met = np.zeros_like(lu, dtype=np.float32)
            rgh = np.clip(0.68 - 0.18 * hi_m + 0.10 * (1.0 - folds), 0.44, 0.84)

            # Iconic dark hammered-iron finger ring on left index finger!
            if rect.meta.get("has_ring"):
                ring_m = np.exp(-(((lu - 0.46) / 0.09) ** 2))
                col = col * (1.0 - 0.92 * ring_m[:, :, None]) + np.array([0.28, 0.27, 0.30])[None, None, :] * (0.92 * ring_m[:, :, None])
                met = np.maximum(met, ring_m * 0.85)
                rgh = np.clip(rgh - 0.38 * ring_m, 0.22, 0.85)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * folds, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = rgh
            orm[y0:y1, x0:x1, 2] = met
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * folds + 0.35 * n_med + 0.20 * n_fin, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("brass_belly", "brass_bracer", "brass_buckle"):
            # === HAMMERED BATTLE-SCARRED ANTIQUE-BRASS BELLY PLATE, TRIPLE BRACERS & BUCKLES ===
            n_big = _smooth_noise_2d(lu, lv, seed=61 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=79 + idx * 7, freq_u=16.0, freq_v=16.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=97 + idx * 7, freq_u=34.0, freq_v=34.0, octaves=3)

            h_b = np.clip(0.42 * n_big + 0.36 * n_med + 0.22 * n_fin, 0.0, 1.0)
            col = BRASS_DARK[None, None, :] * (1.0 - h_b[:, :, None]) + BRASS_MID[None, None, :] * h_b[:, :, None]
            hi_m = np.clip((h_b - 0.45) / 0.55, 0.0, 1.0)
            col = col * (1.0 - 0.72 * hi_m[:, :, None]) + BRASS_HI[None, None, :] * (0.72 * hi_m[:, :, None])

            groove = np.zeros_like(lu, dtype=np.float32)
            if rect.role == "brass_belly":
                # Warm golden specular highlight on upper dome + tarnished soot underside + sword-gash scratch!
                dome_hi = np.exp(-(((lu - 0.50) / 0.24) ** 2 + ((lv - 0.60) / 0.24) ** 2))
                col = col * (1.0 - 0.55 * dome_hi[:, :, None]) + BRASS_HI[None, None, :] * (0.55 * dome_hi[:, :, None])
                soot = np.clip((0.30 - lv) / 0.28, 0.0, 1.0)
                col = col * (1.0 - 0.52 * soot[:, :, None]) + (BRASS_DARK * 0.68)[None, None, :] * (0.52 * soot[:, :, None])
                # Iconic diagonal battle-gash scratch across the front of the brass plate!
                gash = np.exp(-((((lv - 0.54) - 0.45 * (lu - 0.52)) / 0.014) ** 2)) * np.exp(-(((lu - 0.52) / 0.085) ** 2))
                col = col * (1.0 - 0.75 * gash[:, :, None]) + (BRASS_DARK * 0.45)[None, None, :] * (0.75 * gash[:, :, None])
                groove = gash
            elif rect.role == "brass_bracer":
                # Iconic TRIPLE-BANDED brass wrist cuffs separated by dark leather/shadow channels!
                bands = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 3.0)
                trough = np.clip((0.35 - bands) / 0.22, 0.0, 1.0)
                col = col * (1.0 - 0.80 * trough[:, :, None]) + LEATH_DARK[None, None, :] * (0.80 * trough[:, :, None])
                groove = trough

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_b - 0.45 * groove, 0.35, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.16 * hi_m + 0.32 * groove, 0.30, 0.85)
            orm[y0:y1, x0:x1, 2] = np.clip(0.76 - 0.58 * groove, 0.15, 0.84)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_med + 0.25 * n_fin - 0.70 * groove, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "leather_strap":
            n_l = _smooth_noise_2d(lu, lv, seed=111 + idx * 5, freq_u=14.0, freq_v=14.0, octaves=4)
            col = LEATH_DARK[None, None, :] * (1.0 - n_l[:, :, None]) + LEATH_MID[None, None, :] * n_l[:, :, None]
            edge = np.exp(-(((lv - 0.14) / 0.03) ** 2)) + np.exp(-(((lv - 0.86) / 0.03) ** 2))
            col = col * (1.0 - 0.45 * np.clip(edge, 0, 1)[:, :, None]) + LEATH_HI[None, None, :] * (0.45 * np.clip(edge, 0, 1)[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.85
            orm[y0:y1, x0:x1, 1] = np.clip(0.76 - 0.14 * n_l, 0.56, 0.86)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.50 * n_l + 0.25 * np.clip(edge, 0, 1), strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_maw":
            n_m = _smooth_noise_2d(lu, lv, seed=131, freq_u=10.0, freq_v=10.0, octaves=3)
            col = MAW_DARK[None, None, :] * (1.0 - 0.55 * n_m[:, :, None]) + MAW_RED[None, None, :] * (0.55 * n_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.32
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * n_m, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "slimy_tongue":
            # === WET SLIMY GREY-PURPLE LOLLING TONGUE WITH CENTER CREASE & TASTE-BUD BUMPS ===
            n_t = _smooth_noise_2d(lu, lv, seed=141, freq_u=12.0, freq_v=12.0, octaves=4)
            bumps = _smooth_noise_2d(lu, lv, seed=149, freq_u=32.0, freq_v=32.0, octaves=2)
            crease = np.exp(-(((lv - 0.50) / 0.065) ** 2))
            col = TONGUE_DARK[None, None, :] * (1.0 - n_t[:, :, None]) + TONGUE_MID[None, None, :] * n_t[:, :, None]
            col = col * (1.0 - 0.35 * crease[:, :, None]) + TONGUE_DARK[None, None, :] * (0.35 * crease[:, :, None])
            hi = np.clip((n_t - 0.52) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi[:, :, None]) + TONGUE_HI[None, None, :] * (0.55 * hi[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.32 * crease, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.22  # slick wet slime gloss!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * bumps - 0.55 * crease + 0.20 * n_t, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "white_eye":
            alb[y0:y1, x0:x1] = np.array([1.0, 0.98, 1.0], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([1.0, 0.94, 1.0], dtype=np.float32)

        elif rect.role == "drool_bead":
            alb[y0:y1, x0:x1] = np.array([0.84, 0.80, 0.86], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.15
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.16, 0.14, 0.18], dtype=np.float32)

        elif rect.role in ("plasma_jaw", "plasma_fang"):
            # === DEEP ROYAL-MAGENTA SPECTRAL ENERGY JAWS & CRYSTALLINE FANGS WITH RAZOR WHITE-PINK LIGHTNING VEINS ===
            n_p1 = _smooth_noise_2d(lu, lv, seed=161 + idx * 3, freq_u=12.0, freq_v=7.0, octaves=4)
            n_p2 = _smooth_noise_2d(lu, lv, seed=179 + idx * 3, freq_u=24.0, freq_v=14.0, octaves=3)
            # Razor-sharp crystalline lightning crackle veins!
            crackle1 = (1.0 - np.abs(2.0 * n_p1 - 1.0)) ** 7.5
            crackle2 = (1.0 - np.abs(2.0 * n_p2 - 1.0)) ** 8.0
            veins = np.clip(crackle1 * 0.92 + crackle2 * 0.65, 0.0, 1.0)

            if rect.role == "plasma_fang":
                # Deep crystal magenta base -> hot glowing white-pink crystalline tip!
                tip_hot = np.clip((lu - 0.62) / 0.38, 0.0, 1.0) ** 1.6
                edge_gl = np.clip(veins * 0.85 + tip_hot * 0.72, 0.0, 1.0)
            else:
                edge_gl = np.clip(veins * 0.92, 0.0, 1.0)

            col = PLASMA_DEEP[None, None, :] * (1.0 - n_p1[:, :, None]) + PLASMA_MID[None, None, :] * n_p1[:, :, None]
            col = col * (1.0 - edge_gl[:, :, None]) + PLASMA_HOT[None, None, :] * edge_gl[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.12 * edge_gl, 0.10, 0.28)
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.70 * crackle1 + 0.30 * n_p2, strength=3.6)
            # Deep jewel-like magenta core glow + intense white-hot crackle veins (NO pastel washout!)
            emi[y0:y1, x0:x1] = np.clip(
                PLASMA_MID[None, None, :] * (0.20 + 0.22 * n_p1[:, :, None])
                + PLASMA_HOT[None, None, :] * (0.78 * edge_gl[:, :, None]),
                0.0, 1.0,
            )

    def save_rgb(arr_f, path):
        img = Image.fromarray(np.clip(arr_f * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
        img.save(path, format="PNG")

    paths = {
        "albedo":   TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm":      TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal":   TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }
    save_rgb(alb, paths["albedo"])
    save_rgb(orm, paths["orm"])
    save_rgb(nrm, paths["normal"])
    save_rgb(emi, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Single OPAQUE glTF 2.0 PBR Material Setup
# ---------------------------------------------------------------------------
def build_opaque_pbr_material(obj, tex_paths: dict[str, Path]):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (260, 0)
    bsdf.inputs["Alpha"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(key: str, colorspace: str, loc):
        img = bpy.data.images.load(str(tex_paths[key]), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.location = loc
        return node

    t_alb = load_tex("albedo", "sRGB", (-360, 320))
    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

    t_orm = load_tex("orm", "Non-Color", (-360, 40))
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-80, 40)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = gltf_grp
    ao_node.location = (260, 260)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    t_nrm = load_tex("normal", "Non-Color", (-360, -240))
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-40, -240)
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    t_emi = load_tex("emissive", "sRGB", (-360, -520))
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25

    mat.blend_method = "OPAQUE" if hasattr(mat, "blend_method") else "OPAQUE"
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def export_glb(obj, out_glb: Path):
    for o in bpy.data.objects:
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(out_glb),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
    )


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Cycles CPU · Khronos PBR Neutral · #808080 Studio + BOPIS Cart)
# ---------------------------------------------------------------------------
def _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    mix = nt.nodes.new("ShaderNodeMixShader")
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.48, 0.48, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.52
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def _add_area_light(scene, name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(lo)
    lo.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return lo


def _add_camera(scene, name, loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new(name=name)
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.sensor_height = 24.0
        cd.angle_y = math.radians(vfov_deg)
    else:
        cd.lens = lens
    co = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(co)
    co.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.camera = co
    return co


def _render_studio_views(glb_path: Path, tmp_dir: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    tgt = (0.0, 0.0, 0.48)
    _add_area_light(scene, "Key",  ( 1.60, -2.05, 2.25), tgt, 165.0, 1.7, (1.00, 0.98, 0.96))
    _add_area_light(scene, "Fill", (-1.90, -1.50, 1.25), tgt,  80.0, 2.0, (0.95, 0.94, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.75), tgt, 110.0, 1.4, (0.98, 0.94, 1.00))

    views = {
        "matched_3q": ((-0.55, -2.15, 0.62), (0.0, 0.0, 0.48), 50.0),
        "front":      (( 0.00, -2.22, 0.52), (0.0, 0.0, 0.48), 50.0),
        "side_back":  (( 1.55,  1.65, 0.68), (0.0, 0.0, 0.48), 50.0),
    }
    out_paths = {}
    for k, (loc, t, lens) in views.items():
        _add_camera(scene, f"Cam_{k}", loc, t, lens=lens)
        fp = tmp_dir / f"{k}.png"
        scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        out_paths[k] = fp
    return out_paths


def _render_bopis_cart_comparison(new_glb: Path, tmp_dir: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32)

    def build_box(name, loc, scale_xyz, col_rgb):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        o = bpy.context.active_object
        o.name = name
        o.scale = scale_xyz
        mat = bpy.data.materials.new(f"M_{name}")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*col_rgb, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.85
        o.data.materials.append(mat)

    build_box("ShelfFloor", (0.0, 0.0, 0.93), (2.6, 1.0, 0.04), (0.36, 0.36, 0.36))
    build_box("ShelfTop",   (0.0, 0.0, 1.98), (2.6, 1.0, 0.04), (0.30, 0.30, 0.30))
    build_box("ShelfBack",  (0.0, 0.48, 1.45), (2.6, 0.04, 1.08), (0.28, 0.28, 0.28))

    # Import original `lord_gullet` from scenery/loop.glb on LEFT (-X)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    imported = [o for o in bpy.data.objects if o not in before]
    orig_obj = next((o for o in imported if o.name == MODEL_ID and o.type == "MESH"), None)
    for o in imported:
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    if orig_obj is not None:
        orig_obj.parent = None
        orig_obj.matrix_world.identity()
        verts = [Vector(v.co) for v in orig_obj.data.vertices]
        bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
        bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
        dims = bmax - bmin
        sc = ORIG_MAX_M / max(dims.x, dims.y, dims.z)
        cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
        orig_obj.scale = (sc, sc, sc)
        orig_obj.location = (-0.52 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.52, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.35)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.7, 1.90), tgt, 78.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.6, 1.50), tgt, 44.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.34), (0.0, 0.0, 1.34), vfov_deg=75.0)
    fp = tmp_dir / "bopis_cart.png"
    scene.render.filepath = str(fp)
    bpy.ops.render.render(write_still=True)
    return fp


def _to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def _fit_square(img: Image.Image, size: int, bg=(128, 128, 128)) -> Image.Image:
    canvas = Image.new("RGB", (size, size), bg)
    w, h = img.size
    sc = min(size / w, size / h)
    nw, nh = max(1, int(round(w * sc))), max(1, int(round(h * sc)))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2))
    return canvas


def compose_proof_sheet(studio_imgs: dict[str, Path], bopis_img: Path, tri_count: int, out_png: Path):
    TILE = 460
    PAD = 14
    HDR_H = 66
    LBL_H = 28
    RAIL_W = 36

    cols = 5
    rows = 2
    W = RAIL_W + PAD + cols * (TILE + PAD)
    H = HDR_H + PAD + rows * (LBL_H + TILE + PAD)

    sheet = Image.new("RGB", (W, H), (28, 28, 32))
    draw = ImageDraw.Draw(sheet)

    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        font_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
        font_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_rail  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    except Exception:
        font_title = font_sub = font_lbl = font_rail = ImageFont.load_default()

    draw.rectangle([0, 0, W, HDR_H], fill=(42, 22, 44))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(228, 56, 178))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(232, 188, 224), font=font_sub,
    )

    ref_im = _fit_square(Image.open(REF_JPG).convert("RGB"), TILE)
    m3q_im = _fit_square(Image.open(studio_imgs["matched_3q"]).convert("RGB"), TILE)
    frt_im = _fit_square(Image.open(studio_imgs["front"]).convert("RGB"), TILE)
    sbk_im = _fit_square(Image.open(studio_imgs["side_back"]).convert("RGB"), TILE)
    bop_im = _fit_square(Image.open(bopis_img).convert("RGB"), TILE)

    bop_col = bop_im.copy()
    bd = ImageDraw.Draw(bop_col)
    bd.rectangle([8, TILE - 32, 210, TILE - 6], fill=(24, 24, 28))
    bd.text((16, TILE - 27), f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", fill=(235, 235, 240), font=font_lbl)
    bd.rectangle([TILE - 196, TILE - 32, TILE - 8, TILE - 6], fill=(24, 24, 28))
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(255, 165, 235), font=font_lbl)

    bop_gry = _to_rec709_gray(bop_im)
    gd = ImageDraw.Draw(bop_gry)
    gd.rectangle([8, TILE - 32, 198, TILE - 6], fill=(24, 24, 28))
    gd.text((16, TILE - 27), "LEFT: Original (Luma)", fill=(235, 235, 240), font=font_lbl)
    gd.rectangle([TILE - 178, TILE - 32, TILE - 8, TILE - 6], fill=(24, 24, 28))
    gd.text((TILE - 170, TILE - 27), "RIGHT: New (Luma)", fill=(235, 235, 240), font=font_lbl)

    row0 = [
        (f"Gallery Ref ({MODEL_ID}.jpg)", ref_im),
        ("New — Matched 3/4", m3q_im),
        ("New — Front (-Y)", frt_im),
        ("New — Side/Back 3/4", sbk_im),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", bop_col),
    ]
    row1 = [
        (f"Gallery Ref ({MODEL_ID}.jpg) [Luma]", _to_rec709_gray(ref_im)),
        ("New — Matched 3/4 [Luma]", _to_rec709_gray(m3q_im)),
        ("New — Front (-Y) [Luma]", _to_rec709_gray(frt_im)),
        ("New — Side/Back 3/4 [Luma]", _to_rec709_gray(sbk_im)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m) [Luma]", bop_gry),
    ]

    for r_idx, (rail_lbl, row_items, rail_col) in enumerate([
        ("COLOR", row0, (198, 52, 156)),
        ("GRAYSCALE (Rec.709)", row1, (105, 108, 118)),
    ]):
        ry = HDR_H + PAD + r_idx * (LBL_H + TILE + PAD)
        draw.rectangle([6, ry, RAIL_W - 4, ry + LBL_H + TILE], fill=rail_col)
        rt = Image.new("RGBA", (LBL_H + TILE, RAIL_W - 10), (0, 0, 0, 0))
        rtd = ImageDraw.Draw(rt)
        rtd.text((14, 6), rail_lbl, fill=(245, 245, 248, 255), font=font_rail)
        rt = rt.rotate(90, expand=True)
        sheet.paste(rt, (6, ry), rt)

        for c_idx, (lbl, im) in enumerate(row_items):
            cx = RAIL_W + PAD + c_idx * (TILE + PAD)
            draw.rectangle([cx - 2, ry - 2, cx + TILE + 2, ry + LBL_H + TILE + 2], fill=(46, 46, 54))
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(54, 38, 56))
            draw.text((cx + 10, ry + 6), lbl, fill=(240, 240, 245), font=font_lbl)
            sheet.paste(im, (cx, ry + LBL_H))

    sheet.save(out_png, format="PNG")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    print(f"[1/6] Building watertight low-poly {DISPLAY_NAME} ({MODEL_ID}) geometry...")
    obj, atlas, shells_info = build_lord_gullet_mesh()
    tri_count = len(obj.data.polygons)
    print(f"      Built {len(shells_info)} outward watertight shells, {tri_count:,} tris, {len(obj.data.vertices):,} verts.")

    print("[2/6] Painting 4 x 1024x1024 OPAQUE PBR textures (6px UV gutter dilation)...")
    tex_paths = paint_pbr_textures(atlas)
    build_opaque_pbr_material(obj, tex_paths)

    out_glb = OUT_DIR / f"{MODEL_ID}.glb"
    print(f"[3/6] Exporting single-draw-call OPAQUE GLB -> {out_glb}...")
    export_glb(obj, out_glb)
    file_size = out_glb.stat().st_size
    print(f"      Exported {file_size:,} bytes ({file_size / (1024 * 1024):.2f} MiB).")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(out_glb)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for ln in cs_res.stdout.strip().splitlines():
        print("       ", ln)

    cvm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(out_glb)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    print("      check-vendor-mesh.mjs exit:", cvm_res.returncode)
    for ln in (cvm_res.stdout.strip() + "\n" + cvm_res.stderr.strip()).strip().splitlines():
        print("       ", ln)

    pf_res = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(out_glb), "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    pf_out = pf_res.stdout
    preflight = json.loads(pf_out[pf_out.find("{"):pf_out.rfind("}") + 1])
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight, indent=2) + "\n")
    passed_cnt = sum(1 for v in preflight["checks"].values() if v)
    total_cnt = len(preflight["checks"])
    print(f"      neon_preflight.py: {passed_cnt}/{total_cnt} checks passed (all_passed={preflight['all_passed']})")
    if not preflight["all_passed"]:
        for k, v in preflight["checks"].items():
            if not v:
                print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "model": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight["triangles"],
        "raw_gltf_vertices": preflight["raw_vertices"],
        "welded_1e5_vertices": preflight["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight["welded_topology"]["welded_shells"],
        "materials": preflight["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight["extras"],
        "bbox_min_blender_xyz": preflight["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight["bbox_max_blender"],
        "dimensions_blender_xyz": preflight["dims_blender"],
        "shelf_max_m": ORIG_MAX_M,
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight["welded_topology"],
        "normals": preflight["normals"],
        "self_intersections": preflight["self_intersections"],
        "assemblies": preflight["assemblies"],
        "uvs": preflight["uvs"],
        "preflight_all_passed": preflight["all_passed"],
        "preflight_checks": preflight["checks"],
        "file_size_bytes": file_size,
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_res.returncode,
            "stdout": cvm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": preflight["triangles"],
            "reduction_vs_raw_pct": round(100.0 * (1.0 - preflight["triangles"] / ORIG_RAW_TRIS), 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    with tempfile.TemporaryDirectory(prefix=f"{MODEL_ID}_proof_") as td:
        tmp_dir = Path(td)
        studio_imgs = _render_studio_views(out_glb, tmp_dir)
        bopis_img = _render_bopis_cart_comparison(out_glb, tmp_dir)
        compose_proof_sheet(studio_imgs, bopis_img, preflight["triangles"], OUT_DIR / "proof_sheet.png")

    print(f"Done! Proof sheet saved to: {OUT_DIR / 'proof_sheet.png'}")
    if cs_res.returncode != 0 or cvm_res.returncode != 0 or not preflight["all_passed"]:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
