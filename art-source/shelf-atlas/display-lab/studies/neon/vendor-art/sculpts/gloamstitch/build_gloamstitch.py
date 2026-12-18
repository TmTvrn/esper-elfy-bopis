#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Gloamstitch (gloamstitch, Gallery #516, Relay, `scenery/loop.glb`)

Ethereal four-armed porcelain-bone dark-fantasy seamstress wraith featuring an elongated crescent-horned
ivory bone mask with 4 vertically stacked glowing violet-amethyst almond eyes, swept crescent collarbone
shoulder fins, a dark obsidian bead necklace, four spindly skeletal arms with long 3-fingered claws,
a mulberry-plum velvet forearm pincushion strapped onto her upper-left forearm bristling with 5 black-headed
steel sewing pins, a giant forged black-iron eye-looped sewing needle held delicately in her raised upper-right
claws trailing a continuous sweeping black shadow-thread ribbon looping behind her back and across her thighs,
a thick triple-coiled mulberry-plum waist sash with tattered diagonal flowing drapes, and slender bone thighs
tapering into razor-pointed stilt legs grounded cleanly at Z = 0.0.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `gloamstitch`:
  - Target budget: 1,800–2,600 tris (~60–75% reduction from 6,596 raw tris!)
  - 1 OPAQUE PBR material (`M_Gloamstitch`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "gloamstitch"
  - Extras: {"model": "gloamstitch", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gloamstitch"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/gloamstitch.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "gloamstitch"
DISPLAY_NAME = "Gloamstitch"
GALLERY_ID = 516
COLLECTION = "Relay"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Gloamstitch"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 6596
ORIG_PACKED_TRIS = 6596
ORIG_MAX_M = 0.654
ORIG_DIMS_BLENDER = [0.9675, 0.45259, 1.0]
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

    def add_torus(
        self, name: str, role: str, center, major_r: float, minor_r: float,
        segs_u: int, segs_v: int, rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True,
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
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * math.sin(ph) * sz))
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
# Build Gloamstitch Geometry (~2,200 tris, 100% Watertight, 1 Connected Assembly)
# ---------------------------------------------------------------------------
def build_gloamstitch_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.72 -> 0.99): Bone Mask Head, Bone Torso, Mulberry Sash & Tattered Skirt Drapes
    r_head  = AtlasRect("head_mask",  "bone_mask",  0.012, 0.730, 0.240, 0.985)
    r_torso = AtlasRect("torso_bone", "bone_body",  0.258, 0.730, 0.490, 0.985)
    cloth_rects = build_grid_rects("cloth", "plum_cloth", 3, 3, 1, 0.505, 0.725, 0.992, 0.990, pad=0.0072)
    cloth_rects[0].role = "plum_sash"
    atlas.extend([r_head, r_torso] + cloth_rects)

    # Row 2 (v: 0.47 -> 0.71): Sweeping Black Shadow Thread, 4 Arms, 2 Legs, 2 Horns, 2 Collar Fins
    r_thread = AtlasRect("thread_ribbon", "shadow_thread", 0.012, 0.478, 0.318, 0.708)
    limb_rects = build_grid_rects("limb", "bone_body", 6, 3, 2, 0.332, 0.472, 0.745, 0.714, pad=0.0072)
    crest_rects = build_grid_rects("crest", "bone_body", 4, 2, 2, 0.758, 0.472, 0.992, 0.714, pad=0.0072)
    atlas.extend([r_thread] + limb_rects + crest_rects)

    # Row 3 (v: 0.23 -> 0.46): 4 Hands, Pincushion+Straps, Needle+Eye, 12 Slender Clawed Fingers
    hand_rects = build_grid_rects("hand", "bone_body", 4, 4, 1, 0.005, 0.348, 0.282, 0.462, pad=0.0072)
    gear_rects = build_grid_rects("gear", "plum_cloth", 5, 5, 1, 0.005, 0.228, 0.282, 0.342, pad=0.0072)
    gear_rects[3].role = "dark_iron"  # sewing_needle
    gear_rects[4].role = "dark_iron"  # needle_eye
    finger_rects = build_grid_rects("finger", "bone_body", 12, 6, 2, 0.295, 0.228, 0.992, 0.462, pad=0.0072)
    atlas.extend(hand_rects + gear_rects + finger_rects)

    # Row 4 (v: 0.005 -> 0.218): 4 Violet Eyes, Bead Cord + 5 Obsidian Beads, 5 Steel Pin Shafts + 5 Pin Heads
    accent_rects = build_grid_rects("acc", "dark_obsidian", 20, 10, 2, 0.005, 0.005, 0.995, 0.218, pad=0.0072)
    for i in range(4):
        accent_rects[i].role = "violet_eye"
    for i in range(10, 15):
        accent_rects[i].role = "pin_steel"
    atlas.extend(accent_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. SINEWY PALE-BONE TORSO, SWEPT COLLARBONE FINS & OBSIDIAN BEAD NECKLACE!
    # -----------------------------------------------------------------------
    torso_st = [
        ( 0.000,  0.004, 0.445, 0.056, 0.048),  # narrow pelvis
        (-0.006,  0.004, 0.525, 0.045, 0.040),  # cinched waist inside sash
        (-0.012,  0.002, 0.610, 0.046, 0.042),  # gaunt lower ribcage
        (-0.014,  0.000, 0.692, 0.072, 0.052),  # upper ribcage / sternum
        (-0.010,  0.002, 0.745, 0.082, 0.044),  # angular collarbone shoulders
        ( 0.005,  0.000, 0.790, 0.024, 0.025),  # slender corded bone neck
        ( 0.022, -0.008, 0.835, 0.022, 0.024),  # neck entering skull mask
    ]
    t_rings = []
    for cx, cy, cz, rx, ry in torso_st:
        row = []
        for s in range(8):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 8)
            row.append(Vector((cx + math.cos(th) * rx, cy + math.sin(th) * ry, cz)))
        t_rings.append(row)
    mb.add_ring_stack(
        "torso_bone", "bone_body", t_rings,
        start_cap=Vector((0.0, 0.004, 0.432)),
        end_cap=Vector((0.025, -0.010, 0.848)),
        rect=r_torso, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Iconic Swept Crescent Bone Shoulder/Collar Fins framing the shoulders!
    fin_r_pts = [
        Vector((-0.045, 0.006, 0.745)),
        Vector((-0.088, 0.010, 0.795)),
        Vector((-0.145, 0.012, 0.822)),
    ]
    mb.add_loft_tube(
        "collar_fin_r", "bone_body", fin_r_pts,
        [(0.024, 0.014), (0.018, 0.010), (0.004, 0.003)], n_seg=4,
        rect=crest_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.80,
    )
    fin_l_pts = [
        Vector(( 0.040, 0.006, 0.735)),
        Vector(( 0.095, 0.010, 0.742)),
        Vector(( 0.142, 0.012, 0.752)),
    ]
    mb.add_loft_tube(
        "collar_fin_l", "bone_body", fin_l_pts,
        [(0.022, 0.013), (0.016, 0.009), (0.004, 0.003)], n_seg=4,
        rect=crest_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.80,
    )

    # Obsidian Bead Necklace draped across the pale bone chest!
    cord_pts = [
        Vector((-0.020,  0.015, 0.775)),
        Vector((-0.046, -0.042, 0.738)),
        Vector((-0.036, -0.056, 0.705)),
        Vector((-0.008, -0.058, 0.692)),
        Vector(( 0.022, -0.054, 0.708)),
        Vector(( 0.036, -0.040, 0.745)),
        Vector(( 0.022,  0.015, 0.775)),
    ]
    mb.add_loft_tube(
        "bead_cord", "dark_obsidian", cord_pts, [0.0042] * len(cord_pts), n_seg=4,
        rect=accent_rects[4], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.90,
    )
    bead_locs = [
        (-0.044, -0.046, 0.728),
        (-0.032, -0.057, 0.703),
        (-0.008, -0.060, 0.691),
        ( 0.018, -0.056, 0.704),
        ( 0.032, -0.044, 0.730),
    ]
    for bi, bloc in enumerate(bead_locs):
        mb.add_sphere(
            f"bead_{bi}", "dark_obsidian", bloc, 0.0105, segs=5, rings=3,
            rect=accent_rects[5 + bi], smooth=True,
        )

    # -----------------------------------------------------------------------
    # 2. ELONGATED CRESCENT-HORNED IVORY BONE MASK + 4 STACKED GLOWING VIOLET EYES!
    # -----------------------------------------------------------------------
    head_ctr = Vector((0.042, -0.018, 0.870))
    # Subtle aristocratic tilt looking slightly toward viewer-right matching gloamstitch.jpg!
    head_rot = Euler((math.radians(-6.0), math.radians(-8.0), math.radians(-14.0)), "XYZ").to_matrix()
    mask_profile = [
        (-0.088, 0.012, 0.014),  # sharp sculpted chin point
        (-0.048, 0.032, 0.044),  # narrow angular jaw
        ( 0.000, 0.046, 0.058),  # cheekbones
        ( 0.044, 0.050, 0.060),  # brow / upper mask
        ( 0.072, 0.042, 0.048),  # crown base
    ]
    h_rings = []
    for dz, rx, ry in mask_profile:
        row = []
        for s in range(8):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 8)
            row.append(head_ctr + (head_rot @ Vector((math.cos(th) * rx, math.sin(th) * ry, dz))))
        h_rings.append(row)
    mb.add_ring_stack(
        "head_mask", "bone_mask", h_rings,
        start_cap=head_ctr + (head_rot @ Vector((0.0, 0.0, -0.098))),
        end_cap=head_ctr + (head_rot @ Vector((0.0, 0.0,  0.084))),
        rect=r_head, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Two Swept Crescent Crown Horns curving boldly upward from the bone mask!
    crest_r_pts = [
        head_ctr + (head_rot @ Vector((-0.028, 0.008, 0.048))),
        head_ctr + (head_rot @ Vector((-0.046, 0.004, 0.098))),
        head_ctr + (head_rot @ Vector((-0.020, -0.002, 0.145))),
    ]
    mb.add_loft_tube(
        "crest_r", "bone_body", crest_r_pts,
        [(0.020, 0.026), (0.014, 0.018), (0.004, 0.004)], n_seg=4,
        rect=crest_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.52, super_power=0.78,
    )
    crest_l_pts = [
        head_ctr + (head_rot @ Vector(( 0.024, 0.008, 0.048))),
        head_ctr + (head_rot @ Vector(( 0.042, 0.004, 0.096))),
        head_ctr + (head_rot @ Vector(( 0.016, -0.002, 0.142))),
    ]
    mb.add_loft_tube(
        "crest_l", "bone_body", crest_l_pts,
        [(0.019, 0.025), (0.013, 0.017), (0.004, 0.004)], n_seg=4,
        rect=crest_rects[1], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.52, super_power=0.78,
    )

    # FOUR Vertically Stacked Almond Glowing Violet-Amethyst Eyes down the front face of the bone mask!
    eye_specs = [
        ( 0.024, 0.021, 0.0065),  # top eye (widest)
        ( 0.002, 0.019, 0.0062),  # 2nd eye
        (-0.020, 0.016, 0.0058),  # 3rd eye
        (-0.042, 0.012, 0.0052),  # bottom eye (smallest)
    ]
    for ei, (ez, erx, erz) in enumerate(eye_specs):
        # Place cleanly embedded on the tapered front face surface of head_mask!
        t_ey = (ez + 0.088) / 0.160
        ey_front = -(0.020 + 0.040 * math.sin(min(1.0, max(0.0, t_ey)) * math.pi * 0.72))
        epos = head_ctr + (head_rot @ Vector((0.002, ey_front, ez)))
        mb.add_sphere(
            f"eye_{ei}", "violet_eye", epos, 1.0, segs=4, rings=3,
            rect=accent_rects[ei], scale_xyz=(erx, 0.008, erz),
            rot_euler=(math.radians(-6.0), math.radians(-16.0), math.radians(-14.0)),
            smooth=True,
        )

    # -----------------------------------------------------------------------
    # 3. FOUR LONG SLENDER SKELETAL ARMS + 12 CLAWED FINGERS + FOREARM PINCUSHION & 5 PINS!
    # -----------------------------------------------------------------------
    def add_hand_with_claws(prefix, wrist_p, palm_dir, palm_r, hand_rect, f_rects, claw_specs):
        mb.add_sphere(
            f"hand_{prefix}", "bone_body", wrist_p + palm_dir.normalized() * (palm_r * 0.65),
            palm_r, segs=5, rings=3, rect=hand_rect, scale_xyz=(1.0, 0.65, 1.15), smooth=True,
        )
        for fi, (fpts, frads) in enumerate(claw_specs):
            mb.add_loft_tube(
                f"finger_{prefix}_{fi}", "bone_body", fpts, frads, n_seg=4, rect=f_rects[fi],
                up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.82,
            )

    # A) Upper-Right Arm (-X, viewer-left): bent sharply upward holding the giant black sewing needle!
    arm_ur_pts = [
        Vector((-0.068,  0.002, 0.735)),
        Vector((-0.185, -0.004, 0.722)),
        Vector((-0.278, -0.010, 0.725)),
        Vector((-0.312, -0.022, 0.825)),
        Vector((-0.305, -0.028, 0.905)),
    ]
    mb.add_loft_tube(
        "arm_ur", "bone_body", arm_ur_pts, [0.022, 0.015, 0.016, 0.014, 0.013], n_seg=5,
        rect=limb_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.90,
    )
    add_hand_with_claws(
        "ur", Vector((-0.305, -0.028, 0.905)), Vector((0.45, -0.1, 0.85)), 0.020,
        hand_rects[0], finger_rects[0:3],
        [
            ([(-0.295, -0.028, 0.922), (-0.238, -0.030, 0.962), (-0.178, -0.032, 0.955)], [0.0085, 0.0062, 0.0020]),
            ([(-0.292, -0.032, 0.916), (-0.232, -0.034, 0.938), (-0.200, -0.036, 0.900)], [0.0080, 0.0058, 0.0020]),
            ([(-0.292, -0.034, 0.902), (-0.258, -0.036, 0.892), (-0.238, -0.038, 0.865)], [0.0075, 0.0055, 0.0020]),
        ],
    )

    # B) Lower-Right Arm (-X, viewer-left): gracefully poised guiding the sweeping black shadow thread!
    arm_lr_pts = [
        Vector((-0.058,  0.004, 0.695)),
        Vector((-0.162, -0.008, 0.628)),
        Vector((-0.268, -0.028, 0.665)),
    ]
    mb.add_loft_tube(
        "arm_lr", "bone_body", arm_lr_pts, [0.020, 0.014, 0.013], n_seg=5,
        rect=limb_rects[1], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.90,
    )
    add_hand_with_claws(
        "lr", Vector((-0.268, -0.028, 0.665)), Vector((-0.65, -0.15, -0.75)), 0.019,
        hand_rects[1], finger_rects[3:6],
        [
            ([(-0.282, -0.030, 0.658), (-0.315, -0.035, 0.612), (-0.325, -0.038, 0.562)], [0.0080, 0.0058, 0.0020]),
            ([(-0.275, -0.032, 0.652), (-0.288, -0.038, 0.598), (-0.275, -0.042, 0.548)], [0.0082, 0.0058, 0.0020]),
            ([(-0.265, -0.034, 0.648), (-0.250, -0.038, 0.602), (-0.235, -0.040, 0.560)], [0.0075, 0.0055, 0.0020]),
        ],
    )

    # C) Upper-Left Arm (+X, viewer-right): extended horizontally wearing the PLUM PINCUSHION & 5 STEEL PINS!
    arm_ul_pts = [
        Vector(( 0.068,  0.002, 0.720)),
        Vector(( 0.195, -0.004, 0.708)),
        Vector(( 0.345, -0.008, 0.688)),
        Vector(( 0.395, -0.012, 0.676)),
    ]
    mb.add_loft_tube(
        "arm_ul", "bone_body", arm_ul_pts, [0.021, 0.015, 0.014, 0.013], n_seg=5,
        rect=limb_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.90,
    )
    add_hand_with_claws(
        "ul", Vector((0.395, -0.012, 0.676)), Vector((0.65, -0.10, -0.75)), 0.020,
        hand_rects[2], finger_rects[6:9],
        [
            ([( 0.402, -0.014, 0.662), ( 0.388, -0.020, 0.618), ( 0.372, -0.024, 0.578)], [0.0078, 0.0055, 0.0020]),
            ([( 0.412, -0.014, 0.665), ( 0.432, -0.020, 0.615), ( 0.425, -0.024, 0.562)], [0.0082, 0.0058, 0.0020]),
            ([( 0.418, -0.012, 0.668), ( 0.455, -0.016, 0.622), ( 0.468, -0.020, 0.565)], [0.0082, 0.0058, 0.0020]),
        ],
    )

    # Iconic Mulberry-Plum Velvet Forearm Pincushion + 2 Straps + 5 Black-Headed Steel Sewing Pins!
    pc_pts = [
        Vector((0.205, -0.006, 0.718)),
        Vector((0.262, -0.007, 0.712)),
        Vector((0.312, -0.008, 0.704)),
    ]
    mb.add_loft_tube(
        "pincushion", "plum_cloth", pc_pts, [(0.022, 0.024), (0.025, 0.028), (0.020, 0.022)], n_seg=6,
        rect=gear_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.78,
    )
    for si, sx_p in enumerate((0.222, 0.292)):
        mb.add_torus(
            f"strap_pc_{si}", "plum_cloth", (sx_p, -0.007, 0.706),
            major_r=0.023, minor_r=0.0065, segs_u=8, segs_v=4,
            rect=gear_rects[1 + si], rot_euler=(0.0, math.radians(82.0), 0.0), smooth=False,
        )
    pin_xs = [0.228, 0.246, 0.264, 0.282, 0.300]
    pin_tilts = [-0.14, -0.06, 0.04, 0.14, 0.24]
    for pi, (px, ptilt) in enumerate(zip(pin_xs, pin_tilts)):
        p_bot = Vector((px, -0.006, 0.720))
        p_top = Vector((px + ptilt * 0.055, -0.008, 0.788 - 0.004 * abs(pi - 2)))
        mb.add_loft_tube(
            f"pin_shaft_{pi}", "pin_steel", [p_bot, p_top], [0.0024, 0.0022], n_seg=4,
            rect=accent_rects[10 + pi], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.5,
        )
        mb.add_sphere(
            f"pin_head_{pi}", "dark_obsidian", p_top, 0.0080, segs=5, rings=3,
            rect=accent_rects[15 + pi], smooth=True,
        )

    # D) Lower-Left Arm (+X, viewer-right): reaching gracefully down-right to pluck the black thread ribbon!
    arm_ll_pts = [
        Vector(( 0.056,  0.002, 0.688)),
        Vector(( 0.158, -0.014, 0.585)),
        Vector(( 0.245, -0.052, 0.495)),
    ]
    mb.add_loft_tube(
        "arm_ll", "bone_body", arm_ll_pts, [0.020, 0.014, 0.012], n_seg=5,
        rect=limb_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.68, super_power=0.90,
    )
    add_hand_with_claws(
        "ll", Vector((0.245, -0.052, 0.495)), Vector((-0.25, -0.45, -0.85)), 0.017,
        hand_rects[3], finger_rects[9:12],
        [
            ([( 0.238, -0.062, 0.482), ( 0.215, -0.088, 0.452), ( 0.188, -0.105, 0.425)], [0.0072, 0.0052, 0.0020]),
            ([( 0.246, -0.062, 0.478), ( 0.232, -0.085, 0.435), ( 0.205, -0.098, 0.405)], [0.0075, 0.0054, 0.0020]),
            ([( 0.254, -0.058, 0.476), ( 0.248, -0.078, 0.432), ( 0.228, -0.090, 0.402)], [0.0070, 0.0050, 0.0020]),
        ],
    )

    # -----------------------------------------------------------------------
    # 4. GIANT DARK-IRON SEWING NEEDLE + CONTINUOUS SWEEPING BLACK SHADOW-THREAD RIBBON!
    # -----------------------------------------------------------------------
    needle_eye_ctr = Vector((-0.218, -0.032, 0.934))
    mb.add_torus(
        "needle_eye", "dark_iron", needle_eye_ctr, major_r=0.016, minor_r=0.0048,
        segs_u=8, segs_v=4, rect=gear_rects[4],
        rot_euler=(math.radians(85.0), math.radians(-16.0), 0.0), scale_xyz=(1.35, 0.72, 1.0), smooth=True,
    )
    needle_pts = [
        Vector((-0.202, -0.032, 0.930)),
        Vector((-0.120, -0.034, 0.908)),
        Vector((-0.028, -0.036, 0.878)),
    ]
    mb.add_loft_tube(
        "sewing_needle", "dark_iron", needle_pts, [0.0085, 0.0055, 0.0014], n_seg=4,
        rect=gear_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.45, super_power=0.88,
    )

    # Continuous Sculptural Sweeping Black Shadow-Thread Ribbon (smoothly separated in Y/Z so ZERO self-crossings!)
    thread_pts = [
        Vector((-0.222, -0.030, 0.930)),  # threaded straight through needle_eye!
        Vector((-0.305, -0.015, 0.875)),
        Vector((-0.398,  0.005, 0.805)),
        Vector((-0.448,  0.032, 0.715)),  # dramatic wide left-upper sweep
        Vector((-0.422,  0.068, 0.628)),
        Vector((-0.315,  0.092, 0.580)),  # passes behind waist (+Y = +0.09..+0.11)
        Vector((-0.140,  0.108, 0.568)),
        Vector(( 0.080,  0.112, 0.565)),
        Vector(( 0.275,  0.095, 0.558)),
        Vector(( 0.398,  0.048, 0.532)),  # wide right loop
        Vector(( 0.422, -0.025, 0.482)),
        Vector(( 0.345, -0.088, 0.435)),
        Vector(( 0.225, -0.112, 0.415)),  # kissed cleanly by lower-left clawed fingers!
        Vector(( 0.045, -0.125, 0.402)),  # bold sweeping black ribbon across front of thighs!
        Vector((-0.155, -0.118, 0.415)),
        Vector((-0.285, -0.085, 0.455)),
        Vector((-0.325, -0.015, 0.505)),  # rises cleanly on left-mid without touching upper pass!
        Vector((-0.260,  0.042, 0.538)),
        Vector((-0.120,  0.055, 0.542)),  # inner-back pass neatly tucked into waist sash!
    ]
    thread_rads = [
        (0.0045, 0.011), (0.0055, 0.015), (0.0065, 0.018), (0.0070, 0.021),
        (0.0070, 0.020), (0.0065, 0.018), (0.0065, 0.017), (0.0065, 0.017),
        (0.0070, 0.019), (0.0075, 0.022), (0.0075, 0.022), (0.0070, 0.020),
        (0.0070, 0.020), (0.0070, 0.021), (0.0065, 0.019), (0.0060, 0.017),
        (0.0055, 0.014), (0.0050, 0.012), (0.0040, 0.009),
    ]
    mb.add_loft_tube(
        "thread_ribbon", "shadow_thread", thread_pts, thread_rads, n_seg=4,
        rect=r_thread, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.55, super_power=0.72,
    )

    # -----------------------------------------------------------------------
    # 5. WRAPPED MULBERRY-PLUM WAIST SASH & TATTERED DIAGONAL SKIRT DRAPES!
    # -----------------------------------------------------------------------
    sash_st = [
        (-0.008, 0.002, 0.525, 0.058, 0.052),
        (-0.008, 0.002, 0.548, 0.064, 0.058),
        (-0.008, 0.002, 0.572, 0.062, 0.056),
        (-0.008, 0.002, 0.598, 0.064, 0.058),
        (-0.008, 0.002, 0.625, 0.060, 0.054),
    ]
    sash_rings = []
    for ri, (sx, sy, sz, srx, sry) in enumerate(sash_st):
        row = []
        coil_bulge = 1.0 + (0.08 if (ri % 2 == 1) else -0.04)
        for s in range(10):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 10)
            row.append(Vector((sx + math.cos(th) * srx * coil_bulge, sy + math.sin(th) * sry * coil_bulge, sz)))
        sash_rings.append(row)
    mb.add_ring_stack(
        "waist_sash", "plum_sash", sash_rings,
        start_cap=Vector((-0.008, 0.002, 0.515)),
        end_cap=Vector((-0.008, 0.002, 0.635)),
        rect=cloth_rects[0], side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Billowing tattered diagonal plum skirt drapes sweeping gracefully down-left (-X)!
    skirt_main_pts = [
        Vector(( 0.015, -0.032, 0.545)),
        Vector((-0.075, -0.048, 0.455)),
        Vector((-0.185, -0.042, 0.340)),
        Vector((-0.265, -0.028, 0.220)),
        Vector((-0.345, -0.018, 0.125)),
    ]
    mb.add_loft_tube(
        "skirt_main", "plum_cloth", skirt_main_pts,
        [(0.045, 0.014), (0.068, 0.014), (0.082, 0.013), (0.065, 0.011), (0.022, 0.006)], n_seg=6,
        rect=cloth_rects[1], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.52, super_power=0.65,
    )
    skirt_b_pts = [
        Vector((-0.035,  0.022, 0.535)),
        Vector((-0.135,  0.018, 0.435)),
        Vector((-0.255,  0.012, 0.345)),
        Vector((-0.365,  0.008, 0.275)),
    ]
    mb.add_loft_tube(
        "skirt_tail_b", "plum_cloth", skirt_b_pts,
        [(0.042, 0.013), (0.062, 0.012), (0.058, 0.010), (0.018, 0.005)], n_seg=6,
        rect=cloth_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.52, super_power=0.65,
    )

    # -----------------------------------------------------------------------
    # 6. TWO SCULPTED PALE-BONE THIGHS TAPERING INTO RAZOR-POINTED STILT LEGS (Z_min == 0.000!)
    # -----------------------------------------------------------------------
    # Right leg (-X, viewer-left): bent gracefully back-left ending in a floating stilt point!
    leg_r_pts = [
        Vector((-0.030,  0.006, 0.495)),  # hip
        Vector((-0.005, -0.015, 0.395)),  # sculpted thigh
        Vector(( 0.028, -0.038, 0.305)),  # bent knee
        Vector((-0.038,  0.018, 0.210)),  # tapered calf
        Vector((-0.110,  0.062, 0.115)),  # razor bone stilt tip!
    ]
    mb.add_loft_tube(
        "leg_r", "bone_body", leg_r_pts, [0.038, 0.042, 0.025, 0.016, 0.0045], n_seg=6,
        rect=limb_rects[4], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.60, super_power=0.90,
    )

    # Left leg (+X, viewer-right): graceful long sculpted thigh-to-needle stilt grounded cleanly on Z = 0.000!
    leg_l_pts = [
        Vector(( 0.028,  0.006, 0.495)),  # hip
        Vector(( 0.048, -0.012, 0.395)),  # sculpted thigh
        Vector(( 0.056, -0.036, 0.285)),  # poised knee
        Vector(( 0.012, -0.012, 0.150)),  # sleek lower stilt shin
        Vector((-0.045,  0.012, 0.006)),  # needle stilt tip resting flat on Z = 0.000!
    ]
    mb.add_loft_tube(
        "leg_l", "bone_body", leg_l_pts, [0.040, 0.044, 0.026, 0.016, 0.0055], n_seg=6,
        rect=limb_rects[5], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.60, super_power=0.90,
        flat_bottom_z=0.000,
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
# Procedural 4 x 1024x1024 Ivory-Bone, Mulberry-Plum Velvet & Violet-Eye PBR Painter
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


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact gloamstitch.jpg Palette!
    BONE_SHADOW = np.array([0.595, 0.555, 0.525], dtype=np.float32)
    BONE_MID    = np.array([0.825, 0.790, 0.755], dtype=np.float32)
    BONE_HI     = np.array([0.945, 0.925, 0.895], dtype=np.float32)

    PLUM_DARK   = np.array([0.195, 0.045, 0.125], dtype=np.float32)
    PLUM_MID    = np.array([0.415, 0.115, 0.265], dtype=np.float32)
    PLUM_HI     = np.array([0.565, 0.195, 0.375], dtype=np.float32)

    THREAD_BLK  = np.array([0.025, 0.022, 0.030], dtype=np.float32)
    THREAD_SHEEN = np.array([0.115, 0.105, 0.135], dtype=np.float32)

    IRON_DARK   = np.array([0.075, 0.075, 0.090], dtype=np.float32)
    IRON_EDGE   = np.array([0.420, 0.430, 0.475], dtype=np.float32)

    VIOLET_DEEP = np.array([0.240, 0.045, 0.520], dtype=np.float32)
    VIOLET_GLOW = np.array([0.620, 0.240, 1.000], dtype=np.float32)
    VIOLET_HOT  = np.array([0.920, 0.800, 1.000], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.78, 0.74, 0.70], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.55
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("bone_mask", "bone_body"):
            # === SCULPTED SINEWY PORCELAIN-IVORY BONE SKIN ===
            n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 7, freq_u=6.0, freq_v=8.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=29 + idx * 7, freq_u=16.0, freq_v=22.0, octaves=3)
            sinew = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 8.0 + 1.8 * n_big)

            h_b = np.clip(0.45 * n_big + 0.30 * n_med + 0.25 * sinew, 0.0, 1.0)
            col = BONE_SHADOW[None, None, :] * (1.0 - h_b[:, :, None]) + BONE_MID[None, None, :] * h_b[:, :, None]
            hi_m = np.clip((h_b - 0.50) / 0.50, 0.0, 1.0)
            col = col * (1.0 - 0.65 * hi_m[:, :, None]) + BONE_HI[None, None, :] * (0.65 * hi_m[:, :, None])

            eye_socket_emi = np.zeros_like(lu, dtype=np.float32)
            if rect.role == "bone_mask":
                # Paint crisp dark-amethyst recessed eye sockets down the front center (lu=0.50) right under the 4 lenses!
                for ev, ew in ((0.64, 0.075), (0.52, 0.068), (0.40, 0.060), (0.28, 0.050)):
                    du = (lu - 0.50) / ew
                    dv = (lv - ev) / 0.026
                    er = np.sqrt(du * du + dv * dv)
                    sock = np.clip((1.18 - er) / 0.20, 0.0, 1.0)
                    col = col * (1.0 - 0.85 * sock[:, :, None]) + VIOLET_DEEP[None, None, :] * (0.85 * sock[:, :, None])
                    eye_socket_emi = np.maximum(eye_socket_emi, np.clip((0.75 - er) / 0.20, 0.0, 1.0) * 0.45)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_b, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.44 - 0.12 * hi_m, 0.28, 0.56)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.40 * sinew + 0.35 * n_med + 0.25 * n_big, strength=1.8)
            emi[y0:y1, x0:x1] = VIOLET_GLOW[None, None, :] * eye_socket_emi[:, :, None]

        elif rect.role in ("plum_cloth", "plum_sash"):
            # === DEEP MULBERRY-PLUM WOVEN VELVET SASH, TATTERED SKIRT & PINCUSHION ===
            n_c = _smooth_noise_2d(lu, lv, seed=61 + idx * 7, freq_u=14.0, freq_v=14.0, octaves=4)
            weave = 0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 44.0) * np.sin(2.0 * math.pi * lv * 44.0)
            if rect.role == "plum_sash":
                coils = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 3.5 + 0.6 * n_c)
                h_c = 0.45 * coils + 0.30 * n_c + 0.25 * weave
            else:
                folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 6.0 + 1.8 * n_c)
                h_c = 0.42 * folds + 0.33 * n_c + 0.25 * weave

            col = PLUM_DARK[None, None, :] * (1.0 - h_c[:, :, None]) + PLUM_MID[None, None, :] * h_c[:, :, None]
            hi_m = np.clip((h_c - 0.52) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.62 * hi_m[:, :, None]) + PLUM_HI[None, None, :] * (0.62 * hi_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_c, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.14 * hi_m, 0.68, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * h_c + 0.35 * weave, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "shadow_thread":
            # === FIBROUS RAVELING JET-BLACK SHADOW-THREAD RIBBON ===
            n_t = _smooth_noise_2d(lu, lv, seed=101, freq_u=6.0, freq_v=28.0, octaves=4)
            fibers = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 26.0 + 2.5 * n_t)
            col = THREAD_BLK[None, None, :] * (1.0 - fibers[:, :, None]) + THREAD_SHEEN[None, None, :] * fibers[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.70 + 0.30 * fibers, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.68 - 0.18 * fibers, 0.44, 0.78)
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * fibers + 0.25 * n_t, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("dark_iron", "pin_steel"):
            n_m = _smooth_noise_2d(lu, lv, seed=121 + idx, freq_u=10.0, freq_v=10.0, octaves=3)
            if rect.role == "pin_steel":
                col = np.array([0.52, 0.54, 0.58], dtype=np.float32)[None, None, :] * (0.80 + 0.35 * n_m[:, :, None])
            else:
                col = IRON_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + IRON_EDGE[None, None, :] * (0.65 * n_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.92
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_m, strength=1.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_obsidian":
            n_o = _smooth_noise_2d(lu, lv, seed=141 + idx, freq_u=12.0, freq_v=12.0, octaves=3)
            col = np.array([0.045, 0.042, 0.052], dtype=np.float32)[None, None, :] + np.array([0.09, 0.08, 0.11], dtype=np.float32)[None, None, :] * n_o[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.20
            orm[y0:y1, x0:x1, 2] = 0.15
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * n_o, strength=1.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "violet_eye":
            # === FOUR GLOWING VIOLET-AMETHYST ALMOND EYES WITH BRIGHT LAVENDER CORES ===
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 2.0
            rad = np.sqrt(dx * dx + dy * dy)
            hot = np.clip(1.0 - rad * 0.78, 0.0, 1.0) ** 1.3
            col = VIOLET_DEEP[None, None, :] * (1.0 - hot[:, :, None]) + VIOLET_GLOW[None, None, :] * hot[:, :, None]
            core = np.clip(1.0 - rad * 1.45, 0.0, 1.0) ** 1.5
            col = col * (1.0 - 0.80 * core[:, :, None]) + VIOLET_HOT[None, None, :] * (0.80 * core[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(
                VIOLET_GLOW[None, None, :] * (0.55 + 0.45 * hot[:, :, None])
                + VIOLET_HOT[None, None, :] * (0.65 * core[:, :, None]),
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
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    t_emi = load_tex("emissive", "sRGB", (-360, -520))
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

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
    bg_env.inputs["Color"].default_value = (0.46, 0.46, 0.50, 1.0)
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

    tgt = (0.0, 0.0, 0.50)
    _add_area_light(scene, "Key",  ( 1.55, -2.00, 2.25), tgt, 145.0, 1.7, (1.00, 0.98, 0.96))
    _add_area_light(scene, "Fill", (-1.90, -1.45, 1.25), tgt,  70.0, 2.0, (0.94, 0.94, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.75), tgt, 100.0, 1.4, (0.97, 0.95, 1.00))

    views = {
        "matched_3q": ((-0.48, -2.12, 0.60), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -2.18, 0.52), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.50,  1.62, 0.68), (0.0, 0.0, 0.50), 50.0),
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

    # Import original `gloamstitch` from scenery/loop.glb on LEFT (-X)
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
        orig_obj.location = (-0.42 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.42, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.28)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 72.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 40.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.26), (0.0, 0.0, 1.26), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(38, 24, 42))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(165, 72, 165))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(218, 195, 224), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(225, 175, 245), font=font_lbl)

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
        ("COLOR", row0, (145, 58, 138)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(50, 38, 54))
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
    obj, atlas, shells_info = build_gloamstitch_mesh()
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
