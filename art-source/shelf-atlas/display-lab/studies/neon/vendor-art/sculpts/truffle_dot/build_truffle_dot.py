#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Truffle Dot (truffle_dot, Gallery #687, Charms, `scenery/attic.glb`)

Adorable woodland mushroom-cap fairy maiden in a playful winking pose: crowned by a huge tilted velvety
emerald-teal mushroom cap speckled with creamy-ivory polka dots and lined underneath with crisp radial
cream mushroom gills blending into fluffy cream bangs; expressive porcelain-peach face with one big
sparkling golden-amber almond eye, one cheeky winking eyelash arc, rosy coral cheeks, and a sweet smile;
cream puff-sleeve peasant blouse tied with a teal satin ribbon bow under a fitted coral-terracotta laced
dirndl corset and swinging pleated skirt over a fluted cream petticoat; coral-blushed hands with her left
hand daintily tilting her cap rim and her upturned right palm cradling 5 cascading spotted teal mushroom
spore-orbs linked by a delicate shimmering mycelial trail; plump cream-stockinged legs with rosy knees
planted squarely on Z = 0.0 in chunky cuffed chocolate-brown leather ankle boots.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `truffle_dot`:
  - Target budget: 1,600–2,200 tris (~55–67% reduction from 4,835 raw tris!)
  - 1 OPAQUE PBR material (`M_TruffleDot`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "truffle_dot"
  - Extras: {"model": "truffle_dot", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/truffle_dot"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/truffle_dot.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "truffle_dot"
DISPLAY_NAME = "Truffle Dot"
GALLERY_ID = 687
COLLECTION = "Charms"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TruffleDot"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 4835
ORIG_PACKED_TRIS = 4835
ORIG_MAX_M = 0.692
ORIG_DIMS_BLENDER = [0.76125, 0.54341, 1.0]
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
# Build Truffle Dot Geometry (~1,980 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_truffle_dot_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.64 -> 0.99): Giant Spotted Teal Mushroom Cap (with Cream Gills!), Adorable Winking Face, Coral Skirt
    r_cap   = AtlasRect("mush_cap",    "mushroom_cap",  0.012, 0.648, 0.435, 0.986)
    r_head  = AtlasRect("head",        "pixie_face",    0.453, 0.648, 0.725, 0.986)
    r_skirt = AtlasRect("skirt_coral", "coral_skirt",   0.743, 0.648, 0.988, 0.986)
    atlas.extend([r_cap, r_head, r_skirt])

    # Row 2 (v: 0.39 -> 0.63): Corset (with Lacing!), Blouse Chest, Cream Petticoat, Cream Hair Bangs, Sleeves (2)
    r_corset  = AtlasRect("corset",       "coral_corset",  0.012, 0.398, 0.242, 0.625)
    r_blouse  = AtlasRect("blouse_chest", "cream_blouse",  0.260, 0.398, 0.455, 0.625)
    r_petti   = AtlasRect("petticoat",    "cream_petti",   0.473, 0.398, 0.675, 0.625)
    r_hair    = AtlasRect("hair_bangs",   "cream_hair",    0.693, 0.398, 0.838, 0.625)
    sleeve_r  = build_grid_rects("sleeve", "cream_blouse", 2, 1, 2, 0.850, 0.392, 0.992, 0.632, pad=0.0072)
    atlas.extend([r_corset, r_blouse, r_petti, r_hair] + sleeve_r)

    # Row 3 (v: 0.19 -> 0.38): Arms, Hands, Legs, Boots, Boot Cuffs, Neck (10 cells in 5x2 grid)
    body_rects = build_grid_rects("body", "skin_blush", 10, 5, 2, 0.005, 0.192, 0.995, 0.382, pad=0.0072)
    # 0=arm_r, 1=arm_l, 2=hand_r, 3=hand_l, 4=neck, 5=leg_r, 6=leg_l, 7=boot_r, 8=boot_l, 9=boot_cuff_r
    body_rects[2].role = "coral_hand"
    body_rects[3].role = "coral_hand"
    body_rects[5].role = "cream_stocking"
    body_rects[6].role = "cream_stocking"
    body_rects[7].role = "leather_boot"
    body_rects[8].role = "leather_boot"
    body_rects[9].role = "leather_cuff"
    atlas.extend(body_rects)

    # Row 4 (v: 0.005 -> 0.180): 5 Spotted Teal Orbs + Spore Trail + Boot Cuff L + 2 Straps + 4 Teal Bow Parts (13 in 7x2)
    acc_rects = build_grid_rects("acc", "teal_orb", 13, 7, 2, 0.005, 0.005, 0.995, 0.180, pad=0.0072)
    # 0..4=orb_0..4, 5=spore_arc, 6=boot_cuff_l, 7..8=strap_r/l, 9..12=bow_l/r/tail_l/tail_r
    acc_rects[5].role  = "spore_trail"
    acc_rects[6].role  = "leather_cuff"
    acc_rects[7].role  = "coral_strap"
    acc_rects[8].role  = "coral_strap"
    for k in (9, 10, 11, 12):
        acc_rects[k].role = "teal_ribbon"
    atlas.extend(acc_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. HUGE TILTED SPOTTED TEAL MUSHROOM CAP WITH CONCAVE CREAM GILL UNDERSIDE!
    # -----------------------------------------------------------------------
    cap_center = Vector((0.022, 0.012, 0.760))
    cap_rot = Euler((math.radians(-7.0), math.radians(15.0), 0.0), "XYZ").to_matrix()

    cap_profile = [
        (0.058,  0.030),  # inner gill core snugly hugging top of head!
        (0.160,  0.008),  # mid concave radial gills
        (0.272, -0.016),  # outer wide visible cream gills!
        (0.326, -0.006),  # thick rolled rounded emerald-teal mushroom rim!
        (0.310,  0.056),  # lower steep teal mushroom dome
        (0.248,  0.136),  # plump mid emerald-teal dome
        (0.148,  0.194),  # rounded upper cap
        (0.052,  0.215),  # crown top ring
    ]
    n_cseg = 18
    cap_rings = []
    for rad_c, z_c in cap_profile:
        row = []
        for s in range(n_cseg):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_cseg)
            wave = 1.0 + 0.025 * math.sin(th * 3.0 + 0.5)
            p_loc = Vector((math.cos(th) * rad_c * 1.06 * wave, math.sin(th) * rad_c * 0.94 * wave, z_c))
            row.append(cap_center + (cap_rot @ p_loc))
        cap_rings.append(row)
    mb.add_ring_stack(
        "mush_cap", "mushroom_cap", cap_rings,
        start_cap=cap_center + (cap_rot @ Vector((0.0, 0.0, 0.040))),
        end_cap=cap_center + (cap_rot @ Vector((0.0, 0.0, 0.222))),
        rect=r_cap, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. ADORABLE WINKING PIXIE FACE, FLUTED CREAM HAIR BANGS & NECK!
    # -----------------------------------------------------------------------
    head_c = Vector((0.000, -0.024, 0.735))
    mb.add_sphere(
        "head", "pixie_face", head_c, 0.094, segs=12, rings=7,
        rect=r_head, scale_xyz=(1.05, 0.96, 0.94), rot_euler=(math.radians(4.0), math.radians(4.0), 0.0), smooth=True,
    )
    # Lush fluted cream mushroom-gill hair curls crowning forehead & framing cheeks!
    hair_st = [
        (0.732, 0.104, 0.095),
        (0.780, 0.118, 0.106),
        (0.818, 0.092, 0.086),
    ]
    h_rings = []
    for hz, hrx, hry in hair_st:
        row = []
        for s in range(12):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 12)
            brow_lift = 0.044 * max(0.0, -math.sin(th)) ** 1.3 if hz < 0.76 else 0.0
            flute = 1.0 + 0.07 * math.cos(th * 6.0)
            row.append(Vector((math.cos(th) * hrx * flute, -0.012 + math.sin(th) * hry * flute, hz + brow_lift)))
        h_rings.append(row)
    mb.add_ring_stack(
        "hair_bangs", "cream_hair", h_rings,
        start_cap=Vector((0.0, 0.0, 0.760)),
        end_cap=Vector((0.0, 0.0, 0.832)),
        rect=r_hair, side_smooth=True, cap_smooth=True, uv_along_u=False,
    )
    mb.add_loft_tube(
        "neck", "skin_blush",
        [Vector((0.0, -0.008, 0.612)), Vector((0.0, -0.015, 0.678))],
        [0.034, 0.030], n_seg=8, rect=body_rects[4], up_hint=(0.0, -1.0, 0.0),
        side_smooth=True, cap_scale=0.55, super_power=0.92,
    )

    # -----------------------------------------------------------------------
    # 3. CREAM PEASANT BLOUSE, TEAL SATIN BOW, CORAL LACED CORSET & SWINGING SKIRT!
    # -----------------------------------------------------------------------
    mb.add_sphere(
        "blouse_chest", "cream_blouse", (0.000, -0.022, 0.585), 0.086, segs=10, rings=5,
        rect=r_blouse, scale_xyz=(1.16, 0.96, 0.82), smooth=True,
    )
    # Fitted Coral-Terracotta Hourglass Dirndl Corset (gentle smooth sweetheart dip -> zero opposing corner normals!)
    corset_st = [
        (0.452, 0.098, 0.082),  # flared peplum waist hem
        (0.498, 0.072, 0.064),  # cinched hourglass waist!
        (0.540, 0.082, 0.074),  # mid bodice under bust
        (0.582, 0.088, 0.078),  # upper corset rim
    ]
    c_rings = []
    for cz, crx, cry in corset_st:
        row = []
        for s in range(10):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 10)
            dip = -0.020 * max(0.0, -math.sin(th)) ** 1.4 if cz > 0.57 else 0.0
            row.append(Vector((math.cos(th) * crx, -0.015 + math.sin(th) * cry, cz + dip)))
        c_rings.append(row)
    mb.add_ring_stack(
        "corset", "coral_corset", c_rings,
        start_cap=Vector((0.0, -0.015, 0.438)),
        end_cap=Vector((0.0, -0.015, 0.594)),
        rect=r_corset, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )
    for s_lbl, sx, r_st in (("r", -0.068, acc_rects[7]), ("l", 0.068, acc_rects[8])):
        mb.add_loft_tube(
            f"strap_{s_lbl}", "coral_strap",
            [Vector((sx, -0.082, 0.558)), Vector((sx * 1.04, -0.025, 0.640)), Vector((sx * 0.96, 0.045, 0.592))],
            [(0.012, 0.008), (0.012, 0.008), (0.012, 0.008)], n_seg=4,
            rect=r_st, up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.35, super_power=0.38,
        )
    # Crisp Teal Satin Neck Ribbon Bow (seated snugly into blouse_chest with overlapping center knot)
    mb.add_sphere("bow_l", "teal_ribbon", (-0.022, -0.090, 0.620), 0.023, segs=6, rings=3, rect=acc_rects[9],  scale_xyz=(1.28, 0.55, 0.72), rot_euler=(0.0, math.radians(-16.0), 0.0), smooth=True)
    mb.add_sphere("bow_r", "teal_ribbon", ( 0.022, -0.090, 0.620), 0.023, segs=6, rings=3, rect=acc_rects[10], scale_xyz=(1.28, 0.55, 0.72), rot_euler=(0.0, math.radians( 16.0), 0.0), smooth=True)
    mb.add_loft_tube("bow_tail_l", "teal_ribbon", [Vector((-0.006, -0.092, 0.618)), Vector((-0.028, -0.098, 0.572))], [(0.008, 0.004), (0.012, 0.004)], n_seg=4, rect=acc_rects[11], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.30, super_power=0.35)
    mb.add_loft_tube("bow_tail_r", "teal_ribbon", [Vector(( 0.006, -0.092, 0.618)), Vector(( 0.032, -0.098, 0.574))], [(0.008, 0.004), (0.012, 0.004)], n_seg=4, rect=acc_rects[12], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.30, super_power=0.35)

    # WIDE, DRAMATIC SWINGING PLEATED CORAL-TERRACOTTA DIRNDL SKIRT!
    skirt_st = [
        (0.268, 0.285, 0.242, -0.052, 0.022),  # wide joyful pleated hem swinging boldly to -X!
        (0.325, 0.242, 0.208, -0.036, 0.016),
        (0.388, 0.178, 0.154, -0.020, 0.010),
        (0.448, 0.112, 0.096, -0.008, 0.004),
        (0.492, 0.078, 0.068,  0.000, 0.000),  # gathered waist under corset
    ]
    sk_rings = []
    n_sk = 16
    for sz, srx, sry, sx_off, pleat_a in skirt_st:
        row = []
        for s in range(n_sk):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_sk)
            pl = 1.0 + (pleat_a / max(srx, 0.05)) * math.cos(th * 8.0)
            swing_lift = 0.042 * max(0.0, -math.cos(th)) ** 1.3 if sz < 0.36 else 0.0
            row.append(Vector((sx_off + math.cos(th) * srx * pl, -0.010 + math.sin(th) * sry * pl, sz + swing_lift)))
        sk_rings.append(row)
    mb.add_ring_stack(
        "skirt_coral", "coral_skirt", sk_rings,
        start_cap=Vector((-0.035, -0.010, 0.305)),
        end_cap=Vector((0.0, -0.010, 0.502)),
        rect=r_skirt, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Fluted Cream Ruffled Petticoat peeking cleanly beneath the wide coral skirt hem!
    petti_st = [
        (0.242, 0.265, 0.226, -0.046),
        (0.292, 0.218, 0.188, -0.030),
        (0.365, 0.145, 0.128, -0.012),
    ]
    pt_rings = []
    for pz, prx, pry, px_off in petti_st:
        row = []
        for s in range(n_sk):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_sk)
            ruffle = 1.0 + 0.045 * (1.0 if s % 2 == 0 else -1.0)
            swing_lift = 0.036 * max(0.0, -math.cos(th)) ** 1.3 if pz < 0.32 else 0.0
            row.append(Vector((px_off + math.cos(th) * prx * ruffle, -0.010 + math.sin(th) * pry * ruffle, pz + swing_lift)))
        pt_rings.append(row)
    mb.add_ring_stack(
        "petticoat", "cream_petti", pt_rings,
        start_cap=Vector((-0.030, -0.010, 0.275)),
        end_cap=Vector((0.0, -0.010, 0.378)),
        rect=r_petti, side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 4. PUFF SLEEVES, CORAL-BLUSHED ARMS/HANDS & 5 CASCADING SPOTTED TEAL ORBS!
    # -----------------------------------------------------------------------
    mb.add_sphere("sleeve_r", "cream_blouse", (-0.120, -0.015, 0.588), 0.060, segs=8, rings=4, rect=sleeve_r[0], scale_xyz=(1.08, 0.95, 0.92), smooth=True)
    mb.add_sphere("sleeve_l", "cream_blouse", ( 0.114, -0.015, 0.594), 0.058, segs=8, rings=4, rect=sleeve_r[1], scale_xyz=(1.08, 0.95, 0.92), smooth=True)

    arm_r_pts = [
        Vector((-0.120, -0.015, 0.582)),
        Vector((-0.215, -0.022, 0.522)),  # graceful bent elbow
        Vector((-0.285, -0.038, 0.585)),
        Vector((-0.335, -0.048, 0.642)),  # upturned wrist!
    ]
    mb.add_loft_tube(
        "arm_r", "skin_blush", arm_r_pts, [0.033, 0.027, 0.023, 0.019], n_seg=6,
        rect=body_rects[0], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    mb.add_sphere(
        "hand_r", "coral_hand", (-0.360, -0.052, 0.650), 0.034, segs=6, rings=3,
        rect=body_rects[2], scale_xyz=(1.35, 0.85, 0.52), rot_euler=(0.0, math.radians(-16.0), 0.0), smooth=True,
    )

    # FIVE CASCADING SPOTTED TEAL MUSHROOM SPORE-ORBS + ULTRA-DELICATE MYCELIAL FILAMENT!
    orb_specs = [
        (Vector((-0.348, -0.054, 0.696)), 0.040),  # lowest large orb resting right above palm!
        (Vector((-0.372, -0.052, 0.778)), 0.031),
        (Vector((-0.380, -0.048, 0.846)), 0.024),
        (Vector((-0.366, -0.044, 0.904)), 0.018),
        (Vector((-0.340, -0.040, 0.950)), 0.013),  # tiny sparkling top spore pearl!
    ]
    for oi, (opos, orad) in enumerate(orb_specs):
        mb.add_sphere(
            f"orb_{oi}", "teal_orb", opos, orad, segs=8, rings=4,
            rect=acc_rects[oi], smooth=True,
        )
    trail_pts = [Vector((-0.354, -0.052, 0.652))] + [p for p, _ in orb_specs]
    trail_rads = [0.0040, 0.0036, 0.0032, 0.0028, 0.0024, 0.0020]
    mb.add_loft_tube(
        "spore_arc", "spore_trail", trail_pts, trail_rads, n_seg=5,
        rect=acc_rects[5], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.50, super_power=0.92,
    )

    # Left Arm (+X side) curving up so her coral-blushed hand daintily pinches the dipped rim of her larger cap!
    arm_l_pts = [
        Vector((0.114, -0.015, 0.588)),
        Vector((0.222, -0.018, 0.535)),  # bent elbow
        Vector((0.295, -0.025, 0.618)),
        Vector((0.332, -0.020, 0.692)),  # wrist lifting to cap rim!
    ]
    mb.add_loft_tube(
        "arm_l", "skin_blush", arm_l_pts, [0.033, 0.027, 0.023, 0.019], n_seg=6,
        rect=body_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    mb.add_sphere(
        "hand_l", "coral_hand", (0.335, -0.018, 0.712), 0.034, segs=6, rings=3,
        rect=body_rects[3], scale_xyz=(0.88, 0.85, 1.25), rot_euler=(0.0, math.radians(-18.0), 0.0), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 5. PLUMP CREAM-STOCKINGED LEGS WITH ROSY KNEES & CUFFED LEATHER BOOTS (Z = 0.000!)
    # -----------------------------------------------------------------------
    # Right Leg (-X side, jaunty forward-left stance!)
    leg_r_pts = [
        Vector((-0.078, -0.008, 0.345)),
        Vector((-0.132, -0.025, 0.228)),  # rosy-blushed knee!
        Vector((-0.172, -0.020, 0.135)),  # calf
        Vector((-0.195, -0.018, 0.068)),  # ankle inside boot
    ]
    mb.add_loft_tube(
        "leg_r", "cream_stocking", leg_r_pts, [0.056, 0.048, 0.040, 0.032], n_seg=8,
        rect=body_rects[5], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.92,
    )
    # Chunky folded brown leather ankle cuff (Right)
    mb.add_loft_tube(
        "boot_cuff_r", "leather_cuff",
        [Vector((-0.195, -0.018, 0.088)), Vector((-0.192, -0.018, 0.125)), Vector((-0.188, -0.018, 0.145))],
        [0.038, 0.048, 0.052], n_seg=8, rect=body_rects[9], up_hint=(0.0, -1.0, 0.0),
        side_smooth=True, cap_scale=0.35, super_power=0.88,
    )
    # Grounded Right Brown Leather Boot with flat lug sole on Z == 0.000!
    mb.add_loft_tube(
        "boot_r", "leather_boot",
        [
            Vector((-0.198,  0.022, 0.048)),
            Vector((-0.200, -0.025, 0.042)),
            Vector((-0.205, -0.072, 0.034)),
            Vector((-0.208, -0.105, 0.028)),
        ],
        [(0.040, 0.048), (0.042, 0.044), (0.044, 0.036), (0.034, 0.028)], n_seg=8,
        rect=body_rects[7], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.55,
        super_power=0.82, flat_bottom_z=0.0,
    )

    # Left Leg (+X side, planted slightly back-right!)
    leg_l_pts = [
        Vector((0.048,  0.002, 0.345)),
        Vector((0.068, -0.012, 0.232)),  # rosy-blushed knee!
        Vector((0.052,  0.006, 0.142)),  # calf
        Vector((0.044,  0.015, 0.072)),  # ankle inside boot
    ]
    mb.add_loft_tube(
        "leg_l", "cream_stocking", leg_l_pts, [0.054, 0.046, 0.038, 0.032], n_seg=8,
        rect=body_rects[6], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.92,
    )
    # Chunky folded brown leather ankle cuff (Left)
    mb.add_loft_tube(
        "boot_cuff_l", "leather_cuff",
        [Vector((0.044, 0.015, 0.092)), Vector((0.046, 0.014, 0.128)), Vector((0.048, 0.012, 0.148))],
        [0.038, 0.048, 0.052], n_seg=8, rect=acc_rects[6], up_hint=(0.0, -1.0, 0.0),
        side_smooth=True, cap_scale=0.35, super_power=0.88,
    )
    # Grounded Left Brown Leather Boot angled slightly outward-right on Z == 0.000!
    mb.add_loft_tube(
        "boot_l", "leather_boot",
        [
            Vector((0.025,  0.038, 0.048)),
            Vector((0.058,  0.004, 0.042)),
            Vector((0.092, -0.028, 0.034)),
            Vector((0.118, -0.052, 0.028)),
        ],
        [(0.040, 0.048), (0.042, 0.044), (0.044, 0.036), (0.034, 0.028)], n_seg=8,
        rect=body_rects[8], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.55,
        super_power=0.82, flat_bottom_z=0.0,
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
# Procedural 4 x 1024x1024 Emerald-Teal Mushroom, Winking Fairy Face, Coral Linen & Leather PBR Painter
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


def _height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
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

    # Exact truffle_dot.jpg Palette (Deep Velvety Emerald-Teal, Warm Cream Gills, Rich Coral-Terracotta Linen)!
    TEAL_DEEP    = np.array([0.015, 0.215, 0.225], dtype=np.float32)
    TEAL_MID     = np.array([0.038, 0.375, 0.375], dtype=np.float32)
    TEAL_HI      = np.array([0.095, 0.525, 0.505], dtype=np.float32)

    DOT_CREAM    = np.array([0.965, 0.905, 0.775], dtype=np.float32)
    GILL_SHADE   = np.array([0.485, 0.375, 0.268], dtype=np.float32)
    GILL_CREAM   = np.array([0.895, 0.815, 0.675], dtype=np.float32)

    SKIN_BASE    = np.array([0.915, 0.785, 0.695], dtype=np.float32)
    SKIN_BLUSH   = np.array([0.895, 0.385, 0.315], dtype=np.float32)
    CORAL_HAND   = np.array([0.905, 0.425, 0.345], dtype=np.float32)

    BLOUSE_SHADE = np.array([0.720, 0.645, 0.565], dtype=np.float32)
    BLOUSE_CREAM = np.array([0.925, 0.875, 0.795], dtype=np.float32)

    CORAL_DARK   = np.array([0.485, 0.165, 0.125], dtype=np.float32)
    CORAL_MID    = np.array([0.745, 0.285, 0.225], dtype=np.float32)
    CORAL_HI     = np.array([0.865, 0.405, 0.325], dtype=np.float32)

    BOOT_DARK    = np.array([0.195, 0.112, 0.070], dtype=np.float32)
    BOOT_MID     = np.array([0.385, 0.232, 0.148], dtype=np.float32)
    BOOT_HI      = np.array([0.565, 0.365, 0.242], dtype=np.float32)

    alb = np.full((H, W, 3), BLOUSE_CREAM, dtype=np.float32)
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

        if rect.role == "mushroom_cap":
            n_big = _smooth_noise_2d(lu, lv, seed=11, freq_u=10.0, freq_v=8.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=29, freq_u=32.0, freq_v=28.0, octaves=3)

            gills = (0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 54.0 + 0.35 * np.sin(lv * 18.0))) ** 1.35
            gill_col = GILL_SHADE[None, None, :] * (1.0 - gills[:, :, None]) + GILL_CREAM[None, None, :] * gills[:, :, None]

            t_h = 0.55 * n_big + 0.45 * n_fin
            cap_col = TEAL_DEEP[None, None, :] * (1.0 - t_h[:, :, None]) + TEAL_MID[None, None, :] * t_h[:, :, None]
            t_hi = np.clip((t_h - 0.45) / 0.55, 0.0, 1.0)
            cap_col = cap_col * (1.0 - 0.62 * t_hi[:, :, None]) + TEAL_HI[None, None, :] * (0.62 * t_hi[:, :, None])

            dots = [
                (0.42, 0.72, 0.068, 0.064),
                (0.58, 0.64, 0.072, 0.066),
                (0.50, 0.86, 0.056, 0.048),
                (0.28, 0.60, 0.062, 0.056),
                (0.74, 0.62, 0.064, 0.058),
                (0.14, 0.72, 0.062, 0.056),
                (0.88, 0.74, 0.064, 0.056),
                (0.35, 0.84, 0.044, 0.040),
                (0.66, 0.80, 0.046, 0.042),
                (0.02, 0.64, 0.058, 0.052),
                (0.98, 0.64, 0.058, 0.052),
            ]
            dot_m = np.zeros_like(lu, dtype=np.float32)
            for du, dv, rx, ry in dots:
                d2 = ((lu - du) / rx) ** 2 + ((lv - dv) / ry) ** 2
                dot_m = np.maximum(dot_m, np.clip((1.0 - d2) * 3.5, 0.0, 1.0))
            cap_col = cap_col * (1.0 - dot_m[:, :, None]) + DOT_CREAM[None, None, :] * dot_m[:, :, None]

            is_top = np.clip((lv - 0.415) / 0.045, 0.0, 1.0)
            col = gill_col * (1.0 - is_top[:, :, None]) + cap_col * is_top[:, :, None]

            h_tot = (0.75 * gills) * (1.0 - is_top) + (0.35 * n_fin + 0.42 * dot_m) * is_top
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip((0.55 + 0.45 * gills) * (1.0 - is_top) + (0.86 + 0.14 * t_h) * is_top, 0.42, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.78 * (1.0 - is_top) + (0.46 + 0.18 * dot_m) * is_top
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "pixie_face":
            # === BIG EXPRESSIVE WINKING FAIRY FACE (MATCHING truffle_dot.jpg!) ===
            n_s = _smooth_noise_2d(lu, lv, seed=43, freq_u=10.0, freq_v=10.0, octaves=3)
            col = SKIN_BASE[None, None, :] * (0.96 + 0.06 * n_s[:, :, None])

            # Warm lush coral cheek blushes + cute rosy button nose!
            blush_r = np.exp(-(((lu - 0.405) / 0.048) ** 2 + ((lv - 0.435) / 0.068) ** 2))
            blush_l = np.exp(-(((lu - 0.595) / 0.048) ** 2 + ((lv - 0.435) / 0.068) ** 2))
            nose_b  = np.exp(-(((lu - 0.500) / 0.018) ** 2 + ((lv - 0.448) / 0.024) ** 2))
            blush = np.clip(0.68 * np.maximum(blush_r, blush_l) + 0.75 * nose_b, 0.0, 1.0)
            col = col * (1.0 - blush[:, :, None]) + SKIN_BLUSH[None, None, :] * blush[:, :, None]

            # RIGHT EYE (lu ≈ 0.434, lv ≈ 0.552) — HUGE SPARKLING GOLDEN-AMBER ALMOND EYE (~1.5x larger!)
            ex, ey = 0.434, 0.552
            dx = (lu - ex) / 0.050
            dy = (lv - ey) / 0.082
            almond = np.clip((1.0 - (dx * dx + (dy * 1.12) ** 2)) * 4.2, 0.0, 1.0)
            col = col * (1.0 - almond[:, :, None]) + np.array([0.98, 0.96, 0.94], dtype=np.float32)[None, None, :] * almond[:, :, None]
            ir2 = ((lu - (ex + 0.005)) / 0.034) ** 2 + ((lv - (ey - 0.005)) / 0.064) ** 2
            iris_m = np.clip((1.0 - ir2) * 5.0, 0.0, 1.0) * almond
            iris_grad = np.clip(0.5 + 0.5 * ((ey - lv) / 0.060), 0.0, 1.0)
            iris_col = (
                np.array([0.45, 0.19, 0.02], dtype=np.float32)[None, None, :] * (1.0 - iris_grad[:, :, None])
                + np.array([0.98, 0.68, 0.10], dtype=np.float32)[None, None, :] * iris_grad[:, :, None]
            )
            col = col * (1.0 - iris_m[:, :, None]) + iris_col * iris_m[:, :, None]
            pup_m = np.clip((1.0 - (((lu - (ex + 0.005)) / 0.018) ** 2 + ((lv - (ey - 0.005)) / 0.035) ** 2)) * 5.0, 0.0, 1.0) * almond
            col = col * (1.0 - pup_m[:, :, None]) + np.array([0.04, 0.02, 0.01], dtype=np.float32)[None, None, :] * pup_m[:, :, None]
            cat1 = np.exp(-(((lu - (ex - 0.009)) / 0.0095) ** 2 + ((lv - (ey + 0.024)) / 0.016) ** 2)) * almond
            cat2 = np.exp(-(((lu - (ex + 0.016)) / 0.0060) ** 2 + ((lv - (ey - 0.022)) / 0.010) ** 2)) * almond
            catch = np.clip(cat1 + 0.80 * cat2, 0.0, 1.0)
            col = col * (1.0 - catch[:, :, None]) + np.array([1.0, 1.0, 1.0], dtype=np.float32)[None, None, :] * catch[:, :, None]
            # Lush bold dark upper eyeliner + thick swept outer lash wing!
            lash_curve = ey + 0.068 * np.sqrt(np.maximum(0.0, 1.0 - np.clip((lu - ex) / 0.056, -1.0, 1.0) ** 2))
            lash_r = np.exp(-(((lv - lash_curve) / 0.017) ** 2)) * (np.abs(lu - ex) < 0.062)
            wing_r = np.exp(-(((lv - (ey + 0.038 + 0.55 * (ex - 0.042 - lu))) / 0.014) ** 2)) * (lu < ex - 0.034) * (lu > ex - 0.074)
            brow_r = np.exp(-(((lv - (ey + 0.115 - 6.0 * (lu - ex) ** 2)) / 0.014) ** 2)) * (np.abs(lu - ex) < 0.048)

            # LEFT EYE (lu ≈ 0.568, lv ≈ 0.540) — BOLD CHEEKY WINKING EYELASH ARC!
            wx, wy = 0.568, 0.538
            wink_curve = wy + 0.020 * np.cos((lu - wx) / 0.050 * math.pi * 0.5)
            wink_l = np.exp(-(((lv - wink_curve) / 0.016) ** 2)) * (np.abs(lu - wx) < 0.052)
            wing_l = np.exp(-(((lv - (wy + 0.006 + 0.52 * (lu - (wx + 0.032)))) / 0.013) ** 2)) * (lu > wx + 0.026) * (lu < wx + 0.068)
            brow_l = np.exp(-(((lv - (wy + 0.105 - 6.0 * (lu - wx) ** 2)) / 0.014) ** 2)) * (np.abs(lu - wx) < 0.046)

            ink = np.clip(np.maximum.reduce([lash_r, wing_r, wink_l, wing_l]), 0.0, 1.0)
            col = col * (1.0 - 0.96 * ink[:, :, None]) + np.array([0.05, 0.02, 0.015], dtype=np.float32)[None, None, :] * (0.96 * ink[:, :, None])
            brows = np.clip(np.maximum(brow_r, brow_l), 0.0, 1.0)
            col = col * (1.0 - 0.78 * brows[:, :, None]) + np.array([0.42, 0.28, 0.18], dtype=np.float32)[None, None, :] * (0.78 * brows[:, :, None])

            # SWEET CHEEKY ROSY CORAL SMILE (lu ≈ 0.500, lv ≈ 0.348)!
            sm_curve = 0.345 + 10.5 * ((lu - 0.500) ** 2)
            smile_m = np.exp(-(((lv - sm_curve) / 0.016) ** 2)) * (np.abs(lu - 0.500) < 0.044)
            col = col * (1.0 - 0.92 * smile_m[:, :, None]) + np.array([0.78, 0.20, 0.18], dtype=np.float32)[None, None, :] * (0.92 * smile_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = 0.48 * (1.0 - almond) + 0.10 * almond
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.55, 0.48, 0.36], dtype=np.float32)[None, None, :] * (0.58 * catch + 0.18 * iris_m)[:, :, None]

        elif rect.role in ("coral_skirt", "coral_corset", "coral_strap"):
            n_big = _smooth_noise_2d(lu, lv, seed=71 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=4)
            weave = 0.5 + 0.25 * np.sin(2.0 * math.pi * lu * 52.0) + 0.25 * np.sin(2.0 * math.pi * lv * 52.0)
            pleat = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 8.0) if rect.role == "coral_skirt" else np.full_like(lu, 0.5)
            h_f = 0.34 * n_big + 0.42 * pleat + 0.24 * weave

            col = CORAL_DARK[None, None, :] * (1.0 - h_f[:, :, None]) + CORAL_MID[None, None, :] * h_f[:, :, None]
            hi = np.clip((h_f - 0.50) / 0.50, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi[:, :, None]) + CORAL_HI[None, None, :] * (0.55 * hi[:, :, None])

            if rect.role == "coral_corset":
                in_lace = (np.abs(lu - 0.50) < 0.080) & (lv > 0.15) & (lv < 0.78)
                placket_bg = np.where(in_lace, np.clip((0.060 - np.abs(lu - 0.50)) / 0.015, 0.0, 1.0), 0.0)
                col = col * (1.0 - 0.62 * placket_bg[:, :, None]) + CORAL_DARK[None, None, :] * (0.62 * placket_bg[:, :, None])
                c1 = np.exp(-(((np.sin(2.0 * math.pi * (lv * 5.0 + (lu - 0.50) * 8.0))) / 0.24) ** 2))
                c2 = np.exp(-(((np.sin(2.0 * math.pi * (lv * 5.0 - (lu - 0.50) * 8.0))) / 0.24) ** 2))
                laces = np.where(in_lace, np.clip(np.maximum(c1, c2), 0.0, 1.0), 0.0)
                col = col * (1.0 - 0.85 * laces[:, :, None]) + CORAL_HI[None, None, :] * (0.85 * laces[:, :, None])
                st_l = (np.exp(-(((lu - 0.408) / 0.009) ** 2)) + np.exp(-(((lu - 0.592) / 0.009) ** 2))) * (0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 24.0))
                col = col * (1.0 - 0.72 * st_l[:, :, None]) + BLOUSE_CREAM[None, None, :] * (0.72 * st_l[:, :, None])
                h_f = h_f + 0.75 * laces

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * h_f, 0.50, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.84
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_f, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("cream_blouse", "cream_petti", "cream_hair"):
            n_b = _smooth_noise_2d(lu, lv, seed=107 + idx * 5, freq_u=10.0, freq_v=10.0, octaves=3)
            freq_p = 36.0 if rect.role == "cream_petti" else (24.0 if rect.role == "cream_hair" else 14.0)
            pleats = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * freq_p + 0.6 * n_b)
            h_c = 0.45 * n_b + 0.55 * pleats
            base_s = GILL_SHADE if rect.role == "cream_hair" else BLOUSE_SHADE
            base_h = GILL_CREAM if rect.role == "cream_hair" else BLOUSE_CREAM
            col = base_s[None, None, :] * (1.0 - h_c[:, :, None]) + base_h[None, None, :] * h_c[:, :, None]
            if rect.role == "cream_blouse" and rect.name == "blouse_chest":
                plack = np.exp(-(((lu - 0.50) / 0.012) ** 2)) * (lv > 0.20) * (lv < 0.85)
                col = col * (1.0 - 0.25 * plack[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * pleats, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.78 if rect.role != "cream_hair" else 0.58
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_c, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("teal_orb", "teal_ribbon"):
            n_o = _smooth_noise_2d(lu, lv, seed=151 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=3)
            col = TEAL_DEEP[None, None, :] * (1.0 - n_o[:, :, None]) + TEAL_HI[None, None, :] * n_o[:, :, None]
            dot_w = np.zeros_like(lu, dtype=np.float32)
            if rect.role == "teal_orb":
                d2 = ((lu - 0.50) / 0.14) ** 2 + ((lv - 0.52) / 0.24) ** 2
                dot_w = np.clip((1.0 - d2) * 3.5, 0.0, 1.0)
                col = col * (1.0 - dot_w[:, :, None]) + DOT_CREAM[None, None, :] * dot_w[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.95
            orm[y0:y1, x0:x1, 1] = 0.22 if rect.role == "teal_orb" else 0.42
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = (TEAL_HI * 0.14 + DOT_CREAM * 0.28 * dot_w[:, :, None]) if rect.role == "teal_orb" else 0.0

        elif rect.role == "spore_trail":
            # Subtle delicate emerald-teal magic filament receding softly behind the 5 bold orbs!
            col = TEAL_DEEP[None, None, :] * 0.55 + TEAL_MID[None, None, :] * 0.45
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = TEAL_MID * 0.22

        elif rect.role in ("skin_blush", "coral_hand", "cream_stocking"):
            n_k = _smooth_noise_2d(lu, lv, seed=191 + idx * 5, freq_u=12.0, freq_v=12.0, octaves=3)
            if rect.role == "coral_hand":
                col = CORAL_HAND[None, None, :] * (0.94 + 0.10 * n_k[:, :, None])
            elif rect.role == "skin_blush":
                # Smooth porcelain arm blushing warmly to rosy coral toward the wrist (lu -> 1.0)!
                wrist_b = np.clip((lu - 0.58) / 0.36, 0.0, 1.0)
                col = SKIN_BASE[None, None, :] * (1.0 - wrist_b[:, :, None]) + CORAL_HAND[None, None, :] * wrist_b[:, :, None]
            else:
                # Plump cream-stockinged legs with soft rosy knee-blush right around lu ≈ 0.38!
                rib = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 32.0)
                knee_b = np.exp(-(((lu - 0.38) / 0.14) ** 2)) * 0.52
                col = BLOUSE_CREAM[None, None, :] * (0.94 + 0.06 * rib[:, :, None])
                col = col * (1.0 - knee_b[:, :, None]) + SKIN_BLUSH[None, None, :] * knee_b[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.52 if rect.role != "cream_stocking" else 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_k, strength=1.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("leather_boot", "leather_cuff"):
            # === STITCHED CHOCOLATE-BROWN LEATHER ANKLE BOOTS WITH LUGGED SOLES ===
            n_l = _smooth_noise_2d(lu, lv, seed=227 + idx * 5, freq_u=14.0, freq_v=14.0, octaves=4)
            col = BOOT_DARK[None, None, :] * (1.0 - n_l[:, :, None]) + BOOT_MID[None, None, :] * n_l[:, :, None]
            hi = np.clip((n_l - 0.48) / 0.52, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi[:, :, None]) + BOOT_HI[None, None, :] * (0.55 * hi[:, :, None])
            # Lighter tan-brown chunky lug sole stripe along lower rim
            if rect.role == "leather_boot":
                sole_m = np.exp(-(((lv - 0.72) / 0.06) ** 2)) * 0.45
                col = col * (1.0 - sole_m[:, :, None]) + np.array([0.62, 0.45, 0.28], dtype=np.float32)[None, None, :] * sole_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * n_l, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.42 if rect.role == "leather_boot" else 0.56
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_l, strength=2.2)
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
    nrm_map.inputs["Strength"].default_value = 0.85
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
    bg_env.inputs["Strength"].default_value = 0.54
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
    _add_area_light(scene, "Key",  ( 1.55, -2.05, 2.25), tgt, 140.0, 1.8, (1.00, 0.98, 0.95))
    _add_area_light(scene, "Fill", (-1.90, -1.65, 1.15), tgt,  76.0, 2.1, (0.98, 0.97, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.85), tgt,  95.0, 1.4, (0.98, 0.97, 1.00))
    _add_area_light(scene, "FaceBounce", (0.0, -1.45, 0.35), (0.0, 0.0, 0.72), 20.0, 1.2, (1.00, 0.96, 0.92))

    views = {
        "matched_3q": ((-0.28, -1.62, 0.52), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -1.68, 0.50), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.22,  1.28, 0.62), (0.0, 0.0, 0.50), 50.0),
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

    # Import original `truffle_dot` from scenery/attic.glb on LEFT (-X)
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

    tgt = (0.0, 0.0, 1.28)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 74.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 42.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.28), (0.0, 0.0, 1.28), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(22, 46, 46))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(222, 108, 88))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(206, 236, 232), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(132, 235, 224), font=font_lbl)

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
        ("COLOR", row0, (24, 134, 132)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(32, 52, 54))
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
    obj, atlas, shells_info = build_truffle_dot_mesh()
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
