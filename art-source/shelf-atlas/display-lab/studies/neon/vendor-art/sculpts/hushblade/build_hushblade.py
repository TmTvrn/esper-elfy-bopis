#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Hushblade (hushblade, Gallery #467, Heroes, `scenery/loop.glb`)

Crouching predatory shadow-assassin beast in an iconic 3-point stalker stance: matte obsidian-charcoal
musculature wrapped in weathered ash-grey frayed linen bandages (scarf cowl, hanging tattered loincloth
ribbons, forearm/thigh/ankle wraps), crowned by an aerodynamic swept-back blade-crest obsidian helmet
with twin glowing pure-white slit eyes, armed with brushed gunmetal-steel swept shoulder/dorsal/elbow/knee
fin blades and gleaming metallic talons (right claw planted squarely on Z = 0.0, left claw poised to strike),
and topped by an enormous sinuous bandage-wrapped scorpion tail arcing overhead into a barbed razor-steel
crescent scythe blade.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `hushblade`:
  - Target budget: 1,600–2,200 tris (~56–68% reduction from 4,974 raw tris!)
  - 1 OPAQUE PBR material (`M_Hushblade`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "hushblade"
  - Extras: {"model": "hushblade", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hushblade"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/hushblade.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "hushblade"
DISPLAY_NAME = "Hushblade"
GALLERY_ID = 467
COLLECTION = "Heroes"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Hushblade"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 4974
ORIG_PACKED_TRIS = 4974
ORIG_MAX_M = 0.531
ORIG_DIMS_BLENDER = [0.78475, 0.6335, 1.0]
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
        smooth: bool = True, flat_bottom_z: float = None,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            v = c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))
            if flat_bottom_z is not None and v.z < flat_bottom_z:
                v = Vector((v.x, v.y, flat_bottom_z))
            return v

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
        flat_bottom_z: float = None, uv_along_u: bool = True, diamond_phase: bool = False,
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

        phase = 0.0 if diamond_phase else (math.pi / n_seg)

        def ring_at(pt, ni, bi, rx, ry, sc=1.0):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg) + phase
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
# Build Hushblade Geometry (~2,020 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_hushblade_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.72 -> 0.99): Bandaged Tail, Torso (with Rib Armor!), Swept Blade Helmet, Tail Scythe Blade
    r_tail   = AtlasRect("tail_body",   "bandaged_tail", 0.012, 0.730, 0.345, 0.985)
    r_torso  = AtlasRect("torso",       "obsidian_torso", 0.363, 0.730, 0.595, 0.985)
    r_helm   = AtlasRect("head_helm",   "obsidian_helm",  0.613, 0.730, 0.800, 0.985)
    r_scythe = AtlasRect("tail_scythe", "steel_blade",    0.818, 0.730, 0.988, 0.985)
    atlas.extend([r_tail, r_torso, r_helm, r_scythe])

    # Row 2 (v: 0.48 -> 0.71): Limbs (4) + Pelvis/Hands/Feet (5) + Scarf & Cloth Tails (3)
    limb_rects = build_grid_rects("limb", "obsidian_muscle", 6, 3, 2, 0.005, 0.480, 0.455, 0.712, pad=0.0072)
    # 0=arm_r, 1=arm_l, 2=leg_r, 3=leg_l, 4=pelvis, 5=hand_r
    aux_rects  = build_grid_rects("aux",  "obsidian_muscle", 6, 3, 2, 0.470, 0.480, 0.995, 0.712, pad=0.0072)
    # 0=hand_l, 1=foot_r, 2=foot_l, 3=scarf_wrap, 4=cloth_tail_0, 5=cloth_tail_1
    aux_rects[3].role = "linen_cloth"
    aux_rects[4].role = "linen_cloth"
    aux_rects[5].role = "linen_cloth"
    atlas.extend(limb_rects + aux_rects)

    # Row 3 (v: 0.24 -> 0.468): 6 Linen Bandage Wraps + 9 Metallic Armor Blades / Hilt Barbs + 2 Glowing Eyes
    wrap_rects  = build_grid_rects("wrap",  "linen_wrap",  6, 3, 2, 0.005, 0.238, 0.405, 0.465, pad=0.0072)
    blade_rects = build_grid_rects("blade", "steel_blade", 10, 5, 2, 0.420, 0.238, 0.995, 0.465, pad=0.0072)
    # blade_rects: 0..5 armor blades, 6=tail_guard, 7=tail_barb_r, 8=eye_r, 9=eye_l
    blade_rects[8].role = "glow_eye"
    blade_rects[9].role = "glow_eye"
    atlas.extend(wrap_rects + blade_rects)

    # Row 4 (v: 0.005 -> 0.225): 14 Individual Razor Gunmetal Talons (8 Hand Claws + 6 Foot Claws)
    claw_rects = build_grid_rects("claw", "steel_claw", 14, 7, 2, 0.005, 0.005, 0.995, 0.224, pad=0.0072)
    atlas.extend(claw_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. CROUCHING MUSCULAR OBSIDIAN TORSO, PELVIS & ARMORED RIB-CHEVRONS
    # -----------------------------------------------------------------------
    # Dramatic hunched predatory crouch facing slightly front-right (+15 deg yaw) like hushblade.jpg!
    torso_pts = [
        Vector((-0.025,  0.085, 0.345)),  # lower waist/pelvis junction
        Vector((-0.015,  0.055, 0.425)),  # narrow armored ribbed abdomen
        Vector(( 0.005,  0.005, 0.505)),  # broad muscular upper chest hunched forward
        Vector(( 0.025, -0.050, 0.570)),  # hunched trapezius/shoulders
        Vector(( 0.045, -0.085, 0.605)),  # neck root
    ]
    mb.add_loft_tube(
        "torso", "obsidian_torso", torso_pts,
        [(0.072, 0.062), (0.080, 0.066), (0.115, 0.088), (0.105, 0.082), (0.048, 0.045)],
        n_seg=10, rect=r_torso, up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.65, super_power=0.88,
        uv_along_u=False,
    )
    mb.add_sphere(
        "pelvis", "obsidian_muscle", (-0.032, 0.095, 0.325), 0.088, segs=8, rings=4,
        rect=limb_rects[4], scale_xyz=(1.15, 0.92, 0.85), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. AERODYNAMIC SWEPT-BACK BLADE-CREST ASSASSIN HELMET & TWIN SLANTED WHITE PREDATOR EYES!
    # -----------------------------------------------------------------------
    helm_pts = [
        Vector(( 0.108, -0.222, 0.502)),  # sharp forward-downward pointed predator chin tip!
        Vector(( 0.088, -0.178, 0.562)),  # sleek eye brow mask
        Vector(( 0.052, -0.115, 0.638)),  # tall aerodynamic forehead ridge
        Vector(( 0.002, -0.022, 0.695)),  # swept back blade-crest crown
        Vector((-0.052,  0.080, 0.728)),  # razor swept-back crest tip!
    ]
    mb.add_loft_tube(
        "head_helm", "obsidian_helm", helm_pts,
        [(0.014, 0.015), (0.052, 0.068), (0.058, 0.094), (0.038, 0.078), (0.006, 0.022)],
        n_seg=8, rect=r_helm, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65,
        super_power=0.72, uv_along_u=True,
    )
    # Twin Menacing Narrow Slanted Pure-White Glowing Predator Eye Slits!
    mb.add_sphere(
        "eye_r", "glow_eye", (0.048, -0.205, 0.556), 0.024, segs=6, rings=3,
        rect=blade_rects[8], scale_xyz=(1.25, 0.30, 0.24),
        rot_euler=(math.radians(12.0), math.radians(-30.0), math.radians(-26.0)), smooth=True,
    )
    mb.add_sphere(
        "eye_l", "glow_eye", (0.124, -0.188, 0.560), 0.024, segs=6, rings=3,
        rect=blade_rects[9], scale_xyz=(1.25, 0.30, 0.24),
        rot_euler=(math.radians(12.0), math.radians(30.0), math.radians(38.0)), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 3. RAZOR SWEPT GUNMETAL SHOULDER, DORSAL, ELBOW & KNEE FIN BLADES!
    # -----------------------------------------------------------------------
    mb.add_loft_tube(
        "blade_sh_r", "steel_blade",
        [
            Vector((-0.050, -0.025, 0.555)),
            Vector((-0.155, -0.010, 0.592)),
            Vector((-0.275,  0.032, 0.585)),
            Vector((-0.382,  0.078, 0.540)),
        ],
        [(0.012, 0.044), (0.010, 0.052), (0.008, 0.032), (0.003, 0.007)],
        n_seg=4, rect=blade_rects[0], up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )
    mb.add_loft_tube(
        "blade_back", "steel_blade",
        [
            Vector((-0.015,  0.005, 0.595)),
            Vector((-0.078,  0.060, 0.668)),
            Vector((-0.172,  0.115, 0.720)),
            Vector((-0.258,  0.155, 0.732)),
        ],
        [(0.012, 0.048), (0.010, 0.054), (0.007, 0.032), (0.003, 0.007)],
        n_seg=4, rect=blade_rects[1], up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )
    mb.add_loft_tube(
        "blade_sh_l", "steel_blade",
        [
            Vector((0.088, -0.035, 0.568)),
            Vector((0.155, -0.015, 0.630)),
            Vector((0.175,  0.045, 0.690)),
            Vector((0.145,  0.105, 0.718)),
        ],
        [(0.011, 0.038), (0.009, 0.042), (0.006, 0.025), (0.003, 0.006)],
        n_seg=4, rect=blade_rects[2], up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )
    mb.add_loft_tube(
        "blade_elbow_r", "steel_blade",
        [
            Vector((-0.140, -0.145, 0.305)),
            Vector((-0.198, -0.075, 0.375)),
            Vector((-0.245,  0.015, 0.465)),
        ],
        [(0.010, 0.034), (0.009, 0.038), (0.003, 0.009)],
        n_seg=4, rect=blade_rects[3], up_hint=(1.0, 0.0, 0.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )
    mb.add_loft_tube(
        "blade_knee_r", "steel_blade",
        [
            Vector((-0.345, -0.015, 0.225)),
            Vector((-0.365, -0.035, 0.320)),
            Vector((-0.325,  0.010, 0.415)),
        ],
        [(0.010, 0.030), (0.009, 0.036), (0.003, 0.009)],
        n_seg=4, rect=blade_rects[4], up_hint=(1.0, 0.0, 0.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )
    mb.add_loft_tube(
        "blade_knee_l", "steel_blade",
        [
            Vector((0.255, -0.125, 0.265)),
            Vector((0.275, -0.155, 0.355)),
            Vector((0.215, -0.130, 0.435)),
        ],
        [(0.010, 0.030), (0.009, 0.036), (0.003, 0.009)],
        n_seg=4, rect=blade_rects[5], up_hint=(1.0, 0.0, 0.0),
        side_smooth=False, cap_scale=0.65, super_power=0.95, diamond_phase=True,
    )

    # -----------------------------------------------------------------------
    # 4. WEATHERED ASH-GREY DRAPED SCARF COWL & 2 TATTERED HANGING LOINCLOTH RIBBONS!
    # -----------------------------------------------------------------------
    mb.add_torus(
        "scarf_wrap", "linen_cloth", (0.025, -0.050, 0.535), major_r=0.106, minor_r=0.032,
        segs_u=12, segs_v=5, rect=aux_rects[3],
        rot_euler=(math.radians(32.0), math.radians(-18.0), 0.0),
        scale_xyz=(1.06, 1.04, 0.82), smooth=True,
    )
    # Two Flowing Tattered Dark Ash-Grey Cloth Sash Tails (thin in depth, graceful width!)
    mb.add_loft_tube(
        "cloth_tail_0", "linen_cloth",
        [
            Vector((-0.020, -0.025, 0.425)),
            Vector((-0.015, -0.055, 0.305)),
            Vector(( 0.002, -0.072, 0.195)),
            Vector(( 0.028, -0.080, 0.105)),
        ],
        [(0.009, 0.038), (0.008, 0.036), (0.006, 0.026), (0.003, 0.006)],
        n_seg=4, rect=aux_rects[4], up_hint=(1.0, 0.0, 0.0),
        side_smooth=True, cap_scale=0.55, super_power=0.45,
    )
    mb.add_loft_tube(
        "cloth_tail_1", "linen_cloth",
        [
            Vector((0.022, -0.010, 0.415)),
            Vector((0.052, -0.035, 0.295)),
            Vector((0.095, -0.048, 0.180)),
            Vector((0.132, -0.055, 0.095)),
        ],
        [(0.008, 0.032), (0.007, 0.030), (0.006, 0.022), (0.003, 0.006)],
        n_seg=4, rect=aux_rects[5], up_hint=(1.0, 0.0, 0.0),
        side_smooth=True, cap_scale=0.55, super_power=0.45,
    )

    # -----------------------------------------------------------------------
    # 5. ICONIC ARCHING BANDAGE-WRAPPED SCORPION TAIL & BROAD RAZOR CRESCENT SCYTHE BLADE!
    # -----------------------------------------------------------------------
    tail_pts = [
        Vector((-0.055,  0.125, 0.320)),  # tail root embedded in pelvis!
        Vector((-0.205,  0.165, 0.355)),
        Vector((-0.345,  0.175, 0.435)),
        Vector((-0.425,  0.155, 0.560)),  # wide dramatic left sweep!
        Vector((-0.415,  0.115, 0.695)),
        Vector((-0.335,  0.065, 0.805)),
        Vector((-0.210,  0.015, 0.878)),
        Vector((-0.065, -0.035, 0.918)),  # apex arching proudly overhead!
        Vector(( 0.075, -0.075, 0.928)),
        Vector(( 0.195, -0.105, 0.922)),  # tail tip meeting spiked scythe hilt!
    ]
    tail_rads = [0.046, 0.042, 0.039, 0.036, 0.033, 0.030, 0.027, 0.025, 0.023, 0.022]
    mb.add_loft_tube(
        "tail_body", "bandaged_tail", tail_pts, tail_rads, n_seg=8,
        rect=r_tail, up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
        uv_along_u=True,
    )
    # Barbed Gunmetal Scythe Collar Hilt + Swept Back-Spur!
    mb.add_loft_tube(
        "tail_guard", "steel_blade",
        [
            Vector((0.175, -0.100, 0.924)),
            Vector((0.232, -0.115, 0.922)),
            Vector((0.285, -0.128, 0.915)),
        ],
        [(0.022, 0.028), (0.024, 0.048), (0.018, 0.036)], n_seg=6,
        rect=blade_rects[6], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.45, super_power=0.65,
    )
    mb.add_loft_tube(
        "tail_barb", "steel_blade",
        [
            Vector((0.268, -0.122, 0.930)),
            Vector((0.215, -0.112, 0.968)),
            Vector((0.135, -0.095, 0.980)),
        ],
        [(0.010, 0.028), (0.008, 0.024), (0.003, 0.006)], n_seg=4,
        rect=blade_rects[7], up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.55,
        super_power=0.95, diamond_phase=True,
    )
    # MASSIVE BROAD RAZOR CRESCENT SCYTHE BLADE (ni = vertical blade width 0.068, bi = thin depth 0.012!)
    scythe_pts = [
        Vector((0.245, -0.118, 0.918)),
        Vector((0.335, -0.138, 0.914)),
        Vector((0.415, -0.155, 0.865)),
        Vector((0.460, -0.165, 0.785)),
        Vector((0.468, -0.168, 0.695)),  # deadly sweeping downward razor tip!
    ]
    mb.add_loft_tube(
        "tail_scythe", "steel_blade", scythe_pts,
        [(0.052, 0.014), (0.066, 0.014), (0.050, 0.011), (0.026, 0.007), (0.006, 0.003)],
        n_seg=4, rect=r_scythe, up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.72, super_power=0.95, diamond_phase=True,
    )

    # -----------------------------------------------------------------------
    # 6. PLANTED RIGHT ARM + 4-CLAWED HAND (Z=0.000!) & POISED LEFT STRIKE ARM!
    # -----------------------------------------------------------------------
    # Right Arm (-X side) driving straight into hand_r (`contact_components == 1`!)
    arm_r_pts = [
        Vector((-0.075, -0.020, 0.545)),  # shoulder root
        Vector((-0.135, -0.055, 0.455)),  # muscular bicep
        Vector((-0.158, -0.088, 0.345)),  # muscular forearm
        Vector((-0.132, -0.165, 0.205)),  # bandaged lower forearm
        Vector((-0.100, -0.242, 0.042)),  # wrist seated deeply inside hand_r!
    ]
    mb.add_loft_tube(
        "arm_r", "obsidian_muscle", arm_r_pts, [0.052, 0.050, 0.044, 0.036, 0.030], n_seg=8,
        rect=limb_rects[0], up_hint=(1.0, 0.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.92,
    )
    # Thick Ash-Grey Linen Bandage Wrap around right forearm!
    mb.add_loft_tube(
        "wrap_wrist_r", "linen_wrap",
        [Vector((-0.145, -0.132, 0.258)), Vector((-0.125, -0.180, 0.172)), Vector((-0.106, -0.222, 0.088))],
        [0.044, 0.041, 0.036], n_seg=8, rect=wrap_rects[0], up_hint=(1.0, 0.0, 0.0),
        side_smooth=True, cap_scale=0.35, super_power=0.92,
    )
    # Planted Right Palm squarely on Z = 0.000!
    mb.add_sphere(
        "hand_r", "obsidian_muscle", (-0.098, -0.250, 0.032), 0.048, segs=6, rings=3,
        rect=limb_rects[5], scale_xyz=(1.15, 1.10, 0.72), smooth=True, flat_bottom_z=0.0,
    )
    # 4 Splayed Razor Gunmetal Talons on Planted Right Hand gripping Z = 0.000!
    hr_claws = [
        ((-0.138, -0.252, 0.030), (-0.195, -0.278, 0.024), (-0.232, -0.295, 0.006)),  # outer thumb/pinky
        ((-0.118, -0.278, 0.032), (-0.145, -0.345, 0.024), (-0.160, -0.388, 0.005)),  # ring
        ((-0.085, -0.285, 0.032), (-0.078, -0.362, 0.025), (-0.072, -0.408, 0.005)),  # middle
        ((-0.056, -0.268, 0.030), (-0.015, -0.328, 0.022), ( 0.012, -0.365, 0.005)),  # inner index
    ]
    for ci, (p0, p1, p2) in enumerate(hr_claws):
        mb.add_loft_tube(
            f"claw_hr_{ci}", "steel_claw", [Vector(p0), Vector(p1), Vector(p2)],
            [0.016, 0.013, 0.004], n_seg=4, rect=claw_rects[ci],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.65,
            super_power=0.92, flat_bottom_z=0.0, diamond_phase=True,
        )

    # Left Arm (+X side) poised outward-and-down into a menacing curled assassin strike claw!
    arm_l_pts = [
        Vector((0.082, -0.028, 0.545)),  # left shoulder root
        Vector((0.185, -0.035, 0.568)),  # raised muscular deltoid/bicep
        Vector((0.285, -0.055, 0.525)),  # bent predatory elbow
        Vector((0.355, -0.095, 0.455)),  # forearm reaching forward-down
    ]
    mb.add_loft_tube(
        "arm_l", "obsidian_muscle", arm_l_pts, [0.048, 0.044, 0.038, 0.030], n_seg=8,
        rect=limb_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    # Ash-Grey Linen Bandage Wrap along left forearm/bicep!
    mb.add_loft_tube(
        "wrap_arm_l", "linen_wrap",
        [Vector((0.215, -0.040, 0.558)), Vector((0.285, -0.055, 0.525)), Vector((0.340, -0.085, 0.472))],
        [0.046, 0.043, 0.036], n_seg=8, rect=wrap_rects[1], up_hint=(0.0, 0.0, 1.0),
        side_smooth=True, cap_scale=0.35, super_power=0.92,
    )
    mb.add_sphere(
        "hand_l", "obsidian_muscle", (0.375, -0.115, 0.425), 0.038, segs=6, rings=3,
        rect=aux_rects[0], scale_xyz=(0.95, 0.85, 1.10), smooth=True,
    )
    # 4 Menacing Curled Hook Talons on Poised Left Strike Hand!
    hl_claws = [
        ((0.355, -0.125, 0.415), (0.328, -0.145, 0.378), (0.332, -0.148, 0.340)),  # curled thumb
        ((0.372, -0.138, 0.405), (0.382, -0.165, 0.352), (0.358, -0.162, 0.312)),  # index talon
        ((0.394, -0.125, 0.408), (0.422, -0.142, 0.355), (0.398, -0.135, 0.308)),  # middle talon
        ((0.402, -0.105, 0.415), (0.435, -0.112, 0.368), (0.418, -0.105, 0.325)),  # outer talon
    ]
    for ci, (p0, p1, p2) in enumerate(hl_claws):
        mb.add_loft_tube(
            f"claw_hl_{ci}", "steel_claw", [Vector(p0), Vector(p1), Vector(p2)],
            [0.013, 0.010, 0.003], n_seg=4, rect=claw_rects[4 + ci],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.65,
            super_power=0.92, diamond_phase=True,
        )

    # -----------------------------------------------------------------------
    # 7. WIDE CROUCHED MUSCULAR LEGS, BANDAGE WRAPS & GROUNDED 3-CLAWED FEET (Z = 0.000!)
    # -----------------------------------------------------------------------
    # Right Leg (-X back-wide crouched leg)
    leg_r_pts = [
        Vector((-0.075,  0.088, 0.325)),  # right hip
        Vector((-0.225,  0.050, 0.345)),  # bulging muscular thigh
        Vector((-0.342, -0.005, 0.285)),  # crouched knee
        Vector((-0.328,  0.045, 0.175)),  # muscular calf
        Vector((-0.362,  0.055, 0.068)),  # digitigrade ankle
    ]
    mb.add_loft_tube(
        "leg_r", "obsidian_muscle", leg_r_pts, [0.062, 0.068, 0.052, 0.042, 0.028], n_seg=8,
        rect=limb_rects[2], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    mb.add_loft_tube(
        "wrap_thigh_r", "linen_wrap",
        [Vector((-0.185, 0.060, 0.340)), Vector((-0.285, 0.022, 0.322))],
        [0.072, 0.066], n_seg=8, rect=wrap_rects[2], up_hint=(0.0, 0.0, 1.0),
        side_smooth=True, cap_scale=0.32, super_power=0.92,
    )
    mb.add_loft_tube(
        "wrap_shin_r", "linen_wrap",
        [Vector((-0.335, 0.048, 0.165)), Vector((-0.358, 0.054, 0.078))],
        [0.044, 0.036], n_seg=8, rect=wrap_rects[3], up_hint=(0.0, -1.0, 0.0),
        side_smooth=True, cap_scale=0.32, super_power=0.92,
    )
    # Grounded Right Paw + 3 Razor Claws on Z = 0.000!
    mb.add_loft_tube(
        "foot_r", "obsidian_muscle",
        [Vector((-0.365, 0.065, 0.042)), Vector((-0.378, 0.015, 0.026)), Vector((-0.392, -0.028, 0.022))],
        [(0.030, 0.032), (0.036, 0.026), (0.040, 0.022)], n_seg=6,
        rect=aux_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.55,
        super_power=0.88, flat_bottom_z=0.0,
    )
    fr_claws = [
        ((-0.415, -0.025, 0.022), (-0.455, -0.052, 0.018), (-0.478, -0.070, 0.004)),
        ((-0.392, -0.042, 0.022), (-0.415, -0.092, 0.018), (-0.428, -0.120, 0.004)),
        ((-0.365, -0.035, 0.022), (-0.365, -0.085, 0.018), (-0.362, -0.112, 0.004)),
    ]
    for ci, (p0, p1, p2) in enumerate(fr_claws):
        mb.add_loft_tube(
            f"claw_fr_{ci}", "steel_claw", [Vector(p0), Vector(p1), Vector(p2)],
            [0.015, 0.012, 0.004], n_seg=4, rect=claw_rects[8 + ci],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.65,
            super_power=0.92, flat_bottom_z=0.0, diamond_phase=True,
        )

    # Left Leg (+X forward-wide crouched leg)
    leg_l_pts = [
        Vector((0.035,  0.070, 0.328)),  # left hip
        Vector((0.155, -0.025, 0.370)),  # muscular crouched thigh
        Vector((0.252, -0.115, 0.315)),  # forward crouched knee
        Vector((0.268, -0.085, 0.185)),  # muscular calf
        Vector((0.302, -0.098, 0.068)),  # ankle
    ]
    mb.add_loft_tube(
        "leg_l", "obsidian_muscle", leg_l_pts, [0.060, 0.066, 0.052, 0.042, 0.028], n_seg=8,
        rect=limb_rects[3], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    mb.add_loft_tube(
        "wrap_thigh_l", "linen_wrap",
        [Vector((0.085, 0.030, 0.352)), Vector((0.165, -0.035, 0.368))],
        [0.068, 0.068], n_seg=8, rect=wrap_rects[4], up_hint=(0.0, 0.0, 1.0),
        side_smooth=True, cap_scale=0.32, super_power=0.92,
    )
    mb.add_loft_tube(
        "wrap_shin_l", "linen_wrap",
        [Vector((0.275, -0.088, 0.165)), Vector((0.298, -0.096, 0.078))],
        [0.044, 0.036], n_seg=8, rect=wrap_rects[5], up_hint=(0.0, -1.0, 0.0),
        side_smooth=True, cap_scale=0.32, super_power=0.92,
    )
    # Grounded Left Paw + 3 Razor Claws on Z = 0.000!
    mb.add_loft_tube(
        "foot_l", "obsidian_muscle",
        [Vector((0.300, -0.095, 0.042)), Vector((0.335, -0.135, 0.026)), Vector((0.368, -0.168, 0.022))],
        [(0.030, 0.032), (0.036, 0.026), (0.040, 0.022)], n_seg=6,
        rect=aux_rects[2], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.55,
        super_power=0.88, flat_bottom_z=0.0,
    )
    fl_claws = [
        ((0.355, -0.182, 0.022), (0.372, -0.232, 0.018), (0.382, -0.262, 0.004)),
        ((0.382, -0.172, 0.022), (0.422, -0.215, 0.018), (0.445, -0.238, 0.004)),
        ((0.392, -0.148, 0.022), (0.442, -0.172, 0.018), (0.468, -0.185, 0.004)),
    ]
    for ci, (p0, p1, p2) in enumerate(fl_claws):
        mb.add_loft_tube(
            f"claw_fl_{ci}", "steel_claw", [Vector(p0), Vector(p1), Vector(p2)],
            [0.015, 0.012, 0.004], n_seg=4, rect=claw_rects[11 + ci],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.65,
            super_power=0.92, flat_bottom_z=0.0, diamond_phase=True,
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
# Procedural 4 x 1024x1024 Obsidian Muscle, Weathered Linen & Brushed Gunmetal PBR Painter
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

    # Exact hushblade.jpg Palette: Sleek Matte-Obsidian Shadow-Flesh, Dusty Ash-Grey Linen & Dark Gunmetal Steel!
    OBS_DEEP   = np.array([0.042, 0.046, 0.056], dtype=np.float32)
    OBS_MID    = np.array([0.088, 0.095, 0.112], dtype=np.float32)
    OBS_HI     = np.array([0.165, 0.178, 0.205], dtype=np.float32)

    LINEN_DARK = np.array([0.245, 0.232, 0.220], dtype=np.float32)
    LINEN_MID  = np.array([0.445, 0.422, 0.398], dtype=np.float32)
    LINEN_HI   = np.array([0.625, 0.600, 0.568], dtype=np.float32)

    STEEL_DARK = np.array([0.095, 0.102, 0.118], dtype=np.float32)
    STEEL_MID  = np.array([0.245, 0.260, 0.292], dtype=np.float32)
    STEEL_EDGE = np.array([0.740, 0.775, 0.825], dtype=np.float32)

    alb = np.full((H, W, 3), OBS_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.48
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("obsidian_muscle", "obsidian_torso", "obsidian_helm"):
            n_big = _smooth_noise_2d(lu, lv, seed=13 + idx * 7, freq_u=5.0, freq_v=5.0, octaves=3)
            n_med = _smooth_noise_2d(lu, lv, seed=31 + idx * 7, freq_u=14.0, freq_v=8.0, octaves=3)
            h_m = 0.62 * n_big + 0.38 * n_med

            col = OBS_DEEP[None, None, :] * (1.0 - h_m[:, :, None]) + OBS_MID[None, None, :] * h_m[:, :, None]
            hi = np.clip((h_m - 0.52) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.58 * hi[:, :, None]) + OBS_HI[None, None, :] * (0.58 * hi[:, :, None])
            rough = np.full_like(lu, 0.46, dtype=np.float32) - 0.06 * hi
            metal = np.zeros_like(lu, dtype=np.float32)
            n_str = 1.15

            if rect.role == "obsidian_torso":
                # Sleek dark gunmetal V-chevron rib plates down front torso!
                in_chest = (np.abs(lu - 0.50) < 0.24) & (lv > 0.14) & (lv < 0.80)
                v_chev = lv + 0.42 * np.abs(lu - 0.50)
                plates = (0.5 + 0.5 * np.sin(2.0 * math.pi * v_chev * 6.5)) ** 2.6
                armor_m = np.where(in_chest, np.clip(plates * 1.1, 0.0, 1.0), 0.0)
                edge_hl = np.where(in_chest, (plates ** 6.0) * 0.55, 0.0)
                col = col * (1.0 - 0.68 * armor_m[:, :, None]) + STEEL_MID[None, None, :] * (0.68 * armor_m[:, :, None])
                col = col * (1.0 - edge_hl[:, :, None]) + STEEL_EDGE[None, None, :] * edge_hl[:, :, None]
                metal = np.clip(armor_m * 0.78, 0.0, 0.88)
                rough = rough * (1.0 - armor_m) + 0.28 * armor_m
                h_m = h_m + 0.75 * armor_m
                n_str = 2.0
            elif rect.role == "obsidian_helm":
                # Smooth sculpted matte-obsidian predator helmet (no bright stripe on crown!)
                col = OBS_DEEP[None, None, :] * (0.55 + 0.45 * (1.0 - n_big[:, :, None])) + OBS_MID[None, None, :] * (0.45 * n_big[:, :, None])
                metal = np.full_like(lu, 0.22, dtype=np.float32)
                rough = np.full_like(lu, 0.34, dtype=np.float32)
                n_str = 0.65

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h_m, 0.64, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.22, 0.62)
            orm[y0:y1, x0:x1, 2] = metal
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=n_str)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "bandaged_tail":
            # === OBSIDIAN MUSCULAR TAIL WRAPPED IN DIAGONAL WEATHERED ASH-GREY LINEN BANDAGES! ===
            n_big = _smooth_noise_2d(lu, lv, seed=67, freq_u=14.0, freq_v=6.0, octaves=4)
            weave = 0.5 + 0.25 * np.sin(2.0 * math.pi * lu * 68.0) + 0.25 * np.sin(2.0 * math.pi * lv * 36.0)
            spiral = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 6.5 + lv * 1.0) + 0.30 * n_big)
            wrap_m = np.clip((spiral - 0.54) / 0.10, 0.0, 1.0) * (lu > 0.10) * (lu < 0.96)
            b_fold = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 24.0 + lv * 4.0))

            obs_c = OBS_DEEP[None, None, :] * (1.0 - n_big[:, :, None]) + OBS_MID[None, None, :] * n_big[:, :, None]
            lin_h = 0.45 * n_big + 0.35 * b_fold + 0.20 * weave
            lin_c = LINEN_DARK[None, None, :] * (1.0 - lin_h[:, :, None]) + LINEN_HI[None, None, :] * lin_h[:, :, None]

            col = obs_c * (1.0 - wrap_m[:, :, None]) + lin_c * wrap_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.14 * lin_h * wrap_m, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.44 * (1.0 - wrap_m) + 0.88 * wrap_m
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.18 * n_big + 0.78 * wrap_m + 0.25 * b_fold * wrap_m, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("linen_wrap", "linen_cloth"):
            # === WEATHERED DUSTY ASH-GREY FRAYED LINEN WRAPS, SCARF COWL & TATTERED RIBBONS ===
            n_big = _smooth_noise_2d(lu, lv, seed=101 + idx * 5, freq_u=7.0, freq_v=7.0, octaves=4)
            weave = 0.5 + 0.25 * np.sin(2.0 * math.pi * lu * 48.0) + 0.25 * np.sin(2.0 * math.pi * lv * 48.0)
            if rect.role == "linen_wrap":
                # Subtle organic overlapping bandage folds (NOT high-contrast black/white zebra rings!)
                strips = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 5.0 + lv * 0.45) + 0.85 * n_big)
                crease = (1.0 - strips) ** 3.8
                h_l = 0.46 * n_big + 0.30 * strips + 0.24 * weave
            else:
                folds = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 3.5 + 1.8 * n_big)
                crease = (1.0 - folds) ** 2.6
                h_l = 0.46 * n_big + 0.34 * folds + 0.20 * weave

            col = LINEN_DARK[None, None, :] * (1.0 - h_l[:, :, None]) + LINEN_MID[None, None, :] * h_l[:, :, None]
            hi = np.clip((h_l - 0.50) / 0.50, 0.0, 1.0)
            col = col * (1.0 - 0.58 * hi[:, :, None]) + LINEN_HI[None, None, :] * (0.58 * hi[:, :, None])
            col = col * (1.0 - 0.24 * crease[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 - 0.24 * crease, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.88
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_l - 0.42 * crease, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("steel_blade", "steel_claw"):
            # === SLEEK DARK-GUNMETAL STEEL BLADES, SCYTHE & TALONS WITH CRISP NARROW SILVER EDGE GLINTS! ===
            n_m = _smooth_noise_2d(lu, lv, seed=149 + idx * 5, freq_u=14.0, freq_v=8.0, octaves=3)
            brush = _smooth_noise_2d(lu, lv, seed=173 + idx * 5, freq_u=38.0, freq_v=6.0, octaves=2)
            # Crisp narrow silver razor edge strictly along cutting spine (lv ≈ 0.25, 0.75) & honed tip!
            edge_w = np.maximum(
                np.exp(-(((lv - 0.25) / 0.045) ** 2)),
                np.exp(-(((lv - 0.75) / 0.045) ** 2)),
            )
            tip_w = np.clip((lu - 0.62) / 0.38, 0.0, 1.0) * 0.55
            gleam = np.clip(0.68 * edge_w + 0.45 * tip_w, 0.0, 1.0)

            col = STEEL_DARK[None, None, :] * (1.0 - n_m[:, :, None]) + STEEL_MID[None, None, :] * n_m[:, :, None]
            col = col * (1.0 - 0.72 * gleam[:, :, None]) + STEEL_EDGE[None, None, :] * (0.72 * gleam[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * gleam, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.32 - 0.14 * gleam, 0.16, 0.44)
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(0.28 * brush + 0.35 * edge_w, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "glow_eye":
            # === PURE WHITE-ICE GLOWING PREDATOR SLIT EYES! ===
            alb[y0:y1, x0:x1] = np.array([0.96, 0.98, 1.00], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.15
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.array([0.95, 0.98, 1.00], dtype=np.float32)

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
    bg_env.inputs["Color"].default_value = (0.50, 0.52, 0.56, 1.0)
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

    tgt = (0.0, 0.0, 0.48)
    _add_area_light(scene, "Key",  ( 1.55, -2.05, 2.35), tgt, 165.0, 1.7, (0.98, 0.99, 1.00))
    _add_area_light(scene, "Fill", (-1.90, -1.50, 1.35), tgt,  88.0, 2.0, (0.94, 0.96, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.85), tgt, 125.0, 1.4, (0.96, 0.98, 1.00))

    views = {
        "matched_3q": ((-0.38, -1.85, 0.56), (0.0, 0.0, 0.48), 50.0),
        "front":      (( 0.00, -1.92, 0.50), (0.0, 0.0, 0.48), 50.0),
        "side_back":  (( 1.35,  1.40, 0.65), (0.0, 0.0, 0.48), 50.0),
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

    # Import original `hushblade` from scenery/loop.glb on LEFT (-X)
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
        orig_obj.location = (-0.36 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.36, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.22)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 76.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 44.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.22), (0.0, 0.0, 1.22), vfov_deg=75.0)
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

    draw.rectangle([0, 0, W, HDR_H], fill=(26, 28, 36))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(168, 178, 196))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 248, 252), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(208, 212, 224), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(210, 222, 242), font=font_lbl)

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
        ("COLOR", row0, (98, 108, 128)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(38, 40, 48))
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
    obj, atlas, shells_info = build_hushblade_mesh()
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
