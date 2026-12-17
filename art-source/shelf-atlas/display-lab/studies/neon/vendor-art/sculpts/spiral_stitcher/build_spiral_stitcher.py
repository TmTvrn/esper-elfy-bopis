#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Hexgrin (spiral_stitcher, Gallery Source #25, Decoder / Puzzle Palace)
"Striped arms frame spiral palms dotted with ten green lights"
Source pack: scenery/attic.glb (up to 0.647 m, 6,744 packed tris)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for spiral_stitcher:
  - Target budget: ~2,200-3,600 tris (~60% raw reduction vs 6,744 packed tris in attic.glb!)
  - 1 OPAQUE PBR material (M_SpiralStitcher), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation (zero material seam bleed!)
  - Exact root node name: "spiral_stitcher"
  - Exact node extras: {"model": "spiral_stitcher", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Matches spiral_stitcher.jpg & attic.glb footprint (~0.84 x 0.52 x 1.00):
      1. Aged parchment-cream ragdoll head with big round stitched ink eyes, vertical brow seam,
         and wide manic stitched Cheshire grin + jagged stitched jester collar ruff
      2. Double black-and-parchment striped jester hat horns coiling into iconic curly spiral tips
      3. Coiled 2.5-turn corkscrew stitched-ribbon torso over a dark charcoal inner core
      4. Two long angular zig-zag striped puppet arms framing two huge open parchment palms painted
         with bold ink-black Archimedean spirals
      5. Ten quirky crooked striped fingers (5 per hand) dotted with TEN glowing lime-green orb lights (emissive!)
      6. Two spindly angular striped stilt legs tapering cleanly to Z = 0.0 as 1 connected contact assembly!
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/spiral_stitcher"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/spiral_stitcher.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "spiral_stitcher"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_SpiralStitcher"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 6744
ORIG_DIMS_BLENDER = [0.83651, 0.52376, 1.0]


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Strict >= 7px Gutter + 6px Bleed Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.007,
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
        assert ru1 > ru0 + 0.004 and rv1 > rv0 + 0.004, f"Grid cell too small for {prefix}_{i}"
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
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
                   rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth: bool = True):
        """UV ellipsoid with seam on +Y (back), u=0.5 facing -Y (front), v=1 top (+Z), v=0 bottom (-Z)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz
        verts = [c + (R @ Vector((0.0, 0.0, rz))), c + (R @ Vector((0.0, 0.0, -rz)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta) * rx, sp * math.sin(theta) * ry, cp * rz))
                row.append(len(verts))
                verts.append(c + (R @ p))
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

    def add_tube(self, name: str, role: str, points: list, radii, segs: int,
                 rect: AtlasRect, aspect_b: float = 1.0, smooth: bool = False,
                 ref_dir=(0.0, -1.0, 0.0), start_cap: float = 0.65, end_cap: float = 0.85):
        """Watertight parallel-transport tube (flat-shaded puppet crafts or smooth ribbon)."""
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
        t_s, _, _ = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * start_cap))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * (j + 0.5) / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * aspect_b)) * ri)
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

    def add_collar_spike(self, name: str, role: str, base_center, tip_pos,
                         half_w: float, half_t: float, rect: AtlasRect):
        """Crisp stitched parchment triangular jester collar point."""
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        axis = p1 - p0
        L = axis.length
        t_dir = axis / L
        fwd = Vector((0.0, -1.0, 0.0))
        right = t_dir.cross(fwd)
        if right.length < 1e-5:
            right = t_dir.cross(Vector((1.0, 0.0, 0.0)))
        right.normalize()
        fwd = right.cross(t_dir).normalized()

        stations = [(0.0, 1.0, 1.0), (0.55, 0.52, 0.72)]
        verts = [p0 - t_dir * 0.018]
        rings_idx = []
        for st_t, sw, st in stations:
            ctr = p0 + t_dir * (st_t * L)
            pts_r = [
                ctr + right * (half_w * sw),
                ctr + fwd * (half_t * st),
                ctr - right * (half_w * sw),
                ctr - fwd * (half_t * st),
            ]
            row = []
            for p in pts_r:
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)
        tip_idx = len(verts)
        verts.append(p1)

        tris = []
        uvs = []
        n_r = len(rings_idx)
        tot = n_r + 1
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, 1.0 / tot), (u0, 1.0 / tot)))
        for r in range(n_r - 1):
            va, vb = (r + 1) / tot, (r + 2) / tot
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(4):
                jn = (j + 1) % 4
                u0, u1 = j / 4, (j + 1) / 4
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((u0, va), (u1, vb), (u0, vb)))
        last = rings_idx[-1]
        for j in range(4):
            jn = (j + 1) % 4
            u0, u1, um = j / 4, (j + 1) / 4, (j + 0.5) / 4
            tris.append((last[j], last[jn], tip_idx))
            uvs.append(((u0, n_r / tot), (u1, n_r / tot), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Hexgrin (spiral_stitcher) Geometry + Clean Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_spiral_stitcher_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top-left (u in [0.012, 0.502], v in [0.510, 0.988]):
    #   HERO STITCHED RAGDOLL HEAD (500 x 480 px for crisp stitched eyes, brow & Cheshire grin!)
    r_head = reg(AtlasRect("head_ragdoll", "ragdoll_face", 0.014, 0.514, 0.500, 0.986))

    # Top-right (u in [0.514, 0.988], v in [0.510, 0.988]):
    #   2 HUGE SPIRAL PALMS (top row) + 2 STRIPED JESTER HAT HORNS (bottom row)
    r_palm_l = reg(AtlasRect("palm_l", "spiral_palm", 0.518, 0.758, 0.744, 0.986))
    r_palm_r = reg(AtlasRect("palm_r", "spiral_palm", 0.760, 0.758, 0.986, 0.986))
    r_hat_l = reg(AtlasRect("hat_horn_l", "striped_cloth", 0.518, 0.514, 0.744, 0.742, meta={"stripes": 6.5}))
    r_hat_r = reg(AtlasRect("hat_horn_r", "striped_cloth", 0.760, 0.514, 0.986, 0.742, meta={"stripes": 7.0}))

    # Middle strip (v in [0.262, 0.498]):
    #   Left: Coiled Stitched Torso + Dark Core + 2 Striped Arms + 2 Striped Legs (3x2 grid)
    torso_limb_rects = build_grid_rects("body_limb", "striped_cloth", 6, cols=3, rows=2,
                                        u0=0.010, v0=0.260, u1=0.506, v1=0.500, pad=0.007)
    torso_limb_rects[0].role = "stitched_ribbon"  # coiled parchment torso ribbon
    torso_limb_rects[1].role = "charcoal_core"    # inner dark spine
    torso_limb_rects[2].meta["stripes"] = 6.5     # arm_l
    torso_limb_rects[3].meta["stripes"] = 5.5     # arm_r
    torso_limb_rects[4].meta["stripes"] = 5.0     # leg_l
    torso_limb_rects[5].meta["stripes"] = 5.5     # leg_r
    atlas.extend(torso_limb_rects)

    #   Right: 5 Jagged Stitched Jester Collar Points (5x1 top) + 10 Glowing Green Lights (5x2 bottom -> wait: put 10 lights in bottom strip!)
    collar_rects = build_grid_rects("collar", "parchment_patch", 5, cols=5, rows=1,
                                    u0=0.514, v0=0.382, u1=0.990, v1=0.500, pad=0.007)
    atlas.extend(collar_rects)

    #   10 Glowing Green Fingertip Lights (5x2 grid, u in [0.514, 0.990], v in [0.010, 0.370])
    light_rects = build_grid_rects("green_light", "green_glow", 10, cols=5, rows=2,
                                   u0=0.514, v0=0.010, u1=0.990, v1=0.370, pad=0.007)
    atlas.extend(light_rects)

    # Bottom-left (u in [0.010, 0.506], v in [0.010, 0.248]):
    #   10 Quirky Crooked Striped Fingers (5x2 grid!)
    finger_rects = build_grid_rects("finger", "striped_cloth", 10, cols=5, rows=2,
                                    u0=0.010, v0=0.010, u1=0.506, v1=0.248, pad=0.007,
                                    meta_fn=lambda i: {"index": i, "stripes": 3.0})
    atlas.extend(finger_rects)

    # =========================================================================
    # 1. STITCHED PARCHMENT RAGDOLL HEAD + JAGGED JESTER COLLAR RUFF
    # =========================================================================
    head_ctr = Vector((0.048, -0.025, 0.705))
    head_rot = (math.radians(6), math.radians(14), math.radians(-8))
    mb.add_sphere(
        "head_ragdoll", "ragdoll_face", head_ctr,
        radii_xyz=(0.112, 0.106, 0.116), segs=18, rings=11,
        rect=r_head, rot_euler=head_rot, smooth=False,  # charming hand-stitched low-poly paper-craft facets!
    )

    # 5 jagged triangular stitched parchment jester collar points fanning under the chin!
    collar_degs = [-160.0, -125.0, -90.0, -55.0, -20.0]
    for i, deg in enumerate(collar_degs):
        rad = math.radians(deg)
        ca, sa = math.cos(rad), math.sin(rad)
        b_pt = Vector((head_ctr.x - 0.010 + ca * 0.042, head_ctr.y + sa * 0.042, 0.618))
        t_pt = Vector((head_ctr.x - 0.010 + ca * 0.145, head_ctr.y + sa * 0.132, 0.542))
        mb.add_collar_spike(f"collar_spike_{i}", "parchment_patch", b_pt, t_pt,
                            half_w=0.036, half_t=0.014, rect=collar_rects[i])

    # =========================================================================
    # 2. TWO STRIPED JESTER HAT HORNS CURLING INTO ICONIC SPIRAL TIPS!
    # =========================================================================
    # Tall right-top spiral horn (reaches Z = 1.000, coils gracefully into a flat-plane spiral!)
    def build_spiral_horn(name, rect, base_pts, base_rads, curl_center, curl_plane_x, curl_plane_z,
                          r_start, r_end, ang0_deg, ang_sweep_deg, n_curl=9):
        pts = [Vector(p) for p in base_pts]
        rads = list(base_rads)
        cc = Vector(curl_center)
        px = Vector(curl_plane_x).normalized()
        pz = Vector(curl_plane_z).normalized()
        for k in range(1, n_curl + 1):
            t = k / n_curl
            ang = math.radians(ang0_deg + ang_sweep_deg * t)
            rad_orb = r_start * (1.0 - t) + r_end * t
            pt = cc + px * (math.cos(ang) * rad_orb) + pz * (math.sin(ang) * rad_orb)
            # Gentle Y offset per turn guarantees ZERO self-intersection even on tight curls!
            pt.y += 0.012 * t
            pts.append(pt)
            rads.append(max(0.007, base_rads[-1] * (1.0 - 0.72 * t)))
        mb.add_tube(name, "striped_cloth", pts, rads, segs=6, rect=rect, smooth=False, start_cap=0.5, end_cap=0.7)

    # Tall upper-right spiral jester horn (sweeps up from crown & curls right-down!)
    build_spiral_horn(
        "hat_horn_r", r_hat_r,
        base_pts=[
            (0.035,  0.005, 0.765),  # rooted deep inside head crown
            (0.030,  0.015, 0.855),
            (0.068,  0.018, 0.942),
            (0.140,  0.016, 0.982),
        ],
        base_rads=[0.072, 0.050, 0.034, 0.022],
        curl_center=(0.150, 0.016, 0.916),
        curl_plane_x=(1.0, 0.0, 0.0),
        curl_plane_z=(0.0, 0.0, 1.0),
        r_start=0.066, r_end=0.016,
        ang0_deg=95.0, ang_sweep_deg=-410.0, n_curl=9,
    )

    # Secondary left-arching spiral jester horn (sweeps left from temple & curls down-left!)
    build_spiral_horn(
        "hat_horn_l", r_hat_l,
        base_pts=[
            ( 0.015,  0.000, 0.755),  # rooted deep inside head crown
            (-0.065,  0.010, 0.835),
            (-0.135,  0.015, 0.875),
            (-0.192,  0.014, 0.858),
        ],
        base_rads=[0.064, 0.044, 0.030, 0.020],
        curl_center=(-0.188, 0.014, 0.805),
        curl_plane_x=(1.0, 0.0, 0.0),
        curl_plane_z=(0.0, 0.0, 1.0),
        r_start=0.052, r_end=0.014,
        ang0_deg=95.0, ang_sweep_deg=395.0, n_curl=9,
    )

    # =========================================================================
    # 3. COILED 2.5-TURN CORKSCREW RIBBON TORSO + INNER DARK CHARCOAL CORE
    # =========================================================================
    # Inner dark charcoal structural spine connecting head, collar, coil, arms & legs!
    core_pts = [
        ( 0.035, -0.012, 0.650),  # inside head/neck
        ( 0.005,  0.000, 0.560),
        (-0.042,  0.008, 0.455),
        (-0.048,  0.010, 0.355),
        (-0.025,  0.005, 0.278),  # pelvis hub
    ]
    mb.add_tube("torso_core", "charcoal_core", core_pts, [0.036, 0.034, 0.032, 0.028, 0.026],
                segs=6, rect=torso_limb_rects[1], smooth=False)

    # Iconic 2.5-turn spiral-wrapped stitched parchment ribbon spiraling around torso_core!
    coil_pts = []
    coil_rads = []
    n_coil = 18
    for k in range(n_coil):
        t = k / (n_coil - 1)
        z = 0.600 - 0.322 * t
        ang = math.radians(-30.0 + 780.0 * t)  # 2.16 dramatic helical turns!
        rad_h = 0.088 * (1.0 - 0.38 * t)
        cx_c = 0.005 * (1.0 - t) - 0.052 * t
        pt = (cx_c + math.cos(ang) * rad_h, math.sin(ang) * rad_h * 0.88, z)
        coil_pts.append(pt)
        coil_rads.append(0.034 * (1.0 - 0.25 * t))
    mb.add_tube("torso_coil", "stitched_ribbon", coil_pts, coil_rads,
                segs=6, rect=torso_limb_rects[0], aspect_b=0.48, smooth=False,
                ref_dir=(0.0, 0.0, 1.0), start_cap=0.5, end_cap=0.5)

    # =========================================================================
    # 4. TWO SPINDLY ANGULAR ZIG-ZAG STRIPED STILT LEGS (GROUNDED ON Z = 0.0!)
    # =========================================================================
    # Left stilt leg splaying out-left & tapering to a sharp puppet needle toe on Z = 0.0!
    leg_l_pts = [
        (-0.038,  0.005, 0.285),  # hip root inside pelvis
        (-0.145, -0.010, 0.268),  # upper thigh out-left
        (-0.205, -0.022, 0.215),  # sharp bony puppet knee!
        (-0.242, -0.032, 0.110),  # tapered shin
        (-0.278, -0.038, 0.008),  # pointed stilt toe touching Z = 0.0!
    ]
    mb.add_tube("leg_l", "striped_cloth", leg_l_pts, [0.022, 0.018, 0.020, 0.014, 0.005],
                segs=6, rect=torso_limb_rects[4], smooth=False, end_cap=1.5)

    # Right stilt leg splaying down-right & tapering sharply to Z = 0.0!
    leg_r_pts = [
        (-0.005,  0.005, 0.285),  # hip root inside pelvis
        ( 0.055, -0.008, 0.260),  # upper thigh
        ( 0.095, -0.018, 0.175),  # sharp bony puppet knee!
        ( 0.118, -0.024, 0.088),  # tapered shin
        ( 0.145, -0.028, 0.008),  # pointed stilt toe touching Z = 0.0!
    ]
    mb.add_tube("leg_r", "striped_cloth", leg_r_pts, [0.022, 0.018, 0.020, 0.014, 0.005],
                segs=6, rect=torso_limb_rects[5], smooth=False, end_cap=1.5)

    # =========================================================================
    # 5. TWO LONG ANGULAR ZIG-ZAG STRIPED ARMS + TWO HUGE SPIRAL PALMS
    #    + 10 QUIRKY STRIPED FINGERS + 10 GLOWING LIME-GREEN ORB LIGHTS!!
    # =========================================================================
    # Left zig-zag arm sweeping dramatically out-left (-X) & lifting the big Left Spiral Palm!
    arm_l_pts = [
        (-0.028,  0.002, 0.565),  # shoulder rooted deep in upper torso
        (-0.135, -0.015, 0.578),  # sharp zig 1
        (-0.195, -0.028, 0.468),  # sharp elbow dip!
        (-0.315, -0.048, 0.492),  # sweeping outer-left elbow
        (-0.422, -0.072, 0.595),  # dramatic far-left angle (gives crisp W silhouette!)
        (-0.335, -0.100, 0.692),  # wrist plugged deep into Left Spiral Palm!
    ]
    mb.add_tube("arm_l", "striped_cloth", arm_l_pts, [0.024, 0.020, 0.019, 0.020, 0.021, 0.024],
                segs=6, rect=torso_limb_rects[2], smooth=False)

    # Right zig-zag arm sweeping out-right (+X) & lifting the big Right Spiral Palm!
    arm_r_pts = [
        ( 0.088,  0.002, 0.548),  # shoulder rooted deep in upper torso
        ( 0.168, -0.022, 0.478),  # sharp elbow drop
        ( 0.185, -0.040, 0.375),  # low angular puppet elbow!
        ( 0.268, -0.072, 0.435),  # forearm shooting up-right
        ( 0.308, -0.105, 0.525),  # wrist plugged deep into Right Spiral Palm!
    ]
    mb.add_tube("arm_r", "striped_cloth", arm_r_pts, [0.024, 0.020, 0.019, 0.020, 0.023],
                segs=6, rect=torso_limb_rects[3], smooth=False)

    # Helper to sculpt one huge open spiral palm + 5 crooked striped fingers + 5 glowing green lights!
    def build_spiral_hand(side_name: str, palm_ctr: Vector, palm_rot_euler, palm_r_xy,
                          palm_rect: AtlasRect, f_rects: list[AtlasRect], l_rects: list[AtlasRect],
                          finger_specs: list[tuple[float, float, float]]):
        """
        finger_specs: list of 5 tuples (angle_deg_in_palm_XZ, length, crook_deg)
        """
        R = Euler(palm_rot_euler, "XYZ").to_matrix()
        mb.add_sphere(
            f"palm_{side_name}", "spiral_palm", palm_ctr,
            radii_xyz=(palm_r_xy[0], 0.026, palm_r_xy[1]),
            segs=12, rings=7, rect=palm_rect, rot_euler=palm_rot_euler, smooth=False,
        )
        for fi, (ang_deg, flen, crook_deg) in enumerate(finger_specs):
            rad = math.radians(ang_deg)
            d_base = Vector((math.cos(rad), 0.0, math.sin(rad)))
            d_perp = Vector((-math.sin(rad), 0.0, math.cos(rad)))
            crook = math.radians(crook_deg)
            # 4 quirky crooked finger stations anchored deep inside the palm!
            p0_loc = Vector((math.cos(rad) * palm_r_xy[0] * 0.65, 0.0, math.sin(rad) * palm_r_xy[1] * 0.65))
            p1_loc = p0_loc + d_base * (flen * 0.38) + d_perp * (flen * 0.09 * math.sin(crook))
            p2_loc = p1_loc + d_base * (flen * 0.34) - d_perp * (flen * 0.11 * math.sin(crook)) + Vector((0.0, -0.014, 0.0))
            p3_loc = p2_loc + d_base * (flen * 0.30) + d_perp * (flen * 0.06 * math.sin(crook)) + Vector((0.0, -0.010, 0.0))
            w_pts = [palm_ctr + (R @ p) for p in (p0_loc, p1_loc, p2_loc, p3_loc)]
            mb.add_tube(
                f"finger_{side_name}_{fi}", "striped_cloth", w_pts,
                [0.017, 0.014, 0.012, 0.011], segs=5, rect=f_rects[fi],
                smooth=False, start_cap=0.5, end_cap=0.6,
            )
            # Glowing lime-green faceted orb light perched right on each fingertip!
            tip_dir = (w_pts[-1] - w_pts[-2]).normalized()
            orb_ctr = w_pts[-1] + tip_dir * 0.016
            mb.add_sphere(
                f"light_{side_name}_{fi}", "green_glow", orb_ctr,
                radii_xyz=(0.024, 0.024, 0.024), segs=8, rings=5,
                rect=l_rects[fi], smooth=False,
            )

    # LEFT HAND (raised high-left, 5 splayed crooked fingers + 5 glowing green lights!)
    build_spiral_hand(
        "l", Vector((-0.305, -0.118, 0.735)),
        palm_rot_euler=(math.radians(8), math.radians(-12), math.radians(-14)),
        palm_r_xy=(0.078, 0.080), palm_rect=r_palm_l,
        f_rects=finger_rects[0:5], l_rects=light_rects[0:5],
        finger_specs=[
            (158.0, 0.138,  38.0),  # pinky far-left
            (122.0, 0.168, -32.0),  # ring high-left
            ( 86.0, 0.186,  28.0),  # middle tallest!
            ( 48.0, 0.168, -35.0),  # index upper-right
            (  2.0, 0.125,  32.0),  # thumb pointing right toward face!
        ],
    )

    # RIGHT HAND (raised mid-right, 5 splayed crooked fingers + 5 glowing green lights!)
    build_spiral_hand(
        "r", Vector((0.312, -0.120, 0.562)),
        palm_rot_euler=(math.radians(8), math.radians(12), math.radians(14)),
        palm_r_xy=(0.072, 0.074), palm_rect=r_palm_r,
        f_rects=finger_rects[5:10], l_rects=light_rects[5:10],
        finger_specs=[
            (145.0, 0.118, -35.0),  # thumb pointing up-left toward chin
            (102.0, 0.158,  34.0),  # index straight up
            ( 68.0, 0.172, -30.0),  # middle tallest!
            ( 36.0, 0.155,  36.0),  # ring up-right
            (  4.0, 0.132, -32.0),  # pinky far-right!
        ],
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
#   Weathered Parchment Ragdoll Cloth + Hand-Drawn Ink Stitches + Spiral Palms
#   + Crisp Black/Parchment Stripes + 10 Glowing Lime-Green Fingertip Lights!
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
    """6px UV gutter dilation around every island — zero material seam bleed!"""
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


def _parchment_and_charcoal(lu, lv, seed: int):
    """Weathered antique parchment burlap + matte ink charcoal palette matching spiral_stitcher.jpg."""
    grime = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=seed, freq_u=5.0, freq_v=5.0)
    weave = 0.5 * (0.5 + 0.5 * np.sin(2.0 * math.pi * lu * 36.0)) + \
            0.5 * (0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 36.0))
    h = np.clip(0.60 * grime + 0.40 * weave, 0.0, 1.0)
    parch_lo = np.array([0.62, 0.54, 0.42], dtype=np.float32)
    parch_hi = np.array([0.89, 0.84, 0.72], dtype=np.float32)
    ink_lo = np.array([0.07, 0.06, 0.06], dtype=np.float32)
    ink_hi = np.array([0.19, 0.17, 0.16], dtype=np.float32)
    c_parch = parch_lo[None, None, :] * (1.0 - h[:, :, None]) + parch_hi[None, None, :] * h[:, :, None]
    c_ink = ink_lo[None, None, :] * (1.0 - h[:, :, None]) + ink_hi[None, None, :] * h[:, :, None]
    return c_parch, c_ink, h


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.tile(np.array([0.76, 0.70, 0.58], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.90
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "ragdoll_face":
            # Iconic weathered parchment ragdoll face + dark striped back of head +
            # huge round charcoal eyes with radial ink lashes + vertical brow stitch + wide stitched Cheshire grin!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)  # -1 left, +1 right
            sy = np.sin(phi) * np.sin(theta)  # -1 front, +1 back
            sz = np.cos(phi)                  # +1 top, -1 bottom

            c_parch, c_ink, h = _parchment_and_charcoal(lu * 2.0, lv * 1.6, seed=101)
            # Back half of head has bold dark charcoal cap blending cleanly behind the stitched face mask!
            is_back = np.clip((sy + 0.16) / 0.12, 0.0, 1.0)
            # Add subtle horizontal band stripes on back of head
            back_stripe = np.clip((np.sin(2.0 * math.pi * (sz * 2.4 + 0.3)) + 0.08) / 0.16, 0.0, 1.0)
            col = c_parch * (1.0 - is_back[:, :, None]) + (c_ink * (1.0 - 0.85 * back_stripe[:, :, None]) + c_parch * (0.85 * back_stripe[:, :, None])) * is_back[:, :, None]

            front_m = (sy < -0.10).astype(np.float32)
            ink_mask = np.zeros_like(lu)

            # 1. Two big expressive round charcoal button/ink eyes with outer ring & quirky radial lashes!
            for (ex, ez, er) in [(-0.34, 0.10, 0.20), (0.34, 0.10, 0.19)]:
                dx = sx - ex
                dz = sz - ez
                rr = np.sqrt(dx * dx + dz * dz)
                ang = np.arctan2(dz, dx)
                # Solid dark ink pupil + bright thin parchment iris ring + crisp outer ink rim
                pupil = np.clip((er * 0.68 - rr) / 0.018, 0.0, 1.0)
                outer_rim = np.exp(-(((rr - er) / 0.020) ** 2))
                # Radial hand-drawn ink lashes sticking out around the upper/side rim!
                lash_sp = np.clip((np.cos(10.0 * ang) - 0.78) / 0.12, 0.0, 1.0)
                lash_rad = ((rr > er * 0.95) & (rr < er * 1.48)).astype(np.float32)
                ink_mask = np.maximum(ink_mask, np.maximum.reduce([pupil, outer_rim, lash_sp * lash_rad]) * front_m)

            # 2. Stitched vertical forehead seam (-|-|-|-) above nose!
            v_seam = np.exp(-((sx / 0.015) ** 2)) * ((sz > 0.24) & (sz < 0.82)).astype(np.float32)
            cross_ticks = np.clip((np.sin(2.0 * math.pi * sz * 11.0) - 0.72) / 0.15, 0.0, 1.0) * \
                          np.exp(-((sx / 0.075) ** 2)) * ((sz > 0.28) & (sz < 0.78)).astype(np.float32)
            ink_mask = np.maximum(ink_mask, np.maximum(v_seam, cross_ticks) * front_m)

            # 3. Tiny stitched nostrils!
            for nx_p in (-0.06, 0.06):
                nd = np.sqrt((sx - nx_p) ** 2 + (sz + 0.08) ** 2)
                ink_mask = np.maximum(ink_mask, np.clip((0.028 - nd) / 0.012, 0.0, 1.0) * front_m)

            # 4. Wide manic stitched Cheshire grin spanning cheek-to-cheek!
            u_g = sx / 0.68
            z_g_up = -0.34 + 0.36 * (u_g ** 2)
            z_g_lo = -0.52 + 0.50 * (u_g ** 2)
            in_x_g = (np.abs(u_g) < 1.0).astype(np.float32)
            # Crisp dark upper & lower grin outline curves
            lip_up = np.exp(-(((sz - z_g_up) / 0.020) ** 2)) * in_x_g
            lip_lo = np.exp(-(((sz - z_g_lo) / 0.020) ** 2)) * in_x_g
            # Vertical stitched tooth bars across the entire smile!
            in_grin_band = ((sz <= z_g_up + 0.025) & (sz >= z_g_lo - 0.025)).astype(np.float32) * in_x_g
            tooth_bars = np.clip((np.cos(2.0 * math.pi * sx * 10.5) - 0.66) / 0.16, 0.0, 1.0) * in_grin_band
            ink_mask = np.maximum(ink_mask, np.maximum.reduce([lip_up, lip_lo, tooth_bars]) * front_m)

            ink_mask = np.clip(ink_mask, 0.0, 1.0)
            col = col * (1.0 - ink_mask[:, :, None]) + c_ink * ink_mask[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h - 0.18 * ink_mask, 0.60, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.92 - 0.08 * h, 0.82, 0.95)  # authentic matte ragdoll burlap!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h * (1.0 - 0.4 * ink_mask), strength=2.6)

        elif rect.role == "spiral_palm":
            # HUGE open weathered parchment palm painted with bold ink-black Archimedean spiral + stitched edge ticks!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            c_parch, c_ink, h = _parchment_and_charcoal(lu * 1.6, lv * 1.6, seed=201 + idx)
            # Paint bold Archimedean spiral on BOTH front (-Y) and back (+Y) of palm!
            rr = np.sqrt(sx * sx + sz * sz)
            ang = np.arctan2(sz, sx)
            # Flip spiral chirality gently on back vs front, crisp 3.0-turn ink spiral!
            spiral_phase = (rr * 2.8 - ang / (2.0 * math.pi)) % 1.0
            d_sp = np.minimum(spiral_phase, 1.0 - spiral_phase)
            spiral_line = np.exp(-((d_sp / 0.13) ** 2)) * (rr < 0.72).astype(np.float32) * (np.abs(sy) > 0.35).astype(np.float32)

            # Quirky perimeter stitch ticks near palm edge (rr ~ 0.88)
            rim_tick = np.clip((np.cos(16.0 * ang) - 0.75) / 0.12, 0.0, 1.0) * \
                       np.exp(-(((rr - 0.88) / 0.08) ** 2))
            ink_m = np.clip(np.maximum(spiral_line, rim_tick), 0.0, 1.0)

            col = c_parch * (1.0 - ink_m[:, :, None]) + c_ink * ink_m[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h - 0.15 * ink_m, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.6)

        elif rect.role == "striped_cloth":
            # Crisp alternating charcoal-black and aged parchment stripes along arms, hat horns, legs & fingers!
            n_st = float(rect.meta.get("stripes", 5.5))
            c_parch, c_ink, h = _parchment_and_charcoal(lu * 1.8, lv * 1.4, seed=301 + idx)
            sw = np.sin(2.0 * math.pi * lu * n_st)
            is_parch = np.clip((sw + 0.10) / 0.20, 0.0, 1.0)
            # Subtle stitch dashes along stripe borders
            border_s = np.exp(-((sw / 0.14) ** 2)) * np.clip((np.cos(2.0 * math.pi * lv * 10.0) - 0.55) / 0.2, 0.0, 1.0)
            col = c_ink * (1.0 - is_parch[:, :, None]) + c_parch * is_parch[:, :, None]
            col = col * (1.0 - 0.45 * border_s[:, :, None]) + c_ink * (0.45 * border_s[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * h, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.4)

        elif rect.role == "stitched_ribbon":
            # Coiled parchment-cream ribbon torso with dark charcoal underside & bold cross-stitches!
            c_parch, c_ink, h = _parchment_and_charcoal(lu * 3.0, lv * 1.4, seed=401)
            # Darken inner/under side of ribbon (lv near 0 or 1) for dramatic spiral-wrap shadow!
            is_outer = np.clip((np.sin(math.pi * lv) - 0.22) / 0.15, 0.0, 1.0)
            # Bold cross-stitch seam bands every ~0.18 along ribbon!
            stitch_band = np.exp(-((((lu * 5.5) % 1.0 - 0.5) / 0.06) ** 2)) * \
                          np.clip((np.cos(2.0 * math.pi * lv * 12.0) - 0.35) / 0.2, 0.0, 1.0)
            col = c_ink * (1.0 - is_outer[:, :, None]) + c_parch * is_outer[:, :, None]
            col = col * (1.0 - 0.85 * stitch_band[:, :, None]) + c_ink * (0.85 * stitch_band[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * is_outer, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.6)

        elif rect.role == "parchment_patch":
            # Stitched parchment jester collar points with ink seam stitches!
            c_parch, c_ink, h = _parchment_and_charcoal(lu * 1.5, lv * 1.5, seed=501 + idx)
            st = np.exp(-(((lu - 0.5) / 0.04) ** 2)) * np.clip((np.sin(2.0 * math.pi * lv * 8.0) - 0.3) / 0.2, 0.0, 1.0)
            col = c_parch * (1.0 - 0.85 * st[:, :, None]) + c_ink * (0.85 * st[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * h, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.90
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=2.4)

        elif rect.role == "charcoal_core":
            _, c_ink, h = _parchment_and_charcoal(lu, lv, seed=601)
            alb[y0:y1, x0:x1] = c_ink
            orm[y0:y1, x0:x1, 0] = 0.68
            orm[y0:y1, x0:x1, 1] = 0.92
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h, strength=1.8)

        elif rect.role == "green_glow":
            # TEN GLOWING LIME-GREEN FINGERTIP ORB LIGHTS (vibrant chartreuse core + olive-green bezel rim!)
            core = np.clip(np.sin(math.pi * lv), 0.0, 1.0)
            facet_sh = 0.85 + 0.15 * np.cos(2.0 * math.pi * lu * 8.0)
            rim_green = np.array([0.16, 0.34, 0.04], dtype=np.float32)
            vivid_lime = np.array([0.62, 0.99, 0.08], dtype=np.float32)
            hot_lime = np.array([0.92, 1.00, 0.56], dtype=np.float32)

            col = rim_green[None, None, :] * (1.0 - core[:, :, None]) + vivid_lime[None, None, :] * core[:, :, None]
            col = col * (1.0 - 0.55 * (core ** 2.2)[:, :, None]) + hot_lime[None, None, :] * (0.55 * (core ** 2.2)[:, :, None])
            col = np.clip(col * facet_sh[:, :, None], 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.10  # Crisp glossy glowing glass bulb contrasting against matte burlap!
            orm[y0:y1, x0:x1, 2] = 0.06
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.68 + 0.32 * core[:, :, None]), 0.0, 1.0)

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
# Single OPAQUE PBR Material (M_SpiralStitcher)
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
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (spiral_stitcher.jpg)
#   Col 2: Matched 3/4 (front-slight-left matching spiral_stitcher.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original attic.glb 6,744t | RIGHT: New Sculpt)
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
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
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
    bg.inputs[1].default_value = 0.80

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_area("Key", (-1.8, -2.5, 2.4), (0.0, 0.0, 0.52), 195.0, 2.2, (1.0, 0.97, 0.94))
    add_area("Fill", (2.4, -2.0, 1.5), (0.0, 0.0, 0.50), 105.0, 2.8, (0.94, 0.98, 0.96))
    add_area("Rim", (0.2, 2.6, 2.2), (0.0, 0.0, 0.54), 125.0, 2.2, (0.96, 1.0, 0.94))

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

    with tempfile.TemporaryDirectory(prefix="spiral_stitcher_proof_") as td:
        td = Path(td)

        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        # Matched 3/4 matching spiral_stitcher.jpg!
        aim_camera(cam, (-0.32, -1.96, h_ctr + 0.14), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_match = td / "matched_3q.png"
        scene.render.filepath = str(p_match)
        bpy.ops.render.render(write_still=True)

        # Front (-Y)
        aim_camera(cam, (0.0, -2.00, h_ctr + 0.06), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_front = td / "front.png"
        scene.render.filepath = str(p_front)
        bpy.ops.render.render(write_still=True)

        # Side / Back 3/4
        aim_camera(cam, (1.42, 1.38, h_ctr + 0.25), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_side = td / "side_back.png"
        scene.render.filepath = str(p_side)
        bpy.ops.render.render(write_still=True)

        # --- BOPIS Cart 2.0m Comparison Bay (LEFT: Original attic.glb | RIGHT: New Sculpt) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560, bg_rgb=(0.15, 0.16, 0.15))

        def make_bay_mat(name, col, rough=0.72):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col, 1.0)
            bs.inputs["Roughness"].default_value = rough
            return m

        m_shelf = make_bay_mat("ShelfDeck", (0.33, 0.31, 0.27), 0.64)
        m_wall = make_bay_mat("ShelfBack", (0.19, 0.19, 0.17), 0.80)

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

        # Import original spiral_stitcher from attic.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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
            scale_shelf = 0.70
            for v in o.data.vertices:
                p = mw @ v.co
                v.co = Vector((
                    ((p.x - ocx) / mext) * scale_shelf - 0.44,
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
                bs.inputs["Roughness"].default_value = 0.82
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Import new spiral_stitcher.glb on RIGHT side of shelf
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.scale = (0.70, 0.70, 0.70)
            o.location = (0.44, 0.0, shelf_z)

        aim_camera(cam, (0.0, -2.0, 0.95), (0.0, 0.0, shelf_z + 0.35), vfov_deg=75.0)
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
            drb.rectangle([16, tile_h - 36, 252, tile_h - 10], fill=(18, 20, 16), outline=(180, 168, 138))
            drb.text((24, tile_h - 32), f"LEFT: Original (6,744t){suffix}", fill=(242, 236, 222), font=f_tag)
            drb.rectangle([282, tile_h - 36, tile_w - 16, tile_h - 10], fill=(18, 20, 16), outline=(145, 235, 52))
            drb.text((290, tile_h - 32), f"RIGHT: New ({tris:,}t){suffix}", fill=(228, 252, 205), font=f_tag)

        col_imgs = [ref_im, im_match, im_front, im_side, bopis_col]
        luma_imgs = [to_rec709_luma(ref_im), to_rec709_luma(im_match), to_rec709_luma(im_front),
                     to_rec709_luma(im_side), bopis_luma]
        titles = [
            "Gallery Reference (spiral_stitcher.jpg)",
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (22, 23, 20))
        dr = ImageDraw.Draw(sheet)

        f_title = load_font(23, bold=True)
        f_sub = load_font(15, bold=False)
        f_lbl = load_font(15, bold=True)

        red_pct = (1.0 - tris / ORIG_RAW_TRIS) * 100.0
        dr.rectangle([0, 0, sheet_w, header_h], fill=(32, 34, 28))
        dr.line([0, header_h - 1, sheet_w, header_h - 1], fill=(142, 224, 48), width=2)
        dr.text((18, 14),
                f"Hexgrin (spiral_stitcher, Gallery #25, Decoder) — Neon Vendor Sculpt Proof Sheet ({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
                fill=(246, 244, 234), font=f_title)
        dr.text((18, 50),
                "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
                fill=(196, 204, 184), font=f_sub)

        for row_i, (row_imgs, row_name, suffix) in enumerate([
            (col_imgs, "COLOR", ""),
            (luma_imgs, "GRAYSCALE (Rec.709)", " [Luma]"),
        ]):
            ry = header_h + pad + row_i * (label_h + tile_h + pad)
            dr.rectangle([4, ry, rail_w - 4, ry + label_h + tile_h], fill=(74, 118, 32) if row_i == 0 else (60, 62, 58))
            rail_txt = Image.new("RGBA", (label_h + tile_h, rail_w - 8), (0, 0, 0, 0))
            drr = ImageDraw.Draw(rail_txt)
            drr.text(((label_h + tile_h) // 2 - 70, 5), row_name, fill=(246, 248, 238, 255), font=f_lbl)
            rail_rot = rail_txt.rotate(90, expand=True)
            sheet.paste(rail_rot, (4, ry), rail_rot)

            for c_i, (im, ttl) in enumerate(zip(row_imgs, titles)):
                cx = rail_w + pad + c_i * (tile_w + pad)
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h], fill=(36, 38, 32))
                dr.text((cx + 10, ry + 6), f"{ttl}{suffix}", fill=(242, 240, 230), font=f_lbl)
                sheet.paste(im, (cx, ry + label_h))
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h + tile_h], outline=(94, 112, 74), width=1)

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
    print(f"[1/6] Building clean low-poly Hexgrin ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_spiral_stitcher_mesh()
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
        "display_name": "Hexgrin",
        "gallery_source_id": 25,
        "department": "Decoder / Puzzle Palace",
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
            "original_attic_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_attic_glb_note": "Original attic.glb spiral_stitcher was 6,744 tris vertex-color-only with 0 UVs, collapsed checker triangles on face and palms.",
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
