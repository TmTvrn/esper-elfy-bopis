#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 5 — Lanterngrin (lanterngrin, Gallery Source #111, Afterlight)
"Tassel arms and crescent eyes flank a warm round paper light."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for lanterngrin:
  - Target budget: ~2,200–3,800 tris (vs 4,896 packed tris in collectibles.glb)
  - 1 OPAQUE PBR material (M_Lanterngrin), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "lanterngrin"
  - Exact node extras: {"model": "lanterngrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to lanterngrin.jpg & collectibles.glb shelf footprint (~1.00 x 0.54 x 0.99):
      1. Warm round 12-ribbed washi paper lantern globe with internal candle-lit glow,
         painted crimson auspicious clouds, bamboo meridian ribs & horizontal wire hoops
      2. Crisp glowing paper-cut upturned crescent eyes, wide scalloped mischievous grin,
         and softly glowing dancing candle flame silhouette on the lower belly
      3. Honey-bamboo top collar & cap with crimson tie knot and sweeping curled red-gold ribbon hook
      4. Bottom bamboo ring & 12 crimson-and-gold scalloped lotus trim petals
      5. Four crisp folded-origami kraft-paper legs with festive crimson-dipped pointed tips resting on Z=0
      6. Signature left & right tassel arms: bamboo side grommets, braided red-gold cords,
         metallic gold beads, traditional Chinese good-luck clover knots, and lush flared silk tassels
  - Passes node tools/check-sculpt.mjs + all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back Profile | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lanterngrin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lanterngrin.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "lanterngrin"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Lanterngrin"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 4896
ORIGINAL_DIMS_BLENDER = [1.0, 0.54307, 0.98544]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.005) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.006 and rv1 > rv0 + 0.006, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight Zero-Defect MeshBuilder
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   flute_ribs: int = 0, flute_amp: float = 0.0, smooth: bool = True):
        """
        UV sphere with seam on +Y (back) so u=0.5 faces -Y (front),
        sawtooth pole UVs (zero overlap, zero zero-area tris),
        and optional subtle bamboo-rib fluting around meridians.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []

        def xform(px, py, pz, r_mul=1.0) -> Vector:
            q = Vector((px * radius * sx * r_mul, py * radius * sy * r_mul, pz * radius * sz))
            return c + (R @ q)

        verts.append(xform(0.0, 0.0, 1.0))
        verts.append(xform(0.0, 0.0, -1.0))

        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                # s=0 -> +Y (u=0); s=segs/2 -> -Y front (u=0.5)
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                # Subtle convex paper swell between bamboo meridian ribs
                r_mul = 1.0
                if flute_ribs > 0 and flute_amp > 0.0:
                    rib_phase = abs(math.sin(flute_ribs * 0.5 * (theta - math.pi * 0.5)))
                    r_mul = 1.0 - flute_amp + flute_amp * (rib_phase ** 0.75) * sp
                px = sp * math.cos(theta)
                py = sp * math.sin(theta)
                pz = cp
                row.append(len(verts))
                verts.append(xform(px, py, pz, r_mul=r_mul))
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
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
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

        tris = []
        uvs = []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_loft(self, name: str, role: str, stations: list[dict], segs: int, rect: AtlasRect,
                 up_hint=Vector((0.0, 0.0, 1.0)),
                 cap_start_scale: float = 0.65, cap_end_scale: float = 0.65,
                 smooth: bool = True, flute_amp: float = 0.0, flute_freq: int = 0):
        """
        Smooth watertight loft along 3D curve `stations` (each dict: pos, rx, ry).
        Uses 2-ring dome end-caps for smooth normals (or crisp faceted shading if smooth=False).
        """
        pts = [Vector(st["pos"]) for st in stations]
        n_pts = len(pts)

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
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.92:
            uh = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, b_prev = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            if bi.dot(b_prev) < 0.0:
                bi = -bi
                ni = -ni
            frames.append((ti, ni, bi))

        def eval_ring(st, fr, th, rad_mul=1.0, t_along=0.5):
            _, ni, bi = fr
            rx = st["rx"] * rad_mul
            ry = st.get("ry", st["rx"]) * rad_mul
            if flute_freq > 0 and flute_amp > 0.0:
                fl = 1.0 + flute_amp * t_along * math.cos(flute_freq * th)
                rx *= fl
                ry *= fl
            return ni * (math.cos(th) * rx) + bi * (math.sin(th) * ry)

        verts = []
        rings_idx = []

        # Start dome cap
        st_s, fr_s = stations[0], frames[0]
        rs = 0.5 * (st_s["rx"] + st_s.get("ry", st_s["rx"]))
        apex_s = len(verts)
        verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.90))
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - fr_s[0] * (rs * cap_start_scale * 0.45) + eval_ring(st_s, fr_s, th, 0.72, 0.0))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            t_al = i / max(1, n_pts - 1)
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + eval_ring(stations[i], frames[i], th, 1.0, t_al))
            rings_idx.append(row)

        # End dome cap
        st_e, fr_e = stations[-1], frames[-1]
        re = 0.5 * (st_e["rx"] + st_e.get("ry", st_e["rx"]))
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.45) + eval_ring(st_e, fr_e, th, 0.72, 1.0))
        rings_idx.append(mid_e)
        apex_e = len(verts)
        verts.append(pts[-1] + fr_e[0] * (re * cap_end_scale * 0.90))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris = []
        uvs = []

        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua = (r + 1) / total_steps
            ub = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_e))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_origami_leg(self, name: str, angle_rad: float, top_r: float, mid_r: float, tip_r: float,
                        z_top: float, z_mid: float, z_tip: float, rect: AtlasRect):
        """
        Crisp flat-shaded folded-origami paper foot matching lanterngrin.jpg!
        Diamond-faceted 4-sided origami fold: broad folded shoulder at top -> crisp origami crease
        at mid-height -> tapering cleanly down to a sharp crimson-dipped pointed tip at Z=0!
        Flat-shaded -> crisp paper-fold facets AND guaranteed min_dot_corner == 1.0!
        """
        out = Vector((math.cos(angle_rad), math.sin(angle_rad), 0.0)).normalized()
        tan = Vector((-math.sin(angle_rad), math.cos(angle_rad), 0.0)).normalized()

        # 4 rings + top & bottom apexes (all cleanly convex -> zero self-intersections!)
        c_top_cap = out * (top_r * 0.88) + Vector((0.0, 0.0, z_top + 0.036))
        c_top = out * top_r + Vector((0.0, 0.0, z_top))
        c_hi = out * (top_r * 0.45 + mid_r * 0.55) + Vector((0.0, 0.0, z_top * 0.42 + z_mid * 0.58))
        c_mid = out * mid_r + Vector((0.0, 0.0, z_mid))
        c_dip = out * (mid_r * 0.35 + tip_r * 0.65) + Vector((0.0, 0.0, z_mid * 0.38 + z_tip * 0.62))
        c_tip = out * tip_r + Vector((0.0, 0.0, z_tip))

        # Diamond cross-section oriented radially (broad chunky folded origami shoulders tapering to red-dipped tips!)
        ring_specs = [
            (c_top, 0.058, 0.056, 0.92),  # embedded cleanly into bottom of globe
            (c_hi,  0.070, 0.064, 0.72),  # chunky wide folded origami shoulder
            (c_mid, 0.056, 0.052, 0.48),  # crisp origami fold crease
            (c_dip, 0.032, 0.030, 0.24),  # crimson-red dipped shoe seam!
        ]
        # 4 compass corners: outer (+out), right (+tan), inner (-out), left (-tan)
        dirs = [out, tan, -out, -tan]

        verts = [c_top_cap, c_tip]  # 0 = top apex, 1 = bottom pointed tip
        ring_ids = []
        for ctr, r_rad, r_tan, _ in ring_specs:
            row = []
            for k, d in enumerate(dirs):
                rad = r_rad if (k % 2 == 0) else r_tan
                if k == 0:
                    rad *= 1.14
                row.append(len(verts))
                verts.append(ctr + d * rad)
            ring_ids.append(row)

        tris = []
        uvs = []
        segs = 4
        v_top, v0_r = 1.0, ring_specs[0][3]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v0_r), (u1, v0_r)))

        for r in range(len(ring_specs) - 1):
            va, vb = ring_specs[r][3], ring_specs[r + 1][3]
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = ring_specs[-1][3]
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, "origami_leg", verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Lanterngrin Geometry + Deterministic Non-Overlapping UV Atlas
# ---------------------------------------------------------------------------
def build_lanterngrin_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    r_globe       = reg(AtlasRect("lantern_globe", "globe",       0.008, 0.455, 0.720, 0.992))

    r_ribbon      = reg(AtlasRect("ribbon_curl",   "ribbon",      0.730, 0.825, 0.992, 0.992))
    r_tassel_l    = reg(AtlasRect("tassel_l",      "tassel",      0.730, 0.640, 0.858, 0.815))
    r_tassel_r    = reg(AtlasRect("tassel_r",      "tassel",      0.866, 0.640, 0.992, 0.815))
    r_top_collar  = reg(AtlasRect("top_collar",    "bamboo",      0.730, 0.545, 0.858, 0.632))
    r_bot_collar  = reg(AtlasRect("bot_collar",    "bamboo",      0.866, 0.545, 0.992, 0.632))
    r_top_cap     = reg(AtlasRect("top_cap",       "bamboo_cap",  0.730, 0.455, 0.858, 0.538))
    r_rib_knot    = reg(AtlasRect("ribbon_knot",   "knot",        0.866, 0.455, 0.992, 0.538))

    leg_rects = build_grid_rects("origami_leg", "origami_leg", 4, cols=4, rows=1,
                                 u0=0.006, v0=0.220, u1=0.520, v1=0.445, pad=0.005)
    atlas.extend(leg_rects)

    petal_rects = build_grid_rects("petal", "petal", 12, cols=6, rows=2,
                                   u0=0.006, v0=0.008, u1=0.520, v1=0.212, pad=0.004)
    atlas.extend(petal_rects)

    r_grom_l     = reg(AtlasRect("grommet_l",    "bamboo",   0.532, 0.345, 0.642, 0.442))
    r_grom_r     = reg(AtlasRect("grommet_r",    "bamboo",   0.650, 0.345, 0.760, 0.442))
    r_sock_l     = reg(AtlasRect("socket_l",     "socket",   0.768, 0.345, 0.876, 0.442))
    r_sock_r     = reg(AtlasRect("socket_r",     "socket",   0.884, 0.345, 0.992, 0.442))

    r_cord_l     = reg(AtlasRect("cord_l",       "cord",     0.532, 0.238, 0.692, 0.336))
    r_cord_r     = reg(AtlasRect("cord_r",       "cord",     0.700, 0.238, 0.860, 0.336))
    r_knot_c_l   = reg(AtlasRect("knot_core_l",  "knot",     0.868, 0.238, 0.928, 0.336))
    r_knot_c_r   = reg(AtlasRect("knot_core_r",  "knot",     0.934, 0.238, 0.992, 0.336))

    bead_rects = build_grid_rects("gold_bead", "gold_bead", 4, cols=4, rows=1,
                                  u0=0.530, v0=0.125, u1=0.992, v1=0.230, pad=0.005)
    atlas.extend(bead_rects)

    ear_rects = build_grid_rects("knot_ear", "knot", 8, cols=8, rows=1,
                                 u0=0.530, v0=0.008, u1=0.992, v1=0.118, pad=0.004)
    atlas.extend(ear_rects)

    # -----------------------------------------------------------------------
    # 1. HERO RIBBED PAPER LANTERN GLOBE (Full, chunky oblate 12-ribbed sphere)
    #    Matches collectibles.glb D_Y ~ 0.54, H_Z ~ 0.985, W_X = 1.00!
    # -----------------------------------------------------------------------
    globe_ctr = Vector((0.0, 0.0, 0.478))
    globe_r = 0.282
    mb.add_sphere(
        "lantern_globe", "globe", center=globe_ctr, radius=globe_r,
        segs=24, rings=14, rect=r_globe,
        scale_xyz=(1.02, 1.00, 0.96),
        flute_ribs=12, flute_amp=0.015, smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. TOP BAMBOO COLLAR, CAP, TIE KNOT & WIDE SWEEPING CURLED RIBBON HOOK
    # -----------------------------------------------------------------------
    mb.add_torus("top_collar", "bamboo", center=(0.0, 0.0, 0.738), major_r=0.112, minor_r=0.018,
                 segs_u=16, segs_v=6, rect=r_top_collar)
    mb.add_sphere("top_cap", "bamboo_cap", center=(0.0, 0.0, 0.732), radius=0.108,
                  segs=12, rings=4, rect=r_top_cap, scale_xyz=(1.0, 1.0, 0.25))
    mb.add_torus("ribbon_knot", "knot", center=(0.0, 0.0, 0.762), major_r=0.018, minor_r=0.012,
                 segs_u=10, segs_v=5, rect=r_rib_knot)

    # Broad playful red-and-gold curled silk/paper ribbon hook (rising to Z ~ 0.99 matching Ref & Original!)
    ribbon_stations = [
        {"pos": ( 0.000,  0.000, 0.758), "rx": 0.011, "ry": 0.024},
        {"pos": (-0.016, -0.004, 0.818), "rx": 0.011, "ry": 0.044},
        {"pos": (-0.036, -0.008, 0.892), "rx": 0.011, "ry": 0.054},
        {"pos": (-0.012, -0.004, 0.964), "rx": 0.011, "ry": 0.056},
        {"pos": ( 0.044,  0.002, 0.986), "rx": 0.011, "ry": 0.052},
        {"pos": ( 0.094,  0.008, 0.956), "rx": 0.010, "ry": 0.046},
        {"pos": ( 0.112,  0.012, 0.896), "rx": 0.010, "ry": 0.038},
        {"pos": ( 0.088,  0.014, 0.854), "rx": 0.009, "ry": 0.028},
        {"pos": ( 0.050,  0.012, 0.856), "rx": 0.008, "ry": 0.018},
        {"pos": ( 0.034,  0.010, 0.876), "rx": 0.006, "ry": 0.008},
    ]
    mb.add_loft("ribbon_curl", "ribbon", ribbon_stations, segs=8, rect=r_ribbon,
                up_hint=Vector((0.28, 0.94, 0.18)), cap_start_scale=0.48, cap_end_scale=1.20, smooth=True)

    # -----------------------------------------------------------------------
    # 3. BOTTOM BAMBOO RING & 12 GRACEFUL FLATTER SCALLOPED CRIMSON-GOLD VALANCE PETALS
    # -----------------------------------------------------------------------
    mb.add_torus("bot_collar", "bamboo", center=(0.0, 0.0, 0.220), major_r=0.172, minor_r=0.014,
                 segs_u=16, segs_v=5, rect=r_bot_collar)

    for i in range(12):
        ang = 2.0 * math.pi * (i + 0.5) / 12.0
        pr = 0.186
        px, py = math.cos(ang) * pr, math.sin(ang) * pr
        # Sleek flattened scalloped crimson-gold paper petal hugging the lower globe tangent!
        mb.add_sphere(
            f"petal_{i}", "petal",
            center=(px, py, 0.224), radius=0.046,
            segs=6, rings=3, rect=petal_rects[i],
            scale_xyz=(0.24, 1.18, 0.86),
            rot_euler=(0.0, math.radians(38.0), ang),
        )

    # -----------------------------------------------------------------------
    # 4. FOUR CHUNKY SPLAYED FOLDED-ORIGAMI KRAFT PAPER LEGS WITH CRIMSON TIPS
    #    Positioned cleanly at (-135°, -45°, +45°, +135°), resting firmly on Z = 0.0!
    # -----------------------------------------------------------------------
    leg_angles_deg = [-135.0, -45.0, 45.0, 135.0]
    for i, deg in enumerate(leg_angles_deg):
        mb.add_origami_leg(
            f"origami_leg_{i}",
            angle_rad=math.radians(deg),
            top_r=0.140, mid_r=0.194, tip_r=0.178,
            z_top=0.226, z_mid=0.128, z_tip=0.000,
            rect=leg_rects[i],
        )

    # -----------------------------------------------------------------------
    # 5. ICONIC LEFT & RIGHT TASSEL ARMS (Tighter span ~0.99 so globe stays full & chunky!)
    # -----------------------------------------------------------------------
    bead_idx = 0
    ear_idx = 0
    for side, sfx, grom_r, sock_r, cord_r, kc_r, tas_r, dy_arm in [
        (-1, "l", r_grom_l, r_sock_l, r_cord_l, r_knot_c_l, r_tassel_l, -0.010),
        (+1, "r", r_grom_r, r_sock_r, r_cord_r, r_knot_c_r, r_tassel_r,  0.008),
    ]:
        gx = side * 0.280
        gz = 0.506
        mb.add_torus(
            f"grommet_{sfx}", "bamboo", center=(gx, dy_arm, gz),
            major_r=0.038, minor_r=0.013, segs_u=12, segs_v=5, rect=grom_r,
            rot_euler=(0.0, math.radians(90.0 - side * 8.0), 0.0),
        )
        mb.add_sphere(
            f"socket_{sfx}", "socket", center=(gx - side * 0.006, dy_arm, gz),
            radius=0.034, segs=8, rings=3, rect=sock_r,
            scale_xyz=(0.35, 1.0, 1.0),
        )

        cord_stations = [
            {"pos": (side * 0.268, dy_arm,       0.506), "rx": 0.013, "ry": 0.013},
            {"pos": (side * 0.322, dy_arm * 0.9, 0.500), "rx": 0.013, "ry": 0.013},
            {"pos": (side * 0.364, dy_arm * 0.8, 0.476), "rx": 0.0125, "ry": 0.0125},
            {"pos": (side * 0.390, dy_arm * 0.7, 0.438), "rx": 0.012, "ry": 0.012},
            {"pos": (side * 0.400, dy_arm * 0.6, 0.406), "rx": 0.012, "ry": 0.012},
        ]
        mb.add_loft(f"cord_{sfx}", "cord", cord_stations, segs=6, rect=cord_r,
                    up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.50, cap_end_scale=0.50, smooth=True)

        mb.add_sphere(
            f"gold_bead_top_{sfx}", "gold_bead",
            center=(side * 0.402, dy_arm * 0.6, 0.406), radius=0.021,
            segs=8, rings=4, rect=bead_rects[bead_idx], scale_xyz=(1.05, 1.05, 0.92),
        )
        bead_idx += 1

        kc = Vector((side * 0.410, dy_arm * 0.5, 0.358))
        mb.add_sphere(
            f"knot_core_{sfx}", "knot", center=kc, radius=0.032,
            segs=8, rings=4, rect=kc_r, scale_xyz=(0.90, 0.52, 1.08),
            rot_euler=(0.0, math.radians(-side * 12.0), 0.0),
        )
        ear_offsets = [
            (-0.025, 0.0,  0.019),
            ( 0.025, 0.0,  0.019),
            (-0.025, 0.0, -0.019),
            ( 0.025, 0.0, -0.019),
        ]
        for ei, (ex, ey, ez) in enumerate(ear_offsets):
            ep = kc + Vector((ex, ey, ez))
            mb.add_torus(
                f"knot_ear_{sfx}_{ei}", "knot", center=ep,
                major_r=0.013, minor_r=0.0075, segs_u=6, segs_v=4,
                rect=ear_rects[ear_idx],
                rot_euler=(math.radians(90.0), 0.0, math.radians(-side * 14.0)),
            )
            ear_idx += 1

        bc = Vector((side * 0.418, dy_arm * 0.4, 0.308))
        mb.add_sphere(
            f"gold_bead_bot_{sfx}", "gold_bead", center=bc, radius=0.023,
            segs=8, rings=4, rect=bead_rects[bead_idx], scale_xyz=(1.08, 1.08, 0.84),
        )
        bead_idx += 1

        tassel_stations = [
            {"pos": (side * 0.419, dy_arm * 0.4, 0.308), "rx": 0.018, "ry": 0.018},
            {"pos": (side * 0.428, dy_arm * 0.3, 0.272), "rx": 0.031, "ry": 0.030},
            {"pos": (side * 0.440, dy_arm * 0.2, 0.226), "rx": 0.044, "ry": 0.042},
            {"pos": (side * 0.452, dy_arm * 0.1, 0.178), "rx": 0.054, "ry": 0.050},
            {"pos": (side * 0.460, dy_arm * 0.0, 0.146), "rx": 0.056, "ry": 0.052},
        ]
        mb.add_loft(
            f"tassel_{sfx}", "tassel", tassel_stations, segs=12, rect=tas_r,
            up_hint=Vector((0.0, 1.0, 0.0)), cap_start_scale=0.35, cap_end_scale=0.38,
            smooth=True, flute_amp=0.055, flute_freq=6,
        )

    assert bead_idx == 4 and ear_idx == 8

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
# Procedural 4 x 1024x1024 Bespoke PBR Texture Painter for Lanterngrin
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


def _smoothstep(edge0, edge1, x):
    diff = edge1 - edge0
    denom = np.where(np.abs(diff) < 1e-6, np.where(diff >= 0, 1e-6, -1e-6), diff)
    t = np.clip((x - edge0) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.82, 0.28, 0.08], dtype=np.float32))
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[..., 0] = 1.0
    orm[..., 1] = 0.65
    orm[..., 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[..., 0] = 0.5
    nrm[..., 1] = 0.5
    nrm[..., 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=3)

        if rect.role == "globe":
            # Spherical coordinates:
            # lu = 0.5 -> front (-Y), theta = 0; lu = 0 or 1 -> back (+Y), theta = ±pi
            # lv = 1.0 -> north pole (+Z, phi = 0); lv = 0.0 -> south pole (-Z, phi = pi)
            theta = (lu - 0.5) * 2.0 * math.pi  # [-pi, +pi], 0 = front (-Y)
            phi = (1.0 - lv) * math.pi          # [0, pi], 0 = top, pi = bottom

            # 1. Handmade Washi / Mulberry Paper Fibers & Warm Candle-Lit Gradient
            p_mottle = _smooth_noise_2d(lu, lv, seed=101, freq_u=7.0, freq_v=5.0)
            p_fine = _smooth_noise_2d(lu, lv, seed=202, freq_u=28.0, freq_v=20.0)
            # Mulberry wispy crisscrossing paper fibers
            fib1 = np.abs(np.sin(2.0 * math.pi * (lu * 34.0 + lv * 19.0 + 0.45 * p_mottle)))
            fib2 = np.abs(np.sin(2.0 * math.pi * (lu * 23.0 - lv * 31.0 + 0.45 * p_fine)))
            washi_fiber = 0.50 * p_mottle + 0.28 * p_fine + 0.12 * (1.0 - fib1) + 0.10 * (1.0 - fib2)

            # Vertical warm paper gradient: deep crimson-vermilion top -> vibrant tangerine -> luminous golden-amber bottom!
            v_grad = np.clip((phi / math.pi - 0.12) / 0.78, 0.0, 1.0)
            col_top = np.array([0.78, 0.14, 0.05], dtype=np.float32)  # rich warm vermilion-red top
            col_mid = np.array([0.96, 0.36, 0.06], dtype=np.float32)  # vivid warm lantern tangerine
            col_bot = np.array([1.00, 0.68, 0.12], dtype=np.float32)  # candle-lit golden-amber bottom!
            t1 = np.clip(v_grad * 2.0, 0.0, 1.0)[..., None]
            t2 = np.clip((v_grad - 0.5) * 2.0, 0.0, 1.0)[..., None]
            paper_col = col_top * (1.0 - t1) + col_mid * t1
            paper_col = paper_col * (1.0 - t2) + col_bot * t2
            # Tactile paper fiber mottling
            paper_col = np.clip(paper_col * (0.86 + 0.24 * washi_fiber[..., None]), 0.0, 1.0)

            # 2. Traditional Painted Crimson Auspicious Clouds (xiangyun) around lower flanks & back!
            cloud_mask = np.zeros_like(lu)
            cloud_centers = [
                # Front-left & front-right flanking clouds (matching lanterngrin.jpg!)
                (-0.92, 0.67 * math.pi, 0.24, 0.14),
                (-0.74, 0.72 * math.pi, 0.16, 0.10),
                (-1.08, 0.64 * math.pi, 0.15, 0.10),
                ( 0.92, 0.67 * math.pi, 0.24, 0.14),
                ( 0.74, 0.72 * math.pi, 0.16, 0.10),
                ( 1.08, 0.64 * math.pi, 0.15, 0.10),
                # Decorative clouds around the back hemisphere
                (-1.95, 0.64 * math.pi, 0.26, 0.14),
                (-2.15, 0.69 * math.pi, 0.18, 0.11),
                ( 1.95, 0.64 * math.pi, 0.26, 0.14),
                ( 2.15, 0.69 * math.pi, 0.18, 0.11),
                ( 3.05, 0.62 * math.pi, 0.28, 0.15),
                (-3.05, 0.62 * math.pi, 0.28, 0.15),
            ]
            for ct, cp, rt, rp in cloud_centers:
                dt = np.arctan2(np.sin(theta - ct), np.cos(theta - ct))
                dp = phi - cp
                r_ell = np.sqrt((dt / rt) ** 2 + (dp / rp) ** 2)
                # Stylized swirling cloud ring + solid inner puff
                puff = _smoothstep(1.05, 0.78, r_ell)
                swirl_hole = _smoothstep(0.46, 0.28, np.sqrt(((dt - 0.15 * rt) / (rt * 0.55)) ** 2 + ((dp + 0.10 * rp) / (rp * 0.55)) ** 2))
                cloud_mask = np.maximum(cloud_mask, np.clip(puff - 0.55 * swirl_hole, 0.0, 1.0))

            cloud_col = np.array([0.74, 0.14, 0.06], dtype=np.float32)
            paper_col = paper_col * (1.0 - 0.62 * cloud_mask[..., None]) + cloud_col * (0.62 * cloud_mask[..., None])

            # 3. Softly Glowing Dancing Inner Candle Flame Silhouette on Lower Belly (front -Y!)
            # Centered at theta = 0, rising from phi = 0.88*pi up to phi = 0.59*pi with graceful flame lick!
            f_h = np.clip((0.88 * math.pi - phi) / (0.29 * math.pi), 0.0, 1.0)
            sin_fh = np.maximum(0.0, np.sin(f_h * math.pi))
            flame_center_th = 0.075 * np.sin(f_h * math.pi * 1.55)
            flame_half_w = 0.24 * (sin_fh ** 0.68) * (1.0 - 0.42 * f_h)
            in_flame_band = (phi >= 0.57 * math.pi) & (phi <= 0.89 * math.pi)
            d_flame = np.abs(theta - flame_center_th) / np.maximum(flame_half_w, 1e-4)
            flame_core = np.where(in_flame_band, np.exp(-(d_flame ** 2.0) * 1.25) * (sin_fh ** 0.40), 0.0)
            # Soft warm candle halo radiating around the flame
            d_halo = np.sqrt((theta / 0.56) ** 2 + ((phi - 0.75 * math.pi) / (0.24 * math.pi)) ** 2)
            belly_halo = np.exp(-(d_halo ** 2.0)) * 0.68
            flame_glow_col = np.array([1.00, 0.96, 0.52], dtype=np.float32)
            paper_col = np.clip(
                paper_col * (1.0 - 0.78 * flame_core[..., None]) + flame_glow_col * (0.78 * flame_core[..., None])
                + np.array([0.22, 0.16, 0.03], dtype=np.float32) * belly_halo[..., None],
                0.0, 1.0,
            )

            # 4. ICONIC PAPER-CUT CRESCENT EYES & JOYFUL WIDE SCALLOPED GRIN (front -Y!)
            # 4a. Left & Right upturned joyful crescent eyes (^  ^) positioned cleanly above grin
            eye_mask = np.zeros_like(lu)
            eye_bevel = np.zeros_like(lu)
            for s_eye in (-1.0, 1.0):
                ex = (theta - s_eye * 0.42) * 1.0
                ey = (phi - 0.362 * math.pi) * 1.0  # +ey is downward
                ang = s_eye * 0.22
                rx = ex * math.cos(ang) + ey * math.sin(ang)
                ry = -ex * math.sin(ang) + ey * math.cos(ang)
                d_outer = np.sqrt((rx / 0.22) ** 2 + ((ry + 0.015) / 0.145) ** 2)
                d_inner = np.sqrt((rx / 0.19) ** 2 + ((ry - 0.072) / 0.118) ** 2)
                sdf_eye = np.maximum(d_outer - 1.0, 1.0 - d_inner)
                e_m = _smoothstep(0.05, -0.04, sdf_eye)
                e_b = _smoothstep(0.18, 0.02, sdf_eye) * (1.0 - e_m)
                eye_mask = np.maximum(eye_mask, e_m)
                eye_bevel = np.maximum(eye_bevel, e_b)

            # 4b. Wide joyful mischievous scalloped jack-o-lantern grin matching lanterngrin.jpg!
            m_norm = theta / 0.72
            in_m_x = np.abs(m_norm) <= 1.05
            # Graceful upward smile curve sweeping toward cheeks
            smile_arch = 0.515 * math.pi - 0.088 * math.pi * (m_norm ** 2)
            # Playful gentle scalloped waves (3 subtle upper dips, 4 joyful lower scallops!)
            upper_wave = smile_arch - (0.040 * math.pi) * (1.0 - np.clip(m_norm ** 2, 0.0, 1.0)) + 0.010 * math.pi * np.cos(m_norm * math.pi * 3.0)
            lower_wave = smile_arch + (0.074 * math.pi) * np.sqrt(np.clip(1.0 - m_norm ** 2, 0.0, 1.0)) + 0.013 * math.pi * np.cos(m_norm * math.pi * 4.0)
            sdf_top = upper_wave - phi
            sdf_bot = phi - lower_wave
            sdf_x = (np.abs(m_norm) - 1.0) * 0.45
            sdf_mouth = np.maximum(np.maximum(sdf_top, sdf_bot), sdf_x)
            mouth_mask = np.where(in_m_x, _smoothstep(0.012, -0.008, sdf_mouth), 0.0)
            mouth_bevel = np.where(in_m_x, _smoothstep(0.036, 0.004, sdf_mouth) * (1.0 - mouth_mask), 0.0)

            cutout_mask = np.maximum(eye_mask, mouth_mask)
            bevel_mask = np.maximum(eye_bevel, mouth_bevel)

            # Crisp cut-paper shadow rim right around the eyes & grin!
            bevel_col = np.array([0.52, 0.10, 0.03], dtype=np.float32)
            paper_col = paper_col * (1.0 - 0.65 * bevel_mask[..., None]) + bevel_col * (0.65 * bevel_mask[..., None])

            # Blazing warm lemon-yellow incandescent interior of the cut-out eyes & grin!
            inner_grad = np.clip((phi - 0.32 * math.pi) / (0.28 * math.pi), 0.0, 1.0)
            cutout_col = (
                np.array([1.00, 0.97, 0.62], dtype=np.float32) * (1.0 - 0.30 * inner_grad[..., None])
                + np.array([1.00, 0.88, 0.34], dtype=np.float32) * (0.30 * inner_grad[..., None])
            )
            paper_col = paper_col * (1.0 - cutout_mask[..., None]) + cutout_col * cutout_mask[..., None]

            # 5. DELICATE WARM HONEY-BAMBOO MERIDIAN RIBS (12) + THIN WIRE HOOPS (3)!
            rib_spacing = 2.0 * math.pi / 12.0
            rib_dist = np.abs(((theta + 0.5 * rib_spacing) % rib_spacing) - 0.5 * rib_spacing)
            sin_p = np.maximum(np.sin(phi), 0.22)
            rib_w = 0.016 / sin_p
            m_rib = _smoothstep(rib_w * 1.45, rib_w * 0.45, rib_dist) * _smoothstep(0.08 * math.pi, 0.14 * math.pi, phi) * _smoothstep(0.92 * math.pi, 0.86 * math.pi, phi)

            h_rib = np.zeros_like(lu)
            for h_phi in (0.28 * math.pi, 0.50 * math.pi, 0.72 * math.pi):
                h_rib = np.maximum(h_rib, _smoothstep(0.014, 0.004, np.abs(phi - h_phi)))

            bamboo_frame = np.maximum(m_rib, h_rib)
            frame_strength = bamboo_frame * (1.0 - 0.45 * cutout_mask)
            bamboo_col = np.array([0.62, 0.30, 0.09], dtype=np.float32) * (0.86 + 0.24 * p_fine[..., None])
            paper_col = paper_col * (1.0 - 0.84 * frame_strength[..., None]) + bamboo_col * (0.84 * frame_strength[..., None])

            alb[y0:y1, x0:x1] = np.clip(paper_col, 0.0, 1.0)

            ao = np.clip(0.86 + 0.14 * washi_fiber - 0.14 * bamboo_frame, 0.70, 1.0)
            ao = np.where(cutout_mask > 0.3, 1.0, ao)
            rough = np.clip(0.76 - 0.10 * washi_fiber - 0.24 * bamboo_frame - 0.35 * cutout_mask, 0.28, 0.84)
            orm[y0:y1, x0:x1, 0] = ao
            orm[y0:y1, x0:x1, 1] = rough
            orm[y0:y1, x0:x1, 2] = 0.0

            h_g = 0.45 + 0.22 * washi_fiber + 0.40 * bamboo_frame - 0.24 * cutout_mask
            nrm[y0:y1, x0:x1] = _height_to_normal(h_g, strength=2.6)

            paper_trans = (0.09 + 0.32 * (v_grad ** 1.12) + 0.44 * belly_halo + 0.72 * flame_core) * (1.0 - 0.78 * bamboo_frame)
            cutout_emi = cutout_mask * (1.00 - 0.38 * bamboo_frame)
            emi_fac = np.clip(np.maximum(paper_trans, cutout_emi), 0.0, 1.0)
            emi_col = np.clip(paper_col * emi_fac[..., None], 0.0, 1.0)
            emi_col = np.clip(
                emi_col * (1.0 - cutout_mask[..., None])
                + np.array([1.00, 0.94, 0.46], dtype=np.float32) * (cutout_emi[..., None]),
                0.0, 1.0,
            )
            emi[y0:y1, x0:x1] = emi_col

        elif rect.role in ("bamboo", "bamboo_cap"):
            grain = _smooth_noise_2d(lu, lv, seed=300 + idx * 17, freq_u=14.0, freq_v=4.0)
            lashing = _smoothstep(0.18, 0.05, np.abs(((lu * 12.0 + 0.5) % 1.0) - 0.5)) if rect.role == "bamboo" else np.zeros_like(lu)
            b_lo = np.array([0.64, 0.40, 0.16], dtype=np.float32)
            b_hi = np.array([0.88, 0.65, 0.32], dtype=np.float32)
            col = b_lo * (1.0 - grain[..., None]) + b_hi * grain[..., None]
            lash_col = np.array([0.46, 0.24, 0.08], dtype=np.float32)
            col = col * (1.0 - 0.65 * lashing[..., None]) + lash_col * (0.65 * lashing[..., None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * grain - 0.15 * lashing, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.48 - 0.08 * grain + 0.14 * lashing, 0.36, 0.64)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.25 * grain + 0.35 * lashing, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "socket":
            alb[y0:y1, x0:x1] = np.array([0.16, 0.05, 0.02], dtype=np.float32)
            orm[y0:y1, x0:x1] = np.array([0.55, 0.85, 0.0], dtype=np.float32)
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "ribbon":
            swirl = _smooth_noise_2d(lu, lv, seed=410, freq_u=6.0, freq_v=3.0)
            gold_pat = _smoothstep(0.50, 0.72, swirl)
            c_red = np.array([0.84, 0.15, 0.07], dtype=np.float32)
            c_gold = np.array([0.98, 0.68, 0.18], dtype=np.float32)
            col = c_red * (1.0 - 0.80 * gold_pat[..., None]) + c_gold * (0.80 * gold_pat[..., None])
            edge = np.maximum(_smoothstep(0.14, 0.04, lv), _smoothstep(0.86, 0.96, lv))
            col = col * (1.0 - 0.50 * edge[..., None]) + np.array([0.97, 0.76, 0.24], dtype=np.float32) * (0.50 * edge[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.46
            orm[y0:y1, x0:x1, 2] = 0.12 * gold_pat
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.20 * swirl, strength=1.2)
            emi[y0:y1, x0:x1] = col * 0.05

        elif rect.role == "petal":
            # Festive crimson-red scalloped lotus trim petal with CRISP GOLDEN-YELLOW LOWER BORDER!
            tex = _smooth_noise_2d(lu, lv, seed=500 + idx * 11, freq_u=8.0, freq_v=8.0)
            gold_border = np.exp(-(((lv - 0.30) / 0.11) ** 2))
            c_crim = np.array([0.78, 0.11, 0.07], dtype=np.float32) * (0.90 + 0.18 * tex[..., None])
            c_gold = np.array([0.98, 0.78, 0.24], dtype=np.float32)
            col = c_crim * (1.0 - 0.90 * gold_border[..., None]) + c_gold * (0.90 * gold_border[..., None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.58 - 0.24 * gold_border
            orm[y0:y1, x0:x1, 2] = 0.35 * gold_border
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.25 * tex + 0.24 * gold_border, strength=1.8)
            emi[y0:y1, x0:x1] = col * 0.06

        elif rect.role == "origami_leg":
            # Folded kraft/cream washi origami paper upper leg + crisp festive crimson-dipped pointed tip!
            paper = _smooth_noise_2d(lu, lv, seed=600 + idx * 19, freq_u=12.0, freq_v=12.0)
            crease = np.abs(np.sin(lu * math.pi * 4.0))
            # Sharp folded dip seam at lv = 0.27 (lower pointed tip = deep crimson-red shoe!)
            red_tip = _smoothstep(0.30, 0.24, lv)
            kraft_hi = np.array([0.92, 0.78, 0.54], dtype=np.float32)
            kraft_lo = np.array([0.76, 0.58, 0.34], dtype=np.float32)
            kraft = kraft_lo * (1.0 - (0.55 * paper + 0.45 * crease)[..., None]) + kraft_hi * (0.55 * paper + 0.45 * crease)[..., None]
            crim = np.array([0.78, 0.11, 0.07], dtype=np.float32) * (0.86 + 0.22 * paper[..., None])
            col = kraft * (1.0 - red_tip[..., None]) + crim * red_tip[..., None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * crease, 0.78, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.76
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.24 * paper, strength=1.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "cord":
            # Braided crimson-red silk cord with subtle warm golden spiral thread!
            twist = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 12.0 + lv * 2.0))
            gold_stripe = _smoothstep(0.82, 0.94, np.sin(2.0 * math.pi * (lu * 6.0 + lv * 1.0)))
            c_lo = np.array([0.58, 0.06, 0.05], dtype=np.float32)
            c_hi = np.array([0.88, 0.14, 0.10], dtype=np.float32)
            col = c_lo * (1.0 - twist[..., None]) + c_hi * twist[..., None]
            col = col * (1.0 - 0.72 * gold_stripe[..., None]) + np.array([0.94, 0.70, 0.22], dtype=np.float32) * (0.72 * gold_stripe[..., None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * twist, 0.72, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.62 - 0.22 * gold_stripe
            orm[y0:y1, x0:x1, 2] = 0.45 * gold_stripe
            nrm[y0:y1, x0:x1] = _height_to_normal(twist, strength=3.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "gold_bead":
            # Gleaming warm metallic antique-gold accent beads!
            micro = _smooth_noise_2d(lu, lv, seed=700 + idx * 13, freq_u=10.0, freq_v=10.0)
            g_col = np.array([0.96, 0.74, 0.24], dtype=np.float32) * (0.92 + 0.12 * micro[..., None])
            alb[y0:y1, x0:x1] = np.clip(g_col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.22 + 0.06 * micro, 0.18, 0.30)
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * micro, strength=0.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "knot":
            # Traditional crimson-red woven Chinese Pan-Chang good-luck knot!
            b1 = np.sin(2.0 * math.pi * (lu * 8.0 + lv * 4.0))
            b2 = np.sin(2.0 * math.pi * (lu * 8.0 - lv * 4.0))
            weave = np.clip(0.5 + 0.30 * b1 + 0.20 * b2, 0.0, 1.0)
            k_lo = np.array([0.52, 0.05, 0.04], dtype=np.float32)
            k_hi = np.array([0.88, 0.12, 0.09], dtype=np.float32)
            col = k_lo * (1.0 - weave[..., None]) + k_hi * weave[..., None]

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * weave, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.64
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(weave, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "tassel":
            # Lush crimson-red fine silk tassel strands running vertically along lu (length)!
            # Note: in add_loft, ua runs along tassel length (top->bottom), va runs around circumference!
            strand1 = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 36.0)
            strand2 = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 72.0 + 1.2)
            silk_n = _smooth_noise_2d(lu, lv, seed=850 + idx, freq_u=4.0, freq_v=24.0)
            strands = np.clip(0.55 * strand1 + 0.25 * strand2 + 0.20 * silk_n, 0.0, 1.0)

            t_lo = np.array([0.46, 0.04, 0.04], dtype=np.float32)
            t_hi = np.array([0.90, 0.12, 0.09], dtype=np.float32)
            # Slight glossy crimson silk sheen near the top gather, deeper rich red at tips
            col = t_lo * (1.0 - strands[..., None]) + t_hi * strands[..., None]
            sheen = np.exp(-(((lu - 0.35) / 0.26) ** 2)) * 0.14
            col = np.clip(col + np.array([0.16, 0.04, 0.03], dtype=np.float32) * sheen[..., None], 0.0, 1.0)

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * strands, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 - 0.10 * strands, 0.32, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = _height_to_normal(strands, strength=3.6)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_Lanterngrin)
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
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.95

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Mandatory 2x5 Color + Rec.709 Grayscale)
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
    scene.cycles.adaptive_threshold = 0.025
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

    world = bpy.data.worlds.new("Lanterngrin_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.56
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


def setup_studio_lights(target=(0.0, 0.0, 0.49)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.05), t, 145.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  92.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 115.0, 1.7, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  85.0, 1.6, (0.95, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="lanterngrin_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.49))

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

    # Matched 3/4 matching lanterngrin.jpg (camera slightly right-front +X, -Y, elevated!)
    im_3q = render_view("matched_3q", (0.98, -1.62, 0.86), (0.0, 0.0, 0.47), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.96, 0.50), (0.0, 0.0, 0.49), lens=50.0)
    # Side / Back 3/4 Profile (showing back clouds, ribbon curl, tassel knots & origami legs!)
    im_side_back = render_view("side_back", (-1.38, 1.28, 0.68), (0.0, 0.0, 0.48), lens=48.0)

    # BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # LEFT: Original lanterngrin extracted read-only from collectibles.glb (4,896t)
    # RIGHT: New lanterngrin.glb
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = bpy.data.objects.get("lanterngrin")
    for o in list(bpy.data.objects):
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "lanterngrin node not found in collectibles.glb!"

    orig_obj.name = "lanterngrin_orig"
    orig_me = orig_obj.data
    orig_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in orig_me.vertices], dtype=np.float64)
    omin, omax = orig_vs.min(axis=0), orig_vs.max(axis=0)
    oext = float((omax - omin).max())
    ocx, ocy, ozmin = 0.5 * (omin[0] + omax[0]), 0.5 * (omin[1] + omax[1]), float(omin[2])
    for v in orig_me.vertices:
        v.co.x = (v.co.x - ocx) / oext
        v.co.y = (v.co.y - ocy) / oext
        v.co.z = (v.co.z - ozmin) / oext
    orig_me.update()
    orig_obj.location = (0.0, 0.0, 0.0)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.96
    X_SEP = 0.56
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (lanterngrin.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("Matched 3/4 (Lanterngrin)", im_3q, to_rec709_luma(im_3q)),
        ("Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("Side / Back Profile", im_side_back, to_rec709_luma(im_side_back)),
        ("BOPIS Cart 2.0m (Z=0.95m, 75° vFOV)", im_cart_col, im_cart_gray),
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
        f"Lanterngrin (lanterngrin, Gallery #111, Afterlight) — Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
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


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly lanterngrin (Lanterngrin) mesh...")
    obj, atlas, shells_info = build_lanterngrin_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 .glb...")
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

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}")
    for ln in cs_proc.stdout.splitlines():
        if ln.strip():
            print("       ", ln)

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    print("[5/6] Writing metrics.json...")
    tri_count = preflight_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Lanterngrin",
        "gallery_source": 111,
        "category": "existing",
        "department": "Afterlight",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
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
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round((1.0 - tri_count / float(ORIGINAL_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
