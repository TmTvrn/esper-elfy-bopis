#!/usr/bin/env python3
"""
Neon Sculpt Worker 3 — Madame Devoura (maw_maiden, Gallery Source #80, Cabinet 13)
"A porcelain Victorian maiden holds open a crushed-velvet ballgown split into a six-eyed fanged maw"

Builds a clean, faithful, low-poly OPAQUE GLB replacement for maw_maiden:
  - Target budget: ~2,400-3,600 tris (~79% reduction vs 15,983 raw tris in loop.glb!)
  - 1 OPAQUE PBR material (M_MawMaiden), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with generous 6px UV gutter dilation / zero material seam bleed
  - Exact engine root node name: "maw_maiden"
  - Extras: {"model": "maw_maiden", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching maw_maiden.jpg & loop.glb footprint (~0.96 x 0.96 x 1.00):
      1. Massive deep burgundy crushed-velvet Victorian ballgown dome grounded dead-flush on Z=0
         (verified outward -Z sole cap winding!) split down the front into a cavernous vertical-arch
         monster maw lined with 18 curved ivory fangs and a long curling wet glossy crimson tongue
      2. 6 glowing amber-gold cat-slit eyes embedded symmetrically into the velvet skirt folds
         flanking the gaping maw (3 left, 3 right)
      3. Slender Victorian velvet corset bodice with antique cream lace sweetheart neckline,
         puffed velvet sleeves, crimson velvet choker with 3 lustrous pearls, and satin opera-gloved
         arms sweeping gracefully down to pinch & lift both curtsy corners of the gown
      4. Porcelain Victorian maiden face (golden eyes, smoky lashes, sly crimson smile) crowned by
         a voluminous raven-black coiled updo bun, cheek-framing curls, and 2 curved ivory bone combs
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/maw_maiden"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/maw_maiden.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "maw_maiden"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_MawMaiden"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

ORIG_RAW_TRIS = 15983
ORIG_DIMS = [0.9570, 0.9594, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (>= 14px Gutters, 6px Bleed)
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
# Watertight Manifold Mesh Builder (Explicit Outward Volume & Cap Winding!)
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

    @staticmethod
    def eval_skirt_surface(u_norm: float, v_norm: float) -> Vector:
        """
        Shared exact parametric surface for Madame Devoura's crushed-velvet ballgown-maw dome!
        Used identically by skirt_dome, all 18 fangs, all 6 amber eyes, and curtsy hands
        so every part anchors cleanly with zero floating gap!
        """
        z_top = 0.565
        zc = z_top * v_norm
        if v_norm >= 0.999:
            rx, ry = 0.095, 0.085
        elif v_norm <= 0.001:
            rx, ry = 0.380, 0.335
        else:
            bell = math.sin((1.0 - v_norm) * math.pi * 0.70) ** 0.70
            rx = 0.095 + 0.375 * bell
            ry = 0.085 + 0.330 * bell

        theta = math.pi * 0.5 + 2.0 * math.pi * u_norm
        ct, st = math.cos(theta), math.sin(theta)
        du_front = abs(u_norm - 0.50)
        pleat_mask = min(1.0, max(0.0, (du_front - 0.09) / 0.07))
        pleat = 1.0 + 0.048 * math.cos(12.0 * theta) * pleat_mask * math.sin((1.0 - v_norm) * math.pi)
        x = rx * ct * pleat
        y = 0.02 + ry * st * pleat

        if 0.001 < v_norm < 0.999:
            # Dramatic lifted curtsy skirt peaks at u ~ 0.335 (-X) & 0.665 (+X) right under gloved hands!
            lift_l = math.exp(-(((u_norm - 0.335) / 0.058) ** 2 + ((v_norm - 0.74) / 0.22) ** 2))
            lift_r = math.exp(-(((u_norm - 0.665) / 0.058) ** 2 + ((v_norm - 0.74) / 0.22) ** 2))
            lift = lift_l + lift_r
            zc += 0.105 * lift
            x *= (1.0 + 0.14 * lift)

            # Narrow Gothic inverted-V vertical monster maw recessed deeply into -Y front (u=0.50)!
            arch_w = 0.018 + 0.064 * ((1.0 - v_norm) ** 0.82)
            in_v = _smoothstep_scalar(0.05, 0.14, v_norm) * (1.0 - _smoothstep_scalar(0.84, 0.94, v_norm))
            maw_fac = math.exp(-((du_front / arch_w) ** 2)) * in_v
            y += 0.255 * maw_fac
            # Sculpted swollen velvet maw-lip rim flanking the Gothic arch!
            lip_fac = math.exp(-(((du_front - arch_w * 1.10) / 0.024) ** 2)) * in_v
            y -= 0.026 * lip_fac

        if v_norm <= 0.001:
            zc = 0.0
        return Vector((x, y, zc))

    def add_ballgown_maw_dome(self, name: str, role: str, segs: int, rings: int,
                              rect: AtlasRect):
        """
        Sculpted Victorian crushed-velvet ballgown dome grounded dead-flush on Z=0.0!
        - Explicit outward-pointing flat sole cap at Z=0.0 (normal == (0,0,-1), flat shaded)
        - Voluptuous bustle silhouette (~0.94 x 0.90 x 0.56) with 12 velvet drape ripples
        - Dramatic lifted curtsy peaks under gloved hands & narrow Gothic-arch gaping maw!
        """
        top_cap = Vector((0.0, 0.02, 0.580))
        bot_cap = Vector((0.0, 0.02, 0.000))
        verts = [top_cap, bot_cap]
        ring_ids = []

        for r_idx in range(rings):
            v_norm = 1.0 - r_idx / (rings - 1)
            row = []
            for s in range(segs):
                u_norm = s / segs
                row.append(len(verts))
                verts.append(self.eval_skirt_surface(u_norm, v_norm))
            ring_ids.append(row)

        tris, uvs, sm_flags = [], [], []
        v_top, v_r0 = 1.0, 0.96
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r0), (u1, v_r0)))
            sm_flags.append(True)

        for r in range(rings - 1):
            va = 0.96 - 0.84 * (r / (rings - 1))
            vb = 0.96 - 0.84 * ((r + 1) / (rings - 1))
            ra, rb = ring_ids[r], ring_ids[r + 1]
            # Keep last ring bevel crisp so flat sole has zero opposing normals!
            sm_r = True if r < rings - 2 else False
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                sm_flags.append(sm_r)
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
                sm_flags.append(sm_r)

        # Flat bottom sole cap at Z=0.0 — explicitly wound outward (-Z normal) & flat-shaded!
        last = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            # Verify (last[s], 1, last[sn]) points strictly -Z!
            tris.append((last[s], 1, last[sn]))
            uvs.append(((u0, 0.12), (um, 0.0), (u1, 0.12)))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags)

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
                 smooth: bool = True, pointed_end: bool = False):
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
            end_cap = pts[-1] + tangents[-1] * max(rads[-1] * 1.8, 0.014)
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

    def add_spike(self, name: str, role: str, base_pt, tip_pt, r_x: float, r_y: float,
                  segs: int, rect: AtlasRect, smooth: bool = False):
        bp = Vector(base_pt)
        tp = Vector(tip_pt)
        axis = (tp - bp)
        length = axis.length
        t = axis.normalized()
        up_ref = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.85 else Vector((1.0, 0.0, 0.0))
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
            off = u_ax * (math.cos(th) * r_x * 0.54) + v_ax * (math.sin(th) * r_y * 0.54)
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


def _smoothstep_scalar(e0: float, e1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - e0) / max(1e-8, (e1 - e0))))
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# Build Madame Devoura (maw_maiden) Mesh — ~3,200 tris (-80% vs 15,983 raw!)
# ---------------------------------------------------------------------------
def build_maw_maiden_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(rect: AtlasRect) -> AtlasRect:
        atlas.append(rect)
        return rect

    # --- Strict Non-Overlapping UV Atlas Allocation (>= 14px Gutters, 6px Bleed Safe!) ---
    # Row 1 (v in [0.58, 1.00]): Massive Ballgown-Maw Dome (HUGE texel space!), Porcelain Face, Bodice
    r_skirt  = reg(AtlasRect("skirt_dome", "velvet_skirt", 0.008, 0.588, 0.480, 0.992))
    r_face   = reg(AtlasRect("head_face",  "maiden_face",  0.496, 0.588, 0.768, 0.992))
    r_bodice = reg(AtlasRect("bodice",     "velvet_bodice", 0.784, 0.588, 0.992, 0.992))

    # Row 2 (v in [0.34, 0.572]): 6 Glowing Amber Skirt Eyes (6x1), Curling Wet Tongue, 2 Puffed Sleeves
    eye_rects   = [reg(r) for r in build_grid_rects("seye", "amber_eye",    6, 6, 1, 0.004, 0.344, 0.560, 0.568, pad=0.008)]
    r_tongue    = reg(AtlasRect("tongue", "wet_tongue", 0.574, 0.352, 0.760, 0.564))
    puff_rects  = [reg(r) for r in build_grid_rects("puff", "velvet_puff",  2, 2, 1, 0.772, 0.344, 0.996, 0.568, pad=0.008)]

    # Row 3 (v in [0.15, 0.332]): Raven Hair (6 shells: cap, bun_top, bun_l, bun_r, curl_l, curl_r),
    #                             Gloved Arms & Hands (8 shells: arm_l, arm_r, hand_l, hand_r, 4 fingers),
    #                             Ivory Combs (2), Neck + Choker + 3 Pearls (5)
    hair_rects  = [reg(r) for r in build_grid_rects("hair", "raven_hair",   6, 6, 1, 0.004, 0.154, 0.396, 0.328, pad=0.006)]
    glove_rects = [reg(r) for r in build_grid_rects("glv",  "opera_glove",  8, 4, 2, 0.404, 0.154, 0.680, 0.328, pad=0.006)]
    comb_rects  = [reg(r) for r in build_grid_rects("comb", "ivory_comb",   2, 2, 1, 0.688, 0.154, 0.816, 0.328, pad=0.007)]
    acc_rects   = [reg(r) for r in build_grid_rects("acc",  "pearl",        5, 5, 1, 0.824, 0.154, 0.996, 0.328, pad=0.006)]
    acc_rects[0].role = "porcelain_neck"
    acc_rects[1].role = "velvet_choker"

    # Row 4 (v in [0.004, 0.142]): 18 Curved Ivory Maw Fangs (9x2 grid!)
    fang_rects  = [reg(r) for r in build_grid_rects("fang", "ivory_fang",  18, 9, 2, 0.004, 0.004, 0.996, 0.142, pad=0.005)]

    # =========================================================================
    # 1. GIANT CRUSHED-VELVET VICTORIAN BALLGOWN-MAW DOME (Grounded Z=0.0!)
    # =========================================================================
    mb.add_ballgown_maw_dome("skirt_dome", "velvet_skirt", segs=26, rings=11, rect=r_skirt)

    # =========================================================================
    # 2. 18 RAZOR-SHARP CURVED IVORY MAW FANGS (9 Left Arch + 9 Right Arch!)
    #    Anchored directly via eval_skirt_surface() INSIDE the velvet lip wall -> 100% contact!
    # =========================================================================
    n_side_fangs = 9
    for i in range(n_side_fangs):
        frac = i / (n_side_fangs - 1)  # 0 (top Gothic apex) -> 1 (bottom near floor)
        v_f = 0.84 - 0.72 * frac
        arch_u = 0.018 + 0.064 * ((1.0 - v_f) ** 0.82)
        # Lip sits right at u = 0.50 +/- arch_u * 1.12
        p_lip_l = mb.eval_skirt_surface(0.50 - arch_u * 1.12, v_f)
        p_lip_r = mb.eval_skirt_surface(0.50 + arch_u * 1.12, v_f)

        f_scale = 0.55 + 0.58 * math.sin((0.15 + 0.80 * frac) * math.pi)
        f_rad = 0.0145 * f_scale
        f_len_x = 0.052 * f_scale

        # Root sits +0.036 INSIDE velvet lip wall (+Y / outward X), tip emerges boldly across maw!
        bp_l = p_lip_l + Vector((-0.028, +0.038, +0.004))
        tp_l = p_lip_l + Vector((+f_len_x, -0.016, -0.012))
        mb.add_spike(f"fang_l{i}", "ivory_fang", bp_l, tp_l, f_rad, f_rad * 0.88,
                     segs=4, rect=fang_rects[i], smooth=False)

        bp_r = p_lip_r + Vector((+0.028, +0.038, +0.004))
        tp_r = p_lip_r + Vector((-f_len_x, -0.016, -0.012))
        mb.add_spike(f"fang_r{i}", "ivory_fang", bp_r, tp_r, f_rad, f_rad * 0.88,
                     segs=4, rect=fang_rects[9 + i], smooth=False)

    # =========================================================================
    # 3. LONG GLOSSY WET CRIMSON CURLING TONGUE (Smooth Lush J-Hook Spiral!)
    # =========================================================================
    tongue_pts = [
        ( 0.000, -0.095, 0.345),  # anchored solidly INSIDE recessed skirt gullet wall!
        (-0.004, -0.215, 0.312),
        (-0.012, -0.295, 0.245),
        (-0.026, -0.342, 0.165),
        (-0.030, -0.368, 0.098),
        (-0.008, -0.382, 0.056),
        (+0.032, -0.386, 0.048),
        (+0.068, -0.380, 0.068),
        (+0.078, -0.372, 0.105),
        (+0.056, -0.366, 0.128),  # seductive smooth curled spiral tip!
    ]
    tongue_rads = [0.058, 0.054, 0.048, 0.041, 0.034, 0.028, 0.024, 0.019, 0.014, 0.0095]
    mb.add_tube("tongue", "wet_tongue", tongue_pts, tongue_rads,
                segs=9, rect=r_tongue, scale_ab=(1.32, 0.65), smooth=True, pointed_end=True)

    # =========================================================================
    # 4. 6 BIG GLOWING AMBER-GOLD CAT-SLIT SKIRT EYES (Front-Facing Flanks!)
    #    Positioned via eval_skirt_surface() squarely on the front velvet folds!
    # =========================================================================
    skirt_eye_specs = [
        # (du_offset from 0.50 front, v_norm height, radius, yaw_deg)
        (-0.104, 0.67, 0.041, -18.0),  # top-left
        (-0.136, 0.44, 0.046, -24.0),  # mid-left
        (-0.132, 0.21, 0.044, -24.0),  # bot-left
        (+0.104, 0.67, 0.041, +18.0),  # top-right
        (+0.136, 0.44, 0.046, +24.0),  # mid-right
        (+0.132, 0.21, 0.044, +24.0),  # bot-right
    ]
    for ei, (du_s, vn_e, erad, yaw_d) in enumerate(skirt_eye_specs):
        p_sk = mb.eval_skirt_surface(0.50 + du_s, vn_e)
        # Pull gently +0.012 inward along +Y so EVERY eye sits snugly inside velvet eyelid pocket (100% contact!)
        eye_c = p_sk + Vector((0.0, +0.012, 0.0))
        mb.add_sphere(
            f"skirt_eye_{ei}", "amber_eye",
            center=eye_c, radius=erad, segs=8, rings=5,
            rect=eye_rects[ei], scale_xyz=(1.46, 0.72, 0.80),
            rot_euler=(0.06, 0.0, math.radians(yaw_d)), smooth=True,
        )

    # =========================================================================
    # 5. VICTORIAN VELVET CORSET BODICE, CHOKER + PEARLS, PUFFED SLEEVES & CURTSY ARMS
    # =========================================================================
    def deform_bodice(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        hr = 0.70 + 0.48 * (v_norm ** 0.8)
        x = lp.x * hr
        y = lp.y * (0.74 + 0.36 * v_norm)
        front = max(0.0, -p_unit.y)
        bust = math.exp(-((v_norm - 0.68) / 0.16) ** 2) * front
        y -= 0.024 * bust
        return Vector((x, y, lp.z))

    mb.add_sphere(
        "bodice", "velvet_bodice",
        center=(0.0, -0.015, 0.655), radius=0.098, segs=14, rings=8,
        rect=r_bodice, scale_xyz=(1.06, 0.86, 1.32), rot_euler=(0.18, 0.0, 0.0),
        smooth=True, deform_fn=deform_bodice,
    )

    mb.add_tube("neck", "porcelain_neck",
                [(0.0, -0.022, 0.738), (0.0, -0.038, 0.782), (0.0, -0.052, 0.822)],
                [0.038, 0.030, 0.032], segs=7, rect=acc_rects[0], smooth=True)

    mb.add_torus("choker", "velvet_choker", (0.0, -0.040, 0.780), 0.032, 0.009,
                 segs_u=10, segs_v=4, rect=acc_rects[1], rot_euler=(0.20, 0.0, 0.0), smooth=True)
    for pi, px_off in enumerate([-0.015, 0.000, +0.015]):
        mb.add_sphere(f"pearl_{pi}", "pearl", (px_off, -0.074 + abs(px_off) * 0.2, 0.774),
                      0.0095, 6, 4, acc_rects[2 + pi], smooth=True)

    # 2 Voluminous Puffed Crimson-Velvet Victorian Shoulder Sleeves!
    mb.add_sphere("puff_l", "velvet_puff", (-0.122, -0.022, 0.745), 0.062, 10, 6, puff_rects[0],
                  scale_xyz=(1.14, 0.96, 1.04), rot_euler=(0.0, 0.25, 0.0), smooth=True)
    mb.add_sphere("puff_r", "velvet_puff", (+0.122, -0.022, 0.745), 0.062, 10, 6, puff_rects[1],
                  scale_xyz=(1.14, 0.96, 1.04), rot_euler=(0.0, -0.25, 0.0), smooth=True)

    # Compute exact lifted curtsy skirt peak positions so opera-gloved hands pinch right onto them!
    peak_l = mb.eval_skirt_surface(0.335, 0.74)
    peak_r = mb.eval_skirt_surface(0.665, 0.74)

    arm_l_pts = [
        Vector((-0.128, -0.025, 0.732)),
        Vector((-0.128, -0.025, 0.732)).lerp(peak_l, 0.36) + Vector((0.0, -0.015, 0.015)),
        Vector((-0.128, -0.025, 0.732)).lerp(peak_l, 0.72) + Vector((0.0, -0.012, 0.010)),
        peak_l + Vector((0.005, -0.004, 0.004)),
    ]
    mb.add_tube("arm_l", "opera_glove", arm_l_pts, [0.026, 0.021, 0.018, 0.016],
                segs=7, rect=glove_rects[0], smooth=True)

    arm_r_pts = [
        Vector((+0.128, -0.025, 0.732)),
        Vector((+0.128, -0.025, 0.732)).lerp(peak_r, 0.36) + Vector((0.0, -0.015, 0.015)),
        Vector((+0.128, -0.025, 0.732)).lerp(peak_r, 0.72) + Vector((0.0, -0.012, 0.010)),
        peak_r + Vector((-0.005, -0.004, 0.004)),
    ]
    mb.add_tube("arm_r", "opera_glove", arm_r_pts, [0.026, 0.021, 0.018, 0.016],
                segs=7, rect=glove_rects[1], smooth=True)

    # Dainty opera-gloved hands & fingers pinching straight onto the lifted curtsy skirt peaks!
    mb.add_sphere("hand_l", "opera_glove", peak_l + Vector((0.0, -0.005, 0.002)), 0.024, 7, 4, glove_rects[2],
                  scale_xyz=(1.15, 0.80, 0.88), smooth=True)
    mb.add_sphere("hand_r", "opera_glove", peak_r + Vector((0.0, -0.005, 0.002)), 0.024, 7, 4, glove_rects[3],
                  scale_xyz=(1.15, 0.80, 0.88), smooth=True)
    mb.add_tube("finger_l0", "opera_glove",
                [peak_l, peak_l + Vector((-0.036, -0.006, -0.020)), peak_l + Vector((-0.052, -0.004, -0.052))],
                [0.009, 0.007, 0.0045], segs=5, rect=glove_rects[4], smooth=True, pointed_end=True)
    mb.add_tube("finger_l1", "opera_glove",
                [peak_l, peak_l + Vector((-0.012, -0.018, -0.028)), peak_l + Vector((-0.010, -0.016, -0.058))],
                [0.009, 0.007, 0.0045], segs=5, rect=glove_rects[5], smooth=True, pointed_end=True)
    mb.add_tube("finger_r0", "opera_glove",
                [peak_r, peak_r + Vector((+0.036, -0.006, -0.020)), peak_r + Vector((+0.052, -0.004, -0.052))],
                [0.009, 0.007, 0.0045], segs=5, rect=glove_rects[6], smooth=True, pointed_end=True)
    mb.add_tube("finger_r1", "opera_glove",
                [peak_r, peak_r + Vector((+0.012, -0.018, -0.028)), peak_r + Vector((+0.010, -0.016, -0.058))],
                [0.009, 0.007, 0.0045], segs=5, rect=glove_rects[7], smooth=True, pointed_end=True)

    # =========================================================================
    # 6. LARGER, UNCOVERED PORCELAIN MAIDEN HEAD + VOLUMINOUS RAVEN UPDO + IVORY COMBS
    # =========================================================================
    HEAD_C = Vector((0.0, -0.062, 0.875))
    HEAD_ROT = Euler((-0.18, 0.0, 0.0), "XYZ")  # enchanting forward-down curtsy gaze!

    def deform_maiden_face(lp: Vector, p_unit: Vector, u_norm: float, v_norm: float) -> Vector:
        chin = 0.68 + 0.36 * (v_norm ** 0.55)
        x = lp.x * chin
        y = lp.y * (0.86 + 0.16 * v_norm)
        front = max(0.0, -p_unit.y)
        nose = math.exp(-(((u_norm - 0.50) / 0.032) ** 2 + ((v_norm - 0.45) / 0.055) ** 2)) * front
        y -= 0.013 * nose
        return Vector((x, y, lp.z))

    mb.add_sphere(
        "head_face", "maiden_face",
        center=HEAD_C, radius=0.088, segs=16, rings=10,
        rect=r_face, scale_xyz=(0.94, 0.98, 1.12), rot_euler=tuple(HEAD_ROT),
        smooth=True, deform_fn=deform_maiden_face,
    )

    # Voluminous Jet-Black Sculpted Victorian Hairdo — pulled cleanly BACK above her forehead so eyes shine!
    mb.add_sphere("hair_cap", "raven_hair", (0.0, -0.022, 0.916), 0.092, 12, 7, hair_rects[0],
                  scale_xyz=(1.12, 1.05, 0.96), rot_euler=(-0.10, 0.0, 0.0), smooth=True)
    mb.add_sphere("hair_bun_top", "raven_hair", (-0.014, +0.008, 1.008), 0.082, 10, 6, hair_rects[1],
                  scale_xyz=(1.24, 1.08, 0.94), rot_euler=(0.12, -0.15, 0.0), smooth=True)
    mb.add_sphere("hair_bun_l", "raven_hair", (-0.088, -0.014, 0.955), 0.060, 8, 5, hair_rects[2],
                  scale_xyz=(0.95, 1.05, 1.08), smooth=True)
    mb.add_sphere("hair_bun_r", "raven_hair", (+0.084, -0.014, 0.955), 0.058, 8, 5, hair_rects[3],
                  scale_xyz=(0.95, 1.05, 1.08), smooth=True)

    # 2 Delicate Wavy Raven-Black Cheek-Framing Side Locks!
    curl_l_pts = [(-0.078, -0.064, 0.905), (-0.090, -0.086, 0.848), (-0.076, -0.098, 0.794), (-0.058, -0.094, 0.748)]
    mb.add_tube("curl_l", "raven_hair", curl_l_pts, [0.020, 0.016, 0.013, 0.007],
                segs=5, rect=hair_rects[4], smooth=True, pointed_end=True)
    curl_r_pts = [(+0.078, -0.064, 0.905), (+0.090, -0.086, 0.848), (+0.076, -0.098, 0.794), (+0.058, -0.094, 0.748)]
    mb.add_tube("curl_r", "raven_hair", curl_r_pts, [0.020, 0.016, 0.013, 0.007],
                segs=5, rect=hair_rects[5], smooth=True, pointed_end=True)

    # 2 Curved Ivory-Bone Ornamental Hair Combs pinned symmetrically into the black updo!
    comb_l_pts = [
        (-0.114, -0.026, 0.916),
        (-0.134, -0.026, 0.954),
        (-0.124, -0.022, 0.994),
        (-0.092, -0.018, 1.018),
    ]
    mb.add_tube("comb_l", "ivory_comb", comb_l_pts, [0.012, 0.018, 0.018, 0.012],
                segs=6, rect=comb_rects[0], scale_ab=(1.75, 0.45), smooth=False)

    comb_r_pts = [
        (+0.086, -0.018, 1.022),
        (+0.116, -0.022, 1.010),
        (+0.130, -0.026, 0.978),
        (+0.116, -0.028, 0.940),
    ]
    mb.add_tube("comb_r", "ivory_comb", comb_r_pts, [0.012, 0.018, 0.018, 0.012],
                segs=6, rect=comb_rects[1], scale_ab=(1.75, 0.45), smooth=False)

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
# Procedural 4 x 1024x1024 PBR Texture Painter (M_MawMaiden · 6px Bleed!)
# ---------------------------------------------------------------------------
def _smoothstep(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(1e-8, (e1 - e0)), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def paint_pbr_textures(atlas: list[AtlasRect]):
    S = TEX_SIZE
    BLEED_PX = 6  # Clean 6px UV gutter dilation — ZERO cross-material seam bleed!
    albedo = np.full((S, S, 3), [0.34, 0.04, 0.08], dtype=np.float32)
    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.78
    orm[:, :, 2] = 0.0
    height = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    yy_all, xx_all = np.mgrid[0:S, 0:S].astype(np.float32)
    nx_all = xx_all / S
    ny_all = yy_all / S
    grain_fine = (
        0.5 * np.sin(nx_all * 240.0 + np.cos(ny_all * 211.0) * 1.4)
        + 0.3 * np.cos(ny_all * 277.0 - np.sin(nx_all * 233.0) * 1.3)
        + 0.2 * np.sin((nx_all + ny_all) * 359.0)
    ) * 0.5 + 0.5
    grain_med = (
        0.55 * np.sin(nx_all * 48.0 + np.sin(ny_all * 43.0) * 1.9)
        + 0.45 * np.cos(ny_all * 53.0 + np.cos(nx_all * 39.0) * 1.6)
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
        ao = np.full((y1 - y0, x1 - x0), 0.94, dtype=np.float32)
        rough = np.full((y1 - y0, x1 - x0), 0.82, dtype=np.float32)
        metal = np.zeros((y1 - y0, x1 - x0), dtype=np.float32)
        h_map = np.full((y1 - y0, x1 - x0), 0.5, dtype=np.float32)
        em = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)

        def fill_crushed_velvet(fold_freq: float = 12.0):
            # Lush deep Victorian oxblood-burgundy crushed velvet with rich plush nap & drape creases!
            folds = 0.5 + 0.5 * np.cos(uu * 2.0 * math.pi * fold_freq + 0.65 * np.sin(vv * 9.0))
            nap = 0.68 + 0.36 * gm + 0.18 * (gf - 0.5)
            sheen = (0.44 + 0.64 * (folds ** 1.25)) * nap
            col[:, :, 0] = np.clip(0.34 * sheen, 0.028, 0.62)
            col[:, :, 1] = np.clip(0.032 * sheen, 0.005, 0.11)
            col[:, :, 2] = np.clip(0.062 * sheen, 0.010, 0.16)
            ao[:, :] = 0.66 + 0.34 * folds
            rough[:, :] = 0.82 + 0.12 * (1.0 - folds)
            h_map[:, :] = 0.40 + 0.22 * folds + 0.09 * gf

        if role == "velvet_skirt":
            fill_crushed_velvet(fold_freq=12.0)
            # Deep cavernous pitch-maroon monster gullet inside front vertical arch (u=0.50)!
            du = np.abs(uu - 0.50)
            # Match dome arch mapping (v in [0.12, 0.96] -> v_norm in [0, 1])
            vn = np.clip((vv - 0.12) / 0.84, 0.0, 1.0)
            arch_w = 0.018 + 0.064 * (np.maximum(0.0, 1.0 - vn) ** 0.82)
            in_v = _smoothstep(0.05, 0.14, vn) * (1.0 - _smoothstep(0.84, 0.94, vn))
            gullet = (1.0 - _smoothstep(arch_w * 0.80, arch_w * 1.15, du)) * in_v
            # Fleshy wet gum margin right along the fangs!
            gums = np.exp(-(((du - arch_w * 1.08) / 0.018) ** 2)) * in_v

            col[:, :, 0] = col[:, :, 0] * (1.0 - 0.78 * gums) + 0.44 * gums
            col[:, :, 1] = col[:, :, 1] * (1.0 - 0.78 * gums) + 0.13 * gums
            col[:, :, 2] = col[:, :, 2] * (1.0 - 0.78 * gums) + 0.15 * gums

            col[:, :, 0] = col[:, :, 0] * (1.0 - gullet) + 0.065 * gullet
            col[:, :, 1] = col[:, :, 1] * (1.0 - gullet) + 0.010 * gullet
            col[:, :, 2] = col[:, :, 2] * (1.0 - gullet) + 0.018 * gullet
            ao *= (1.0 - 0.86 * gullet)
            rough = rough * (1.0 - 0.65 * gullet) + 0.24 * gullet  # wet inner throat!
            h_map -= 0.24 * gullet

            # Dark velvet eyelid crease rings around all 6 front-facing skirt eye sockets!
            for du_s, vn_e in [(-0.104, 0.67), (-0.136, 0.44), (-0.132, 0.21),
                               (+0.104, 0.67), (+0.136, 0.44), (+0.132, 0.21)]:
                eu = 0.50 + du_s
                ev = 0.12 + 0.84 * vn_e
                ring = np.exp(-(((uu - eu) / 0.038) ** 2 + ((vv - ev) / 0.052) ** 2))
                col *= (1.0 - 0.66 * ring[:, :, None])
                ao *= (1.0 - 0.55 * ring)

        elif role == "velvet_bodice":
            fill_crushed_velvet(fold_freq=6.0)
            # Pale porcelain sweetheart décolletage on front upper chest (u ~ 0.50, v > 0.62)!
            du = np.abs(uu - 0.50)
            sweetheart_v = 0.62 + 0.06 * np.exp(-((du / 0.045) ** 2)) + 0.12 * (du / 0.16) ** 2
            skin_m = _smoothstep(sweetheart_v - 0.02, sweetheart_v + 0.025, vv) * (1.0 - _smoothstep(0.14, 0.20, du))
            # Delicate antique cream Victorian lace border hugging the sweetheart neckline!
            lace_band = np.exp(-(((vv - sweetheart_v) / 0.046) ** 2)) * (1.0 - _smoothstep(0.17, 0.25, du))
            lace_pat = 0.55 + 0.45 * np.sin(uu * 180.0) * np.cos(vv * 160.0)
            lace_m = np.clip(lace_band * (0.70 + 0.55 * lace_pat), 0.0, 1.0)

            # Porcelain skin on upper chest
            col[:, :, 0] = col[:, :, 0] * (1.0 - skin_m) + 0.90 * skin_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - skin_m) + 0.78 * skin_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - skin_m) + 0.71 * skin_m
            rough = rough * (1.0 - skin_m) + 0.48 * skin_m

            # Antique warm-cream lace trim!
            col[:, :, 0] = col[:, :, 0] * (1.0 - lace_m) + 0.90 * lace_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - lace_m) + 0.83 * lace_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - lace_m) + 0.70 * lace_m
            h_map += 0.18 * lace_m * lace_pat

        elif role == "velvet_puff":
            fill_crushed_velvet(fold_freq=8.0)
            # Antique cream lace cuff trim along bottom of puffed sleeve (vv < 0.24)!
            lace = (1.0 - _smoothstep(0.14, 0.26, vv)) * (0.65 + 0.35 * np.sin(uu * 140.0))
            col[:, :, 0] = col[:, :, 0] * (1.0 - lace) + 0.89 * lace
            col[:, :, 1] = col[:, :, 1] * (1.0 - lace) + 0.82 * lace
            col[:, :, 2] = col[:, :, 2] * (1.0 - lace) + 0.68 * lace
            h_map += 0.15 * lace

        elif role == "velvet_choker":
            fill_crushed_velvet(fold_freq=4.0)
            col *= 0.60

        elif role == "opera_glove":
            # Smooth satin-silk oxblood-burgundy opera gloves (sleeker sheen than velvet gown!)
            satin = 0.82 + 0.22 * gm
            col[:, :, 0] = np.clip(0.42 * satin, 0.0, 1.0)
            col[:, :, 1] = np.clip(0.055 * satin, 0.0, 1.0)
            col[:, :, 2] = np.clip(0.095 * satin, 0.0, 1.0)
            rough[:, :] = 0.30 + 0.08 * (1.0 - gm)
            h_map[:, :] = 0.50 + 0.05 * gm

        elif role == "wet_tongue":
            # Wet glistening raw-crimson fleshy monster tongue with papillae micro-bump!
            groove = np.exp(-((np.abs(((uu + 0.25) % 1.0) - 0.5) / 0.09) ** 2))
            bump = 0.74 + 0.30 * gf + 0.18 * gm
            col[:, :, 0] = np.clip((0.64 * bump) * (1.0 - 0.30 * groove), 0.0, 1.0)
            col[:, :, 1] = np.clip((0.14 * bump) * (1.0 - 0.34 * groove), 0.0, 1.0)
            col[:, :, 2] = np.clip((0.20 * bump) * (1.0 - 0.30 * groove), 0.0, 1.0)
            rough[:, :] = 0.14 + 0.10 * (1.0 - gf)  # WET glistening saliva sheen!
            h_map[:, :] = 0.46 + 0.16 * gf - 0.16 * groove

        elif role == "amber_eye":
            # GLOWING AMBER-GOLD MONSTER EYE WITH RAZOR-SHARP VERTICAL BLACK CAT-SLIT PUPIL!
            # Front is u=0.50, v=0.50! Almond-shaped dark velvet eyelid border framing molten-gold iris!
            du = (uu - 0.50) * 2.15
            dv = (vv - 0.50) * 2.35
            # Almond eye pinch at left/right corners
            r_iris = np.sqrt(du * du + (dv / np.maximum(0.32, 1.0 - 0.45 * np.abs(du))) ** 2)
            eyelid = _smoothstep(0.30, 0.46, r_iris)
            # Radial molten golden-amber iris striations
            ang = np.arctan2(dv, du)
            fibers = 0.5 + 0.5 * np.sin(ang * 24.0 + gm * 2.5)
            # Sharp vertical black cat-slit pupil right at center!
            slit = np.exp(-((du / 0.062) ** 2 + (dv / 0.32) ** 2))
            pupil = _smoothstep(0.34, 0.56, slit)
            # Glossy wet catchlight glint
            glint = np.exp(-(((uu - 0.465) / 0.032) ** 2 + ((vv - 0.57) / 0.038) ** 2))

            ir_r = (0.94 + 0.06 * fibers) * (1.0 - 0.96 * pupil)
            ir_g = (0.54 + 0.24 * fibers) * (1.0 - 0.98 * pupil)
            ir_b = (0.04 + 0.06 * fibers) * (1.0 - 0.98 * pupil)

            col[:, :, 0] = np.clip(ir_r * (1.0 - eyelid) + 0.11 * eyelid + 0.90 * glint, 0.0, 1.0)
            col[:, :, 1] = np.clip(ir_g * (1.0 - eyelid) + 0.015 * eyelid + 0.90 * glint, 0.0, 1.0)
            col[:, :, 2] = np.clip(ir_b * (1.0 - eyelid) + 0.025 * eyelid + 0.90 * glint, 0.0, 1.0)

            # Warm eerie molten-amber emissive glow in iris (dark in pupil & velvet eyelid!)
            em_mask = (1.0 - eyelid) * (1.0 - 0.96 * pupil)
            em[:, :, 0] = np.clip(0.76 * em_mask + 0.30 * glint, 0.0, 1.0)
            em[:, :, 1] = np.clip(0.40 * em_mask + 0.30 * glint, 0.0, 1.0)
            em[:, :, 2] = np.clip(0.02 * em_mask + 0.30 * glint, 0.0, 1.0)
            rough[:, :] = 0.08 * (1.0 - eyelid) + 0.84 * eyelid

        elif role == "maiden_face":
            # Glamorous pale porcelain Victorian face: smoky winged amber eyes, arched dark brows,
            # sculpted rose-plum cheeks, parted widow's-peak hairline & sly crimson Cupid's-bow smirk!
            col[:, :, 0] = 0.89 - 0.04 * (1.0 - gm)
            col[:, :, 1] = 0.77 - 0.05 * (1.0 - gm)
            col[:, :, 2] = 0.71 - 0.05 * (1.0 - gm)
            rough[:, :] = 0.44

            # Subtle sculpted cheekbone & jaw contour + soft dusty-rose blush!
            bl_l = np.exp(-(((uu - 0.395) / 0.055) ** 2 + ((vv - 0.43) / 0.050) ** 2))
            bl_r = np.exp(-(((uu - 0.605) / 0.055) ** 2 + ((vv - 0.43) / 0.050) ** 2))
            blush = np.clip(bl_l + bl_r, 0.0, 1.0)
            col[:, :, 0] = np.clip(col[:, :, 0] - 0.02 * blush, 0.0, 1.0)
            col[:, :, 1] *= (1.0 - 0.22 * blush)
            col[:, :, 2] *= (1.0 - 0.20 * blush)

            # Delicate nose bridge & tip shadow (u ~ 0.50, v ~ 0.43)
            nose_sh = np.exp(-(((uu - 0.50) / 0.016) ** 2 + ((vv - 0.42) / 0.016) ** 2))
            col *= (1.0 - 0.18 * nose_sh[:, :, None])

            # Gothic parted raven curtain hairline framing top & outer temples!
            du_h = np.abs(uu - 0.50)
            hair_edge_v = 0.80 - 0.14 * np.exp(-((du_h / 0.045) ** 2)) - 0.36 * np.clip((du_h - 0.10) / 0.14, 0.0, 1.0) ** 1.4
            hair_m = _smoothstep(hair_edge_v - 0.025, hair_edge_v + 0.025, vv)
            col[:, :, 0] = col[:, :, 0] * (1.0 - hair_m) + 0.06 * hair_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - hair_m) + 0.055 * hair_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - hair_m) + 0.075 * hair_m

            # Bold glamorous Gothic smoky winged almond eyes & arched brows (u=0.415 & 0.585, v=0.54)!
            for sgn, eu in [(-1.0, 0.416), (+1.0, 0.584)]:
                du_e = uu - eu
                # Arched dark Victorian eyebrow
                brow_y = 0.655 - 0.026 * ((du_e - sgn * 0.008) / 0.060) ** 2
                brow = np.exp(-(((vv - brow_y) / 0.015) ** 2)) * np.exp(-((du_e / 0.056) ** 2))
                col *= (1.0 - 0.86 * _smoothstep(0.25, 0.55, brow)[:, :, None])

                # Smoky plum-charcoal eyeshadow halo
                smoke = np.exp(-(((du_e - sgn * 0.010) / 0.070) ** 2 + ((vv - 0.555) / 0.050) ** 2))
                col[:, :, 0] *= (1.0 - 0.55 * smoke)
                col[:, :, 1] *= (1.0 - 0.66 * smoke)
                col[:, :, 2] *= (1.0 - 0.60 * smoke)

                # Bold winged black upper eyeliner!
                wing_y = 0.548 + 0.016 * np.clip(sgn * du_e / 0.055, -0.5, 1.2)
                liner = np.exp(-(((du_e - sgn * 0.006) / 0.064) ** 2 + ((vv - wing_y) / 0.036) ** 2))
                col *= (1.0 - 0.90 * _smoothstep(0.32, 0.58, liner)[:, :, None])

                # Bright almond white sclera!
                sclera = np.exp(-((du_e / 0.048) ** 2 + ((vv - 0.538) / 0.030) ** 2))
                s_m = _smoothstep(0.36, 0.60, sclera)
                col[:, :, 0] = col[:, :, 0] * (1.0 - s_m) + 0.96 * s_m
                col[:, :, 1] = col[:, :, 1] * (1.0 - s_m) + 0.94 * s_m
                col[:, :, 2] = col[:, :, 2] * (1.0 - s_m) + 0.92 * s_m

                # Rich warm golden-amber iris!
                iris = np.exp(-((du_e / 0.027) ** 2 + ((vv - 0.538) / 0.028) ** 2))
                i_m = _smoothstep(0.32, 0.58, iris)
                col[:, :, 0] = col[:, :, 0] * (1.0 - i_m) + 0.88 * i_m
                col[:, :, 1] = col[:, :, 1] * (1.0 - i_m) + 0.56 * i_m
                col[:, :, 2] = col[:, :, 2] * (1.0 - i_m) + 0.08 * i_m
                em[:, :, 0] = np.clip(em[:, :, 0] + 0.28 * i_m, 0.0, 1.0)
                em[:, :, 1] = np.clip(em[:, :, 1] + 0.16 * i_m, 0.0, 1.0)

                # Deep black pupil + crisp white catchlight glint!
                pup = np.exp(-((du_e / 0.013) ** 2 + ((vv - 0.538) / 0.016) ** 2))
                p_m = _smoothstep(0.38, 0.62, pup)
                col *= (1.0 - 0.95 * p_m[:, :, None])
                sp = np.exp(-(((du_e + 0.009) / 0.008) ** 2 + ((vv - 0.550) / 0.009) ** 2))
                col = np.clip(col + 0.96 * sp[:, :, None], 0.0, 1.0)

            # Lush dark-crimson Victorian Cupid's-bow sly smirk (u ~ 0.50, v ~ 0.31)!
            du_m = uu - 0.50
            smile_v = 0.305 + 0.024 * (du_m / 0.056) ** 2
            lips = np.exp(-(((vv - smile_v) / 0.022) ** 2)) * np.exp(-((du_m / 0.056) ** 2))
            l_m = _smoothstep(0.28, 0.55, lips)
            col[:, :, 0] = col[:, :, 0] * (1.0 - l_m) + 0.54 * l_m
            col[:, :, 1] = col[:, :, 1] * (1.0 - l_m) + 0.06 * l_m
            col[:, :, 2] = col[:, :, 2] * (1.0 - l_m) + 0.11 * l_m
            # Subtle dark lip parting line
            part = np.exp(-(((vv - smile_v) / 0.006) ** 2)) * np.exp(-((du_m / 0.050) ** 2))
            col *= (1.0 - 0.55 * part[:, :, None])
            rough = rough * (1.0 - l_m) + 0.18 * l_m

        elif role == "porcelain_neck":
            col[:, :, 0] = 0.88
            col[:, :, 1] = 0.76
            col[:, :, 2] = 0.70
            rough[:, :] = 0.46

        elif role == "raven_hair":
            # Glossy silky ink-black Victorian hair with crisp combed strand highlights!
            strands = 0.5 + 0.5 * np.sin(uu * 135.0 + 1.8 * np.sin(vv * 16.0))
            col[:, :, 0] = 0.055 + 0.095 * strands
            col[:, :, 1] = 0.052 + 0.092 * strands
            col[:, :, 2] = 0.072 + 0.125 * strands
            rough[:, :] = 0.30 + 0.14 * (1.0 - strands)
            h_map[:, :] = 0.44 + 0.18 * strands

        elif role == "ivory_comb":
            # Carved vintage ivory-bone hair comb with dark engraved comb-tooth notches!
            teeth = (0.5 + 0.5 * np.sin(vv * 75.0)) * _smoothstep(0.50, 0.85, uu)
            col[:, :, 0] = 0.92 * (1.0 - 0.52 * teeth)
            col[:, :, 1] = 0.86 * (1.0 - 0.56 * teeth)
            col[:, :, 2] = 0.72 * (1.0 - 0.60 * teeth)
            rough[:, :] = 0.32
            h_map[:, :] = 0.52 - 0.22 * teeth

        elif role == "ivory_fang":
            # Glossy bone-ivory maw fangs with subtle fleshy root transition (v=0 -> v=1)!
            grad = _smoothstep(0.05, 0.42, vv)
            col[:, :, 0] = 0.54 + 0.40 * grad
            col[:, :, 1] = 0.24 + 0.65 * grad
            col[:, :, 2] = 0.22 + 0.54 * grad
            rough[:, :] = 0.26 - 0.08 * grad
            h_map[:, :] = 0.50 + 0.06 * gf

        elif role == "pearl":
            col[:, :, 0] = 0.96
            col[:, :, 1] = 0.93
            col[:, :, 2] = 0.88
            rough[:, :] = 0.14
            metal[:, :] = 0.12

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.06, 0.98)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(h_map, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    # Tangent-space normal map (+Y up)
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 2.1
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 2.1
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
    bsdf.inputs["Emission Strength"].default_value = 1.35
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
    nrm_n.inputs["Strength"].default_value = 0.85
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

    world = bpy.data.worlds.new("MawMaiden_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.40, 0.42, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.15, 2.25), t, 175.0, 1.5, (1.00, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.45), t, 108.0, 1.9, (0.98, 0.95, 0.98))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.95), t, 135.0, 1.6, (0.98, 0.94, 0.98))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.45), t,  98.0, 1.5, (1.00, 0.94, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="maw_maiden_proof_"))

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

    # Matched 3/4 (slight elevated front-left matching maw_maiden.jpg!)
    im_3q = render_view("portrait_3q", (-0.36, -2.10, 0.88), (0.0, 0.0, 0.48), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -2.18, 0.54), (0.0, 0.0, 0.48), lens=50.0)
    # Turned Side / Back 3/4 Profile (showing full 3D Victorian crinoline bustle & updo!)
    im_back_3q = render_view("side_back", (1.48, 1.62, 0.72), (0.0, 0.0, 0.48), lens=50.0)

    # 2. BOPIS Cart 2.0m Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    for o in list(bpy.data.objects):
        if o.name != MODEL_ID:
            bpy.data.objects.remove(o, do_unlink=True)
    orig_obj = bpy.data.objects[MODEL_ID]
    orig_obj.name = "orig_maw_maiden"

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

    # Display at crisp Cabinet inspection scale (0.62 m so both Orig & New read clearly at 2.0m stop!)
    CART_DECK_Z = 0.58
    HERO_SCALE = 0.62
    X_SEP = 0.44
    orig_obj.scale = (orig_obj.scale.x * oscl * HERO_SCALE,
                      orig_obj.scale.y * oscl * HERO_SCALE,
                      orig_obj.scale.z * oscl * HERO_SCALE)
    orig_obj.location = (-X_SEP - ocx * oscl * HERO_SCALE,
                         -ocy * oscl * HERO_SCALE,
                         CART_DECK_Z - omn[2] * oscl * HERO_SCALE)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.20, 0.19, 0.22), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.78),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.16),               (2.9, 0.05, 1.48), color_rgb=(0.15, 0.14, 0.18), roughness=0.88)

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
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(28, 16, 20), outline=(218, 166, 62))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 242), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Orig ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Orig (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (maw_maiden.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    sheet = Image.new("RGB", (W_out, H_out), (22, 14, 18))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(34, 18, 24))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(214, 162, 54), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / float(ORIG_RAW_TRIS)) * 100.0
    draw.text(
        (16, 10),
        f"Madame Devoura (maw_maiden · Gallery #80 · Cabinet) — {tri_count:,} tris (-{red_pct:.1f}% vs 15,983 raw) · 1 OPAQUE PBR · 4×1K",
        fill=(252, 246, 242), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(224, 194, 178), font=f_sub,
    )

    row_meta = [
        ("COLOR", (134, 28, 44), 1),
        ("GRAYSCALE (Rec.709)", (60, 54, 58), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 242, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(42, 22, 30))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 240, 236), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(124, 72, 82), width=1)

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

    print("[1/5] Building clean low-poly Madame Devoura (maw_maiden) mesh...")
    obj, atlas, shells_info = build_maw_maiden_mesh()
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
        "display_name": "Madame Devoura",
        "gallery_source": 80,
        "department": "Cabinet",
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
            "original_pack": "loop.glb",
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
