#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Gorm the Guzzler (gorm_the_guzzler, Gallery #476, Ring, `scenery/loop.glb`)

Plump, globular pale-flesh belly-maw behemoth crowned by a tiny derpy thumb-head (two glossy dark-brown
beady eyes and a tiny horizontal slit mouth nestled in a fleshy double-chin collar) — featuring an enormous
3D-recessed crescent belly-grin framed by fleshy pink lips, a wet bumpy rosy tongue, and 20 individual
chunky yellowed-ivory human teeth (10 upper, 10 lower), mottled pale veined flesh with stitched pinkish-red
scars, thick wrinkled sausage arms and chubby 4-fingered hands hugging his tummy, a heavy riveted antique-
bronze championship belt with 6 vertical keeper loops and an embossed 3-chevron emblem buckle, and 4 stubby
conical pale nubbin legs planted squarely on Z = 0.0.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `gorm_the_guzzler`:
  - Target budget: 1,800–2,600 tris (~60–75% reduction from 6,417 raw tris!)
  - 1 OPAQUE PBR material (`M_GormTheGuzzler`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "gorm_the_guzzler"
  - Extras: {"model": "gorm_the_guzzler", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gorm_the_guzzler"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gorm_the_guzzler.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "gorm_the_guzzler"
DISPLAY_NAME = "Gorm the Guzzler"
GALLERY_ID = 476
COLLECTION = "Ring"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GormTheGuzzler"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6417
ORIG_PACKED_TRIS = 6417
ORIG_MAX_M = 0.703
ORIG_DIMS_BLENDER = [1.0, 0.78628, 0.86438]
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
            th = math.pi * 0.5 + 2.0 * math.pi * (i / segs_u)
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
# Build Gorm the Guzzler Geometry (~2,100 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_gorm_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.72 -> 0.99): Pale-Flesh Body Globe, Tiny Derpy Head, Wet Tongue, Mouth Cavity, Neck Roll
    r_body   = AtlasRect("body_globe",   "pale_flesh",   0.012, 0.730, 0.438, 0.985)
    r_head   = AtlasRect("head_nub",     "head_flesh",   0.456, 0.730, 0.648, 0.985)
    r_tongue = AtlasRect("belly_tongue", "wet_tongue",   0.666, 0.730, 0.834, 0.985)
    cav_neck = build_grid_rects("cn", "mouth_cav", 2, 1, 2, 0.848, 0.725, 0.992, 0.990, pad=0.0072)
    cav_neck[1].role = "pale_flesh"
    atlas.extend([r_body, r_head, r_tongue] + cav_neck)

    # Row 2 (v: 0.47 -> 0.71): Arms & Palms, 4 Stubby Nubbin Legs, Bronze Belt & Chevron Buckle, Pink Lips
    arm_rects  = build_grid_rects("arm", "pale_flesh", 4, 2, 2, 0.005, 0.470, 0.318, 0.712, pad=0.0072)
    leg_rects  = build_grid_rects("leg", "pale_flesh", 4, 2, 2, 0.332, 0.470, 0.585, 0.712, pad=0.0072)
    r_belt     = AtlasRect("belt_strap",  "bronze_belt",   0.602, 0.598, 0.835, 0.708)
    r_buckle   = AtlasRect("belt_buckle", "bronze_buckle", 0.602, 0.476, 0.835, 0.582)
    lip_rects  = build_grid_rects("lip", "fleshy_lip", 2, 1, 2, 0.848, 0.470, 0.992, 0.712, pad=0.0072)
    atlas.extend(arm_rects + leg_rects + [r_belt, r_buckle] + lip_rects)

    # Row 3 (v: 0.23 -> 0.46): 8 Chubby Fingers, 6 Bronze Belt Keeper Loops, 2 Glossy Brown Head Eyes
    finger_rects = build_grid_rects("finger", "flesh_finger", 8, 4, 2, 0.005, 0.228, 0.545, 0.458, pad=0.0072)
    loop_eye_rects = build_grid_rects("le", "bronze_belt", 8, 4, 2, 0.560, 0.228, 0.995, 0.458, pad=0.0072)
    loop_eye_rects[6].role = "beady_eye"
    loop_eye_rects[7].role = "beady_eye"
    atlas.extend(finger_rects + loop_eye_rects)

    # Row 4 (v: 0.005 -> 0.218): 20 Individual Chunky Human Teeth (10 Upper + 10 Lower)
    tooth_rects = build_grid_rects("tooth", "human_tooth", 20, 10, 2, 0.005, 0.005, 0.995, 0.218, pad=0.0072)
    atlas.extend(tooth_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. GIGANTIC GLOBULAR PALE-FLESH BODY WITH TRUE 3D RECESSED BELLY-MOUTH CAVERN!
    # -----------------------------------------------------------------------
    # Stations from bottom underbelly (z=0.145) up to shoulder base (z=0.775)
    body_st = [
        (0.118, 0.255, 0.235, 0.00),
        (0.188, 0.365, 0.332, 0.00),
        (0.275, 0.410, 0.368, 0.00),  # belt girth
        (0.368, 0.432, 0.386, 0.00),  # plump lower belly below grin
        (0.458, 0.438, 0.382, 0.13),  # lower grin recess
        (0.535, 0.425, 0.368, 0.16),  # deep grin cavern middle!
        (0.618, 0.388, 0.342, 0.02),  # plump overhanging upper chest/lip brow
        (0.702, 0.305, 0.270, 0.00),  # round bowling-ball upper dome
        (0.768, 0.175, 0.158, 0.00),  # neck base
    ]
    n_bseg = 16
    b_rings = []
    for ri, (bz, brx, bry, indent_amp) in enumerate(body_st):
        row = []
        for s in range(n_bseg):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_bseg)
            ct, st = math.cos(th), math.sin(th)
            px = ct * brx
            py = st * bry
            if indent_amp > 0.0 and st < -0.30:
                front_w = max(0.0, (-st - 0.30) / 0.70) ** 1.35
                py += indent_amp * front_w
            row.append(Vector((px, py, bz)))
        b_rings.append(row)
    mb.add_ring_stack(
        "body_globe", "pale_flesh", b_rings,
        start_cap=Vector((0.0, 0.0, 0.095)),
        end_cap=Vector((0.0, 0.0, 0.794)),
        rect=r_body, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. GAPING CRESCENT BELLY-MAW: DARK THROAT CAVITY, WET PINK TONGUE, SOFT FLESHY LIPS & 20 BIG HUMAN TEETH!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "mouth_cavity", "mouth_cav", (0.0, -0.232, 0.522), 1.0, segs=8, rings=4,
        rect=cav_neck[0], scale_xyz=(0.255, 0.075, 0.088), smooth=True,
    )
    mb.add_sphere(
        "belly_tongue", "wet_tongue", (0.0, -0.262, 0.476), 1.0, segs=8, rings=4,
        rect=r_tongue, scale_xyz=(0.202, 0.095, 0.044), rot_euler=(math.radians(8.0), 0.0, 0.0), smooth=True,
    )

    # Soft pale-flesh curved upper & lower lips seated cleanly into body_globe (`contact_components == 1`!)
    ulip_pts, llip_pts = [], []
    n_lip = 9
    for i in range(n_lip):
        t = -1.0 + 2.0 * (i / (n_lip - 1))
        ang = t * math.radians(52.0)
        xu = math.sin(ang) * 0.382
        yu = -math.cos(ang) * 0.328
        xl = math.sin(ang) * 0.392
        yl = -math.cos(ang) * 0.348
        zu = 0.614 + 0.022 * (t * t)
        zl = 0.428 + 0.148 * (t * t)
        ulip_pts.append(Vector((xu, yu, zu)))
        llip_pts.append(Vector((xl, yl, zl)))
    lip_rads = [0.014 + 0.008 * (1.0 - (-1.0 + 2.0 * (i / (n_lip - 1))) ** 2) for i in range(n_lip)]
    mb.add_loft_tube(
        "mouth_upper_lip", "fleshy_lip", ulip_pts, lip_rads, n_seg=5,
        rect=lip_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.68, super_power=0.88,
    )
    mb.add_loft_tube(
        "mouth_lower_lip", "fleshy_lip", llip_pts, lip_rads, n_seg=5,
        rect=lip_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.68, super_power=0.88,
    )

    # TWENTY Big Chunky Beveled Human Teeth (10 Upper + 10 Lower) proudly framing the belly grin!
    for ti in range(10):
        t = -0.82 + 1.64 * (ti / 9.0)
        ang = t * math.radians(48.0)
        tx = math.sin(ang) * 0.368
        ty_u = -math.cos(ang) * 0.325
        ty_l = -math.cos(ang) * 0.338
        w_t = 0.028 - 0.005 * abs(t)
        h_t = 0.048 - 0.010 * abs(t)
        # Upper tooth hanging prominently down from upper gumline
        zu_top = 0.612 + 0.020 * (t * t)
        mb.add_loft_tube(
            f"tooth_u_{ti}", "human_tooth",
            [Vector((tx, ty_u, zu_top)), Vector((tx * 0.99, ty_u - 0.006, zu_top - h_t))],
            [(w_t, 0.020), (w_t * 0.88, 0.014)], n_seg=4, rect=tooth_rects[ti],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.42,
        )
        # Lower tooth rising prominently up from lower gumline
        zl_bot = 0.432 + 0.134 * (t * t)
        mb.add_loft_tube(
            f"tooth_l_{ti}", "human_tooth",
            [Vector((tx, ty_l, zl_bot)), Vector((tx * 0.99, ty_l - 0.004, zl_bot + h_t * 0.86))],
            [(w_t * 0.94, 0.019), (w_t * 0.84, 0.014)], n_seg=4, rect=tooth_rects[10 + ti],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.42,
        )

    # -----------------------------------------------------------------------
    # 3. TINY DERPY THUMB-HEAD, DOUBLE-CHIN COLLAR ROLL & 2 GLOSSY BEADY DARK EYES!
    # -----------------------------------------------------------------------
    mb.add_torus(
        "neck_roll", "pale_flesh", (0.0, -0.020, 0.778), major_r=0.095, minor_r=0.038,
        segs_u=10, segs_v=4, rect=cav_neck[1], scale_xyz=(1.12, 1.05, 0.78), smooth=True,
    )
    mb.add_sphere(
        "head_nub", "head_flesh", (0.0, -0.025, 0.824), 1.0, segs=8, rings=5,
        rect=r_head, scale_xyz=(0.072, 0.068, 0.062), smooth=True,
    )
    mb.add_sphere("head_eye_r", "beady_eye", (-0.028, -0.084, 0.838), 0.0095, segs=5, rings=3, rect=loop_eye_rects[6], smooth=True)
    mb.add_sphere("head_eye_l", "beady_eye", ( 0.028, -0.084, 0.838), 0.0095, segs=5, rings=3, rect=loop_eye_rects[7], smooth=True)

    # -----------------------------------------------------------------------
    # 4. THICK WRINKLED SAUSAGE ARMS & CHUBBY 4-FINGERED HANDS HUGGING HIS BELLY!
    # -----------------------------------------------------------------------
    for side, s_lbl, r_arm, r_palm, f_off in (
        (-1, "r", arm_rects[0], arm_rects[2], 0),
        ( 1, "l", arm_rects[1], arm_rects[3], 4),
    ):
        # Shoulders tucked smoothly into the round bowling-ball sides of body_globe!
        a_pts = [
            Vector((side * 0.285,  0.025, 0.605)),  # smooth rounded shoulder root
            Vector((side * 0.425,  0.002, 0.538)),  # plump rounded upper arm
            Vector((side * 0.448, -0.098, 0.442)),  # bent pudgy elbow
            Vector((side * 0.365, -0.242, 0.380)),  # plump forearm hugging belly
            Vector((side * 0.275, -0.328, 0.355)),  # wrist
        ]
        mb.add_loft_tube(
            f"arm_{s_lbl}", "pale_flesh", a_pts, [0.105, 0.098, 0.088, 0.072, 0.056], n_seg=8,
            rect=r_arm, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.92,
        )
        mb.add_sphere(
            f"palm_{s_lbl}", "pale_flesh", (side * 0.252, -0.348, 0.352), 0.058, segs=6, rings=3,
            rect=r_palm, scale_xyz=(1.05, 0.65, 1.02), rot_euler=(0.0, 0.0, side * 0.48), smooth=True,
        )
        # 4 Chubby Splayed Fingers gripping his own belly right above the bronze belt!
        f_specs = [
            (0.042, 0.042, 0.019),  # thumb angled up-inward
            (0.018, 0.068, 0.018),  # index
            (-0.010, 0.070, 0.018), # middle
            (-0.036, 0.058, 0.016), # pinky
        ]
        for fi, (dz_f, reach_x, fr) in enumerate(f_specs):
            p0 = Vector((side * 0.235, -0.358, 0.352 + dz_f * 0.6))
            p1 = Vector((side * (0.235 - reach_x * 0.55), -0.384, 0.352 + dz_f * 0.9))
            p2 = Vector((side * (0.235 - reach_x),        -0.378, 0.352 + dz_f))
            mb.add_loft_tube(
                f"finger_{s_lbl}_{fi}", "flesh_finger", [p0, p1, p2], [fr, fr * 0.88, fr * 0.68],
                n_seg=4, rect=finger_rects[f_off + fi], up_hint=(0.0, 0.0, 1.0),
                side_smooth=True, cap_scale=0.72, super_power=0.88,
            )

    # -----------------------------------------------------------------------
    # 5. HEAVY RIVETED ANTIQUE-BRONZE BELT, 6 KEEPER LOOPS & EMBOSSED 3-CHEVRON BUCKLE!
    # -----------------------------------------------------------------------
    mb.add_torus(
        "belt_strap", "bronze_belt", (0.0, 0.0, 0.268), major_r=0.398, minor_r=0.032,
        segs_u=16, segs_v=4, rect=r_belt, scale_xyz=(1.02, 0.91, 1.55), smooth=False,
    )
    # Chunky Octagonal Front Antique-Bronze Championship Buckle Plaque with 3 Chevrons!
    bk_pts = [
        Vector((-0.118, -0.376, 0.268)),
        Vector((-0.058, -0.408, 0.268)),
        Vector(( 0.058, -0.408, 0.268)),
        Vector(( 0.118, -0.376, 0.268)),
    ]
    mb.add_loft_tube(
        "belt_buckle", "bronze_buckle", bk_pts,
        [(0.024, 0.058), (0.028, 0.070), (0.028, 0.070), (0.024, 0.058)], n_seg=4,
        rect=r_buckle, up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.62, super_power=0.32,
        uv_along_u=True,
    )
    # SIX Raised Vertical Bronze Riveted Keeper Loops spaced evenly around the waist!
    loop_angles_deg = [-145.0, -90.0, -40.0, 40.0, 90.0, 145.0]
    for li, deg in enumerate(loop_angles_deg):
        rad = math.radians(deg) - math.pi * 0.5  # deg=0 is front (-Y)
        lx = math.cos(rad) * 0.415 * 1.02
        ly = math.sin(rad) * 0.415 * 0.91
        mb.add_loft_tube(
            f"belt_loop_{li}", "bronze_belt",
            [Vector((lx, ly, 0.212)), Vector((lx, ly, 0.324))],
            [(0.018, 0.022), (0.018, 0.022)], n_seg=4, rect=loop_eye_rects[li],
            up_hint=(math.cos(rad), math.sin(rad), 0.0), side_smooth=False, cap_scale=0.68, super_power=0.38,
        )

    # -----------------------------------------------------------------------
    # 6. FOUR SHORT STUBBY CONICAL PALE NUBBIN LEGS GROUNDED SQUARELY ON Z = 0.000!
    # -----------------------------------------------------------------------
    leg_specs = [
        ("fr", -0.205, -0.175, -0.238, -0.198, leg_rects[0]),
        ("fl",  0.205, -0.175,  0.238, -0.198, leg_rects[1]),
        ("br", -0.195,  0.165, -0.228,  0.190, leg_rects[2]),
        ("bl",  0.195,  0.165,  0.228,  0.190, leg_rects[3]),
    ]
    for l_lbl, tx, ty, bx, by, r_leg in leg_specs:
        l_st = [
            (bx, by, 0.000, 0.036, 0.038),  # flat grounded stubby foot tip (Z == 0.000!)
            (0.65 * bx + 0.35 * tx, 0.65 * by + 0.35 * ty, 0.038, 0.058, 0.060),
            (0.30 * bx + 0.70 * tx, 0.30 * by + 0.70 * ty, 0.095, 0.082, 0.082),
            (tx, ty, 0.165, 0.098, 0.095),  # wide fleshy thigh root merging into belly
        ]
        l_rings = []
        for lx, ly, lz, lrx, lry in l_st:
            row = []
            for s in range(8):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / 8)
                row.append(Vector((lx + math.cos(th) * lrx, ly + math.sin(th) * lry, lz)))
            l_rings.append(row)
        mb.add_ring_stack(
            f"leg_{l_lbl}", "pale_flesh", l_rings,
            start_cap=Vector((bx, by, 0.000)),
            end_cap=Vector((tx, ty, 0.185)),
            rect=r_leg, side_smooth=True, cap_smooth=False, uv_along_u=False,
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
# Procedural 4 x 1024x1024 Pale-Flesh, Veins, Scars, Human Teeth & Antique-Bronze PBR Painter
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


def _height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _paint_stitched_scar(lu, lv, u0, v0, u1, v1, width=0.012):
    """Crisp stitched pinkish-red surgical/stretch scar with little cross-marks."""
    du, dv = u1 - u0, v1 - v0
    L2 = du * du + dv * dv + 1e-8
    t = np.clip(((lu - u0) * du + (lv - v0) * dv) / L2, 0.0, 1.0)
    px = u0 + t * du
    py = v0 + t * dv
    dist = np.sqrt((lu - px) ** 2 + (lv - py) ** 2)
    core = np.exp(-((dist / width) ** 2)) * ((t > 0.02) & (t < 0.98))
    cross = np.exp(-((dist / (width * 2.2)) ** 2)) * (np.abs(np.sin(t * math.pi * 8.0)) > 0.85) * ((t > 0.05) & (t < 0.95))
    return np.clip(core + 0.65 * cross, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact gorm_the_guzzler.jpg Color Palette!
    FLESH_SHADE = np.array([0.555, 0.445, 0.400], dtype=np.float32)
    FLESH_MID   = np.array([0.770, 0.670, 0.612], dtype=np.float32)
    FLESH_HI    = np.array([0.895, 0.818, 0.760], dtype=np.float32)
    VEIN_BLUE   = np.array([0.505, 0.495, 0.585], dtype=np.float32)
    SCAR_PINK   = np.array([0.545, 0.235, 0.255], dtype=np.float32)
    NAIL_DIRTY  = np.array([0.385, 0.315, 0.235], dtype=np.float32)

    LIP_PINK    = np.array([0.755, 0.565, 0.545], dtype=np.float32)
    LIP_DEEP    = np.array([0.545, 0.295, 0.320], dtype=np.float32)
    TONGUE_MID  = np.array([0.595, 0.245, 0.295], dtype=np.float32)
    TONGUE_HI   = np.array([0.780, 0.435, 0.475], dtype=np.float32)

    TOOTH_ROOT  = np.array([0.585, 0.505, 0.375], dtype=np.float32)
    TOOTH_IVORY = np.array([0.905, 0.855, 0.735], dtype=np.float32)
    TOOTH_HI    = np.array([0.968, 0.940, 0.860], dtype=np.float32)

    BRONZE_DARK = np.array([0.205, 0.145, 0.068], dtype=np.float32)
    BRONZE_MID  = np.array([0.495, 0.365, 0.165], dtype=np.float32)
    BRONZE_HI   = np.array([0.775, 0.615, 0.310], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.75, 0.64, 0.60], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.60
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("pale_flesh", "head_flesh", "flesh_finger"):
            # === MOTTLED PALE VEINED FLESH WITH ORGANIC FAT CREASES & STITCHED PINK SCARS ===
            n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=29 + idx * 7, freq_u=16.0, freq_v=16.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=47 + idx * 7, freq_u=38.0, freq_v=38.0, octaves=3)
            wrink = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 5.0 + 3.2 * n_big)
            veins = ((1.0 - np.abs(2.0 * n_med - 1.0)) ** 9.5) * 0.44

            h_f = np.clip(0.46 * n_big + 0.34 * n_med + 0.14 * n_fin + 0.06 * wrink, 0.0, 1.0)
            col = FLESH_SHADE[None, None, :] * (1.0 - h_f[:, :, None]) + FLESH_MID[None, None, :] * h_f[:, :, None]
            hi_m = np.clip((h_f - 0.52) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.62 * hi_m[:, :, None]) + FLESH_HI[None, None, :] * (0.62 * hi_m[:, :, None])
            col = col * (1.0 - veins[:, :, None]) + VEIN_BLUE[None, None, :] * veins[:, :, None]

            scar_m = np.zeros_like(lu, dtype=np.float32)
            if rect.name == "body_globe":
                # Iconic stitched pink scars on upper-left chest, upper-right shoulder, and lower belly!
                scar_m = np.maximum(scar_m, _paint_stitched_scar(lu, lv, 0.44, 0.72, 0.49, 0.80, 0.008))
                scar_m = np.maximum(scar_m, _paint_stitched_scar(lu, lv, 0.35, 0.78, 0.38, 0.86, 0.008))
                scar_m = np.maximum(scar_m, _paint_stitched_scar(lu, lv, 0.52, 0.32, 0.58, 0.39, 0.009))
                col = col * (1.0 - 0.72 * scar_m[:, :, None]) + SCAR_PINK[None, None, :] * (0.72 * scar_m[:, :, None])
                # Soft dark rose gumline shading inside the recessed belly-mouth region (lu≈0.50, lv≈0.50..0.68)
                maw_m = np.exp(-(((lu - 0.50) / 0.14) ** 2 + ((lv - 0.57) / 0.10) ** 2))
                col = col * (1.0 - 0.78 * maw_m[:, :, None]) + LIP_DEEP[None, None, :] * (0.78 * maw_m[:, :, None])
            elif rect.role == "head_flesh":
                # Iconic tiny derpy horizontal `-` slit mouth right between the 2 beady eyes! (lu=0.50, lv=0.56)
                slit = np.exp(-(((lu - 0.50) / 0.042) ** 2 + ((lv - 0.56) / 0.014) ** 2))
                col = col * (1.0 - 0.92 * slit[:, :, None]) + np.array([0.14, 0.08, 0.08])[None, None, :] * (0.92 * slit[:, :, None])
            elif rect.role == "flesh_finger":
                nail_m = np.clip((lu - 0.74) / 0.12, 0.0, 1.0)
                col = col * (1.0 - 0.82 * nail_m[:, :, None]) + NAIL_DIRTY[None, None, :] * (0.82 * nail_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_f - 0.25 * scar_m, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.58 - 0.14 * hi_m, 0.38, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.18 * wrink + 0.45 * n_med + 0.37 * n_fin - 0.65 * scar_m, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "fleshy_lip":
            # Soft natural pale flesh-pink lip rim blending cleanly into his pale belly skin!
            n_l = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=14.0, freq_v=12.0, octaves=4)
            creases = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 22.0 + 1.8 * n_l)
            col = LIP_DEEP[None, None, :] * (0.45 * (1.0 - n_l[:, :, None])) + LIP_PINK[None, None, :] * (0.55 + 0.45 * n_l[:, :, None])
            col = col * (0.90 + 0.14 * creases[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = 0.48
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * creases + 0.30 * n_l, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "wet_tongue":
            n_t = _smooth_noise_2d(lu, lv, seed=83, freq_u=14.0, freq_v=14.0, octaves=4)
            papillae = _smooth_noise_2d(lu, lv, seed=89, freq_u=44.0, freq_v=44.0, octaves=2)
            col = LIP_DEEP[None, None, :] * (1.0 - n_t[:, :, None]) + TONGUE_MID[None, None, :] * n_t[:, :, None]
            hi = np.clip((n_t - 0.52) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.58 * hi[:, :, None]) + TONGUE_HI[None, None, :] * (0.58 * hi[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.82
            orm[y0:y1, x0:x1, 1] = 0.18
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * papillae + 0.30 * n_t, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "mouth_cav":
            n_m = _smooth_noise_2d(lu, lv, seed=97, freq_u=10.0, freq_v=10.0, octaves=3)
            col = np.array([0.11, 0.03, 0.05], dtype=np.float32)[None, None, :] + np.array([0.16, 0.04, 0.06], dtype=np.float32)[None, None, :] * n_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.30
            orm[y0:y1, x0:x1, 1] = 0.26
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "human_tooth":
            n_th = _smooth_noise_2d(lu, lv, seed=111 + idx * 3, freq_u=10.0, freq_v=10.0, octaves=3)
            enamel = np.clip((lu - 0.15) / 0.65, 0.0, 1.0)
            col = TOOTH_ROOT[None, None, :] * (1.0 - enamel[:, :, None]) + TOOTH_IVORY[None, None, :] * enamel[:, :, None]
            hi = np.clip((n_th - 0.45) / 0.55, 0.0, 1.0) * enamel
            col = col * (1.0 - 0.55 * hi[:, :, None]) + TOOTH_HI[None, None, :] * (0.55 * hi[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * enamel, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_th, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "beady_eye":
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 2.0
            glint = np.exp(-(((dx + 0.25) / 0.22) ** 2 + ((dy - 0.28) / 0.22) ** 2))
            col = np.array([0.14, 0.045, 0.035], dtype=np.float32)[None, None, :] * (1.0 - glint[:, :, None]) + np.array([0.96, 0.94, 0.92], dtype=np.float32)[None, None, :] * glint[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.18, 0.16, 0.15], dtype=np.float32)[None, None, :] * glint[:, :, None]

        elif rect.role in ("bronze_belt", "bronze_buckle"):
            # === RIVETED WEATHERED ANTIQUE-BRONZE BELT & EMBOSSED 3-CHEVRON CHAMPIONSHIP BUCKLE ===
            n_big = _smooth_noise_2d(lu, lv, seed=151 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=173 + idx * 5, freq_u=22.0, freq_v=22.0, octaves=3)
            h_m = 0.55 * n_big + 0.45 * n_med
            col = BRONZE_DARK[None, None, :] * (1.0 - h_m[:, :, None]) + BRONZE_MID[None, None, :] * h_m[:, :, None]
            hi = np.clip((h_m - 0.45) / 0.55, 0.0, 1.0)
            col = col * (1.0 - 0.68 * hi[:, :, None]) + BRONZE_HI[None, None, :] * (0.68 * hi[:, :, None])

            emboss = np.zeros_like(lu, dtype=np.float32)
            if rect.role == "bronze_buckle":
                # Front -Y face of belt_buckle sits along lv in [0.35..0.65] (lv increases downward from +Z to -Z)!
                in_box = (np.abs(lu - 0.50) < 0.24) & (np.abs(lv - 0.50) < 0.13)
                col = np.where(in_box[:, :, None], col * 0.52, col)
                for cv in (0.43, 0.50, 0.57):
                    # Bold downward-pointing V chevron (lv larger at center lu=0.50!)
                    v_line = cv - 0.30 * np.abs(lu - 0.50)
                    ch = np.exp(-(((lv - v_line) / 0.015) ** 2)) * (np.abs(lu - 0.50) < 0.16)
                    emboss = np.maximum(emboss, ch)
                col = col * (1.0 - 0.88 * emboss[:, :, None]) + BRONZE_HI[None, None, :] * (0.88 * emboss[:, :, None])
            else:
                edge = np.exp(-(((lv - 0.14) / 0.04) ** 2)) + np.exp(-(((lv - 0.86) / 0.04) ** 2))
                emboss = np.clip(edge * 0.65, 0.0, 1.0)
                col = col * (1.0 - 0.45 * emboss[:, :, None]) + BRONZE_HI[None, None, :] * (0.45 * emboss[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * h_m, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.16 * np.maximum(hi, emboss), 0.22, 0.58)
            orm[y0:y1, x0:x1, 2] = 0.82
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_med + 0.70 * emboss, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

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
    nrm_map.inputs["Strength"].default_value = 0.88
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    t_emi = load_tex("emissive", "sRGB", (-360, -520))
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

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
    bg_env.inputs["Color"].default_value = (0.48, 0.48, 0.50, 1.0)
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

    tgt = (0.0, 0.0, 0.44)
    _add_area_light(scene, "Key",  ( 1.55, -2.05, 2.25), tgt, 150.0, 1.7, (1.00, 0.98, 0.96))
    _add_area_light(scene, "Fill", (-1.90, -1.50, 1.25), tgt,  75.0, 2.0, (0.95, 0.96, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.75), tgt, 100.0, 1.4, (0.98, 0.97, 1.00))

    views = {
        "matched_3q": ((-0.75, -1.98, 0.62), (0.0, 0.0, 0.44), 50.0),
        "front":      (( 0.00, -2.15, 0.48), (0.0, 0.0, 0.44), 50.0),
        "side_back":  (( 1.55,  1.60, 0.65), (0.0, 0.0, 0.44), 50.0),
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

    build_box("ShelfFloor", (0.0, 0.0, 0.93), (2.4, 0.9, 0.04), (0.36, 0.36, 0.36))
    build_box("ShelfTop",   (0.0, 0.0, 1.92), (2.4, 0.9, 0.04), (0.30, 0.30, 0.30))
    build_box("ShelfBack",  (0.0, 0.44, 1.42), (2.4, 0.04, 1.04), (0.28, 0.28, 0.28))

    # Import original `gorm_the_guzzler` from scenery/loop.glb on LEFT (-X)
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
        orig_obj.location = (-0.44 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.44, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.25)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 74.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 42.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.25), (0.0, 0.0, 1.25), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(42, 34, 28))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(195, 145, 78))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(228, 212, 192), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(248, 212, 145), font=font_lbl)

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
        ("COLOR", row0, (175, 128, 68)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(54, 46, 40))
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
    obj, atlas, shells_info = build_gorm_mesh()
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
