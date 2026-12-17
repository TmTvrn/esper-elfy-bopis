#!/usr/bin/env python3
"""
Neon Sculpt Worker — Tally Bloom (`petal_piper`, Gallery #56, Thimble)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `petal_piper`:
  - Target budget: ~2,900–3,500 tris (vs 6,467 packed tris in scenery/attic.glb = ~50% reduction)
  - 1 OPAQUE PBR material (`M_PetalPiper`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "petal_piper"
  - Node extras: {"model": "petal_piper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching casting/refs/petal_piper.jpg:
      1. Plump weathered olive-pistachio pear bulb body on 4 dark-tipped conical peg legs (grounded Z = 0.0)
      2. Diagonal oatmeal linen bandolier sash holding 6 turned warm-maple wooden tally pegs
      3. Deep plum-burgundy felted wool capelet with stand-up collar & burnished antique-brass clasp button
      4. Slender olive stem-neck flaring into wide tilted saucer-disk head with worried curved mouth &
         asymmetric antique-brass-rimmed magnifying glass lens eyes (giant left lens + smaller right lens)
      5. Left olive arm with plum cuff holding a notched wooden tally-wand/flute; right arm with plum cuff
         extending an upturned dark-tipped palm to summon the petal stream
      6. Swirling ribbon of 15 sculpted cupped rose-pink blossom petals threaded along a delicate musical
         breeze filament anchored into both the upturned palm and tally wand -> expected_assemblies == 1!
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png:
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Packed vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/petal_piper"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/petal_piper.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "petal_piper"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PetalPiper"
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
        radial_mod=None,
    ):
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * sx, p.y * sy, p.z * sz)))

        verts = [
            xform(Vector((0.0, 0.0, profile_rz[-1][1]))),
            xform(Vector((0.0, 0.0, profile_rz[0][1]))),
        ]
        inner_prof = list(reversed(profile_rz[1:-1]))
        n_rings = len(inner_prof)
        total_bands = n_rings + 1

        ring_ids = []
        for r_i, (rad, zv) in enumerate(inner_prof):
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rm = radial_mod(theta, r_i, n_rings) if radial_mod else 1.0
                r_eff = rad * rm
                row.append(len(verts))
                verts.append(xform(Vector((r_eff * math.cos(theta), r_eff * math.sin(theta), zv))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top = 1.0
        v_r0 = 1.0 - 1.0 / total_bands
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r0), (u1, v_r0)))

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

    def add_torus(
        self,
        name: str,
        role: str,
        center,
        major_r: float,
        minor_r: float,
        segs_u: int,
        segs_v: int,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        scale_xyz=(1.0, 1.0, 1.0),
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        grid = []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_petal(
        self,
        name: str,
        role: str,
        center: Vector,
        tangent: Vector,
        up_hint: Vector,
        length: float,
        width: float,
        thick: float,
        rect: AtlasRect,
    ):
        """Sculpted cupped rose-pink blossom petal oriented smoothly along `tangent`."""
        t = tangent.normalized()
        n = (up_hint - t * up_hint.dot(t))
        if n.length < 1e-5:
            n = Vector((0.0, 0.0, 1.0)).cross(t)
        n.normalize()
        b = t.cross(n).normalized()
        # Local Z = along length (t), Local X = width (b), Local Y = thickness (n)
        R = Matrix((b, n, t)).transposed()
        rot_e = R.to_euler("XYZ")
        hl = length * 0.5
        prof = [
            (0.0, -hl),
            (0.55, -hl * 0.65),
            (1.00, +hl * 0.05),
            (0.75, +hl * 0.68),
            (0.0, +hl),
        ]
        self.add_lathe(
            name,
            role,
            center,
            prof,
            segs=6,
            rect=rect,
            scale_xyz=(width * 0.5, thick * 0.5, 1.0),
            rot_euler=rot_e,
        )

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
        oval_ratio: float = 1.0,
    ):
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
            frames.append((ti, ni, ti.cross(ni).normalized()))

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
                p = pts[0] - ts * (rs * cap_scale * 0.55) + (ns * math.cos(th) + bs * math.sin(th) * oval_ratio) * (rs * 0.72)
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
                    verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th) * oval_ratio) * ri)
                rings_idx.append(row)

            te, ne, be = frames[-1]
            re = rads[-1]
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + te * (re * cap_scale * 0.55) + (ne * math.cos(th) + be * math.sin(th) * oval_ratio) * (re * 0.72)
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
                    verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th) * oval_ratio) * ri)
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
    p0, p1, p2, p3 = Vector(p0), Vector(p1), Vector(p2), Vector(p3)
    out = []
    for i in range(n):
        t = i / (n - 1)
        u = 1.0 - t
        out.append((u**3) * p0 + 3 * (u**2) * t * p1 + 3 * u * (t**2) * p2 + (t**3) * p3)
    return out


# ---------------------------------------------------------------------------
# Sculpt Geometry Builder for `petal_piper` (Tally Bloom)
# ---------------------------------------------------------------------------
def build_petal_piper_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # Deterministic Non-Overlapping UV Atlas Layout (1024 x 1024)
    #   Top-Left  (0.00..0.48, 0.56..1.00): Bulb Body + Saucer Head
    #   Top-Right (0.48..1.00, 0.56..1.00): Plum Capelet + Collar + Linen Sash + Clasp + Brass Bezels + Lenses
    #   Mid-Band  (0.00..1.00, 0.24..0.56): 4 Legs + Neck + 2 Arms + 2 Cuffs + 2 Palms + 6 Fingers + Wand + 6 Tally Pegs
    #   Bot-Band  (0.00..1.00, 0.00..0.24): Musical Breeze Ribbon + 15 Sculpted Rose-Pink Blossom Petals!
    # -----------------------------------------------------------------------
    r_body = reg(AtlasRect("bulb_body", "olive_body", 0.006, 0.745, 0.474, 0.994))
    r_head = reg(AtlasRect("saucer_head", "olive_head", 0.006, 0.566, 0.474, 0.736))

    r_cape = reg(AtlasRect("plum_cape", "plum_wool", 0.486, 0.765, 0.994, 0.994))
    r_collar = reg(AtlasRect("plum_collar", "plum_wool", 0.486, 0.665, 0.740, 0.756))
    r_sash = reg(AtlasRect("linen_sash", "linen_sash", 0.748, 0.665, 0.994, 0.756))

    r_bezel_l = reg(AtlasRect("bezel_l", "brass_metal", 0.486, 0.566, 0.610, 0.656))
    r_bezel_r = reg(AtlasRect("bezel_r", "brass_metal", 0.618, 0.566, 0.720, 0.656))
    r_clasp = reg(AtlasRect("clasp", "brass_metal", 0.728, 0.566, 0.810, 0.656))
    r_lens_l = reg(AtlasRect("lens_l", "glass_lens", 0.818, 0.566, 0.910, 0.656))
    r_lens_r = reg(AtlasRect("lens_r", "glass_lens", 0.916, 0.566, 0.994, 0.656))

    # Mid-band: legs (4), neck (1), arms (2), palms (2), fingers (6), cuffs (2), wand (1), pegs (6)
    r_legs = build_grid_rects("leg", "olive_leg", 4, 4, 1, 0.002, 0.440, 0.420, 0.556, pad=0.0035)
    for r in r_legs:
        reg(r)
    r_neck = reg(AtlasRect("neck", "olive_limb", 0.426, 0.444, 0.520, 0.552))
    r_arms = build_grid_rects("arm", "olive_limb", 2, 2, 1, 0.526, 0.440, 0.740, 0.556, pad=0.0035)
    for r in r_arms:
        reg(r)
    r_cuffs = build_grid_rects("cuff", "plum_wool", 2, 2, 1, 0.746, 0.440, 0.996, 0.556, pad=0.0035)
    for r in r_cuffs:
        reg(r)

    r_palms = build_grid_rects("palm", "olive_limb", 2, 2, 1, 0.002, 0.340, 0.180, 0.434, pad=0.003)
    for r in r_palms:
        reg(r)
    r_fingers = build_grid_rects("finger", "olive_finger", 6, 6, 1, 0.184, 0.340, 0.600, 0.434, pad=0.003)
    for r in r_fingers:
        reg(r)
    r_wand = reg(AtlasRect("tally_wand", "tally_wood", 0.606, 0.344, 0.994, 0.430))
    r_pegs = build_grid_rects("peg", "wood_peg", 6, 6, 1, 0.002, 0.246, 0.620, 0.334, pad=0.003)
    for r in r_pegs:
        reg(r)
    r_breeze = reg(AtlasRect("breeze_ribbon", "petal_breeze", 0.628, 0.250, 0.994, 0.330))

    # Bottom band: 15 rose-pink blossom petals in 5x3 grid
    r_petals = build_grid_rects("petal", "pink_petal", 15, 5, 3, 0.002, 0.004, 0.998, 0.238, pad=0.0035)
    for r in r_petals:
        reg(r)

    # =======================================================================
    # 1. PLUMP OLIVE-PISTACHIO PEAR BULB BODY & 4 DARK-TIPPED CONICAL LEGS
    # =======================================================================
    bx, by = -0.090, 0.015  # Shifted slightly left so petal swirl balances X cleanly!
    body_prof = [
        (0.0, 0.112),
        (0.110, 0.130),
        (0.185, 0.185),
        (0.214, 0.265),
        (0.200, 0.355),
        (0.158, 0.432),
        (0.095, 0.488),
        (0.0, 0.505),
    ]
    mb.add_lathe("bulb_body", "olive_body", (bx, by, 0.0), body_prof, segs=20, rect=r_body, scale_xyz=(1.0, 0.95, 1.0))

    # 4 sturdy conical peg legs with dark dipped tips touching Z = 0.0 cleanly!
    leg_specs = [
        # Front-center-left prominent leg
        (Vector((bx + 0.005, by - 0.115, 0.175)), Vector((bx + 0.015, by - 0.145, 0.014))),
        # Front-outer-left leg
        (Vector((bx - 0.135, by - 0.035, 0.190)), Vector((bx - 0.175, by - 0.048, 0.014))),
        # Right-front/mid leg
        (Vector((bx + 0.128, by + 0.010, 0.190)), Vector((bx + 0.158, by + 0.015, 0.014))),
        # Rear stabilizer leg
        (Vector((bx - 0.015, by + 0.135, 0.185)), Vector((bx - 0.018, by + 0.168, 0.014))),
    ]
    for li, (p_top, p_bot) in enumerate(leg_specs):
        p_mid = p_top.lerp(p_bot, 0.5)
        mb.add_tube(f"leg_{li}", "olive_leg", [p_top, p_mid, p_bot], radii=[0.044, 0.028, 0.013], segs=6, rect=r_legs[li], cap_scale=0.95)

    # =======================================================================
    # 2. DIAGONAL OATMEAL LINEN BANDOLIER SASH & 6 TURNED WOODEN TALLY PEGS
    # =======================================================================
    sash_pts = []
    n_sash = 18
    for i in range(n_sash):
        th = 2.0 * math.pi * i / n_sash
        # Diagonal tilted ellipse hugging the bulb body: lower-left -> upper-right on front (-Y)!
        ux = math.cos(th)
        uy = math.sin(th)
        zs = 0.305 + 0.095 * ux  # rises cleanly from left (-X, Z=0.21) to right (+X, Z=0.40)
        # Approximate body radius at height zs
        t_h = max(0.0, min(1.0, (zs - 0.112) / (0.505 - 0.112)))
        r_body_z = 0.214 * math.sin(t_h * math.pi * 0.85 + 0.25)
        r_s = max(0.14, r_body_z) + 0.004
        sash_pts.append(Vector((bx + r_s * ux, by + r_s * 0.95 * uy, zs)))
    mb.add_tube("linen_sash", "linen_sash", sash_pts, radii=0.028, segs=5, rect=r_sash, closed_loop=True, oval_ratio=0.42)

    # 6 cute turned wooden tally pegs tucked diagonally across the front of the linen sash!
    peg_prof = [
        (0.0, -0.042),
        (0.0085, -0.038),
        (0.0095, +0.018),
        (0.0155, +0.026),  # cute mushroom cap!
        (0.0145, +0.038),
        (0.0, +0.042),
    ]
    for pi in range(6):
        frac = pi / 5.0
        ang_deg = -52.0 + frac * 102.0  # sweeps cleanly across front face from lower-left to upper-right!
        rad = math.radians(ang_deg)
        ux = math.sin(rad)
        uy = -math.cos(rad)
        zs = 0.305 + 0.095 * ux
        t_h = max(0.0, min(1.0, (zs - 0.112) / (0.505 - 0.112)))
        r_s = max(0.14, 0.214 * math.sin(t_h * math.pi * 0.85 + 0.25)) + 0.012
        p_pos = Vector((bx + r_s * ux, by + r_s * 0.95 * uy, zs))
        # Tilt peg perpendicular to diagonal sash slope (~26 deg)
        mb.add_lathe(
            f"peg_{pi}",
            "wood_peg",
            p_pos,
            peg_prof,
            segs=6,
            rect=r_pegs[pi],
            rot_euler=(math.radians(16.0), math.radians(-22.0), math.radians(ang_deg * 0.4)),
        )

    # =======================================================================
    # 3. DEEP PLUM WOOL CAPELET, STAND-UP COLLAR & ANTIQUE-BRASS CLASP
    # =======================================================================
    cape_prof = [
        (0.0, 0.405),
        (0.228, 0.415),  # crisp shoulder capelet drape clearing belly sash & clasp!
        (0.198, 0.462),
        (0.135, 0.504),
        (0.072, 0.530),
        (0.0, 0.534),
    ]

    def cape_scallop(theta: float, r_i: int, n_rings: int) -> float:
        hem_w = max(0.0, (r_i - 1) / max(1, n_rings - 1))
        return 1.0 + 0.10 * hem_w * math.cos(5.0 * (theta - math.pi * 0.5))

    mb.add_lathe(
        "plum_cape",
        "plum_wool",
        (bx, by + 0.010, 0.0),
        cape_prof,
        segs=20,
        rect=r_cape,
        scale_xyz=(1.06, 0.88, 1.0),
        radial_mod=cape_scallop,
    )

    # High jaunty plum stand-up collar encircling the slender olive neck
    collar_prof = [
        (0.0, 0.486),
        (0.072, 0.490),
        (0.088, 0.534),
        (0.098, 0.584),
        (0.074, 0.586),
        (0.056, 0.520),
        (0.0, 0.515),
    ]
    mb.add_lathe("plum_collar", "plum_wool", (bx, by, 0.0), collar_prof, segs=16, rect=r_collar, scale_xyz=(1.02, 0.94, 1.0))

    # Burnished antique-brass clasp button sitting proudly on front-right chest of capelet!
    clasp_prof = [(0.0, -0.014), (0.028, -0.011), (0.031, 0.0), (0.026, 0.011), (0.0, 0.014)]
    mb.add_lathe(
        "brass_clasp",
        "brass_metal",
        (bx + 0.068, by - 0.155, 0.468),
        clasp_prof,
        segs=10,
        rect=r_clasp,
        rot_euler=(math.radians(78.0), math.radians(12.0), math.radians(-22.0)),
    )

    # =======================================================================
    # 4. SLENDER OLIVE STEM-NECK, WIDE TILTED SAUCER HEAD & BRASS LENS EYES
    # =======================================================================
    neck_pts = sample_bezier(
        Vector((bx, by, 0.460)),
        Vector((bx - 0.005, by - 0.006, 0.560)),
        Vector((bx - 0.016, by - 0.014, 0.660)),
        Vector((bx - 0.028, by - 0.020, 0.742)),
        5,
    )
    mb.add_tube("olive_neck", "olive_limb", neck_pts, radii=[0.042, 0.032, 0.025, 0.024, 0.036], segs=6, rect=r_neck)

    # Wide flat tilted oval saucer-disk head (iconic botanical silhouette!)
    head_c = Vector((bx - 0.032, by - 0.024, 0.748))
    head_rot = (math.radians(-12.0), math.radians(-12.0), math.radians(6.0))
    head_prof = [
        (0.0, -0.032),
        (0.065, -0.028),
        (0.135, -0.012),
        (0.158, +0.004),
        (0.142, +0.022),
        (0.085, +0.030),
        (0.0, +0.033),
    ]
    mb.add_lathe("saucer_head", "olive_head", head_c, head_prof, segs=20, rect=r_head, scale_xyz=(1.02, 0.74, 1.0), rot_euler=head_rot)

    # Asymmetric Twin Brass-Rimmed Glass Lens Eyes perched PROUDLY on top of saucer head facing -Y front!
    # Giant Left Magnifying Lens Eye (raised high on saucer brow so entire brass ring & lens gleam forward!)
    eye_l_c = head_c + Vector((-0.034, -0.044, 0.068))
    eye_l_rot = (math.radians(84.0), math.radians(-6.0), math.radians(10.0))
    mb.add_torus("brass_bezel_l", "brass_metal", eye_l_c, major_r=0.060, minor_r=0.0155, segs_u=16, segs_v=5, rect=r_bezel_l, rot_euler=eye_l_rot, scale_xyz=(1.0, 1.0, 1.35))
    mb.add_sphere("glass_lens_l", "glass_lens", eye_l_c + Vector((0.0, -0.006, 0.0)), radius=0.058, segs=14, rings=5, rect=r_lens_l, scale_xyz=(1.0, 0.52, 1.0), rot_euler=(math.radians(-6.0), math.radians(-6.0), math.radians(10.0)))

    # Smaller Right Brass Lens Eye perched cleanly beside it!
    eye_r_c = head_c + Vector((+0.070, -0.040, 0.058))
    eye_r_rot = (math.radians(84.0), math.radians(-4.0), math.radians(-8.0))
    mb.add_torus("brass_bezel_r", "brass_metal", eye_r_c, major_r=0.031, minor_r=0.0095, segs_u=12, segs_v=5, rect=r_bezel_r, rot_euler=eye_r_rot, scale_xyz=(1.0, 1.0, 1.35))
    mb.add_sphere("glass_lens_r", "glass_lens", eye_r_c + Vector((0.0, -0.004, 0.0)), radius=0.0295, segs=10, rings=4, rect=r_lens_r, scale_xyz=(1.0, 0.55, 1.0), rot_euler=(math.radians(-6.0), math.radians(-4.0), math.radians(-8.0)))

    # =======================================================================
    # 5. TWO OLIVE ARMS, PLUM CUFFS, DARK-TIPPED HANDS & NOTCHED TALLY WAND
    # =======================================================================
    arm_l_pts = sample_bezier(
        Vector((bx - 0.125, by - 0.055, 0.435)),
        Vector((bx - 0.085, by - 0.135, 0.462)),
        Vector((bx - 0.010, by - 0.150, 0.504)),
        Vector((bx + 0.078, by - 0.135, 0.562)),
        5,
    )
    mb.add_tube("arm_left", "olive_limb", arm_l_pts, radii=[0.032, 0.026, 0.023, 0.022, 0.021], segs=5, rect=r_arms[0])

    cuff_prof = [(0.0, -0.024), (0.031, -0.022), (0.033, 0.0), (0.031, 0.022), (0.0, 0.024)]
    mb.add_lathe("cuff_left", "plum_wool", arm_l_pts[3], cuff_prof, segs=10, rect=r_cuffs[0], rot_euler=(math.radians(15.0), math.radians(52.0), math.radians(20.0)))

    l_hand_c = arm_l_pts[-1] + Vector((0.020, -0.005, 0.018))
    mb.add_sphere("palm_left", "olive_limb", l_hand_c, radius=0.026, segs=8, rings=4, rect=r_palms[0], scale_xyz=(1.1, 0.9, 1.0))
    l_fings = [
        [l_hand_c + Vector((0.006, -0.004, 0.014)), l_hand_c + Vector((0.034, -0.016, 0.022))],
        [l_hand_c + Vector((0.008, -0.006, 0.000)), l_hand_c + Vector((0.038, -0.018, 0.004))],
        [l_hand_c + Vector((0.004, -0.004, -0.012)), l_hand_c + Vector((0.030, -0.016, -0.014))],
    ]
    for fi, fpts in enumerate(l_fings):
        mb.add_tube(f"l_finger_{fi}", "olive_finger", fpts, radii=[0.011, 0.0075], segs=4, rect=r_fingers[fi])

    wand_bot = l_hand_c + Vector((0.008, -0.012, -0.055))
    wand_top = Vector((0.185, by - 0.115, 0.860))
    wand_pts = [wand_bot.lerp(wand_top, t) for t in (0.0, 0.25, 0.50, 0.75, 1.0)]
    mb.add_tube("tally_wand", "tally_wood", wand_pts, radii=[0.0135, 0.014, 0.0145, 0.0145, 0.0135], segs=6, rect=r_wand, cap_scale=0.6)

    arm_r_pts = sample_bezier(
        Vector((bx + 0.155, by - 0.025, 0.435)),
        Vector((bx + 0.215, by - 0.060, 0.398)),
        Vector((bx + 0.270, by - 0.088, 0.422)),
        Vector((bx + 0.312, by - 0.098, 0.456)),
        5,
    )
    mb.add_tube("arm_right", "olive_limb", arm_r_pts, radii=[0.032, 0.026, 0.023, 0.022, 0.021], segs=5, rect=r_arms[1])
    mb.add_lathe("cuff_right", "plum_wool", arm_r_pts[3], cuff_prof, segs=10, rect=r_cuffs[1], rot_euler=(math.radians(10.0), math.radians(60.0), math.radians(-15.0)))

    r_hand_c = arm_r_pts[-1] + Vector((0.032, -0.005, 0.004))
    mb.add_sphere("palm_right", "olive_limb", r_hand_c, radius=0.028, segs=8, rings=4, rect=r_palms[1], scale_xyz=(1.25, 0.92, 0.65))
    r_fings = [
        [r_hand_c + Vector((-0.010, -0.014, 0.005)), r_hand_c + Vector((-0.022, -0.028, 0.032))],
        [r_hand_c + Vector((+0.016, -0.008, 0.002)), r_hand_c + Vector((+0.044, -0.018, 0.034))],
        [r_hand_c + Vector((+0.022, +0.010, 0.000)), r_hand_c + Vector((+0.046, +0.012, 0.028))],
    ]
    for fi, fpts in enumerate(r_fings):
        mb.add_tube(f"r_finger_{fi}", "olive_finger", fpts, radii=[0.011, 0.0075], segs=4, rect=r_fingers[3 + fi])

    # =======================================================================
    # 6. SWIRLING ROSE-PINK BLOSSOM PETAL RIBBON (broadside blooming petals -> expected_assemblies == 1!)
    # =======================================================================
    ctrl_loop = [
        r_hand_c + Vector((0.002, 0.0, 0.004)),           # 0: anchored solidly inside palm_right!
        Vector((0.285, by - 0.095, 0.518)),               # 1: lifts up-right from palm
        Vector((0.352, by - 0.080, 0.598)),               # 2: outer right curve
        Vector((0.326, by - 0.118, 0.682)),               # 3: sweeps forward-inward
        Vector((0.212, by - 0.138, 0.716)),               # 4: passes across front of wand
        Vector((0.085, by - 0.128, 0.722)),               # 5: loops left of wand
        Vector((0.065, by - 0.082, 0.788)),               # 6: rises behind/beside wand
        Vector((0.185, by - 0.115, 0.858)),               # 7: touches exact top of tally_wand!
        Vector((0.252, by - 0.098, 0.892)),               # 8: outer upper crest
        Vector((0.175, by - 0.075, 0.942)),               # 9: curves over top-right
        Vector((0.055, by - 0.055, 0.980)),               # 10: soaring crown
        Vector((-0.075, by - 0.040, 0.988)),              # 11: high above saucer head
        Vector((-0.195, by - 0.030, 0.962)),              # 12: graceful tail above left lens eye
    ]

    def eval_catmull(pts: list[Vector], n_out: int) -> list[Vector]:
        m = len(pts)
        res = []
        for k in range(n_out):
            s = (k / (n_out - 1)) * (m - 1)
            i = min(m - 2, int(math.floor(s)))
            t = s - i
            p0 = pts[max(0, i - 1)]
            p1 = pts[i]
            p2 = pts[i + 1]
            p3 = pts[min(m - 1, i + 2)]
            t2, t3 = t * t, t * t * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            res.append(pt)
        return res

    breeze_pts = eval_catmull(ctrl_loop, 25)
    # Gossamer rose-blush wind filament (delicate enough that the lush petals are the undisputed stars!)
    breeze_rads = [0.0026 - 0.0007 * (i / 24.0) for i in range(25)]
    mb.add_tube("breeze_ribbon", "petal_breeze", breeze_pts, radii=breeze_rads, segs=4, rect=r_breeze, cap_scale=0.6)

    # 15 lush broadside rose-pink sakura petals blooming along the entire spiral!
    for pi in range(15):
        f_idx = int(round((pi / 14.0) * (len(breeze_pts) - 1)))
        p_c = breeze_pts[f_idx]
        if f_idx == 0:
            tan = breeze_pts[1] - breeze_pts[0]
        elif f_idx == len(breeze_pts) - 1:
            tan = breeze_pts[-1] - breeze_pts[-2]
        else:
            tan = breeze_pts[f_idx + 1] - breeze_pts[f_idx - 1]
        # In add_petal: Local Y = thickness along `n` (from up_hint), Local X = broad width along `b = t x n`!
        # Setting up_hint mainly toward -Y (viewer) makes the THICK axis face the viewer and the BROAD width
        # lie in the XZ screen plane -> EVERY petal displays its full lush curved blossom silhouette to camera!
        up_h = Vector((0.22 * math.sin(pi * 1.3), -0.94, 0.24 * math.cos(pi * 1.1))).normalized()
        p_len = 0.092 + 0.016 * math.sin(pi * 0.9)
        p_wid = 0.052 + 0.010 * math.cos(pi * 1.2)
        mb.add_petal(
            f"petal_{pi}",
            "pink_petal",
            p_c,
            tan,
            up_h,
            length=p_len,
            width=p_wid,
            thick=0.015,
            rect=r_petals[pi],
        )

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
    ny = dy
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([nx / ln * 0.5 + 0.5, ny / ln * 0.5 + 0.5, nz / ln * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    alb = np.full((S, S, 3), [0.56, 0.60, 0.38], dtype=np.float32)
    orm = np.full((S, S, 3), [0.95, 0.48, 0.0], dtype=np.float32)
    nrm = np.full((S, S, 3), [0.5, 0.5, 1.0], dtype=np.float32)
    emi = np.zeros((S, S, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0 = max(0, int(math.floor(rect.u0 * S)) - 2)
        x1 = min(S, int(math.ceil(rect.u1 * S)) + 2)
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)) - 2)
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)) + 2)
        bh, bw = y1 - y0, x1 - x0
        if bh <= 0 or bw <= 0:
            continue

        u, v = np.meshgrid(
            np.linspace(0.0, 1.0, bw, dtype=np.float32),
            np.linspace(1.0, 0.0, bh, dtype=np.float32),
        )
        role = rect.role

        if role == "olive_body":
            # Warm weathered olive-pistachio ceramic/wood bulb (#8E995F) with artisanal speckling
            noise = fbm_2d(bh, bw, 10.0, 101)
            crack = value_noise_2d(bh, bw, 36.0, 36.0, 109)
            r = 0.48 + 0.14 * v + 0.07 * (noise - 0.5)
            g = 0.52 + 0.14 * v + 0.07 * (noise - 0.5)
            b = 0.30 + 0.10 * v + 0.05 * (noise - 0.5)
            speck = (crack > 0.85).astype(np.float32)
            r += 0.05 * speck
            g += 0.05 * speck
            b += 0.03 * speck
            ao = np.clip(0.76 + 0.24 * v, 0.50, 1.0)
            rough = np.clip(0.46 + 0.12 * (noise - 0.5), 0.30, 0.64)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.18 * noise + 0.06 * speck, strength=2.4)

        elif role == "olive_head":
            # Saucer head in warm pale sage-pistachio with cute worried curved mouth on front rim (u ≈ 0.5, v ≈ 0.52)
            noise = fbm_2d(bh, bw, 10.0, 102)
            r = 0.56 + 0.14 * v + 0.05 * (noise - 0.5)
            g = 0.60 + 0.14 * v + 0.05 * (noise - 0.5)
            b = 0.36 + 0.10 * v + 0.04 * (noise - 0.5)

            du = (u - 0.52) / 0.065
            arch = 0.52 + 0.055 * np.cos(np.clip(du, -1.0, 1.0) * math.pi * 0.5)  # worried upturned frown arch!
            dv = (v - arch) / 0.022
            mouth = np.exp(-0.5 * (du**6 + dv**2))
            r = r * (1.0 - 0.88 * mouth) + 0.06 * mouth
            g = g * (1.0 - 0.88 * mouth) + 0.05 * mouth
            b = b * (1.0 - 0.88 * mouth) + 0.04 * mouth

            ao = np.clip((0.82 + 0.18 * v) * (1.0 - 0.50 * mouth), 0.38, 1.0)
            rough = np.clip(0.44 + 0.10 * (noise - 0.5), 0.30, 0.60)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.14 * noise - 0.50 * mouth, strength=3.0)

        elif role in ("olive_leg", "olive_finger", "olive_limb"):
            noise = fbm_2d(bh, bw, 8.0, 110 + idx)
            r = 0.56 + 0.06 * (noise - 0.5)
            g = 0.60 + 0.06 * (noise - 0.5)
            b = 0.35 + 0.04 * (noise - 0.5)
            if role in ("olive_leg", "olive_finger"):
                # Dark dipped walnut/umber tips at u > 0.72 matching petal_piper.jpg!
                tip = np.clip((u - 0.68) / 0.10, 0.0, 1.0)
                r = r * (1.0 - tip) + 0.24 * tip
                g = g * (1.0 - tip) + 0.19 * tip
                b = b * (1.0 - tip) + 0.15 * tip
            ao = np.clip(0.84 + 0.14 * np.sin(u * math.pi), 0.60, 1.0)
            rough = np.clip(0.46 + 0.08 * (noise - 0.5), 0.32, 0.62)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.12 * noise, strength=1.8)

        elif role == "plum_wool":
            # Rich plum-mulberry felted wool (#693C4F) with weathered lighter stitched hem!
            noise = fbm_2d(bh, bw, 16.0, 201 + idx)
            weave = 0.5 + 0.5 * np.sin(u * 2.0 * math.pi * 38.0) * np.sin(v * 2.0 * math.pi * 24.0)
            hem_wear = np.exp(-((v - 0.24) / 0.05) ** 2)
            r = 0.39 + 0.08 * (noise - 0.5) + 0.03 * weave + 0.12 * hem_wear
            g = 0.20 + 0.05 * (noise - 0.5) + 0.02 * weave + 0.10 * hem_wear
            b = 0.28 + 0.06 * (noise - 0.5) + 0.02 * weave + 0.08 * hem_wear
            ao = np.clip(0.76 + 0.20 * v + 0.04 * weave, 0.52, 1.0)
            rough = np.clip(0.86 - 0.06 * weave, 0.72, 0.95)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.24 * noise + 0.16 * weave, strength=3.0)

        elif role == "linen_sash":
            # Warm oatmeal woven canvas sash (#DCD3C0) with crisp cross-hatch linen weave!
            noise = fbm_2d(bh, bw, 12.0, 301)
            warp = 0.5 + 0.5 * np.sin(u * 2.0 * math.pi * 44.0)
            weft = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 16.0)
            weave = 0.55 * warp + 0.45 * weft
            r = 0.76 + 0.10 * weave + 0.05 * (noise - 0.5)
            g = 0.72 + 0.09 * weave + 0.05 * (noise - 0.5)
            b = 0.63 + 0.08 * weave + 0.04 * (noise - 0.5)
            ao = np.clip(0.78 + 0.20 * weave, 0.58, 1.0)
            rough = np.full_like(u, 0.88)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.26 * weave + 0.10 * noise, strength=3.0)

        elif role in ("tally_wood", "wood_peg"):
            # Warm turned cedar/maple wood (#C9925B) with crisp carved tally notches along the wand!
            noise = fbm_2d(bh, bw, 10.0, 401 + idx)
            grain = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 10.0 + 3.0 * noise)
            r = 0.72 + 0.10 * grain + 0.04 * (noise - 0.5)
            g = 0.50 + 0.08 * grain + 0.03 * (noise - 0.5)
            b = 0.28 + 0.06 * grain + 0.03 * (noise - 0.5)
            notch = np.zeros_like(u)
            if role == "tally_wood":
                # 10 crisp dark carved tally notches evenly spaced along the wand's left/front face!
                for k in range(10):
                    nu = 0.24 + k * 0.068
                    notch = np.maximum(notch, np.exp(-(((u - nu) / 0.011) ** 4 + ((v - 0.35) / 0.18) ** 4)))
                r = r * (1.0 - 0.72 * notch) + 0.18 * notch
                g = g * (1.0 - 0.72 * notch) + 0.10 * notch
                b = b * (1.0 - 0.72 * notch) + 0.05 * notch
            ao = np.clip(0.84 + 0.14 * grain - 0.45 * notch, 0.38, 1.0)
            rough = np.clip(0.56 - 0.08 * grain, 0.42, 0.68)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.16 * grain - 0.50 * notch, strength=3.2)

        elif role == "brass_metal":
            # Burnished antique weathered brass (#B58C48) for lens bezels & cape clasp!
            noise = fbm_2d(bh, bw, 12.0, 501 + idx)
            patina = 0.5 + 0.5 * np.sin(v * 2.0 * math.pi * 6.0 + 2.0 * noise)
            r = 0.68 + 0.14 * patina + 0.06 * (noise - 0.5)
            g = 0.52 + 0.12 * patina + 0.05 * (noise - 0.5)
            b = 0.24 + 0.08 * patina + 0.04 * (noise - 0.5)
            ao = np.clip(0.80 + 0.18 * patina, 0.58, 1.0)
            rough = np.clip(0.32 + 0.14 * (noise - 0.5), 0.18, 0.50)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.80)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.18 * noise, strength=2.2)

        elif role == "glass_lens":
            # Glossy opalescent magnifying-glass dome lens (cool silver-slate depth + crisp twin white reflections!)
            grad = 0.42 + 0.44 * (1.0 - v)  # bright lower-front lens refraction + darker cool upper depth
            spec1 = np.exp(-(((u - 0.46) / 0.09) ** 2 + ((v - 0.72) / 0.11) ** 2))
            spec2 = np.exp(-(((u - 0.56) / 0.05) ** 2 + ((v - 0.62) / 0.06) ** 2))
            rim_dark = np.exp(-((v - 0.90) / 0.12) ** 2)
            r = grad * 0.86 - 0.28 * rim_dark + 0.78 * spec1 + 0.55 * spec2
            g = grad * 0.90 - 0.26 * rim_dark + 0.80 * spec1 + 0.58 * spec2
            b = grad * 0.96 - 0.22 * rim_dark + 0.84 * spec1 + 0.62 * spec2
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([np.full_like(u, 0.96), np.full_like(u, 0.06), np.full_like(u, 0.14)], axis=-1)
            emi[y0:y1, x0:x1] = np.clip(np.stack([0.24 * spec1 + 0.14 * spec2, 0.26 * spec1 + 0.16 * spec2, 0.30 * spec1 + 0.18 * spec2], axis=-1), 0.0, 1.0)

        elif role in ("pink_petal", "petal_breeze"):
            # Luminous rose-sakura blossom petals (#EE6FA0 -> #FFC4DC) with delicate petal veins & gentle glow!
            noise = fbm_2d(bh, bw, 8.0, 601 + idx)
            if role == "petal_breeze":
                r = np.full_like(u, 0.96)
                g = np.full_like(u, 0.68)
                b = np.full_like(u, 0.80)
                rough = np.full_like(u, 0.38)
                emi_r, emi_g, emi_b = r * 0.32, g * 0.26, b * 0.30
            else:
                veins = 0.5 + 0.5 * np.sin(u * 2.0 * math.pi * 8.0 + 0.5 * noise)
                # Deeper magenta-rose base (v ≈ 0.2) -> luminous blush-pink tip (v ≈ 0.85)
                r = 0.92 + 0.07 * v + 0.02 * veins
                g = 0.36 + 0.38 * v + 0.05 * veins
                b = 0.58 + 0.28 * v + 0.04 * veins
                rough = np.clip(0.34 - 0.06 * v, 0.24, 0.44)
                emi_r = 0.32 + 0.16 * v
                emi_g = 0.14 + 0.14 * v
                emi_b = 0.22 + 0.14 * v
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([np.full_like(u, 0.95), rough, np.zeros_like(u)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.12 * noise, strength=1.5)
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
# Single OPAQUE PBR Material (M_PetalPiper)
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

    # 4. Emissive Map (sRGB — luminous blossom petal blush & lens glint)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.42

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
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

    world = bpy.data.worlds.new("PetalPiper_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.60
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
    add_area_light("Key_FL", (-1.85, -2.25, 2.05), t, 148.0, 1.5, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", (1.95, -1.85, 1.45), t, 94.0, 1.9, (0.96, 0.97, 1.0))
    add_area_light("Rim_BL", (-1.35, 2.35, 1.90), t, 122.0, 1.7, (1.0, 0.95, 0.98))
    add_area_light("Rim_BR", (1.95, 1.65, 1.35), t, 88.0, 1.6, (0.98, 0.96, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="petal_piper_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=20)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 portrait (slight left-front 3/4 matching petal_piper.jpg!)
    im_3q = render_view("matched_3q", (-0.42, -1.72, 0.56), (0.0, 0.0, 0.50), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.78, 0.50), (0.0, 0.0, 0.50), lens=48.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.28, 1.32, 0.62), (0.0, 0.0, 0.50), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop):
    # LEFT = Original attic.glb petal_piper (6,467t) | RIGHT = New low-poly petal_piper
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID and o.type == "MESH":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "petal_piper not found in attic.glb"
    orig_obj.name = "petal_piper_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.52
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

    im_cart_col = annotate_cart(im_cart, "LEFT: Packed (6,467t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Packed (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (petal_piper.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    draw.rectangle([0, 0, W_out, title_h], fill=(54, 30, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(176, 114, 144), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Tally Bloom (petal_piper, Gallery #56, Thimble) — Neon Low-Poly Sculpt Proof ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 242, 246),
        font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(218, 192, 206),
        font=f_sub,
    )

    row_meta = [
        ("COLOR", (112, 58, 86), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 236, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 34, 46))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 234, 240), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(102, 82, 98), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Tally Bloom (petal_piper) mesh...", flush=True)
    obj, atlas, shells_info = build_petal_piper_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris:,} tris, {len(atlas)} non-overlapping UV islands", flush=True)

    print("[2/6] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...", flush=True)
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 petal_piper.glb...", flush=True)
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
        "display_name": "Tally Bloom",
        "gallery_source": 56,
        "brand": "Thimble",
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
            "packed_triangles": 6467,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / 6467.0) * 100.0, 2),
            "packed_dims_blender_xyz": [0.7627, 0.4756, 1.0],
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
