#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Brand Harrow (rift_brute, Gallery Source #67, Heroes / Hero Hall)
"A single oversized crimson claw sets off a slate-blue body"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for rift_brute:
  - Target budget: ~2,400-3,800 tris (~65%+ reduction vs 10,000 raw tris in loop.glb!)
  - 1 OPAQUE PBR material (M_RiftBrute), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "rift_brute"
  - Extras: {"model": "rift_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching rift_brute.jpg & loop.glb footprint (~1.00 x 0.65 x 0.98):
      1. Hunched muscular dark slate-blue demon torso crowned with jagged dorsal back spikes
         and glowing crimson rift fissures creeping across the +X chest & shoulder
      2. Grimacing monstrous head tilted left (-X): two broken bone horns (viewer's-right horn
         wearing a dark strap ring + rectangular weathered steel dog-tag), asymmetric glowing
         crimson eyes (wide blazing red left eye w/ dark pupil, fierce narrowed red right slit),
         and wide snarling jaw packed with sculpted bone-white fangs
      3. Normal-sized muscular slate-blue viewer's-left arm (-X) bent upward with 3 tarnished
         bronze forearm cuff rings and slender clawed hand clutching his cheek
      4. HERO SHOWSTOPPER: Grotesquely oversized viewer's-right arm (+X) veined with glowing
         molten-crimson energy cracks terminating in an enormous faceted ruby-crimson crystal
         demon hand with 4 huge sweeping curved razor claws
      5. Tattered multi-panel warm ochre/tan loincloth skirt with sculpted jagged V-cut hems
      6. Wide crouched predatory slate-blue legs grounded flat on Z=0 with 3-clawed bone-tipped feet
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rift_brute"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rift_brute.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "rift_brute"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_RiftBrute"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 10000
ORIG_DIMS = [1.0, 0.654, 0.980]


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
        UV sphere where theta=pi/2 (+Y back) is u=0, theta=3*pi/2 (-Y front) is u=0.5,
        theta=pi (-X viewer-left) is u=0.25, theta=0/2pi (+X viewer-right) is u=0.75!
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

    def add_cuff_band(self, name: str, role: str, center, axis_dir, r_outer: float,
                      r_inner: float, height: float, segs: int, rect: AtlasRect,
                      smooth: bool = False):
        """Crisp wide metallic forearm armband (watertight hollow cylinder with beveled lip)."""
        c = Vector(center)
        t = Vector(axis_dir).normalized()
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_ax = t.cross(up_ref).normalized()
        v_ax = t.cross(u_ax).normalized()

        hh = height * 0.5
        # 4-point cross-section profile (watertight thick ring)
        prof = [
            (r_inner, -hh),
            (r_outer, -hh * 0.92),
            (r_outer, +hh * 0.92),
            (r_inner, +hh),
        ]
        n_p = len(prof)
        verts, grid = [], []
        for i in range(segs):
            th = 2.0 * math.pi * i / segs
            rad_dir = math.cos(th) * u_ax + math.sin(th) * v_ax
            row = []
            for rr, zz in prof:
                row.append(len(verts))
                verts.append(c + rad_dir * rr + t * zz)
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs):
            inext = (i + 1) % segs
            u0, u1 = i / segs, (i + 1) / segs
            for j in range(n_p):
                jnext = (j + 1) % n_p
                v0, v1 = j / n_p, (j + 1) / n_p
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0),
                 smooth: bool = True, pointed_end: bool = False, flat_end: bool = False,
                 ridge_amp: float = 0.0):
        """
        Parallel-transport tube with rounded dome caps, razor pointed tip, or flat chipped end.
        ridge_amp > 0 creates faceted crystalline blade ridge cross-section for giant claws!
        """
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
            end_cap = pts[-1] + tangents[-1] * max(rads[-1] * 2.2, 0.022)
        elif flat_end:
            end_cap = pts[-1] + tangents[-1] * (rads[-1] * 0.12)
        else:
            end_cap = pts[-1] + tangents[-1] * (rads[-1] * 0.45)

        verts = [start_cap, end_cap]
        ring_ids = []
        for i in range(n_pts):
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * s / segs
                rmod = 1.0 + ridge_amp * math.cos(2.0 * th) if ridge_amp > 0.0 else 1.0
                off = (normals[i] * (math.cos(th) * sa * rmod) + binormals[i] * (math.sin(th) * sb)) * rads[i]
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

    def add_spike(self, name: str, role: str, base_pt, tip_pt, r_x: float, r_y: float,
                  segs: int, rect: AtlasRect, smooth: bool = False):
        """Crisp faceted pyramid/fin spike (dorsal back spikes, fangs, broken tips)."""
        bp = Vector(base_pt)
        tp = Vector(tip_pt)
        axis = (tp - bp)
        length = axis.length
        t = axis.normalized()
        up_ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        u_ax = t.cross(up_ref).normalized()
        v_ax = t.cross(u_ax).normalized()

        base_cap = bp - t * (min(r_x, r_y) * 0.25)
        verts = [base_cap, tp]
        ring0, ring1 = [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs + math.pi / segs
            off = u_ax * (math.cos(th) * r_x) + v_ax * (math.sin(th) * r_y)
            ring0.append(len(verts))
            verts.append(bp + off)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs + math.pi / segs
            off = u_ax * (math.cos(th) * r_x * 0.52) + v_ax * (math.sin(th) * r_y * 0.52)
            ring1.append(len(verts))
            verts.append(bp + t * (length * 0.48) + off)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring0[sn], ring0[s]))
            uvs.append(((um, 0.0), (u1, 0.12), (u0, 0.12)))
            tris.append((ring0[s], ring0[sn], ring1[sn]))
            uvs.append(((u0, 0.12), (u1, 0.12), (u1, 0.58)))
            tris.append((ring0[s], ring1[sn], ring1[s]))
            uvs.append(((u0, 0.12), (u1, 0.58), (u0, 0.58)))
            tris.append((ring1[s], ring1[sn], 1))
            uvs.append(((u0, 0.58), (u1, 0.58), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_box(self, name: str, role: str, center, size_xyz, rot_euler, rect: AtlasRect,
                smooth: bool = False):
        """Watertight oriented 6-face rectangular box (dog-tag)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        raw = [
            (-hx, -hy, -hz), (+hx, -hy, -hz), (+hx, +hy, -hz), (-hx, +hy, -hz),
            (-hx, -hy, +hz), (+hx, -hy, +hz), (+hx, +hy, +hz), (-hx, +hy, +hz),
        ]
        verts = [c + (R @ Vector(p)) for p in raw]
        # 6 faces mapped to non-overlapping sub-tiles inside rect
        quads = [
            ((0, 1, 5, 4), (0.04, 0.04, 0.46, 0.96)),  # front -Y (main face!)
            ((2, 3, 7, 6), (0.50, 0.04, 0.88, 0.96)),  # back +Y
            ((1, 2, 6, 5), (0.89, 0.04, 0.94, 0.48)),  # right +X
            ((3, 0, 4, 7), (0.89, 0.52, 0.94, 0.96)),  # left -X
            ((4, 5, 6, 7), (0.95, 0.04, 0.99, 0.48)),  # top +Z
            ((3, 2, 1, 0), (0.95, 0.52, 0.99, 0.96)),  # bot -Z
        ]
        tris, uvs = [], []
        for (a, b, cc, d), (u0, v0, u1, v1) in quads:
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_jagged_cloth_panel(self, name: str, role: str, top_center, width_ang_deg: float,
                               ang_center_deg: float, r_top: float, r_bot: float,
                               z_top: float, z_bot_profile: list[float], thickness: float,
                               rect: AtlasRect, smooth: bool = False):
        """
        Watertight curved tattered loincloth panel with genuinely sculpted jagged V-cut hem!
        Uses a closed thick pillow/slab around a cylindrical arc around top_center (x,y).
        Front face -> u in [0.02, 0.48], Back face -> u in [0.52, 0.98], zero UV overlap!
        """
        cx, cy = top_center[0], top_center[1]
        n_cols = len(z_bot_profile)
        assert n_cols >= 3
        a0 = math.radians(ang_center_deg - width_ang_deg * 0.5)
        a1 = math.radians(ang_center_deg + width_ang_deg * 0.5)

        # 3 vertical rows: top (0), mid (1), ragged bottom hem (2)
        front_grid, back_grid = [], []
        verts = []
        ht = thickness * 0.5
        for c in range(n_cols):
            fu = c / (n_cols - 1)
            ang = a0 + (a1 - a0) * fu
            ca, sa = math.cos(ang), math.sin(ang)
            zb = z_bot_profile[c]
            zm = 0.5 * (z_top + zb)
            rm = 0.5 * (r_top + r_bot) + 0.008 * math.sin(fu * math.pi)
            # Slight organic flutter near hem
            f_row, b_row = [], []
            for r_cur, z_cur, t_cur in [
                (r_top, z_top, ht),
                (rm, zm, ht * 0.95),
                (r_bot + 0.010 * (1.0 - abs(2.0 * fu - 1.0)), zb, ht * 0.55),
            ]:
                # Front (outer) vertex
                f_row.append(len(verts))
                verts.append(Vector((cx + (r_cur + t_cur) * ca, cy + (r_cur + t_cur) * sa, z_cur)))
                # Back (inner) vertex
                b_row.append(len(verts))
                verts.append(Vector((cx + (r_cur - t_cur) * ca, cy + (r_cur - t_cur) * sa, z_cur)))
            front_grid.append(f_row)
            back_grid.append(b_row)

        tris, uvs = [], []
        # Front surface (u in [0.04, 0.46], v in [0.08, 0.92])
        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            for r in range(2):
                v0 = 0.92 - 0.42 * r
                v1 = 0.92 - 0.42 * (r + 1)
                a, b = front_grid[c][r], front_grid[c + 1][r]
                cc, d = front_grid[c + 1][r + 1], front_grid[c][r + 1]
                tris.append((a, d, cc)); uvs.append(((u0, v0), (u0, v1), (u1, v1)))
                tris.append((a, cc, b)); uvs.append(((u0, v0), (u1, v1), (u1, v0)))

        # Back surface (u in [0.54, 0.96], v in [0.08, 0.92])
        for c in range(n_cols - 1):
            u0 = 0.54 + 0.42 * (c / (n_cols - 1))
            u1 = 0.54 + 0.42 * ((c + 1) / (n_cols - 1))
            for r in range(2):
                v0 = 0.92 - 0.42 * r
                v1 = 0.92 - 0.42 * (r + 1)
                a, b = back_grid[c][r], back_grid[c + 1][r]
                cc, d = back_grid[c + 1][r + 1], back_grid[c][r + 1]
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))

        # Top edge cap (v in [0.94, 0.99])
        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            fa, fb = front_grid[c][0], front_grid[c + 1][0]
            ba, bb = back_grid[c][0], back_grid[c + 1][0]
            tris.append((fa, fb, bb)); uvs.append(((u0, 0.94), (u1, 0.94), (u1, 0.99)))
            tris.append((fa, bb, ba)); uvs.append(((u0, 0.94), (u1, 0.99), (u0, 0.99)))

        # Bottom hem edge cap (v in [0.01, 0.06])
        for c in range(n_cols - 1):
            u0 = 0.04 + 0.42 * (c / (n_cols - 1))
            u1 = 0.04 + 0.42 * ((c + 1) / (n_cols - 1))
            fa, fb = front_grid[c][2], front_grid[c + 1][2]
            ba, bb = back_grid[c][2], back_grid[c + 1][2]
            tris.append((fa, bb, fb)); uvs.append(((u0, 0.06), (u1, 0.01), (u1, 0.06)))
            tris.append((fa, ba, bb)); uvs.append(((u0, 0.06), (u0, 0.01), (u1, 0.01)))

        # Left side edge (u in [0.01, 0.035]) & Right side edge (u in [0.47, 0.52])
        for r in range(2):
            v0 = 0.92 - 0.42 * r
            v1 = 0.92 - 0.42 * (r + 1)
            fa, fd = front_grid[0][r], front_grid[0][r + 1]
            ba, bd = back_grid[0][r], back_grid[0][r + 1]
            tris.append((fa, ba, bd)); uvs.append(((0.03, v0), (0.01, v0), (0.01, v1)))
            tris.append((fa, bd, fd)); uvs.append(((0.03, v0), (0.01, v1), (0.03, v1)))

            fa2, fd2 = front_grid[-1][r], front_grid[-1][r + 1]
            ba2, bd2 = back_grid[-1][r], back_grid[-1][r + 1]
            tris.append((fa2, bd2, ba2)); uvs.append(((0.48, v0), (0.52, v1), (0.52, v0)))
            tris.append((fa2, fd2, bd2)); uvs.append(((0.48, v0), (0.48, v1), (0.52, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Brand Harrow (rift_brute) Mesh
# ---------------------------------------------------------------------------
def build_rift_brute_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(rect: AtlasRect) -> AtlasRect:
        atlas.append(rect)
        return rect

    # --- Strict Non-Overlapping UV Atlas Allocation ---
    # Row 1 (v in [0.64, 1.00]): Torso, Head, Rift Arm (3 shells)
    r_torso = reg(AtlasRect("torso_core", "torso", 0.004, 0.644, 0.340, 0.996))
    r_head  = reg(AtlasRect("head_skull", "head",  0.348, 0.644, 0.680, 0.996))
    rift_arm_rects = [reg(r) for r in build_grid_rects("rift_arm", "rift_arm", 3, 1, 3, 0.688, 0.644, 0.996, 0.996, pad=0.004)]

    # Row 2 (v in [0.34, 0.636]): Back Hump, Rift Hand+4 Claws (5), Loincloth (7)
    r_back = reg(AtlasRect("back_hump", "slate_skin", 0.004, 0.344, 0.246, 0.632))
    rift_claw_rects = [reg(r) for r in build_grid_rects("rift_claw", "rift_crystal", 5, 5, 1, 0.254, 0.344, 0.750, 0.632, pad=0.004)]
    skirt_rects = [reg(r) for r in build_grid_rects("skirt", "cloth", 7, 4, 2, 0.758, 0.344, 0.996, 0.632, pad=0.004)]

    # Row 3 (v in [0.14, 0.336]): Limbs (6), Feet+HandL (3), Horns/Metal/Eyes (6)
    limb_rects = [reg(r) for r in build_grid_rects("limb", "slate_skin", 6, 6, 1, 0.004, 0.144, 0.596, 0.332, pad=0.004)]
    # Tag limb_rects[4] (leg_r_thigh) with subtle crimson rift accent!
    limb_rects[4].role = "slate_rift_leg"
    foot_hand_rects = [reg(r) for r in build_grid_rects("fh", "slate_skin", 3, 3, 1, 0.604, 0.144, 0.846, 0.332, pad=0.004)]
    h_m_rects = build_grid_rects("hm", "bone", 6, 3, 2, 0.854, 0.144, 0.996, 0.332, pad=0.0035)
    r_horn_l, r_horn_r, r_dog_tag, r_tag_ring, r_eye_l, r_eye_r = [reg(r) for r in h_m_rects]
    r_horn_l.role = "bone_horn"
    r_horn_r.role = "bone_horn"
    r_dog_tag.role = "steel_tag"
    r_tag_ring.role = "dark_strap"
    r_eye_l.role = "eye_wide"
    r_eye_r.role = "eye_slit"

    # Row 4 (v in [0.004, 0.136]): Dorsal Spikes (9), Cuffs(3)+Fingers(4)+Toes(6)=13, Fangs(11)
    spike_rects = [reg(r) for r in build_grid_rects("spike", "slate_spike", 9, 9, 1, 0.004, 0.006, 0.360, 0.132, pad=0.003)]
    cft_rects = [reg(r) for r in build_grid_rects("cft", "bronze", 13, 7, 2, 0.368, 0.006, 0.720, 0.132, pad=0.003)]
    cuff_rects = cft_rects[0:3]
    finger_l_rects = cft_rects[3:7]
    toe_rects = cft_rects[7:13]
    for r in finger_l_rects:
        r.role = "slate_finger"
    for r in toe_rects:
        r.role = "bone_claw"
    fang_rects = [reg(r) for r in build_grid_rects("fang", "bone_fang", 11, 6, 2, 0.728, 0.006, 0.996, 0.132, pad=0.003)]

    # =========================================================================
    # 1. HUNCHED MUSCULAR SLATE-BLUE TORSO & MASSIVE SPIKED BACK
    # =========================================================================
    def deform_torso(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        # V-taper: broader at chest/shoulders (v > 0.55), narrower muscular waist (v < 0.35)
        taper = 0.64 + 0.54 * (v_norm ** 0.85)
        x = lp.x * taper
        y = lp.y * (0.72 + 0.38 * v_norm)
        # Forward chest/pec bulge on -Y front (u around 0.5)
        front_fac = max(0.0, -p_unit.y)
        pec_zone = math.exp(-((v_norm - 0.65) / 0.18) ** 2)
        abs_zone = math.exp(-((v_norm - 0.36) / 0.18) ** 2)
        y -= front_fac * (0.026 * pec_zone + 0.010 * abs_zone)
        # Subtle spine hunch lean forward at top
        y -= 0.032 * (v_norm ** 1.6)
        return Vector((x, y, lp.z))

    mb.add_sphere(
        "torso_core", "torso",
        center=(-0.035, 0.025, 0.575), radius=0.22, segs=16, rings=9,
        rect=r_torso, scale_xyz=(1.05, 0.78, 1.06), rot_euler=(0.14, 0.0, 0.0),
        smooth=True, deform_fn=deform_torso,
    )

    # Massive hunched gorilla/demon upper back & traps towering high behind the head!
    mb.add_sphere(
        "back_hump", "slate_skin",
        center=(-0.028, 0.055, 0.808), radius=0.208, segs=12, rings=7,
        rect=r_back, scale_xyz=(1.50, 0.94, 0.82), rot_euler=(0.24, 0.04, 0.0),
        smooth=True,
    )

    # 9 Jagged Dorsal Back Ridge Spikes (5 towering crown crest + 4 upper-back spine fins!)
    dorsal_specs = [
        # Crown ridge marching from viewer's-left shoulder over towering central peak to +X trap
        ((-0.285,  0.035, 0.805), (-0.375,  0.055, 0.900), 0.048, 0.054),
        ((-0.185,  0.055, 0.880), (-0.235,  0.075, 1.000), 0.056, 0.062),
        ((-0.045,  0.075, 0.910), (-0.050,  0.095, 1.045), 0.064, 0.072),  # towering central apex!
        (( 0.090,  0.070, 0.890), ( 0.130,  0.090, 1.005), 0.056, 0.062),
        (( 0.195,  0.050, 0.840), ( 0.265,  0.068, 0.935), 0.046, 0.052),
        # Secondary upper-back ridge spikes (strong silhouette on back_+Y & 3/4 views!)
        ((-0.165,  0.175, 0.795), (-0.210,  0.270, 0.865), 0.042, 0.048),
        ((-0.025,  0.195, 0.810), (-0.025,  0.305, 0.885), 0.046, 0.054),
        (( 0.110,  0.175, 0.790), ( 0.155,  0.270, 0.855), 0.042, 0.048),
        ((-0.025,  0.195, 0.705), (-0.025,  0.295, 0.745), 0.038, 0.044),
    ]
    for i, (bp, tp, rx, ry) in enumerate(dorsal_specs):
        mb.add_spike(f"dorsal_spike_{i}", "slate_spike", bp, tp, rx, ry, segs=4, rect=spike_rects[i], smooth=False)

    # =========================================================================
    # 2. GRIMACING DEMON HEAD + BROKEN HORNS + DOG-TAG + ASYMMETRIC EYES + FANGS
    # =========================================================================
    HEAD_C = Vector((-0.120, -0.145, 0.730))
    HEAD_ROT = Euler((0.06, -0.24, 0.14), "XYZ")  # tilted menacingly left-down (viewer's-left horn higher!)
    HEAD_M = HEAD_ROT.to_matrix()

    def head_world(local_p) -> Vector:
        return HEAD_C + (HEAD_M @ Vector(local_p))

    def deform_head(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        x, y, z = lp.x, lp.y, lp.z
        front = max(0.0, -p_unit.y)
        # Heavy furrowed V-brow ridge above eyes (v ~ 0.66)
        brow = math.exp(-((v_norm - 0.66) / 0.095) ** 2) * front
        y -= 0.028 * brow
        # Deep eye-socket recess around v ~ 0.56
        sock = math.exp(-((v_norm - 0.55) / 0.07) ** 2) * front
        y += 0.012 * sock
        # Wide grimacing jaw & prominent snout/cheeks (v ~ 0.30..0.44)
        jaw = math.exp(-((v_norm - 0.34) / 0.14) ** 2) * front
        x *= (1.0 + 0.18 * jaw)
        y -= 0.028 * jaw
        # Snarling mouth recess (exact surface sits at y ~ -0.115 center, -0.095 corners)
        mouth_x = math.exp(-((p_unit.x) / 0.58) ** 2)
        mouth_v = math.exp(-((v_norm - 0.33) / 0.075) ** 2)
        y += 0.016 * mouth_x * mouth_v * front
        return Vector((x, y, z))

    mb.add_sphere(
        "head_skull", "head",
        center=HEAD_C, radius=0.128, segs=16, rings=9,
        rect=r_head, scale_xyz=(1.06, 0.95, 0.92), rot_euler=tuple(HEAD_ROT),
        smooth=True, deform_fn=deform_head,
    )

    # Asymmetric Glowing Crimson Eyes (SIGNATURE DETAIL!)
    mb.add_sphere(
        "eye_l", "eye_wide",
        center=head_world((-0.042, -0.106, 0.022)), radius=0.029, segs=10, rings=6,
        rect=r_eye_l, scale_xyz=(1.04, 0.72, 1.04), rot_euler=tuple(HEAD_ROT),
        smooth=True,
    )
    mb.add_sphere(
        "eye_r", "eye_slit",
        center=head_world((+0.044, -0.106, 0.016)), radius=0.026, segs=8, rings=4,
        rect=r_eye_r, scale_xyz=(1.26, 0.65, 0.32), rot_euler=(HEAD_ROT.x, HEAD_ROT.y + 0.22, HEAD_ROT.z),
        smooth=True,
    )

    # 11 Bold Sculpted Bone-White Teeth / Fangs piercing cleanly OUT of head_skull wall!
    # Every fang root sits INSIDE skull (-0.098..-0.078) and tips emerge proudly OUTSIDE (-0.142..-0.122),
    # guaranteeing BOTH 100% solid skull-wall contact (1 assembly!) AND an unmistakable snarling grin!
    upper_fang_xs = [-0.062, -0.038, -0.013, +0.013, +0.038, +0.062]
    for i, fx in enumerate(upper_fang_xs):
        curve = 0.022 * (fx / 0.062) ** 2
        is_canine = (i in (0, 5))
        len_z = 0.040 if is_canine else 0.032
        bp = head_world((fx, -0.096 + curve, -0.016))
        tp = head_world((fx * 0.98, -0.144 + curve, -0.016 - len_z))
        mb.add_spike(f"fang_u{i}", "bone_fang", bp, tp, 0.017 if is_canine else 0.0145, 0.014,
                     segs=4, rect=fang_rects[i], smooth=False)

    lower_fang_xs = [-0.050, -0.025, 0.000, +0.025, +0.050]
    for i, fx in enumerate(lower_fang_xs):
        curve = 0.020 * (fx / 0.052) ** 2
        is_canine = (i in (0, 4))
        len_z = 0.038 if is_canine else 0.031
        bp = head_world((fx, -0.094 + curve, -0.072))
        tp = head_world((fx * 0.98, -0.142 + curve, -0.072 + len_z))
        mb.add_spike(f"fang_l{i}", "bone_fang", bp, tp, 0.0165 if is_canine else 0.014, 0.014,
                     segs=4, rect=fang_rects[6 + i], smooth=False)

    # Two Short Broken Bone-Beige Horns
    horn_l_pts = [
        head_world((-0.072, -0.030, 0.074)),
        head_world((-0.110, -0.036, 0.112)),
        head_world((-0.116, -0.042, 0.160)),
        head_world((-0.100, -0.044, 0.192)),
    ]
    mb.add_tube("horn_l", "bone_horn", horn_l_pts, [0.034, 0.028, 0.023, 0.018],
                segs=7, rect=r_horn_l, smooth=False, flat_end=True)

    horn_r_pts = [
        head_world((+0.072, -0.030, 0.070)),
        head_world((+0.108, -0.036, 0.106)),
        head_world((+0.118, -0.040, 0.150)),
        head_world((+0.106, -0.042, 0.174)),
    ]
    mb.add_tube("horn_r", "bone_horn", horn_r_pts, [0.032, 0.027, 0.022, 0.017],
                segs=7, rect=r_horn_r, smooth=False, flat_end=True)

    # Dark Strap Ring around viewer's-right horn + Weathered Steel Dog-Tag hanging prominently beside cheek!
    ring_c = head_world((+0.110, -0.040, 0.112))
    mb.add_torus(
        "tag_ring", "dark_strap",
        center=ring_c, major_r=0.033, minor_r=0.0085, segs_u=10, segs_v=4,
        rect=r_tag_ring, rot_euler=(0.18, 0.45, 0.0), smooth=True,
    )
    # Rectangular steel dog-tag solidly linked to bottom-front of tag_ring, dangling visibly beside cheek!
    tag_c = ring_c + Vector((0.026, -0.028, -0.068))
    mb.add_box(
        "dog_tag", "steel_tag",
        center=tag_c, size_xyz=(0.050, 0.015, 0.098),
        rot_euler=(0.04, -0.05, 0.08), rect=r_dog_tag, smooth=False,
    )

    # =========================================================================
    # 3. VIEWER'S-LEFT ARM (-X, SLATE-BLUE MUSCULAR ARM + 3 BRONZE CUFFS + HAND ON CHEEK)
    # =========================================================================
    arm_l_up_pts = [
        (-0.225,  0.020, 0.700),
        (-0.320, -0.005, 0.585),
        (-0.392, -0.048, 0.458),
    ]
    mb.add_tube("arm_l_upper", "slate_skin", arm_l_up_pts, [0.074, 0.062, 0.056],
                segs=8, rect=limb_rects[0], smooth=True)

    arm_l_fore_pts = [
        (-0.394, -0.052, 0.458),
        (-0.362, -0.100, 0.550),
        (-0.318, -0.145, 0.640),
        (-0.278, -0.172, 0.698),
    ]
    mb.add_tube("arm_l_fore", "slate_skin", arm_l_fore_pts, [0.056, 0.054, 0.047, 0.039],
                segs=8, rect=limb_rects[1], smooth=True)

    # 3 Tarnished Antique-Bronze Forearm Cuff Rings stacked neatly along arm_l_fore!
    fore_axis = (Vector(arm_l_fore_pts[2]) - Vector(arm_l_fore_pts[0])).normalized()
    for ci, t_frac in enumerate([0.26, 0.53, 0.79]):
        p_a, p_b = Vector(arm_l_fore_pts[0]), Vector(arm_l_fore_pts[2])
        cuff_pos = p_a.lerp(p_b, t_frac)
        r_base = 0.058 - 0.008 * t_frac
        mb.add_cuff_band(
            f"cuff_{ci}", "bronze",
            center=cuff_pos, axis_dir=fore_axis,
            r_outer=r_base + 0.012, r_inner=r_base - 0.010, height=0.025,
            segs=10, rect=cuff_rects[ci], smooth=False,
        )

    # Left Hand palm + 4 slender curled clawed slate fingers clutching left cheek/jaw!
    mb.add_sphere(
        "hand_l_palm", "slate_skin",
        center=(-0.264, -0.175, 0.728), radius=0.045, segs=8, rings=5,
        rect=foot_hand_rects[2], scale_xyz=(0.78, 0.95, 1.18), rot_euler=(0.2, 0.3, 0.2),
        smooth=True,
    )
    finger_l_specs = [
        [(-0.266, -0.180, 0.764), (-0.258, -0.205, 0.808), (-0.218, -0.216, 0.824)],
        [(-0.258, -0.188, 0.744), (-0.244, -0.218, 0.774), (-0.204, -0.222, 0.778)],
        [(-0.254, -0.192, 0.716), (-0.236, -0.220, 0.736), (-0.200, -0.224, 0.732)],
        [(-0.250, -0.188, 0.688), (-0.228, -0.212, 0.698), (-0.196, -0.218, 0.692)],
    ]
    for fi, fpts in enumerate(finger_l_specs):
        mb.add_tube(f"finger_l_{fi}", "slate_finger", fpts, [0.0155, 0.0125, 0.008],
                    segs=5, rect=finger_l_rects[fi], smooth=True, pointed_end=True)

    # =========================================================================
    # 4. HERO SHOWSTOPPER — OVERSIZED GLOWING CRIMSON RIFT ARM & GIANT 4-CLAWED HAND (+X)
    # =========================================================================
    mb.add_sphere(
        "rift_shoulder", "rift_arm",
        center=(+0.165, 0.015, 0.730), radius=0.152, segs=12, rings=7,
        rect=rift_arm_rects[0], scale_xyz=(1.18, 0.94, 1.04), rot_euler=(0.0, -0.25, 0.0),
        smooth=True,
    )

    rift_up_pts = [
        (+0.190,  0.010, 0.705),
        (+0.305,  0.000, 0.635),
        (+0.398, -0.022, 0.540),
    ]
    mb.add_tube("rift_upper", "rift_arm", rift_up_pts, [0.120, 0.110, 0.102],
                segs=10, rect=rift_arm_rects[1], smooth=True)

    rift_fore_pts = [
        (+0.395, -0.024, 0.535),
        (+0.422, -0.080, 0.440),
        (+0.388, -0.132, 0.348),
    ]
    mb.add_tube("rift_fore", "rift_arm", rift_fore_pts, [0.100, 0.108, 0.096],
                segs=10, rect=rift_arm_rects[2], smooth=True)

    # Enormous Faceted Deep-Ruby Crystal Palm / Knuckles
    mb.add_sphere(
        "rift_palm", "rift_crystal",
        center=(+0.365, -0.150, 0.308), radius=0.102, segs=8, rings=5,
        rect=rift_claw_rects[0], scale_xyz=(1.10, 0.90, 0.98), rot_euler=(0.18, 0.10, -0.15),
        smooth=False,
    )

    # 4 ENORMOUS 4-Point Hooked Scythe Ruby-Crimson Claws (sweeping inward-left crescent fan!)
    # Thumb: arches out-left then hooks wickedly downward-left (creating iconic open claw jaw!)
    thumb_pts = [
        (+0.295, -0.158, 0.335),
        (+0.215, -0.192, 0.360),
        (+0.145, -0.215, 0.338),
        (+0.118, -0.222, 0.282),
    ]
    mb.add_tube("rift_thumb", "rift_crystal", thumb_pts, [0.045, 0.038, 0.028, 0.016],
                segs=5, rect=rift_claw_rects[1], scale_ab=(1.22, 0.84),
                smooth=False, pointed_end=True, ridge_amp=0.16)

    # Index / Inner Giant Scythe Claw: sweeps out-down-left into dramatic curve!
    claw0_pts = [
        (+0.305, -0.170, 0.275),
        (+0.220, -0.210, 0.245),
        (+0.155, -0.232, 0.195),
        (+0.132, -0.236, 0.138),
    ]
    mb.add_tube("rift_claw_0", "rift_crystal", claw0_pts, [0.048, 0.042, 0.030, 0.017],
                segs=5, rect=rift_claw_rects[2], scale_ab=(1.24, 0.82),
                smooth=False, pointed_end=True, ridge_amp=0.18)

    # Middle Giant Scythe Claw (LONGEST!): sweeps down then curves sharply left almost to ground!
    claw1_pts = [
        (+0.355, -0.165, 0.252),
        (+0.330, -0.200, 0.175),
        (+0.275, -0.215, 0.108),
        (+0.220, -0.218, 0.072),
    ]
    mb.add_tube("rift_claw_1", "rift_crystal", claw1_pts, [0.050, 0.044, 0.032, 0.018],
                segs=5, rect=rift_claw_rects[3], scale_ab=(1.24, 0.82),
                smooth=False, pointed_end=True, ridge_amp=0.18)

    # Outer / Pinky Giant Scythe Claw: sweeps out to X=+0.50 then hooks down-inward to Z=0.06!
    claw2_pts = [
        (+0.415, -0.138, 0.268),
        (+0.478, -0.158, 0.195),
        (+0.468, -0.172, 0.115),
        (+0.422, -0.178, 0.068),
    ]
    mb.add_tube("rift_claw_2", "rift_crystal", claw2_pts, [0.047, 0.040, 0.030, 0.017],
                segs=5, rect=rift_claw_rects[4], scale_ab=(1.22, 0.84),
                smooth=False, pointed_end=True, ridge_amp=0.18)

    # =========================================================================
    # 5. TATTERED OCHRE/TAN LOINCLOTH SKIRT (WAIST WRAP + 6 WIDE JAGGED V-CUT PANELS)
    # =========================================================================
    WAIST_C = (-0.035, 0.015)
    mb.add_torus(
        "waist_wrap", "cloth",
        center=(WAIST_C[0], WAIST_C[1], 0.398), major_r=0.138, minor_r=0.034,
        segs_u=14, segs_v=5, rect=skirt_rects[0],
        rot_euler=(0.08, -0.05, 0.0), scale_xyz=(1.08, 0.90, 1.12), smooth=True,
    )

    # 6 Overlapping Wide-Flared Jagged Tattered Cloth Panels (dramatic asymmetric V-tatters!)
    skirt_panel_specs = [
        ("skirt_front_l", -128.0, 62.0, 0.145, 0.242, 0.408, [0.270, 0.165, 0.255, 0.155, 0.245]),
        ("skirt_front_c",  -86.0, 62.0, 0.148, 0.232, 0.410, [0.235, 0.142, 0.245, 0.148, 0.238]),
        ("skirt_front_r",  -44.0, 60.0, 0.145, 0.222, 0.406, [0.245, 0.170, 0.260, 0.182, 0.275]),
        ("skirt_side_l",  -174.0, 58.0, 0.148, 0.245, 0.402, [0.285, 0.195, 0.270, 0.205, 0.295]),
        ("skirt_side_r",   +14.0, 58.0, 0.148, 0.210, 0.400, [0.275, 0.190, 0.265, 0.195, 0.285]),
        ("skirt_back",     +90.0, 98.0, 0.145, 0.215, 0.400, [0.265, 0.178, 0.255, 0.168, 0.265]),
    ]
    for si, (sname, ac, wd, rt, rb, zt, zprof) in enumerate(skirt_panel_specs):
        mb.add_jagged_cloth_panel(
            sname, "cloth",
            top_center=WAIST_C, width_ang_deg=wd, ang_center_deg=ac,
            r_top=rt, r_bot=rb, z_top=zt, z_bot_profile=zprof,
            thickness=0.019, rect=skirt_rects[1 + si], smooth=False,
        )

    # =========================================================================
    # 6. CROUCHED PREDATORY SLATE-BLUE LEGS & 3-CLAWED BONE-TIPPED FEET (Z_min == 0.0)
    # =========================================================================
    # Viewer's-left leg (-X, planted boldly forward-left matching rift_brute.jpg & loop.glb!)
    leg_l_thigh_pts = [
        (-0.115,  0.010, 0.365),
        (-0.215, -0.065, 0.295),
        (-0.285, -0.130, 0.210),
    ]
    mb.add_tube("leg_l_thigh", "slate_skin", leg_l_thigh_pts, [0.088, 0.078, 0.066],
                segs=8, rect=limb_rects[2], smooth=True)

    leg_l_calf_pts = [
        (-0.285, -0.128, 0.208),
        (-0.315, -0.125, 0.130),
        (-0.335, -0.120, 0.052),
    ]
    mb.add_tube("leg_l_calf", "slate_skin", leg_l_calf_pts, [0.064, 0.056, 0.048],
                segs=8, rect=limb_rects[3], smooth=True)

    # Left foot grounded flat at Z=0.0!
    mb.add_sphere(
        "foot_l", "slate_skin",
        center=(-0.355, -0.158, 0.036), radius=0.072, segs=8, rings=5,
        rect=foot_hand_rects[0], scale_xyz=(1.08, 1.38, 0.68), rot_euler=(0.0, 0.0, 0.38),
        smooth=False, flat_bottom_z=0.0,
    )
    # 3 sharp bone-beige toe claws on Left Foot (splayed forward-left, cleanly grounded Z >= 0.004)
    toe_l_specs = [
        [(-0.398, -0.195, 0.032), (-0.440, -0.222, 0.020), (-0.462, -0.232, 0.012)],  # outer
        [(-0.372, -0.220, 0.034), (-0.402, -0.262, 0.022), (-0.415, -0.282, 0.012)],  # center
        [(-0.335, -0.225, 0.032), (-0.348, -0.268, 0.020), (-0.352, -0.286, 0.012)],  # inner
    ]
    for ti, tpts in enumerate(toe_l_specs):
        mb.add_tube(f"toe_l_{ti}", "bone_claw", tpts, [0.020, 0.014, 0.008],
                    segs=5, rect=toe_rects[ti], smooth=False, pointed_end=True)

    # Viewer's-right leg (+X, braced wider/back under the giant rift arm!)
    leg_r_thigh_pts = [
        (+0.050,  0.035, 0.365),
        (+0.095,  0.055, 0.285),
        (+0.125,  0.075, 0.205),
    ]
    mb.add_tube("leg_r_thigh", "slate_rift_leg", leg_r_thigh_pts, [0.084, 0.074, 0.062],
                segs=8, rect=limb_rects[4], smooth=True)

    leg_r_calf_pts = [
        (+0.122,  0.075, 0.205),
        (+0.112,  0.105, 0.128),
        (+0.100,  0.115, 0.052),
    ]
    mb.add_tube("leg_r_calf", "slate_skin", leg_r_calf_pts, [0.060, 0.052, 0.044],
                segs=8, rect=limb_rects[5], smooth=True)

    # Right foot grounded flat at Z=0.0!
    mb.add_sphere(
        "foot_r", "slate_skin",
        center=(+0.102, +0.078, 0.036), radius=0.068, segs=8, rings=5,
        rect=foot_hand_rects[1], scale_xyz=(1.05, 1.32, 0.68), rot_euler=(0.0, 0.0, -0.32),
        smooth=False, flat_bottom_z=0.0,
    )
    # 3 sharp bone-beige toe claws on Right Foot
    toe_r_specs = [
        [(+0.072, +0.022, 0.032), (+0.058, -0.020, 0.020), (+0.052, -0.038, 0.012)],  # inner
        [(+0.108, +0.015, 0.034), (+0.116, -0.028, 0.022), (+0.120, -0.046, 0.012)],  # center
        [(+0.142, +0.032, 0.032), (+0.168, -0.002, 0.020), (+0.180, -0.018, 0.012)],  # outer
    ]
    for ti, tpts in enumerate(toe_r_specs):
        mb.add_tube(f"toe_r_{ti}", "bone_claw", tpts, [0.019, 0.013, 0.008],
                    segs=5, rect=toe_rects[3 + ti], smooth=False, pointed_end=True)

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

    # Create Blender Mesh + Object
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
# Procedural 4 x 1024x1024 PBR Texture Painter (M_RiftBrute)
# ---------------------------------------------------------------------------
def _smoothstep(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(1e-8, (e1 - e0)), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _voronoi_fissures(uu: np.ndarray, vv: np.ndarray, freq_u: float, freq_v: float,
                      seed: int = 42, width: float = 0.095) -> tuple[np.ndarray, np.ndarray]:
    """
    Deterministic sharp angular Voronoi-edge fissure network (glowing molten crimson cracks!).
    Returns (crack_core [0..1], halo_glow [0..1]).
    """
    rng = np.random.default_rng(seed)
    su = uu * freq_u
    sv = vv * freq_v
    iu = np.floor(su).astype(np.int32)
    iv = np.floor(sv).astype(np.int32)

    # Pre-generate periodic cell jitter table (16x16)
    jx = rng.uniform(0.15, 0.85, size=(16, 16))
    jy = rng.uniform(0.15, 0.85, size=(16, 16))

    d1 = np.full_like(su, 1e9)
    d2 = np.full_like(su, 1e9)
    for du in (-1, 0, 1):
        for dv in (-1, 0, 1):
            cu = iu + du
            cv = iv + dv
            px = cu + jx[cu % 16, cv % 16]
            py = cv + jy[cu % 16, cv % 16]
            dist = np.sqrt((su - px) ** 2 + (sv - py) ** 2)
            closer = dist < d1
            d2 = np.where(closer, d1, np.minimum(d2, dist))
            d1 = np.where(closer, dist, d1)

    edge_dist = d2 - d1
    core = 1.0 - _smoothstep(width * 0.25, width, edge_dist)
    halo = 1.0 - _smoothstep(width * 0.60, width * 2.6, edge_dist)
    return core, halo


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.24, 0.27, 0.35], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0   # AO
    orm[:, :, 1] = 0.68  # Roughness
    orm[:, :, 2] = 0.0   # Metallic
    height = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    # Deterministic multi-frequency skin/stone micro-grain
    yy_all, xx_all = np.mgrid[0:S, 0:S].astype(np.float32)
    nx_all = xx_all / S
    ny_all = yy_all / S
    grain_fine = (
        0.5 * np.sin(nx_all * 190.0 + np.cos(ny_all * 173.0) * 1.4)
        + 0.3 * np.cos(ny_all * 241.0 - np.sin(nx_all * 211.0) * 1.2)
        + 0.2 * np.sin((nx_all + ny_all) * 317.0)
    ) * 0.5 + 0.5
    grain_med = (
        0.55 * np.sin(nx_all * 48.0 + np.sin(ny_all * 43.0) * 1.8)
        + 0.45 * np.cos(ny_all * 53.0 + np.cos(nx_all * 39.0) * 1.5)
    ) * 0.5 + 0.5

    for rect in atlas:
        # Add 2px bleed padding around UV rect to prevent bilinear seam bleed
        x0 = max(0, int(math.floor(rect.u0 * S)) - 2)
        x1 = min(S, int(math.ceil(rect.u1 * S)) + 2)
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)) - 2)
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)) + 2)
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
        # Default slate-blue brute skin base
        col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        ao = np.full((y1 - y0, x1 - x0), 0.94, dtype=np.float32)
        rough = np.full((y1 - y0, x1 - x0), 0.66, dtype=np.float32)
        metal = np.zeros((y1 - y0, x1 - x0), dtype=np.float32)
        h_map = np.full((y1 - y0, x1 - x0), 0.5, dtype=np.float32)
        em = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        def fill_slate_skin():
            # Cool charcoal-slate blue skin with bright muscular top sheen & dark crevices
            lit = 0.25 + 0.75 * vv
            mottle = 0.88 + 0.22 * gm + 0.08 * (gf - 0.5)
            col[:, :, 0] = (0.17 + 0.16 * lit) * mottle
            col[:, :, 1] = (0.20 + 0.18 * lit) * mottle
            col[:, :, 2] = (0.28 + 0.21 * lit) * mottle
            rough[:, :] = 0.60 + 0.14 * (1.0 - gm)
            h_map[:, :] = 0.48 + 0.10 * gm + 0.05 * gf

        if role == "torso":
            fill_slate_skin()
            # Sculpted pec & abdominal muscle AO shading on front (-Y is u ~ 0.5)
            front_m = np.exp(-((uu - 0.50) / 0.22) ** 2)
            # Pec under-crease + sternum line
            sternum = np.exp(-((uu - 0.50) / 0.025) ** 2) * _smoothstep(0.25, 0.72, vv)
            pec_under = np.exp(-((vv - 0.52) / 0.032) ** 2) * np.exp(-((np.abs(uu - 0.50) - 0.09) / 0.08) ** 2)
            ab_lines = (
                np.exp(-((vv - 0.40) / 0.022) ** 2)
                + np.exp(-((vv - 0.28) / 0.022) ** 2)
            ) * np.exp(-((uu - 0.50) / 0.10) ** 2)
            crease = np.clip(0.55 * sternum + 0.70 * pec_under + 0.45 * ab_lines, 0.0, 1.0)
            col *= (1.0 - 0.36 * crease[:, :, None])
            ao *= (1.0 - 0.28 * crease)
            h_map -= 0.14 * crease

            # GLOWING CRIMSON RIFT FISSURES across +X chest & shoulder!
            # In add_sphere: u=0.5 is -Y front, u=0.75 is +X right, u=0.0/1.0 is +Y back.
            # So +X front-right chest/pec is u in [0.51, 0.88], v in [0.24, 0.90]!
            rift_zone = (
                _smoothstep(0.46, 0.58, uu)
                * (1.0 - _smoothstep(0.84, 0.96, uu))
                * _smoothstep(0.18, 0.36, vv)
                * (1.0 - _smoothstep(0.84, 0.96, vv))
            )
            # Add dramatic diagonal lightning veins radiating from +X shoulder down to mid-chest!
            core, halo = _voronoi_fissures(uu, vv, freq_u=6.5, freq_v=5.5, seed=67, width=0.085)
            # Also paint 2 bold hero chest lightning branches matching rift_brute.jpg
            d_br1 = np.abs((vv - 0.42) - 0.85 * (uu - 0.53) + 0.04 * np.sin(uu * 28.0))
            d_br2 = np.abs((vv - 0.26) - 1.15 * (uu - 0.55) - 0.03 * np.cos(uu * 24.0))
            hero_v = np.maximum(1.0 - _smoothstep(0.008, 0.026, d_br1), 1.0 - _smoothstep(0.008, 0.024, d_br2))
            crack = np.clip(np.maximum(core * 0.95, hero_v) * rift_zone, 0.0, 1.0)
            glow_h = np.clip(np.maximum(halo * 0.80, hero_v * 0.9) * rift_zone, 0.0, 1.0)

            # Dark plum-charcoal scorched border around crimson veins
            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.45 * glow_h) + 0.38 * glow_h
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.72 * glow_h) + 0.03 * glow_h
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.65 * glow_h) + 0.08 * glow_h
            # Blazing crimson-red core!
            col[:, :, 0] = col[:, :, 0] * (1.0 - crack) + 1.00 * crack
            col[:, :, 1] = col[:, :, 1] * (1.0 - crack) + 0.14 * crack
            col[:, :, 2] = col[:, :, 2] * (1.0 - crack) + 0.16 * crack
            em[:, :, 0] = np.clip(1.00 * crack + 0.28 * glow_h, 0.0, 1.0)
            em[:, :, 1] = np.clip(0.09 * crack + 0.02 * glow_h, 0.0, 1.0)
            em[:, :, 2] = np.clip(0.10 * crack + 0.03 * glow_h, 0.0, 1.0)
            rough = rough * (1.0 - 0.55 * crack) + 0.22 * crack
            h_map -= 0.22 * crack

        elif role == "head":
            fill_slate_skin()
            # Front of face is u=0.50!
            # Deep angry V-furrowed brow frown lines between eyes
            frown = np.exp(-((uu - 0.50) / 0.015) ** 2) * _smoothstep(0.52, 0.72, vv) * (1.0 - _smoothstep(0.72, 0.82, vv))
            brow_v = np.abs((vv - 0.65) - 0.55 * np.abs(uu - 0.50))
            brow_hl = (1.0 - _smoothstep(0.015, 0.055, brow_v)) * np.exp(-((uu - 0.50) / 0.15) ** 2)
            col += 0.12 * brow_hl[:, :, None]
            col *= (1.0 - 0.55 * frown[:, :, None])
            h_map += 0.18 * brow_hl - 0.24 * frown

            # Deep dark eye socket shadows framing the asymmetric glowing crimson eyes!
            sock_l = np.exp(-(((uu - 0.440) / 0.048) ** 2 + ((vv - 0.560) / 0.054) ** 2))
            sock_r = np.exp(-(((uu - 0.562) / 0.052) ** 2 + ((vv - 0.548) / 0.040) ** 2))
            socks = np.clip(sock_l + sock_r, 0.0, 1.0)
            col *= (1.0 - 0.65 * socks[:, :, None])
            ao *= (1.0 - 0.48 * socks)
            col[:, :, 0] += 0.16 * socks

            # Snout nostrils
            nos_l = np.exp(-(((uu - 0.484) / 0.012) ** 2 + ((vv - 0.485) / 0.014) ** 2))
            nos_r = np.exp(-(((uu - 0.516) / 0.012) ** 2 + ((vv - 0.485) / 0.014) ** 2))
            nostrils = np.clip(nos_l + nos_r, 0.0, 1.0)
            col *= (1.0 - 0.80 * nostrils[:, :, None])
            h_map -= 0.25 * nostrils

            # Wide pitch-dark snarling mouth cavity behind big bone-white fangs!
            mouth_oval = np.exp(-(((uu - 0.50) / 0.112) ** 2 + ((vv - 0.335) / 0.068) ** 2))
            mouth_in = _smoothstep(0.28, 0.52, mouth_oval)
            col[:, :, 0] = col[:, :, 0] * (1.0 - mouth_in) + 0.06 * mouth_in
            col[:, :, 1] = col[:, :, 1] * (1.0 - mouth_in) + 0.03 * mouth_in
            col[:, :, 2] = col[:, :, 2] * (1.0 - mouth_in) + 0.05 * mouth_in
            ao *= (1.0 - 0.72 * mouth_in)
            h_map -= 0.22 * mouth_in

            # Prominent curled grimacing lip ridge bordering the snarling grin
            lip_ring = np.clip(_smoothstep(0.12, 0.28, mouth_oval) * (1.0 - mouth_in), 0.0, 1.0)
            col += 0.10 * lip_ring[:, :, None]
            h_map += 0.15 * lip_ring

        elif role == "rift_arm":
            # Massive dark slate-obsidian muscular arm veined with razor-sharp glowing crimson rift cracks!
            idx = rect.meta.get("index", 0)
            red_shift = 0.18 + 0.22 * idx
            mottle = 0.86 + 0.24 * gm
            col[:, :, 0] = (0.14 + 0.20 * red_shift) * mottle
            col[:, :, 1] = (0.13 - 0.04 * red_shift) * mottle
            col[:, :, 2] = (0.20 - 0.06 * red_shift) * mottle

            # Sharp, crisp angular molten-crimson Voronoi lightning fissures (tighter width = sharper veins!)
            core, halo = _voronoi_fissures(uu, vv, freq_u=5.5, freq_v=4.5, seed=101 + idx * 17, width=0.068)
            wrist_boost = _smoothstep(0.72, 0.98, vv) if idx == 2 else 0.0
            crack = np.clip(core * 1.15 + 0.28 * wrist_boost, 0.0, 1.0)
            glow_h = np.clip(halo * 0.85 + 0.40 * wrist_boost, 0.0, 1.0)

            col[:, :, 0] = col[:, :, 0] * (1.0 - glow_h) + 0.42 * glow_h
            col[:, :, 1] = col[:, :, 1] * (1.0 - glow_h) + 0.02 * glow_h
            col[:, :, 2] = col[:, :, 2] * (1.0 - glow_h) + 0.05 * glow_h

            col[:, :, 0] = col[:, :, 0] * (1.0 - crack) + 1.00 * crack
            col[:, :, 1] = col[:, :, 1] * (1.0 - crack) + 0.08 * crack
            col[:, :, 2] = col[:, :, 2] * (1.0 - crack) + 0.10 * crack

            em[:, :, 0] = np.clip(1.00 * crack + 0.22 * glow_h, 0.0, 1.0)
            em[:, :, 1] = np.clip(0.05 * crack + 0.01 * glow_h, 0.0, 1.0)
            em[:, :, 2] = np.clip(0.07 * crack + 0.01 * glow_h, 0.0, 1.0)

            rough[:, :] = 0.56 * (1.0 - crack) + 0.16 * crack
            h_map[:, :] = 0.55 + 0.08 * gm - 0.28 * crack

        elif role == "rift_crystal":
            # ENORMOUS FACETED DEEP-RUBY CRYSTAL HAND & 4 GIANT HOOKED SCYTHE CLAWS!
            # Dark glossy blood-ruby facet interiors contrasted against blazing neon-crimson ridge seams & tips!
            idx = rect.meta.get("index", 0)
            u_facet = np.abs(((uu * 5.0) % 1.0) - 0.5) * 2.0  # 1 at facet edges, 0 at facet centers
            edge_glow = _smoothstep(0.76, 0.99, u_facet)
            tip_glow = _smoothstep(0.72, 0.99, vv) if idx > 0 else _smoothstep(0.78, 0.99, vv)
            core_v, _ = _voronoi_fissures(uu, vv, freq_u=3.5, freq_v=3.5, seed=210 + idx * 7, width=0.062)

            lum = np.clip(0.88 * edge_glow + 0.92 * tip_glow + 0.65 * core_v, 0.0, 1.0)
            # Deep dark blood-ruby core (0.32, 0.01, 0.03) -> blazing fiery ruby-crimson ridges/tips!
            col[:, :, 0] = 0.34 + 0.66 * lum
            col[:, :, 1] = 0.01 + 0.12 * (lum ** 1.8)
            col[:, :, 2] = 0.03 + 0.10 * (lum ** 1.8)

            em[:, :, 0] = 0.11 + 0.89 * lum
            em[:, :, 1] = 0.00 + 0.07 * (lum ** 2.0)
            em[:, :, 2] = 0.01 + 0.06 * (lum ** 2.0)

            rough[:, :] = 0.14 + 0.12 * (1.0 - lum)
            metal[:, :] = 0.08
            h_map[:, :] = 0.48 + 0.22 * edge_glow - 0.14 * core_v

        elif role == "slate_rift_leg":
            # Right thigh (+X): slate-blue hide with a glowing crimson rift streak down outer thigh!
            fill_slate_skin()
            core, halo = _voronoi_fissures(uu, vv, freq_u=4.5, freq_v=4.0, seed=88, width=0.072)
            zone = _smoothstep(0.25, 0.75, vv) * np.exp(-((uu - 0.25) / 0.22) ** 2)
            crack = np.clip(core * zone, 0.0, 1.0)
            glow_h = np.clip(halo * zone, 0.0, 1.0)
            col[:, :, 0] = col[:, :, 0] * (1.0 - crack) + 0.98 * crack
            col[:, :, 1] = col[:, :, 1] * (1.0 - crack) + 0.08 * crack
            col[:, :, 2] = col[:, :, 2] * (1.0 - crack) + 0.10 * crack
            em[:, :, 0] = np.clip(0.95 * crack + 0.18 * glow_h, 0.0, 1.0)
            em[:, :, 1] = np.clip(0.05 * crack, 0.0, 1.0)
            em[:, :, 2] = np.clip(0.06 * crack, 0.0, 1.0)
            h_map -= 0.18 * crack

        elif role == "slate_skin":
            fill_slate_skin()

        elif role == "slate_spike":
            # Dark charcoal-slate dorsal spikes with lighter rocky apex highlights
            lit = 0.20 + 0.80 * vv
            col[:, :, 0] = (0.14 + 0.20 * lit) * (0.90 + 0.18 * gf)
            col[:, :, 1] = (0.17 + 0.22 * lit) * (0.90 + 0.18 * gf)
            col[:, :, 2] = (0.24 + 0.26 * lit) * (0.90 + 0.18 * gf)
            rough[:, :] = 0.62
            h_map[:, :] = 0.45 + 0.12 * gf

        elif role == "slate_finger":
            # Slate-blue fingers transitioning smoothly into sharp pale bone claw tips (vv > 0.70)!
            fill_slate_skin()
            tip_m = _smoothstep(0.66, 0.82, vv)
            col[:, :, 0] = col[:, :, 0] * (1.0 - tip_m) + 0.84 * tip_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - tip_m) + 0.78 * tip_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - tip_m) + 0.64 * tip_m
            rough = rough * (1.0 - tip_m) + 0.46 * tip_m

        elif role == "cloth":
            # Rugged weathered warm sand/ochre tattered linen loincloth with bold dark drape folds!
            weave = (
                0.5 * np.sin(uu * 96.0) * np.cos(vv * 84.0)
                + 0.5 * np.sin((uu - vv) * 44.0)
            ) * 0.5 + 0.5
            folds = 0.5 + 0.5 * np.sin(uu * 30.0 + 1.1 * np.sin(vv * 7.0))
            hem_dirt = 1.0 - 0.40 * (1.0 - _smoothstep(0.05, 0.46, vv))
            shade = (0.66 + 0.42 * folds + 0.10 * (weave - 0.5)) * hem_dirt
            col[:, :, 0] = np.clip(0.78 * shade, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.61 * shade, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.37 * shade, 0.0, 1.0)
            ao[:, :] = 0.70 + 0.30 * folds
            rough[:, :] = 0.86 + 0.08 * (1.0 - weave)
            h_map[:, :] = 0.38 + 0.24 * folds + 0.08 * weave

        elif role in ("bone_horn", "bone_fang", "bone_claw"):
            # Weathered ivory-bone shading from dark earthy root (v=0) to bright worn ivory tip (v=1)
            striation = 0.5 + 0.5 * np.sin(uu * 38.0 + gm * 2.0)
            grad = _smoothstep(0.04, 0.55, vv)
            base_r, base_g, base_b = (0.28, 0.25, 0.22) if role == "bone_horn" else (0.48, 0.42, 0.30)
            tip_r, tip_g, tip_b = (0.88, 0.80, 0.64) if role == "bone_horn" else (0.95, 0.89, 0.74)
            mod = 0.90 + 0.14 * striation
            col[:, :, 0] = np.clip((base_r + (tip_r - base_r) * grad) * mod, 0.0, 1.0)
            col[:, :, 1] = np.clip((base_g + (tip_g - base_g) * grad) * mod, 0.0, 1.0)
            col[:, :, 2] = np.clip((base_b + (tip_b - base_b) * grad) * mod, 0.0, 1.0)
            rough[:, :] = 0.50 - 0.10 * grad
            h_map[:, :] = 0.46 + 0.12 * striation

        elif role == "bronze":
            # Tarnished dark antique bronze forearm cuff rings with bright brass metallic beveled rims!
            rim = np.maximum(1.0 - _smoothstep(0.10, 0.26, vv), _smoothstep(0.74, 0.90, vv))
            wear = 0.88 + 0.20 * gf
            col[:, :, 0] = np.clip((0.48 + 0.34 * rim) * wear, 0.0, 1.0)
            col[:, :, 1] = np.clip((0.39 + 0.28 * rim) * wear, 0.0, 1.0)
            col[:, :, 2] = np.clip((0.24 + 0.18 * rim) * wear, 0.0, 1.0)
            metal[:, :] = 0.88
            rough[:, :] = 0.30 - 0.10 * rim
            h_map[:, :] = 0.50 + 0.14 * rim + 0.04 * gf

        elif role == "steel_tag":
            # Weathered brushed-steel dog-tag with beveled border & subtle engraved ID lines!
            border_u = np.minimum(np.abs(uu - 0.25) / 0.21, 1.0)
            border_v = np.minimum(np.abs(vv - 0.50) / 0.44, 1.0)
            rim = _smoothstep(0.80, 0.96, np.maximum(border_u, border_v))
            scratch = 0.88 + 0.18 * gf
            col[:, :, 0] = np.clip((0.56 + 0.18 * rim) * scratch, 0.0, 1.0)
            col[:, :, 1] = np.clip((0.54 + 0.17 * rim) * scratch, 0.0, 1.0)
            col[:, :, 2] = np.clip((0.48 + 0.15 * rim) * scratch, 0.0, 1.0)
            # Subtle dark engraved stamp bars across front face (u in [0.12, 0.38])
            eng = (
                _smoothstep(0.12, 0.15, uu) * (1.0 - _smoothstep(0.35, 0.38, uu))
                * (
                    np.exp(-((vv - 0.62) / 0.025) ** 2)
                    + np.exp(-((vv - 0.46) / 0.025) ** 2)
                    + np.exp(-((vv - 0.32) / 0.025) ** 2)
                )
            )
            col *= (1.0 - 0.38 * eng[:, :, None])
            metal[:, :] = 0.82
            rough[:, :] = 0.34 + 0.10 * (1.0 - gf)
            h_map[:, :] = 0.50 + 0.14 * rim - 0.10 * eng

        elif role == "dark_strap":
            col[:, :, 0] = 0.10
            col[:, :, 1] = 0.09
            col[:, :, 2] = 0.11
            metal[:, :] = 0.35
            rough[:, :] = 0.52

        elif role == "eye_wide":
            # Blazing crimson-red wide demon eye with SHARP dark pinpoint pupil right at front (u=0.50, v=0.50)!
            d_pup = np.sqrt(((uu - 0.50) * 1.8) ** 2 + ((vv - 0.50) * 1.4) ** 2)
            pupil = 1.0 - _smoothstep(0.065, 0.115, d_pup)
            iris_hot = 1.0 - _smoothstep(0.10, 0.42, d_pup)
            col[:, :, 0] = (0.96 + 0.04 * iris_hot) * (1.0 - 0.92 * pupil)
            col[:, :, 1] = (0.08 + 0.22 * iris_hot) * (1.0 - 0.95 * pupil)
            col[:, :, 2] = (0.10 + 0.12 * iris_hot) * (1.0 - 0.95 * pupil)
            em[:, :, 0] = (1.00) * (1.0 - 0.96 * pupil)
            em[:, :, 1] = (0.10 + 0.18 * iris_hot) * (1.0 - 0.98 * pupil)
            em[:, :, 2] = (0.10 + 0.10 * iris_hot) * (1.0 - 0.98 * pupil)
            rough[:, :] = 0.12

        elif role == "eye_slit":
            # Fierce glowing crimson-red squinting eye slit!
            col[:, :, 0] = 1.00
            col[:, :, 1] = 0.10
            col[:, :, 2] = 0.10
            em[:, :, 0] = 1.00
            em[:, :, 1] = 0.09
            em[:, :, 2] = 0.09
            rough[:, :] = 0.14

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.05, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Convert height map to OpenGL tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.2
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.2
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
    bsdf.inputs["IOR"].default_value = 1.48
    bsdf.inputs["Emission Strength"].default_value = 1.85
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

    # Separate ORM (R=AO -> glTF occlusion, G=Roughness, B=Metallic)
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    # glTF Material Output node so Blender glTF exporter binds R channel as occlusionTexture
    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_n = nt.nodes.new("ShaderNodeGroup")
    gltf_n.node_tree = gltf_grp
    nt.links.new(sep.outputs["Red"], gltf_n.inputs["Occlusion"])

    # Normal map
    nrm_n = nt.nodes.new("ShaderNodeNormalMap")
    nrm_n.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_n.inputs["Color"])
    nt.links.new(nrm_n.outputs["Normal"], bsdf.inputs["Normal"])

    # Albedo & Emissive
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

    world = bpy.data.worlds.new("RiftBrute_Studio")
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
    bg_env.inputs["Color"].default_value = (0.40, 0.42, 0.48, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.15, 2.20), t, 165.0, 1.5, (0.98, 0.99, 1.0))
    add_area_light("Fill_FR", ( 2.00, -1.75, 1.40), t,  98.0, 1.9, (0.94, 0.95, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 130.0, 1.6, (0.94, 0.97, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  95.0, 1.5, (1.00, 0.92, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="rift_brute_proof_"))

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

    # Matched 3/4 (slight front-left matching rift_brute.jpg!)
    im_3q = render_view("portrait_3q", (-0.42, -2.02, 0.56), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.10, 0.52), (0.0, 0.0, 0.49), lens=50.0)
    # Turned Side / Back 3/4 Profile (showing dorsal spikes + rift shoulder/claw!)
    im_back_3q = render_view("side_back", (1.42, 1.55, 0.66), (0.0, 0.0, 0.49), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_rift_brute"

    # Normalize orig_obj to exact unit scale (max_extent=1, Z_min=0) for fair side-by-side comparison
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

    CART_DECK_Z = 0.48
    HERO_SCALE = 0.873  # exact Hero Hall max placement size (0.873 m)!
    X_SEP = 0.56
    orig_obj.scale = (orig_obj.scale.x * oscl * HERO_SCALE,
                      orig_obj.scale.y * oscl * HERO_SCALE,
                      orig_obj.scale.z * oscl * HERO_SCALE)
    orig_obj.location = (-X_SEP - ocx * oscl * HERO_SCALE,
                         -ocy * oscl * HERO_SCALE,
                         CART_DECK_Z - omn[2] * oscl * HERO_SCALE)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.20, 0.20, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.20), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.14),               (3.1, 0.05, 1.48), color_rgb=(0.15, 0.16, 0.22), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 28), outline=(235, 76, 92))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 248), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (rift_brute.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 18, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 22, 34))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(235, 62, 82), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Brand Harrow (rift_brute · Gallery #67 · Heroes) — {tri_count:,} tris (-{red_pct:.1f}% vs 10,000 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 248, 250), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: 0.873m Hero Hall scale, 2.0m stop",
        fill=(212, 188, 198), font=f_sub,
    )

    row_meta = [
        ("COLOR", (158, 36, 54), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 248, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 28, 42))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 238, 242), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(112, 76, 92), width=1)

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

    print("[1/5] Building clean low-poly Brand Harrow (rift_brute) mesh...")
    obj, atlas, shells_info = build_rift_brute_mesh()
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
        "display_name": "Brand Harrow",
        "gallery_source": 67,
        "department": "Heroes",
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
            "original_pack": "loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_connected_components": 74,
            "original_welded_non_manifold_edges": 338,
            "original_detached_fragments": 66,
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
