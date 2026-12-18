#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Perfumoan (perfumoan, Gallery #267, Runway, `scenery/attic.glb`)

Whimsical theatrical rose-plum-and-chartreuse perfume-atomizer jester diva in a rapturous bliss pose:
crowned by 3 curling spiral plum-and-chartreuse jester tendrils arching behind an expressive tilted
porcelain-rose face with closed lavender eyelids, long sweeping dark lashes, rosy cheek spirals, and
a smug delighted smile; a long striped curved atomizer-tube nose tipped with a plump chartreuse-yellow
squeeze bulb daintily pinched between the spindly fingers (pinky cocked!) of her raised left hand;
layered polka-dotted ruffled rose Elizabethan neck ruffs, wrist cuffs, and waist peplum over a slender
hourglass plum bodice; sassy right arm akimbo with splayed spindly fingers; and a dramatic scalloped
swirling rose-plum gown skirt adorned with chartreuse-olive fleur-de-lis scrolls grounded cleanly on
Z = 0.000.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `perfumoan`:
  - Target budget: ~1,400–1,800 tris (~50–61% reduction from 3,568 raw tris)
  - 1 OPAQUE PBR material (`M_Perfumoan`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed)
  - Exact engine root node name: "perfumoan"
  - Extras: {"model": "perfumoan", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/perfumoan"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/perfumoan.jpg"
SCENERY_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "perfumoan"
DISPLAY_NAME = "Perfumoan"
GALLERY_ID = 267
COLLECTION = "Runway"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Perfumoan"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3568
ORIG_PACKED_TRIS = 3562
ORIG_MAX_M = 0.607
ORIG_DIMS_BLENDER = [0.83303, 0.76229, 1.0]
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
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0074,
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
        rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_mat: Matrix = None,
        smooth: bool = True,
    ):
        c = Vector(center)
        R = Matrix.Identity(3) if rot_mat is None else rot_mat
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
        side_smooth: bool = True, cap_smooth: bool = False,
        cap_scale: float = 0.50, end_cap_scale: float = None,
        super_power: float = 0.90, uv_along_u: bool = True,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]
        if end_cap_scale is None:
            end_cap_scale = cap_scale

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

        def ring_at(pt, ni, bi, rx, ry):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg) + math.pi / n_seg
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx
                py = math.copysign(abs(st) ** super_power, st) * ry
                row.append(pt + ni * px + bi * py)
            return row

        rings = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rx, ry = rxy[i]
            rings.append(ring_at(pts[i], ni, bi, rx, ry))

        t_s, _, _ = frames[0]
        t_e, _, _ = frames[-1]
        start_cap = pts[0] - t_s * (min(rxy[0]) * cap_scale)
        end_cap   = pts[-1] + t_e * (min(rxy[-1]) * end_cap_scale)

        self.add_ring_stack(
            name, role, rings, start_cap, end_cap, rect,
            side_smooth=side_smooth, cap_smooth=cap_smooth, uv_along_u=uv_along_u,
        )


# ---------------------------------------------------------------------------
# Build Perfumoan Geometry (~1,580 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_perfumoan_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.642 -> 0.988): 3 Hero Islands (Expressive Face, Scalloped Scroll Gown, Chartreuse Perfume Bulb)
    r_head  = AtlasRect("head",         "diva_face",    0.012, 0.648, 0.348, 0.986)
    r_skirt = AtlasRect("skirt_gown",   "scroll_gown",  0.366, 0.648, 0.760, 0.986)
    r_bulb  = AtlasRect("perfume_bulb", "atomizer_bulb", 0.778, 0.648, 0.988, 0.986)
    atlas.extend([r_head, r_skirt, r_bulb])

    # Row 2 (v: 0.362 -> 0.628): 6 Medium-Hero Islands (3x2 grid)
    # 0=lower_ruff, 1=upper_ruff, 2=waist_peplum, 3=bodice, 4=nose_stem, 5=neck
    mid_rects = build_grid_rects("mid", "polka_ruff", 6, 3, 2, 0.006, 0.362, 0.994, 0.628, pad=0.0074)
    mid_rects[3].role = "plum_bodice"
    mid_rects[4].role = "striped_nose"
    mid_rects[5].role = "rose_skin"
    atlas.extend(mid_rects)

    # Row 3 (v: 0.168 -> 0.346): 7 Islands (7x1 grid)
    # 0..2=horn_0..2, 3=arm_r, 4=arm_l, 5=cuff_r, 6=cuff_l
    limb_rects = build_grid_rects("limb", "jester_horn", 7, 7, 1, 0.006, 0.168, 0.994, 0.346, pad=0.0074)
    limb_rects[3].role = "plum_sleeve"
    limb_rects[4].role = "plum_sleeve"
    limb_rects[5].role = "polka_ruff"
    limb_rects[6].role = "polka_ruff"
    atlas.extend(limb_rects)

    # Row 4 (v: 0.006 -> 0.152): 8 Islands (8x1 grid)
    # 0=hand_r, 1..3=fin_r0..2, 4=hand_l, 5..7=fin_l0..2
    hand_rects = build_grid_rects("hand", "rose_skin", 8, 8, 1, 0.006, 0.006, 0.994, 0.152, pad=0.0074)
    atlas.extend(hand_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. SCALLOPED SWIRLING ROSE-PLUM GOWN SKIRT, PEPLUM & SLENDER BODICE (Z_min == 0.0!)
    # -----------------------------------------------------------------------
    # Six dramatic scalloped petals flaring wide at bottom hem with crisp upturned corners!
    skirt_st = [
        (0.016, 0.305, 0.275, 0.105, 0.044),  # wide flaring scalloped petal hem!
        (0.092, 0.268, 0.242, 0.068, 0.014),
        (0.175, 0.195, 0.176, 0.034, 0.000),
        (0.268, 0.126, 0.114, 0.014, 0.000),
        (0.360, 0.074, 0.068, 0.004, 0.000),
        (0.418, 0.054, 0.050, 0.000, 0.000),  # cinched wasp waist!
    ]
    n_sk = 18  # 6 dramatic scalloped lobes x 3 verts per lobe!
    sk_rings = []
    for ri, (sz, srx, sry, lobe_a, z_wave) in enumerate(skirt_st):
        row = []
        for s in range(n_sk):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_sk)
            lobe = math.cos(th * 6.0)
            rad_sc = 1.0 + (lobe_a / max(srx, 0.05)) * lobe
            zv = sz + z_wave * (-lobe)
            if ri == 0:
                zv = max(0.0, zv)
            row.append(Vector((math.cos(th) * srx * rad_sc, math.sin(th) * sry * rad_sc, zv)))
        sk_rings.append(row)
    mb.add_ring_stack(
        "skirt_gown", "scroll_gown", sk_rings,
        start_cap=Vector((0.0, 0.0, 0.008)),
        end_cap=Vector((0.0, 0.0, 0.436)),
        rect=r_skirt, side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # Polka-Dotted Ruffled Waist Peplum flaring saucily around hips
    peplum_st = [
        (0.280, 0.168, 0.152, 0.030),
        (0.342, 0.118, 0.108, 0.016),
        (0.398, 0.064, 0.058, 0.004),
    ]
    n_rf = 14
    pep_rings = []
    for pz, prx, pry, wave_a in peplum_st:
        row = []
        for s in range(n_rf):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_rf)
            w = 1.0 + (wave_a / max(prx, 0.04)) * math.cos(th * 7.0)
            zw = 0.014 * math.sin(th * 7.0) if pz < 0.32 else 0.0
            row.append(Vector((math.cos(th) * prx * w, math.sin(th) * pry * w, pz + zw)))
        pep_rings.append(row)
    mb.add_ring_stack(
        "waist_peplum", "polka_ruff", pep_rings,
        start_cap=Vector((0.0, 0.0, 0.302)),
        end_cap=Vector((0.0, 0.0, 0.414)),
        rect=mid_rects[2], side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # Slender Theatrical Hourglass Rose-Plum Bodice
    bod_st = [
        (0.382, 0.058, 0.052),
        (0.452, 0.072, 0.064),
        (0.532, 0.094, 0.078),
        (0.590, 0.082, 0.068),
    ]
    bod_rings = []
    for bz, brx, bry in bod_st:
        row = []
        for s in range(10):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 10)
            row.append(Vector((math.cos(th) * brx, math.sin(th) * bry, bz)))
        bod_rings.append(row)
    mb.add_ring_stack(
        "bodice", "plum_bodice", bod_rings,
        start_cap=Vector((0.0, 0.0, 0.365)),
        end_cap=Vector((0.0, 0.0, 0.606)),
        rect=mid_rects[3], side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. DOUBLE POLKA-DOTTED ELIZABETHAN RUFFLED COLLARS & SLENDER NECK!
    # -----------------------------------------------------------------------
    # Lower Wide Ruffled Shoulder Capelet Collar
    lruff_st = [
        (0.496, 0.188, 0.162, 0.032),
        (0.554, 0.142, 0.126, 0.018),
        (0.604, 0.070, 0.064, 0.005),
    ]
    lr_rings = []
    for lz, lrx, lry, lwa in lruff_st:
        row = []
        for s in range(n_rf):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_rf)
            w = 1.0 + (lwa / max(lrx, 0.04)) * math.cos(th * 7.0)
            zw = 0.016 * math.sin(th * 7.0) if lz < 0.53 else 0.0
            row.append(Vector((math.cos(th) * lrx * w, math.sin(th) * lry * w, lz + zw)))
        lr_rings.append(row)
    mb.add_ring_stack(
        "lower_ruff", "polka_ruff", lr_rings,
        start_cap=Vector((0.0, 0.0, 0.520)),
        end_cap=Vector((0.0, 0.0, 0.618)),
        rect=mid_rects[0], side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # Slender Theatrical Neck
    mb.add_loft_tube(
        "neck", "rose_skin",
        [Vector((0.0, 0.0, 0.568)), Vector((0.0, -0.004, 0.638)), Vector((0.0, -0.008, 0.704))],
        [(0.042, 0.040), (0.034, 0.034), (0.040, 0.038)], n_seg=8,
        rect=mid_rects[5], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.45,
    )

    # Upper Fluted Elizabethan Neck Ruff hugging right beneath her chin!
    uruff_st = [
        (0.616, 0.074, 0.068, 0.008),
        (0.654, 0.140, 0.130, 0.028),
        (0.688, 0.120, 0.112, 0.022),
    ]
    ur_rings = []
    for uz, urx, ury, uwa in uruff_st:
        row = []
        for s in range(n_rf):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_rf)
            w = 1.0 + (uwa / max(urx, 0.04)) * math.cos(th * 7.0)
            zw = 0.016 * math.sin(th * 7.0) if uz > 0.64 else 0.0
            chin_dip = -0.016 * max(0.0, -math.sin(th)) if uz > 0.64 else 0.0
            row.append(Vector((math.cos(th) * urx * w, -0.006 + math.sin(th) * ury * w, uz + zw + chin_dip)))
        ur_rings.append(row)
    mb.add_ring_stack(
        "upper_ruff", "polka_ruff", ur_rings,
        start_cap=Vector((0.0, -0.006, 0.602)),
        end_cap=Vector((0.0, -0.006, 0.672)),
        rect=mid_rects[1], side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 3. EXPRESSIVE TILTED HEAD, LONG STRIPED NOSE, CHARTREUSE BULB & 3 SPIRAL HORNS!
    # -----------------------------------------------------------------------
    head_c = Vector((-0.012, -0.008, 0.785))
    # Tilt chin playfully UP (-18 deg X) and turn 36 deg toward raised left hand (+X, -Y)!
    R_head = Euler((math.radians(-18.0), math.radians(6.0), math.radians(36.0)), "XYZ").to_matrix()

    def h_xf(p_loc: Vector) -> Vector:
        return head_c + (R_head @ p_loc)

    # Bold expressive stylized storybook head (~1.2x fuller for stronger facial readability!)
    mb.add_sphere(
        "head", "diva_face", head_c, 0.124, segs=12, rings=6,
        rect=r_head, scale_xyz=(0.98, 1.05, 1.12), rot_mat=R_head, smooth=False,
    )

    # Long Curved Striped Perfume-Atomizer Nose growing straight out of face center!
    nose_local = [
        Vector((0.0, -0.082, -0.006)),
        Vector((0.0, -0.158,  0.002)),
        Vector((0.0, -0.232,  0.018)),
        Vector((0.0, -0.298,  0.042)),
        Vector((0.0, -0.352,  0.068)),
    ]
    nose_pts = [h_xf(p) for p in nose_local]
    mb.add_loft_tube(
        "nose_stem", "striped_nose", nose_pts,
        [0.032, 0.024, 0.018, 0.015, 0.018], n_seg=8,
        rect=mid_rects[4], up_hint=tuple(R_head @ Vector((0.0, 0.0, 1.0))),
        side_smooth=False, cap_scale=0.45, super_power=0.92,
    )

    # Plump Chartreuse-Yellow-Green Perfume Atomizer Squeeze Bulb on nose tip!
    bulb_c = h_xf(Vector((0.0, -0.394, 0.086)))
    mb.add_sphere(
        "perfume_bulb", "atomizer_bulb", bulb_c, 0.060, segs=10, rings=5,
        rect=r_bulb, scale_xyz=(0.94, 1.18, 0.96), rot_mat=R_head, smooth=False,
    )

    # THREE ICONIC SPIRAL CURLING JESTER HORNS / TENDRILS (Zero self-intersections!)
    horn0_loc = [
        Vector((-0.028,  0.018, 0.092)),
        Vector((-0.058,  0.062, 0.184)),
        Vector((-0.076,  0.140, 0.242)),
        Vector((-0.080,  0.220, 0.234)),
        Vector((-0.074,  0.264, 0.178)),
        Vector((-0.064,  0.244, 0.130)),
        Vector((-0.058,  0.200, 0.142)),
    ]
    horn1_loc = [
        Vector((-0.074,  0.055,  0.036)),
        Vector((-0.128,  0.122,  0.068)),
        Vector((-0.172,  0.200,  0.052)),
        Vector((-0.186,  0.256, -0.010)),
        Vector((-0.172,  0.258, -0.076)),
        Vector((-0.146,  0.214, -0.098)),
        Vector((-0.130,  0.174, -0.068)),
    ]
    horn2_loc = [
        Vector(( 0.036, -0.005, 0.098)),
        Vector(( 0.066,  0.032, 0.176)),
        Vector(( 0.092,  0.088, 0.216)),
        Vector(( 0.108,  0.145, 0.202)),
        Vector(( 0.105,  0.174, 0.152)),
        Vector(( 0.086,  0.156, 0.118)),
        Vector(( 0.072,  0.124, 0.130)),
    ]
    horn_rads_big = [0.048, 0.043, 0.036, 0.028, 0.020, 0.013, 0.008]
    horn_rads_sml = [0.034, 0.030, 0.025, 0.019, 0.014, 0.010, 0.006]
    for hi, (hloc, hrads) in enumerate((
        (horn0_loc, horn_rads_big),
        (horn1_loc, horn_rads_big),
        (horn2_loc, horn_rads_sml),
    )):
        hpts = [h_xf(p) for p in hloc]
        mb.add_loft_tube(
            f"horn_{hi}", "jester_horn", hpts, hrads, n_seg=6,
            rect=limb_rects[hi], up_hint=(1.0, 0.0, 0.0),
            side_smooth=False, cap_scale=0.40, end_cap_scale=1.1, super_power=0.84,
        )

    # -----------------------------------------------------------------------
    # 4. SASSY AKIMBO RIGHT ARM (-X) & RAISED ATOMIZER-PINCHING LEFT ARM (+X)!
    # -----------------------------------------------------------------------
    arm_r_pts = [
        Vector((-0.072, -0.005, 0.550)),
        Vector((-0.198, -0.012, 0.515)),
        Vector((-0.292, -0.020, 0.478)),  # crisp angular elbow
        Vector((-0.242, -0.042, 0.368)),  # wrist curving back toward hip!
    ]
    mb.add_loft_tube(
        "arm_r", "plum_sleeve", arm_r_pts, [0.034, 0.028, 0.025, 0.023], n_seg=6,
        rect=limb_rects[3], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.45,
    )
    # Ruffled Polka-Dot Wrist Cuff (Right, uv_along_u=False so polka-dots wrap properly!)
    mb.add_loft_tube(
        "cuff_r", "polka_ruff",
        [Vector((-0.258, -0.034, 0.405)), Vector((-0.246, -0.040, 0.378)), Vector((-0.232, -0.046, 0.348))],
        [0.028, 0.068, 0.052], n_seg=10, rect=limb_rects[5], up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.35, super_power=0.76, uv_along_u=False,
    )
    # Right Hand & 3 Sassy Splayed Spindly Fingers!
    hand_r_c = Vector((-0.242, -0.048, 0.335))
    mb.add_loft_tube(
        "hand_r", "rose_skin",
        [Vector((-0.236, -0.044, 0.368)), hand_r_c, Vector((-0.288, -0.058, 0.312))],
        [0.025, 0.025, 0.020], n_seg=6, rect=hand_rects[0], up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.42,
    )
    r_fingers = [
        [Vector((-0.274, -0.055, 0.324)), Vector((-0.332, -0.068, 0.348)), Vector((-0.382, -0.074, 0.366))],
        [Vector((-0.280, -0.058, 0.312)), Vector((-0.345, -0.070, 0.316)), Vector((-0.398, -0.075, 0.300))],
        [Vector((-0.276, -0.055, 0.302)), Vector((-0.332, -0.065, 0.280)), Vector((-0.378, -0.070, 0.252))],
    ]
    for fi, fpts in enumerate(r_fingers):
        mb.add_loft_tube(
            f"fin_r{fi}", "rose_skin", fpts, [0.013, 0.009, 0.004], n_seg=4,
            rect=hand_rects[1 + fi], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.35, end_cap_scale=1.2,
        )

    # Left Arm (+X): sweeps gracefully out & UP so her hand pinches `perfume_bulb`!
    wrist_l = bulb_c + Vector((0.068, 0.018, -0.112))
    elbow_l = Vector((0.258, -0.118, 0.568))
    arm_l_pts = [
        Vector((0.072, -0.005, 0.550)),
        Vector((0.178, -0.068, 0.554)),
        elbow_l,
        wrist_l,
    ]
    mb.add_loft_tube(
        "arm_l", "plum_sleeve", arm_l_pts, [0.034, 0.028, 0.025, 0.023], n_seg=6,
        rect=limb_rects[4], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.45,
    )
    # Ruffled Polka-Dot Wrist Cuff (Left, uv_along_u=False!)
    w_dir = (wrist_l - elbow_l).normalized()
    mb.add_loft_tube(
        "cuff_l", "polka_ruff",
        [wrist_l - w_dir * 0.054, wrist_l - w_dir * 0.024, wrist_l + w_dir * 0.008],
        [0.068, 0.054, 0.028], n_seg=10, rect=limb_rects[6], up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.35, super_power=0.76, uv_along_u=False,
    )
    # Left Hand pinching the chartreuse atomizer bulb (with jaunty cocked pinky!)
    palm_l = bulb_c + Vector((0.064, 0.006, -0.028))
    mb.add_loft_tube(
        "hand_l", "rose_skin",
        [wrist_l - w_dir * 0.018, palm_l, bulb_c + Vector((0.038, -0.004, -0.018))],
        [0.025, 0.025, 0.020], n_seg=6, rect=hand_rects[4], up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.42,
    )
    l_fingers = [
        [palm_l + Vector((-0.008, -0.004, -0.006)), bulb_c + Vector((0.028, -0.008, -0.038)), bulb_c + Vector((0.002, -0.010, -0.036))],
        [palm_l + Vector((-0.006, -0.002,  0.012)), bulb_c + Vector((0.048, -0.006,  0.046)), bulb_c + Vector((0.010, -0.008,  0.044))],
        [palm_l + Vector(( 0.006,  0.002,  0.008)), palm_l + Vector((0.058,  0.008,  0.048)), palm_l + Vector((0.080,  0.012,  0.104))],
    ]
    for fi, fpts in enumerate(l_fingers):
        mb.add_loft_tube(
            f"fin_l{fi}", "rose_skin", fpts, [0.014, 0.010, 0.005], n_seg=4,
            rect=hand_rects[5 + fi], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.35, end_cap_scale=1.2,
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
# Procedural 4 x 1024x1024 Painterly Rose-Plum, Polka-Dot Ruff & Chartreuse PBR Painter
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

    # Exact perfumoan.jpg Painterly Storybook Palette (Muted Antique Dusty-Rose, Deep Plum & Earthy Chartreuse!)
    PLUM_DEEP    = np.array([0.205, 0.062, 0.112], dtype=np.float32)
    PLUM_MID     = np.array([0.415, 0.145, 0.228], dtype=np.float32)
    ROSE_MID     = np.array([0.585, 0.285, 0.345], dtype=np.float32)
    ROSE_LIGHT   = np.array([0.755, 0.515, 0.515], dtype=np.float32)
    PEACH_SKIN   = np.array([0.785, 0.545, 0.515], dtype=np.float32)
    BLUSH_ROSE   = np.array([0.625, 0.215, 0.295], dtype=np.float32)
    LILAC_LID    = np.array([0.485, 0.235, 0.425], dtype=np.float32)
    LIP_WINE     = np.array([0.395, 0.052, 0.135], dtype=np.float32)
    INK_DARK     = np.array([0.065, 0.022, 0.042], dtype=np.float32)

    OLIVE_DARK   = np.array([0.365, 0.395, 0.088], dtype=np.float32)
    CHARTREUSE   = np.array([0.645, 0.685, 0.155], dtype=np.float32)
    CHARTREUSE_HI= np.array([0.845, 0.875, 0.285], dtype=np.float32)

    alb = np.full((H, W, 3), ROSE_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.74
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "diva_face":
            # === BLISSFUL CLOSED-EYED PERFUMOAN FACE (lu = 0.50 dead-center -Y!) ===
            n_p = _smooth_noise_2d(lu, lv, seed=13, freq_u=10.0, freq_v=10.0, octaves=4)
            front_m = np.clip(1.0 - (np.abs(lu - 0.50) / 0.28) ** 2, 0.0, 1.0)
            col = PLUM_MID[None, None, :] * (1.0 - front_m[:, :, None]) + PEACH_SKIN[None, None, :] * front_m[:, :, None]
            col = col * (0.88 + 0.18 * n_p[:, :, None])

            # Bold Rosy Painted SPIRAL CHEEK SWIRLS on left & right cheeks!
            for cx_s in (0.372, 0.628):
                du_c = (lu - cx_s) / 0.062
                dv_c = (lv - 0.425) / 0.098
                r_c = np.sqrt(du_c * du_c + dv_c * dv_c)
                ang_c = np.arctan2(dv_c, du_c)
                spiral = np.exp(-(((np.sin(r_c * 6.8 - ang_c * 1.0)) / 0.34) ** 2)) * np.clip(1.0 - r_c / 1.18, 0.0, 1.0)
                cheek_glow = np.exp(-(r_c * r_c) * 1.2) * 0.48
                m_ch = np.clip(0.86 * spiral + cheek_glow, 0.0, 1.0)
                col = col * (1.0 - m_ch[:, :, None]) + BLUSH_ROSE[None, None, :] * m_ch[:, :, None]

            # LARGE CLOSED LAVENDER-PURPLE HEAVY EYELIDS + THICK SWEEPING BLACK LASHES + ARCHED BROWS!
            for side_s, ex in ((-1.0, 0.408), (1.0, 0.592)):
                ey = 0.598
                du_e = (lu - ex) / 0.072
                dv_e = (lv - ey) / 0.105
                lid_m = np.clip((1.0 - (du_e * du_e + dv_e * dv_e)) * 3.8, 0.0, 1.0)
                lid_col = LILAC_LID[None, None, :] * (0.82 + 0.28 * np.clip((lv - ey) / 0.09, 0.0, 1.0)[:, :, None])
                col = col * (1.0 - 0.94 * lid_m[:, :, None]) + lid_col * (0.94 * lid_m[:, :, None])

                lash_y = ey - 0.040 * np.cos(np.clip(du_e, -1.0, 1.0) * math.pi * 0.5)
                lash_line = np.exp(-(((lv - lash_y) / 0.018) ** 2)) * (np.abs(du_e) < 1.12)
                outer_x = ex + side_s * 0.066
                wing_m = np.exp(-(((lv - (ey + 0.012 + 0.48 * side_s * (lu - outer_x))) / 0.015) ** 2)) * (
                    (side_s * (lu - outer_x) > -0.012) & (side_s * (lu - outer_x) < 0.044)
                )
                brow_y = ey + 0.112 + 0.025 * np.cos(np.clip(du_e, -1.0, 1.0) * math.pi * 0.5)
                brow_m = np.exp(-(((lv - brow_y) / 0.016) ** 2)) * (np.abs(du_e) < 1.08)

                ink = np.clip(np.maximum.reduce([lash_line, wing_m, 0.90 * brow_m]), 0.0, 1.0)
                col = col * (1.0 - 0.96 * ink[:, :, None]) + INK_DARK[None, None, :] * (0.96 * ink[:, :, None])

            # SMUG BLISSFUL PLUM-WINE SMILE (lu ≈ 0.50, lv ≈ 0.34)!
            sm_y = 0.338 + 11.5 * ((lu - 0.500) ** 2)
            lip_m = np.exp(-(((lv - sm_y) / 0.023) ** 2)) * (np.abs(lu - 0.500) < 0.075)
            lip_line = np.exp(-(((lv - sm_y) / 0.009) ** 2)) * (np.abs(lu - 0.500) < 0.080)
            col = col * (1.0 - 0.92 * lip_m[:, :, None]) + LIP_WINE[None, None, :] * (0.92 * lip_m[:, :, None])
            col = col * (1.0 - 0.72 * lip_line[:, :, None]) + INK_DARK[None, None, :] * (0.72 * lip_line[:, :, None])

            fore_d = np.exp(-(((lu - 0.50) / 0.024) ** 2 + ((lv - 0.80) / 0.045) ** 2))
            col = col * (1.0 - 0.78 * fore_d[:, :, None]) + CHARTREUSE[None, None, :] * (0.78 * fore_d[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.70
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.28 * n_p, strength=1.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "scroll_gown":
            # === PAINTERLY ROSE-PLUM SCALLOPED SKIRT WITH BOLD CHARTREUSE FLEUR-DE-LIS SCROLLS! ===
            n_g = _smooth_noise_2d(lu, lv, seed=41, freq_u=12.0, freq_v=10.0, octaves=4)
            fold = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 6.0)
            t_f = np.clip(0.32 * n_g + 0.68 * fold, 0.0, 1.0)
            col = PLUM_DEEP[None, None, :] * (1.0 - t_f[:, :, None]) + ROSE_MID[None, None, :] * t_f[:, :, None]
            hi = np.clip((t_f - 0.52) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.45 * hi[:, :, None]) + ROSE_LIGHT[None, None, :] * (0.45 * hi[:, :, None])

            # Crisp open-curling olive-chartreuse Fleur-de-Lis / Baroque Scroll on each petal!
            u_rep = (lu * 6.0) % 1.0 - 0.50
            # Central sinuous S-curve stem rising from hem (lv 0.12 -> 0.58)
            stem_x = 0.055 * np.sin((lv - 0.12) * 11.0)
            stem = np.exp(-(((u_rep - stem_x) / 0.052) ** 2)) * (lv > 0.10) * (lv < 0.56)
            # Open top spiral hook curling to the right at lv ≈ 0.56
            du_t = (u_rep - 0.045) / 0.105
            dv_t = (lv - 0.555) / 0.080
            rt = np.hypot(du_t, dv_t)
            at = np.arctan2(dv_t, du_t)
            top_hook = np.exp(-(((rt - 0.72) / 0.28) ** 2)) * (at > -0.6) * (at < 2.6)
            # Open curling left & right fleur-de-lis volutes branching from stem at lv ≈ 0.26..0.38!
            du_l = (u_rep + 0.155) / 0.135
            dv_l = (lv - 0.305) / 0.105
            rl = np.hypot(du_l, dv_l)
            al = np.arctan2(dv_l, du_l)
            vol_l = np.exp(-(((rl - 0.72) / 0.30) ** 2)) * (al > -1.8) * (al < 1.3)
            du_r = (u_rep - 0.155) / 0.135
            dv_r = (lv - 0.305) / 0.105
            rr = np.hypot(du_r, dv_r)
            ar = np.arctan2(dv_r, du_r)
            vol_r = np.exp(-(((rr - 0.72) / 0.30) ** 2)) * ((ar > 1.8) | (ar < -1.3))
            scroll_m = np.clip(np.maximum.reduce([stem, top_hook, vol_l, vol_r]), 0.0, 1.0)

            sc_col = OLIVE_DARK[None, None, :] * (1.0 - n_g[:, :, None]) + CHARTREUSE[None, None, :] * n_g[:, :, None]
            col = col * (1.0 - 0.88 * scroll_m[:, :, None]) + sc_col * (0.88 * scroll_m[:, :, None])

            h_tot = 0.35 * n_g + 0.45 * fold + 0.32 * scroll_m
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.60 + 0.40 * fold, 0.46, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.80 - 0.14 * scroll_m
            orm[y0:y1, x0:x1, 2] = 0.04 * scroll_m
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "polka_ruff":
            # === POLKA-DOTTED RUFFLED ANTIQUE DUSTY-ROSE COLLARS, PEPLUM & WRIST CUFFS! ===
            n_r = _smooth_noise_2d(lu, lv, seed=71 + idx * 7, freq_u=12.0, freq_v=10.0, octaves=3)
            pleat = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 7.0)
            col = ROSE_MID[None, None, :] * (1.0 - (0.35 * n_r + 0.65 * pleat)[:, :, None]) + ROSE_LIGHT[None, None, :] * (0.35 * n_r + 0.65 * pleat)[:, :, None]

            u_dot = (lu * 7.0) % 1.0 - 0.50
            v_dot1 = (lv - 0.36) / 0.15
            v_dot2 = (lv - 0.66) / 0.13
            d1 = np.clip((1.0 - ((u_dot / 0.22) ** 2 + v_dot1 ** 2)) * 3.5, 0.0, 1.0)
            u_dot2 = ((lu * 7.0 + 0.5) % 1.0) - 0.50
            d2 = np.clip((1.0 - ((u_dot2 / 0.18) ** 2 + v_dot2 ** 2)) * 3.5, 0.0, 1.0)
            dots = np.maximum(d1, d2)
            col = col * (1.0 - 0.88 * dots[:, :, None]) + PLUM_DEEP[None, None, :] * (0.88 * dots[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.65 + 0.35 * pleat, 0.48, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.80
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * n_r + 0.55 * pleat, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "atomizer_bulb":
            # === PAINTERLY MOTTLED CHARTREUSE-YELLOW PERFUME ATOMIZER SQUEEZE BULB (OPAQUE PBR!) ===
            n_b = _smooth_noise_2d(lu, lv, seed=103, freq_u=10.0, freq_v=10.0, octaves=4)
            n_f = _smooth_noise_2d(lu, lv, seed=157, freq_u=24.0, freq_v=24.0, octaves=3)
            t_b = np.clip(0.65 * n_b + 0.35 * n_f, 0.0, 1.0)
            col = OLIVE_DARK[None, None, :] * (1.0 - t_b[:, :, None]) + CHARTREUSE[None, None, :] * t_b[:, :, None]
            hi = np.clip((t_b - 0.42) / 0.58, 0.0, 1.0)
            col = col * (1.0 - 0.68 * hi[:, :, None]) + CHARTREUSE_HI[None, None, :] * (0.68 * hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * n_b, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.30 + 0.16 * (1.0 - n_f)  # glossy squeeze-bulb sheen!
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(0.50 * n_b + 0.35 * n_f, strength=2.4)
            emi[y0:y1, x0:x1] = CHARTREUSE * 0.18

        elif rect.role == "striped_nose":
            # === STRIPED ROSE-AND-CREAM CURVED ATOMIZER NOSE! ===
            n_n = _smooth_noise_2d(lu, lv, seed=137, freq_u=10.0, freq_v=10.0, octaves=3)
            stripe = (0.5 + 0.5 * np.cos(2.0 * math.pi * lu * 7.5)) > 0.48
            st_f = stripe.astype(np.float32)
            col = ROSE_MID[None, None, :] * (1.0 - st_f[:, :, None]) + ROSE_LIGHT[None, None, :] * st_f[:, :, None]
            # Warm chartreuse tint right where nose meets the perfume bulb (lu -> 1.0)!
            tip_t = np.clip((lu - 0.80) / 0.20, 0.0, 1.0)
            col = col * (1.0 - 0.72 * tip_t[:, :, None]) + CHARTREUSE[None, None, :] * (0.72 * tip_t[:, :, None])
            col = col * (0.90 + 0.15 * n_n[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.62
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_n + 0.25 * st_f, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "jester_horn":
            # === CURLING PLUM-BURGUNDY JESTER TENDRILS WITH CHARTREUSE INNER SPIRALS! ===
            n_h = _smooth_noise_2d(lu, lv, seed=163 + idx * 9, freq_u=10.0, freq_v=10.0, octaves=4)
            col = PLUM_DEEP[None, None, :] * (1.0 - n_h[:, :, None]) + PLUM_MID[None, None, :] * n_h[:, :, None]
            # Chartreuse-olive painterly highlight along inner spiral side & curling tip!
            inner_glow = np.exp(-(((lv - 0.50) / 0.24) ** 2)) * np.clip((lu - 0.25) / 0.75, 0.0, 1.0)
            col = col * (1.0 - 0.82 * inner_glow[:, :, None]) + CHARTREUSE[None, None, :] * (0.82 * inner_glow[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * n_h, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.72
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_h, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("plum_bodice", "plum_sleeve"):
            n_b = _smooth_noise_2d(lu, lv, seed=199 + idx * 7, freq_u=12.0, freq_v=12.0, octaves=4)
            stripe = 0.5 + 0.5 * np.cos(2.0 * math.pi * (lu if rect.role == "plum_bodice" else lv) * 6.0)
            t_b = 0.45 * n_b + 0.55 * stripe
            col = PLUM_DEEP[None, None, :] * (1.0 - t_b[:, :, None]) + ROSE_MID[None, None, :] * t_b[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * stripe, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.76
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * n_b + 0.35 * stripe, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "rose_skin":
            n_s = _smooth_noise_2d(lu, lv, seed=229 + idx * 5, freq_u=12.0, freq_v=12.0, octaves=3)
            col = ROSE_MID[None, None, :] * (0.35 * (1.0 - n_s[:, :, None])) + PEACH_SKIN[None, None, :] * (0.65 + 0.35 * n_s[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.68
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.28 * n_s, strength=1.6)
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
    bg_env.inputs["Color"].default_value = (0.50, 0.50, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.58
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
    _add_area_light(scene, "Key",   ( 1.50, -2.00, 2.20), tgt, 148.0, 1.8, (1.00, 0.98, 0.95))
    _add_area_light(scene, "Fill",  (-1.85, -1.65, 1.15), tgt,  82.0, 2.1, (0.98, 0.96, 1.00))
    _add_area_light(scene, "Rim",   ( 0.25,  2.25, 1.85), tgt, 102.0, 1.5, (0.98, 0.97, 1.00))
    _add_area_light(scene, "Face",  (-0.30, -1.55, 0.72), (0.0, 0.0, 0.75), 24.0, 1.2, (1.00, 0.96, 0.94))

    # Matched 3/4 slightly from (-X, -Y) to match perfumoan.jpg (head turned right pinching atomizer bulb)!
    views = {
        "matched_3q": ((-0.52, -1.65, 0.52), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -1.72, 0.50), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.22,  1.28, 0.58), (0.0, 0.0, 0.50), 50.0),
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

    # Import original `perfumoan` from scenery/attic.glb on LEFT (-X)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(SCENERY_GLB))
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
        orig_obj.location = (-0.40 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.40, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.25)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 76.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 44.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.26), (0.0, 0.0, 1.25), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(64, 22, 42))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(196, 206, 56))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(244, 212, 224), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(220, 235, 110), font=font_lbl)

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
        ("COLOR", row0, (142, 46, 86)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(66, 28, 46))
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
    obj, atlas, shells_info = build_perfumoan_mesh()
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
