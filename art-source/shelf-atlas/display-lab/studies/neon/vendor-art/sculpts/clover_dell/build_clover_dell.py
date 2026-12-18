#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Clover Dell (clover_dell, Gallery #671, Charms, `scenery/attic.glb`)

Sprightly garden-elf/goblin heroine with freckled lime-chartreuse skin, starry sky-blue eyes, a bright
toothy grin, long pointed elf ears, wild layered magenta-to-pastel-pink spiky pigtails adorned with two
white 5-petal hair daisies, a gathered cream-ivory puffed-sleeve peasant blouse over rust-terracotta
leaf-stitched shortalls (right strap buttoned, left strap unhooked and dangling jauntily over her left
thigh), a woven golden straw sunhat slung diagonally behind her left back, ribbed cream knee-high socks
fading into deep forest-green ankles, chunky dark-leather lace-up gardening boots planted flat on Z=0.0,
and three thorny botanical vines — a spiraling pink-blossom vine wand held high in her raised right fist
(-X), a low sweeping leafy thorny vine arching left (-X), and a tall sweeping leafy thorny vine arching
high to the right (+X).

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `clover_dell`:
  - Target budget: 1,800–2,800 tris (~65–75% reduction from 7,728 raw tris!)
  - 1 OPAQUE PBR material (`M_CloverDell`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "clover_dell"
  - Extras: {"model": "clover_dell", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clover_dell"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/clover_dell.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "clover_dell"
DISPLAY_NAME = "Clover Dell"
GALLERY_ID = 671
COLLECTION = "Charms"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_CloverDell"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 7728
ORIG_PACKED_TRIS = 7728
ORIG_MAX_M = 0.695
ORIG_DIMS_BLENDER = [0.90762, 0.35463, 1.0]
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
        smooth: bool = True,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        # Bottom-to-top so lv=0.02 is bottom (-Z), lv=0.98 is top (+Z), and lu=0.50 is front (-Y)!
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

    def add_flower_star(
        self, name: str, role: str, center, radius: float, thickness: float,
        normal_dir, up_hint, rect: AtlasRect, n_petals: int = 5, spin_rad: float = 0.0,
    ):
        """Crisp 20-tri 5-petal 3D star blossom with 100% disjoint front/back UV halves!"""
        c = Vector(center)
        n = Vector(normal_dir).normalized()
        uh = Vector(up_hint)
        if abs(uh.dot(n)) > 0.92:
            uh = Vector((1.0, 0.0, 0.0)) if abs(n.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        u_ax = (uh - n * uh.dot(n)).normalized()
        v_ax = n.cross(u_ax).normalized()

        m = n_petals * 2
        verts = [
            c + n * (thickness * 0.58),   # 0: front golden center hub
            c - n * (thickness * 0.48),   # 1: back center hub
        ]
        rim_xy = []
        for k in range(m):
            ang = spin_rad + 2.0 * math.pi * (k / m)
            r_k = radius if (k % 2 == 0) else radius * 0.64
            cup = thickness * 0.16 if (k % 2 == 0) else -thickness * 0.04
            ca, sa = math.cos(ang), math.sin(ang)
            verts.append(c + (u_ax * ca + v_ax * sa) * r_k + n * cup)
            rim_xy.append((ca * (r_k / radius), sa * (r_k / radius)))

        tris, uvs = [], []
        # Front half maps to left side of rect (center u=0.255, v=0.50, r=0.21)
        # Back half maps to right side of rect (center u=0.745, v=0.50, r=0.21) -> ZERO UV overlap!
        fc_u, fc_v = 0.255, 0.500
        bc_u, bc_v = 0.745, 0.500
        r_uv = 0.215

        for k in range(m):
            kn = (k + 1) % m
            vk, vkn = 2 + k, 2 + kn
            xk, yk = rim_xy[k]
            xkn, ykn = rim_xy[kn]
            # Front petal fan (CCW around +n)
            tris.append((0, vk, vkn))
            uvs.append((
                (fc_u, fc_v),
                (fc_u + xk * r_uv, fc_v + yk * r_uv * 1.90),
                (fc_u + xkn * r_uv, fc_v + ykn * r_uv * 1.90),
            ))
            # Back petal fan (CCW around -n)
            tris.append((1, vkn, vk))
            uvs.append((
                (bc_u, bc_v),
                (bc_u + xkn * r_uv, bc_v + ykn * r_uv * 1.90),
                (bc_u + xk * r_uv, bc_v + yk * r_uv * 1.90),
            ))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Clover Dell Geometry (Heroic Botanical Garden-Elf, ~2,350 tris)
# ---------------------------------------------------------------------------
def build_clover_dell_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.73 -> 0.985): Hero Face, Woven Straw Sunhat, Hair Crown & Pointed Elf Ears
    r_head = AtlasRect("head", "face_skin", 0.012, 0.732, 0.318, 0.985)
    r_hat  = AtlasRect("straw_hat", "straw_hat", 0.338, 0.732, 0.652, 0.985)
    r_hcap = AtlasRect("hair_cap", "pink_hair", 0.672, 0.732, 0.822, 0.985)
    ear_rects = build_grid_rects("ear", "elf_ear", 2, 1, 2, 0.838, 0.725, 0.992, 0.992, pad=0.0072)
    atlas.extend([r_head, r_hat, r_hcap] + ear_rects)

    # Row 2 (v: 0.46 -> 0.71): Torso/Blouse, Terracotta Shortalls, 6 Spiky Pink Pigtail Locks
    r_torso  = AtlasRect("torso_upper", "torso_blouse", 0.012, 0.462, 0.278, 0.708)
    r_shorts = AtlasRect("shorts_hips", "terracotta_shorts", 0.298, 0.462, 0.562, 0.708)
    pigtail_rects = build_grid_rects("pigtail", "pink_hair", 6, 3, 2, 0.578, 0.455, 0.992, 0.715, pad=0.0072)
    atlas.extend([r_torso, r_shorts] + pigtail_rects)

    # Row 3 (v: 0.23 -> 0.44): Legs (Green/Cream Sock/Lime), Boots+Toes, Arms+Hands, Puff Sleeves & Bangs
    r_leg_r = AtlasRect("leg_r", "sock_leg", 0.012, 0.232, 0.148, 0.438)
    r_leg_l = AtlasRect("leg_l", "sock_leg", 0.168, 0.232, 0.304, 0.438)
    boot_rects = build_grid_rects("boot", "leather_boot", 4, 2, 2, 0.320, 0.225, 0.585, 0.445, pad=0.0072)
    arm_rects  = build_grid_rects("arm", "green_arm", 4, 2, 2, 0.600, 0.225, 0.790, 0.445, pad=0.0072)
    puff_bang_rects = build_grid_rects(
        "puff_bang", "cream_blouse", 4, 2, 2, 0.805, 0.225, 0.992, 0.445, pad=0.0072,
        meta_fn=lambda i: {"sub": "puff" if i < 2 else "bang"},
    )
    puff_bang_rects[2].role = "pink_hair"
    puff_bang_rects[3].role = "pink_hair"
    atlas.extend([r_leg_r, r_leg_l] + boot_rects + arm_rects + puff_bang_rects)

    # Row 4 (v: 0.01 -> 0.21): Overall Bib/Straps, 3 Vines, 7 Flowers (5 Pink + 2 White), 6 Leaves, 8 Thorns
    bib_rects   = build_grid_rects("bib_strap", "terracotta_strap", 3, 3, 1, 0.005, 0.112, 0.265, 0.215, pad=0.0072)
    vine_rects  = build_grid_rects("vine", "thorny_vine", 3, 3, 1, 0.005, 0.005, 0.265, 0.108, pad=0.0072)
    flower_rects = build_grid_rects(
        "flower", "pink_blossom", 8, 4, 2, 0.278, 0.005, 0.618, 0.215, pad=0.0072,
    )
    flower_rects[5].role = "white_daisy"
    flower_rects[6].role = "white_daisy"
    # flower_rects[7] unused spare (remove from atlas so zero wasted slots)
    flower_rects = flower_rects[:7]

    leaf_rects  = build_grid_rects("leaf", "vine_leaf", 6, 3, 2, 0.630, 0.005, 0.835, 0.215, pad=0.0072)
    thorn_rects = build_grid_rects("thorn", "vine_thorn", 8, 2, 4, 0.848, 0.005, 0.995, 0.215, pad=0.0072)
    atlas.extend(bib_rects + vine_rects + flower_rects + leaf_rects + thorn_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # Helper to build an upright ring stack bottom-to-top with lu=0.50 dead center FRONT (-Y)!
    def make_upright_rings(stations, segs=8, yaw_rad=0.0, pitch_rad=0.0, bulge_fn=None):
        rings = []
        cyaw, syaw = math.cos(yaw_rad), math.sin(yaw_rad)
        for ri, (cx, cy, cz, rx, ry) in enumerate(stations):
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                lx = math.cos(th) * rx
                ly = math.sin(th) * ry
                if bulge_fn is not None:
                    lx, ly = bulge_fn(ri, th, lx, ly)
                # rotate around local Z by yaw_rad
                wx = lx * cyaw - ly * syaw
                wy = lx * syaw + ly * cyaw
                wz = cz + wy * math.sin(pitch_rad)
                row.append(Vector((cx + wx, cy + wy, wz)))
            rings.append(row)
        return rings

    # -----------------------------------------------------------------------
    # 1. GROUNDED DARK-LEATHER LACE-UP GARDENING BOOTS (FLAT ON Z = 0.000!)
    # -----------------------------------------------------------------------
    # Right boot (-X, viewer-left): slightly back & angled out
    # Left boot (+X, viewer-right): slightly forward & angled out
    boot_specs = [
        ("r", -0.118,  0.018, math.radians(-16.0), boot_rects[0], boot_rects[2]),
        ("l",  0.104, -0.022, math.radians( 18.0), boot_rects[1], boot_rects[3]),
    ]
    for b_lbl, bx, by, byaw, r_shaft, r_toe in boot_specs:
        shaft_st = [
            (bx, by, 0.000, 0.042, 0.046),
            (bx, by, 0.032, 0.041, 0.044),
            (bx, by, 0.095, 0.035, 0.037),
            (bx, by, 0.168, 0.038, 0.040),
        ]
        b_rings = make_upright_rings(shaft_st, segs=8, yaw_rad=byaw)
        mb.add_ring_stack(
            f"boot_shaft_{b_lbl}", "leather_boot", b_rings,
            start_cap=Vector((bx, by, 0.000)),
            end_cap=Vector((bx, by, 0.174)),
            rect=r_shaft, side_smooth=True, cap_smooth=False, uv_along_u=False,
        )
        # Chunky rounded leather toe box extending forward along boot yaw direction (flat bottom Z=0.000!)
        fwd = Vector((math.sin(byaw), -math.cos(byaw), 0.0))
        toe_st = [
            (bx + fwd.x * 0.040, by + fwd.y * 0.040, 0.000, 0.041, 0.056),
            (bx + fwd.x * 0.046, by + fwd.y * 0.046, 0.024, 0.040, 0.054),
            (bx + fwd.x * 0.038, by + fwd.y * 0.038, 0.048, 0.033, 0.042),
        ]
        t_rings = make_upright_rings(toe_st, segs=8, yaw_rad=byaw)
        mb.add_ring_stack(
            f"boot_toe_{b_lbl}", "leather_boot", t_rings,
            start_cap=Vector((bx + fwd.x * 0.040, by + fwd.y * 0.040, 0.000)),
            end_cap=Vector((bx + fwd.x * 0.034, by + fwd.y * 0.034, 0.056)),
            rect=r_toe, side_smooth=True, cap_smooth=False, uv_along_u=False,
        )

    # -----------------------------------------------------------------------
    # 2. CURVY LEGS: DEEP FOREST-GREEN ANKLES -> RIBBED CREAM KNEE SOCKS -> LIME THIGHS!
    # -----------------------------------------------------------------------
    leg_r_st = [
        (-0.116,  0.016, 0.145, 0.029, 0.030),  # forest green ankle inside boot
        (-0.114,  0.010, 0.210, 0.035, 0.037),  # lower sock calf
        (-0.112, -0.004, 0.285, 0.043, 0.044),  # full calf / knee sock
        (-0.105, -0.008, 0.345, 0.045, 0.046),  # top of cream knee sock
        (-0.095, -0.002, 0.405, 0.058, 0.058),  # lime upper thigh
        (-0.072,  0.004, 0.455, 0.060, 0.058),  # hip root inside shorts
    ]
    mb.add_ring_stack(
        "leg_r", "sock_leg", make_upright_rings(leg_r_st, segs=8),
        start_cap=Vector((-0.116, 0.016, 0.135)),
        end_cap=Vector((-0.072, 0.004, 0.468)),
        rect=r_leg_r, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    leg_l_st = [
        ( 0.102, -0.020, 0.145, 0.029, 0.030),
        ( 0.092, -0.016, 0.215, 0.035, 0.037),
        ( 0.078, -0.018, 0.290, 0.043, 0.044),
        ( 0.074, -0.014, 0.350, 0.045, 0.046),
        ( 0.068, -0.006, 0.408, 0.058, 0.058),
        ( 0.058,  0.002, 0.455, 0.060, 0.058),
    ]
    mb.add_ring_stack(
        "leg_l", "sock_leg", make_upright_rings(leg_l_st, segs=8),
        start_cap=Vector((0.102, -0.020, 0.135)),
        end_cap=Vector((0.058, 0.002, 0.468)),
        rect=r_leg_l, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 3. TERRACOTTA SHORTALLS, LEAF-VEIN BIB, BUTTONED RIGHT STRAP & UNHOOKED LEFT STRAP!
    # -----------------------------------------------------------------------
    shorts_st = [
        (-0.012, 0.002, 0.402, 0.132, 0.088),   # flared short cuffs
        (-0.010, 0.004, 0.445, 0.144, 0.096),   # fullest curvy hip flare
        (-0.006, 0.004, 0.495, 0.122, 0.084),   # upper hip / pockets
        (-0.002, 0.002, 0.535, 0.086, 0.066),   # cinched waist band
    ]
    mb.add_ring_stack(
        "shorts_hips", "terracotta_shorts", make_upright_rings(shorts_st, segs=10),
        start_cap=Vector((-0.012, 0.002, 0.392)),
        end_cap=Vector((-0.002, 0.002, 0.548)),
        rect=r_shorts, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Upper torso: gathered cream-ivory blouse bodice -> freckled lime chest -> slender neck!
    torso_st = [
        (-0.002,  0.002, 0.515, 0.076, 0.058),  # waist tucked into shorts
        ( 0.000, -0.002, 0.568, 0.092, 0.072),  # gathered cream blouse waist
        ( 0.000, -0.010, 0.625, 0.108, 0.086),  # bust / ruffled cream blouse neckline
        ( 0.002, -0.002, 0.678, 0.095, 0.064),  # lime collarbone / shoulders
        ( 0.004,  0.004, 0.710, 0.036, 0.034),  # slender lime neck base
        ( 0.004,  0.002, 0.752, 0.033, 0.032),  # upper neck entering head
    ]
    mb.add_ring_stack(
        "torso_upper", "torso_blouse", make_upright_rings(torso_st, segs=10),
        start_cap=Vector((-0.002, 0.002, 0.505)),
        end_cap=Vector((0.004, 0.002, 0.765)),
        rect=r_torso, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Leaf-stitched terracotta front bib rising diagonally over the right-center chest!
    bib_pts = [
        Vector((-0.025, -0.072, 0.508)),
        Vector((-0.044, -0.086, 0.570)),
        Vector((-0.058, -0.072, 0.628)),
    ]
    mb.add_loft_tube(
        "overall_bib", "terracotta_strap", bib_pts,
        [(0.056, 0.016), (0.044, 0.015), (0.026, 0.013)], n_seg=4,
        rect=bib_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.68, super_power=0.38,
    )

    # Hooked right terracotta shoulder strap (-X) going cleanly up and over her right shoulder!
    strap_r_pts = [
        Vector((-0.058, -0.070, 0.622)),
        Vector((-0.068, -0.045, 0.676)),
        Vector((-0.058,  0.022, 0.686)),
        Vector((-0.048,  0.065, 0.600)),
        Vector((-0.042,  0.062, 0.515)),
    ]
    mb.add_loft_tube(
        "strap_r", "terracotta_strap", strap_r_pts, [(0.016, 0.008)] * 5, n_seg=4,
        rect=bib_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.70, super_power=0.40,
    )

    # Iconic UNHOOKED left terracotta strap dangling jauntily diagonally down her left hip/thigh (+X)!
    strap_l_pts = [
        Vector((-0.002, -0.086, 0.562)),
        Vector(( 0.024, -0.094, 0.510)),
        Vector(( 0.056, -0.094, 0.452)),
        Vector(( 0.076, -0.084, 0.404)),
    ]
    mb.add_loft_tube(
        "strap_loose_l", "terracotta_strap", strap_l_pts, [(0.017, 0.008)] * 4, n_seg=4,
        rect=bib_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.72, super_power=0.36,
    )

    # -----------------------------------------------------------------------
    # 4. RUFFLED CREAM PUFFED SLEEVES, POSE-ACCURATE GRADIENT-GREEN ARMS & HANDS!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "puff_sleeve_r", "cream_blouse", (-0.118, -0.002, 0.652), 0.062, segs=8, rings=4,
        rect=puff_bang_rects[0], scale_xyz=(1.12, 0.96, 0.92), rot_euler=(0.0, 0.25, 0.0), smooth=True,
    )
    mb.add_sphere(
        "puff_sleeve_l", "cream_blouse", ( 0.122, -0.004, 0.642), 0.064, segs=8, rings=4,
        rect=puff_bang_rects[1], scale_xyz=(1.14, 0.98, 0.92), rot_euler=(0.0, -0.25, 0.0), smooth=True,
    )

    # Right Arm (-X, viewer-left): bent outward at elbow, deep forest-green forearm raised to hold flower wand!
    arm_r_pts = [
        Vector((-0.115, -0.004, 0.635)),
        Vector((-0.175, -0.006, 0.578)),
        Vector((-0.232, -0.025, 0.592)),
        Vector((-0.268, -0.052, 0.660)),
    ]
    mb.add_loft_tube(
        "arm_r", "green_arm", arm_r_pts, [0.032, 0.027, 0.025, 0.022], n_seg=6,
        rect=arm_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.92,
        uv_along_u=False,
    )
    mb.add_sphere(
        "hand_r", "green_arm", (-0.272, -0.056, 0.678), 0.031, segs=6, rings=3,
        rect=arm_rects[2], scale_xyz=(0.95, 0.88, 1.15), smooth=True,
    )

    # Left Arm (+X, viewer-right): bent sassily with deep forest-green hand resting on left hip!
    arm_l_pts = [
        Vector(( 0.118, -0.004, 0.625)),
        Vector(( 0.188, -0.004, 0.565)),
        Vector(( 0.195, -0.018, 0.528)),
        Vector(( 0.118, -0.058, 0.492)),
    ]
    mb.add_loft_tube(
        "arm_l", "green_arm", arm_l_pts, [0.032, 0.027, 0.025, 0.021], n_seg=6,
        rect=arm_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.72, super_power=0.92,
        uv_along_u=False,
    )
    mb.add_sphere(
        "hand_l", "green_arm", (0.102, -0.068, 0.486), 0.027, segs=6, rings=3,
        rect=arm_rects[3], scale_xyz=(1.15, 0.72, 0.88), rot_euler=(0.0, 0.35, -0.35), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 5. EXPRESSIVE LIME HEAD, POINTED ELF EARS, WILD PINK PIGTAILS & 2 WHITE DAISIES!
    # -----------------------------------------------------------------------
    # Slightly jaunty tilted head (gentle head tilt toward viewer-right matching clover_dell.jpg!)
    head_ctr = Vector((0.008, -0.008, 0.804))
    head_rot = Euler((math.radians(-4.0), math.radians(7.0), math.radians(-5.0)), "XYZ").to_matrix()
    head_profile = [
        (-0.066, 0.034, 0.036),  # pointed cheerful chin
        (-0.042, 0.058, 0.056),  # smile / jaw
        (-0.012, 0.070, 0.068),  # rosy cheeks
        ( 0.020, 0.072, 0.070),  # starry blue eyes band
        ( 0.050, 0.066, 0.065),  # forehead / brows
        ( 0.072, 0.046, 0.048),  # crown
    ]
    h_rings = []
    for dz, rx, ry in head_profile:
        row = []
        for s in range(12):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 12)
            p_loc = Vector((math.cos(th) * rx, math.sin(th) * ry, dz))
            row.append(head_ctr + (head_rot @ p_loc))
        h_rings.append(row)
    mb.add_ring_stack(
        "head", "face_skin", h_rings,
        start_cap=head_ctr + (head_rot @ Vector((0.0, 0.0, -0.074))),
        end_cap=head_ctr + (head_rot @ Vector((0.0, 0.0,  0.082))),
        rect=r_head, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )

    # Two long pointed elf ears poking cleanly out through the pink pigtails!
    ear_r_pts = [
        head_ctr + (head_rot @ Vector((-0.058, -0.004, -0.004))),
        head_ctr + (head_rot @ Vector((-0.098,  0.008,  0.002))),
        head_ctr + (head_rot @ Vector((-0.132,  0.022,  0.006))),
    ]
    mb.add_loft_tube(
        "ear_r", "elf_ear", ear_r_pts, [(0.010, 0.019), (0.007, 0.013), (0.003, 0.004)], n_seg=4,
        rect=ear_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.60, super_power=0.80,
    )
    ear_l_pts = [
        head_ctr + (head_rot @ Vector(( 0.058, -0.004,  0.002))),
        head_ctr + (head_rot @ Vector(( 0.104,  0.008,  0.018))),
        head_ctr + (head_rot @ Vector(( 0.142,  0.022,  0.036))),
    ]
    mb.add_loft_tube(
        "ear_l", "elf_ear", ear_l_pts, [(0.010, 0.019), (0.007, 0.013), (0.003, 0.004)], n_seg=4,
        rect=ear_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.60, super_power=0.80,
    )

    # Magenta-pink hair crown cap + swept front bangs + 6 lush spiky layered pigtail plumes!
    mb.add_sphere(
        "hair_cap", "pink_hair", head_ctr + (head_rot @ Vector((0.0, 0.012, 0.024))), 0.078,
        segs=8, rings=4, rect=r_hcap, scale_xyz=(1.06, 1.02, 0.94), smooth=True,
    )
    # Swept front bangs parting cleanly at center forehead and framing her temples
    bang_r_pts = [
        head_ctr + (head_rot @ Vector((-0.008, -0.048, 0.068))),
        head_ctr + (head_rot @ Vector((-0.056, -0.042, 0.048))),
        head_ctr + (head_rot @ Vector((-0.095, -0.015, -0.025))),
    ]
    mb.add_loft_tube(
        "bang_r", "pink_hair", bang_r_pts, [(0.020, 0.014), (0.020, 0.013), (0.008, 0.006)], n_seg=4,
        rect=puff_bang_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.62, super_power=0.75,
    )
    bang_l_pts = [
        head_ctr + (head_rot @ Vector(( 0.008, -0.048, 0.068))),
        head_ctr + (head_rot @ Vector(( 0.056, -0.040, 0.046))),
        head_ctr + (head_rot @ Vector(( 0.092, -0.012, -0.022))),
    ]
    mb.add_loft_tube(
        "bang_l", "pink_hair", bang_l_pts, [(0.020, 0.014), (0.020, 0.013), (0.008, 0.006)], n_seg=4,
        rect=puff_bang_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.62, super_power=0.75,
    )

    # 6 Lush Layered Twin Pigtail Plumes bursting high and cascading down behind both elf ears!
    pigtail_defs = [
        # Right pigtail (-X): upper crest, outer fan, lower cascade
        ("pigtail_r_0", [(-0.042, 0.010, 0.875), (-0.096, 0.016, 0.922), (-0.150, 0.024, 0.865)], [0.036, 0.038, 0.013]),
        ("pigtail_r_1", [(-0.056, 0.018, 0.858), (-0.128, 0.026, 0.848), (-0.175, 0.038, 0.775)], [0.034, 0.034, 0.011]),
        ("pigtail_r_2", [(-0.054, 0.030, 0.822), (-0.118, 0.040, 0.775), (-0.140, 0.048, 0.708)], [0.032, 0.030, 0.011]),
        # Left pigtail (+X): upper crest, outer fan, lower cascade
        ("pigtail_l_0", [( 0.056, 0.010, 0.878), ( 0.115, 0.016, 0.926), ( 0.172, 0.024, 0.872)], [0.036, 0.038, 0.013]),
        ("pigtail_l_1", [( 0.068, 0.018, 0.855), ( 0.148, 0.026, 0.845), ( 0.208, 0.038, 0.772)], [0.034, 0.034, 0.011]),
        ("pigtail_l_2", [( 0.064, 0.030, 0.820), ( 0.136, 0.040, 0.772), ( 0.178, 0.050, 0.705)], [0.032, 0.030, 0.011]),
    ]
    for pi, (p_name, p_pts, p_rads) in enumerate(pigtail_defs):
        mb.add_loft_tube(
            p_name, "pink_hair", p_pts, p_rads, n_seg=5, rect=pigtail_rects[pi],
            up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.82,
        )

    # TWO Crisp 5-Petal White Hair Daisies perched prominently in her pink pigtails above each elf ear!
    mb.add_flower_star(
        "hair_flower_r", "white_daisy",
        head_ctr + (head_rot @ Vector((-0.076, -0.042, 0.026))),
        radius=0.032, thickness=0.016,
        normal_dir=(-0.38, -0.90, 0.22), up_hint=(0.0, 0.0, 1.0),
        rect=flower_rects[5], n_petals=5, spin_rad=0.2,
    )
    mb.add_flower_star(
        "hair_flower_l", "white_daisy",
        head_ctr + (head_rot @ Vector(( 0.078, -0.042, 0.036))),
        radius=0.034, thickness=0.016,
        normal_dir=( 0.35, -0.90, 0.26), up_hint=(0.0, 0.0, 1.0),
        rect=flower_rects[6], n_petals=5, spin_rad=0.5,
    )

    # -----------------------------------------------------------------------
    # 6. WOVEN GOLDEN STRAW SUNHAT SLUNG DIAGONALLY BEHIND HER LEFT BACK (+X, +Y)!
    # -----------------------------------------------------------------------
    hat_ctr = Vector((0.102, 0.076, 0.625))
    hat_rot = Euler((math.radians(-78.0), math.radians(-10.0), math.radians(16.0)), "XYZ").to_matrix()
    # Hat profile along local +Z (broad circular woven brim peeking clearly behind her left shoulder!)
    hat_profile = [
        (-0.018, 0.095, 0.095),  # underside tucked cleanly against back torso
        (-0.008, 0.168, 0.168),  # wide woven straw brim outer rim
        ( 0.012, 0.164, 0.164),  # upper lip of straw brim
        ( 0.024, 0.090, 0.090),  # hatband waist
        ( 0.074, 0.072, 0.072),  # domed woven straw crown
    ]
    hat_rings = []
    for hz, hrx, hry in hat_profile:
        row = []
        for s in range(12):
            th = 2.0 * math.pi * (s / 12)
            row.append(hat_ctr + (hat_rot @ Vector((math.cos(th) * hrx, math.sin(th) * hry, hz))))
        hat_rings.append(row)
    mb.add_ring_stack(
        "straw_hat", "straw_hat", hat_rings,
        start_cap=hat_ctr + (hat_rot @ Vector((0.0, 0.0, -0.026))),
        end_cap=hat_ctr + (hat_rot @ Vector((0.0, 0.0,  0.084))),
        rect=r_hat, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 7. SPIRALING PINK-BLOSSOM VINE WAND HELD IN HER RAISED RIGHT FIST (-X)!
    # -----------------------------------------------------------------------
    wand_pts = []
    n_wand = 14
    for i in range(n_wand):
        t = i / (n_wand - 1)
        z = 0.652 + t * 0.312
        # Crisp corkscrew S-helix matching clover_dell.jpg!
        ang = t * 4.55 * math.pi - 0.65
        amp = 0.014 + 0.068 * math.sin(min(1.0, t * 1.15) * math.pi * 0.88)
        x = -0.258 + math.sin(ang) * amp + t * 0.032
        y = -0.056 + math.cos(ang) * amp * 0.42
        wand_pts.append(Vector((x, y, z)))
    wand_rads = [0.0125 - 0.0045 * (i / (n_wand - 1)) for i in range(n_wand)]
    mb.add_loft_tube(
        "flower_vine_wand", "thorny_vine", wand_pts, wand_rads, n_seg=5,
        rect=vine_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.92,
    )

    # FIVE Lush Sculpted 5-Petal Pink Blossoms with Sunny Yellow Centers seated along the wand!
    blossom_indices = [2, 5, 7, 10, 13]
    blossom_rads = [0.044, 0.045, 0.046, 0.048, 0.052]
    blossom_norms = [
        (-0.24, -0.94, 0.24),
        ( 0.14, -0.95, 0.28),
        (-0.28, -0.92, 0.26),
        ( 0.20, -0.93, 0.30),
        ( 0.05, -0.84, 0.54),
    ]
    for bi, (widx, brad, bnorm) in enumerate(zip(blossom_indices, blossom_rads, blossom_norms)):
        p_b = wand_pts[widx] + Vector(bnorm).normalized() * 0.008
        mb.add_flower_star(
            f"blossom_{bi}", "pink_blossom", p_b, radius=brad, thickness=0.020,
            normal_dir=bnorm, up_hint=(0.0, 0.0, 1.0), rect=flower_rects[bi],
            n_petals=5, spin_rad=bi * 0.42,
        )

    # -----------------------------------------------------------------------
    # 8. TWO SWEEPING THORNY BOTANICAL VINES ARCHING LEFT (-X) & HIGH RIGHT (+X) + 6 LEAVES + 8 THORNS!
    # -----------------------------------------------------------------------
    # Lower-left sweeping thorny vine (-X, viewer-left)
    vine_l_pts = [
        Vector((-0.055,  0.045, 0.565)),
        Vector((-0.145,  0.042, 0.542)),
        Vector((-0.225,  0.025, 0.502)),
        Vector((-0.305,  0.008, 0.492)),
        Vector((-0.372, -0.005, 0.530)),
        Vector((-0.415, -0.014, 0.592)),
        Vector((-0.432, -0.018, 0.635)),
    ]
    vine_l_rads = [0.018, 0.017, 0.016, 0.015, 0.013, 0.011, 0.008]
    mb.add_loft_tube(
        "vine_left", "thorny_vine", vine_l_pts, vine_l_rads, n_seg=5,
        rect=vine_rects[1], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.92,
    )

    # Tall sweeping thorny vine arching dramatically up to viewer-right (+X)
    vine_r_pts = [
        Vector(( 0.065,  0.058, 0.580)),
        Vector(( 0.175,  0.052, 0.568)),
        Vector(( 0.278,  0.036, 0.578)),
        Vector(( 0.348,  0.018, 0.635)),
        Vector(( 0.362,  0.006, 0.718)),
        Vector(( 0.342, -0.002, 0.798)),
        Vector(( 0.388, -0.008, 0.875)),
    ]
    vine_r_rads = [0.019, 0.018, 0.017, 0.015, 0.014, 0.012, 0.008]
    mb.add_loft_tube(
        "vine_right", "thorny_vine", vine_r_pts, vine_r_rads, n_seg=5,
        rect=vine_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.92,
    )

    # Helper to add a crisp 3D curved botanical leaf blade (3-station flattened diamond loft = 24 tris!)
    def add_leaf(name: str, base_p: Vector, dir_v: Vector, length: float, width: float, rect: AtlasRect):
        d = dir_v.normalized()
        mid_p = base_p + d * (length * 0.48) + Vector((0.0, -0.008, 0.006))
        tip_p = base_p + d * length
        mb.add_loft_tube(
            name, "vine_leaf", [base_p, mid_p, tip_p],
            [(width * 0.28, 0.005), (width * 0.52, 0.006), (width * 0.14, 0.003)],
            n_seg=4, rect=rect, up_hint=(0.0, -1.0, 0.0),
            side_smooth=False, cap_scale=0.45, super_power=0.80,
        )

    # Trio of pointed green leaves crowning the left vine tip (-X)!
    tip_l = vine_l_pts[-1]
    add_leaf("leaf_l_0", tip_l, Vector((-0.25, -0.10,  0.95)), 0.088, 0.044, leaf_rects[0])
    add_leaf("leaf_l_1", tip_l, Vector((-0.92, -0.12,  0.30)), 0.076, 0.038, leaf_rects[1])
    add_leaf("leaf_l_2", tip_l, Vector(( 0.55, -0.15,  0.72)), 0.068, 0.035, leaf_rects[2])

    # Trio of pointed green leaves crowning the tall right vine tip (+X)!
    tip_r = vine_r_pts[-1]
    add_leaf("leaf_r_0", tip_r, Vector(( 0.30, -0.10,  0.94)), 0.094, 0.046, leaf_rects[3])
    add_leaf("leaf_r_1", tip_r, Vector((-0.55, -0.12,  0.75)), 0.078, 0.038, leaf_rects[4])
    add_leaf("leaf_r_2", tip_r, Vector(( 0.92, -0.12,  0.22)), 0.082, 0.040, leaf_rects[5])

    # EIGHT Crisp Sculpted Crimson Rose Thorns poking cleanly off the left & right vines!
    thorn_specs = [
        (vine_l_pts[2], Vector(( 0.05, -0.15, -0.95))),
        (vine_l_pts[3], Vector((-0.18, -0.15, -0.95))),
        (vine_l_pts[4], Vector((-0.82, -0.15, -0.45))),
        (vine_l_pts[5], Vector(( 0.72, -0.20,  0.42))),
        (vine_r_pts[2], Vector(( 0.25, -0.15, -0.92))),
        (vine_r_pts[3], Vector(( 0.85, -0.15, -0.42))),
        (vine_r_pts[4], Vector(( 0.92, -0.18,  0.18))),
        (vine_r_pts[5], Vector((-0.85, -0.18,  0.35))),
    ]
    for ti, (tp, tdir) in enumerate(thorn_specs):
        td = tdir.normalized()
        mb.add_loft_tube(
            f"thorn_{ti}", "vine_thorn",
            [tp - td * 0.004, tp + td * 0.028],
            [0.0085, 0.0018], n_seg=4, rect=thorn_rects[ti],
            up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.45, super_power=0.88,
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
# Procedural 4 x 1024x1024 Botanical Garden-Elf PBR Painter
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


def _paint_radial_flower(lu, lv, petal_col, petal_hi, center_col, center_edge):
    """Paint twin disjoint radial 5-petal blossoms at (0.255, 0.5) and (0.745, 0.5)."""
    # Distance to nearer flower center (front half on left, back half on right)
    d1x = (lu - 0.255) / 0.215
    d1y = (lv - 0.500) / 0.410
    d2x = (lu - 0.745) / 0.215
    d2y = (lv - 0.500) / 0.410
    use_left = (lu < 0.50)
    dx = np.where(use_left, d1x, d2x)
    dy = np.where(use_left, d1y, d2y)
    rad = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)

    rib = 0.5 + 0.5 * np.cos(ang * 5.0)
    grad = np.clip(rad * 0.95, 0.0, 1.0)
    col = petal_col[None, None, :] * (1.0 - 0.48 * grad[:, :, None]) + petal_hi[None, None, :] * (0.48 * grad[:, :, None])
    col = col * (0.86 + 0.20 * rib[:, :, None])

    # Sunny golden-yellow center disc & orange-gold stamen ring
    c_mask = np.clip((0.36 - rad) / 0.10, 0.0, 1.0)
    c_rim  = np.exp(-(((rad - 0.34) / 0.07) ** 2))
    col = col * (1.0 - c_mask[:, :, None]) + center_col[None, None, :] * c_mask[:, :, None]
    col = col * (1.0 - 0.65 * c_rim[:, :, None]) + center_edge[None, None, :] * (0.65 * c_rim[:, :, None])
    height = 0.45 * rib * np.clip(rad, 0.0, 1.0) + 0.65 * c_mask
    return np.clip(col, 0.0, 1.0), height, c_mask


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact clover_dell.jpg Color Palette!
    LIME_SKIN   = np.array([0.625, 0.790, 0.255], dtype=np.float32)
    LIME_HI     = np.array([0.755, 0.875, 0.390], dtype=np.float32)
    LIME_SHADE  = np.array([0.415, 0.595, 0.165], dtype=np.float32)
    FOREST_GRN  = np.array([0.165, 0.385, 0.145], dtype=np.float32)
    FRECKLE_COL = np.array([0.360, 0.480, 0.120], dtype=np.float32)
    BLUSH_WARM  = np.array([0.740, 0.520, 0.360], dtype=np.float32)

    HAIR_DEEP   = np.array([0.680, 0.135, 0.385], dtype=np.float32)
    HAIR_MID    = np.array([0.920, 0.310, 0.560], dtype=np.float32)
    HAIR_TIP    = np.array([0.990, 0.820, 0.880], dtype=np.float32)

    CREAM_DARK  = np.array([0.685, 0.605, 0.485], dtype=np.float32)
    CREAM_MID   = np.array([0.895, 0.835, 0.725], dtype=np.float32)
    CREAM_HI    = np.array([0.965, 0.930, 0.855], dtype=np.float32)

    TERRA_DARK  = np.array([0.445, 0.165, 0.078], dtype=np.float32)
    TERRA_MID   = np.array([0.695, 0.285, 0.138], dtype=np.float32)
    TERRA_HI    = np.array([0.815, 0.395, 0.215], dtype=np.float32)
    BRASS_COL   = np.array([0.760, 0.610, 0.330], dtype=np.float32)

    STRAW_DARK  = np.array([0.495, 0.335, 0.135], dtype=np.float32)
    STRAW_MID   = np.array([0.760, 0.580, 0.265], dtype=np.float32)
    STRAW_HI    = np.array([0.890, 0.745, 0.415], dtype=np.float32)

    BOOT_DARK   = np.array([0.165, 0.095, 0.062], dtype=np.float32)
    BOOT_MID    = np.array([0.325, 0.190, 0.125], dtype=np.float32)
    BOOT_HI     = np.array([0.465, 0.295, 0.195], dtype=np.float32)
    LACE_TAN    = np.array([0.855, 0.665, 0.360], dtype=np.float32)

    VINE_DARK   = np.array([0.135, 0.295, 0.055], dtype=np.float32)
    VINE_MID    = np.array([0.285, 0.515, 0.095], dtype=np.float32)
    VINE_HI     = np.array([0.480, 0.695, 0.165], dtype=np.float32)
    THORN_CRIM  = np.array([0.625, 0.145, 0.245], dtype=np.float32)
    THORN_TIP   = np.array([0.820, 0.265, 0.380], dtype=np.float32)

    PINK_PETAL  = np.array([0.955, 0.285, 0.560], dtype=np.float32)
    PINK_HI     = np.array([1.000, 0.675, 0.810], dtype=np.float32)
    WHITE_PETAL = np.array([0.935, 0.945, 0.915], dtype=np.float32)
    WHITE_HI    = np.array([1.000, 1.000, 0.990], dtype=np.float32)
    POLLEN_YEL  = np.array([0.995, 0.825, 0.160], dtype=np.float32)
    POLLEN_ORG  = np.array([0.880, 0.470, 0.085], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.42, 0.55, 0.22], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.65
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "face_skin":
            # === EXPRESSIVE FRECKLED LIME-GREEN FACE WITH ALMOND STARRY BLUE EYES & CHEEKY GRIN ===
            # lu=0.50 is dead-center front (-Y); lv=0.02 is chin, lv=0.98 is crown!
            n_skin = _smooth_noise_2d(lu, lv, seed=11, freq_u=10.0, freq_v=10.0, octaves=3)
            col = LIME_SKIN[None, None, :] * (0.90 + 0.18 * n_skin[:, :, None])
            # Soft warm forehead/nose bridge highlight + subtle cute button-nose underside shadow
            nose_hi = np.exp(-(((lu - 0.50) / 0.045) ** 2 + ((lv - 0.465) / 0.055) ** 2))
            nose_sh = np.exp(-(((lu - 0.50) / 0.022) ** 2 + ((lv - 0.415) / 0.015) ** 2))
            col = col * (1.0 - 0.35 * nose_hi[:, :, None]) + LIME_HI[None, None, :] * (0.35 * nose_hi[:, :, None])
            col = col * (1.0 - 0.28 * nose_sh[:, :, None]) + LIME_SHADE[None, None, :] * (0.28 * nose_sh[:, :, None])

            # Cute warm peach-olive cheek blush
            for sx in (-1.0, 1.0):
                ch_m = np.exp(-(((lu - (0.50 + sx * 0.088)) / 0.052) ** 2 + ((lv - 0.405) / 0.042) ** 2))
                col = col * (1.0 - 0.32 * ch_m[:, :, None]) + BLUSH_WARM[None, None, :] * (0.32 * ch_m[:, :, None])

            # Scattered golden-green freckles across nose bridge & cheeks!
            rng_f = np.random.default_rng(671)
            for _ in range(42):
                fu = rng_f.uniform(0.36, 0.64)
                fv = rng_f.uniform(0.37, 0.48)
                fr = rng_f.uniform(0.004, 0.008)
                fm = np.exp(-(((lu - fu) / fr) ** 2 + ((lv - fv) / (fr * 1.1)) ** 2))
                col = col * (1.0 - 0.52 * fm[:, :, None]) + FRECKLE_COL[None, None, :] * (0.52 * fm[:, :, None])

            # ALMOND WINGED ANIME SKY-BLUE STARRY EYES (rich sapphire iris filling opening, NOT googly circles!)
            eye_emi = np.zeros_like(lu, dtype=np.float32)
            for sx in (-1.0, 1.0):
                ec_u = 0.50 + sx * 0.072
                ec_v = 0.535
                # Slight joyful almond slant upward toward outer corners
                du_raw = lu - ec_u
                dv_raw = (lv - ec_v) - sx * 0.18 * du_raw
                du = du_raw / 0.042
                dv = dv_raw / 0.036
                er = np.sqrt(du * du + dv * dv)

                # Bold upper dark-espresso winged eyeliner & thick eyelashes
                up_arc = (dv > -0.15) & (er < 1.28) & (er > 0.72)
                lash_m = np.clip((1.16 - er) / 0.14, 0.0, 1.0)
                wing_m = np.exp(-(((lu - (ec_u + sx * 0.042)) / 0.020) ** 2 + ((lv - (ec_v + 0.024)) / 0.014) ** 2))
                eyeliner = np.maximum(np.maximum(lash_m, wing_m), up_arc.astype(np.float32) * 0.92)
                col = col * (1.0 - eyeliner[:, :, None]) + np.array([0.04, 0.06, 0.04])[None, None, :] * eyeliner[:, :, None]

                # Crisp almond white sclera
                sclera = np.clip((0.92 - er) / 0.14, 0.0, 1.0)
                col = col * (1.0 - sclera[:, :, None]) + np.array([0.95, 0.97, 0.98])[None, None, :] * sclera[:, :, None]

                # Large vivid sapphire-to-sky-blue iris filling most of the almond opening!
                iu = (lu - (ec_u - sx * 0.002)) / 0.028
                iv = (lv - (ec_v - 0.004)) / 0.033
                ir = np.sqrt(iu * iu + iv * iv)
                iris_m = np.clip((0.98 - ir) / 0.12, 0.0, 1.0) * sclera
                # Deep sapphire upper rim -> bright cyan-sky lower crescent
                iris_col = np.array([0.06, 0.34, 0.85])[None, None, :] * (0.55 + 0.65 * np.clip(0.5 - iv * 0.65, 0.0, 1.0)[:, :, None])
                iris_col = np.clip(iris_col + np.array([0.08, 0.32, 0.45])[None, None, :] * np.clip(-iv, 0.0, 1.0)[:, :, None], 0.0, 1.0)
                col = col * (1.0 - iris_m[:, :, None]) + iris_col * iris_m[:, :, None]
                eye_emi = np.maximum(eye_emi, iris_m * 0.16)

                # Deep pupil + twin bright white starry catchlights
                pup_m = np.clip((0.46 - ir) / 0.10, 0.0, 1.0) * sclera
                col = col * (1.0 - pup_m[:, :, None]) + np.array([0.02, 0.04, 0.10])[None, None, :] * pup_m[:, :, None]
                hl1 = np.exp(-(((lu - (ec_u - 0.011)) / 0.008) ** 2 + ((lv - (ec_v + 0.013)) / 0.010) ** 2)) * sclera
                hl2 = np.exp(-(((lu - (ec_u + 0.010)) / 0.005) ** 2 + ((lv - (ec_v - 0.010)) / 0.007) ** 2)) * sclera
                col = np.clip(col + np.maximum(hl1, hl2 * 0.85)[:, :, None], 0.0, 1.0)

                # Expressive arched olive-green eyebrows sitting right above eyes
                brow_v = 0.618 + 0.016 * np.cos((lu - ec_u) / 0.046 * math.pi * 0.55)
                brow_m = np.exp(-(((lu - ec_u) / 0.042) ** 2)) * np.exp(-(((lv - brow_v) / 0.011) ** 2))
                col = col * (1.0 - 0.88 * brow_m[:, :, None]) + np.array([0.16, 0.30, 0.08])[None, None, :] * (0.88 * brow_m[:, :, None])

            # CHEEKY HEART-SHAPED UPTURNED OPEN SMILE (lu=0.50, lv=0.31)
            mu = (lu - 0.50) / 0.068
            mv_top = 0.332 + 0.028 * (mu * mu)
            mv_bot = 0.258 + 0.095 * (mu * mu)
            in_mouth = (np.abs(mu) < 1.0) & (lv < mv_top) & (lv > mv_bot)
            lip_out = (np.abs(mu) < 1.08) & (lv < mv_top + 0.009) & (lv > mv_bot - 0.009)
            col = np.where(lip_out[:, :, None], np.array([0.24, 0.18, 0.12], dtype=np.float32), col)
            col = np.where(in_mouth[:, :, None], np.array([0.52, 0.13, 0.19], dtype=np.float32), col)
            # Crisp upper white teeth curve inside smile
            in_teeth = in_mouth & (lv > (mv_top - 0.036))
            col = np.where(in_teeth[:, :, None], np.array([0.97, 0.97, 0.94], dtype=np.float32), col)

            # Pink hairline shading at back & very top crown
            hair_back = np.clip((np.abs(lu - 0.50) - 0.30) / 0.10, 0.0, 1.0)
            hair_top  = np.clip((lv - 0.78) / 0.10, 0.0, 1.0)
            hb = np.maximum(hair_back, hair_top)
            col = col * (1.0 - hb[:, :, None]) + HAIR_DEEP[None, None, :] * hb[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.25 * (eye_emi > 0.01), 0.18, 0.55)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.15 * n_skin, strength=0.8)
            emi[y0:y1, x0:x1] = np.array([0.20, 0.65, 1.0], dtype=np.float32)[None, None, :] * eye_emi[:, :, None]

        elif rect.role == "elf_ear":
            n_e = _smooth_noise_2d(lu, lv, seed=21 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            col = LIME_SKIN[None, None, :] * (0.85 + 0.20 * n_e[:, :, None])
            # Subtle warm rosy inner-ear hollow & tip highlight
            inner = np.exp(-(((lv - 0.50) / 0.22) ** 2)) * np.clip(1.0 - lu, 0.0, 1.0)
            col = col * (1.0 - 0.28 * inner[:, :, None]) + BLUSH_WARM[None, None, :] * (0.28 * inner[:, :, None])
            tip = np.clip((lu - 0.65) / 0.35, 0.0, 1.0)
            col = col * (1.0 - 0.35 * tip[:, :, None]) + LIME_HI[None, None, :] * (0.35 * tip[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.52
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.2 * n_e, strength=1.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "pink_hair":
            # === VIBRANT MAGENTA-TO-PASTEL-PINK FEATHERED HAIR STRANDS ===
            strands = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 14.0 + 1.8 * _smooth_noise_2d(lu, lv, seed=31 + idx, freq_u=4.0, freq_v=10.0, octaves=3))
            n_h = _smooth_noise_2d(lu, lv, seed=41 + idx, freq_u=6.0, freq_v=12.0, octaves=3)
            # Root magenta -> mid bubblegum -> feathery pale pastel-pink tips!
            t_tip = np.clip((lu - 0.45) / 0.52, 0.0, 1.0) ** 1.25
            base = HAIR_DEEP[None, None, :] * (1.0 - strands[:, :, None]) + HAIR_MID[None, None, :] * strands[:, :, None]
            col = base * (1.0 - 0.85 * t_tip[:, :, None]) + HAIR_TIP[None, None, :] * (0.85 * t_tip[:, :, None])
            col = col * (0.88 + 0.18 * n_h[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * strands, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.14 * strands, 0.28, 0.58)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * strands + 0.20 * n_h, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "torso_blouse":
            # === FRECKLED LIME CHEST + BROWN LEATHER HAT CORD + SOFT BILLOWY CREAM PEASANT BLOUSE ===
            n_f = _smooth_noise_2d(lu, lv, seed=51, freq_u=10.0, freq_v=10.0, octaves=3)
            pleats = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 16.0 + 1.6 * n_f)
            blouse_col = (CREAM_MID * 0.86)[None, None, :] * (1.0 - 0.45 * pleats[:, :, None]) + CREAM_HI[None, None, :] * (0.45 * pleats[:, :, None])
            blouse_col = blouse_col * (0.90 + 0.12 * n_f[:, :, None])

            skin_col = LIME_SKIN[None, None, :] * (0.88 + 0.20 * n_f[:, :, None])
            # Deep scoop neckline curve showing lime collarbone & chest (matching clover_dell.jpg!)
            neck_v = 0.610 - 0.135 * np.exp(-(((lu - 0.50) / 0.17) ** 2))
            is_skin = np.clip((lv - neck_v) / 0.022, 0.0, 1.0)
            col = blouse_col * (1.0 - is_skin[:, :, None]) + skin_col * is_skin[:, :, None]

            # Soft ruffled cream hem trim along the scoop neckline
            ruffle = np.exp(-(((lv - neck_v) / 0.028) ** 2))
            col = col * (1.0 - 0.55 * ruffle[:, :, None]) + CREAM_HI[None, None, :] * (0.55 * ruffle[:, :, None])

            # Brown leather sunhat cord tied loosely at front of neck (lv ≈ 0.74)!
            cord_v = 0.76 - 0.045 * np.exp(-(((lu - 0.50) / 0.18) ** 2))
            cord_m = np.exp(-(((lv - cord_v) / 0.013) ** 2))
            knot_m = np.exp(-(((lu - 0.50) / 0.024) ** 2 + ((lv - 0.705) / 0.030) ** 2))
            c_all = np.maximum(cord_m, knot_m)
            col = col * (1.0 - 0.92 * c_all[:, :, None]) + BOOT_MID[None, None, :] * (0.92 * c_all[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * pleats * (1.0 - is_skin) + 0.14 * is_skin, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.78 * (1.0 - is_skin) + 0.50 * is_skin, 0.45, 0.85)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.42 * pleats * (1.0 - is_skin) + 0.4 * c_all, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cream_blouse":
            # === SOFT VOLUMINOUS RUFFLED CREAM-IVORY PUFFED SLEEVES ===
            n_c = _smooth_noise_2d(lu, lv, seed=61 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 8.0 + 1.4 * n_c)
            col = (CREAM_MID * 0.86)[None, None, :] * (1.0 - 0.45 * folds[:, :, None]) + CREAM_HI[None, None, :] * (0.45 * folds[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * folds, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.80
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * folds + 0.15 * n_c, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("terracotta_shorts", "terracotta_strap"):
            # === RUSTY TERRACOTTA CANVAS SHORTALLS WITH LEAF-VEIN STITCHING & BRASS HARDWARE ===
            n_t = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=14.0, freq_v=14.0, octaves=4)
            weave = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 40.0) * np.sin(2.0 * math.pi * lv * 40.0)
            h_t = 0.62 * n_t + 0.38 * weave
            col = TERRA_DARK[None, None, :] * (1.0 - h_t[:, :, None]) + TERRA_MID[None, None, :] * h_t[:, :, None]
            hi_m = np.clip((h_t - 0.55) / 0.45, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi_m[:, :, None]) + TERRA_HI[None, None, :] * (0.55 * hi_m[:, :, None])
            met = np.zeros_like(lu, dtype=np.float32)

            if rect.role == "terracotta_shorts":
                # Rolled cuffs at bottom (lv < 0.20) + waist seam + hip pocket stitching + brass rivet!
                cuff = np.exp(-(((lv - 0.18) / 0.025) ** 2))
                waist = np.exp(-(((lv - 0.88) / 0.030) ** 2))
                seam = np.maximum(cuff, waist)
                col = col * (1.0 - 0.50 * seam[:, :, None]) + TERRA_DARK[None, None, :] * (0.50 * seam[:, :, None])
                # Brass hip rivets
                for ru in (0.36, 0.64):
                    riv = np.exp(-(((lu - ru) / 0.022) ** 2 + ((lv - 0.62) / 0.032) ** 2))
                    col = col * (1.0 - riv[:, :, None]) + BRASS_COL[None, None, :] * riv[:, :, None]
                    met = np.maximum(met, riv * 0.78)
            else:
                # Leaf-vein stitching on bib + antique brass clasps on straps!
                edge_st = np.exp(-(((lv - 0.14) / 0.03) ** 2)) + np.exp(-(((lv - 0.86) / 0.03) ** 2))
                col = col * (1.0 - 0.45 * np.clip(edge_st, 0, 1)[:, :, None]) + TERRA_HI[None, None, :] * (0.45 * np.clip(edge_st, 0, 1)[:, :, None])
                # Brass buckle / button near the strap end
                b_m = np.exp(-(((lu - 0.80) / 0.065) ** 2 + ((lv - 0.50) / 0.28) ** 2))
                col = col * (1.0 - 0.88 * b_m[:, :, None]) + BRASS_COL[None, None, :] * (0.88 * b_m[:, :, None])
                met = np.maximum(met, b_m * 0.82)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * h_t, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.48 * met, 0.30, 0.90)
            orm[y0:y1, x0:x1, 2] = met
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * h_t + 0.30 * met, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "sock_leg":
            # === DEEP FOREST-GREEN ANKLE -> RIBBED CREAM KNEE SOCK -> FRECKLED LIME THIGH ===
            n_l = _smooth_noise_2d(lu, lv, seed=81 + idx, freq_u=10.0, freq_v=10.0, octaves=3)
            rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 28.0)

            ankle_col = FOREST_GRN[None, None, :] * (0.80 + 0.32 * n_l[:, :, None])
            sock_col  = CREAM_DARK[None, None, :] * (0.20 * (1.0 - rib[:, :, None])) + CREAM_MID[None, None, :] * (0.80 + 0.20 * rib[:, :, None])
            thigh_col = LIME_SKIN[None, None, :] * (0.88 + 0.20 * n_l[:, :, None])

            # Soft organic botanical fade from forest green ankle into cream sock + clear lime thigh peek!
            to_sock  = np.clip((lv - 0.19) / 0.15, 0.0, 1.0)
            to_thigh = np.clip((lv - 0.62) / 0.032, 0.0, 1.0)
            col = ankle_col * (1.0 - to_sock[:, :, None]) + sock_col * to_sock[:, :, None]
            col = col * (1.0 - to_thigh[:, :, None]) + thigh_col * to_thigh[:, :, None]

            # Ribbed top sock cuff band right below freckled lime thigh
            cuff_band = np.exp(-(((lv - 0.59) / 0.032) ** 2))
            col = col * (1.0 - 0.25 * cuff_band[:, :, None]) + CREAM_HI[None, None, :] * (0.25 * cuff_band[:, :, None])

            in_sock = to_sock * (1.0 - to_thigh)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * rib * in_sock + 0.12 * (1.0 - in_sock), 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.86 * in_sock + 0.52 * (1.0 - in_sock), 0.45, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * rib * in_sock + 0.18 * n_l, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "green_arm":
            # === LIME-GREEN UPPER ARM -> DEEP FOREST-GREEN FOREARM & HAND ===
            n_a = _smooth_noise_2d(lu, lv, seed=91 + idx, freq_u=8.0, freq_v=8.0, octaves=3)
            # For arms (uv_along_u=False), lv=0.02 is shoulder (lime), lv=0.98 is wrist (deep forest green)!
            # For hands (sphere), make whole hand rich deep forest green!
            if "hand" in rect.name or rect.meta.get("index", 0) >= 2:
                fade = np.ones_like(lv) * 0.92
            else:
                fade = np.clip((lv - 0.35) / 0.48, 0.0, 1.0)
            col = LIME_SKIN[None, None, :] * (1.0 - fade[:, :, None]) + FOREST_GRN[None, None, :] * fade[:, :, None]
            col = col * (0.86 + 0.24 * n_a[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.52
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.20 * n_a, strength=1.1)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "leather_boot":
            # === DARK-CHOCOLATE LEATHER GARDENING BOOTS WITH GOLDEN CRISS-CROSS LACES & LUG SOLE ===
            n_b = _smooth_noise_2d(lu, lv, seed=101 + idx, freq_u=12.0, freq_v=12.0, octaves=4)
            col = BOOT_DARK[None, None, :] * (1.0 - n_b[:, :, None]) + BOOT_MID[None, None, :] * n_b[:, :, None]
            hi = np.clip((n_b - 0.60) / 0.40, 0.0, 1.0)
            col = col * (1.0 - 0.50 * hi[:, :, None]) + BOOT_HI[None, None, :] * (0.50 * hi[:, :, None])

            # Dark rugged lugged rubber sole at bottom (lv < 0.24)
            sole = np.clip((0.24 - lv) / 0.04, 0.0, 1.0)
            lugs = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 18.0)
            col = col * (1.0 - sole[:, :, None]) + (BOOT_DARK * (0.55 + 0.25 * lugs[:, :, None])) * sole[:, :, None]

            # Golden-tan criss-cross laces down the front tongue (lu ≈ 0.50, lv: 0.32..0.88) on boot shafts!
            lace_m = np.zeros_like(lu, dtype=np.float32)
            if rect.meta.get("index", 0) < 2:
                front_strip = np.exp(-(((lu - 0.50) / 0.085) ** 2)) * (lv > 0.30) * (lv < 0.90)
                x1_l = np.abs(np.sin(math.pi * (lv * 7.5 + (lu - 0.50) * 6.0))) < 0.22
                x2_l = np.abs(np.sin(math.pi * (lv * 7.5 - (lu - 0.50) * 6.0))) < 0.22
                lace_m = front_strip * np.maximum(x1_l, x2_l).astype(np.float32)
                col = col * (1.0 - 0.92 * lace_m[:, :, None]) + LACE_TAN[None, None, :] * (0.92 * lace_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * n_b - 0.15 * sole, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 + 0.36 * sole + 0.28 * lace_m, 0.36, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * n_b + 0.45 * lace_m + 0.30 * lugs * sole, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "straw_hat":
            # === CONCENTRIC WOVEN GOLDEN-TAN STRAW SUNHAT & BROWN HATBAND ===
            n_s = _smooth_noise_2d(lu, lv, seed=111, freq_u=16.0, freq_v=16.0, octaves=3)
            braid_v = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 34.0)
            braid_u = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 48.0 + 1.5 * braid_v)
            weave = 0.62 * braid_v + 0.38 * braid_u
            col = STRAW_DARK[None, None, :] * (1.0 - weave[:, :, None]) + STRAW_MID[None, None, :] * weave[:, :, None]
            col = col * 0.72 + STRAW_HI[None, None, :] * (0.28 * weave[:, :, None] * (0.7 + 0.3 * n_s[:, :, None]))

            # Subtle dark-brown braided hatband right around the crown base (lv ≈ 0.68)
            band = np.exp(-(((lv - 0.68) / 0.032) ** 2))
            col = col * (1.0 - 0.78 * band[:, :, None]) + BOOT_MID[None, None, :] * (0.78 * band[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * weave, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.14 * weave, 0.66, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * weave + 0.20 * band, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "thorny_vine":
            # === GLOSSY BOTANICAL LEAF-GREEN THORNY VINE STEMS ===
            n_v = _smooth_noise_2d(lu, lv, seed=121 + idx, freq_u=18.0, freq_v=8.0, octaves=3)
            ridges = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 10.0 + 1.5 * n_v)
            h_v = 0.55 * n_v + 0.45 * ridges
            col = VINE_DARK[None, None, :] * (1.0 - h_v[:, :, None]) + VINE_MID[None, None, :] * h_v[:, :, None]
            col = col * 0.75 + VINE_HI[None, None, :] * (0.25 * ridges[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * ridges, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.12 * ridges, 0.30, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * ridges + 0.25 * n_v, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "vine_leaf":
            # === VEINED BRIGHT BOTANICAL GREEN LEAVES ===
            n_lf = _smooth_noise_2d(lu, lv, seed=131 + idx, freq_u=10.0, freq_v=10.0, octaves=3)
            midrib = np.exp(-(((lv - 0.50) / 0.06) ** 2))
            veins  = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 8.0 - np.abs(lv - 0.50) * 5.0))
            col = VINE_DARK[None, None, :] * (0.35 + 0.35 * (1.0 - lu[:, :, None])) + VINE_MID[None, None, :] * (0.65 + 0.35 * lu[:, :, None])
            col = col * (1.0 - 0.45 * midrib[:, :, None]) + VINE_HI[None, None, :] * (0.45 * midrib[:, :, None] + 0.18 * veins[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.12 * midrib, 0.26, 0.50)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * midrib + 0.35 * veins + 0.15 * n_lf, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "vine_thorn":
            # === CRIMSON-ROSE THORNS ===
            col = THORN_CRIM[None, None, :] * (1.0 - lu[:, :, None]) + THORN_TIP[None, None, :] * lu[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.38
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "pink_blossom":
            # === 5-PETAL VIBRANT PINK WAND BLOSSOMS WITH SUNNY YELLOW CENTERS ===
            col, h_fl, c_m = _paint_radial_flower(lu, lv, PINK_PETAL, PINK_HI, POLLEN_YEL, POLLEN_ORG)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.44
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_fl, strength=2.2)
            emi[y0:y1, x0:x1] = POLLEN_YEL[None, None, :] * (0.20 * c_m[:, :, None]) + PINK_PETAL[None, None, :] * 0.08

        elif rect.role == "white_daisy":
            # === 5-PETAL WHITE HAIR DAISIES WITH SUNNY YELLOW CENTERS ===
            col, h_fl, c_m = _paint_radial_flower(lu, lv, WHITE_PETAL, WHITE_HI, POLLEN_YEL, POLLEN_ORG)
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.48
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_fl, strength=2.0)
            emi[y0:y1, x0:x1] = POLLEN_YEL[None, None, :] * (0.14 * c_m[:, :, None])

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
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    t_emi = load_tex("emissive", "sRGB", (-360, -520))
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.15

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
    bg_env.inputs["Color"].default_value = (0.48, 0.49, 0.51, 1.0)
    bg_env.inputs["Strength"].default_value = 0.55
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

    tgt = (0.0, 0.0, 0.50)
    _add_area_light(scene, "Key",  ( 1.60, -2.00, 2.20), tgt, 155.0, 1.7, (1.00, 0.99, 0.97))
    _add_area_light(scene, "Fill", (-1.90, -1.45, 1.25), tgt,  75.0, 2.0, (0.94, 0.97, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.75), tgt, 105.0, 1.4, (0.97, 0.98, 1.00))

    views = {
        "matched_3q": ((-0.52, -2.10, 0.62), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -2.18, 0.54), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.50,  1.60, 0.68), (0.0, 0.0, 0.50), 50.0),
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

    # Import original `clover_dell` from scenery/attic.glb on LEFT (-X)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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
        orig_obj.location = (-0.42 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.42, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.30)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 75.0, 1.6, (1.0, 0.98, 0.95))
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

    draw.rectangle([0, 0, W, HDR_H], fill=(38, 28, 42))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(224, 92, 152))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(228, 198, 212), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(255, 190, 220), font=font_lbl)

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
        ("COLOR", row0, (205, 82, 138)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(54, 42, 54))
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
    obj, atlas, shells_info = build_clover_dell_mesh()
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
