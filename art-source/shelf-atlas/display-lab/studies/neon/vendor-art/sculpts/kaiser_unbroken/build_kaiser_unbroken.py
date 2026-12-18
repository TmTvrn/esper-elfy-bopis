#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Kaiser Unbroken (kaiser_unbroken, Gallery #479, Flick, `scenery/loop.glb`)

Imposing crimson-armored kaiju-knight champion standing in a proud arms-crossed power stance:
crowned by a fierce visored beetle-knight helmet with a sweeping upward crimson rhino horn,
a fiery glowing golden-amber visor slit, a crenellated gunmetal-steel jawplate, and a dramatic
fan of 7 swept-back obsidian scythe-like mane blades; massive angular battle-scarred crimson
pauldrons and crossed segmented armored gauntlets bristling with burnished brass-gold claws and
elbow spurs; a heavy champion's antique-gold belt with an embossed crowned-helm & laurel-wreath
buckle and flared gold hip tassets; muscular crimson-plated legs with pointed knee cops grounded
squarely on Z = 0.0 in wide stomping 3-clawed armored boots; and a thick curling segmented crimson
tail ridged with dark obsidian dorsal spikes.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `kaiser_unbroken`:
  - Target budget: ~1,550–1,950 tris (~51–61% reduction from 3,974 raw tris)
  - 1 OPAQUE PBR material (`M_KaiserUnbroken`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed)
  - Exact engine root node name: "kaiser_unbroken"
  - Extras: {"model": "kaiser_unbroken", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/kaiser_unbroken"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/kaiser_unbroken.jpg"
SCENERY_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "kaiser_unbroken"
DISPLAY_NAME = "Kaiser Unbroken"
GALLERY_ID = 479
COLLECTION = "Flick"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_KaiserUnbroken"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 3974
ORIG_PACKED_TRIS = 3974
ORIG_MAX_M = 0.484
ORIG_DIMS_BLENDER = [0.74813, 0.65407, 1.0]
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

    def add_loft_tube(
        self, name: str, role: str, points: list, radii: list,
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = True, cap_smooth: bool = False,
        cap_scale: float = 0.55, end_cap_scale: float = None,
        super_power: float = 0.86, flat_bottom_z: float = None,
        uv_along_u: bool = True, phase_offset: float = None,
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

        poff = (math.pi / n_seg) if phase_offset is None else phase_offset

        def ring_at(pt, ni, bi, rx, ry):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg) + poff
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx
                py = math.copysign(abs(st) ** super_power, st) * ry
                v = pt + ni * px + bi * py
                if flat_bottom_z is not None and v.z < flat_bottom_z:
                    v = Vector((v.x, v.y, flat_bottom_z))
                row.append(v)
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
        if flat_bottom_z is not None:
            start_cap = Vector((start_cap.x, start_cap.y, max(flat_bottom_z + 0.008, start_cap.z)))
            end_cap   = Vector((end_cap.x, end_cap.y, max(flat_bottom_z + 0.008, end_cap.z)))

        self.add_ring_stack(
            name, role, rings, start_cap, end_cap, rect,
            side_smooth=side_smooth, cap_smooth=cap_smooth, uv_along_u=uv_along_u,
        )


# ---------------------------------------------------------------------------
# Build Kaiser Unbroken Geometry (~1,800 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_kaiser_unbroken_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.688 -> 0.988): Hero pieces (Torso, Visored Helm, Crowned Championship Buckle, Segmented Tail)
    r_torso  = AtlasRect("torso",       "crimson_armor",  0.012, 0.692, 0.295, 0.986)
    r_helm   = AtlasRect("helm_head",   "helm_visor",     0.313, 0.692, 0.562, 0.986)
    r_buckle = AtlasRect("belt_buckle", "gold_buckle",    0.580, 0.692, 0.774, 0.986)
    r_tail   = AtlasRect("tail",        "crimson_tail",   0.792, 0.692, 0.988, 0.986)
    atlas.extend([r_torso, r_helm, r_buckle, r_tail])

    # Row 2 (v: 0.422 -> 0.674): 8 Major Armor Shells (4x2 grid)
    # 0=pauldron_r, 1=pauldron_l, 2=forearm_r, 3=forearm_l, 4=thigh_r, 5=thigh_l, 6=shin_r, 7=shin_l
    major_rects = build_grid_rects("major", "crimson_armor", 8, 4, 2, 0.006, 0.422, 0.994, 0.674, pad=0.0074)
    major_rects[0].role = "crimson_pauldron"
    major_rects[1].role = "crimson_pauldron"
    major_rects[2].role = "crimson_gauntlet"
    major_rects[3].role = "crimson_gauntlet"
    atlas.extend(major_rects)

    # Row 3 (v: 0.210 -> 0.406): 12 Medium Armor / Steel / Gold Shells (6x2 grid)
    # 0=arm_upper_r, 1=arm_upper_l, 2=foot_r, 3=foot_l, 4=knee_r, 5=knee_l,
    # 6=belt_band, 7=tasset_r, 8=tasset_l, 9=helm_jaw, 10=helm_horn, 11=neck_collar
    med_rects = build_grid_rects("med", "crimson_armor", 12, 6, 2, 0.006, 0.210, 0.994, 0.406, pad=0.0074)
    med_rects[4].role  = "crimson_pauldron"
    med_rects[5].role  = "crimson_pauldron"
    med_rects[6].role  = "gold_belt"
    med_rects[7].role  = "gold_plate"
    med_rects[8].role  = "gold_plate"
    med_rects[9].role  = "steel_jaw"
    med_rects[10].role = "crimson_horn"
    med_rects[11].role = "dark_underarmor"
    atlas.extend(med_rects)

    # Row 4 (v: 0.006 -> 0.194): 21 Spines & Gold Claws (11x2 grid = 22 slots, using 21)
    # 0..6 = mane_0..6 (7 obsidian blades)
    # 7..10 = tail_spike_0..3 (4 obsidian tail spikes)
    # 11..12 = claw_hand_0..1 (2 gold hand claws)
    # 13..14 = spur_l, spur_r (2 gold elbow spurs)
    # 15..20 = toe_r0..2, toe_l0..2 (6 gold foot claws)
    spike_rects = build_grid_rects("spike", "obsidian_blade", 21, 11, 2, 0.006, 0.006, 0.994, 0.194, pad=0.0072)
    for k in range(11, 21):
        spike_rects[k].role = "gold_claw"
    atlas.extend(spike_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. MASSIVE BARREL-CHESTED CRIMSON TORSO & PELVIS (facing -Y!)
    # -----------------------------------------------------------------------
    torso_st = [
        (0.320, 0.122, 0.114,  0.012),  # heavy armored pelvis / groin base
        (0.425, 0.146, 0.128,  0.008),  # hip / belt foundation
        (0.515, 0.138, 0.122,  0.004),  # thick waist
        (0.625, 0.200, 0.158, -0.006),  # broad heroic armored barrel chest
        (0.740, 0.184, 0.146,  0.004),  # upper shoulder yoke / trapezius
    ]
    t_rings = []
    n_tseg = 10
    for tz, trx, try_, ty_off in torso_st:
        row = []
        for s in range(n_tseg):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_tseg)
            ct, st = math.cos(th), math.sin(th)
            px = math.copysign(abs(ct) ** 0.90, ct) * trx
            py = math.copysign(abs(st) ** 0.90, st) * try_ + ty_off
            z_mod = -0.028 * max(0.0, -st) if tz < 0.35 else 0.0
            row.append(Vector((px, py, tz + z_mod)))
        t_rings.append(row)
    mb.add_ring_stack(
        "torso", "crimson_armor", t_rings,
        start_cap=Vector((0.0, 0.012, 0.285)),
        end_cap=Vector((0.0, 0.008, 0.782)),
        rect=r_torso, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # -----------------------------------------------------------------------
    # 2. ARMORED GORGET NECK, FIERCE VISORED HELM, STEEL JAWPLATE & RHINO HORN!
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "neck_collar", "dark_underarmor",
        [Vector((0.0, 0.010, 0.712)), Vector((0.0, -0.020, 0.798))],
        [(0.104, 0.096), (0.084, 0.084)], n_seg=8,
        rect=med_rects[11], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.45,
    )

    # Visored Beetle-Knight Helm (clear glowing golden visor band above steel jaw!)
    helm_st = [
        (0.768, 0.094, 0.102, -0.022),  # flared kabuto cheek/neck flange
        (0.806, 0.092, 0.114, -0.036),  # lower visor rim
        (0.848, 0.096, 0.122, -0.042),  # sharp overhanging crimson brow prow!
        (0.886, 0.080, 0.100, -0.018),  # sloped armored crown
        (0.916, 0.048, 0.062,  0.004),  # top crest
    ]
    h_rings = []
    n_hseg = 10
    for hz, hrx, hry, hy_off in helm_st:
        row = []
        for s in range(n_hseg):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / n_hseg)
            ct, st = math.cos(th), math.sin(th)
            front_prow = 1.0 + 0.16 * max(0.0, -st) ** 1.5
            flare = 1.22 if (hz < 0.78 and st > -0.25) else 1.0
            px = math.copysign(abs(ct) ** 0.88, ct) * hrx * flare
            py = math.copysign(abs(st) ** 0.88, st) * hry * front_prow * flare + hy_off
            z_dip = -0.012 * max(0.0, -st) if (0.83 < hz < 0.86) else 0.0
            row.append(Vector((px, py, hz + z_dip)))
        h_rings.append(row)
    mb.add_ring_stack(
        "helm_head", "helm_visor", h_rings,
        start_cap=Vector((0.0, -0.016, 0.746)),
        end_cap=Vector((0.0, 0.010, 0.930)),
        rect=r_helm, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Crenellated Gunmetal-Steel Armored Jaw / Mouthplate seated cleanly BELOW visor!
    mb.add_loft_tube(
        "helm_jaw", "steel_jaw",
        [
            Vector((0.0, -0.058, 0.768)),
            Vector((0.0, -0.106, 0.764)),
            Vector((0.0, -0.146, 0.766)),
        ],
        [(0.066, 0.028), (0.060, 0.026), (0.042, 0.022)], n_seg=6,
        rect=med_rects[9], up_hint=(0.0, 0.0, 1.0), side_smooth=False,
        cap_scale=0.32, super_power=0.62,
    )

    # Sweeping Thick Crimson-Steel Rhino-Beetle Horn curving boldly up to Z = 1.000!
    horn_pts = [
        Vector((0.0, -0.090, 0.842)),
        Vector((0.0, -0.142, 0.876)),
        Vector((0.0, -0.172, 0.922)),
        Vector((0.0, -0.174, 0.968)),
        Vector((0.0, -0.156, 1.002)),
    ]
    mb.add_loft_tube(
        "helm_horn", "crimson_horn", horn_pts,
        [(0.032, 0.038), (0.026, 0.032), (0.019, 0.023), (0.012, 0.014), (0.005, 0.006)],
        n_seg=6, rect=med_rects[10], up_hint=(0.0, 1.0, 0.0),
        side_smooth=True, cap_scale=0.35, end_cap_scale=1.1, super_power=0.86,
    )

    # -----------------------------------------------------------------------
    # 3. DRAMATIC SWEPT-BACK OBSIDIAN MANE BLADES (7 Broad Arching Scythe Plumes!)
    # -----------------------------------------------------------------------
    mane_specs = [
        # Broad swept obsidian crest blades arching up then curving gracefully down at the tips!
        ("mane_0", [Vector((0.000, -0.005, 0.885)), Vector((0.000, 0.130, 0.965)), Vector((0.000, 0.258, 0.915))], [(0.024, 0.056), (0.018, 0.046), (0.005, 0.012)]),
        ("mane_1", [Vector((-0.036, 0.010, 0.862)), Vector((-0.082, 0.155, 0.922)), Vector((-0.118, 0.292, 0.845))], [(0.023, 0.054), (0.017, 0.044), (0.005, 0.012)]),
        ("mane_2", [Vector(( 0.036, 0.010, 0.862)), Vector(( 0.082, 0.155, 0.922)), Vector(( 0.118, 0.292, 0.845))], [(0.023, 0.054), (0.017, 0.044), (0.005, 0.012)]),
        ("mane_3", [Vector((-0.056, 0.030, 0.808)), Vector((-0.138, 0.180, 0.828)), Vector((-0.186, 0.318, 0.720))], [(0.023, 0.058), (0.017, 0.044), (0.005, 0.012)]),
        ("mane_4", [Vector(( 0.056, 0.030, 0.808)), Vector(( 0.138, 0.180, 0.828)), Vector(( 0.186, 0.318, 0.720))], [(0.023, 0.058), (0.017, 0.044), (0.005, 0.012)]),
        ("mane_5", [Vector((-0.050, 0.055, 0.728)), Vector((-0.125, 0.205, 0.708)), Vector((-0.165, 0.318, 0.568))], [(0.022, 0.054), (0.016, 0.040), (0.005, 0.011)]),
        ("mane_6", [Vector(( 0.050, 0.055, 0.728)), Vector(( 0.125, 0.205, 0.708)), Vector(( 0.165, 0.318, 0.568))], [(0.022, 0.054), (0.016, 0.040), (0.005, 0.011)]),
    ]
    for mi, (mname, mpts, mrads) in enumerate(mane_specs):
        mb.add_loft_tube(
            mname, "obsidian_blade", mpts, mrads, n_seg=4,
            rect=spike_rects[mi], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.35, end_cap_scale=1.45, super_power=0.72,
        )

    # -----------------------------------------------------------------------
    # 4. SCULPTED CURVED PAULDRONS, DYNAMIC X-CROSSED ARMS, CLAWS & SPURS!
    # -----------------------------------------------------------------------
    # Sculpted curved arched crimson shoulder pauldrons flaring smoothly over upper arms!
    for side_idx, (s_lbl, sx) in enumerate((("r", -1.0), ("l", 1.0))):
        p_pts = [
            Vector((sx * 0.122, -0.005, 0.742)),
            Vector((sx * 0.232, -0.018, 0.766)),
            Vector((sx * 0.308, -0.024, 0.654)),
        ]
        mb.add_loft_tube(
            f"pauldron_{s_lbl}", "crimson_pauldron", p_pts,
            [(0.066, 0.095), (0.090, 0.116), (0.054, 0.088)], n_seg=8,
            rect=major_rects[side_idx], up_hint=(0.0, -1.0, 0.0),
            side_smooth=True, cap_scale=0.38, super_power=0.84,
        )

    # Right Upper Arm (-X) sweeping down and slightly forward to right elbow
    mb.add_loft_tube(
        "arm_upper_r", "crimson_armor",
        [Vector((-0.182, -0.015, 0.708)), Vector((-0.258, -0.055, 0.625)), Vector((-0.268, -0.105, 0.542))],
        [(0.078, 0.078), (0.075, 0.074), (0.066, 0.066)], n_seg=8,
        rect=med_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.45, super_power=0.90,
    )
    # Left Upper Arm (+X) sweeping down and forward to left elbow
    mb.add_loft_tube(
        "arm_upper_l", "crimson_armor",
        [Vector((0.182, -0.015, 0.708)), Vector((0.258, -0.055, 0.625)), Vector((0.268, -0.108, 0.545))],
        [(0.078, 0.078), (0.075, 0.074), (0.066, 0.066)], n_seg=8,
        rect=med_rects[1], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.45, super_power=0.90,
    )

    # Right Forearm (-X -> +X): muscular angled tuck sloping UPWARD into left bicep!
    mb.add_loft_tube(
        "forearm_r", "crimson_gauntlet",
        [
            Vector((-0.260, -0.112, 0.548)),
            Vector((-0.125, -0.172, 0.602)),
            Vector(( 0.025, -0.184, 0.632)),
            Vector(( 0.168, -0.135, 0.622)),
        ],
        [(0.064, 0.062), (0.072, 0.068), (0.068, 0.064), (0.056, 0.052)], n_seg=8,
        rect=major_rects[2], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.45, super_power=0.90,
    )
    # Left Forearm (+X -> -X): bold muscular gauntlet crossing diagonally IN FRONT (low right elbow -> high left fist)!
    mb.add_loft_tube(
        "forearm_l", "crimson_gauntlet",
        [
            Vector(( 0.262, -0.122, 0.532)),
            Vector(( 0.105, -0.210, 0.562)),
            Vector((-0.088, -0.228, 0.600)),
            Vector((-0.262, -0.188, 0.622)),
        ],
        [(0.066, 0.064), (0.076, 0.072), (0.072, 0.068), (0.056, 0.054)], n_seg=8,
        rect=major_rects[3], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.45, super_power=0.90,
    )

    # Two fierce burnished bronze-gold hand claws jutting out from left gauntlet past right bicep!
    mb.add_loft_tube(
        "claw_hand_0", "gold_claw",
        [Vector((-0.242, -0.190, 0.634)), Vector((-0.308, -0.198, 0.618)), Vector((-0.362, -0.194, 0.594))],
        [(0.022, 0.024), (0.014, 0.016), (0.005, 0.006)], n_seg=4,
        rect=spike_rects[11], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.35, end_cap_scale=1.25, super_power=0.78,
    )
    mb.add_loft_tube(
        "claw_hand_1", "gold_claw",
        [Vector((-0.240, -0.186, 0.592)), Vector((-0.302, -0.192, 0.568)), Vector((-0.348, -0.186, 0.540))],
        [(0.022, 0.024), (0.014, 0.016), (0.005, 0.006)], n_seg=4,
        rect=spike_rects[12], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.35, end_cap_scale=1.25, super_power=0.78,
    )
    # Bold downward-outward bronze-gold forearm/elbow spurs (iconic silhouette detail!)
    mb.add_loft_tube(
        "spur_l", "gold_claw",
        [Vector((0.175, -0.188, 0.528)), Vector((0.195, -0.228, 0.478)), Vector((0.205, -0.252, 0.435))],
        [(0.026, 0.030), (0.017, 0.020), (0.006, 0.007)], n_seg=4,
        rect=spike_rects[13], up_hint=(1.0, 0.0, 0.0), side_smooth=False, cap_scale=0.35, end_cap_scale=1.25, super_power=0.78,
    )
    mb.add_loft_tube(
        "spur_r", "gold_claw",
        [Vector((-0.238, -0.128, 0.520)), Vector((-0.262, -0.148, 0.474)), Vector((-0.272, -0.158, 0.438))],
        [(0.022, 0.025), (0.014, 0.017), (0.005, 0.006)], n_seg=4,
        rect=spike_rects[14], up_hint=(1.0, 0.0, 0.0), side_smooth=False, cap_scale=0.35, end_cap_scale=1.25, super_power=0.78,
    )

    # -----------------------------------------------------------------------
    # 5. CHAMPIONSHIP GOLD BELT, EMBOSSED CROWN-BUCKLE & FLARED GOLD HIP TASSETS!
    # -----------------------------------------------------------------------
    belt_st = [
        (0.398, 0.162, 0.146),
        (0.440, 0.168, 0.152),
        (0.480, 0.160, 0.144),
    ]
    b_rings = []
    for bz, brx, bry in belt_st:
        row = []
        for s in range(10):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 10)
            ct, st = math.cos(th), math.sin(th)
            row.append(Vector((math.copysign(abs(ct) ** 0.88, ct) * brx, 0.006 + math.copysign(abs(st) ** 0.88, st) * bry, bz)))
        b_rings.append(row)
    mb.add_ring_stack(
        "belt_band", "gold_belt", b_rings,
        start_cap=Vector((0.0, 0.006, 0.388)),
        end_cap=Vector((0.0, 0.006, 0.490)),
        rect=med_rects[6], side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Huge Proud Beveled Champion's Gold Shield Buckle (centered dead-front -Y!)
    buck_st = [
        (0.365, 0.044, 0.028),
        (0.438, 0.098, 0.046),
        (0.508, 0.046, 0.028),
    ]
    bk_rings = []
    for kz, krx, kry in buck_st:
        row = []
        for s in range(8):
            th = math.pi * 0.5 + 2.0 * math.pi * (s / 8)
            ct, st = math.cos(th), math.sin(th)
            row.append(Vector((math.copysign(abs(ct) ** 0.82, ct) * krx, -0.146 + math.copysign(abs(st) ** 0.88, st) * kry, kz)))
        bk_rings.append(row)
    mb.add_ring_stack(
        "belt_buckle", "gold_buckle", bk_rings,
        start_cap=Vector((0.0, -0.146, 0.350)),
        end_cap=Vector((0.0, -0.146, 0.522)),
        rect=r_buckle, side_smooth=True, cap_smooth=False, uv_along_u=False,
    )

    # Flared Angular Antique-Gold Hip Tassets on Left & Right Hips
    for ti, (t_lbl, tx) in enumerate((("r", -1.0), ("l", 1.0))):
        mb.add_loft_tube(
            f"tasset_{t_lbl}", "gold_plate",
            [
                Vector((tx * 0.152, -0.005, 0.438)),
                Vector((tx * 0.205, -0.012, 0.380)),
                Vector((tx * 0.242, -0.018, 0.326)),
            ],
            [(0.026, 0.092), (0.026, 0.100), (0.016, 0.072)], n_seg=6,
            rect=med_rects[7 + ti], up_hint=(0.0, -1.0, 0.0),
            side_smooth=False, cap_scale=0.32, super_power=0.62,
        )

    # -----------------------------------------------------------------------
    # 6. HEAVY MUSCULAR ARMORED LEGS, POINTED KNEE COPS & 3-CLAWED BOOTS (Z == 0.000!)
    # -----------------------------------------------------------------------
    for li, (s_lbl, sx, y_fwd) in enumerate((("r", -1.0, -0.022), ("l", 1.0, 0.012))):
        # Heavy Muscular Armored Thigh
        mb.add_loft_tube(
            f"thigh_{s_lbl}", "crimson_armor",
            [
                Vector((sx * 0.092, 0.008, 0.378)),
                Vector((sx * 0.158, y_fwd - 0.018, 0.292)),
                Vector((sx * 0.184, y_fwd - 0.032, 0.214)),
            ],
            [(0.088, 0.090), (0.098, 0.100), (0.080, 0.084)], n_seg=8,
            rect=major_rects[4 + li], up_hint=(0.0, -1.0, 0.0),
            side_smooth=True, cap_scale=0.45, super_power=0.90,
        )
        # Sharp Pointed Crimson-Steel Spiked Knee Cop
        mb.add_loft_tube(
            f"knee_{s_lbl}", "crimson_pauldron",
            [
                Vector((sx * 0.180, y_fwd - 0.068, 0.185)),
                Vector((sx * 0.192, y_fwd - 0.110, 0.220)),
                Vector((sx * 0.196, y_fwd - 0.124, 0.275)),
            ],
            [(0.058, 0.034), (0.054, 0.036), (0.016, 0.016)], n_seg=5,
            rect=med_rects[4 + li], up_hint=(0.0, -1.0, 0.0),
            side_smooth=False, cap_scale=0.35, end_cap_scale=1.0, super_power=0.72,
        )
        # Sculpted Flared Armored Shin Greave
        mb.add_loft_tube(
            f"shin_{s_lbl}", "crimson_armor",
            [
                Vector((sx * 0.180, y_fwd - 0.022, 0.228)),
                Vector((sx * 0.184, y_fwd + 0.002, 0.135)),
                Vector((sx * 0.194, y_fwd - 0.008, 0.055)),
            ],
            [(0.076, 0.082), (0.072, 0.078), (0.090, 0.094)], n_seg=8,
            rect=major_rects[6 + li], up_hint=(0.0, -1.0, 0.0),
            side_smooth=True, cap_scale=0.45, super_power=0.88,
        )
        # Wide Stomping Armored Kaiju Foot (flat bottom squarely on Z == 0.000!)
        mb.add_loft_tube(
            f"foot_{s_lbl}", "crimson_armor",
            [
                Vector((sx * 0.188, y_fwd + 0.055, 0.054)),
                Vector((sx * 0.198, y_fwd - 0.020, 0.048)),
                Vector((sx * 0.208, y_fwd - 0.088, 0.040)),
            ],
            [(0.082, 0.058), (0.098, 0.058), (0.094, 0.046)], n_seg=8,
            rect=med_rects[2 + li], up_hint=(0.0, 0.0, 1.0),
            side_smooth=True, cap_scale=0.38, super_power=0.84, flat_bottom_z=0.0,
        )
        # Three Thick Fierce Curved Bronze-Gold Claws per Foot!
        toe_base_idx = 15 + li * 3
        for ti, (dx_t, dy_t, sc_t) in enumerate(((-0.054, 0.014, 0.90), (0.000, -0.014, 1.12), (0.054, 0.014, 0.90))):
            splay = dx_t * 0.55
            p0 = Vector((sx * 0.206 + dx_t, y_fwd - 0.084 + dy_t, 0.040))
            p1 = Vector((sx * 0.206 + dx_t + splay * 0.6, y_fwd - 0.138 + dy_t, 0.028))
            p2 = Vector((sx * 0.206 + dx_t + splay * 1.2, y_fwd - 0.176 + dy_t, 0.012))
            mb.add_loft_tube(
                f"toe_{s_lbl}{ti}", "gold_claw", [p0, p1, p2],
                [(0.028 * sc_t, 0.028 * sc_t), (0.018 * sc_t, 0.018 * sc_t), (0.006 * sc_t, 0.006 * sc_t)],
                n_seg=4, rect=spike_rects[toe_base_idx + ti], up_hint=(0.0, 0.0, 1.0),
                side_smooth=False, cap_scale=0.32, end_cap_scale=1.15, super_power=0.76,
            )

    # -----------------------------------------------------------------------
    # 7. THICK SEGMENTED CURVING CRIMSON DRAGON TAIL + 4 OBSIDIAN DORSAL SPIKES!
    # -----------------------------------------------------------------------
    tail_pts = [
        Vector((0.000, 0.068, 0.352)),
        Vector((0.015, 0.172, 0.296)),
        Vector((0.038, 0.275, 0.248)),
        Vector((0.058, 0.368, 0.236)),
        Vector((0.072, 0.432, 0.278)),
        Vector((0.078, 0.456, 0.362)),
    ]
    tail_rads = [
        (0.086, 0.088),
        (0.072, 0.076),
        (0.058, 0.062),
        (0.044, 0.048),
        (0.030, 0.033),
        (0.014, 0.015),
    ]
    mb.add_loft_tube(
        "tail", "crimson_tail", tail_pts, tail_rads, n_seg=8,
        rect=r_tail, up_hint=(0.0, 0.0, 1.0),
        side_smooth=True, cap_scale=0.40, end_cap_scale=1.4, super_power=0.86,
    )

    tail_spike_specs = [
        (Vector((0.014, 0.150, 0.348)), Vector((0.022, 0.180, 0.402)), Vector((0.030, 0.212, 0.434)), 1.08),
        (Vector((0.032, 0.240, 0.295)), Vector((0.042, 0.272, 0.344)), Vector((0.050, 0.302, 0.372)), 0.98),
        (Vector((0.050, 0.324, 0.268)), Vector((0.058, 0.352, 0.312)), Vector((0.064, 0.378, 0.338)), 0.88),
        (Vector((0.066, 0.396, 0.274)), Vector((0.072, 0.412, 0.314)), Vector((0.076, 0.425, 0.340)), 0.74),
    ]
    for si, (sp0, sp1, sp2, ssc) in enumerate(tail_spike_specs):
        mb.add_loft_tube(
            f"tail_spike_{si}", "obsidian_blade", [sp0, sp1, sp2],
            [(0.016 * ssc, 0.026 * ssc), (0.011 * ssc, 0.017 * ssc), (0.004 * ssc, 0.006 * ssc)],
            n_seg=4, rect=spike_rects[7 + si], up_hint=(0.0, 1.0, 0.0),
            side_smooth=False, cap_scale=0.35, end_cap_scale=1.25, super_power=0.72,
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
# Procedural 4 x 1024x1024 Scarred Crimson Plate, Gold Crown Buckle & Obsidian PBR Painter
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


def _battle_scratches(lu, lv, seed=0, count=7):
    rng = np.random.default_rng(seed)
    sc = np.zeros_like(lu, dtype=np.float32)
    for _ in range(count):
        cx = rng.uniform(0.14, 0.86)
        cy = rng.uniform(0.14, 0.86)
        ang = rng.uniform(-1.05, 1.05)
        length = rng.uniform(0.06, 0.16)
        thick = rng.uniform(0.0025, 0.0055)
        ca, sa = math.cos(ang), math.sin(ang)
        du = lu - cx
        dv = lv - cy
        along = du * ca + dv * sa
        perp = -du * sa + dv * ca
        in_len = np.clip(1.0 - (along / length) ** 2, 0.0, 1.0)
        line = np.exp(-((perp / thick) ** 2)) * in_len
        sc = np.maximum(sc, line)
    return np.clip(sc, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact kaiser_unbroken.jpg Palette (Deep Rich Metallic Carmine-Crimson + Antique Bronze-Gold!)
    CRIMSON_DEEP = np.array([0.165, 0.018, 0.028], dtype=np.float32)
    CRIMSON_MID  = np.array([0.415, 0.044, 0.064], dtype=np.float32)
    CRIMSON_HI   = np.array([0.625, 0.095, 0.120], dtype=np.float32)

    STEEL_DARK   = np.array([0.155, 0.162, 0.178], dtype=np.float32)
    STEEL_MID    = np.array([0.460, 0.475, 0.502], dtype=np.float32)
    STEEL_HI     = np.array([0.840, 0.855, 0.880], dtype=np.float32)

    GOLD_DARK    = np.array([0.285, 0.195, 0.068], dtype=np.float32)
    GOLD_MID     = np.array([0.645, 0.485, 0.185], dtype=np.float32)
    GOLD_HI      = np.array([0.925, 0.785, 0.435], dtype=np.float32)

    OBSIDIAN_DK  = np.array([0.055, 0.052, 0.058], dtype=np.float32)
    OBSIDIAN_MID = np.array([0.165, 0.158, 0.168], dtype=np.float32)
    OBSIDIAN_HI  = np.array([0.385, 0.372, 0.382], dtype=np.float32)

    VISOR_GLOW   = np.array([1.000, 0.820, 0.120], dtype=np.float32)
    VISOR_CORE   = np.array([1.000, 0.975, 0.620], dtype=np.float32)

    alb = np.full((H, W, 3), CRIMSON_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.34
    orm[:, :, 2] = 0.62
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("crimson_armor", "crimson_pauldron", "crimson_gauntlet", "crimson_tail", "crimson_horn"):
            n_big = _smooth_noise_2d(lu, lv, seed=17 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=53 + idx * 7, freq_u=24.0, freq_v=24.0, octaves=3)
            sc = _battle_scratches(lu, lv, seed=101 + idx * 13, count=8)

            # Segmented armor bands / plate lines (crisp organic overlaps, not noisy grids)
            if rect.role == "crimson_tail":
                seg_g = np.exp(-(((np.sin(math.pi * lu * 8.0)) / 0.085) ** 2))
                edge_wear = np.exp(-(((np.sin(math.pi * (lu * 8.0 - 0.06))) / 0.10) ** 2)) * 0.42
            elif rect.role == "crimson_gauntlet":
                seg_g = np.exp(-(((np.sin(math.pi * lu * 4.0)) / 0.09) ** 2))
                edge_wear = np.exp(-(((np.sin(math.pi * (lu * 4.0 - 0.06))) / 0.11) ** 2)) * 0.48
            elif rect.role == "crimson_horn":
                seg_g = np.exp(-(((np.sin(math.pi * lu * 3.0)) / 0.12) ** 2)) * 0.30
                edge_wear = np.clip((lu - 0.55) / 0.45, 0.0, 1.0) * 0.55
            elif rect.role == "crimson_pauldron":
                seg_g = np.exp(-(((np.sin(math.pi * lu * 3.0)) / 0.09) ** 2)) * 0.72
                edge_wear = np.exp(-(((np.sin(math.pi * (lu * 3.0 - 0.06))) / 0.11) ** 2)) * 0.52
            else:
                seg_g = np.exp(-(((np.sin(math.pi * lv * 3.0)) / 0.085) ** 2)) * 0.65
                edge_wear = np.exp(-(((np.sin(math.pi * (lv * 3.0 - 0.06))) / 0.10) ** 2)) * 0.42

            t_m = 0.60 * n_big + 0.40 * n_fin
            col = CRIMSON_DEEP[None, None, :] * (1.0 - t_m[:, :, None]) + CRIMSON_MID[None, None, :] * t_m[:, :, None]
            hi = np.clip((t_m - 0.44) / 0.56, 0.0, 1.0)
            col = col * (1.0 - 0.56 * hi[:, :, None]) + CRIMSON_HI[None, None, :] * (0.56 * hi[:, :, None])

            # Dark armored belly underside on tail
            if rect.role == "crimson_tail":
                belly_m = np.exp(-(((lv - 0.75) / 0.16) ** 2)) * 0.88
                col = col * (1.0 - belly_m[:, :, None]) + STEEL_DARK[None, None, :] * belly_m[:, :, None]

            # Deep dark recessed armor plate seams
            col = col * (1.0 - 0.78 * seg_g[:, :, None]) + STEEL_DARK[None, None, :] * (0.25 * seg_g[:, :, None])

            # Crisp brushed-steel battle scratches + subtle worn bevel edges
            silver_m = np.clip(0.76 * sc + 0.36 * edge_wear, 0.0, 1.0)
            col = col * (1.0 - silver_m[:, :, None]) + STEEL_HI[None, None, :] * silver_m[:, :, None]

            h_tot = 0.30 * n_fin - 0.72 * seg_g + 0.22 * edge_wear - 0.32 * sc
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.52 * seg_g, 0.38, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 + 0.14 * (1.0 - n_fin) - 0.14 * silver_m, 0.14, 0.58)
            orm[y0:y1, x0:x1, 2] = np.clip(0.58 + 0.34 * silver_m, 0.48, 0.94)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "helm_visor":
            # === FIERCE CRIMSON BEETLE-KNIGHT HELM WITH BLAZING GOLDEN-AMBER VISOR! ===
            n_big = _smooth_noise_2d(lu, lv, seed=31, freq_u=7.0, freq_v=7.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=67, freq_u=22.0, freq_v=22.0, octaves=3)
            sc = _battle_scratches(lu, lv, seed=91, count=7)

            t_m = 0.58 * n_big + 0.42 * n_fin
            col = CRIMSON_DEEP[None, None, :] * (1.0 - t_m[:, :, None]) + CRIMSON_HI[None, None, :] * t_m[:, :, None]
            # Crisp silver edge wear along overhanging brow ridge (lv ≈ 0.58)
            brow_wear = np.exp(-(((lv - 0.585) / 0.022) ** 2)) * (np.abs(lu - 0.50) < 0.26) * 0.72
            silver_m = np.clip(0.68 * sc + brow_wear, 0.0, 1.0)
            col = col * (1.0 - silver_m[:, :, None]) + STEEL_HI[None, None, :] * silver_m[:, :, None]

            # Bold glowing visor slit cleanly positioned ABOVE helm_jaw (lv ≈ 0.455..0.525, centered lu = 0.50!)
            du_f = np.abs(lu - 0.50)
            v_center = 0.445 + 0.16 * du_f
            in_visor_box = np.clip((0.225 - du_f) / 0.018, 0.0, 1.0)
            visor_frame = np.exp(-(((lv - v_center) / 0.068) ** 2)) * in_visor_box
            visor_slit  = np.exp(-(((lv - v_center) / 0.038) ** 2)) * np.clip((0.205 - du_f) / 0.014, 0.0, 1.0)
            visor_core  = np.exp(-(((lv - v_center) / 0.019) ** 2)) * np.clip((0.185 - du_f) / 0.014, 0.0, 1.0)

            col = col * (1.0 - 0.94 * visor_frame[:, :, None]) + np.array([0.03, 0.02, 0.02], dtype=np.float32)[None, None, :] * (0.94 * visor_frame[:, :, None])
            col = col * (1.0 - visor_slit[:, :, None]) + VISOR_GLOW[None, None, :] * visor_slit[:, :, None]
            col = col * (1.0 - 0.90 * visor_core[:, :, None]) + VISOR_CORE[None, None, :] * (0.90 * visor_core[:, :, None])

            # Kabuto cheek fluting at sides/rear
            cheek_groove = np.exp(-(((np.sin(math.pi * lu * 14.0)) / 0.12) ** 2)) * (lv < 0.28) * 0.65
            col = col * (1.0 - cheek_groove[:, :, None])

            h_tot = 0.28 * n_fin - 0.85 * visor_frame - 0.50 * cheek_groove - 0.28 * sc
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.95 - 0.50 * visor_frame - 0.35 * cheek_groove, 0.38, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 * (1.0 - visor_slit) + 0.08 * visor_slit, 0.08, 0.56)
            orm[y0:y1, x0:x1, 2] = np.clip(0.62 * (1.0 - visor_slit) + 0.30 * silver_m, 0.0, 0.95)
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=2.8)
            emi[y0:y1, x0:x1] = np.clip(VISOR_GLOW[None, None, :] * (1.0 * visor_slit[:, :, None]) + VISOR_CORE[None, None, :] * (0.85 * visor_core[:, :, None]), 0.0, 1.0)

        elif rect.role == "steel_jaw":
            # === CRENELLATED FORGED GUNMETAL-STEEL JAWPLATE ===
            n_s = _smooth_noise_2d(lu, lv, seed=83, freq_u=14.0, freq_v=14.0, octaves=4)
            sc = _battle_scratches(lu, lv, seed=131, count=6)
            col = STEEL_DARK[None, None, :] * (1.0 - n_s[:, :, None]) + STEEL_MID[None, None, :] * n_s[:, :, None]
            col = col * (1.0 - 0.55 * sc[:, :, None]) + STEEL_HI[None, None, :] * (0.55 * sc[:, :, None])

            # Bold crenellated / square-toothed jaw cutouts along lower rim
            teeth = ((np.sin(2.0 * math.pi * lv * 5.0) > 0.15) & (lu > 0.42) & (lu < 0.78)).astype(np.float32)
            col = col * (1.0 - 0.80 * teeth[:, :, None]) + np.array([0.04, 0.04, 0.05], dtype=np.float32)[None, None, :] * (0.80 * teeth[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.52 * teeth, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.34
            orm[y0:y1, x0:x1, 2] = 0.84 * (1.0 - 0.5 * teeth)
            nrm[y0:y1, x0:x1] = _height_to_normal(0.32 * n_s - 0.85 * teeth - 0.25 * sc, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "gold_buckle":
            # === CHAMPIONSHIP ANTIQUE-GOLD BUCKLE WITH EMBOSSED CROWN-HELM & LAUREL WREATH! ===
            n_g = _smooth_noise_2d(lu, lv, seed=149, freq_u=10.0, freq_v=10.0, octaves=4)
            du = (lu - 0.50) / 0.19
            dv = (lv - 0.50) / 0.34
            rad = np.sqrt(du * du + dv * dv)

            outer_ring = np.exp(-(((rad - 0.84) / 0.10) ** 2))
            recess = np.clip((0.76 - rad) / 0.08, 0.0, 1.0)

            ang = np.arctan2(dv, du)
            in_wreath = np.exp(-(((rad - 0.66) / 0.11) ** 2)) * (np.abs(du) > 0.25) * (dv < 0.72)
            leaves = (0.5 + 0.5 * np.cos(ang * 14.0)) * in_wreath

            in_helm = (np.abs(du) < 0.34) & (dv > -0.40) & (dv < 0.16)
            crown_top = 0.16 + 0.28 * np.maximum(
                np.clip(1.0 - np.abs(du) / 0.13, 0.0, 1.0),
                np.clip(1.0 - np.abs(np.abs(du) - 0.24) / 0.11, 0.0, 1.0),
            )
            in_crown = (np.abs(du) < 0.35) & (dv >= 0.05) & (dv < crown_top)
            crest = np.clip(in_helm.astype(np.float32) + in_crown.astype(np.float32), 0.0, 1.0)
            mini_visor = ((np.abs(du) < 0.26) & (np.abs(dv + 0.04) < 0.06)).astype(np.float32)
            crest = crest * (1.0 - 0.85 * mini_visor)

            relief = np.clip(0.85 * outer_ring + 0.78 * leaves + 0.92 * crest, 0.0, 1.0)
            base_tone = np.clip(0.32 + 0.34 * n_g - 0.38 * recess + 0.68 * relief, 0.0, 1.0)

            col = GOLD_DARK[None, None, :] * (1.0 - base_tone[:, :, None]) + GOLD_MID[None, None, :] * base_tone[:, :, None]
            hi = np.clip((base_tone - 0.48) / 0.52, 0.0, 1.0)
            col = col * (1.0 - 0.75 * hi[:, :, None]) + GOLD_HI[None, None, :] * (0.75 * hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.50 + 0.50 * base_tone, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.20 * relief, 0.18, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(0.25 * n_g + 0.92 * relief - 0.42 * recess, strength=3.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("gold_belt", "gold_plate", "gold_claw"):
            n_g = _smooth_noise_2d(lu, lv, seed=173 + idx * 5, freq_u=12.0, freq_v=12.0, octaves=4)
            sc = _battle_scratches(lu, lv, seed=211 + idx * 9, count=5)
            if rect.role == "gold_belt":
                is_plate = (np.abs(lu - 0.50) > 0.12) & (lv > 0.18) & (lv < 0.82)
                plate_m = is_plate.astype(np.float32) * 0.85
                gcol = GOLD_DARK[None, None, :] * (1.0 - n_g[:, :, None]) + GOLD_HI[None, None, :] * n_g[:, :, None]
                scol = STEEL_DARK[None, None, :] * (0.75 + 0.40 * n_g[:, :, None])
                col = scol * (1.0 - plate_m[:, :, None]) + gcol * plate_m[:, :, None]
                h_tot = 0.35 * n_g + 0.60 * plate_m - 0.25 * sc
                r_val = 0.36 - 0.10 * plate_m
            elif rect.role == "gold_claw":
                # Rich burnished bronze base -> gleaming champagne-gold tip!
                tip_hi = np.clip((lu - 0.22) / 0.78, 0.0, 1.0)
                t_c = np.clip(0.18 + 0.30 * n_g + 0.58 * tip_hi, 0.0, 1.0)
                col = GOLD_DARK[None, None, :] * (1.0 - t_c[:, :, None]) + GOLD_HI[None, None, :] * t_c[:, :, None]
                col = col * (1.0 - 0.28 * sc[:, :, None]) + STEEL_HI[None, None, :] * (0.28 * sc[:, :, None])
                h_tot = 0.28 * n_g + 0.30 * tip_hi - 0.18 * sc
                r_val = np.clip(0.40 - 0.20 * tip_hi, 0.16, 0.46)
            else:
                border = np.clip(np.maximum(np.exp(-((lu / 0.08) ** 2)), np.exp(-(((1.0 - lu) / 0.08) ** 2))), 0.0, 1.0)
                t_p = np.clip(0.36 + 0.40 * n_g + 0.30 * border, 0.0, 1.0)
                col = GOLD_DARK[None, None, :] * (1.0 - t_p[:, :, None]) + GOLD_HI[None, None, :] * t_p[:, :, None]
                col = col * (1.0 - 0.36 * sc[:, :, None]) + STEEL_HI[None, None, :] * (0.36 * sc[:, :, None])
                h_tot = 0.35 * n_g + 0.45 * border - 0.25 * sc
                r_val = 0.28

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * n_g, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = r_val
            orm[y0:y1, x0:x1, 2] = 0.86
            nrm[y0:y1, x0:x1] = _height_to_normal(h_tot, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("obsidian_blade", "dark_underarmor"):
            n_o = _smooth_noise_2d(lu, lv, seed=251 + idx * 7, freq_u=3.0, freq_v=4.0, octaves=3)
            # Sleek lengthwise dark-obsidian metallic sheen brighter toward swept blade edge!
            edge_hi = np.clip((lu - 0.15) / 0.85, 0.0, 1.0) * 0.65 if rect.role == "obsidian_blade" else np.zeros_like(lu)
            t_o = np.clip(0.28 * n_o + 0.52 * edge_hi, 0.0, 1.0)
            col = OBSIDIAN_DK[None, None, :] * (1.0 - t_o[:, :, None]) + OBSIDIAN_MID[None, None, :] * t_o[:, :, None]
            hi = np.clip((t_o - 0.56) / 0.44, 0.0, 1.0)
            col = col * (1.0 - 0.45 * hi[:, :, None]) + OBSIDIAN_HI[None, None, :] * (0.45 * hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * n_o, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.36 if rect.role == "obsidian_blade" else 0.55
            orm[y0:y1, x0:x1, 2] = 0.48 if rect.role == "obsidian_blade" else 0.40
            nrm[y0:y1, x0:x1] = _height_to_normal(0.22 * n_o + 0.25 * edge_hi, strength=1.4)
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
    bsdf.inputs["Emission Strength"].default_value = 3.4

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

    tgt = (0.0, 0.0, 0.49)
    _add_area_light(scene, "Key",   (-1.45, -1.95, 2.20), tgt, 165.0, 1.7, (1.00, 0.98, 0.95))
    _add_area_light(scene, "Fill",  ( 1.90, -1.60, 1.20), tgt,  90.0, 2.0, (0.96, 0.97, 1.00))
    _add_area_light(scene, "Rim",   ( 0.40,  2.25, 1.95), tgt, 125.0, 1.5, (1.00, 0.98, 0.96))
    _add_area_light(scene, "Front", ( 0.00, -1.65, 0.65), tgt,  32.0, 1.3, (1.00, 0.96, 0.92))

    # Matched 3/4 from (+X, -Y) so Kaiser faces left & tail sweeps right matching kaiser_unbroken.jpg!
    views = {
        "matched_3q": (( 1.24, -1.18, 0.52), (0.0, 0.03, 0.49), 50.0),
        "front":      (( 0.00, -1.72, 0.49), (0.0, 0.00, 0.49), 50.0),
        "side_back":  ((-1.25,  1.25, 0.58), (0.0, 0.02, 0.49), 50.0),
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

    # Import original `kaiser_unbroken` from scenery/loop.glb on LEFT (-X)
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
        orig_obj.location = (-0.34 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.34, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.19)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 78.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 46.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.24), (0.0, 0.0, 1.20), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(56, 18, 22))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(224, 174, 62))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(242, 220, 188), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(248, 206, 108), font=font_lbl)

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
        ("COLOR", row0, (148, 30, 38)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(58, 24, 28))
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
    obj, atlas, shells_info = build_kaiser_unbroken_mesh()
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
