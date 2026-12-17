#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Bow Spectra (prism_titan, Gallery Source #64, Prism Play)
"A slate giant bends a full spectrum across one raised knee"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for prism_titan:
  - Target budget: ~2,400-3,900 tris (vs 5,744 raw tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_PrismTitan), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "prism_titan"
  - Extras: {"model": "prism_titan", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching prism_titan.jpg & collectibles.glb footprint (~1.00 x 0.50 x 0.98):
      1. Flat-topped slate-stone anvil/disc head with recessed glowing rainbow spectrum visor
      2. Hulking chiseled slate-stone muscular body (pecs, deltoids, abs, sculpted back, calves)
      3. Grounded viewer's-left leg (-X, flat 3-toed stone foot at Z=0) & dynamic raised
         viewer's-right knee (+X) bracing the apex of the bent spectrum
      4. Luminous 6-band faceted crystal rainbow spectrum arch bent dramatically across the raised knee
      5. Thick cream woven linen forearm bandage wraps, waist sash, and draped front loincloth
      6. Diagonal weathered brown leather baldric strap with bronze buckle & back crystal rod
      7. Massive gripping slate fists wrapping securely around both sides of the bent rainbow beam
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prism_titan"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/prism_titan.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "prism_titan"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_PrismTitan"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 5744
ORIG_DIMS = [1.0, 0.495328, 0.983734]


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


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0035) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder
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
        assert vol > 1e-12, f"Shell {name} has zero/degenerate volume ({vol})"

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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   smooth: bool = True, rock_jitter: float = 0.0, seed: int = 0,
                   flat_bottom_z: float | None = None):
        """Watertight UV sphere/ellipsoid with optional subtle chiseled slate rock planes & flat sole."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        rng = np.random.default_rng(seed)

        def xform(p: Vector) -> Vector:
            j = 1.0 + (float(rng.uniform(-rock_jitter, rock_jitter)) if rock_jitter > 0 else 0.0)
            q = c + (R @ Vector((p.x * radius * sx * j, p.y * radius * sy * j, p.z * radius * sz * j)))
            if flat_bottom_z is not None and q.z < flat_bottom_z:
                q.z = flat_bottom_z
            return q

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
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
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0),
                 smooth: bool = True, closed_loop: bool = False,
                 flat_caps: bool = False):
        """
        Parallel-transport tube along 3D curve `points`.
        Supports elliptical cross-section `scale_ab`, smooth dome caps or crisp flat caps,
        and closed loops (for waist sash / baldric).
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts
        sa, sb = scale_ab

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
            tp, np_, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ np_).normalized()
            else:
                ni = np_.copy()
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
        if closed_loop:
            for i in range(n_pts):
                _, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    row.append(len(verts))
                    verts.append(pts[i] + (ni * math.cos(th) * sa + bi * math.sin(th) * sb) * ri)
                rings_idx.append(row)
            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                ua, ub = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0, v1 = j / segs, (j + 1) / segs
                    tris.append((ra[j], ra[jn], rb[jn]))
                    uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                    tris.append((ra[j], rb[jn], rb[j]))
                    uvs.append(((ua, v0), (ub, v1), (ub, v0)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)
            return

        # Open tube with either flat caps (clean cylinder/rod) or rounded dome caps
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]

        if flat_caps:
            apex_start = len(verts)
            verts.append(pts[0].copy())
            for i in range(n_pts):
                _, ni, bi = frames[i]
                ri = rads[i]
                row = []
                for j in range(segs):
                    th = 2.0 * math.pi * j / segs
                    row.append(len(verts))
                    verts.append(pts[i] + (ni * math.cos(th) * sa + bi * math.sin(th) * sb) * ri)
                rings_idx.append(row)
            apex_end = len(verts)
            verts.append(pts[-1].copy())

            tris, uvs, sm_list = [], [], []
            # Side strip in u=[0.02..0.98], v=[0.30..0.98]; caps in v=[0.02..0.26]
            for r in range(n_pts - 1):
                ua = 0.02 + 0.96 * (r / (n_pts - 1))
                ub = 0.02 + 0.96 * ((r + 1) / (n_pts - 1))
                ra, rb = rings_idx[r], rings_idx[r + 1]
                for j in range(segs):
                    jn = (j + 1) % segs
                    v0 = 0.30 + 0.68 * (j / segs)
                    v1 = 0.30 + 0.68 * ((j + 1) / segs)
                    tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1))); sm_list.append(smooth)
                    tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0))); sm_list.append(smooth)
            for j in range(segs):
                jn = (j + 1) % segs
                th0, th1 = 2.0 * math.pi * j / segs, 2.0 * math.pi * (j + 1) / segs
                tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
                uvs.append(((0.25, 0.14), (0.25 + 0.11 * math.cos(th1), 0.14 + 0.11 * math.sin(th1)), (0.25 + 0.11 * math.cos(th0), 0.14 + 0.11 * math.sin(th0))))
                sm_list.append(False)
                tris.append((rings_idx[-1][j], rings_idx[-1][jn], apex_end))
                uvs.append(((0.75 + 0.11 * math.cos(th0), 0.14 + 0.11 * math.sin(th0)), (0.75 + 0.11 * math.cos(th1), 0.14 + 0.11 * math.sin(th1)), (0.75, 0.14)))
                sm_list.append(False)
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_list)
            return

        # Rounded dome-capped tube (zero 90-degree normal kinks!)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.78))
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.42) + (n_s * math.cos(th) * sa + b_s * math.sin(th) * sb) * (r_s * 0.74))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            _, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) * sa + bi * math.sin(th) * sb) * ri)
            rings_idx.append(row)

        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + t_e * (r_e * 0.42) + (n_e * math.cos(th) * sa + b_e * math.sin(th) * sb) * (r_e * 0.74))
        rings_idx.append(mid_e)
        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.78))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_spectrum_bar(self, name: str, role: str, curve_pts: list[Vector],
                         half_band: float, half_thick: float, rect: AtlasRect):
        """
        Hero bent 6-band crystal rainbow spectrum bar (flat-shaded crisp crystal prism planes!):
        Sweeps an 8-vertex beveled rectangular bar along curve_pts in the XZ/front plane.
        `band_dir` lies strictly in the curve's outward normal plane (so Red is on the outer
        convex arch edge and Violet is on the inner concave edge facing the raised knee!),
        and `thick_dir` points front/back (-Y/+Y).
        UV layout guarantees crisp 0-overlap spectrum bands across v in [0.16..0.98]:
          - Front face + top/bottom bevels + back face mapped cleanly in monotonic perimeter order!
          - End caps mapped to disjoint left/right rectangles in v in [0.02..0.13]!
        """
        pts = [Vector(p) for p in curve_pts]
        n = len(pts)
        # Consistent front-normal reference (-Y) so the rainbow bar never twists!
        front_ref = Vector((0.0, -1.0, 0.0))

        # 8-point chamfered rectangular cross-section (b_coord in [-1,+1]: -1=Violet inner, +1=Red outer;
        # t_coord in [-1,+1]: +1=Front facing -Y, -1=Back facing +Y)
        ch = 0.16
        profile = [
            (-1.0 + ch, +1.0),       # 0 front-inner (violet)
            (+1.0 - ch, +1.0),       # 1 front-outer (red)
            (+1.0,      +1.0 - ch),  # 2 outer-front bevel (red)
            (+1.0,      -1.0 + ch),  # 3 outer-back bevel (red)
            (+1.0 - ch, -1.0),       # 4 back-outer (red)
            (-1.0 + ch, -1.0),       # 5 back-inner (violet)
            (-1.0,      -1.0 + ch),  # 6 inner-back bevel (violet)
            (-1.0,      +1.0 - ch),  # 7 inner-front bevel (violet)
        ]
        k = len(profile)

        # Compute per-station frame: tangent along curve, front_n ~ -Y, band_n pointing OUTWARD (convex +Z/-X/+X)
        frames = []
        for i in range(n):
            if i == 0:
                tang = (pts[1] - pts[0]).normalized()
            elif i == n - 1:
                tang = (pts[-1] - pts[-2]).normalized()
            else:
                tang = (pts[i + 1] - pts[i - 1]).normalized()
            # Front direction perpendicular to tangent, pointing roughly toward -Y
            fn = (front_ref - tang * front_ref.dot(tang)).normalized()
            # Outward radial band direction: cross(fn, tang) -> check at peak where tang ~ (+1,0,0), fn=(0,-1,0):
            # cross((0,-1,0), (1,0,0)) = (0, 0, +1) UPWARD (outer Red edge!!)!
            bn = fn.cross(tang).normalized()
            frames.append((tang, bn, fn))

        verts = []
        rings = []
        for i in range(n):
            _, bn, fn = frames[i]
            row = []
            for bc, tc in profile:
                row.append(len(verts))
                verts.append(pts[i] + bn * (bc * half_band) + fn * (tc * half_thick))
            rings.append(row)

        cap0_c = len(verts); verts.append(pts[0].copy())
        cap1_c = len(verts); verts.append(pts[-1].copy())

        # Monotonic perimeter v-coordinates in [0.16..0.98] so every band aligns cleanly to color gradient!
        # Let's assign perimeter segments explicitly:
        # 0->1: Front face (v: 0.16 -> 0.50, violet -> red!)
        # 1->2->3->4: Outer red rim (v: 0.50 -> 0.58)
        # 4->5: Back face (v: 0.58 -> 0.92, red -> violet!)
        # 5->6->7->0: Inner violet rim (v: 0.92 -> 0.98)
        v_perim = [0.16, 0.50, 0.525, 0.555, 0.58, 0.92, 0.94, 0.96, 0.98]

        tris, uvs = [], []
        for i in range(n - 1):
            ua = 0.02 + 0.96 * (i / (n - 1))
            ub = 0.02 + 0.96 * ((i + 1) / (n - 1))
            ra, rb = rings[i], rings[i + 1]
            for j in range(k):
                jn = (j + 1) % k
                v0, v1 = v_perim[j], v_perim[j + 1]
                tris.append((ra[j], rb[j], rb[jn]))
                uvs.append(((ua, v0), (ub, v0), (ub, v1)))
                tris.append((ra[j], rb[jn], ra[jn]))
                uvs.append(((ua, v0), (ub, v1), (ua, v1)))

        # End caps in disjoint bottom strip v in [0.02..0.13]:
        # Start cap (lower-left cut end — prominently visible in ref!): u in [0.04..0.46], v in [0.02..0.13]
        # Maps b_coord [-1,+1] -> u [0.04..0.46] so ALL 6 RAINBOW STRIPES SHOW ON THE CUT END!!
        for j in range(k):
            jn = (j + 1) % k
            bc0, tc0 = profile[j]
            bc1, tc1 = profile[jn]
            # Start cap (cap0_c)
            u0 = 0.25 + 0.20 * bc0
            v0 = 0.075 + 0.048 * tc0
            u1 = 0.25 + 0.20 * bc1
            v1 = 0.075 + 0.048 * tc1
            tris.append((cap0_c, rings[0][jn], rings[0][j]))
            uvs.append(((0.25, 0.075), (u1, v1), (u0, v0)))

            # End cap (cap1_c) -> u in [0.54..0.96]
            u0e = 0.75 + 0.20 * bc0
            u1e = 0.75 + 0.20 * bc1
            tris.append((rings[-1][j], rings[-1][jn], cap1_c))
            uvs.append(((u0e, v0), (u1e, v1), (0.75, 0.075)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_anvil_head(self, name: str, role: str, center: Vector,
                       rx: float, ry: float, h_bot: float, h_top: float,
                       segs: int, rect: AtlasRect):
        """
        Iconic flat-topped wide slate-stone anvil/disc head of Bow Spectra!
        Chiseled flat top crown, recessed sleek side band for the rainbow visor, tapered rock jaw underbelly.
        Flat-shaded faceted stone planes -> guaranteed zero opposing normals & zero self-intersections!
        """
        # 4 rings from bottom chin -> lower rim -> upper bevel -> flat top rim
        z_r = [
            (-h_bot,        0.55, 0.62),
            (-h_bot * 0.25, 0.96, 0.95),
            (+h_top * 0.72, 1.04, 1.02),
            (+h_top,        0.92, 0.90),
        ]
        verts = []
        rings = []
        for z_off, sx_f, sy_f in z_r:
            row = []
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                # Slightly flattened front/back anvil disc shape
                cx, sy_ = math.cos(th), math.sin(th)
                p = center + Vector((cx * rx * sx_f, sy_ * ry * sy_f, z_off))
                row.append(len(verts))
                verts.append(p)
            rings.append(row)
        top_c = len(verts); verts.append(center + Vector((0.0, 0.0, h_top + 0.004)))
        bot_c = len(verts); verts.append(center + Vector((0.0, 0.0, -h_bot - 0.005)))

        tris, uvs = [], []
        v_lev = [0.34, 0.56, 0.80, 0.98]
        for ri in range(len(rings) - 1):
            ra, rb = rings[ri], rings[ri + 1]
            va, vb = v_lev[ri], v_lev[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))

        # Top & bottom flat discs in v=[0.02..0.30]
        for s in range(segs):
            sn = (s + 1) % segs
            th0, th1 = 2.0 * math.pi * s / segs, 2.0 * math.pi * (s + 1) / segs
            tris.append((top_c, rings[-1][s], rings[-1][sn]))
            uvs.append(((0.25, 0.16), (0.25 + 0.13 * math.cos(th0), 0.16 + 0.13 * math.sin(th0)), (0.25 + 0.13 * math.cos(th1), 0.16 + 0.13 * math.sin(th1))))
            tris.append((bot_c, rings[0][sn], rings[0][s]))
            uvs.append(((0.75, 0.16), (0.75 + 0.13 * math.cos(th1), 0.16 + 0.13 * math.sin(th1)), (0.75 + 0.13 * math.cos(th0), 0.16 + 0.13 * math.sin(th0))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_cloth_flap(self, name: str, role: str, top_center: Vector, outward_dir: Vector,
                       top_w: float, bot_w: float, length: float, thickness: float,
                       drape_out: float, ripple_amp: float, rect: AtlasRect,
                       nx: int = 4, nz: int = 4):
        """Thick draped woven linen loincloth flap (smooth front/back, flat edge strips, 0 UV overlap)."""
        out = outward_dir.normalized()
        up = Vector((0.0, 0.0, 1.0))
        right = up.cross(out).normalized()
        out = right.cross(up).normalized()

        front_grid, back_grid, verts = [], [], []
        for iz in range(nz + 1):
            tz = iz / nz
            w = top_w + (bot_w - top_w) * (tz ** 0.9)
            z_off = -length * tz
            arch = drape_out * (tz ** 1.15)
            rf, rb = [], []
            for ix in range(nx + 1):
                tx = ix / nx
                s = (tx - 0.5) * 2.0
                ruffle = ripple_amp * (tz ** 1.1) * math.cos(tx * math.pi * 2.2)
                mid = top_center + right * (s * w * 0.5) + up * z_off + out * (arch + ruffle)
                ht = 0.5 * thickness
                rf.append(len(verts)); verts.append(mid + out * ht)
                rb.append(len(verts)); verts.append(mid - out * ht)
            front_grid.append(rf)
            back_grid.append(rb)

        tris, uvs, sm = [], [], []
        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sm.append(True)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sm.append(True)
        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua, ub = 0.52 + (ix / nx) * 0.44, 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); sm.append(True)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sm.append(True)
        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1 = front_grid[0][ix], front_grid[0][ix + 1]
            b0, b1 = back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); sm.append(False)
            f0, f1 = front_grid[nz][ix], front_grid[nz][ix + 1]
            b0, b1 = back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); sm.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); sm.append(False)
        for iz in range(nz):
            va, vb = 0.94 - (iz / nz) * 0.88, 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1 = front_grid[iz][0], front_grid[iz + 1][0]
            b0, b1 = back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); sm.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); sm.append(False)
            f0, f1 = front_grid[iz][nx], front_grid[iz + 1][nx]
            b0, b1 = back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_box(self, name: str, role: str, center: Vector, dims_xyz: tuple,
                rot_euler: tuple, rect: AtlasRect):
        """Crisp flat-shaded oriented box (great for baldric buckle!) with 6-face non-overlapping UV net."""
        hx, hy, hz = dims_xyz[0] * 0.5, dims_xyz[1] * 0.5, dims_xyz[2] * 0.5
        R = Euler(rot_euler, "XYZ").to_matrix()
        c = Vector(center)
        local = [
            (-hx, -hy, +hz), (+hx, -hy, +hz), (+hx, +hy, +hz), (-hx, +hy, +hz),
            (-hx, -hy, -hz), (+hx, -hy, -hz), (+hx, +hy, -hz), (-hx, +hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in local]
        quads = [
            (0, 4, 5, 1),  # front (-Y)
            (2, 6, 7, 3),  # back (+Y)
            (1, 5, 6, 2),  # right (+X)
            (3, 7, 4, 0),  # left (-X)
            (3, 0, 1, 2),  # top (+Z)
            (4, 7, 6, 5),  # bot (-Z)
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Bow Spectra (prism_titan) Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_prism_titan_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # UV ATLAS LAYOUT (1024x1024, strictly disjoint rects)
    #   Zone A [0.00..0.49, 0.74..0.99]: HERO Bent Rainbow Spectrum Arch + Head Rainbow Visor
    #   Zone B [0.50..0.99, 0.50..0.99]: Slate Giant Muscular Anatomy (36 rects, 6x6 grid)
    #   Zone C [0.00..0.49, 0.46..0.73]: Cream Woven Linen Wraps + Waist Sash + Loincloth (10 rects, 5x2)
    #   Zone D [0.00..0.49, 0.01..0.45]: Slate Fists, Fingers, Toes & Feet Details (16 rects, 4x4)
    #   Zone E [0.50..0.99, 0.01..0.49]: Leather Baldric, Bronze Buckle, Crystal Rod & Holster (6 rects, 3x2)
    # -----------------------------------------------------------------------
    r_arch = reg(AtlasRect("prism_arch", "prism_arch", 0.008, 0.790, 0.490, 0.992))
    r_visor = reg(AtlasRect("head_visor", "visor", 0.008, 0.735, 0.490, 0.782))

    slate_rects = build_grid_rects("slate", "slate", 22, cols=5, rows=5,
                                   u0=0.504, v0=0.504, u1=0.994, v1=0.994, pad=0.0035)
    for r in slate_rects:
        atlas.append(r)
    si = 0

    def next_slate(lbl: str) -> AtlasRect:
        nonlocal si
        r = slate_rects[si]
        r.meta["part"] = lbl
        si += 1
        return r

    linen_rects = build_grid_rects("linen", "linen", 8, cols=4, rows=2,
                                   u0=0.008, v0=0.465, u1=0.490, v1=0.725, pad=0.004)
    for r in linen_rects:
        atlas.append(r)

    hand_foot_rects = build_grid_rects("hf_slate", "slate", 20, cols=5, rows=4,
                                       u0=0.008, v0=0.010, u1=0.490, v1=0.455, pad=0.0035)
    for r in hand_foot_rects:
        atlas.append(r)
    hfi = 0

    def next_hf(lbl: str) -> AtlasRect:
        nonlocal hfi
        r = hand_foot_rects[hfi]
        r.meta["part"] = lbl
        hfi += 1
        return r

    r_baldric_f = reg(AtlasRect("baldric_front", "leather", 0.506, 0.265, 0.740, 0.488))
    r_baldric_b = reg(AtlasRect("baldric_back",  "leather", 0.752, 0.265, 0.992, 0.488))
    r_buckle    = reg(AtlasRect("baldric_buckle", "metal",  0.506, 0.012, 0.655, 0.248))
    r_rod_col   = reg(AtlasRect("rod_collar",    "leather", 0.668, 0.012, 0.805, 0.248))
    r_rod       = reg(AtlasRect("crystal_rod",   "crystal", 0.818, 0.012, 0.992, 0.248))

    # =======================================================================
    # 1. FLAT-TOPPED SLATE ANVIL HEAD + NECK + SLEEK RECESSED RAINBOW VISOR
    # =======================================================================
    head_ctr = Vector((-0.055, -0.025, 0.922))
    mb.add_tube(
        "neck", "slate",
        [(-0.040, 0.010, 0.785), (-0.050, -0.010, 0.870), (-0.055, -0.022, 0.908)],
        [0.090, 0.070, 0.064],
        segs=8, rect=next_slate("neck"), smooth=False,
    )
    # Iconic wide flat-topped stone anvil disc head overhanging the recessed visor slit!
    mb.add_anvil_head(
        "anvil_head", "slate",
        center=head_ctr,
        rx=0.126, ry=0.096, h_bot=0.048, h_top=0.040,
        segs=10, rect=next_slate("head"),
    )
    # Sleek glowing recessed rainbow prism visor framed below the overhanging flat stone brow!
    visor_pts = []
    for k in range(7):
        t = k / 6.0  # 0 = viewer's left (-X, violet) -> 1 = viewer's right (+X, red)
        ang = math.radians(-54.0 + 108.0 * t)
        vx = head_ctr.x + math.sin(ang) * 0.120
        vy = head_ctr.y - math.cos(ang) * 0.092 - 0.002
        vz = head_ctr.z + 0.004
        visor_pts.append(Vector((vx, vy, vz)))
    mb.add_tube("head_visor", "visor", visor_pts, radii=0.0115, segs=6, rect=r_visor,
                scale_ab=(1.0, 0.72), smooth=True)

    # =======================================================================
    # 2. HULKING CHISELED SLATE-STONE MUSCULAR TORSO & SHOULDERS
    # =======================================================================
    mb.add_tube(
        "torso_core", "slate",
        [
            (-0.052,  0.018, 0.450),
            (-0.048,  0.012, 0.560),
            (-0.035,  0.005, 0.688),
            (-0.020,  0.008, 0.795),
        ],
        [0.128, 0.142, 0.194, 0.155],
        segs=10, rect=next_slate("torso_core"), scale_ab=(1.18, 0.76), smooth=False,
    )
    mb.add_sphere("pec_left", "slate", (-0.125, -0.075, 0.720), 0.114, segs=8, rings=5,
                  rect=next_slate("pec_l"), scale_xyz=(1.16, 0.72, 0.92),
                  rot_euler=(0.0, math.radians(10), math.radians(-12)), smooth=False, rock_jitter=0.035, seed=11)
    mb.add_sphere("pec_right", "slate", (0.068, -0.072, 0.730), 0.114, segs=8, rings=5,
                  rect=next_slate("pec_r"), scale_xyz=(1.16, 0.72, 0.92),
                  rot_euler=(0.0, math.radians(-10), math.radians(12)), smooth=False, rock_jitter=0.035, seed=12)

    mb.add_sphere("back_lat_l", "slate", (-0.125, 0.088, 0.735), 0.124, segs=8, rings=5,
                  rect=next_slate("lat_l"), scale_xyz=(1.12, 0.78, 1.05), smooth=False, rock_jitter=0.035, seed=13)
    mb.add_sphere("back_lat_r", "slate", (0.085, 0.085, 0.745), 0.124, segs=8, rings=5,
                  rect=next_slate("lat_r"), scale_xyz=(1.12, 0.78, 1.05), smooth=False, rock_jitter=0.035, seed=14)

    sh_l = Vector((-0.278, -0.012, 0.760))
    sh_r = Vector(( 0.208, -0.015, 0.812))
    mb.add_sphere("shoulder_l", "slate", sh_l, 0.122, segs=8, rings=5,
                  rect=next_slate("sh_l"), scale_xyz=(1.12, 0.95, 1.02), smooth=False, rock_jitter=0.04, seed=15)
    mb.add_sphere("shoulder_r", "slate", sh_r, 0.126, segs=8, rings=5,
                  rect=next_slate("sh_r"), scale_xyz=(1.15, 0.96, 1.02), smooth=False, rock_jitter=0.04, seed=16)

    # =======================================================================
    # 3. MASSIVE ARMS, LAYERED CREAM LINEN WRAPS & GRIPPING SLATE FISTS
    # =======================================================================
    elb_l = Vector((-0.415, -0.040, 0.575))
    wri_l = Vector((-0.302, -0.128, 0.432))
    fst_l = Vector((-0.250, -0.158, 0.398))

    mb.add_tube("arm_up_l", "slate", [sh_l, Vector((-0.368, -0.025, 0.670)), elb_l],
                [0.095, 0.096, 0.082], segs=8, rect=next_slate("arm_up_l"), smooth=False)
    mb.add_tube("forearm_l", "slate", [elb_l, Vector((-0.358, -0.085, 0.498)), wri_l, fst_l],
                [0.080, 0.082, 0.072, 0.066], segs=8, rect=next_slate("forearm_l"), smooth=False)

    # Tightly-wound layered cream linen forearm bandage wraps (sleek warrior wraps!)
    mb.add_tube("wrap_l_0", "linen",
                [elb_l.lerp(wri_l, 0.12), elb_l.lerp(wri_l, 0.48)],
                [0.092, 0.095], segs=10, rect=linen_rects[0], smooth=True)
    mb.add_tube("wrap_l_1", "linen",
                [elb_l.lerp(wri_l, 0.45), elb_l.lerp(wri_l, 0.88)],
                [0.093, 0.085], segs=10, rect=linen_rects[1], smooth=True)

    elb_r = Vector((0.368, -0.018, 0.822))
    wri_r = Vector((0.408, -0.085, 0.708))
    fst_r = Vector((0.398, -0.132, 0.642))

    mb.add_tube("arm_up_r", "slate", [sh_r, Vector((0.298, -0.015, 0.834)), elb_r],
                [0.098, 0.096, 0.084], segs=8, rect=next_slate("arm_up_r"), smooth=False)
    mb.add_tube("forearm_r", "slate", [elb_r, Vector((0.398, -0.052, 0.764)), wri_r, fst_r],
                [0.082, 0.084, 0.074, 0.066], segs=8, rect=next_slate("forearm_r"), smooth=False)

    mb.add_tube("wrap_r_0", "linen",
                [elb_r.lerp(wri_r, 0.10), elb_r.lerp(wri_r, 0.50)],
                [0.094, 0.096], segs=10, rect=linen_rects[2], smooth=True)
    mb.add_tube("wrap_r_1", "linen",
                [elb_r.lerp(wri_r, 0.48), elb_r.lerp(wri_r, 0.90)],
                [0.094, 0.086], segs=10, rect=linen_rects[3], smooth=True)

    # Giant gripping slate fists wrapping around both ends of the bent rainbow arch
    mb.add_sphere("fist_l_palm", "slate", fst_l, 0.082, segs=7, rings=4,
                  rect=next_hf("fist_l_palm"), scale_xyz=(1.08, 0.95, 1.05), smooth=False, rock_jitter=0.035, seed=21)
    for fi, dz in enumerate([-0.038, 0.002, 0.042]):
        fp = fst_l + Vector((0.045, -0.048, dz))
        mb.add_sphere(f"fist_l_fin_{fi}", "slate", fp, 0.036, segs=6, rings=3,
                      rect=next_hf(f"fist_l_f{fi}"), scale_xyz=(1.25, 0.95, 0.78), smooth=False)
    mb.add_sphere("fist_l_thumb", "slate", fst_l + Vector((0.025, -0.052, 0.064)), 0.036, segs=6, rings=3,
                  rect=next_hf("fist_l_th"), scale_xyz=(1.20, 0.95, 0.85), smooth=False)

    mb.add_sphere("fist_r_palm", "slate", fst_r, 0.080, segs=7, rings=4,
                  rect=next_hf("fist_r_palm"), scale_xyz=(1.05, 0.95, 1.08), smooth=False, rock_jitter=0.035, seed=22)
    for fi, dz in enumerate([-0.040, 0.000, 0.040]):
        fp = fst_r + Vector((-0.032, -0.048, dz))
        mb.add_sphere(f"fist_r_fin_{fi}", "slate", fp, 0.035, segs=6, rings=3,
                      rect=next_hf(f"fist_r_f{fi}"), scale_xyz=(1.20, 0.95, 0.78), smooth=False)
    mb.add_sphere("fist_r_thumb", "slate", fst_r + Vector((-0.046, -0.036, 0.058)), 0.035, segs=6, rings=3,
                  rect=next_hf("fist_r_th"), scale_xyz=(1.18, 0.92, 0.84), smooth=False)

    # =======================================================================
    # 4. GROUNDED LEFT LEG (-X) + RAISED RIGHT KNEE LEG (+X) + 3-TOED FEET
    # =======================================================================
    hip_l = Vector((-0.112, 0.010, 0.445))
    knee_l = Vector((-0.188, -0.035, 0.268))
    ank_l = Vector((-0.248, 0.005, 0.095))
    foot_l = Vector((-0.270, -0.030, 0.052))

    mb.add_tube("thigh_l", "slate", [hip_l, Vector((-0.155, -0.015, 0.355)), knee_l],
                [0.104, 0.100, 0.080], segs=8, rect=next_slate("thigh_l"), smooth=False)
    mb.add_tube("calf_l", "slate", [knee_l, Vector((-0.232, 0.000, 0.182)), ank_l],
                [0.078, 0.086, 0.066], segs=8, rect=next_slate("calf_l"), smooth=False)
    mb.add_sphere("foot_l_base", "slate", foot_l, 0.085, segs=8, rings=4,
                  rect=next_hf("foot_l_base"), scale_xyz=(1.15, 1.25, 0.68), smooth=False,
                  flat_bottom_z=0.0)
    for ti, (dx, dy) in enumerate([(-0.058, -0.072), (-0.002, -0.094), (0.056, -0.075)]):
        mb.add_sphere(f"toe_l_{ti}", "slate", Vector((foot_l.x + dx, foot_l.y + dy, 0.032)),
                      0.038, segs=6, rings=3, rect=next_hf(f"toe_l_{ti}"),
                      scale_xyz=(0.92, 1.28, 0.88), smooth=False, flat_bottom_z=0.0)

    hip_r = Vector((0.052, 0.008, 0.460))
    knee_r = Vector((0.185, -0.120, 0.618))   # HIGH RAISED KNEE bracing the bent rainbow apex!
    ank_r = Vector((0.205, -0.058, 0.340))
    foot_r = Vector((0.222, -0.088, 0.280))

    mb.add_tube("thigh_r", "slate", [hip_r, Vector((0.125, -0.065, 0.555)), knee_r],
                [0.104, 0.110, 0.092], segs=8, rect=next_slate("thigh_r"), smooth=False)
    mb.add_sphere("knee_r_cap", "slate", knee_r + Vector((0.005, -0.012, 0.012)), 0.094, segs=8, rings=5,
                  rect=next_slate("knee_r_cap"), scale_xyz=(1.02, 1.05, 1.05), smooth=False, rock_jitter=0.035, seed=31)
    mb.add_tube("calf_r", "slate", [knee_r, Vector((0.195, -0.082, 0.472)), ank_r],
                [0.088, 0.092, 0.070], segs=8, rect=next_slate("calf_r"), smooth=False)
    mb.add_sphere("foot_r_base", "slate", foot_r, 0.082, segs=8, rings=4,
                  rect=next_hf("foot_r_base"), scale_xyz=(1.12, 1.22, 0.68), smooth=False)
    for ti, (dx, dy) in enumerate([(-0.052, -0.068), (0.002, -0.088), (0.054, -0.066)]):
        mb.add_sphere(f"toe_r_{ti}", "slate", Vector((foot_r.x + dx, foot_r.y + dy, foot_r.z - 0.015)),
                      0.036, segs=6, rings=3, rect=next_hf(f"toe_r_{ti}"),
                      scale_xyz=(0.92, 1.24, 0.86), smooth=False)

    # =======================================================================
    # 5. HERO BENT 6-BAND RAINBOW SPECTRUM ARCH (Bent High Across Raised Knee!)
    # =======================================================================
    arch_ctrl = [
        Vector((-0.372, -0.158, 0.215)),
        Vector((-0.318, -0.160, 0.305)),
        Vector((-0.254, -0.162, 0.400)),   # gripped by left fist
        Vector((-0.185, -0.168, 0.502)),
        Vector((-0.110, -0.174, 0.598)),
        Vector((-0.025, -0.178, 0.678)),
        Vector(( 0.062, -0.176, 0.728)),
        Vector(( 0.150, -0.168, 0.748)),   # high power-bow apex resting across raised right knee!
        Vector(( 0.236, -0.156, 0.740)),
        Vector(( 0.312, -0.144, 0.708)),
        Vector(( 0.372, -0.135, 0.662)),   # gripped by right fist!
        Vector(( 0.408, -0.130, 0.625)),
    ]
    mb.add_spectrum_bar(
        "prism_arch", "prism_arch",
        curve_pts=arch_ctrl,
        half_band=0.064,
        half_thick=0.020,
        rect=r_arch,
    )

    # =======================================================================
    # 6. CREAM WOVEN LINEN WAIST SASH & DRAPED FRONT LOINCLOTH FLAP
    # =======================================================================
    waist_pts = []
    n_w = 14
    for i in range(n_w):
        ang = -math.pi * 0.5 + 2.0 * math.pi * (i / n_w)
        wx = -0.048 + math.cos(ang) * 0.152
        wy =  0.012 + math.sin(ang) * 0.112
        wz =  0.498 + 0.014 * math.sin(ang)
        waist_pts.append(Vector((wx, wy, wz)))
    mb.add_tube("waist_sash_hi", "linen", waist_pts, radii=0.036, segs=6, rect=linen_rects[4],
                scale_ab=(1.0, 1.32), smooth=True, closed_loop=True)
    waist_pts_lo = [p + Vector((0.0, 0.0, -0.042)) for p in waist_pts]
    mb.add_tube("waist_sash_lo", "linen", waist_pts_lo, radii=0.035, segs=6, rect=linen_rects[5],
                scale_ab=(1.0, 1.28), smooth=True, closed_loop=True)

    mb.add_cloth_flap(
        "loincloth_front", "linen",
        top_center=Vector((-0.032, -0.104, 0.478)),
        outward_dir=Vector((0.0, -1.0, 0.0)),
        top_w=0.138, bot_w=0.168, length=0.185, thickness=0.015,
        drape_out=0.016, ripple_amp=0.010, rect=linen_rects[6], nx=3, nz=3,
    )
    mb.add_cloth_flap(
        "loincloth_back", "linen",
        top_center=Vector((-0.045, 0.118, 0.498)),
        outward_dir=Vector((0.0, 1.0, 0.0)),
        top_w=0.168, bot_w=0.188, length=0.145, thickness=0.015,
        drape_out=0.014, ripple_amp=0.008, rect=linen_rects[7], nx=3, nz=2,
    )

    # =======================================================================
    # 7. DIAGONAL LEATHER BALDRIC STRAP + BRONZE BUCKLE + BACK CRYSTAL ROD
    # =======================================================================
    mb.add_tube(
        "baldric_front", "leather",
        [
            (-0.215,  0.045, 0.842),
            (-0.185, -0.075, 0.822),
            (-0.108, -0.142, 0.752),
            (-0.025, -0.156, 0.668),
            ( 0.048, -0.132, 0.580),
            ( 0.088, -0.068, 0.508),
        ],
        radii=0.028, segs=6, rect=r_baldric_f, scale_ab=(1.55, 0.46), smooth=True,
    )
    # Back leather strap completing the harness cleanly around the back!
    mb.add_tube(
        "baldric_back", "leather",
        [
            (-0.210,  0.055, 0.835),
            (-0.145,  0.145, 0.765),
            (-0.050,  0.168, 0.675),
            ( 0.035,  0.145, 0.585),
            ( 0.095,  0.075, 0.505),
        ],
        radii=0.026, segs=6, rect=r_baldric_b, scale_ab=(1.55, 0.45), smooth=True,
    )
    # Chunky weathered bronze buckle seated right on upper-left chest strap!
    mb.add_box(
        "baldric_buckle", "metal",
        center=Vector((-0.102, -0.158, 0.745)),
        dims_xyz=(0.068, 0.024, 0.058),
        rot_euler=(math.radians(-12), math.radians(-42), math.radians(-10)),
        rect=r_buckle,
    )

    # Crystal glass prism cylinder rod sheathed diagonally behind viewer's-left shoulder!
    rod_bot = Vector((-0.145, 0.110, 0.740))
    rod_top = Vector((-0.268, 0.088, 0.968))
    mb.add_tube("crystal_rod", "crystal", [rod_bot, rod_top], radii=[0.026, 0.026],
                segs=10, rect=r_rod, smooth=True, flat_caps=True)
    # Leather holster collar ring gripping the crystal rod on the back shoulder
    mb.add_tube("rod_collar", "leather",
                [rod_bot.lerp(rod_top, 0.34), rod_bot.lerp(rod_top, 0.48)],
                radii=[0.038, 0.038], segs=8, rect=r_rod_col, smooth=True)

    # -----------------------------------------------------------------------
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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
# Procedural 4 x 1024x1024 PBR Texture Painter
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
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = 3):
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


def _rainbow_6band(t: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """
    Crisp 6-stripe prismatic spectrum color for t in [0, 1]:
      0.00 -> 0.167: Violet (#8A1EFF)
      0.167 -> 0.333: Electric Blue (#0078FF)
      0.333 -> 0.500: Emerald Green (#00D844)
      0.500 -> 0.667: Solar Yellow (#FFE600)
      0.667 -> 0.833: Vivid Orange (#FF7800)
      0.833 -> 1.000: Pure Red (#FF1212)
    Returns (rgb, band_seam_glint).
    """
    palette = np.array([
        [0.52, 0.10, 1.00],  # Violet
        [0.02, 0.46, 1.00],  # Blue
        [0.02, 0.84, 0.24],  # Green
        [1.00, 0.90, 0.02],  # Yellow
        [1.00, 0.44, 0.00],  # Orange
        [0.98, 0.08, 0.06],  # Red
    ], dtype=np.float32)

    s = np.clip(t, 0.0, 0.9999) * 6.0
    idx = np.floor(s).astype(np.int32)
    frac = s - idx
    # Subtle smooth blend right across the band boundary (12% edge transition) for glowing crystal glass feel
    idx_next = np.minimum(5, idx + 1)
    blend = np.clip((frac - 0.88) / 0.12, 0.0, 1.0)
    col = palette[idx] * (1.0 - blend[:, :, None]) + palette[idx_next] * blend[:, :, None]

    # Subtle glossy crystal specular rib along each stripe center
    rib = np.exp(-(((frac - 0.5) / 0.22) ** 2))
    return col, rib


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.zeros((H, W, 3), dtype=np.float32)
    alb[:, :] = np.array([0.28, 0.27, 0.29], dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.90
    orm[:, :, 1] = 0.86
    orm[:, :, 2] = 0.02
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "prism_arch":
            # Crisp 6-band faceted crystal rainbow bar!
            # Front face: lv in [0.16..0.50] (0=violet inner -> 1=red outer)
            # Outer red rim: lv in [0.50..0.58] -> t=0.98 (Red)
            # Back face: lv in [0.58..0.92] (0=red outer -> 1=violet inner -> reverse!)
            # Inner violet rim: lv in [0.92..0.98] -> t=0.02 (Violet)
            # End caps: lv < 0.14 -> u in [0.05..0.45] (start cap) or [0.55..0.95] (end cap) maps violet->red!
            t_band = np.zeros_like(lu)
            is_front = (lv >= 0.15) & (lv <= 0.505)
            is_outer = (lv > 0.505) & (lv <= 0.58)
            is_back  = (lv > 0.58) & (lv <= 0.92)
            is_inner = (lv > 0.92)
            is_cap0  = (lv < 0.15) & (lu < 0.50)
            is_cap1  = (lv < 0.15) & (lu >= 0.50)

            t_band = np.where(is_front, np.clip((lv - 0.16) / 0.34, 0.0, 1.0), t_band)
            t_band = np.where(is_outer, 0.96, t_band)
            t_band = np.where(is_back,  np.clip(1.0 - (lv - 0.58) / 0.34, 0.0, 1.0), t_band)
            t_band = np.where(is_inner, 0.04, t_band)
            t_band = np.where(is_cap0,  np.clip((lu - 0.05) / 0.40, 0.0, 1.0), t_band)
            t_band = np.where(is_cap1,  np.clip((lu - 0.55) / 0.40, 0.0, 1.0), t_band)

            col, rib = _rainbow_6band(t_band)
            # Crisp glossy glass-prism highlight streak along outer edge & stripe bevels!
            glint = 0.22 * rib + 0.35 * np.exp(-(((t_band - 0.95) / 0.03) ** 2))
            col_hi = np.clip(col * (1.0 - 0.32 * glint[:, :, None]) + np.array([1.0, 1.0, 1.0]) * (0.32 * glint[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = col_hi
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.14  # high-gloss crystal prism!
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(rib * 0.25, strength=1.2)
            # Luminous internal prism glow (calibrated so all 6 colors stay vividly saturated!)
            emi[y0:y1, x0:x1] = np.clip(col * (0.68 + 0.18 * rib[:, :, None]), 0.0, 0.92)

        elif rect.role == "visor":
            # Glowing rainbow spectrum visor across front of anvil head (Violet left -> Red right along lu!)
            col, rib = _rainbow_6band(lu)
            # Bright luminous core along vertical center of visor tube
            center_band = np.exp(-(((np.sin(lv * math.pi) - 0.85) / 0.55) ** 2))
            col_v = np.clip(col + 0.20 * center_band[:, :, None], 0.0, 1.0)
            alb[y0:y1, x0:x1] = col_v
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.12
            orm[y0:y1, x0:x1, 2] = 0.05
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.85 + 0.15 * center_band[:, :, None]), 0.0, 1.0)

        elif rect.role == "slate":
            # Sunlit weathered chiseled granite-slate giant skin matching prism_titan.jpg!
            # Smooth sweeping geological strata & stone grain (no noisy pepper dots!)
            n_macro = _smooth_noise_2d(lu, lv, seed=200 + idx * 31, freq_u=2.2, freq_v=2.2, octaves=3)
            n_med   = _smooth_noise_2d(lu, lv, seed=500 + idx * 17, freq_u=5.5, freq_v=5.5, octaves=3)
            n_fine  = _smooth_noise_2d(lu, lv, seed=800 + idx * 13, freq_u=14.0, freq_v=14.0, octaves=2)
            # Occasional subtle chisel hairline vein (not dotty!)
            vein_f = np.abs(np.sin(math.pi * (lu * 1.8 + lv * 1.4 + 0.55 * n_macro)))
            scar = np.clip((0.055 - vein_f) / 0.055, 0.0, 1.0) ** 1.8 * (n_med > 0.52)

            h_slate = np.clip(0.50 * n_macro + 0.34 * n_med + 0.16 * n_fine - 0.34 * scar, 0.0, 1.0)

            # Heroic weathered warm-cool slate-granite palette matching prism_titan.jpg!
            c_deep  = np.array([0.235, 0.222, 0.218], dtype=np.float32)
            c_mid   = np.array([0.415, 0.398, 0.388], dtype=np.float32)
            c_dust  = np.array([0.595, 0.575, 0.555], dtype=np.float32)

            col = c_deep[None, None, :] * (1.0 - h_slate[:, :, None]) + c_mid[None, None, :] * h_slate[:, :, None]
            dust_m = np.clip((n_macro - 0.54) / 0.46, 0.0, 1.0) ** 1.25
            col = col * (1.0 - 0.52 * dust_m[:, :, None]) + c_dust[None, None, :] * (0.52 * dust_m[:, :, None])
            col = col * (1.0 - 0.40 * scar[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h_slate - 0.20 * scar, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 + 0.14 * (1.0 - h_slate), 0.72, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_slate, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "linen":
            # Tightly wound unbleached cream woven linen wraps & draped loincloth!
            fold_wave = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 4.5 + lv * 0.8))
            weave_u = np.sin(2.0 * math.pi * lu * 24.0)
            weave_v = np.sin(2.0 * math.pi * lv * 24.0)
            weave = 0.5 + 0.24 * (weave_u * weave_v)
            soil = _smooth_noise_2d(lu, lv, seed=1300 + idx * 19, freq_u=4.0, freq_v=4.0, octaves=3)

            h_lin = np.clip(0.56 * fold_wave + 0.22 * weave + 0.22 * soil, 0.0, 1.0)
            c_shad = np.array([0.55, 0.50, 0.42], dtype=np.float32)
            c_cream = np.array([0.88, 0.84, 0.75], dtype=np.float32)
            col = c_shad[None, None, :] * (1.0 - h_lin[:, :, None]) + c_cream[None, None, :] * h_lin[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.72 + 0.28 * fold_wave, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.88 - 0.10 * h_lin, 0.76, 0.94)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_lin, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "leather":
            # Weathered saddle-brown leather baldric strap with edge stitching & wear!
            grain = _smooth_noise_2d(lu, lv, seed=1500 + idx * 23, freq_u=8.0, freq_v=14.0, octaves=4)
            stitch = np.exp(-(((lv - 0.18) / 0.025) ** 2)) + np.exp(-(((lv - 0.82) / 0.025) ** 2))
            stitch_dash = (np.sin(2.0 * math.pi * lu * 22.0) > 0.0).astype(np.float32) * stitch
            h_lea = np.clip(0.75 * grain + 0.25 * stitch_dash, 0.0, 1.0)

            c_lo = np.array([0.28, 0.16, 0.09], dtype=np.float32)
            c_hi = np.array([0.58, 0.36, 0.20], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - grain[:, :, None]) + c_hi[None, None, :] * grain[:, :, None]
            col = col * (1.0 - 0.35 * stitch_dash[:, :, None]) + np.array([0.76, 0.62, 0.45]) * (0.35 * stitch_dash[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * grain, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.14 * grain, 0.52, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_lea, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "metal":
            # Weathered tarnished bronze baldric buckle with recessed dark leather center slot & tongue pin!
            n_m = _smooth_noise_2d(lu, lv, seed=1700, freq_u=10.0, freq_v=10.0, octaves=3)
            # Box net cell 0 (front face): u in [0.03..0.33], v in [0.04..0.48]
            cu = (lu - 0.18) / 0.14
            cv = (lv - 0.26) / 0.20
            in_slot = ((np.abs(cu) < 0.55) & (np.abs(cv) < 0.55) & (np.abs(cu) > 0.14)).astype(np.float32)
            c_lo = np.array([0.42, 0.33, 0.22], dtype=np.float32)
            c_hi = np.array([0.74, 0.62, 0.46], dtype=np.float32)
            c_slot = np.array([0.26, 0.15, 0.08], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - n_m[:, :, None]) + c_hi[None, None, :] * n_m[:, :, None]
            col = col * (1.0 - in_slot[:, :, None]) + c_slot[None, None, :] * in_slot[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.35 * in_slot, 0.55, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.10 * n_m + 0.34 * in_slot, 0.26, 0.74)
            orm[y0:y1, x0:x1, 2] = np.clip(0.84 * (1.0 - in_slot), 0.0, 0.85)
            nrm[y0:y1, x0:x1] = _height_to_normal(n_m * (1.0 - 0.6 * in_slot), strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "crystal":
            # OPAQUE glossy crystal-glass cylinder rod (crisp studio glass reflection stripes!)
            spec1 = np.exp(-(((lv - 0.44) / 0.055) ** 2))
            spec2 = np.exp(-(((lv - 0.76) / 0.040) ** 2))
            rim = np.exp(-(((lv - 0.32) / 0.030) ** 2)) + np.exp(-(((lv - 0.94) / 0.030) ** 2))
            c_glass = np.array([0.52, 0.58, 0.66], dtype=np.float32)
            c_hi = np.array([0.96, 0.98, 1.00], dtype=np.float32)
            glint = np.clip(spec1 * 0.95 + spec2 * 0.75 + rim * 0.45, 0.0, 1.0)
            col = c_glass[None, None, :] * (1.0 - glint[:, :, None]) + c_hi[None, None, :] * glint[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.09  # ultra-glossy crystal glass!
            orm[y0:y1, x0:x1, 2] = 0.20
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.14 + 0.24 * glint[:, :, None]), 0.0, 0.45)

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
# Single OPAQUE PBR Material (M_PrismTitan)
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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — luminous rainbow spectrum arch & visor!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.45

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


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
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

    world = bpy.data.worlds.new("Spectra_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.40, 0.42, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.20, 2.25), t, 175.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  98.0, 1.9, (0.93, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 130.0, 1.6, (0.98, 0.96, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  95.0, 1.5, (0.94, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="prism_titan_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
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

    # Matched 3/4 (slight front-left matching prism_titan.jpg!)
    im_3q = render_view("portrait_3q", (-0.52, -1.96, 0.58), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.05, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile (showing sculpted back, baldric, crystal rod & raised leg!)
    im_back_3q = render_view("side_back", (1.28, 1.52, 0.65), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_prism_titan"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    HERO_SCALE = 0.92
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.20, 0.19, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.80),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.14),               (3.1, 0.05, 1.45), color_rgb=(0.15, 0.14, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(20, 22, 30), outline=(120, 180, 240))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 248, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (prism_titan.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (20, 22, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 30, 42))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(98, 178, 232), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Bow Spectra (prism_titan · Gallery #64 · Prism Play) — {tri_count:,} tris (-{red_pct:.1f}% vs 5,744 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(248, 250, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(186, 198, 218), font=f_sub,
    )

    row_meta = [
        ("COLOR", (48, 86, 138), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(242, 246, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 38, 50))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 242, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(82, 100, 128), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly Bow Spectra (prism_titan) mesh...")
    obj, atlas, shells_info = build_prism_titan_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/5] Exporting clean glTF 2.0 .glb...")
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

    print("[4/5] Running check-sculpt.mjs & neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(cs_proc.stdout.strip())
    if cs_proc.stderr.strip():
        print("check-sculpt STDERR:", cs_proc.stderr.strip())

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("preflight STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    metrics = {
        "asset": MODEL_ID,
        "display_name": "Bow Spectra",
        "gallery_source": 64,
        "department": "Prism Play",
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
        "comparison_vs_original": {
            "original_pack": "collectibles.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_connected_components": 57,
            "original_welded_non_manifold_edges": 216,
            "original_detached_fragments": 45,
            "new_triangles": preflight_json["triangles"],
            "raw_triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[5/5] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("ERROR: Preflight or check-sculpt failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
