#!/usr/bin/env python3
"""
Neon Structural & Sculpt Worker — Drip Harpist (Drizzle Bead, Gallery #55, Splashworks)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `drip_harpist`:
  - Target budget: ~2,900–3,500 tris (vs 6,848 packed tris in scenery/collectibles.glb = ~50%+ reduction)
  - 1 OPAQUE PBR material (`M_DripHarpist`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "drip_harpist"
  - Node extras: {"model": "drip_harpist", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching casting/refs/drip_harpist.jpg:
      1. Shallow charcoal-slate stoneware walking bowl with carved subtle smile groove & 6 glossy obsidian bead eyes
      2. Recessed coiled-hemp woven reed circular lid mat
      3. Braided hemp rope waist band, twin over-lid harness straps, and 12 chunky knotted hemp fringe tassels
      4. Six graceful splayed tapered slate walking legs resting cleanly at Z = 0.0
      5. Left upraised slate arm & 3-pronged claw hand gripping a curved ivory/bone harp bow across the crown
      6. Right upraised slate arm with dangling forearm wound-cord bobbin/spool and pinching fingertips plucking a water bead
      7. Six slanted glowing glossy aqua water-bead harp strings (continuous filaments anchored into the ivory bow,
         graduating water beads, and plump bottom teardrops suspended cleanly above the walking bowl -> expected_assemblies == 1!)
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png:
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Original vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/drip_harpist"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/drip_harpist.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "drip_harpist"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_DripHarpist"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation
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
    prefix: str,
    role: str,
    count: int,
    cols: int,
    rows: int,
    u0: float,
    v0: float,
    u1: float,
    v1: float,
    pad: float = 0.0035,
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
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Clean-UV MeshBuilder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(
        self,
        name: str,
        role: str,
        local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: list[bool] | bool = True,
    ):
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
            self.face_uvs.append(
                (rect.map_uv(ua[0], ua[1]), rect.map_uv(ub[0], ub[1]), rect.map_uv(uc[0], uc[1]))
            )
            self.face_smooth.append(sm)

        self.shells_info.append(
            {
                "name": name,
                "role": role,
                "verts": len(local_verts),
                "tris": len(local_tris),
                "vol": round(vol, 7),
                "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
            }
        )

    def add_lathe(
        self,
        name: str,
        role: str,
        center,
        profile_rz: list[tuple[float, float]],
        segs: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        rot_euler=(0.0, 0.0, 0.0),
    ):
        """
        Smooth watertight surface of revolution from profile_rz = [(r0, z0), (r1, z1), ...],
        where r0 == 0 (south pole) and r_last == 0 (north pole), intermediate r > 0.
        Seam on +Y (back) so u = 0.5 faces -Y (front). Sawtooth pole UVs guarantee 0 overlaps & positive area.
        """
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * sx, p.y * sy, p.z * sz)))

        verts = [
            xform(Vector((0.0, 0.0, profile_rz[-1][1]))),  # 0 = north pole
            xform(Vector((0.0, 0.0, profile_rz[0][1]))),   # 1 = south pole
        ]

        # Build rings top-to-bottom (matching north -> south)
        inner_prof = list(reversed(profile_rz[1:-1]))
        n_rings = len(inner_prof)
        total_bands = n_rings + 1

        ring_ids = []
        for rad, zv in inner_prof:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((rad * math.cos(theta), rad * math.sin(theta), zv))))
            ring_ids.append(row)

        tris = []
        uvs = []
        # North cap
        v_top = 1.0
        v_r0 = 1.0 - 1.0 / total_bands
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r0), (u1, v_r0)))

        # Middle bands
        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / total_bands
            vb = 1.0 - (r + 2) / total_bands
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        # South cap
        v_last = 1.0 / total_bands
        v_bot = 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radius: float,
        segs: int,
        rings: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        rot_euler=(0.0, 0.0, 0.0),
    ):
        prof = [(0.0, -radius)]
        for r in range(rings - 1, 0, -1):
            phi = math.pi * r / rings
            prof.append((radius * math.sin(phi), radius * math.cos(phi)))
        prof.append((0.0, radius))
        self.add_lathe(name, role, center, prof, segs, rect, scale_xyz=scale_xyz, rot_euler=rot_euler)

    def add_teardrop(
        self,
        name: str,
        role: str,
        center,
        axis_dir: Vector,
        length: float,
        max_r: float,
        segs: int,
        rect: AtlasRect,
    ):
        """
        Plump gleaming water teardrop oriented along `axis_dir` (pointing from top neck down to plump bulb).
        """
        d = axis_dir.normalized()
        # Local +Z maps to -d (neck at +Z, plump bulb at -Z)
        rot_q = Vector((0.0, 0.0, -1.0)).rotation_difference(d)
        rot_e = rot_q.to_euler("XYZ")
        hl = length * 0.5
        prof = [
            (0.0, -hl),
            (max_r * 0.72, -hl * 0.78),
            (max_r * 1.00, -hl * 0.25),
            (max_r * 0.72, +hl * 0.35),
            (max_r * 0.34, +hl * 0.78),
            (0.0, +hl),
        ]
        self.add_lathe(name, role, center, prof, segs, rect, rot_euler=rot_e)

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list | float,
        segs: int,
        rect: AtlasRect,
        closed_loop: bool = False,
        cap_scale: float = 0.85,
    ):
        """
        Smooth parallel-transport tube along 3D curve `points`.
        Rounded dome end-caps prevent 90-degree normal kinks (zero opposing normals!).
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            elif i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, _ = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        if closed_loop:
            t_last, n_last, _ = frames[-1]
            axis = t_last.cross(t0)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_last.dot(t0))))
                n_wrap = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_last).normalized()
            else:
                n_wrap = n_last.copy()
            n_wrap = (n_wrap - t0 * n_wrap.dot(t0)).normalized()
            twist = math.atan2(n_wrap.dot(b0), n_wrap.dot(n0))
            fixed = []
            for i, (ti, ni, bi) in enumerate(frames):
                corr = -twist * (i / n_pts)
                cc, ss = math.cos(corr), math.sin(corr)
                nn = (ni * cc + bi * ss).normalized()
                fixed.append((ti, nn, ti.cross(nn).normalized()))
            frames = fixed

        verts = []
        rings_idx = []
        if not closed_loop:
            ts, ns, bs = frames[0]
            rs = rads[0]
            apex_s = len(verts)
            verts.append(pts[0] - ts * (rs * cap_scale))

            mid_s = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[0] - ts * (rs * cap_scale * 0.55) + (ns * math.cos(th) + bs * math.sin(th)) * (rs * 0.72)
                mid_s.append(len(verts))
                verts.append(p)
            rings_idx.append(mid_s)

            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    row.append(len(verts))
                    verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri)
                rings_idx.append(row)

            te, ne, be = frames[-1]
            re = rads[-1]
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + te * (re * cap_scale * 0.55) + (ne * math.cos(th) + be * math.sin(th)) * (re * 0.72)
                mid_e.append(len(verts))
                verts.append(p)
            rings_idx.append(mid_e)

            apex_e = len(verts)
            verts.append(pts[-1] + te * (re * cap_scale))

            total_rings = len(rings_idx)
            total_steps = total_rings + 1
            tris, uvs = [], []

            u_r0 = 1.0 / total_steps
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j]))
                uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

            for r in range(total_rings - 1):
                ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
                ra, rb = rings_idx[r], rings_idx[r + 1]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1))
                    uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((a0, b1, b0))
                    uvs.append(((ua, v0), (ub, v1), (ub, v0)))

            u_last = total_rings / total_steps
            last_row = rings_idx[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
                tris.append((last_row[j], last_row[jn], apex_e))
                uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)
        else:
            for i in range(n_pts):
                ti, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    row.append(len(verts))
                    verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri)
                rings_idx.append(row)

            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                ua, ub = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1))
                    uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((a0, b1, b0))
                    uvs.append(((ua, v0), (ub, v1), (ub, v0)))

            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


def sample_bezier(p0, p1, p2, p3, n: int) -> list[Vector]:
    """Cubic Bezier curve helper returning `n` evenly spaced parameter points."""
    p0, p1, p2, p3 = Vector(p0), Vector(p1), Vector(p2), Vector(p3)
    out = []
    for i in range(n):
        t = i / (n - 1)
        u = 1.0 - t
        pt = (u**3) * p0 + 3 * (u**2) * t * p1 + 3 * u * (t**2) * p2 + (t**3) * p3
        out.append(pt)
    return out


# ---------------------------------------------------------------------------
# Sculpt Geometry Builder for `drip_harpist`
# ---------------------------------------------------------------------------
def build_drip_harpist_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # Deterministic Non-Overlapping UV Atlas Layout (1024 x 1024)
    #   Top-Left    (0.00..0.52, 0.52..1.00): Main Ceramic Walking Bowl (hero!)
    #   Top-Right   (0.52..1.00, 0.56..1.00): Coiled Woven Reed Lid + Hemp Straps + Waist Rope
    #   Mid-Left    (0.00..0.52, 0.24..0.52): 6 Legs + 2 Arms + 6 Fingers + Spool
    #   Mid-Right   (0.52..1.00, 0.28..0.56): 12 Hemp Tassels + 6 Obsidian Eyes + Ivory Bow
    #   Bottom Band (0.00..1.00, 0.00..0.24): Glossy Aqua Water Harp Strings, Beads & 6 Plump Teardrops!
    # -----------------------------------------------------------------------
    r_bowl = reg(AtlasRect("bowl", "ceramic_bowl", 0.006, 0.528, 0.514, 0.994))
    r_lid = reg(AtlasRect("lid", "woven_lid", 0.526, 0.660, 0.994, 0.994))
    r_waist = reg(AtlasRect("waist_rope", "hemp_rope", 0.526, 0.592, 0.994, 0.652))
    r_straps = build_grid_rects("strap", "hemp_rope", 2, 2, 1, 0.522, 0.528, 0.998, 0.588, pad=0.004)
    for r in r_straps:
        reg(r)

    # Limbs (6 legs + 2 arms + 6 fingers + spool loop + spool bobbin = 16 cells in 4x4 grid)
    r_limbs = build_grid_rects("limb", "slate_limb", 8, 4, 2, 0.002, 0.360, 0.518, 0.522, pad=0.0035)
    for r in r_limbs:
        reg(r)
    r_fingers = build_grid_rects("finger", "slate_limb", 6, 6, 1, 0.002, 0.295, 0.360, 0.356, pad=0.003)
    for r in r_fingers:
        reg(r)
    r_spool_loop = reg(AtlasRect("spool_loop", "hemp_rope", 0.365, 0.298, 0.440, 0.354))
    r_spool_body = reg(AtlasRect("spool_body", "spool_bobbin", 0.446, 0.298, 0.515, 0.354))

    # Ivory Bow + 6 Eyes + 12 Tassels
    r_bow = reg(AtlasRect("ivory_bow", "ivory_bow", 0.006, 0.246, 0.514, 0.290))
    r_eyes = build_grid_rects("eye", "obsidian_eye", 6, 6, 1, 0.522, 0.460, 0.998, 0.524, pad=0.0035)
    for r in r_eyes:
        reg(r)
    r_tassels = build_grid_rects("tassel", "hemp_tassel", 12, 6, 2, 0.522, 0.285, 0.998, 0.456, pad=0.0035)
    for r in r_tassels:
        reg(r)

    # Bottom Water-Harp Band (6 filaments, 13 beads, 6 plump teardrops)
    r_filaments = build_grid_rects("filament", "water_filament", 6, 6, 1, 0.002, 0.188, 0.500, 0.240, pad=0.003)
    for r in r_filaments:
        reg(r)
    r_teardrops = build_grid_rects("teardrop", "water_drop", 6, 6, 1, 0.504, 0.120, 0.998, 0.278, pad=0.004)
    for r in r_teardrops:
        reg(r)
    r_beads = build_grid_rects("bead", "water_bead", 13, 13, 1, 0.002, 0.006, 0.998, 0.114, pad=0.003)
    for r in r_beads:
        reg(r)

    # -----------------------------------------------------------------------
    # 1. SHALLOW CERAMIC/STONE WALKING BOWL (Z = 0.25..0.50, broad oval basin)
    # -----------------------------------------------------------------------
    bowl_cx, bowl_cy = 0.0, 0.0
    bowl_rx, bowl_ry = 0.285, 0.240
    bowl_prof = [
        (0.0, 0.245),
        (0.145, 0.262),
        (0.235, 0.312),
        (0.278, 0.375),
        (0.285, 0.432),
        (0.270, 0.480),
        (0.230, 0.502),
        (0.0, 0.494),
    ]
    mb.add_lathe(
        "ceramic_bowl",
        "ceramic_bowl",
        (bowl_cx, bowl_cy, 0.0),
        bowl_prof,
        segs=20,
        rect=r_bowl,
        scale_xyz=(1.0, bowl_ry / bowl_rx, 1.0),
    )

    # -----------------------------------------------------------------------
    # 2. COILED-ROPE WOVEN REED LID MAT (sits warmly atop bowl rim, Z = 0.485..0.542)
    # -----------------------------------------------------------------------
    lid_prof = [
        (0.0, 0.478),
        (0.220, 0.486),
        (0.260, 0.514),
        (0.200, 0.538),
        (0.0, 0.543),
    ]
    mb.add_lathe(
        "woven_lid",
        "woven_lid",
        (0.0, 0.0, 0.0),
        lid_prof,
        segs=18,
        rect=r_lid,
        scale_xyz=(1.0, 0.84, 1.0),
    )

    # -----------------------------------------------------------------------
    # 3. SIX GLOSSY OBSIDIAN BEAD EYES ON FRONT BOWL RIM (-Y face, Z = 0.440)
    # -----------------------------------------------------------------------
    eye_angles = [-25.0, -15.0, -5.0, +5.0, +15.0, +25.0]
    for idx, deg in enumerate(eye_angles):
        ang = math.radians(deg)
        ex = 0.282 * math.sin(ang)
        ey = -0.237 * math.cos(ang)
        ez = 0.440 + 0.004 * math.cos(ang * 2.5)
        mb.add_sphere(
            f"eye_{idx}",
            "obsidian_eye",
            (ex, ey, ez),
            radius=0.0155,
            segs=6,
            rings=4,
            rect=r_eyes[idx],
            scale_xyz=(1.0, 0.88, 1.0),
        )

    # -----------------------------------------------------------------------
    # 4. BRAIDED HEMP WAIST ROPE, 2 OVER-LID STRAPS & 12 KNOTTED TASSELS
    # -----------------------------------------------------------------------
    def waist_z(ny_unit: float) -> float:
        # Gentle smile-like droop at front (-Y, ny_unit = -1) matching drip_harpist.jpg
        return 0.362 + 0.012 * ny_unit

    waist_pts = []
    n_waist = 18
    for i in range(n_waist):
        th = 2.0 * math.pi * i / n_waist
        wx = 0.282 * math.cos(th)
        wy = 0.238 * math.sin(th)
        wz = waist_z(math.sin(th))
        waist_pts.append(Vector((wx, wy, wz)))
    mb.add_tube("waist_rope", "hemp_rope", waist_pts, radii=0.013, segs=5, rect=r_waist, closed_loop=True)

    # Twin braided hemp straps arcing over the woven lid left & right of the eyes
    for s_idx, sx in enumerate((-0.148, +0.148)):
        y_edge = 0.238 * math.sqrt(max(0.05, 1.0 - (sx / 0.285) ** 2))
        ny_front = -y_edge / 0.238
        ny_back = +y_edge / 0.238
        strap_pts = [
            Vector((sx * 1.03, -y_edge * 0.99, waist_z(ny_front) - 0.004)),
            Vector((sx * 1.03, -y_edge * 0.92, 0.470)),
            Vector((sx * 0.88, 0.0, 0.545)),
            Vector((sx * 1.03, +y_edge * 0.92, 0.470)),
            Vector((sx * 1.03, +y_edge * 0.99, waist_z(ny_back) - 0.004)),
        ]
        mb.add_tube(f"strap_{s_idx}", "hemp_rope", strap_pts, radii=0.0105, segs=4, rect=r_straps[s_idx])

    # 12 chunky knotted hemp tassels hanging cleanly from waist_rope (every top embedded squarely inside waist_rope!)
    tassel_angles_deg = [
        -152, -124, -96, -70, -45, -22, 0, 22, 45, 70, 96, 132
    ]
    for t_idx, deg in enumerate(tassel_angles_deg):
        rad = math.radians(deg)
        nx = math.sin(rad)
        ny = -math.cos(rad)
        tx0 = 0.280 * nx
        ty0 = 0.236 * ny
        tz0 = waist_z(ny)
        t_pts = [
            Vector((tx0 * 0.98, ty0 * 0.98, tz0 + 0.002)),
            Vector((tx0 * 1.06, ty0 * 1.06, tz0 - 0.088)),
        ]
        t_rads = [0.0135, 0.0235]
        mb.add_tube(f"tassel_{t_idx}", "hemp_tassel", t_pts, radii=t_rads, segs=4, rect=r_tassels[t_idx], cap_scale=0.5)

    # -----------------------------------------------------------------------
    # 5. SIX PLAYFUL SPLAYED SLATE WALKING LEGS (feet cleanly planted at Z = 0.0)
    # -----------------------------------------------------------------------
    leg_defs = [
        (Vector((0.00, -0.15, 0.30)), Vector((0.00, -0.25, 0.24)), Vector((-0.02, -0.26, 0.12)), Vector((-0.03, -0.25, 0.012))),
        (Vector((-0.20, -0.05, 0.31)), Vector((-0.36, -0.08, 0.32)), Vector((-0.41, -0.09, 0.16)), Vector((-0.41, -0.08, 0.012))),
        (Vector((-0.14, 0.05, 0.29)), Vector((-0.22, 0.07, 0.22)), Vector((-0.21, 0.08, 0.11)), Vector((-0.19, 0.09, 0.012))),
        (Vector((0.20, -0.04, 0.31)), Vector((0.35, -0.06, 0.31)), Vector((0.39, -0.07, 0.16)), Vector((0.37, -0.06, 0.012))),
        (Vector((0.14, 0.08, 0.29)), Vector((0.21, 0.14, 0.22)), Vector((0.20, 0.18, 0.11)), Vector((0.18, 0.19, 0.012))),
        (Vector((0.00, 0.16, 0.30)), Vector((0.01, 0.27, 0.25)), Vector((0.02, 0.30, 0.12)), Vector((0.02, 0.31, 0.012))),
    ]
    leg_rads = [0.028, 0.023, 0.018, 0.013, 0.0085]
    for l_idx, (p0, p1, p2, p3) in enumerate(leg_defs):
        pts = sample_bezier(p0, p1, p2, p3, 5)
        mb.add_tube(f"leg_{l_idx}", "slate_limb", pts, radii=leg_rads, segs=5, rect=r_limbs[l_idx], cap_scale=0.9)

    # -----------------------------------------------------------------------
    # 6. TWO UPRAISED ARMS, GRIPPING/PINCHING HANDS & FOREARM CORD SPOOL
    # -----------------------------------------------------------------------
    l_arm_pts = sample_bezier(
        Vector((-0.22, -0.05, 0.44)),
        Vector((-0.45, -0.09, 0.60)),
        Vector((-0.44, -0.11, 0.78)),
        Vector((-0.33, -0.10, 0.90)),
        6,
    )
    l_arm_rads = [0.036, 0.028, 0.023, 0.021, 0.019, 0.022]
    mb.add_tube("arm_left", "slate_limb", l_arm_pts, radii=l_arm_rads, segs=5, rect=r_limbs[6])

    r_arm_pts = sample_bezier(
        Vector((0.22, -0.05, 0.44)),
        Vector((0.46, -0.07, 0.56)),
        Vector((0.46, -0.10, 0.75)),
        Vector((0.25, -0.10, 0.82)),
        6,
    )
    r_arm_rads = [0.036, 0.028, 0.023, 0.021, 0.019, 0.021]
    mb.add_tube("arm_right", "slate_limb", r_arm_pts, radii=r_arm_rads, segs=5, rect=r_limbs[7])

    # Forearm Dangling Wound-Cord Bobbin / Spool on Right Arm (+X)
    # Clean vertical hanger cord from upper forearm down into bone-flanged spool (zero self-crossing!)
    spool_top = r_arm_pts[3]  # upper right forearm bend (~+0.40, -0.09, 0.69)
    spool_center = Vector((0.39, -0.09, 0.565))
    hanger_pts = [
        spool_top + Vector((0.0, 0.0, 0.008)),
        spool_top.lerp(spool_center, 0.50) + Vector((-0.005, -0.003, 0.0)),
        spool_center + Vector((0.0, 0.0, -0.004)),
    ]
    mb.add_tube("spool_loop", "hemp_rope", hanger_pts, radii=[0.011, 0.0075, 0.010], segs=5, rect=r_spool_loop)

    spool_prof = [
        (0.0, -0.048),
        (0.024, -0.040),
        (0.017, -0.018),
        (0.017, +0.018),
        (0.024, +0.040),
        (0.0, +0.048),
    ]
    mb.add_lathe(
        "spool_bobbin",
        "spool_bobbin",
        spool_center,
        spool_prof,
        segs=8,
        rect=r_spool_body,
        rot_euler=(math.radians(12.0), math.radians(62.0), math.radians(-8.0)),
    )

    # -----------------------------------------------------------------------
    # 7. CURVED IVORY/BONE HARP BOW (Z = 0.87..1.00 across top crown!)
    # -----------------------------------------------------------------------
    bow_pts = sample_bezier(
        Vector((-0.36, -0.10, 0.87)),
        Vector((-0.20, -0.11, 0.995)),
        Vector((0.04, -0.11, 1.015)),
        Vector((0.20, -0.10, 0.945)),
        9,
    )
    bow_rads = [0.013, 0.015, 0.016, 0.015, 0.014, 0.0125, 0.010, 0.0075, 0.004]
    mb.add_tube("ivory_bow", "ivory_bow", bow_pts, radii=bow_rads, segs=5, rect=r_bow, cap_scale=0.95)

    # Left Hand: 3 stylized slate fingers gripping cleanly around bow_pts[1..2]
    l_wrist = l_arm_pts[-1]
    l_grip = bow_pts[1]
    l_fingers_pts = [
        [l_wrist + Vector((-0.002, -0.003, 0.003)), l_wrist + Vector((0.025, -0.01, 0.042)), l_grip + Vector((0.065, -0.005, 0.002))],
        [l_wrist + Vector((0.001, 0.003, 0.001)), l_wrist + Vector((0.032, 0.005, 0.028)), l_grip + Vector((0.045, 0.008, -0.012))],
        [l_wrist + Vector((0.002, -0.002, -0.004)), l_wrist + Vector((0.016, -0.012, -0.005)), l_grip + Vector((0.015, -0.012, -0.012))],
    ]
    for fi, fpts in enumerate(l_fingers_pts):
        frads = [0.012, 0.0095, 0.0055]
        mb.add_tube(f"l_finger_{fi}", "slate_limb", fpts, radii=frads, segs=4, rect=r_fingers[fi])

    # Right Hand: Iconic delicate pinch fingers meeting cleanly around the plucked water bead!
    r_wrist = r_arm_pts[-1]
    plucked_pos = Vector((0.128, -0.10, 0.818))
    r_fingers_pts = [
        [r_wrist + Vector((0.002, -0.003, 0.004)), Vector((0.198, -0.10, 0.868)), plucked_pos + Vector((0.006, 0.0, 0.010))],
        [r_wrist + Vector((-0.001, 0.003, -0.004)), Vector((0.194, -0.10, 0.796)), plucked_pos + Vector((0.006, 0.0, -0.009))],
        [r_wrist + Vector((0.003, 0.005, 0.001)), r_wrist + Vector((-0.025, 0.015, 0.015)), r_wrist + Vector((-0.045, 0.018, 0.002))],
    ]
    for fi, fpts in enumerate(r_fingers_pts):
        frads = [0.012, 0.0095, 0.0052]
        mb.add_tube(f"r_finger_{fi}", "slate_limb", fpts, radii=frads, segs=4, rect=r_fingers[3 + fi])

    # -----------------------------------------------------------------------
    # 8. SIX GLOSSY AQUA WATER-BEAD HARP STRINGS (gossamer filaments + jewel teardrops!)
    # -----------------------------------------------------------------------
    string_specs = [
        (0.36, Vector((-0.325, -0.095, 0.708)), 0.078, 0.029),
        (0.47, Vector((-0.242, -0.098, 0.654)), 0.082, 0.031),
        (0.58, Vector((-0.158, -0.100, 0.616)), 0.086, 0.033),
        (0.69, Vector((-0.072, -0.100, 0.596)), 0.088, 0.034),
        (0.79, Vector((0.012, -0.100, 0.602)), 0.086, 0.033),
        (0.89, Vector((0.090, -0.100, 0.628)), 0.080, 0.030),
    ]

    def eval_bow(t: float) -> Vector:
        p0, p1, p2, p3 = (
            Vector((-0.36, -0.10, 0.87)),
            Vector((-0.20, -0.11, 0.995)),
            Vector((0.04, -0.11, 1.015)),
            Vector((0.20, -0.10, 0.945)),
        )
        u = 1.0 - t
        return (u**3) * p0 + 3 * (u**2) * t * p1 + 3 * u * (t**2) * p2 + (t**3) * p3

    bead_cursor = 0
    for s_idx, (bt, bot_pos, d_len, d_r) in enumerate(string_specs):
        top_anchor = eval_bow(bt)
        if s_idx == 5:
            fil_pts = [top_anchor, plucked_pos, bot_pos]
            fil_rads = [0.0028, 0.0032, 0.0044]
            drop_axis = (bot_pos - plucked_pos).normalized()
        else:
            fil_pts = [top_anchor, bot_pos]
            fil_rads = [0.0028, 0.0044]
            drop_axis = (bot_pos - top_anchor).normalized()

        mb.add_tube(
            f"filament_{s_idx}",
            "water_filament",
            fil_pts,
            radii=fil_rads,
            segs=4,
            rect=r_filaments[s_idx],
            cap_scale=0.6,
        )

        if s_idx == 5:
            mb.add_sphere("bead_plucked", "water_bead", plucked_pos, radius=0.0175, segs=6, rings=3, rect=r_beads[bead_cursor])
            bead_cursor += 1
            for k, frac in enumerate((0.36, 0.68)):
                bp = plucked_pos.lerp(bot_pos, frac)
                br = 0.0135 + 0.0062 * k
                mb.add_sphere(f"bead_5_{k}", "water_bead", bp, radius=br, segs=6, rings=3, rect=r_beads[bead_cursor])
                bead_cursor += 1
        else:
            for k, frac in enumerate((0.40, 0.72)):
                bp = top_anchor.lerp(bot_pos, frac)
                br = 0.0135 + 0.0072 * k
                mb.add_sphere(f"bead_{s_idx}_{k}", "water_bead", bp, radius=br, segs=6, rings=3, rect=r_beads[bead_cursor])
                bead_cursor += 1

        mb.add_teardrop(
            f"teardrop_{s_idx}",
            "water_drop",
            bot_pos,
            axis_dir=drop_axis,
            length=d_len,
            max_r=d_r,
            segs=7,
            rect=r_teardrops[s_idx],
        )

    assert bead_cursor == len(r_beads), f"Used {bead_cursor} bead rects of {len(r_beads)}"

    # -----------------------------------------------------------------------
    # Normalize exact bounding box: Z_min == 0.0, X/Y centered, max_extent == 1.0
    # -----------------------------------------------------------------------
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)

    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale = 1.0 / max(max_x - min_x, max_y - min_y, max_z - min_z)

    norm_verts = [Vector(((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata(norm_verts, [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly, (uv0, uv1, uv2), sm in zip(mesh.polygons, mb.face_uvs, mb.face_smooth):
        poly.use_smooth = sm
        loops = poly.loop_indices
        uv_layer.data[loops[0]].uv = uv0
        uv_layer.data[loops[1]].uv = uv1
        uv_layer.data[loops[2]].uv = uv2
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painting (Albedo, ORM, Normal, Emissive)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, freq_y: float, freq_x: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gy = max(2, int(round(freq_y)))
    gx = max(2, int(round(freq_x)))
    grid = rng.random((gy + 1, gx + 1), dtype=np.float32)
    grid[-1, :] = grid[0, :]
    grid[:, -1] = grid[:, 0]

    ys = np.linspace(0.0, gy, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, gx, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    yf = ys - yi
    xf = xs - xi
    yf = yf * yf * (3.0 - 2.0 * yf)
    xf = xf * xf * (3.0 - 2.0 * xf)

    v00 = grid[yi[:, None], xi[None, :]]
    v10 = grid[yi[:, None], (xi + 1)[None, :]]
    v01 = grid[(yi + 1)[:, None], xi[None, :]]
    v11 = grid[(yi + 1)[:, None], (xi + 1)[None, :]]
    top = v00 * (1.0 - xf[None, :]) + v10 * xf[None, :]
    bot = v01 * (1.0 - xf[None, :]) + v11 * xf[None, :]
    return top * (1.0 - yf[:, None]) + bot * yf[:, None]


def fbm_2d(h: int, w: int, base_f: float, seed: int) -> np.ndarray:
    n1 = value_noise_2d(h, w, base_f, base_f, seed)
    n2 = value_noise_2d(h, w, base_f * 2.0, base_f * 2.0, seed + 17)
    n3 = value_noise_2d(h, w, base_f * 4.0, base_f * 4.0, seed + 53)
    return 0.58 * n1 + 0.28 * n2 + 0.14 * n3


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    dy = np.gradient(height, axis=0) * strength
    dx = np.gradient(height, axis=1) * strength
    nx = -dx
    ny = dy  # glTF/OpenGL +Y up normal convention
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    alb = np.full((S, S, 3), [0.32, 0.36, 0.40], dtype=np.float32)
    orm = np.full((S, S, 3), [0.95, 0.55, 0.0], dtype=np.float32)
    nrm = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emi = np.zeros((S, S, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        # Expand paint region by 3 px bleed margin (clamped to atlas) so mipmaps never bleed background!
        x0 = max(0, int(math.floor(rect.u0 * S)) - 2)
        x1 = min(S, int(math.ceil(rect.u1 * S)) + 2)
        # Note: UV v=0 is image bottom (row S-1), v=1 is image top (row 0)
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)) - 2)
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)) + 2)
        bh, bw = y1 - y0, x1 - x0
        if bh <= 0 or bw <= 0:
            continue

        # Local UV coordinates as full (bh, bw) grids: u in [0,1] left->right, v in [0,1] bottom->top
        u, v = np.meshgrid(
            np.linspace(0.0, 1.0, bw, dtype=np.float32),
            np.linspace(1.0, 0.0, bh, dtype=np.float32),
        )

        role = rect.role
        if role == "ceramic_bowl":
            noise = fbm_2d(bh, bw, 11.0, 101)
            speck = value_noise_2d(bh, bw, 46.0, 46.0, 109)
            # Wet handcrafted slate-charcoal stoneware gradient with organic glaze variation
            base_r = 0.23 + 0.14 * v + 0.10 * (noise - 0.5)
            base_g = 0.26 + 0.15 * v + 0.10 * (noise - 0.5)
            base_b = 0.31 + 0.16 * v + 0.11 * (noise - 0.5)
            wet_spots = (speck > 0.82).astype(np.float32)
            base_r += 0.06 * wet_spots
            base_g += 0.07 * wet_spots
            base_b += 0.08 * wet_spots

            # Carved expressive horizontal mouth groove centered on front face (u ≈ 0.5, v ≈ 0.55)
            du_m = (u - 0.50) / 0.102
            dv_m = (v - (0.548 - 0.008 * np.cos(np.clip(du_m, -1.0, 1.0) * math.pi * 0.5))) / 0.017
            mouth_mask = np.exp(-0.5 * (du_m**6 + dv_m**2))
            base_r = base_r * (1.0 - 0.84 * mouth_mask) + 0.025 * mouth_mask
            base_g = base_g * (1.0 - 0.84 * mouth_mask) + 0.025 * mouth_mask
            base_b = base_b * (1.0 - 0.84 * mouth_mask) + 0.032 * mouth_mask

            waist_ao = 1.0 - 0.32 * np.exp(-((v - 0.43) / 0.048) ** 2)
            rim_ao = 1.0 - 0.24 * np.exp(-((v - 0.83) / 0.038) ** 2)
            ao = np.clip((0.76 + 0.24 * v) * waist_ao * rim_ao * (1.0 - 0.55 * mouth_mask), 0.30, 1.0)

            rough = np.clip(0.39 + 0.14 * (noise - 0.5) - 0.20 * wet_spots, 0.14, 0.60)
            hmap = 0.24 * noise - 0.55 * mouth_mask + 0.08 * wet_spots

            alb[y0:y1, x0:x1] = np.clip(np.stack([base_r, base_g, base_b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.06)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(hmap, strength=3.6)

        elif role == "woven_lid":
            # Concentric coiled reed/hemp spiral mat (v=1 is center apex, v=0.35 is outer rim!)
            noise = fbm_2d(bh, bw, 14.0, 202)
            coils = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 16.0)
            stitch = 0.5 + 0.5 * np.sin(u * 2.0 * math.pi * 48.0 + v * 12.0)
            weave = 0.65 * coils + 0.35 * stitch
            r = 0.44 + 0.18 * weave + 0.06 * (noise - 0.5)
            g = 0.40 + 0.16 * weave + 0.05 * (noise - 0.5)
            b = 0.34 + 0.14 * weave + 0.05 * (noise - 0.5)
            ao = np.clip(0.68 + 0.32 * weave, 0.45, 1.0)
            rough = np.clip(0.88 - 0.08 * weave, 0.72, 0.96)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.35 * coils + 0.18 * stitch + 0.10 * noise, strength=4.0)

        elif role in ("hemp_rope", "hemp_tassel"):
            noise = fbm_2d(bh, bw, 10.0, 303 + idx)
            if role == "hemp_rope":
                twist = 0.5 + 0.5 * np.sin((u * 26.0 + v * 4.0) * 2.0 * math.pi)
                ao = np.clip(0.65 + 0.35 * twist, 0.45, 1.0)
                hmap = 0.32 * twist + 0.10 * noise
            else:
                # Knotted collar near u=0.15, vertical frayed hemp cords along u=0.25..1.0
                knot = np.exp(-((u - 0.16) / 0.09) ** 2)
                strands = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 10.0 + 0.8 * noise)
                twist = 0.65 * strands * (1.0 - 0.6 * knot) + 0.85 * knot
                ao = np.clip((0.68 + 0.32 * strands) * (0.72 + 0.28 * u), 0.42, 1.0)
                hmap = 0.30 * strands + 0.28 * knot
            r = 0.54 + 0.18 * twist + 0.05 * (noise - 0.5)
            g = 0.50 + 0.16 * twist + 0.05 * (noise - 0.5)
            b = 0.43 + 0.14 * twist + 0.04 * (noise - 0.5)
            rough = np.clip(0.86 - 0.06 * twist, 0.74, 0.95)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(hmap, strength=3.4)

        elif role == "slate_limb":
            noise = fbm_2d(bh, bw, 8.0, 404 + idx)
            # Smooth wet charcoal-slate limbs darkening slightly near joints & tips
            grad = 0.88 + 0.16 * np.sin(u * math.pi)
            r = (0.28 + 0.07 * (noise - 0.5)) * grad
            g = (0.31 + 0.07 * (noise - 0.5)) * grad
            b = (0.37 + 0.08 * (noise - 0.5)) * grad
            ao = np.clip(0.80 + 0.18 * np.sin(u * math.pi), 0.55, 1.0)
            rough = np.clip(0.32 + 0.12 * (noise - 0.5), 0.18, 0.48)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.06)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.16 * noise, strength=2.2)

        elif role == "ivory_bow":
            noise = fbm_2d(bh, bw, 12.0, 505)
            grain = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 12.0 + 3.0 * noise)
            # Warm aged pale bone/ivory tapering darker near grip handle (u < 0.2)
            grip_dark = 1.0 - 0.18 * np.exp(-((u - 0.12) / 0.12) ** 2)
            r = (0.80 + 0.08 * grain) * grip_dark
            g = (0.74 + 0.08 * grain) * grip_dark
            b = (0.62 + 0.07 * grain) * grip_dark
            ao = np.clip(0.86 + 0.12 * grain, 0.70, 1.0)
            rough = np.clip(0.42 - 0.06 * grain, 0.30, 0.54)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.14 * grain + 0.08 * noise, strength=2.0)

        elif role == "spool_bobbin":
            # Pale bone end-flanges (v < 0.28 or v > 0.72) + wound grey-hemp thread center!
            noise = fbm_2d(bh, bw, 10.0, 606)
            cord_band = ((v >= 0.28) & (v <= 0.72)).astype(np.float32)
            wraps = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 24.0)
            r = (1.0 - cord_band) * 0.80 + cord_band * (0.46 + 0.14 * wraps)
            g = (1.0 - cord_band) * 0.74 + cord_band * (0.44 + 0.13 * wraps)
            b = (1.0 - cord_band) * 0.62 + cord_band * (0.40 + 0.12 * wraps)
            rough = (1.0 - cord_band) * 0.42 + cord_band * 0.86
            ao = (1.0 - cord_band) * 0.92 + cord_band * (0.70 + 0.28 * wraps)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(cord_band * 0.35 * wraps + 0.08 * noise, strength=3.0)

        elif role == "obsidian_eye":
            # Glossy jet-obsidian bead with subtle crisp upper-left catchlight tint
            glint = np.exp(-(((u - 0.44) / 0.11) ** 2 + ((v - 0.68) / 0.14) ** 2))
            r = 0.03 + 0.55 * glint
            g = 0.04 + 0.62 * glint
            b = 0.06 + 0.72 * glint
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([np.full_like(r, 0.96), np.full_like(r, 0.05), np.full_like(r, 0.08)], axis=-1)
            emi[y0:y1, x0:x1] = np.clip(np.stack([0.12 * glint, 0.16 * glint, 0.22 * glint], axis=-1), 0.0, 1.0)

        elif role in ("water_drop", "water_bead", "water_filament"):
            # Stylized OPAQUE crystalline aqua water-drop shading:
            # Deep ocean-cerulean core + luminous sky-cyan caustic bottom belly + crisp white top specular crescent!
            if role == "water_filament":
                r = np.full_like(u + v, 0.58)
                g = np.full_like(u + v, 0.82)
                b = np.full_like(u + v, 0.95)
                emi_r, emi_g, emi_b = r * 0.30, g * 0.40, b * 0.52
                rough = np.full_like(r, 0.08)
            else:
                # Bottom caustic lens focus (v ≈ 0.22) + upper sky specular highlight (u ≈ 0.45, v ≈ 0.72)
                caustic = np.exp(-((v - 0.24) / 0.20) ** 2) * (0.55 + 0.45 * np.cos((u - 0.5) * 2.0 * math.pi))
                spec = np.exp(-(((u - 0.46) / 0.14) ** 2 + ((v - 0.72) / 0.14) ** 2))
                # Deep refracted slate-blue middle band (matches real water lens refraction in drip_harpist.jpg!)
                lens_mid = np.exp(-((v - 0.52) / 0.22) ** 2)
                r = 0.42 - 0.20 * lens_mid + 0.44 * caustic + 0.52 * spec
                g = 0.68 - 0.22 * lens_mid + 0.30 * caustic + 0.32 * spec
                b = 0.86 - 0.14 * lens_mid + 0.16 * caustic + 0.16 * spec
                emi_r = 0.12 + 0.30 * caustic + 0.25 * spec
                emi_g = 0.28 + 0.42 * caustic + 0.28 * spec
                emi_b = 0.44 + 0.46 * caustic + 0.30 * spec
                rough = np.full_like(r, 0.06)

            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([np.full_like(r, 0.98), rough, np.full_like(r, 0.10)], axis=-1)
            emi[y0:y1, x0:x1] = np.clip(np.stack([emi_r, emi_g, emi_b], axis=-1), 0.0, 1.0)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    for arr, path in [
        (alb, albedo_path),
        (orm, orm_path),
        (nrm, normal_path),
        (emi, emissive_path),
    ]:
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG", optimize=True)

    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_DripHarpist)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — subtle luminous aqua water-bead caustic glow!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.45

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
#   Col 1: Gallery Ref (drip_harpist.jpg)
#   Col 2: Matched Portrait 3/4
#   Col 3: Front (-Y)
#   Col 4: Side / Back 3/4 Profile
#   Col 5: BOPIS Cart 2.0m (Z=0.95m, 75 deg vFOV — Original 6,848t vs New)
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


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 20):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("DripHarpist_Studio")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.44, 0.46, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.62
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL", (-1.85, -2.25, 2.05), t, 150.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", (1.95, -1.85, 1.45), t, 95.0, 1.9, (0.92, 0.97, 1.0))
    add_area_light("Rim_BL", (-1.35, 2.35, 1.90), t, 125.0, 1.7, (0.94, 0.98, 1.0))
    add_area_light("Rim_BR", (1.95, 1.65, 1.35), t, 88.0, 1.6, (1.0, 0.96, 0.94))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="drip_harpist_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # Studio views from freshly re-imported GLB
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=20)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=50.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 portrait (gentle slight right-of-center angle matching drip_harpist.jpg!)
    im_3q = render_view("matched_3q", (0.28, -1.78, 0.62), (0.0, 0.0, 0.49), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.82, 0.50), (0.0, 0.0, 0.49), lens=48.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.35, 1.28, 0.65), (0.0, 0.0, 0.49), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop):
    # LEFT = Original collectibles.glb drip_harpist (6,848t) | RIGHT = New low-poly drip_harpist
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID and o.type == "MESH":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "drip_harpist not found in collectibles.glb"
    orig_obj.name = "drip_harpist_orig"

    before = {o.name for o in bpy.data.scene.objects if hasattr(bpy.data, "scene")} if False else {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck", (0.0, 0.05, CART_DECK_Z - 0.03), (3.0, 0.90, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82), (3.0, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back", (0.0, 0.54, 1.12), (3.0, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=20)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, "LEFT: Packed (6,848t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Packed (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (drip_harpist.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Drizzle Bead (drip_harpist, Gallery #55, Splashworks) — Neon Low-Poly Sculpt Proof ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255),
        font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212),
        font=f_sub,
    )

    row_meta = [
        ("COLOR", (56, 78, 108), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(240, 236, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 234, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 80, 114), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Drizzle Bead (drip_harpist) mesh...", flush=True)
    obj, atlas, shells_info = build_drip_harpist_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris:,} tris, {len(atlas)} non-overlapping UV islands", flush=True)

    print("[2/6] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...", flush=True)
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 drip_harpist.glb...", flush=True)
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...", flush=True)
    proc = subprocess.run(
        [
            sys.executable,
            str(PREFLIGHT_SCRIPT),
            str(glb_path),
            "--model",
            MODEL_ID,
            "--expected-assemblies",
            str(EXPECTED_ASSEMBLIES),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip(), flush=True)
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}", flush=True)
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}", flush=True)

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}: {cs_proc.stdout.strip()}", flush=True)

    print("[5/6] Writing metrics.json...", flush=True)
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Drizzle Bead",
        "gallery_source": 55,
        "brand": "Splashworks",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_packed": {
            "packed_triangles": 6848,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / 6848.0) * 100.0, 2),
            "packed_dims_blender_xyz": [0.885, 0.7486, 1.0],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...", flush=True)
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}", flush=True)

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("ERROR: Preflight gate failed — inspect preflight.json!", flush=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
