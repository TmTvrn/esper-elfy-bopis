#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Lather Brill (bubble_wisp, Gallery Source #52, Bubbles)
"A turquoise bubble-wisp blowing an iridescent soap-bubble stream from a woven rattan wand"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for bubble_wisp:
  - Target budget: ~2,200-3,600 tris (~52-58% reduction vs 7,134 raw tris in station.glb!)
  - 1 OPAQUE PBR material (M_BubbleWisp), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with generous 6px UV gutter dilation / zero material seam bleed
  - Exact engine root node name: "bubble_wisp"
  - Extras: {"model": "bubble_wisp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching bubble_wisp.jpg & station.glb footprint (~0.80 x 0.49 x 1.00):
      1. S-curved glossy aqua-turquoise wisp body rising from a wide 10-lobed iridescent
         scalloped jellyfish pedestal skirt grounded flush on Z=0
      2. Crisp white satin waist sash with side bow knot and 2 fluttering ribbon tails (+X),
         plus spiky star-pleated white jester neck ruff & pleated wrist cuffs
      3. Bulbous turquoise head crowned with a raised blowhole spout nozzle and circled across
         the front by 5 glossy magenta-pink jewel eyes with dark pinpoint pupils
      4. Viewer's-left (-X) arm holding a warm golden woven rattan oval bubble wand with a
         stretched iridescent soap film emerging from the hoop
      5. Viewer's-right (+X) arm with a 3-fingered webbed cyan frog-hand cradling a giant
         iridescent glossy soap bubble, linked cleanly via kissing soap bubbles in a continuous
         rainbow arc (100% OPAQUE PBR, ZERO floating bubbles, contact_components == 1!)
  - Passes tools/check-sculpt.mjs (exit 0) and all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/bubble_wisp"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/bubble_wisp.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "bubble_wisp"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_BubbleWisp"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 7134
ORIG_DIMS = [0.7992, 0.4893, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Generous >= 14px Gutters)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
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
                   smooth: bool = True, flat_bottom_z: float | None = None,
                   deform_fn=None):
        """
        UV sphere: u=0.0 (+Y back), u=0.25 (-X viewer-left), u=0.50 (-Y front), u=0.75 (+X viewer-right).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector, u_norm: float, v_norm: float) -> Vector:
            lp = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                lp = deform_fn(lp, p, u_norm, v_norm)
            q = c + (R @ lp)
            if flat_bottom_z is not None and q.z < flat_bottom_z:
                q.z = flat_bottom_z
            return q

        verts = [
            xform(Vector((0.0, 0.0, 1.0)), 0.5, 1.0),
            xform(Vector((0.0, 0.0, -1.0)), 0.5, 0.0),
        ]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            v_norm = 1.0 - r / rings
            row = []
            for s in range(segs):
                u_norm = s / segs
                theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp)), u_norm, v_norm))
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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0), smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts, grid = [], []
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
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0),
                 smooth: bool = True, pointed_end: bool = False, flat_end: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts
        sa, sb = scale_ab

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
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.88 else Vector((1.0, 0.0, 0.0))
        n0 = (up_ref - t0 * up_ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        normals, binormals = [n0], [b0]
        for i in range(1, n_pts):
            t_prev, t_cur = tangents[i - 1], tangents[i]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (rot @ normals[-1]).normalized()
            else:
                ni = normals[-1].copy()
            ni = (ni - t_cur * ni.dot(t_cur)).normalized()
            bi = t_cur.cross(ni).normalized()
            normals.append(ni)
            binormals.append(bi)

        start_cap = pts[0] - tangents[0] * (rads[0] * 0.45)
        if pointed_end:
            end_cap = pts[-1] + tangents[-1] * max(rads[-1] * 1.8, 0.015)
        elif flat_end:
            end_cap = pts[-1] + tangents[-1] * (rads[-1] * 0.10)
        else:
            end_cap = pts[-1] + tangents[-1] * (rads[-1] * 0.45)

        verts = [start_cap, end_cap]
        ring_ids = []
        for i in range(n_pts):
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                off = (normals[i] * (math.cos(th) * sa) + binormals[i] * (math.sin(th) * sb)) * rads[i]
                row.append(len(verts))
                verts.append(pts[i] + off)
            ring_ids.append(row)

        tris, uvs = [], []
        v_s0, v_r0 = 0.0, 0.08
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, v_s0), (u1, v_r0), (u0, v_r0)))
        for i in range(n_pts - 1):
            va = 0.08 + 0.84 * (i / max(1, n_pts - 1))
            vb = 0.08 + 0.84 * ((i + 1) / max(1, n_pts - 1))
            ra, rb = ring_ids[i], ring_ids[i + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], ra[sn], rb[sn]))
                uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s]))
                uvs.append(((u0, va), (u1, vb), (u0, vb)))
        v_rl, v_e = 0.92, 1.0
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], last[sn], 1))
            uvs.append(((u0, v_rl), (u1, v_rl), (um, v_e)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_star_ruff(self, name: str, role: str, center, axis_dir, r_inner: float,
                      r_outer: float, r_valley: float, n_points: int, thickness: float,
                      flare_z: float, rect: AtlasRect, smooth: bool = False):
        """
        Watertight crossing-free star-pleated jester collar / wrist cuff!
        Separates top & bottom outer pleated rims (ring_out_t / ring_out_b) so top and bottom
        surfaces NEVER cross regardless of flare_z or pleat amplitude.
        """
        c = Vector(center)
        t = Vector(axis_dir).normalized()
        up_ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.88 else Vector((1.0, 0.0, 0.0))
        u_ax = t.cross(up_ref).normalized()
        v_ax = t.cross(u_ax).normalized()

        segs = n_points * 2
        ht = thickness * 0.5
        edge_ht = max(thickness * 0.24, 0.003)
        top_c = c + t * (ht * 0.9)
        bot_c = c - t * (ht * 0.9)
        verts = [top_c, bot_c]

        ring_in_t, ring_out_t, ring_out_b, ring_in_b = [], [], [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            rad_dir = math.cos(th) * u_ax + math.sin(th) * v_ax
            is_tip = (s % 2 == 0)
            ro = r_outer if is_tip else r_valley
            pleat_z = (flare_z + 0.009) if is_tip else (flare_z - 0.006)
            ring_in_t.append(len(verts))
            verts.append(c + rad_dir * r_inner + t * ht)
            ring_out_t.append(len(verts))
            verts.append(c + rad_dir * ro + t * (pleat_z + edge_ht))
            ring_out_b.append(len(verts))
            verts.append(c + rad_dir * ro + t * (pleat_z - edge_ht))
            ring_in_b.append(len(verts))
            verts.append(c + rad_dir * r_inner - t * ht)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            # Top cap
            tris.append((0, ring_in_t[s], ring_in_t[sn]))
            uvs.append(((um, 0.98), (u0, 0.86), (u1, 0.86)))
            # Top pleated slope
            tris.append((ring_in_t[s], ring_out_t[s], ring_out_t[sn]))
            uvs.append(((u0, 0.86), (u0, 0.56), (u1, 0.56)))
            tris.append((ring_in_t[s], ring_out_t[sn], ring_in_t[sn]))
            uvs.append(((u0, 0.86), (u1, 0.56), (u1, 0.86)))
            # Outer thin beveled rim
            tris.append((ring_out_t[s], ring_out_b[s], ring_out_b[sn]))
            uvs.append(((u0, 0.56), (u0, 0.44), (u1, 0.44)))
            tris.append((ring_out_t[s], ring_out_b[sn], ring_out_t[sn]))
            uvs.append(((u0, 0.56), (u1, 0.44), (u1, 0.56)))
            # Bottom pleated slope
            tris.append((ring_out_b[s], ring_in_b[s], ring_in_b[sn]))
            uvs.append(((u0, 0.44), (u0, 0.14), (u1, 0.14)))
            tris.append((ring_out_b[s], ring_in_b[sn], ring_out_b[sn]))
            uvs.append(((u0, 0.44), (u1, 0.14), (u1, 0.44)))
            # Bottom cap
            tris.append((ring_in_b[s], 1, ring_in_b[sn]))
            uvs.append(((u0, 0.14), (um, 0.02), (u1, 0.14)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_pedestal_skirt(self, name: str, role: str, center_xy, z_top: float,
                           r_top: float, r_base: float, n_lobes: int, segs: int,
                           rect: AtlasRect, smooth: bool = True):
        """
        Graceful 10-lobed undulating jellyfish/sea-slug pedestal base grounded dead-flush on Z=0.0!
        """
        cx, cy = center_xy
        # Profile from top (neck of tail) down to flared ruffled base edge & flat bottom on Z=0!
        # (z_frac, r_frac, wave_amp)
        profile = [
            (1.00, 0.24, 0.00),
            (0.75, 0.34, 0.03),
            (0.50, 0.58, 0.07),
            (0.26, 0.86, 0.11),
            (0.09, 1.00, 0.13),
            (0.00, 0.94, 0.11),
        ]
        top_cap = Vector((cx, cy, z_top + 0.02))
        bot_cap = Vector((cx, cy, 0.0))
        verts = [top_cap, bot_cap]
        ring_ids = []
        for zf, rf, wa in profile:
            row = []
            z = z_top * zf
            for s in range(segs):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                lobe = math.cos(n_lobes * th)
                # Slight artistic flare toward -X (matching bubble_wisp.jpg!)
                asym = 1.0 - 0.10 * math.cos(th)
                rr = (r_top + (r_base - r_top) * rf) * (1.0 + wa * lobe) * asym
                # Gentle vertical ripple on the skirt edge (kept >= 0.004 above Z=0 except bottom ring!)
                z_cur = z
                if 0.04 < zf < 0.35:
                    z_cur = max(0.006, z + 0.012 * lobe * (1.0 - zf))
                row.append(len(verts))
                verts.append(Vector((cx + rr * math.cos(th), cy + rr * math.sin(th), z_cur)))
            ring_ids.append(row)

        tris, uvs = [], []
        smooth_flags = []
        n_r = len(profile)
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, 0.92), (u1, 0.92)))
            smooth_flags.append(smooth)
        for r in range(n_r - 1):
            va = 0.92 - 0.78 * (r / (n_r - 1))
            vb = 0.92 - 0.78 * ((r + 1) / (n_r - 1))
            ra, rb = ring_ids[r], ring_ids[r + 1]
            # Keep bottom-most bevel crisp so flat sole has zero opposing normals!
            sm_ring = smooth if r < n_r - 2 else False
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                smooth_flags.append(sm_ring)
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
                smooth_flags.append(sm_ring)
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last[s], 1, last[sn]))
            uvs.append(((u0, 0.14), (um, 0.0), (u1, 0.14)))
            smooth_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth_flags)

    def add_web_wedge(self, name: str, role: str, p_base, p_tip_a, p_tip_b, thickness: float,
                      rect: AtlasRect, smooth: bool = False):
        """Thin watertight triangular frog-hand webbing fin spanning between two fingers."""
        pb, pa, pc = Vector(p_base), Vector(p_tip_a), Vector(p_tip_b)
        n = (pa - pb).cross(pc - pb)
        n = n.normalized() if n.length > 1e-7 else Vector((0.0, -1.0, 0.0))
        ht = thickness * 0.5
        # Front 3 verts (0,1,2) & Back 3 verts (3,4,5)
        verts = [
            pb + n * ht, pa + n * ht, pc + n * ht,
            pb - n * ht, pa - n * ht, pc - n * ht,
        ]
        tris = [
            (0, 1, 2),  # front
            (3, 5, 4),  # back
            (0, 3, 4), (0, 4, 1),  # edge a
            (1, 4, 5), (1, 5, 2),  # outer web edge
            (2, 5, 3), (2, 3, 0),  # edge b
        ]
        uvs = [
            ((0.08, 0.08), (0.44, 0.90), (0.08, 0.90)),
            ((0.56, 0.08), (0.56, 0.90), (0.92, 0.90)),
            ((0.02, 0.08), (0.05, 0.08), (0.05, 0.90)), ((0.02, 0.08), (0.05, 0.90), (0.02, 0.90)),
            ((0.46, 0.08), (0.50, 0.08), (0.50, 0.90)), ((0.46, 0.08), (0.50, 0.90), (0.46, 0.90)),
            ((0.94, 0.08), (0.98, 0.08), (0.98, 0.90)), ((0.94, 0.08), (0.98, 0.90), (0.94, 0.90)),
        ]
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Lather Brill (bubble_wisp) Mesh — 100% Connected OPAQUE PBR!
# ---------------------------------------------------------------------------
def build_bubble_wisp_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(rect: AtlasRect) -> AtlasRect:
        atlas.append(rect)
        return rect

    # --- Strict Non-Overlapping UV Atlas Allocation (>= 14px Gutters, 6px Bleed Safe!) ---
    # Row 1 (v in [0.64, 1.00]): Hero Bubble, Pedestal Skirt, Wisp Body, Head Bulb
    r_hero_bub = reg(AtlasRect("hero_bubble",    "soap_bubble", 0.008, 0.648, 0.280, 0.992, {"index": 0}))
    r_skirt    = reg(AtlasRect("pedestal_skirt", "wisp_skirt",  0.296, 0.648, 0.560, 0.992))
    r_body     = reg(AtlasRect("wisp_body",      "wisp_skin",   0.576, 0.648, 0.780, 0.992))
    r_head     = reg(AtlasRect("head_bulb",      "wisp_skin",   0.796, 0.648, 0.992, 0.992))

    # Row 2 (v in [0.36, 0.632]): 4 Kissing Soap Bubbles (4x1), Neck Ruff + 2 Wrist Cuffs (3x1), Wand Hoop + Handle (2x1)
    arc_bub_rects = [reg(r) for r in build_grid_rects("bub", "soap_bubble", 4, 4, 1, 0.004, 0.364, 0.516, 0.628, pad=0.008)]
    ruff_rects    = [reg(r) for r in build_grid_rects("ruff", "white_ruff", 3, 3, 1, 0.524, 0.364, 0.824, 0.628, pad=0.008)]
    wand_rects    = [reg(r) for r in build_grid_rects("wand", "rattan_wand", 2, 2, 1, 0.832, 0.364, 0.996, 0.628, pad=0.008)]

    # Row 3 (v in [0.16, 0.352]): 5 Magenta Jewel Eyes (5x1), Sash + Bow(3) + Ribbons(2) = 6 (6x1)
    eye_rects  = [reg(r) for r in build_grid_rects("eye",  "magenta_eye", 5, 5, 1, 0.004, 0.164, 0.444, 0.348, pad=0.008)]
    sash_rects = [reg(r) for r in build_grid_rects("sash", "white_sash",  6, 6, 1, 0.452, 0.164, 0.996, 0.348, pad=0.008)]

    # Row 4 (v in [0.004, 0.152]): Spout + Arms(3) + Hands(2) + 3 Fingers + 3 Tips + 2 Webs = 14 (14x1 -> 7x2)
    limb_rects = [reg(r) for r in build_grid_rects("limb", "wisp_skin", 14, 7, 2, 0.004, 0.004, 0.996, 0.152, pad=0.006)]
    limb_rects[0].role = "wisp_spout"
    limb_rects[12].role = "wisp_web"
    limb_rects[13].role = "wisp_web"

    # =========================================================================
    # 1. SCALLOPED IRIDESCENT PEDESTAL SKIRT (Z=0.0) & S-CURVED GLOSSY WISP BODY
    # =========================================================================
    mb.add_pedestal_skirt(
        "pedestal_skirt", "wisp_skirt",
        center_xy=(-0.032, 0.005), z_top=0.225, r_top=0.058, r_base=0.205,
        n_lobes=10, segs=20, rect=r_skirt, smooth=True,
    )

    body_pts = [
        (-0.030,  0.005, 0.165),
        (+0.010, -0.005, 0.265),
        (+0.005, -0.018, 0.360),
        (-0.068, -0.032, 0.465),
        (-0.072, -0.028, 0.555),
        (-0.025, -0.015, 0.640),
        (-0.012, -0.010, 0.695),
    ]
    body_rads = [0.056, 0.058, 0.072, 0.088, 0.076, 0.052, 0.046]
    mb.add_tube("wisp_body", "wisp_skin", body_pts, body_rads, segs=14, rect=r_body, smooth=True)

    # =========================================================================
    # 2. WHITE SATIN WAIST SASH, BOW KNOT & 2 FLOWING RIBBON TAILS (+X)
    # =========================================================================
    mb.add_torus(
        "waist_sash", "white_sash",
        center=(-0.032, -0.018, 0.375), major_r=0.076, minor_r=0.018,
        segs_u=14, segs_v=5, rect=sash_rects[0],
        rot_euler=(0.14, 0.22, 0.0), scale_xyz=(1.08, 0.96, 1.18), smooth=True,
    )
    mb.add_sphere("bow_knot", "white_sash", (+0.048, -0.032, 0.390), 0.025, 8, 5, sash_rects[1], smooth=True)
    mb.add_sphere("bow_loop_top", "white_sash", (+0.076, -0.030, 0.402), 0.028, 8, 5, sash_rects[2],
                  scale_xyz=(1.35, 0.72, 0.78), rot_euler=(0.0, -0.25, 0.15), smooth=True)
    mb.add_sphere("bow_loop_bot", "white_sash", (+0.066, -0.028, 0.365), 0.026, 8, 5, sash_rects[3],
                  scale_xyz=(1.22, 0.72, 0.78), rot_euler=(0.0, 0.32, -0.15), smooth=True)

    # 2 Fluttering Satin Ribbon Tails sweeping gracefully out +X!
    rib_top_pts = [
        (+0.055, -0.028, 0.388),
        (+0.135, -0.020, 0.408),
        (+0.215, -0.010, 0.388),
        (+0.278,  0.000, 0.342),
    ]
    mb.add_tube("ribbon_top", "white_sash", rib_top_pts, [0.016, 0.020, 0.021, 0.010],
                segs=6, rect=sash_rects[4], scale_ab=(1.35, 0.48), smooth=False, pointed_end=True)

    rib_bot_pts = [
        (+0.052, -0.025, 0.376),
        (+0.115, -0.012, 0.332),
        (+0.165,  0.000, 0.268),
        (+0.205,  0.012, 0.205),
    ]
    mb.add_tube("ribbon_bot", "white_sash", rib_bot_pts, [0.016, 0.019, 0.020, 0.010],
                segs=6, rect=sash_rects[5], scale_ab=(1.35, 0.48), smooth=False, pointed_end=True)

    # =========================================================================
    # 3. SPIKY STAR-PLEATED WHITE JESTER NECK RUFF COLLAR
    # =========================================================================
    mb.add_star_ruff(
        "neck_ruff", "white_ruff",
        center=(-0.018, -0.012, 0.642), axis_dir=(0.06, -0.10, 1.0),
        r_inner=0.040, r_outer=0.162, r_valley=0.078, n_points=9,
        thickness=0.022, flare_z=-0.028, rect=ruff_rects[0], smooth=False,
    )

    # =========================================================================
    # 4. BULBOUS TURQUOISE HEAD + TOP BLOWHOLE SPOUT + 5 MAGENTA JEWEL EYES
    # =========================================================================
    HEAD_C = Vector((-0.012, -0.012, 0.745))

    def deform_head_bulb(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        # Cute onion/bulb profile: widest around equator (v ~ 0.56), tapering into neck below!
        w = 0.72 + 0.38 * math.sin(max(0.0, min(1.0, v_norm)) * math.pi)
        return Vector((lp.x * w, lp.y * w, lp.z))

    mb.add_sphere(
        "head_bulb", "wisp_skin",
        center=HEAD_C, radius=0.096, segs=16, rings=9,
        rect=r_head, scale_xyz=(1.08, 0.98, 0.96), rot_euler=(0.06, -0.06, 0.0),
        smooth=True, deform_fn=deform_head_bulb,
    )

    # Cute Raised Blowhole / Spout Nozzle on Crown of Head!
    spout_pts = [
        (-0.008, -0.008, 0.818),
        (-0.004, -0.008, 0.846),
        (-0.002, -0.008, 0.864),
    ]
    mb.add_tube("head_spout", "wisp_spout", spout_pts, [0.032, 0.024, 0.027],
                segs=10, rect=limb_rects[0], smooth=True, flat_end=True)

    # 5 BIG Glossy Bulbous Magenta-Pink Jewel Eyes solidly anchored across the front (-Y) of head_bulb!
    eye_angles_deg = [-64.0, -32.0, 0.0, +32.0, +64.0]
    for ei, ang_deg in enumerate(eye_angles_deg):
        rad = math.radians(ang_deg)
        # Keep radial offset snugly inside head equator (~0.095*1.08=0.102) so ALL 5 eyes are 100% connected
        # while protruding proudly forward with generous glossy magenta jewel domes!
        ex = HEAD_C.x + 0.092 * math.sin(rad)
        ey = HEAD_C.y - 0.088 * math.cos(rad)
        ez = HEAD_C.z + 0.010 + 0.008 * (1.0 - abs(ang_deg) / 64.0)
        er = 0.032 if abs(ang_deg) < 15 else (0.029 if abs(ang_deg) < 45 else 0.026)
        mb.add_sphere(
            f"eye_{ei}", "magenta_eye",
            center=(ex, ey, ez), radius=er, segs=8, rings=5,
            rect=eye_rects[ei], scale_xyz=(1.0, 0.86, 1.08),
            rot_euler=(0.0, 0.0, rad), smooth=True,
        )

    # =========================================================================
    # 5. VIEWER'S-LEFT ARM (-X) + WRIST RUFF + WOVEN RATTAN OVAL BUBBLE WAND
    # =========================================================================
    arm_l_up_pts = [
        (-0.078, -0.015, 0.600),
        (-0.148, -0.018, 0.562),
        (-0.212, -0.020, 0.555),
    ]
    mb.add_tube("arm_l_upper", "wisp_skin", arm_l_up_pts, [0.024, 0.018, 0.017],
                segs=7, rect=limb_rects[1], smooth=True)

    arm_l_fore_pts = [
        (-0.214, -0.020, 0.556),
        (-0.268, -0.024, 0.625),
        (-0.312, -0.026, 0.700),
    ]
    mb.add_tube("arm_l_fore", "wisp_skin", arm_l_fore_pts, [0.017, 0.016, 0.018],
                segs=7, rect=limb_rects[2], smooth=True)

    mb.add_star_ruff(
        "cuff_l", "white_ruff",
        center=(-0.292, -0.025, 0.668), axis_dir=(-0.55, -0.05, 0.85),
        r_inner=0.015, r_outer=0.062, r_valley=0.030, n_points=7,
        thickness=0.014, flare_z=-0.014, rect=ruff_rects[1], smooth=False,
    )

    mb.add_sphere("hand_l", "wisp_skin", (-0.328, -0.028, 0.725), 0.032, 8, 5, limb_rects[3],
                  scale_xyz=(1.05, 0.95, 1.15), smooth=True)

    wand_handle_pts = [
        (-0.352, -0.028, 0.652),
        (-0.330, -0.028, 0.728),
        (-0.308, -0.026, 0.808),
    ]
    mb.add_tube("wand_handle", "rattan_wand", wand_handle_pts, [0.013, 0.014, 0.015],
                segs=7, rect=wand_rects[0], smooth=True, flat_end=True)

    mb.add_torus(
        "wand_hoop", "rattan_wand",
        center=(-0.278, -0.024, 0.905), major_r=0.095, minor_r=0.013,
        segs_u=18, segs_v=6, rect=wand_rects[1],
        rot_euler=(math.pi * 0.5, 0.24, 0.22), scale_xyz=(0.82, 1.08, 1.0), smooth=True,
    )

    # =========================================================================
    # 6. VIEWER'S-RIGHT ARM (+X) + WRIST RUFF + WEBBED 3-FINGERED FROG HAND
    # =========================================================================
    arm_r_pts = [
        (+0.055, -0.012, 0.602),
        (+0.135, -0.016, 0.630),
        (+0.215, -0.020, 0.678),
        (+0.272, -0.024, 0.725),
    ]
    mb.add_tube("arm_r", "wisp_skin", arm_r_pts, [0.024, 0.018, 0.017, 0.019],
                segs=7, rect=limb_rects[4], smooth=True)

    mb.add_star_ruff(
        "cuff_r", "white_ruff",
        center=(+0.238, -0.022, 0.696), axis_dir=(0.76, -0.05, 0.65),
        r_inner=0.015, r_outer=0.062, r_valley=0.030, n_points=7,
        thickness=0.014, flare_z=-0.014, rect=ruff_rects[2], smooth=False,
    )

    PALM_R = Vector((+0.285, -0.028, 0.740))
    mb.add_sphere("hand_r_palm", "wisp_skin", PALM_R, 0.026, 8, 5, limb_rects[5],
                  scale_xyz=(1.15, 0.72, 1.05), smooth=True)

    f_tips = [
        Vector((+0.320, -0.048, 0.848)),
        Vector((+0.388, -0.044, 0.810)),
        Vector((+0.402, -0.036, 0.735)),
    ]
    for fi, ft in enumerate(f_tips):
        mid = PALM_R.lerp(ft, 0.52) + Vector((0.0, -0.008, 0.0))
        mb.add_tube(f"finger_r_{fi}", "wisp_skin", [PALM_R, mid, ft], [0.012, 0.0095, 0.009],
                    segs=6, rect=limb_rects[6 + fi], smooth=True)
        mb.add_sphere(f"tip_r_{fi}", "wisp_skin", ft, 0.0155, 7, 4, limb_rects[9 + fi], smooth=True)

    mb.add_web_wedge("web_r_0", "wisp_web", PALM_R,
                     PALM_R.lerp(f_tips[0], 0.78), PALM_R.lerp(f_tips[1], 0.78),
                     thickness=0.008, rect=limb_rects[12], smooth=False)
    mb.add_web_wedge("web_r_1", "wisp_web", PALM_R,
                     PALM_R.lerp(f_tips[1], 0.78), PALM_R.lerp(f_tips[2], 0.78),
                     thickness=0.008, rect=limb_rects[13], smooth=False)

    # =========================================================================
    # 7. CONTINUOUS IRIDESCENT SOAP-BUBBLE ARC (100% CONNECTED — ZERO FLOATING BUBBLES!)
    # =========================================================================
    mb.add_sphere(
        "wand_film_bubble", "soap_bubble",
        center=(-0.236, -0.020, 0.916), radius=0.072, segs=12, rings=7,
        rect=arc_bub_rects[0], scale_xyz=(1.26, 0.62, 0.96), rot_euler=(0.0, 0.14, 0.18),
        smooth=True,
    )
    mb.add_sphere(
        "arc_bubble_1", "soap_bubble",
        center=(-0.120, -0.014, 0.942), radius=0.044, segs=10, rings=6,
        rect=arc_bub_rects[1], smooth=True,
    )
    mb.add_sphere(
        "arc_bubble_2", "soap_bubble",
        center=(-0.034, -0.006, 0.962), radius=0.056, segs=12, rings=7,
        rect=arc_bub_rects[2], smooth=True,
    )
    mb.add_sphere(
        "arc_bubble_3", "soap_bubble",
        center=(+0.094, +0.014, 0.942), radius=0.088, segs=14, rings=8,
        rect=arc_bub_rects[3], smooth=True,
    )
    mb.add_sphere(
        "hero_bubble", "soap_bubble",
        center=(+0.292, +0.052, 0.832), radius=0.142, segs=16, rings=10,
        rect=r_hero_bub, smooth=True,
    )

    # =========================================================================
    # Normalize to EXACT engine contract: origin (0,0,0), Z_min=0.0, max_extent=1.0
    # =========================================================================
    pts = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    mn = pts.min(axis=0)
    mx = pts.max(axis=0)
    dims = mx - mn
    scale = 1.0 / float(dims.max())
    cx = 0.5 * (mn[0] + mx[0])
    cy = 0.5 * (mn[1] + mx[1])
    z0 = mn[2]
    pts[:, 0] = (pts[:, 0] - cx) * scale
    pts[:, 1] = (pts[:, 1] - cy) * scale
    pts[:, 2] = (pts[:, 2] - z0) * scale
    pts[pts[:, 2] < 1e-6, 2] = 0.0

    mesh = bpy.data.meshes.new(MODEL_ID + "_Mesh")
    mesh.from_pydata([tuple(p) for p in pts], [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        uvs = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uvs[li]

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
# Procedural 4 x 1024x1024 PBR Texture Painter (M_BubbleWisp · 6px Bleed!)
# ---------------------------------------------------------------------------
def _smoothstep(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(1e-8, (e1 - e0)), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _iridescent_rainbow(phase: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Smooth thin-film interference rainbow spectrum (cyan -> magenta -> gold -> aqua)."""
    r = 0.58 + 0.42 * np.cos(phase + 0.0)
    g = 0.58 + 0.42 * np.cos(phase - 2.15)
    b = 0.64 + 0.36 * np.cos(phase - 4.10)
    return np.clip(r, 0.0, 1.0), np.clip(g, 0.0, 1.0), np.clip(b, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    BLEED_PX = 6  # Clean 6px UV gutter dilation — ZERO seam bleed!
    albedo = np.full((S, S, 3), [0.32, 0.78, 0.84], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.32
    orm[:, :, 2] = 0.0
    height = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    yy_all, xx_all = np.mgrid[0:S, 0:S].astype(np.float32)
    nx_all = xx_all / S
    ny_all = yy_all / S
    grain_fine = (
        0.5 * np.sin(nx_all * 195.0 + np.cos(ny_all * 179.0) * 1.3)
        + 0.3 * np.cos(ny_all * 247.0 - np.sin(nx_all * 217.0) * 1.2)
        + 0.2 * np.sin((nx_all + ny_all) * 319.0)
    ) * 0.5 + 0.5
    grain_med = (
        0.55 * np.sin(nx_all * 42.0 + np.sin(ny_all * 37.0) * 1.7)
        + 0.45 * np.cos(ny_all * 47.0 + np.cos(nx_all * 33.0) * 1.5)
    ) * 0.5 + 0.5

    for rect in atlas:
        x0 = max(0, int(math.floor(rect.u0 * S)) - BLEED_PX)
        x1 = min(S, int(math.ceil(rect.u1 * S)) + BLEED_PX)
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)) - BLEED_PX)
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)) + BLEED_PX)
        if x1 <= x0 or y1 <= y0:
            continue

        px = np.arange(x0, x1, dtype=np.float32) + 0.5
        py = np.arange(y0, y1, dtype=np.float32) + 0.5
        u_grid = np.clip((px[None, :] / S - rect.u0) / max(1e-6, rect.u1 - rect.u0), 0.0, 1.0)
        v_grid = np.clip(((1.0 - py[:, None] / S) - rect.v0) / max(1e-6, rect.v1 - rect.v0), 0.0, 1.0)
        uu = np.broadcast_to(u_grid, (y1 - y0, x1 - x0))
        vv = np.broadcast_to(v_grid, (y1 - y0, x1 - x0))

        gf = grain_fine[y0:y1, x0:x1]
        gm = grain_med[y0:y1, x0:x1]

        role = rect.role
        col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        ao = np.full((y1 - y0, x1 - x0), 0.96, dtype=np.float32)
        rough = np.full((y1 - y0, x1 - x0), 0.24, dtype=np.float32)
        metal = np.zeros((y1 - y0, x1 - x0), dtype=np.float32)
        h_map = np.full((y1 - y0, x1 - x0), 0.5, dtype=np.float32)
        em = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        if role == "soap_bubble":
            # LUMINOUS IRIDESCENT OPAQUE SOAP BUBBLE (vivid thin-film rainbow swirl + specular window gleam!)
            idx = rect.meta.get("index", 0)
            swirl = (
                2.0 * math.pi * (1.85 * uu + 2.15 * vv)
                + 1.8 * np.sin(uu * 10.0 + idx * 1.4) * np.cos(vv * 8.0)
                + 1.1 * np.cos((uu - vv) * 12.0 + idx)
            )
            rr, gg, bb = _iridescent_rainbow(swirl)

            # Radiant thin-film interference across BOTH front & rim (no dark blue center washout!)
            d_front = np.sqrt(((uu - 0.50) * 2.4) ** 2 + ((vv - 0.50) * 2.1) ** 2)
            fresnel = 0.54 + 0.46 * _smoothstep(0.14, 0.78, d_front)

            base_r = 0.48 * (1.0 - fresnel) + rr * fresnel
            base_g = 0.62 * (1.0 - fresnel) + gg * fresnel
            base_b = 0.84 * (1.0 - fresnel) + bb * fresnel

            # Crisp glossy studio softbox catchlight arcs on upper-right & lower-left (bubble_wisp.jpg!)
            hl1 = np.exp(-(((uu - 0.55) / 0.085) ** 2 + ((vv - 0.69) / 0.068) ** 2))
            hl2 = np.exp(-(((uu - 0.43) / 0.060) ** 2 + ((vv - 0.34) / 0.055) ** 2)) * 0.65
            hl = np.clip(hl1 + hl2, 0.0, 1.0)

            col[:, :, 0] = np.clip(base_r * (1.0 - 0.72 * hl) + 1.0 * hl, 0.0, 1.0)
            col[:, :, 1] = np.clip(base_g * (1.0 - 0.72 * hl) + 1.0 * hl, 0.0, 1.0)
            col[:, :, 2] = np.clip(base_b * (1.0 - 0.72 * hl) + 1.0 * hl, 0.0, 1.0)

            # Luminous rainbow emissive shimmer across interference bands & rim!
            em_str = 0.32 + 0.38 * fresnel + 0.36 * hl
            em[:, :, 0] = np.clip((rr * 0.86 + 0.48 * hl) * em_str, 0.0, 1.0)
            em[:, :, 1] = np.clip((gg * 0.86 + 0.48 * hl) * em_str, 0.0, 1.0)
            em[:, :, 2] = np.clip((bb * 0.90 + 0.48 * hl) * em_str, 0.0, 1.0)

            rough[:, :] = 0.06 + 0.04 * (1.0 - fresnel)
            metal[:, :] = 0.34  # mirror-like thin-film sheen!
            h_map[:, :] = 0.50 + 0.03 * np.sin(swirl)

        elif role == "wisp_skirt":
            # Glossy translucent-look turquoise scalloped skirt with pearl-lavender & pink-aqua flutes!
            flute = 0.5 + 0.5 * np.cos(uu * 2.0 * math.pi * 10.0)
            edge_irid = 1.0 - _smoothstep(0.14, 0.65, vv)
            ir_r, ir_g, ir_b = _iridescent_rainbow(uu * 14.0 + vv * 6.0)
            # Base luminous turquoise
            tr = 0.22 + 0.20 * flute + 0.06 * gm
            tg = 0.72 + 0.16 * flute + 0.05 * gm
            tb = 0.80 + 0.14 * flute + 0.04 * gm
            mix_i = 0.46 * edge_irid * (0.45 + 0.55 * (1.0 - flute))
            col[:, :, 0] = np.clip(tr * (1.0 - mix_i) + ir_r * mix_i, 0.0, 1.0)
            col[:, :, 1] = np.clip(tg * (1.0 - mix_i) + ir_g * mix_i, 0.0, 1.0)
            col[:, :, 2] = np.clip(tb * (1.0 - mix_i) + ir_b * mix_i, 0.0, 1.0)
            em[:, :, 0] = 0.04 * mix_i
            em[:, :, 1] = 0.08 * mix_i + 0.04 * edge_irid
            em[:, :, 2] = 0.10 * mix_i + 0.06 * edge_irid
            ao[:, :] = 0.82 + 0.18 * flute
            rough[:, :] = 0.18 + 0.08 * (1.0 - flute)
            h_map[:, :] = 0.42 + 0.18 * flute + 0.04 * gf

        elif role in ("wisp_skin", "wisp_spout", "wisp_web"):
            # Glossy wet-gelatinous turquoise-aqua wisp skin!
            sheen = 0.88 + 0.14 * gm + 0.05 * (gf - 0.5)
            col[:, :, 0] = np.clip((0.20 + 0.10 * vv) * sheen, 0.0, 1.0)
            col[:, :, 1] = np.clip((0.72 + 0.12 * vv) * sheen, 0.0, 1.0)
            col[:, :, 2] = np.clip((0.78 + 0.12 * vv) * sheen, 0.0, 1.0)
            rough[:, :] = 0.18 + 0.06 * (1.0 - gm)
            h_map[:, :] = 0.50 + 0.05 * gm + 0.03 * gf
            if role == "wisp_spout":
                # Dark recessed inner blowhole on top cap (vv > 0.86)!
                hole = _smoothstep(0.86, 0.94, vv)
                col *= (1.0 - 0.72 * hole[:, :, None])
                ao *= (1.0 - 0.65 * hole)
            elif role == "wisp_web":
                # Lighter opalescent pearl-aqua webbing between frog fingers!
                col[:, :, 0] = np.clip(col[:, :, 0] + 0.24, 0.0, 1.0)
                col[:, :, 1] = np.clip(col[:, :, 1] + 0.14, 0.0, 1.0)
                col[:, :, 2] = np.clip(col[:, :, 2] + 0.14, 0.0, 1.0)
                em[:, :, 1] = 0.08
                em[:, :, 2] = 0.12
                rough[:, :] = 0.14

        elif role == "magenta_eye":
            # Glossy bright magenta-pink jewel eye with crisp dark pinpoint pupil & white sparkle!
            d_pup = np.sqrt(((uu - 0.50) * 2.1) ** 2 + ((vv - 0.50) * 1.8) ** 2)
            pupil = 1.0 - _smoothstep(0.085, 0.145, d_pup)
            spec = np.exp(-(((uu - 0.45) / 0.042) ** 2 + ((vv - 0.58) / 0.048) ** 2))
            ring_grad = 1.0 - _smoothstep(0.12, 0.55, d_pup)
            col[:, :, 0] = (0.86 + 0.14 * ring_grad) * (1.0 - 0.90 * pupil)
            col[:, :, 1] = (0.14 + 0.18 * ring_grad) * (1.0 - 0.94 * pupil)
            col[:, :, 2] = (0.48 + 0.14 * ring_grad) * (1.0 - 0.88 * pupil)
            col[:, :, 0] = np.clip(col[:, :, 0] + 0.95 * spec, 0.0, 1.0)
            col[:, :, 1] = np.clip(col[:, :, 1] + 0.95 * spec, 0.0, 1.0)
            col[:, :, 2] = np.clip(col[:, :, 2] + 0.95 * spec, 0.0, 1.0)
            em[:, :, 0] = 0.36 * (1.0 - 0.92 * pupil) + 0.35 * spec
            em[:, :, 1] = 0.05 * (1.0 - 0.95 * pupil) + 0.35 * spec
            em[:, :, 2] = 0.20 * (1.0 - 0.92 * pupil) + 0.35 * spec
            rough[:, :] = 0.08

        elif role in ("white_ruff", "white_sash"):
            # Crisp cool-pearl satin white jester collar, wrist cuffs & waist bow ribbon!
            pleat = 0.5 + 0.5 * np.cos(uu * 2.0 * math.pi * (9.0 if role == "white_ruff" else 4.0))
            weave = 0.5 + 0.5 * np.sin(uu * 140.0) * np.cos(vv * 140.0)
            shade = 0.84 + 0.16 * pleat + 0.03 * (weave - 0.5)
            col[:, :, 0] = np.clip(0.92 * shade, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.94 * shade, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.97 * shade, 0.0, 1.0)
            ao[:, :] = 0.84 + 0.16 * pleat
            rough[:, :] = 0.54 if role == "white_ruff" else 0.44
            h_map[:, :] = 0.44 + 0.14 * pleat + 0.04 * weave

        elif role == "rattan_wand":
            # Warm honey-golden woven bamboo/rattan bubble wand with twisted wicker bindings!
            twist = 0.5 + 0.5 * np.sin((uu * 28.0 + vv * 18.0) * math.pi)
            grain = 0.5 + 0.5 * np.sin(uu * 90.0 + gm * 2.0)
            shade = 0.72 + 0.28 * twist + 0.08 * (grain - 0.5)
            col[:, :, 0] = np.clip(0.86 * shade, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.70 * shade, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.42 * shade, 0.0, 1.0)
            ao[:, :] = 0.78 + 0.22 * twist
            rough[:, :] = 0.66 + 0.10 * (1.0 - twist)
            h_map[:, :] = 0.40 + 0.22 * twist + 0.06 * grain

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.06, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.0
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.0
    nx = -dh_dx
    ny = dh_dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        0.5 + 0.5 * nx * inv_len,
        0.5 + 0.5 * ny * inv_len,
        0.5 + 0.5 * nz * inv_len,
    ], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(albedo_path)
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0, 1) * 255).astype(np.uint8), "RGB").save(normal_path)
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["IOR"].default_value = 1.50
    bsdf.inputs["Emission Strength"].default_value = 1.15
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        return tex

    tex_alb = load_img(albedo_path, "sRGB")
    tex_orm = load_img(orm_path, "Non-Color")
    tex_nrm = load_img(normal_path, "Non-Color")
    tex_emi = load_img(emissive_path, "sRGB")

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_n = nt.nodes.new("ShaderNodeGroup")
    gltf_n.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_n.inputs["Occlusion"])

    nrm_n = nt.nodes.new("ShaderNodeNormalMap")
    nrm_n.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_n.inputs["Color"])
    nt.links.new(nrm_n.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Renderer (2x5 Color + Rec.709 Grayscale · Cycles CPU)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    y_srgb = np.where(y_lin <= 0.0031308, y_lin * 12.92, 1.055 * (np.maximum(y_lin, 0.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(y_srgb * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), "RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("BubbleWisp_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.46, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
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
    add_area_light("Key_FL",  (-1.85, -2.15, 2.20), t, 160.0, 1.5, (0.98, 0.99, 1.00))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t,  98.0, 1.9, (0.98, 0.95, 1.00))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 128.0, 1.6, (0.92, 0.98, 1.00))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  92.0, 1.5, (1.00, 0.94, 0.98))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.24), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="bubble_wisp_proof_"))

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

    # Matched 3/4 (slight front-left matching bubble_wisp.jpg!)
    im_3q = render_view("portrait_3q", (-0.32, -2.02, 0.56), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.08, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.28, 1.62, 0.64), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 0.727m station scale!)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_bubble_wisp"

    deps = bpy.context.evaluated_depsgraph_get()
    ev = orig_obj.evaluated_get(deps)
    emesh = ev.to_mesh()
    M = orig_obj.matrix_world
    opts = np.array([M @ v.co for v in emesh.vertices])
    ev.to_mesh_clear()
    omn, omx = opts.min(0), opts.max(0)
    oscl = 1.0 / float((omx - omn).max())
    ocx, ocy = 0.5 * (omn[0] + omx[0]), 0.5 * (omn[1] + omx[1])

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.52
    HERO_SCALE = 0.727  # exact Bubbles pickable max placement size (0.727 m)!
    X_SEP = 0.46
    orig_obj.scale = (orig_obj.scale.x * oscl * HERO_SCALE,
                      orig_obj.scale.y * oscl * HERO_SCALE,
                      orig_obj.scale.z * oscl * HERO_SCALE)
    orig_obj.location = (-X_SEP - ocx * oscl * HERO_SCALE,
                         -ocy * oscl * HERO_SCALE,
                         CART_DECK_Z - omn[2] * oscl * HERO_SCALE)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.19, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.80),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.16, 0.22), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.14),               (2.9, 0.05, 1.48), color_rgb=(0.15, 0.17, 0.23), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 28, 36), outline=(94, 224, 238))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 252, 255), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (bubble_wisp.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (16, 22, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(20, 32, 44))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(96, 226, 240), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Lather Brill (bubble_wisp · Gallery #52 · Bubbles) — {tri_count:,} tris (-{red_pct:.1f}% vs 7,134 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(246, 252, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: 0.727m pickable scale, 2.0m stop",
        fill=(182, 220, 232), font=f_sub,
    )

    row_meta = [
        ("COLOR", (38, 128, 152), 1),
        ("GRAYSCALE (Rec.709)", (54, 62, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 252, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(24, 38, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(240, 250, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(76, 134, 152), width=1)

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

    print("[1/5] Building clean low-poly Lather Brill (bubble_wisp) mesh...")
    obj, atlas, shells_info = build_bubble_wisp_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive · 6px bleed)...")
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
        "display_name": "Lather Brill",
        "gallery_source": 52,
        "department": "Bubbles",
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
        "uv_gutter_bleed_px": 6,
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
            "original_pack": "station.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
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
