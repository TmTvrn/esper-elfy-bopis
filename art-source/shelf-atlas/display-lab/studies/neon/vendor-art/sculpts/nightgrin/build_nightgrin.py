#!/usr/bin/env python3
"""
Neon Vendor Sculpt Worker 2 — Nightgrin (nightgrin, Gallery Source #118, Afterlight)
Source pack: scenery/loop.glb (max_m: 0.466, 5,642 raw tris, glass_nodes: 0)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for nightgrin:
  - Target budget: ~2,200-3,400 tris (~52% raw reduction vs 5,642 packed tris in loop.glb!)
  - 1 OPAQUE PBR material (M_Nightgrin), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with strict 6px UV gutter dilation (zero material seam bleed!)
  - Exact root node name: "nightgrin"
  - Exact node extras: {"model": "nightgrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Explicit outward cap winding verification on flat foot soles & all capped surfaces!
  - Matches nightgrin.jpg & loop.glb footprint (~0.73 x 0.66 x 1.00):
      1. Oversized glossy glow-in-the-dark phosphorescent pale-lime vinyl skull head with 3 curved
         mohawk crown horns, deep dark olive-shadow eye sockets with pinpoint glowing white-yellow pupils,
         and wide cheek-to-cheek dark grin crossed by 7 sculpted 3D glow-vinyl stitch bars
      2. Compact crouching imp torso with raised 3-bar stitched sternum patch and sweeping arrow-tipped devil tail
      3. Two wiry bent arms ending in big splayed 4-fingered bulbous-tip hands
      4. Two Z-bent crouching legs grounded cleanly on Z = 0.0 via wide plump flat-soled 4-toed feet
         as 1 single connected contact assembly (expected_assemblies == 1)!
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/nightgrin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/nightgrin.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "nightgrin"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Nightgrin"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 5642
ORIG_DIMS_BLENDER = [0.72927, 0.65596, 1.0]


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
# Watertight Manifold Mesh Builder with Explicit Outward Cap Winding Checks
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True,
                   verify_caps: bool = False):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero volume!"

        if verify_caps:
            ctr = sum(local_verts, Vector((0.0, 0.0, 0.0))) / len(local_verts)
            z_span = max(v.z for v in local_verts) - min(v.z for v in local_verts)
            for a, b, c in local_tris:
                va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
                fn = (vb - va).cross(vc - va)
                assert fn.length > 1e-12, f"Degenerate cap face in {name}"
                fc = (va + vb + vc) / 3.0
                if fc.z < ctr.z - 0.35 * z_span:
                    assert fn.normalized().dot((fc - ctr).normalized()) > 0.05, f"Inverted bottom cap in {name}!"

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
                   rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth: bool = True,
                   flat_sole_z: float | None = None):
        """UV ellipsoid with seam on +Y (back), u=0.5 facing -Y (front), optional verified flat sole."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        rx, ry, rz = radii_xyz

        def place(p_local):
            wp = c + (R @ p_local)
            if flat_sole_z is not None and wp.z < flat_sole_z:
                wp.z = flat_sole_z
            return wp

        verts = [place(Vector((0.0, 0.0, rz))), place(Vector((0.0, 0.0, -rz)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta) * rx, sp * math.sin(theta) * ry, cp * rz))
                row.append(len(verts))
                verts.append(place(p))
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth,
                        verify_caps=(flat_sole_z is not None))

    def add_tube(self, name: str, role: str, points: list, radii, segs: int,
                 rect: AtlasRect, aspect_b: float = 1.0, smooth: bool = True,
                 ref_dir=(0.0, -1.0, 0.0), start_cap: float = 0.72, end_cap: float = 0.80):
        """Smooth dome-capped parallel-transport tube."""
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
                th = 2.0 * math.pi * j / segs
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

    def add_spade_tip(self, name: str, role: str, base_center, tip_pos, side_axis,
                      half_w: float, half_t: float, rect: AtlasRect):
        """Sculpted pointed devil-tail arrow/spade tip (watertight, smooth-beveled)."""
        p0 = Vector(base_center)
        p1 = Vector(tip_pos)
        ax = (p1 - p0)
        L = ax.length
        t_dir = ax / L
        s_dir = Vector(side_axis)
        s_dir = (s_dir - t_dir * s_dir.dot(t_dir)).normalized()
        n_dir = t_dir.cross(s_dir).normalized()

        # Flared arrow barbs at 0.25*L tapering sharply to point at L!
        stations = [
            (0.00, 0.42, 0.72),
            (0.24, 1.00, 1.00),
            (0.62, 0.58, 0.72),
        ]
        verts = [p0 - t_dir * 0.018]
        rings_idx = []
        for st_t, sw, st in stations:
            ctr = p0 + t_dir * (st_t * L)
            pts_r = [
                ctr + s_dir * (half_w * sw),
                ctr + n_dir * (half_t * st),
                ctr - s_dir * (half_w * sw),
                ctr - n_dir * (half_t * st),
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
# Build Nightgrin Geometry + Clean 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_nightgrin_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (1024 x 1024, STRICT >= 7px GUTTER + 6px BLEED DILATION!)
    # =========================================================================
    # Top-left (u in [0.012, 0.520], v in [0.510, 0.988]):
    #   HERO OVERSIZED GLOW-VINYL BOBBLE SKULL (520 x 490 px for crisp dark sockets & grin!)
    r_head = reg(AtlasRect("head_skull", "glow_head", 0.014, 0.514, 0.518, 0.986))

    # Top-right (u in [0.528, 0.988], v in [0.510, 0.988]):
    #   Row 0: 3 Mohawk Horns + Torso + Tail Stem + Tail Spade (3x2 grid!)
    top_right = build_grid_rects("body_top", "glow_vinyl", 6, cols=3, rows=2,
                                 u0=0.528, v0=0.735, u1=0.990, v1=0.990, pad=0.007)
    atlas.extend(top_right)
    #   Row 1: 2 Blazing Pinpoint Pupils + 7 Grin Stitch Bars + 3 Chest Stitch Bars = 12 slots (6x2 grid!)
    face_acc = build_grid_rects("face_acc", "glow_vinyl", 12, cols=6, rows=2,
                                u0=0.528, v0=0.510, u1=0.990, v1=0.725, pad=0.006)
    face_acc[0].role = "glow_pupil"
    face_acc[1].role = "glow_pupil"
    atlas.extend(face_acc)

    # Bottom-left (u in [0.010, 0.516], v in [0.010, 0.498]):
    #   2 Arms + 2 Palms + 2 Legs + 2 Feet (4x2 top) + 8 Bulbous Fingers (4x2 bottom)!
    limbs_main = build_grid_rects("limb_main", "glow_vinyl", 8, cols=4, rows=2,
                                  u0=0.010, v0=0.256, u1=0.516, v1=0.498, pad=0.007)
    atlas.extend(limbs_main)
    finger_rects = build_grid_rects("finger", "glow_vinyl", 8, cols=4, rows=2,
                                    u0=0.010, v0=0.010, u1=0.516, v1=0.246, pad=0.007)
    atlas.extend(finger_rects)

    # Bottom-right (u in [0.528, 0.990], v in [0.010, 0.498]):
    #   8 Bulbous Toes (4x2 grid!)
    toe_rects = build_grid_rects("toe", "glow_vinyl", 8, cols=4, rows=2,
                                 u0=0.528, v0=0.010, u1=0.990, v1=0.498, pad=0.008)
    atlas.extend(toe_rects)

    # =========================================================================
    # 1. OVERSIZED GLOW-VINYL BOBBLE SKULL + 3 MOHAWK HORNS + PUPILS + 7 GRIN BARS
    # =========================================================================
    # Matches nightgrin.jpg & loop.glb exact playful forward-leaning bobblehead pose!
    head_ctr = Vector((0.045, -0.055, 0.660))
    head_rx, head_ry, head_rz = 0.242, 0.236, 0.236
    head_rot = (math.radians(-6), math.radians(6), math.radians(16))
    R_h = Euler(head_rot, "XYZ").to_matrix()
    mb.add_sphere(
        "head_skull", "glow_head", head_ctr,
        radii_xyz=(head_rx, head_ry, head_rz), segs=24, rings=14,
        rect=r_head, rot_euler=head_rot, smooth=True,
    )

    def head_surf(dx, dy, dz, sc=1.0) -> Vector:
        d = Vector((dx, dy, dz)).normalized()
        return head_ctr + (R_h @ Vector((d.x * head_rx * sc, d.y * head_ry * sc, d.z * head_rz * sc)))

    # 3 curved mohawk crown horns sweeping backward along the skull's sagittal midline!
    horn_specs = [
        # Front tallest horn reaching Z = 1.000!
        ([head_surf(0.0, -0.18, 0.88, 0.86), head_surf(0.0, -0.14, 1.00, 1.15), head_surf(0.0, -0.02, 1.00, 1.38)], [0.054, 0.036, 0.014]),
        # Middle crown spike
        ([head_surf(0.0,  0.16, 0.88, 0.86), head_surf(0.0,  0.22, 0.96, 1.12), head_surf(0.0,  0.34, 0.90, 1.32)], [0.048, 0.032, 0.013]),
        # Rear back-swept spike
        ([head_surf(0.0,  0.48, 0.78, 0.86), head_surf(0.0,  0.56, 0.80, 1.10), head_surf(0.0,  0.68, 0.72, 1.28)], [0.042, 0.028, 0.012]),
    ]
    for i, (hpts, hrads) in enumerate(horn_specs):
        mb.add_tube(f"horn_{i}", "glow_vinyl", hpts, hrads, segs=8, rect=top_right[i], smooth=True, start_cap=0.5, end_cap=0.9)

    # 2 blazing pinpoint glowing white-yellow pupils nestled flush inside the big dark eye sockets!
    for i, (ex, ez) in enumerate([(-0.34, 0.05), (0.34, 0.05)]):
        ey = -math.sqrt(max(0.05, 1.0 - ex * ex - ez * ez))
        ep = head_surf(ex, ey, ez, sc=0.992)
        out_n = (R_h @ Vector((ex, ey, ez))).normalized()
        p_rot = tuple(Vector((0.0, -1.0, 0.0)).rotation_difference(out_n).to_euler("XYZ"))
        mb.add_sphere(
            f"pupil_{i}", "glow_pupil", ep, (0.015, 0.008, 0.015), 8, 4,
            face_acc[i], rot_euler=p_rot, smooth=True,
        )

    # 7 sculpted 3D glow-vinyl vertical stitch bars bridging cheek-to-cheek across the wide grin!
    for i in range(7):
        u_g = -0.78 + (1.56 * i / 6.0)
        gx = u_g * 0.72
        z_up = -0.34 + 0.34 * (u_g ** 2)
        z_lo = -0.56 + 0.44 * (u_g ** 2)
        y_up = -math.sqrt(max(0.05, 1.0 - gx * gx - z_up * z_up))
        y_lo = -math.sqrt(max(0.05, 1.0 - gx * gx - z_lo * z_lo))
        p_up = head_surf(gx, y_up, z_up + 0.04, sc=0.94)
        p_mid = head_surf(gx, 0.5 * (y_up + y_lo), 0.5 * (z_up + z_lo), sc=1.045)
        p_lo = head_surf(gx, y_lo, z_lo - 0.04, sc=0.94)
        mb.add_tube(f"grin_bar_{i}", "glow_vinyl", [p_up, p_mid, p_lo], [0.012, 0.014, 0.012],
                    segs=6, rect=face_acc[2 + i], smooth=True, start_cap=0.5, end_cap=0.5)

    # =========================================================================
    # 2. CROUCHING IMP TORSO + STITCHED CHEST RIBS + ARROW-TIPPED DEVIL TAIL
    # =========================================================================
    torso_ctr = Vector((-0.025, 0.045, 0.365))
    mb.add_sphere(
        "torso", "glow_vinyl", torso_ctr,
        radii_xyz=(0.088, 0.082, 0.128), segs=12, rings=8,
        rect=top_right[3], rot_euler=(math.radians(-14), math.radians(6), math.radians(12)),
        smooth=True,
    )

    # Raised 3-bar stitched sternum chest patch (1 vertical spine + 2 horizontal stitch ribs!)
    mb.add_tube("chest_vert", "glow_vinyl",
                [(-0.012, -0.028, 0.435), (-0.008, -0.042, 0.395), (-0.015, -0.036, 0.352)],
                [0.012, 0.014, 0.012], segs=6, rect=face_acc[9], smooth=True)
    mb.add_tube("chest_rib_0", "glow_vinyl",
                [(-0.042, -0.028, 0.412), (-0.008, -0.044, 0.412), (0.025, -0.028, 0.412)],
                [0.011, 0.013, 0.011], segs=6, rect=face_acc[10], smooth=True)
    mb.add_tube("chest_rib_1", "glow_vinyl",
                [(-0.042, -0.024, 0.376), (-0.010, -0.040, 0.376), (0.022, -0.024, 0.376)],
                [0.011, 0.013, 0.011], segs=6, rect=face_acc[11], smooth=True)

    # Sweeping curved devil tail arching up-back-left with sculpted pointed spade arrow tip!
    tail_pts = [
        (-0.035, 0.095, 0.315),  # rooted deep in rump
        (-0.115, 0.165, 0.295),
        (-0.205, 0.205, 0.318),
        (-0.265, 0.220, 0.388),
        (-0.265, 0.215, 0.478),
        (-0.228, 0.195, 0.545),  # tail tip entering spade base
    ]
    mb.add_tube("tail_stem", "glow_vinyl", tail_pts, [0.028, 0.025, 0.024, 0.022, 0.020, 0.018],
                segs=8, rect=top_right[4], smooth=True)
    mb.add_spade_tip(
        "tail_spade", "glow_vinyl",
        base_center=tail_pts[-1],
        tip_pos=Vector((-0.175, 0.175, 0.618)),
        side_axis=(0.70, 0.70, 0.0),
        half_w=0.056, half_t=0.024, rect=top_right[5],
    )

    # =========================================================================
    # 3. TWO WIRY BENT ARMS + BIG SPLAYED 4-FINGERED BULBOUS-TIP IMP HANDS
    # =========================================================================
    # Right arm (-X, viewer's left!) bent back-down with big splayed 4-fingered hand
    arm_r_pts = [
        (-0.085,  0.035, 0.445),  # shoulder
        (-0.165,  0.040, 0.455),  # bony shoulder knob
        (-0.215,  0.015, 0.355),  # bent elbow
        (-0.205, -0.058, 0.285),  # wrist into big splayed right hand!
    ]
    mb.add_tube("arm_r", "glow_vinyl", arm_r_pts, [0.024, 0.026, 0.022, 0.024], segs=8, rect=limbs_main[0], smooth=True)
    palm_r_ctr = Vector((-0.202, -0.088, 0.268))
    mb.add_sphere("palm_r", "glow_vinyl", palm_r_ctr, (0.048, 0.038, 0.044), 8, 5, limbs_main[2], smooth=True)

    # 4 splayed curved fingers with plump bulbous glow-vinyl fingertips on Right Hand!
    r_fingers = [
        [palm_r_ctr + Vector((-0.025, -0.010,  0.005)), palm_r_ctr + Vector((-0.072, -0.035, -0.008)), palm_r_ctr + Vector((-0.102, -0.048, -0.048))],
        [palm_r_ctr + Vector((-0.015, -0.015, -0.012)), palm_r_ctr + Vector((-0.042, -0.048, -0.055)), palm_r_ctr + Vector((-0.058, -0.062, -0.105))],
        [palm_r_ctr + Vector(( 0.012, -0.015, -0.012)), palm_r_ctr + Vector(( 0.018, -0.052, -0.058)), palm_r_ctr + Vector(( 0.022, -0.065, -0.108))],
        [palm_r_ctr + Vector(( 0.028, -0.012,  0.005)), palm_r_ctr + Vector(( 0.068, -0.042,  0.008)), palm_r_ctr + Vector(( 0.095, -0.055, -0.025))],
    ]
    for i, fpts in enumerate(r_fingers):
        mb.add_tube(f"finger_r_{i}", "glow_vinyl", fpts, [0.017, 0.015, 0.022], segs=6, rect=finger_rects[i], smooth=True, end_cap=0.95)

    # Left arm (+X, viewer's right!) reaching eagerly forward-out with big grasping 4-fingered hand!
    arm_l_pts = [
        (0.045,  0.025, 0.435),  # shoulder
        (0.115,  0.000, 0.405),  # upper arm
        (0.145, -0.045, 0.315),  # bent elbow
        (0.228, -0.118, 0.325),  # wrist reaching forward-right!
    ]
    mb.add_tube("arm_l", "glow_vinyl", arm_l_pts, [0.024, 0.024, 0.022, 0.024], segs=8, rect=limbs_main[1], smooth=True)
    palm_l_ctr = Vector((0.252, -0.148, 0.328))
    mb.add_sphere("palm_l", "glow_vinyl", palm_l_ctr, (0.046, 0.042, 0.042), 8, 5, limbs_main[3], smooth=True)

    # 4 expressive splayed grasping fingers with bulbous fingertips on Left Hand!
    l_fingers = [
        [palm_l_ctr + Vector((-0.022, -0.012, -0.010)), palm_l_ctr + Vector((-0.052, -0.042, -0.048)), palm_l_ctr + Vector((-0.062, -0.055, -0.092))],
        [palm_l_ctr + Vector(( 0.005, -0.018, -0.015)), palm_l_ctr + Vector(( 0.018, -0.052, -0.062)), palm_l_ctr + Vector(( 0.025, -0.068, -0.105))],
        [palm_l_ctr + Vector(( 0.025, -0.015,  0.002)), palm_l_ctr + Vector(( 0.068, -0.042, -0.018)), palm_l_ctr + Vector(( 0.098, -0.052, -0.058))],
        [palm_l_ctr + Vector(( 0.024, -0.010,  0.020)), palm_l_ctr + Vector(( 0.068, -0.032,  0.045)), palm_l_ctr + Vector(( 0.102, -0.042,  0.025))],
    ]
    for i, fpts in enumerate(l_fingers):
        mb.add_tube(f"finger_l_{i}", "glow_vinyl", fpts, [0.017, 0.015, 0.022], segs=6, rect=finger_rects[4 + i], smooth=True, end_cap=0.95)

    # =========================================================================
    # 4. TWO Z-BENT CROUCHING LEGS + WIDE FLAT-SOLED 4-TOED GROUNDED FEET (Z=0!)
    # =========================================================================
    # Right leg (-X, viewer's left front hero leg!)
    leg_r_pts = [
        (-0.058,  0.042, 0.278),  # hip
        (-0.075, -0.055, 0.195),  # forward bent knee!
        (-0.135, -0.045, 0.115),  # shin sweeping down
        (-0.155, -0.058, 0.038),  # ankle rooted deep in wide flat-soled foot!
    ]
    mb.add_tube("leg_r", "glow_vinyl", leg_r_pts, [0.028, 0.025, 0.024, 0.028], segs=8, rect=limbs_main[4], smooth=True)
    foot_r_ctr = Vector((-0.165, -0.088, 0.036))
    mb.add_sphere(
        "foot_r", "glow_vinyl", foot_r_ctr,
        radii_xyz=(0.072, 0.086, 0.044), segs=10, rings=6,
        rect=limbs_main[6], rot_euler=(0.0, 0.0, math.radians(-14)),
        smooth=True, flat_sole_z=0.0,
    )
    # 4 plump bulbous glow-vinyl toes fanning along the front of Right Foot!
    for ti, (tx, ty, tr) in enumerate([
        (-0.068, -0.052, 0.024),
        (-0.025, -0.082, 0.028),
        ( 0.024, -0.082, 0.027),
        ( 0.064, -0.055, 0.023),
    ]):
        mb.add_sphere(f"toe_r_{ti}", "glow_vinyl", foot_r_ctr + Vector((tx, ty, -0.008)),
                      (tr, tr * 1.15, tr * 0.92), 8, 4, toe_rects[ti], smooth=True, flat_sole_z=0.0)

    # Left leg (+X, viewer's right back-striding leg!)
    leg_l_pts = [
        (0.022,  0.048, 0.278),  # hip
        (0.112, -0.015, 0.205),  # wide bent knee!
        (0.095,  0.025, 0.115),  # shin sweeping back-down
        (0.085,  0.028, 0.038),  # ankle rooted deep in left foot!
    ]
    mb.add_tube("leg_l", "glow_vinyl", leg_l_pts, [0.028, 0.025, 0.024, 0.028], segs=8, rect=limbs_main[5], smooth=True)
    foot_l_ctr = Vector((0.105, -0.005, 0.036))
    mb.add_sphere(
        "foot_l", "glow_vinyl", foot_l_ctr,
        radii_xyz=(0.068, 0.082, 0.044), segs=10, rings=6,
        rect=limbs_main[7], rot_euler=(0.0, 0.0, math.radians(24)),
        smooth=True, flat_sole_z=0.0,
    )
    # 4 plump bulbous toes fanning along the front of Left Foot!
    for ti, (tx, ty, tr) in enumerate([
        (-0.052, -0.062, 0.023),
        (-0.005, -0.082, 0.027),
        ( 0.042, -0.072, 0.026),
        ( 0.072, -0.038, 0.022),
    ]):
        mb.add_sphere(f"toe_l_{ti}", "glow_vinyl", foot_l_ctr + Vector((tx, ty, -0.008)),
                      (tr, tr * 1.15, tr * 0.92), 8, 4, toe_rects[4 + ti], smooth=True, flat_sole_z=0.0)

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
#   Glossy Phosphorescent Glow-in-the-Dark Pale-Lime Vinyl + Deep Olive-Shadow
#   Eye Sockets & Grin Cavity + Pinpoint Blazing White-Yellow Pupils!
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


def _height_to_normal(height: np.ndarray, strength: float = 1.5) -> np.ndarray:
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

    vinyl_lo = np.array([0.74, 0.92, 0.52], dtype=np.float32)
    vinyl_hi = np.array([0.91, 0.99, 0.70], dtype=np.float32)
    socket_dark = np.array([0.06, 0.10, 0.04], dtype=np.float32)
    socket_rim = np.array([0.40, 0.58, 0.26], dtype=np.float32)

    alb = np.tile(np.array([0.83, 0.96, 0.62], dtype=np.float32), (H, W, 1))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.18
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.tile(np.array([0.24, 0.34, 0.14], dtype=np.float32), (H, W, 3))[:, :, :3]

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "glow_head":
            # Glossy glow-in-the-dark pale-lime vinyl skull with soft subsurface-style socket gradients
            # + wide dark cheek-to-cheek smile cavern + subtle vertical injection-mold seam!
            phi = (1.0 - lv) * math.pi
            theta = math.pi * 0.5 + 2.0 * math.pi * lu
            sx = np.sin(phi) * np.cos(theta)
            sy = np.sin(phi) * np.sin(theta)
            sz = np.cos(phi)

            mottle = _smooth_noise_2d(lu * 1.5, lv * 1.5, seed=101, freq_u=6.0, freq_v=6.0)
            zenith = np.clip(0.5 + 0.5 * sz, 0.0, 1.0)
            vt = np.clip(0.55 * mottle + 0.45 * zenith, 0.0, 1.0)
            col = vinyl_lo[None, None, :] * (1.0 - vt[:, :, None]) + vinyl_hi[None, None, :] * vt[:, :, None]

            # Subtle vertical toy mold seam down midline (sx == 0)!
            seam_bump = np.exp(-((sx / 0.012) ** 2)) * ((sz > 0.12) | (sy > 0.0)).astype(np.float32)

            front_m = (sy < -0.18).astype(np.float32)
            # Two huge deep hollow oval eye sockets matching nightgrin.jpg!
            sock_m = np.zeros_like(lu)
            sock_rim_m = np.zeros_like(lu)
            for (ex, ez, rx_e, rz_e) in [(-0.34, 0.06, 0.28, 0.31), (0.34, 0.06, 0.27, 0.30)]:
                d_e = np.sqrt(((sx - ex) / rx_e) ** 2 + ((sz - ez) / rz_e) ** 2)
                inner = np.clip((0.92 - d_e) / 0.18, 0.0, 1.0)
                rim = np.exp(-(((d_e - 1.02) / 0.14) ** 2))
                sock_m = np.maximum(sock_m, inner * front_m)
                sock_rim_m = np.maximum(sock_rim_m, rim * front_m)

            # Wide cheek-to-cheek dark grin slot matching nightgrin.jpg (crossed by 7 sculpted 3D stitch bars!)
            u_g = sx / 0.72
            z_up = -0.34 + 0.34 * (u_g ** 2)
            z_lo = -0.56 + 0.44 * (u_g ** 2)
            d_up = np.clip((z_up - sz) / 0.022, 0.0, 1.0)
            d_lo = np.clip((sz - z_lo) / 0.022, 0.0, 1.0)
            d_sd = np.clip((1.0 - np.abs(u_g)) / 0.07, 0.0, 1.0)
            grin_m = d_up * d_lo * d_sd * (sy < -0.22).astype(np.float32)
            grin_rim = (np.exp(-(((sz - z_up) / 0.032) ** 2)) + np.exp(-(((sz - z_lo) / 0.032) ** 2))) * \
                       (np.abs(u_g) < 1.04).astype(np.float32) * (sy < -0.22).astype(np.float32)

            dark_m = np.clip(np.maximum(sock_m, grin_m), 0.0, 1.0)
            rim_m = np.clip(np.maximum(sock_rim_m, grin_rim) * (1.0 - dark_m), 0.0, 1.0)

            col = col * (1.0 - 0.55 * rim_m[:, :, None]) + socket_rim[None, None, :] * (0.55 * rim_m[:, :, None])
            col = col * (1.0 - dark_m[:, :, None]) + socket_dark[None, None, :] * dark_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.96 - 0.62 * dark_m - 0.16 * rim_m, 0.30, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.16 + 0.32 * dark_m, 0.12, 0.55)  # Glossy molded vinyl vs hollow matte socket!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.18 * mottle + 0.35 * seam_bump - 0.60 * dark_m, strength=1.6)
            # Soft glowing phosphorescent vinyl afterlight (dims sharply inside dark sockets/mouth!)
            emi_base = col * (0.40 * (1.0 - 0.92 * dark_m))[:, :, None]
            emi[y0:y1, x0:x1] = np.clip(emi_base, 0.0, 0.60)

        elif rect.role == "glow_pupil":
            # Blazing pinpoint warm white-yellow glowing pupils inside the dark eye sockets!
            hot = np.array([1.00, 1.00, 0.84], dtype=np.float32)
            alb[y0:y1, x0:x1] = hot
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = hot

        elif rect.role == "glow_vinyl":
            # Glossy translucent-look phosphorescent pale-lime glow-in-the-dark molded vinyl!
            mottle = _smooth_noise_2d(lu * 1.4, lv * 1.4, seed=201 + idx, freq_u=5.0, freq_v=5.0)
            grad = np.clip(0.45 * mottle + 0.55 * lv, 0.0, 1.0)
            col = vinyl_lo[None, None, :] * (1.0 - grad[:, :, None]) + vinyl_hi[None, None, :] * grad[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * grad, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.16  # Crisp glossy glow-vinyl sheen!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(mottle, strength=0.6)
            emi[y0:y1, x0:x1] = np.clip(col * 0.42, 0.0, 0.55)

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
# Single OPAQUE PBR Material (M_Nightgrin)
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
    nrm_node.inputs["Strength"].default_value = 0.75
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    # Subtle phosphorescent afterlight glow + bright pinpoint pupils!
    bsdf.inputs["Emission Strength"].default_value = 0.90

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (nightgrin.jpg)
#   Col 2: Matched 3/4 (front-left 3/4 matching nightgrin.jpg!)
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (LEFT: Original loop.glb 5,642t | RIGHT: New Sculpt)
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
    scene.cycles.glossy_bounces = 4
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
    bg.inputs[1].default_value = 0.72

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_area("Key", (-1.8, -2.5, 2.5), (0.0, 0.0, 0.50), 175.0, 2.0, (1.0, 1.0, 0.98))
    add_area("Fill", (2.4, -2.0, 1.5), (0.0, 0.0, 0.50), 90.0, 2.6, (0.94, 0.99, 0.96))
    add_area("Rim", (0.4, 2.6, 2.2), (0.0, 0.0, 0.52), 120.0, 2.0, (0.95, 1.0, 0.92))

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

    with tempfile.TemporaryDirectory(prefix="nightgrin_proof_") as td:
        td = Path(td)

        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        # Matched 3/4: front-left 3/4 matching nightgrin.jpg!
        aim_camera(cam, (-1.05, -1.65, h_ctr + 0.16), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_match = td / "matched_3q.png"
        scene.render.filepath = str(p_match)
        bpy.ops.render.render(write_still=True)

        # Front (-Y)
        aim_camera(cam, (0.0, -1.96, h_ctr + 0.08), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_front = td / "front.png"
        scene.render.filepath = str(p_front)
        bpy.ops.render.render(write_still=True)

        # Side / Back 3/4
        aim_camera(cam, (1.40, 1.38, h_ctr + 0.25), (0.0, 0.0, h_ctr), lens_mm=52.0)
        p_side = td / "side_back.png"
        scene.render.filepath = str(p_side)
        bpy.ops.render.render(write_still=True)

        # --- BOPIS Cart 2.0m Comparison Bay (LEFT: Original loop.glb | RIGHT: New Sculpt) ---
        scene, cam = setup_studio_scene(samples=28, res_x=560, res_y=560, bg_rgb=(0.13, 0.14, 0.15))

        def make_bay_mat(name, col, rough=0.72):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col, 1.0)
            bs.inputs["Roughness"].default_value = rough
            return m

        m_shelf = make_bay_mat("ShelfDeck", (0.28, 0.30, 0.29), 0.62)
        m_wall = make_bay_mat("ShelfBack", (0.16, 0.18, 0.18), 0.80)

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

        # Import original nightgrin from loop.glb (read-only!)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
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
            scale_shelf = 0.68
            for v in o.data.vertices:
                p = mw @ v.co
                v.co = Vector((
                    ((p.x - ocx) / mext) * scale_shelf - 0.42,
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
                bs.inputs["Roughness"].default_value = 0.25
                o.data.materials.clear()
                o.data.materials.append(orig_mat)

        # Import new nightgrin.glb on RIGHT side of shelf
        before2 = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
        for o in new_objs:
            o.scale = (0.68, 0.68, 0.68)
            o.location = (0.42, 0.0, shelf_z)

        aim_camera(cam, (0.0, -2.0, 0.95), (0.0, 0.0, shelf_z + 0.34), vfov_deg=75.0)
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
            drb.rectangle([16, tile_h - 36, 252, tile_h - 10], fill=(16, 20, 14), outline=(145, 195, 92))
            drb.text((24, tile_h - 32), f"LEFT: Original (5,642t){suffix}", fill=(232, 248, 212), font=f_tag)
            drb.rectangle([282, tile_h - 36, tile_w - 16, tile_h - 10], fill=(16, 20, 14), outline=(196, 248, 118))
            drb.text((290, tile_h - 32), f"RIGHT: New ({tris:,}t){suffix}", fill=(238, 255, 216), font=f_tag)

        col_imgs = [ref_im, im_match, im_front, im_side, bopis_col]
        luma_imgs = [to_rec709_luma(ref_im), to_rec709_luma(im_match), to_rec709_luma(im_front),
                     to_rec709_luma(im_side), bopis_luma]
        titles = [
            "Gallery Reference (nightgrin.jpg)",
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
        sheet = Image.new("RGB", (sheet_w, sheet_h), (20, 24, 18))
        dr = ImageDraw.Draw(sheet)

        f_title = load_font(23, bold=True)
        f_sub = load_font(15, bold=False)
        f_lbl = load_font(15, bold=True)

        red_pct = (1.0 - tris / ORIG_RAW_TRIS) * 100.0
        dr.rectangle([0, 0, sheet_w, header_h], fill=(28, 36, 24))
        dr.line([0, header_h - 1, sheet_w, header_h - 1], fill=(182, 236, 108), width=2)
        dr.text((18, 14),
                f"Nightgrin (nightgrin, Gallery #118, Afterlight) — Neon Vendor Sculpt Proof Sheet ({tris:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
                fill=(242, 252, 232), font=f_title)
        dr.text((18, 50),
                "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
                fill=(196, 218, 178), font=f_sub)

        for row_i, (row_imgs, row_name, suffix) in enumerate([
            (col_imgs, "COLOR", ""),
            (luma_imgs, "GRAYSCALE (Rec.709)", " [Luma]"),
        ]):
            ry = header_h + pad + row_i * (label_h + tile_h + pad)
            dr.rectangle([4, ry, rail_w - 4, ry + label_h + tile_h], fill=(82, 128, 44) if row_i == 0 else (58, 62, 56))
            rail_txt = Image.new("RGBA", (label_h + tile_h, rail_w - 8), (0, 0, 0, 0))
            drr = ImageDraw.Draw(rail_txt)
            drr.text(((label_h + tile_h) // 2 - 70, 5), row_name, fill=(244, 252, 234, 255), font=f_lbl)
            rail_rot = rail_txt.rotate(90, expand=True)
            sheet.paste(rail_rot, (4, ry), rail_rot)

            for c_i, (im, ttl) in enumerate(zip(row_imgs, titles)):
                cx = rail_w + pad + c_i * (tile_w + pad)
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h], fill=(32, 40, 28))
                dr.text((cx + 10, ry + 6), f"{ttl}{suffix}", fill=(238, 248, 228), font=f_lbl)
                sheet.paste(im, (cx, ry + label_h))
                dr.rectangle([cx, ry, cx + tile_w, ry + label_h + tile_h], outline=(98, 132, 74), width=1)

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
    print(f"[1/6] Building clean low-poly Nightgrin ({MODEL_ID}) mesh...")
    obj, atlas, shells_info = build_nightgrin_mesh()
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
        "display_name": "Nightgrin",
        "gallery_source_id": 118,
        "department": "Afterlight",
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
            "original_loop_glb_raw_triangles": ORIG_RAW_TRIS,
            "original_loop_glb_note": "Original loop.glb nightgrin was 5,642 raw tris vertex-color-only with 0 UVs, jagged face triangles, and glass_nodes=0 (no nightgrin_shell).",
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
